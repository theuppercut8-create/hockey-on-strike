import React, { useMemo, useState } from 'react';
import { Calendar, MapPin, Tv, Bell, BellRing, Trophy } from 'lucide-react';
import { getMatchCountdown, getSavedSet, toggleSavedSet } from '../lib/api';
import { useLang } from '../lib/i18n';

const TOURNAMENTS = [
  { key: 'all', label: 'All Tournaments' },
  { key: 'hil', label: 'HIL 2026-27 (Mohali)' },
  { key: 'proleague', label: 'FIH Pro League 2026-27' },
  { key: 'worldcup', label: 'World Cup 2026 Results' },
];

export default function MatchesPage({ matches, worldCupHonors }) {
  const { t } = useLang();
  const [tournament, setTournament] = useState('all');
  const [gender, setGender] = useState('All');
  const [reminders, setReminders] = useState(() => getSavedSet('hos_match_reminders'));

  const handleReminder = (id) => {
    setReminders(new Set(toggleSavedSet('hos_match_reminders', id)));
  };

  const filtered = useMemo(() => {
    return matches.filter((m) => {
      if (tournament !== 'all' && m.tournamentKey !== tournament) return false;
      if (gender !== 'All' && m.gender !== gender) return false;
      return true;
    });
  }, [matches, tournament, gender]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-2">
          <span className="hos-slash"><span /><span /></span>
          <h1 className="font-display text-3xl font-extrabold italic uppercase tracking-wide text-white sm:text-5xl">
            {t.matches.title1} <span className="text-gold-400">{t.matches.title2}</span>
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-400">
          {t.matches.sub}
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {TOURNAMENTS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTournament(t.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                tournament === t.key
                  ? 'bg-strike-600 text-white shadow-lg shadow-strike-600/30'
                  : 'border border-white/10 bg-obsidian-900 text-slate-300 hover:border-gold-400/40'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-obsidian-900 p-1">
          {['All', 'Men', 'Women'].map((g) => (
            <button
              key={g}
              onClick={() => setGender(g)}
              className={`rounded-lg px-3.5 py-1 text-xs font-bold uppercase tracking-wider transition ${
                gender === g ? 'bg-gold-400 text-obsidian-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Match Cards */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {filtered.map((m) => {
          const isCompleted = m.status === 'completed';
          const isReminded = reminders.has(m.id);

          return (
            <div key={m.id} className="hos-card relative overflow-hidden rounded-2xl p-5">
              <div
                className={`absolute inset-x-0 top-0 h-1 ${
                  isCompleted
                    ? 'bg-gradient-to-r from-slate-600 to-slate-400'
                    : 'bg-gradient-to-r from-strike-600 via-gold-400 to-strike-600'
                }`}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-gold-400">
                    {m.tournament} • {m.gender}
                  </span>
                  <div className="text-xs font-semibold text-slate-400">{m.stage}</div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                    isCompleted
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-strike-600/25 text-strike-400'
                  }`}
                >
                  {isCompleted ? t.matches.finalResult : getMatchCountdown(m.date)}
                </span>
              </div>

              {/* Scoreboard Row */}
              <div className="mt-5 grid grid-cols-7 items-center gap-2 rounded-xl border border-white/5 bg-obsidian-950/75 p-4">
                <div className="col-span-3 flex flex-col items-center text-center sm:flex-row sm:gap-3 sm:text-left">
                  <span className="text-3xl">{m.teamA.flag}</span>
                  <div>
                    <div className="font-display text-lg font-extrabold leading-tight text-white">
                      {m.teamA.name}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500">{m.teamA.code}</div>
                  </div>
                </div>

                <div className="col-span-1 text-center">
                  {isCompleted ? (
                    <div className="font-display text-2xl font-extrabold text-gold-400">
                      {m.teamA.score}–{m.teamB.score}
                    </div>
                  ) : (
                    <div className="font-display text-lg font-black italic text-strike-400">VS</div>
                  )}
                </div>

                <div className="col-span-3 flex flex-col-reverse items-center text-center sm:flex-row sm:justify-end sm:gap-3 sm:text-right">
                  <div>
                    <div className="font-display text-lg font-extrabold leading-tight text-white">
                      {m.teamB.name}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500">{m.teamB.code}</div>
                  </div>
                  <span className="text-3xl">{m.teamB.flag}</span>
                </div>
              </div>

              {m.note && (
                <p className="mt-3 text-xs leading-relaxed text-slate-300">{m.note}</p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3 text-xs text-slate-400">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-200">
                    <Calendar className="h-3.5 w-3.5 text-gold-400" />
                    {m.displayDate} • {m.displayTimeIST}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <MapPin className="h-3.5 w-3.5 text-strike-400" />
                    {m.venue}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <Tv className="h-3.5 w-3.5 text-sky-400" />
                    {m.broadcaster}
                  </div>
                </div>

                {!isCompleted && (
                  <button
                    onClick={() => handleReminder(m.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      isReminded
                        ? 'bg-gold-400 text-obsidian-950'
                        : 'border border-white/15 bg-white/5 text-slate-200 hover:border-gold-400/50'
                    }`}
                  >
                    {isReminded ? <BellRing className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
                    {isReminded ? t.matches.saved : t.matches.remindMe}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* World Cup 2026 Honor Roll */}
      {worldCupHonors && (
        <section className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="hos-card rounded-2xl p-6">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-gold-400">
              <Trophy className="h-4 w-4" />
              {t.matches.menHonor}
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.gold}</span><span className="font-bold text-white">🇩🇪 {worldCupHonors.men.gold}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.silver}</span><span className="font-bold text-white">🇪🇸 {worldCupHonors.men.silver}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.bronze}</span><span className="font-bold text-white">🇦🇷 {worldCupHonors.men.bronze}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.topScorerMvp}</span><span className="font-semibold text-gold-300">{worldCupHonors.men.topScorer}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.bestGK}</span><span className="text-slate-200">{worldCupHonors.men.bestGK}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.bestYoung}</span><span className="text-slate-200">{worldCupHonors.men.bestYoung}</span></div>
            </div>
          </div>

          <div className="hos-card rounded-2xl p-6">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-strike-400">
              <Trophy className="h-4 w-4" />
              {t.matches.womenHonor}
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.gold}</span><span className="font-bold text-white">🇦🇷 {worldCupHonors.women.gold}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.silver}</span><span className="font-bold text-white">🇳🇱 {worldCupHonors.women.silver}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.bronze}</span><span className="font-bold text-white">🇧🇪 {worldCupHonors.women.bronze}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.finalScore}</span><span className="font-mono font-bold text-gold-300">{worldCupHonors.women.finalScore}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.topScorer}</span><span className="font-semibold text-gold-300">{worldCupHonors.women.topScorer}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t.matches.hosts}</span><span className="text-slate-200">{worldCupHonors.women.hosts}</span></div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
