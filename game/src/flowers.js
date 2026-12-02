// flowers.js — moonflowers: the thing you collect. A flower blooms
// where the garden drops it, glows while it lives, and is sipped by
// flying through it. Each sip pays 10 points times the combo, so
// chaining flowers without a bat hit is where the score comes from.
export class Flowers {
  constructor(rng, bounds) {
    this.rng = rng;
    this.bounds = bounds;
    this.list = [];
    this.spawnTimer = 0;
    this.maxFlowers = 6;
  }

  reset() {
    this.list = [];
    this.spawnTimer = 0;
    for (let i = 0; i < 4; i++) this.spawn(true);
  }

  spawn(anywhere = false) {
    const m = 60;
    const x = m + this.rng() * (this.bounds.w - 2 * m);
    const y = 70 + this.rng() * (this.bounds.h - 140);
    this.list.push({
      x, y,
      born: 0,
      life: 11 + this.rng() * 4, // seconds before it wilts
      age: 0,
      phase: this.rng() * Math.PI * 2,
      hue: 42 + this.rng() * 14, // warm gold, slightly varied
      instant: anywhere,
    });
  }

  update(dt, moth, onSip) {
    this.spawnTimer -= dt;
    if (this.list.length < this.maxFlowers && this.spawnTimer <= 0) {
      this.spawn();
      this.spawnTimer = 1.6 + this.rng() * 1.2;
    }
    for (const f of this.list) {
      f.age += dt;
      const bloom = f.instant ? 1 : Math.min(1, f.age / 0.9);
      const r = 16 + bloom * 6;
      const d = Math.hypot(moth.x - f.x, moth.y - f.y);
      if (d < r + moth.radius && bloom > 0.6) {
        f.eaten = true;
        onSip(f);
      }
    }
    this.list = this.list.filter((f) => !f.eaten && f.age < f.life);
  }

  draw(ctx, time) {
    for (const f of this.list) {
      const bloom = f.instant ? 1 : Math.min(1, f.age / 0.9);
      const fade = f.age > f.life - 2 ? Math.max(0, (f.life - f.age) / 2) : 1;
      const pulse = 0.75 + 0.25 * Math.sin(time * 2.4 + f.phase);
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.globalAlpha = fade;

      // Halo.
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 44 * pulse);
      halo.addColorStop(0, `hsla(${f.hue}, 90%, 65%, 0.5)`);
      halo.addColorStop(1, 'rgba(255, 210, 110, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 44 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Five petals opening with the bloom.
      ctx.fillStyle = `hsl(${f.hue}, 95%, 72%)`;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(a) * 13 * bloom;
        const py = Math.sin(a) * 13 * bloom;
        ctx.beginPath();
        ctx.ellipse(px, py, 8 * bloom + 1, 5 * bloom + 1, a, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bright heart.
      ctx.fillStyle = '#fff6c8';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5 * bloom + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
