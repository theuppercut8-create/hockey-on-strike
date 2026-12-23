import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  RefreshCw,
  Search,
  MapPin,
  Calendar,
  Trophy,
  Users,
  ArrowRight,
  Zap,
} from 'lucide-react';
import NewsCard from '../components/NewsCard';
import { getMatchCountdown } from '../lib/api';
import { useLang } from '../lib/i18n';

const HIL_CATS = [
  'All',
  'Auction & Signings',
  'Captains & Squads',
  'Mohali Fixtures',
  "Women's HIL",
  'HIL 2027',
];

export default function HilPage({
  hilData,
  isSyncing,
  onRefreshHil,
  savedNews,
  onToggleSaveNews,
  onOpenNews,
}) {
  const { lang } = useLang();
  const isHi = lang === 'hi';
  const [cat, setCat] = useState('All');
  const [query, setQuery] = useState('');

  const meta = hilData?.meta;
  const teams = hilData?.teams || [];
  const matches = hilData?.matches || [];
  const news = hilData?.news || [];

  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      if (cat !== 'All' && item.category !== cat) return false;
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
  }, [news, cat, query]);

  const countdown = meta?.openingDateIso ? getMatchCountdown(meta.openingDateIso) : 'JAN 3, 2027';

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* HIL 2026-27 HERO BANNER */}
      <section className="relative overflow-hidden rounded-3xl border border-gold-400/35 bg-gradient-to-br from-strike-900/75 via-obsidian-900 to-obsidian-950 p-6 shadow-2xl sm:p-10">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-gold-400 via-strike-500 to-gold-400" />
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-3 py-1 font-mono text-[11px] font-black uppercase tracking-widest text-obsidian-950">
                <Flame className="h-3.5 w-3.5 fill-strike-600 text-strike-600" />
                {isHi ? 'HIL 2026-27 स्पेशल हब' : 'HIL 2026-27 SPECIAL HUB'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-strike-500/40 bg-strike-600/20 px-3 py-1 font-mono text-[11px] font-bold uppercase text-strike-300">
                <Zap className="h-3 w-3 text-gold-300" />
                {isHi ? 'सिर्फ HIL न्यूज़' : 'HIL-ONLY NEWS'}
              </span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-extrabold italic uppercase leading-tight text-white sm:text-5xl">
              {isHi ? (
                <>
                  हॉकी इंडिया लीग <span className="text-gold-400">2026-27</span>
                </>
              ) : (
                <>
                  Hockey India League <span className="text-gold-400">2026-27</span>
                </>
              )}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {isHi
                ? 'मोहाली में होने जा रही HIL 2026-27 की हर छोटी-बड़ी अपडेट, ऑक्शन रिकॉर्ड, टीमों के कप्तान, लाइव खबरें और पूरा शेड्यूल — एक ही जगह!'
                : 'Every breaking update, auction record, franchise captaincy, live news wire, and full Mohali match schedule — dedicated 100% to HIL 2026-27.'}
            </p>

            {meta && (
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-200">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5">
                  <Calendar className="h-3.5 w-3.5 text-gold-400" />
                  {isHi ? meta.datesHi : meta.dates}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5">
                  <MapPin className="h-3.5 w-3.5 text-strike-400" />
                  {isHi ? 'मोहाली, पंजाब' : 'Mohali, Punjab'}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 font-mono">
                  <Users className="h-3.5 w-3.5 text-sky-400" />
                  {isHi ? '5 पुरुष • 4 महिला टीमें' : '5 Men • 4 Women Teams'}
                </span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={onRefreshHil}
                disabled={isSyncing}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-strike-600 to-strike-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-strike-600/35 transition hover:brightness-110 disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                {isHi
                  ? isSyncing
                    ? 'HIL न्यूज़ सिंक हो रही है...'
                    : 'HIL न्यूज़ रिफ्रेश करें'
                  : isSyncing
                  ? 'Syncing HIL Wire...'
                  : 'Refresh HIL News'}
              </button>
              <Link
                to="/matches"
                className="inline-flex items-center gap-2 rounded-xl border border-gold-400/40 bg-gold-400/10 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-gold-300 transition hover:bg-gold-400/20"
              >
                <Calendar className="h-4 w-4" />
                {isHi ? 'पूरा मैच शेड्यूल' : 'Full Schedule'}
              </Link>
            </div>
          </div>

          {/* Right Stats Box */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-4">
            <div className="col-span-2 rounded-2xl border border-gold-400/35 bg-obsidian-950/80 p-4 text-center">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-gold-400">
                {isHi ? 'ओपनिंग नाइट काउंटडाउन' : 'Opening Night Countdown'}
              </div>
              <div className="mt-1 font-display text-3xl font-extrabold italic text-white">
                {countdown}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {isHi ? 'हैदराबाद तूफान्स बनाम एपीएल पाइपर्स' : 'Hyderabad Toofans vs APL Pipers'}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-obsidian-950/75 p-3 text-center">
              <div className="font-display text-2xl font-extrabold text-gold-400">₹58L</div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                {isHi ? 'मनप्रीत सिंह (पुरुष)' : 'Manpreet (Men)'}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-obsidian-950/75 p-3 text-center">
              <div className="font-display text-2xl font-extrabold text-strike-400">₹28L</div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                {isHi ? 'यिब्बी जेनसन (महिला)' : 'Yibbi (Women)'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HIL-ONLY NEWS SECTION */}
      <section className="mt-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="hos-slash"><span /><span /></span>
              <h2 className="font-display text-2xl font-extrabold italic uppercase text-white sm:text-3xl">
                {isHi ? (
                  <>
                    सिर्फ <span className="text-gold-400">HIL 2027</span> ब्रेकिंग न्यूज़ ({filteredNews.length})
                  </>
                ) : (
                  <>
                    HIL 2027 <span className="text-gold-400">Only News</span> ({filteredNews.length})
                  </>
                )}
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              {isHi
                ? `लाइव RSS से फ़िल्टर की गई केवल हॉकी इंडिया लीग खबरें${hilData?.liveCount ? ` • ${hilData.liveCount} लाइव` : ''}`
                : `Strictly filtered to Hockey India League stories only${hilData?.liveCount ? ` • ${hilData.liveCount} live` : ''}`}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? 'HIL खबर, टीम, खिलाड़ी खोजें...' : 'Search HIL news, team, player...'}
              className="w-full rounded-xl border border-white/10 bg-obsidian-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-gold-400/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {HIL_CATS.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                cat === c
                  ? 'bg-gold-400 text-obsidian-950'
                  : 'border border-white/10 bg-obsidian-900 text-slate-300 hover:border-gold-400/40'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Cards */}
        {filteredNews.length === 0 ? (
          <div className="hos-card mt-6 rounded-2xl p-10 text-center text-sm text-slate-400">
            {isHi ? 'इस फ़िल्टर में कोई HIL खबर नहीं मिली।' : 'No HIL news matched this filter.'}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.map((item) => (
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
      </section>

      {/* 5 MEN'S FRANCHISES */}
      <section className="mt-12">
        <div className="mb-4 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-gold-400" />
          <h2 className="font-display text-2xl font-extrabold italic uppercase text-white sm:text-3xl">
            {isHi ? (
              <>
                HIL 2026-27 <span className="text-gold-400">टीमें व कप्तान</span>
              </>
            ) : (
              <>
                HIL 2026-27 <span className="text-gold-400">Teams &amp; Captains</span>
              </>
            )}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((tm) => (
            <div key={tm.id} className="hos-card relative overflow-hidden rounded-2xl p-5">
              <div className="h-1 w-full -mx-5 -mt-5 mb-4" style={{ backgroundColor: tm.color, width: 'calc(100% + 2.5rem)' }} />
              <div className="flex items-start gap-3">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl"
                  style={{ backgroundColor: `${tm.color}28`, border: `1px solid ${tm.color}55` }}
                >
                  {tm.badge}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-extrabold leading-tight text-white">
                    {tm.name}
                  </h3>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-gold-400">
                    {isHi ? tm.statusHi : tm.status}
                  </span>
                </div>
              </div>
              <div className="mt-3 rounded-lg bg-obsidian-950/70 px-3 py-2 text-xs">
                <span className="text-slate-400">{isHi ? 'कप्तान / स्टार: ' : 'Captain / Star: '}</span>
                <span className="font-bold text-white">{isHi ? tm.captainHi : tm.captain}</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                {isHi ? tm.keyNoteHi : tm.keyNote}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* HIL FIXTURES STRIP */}
      <section className="mt-12">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-strike-400" />
            <h2 className="font-display text-2xl font-extrabold italic uppercase text-white sm:text-3xl">
              {isHi ? (
                <>
                  मोहाली <span className="text-strike-400">HIL शेड्यूल</span>
                </>
              ) : (
                <>
                  Mohali <span className="text-strike-400">HIL Fixtures</span>
                </>
              )}
            </h2>
          </div>
          <Link to="/matches" className="inline-flex items-center gap-1 text-xs font-bold uppercase text-gold-400 hover:text-gold-300">
            {isHi ? 'सभी टूर्नामेंट' : 'All Tournaments'} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => (
            <div key={m.id} className="hos-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                <span className="font-bold text-gold-400">{m.stage}</span>
                <span className="text-strike-400">{getMatchCountdown(m.date)}</span>
              </div>
              <div className="mt-3 space-y-1.5 text-sm font-bold text-white">
                <div className="flex items-center justify-between">
                  <span>{m.teamA.flag} {m.teamA.name}</span>
                  <span className="font-mono text-xs text-slate-500">{m.teamA.code}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{m.teamB.flag} {m.teamB.name}</span>
                  <span className="font-mono text-xs text-slate-500">{m.teamB.code}</span>
                </div>
              </div>
              <p className="mt-2.5 text-[11px] text-slate-400">{m.note}</p>
              <div className="mt-3 border-t border-white/5 pt-2 font-mono text-[11px] text-slate-300">
                {m.displayDate} • {m.displayTimeIST}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
