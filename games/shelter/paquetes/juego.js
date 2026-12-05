// Fans Of · paquete games/shelter/paquetes/juego.js (construir, ADR 276): 17 archivos; la tabla de líneas va en games/shelter/paquetes/juego.js.lineas.json
// Fans Of · La serie: las canciones. Están escritas como partituras (no hay archivos de sonido): el motor de música las toca nota a nota.
// Una por facción, la del menú, una por jefe y las dos del final de la partida. Un juego puede añadir las suyas con Object.assign(TRACKS, {…}).
'use strict';
const SCALES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], phr: [0, 1, 3, 5, 7, 8, 10], hmin: [0, 2, 3, 5, 7, 8, 11], wt: [0, 2, 4, 6, 8, 10],
  // dórica (cuento antiguo), lidia (sueño, flotar), mixolidia (folk), pentatónica mayor y hirajoshi (Japón): las canciones de los mundos de Pop (ADR 299)
  dor: [0, 2, 3, 5, 7, 9, 10], lid: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9], hira: [0, 2, 3, 7, 8] };
// "4 - . 2" -> [{ s: 0, v: 4, n: 2 }, { s: 3, v: 2, n: 1 }]   (s = step 0-15, n = length in steps; "-" holds, "." rests, "?" = random note)
function mseq(str) {
  const out = [];
  str.trim().split(/\s+/).forEach((t, i) => {
    if (t === '-') { if (out.length) out[out.length - 1].n++; }
    else if (t !== '.') out.push({ s: i, v: t === '?' ? '?' : (isNaN(+t) ? t : +t), n: 1 });
  });
  return out;
}
const TRACKS = (() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  const T = {
    // música de espera de Microblizz: ascensor, jazz suave, nada que ver con el caos de ahí abajo
    menu: mk({
      bpm: 92, tonic: 53, scale: 'maj', prog: [0, 5, 1, 4], seven: true, swing: 0.1, dv: 0.5,
      pad: { wave: 'triangle', vol: 0.34, lp: 1600, att: 0.25 },
      bass: { wave: 'sine', vol: 0.5, seq: 'r . . . . . f . . . r . . . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
      lead: { wave: 'sine', bell: true, vol: 0.36, gate: 0.9, min: 0.9, oct: 7, up: 0, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // Animales Locos: dibujos animados, saltarín
    animales: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'square', vol: 0.16, lp: 1200, att: 0.05 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . o . r . o . r . o . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' },
      lead: { wave: 'square', vol: 0.2, gate: 0.55, lp: 4000, oct: 7, up: 7, seq: [
        '4 . 4 2 . 0 . 2 4 - . . 7 . 4 .',
        '6 . 6 4 . 1 . 4 6 - . . 8 . 6 .',
        '5 . 7 5 . 2 . 5 7 - . . 9 . 7 .',
        '5 . 3 5 . 7 . 5 7 8 9 8 7 5 4 2'] } }),
    // No-Muertos: lento, gótico, campanas de caja de música
    nomuertos: mk({
      bpm: 78, tonic: 45, scale: 'min', prog: [0, 5, 3, 4], dv: 0.8,
      pad: { wave: 'sawtooth', vol: 0.28, lp: 700, att: 0.5 },
      bass: { wave: 'triangle', vol: 0.8, oct: 0, seq: 'r - - - - - - - o . . . r . . .' },
      drums: { k: 'x.......x.x.....', t: '........x.......' },
      lead: { wave: 'sine', bell: true, vol: 0.3, gate: 1.5, min: 1.2, oct: 14, up: 0, seq: [
        '4 . . . 2 . . . 0 . . . 2 . . .',
        '5 . . . 7 . . . 5 . . . 4 . . .',
        '7 . . . 5 . . . 3 . . . 5 . . .',
        '8 . . . 6 . . . 4 . . . 6 . 7 .'] } }),
    // Streamers: pop de directo, bombo a negro y palmas
    streamers: mk({
      bpm: 124, tonic: 50, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 2200, att: 0.05 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 600, seq: '. . r . . . r . . . r . . . r .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 3000, oct: 0, gate: 0.5, seq: '0 1 2 3 2 1 2 3 0 1 2 3 2 1 2 1' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 9, lp: 3500, gate: 0.8, oct: 7, up: 0, seq: [
        '2 . 4 . 7 - - . 4 . 2 . 4 - . .',
        '6 . 4 . 6 . 8 - . . 6 . 4 . 2 .',
        '5 . 7 . 9 - - . 7 . 5 . 7 - . .',
        '5 . 7 . 10 - - . 9 . 7 . 5 . 3 .'] } }),
    // Héroes: fanfarria épica, marcha y trompetas
    heroes: mk({
      bpm: 100, tonic: 48, scale: 'maj', prog: [0, 3, 4, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1400, att: 0.25 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . . r . . r . r . . r . . . .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x.x.', t: '..............x.' },
      lead: { wave: 'sawtooth', vol: 0.22, det: 7, lp: 3000, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - . 0 . 4 - - 7 - - - 4 - . .',
        '3 - . 3 . 7 - - 10 - - - 7 - . .',
        '4 - . 4 . 8 - - 11 - - - 8 - 6 .',
        '7 - - - 4 - 7 - 9 - 8 - 7 - - -'] } }),
    // Ciberpunks: synthwave, bajo pulsante y arpegio
    ciber: mk({
      bpm: 112, tonic: 45, scale: 'min', prog: [0, 0, 6, 5], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.13, lp: 900, att: 0.3 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, oct: 0, seq: 'r r . r r . r . r r . r r . o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 2500, oct: 7, gate: 0.4, seq: '0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 10, lp: 2200, gate: 0.95, oct: 14, up: 0, seq: [
        '4 - - . 2 . 0 . 2 - - - . . . .',
        '4 - - . 7 - 6 - 4 - . . . . . .',
        '6 - - . 4 . 3 . 4 - - - . . 1 .',
        '5 - - . 7 - 9 - 7 - 5 - 4 - . .'] } }),
    // Memes: rápido, raro y con notas al azar (RNG)
    memes: mk({
      bpm: 140, tonic: 55, scale: 'maj', prog: [0, 3, 4, 3], swing: 0.05, dv: 1,
      pad: { wave: 'square', vol: 0.12, lp: 1500, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 900, seq: 'r . r . o . r . r . r . o . f .' },
      drums: { k: 'x..x..x...x.x...', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.19, lp: 3500, gate: 0.6, oct: 7, up: 7, seq: [
        '4 . 4 . ? . 7 - . ? . 4 . ? . 2',
        '3 . 3 . ? . 5 - . ? . 3 . ? . 7',
        '4 . 4 . ? . 6 - . ? . 4 . ? . 8',
        '3 . ? . 5 . ? . 7 . ? . 5 . ? .'] } }),
    // Jefes (y CEO de Microblizz): amenaza corporativa
    boss: mk({
      bpm: 150, tonic: 40, scale: 'phr', prog: [0, 1, 0, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 800, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: 'r r . r r . r r . r r . r . r r' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2800, gate: 0.85, oct: 14, up: 0, seq: [
        '0 . 0 . 1 - 0 . . . 3 - 1 . 0 .',
        '1 . 1 . 2 - 1 . . . 4 - 2 . 1 .',
        '0 . 0 . 1 - 0 . . . 5 - 3 . 1 .',
        '6 . 6 . 5 - 6 . . . 4 - 3 - 2 .'] } }),
    // ---- un tema por jefe de mundo (v0.9.8) ----
    // Mundo 1, SurvivalBot: robot corporativo con tecleo de oficina
    boss0: mk({
      bpm: 128, tonic: 45, scale: 'min', prog: [0, 5, 6, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 900, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      lead: { wave: 'square', vol: 0.17, gate: 0.5, lp: 3000, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 . 4 .',
        '5 . 7 . 9 . 7 . 5 . 9 . 12 . 9 .',
        '6 . 8 . 10 . 8 . 6 . 10 . 13 . 10 .',
        '4 . 6 . 8 . 6 . 4 . 8 . 11 . 7 -'] } }),
    // Mundo 2, NecroLord corrupto: órgano de catedral en menor armónica
    boss1: mk({
      bpm: 96, tonic: 50, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.2, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, seq: 'r - - - r - - - r - - - o - r -' },
      drums: { k: 'x.......x.......', t: '....x.......x.x.' },
      lead: { wave: 'square', vol: 0.16, det: 5, lp: 2200, gate: 0.95, oct: 7, up: 0, seq: [
        '7 - - - 6 - 7 - 9 - - - 7 - 4 -',
        '5 - - - 7 - 9 - 12 - - - 9 - 7 -',
        '3 - - - 5 - 7 - 10 - - - 8 - 7 -',
        '4 - - - 6 - 8 - 11 - - - 10 - 8 -'] } }),
    // Mundo 3, StreamKing corrupto: EDM de directo patrocinado con fallos (notas al azar)
    boss2: mk({
      bpm: 128, tonic: 47, scale: 'min', prog: [0, 5, 2, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: '. . r . . . r . . . r . . . r r' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '......x.......x.', o: '..x.......x.....' },
      arp: { wave: 'square', vol: 0.09, lp: 3200, oct: 7, gate: 0.4, seq: '0 2 1 3 0 2 1 3 0 2 1 3 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.18, det: 14, lp: 3200, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 0 . 2 . 4 . ? . 4 . 2 . 0 .',
        '0 . 0 . 2 . 4 . ? . 5 . 4 . 2 .',
        '2 . 2 . 4 . 6 . ? . 7 . 6 . 4 .',
        '6 . 6 . 8 . 9 . ? ? ? ? 8 . 6 .'] } }),
    // Mundo 4, EpicChampion corrupto: épica de guerra en menor, tambores y metales
    boss3: mk({
      bpm: 112, tonic: 50, scale: 'min', prog: [0, 5, 6, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.22, lp: 1200, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.75, seq: 'r . . r . . r . r . . r . . r .' },
      drums: { k: 'x..x..x.x..x..x.', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 8, lp: 2600, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - - . 0 . 2 - 4 - - - 2 - 0 -',
        '5 - - . 5 . 4 - 2 - - - 4 - 5 -',
        '6 - - . 6 . 8 - 9 - - - 8 - 6 -',
        '7 - - - 4 - 7 - 9 - 7 - 4 - - -'] } }),
    // Mundo 5, CyberMarine corrupto: darksynth industrial
    boss4: mk({
      bpm: 118, tonic: 45, scale: 'phr', prog: [0, 0, 1, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 900, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 600, oct: 0, seq: 'r r r r r r r r r r r r o o r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.08, lp: 2400, oct: 7, gate: 0.35, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 12, lp: 2000, gate: 0.95, oct: 14, up: 0, seq: [
        '0 - - - . . 1 - 0 - - - . . . .',
        '0 - - - . . 3 - 1 - - - . . . .',
        '1 - - - . . 3 - 4 - - - 3 - 1 -',
        '6 - - - 5 - 4 - 3 - 1 - 0 - - -'] } }),
    // Mundo 6, MemeLord corrupto: caos en escala de tonos enteros, con notas al azar
    boss5: mk({
      bpm: 156, tonic: 52, scale: 'wt', prog: [0, 1, 0, 2], swing: 0.12, dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 1400, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . o . r . o . r o . r . o r .' },
      drums: { k: 'x..x..x.x..x.x..', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.18, lp: 3600, gate: 0.6, oct: 6, up: 6, seq: [
        '0 . 2 . 4 . ? . 6 . ? . 4 . 2 .',
        '1 . 3 . 5 . ? . 7 . ? . 5 . 3 .',
        '0 . 2 . 4 . ? ? ? ? 8 . 6 . 4 .',
        '2 . 4 . 6 . 8 - - . ? . ? . ? .'] } }),
    // Mundo 7 y Modo Jefe, el CEO: la música de espera del menú… en versión malvada
    boss6: mk({
      bpm: 138, tonic: 53, scale: 'hmin', prog: [0, 5, 1, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1100, att: 0.08 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, seq: 'r . r r . r r . r . r r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 10, lp: 2600, gate: 0.9, oct: 7, up: 7, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // ---- v0.9.13: facciones nuevas
    // Comunidad Gamer: chiptune con ritmo de torneo
    gamer: mk({
      bpm: 136, tonic: 50, scale: 'min', prog: [0, 5, 2, 6], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 1600, att: 0.03 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . r r . r . r r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '......x.......x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3400, oct: 7, gate: 0.4, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 2' },
      lead: { wave: 'square', vol: 0.17, lp: 3600, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 - . .',
        '5 . 4 . 2 . 0 . 2 . 4 . 5 - . .',
        '2 . 4 . 5 . 4 . 2 . 5 . 9 - . .',
        '6 . 5 . 4 . 2 . 1 . 2 . 4 - 6 .'] } }),
    // Olvidados: 8 bits nostálgicos, como un juego que nunca salió
    olvidados: mk({
      bpm: 112, tonic: 52, scale: 'maj', prog: [0, 4, 5, 3], swing: 0.08, dv: 0.9,
      pad: { wave: 'triangle', vol: 0.16, lp: 1200, att: 0.08 },
      bass: { wave: 'triangle', vol: 0.5, seq: 'r . . r . . r . r . . r . . o .' },
      drums: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2400, oct: 7, gate: 0.5, seq: '0 1 2 1 0 1 2 3 0 1 2 1 0 1 2 3' },
      lead: { wave: 'square', vol: 0.15, lp: 2600, gate: 0.85, oct: 7, up: 7, seq: [
        '4 - - . 2 . 4 . 7 - - . 6 - 4 .',
        '4 - - . 1 . 4 . 6 - - . 4 - 1 .',
        '5 - - . 4 . 2 . 4 - - . 2 - 0 .',
        '3 - - . 4 . 5 . 6 - - - 4 - - .'] } }),
    // Cultura Pop: fanfarria de película taquillera
    pop: mk({
      bpm: 120, tonic: 48, scale: 'maj', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 1400, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.42, lp: 700, seq: 'r . . r r . . . r . . r r . o .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x..x', t: '..............x.', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 8, lp: 3000, gate: 0.9, oct: 7, up: 0, seq: [
        '4 - - 4 7 - - - 9 - 7 - 4 - - -',
        '5 - - 5 7 - - - 9 - 11 - 12 - - -',
        '10 - - 9 7 - - - 5 - 7 - 9 - - -',
        '11 - - - 9 - 7 - 8 - - - 11 - - -'] } }),
    // Mundo 8, VikingoPerdido corrupto: marcha vikinga con tambores de guerra
    boss7: mk({
      bpm: 104, tonic: 45, scale: 'min', prog: [0, 6, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 900, att: 0.1 },
      bass: { wave: 'square', vol: 0.45, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . r r r .' },
      drums: { k: 'x...x...x...x.x.', t: '..x...x...x.xx..', s: '....x.......x...' },
      lead: { wave: 'square', vol: 0.18, det: 6, lp: 2400, gate: 0.85, oct: 7, up: 0, seq: [
        '0 - - 2 3 - 2 - 0 - - - 4 - 3 -',
        '6 - - 5 4 - 3 - 4 - - - 2 - - -',
        '5 - - 4 3 - 2 - 3 - - - 5 - 7 -',
        '6 - - - 4 - - - 6 - 5 - 4 - - -'] } }),
    // Mundo 9, PayStation sin lector: música de tienda de consolas, pero fría y amenazante
    boss8: mk({
      bpm: 132, tonic: 47, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 650, oct: 0, seq: 'r . r . . r . r r . r . . r o .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' },
      arp: { wave: 'triangle', vol: 0.09, lp: 3200, oct: 7, gate: 0.5, seq: '0 2 1 3 0 2 1 3 0 2 1 3 3 2 1 0' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 12, lp: 2800, gate: 0.8, oct: 14, up: 0, seq: [
        '0 . . 0 . . 2 . 4 . . 4 . . 2 .',
        '5 . . 5 . . 4 . 2 . . 2 . . 4 .',
        '3 . . 3 . . 2 . 0 . . 0 . . 2 .',
        '4 . . 6 . . 7 - - . 6 . 4 . 2 .'] } }),
    // Mundo 10, ProGamer corrupto: electrónica de final de torneo
    boss9: mk({
      bpm: 150, tonic: 49, scale: 'min', prog: [0, 0, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 750, oct: 0, seq: '. r . r . r . r . r . r . r r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '.x.x.x.x.x.x.x.x', o: '..............x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3600, oct: 14, gate: 0.35, seq: '0 1 2 3 0 1 2 3 0 1 2 3 3 2 1 0' },
      lead: { wave: 'square', vol: 0.17, det: 8, lp: 3400, gate: 0.6, oct: 14, up: 0, seq: [
        '0 . 0 . 3 . 0 . 4 . 3 . 2 . 0 .',
        '0 . 0 . 3 . 0 . 6 . 5 . 4 . 2 .',
        '5 . 5 . 7 . 5 . 9 . 7 . 5 . 4 .',
        '6 . 6 . 8 . 6 . 10 - - . 9 . 8 .'] } }),
    // Mundo 11, LaDirectora corrupta: tráiler dramático en menor armónica
    boss10: mk({
      bpm: 92, tonic: 41, scale: 'hmin', prog: [0, 5, 3, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1000, att: 0.15 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 520, seq: 'r - - - . . r . r - - - . . o .' },
      drums: { k: 'x.......x.x.....', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 10, lp: 2400, gate: 0.95, oct: 7, up: 7, seq: [
        '4 - - - 3 - 4 - 6 - - - 4 - - -',
        '5 - - - 4 - 2 - 4 - - - 2 - - -',
        '3 - - - 2 - 3 - 5 - - - 3 - - -',
        '4 - - - 6 - 7 - 6 - - - 4 - - -'] } }),
    // Mundo 12, el Presidente de Phony: el sonido de arranque de una consola… en versión malvada
    boss11: mk({
      bpm: 144, tonic: 46, scale: 'phr', prog: [0, 1, 0, 5], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 900, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, oct: 0, seq: 'r r . r r . r . r r . r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'triangle', vol: 0.08, lp: 3000, oct: 14, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2700, gate: 0.85, oct: 7, up: 7, seq: [
        '0 . 1 . 0 . 4 - - . 3 . 1 . 0 .',
        '1 . 2 . 1 . 5 - - . 4 . 2 . 1 .',
        '0 . 1 . 3 . 4 - - . 6 . 7 - - .',
        '5 . 4 . 3 . 1 - - . 0 . 1 . 0 .'] } }),
    // jingles de final de partida (suenan una vez y vuelve el menú)
    win: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 3, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 2500, att: 0.04 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . . . . . . . r . . . . . . .' },
      drums: { k: 'x...x...x...x...', s: '..x...x...x.x.xx' },
      lead: { wave: 'square', vol: 0.22, det: 6, lp: 4000, gate: 0.9, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 7 - - - . . 4 . 7 .',
        '3 . 5 . 7 . 10 - - - . . 7 . 10 .',
        '7 - - - 4 - 7 - 9 - - - 11 - - -'] } }),
    lose: mk({
      bpm: 76, tonic: 45, scale: 'min', prog: [0, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 600, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.6, oct: 0, seq: 'r - - - - - - - - - - - - - - -' },
      drums: { k: 'x...............' },
      lead: { wave: 'sawtooth', vol: 0.2, lp: 1200, gate: 0.95, oct: 7, up: 0, seq: [
        '4 - - - 3 - - - 2 - - - 1 - - -',
        '0 - - - - - - - - - - - - - - -'] } }),
  };
  return T;
})();

;
// Fans of Shelter · Guardado: el récord de noches aguantadas, las partidas jugadas y los ajustes de sonido, en localStorage (SAVE_KEY, de js/ajustes.js).
'use strict';

const SAVE = {
  record: 0,       // más noches aguantadas en una partida
  bajasRecord: 0,  // más enemigos derrotados en una partida
  refugio: 1,      // el nivel de la madriguera (js/refugio.js): se queda entre partidas
  partidas: 0,
  musica: 1,       // 0 o 1
  efectos: 1,      // 0 o 1
};

function cargaGuarda() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    for (const k in SAVE) if (k in d) SAVE[k] = d[k];
  } catch (e) { /* sin guardado: valores de fábrica */ }
}

function guarda() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
  if (typeof CUENTA !== 'undefined' && CUENTA.cambio) CUENTA.cambio();
}

;
// Fans of Shelter · IMÁGENES Y PINCEL: todo el arte son PNG de img/, generados en Yoshi desde el boceto de Daniel (hojas de sprites por temas
// y texturas de suelo; herramientas/comfyui/shelter_piezas.py y shelter_wang.py). Aquí se cargan al arrancar y se pintan sin suavizar.
// Un sprite se pide con spr('nombre') y se pinta con pintaSpr(ctx, 'nombre', x, y, opciones). PALETA son los colores del marcador y los efectos.
'use strict';

const PALETA = {
  K: '#1a1226', W: '#ffffff', w: '#e4def0',                 // tinta y blancos
  Y: '#ffd23f', Y2: '#fff0a0', R: '#ff3b3b', O: '#ff8a1f',  // oro, rojo, naranja
  G: '#4cbf4a', g: '#2a8a35', H: '#86e05e',                             // verdes
  B: '#8b5a2b', b: '#5a3a1a', T: '#c89058', u: '#3a2410',   // maderas
  S: '#9aa0ad', s: '#5d6270', t: '#d3d7e0',                 // piedra
  M: '#5d3f8a', m: '#3a2660', v: '#8a66c0',                 // morados de la noche
  E: '#59c24a', F: '#ff5a1f', f: '#ffd166',                 // goblin y fuego
  Q: '#6ee7ff', N: '#2a2a3a',                               // cristal y gris oscuro
};

// los PNG de img/ que usa el juego (sin la extensión)
const IMG_LISTA = ['bunny_abajo', 'bunny_arriba', 'bunny_lado', 'zanahoria', 'zanahoria_fuego', 'orbe', 'fuego_bola', 'cristal',
  'goblin', 'esqueleto', 'murci', 'jefe', 'arbol', 'pino', 'tocon', 'roca', 'mena',
  'mesa', 'hoguera', 'cofre', 'cofre_abierto', 'bloque', 'interruptor', 'interruptor_on', 'puerta', 'trampa', 'torreta',
  'refugio_1', 'refugio_2', 'refugio_3', 'refugio_4', 'refugio_5',
  'ico_madera', 'ico_piedra', 'ico_hierro', 'ico_cristal', 'ico_corazon', 'ico_corazon_vacio',
  'wang_hierba', 'wang_tierra', 'wang_agua', 'wang_mascaras'];
// los fotogramas que el juego pide y que comparten imagen (la animación de andar es un bote; el fuego, partículas)
const IMG_ALIAS = { bunny_abajo_0: 'bunny_abajo', bunny_abajo_1: 'bunny_abajo', bunny_arriba_0: 'bunny_arriba', bunny_arriba_1: 'bunny_arriba',
  bunny_lado_0: 'bunny_lado', bunny_lado_1: 'bunny_lado', goblin_0: 'goblin', goblin_1: 'goblin', esqueleto_0: 'esqueleto', esqueleto_1: 'esqueleto',
  murci_0: 'murci', murci_1: 'murci', jefe_0: 'jefe', jefe_1: 'jefe', hoguera_0: 'hoguera', hoguera_1: 'hoguera',
  cofre_0: 'cofre', cofre_1: 'cofre_abierto', interruptor_0: 'interruptor', interruptor_1: 'interruptor_on' };

const IMG = {};
function cargaImagenes() {
  return Promise.all(IMG_LISTA.map(n => new Promise(res => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; res(); };
    im.onerror = () => { console.error('Falta la imagen img/' + n + '.png'); res(); };
    im.src = NUCLEO.ruta('img/' + n + '.png');   // con su huella o su ?v= (NUCLEO.ruta, ADR 276)
  })));
}
const imagenDe = nombre => IMG[IMG_ALIAS[nombre] || nombre] || null;
const hayImagen = nombre => !!imagenDe(nombre);

// el lienzo del sprite (se prepara la primera vez). espejo: volteado
const SPR_CACHE = new Map();
function spr(nombre, espejo) {
  const clave = nombre + (espejo ? '|e' : '');
  let c = SPR_CACHE.get(clave);
  if (c) return c;
  const im = imagenDe(nombre);
  if (!im) return null;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (espejo) { g.translate(im.width, 0); g.scale(-1, 1); }
  g.drawImage(im, 0, 0);
  SPR_CACHE.set(clave, c);
  return c;
}

// pinta el sprite con su esquina de arriba a la izquierda en (x, y), en píxeles enteros.
// o.espejo: mirando al otro lado · o.blanco: todo blanco (destello de golpe) · o.alpha: transparencia · o.ancla: 'pies' o 'centro'
function pintaSpr(ctx, nombre, x, y, o = {}) {
  const c = spr(nombre, o.espejo); if (!c) return;
  if (o.ancla === 'pies') { x -= c.width / 2; y -= c.height; }
  else if (o.ancla === 'centro') { x -= c.width / 2; y -= c.height / 2; }
  x = Math.round(x); y = Math.round(y);
  if (o.alpha !== undefined) { ctx.save(); ctx.globalAlpha = o.alpha; }
  ctx.drawImage(o.blanco ? sprBlanco(c, nombre + (o.espejo ? '|e' : '')) : c, x, y);
  if (o.alpha !== undefined) ctx.restore();
}

// la silueta blanca del sprite (cuando algo recibe un golpe, o CrazyBunny detrás de un árbol)
const BLANCO_CACHE = new Map();
function sprBlanco(c, clave) {
  let b = BLANCO_CACHE.get(clave); if (b) return b;
  b = document.createElement('canvas'); b.width = c.width; b.height = c.height;
  const g = b.getContext('2d');
  g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, b.width, b.height);
  BLANCO_CACHE.set(clave, b);
  return b;
}

// un rectángulo de píxeles enteros
function caja(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
// caja con contorno de tinta (ventanas y botones)
function cajaMarco(ctx, x, y, w, h, fondo, borde = PALETA.K) { caja(ctx, x, y, w, h, borde); caja(ctx, x + 1, y + 1, w - 2, h - 2, fondo); }
// número «al azar» de 0 a 1, siempre el mismo para la misma semilla (para que el suelo no cambie)
function hash(n) {
  n = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13;
  n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}
const hash2 = (x, y, s = 0) => hash(Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177));
// (rand, pick, clamp, lerp y dist vienen de core/js/sistema/utiles.js)

;
// Fans of Shelter · EL MAPA: el claro del refugio y su bosque, en vertical para el móvil, escrito a mano casilla a casilla (CAS píxeles cada
// una). Qué hay en cada casilla, por dónde se pasa, picar y talar, el bloque que se empuja, el interruptor que abre la puerta del claro
// secreto y su cofre. Pintarlo (suelo con Wang tiles y las cosas encima) está en js/suelo.js.
'use strict';

const CAS = 32;   // tamaño de una casilla en píxeles (las losas de suelo de img/wang_*.png miden esto)
// # bosque de pinos (sólido) · . hierba · _ tierra del claro · ~ agua (sólida) · T árbol · R roca · I mena de hierro
// B bloque · S interruptor · D puerta del claro secreto · C cofre · M mesa de trabajo · H hoguera · X el refugio (x: sus lados, sólidos)
// P donde empieza CrazyBunny
const MAPA_TXT = [
  '###############',
  '#..T..R..#..C.#',
  '#.~~~....#....#',
  '#~~~~~.T.#.I..#',
  '#.~~~....###D##',
  '#..I...T......#',
  '#.T.....S...B.#',
  '#.....R.......#',
  '#..T.........T#',
  '#....______...#',
  '#...________..#',
  '#..__xXx_M___.#',
  '#..__________.#',
  '#..___H__P___.#',
  '#...________..#',
  '#.T..______.R.#',
  '#.......T.....#',
  '#..R.......I..#',
  '#.T...T.......#',
  '#......R...T..#',
  '#..I.......~~.#',
  '#...T....~~~~.#',
  '#.R.....T.~~..#',
  '#....T.....R..#',
  '#.T......I....#',
  '###############',
];

// MAPA.t[j][i]: la letra de la casilla ahora mismo (cambia al talar, picar, empujar o abrir)
const MAPA = { w: 0, h: 0, t: [], golpes: {}, puertaAbierta: false, cofreAbierto: false, inicio: { x: 0, y: 0 }, mesa: null, hoguera: null, refugio: null, construido: [] };

function mapaNuevo() {
  MAPA.h = MAPA_TXT.length; MAPA.w = MAPA_TXT[0].length;
  MAPA.t = MAPA_TXT.map(f => f.split(''));
  MAPA.golpes = {}; MAPA.puertaAbierta = false; MAPA.cofreAbierto = false; MAPA.construido = []; MAPA.bajoBloque = '.'; MAPA.tiembla = null;
  for (let j = 0; j < MAPA.h; j++) for (let i = 0; i < MAPA.w; i++) {
    const c = MAPA.t[j][i];
    if (c === 'P') { MAPA.inicio = { x: (i + 0.5) * CAS, y: (j + 0.9) * CAS }; MAPA.t[j][i] = '_'; }
    if (c === 'M') MAPA.mesa = { i, j };
    if (c === 'X') MAPA.refugio = { i, j };
    if (c === 'H') MAPA.hoguera = { i, j };
  }
}

// el terreno del suelo de cada casilla (para las losas): 'tierra' bajo lo del claro, 'agua' en el lago, 'hierba' en el resto
const TIERRA = new Set(['_', 'M', 'H', 'X', 'x', 'P']);
const terreno = (i, j) => { const c = MAPA_TXT[j] && MAPA_TXT[j][i]; return c === '~' ? 'agua' : TIERRA.has(c) ? 'tierra' : 'hierba'; };

const casilla = (i, j) => (j < 0 || j >= MAPA.h || i < 0 || i >= MAPA.w) ? '#' : MAPA.t[j][i];
// ¿se puede andar por esta casilla? (la puerta abierta y el interruptor, sí; una trampa construida también)
function pasable(i, j) {
  const c = casilla(i, j);
  if (c === 'D') return MAPA.puertaAbierta;
  if (c !== '.' && c !== '_' && c !== 'S' && c !== 't') return false;   // t = tocón
  for (const o of MAPA.construido) if (o.tipo === 'torreta' && o.i === i && o.j === j) return false;   // las torretas estorban; las trampas no
  return true;
}
// ¿un rectángulo (en píxeles) toca alguna casilla sólida?
function choca(x, y, w, h) {
  const i0 = Math.floor(x / CAS), j0 = Math.floor(y / CAS), i1 = Math.floor((x + w - 0.01) / CAS), j1 = Math.floor((y + h - 0.01) / CAS);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!pasable(i, j)) return true;
  return false;
}
// mueve un rectángulo (x, y, w, h) con el desplazamiento (dx, dy), parando contra lo sólido eje a eje. Devuelve la posición nueva.
function mueveChocando(x, y, w, h, dx, dy) {
  if (dx && !choca(x + dx, y, w, h)) x += dx;
  if (dy && !choca(x, y + dy, w, h)) y += dy;
  return [x, y];
}

// LOS RECURSOS: golpes que aguanta cada cosa y qué suelta
const RECURSO = {
  T: { golpes: 3, da: { madera: 2 }, queda: 't' },
  R: { golpes: 3, da: { piedra: 2 }, queda: '.' },
  I: { golpes: 4, da: { hierro: 2, piedra: 1 }, queda: '.' },
};
// un golpe a la casilla (i, j). Devuelve lo que suelta ({ madera: 2 }) cuando cae, o null si todavía aguanta / no es un recurso
function golpea(i, j) {
  const c = casilla(i, j), r = RECURSO[c]; if (!r) return null;
  const k = i + ',' + j;
  MAPA.golpes[k] = (MAPA.golpes[k] || 0) + 1;
  if (MAPA.golpes[k] < r.golpes) return null;
  delete MAPA.golpes[k]; MAPA.t[j][i] = r.queda;
  return r.da;
}
// empuja el bloque de (i, j) hacia (di, dj). Devuelve true si se ha movido
function empuja(i, j, di, dj) {
  if (casilla(i, j) !== 'B') return false;
  if (MAPA.bajoBloque === 'S') return false;   // ya está sobre el interruptor: se queda ahí, como en Zelda
  const i2 = i + di, j2 = j + dj, c = casilla(i2, j2);
  if (c !== '.' && c !== '_' && c !== 'S' && c !== 't') return false;
  if (MAPA.construido.some(o => o.i === i2 && o.j === j2)) return false;
  MAPA.t[j][i] = MAPA.bajoBloque || '.'; MAPA.bajoBloque = c; MAPA.t[j2][i2] = 'B';
  if (c === 'S' && !MAPA.puertaAbierta) { MAPA.puertaAbierta = true; MAPA.interruptorPisado = true; return 'puerta'; }
  return true;
}
// al amanecer vuelve parte del bosque: cada tocón y cada hueco de roca tiene una probabilidad de regresar
function rebrota(prob) {
  for (let j = 1; j < MAPA.h - 1; j++) for (let i = 1; i < MAPA.w - 1; i++) {
    const c = MAPA.t[j][i], k = i + ',' + j;
    if (Math.random() > prob) continue;
    if (c === 't') MAPA.t[j][i] = 'T';
    else if (c === '.' && MAPA_TXT[j][i] === 'R' && Math.random() < 0.5) MAPA.t[j][i] = 'R';
    else if (c === '.' && MAPA_TXT[j][i] === 'I') MAPA.t[j][i] = 'I';
    delete MAPA.golpes[k];
  }
}
// casillas de hierba libres a cierta distancia del refugio (para que salgan los enemigos)
function casillaLibreLejos(px, py, minDist) {
  for (let n = 0; n < 60; n++) {
    const i = 1 + Math.floor(Math.random() * (MAPA.w - 2)), j = 1 + Math.floor(Math.random() * (MAPA.h - 2));
    if (!pasable(i, j)) continue;
    const x = (i + 0.5) * CAS, y = (j + 0.5) * CAS;
    if (Math.hypot(x - px, y - py) >= minDist) return [x, y];
  }
  return [CAS * 2, CAS * 2];
}

;
// Fans of Shelter · EL SUELO Y LO QUE HAY ENCIMA. El suelo son WANG TILES (img/wang_hierba, wang_tierra, wang_agua: 16 losas cada una cuyos
// bordes casan, y wang_mascaras: 16 máscaras de transición por esquinas; herramientas/comfyui/shelter_wang.py). La hierba va de base;
// la tierra del claro y el agua del lago se pintan encima con la máscara de sus esquinas y un filo oscuro, así el borde es irregular y sin
// escalón de casillas. Cada casilla elige su losa por los colores de sus bordes (un número fijo por borde), así nunca se ve un patrón.
// Lo que tiene altura (árboles, pinos, rocas, mesa, refugio…) son sprites de img/ que se ordenan por los pies con los personajes.
'use strict';

const LOSA_CACHE = new Map();
// el color (0 o 1) de cada borde: horizontal (h) entre (i, j-1) y (i, j); vertical (v) entre (i-1, j) y (i, j). Siempre el mismo
const colorBorde = (i, j, tipo) => (hash2(i, j, tipo === 'h' ? 41 : 43) < 0.5 ? 0 : 1);
const indiceBordes = (i, j) => colorBorde(i, j, 'h') + colorBorde(i + 1, j, 'v') * 2 + colorBorde(i, j + 1, 'h') * 4 + colorBorde(i, j, 'v') * 8;

// la losa k (0..15) de una hoja de 4 × 4
function trozo(im, k, x, y, ctx) { ctx.drawImage(im, (k % 4) * CAS, (k >> 2) * CAS, CAS, CAS, x, y, CAS, CAS); }

// ¿la esquina de arriba a la izquierda de la casilla (i, j) es de este terreno? Lo es si lo son al menos 2 de las 4 casillas que la tocan
function esquina(i, j, t) { let n = 0; for (const [a, b] of [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]]) if (terreno(a, b) === t) n++; return n >= 2 ? 1 : 0; }
const indiceEsquinas = (i, j, t) => esquina(i, j, t) + esquina(i + 1, j, t) * 2 + esquina(i + 1, j + 1, t) * 4 + esquina(i, j + 1, t) * 8;

// la casilla de suelo ya compuesta (hierba + tierra + agua con sus máscaras y filos), guardada por su combinación
function losaSuelo(i, j) {
  const kb = indiceBordes(i, j), kt = indiceEsquinas(i, j, 'tierra'), ka = indiceEsquinas(i, j, 'agua');
  const clave = kb + '|' + kt + '|' + ka;
  let c = LOSA_CACHE.get(clave); if (c) return c;
  c = document.createElement('canvas'); c.width = CAS; c.height = CAS;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  trozo(IMG.wang_hierba, kb, 0, 0, g);
  capaTerreno(g, IMG.wang_tierra, kb, kt, '#5c3c20');
  capaTerreno(g, IMG.wang_agua, kb, ka, '#28467a');
  LOSA_CACHE.set(clave, c);
  return c;
}
// un terreno encima: su losa recortada por la máscara de las esquinas (canal alfa) y el filo oscuro (canal verde de la máscara)
function capaTerreno(g, hoja, kb, ke, colorFilo) {
  if (!ke) return;
  const t = document.createElement('canvas'); t.width = CAS; t.height = CAS;
  const tg = t.getContext('2d');
  trozo(hoja, kb, 0, 0, tg);
  tg.globalCompositeOperation = 'destination-in'; trozo(IMG.wang_mascaras, ke, 0, 0, tg);
  g.drawImage(t, 0, 0);
  if (ke === 15) return;
  const f = document.createElement('canvas'); f.width = CAS; f.height = CAS;
  const fg = f.getContext('2d');
  trozo(IMG.wang_mascaras, ke, 0, 0, fg);
  const d = fg.getImageData(0, 0, CAS, CAS), px = d.data, [r, gg, b] = [1, 3, 5].map(k => parseInt(colorFilo.substr(k, 2), 16));
  for (let p = 0; p < px.length; p += 4) { const a = px[p + 1]; px[p] = r; px[p + 1] = gg; px[p + 2] = b; px[p + 3] = a; }
  fg.putImageData(d, 0, 0);
  g.drawImage(f, 0, 0);
}

/* ---------- PINTAR: solo lo que cabe en la cámara ---------- */
function rangoCamara(cam, margen) {
  return [Math.max(0, Math.floor(cam.x / CAS) - margen), Math.max(0, Math.floor(cam.y / CAS) - margen),
    Math.min(MAPA.w - 1, Math.floor((cam.x + cam.w) / CAS) + margen), Math.min(MAPA.h - 1, Math.floor((cam.y + cam.h) / CAS) + margen + 2)];
}
function pintaSuelo(ctx, cam) {
  const [i0, j0, i1, j1] = rangoCamara(cam, 0);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = i * CAS - cam.x, y = j * CAS - cam.y, c = MAPA.t[j][i];
    ctx.drawImage(losaSuelo(i, j), x, y);
    if (c === 'S') pintaSpr(ctx, MAPA.puertaAbierta ? 'interruptor_1' : 'interruptor_0', x + CAS / 2, y + CAS / 2 + 2, { ancla: 'centro' });
    else if (c === 't') pintaSpr(ctx, 'tocon', x + CAS / 2, y + CAS - 4, { ancla: 'pies' });
  }
  for (const o of MAPA.construido) if (o.tipo === 'trampa') pintaSpr(ctx, 'trampa', (o.i + 0.5) * CAS - cam.x, (o.j + 1) * CAS - 4 - cam.y, { ancla: 'pies' });
}

// qué sprite lleva cada letra con altura, y cuánto se levantan sus pies del borde de abajo de la casilla
const ALTURA = {
  '#': { s: 'pino', pie: 2, sombra: 1 }, T: { s: 'arbol', pie: 3, sombra: 1 }, R: { s: 'roca', pie: 4 }, I: { s: 'mena', pie: 4 },
  B: { s: 'bloque', pie: 1 }, M: { s: 'mesa', pie: 3 }, H: { s: 'hoguera_0', pie: 4 }, D: { s: 'puerta', pie: 0 },
};
// lo que tiene altura se pinta ordenado por su pie, mezclado con los personajes: devuelve una lista de { y, pinta }
function cosasConAltura(cam) {
  const lista = [], [i0, j0, i1, j1] = rangoCamara(cam, 2);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const c = MAPA.t[j][i];
    let a = ALTURA[c];
    if (c === 'C') a = { s: MAPA.cofreAbierto ? 'cofre_1' : 'cofre_0', pie: 4 };
    if (c === 'D' && MAPA.puertaAbierta) a = null;
    if (!a) continue;
    const k = i + ',' + j, tiembla = MAPA.tiembla && MAPA.tiembla.k === k ? Math.round(Math.sin(MAPA.tiembla.t * 60)) : 0;
    const x = (i + 0.5) * CAS - cam.x + (c === '#' ? Math.round((hash2(i, j, 5) - 0.5) * 8) : 0), y = (j + 1) * CAS - a.pie - cam.y;
    lista.push({ y: (j + 1) * CAS, cx: (i + 0.5) * CAS, tapa: c === 'T' || c === '#', pinta: g => {
      if (a.sombra) { g.globalAlpha = 0.22; caja(g, x - CAS / 2 + 4, y - 3, CAS - 8, 4, PALETA.K); g.globalAlpha = 1; }
      pintaSpr(g, a.s, x + tiembla, y, { ancla: 'pies' });
    } });
  }
  if (MAPA.refugio) lista.push({ y: (MAPA.refugio.j + 1) * CAS, pinta: g => pintaRefugio(g, cam) });
  for (const o of MAPA.construido) if (o.tipo === 'torreta') lista.push({ y: (o.j + 1) * CAS, pinta: g => pintaSpr(g, 'torreta', (o.i + 0.5) * CAS - cam.x, (o.j + 1) * CAS - 4 - cam.y, { ancla: 'pies' }) });
  return lista;
}

;
// Fans of Shelter · EFECTOS: chispas de píxel, números que suben (daño y recursos), temblor de pantalla y avisos flotantes.
'use strict';

const FX = { part: [], nums: [], temblor: 0, avisos: [] };

function chispas(x, y, color, n = 6, fuerza = 40) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = rand(fuerza * 0.4, fuerza);
    FX.part.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: rand(0.25, 0.5), color });
  }
}
// un número (o texto corto) que sube desde (x, y)
function numero(x, y, txt, color = PALETA.W) { FX.nums.push({ x, y, txt, color, t: 0.8 }); }
function tiembla(f = 1) { FX.temblor = Math.max(FX.temblor, f); }
// un aviso grande en medio de la pantalla («¡CAE LA NOCHE!»)
function aviso(txt, seg = 2, color = PALETA.Y) { FX.avisos.push({ txt, t: seg, color }); }

function avanzaEfectos(dt) {
  for (const p of FX.part) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.t -= dt; }
  FX.part = FX.part.filter(p => p.t > 0);
  for (const n of FX.nums) { n.y -= 18 * dt; n.t -= dt; }
  FX.nums = FX.nums.filter(n => n.t > 0);
  FX.temblor = Math.max(0, FX.temblor - dt * 4);
  for (const a of FX.avisos) a.t -= dt;
  FX.avisos = FX.avisos.filter(a => a.t > 0);
}
function pintaParticulas(ctx, cam) {
  for (const p of FX.part) caja(ctx, p.x - cam.x, p.y - cam.y, 1, 1, p.color);
}
function pintaNumeros(ctx, cam) {
  ctx.font = '8px "Press Start 2P", monospace'; ctx.textAlign = 'center';
  for (const n of FX.nums) {
    const x = Math.round(n.x - cam.x), y = Math.round(n.y - cam.y);
    ctx.fillStyle = PALETA.K; ctx.fillText(n.txt, x + 1, y + 1);
    ctx.fillStyle = n.color; ctx.fillText(n.txt, x, y);
  }
}

;
// Fans of Shelter · ENTRADA: sin botones. El dedo: posarlo y arrastrar es la palanca (anda hacia donde arrastras); un toque corto sin arrastrar
// es ENTRADA.toquePulsa con ENTRADA.toque = dónde (de día, CrazyBunny va a ese sitio y actúa sobre lo que haya; de noche, el esquive). Las acciones de día salen solas al chocar con las cosas (js/jugador.js). Teclado: WASD o
// flechas, y espacio / E para la acción. Resume todo en ENTRADA.dir (−1 a 1 en cada eje) y ENTRADA.accionPulsa (solo el fotograma en que se aprieta).
// Cuando hay una ventana abierta (portada, crafteo, mejoras, fin), los toques van a la cola ENTRADA.toques para que la pantalla los lea.
'use strict';

const ENTRADA = {
  dir: { x: 0, y: 0 }, accion: 0, accionPulsa: 0, toquePulsa: 0, escPulsa: 0,
  teclas: {}, toques: [],
  palanca: { activa: false, id: -1, x0: 0, y0: 0, x: 0, y: 0, t: 0, movido: false },   // dónde se posó el dedo, dónde está ahora, cuándo se posó
  ventana: () => false,                                            // ¿hay una ventana abierta? (lo pone pantalla.js)
};
const TECLAS = { KeyW: 'arriba', ArrowUp: 'arriba', KeyS: 'abajo', ArrowDown: 'abajo', KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der', Space: 'accion', KeyE: 'accion', Enter: 'accion', KeyK: 'accion' };

function entradaTecla(ev, abajo) {
  if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
  if (abajo && !ev.repeat && ev.code === 'Escape') { ENTRADA.escPulsa = 1; ev.preventDefault(); return; }
  const k = TECLAS[ev.code]; if (!k) return;
  if (abajo && !ev.repeat && k === 'accion') ENTRADA.accionPulsa = 1;
  ENTRADA.teclas[k] = abajo ? 1 : 0;
  if (abajo && k === 'accion' && ENTRADA.ventana()) ENTRADA.toques.push({ tecla: 'accion' });
  if (abajo && !ev.repeat && ENTRADA.ventana() && k !== 'accion') ENTRADA.toques.push({ tecla: k });
  ev.preventDefault();
}
// cada fotograma: junta teclado y palanca
function resumeEntrada() {
  const t = ENTRADA.teclas, p = ENTRADA.palanca;
  let x = (t.der ? 1 : 0) - (t.izq ? 1 : 0), y = (t.abajo ? 1 : 0) - (t.arriba ? 1 : 0);
  if (p.activa) {
    const dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy);
    if (d > 4) { const f = Math.min(1, d / 18); x = dx / d * f; y = dy / d * f; }
  }
  const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
  ENTRADA.dir.x = x; ENTRADA.dir.y = y;
  ENTRADA.accion = t.accion ? 1 : 0;
}
function finEntrada() { ENTRADA.accionPulsa = 0; ENTRADA.toquePulsa = 0; ENTRADA.escPulsa = 0; }

function dedoBaja(id, x, y, W, H) {
  if (ENTRADA.ventana()) { ENTRADA.toques.push({ x, y }); return; }
  ENTRADA.tactil = true;
  const p = ENTRADA.palanca;
  if (!p.activa) { p.activa = true; p.id = id; p.x0 = p.x = x; p.y0 = p.y = y; p.t = performance.now(); p.movido = false; }
}
function dedoMueve(id, x, y) { const p = ENTRADA.palanca; if (p.activa && p.id === id) { p.x = x; p.y = y; if (Math.hypot(x - p.x0, y - p.y0) > 6) p.movido = true; } }
function dedoSube(id) {
  const p = ENTRADA.palanca;
  if (p.activa && p.id === id) { p.activa = false; if (!p.movido && performance.now() - p.t < 300) { ENTRADA.toquePulsa = 1; ENTRADA.toque = { x: p.x0, y: p.y0 }; } }   // toque corto sin arrastrar: dónde
}
function sueltaTodo() { ENTRADA.teclas = {}; ENTRADA.palanca.activa = false; }

function entradaArranca(cv, aPixel) {
  window.addEventListener('keydown', e => entradaTecla(e, true));
  window.addEventListener('keyup', e => entradaTecla(e, false));
  window.addEventListener('blur', sueltaTodo);
  cv.addEventListener('pointerdown', e => { audioInit(); cv.setPointerCapture(e.pointerId); const [x, y, W, H] = aPixel(e); dedoBaja(e.pointerId, x, y, W, H); e.preventDefault(); });
  cv.addEventListener('pointermove', e => { const [x, y] = aPixel(e); dedoMueve(e.pointerId, x, y); });
  cv.addEventListener('pointerup', e => dedoSube(e.pointerId));
  cv.addEventListener('pointercancel', e => dedoSube(e.pointerId));
  cv.addEventListener('contextmenu', e => e.preventDefault());
}
// pinta la palanca bajo el dedo (un anillo tenue, sin botones)
function pintaMandos(ctx, W, H) {
  const p = ENTRADA.palanca;
  if (p.activa && p.movido) {
    ctx.globalAlpha = 0.35; anillo(ctx, p.x0, p.y0, 18, PALETA.W); ctx.globalAlpha = 0.6;
    const dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy), f = Math.min(1, d / 18);
    circulo(ctx, p.x0 + (d ? dx / d * 18 * f : 0), p.y0 + (d ? dy / d * 18 * f : 0), 5, PALETA.W); ctx.globalAlpha = 1;
  }
}
function circulo(ctx, cx, cy, r, color) {
  ctx.fillStyle = color; cx = Math.round(cx); cy = Math.round(cy);
  for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))); ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1); }
}
function anillo(ctx, cx, cy, r, color) {
  ctx.fillStyle = color; cx = Math.round(cx); cy = Math.round(cy);
  for (let a = 0; a < 64; a++) ctx.fillRect(Math.round(cx + Math.cos(a / 64 * 6.283) * r), Math.round(cy + Math.sin(a / 64 * 6.283) * r), 1, 1);
}

;
// Fans of Shelter · CRAFTEO: el inventario de recursos (madera, piedra, hierro, cristal) y las recetas de la mesa de trabajo:
// mejorar la zanahoria, evolucionarla a fuego, orbes mágicos, trampas y torretas para la noche, y la sopa que cura.
// La ventana de la mesa se pinta en js/pantalla-2.js; aquí están los datos y qué pasa al craftear.
'use strict';

const RECURSOS = ['madera', 'piedra', 'hierro', 'cristal'];
const NOMBRE_RECURSO = { madera: 'Madera', piedra: 'Piedra', hierro: 'Hierro', cristal: 'Cristal' };

// las recetas que enseña la mesa ahora: la del refugio primero, y solo las que tienen plano (js/refugio.js)
function recetasAbiertas() {
  const sig = refugioSiguiente();
  const r = sig ? [{ id: 'refugio', nombre: 'Refugio: ' + sig.nombre, nombreTr: () => tr('Refugio: {n}', { n: tr(sig.nombre) }), que: sig.que, cuesta: sig.cuesta, max: () => 1, nivel: () => 0, hace: () => construyeRefugio() }] : [];
  return r.concat(RECETAS.filter(x => planoAbierto(x.id)));
}
const RECETAS = [
  { id: 'reforzar', nombre: 'Zanahoria reforzada', que: 'Más daño y más grande', cuesta: { madera: 2, piedra: 2 }, max: () => 5, nivel: () => J.arma.nivel,
    hace: () => { J.arma.nivel++; } },
  { id: 'fuego', nombre: 'Zanahoria de fuego', que: 'Dispara bolas de fuego', cuesta: { hierro: 2, madera: 1 }, max: () => 3, nivel: () => J.arma.fuego,
    hace: () => { J.arma.fuego++; } },
  { id: 'orbe', nombre: 'Orbe mágico', que: 'Un orbe que gira contigo', cuesta: { cristal: 1, hierro: 1 }, max: () => 4, nivel: () => J.arma.orbes,
    hace: () => { J.arma.orbes++; } },
  { id: 'trampa', nombre: 'Trampa de pinchos', que: 'Se pone delante de ti', cuesta: { madera: 3 }, max: () => 8, nivel: () => cuentaConstruido('trampa'),
    hace: () => construye('trampa') },
  { id: 'torreta', nombre: 'Torreta', que: 'Dispara sola de noche', cuesta: { piedra: 3, hierro: 1 }, max: () => 4, nivel: () => cuentaConstruido('torreta'),
    hace: () => construye('torreta') },
  { id: 'sopa', nombre: 'Sopa de zanahoria', que: 'Cura 2 corazones', cuesta: { madera: 1, piedra: 1 }, max: () => 99, nivel: () => 0,
    hace: () => { J.vida = Math.min(J.vidaMax, J.vida + 2); } },
];
const cuentaConstruido = tipo => MAPA.construido.filter(o => o.tipo === tipo).length;

function tieneRecursos(cuesta) { return RECURSOS.every(r => (J.inv[r] || 0) >= (cuesta[r] || 0)); }
// casilla delante de CrazyBunny para construir: tiene que ser hierba o tierra libre
function casillaDelante() {
  const i = Math.floor(J.x / CAS) + J.mira.x, j = Math.floor((J.y - 5) / CAS) + J.mira.y;
  return { i, j, c: casilla(i, j) };
}
function construye(tipo) {
  // primero delante; si no cabe, la casilla libre más cercana alrededor del jugador
  const candidatos = [casillaDelante()];
  const ci = Math.floor(J.x / CAS), cj = Math.floor((J.y - 5) / CAS);
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) candidatos.push({ i: ci + di, j: cj + dj, c: casilla(ci + di, cj + dj) });
  for (const k of candidatos) {
    if ((k.c !== '.' && k.c !== '_' && k.c !== 't') || MAPA.construido.some(o => o.i === k.i && o.j === k.j)) continue;
    if (k.i === ci && k.j === cj && tipo === 'torreta') continue;   // la torreta no se pone encima del conejo
    MAPA.construido.push({ tipo, i: k.i, j: k.j, t: 0, vida: tipo === 'trampa' ? 3 : 6 });
    if (tipo === 'torreta') MAPA.t[k.j][k.i] = MAPA.t[k.j][k.i] === '_' ? '_' : '.';
    chispas((k.i + 0.5) * CAS, (k.j + 0.5) * CAS, PALETA.t, 8);
    return true;
  }
  toast(tr('No hay sitio aquí'));
  return false;
}
// intenta craftear la receta n. Devuelve true si se ha hecho
function craftea(n) {
  const r = recetasAbiertas()[n];
  if (r.id === 'refugio') return construyeRefugio();
  if (r.nivel() >= r.max()) { toast(tr('Ya está al máximo')); return false; }
  if (!tieneRecursos(r.cuesta)) { toast(tr('Te faltan recursos')); SONIDO.no(); return false; }
  const copia = Object.assign({}, J.inv);
  for (const k in r.cuesta) J.inv[k] -= r.cuesta[k];
  if (r.hace() === false) { J.inv = copia; return false; }
  SONIDO.craftea(); numero(J.x, J.y - 24, tr(r.nombre), PALETA.Y);
  return true;
}

;
// Fans of Shelter · EL REFUGIO: la madriguera de CrazyBunny se construye con lo que picas y talas de día, y lo construido se queda
// para siempre (SAVE.refugio), aunque te pillen de noche. Cinco niveles: tienda, cabaña, casa de piedra, casa con empalizada y fortín.
// Cada nivel da algo permanente (corazones, planos de la mesa, despensa de salida, una zanahoria más, daño) y cambia el edificio del claro.
'use strict';

const REFUGIO = [
  null,
  { nombre: 'Tienda', que: 'Donde empieza todo', cuesta: {} },
  { nombre: 'Cabaña de madera', que: '+1 corazón y el plano de la zanahoria de fuego', cuesta: { madera: 10, piedra: 4 } },
  { nombre: 'Casa de piedra', que: 'Despensa (empiezas con recursos) y el plano del orbe', cuesta: { madera: 16, piedra: 10, hierro: 4 } },
  { nombre: 'Casa con empalizada', que: '+1 corazón y una zanahoria más de salida', cuesta: { madera: 20, piedra: 14, hierro: 8, cristal: 2 } },
  { nombre: 'Fortín', que: '¡Refugio terminado! +1 daño para siempre', cuesta: { madera: 24, piedra: 20, hierro: 12, cristal: 6 } },
];
const nivelRefugio = () => SAVE.refugio || 1;
const refugioSiguiente = () => REFUGIO[nivelRefugio() + 1] || null;
// ¿la mesa enseña esta receta? (los planos se ganan construyendo)
function planoAbierto(id) {
  if (id === 'fuego') return nivelRefugio() >= 2;
  if (id === 'orbe') return nivelRefugio() >= 3;
  return true;
}
// lo que el refugio da al empezar una partida
function aplicaRefugio() {
  const n = nivelRefugio();
  J.vidaMax = 5 + (n >= 2 ? 1 : 0) + (n >= 4 ? 1 : 0); J.vida = J.vidaMax;
  if (n >= 3) { J.inv.madera += 4; J.inv.piedra += 2; }
  if (n >= 4) J.arma.zanahorias++;
  if (n >= 5) J.arma.dano++;
}
// construir el siguiente nivel (desde la mesa). Devuelve true si se ha hecho
function construyeRefugio() {
  const sig = refugioSiguiente();
  if (!sig) { toast(tr('El refugio ya está terminado')); return false; }
  if (!tieneRecursos(sig.cuesta)) { toast(tr('Te faltan recursos')); SONIDO.no(); return false; }
  for (const k in sig.cuesta) J.inv[k] -= sig.cuesta[k];
  SAVE.refugio = nivelRefugio() + 1; guarda();
  const n = SAVE.refugio;
  if (n === 2 || n === 4) { J.vidaMax++; J.vida = Math.min(J.vidaMax, J.vida + 1); }
  if (n === 4) J.arma.zanahorias++;
  if (n === 5) J.arma.dano++;
  SONIDO.cofre(); tiembla(1);
  if (MAPA.refugio) chispas((MAPA.refugio.i + 0.5) * CAS, (MAPA.refugio.j + 0.5) * CAS, PALETA.Y, 24, 60);
  aviso(n === 5 ? tr('¡Refugio terminado!') : tr('¡Refugio: {n}!', { n: tr(sig.nombre) }), 3, PALETA.Y);
  return true;
}
// el edificio del refugio (img/refugio_<nivel>.png, de la tienda al fortín), con los pies en la casilla de MAPA.refugio
function pintaRefugio(ctx, cam) {
  const n = nivelRefugio(); if (!MAPA.refugio) return;
  pintaSpr(ctx, 'refugio_' + n, (MAPA.refugio.i + 0.5) * CAS - cam.x, (MAPA.refugio.j + 1) * CAS - cam.y, { ancla: 'pies' });
}

;
// Fans of Shelter · ARMAS DE LA NOCHE: todo ataca solo, como en Vampire Survivors. Las zanahorias giran alrededor de CrazyBunny,
// la zanahoria de fuego lanza bolas al enemigo más cercano, los orbes giran al revés y más lejos, las trampas pinchan a quien las pisa
// y las torretas disparan piedras. Aquí también los proyectiles y quién hace daño a quién.
'use strict';

const PROY = [];          // bolas de fuego y piedras: { x, y, vx, vy, t, dano, tipo }
const ARMAS = { ang: 0, tFuego: 0 };

const danoZanahoria = () => 1 + J.arma.nivel + J.arma.dano;
const radioZanahoria = () => 32 + J.arma.nivel * 4;

function avanzaArmas(dt) {
  ARMAS.ang += dt * (2.6 + J.arma.giro * 0.6);
  // las zanahorias que giran
  const n = J.arma.zanahorias, r = radioZanahoria(), dz = danoZanahoria();
  for (let k = 0; k < n; k++) {
    const a = ARMAS.ang + k * Math.PI * 2 / n, zx = J.x + Math.cos(a) * r, zy = J.y - 18 + Math.sin(a) * r * 0.75;
    golpeaEnemigosCerca(zx, zy, 17, dz, 'zana', 0.35);
  }
  // los orbes, al revés
  for (let k = 0; k < J.arma.orbes; k++) {
    const a = -ARMAS.ang * 1.4 + k * Math.PI * 2 / J.arma.orbes, ox = J.x + Math.cos(a) * 60, oy = J.y - 18 + Math.sin(a) * 60 * 0.75;
    golpeaEnemigosCerca(ox, oy, 12, 1 + Math.floor(J.arma.dano / 2), 'orbe', 0.3);
  }
  // la zanahoria de fuego: una bola cada cierto tiempo al enemigo más cercano
  if (J.arma.fuego > 0) {
    ARMAS.tFuego -= dt;
    if (ARMAS.tFuego <= 0) {
      const e = enemigoMasCerca(J.x, J.y, 280);
      if (e) { dispara(J.x, J.y - 20, e.x, e.y - 14, 190, 2 + J.arma.fuego + J.arma.dano, 'fuego'); ARMAS.tFuego = 1.3 / (J.arma.fuego * 0.6 + 0.4) / J.arma.cadencia; SONIDO.fuego(); }
      else ARMAS.tFuego = 0.2;
    }
  }
  // las torretas y las trampas
  for (const o of MAPA.construido) {
    o.t -= dt;
    const cx = (o.i + 0.5) * CAS, cy = (o.j + 0.5) * CAS;
    if (o.tipo === 'torreta' && o.t <= 0) {
      const e = enemigoMasCerca(cx, cy, 180);
      if (e) { dispara(cx, cy - 14, e.x, e.y - 14, 220, 1, 'piedra'); o.t = 1.1; SONIDO.torreta(); } else o.t = 0.3;
    }
    if (o.tipo === 'trampa' && o.t <= 0) {
      let pinchado = false;
      for (const e of ENEMIGOS) if (!e.vuela && Math.abs(e.x - cx) < 17 && Math.abs(e.y - 4 - cy) < 17) { hiereEnemigo(e, 2, 0, 0); pinchado = true; }
      if (pinchado) { o.t = 0.6; o.vida--; chispas(cx, cy, PALETA.t, 3, 20); }
    }
  }
  MAPA.construido = MAPA.construido.filter(o => o.vida > 0);
  // los proyectiles
  for (const p of PROY) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt;
    if (p.tipo === 'fuego' && Math.random() < 0.5) FX.part.push({ x: p.x, y: p.y, vx: rand(-10, 10), vy: rand(-20, -5), t: 0.25, color: Math.random() < 0.5 ? PALETA.F : PALETA.f });
    const e = enemigoMasCerca(p.x, p.y, 16);
    if (e) { hiereEnemigo(e, p.dano, p.vx, p.vy); if (p.tipo === 'fuego') { chispas(p.x, p.y, PALETA.F, 6, 40); for (const e2 of ENEMIGOS) if (e2 !== e && Math.hypot(e2.x - p.x, e2.y - p.y) < 28) hiereEnemigo(e2, Math.ceil(p.dano / 2), 0, 0); } p.t = 0; }
    else if (p.tipo === 'piedra' && choca(p.x - 1, p.y - 1, 2, 2)) p.t = 0;
  }
  for (let k = PROY.length - 1; k >= 0; k--) if (PROY[k].t <= 0) PROY.splice(k, 1);
}
function dispara(x, y, ax, ay, vel, dano, tipo) {
  const dx = ax - x, dy = ay - y, d = Math.hypot(dx, dy) || 1;
  PROY.push({ x, y, vx: dx / d * vel, vy: dy / d * vel, t: 1.6, dano, tipo });
}
// daña a todos los enemigos a menos de r de (x, y). cd: cada enemigo solo recibe un golpe de esa arma cada cd segundos
function golpeaEnemigosCerca(x, y, r, dano, arma, cd) {
  for (const e of ENEMIGOS) {
    if (Math.abs(e.x - x) > r + e.r || Math.abs(e.y - 9 - y) > r + e.r) continue;
    if ((e.cd[arma] || 0) > 0) continue;
    e.cd[arma] = cd;
    hiereEnemigo(e, dano, e.x - J.x, e.y - J.y);
  }
}

function pintaArmas(ctx, cam) {
  if (NOCHE.fase !== 'noche') return;
  const n = J.arma.zanahorias, r = radioZanahoria(), s = J.arma.fuego ? 'zanahoria_fuego' : 'zanahoria';
  for (let k = 0; k < n; k++) {
    const a = ARMAS.ang + k * Math.PI * 2 / n, zx = J.x + Math.cos(a) * r - cam.x, zy = J.y - 18 + Math.sin(a) * r * 0.75 - cam.y;
    ctx.save(); ctx.translate(Math.round(zx), Math.round(zy)); ctx.rotate(a + Math.PI / 2);
    const esc = 1 + J.arma.nivel * 0.12; ctx.scale(esc, esc);
    const z = spr(s); ctx.drawImage(z, -Math.round(z.width / 2), -Math.round(z.height / 2));
    ctx.restore();
  }
  for (let k = 0; k < J.arma.orbes; k++) {
    const a = -ARMAS.ang * 1.4 + k * Math.PI * 2 / J.arma.orbes;
    pintaSpr(ctx, 'orbe', J.x + Math.cos(a) * 60 - cam.x, J.y - 18 + Math.sin(a) * 60 * 0.75 - cam.y, { ancla: 'centro' });
  }
}
function pintaProyectiles(ctx, cam) {
  for (const p of PROY) {
    if (p.tipo === 'fuego') pintaSpr(ctx, 'fuego_bola', p.x - cam.x, p.y - cam.y, { ancla: 'centro' });
    else { caja(ctx, p.x - cam.x - 2, p.y - cam.y - 2, 4, 4, PALETA.K); caja(ctx, p.x - cam.x - 1, p.y - cam.y - 1, 2, 2, PALETA.t); }
  }
}

;
// Fans of Shelter · ENEMIGOS: goblins y esqueletos van a pie (chocan con el bosque), los murciélagos vuelan por encima de todo.
// Todos van a por CrazyBunny; al morir sueltan un cristal de experiencia que el conejo atrae de cerca. El jefe es un murciélago
// gigante que sale al final de cada noche.
'use strict';

const ENEMIGOS = [];   // { tipo, x, y, vida, vidaMax, vel, r, vuela, cd: {}, blanco, t, zig }
const CRISTALES = [];  // { x, y, xp }
const TIPO_ENEMIGO = {
  goblin:    { vida: 3, vel: 60, dano: 1, r: 11, vuela: false, xp: 1, spr: 'goblin_' },
  esqueleto: { vida: 6, vel: 44, dano: 1, r: 11, vuela: false, xp: 2, spr: 'esqueleto_' },
  murci:     { vida: 2, vel: 88, dano: 1, r: 11, vuela: true, xp: 1, spr: 'murci_' },
  jefe:      { vida: 70, vel: 48, dano: 2, r: 26, vuela: true, xp: 12, spr: 'jefe_' },
};

function creaEnemigo(tipo, x, y, extra = 1) {
  const d = TIPO_ENEMIGO[tipo];
  const e = { tipo, x, y, vida: Math.ceil(d.vida * extra), vidaMax: Math.ceil(d.vida * extra), vel: d.vel * (0.9 + Math.random() * 0.2), dano: d.dano, r: d.r, vuela: d.vuela, xp: d.xp, cd: {}, blanco: 0, t: Math.random() * 10, zig: Math.random() * 6.28, spr: d.spr, paso: 0 };
  ENEMIGOS.push(e);
  return e;
}
function enemigoMasCerca(x, y, max) {
  let mejor = null, md = max;
  for (const e of ENEMIGOS) { const d = Math.hypot(e.x - x, e.y - 14 - y); if (d < md) { md = d; mejor = e; } }
  return mejor;
}
function hiereEnemigo(e, n, dx, dy) {
  e.vida -= n; e.blanco = 0.08; e.t = 0;
  numero(e.x, e.y - 34, String(n), e.tipo === 'jefe' ? PALETA.Y : PALETA.W);
  chispas(e.x, e.y - 14, e.tipo === 'esqueleto' ? PALETA.w : e.tipo === 'goblin' ? PALETA.E : PALETA.M, 3, 30);
  const d = Math.hypot(dx, dy); if (d && !e.vuela) { e.x += dx / d * 4; e.y += dy / d * 4; }
  SONIDO.golpeEnemigo();
  if (e.vida <= 0) mueraEnemigo(e);
}
function mueraEnemigo(e) {
  const k = ENEMIGOS.indexOf(e); if (k < 0) return;
  ENEMIGOS.splice(k, 1); J.bajas++;
  chispas(e.x, e.y - 14, e.tipo === 'jefe' ? PALETA.Y : PALETA.Q, e.tipo === 'jefe' ? 30 : 6, 45);
  CRISTALES.push({ x: e.x + rand(-4, 4), y: e.y + rand(-4, 4), xp: e.xp });
  if (e.tipo === 'jefe') { NOCHE.jefeVencido = true; J.inv.cristal += 2; aviso(tr('¡Jefe derrotado!'), 2.5, PALETA.Y); tiembla(1.5); SONIDO.jefeMuere(); }
  else SONIDO.muere();
}

function avanzaEnemigos(dt) {
  const px = J.x, py = J.y - 8;
  for (const e of ENEMIGOS) {
    for (const k in e.cd) if (e.cd[k] > 0) e.cd[k] -= dt;
    if (e.blanco > 0) e.blanco -= dt;
    e.t += dt; e.paso += dt * 6;
    let dx = px - e.x, dy = py - (e.y - 8), d = Math.hypot(dx, dy) || 1;
    dx /= d; dy /= d;
    if (e.vuela) { e.zig += dt * 5; dx += Math.cos(e.zig) * 0.5; dy += Math.sin(e.zig * 0.7) * 0.5; }
    // no se amontonan: cada uno se separa un poco del más cercano
    for (const o of ENEMIGOS) {
      if (o === e || o.vuela !== e.vuela) continue;
      const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy);
      if (od > 0 && od < e.r + o.r + 2) { dx += ox / od * 0.6; dy += oy / od * 0.6; }
    }
    const v = e.vel * dt;
    if (e.vuela) { e.x += dx * v; e.y += dy * v; e.x = clamp(e.x, CAS, (MAPA.w - 1) * CAS); e.y = clamp(e.y, CAS, (MAPA.h - 1) * CAS); }
    else {
      const w = e.r * 2 - 6, h = 10, [nx, ny] = mueveChocando(e.x - w / 2, e.y - h, w, h, dx * v, dy * v);
      // si se queda atascado, rodea: prueba solo un eje
      if (Math.abs(nx + w / 2 - e.x) < 0.01 && Math.abs(ny + h - e.y) < 0.01) {
        const [ax, ay] = mueveChocando(e.x - w / 2, e.y - h, w, h, Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dx || 1) * v, Math.abs(dx) > Math.abs(dy) ? Math.sign(dy || 1) * v : 0);
        e.x = ax + w / 2; e.y = ay + h;
      } else { e.x = nx + w / 2; e.y = ny + h; }
    }
    // muerde a CrazyBunny
    if (Math.abs(e.x - J.x) < e.r + 8 && Math.abs(e.y - J.y) < e.r + 8) hiereJugador(e.dano, J.x - e.x, J.y - e.y);
  }
  // los cristales van hacia el conejo cuando está cerca
  const iman = 48 + J.arma.iman * 24;
  for (let k = CRISTALES.length - 1; k >= 0; k--) {
    const c = CRISTALES[k], dx = J.x - c.x, dy = J.y - 14 - c.y, d = Math.hypot(dx, dy);
    if (d < iman) { c.x += dx / d * 180 * dt; c.y += dy / d * 180 * dt; }
    if (d < 9) { CRISTALES.splice(k, 1); ganaXp(c.xp); SONIDO.cristal(); }
  }
}

function pintaEnemigo(ctx, cam, e) {
  const f = Math.floor(e.paso) % 2, x = e.x - cam.x, y = e.y - cam.y, s = e.spr + f;
  const flota = e.vuela ? Math.round(Math.sin(e.t * 6) * 4) - 14 : 0;
  ctx.globalAlpha = 0.25; caja(ctx, x - e.r + 3, y - 3, e.r * 2 - 6, 4, PALETA.K); ctx.globalAlpha = 1;
  const bote = hayImagen(s) && f === 1 && !e.vuela ? -1 : 0;
  pintaSpr(ctx, s, x, y + flota + bote, { ancla: 'pies', espejo: e.x > J.x, blanco: e.blanco > 0 });
  if (e.tipo === 'jefe') { caja(ctx, x - 28, y - 92, 56, 5, PALETA.K); caja(ctx, x - 27, y - 91, Math.round(54 * e.vida / e.vidaMax), 3, PALETA.R); }
}
function pintaCristales(ctx, cam) { for (const c of CRISTALES) pintaSpr(ctx, 'cristal', c.x - cam.x, c.y - cam.y, { ancla: 'centro' }); }

;
// Fans of Shelter · CRAZYBUNNY: moverse por el mapa chocando con lo sólido, hacia dónde mira, la acción de día (talar, picar, empujar
// el bloque, abrir el cofre, usar la mesa, dormir en la hoguera) y de noche (el esquive), la vida, la experiencia y los niveles.
'use strict';

const J = {};   // el jugador (se rellena en jugadorNuevo)
const J_ANCHO = 18, J_ALTO = 12;   // la caja de los pies, para chocar
const VEL_BASE = 112;

function jugadorNuevo() {
  Object.assign(J, {
    x: MAPA.inicio.x, y: MAPA.inicio.y, mira: { x: 0, y: 1 }, paso: 0, andando: false,
    vida: 5, vidaMax: 5, inmune: 0, golpe: 0,       // golpe: la animación de dar con la zanahoria
    inv: { madera: 0, piedra: 0, hierro: 0, cristal: 0 },
    arma: { nivel: 1, fuego: 0, orbes: 0, zanahorias: 1, giro: 1, dano: 0, iman: 0, cadencia: 1 },
    nivel: 1, xp: 0, bajas: 0, esquiva: 0, esquivaCd: 0, vel: 1, dorm: 0, autoCd: 0, empujando: 0,
    destino: null,   // { x, y, i, j, accion } a donde va solo tras un toque (accion: la casilla tocada tiene algo que hacer)
  });
}
const xpParaSubir = () => 6 + J.nivel * 4;

// un toque de día: si la casilla tocada tiene algo que hacer (árbol, roca, bloque, mesa, cofre, hoguera), va hasta ella y actúa; si es suelo, anda hasta ahí
function tocaSuelo(px, py) {
  const wx = CAM.x + px, wy = CAM.y + py, i = Math.floor(wx / CAS), j = Math.floor(wy / CAS), c = casilla(i, j);
  const accion = !!(RECURSO[c] || c === 'B' || c === 'M' || c === 'H' || (c === 'C' && !MAPA.cofreAbierto));
  if (!accion && !pasable(i, j)) return;
  J.destino = { x: accion ? (i + 0.5) * CAS : wx, y: accion ? (j + 0.5) * CAS + 8 : wy, i, j, accion, c };
  chispas(wx, wy, PALETA.W, 4, 20);
}
// hacia dónde ir solo (como si fuera la palanca): llega al punto, o se para al chocar con la casilla tocada
function dirDestino() {
  const o = J.destino; if (!o) return null;
  const dx = o.x - J.x, dy = o.y - (J.y - 4), d = Math.hypot(dx, dy);
  if (!o.accion && d < 3) { J.destino = null; return null; }
  if (o.accion) {
    const c = casilla(o.i, o.j);
    if (c !== o.c && !(o.c === 'B' && c === 'B')) { J.destino = null; return null; }   // ya cayó / se abrió: listo
    // pegado a la casilla: empuja hacia ella por el eje más largo (así la mira y choca)
    if (Math.abs(dx) < CAS * 0.9 && Math.abs(dy) < CAS * 0.9) return Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
  }
  return { x: dx / d, y: dy / d };
}

function avanzaJugador(dt) {
  let d = ENTRADA.dir;
  if (NOCHE.fase === 'dia' && ENTRADA.toquePulsa && ENTRADA.toque) tocaSuelo(ENTRADA.toque.x, ENTRADA.toque.y);
  if (Math.hypot(d.x, d.y) > 0.05) J.destino = null;   // la palanca manda
  else { const a = dirDestino(); if (a) d = a; }
  if (J.inmune > 0) J.inmune -= dt;
  if (J.golpe > 0) J.golpe -= dt;
  if (J.esquivaCd > 0) J.esquivaCd -= dt;
  // el esquive de noche: un salto rápido en la dirección que mira, sin recibir daño
  if (J.esquiva > 0) {
    J.esquiva -= dt;
    const v = 330 * dt, [nx, ny] = mueveChocando(J.x - J_ANCHO / 2, J.y - J_ALTO, J_ANCHO, J_ALTO, J.mira.x * v, J.mira.y * v);
    J.x = nx + J_ANCHO / 2; J.y = ny + J_ALTO;
    return;
  }
  const mov = Math.hypot(d.x, d.y) > 0.05 && J.golpe <= 0.15;
  J.andando = mov;
  if (J.autoCd > 0) J.autoCd -= dt;
  if (mov) {
    if (Math.abs(d.x) > Math.abs(d.y)) J.mira = { x: Math.sign(d.x), y: 0 }; else J.mira = { x: 0, y: Math.sign(d.y) };
    const v = VEL_BASE * J.vel * dt, x0 = J.x, y0 = J.y;
    const [nx, ny] = mueveChocando(J.x - J_ANCHO / 2, J.y - J_ALTO, J_ANCHO, J_ALTO, d.x * v, d.y * v);
    J.x = nx + J_ANCHO / 2; J.y = ny + J_ALTO;
    J.paso += dt * 7;
    // sin botones: al empujar contra algo que se puede talar, picar, empujar, abrir o usar, CrazyBunny actúa solo
    const parado = Math.abs(J.x - x0) + Math.abs(J.y - y0) < v * 0.4;
    if (parado && NOCHE.fase === 'dia' && J.autoCd <= 0) {
      const c = casillaMirada().c;
      if (RECURSO[c] || c === 'B' || c === 'M' || c === 'H' || (c === 'C' && !MAPA.cofreAbierto)) { J.empujando += dt; if (J.empujando > 0.12) { accionJugador(); J.autoCd = c === 'B' ? 0.35 : RECURSO[c] ? 0.42 : 1.2; J.empujando = 0; if (!RECURSO[c]) J.destino = null; } }
      else J.empujando = 0;
    } else J.empujando = 0;
  } else J.empujando = 0;
  if (ENTRADA.accionPulsa || (ENTRADA.toquePulsa && NOCHE.fase === 'noche')) accionJugador();
}

// la casilla a la que mira CrazyBunny (la de delante de sus pies)
function casillaMirada() {
  const i = Math.floor(J.x / CAS) + J.mira.x, j = Math.floor((J.y - 5) / CAS) + J.mira.y;
  return { i, j, c: casilla(i, j) };
}
function accionJugador() {
  if (NOCHE.fase === 'noche') {   // de noche: esquive
    if (J.esquivaCd > 0) return;
    J.esquiva = 0.18; J.esquivaCd = 1.2; J.inmune = Math.max(J.inmune, 0.3); SONIDO.esquiva();
    chispas(J.x, J.y, PALETA.w, 5, 30);
    return;
  }
  const m = casillaMirada(), c = m.c;
  if (RECURSO[c]) {
    J.golpe = 0.25; SONIDO.golpe(c === 'T');
    MAPA.tiembla = { k: m.i + ',' + m.j, t: 0.2 };
    chispas((m.i + 0.5) * CAS, (m.j + 0.5) * CAS, c === 'T' ? PALETA.H : PALETA.t, 4, 30);
    const da = golpea(m.i, m.j);
    if (da) { for (const k in da) { J.inv[k] += da[k]; numero((m.i + 0.5) * CAS, (m.j + 0.3) * CAS, '+' + da[k] + ' ' + tr(NOMBRE_RECURSO[k]), PALETA.Y); } SONIDO.cae(); tiembla(0.5); }
    return;
  }
  if (c === 'B') {
    const r = empuja(m.i, m.j, J.mira.x, J.mira.y);
    if (r) { SONIDO.empuja(); J.golpe = 0.2; }
    if (r === 'puerta') { SONIDO.puerta(); aviso(tr('¡Se abre la puerta!'), 2, PALETA.H); tiembla(1); }
    return;
  }
  if (c === 'M') { abreCrafteo(); return; }
  if (c === 'C' && !MAPA.cofreAbierto) {
    MAPA.cofreAbierto = true; J.inv.cristal += 3; J.inv.hierro += 2; SONIDO.cofre();
    numero((m.i + 0.5) * CAS, m.j * CAS, '+3 ' + tr('Cristal'), PALETA.Q); numero((m.i + 0.5) * CAS, m.j * CAS + 8, '+2 ' + tr('Hierro'), PALETA.Y);
    return;
  }
  if (c === 'H') { abreDormir(); return; }
}

// daño al jugador (de un enemigo o del jefe). dx, dy: de dónde viene, para el empujón
function hiereJugador(n, dx, dy) {
  if (J.inmune > 0 || J.esquiva > 0) return;
  J.vida -= n; J.inmune = 1.0; SONIDO.herido(); tiembla(0.8);
  chispas(J.x, J.y - 20, PALETA.R, 8, 70);
  const d = Math.hypot(dx, dy) || 1;
  const [nx, ny] = mueveChocando(J.x - J_ANCHO / 2, J.y - J_ALTO, J_ANCHO, J_ALTO, dx / d * 16, dy / d * 16);
  J.x = nx + J_ANCHO / 2; J.y = ny + J_ALTO;
  if (J.vida <= 0) { J.vida = 0; muereJugador(); }
}
function ganaXp(n) {
  J.xp += n;
  while (J.xp >= xpParaSubir()) { J.xp -= xpParaSubir(); J.nivel++; abreMejoras(); }
}

function pintaJugador(ctx, cam, silueta) {
  const parpadea = J.inmune > 0 && Math.floor(J.inmune * 20) % 2 === 0;
  if (parpadea) return;
  const f = J.andando ? Math.floor(J.paso) % 2 : 0;
  let s, espejo = false;
  if (J.mira.y > 0) s = 'bunny_abajo_' + f; else if (J.mira.y < 0) s = 'bunny_arriba_' + f; else { s = 'bunny_lado_' + f; espejo = J.mira.x < 0; }
  const x = J.x - cam.x, y = J.y - cam.y;
  // la sombra
  ctx.globalAlpha = 0.25; caja(ctx, x - 11, y - 3, 22, 4, PALETA.K); ctx.globalAlpha = 1;
  // de día lleva la zanahoria en la mano (de noche gira sola: la pinta armas.js)
  const bote = J.andando && f === 1 && !IMG[s] ? -1 : 0;   // sin fotograma propio, el paso 1 es un botecito
  pintaSpr(ctx, s, x, y + bote, { ancla: 'pies', espejo, blanco: !!silueta });
}

;
// Fans of Shelter · EL CICLO: de día (DIA_SEG segundos, o antes si duermes en la hoguera) exploras y crafteas; al caer la noche
// llega la horda (NOCHE_SEG segundos, cada noche más grande) y al final el jefe. Si aguantas, amanece: parte del bosque rebrota.
// Aquí también la partida entera (empezar, morir) y las mejoras que se eligen al subir de nivel.
'use strict';

const DIA_SEG = 80, NOCHE_SEG = 100;
const NOCHE = { fase: 'portada', t: 0, noche: 0, tSpawn: 0, jefe: false, jefeVencido: false, tFin: 0, oscuro: 0 };

function nuevaPartida() {
  mapaNuevo(); jugadorNuevo(); aplicaRefugio();
  ENEMIGOS.length = 0; CRISTALES.length = 0; PROY.length = 0; FX.part.length = 0; FX.nums.length = 0;
  Object.assign(NOCHE, { fase: 'dia', t: DIA_SEG, noche: 0, tSpawn: 0, jefe: false, jefeVencido: false, oscuro: 0 });
  SAVE.partidas++; guarda();
  aviso(tr('Día {n}', { n: 1 }), 2.5, PALETA.f);
  setTimeout(() => { if (NOCHE.fase === 'dia' && NOCHE.noche === 0) aviso(tr('Pica, tala y craftea antes de que anochezca'), 3, PALETA.W); }, 2600);
}
function empiezaNoche() {
  NOCHE.noche++; NOCHE.fase = 'noche'; NOCHE.t = NOCHE_SEG; NOCHE.tSpawn = 0; NOCHE.jefe = false; NOCHE.jefeVencido = false;
  cierraVentanas();
  aviso(tr('¡Cae la noche {n}!', { n: NOCHE.noche }), 2.5, PALETA.M);
  SONIDO.noche();
}
function amanece() {
  NOCHE.fase = 'amanecer'; NOCHE.tFin = 2.5;
  // los que quedan se van con la luz
  for (const e of ENEMIGOS) chispas(e.x, e.y - 6, PALETA.M, 4, 30);
  ENEMIGOS.length = 0; PROY.length = 0;
  J.vida = Math.min(J.vidaMax, J.vida + 1);
  if (NOCHE.noche > SAVE.record) { SAVE.record = NOCHE.noche; guarda(); }
  SONIDO.amanece();
}
function abreDormir() {
  abreVentana('dormir');
}
function muereJugador() {
  NOCHE.faseAntes = NOCHE.fase; NOCHE.fase = 'fin'; NOCHE.tFin = 0;
  if (J.bajas > SAVE.bajasRecord) SAVE.bajasRecord = J.bajas;
  guarda(); SONIDO.pierde();
  sueltaTodo();
}

function avanzaCiclo(dt) {
  if (NOCHE.fase === 'dia') {
    NOCHE.t -= dt;
    NOCHE.oscuro = Math.max(0, Math.min(1, (12 - NOCHE.t) / 12)) * 0.55;   // los últimos 12 segundos atardece
    if (NOCHE.t <= 0) empiezaNoche();
    if (MAPA.tiembla) { MAPA.tiembla.t -= dt; if (MAPA.tiembla.t <= 0) MAPA.tiembla = null; }
  } else if (NOCHE.fase === 'noche') {
    NOCHE.t -= dt; NOCHE.oscuro = Math.min(0.58, NOCHE.oscuro + dt * 0.4);
    generaHorda(dt);
    if (NOCHE.t <= 0 && (NOCHE.jefeVencido || !NOCHE.jefe)) amanece();
    else if (NOCHE.t <= 0 && !NOCHE.jefeVencido) NOCHE.t = 0;   // el jefe no deja amanecer hasta que cae
  } else if (NOCHE.fase === 'amanecer') {
    NOCHE.tFin -= dt; NOCHE.oscuro = Math.max(0, NOCHE.oscuro - dt * 0.4);
    if (NOCHE.tFin <= 0) {
      NOCHE.fase = 'dia'; NOCHE.t = DIA_SEG; rebrota(0.5);
      aviso(tr('Día {n}', { n: NOCHE.noche + 1 }), 2.5, PALETA.f);
    }
  } else if (NOCHE.fase === 'fin') NOCHE.tFin += dt;
}
// cuántos y cuáles salen según la noche y el momento
function generaHorda(dt) {
  const n = NOCHE.noche, pasado = NOCHE_SEG - NOCHE.t;
  if (!NOCHE.jefe && pasado >= NOCHE_SEG * 0.7) {
    NOCHE.jefe = true;
    const [x, y] = casillaLibreLejos(J.x, J.y, 180);
    creaEnemigo('jefe', x, y, 1 + (n - 1) * 0.6);
    aviso(tr('¡El Murciélago Gigante!'), 2.5, PALETA.R); SONIDO.jefe(); tiembla(1);
  }
  if (NOCHE.t <= 0) return;   // ya solo queda el jefe
  NOCHE.tSpawn -= dt;
  if (NOCHE.tSpawn > 0) return;
  const ritmo = Math.max(0.25, 1.0 - n * 0.1 - pasado / NOCHE_SEG * 0.45);
  NOCHE.tSpawn = ritmo;
  const tope = 35 + n * 15;
  if (ENEMIGOS.length >= tope) return;
  const grupo = 1 + Math.floor(pasado / 25) + Math.floor(n / 2);
  for (let k = 0; k < grupo; k++) {
    const r = Math.random();
    const tipo = n >= 2 && r < 0.2 + n * 0.03 ? 'murci' : (r > 0.72 - n * 0.03 && pasado > 15) ? 'esqueleto' : 'goblin';
    const [x, y] = sitioDeSalida(tipo === 'murci');
    creaEnemigo(tipo, x, y, 1 + (n - 1) * 0.25);
  }
}
// justo fuera de la pantalla, alrededor del conejo (los que vuelan pueden salir sobre cualquier cosa)
function sitioDeSalida(vuela) {
  const d = Math.hypot(PAN.W, PAN.H) / 2 + 14;
  for (let k = 0; k < 24; k++) {
    const a = Math.random() * Math.PI * 2, x = J.x + Math.cos(a) * d, y = J.y + Math.sin(a) * d;
    const i = Math.floor(x / CAS), j = Math.floor(y / CAS);
    if (i < 1 || j < 1 || i >= MAPA.w - 1 || j >= MAPA.h - 1) continue;
    if (vuela || pasable(i, j)) return [x, y];
  }
  return casillaLibreLejos(J.x, J.y, 150);
}

// LAS MEJORAS al subir de nivel: 3 al azar de estas (las que tengan sentido)
const MEJORAS = [
  { id: 'zana', nombre: '+1 zanahoria', que: 'Otra zanahoria girando', ok: () => J.arma.zanahorias < 6, hace: () => J.arma.zanahorias++ },
  { id: 'giro', nombre: 'Giro rápido', que: 'Las zanahorias giran más deprisa', ok: () => J.arma.giro < 5, hace: () => J.arma.giro++ },
  { id: 'dano', nombre: '+1 daño', que: 'Todo pega más fuerte', ok: () => true, hace: () => J.arma.dano++ },
  { id: 'vida', nombre: '+1 corazón', que: 'Y te cura uno', ok: () => J.vidaMax < 9, hace: () => { J.vidaMax++; J.vida = Math.min(J.vidaMax, J.vida + 1); } },
  { id: 'iman', nombre: 'Imán', que: 'Los cristales vienen de más lejos', ok: () => J.arma.iman < 3, hace: () => J.arma.iman++ },
  { id: 'vel', nombre: 'Patas rápidas', que: 'CrazyBunny corre más', ok: () => J.vel < 1.5, hace: () => { J.vel += 0.12; } },
  { id: 'fuego', nombre: 'Más fuego', que: 'La zanahoria de fuego dispara más', ok: () => J.arma.fuego > 0 && J.arma.cadencia < 2.5, hace: () => { J.arma.cadencia += 0.35; } },
  { id: 'orbe', nombre: '+1 orbe', que: 'Otro orbe mágico', ok: () => J.arma.orbes > 0 && J.arma.orbes < 6, hace: () => J.arma.orbes++ },
  { id: 'sopa', nombre: 'Zanahoria crujiente', que: 'Cura 2 corazones', ok: () => J.vida < J.vidaMax, hace: () => { J.vida = Math.min(J.vidaMax, J.vida + 2); } },
];
function eligeMejoras() {
  const ok = MEJORAS.filter(m => m.ok()), sal = [];
  while (sal.length < 3 && ok.length) sal.push(ok.splice(Math.floor(Math.random() * ok.length), 1)[0]);
  return sal;
}

;
// Fans of Shelter · Sonido: el altavoz, el motor de música y las canciones son los de la serie (core/js/sistema/sonido.js y
// core/js/serie/canciones.js). Aquí lo que ese motor pide a cada juego (volumen y silencio), los efectos propios (todo chip de 16 bits)
// y qué canción suena: la de espera en la portada, «animales» de día, «nomuertos» de noche, «boss» con el jefe y «lose» al caer.
'use strict';

function musicUpdate() { /* la canción la elige vigilaMusica (más abajo) */ }
const sonidoApagado = () => !SAVE.efectos && !SAVE.musica;
const volGeneral = () => 1;
const volMusica = () => SAVE.musica;
const v = x => x * SAVE.efectos;

const SONIDO = {
  golpe: madera => madera ? noise(0.07, v(0.08), 900, 'bandpass') : tone(180, 120, 0.06, 'square', v(0.06)),
  cae: () => { [520, 660, 880].forEach((f, i) => tone(f, f, 0.08, 'square', v(0.05), i * 0.06)); noise(0.12, v(0.06), 600); },
  empuja: () => { tone(120, 90, 0.18, 'sawtooth', v(0.05)); noise(0.18, v(0.05), 300); },
  puerta: () => [330, 440, 550, 660].forEach((f, i) => tone(f, f, 0.12, 'square', v(0.06), i * 0.1)),
  cofre: () => [660, 880, 1100, 1320].forEach((f, i) => tone(f, f * 1.01, 0.1, 'triangle', v(0.07), i * 0.07)),
  craftea: () => { tone(440, 660, 0.08, 'square', v(0.05)); tone(880, 1320, 0.1, 'square', v(0.05), 0.09); },
  no: () => tone(200, 150, 0.12, 'square', v(0.06)),
  boton: () => tone(700, 900, 0.05, 'triangle', v(0.06)),
  esquiva: () => noise(0.08, v(0.05), 2500, 'highpass'),
  herido: () => { tone(300, 80, 0.2, 'sawtooth', v(0.1)); noise(0.1, v(0.08), 500); },
  golpeEnemigo: () => tone(500, 300, 0.04, 'square', v(0.03)),
  muere: () => { tone(400, 100, 0.12, 'square', v(0.04)); noise(0.08, v(0.04), 1800); },
  cristal: () => tone(1400, 1900, 0.05, 'triangle', v(0.03)),
  fuego: () => noise(0.1, v(0.05), 1200, 'bandpass'),
  torreta: () => tone(900, 500, 0.04, 'square', v(0.03)),
  nivel: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.1, 'square', v(0.07), i * 0.07)),
  noche: () => { [220, 196, 174, 146].forEach((f, i) => tone(f, f * 0.98, 0.3, 'sawtooth', v(0.07), i * 0.25)); },
  amanece: () => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.14, 'triangle', v(0.06), i * 0.1)),
  jefe: () => { for (let i = 0; i < 4; i++) { tone(90, 60, 0.25, 'sawtooth', v(0.1), i * 0.3); noise(0.1, v(0.08), 300, 'lowpass', i * 0.3); } },
  jefeMuere: () => [1046, 880, 1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.14, 'square', v(0.07), i * 0.09)),
  pierde: () => { tone(220, 60, 0.6, 'sawtooth', v(0.12)); noise(0.3, v(0.1), 700); },
};

let finSonado = false;
function vigilaMusica() {
  if (!AC || !M.bus) return;
  if (NOCHE.fase === 'fin') { if (!finSonado) { finSonado = true; musicSet('lose'); } return; }
  finSonado = false;
  if (M.trk && M.trk.once) return;
  const quiero = NOCHE.fase === 'portada' ? 'menu' : NOCHE.fase === 'noche' ? (NOCHE.jefe && !NOCHE.jefeVencido ? 'boss' : 'nomuertos') : 'animales';
  if (M.name !== quiero) musicSet(quiero);
  M.tmT = 1;
}

;
// Fans of Shelter · PANTALLA (1): la cámara, la letra de píxel, pintar todo en orden (suelo, cosas y personajes por altura, armas,
// efectos, la oscuridad de la noche), el marcador (día/noche, corazones, recursos, experiencia) y la portada y la tarjeta final.
'use strict';

const CAM = { x: 0, y: 0, w: 0, h: 0 };
const PAN = { W: 0, H: 0, t: 0 };

function letra(ctx, txt, x, y, color = PALETA.W, alinea = 'left', tam = 8, borde = true) {
  ctx.font = tam + 'px "Press Start 2P", monospace'; ctx.textAlign = alinea; ctx.textBaseline = 'alphabetic';
  x = Math.round(x); y = Math.round(y);
  if (borde) { ctx.fillStyle = PALETA.K; ctx.fillText(txt, x + 1, y + 1); }
  ctx.fillStyle = color; ctx.fillText(txt, x, y);
}
// un texto que no cabe se encoge (queda algo borroso, pero se lee)
function letraCabe(ctx, txt, x, y, ancho, color, alinea = 'left', tam = 8) {
  ctx.font = tam + 'px "Press Start 2P", monospace';
  const w = ctx.measureText(txt).width;
  if (w <= ancho) { letra(ctx, txt, x, y, color, alinea, tam); return; }
  ctx.save(); const f = ancho / w; ctx.translate(Math.round(x), Math.round(y)); ctx.scale(f, 1); letra(ctx, txt, 0, 0, color, alinea, tam); ctx.restore();
}

// el reloj del día: un anillo que se va vaciando (de amarillo sol a violeta noche) con el tiempo que queda hasta la noche
function relojDia(ctx, cx, cy, r) {
  const f = clamp(NOCHE.t / DIA_SEG, 0, 1);
  ctx.beginPath(); ctx.arc(cx, cy, r + 1, 0, Math.PI * 2); ctx.fillStyle = PALETA.K; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = PALETA.m; ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); ctx.closePath();
  ctx.fillStyle = f > 0.3 ? PALETA.Y : PALETA.O; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, Math.PI * 2); ctx.fillStyle = f > 0.15 ? PALETA.Y2 : PALETA.v; ctx.fill();
}
// un panel de madera como los de la libreta de Daniel: tinta fuera, madera dentro, una línea de luz arriba
function marcoMadera(ctx, x, y, w, h) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  caja(ctx, x, y, w, h, PALETA.K); caja(ctx, x + 1, y + 1, w - 2, h - 2, PALETA.b); caja(ctx, x + 2, y + 2, w - 4, h - 4, 'rgba(40,24,10,0.92)');
  caja(ctx, x + 2, y + 2, w - 4, 1, PALETA.B);
}

function enfoca() {
  CAM.w = PAN.W; CAM.h = PAN.H;
  const tx = clamp(J.x - PAN.W / 2, 0, MAPA.w * CAS - PAN.W), ty = clamp(J.y - 18 - PAN.H / 2, 0, MAPA.h * CAS - PAN.H);
  CAM.x += (tx - CAM.x) * 0.15; CAM.y += (ty - CAM.y) * 0.15;
  if (Math.abs(tx - CAM.x) < 0.3) CAM.x = tx; if (Math.abs(ty - CAM.y) < 0.3) CAM.y = ty;
}

function pintaTodo(ctx) {
  const W = PAN.W, H = PAN.H, t = PAN.t;
  if (NOCHE.fase === 'portada') { pintaPortada(ctx, W, H); return; }
  enfoca();
  const cam = { x: Math.round(CAM.x + (FX.temblor ? rand(-2, 2) * FX.temblor : 0)), y: Math.round(CAM.y + (FX.temblor ? rand(-2, 2) * FX.temblor : 0)), w: W, h: H };
  pintaSuelo(ctx, cam, t);
  pintaCristales(ctx, cam);
  // todo lo que tiene altura, ordenado por los pies
  const lista = cosasConAltura(cam, t);
  lista.push({ y: J.y + 10, pinta: c => pintaJugador(c, cam) });   // un poco por delante: que no lo tapen los que le rodean
  for (const e of ENEMIGOS) lista.push({ y: e.vuela ? e.y + 40 : e.y, pinta: c => pintaEnemigo(c, cam, e) });
  lista.sort((a, b) => a.y - b.y);
  for (const o of lista) o.pinta(ctx);
  // detrás de un árbol: la silueta del conejo, tenue, encima de todo
  if (lista.some(o => o.tapa && o.y > J.y + 10 && Math.abs(o.cx - J.x) < 26 && o.y - J.y < 44)) { ctx.globalAlpha = 0.4; pintaJugador(ctx, cam, true); ctx.globalAlpha = 1; }
  pintaArmas(ctx, cam); pintaProyectiles(ctx, cam);
  pintaParticulas(ctx, cam);
  // la noche: un velo morado con un halo de luz alrededor del conejo y de la hoguera
  if (NOCHE.oscuro > 0) {
    const o = NOCHE.oscuro;   // de 0 (día) a 1 (noche cerrada): se multiplica por un azul, así los colores siguen vivos
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgb(' + Math.round(255 - 170 * o) + ',' + Math.round(255 - 150 * o) + ',' + Math.round(255 - 50 * o) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    halo(ctx, J.x - cam.x, J.y - 18 - cam.y, 74, o * 0.35);
    if (MAPA.hoguera) halo(ctx, (MAPA.hoguera.i + 0.5) * CAS - cam.x, (MAPA.hoguera.j + 0.4) * CAS - cam.y, 60 + Math.round(Math.sin(t * 9)) * 2, o * 0.5, true);
    for (const p of PROY) if (p.tipo === 'fuego') halo(ctx, p.x - cam.x, p.y - cam.y, 14, o * 0.4, true);
    if (J.arma.fuego) for (let k = 0; k < J.arma.zanahorias; k++) { const a = ARMAS.ang + k * Math.PI * 2 / J.arma.zanahorias, r = radioZanahoria(); halo(ctx, J.x + Math.cos(a) * r - cam.x, J.y - 18 + Math.sin(a) * r * 0.75 - cam.y, 28, o * 0.35, true); }
    for (let k = 0; k < J.arma.orbes; k++) { const a = -ARMAS.ang * 1.4 + k * Math.PI * 2 / J.arma.orbes; haloColor(ctx, J.x + Math.cos(a) * 60 - cam.x, J.y - 18 + Math.sin(a) * 60 * 0.75 - cam.y, 20, o * 0.3, [40, 120, 160]); }
    for (const b of MAPA.construido) if (b.tipo === 'torreta') haloColor(ctx, (b.i + 0.5) * CAS - cam.x, (b.j + 0.4) * CAS - cam.y, 18, o * 0.25, [120, 70, 20]);
    ctx.globalCompositeOperation = 'source-over';
  }
  pintaNumeros(ctx, cam);
  pintaMarcador(ctx, W, H);
  pintaMandos(ctx, W, H);
  pintaAvisos(ctx, W, H);
  pintaVentana(ctx, W, H);
  if (NOCHE.fase === 'fin') pintaFin(ctx, W, H);
}
// un círculo de luz en pasos (sin degradado: tres anillos)
function haloColor(ctx, x, y, r, fuerza, c) { for (let k = 0; k < 4; k++) circulo(ctx, x, y, Math.round(r * (1 - k * 0.22)), 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (fuerza * 0.45).toFixed(2) + ')'); }
function halo(ctx, x, y, r, fuerza, calido) {
  const c = calido ? [150, 90, 20] : [70, 75, 110];
  for (let k = 0; k < 4; k++) circulo(ctx, x, y, Math.round(r * (1 - k * 0.22)), 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (fuerza * 0.45).toFixed(2) + ')');
}

function pintaMarcador(ctx, W, H) {
  // franja de arriba: día/noche y el tiempo, los corazones, el nivel
  marcoMadera(ctx, 2, 2, W - 4, 14);
  const seg = Math.max(0, Math.ceil(NOCHE.t)), m = Math.floor(seg / 60), s = ('0' + seg % 60).slice(-2);
  const deNoche = NOCHE.fase === 'noche' || (NOCHE.fase === 'fin' && NOCHE.faseAntes === 'noche');
  const fase = deNoche ? tr('NOCHE {n}', { n: NOCHE.noche }) : tr('Día {n}', { n: NOCHE.noche + 1 });
  letra(ctx, fase + ' ' + m + ':' + s, 6, 12, deNoche ? PALETA.Q : PALETA.Y2, 'left', 8, false);
  for (let k = 0; k < J.vidaMax; k++) pintaSpr(ctx, k < J.vida ? 'ico_corazon' : 'ico_corazon_vacio', W - 5 - (J.vidaMax - k) * 10, 4);
  // de día: los recursos; de noche: la barra de experiencia y el nivel
  if (deNoche || NOCHE.fase === 'amanecer') {
    marcoMadera(ctx, 2, 17, W - 4, 8);
    caja(ctx, 4, 19, Math.round((W - 8) * Math.min(1, J.xp / xpParaSubir())), 4, PALETA.Q);
    letra(ctx, tr('NV {n}', { n: J.nivel }), 5, 35, PALETA.W);
    letra(ctx, tr('BAJAS {n}', { n: J.bajas }), W - 4, 35, PALETA.W, 'right');
  } else {
    let x = 5;
    const ancho = RECURSOS.reduce((a, r) => a + 12 + 8 * String(J.inv[r]).length + 5, 4);
    marcoMadera(ctx, 2, 17, Math.min(W - 4, ancho), 14);
    for (const r of RECURSOS) { pintaSpr(ctx, 'ico_' + r, x, 19); letra(ctx, String(J.inv[r]), x + 12, 28, PALETA.W, 'left', 8, false); x += 12 + 8 * String(J.inv[r]).length + 5; }
    relojDia(ctx, W - 12, 26, 8);
    if (NOCHE.fase === 'dia' && NOCHE.t < 12) letra(ctx, tr('¡Anochece!'), W / 2, 44, PALETA.v, 'center');
  }
  // de día, qué hace el botón de acción según lo que tenga delante
  if (NOCHE.fase === 'dia' && !VENTANA.tipo) {
    const c = casillaMirada().c;
    const txt = c === 'T' ? tr('Talar') : (c === 'R' || c === 'I') ? tr('Picar') : c === 'B' ? tr('Empujar') : c === 'M' ? tr('Craftear') : c === 'C' && !MAPA.cofreAbierto ? tr('Abrir') : c === 'H' ? tr('Dormir') : '';
    if (txt) { marcoMadera(ctx, W / 2 - 30, H - 16, 60, 13); letra(ctx, txt, W / 2, H - 6, PALETA.Y2, 'center', 8, false); }
  }
}
function pintaAvisos(ctx, W, H) {
  let y = H * 0.3;
  for (const a of FX.avisos) { ctx.globalAlpha = Math.min(1, a.t * 2); letraCabe(ctx, a.txt, W / 2, y, W - 8, a.color, 'center'); y += 12; }
  ctx.globalAlpha = 1;
}

/* ---------- PORTADA Y FIN ---------- */
function pintaPortada(ctx, W, H) {
  const t = PAN.t;
  // un claro del bosque de noche: el suelo del mapa (alrededor del refugio) y pinos arriba y abajo
  const oi = 1, oj = 8;
  for (let j = 0; j < Math.ceil(H / CAS) + 1; j++) for (let i = 0; i < Math.ceil(W / CAS) + 1; i++) ctx.drawImage(losaSuelo(oi + i, oj + j), i * CAS, j * CAS);
  for (let i = -1; i < Math.ceil(W / CAS) + 1; i++) { pintaSpr(ctx, 'pino', i * CAS + 16, 40 + Math.round(hash2(i, 8, 2) * 10), { ancla: 'pies' }); pintaSpr(ctx, 'pino', i * CAS + 4, H + 20 - Math.round(hash2(i, 7, 2) * 12), { ancla: 'pies' }); }
  pintaSpr(ctx, 'hoguera_0', W * 0.72, H * 0.6 + 26, { ancla: 'pies' });
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(110,120,215)'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter'; halo(ctx, W * 0.72 + 12, H * 0.6 + 10, 40 + Math.round(Math.sin(t * 9)) * 2, 0.5, true); ctx.globalCompositeOperation = 'source-over';
  // el conejo grande en medio con la zanahoria, y murciélagos rondando
  const cx = W / 2, cy = H * 0.52;
  ctx.globalAlpha = 0.3; caja(ctx, cx - 14, cy + 38, 28, 5, PALETA.K); ctx.globalAlpha = 1;
  pintaSpr(ctx, 'bunny_abajo', cx, cy + 40 + (Math.floor(t * 2) % 2 ? -1 : 0), { ancla: 'pies' });
  for (let k = 0; k < 3; k++) {
    const a = t * 1.2 + k * 2.1, x = cx + Math.cos(a) * (W * 0.4), y = cy - 30 + Math.sin(a * 1.3) * 22;
    pintaSpr(ctx, 'murci_' + (Math.floor(t * 8 + k) % 2), x, y, { ancla: 'centro', espejo: Math.sin(a) > 0 });
  }
  marcoMadera(ctx, cx - 60, H * 0.1, 120, 40);
  letra(ctx, 'FANS OF', cx, H * 0.1 + 14, PALETA.O, 'center', 8);
  letra(ctx, 'SHELTER', cx, H * 0.1 + 33, PALETA.Y, 'center', 16);
  if (Math.floor(t * 2) % 2) letra(ctx, tr('Toca para empezar'), cx, H * 0.84, PALETA.W, 'center');
  letraCabe(ctx, tr('De día: pica y craftea · De noche: aguanta'), cx, H * 0.91, W - 8, PALETA.w, 'center');
  if (SAVE.record) letra(ctx, tr('Récord: {n} noches', { n: SAVE.record }), cx, H * 0.97, PALETA.Q, 'center');
  if (nivelRefugio() > 1) letraCabe(ctx, tr('Refugio: {n}', { n: tr(REFUGIO[nivelRefugio()].nombre) }), cx, H * 0.78, W - 8, PALETA.Y, 'center');
  pintaBotonSonido(ctx, W, H);
}
function pintaBotonSonido(ctx, W, H) {
  PAN.btnMus = { x: 4, y: 4, w: 30, h: 12 }; PAN.btnFx = { x: 38, y: 4, w: 30, h: 12 };
  cajaMarco(ctx, 4, 4, 30, 12, SAVE.musica ? PALETA.g : PALETA.N); letra(ctx, tr('MUS'), 19, 13, PALETA.W, 'center', 8, false);
  cajaMarco(ctx, 38, 4, 30, 12, SAVE.efectos ? PALETA.g : PALETA.N); letra(ctx, tr('FX'), 53, 13, PALETA.W, 'center', 8, false);
}
function pintaFin(ctx, W, H) {
  const a = Math.min(1, NOCHE.tFin / 0.8);
  ctx.fillStyle = 'rgba(20,10,30,' + (a * 0.75).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H);
  if (a < 1) return;
  const cx = W / 2, y0 = H * 0.28;
  marcoMadera(ctx, cx - 70, y0 - 14, 140, 98);
  letra(ctx, tr('TE HAN PILLADO'), cx, y0, PALETA.R, 'center');
  letra(ctx, tr('Noches: {n}', { n: NOCHE.noche }), cx, y0 + 18, PALETA.W, 'center');
  letra(ctx, tr('Bajas: {n}', { n: J.bajas }), cx, y0 + 30, PALETA.W, 'center');
  letra(ctx, tr('Nivel: {n}', { n: J.nivel }), cx, y0 + 42, PALETA.W, 'center');
  letra(ctx, tr('Récord: {n} noches', { n: SAVE.record }), cx, y0 + 54, PALETA.Q, 'center');
  letraCabe(ctx, tr('El refugio se queda: {n}', { n: tr(REFUGIO[nivelRefugio()].nombre) }), cx, y0 + 64, 136, PALETA.Y, 'center');
  if (NOCHE.tFin > 1.5 && Math.floor(PAN.t * 2) % 2) letra(ctx, tr('Toca para volver'), cx, y0 + 78, PALETA.W, 'center');
}

;
// Fans of Shelter · PANTALLA (2): las ventanas que paran el juego: la mesa de trabajo (crafteo), las tres mejoras al subir de nivel,
// la pregunta de la hoguera (dormir = que llegue la noche) y los toques de la portada y de la tarjeta final.
// Se manejan con el dedo (tocar una fila) o con el teclado (arriba/abajo y acción; Escape cierra).
'use strict';

const VENTANA = { tipo: null, sel: 0, mejoras: [], cola: 0, caja: null };
ENTRADA.ventana = () => NOCHE.fase === 'portada' || NOCHE.fase === 'fin' || !!VENTANA.tipo;

function abreVentana(tipo) { VENTANA.tipo = tipo; VENTANA.sel = 0; sueltaTodo(); SONIDO.boton(); }
function cierraVentanas() { VENTANA.tipo = null; VENTANA.cola = 0; }
function abreCrafteo() { abreVentana('crafteo'); }
// al subir de nivel (puede subir varios de golpe: se encadenan)
function abreMejoras() {
  if (VENTANA.tipo === 'mejoras') { VENTANA.cola++; return; }
  VENTANA.mejoras = eligeMejoras(); abreVentana('mejoras'); SONIDO.nivel();
  aviso(tr('¡Nivel {n}!', { n: J.nivel }), 1.5, PALETA.Q);
}

// la caja de la ventana, centrada
function cajaVentana(W, H, alto) {
  const w = Math.min(W - 8, 240), x = Math.round((W - w) / 2), y = Math.round(Math.max(26, (H - alto) / 2));
  VENTANA.caja = { x, y, w, h: alto };
  return VENTANA.caja;
}
const FILA_CRAFT = 15, FILA_MEJORA = 22;

function pintaVentana(ctx, W, H) {
  const t = VENTANA.tipo; if (!t) return;
  ctx.fillStyle = 'rgba(10,5,20,0.5)'; ctx.fillRect(0, 0, W, H);
  if (t === 'crafteo') {
    const RS = recetasAbiertas(), n = RS.length, c = cajaVentana(W, H, 20 + n * FILA_CRAFT + 32);
    marcoMadera(ctx, c.x, c.y, c.w, c.h);
    letra(ctx, tr('MESA DE TRABAJO'), c.x + c.w / 2, c.y + 11, PALETA.Y, 'center');
    RS.forEach((r, k) => {
      const y = c.y + 18 + k * FILA_CRAFT, sel = k === VENTANA.sel, tope = r.nivel() >= r.max(), puede = tieneRecursos(r.cuesta) && !tope;
      if (sel) caja(ctx, c.x + 3, y, c.w - 6, FILA_CRAFT - 1, PALETA.b);
      const costes = Object.keys(r.cuesta), anchoUno = k2 => 15 + 8 * String(r.cuesta[k2]).length, anchoCoste = costes.reduce((a, k2) => a + anchoUno(k2), 0);
      letraCabe(ctx, r.nombreTr ? r.nombreTr() : tr(r.nombre), c.x + 5, y + 10, c.w - anchoCoste - 10, tope ? PALETA.s : puede ? (r.id === 'refugio' ? PALETA.Y : PALETA.W) : PALETA.t);
      let x = c.x + c.w - 4 - anchoCoste;
      for (const k2 of costes) { pintaSpr(ctx, 'ico_' + k2, x, y + 2); letra(ctx, String(r.cuesta[k2]), x + 11, y + 10, (J.inv[k2] || 0) >= r.cuesta[k2] ? PALETA.W : PALETA.R, 'left', 8, false); x += anchoUno(k2); }
    });
    const r = RS[Math.min(VENTANA.sel, RS.length - 1)], y = c.y + c.h - 18;
    const extra = r.max() < 99 ? ' ' + r.nivel() + '/' + r.max() : '';
    letraCabe(ctx, tr(r.que) + extra, c.x + c.w / 2, y, c.w - 8, PALETA.f, 'center');
    cajaMarco(ctx, c.x + c.w / 2 - 30, c.y + c.h - 13, 60, 11, PALETA.N); letra(ctx, tr('CERRAR'), c.x + c.w / 2, c.y + c.h - 5, PALETA.W, 'center', 8, false);
  } else if (t === 'mejoras') {
    const ms = VENTANA.mejoras, c = cajaVentana(W, H, 20 + ms.length * FILA_MEJORA + 4);
    marcoMadera(ctx, c.x, c.y, c.w, c.h);
    letra(ctx, tr('¡NIVEL {n}! ELIGE', { n: J.nivel }), c.x + c.w / 2, c.y + 11, PALETA.Q, 'center');
    ms.forEach((m, k) => {
      const y = c.y + 18 + k * FILA_MEJORA, sel = k === VENTANA.sel;
      cajaMarco(ctx, c.x + 3, y, c.w - 6, FILA_MEJORA - 2, sel ? PALETA.b : PALETA.N, sel ? PALETA.Y : PALETA.K);
      letraCabe(ctx, tr(m.nombre), c.x + 7, y + 9, c.w - 14, PALETA.Y);
      letraCabe(ctx, tr(m.que), c.x + 7, y + 18, c.w - 14, PALETA.w);
    });
  } else if (t === 'dormir') {
    const c = cajaVentana(W, H, 46);
    marcoMadera(ctx, c.x, c.y, c.w, c.h);
    letraCabe(ctx, tr('¿Dormir? La noche llega ya'), c.x + c.w / 2, c.y + 12, c.w - 8, PALETA.W, 'center');
    letraCabe(ctx, tr('(sin tiempo de preparar más)'), c.x + c.w / 2, c.y + 22, c.w - 8, PALETA.t, 'center');
    [tr('Sí'), tr('No')].forEach((txt, k) => {
      const x = c.x + c.w / 2 + (k ? 6 : -46), sel = k === VENTANA.sel;
      cajaMarco(ctx, x, c.y + 28, 40, 12, sel ? PALETA.b : PALETA.N, sel ? PALETA.Y : PALETA.K); letra(ctx, txt, x + 20, c.y + 37, PALETA.W, 'center', 8, false);
    });
  }
}

// qué fila de la ventana hay en (x, y), o −1
function filaEn(x, y) {
  const c = VENTANA.caja; if (!c || x < c.x || x > c.x + c.w) return -1;
  if (VENTANA.tipo === 'crafteo') { if (y > c.y + c.h - 14) return 'cerrar'; const k = Math.floor((y - c.y - 18) / FILA_CRAFT); return k >= 0 && k < recetasAbiertas().length ? k : -1; }
  if (VENTANA.tipo === 'mejoras') { const k = Math.floor((y - c.y - 18) / FILA_MEJORA); return k >= 0 && k < VENTANA.mejoras.length ? k : -1; }
  if (VENTANA.tipo === 'dormir') { if (y < c.y + 26) return -1; return x < c.x + c.w / 2 ? 0 : 1; }
  return -1;
}
function confirmaVentana() {
  const t = VENTANA.tipo;
  if (t === 'crafteo') craftea(VENTANA.sel);
  else if (t === 'mejoras') {
    VENTANA.mejoras[VENTANA.sel].hace(); SONIDO.craftea();
    if (VENTANA.cola > 0) { VENTANA.cola--; VENTANA.mejoras = eligeMejoras(); VENTANA.sel = 0; } else cierraVentanas();
  } else if (t === 'dormir') { if (VENTANA.sel === 0) { cierraVentanas(); empiezaNoche(); } else cierraVentanas(); }
}
// cada fotograma: los toques y teclas que han llegado a la ventana (o a la portada / el final)
function procesaToques(W, H) {
  for (const q of ENTRADA.toques) {
    if (NOCHE.fase === 'portada') {
      if (q.x !== undefined && dentroDe(q, PAN.btnMus)) { SAVE.musica = SAVE.musica ? 0 : 1; guarda(); applyVolume && applyVolume(); SONIDO.boton(); continue; }
      if (q.x !== undefined && dentroDe(q, PAN.btnFx)) { SAVE.efectos = SAVE.efectos ? 0 : 1; guarda(); SONIDO.boton(); continue; }
      if (q.x !== undefined || q.tecla === 'accion') { ENTRADA.tactil = q.x !== undefined; nuevaPartida(); }
      continue;
    }
    if (NOCHE.fase === 'fin') { if (NOCHE.tFin > 1.5 && (q.x !== undefined || q.tecla === 'accion')) { NOCHE.fase = 'portada'; cierraVentanas(); } continue; }
    if (!VENTANA.tipo) continue;
    const n = VENTANA.tipo === 'crafteo' ? recetasAbiertas().length : VENTANA.tipo === 'mejoras' ? VENTANA.mejoras.length : 2;
    if (q.tecla) {
      if (q.tecla === 'arriba' || (q.tecla === 'izq' && VENTANA.tipo === 'dormir')) { VENTANA.sel = (VENTANA.sel + n - 1) % n; SONIDO.boton(); }
      else if (q.tecla === 'abajo' || (q.tecla === 'der' && VENTANA.tipo === 'dormir')) { VENTANA.sel = (VENTANA.sel + 1) % n; SONIDO.boton(); }
      else if (q.tecla === 'accion') confirmaVentana();
      continue;
    }
    const f = filaEn(q.x, q.y);
    if (f === 'cerrar') { cierraVentanas(); SONIDO.boton(); }
    else if (f >= 0) { if (VENTANA.sel === f || VENTANA.tipo === 'mejoras' || VENTANA.tipo === 'dormir') { VENTANA.sel = f; confirmaVentana(); } else { VENTANA.sel = f; SONIDO.boton(); } }
    else if (VENTANA.tipo === 'crafteo' && VENTANA.caja && (q.y < VENTANA.caja.y || q.y > VENTANA.caja.y + VENTANA.caja.h)) { cierraVentanas(); SONIDO.boton(); }
  }
  ENTRADA.toques.length = 0;
  if (ENTRADA.escPulsa && (VENTANA.tipo === 'crafteo' || VENTANA.tipo === 'dormir')) cierraVentanas();
}
const dentroDe = (q, b) => b && q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;

;
// Fans of Shelter · Arranque y bucle: el canvas va a una escala entera (cada píxel del juego son k píxeles de la pantalla) para que el
// píxel art quede nítido, con el lado corto de unas 11 casillas. Cada fotograma: entrada, juego (si no hay ventana), efectos y pintar.
'use strict';

const CV = document.getElementById('juego');
const G = CV.getContext('2d');
let K_ESCALA = 3, K_BASE = 3, PW = 0, PH = 0;   // K_ESCALA: escala actual (de noche baja un escalón: zoom out); K_BASE: la de día

function ajusta() {
  const dpr = Math.min(3, window.devicePixelRatio || 1), r = document.getElementById('caja').getBoundingClientRect();
  const pw = Math.floor(r.width * dpr), ph = Math.floor(r.height * dpr);
  PW = pw; PH = ph;
  K_BASE = Math.max(1, Math.floor(Math.min(pw, ph) / 260));   // unas 8 casillas de ancho en el móvil
  K_ESCALA = K_BASE;
  CV.width = pw; CV.height = ph;
  CV.style.width = (pw / dpr) + 'px'; CV.style.height = (ph / dpr) + 'px';
  aplicaEscala();
}
// la escala que toca ahora: de noche un escalón menos (si hay sitio), para ver venir la horda
const escalaObjetivo = () => (NOCHE.fase === 'noche' && K_BASE >= 3 ? K_BASE - 1 : K_BASE);
function aplicaEscala() {
  PAN.W = Math.floor(PW / K_ESCALA); PAN.H = Math.floor(PH / K_ESCALA);
}
function avanzaZoom(dt) {
  const obj = escalaObjetivo();
  if (Math.abs(K_ESCALA - obj) < 0.01) { if (K_ESCALA !== obj) { K_ESCALA = obj; aplicaEscala(); } return; }
  K_ESCALA += (obj - K_ESCALA) * Math.min(1, dt * 3);   // transición suave (unos píxeles no enteros durante medio segundo)
  if (Math.abs(K_ESCALA - obj) < 0.02) K_ESCALA = obj;
  aplicaEscala();
}

let ultimo = performance.now();
function fotograma(ahora) {
  const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000)); ultimo = ahora;
  PAN.t += dt;
  avanzaZoom(dt);
  resumeEntrada();
  procesaToques(PAN.W, PAN.H);
  const jugando = NOCHE.fase === 'dia' || NOCHE.fase === 'noche' || NOCHE.fase === 'amanecer';
  if (jugando && !VENTANA.tipo) {
    avanzaJugador(dt);
    avanzaCiclo(dt);
    if (NOCHE.fase === 'noche') { avanzaArmas(dt); avanzaEnemigos(dt); }
    avanzaEfectos(dt);
  } else if (NOCHE.fase === 'fin') avanzaCiclo(dt);
  if (!jugando) FX.avisos.length = 0;
  vigilaMusica();
  G.setTransform(K_ESCALA, 0, 0, K_ESCALA, 0, 0);
  G.fillStyle = '#0b1020'; G.fillRect(0, 0, PAN.W + 2, PAN.H + 2);
  G.imageSmoothingEnabled = false;
  pintaTodo(G);
  finEntrada();
  requestAnimationFrame(fotograma);
}

async function arranca() {
  cargaGuarda();
  ajusta();
  await cargaImagenes();
  try { await Promise.race([document.fonts.load('8px "Press Start 2P"'), new Promise(r => setTimeout(r, 2000))]); } catch (e) { /* sin letra propia */ }
  document.getElementById('carga').hidden = true;
  const aPixel = e => { const r = CV.getBoundingClientRect(); return [(e.clientX - r.left) * PAN.W / r.width, (e.clientY - r.top) * PAN.H / r.height, PAN.W, PAN.H]; };
  entradaArranca(CV, aPixel);
  window.addEventListener('resize', ajusta);
  requestAnimationFrame(fotograma);
}
arranca();
