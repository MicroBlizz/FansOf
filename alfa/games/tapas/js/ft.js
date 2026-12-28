// Fans Of Tapas · FT: el único objeto global del juego. Cada archivo cuelga de él su pieza (FT.creaPartida, FT.creaBoqueron…) y
// principal.js las compone al arrancar. Capas (docs/calidad/ARQUITECTURA.md): datos/ (textos), dominio/ (el carril, el guion de la
// canción, los puntos y la práctica; puros, sin reloj, azar propio ni pantalla) y adaptadores/ (escena 3D, comida, recortes de papel,
// movimiento, dibujo de encima, sonido, dedos y pantallas). Se carga el primero. Contrato: docs/guia/juegos/tapas/README.md.
'use strict';
const FT = {
  PI: Math.PI,
  cl: (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),   // entre a y b
  lerp: (a, b, k) => a + (b - a) * k,
  sm: k => k * k * (3 - 2 * k),   // de 0 a 1, suave al salir y al llegar
  atras: k => { const c = 1.4; k -= 1; return 1 + (c + 1) * k * k * k + c * k * k; },   // de 0 a 1, pasándose un poco al llegar
  // congela un dato y todo lo que lleva dentro
  congela: dato => {
    if (dato && typeof dato === 'object' && !Object.isFrozen(dato)) { Object.freeze(dato); Object.values(dato).forEach(FT.congela); }
    return dato;
  },
};
