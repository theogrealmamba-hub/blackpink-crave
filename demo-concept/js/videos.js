// BLACKPINK CRAVE — Videos Page Script (videos.html)
// Pure Vanilla JavaScript

document.addEventListener('DOMContentLoaded', () => {
  const data = window.BP_DATA;
  if (!data) return;

  // Mobile Menu Toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  if (mobileBtn && mainNav) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      const icon = mobileBtn.querySelector('i');
      if (icon) icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    });
  }

  const grid = document.getElementById('videos-grid');
  const filterChips = document.querySelectorAll('.member-chip');

  function formatViews(n) {
    if (!n) return '0';
    if (n >= 1000000000) return (n / 1000000000).toFixed(2) + ' B views';
    if (n >= 1000000) return (n / 1000000).toFixed(1) + ' M views';
    return Number(n).toLocaleString() + ' views';
  }

  function renderVideos(artistFilter = 'ALL') {
    if (!grid) return;
    grid.innerHTML = '';

    const list = artistFilter === 'ALL'
      ? data.videos
      : data.videos.filter(v => v.artist.toUpperCase() === artistFilter.toUpperCase());

    if (!list || list.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">No videos found for this filter.</div>`;
      return;
    }

    list.forEach(v => {
      const card = document.createElement('div');
      card.className = 'video-card';

      card.innerHTML = `
        <a href="https://www.youtube.com/watch?v=${v.youtubeId}" target="_blank" rel="noopener" class="video-thumb-link">
          <img src="${v.cover}" alt="${v.title}" loading="lazy">
          <div class="play-overlay"><i class="fa-solid fa-play"></i></div>
        </a>
        <div class="video-info">
          <span class="video-tag">${v.artist} · ${v.category}</span>
          <h3 class="video-title" style="font-size: 1.05rem;">${v.title}</h3>
          <p class="video-desc" style="color: var(--text-muted); font-size: 0.8rem; margin-top: 0.25rem;">
            ${formatViews(v.views)} · Released ${v.releaseDate}
          </p>
        </div>
      `;

      grid.appendChild(card);
    });
  }

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderVideos(chip.getAttribute('data-artist'));
    });
  });

  renderVideos('ALL');
});
