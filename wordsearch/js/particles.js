'use strict';

class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');
    this.particles = [];
    this.animId = null;
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  burst(x, y, count = 30) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const speed = Math.random() * 9 + 3;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        color: `hsl(${Math.random() * 360}, 85%, 60%)`,
        size: Math.random() * 9 + 4,
        life: 1,
        decay: 0.018 + Math.random() * 0.012,
        gravity: 0.25,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.18,
        shape: Math.random() < 0.5 ? 'rect' : 'circle'
      });
    }
    this._startLoop();
  }

  celebrate() {
    this._resize();
    const W = this.canvas.width;
    const H = this.canvas.height;

    // Burst from sides and top
    [[W * 0.15, H * 0.35], [W * 0.5, H * 0.15], [W * 0.85, H * 0.35]].forEach(([x, y], idx) => {
      setTimeout(() => this.burst(x, y, 50), idx * 180);
    });

    // Rain from top
    for (let i = 0; i < 100; i++) {
      setTimeout(() => {
        this.particles.push({
          x: Math.random() * W,
          y: -15,
          vx: (Math.random() - 0.5) * 3,
          vy: Math.random() * 4 + 2,
          color: `hsl(${Math.random() * 360}, 85%, 60%)`,
          size: Math.random() * 7 + 3,
          life: 1,
          decay: 0.004,
          gravity: 0.08,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.15,
          shape: Math.random() < 0.5 ? 'rect' : 'circle'
        });
      }, 300 + Math.random() * 2200);
    }
  }

  wordFound(x, y) {
    this.burst(x, y, 15);
  }

  _startLoop() {
    if (!this.animId) {
      this.animId = requestAnimationFrame(() => this._loop());
    }
  }

  _loop() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles = this.particles.filter(p => p.life > 0.01);

    for (const p of this.particles) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        this.ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();

      p.x  += p.vx;
      p.y  += p.vy;
      p.vy += p.gravity;
      p.rotation += p.rotSpeed;
      p.life -= p.decay;
    }

    if (this.particles.length > 0) {
      this.animId = requestAnimationFrame(() => this._loop());
    } else {
      this.animId = null;
    }
  }

  clear() {
    this.particles = [];
    if (this.animId) { cancelAnimationFrame(this.animId); this.animId = null; }
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
