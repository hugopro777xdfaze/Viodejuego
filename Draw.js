/** Small drawing helpers for polished UI (text, panels, bars, bubbles). */
class Draw {
  static font(size, bold = true) { return `${bold ? 'bold ' : ''}${size}px "Courier New", monospace`; }

  static text(ctx, s, x, y, o = {}) {
    ctx.font = Draw.font(o.size || 14, o.bold !== false); ctx.textAlign = o.align || 'left';
    if (o.shadow !== null) { ctx.fillStyle = o.shadow || '#000'; ctx.fillText(s, x + 1, y + 1, o.max); }
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(s, x, y, o.max);
  }

  static roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  static panel(ctx, x, y, w, h, o = {}) {
    const a = o.a || 0.95, g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, `rgba(40,32,28,${a})`); g.addColorStop(1, `rgba(14,10,9,${a})`);
    Draw.roundRect(ctx, x, y, w, h, o.r || 10); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = o.border || '#e8b94a'; ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.08)'; Draw.roundRect(ctx, x + 3, y + 3, w - 6, h - 6, (o.r || 10) - 2); ctx.stroke();
  }

  static bar(ctx, x, y, w, h, value, max, color) {
    Draw.roundRect(ctx, x, y, w, h, h / 2); ctx.fillStyle = '#251f1b'; ctx.fill();
    const fw = Math.max(0, Math.min(1, value / max)) * w;
    if (fw > h) { Draw.roundRect(ctx, x, y, fw, h, h / 2); ctx.fillStyle = color; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x + 3, y + 1, fw - 6, 2); }
  }

  static key(ctx, label, x, y) {
    Draw.roundRect(ctx, x, y, 20, 20, 4); ctx.fillStyle = '#e8b94a'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke();
    Draw.text(ctx, label, x + 10, y + 15, { size: 13, color: '#1a120c', align: 'center', shadow: null });
  }

  /** Speech or hint bubble centered above (x, y). */
  static bubble(ctx, text, x, y, o = {}) {
    ctx.font = Draw.font(12);
    const w = ctx.measureText(text).width + 22 + (o.key ? 26 : 0), bx = Math.max(4, Math.min(796 - w, x - w / 2)), by = y - 26;
    Draw.panel(ctx, bx, by, w, 26, { r: 8, border: o.border || '#e8b94a', a: 0.92 });
    ctx.beginPath(); ctx.moveTo(x - 5, by + 26); ctx.lineTo(x, by + 33); ctx.lineTo(x + 5, by + 26); ctx.fillStyle = '#0e0a09'; ctx.fill();
    if (o.key) Draw.key(ctx, o.key, bx + 6, by + 3);
    Draw.text(ctx, text, bx + (o.key ? 32 : 11), by + 17, { size: 12, color: o.color || '#fff' });
  }
}
