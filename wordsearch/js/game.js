'use strict';

class WordSearchGame {
  constructor() {
    this.state      = 'idle'; // idle | playing | paused | won | lost
    this.themeData  = null;
    this.diffData   = null;
    this.grid       = [];
    this.placements = [];
    this.words      = [];
    this.foundWords = new Set();
    this.wordColors = {};
    this.score      = 0;
    this.hintsLeft  = 3;
    this.timeLeft   = 0;
    this.totalTime  = 0;
    this.startTime  = 0;
  }

  start(themeId, diffId) {
    const theme = WORD_THEMES[themeId];
    const diff  = DIFFICULTIES[diffId];
    if (!theme || !diff) throw new Error('Invalid theme/difficulty');

    this.themeData = theme;
    this.diffData  = diff;

    const settings = Storage.getSettings();

    // Pick words
    const pool    = this._shuffle([...theme.words]);
    this.words    = pool.slice(0, diff.wordCount).map(w => w.toLocaleUpperCase('tr-TR'));

    // Generate grid
    const engine = new WordSearchEngine(diff.gridSize, this.words, {
      diagonal: settings.diagonal !== false,
      reverse:  settings.reverse  !== false
    });
    const result    = engine.generate();
    this.grid       = result.grid;
    this.placements = result.placements;

    // Assign colors
    this.wordColors = {};
    this.words.forEach((w, i) => { this.wordColors[w] = HIGHLIGHT_COLORS[i % HIGHLIGHT_COLORS.length]; });

    // Reset state
    this.foundWords = new Set();
    this.score      = 0;
    this.hintsLeft  = 3;
    this.timeLeft   = diff.timeLimit;
    this.totalTime  = diff.timeLimit;
    this.startTime  = Date.now();
    this.state      = 'playing';

    return { grid: this.grid, words: this.words, placements: this.placements };
  }

  // Returns found word name or null
  checkSelection(cells) {
    if (cells.length < 2) return null;

    const forward = cells.map(([r, c]) => this.grid[r][c]).join('');
    const backward = forward.split('').reverse().join('');

    for (const w of this.words) {
      if (this.foundWords.has(w)) continue;
      if (forward === w || backward === w) {
        return this._markFound(w);
      }
    }
    return null;
  }

  _markFound(word) {
    this.foundWords.add(word);

    const baseScore   = word.length * 100;
    const timeRatio   = this.timeLeft / this.totalTime;
    const timeBonus   = Math.floor(timeRatio * 200);
    const wordScore   = Math.floor((baseScore + timeBonus) * this.diffData.scoreMultiplier);
    this.score       += wordScore;

    return { word, wordScore, totalScore: this.score };
  }

  useHint() {
    if (this.hintsLeft <= 0 || this.state !== 'playing') return null;
    const remaining = this.words.filter(w => !this.foundWords.has(w));
    if (!remaining.length) return null;

    const word = remaining[Math.floor(Math.random() * remaining.length)];
    const placement = this.placements.find(p => p.word === word);
    if (!placement) return null;

    this.hintsLeft--;
    return { word, placement, hintsLeft: this.hintsLeft };
  }

  // Call every second — returns event string or null
  tick() {
    if (this.state !== 'playing') return null;
    this.timeLeft--;

    if (this.timeLeft <= 0) {
      this.state = 'lost';
      return 'timeout';
    }
    if (this.timeLeft === 30) return 'warning';
    if (this.timeLeft <= 10) return 'critical';
    return 'tick';
  }

  checkWin() {
    if (this.foundWords.size >= this.words.length) {
      this.state = 'won';
      return true;
    }
    return false;
  }

  pause()  { if (this.state === 'playing') this.state = 'paused'; }
  resume() { if (this.state === 'paused')  this.state = 'playing'; }

  getElapsedSec() {
    return Math.floor((Date.now() - this.startTime) / 1000);
  }

  getStars() {
    const ratio = this.foundWords.size / this.words.length;
    const timeRatio = this.timeLeft / this.totalTime;
    if (ratio === 1 && timeRatio > 0.5) return 3;
    if (ratio === 1 && timeRatio > 0.2) return 2;
    if (ratio >= 0.5) return 1;
    return 0;
  }

  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}
