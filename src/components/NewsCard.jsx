import React from 'react';
import { ExternalLink, Bookmark, Clock, Zap } from 'lucide-react';
import { timeAgo } from '../lib/api';
import { useLang } from '../lib/i18n';

export default function NewsCard({ item, isSaved, onToggleSave, onOpen }) {
  const { t } = useLang();
  return (
    <article className="hos-card group flex h-full flex-col justify-between rounded-2xl p-5">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {item.isBreaking && (
              <span className="inline-flex items-center gap-1 rounded bg-strike-600 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                <Zap className="h-2.5 w-2.5 fill-gold-300 text-gold-300" />
                {t.breaking}
              </span>
            )}
            <span
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200"
            >
              <span>{item.countryFlag || '🌐'}</span>
              <span>{item.source}</span>
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave?.(item.id);
            }}
            aria-label="Save article"
            className={`rounded-lg p-1.5 transition ${
              isSaved
                ? 'bg-gold-500/20 text-gold-400'
                : 'text-slate-500 hover:bg-white/5 hover:text-slate-200'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-gold-400' : ''}`} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpen?.(item)}
          className="text-left"
        >
          <h3 className="font-display text-xl font-bold leading-snug text-white transition group-hover:text-gold-400">
            {item.title}
          </h3>
        </button>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-400">
          {item.summary}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/5 pt-3 text-xs">
        <div className="flex items-center gap-3 text-slate-500">
          <span className="inline-flex items-center gap-1 font-mono text-[11px]">
            <Clock className="h-3 w-3" />
            {timeAgo(item.publishedAt)}
          </span>
          <span className="hidden rounded bg-white/5 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400 sm:inline">
            {item.category}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpen?.(item)}
            className="text-xs font-semibold text-slate-300 hover:text-white"
          >
            {t.news.details}
          </button>
          <a
            href={item.link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-gold-400 hover:text-gold-300"
          >
            {t.news.read}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </article>
  );
}
