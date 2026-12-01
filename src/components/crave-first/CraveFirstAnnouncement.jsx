import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db.js';

export default function CraveFirstAnnouncement() {
  const [announcement, setAnnouncement] = useState(null);
  const [release, setRelease] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);

  useEffect(() => {
    const activeAnn = db.getActiveAnnouncement();
    if (!activeAnn) return;

    const rel = db.getReleaseBySlug(activeAnn.releaseId) || db.getReleases()[0];
    setAnnouncement(activeAnn);
    setRelease(rel);

    const storageKey = activeAnn.displayRules?.storageKey || `crave_dismissed_${activeAnn.id}`;
    const dismissedAt = localStorage.getItem(storageKey);

    if (!dismissedAt && activeAnn.displayRules?.showModalPopup) {
      const timer = setTimeout(() => {
        setIsModalOpen(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!announcement || !release) return null;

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
      {announcement.displayRules?.showHeroBanner && (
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
              {release.artistName} — '{release.title}' OUT NOW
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
              href={announcement.primaryActionUrl || release.canonicalVideoUrl}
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
                  title={`Spotify preview for ${release.title}`}
                  src={`https://open.spotify.com/embed/track/${release.spotifyEmbedId || '41MozSoPIsD1dJM0CLPjZF'}?utm_source=generator&theme=0`}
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
              {release.artistName} — <em>{release.title}</em>
            </h2>

            <p style={{ fontSize: '12px', color: '#b9aeb5', margin: '0 0 18px', lineHeight: '1.6' }}>
              {release.description}
            </p>

            {/* Spotify Audio Box */}
            <div style={{ marginBottom: '16px' }}>
              <span style={{ fontSize: '8px', letterSpacing: '.14em', color: '#938790', display: 'block', marginBottom: '6px' }}>
                SPOTIFY PLAYABLE PREVIEW
              </span>
              <div className="spotify-player-frame">
                <iframe
                  title="Spotify preview"
                  src={`https://open.spotify.com/embed/track/${release.spotifyEmbedId || '41MozSoPIsD1dJM0CLPjZF'}?utm_source=generator&theme=0`}
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                ></iframe>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <a
                href={announcement.primaryActionUrl || release.canonicalVideoUrl}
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
