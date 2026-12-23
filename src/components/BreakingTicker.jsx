import React from 'react';
import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../lib/i18n';

export default function BreakingTicker({ items = [] }) {
  const { t } = useLang();
  const headlines = items.slice(0, 10);
  if (headlines.length === 0) return null;
  const doubled = [...headlines, ...headlines];

  return (
    <div className="relative z-40 border-b border-strike-500/40 bg-obsidian-950">
      <div className="mx-auto flex max-w-7xl items-center overflow-hidden">
        <div className="relative z-20 shrink-0 bg-obsidian-950 pr-3">
          <div className="hos-skew-badge -ml-1 flex items-center gap-1.5 bg-gradient-to-r from-strike-600 to-strike-500 px-4 py-1.5 shadow-lg">
            <span className="flex items-center gap-1.5 font-display text-xs font-extrabold italic tracking-widest text-white sm:text-sm">
              <Zap className="h-3.5 w-3.5 fill-gold-300 text-gold-300" />
              {t.breaking}
            </span>
          </div>
        </div>

        <div className="ticker-wrap relative z-10 flex-1 overflow-hidden bg-gradient-to-r from-strike-900/60 via-obsidian-900 to-obsidian-900 py-1.5 pl-4">
          <div className="ticker-track flex w-max animate-ticker items-center gap-8 whitespace-nowrap">
            {doubled.map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                to="/news"
                className="flex items-center gap-2 text-xs font-medium text-slate-200 transition hover:text-gold-400"
              >
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-gold-300">
                  {item.source}
                </span>
                <span>{item.title}</span>
                <span className="text-strike-500">//</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
