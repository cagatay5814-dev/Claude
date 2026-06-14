'use strict';

const Storage = (() => {
  const KEYS = {
    SETTINGS:    'wq_settings',
    HIGHSCORES:  'wq_highscores',
    STATS:       'wq_stats'
  };

  function _get(key, def) {
    try { return JSON.parse(localStorage.getItem(key)) ?? def; }
    catch { return def; }
  }
  function _set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  return {
    getSettings() {
      return _get(KEYS.SETTINGS, {
        sound: true, vibration: true, darkMode: true,
        diagonal: true, reverse: true
      });
    },

    saveSettings(s) { _set(KEYS.SETTINGS, s); },

    getHighScores() { return _get(KEYS.HIGHSCORES, {}); },

    addHighScore(themeId, diffId, entry) {
      const all = this.getHighScores();
      const key = `${themeId}_${diffId}`;
      if (!all[key]) all[key] = [];
      all[key].push({ ...entry, date: Date.now() });
      all[key].sort((a, b) => b.score - a.score);
      all[key] = all[key].slice(0, 10);
      _set(KEYS.HIGHSCORES, all);
      return all[key].findIndex(e => e.date === entry.date || e.score === entry.score) + 1;
    },

    getBestScore(themeId, diffId) {
      const all = this.getHighScores();
      const key = `${themeId}_${diffId}`;
      return all[key]?.[0]?.score ?? 0;
    },

    getStats() {
      return _get(KEYS.STATS, {
        gamesPlayed: 0, gamesWon: 0, totalWords: 0,
        totalScore: 0, bestScore: 0, totalTimeSec: 0
      });
    },

    updateStats({ won, wordsFound, score, timeSec }) {
      const s = this.getStats();
      s.gamesPlayed++;
      if (won) s.gamesWon++;
      s.totalWords   += wordsFound;
      s.totalScore   += score;
      s.totalTimeSec += timeSec;
      if (score > s.bestScore) s.bestScore = score;
      _set(KEYS.STATS, s);
      return s;
    },

    clearAll() {
      Object.values(KEYS).forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });
    }
  };
})();
