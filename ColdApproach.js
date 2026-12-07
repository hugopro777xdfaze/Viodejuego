/** Three-round conversation. Friendly women are fair; the "snob" judges your height and looks. */
class ColdApproach {
  static FRIENDLY = [
    { prompt: () => 'Te acercas a ella. ¿Cómo abres?', lines: [
      { label: 'Un saludo sencillo', base: 0.4, win: 'Te devuelve la sonrisa.', lose: 'Te mira con prisa.' },
      { label: 'Un piropo ingenioso', base: 0.2, win: 'Se ríe de verdad.', lose: 'Silencio incómodo.' },
      { label: 'Ponerte a su lado para comparar alturas', base: 0.1, win: 'Le hace gracia y se ríe.', lose: 'Te mira raro. Qué vergüenza.' } ] },
    { prompt: () => 'La conversación sigue. ¿Qué dices?', lines: [
      { label: 'Preguntar por sus planes', base: 0.4, win: 'Te cuenta su día.', lose: 'Responde con monosílabos.' },
      { label: 'Hablar de tu skincare', base: 0.15, win: 'Le interesa. ¡Rarísimo!', lose: 'Bosteza.' },
      { label: 'Soltar jerga looksmaxxing', base: 0.05, win: 'Se parte de risa contigo.', lose: 'Te han mogeado.' } ] },
    { prompt: () => 'Es momento de cerrar.', lines: [
      { label: 'Pedir su número con calma', base: 0.35, win: 'Te lo da.', lose: 'Dice que otro día.' },
      { label: 'Proponer un café ahora', base: 0.2, win: '¡Dice que sí!', lose: 'Tiene prisa.' },
      { label: 'Marcharte con misterio', base: 0.1, win: 'Te llama de vuelta.', lose: 'Solo te ve alejarte.' } ] }
  ];

  static SNOB = [
    { prompt: (p, n) => p.heightCm < 172 ? `"¿Mides ${p.heightCm.toFixed(0)}? Ja. Qué bajito." Te mira de arriba abajo.` : '"Otro normie feo más..." Te escanea con desprecio.', lines: [
      { label: 'Sonreír y no entrar al trapo', base: 0.35, win: 'Se sorprende: esperaba que te enfadaras.', lose: '"Qué patético." Sus amigas se ríen.' },
      { label: 'Contraatacar con humor', base: 0.2, win: 'Se le escapa una risa. Solo una.', lose: '"Qué gracia, ninguna." Giro de ojos.' },
      { label: 'Decir que la altura es solo un número', base: 0.1, win: 'Levanta una ceja, algo impresionada.', lose: '"Eso dicen todos los bajitos." Risas.' } ] },
    { prompt: p => p.fakeCm >= 3 ? '"Esas alzas se ven desde aquí, ¿eh?" Sus amigas ríen.' : '"No eres mi tipo. ¿Siquiera haces gym?"', lines: [
      { label: 'Mantener la calma con seguridad', base: 0.3, win: 'Duda un segundo. Algo ha cambiado.', lose: 'Ni te mira. Mogeado.' },
      { label: 'Pedirle que te mire a los ojos', base: 0.2, win: 'Te mira. Unos segundos de silencio.', lose: '"No." Y se da la vuelta.' },
      { label: 'Irte sin decir nada', base: 0.4, win: 'Te llama: "Oye, espera..."', lose: 'No le importa que te vayas.' } ] },
    { prompt: () => '"Venga, impresióname. Tienes 10 segundos."', lines: [
      { label: 'Hacerle una pregunta sincera', base: 0.3, win: 'Responde de verdad. Hay conexión.', lose: '"Qué aburrido." Mira el móvil.' },
      { label: 'Reírte de ti mismo', base: 0.25, win: 'Se ríe contigo, no de ti.', lose: '"Sí, eres un chiste." Ouch.' },
      { label: 'Presumir de tus stats', base: 0.1, win: '"Vale, algo de mérito tienes."', lose: '"Sigues siendo un normie." Todos te miran.' } ] }
  ];

  constructor(game) { this.game = game; }

  start(npc, done) {
    const g = this.game, p = g.player;
    Object.assign(this, { npc, done, round: 0, score: 0, penalty: 0, snob: npc.archetype === 'snob' });
    this.rounds = this.snob ? ColdApproach.SNOB : ColdApproach.FRIENDLY;
    this.speaker = { name: npc.name, draw: (c, x, y, s) => CharacterRenderer.drawWomanFace(c, x, y, npc, s) };
    const lines = [`Tú mides ${p.heightCm.toFixed(0)} cm. ${npc.name} mide ${npc.cm} cm.`];
    if (p.fakeCm >= 3 && Math.random() < 0.2 + npc.looks * 0.02) {
      lines.push('¡Se ha fijado en tus alzas! Te mira los zapatos...');
      this.penalty = 0.12; npc.mood = '🤨'; g.applyWithFeedback({ copium: 6, confidence: -0.4 });
    }
    g.dialogue.showLines(lines, () => this.next(), this.speaker);
  }

  next() {
    if (this.round >= this.rounds.length) return this.finish();
    const r = this.rounds[this.round], p = this.game.player;
    this.game.dialogue.showChoices(r.prompt(p, this.npc), r.lines.map(l => ({ label: l.label, onPick: () => this.pick(l) })), this.speaker);
  }

  pick(line) {
    const p = this.game.player, n = this.npc;
    const heightBonus = Math.max(-0.15, Math.min(0.15, (p.heightCm - n.cm) * 0.012));
    const chance = Math.min(0.95, Math.max(0.05, line.base + p.rating * 0.06 + p.stats.confidence * 0.03 + heightBonus - (n.looks - 5) * 0.05 - this.penalty - (this.snob ? 0.08 : 0)));
    const ok = Math.random() < chance;
    if (ok) this.score++;
    this.game.audio[ok ? 'good' : 'bad']();
    n.mood = ok ? '😊' : (this.snob ? '😏' : '😒');
    this.game.effects.burst(n.x, n.y - 60, ok ? '💖' : '💨', 4);
    this.game.dialogue.showLines([ok ? line.win : line.lose], () => { this.round++; this.next(); }, this.speaker);
  }

  finish() {
    const g = this.game, n = this.npc, win = this.score >= 2;
    if (win) g.applyWithFeedback({ clout: Math.round((2 + n.looks * (this.snob ? 0.9 : 0.6)) * 10) / 10, confidence: this.snob ? 1.2 : 0.8 });
    else {
      g.applyWithFeedback({ confidence: this.snob ? -0.6 : -0.3, copium: this.snob ? 12 : (n.looks >= 8 ? 10 : 6) });
      if (this.snob) { g.effects.shake(0.4); g.world.npcs.forEach(o => { if (o !== n && Math.hypot(o.x - n.x, o.y - n.y) < 220) o.mood = '🤭'; }); }
    }
    n.approached = true; n.mood = win ? '😍' : '😑';
    const text = win ? (this.snob ? '¡Has ganado el respeto de la creída!' : 'Cold approach exitoso.') : (this.snob ? 'Humillación total. Todos se ríen de ti.' : 'Cold approach fallido. Aprendes algo.');
    g.dialogue.showLines([text], this.done);
  }
}
