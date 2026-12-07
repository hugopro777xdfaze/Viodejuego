/** Draws rooms, street, walls, props and lighting. */
class WorldRenderer {
  static draw(ctx, world, player) {
    const t = performance.now() / 1000;
    WorldRenderer.street(ctx, t);
    WorldRenderer.rooms(ctx, world);
    WorldRenderer.walls(ctx, world);
    WorldRenderer.props(ctx, t);
    world.stations.forEach(s => StationRenderer.draw(ctx, s, !!player && s.isNear(player), t));
  }

  static street(ctx, t) {
    ctx.fillStyle = '#6d6d75'; ctx.fillRect(0, 216, 800, 192);
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1;
    for (let x = 0; x < 800; x += 40) { ctx.beginPath(); ctx.moveTo(x, 216); ctx.lineTo(x, 408); ctx.stroke(); }
    for (let y = 216; y < 408; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(800, y); ctx.stroke(); }
    ctx.fillStyle = '#a0a0a8'; ctx.fillRect(0, 404, 800, 8);
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(0, 412, 800, 68);
    ctx.fillStyle = '#d9b43a'; for (let x = 0; x < 800; x += 50) ctx.fillRect(x, 444, 28, 3);
    ctx.fillStyle = '#ddd'; for (let y = 414; y < 478; y += 10) ctx.fillRect(560, y, 60, 5);
    WorldRenderer.car(ctx, ((t * 110) % 1000) - 150, 418, '#c0392b', 1);
    WorldRenderer.car(ctx, 950 - ((t * 80) % 1100), 452, '#2e86c1', -1);
    [[40, 250], [780, 255], [280, 240], [560, 240]].forEach(([x, y], i) => WorldRenderer.tree(ctx, x, y, t + i));
    [[330, 262], [600, 262]].forEach(([x, y]) => { ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x - 20, y, 40, 8); ctx.fillStyle = '#3a2412'; ctx.fillRect(x - 20, y + 8, 4, 6); ctx.fillRect(x + 16, y + 8, 4, 6); });
    [140, 420, 700].forEach(x => { ctx.fillStyle = '#222'; ctx.fillRect(x - 2, 226, 4, 40); ctx.fillRect(x - 8, 224, 16, 4); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(x - 6, 228, 12, 3); });
  }

  static car(ctx, x, y, color, dir) {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x, y + 24, 72, 4);
    ctx.fillStyle = color; ctx.fillRect(x, y + 8, 72, 16); ctx.fillRect(x + 14, y, 38, 10);
    ctx.fillStyle = '#bde3f5'; ctx.fillRect(x + 18, y + 2, 14, 7); ctx.fillRect(x + 34, y + 2, 14, 7);
    ctx.fillStyle = '#ffe9a0'; ctx.fillRect(dir > 0 ? x + 68 : x, y + 12, 4, 4);
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + 16, y + 24, 6, 0, 7); ctx.arc(x + 56, y + 24, 6, 0, 7); ctx.fill();
  }

  static tree(ctx, x, y, t) {
    const sway = Math.sin(t) * 1.5;
    ctx.fillStyle = '#4a2f1a'; ctx.fillRect(x - 4, y, 8, 22);
    ctx.fillStyle = '#2f7a3a'; ctx.beginPath(); ctx.arc(x + sway, y - 6, 18, 0, 7); ctx.fill();
    ctx.fillStyle = '#3f9a4a'; ctx.beginPath(); ctx.arc(x - 6 + sway, y - 10, 11, 0, 7); ctx.arc(x + 8 + sway, y - 4, 9, 0, 7); ctx.fill();
  }

  static rooms(ctx, world) {
    const [home, gym, barber] = world.zones;
    // Home: wooden planks, rug, back wall with window
    ctx.fillStyle = '#8b5e3c'; ctx.fillRect(home.x, 30, home.w, 170);
    for (let y = 30; y < 200; y += 14) { ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(home.x, y, home.w, 1); for (let x = (y % 28) * 3; x < home.w; x += 64) ctx.fillRect(x, y, 1, 14); }
    ctx.fillStyle = '#7a2f3a'; ctx.fillRect(80, 105, 120, 70); ctx.strokeStyle = '#d9b43a'; ctx.lineWidth = 2; ctx.strokeRect(86, 111, 108, 58);
    ctx.fillStyle = '#b49a7a'; ctx.fillRect(0, 0, 260, 30);
    for (let x = 0; x < 260; x += 16) { ctx.fillStyle = 'rgba(0,0,0,.07)'; ctx.fillRect(x, 0, 8, 30); }
    ctx.fillStyle = '#7ec8f0'; ctx.fillRect(120, 5, 60, 22); ctx.fillStyle = '#c04a4a'; ctx.fillRect(114, 3, 10, 26); ctx.fillRect(176, 3, 10, 26);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(20, 6, 22, 16); ctx.fillStyle = '#444'; ctx.fillRect(24, 10, 14, 8);
    // Gym: rubber tiles, mirror wall
    ctx.fillStyle = '#2d3440'; ctx.fillRect(gym.x, 30, gym.w, 170);
    for (let y = 30; y < 200; y += 24) for (let x = gym.x + ((y / 24) % 2) * 24; x < gym.x + gym.w; x += 48) { ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(x, y, 24, 24); }
    ctx.fillStyle = '#e8b94a'; ctx.fillRect(gym.x + 8, 188, gym.w - 16, 3);
    ctx.fillStyle = '#3d4658'; ctx.fillRect(gym.x, 0, gym.w, 30);
    for (let x = gym.x + 6; x < gym.x + gym.w - 40; x += 62) { ctx.fillStyle = '#9fc3d8'; ctx.fillRect(x, 4, 56, 22); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 8, 4, 6, 22); }
    Draw.text(ctx, 'GYM', gym.x + gym.w - 30, 22, { size: 14, color: '#ff4fa3', align: 'center' });
    // Barber: checker floor
    for (let y = 30; y < 200; y += 20) for (let x = barber.x; x < barber.x + barber.w; x += 20) { ctx.fillStyle = ((x - barber.x) / 20 + (y - 30) / 20) % 2 ? '#d8d2c4' : '#3a3a40'; ctx.fillRect(x, y, 20, 20); }
    ctx.fillStyle = '#4a6a52'; ctx.fillRect(barber.x, 0, barber.w, 30);
    ctx.fillStyle = '#9fc3d8'; ctx.fillRect(barber.x + 20, 4, 70, 22); ctx.fillRect(barber.x + 150, 4, 70, 22);
    ctx.fillStyle = '#c9a15a'; for (let i = 0; i < 5; i++) ctx.fillRect(barber.x + 110 + i * 7, 10, 4, 12);
    world.zones.forEach(z => Draw.text(ctx, z.name, z.x + 8, z.y + (z.name === 'CALLE' ? 234 - 216 + 216 : 44), { size: 10, color: 'rgba(255,255,255,.55)' }));
  }

  static walls(ctx, world) {
    world.walls.forEach(([x, y, w, h]) => {
      if (h === 16 && w > 16) {
        ctx.fillStyle = '#a38d72'; ctx.fillRect(x, y, w, 6); ctx.fillStyle = '#6b5842'; ctx.fillRect(x, y + 6, w, 10);
        ctx.fillStyle = 'rgba(0,0,0,.2)'; for (let bx = x + 8; bx < x + w; bx += 16) ctx.fillRect(bx, y + 6, 1, 10);
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, y + 16, w, 4);
      } else { ctx.fillStyle = '#6b5842'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#a38d72'; ctx.fillRect(x, y, 4, h); }
    });
    [[100, 60], [360, 60], [620, 60]].forEach(([x, w]) => { ctx.fillStyle = '#5a3a2a'; ctx.fillRect(x, 204, w, 10); ctx.fillStyle = '#e8b94a'; ctx.fillRect(x, 204, w, 1); });
  }

  static props(ctx, t) {
    [[20, 190], [245, 190], [290, 190], [525, 190], [570, 190], [785, 190]].forEach(([x, y]) => {
      ctx.fillStyle = '#8a4a2a'; ctx.fillRect(x - 6, y - 8, 12, 10); ctx.fillStyle = '#3f9a4a'; ctx.fillRect(x - 8, y - 20, 16, 12); ctx.fillStyle = '#2f7a3a'; ctx.fillRect(x - 4, y - 26, 8, 8);
    });
    ctx.fillStyle = '#555'; ctx.fillRect(380, 30, 90, 8); for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#888' : '#666'; ctx.fillRect(386 + i * 14, 26, 8, 6); }
  }

  /** Dusk tint, lamp glow and vignette. */
  static lighting(ctx, dark, t) {
    ctx.fillStyle = `rgba(14,12,50,${dark * 0.55})`; ctx.fillRect(0, 0, 800, 480);
    if (dark > 0.15) {
      ctx.globalCompositeOperation = 'lighter';
      [140, 420, 700].forEach(x => { const g = ctx.createRadialGradient(x, 232, 4, x, 250, 90); g.addColorStop(0, `rgba(255,220,130,${dark * 0.7})`); g.addColorStop(1, 'rgba(255,220,130,0)'); ctx.fillStyle = g; ctx.fillRect(x - 100, 200, 200, 200); });
      ctx.globalCompositeOperation = 'source-over';
    }
    const v = ctx.createRadialGradient(400, 240, 200, 400, 240, 480); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.4)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, 800, 480);
  }
}

/** Draws every interactable object with its own pixel art and a hover label. */
class StationRenderer {
  static draw(ctx, s, active, t) {
    const B = CharacterRenderer.box, x = s.x, y = s.y;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-20, 16, 40, 5);
    if (active) { ctx.fillStyle = `rgba(232,185,74,${0.18 + Math.sin(t * 5) * 0.06})`; ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.fill(); }
    switch (s.id) {
      case 'mirror': B(ctx, -13, -26, 26, 46, '#6b4a2b'); B(ctx, -10, -23, 20, 38, '#9fd3ec'); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-6, -21, 4, 30); B(ctx, -10, 15, 4, 8, '#4a321c'); B(ctx, 6, 15, 4, 8, '#4a321c'); break;
      case 'bed': B(ctx, -24, -18, 48, 36, '#5a3a22'); B(ctx, -21, -15, 42, 30, '#d9e2f0'); B(ctx, -19, -13, 14, 10, '#fff'); B(ctx, -21, -2, 42, 17, '#3b6aa8'); break;
      case 'phone': B(ctx, -22, -6, 44, 22, '#8a5a2b'); B(ctx, -8, -12, 12, 18, '#222'); ctx.fillStyle = `rgba(79,195,247,${0.7 + Math.sin(t * 4) * 0.2})`; ctx.fillRect(-6, -10, 8, 13); B(ctx, 12, -20, 6, 14, '#c9a15a'); break;
      case 'hammer': B(ctx, -17, -2, 34, 18, '#a33'); B(ctx, -3, -6, 6, 5, '#600'); ctx.save(); ctx.rotate(-0.6); B(ctx, -2, -30, 5, 26, '#7a4a22'); B(ctx, -9, -34, 19, 8, '#8a8f99'); ctx.restore(); break;
      case 'ruler': B(ctx, -10, -30, 20, 56, '#e8dcc0'); ctx.fillStyle = '#333'; for (let i = 0; i < 9; i++) ctx.fillRect(-10, -26 + i * 6, i % 2 ? 6 : 12, 1); ctx.fillStyle = '#d33'; ctx.fillRect(-10, -2, 20, 2); break;
      case 'gym': B(ctx, -22, 2, 44, 9, '#444'); B(ctx, -18, 11, 4, 8, '#222'); B(ctx, 14, 11, 4, 8, '#222'); ctx.fillStyle = '#bbb'; ctx.fillRect(-28, -12, 56, 4); B(ctx, -30, -20, 6, 20, '#222'); B(ctx, 24, -20, 6, 20, '#222'); break;
      case 'bar': B(ctx, -24, -28, 5, 48, '#555'); B(ctx, 19, -28, 5, 48, '#555'); ctx.fillStyle = '#ccc'; ctx.fillRect(-24, -28, 48, 4); break;
      case 'barber': B(ctx, -12, -26, 24, 18, '#a22'); B(ctx, -12, -8, 24, 18, '#c33'); B(ctx, -14, 10, 28, 5, '#333'); B(ctx, 20, -26, 7, 40, '#eee'); for (let i = 0; i < 6; i++) { ctx.fillStyle = (i + Math.floor(t * 4)) % 2 ? '#d22' : '#27c'; ctx.fillRect(21, -24 + i * 6, 5, 3); } break;
      case 'clinic': B(ctx, -16, -26, 32, 46, '#f2f2f2'); ctx.fillStyle = '#2aa86a'; ctx.fillRect(-3, -18, 6, 20); ctx.fillRect(-9, -11, 18, 6); B(ctx, -16, -26, 32, 5, '#bbb'); break;
      case 'shop': ctx.fillStyle = '#555'; ctx.fillRect(-24, -12, 48, 3); ['#c0507a', '#4a7ac0', '#e0a030', '#7ac04a', '#8a5ac0'].forEach((c, i) => B(ctx, -22 + i * 9, -9, 8, 18, c)); B(ctx, -20, -28, 40, 12, '#222'); Draw.text(ctx, 'TIENDA', 0, -19, { size: 9, align: 'center', color: '#ffd23f', shadow: null }); break;
      case 'office': B(ctx, -24, -2, 48, 16, '#8a5a2b'); B(ctx, -10, -20, 22, 16, '#222'); ctx.fillStyle = `rgba(100,200,255,${0.7 + Math.sin(t * 3) * 0.2})`; ctx.fillRect(-8, -18, 18, 11); B(ctx, -6, 14, 14, 8, '#a33'); break;
    }
    ctx.restore();
    if (active) Draw.bubble(ctx, s.label, x, y - 36, { key: 'E' });
  }
}
