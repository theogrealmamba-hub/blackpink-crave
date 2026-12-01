// BLACKPINK CRAVE — Admin Management Script
// Pure Vanilla JavaScript

document.addEventListener('DOMContentLoaded', () => {
  // Load Config
  let config = window.getSiteConfig ? window.getSiteConfig() : JSON.parse(JSON.stringify(window.DEFAULT_CONFIG));

  // Form Elements
  const heroTitle = document.getElementById('adm-hero-title');
  const heroDesc = document.getElementById('adm-hero-desc');
  const heroMedia = document.getElementById('adm-hero-media');
  const spotifyUrl = document.getElementById('adm-spotify-url');
  const youtubeUrl = document.getElementById('adm-youtube-url');

  const goalLabel = document.getElementById('adm-goal-label');
  const goalCurrent = document.getElementById('adm-goal-current');
  const goalTarget = document.getElementById('adm-goal-target');
  const goalPace = document.getElementById('adm-goal-pace');

  const totalStreams = document.getElementById('adm-total-streams');
  const dailyGain = document.getElementById('adm-daily-gain');
  const monthlyListeners = document.getElementById('adm-monthly-listeners');
  const globalPeak = document.getElementById('adm-global-peak');

  const goalsTableBody = document.getElementById('goals-table-body');
  const toast = document.getElementById('admin-toast');

  // Populate Form
  function populateForm() {
    if (heroTitle) heroTitle.value = config.hero.songTitle || 'GO';
    if (heroDesc) heroDesc.value = config.hero.description || '';
    if (heroMedia) heroMedia.value = config.hero.mediaImage || 'assets/go_mood.png';
    if (spotifyUrl) spotifyUrl.value = config.hero.spotifyUrl || '';
    if (youtubeUrl) youtubeUrl.value = config.hero.youtubeUrl || '';

    if (goalLabel) goalLabel.value = config.hero.goalLabel || 'Spotify Goal: 500 Million Streams';
    if (goalCurrent) goalCurrent.value = config.hero.goalCurrent || 285400000;
    if (goalTarget) goalTarget.value = config.hero.goalTarget || 500000000;
    if (goalPace) goalPace.value = config.hero.dailyPace || 4950000;

    if (totalStreams) totalStreams.value = config.charts.totalStreams || '6.12 B';
    if (dailyGain) dailyGain.value = config.charts.dailyGain || '+4.95 M';
    if (monthlyListeners) monthlyListeners.value = config.charts.monthlyListeners || '62.45 M';
    if (globalPeak) globalPeak.value = config.charts.globalPeak || '#1 Global';

    renderGoalsTable();
  }

  // Render Goals Table
  function renderGoalsTable() {
    if (!goalsTableBody) return;
    goalsTableBody.innerHTML = '';

    if (!config.goalsList || config.goalsList.length === 0) {
      goalsTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No custom goals added yet.</td></tr>`;
      return;
    }

    config.goalsList.forEach((goal, idx) => {
      const pct = goal.target > 0 ? ((goal.current / goal.target) * 100).toFixed(1) : 0;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${goal.title}</strong></td>
        <td><span class="media-badge">${goal.platform || 'General'}</span></td>
        <td>${Number(goal.current).toLocaleString()} (${pct}%)</td>
        <td>${Number(goal.target).toLocaleString()}</td>
        <td>
          <button type="button" class="table-btn-delete" data-idx="${idx}">
            <i class="fa-solid fa-trash"></i> Delete
          </button>
        </td>
      `;
      goalsTableBody.appendChild(tr);
    });

    // Wire delete buttons
    goalsTableBody.querySelectorAll('.table-btn-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = Number(btn.getAttribute('data-idx'));
        config.goalsList.splice(idx, 1);
        renderGoalsTable();
      });
    });
  }

  // Add New Goal Handler
  const btnAddGoal = document.getElementById('btn-add-goal');
  if (btnAddGoal) {
    btnAddGoal.addEventListener('click', () => {
      const title = document.getElementById('new-goal-title').value.trim();
      const platform = document.getElementById('new-goal-platform').value;
      const current = Number(document.getElementById('new-goal-current').value) || 0;
      const target = Number(document.getElementById('new-goal-target').value) || 0;

      if (!title || target <= 0) {
        alert('Please enter a goal title and target count.');
        return;
      }

      config.goalsList.push({
        id: 'g_' + Date.now(),
        title,
        platform,
        current,
        target
      });

      // Clear inputs
      document.getElementById('new-goal-title').value = '';
      document.getElementById('new-goal-current').value = '';
      document.getElementById('new-goal-target').value = '';

      renderGoalsTable();
    });
  }

  // Save Config Function
  function saveCurrentConfig() {
    config.hero = {
      songTitle: heroTitle.value.trim() || 'GO',
      description: heroDesc.value.trim(),
      mediaImage: heroMedia.value,
      spotifyUrl: spotifyUrl.value.trim(),
      youtubeUrl: youtubeUrl.value.trim(),
      goalLabel: goalLabel.value.trim(),
      goalCurrent: Number(goalCurrent.value) || 0,
      goalTarget: Number(goalTarget.value) || 1,
      dailyPace: Number(goalPace.value) || 0
    };

    config.charts = {
      totalStreams: totalStreams.value.trim(),
      dailyGain: dailyGain.value.trim(),
      monthlyListeners: monthlyListeners.value.trim(),
      globalPeak: globalPeak.value.trim()
    };

    if (window.saveSiteConfig) {
      window.saveSiteConfig(config);
    } else {
      localStorage.setItem('bp_site_config', JSON.stringify(config));
    }

    showToast('Changes saved! Refresh or open the live site to see updates.');
  }

  function showToast(msg) {
    if (!toast) return;
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${msg}`;
    toast.style.display = 'block';
    setTimeout(() => {
      toast.style.display = 'none';
    }, 3000);
  }

  // Save Buttons
  const btnSaveTop = document.getElementById('btn-save-all');
  const btnSaveBottom = document.getElementById('btn-save-all-bottom');
  if (btnSaveTop) btnSaveTop.addEventListener('click', saveCurrentConfig);
  if (btnSaveBottom) btnSaveBottom.addEventListener('click', saveCurrentConfig);

  // Reset to Defaults
  const btnReset = document.getElementById('btn-reset-default');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Are you sure you want to restore original default data?')) {
        localStorage.removeItem('bp_site_config');
        config = JSON.parse(JSON.stringify(window.DEFAULT_CONFIG));
        populateForm();
        showToast('Restored default values!');
      }
    });
  }

  populateForm();
});
