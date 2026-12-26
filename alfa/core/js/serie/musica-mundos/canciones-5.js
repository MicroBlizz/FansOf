// Fans Of · CANCIONES DE SITIOS (5; nacieron para los mundos de la región 5 de Fans of Pop, «Pueblo de las Estaciones», mundos 41 a 50, tarea 951): una por
// sitio, hecha por código con la caja de música (instrumentos.js, `cajita`). Quedan en TRACKS como 'mundo-<clave>' y cualquier juego las toca con musicSet.
// Las notas, como en core/js/serie/canciones.js.
'use strict';
(() => {
  const colchon = (vol = 0.18) => ({ wave: 'triangle', vol, lp: 900, att: 0.7 });
  const bajo = seq => ({ wave: 'sine', vol: 0.4, seq });
  const arpegio = seq => ({ wave: 'sine', vol: 0.05, lp: 2200, oct: 7, gate: 0.5, seq });
  // 41 VALLE NEVADO: mayor y quieta, como copos que caen
  cancionSitio('nevada', { gana: 1.5, inst: 'cajita', bpm: 90, tonic: 55, scale: 'maj', prog: [0, 3, 0, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1'),
    drums: { k: 'x...............', t: '........x.......' },
    lead: { vol: 0.21, oct: 14, seq: [
      '7 . . 4 . . 2 . 4 - - . . . . .',
      '5 . . 4 . . 2 . 1 - - . . . . .',
      '7 . . 9 . . 7 . 4 . 5 . 4 - . .',
      '2 . 1 . 2 . 4 . 0 - - - . . . .'] } });
  // 42 FÁBRICA DE CHOCOLATE: mixolidia y con vaivén, la máquina que remueve
  cancionSitio('chocolate', { gana: 1.45, inst: 'cajita', bpm: 108, tonic: 50, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 2 1 3 0 2 1 3 0 2 1 3 0 2 1 3'),
    drums: { k: 'x..x....x..x....', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 2 . 4 . 2 . 6 - 4 - 2 . . .',
      '1 . 3 . 5 . 3 . 4 - - . . . . .',
      '4 . 6 . 7 . 6 . 4 . 2 . 4 - . .',
      '6 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 43 TORRE DE LOS RELOJES: tic tac parejo y melodía que da la hora
  cancionSitio('relojes', { gana: 1.45, inst: 'cajita', bpm: 120, tonic: 52, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 . 2 . 1 . 3 . 0 . 2 . 1 . 3 .'),
    drums: { k: 'x.......x.......', t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 . 2 . 4 . 2 . 7 - . . . . . .',
      '4 . 2 . 4 . 2 . 6 - . . . . . .',
      '7 . 6 . 5 . 4 . 3 . 2 . 1 . . .',
      '2 . 4 . 2 . 4 . 0 - - - . . . .'] } });
  // 44 PLAZA DEL CARRUSEL: feria dando vueltas, la melodía sube y baja como un caballito
  cancionSitio('carrusel', { gana: 1.3, inst: 'cajita', bpm: 126, tonic: 53, scale: 'lid', prog: [0, 1, 4, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 1'),
    drums: { k: 'x...x...x...x...', t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 2 . 4 . 7 . 4 . 2 . 4 . 2 .',
      '1 . 3 . 5 . 8 . 5 . 3 . 5 . 3 .',
      '4 . 6 . 9 . 11 . 9 . 6 . 4 . . .',
      '7 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 45 JARDÍN DEL TÉ: pentatónica calmada, una taza al sol
  cancionSitio('te', { gana: 1.5, inst: 'cajita', bpm: 86, tonic: 57, scale: 'penta', prog: [0, 3, 4, 2], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1'),
    drums: { k: 'x...............', t: '............x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 - - . 3 . 2 . 3 - - . . . . .',
      '2 - - . 1 . 0 . 1 - - . . . . .',
      '4 - 5 . 7 - 5 . 4 . 3 . 4 - . .',
      '3 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 46 GRANJA AMAPOLA: mayor y campestre, a saltitos
  cancionSitio('granja', { gana: 1.35, inst: 'cajita', bpm: 116, tonic: 48, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 2 1 3 0 2 1 3 0 2 1 3 0 2 1 3'),
    drums: { k: 'x...x...x...x...', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 4 . 0 . 4 . 7 . 4 . 2 - . .',
      '3 . 5 . 3 . 5 . 4 - - . . . . .',
      '4 . 6 . 7 . 9 . 7 . 6 . 4 - . .',
      '5 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 47 BOSQUE DE OTOÑO: dórica cálida, hojas que dan vueltas
  cancionSitio('otono', { gana: 1.5, inst: 'cajita', bpm: 94, tonic: 50, scale: 'dor', prog: [0, 3, 5, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 . 2 . 1 . 3 . 0 . 2 . 1 . 3 .'),
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '7 - . 5 . 4 - . 2 . 4 - . . . .',
      '5 - . 4 . 2 - . 1 . 2 - . . . .',
      '4 - . 5 . 7 - . 9 . 7 . 5 - . .',
      '4 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 48 COLINAS DE LA LUNA: nana lenta en menor
  cancionSitio('luna', { gana: 1.6, inst: 'cajita', bpm: 76, tonic: 55, scale: 'min', prog: [0, 5, 3, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 1'),
    drums: { k: 'x...............', t: '........x.......' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 - - - 2 - 4 - 7 - - - . . . .',
      '6 - - - 4 - 2 - 4 - - - . . . .',
      '7 - - - 9 - 7 - 6 - 4 - 2 - . .',
      '3 - - - 2 - 1 - 0 - - - . . . .'] } });
  // 49 PLAYA DE LAS COMETAS: ligera y alegre, con aire
  cancionSitio('cometas', { gana: 1.35, inst: 'cajita', bpm: 112, tonic: 57, scale: 'lid', prog: [0, 4, 1, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1'),
    drums: { k: 'x..x..x.x..x..x.', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '2 . 4 . 7 - 6 . 4 . 6 . 7 - . .',
      '4 . 6 . 9 - 7 . 6 - - . . . . .',
      '7 . 9 . 11 - 9 . 7 . 6 . 4 - . .',
      '6 . 4 . 3 . 4 . 2 - - - . . . .'] } });
  // 50 GRAN ÁRBOL DE LAS ESTACIONES: el final, amplio, pasa por las cuatro estaciones y sube
  cancionSitio('arbol', { gana: 1.4, inst: 'cajita', bpm: 104, tonic: 52, scale: 'mix', prog: [0, 5, 3, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 2 1 3 0 2 1 3 0 2 1 3 0 2 1 3'),
    drums: { k: 'x.......x..x....', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 - . 4 . 7 - . 4 . 7 . 9 - . .',
      '8 - . 7 . 5 - . 7 - - . . . . .',
      '4 - . 7 . 9 - . 11 . 9 . 7 - . .',
      '9 . 11 . 12 - - . 14 - - - . . . .'] } });
})();
