// Fans of Armada · dominio · DEFENSAS: las tres capas de una nave. El escudo va por sectores, se gasta con los golpes y se recarga solo con
// el tiempo; el blindaje y el casco son de toda la nave y no se recuperan en combate. Un impacto atraviesa las capas en orden (escudo,
// blindaje, casco) y en cada una rinde según el multiplicador de su tipo de daño; lo que una capa no para sigue hacia la siguiente en la
// misma proporción. Un escudo con carga deja pasar de largo, sin gastarse, solo la parte `atraviesa` de su tipo (lo cinético, frenado) o,
// si el golpe la trae (el railgun), la suya. Un sector se puede bloquear unos segundos (EMP): mientras tanto no recarga.
'use strict';
AR.CAPAS = ['escudo', 'blindaje', 'casco'];
AR.Defensas = class Defensas {
  #escudo;
  #calma;   // segundos desde el último golpe en cada sector
  #bloqueo = { proa: 0, estribor: 0, popa: 0, babor: 0 };   // segundos que le quedan a cada sector sin poder recargar
  #resto;
  #max;
  #mult;

  constructor(max, mult) {
    this.#max = { ...max };
    this.#escudo = { proa: max.escudo, estribor: max.escudo, popa: max.escudo, babor: max.escudo };
    this.#calma = { proa: Infinity, estribor: Infinity, popa: Infinity, babor: Infinity };
    this.#resto = { blindaje: max.blindaje, casco: max.casco };
    this.#mult = mult;
  }

  // Resultado: las defensas enteras, o 'defensas-invalidas' (una capa que no sea un número de cero para arriba, o un casco a cero) /
  // 'multiplicadores-invalidos' (un `atraviesa` que no esté entre 0 y 1)
  static nueva(def, mult) {
    const max = { escudo: def.escudo, blindaje: def.blindaje, casco: def.casco };
    const validas = AR.CAPAS.every(c => Number.isFinite(max[c]) && max[c] >= 0);
    if (!validas || !(max.casco > 0)) return AR.error('defensas-invalidas', max);
    const mal = Object.keys(mult).find(t => !(mult[t].atraviesa >= 0 && mult[t].atraviesa <= 1));
    if (mal !== undefined) return AR.error('multiplicadores-invalidos', { tipo: mal });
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

  // Resultado: cuánto ha quitado el impacto a cada capa, o 'tipo-desconocido' / 'sector-desconocido' / 'dano-invalido' /
  // 'atraviesa-invalido'. `atraviesa` (de 0 a 1) sustituye al de su tipo si viene
  recibe(dano, tipo, sector, atraviesa) {
    const mult = this.#mult[tipo];
    if (!mult) return AR.error('tipo-desconocido', { tipo });
    if (!Object.hasOwn(this.#escudo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(dano > 0)) return AR.error('dano-invalido', { dano });
    if (atraviesa !== undefined && !(atraviesa >= 0 && atraviesa <= 1)) return AR.error('atraviesa-invalido', { atraviesa });
    this.#calma[sector] = 0;
    return AR.ok(this.#reparte(dano, mult, sector, atraviesa ?? mult.atraviesa));
  }
  // reparte el daño por las capas y devuelve lo que quitó a cada una
  #reparte(dano, mult, sector, atraviesa) {
    const quitado = { escudo: 0, blindaje: 0, casco: 0 };
    const pasa = this.#escudo[sector] > 0 ? dano * atraviesa : 0;   // lo que atraviesa el escudo sin tocarlo
    let resto = dano - pasa;
    for (const capa of AR.CAPAS) {
      if (capa === 'blindaje') resto += pasa;
      const queda = this.#queda(capa, sector);
      if (resto <= 0 || queda <= 0) continue;
      const efectivo = resto * mult[capa];
      const n = Math.min(queda, efectivo);
      this.#quita(capa, sector, n);
      quitado[capa] = n;
      resto *= 1 - n / efectivo;
    }
    return quitado;
  }

  // bloquea la recarga de un sector `segundos` (el EMP): si ya estaba bloqueado se queda el bloqueo más largo.
  // Resultado: los segundos que le quedan, o 'sector-desconocido' / 'bloqueo-invalido'
  bloquea(sector, segundos) {
    if (!Object.hasOwn(this.#bloqueo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(segundos > 0)) return AR.error('bloqueo-invalido', { segundos });
    this.#bloqueo[sector] = Math.max(this.#bloqueo[sector], segundos);
    return AR.ok(this.#bloqueo[sector]);
  }

  // pasa dt segundos: cada sector que lleva `espera` segundos sin golpes (`reinicio` si está a cero) recupera `recarga` de su máximo por
  // segundo, sin pasarse, y solo el tiempo en que no está bloqueado. cfg = ARMADA.escudo
  recarga(dt, cfg) {
    for (const s of Object.keys(this.#escudo)) {
      this.#calma[s] += dt;
      const libre = Math.max(0, dt - this.#bloqueo[s]);
      this.#bloqueo[s] = Math.max(0, this.#bloqueo[s] - dt);
      const espera = this.#escudo[s] <= 0 ? cfg.reinicio : cfg.espera;
      if (this.#calma[s] < espera) continue;
      this.#escudo[s] = Math.min(this.#max.escudo, this.#escudo[s] + this.#max.escudo * cfg.recarga * libre);
    }
  }
};
