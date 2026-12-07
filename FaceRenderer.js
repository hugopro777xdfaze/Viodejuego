/** Draws the player's face portrait. It evolves with stats, from sub3 to chad. */
class FaceRenderer {
  static TIERS = [[3.5, 'Sub3'], [4.5, 'Sub5 (LTN)'], [5.5, 'Mid-tier normie'], [6.5, 'HTN'], [7, 'Chadlite'], [99, 'CHAD']];

  static tierColor(rating) { return ['#8a8f99', '#9a7b5a', '#6fa8dc', '#6fcf97', '#e8b94a', '#ff7bd5'][FaceRenderer.TIERS.findIndex(t => rating < t[0])]; }

  static tier(rating) { return FaceRenderer.TIERS.find(t => rating < t[0])[1]; }

  static skinColor(skin) {
    const t = skin / 10, c = (a, b) => Math.round(a + (b - a) * t);
    return `rgb(${c(190, 244)},${c(135, 205)},${c(100, 170)})`;
  }

  static ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }

  /** cx, cy: center; size: approximate face height in pixels; hit: dizzy X eyes. */
  static draw(ctx, cx, cy, size, p, hit = false) {
    const s = p.stats, k = size / 100, b = p.bruise || 0, skin = FaceRenderer.skinColor(s.skin);
    ctx.save(); ctx.translate(cx, cy + 3 * k); ctx.scale(k * (1 + b * 0.06), k);
    const jw = 16 + s.face * 1.9, chinY = 38 + s.face * 0.8, chinW = jw * 0.45;
    ctx.fillStyle = skin; ctx.fillRect(-14, 30, 28, 24);
    ctx.beginPath();
    ctx.moveTo(-30, -40); ctx.lineTo(30, -40); ctx.lineTo(31, 0); ctx.lineTo(jw, 28); ctx.lineTo(chinW, chinY);
    ctx.lineTo(-chinW, chinY); ctx.lineTo(-jw, 28); ctx.lineTo(-31, 0); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = '#5a3a28'; ctx.lineWidth = s.face >= 7 ? 3 : 1.5; ctx.stroke();
    if (s.face >= 6) {
      ctx.fillStyle = 'rgba(0,0,0,.13)';
      for (const m of [-1, 1]) { ctx.beginPath(); ctx.moveTo(m * 28, 8); ctx.lineTo(m * 14, 14); ctx.lineTo(m * 22, 26); ctx.fill(); }
    }
    const spots = [[-18, 0], [14, 6], [-8, 18], [20, -14], [-22, 12], [6, -20]];
    ctx.fillStyle = '#b5523b';
    spots.slice(0, Math.min(6, Math.max(0, Math.round(7 - s.skin)))).forEach(([x, y]) => ctx.fillRect(x, y, 3, 3));
    const hairline = -22 - s.hair * 1.8, top = -44 - s.hair;
    ctx.fillStyle = '#2a1a12'; ctx.fillRect(-33, top, 66, hairline - top);
    if (s.hair >= 4) { ctx.fillRect(-33, hairline, 6, 22); ctx.fillRect(27, hairline, 6, 22); }
    const eyeH = 8 - s.face * 0.45, tilt = (s.face - 4) * 0.025;
    for (const m of [-1, 1]) {
      ctx.save(); ctx.translate(m * 14, -8); ctx.rotate(-m * tilt);
      if (hit) {
        ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(-5, -5); ctx.lineTo(5, 5); ctx.moveTo(5, -5); ctx.lineTo(-5, 5); ctx.stroke();
      } else {
        ctx.fillStyle = '#fff'; ctx.fillRect(-6, -eyeH / 2, 12, eyeH);
        ctx.fillStyle = '#222'; ctx.fillRect(-2, -eyeH / 2, 4, eyeH);
      }
      if (s.skin < 5 || p.energy < 30) { ctx.fillStyle = 'rgba(80,40,90,.35)'; ctx.fillRect(-6, eyeH / 2, 12, 3); }
      ctx.fillStyle = '#2a1a12'; ctx.fillRect(-8, -eyeH / 2 - 6 + s.face * 0.2, 16, 2 + s.face * 0.25);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-2, 2, 4, 12); ctx.fillRect(-5, 13, 10, 3);
    ctx.strokeStyle = '#7a2a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, 26);
    ctx.quadraticCurveTo(0, 26 + (s.confidence - 4) * 1.2, 8, 26); ctx.stroke();
    if (b > 0) {
      FaceRenderer.ellipse(ctx, 20, 14, 10, 8, `rgba(110,40,150,${b * 0.6})`);
      FaceRenderer.ellipse(ctx, -14, 26, 8, 6, `rgba(110,40,150,${b * 0.5})`);
      FaceRenderer.ellipse(ctx, 22, 20, 12, 12, `rgba(220,60,60,${b * 0.3})`);
      if (b > 0.6) FaceRenderer.ellipse(ctx, 14, -6, 9, 6, `rgba(90,30,120,${b * 0.7})`);
    }
    if (p.rating >= 7) { ctx.font = '20px serif'; ctx.fillText('✨', 34, -44); }
    ctx.restore();
  }
}
