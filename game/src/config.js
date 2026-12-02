// Lumen Harvest tuning: one file holds every number that shapes the game,
// so difficulty, pacing and scoring can be balanced without touching logic.
export const CONFIG = {
  width: 1280,
  height: 720,
  hudHeight: 64,
  playerY: 640,
  playerRadius: 26,
  playerSpeed: 560,
  startLives: 3,
  emberValue: 10,
  wispValue: 25,
  cometValue: 50,
  maxCombo: 5,
  // Catches needed to finish a wave; each wave raises fall speed and spawn rate.
  catchesPerWave: 15,
  baseFallSpeed: 150,
  fallSpeedPerWave: 22,
  baseSpawnInterval: 0.62,
  minSpawnInterval: 0.24,
  spawnSpeedupPerWave: 0.035,
  // Chance weights when an item spawns (ember / wisp / void orb / comet).
  spawnWeights: { ember: 0.62, wisp: 0.14, voidOrb: 0.18, comet: 0.06 },
  voidOrbSpeed: 1.25,
  cometSpeed: 2.6,
  emberRadius: 13,
  wispRadius: 11,
  voidOrbRadius: 16,
  cometRadius: 15,
  // Missing an ember (it hits the ground) breaks the combo chain.
  comboBreakOnMiss: true,
  // A life is also lost when a void orb hits the ship; a short grace window
  // after a hit keeps one orb from draining two lives at once.
  hitGraceSeconds: 1.2,
};
