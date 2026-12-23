import React, { useMemo, useState } from 'react';
import { RefreshCw, Search, Bookmark, Globe, Zap } from 'lucide-react';
import NewsCard from '../components/NewsCard';

const CATEGORIES = [
  'All',
  'India & HIL',
  'FIH Global',
  'Europe',
  'Australia & Oceania',
  "Women's Hockey",
  'Transfers & Auctions',
  'Saved',
];

export default function NewsPage({
  news,
  sourceStatus,
  lastSynced,
  liveCount,
  liveFeedsOk,
  totalFeeds,
  isSyncing,
  onSync,
  savedNews,
  onToggleSaveNews,
  onOpenNews,
}) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return news.filter((item) => {
      if (category === 'Saved') {
        if (!savedNews.has(item.id)) return false;
      } else if (category !== 'All' && item.category !== category) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.source.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [news, category, query, savedNews]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="hos-slash"><span /><span /></span>
            <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-5xl">
              Global <span className="text-strike-400">Breaking News</span>
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-400">
            Duniya bhar ki hockey websites (FIH, Hockey India, The Hockey Paper, EuroHockey, Hockey Australia &amp; more) se seedhi live news.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-300">
              <Globe className="h-3 w-3" />
              {liveFeedsOk}/{totalFeeds} Feeds Live
            </span>
            <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-slate-300">
              {liveCount} Live Headlines Synced
            </span>
            {lastSynced && (
              <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-slate-400">
                Updated {new Date(lastSynced).toLocaleTimeString('en-IN')}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={onSync}
          disabled={isSyncing}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-strike-600 to-strike-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-strike-600/30 transition hover:brightness-110 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Syncing World Feeds...' : 'Sync All Global Feeds'}
        </button>
      </div>

      {/* Live Source Pills */}
      {sourceStatus?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {sourceStatus.map((s) => (
            <a
              key={s.id}
              href={s.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-obsidian-900 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-gold-400/40"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  s.status === 'live' ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span>{s.countryFlag}</span>
              <span className="font-semibold">{s.shortName}</span>
              <span className="font-mono text-[10px] text-slate-500">({s.count})</span>
            </a>
          ))}
        </div>
      )}

      {/* Search + Category Chips */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-gold-400 text-obsidian-950 shadow-md shadow-gold-500/20'
                  : 'border border-white/10 bg-obsidian-900 text-slate-300 hover:border-gold-400/40 hover:text-white'
              }`}
            >
              {cat === 'Saved' && <Bookmark className="h-3 w-3" />}
              {cat === 'All' && <Zap className="h-3 w-3" />}
              {cat}
              {cat === 'Saved' && ` (${savedNews.size})`}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search news, player, team, HIL..."
            className="w-full rounded-xl border border-white/10 bg-obsidian-900 py-2.5 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:border-gold-400/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="hos-card mt-8 rounded-2xl p-12 text-center">
          <p className="font-display text-2xl font-bold text-slate-300">No stories matched your filter.</p>
          <p className="mt-1 text-sm text-slate-500">Try switching back to "All" or clearing the search box.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <NewsCard
              key={item.id}
              item={item}
              isSaved={savedNews.has(item.id)}
              onToggleSave={onToggleSaveNews}
              onOpen={onOpenNews}
            />
          ))}
        </div>
      )}
    </div>
  );
}
