/** Character data (stats, resources, height) and movement. */
class Player {
  static LABELS = { face: 'Huesos', skin: 'Piel', hair: 'Pelo', body: 'Físico', frame: 'Hombros', confidence: 'Confianza', money: 'Dinero', energy: 'Energía', clout: 'Clout', copium: 'Copium', posture: 'Postura cm' };
  static WEIGHTS = { face: 0.2, skin: 0.15, hair: 0.15, body: 0.15, frame: 0.1, confidence: 0.1 };

  constructor() {
    this.stats = { face: 2, skin: 3, hair: 3, body: 2, frame: 3, confidence: 2 };
    this.money = 60; this.energy = 100; this.clout = 0; this.copium = 0; this.bruise = 0;
    this.name = 'Chud';
    this.dizzy = 0;
    this.flags = new Set(); // owned items and procedures
    this.baseHeight = 165; this.postureCm = 0;
    this.x = 150; this.y = 110; this.speed = 150;
    this.walkPhase = 0; this.moving = false; this.facing = 1;
  }

  /** Extra centimeters from fraudmaxxing (best shoe item + hair volume). */
  get fakeCm() { return (this.flags.has('lifts') ? 6 : this.flags.has('insoles') ? 3 : 0) + (this.flags.has('volume') ? 1.5 : 0); }
  get realCm() { return this.baseHeight + this.postureCm; }
  get heightCm() { return this.realCm + this.fakeCm; }

  get rating() {
    let sum = 0;
    for (const k in Player.WEIGHTS) sum += this.stats[k] * Player.WEIGHTS[k];
    sum += Math.max(0, Math.min(10, (this.heightCm - 160) / 2)) * 0.15;
    return Math.min(10, sum + this.clout / 50);
  }

  applyEffects(fx) {
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    for (const [k, v] of Object.entries(fx)) {
      if (k in this.stats) this.stats[k] = clamp(this.stats[k] + v, 0, 10);
      else if (k === 'posture') this.postureCm = Math.min(3, this.postureCm + v);
      else if (k === 'energy') this.energy = clamp(this.energy + v, 0, 100);
      else if (k === 'copium') this.copium = clamp(this.copium + v, 0, 100);
      else if (k === 'money') this.money = Math.max(0, this.money + v);
      else if (k === 'clout') this.clout = Math.max(0, this.clout + v);
    }
  }

  update(dt, input, world) {
    let dx = (input.isDown('ArrowRight', 'KeyD') ? 1 : 0) - (input.isDown('ArrowLeft', 'KeyA') ? 1 : 0);
    let dy = (input.isDown('ArrowDown', 'KeyS') ? 1 : 0) - (input.isDown('ArrowUp', 'KeyW') ? 1 : 0);
    if (dx && dy) { dx *= 0.707; dy *= 0.707; }
    if (this.dizzy > 0) { this.dizzy = Math.max(0, this.dizzy - dt); dx += Math.sin(performance.now() / 250) * 0.7; dy += Math.cos(performance.now() / 310) * 0.5; }
    const nx = this.x + dx * this.speed * dt, ny = this.y + dy * this.speed * dt;
    if (!world.collides(nx, this.y)) this.x = Math.max(10, Math.min(world.width - 10, nx));
    if (!world.collides(this.x, ny)) this.y = Math.max(20, Math.min(world.height - 6, ny));
    this.moving = !!(dx || dy);
    if (dx) this.facing = dx > 0 ? 1 : -1;
    if (this.moving) this.walkPhase += dt * 11;
  }
}
