import React, { useMemo, useState } from 'react';
import { Globe, ExternalLink, RefreshCw, CheckCircle2, Clock } from 'lucide-react';
import { useLang } from '../lib/i18n';

export default function SourcesPage({ sources, lastSynced, liveFeedsOk, totalFeeds, isSyncing, onSync }) {
  const { t } = useLang();
  const [region, setRegion] = useState('All');

  const regions = useMemo(
    () => ['All', ...Array.from(new Set(sources.map((s) => s.region)))],
    [sources]
  );

  const filtered = useMemo(
    () => (region === 'All' ? sources : sources.filter((s) => s.region === region)),
    [sources, region]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="hos-slash"><span /><span /></span>
            <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-5xl">
              {t.sources.title1} <span className="text-gold-400">{t.sources.title2}</span>
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-400">
            {t.sources.sub(sources.length)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> {t.sources.rssConnected(liveFeedsOk, totalFeeds)}
            </span>
            {lastSynced && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-0.5 text-slate-300">
                <Clock className="h-3 w-3" /> Synced {new Date(lastSynced).toLocaleTimeString('en-IN')}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={onSync}
          disabled={isSyncing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-strike-600 to-strike-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? t.sources.testing : t.sources.testSync}
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {regions.map((r) => (
          <button
            key={r}
            onClick={() => setRegion(r)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
              region === r
                ? 'bg-gold-400 text-obsidian-950'
                : 'border border-white/10 bg-obsidian-900 text-slate-300 hover:border-gold-400/40'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => {
          const st = s.liveStatus?.status;
          const isLive = st === 'live';
          const isDir = s.directoryOnly;

          return (
            <div key={s.id} className="hos-card flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{s.countryFlag}</span>
                    <div>
                      <h3 className="font-display text-xl font-bold leading-tight text-white">
                        {s.name}
                      </h3>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {s.region} • {s.category}
                      </span>
                    </div>
                  </div>

                  {isDir ? (
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                      Portal
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        isLive
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${isLive ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                      {isLive ? `LIVE (${s.liveStatus.count})` : 'FALLBACK'}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-400">{s.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                <span className="font-mono text-[11px] text-slate-500">
                  {!isDir && s.liveStatus?.latencyMs ? `${s.liveStatus.latencyMs}ms sync` : 'Official site'}
                </span>
                <a
                  href={s.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-gold-400 hover:text-gold-300"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {t.sources.visitWebsite}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
