'use strict';

class UIController {
  constructor(game, audio, particles) {
    this.game      = game;
    this.audio     = audio;
    this.particles = particles;

    this.selectedTheme = 'doga';
    this.selectedDiff  = 'easy';

    // Drag state
    this.dragging   = false;
    this.startCell  = null;
    this.liveCells  = [];     // currently highlighted during drag
    this.cellEls    = [];     // [row][col] → DOM element

    // Persistent cell data
    this.foundCellData = {}; // "r,c" → colorObj

    this.timerInterval  = null;
    this.CIRC           = 2 * Math.PI * 45;

    this.settings = Storage.getSettings();
  }

  /* ───────── INIT ───────── */
  init() {
    this._buildThemeGrid();
    this._buildDiffGrid();
    this._bindMenuEvents();
    this._bindOverlayEvents();
    this._applySettings();
    this._updatePlayerStats();
  }

  /* ───────── SCREENS ───────── */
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

  /* ───────── MENU ───────── */
  _buildThemeGrid() {
    const grid = document.getElementById('theme-grid');
    grid.innerHTML = '';
    Object.values(WORD_THEMES).forEach(theme => {
      const el = document.createElement('div');
      el.className = 'theme-card' + (theme.id === this.selectedTheme ? ' active' : '');
      el.dataset.id = theme.id;
      el.innerHTML = `<span class="tc-icon">${theme.icon}</span>
                      <span class="tc-name">${theme.name}</span>
                      <span class="tc-count">${theme.words.length} kelime</span>`;
      el.style.setProperty('--tc-color', theme.primaryColor);
      el.style.setProperty('--tc-secondary', theme.secondaryColor);
      el.addEventListener('click', () => {
        this.selectedTheme = theme.id;
        document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
        el.classList.add('active');
        this.audio.playClick();
      });
      grid.appendChild(el);
    });
  }

  _buildDiffGrid() {
    const grid = document.getElementById('diff-grid');
    grid.innerHTML = '';
    Object.values(DIFFICULTIES).forEach(diff => {
      const el = document.createElement('div');
      el.className = 'diff-card' + (diff.id === this.selectedDiff ? ' active' : '');
      el.dataset.id = diff.id;
      const best = Storage.getBestScore(this.selectedTheme, diff.id);
      el.innerHTML = `
        <div class="dc-top">
          <span class="dc-icon">${diff.icon}</span>
          <span class="dc-name">${diff.name}</span>
        </div>
        <div class="dc-desc">${diff.description}</div>
        <div class="dc-meta">${diff.detail}</div>
        ${best > 0 ? `<div class="dc-best">En iyi: ${best.toLocaleString('tr-TR')}</div>` : ''}
      `;
      el.addEventListener('click', () => {
        this.selectedDiff = diff.id;
        document.querySelectorAll('.diff-card').forEach(c => c.classList.remove('active'));
        el.classList.add('active');
        this.audio.playClick();
        this._buildDiffGrid(); // refresh best scores per theme
      });
      grid.appendChild(el);
    });
  }

  _bindMenuEvents() {
    document.getElementById('btn-start').addEventListener('click', () => {
      this.audio.playClick();
      this.startGame();
    });

    document.getElementById('btn-leaderboard').addEventListener('click', () => {
      this.audio.playClick();
      this._showLeaderboard();
    });

    document.getElementById('btn-settings').addEventListener('click', () => {
      this.audio.playClick();
      this._showSettings();
    });
  }

  _bindOverlayEvents() {
    // Pause
    document.getElementById('btn-pause').addEventListener('click', () => {
      this.audio.playClick();
      this._pauseGame();
    });
    document.getElementById('btn-resume').addEventListener('click', () => {
      this.audio.playClick();
      this._resumeGame();
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.audio.playClick();
      this.hideOverlays();
      this.startGame();
    });
    document.getElementById('btn-menu-from-pause').addEventListener('click', () => {
      this.audio.playClick();
      this._goToMenu();
    });

    // Hint
    document.getElementById('btn-hint').addEventListener('click', () => {
      this.audio.playClick();
      this._useHint();
    });

    // Quit
    document.getElementById('btn-quit').addEventListener('click', () => {
      this.audio.playClick();
      this._goToMenu();
    });

    // Win screen
    document.getElementById('btn-play-again').addEventListener('click', () => {
      this.audio.playClick();
      this.hideOverlays();
      this.startGame();
    });
    document.getElementById('btn-next-theme').addEventListener('click', () => {
      this.audio.playClick();
      const themes = Object.keys(WORD_THEMES);
      const idx = themes.indexOf(this.selectedTheme);
      this.selectedTheme = themes[(idx + 1) % themes.length];
      this.hideOverlays();
      this.startGame();
    });
    document.getElementById('btn-menu-from-win').addEventListener('click', () => {
      this.audio.playClick();
      this._goToMenu();
    });

    // Lose screen
    document.getElementById('btn-retry').addEventListener('click', () => {
      this.audio.playClick();
      this.hideOverlays();
      this.startGame();
    });
    document.getElementById('btn-menu-from-lose').addEventListener('click', () => {
      this.audio.playClick();
      this._goToMenu();
    });

    // Leaderboard close
    document.getElementById('btn-close-lb').addEventListener('click', () => {
      this.audio.playClick();
      this.hideOverlays();
    });

    // Settings close
    document.getElementById('btn-close-settings').addEventListener('click', () => {
      this.audio.playClick();
      this._saveSettings();
      this.hideOverlays();
    });

    document.getElementById('btn-reset-data').addEventListener('click', () => {
      if (confirm('Tüm veriler silinsin mi?')) {
        Storage.clearAll();
        this.settings = Storage.getSettings();
        this._applySettings();
        alert('Tüm veriler silindi.');
      }
    });

    // Click outside overlay to close
    document.querySelectorAll('.overlay').forEach(o => {
      o.addEventListener('click', e => {
        if (e.target === o) { this.audio.playClick(); this.hideOverlays(); }
      });
    });
  }

  /* ───────── START GAME ───────── */
  startGame() {
    this._stopTimer();
    this.particles.clear();

    try {
      this.game.start(this.selectedTheme, this.selectedDiff);
    } catch (err) {
      console.error(err);
      return;
    }

    this.foundCellData = {};
    this.cellEls = [];

    this._renderGrid();
    this._renderWordList();
    this._updateHUD();
    this._startTimer();

    // Apply theme color to game screen
    const theme = WORD_THEMES[this.selectedTheme];
    document.documentElement.style.setProperty('--theme-primary', theme.primaryColor);
    document.documentElement.style.setProperty('--theme-secondary', theme.secondaryColor);
    document.documentElement.style.setProperty('--theme-accent', theme.accentColor);
    document.getElementById('game-bg').style.background = theme.bgGradient;

    document.getElementById('theme-badge').textContent = theme.icon + ' ' + theme.name;

    this.showScreen('game');
  }

  /* ───────── GRID ───────── */
  _renderGrid() {
    const grid = this.game.grid;
    const size = grid.length;
    const el   = document.getElementById('word-grid');
    el.innerHTML = '';
    el.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    // Dynamic cell size
    const maxPx = Math.min(window.innerWidth * 0.96, window.innerHeight * 0.62, 640);
    const cellPx = Math.max(14, Math.floor(maxPx / size));
    el.style.setProperty('--cell-size', cellPx + 'px');

    this.cellEls = Array.from({ length: size }, () => Array(size).fill(null));

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        cell.textContent = grid[r][c];
        cell.dataset.r = r;
        cell.dataset.c = c;
        this.cellEls[r][c] = cell;
        el.appendChild(cell);
      }
    }

    this._bindGridEvents(el);
  }

  _bindGridEvents(el) {
    // ── Mouse ──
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

    el.addEventListener('mouseup', () => {
      if (this.dragging) this._dragEnd();
    });

    el.addEventListener('mouseleave', () => {
      if (this.dragging) this._dragEnd();
    });

    // ── Touch ──
    el.addEventListener('touchstart', e => {
      const cell = e.target.closest('.grid-cell');
      if (!cell) return;
      e.preventDefault();
      this._dragStart(+cell.dataset.r, +cell.dataset.c);
    }, { passive: false });

    el.addEventListener('touchmove', e => {
      e.preventDefault();
      if (!this.dragging) return;
      const t = e.touches[0];
      const el2 = document.elementFromPoint(t.clientX, t.clientY)?.closest('.grid-cell');
      if (el2) this._dragMove(+el2.dataset.r, +el2.dataset.c);
    }, { passive: false });

    el.addEventListener('touchend', () => {
      if (this.dragging) this._dragEnd();
    });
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
    const cells = WordSearchEngine.getSelectionCells(
      this.startCell[0], this.startCell[1], r, c
    );
    const size = this.game.grid.length;
    const valid = cells.filter(([rr, cc]) => rr >= 0 && rr < size && cc >= 0 && cc < size);
    this.liveCells = valid;
    this._renderLive();
  }

  _dragEnd() {
    if (!this.dragging) return;
    this.dragging = false;

    const result = this.game.checkSelection(this.liveCells);

    if (result) {
      const { word, wordScore } = result;
      const color = this.game.wordColors[word];

      // Persist found cells
      this.liveCells.forEach(([r, c]) => { this.foundCellData[`${r},${c}`] = color; });

      this._applyFoundCells(color);
      this._markWordFound(word, color, wordScore);
      this._renderWordList();
      this._updateHUD();

      // Particle burst at center of selection
      const midCell = this.liveCells[Math.floor(this.liveCells.length / 2)];
      if (midCell) {
        const el = this.cellEls[midCell[0]]?.[midCell[1]];
        if (el) {
          const rect = el.getBoundingClientRect();
          this.particles.wordFound(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
      }

      this.audio.playWordFound();
      if (this.settings.vibration && navigator.vibrate) navigator.vibrate([30, 20, 30]);

      if (this.game.checkWin()) {
        setTimeout(() => this._showWin(), 600);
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
        const el = this.cellEls[r]?.[c];
        if (!el) continue;
        const key = `${r},${c}`;
        if (this.foundCellData[key]) {
          const col = this.foundCellData[key];
          el.style.background   = col.bg;
          el.style.borderColor  = col.border;
          el.style.color        = col.text;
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
      setTimeout(() => el.classList.remove('shaking'), 400);
    });
  }

  /* ───────── WORD LIST ───────── */
  _renderWordList() {
    const list = document.getElementById('word-list');
    list.innerHTML = '';
    this.game.words.forEach(word => {
      const found = this.game.foundWords.has(word);
      const color = this.game.wordColors[word];
      const li = document.createElement('div');
      li.className = 'word-item' + (found ? ' found' : '');
      if (found) {
        li.style.background  = color.bg;
        li.style.borderColor = color.border;
        li.style.color       = color.text;
      }
      li.innerHTML = found
        ? `<span class="wi-check">✓</span><span class="wi-text">${word}</span>`
        : `<span class="wi-dot">◉</span><span class="wi-text">${word}</span>`;
      list.appendChild(li);
    });

    const found = this.game.foundWords.size;
    const total = this.game.words.length;
    document.getElementById('progress-text').textContent = `${found} / ${total} kelime`;

    const bar = document.getElementById('progress-bar-fill');
    if (bar) bar.style.width = (found / total * 100) + '%';
  }

  _markWordFound(word, color, score) {
    // flash score popup
    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.textContent = '+' + score.toLocaleString('tr-TR');
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 1200);
  }

  /* ───────── HUD ───────── */
  _updateHUD() {
    document.getElementById('score-display').textContent = this.game.score.toLocaleString('tr-TR');
    document.getElementById('hint-display').textContent  = this.game.hintsLeft;
  }

  /* ───────── TIMER ───────── */
  _startTimer() {
    this._stopTimer();
    this._renderTimer();
    this.timerInterval = setInterval(() => {
      if (this.game.state !== 'playing') return;
      const ev = this.game.tick();
      this._renderTimer();
      this._updateHUD();

      if (ev === 'warning')  { this.audio.playTimerWarning(); this._flashTimer(); }
      if (ev === 'critical') { this.audio.playTimerCritical(); }
      if (ev === 'timeout')  { this._stopTimer(); this._showLose(); }
    }, 1000);
  }

  _stopTimer() {
    if (this.timerInterval) { clearInterval(this.timerInterval); this.timerInterval = null; }
  }

  _renderTimer() {
    const t = this.game.timeLeft;
    const m = Math.floor(t / 60).toString().padStart(2, '0');
    const s = (t % 60).toString().padStart(2, '0');
    document.getElementById('timer-display').textContent = `${m}:${s}`;

    // SVG circle progress
    const circle = document.getElementById('timer-circle');
    if (circle) {
      const ratio    = t / this.game.totalTime;
      const offset   = this.CIRC * (1 - ratio);
      circle.style.strokeDashoffset = offset;

      const hue = Math.round(ratio * 120); // 120=green, 0=red
      circle.style.stroke = `hsl(${hue}, 85%, 55%)`;
    }

    const timerEl = document.getElementById('timer-display');
    timerEl.classList.toggle('timer-warning',  t <= 30);
    timerEl.classList.toggle('timer-critical', t <= 10);
  }

  _flashTimer() {
    const el = document.getElementById('timer-container');
    el?.classList.add('flash');
    setTimeout(() => el?.classList.remove('flash'), 800);
  }

  /* ───────── HINT ───────── */
  _useHint() {
    const result = this.game.useHint();
    if (!result) return;

    const { word, placement, hintsLeft } = result;
    const el = this.cellEls[placement.row]?.[placement.col];
    if (el) {
      el.classList.add('hint-cell');
      setTimeout(() => el.classList.remove('hint-cell'), 2500);
      const rect = el.getBoundingClientRect();
      this.particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
    }

    this.audio.playHint();
    document.getElementById('hint-display').textContent = hintsLeft;
    if (this.settings.vibration && navigator.vibrate) navigator.vibrate(20);
  }

  /* ───────── PAUSE / RESUME ───────── */
  _pauseGame() {
    if (this.game.state !== 'playing') return;
    this.game.pause();
    this._stopTimer();

    const el = document.getElementById('pause-stats');
    el.innerHTML = `
      <div class="stat-row"><span>Puan</span><strong>${this.game.score.toLocaleString('tr-TR')}</strong></div>
      <div class="stat-row"><span>Bulunan</span><strong>${this.game.foundWords.size} / ${this.game.words.length}</strong></div>
      <div class="stat-row"><span>Kalan Süre</span><strong>${this._formatTime(this.game.timeLeft)}</strong></div>
    `;
    this.showOverlay('pause');
  }

  _resumeGame() {
    this.game.resume();
    this._startTimer();
    this.hideOverlays();
  }

  /* ───────── WIN / LOSE ───────── */
  _showWin() {
    this._stopTimer();
    this.particles.celebrate();
    this.audio.playWin();

    const stars  = this.game.getStars();
    const elapsed = this.game.getElapsedSec();
    const stats  = Storage.updateStats({
      won: true,
      wordsFound: this.game.foundWords.size,
      score: this.game.score,
      timeSec: elapsed
    });
    const rank = Storage.addHighScore(this.selectedTheme, this.selectedDiff, {
      score: this.game.score,
      words: this.game.foundWords.size,
      timeLeft: this.game.timeLeft
    });

    document.getElementById('win-stats').innerHTML = `
      <div class="stat-row"><span>Puan</span><strong>${this.game.score.toLocaleString('tr-TR')}</strong></div>
      <div class="stat-row"><span>Süre</span><strong>${this._formatTime(elapsed)}</strong></div>
      <div class="stat-row"><span>Kelimeler</span><strong>${this.game.foundWords.size} / ${this.game.words.length}</strong></div>
      <div class="stat-row rank-row"><span>Sıralama</span><strong>#${rank} 🏆</strong></div>
    `;

    const starsEl = document.getElementById('stars-container');
    starsEl.innerHTML = [1,2,3].map(n =>
      `<span class="star ${n <= stars ? 'lit' : ''}">${n <= stars ? '★' : '☆'}</span>`
    ).join('');

    this.showOverlay('win');
    if (this.settings.vibration && navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);
  }

  _showLose() {
    this.audio.playLose();
    const elapsed = this.game.getElapsedSec();
    Storage.updateStats({ won: false, wordsFound: this.game.foundWords.size, score: this.game.score, timeSec: elapsed });

    const remaining = this.game.words.length - this.game.foundWords.size;
    document.getElementById('lose-text').textContent =
      `${remaining} kelime daha bulmak için ${this._formatTime(this.game.totalTime - this.game.timeLeft)} harcadınız.`;

    document.getElementById('lose-stats').innerHTML = `
      <div class="stat-row"><span>Puan</span><strong>${this.game.score.toLocaleString('tr-TR')}</strong></div>
      <div class="stat-row"><span>Bulunan</span><strong>${this.game.foundWords.size} / ${this.game.words.length}</strong></div>
    `;

    this.showOverlay('lose');
  }

  /* ───────── LEADERBOARD ───────── */
  _showLeaderboard() {
    const all   = Storage.getHighScores();
    const tabs  = document.getElementById('lb-tabs');
    const list  = document.getElementById('lb-list');

    const themes = Object.values(WORD_THEMES);
    let activeTheme = this.selectedTheme;

    const render = (themeId) => {
      list.innerHTML = '';
      const diffs = Object.values(DIFFICULTIES);
      diffs.forEach(diff => {
        const key    = `${themeId}_${diff.id}`;
        const scores = all[key] || [];
        if (!scores.length) return;

        const section = document.createElement('div');
        section.className = 'lb-section';
        section.innerHTML = `<div class="lb-section-title">${diff.icon} ${diff.name}</div>`;
        scores.slice(0, 5).forEach((s, i) => {
          const row = document.createElement('div');
          row.className = 'lb-row' + (i === 0 ? ' lb-top' : '');
          row.innerHTML = `
            <span class="lb-rank">${['🥇','🥈','🥉','4','5'][i]}</span>
            <span class="lb-score">${s.score.toLocaleString('tr-TR')}</span>
            <span class="lb-words">${s.words}/${diff.wordCount} kelime</span>
            <span class="lb-date">${new Date(s.date).toLocaleDateString('tr-TR')}</span>
          `;
          section.appendChild(row);
        });
        list.appendChild(section);
      });

      if (!list.children.length) {
        list.innerHTML = '<div class="lb-empty">Henüz skor yok. Oynamaya başlayın! 🎮</div>';
      }
    };

    tabs.innerHTML = '';
    themes.forEach(theme => {
      const btn = document.createElement('button');
      btn.className = 'lb-tab' + (theme.id === activeTheme ? ' active' : '');
      btn.textContent = theme.icon + ' ' + theme.name;
      btn.addEventListener('click', () => {
        activeTheme = theme.id;
        document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        render(theme.id);
      });
      tabs.appendChild(btn);
    });

    render(activeTheme);
    this.showOverlay('leaderboard');
  }

  /* ───────── SETTINGS ───────── */
  _showSettings() {
    const s = this.settings;
    document.getElementById('setting-sound').checked     = s.sound;
    document.getElementById('setting-vibration').checked = s.vibration;
    document.getElementById('setting-darkmode').checked  = s.darkMode;
    document.getElementById('setting-diagonal').checked  = s.diagonal;
    document.getElementById('setting-reverse').checked   = s.reverse;
    this.showOverlay('settings');
  }

  _saveSettings() {
    this.settings = {
      sound:     document.getElementById('setting-sound').checked,
      vibration: document.getElementById('setting-vibration').checked,
      darkMode:  document.getElementById('setting-darkmode').checked,
      diagonal:  document.getElementById('setting-diagonal').checked,
      reverse:   document.getElementById('setting-reverse').checked
    };
    Storage.saveSettings(this.settings);
    this._applySettings();
  }

  _applySettings() {
    this.audio.setEnabled(this.settings.sound);
    document.body.classList.toggle('light-mode', !this.settings.darkMode);
  }

  /* ───────── MENU ───────── */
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
      <div class="ps-item"><span class="ps-num">${stats.gamesWon}</span><span class="ps-label">Galibiyet</span></div>
      <div class="ps-item"><span class="ps-num">${stats.totalWords}</span><span class="ps-label">Kelime</span></div>
      <div class="ps-item"><span class="ps-num">${stats.bestScore.toLocaleString('tr-TR')}</span><span class="ps-label">En İyi</span></div>
    `;
  }

  /* ───────── HELPERS ───────── */
  _formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }
}
