// Fans of Armada · dominio · DEFENSAS: las tres capas de una nave. El escudo va por sectores y se regenera; el blindaje y el casco son de
// toda la nave y no se recuperan en combate. Un impacto atraviesa las capas en orden (escudo, blindaje, casco) y en cada una rinde según
// el multiplicador de su tipo de daño; lo que una capa no para sigue hacia la siguiente en la misma proporción.
'use strict';
AR.CAPAS = ['escudo', 'blindaje', 'casco'];
AR.Defensas = class Defensas {
  #escudo;
  #resto;
  #max;
  #mult;

  constructor(max, mult) {
    this.#max = { ...max };
    this.#escudo = { proa: max.escudo, estribor: max.escudo, popa: max.escudo, babor: max.escudo };
    this.#resto = { blindaje: max.blindaje, casco: max.casco };
    this.#mult = mult;
  }

  // Resultado: las defensas enteras, o 'defensas-invalidas' (una capa que no sea un número de cero para arriba, o un casco a cero)
  static nueva(def, mult) {
    const max = { escudo: def.escudo, blindaje: def.blindaje, casco: def.casco };
    const validas = AR.CAPAS.every(c => Number.isFinite(max[c]) && max[c] >= 0);
    if (!validas || !(max.casco > 0)) return AR.error('defensas-invalidas', max);
    return AR.ok(new Defensas(max, mult));
  }

  get destruida() { return this.#resto.casco <= 0; }
  // una foto para pintar: lo que queda y los máximos
  estado() {
    return { escudo: { ...this.#escudo }, blindaje: this.#resto.blindaje, casco: this.#resto.casco, max: { ...this.#max } };
  }

  #queda(capa, sector) { return capa === 'escudo' ? this.#escudo[sector] : this.#resto[capa]; }
  #quita(capa, sector, n) {
    if (capa === 'escudo') this.#escudo[sector] -= n;
    else this.#resto[capa] -= n;
  }

  // Resultado: cuánto ha quitado el impacto a cada capa, o 'tipo-desconocido' / 'sector-desconocido' / 'dano-invalido'
  recibe(dano, tipo, sector) {
    const mult = this.#mult[tipo];
    if (!mult) return AR.error('tipo-desconocido', { tipo });
    if (!Object.hasOwn(this.#escudo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(dano > 0)) return AR.error('dano-invalido', { dano });
    const quitado = { escudo: 0, blindaje: 0, casco: 0 };
    let resto = dano;
    for (const capa of AR.CAPAS) {
      const queda = this.#queda(capa, sector);
      if (resto <= 0 || queda <= 0) continue;
      const efectivo = resto * mult[capa];
      const n = Math.min(queda, efectivo);
      this.#quita(capa, sector, n);
      quitado[capa] = n;
      resto *= 1 - n / efectivo;
    }
    return AR.ok(quitado);
  }

  // al acabar el turno cada sector recupera una fracción de su máximo, sin pasarse
  regenera(fraccion) {
    for (const s of Object.keys(this.#escudo)) {
      this.#escudo[s] = Math.min(this.#max.escudo, this.#escudo[s] + this.#max.escudo * fraccion);
    }
  }
};
