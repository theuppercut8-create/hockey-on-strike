import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Clock, X, Quote, Share2, Check, ArrowRight, Globe, ExternalLink } from 'lucide-react';
import { useLang } from '../lib/i18n';

export default function StoriesPage({ stories, news }) {
  const { lang, t } = useLang();
  const [category, setCategory] = useState('All');
  const [active, setActive] = useState(null);
  const [activeParagraphs, setActiveParagraphs] = useState([]);
  const [translatingStory, setTranslatingStory] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!active) {
      setActiveParagraphs([]);
      return;
    }
    if (lang !== 'hi') {
      setActiveParagraphs(active.paragraphs || []);
      setTranslatingStory(false);
      return;
    }
    setActiveParagraphs(active.paragraphs || []);
    setTranslatingStory(true);
    fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: active.paragraphs || [] }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.translations) && d.translations.length === (active.paragraphs || []).length) {
          setActiveParagraphs(d.translations);
        }
      })
      .catch(() => {})
      .finally(() => setTranslatingStory(false));
  }, [active, lang]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(stories.map((s) => s.category)))],
    [stories]
  );

  const filtered = useMemo(
    () => (category === 'All' ? stories : stories.filter((s) => s.category === category)),
    [stories, category]
  );

  const worldFeatureNews = useMemo(
    () =>
      news
        .filter(
          (n) =>
            n.category === 'Transfers & Auctions' ||
            n.title.toLowerCase().includes('story') ||
            n.title.toLowerCase().includes('captain') ||
            n.title.toLowerCase().includes('journey') ||
            n.title.toLowerCase().includes('record')
        )
        .slice(0, 6),
    [news]
  );

  const handleCopy = (story) => {
    navigator.clipboard?.writeText(
      `🏑 ${story.title}\n${story.subtitle}\n— Read more on Hockey On Strike`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-2">
          <span className="hos-slash"><span /><span /></span>
          <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-5xl">
            {t.stories.title1} <span className="text-gold-400">{t.stories.title2}</span>
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-400">
          {t.stories.sub}
        </p>
      </div>

      {/* Category Chips */}
      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
              category === c
                ? 'bg-gold-400 text-obsidian-950'
                : 'border border-white/10 bg-obsidian-900 text-slate-300 hover:border-gold-400/40'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Editorial Grid */}
      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s, idx) => (
          <article
            key={s.id}
            onClick={() => setActive(s)}
            className={`hos-card group cursor-pointer overflow-hidden rounded-2xl ${
              idx === 0 && category === 'All' ? 'md:col-span-2' : ''
            }`}
          >
            <div
              className="h-2 w-full"
              style={{
                background: `linear-gradient(90deg, ${s.accent || '#E11D2E'}, #F5B727)`,
              }}
            />
            <div className="flex h-full flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold-300">
                    {s.category}
                  </span>
                  <span className="text-slate-400">
                    {s.flag} {s.player}
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                    <Clock className="h-3 w-3" /> {s.readTime}
                  </span>
                </div>

                <h2
                  className={`mt-3 font-display font-extrabold leading-tight text-white transition group-hover:text-gold-400 ${
                    idx === 0 && category === 'All' ? 'text-3xl sm:text-4xl' : 'text-2xl'
                  }`}
                >
                  {s.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{s.subtitle}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                <span className="font-mono text-slate-500">{s.publishedAt}</span>
                <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-gold-400 group-hover:translate-x-0.5 transition">
                  {t.stories.readFullStory} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Live Worldwide Features */}
      {worldFeatureNews.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-strike-400" />
            <h2 className="font-display text-2xl font-extrabold italic uppercase text-white">
              {t.stories.liveTitle1} <span className="text-strike-400">{t.stories.liveTitle2}</span>
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {worldFeatureNews.map((n) => (
              <a
                key={n.id}
                href={n.link}
                target="_blank"
                rel="noreferrer"
                className="hos-card flex flex-col justify-between rounded-2xl p-4"
              >
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase text-gold-400">
                    {n.countryFlag} {n.source}
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-white">
                    {n.title}
                  </h3>
                </div>
                <div className="mt-3 flex items-center justify-end gap-1 text-xs font-semibold text-gold-400">
                  {t.stories.openStory} <ExternalLink className="h-3 w-3" />
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Full Story Reader Modal */}
      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActive(null)}
        >
          <article
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-obsidian-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="h-2 w-full"
              style={{
                background: `linear-gradient(90deg, ${active.accent || '#E11D2E'}, #F5B727)`,
              }}
            />
            <button
              onClick={() => setActive(null)}
              className="absolute right-4 top-4 rounded-lg bg-black/40 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded bg-strike-600 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                  <BookOpen className="h-3 w-3" />
                  {active.category}
                </span>
                <span className="font-semibold text-gold-300">
                  {active.flag} {active.player} ({active.country})
                </span>
                <span className="font-mono text-slate-400">• {active.readTime}</span>
              </div>

              <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                {active.title}
              </h2>
              <p className="mt-2 text-base font-medium text-gold-300/90">{active.subtitle}</p>

              <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-slate-300">
                {translatingStory && (
                  <p className="font-mono text-xs text-gold-300">
                    🇮🇳 कहानी का हिंदी अनुवाद हो रहा है...
                  </p>
                )}
                {(activeParagraphs.length > 0 ? activeParagraphs : active.paragraphs).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {active.quote && (
                <blockquote className="mt-7 rounded-2xl border-l-4 border-gold-400 bg-obsidian-950/80 p-5">
                  <Quote className="mb-2 h-5 w-5 text-gold-400" />
                  <p className="font-display text-xl font-bold italic text-white">{active.quote}</p>
                </blockquote>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <span className="font-mono text-xs text-slate-500">
                  Published {active.publishedAt} • Hockey On Strike Editorial
                </span>
                <button
                  onClick={() => handleCopy(active)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
                  {copied ? t.stories.copied : t.stories.copyShare}
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
