import React, { useCallback, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import BreakingTicker from './components/BreakingTicker';
import Footer from './components/Footer';
import NewsModal from './components/NewsModal';

import HomePage from './pages/HomePage';
import NewsPage from './pages/NewsPage';
import MatchesPage from './pages/MatchesPage';
import PlayersPage from './pages/PlayersPage';
import StoriesPage from './pages/StoriesPage';
import BirthdaysPage from './pages/BirthdaysPage';
import SourcesPage from './pages/SourcesPage';

import { fetchJSON, getSavedSet, toggleSavedSet } from './lib/api';

export default function App() {
  const [news, setNews] = useState([]);
  const [sourceStatus, setSourceStatus] = useState([]);
  const [sources, setSources] = useState([]);
  const [matches, setMatches] = useState([]);
  const [worldCupHonors, setWorldCupHonors] = useState(null);
  const [players, setPlayers] = useState([]);
  const [stories, setStories] = useState([]);
  const [birthdays, setBirthdays] = useState(null);

  const [lastSynced, setLastSynced] = useState(null);
  const [liveCount, setLiveCount] = useState(0);
  const [liveFeedsOk, setLiveFeedsOk] = useState(0);
  const [totalFeeds, setTotalFeeds] = useState(9);
  const [isSyncing, setIsSyncing] = useState(false);

  const [savedNews, setSavedNews] = useState(() => getSavedSet('hos_saved_news'));
  const [activeNewsModal, setActiveNewsModal] = useState(null);

  const loadAll = useCallback(async (forceRefresh = false) => {
    setIsSyncing(true);
    try {
      const [newsRes, matchesRes, playersRes, storiesRes, bdaysRes, srcRes] = await Promise.all([
        fetchJSON(`/api/news${forceRefresh ? '?refresh=1' : ''}`),
        fetchJSON('/api/matches'),
        fetchJSON('/api/players'),
        fetchJSON('/api/stories'),
        fetchJSON('/api/birthdays'),
        fetchJSON(`/api/sources${forceRefresh ? '?refresh=1' : ''}`),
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
    } catch (err) {
      console.error('Data load failed:', err);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  const handleToggleSaveNews = (id) => {
    setSavedNews(new Set(toggleSavedSet('hos_saved_news', id)));
  };

  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      <Navbar
        liveFeedsOk={liveFeedsOk}
        totalFeeds={totalFeeds}
        isSyncing={isSyncing}
        onSync={() => loadAll(true)}
      />
      <BreakingTicker items={news} />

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
