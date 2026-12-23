import React, { useCallback, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import BreakingTicker from './components/BreakingTicker';
import Footer from './components/Footer';
import NewsModal from './components/NewsModal';

import HomePage from './pages/HomePage';
import NewsPage from './pages/NewsPage';
import HilPage from './pages/HilPage';
import MatchesPage from './pages/MatchesPage';
import PlayersPage from './pages/PlayersPage';
import StoriesPage from './pages/StoriesPage';
import BirthdaysPage from './pages/BirthdaysPage';
import SourcesPage from './pages/SourcesPage';

import { fetchJSON, getSavedSet, toggleSavedSet } from './lib/api';
import { useLang } from './lib/i18n';

export default function App() {
  const { lang } = useLang();
  const [news, setNews] = useState([]);
  const [sourceStatus, setSourceStatus] = useState([]);
  const [sources, setSources] = useState([]);
  const [matches, setMatches] = useState([]);
  const [worldCupHonors, setWorldCupHonors] = useState(null);
  const [players, setPlayers] = useState([]);
  const [stories, setStories] = useState([]);
  const [birthdays, setBirthdays] = useState(null);
  const [hilData, setHilData] = useState(null);

  const [lastSynced, setLastSynced] = useState(null);
  const [liveCount, setLiveCount] = useState(0);
  const [liveFeedsOk, setLiveFeedsOk] = useState(0);
  const [totalFeeds, setTotalFeeds] = useState(9);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  const [savedNews, setSavedNews] = useState(() => getSavedSet('hos_saved_news'));
  const [activeNewsModal, setActiveNewsModal] = useState(null);

  const loadAll = useCallback(async (forceRefresh = false, targetLang = lang) => {
    setIsSyncing(true);
    try {
      const langParam = `lang=${targetLang}`;
      const [newsRes, matchesRes, playersRes, storiesRes, bdaysRes, srcRes, hilRes] = await Promise.all([
        fetchJSON(`/api/news?${langParam}${forceRefresh ? '&refresh=1' : ''}`),
        fetchJSON(`/api/matches?${langParam}`),
        fetchJSON('/api/players'),
        fetchJSON(`/api/stories?${langParam}`),
        fetchJSON('/api/birthdays'),
        fetchJSON(`/api/sources${forceRefresh ? '?refresh=1' : ''}`),
        fetchJSON(`/api/hil?${langParam}${forceRefresh ? '&refresh=1' : ''}`),
      ]);

      setNews(newsRes.items || []);
      setSourceStatus(newsRes.sourceStatus || []);
      setLastSynced(newsRes.lastSynced || null);
      setLiveCount(newsRes.liveCount || 0);
      setLiveFeedsOk(newsRes.liveFeedsOk || 0);
      setTotalFeeds(newsRes.totalFeeds || 9);

      setMatches(matchesRes.matches || []);
      setWorldCupHonors(matchesRes.worldCupHonors || null);
      setPlayers(playersRes.players || []);
      setStories(storiesRes.stories || []);
      setBirthdays(bdaysRes || null);
      setSources(srcRes.sources || []);
      setHilData(hilRes || null);
    } catch (err) {
      console.error('Data load failed:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [lang]);

  useEffect(() => {
    loadAll(false, lang);
  }, [lang, loadAll]);

  // Show smooth translating indicator when switching into Hindi
  useEffect(() => {
    if (lang === 'hi' && isSyncing) {
      setIsTranslating(true);
    } else if (!isSyncing) {
      setIsTranslating(false);
    }
  }, [lang, isSyncing]);

  const handleRefreshHil = async () => {
    setIsSyncing(true);
    try {
      const hilRes = await fetchJSON(`/api/hil?lang=${lang}&refresh=1`);
      setHilData(hilRes || null);
    } catch (err) {
      console.error('HIL refresh failed:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleSaveNews = (id) => {
    setSavedNews(new Set(toggleSavedSet('hos_saved_news', id)));
  };

  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      <Navbar
        liveFeedsOk={liveFeedsOk}
        totalFeeds={totalFeeds}
        isSyncing={isSyncing}
        onSync={() => loadAll(true, lang)}
      />
      <BreakingTicker items={news} />

      {isTranslating && (
        <div className="border-b border-gold-400/30 bg-gold-500/10 py-1.5 text-center font-mono text-xs font-semibold text-gold-300">
          🇮🇳 खबरों, शेड्यूल और कहानियों का हिंदी अनुवाद हो रहा है... कृपया 1-2 सेकंड रुकें
        </div>
      )}

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                news={news}
                matches={matches}
                stories={stories}
                birthdays={birthdays}
                liveFeedsOk={liveFeedsOk}
                totalFeeds={totalFeeds}
                savedNews={savedNews}
                onToggleSaveNews={handleToggleSaveNews}
                onOpenNews={setActiveNewsModal}
              />
            }
          />
          <Route
            path="/news"
            element={
              <NewsPage
                news={news}
                sourceStatus={sourceStatus}
                lastSynced={lastSynced}
                liveCount={liveCount}
                liveFeedsOk={liveFeedsOk}
                totalFeeds={totalFeeds}
                isSyncing={isSyncing}
                onSync={() => loadAll(true)}
                savedNews={savedNews}
                onToggleSaveNews={handleToggleSaveNews}
                onOpenNews={setActiveNewsModal}
              />
            }
          />
          <Route
            path="/hil"
            element={
              <HilPage
                hilData={hilData}
                isSyncing={isSyncing}
                onRefreshHil={handleRefreshHil}
                savedNews={savedNews}
                onToggleSaveNews={handleToggleSaveNews}
                onOpenNews={setActiveNewsModal}
              />
            }
          />
          <Route
            path="/matches"
            element={<MatchesPage matches={matches} worldCupHonors={worldCupHonors} />}
          />
          <Route
            path="/players"
            element={<PlayersPage players={players} news={news} />}
          />
          <Route
            path="/stories"
            element={<StoriesPage stories={stories} news={news} />}
          />
          <Route
            path="/birthdays"
            element={<BirthdaysPage birthdays={birthdays} />}
          />
          <Route
            path="/sources"
            element={
              <SourcesPage
                sources={sources}
                lastSynced={lastSynced}
                liveFeedsOk={liveFeedsOk}
                totalFeeds={totalFeeds}
                isSyncing={isSyncing}
                onSync={() => loadAll(true)}
              />
            }
          />
        </Routes>
      </main>

      <Footer lastSynced={lastSynced} />

      <NewsModal item={activeNewsModal} onClose={() => setActiveNewsModal(null)} />
    </div>
  );
}
