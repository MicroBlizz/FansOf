// Fans of Armada · dominio · IA: la orden del enemigo para un turno. Busca quedarse a una fracción de su mayor alcance, va rodeando al
// blanco y se pone de costado a él (donde disparan todas sus torres). Sin azar: el mismo tablero da la misma orden.
'use strict';
AR.ia = {
  // de los dos costados posibles hacia el blanco, el que menos obliga a girar
  deCostado(nave, punto, blanco) {
    const alBlanco = AR.geo.rumbo(punto, blanco);
    const opciones = [alBlanco + 90, alBlanco - 90];
    opciones.sort((a, b) => Math.abs(AR.geo.dif(nave.orientacion, a)) - Math.abs(AR.geo.dif(nave.orientacion, b)));
    return AR.geo.norm(opciones[0]);
  },
  // la pose a la que quiere ir la nave este turno, dentro del mapa
  orden(nave, blanco, cfg, mapa) {
    const desdeBlanco = AR.geo.rumbo(blanco, nave);
    const punto = AR.geo.dentro(AR.geo.avanza(blanco, desdeBlanco + cfg.rodeo, nave.alcanceMaximo * cfg.distancia), mapa);
    return { x: punto.x, y: punto.y, orientacion: AR.ia.deCostado(nave, punto, blanco) };
  },
  // el sector del escudo que refuerza: el que enseñará al blanco cuando llegue a su pose
  refuerzo(pose, blanco) {
    return AR.geo.sector(pose.orientacion, AR.geo.rumbo(pose, blanco));
  },
  // si usa la habilidad de su capitán este turno: lista y útil (motores para acercarse, andanada a tiro, escudos si le queda poco)
  habilidad(nave, blanco, cfg) {
    if (!nave.habilidadLista) return false;
    const d = AR.geo.dist(nave, blanco);
    const h = cfg.habilidad;
    const e = nave.foto().defensas;
    const util = {
      motores: () => d > nave.alcanceMaximo * h.lejos,
      andanada: () => d < nave.alcanceMaximo * h.cerca,
      escudos: () => AR.SECTORES.reduce((t, s) => t + e.escudo[s], 0) < h.escudo * AR.SECTORES.reduce((t, s) => t + e.tope[s], 0),
    }[nave.capitan.habilidad];
    return Boolean(util && util());
  },
  // el plan entero de una nave para un turno: su pose, el sector que refuerza y si usa la habilidad del capitán
  plan(nave, blanco, cfg, mapa) {
    const pose = AR.ia.orden(nave, blanco, cfg, mapa);
    return { ...pose, refuerzo: AR.ia.refuerzo(pose, blanco), habilidad: AR.ia.habilidad(nave, blanco, cfg) };
  },
};
