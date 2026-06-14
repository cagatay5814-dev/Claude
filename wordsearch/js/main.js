'use strict';

(function () {
  const audio     = new AudioManager();
  const canvas    = document.getElementById('particle-canvas');
  const particles = new ParticleSystem(canvas);
  const game      = new WordSearchGame();
  const ui        = new UIController(game, audio, particles);

  // Initialise audio on first gesture (browser policy)
  function onFirstGesture() {
    audio.init();
    document.removeEventListener('click',      onFirstGesture);
    document.removeEventListener('touchstart', onFirstGesture);
  }
  document.addEventListener('click',      onFirstGesture, { once: true });
  document.addEventListener('touchstart', onFirstGesture, { once: true });

  ui.init();

  // Animated splash → menu
  const fill = document.querySelector('.loading-fill');
  let pct = 0;
  const loadTimer = setInterval(() => {
    pct += Math.random() * 22 + 6;
    if (fill) fill.style.width = Math.min(pct, 100) + '%';
    if (pct >= 100) {
      clearInterval(loadTimer);
      setTimeout(() => {
        document.getElementById('screen-splash').classList.remove('active');
        ui.showScreen('menu');
      }, 320);
    }
  }, 70);
})();
