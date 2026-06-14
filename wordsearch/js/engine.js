'use strict';

class WordSearchEngine {
  constructor(size, words, options = {}) {
    this.size     = size;
    this.words    = words;
    this.diagonal = options.diagonal !== false;
    this.reverse  = options.reverse  !== false;
    this.grid     = [];
    this.placements = [];
  }

  generate() {
    this.grid = Array.from({ length: this.size }, () => Array(this.size).fill(''));
    this.placements = [];

    // Place longest words first for better packing
    const sorted = [...this.words].sort((a, b) => b.length - a.length);

    for (const word of sorted) {
      const placed = this._tryPlace(word, 100);
      if (!placed) {
        // Relax: allow longer attempts
        this._tryPlace(word, this.size * this.size);
      }
    }

    this._fillRandom();
    return { grid: this.grid, placements: this.placements };
  }

  _tryPlace(word, maxAttempts) {
    const dirs      = this._shuffledDirs();
    const positions = this._shuffledPositions();
    let   attempts  = 0;

    for (const [row, col] of positions) {
      for (const [dr, dc] of dirs) {
        if (attempts++ > maxAttempts) return false;
        if (this._canPlace(word, row, col, dr, dc)) {
          this._doPlace(word, row, col, dr, dc);
          return true;
        }
      }
    }
    return false;
  }

  _shuffledDirs() {
    const dirs = [[0, 1], [1, 0]];
    if (this.reverse)  dirs.push([0, -1], [-1, 0]);
    if (this.diagonal) {
      dirs.push([1, 1], [1, -1]);
      if (this.reverse) dirs.push([-1, 1], [-1, -1]);
    }
    return this._shuffle(dirs);
  }

  _canPlace(word, row, col, dr, dc) {
    for (let i = 0; i < word.length; i++) {
      const r = row + i * dr;
      const c = col + i * dc;
      if (r < 0 || r >= this.size || c < 0 || c >= this.size) return false;
      const cell = this.grid[r][c];
      if (cell !== '' && cell !== word[i]) return false;
    }
    return true;
  }

  _doPlace(word, row, col, dr, dc) {
    const cells = [];
    for (let i = 0; i < word.length; i++) {
      const r = row + i * dr;
      const c = col + i * dc;
      this.grid[r][c] = word[i];
      cells.push([r, c]);
    }
    this.placements.push({ word, row, col, dirRow: dr, dirCol: dc, cells });
  }

  _fillRandom() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] === '') {
          this.grid[r][c] = TR_ALPHABET[Math.floor(Math.random() * TR_ALPHABET.length)];
        }
      }
    }
  }

  _shuffledPositions() {
    const pos = [];
    for (let r = 0; r < this.size; r++)
      for (let c = 0; c < this.size; c++) pos.push([r, c]);
    return this._shuffle(pos);
  }

  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Snap drag from (r0,c0) toward (r1,c1) to nearest 8-direction ray
  static getSelectionCells(r0, c0, r1, c1) {
    if (r0 === r1 && c0 === c1) return [[r0, c0]];
    const dr = r1 - r0, dc = c1 - c0;
    const adr = Math.abs(dr), adc = Math.abs(dc);

    let dirR, dirC;
    if      (adc === 0)          { dirR = Math.sign(dr); dirC = 0; }
    else if (adr === 0)          { dirR = 0; dirC = Math.sign(dc); }
    else if (adr / adc > 1.75)  { dirR = Math.sign(dr); dirC = 0; }
    else if (adc / adr > 1.75)  { dirR = 0; dirC = Math.sign(dc); }
    else                         { dirR = Math.sign(dr); dirC = Math.sign(dc); }

    const steps = Math.max(adr, adc);
    const cells = [];
    for (let i = 0; i <= steps; i++) cells.push([r0 + i * dirR, c0 + i * dirC]);
    return cells;
  }
}
