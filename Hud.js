/** Bottom HUD: portrait, rating, tier badge, stats, resources, height. Bars animate smoothly. */
class Hud {
  constructor() { this.v = {}; }

  update(dt, p) {
    const target = { rating: p.rating, energy: p.energy, copium: p.copium, ...p.stats };
    for (const k in target) this.v[k] = (this.v[k] ?? target[k]) + (target[k] - (this.v[k] ?? target[k])) * Math.min(1, dt * 6);
  }

  draw(ctx, game) {
    const p = game.player, v = this.v, tierColor = FaceRenderer.tierColor(p.rating), t = performance.now() / 1000;
    const g = ctx.createLinearGradient(0, 480, 0, 560); g.addColorStop(0, '#2a2220'); g.addColorStop(1, '#120d0b');
    ctx.fillStyle = g; ctx.fillRect(0, 480, 800, 80); ctx.fillStyle = '#e8b94a'; ctx.fillRect(0, 480, 800, 2);
    ctx.save(); Draw.roundRect(ctx, 6, 486, 70, 70, 8); ctx.clip(); ctx.fillStyle = '#3a2f2a'; ctx.fillRect(6, 486, 70, 70);
    FaceRenderer.draw(ctx, 41, 521, 64, p); ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = tierColor; Draw.roundRect(ctx, 6, 486, 70, 70, 8); ctx.stroke();
    Draw.text(ctx, (v.rating ?? p.rating).toFixed(1), 88, 514, { size: 28, color: '#e8b94a' });
    Draw.text(ctx, `/${game.target.toFixed(1)}`, 140, 514, { size: 12, color: '#9a8f7c' });
    Draw.roundRect(ctx, 88, 520, 100, 16, 8); ctx.fillStyle = tierColor; ctx.fill();
    Draw.text(ctx, FaceRenderer.tier(p.rating), 138, 532, { size: 11, color: '#101010', align: 'center', shadow: null });
    Draw.bar(ctx, 88, 544, 100, 7, p.rating, game.target, tierColor);
    const clock = 8 + (game.dayHours - game.hours);
    Draw.text(ctx, `DÍA ${game.day}/${game.maxDay}`, 202, 500, { size: 13, color: '#f3ead8' });
    Draw.text(ctx, `${clock > 17 ? '🌙' : '☀️'} ${String(clock).padStart(2, '0')}:00`, 202, 520, { size: 14, color: '#fff' });
    Draw.bar(ctx, 202, 527, 90, 6, game.dayHours - game.hours, game.dayHours, '#6fa8dc');
    Draw.text(ctx, `💶 ${p.money}€`, 202, 548, { size: 12, color: '#6fcf97' });
    Draw.text(ctx, `✨ ${Math.round(p.clout)}`, 262, 548, { size: 12, color: '#ffd23f' });
    ['face', 'skin', 'hair', 'body', 'frame', 'confidence'].forEach((k, i) => {
      const x = 310 + (i % 3) * 108, y = 504 + Math.floor(i / 3) * 28;
      Draw.text(ctx, Player.LABELS[k], x, y, { size: 10, color: '#c9bfae' });
      Draw.text(ctx, p.stats[k].toFixed(1), x + 96, y, { size: 10, color: '#e8b94a', align: 'right' });
      Draw.bar(ctx, x, y + 4, 96, 7, v[k] ?? p.stats[k], 10, '#e8b94a');
    });
    Draw.text(ctx, 'Energía', 650, 500, { size: 10, color: '#c9bfae' }); Draw.bar(ctx, 650, 504, 136, 8, v.energy ?? p.energy, 100, '#4caf50');
    Draw.text(ctx, 'Copium', 650, 528, { size: 10, color: '#c9bfae' }); Draw.bar(ctx, 650, 532, 136, 8, v.copium ?? p.copium, 100, '#d9534f');
    Draw.text(ctx, `📏 ${p.heightCm.toFixed(0)} cm${p.fakeCm > 0 ? ` (real ${p.realCm.toFixed(0)})` : ''}`, 650, 553, { size: 12, color: p.fakeCm > 0 ? '#ffd23f' : '#f3ead8' });
  }
}
