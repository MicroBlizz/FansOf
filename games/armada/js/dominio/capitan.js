// Fans of Armada · dominio · CAPITÁN: la habilidad del capitán de una nave. Se pide al planificar, actúa durante el turno que se ejecuta y
// después la nave pasa unos turnos sin poder usarla. Cada habilidad cambia una sola cosa: el empuje y la velocidad (motores), la recarga
// de las torres (andanada) o rellena el escudo al empezar el turno (escudos). Sin reloj: los turnos los cuenta el turno.
'use strict';
AR.Capitan = class Capitan {
  #id;
  #habilidad;
  #espera = 0;   // turnos que le faltan para poder usarla otra vez
  #pedida = false;   // si se usa en el turno que se está planificando (o ejecutando)

  constructor(id, habilidad) {
    this.#id = id;
    this.#habilidad = habilidad;
  }

  // id = el nombre de la habilidad (o nada: una nave sin capitán con habilidad); catalogo = ARMADA.capitanes.
  // Resultado: el capitán, o 'habilidad-desconocida' / 'habilidad-invalida' (sin `espera` entera de 1 para arriba o con un factor que no
  // sea mayor que cero)
  static nuevo(id, catalogo) {
    if (!id) return AR.ok(new Capitan(null, null));
    const h = catalogo && catalogo[id];
    if (!h) return AR.error('habilidad-desconocida', { habilidad: id });
    const factores = ['empuje', 'velocidad', 'recarga'].filter(k => h[k] !== undefined);
    const numero = v => typeof v === 'number' && Number.isFinite(v);
    const extras = (h.escudo === undefined || (numero(h.escudo) && h.escudo >= 0)) && (h.esquiva === undefined || (numero(h.esquiva) && h.esquiva >= 0 && h.esquiva < 1));
    if (!(Number.isInteger(h.espera) && h.espera >= 1) || !factores.every(k => numero(h[k]) && h[k] > 0) || !extras) return AR.error('habilidad-invalida', { habilidad: id });
    return AR.ok(new Capitan(id, h));
  }

  get id() { return this.#id; }
  get lista() { return Boolean(this.#habilidad) && this.#espera === 0; }
  get pedida() { return this.#pedida; }
  // una foto para pintar: qué habilidad, si se usa este turno y cuántos turnos le faltan
  estado() { return { habilidad: this.#id, nombre: this.#habilidad ? this.#habilidad.nombre : '', pedida: this.#pedida, espera: this.#espera }; }

  // pide (true) o retira (false) la habilidad para el turno que se planifica. Resultado: si queda pedida, o 'sin-habilidad' /
  // 'habilidad-recargando'
  pide(si) {
    if (!si) {
      this.#pedida = false;
      return AR.ok(false);
    }
    if (!this.#habilidad) return AR.error('sin-habilidad');
    if (this.#espera > 0) return AR.error('habilidad-recargando', { turnos: this.#espera });
    this.#pedida = true;
    return AR.ok(true);
  }
  // el factor que aplica a una cifra ('empuje', 'velocidad', 'recarga' de las torres, 'escudo': lo que recarga el escudo) mientras actúa: 1 si no actúa o no la toca
  factor(cifra) {
    return this.#pedida && this.#habilidad[cifra] !== undefined ? this.#habilidad[cifra] : 1;
  }
  // la parte del daño de los proyectiles que esquiva mientras actúa (a toda máquina cuesta acertarle; no vale contra haz ni railgun), o 0
  get esquiva() { return this.#pedida ? this.#habilidad.esquiva || 0 : 0; }
  // si rellena el escudo al empezar el turno
  get llena() { return this.#pedida && Boolean(this.#habilidad.llena); }
  // acaba un turno: si se usó, la nave pasa `espera` turnos sin ella; si no, le falta uno menos
  acaba() {
    if (this.#pedida) {
      this.#pedida = false;
      this.#espera = this.#habilidad.espera;
    } else if (this.#espera > 0) {
      this.#espera -= 1;
    }
  }
};
