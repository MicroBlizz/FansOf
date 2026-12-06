// Fans of Armada · aplicación · CASOS DE USO: lo que hace el jugador en el juguete. Reciben las cifras (ARMADA) al crearse, así se prueban
// con otras: empezar un duelo con un casco, dar la orden a su nave (el sitio, hacia dónde mirar y cómo viajar), darle prioridad de fuego
// sobre un enemigo, ver cómo quedará en los turnos siguientes y confirmar el turno (la IA pone la orden del enemigo y se ejecuta). Los
// fallos de reglas salen como resultados con nombre.
'use strict';
AR.creaCasos = cfg => {
  let duelo = null;
  const reglas = { mapa: cfg.mapa, turno: cfg.turno, movimiento: cfg.movimiento };
  const sinDuelo = () => AR.error('sin-partida');
  const SIN_PREVISION = Object.freeze({ ruta: [], fantasmas: [], turnos: 0 });
  // lo que no se dice al dar la orden se conserva: el ángulo, de la nave como está ahora; el modo de viaje, el de la orden anterior
  function completa(orientacion, modo) {
    const anterior = duelo.jugador.orden;
    return {
      orientacion: orientacion === undefined ? duelo.jugador.orientacion : orientacion,
      modo: modo || (anterior ? anterior.modo : 'rapido'),
    };
  }
  return {
    // Resultado: las fotos de las dos naves, o 'casco-desconocido'
    empieza(casco) {
      const r = AR.Duelo.nuevo(cfg, casco);
      if (!r.ok) return r;
      duelo = r.valor;
      return AR.ok(duelo.fotos());
    },
    // lo que la pantalla pinta mientras se planifica: turno, naves, la orden y su previsión (la ruta, el fantasma de cada turno y
    // cuántos turnos tarda; `tarda` dice si pasa de lo que se considera inmediato o no llega en los previstos)
    vista() {
      if (!duelo) return sinDuelo();
      const orden = duelo.jugador.orden;
      const prevision = orden ? AR.rumbo.preve(duelo.jugador.cinematica(), orden, cfg.turno, cfg.movimiento) : SIN_PREVISION;
      const tarda = prevision.turnos === null || prevision.turnos > cfg.movimiento.inmediato;
      return AR.ok({ turno: duelo.turno, ganador: duelo.ganador, naves: duelo.fotos(), orden, prevision, tarda, blanco: duelo.jugador.blanco });
    },
    // solo la orden que hay (o null), sin prever nada: lo que necesita un arrastre. Resultado: la orden, o 'sin-partida'
    orden() {
      return duelo ? AR.ok(duelo.jugador.orden) : sinDuelo();
    },
    // la orden: el sitio y, si se dan, hacia dónde mirar al llegar (si no, como está la nave) y el modo de viaje ('rapido' o 'frente';
    // si no, el que tuviera). Resultado: la orden, o 'sin-partida' / 'partida-acabada' / 'pose-invalida' / 'modo-desconocido'
    planifica(punto, orientacion, modo) {
      if (!duelo) return sinDuelo();
      const resto = completa(orientacion, modo);
      return duelo.planifica({ x: punto.x, y: punto.y, orientacion: resto.orientacion }, resto.modo, reglas);
    },
    // cambia solo el modo de viaje de la orden que hay. Resultado: la orden, o 'sin-partida' / 'sin-orden' / 'modo-desconocido'
    viaja(modo) {
      if (!duelo) return sinDuelo();
      const orden = duelo.jugador.orden;
      if (!orden) return AR.error('sin-orden');
      return duelo.planifica(orden, modo, reglas);
    },
    // prioridad de fuego sobre un enemigo (su id), o null para volver al más cercano.
    // Resultado: el blanco, o 'sin-partida' / 'partida-acabada' / 'blanco-desconocido'
    apunta(id) {
      return duelo ? duelo.apunta(id) : sinDuelo();
    },
    // Resultado: { cuadros, sucesos, ganador } del turno ejecutado, o 'partida-acabada' / 'sin-partida'
    confirma() {
      if (!duelo) return sinDuelo();
      const pose = AR.ia.orden(duelo.enemigo, duelo.jugador, cfg.ia, cfg.mapa);
      return duelo.ejecuta(pose, reglas);
    },
  };
};
