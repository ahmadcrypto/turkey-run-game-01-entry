// Turkey Run — Escape Thanksgiving
// turkey.js — the player: a turkey that runs, jumps and slides. Physics and
// drawing live here and nowhere else.

function createTurkey() {
  return {
    x: CONFIG.turkeyX,
    y: CONFIG.groundY,
    vy: 0,
    width: CONFIG.turkeyWidth,
    height: CONFIG.turkeyHeight,
    onGround: true,
    sliding: false,
    slideLeft: 0,
    invuln: 0,
    runPhase: 0,
    blink: 0,
  };
}

function turkeyReset(turkey) {
  const fresh = createTurkey();
  Object.assign(turkey, fresh);
}

function turkeyJump(turkey) {
  if (!turkey.onGround) return false;
  turkey.vy = CONFIG.jumpVelocity;
  turkey.onGround = false;
  turkey.sliding = false;
  turkey.slideLeft = 0;
  SoundFX.play('jump');
  return true;
}

function turkeySlide(turkey) {
  if (!turkey.onGround || turkey.sliding) return false;
  turkey.sliding = true;
  turkey.slideLeft = CONFIG.slideTime;
  return true;
}

function turkeyHurt(turkey) {
  turkey.invuln = 1.4;
}

function turkeyUpdate(turkey, dt, speed) {
  turkey.runPhase += dt * (speed / 28);
  if (turkey.invuln > 0) turkey.invuln -= dt;
  if (turkey.slideLeft > 0) {
    turkey.slideLeft -= dt;
    if (turkey.slideLeft <= 0) turkey.sliding = false;
  }
  if (!turkey.onGround) {
    turkey.vy += CONFIG.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= CONFIG.groundY) {
      turkey.y = CONFIG.groundY;
      turkey.vy = 0;
      turkey.onGround = true;
    }
  }
}

// The turkey's hit box, smaller than its drawing so near-misses feel fair.
function turkeyHitBox(turkey) {
  const h = turkey.sliding ? 30 : turkey.height;
  return {
    x: turkey.x - 22,
    y: turkey.y - h,
    w: 46,
    h,
  };
}

function drawTurkey(ctx, turkey, time) {
  if (turkey.invuln > 0 && Math.floor(time * 12) % 2 === 0) return; // blink while hurt
  const c = CONFIG.colors;
  const legSwing = turkey.onGround && !turkey.sliding
    ? Math.sin(turkey.runPhase) * 10
    : 0;
  const squash = turkey.sliding ? 0.62 : 1;
  const bodyY = turkey.y - 26 * squash;

  ctx.save();
  ctx.translate(turkey.x, bodyY);
  ctx.scale(1, squash);

  // Tail fan: five feathers fanning behind the body.
  const featherColors = [c.featherBrown, c.featherGold, c.featherRed, c.featherGold, c.featherBrown];
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI * 0.72 + (i * Math.PI * 0.44) / 4;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(-30, 0, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 120, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-46, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body and belly.
  ctx.fillStyle = c.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.turkeyBelly;
  ctx.beginPath();
  ctx.ellipse(4, 8, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping gently with the run.
  ctx.fillStyle = '#6f4525';
  ctx.beginPath();
  ctx.ellipse(-4, -2 + Math.sin(turkey.runPhase * 2) * 2, 20, 11, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Head, beak, wattle and eye.
  ctx.fillStyle = c.turkeyHead;
  ctx.beginPath();
  ctx.arc(26, -26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(36, -28);
  ctx.lineTo(50, -23);
  ctx.lineTo(36, -19);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(32, -14, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(29, -30, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(30, -30, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Legs: planted on the ground while running, tucked under the body while
  // jumping or sliding, so the turkey never grows stilts mid-air.
  ctx.strokeStyle = '#e8a317';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const footY = turkey.onGround ? CONFIG.groundY : turkey.y + 24;
  const topY = turkey.y - 6;
  ctx.beginPath();
  ctx.moveTo(turkey.x - 8, topY);
  ctx.lineTo(turkey.x - 8 + legSwing, footY);
  ctx.moveTo(turkey.x + 8, topY);
  ctx.lineTo(turkey.x + 8 - legSwing, footY);
  ctx.stroke();
}
