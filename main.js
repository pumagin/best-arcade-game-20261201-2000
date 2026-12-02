// main.js — Mothlight: the game loop, the state machine (title, play,
// night-clear, paused, game over), the night garden backdrop, screen
// shake, and the ?shot= states the screenshots are taken from.
// One rule learned in ten seconds: sip flowers, dodge bats.
import { pickRng } from './rng.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Particles } from './particles.js';
import { Moth } from './moth.js';
import { Flowers } from './flowers.js';
import { Bats } from './bats.js';
import { Webs } from './webs.js';
import { Pickups } from './pickups.js';
import { Hud } from './hud.js';

export const GAME_W = 960;
export const GAME_H = 540;
const NIGHT_LENGTH = 45;

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.bounds = { w: GAME_W, h: GAME_H };
    this.query = new URLSearchParams(window.location.search);
    this.rng = pickRng(this.query);
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.particles = new Particles();
    this.hud = new Hud();
    this.state = 'title';
    this.time = 0;
    this.score = 0;
    this.best = 0;
    this.night = 1;
    this.nightTime = 0;
    this.nightLength = NIGHT_LENGTH;
    this.lastBonus = 0;
    this.sipped = 0;
    this.shake = 0;
    this.bannerTimer = 0;
    this.stars = [];
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: this.rng() * GAME_W,
        y: this.rng() * GAME_H * 0.7,
        r: 0.5 + this.rng() * 1.4,
        phase: this.rng() * Math.PI * 2,
        speed: 0.5 + this.rng() * 1.5,
      });
    }
    this.moth = new Moth(GAME_W / 2, GAME_H / 2 + 60);
    this.flowers = new Flowers(this.rng, this.bounds);
    this.bats = new Bats(this.rng, this.bounds);
    this.webs = new Webs(this.rng, this.bounds);
    this.pickups = new Pickups(this.rng, this.bounds);
    this.applyShotMode();
    // A hook for automated play-testing only: the page never reads it.
    window.__mothlight = this;
  }

  // ?shot=start|play|night3|end (with ?seed=) stages a fixed scene so
  // screenshots are reproducible. A normal visit shows the title.
  applyShotMode() {
    const shot = this.query.get('shot');
    if (!shot) return;
    if (shot === 'play') this.stagePlay(1, 120, 3, 2);
    else if (shot === 'night3') this.stagePlay(3, 480, 5, 1);
    else if (shot === 'end') this.stageEnd(640, 4, 9, 31);
    // 'start' (or anything else) leaves the title screen as it is.
  }

  stagePlay(night, score, combo, wings) {
    this.startGame();
    this.night = night;
    this.score = score;
    this.moth.combo = combo;
    this.moth.comboTimer = 5;
    this.moth.bestCombo = Math.max(this.moth.bestCombo, combo);
    this.moth.wings = wings;
    this.nightTime = 12;
    this.bats.setNight(night);
    this.webs.setNight(night);
    // A busy, readable scene: flowers blooming, bats mid-flight.
    this.flowers.reset();
    this.bats.reset();
    for (let i = 0; i < Math.min(2 + night, 6); i++) this.bats.spawn();
    if (night >= 2) {
      this.webs.list.push({ x: 220, y: 380, r: 55, age: 2, life: 24, phase: 1 });
      this.webs.list.push({ x: 760, y: 180, r: 48, age: 1, life: 24, phase: 2.5 });
    }
    this.pickups.list.push({ kind: 'dew', x: 700, y: 420, age: 1, life: 12, bob: 0 });
  }

  stageEnd(score, night, combo, sipped) {
    this.state = 'over';
    this.score = score;
    this.best = score;
    this.night = night;
    this.moth.bestCombo = combo;
    this.moth.wings = 0;
    this.sipped = sipped;
    this.moth.x = GAME_W / 2;
    this.moth.y = GAME_H / 2 + 40;
  }

  startGame() {
    this.state = 'play';
    this.score = 0;
    this.night = 1;
    this.nightTime = 0;
    this.sipped = 0;
    this.lastBonus = 0;
    this.shake = 0;
    this.moth = new Moth(GAME_W / 2, GAME_H / 2 + 60);
    this.flowers.reset();
    this.bats.reset();
    this.bats.setNight(1);
    this.webs.reset();
    this.webs.setNight(1);
    this.pickups.reset();
    this.particles = new Particles();
    this.sounds.start();
  }

  nextNight() {
    this.night += 1;
    this.nightTime = 0;
    this.bats.setNight(this.night);
    this.webs.setNight(this.night);
    this.state = 'banner';
    this.bannerTimer = 2.6;
    this.lastBonus = 50 * (this.night - 1);
    this.score += this.lastBonus;
    this.sounds.nightClear();
  }

  gameOver() {
    this.state = 'over';
    if (this.score > this.best) this.best = this.score;
    this.sounds.gameOver();
  }

  onSip(flower) {
    const combo = this.moth.sip();
    const gained = 10 * Math.max(1, combo);
    this.score += gained;
    this.sipped += 1;
    this.particles.burst(flower.x, flower.y, '#ffd76e', 14, 130, 0.6, 3);
    this.particles.popup(flower.x, flower.y - 14, `+${gained}`, combo > 2 ? '#ffb85c' : '#ffe9a3');
    this.sounds.sip(combo);
  }

  onBatHit(bat) {
    this.moth.wings -= 1;
    this.moth.combo = 0;
    this.moth.comboTimer = 0;
    this.moth.invulnerable = 2;
    this.shake = 10;
    // Knock the moth away from the bat so the next hit is not instant.
    const dx = this.moth.x - bat.x;
    const dy = this.moth.y - bat.y;
    const d = Math.hypot(dx, dy) || 1;
    this.moth.vx = (dx / d) * 320;
    this.moth.vy = (dy / d) * 320;
    this.particles.burst(this.moth.x, this.moth.y, '#ff8d7a', 18, 180, 0.7, 3.5);
    this.sounds.hurt();
    if (this.moth.wings <= 0) this.gameOver();
  }

  onBatBounce(bat) {
    this.particles.burst(bat.x, bat.y, '#bfe9ff', 16, 170, 0.6, 3);
    this.score += 5;
    this.particles.popup(bat.x, bat.y - 16, '+5', '#bfe9ff');
    this.sounds.shield();
  }

  onPickup(p) {
    if (p.kind === 'dew') {
      if (this.moth.wings < this.moth.maxWings) this.moth.wings += 1;
      this.score += 15;
      this.particles.popup(p.x, p.y - 16, '+1 WING', '#9fdcff');
      this.sounds.heal();
    } else {
      this.moth.shield = 8;
      this.score += 15;
      this.particles.popup(p.x, p.y - 16, 'MOONSHIELD!', '#cdb4ff');
      this.sounds.shield();
    }
    this.particles.burst(p.x, p.y, '#ffffff', 12, 120, 0.5, 2.5);
  }

  update(dt) {
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);

    if (this.state === 'title') {
      if (this.input.consume('enter') || this.input.consume(' ') || this.input.consume('click')) {
        this.sounds.unlock();
        this.startGame();
      }
      this.input.clearPressed();
      this.particles.update(dt);
      return;
    }

    if (this.state === 'over') {
      if (this.input.consume('r') || this.input.consume('enter') || this.input.consume(' ') || this.input.consume('click')) {
        this.sounds.unlock();
        this.startGame();
      }
      this.input.clearPressed();
      this.particles.update(dt);
      return;
    }

    if (this.input.consume('p')) {
      this.state = this.state === 'paused' ? 'play' : 'paused';
      this.input.clearPressed();
    }
    if (this.input.consume('m')) {
      this.sounds.toggleMute();
      this.input.clearPressed();
    }
    if (this.state === 'paused') return;

    if (this.state === 'banner') {
      this.bannerTimer -= dt;
      this.particles.update(dt);
      if (this.bannerTimer <= 0) this.state = 'play';
      return;
    }

    // --- playing ---
    this.nightTime += dt;
    if (this.nightTime >= this.nightLength) this.nextNight();

    // Steering: keys win over the mouse; the mouse steers only when
    // it moved recently and no key is held.
    let steer = this.input.keyVector();
    if (!steer && this.input.mouse.active) {
      const dx = this.input.mouse.x - this.moth.x;
      const dy = this.input.mouse.y - this.moth.y;
      const d = Math.hypot(dx, dy);
      if (d > 12) steer = { x: dx / d, y: dy / d };
    }
    this.moth.update(dt, steer, this.bounds);
    this.flowers.update(dt, this.moth, (f) => this.onSip(f));
    this.bats.update(dt, this.moth, (b) => this.onBatHit(b), (b) => this.onBatBounce(b));
    this.webs.update(dt, this.moth);
    this.pickups.update(dt, this.moth, (p) => this.onPickup(p));
    this.particles.update(dt);
    if (Math.random() < dt * 1.2) {
      this.particles.spore(this.rng() * GAME_W, GAME_H + 6);
    }
  }

  drawBackground(ctx) {
    // Night sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GAME_H);
    sky.addColorStop(0, '#0a1030');
    sky.addColorStop(0.55, '#141b3d');
    sky.addColorStop(1, '#1d2b1e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GAME_W, GAME_H);

    // The moon, high and calm.
    const moon = ctx.createRadialGradient(790, 78, 6, 790, 78, 90);
    moon.addColorStop(0, 'rgba(255, 246, 200, 0.9)');
    moon.addColorStop(0.25, 'rgba(255, 246, 200, 0.28)');
    moon.addColorStop(1, 'rgba(255, 246, 200, 0)');
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(790, 78, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6c8';
    ctx.beginPath();
    ctx.arc(790, 78, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(210, 200, 160, 0.5)';
    ctx.beginPath();
    ctx.arc(782, 70, 5, 0, Math.PI * 2);
    ctx.arc(798, 86, 4, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling stars.
    for (const s of this.stars) {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
      ctx.globalAlpha = tw;
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Grass silhouettes along the bottom.
    ctx.fillStyle = '#0c1a12';
    ctx.beginPath();
    ctx.moveTo(0, GAME_H);
    for (let x = 0; x <= GAME_W; x += 24) {
      const h = 14 + 10 * Math.sin(x * 0.021 + 1.7) + 6 * Math.sin(x * 0.047);
      ctx.lineTo(x, GAME_H - h);
    }
    ctx.lineTo(GAME_W, GAME_H);
    ctx.closePath();
    ctx.fill();
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }
    this.drawBackground(ctx);
    this.webs.draw(ctx, this.time);
    this.flowers.draw(ctx, this.time);
    this.pickups.draw(ctx, this.time);
    this.bats.draw(ctx, this.time);
    this.particles.draw(ctx);
    if (this.state !== 'over') this.moth.draw(ctx, this.time);

    if (this.state === 'title') this.hud.drawTitle(ctx, this, this.time);
    else if (this.state === 'over') this.hud.drawGameOver(ctx, this);
    else {
      this.hud.drawBar(ctx, this, this.time);
      if (this.state === 'banner') this.hud.drawNightClear(ctx, this);
      if (this.state === 'paused') this.hud.drawPaused(ctx, this);
    }
    ctx.restore();
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    this.update(dt);
    this.draw();
  }

  run() {
    this.last = performance.now();
    const loop = (now) => {
      this.frame(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
game.run();
