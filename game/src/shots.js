// Staged scenes for reproducible screenshots: ?shot=start, ?shot=play and
// ?shot=end each build a fixed world from a fixed seed, so every render of
// the same URL looks the same. Normal play ignores this module entirely.
import { CONFIG } from './config.js';
import { PHASE } from './world.js';

export function parseShot(search) {
  const params = new URLSearchParams(search);
  return {
    shot: params.get('shot') || null,
    seed: Number.parseInt(params.get('seed') || '1', 10) || 1,
  };
}

// Fill a world with a deterministic mid-game scene: score, lives, wave,
// combo and a sky full of falling light, frozen in place for the camera.
export function stagePlayScene(world, seed) {
  world.startGame();
  world.score = 1250;
  world.wave = 4;
  world.combo = 3;
  world.catches = 47;
  world.catchesThisWave = 2;
  world.lives = 3;
  world.playerX = 560;
  world.waveBanner = 0;
  const rng = world.rng;
  const kinds = ['ember', 'ember', 'wisp', 'ember', 'voidOrb', 'ember', 'comet', 'ember', 'wisp', 'ember', 'voidOrb', 'ember'];
  for (let i = 0; i < kinds.length; i++) {
    const kind = kinds[i];
    const x = 90 + rng() * (CONFIG.width - 180);
    const y = 110 + rng() * 430;
    const item = { kind, x, y, vy: 180, vx: 0, spin: rng() * 6, spinSpeed: 1, wobble: rng() * 6 };
    item.radius = kind === 'ember' ? CONFIG.emberRadius : kind === 'wisp' ? CONFIG.wispRadius : kind === 'voidOrb' ? CONFIG.voidOrbRadius : CONFIG.cometRadius;
    world.items.push(item);
  }
  world.burst(560, 560, '#ffb347', 8);
  world.floater(620, 520, '+30  x3', '#fff6d8');
  world.floater(300, 300, '+25', '#6fd3ff');
}

// A finished game: the game-over panel with a final score on it.
export function stageEndScene(world, seed) {
  world.startGame();
  world.score = 2480;
  world.wave = 6;
  world.catches = 81;
  world.lives = 0;
  world.best = 2480;
  world.deathReason = 'A void orb swallowed the last flame.';
  world.phase = PHASE.OVER;
  const rng = world.rng;
  for (let i = 0; i < 6; i++) {
    const x = 120 + rng() * (CONFIG.width - 240);
    const y = 120 + rng() * 320;
    world.items.push({ kind: 'ember', x, y, vy: 0, vx: 0, spin: rng() * 6, spinSpeed: 0, wobble: 0, radius: CONFIG.emberRadius });
  }
}

export function applyShot(world, shot, seed) {
  if (shot === 'play') stagePlayScene(world, seed);
  else if (shot === 'end') stageEndScene(world, seed);
  // 'start' needs nothing: a fresh world already sits on the title screen.
}
