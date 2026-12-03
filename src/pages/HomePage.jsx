import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../data/db.js';
import { useYoutubeLiveData, useSpotifyLiveData, useAppleLiveData, useMelonLiveData, formatCompactNumber } from '../data/liveData.js';
import CraveFirstAnnouncement from '../components/crave-first/CraveFirstAnnouncement.jsx';

export default function HomePage() {
  const [mediaFilter, setMediaFilter] = useState('all');
  const [playingHomeVideoId, setPlayingHomeVideoId] = useState(null);

  const ytLive = useYoutubeLiveData();
  const spLive = useSpotifyLiveData();
  const apLive = useAppleLiveData();
  const meLive = useMelonLiveData();
  const hiddenMedia = new Set(db.getHiddenIds().media || []);
  const customMedia = db.getMediaItems().filter(m => !hiddenMedia.has(m.id) && !hiddenMedia.has(m.youtubeId));
  const liveMedia = (ytLive?.mediaItems || []).filter(m => !hiddenMedia.has(m.id) && !hiddenMedia.has(m.youtubeId));
  const liveIds = new Set(liveMedia.map(m => m.youtubeId || m.id));
  const extraCustom = customMedia.filter(m => !liveIds.has(m.youtubeId || m.youtubeEmbedId || m.id));
  const mediaItems = liveMedia.length ? [...extraCustom, ...liveMedia] : customMedia;
  const charts = db.getCharts();
  const liveYoutubeViews = ytLive?.channels?.group?.totalViewCount
    ? `${(ytLive.channels.group.totalViewCount / 1e9).toFixed(2)} B`
    : charts.summary.totalYoutubeViews;
  const liveSpotifyTotal = spLive?.summary?.totalSpotifyStreams || charts.summary.totalSpotifyStreams;
  const liveSpotifyDaily = spLive?.summary?.dailyGainSpotify || charts.summary.dailyGainSpotify;
  const liveAppleSummary = apLive?.appleMusicDailyCharts?.group?.artistStats?.monthlyListeners
    ? `${apLive.appleMusicDailyCharts.group.artistStats.monthlyListeners} · ${apLive.appleMusicDailyCharts.group.artistStats.totalFollowers}`
    : 'Peak #1 Global Daily Chart';
  const liveMelonSummary = meLive?.melonDailyCharts?.group?.dailySongs?.[0]
    ? `${meLive.melonDailyCharts.group.dailySongs[0].rank} ${meLive.melonDailyCharts.group.dailySongs[0].title}`
    : 'Melon Top 100';

  const filteredMedia = (() => {
    if (mediaFilter !== 'all') {
      return mediaItems
        .filter(m => m.category.toLowerCase().includes(mediaFilter.toLowerCase()))
        .slice(0, 9);
    }
    const cleanMvs = mediaItems.filter(
      m => m.category === 'Music Video' && !/(teaser|behind the scenes|out now)/i.test(m.title || '')
    );
    const mustIncludeIds = ['aCRr5rASMGY', '2GJfWMYCWY0', 'CgCVZdcKcqY'];
    const pinned = mustIncludeIds
      .map(id => cleanMvs.find(m => m.youtubeId === id))
      .filter(Boolean);
    const pinnedSet = new Set(pinned.map(m => m.youtubeId));
    const rest = cleanMvs.filter(m => !pinnedSet.has(m.youtubeId));
    return [...pinned, ...rest].slice(0, 9);
  })();

  return (
    <main id="home">

      <CraveFirstAnnouncement />

      <section className="hero">
        <div className="hero-content">
          <h1>
            Everything<br />
            <em>BLACKPINK</em>
          </h1>
          <p className="hero-copy">
            The music. The moments. The numbers. A world built for BLINKs to discover.
          </p>
          <div className="hero-actions">
            <Link className="button button-pink" to="/explore">
              Explore the universe <span>↗</span>
            </Link>
            <Link className="text-link" to="/media">
              Discover media <span>→</span>
            </Link>
          </div>
        </div>
        <div className="hero-media">
          <img
            src="/assets/bp_jump.jpg"
            alt="BLACKPINK — Jisoo, Jennie, Rosé, and Lisa"
            className="hero-photo"
          />
        </div>
      </section>

      <section className="section discover-section" id="explore">
        <div className="section-heading">
          <div>
            <h2>Enter their <em>world.</em></h2>
          </div>
          <Link className="text-link" to="/explore">
            Explore BLACKPINK <span>↗</span>
          </Link>
        </div>

        <div className="member-grid" id="members">
          <Link className="member-card group-card" to="/explore/blackpink">
            <img
              src="/assets/bp_jump.jpg"
              alt="BLACKPINK group"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 18%' }}
            />
            <div className="member-overlay">
              <span className="card-kicker">THE GROUP</span>
              <h3>BLACKPINK</h3>
              <span className="card-arrow">↗</span>
            </div>
          </Link>

          <Link className="member-card" to="/explore/jisoo">
            <img
              src="/assets/jisoo_jump.jpg"
              alt="JISOO"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 18%' }}
            />
            <div className="member-overlay">
              <span className="card-kicker">ARTIST</span>
              <h3>JISOO</h3>
              <span className="card-arrow">↗</span>
            </div>
          </Link>

          <Link className="member-card" to="/explore/jennie">
            <img
              src="/assets/jennie_jump.jpg"
              alt="JENNIE"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 18%' }}
            />
            <div className="member-overlay">
              <span className="card-kicker">ARTIST</span>
              <h3>JENNIE</h3>
              <span className="card-arrow">↗</span>
            </div>
          </Link>

          <Link className="member-card" to="/explore/rose">
            <img
              src="/assets/rose_jump.jpg"
              alt="ROSÉ"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 18%' }}
            />
            <div className="member-overlay">
              <span className="card-kicker">ARTIST</span>
              <h3>ROSÉ</h3>
              <span className="card-arrow">↗</span>
            </div>
          </Link>

          <Link className="member-card" to="/explore/lisa">
            <img
              src="/assets/lisa_jump.jpg"
              alt="LISA"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 18%' }}
            />
            <div className="member-overlay">
              <span className="card-kicker">ARTIST</span>
              <h3>LISA</h3>
              <span className="card-arrow">↗</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="feature-band">
        <div className="feature-photo">
          <img
            src="/assets/bp_era.jpg"
            alt="BLACKPINK"
            loading="lazy"
            style={{ objectPosition: 'center 20%' }}
          />
        </div>
        <div className="feature-copy">
          <h2>
            Not just a moment.<br />
            <em>A whole era.</em>
          </h2>
          <p>
            Explore the historic headline performances, record-breaking stadium tours, and defining milestones that shape the BLACKPINK story.
          </p>
          <Link className="button button-outline" to="/archive">
            Explore the archive <span>↗</span>
          </Link>
        </div>
      </section>

      <section className="section media-section" id="media">
        <div className="section-heading">
          <div>
            <h2>Made to be <em>discovered.</em></h2>
          </div>
          <Link className="text-link" to="/media">
            Browse all media <span>↗</span>
          </Link>
        </div>

        <div className="media-toolbar">
          <div className="filter-tabs" role="group" aria-label="Filter media">
            {[
              { id: 'all', label: 'Latest MVs' },
              { id: 'music', label: 'Music Videos' },
              { id: 'dance', label: 'Dance Practice' },
              { id: 'live', label: 'Live Stages' },
              { id: 'behind', label: 'Behind the Scenes' }
            ].map((tab) => (
              <button
                key={tab.id}
                className={`filter-tab ${mediaFilter === tab.id ? 'selected' : ''}`}
                onClick={() => setMediaFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="result-count">
            OFFICIAL CHANNELS
          </span>
        </div>

        <div className="media-grid">
          {filteredMedia.map((m, idx) => {
            const vidKey = m.youtubeId || m.id;
            const isPlaying = playingHomeVideoId === vidKey;
            return (
              <div
                key={m.id}
                onClick={() => { if (!isPlaying) setPlayingHomeVideoId(vidKey); }}
                className={`media-card ${idx === 0 ? 'large' : ''}`}
                style={{ cursor: isPlaying ? 'default' : 'pointer' }}
              >
                <div className="media-thumb" style={{ position: 'relative', backgroundColor: '#000' }}>
                  {isPlaying ? (
                    <iframe
                      title={m.title}
                      src={`https://www.youtube-nocookie.com/embed/${m.youtubeId || m.youtubeEmbedId}?autoplay=1&rel=0`}
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  ) : (
                    <>
                      <img src={m.thumbnailUrl} alt={m.title} loading="lazy" />
                      <span className="play-icon">▶</span>
                      <span className="media-type">{m.category.toUpperCase()}</span>
                    </>
                  )}
                </div>
                <div className="media-meta">
                  <div>
                    <h3>{m.title}</h3>
                    <p>
                      {m.artistName} · {m.sourceChannel} ({m.duration})
                      {m.viewCount ? ` · ${formatCompactNumber(m.viewCount)} views` : ''}
                    </p>
                  </div>
                  {isPlaying ? (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setPlayingHomeVideoId(null); }}
                      style={{ fontSize: '11px', color: 'var(--pink)', fontWeight: 700, padding: '4px 8px' }}
                    >
                      ✕
                    </button>
                  ) : (
                    <Link
                      to={`/media?video=${vidKey}`}
                      onClick={(e) => e.stopPropagation()}
                      className="external"
                    >
                      ↗
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="release-section" id="music">
        <div className="release-layout">
          <div className="release-intro">
            <h3>
              From first<br />
              notes to <em>forever.</em>
            </h3>
            <p>
              A connected catalogue of group releases, solo albums, tracks, and historic collaborations.
            </p>

            <div style={{ marginBottom: '1.5rem', maxWidth: '380px' }}>
              <span style={{ fontSize: '9px', letterSpacing: '.14em', color: '#1ed760', textTransform: 'uppercase', display: 'block', marginBottom: '8px', fontWeight: 700 }}>
                OFFICIAL BLACKPINK PLAYLIST
              </span>
              <div className="spotify-player-frame">
                <iframe
                  title="This Is BLACKPINK Official Playlist"
                  src="https://open.spotify.com/embed/playlist/37i9dQZF1DX8kP0ioXjxIA?utm_source=generator&theme=0"
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                ></iframe>
              </div>
            </div>

            <Link className="text-link" to="/music">
              Explore full discography <span>↗</span>
            </Link>
          </div>

          <div className="release-artwork">
            <a
              className="art-card art-a"
              href="https://open.spotify.com/track/7gRFDGEzF9UkBV233yv2dc"
              target="_blank"
              rel="noopener noreferrer"
              title="BLACKPINK — Shut Down"
              style={{ padding: 0, overflow: 'hidden', background: '#141115' }}
            >
              <img
                src="https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02002ef53878df1b4e91c15406"
                alt="BLACKPINK — Shut Down"
                loading="lazy"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </a>
            <a
              className="art-card art-b"
              href="https://open.spotify.com/track/5jQ3mnhNhs9VuEvmVKllWM"
              target="_blank"
              rel="noopener noreferrer"
              title="BLACKPINK — JUMP"
              style={{ padding: 0, overflow: 'hidden', background: '#141115' }}
            >
              <img
                src="/assets/bp_jump.jpg"
                alt="BLACKPINK — JUMP"
                loading="lazy"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }}
              />
            </a>
            <a
              className="art-card art-c"
              href="https://open.spotify.com/track/0mYa3o6tlUN5HRippmKmwH"
              target="_blank"
              rel="noopener noreferrer"
              title="BLACKPINK — GO"
              style={{ padding: 0, overflow: 'hidden', background: '#141115' }}
            >
              <img
                src="/assets/bp_go_poster.jpg"
                alt="BLACKPINK — GO"
                loading="lazy"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }}
              />
            </a>
          </div>
        </div>
      </section>

      <section className="stats-section" id="charts">
        <div className="stats-top">
          <div>
            <h2>The journey, <em>in motion.</em></h2>
          </div>
          <Link className="button button-outline" to="/charts">
            Explore statistics <span>↗</span>
          </Link>
        </div>

        <div className="stats-platforms">
          <div className="platform">
            <span className="platform-symbol">◉</span>
            <span>SPOTIFY</span>
            <small>{liveSpotifyTotal} streams ({liveSpotifyDaily}/day)</small>
          </div>
          <div className="platform">
            <span className="platform-symbol">▷</span>
            <span>YOUTUBE</span>
            <small>{liveYoutubeViews} views (Official Channel)</small>
          </div>
          <div className="platform">
            <span className="platform-symbol">♫</span>
            <span>APPLE MUSIC</span>
            <small>{liveAppleSummary}</small>
          </div>
          <div className="platform">
            <span className="platform-symbol">M</span>
            <span>MELON</span>
            <small>{liveMelonSummary}</small>
          </div>
        </div>

        <div className="stats-foot">
          <span>DAILY UPDATES</span>
          <span>HISTORICAL GRAPHS</span>
          <span>GLOBAL + COUNTRY CHARTS</span>
          <span>GROUP & SOLO CHARTS</span>
        </div>
      </section>

      <section className="projects-section" id="projects">
        <div className="projects-image">
          <img
            src="/assets/bp_projects.webp"
            alt="BLACKPINK"
            loading="lazy"
            style={{ objectPosition: 'center 15%' }}
          />
        </div>
        <div className="projects-copy">
          <h2>
            Fan Projects.<br />
            <em>Coming Soon.</em>
          </h2>
          <p>
            Community streaming goals, global anniversary projects, and BLINK initiatives are on the way. Stay tuned.
          </p>
          <Link className="button button-pink" to="/projects">
            Projects <span>↗</span>
          </Link>
        </div>
      </section>

      <section className="closing">
        <p className="eyebrow">THIS IS YOUR SPACE TO DISCOVER</p>
        <h2>
          Stay a little.<br />
          <em>Find a lot.</em>
        </h2>
        <a className="button button-pink" href="#home">
          Back to the top ↑
        </a>
      </section>
    </main>
  );
}
