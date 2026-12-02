// Synthesised sound effects through WebAudio: no audio files, no network.
// Every effect is a short oscillator envelope, so the game stays silent
// until the player first interacts (browsers require a gesture to start audio).
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
  }

  ensure() {
    if (!this.ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, duration, type, volume, slideTo) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Catch blip: pitch climbs with the combo, so a hot streak sounds hot.
  playCatch(combo) {
    const base = 520 + combo * 70;
    this.tone(base, 0.12, 'sine', 0.22, base * 1.6);
    this.tone(base * 2, 0.08, 'triangle', 0.08, base * 2.4);
  }

  playWisp() {
    this.tone(880, 0.18, 'sine', 0.2, 1320);
    this.tone(1760, 0.12, 'sine', 0.08, 2200);
  }

  playComet() {
    this.tone(300, 0.3, 'sawtooth', 0.16, 1200);
    this.tone(1200, 0.2, 'sine', 0.14, 2400);
  }

  playHit() {
    this.tone(160, 0.35, 'sawtooth', 0.3, 55);
    this.tone(90, 0.3, 'square', 0.14, 40);
  }

  playMiss() {
    this.tone(240, 0.16, 'triangle', 0.12, 140);
  }

  playWave() {
    [523, 659, 784].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.22, 'triangle', 0.18), i * 90);
    });
  }

  playGameOver() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.4, 'triangle', 0.2), i * 160);
    });
  }

  playStart() {
    [262, 392, 523, 784].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.16, 'triangle', 0.16), i * 70);
    });
  }
}
