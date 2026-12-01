import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db.js';

function cleanSpotifyId(val) {
  const s = (val || '').trim();
  const m = s.match(/track\/([a-zA-Z0-9]+)/);
  return m ? m[1] : s;
}

export default function CraveFirstAnnouncement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    return db.subscribe(() => setTick(t => t + 1));
  }, []);

  const announcement = db.getActiveAnnouncement();
  const release = announcement
    ? (db.getReleaseBySlug(announcement.releaseId) || db.getReleases()[0])
    : null;

  useEffect(() => {
    if (!announcement) return;
    const storageKey = announcement.displayRules?.storageKey || `crave_dismissed_${announcement.id}`;
    const dismissedAt = localStorage.getItem(storageKey);

    if (!dismissedAt && announcement.displayRules?.showModalPopup) {
      const timer = setTimeout(() => {
        setIsModalOpen(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [announcement?.id]);

  if (!announcement || !release) return null;

  const headlineText = announcement.headline?.trim() || `${release.artistName} — '${release.title}' OUT NOW`;
  const summaryText = announcement.summary?.trim() || release.description;
  const videoUrl = announcement.mvUrl?.trim() || announcement.primaryActionUrl?.trim() || release.canonicalVideoUrl;
  const spotifyTrackId = cleanSpotifyId(announcement.spotifyEmbedId) || release.spotifyEmbedId || '41MozSoPIsD1dJM0CLPjZF';
  const showBanner = announcement.displayRules?.showHeroBanner !== false;

  const handleDismiss = (dontShowAgain = false) => {
    setIsModalOpen(false);
    if (dontShowAgain && announcement) {
      const storageKey = announcement.displayRules?.storageKey || `crave_dismissed_${announcement.id}`;
      localStorage.setItem(storageKey, new Date().toISOString());
    }
  };

  return (
    <>
      {/* 1. CRAVE FIRST Banner on Homepage */}
      {showBanner && (
        <aside style={{
          backgroundColor: '#141015',
          borderBottom: '1px solid #2d242c',
          padding: '12px 5.4%',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{
              fontSize: '8px',
              letterSpacing: '.18em',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '2px',
              backgroundColor: 'var(--pink)',
              color: '#150f14',
              textTransform: 'uppercase'
            }}>
              CRAVE FIRST
            </span>

            <span style={{ fontSize: '11px', color: '#eee9eb', fontWeight: 600 }}>
              {headlineText}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setShowPlayer(!showPlayer)}
              className="button button-outline"
              style={{ padding: '7px 12px', fontSize: '9px' }}
            >
              {showPlayer ? 'Close Audio Player' : 'Spotify Audio Preview'}
            </button>

            <a
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-pink"
              style={{ padding: '7px 14px', fontSize: '9px' }}
            >
              Watch Video <span>↗</span>
            </a>

            <Link
              to={`/music/${release.slug}`}
              className="text-link"
              style={{ fontSize: '9px' }}
            >
              View Tracklist <span>→</span>
            </Link>
          </div>

          {/* Spotify Compact Player Drawer */}
          {showPlayer && (
            <div style={{ width: '100%', marginTop: '8px', maxWidth: '420px' }}>
              <div className="spotify-player-frame">
                <iframe
                  title={`Spotify preview for ${headlineText}`}
                  src={`https://open.spotify.com/embed/track/${spotifyTrackId}?utm_source=generator&theme=0`}
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                ></iframe>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* 2. Dismissible Premiere Modal */}
      {isModalOpen && (
        <div
          className="search-overlay open"
          onClick={() => handleDismiss(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="search-panel"
            style={{ maxWidth: '520px', padding: '24px 28px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '9px', letterSpacing: '.18em', color: 'var(--pink)', fontWeight: 700 }}>
                CRAVE FIRST · NEW PREMIERE
              </span>
              <button onClick={() => handleDismiss(false)} style={{ fontSize: '11px', color: '#b6aab2' }}>
                ESC ✕
              </button>
            </div>

            <h2 style={{ fontFamily: 'var(--serif)', fontSize: '26px', margin: '0 0 10px', color: '#eee9eb' }}>
              {headlineText}
            </h2>

            <p style={{ fontSize: '12px', color: '#b9aeb5', margin: '0 0 18px', lineHeight: '1.6' }}>
              {summaryText}
            </p>

            {/* Spotify Audio Box */}
            <div style={{ marginBottom: '16px' }}>
              <span style={{ fontSize: '8px', letterSpacing: '.14em', color: '#938790', display: 'block', marginBottom: '6px' }}>
                SPOTIFY PLAYABLE PREVIEW
              </span>
              <div className="spotify-player-frame">
                <iframe
                  title="Spotify preview"
                  src={`https://open.spotify.com/embed/track/${spotifyTrackId}?utm_source=generator&theme=0`}
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                ></iframe>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-pink"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Watch Official M/V <span>↗</span>
              </a>
              <Link
                to={`/music/${release.slug}`}
                onClick={() => handleDismiss(false)}
                className="button button-outline"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Release Details <span>→</span>
              </Link>
            </div>

            {/* Dismissal Choice */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid #30262e',
              paddingTop: '12px',
              fontSize: '9px',
              color: '#837781'
            }}>
              <span>Don't show this announcement again?</span>
              <button
                onClick={() => handleDismiss(true)}
                style={{ color: 'var(--pink)', textDecoration: 'underline', fontWeight: 600 }}
              >
                Dismiss forever
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
