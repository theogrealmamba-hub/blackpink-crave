import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import GlobalSearchModal from './components/search/GlobalSearchModal.jsx';
import { db } from './data/db.js';

// Pages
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

// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [dbVersion, setDbVersion] = useState(0);

  useEffect(() => {
    const unsub = db.subscribe(() => setDbVersion(v => v + 1));
    db.initRemote();
    return unsub;
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div key={dbVersion} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-obsidian)' }}>
        {/* Global Navigation */}
        <Navbar onOpenSearch={() => setIsSearchOpen(true)} />

        {/* Core Main View */}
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
            <Route path="/query" element={<SubmitQueryPage />} />

            {/* Private CMS Administration */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

            {/* Fallback to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Global Search Dialog */}
        <GlobalSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />

        {/* Global Footer with Strict Non-Affiliation Statement */}
        <Footer />
      </div>
    </BrowserRouter>
  );
}
