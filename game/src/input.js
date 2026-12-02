// Keyboard and mouse input: arrows / A-D steer the lantern ship, the mouse
// steers it directly, Space or click starts, R restarts, P pauses, M mutes.
export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.mouseX = null;
    this.mouseActive = false;
    this.pressedStart = false;
    this.pressedRestart = false;
    this.pressedPause = false;
    this.pressedMute = false;
    this.anyKey = false;

    window.addEventListener('keydown', (e) => {
      this.anyKey = true;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.right = true;
      if (e.code === 'Space' || e.code === 'Enter') this.pressedStart = true;
      if (e.code === 'KeyR') this.pressedRestart = true;
      if (e.code === 'KeyP') this.pressedPause = true;
      if (e.code === 'KeyM') this.pressedMute = true;
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.right = false;
    });
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / rect.width) * 1280;
      this.mouseActive = true;
    });
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / rect.width) * 1280;
      this.mouseActive = true;
      this.pressedStart = true;
    });
  }

  // Steering intent for this frame: -1, 0, 1 from keys, or a mouse target.
  steerTarget(currentX) {
    if (this.mouseActive && this.mouseX !== null) return this.mouseX;
    let dir = 0;
    if (this.left) dir -= 1;
    if (this.right) dir += 1;
    return currentX + dir * 10;
  }

  keysHeld() {
    return (this.left ? -1 : 0) + (this.right ? 1 : 0);
  }

  consumeStart() {
    const v = this.pressedStart;
    this.pressedStart = false;
    return v;
  }

  consumeRestart() {
    const v = this.pressedRestart;
    this.pressedRestart = false;
    return v;
  }

  consumePause() {
    const v = this.pressedPause;
    this.pressedPause = false;
    return v;
  }

  consumeMute() {
    const v = this.pressedMute;
    this.pressedMute = false;
    return v;
  }
}
