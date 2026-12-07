/** Aesthetic clinic: real, expensive procedures that visibly improve your face, with painful recovery. */
class Clinic {
  static PROCEDURES = [
    { id: 'jaw', label: 'Relleno de mandíbula y pómulos (80€)', price: 80, hours: 1, minEnergy: 20, odds: [0.7, 0.25, 0.05], tool: '💉', fx: { face: 1.6 }, pain: { energy: -25, bruise: 0.6, dizzy: 12 }, result: 'Mandíbula marcada y pómulos definidos.' },
    { id: 'maxillo', label: 'Cirugía maxilofacial: mandíbula y mentón (150€)', price: 150, hours: 3, minEnergy: 50, odds: [0.6, 0.28, 0.12], tool: '🩻', fx: { face: 2.6 }, pain: { energy: -40, bruise: 0.9, dizzy: 20 }, result: 'Mandíbula y mentón remodelados: el cambio es enorme.' },
    { id: 'hairgraft', label: 'Injerto capilar (120€)', price: 120, hours: 1, minEnergy: 20, odds: [0.75, 0.2, 0.05], tool: '🧬', fx: { hair: 2.5 }, pain: { energy: -20, bruise: 0.3, dizzy: 6 }, result: 'Las entradas desaparecen.' }
  ];

  constructor(game) { this.game = game; }

  /** Rolls the real-life outcome: great, partial or complication. */
  roll(proc) {
    const [great, ok] = proc.odds, r = Math.random();
    if (r < great) return { ...proc, quality: 'great' };
    if (r < great + ok) return { ...proc, quality: 'ok', fx: this.scale(proc.fx, 0.5), result: 'Resultado correcto, pero menos marcado de lo esperado.' };
    return { ...proc, quality: 'bad', fx: this.scale(proc.fx, 0.15), copium: 8, pain: { energy: proc.pain.energy - 15, bruise: 1, dizzy: proc.pain.dizzy + 10 }, result: 'Complicación: hinchazón excesiva y leve asimetría. Casi sin mejora. Tocará una revisión.' };
  }

  scale(fx, k) { return Object.fromEntries(Object.entries(fx).map(([key, v]) => [key, Math.round(v * k * 10) / 10])); }

  open(onDone) {
    const p = this.game.player;
    const options = Clinic.PROCEDURES.map(proc => ({ label: proc.label + ` · riesgo ${Math.round(proc.odds[2] * 100)}%` + (p.flags.has(proc.id) ? ' [hecho]' : ''), onPick: () => this.buy(proc, onDone) }));
    options.push({ label: 'Salir de la clínica', onPick: onDone });
    this.game.dialogue.showChoices(`Clínica estética. Tienes ${p.money}€. Cada procedimiento duele y deja secuelas.`, options, { name: 'Doctora', draw: (c, x, y, s) => c.fillText('🩺', x - s / 3, y + s / 4) });
  }

  buy(proc, onDone) {
    const g = this.game, p = g.player, again = () => this.open(onDone);
    if (p.flags.has(proc.id)) return g.dialogue.showLines(['Ya te hiciste ese procedimiento.'], again);
    if (p.money < proc.price) return g.dialogue.showLines(['No tienes dinero suficiente.'], again);
    if (p.energy < proc.minEnergy) return g.dialogue.showLines([`Necesitas al menos ${proc.minEnergy} de energía para operarte.`], again);
    if (g.hours < proc.hours) return g.dialogue.showLines(['Es demasiado tarde para operarte hoy.'], again);
    const out = this.roll(proc);
    p.money -= proc.price; g.hours -= proc.hours;
    if (out.quality !== 'bad') p.flags.add(proc.id);
    g.state = 'minigame';
    g.minigame = new ProcedureScene(g, out, () => {
      g.minigame = null; g.state = 'dialogue'; g.showGains({ ...out.fx, energy: out.pain.energy });
      g.dialogue.showLines([`${out.result} Pero te duele y${out.pain.dizzy ? ' estás mareado' : ' estás cansado'}. Descansa.`], again);
    });
  }
}
