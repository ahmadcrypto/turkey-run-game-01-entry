// Turkey Run — Escape Thanksgiving
// random.js — a tiny seeded random generator. Seeded runs make the
// screenshot states (?shot=...) deterministic: the same seed always spawns
// the same knives, ovens and corn. Nothing in the game reads Math.random
// for gameplay (only feather particles and the hit shake use it), so a
// seeded run replays exactly.

function makeRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rngRange(rng, min, max) {
  return min + rng() * (max - min);
}

function rngInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function rngPick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}
