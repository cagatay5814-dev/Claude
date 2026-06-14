'use strict';

class WordSearchGame {
  constructor() {
    this.state      = 'idle';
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
    if (!theme || !diff) throw new Error('Invalid theme or difficulty');

    this.themeData = theme;
    this.diffData  = diff;

    const settings = Storage.getSettings();

    // Select words — shuffled, then sliced to wordCount
    const pool = this._shuffle([...theme.words]);
    this.words = pool.slice(0, diff.wordCount).map(w => w.toUpperCase());

    // Generate grid
    const engine = new WordSearchEngine(diff.gridSize, this.words, {
      diagonal: settings.diagonal !== false,
      reverse:  settings.reverse  !== false
    });
    const result    = engine.generate();
    this.grid       = result.grid;
    this.placements = result.placements;

    // Assign highlight colours
    this.wordColors = {};
    this.words.forEach((w, i) => {
      this.wordColors[w] = HIGHLIGHT_COLORS[i % HIGHLIGHT_COLORS.length];
    });

    this.foundWords = new Set();
    this.score      = 0;
    this.hintsLeft  = 3;
    this.timeLeft   = diff.timeLimit;
    this.totalTime  = diff.timeLimit;
    this.startTime  = Date.now();
    this.state      = 'playing';

    return { grid: this.grid, words: this.words };
  }

  // Returns result object {word, wordScore, totalScore} or null
  checkSelection(cells) {
    if (cells.length < 2) return null;

    const forward  = cells.map(([r, c]) => this.grid[r][c]).join('');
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
    const baseScore  = word.length * 100;
    const timeBonus  = Math.floor((this.timeLeft / this.totalTime) * 200);
    const wordScore  = Math.floor((baseScore + timeBonus) * this.diffData.scoreMultiplier);
    this.score      += wordScore;
    return { word, wordScore, totalScore: this.score };
  }

  // Returns {word, placement, hintsLeft} or null
  useHint() {
    if (this.hintsLeft <= 0 || this.state !== 'playing') return null;
    const remaining = this.words.filter(w => !this.foundWords.has(w));
    if (!remaining.length) return null;

    const word      = remaining[Math.floor(Math.random() * remaining.length)];
    const placement = this.placements.find(p => p.word === word);
    if (!placement) return null;

    this.hintsLeft--;
    return { word, placement, hintsLeft: this.hintsLeft };
  }

  // Call every second. Returns 'timeout' | 'warning' | 'critical' | 'tick'
  tick() {
    if (this.state !== 'playing') return null;
    this.timeLeft = Math.max(0, this.timeLeft - 1);

    if (this.timeLeft <= 0)  { this.state = 'lost'; return 'timeout'; }
    if (this.timeLeft === 30) return 'warning';
    if (this.timeLeft <= 10)  return 'critical';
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

  getElapsedSec() { return Math.floor((Date.now() - this.startTime) / 1000); }

  getStars() {
    const allFound  = this.foundWords.size >= this.words.length;
    const timeRatio = this.timeLeft / this.totalTime;
    if (allFound && timeRatio > 0.5) return 3;
    if (allFound && timeRatio > 0.2) return 2;
    if (this.foundWords.size >= this.words.length * 0.5) return 1;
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
