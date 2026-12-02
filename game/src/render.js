// Render: every pixel of Lumen Harvest — the night-sky backdrop, the HUD
// (score at top, lives in a corner, wave number), the lantern ship, the
// falling light and the title / pause / game-over screens. All art is drawn
// with canvas shapes and gradients; no image files are loaded.
import { CONFIG } from './config.js';
import { PHASE } from './world.js';

const SKY_TOP = '#12082e';
const SKY_BOTTOM = '#05030f';
const GOLD = '#ffb347';
const AZURE = '#6fd3ff';
const VIOLET = '#b06cff';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    let seed = 1234567;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    for (let i = 0; i < 130; i++) {
      this.stars.push({ x: rand() * CONFIG.width, y: rand() * CONFIG.height, r: 0.6 + rand() * 1.8, tw: rand() * Math.PI * 2, speed: 0.5 + rand() * 1.5 });
    }
    this.hills = [];
    for (let x = 0; x <= CONFIG.width; x += 80) {
      this.hills.push({ x, h: 26 + Math.sin(x * 0.011) * 14 + Math.sin(x * 0.031) * 8 });
    }
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = CONFIG.width * dpr;
    this.canvas.height = CONFIG.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  draw(world, time) {
    const ctx = this.ctx;
    ctx.save();
    if (world.shake > 0) {
      const s = world.shake * 14;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    this.drawSky(ctx, time);
    this.drawHills(ctx);
    this.drawItems(ctx, world);
    this.drawParticles(ctx, world);
    this.drawPlayer(ctx, world, time);
    this.drawFloaters(ctx, world);
    this.drawHud(ctx, world);
    if (world.phase === PHASE.TITLE) this.drawTitle(ctx, world, time);
    if (world.phase === PHASE.PAUSED) this.drawPaused(ctx);
    if (world.phase === PHASE.OVER) this.drawGameOver(ctx, world);
    if (world.waveBanner > 0 && world.phase === PHASE.PLAYING) this.drawWaveBanner(ctx, world);
    if (world.flash > 0) {
      ctx.fillStyle = `rgba(255, 240, 200, ${(world.flash * 0.5).toFixed(3)})`;
      ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    }
    ctx.restore();
  }

  drawSky(ctx, time) {
    const g = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    g.addColorStop(0, SKY_TOP);
    g.addColorStop(1, SKY_BOTTOM);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    // A low moon that watches the harvest.
    const moon = ctx.createRadialGradient(1120, 96, 8, 1120, 96, 90);
    moon.addColorStop(0, 'rgba(255, 244, 200, 0.9)');
    moon.addColorStop(0.25, 'rgba(255, 236, 170, 0.35)');
    moon.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = moon;
    ctx.fillRect(1020, 0, 200, 200);
    ctx.fillStyle = '#ffedb0';
    ctx.beginPath();
    ctx.arc(1120, 96, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(210, 180, 120, 0.5)';
    ctx.beginPath();
    ctx.arc(1110, 88, 6, 0, Math.PI * 2);
    ctx.arc(1132, 106, 4, 0, Math.PI * 2);
    ctx.fill();
    for (const s of this.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(time * s.speed + s.tw));
      ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawHills(ctx) {
    ctx.fillStyle = '#160b33';
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.height);
    for (const h of this.hills) ctx.lineTo(h.x, CONFIG.height - h.h);
    ctx.lineTo(CONFIG.width, CONFIG.height);
    ctx.closePath();
    ctx.fill();
    // Ground line the embers fall onto.
    ctx.fillStyle = '#2a1650';
    ctx.fillRect(0, CONFIG.height - 24, CONFIG.width, 24);
    ctx.fillStyle = '#4a2a7d';
    ctx.fillRect(0, CONFIG.height - 24, CONFIG.width, 3);
  }

  drawItems(ctx, world) {
    for (const it of world.items) {
      if (it.kind === 'ember') this.drawEmber(ctx, it);
      else if (it.kind === 'wisp') this.drawWisp(ctx, it);
      else if (it.kind === 'voidOrb') this.drawVoidOrb(ctx, it);
      else this.drawComet(ctx, it);
    }
  }

  glow(ctx, x, y, r, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  drawEmber(ctx, it) {
    this.glow(ctx, it.x, it.y, 34, 'rgba(255, 179, 71, 0.55)', 0.9);
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.spin);
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.moveTo(0, -it.radius);
    ctx.quadraticCurveTo(it.radius * 0.9, 0, 0, it.radius);
    ctx.quadraticCurveTo(-it.radius * 0.9, 0, 0, -it.radius);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(0, 1, it.radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawWisp(ctx, it) {
    this.glow(ctx, it.x, it.y, 30, 'rgba(111, 211, 255, 0.6)', 0.9);
    ctx.save();
    ctx.translate(it.x, it.y + Math.sin(it.wobble) * 3);
    ctx.fillStyle = AZURE;
    ctx.beginPath();
    ctx.arc(0, 0, it.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#dff6ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, it.radius * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawVoidOrb(ctx, it) {
    this.glow(ctx, it.x, it.y, 40, 'rgba(176, 108, 255, 0.5)', 0.85);
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.fillStyle = '#1c0b33';
    ctx.beginPath();
    ctx.arc(0, 0, it.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = VIOLET;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = VIOLET;
    ctx.beginPath();
    ctx.arc(-5, -4, 3, 0, Math.PI * 2);
    ctx.arc(5, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff5a7a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 7);
    ctx.lineTo(6, 7);
    ctx.stroke();
    ctx.restore();
  }

  drawComet(ctx, it) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(Math.atan2(it.vy, it.vx));
    const tail = ctx.createLinearGradient(-70, 0, 0, 0);
    tail.addColorStop(0, 'rgba(255, 224, 102, 0)');
    tail.addColorStop(1, 'rgba(255, 224, 102, 0.9)');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(-70, -6);
    ctx.lineTo(0, -12);
    ctx.lineTo(0, 12);
    ctx.lineTo(-70, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    this.glow(ctx, it.x, it.y, 36, 'rgba(255, 224, 102, 0.7)', 0.9);
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(it.x, it.y, it.radius * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  drawParticles(ctx, world) {
    for (const p of world.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawPlayer(ctx, world, time) {
    const x = world.playerX;
    const y = CONFIG.playerY + world.playerBob;
    const blink = world.graceTimer > 0 && Math.floor(time * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.45;
    // Lantern glow that marks the catch zone.
    this.glow(ctx, x, y - 6, 110, 'rgba(255, 200, 90, 0.30)', 0.9);
    ctx.globalAlpha = blink ? 0.45 : 1;
    // Ship hull: a little brass lantern-boat.
    ctx.fillStyle = '#7a4a1f';
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 8);
    ctx.quadraticCurveTo(x, y + 30, x + 34, y + 8);
    ctx.lineTo(x + 24, y - 2);
    ctx.lineTo(x - 24, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c98a3a';
    ctx.fillRect(x - 24, y - 4, 48, 5);
    // The lantern itself.
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(x - 13, y - 34, 26, 30);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x - 9, y - 30, 18, 22);
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath();
    ctx.arc(x, y - 19, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a3a';
    ctx.fillRect(x - 15, y - 38, 30, 5);
    ctx.fillRect(x - 15, y - 4, 30, 4);
    // Little flame above the lantern.
    const flick = Math.sin(time * 9) * 2;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(x, y - 52 - flick);
    ctx.quadraticCurveTo(x + 7, y - 42, x, y - 38);
    ctx.quadraticCurveTo(x - 7, y - 42, x, y - 52 - flick);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  drawFloaters(ctx, world) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px system-ui, sans-serif';
    for (const f of world.floaters) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  drawHud(ctx, world) {
    const hud = world.hud();
    // Top bar.
    ctx.fillStyle = 'rgba(8, 4, 24, 0.55)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.hudHeight);
    ctx.fillStyle = 'rgba(255, 179, 71, 0.35)';
    ctx.fillRect(0, CONFIG.hudHeight, CONFIG.width, 2);
    // Lives / credits, top-left.
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = '#cbb8ff';
    ctx.fillText('LIVES', 24, 24);
    for (let i = 0; i < CONFIG.startLives; i++) {
      const x = 30 + i * 30;
      const y = 44;
      ctx.fillStyle = i < hud.lives ? '#ffb347' : 'rgba(255, 255, 255, 0.18)';
      ctx.beginPath();
      ctx.moveTo(x, y - 9);
      ctx.quadraticCurveTo(x + 7, y + 1, x, y + 8);
      ctx.quadraticCurveTo(x - 7, y + 1, x, y - 9);
      ctx.fill();
    }
    ctx.fillStyle = '#cbb8ff';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`CREDITS ${hud.lives}`, 24, 62 - 8 + 8);
    // Score, top-centre.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8f7fd0';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('SCORE', CONFIG.width / 2, 20);
    ctx.fillStyle = '#fff6d8';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(String(hud.score).padStart(6, '0'), CONFIG.width / 2, 52);
    // Combo meter under the score.
    if (hud.combo > 1) {
      ctx.fillStyle = '#ffd34d';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText(`COMBO x${hud.combo}`, CONFIG.width / 2, CONFIG.hudHeight + 22);
      ctx.fillStyle = 'rgba(255, 211, 77, 0.25)';
      ctx.fillRect(CONFIG.width / 2 - 50, CONFIG.hudHeight + 30, 100, 5);
      ctx.fillStyle = '#ffd34d';
      ctx.fillRect(CONFIG.width / 2 - 50, CONFIG.hudHeight + 30, 100 * (hud.combo / CONFIG.maxCombo), 5);
    }
    // Wave, top-right.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8f7fd0';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('WAVE', CONFIG.width - 24, 20);
    ctx.fillStyle = '#fff6d8';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(String(hud.wave), CONFIG.width - 24, 52);
    ctx.fillStyle = '#cbb8ff';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`BEST ${Math.max(hud.best, hud.score)}`, CONFIG.width - 24, CONFIG.hudHeight + 22);
    ctx.textAlign = 'left';
  }

  panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(10, 5, 28, 0.82)';
    ctx.strokeStyle = 'rgba(255, 179, 71, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.stroke();
  }

  drawTitle(ctx, world, time) {
    ctx.fillStyle = 'rgba(5, 3, 15, 0.45)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    this.panel(ctx, 340, 130, 600, 440);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('A LANTERN ARCADE GAME', 640, 178);
    ctx.fillStyle = '#fff6d8';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('LUMEN', 640, 248);
    ctx.fillText('HARVEST', 640, 312);
    ctx.fillStyle = '#cbb8ff';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Catch the falling embers. Dodge the void orbs.', 640, 352);
    ctx.fillText('Chain catches to raise your combo up to x5.', 640, 380);
    ctx.fillStyle = '#6fd3ff';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('← → or A / D or MOUSE to steer    •    P pause    •    M mute', 640, 424);
    const pulse = 0.65 + 0.35 * Math.sin(time * 4);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('CLICK OR PRESS SPACE TO PLAY', 640, 486);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#8f7fd0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Ember +10   •   Wisp +25   •   Golden comet +50   •   Void orb costs a life', 640, 528);
    ctx.textAlign = 'left';
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(5, 3, 15, 0.6)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6d8';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText('PAUSED', 640, 350);
    ctx.fillStyle = '#cbb8ff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Press P or click to keep playing', 640, 392);
    ctx.textAlign = 'left';
  }

  drawGameOver(ctx, world) {
    ctx.fillStyle = 'rgba(5, 3, 15, 0.62)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    this.panel(ctx, 380, 140, 520, 430);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff7a7a';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('THE LAST FLAME WENT OUT', 640, 188);
    ctx.fillStyle = '#fff6d8';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText('GAME OVER', 640, 252);
    ctx.fillStyle = '#cbb8ff';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(world.deathReason || '', 640, 290);
    ctx.fillStyle = '#8f7fd0';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('FINAL SCORE', 640, 336);
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(String(world.score), 640, 404);
    ctx.fillStyle = '#fff6d8';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`Wave ${world.wave}  •  ${world.catches} catches  •  Best ${Math.max(world.best, world.score)}`, 640, 446);
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', 640, 512);
    ctx.textAlign = 'left';
  }

  drawWaveBanner(ctx, world) {
    const a = Math.min(1, world.waveBanner);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(`WAVE ${world.wave}`, CONFIG.width / 2, 170);
    ctx.fillStyle = '#fff6d8';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('The night falls faster now', CONFIG.width / 2, 202);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
}
