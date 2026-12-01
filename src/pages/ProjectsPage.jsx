import React from 'react';
import { Link } from 'react-router-dom';
import { db } from '../data/db.js';

export default function ProjectsPage() {
  const comingSoon = db.getProjectsComingSoon();
  const projects = db.getProjects();

  if (!comingSoon && projects.length > 0) {
    return (
      <div style={{ padding: '60px 8.5% 100px', maxWidth: '1240px', margin: '0 auto' }}>
        <div className="section-heading" style={{ marginBottom: '36px' }}>
          <div>
            <h2>Fan <em>Projects.</em></h2>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          {projects.map(p => {
            const current = Number(p.currentMetric) || 0;
            const target = Number(p.targetMetric) || 1;
            const pct = ((current / target) * 100).toFixed(1);
            return (
              <div key={p.id} style={{ backgroundColor: '#151116', border: '1px solid var(--line)', borderRadius: '6px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase' }}>{p.category}</span>
                    <span style={{ fontSize: '12px', color: 'var(--pink)', fontWeight: 700 }}>{pct}%</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--serif)', fontSize: '22px', color: '#ffffff', margin: '0 0 10px' }}>{p.title}</h3>
                  <p style={{ fontSize: '13px', color: '#c9bfc6', lineHeight: '1.6', margin: '0 0 18px' }}>{p.description}</p>
                </div>
                {p.participationUrl && (
                  <a href={p.participationUrl} target="_blank" rel="noopener noreferrer" className="button button-pink" style={{ justifyContent: 'center' }}>
                    Stream on {p.platform || 'Spotify'} <span>↗</span>
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '80px 8.5% 120px', maxWidth: '960px', margin: '0 auto', textAlign: 'center' }}>
      <div style={{
        backgroundColor: '#141115',
        border: '1px solid var(--line)',
        borderRadius: '10px',
        padding: '64px 32px'
      }}>
        <span style={{
          display: 'inline-block',
          fontSize: '11px',
          letterSpacing: '.18em',
          textTransform: 'uppercase',
          fontWeight: 700,
          color: 'var(--pink)',
          backgroundColor: '#211821',
          border: '1px solid #3c2b3a',
          padding: '6px 14px',
          borderRadius: '4px',
          marginBottom: '20px'
        }}>
          BLINK COMMUNITY HUB
        </span>

        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(36px, 5vw, 56px)', color: '#ffffff', margin: '0 0 16px' }}>
          Fan Projects <em>Coming Soon.</em>
        </h1>

        <p style={{ fontSize: '15px', color: '#c9bfc6', maxWidth: '540px', margin: '0 auto 32px', lineHeight: '1.7' }}>
          We are preparing dedicated community streaming goals, global fan projects, and anniversary initiatives for BLACKPINK, JISOO, JENNIE, ROSÉ, and LISA.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <Link to="/music" className="button button-pink">
            Explore Music <span>↗</span>
          </Link>
          <Link to="/charts" className="button button-outline">
            View Charts <span>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
