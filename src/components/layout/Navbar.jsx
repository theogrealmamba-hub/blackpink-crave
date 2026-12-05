import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Navbar({ onOpenSearch }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="site-header">

      <Link className="wordmark" to="/" aria-label="BLACKPINK CRAVE home">
        BLACKPINK CRAVE
      </Link>

      <nav className={`desktop-nav ${mobileOpen ? 'mobile-open' : ''}`} aria-label="Main navigation">
        <NavLink to="/" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Home</NavLink>
        <NavLink to="/explore" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Explore</NavLink>
        <NavLink to="/music" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Music</NavLink>
        <NavLink to="/media" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Media</NavLink>
        <NavLink to="/charts" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Charts</NavLink>
        <NavLink to="/records" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Records</NavLink>
        <NavLink to="/magazines" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Magazines &amp; Brands</NavLink>
        <NavLink to="/tour" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Tour Map</NavLink>
        <NavLink to="/quiz" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Quiz</NavLink>
        <NavLink to="/projects" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>Projects</NavLink>
        <NavLink to="/about" className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setMobileOpen(false)}>About</NavLink>
      </nav>

      <div className="header-actions">
        <button className="search-trigger" onClick={onOpenSearch} aria-label="Open search">
          <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: '14px', height: '14px', display: 'block' }}>
            <circle cx="10.8" cy="10.8" r="6.8"></circle>
            <path d="m16 16 5 5"></path>
          </svg>
          <span style={{ fontSize: '11px', fontWeight: 600 }}>Search CRAVE</span>
          <kbd>⌘ K</kbd>
        </button>

        <button
          className="menu-trigger"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
        </button>
      </div>

      {mobileOpen && (
        <style>{`
          .desktop-nav.mobile-open {
            display: flex !important;
            position: absolute !important;
            top: 74px !important;
            left: 0 !important;
            right: 0 !important;
            padding: 24px !important;
            background: #100d10 !important;
            flex-direction: column !important;
            gap: 18px !important;
            border-bottom: 1px solid #30262e !important;
            z-index: 50 !important;
          }
        `}</style>
      )}
    </header>
  );
}
