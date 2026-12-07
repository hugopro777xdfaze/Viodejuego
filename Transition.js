/** Fade-to-black day card shown between days. */
class Transition {
  constructor() { this.active = false; this.t = 0; }
  start(title, subtitle, onMid, onEnd) {
    Object.assign(this, { title, subtitle, onMid, onEnd, t: 0, mid: false, active: true });
  }
  update(dt) {
    if (!this.active) return;
    this.t += dt;
    if (!this.mid && this.t >= 0.5) { this.mid = true; if (this.onMid) this.onMid(); }
    if (this.t >= 2.6) { this.active = false; if (this.onEnd) this.onEnd(); }
  }
  get alpha() { return this.t < 0.5 ? this.t / 0.5 : this.t < 2.1 ? 1 : Math.max(0, 1 - (this.t - 2.1) / 0.5); }
  draw(ctx) {
    if (!this.active) return;
    const a = this.alpha;
    ctx.fillStyle = `rgba(6,4,3,${a})`; ctx.fillRect(0, 0, 800, 560);
    ctx.globalAlpha = Math.min(1, a * (this.t > 0.6 ? 1 : 0));
    Draw.text(ctx, this.title, 400, 260, { size: 54, color: '#e8b94a', align: 'center' });
    Draw.text(ctx, this.subtitle, 400, 305, { size: 18, color: '#f3ead8', align: 'center' });
    ctx.globalAlpha = 1;
  }
}
