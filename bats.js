// bats.js — the hunters. Bats slide in from the garden's edge and
// steer toward the moth with a wobble, so they are readable and
// dodgeable but never trivially so. Their count and speed grow with
// the night. Touching one costs a wing — unless the moonshield is up,
// in which case the bat bounces off in a puff of sparks.
export class Bats {
  constructor(rng, bounds) {
    this.rng = rng;
    this.bounds = bounds;
    this.list = [];
    this.spawnTimer = 0;
  }

  reset() {
    this.list = [];
    this.spawnTimer = 2.2;
  }

  get countForNight() {
    return this.night;
  }

  setNight(night) {
    this.night = night;
  }

  spawn() {
    const edge = Math.floor(this.rng() * 4);
    let x;
    let y;
    if (edge === 0) { x = -30; y = 60 + this.rng() * (this.bounds.h - 120); }
    else if (edge === 1) { x = this.bounds.w + 30; y = 60 + this.rng() * (this.bounds.h - 120); }
    else if (edge === 2) { x = 40 + this.rng() * (this.bounds.w - 80); y = -30; }
    else { x = 40 + this.rng() * (this.bounds.w - 80); y = this.bounds.h + 30; }
    const speed = 85 + this.night * 12 + this.rng() * 25;
    this.list.push({
      x, y,
      vx: 0, vy: 0,
      speed,
      radius: 15,
      phase: this.rng() * Math.PI * 2,
      flap: this.rng() * Math.PI * 2,
      age: 0,
      wobble: 60 + this.rng() * 40,
    });
  }

  update(dt, moth, onHit, onBounce) {
    this.spawnTimer -= dt;
    const interval = Math.max(0.9, 2.6 - this.night * 0.28);
    const cap = Math.min(3 + this.night, 9);
    if (this.spawnTimer <= 0 && this.list.length < cap) {
      this.spawn();
      this.spawnTimer = interval * (0.7 + this.rng() * 0.6);
    }
    for (const b of this.list) {
      b.age += dt;
      b.flap += dt * 16;
      // Steer at the moth, plus a sideways sine wobble.
      const dx = moth.x - b.x;
      const dy = moth.y - b.y;
      const d = Math.hypot(dx, dy) || 1;
      const wob = Math.sin(b.age * 3 + b.phase) * b.wobble;
      const px = -dy / d;
      const py = dx / d;
      const tx = (dx / d) * b.speed + px * wob;
      const ty = (dy / d) * b.speed + py * wob;
      b.vx += (tx - b.vx) * Math.min(1, dt * 2.2);
      b.vy += (ty - b.vy) * Math.min(1, dt * 2.2);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const dd = Math.hypot(moth.x - b.x, moth.y - b.y);
      if (dd < b.radius + moth.radius - 4) {
        if (moth.shield > 0) {
          b.bounced = true;
          onBounce(b);
        } else if (moth.invulnerable <= 0) {
          onHit(b);
        }
      }
      // A bat that flew far past the garden turns back in from the edge.
      if (b.x < -120 || b.x > this.bounds.w + 120 || b.y < -120 || b.y > this.bounds.h + 120) {
        b.gone = true;
      }
    }
    this.list = this.list.filter((b) => !b.bounced && !b.gone);
  }

  draw(ctx, time) {
    for (const b of this.list) {
      const flap = Math.sin(b.flap) * 0.6;
      const ang = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      // Wings, flapping.
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(1, side);
        ctx.rotate(flap * 0.7);
        ctx.fillStyle = '#4a3a5e';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-12, -16, -24, -8);
        ctx.quadraticCurveTo(-14, -2, -6, 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Body and ears.
      ctx.fillStyle = '#2e2340';
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-7, -4);
      ctx.lineTo(-10, -12);
      ctx.lineTo(-4, -7);
      ctx.moveTo(7, -4);
      ctx.lineTo(10, -12);
      ctx.lineTo(4, -7);
      ctx.fill();
      // Glowing eyes — the thing to watch for in the dark.
      ctx.fillStyle = '#ff5d5d';
      ctx.beginPath();
      ctx.arc(5, -2.5, 1.8, 0, Math.PI * 2);
      ctx.arc(5, 2.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
