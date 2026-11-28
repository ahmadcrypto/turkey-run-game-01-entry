// Turkey Run — Escape Thanksgiving
// world.js — the scrolling world: spawning knives, ovens and fences, corn
// and pie pickups, particles, floating score text and all collisions.

function createWorld(seed) {
  return {
    rng: makeRng(seed),
    obstacles: [],
    pickups: [],
    particles: [],
    floats: [],
    nextSpawnAt: 45,
    spawnCount: 0,
  };
}

function worldReset(world, seed) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh);
}

function makeOven(x) {
  return { kind: 'oven', x, w: 92, h: 58, hit: false };
}

function makeFence(x) {
  return { kind: 'fence', x, w: 28, h: 66, hit: false };
}

function makeKnife(x) {
  return { kind: 'knife', x, y: -90, vy: 0, state: 'warn', warn: CONFIG.knifeWarnTime, stuck: 0, hit: false };
}

function makePickup(kind, x, y) {
  return { kind, x, y, taken: false, bob: 0 };
}

function spawnCornLine(world, x, rng) {
  const count = rngInt(rng, 2, 3);
  for (let i = 0; i < count; i++) {
    const high = rng() < 0.35;
    world.pickups.push(makePickup('corn', x + i * 46, high ? CONFIG.groundY - 112 : CONFIG.groundY - 34));
  }
}

function spawnPattern(world, distance) {
  const rng = world.rng;
  const stageIndex = distance >= 1000 ? 2 : distance >= 500 ? 1 : 0;
  const roll = rng();
  const x = CONFIG.width + 120;
  if (stageIndex === 2 && roll < 0.24) {
    world.obstacles.push(makeOven(x));
  } else if (roll < 0.32) {
    world.obstacles.push(makeKnife(x));
  } else if (roll < 0.56) {
    world.obstacles.push(makeFence(x));
  } else if (roll < 0.8) {
    spawnCornLine(world, x, rng);
  } else if (roll < 0.9) {
    world.pickups.push(makePickup('pie', x, CONFIG.groundY - 96));
  } else {
    world.pickups.push(makePickup('feather', x, CONFIG.groundY - 62));
    spawnCornLine(world, x + 90, rng);
  }
  const gapBase = rngRange(rng, CONFIG.spawnGapMin, CONFIG.spawnGapMax);
  const tighten = [1, 0.85, 0.72][stageIndex];
  world.nextSpawnAt = distance + gapBase * tighten;
  world.spawnCount++;
}

// Hit box of an obstacle, or null while a knife is still only a warning.
function obstacleHitBox(ob) {
  if (ob.kind === 'oven') return { x: ob.x - 46, y: CONFIG.groundY - 58, w: 92, h: 58 };
  if (ob.kind === 'fence') return { x: ob.x - 14, y: CONFIG.groundY - 66, w: 28, h: 66 };
  if (ob.kind === 'knife') {
    if (ob.state === 'warn') return null;
    return { x: ob.x - 10, y: ob.y - 70, w: 20, h: 70 };
  }
  return null;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function burstFeathers(world, x, y) {
  for (let i = 0; i < 14; i++) {
    world.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 320,
      vy: -Math.random() * 260 - 40,
      life: 0.7 + Math.random() * 0.4,
      maxLife: 1.1,
      size: 3 + Math.random() * 4,
      color: ['#8b5a2b', '#e8a317', '#c0392b', '#fff3d6'][i % 4],
    });
  }
}

function sparkle(world, x, y) {
  for (let i = 0; i < 8; i++) {
    world.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 160,
      vy: -Math.random() * 140 - 20,
      life: 0.5,
      maxLife: 0.5,
      size: 2 + Math.random() * 3,
      color: '#ffd94d',
    });
  }
}

function addFloat(world, x, y, text, color) {
  world.floats.push({ x, y, text, color, life: 1.0 });
}

function updateParticles(world, dt) {
  for (const p of world.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 700 * dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
}

function updateFloats(world, dt) {
  for (const f of world.floats) {
    f.life -= dt;
    f.y -= 42 * dt;
  }
  world.floats = world.floats.filter((f) => f.life > 0);
}

// Advance the world one frame. Returns the events the game must react to:
// {type:'hit', kind} and {type:'pickup', kind, x, y}.
function worldUpdate(world, dt, distance, speed, turkey) {
  const events = [];
  if (distance >= world.nextSpawnAt) spawnPattern(world, distance);

  for (const ob of world.obstacles) {
    ob.x -= speed * dt;
    if (ob.kind === 'knife') {
      if (ob.state === 'warn') {
        ob.warn -= dt;
        if (ob.warn <= 0) {
          ob.state = 'falling';
          ob.vy = 60;
        }
      } else if (ob.state === 'falling') {
        ob.vy += 3200 * dt;
        ob.y += ob.vy * dt;
        if (ob.y >= CONFIG.groundY - 8) {
          ob.y = CONFIG.groundY - 8;
          ob.state = 'stuck';
          ob.stuck = 0.6;
        }
      } else if (ob.state === 'stuck') {
        ob.stuck -= dt;
      }
    }
  }
  world.obstacles = world.obstacles.filter(
    (ob) => ob.x > -180 && !(ob.kind === 'knife' && ob.state === 'stuck' && ob.stuck <= 0)
  );

  for (const p of world.pickups) {
    p.x -= speed * dt;
    p.bob += dt * 4;
  }
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -60);

  const box = turkeyHitBox(turkey);
  for (const ob of world.obstacles) {
    if (ob.hit) continue;
    const obBox = obstacleHitBox(ob);
    if (obBox && rectsOverlap(box, obBox)) {
      ob.hit = true;
      events.push({ type: 'hit', kind: ob.kind, x: ob.x, y: CONFIG.groundY });
    }
  }
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (Math.abs(p.x - turkey.x) < 44 && Math.abs(p.y - (turkey.y - 26)) < 50) {
      p.taken = true;
      events.push({ type: 'pickup', kind: p.kind, x: p.x, y: p.y });
    }
  }

  updateParticles(world, dt);
  updateFloats(world, dt);
  return events;
}

// --- Drawing ---------------------------------------------------------------

function drawKnife(ctx, ob, time) {
  const c = CONFIG.colors;
  if (ob.state === 'warn') {
    // Pulsing warning: a shadow and triangle where the knife will land.
    const pulse = 0.5 + 0.5 * Math.sin(time * 14);
    ctx.fillStyle = `rgba(217, 38, 38, ${0.25 + pulse * 0.35})`;
    ctx.beginPath();
    ctx.ellipse(ob.x, CONFIG.groundY + 4, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ob.x, CONFIG.groundY - 84);
    ctx.lineTo(ob.x - 16, CONFIG.groundY - 52);
    ctx.lineTo(ob.x + 16, CONFIG.groundY - 52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', ob.x, CONFIG.groundY - 58);
    // A faint guide line shows the knife's fall path at a glance.
    ctx.strokeStyle = `rgba(217, 38, 38, ${0.25 + pulse * 0.25})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(ob.x, 0);
    ctx.lineTo(ob.x, CONFIG.groundY - 52);
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }
  // Blade pointing down, handle on top.
  ctx.save();
  ctx.translate(ob.x, ob.y);
  ctx.fillStyle = c.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-9, -62);
  ctx.lineTo(9, -62);
  ctx.lineTo(4, -6);
  ctx.lineTo(0, 0);
  ctx.lineTo(-4, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 110, 130, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -60);
  ctx.lineTo(0, -12);
  ctx.stroke();
  ctx.fillStyle = c.knifeHandle;
  ctx.fillRect(-7, -84, 14, 24);
  ctx.restore();
}

function drawOven(ctx, ob, time) {
  const c = CONFIG.colors;
  const glow = 0.6 + 0.4 * Math.sin(time * 5 + ob.x * 0.01);
  ctx.save();
  ctx.translate(ob.x, CONFIG.groundY);
  // Heat shimmer above the oven.
  ctx.strokeStyle = `rgba(255, 123, 36, ${0.35 + glow * 0.3})`;
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    const wave = Math.sin(time * 6 + i * 2) * 4;
    ctx.moveTo(i * 22 + wave, -58);
    ctx.quadraticCurveTo(i * 22 - wave, -76, i * 22 + wave, -92);
    ctx.stroke();
  }
  // Body, glowing door, legs.
  ctx.fillStyle = c.ovenBody;
  ctx.fillRect(-46, -58, 92, 58);
  ctx.fillStyle = '#23262e';
  ctx.fillRect(-46, -58, 92, 8);
  ctx.fillStyle = `rgba(255, 123, 36, ${0.55 + glow * 0.35})`;
  ctx.fillRect(-32, -44, 64, 34);
  ctx.fillStyle = '#2b1b3d';
  ctx.fillRect(-32, -44, 64, 6);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', 0, -18);
  ctx.fillStyle = '#17181d';
  ctx.fillRect(-40, 0, 10, 6);
  ctx.fillRect(30, 0, 10, 6);
  ctx.restore();
}

function drawFence(ctx, ob) {
  ctx.save();
  ctx.translate(ob.x, CONFIG.groundY);
  ctx.fillStyle = '#7b4a21';
  ctx.fillRect(-14, -66, 8, 66);
  ctx.fillRect(6, -66, 8, 66);
  ctx.fillStyle = '#9c6633';
  ctx.fillRect(-18, -58, 36, 7);
  ctx.fillRect(-18, -34, 36, 7);
  ctx.restore();
}

function drawCorn(ctx, p) {
  const bobY = Math.sin(p.bob) * 3;
  ctx.save();
  ctx.translate(p.x, p.y + bobY);
  ctx.fillStyle = CONFIG.colors.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.lineTo(-20, 16);
  ctx.lineTo(-8, 14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, 8);
  ctx.lineTo(20, 16);
  ctx.lineTo(8, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = CONFIG.colors.cornYellow;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b800';
  for (let r = -1; r <= 1; r++) {
    for (let q = -1; q <= 1; q++) {
      ctx.beginPath();
      ctx.arc(r * 5, q * 8, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPie(ctx, p) {
  const bobY = Math.sin(p.bob) * 3;
  ctx.save();
  ctx.translate(p.x, p.y + bobY);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(-16, 10);
  ctx.lineTo(16, 10);
  ctx.lineTo(0, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8a317';
  ctx.beginPath();
  ctx.moveTo(-16, 10);
  ctx.lineTo(16, 10);
  ctx.lineTo(14, 16);
  ctx.lineTo(-14, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFeatherPickup(ctx, p) {
  const bobY = Math.sin(p.bob) * 3;
  ctx.save();
  ctx.translate(p.x, p.y + bobY);
  ctx.rotate(Math.sin(p.bob * 0.7) * 0.3);
  ctx.fillStyle = CONFIG.colors.featherGold;
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 16);
  ctx.stroke();
  ctx.restore();
}

function drawWorld(ctx, world, time) {
  for (const ob of world.obstacles) {
    if (ob.kind === 'knife') drawKnife(ctx, ob, time);
    else if (ob.kind === 'oven') drawOven(ctx, ob, time);
    else if (ob.kind === 'fence') drawFence(ctx, ob);
  }
  for (const p of world.pickups) {
    if (p.kind === 'corn') drawCorn(ctx, p);
    else if (p.kind === 'pie') drawPie(ctx, p);
    else if (p.kind === 'feather') drawFeatherPickup(ctx, p);
  }
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  for (const f of world.floats) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.strokeStyle = '#2b1b3d';
    ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
