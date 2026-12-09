// Fans Of · CANCIONES DE SITIOS (4; nacieron para los mundos de la región 4 de Fans of Pop, «Espacio Profundo», mundos 31 a 40, tarea 750, ADR 379): una
// por sitio, hecha por código con el instrumento cristal de estrellas (instrumentos.js): campanitas largas que flotan. Sin ambiente: el eco del cristal
// ya suena a espacio. Quedan en TRACKS como 'mundo-<clave>' y cualquier juego las toca con musicSet. Las notas, como en core/js/serie/canciones.js.
'use strict';
(() => {
  const colchon = (vol = 0.2) => ({ wave: 'triangle', vol, lp: 900, att: 0.9 });
  const bajo = (seq, vol = 0.4) => ({ wave: 'sine', vol, seq });
  const brillo = (seq, vol = 0.05) => ({ wave: 'sine', vol, lp: 2200, oct: 7, gate: 0.5, seq });
  // 31 NEBULOSA DE ALGODÓN: lidia y lenta, como flotar entre nubes de colores (la muestra que eligió Pepins)
  cancionSitio('nebulosa', { gana: 1.72, inst: 'cristal', bpm: 92, tonic: 50, scale: 'lid', prog: [0, 1, 4, 5], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: brillo('0 2 1 2 0 2 1 2 0 2 1 2 0 2 1 2'),
    drums: { k: 'x...............', t: '........x.......' },
    lead: { vol: 0.21, oct: 14, seq: [
      '2 - - 4 . 5 - - 4 . 2 - - - . .',
      '1 - - 2 . 4 - - 2 . 1 - 0 - . .',
      '4 - - 5 . 7 - - 6 . 4 - - 2 . .',
      '5 - 4 - 2 - 1 - 2 - - - - - . .'] } });
  // 32 PLANETA DE LOS ANILLOS: mayor, que da vueltas (la melodía gira alrededor de la misma nota)
  cancionSitio('anillos', { gana: 1.55, inst: 'cristal', bpm: 104, tonic: 53, scale: 'maj', prog: [0, 5, 3, 4], dv: 0.4, pad: colchon(0.18),
    bass: bajo('r . . . r . . . f . . . r . . .'), arp: brillo('0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 1'),
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 . 5 . 4 . 2 . 4 - - . 7 . . .',
      '6 . 5 . 4 . 5 . 2 - - - . . . .',
      '4 . 5 . 7 . 9 . 7 . 5 . 4 - . .',
      '2 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 33 LLUVIA DE METEORITOS: menor y con prisa, notas que caen de arriba abajo
  cancionSitio('meteoritos', { gana: 1.32, inst: 'cristal', bpm: 124, tonic: 52, scale: 'min', prog: [0, 5, 6, 4], dv: 0.45, pad: colchon(0.16),
    bass: bajo('r . r . f . r . r . r . f . o .', 0.38), arp: brillo('3 2 1 0 3 2 1 0 3 2 1 0 3 2 1 0', 0.045),
    drums: { k: 'x...x...x...x...', t: '....x.......x...', h: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '9 . 7 . 6 . 4 . 2 - . . 4 . . .',
      '7 . 6 . 4 . 2 . 1 - - . . . . .',
      '9 . 8 . 7 . 6 . 4 . 2 . 4 - . .',
      '6 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 34 ESTACIÓN ORBITAL: mixolidia y ordenada, como una máquina que hace bip con calma
  cancionSitio('estacion', { gana: 1.46, inst: 'cristal', bpm: 112, tonic: 48, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.4, pad: colchon(0.17),
    bass: bajo('r . . r . . r . f . . f . . r .'), arp: brillo('0 . 2 . 1 . 3 . 0 . 2 . 1 . 3 .'),
    drums: { k: 'x..x....x..x....', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 0 . 4 . 4 . 5 . 4 . 2 - . .',
      '1 . 1 . 2 . 4 . 2 - - . . . . .',
      '7 . 7 . 6 . 4 . 5 . 6 . 7 - . .',
      '4 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 35 COMETA HELADO: dórica fría y lenta, con notas largas como una estela
  cancionSitio('cometa', { gana: 1.61, inst: 'cristal', bpm: 88, tonic: 57, scale: 'dor', prog: [0, 3, 5, 4], dv: 0.38, pad: colchon(0.2),
    bass: bajo('r . . . . . . . r . . . f . . .'), arp: brillo('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1', 0.04),
    drums: { k: 'x...............', t: '............x...' },
    lead: { vol: 0.21, oct: 7, seq: [
      '7 - - - 6 - 4 - 6 - - - . . . .',
      '5 - - - 4 - 2 - 4 - - - . . . .',
      '7 - - - 9 - 7 - 6 - 4 - 2 - . .',
      '3 - - - 2 - 1 - 0 - - - . . . .'] } });
  // 36 ASTEROIDES DE GOMINOLA: mayor y saltarina, rebota como una gominola
  cancionSitio('asteroides', { gana: 1.27, inst: 'cristal', bpm: 132, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.45, pad: colchon(0.15),
    bass: bajo('r . f . r . f . r . f . r . o .', 0.38), arp: brillo('0 2 0 2 1 3 1 3 0 2 0 2 1 3 1 3', 0.045),
    drums: { k: 'x...x...x...x...', t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 4 . 2 . 4 . 7 . 4 . 2 . . .',
      '3 . 5 . 4 . 5 . 2 - . . . . . .',
      '4 . 7 . 5 . 7 . 9 . 7 . 4 . . .',
      '5 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 37 AGUJEROS GEMELOS: menor armónica y misteriosa; la segunda mitad responde a la primera, como los dos agujeros
  cancionSitio('agujero', { gana: 1.59, inst: 'cristal', bpm: 96, tonic: 50, scale: 'hmin', prog: [0, 5, 0, 4], dv: 0.4, pad: colchon(0.19),
    bass: bajo('r . . . . . r . r . . . . . f .'), arp: brillo('0 . 1 . 2 . 3 . 0 . 1 . 2 . 3 .', 0.045),
    drums: { k: 'x.......x.......', t: '........x.......' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 - 3 . 4 . 6 - 4 - 3 . 4 . 6 -',
      '2 - 1 . 2 . 4 - 2 - 1 . 0 - . .',
      '7 - 6 . 7 . 9 - 7 - 6 . 7 . 9 -',
      '6 - 4 . 3 . 1 - 0 - - - . . . .'] } });
  // 38 GALAXIA DE PIRULETA: lidia dulce y con giros, como la espiral de una piruleta
  cancionSitio('galaxia', { gana: 1.39, inst: 'cristal', bpm: 116, tonic: 53, scale: 'lid', prog: [0, 1, 5, 4], dv: 0.42, pad: colchon(0.17),
    bass: bajo('r . . r . . f . r . . r . . f .'), arp: brillo('0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3'),
    drums: { k: 'x..x..x.x..x..x.', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 2 . 4 . 3 . 4 . 6 . 7 - . .',
      '6 . 4 . 3 . 4 . 2 - - . . . . .',
      '7 . 9 . 7 . 6 . 4 . 3 . 4 - . .',
      '3 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 39 JARDÍN DE ESTRELLAS: pentatónica tranquila, como regar flores que brillan
  cancionSitio('jardin-estrellas', { gana: 1.48, inst: 'cristal', bpm: 100, tonic: 55, scale: 'penta', prog: [0, 3, 4, 2], dv: 0.4, pad: colchon(0.19),
    bass: bajo('r . . . f . . . r . . . f . . .'), arp: brillo('0 2 1 3 0 2 1 3 0 2 1 3 0 2 1 3', 0.045),
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 7, seq: [
      '2 . 3 . 4 - 3 . 2 . 1 . 2 - . .',
      '3 . 4 . 5 - 4 . 3 - - . . . . .',
      '5 . 6 . 7 - 6 . 5 . 4 . 3 - . .',
      '2 . 1 . 2 . 1 . 0 - - - . . . .'] } });
  // 40 PORTAL DE LAS CONSTELACIONES: el final, menor y solemne, que acaba subiendo hacia el portal
  cancionSitio('portal', { gana: 1.45, inst: 'cristal', bpm: 108, tonic: 50, scale: 'min', prog: [0, 5, 3, 4], dv: 0.45, pad: colchon(0.18),
    bass: bajo('r . . r . . r . f . . f . . o .', 0.4), arp: brillo('0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 1'),
    drums: { k: 'x.......x..x....', t: '....x.......x...', h: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 - . 2 . 4 - . 2 . 4 . 7 - . .',
      '6 - . 4 . 2 - . 4 - - . . . . .',
      '4 - . 6 . 7 - . 9 . 7 . 6 - . .',
      '7 . 9 . 11 - - . 14 - - - . . . .'] } });
})();
