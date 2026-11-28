// Turkey Run — Escape Thanksgiving
// config.js — every tuning number and colour in one place, so the game is
// easy to balance without hunting through the other files.

const CONFIG = {
  // Canvas and ground.
  width: 960,
  height: 540,
  groundY: 470,
  horizonY: 330,

  // Turkey physics.
  gravity: 2600,
  jumpVelocity: -920,
  slideTime: 0.55,
  turkeyX: 230,
  turkeyWidth: 62,
  turkeyHeight: 50,

  // Run and distance.
  baseSpeed: 265,
  maxSpeed: 540,
  speedRampPerMetre: 0.16,
  winDistance: 1500,
  metresPerPixel: 0.045,

  // Lives and the farmer chase.
  startLives: 3,
  farmerStartGap: 280,
  farmerMaxGap: 430,
  farmerCatchGap: 12,
  farmerGapOnHit: 80,
  farmerGapOnCorn: 18,
  farmerGapOnPie: 55,
  farmerRecoverPerSecond: 6,

  // Scoring.
  scorePerMetre: 10,
  scoreCorn: 25,
  scorePie: 100,
  scoreFeather: 15,

  // Spawning (distances in metres between spawn events).
  spawnGapMin: 55,
  spawnGapMax: 120,
  knifeFallSpeed: 620,
  knifeWarnTime: 0.75,

  // Stages of the escape, by distance.
  stages: [
    { from: 0, name: 'THE FARMYARD', sky: ['#ffb347', '#ff7b54', '#7e57c2'] },
    { from: 500, name: 'THE PUMPKIN PATCH', sky: ['#ff9a3d', '#e4572e', '#5b2a86'] },
    { from: 1000, name: 'THE KITCHEN', sky: ['#d95d39', '#8e2a3c', '#2b1b3d'] },
  ],

  // Autumn palette used across the whole game.
  colors: {
    field: '#4b2f24',
    dirt: '#8a5a33',
    dirtDark: '#6f4525',
    grass: '#7da05c',
    grassDry: '#c9a227',
    turkeyBody: '#8b5a2b',
    turkeyBelly: '#c68b4e',
    turkeyHead: '#a9713f',
    turkeyWattle: '#d92626',
    turkeyBeak: '#f2a007',
    featherGold: '#e8a317',
    featherRed: '#c0392b',
    featherBrown: '#7b4a21',
    farmerShirt: '#c0392b',
    farmerOveralls: '#3e6fb0',
    farmerSkin: '#f0c297',
    farmerHat: '#e8c85a',
    ovenBody: '#3a3f4a',
    ovenGlow: '#ff7b24',
    knifeBlade: '#dfe6ee',
    knifeHandle: '#5b2a1a',
    cornYellow: '#ffd94d',
    cornHusk: '#4e9b47',
    hudPanel: 'rgba(43, 27, 61, 0.72)',
    hudText: '#fff3d6',
    hudAccent: '#ffd94d',
  },
};

// Return the stage whose `from` distance the run has reached.
function stageForDistance(distance) {
  let stage = CONFIG.stages[0];
  for (const candidate of CONFIG.stages) {
    if (distance >= candidate.from) stage = candidate;
  }
  return stage;
}

// Current run speed in px/s at a given distance.
function speedForDistance(distance) {
  return Math.min(
    CONFIG.maxSpeed,
    CONFIG.baseSpeed + distance * CONFIG.speedRampPerMetre
  );
}
