// Fans of Armada · dominio · ANTIMISILES: la defensa puntual de una nave. Tiene unas cargas; cada misil que le llega gasta una y sale
// derribado antes de tocar el escudo. Las cargas gastadas vuelven de una en una, cada `recarga` segundos. Sin reloj: el tiempo entra
// como dt desde el turno.
'use strict';
AR.Antimisiles = class Antimisiles {
  #max;
  #recarga;
  #cargas;
  #espera = 0;   // segundos que faltan para que vuelva la siguiente carga

  constructor(max, recarga) {
    this.#max = max;
    this.#recarga = recarga;
    this.#cargas = max;
  }

  // def = el `antimisiles` de un casco ({ cargas, recarga }), o nada para una nave sin defensa puntual (cero cargas).
  // Resultado: la defensa, o 'antimisiles-invalidos' (cargas que no sean un entero de cero para arriba o una recarga que no sea positiva)
  static nueva(def) {
    if (!def) return AR.ok(new Antimisiles(0, 1));
    if (!Number.isInteger(def.cargas) || def.cargas < 0 || !(def.recarga > 0)) return AR.error('antimisiles-invalidos', { ...def });
    return AR.ok(new Antimisiles(def.cargas, def.recarga));
  }

  // una foto para pintar: cargas listas y máximo
  estado() { return { cargas: this.#cargas, max: this.#max }; }

  // le llega un misil: si queda una carga la gasta y lo derriba. Resultado: true si lo ha derribado
  derriba() {
    if (this.#cargas <= 0) return false;
    if (this.#cargas === this.#max) this.#espera = this.#recarga;
    this.#cargas -= 1;
    return true;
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
