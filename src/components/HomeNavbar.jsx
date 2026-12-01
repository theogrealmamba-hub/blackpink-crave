import React from 'react';

export default function HomeNavbar({ currentView, onViewChange, currentArtist, onArtistChange }) {
  const members = [
    { id: 'ALL', label: 'OT4 / ALL' },
    { id: 'BLACKPINK', label: 'GROUP' },
    { id: 'JENNIE', label: 'JENNIE' },
    { id: 'JISOO', label: 'JISOO' },
    { id: 'ROSÉ', label: 'ROSÉ' },
    { id: 'LISA', label: 'LISA' }
  ];

  return (
    <header className="go-navbar">
      {/* Top Telemetry Line */}
      <div className="telemetry-bar">
        <div className="telemetry-left">
          <span className="telemetry-pulse"></span>
          <span className="telemetry-text">LIVE STREAMING RADAR // ERA: DEADLINE</span>
        </div>
        <div className="telemetry-right">
          <span className="telemetry-tag">FAN-RUN OBSERVATORY</span>
        </div>
      </div>

      {/* Main Bar */}
      <div className="navbar-main">
        <div className="navbar-brand" onClick={() => onViewChange('home')}>
          <span className="brand-wordmark">BLACKPINK</span>
          <span className="brand-chrome">CRAVE</span>
          <span className="brand-korean">가</span>
        </div>

        {/* Navigation Links */}
        <nav className="navbar-nav-links">
          <button
            className={`nav-btn ${currentView === 'home' ? 'active' : ''}`}
            onClick={() => onViewChange('home')}
          >
            HOME
          </button>
          <button
            className={`nav-btn ${currentView === 'charts' ? 'active' : ''}`}
            onClick={() => onViewChange('charts')}
          >
            CHARTS
          </button>
          <button
            className={`nav-btn ${currentView === 'videos' ? 'active' : ''}`}
            onClick={() => onViewChange('videos')}
          >
            VIDEOS
          </button>
          <button
            className={`nav-btn ${currentView === 'guide' ? 'active' : ''}`}
            onClick={() => onViewChange('guide')}
          >
            STREAM GUIDE
          </button>
        </nav>
      </div>

      {/* Member Atmosphere Filter */}
      <div className="member-filter-strip">
        <div className="member-filter-scroll">
          {members.map(m => (
            <button
              key={m.id}
              className={`member-chip ${currentArtist === m.id ? 'active' : ''}`}
              onClick={() => onArtistChange(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
