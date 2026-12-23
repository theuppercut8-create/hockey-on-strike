import React, { useState } from 'react';
import { Cake, Sparkles, Copy, Check, Calendar } from 'lucide-react';
import PlayerAvatar from '../components/PlayerAvatar';
import { useLang } from '../lib/i18n';

export default function BirthdaysPage({ birthdays }) {
  const { t } = useLang();
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth() + 1);
  const [copiedId, setCopiedId] = useState(null);

  if (!birthdays) return null;

  const activeMonthObj =
    birthdays.byMonth?.find((m) => m.month === selectedMonth) || birthdays.byMonth?.[0];

  const copyWish = (p) => {
    const msg =
      p.position === 'Legend'
        ? `🙏 Remembering the Immortal Wizard of Hockey, ${p.name} (${p.displayDob})! ${p.achievements[0]}.\n\n#HockeyOnStrike #FieldHockey #Legend`
        : `🎂 Happy Birthday ${p.name}! ${p.flag}\nWishing the ${p.country} ${p.position.toLowerCase()} an unforgettable year ahead on the turf as ${p.name} turns ${p.ageTurning}!\n\n🏆 ${p.achievements[0]}\n\nFollow @HockeyOnStrike for daily hockey updates & birthdays! // #HockeyOnStrike #HappyBirthday`;
    navigator.clipboard?.writeText(msg);
    setCopiedId(p.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-2">
          <span className="hos-slash"><span /><span /></span>
          <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-5xl">
            {t.birthdays.title1} <span className="text-gold-400">{t.birthdays.title2}</span>
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-400">
          {t.birthdays.subPrefix} <span className="font-mono text-gold-300">{birthdays.asOf}</span>{t.birthdays.subSuffix}
        </p>
      </div>

      {/* TODAY'S BIRTHDAYS HERO */}
      <section className="mt-6">
        <div className="mb-3 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-gold-400">
          <Sparkles className="h-4 w-4" />
          {t.birthdays.celebratingToday(birthdays.today?.length || 0)}
        </div>

        {birthdays.today?.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {birthdays.today.map((p) => (
              <div
                key={p.id}
                className="relative overflow-hidden rounded-3xl border border-gold-400/50 bg-gradient-to-br from-gold-500/20 via-obsidian-900 to-strike-900/40 p-6 shadow-2xl"
              >
                <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                  <PlayerAvatar player={p} size="lg" />
                  <div className="flex-1 text-center sm:text-left">
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-400 px-3 py-0.5 font-mono text-[10px] font-black uppercase tracking-widest text-obsidian-950">
                      {t.birthdays.happyBirthdayToday}
                    </span>
                    <h2 className="mt-2 font-display text-3xl font-extrabold italic uppercase text-white">
                      {p.name}
                    </h2>
                    <p className="text-sm font-semibold text-gold-300">
                      {p.flag} {p.country} • {p.position} • Turns {p.ageTurning} Today ({p.displayDob})
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {p.achievements[0]}
                    </p>
                    <button
                      onClick={() => copyWish(p)}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-2 text-xs font-black uppercase tracking-wider text-obsidian-950 shadow-lg transition hover:brightness-110"
                    >
                      {copiedId === p.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copiedId === p.id ? t.birthdays.wishCopied : t.birthdays.copyWishPost}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="hos-card rounded-2xl p-6 text-center text-sm text-slate-400">
            {t.birthdays.noToday}
          </div>
        )}
      </section>

      {/* NEXT 7 DAYS & UPCOMING 45 DAYS */}
      <section className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 flex items-center gap-2 font-display text-2xl font-extrabold italic uppercase text-white">
            <Cake className="h-5 w-5 text-strike-400" /> {t.birthdays.next7}
          </h2>
          <div className="space-y-3">
            {birthdays.next7Days?.length > 0 ? (
              birthdays.next7Days.map((p) => (
                <div
                  key={p.id}
                  className="hos-card flex items-center justify-between gap-3 rounded-2xl p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar player={p} size="md" />
                    <div className="min-w-0">
                      <div className="truncate font-display text-xl font-bold text-white">{p.name}</div>
                      <div className="text-xs text-slate-400">
                        {p.flag} {p.country} • {p.displayMonthDay} • Turns{' '}
                        <span className="font-bold text-gold-300">{p.ageTurning}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="rounded-full bg-strike-600/25 px-2.5 py-0.5 font-mono text-[11px] font-bold text-strike-400">
                      In {p.daysUntil} day{p.daysUntil === 1 ? '' : 's'}
                    </span>
                    <button
                      onClick={() => copyWish(p)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-400 hover:text-gold-300"
                    >
                      {copiedId === p.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copiedId === p.id ? t.stories?.copied || 'Copied' : t.birthdays.copyWish}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="hos-card rounded-2xl p-5 text-sm text-slate-400">No birthdays in the next 7 days.</div>
            )}
          </div>
        </div>

        <div>
          <h2 className="mb-3 flex items-center gap-2 font-display text-2xl font-extrabold italic uppercase text-white">
            <Calendar className="h-5 w-5 text-gold-400" /> {t.birthdays.comingUp}
          </h2>
          <div className="space-y-3">
            {birthdays.upcoming30Days?.slice(0, 5).map((p) => (
              <div
                key={p.id}
                className="hos-card flex items-center justify-between gap-3 rounded-2xl p-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar player={p} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate font-bold text-white">{p.name}</div>
                    <div className="text-xs text-slate-400">
                      {p.flag} {p.displayMonthDay} • Turns {p.ageTurning}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-gold-300">
                    {p.daysUntil}d
                  </span>
                  <button
                    onClick={() => copyWish(p)}
                    className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:text-gold-400"
                    title="Copy Birthday Wish"
                  >
                    {copiedId === p.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12-MONTH INTERACTIVE CALENDAR */}
      <section className="mt-12">
        <h2 className="mb-4 font-display text-2xl font-extrabold italic uppercase text-white sm:text-3xl">
          {t.birthdays.calendar1} <span className="text-gold-400">{t.birthdays.calendar2}</span>
        </h2>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {birthdays.byMonth?.map((m) => (
            <button
              key={m.month}
              onClick={() => setSelectedMonth(m.month)}
              className={`rounded-xl border px-2 py-2.5 text-center transition ${
                selectedMonth === m.month
                  ? 'border-gold-400 bg-gold-400 text-obsidian-950 shadow-lg'
                  : 'border-white/10 bg-obsidian-900 text-slate-300 hover:border-gold-400/40'
              }`}
            >
              <div className="font-display text-base font-extrabold uppercase">{m.shortName}</div>
              <div
                className={`font-mono text-[10px] ${
                  selectedMonth === m.month ? 'text-obsidian-900 font-bold' : 'text-slate-500'
                }`}
              >
                {m.players.length} {m.players.length === 1 ? 'star' : 'stars'}
              </div>
            </button>
          ))}
        </div>

        {activeMonthObj && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeMonthObj.players.length > 0 ? (
              activeMonthObj.players.map((p) => (
                <div
                  key={p.id}
                  className={`hos-card flex items-center gap-3 rounded-2xl p-4 ${
                    p.isToday ? 'border-gold-400/60' : ''
                  }`}
                >
                  <PlayerAvatar player={p} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-display text-lg font-bold text-white">
                        {p.name}
                      </span>
                      {p.isLegacy && (
                        <span className="rounded bg-gold-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-gold-300">
                          LEGEND
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gold-300">{p.displayDob}</div>
                    <div className="text-[11px] text-slate-400">
                      {p.flag} {p.country} • {p.position}
                    </div>
                  </div>
                  <button
                    onClick={() => copyWish(p)}
                    className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:border-gold-400/50 hover:text-gold-400"
                    title="Copy Birthday Caption"
                  >
                    {copiedId === p.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-white/10 bg-obsidian-900 p-6 text-center text-sm text-slate-400">
                No tracked players born in {activeMonthObj.name} yet.
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
