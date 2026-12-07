// Fans of Armada · dominio · OBJETIVO: lo que pide un escenario de campaña para ganar (ADR 345). Por ahora uno: llevar una nave
// propia junto a un punto (el pecio) y quedarse allí unos turnos seguidos. Cuenta al acabar cada turno; si ninguna nave propia viva está
// dentro del radio, vuelve a cero.
'use strict';
AR.Objetivo = class Objetivo {
  #def;
  #llevados = 0;

  constructor(def) {
    this.#def = def;
  }

  // def = { x, y, radio, turnos }. Resultado: el objetivo, o 'objetivo-invalido'
  static nuevo(def) {
    const bien = def && [def.x, def.y].every(Number.isFinite) && def.radio > 0 && Number.isInteger(def.turnos) && def.turnos > 0;
    return bien ? AR.ok(new Objetivo(def)) : AR.error('objetivo-invalido', { ...def });
  }

  get cumplido() { return this.#llevados >= this.#def.turnos; }
  // una foto para pintar: dónde está, su radio, los turnos que pide y los que lleva
  estado() { return { x: this.#def.x, y: this.#def.y, radio: this.#def.radio, turnos: this.#def.turnos, llevados: this.#llevados }; }

  // acaba un turno: si alguna nave viva del jugador está dentro del radio, suma uno; si no, vuelve a cero
  cuenta(naves) {
    const dentro = naves.some(n => n.viva && n.bando === 'jugador' && AR.geo.dist(n, this.#def) <= this.#def.radio);
    this.#llevados = dentro ? Math.min(this.#def.turnos, this.#llevados + 1) : 0;
  }
};
