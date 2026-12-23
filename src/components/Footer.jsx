import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, ExternalLink } from 'lucide-react';
import { useLang } from '../lib/i18n';

const QUICK_SITES = [
  { name: 'FIH Official', url: 'https://www.fih.hockey' },
  { name: 'Hockey India', url: 'https://www.hockeyindia.org/news' },
  { name: 'The Hockey Paper', url: 'https://www.thehockeypaper.co.uk' },
  { name: 'EuroHockey', url: 'https://eurohockey.org' },
  { name: 'Hockey Australia', url: 'https://www.hockey.org.au' },
  { name: 'Watch.Hockey', url: 'https://watch.hockey' },
];

export default function Footer({ lastSynced }) {
  const { t } = useLang();
  return (
    <footer className="mt-16 border-t border-white/10 bg-obsidian-950/95">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/brand/logo-transparent.png"
                alt="Hockey On Strike"
                className="h-12 w-12 object-contain"
              />
              <div>
                <h3 className="font-display text-xl font-extrabold italic tracking-wide text-white">
                  HOCKEY <span className="text-gold-400">ON STRIKE</span>
                </h3>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  Edits // Highlights // World News
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {t.footer.desc}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-obsidian-900 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-gold-400" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
                Host // Manoj Shishodia
              </span>
            </div>
          </div>

          <div>
            <h4 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-gold-400">
              {t.footer.sections}
            </h4>
            <ul className="grid grid-cols-2 gap-2 text-sm text-slate-400">
              <li><Link to="/news" className="hover:text-white">{t.nav.news}</Link></li>
              <li><Link to="/hil" className="text-gold-400 hover:text-gold-300">{t.nav.hil}</Link></li>
              <li><Link to="/matches" className="hover:text-white">{t.nav.matches}</Link></li>
              <li><Link to="/players" className="hover:text-white">{t.nav.players}</Link></li>
              <li><Link to="/stories" className="hover:text-white">{t.nav.stories}</Link></li>
              <li><Link to="/birthdays" className="hover:text-white">{t.nav.birthdays}</Link></li>
              <li><Link to="/sources" className="hover:text-white">{t.nav.sources}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-gold-400">
              <Globe className="h-4 w-4" /> {t.footer.connectedSites}
            </h4>
            <div className="flex flex-wrap gap-2">
              {QUICK_SITES.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-gold-400/50 hover:text-white"
                >
                  {s.name}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/5 pt-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Hockey On Strike • All rights reserved.</p>
          <p className="font-mono text-[11px]">
            {lastSynced
              ? `${t.footer.lastSync} ${new Date(lastSynced).toLocaleTimeString('en-IN')}`
              : t.footer.ready}
          </p>
        </div>
      </div>
    </footer>
  );
}
