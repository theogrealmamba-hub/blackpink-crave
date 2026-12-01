// BLACKPINK CRAVE — Interactive Features
// Pure Vanilla JavaScript (No frameworks)

document.addEventListener('DOMContentLoaded', () => {
  const data = window.BP_DATA;
  const config = window.getSiteConfig ? window.getSiteConfig() : window.DEFAULT_CONFIG;

  // 1. Mobile Menu Toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');

  if (mobileBtn && mainNav) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      const icon = mobileBtn.querySelector('i');
      if (icon) {
        icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
      }
    });

    // Auto-close when clicking any nav link
    mainNav.querySelectorAll('.nav-item').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 820) {
          mainNav.classList.remove('is-open');
          const icon = mobileBtn.querySelector('i');
          if (icon) icon.className = 'fa-solid fa-bars';
        }
      });
    });
  }

  // 2. Apply Dynamic Config to Hero, Goals & Charts
  function applySiteConfig(cfg) {
    if (!cfg) return;

    // Hero content & redirects
    const heroTitle = document.getElementById('hero-title');
    const heroDesc = document.getElementById('hero-desc');
    const btnSpotify = document.getElementById('hero-btn-spotify');
    const btnYoutube = document.getElementById('hero-btn-youtube');
    const heroCover = document.getElementById('hero-cover-art');

    if (heroTitle && cfg.hero.songTitle) heroTitle.textContent = cfg.hero.songTitle;
    if (heroDesc && cfg.hero.description) heroDesc.textContent = cfg.hero.description;
    if (btnSpotify && cfg.hero.spotifyUrl) btnSpotify.href = cfg.hero.spotifyUrl;
    if (btnYoutube && cfg.hero.youtubeUrl) btnYoutube.href = cfg.hero.youtubeUrl;
    if (heroCover && cfg.hero.mediaImage) heroCover.src = cfg.hero.mediaImage;

    // Goals & Telemetry
    const goalPct = document.getElementById('hero-goal-pct');
    const goalFill = document.getElementById('hero-goal-fill');
    const currStreams = document.getElementById('hero-current-streams');
    const targetStreams = document.getElementById('hero-target-streams');
    const heroPace = document.getElementById('hero-pace');

    const curr = Number(cfg.hero.goalCurrent) || 0;
    const tgt = Number(cfg.hero.goalTarget) || 1;
    const pace = Number(cfg.hero.dailyPace) || 0;
    const pct = ((curr / tgt) * 100).toFixed(1);
    const daysLeft = pace > 0 ? Math.ceil((tgt - curr) / pace) : 0;

    if (goalPct) goalPct.textContent = pct + '%';
    if (goalFill) goalFill.style.width = Math.min(100, Math.max(0, pct)) + '%';
    if (currStreams) currStreams.textContent = curr.toLocaleString();
    if (targetStreams) targetStreams.textContent = tgt.toLocaleString();
    if (heroPace) heroPace.textContent = `+${(pace / 1000000).toFixed(2)}M / day (~${daysLeft} days left)`;

    // Charts numbers
    const numStreams = document.getElementById('num-streams');
    const numDaily = document.getElementById('num-daily');
    const numMonthly = document.getElementById('num-monthly');
    const numYt = document.getElementById('num-yt-views');

    if (numStreams && cfg.charts.totalStreams) numStreams.textContent = cfg.charts.totalStreams;
    if (numDaily && cfg.charts.dailyGain) numDaily.textContent = cfg.charts.dailyGain;
    if (numMonthly && cfg.charts.monthlyListeners) numMonthly.textContent = cfg.charts.monthlyListeners;
    if (numYt && data.youtube) numYt.textContent = (data.youtube.totalViews / 1000000000).toFixed(2) + ' B';
  }

  applySiteConfig(config);

  // 3. Populate Music / Discography Grid
  const releasesGrid = document.getElementById('releases-grid');
  
  function formatNumber(num) {
    if (!num) return '0';
    if (num >= 1000000000) return (num / 1000000000).toFixed(2) + ' B';
    if (num >= 1000000) return (num / 1000000).toFixed(2) + ' M';
    return num.toLocaleString();
  }

  function renderMusicGrid(filterArtist = 'ALL') {
    if (!releasesGrid || !data) return;
    releasesGrid.innerHTML = '';

    const filtered = filterArtist === 'ALL'
      ? data.tracks
      : data.tracks.filter(t => t.artist.toUpperCase() === filterArtist.toUpperCase());

    filtered.forEach(track => {
      const card = document.createElement('div');
      card.className = 'music-card';

      card.innerHTML = `
        <div class="music-art-frame">
          <img src="${track.cover}" alt="${track.title} cover" loading="lazy">
          <span class="music-badge">${track.artist}</span>
        </div>
        <div class="music-details">
          <h3 class="music-title">${track.title}</h3>
          <span class="music-artist">${track.artist} · ${track.album || 'Single'}</span>
          <div class="music-stats">
            <span class="stream-total">${formatNumber(track.totalStreams)} streams</span>
            <span class="stream-daily">+${formatNumber(track.dailyGain)}/day</span>
          </div>
          <div class="music-actions">
            ${track.spotify ? `<a href="${track.spotify}" target="_blank" rel="noopener" class="music-action-btn"><i class="fa-brands fa-spotify"></i> Spotify</a>` : ''}
            ${track.youtube ? `<a href="${track.youtube}" target="_blank" rel="noopener" class="music-action-btn"><i class="fa-brands fa-youtube"></i> YouTube</a>` : ''}
          </div>
        </div>
      `;
      releasesGrid.appendChild(card);
    });
  }

  renderMusicGrid('ALL');

  // 4. Member Filter Buttons
  const filterChips = document.querySelectorAll('.member-chip');
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const artist = chip.getAttribute('data-artist');
      renderMusicGrid(artist);

      // Update hero / numbers if profile exists
      if (data && artist !== 'ALL' && data.profiles[artist]) {
        const prof = data.profiles[artist];
        const numStreams = document.getElementById('num-streams');
        const numDaily = document.getElementById('num-daily');
        const numMonthly = document.getElementById('num-monthly');

        if (numStreams) numStreams.textContent = formatNumber(prof.totalStreams);
        if (numDaily) numDaily.textContent = '+' + formatNumber(prof.dailyGain);
        if (numMonthly) numMonthly.textContent = formatNumber(prof.monthlyListeners);
      } else if (data && (artist === 'ALL' || artist === 'BLACKPINK')) {
        const bp = data.profiles['BLACKPINK'];
        const numStreams = document.getElementById('num-streams');
        const numDaily = document.getElementById('num-daily');
        const numMonthly = document.getElementById('num-monthly');

        if (numStreams) numStreams.textContent = formatNumber(bp.totalStreams);
        if (numDaily) numDaily.textContent = '+' + formatNumber(bp.dailyGain);
        if (numMonthly) numMonthly.textContent = formatNumber(bp.monthlyListeners);
      }
    });
  });
});
