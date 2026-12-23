import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { XMLParser } from 'fast-xml-parser';

import { PLAYERS } from './data/players.js';
import { MATCHES, WORLD_CUP_HONORS } from './data/matches.js';
import { STORIES } from './data/stories.js';
import { GLOBAL_SOURCES, CURATED_BREAKING_NEWS } from './data/sources.js';
import { HINDI_FEEDS, STORIES_HI, MATCHES_HI, CURATED_HI_NEWS } from './data/hiTranslations.js';
import {
  HIL_META,
  HIL_TEAMS,
  HIL_RSS_EN,
  HIL_RSS_HI,
  HIL_CURATED_EN,
  HIL_CURATED_HI,
} from './data/hilData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
});

// Cache stores
let newsCache = {
  items: [...CURATED_BREAKING_NEWS],
  sourceStatus: [],
  lastSynced: null,
  liveCount: 0,
  isSyncing: false,
};
let hindiNewsCache = {
  items: [...CURATED_HI_NEWS],
  lastSynced: null,
  isSyncing: false,
};
let hilCache = {
  en: [...HIL_CURATED_EN],
  hi: [...HIL_CURATED_HI],
  lastSynced: null,
  liveCountEn: 0,
  liveCountHi: 0,
  isSyncing: false,
};
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const wikiCache = new Map();
const hiCache = new Map(); // English -> Hindi translation cache

async function translateMyMemoryHi(text) {
  const clean = String(text || '').trim().slice(0, 480);
  if (!clean) return '';
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=en|hi`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) return clean;
    const data = await resp.json();
    const out = String(data?.responseData?.translatedText || '').trim();
    if (!out || out.toLowerCase().includes('mymemory warning')) return clean;
    return out;
  } catch {
    return clean;
  }
}

async function translateSingleHi(text) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  if (hiCache.has(clean)) return hiCache.get(clean);
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(
      clean.slice(0, 1200)
    )}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 HockeyOnStrike/1.0' },
    });
    clearTimeout(timer);
    if (!resp.ok) throw new Error(`GTX ${resp.status}`);
    const data = await resp.json();
    const out = Array.isArray(data?.[0]) ? data[0].map((part) => part?.[0] || '').join('') : '';
    const finalOut = out.trim();
    if (finalOut && finalOut !== clean) {
      if (hiCache.size > 4000) hiCache.clear();
      hiCache.set(clean, finalOut);
      return finalOut;
    }
    throw new Error('GTX empty');
  } catch {
    const mm = await translateMyMemoryHi(clean);
    if (mm && mm !== clean) {
      if (hiCache.size > 4000) hiCache.clear();
      hiCache.set(clean, mm);
    }
    return mm || clean;
  }
}

async function translateBatchHi(texts = []) {
  if (!Array.isArray(texts) || texts.length === 0) return [];
  const results = new Array(texts.length);
  const missingIdx = [];
  const missingTexts = [];

  for (let i = 0; i < texts.length; i++) {
    const t = String(texts[i] || '').trim();
    if (!t) {
      results[i] = '';
    } else if (hiCache.has(t)) {
      results[i] = hiCache.get(t);
    } else {
      missingIdx.push(i);
      missingTexts.push(t);
    }
  }

  // Batch in small chunks separated by newline sentinel for speed
  const CHUNK_SIZE = 10;
  const SEP = '\n[[HOS]]\n';

  const chunks = [];
  for (let i = 0; i < missingTexts.length; i += CHUNK_SIZE) {
    chunks.push({
      indices: missingIdx.slice(i, i + CHUNK_SIZE),
      items: missingTexts.slice(i, i + CHUNK_SIZE),
    });
  }

  // Process up to 3 chunks concurrently
  for (let c = 0; c < chunks.length; c += 3) {
    await Promise.all(
      chunks.slice(c, c + 3).map(async (chunk) => {
        const joined = chunk.items.join(SEP);
        if (joined.length > 3500) {
          // Fall back to per-item if chunk is too large
          const translated = await Promise.all(chunk.items.map((x) => translateSingleHi(x)));
          chunk.indices.forEach((origIdx, k) => {
            results[origIdx] = translated[k];
          });
          return;
        }
        try {
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(
            joined
          )}`;
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 7000);
          const resp = await fetch(url, {
            signal: controller.signal,
            headers: { 'User-Agent': 'Mozilla/5.0 HockeyOnStrike/1.0' },
          });
          clearTimeout(timer);
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const data = await resp.json();
          const combined = Array.isArray(data?.[0])
            ? data[0].map((part) => part?.[0] || '').join('')
            : '';
          const parts = combined.split(/\s*\[\[\s*HOS\s*\]\]\s*/i);
          if (parts.length === chunk.items.length) {
            chunk.indices.forEach((origIdx, k) => {
              const val = (parts[k] || '').trim() || chunk.items[k];
              if (hiCache.size > 4000) hiCache.clear();
              hiCache.set(chunk.items[k], val);
              results[origIdx] = val;
            });
          } else {
            // Sentinel mismatch -> translate individually
            const translated = await Promise.all(chunk.items.map((x) => translateSingleHi(x)));
            chunk.indices.forEach((origIdx, k) => {
              results[origIdx] = translated[k];
            });
          }
        } catch {
          chunk.indices.forEach((origIdx, k) => {
            results[origIdx] = chunk.items[k];
          });
        }
      })
    );
  }

  return results;
}

async function syncHindiFeeds(force = false) {
  const isFresh =
    hindiNewsCache.lastSynced &&
    Date.now() - new Date(hindiNewsCache.lastSynced).getTime() < CACHE_TTL_MS;
  if (!force && isFresh) return hindiNewsCache;
  if (hindiNewsCache.isSyncing) return hindiNewsCache;

  hindiNewsCache.isSyncing = true;
  const fetched = [];
  await Promise.all(
    HINDI_FEEDS.map(async (source) => {
      try {
        const xml = await fetchWithTimeout(source.rssUrl, 6500);
        const parsed = parseRssItems(xml, source);
        fetched.push(...parsed);
      } catch {
        // skip failed single feed gracefully
      }
    })
  );

  const seen = new Set();
  const merged = [];
  const sortedLive = fetched
    .filter((item) => /[\u0900-\u097F]/.test(item.title))
    .map((item) => ({
      ...item,
      summary:
        item.summary.includes('Click "Read Full Story"')
          ? `${item.source} द्वारा प्रकाशित ताज़ा हॉकी खबर। पूरा लेख पढ़ने के लिए "पढ़ें" पर क्लिक करें।`
          : item.summary,
    }))
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  for (const item of [...CURATED_HI_NEWS, ...sortedLive]) {
    const key = item.title.replace(/\s+/g, '').slice(0, 36);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  // Keep fresh live breaking items near top while preserving curated HIL/Pro League highlights
  merged.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  hindiNewsCache = {
    items: merged.slice(0, 90),
    lastSynced: new Date().toISOString(),
    liveCount: sortedLive.length,
    isSyncing: false,
  };
  return hindiNewsCache;
}

async function localizeNewsItems(items = [], lang = 'en') {
  if (lang !== 'hi') return items;
  const hiData = await syncHindiFeeds(false);
  if (hiData.items && hiData.items.length >= 6) {
    return hiData.items;
  }
  const limit = Math.min(items.length, 30);
  const head = items.slice(0, limit);
  const titles = await translateBatchHi(head.map((x) => x.title));
  const summaries = await translateBatchHi(head.map((x) => x.summary));
  return head.map((item, idx) => ({
    ...item,
    title: titles[idx] || item.title,
    summary: summaries[idx] || item.summary,
    originalTitle: item.title,
    translated: true,
  }));
}

function stripHtml(str = '') {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function isLikelyIceHockey(title = '', summary = '') {
  const txt = `${title} ${summary}`.toLowerCase();
  const iceKeywords = [
    ' nhl ',
    'stanley cup',
    'ice hockey',
    'maple leafs',
    'canadiens',
    'oilers',
    'penguins',
    'bruins',
    'blackhawks',
    'rangers',
    'red wings',
    'flyers',
    'capitals',
    'avalanche',
    'lightning',
    'flames',
    'canucks',
    'golden knights',
    'sabres',
    'senators',
    'panthers',
    'sharks',
    'kraken',
    'ahl ',
    'khl ',
    'iihf',
    'power play goal',
    'on the ice',
  ];
  // Never drop if clearly field hockey
  if (
    txt.includes('field hockey') ||
    txt.includes('fih') ||
    txt.includes('hockey india') ||
    txt.includes('hil ') ||
    txt.includes('kookaburra') ||
    txt.includes('hockeyroo') ||
    txt.includes('harmanpreet') ||
    txt.includes('manpreet') ||
    txt.includes('sreejesh') ||
    txt.includes('leonas') ||
    txt.includes('leones') ||
    txt.includes('eurohockey')
  ) {
    return false;
  }
  return iceKeywords.some((kw) => ` ${txt} `.includes(kw));
}

async function fetchWithTimeout(url, timeoutMs = 6500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) HockeyOnStrike/1.0 (+https://hockeyonstrike.local)',
        Accept: 'application/rss+xml, application/xml, text/xml, */*',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function parseRssItems(xmlText, source) {
  const parsed = xmlParser.parse(xmlText);
  const channelItems =
    parsed?.rss?.channel?.item ||
    parsed?.feed?.entry ||
    [];
  const arr = Array.isArray(channelItems) ? channelItems : [channelItems];

  const results = [];
  for (const raw of arr.slice(0, 12)) {
    let title = stripHtml(raw?.title?.['#text'] ?? raw?.title ?? '');
    if (!title) continue;

    let publisher = source.shortName;
    // Google News appends " - Publisher Name"
    if (source.rssUrl?.includes('news.google.com') && title.includes(' - ')) {
      const idx = title.lastIndexOf(' - ');
      const maybePub = title.slice(idx + 3).trim();
      if (maybePub.length > 1 && maybePub.length < 40) {
        publisher = maybePub;
        title = title.slice(0, idx).trim();
      }
    }

    const link =
      typeof raw?.link === 'string'
        ? raw.link
        : raw?.link?.['@_href'] || raw?.guid?.['#text'] || raw?.guid || source.website;

    const rawDesc =
      raw?.description?.['#text'] ??
      raw?.description ??
      raw?.summary?.['#text'] ??
      raw?.summary ??
      '';
    let summary = stripHtml(rawDesc);
    if (!summary || summary === title || summary.length < 30) {
      summary = `Latest ${source.category} update reported via ${publisher}. Click "Read Full Story" to open the complete article on the original publisher website.`;
    }
    if (summary.length > 280) {
      summary = `${summary.slice(0, 277).trim()}...`;
    }

    if (isLikelyIceHockey(title, summary)) continue;

    const pubRaw = raw?.pubDate || raw?.published || raw?.updated || new Date().toISOString();
    const pubDate = new Date(pubRaw);
    const isoDate = Number.isNaN(pubDate.getTime())
      ? new Date().toISOString()
      : pubDate.toISOString();

    const hoursOld = (Date.now() - new Date(isoDate).getTime()) / (1000 * 60 * 60);

    results.push({
      id: `${source.id}-${Buffer.from(`${title}-${link}`).toString('base64').slice(0, 14)}`,
      title,
      summary,
      link,
      source: publisher,
      feedName: source.name,
      sourceId: source.id,
      sourceColor: source.color,
      countryFlag: source.countryFlag,
      region: source.region,
      category: source.category,
      publishedAt: isoDate,
      isBreaking: hoursOld <= 36,
      isLive: true,
    });
  }
  return results;
}

async function syncAllFeeds(force = false) {
  const isFresh =
    newsCache.lastSynced && Date.now() - new Date(newsCache.lastSynced).getTime() < CACHE_TTL_MS;
  if (!force && isFresh) return newsCache;
  if (newsCache.isSyncing) return newsCache;

  newsCache.isSyncing = true;
  const startedAt = Date.now();
  const feedSources = GLOBAL_SOURCES.filter((s) => !s.directoryOnly && s.rssUrl);

  const statuses = [];
  const fetchedItems = [];

  await Promise.all(
    feedSources.map(async (source) => {
      const t0 = Date.now();
      let items = [];
      let status = 'error';
      let errorMsg = null;

      try {
        const xml = await fetchWithTimeout(source.rssUrl);
        items = parseRssItems(xml, source);
        status = items.length > 0 ? 'live' : 'empty';
      } catch (err) {
        errorMsg = err.message;
        if (source.fallbackRssUrl) {
          try {
            const xmlFallback = await fetchWithTimeout(source.fallbackRssUrl);
            items = parseRssItems(xmlFallback, source);
            status = items.length > 0 ? 'live' : 'empty';
            errorMsg = null;
          } catch (fbErr) {
            errorMsg = fbErr.message;
          }
        }
      }

      fetchedItems.push(...items);
      statuses.push({
        id: source.id,
        name: source.name,
        shortName: source.shortName,
        website: source.website,
        region: source.region,
        category: source.category,
        countryFlag: source.countryFlag,
        color: source.color,
        status,
        count: items.length,
        latencyMs: Date.now() - t0,
        error: errorMsg,
      });
    })
  );

  // Deduplicate by normalized headline
  const seen = new Set();
  const merged = [];

  // Put live items first, sorted newest to oldest
  const sortedLive = fetchedItems.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  for (const item of [...sortedLive, ...CURATED_BREAKING_NEWS]) {
    const key = item.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 48);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  // Sort again gently keeping top breaking stories visible
  merged.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  newsCache = {
    items: merged.slice(0, 120),
    sourceStatus: statuses,
    lastSynced: new Date().toISOString(),
    syncDurationMs: Date.now() - startedAt,
    liveCount: sortedLive.length,
    liveFeedsOk: statuses.filter((s) => s.status === 'live').length,
    totalFeeds: feedSources.length,
    isSyncing: false,
  };

  return newsCache;
}

// Dynamic Birthday Calculator relative to today
function computeBirthdays() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const enriched = PLAYERS.map((p) => {
    const [y, m, d] = p.dob.split('-').map(Number);
    const birthYear = y;
    const birthMonth = m; // 1..12
    const birthDay = d;

    let nextBday = new Date(todayStart.getFullYear(), birthMonth - 1, birthDay);
    if (nextBday < todayStart) {
      nextBday = new Date(todayStart.getFullYear() + 1, birthMonth - 1, birthDay);
    }
    const daysUntil = Math.round((nextBday - todayStart) / (1000 * 60 * 60 * 24));
    const ageTurning = nextBday.getFullYear() - birthYear;
    const currentAge =
      todayStart.getFullYear() -
      birthYear -
      (todayStart < new Date(todayStart.getFullYear(), birthMonth - 1, birthDay) ? 1 : 0);

    const monthName = new Date(2026, birthMonth - 1, 1).toLocaleString('en-US', {
      month: 'long',
    });

    return {
      ...p,
      birthYear,
      birthMonth,
      birthDay,
      monthName,
      displayDob: `${birthDay} ${monthName.slice(0, 3)} ${birthYear}`,
      displayMonthDay: `${birthDay} ${monthName}`,
      daysUntil,
      ageTurning,
      currentAge,
      isToday: daysUntil === 0,
      isLegacy: p.position === 'Legend',
    };
  });

  const sortedUpcoming = [...enriched].sort((a, b) => a.daysUntil - b.daysUntil);
  const byMonth = Array.from({ length: 12 }, (_, idx) => {
    const m = idx + 1;
    const name = new Date(2026, idx, 1).toLocaleString('en-US', { month: 'long' });
    const players = enriched
      .filter((p) => p.birthMonth === m)
      .sort((a, b) => a.birthDay - b.birthDay);
    return { month: m, name, shortName: name.slice(0, 3), players };
  });

  const localAsOf = `${todayStart.getFullYear()}-${String(todayStart.getMonth() + 1).padStart(2, '0')}-${String(todayStart.getDate()).padStart(2, '0')}`;

  return {
    asOf: localAsOf,
    today: sortedUpcoming.filter((p) => p.isToday),
    next7Days: sortedUpcoming.filter((p) => p.daysUntil > 0 && p.daysUntil <= 7),
    upcoming30Days: sortedUpcoming.filter((p) => p.daysUntil > 7 && p.daysUntil <= 45),
    allUpcoming: sortedUpcoming,
    byMonth,
  };
}

// ===== API ROUTES =====

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    brand: 'Hockey On Strike',
    timestamp: new Date().toISOString(),
    playersCount: PLAYERS.length,
    matchesCount: MATCHES.length,
    storiesCount: STORIES.length,
    sourcesCount: GLOBAL_SOURCES.length,
    liveFeedsOk: newsCache.liveFeedsOk || 0,
    lastSynced: newsCache.lastSynced,
  });
});

app.get('/api/news', async (req, res) => {
  const force = req.query.refresh === '1' || req.query.refresh === 'true';
  const category = req.query.category;
  const lang = req.query.lang === 'hi' ? 'hi' : 'en';
  const q = (req.query.q || '').toString().trim().toLowerCase();

  try {
    const data = await syncAllFeeds(force);
    if (lang === 'hi' && force) {
      await syncHindiFeeds(true);
    }
    let items = data.items;
    if (category && category !== 'All') {
      items = items.filter(
        (i) =>
          i.category.toLowerCase() === category.toLowerCase() ||
          i.region.toLowerCase() === category.toLowerCase()
      );
    }
    if (q) {
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.summary.toLowerCase().includes(q) ||
          i.source.toLowerCase().includes(q)
      );
    }
    const finalItems = await localizeNewsItems(items, lang);
    res.json({
      items: finalItems,
      lang,
      total: finalItems.length,
      lastSynced: data.lastSynced,
      syncDurationMs: data.syncDurationMs || 0,
      liveCount: data.liveCount || 0,
      liveFeedsOk: data.liveFeedsOk || 0,
      totalFeeds: data.totalFeeds || 0,
      sourceStatus: data.sourceStatus,
    });
  } catch (err) {
    const fallbackItems = await localizeNewsItems(CURATED_BREAKING_NEWS, lang);
    res.json({
      items: fallbackItems,
      lang,
      total: fallbackItems.length,
      lastSynced: new Date().toISOString(),
      liveCount: 0,
      liveFeedsOk: 0,
      totalFeeds: GLOBAL_SOURCES.filter((s) => !s.directoryOnly).length,
      error: err.message,
    });
  }
});

app.post('/api/translate', async (req, res) => {
  const texts = Array.isArray(req.body?.texts) ? req.body.texts.slice(0, 40) : [];
  if (texts.length === 0) return res.json({ translations: [] });
  const translations = await translateBatchHi(texts);
  res.json({ translations });
});

function isStrictlyHil(title = '', summary = '') {
  const txt = `${title} ${summary}`.toLowerCase();
  const terms = [
    'hockey india league',
    ' hil ',
    'hil 202',
    'hil auction',
    'kalinga lancers',
    'soorma',
    'hyderabad toofans',
    'apl pipers',
    'tamil nadu strikers',
    'bengal tigers',
    'हॉकी इंडिया लीग',
    'कलिंगा लांसर्स',
    'सूरमा हॉकी',
    'हैदराबाद तूफान्स',
    'एपीएल पाइपर्स',
    'तमिलनाडु स्ट्राइकर्स',
    'बंगाल टाइगर्स',
  ];
  return terms.some((t) => ` ${txt} `.includes(t));
}

function classifyHilCategory(title = '', summary = '') {
  const txt = `${title} ${summary}`.toLowerCase();
  if (txt.includes('women') || txt.includes('navneet') || txt.includes('yibbi') || txt.includes('महिला')) {
    return "Women's HIL";
  }
  if (txt.includes('auction') || txt.includes('lakh') || txt.includes('crore') || txt.includes('sign') || txt.includes('bid') || txt.includes('ऑक्शन') || txt.includes('लाख')) {
    return 'Auction & Signings';
  }
  if (txt.includes('captain') || txt.includes('squad') || txt.includes('coach') || txt.includes('कप्तान')) {
    return 'Captains & Squads';
  }
  if (txt.includes('schedule') || txt.includes('fixture') || txt.includes('mohali') || txt.includes('final') || txt.includes('शेड्यूल') || txt.includes('मोहाली')) {
    return 'Mohali Fixtures';
  }
  return 'HIL 2027';
}

async function syncHilFeeds(force = false) {
  const isFresh =
    hilCache.lastSynced && Date.now() - new Date(hilCache.lastSynced).getTime() < CACHE_TTL_MS;
  if (!force && isFresh) return hilCache;
  if (hilCache.isSyncing) return hilCache;

  hilCache.isSyncing = true;
  const fetchedEn = [];
  const fetchedHi = [];

  await Promise.all([
    ...HIL_RSS_EN.map(async (source) => {
      try {
        const xml = await fetchWithTimeout(source.rssUrl, 6500);
        const items = parseRssItems(xml, source)
          .filter((it) => isStrictlyHil(it.title, it.summary))
          .map((it) => ({ ...it, category: classifyHilCategory(it.title, it.summary) }));
        fetchedEn.push(...items);
      } catch {
        // ignore single feed error
      }
    }),
    ...HIL_RSS_HI.map(async (source) => {
      try {
        const xml = await fetchWithTimeout(source.rssUrl, 6500);
        const items = parseRssItems(xml, source)
          .filter((it) => /[\u0900-\u097F]/.test(it.title) && isStrictlyHil(it.title, it.summary))
          .map((it) => ({
            ...it,
            category: classifyHilCategory(it.title, it.summary),
            summary: it.summary.includes('Click "Read Full Story"')
              ? `${it.source} द्वारा प्रकाशित हॉकी इंडिया लीग (HIL 2027) की ताज़ा खबर।`
              : it.summary,
          }));
        fetchedHi.push(...items);
      } catch {
        // ignore single feed error
      }
    }),
  ]);

  const dedupeSort = (liveArr, curatedArr) => {
    const seen = new Set();
    const out = [];
    for (const it of [...liveArr, ...curatedArr]) {
      const k = it.title.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, '').slice(0, 42);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(it);
    }
    return out.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  };

  hilCache = {
    en: dedupeSort(fetchedEn, HIL_CURATED_EN).slice(0, 40),
    hi: dedupeSort(fetchedHi, HIL_CURATED_HI).slice(0, 40),
    lastSynced: new Date().toISOString(),
    liveCountEn: fetchedEn.length,
    liveCountHi: fetchedHi.length,
    isSyncing: false,
  };
  return hilCache;
}

app.get('/api/hil', async (req, res) => {
  const lang = req.query.lang === 'hi' ? 'hi' : 'en';
  const force = req.query.refresh === '1' || req.query.refresh === 'true';
  try {
    const data = await syncHilFeeds(force);
    const news = lang === 'hi' ? data.hi : data.en;
    const hilMatches = MATCHES.filter((m) => m.tournamentKey === 'hil').map((m) =>
      lang === 'hi'
        ? { ...m, stage: MATCHES_HI[m.id]?.stage || m.stage, note: MATCHES_HI[m.id]?.note || m.note }
        : m
    );
    res.json({
      meta: HIL_META,
      teams: HIL_TEAMS,
      matches: hilMatches,
      news,
      total: news.length,
      liveCount: lang === 'hi' ? data.liveCountHi : data.liveCountEn,
      lastSynced: data.lastSynced,
      lang,
    });
  } catch (err) {
    res.json({
      meta: HIL_META,
      teams: HIL_TEAMS,
      matches: MATCHES.filter((m) => m.tournamentKey === 'hil'),
      news: lang === 'hi' ? HIL_CURATED_HI : HIL_CURATED_EN,
      total: (lang === 'hi' ? HIL_CURATED_HI : HIL_CURATED_EN).length,
      liveCount: 0,
      lastSynced: new Date().toISOString(),
      lang,
      error: err.message,
    });
  }
});

app.get('/api/sources', async (req, res) => {
  if (!newsCache.lastSynced || req.query.refresh === '1') {
    await syncAllFeeds(req.query.refresh === '1');
  }
  const statusMap = new Map((newsCache.sourceStatus || []).map((s) => [s.id, s]));
  const sources = GLOBAL_SOURCES.map((s) => ({
    ...s,
    liveStatus: statusMap.get(s.id) || (s.directoryOnly ? { status: 'directory', count: 0 } : { status: 'pending', count: 0 }),
  }));
  res.json({
    sources,
    lastSynced: newsCache.lastSynced,
    liveFeedsOk: newsCache.liveFeedsOk || 0,
    totalFeeds: GLOBAL_SOURCES.filter((s) => !s.directoryOnly).length,
  });
});

app.get('/api/matches', async (req, res) => {
  const lang = req.query.lang === 'hi' ? 'hi' : 'en';
  if (lang === 'hi') {
    return res.json({
      matches: MATCHES.map((m) => ({
        ...m,
        stage: MATCHES_HI[m.id]?.stage || m.stage,
        note: MATCHES_HI[m.id]?.note || m.note,
      })),
      worldCupHonors: WORLD_CUP_HONORS,
      lang,
    });
  }
  res.json({
    matches: MATCHES,
    worldCupHonors: WORLD_CUP_HONORS,
    lang: 'en',
  });
});

app.get('/api/players', (_req, res) => {
  const bdays = computeBirthdays();
  const byId = new Map(bdays.allUpcoming.map((p) => [p.id, p]));
  const players = PLAYERS.map((p) => byId.get(p.id) || p);
  res.json({ players });
});

app.get('/api/stories', async (req, res) => {
  const lang = req.query.lang === 'hi' ? 'hi' : 'en';
  if (lang === 'hi') {
    return res.json({
      stories: STORIES.map((s) => ({
        ...s,
        title: STORIES_HI[s.id]?.title || s.title,
        subtitle: STORIES_HI[s.id]?.subtitle || s.subtitle,
        quote: STORIES_HI[s.id]?.quote || s.quote,
        translated: true,
      })),
      lang,
    });
  }
  res.json({ stories: STORIES, lang: 'en' });
});

app.get('/api/birthdays', (_req, res) => {
  res.json(computeBirthdays());
});

// Live Wikipedia player photo & extended bio fetcher
app.get('/api/player-wiki', async (req, res) => {
  const title = (req.query.title || '').toString().trim();
  if (!title) return res.status(400).json({ error: 'Missing title' });

  if (wikiCache.has(title)) {
    return res.json(wikiCache.get(title));
  }

  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'HockeyOnStrike/1.0 (https://hockeyonstrike.local)' },
    });
    clearTimeout(timer);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const payload = {
      title: data.title,
      description: data.description || '',
      extract: data.extract || '',
      thumbnail: data.thumbnail?.source || null,
      originalImage: data.originalimage?.source || null,
      wikiUrl: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    };
    wikiCache.set(title, payload);
    res.json(payload);
  } catch (err) {
    res.json({ thumbnail: null, extract: null, error: err.message });
  }
});

// Search ANY field hockey player worldwide via Wikipedia OpenSearch / Query API
app.get('/api/wiki-search', async (req, res) => {
  const q = (req.query.q || '').toString().trim();
  if (!q || q.length < 2) return res.json({ results: [] });

  try {
    const searchQuery = `${q} field hockey`;
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      searchQuery
    )}&gsrlimit=8&prop=pageimages|extracts|info&exintro=1&explaintext=1&exchars=220&piprop=thumbnail&pithumbsize=320&inprop=url&format=json&origin=*`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'HockeyOnStrike/1.0 (https://hockeyonstrike.local)' },
    });
    clearTimeout(timer);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const pages = Object.values(data?.query?.pages || {})
      .sort((a, b) => (a.index || 99) - (b.index || 99))
      .map((p) => ({
        pageId: p.pageid,
        title: p.title,
        extract: p.extract || '',
        thumbnail: p.thumbnail?.source || null,
        url: p.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title)}`,
      }));
    res.json({ results: pages });
  } catch (err) {
    res.json({ results: [], error: err.message });
  }
});

// Serve production frontend build if present
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`\n🏑 Hockey On Strike API running at http://localhost:${PORT}`);
  // Warm both English & native Hindi feeds immediately on boot!
  syncAllFeeds(true)
    .then((c) => {
      console.log(
        `✅ Global Hockey Sync (EN): ${c.liveFeedsOk}/${c.totalFeeds} live feeds | ${c.items.length} stories cached`
      );
    })
    .catch((e) => console.warn('Initial EN sync warning:', e.message));

  syncHindiFeeds(true)
    .then((h) => {
      console.log(`🇮🇳 Native Hindi Hockey Sync: ${h.liveCount} live Hindi stories cached`);
    })
    .catch((e) => console.warn('Initial HI sync warning:', e.message));

  syncHilFeeds(true)
    .then((hil) => {
      console.log(
        `🔥 HIL 2027 Sync: ${hil.liveCountEn} EN / ${hil.liveCountHi} HI live HIL stories cached`
      );
    })
    .catch((e) => console.warn('Initial HIL sync warning:', e.message));
});
