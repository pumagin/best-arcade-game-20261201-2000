// moth.js — the player: a little luna moth with soft momentum, a
// flapping pair of wings and a glow. It steers toward the keys or the
// pointer, never leaves the garden, and carries the wings (lives),
// the combo and the moonshield timer.
export class Moth {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2; // faces up at rest
    this.flap = 0; // wing-flap phase
    this.radius = 13;
    this.wings = 3;
    this.maxWings = 3;
    this.invulnerable = 0; // seconds of post-hit grace
    this.shield = 0; // seconds of moonshield left
    this.slowed = 0; // seconds of web-slow left
    this.combo = 0;
    this.comboTimer = 0;
    this.bestCombo = 0;
  }

  get speed() {
    const base = 265;
    return this.slowed > 0 ? base * 0.45 : base;
  }

  update(dt, steer, bounds) {
    if (steer) {
      const accel = 1500;
      this.vx += steer.x * accel * dt;
      this.vy += steer.y * accel * dt;
    }
    // Gentle drag so the moth glides instead of stopping dead.
    this.vx *= Math.pow(0.12, dt);
    this.vy *= Math.pow(0.12, dt);
    const sp = Math.hypot(this.vx, this.vy);
    const max = this.speed;
    if (sp > max) {
      this.vx = (this.vx / sp) * max;
      this.vy = (this.vy / sp) * max;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    const m = 20;
    this.x = Math.max(m, Math.min(bounds.w - m, this.x));
    this.y = Math.max(m, Math.min(bounds.h - m, this.y));
    if (sp > 30) this.angle = Math.atan2(this.vy, this.vx);
    this.flap += dt * (6 + sp / 26);
    if (this.invulnerable > 0) this.invulnerable -= dt;
    if (this.shield > 0) this.shield -= dt;
    if (this.slowed > 0) this.slowed -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
  }

  sip() {
    this.combo += 1;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    this.comboTimer = 6;
    return this.combo;
  }

  draw(ctx, time) {
    const blink = this.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + Math.PI / 2);
    if (blink) ctx.globalAlpha = 0.35;

    // Moonshield halo.
    if (this.shield > 0) {
      ctx.globalAlpha = 0.5 + 0.2 * Math.sin(time * 6);
      ctx.strokeStyle = '#bfe9ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = blink ? 0.35 : 1;
    }

    // Glow under the moth.
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    glow.addColorStop(0, 'rgba(190, 230, 180, 0.35)');
    glow.addColorStop(1, 'rgba(190, 230, 180, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    // Wings: two pale-green lobes that flap with a sine.
    const flap = Math.sin(this.flap) * 0.55;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(-0.5 - flap * 0.5);
      const wing = ctx.createLinearGradient(0, 0, 26, -14);
      wing.addColorStop(0, '#d8f3c0');
      wing.addColorStop(1, '#8fce7e');
      ctx.fillStyle = wing;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(10, -26, 30, -24, 28, -6);
      ctx.bezierCurveTo(26, 4, 12, 6, 0, 2);
      ctx.closePath();
      ctx.fill();
      // Eye-spot on each wing.
      ctx.fillStyle = '#2c4a2e';
      ctx.beginPath();
      ctx.arc(17, -13, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4ffe0';
      ctx.beginPath();
      ctx.arc(17, -13, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body and antennae.
    ctx.fillStyle = '#f6f2d8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f6f2d8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-2, -10);
    ctx.quadraticCurveTo(-8, -20, -13, -22);
    ctx.moveTo(2, -10);
    ctx.quadraticCurveTo(8, -20, 13, -22);
    ctx.stroke();
    ctx.restore();
  }
}
