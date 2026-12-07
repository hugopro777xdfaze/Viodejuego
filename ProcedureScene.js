/** Cutscene of a clinic procedure: pain, then a before/after reveal. */
class ProcedureScene extends Minigame {
  constructor(game, proc, onDone) {
    super('CLÍNICA ESTÉTICA', 'ESPACIO para saltar', onDone);
    const p = game.player;
    this.game = game; this.proc = proc; this.applied = false; this.finished = false; this.lastHit = 0;
    this.before = Object.assign(Object.create(Object.getPrototypeOf(p)), p, { stats: { ...p.stats } });
  }

  update(dt, input) {
    super.update(dt, input);
    const p = this.game.player;
    if (this.age > 0.6 && this.age < 3 && input.wasPressed('Space')) this.age = 3;
    const hit = Math.floor(this.age * 2.5);
    if (this.age > 1.2 && this.age < 3 && hit !== this.lastHit) { this.lastHit = hit; this.game.effects.shake(0.15); this.game.audio.bad(); }
    if (this.age >= 3 && !this.applied) {
      this.applied = true;
      this.game.trackTier(() => p.applyEffects(this.proc.fx));
      p.applyEffects({ energy: this.proc.pain.energy, copium: this.proc.copium || 0 });
      p.bruise = Math.max(p.bruise, this.proc.pain.bruise); p.dizzy = this.proc.pain.dizzy;
      this.game.audio.good();
    }
    if (this.age >= 5.4 && !this.finished) { this.finished = true; this.onDone(1); }
  }

  draw(ctx) {
    this.panel(ctx);
    const p = this.game.player, t = this.age;
    if (t < 3) {
      FaceRenderer.draw(ctx, 400, 240, 230, this.before, t > 1.2 && Math.floor(t * 5) % 2 === 0);
      ctx.font = '46px serif'; ctx.textAlign = 'center';
      ctx.fillText(this.proc.tool, 400 + Math.sin(t * 8) * 70, 150 + Math.cos(t * 8) * 25);
      Draw.text(ctx, t < 1.2 ? 'Anestesia local...' : '¡Aguanta! 😖', 400, 385, { size: 16, align: 'center' });
      Draw.bar(ctx, 300, 395, 200, 10, t, 3, '#d9534f');
    } else {
      FaceRenderer.draw(ctx, 250, 240, 190, this.before); FaceRenderer.draw(ctx, 550, 240, 190, p);
      Draw.text(ctx, 'ANTES', 250, 370, { size: 16, align: 'center', color: '#9a8f7c' });
      Draw.text(ctx, 'DESPUÉS', 550, 370, { size: 16, align: 'center', color: '#6fcf97' });
      Draw.text(ctx, '→', 400, 250, { size: 40, align: 'center', color: '#e8b94a' });
      ctx.font = '26px serif'; ctx.fillText('✨', 640 + Math.sin(t * 6) * 6, 170);
      if (p.dizzy > 0) ctx.fillText('💫', 550 + Math.cos(t * 5) * 40, 130);
      Draw.text(ctx, this.proc.result, 400, 405, { size: 15, align: 'center', color: this.proc.quality === 'bad' ? '#ff6b6b' : '#f3ead8' });
    }
  }
}
