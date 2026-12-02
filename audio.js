// audio.js — every sound is a small WebAudio oscillator phrase, made up
// on the spot. No audio files, no network. The context is created lazily
// on the first user gesture (browsers demand that) and stays silent
// until then; M toggles mute.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.14;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.14;
    return this.muted;
  }

  // One soft note: a sine with a quick attack and a falling tail.
  note(freq, startIn, dur, type = 'sine', vol = 1) {
    if (!this.ctx || !this.master || this.muted) return;
    const t0 = this.ctx.currentTime + startIn;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.5 * vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  sip(combo) {
    // A rising two-note chime; the higher the combo, the higher it sings.
    const base = 620 * Math.pow(1.0595, Math.min(combo, 12));
    this.note(base, 0, 0.16);
    this.note(base * 1.5, 0.07, 0.22);
  }

  hurt() {
    this.note(140, 0, 0.28, 'square', 0.8);
    this.note(90, 0.05, 0.3, 'triangle', 0.9);
  }

  shield() {
    this.note(880, 0, 0.12);
    this.note(1174, 0.08, 0.18);
    this.note(1568, 0.16, 0.26);
  }

  heal() {
    this.note(523, 0, 0.14);
    this.note(784, 0.09, 0.2);
  }

  nightClear() {
    [523, 659, 784, 1046].forEach((f, i) => this.note(f, i * 0.09, 0.3));
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => this.note(f, i * 0.16, 0.34, 'triangle', 0.9));
  }

  start() {
    this.note(440, 0, 0.12);
    this.note(660, 0.08, 0.2);
  }
}
