import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Zap,
  Calendar,
  Cake,
  Trophy,
  Globe,
  BookOpen,
  Users,
  MapPin,
} from 'lucide-react';
import NewsCard from '../components/NewsCard';
import PlayerAvatar from '../components/PlayerAvatar';
import { getMatchCountdown } from '../lib/api';
import { useLang } from '../lib/i18n';

export default function HomePage({
  news,
  matches,
  stories,
  birthdays,
  liveFeedsOk,
  totalFeeds,
  savedNews,
  onToggleSaveNews,
  onOpenNews,
}) {
  const { t } = useLang();
  const leadStory = news[0];
  const topNews = news.slice(1, 7);
  const upcomingMatches = matches.filter((m) => m.status === 'upcoming').slice(0, 4);
  const featuredStory = stories[0];
  const spotlightBirthdays = [
    ...(birthdays?.today || []),
    ...(birthdays?.next7Days || []),
    ...(birthdays?.upcoming30Days || []),
  ].slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* HERO BROADCAST BANNER */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-obsidian-900 shadow-2xl">
        <img
          src="/brand/banner.jpg"
          alt="Hockey On Strike Stadium"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian-950 via-obsidian-950/88 to-obsidian-950/55" />
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-strike-600 via-gold-400 to-strike-600" />

        <div className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-strike-600 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-white shadow-lg shadow-strike-600/40">
                <span className="h-2 w-2 animate-pulse rounded-full bg-gold-300" />
                {t.home.liveGlobal}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                <Globe className="h-3 w-3" />
                {t.home.feedsSynced(liveFeedsOk, totalFeeds)}
              </span>
            </div>

            {leadStory ? (
              <>
                <h1 className="mt-4 font-display text-3xl font-extrabold italic leading-[1.06] tracking-tight text-white sm:text-5xl">
                  {leadStory.title}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {leadStory.summary}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => onOpenNews(leadStory)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-strike-600 to-strike-500 px-5 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-strike-600/35 transition hover:brightness-110"
                  >
                    <Zap className="h-4 w-4 fill-gold-300 text-gold-300" />
                    {t.home.readFullUpdate}
                  </button>
                  <Link
                    to="/matches"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold uppercase tracking-wider text-white backdrop-blur transition hover:border-gold-400/50 hover:bg-white/10"
                  >
                    <Calendar className="h-4 w-4 text-gold-400" />
                    {t.home.matchSchedules}
                  </Link>
                </div>
              </>
            ) : (
              <h1 className="mt-4 font-display text-4xl font-extrabold italic text-white">
                HOCKEY <span className="text-gold-400">ON STRIKE</span>
              </h1>
            )}
          </div>

          {/* Right Brand Shield & Quick Stats */}
          <div className="flex flex-col items-center lg:col-span-4">
            <img
              src="/brand/logo-transparent.png"
              alt="Hockey On Strike"
              className="w-44 drop-shadow-[0_0_28px_rgba(225,29,46,0.55)] sm:w-52"
            />
            <div className="mt-4 grid w-full max-w-xs grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-obsidian-950/75 p-2.5">
                <div className="font-display text-2xl font-extrabold text-gold-400">{news.length}</div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">{t.home.statLiveNews}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-obsidian-950/75 p-2.5">
                <div className="font-display text-2xl font-extrabold text-white">{matches.length}</div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">{t.home.statMatches}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-obsidian-950/75 p-2.5">
                <div className="font-display text-2xl font-extrabold text-strike-400">16+</div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">{t.home.statWorldSites}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK 5-SECTION HUB BAR */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { to: '/news', label: t.nav.news, sub: t.home.hubNewsSub, icon: Zap, color: 'text-strike-400' },
          { to: '/matches', label: t.nav.matches, sub: t.home.hubMatchesSub, icon: Calendar, color: 'text-gold-400' },
          { to: '/players', label: t.nav.players, sub: t.home.hubPlayersSub, icon: Users, color: 'text-sky-400' },
          { to: '/stories', label: t.nav.stories, sub: t.home.hubStoriesSub, icon: BookOpen, color: 'text-emerald-400' },
          { to: '/birthdays', label: t.nav.birthdays, sub: t.home.hubBirthdaysSub(birthdays?.today?.length || 0), icon: Cake, color: 'text-pink-400' },
        ].map(({ to, label, sub, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className="hos-card group flex items-center gap-3 rounded-2xl p-4"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5">
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-base font-bold uppercase tracking-wide text-white group-hover:text-gold-400">
                {label}
              </div>
              <div className="truncate text-[11px] text-slate-400">{sub}</div>
            </div>
          </Link>
        ))}
      </section>

      {/* UPCOMING MATCHDAY STRIP */}
      <section className="mt-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="hos-slash"><span /><span /></span>
              <h2 className="font-display text-2xl font-extrabold italic uppercase tracking-wide text-white sm:text-3xl">
                {t.home.upcomingTitle1} <span className="text-gold-400">{t.home.upcomingTitle2}</span>
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              {t.home.upcomingSub}
            </p>
          </div>
          <Link to="/matches" className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-gold-400 hover:text-gold-300">
            {t.home.fullSchedule} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {upcomingMatches.map((m) => (
            <Link key={m.id} to="/matches" className="hos-card flex flex-col justify-between rounded-2xl p-4">
              <div>
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider">
                  <span className="rounded bg-strike-600/25 px-2 py-0.5 font-bold text-strike-400">
                    {m.gender} • {m.tournamentKey === 'hil' ? 'HIL' : 'PRO LEAGUE'}
                  </span>
                  <span className="font-semibold text-gold-400">{getMatchCountdown(m.date)}</span>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-bold text-white">
                      <span>{m.teamA.flag}</span> {m.teamA.name}
                    </span>
                    <span className="font-mono text-xs text-slate-500">{m.teamA.code}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-bold text-white">
                      <span>{m.teamB.flag}</span> {m.teamB.name}
                    </span>
                    <span className="font-mono text-xs text-slate-500">{m.teamB.code}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 border-t border-white/5 pt-2.5 text-[11px] text-slate-400">
                <div className="font-mono font-semibold text-slate-200">
                  {m.displayDate} • {m.displayTimeIST}
                </div>
                <div className="mt-0.5 flex items-center gap-1 truncate text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {m.venue}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* MAIN GRID: BREAKING NEWS + BIRTHDAYS SIDEBAR */}
      <section className="mt-12 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="hos-slash"><span /><span /></span>
              <h2 className="font-display text-2xl font-extrabold italic uppercase tracking-wide text-white sm:text-3xl">
                {t.home.worldTitle1} <span className="text-strike-400">{t.home.worldTitle2}</span>
              </h2>
            </div>
            <Link to="/news" className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-gold-400 hover:text-gold-300">
              {t.home.allNews(news.length)} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {topNews.map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                isSaved={savedNews.has(item.id)}
                onToggleSave={onToggleSaveNews}
                onOpen={onOpenNews}
              />
            ))}
          </div>
        </div>

        {/* Right Sidebar: Birthdays + Featured Story */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Birthdays Widget */}
          <div className="hos-card rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cake className="h-5 w-5 text-gold-400" />
                <h3 className="font-display text-xl font-extrabold italic uppercase tracking-wide text-white">
                  {t.home.birthdaysTitle1} <span className="text-gold-400">{t.home.birthdaysTitle2}</span>
                </h3>
              </div>
              <Link to="/birthdays" className="text-xs font-bold text-gold-400 hover:underline">
                {t.home.calendarLink}
              </Link>
            </div>

            <div className="space-y-3">
              {spotlightBirthdays.map((p) => (
                <Link
                  key={p.id}
                  to="/birthdays"
                  className={`flex items-center gap-3 rounded-xl border p-2.5 transition hover:border-gold-400/50 ${
                    p.isToday
                      ? 'border-gold-400/60 bg-gradient-to-r from-gold-500/15 to-strike-600/10'
                      : 'border-white/5 bg-obsidian-950/60'
                  }`}
                >
                  <PlayerAvatar player={p} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-white">{p.name}</span>
                      {p.isToday && (
                        <span className="rounded bg-gold-400 px-1.5 py-0.5 font-mono text-[9px] font-black uppercase text-obsidian-950">
                          {t.home.todayBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">
                      {p.displayMonthDay} • {t.home.turns} <span className="font-semibold text-gold-300">{p.ageTurning}</span>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-300">
                    {p.isToday ? '🎂' : `${p.daysUntil}d`}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Featured Editorial Story */}
          {featuredStory && (
            <div className="hos-card relative overflow-hidden rounded-2xl p-5">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold-400 to-strike-500" />
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-gold-400">
                <Trophy className="h-3.5 w-3.5" />
                {t.home.featuredStory}
              </div>
              <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight text-white">
                {featuredStory.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {featuredStory.subtitle}
              </p>
              <Link
                to="/stories"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold-400 transition hover:bg-white/10"
              >
                {t.home.readStory} ({featuredStory.readTime}) <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* World Cup 2026 Quick Snapshot */}
          <div className="hos-card rounded-2xl p-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-strike-400">
              {t.home.wcChampions}
            </div>
            <div className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                <span className="text-slate-300">{t.home.mensGold}</span>
                <span className="font-bold text-white">🇩🇪 Germany (1-0 vs ESP)</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                <span className="text-slate-300">{t.home.womensGold}</span>
                <span className="font-bold text-white">🇦🇷 Argentina (SO 3-1)</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                <span className="text-slate-300">{t.home.topScorers}</span>
                <span className="font-semibold text-gold-300">Domene (10) • Jansen (8)</span>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
