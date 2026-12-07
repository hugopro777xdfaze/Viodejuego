/** Wall height chart: compares your real height with your height using fraud items. */
class MeasureScene extends Minigame {
  constructor(player, onDone) { super('METRO DE PARED', 'ESPACIO para cerrar', onDone); this.player = player; }

  update(dt, input) {
    super.update(dt, input);
    if (this.age > 0.5 && input.wasPressed('Space', 'Enter', 'KeyE')) this.onDone(1);
  }

  draw(ctx) {
    this.panel(ctx);
    const p = this.player, base = 390, yOf = cm => base - 52 * 3 * CharacterRenderer.scale(cm) * 1;
    ctx.font = '12px monospace'; ctx.textAlign = 'left'; ctx.lineWidth = 1;
    for (let cm = 150; cm <= 190; cm += 5) {
      const y = yOf(cm); ctx.strokeStyle = '#444'; ctx.beginPath(); ctx.moveTo(90, y); ctx.lineTo(710, y); ctx.stroke();
      ctx.fillStyle = '#888'; ctx.fillText(`${cm}`, 70, y + 4);
    }
    ctx.strokeStyle = '#c0507a'; ctx.beginPath(); ctx.moveTo(90, yOf(163)); ctx.lineTo(710, yOf(163)); ctx.stroke();
    ctx.fillStyle = '#c0507a'; ctx.fillText('Media de ellas: 163 cm', 520, yOf(163) - 4);
    const grow = Math.min(1, this.age / 1.4), total = p.realCm + (p.heightCm - p.realCm) * grow;
    CharacterRenderer.drawPlayer(ctx, 250, base, p, 3, p.realCm);
    CharacterRenderer.drawPlayer(ctx, 450, base, p, 3, total);
    ctx.textAlign = 'center'; ctx.font = 'bold 14px monospace'; ctx.fillStyle = '#fff';
    ctx.fillText(`Real: ${p.realCm.toFixed(1)} cm`, 250, 415);
    ctx.fillStyle = p.fakeCm > 0 ? '#ffd23f' : '#fff';
    ctx.fillText(`Con fraude: ${total.toFixed(1)} cm`, 450, 415);
  }
}
