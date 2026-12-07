/** Draws animated, outlined pixel-art people. Height in cm scales the sprite. */
class CharacterRenderer {
  static scale(cm) { return 1 + (cm - 170) * 0.02; }

  static box(ctx, x, y, w, h, fill) {
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#140d0a'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  /** The better you look, the better you dress. */
  static outfit(p) {
    const r = p.rating;
    if (r < 4) return { top: '#6b7280', pants: '#3b4252' };
    if (r < 5.5) return { top: '#e5e7eb', pants: '#2f3a5f' };
    if (r < 7) return { top: '#1f2937', pants: '#1c1f2b' };
    return { top: '#111111', pants: '#14161f', jacket: true };
  }

  static drawPlayer(ctx, x, y, p, zoom = 1, cm = p.heightCm) {
    const s = p.stats, B = CharacterRenderer.box, o = CharacterRenderer.outfit(p), t = performance.now() / 1000;
    const sc = CharacterRenderer.scale(cm) * zoom;
    const swing = p.moving ? Math.sin(p.walkPhase) * 5 : 0;
    const br = p.moving ? -Math.abs(Math.sin(p.walkPhase)) * 1.2 : Math.sin(t * 2) * 0.6;
    const tw = 12 + s.frame * 1.2 + s.body * 0.9, aw = 4 + s.body * 0.45, dir = p.facing || 1;
    const skin = FaceRenderer.skinColor(s.skin), lw = tw / 2 - 1, lifts = p.flags.has('lifts'), sole = lifts ? 5 : 2;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, tw / 2 + 4, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (p.rating >= 7) {
      const g = ctx.createRadialGradient(0, -26, 4, 0, -26, 46); g.addColorStop(0, `rgba(232,185,74,${0.4 + Math.sin(t * 3) * 0.1})`); g.addColorStop(1, 'rgba(232,185,74,0)');
      ctx.fillStyle = g; ctx.fillRect(-50, -80, 100, 100);
    }
    [[-lw - 0.5, swing], [0.5, -swing]].forEach(([lx, sw]) => {
      const bottom = -sole - 1 - Math.max(0, sw) * 0.6;
      B(ctx, lx, -16, lw, 16 + bottom, o.pants); B(ctx, lx - 1, bottom, lw + 2, sole + 1, lifts ? '#f4f4f4' : '#111');
    });
    B(ctx, -tw / 2, -34 + br, tw, 19, o.top);
    if (o.jacket) { B(ctx, -tw / 2, -34 + br, 4, 19, '#000'); B(ctx, tw / 2 - 4, -34 + br, 4, 19, '#000'); ctx.fillStyle = '#e8b94a'; ctx.fillRect(-2, -33 + br, 4, 1.5); ctx.fillRect(-1, -31.5 + br, 2, 1.5); }
    if (s.body >= 6) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(-0.5, -30 + br, 1, 7); }
    [[-tw / 2 - aw, -swing], [tw / 2, swing]].forEach(([ax, sw]) => {
      const ay = -34 + br + sw * 0.4;
      B(ctx, ax, ay, aw, 17, s.body >= 6 ? skin : o.top);
      if (s.body < 6) B(ctx, ax, ay + 14, aw, 3, skin);
      if (s.body >= 5) { ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(ax + aw / 2, ay + 7, aw * 0.8, 5, 0, 0, Math.PI * 2); ctx.fill(); }
    });
    B(ctx, -3, -36 + br, 6, 3, skin);
    B(ctx, -7, -48 + br, 14, 14, skin); B(ctx, -9, -43 + br, 2, 4, skin); B(ctx, 7, -43 + br, 2, 4, skin);
    if (s.face >= 6) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-7, -38 + br, 3, 4); ctx.fillRect(4, -38 + br, 3, 4); }
    if (s.skin < 5) { ctx.fillStyle = '#b5523b'; ctx.fillRect(-4, -41 + br, 2, 2); ctx.fillRect(2, -38 + br, 2, 2); }
    if (p.bruise > 0.2) { ctx.fillStyle = `rgba(110,40,150,${p.bruise * 0.7})`; ctx.fillRect(1, -41 + br, 6, 6); }
    const hh = 2 + s.hair * 0.9, wid = s.hair <= 3 ? 9 : 16;
    ctx.fillStyle = '#2a1a12'; ctx.fillRect(-wid / 2, -48 - hh + 3 + br, wid, hh);
    if (s.hair >= 6) { ctx.fillRect(-9 + dir * 2, -48 - hh - 2 + br, 12, 3); ctx.fillStyle = '#5a3a24'; ctx.fillRect(-5, -48 - hh + 4 + br, 6, 2); }
    ctx.fillStyle = '#fff'; ctx.fillRect(-5 + dir * 0.5, -42 + br, 3, 2); ctx.fillRect(2 + dir * 0.5, -42 + br, 3, 2);
    ctx.fillStyle = '#111'; ctx.fillRect(-4 + dir, -42 + br, 1, 2); ctx.fillRect(3 + dir, -42 + br, 1, 2);
    ctx.fillStyle = '#1a0f0a'; const bt = s.face >= 6 ? 2 : 1; ctx.fillRect(-5, -44 + br, 4, bt); ctx.fillRect(2, -44 + br, 4, bt);
    ctx.fillStyle = '#7a2a2a'; ctx.fillRect(-2, -37 + br, 4, 1);
    if (s.confidence >= 6) { ctx.fillRect(-3, -38 + br, 1, 1); ctx.fillRect(2, -38 + br, 1, 1); }
    ctx.restore();
  }

  static drawWoman(ctx, n) {
    const B = CharacterRenderer.box, sc = CharacterRenderer.scale(n.cm), swing = Math.sin(n.walkPhase) * 4, skin = n.skinTone;
    ctx.save(); ctx.translate(n.x, n.y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
    const legC = n.outfitType === 'jeans' ? '#3a5a8c' : skin;
    B(ctx, -5, -14, 4, 12 - Math.max(0, swing) * 0.5, legC); B(ctx, 1, -14, 4, 12 - Math.max(0, -swing) * 0.5, legC);
    B(ctx, -6, -3, 5, 3, n.shoe); B(ctx, 1, -3, 5, 3, n.shoe);
    if (n.outfitType === 'dress') {
      ctx.fillStyle = n.outfit; ctx.beginPath(); ctx.moveTo(-7, -30); ctx.lineTo(7, -30); ctx.lineTo(11 + swing * 0.2, -13); ctx.lineTo(-11 + swing * 0.2, -13); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#140d0a'; ctx.stroke();
    } else { B(ctx, -7, -30, 14, 16, n.outfit); }
    B(ctx, -9, -29, 3, 12, skin); B(ctx, 6, -29, 3, 12, skin);
    ctx.fillStyle = n.hair;
    if (n.style === 'long') { ctx.fillRect(-8, -43, 16, 24); } else if (n.style === 'bob') { ctx.fillRect(-8, -43, 16, 15); }
    else if (n.style === 'pony') { ctx.fillRect(-7, -43, 14, 6); ctx.fillRect(7, -41, 4, 14); } else { ctx.fillRect(-7, -43, 14, 6); ctx.fillRect(-3, -50, 6, 6); }
    B(ctx, -6, -41, 12, 12, skin);
    ctx.fillStyle = n.hair; ctx.fillRect(-7, -43, 14, 5);
    if (n.archetype === 'snob') { ctx.fillStyle = '#111'; ctx.fillRect(-5, -36, 10, 3); } else { ctx.fillStyle = '#fff'; ctx.fillRect(-4, -36, 3, 2); ctx.fillRect(1, -36, 3, 2); ctx.fillStyle = '#222'; ctx.fillRect(-3, -36, 1, 2); ctx.fillRect(2, -36, 1, 2); }
    ctx.fillStyle = '#c0392b'; ctx.fillRect(-2, -31, 4, 1.5);
    if (n.bag) B(ctx, 8, -20, 5, 6, '#8a5a2b');
    ctx.restore();
    const top = n.y - 52 * sc;
    Draw.text(ctx, `${n.name} ${n.looks}/10 · ${n.cm} cm`, n.x, top - 6, { size: 11, align: 'center' });
    if (n.archetype === 'snob') Draw.text(ctx, 'CREÍDA', n.x, top - 18, { size: 10, align: 'center', color: '#ff7bd5' });
    if (n.mood) Draw.text(ctx, n.mood, n.x, top - 32, { size: 18, align: 'center', shadow: null });
  }

  /** Portrait used in dialogue boxes. */
  static drawWomanFace(ctx, x, y, n, size) {
    const k = size / 44, B = CharacterRenderer.box;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = n.hair; ctx.fillRect(-19, -22, 38, 18); if (n.style === 'long' || n.style === 'pony') ctx.fillRect(-19, -10, 6, 30), ctx.fillRect(13, -10, 6, 30);
    B(ctx, -15, -18, 30, 36, n.skinTone);
    ctx.fillStyle = n.hair; ctx.fillRect(-16, -20, 32, 9);
    if (n.archetype === 'snob') { ctx.fillStyle = '#111'; ctx.fillRect(-13, -6, 26, 7); } else {
      ctx.fillStyle = '#fff'; ctx.fillRect(-11, -5, 8, 5); ctx.fillRect(3, -5, 8, 5); ctx.fillStyle = '#222'; ctx.fillRect(-8, -5, 3, 5); ctx.fillRect(6, -5, 3, 5);
    }
    ctx.fillStyle = '#c0392b'; const good = n.mood === '😊' || n.mood === '😍';
    ctx.fillRect(-5, 9, 10, 3); if (good) { ctx.fillRect(-7, 8, 2, 2); ctx.fillRect(5, 8, 2, 2); } else if (n.archetype === 'snob') ctx.fillRect(5, 7, 3, 2);
    ctx.restore();
  }
}
