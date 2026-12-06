// Fans of Armada · dominio · DUELO: la raíz de la partida del juguete, una nave del jugador contra una enemiga. Lleva el número de turno y
// quién ha ganado; desde fuera solo se le pide dar la orden del jugador (una pose) y ejecutar el turno con la orden del enemigo.
'use strict';
AR.Duelo = class Duelo {
  #jugador;
  #enemigo;
  #turno = 1;

  constructor(jugador, enemigo) {
    this.#jugador = jugador;
    this.#enemigo = enemigo;
  }

  // cfg = las cifras (ARMADA). Resultado: el duelo con ese casco para el jugador, o 'casco-desconocido' (o el error de una nave)
  static nuevo(cfg, casco) {
    const d = cfg.duelo;
    if (!cfg.cascos[casco] || !cfg.cascos[d.enemigo.casco]) return AR.error('casco-desconocido', { casco });
    const nave = (def, sitio) => AR.Nave.nueva(def, cfg.armas, cfg.multiplicadores, sitio, cfg.movimiento);
    const jugador = nave(cfg.cascos[casco], { id: 'jugador', bando: 'jugador', ...d.jugador });
    if (!jugador.ok) return jugador;
    const enemigo = nave(cfg.cascos[d.enemigo.casco], { id: 'enemigo', bando: 'enemigo', x: d.enemigo.x, y: d.enemigo.y, orientacion: d.enemigo.orientacion });
    if (!enemigo.ok) return enemigo;
    return AR.ok(new Duelo(jugador.valor, enemigo.valor));
  }

  get turno() { return this.#turno; }
  get jugador() { return this.#jugador; }
  get enemigo() { return this.#enemigo; }
  // 'jugador' o 'enemigo' si ya hay ganador, 'empate' si caen los dos a la vez, '' si sigue
  get ganador() {
    const j = this.#jugador.viva;
    const e = this.#enemigo.viva;
    if (j && e) return '';
    if (!j && !e) return 'empate';
    return j ? 'jugador' : 'enemigo';
  }
  fotos() { return [this.#jugador.foto(), this.#enemigo.foto()]; }

  // da a una nave su orden: mete el sitio en el mapa y resuelve la forma de viajar según el modo
  #ordena(nave, pose, modo, reglas) {
    const sitio = { ...AR.geo.dentro(pose, reglas.mapa), orientacion: pose.orientacion };
    const viaje = AR.rumbo.viaje(nave.cinematica(), sitio, modo, reglas.turno, reglas.movimiento);
    nave.fijaOrden({ ...sitio, modo, viaje });
  }
  // pose = { x, y, orientacion }; modo = 'rapido' (la forma de viajar que llegue antes) o 'frente' (sin girar en todo el viaje);
  // reglas = { mapa, turno, movimiento }.
  // Resultado: la orden con la posición ya metida en el mapa, o 'partida-acabada' / 'pose-invalida' / 'modo-desconocido'
  planifica(pose, modo, reglas) {
    if (this.ganador) return AR.error('partida-acabada');
    if (![pose.x, pose.y, pose.orientacion].every(Number.isFinite)) return AR.error('pose-invalida', pose);
    if (!AR.Duelo.MODOS.includes(modo)) return AR.error('modo-desconocido', { modo });
    this.#ordena(this.#jugador, pose, modo, reglas);
    return AR.ok(this.#jugador.orden);
  }
  // da prioridad de fuego a la nave del jugador sobre un enemigo vivo, o la quita con null.
  // Resultado: el id del blanco (o null), o 'partida-acabada' / 'blanco-desconocido'
  apunta(id) {
    if (this.ganador) return AR.error('partida-acabada');
    if (id !== null && id !== this.#enemigo.id) return AR.error('blanco-desconocido', { id });
    this.#jugador.fijaBlanco(id);
    return AR.ok(this.#jugador.blanco);
  }
  // ejecuta el turno con la orden que trae el enemigo. La orden del jugador se mantiene de un turno a otro hasta que la cambie.
  // reglas = { mapa, turno, movimiento }. Resultado: { cuadros, sucesos, ganador }, o 'partida-acabada'
  ejecuta(poseEnemigo, reglas) {
    if (this.ganador) return AR.error('partida-acabada');
    this.#ordena(this.#enemigo, poseEnemigo, 'rapido', reglas);
    const r = AR.turno.ejecuta([this.#jugador, this.#enemigo], reglas);
    this.#turno += 1;
    return AR.ok({ cuadros: r.cuadros, sucesos: r.sucesos, ganador: this.ganador });
  }
};
// los modos de viaje que puede pedir el jugador
AR.Duelo.MODOS = ['rapido', 'frente'];
