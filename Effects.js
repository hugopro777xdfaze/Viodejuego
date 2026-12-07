/** Floating text, emoji particles and screen shake. */
class Effects {
  constructor() { this.texts = []; this.particles = []; this.shakeTime = 0; }
  addText(text, x, y, color = '#fff') { this.texts.push({ text, x, y, color, life: 1.6 }); }
  burst(x, y, emoji, count = 6) {
    for (let i = 0; i < count; i++) this.particles.push({ x, y, emoji, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 80, life: 0.9 });
  }
  shake(time = 0.3) { this.shakeTime = time; }
  update(dt) {
    this.texts.forEach(t => { t.y -= 25 * dt; t.life -= dt; });
    this.particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; p.life -= dt; });
    this.texts = this.texts.filter(t => t.life > 0);
    this.particles = this.particles.filter(p => p.life > 0);
    this.shakeTime = Math.max(0, this.shakeTime - dt);
  }
  applyShake(ctx) { if (this.shakeTime > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8); }
  draw(ctx) {
    ctx.textAlign = 'center'; ctx.font = '18px serif';
    this.particles.forEach(p => { ctx.globalAlpha = Math.min(1, p.life * 1.5); ctx.fillText(p.emoji, p.x, p.y); });
    ctx.font = 'bold 15px monospace';
    this.texts.forEach(t => { ctx.globalAlpha = Math.min(1, t.life); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); });
    ctx.globalAlpha = 1;
  }
}
