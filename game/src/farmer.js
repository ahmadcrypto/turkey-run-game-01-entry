// Turkey Run — Escape Thanksgiving
// farmer.js — the farmer chasing from behind with his net. The gap between
// him and the turkey is the run's real health bar: hits shrink it, clean
// running and pickups grow it, and a gap of zero means caught.

function createFarmer() {
  return {
    gap: CONFIG.farmerStartGap,
    runPhase: 0,
    spotted: false,
    spottedTimer: 0,
  };
}

function farmerReset(farmer) {
  const fresh = createFarmer();
  Object.assign(farmer, fresh);
}

function farmerUpdate(farmer, dt, distance, speed) {
  farmer.runPhase += dt * (speed / 26);
  // The farmer slowly closes in as the escape goes on.
  const targetGap = Math.max(130, CONFIG.farmerStartGap - distance * 0.09);
  const drift = targetGap - farmer.gap;
  farmer.gap += Math.max(-26 * dt, Math.min(26 * dt, drift));
  // Clean running earns a little breathing room.
  farmer.gap = Math.min(CONFIG.farmerMaxGap, farmer.gap + CONFIG.farmerRecoverPerSecond * dt);
  if (farmer.spottedTimer > 0) farmer.spottedTimer -= dt;
}

function farmerOnHit(farmer) {
  farmer.gap = Math.max(0, farmer.gap - CONFIG.farmerGapOnHit);
  farmer.spotted = true;
  farmer.spottedTimer = 1.1;
  SoundFX.play('spotted');
}

function farmerOnPickup(farmer, kind) {
  if (kind === 'corn') farmer.gap += CONFIG.farmerGapOnCorn;
  else if (kind === 'pie') farmer.gap += CONFIG.farmerGapOnPie;
  else if (kind === 'feather') farmer.gap += CONFIG.farmerGapOnCorn;
  farmer.gap = Math.min(CONFIG.farmerMaxGap, farmer.gap);
}

function farmerCaught(farmer) {
  return farmer.gap <= CONFIG.farmerCatchGap;
}

// Screen x of the farmer, from the turkey's x and the gap.
function farmerScreenX(farmer, turkeyX) {
  return turkeyX - farmer.gap;
}

function drawFarmer(ctx, farmer, turkeyX, time) {
  const x = farmerScreenX(farmer, turkeyX);
  if (x < 0) return; // still off screen to the left, net and all
  const c = CONFIG.colors;
  const y = CONFIG.groundY;
  const legSwing = Math.sin(farmer.runPhase) * 12;
  const bob = Math.abs(Math.sin(farmer.runPhase)) * 3;

  ctx.save();
  ctx.translate(x, y - bob);

  // Legs: overalls, running hard.
  ctx.strokeStyle = c.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Body: plaid shirt and overalls.
  ctx.fillStyle = c.farmerShirt;
  ctx.fillRect(-20, -96, 40, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-20, -82, 40, 5);
  ctx.fillRect(-20, -66, 40, 5);
  ctx.fillStyle = c.farmerOveralls;
  ctx.fillRect(-16, -62, 32, 16);

  // Arm reaching forward with the net.
  ctx.strokeStyle = c.farmerSkin;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -88);
  ctx.lineTo(38, -72 + Math.sin(time * 6) * 3);
  ctx.stroke();
  // The net: a hoop and mesh.
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(58, -72, 20, 14, 0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(42, -72); ctx.lineTo(74, -72);
  ctx.moveTo(58, -86); ctx.lineTo(58, -58);
  ctx.stroke();

  // Head and straw hat.
  ctx.fillStyle = c.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -110, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(-12, -108, 8, 4); // moustache
  ctx.fillRect(4, -108, 8, 4);
  ctx.fillStyle = c.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -120, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -136, 26, 14);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-13, -124, 26, 4);

  ctx.restore();

  // "SPOTTED!" shout when the farmer closes in after a hit.
  if (farmer.spottedTimer > 0) {
    ctx.save();
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffdd55';
    ctx.strokeStyle = '#7a1f1f';
    ctx.lineWidth = 4;
    const label = 'SPOTTED!';
    ctx.strokeText(label, x + 10, y - 158);
    ctx.fillText(label, x + 10, y - 158);
    ctx.restore();
  }
}
