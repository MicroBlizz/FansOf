// Fans Of · CANCIONES DE SITIOS (6; nacieron para los mundos 51 y 52 de Fans of Pop, región «Mundo Fans Of», tarea 744): una por sitio, hecha por
// código con la caja de música (instrumentos.js, `cajita`). Quedan en TRACKS como 'mundo-<clave>' y cualquier juego las toca con musicSet.
// Las notas, como en core/js/serie/canciones.js.
'use strict';
(() => {
  const colchon = (vol = 0.18) => ({ wave: 'triangle', vol, lp: 900, att: 0.7 });
  const bajo = seq => ({ wave: 'sine', vol: 0.4, seq });
  const arpegio = seq => ({ wave: 'sine', vol: 0.05, lp: 2200, oct: 7, gate: 0.5, seq });
  // 51 ESTACIÓN DE LOS COLADOS: menor y de puntillas, alguien que se cuela
  cancionSitio('colados', { gana: 1.45, inst: 'cajita', bpm: 96, tonic: 53, scale: 'dor', prog: [0, 3, 0, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 . 1 . 2 . 1 . 0 . 1 . 3 . 1 .'),
    drums: { k: 'x.......x.......', t: '....x.......x.x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . . 2 . . 4 . . 2 . . 0 . . .',
      '3 . . 5 . . 7 . 5 - . . . . . .',
      '4 . 2 . 4 . 6 . 7 - - . . . . .',
      '6 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 52 ARCHIVO DEL PAPELEO: mayor y ordenada, uno, dos y tres sellos
  cancionSitio('archivo', { gana: 1.45, inst: 'cajita', bpm: 112, tonic: 55, scale: 'maj', prog: [0, 5, 3, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3'),
    drums: { k: 'x...x...x...x...', t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 1 . 2 - . . 2 . 3 . 4 - . .',
      '5 . 4 . 3 - . . 2 . 1 . 0 - . .',
      '3 . 4 . 5 - . . 5 . 6 . 7 - . .',
      '4 . 3 . 2 . 1 . 0 - - - . . . .'] } });
})();
