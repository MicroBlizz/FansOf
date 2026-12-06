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
};
