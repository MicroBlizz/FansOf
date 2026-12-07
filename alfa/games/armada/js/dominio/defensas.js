// Fans of Armada · dominio · DEFENSAS: las tres capas de una nave. El escudo va por sectores, se gasta con los golpes y se recarga solo con
// el tiempo; el blindaje y el casco son de toda la nave y no se recuperan solos (el blindaje lo repara en combate una nave taller). Un impacto atraviesa las capas en orden (escudo,
// blindaje, casco) y en cada una rinde según el multiplicador de su tipo de daño; lo que una capa no para sigue hacia la siguiente en la
// misma proporción. Un escudo con carga deja pasar de largo, sin gastarse, solo la parte `atraviesa` de su tipo (lo cinético, frenado) o,
// si el golpe la trae (el railgun), la suya. Un sector se puede bloquear unos segundos (EMP): mientras tanto no recarga. Al planificar se
// puede reforzar un sector: su tope sube y el del sector de enfrente baja en la misma medida (un reparto, no un regalo; ADR del refuerzo).
'use strict';
AR.CAPAS = ['escudo', 'blindaje', 'casco'];
AR.SECTORES = ['proa', 'estribor', 'popa', 'babor'];
AR.OPUESTO = { proa: 'popa', popa: 'proa', estribor: 'babor', babor: 'estribor' };
AR.Defensas = class Defensas {
  #escudo;
  #calma;   // segundos desde el último golpe en cada sector
  #bloqueo = { proa: 0, estribor: 0, popa: 0, babor: 0 };   // segundos que le quedan a cada sector sin poder recargar
  #resto;
  #max;
  #tope;   // el máximo de cada sector: el de la nave, salvo el reforzado y el de enfrente
  #refuerzo = null;   // el sector reforzado, o null
  #mult;

  constructor(max, mult) {
    this.#max = { ...max };
    this.#escudo = { proa: max.escudo, estribor: max.escudo, popa: max.escudo, babor: max.escudo };
    this.#tope = { proa: max.escudo, estribor: max.escudo, popa: max.escudo, babor: max.escudo };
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
  get refuerzo() { return this.#refuerzo; }
  // una foto para pintar: lo que queda, los máximos de la nave, el tope de cada sector y el sector reforzado
  estado() {
    return { escudo: { ...this.#escudo }, blindaje: this.#resto.blindaje, casco: this.#resto.casco, max: { ...this.#max }, tope: { ...this.#tope }, refuerzo: this.#refuerzo };
  }

  // refuerza un sector (o ninguno, con null): su tope pasa a (máximo × reparto.sube) y el del sector de enfrente a (máximo × reparto.baja);
  // los costados vuelven al máximo. Cada sector conserva la fracción de carga que tenía: cambiar de sector ni regala ni gasta escudo, y
  // probar varios antes de confirmar no lo vacía.
  // Resultado: el sector reforzado (o null), o 'sector-desconocido' / 'reparto-invalido' (sube por debajo de 1 o baja fuera de 0 a 1)
  refuerza(sector, reparto) {
    if (sector !== null && !Object.hasOwn(this.#escudo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(reparto.sube >= 1 && reparto.baja >= 0 && reparto.baja <= 1)) return AR.error('reparto-invalido', reparto);
    for (const s of AR.SECTORES) {
      const f = s === sector ? reparto.sube : sector !== null && s === AR.OPUESTO[sector] ? reparto.baja : 1;
      const antes = this.#tope[s];
      this.#tope[s] = this.#max.escudo * f;
      this.#escudo[s] = antes > 0 ? this.#escudo[s] * this.#tope[s] / antes : this.#tope[s];
    }
    this.#refuerzo = sector;
    return AR.ok(sector);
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

  // cambian los máximos de la nave (un módulo que se apaga o vuelve; max = { escudo, blindaje, casco }): el tope de cada sector cambia en la
  // misma proporción y conserva su fracción de carga (y el reparto del refuerzo); el blindaje y el casco que quedan no pasan del máximo nuevo
  // ni crecen si sube. Resultado: los máximos, o 'defensas-invalidas'
  ajusta(max) {
    const validas = AR.CAPAS.every(c => Number.isFinite(max[c]) && max[c] >= 0);
    if (!validas || !(max.casco > 0)) return AR.error('defensas-invalidas', { ...max });
    for (const s of AR.SECTORES) {
      const f = this.#max.escudo > 0 ? this.#tope[s] / this.#max.escudo : 1;
      const antes = this.#tope[s];
      this.#tope[s] = max.escudo * f;
      this.#escudo[s] = antes > 0 ? this.#escudo[s] * this.#tope[s] / antes : 0;
    }
    this.#max = { escudo: max.escudo, blindaje: max.blindaje, casco: max.casco };
    this.#resto = { blindaje: Math.min(this.#resto.blindaje, max.blindaje), casco: Math.min(this.#resto.casco, max.casco) };
    return AR.ok({ ...this.#max });
  }

  // empieza un combate con el daño que trae de antes (danos = { blindaje, casco }: los puntos que le faltan), sin dejar el casco a cero.
  // Resultado: lo que queda, o 'danos-invalidos'
  desgasta(danos) {
    if (!['blindaje', 'casco'].every(k => Number.isFinite(danos[k]) && danos[k] >= 0)) return AR.error('danos-invalidos', { ...danos });
    this.#resto = { blindaje: Math.max(0, this.#max.blindaje - danos.blindaje), casco: Math.max(1, this.#max.casco - danos.casco) };
    return AR.ok({ ...this.#resto });
  }

  // repara el blindaje (la nave taller): suma hasta `puntos` sin pasar del máximo; una nave caída no se repara. Devuelve lo reparado
  repara(puntos) {
    if (this.destruida || !(puntos > 0)) return 0;
    const sube = Math.min(puntos, this.#max.blindaje - this.#resto.blindaje);
    if (sube <= 0) return 0;
    this.#resto = { ...this.#resto, blindaje: this.#resto.blindaje + sube };
    return sube;
  }

  // rellena todos los sectores hasta su tope (los escudos de emergencia del capitán), también los bloqueados por un EMP
  llena() {
    for (const s of AR.SECTORES) this.#escudo[s] = this.#tope[s];
  }

  // bloquea la recarga de un sector `segundos` (el EMP): si ya estaba bloqueado se queda el bloqueo más largo.
  // Resultado: los segundos que le quedan, o 'sector-desconocido' / 'bloqueo-invalido'
  bloquea(sector, segundos) {
    if (!Object.hasOwn(this.#bloqueo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(segundos > 0)) return AR.error('bloqueo-invalido', { segundos });
    this.#bloqueo[sector] = Math.max(this.#bloqueo[sector], segundos);
    return AR.ok(this.#bloqueo[sector]);
  }

  // pasa dt segundos: cada sector que lleva `espera` segundos sin golpes (`reinicio` si está a cero) recupera `recarga` de su tope por
  // segundo, sin pasarse, y solo el tiempo en que no está bloqueado. cfg = ARMADA.escudo
  recarga(dt, cfg) {
    for (const s of Object.keys(this.#escudo)) {
      this.#calma[s] += dt;
      const libre = Math.max(0, dt - this.#bloqueo[s]);
      this.#bloqueo[s] = Math.max(0, this.#bloqueo[s] - dt);
      const espera = this.#escudo[s] <= 0 ? cfg.reinicio : cfg.espera;
      if (this.#calma[s] < espera) continue;
      this.#escudo[s] = Math.min(this.#tope[s], this.#escudo[s] + this.#tope[s] * cfg.recarga * libre);
    }
  }
};
