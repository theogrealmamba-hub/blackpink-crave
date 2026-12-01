import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../data/db.js';
import { OFFICIAL_SPOTIFY_PLAYLISTS } from '../data/liveData.js';

export default function ArtistDetailPage() {
  const { slug } = useParams();
  const artist = db.getArtistBySlug(slug) || db.getArtists()[0];

  const artistReleases = db.getReleases().filter(r => r.artistId === artist.id || (artist.id === 'group' && r.artistId === 'group'));
  const artistPlaylist = OFFICIAL_SPOTIFY_PLAYLISTS.find(p => p.key === artist.id) || OFFICIAL_SPOTIFY_PLAYLISTS[0];

  const isGroup = artist.id === 'group';

  return (
    <div style={{ padding: '50px 8.5% 100px', maxWidth: '1240px', margin: '0 auto' }}>
      {/* Breadcrumb Navigation */}
      <Link to="/explore" className="text-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '32px', fontSize: '11px', color: '#c9bfc6' }}>
        <span>←</span> Back to Artist Directory
      </Link>

      {/* Hero Header Card */}
      <div style={{
        backgroundColor: '#141115',
        border: '1px solid var(--line)',
        borderRadius: '8px',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        marginBottom: '44px'
      }}>
        {/* Photo Column */}
        <div style={{ height: '440px', position: 'relative', overflow: 'hidden' }}>
          <img
            src={artist.profileImage}
            alt={artist.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
          />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(0deg, rgba(20, 17, 21, 0.85) 0%, rgba(20, 17, 21, 0.2) 50%, transparent 100%)'
          }}></div>
          <div style={{ position: 'absolute', bottom: '24px', left: '24px' }}>
            <span style={{ fontSize: '10px', letterSpacing: '.18em', color: 'var(--pink)', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              {isGroup ? 'GROUP PROFILE' : 'SOLO ARTIST PROFILE'}
            </span>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: '38px', margin: 0, color: '#ffffff' }}>
              {artist.name}
            </h1>
            <span style={{ fontSize: '16px', color: '#c9bfc6' }}>{artist.koreanName}</span>
          </div>
        </div>

        {/* Info Column */}
        <div style={{ padding: '36px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              <span style={{ fontSize: '11px', backgroundColor: '#201820', color: 'var(--pink)', padding: '4px 10px', borderRadius: '4px', border: '1px solid #443240', fontWeight: 600 }}>
                {artist.agency || artist.label}
              </span>
              <span style={{ fontSize: '11px', backgroundColor: '#201820', color: '#ffffff', padding: '4px 10px', borderRadius: '4px', border: '1px solid var(--line)' }}>
                Debut: {artist.debutDate}
              </span>
              {artist.positions && (
                <span style={{ fontSize: '11px', backgroundColor: '#201820', color: '#ffffff', padding: '4px 10px', borderRadius: '4px', border: '1px solid var(--line)' }}>
                  {artist.positions}
                </span>
              )}
            </div>

            <p style={{ fontSize: '14px', color: '#ffffff', lineHeight: '1.8', margin: '0 0 20px', fontWeight: 400 }}>
              {artist.bio}
            </p>

            {/* Quick Profile Specs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px', marginBottom: '24px' }}>
              {artist.stageName && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Stage Name</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.stageName}</strong>
                </div>
              )}
              {artist.birthName && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Birth Name</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.birthName}</strong>
                </div>
              )}
              {artist.englishName && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>English Name</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.englishName}</strong>
                </div>
              )}
              {artist.birthday && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Birthday</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.birthday}</strong>
                </div>
              )}
              {artist.zodiacSign && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Zodiac Sign</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.zodiacSign}</strong>
                </div>
              )}
              {artist.chineseZodiacSign && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Chinese Zodiac</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.chineseZodiacSign}</strong>
                </div>
              )}
              {artist.bloodType && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Blood Type</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.bloodType}</strong>
                </div>
              )}
              {artist.mbtiType && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>MBTI Type</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.mbtiType}</strong>
                </div>
              )}
              {artist.nationality && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Nationality</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.nationality}</strong>
                </div>
              )}
              {artist.representativeAnimal && (
                <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                  <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Animal</span>
                  <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.representativeAnimal}</strong>
                </div>
              )}
              {isGroup && (
                <>
                  <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                    <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Greeting</span>
                    <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.officialGreeting}</strong>
                  </div>
                  <div style={{ padding: '8px 12px', backgroundColor: '#1c171c', border: '1px solid var(--line)', borderRadius: '4px' }}>
                    <span style={{ fontSize: '10px', color: '#a79ca3', display: 'block', textTransform: 'uppercase' }}>Fandom</span>
                    <strong style={{ fontSize: '12px', color: '#ffffff' }}>{artist.fandomName}</strong>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Official Social Links */}
          <div>
            <span style={{ fontSize: '10px', letterSpacing: '.14em', color: 'var(--pink)', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '10px' }}>
              OFFICIAL SNS & CHANNELS
            </span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {(artist.snsLinks || []).map((sns, idx) => (
                <a
                  key={idx}
                  href={sns.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-outline"
                  style={{ fontSize: '11px', padding: '6px 12px', borderColor: '#40323e' }}
                >
                  {sns.label} <span>↗</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Official Spotify Playlist Embed */}
      <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '6px', padding: '24px', marginBottom: '44px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <span style={{ fontSize: '10px', letterSpacing: '.14em', color: '#1ed760', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              OFFICIAL SPOTIFY PLAYLIST
            </span>
            <h2 style={{ fontFamily: 'var(--serif)', fontSize: '22px', color: '#ffffff', margin: 0 }}>
              {artistPlaylist.subtitle}
            </h2>
          </div>
          <a
            href={`https://open.spotify.com/playlist/${artistPlaylist.playlistId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="button button-outline"
            style={{ fontSize: '11px', padding: '6px 14px' }}
          >
            Open in Spotify <span>↗</span>
          </a>
        </div>
        <iframe
          title={artistPlaylist.subtitle}
          src={`https://open.spotify.com/embed/playlist/${artistPlaylist.playlistId}?utm_source=generator&theme=0`}
          width="100%"
          height="152"
          style={{ border: 0, borderRadius: '8px' }}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        ></iframe>
      </div>

      {/* Facts & Trivia Section */}
      {artist.facts && artist.facts.length > 0 && (
        <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '6px', padding: '32px', marginBottom: '44px' }}>
          <p className="eyebrow" style={{ marginBottom: '8px' }}>ARCHIVAL NOTES & TRIVIA</p>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: '26px', color: '#ffffff', margin: '0 0 20px' }}>
            {artist.name} <em>Facts</em>
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
            {artist.facts.map((fact, idx) => (
              <div
                key={idx}
                style={{
                  padding: '14px 16px',
                  backgroundColor: '#1a151b',
                  border: '1px solid #30242e',
                  borderRadius: '4px',
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start'
                }}
              >
                <span style={{ color: 'var(--pink)', fontSize: '12px', fontWeight: 700, marginTop: '2px' }}>–</span>
                <p style={{ fontSize: '13px', color: '#eee9eb', lineHeight: '1.6', margin: 0 }}>
                  {fact}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attribution Footer via Kprofiles */}
      <div style={{
        marginTop: '50px',
        padding: '20px 24px',
        backgroundColor: '#141115',
        border: '1px solid var(--line)',
        borderRadius: '4px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#c9bfc6' }}>
          <span>Source / Profile Info via:</span>
          <a
            href="https://kprofiles.com/black-pink-members-profile/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--pink)', fontWeight: 600, textDecoration: 'underline' }}
          >
            Kprofiles (BLACKPINK Members Profile) ↗
          </a>
        </div>
        <span style={{ fontSize: '11px', color: '#887b84' }}>
          BLACKPINK CRAVE Independent Fan Platform
        </span>
      </div>
    </div>
  );
}
