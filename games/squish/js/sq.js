// Fans of Squish · SQ: el único objeto global del juego. Cada archivo cuelga de él su pieza y principal.js las une al arrancar. Capas
// (docs/calidad/ARQUITECTURA.md): datos/, dominio/ (formas, gustos, soluciones y premios: puro, sin reloj, azar propio ni pantalla),
// aplicacion/ (la partida; lo de fuera le llega por SQ.puertos) y adaptadores/ (3D, dibujo, sonido, dedo, pantallas, ranking).
// Se carga el primero. Contrato: docs/guia/juegos/squish/README.md.
'use strict';
const SQ = {
  TAU: Math.PI * 2,
  W: 6, H: 12.9,   // el mundo se mide en casillas: 6 de ancho por 12,9 de alto
  entre: (v, a, b) => Math.max(a, Math.min(b, v)),
  mezcla: (a, b, k) => a + (b - a) * k,
  suave: k => k * k * (3 - 2 * k),
  // congela un dato y todo lo que lleva dentro
  congela: dato => {
    if (dato && typeof dato === 'object' && !Object.isFrozen(dato)) { Object.freeze(dato); Object.values(dato).forEach(SQ.congela); }
    return dato;
  },
  puertos: {},   // voz, musica, escena, pantalla, almacen, ranking, azar y ahora: los pone principal.js
};
