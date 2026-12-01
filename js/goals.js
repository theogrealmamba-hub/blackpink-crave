// BLACKPINK CRAVE — Goals Page Script (goals.html)
// Pure Vanilla JavaScript

document.addEventListener('DOMContentLoaded', () => {
  const config = window.getSiteConfig ? window.getSiteConfig() : window.DEFAULT_CONFIG;
  if (!config) return;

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

  const container = document.getElementById('goals-container');
  const filterChips = document.querySelectorAll('.member-chip');

  function renderGoals(artistFilter = 'ALL') {
    if (!container) return;
    container.innerHTML = '';

    const list = config.goalsList || [];

    const filtered = artistFilter === 'ALL'
      ? list
      : list.filter(g => g.title.toUpperCase().includes(artistFilter.toUpperCase()));

    if (filtered.length === 0) {
      container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">No active goals found for this filter.</div>`;
      return;
    }

    filtered.forEach(goal => {
      const curr = Number(goal.current) || 0;
      const tgt = Number(goal.target) || 1;
      const pct = Math.min(100, (curr / tgt) * 100).toFixed(1);
      const remaining = Math.max(0, tgt - curr);

      const card = document.createElement('div');
      card.className = 'goal-widget';
      card.style.marginTop = '0';

      card.innerHTML = `
        <div class="goal-header">
          <div class="goal-title">
            <i class="fa-solid fa-bullseye" style="color: #4ade80;"></i>
            <span>${goal.title}</span>
          </div>
          <span class="goal-percentage" style="color: #ffffff; font-size: 1.15rem;">${pct}%</span>
        </div>

        <div class="goal-progress-bar">
          <div class="goal-progress-fill" style="width: ${pct}%;"></div>
        </div>

        <div class="goal-stats">
          <div class="stat-col">
            <span class="stat-number" style="font-size: 0.95rem;">${curr.toLocaleString()}</span>
            <span class="stat-label">Current Streams / Views</span>
          </div>
          <div class="stat-col align-right">
            <span class="stat-number" style="font-size: 0.95rem;">${tgt.toLocaleString()}</span>
            <span class="stat-label">${remaining > 0 ? remaining.toLocaleString() + ' remaining' : 'Goal Achieved! 🎉'}</span>
          </div>
        </div>
      `;

      container.appendChild(card);
    });
  }

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderGoals(chip.getAttribute('data-artist'));
    });
  });

  renderGoals('ALL');
});
