/** Fraudmaxxing shop: items that add fake centimeters. */
class Shop {
  static ITEMS = [
    { id: 'insoles', label: 'Plantillas (+3 cm) 25€', price: 25 },
    { id: 'lifts', label: 'Zapatos con alzas (+6 cm) 55€', price: 55 },
    { id: 'volume', label: 'Fijador de volumen (+1.5 cm) 15€', price: 15 }
  ];

  constructor(game) { this.game = game; }

  open(onDone) {
    const p = this.game.player;
    const options = Shop.ITEMS.map(item => ({
      label: item.label + (p.flags.has(item.id) ? ' [comprado]' : ''),
      onPick: () => this.buy(item, onDone)
    }));
    options.push({ label: 'Salir de la tienda', onPick: onDone });
    this.game.dialogue.showChoices(`Tienda de fraudmaxxing. Tienes ${p.money}€ y mides ${p.heightCm.toFixed(1)} cm.`, options);
  }

  buy(item, onDone) {
    const g = this.game, p = g.player, again = () => this.open(onDone);
    if (p.flags.has(item.id)) return g.dialogue.showLines(['Ya tienes eso.'], again);
    if (p.money < item.price) return g.dialogue.showLines(['No te llega el dinero.'], again);
    g.trackTier(() => { p.money -= item.price; p.flags.add(item.id); p.applyEffects({ copium: 3 }); });
    g.effects.burst(p.x, p.y - 30, '📏', 8); g.audio.good();
    g.dialogue.showLines([`Compras: ${item.label}. Ahora mides ${p.heightCm.toFixed(1)} cm (real: ${p.realCm.toFixed(1)}).`], again);
  }
}
