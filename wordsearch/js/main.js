'use strict';

(function () {
  const audio     = new AudioManager();
  const canvas    = document.getElementById('particle-canvas');
  const particles = new ParticleSystem(canvas);
  const game      = new WordSearchGame();
  const ui        = new UIController(game, audio, particles);

  // Init audio on first user gesture
  function initAudio() {
    audio.init();
    document.removeEventListener('click',     initAudio);
    document.removeEventListener('touchstart', initAudio);
  }
  document.addEventListener('click',      initAudio, { once: true });
  document.addEventListener('touchstart', initAudio, { once: true });

  // Splash → menu
  ui.init();
  const fill = document.querySelector('.loading-fill');
  let progress = 0;
  const loadInterval = setInterval(() => {
    progress += Math.random() * 18 + 8;
    if (fill) fill.style.width = Math.min(progress, 100) + '%';
    if (progress >= 100) {
      clearInterval(loadInterval);
      setTimeout(() => {
        document.getElementById('screen-splash').classList.remove('active');
        ui.showScreen('menu');
      }, 350);
    }
  }, 80);
})();
