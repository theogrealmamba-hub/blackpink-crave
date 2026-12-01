import React from 'react';
import { Link } from 'react-router-dom';
import { db } from '../data/db.js';

export default function ExplorePage() {
  const artists = db.getArtists();
  const group = artists.find(a => a.id === 'group');
  const members = artists.filter(a => a.id !== 'group');

  return (
    <div style={{ padding: '60px 8.5% 100px', maxWidth: '1240px', margin: '0 auto' }}>
      {/* Heading */}
      <div className="section-heading" style={{ marginBottom: '40px' }}>
        <div>
          <p className="eyebrow"><span className="eyebrow-line"></span> ARTIST DIRECTORY & ARCHIVE</p>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(36px, 4.5vw, 48px)', margin: '8px 0', color: '#ffffff' }}>
            The BLACKPINK <em>universe.</em>
          </h1>
          <p style={{ fontSize: '14px', color: '#c9bfc6', margin: '8px 0 0' }}>
            Explore verified biographies, official music profiles, independent agencies, and discographies.
          </p>
        </div>
      </div>

      {/* Group Card */}
      {group && (
        <div style={{
          backgroundColor: '#141115',
          border: '1px solid var(--line)',
          borderRadius: '8px',
          marginBottom: '50px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          alignItems: 'center',
          overflow: 'hidden'
        }}>
          <div style={{ padding: '40px 6%' }}>
            <span style={{ fontSize: '10px', letterSpacing: '.18em', color: 'var(--pink)', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '10px' }}>
              GROUP LEGACY · EST. 2016
            </span>
            <h2 style={{ fontFamily: 'var(--serif)', fontSize: '36px', margin: '0 0 6px', color: '#ffffff' }}>
              {group.name} <em>({group.koreanName})</em>
            </h2>
            <p style={{ fontSize: '14px', color: '#ffffff', lineHeight: '1.8', margin: '14px 0 24px', maxWidth: '480px' }}>
              {group.bio}
            </p>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <Link to="/explore/blackpink" className="button button-pink">
                Group Profile & Facts <span>↗</span>
              </Link>
              <Link to="/music" className="button button-outline">
                Discography <span>→</span>
              </Link>
            </div>
          </div>

          <div style={{ height: '380px', overflow: 'hidden' }}>
            <img
              src="/assets/bp_jump.jpg"
              alt="BLACKPINK Group"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%' }}
            />
          </div>
        </div>
      )}

      {/* Member Cards Grid */}
      <div style={{ marginBottom: '20px' }}>
        <p className="eyebrow" style={{ marginBottom: '16px' }}>SOLO ARTISTS & INDEPENDENT LABELS</p>
        <div className="member-grid">
          {members.map(member => (
            <Link
              key={member.id}
              to={`/explore/${member.slug}`}
              className="member-card"
            >
              <img
                src={member.profileImage}
                alt={member.name}
                loading="lazy"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 18%' }}
              />
              <div className="member-overlay">
                <span className="card-kicker">{member.agency || member.label}</span>
                <h3>{member.name}</h3>
                <span className="card-arrow">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
