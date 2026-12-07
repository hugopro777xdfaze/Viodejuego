/** Generated sound effects and a looping background track (Web Audio API). M toggles mute. */
class AudioManager {
  constructor() { this.ctx = null; this.muted = false; this.timer = null; this.beat = 0; }

  play(freq, dur = 0.12, type = 'square', vol = 0.04) {
    if (this.muted) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.value = freq; g.gain.value = vol; g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + dur);
      o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime + dur);
    } catch (e) { /* audio unavailable */ }
  }

  startMusic() {
    if (this.timer) return;
    const bass = [110, 110, 87.3, 98], lead = [440, 523, 659, 523, 587, 523, 440, 392];
    this.timer = setInterval(() => {
      const b = this.beat++;
      if (b % 8 === 0) this.play(bass[(b / 8) % 4 | 0], 0.7, 'triangle', 0.06);
      if (b % 2 === 0) this.play(lead[(b / 2) % 8 | 0] * (b % 32 < 16 ? 1 : 0.75), 0.22, 'square', 0.012);
    }, 190);
  }

  toggleMute() { this.muted = !this.muted; }
  click() { this.play(440, 0.05); }
  good() { this.play(660); setTimeout(() => this.play(880), 90); }
  bad() { this.play(150, 0.25, 'sawtooth'); }
}
