// Lumen Harvest — main loop and screen wiring.
// The lantern ship catches falling embers under a night sky; void orbs cost
// a life, chained catches raise the combo, and every 15 catches the wave
// rises and the night falls faster. Keyboard (arrows / A-D) and mouse steer.
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { World, PHASE } from './world.js';
import { Renderer } from './render.js';
import { parseShot, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const renderer = new Renderer(canvas);
const input = new Input(canvas);
const sounds = new SoundBank();
const { shot, seed } = parseShot(window.location.search);

const world = new World(seed);
if (shot) applyShot(world, shot, seed);

let lastTime = performance.now();
let statusTimer = 0;

function resize() {
  renderer.resize();
}

window.addEventListener('resize', resize);
resize();

function announce() {
  const hud = world.hud();
  statusEl.textContent =
    `Lumen Harvest. Score ${hud.score}, lives ${hud.lives}, wave ${hud.wave}, ` +
    (hud.phase === PHASE.TITLE
      ? 'title screen, press space to play.'
      : hud.phase === PHASE.OVER
        ? `game over, final score ${hud.score}.`
        : hud.phase === PHASE.PAUSED
          ? 'paused.'
          : 'playing.');
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (input.consumeMute()) {
    sounds.ensure();
    const muted = sounds.toggleMute();
    statusEl.textContent = muted ? 'Sound muted.' : 'Sound on.';
  }

  if (world.phase === PHASE.TITLE) {
    if (input.consumeStart()) {
      sounds.ensure();
      sounds.playStart();
      world.startGame();
    }
  } else if (world.phase === PHASE.PLAYING) {
    if (input.consumePause()) {
      world.phase = PHASE.PAUSED;
    } else if (input.consumeStart()) {
      sounds.ensure();
    }
  } else if (world.phase === PHASE.PAUSED) {
    if (input.consumePause() || input.consumeStart()) world.phase = PHASE.PLAYING;
  } else if (world.phase === PHASE.OVER) {
    if (input.consumeRestart() || input.consumeStart()) {
      sounds.ensure();
      sounds.playStart();
      world.startGame();
    }
  }
  // Any key or click also wakes audio on the first interaction.
  if (input.anyKey) sounds.ensure();

  // A staged screenshot scene (?shot=...) is frozen: it renders exactly as
  // staged, so the score, combo and item layout never drift between renders.
  if (!shot) world.update(dt, input, sounds);
  renderer.draw(world, shot ? now / 1000 : world.time);

  statusTimer += dt;
  if (statusTimer > 2) {
    statusTimer = 0;
    announce();
  }
  requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
