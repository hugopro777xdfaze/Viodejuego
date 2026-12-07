/** Base class: every minigame ends by calling onDone(score) with score in [0, 1]. */
class Minigame {
  constructor(title, help, onDone) { this.title = title; this.help = help; this.onDone = onDone; this.age = 0; }
  update(dt, input) { this.age += dt; }
  panel(ctx) {
    Draw.panel(ctx, 60, 50, 680, 380, { a: 0.97 });
    Draw.text(ctx, this.title, 400, 85, { size: 22, color: '#e8b94a', align: 'center' });
    Draw.text(ctx, this.help, 400, 108, { size: 14, color: '#c9bfae', align: 'center' });
  }
}

/** Press SPACE while the marker is inside the green zone. Animated lifting or posture. */
class TimingMinigame extends Minigame {
  constructor(title, onDone, reps, kind, player) {
    super(title, 'Pulsa ESPACIO cuando el marcador esté en la zona verde', onDone);
    this.reps = reps; this.kind = kind; this.player = player;
    this.rep = 0; this.hits = 0; this.pos = 0; this.dir = 1; this.speed = 1.1;
    this.zone = Math.random() * 0.6 + 0.1; this.size = 0.2; this.flash = ''; this.flashT = 0;
  }
  update(dt, input) {
    super.update(dt, input);
    this.flashT = Math.max(0, this.flashT - dt);
    this.pos += this.dir * this.speed * dt;
    if (this.pos > 1 || this.pos < 0) { this.dir *= -1; this.pos = Math.max(0, Math.min(1, this.pos)); }
    if (this.age > 0.5 && input.wasPressed('Space')) {
      const hit = this.pos >= this.zone && this.pos <= this.zone + this.size;
      if (hit) this.hits++;
      this.flash = hit ? '¡BIEN! 💦' : 'Fallo'; this.flashT = 0.6;
      this.rep++; this.speed += 0.25; this.zone = Math.random() * 0.6 + 0.1;
      if (this.rep >= this.reps) this.onDone(this.hits / this.reps);
    }
  }
  draw(ctx) {
    this.panel(ctx);
    const p = this.player, sc = CharacterRenderer.scale(p.heightCm) * 1.8, base = 305, top = base - 52 * sc;
    CharacterRenderer.drawPlayer(ctx, 400, base, p, 1.8);
    if (this.kind === 'gym') {
      const chest = base - 30 * sc, y = chest + (top - 14 - chest) * this.pos;
      ctx.fillStyle = '#aaa'; ctx.fillRect(320, y - 3, 160, 6);
      ctx.fillStyle = '#444'; ctx.fillRect(312, y - 16, 12, 32); ctx.fillRect(476, y - 16, 12, 32);
    } else { ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.fillText('📚', 400 + (this.pos - 0.5) * 36, top - 4); }
    ctx.fillStyle = '#333'; ctx.fillRect(100, 340, 600, 26);
    ctx.fillStyle = '#4caf50'; ctx.fillRect(100 + this.zone * 600, 340, this.size * 600, 26);
    ctx.fillStyle = '#fff'; ctx.fillRect(100 + this.pos * 600 - 3, 332, 6, 42);
    ctx.font = '16px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`Repetición ${Math.min(this.rep + 1, this.reps)}/${this.reps}   ${this.flashT > 0 ? this.flash : ''}`, 400, 405);
  }
}

/** Press the arrow shown on screen. Your own face is shown being treated. */
class SequenceMinigame extends Minigame {
  static KEYS = [['ArrowUp', 'KeyW', '↑'], ['ArrowDown', 'KeyS', '↓'], ['ArrowLeft', 'KeyA', '←'], ['ArrowRight', 'KeyD', '→']];
  constructor(title, onDone, count, tool, player) {
    super(title, 'Pulsa la flecha que aparece (también WASD)', onDone);
    this.count = count; this.tool = tool; this.player = player;
    this.index = 0; this.hits = 0; this.timeLeft = 1.6; this.current = this.pick(); this.flash = ''; this.flashT = 0;
  }
  pick() { return SequenceMinigame.KEYS[Math.floor(Math.random() * 4)]; }
  next(hit) {
    if (hit) this.hits++;
    this.flash = hit ? '¡BIEN! ✨' : 'Fallo'; this.flashT = 0.5;
    this.index++; this.timeLeft = 1.6; this.current = this.pick();
    if (this.index >= this.count) this.onDone(this.hits / this.count);
  }
  update(dt, input) {
    super.update(dt, input);
    this.flashT = Math.max(0, this.flashT - dt);
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) return this.next(false);
    for (const k of SequenceMinigame.KEYS) if (input.wasPressed(k[0], k[1])) return this.next(k === this.current);
  }
  draw(ctx) {
    this.panel(ctx);
    FaceRenderer.draw(ctx, 230, 250, 170, this.player);
    ctx.font = '36px serif'; ctx.textAlign = 'center';
    ctx.fillText(this.tool, 230 + Math.sin(this.age * 10) * 45, 175 + Math.cos(this.age * 10) * 18);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 100px monospace'; ctx.fillText(this.current[2], 560, 275);
    ctx.fillStyle = '#e8b94a'; ctx.fillRect(430, 310, 260 * (this.timeLeft / 1.6), 8);
    ctx.fillStyle = '#ccc'; ctx.font = '16px monospace';
    ctx.fillText(`${this.index}/${this.count}   ${this.flashT > 0 ? this.flash : ''}`, 560, 350);
  }
}

/** Press SPACE as fast as possible during 5 seconds while the character types at a desk. */
class MashMinigame extends Minigame {
  constructor(title, onDone, player) {
    super(title, '¡Machaca ESPACIO!', onDone);
    this.player = player; this.count = 0; this.limit = 5; this.coins = [];
  }
  update(dt, input) {
    super.update(dt, input);
    if (input.wasPressed('Space')) { this.count++; this.coins.push({ x: 520 + Math.random() * 80, y: 250, life: 1 }); }
    this.coins.forEach(c => { c.y -= 70 * dt; c.life -= dt; });
    this.coins = this.coins.filter(c => c.life > 0);
    if (this.age >= this.limit) this.onDone(Math.min(1, this.count / 35));
  }
  draw(ctx) {
    this.panel(ctx);
    ctx.fillStyle = '#5a4630'; ctx.fillRect(280, 300, 320, 14);
    ctx.fillStyle = '#888'; ctx.fillRect(420, 235, 90, 60); ctx.fillStyle = '#2a6a6a'; ctx.fillRect(426, 241, 78, 48);
    CharacterRenderer.drawPlayer(ctx, 340, 305, this.player, 1.6);
    ctx.font = '22px serif'; ctx.textAlign = 'center';
    this.coins.forEach(c => { ctx.globalAlpha = c.life; ctx.fillText('💶', c.x, c.y); });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#333'; ctx.fillRect(100, 340, 600, 26);
    ctx.fillStyle = '#e8b94a'; ctx.fillRect(100, 340, 600 * Math.min(1, this.count / 35), 26);
    ctx.fillStyle = '#fff'; ctx.font = '18px monospace';
    ctx.fillText(`Tiempo: ${Math.max(0, this.limit - this.age).toFixed(1)}s   Pulsaciones: ${this.count}`, 400, 405);
  }
}
