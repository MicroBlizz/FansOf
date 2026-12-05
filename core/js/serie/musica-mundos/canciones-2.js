// Fans Of · CANCIONES DE SITIOS (2 de 2; nacieron para los mundos de la región 2 de Fans of Pop (mundos 11 a 20, tarea 429, ADR 299): una por sitio, hecha por código.
// Cada una lleva su instrumento (instrumentos.js) y su ambiente (ambientes.js) para que recuerde al sitio; queda en TRACKS como
// 'mundo-<clave>' y cualquier juego la toca con musicSet. Las notas, como en core/js/serie/canciones.js: grados de la escala por pasos de semicorchea.
'use strict';
(() => {
  // 11 PRADO DE LAS MARIPOSAS: pizzicato que revolotea
  cancionSitio('prado', { gana: 2.09, inst: 'pizzicato', bpm: 120, tonic: 55, scale: 'maj', prog: [0, 4, 3, 4], dv: 0.35,
    pad: { wave: 'triangle', vol: 0.18, lp: 1300, att: 0.3 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . f . r . . . . . f .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.28, oct: 7, seq: [
      '4 5 4 . 2 . 4 5 4 . 7 . . . . .',
      '6 7 6 . 4 . 6 7 6 . 8 . . . . .',
      '5 6 5 . 3 . 5 6 5 . 7 . 9 . 7 .',
      '6 . 4 . 2 . 4 . 2 . 1 . . . . .'] } });
  // 12 COLINA DE LOS MOLINOS: ocarina sobre un molino que gira (el arpegio da vueltas sin parar)
  cancionSitio('molinos', { gana: 2.04, inst: 'ocarina', bpm: 104, tonic: 53, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.14, lp: 1100, att: 0.3 },
    bass: { wave: 'triangle', vol: 0.45, lp: 700, seq: 'r . . . f . . . r . . . f . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1600, oct: 0, gate: 0.35, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 1 .' },
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 - . 5 6 . 4 . 2 - . . 0 . . .',
      '6 - . 4 5 . 6 . 7 - - . . . . .',
      '7 . 6 . 4 - . . 3 . 4 . 6 - . .',
      '4 . 2 . 1 . 2 . 0 - - . . . . .'] } });
  // 13 LAGO DE LOS NENÚFARES: kalimba como gotas de agua, con ranitas en el bajo
  cancionSitio('lago', { gana: 1.57, inst: 'kalimba', bpm: 84, tonic: 50, scale: 'penta', prog: [0, 3, 1, 4], dv: 0.25,
    pad: { wave: 'sine', vol: 0.24, lp: 800, att: 0.8 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . o . r . . . . . . .' },
    drums: { k: 'x...........x...' },
    lead: { vol: 0.22, oct: 10, seq: [
      '2 . 3 . 4 . . 3 . . 2 . 1 . . .',
      '2 . 4 . 5 . . 4 . . 3 . 2 . . .',
      '4 . 5 . 6 . . 5 . . 4 . 3 . 2 .',
      '1 . . 2 . . 0 - - . . . . . . .'] } });
  // 14 HUERTO DE LAS FRESAS: banjo de granja, alegre
  cancionSitio('huerto', { gana: 2.04, inst: 'banjo', bpm: 126, tonic: 55, scale: 'maj', prog: [0, 3, 0, 4], dv: 0.45,
    pad: { wave: 'triangle', vol: 0.1, lp: 1200, att: 0.05 },
    bass: { wave: 'triangle', vol: 0.5, lp: 700, seq: 'r . . . f . . . r . . . f . . .' },
    drums: { k: 'x.......x.......', c: '....x.......x...' },
    lead: { vol: 0.24, oct: 7, seq: [
      '0 2 4 . 4 . 2 4 7 . 4 . 2 . . .',
      '3 5 7 . 7 . 5 7 8 . 7 . 5 . . .',
      '4 . 4 5 4 2 0 . 2 . 4 . 5 . 7 .',
      '6 . 4 . 2 . 1 . 0 . . . . . . .'] } });
  // 15 CAMPO DE GIRASOLES: guitarra de verano, con sol
  cancionSitio('girasoles', { gana: 1.76, inst: 'guitarra', bpm: 108, tonic: 57, scale: 'maj', prog: [0, 4, 5, 3], swing: 0.06, dv: 0.4,
    pad: { wave: 'triangle', vol: 0.14, lp: 1300, att: 0.2 },
    bass: { wave: 'sine', vol: 0.45, seq: 'r . . r . . f . r . . r . . f .' },
    arp: { wave: 'triangle', vol: 0.05, lp: 2200, oct: 7, gate: 0.25, seq: '. . 1 2 . . 1 2 . . 1 2 . . 1 2' },
    drums: { k: 'x.....x...x.....' },
    lead: { vol: 0.22, oct: 7, seq: [
      '4 . . 4 . 5 . 7 - . 5 . 4 . . .',
      '4 . . 4 . 2 . 1 - . . . . . . .',
      '2 . . 2 . 4 . 5 - . 7 . 9 . . .',
      '8 . 7 . 5 . 4 . 3 - - . . . . .'] } });
  // 16 COLMENA DORADA: clarinete que zumba como una abeja juguetona
  cancionSitio('colmena', { gana: 1.72, inst: 'clarinete', bpm: 116, tonic: 53, scale: 'maj', prog: [0, 1, 4, 0], swing: 0.14, dv: 0.4,
    pad: { wave: 'triangle', vol: 0.12, lp: 1100, att: 0.1 },
    bass: { wave: 'triangle', vol: 0.45, lp: 700, seq: 'r . o . f . o . r . o . f . o .' },
    drums: { k: 'x.......x.......', c: '....x.......x...' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 3 4 3 4 . 2 . 4 3 4 3 4 . 7 .',
      '5 4 5 4 5 . 3 . 1 . 3 . 5 . . .',
      '4 3 4 3 4 . 6 . 7 6 7 6 7 . 9 .',
      '8 . 6 . 4 . 2 . 0 . . . . . . .'] } });
  // 17 PUENTE DE PIEDRA: laúd de cuento antiguo, con tambor de castillo
  cancionSitio('puente', { gana: 2.16, inst: 'laud', bpm: 100, tonic: 50, scale: 'dor', prog: [0, 6, 0, 4], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.16, lp: 900, att: 0.3 },
    bass: { wave: 'triangle', vol: 0.4, lp: 600, seq: 'r . . . . . . . f . . . . . . .' },
    drums: { k: 'x.....x.........', t: '........x...x...' },
    lead: { vol: 0.24, oct: 7, seq: [
      '0 . 2 . 3 . 4 . 3 . 2 . 0 - . .',
      '6 . 5 . 4 . 5 . 6 - - . . . . .',
      '7 . 6 . 4 . 3 . 4 . 6 . 7 - . .',
      '4 . 3 . 2 . 1 . 0 - - - . . . .'] } });
  // 18 MIRADOR DE LOS GLOBOS: celesta que sube y flota como un globo
  cancionSitio('mirador', { gana: 1.8, inst: 'celesta', bpm: 98, tonic: 55, scale: 'lid', prog: [0, 1, 3, 4], dv: 0.3,
    pad: { wave: 'sine', vol: 0.24, lp: 1100, att: 0.5 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . . . f . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 1600, oct: 7, gate: 0.4, seq: '0 . . 1 . . 2 . . 3 . . 2 . . .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.22, oct: 7, seq: [
      '0 . 2 . 4 . 6 . 7 - - . . . . .',
      '6 . 4 . 3 . 4 . 6 - - . . . . .',
      '7 . 8 . 9 . 11 . 10 - - . 9 . . .',
      '7 . 6 . 4 . 2 . 4 - - - . . . .'] } });
  // 19 CAMPO DE LAVANDA: acordeón de pueblo francés, dulce
  cancionSitio('lavanda', { gana: 2.26, inst: 'acordeon', bpm: 112, tonic: 52, scale: 'min', prog: [0, 3, 6, 4], dv: 0.35,
    pad: { wave: 'triangle', vol: 0.1, lp: 1000, att: 0.05 },
    bass: { wave: 'triangle', vol: 0.45, lp: 600, seq: 'r . . . f . . . r . . . f . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1400, oct: 0, gate: 0.3, seq: '. . 1 2 . . 1 2 . . 1 2 . . 1 2' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.18, oct: 7, seq: [
      '4 . 3 4 5 . 4 . 2 - - . . . . .',
      '5 . 4 5 6 . 5 . 3 - - . . . . .',
      '6 . 5 6 7 . 6 . 4 . 2 . 6 - . .',
      '4 . 3 . 1 . 3 . 4 - - - . . . .'] } });
  // 20 CASCADA ARCOÍRIS: arpa en cascada, el gran final de la región
  cancionSitio('cascada', { gana: 1.7, inst: 'arpa', bpm: 104, tonic: 53, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.5,
    pad: { wave: 'triangle', vol: 0.24, lp: 1300, att: 0.4 },
    bass: { wave: 'sine', vol: 0.48, seq: 'r . . . . . . r f . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1900, oct: 7, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 3 2 1 0' },
    drums: { k: 'x.......x.......', t: '..............x.' },
    lead: { vol: 0.22, oct: 7, seq: [
      '7 - . 6 4 . 7 . 9 - - . 8 . 7 .',
      '8 - . 7 6 . 4 . 6 - - . . . . .',
      '7 - . 9 11 . 9 . 7 - . . 5 . 4 .',
      '6 - . 7 8 . 9 . 7 - - - . . . .'] } });
})();
