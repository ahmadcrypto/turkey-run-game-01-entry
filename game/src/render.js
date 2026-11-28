// Turkey Run — Escape Thanksgiving
// render.js — everything the player sees that is not an actor: the autumn
// farm background, the HUD, the title screen, the end screens and the
// stage banners. All art is drawn with canvas primitives, no image files.

function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function drawBackground(ctx, distance, stage, time) {
  const w = CONFIG.width;
  const h = CONFIG.height;
  const px = distance / CONFIG.metresPerPixel;

  // Sky: three-stop autumn gradient, changing with the stage.
  const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.horizonY + 40);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(0.55, stage.sky[1]);
  sky.addColorStop(1, stage.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, CONFIG.horizonY + 40);

  // Low sun.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(w - 130, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 233, 168, 0.35)';
  ctx.beginPath();
  ctx.arc(w - 130, 92, 52 + Math.sin(time * 0.8) * 4, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = (((i * 340 + 80 - px * 0.12) % (w + 360)) + w + 360) % (w + 360) - 180;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 5, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant hills.
  ctx.fillStyle = '#6b4a8a';
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.horizonY);
  ctx.quadraticCurveTo(240, CONFIG.horizonY - 70, 480, CONFIG.horizonY);
  ctx.quadraticCurveTo(720, CONFIG.horizonY - 55, w, CONFIG.horizonY);
  ctx.lineTo(w, CONFIG.horizonY + 40);
  ctx.lineTo(0, CONFIG.horizonY + 40);
  ctx.closePath();
  ctx.fill();

  // The field between the horizon and the dirt path: dusk earth, so no band
  // of the page ever shows through behind the actors.
  ctx.fillStyle = CONFIG.colors.field;
  ctx.fillRect(0, CONFIG.horizonY, w, CONFIG.groundY - CONFIG.horizonY);

  // Barn and silo, drifting slowly (parallax 0.3).
  const barnCycle = 1500;
  const barnX = barnCycle - ((px * 0.3 + 300) % barnCycle);
  if (barnX > -260 && barnX < w + 60) drawBarn(ctx, barnX, CONFIG.horizonY + 6);

  // Pine trees, parallax 0.5.
  const treeGap = 300;
  const treeOff = px * 0.5;
  const firstTree = Math.floor(treeOff / treeGap) - 1;
  for (let i = firstTree; i < firstTree + 6; i++) {
    const tx = i * treeGap - treeOff;
    if (tx < -40 || tx > w + 40) continue;
    drawPine(ctx, tx, CONFIG.horizonY + 34, 54 + hash01(i) * 30);
  }

  // Ground: dirt with a grass strip on top.
  ctx.fillStyle = CONFIG.colors.dirt;
  ctx.fillRect(0, CONFIG.groundY, w, h - CONFIG.groundY);
  ctx.fillStyle = CONFIG.colors.dirtDark;
  ctx.fillRect(0, CONFIG.groundY, w, 5);
  ctx.fillStyle = CONFIG.colors.grass;
  ctx.fillRect(0, CONFIG.groundY - 8, w, 10);
  // Dry grass tufts.
  ctx.strokeStyle = CONFIG.colors.grassDry;
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const gx = (i * 73 - px * 1) % (w + 80);
    const x = gx < 0 ? gx + w + 80 : gx;
    ctx.beginPath();
    ctx.moveTo(x, CONFIG.groundY - 8);
    ctx.lineTo(x - 4, CONFIG.groundY - 18);
    ctx.moveTo(x + 3, CONFIG.groundY - 8);
    ctx.lineTo(x + 6, CONFIG.groundY - 17);
    ctx.stroke();
  }

  // Pumpkins resting on the ground, spaced through the world.
  const pumpkinGap = 260;
  const firstPumpkin = Math.floor(px / pumpkinGap) - 1;
  for (let i = firstPumpkin; i < firstPumpkin + 6; i++) {
    const pumpX = i * pumpkinGap - px;
    if (pumpX < -50 || pumpX > w + 50) continue;
    drawPumpkin(ctx, pumpX, CONFIG.groundY + 34, 20 + hash01(i * 3) * 12);
  }
}

function drawBarn(ctx, x, baseY) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.fillStyle = '#a93226';
  ctx.fillRect(0, -110, 150, 110);
  ctx.beginPath();
  ctx.moveTo(-12, -110);
  ctx.lineTo(75, -158);
  ctx.lineTo(162, -110);
  ctx.closePath();
  ctx.fillStyle = '#7e2318';
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 4;
  ctx.strokeRect(52, -62, 46, 62);
  ctx.beginPath();
  ctx.moveTo(52, -62);
  ctx.lineTo(98, 0);
  ctx.moveTo(98, -62);
  ctx.lineTo(52, 0);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, -110, 150, 6);
  // Silo beside the barn.
  ctx.fillStyle = '#b8c4cc';
  ctx.fillRect(162, -128, 42, 128);
  ctx.fillStyle = '#8e9aa3';
  ctx.beginPath();
  ctx.ellipse(183, -128, 21, 12, 0, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

function drawPine(ctx, x, baseY, height) {
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(x - 3, baseY - 12, 6, 12);
  ctx.fillStyle = '#2e6b34';
  for (let i = 0; i < 3; i++) {
    const tierW = height * (0.62 - i * 0.16);
    const tierY = baseY - 12 - i * (height / 3.4);
    ctx.beginPath();
    ctx.moveTo(x - tierW / 2, tierY);
    ctx.lineTo(x, tierY - height / 3);
    ctx.lineTo(x + tierW / 2, tierY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPumpkin(ctx, x, y, radius) {
  ctx.fillStyle = '#e67e22';
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c85a10';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(x + i * radius * 0.38, y, radius * 0.32, radius * 0.8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - radius * 0.8);
  ctx.quadraticCurveTo(x + 4, y - radius * 1.15, x + 10, y - radius * 1.05);
  ctx.stroke();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -7, -12, 0, -6);
  ctx.bezierCurveTo(7, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e63946' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = '#7a1f1f';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawHUD(ctx, game) {
  const c = CONFIG.colors;
  const w = CONFIG.width;

  // Top-left panel: lives and the farmer meter.
  ctx.fillStyle = c.hudPanel;
  roundRect(ctx, 12, 10, 216, 66, 10);
  ctx.fill();
  for (let i = 0; i < CONFIG.startLives; i++) {
    drawHeart(ctx, 36 + i * 30, 34, 22, i < game.lives);
  }
  ctx.fillStyle = c.hudText;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 20, 66);
  const gapRatio = Math.max(0, game.farmer.gap / CONFIG.farmerMaxGap);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(84, 56, 132, 10);
  ctx.fillStyle = gapRatio > 0.5 ? '#7da05c' : gapRatio > 0.25 ? '#e8a317' : '#e63946';
  ctx.fillRect(84, 56, 132 * gapRatio, 10);

  // Top-centre panel: score, distance and stage.
  ctx.fillStyle = c.hudPanel;
  roundRect(ctx, w / 2 - 130, 10, 260, 66, 10);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = c.hudAccent;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`SCORE ${Math.floor(game.score).toLocaleString('en-US')}`, w / 2, 38);
  ctx.fillStyle = c.hudText;
  ctx.font = 'bold 15px Georgia, serif';
  const stage = stageForDistance(game.distance);
  ctx.fillText(`${Math.floor(game.distance)} m  /  ${CONFIG.winDistance} m   ·   ${stage.name}`, w / 2, 62);

  // Progress bar to freedom, top-right.
  ctx.fillStyle = c.hudPanel;
  roundRect(ctx, w - 228, 10, 216, 66, 10);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = c.hudText;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('ESCAPE', w - 216, 32);
  const progress = Math.min(1, game.distance / CONFIG.winDistance);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(w - 216, 42, 192, 12);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(w - 216, 42, 192 * progress, 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`${Math.floor(progress * 100)}%`, w - 216, 68);

  // Mute hint, bottom-right.
  ctx.fillStyle = 'rgba(43, 27, 61, 0.6)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(SoundFX.muted ? 'M: sound OFF' : 'M: mute', w - 12, CONFIG.height - 12);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStageBanner(ctx, text, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#2b1b3d';
  ctx.lineWidth = 7;
  ctx.strokeText(text, CONFIG.width / 2, 190);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(text, CONFIG.width / 2, 190);
  ctx.restore();
}

function drawTitle(ctx, time, best) {
  const w = CONFIG.width;
  ctx.fillStyle = 'rgba(43, 27, 61, 0.55)';
  ctx.fillRect(0, 0, w, CONFIG.height);

  ctx.textAlign = 'center';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.strokeStyle = '#2b1b3d';
  ctx.lineWidth = 9;
  ctx.strokeText('TURKEY RUN', w / 2, 128);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('TURKEY RUN', w / 2, 128);

  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = '#ff9a3d';
  ctx.fillText('— ESCAPE THANKSGIVING! —', w / 2, 172);

  // The hero turkey, mid-strut above the instructions.
  const hero = createTurkey();
  hero.x = w / 2;
  hero.y = CONFIG.groundY - 138;
  hero.onGround = false;
  hero.runPhase = Math.sin(time * 2) * 0.4;
  drawTurkey(ctx, hero, time);

  ctx.fillStyle = '#fff3d6';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The farmer is coming with his net. His oven is hot', w / 2, 412);
  ctx.fillText('and his carving knife is sharp. Run, jump and slide —', w / 2, 438);
  ctx.fillText('reach 1,500 m and you are free.', w / 2, 464);

  const blink = 0.65 + 0.35 * Math.sin(time * 4);
  ctx.globalAlpha = blink;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', w / 2, 506);
  ctx.globalAlpha = 1;

  if (best > 0) {
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText(`Best escape so far: ${Math.floor(best)} m`, w / 2, 34);
  }
}

function drawEnd(ctx, game) {
  const w = CONFIG.width;
  const won = game.state === 'escaped';
  ctx.fillStyle = won ? 'rgba(46, 107, 52, 0.62)' : 'rgba(122, 31, 31, 0.62)';
  ctx.fillRect(0, 0, w, CONFIG.height);

  ctx.textAlign = 'center';
  ctx.font = 'bold 68px Georgia, serif';
  ctx.strokeStyle = '#2b1b3d';
  ctx.lineWidth = 9;
  const title = won ? 'ESCAPED!' : 'CAUGHT!';
  ctx.strokeText(title, w / 2, 150);
  ctx.fillStyle = won ? '#ffd94d' : '#ff8a7a';
  ctx.fillText(title, w / 2, 150);

  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(
    won
      ? 'You outran the farmer, the oven and the knife. Happy Thanksgiving — somewhere else!'
      : 'The farmer got you. The oven was already hot. Better luck next run!',
    w / 2,
    198
  );

  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`SCORE  ${Math.floor(game.score).toLocaleString('en-US')}`, w / 2, 268);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Distance  ${Math.floor(game.distance)} m   ·   Corn  ${game.corn}   ·   Pies  ${game.pies}`, w / 2, 306);
  ctx.fillText(`Best escape: ${Math.floor(game.best)} m`, w / 2, 340);

  const blink = 0.65 + 0.35 * Math.sin(game.time * 4);
  ctx.globalAlpha = blink;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('PRESS R, ENTER OR CLICK TO RUN AGAIN', w / 2, 420);
  ctx.globalAlpha = 1;
}
