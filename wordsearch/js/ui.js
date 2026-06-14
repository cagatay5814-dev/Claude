'use strict';

class UIController {
  constructor(game, audio, particles) {
    this.game      = game;
    this.audio     = audio;
    this.particles = particles;

    this.selectedTheme = 'nature';
    this.selectedDiff  = 'easy';

    this.dragging   = false;
    this.startCell  = null;
    this.liveCells  = [];
    this.cellEls    = [];
    this.foundCellData = {};

    this.timerInterval = null;
    this.CIRC = 2 * Math.PI * 45; // ≈ 282.74

    this.settings = Storage.getSettings();
  }

  /* ─── INIT ─── */
  init() {
    this._applyColorTheme(this.settings.colorTheme || 'dark');
    this._buildThemeGrid();
    this._buildDiffGrid();
    this._bindMenuEvents();
    this._bindOverlayEvents();
    this._updatePlayerStats();
  }

  /* ─── SCREENS ─── */
  showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + id)?.classList.add('active');
  }

  showOverlay(id) {
    document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
    document.getElementById('screen-' + id)?.classList.remove('hidden');
  }

  hideOverlays() {
    document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
  }

  /* ─── COLOR THEME ─── */
  _applyColorTheme(id) {
    const ct = COLOR_THEMES[id] || COLOR_THEMES.dark;
    // Remove all ct-* classes
    document.body.classList.forEach(cls => { if (cls.startsWith('ct-')) document.body.classList.remove(cls); });
    if (ct.bodyClass) document.body.classList.add(ct.bodyClass);
    this.settings.colorTheme = id;

    // Update swatch active state
    document.querySelectorAll('.ctheme-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.ct === id);
    });
  }

  /* ─── MENU ─── */
  _buildThemeGrid() {
    const grid = document.getElementById('theme-grid');
    grid.innerHTML = '';
    Object.values(WORD_THEMES).forEach(theme => {
      const el = document.createElement('div');
      el.className = 'theme-card' + (theme.id === this.selectedTheme ? ' active' : '');
      el.dataset.id = theme.id;
      el.style.setProperty('--tc-color', theme.primaryColor);
      el.style.setProperty('--tc-secondary', theme.secondaryColor);
      el.innerHTML = `<span class="tc-icon">${theme.icon}</span>
                      <span class="tc-name">${theme.name}</span>
                      <span class="tc-desc">${theme.description}</span>`;
      el.addEventListener('click', () => {
        this.selectedTheme = theme.id;
        document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
        el.classList.add('active');
        this.audio.playClick();
        this._buildDiffGrid(); // refresh best scores
      });
      grid.appendChild(el);
    });
  }

  _buildDiffGrid() {
    const grid = document.getElementById('diff-grid');
    grid.innerHTML = '';
    Object.values(DIFFICULTIES).forEach(diff => {
      const best = Storage.getBestScore(this.selectedTheme, diff.id);
      const el   = document.createElement('div');
      el.className = 'diff-card' + (diff.id === this.selectedDiff ? ' active' : '');
      el.innerHTML = `
        <div class="dc-top"><span class="dc-icon">${diff.icon}</span><span class="dc-name">${diff.name}</span></div>
        <div class="dc-desc">${diff.description}</div>
        <div class="dc-meta">${diff.detail}</div>
        ${best > 0 ? `<div class="dc-best">Best: ${best.toLocaleString()}</div>` : ''}`;
      el.addEventListener('click', () => {
        this.selectedDiff = diff.id;
        document.querySelectorAll('.diff-card').forEach(c => c.classList.remove('active'));
        el.classList.add('active');
        this.audio.playClick();
        this._buildDiffGrid();
      });
      grid.appendChild(el);
    });
  }

  _bindMenuEvents() {
    document.getElementById('btn-start').addEventListener('click', () => {
      this.audio.playClick(); this.startGame();
    });
    document.getElementById('btn-leaderboard').addEventListener('click', () => {
      this.audio.playClick(); this._showLeaderboard();
    });
    document.getElementById('btn-settings').addEventListener('click', () => {
      this.audio.playClick(); this._showSettings();
    });

    // Color theme swatches in menu
    document.querySelectorAll('.ctheme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this._applyColorTheme(btn.dataset.ct);
        Storage.saveSettings(this.settings);
        this.audio.playClick();
      });
    });
  }

  _bindOverlayEvents() {
    // Pause overlay
    document.getElementById('btn-pause').addEventListener('click', () => {
      this.audio.playClick(); this._pauseGame();
    });
    document.getElementById('btn-resume').addEventListener('click', () => {
      this.audio.playClick(); this._resumeGame();
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.audio.playClick(); this.hideOverlays(); this.startGame();
    });
    document.getElementById('btn-menu-from-pause').addEventListener('click', () => {
      this.audio.playClick(); this._goToMenu();
    });

    // Hint
    document.getElementById('btn-hint').addEventListener('click', () => {
      this.audio.playClick(); this._useHint();
    });

    // Quit
    document.getElementById('btn-quit').addEventListener('click', () => {
      this.audio.playClick(); this._goToMenu();
    });

    // Win screen
    document.getElementById('btn-play-again').addEventListener('click', () => {
      this.audio.playClick(); this.hideOverlays(); this.startGame();
    });
    document.getElementById('btn-next-theme').addEventListener('click', () => {
      this.audio.playClick();
      const keys = Object.keys(WORD_THEMES);
      const idx  = keys.indexOf(this.selectedTheme);
      this.selectedTheme = keys[(idx + 1) % keys.length];
      this.hideOverlays(); this.startGame();
    });
    document.getElementById('btn-menu-from-win').addEventListener('click', () => {
      this.audio.playClick(); this._goToMenu();
    });

    // Lose screen
    document.getElementById('btn-retry').addEventListener('click', () => {
      this.audio.playClick(); this.hideOverlays(); this.startGame();
    });
    document.getElementById('btn-menu-from-lose').addEventListener('click', () => {
      this.audio.playClick(); this._goToMenu();
    });

    // Leaderboard / Settings close
    document.getElementById('btn-close-lb').addEventListener('click', () => {
      this.audio.playClick(); this.hideOverlays();
    });
    document.getElementById('btn-close-settings').addEventListener('click', () => {
      this.audio.playClick(); this._saveSettings(); this.hideOverlays();
    });

    // Reset data
    document.getElementById('btn-reset-data').addEventListener('click', () => {
      if (confirm('Delete all scores and statistics?')) {
        Storage.clearAll(); this.settings = Storage.getSettings();
        this._applyColorTheme(this.settings.colorTheme);
        alert('All data cleared.');
      }
    });

    // Click backdrop to close
    document.querySelectorAll('.overlay').forEach(o => {
      o.addEventListener('click', e => {
        if (e.target === o) { this.audio.playClick(); this.hideOverlays(); }
      });
    });

    // Settings color swatches (inside settings panel)
    document.querySelectorAll('.ctheme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this._applyColorTheme(btn.dataset.ct);
        Storage.saveSettings(this.settings);
        this.audio.playClick();
      });
    });
  }

  /* ─── START GAME ─── */
  startGame() {
    this._stopTimer();
    this.particles.clear();
    this.foundCellData = {};
    this.cellEls = [];

    try {
      this.game.start(this.selectedTheme, this.selectedDiff);
    } catch (err) {
      console.error('Game start error:', err);
      return;
    }

    const theme = WORD_THEMES[this.selectedTheme];
    document.documentElement.style.setProperty('--theme-primary',   theme.primaryColor);
    document.documentElement.style.setProperty('--theme-secondary', theme.secondaryColor);
    document.documentElement.style.setProperty('--theme-accent',    theme.accentColor);
    document.getElementById('game-bg').style.background = theme.bgGradient;
    document.getElementById('theme-badge').textContent = theme.icon + ' ' + theme.name;

    this._renderGrid();
    this._renderWordList();
    this._updateHUD();
    this._startTimer();

    this.showScreen('game');
  }

  /* ─── GRID ─── */
  _renderGrid() {
    const grid = this.game.grid;
    const size = grid.length;
    const el   = document.getElementById('word-grid');
    el.innerHTML = '';
    el.style.gridTemplateColumns = `repeat(${size}, var(--cell-size))`;

    // Compute cell size to fill available container space
    const container = document.querySelector('.grid-container');
    const padPx     = 24;
    const availW    = (container?.clientWidth  || 400) - padPx;
    const availH    = (container?.clientHeight || 400) - padPx;
    const byW       = Math.floor(availW / size);
    const byH       = Math.floor(availH / size);
    const cellPx    = Math.max(14, Math.min(byW, byH, 40));
    el.style.setProperty('--cell-size', cellPx + 'px');

    this.cellEls = Array.from({ length: size }, () => Array(size).fill(null));

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = document.createElement('div');
        cell.className  = 'grid-cell';
        cell.textContent = grid[r][c];
        cell.dataset.r  = r;
        cell.dataset.c  = c;
        this.cellEls[r][c] = cell;
        el.appendChild(cell);
      }
    }

    this._bindGridEvents(el);
  }

  _bindGridEvents(el) {
    // Mouse
    el.addEventListener('mousedown', e => {
      const cell = e.target.closest('.grid-cell');
      if (!cell) return;
      e.preventDefault();
      this._dragStart(+cell.dataset.r, +cell.dataset.c);
    });
    el.addEventListener('mousemove', e => {
      if (!this.dragging) return;
      const cell = e.target.closest('.grid-cell');
      if (cell) this._dragMove(+cell.dataset.r, +cell.dataset.c);
    });
    el.addEventListener('mouseup',    () => { if (this.dragging) this._dragEnd(); });
    el.addEventListener('mouseleave', () => { if (this.dragging) this._dragEnd(); });

    // Touch
    el.addEventListener('touchstart', e => {
      const cell = e.target.closest('.grid-cell');
      if (!cell) return;
      e.preventDefault();
      this._dragStart(+cell.dataset.r, +cell.dataset.c);
    }, { passive: false });

    el.addEventListener('touchmove', e => {
      e.preventDefault();
      if (!this.dragging) return;
      const t   = e.touches[0];
      const hit = document.elementFromPoint(t.clientX, t.clientY)?.closest('.grid-cell');
      if (hit) this._dragMove(+hit.dataset.r, +hit.dataset.c);
    }, { passive: false });

    el.addEventListener('touchend',    () => { if (this.dragging) this._dragEnd(); });
    el.addEventListener('touchcancel', () => { if (this.dragging) this._dragEnd(); });
  }

  _dragStart(r, c) {
    if (this.game.state !== 'playing') return;
    this.dragging  = true;
    this.startCell = [r, c];
    this.liveCells = [[r, c]];
    this._renderLive();
    this.audio.playSelect();
  }

  _dragMove(r, c) {
    if (!this.dragging) return;
    const size  = this.game.grid.length;
    const cells = WordSearchEngine.getSelectionCells(
      this.startCell[0], this.startCell[1], r, c
    ).filter(([rr, cc]) => rr >= 0 && rr < size && cc >= 0 && cc < size);
    this.liveCells = cells;
    this._renderLive();
  }

  _dragEnd() {
    if (!this.dragging) return;
    this.dragging = false;

    const result = this.game.checkSelection(this.liveCells);

    if (result) {
      const { word, wordScore } = result;
      const color = this.game.wordColors[word];

      // Persist cells
      this.liveCells.forEach(([r, c]) => { this.foundCellData[`${r},${c}`] = color; });
      this._applyFoundCells(color);
      this._renderWordList();
      this._updateHUD();
      this.audio.playWordFound();
      if (this.settings.vibration && navigator.vibrate) navigator.vibrate([30, 20, 30]);

      // Particle burst at centre of selection
      const mid = this.liveCells[Math.floor(this.liveCells.length / 2)];
      if (mid) {
        const midEl = this.cellEls[mid[0]]?.[mid[1]];
        if (midEl) {
          const rect = midEl.getBoundingClientRect();
          this.particles.wordFound(rect.left + rect.width / 2, rect.top + rect.height / 2);
          this._showScorePopup('+' + wordScore.toLocaleString(), rect.left + rect.width / 2, rect.top);
        }
      }

      if (this.game.checkWin()) {
        setTimeout(() => this._showWin(), 650);
      }
    } else {
      if (this.liveCells.length > 1) {
        this._shakeSelection();
        this.audio.playError();
      }
    }

    this.liveCells = [];
    this._renderLive();
  }

  _renderLive() {
    const size = this.game.grid.length;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const el  = this.cellEls[r]?.[c];
        if (!el) continue;
        const key = `${r},${c}`;

        if (this.foundCellData[key]) {
          const col = this.foundCellData[key];
          el.style.background  = col.bg;
          el.style.borderColor = col.border;
          el.style.color       = col.text;
          el.classList.remove('live', 'shaking');
        } else if (this.liveCells.some(([rr, cc]) => rr === r && cc === c)) {
          el.style.background  = '';
          el.style.borderColor = '';
          el.style.color       = '';
          el.classList.add('live');
          el.classList.remove('shaking');
        } else {
          el.style.background  = '';
          el.style.borderColor = '';
          el.style.color       = '';
          el.classList.remove('live', 'shaking');
        }
      }
    }
  }

  _applyFoundCells(color) {
    this.liveCells.forEach(([r, c]) => {
      const el = this.cellEls[r]?.[c];
      if (!el) return;
      el.style.background  = color.bg;
      el.style.borderColor = color.border;
      el.style.color       = color.text;
      el.classList.remove('live');
      el.classList.add('found-flash');
      setTimeout(() => el.classList.remove('found-flash'), 600);
    });
  }

  _shakeSelection() {
    this.liveCells.forEach(([r, c]) => {
      const el = this.cellEls[r]?.[c];
      if (!el) return;
      el.classList.add('shaking');
      setTimeout(() => el.classList.remove('shaking'), 420);
    });
  }

  /* ─── WORD LIST ─── */
  _renderWordList() {
    const list  = document.getElementById('word-list');
    const found = this.game.foundWords.size;
    const total = this.game.words.length;

    list.innerHTML = '';
    this.game.words.forEach(word => {
      const isFound = this.game.foundWords.has(word);
      const color   = this.game.wordColors[word];
      const li = document.createElement('div');
      li.className = 'word-item' + (isFound ? ' found' : '');
      if (isFound) {
        li.style.background  = color.bg;
        li.style.borderColor = color.border;
        li.style.color       = color.text;
      }
      li.innerHTML = isFound
        ? `<span class="wi-icon">✓</span><span class="wi-text">${word}</span>`
        : `<span class="wi-icon wi-dot">◉</span><span class="wi-text">${word}</span>`;
      list.appendChild(li);
    });

    document.getElementById('progress-text').textContent = `${found} / ${total}`;
    const bar = document.getElementById('progress-bar-fill');
    if (bar) bar.style.width = (found / total * 100) + '%';
  }

  /* ─── HUD ─── */
  _updateHUD() {
    document.getElementById('score-display').textContent = this.game.score.toLocaleString();
    document.getElementById('hint-display').textContent  = this.game.hintsLeft;
  }

  /* ─── TIMER ─── */
  _startTimer() {
    this._stopTimer();
    this._renderTimer();
    this.timerInterval = setInterval(() => {
      if (this.game.state !== 'playing') return;
      const ev = this.game.tick();
      this._renderTimer();
      this._updateHUD();
      if (ev === 'warning')  { this.audio.playTimerWarning();  this._flashTimer(); }
      if (ev === 'critical') { this.audio.playTimerCritical(); }
      if (ev === 'timeout')  { this._stopTimer(); this._showLose(); }
    }, 1000);
  }

  _stopTimer() {
    if (this.timerInterval) { clearInterval(this.timerInterval); this.timerInterval = null; }
  }

  _renderTimer() {
    const t = this.game.timeLeft;
    const m = String(Math.floor(t / 60)).padStart(2, '0');
    const s = String(t % 60).padStart(2, '0');
    document.getElementById('timer-display').textContent = `${m}:${s}`;

    const circle = document.getElementById('timer-circle');
    if (circle) {
      const ratio  = t / Math.max(1, this.game.totalTime);
      circle.style.strokeDashoffset = this.CIRC * (1 - ratio);
      circle.style.stroke = `hsl(${Math.round(ratio * 120)},85%,55%)`;
    }

    const timerEl = document.getElementById('timer-display');
    timerEl.classList.toggle('timer-warning',  t <= 30 && t > 10);
    timerEl.classList.toggle('timer-critical', t <= 10);
  }

  _flashTimer() {
    const el = document.getElementById('timer-container');
    el?.classList.add('flash');
    setTimeout(() => el?.classList.remove('flash'), 800);
  }

  /* ─── HINT ─── */
  _useHint() {
    const result = this.game.useHint();
    if (!result) return;

    const el = this.cellEls[result.placement.row]?.[result.placement.col];
    if (el) {
      el.classList.add('hint-cell');
      setTimeout(() => el.classList.remove('hint-cell'), 2500);
      const rect = el.getBoundingClientRect();
      this.particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
    }
    this.audio.playHint();
    document.getElementById('hint-display').textContent = result.hintsLeft;
    if (this.settings.vibration && navigator.vibrate) navigator.vibrate(20);
  }

  /* ─── PAUSE / RESUME ─── */
  _pauseGame() {
    if (this.game.state !== 'playing') return;
    this.game.pause();
    this._stopTimer();
    document.getElementById('pause-stats').innerHTML = `
      <div class="stat-row"><span>Score</span><strong>${this.game.score.toLocaleString()}</strong></div>
      <div class="stat-row"><span>Found</span><strong>${this.game.foundWords.size} / ${this.game.words.length}</strong></div>
      <div class="stat-row"><span>Time Left</span><strong>${this._fmt(this.game.timeLeft)}</strong></div>`;
    this.showOverlay('pause');
  }

  _resumeGame() {
    this.game.resume();
    this._startTimer();
    this.hideOverlays();
  }

  /* ─── WIN / LOSE ─── */
  _showWin() {
    this._stopTimer();
    this.particles.celebrate();
    this.audio.playWin();

    const elapsed = this.game.getElapsedSec();
    const stars   = this.game.getStars();
    Storage.updateStats({ won: true, wordsFound: this.game.foundWords.size, score: this.game.score, timeSec: elapsed });
    const rank = Storage.addHighScore(this.selectedTheme, this.selectedDiff, {
      score: this.game.score, words: this.game.foundWords.size, timeLeft: this.game.timeLeft
    });

    document.getElementById('win-stats').innerHTML = `
      <div class="stat-row"><span>Score</span><strong>${this.game.score.toLocaleString()}</strong></div>
      <div class="stat-row"><span>Time</span><strong>${this._fmt(elapsed)}</strong></div>
      <div class="stat-row"><span>Words</span><strong>${this.game.foundWords.size} / ${this.game.words.length}</strong></div>
      <div class="stat-row rank-row"><span>Rank</span><strong>#${rank} 🏆</strong></div>`;

    document.getElementById('stars-container').innerHTML =
      [1,2,3].map(n => `<span class="star ${n <= stars ? 'lit' : ''}">${n <= stars ? '★' : '☆'}</span>`).join('');

    this.showOverlay('win');
    if (this.settings.vibration && navigator.vibrate) navigator.vibrate([100,50,100,50,200]);
  }

  _showLose() {
    this.audio.playLose();
    const elapsed   = this.game.getElapsedSec();
    const remaining = this.game.words.length - this.game.foundWords.size;
    Storage.updateStats({ won: false, wordsFound: this.game.foundWords.size, score: this.game.score, timeSec: elapsed });

    document.getElementById('lose-text').textContent =
      `${remaining} word${remaining !== 1 ? 's' : ''} left undiscovered. Better luck next time!`;
    document.getElementById('lose-stats').innerHTML = `
      <div class="stat-row"><span>Score</span><strong>${this.game.score.toLocaleString()}</strong></div>
      <div class="stat-row"><span>Found</span><strong>${this.game.foundWords.size} / ${this.game.words.length}</strong></div>`;
    this.showOverlay('lose');
  }

  /* ─── LEADERBOARD ─── */
  _showLeaderboard() {
    const all    = Storage.getHighScores();
    const tabs   = document.getElementById('lb-tabs');
    const list   = document.getElementById('lb-list');
    let active   = this.selectedTheme;

    const render = (themeId) => {
      list.innerHTML = '';
      Object.values(DIFFICULTIES).forEach(diff => {
        const key    = `${themeId}_${diff.id}`;
        const scores = all[key] || [];
        if (!scores.length) return;
        const section = document.createElement('div');
        section.className = 'lb-section';
        section.innerHTML = `<div class="lb-section-title">${diff.icon} ${diff.name}</div>`;
        scores.slice(0, 5).forEach((s, i) => {
          const row = document.createElement('div');
          row.className = 'lb-row' + (i === 0 ? ' lb-top' : '');
          row.innerHTML = `<span class="lb-rank">${['🥇','🥈','🥉','4th','5th'][i]}</span>
            <span class="lb-score">${s.score.toLocaleString()}</span>
            <span class="lb-words">${s.words}/${diff.wordCount} words</span>
            <span class="lb-date">${new Date(s.date).toLocaleDateString()}</span>`;
          section.appendChild(row);
        });
        list.appendChild(section);
      });
      if (!list.children.length) {
        list.innerHTML = '<div class="lb-empty">No scores yet — play a game! 🎮</div>';
      }
    };

    tabs.innerHTML = '';
    Object.values(WORD_THEMES).forEach(theme => {
      const btn = document.createElement('button');
      btn.className = 'lb-tab' + (theme.id === active ? ' active' : '');
      btn.textContent = theme.icon + ' ' + theme.name;
      btn.addEventListener('click', () => {
        active = theme.id;
        document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        render(theme.id);
      });
      tabs.appendChild(btn);
    });

    render(active);
    this.showOverlay('leaderboard');
  }

  /* ─── SETTINGS ─── */
  _showSettings() {
    const s = this.settings;
    document.getElementById('setting-sound').checked     = s.sound     !== false;
    document.getElementById('setting-vibration').checked = s.vibration !== false;
    document.getElementById('setting-diagonal').checked  = s.diagonal  !== false;
    document.getElementById('setting-reverse').checked   = s.reverse   !== false;
    document.querySelectorAll('.ctheme-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.ct === (s.colorTheme || 'dark'));
    });
    this.showOverlay('settings');
  }

  _saveSettings() {
    this.settings = {
      sound:      document.getElementById('setting-sound').checked,
      vibration:  document.getElementById('setting-vibration').checked,
      diagonal:   document.getElementById('setting-diagonal').checked,
      reverse:    document.getElementById('setting-reverse').checked,
      colorTheme: this.settings.colorTheme || 'dark'
    };
    Storage.saveSettings(this.settings);
    this.audio.setEnabled(this.settings.sound);
  }

  /* ─── MENU ─── */
  _goToMenu() {
    this._stopTimer();
    this.game.state = 'idle';
    this.particles.clear();
    this.hideOverlays();
    this._buildDiffGrid();
    this._updatePlayerStats();
    this.showScreen('menu');
  }

  _updatePlayerStats() {
    const stats = Storage.getStats();
    const el    = document.getElementById('player-stats');
    if (!el) return;
    el.innerHTML = `
      <div class="ps-item"><span class="ps-num">${stats.gamesWon}</span><span class="ps-label">Wins</span></div>
      <div class="ps-item"><span class="ps-num">${stats.totalWords}</span><span class="ps-label">Words</span></div>
      <div class="ps-item"><span class="ps-num">${stats.bestScore.toLocaleString()}</span><span class="ps-label">Best</span></div>`;
  }

  /* ─── HELPERS ─── */
  _fmt(sec) {
    return `${String(Math.floor(sec / 60)).padStart(2,'0')}:${String(sec % 60).padStart(2,'0')}`;
  }

  _showScorePopup(text, x, y) {
    const el = document.createElement('div');
    el.className   = 'score-popup';
    el.textContent = text;
    el.style.left  = x + 'px';
    el.style.top   = y + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }
}
