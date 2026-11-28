// Turkey Run — Escape Thanksgiving
// main.js — boot: wire the canvas, the input and the game loop. With
// ?shot=start|play|end|caught (&seed=) it renders one frozen scene for a
// screenshot instead of starting the live loop.

(function bootTurkeyRun() {
  const canvas = document.getElementById('game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  Input.init(canvas);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1') || 1;
  const game = createGame(seed);
  window.__turkeyRun = game; // play-test hook: state, distance, lives

  if (shot) {
    setupShotScene(game, shot, seed);
    gameRender(game, ctx);
    window.__shotReady = true;
    return;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    gameUpdate(game, dt);
    gameRender(game, ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
