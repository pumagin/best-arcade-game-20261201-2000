// particles.js — sparks, drifting spores and floating score text.
// Purely cosmetic; nothing here touches the score or the rules.
export class Particles {
  constructor() {
    this.list = [];
    this.texts = [];
  }

  burst(x, y, color, count, speed = 120, life = 0.7, size = 3) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      this.list.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: life * (0.6 + Math.random() * 0.6),
        age: 0,
        size: size * (0.6 + Math.random() * 0.8),
        color,
      });
    }
  }

  // A slow ambient mote that drifts up through the garden.
  spore(x, y) {
    this.list.push({
      x, y,
      vx: (Math.random() - 0.5) * 8,
      vy: -8 - Math.random() * 14,
      life: 5 + Math.random() * 3,
      age: 0,
      size: 1.5 + Math.random() * 1.5,
      color: 'rgba(200, 220, 255, 0.5)',
      drift: true,
    });
  }

  popup(x, y, text, color = '#ffe9a3') {
    this.texts.push({ x, y, text, color, age: 0, life: 1.1 });
  }

  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (!p.drift) {
        p.vx *= 0.96;
        p.vy *= 0.96;
      }
    }
    this.list = this.list.filter((p) => p.age < p.life);
    for (const t of this.texts) {
      t.age += dt;
      t.y -= 34 * dt;
    }
    this.texts = this.texts.filter((t) => t.age < t.life);
  }

  draw(ctx) {
    for (const p of this.list) {
      const k = 1 - p.age / p.life;
      ctx.globalAlpha = Math.max(0, k);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * k + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px "Trebuchet MS", system-ui, sans-serif';
    for (const t of this.texts) {
      const k = 1 - t.age / t.life;
      ctx.globalAlpha = Math.min(1, k * 1.6);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}
