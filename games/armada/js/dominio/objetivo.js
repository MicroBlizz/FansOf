// Fans of Armada · dominio · OBJETIVO: lo que pide un escenario de campaña para ganar. Dos clases (ADR 345 y 351):
// - zona: llevar una nave propia junto a un punto y quedarse allí unos turnos seguidos. Cuenta al acabar cada turno; si ninguna nave
//   propia viva está dentro del radio, vuelve a cero.
// - destruir: hundir todas las naves enemigas de un casco (el jefe). Cuenta al acabar cada turno las que han caído.
'use strict';
AR.Objetivo = class Objetivo {
  #def;
  #llevados = 0;

  constructor(def) {
    this.#def = def;
  }

  // def = { x, y, radio, turnos } (zona) o { destruir, total } (el casco que hay que hundir y cuántas naves de ese casco saca el
  // escenario). Resultado: el objetivo, o 'objetivo-invalido'
  static nuevo(def) {
    return Objetivo.#bien(def) ? AR.ok(new Objetivo({ ...def })) : AR.error('objetivo-invalido', { ...def });
  }
  static #bien(def) {
    if (!def) return false;
    if (def.destruir !== undefined) return typeof def.destruir === 'string' && Number.isInteger(def.total) && def.total > 0;
    return [def.x, def.y].every(Number.isFinite) && def.radio > 0 && Number.isInteger(def.turnos) && def.turnos > 0;
  }

  get #pide() { return this.#def.destruir === undefined ? this.#def.turnos : this.#def.total; }
  get cumplido() { return this.#llevados >= this.#pide; }
  // una foto para pintar: zona = dónde está, su radio, los turnos que pide y los que lleva; destruir = el casco, cuántas pide
  // (`turnos`) y cuántas han caído (`llevados`)
  estado() {
    const d = this.#def;
    if (d.destruir !== undefined) return { destruir: d.destruir, turnos: d.total, llevados: this.#llevados };
    return { x: d.x, y: d.y, radio: d.radio, turnos: d.turnos, llevados: this.#llevados };
  }

  // acaba un turno. Zona: si alguna nave viva del jugador está dentro del radio, suma uno; si no, vuelve a cero. Destruir: cuenta las
  // naves enemigas del casco que han caído
  cuenta(naves) {
    const d = this.#def;
    if (d.destruir !== undefined) {
      this.#llevados = naves.filter(n => n.bando === 'enemigo' && n.casco === d.destruir && !n.viva).length;
      return;
    }
    const dentro = naves.some(n => n.viva && n.bando === 'jugador' && AR.geo.dist(n, d) <= d.radio);
    this.#llevados = dentro ? Math.min(d.turnos, this.#llevados + 1) : 0;
  }
};
