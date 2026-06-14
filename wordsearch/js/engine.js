'use strict';

class WordSearchEngine {
  constructor(size, words, options = {}) {
    this.size = size;
    this.words = words;
    this.diagonal = options.diagonal !== false;
    this.reverse   = options.reverse  !== false;
    this.grid = [];
    this.placements = [];
  }

  generate() {
    this.grid = Array.from({ length: this.size }, () => Array(this.size).fill(''));
    this.placements = [];

    const sorted = [...this.words].sort((a, b) => b.length - a.length);

    for (const word of sorted) {
      if (!this.placeWord(word)) {
        // Try once more with a fresh attempt pool
        this.placeWord(word, true);
      }
    }

    this._fillRandom();

    return { grid: this.grid, placements: this.placements };
  }

  placeWord(word, allowOverlap = false) {
    const dirs = this._getDirections();
    const positions = this._shufflePositions();

    for (const [row, col] of positions) {
      for (const [dr, dc] of dirs) {
        if (this._canPlace(word, row, col, dr, dc, allowOverlap)) {
          this._doPlace(word, row, col, dr, dc);
          return true;
        }
      }
    }
    return false;
  }

  _getDirections() {
    let dirs = [];

    // Horizontal
    dirs.push([0, 1]);
    // Vertical
    dirs.push([1, 0]);

    if (this.reverse) {
      dirs.push([0, -1]);
      dirs.push([-1, 0]);
    }

    if (this.diagonal) {
      dirs.push([1, 1]);
      dirs.push([1, -1]);
      if (this.reverse) {
        dirs.push([-1, 1]);
        dirs.push([-1, -1]);
      }
    }

    return this._shuffle(dirs);
  }

  _canPlace(word, row, col, dr, dc, allowOverlap = false) {
    for (let i = 0; i < word.length; i++) {
      const r = row + i * dr;
      const c = col + i * dc;
      if (r < 0 || r >= this.size || c < 0 || c >= this.size) return false;
      const existing = this.grid[r][c];
      if (existing !== '' && existing !== word[i]) return false;
      // Avoid complete cell overwrite to prevent word conflicts
      if (!allowOverlap && existing !== '' && existing !== word[i]) return false;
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
    const chars = TR_ALPHABET;
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] === '') {
          this.grid[r][c] = chars[Math.floor(Math.random() * chars.length)];
        }
      }
    }
  }

  _shufflePositions() {
    const positions = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        positions.push([r, c]);
      }
    }
    return this._shuffle(positions);
  }

  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Compute selected cells for a drag from (r0,c0) toward (r1,c1), snapped to 8 directions
  static getSelectionCells(r0, c0, r1, c1) {
    if (r0 === r1 && c0 === c1) return [[r0, c0]];

    const dr = r1 - r0;
    const dc = c1 - c0;

    // Determine dominant direction
    let dirR, dirC;
    const adR = Math.abs(dr);
    const adC = Math.abs(dc);

    if (adC === 0) { dirR = Math.sign(dr); dirC = 0; }
    else if (adR === 0) { dirR = 0; dirC = Math.sign(dc); }
    else if (adR / adC > 2.0) { dirR = Math.sign(dr); dirC = 0; }
    else if (adC / adR > 2.0) { dirR = 0; dirC = Math.sign(dc); }
    else { dirR = Math.sign(dr); dirC = Math.sign(dc); }

    const steps = Math.max(adR, adC);
    const cells = [];
    for (let i = 0; i <= steps; i++) {
      cells.push([r0 + i * dirR, c0 + i * dirC]);
    }
    return cells;
  }
}
