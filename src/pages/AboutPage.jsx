import React from 'react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div style={{ padding: '60px 8.5% 100px', maxWidth: '960px', margin: '0 auto' }}>
      {/* Page Heading */}
      <div className="section-heading" style={{ marginBottom: '40px' }}>
        <div>
          <p className="eyebrow"><span className="eyebrow-line"></span> WELCOME TO CRAVE</p>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(36px, 4.5vw, 52px)', margin: '8px 0', color: '#ffffff' }}>
            About BLACKPINK <em>CRAVE</em>
          </h1>
          <p style={{ fontSize: '15px', color: '#c9bfc6', maxWidth: '640px', lineHeight: '1.7', marginTop: '12px' }}>
            An independent, all-in-one digital destination celebrating the music, legacy, and cultural impact of BLACKPINK and members JISOO, JENNIE, ROSÉ, and LISA.
          </p>
        </div>
      </div>

      {/* Independent Platform Disclosure */}
      <div style={{
        backgroundColor: '#171217',
        padding: '32px',
        borderRadius: '6px',
        marginBottom: '44px'
      }}>
        <span style={{ fontSize: '10px', letterSpacing: '.18em', color: 'var(--pink)', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '10px' }}>
          OFFICIAL INDEPENDENCE DISCLAIMER
        </span>
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', margin: '0 0 14px', color: '#ffffff' }}>
          Fan-Operated & Independent
        </h2>
        <p style={{ fontSize: '14px', color: '#ffffff', lineHeight: '1.8', margin: '0 0 14px', fontWeight: 500 }}>
          BLACKPINK CRAVE is an independent fan platform. We are not affiliated with, endorsed by, or associated with YG Entertainment, THEBLACKLABEL, OA, LLOUD, or BLISSOO. All trademarks, photography, and music rights belong to their respective owners.
        </p>
        <p style={{ fontSize: '13px', color: '#c9bfc6', lineHeight: '1.7', margin: 0 }}>
          This destination is operated strictly for cultural archiving, discography documentation, and community appreciation by and for BLINKs worldwide.
        </p>
      </div>

      {/* What Fans Can Explore & Do */}
      <div style={{ marginBottom: '48px' }}>
        <p className="eyebrow" style={{ marginBottom: '12px' }}>WHAT YOU CAN DISCOVER</p>
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: '28px', color: '#ffffff', margin: '0 0 24px' }}>
          What You Can See & Do on <em>CRAVE.</em>
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', padding: '24px', borderRadius: '4px' }}>
            <span style={{ fontSize: '18px', display: 'block', marginBottom: '10px' }}>💿</span>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff', margin: '0 0 8px' }}>Complete Discography</h3>
            <p style={{ fontSize: '13px', color: '#c9bfc6', lineHeight: '1.6', margin: 0 }}>
              Explore official releases from Square One to BORN PINK and GO, plus all solo records from Jisoo, Jennie, Rosé, and Lisa with Spotify audio previews.
            </p>
          </div>

          <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', padding: '24px', borderRadius: '4px' }}>
            <span style={{ fontSize: '18px', display: 'block', marginBottom: '10px' }}>🎬</span>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff', margin: '0 0 8px' }}>Curated Media Archives</h3>
            <p style={{ fontSize: '13px', color: '#c9bfc6', lineHeight: '1.6', margin: 0 }}>
              Watch official 4K music videos, landmark live performances (Coachella, world tours), variety show highlights, and interviews in one searchable library.
            </p>
          </div>

          <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', padding: '24px', borderRadius: '4px' }}>
            <span style={{ fontSize: '18px', display: 'block', marginBottom: '10px' }}>📈</span>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff', margin: '0 0 8px' }}>Verified Streaming & Charts</h3>
            <p style={{ fontSize: '13px', color: '#c9bfc6', lineHeight: '1.6', margin: 0 }}>
              Track daily streaming charts, monthly listeners, and milestones across Spotify, Apple Music, and YouTube with daily song breakdowns.
            </p>
          </div>

          <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', padding: '24px', borderRadius: '4px' }}>
            <span style={{ fontSize: '18px', display: 'block', marginBottom: '10px' }}>🌟</span>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff', margin: '0 0 8px' }}>Member Profiles & Facts</h3>
            <p style={{ fontSize: '13px', color: '#c9bfc6', lineHeight: '1.6', margin: 0 }}>
              Deep dive into detailed member profiles, official social media accounts, solo ventures, agencies, and curated fact sheets.
            </p>
          </div>
        </div>
      </div>

      {/* Community Contact */}
      <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', padding: '28px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h3 style={{ fontSize: '16px', color: '#ffffff', margin: '0 0 6px' }}>Have a problem, correction, or feature request?</h3>
          <p style={{ fontSize: '13px', color: '#c9bfc6', margin: 0 }}>Send us a correction, add-on suggestion, or general query anytime.</p>
        </div>
        <Link to="/query" className="button button-pink">
          Submit a Query <span>↗</span>
        </Link>
      </div>
    </div>
  );
}
