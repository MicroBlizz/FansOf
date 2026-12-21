// Fans of Armada · dominio · TORRES: una torre de una nave. Guarda hacia dónde mira montada y su arma, y el estado de su disparo: la
// recarga, la ráfaga en curso (pulsos que faltan) y el haz encendido (segundos que le quedan). Un arma normal recarga al disparar; una
// ráfaga empieza a recargar con su último disparo; un haz, al apagarse. Sin reloj: el tiempo entra como dt desde la nave.
'use strict';
AR.Torre = class Torre {
  #montaje;
  #arco;
  #arma;
  #pos;   // dónde se dibuja sobre la nave (fracción del largo), o null: la pantalla la coloca sola
  #espera = 0;   // segundos de recarga que le faltan
  #rafaga = 0;   // pulsos de la ráfaga que faltan por salir
  #entre = 0;   // segundos hasta el siguiente pulso
  #haz = 0;   // segundos que le quedan encendido al haz
  #instantanea = false;   // trampa del laboratorio: no espera recarga tras disparar
  #salidos = 0;   // disparos que ha hecho en toda la partida (da el id de cada proyectil)

  // def = una torre de un casco ({ montaje, arco }); arma = su arma de ARMADA.armas
  constructor(def, arma) {
    this.#montaje = def.montaje;
    this.#arco = def.arco;
    this.#arma = arma;
    this.#pos = def.pos ? [...def.pos] : null;
  }

  get arma() { return this.#arma; }
  get salidos() { return this.#salidos; }
  // si está recargando, en plena ráfaga o con el haz encendido: no puede empezar otro disparo
  get ocupada() { return this.#espera > 0 || this.#rafaga > 0 || this.#haz > 0; }
  // una foto para pintar
  foto() { return { montaje: this.#montaje, arco: this.#arco, pos: this.#pos && [...this.#pos], arma: this.#arma, espera: this.#espera, rafaga: this.#rafaga, haz: this.#haz }; }

  // activa o apaga la recarga instantánea (trampa del laboratorio): sin ella, nada cambia. Un haz y una ráfaga duran lo mismo; solo
  // desaparece la espera al acabar, y la que ya corría al activarla
  instantanea(si) {
    this.#instantanea = Boolean(si);
    if (this.#instantanea) this.#espera = 0;
  }
  // pasan dt segundos de recarga
  enfria(dt) {
    const queda = this.#espera - dt;
    this.#espera = queda <= 1e-9 ? 0 : queda;
  }
  // si un blanco a ese rumbo y distancia queda dentro de su arco, de su alcance y por encima de su alcance mínimo
  alcanza(orientacion, rumbo, distancia) {
    const a = this.#arma;
    return distancia <= a.alcance && distancia >= (a.minimo || 0) && AR.geo.enArco(orientacion, this.#montaje, this.#arco, rumbo);
  }
  // si puede empezar un disparo ya sobre ese blanco
  aTiro(orientacion, rumbo, distancia) {
    return !this.ocupada && this.alcanza(orientacion, rumbo, distancia);
  }

  // empieza un disparo. Devuelve el arma, o null si está ocupada
  dispara() {
    if (this.ocupada) return null;
    const a = this.#arma;
    this.#salidos += 1;
    if (a.sostenido) this.#haz = a.sostenido;
    else if (a.rafaga > 1) this.#empiezaRafaga(a);
    else this.#espera = this.#recarga;
    return a;
  }
  #empiezaRafaga(a) {
    this.#rafaga = a.rafaga - 1;
    this.#entre = a.entre;
  }
  // se apaga el haz o se corta la ráfaga, y empieza la recarga
  #acaba() {
    this.#haz = 0;
    this.#rafaga = 0;
    this.#espera = this.#recarga;
  }
  // la espera que sigue a un disparo
  get #recarga() { return this.#instantanea ? 0 : this.#arma.recarga; }

  // pasan dt segundos de un disparo en curso. `enTiro`: si el blanco sigue a su alcance y en su arco (si no, el haz se apaga o la ráfaga
  // se corta). Devuelve lo que suelta en ese tiempo: { haz: segundos de haz que han quemado, pulsos: los números de los pulsos que salen }
  avanza(dt, enTiro) {
    const nada = { haz: 0, pulsos: [] };
    if (this.#haz <= 0 && this.#rafaga <= 0) return nada;
    if (!enTiro) {
      this.#acaba();
      return nada;
    }
    return this.#haz > 0 ? this.#quemaHaz(dt) : this.#sueltaPulsos(dt);
  }
  #quemaHaz(dt) {
    const s = Math.min(dt, this.#haz);
    this.#haz -= s;
    if (this.#haz <= 1e-9) this.#acaba();
    return { haz: s, pulsos: [] };
  }
  #sueltaPulsos(dt) {
    const pulsos = [];
    this.#entre -= dt;
    while (this.#rafaga > 0 && this.#entre <= 1e-9) {
      this.#rafaga -= 1;
      this.#entre += this.#arma.entre;
      this.#salidos += 1;
      pulsos.push(this.#salidos);
    }
    if (this.#rafaga === 0) this.#acaba();
    return { haz: 0, pulsos };
  }
};
