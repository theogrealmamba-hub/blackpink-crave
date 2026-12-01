// BLACKPINK CRAVE — Charts Page Script (charts.html)
// Pure Vanilla JavaScript (No frameworks)

document.addEventListener('DOMContentLoaded', () => {
  const data = window.BP_DATA;
  if (!data) return;

  // 1. Mobile Menu Toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');

  if (mobileBtn && mainNav) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      const icon = mobileBtn.querySelector('i');
      if (icon) icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    });
  }

  // 2. State & Elements
  const urlParams = new URLSearchParams(window.location.search);
  let currentArtist = urlParams.get('artist') || 'BLACKPINK';
  let currentSort = 'daily'; // 'daily' or 'total'

  const nameEl = document.getElementById('chart-artist-name');
  const koreanEl = document.getElementById('chart-artist-korean');
  const btnSpotifyProfile = document.getElementById('btn-open-spotify');

  const cardMonthly = document.getElementById('card-monthly');
  const cardFollowers = document.getElementById('card-followers');
  const cardTotalStreams = document.getElementById('card-total-streams');
  const cardDailyGain = document.getElementById('card-daily-gain');

  const leaderboardHeading = document.getElementById('leaderboard-heading');
  const songsListEl = document.getElementById('songs-list');
  const sortDailyBtn = document.getElementById('sort-daily');
  const sortTotalBtn = document.getElementById('sort-total');

  const memberChips = document.querySelectorAll('.member-chip');

  function formatNum(n) {
    return Number(n || 0).toLocaleString();
  }

  function getArtistProfile(artistKey) {
    return (data.profiles && data.profiles[artistKey]) ? data.profiles[artistKey] : data.profiles['BLACKPINK'];
  }

  // Update View
  function updateArtistView(artistKey) {
    currentArtist = artistKey;
    const profile = getArtistProfile(artistKey);

    // Update Chips UI
    memberChips.forEach(c => {
      if (c.getAttribute('data-artist') === artistKey) {
        c.classList.add('active');
      } else {
        c.classList.remove('active');
      }
    });

    if (nameEl) nameEl.textContent = profile.name;
    if (koreanEl) koreanEl.textContent = profile.korean;
    if (btnSpotifyProfile) {
      btnSpotifyProfile.href = profile.spotifyUrl;
      btnSpotifyProfile.innerHTML = `<i class="fa-brands fa-spotify"></i> Open ${profile.name} on Spotify`;
    }

    if (cardMonthly) cardMonthly.textContent = formatNum(profile.monthlyListeners);
    if (cardFollowers) cardFollowers.textContent = formatNum(profile.followers);
    if (cardTotalStreams) cardTotalStreams.textContent = formatNum(profile.totalStreams);
    if (cardDailyGain) cardDailyGain.textContent = `+${formatNum(profile.dailyGain)} Today`;

    if (leaderboardHeading) {
      leaderboardHeading.textContent = `${profile.name} — Ranked Songs`;
    }

    renderSongLeaderboard();
  }

  // Render Song Leaderboard
  function renderSongLeaderboard() {
    if (!songsListEl) return;
    songsListEl.innerHTML = '';

    const profile = getArtistProfile(currentArtist);
    const rawSongs = (data.artistSongs && data.artistSongs[currentArtist]) ? [...data.artistSongs[currentArtist]] : [];

    // Sort songs
    if (currentSort === 'daily') {
      rawSongs.sort((a, b) => b.daily - a.daily);
    } else {
      rawSongs.sort((a, b) => b.total - a.total);
    }

    if (rawSongs.length === 0) {
      songsListEl.innerHTML = `<div style="text-align: center; padding: 2.5rem; color: var(--text-muted);">No songs tracked for ${profile.name} yet.</div>`;
      return;
    }

    rawSongs.forEach((song, idx) => {
      const rankFormatted = String(idx + 1).padStart(2, '0');
      const row = document.createElement('div');
      row.className = 'leaderboard-row';

      const songPlayUrl = (song.spotify && song.spotify.includes('/track/'))
        ? song.spotify
        : `https://open.spotify.com/search/${encodeURIComponent(profile.name + ' ' + song.title)}`;

      row.innerHTML = `
        <div class="rank-badge">${rankFormatted}</div>
        <div class="track-meta">
          <a href="${songPlayUrl}" target="_blank" rel="noopener" class="track-name">${song.title}</a>
          <span class="track-total-sub">${song.album || 'Single'} · ${formatNum(song.total)} total streams</span>
        </div>
        <div class="track-daily-col">
          <span class="daily-streams-bold">+${formatNum(song.daily)}</span>
        </div>
        <a href="${songPlayUrl}" target="_blank" rel="noopener" class="track-play-btn" title="Play ${song.title} on Spotify">
          <i class="fa-solid fa-play"></i>
        </a>
      `;

      songsListEl.appendChild(row);
    });
  }

  // Member Chip Click Events
  memberChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const selected = chip.getAttribute('data-artist');
      updateArtistView(selected);
    });
  });

  // Sort Buttons
  if (sortDailyBtn && sortTotalBtn) {
    sortDailyBtn.addEventListener('click', () => {
      currentSort = 'daily';
      sortDailyBtn.classList.add('active');
      sortTotalBtn.classList.remove('active');
      renderSongLeaderboard();
    });

    sortTotalBtn.addEventListener('click', () => {
      currentSort = 'total';
      sortTotalBtn.classList.add('active');
      sortDailyBtn.classList.remove('active');
      renderSongLeaderboard();
    });
  }

  // Initialize
  updateArtistView(currentArtist);
});
