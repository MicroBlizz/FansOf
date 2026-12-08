// Fans of Armada · dominio · AVERÍAS: la vida de los módulos de una nave en combate (ADR del daño por módulo). Cada hueco mira hacia un
// sector; cuando un impacto llega al casco, una parte de lo que quita cae sobre un módulo: el que mira hacia ese sector o, si no hay
// ninguno que funcione, el que tenga más vida (el primero si empatan). Sin azar. Un módulo a cero queda roto hasta el final del combate; un
// EMP deja sin funcionar unos segundos el del sector donde da. La nave pregunta cuáles no funcionan para rehacer sus cifras (AR.modulos).
'use strict';
AR.Averias = class Averias {
  #huecos;   // [{ id, sector, vida, aturdido }] en el orden de los huecos
  #reglas;

  constructor(huecos, reglas) {
    this.#huecos = huecos;
    this.#reglas = reglas;
  }

  // modulos = los ids montados, en el orden de los huecos; sectores = el sector al que mira cada hueco (AR.SECTORES; uno que falte no mira
  // a ninguno); reglas = ARMADA.averias ({ parte, vida, emp }), o null para una nave cuyos módulos no se averían.
  // Resultado: las averías, o 'averias-invalidas' (parte fuera de 0 a 1, vida que no sea positiva o emp negativo) / 'sectores-invalidos'
  static nuevas(modulos, sectores, reglas) {
    if (!reglas) return AR.ok(new Averias([], null));
    const { parte, vida, emp } = reglas;
    if (!(parte >= 0 && parte <= 1 && vida > 0 && emp >= 0)) return AR.error('averias-invalidas', { ...reglas });
    const lista = sectores ?? [];
    if (!Array.isArray(lista) || lista.some(s => s !== null && !AR.SECTORES.includes(s))) return AR.error('sectores-invalidos', { sectores });
    return AR.ok(new Averias(modulos.map((id, i) => ({ id, sector: lista[i] ?? null, vida, aturdido: 0 })), reglas));
  }

  // los índices de los huecos cuyo módulo no funciona ahora (roto o aturdido), y los de los rotos y los aturdidos por separado
  get apagados() { return this.#huecos.flatMap((h, i) => (h.vida <= 0 || h.aturdido > 0 ? [i] : [])); }
  get rotos() { return this.#huecos.flatMap((h, i) => (h.vida <= 0 ? [i] : [])); }
  get aturdidos() { return this.#huecos.flatMap((h, i) => (h.vida > 0 && h.aturdido > 0 ? [i] : [])); }
  // una foto para pintar: por hueco, su módulo, su sector, la vida que le queda y la de partida, si está roto y los segundos de EMP
  estado() {
    return this.#huecos.map(h => ({ id: h.id, sector: h.sector, vida: h.vida, max: this.#reglas.vida, roto: h.vida <= 0, aturdido: h.aturdido }));
  }

  // el hueco que recibe en un sector: el que mira hacia él y no está roto; si no hay, el que más vida tiene. -1 si están todos rotos
  #blanco(sector) {
    const vivos = this.#huecos.map((h, i) => i).filter(i => this.#huecos[i].vida > 0);
    const deCara = vivos.find(i => this.#huecos[i].sector === sector);
    if (deCara !== undefined) return deCara;
    return vivos.reduce((mejor, i) => (mejor < 0 || this.#huecos[i].vida > this.#huecos[mejor].vida ? i : mejor), -1);
  }

  // un impacto quita `casco` al casco por un sector: su parte cae sobre un módulo. Resultado: { hueco, quitado, roto } (roto: si se ha
  // roto con este golpe), o null si no le llega nada a ningún módulo
  golpea(sector, casco) {
    const dano = casco * (this.#reglas?.parte ?? 0);
    const i = dano > 0 ? this.#blanco(sector) : -1;
    if (i < 0) return null;
    const h = this.#huecos[i];
    const quitado = Math.min(h.vida, dano);
    h.vida -= quitado;
    return { hueco: i, quitado, roto: h.vida <= 0 };
  }

  // un EMP da en un sector: el módulo que mira hacia él, si funciona, deja de funcionar `emp` segundos (si ya lo estaba, se queda el más
  // largo). Resultado: el hueco aturdido, o -1 si no hay ninguno de cara
  aturde(sector) {
    const i = this.#huecos.findIndex(h => h.sector === sector && h.vida > 0);
    if (i < 0 || !(this.#reglas.emp > 0)) return -1;
    this.#huecos[i].aturdido = Math.max(this.#huecos[i].aturdido, this.#reglas.emp);
    return i;
  }

  // pasan dt segundos para los aturdidos. Resultado: true si alguno vuelve a funcionar
  pasa(dt) {
    let vuelve = false;
    for (const h of this.#huecos) {
      if (h.aturdido <= 0) continue;
      h.aturdido = Math.max(0, h.aturdido - dt);
      vuelve = vuelve || (h.aturdido === 0 && h.vida > 0);
    }
    return vuelve;
  }
};
