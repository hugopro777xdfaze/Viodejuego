/** Animated cutscene: a hammer hits the player's face. Shows why it is a bad idea. */
class BonesmashScene extends Minigame {
  constructor(game, onDone) {
    super('BONESMASHING', 'Mala idea...', onDone);
    this.game = game; this.hits = 0; this.maxHits = 3; this.phase = 0; this.t = 0;
    this.lucky = Math.random() < 0.1; this.finished = false;
  }

  update(dt) {
    this.t += dt;
    const player = this.game.player;
    if (this.phase === 0 && this.t > 0.7) { this.phase = 1; this.t = 0; }
    else if (this.phase === 1 && this.t > 0.15) {
      this.phase = 2; this.t = 0; this.hits++;
      this.game.effects.shake(0.3); this.game.audio.bad();
      if (!this.lucky) player.bruise = Math.min(1, player.bruise + 0.34);
    } else if (this.phase === 2 && this.t > 0.5) {
      this.phase = this.hits >= this.maxHits ? 3 : 0; this.t = 0;
    } else if (this.phase === 3 && this.t > 1.8 && !this.finished) {
      this.finished = true; this.onDone(this.lucky ? 1 : 0);
    }
  }

  hammerAngle() {
    if (this.phase === 0) return -0.3 - (this.t / 0.7) * 0.4;
    if (this.phase === 1) return -0.7 + (this.t / 0.15) * 1.5;
    return 0.8;
  }

  draw(ctx) {
    const player = this.game.player;
    ctx.fillStyle = '#1a1015'; ctx.fillRect(0, 0, 800, 480);
    FaceRenderer.draw(ctx, 400, 250, 280, player, this.phase === 2 && this.t < 0.3);
    if (this.phase < 3) {
      ctx.save(); ctx.translate(620, 100); ctx.rotate(this.hammerAngle());
      ctx.fillStyle = '#7a4a22'; ctx.fillRect(-6, 0, 12, 212);
      ctx.fillStyle = '#8a8f99'; ctx.fillRect(-28, 198, 56, 30);
      ctx.restore();
    }
    ctx.textAlign = 'center'; ctx.font = 'bold 40px monospace';
    if (this.phase === 2 && this.t < 0.4) {
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 0, 800, 480);
      ctx.fillStyle = '#ffd23f'; ctx.fillText('¡CRACK!', 400, 70); ctx.fillText('★ ✦ ★', 400, 400);
    }
    if (this.phase === 3) {
      ctx.font = 'bold 26px monospace'; ctx.fillStyle = this.lucky ? '#6fcf97' : '#ff6b6b';
      ctx.fillText(this.lucky ? 'Has tenido suerte. No lo repitas.' : 'AUCH... Terminas en urgencias.', 400, 70);
    }
  }
}
