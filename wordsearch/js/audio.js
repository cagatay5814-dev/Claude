'use strict';

class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this._ready = false;
  }

  init() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this._ready = true;
      }
    } catch (_) {
      this._ready = false;
    }
  }

  setEnabled(val) { this.enabled = val; }

  _resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  _tone(freq, duration, type = 'sine', volume = 0.25, delay = 0) {
    if (!this.enabled || !this._ready || !this.ctx) return;
    this._resume();

    const now = this.ctx.currentTime + delay;
    const osc  = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playClick() {
    this._tone(600, 0.06, 'square', 0.12);
  }

  playSelect() {
    this._tone(880, 0.05, 'sine', 0.1);
  }

  playError() {
    this._tone(180, 0.25, 'sawtooth', 0.18);
    this._tone(160, 0.25, 'sawtooth', 0.18, 0.1);
  }

  playWordFound() {
    // Ascending arpeggio
    [[523, 0], [659, 0.08], [784, 0.16], [1047, 0.24]].forEach(([f, d]) => {
      this._tone(f, 0.18, 'sine', 0.22, d);
    });
  }

  playHint() {
    this._tone(440, 0.1, 'sine', 0.15);
    this._tone(550, 0.1, 'sine', 0.15, 0.12);
  }

  playTimerWarning() {
    this._tone(880, 0.08, 'square', 0.15);
    this._tone(880, 0.08, 'square', 0.15, 0.2);
  }

  playTimerCritical() {
    this._tone(1100, 0.06, 'square', 0.2);
  }

  playWin() {
    const melody = [[523,0],[659,0.12],[784,0.24],[1047,0.36],[1319,0.52],[1047,0.68],[1319,0.84]];
    melody.forEach(([f, d]) => this._tone(f, 0.25, 'sine', 0.2, d));
  }

  playLose() {
    [[300, 0],[250,0.18],[200,0.36]].forEach(([f, d]) => {
      this._tone(f, 0.3, 'sawtooth', 0.2, d);
    });
  }
}
