// pickups.js — the two rare gifts of the garden. A dewdrop mends a
// lost wing; a moonpetal wraps the moth in moonshield for eight
// seconds, so bats bounce off it. Both drift in slowly and vanish
// if ignored.
export class Pickups {
  constructor(rng, bounds) {
    this.rng = rng;
    this.bounds = bounds;
    this.list = [];
    this.dewTimer = 14;
    this.petalTimer = 24;
  }

  reset() {
    this.list = [];
    this.dewTimer = 12 + this.rng() * 6;
    this.petalTimer = 20 + this.rng() * 8;
  }

  update(dt, moth, onCollect) {
    this.dewTimer -= dt;
    this.petalTimer -= dt;
    if (this.dewTimer <= 0) {
      this.spawn('dew');
      this.dewTimer = 16 + this.rng() * 8;
    }
    if (this.petalTimer <= 0) {
      this.spawn('petal');
      this.petalTimer = 24 + this.rng() * 10;
    }
    for (const p of this.list) {
      p.age += dt;
      p.bob += dt * 2;
      const d = Math.hypot(moth.x - p.x, moth.y - p.y);
      if (d < 22 + moth.radius) {
        p.taken = true;
        onCollect(p);
      }
    }
    this.list = this.list.filter((p) => !p.taken && p.age < p.life);
  }

  spawn(kind) {
    const m = 80;
    this.list.push({
      kind,
      x: m + this.rng() * (this.bounds.w - 2 * m),
      y: 90 + this.rng() * (this.bounds.h - 180),
      age: 0,
      life: 12,
      bob: this.rng() * Math.PI * 2,
    });
  }

  draw(ctx, time) {
    for (const p of this.list) {
      const y = p.y + Math.sin(p.bob) * 4;
      const fade = p.age > p.life - 2 ? Math.max(0, (p.life - p.age) / 2) : 1;
      ctx.save();
      ctx.translate(p.x, y);
      ctx.globalAlpha = fade;
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
      if (p.kind === 'dew') {
        glow.addColorStop(0, 'rgba(140, 220, 255, 0.55)');
        glow.addColorStop(1, 'rgba(140, 220, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9fdcff';
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.quadraticCurveTo(9, 0, 0, 10);
        ctx.quadraticCurveTo(-9, 0, 0, -11);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(-3, -3, 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        glow.addColorStop(0, 'rgba(190, 160, 255, 0.55)');
        glow.addColorStop(1, 'rgba(190, 160, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cdb4ff';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 7, Math.sin(a) * 7, 6, 3.4, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f3e9ff';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
