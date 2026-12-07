// Fans of Armada · dominio · ANTIMISILES: la defensa puntual de una nave. Tiene unas cargas y un radio; cada proyectil derribable
// enemigo que entra en él puede gastar una carga y salir derribado antes de tocar el escudo. Las cargas gastadas vuelven de una en una,
// cada `recarga` segundos. Sin reloj: el tiempo entra como dt desde el turno.
'use strict';
AR.Antimisiles = class Antimisiles {
  #max;
  #recarga;
  #radio;
  #cargas;
  #espera = 0;   // segundos que faltan para que vuelva la siguiente carga

  constructor(max, recarga, radio) {
    this.#max = max;
    this.#recarga = recarga;
    this.#radio = radio;
    this.#cargas = max;
  }

  // def = el `antimisiles` de un casco ({ cargas, recarga, radio }; sin radio, cero), o nada para una nave sin defensa puntual.
  // Resultado: la defensa, o 'antimisiles-invalidos' (cargas que no sean un entero de cero para arriba, una recarga que no sea positiva o
  // un radio que no sea un número de cero para arriba)
  static nueva(def) {
    if (!def) return AR.ok(new Antimisiles(0, 1, 0));
    const radio = def.radio ?? 0;
    if (!Number.isInteger(def.cargas) || def.cargas < 0 || !(def.recarga > 0) || !(radio >= 0)) return AR.error('antimisiles-invalidos', { ...def });
    return AR.ok(new Antimisiles(def.cargas, def.recarga, radio));
  }

  // una foto para pintar: cargas listas, máximo y radio
  estado() { return { cargas: this.#cargas, max: this.#max, radio: this.#radio }; }
  get radio() { return this.#radio; }

  // derriba un proyectil: si queda una carga la gasta. Resultado: true si lo ha derribado
  derriba() {
    if (this.#cargas <= 0) return false;
    if (this.#cargas === this.#max) this.#espera = this.#recarga;
    this.#cargas -= 1;
    return true;
  }

  // el EMP: pierde las cargas listas. La recarga sigue como si las hubiera gastado (si estaban todas, empieza a contar ahora)
  vacia() {
    while (this.#cargas > 0) this.derriba();
  }

  // cambia el número de cargas (un módulo de antimisiles que se apaga o vuelve): las listas no pasan del máximo nuevo y, si falta alguna
  // y no estaba recargando, empieza a recargar ahora. Resultado: el máximo, o 'antimisiles-invalidos'
  ajusta(max) {
    if (!Number.isInteger(max) || max < 0) return AR.error('antimisiles-invalidos', { cargas: max });
    if (this.#cargas >= this.#max && max > this.#cargas) this.#espera = this.#recarga;
    this.#max = max;
    this.#cargas = Math.min(this.#cargas, max);
    return AR.ok(max);
  }

  // pasan dt segundos: si falta alguna carga, se acerca la siguiente; al llegar vuelve una y empieza la otra (con un dt largo pueden
  // volver varias)
  recarga(dt) {
    if (this.#cargas >= this.#max) return;
    this.#espera -= dt;
    while (this.#cargas < this.#max && this.#espera <= 1e-9) {
      this.#cargas += 1;
      this.#espera += this.#recarga;
    }
  }
};
