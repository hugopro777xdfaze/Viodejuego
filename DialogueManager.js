/** Story content: intro and branching phone events. */
class DialogueManager {
  static INTRO = [
    'Te llamas Chud, eres sub3 y estás harto de pasar desapercibido. Tienes 12 días para convertirte en Chad.',
    'Muévete con WASD o las flechas. Acércate a un objeto y pulsa E para usarlo.',
    'Entrena en el gimnasio, cuida tu piel, ve al barbero y sal a la calle. Tu altura importa: mejora la postura o haz fraudmaxxing en la tienda.',
    'Objetivo: rating 7.0 (Chad). Mira tu cara abajo a la izquierda: cambiará contigo. Cuidado con la creída de la calle: se burla de todo. Cuidado con el copium: si llega a 100, te mogean para siempre. ¡Suerte!'
  ];

  static EVENTS = [
    { text: 'En un foro te recomiendan golpearte la mandíbula con un martillo para bonesmashear.', choices: [
      { label: 'Ignorarlo y leer información seria', fx: { face: 0.2, copium: -5 }, result: 'Buen criterio. No hay atajos seguros.' },
      { label: 'Probarlo', smash: true, fx: { energy: -40, face: -0.6, copium: 15 }, result: 'Pésima idea. Acabas en urgencias.' } ] },
    { text: 'Tienes 200 espectadores en directo.', choices: [
      { label: 'Mostrar tu rutina', fx: { clout: 5, confidence: 0.4, copium: 5 }, result: 'El chat te aplaude (y te trolea un poco).' },
      { label: 'Apagar y descansar', fx: { energy: 15 }, result: 'Qué bien sienta el silencio.' } ] },
    { text: 'Un influencer vende plantillas mágicas para ganar altura.', choices: [
      { label: 'Comprarlas (30€)', grant: 'insoles', fx: { money: -30, copium: 8 }, result: 'Plantillas puestas: +3 cm de pura estafa.' },
      { label: 'Pasar del tema', fx: { confidence: 0.2 }, result: 'Prefieres ganártelo tú.' } ] },
    { text: 'Un dermatólogo online ofrece una consulta rápida.', choices: [
      { label: 'Pagar (15€)', fx: { money: -15, skin: 0.8 }, result: 'Rutina personalizada.' },
      { label: 'Ver tutoriales gratis', fx: { skin: 0.2 }, result: 'Algo aprendes.' } ] },
    { text: 'Una chica de tu clase dice: "Sin zapatos pareces más bajo".', choices: [
      { label: 'Reírte y seguirle el rollo', fx: { confidence: 0.3, copium: -3 }, result: 'Se ríe contigo. Punto para ti.' },
      { label: 'Ponerte a la defensiva', fx: { copium: 8, confidence: -0.3 }, result: 'Ahora todos miran tus zapatos.' } ] },
    { text: 'Un streamer dice que la clínica estética te cambia la cara de verdad.', choices: [
      { label: 'Ahorrar para la clínica', fx: { confidence: 0.3 }, result: 'Un plan serio: trabajar y ahorrar.' },
      { label: 'Pasar del tema', fx: {}, result: 'Ya veremos.' } ] },
    { text: 'Subes una foto con filtro y alguien comenta: "Esa no eres tú".', choices: [
      { label: 'Borrar la foto', fx: { copium: -4, confidence: -0.2 }, result: 'Mejor así.' },
      { label: 'Defenderte en los comentarios', fx: { copium: 10 }, result: 'Mala idea. Todos se ríen.' } ] },
    { text: 'Un gym bro te ofrece entrenar juntos.', choices: [
      { label: 'Aceptar', fx: { body: 0.6, energy: -15, confidence: 0.3 }, result: 'Entrenas fuerte y aprendes.' },
      { label: 'Rechazar', fx: {}, result: 'Prefieres ir solo.' } ] },
    { text: 'Tu mejor amigo te dice que eres más que tu cara.', choices: [
      { label: 'Escucharle', fx: { confidence: 0.5, copium: -10 }, result: 'Tiene razón.' },
      { label: 'Reírte de él', fx: { copium: 10 }, result: 'Su silencio lo dice todo.' } ] }
  ];

  constructor(game) { this.game = game; this.queue = []; }

  playIntro(onDone) { this.game.dialogue.showLines(DialogueManager.INTRO, onDone); }

  playRandomEvent(onDone) {
    if (!this.queue.length) this.queue = [...DialogueManager.EVENTS].sort(() => Math.random() - 0.5);
    const ev = this.queue.pop();
    this.game.dialogue.showChoices(ev.text, ev.choices.map(c => ({
      label: c.label,
      onPick: () => {
        const g = this.game;
        if (!c.smash) { if (c.grant) g.trackTier(() => g.player.flags.add(c.grant)); g.applyWithFeedback(c.fx); return g.dialogue.showLines([c.result], onDone); }
        g.state = 'minigame';
        g.minigame = new BonesmashScene(g, lucky => {
          g.minigame = null; g.state = 'dialogue';
          g.applyWithFeedback(lucky ? { face: 0.1 } : c.fx);
          g.dialogue.showLines([lucky ? 'Has tenido suerte. No lo repitas.' : c.result], onDone);
        });
      }
    })));
  }
}
