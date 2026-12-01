import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../data/db.js';

export default function ReleaseDetailPage() {
  const { slug } = useParams();
  const release = db.getReleaseBySlug(slug) || db.getReleases()[0];
  const [activeTab, setActiveTab] = useState('tracklist');

  return (
    <div style={{ padding: '60px 8.5% 100px', maxWidth: '1240px', margin: '0 auto' }}>
      <Link to="/music" className="text-link" style={{ display: 'inline-block', marginBottom: '28px', fontSize: '10px' }}>
        ← Back to discography
      </Link>

      {/* Main Release Hero */}
      <div style={{
        backgroundColor: '#141115',
        border: '1px solid var(--line)',
        padding: '36px',
        marginBottom: '40px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '36px',
        alignItems: 'center'
      }}>
        {/* Cover Art Frame */}
        <div style={{
          maxWidth: '340px',
          overflow: 'hidden',
          backgroundColor: '#1b151c',
          boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
        }}>
          <img
            src={release.coverUrl}
            alt={release.title}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        {/* Release Metadata & Actions */}
        <div>
          <span style={{ fontSize: '9px', letterSpacing: '.18em', color: 'var(--pink)', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
            {release.artistName} · {release.releaseType} · {release.releaseDate}
          </span>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(36px, 5vw, 56px)', margin: '0 0 14px', color: '#eee9eb', lineHeight: 1.05 }}>
            {release.title}
          </h1>
          <p style={{ fontSize: '13px', color: '#b9aeb5', lineHeight: '1.7', margin: '0 0 24px' }}>
            {release.description}
          </p>

          {/* Verified External Streaming Destinations */}
          <div style={{ marginBottom: '24px' }}>
            <span style={{ fontSize: '8px', letterSpacing: '.14em', color: '#938790', display: 'block', marginBottom: '10px', textTransform: 'uppercase' }}>
              VERIFIED STREAMING DESTINATIONS
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {release.streamingLinks?.spotify && (
                <a href={release.streamingLinks.spotify} target="_blank" rel="noopener noreferrer" className="button button-pink" style={{ padding: '8px 14px', fontSize: '9px' }}>
                  Spotify <span>↗</span>
                </a>
              )}
              {release.streamingLinks?.appleMusic && (
                <a href={release.streamingLinks.appleMusic} target="_blank" rel="noopener noreferrer" className="button button-outline" style={{ padding: '8px 14px', fontSize: '9px' }}>
                  Apple Music <span>↗</span>
                </a>
              )}
              {release.streamingLinks?.youtubeMusic && (
                <a href={release.streamingLinks.youtubeMusic} target="_blank" rel="noopener noreferrer" className="button button-outline" style={{ padding: '8px 14px', fontSize: '9px' }}>
                  YouTube Music <span>↗</span>
                </a>
              )}
              {release.streamingLinks?.melon && (
                <a href={release.streamingLinks.melon} target="_blank" rel="noopener noreferrer" className="button button-outline" style={{ padding: '8px 14px', fontSize: '9px' }}>
                  Melon <span>↗</span>
                </a>
              )}
            </div>
          </div>

          {/* In-Page Spotify Embed Player */}
          <div style={{ maxWidth: '440px' }}>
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
        </div>
      </div>

      {/* Tabs */}
      <div className="filter-tabs" style={{ marginBottom: '24px', borderBottom: '1px solid var(--line)', paddingBottom: '12px' }}>
        <button className={`filter-tab ${activeTab === 'tracklist' ? 'selected' : ''}`} onClick={() => setActiveTab('tracklist')}>
          Canonical Tracklist
        </button>
        <button className={`filter-tab ${activeTab === 'video' ? 'selected' : ''}`} onClick={() => setActiveTab('video')}>
          Official Music Video
        </button>
        <button className={`filter-tab ${activeTab === 'credits' ? 'selected' : ''}`} onClick={() => setActiveTab('credits')}>
          Songwriting & Production Credits
        </button>
      </div>

      {/* Tab 1: Tracklist */}
      {activeTab === 'tracklist' && (
        <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', padding: '24px' }}>
          {(release.tracklist || []).map(t => (
            <div
              key={t.trackNumber}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 0',
                borderBottom: '1px solid #281f26'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontSize: '11px', color: '#8e818a', width: '22px' }}>
                  {t.trackNumber < 10 ? `0${t.trackNumber}` : t.trackNumber}
                </span>
                <div>
                  <strong style={{ fontSize: '14px', color: '#eee9eb' }}>{t.title}</strong>
                  {t.isTitleTrack && (
                    <span style={{ marginLeft: '10px', fontSize: '8px', letterSpacing: '.12em', color: 'var(--pink)', border: '1px solid var(--pink)', padding: '2px 6px', textTransform: 'uppercase' }}>
                      Title Track
                    </span>
                  )}
                  {t.credits && (
                    <small style={{ display: 'block', color: '#938790', fontSize: '10px', marginTop: '3px' }}>
                      Writers: {t.credits.writers?.join(', ')} · Producers: {t.credits.producers?.join(', ')}
                    </small>
                  )}
                </div>
              </div>
              <span style={{ fontSize: '11px', color: '#9d8e96' }}>{t.duration}</span>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Video Embed */}
      {activeTab === 'video' && (
        <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', padding: '24px' }}>
          <p className="eyebrow">OFFICIAL YOUTUBE PREMIERE</p>
          <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, backgroundColor: '#000', marginBottom: '16px' }}>
            <iframe
              title={`Official Music Video for ${release.title}`}
              src={`https://www.youtube-nocookie.com/embed/${release.canonicalVideoUrl?.split('v=')[1] || 'gQlMMD8uX-A'}`}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
          <a href={release.canonicalVideoUrl} target="_blank" rel="noopener noreferrer" className="button button-outline">
            Watch directly on YouTube <span>↗</span>
          </a>
        </div>
      )}

      {/* Tab 3: Credits */}
      {activeTab === 'credits' && (
        <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', padding: '28px' }}>
          <h3 style={{ fontFamily: 'var(--serif)', fontSize: '24px', margin: '0 0 16px', color: '#eee9eb' }}>
            Production Credits
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            {(release.tracklist || []).map(t => (
              <div key={t.trackNumber} style={{ padding: '16px', backgroundColor: '#1b151c', border: '1px solid #332731' }}>
                <span style={{ fontSize: '8px', letterSpacing: '.14em', color: 'var(--pink)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                  TRACK {t.trackNumber}
                </span>
                <strong style={{ fontSize: '14px', color: '#eee9eb', display: 'block', marginBottom: '8px' }}>{t.title}</strong>
                <p style={{ fontSize: '11px', color: '#b6aab2', lineHeight: '1.6', margin: 0 }}>
                  <strong>Songwriters:</strong> {t.credits?.writers?.join(', ') || 'Teddy Park, Bekuh BOOM, 24'}<br />
                  <strong>Producers:</strong> {t.credits?.producers?.join(', ') || 'Teddy Park, 24'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
