// Turkey Run — Escape Thanksgiving
// game.js — the state machine (title, play, caught, escaped), the score and
// lives, the screen shake, and the deterministic staged scenes behind
// ?shot=start|play|end|caught for the screenshots.

function createGame(seed) {
  return {
    seed,
    state: 'title',
    time: 0,
    distance: 0,
    score: 0,
    lives: CONFIG.startLives,
    turkey: createTurkey(),
    farmer: createFarmer(),
    world: createWorld(seed),
    corn: 0,
    pies: 0,
    best: 0,
    shake: 0,
    banner: '',
    bannerTimer: 0,
    frozen: false,
  };
}

function gameReset(game) {
  turkeyReset(game.turkey);
  farmerReset(game.farmer);
  worldReset(game.world, game.seed);
  game.distance = 0;
  game.score = 0;
  game.lives = CONFIG.startLives;
  game.corn = 0;
  game.pies = 0;
  game.shake = 0;
  game.banner = stageForDistance(0).name;
  game.bannerTimer = 2.2;
  game.frozen = false;
}

function gameStartRun(game) {
  gameReset(game);
  game.state = 'play';
  Input.clearQueues();
  SoundFX.ensure();
}

function gameEnd(game, won) {
  game.state = won ? 'escaped' : 'caught';
  game.bannerTimer = 0;
  game.best = Math.max(game.best, game.distance);
  SoundFX.play(won ? 'win' : 'lose');
  Input.clearQueues();
}

function applyEvent(game, event) {
  if (event.type === 'hit') {
    if (game.turkey.invuln > 0) return;
    game.lives -= 1;
    turkeyHurt(game.turkey);
    farmerOnHit(game.farmer);
    burstFeathers(game.world, game.turkey.x, game.turkey.y - 30);
    addFloat(game.world, game.turkey.x, game.turkey.y - 72, 'OUCH!', '#ff5a5a');
    game.shake = 0.35;
    SoundFX.play('hit');
    return;
  }
  if (event.type !== 'pickup') return;
  if (event.kind === 'corn') {
    game.score += CONFIG.scoreCorn;
    game.corn += 1;
    farmerOnPickup(game.farmer, 'corn');
    addFloat(game.world, event.x, event.y - 12, '+25', '#ffd94d');
    SoundFX.play('corn');
  } else if (event.kind === 'pie') {
    game.score += CONFIG.scorePie;
    game.pies += 1;
    game.lives = Math.min(CONFIG.startLives, game.lives + 1);
    farmerOnPickup(game.farmer, 'pie');
    addFloat(game.world, event.x, event.y - 12, '+100  +1 LIFE', '#ff9a3d');
    SoundFX.play('pie');
  } else if (event.kind === 'feather') {
    game.score += CONFIG.scoreFeather;
    farmerOnPickup(game.farmer, 'feather');
    addFloat(game.world, event.x, event.y - 12, '+15', '#ffe9a8');
    SoundFX.play('corn');
  }
  sparkle(game.world, event.x, event.y);
}

function gameUpdate(game, dt) {
  game.time += dt;

  if (game.state === 'title') {
    game.turkey.runPhase += dt * 2;
    if (Input.consumeConfirm() || Input.consumeJump()) gameStartRun(game);
    return;
  }

  if (game.state === 'caught' || game.state === 'escaped') {
    if (Input.consumeConfirm() || Input.keys['KeyR']) {
      Input.clearQueues();
      gameStartRun(game);
    }
    return;
  }

  // Playing.
  const speed = speedForDistance(game.distance);
  if (Input.consumeJump()) turkeyJump(game.turkey);
  if (Input.slideHeld && turkeySlide(game.turkey)) SoundFX.play('slide');
  if (Input.isMutePressed()) {
    SoundFX.toggleMute();
    Input.keys['KeyM'] = false;
  }

  turkeyUpdate(game.turkey, dt, speed);
  farmerUpdate(game.farmer, dt, game.distance, speed);
  game.distance += speed * dt * CONFIG.metresPerPixel;
  game.score += speed * dt * CONFIG.metresPerPixel * CONFIG.scorePerMetre;

  const events = worldUpdate(game.world, dt, game.distance, speed, game.turkey);
  for (const event of events) applyEvent(game, event);

  const stage = stageForDistance(game.distance);
  if (stage.name !== game.banner) {
    game.banner = stage.name;
    game.bannerTimer = 2.2;
  }
  if (game.bannerTimer > 0) game.bannerTimer -= dt;
  if (game.shake > 0) game.shake -= dt;

  if (game.distance >= CONFIG.winDistance) gameEnd(game, true);
  else if (farmerCaught(game.farmer)) gameEnd(game, false);
  else if (game.lives <= 0) gameEnd(game, false);
}

function gameRender(game, ctx) {
  // Repaint the whole canvas every frame: anything drawn once (a title
  // line, a hero turkey) must not ghost into the next state.
  ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.save();
  if (game.shake > 0) {
    const mag = game.shake * 18;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  const stage = stageForDistance(game.distance);
  drawBackground(ctx, game.distance, stage, game.time);
  drawWorld(ctx, game.world, game.time);
  drawFarmer(ctx, game.farmer, game.turkey.x, game.time);
  // On the title screen the hero turkey in drawTitle is the only turkey.
  if (game.state !== 'title') drawTurkey(ctx, game.turkey, game.time);
  drawHUD(ctx, game);
  if (game.bannerTimer > 0) drawStageBanner(ctx, game.banner, Math.min(1, game.bannerTimer));
  if (game.state === 'title') drawTitle(ctx, game.time, game.best);
  if (game.state === 'caught' || game.state === 'escaped') drawEnd(ctx, game);
  ctx.restore();
}

// Build a deterministic scene for a screenshot (?shot=...). The scenes use
// the game's real entities and draw functions, frozen at a lively moment.
function setupShotScene(game, shot, seed) {
  game.seed = seed;
  if (shot === 'start') {
    game.state = 'title';
    game.time = 1.6;
    game.best = 0;
    return;
  }
  if (shot === 'play') {
    gameStartRun(game);
    game.time = 6.4;
    game.distance = 342;
    game.score = 3450;
    game.corn = 6;
    game.banner = stageForDistance(342).name;
    game.bannerTimer = 0;
    // Turkey mid-jump over a fence, knife falling just behind it.
    game.turkey.y = CONFIG.groundY - 96;
    game.turkey.vy = -220;
    game.turkey.onGround = false;
    game.turkey.runPhase = 2.4;
    game.farmer.gap = 190;
    game.farmer.runPhase = 3.1;
    game.world.obstacles = [
      { kind: 'knife', x: 560, y: 150, vy: 500, state: 'falling', warn: 0, stuck: 0, hit: false },
      makeOven(790),
      makeFence(905),
    ];
    game.world.pickups = [
      makePickup('corn', 420, CONFIG.groundY - 34),
      makePickup('corn', 466, CONFIG.groundY - 34),
      makePickup('corn', 512, CONFIG.groundY - 34),
      makePickup('pie', 690, CONFIG.groundY - 96),
    ];
    game.world.nextSpawnAt = 99999;
    game.frozen = true;
    return;
  }
  if (shot === 'end') {
    gameStartRun(game);
    game.distance = CONFIG.winDistance;
    game.score = 18450;
    game.corn = 21;
    game.pies = 2;
    game.lives = 2;
    game.time = 3.0;
    gameEnd(game, true);
    game.frozen = true;
    return;
  }
  if (shot === 'caught') {
    gameStartRun(game);
    game.time = 8.1;
    game.distance = 687;
    game.score = 6890;
    game.corn = 11;
    game.pies = 1;
    game.lives = 0;
    game.bannerTimer = 0;
    game.farmer.gap = 6;
    game.farmer.runPhase = 1.2;
    game.world.obstacles = [
      { kind: 'knife', x: 430, y: CONFIG.groundY - 8, vy: 0, state: 'stuck', warn: 0, stuck: 0.6, hit: false },
      makeOven(820),
    ];
    game.world.nextSpawnAt = 99999;
    gameEnd(game, false);
    game.frozen = true;
  }
}
