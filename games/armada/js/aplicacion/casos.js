// Fans of Armada · aplicación · CASOS DE USO: lo que hace el jugador en el juguete. Reciben las cifras (ARMADA) al crearse, así se prueban
// con otras: empezar un combate con una escuadra de 1 a 4 cascos, elegir qué nave propia se manda (la seleccionada), darle la orden (el
// sitio, hacia dónde mirar y cómo viajar), darle prioridad de fuego sobre un enemigo, ver cómo quedará en los turnos siguientes y confirmar
// el turno (la IA pone la orden de cada nave enemiga y se ejecuta). Los fallos de reglas salen como resultados con nombre.
'use strict';
AR.creaCasos = cfg => {
  let combate = null;
  let seleccionada = null;   // el id de la nave propia que se manda
  const reglas = { mapa: cfg.mapa, turno: cfg.turno, movimiento: cfg.movimiento, choques: cfg.choques };
  const sinPartida = () => AR.error('sin-partida');
  const SIN_PREVISION = Object.freeze({ ruta: [], fantasmas: [], turnos: 0 });
  const nave = () => combate.jugadores.find(n => n.id === seleccionada);
  // la siguiente nave propia viva después de la de ese id, en orden y dando la vuelta (la misma si es la única viva); null si no queda
  function viva(despuesDe) {
    const lista = combate.jugadores;
    const desde = lista.findIndex(n => n.id === despuesDe);
    for (let k = 1; k <= lista.length; k++) {
      const n = lista[(desde + k) % lista.length];
      if (n.viva) return n;
    }
    return null;
  }
  // si la seleccionada ha caído, la selección pasa a la siguiente viva (si ya no queda ninguna, se queda como está)
  function recoloca() {
    const otra = nave().viva ? null : viva(seleccionada);
    if (otra) seleccionada = otra.id;
  }
  // lo que no se dice al dar la orden se conserva: el modo de viaje, el de la orden anterior; el ángulo, el de la nave como está ahora o,
  // si se sigue mirando a un blanco, el lado que la orden anterior le enseñaba
  function completa(punto, orientacion, modo) {
    const n = nave();
    const anterior = n.orden;
    const elModo = modo || (anterior ? anterior.modo : 'rapido');
    const pose = { x: punto.x, y: punto.y };
    if (orientacion !== undefined) return { pose: { ...pose, orientacion }, modo: elModo };
    if (elModo === 'blanco' && anterior && anterior.mira) return { pose: { ...pose, lado: anterior.lado }, modo: elModo };
    return { pose: { ...pose, orientacion: n.orientacion }, modo: elModo };
  }
  // la orden de cada nave enemiga viva: la IA la manda hacia la nave del jugador viva más cercana
  function ordenesEnemigas() {
    const poses = {};
    for (const e of combate.enemigos.filter(n => n.viva)) {
      poses[e.id] = AR.ia.orden(e, AR.turno.blanco(e, combate.jugadores), cfg.ia, cfg.mapa);
    }
    return poses;
  }
  // el resumen de una nave propia para la lista de la escuadra
  const resumen = (n, i) => ({ id: n.id, numero: i + 1, nombre: n.foto().nombre, viva: n.viva, marca: combate.marca(n.id) });
  // la ruta prevista de cada nave propia viva con orden, menos la seleccionada
  const otras = () => combate.jugadores.filter(n => n.id !== seleccionada && n.viva && n.orden)
    .map(n => ({ id: n.id, orden: n.orden, ruta: AR.rumbo.preve(n.cinematica(), n.orden, cfg.turno, cfg.movimiento).ruta }));
  return {
    // cascos = de 1 a cfg.combate.maxNaves nombres de casco (el enemigo saca los mismos); queda seleccionada la primera nave propia.
    // Resultado: las fotos de todas las naves (las propias primero), o 'escuadra-invalida' / 'casco-desconocido'
    empieza(cascos) {
      const r = AR.Combate.nuevo(cfg, cascos);
      if (!r.ok) return r;
      combate = r.valor;
      seleccionada = combate.jugadores[0].id;
      return AR.ok(combate.fotos());
    },
    // elige la nave propia que se manda. Resultado: su id, o 'sin-partida' / 'nave-desconocida' / 'nave-caida'
    selecciona(id) {
      if (!combate) return sinPartida();
      const n = combate.jugadores.find(x => x.id === id);
      if (!n) return AR.error('nave-desconocida', { id });
      if (!n.viva) return AR.error('nave-caida', { id });
      seleccionada = id;
      return AR.ok(id);
    },
    // pasa a la siguiente nave propia viva, en orden y dando la vuelta (el tabulador). Resultado: su id, o 'sin-partida' / 'partida-acabada'
    // (si ya no queda ninguna viva)
    siguiente() {
      if (!combate) return sinPartida();
      const n = viva(seleccionada);
      if (!n) return AR.error('partida-acabada');
      seleccionada = n.id;
      return AR.ok(n.id);
    },
    // lo que la pantalla pinta mientras se planifica: turno, ganador, las fotos de todas las naves (sin marca: la marca va en la escuadra),
    // la escuadra propia en orden ({ id, numero, nombre, viva, marca }, con la marca 'nueva', 'anterior' o 'sin'), la nave seleccionada y, de ella,
    // la orden, su previsión (la ruta, el fantasma de cada turno y cuántos turnos tarda; `tarda` dice si pasa de lo que se considera
    // inmediato o no llega en los previstos) y su blanco; `otras` trae la orden y la ruta de las demás naves propias vivas con orden
    vista() {
      if (!combate) return sinPartida();
      const n = nave();
      const orden = n.orden;
      const prevision = orden ? AR.rumbo.preve(n.cinematica(), orden, cfg.turno, cfg.movimiento) : SIN_PREVISION;
      const tarda = prevision.turnos === null || prevision.turnos > cfg.movimiento.inmediato;
      return AR.ok({
        turno: combate.turno, ganador: combate.ganador, naves: combate.fotos(), seleccionada, escuadra: combate.jugadores.map(resumen),
        orden, prevision, tarda, blanco: n.blanco, otras: otras(),
      });
    },
    // solo la orden de la seleccionada (o null), sin prever nada: lo que necesita un arrastre. Resultado: la orden, o 'sin-partida'
    orden() {
      return combate ? AR.ok(nave().orden) : sinPartida();
    },
    // la orden de la seleccionada: el sitio y, si se dan, hacia dónde mirar al llegar (si no, como está la nave, o el mismo lado hacia el
    // blanco) y el modo de viaje ('rapido', 'frente' o 'blanco'; si no, el que tuviera).
    // Resultado: la orden, o 'sin-partida' / 'partida-acabada' / 'nave-caida' / 'pose-invalida' / 'modo-desconocido' / 'sin-blanco' /
    // 'sobre-el-blanco'
    planifica(punto, orientacion, modo) {
      if (!combate) return sinPartida();
      const r = completa(punto, orientacion, modo);
      return combate.planifica(seleccionada, r.pose, r.modo, reglas);
    },
    // lleva la orden de la seleccionada a otro sitio sin cambiar su ángulo (en modo blanco, sin cambiar el lado que enseña al blanco).
    // Resultado: la orden, o 'sin-partida' / 'sin-orden' / 'partida-acabada' / 'nave-caida' / 'sobre-el-blanco'
    mueve(punto) {
      if (!combate) return sinPartida();
      const o = nave().orden;
      if (!o) return AR.error('sin-orden');
      const pose = o.mira ? { x: punto.x, y: punto.y, lado: o.lado } : { x: punto.x, y: punto.y, orientacion: o.orientacion };
      return combate.planifica(seleccionada, pose, o.modo, reglas);
    },
    // cambia solo el modo de viaje de la orden de la seleccionada. Resultado: la orden, o 'sin-partida' / 'sin-orden' / 'modo-desconocido'
    // / 'sin-blanco'
    viaja(modo) {
      if (!combate) return sinPartida();
      const orden = nave().orden;
      if (!orden) return AR.error('sin-orden');
      return combate.planifica(seleccionada, { x: orden.x, y: orden.y, orientacion: orden.orientacion }, modo, reglas);
    },
    // prioridad de fuego de la seleccionada sobre un enemigo (su id), o null para volver al más cercano. Una orden en modo blanco pasa a
    // mirar al nuevo blanco o, si se quita, se queda con el ángulo que tenía la orden y pasa a mantener el frente.
    // Resultado: el blanco, o 'sin-partida' / 'partida-acabada' / 'nave-caida' / 'blanco-desconocido'
    apunta(id) {
      return combate ? combate.apunta(seleccionada, id) : sinPartida();
    },
    // ejecuta el turno; si la seleccionada cae, la selección pasa a la siguiente viva.
    // Resultado: { cuadros, sucesos, ganador } del turno ejecutado, o 'partida-acabada' / 'sin-partida'
    confirma() {
      if (!combate) return sinPartida();
      if (combate.ganador) return AR.error('partida-acabada');
      const r = combate.ejecuta(ordenesEnemigas(), reglas);
      recoloca();
      return r;
    },
  };
};
