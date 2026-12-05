import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db.js';

function extractYoutubeVideoId(urlOrId) {
  const s = (urlOrId || '').trim();
  if (!s) return '';
  const match = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  if (match) return match[1];
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  return '';
}

function buildSpotifyUrl(val, fallbackId) {
  const s = (val || '').trim();
  if (s.startsWith('http://') || s.startsWith('https://')) return s;
  const id = s || fallbackId || '41MozSoPIsD1dJM0CLPjZF';
  return `https://open.spotify.com/track/${id}`;
}

export default function CraveFirstAnnouncement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    return db.subscribe(() => setTick(t => t + 1));
  }, []);

  const announcement = db.getActiveAnnouncement();
  const release = announcement
    ? (db.getReleaseBySlug(announcement.releaseId) || db.getReleases()[0])
    : null;

  useEffect(() => {
    if (!announcement || announcement.status !== 'active') {
      setIsModalOpen(false);
      return;
    }
    const versionKey = `${announcement.id}_${announcement.updatedAt || 'v1'}`;
    const storageKey = `crave_dismissed_${versionKey}`;
    const dismissedAt = localStorage.getItem(storageKey);

    if (!dismissedAt) {
      const timer = setTimeout(() => {
        setIsModalOpen(true);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [announcement?.id, announcement?.updatedAt, announcement?.status]);

  if (!announcement || !release || !isModalOpen) return null;

  const isFlash = announcement.popupType === 'flash';
  const headlineText = announcement.headline?.trim() || `${release.artistName} — '${release.title}' OUT NOW`;
  const summaryText = announcement.summary !== undefined
    ? announcement.summary.trim()
    : (isFlash ? '' : release.description);
  const videoUrl = announcement.mvUrl?.trim() || announcement.primaryActionUrl?.trim() || release.canonicalVideoUrl || '';
  const youtubeId = extractYoutubeVideoId(videoUrl);
  const spotifyUrl = buildSpotifyUrl(announcement.spotifyUrl || announcement.spotifyEmbedId, release.spotifyEmbedId);
  const appleMusicUrl = (announcement.appleMusicUrl || '').trim() || 'https://music.apple.com/artist/blackpink/1141774019';
  const ctaLabel = announcement.ctaLabel?.trim() || 'Play Quiz Now →';
  const ctaUrl = announcement.ctaUrl?.trim() || '/quiz';
  const isExternalCta = ctaUrl.startsWith('http://') || ctaUrl.startsWith('https://');

  const handleDismiss = (dontShowAgain = false) => {
    setIsModalOpen(false);
    if (dontShowAgain && announcement) {
      const versionKey = `${announcement.id}_${announcement.updatedAt || 'v1'}`;
      localStorage.setItem(`crave_dismissed_${versionKey}`, new Date().toISOString());
    }
  };

  return (
    <div
      className="search-overlay open"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
      onClick={() => handleDismiss(false)}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="search-panel"
        style={{ maxWidth: '580px', width: '100%', padding: '24px 28px', margin: 0, maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '9px', letterSpacing: '.18em', color: 'var(--pink)', fontWeight: 700 }}>
            {isFlash ? 'CRAVE FIRST · FLASH NEWS' : 'CRAVE FIRST · NEW PREMIERE'}
          </span>
          <button
            onClick={() => handleDismiss(false)}
            style={{ fontSize: '12px', color: '#c9bfc6', padding: '4px 8px', cursor: 'pointer' }}
            aria-label="Close popup"
          >
            ✕
          </button>
        </div>

        <h2 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(22px, 3vw, 28px)', margin: '0 0 8px', color: '#eee9eb' }}>
          {headlineText}
        </h2>

        {summaryText && (
          <p style={{ fontSize: '12px', color: '#b9aeb5', margin: '0 0 16px', lineHeight: '1.6' }}>
            {summaryText}
          </p>
        )}

        {isFlash ? (
          <>
            {announcement.flashImage && (
              <div style={{
                width: '100%',
                maxHeight: '300px',
                borderRadius: '6px',
                overflow: 'hidden',
                border: '1px solid #30262e',
                backgroundColor: '#0c090c',
                marginBottom: '16px'
              }}>
                <img
                  src={announcement.flashImage}
                  alt={headlineText}
                  style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}
            <div style={{ marginBottom: '16px' }}>
              {isExternalCta ? (
                <a
                  href={ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleDismiss(false)}
                  className="button button-pink"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  {ctaLabel}
                </a>
              ) : (
                <Link
                  to={ctaUrl}
                  onClick={() => handleDismiss(false)}
                  className="button button-pink"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  {ctaLabel}
                </Link>
              )}
            </div>
          </>
        ) : (
          <>
            {youtubeId && (
              <div style={{
                position: 'relative',
                width: '100%',
                paddingBottom: '56.25%',
                borderRadius: '6px',
                overflow: 'hidden',
                border: '1px solid #30262e',
                backgroundColor: '#0c090c',
                marginBottom: '16px'
              }}>
                <iframe
                  title={headlineText}
                  src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
              <a
                href={spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-outline"
                style={{
                  flex: 1,
                  minWidth: '160px',
                  justifyContent: 'center',
                  borderColor: '#1ed760',
                  color: '#1ed760'
                }}
              >
                Listen on Spotify <span>↗</span>
              </a>
              <a
                href={appleMusicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-pink"
                style={{
                  flex: 1,
                  minWidth: '160px',
                  justifyContent: 'center'
                }}
              >
                Listen on Apple Music <span>↗</span>
              </a>
            </div>
          </>
        )}

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid #30262e',
          paddingTop: '12px',
          fontSize: '10px',
          color: '#9a8e96'
        }}>
          <button
            onClick={() => handleDismiss(true)}
            style={{ color: '#c9bfc6', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
          >
            Don&apos;t show this again
          </button>
          <button
            onClick={() => handleDismiss(false)}
            style={{ color: 'var(--pink)', fontWeight: 600, cursor: 'pointer' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
