// Fans Of · CANCIONES DE LOS MUNDOS EVENTO (ADR 299): como las de los sitios (canciones-1.js), una por mundo evento, hecha por código.
// Quedan en TRACKS como 'mundo-<clave>', con la clave del fondo del mundo sin «fondo-». Melodías propias, sin copiar ningún villancico.
'use strict';
(() => {
  // MUNDO DE NIEVE (evento de Navidad de Fans of Pop, tarea 857): campanillas de trineo con cascabel a contratiempo
  cancionSitio('nieve', { gana: 1.76, inst: 'campanillas', bpm: 132, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], swing: 0.1, dv: 0.4,
    pad: { wave: 'sine', vol: 0.22, lp: 1500, att: 0.2 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . f . . . r . . . f . o .' },
    arp: { wave: 'triangle', vol: 0.04, lp: 2000, oct: 14, gate: 0.3, seq: '0 . 2 . 4 . 2 . 0 . 2 . 4 . 7 .' },
    drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
    lead: { vol: 0.22, oct: 7, seq: [
      '4 . 4 . 5 . 7 . 6 . 4 . 2 . . .',
      '3 . 3 . 4 . 6 . 5 - - . . . . .',
      '4 . 5 . 7 . 9 . 8 . 7 . 5 . 7 .',
      '6 . 4 . 5 . 2 . 0 - - - . . . .'] } });
})();
