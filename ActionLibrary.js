/** Rules for each station: cost, time, minigame and reward by score. */
class ActionLibrary {
  static CONFIG = {
    gym: { hours: 2, energy: 25, money: 0, emoji: '💦', minigame: (g, d) => new TimingMinigame('Press de banca', d, 5, 'gym', g.player), reward: s => ({ body: 0.2 + 1.1 * s, frame: 0.2 * s, confidence: 0.2 }) },
    bar: { hours: 1, energy: 15, money: 0, emoji: '⬆️', minigame: (g, d) => new TimingMinigame('Postura y estiramientos', d, 4, 'posture', g.player), reward: s => ({ posture: 0.15 + 0.35 * s, frame: 0.1 * s, face: 0.3 * s }) },
    mirror: { hours: 1, energy: 5, money: 8, emoji: '✨', minigame: (g, d) => new SequenceMinigame('Rutina de skincare', d, 8, '🧴', g.player), reward: s => ({ skin: 0.1 + 0.9 * s, face: 0.1 + 0.3 * s }) },
    barber: { hours: 1, energy: 5, money: 20, emoji: '✂️', minigame: (g, d) => new SequenceMinigame('Corte de pelo', d, 6, '✂️', g.player), reward: s => ({ hair: 0.4 + 1.0 * s }) },
    office: { hours: 3, energy: 20, money: 0, emoji: '💶', minigame: (g, d) => new MashMinigame('Turno de trabajo', d, g.player), reward: s => ({ money: Math.round(20 + 30 * s) }) },
    hammer: { hours: 1, energy: 20, money: 0, emoji: '💥', minigame: (g, d) => new BonesmashScene(g, d), reward: s => (s ? { face: 0.1 } : { energy: -10, face: -0.6, copium: 15, confidence: -0.3 }) }
  };
  static get(id) { return ActionLibrary.CONFIG[id]; }
}
