// Fans of Armada · dominio · DEFENSAS: las tres capas de una nave. El escudo va por sectores, se gasta con los golpes y se recarga solo con
// el tiempo; el blindaje y el casco son de toda la nave y no se recuperan solos (el blindaje lo repara en combate una nave taller). Un impacto atraviesa las capas en orden (escudo,
// blindaje, casco) y en cada una rinde según el multiplicador de su tipo de daño; lo que una capa no para sigue hacia la siguiente en la
// misma proporción. Un escudo con carga deja pasar de largo, sin gastarse, solo la parte `atraviesa` de su tipo (lo cinético, frenado) o,
// si el golpe la trae (el railgun), la suya. Un sector se puede bloquear unos segundos (EMP): mientras tanto no recarga. Al planificar
// se puede apagar un sector: solo la parte `traspaso` (de 0 a 1) de su carga propia y de su máximo pasa, a partes iguales, a los que
// siguen encendidos (con 1, la reserva entera se concentra; con 0,5, 1 1 1 1 → 2,5 0 0 0, y 0 1 1 1 → 1,5 0 0 0). Al encenderlo arranca vacío y recibe lo que les
// sobra a los otros con su tope nuevo. Siempre queda al menos uno encendido (ADR del escudo por sectores).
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
  #tope;   // el máximo de cada sector: la reserva repartida entre los encendidos (0 en los apagados)
  #encendido = { proa: true, estribor: true, popa: true, babor: true };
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
  // la carga que le queda a un sector (0 si no existe)
  carga(sector) { return this.#escudo[sector] ?? 0; }
  // los sectores apagados, en el orden de AR.SECTORES
  get apagados() { return AR.SECTORES.filter(s => !this.#encendido[s]); }
  // una foto para pintar: lo que queda, los máximos de la nave, el tope de cada sector y los sectores apagados
  estado() {
    return { escudo: { ...this.#escudo }, blindaje: this.#resto.blindaje, casco: this.#resto.casco, max: { ...this.#max }, tope: { ...this.#tope }, apagados: this.apagados };
  }

  // enciende (si = true) o apaga un sector; traspaso = ARMADA.escudo.traspaso, la parte de la carga y del máximo de un sector apagado
  // que pasa a los encendidos (el resto se pierde). Al apagarlo, esa parte de su carga se reparte a partes iguales entre los que siguen
  // encendidos; al encenderlo, arranca vacío y recibe lo que les sobra a los demás con el tope nuevo. Pedir lo que ya está no cambia nada.
  // Resultado: los sectores apagados, o 'sector-desconocido' / 'traspaso-invalido' / 'sin-sectores' (apagar el último encendido)
  enciende(sector, si, traspaso) {
    if (!Object.hasOwn(this.#escudo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(traspaso >= 0 && traspaso <= 1)) return AR.error('traspaso-invalido', { traspaso });
    if (this.#encendido[sector] === Boolean(si)) return AR.ok(this.apagados);
    const otros = AR.SECTORES.filter(s => s !== sector && this.#encendido[s]);
    if (!si && otros.length === 0) return AR.error('sin-sectores', { sector });
    this.#encendido[sector] = Boolean(si);
    this.#retopa(traspaso);
    if (si) this.#llenaDesde(sector, otros);
    else this.#vaciaEn(sector, otros, traspaso);
    return AR.ok(this.apagados);
  }
  // pone los sectores apagados que se piden (los demás, encendidos): primero enciende y luego apaga.
  // Resultado: como enciende, o 'sectores-invalidos' (una lista que no sea de sectores, o con los cuatro)
  apaga(lista, traspaso) {
    const valida = Array.isArray(lista) && lista.every(s => AR.SECTORES.includes(s)) && AR.SECTORES.some(s => !lista.includes(s));
    if (!valida) return AR.error('sectores-invalidos', { lista });
    if (!(traspaso >= 0 && traspaso <= 1)) return AR.error('traspaso-invalido', { traspaso });
    for (const s of AR.SECTORES.filter(x => !lista.includes(x))) this.enciende(s, true, traspaso);
    for (const s of lista) this.enciende(s, false, traspaso);
    return AR.ok(this.apagados);
  }
  // el tope de cada sector encendido: el máximo de un sector más la parte `traspaso` del de los apagados, repartida entre los encendidos
  #retopa(traspaso) {
    const n = AR.SECTORES.filter(s => this.#encendido[s]).length;
    const extra = traspaso * (AR.SECTORES.length - n) / n;
    for (const s of AR.SECTORES) this.#tope[s] = this.#encendido[s] ? this.#max.escudo * (1 + extra) : 0;
  }
  // el sector apagado reparte a partes iguales entre los encendidos la parte `traspaso` de su carga propia (hasta el máximo de un sector)
  // y entera la que le habían pasado otros apagados antes (lo que pasa de ese máximo): así apagar varios da lo mismo en cualquier orden,
  // y cada sector solo pierde una vez. El resto se pierde
  #vaciaEn(sector, otros, traspaso) {
    const c = this.#escudo[sector];
    const propia = Math.min(c, this.#max.escudo);
    const parte = (propia * traspaso + (c - propia)) / otros.length;
    this.#escudo[sector] = 0;
    for (const s of otros) this.#escudo[s] = Math.min(this.#tope[s], this.#escudo[s] + parte);
  }
  // el sector encendido recibe lo que les sobra a los demás por encima de su tope nuevo
  #llenaDesde(sector, otros) {
    let sobra = 0;
    for (const s of otros) {
      sobra += Math.max(0, this.#escudo[s] - this.#tope[s]);
      this.#escudo[s] = Math.min(this.#escudo[s], this.#tope[s]);
    }
    this.#escudo[sector] = Math.min(this.#tope[sector], sobra);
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
  // misma proporción y conserva su fracción de carga (y los sectores apagados); el blindaje y el casco que quedan no pasan del máximo nuevo
  // ni crecen si sube. Resultado: los máximos, o 'defensas-invalidas'
  ajusta(max) {
    const validas = AR.CAPAS.every(c => Number.isFinite(max[c]) && max[c] >= 0);
    if (!validas || !(max.casco > 0)) return AR.error('defensas-invalidas', { ...max });
    for (const s of AR.SECTORES) {
      const f = this.#max.escudo > 0 ? this.#tope[s] / this.#max.escudo : Number(this.#encendido[s]);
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

  // rellena los sectores encendidos hasta su tope (los escudos de emergencia del capitán), también los bloqueados por un EMP
  llena() {
    for (const s of AR.SECTORES) this.#escudo[s] = this.#tope[s];
  }

  // deja el blindaje y el casco en su máximo, también si la nave estaba destruida (la trampa `invencible` del laboratorio)
  restaura() {
    this.#resto = { blindaje: this.#max.blindaje, casco: this.#max.casco };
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
  // segundo, sin pasarse, y solo el tiempo en que no está bloqueado (así la reserva entera recarga igual con uno o con cuatro encendidos;
  // un apagado tiene tope 0 y no recarga). cfg = ARMADA.escudo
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
