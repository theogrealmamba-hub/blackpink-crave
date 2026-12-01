import React from 'react';
import { trackData, getTrackArtwork, artistProfiles } from '../data';

export default function HomeHero({ currentArtist, onPlayTrack }) {
  // Determine active feature track
  const getFeatureTrack = () => {
    if (currentArtist === 'ROSÉ') return trackData.find(t => t.id === 'rs-apt') || trackData[0];
    if (currentArtist === 'JENNIE') return trackData.find(t => t.id === 'jn-mantra') || trackData[0];
    if (currentArtist === 'LISA') return trackData.find(t => t.id === 'ls-rockstar') || trackData[0];
    if (currentArtist === 'JISOO') return trackData.find(t => t.id === 'js-flower') || trackData[0];
    // Default to the new 2026 title track "GO"
    return trackData.find(t => t.id === 'bp-go') || trackData[0];
  };

  const track = getFeatureTrack();
  const artwork = getTrackArtwork(track);

  const profileKey = currentArtist === 'ALL' ? 'BLACKPINK' : currentArtist;
  const profile = artistProfiles[profileKey] || artistProfiles['BLACKPINK'];

  const current = track.totalStreams;
  const target = track.milestoneTarget;
  const pct = Math.min(100, (current / target) * 100).toFixed(1);
  const remaining = Math.max(0, target - current);
  const daysLeft = track.dailyGain > 0 ? Math.ceil(remaining / track.dailyGain) : 0;

  const formatShort = (num) => {
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  const formatFull = (num) => new Intl.NumberFormat('en-US').format(num);

  return (
    <section className="go-hero-stage">
      {/* Sci-Fi Noir Liquid Silver Frame */}
      <div className="hero-monolith-card">
        <div className="monolith-meta-header">
          <div className="header-meta-left">
            <span className="era-badge">DEADLINE // ERA 2026</span>
            <span className="single-badge">{track.title} — PRIORITY CAMPAIGN</span>
          </div>
          <div className="header-meta-right">
            <span>OFFICIAL YG / INTERSCOPE DATA</span>
          </div>
        </div>

        <div className="monolith-layout">
          {/* Visual Presentation Left */}
          <div className="monolith-visual">
            <div className="visual-lens-frame" onClick={() => onPlayTrack && onPlayTrack(track)}>
              <img src={artwork} alt={track.title} className="visual-cover-art" />
              <div className="lens-overlay-shimmer"></div>
              <div className="visual-action-hint">
                <i className="fa-solid fa-play"></i>
                <span>PREVIEW TRACK</span>
              </div>
            </div>
            <div className="visual-caption">
              <span className="caption-sub">TITLE TRACK // {track.album}</span>
              <span className="caption-date">{track.releaseDate}</span>
            </div>
          </div>

          {/* Editorial Content Right */}
          <div className="monolith-content">
            <div className="artist-kicker">{track.artist}</div>
            <h1 className="liquid-title">{track.title}</h1>
            <p className="narrative-summary">
              {profile.tagline}. Streaming numbers updated daily to power the next milestone on global charts.
            </p>

            {/* Live Milestone Telemetry Bar */}
            <div className="milestone-telemetry-box">
              <div className="telemetry-split">
                <div className="split-left">
                  <span className="telemetry-label">CURRENT ACCUMULATED STREAMS</span>
                  <span className="telemetry-number">{formatFull(current)}</span>
                </div>
                <div className="split-right">
                  <span className="telemetry-pct">{pct}%</span>
                  <span className="telemetry-target">GOAL: {formatShort(target)}</span>
                </div>
              </div>

              {/* Liquid Silver Progress Gauge */}
              <div className="silver-gauge-rail">
                <div className="silver-gauge-fill" style={{ width: `${pct}%` }}></div>
              </div>

              <div className="telemetry-footer-split">
                <span>{formatShort(remaining)} STREAMS TO TARGET</span>
                <span className="velocity-tag">+{formatShort(track.dailyGain)}/DAY (~{daysLeft} DAYS)</span>
              </div>
            </div>

            {/* Direct Streaming Buttons */}
            <div className="monolith-actions">
              <a
                href={track.spotify}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-silver-action spotify"
              >
                <i className="fa-brands fa-spotify"></i> STREAM ON SPOTIFY
              </a>
              <a
                href={track.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-silver-action youtube"
              >
                <i className="fa-brands fa-youtube"></i> WATCH OFFICIAL MV
              </a>
              {track.apple && (
                <a
                  href={track.apple}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-silver-action apple"
                >
                  <i className="fa-brands fa-apple"></i> APPLE MUSIC
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
