// World: the whole game state — the lantern ship, falling light and void,
// scoring with a combo multiplier, waves, lives and the game-over flow.
// Nothing here draws; render.js turns this state into pixels.
import { CONFIG } from './config.js';
import { makeRng, weightedPick } from './random.js';

export const PHASE = { TITLE: 'title', PLAYING: 'playing', PAUSED: 'paused', OVER: 'over' };

export class World {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.phase = PHASE.TITLE;
    this.score = 0;
    this.best = 0;
    this.lives = CONFIG.startLives;
    this.wave = 1;
    this.combo = 0;
    this.catches = 0;
    this.catchesThisWave = 0;
    this.playerX = CONFIG.width / 2;
    this.playerBob = 0;
    this.items = [];
    this.particles = [];
    this.floaters = [];
    this.spawnTimer = 0.4;
    this.graceTimer = 0;
    this.time = 0;
    this.shake = 0;
    this.flash = 0;
    this.lastCatchKind = null;
    this.deathReason = '';
    this.waveBanner = 0;
  }

  startGame() {
    this.phase = PHASE.PLAYING;
    this.score = 0;
    this.lives = CONFIG.startLives;
    this.wave = 1;
    this.combo = 0;
    this.catches = 0;
    this.catchesThisWave = 0;
    this.items = [];
    this.particles = [];
    this.floaters = [];
    this.spawnTimer = 0.5;
    this.graceTimer = 0;
    this.playerX = CONFIG.width / 2;
    this.deathReason = '';
    this.waveBanner = 1.6;
  }

  fallSpeed() {
    return CONFIG.baseFallSpeed + (this.wave - 1) * CONFIG.fallSpeedPerWave;
  }

  spawnInterval() {
    return Math.max(
      CONFIG.minSpawnInterval,
      CONFIG.baseSpawnInterval - (this.wave - 1) * CONFIG.spawnSpeedupPerWave,
    );
  }

  spawnItem() {
    const kind = weightedPick(this.rng, CONFIG.spawnWeights);
    const x = 60 + this.rng() * (CONFIG.width - 120);
    const speed = this.fallSpeed() * (kind === 'voidOrb' ? CONFIG.voidOrbSpeed : kind === 'comet' ? CONFIG.cometSpeed : 0.85 + this.rng() * 0.4);
    const item = { kind, x, y: -30, vy: speed, vx: kind === 'comet' ? (this.rng() < 0.5 ? -70 : 70) : (this.rng() - 0.5) * 30, spin: this.rng() * Math.PI * 2, spinSpeed: (this.rng() - 0.5) * 4, wobble: this.rng() * Math.PI * 2 };
    if (kind === 'ember') item.radius = CONFIG.emberRadius;
    else if (kind === 'wisp') item.radius = CONFIG.wispRadius;
    else if (kind === 'voidOrb') item.radius = CONFIG.voidOrbRadius;
    else item.radius = CONFIG.cometRadius;
    this.items.push(item);
  }

  burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = this.rng() * Math.PI * 2;
      const s = 60 + this.rng() * 220;
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.5 + this.rng() * 0.4, maxLife: 0.9, color, size: 2 + this.rng() * 4 });
    }
  }

  floater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 1.1 });
  }

  catchItem(item, sounds) {
    const mult = Math.max(1, Math.min(CONFIG.maxCombo, this.combo + 1));
    this.combo = mult;
    let value = 0;
    if (item.kind === 'ember') {
      value = CONFIG.emberValue * mult;
      sounds.playCatch(mult);
      this.burst(item.x, item.y, '#ffb347', 10);
    } else if (item.kind === 'wisp') {
      value = CONFIG.wispValue * mult;
      sounds.playWisp();
      this.burst(item.x, item.y, '#6fd3ff', 14);
    } else {
      value = CONFIG.cometValue * mult;
      sounds.playComet();
      this.burst(item.x, item.y, '#ffe066', 22);
      this.flash = 0.25;
    }
    this.score += value;
    this.catches += 1;
    this.catchesThisWave += 1;
    this.lastCatchKind = item.kind;
    this.floater(item.x, item.y - 14, `+${value}${mult > 1 ? '  x' + mult : ''}`, '#fff6d8');
    if (this.catchesThisWave >= CONFIG.catchesPerWave) {
      this.wave += 1;
      this.catchesThisWave = 0;
      this.waveBanner = 2.0;
      sounds.playWave();
    }
  }

  hitVoid(item, sounds) {
    this.lives -= 1;
    this.combo = 0;
    this.graceTimer = CONFIG.hitGraceSeconds;
    this.shake = 0.45;
    this.flash = 0.3;
    sounds.playHit();
    this.burst(item.x, item.y, '#b06cff', 20);
    this.burst(this.playerX, CONFIG.playerY, '#ff5a5a', 16);
    if (this.lives <= 0) {
      this.deathReason = 'A void orb swallowed the last flame.';
      this.phase = PHASE.OVER;
      if (this.score > this.best) this.best = this.score;
      sounds.playGameOver();
    } else {
      this.deathReason = 'Void orb hit! One flame lost.';
    }
  }

  update(dt, input, sounds) {
    this.time += dt;
    if (this.phase === PHASE.TITLE || this.phase === PHASE.OVER) {
      this.playerBob = Math.sin(this.time * 2) * 4;
      this.updateFx(dt);
      return;
    }
    if (this.phase === PHASE.PAUSED) return;

    // Steer: mouse glides the ship, keys nudge it; clamp to the playfield.
    const dir = input.keysHeld();
    if (dir !== 0) {
      this.playerX += dir * CONFIG.playerSpeed * dt;
      input.mouseActive = false;
    } else if (input.mouseActive && input.mouseX !== null) {
      const diff = input.mouseX - this.playerX;
      this.playerX += diff * Math.min(1, dt * 14);
    }
    this.playerX = Math.max(40, Math.min(CONFIG.width - 40, this.playerX));
    this.playerBob = Math.sin(this.time * 3) * 3;

    if (this.graceTimer > 0) this.graceTimer -= dt;
    if (this.waveBanner > 0) this.waveBanner -= dt;
    if (this.shake > 0) this.shake -= dt;
    if (this.flash > 0) this.flash -= dt;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnItem();
      this.spawnTimer = this.spawnInterval() * (0.75 + this.rng() * 0.5);
    }

    const groundY = CONFIG.height - 24;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.y += it.vy * dt;
      it.x += it.vx * dt;
      it.spin += it.spinSpeed * dt;
      it.wobble += dt * 3;
      if (it.kind === 'comet') it.x += Math.sin(it.wobble) * 40 * dt;
      if (it.x < 20 || it.x > CONFIG.width - 20) it.vx *= -1;

      // Caught by the lantern's glow (a generous catch zone above the ship).
      const dx = it.x - this.playerX;
      const dy = it.y - CONFIG.playerY;
      if (Math.abs(dx) < 52 && Math.abs(dy) < 46) {
        if (it.kind === 'voidOrb') {
          if (this.graceTimer <= 0) this.hitVoid(it, sounds);
        } else {
          this.catchItem(it, sounds);
        }
        this.items.splice(i, 1);
        continue;
      }
      // Hit the ground: a missed ember breaks the combo chain.
      if (it.y > groundY) {
        if (it.kind === 'ember' && CONFIG.comboBreakOnMiss && this.combo > 0) {
          this.combo = 0;
          this.floater(it.x, groundY - 30, 'COMBO LOST', '#ff9a9a');
          sounds.playMiss();
        }
        this.burst(it.x, groundY, it.kind === 'voidOrb' ? '#7a4fd0' : '#ffb347', 5);
        this.items.splice(i, 1);
      }
    }
    this.updateFx(dt);
  }

  updateFx(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.y -= 42 * dt;
      f.life -= dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
  }

  // HUD snapshot used by the renderer and the status line.
  hud() {
    return {
      score: this.score,
      lives: this.lives,
      wave: this.wave,
      combo: this.combo,
      best: this.best,
      phase: this.phase,
    };
  }
}
