/** Main loop, state machine (title, play, minigame, dialogue, transition, end), days and rendering. */
class Game {
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.input = new Input(); this.audio = new AudioManager(); this.effects = new Effects();
    this.dialogue = new DialogueBox(this); this.events = new DialogueManager(this);
    this.approach = new ColdApproach(this); this.shop = new Shop(this); this.clinic = new Clinic(this);
    this.hud = new Hud(); this.transition = new Transition();
    this.maxDay = 12; this.dayHours = 12; this.target = 7.0;
    this.reset();
  }

  reset() {
    this.world = new World(); this.player = new Player(); this.initial = new Player();
    this.day = 1; this.hours = this.dayHours; this.phoneUsed = false;
    this.state = 'title'; this.minigame = null; this.toastText = ''; this.toastTimer = 0; this.endInfo = null;
  }

  run() {
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      this.update(dt); this.draw(); this.input.endFrame();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  toast(text) { this.toastText = text; this.toastTimer = 2.5; }

  trackTier(change) {
    const before = FaceRenderer.tier(this.player.rating);
    change();
    const after = FaceRenderer.tier(this.player.rating);
    if (after !== before) { this.effects.addText(`¡Nuevo nivel: ${after}!`, 400, 220, '#e8b94a'); this.audio.good(); }
  }

  update(dt) {
    this.effects.update(dt); this.hud.update(dt, this.player); this.transition.update(dt);
    this.toastTimer = Math.max(0, this.toastTimer - dt);
    if (this.input.wasPressed('KeyM')) this.audio.toggleMute();
    if (this.state === 'title' && this.input.wasPressed('Space', 'Enter')) {
      this.audio.startMusic(); this.state = 'dialogue'; this.events.playIntro(() => { this.state = 'play'; });
    } else if (this.state === 'end' && this.input.wasPressed('Space', 'Enter')) {
      this.reset();
    } else if (this.state === 'dialogue') {
      this.dialogue.update(dt, this.input);
    } else if (this.state === 'minigame') {
      this.minigame.update(dt, this.input);
    } else if (this.state === 'play') {
      this.player.update(dt, this.input, this.world);
      this.world.update(dt);
      if (this.input.wasPressed('KeyE')) this.interact();
    }
  }

  interact() {
    const station = this.world.nearestStation(this.player);
    if (station) return this.useStation(station);
    const npc = this.world.nearestNpc(this.player);
    if (npc) this.useNpc(npc);
  }

  canAfford(cfg) {
    const p = this.player;
    if (p.money < cfg.money) return this.toast('No tienes dinero suficiente.');
    if (p.energy < cfg.energy) return this.toast('Estás agotado. Duerme un poco.');
    if (this.hours < cfg.hours) return this.toast('Es demasiado tarde para esto.');
    return true;
  }

  useStation(st) {
    if (st.id === 'bed') return this.endDay(true);
    if (st.id === 'phone') {
      if (this.phoneUsed) return this.toast('Ya has mirado el móvil hoy.');
      this.phoneUsed = true; this.state = 'dialogue';
      return this.events.playRandomEvent(() => this.resume());
    }
    if (st.id === 'shop') { this.state = 'dialogue'; return this.shop.open(() => this.resume()); }
    if (st.id === 'clinic') { this.state = 'dialogue'; return this.clinic.open(() => this.resume()); }
    if (st.id === 'ruler') {
      this.state = 'minigame';
      this.minigame = new MeasureScene(this.player, () => { this.minigame = null; this.state = 'play'; });
      return;
    }
    const cfg = { id: st.id, ...ActionLibrary.get(st.id) };
    if (!this.canAfford(cfg)) return;
    this.player.applyEffects({ money: -cfg.money, energy: -cfg.energy });
    this.hours -= cfg.hours; this.state = 'minigame';
    this.minigame = cfg.minigame(this, score => { this.minigame = null; this.finishAction(cfg, score); });
  }

  useNpc(npc) {
    if (npc.approached) return this.toast('Ya has hablado con ella hoy.');
    const cfg = { energy: 15, money: 0, hours: 1 };
    if (!this.canAfford(cfg)) return;
    this.player.applyEffects({ energy: -cfg.energy });
    this.hours -= cfg.hours; this.state = 'dialogue';
    this.approach.start(npc, () => this.resume());
  }

  finishAction(cfg, score) {
    this.applyWithFeedback(cfg.reward(score));
    this.effects.burst(this.player.x, this.player.y - 30, cfg.emoji, 7);
    this.audio[score >= 0.5 ? 'good' : 'bad']();
    if (score < 0.5) this.effects.shake();
    this.resume();
  }

  applyWithFeedback(fx) { this.trackTier(() => this.player.applyEffects(fx)); this.showGains(fx); }

  /** Floating "+1.2 Huesos" texts (does not change the player). */
  showGains(fx) {
    let i = 0;
    for (const [k, v] of Object.entries(fx)) {
      if (!v) continue;
      const bad = (v < 0) !== (k === 'copium');
      this.effects.addText(`${v > 0 ? '+' : ''}${Number(v).toFixed(k === 'money' ? 0 : 1)} ${Player.LABELS[k]}`, this.player.x, this.player.y - 70 - i++ * 16, bad ? '#ff6b6b' : '#6fcf97');
    }
  }

  resume() {
    this.state = 'play';
    if (this.player.copium >= 100) return this.end(false, 'Te han mogeado hasta el fondo. Tu copium llegó al límite.');
    if (this.hours <= 0) this.endDay(false);
  }

  endDay(slept) {
    const next = this.day + 1;
    if (next > this.maxDay) {
      const r = this.player.rating, won = r >= this.target;
      return this.end(won, won ? `Rating ${r.toFixed(1)}: ${FaceRenderer.tier(r)}. Entras a la fiesta y todos se giran.` : `Rating ${r.toFixed(1)}. No llegas a ${this.target}.`);
    }
    const p = this.player;
    this.state = 'transition';
    this.transition.start(`DÍA ${next}`, `${FaceRenderer.tier(p.rating)} · Rating ${p.rating.toFixed(1)} · ${p.heightCm.toFixed(0)} cm`, () => {
      this.day = next; p.applyEffects({ energy: slept ? 50 : 35 });
      this.hours = this.dayHours; this.phoneUsed = false; this.world.respawnNpcs();
      p.bruise = Math.max(0, p.bruise - 0.35); p.dizzy = 0; p.x = 150; p.y = 110;
    }, () => { this.state = 'play'; });
  }

  end(won, text) { this.state = 'end'; this.endInfo = { won, text }; this.audio[won ? 'good' : 'bad'](); }

  draw() {
    const ctx = this.ctx; ctx.save(); this.effects.applyShake(ctx);
    ctx.fillStyle = '#0d0b0a'; ctx.fillRect(0, 0, 800, 560);
    if (this.state === 'title') return this.drawTitle(ctx);
    if (this.state === 'end') return this.drawEnd(ctx);
    const p = this.player, t = performance.now() / 1000;
    ctx.save();
    if (p.dizzy > 0) { ctx.translate(400, 240); ctx.rotate(Math.sin(t * 2.5) * 0.015); ctx.translate(-400 + Math.sin(t * 3) * 5, -240); }
    this.world.draw(ctx, p);
    const sc = CharacterRenderer.scale(p.heightCm);
    const drawables = [...this.world.npcs, { y: p.y, draw: c => {
      CharacterRenderer.drawPlayer(c, p.x, p.y, p);
      Draw.text(c, `${p.name} · ${p.heightCm.toFixed(0)} cm`, p.x, p.y - 52 * sc - 6, { size: 11, align: 'center', color: p.fakeCm > 0 ? '#ffd23f' : '#fff' });
      if (p.dizzy > 0) Draw.text(c, '💫', p.x + Math.sin(t * 6) * 10, p.y - 52 * sc - 20, { size: 18, align: 'center', shadow: null });
    } }];
    drawables.sort((a, b) => a.y - b.y).forEach(d => d.draw(ctx));
    WorldRenderer.lighting(ctx, 1 - this.hours / this.dayHours, t);
    if (this.state === 'play') {
      this.world.npcs.forEach(n => {
        const msg = n.bark(p, t);
        if (msg && !n.isNear(p)) Draw.bubble(ctx, msg, n.x, n.y - 52 * CharacterRenderer.scale(n.cm) - 44, { border: n.archetype === 'snob' ? '#ff7bd5' : '#e8b94a' });
      });
      const nearNpc = this.world.nearestNpc(p);
      if (nearNpc && !this.world.nearestStation(p)) Draw.bubble(ctx, `Hablar con ${nearNpc.name} (15 energía, 1h)`, nearNpc.x, nearNpc.y - 52 * CharacterRenderer.scale(nearNpc.cm) - 44, { key: 'E' });
    }
    ctx.restore();
    this.effects.draw(ctx);
    if (this.toastTimer > 0) { Draw.panel(ctx, 200, 10, 400, 30, { border: '#d9534f' }); Draw.text(ctx, this.toastText, 400, 30, { size: 14, align: 'center', color: '#ffb3b0' }); }
    this.hud.draw(ctx, this);
    if (this.state === 'minigame') this.minigame.draw(ctx);
    this.dialogue.draw(ctx);
    this.transition.draw(ctx);
    ctx.restore();
  }

  drawTitle(ctx) {
    const t = performance.now() / 1000, p = this.player;
    const g = ctx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#1b1030'); g.addColorStop(1, '#3a1c2a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 560);
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i); ctx.fillStyle = '#fff'; ctx.fillRect((i * 97) % 800, (i * 53) % 260, 2, 2); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 14; i++) {
      const h = 80 + ((i * 37) % 90); ctx.fillStyle = '#120a1c'; ctx.fillRect(i * 58, 400 - h, 52, h);
      ctx.fillStyle = '#ffd98a'; for (let w = 0; w < h - 10; w += 16) if ((i * 7 + w) % 3) ctx.fillRect(i * 58 + 8, 400 - h + 8 + w, 6, 8), ctx.fillRect(i * 58 + 30, 400 - h + 8 + w, 6, 8);
    }
    ctx.fillStyle = '#1a1418'; ctx.fillRect(0, 400, 800, 160);
    Draw.text(ctx, 'ASCEND', 400, 100, { size: 70, color: '#e8b94a', align: 'center' });
    Draw.text(ctx, `${p.name.toUpperCase()}: de sub3 a Chad`, 400, 135, { size: 20, color: '#f3ead8', align: 'center' });
    FaceRenderer.draw(ctx, 220, 270, 140, p);
    p.moving = true; p.walkPhase = t * 8; CharacterRenderer.drawPlayer(ctx, 540, 400, p, 2.6); p.moving = false;
    Draw.text(ctx, `${FaceRenderer.tier(p.rating)} · ${p.heightCm} cm`, 220, 350, { size: 15, color: '#9a8f7c', align: 'center' });
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
    Draw.text(ctx, 'Pulsa ESPACIO para empezar', 400, 470, { size: 22, color: '#fff', align: 'center' });
    ctx.globalAlpha = 1;
    Draw.text(ctx, 'WASD mover · E interactuar · 1-4 elegir · M música', 400, 520, { size: 13, color: '#9a8f7c', align: 'center' });
    ctx.restore();
  }

  drawEnd(ctx) {
    const a = this.initial, b = this.player, win = this.endInfo.won;
    ctx.fillStyle = win ? '#102a1c' : '#2a1010'; ctx.fillRect(0, 0, 800, 560);
    Draw.text(ctx, win ? 'VICTORIA' : 'DERROTA', 400, 60, { size: 52, color: win ? '#6fcf97' : '#d9534f', align: 'center' });
    [[220, a, 'ANTES'], [580, b, 'DESPUÉS']].forEach(([x, who, label]) => {
      Draw.panel(ctx, x - 130, 85, 260, 360, { border: FaceRenderer.tierColor(who.rating) });
      FaceRenderer.draw(ctx, x, 170, 100, who); CharacterRenderer.drawPlayer(ctx, x, 390, who, 2);
      Draw.text(ctx, `${label}: ${FaceRenderer.tier(who.rating)}`, x, 425, { size: 14, color: '#e8b94a', align: 'center' });
      Draw.text(ctx, `${who.heightCm.toFixed(0)} cm · ${who.rating.toFixed(1)}`, x, 440, { size: 12, color: '#c9bfae', align: 'center' });
    });
    Draw.text(ctx, this.endInfo.text, 400, 480, { size: 15, color: '#f3ead8', align: 'center', max: 760 });
    Draw.text(ctx, 'Pulsa ESPACIO para jugar de nuevo', 400, 520, { size: 15, color: '#9a8f7c', align: 'center' });
    ctx.restore();
  }
}
