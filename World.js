/** An interactable object placed in the world (drawn by StationRenderer). */
class Station {
  constructor(cfg) { Object.assign(this, cfg); }
  isNear(p) { return Math.hypot(p.x - this.x, p.y - this.y) < 48; }
}

/** Wandering woman. archetype: 'friendly' or 'snob' (judgemental). */
class Npc {
  static NAMES = ['Lucía', 'Marta', 'Carla', 'Sofía', 'Irene', 'Paula', 'Elena', 'Valeria'];
  static OUTFITS = ['#c0507a', '#4a7ac0', '#7ac04a', '#e0a030', '#8a5ac0', '#d0d0d0'];
  static HAIRS = ['#1a0f0a', '#5a3418', '#d9b44a', '#8a2a1a'];
  static STYLES = ['long', 'bob', 'bun', 'pony'];
  static SKINS = ['#f2c9a5', '#e0ac82', '#c68b63', '#8d5a3b'];
  static pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  static spawnGroup() {
    const looks = [Npc.pick([3, 4]), Npc.pick([5, 6]), Npc.pick([7, 8, 9]), Npc.pick([6, 7, 8])];
    const names = [...Npc.NAMES].sort(() => Math.random() - 0.5);
    const group = looks.map((l, i) => new Npc(60 + Math.random() * 680, 280 + Math.random() * 110, l, names[i]));
    group[2].archetype = 'snob';
    return group;
  }

  constructor(x, y, looks, name) {
    this.x = x; this.y = y; this.looks = looks; this.name = name; this.archetype = 'friendly';
    this.outfit = Npc.pick(Npc.OUTFITS); this.hair = Npc.pick(Npc.HAIRS); this.style = Npc.pick(Npc.STYLES);
    this.skinTone = Npc.pick(Npc.SKINS); this.outfitType = Npc.pick(['dress', 'jeans']); this.shoe = Npc.pick(['#111', '#8a2a2a', '#eee']);
    this.bag = Math.random() < 0.4; this.cm = 152 + Math.floor(Math.random() * 27);
    this.vx = 0; this.vy = 0; this.timer = 0; this.mood = ''; this.approached = false; this.walkPhase = 0;
  }

  isNear(p) { return Math.hypot(p.x - this.x, p.y - this.y) < 44; }

  /** Short comment about the player, depends on their current looks and height. */
  bark(p, t) {
    if (Math.hypot(p.x - this.x, p.y - this.y) > 140 || this.approached) return '';
    let pool = [];
    if (this.archetype === 'snob') {
      if (p.heightCm < 170) pool.push('Pff, qué bajito...', '¿Mides 1,60?', 'Jajaja, enano.');
      if (p.fakeCm >= 3) pool.push('Esas alzas se ven...', 'Plantillas, ¿eh?');
      if (p.rating < 4.5) pool.push('Normie feo.', 'Mogeado.', 'Ni lo intentes.');
      else if (p.rating < 6) pool.push('No eres mi tipo.', 'Mmm... meh.');
      if (!pool.length) pool = ['Mmm... no está mal.', '¿Y tú quién eres?'];
    } else pool = p.rating < 4 ? ['Hola...', '¿Eh?'] : p.rating < 6 ? ['😊', 'Hola'] : ['😍 ¡Hola!', '👀'];
    return pool[Math.floor(t / 3) % pool.length];
  }

  update(dt) {
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 1 + Math.random() * 2;
      const moving = Math.random() < 0.7;
      this.vx = moving ? (Math.random() - 0.5) * 60 : 0; this.vy = moving ? (Math.random() - 0.5) * 40 : 0;
    }
    if (this.vx || this.vy) this.walkPhase += dt * 8;
    this.x = Math.max(20, Math.min(780, this.x + this.vx * dt));
    this.y = Math.max(270, Math.min(405, this.y + this.vy * dt));
  }

  draw(ctx) { CharacterRenderer.drawWoman(ctx, this); }
}

/** Map layout, collisions, stations and NPCs. */
class World {
  constructor() {
    this.width = 800; this.height = 480;
    this.zones = [
      { name: 'CASA', x: 0, y: 0, w: 260, h: 200 }, { name: 'GIMNASIO', x: 276, y: 0, w: 264, h: 200 },
      { name: 'BARBERÍA Y CLÍNICA', x: 556, y: 0, w: 244, h: 200 }, { name: 'CALLE', x: 0, y: 216, w: 800, h: 264 }
    ];
    this.walls = [[0, 200, 100, 16], [160, 200, 200, 16], [420, 200, 200, 16], [680, 200, 120, 16], [260, 0, 16, 200], [540, 0, 16, 200]];
    const S = cfg => new Station(cfg);
    this.stations = [
      S({ id: 'mirror', x: 60, y: 75, label: 'Espejo: skincare y mewing' }), S({ id: 'ruler', x: 45, y: 165, label: 'Metro: medir tu altura' }),
      S({ id: 'bed', x: 215, y: 70, label: 'Cama: dormir y acabar el día' }), S({ id: 'phone', x: 215, y: 160, label: 'Móvil: foros y mensajes' }),
      S({ id: 'hammer', x: 115, y: 165, label: 'Martillo: bonesmashing (¡NO funciona!)' }),
      S({ id: 'gym', x: 340, y: 90, label: 'Banco: entrenar físico' }), S({ id: 'bar', x: 470, y: 90, label: 'Barra: postura y altura' }),
      S({ id: 'barber', x: 640, y: 85, label: 'Barbero: corte de pelo (20€)' }), S({ id: 'clinic', x: 585, y: 150, label: 'Clínica estética: cambia tu cara' }),
      S({ id: 'shop', x: 745, y: 150, label: 'Tienda: alzas y plantillas' }), S({ id: 'office', x: 740, y: 430, label: 'Oficina: trabajar' })
    ];
    this.npcs = Npc.spawnGroup();
  }

  collides(x, y) {
    const b = { x: x - 8, y: y - 6, w: 16, h: 14 };
    return this.walls.some(([wx, wy, ww, wh]) => b.x < wx + ww && b.x + b.w > wx && b.y < wy + wh && b.y + b.h > wy);
  }

  nearestStation(p) { return this.stations.find(s => s.isNear(p)) || null; }
  nearestNpc(p) { return this.npcs.find(n => n.isNear(p)) || null; }
  respawnNpcs() { this.npcs = Npc.spawnGroup(); }
  update(dt) { this.npcs.forEach(n => n.update(dt)); }
  draw(ctx, player) { WorldRenderer.draw(ctx, this, player); }
}
