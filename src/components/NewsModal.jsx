import React, { useState } from 'react';
import { X, ExternalLink, Copy, Check, Globe, Clock, Zap } from 'lucide-react';
import { timeAgo } from '../lib/api';
import { useLang } from '../lib/i18n';

export default function NewsModal({ item, onClose }) {
  const [copied, setCopied] = useState(false);
  const { t } = useLang();
  if (!item) return null;

  const handleCopy = () => {
    const text = `🏑 ${item.title}\nSource: ${item.source}\nRead: ${item.link}\n— via Hockey On Strike`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-obsidian-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-strike-600 via-gold-400 to-strike-600" />
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {item.isBreaking && (
                <span className="inline-flex items-center gap-1 rounded bg-strike-600 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  <Zap className="h-3 w-3 fill-gold-300 text-gold-300" />
                  Breaking
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-0.5 text-xs font-semibold text-gold-300">
                <Globe className="h-3 w-3" />
                {item.source}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-400">
                <Clock className="h-3 w-3" />
                {timeAgo(item.publishedAt)}
              </span>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl">
            {item.title}
          </h2>

          <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span className="rounded bg-white/5 px-2 py-0.5">Category: {item.category}</span>
            <span className="rounded bg-white/5 px-2 py-0.5">Region: {item.region}</span>
            {item.isLive && (
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                Live RSS Synced
              </span>
            )}
          </div>

          <p className="mt-5 text-base leading-relaxed text-slate-300">{item.summary}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
            <a
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-strike-600 to-strike-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-strike-600/30 transition hover:brightness-110"
            >
              {t.news.readFullOn(item.source)}
              <ExternalLink className="h-4 w-4" />
            </a>

            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              {copied ? t.news.copiedCaption : t.news.copyShare}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
