/** Styled dialogue box with typewriter text, speaker portrait and numbered choices. */
class DialogueBox {
  constructor(game) {
    this.game = game; this.mode = null; this.lines = []; this.text = ''; this.typed = 0;
    this.options = []; this.onDone = null; this.speaker = null;
  }
  get active() { return this.mode !== null; }
  get done() { return this.typed >= this.text.length; }
  setText(text) { this.text = text; this.typed = 0; }

  showLines(lines, onDone, speaker = null) {
    this.lines = [...lines]; this.onDone = onDone; this.speaker = speaker; this.mode = 'lines'; this.setText(this.lines.shift());
  }
  showChoices(text, options, speaker = null) { this.mode = 'choices'; this.speaker = speaker; this.options = options; this.setText(text); }

  update(dt, input) {
    if (!this.mode) return;
    this.typed = Math.min(this.text.length, this.typed + dt * 75);
    if (this.mode === 'lines' && input.wasPressed('Space', 'Enter', 'KeyE')) {
      if (!this.done) { this.typed = this.text.length; return; }
      this.game.audio.click();
      if (this.lines.length) { this.setText(this.lines.shift()); return; }
      this.mode = null; this.onDone();
    } else if (this.mode === 'choices') {
      this.options.forEach((opt, i) => {
        if (this.mode === 'choices' && input.wasPressed(`Digit${i + 1}`, `Numpad${i + 1}`)) { this.game.audio.click(); this.mode = null; opt.onPick(); }
      });
    }
  }

  wrap(ctx, text, maxWidth) {
    const rows = []; let row = '';
    for (const w of text.split(' ')) { if (ctx.measureText(row + w).width > maxWidth) { rows.push(row.trim()); row = ''; } row += w + ' '; }
    rows.push(row.trim());
    return rows;
  }

  draw(ctx) {
    if (!this.mode) return;
    const x0 = this.speaker ? 142 : 38;
    Draw.panel(ctx, 16, 292, 768, 180);
    if (this.speaker) {
      Draw.panel(ctx, 28, 304, 98, 98, { r: 8 });
      ctx.save(); Draw.roundRect(ctx, 30, 306, 94, 94, 6); ctx.clip(); ctx.fillStyle = '#4a3a50'; ctx.fillRect(30, 306, 94, 94);
      this.speaker.draw(ctx, 77, 353, 78); ctx.restore();
      Draw.panel(ctx, 28, 404, 98, 24, { r: 6 }); Draw.text(ctx, this.speaker.name, 77, 421, { size: 13, color: '#ff9ad5', align: 'center' });
    }
    ctx.font = Draw.font(15);
    const rows = this.wrap(ctx, this.text, 790 - x0 - 30);
    let count = Math.floor(this.typed), y = 322;
    rows.forEach(r => { const shown = r.slice(0, Math.max(0, count)); count -= r.length + 1; Draw.text(ctx, shown, x0, y, { size: 15, color: '#f3ead8' }); y += 20; });
    if (this.mode === 'choices') {
      let cy = y - 8;
      this.options.forEach((o, i) => {
        Draw.roundRect(ctx, x0 - 4, cy, 790 - x0 - 22, 25, 6); ctx.fillStyle = 'rgba(232,185,74,.12)'; ctx.fill();
        Draw.key(ctx, String(i + 1), x0, cy + 2); Draw.text(ctx, o.label, x0 + 30, cy + 17, { size: 14, color: '#e8b94a', max: 790 - x0 - 70 }); cy += 28;
      });
    } else if (this.done) Draw.text(ctx, '▼', 760, 456 + Math.sin(performance.now() / 200) * 3, { size: 14, color: '#e8b94a' });
  }
}
