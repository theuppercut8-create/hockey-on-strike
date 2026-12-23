import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Globe,
  X,
  Trophy,
  Cake,
  MapPin,
  Shield,
  ExternalLink,
  Loader2,
  Newspaper,
} from 'lucide-react';
import PlayerAvatar from '../components/PlayerAvatar';
import { useLang } from '../lib/i18n';

const POSITIONS = ['All', 'Forward', 'Midfielder', 'Defender', 'Goalkeeper', 'Legend'];

export default function PlayersPage({ players, news }) {
  const { t } = useLang();
  const [country, setCountry] = useState('All');
  const [position, setPosition] = useState('All');
  const [gender, setGender] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [wikiExtra, setWikiExtra] = useState(null);

  // Global Wikipedia live search
  const [globalQuery, setGlobalQuery] = useState('');
  const [globalResults, setGlobalResults] = useState([]);
  const [globalLoading, setGlobalLoading] = useState(false);

  const countries = useMemo(
    () => ['All', ...Array.from(new Set(players.map((p) => p.country))).sort()],
    [players]
  );

  const filtered = useMemo(() => {
    return players.filter((p) => {
      if (country !== 'All' && p.country !== country) return false;
      if (position !== 'All' && p.position !== position) return false;
      if (gender !== 'All' && p.gender !== gender) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.country.toLowerCase().includes(q) ||
          (p.nickname || '').toLowerCase().includes(q) ||
          (p.club || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [players, country, position, gender, query]);

  useEffect(() => {
    if (!selected?.wikiTitle) {
      setWikiExtra(null);
      return;
    }
    setWikiExtra(null);
    fetch(`/api/player-wiki?title=${encodeURIComponent(selected.wikiTitle)}`)
      .then((r) => r.json())
      .then((d) => setWikiExtra(d))
      .catch(() => {});
  }, [selected]);

  const handleGlobalSearch = async (e) => {
    e.preventDefault();
    if (!globalQuery.trim()) return;
    setGlobalLoading(true);
    try {
      const res = await fetch(`/api/wiki-search?q=${encodeURIComponent(globalQuery.trim())}`);
      const data = await res.json();
      setGlobalResults(data.results || []);
    } catch {
      setGlobalResults([]);
    } finally {
      setGlobalLoading(false);
    }
  };

  const relatedNews = useMemo(() => {
    if (!selected) return [];
    const lastName = selected.name.split(' ').slice(-1)[0].toLowerCase();
    return news
      .filter(
        (n) =>
          n.title.toLowerCase().includes(selected.name.toLowerCase()) ||
          (lastName.length > 4 && n.title.toLowerCase().includes(lastName))
      )
      .slice(0, 4);
  }, [selected, news]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-2">
          <span className="hos-slash"><span /><span /></span>
          <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-5xl">
            {t.players.title1} <span className="text-gold-400">{t.players.title2}</span>
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-400">
          {t.players.sub(players.length)}
        </p>
      </div>

      {/* GLOBAL ANY-PLAYER LIVE SEARCH */}
      <form
        onSubmit={handleGlobalSearch}
        className="hos-card mt-6 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400">
          <Globe className="h-4 w-4" />
          {t.players.searchGlobalLabel}
        </div>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={globalQuery}
            onChange={(e) => setGlobalQuery(e.target.value)}
            placeholder={t.players.searchGlobalPlaceholder}
            className="w-full rounded-xl border border-white/10 bg-obsidian-950 py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:border-gold-400/60 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={globalLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-strike-600 to-strike-500 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {globalLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
          {t.players.findProfile}
        </button>
      </form>

      {globalResults.length > 0 && (
        <div className="mt-4 rounded-2xl border border-gold-400/30 bg-obsidian-900/90 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold uppercase text-gold-400">
              Live Global Search Results ({globalResults.length})
            </h3>
            <button
              onClick={() => setGlobalResults([])}
              className="text-xs text-slate-400 hover:text-white"
            >
              Clear Results
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {globalResults.map((r) => (
              <a
                key={r.pageId}
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-obsidian-950 p-3 transition hover:border-gold-400/50"
              >
                <div className="flex items-start gap-3">
                  {r.thumbnail ? (
                    <img
                      src={r.thumbnail}
                      alt={r.title}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xl">
                      🏑
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="truncate font-bold text-white">{r.title}</div>
                    <p className="mt-1 line-clamp-3 text-[11px] text-slate-400">{r.extract}</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-end gap-1 text-[11px] font-semibold text-gold-400">
                  Full Wiki Profile <ExternalLink className="h-3 w-3" />
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Local Roster Filters */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="rounded-xl border border-white/10 bg-obsidian-900 px-3 py-2 text-xs font-semibold text-white focus:border-gold-400 focus:outline-none"
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? t.players.allCountries : c}
              </option>
            ))}
          </select>

          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="rounded-xl border border-white/10 bg-obsidian-900 px-3 py-2 text-xs font-semibold text-white focus:border-gold-400 focus:outline-none"
          >
            <option value="All">{t.players.menWomen}</option>
            <option value="Men">Men</option>
            <option value="Women">Women</option>
          </select>

          <div className="flex flex-wrap gap-1.5">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                onClick={() => setPosition(pos)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  position === pos
                    ? 'bg-gold-400 text-obsidian-950'
                    : 'border border-white/10 bg-obsidian-900 text-slate-300 hover:border-gold-400/40'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.players.filterRoster}
            className="w-full rounded-xl border border-white/10 bg-obsidian-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-gold-400/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Player Cards Grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelected(p)}
            className="hos-card group flex flex-col justify-between rounded-2xl p-4 text-left"
          >
            <div>
              <div className="flex items-start gap-3">
                <PlayerAvatar player={p} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-display text-xl font-extrabold leading-tight text-white group-hover:text-gold-400">
                      {p.name}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-gold-300">
                    {p.flag} {p.country}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {p.position} • #{p.jersey}
                  </div>
                </div>
              </div>

              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-400">{p.bio}</p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/5 pt-3 text-center">
              <div>
                <div className="font-display text-lg font-extrabold text-white">{p.caps}</div>
                <div className="font-mono text-[9px] uppercase text-slate-500">{t.players.caps}</div>
              </div>
              <div>
                <div className="font-display text-lg font-extrabold text-gold-400">{p.goals}</div>
                <div className="font-mono text-[9px] uppercase text-slate-500">{t.players.goals}</div>
              </div>
              <div>
                <div className="font-display text-lg font-extrabold text-strike-400">
                  {p.position === 'Legend' ? 'ICON' : p.currentAge}
                </div>
                <div className="font-mono text-[9px] uppercase text-slate-500">
                  {p.position === 'Legend' ? t.players.status : t.players.age}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Player Profile Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-obsidian-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-strike-600 via-gold-400 to-strike-600" />
            <button
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 rounded-lg bg-black/40 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="p-6 sm:p-8">
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                <PlayerAvatar player={selected} size="xl" />
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                    <span className="rounded-full bg-strike-600 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                      #{selected.jersey} • {selected.position}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-gold-300">
                      {selected.flag} {selected.country} ({selected.gender})
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-4xl font-extrabold italic uppercase text-white">
                    {selected.name}
                  </h2>
                  {selected.nickname && (
                    <p className="font-mono text-xs uppercase tracking-widest text-gold-400">
                      “{selected.nickname}” — {selected.role}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-obsidian-950/75 p-3 text-center">
                    <div>
                      <div className="font-display text-2xl font-extrabold text-white">{selected.caps}</div>
                      <div className="font-mono text-[10px] uppercase text-slate-400">Intl Caps</div>
                    </div>
                    <div>
                      <div className="font-display text-2xl font-extrabold text-gold-400">{selected.goals}</div>
                      <div className="font-mono text-[10px] uppercase text-slate-400">Intl Goals</div>
                    </div>
                    <div>
                      <div className="font-display text-2xl font-extrabold text-strike-400">
                        {selected.position === 'Legend' ? '1905' : selected.currentAge}
                      </div>
                      <div className="font-mono text-[10px] uppercase text-slate-400">
                        {selected.position === 'Legend' ? 'Born' : 'Age'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Meta Details */}
              <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
                <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/5 p-3">
                  <Cake className="h-4 w-4 shrink-0 text-gold-400" />
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">{t.players.birthday}</div>
                    <div className="font-semibold text-white">{selected.displayDob}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/5 p-3">
                  <MapPin className="h-4 w-4 shrink-0 text-strike-400" />
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">{t.players.birthplace}</div>
                    <div className="font-semibold text-white">{selected.birthplace}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/5 p-3">
                  <Shield className="h-4 w-4 shrink-0 text-sky-400" />
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">{t.players.club}</div>
                    <div className="font-semibold text-white">{selected.club}</div>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div className="mt-6">
                <h3 className="font-display text-lg font-bold uppercase tracking-wider text-gold-400">
                  {t.players.bioHeading}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{selected.bio}</p>
                {wikiExtra?.extract && wikiExtra.extract !== selected.bio && (
                  <p className="mt-3 rounded-xl border border-white/5 bg-obsidian-950/60 p-3 text-xs leading-relaxed text-slate-400">
                    <span className="font-bold text-slate-200">Extended Global Record: </span>
                    {wikiExtra.extract}
                  </p>
                )}
              </div>

              {/* Achievements */}
              <div className="mt-6">
                <h3 className="flex items-center gap-1.5 font-display text-lg font-bold uppercase tracking-wider text-gold-400">
                  <Trophy className="h-4 w-4" /> {t.players.achievements}
                </h3>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {selected.achievements.map((a) => (
                    <li
                      key={a}
                      className="flex items-start gap-2 rounded-xl border border-white/5 bg-white/5 p-2.5 text-xs text-slate-200"
                    >
                      <span className="mt-0.5 text-gold-400">★</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Related Live News */}
              {relatedNews.length > 0 && (
                <div className="mt-6">
                  <h3 className="flex items-center gap-1.5 font-display text-lg font-bold uppercase tracking-wider text-strike-400">
                    <Newspaper className="h-4 w-4" /> {t.players.relatedNews} {selected.name}
                  </h3>
                  <div className="mt-2 space-y-2">
                    {relatedNews.map((n) => (
                      <a
                        key={n.id}
                        href={n.link}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-obsidian-950 p-3 text-xs transition hover:border-gold-400/50"
                      >
                        <span className="font-semibold text-white">{n.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {wikiExtra?.wikiUrl && (
                <div className="mt-6 border-t border-white/10 pt-4">
                  <a
                    href={wikiExtra.wikiUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400 hover:underline"
                  >
                    {t.players.openWiki} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
