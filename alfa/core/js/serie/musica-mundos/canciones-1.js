// Fans Of · CANCIONES DE SITIOS (1 de 2; nacieron para los mundos de la región 1 de Fans of Pop (mundos 1 a 10, tarea 429, ADR 299): una por sitio, hecha por código.
// Cada una lleva su instrumento (instrumentos.js) y su ambiente (ambientes.js) para que recuerde al sitio; queda en TRACKS como
// 'mundo-<clave>' y cualquier juego la toca con musicSet. Las notas, como en core/js/serie/canciones.js: grados de la escala por pasos de semicorchea.
'use strict';
(() => {
  // 1 JARDÍN: caja de música tranquila (la que eligió Pepins)
  cancionSitio('jardin', { gana: 2.24, inst: 'cajita', bpm: 88, tonic: 53, scale: 'maj', prog: [0, 5, 3, 4], dv: 0.35,
    pad: { wave: 'triangle', vol: 0.22, lp: 1100, att: 0.4 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . . . f . . . . . . .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.2, oct: 14, seq: [
      '0 . 2 . 4 . 7 - . . 6 . 4 . . .',
      '5 . 4 . 2 . 4 - . . 2 . 0 . . .',
      '3 . 4 . 5 . 7 - . . 5 . 3 . . .',
      '4 . . 2 . . 1 - . . . . . . . .'] } });
  // 2 PASTELERÍA: xilófono saltarín, como un horno que hace ¡ding!
  cancionSitio('pasteleria', { gana: 1.93, inst: 'xilofono', bpm: 112, tonic: 57, scale: 'maj', prog: [0, 3, 4, 0], swing: 0.12, dv: 0.45,
    pad: { wave: 'triangle', vol: 0.14, lp: 1300, att: 0.06 },
    bass: { wave: 'triangle', vol: 0.45, lp: 800, seq: 'r . . . f . . . r . . . f . o .' },
    drums: { k: 'x.......x.......', c: '....x.......x...' },
    lead: { vol: 0.26, oct: 7, seq: [
      '4 . 2 . 4 . 7 . 6 . 4 . 2 . . .',
      '3 . 5 . 7 . 5 . 3 . 2 . 3 . . .',
      '4 . 4 5 6 . 4 . 2 . 4 . 6 . . .',
      '7 . 6 . 4 . 2 . 0 . . . . . . .'] } });
  // 3 HELADERÍA: campanillas frescas (la que eligió Pepins)
  cancionSitio('heladeria', { gana: 1.76, inst: 'campanillas', bpm: 104, tonic: 55, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.35,
    pad: { wave: 'sine', vol: 0.24, lp: 1400, att: 0.3 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . r . . . f . . . r . . .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 1800, oct: 7, gate: 0.4, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 3 .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.18, oct: 14, seq: [
      '7 . 6 . 7 . 9 . 8 - 7 . . . . .',
      '8 . 7 . 6 . 4 . 6 - - . . . . .',
      '5 . 7 . 9 . 7 . 5 - 4 . . . . .',
      '3 . 5 . 7 . 5 . 4 - - . 6 . . .'] } });
  // 4 PLAYA: tambor de acero y ukelele (la Playa 2 que eligió Pepins)
  cancionSitio('playa', { gana: 1.7, inst: 'tambor', bpm: 118, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], swing: 0.08, dv: 0.5,
    pad: { wave: 'triangle', vol: 0.12, lp: 1600, att: 0.08 },
    bass: { wave: 'triangle', vol: 0.5, lp: 900, seq: 'r . . r . . o . r . . r . . f .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 2600, oct: 7, gate: 0.25, seq: '. . 2 . . 1 2 . . . 2 . . 1 2 .' },
    drums: { k: 'x.....x.x.......', t: '............x...' },
    lead: { vol: 0.24, oct: 7, seq: [
      '4 . 4 5 . 4 . 2 . 4 . 7 - . . .',
      '5 . 5 7 . 5 . 3 . 5 . 8 - . . .',
      '6 . 6 8 . 6 . 4 . 6 . 9 . 8 . 6',
      '7 . . 4 . . 2 . 4 . . . . . . .'] } });
  // 5 FERIA: organillo de tiovivo, chunda-chunda que da vueltas
  cancionSitio('feria', { gana: 2.11, inst: 'organillo', bpm: 128, tonic: 50, scale: 'maj', prog: [0, 4, 4, 0], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.1, lp: 1200, att: 0.02 },
    bass: { wave: 'triangle', vol: 0.5, lp: 700, seq: 'r . . . f . . . r . . . f . . .' },
    arp: { wave: 'triangle', vol: 0.07, lp: 1600, oct: 0, gate: 0.3, seq: '. . 1 2 . . 1 2 . . 1 2 . . 1 2' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.17, oct: 7, seq: [
      '4 . . 3 4 . . 3 4 . 6 . 5 . 4 .',
      '3 . . 2 3 . . 2 3 . 5 . 4 . 3 .',
      '1 . . 0 1 . . 0 1 . 3 . 5 . 7 .',
      '6 . 5 . 4 . 3 . 2 . 1 . 0 . . .'] } });
  // 6 REINO DE LAS NUBES: arpa lenta que flota
  cancionSitio('nubes', { gana: 1.68, inst: 'arpa', bpm: 76, tonic: 52, scale: 'maj', prog: [0, 3, 5, 4], dv: 0.25,
    pad: { wave: 'sine', vol: 0.26, lp: 900, att: 0.7 },
    bass: { wave: 'sine', vol: 0.38, seq: 'r . . . . . . . . . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.05, lp: 1500, oct: 7, gate: 0.6, seq: '0 . 1 . 2 . 3 . 2 . 1 . 0 . 1 .' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 - - . 5 . 7 - - - . . 6 . . .',
      '5 - - . 4 . 2 - - - . . . . . .',
      '2 - - . 4 . 5 - - - . . 7 . . .',
      '6 - - . 5 . 4 - - - - - . . . .'] } });
  // 7 BOSQUE DE HADAS: flauta mágica y un poco misteriosa, con chispitas
  cancionSitio('bosque', { gana: 2.16, inst: 'flauta', bpm: 96, tonic: 50, scale: 'dor', prog: [0, 3, 0, 4], swing: 0.14, dv: 0.3,
    pad: { wave: 'triangle', vol: 0.18, lp: 1000, att: 0.5 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . r . f . . . . . . .' },
    arp: { wave: 'sine', vol: 0.04, oct: 14, gate: 0.25, seq: '. . . 2 . . . . . . 3 . . 1 . .' },
    drums: { t: 'x.........x.....' },
    lead: { vol: 0.2, oct: 7, seq: [
      '0 . 2 3 4 - . . 3 . 2 . 4 - . .',
      '5 . 4 3 2 - . . 3 . 4 . 3 - . .',
      '0 . 2 3 4 - . . 6 . 7 . 6 - 4 .',
      '5 . 4 . 3 . 2 . 1 - - . . . . .'] } });
  // 8 FONDO DEL MAR: marimba suave bajo el agua, olas lentas
  cancionSitio('mar', { gana: 1.45, inst: 'marimba', bpm: 84, tonic: 51, scale: 'lid', prog: [0, 1, 0, 4], dv: 0.25,
    pad: { wave: 'sine', vol: 0.28, lp: 650, att: 0.9 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . . . . . r . . . . . f .' },
    arp: { wave: 'sine', vol: 0.05, lp: 1200, oct: 7, gate: 0.5, seq: '0 . . 2 . . 1 . . 3 . . 2 . . .' },
    drums: { k: 'x.........x.....' },
    lead: { vol: 0.26, oct: 14, seq: [
      '4 . . 3 . . 4 - . . 6 . . 4 . .',
      '3 . . 1 . . 3 - . . . . . . . .',
      '4 . . 6 . . 7 - . . 8 . 7 . 6 .',
      '4 . . 3 . . 1 - - . . . . . . .'] } });
  // 9 JARDÍN DE CEREZOS: koto con escala japonesa y tambor taiko suave
  cancionSitio('sakura', { gana: 2.51, inst: 'koto', bpm: 80, tonic: 52, scale: 'hira', prog: [0, 0, 3, 0], dv: 0.4,
    pad: { wave: 'sine', vol: 0.14, lp: 800, att: 0.6 },
    bass: { wave: 'sine', vol: 0.36, seq: 'r . . . . . . . . . . . . . . .' },
    drums: { t: 'x.......x...x...' },
    lead: { vol: 0.24, oct: 5, seq: [
      '4 . 3 . 4 - . . 5 . . . 4 . 3 .',
      '2 . . 3 2 . 1 . 0 - - . . . . .',
      '3 . 4 . 5 - . . 7 . 6 . 5 . 4 .',
      '3 . . 2 . . 1 . 0 - - - . . . .'] } });
  // 10 ESPACIO: sintetizador suave con arpegio de estrellas
  cancionSitio('espacio', { gana: 1.97, inst: 'sinte', bpm: 100, tonic: 48, scale: 'lid', prog: [0, 1, 5, 4], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.24, lp: 900, att: 0.8 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . . . . . r . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1800, oct: 7, gate: 0.4, seq: '0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.2, oct: 14, seq: [
      '4 - - - . . 3 . 4 . 6 - - - . .',
      '5 - - - . . 4 . 3 - - - . . . .',
      '7 - - - . . 6 . 4 . 3 - - - . .',
      '4 - - - - - . . . . . . . . . .'] } });
})();
