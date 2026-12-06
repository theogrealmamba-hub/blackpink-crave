import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import GlobalSearchModal from './components/search/GlobalSearchModal.jsx';
import InstallAppBanner from './components/common/InstallAppBanner.jsx';
import { db } from './data/db.js';
import { isStandaloneApp } from './data/useInstallPrompt.js';

import HomePage from './pages/HomePage.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import ArtistDetailPage from './pages/ArtistDetailPage.jsx';
import MusicCataloguePage from './pages/MusicCataloguePage.jsx';
import ReleaseDetailPage from './pages/ReleaseDetailPage.jsx';
import MediaArchivePage from './pages/MediaArchivePage.jsx';
import ChartsPage from './pages/ChartsPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ArchivePage from './pages/ArchivePage.jsx';
import SubmitQueryPage from './pages/SubmitQueryPage.jsx';
import TourMapPage from './pages/TourMapPage.jsx';
import QuizPage from './pages/QuizPage.jsx';
import RecordsPage from './pages/RecordsPage.jsx';
import MagazinesPage from './pages/MagazinesPage.jsx';

import AdminLoginPage from './pages/admin/AdminLoginPage.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    const raf = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);
  return null;
}

export default function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [, setDbVersion] = useState(0);

  useEffect(() => {
    const unsub = db.subscribe(() => setDbVersion(v => v + 1));
    db.initRemote();
    try {
      if (!sessionStorage.getItem('crave_visit_pinged')) {
        sessionStorage.setItem('crave_visit_pinged', '1');
        fetch('/api/metrics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: 'visit' })
        }).catch(() => {});
        if (isStandaloneApp()) {
          fetch('/api/metrics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event: 'standalone_open' })
          }).catch(() => {});
        }
      }
    } catch {}
    return unsub;
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-obsidian)' }}>

        <Navbar onOpenSearch={() => setIsSearchOpen(true)} />

        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/explore/:slug" element={<ArtistDetailPage />} />
            <Route path="/music" element={<MusicCataloguePage />} />
            <Route path="/music/:slug" element={<ReleaseDetailPage />} />
            <Route path="/media" element={<MediaArchivePage />} />
            <Route path="/charts" element={<ChartsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="/tour" element={<TourMapPage />} />
            <Route path="/records" element={<RecordsPage />} />
            <Route path="/magazines" element={<MagazinesPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/query" element={<SubmitQueryPage />} />

            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <GlobalSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />

        <Footer />
        <InstallAppBanner />
      </div>
    </BrowserRouter>
  );
}
