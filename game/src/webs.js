// webs.js — spider webs, the slow hazard. From Night 2 a web hangs
// in the garden; flying through it drags the moth to half speed for
// a couple of seconds. Webs fade on their own, so the garden never
// fills up with them.
export class Webs {
  constructor(rng, bounds) {
    this.rng = rng;
    this.bounds = bounds;
    this.list = [];
    this.spawnTimer = 0;
  }

  reset() {
    this.list = [];
    this.spawnTimer = 6;
  }

  setNight(night) {
    this.night = night;
  }

  update(dt, moth) {
    this.spawnTimer -= dt;
    if (this.night >= 2 && this.spawnTimer <= 0 && this.list.length < 2 + this.night) {
      const m = 90;
      this.list.push({
        x: m + this.rng() * (this.bounds.w - 2 * m),
        y: 90 + this.rng() * (this.bounds.h - 180),
        r: 42 + this.rng() * 18,
        age: 0,
        life: 18 + this.rng() * 6,
        phase: this.rng() * Math.PI * 2,
      });
      this.spawnTimer = 7 + this.rng() * 4;
    }
    for (const w of this.list) {
      w.age += dt;
      const d = Math.hypot(moth.x - w.x, moth.y - w.y);
      if (d < w.r && moth.slowed <= 0) moth.slowed = 2;
    }
    this.list = this.list.filter((w) => w.age < w.life);
  }

  draw(ctx, time) {
    for (const w of this.list) {
      const fade = w.age > w.life - 3 ? Math.max(0, (w.life - w.age) / 3) : 1;
      const shimmer = 0.5 + 0.3 * Math.sin(time * 1.5 + w.phase);
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.globalAlpha = fade * shimmer;
      ctx.strokeStyle = 'rgba(220, 225, 255, 0.85)';
      ctx.lineWidth = 1.2;
      // Radial threads.
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * w.r, Math.sin(a) * w.r);
        ctx.stroke();
      }
      // Concentric rings, sagging slightly.
      for (let ring = 1; ring <= 3; ring++) {
        const r = (w.r / 3) * ring;
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const rr = r * (1 + 0.08 * Math.sin(a * 3 + w.phase));
          const px = Math.cos(a) * rr;
          const py = Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
