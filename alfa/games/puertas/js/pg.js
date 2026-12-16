// Puertas Giratorias · PG: el único objeto global del juego. Cada archivo cuelga de él sus piezas (PG.creaPartida, PG.escena…) en vez
// de soltar variables globales; principal.js las compone al arrancar. Capas (docs/calidad/ARQUITECTURA.md): datos/ (las instituciones
// y su gente), dominio/ (la partida: la cola, la puerta, la patada y los puntos; pura, sin reloj, azar propio ni pantalla) y
// adaptadores/ (dibujo, sonido, mandos, pantallas, compartir y récords). Se carga el primero de todos. Contrato: docs/guia/juegos/puertas/README.md.
'use strict';
const PG = {};
// congela un dato y todo lo que lleva dentro: quien lo quiera distinto se hace una copia
PG.congela = dato => {
  if (dato && typeof dato === 'object' && !Object.isFrozen(dato)) {
    Object.freeze(dato);
    for (const k of Object.keys(dato)) PG.congela(dato[k]);
  }
  return dato;
};
PG.limita = (v, min, max) => (v < min ? min : v > max ? max : v);
// un azar repetible a partir de una semilla (mulberry32): el dominio lo recibe ya hecho, para que los tests salgan siempre igual
PG.azarDe = semilla => {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
