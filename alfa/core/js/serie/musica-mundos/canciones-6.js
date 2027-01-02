// Fans Of · CANCIONES DE SITIOS (6; nacieron para los mundos 51 a 60 de Fans of Pop, región «Mundo Fans Of», tarea 744): una por sitio, hecha por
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
  // 53 CHATARRERÍA ESPACIAL: a saltos y metálica, la grúa que coge y suelta
  cancionSitio('chatarra', { gana: 1.45, inst: 'cajita', bpm: 104, tonic: 50, scale: 'dor', prog: [0, 4, 3, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . f . . r . . . f . . . . .'), arp: arpegio('0 . 2 . 0 . 3 . 0 . 2 . 1 . 3 .'),
    drums: { k: 'x.....x.x.......', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 . 0 . 4 . 0 . 5 - 4 . 2 - . .',
      '3 . 0 . 3 . 0 . 4 - 3 . 1 - . .',
      '2 . 4 . 7 - - . 6 . 4 . 2 - . .',
      '1 . 2 . 4 . 2 . 0 - - - . . . .'] } });
  // 54 ALTAR DE LAS RUNAS: marcha menor y solemne, que abre al final
  cancionSitio('altar', { gana: 1.45, inst: 'cajita', bpm: 88, tonic: 52, scale: 'min', prog: [0, 5, 6, 0], dv: 0.4, pad: colchon(0.22),
    bass: bajo('r . . . r . . . f . . . f . . .'), arp: arpegio('0 . . 1 . . 2 . 0 . . 2 . . 3 .'),
    drums: { k: 'x.......x.......', t: '......x.......xx' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 - - . 0 . 2 . 4 - - - . . . .',
      '5 - - . 4 . 2 . 3 - - - . . . .',
      '6 - - . 4 . 6 . 7 - - - . . . .',
      '4 . 2 . 3 . 1 . 0 - - - - . . .'] } });
  // 55 CIRCUITO DE LOS KARTS: mayor y a todo gas, con un derrape al final de cada vuelta
  cancionSitio('circuito', { gana: 1.45, inst: 'cajita', bpm: 128, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . f . r . f . r . f . r . f .'), arp: arpegio('0 . 2 . 1 . 2 . 0 . 2 . 1 . 2 .'),
    drums: { k: 'x...x...x...x...', t: '..x...x...x...xx' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 2 . 4 . 4 . 5 . 4 . 2 - . .',
      '3 . 5 . 7 . 7 . 6 . 5 . 3 - . .',
      '4 . 6 . 7 - 6 . 4 . 6 . 7 - . .',
      '4 . 3 . 2 . 1 . 0 - - - . . . .'] } });
  // 56 PRADERA DE LA HORDA: marcha alegre de oficina que va a más, como quien sube de nivel
  cancionSitio('horda', { gana: 1.45, inst: 'cajita', bpm: 108, tonic: 53, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . f . . . r . . . f . . .'), arp: arpegio('0 . 1 . 2 . 3 . 0 . 1 . 2 . 3 .'),
    drums: { k: 'x...x...x...x...', t: '....x.......x.x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 0 . 2 . . . 1 . 1 . 3 . . .',
      '2 . 2 . 4 . . . 3 . 3 . 5 . . .',
      '4 . 4 . 6 . . . 5 . 5 . 7 . . .',
      '7 . 6 . 4 . 2 . 0 - - - . . . .'] } });
  // 57 CIELO DE LAS ISLAS: ligera y flotante; cada frase se contesta a sí misma, como en espejo
  cancionSitio('cielo', { gana: 1.45, inst: 'cajita', bpm: 96, tonic: 60, scale: 'maj', prog: [0, 3, 0, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . f . r . . . . . f .'), arp: arpegio('0 . 2 . 3 . 2 . 0 . 2 . 3 . 2 .'),
    drums: { t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 7, seq: [
      '4 . 5 . 7 - - . 7 . 5 . 4 - - .',
      '3 . 4 . 5 - - . 5 . 4 . 3 - - .',
      '4 . 5 . 7 - - . 9 . 7 . 5 - - .',
      '4 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 58 TABLERO DE LA SERPIENTE: menor con truco de encantador, serpentea sin parar
  cancionSitio('serpiente', { gana: 1.45, inst: 'cajita', bpm: 112, tonic: 57, scale: 'min', prog: [0, 3, 4, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . r f . . . r . . r f . . .'), arp: arpegio('0 . 1 . 2 . 1 . 0 . 1 . 2 . 1 .'),
    drums: { k: 'x.....x.x.......', t: '....x.......x.x.' },
    lead: { vol: 0.21, oct: 7, seq: [
      '0 1 2 . 4 . 2 . 3 2 1 . 0 - . .',
      '3 4 5 . 7 . 5 . 6 5 4 . 3 - . .',
      '4 5 6 . 7 . 6 . 5 4 3 . 2 - . .',
      '2 . 1 . 2 . 1 . 0 - - - . . . .'] } });
  // 59 LABERINTO DE LAS TORRES: juguetona y dando vueltas, que tuerce en cada esquina
  cancionSitio('laberinto', { gana: 1.45, inst: 'cajita', bpm: 116, tonic: 58, scale: 'dor', prog: [0, 3, 0, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . f . . . r . f . . . . .'), arp: arpegio('0 . 1 . 2 . 1 . 3 . 2 . 1 . 0 .'),
    drums: { k: 'x.......x.x.....', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 7, seq: [
      '0 . 2 . 1 . 3 . 2 . 4 - . . . .',
      '3 . 5 . 4 . 6 . 5 . 7 - . . . .',
      '7 . 5 . 6 . 4 . 5 . 3 - . . . .',
      '4 . 2 . 3 . 1 . 0 - - - . . . .'] } });
  // 60 TORRE DEL JEFAZO: marcha de final de juego, en menor, con redoble y que acaba arriba
  cancionSitio('jefazo', { gana: 1.45, inst: 'cajita', bpm: 120, tonic: 50, scale: 'min', prog: [0, 5, 3, 4], dv: 0.45, pad: colchon(0.22),
    bass: bajo('r . r . f . r . r . r . f . f .'), arp: arpegio('0 1 2 1 0 1 2 1 0 1 3 1 0 1 2 1'),
    drums: { k: 'x...x...x...x...', t: '..x...x...xx..xx' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 - 0 . 4 - - . 2 . 3 . 4 - . .',
      '5 - 5 . 7 - - . 6 . 5 . 4 - . .',
      '3 - 4 . 5 - - . 7 . 6 . 5 - . .',
      '4 . 5 . 6 . 7 . 7 - - - . . . .'] } });
})();
