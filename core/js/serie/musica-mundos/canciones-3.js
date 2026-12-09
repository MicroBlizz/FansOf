// Fans Of · CANCIONES DE SITIOS (3; nacieron para los mundos de la región 3 de Fans of Pop, «Mundo Píxel», mundos 21 a 30, tarea 620, ADR 364): una por
// sitio, hecha por código con el instrumento chip suave (instrumentos.js) para que suene a videojuego antiguo sin chirriar. Sin ambiente: el sonido ya
// dice dónde estás. Quedan en TRACKS como 'mundo-<clave>' y cualquier juego las toca con musicSet. Las notas, como en core/js/serie/canciones.js.
'use strict';
(() => {
  const suave = (vol = 0.13) => ({ wave: 'triangle', vol, lp: 1200, att: 0.2 });
  // 21 CUEVA DE CRISTALES: dórica, con un arpeggio que gotea como los cristales
  cancionSitio('cueva', { gana: 2.0, inst: 'chip', bpm: 116, tonic: 57, scale: 'dor', prog: [0, 5, 3, 4], dv: 0.4, pad: suave(),
    bass: { wave: 'triangle', vol: 0.4, lp: 800, seq: 'r . r . f . r . r . r . f . r .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 2400, oct: 0, gate: 0.3, seq: '0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1' },
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.22, oct: 7, seq: [
      '4 . 6 . 7 . 6 4 2 - . . 4 . . .',
      '5 . 7 . 9 . 7 5 4 - - . . . . .',
      '7 . 6 . 4 . 2 . 4 . 6 . 7 - . .',
      '9 . 7 . 6 4 2 . 4 - - - . . . .'] } });
  // 22 SELVA DE LOS TUCANES: mixolidia saltarina, con tambores que van y vienen
  cancionSitio('selva', { gana: 1.7, inst: 'chip', bpm: 128, tonic: 55, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.45, pad: suave(0.11),
    bass: { wave: 'triangle', vol: 0.42, lp: 800, seq: 'r . . r . . f . r . . r . . f .' },
    drums: { k: 'x..x..x.x..x..x.', t: '....x.......x.x.' },
    lead: { vol: 0.22, oct: 7, seq: [
      '0 . 2 4 . 2 4 . 5 4 2 . 0 . . .',
      '4 . 5 6 . 5 4 . 2 - . . 4 . . .',
      '7 . 6 4 . 2 4 . 5 . 4 . 2 . 0 .',
      '2 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 23 OASIS DEL DESIERTO: menor armónica, lenta, como una caravana
  cancionSitio('desierto', { gana: 2.38, inst: 'chip', bpm: 100, tonic: 57, scale: 'hmin', prog: [0, 0, 5, 4], dv: 0.4, pad: suave(0.12),
    bass: { wave: 'triangle', vol: 0.4, lp: 700, seq: 'r . . . . . r . f . . . . . . .' },
    drums: { k: 'x.....x...x.....', t: '........x.......' },
    lead: { vol: 0.22, oct: 7, seq: [
      '4 - 5 . 6 . 5 4 3 - . . 4 . . .',
      '2 . 3 4 3 . 2 1 0 - - . . . . .',
      '4 . 6 . 7 - 6 5 4 . 3 . 4 - . .',
      '6 . 5 4 3 . 1 . 0 - - - . . . .'] } });
  // 24 VOLCÁN DE GOMINOLA: menor y con prisa, el bajo burbujea como la lava
  cancionSitio('volcan', { gana: 1.5, inst: 'chip', bpm: 136, tonic: 52, scale: 'min', prog: [0, 5, 6, 4], dv: 0.5, pad: suave(0.1),
    bass: { wave: 'triangle', vol: 0.4, lp: 900, seq: 'r r o r r r o r r r o r f f o f' },
    drums: { k: 'x...x...x...x...', t: '....x.......x...', h: '..x...x...x...x.' },
    lead: { vol: 0.22, oct: 7, seq: [
      '7 . . 6 7 . 4 . . . 2 . 4 . . .',
      '5 . . 4 5 . 2 . . . 0 . 2 . . .',
      '7 . 9 . 7 . 6 . 4 . 6 . 7 . . .',
      '4 . 2 . 4 . 6 . 7 - - - . . . .'] } });
  // 25 MONTAÑA DE LA AURORA: lidia y despacio, notas largas que flotan como la aurora
  cancionSitio('aurora', { gana: 3.1, inst: 'chip', bpm: 92, tonic: 60, scale: 'lid', prog: [0, 1, 0, 4], dv: 0.3, pad: suave(0.15),
    bass: { wave: 'triangle', vol: 0.36, lp: 600, seq: 'r . . . . . . . f . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.05, lp: 2000, oct: 7, gate: 0.4, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 1 .' },
    drums: { k: 'x...............' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 - - . 3 - 4 . 7 - - - . . . .',
      '6 - - . 4 - 3 . 4 - - - . . . .',
      '7 - . 8 9 - . 7 6 - 4 - . . . .',
      '3 - 4 - 2 - 0 - - - - - . . . .'] } });
  // 26 ISLA DEL TESORO: mayor y con andares de pirata (corchea con puntillo)
  cancionSitio('tesoro', { gana: 1.9, inst: 'chip', bpm: 120, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.45, pad: suave(0.11),
    bass: { wave: 'triangle', vol: 0.42, lp: 800, seq: 'r . . f . . r . r . . f . . r .' },
    drums: { k: 'x.....x.x.....x.', t: '....x.......x...' },
    lead: { vol: 0.22, oct: 7, seq: [
      '0 . . 2 4 . . 4 5 . 4 . 2 . . .',
      '4 . . 5 7 . . 7 6 . 5 . 4 . . .',
      '7 . . 6 5 . . 4 2 . . 4 5 . 4 .',
      '2 . . 1 0 . 2 . 0 - - . . . . .'] } });
  // 27 FÁBRICA DE JUGUETES: mayor, alegre y mecánica, como un muñeco de cuerda
  cancionSitio('juguetes', { gana: 1.9, inst: 'chip', bpm: 132, tonic: 60, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.4, pad: suave(0.1),
    bass: { wave: 'triangle', vol: 0.4, lp: 800, seq: 'r . f . r . f . r . f . r . f .' },
    arp: { wave: 'triangle', vol: 0.04, lp: 2600, oct: 7, gate: 0.25, seq: '0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1' },
    drums: { k: 'x.......x.......', t: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 . 4 . 5 . 7 . 7 . 5 . 4 . 2 .',
      '0 . 0 . 2 . 4 . 4 . . 2 2 - . .',
      '4 . 4 . 5 . 7 . 7 . 5 . 4 . 2 .',
      '0 . 0 . 2 . 4 . 2 . . 0 0 - . .'] } });
  // 28 BIBLIOTECA MÁGICA: dórica y misteriosa, como pasar páginas de un libro de hechizos
  cancionSitio('biblioteca', { gana: 2.65, inst: 'chip', bpm: 92, tonic: 58, scale: 'dor', prog: [0, 3, 0, 4], dv: 0.3, pad: suave(0.15),
    bass: { wave: 'triangle', vol: 0.38, lp: 600, seq: 'r . . . r . . . f . . . r . . .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 1800, oct: 0, gate: 0.4, seq: '0 . 1 . 2 . 3 . 2 . 1 . 0 . 1 .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.2, oct: 7, seq: [
      '2 . 4 . 5 - . 4 2 - . . . . . .',
      '5 . 6 . 7 - . 6 4 - . . . . . .',
      '7 . 6 . 5 . 4 . 5 . 4 . 2 - . .',
      '4 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 29 SALÓN RECREATIVO: pentatónica y a toda velocidad, como una máquina con monedas
  cancionSitio('arcade', { gana: 1.64, inst: 'chip', bpm: 144, tonic: 57, scale: 'penta', prog: [0, 3, 1, 4], dv: 0.5, pad: suave(0.09),
    bass: { wave: 'triangle', vol: 0.4, lp: 1000, seq: 'r . o . r . o . r . o . f . o .' },
    drums: { k: 'x...x...x...x...', t: '....x.......x...', h: '..x...x...x...x.' },
    lead: { vol: 0.2, oct: 5, seq: [
      '0 2 4 . 5 . 4 2 3 . 2 . 0 . . .',
      '2 4 5 . 7 . 5 4 5 - . . . . . .',
      '7 . 5 . 4 . 5 . 7 . 8 . 9 - . .',
      '7 5 4 2 4 . 2 . 0 - - - . . . .'] } });
  // 30 CASTILLO PÍXEL: mayor y solemne, una fanfarria para el rey (el jefazo de la región)
  cancionSitio('castillo', { gana: 1.84, inst: 'chip', bpm: 112, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.5, pad: suave(0.13), crash: true,
    bass: { wave: 'triangle', vol: 0.42, lp: 800, seq: 'r . . r r . . . f . . f f . . .' },
    drums: { k: 'x.......x.......', t: '....x.......x.xx' },
    lead: { vol: 0.22, oct: 7, seq: [
      '0 . 0 0 4 - . . 4 . 4 4 7 - . .',
      '5 . 4 . 2 . 4 . 5 - - . . . . .',
      '7 . 7 7 9 - . . 7 . 5 . 4 - . .',
      '2 . 4 . 2 . 1 . 0 - - - . . . .'] } });
})();
