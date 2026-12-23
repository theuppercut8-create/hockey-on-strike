import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Newspaper,
  Calendar,
  Users,
  BookOpen,
  Cake,
  Globe,
  Menu,
  X,
  RefreshCw,
  Home,
  Flame,
} from 'lucide-react';
import { useLang } from '../lib/i18n';

export default function Navbar({ liveFeedsOk = 0, totalFeeds = 9, onSync, isSyncing }) {
  const [open, setOpen] = useState(false);
  const { lang, setLang, t } = useLang();

  const NAV_ITEMS = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/news', label: t.nav.news, icon: Newspaper },
    { to: '/hil', label: t.nav.hil, icon: Flame, highlight: true },
    { to: '/matches', label: t.nav.matches, icon: Calendar },
    { to: '/players', label: t.nav.players, icon: Users },
    { to: '/stories', label: t.nav.stories, icon: BookOpen },
    { to: '/birthdays', label: t.nav.birthdays, icon: Cake },
    { to: '/sources', label: t.nav.sources, icon: Globe },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-obsidian-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <Link to="/" className="group flex shrink-0 items-center gap-2.5 sm:gap-3">
          <img
            src="/brand/logo-transparent.png"
            alt="Hockey On Strike Logo"
            className="h-10 w-10 object-contain drop-shadow-[0_0_12px_rgba(225,29,46,0.55)] transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12"
          />
          <div className="leading-none">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-extrabold italic tracking-wide text-white sm:text-2xl">
                HOCKEY <span className="text-gold-400">ON STRIKE</span>
              </span>
              <span className="hos-slash hidden xl:inline-flex" aria-hidden="true">
                <span />
                <span />
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400 sm:text-[10px]">
              {t.brandSub}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end, highlight }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold uppercase tracking-wide transition-all xl:px-2.5 ${
                  isActive
                    ? 'bg-gradient-to-r from-strike-600 to-strike-500 text-white shadow-lg shadow-strike-600/30'
                    : highlight
                    ? 'border border-gold-400/40 bg-gold-400/10 text-gold-300 hover:bg-gold-400/20'
                    : 'text-slate-300 hover:bg-white/5 hover:text-gold-400'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Language Toggle + Sync Status + Mobile toggle */}
        <div className="flex shrink-0 items-center gap-2">
          {/* EN / हिं Switch */}
          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex items-center rounded-full border border-gold-400/40 bg-obsidian-900 p-0.5 font-mono text-[11px] font-bold"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`rounded-full px-2.5 py-1 transition ${
                lang === 'en'
                  ? 'bg-gold-400 text-obsidian-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`rounded-full px-2.5 py-1 transition ${
                lang === 'hi'
                  ? 'bg-strike-500 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              हिं
            </button>
          </div>

          <button
            onClick={onSync}
            disabled={isSyncing}
            title="Sync all global hockey websites now"
            className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-60 sm:flex"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="whitespace-nowrap">
              {isSyncing ? t.syncing : t.liveBadge(liveFeedsOk, totalFeeds)}
            </span>
            <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 p-2 text-slate-200 hover:bg-white/10 lg:hidden"
            aria-label="Toggle Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-white/10 bg-obsidian-900/95 px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold uppercase tracking-wider ${
                    isActive
                      ? 'bg-strike-600 text-white'
                      : 'bg-white/5 text-slate-200 hover:bg-white/10'
                  }`
                }
              >
                <Icon className="h-4 w-4 text-gold-400" />
                {label}
              </NavLink>
            ))}
          </div>
          <button
            onClick={() => {
              onSync?.();
              setOpen(false);
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 py-2 font-mono text-xs font-semibold text-emerald-300"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? t.syncingWorld : t.syncFeedsBtn(liveFeedsOk, totalFeeds)}
          </button>
        </div>
      )}
    </header>
  );
}
