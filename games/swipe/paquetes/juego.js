// Fans Of · paquete games/swipe/paquetes/juego.js (construir, ADR 276): 14 archivos; la tabla de líneas va en games/swipe/paquetes/juego.js.lineas.json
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
// Fans of Swipe · la partida guardada: el récord (piso más alto), las victorias, las reliquias descubiertas, el sonido y,
// si hay una subida a medias, la subida entera (se guarda después de CADA carta, así se puede cerrar la app cuando quieras).
'use strict';
const SW_NUEVA = () => ({ v: 1, record: 0, victorias: 0, partidas: 0, vistas: {}, vol: 1, mus: 0.5, ayuda: false, run: null,
  acto2: false, gemas: 0, atajoDia: '' });   // acto2: ya ganaste al CEO; gemas y atajoDia: js/monetiza.js
const SW_VOL = VOLUMEN.crear({ musicaBase: 0.3 });   // la mezcla del juego: lo que suena la música con la barra a la mitad, por dos
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  const n = SW_NUEVA();
  if (!s || typeof s !== 'object') return n;
  for (const k in n) if (s[k] === undefined) s[k] = n[k];
  return SW_VOL.migra(s);
})();
function swGuarda() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: se juega igual */ } if (typeof CUENTA !== 'undefined') CUENTA.cambio(); }
function swBorraTodo() { const n = SW_NUEVA(); for (const k of Object.keys(SAVE)) delete SAVE[k]; Object.assign(SAVE, n); swGuarda(); }
// lo que pide el motor de sonido de core
function sonidoApagado() { return SW_VOL.apagado(SAVE); }
function volGeneral() { return SW_VOL.general(SAVE); }
function volMusica() { return SW_VOL.musica(SAVE); }
function musicUpdate() { /* la música la elige swMusica (js/sonidos.js) */ }

;
// Fans of Swipe · SPRITES: carga el pixel art (pintado en Yoshi y reducido a píxeles gordos con
// herramientas/comfyui/swipe/preparar.py) y lo dibuja siempre a escala entera y sin suavizar, para que el píxel se vea limpio.
// Si un dibujo aún no está, se pinta un hueco discreto en su sitio y el juego sigue siendo jugable.
'use strict';
const SW_IMG = {};
// qué marco lleva cada tipo de carta (img/carta-<marco>.png)
const SW_MARCO = { accion: 'combate', evento: 'evento', tienda: 'tienda', descanso: 'descanso', reliquia: 'reliquia', inicio: 'reliquia', premio: 'nueva', botin: 'botin', cruce: 'camino', piso: 'camino', liberada: 'reliquia' };
const SW_MARCOS_TODOS = [...new Set(Object.values(SW_MARCO))].map(m => 'carta-' + m);
const SW_LISTA_IMG = [
  'manos', 'carta', ...Object.values(SW_MARCOS_TODOS), 'fondo-vestibulo', 'fondo-oficinas', 'fondo-servidores', 'fondo-azotea', 'fondo-tiendas', 'fondo-lan', 'fondo-estudios', 'fondo-sede', 'n-jefe2',
  ...Object.keys(SW_ENEMIGOS),
  ...SW_EVENTOS.map(e => e.arte), 'ev-descanso', 'ev-tienda', 'ev-tesoro', 'ev-cruce',
  ...Object.values(SW_NODOS).map(n => n.icono),
  'a-golpe', 'a-escudo', 'a-cura', 'a-caos', 'a-salto', 'a-fuego', 'a-veneno', 'a-hielo',
  'i-vida', 'i-oro', 'i-caos', 'i-escudo', 'i-espada', 'i-flecha',
  ...Object.keys(SW_RELIQUIAS),
];
function swCargaImagenes() {
  for (const k of new Set(SW_LISTA_IMG)) {
    const im = new Image();
    im.onload = () => { SW_IMG[k] = im; };
    im.src = NUCLEO.ruta('img/' + k + '.png');   // con su huella o su ?v= (NUCLEO.ruta, ADR 276)
  }
}
const swTiene = k => !!SW_IMG[k];
// dibuja un sprite con su esquina (x, y) a escala entera s. Devuelve [ancho, alto] dibujados.
function swDibuja(c, k, x, y, s = 4, voltea = false) {
  const im = SW_IMG[k];
  if (!im) return swHueco(c, x, y, 16 * s, 16 * s, s);
  const w = im.width * s, h = im.height * s;
  c.imageSmoothingEnabled = false;
  if (voltea) { c.save(); c.translate(Math.round(x + w), Math.round(y)); c.scale(-1, 1); c.drawImage(im, 0, 0, w, h); c.restore(); }
  else c.drawImage(im, Math.round(x), Math.round(y), w, h);
  return [w, h];
}
// centrado en (cx, cy)
function swDibujaC(c, k, cx, cy, s = 4, voltea = false) {
  const im = SW_IMG[k]; const w = (im ? im.width : 16) * s, h = (im ? im.height : 16) * s;
  swDibuja(c, k, cx - w / 2, cy - h / 2, s, voltea);
  return [w, h];
}
// apoyado sobre (cx, base)
function swDibujaPie(c, k, cx, base, s = 4) {
  const im = SW_IMG[k]; const w = (im ? im.width : 16) * s, h = (im ? im.height : 20) * s;
  swDibuja(c, k, cx - w / 2, base - h, s);
  return [w, h];
}
function swTam(k, s = 1) { const im = SW_IMG[k]; return im ? [im.width * s, im.height * s] : [16 * s, 16 * s]; }
// el hueco mientras llega el dibujo: un recuadro de píxeles a cuadros, sin pretender ser el dibujo
function swHueco(c, x, y, w, h, s) {
  c.save(); c.globalAlpha = 0.35;
  for (let j = 0; j < h; j += s * 2) for (let i = 0; i < w; i += s * 2) { c.fillStyle = ((i + j) / (s * 2)) % 2 ? '#1b1030' : '#3a2a55'; c.fillRect(x + i, y + j, s * 2, s * 2); }
  c.restore();
  return [w, h];
}
// un sprite en un lienzo pequeño (para las ventanas en HTML: reliquias, cartas)
function swMiniatura(k, s = 3) {
  const [w, h] = swTam(k, s), cv = document.createElement('canvas');
  cv.width = w; cv.height = h; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.style.imageRendering = 'pixelated';
  swDibuja(cv.getContext('2d'), k, 0, 0, s);
  return cv;
}

;
// Fans of Swipe · EFECTOS: lo que se ve y se oye al pasar algo (números que saltan, sacudidas, destellos, píxeles que vuelan,
// el aviso de un combo). Las reglas (js/combate.js) llaman a swFx con lo que ha pasado; aquí se decide cómo se nota.
'use strict';
const SW_FX = { nums: [], parts: [], temblor: 0, flashE: 0, golpeE: 0, rojo: 0, avisos: [], mano: 0, manoIzq: 0, hielo: 0,
  frenesi: 0, estallido: 0, onda: 0, paron: 0, brasas: [], humo: 0, calor: 0,
  tajos: [], estrellas: [], zarpazos: [], luego: [], zoom: 0, escudoFx: 0, ko: null, cuenta: { n: 0, t: 9 }, ultGolpe: 0, enCola: 0 };
// dónde está cada cosa en pantalla (lo rellena js/pintar.js al medir)
const SW_POS = { enemigo: [270, 330], vida: [80, 900], escudo: [230, 900], caos: [360, 900], oro: [480, 28] };
function swNum(txt, x, y, col, grande = false, enorme = false) { SW_FX.nums.push({ txt, x: x + rand(-14, 14), y, col, t: 0, vida: grande ? 1.3 : 1, grande, enorme, rot: rand(-0.18, 0.18) }); }
function swFxLuego(t, fn) { SW_FX.luego.push({ t, fn }); }
function swVibra(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* sin vibración */ } }
// un golpe tuyo: tajo enorme, estrella de impacto, número que revienta, parón, zoom, sacudida y chatarra volando.
// Varios golpes seguidos (x2, x3) se reparten en el tiempo para que se note cada uno.
function swImpacto(d, para) {
  const [ex, ey] = SW_POS.enemigo, F = SW_FX, fr = F.frenesi > 0, fuerte = d >= 12 || fr;
  const lado = Math.random() < 0.5 ? -1 : 1;
  F.tajos.push({ x: ex + rand(-40, 40), y: ey + rand(-60, 30), ang: lado * rand(0.55, 1.0) + (lado < 0 ? Math.PI : 0), largo: fuerte ? 420 : 320, t: 0, vida: 0.24,
    col: fr ? ['#fff6a0', '#ff8a2a', '#e8301a'] : ['#ffffff', '#fff6a0', '#ffb13d'] });
  if (fuerte) F.tajos.push({ x: ex + rand(-30, 30), y: ey + rand(-40, 40), ang: -lado * rand(0.4, 0.8) + (lado > 0 ? Math.PI : 0), largo: 360, t: -0.05, vida: 0.24, col: ['#ffffff', '#9fe8ff', '#3f8cff'] });
  F.estrellas.push({ x: ex + rand(-50, 50), y: ey + rand(-70, 40), t: 0, vida: 0.2, r: fuerte ? 120 : 85, puntas: fuerte ? 12 : 9 });
  F.cuenta = { n: F.cuenta.t < 1.3 ? F.cuenta.n + 1 : 1, t: 0 };
  swNum('-' + d, ex + rand(-40, 40), ey - 50, fr ? '#ffb13d' : fuerte ? '#ffd84a' : '#ffffff', true, fuerte);
  F.flashE = 1; F.golpeE = 1; F.zoom = fuerte ? 1 : 0.7; F.paron = Math.max(F.paron, fuerte ? 0.09 : 0.05);
  F.temblor = Math.max(F.temblor, Math.min(26, 8 + d * 0.9)); F.mano = 1;
  swParticulas(ex, ey, 18 + Math.min(20, d), fr ? ['#ff5a1f', '#ffb13d', '#fff6a0', '#ffffff'] : ['#ffffff', '#ffd84a', '#ff8a2a', '#9aa3ad'], fuerte ? 560 : 420);
  for (let i = 0; i < (fuerte ? 7 : 4); i++) F.parts.push({ x: ex + rand(-30, 30), y: ey + rand(-30, 30), vx: rand(-420, 420), vy: rand(-620, -260), t: 0, vida: rand(0.6, 1), col: pick(['#5b6578', '#aab4c4', '#33e0ff']), lado: pick([12, 15, 18]) });
  if (para) swNum(tr('Bloquea {n}', { n: para }), ex + 90, ey - 100, '#9fd4ff');
  play('swGolpe'); swVibra(fuerte ? 35 : 18);
}
// el enemigo te pega: se abalanza sobre la cámara y tres zarpazos rojos cruzan la pantalla
function swZarpazo() {
  const F = SW_FX;
  for (let i = 0; i < 3; i++) F.zarpazos.push({ x: 140 + i * 110 + rand(-20, 20), y: SW_V.H * 0.32, t: -i * 0.04, vida: 0.32 });
  F.golpeE = -1; F.temblor = Math.max(F.temblor, 22); F.paron = Math.max(F.paron, 0.06); F.rojo = 1;
  swVibra([30, 20, 50]);
}
function swParticulas(x, y, n, cols, fuerza = 260) {
  for (let i = 0; i < n; i++) { const a = rand(0, Math.PI * 2), v = rand(fuerza * 0.4, fuerza); SW_FX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, vida: rand(0.4, 0.8), col: pick(cols), lado: pick([6, 6, 9]) }); }
}
function swAviso(txt, col = '#ffd84a') { SW_FX.avisos.push({ txt, col, t: 0 }); }
function swFx(que, d = {}) {
  const [ex, ey] = SW_POS.enemigo;
  switch (que) {
    case 'golpe': {
      if (d.d > 0) {
        // si llegan varios golpes a la vez, se reparten (uno cada 0,14 s)
        const ahora = performance.now(), junto = ahora - SW_FX.ultGolpe < 40; SW_FX.ultGolpe = ahora;
        SW_FX.enCola = junto ? SW_FX.enCola + 1 : 0;
        const dd = d.d, pp = d.para;
        if (SW_FX.enCola) swFxLuego(SW_FX.enCola * 0.14, () => swImpacto(dd, pp)); else swImpacto(dd, pp);
        break;
      }
      if (d.para) { swNum(tr('Bloquea {n}', { n: d.para }), ex, ey - 90, '#9fd4ff'); play('swEscudo'); }
      break;
    }
    case 'critico': swAviso(tr('¡CRÍTICO!'), '#ff5a4f'); SW_FX.paron = 0.14; SW_FX.zoom = 1.3; break;
    case 'bloqueo': swNum(tr('Bloqueas {n}', { n: d.para }), 270, SW_V.cartaY - 40, '#9fd4ff', true); SW_FX.escudoFx = 1; swParticulas(270, SW_V.cartaY + 40, 22, ['#9fd4ff', '#ffffff', '#3f8cff'], 380); play('swEscudo'); swVibra(15); break;
    case 'herida': swNum('-' + d.d, SW_POS.vida[0] + 30, SW_POS.vida[1] - 50, '#ff5a4f', true, d.d >= 10); SW_FX.rojo = 1; SW_FX.temblor = Math.max(SW_FX.temblor, 10); play('swDano'); break;
    case 'escudo': swNum('+' + d.n, SW_POS.escudo[0], SW_POS.escudo[1] - 30, '#9fd4ff'); SW_FX.manoIzq = 1; play('swEscudo'); break;
    case 'cura': swNum('+' + d.n, SW_POS.vida[0], SW_POS.vida[1] - 30, '#6ee36a'); swParticulas(SW_POS.vida[0], SW_POS.vida[1], 8, ['#6ee36a', '#c8ff9a'], 140); play('swCura'); break;
    case 'caos': if (d.n > 0) { swNum('+' + d.n, SW_POS.caos[0], SW_POS.caos[1] - 30, '#ffb13d'); play('swCaos'); } break;
    case 'veneno': swNum(tr('+{n} veneno', { n: d.n }), ex, ey - 60, '#9cff57'); swParticulas(ex, ey, 8, ['#9cff57', '#4fbf2a'], 120); break;
    case 'tickVeneno': swNum('-' + d.n, ex, ey - 20, '#9cff57'); SW_FX.golpeE = 0.6; break;
    case 'congela': SW_FX.hielo = 1; swAviso(tr('¡CONGELADO!'), '#9fe8ff'); swParticulas(ex, ey, 18, ['#ffffff', '#9fe8ff', '#4fb8ff'], 200); play('swHielo'); break;
    case 'sigueCongelado': swNum(tr('Congelado'), ex, ey - 80, '#9fe8ff'); break;
    case 'oro': swNum('+' + d.n, SW_POS.oro[0], SW_POS.oro[1] + 30, '#ffd84a'); swParticulas(SW_POS.oro[0], SW_POS.oro[1], 6, ['#ffd84a', '#ffb13d'], 120); play('swMoneda'); break;
    case 'robaOro': swNum('-' + d.n, SW_POS.oro[0], SW_POS.oro[1] + 30, '#ff5a4f'); swAviso(tr('¡Te roba {n} de oro!', { n: d.n }), '#ffd84a'); play('swMoneda'); break;
    case 'enemigoEscudo': swNum('+' + d.n, ex + 70, ey - 60, '#9fd4ff'); play('swEscudo'); break;
    case 'enemigoCura': swNum('+' + d.n, ex, ey - 60, '#6ee36a'); play('swCura'); break;
    case 'ataqueEnemigo': swFxLuego((d.i || 0) * 0.16, swZarpazo); break;
    case 'ko': SW_FX.ko = { id: d.id, s: d.s, t: 0 }; SW_FX.paron = 0.18; SW_FX.temblor = 30; SW_FX.zoom = 1.4; swParticulas(SW_POS.enemigo[0], SW_POS.enemigo[1], 80, ['#ffffff', '#ffd84a', '#ff8a2a', '#aab4c4', '#33e0ff'], 720); swVibra([50, 30, 80]); break;
    case 'guardia': swNum(tr('Guardia +{n}', { n: d.n }), SW_POS.escudo[0], SW_POS.escudo[1] - 40, '#9fd4ff'); break;
    case 'cargando': swAviso(tr('¡Prepara un golpe gordo!'), '#ff8a2a'); break;
    case 'cortado': swAviso(tr('¡CORTADO!'), '#4fc25a'); SW_FX.temblor = 24; SW_FX.paron = 0.14; SW_FX.zoom = 1.2; swParticulas(ex, ey, 40, ['#4fc25a', '#c8ff9a', '#ffffff'], 520); play('swCombo'); swVibra([30, 20, 60]); break;
    case 'aturdido': swNum(tr('¡Aturdido!'), ex, ey - 110, '#ffd84a', true); break;
    case 'devuelve': swNum(tr('Devuelves {n}', { n: d.n }), ex - 60, ey - 120, '#9fd4ff', true); break;
    case 'combo': swAviso(tr('¡COMBO! {n}', { n: tr(d.nombre) }), '#ffd84a'); play('swCombo'); break;
    case 'reliquia': swAviso(tr(SW_RELIQUIAS[d.id].nombre), '#ffd84a'); play('swReliquia'); break;
    case 'pata': swAviso(tr('¡La pata de la suerte te salva!'), '#6ee36a'); play('swReliquia'); break;
    case 'carta': swAviso(tr('Carta nueva al mazo'), '#ffffff'); play('swCofre'); break;
    case 'mejora': swAviso(tr('Carta mejorada'), '#6ee36a'); play('swReliquia'); break;
    case 'quita': swAviso(tr('Carta triturada'), '#ffffff'); play('swGolpe'); break;
    // Acto 2 (Phony)
    case 'suscribe': swAviso(tr('¡Suscripción! Te cobra {n} de oro cada turno', { n: d.n }), '#ffd84a'); play('swMoneda'); break;
    case 'peajePuesto': swAviso(tr('¡Peaje! Cada carta cuesta {n} de oro', { n: d.n }), '#ffd84a'); play('swNoVale'); break;
    case 'peaje': if (d.n) swNum('-' + d.n, SW_POS.oro[0], SW_POS.oro[1] + 30, '#ff5a4f'); break;
    case 'licencia': swAviso(tr('Licencia caducada: {n}', { n: tr(SW_CARTAS[d.id].nombre) }), '#ff8a2a'); play('swNoVale'); break;
    case 'secuela': swAviso(tr('¡SECUELA!'), '#ff6bd6'); play('swCombo'); break;
  }
}
// el FRENESÍ: al entrar, estallido (destello, onda de choque, parón, sacudida y el letrero gigante); mientras dura, la pantalla arde
function swFrenesiEntra() {
  Object.assign(SW_FX, { frenesi: 1, estallido: 1, onda: 0.001, paron: 0.22, temblor: 22, calor: 0 });
  const [ex, ey] = SW_POS.enemigo;
  swParticulas(270, SW_V.cartaCY, 70, ['#ff3a1a', '#ff8a2a', '#ffd84a', '#fff6a0'], 620);
  swParticulas(ex, ey, 30, ['#ff8a2a', '#ffd84a'], 400);
  play('swFrenesi');
  if (navigator.vibrate) try { navigator.vibrate([40, 30, 90]); } catch (e) { /* sin vibración */ }
}
function swFrenesiSale() {
  if (!SW_FX.frenesi) return;
  SW_FX.frenesi = 0; SW_FX.humo = 1;
  swAviso(tr('Frenesí perdido'), '#b8a8c8'); play('swApaga');
}
function swFxAvanza(dt) {
  const F = SW_FX;
  if (F.paron > 0) { F.paron -= dt; dt *= 0.08; }   // el parón de impacto: casi todo se congela un instante
  for (const l of F.luego.slice()) { l.t -= dt; if (l.t <= 0) { F.luego.splice(F.luego.indexOf(l), 1); l.fn(); } }
  F.tajos = F.tajos.filter(x => (x.t += dt) < x.vida); F.estrellas = F.estrellas.filter(x => (x.t += dt) < x.vida); F.zarpazos = F.zarpazos.filter(x => (x.t += dt) < x.vida);
  F.zoom = Math.max(0, F.zoom - dt * 5); F.escudoFx = Math.max(0, F.escudoFx - dt * 3); F.cuenta.t += dt;
  if (F.ko) { F.ko.t += dt; if (F.ko.t > 1.1) F.ko = null; }
  if (F.estallido > 0) F.estallido = Math.max(0, F.estallido - dt * 0.9);
  if (F.onda > 0) { F.onda += dt * 1.8; if (F.onda > 1) F.onda = 0; }
  F.humo = Math.max(0, F.humo - dt * 1.2);
  F.calor = F.frenesi ? Math.min(1, F.calor + dt * 2) : Math.max(0, F.calor - dt * 2);
  // brasas que suben mientras arde
  if (F.frenesi && F.brasas.length < 90) for (let i = 0; i < 3; i++) F.brasas.push({ x: rand(0, 540), y: SW_V.H + 10, vy: rand(-260, -120), vx: rand(-30, 30), t: 0, vida: rand(1.2, 2.6), lado: pick([6, 6, 9, 12]), col: pick(['#ff5a1f', '#ff8a2a', '#ffd84a']) });
  F.brasas = F.brasas.filter(b => { b.t += dt; b.y += b.vy * dt; b.x += b.vx * dt + Math.sin(b.t * 6 + b.y * 0.02) * 0.8; return b.t < b.vida; });
  F.nums = F.nums.filter(n => (n.t += dt) < n.vida);
  F.parts = F.parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 700 * dt; return p.t < p.vida; });
  F.avisos = F.avisos.filter(a => (a.t += dt) < 1.5);
  F.temblor = Math.max(0, F.temblor - dt * 40); F.flashE = Math.max(0, F.flashE - dt * 6); F.rojo = Math.max(0, F.rojo - dt * 2.5);
  F.golpeE = F.golpeE > 0 ? Math.max(0, F.golpeE - dt * 5) : Math.min(0, F.golpeE + dt * 4);
  F.mano = Math.max(0, F.mano - dt * 4); F.manoIzq = Math.max(0, F.manoIzq - dt * 4); F.hielo = Math.max(0, F.hielo - dt * 1.5);
}
function swFxLimpia() { Object.assign(SW_FX, { tajos: [], estrellas: [], zarpazos: [], luego: [], zoom: 0, escudoFx: 0, ko: null, cuenta: { n: 0, t: 9 }, enCola: 0, nums: [], parts: [], avisos: [], temblor: 0, flashE: 0, golpeE: 0, rojo: 0, mano: 0, manoIzq: 0, hielo: 0, frenesi: 0, estallido: 0, onda: 0, paron: 0, brasas: [], humo: 0, calor: 0 }); }

;
// Fans of Swipe · SONIDOS: los efectos hechos en Yoshi (snd/*.mp3, preparados con herramientas/comfyui/swipe/preparar.py)
// y, mientras no estén, unos de repuesto hechos con tone y noise del motor de core. La música es la de la serie
// (core/js/serie/canciones.js): la de espera del ascensor en la portada, la de los Animales Locos subiendo y la de jefe con el CEO.
'use strict';
const SW_SND = { buf: {}, pedidos: false };
const SW_ARCHIVOS = ['swipe', 'golpe', 'escudo', 'moneda', 'cofre', 'reliquia', 'muerte', 'dano'];
function swCargaSonidos() {
  if (SW_SND.pedidos || !AC) return;
  SW_SND.pedidos = true;
  for (const n of SW_ARCHIVOS) {
    fetch('snd/' + n + '.mp3').then(r => (r.ok ? r.arrayBuffer() : Promise.reject())).then(b => AC.decodeAudioData(b)).then(d => { SW_SND.buf[n] = d; }).catch(() => { /* aún no está: suena el de repuesto */ });
  }
}
function swArchivo(n, vol = 0.7, vel = 1) {
  const b = SW_SND.buf[n]; if (!b || !AC || sonidoApagado()) return false;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = vel; g.gain.value = vol;
  s.connect(g); g.connect(master); s.start();
  return true;
}
Object.assign(SFX, {
  swSwipe: () => { if (!swArchivo('swipe', 0.5, rand(0.95, 1.1))) noise(0.12, 0.08, 2600, 'bandpass'); },
  swGolpe: () => { if (!swArchivo('golpe', 0.8, rand(0.9, 1.1))) { noise(0.1, 0.16, 700); tone(180, 70, 0.12, 'square', 0.08); } },
  swEscudo: () => { if (!swArchivo('escudo', 0.6)) { tone(900, 1200, 0.08, 'triangle', 0.06); noise(0.15, 0.05, 6000, 'highpass'); } },
  swMoneda: () => { if (!swArchivo('moneda', 0.5)) { tone(988, 988, 0.06, 'square', 0.05); tone(1318, 1318, 0.12, 'square', 0.05, 0.06); } },
  swCofre: () => { if (!swArchivo('cofre', 0.7)) [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.07, i * 0.07)); },
  swReliquia: () => { if (!swArchivo('reliquia', 0.7)) [659, 880, 1175, 1568].forEach((f, i) => tone(f, f * 1.01, 0.18, 'sine', 0.06, i * 0.06)); },
  swMuerte: () => { if (!swArchivo('muerte', 0.8)) { noise(0.4, 0.15, 1200, 'bandpass'); tone(400, 60, 0.4, 'sawtooth', 0.06); } },
  swDano: () => { if (!swArchivo('dano', 0.8)) { tone(160, 60, 0.2, 'triangle', 0.14); noise(0.12, 0.1, 400); } },
  swCura: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.12, 'sine', 0.06, i * 0.05)),
  swCaos: () => { tone(300, 900, 0.18, 'sawtooth', 0.04); noise(0.15, 0.05, 3000, 'bandpass', 0.05); },
  swNoVale: () => tone(220, 160, 0.14, 'square', 0.05),
  swCombo: () => [784, 988, 1318, 1568].forEach((f, i) => tone(f, f, 0.1, 'square', 0.05, i * 0.05)),
  swHielo: () => { tone(1800, 2400, 0.2, 'sine', 0.05); noise(0.3, 0.06, 8000, 'highpass'); },
  swFrenesi: () => { noise(0.5, 0.2, 900); tone(110, 55, 0.5, 'sawtooth', 0.12); [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, f * 1.02, 0.12, 'square', 0.06, 0.08 + i * 0.045)); noise(0.6, 0.08, 6000, 'highpass', 0.1); },
  swAvivar: () => { tone(700, 1400, 0.08, 'square', 0.04); noise(0.1, 0.06, 2500, 'bandpass'); },
  swApaga: () => { noise(0.5, 0.08, 1500); tone(400, 150, 0.4, 'triangle', 0.05); },
  swTic: () => tone(1400, 1400, 0.03, 'square', 0.04),
  swPiso: () => { tone(392, 392, 0.1, 'triangle', 0.07); tone(523, 523, 0.16, 'triangle', 0.07, 0.1); },
});
Object.assign(THROTTLE, { swGolpe: 40, swSwipe: 40, swMoneda: 30 });

// la música que debe sonar: el bucle la pone en cuanto el audio arranca (el navegador espera al primer toque) y no corta las sintonías de final
const SW_MUS = { quiere: 'menu' };
function swMusica(nombre) { SW_MUS.quiere = nombre && TRACKS[nombre] ? nombre : 'menu'; }
function swSintonia(nombre) { if (AC && M.bus && TRACKS[nombre]) musicSet(nombre); }
function swMusicaBucle() {
  if (!AC || !M.bus) return;
  swCargaSonidos();
  if (M.trk && M.trk.once) return;
  if (M.name !== SW_MUS.quiere) musicSet(SW_MUS.quiere);
  M.tmT = SW_FX.frenesi ? 1.3 : 1;   // con el frenesí la música va más deprisa
}

;
// Fans of Swipe · COMBATE: las reglas puras. Los efectos (daño, escudo, caos, veneno, congelar…), el turno del enemigo con su
// intención visible, los combos de deslizar (las reliquias que miran tus últimos gestos) y la simulación que enseña,
// mientras arrastras la carta, cómo quedarían los números si la soltaras. Nada de dibujo aquí: lo pinta js/pintar.js.
'use strict';
const swTieneR = (P, id) => P.reliquias.includes(id);
const swMejor = (n, mejor) => (mejor ? Math.round(n * SW_CFG.mejora) : n);

/* ---------- el combate ---------- */
function swNuevoCombate(P, enemigo) {
  const E = SW_ENEMIGOS[enemigo];
  // la vida crece con el piso dentro de su acto (el Acto 2 ya trae enemigos más duros de base); el jefe no crece
  const vida = E.tipo === 'jefe' ? E.vida : Math.round(E.vida * (1 + SW_CFG.subePiso * Math.max(0, P.piso - swActoDePiso(P.piso).desde)));
  const robo = shuffle(P.mazo.map((c, i) => i));
  P.C = { en: enemigo, vida, vidaMax: vida, escudo: 0, veneno: swTieneR(P, 'r-calcetin') ? 3 : 0, congelado: swTieneR(P, 'r-reloj') ? 1 : 0, debil: 0, fuerzaE: 0,
    int: 0, turno: 1, hist: '', escudoJ: 0, caos: Math.min(SW_CFG.caosMax, SW_CFG.caosInicio + (swTieneR(P, 'r-pila') ? 1 : 0)), fuerza: 0, robo, descarte: [], racha: swTieneR(P, 'r-progamer') ? 2 : 0,
    danoTurno: 0, cortado: false, devuelve: false, sigGiro: Math.random() < SW_CFG.giro,
    suscripcion: 0, peaje: 0, peajeN: 0, caduca: null, secuela: swTieneR(P, 'r-directora') };
}
// la siguiente carta de acción del mazo (se baraja el descarte cuando se acaba)
// Cada carta sale con sus lados en un orden al azar (giro), decidido ya cuando asoma como «siguiente».
function swRoba(P) {
  const C = P.C;
  if (!C.robo.length) { C.robo = shuffle(C.descarte); C.descarte = []; }
  // la carta con la licencia caducada no sale (se aparta al descarte) mientras haya otra que robar
  if (C.caduca && C.caduca.t > 0 && C.robo[C.robo.length - 1] === C.caduca.i && C.robo.length > 1) C.descarte.push(C.robo.pop());
  const i = C.robo.pop();
  C.descarte.push(i);
  // que siempre haya una siguiente a la vista: si se acaba el mazo, se baraja ya el descarte (sin la que acaba de salir)
  if (!C.robo.length) { C.robo = shuffle(C.descarte.filter(j => j !== i)); C.descarte = [i]; }
  const c = P.mazo[i], giro = !!C.sigGiro;
  C.sigGiro = Math.random() < SW_CFG.giro;
  return { tipo: 'accion', id: c.id, mejor: !!c.mejor, giro };
}
// la carta que viene después (la que asoma en pequeño), o null si el mazo no tiene otra
function swProximaCarta(P) {
  const C = P.C; if (!C || !C.robo.length) return null;
  const c = P.mazo[C.robo[C.robo.length - 1]]; if (!c) return null;
  return { tipo: 'accion', id: c.id, mejor: !!c.mejor, giro: !!C.sigGiro };
}
function swFuerza(P) { return (P.C ? P.C.fuerza : 0) + P.fuerzaBase + (swTieneR(P, 'r-capa') ? 1 : 0); }
// lo que hará el enemigo este turno, con las cifras ya calculadas (fuerza, debilidad)
function swIntencion(P) {
  const C = P.C, E = SW_ENEMIGOS[C.en], I = E.int[C.int % E.int.length];
  if (I.cargado && C.cortado) return { aturdido: true, k: 1, atq: 0, txt: 'Aturdido', congelado: C.congelado > 0 };   // le cortaste la carga
  const atq = I.atq ? Math.max(0, Math.round((I.atq + C.fuerzaE) * (C.debil ? 0.75 : 1))) : 0;
  return { ...I, atq, k: I.k || 1, congelado: C.congelado > 0 };
}

/* ---------- los efectos ---------- */
// ctx: { P, pre (lo sorteado al crear la carta), sim (true = solo se calcula), lado ('L'/'R'), fx (función para los efectos visuales) }
function swDanoJugador(P, n, ctx) {
  let d = n + swFuerza(P) + (swTieneR(P, 'r-grapadora') ? 1 : 0);
  if (P.C && P.C.racha >= SW_CFG.frenesi) d = Math.round(d * SW_CFG.frenesiDano);
  if (!ctx.sim && swTieneR(P, 'r-dado') && Math.random() < 0.15) { d *= 2; ctx.fx && ctx.fx('critico'); }
  return Math.max(0, d);
}
function swGolpeaEnemigo(P, d, ctx) {
  const C = P.C; if (!C) return;
  const para = Math.min(C.escudo, d); C.escudo -= para; const real = d - para; C.vida = Math.max(0, C.vida - real); C.danoTurno += real;
  ctx.fx && ctx.fx('golpe', { d: real, para });
}
function swHiereJugador(P, d, ctx, directo = false) {
  let real = d;
  if (!directo && P.C) {
    const para = Math.min(P.C.escudoJ, d); P.C.escudoJ -= para; real = d - para; if (para) ctx.fx && ctx.fx('bloqueo', { para });
    if (para && P.C.devuelve) { ctx.fx && ctx.fx('devuelve', { n: para }); swGolpeaEnemigo(P, para, ctx); }   // Parada: lo que bloqueas se lo devuelves
  }
  P.vida -= real;
  if (P.vida <= 0 && swTieneR(P, 'r-pata') && !P.pataUsada && !ctx.sim) { P.vida = 1; P.pataUsada = true; ctx.fx && ctx.fx('pata'); }
  if (real > 0) ctx.fx && ctx.fx('herida', { d: real });
}
function swAplica(lista, ctx) {
  const P = ctx.P;
  for (const e of lista) {
    const n = e.n;
    switch (e.t) {
      case 'dano': { const k = e.k || 1; for (let i = 0; i < k; i++) swGolpeaEnemigo(P, swDanoJugador(P, n, ctx), ctx); break; }
      case 'danoEscudo': if (P.C) swGolpeaEnemigo(P, P.C.escudoJ + swFuerza(P), ctx); break;
      case 'escudo': if (P.C) { P.C.escudoJ += n; ctx.fx && ctx.fx('escudo', { n }); } break;
      case 'devuelve': if (P.C) P.C.devuelve = true; break;
      case 'cura': { const antes = P.vida; P.vida = Math.min(P.vidaMax, P.vida + n); if (P.vida > antes) ctx.fx && ctx.fx('cura', { n: P.vida - antes }); break; }
      case 'caos': if (P.C) { P.C.caos = clamp(P.C.caos + n, 0, SW_CFG.caosMax); ctx.fx && ctx.fx('caos', { n }); } break;
      case 'veneno': if (P.C) { P.C.veneno += n; ctx.fx && ctx.fx('veneno', { n }); } break;
      case 'congela': if (P.C) { P.C.congelado = Math.max(P.C.congelado, 1); ctx.fx && ctx.fx('congela'); } break;
      case 'debil': if (P.C) P.C.debil = Math.max(P.C.debil, n); break;
      case 'fuerza': if (P.C) P.C.fuerza += n; break;
      case 'fuerzaBase': P.fuerzaBase += n; break;
      case 'oro': { const g = Math.round(n * (swTieneR(P, 'r-corbata') ? 1.3 : 1)); P.oro += g; ctx.fx && ctx.fx('oro', { n: g }); break; }
      case 'pagar': P.oro -= n; break;
      case 'herida': swHiereJugador(P, n, ctx, true); break;
      case 'vidaMax': P.vidaMax += n; P.vida += n; break;
      case 'reliquia': if (ctx.pre && ctx.pre.reliquia) swGanaReliquia(P, ctx.pre.reliquia, ctx); break;
      case 'carta': if (ctx.pre && ctx.pre.carta) { P.mazo.push({ id: ctx.pre.carta, mejor: false }); ctx.fx && ctx.fx('carta'); } break;
      case 'mejora': if (ctx.pre && ctx.pre.mejora != null && P.mazo[ctx.pre.mejora]) { P.mazo[ctx.pre.mejora].mejor = true; ctx.fx && ctx.fx('mejora'); } break;
      case 'quita': if (ctx.pre && ctx.pre.quita != null && P.mazo.length > 3) { P.mazo.splice(ctx.pre.quita, 1); ctx.fx && ctx.fx('quita'); } break;
      case 'azar': if (!ctx.sim) swAplica(Math.random() < e.p ? e.si : e.no, ctx); break;
    }
  }
}
function swGanaReliquia(P, id, ctx) {
  if (P.reliquias.includes(id)) return;
  P.reliquias.push(id);
  if (id === 'r-zanahoria') { P.vidaMax += 8; P.vida += 8; }
  if (!ctx.sim) { SAVE.vistas[id] = 1; ctx.fx && ctx.fx('reliquia', { id }); }
}
// reliquias que nadie tiene aún (para sortear)
function swReliquiaLibre(P) { const libres = Object.keys(SW_RELIQUIAS).filter(k => !P.reliquias.includes(k) && !SW_RELIQUIAS[k].faccion); return libres.length ? pick(libres) : null; }   // las de facción solo se ganan liberándola

/* ---------- los lados de una carta de acción ---------- */
function swEfMejor(ef, mejor) { return ef.map(e => (e.n != null && e.t !== 'caos' ? { ...e, n: swMejor(e.n, mejor) } : e)); }
function swLadoAccion(P, carta, lado) {
  const izq = (lado === 'L') !== !!carta.giro;   // con giro, lo de la izquierda sale a la derecha y al revés
  const D = SW_CARTAS[carta.id], L = D[izq ? 'izq' : 'der'];
  const coste = L.coste || 0, ef = swEfMejor(L.ef, carta.mejor);
  const sinCaos = P.C && P.C.caos < coste;
  return { nombre: L.nombre, mas: !!carta.mejor, coste, ef: coste ? [{ t: 'caos', n: -coste }, ...ef] : ef, icono: D.arte[izq ? 0 : 1],
    bloqueado: sinCaos, porque: sinCaos ? tr('Te falta caos') : '' };
}

// ¿este lado ataca? (para pintarlo en rojo y que se vea de un vistazo hacia dónde va el golpe)
const swEsAtaque = L => !!(L && L.ef && L.ef.some(e => e.t === 'dano' || e.t === 'danoEscudo' || e.t === 'veneno'));

/* ---------- los combos de deslizar ---------- */
const SW_COMBOS = [
  { r: 'r-hielo', fin: ['LLL'], nombre: 'Congelación', ef: [{ t: 'congela' }] },
  { r: 'r-post', fin: ['RRR'], nombre: 'Pósit salvador', ef: [{ t: 'caos', n: 1 }, { t: 'cura', n: 2 }] },
  { r: 'r-silla', fin: ['LRL', 'RLR'], nombre: 'Giro de silla', ef: [{ t: 'escudo', n: 4 }] },
  { r: 'r-mando', fin: ['LLR'], nombre: 'Código secreto', ef: [{ t: 'dano', n: 8 }] },
];
function swComboQueSale(P, hist) { return SW_COMBOS.find(cb => swTieneR(P, cb.r) && cb.fin.some(f => hist.endsWith(f))) || null; }

/* ---------- un turno entero: tu gesto y lo que hace el enemigo ---------- */
// devuelve { muere: enemigo derrotado, combo }
function swJuegaAccion(P, carta, lado, ctx) {
  const C = P.C, S = swLadoAccion(P, carta, lado);
  // el peaje del Presidente: cada carta cuesta oro; lo que no puedas pagar, te hiere
  // (el peaje no te remata: te deja al menos con 1 de vida)
  if (C.peaje > 0) { const paga = Math.min(P.oro, C.peajeN); P.oro -= paga; if (paga < C.peajeN) swHiereJugador(P, Math.min(C.peajeN - paga, P.vida - 1), ctx, true); if (paga) ctx.fx && ctx.fx('peaje', { n: paga }); }
  swAplica(S.ef, ctx);
  // la Claqueta (Cultura Pop): la primera carta del combate se juega dos veces (sin volver a gastar caos)
  if (C.secuela) { C.secuela = false; swAplica(S.ef.filter(e => e.t !== 'caos'), ctx); ctx.fx && ctx.fx('secuela'); }
  C.hist = (C.hist + lado).slice(-3);
  const combo = swComboQueSale(P, C.hist);
  if (combo) { swAplica(combo.ef, ctx); C.hist = ''; if (!ctx.sim) ctx.fx && ctx.fx('combo', { nombre: combo.nombre }); }
  return { muere: C.vida <= 0, combo };
}
function swTurnoEnemigo(P, ctx) {
  const C = P.C, E = SW_ENEMIGOS[C.en];
  if (C.congelado > 0) { C.congelado--; ctx.fx && ctx.fx('sigueCongelado'); }
  else {
    const I = swIntencion(P);
    if (I.carga) {   // está cargando: si este turno le has hecho bastante daño, se le corta y el próximo golpe no llega
      if (C.danoTurno >= I.carga) { C.cortado = true; ctx.fx && ctx.fx('cortado'); } else ctx.fx && ctx.fx('cargando');
    }
    if (I.aturdido) { C.cortado = false; ctx.fx && ctx.fx('aturdido'); }
    if (I.def) { C.escudo += I.def; ctx.fx && ctx.fx('enemigoEscudo', { n: I.def }); }
    if (I.cura) { C.vida = Math.min(C.vidaMax, C.vida + I.cura); ctx.fx && ctx.fx('enemigoCura', { n: I.cura }); }
    if (I.fuerza) C.fuerzaE += I.fuerza;
    if (I.caos) C.caos = Math.max(0, C.caos - I.caos);
    if (I.roba) { const r = Math.min(P.oro, I.roba); P.oro -= r; if (r) ctx.fx && ctx.fx('robaOro', { n: r }); }
    if (I.suscribe) { C.suscripcion += I.suscribe; ctx.fx && ctx.fx('suscribe', { n: C.suscripcion }); }
    if (I.peaje) { C.peaje = 3; C.peajeN = I.peaje; ctx.fx && ctx.fx('peajePuesto', { n: I.peaje }); }
    if (I.licencia && P.mazo.length > 2) { const i = Math.floor(Math.random() * P.mazo.length); C.caduca = { i, t: I.licencia + 1 }; ctx.fx && ctx.fx('licencia', { id: P.mazo[i].id }); }
    if (I.atq) for (let i = 0; i < I.k; i++) { if (P.vida <= 0) break; swHiereJugador(P, I.atq, ctx, !!I.directo); ctx.fx && ctx.fx('ataqueEnemigo', { i }); }
    C.int++;
  }
  // la suscripción: cada turno te cobra; si no llega el oro, lo que falta te hiere
  if (C.suscripcion > 0 && C.vida > 0 && P.vida > 0) { const paga = Math.min(P.oro, C.suscripcion); P.oro -= paga; if (paga) ctx.fx && ctx.fx('robaOro', { n: paga }); if (paga < C.suscripcion) swHiereJugador(P, C.suscripcion - paga, ctx, true); }
  if (C.peaje > 0) C.peaje--;
  if (C.caduca && C.caduca.t > 0) C.caduca.t--;
  if (C.veneno > 0 && C.vida > 0) { C.vida = Math.max(0, C.vida - C.veneno); ctx.fx && ctx.fx('tickVeneno', { n: C.veneno }); C.veneno--; }
  if (C.debil > 0) C.debil--;
  // empieza tu turno: el escudo se gasta y llega el caos
  C.escudo = 0;
  C.escudoJ = Math.floor(C.escudoJ * SW_CFG.guardia);   // la guardia: la mitad del escudo que te sobra se queda
  if (C.escudoJ > 0) ctx.fx && ctx.fx('guardia', { n: C.escudoJ });
  C.devuelve = false; C.danoTurno = 0;
  C.turno++;
  C.caos = Math.min(SW_CFG.caosMax, C.caos + SW_CFG.caosPorTurno + (swTieneR(P, 'r-taza') && C.turno % 3 === 0 ? 1 : 0));
  return { muere: C.vida <= 0, muerto: P.vida <= 0 };
}
function swOroCombate(P) {
  const E = SW_ENEMIGOS[P.C.en];
  let o = Math.round(rand(E.oro[0], E.oro[1] + 1));
  if (E.tipo === 'elite' && swTieneR(P, 'r-trofeo')) o *= 2;
  if (swTieneR(P, 'r-iman')) o += 6;
  if (P.C.racha >= SW_CFG.frenesi) o = Math.round(o * SW_CFG.frenesiOro);
  return o;
}

/* ---------- la previsión (mientras arrastras) ---------- */
// copia la partida, aplica el lado sin azar y devuelve las diferencias que hay que enseñar
function swPrevision(P, carta, lado) {
  const S = swLados(P, carta)[lado === 'L' ? 0 : 1];
  if (S.bloqueado) return null;
  const Q = JSON.parse(JSON.stringify(P)), ctx = { P: Q, pre: carta.pre, sim: true };
  let combo = null;
  if (carta.tipo === 'accion') { combo = swJuegaAccion(Q, carta, lado, ctx).combo; }
  else swAplica(S.ef, ctx);
  const d = { vida: Q.vida - P.vida, oro: Q.oro - P.oro, vidaMax: Q.vidaMax - P.vidaMax, combo: combo && combo.nombre };
  if (P.C && Q.C) { d.enemigo = P.C.vida - Q.C.vida; d.escudoE = Q.C.escudo - P.C.escudo; d.escudo = Q.C.escudoJ - P.C.escudoJ; d.caos = Q.C.caos - P.C.caos; d.veneno = Q.C.veneno - P.C.veneno; d.congela = Q.C.congelado > P.C.congelado; d.mata = Q.C.vida <= 0;
    const I = swIntencion(P); if (I.carga && !I.congelado) { d.carga = I.carga; d.corta = Q.C.danoTurno >= I.carga; } }
  return d;
}

;
// Fans of Swipe · RUTA: la Torre de Microblizz piso a piso (qué hay en cada piso y los cruces de dos caminos) y TODAS las cartas
// que no son de combate: el cruce, los eventos, la tienda, el descanso, el tesoro, el botín y la carta nueva. Cada carta dice
// qué hay a cada lado (swLados) y lo que se sortea al crearla (pre), así la previsión puede decir exactamente qué te llevas.
'use strict';
/* ---------- el mapa ---------- */
function swPesoNodo(piso, prohibido) {
  const enActo = piso - swActoDePiso(piso).desde + 1;   // las élites salen a partir del piso 6 de cada acto
  const pesos = Object.entries(SW_CFG.nodos).filter(([k]) => k !== prohibido && (k !== 'elite' || enActo >= SW_CFG.eliteDesde));
  let t = Math.random() * pesos.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of pesos) { t -= w; if (t <= 0) return k; }
  return 'combate';
}
// los pisos de un acto (P.mapa[piso - 1]; el Acto 2 se añade detrás del 1 al pasar)
function swNuevoMapa(n = 1) {
  const A = SW_ACTOS[n - 1], mapa = [];
  for (let p = A.desde; p <= A.hasta; p++) {
    if (p === A.desde) mapa.push(['combate']);
    else if (p === A.tesoro) mapa.push(['tesoro']);
    else if (p === A.descanso) mapa.push(['descanso']);
    else if (p === A.hasta) mapa.push(['jefe']);
    else { const a = swPesoNodo(p); let b = swPesoNodo(p, a); if (p === A.descanso - 1 && a === 'descanso') b = 'combate'; mapa.push([a, b]); }
  }
  return mapa;
}

/* ---------- crear cartas ---------- */
function swCartaCruce(P) { const op = P.mapa[P.piso - 1]; return { tipo: 'cruce', a: op[0], b: op[1] }; }
function swCartaEvento(P) {
  const delActo = SW_EVENTOS.filter(e => (e.acto || 1) === swActo(P).n), libres = delActo.filter(e => !P.eventosVistos.includes(e.id));
  const E = pick(libres.length ? libres : delActo);
  P.eventosVistos.push(E.id);
  return { tipo: 'evento', id: E.id, pre: swSorteo(P, [...E.izq.ef, ...E.der.ef]) };
}
// lo que una carta deja sorteado de antemano: qué reliquia, qué carta nueva, cuál mejora y cuál se quita
function swSorteo(P, efectos) {
  const plano = []; const mira = l => l.forEach(e => { plano.push(e.t); if (e.si) mira(e.si); if (e.no) mira(e.no); }); mira(efectos);
  const pre = {};
  if (plano.includes('reliquia')) pre.reliquia = swReliquiaLibre(P);
  if (plano.includes('carta')) pre.carta = swCartaPremio(P);
  if (plano.includes('mejora')) { const sin = P.mazo.map((c, i) => (c.mejor ? -1 : i)).filter(i => i >= 0); pre.mejora = sin.length ? pick(sin) : null; }
  if (plano.includes('quita')) { const bas = P.mazo.map((c, i) => (SW_CARTAS[c.id].rareza === 0 ? i : -1)).filter(i => i >= 0); pre.quita = bas.length ? pick(bas) : (P.mazo.length > 3 ? 0 : null); }
  return pre;
}
function swCartaPremio(P) {
  const pool = Object.keys(SW_CARTAS).filter(k => SW_CARTAS[k].rareza > 0);
  const pesos = pool.map(k => (SW_CARTAS[k].rareza === 2 ? 1 : 3));
  let t = Math.random() * pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { t -= pesos[i]; if (t <= 0) return pool[i]; }
  return pool[0];
}
function swPrecio(P, rango) { return Math.round(rand(rango[0], rango[1]) * (swTieneR(P, 'r-tarjeta') ? 0.75 : 1)); }
function swCartasTienda(P) {
  const c1 = swCartaPremio(P); let c2 = swCartaPremio(P); for (let i = 0; i < 6 && c2 === c1; i++) c2 = swCartaPremio(P);
  const r = swReliquiaLibre(P), lista = [{ tipo: 'tienda', que: 'carta', id: c1, precio: swPrecio(P, SW_CFG.precioCarta) },
    { tipo: 'tienda', que: 'carta', id: c2, precio: swPrecio(P, SW_CFG.precioCarta) }];
  if (r) lista.push({ tipo: 'tienda', que: 'reliquia', id: r, precio: swPrecio(P, SW_CFG.precioReliquia) });
  lista.push({ tipo: 'tienda', que: 'quitar', precio: swPrecio(P, [SW_CFG.precioQuitar, SW_CFG.precioQuitar]), pre: swSorteo(P, [{ t: 'quita' }]) });
  return lista;
}
function swCartaDescanso(P) { return { tipo: 'descanso', pre: swSorteo(P, [{ t: 'mejora' }]) }; }

/* ---------- lo que hay a cada lado ---------- */
const swNombreCarta = (id, mejor) => tr(SW_CARTAS[id].nombre) + (mejor ? '+' : '');
// cada lado: { nombre, ef (efectos), icono, bloqueado, porque, flujo (lo que hace la partida además), pago }
function swLados(P, carta) {
  const lado = (nombre, ef, icono, extra = {}) => ({ nombre, ef, icono, bloqueado: false, porque: '', ...extra });
  const conPago = (L, pago) => { if (!pago) return L; L.ef = [{ t: 'pagar', n: pago }, ...L.ef]; L.pago = pago; if (P.oro < pago) { L.bloqueado = true; L.porque = tr('Te falta oro'); } return L; };
  switch (carta.tipo) {
    case 'accion': return [swLadoAccion(P, carta, 'L'), swLadoAccion(P, carta, 'R')];
    case 'cruce': return [lado(SW_NODOS[carta.a].nombre, [], SW_NODOS[carta.a].icono, { flujo: { ir: carta.a } }), lado(SW_NODOS[carta.b].nombre, [], SW_NODOS[carta.b].icono, { flujo: { ir: carta.b } })];
    case 'evento': {
      const E = SW_EVENTOS.find(e => e.id === carta.id);
      return [conPago(lado(E.izq.nombre, E.izq.ef.slice(), swIconoEf(E.izq.ef)), E.izq.pago), conPago(lado(E.der.nombre, E.der.ef.slice(), swIconoEf(E.der.ef)), E.der.pago)];
    }
    case 'tienda': {
      const comprar = carta.que === 'carta' ? [{ t: 'carta' }] : carta.que === 'reliquia' ? [{ t: 'reliquia' }] : [{ t: 'quita' }];
      const pre = carta.que === 'carta' ? { carta: carta.id } : carta.que === 'reliquia' ? { reliquia: carta.id } : carta.pre;
      carta.pre = pre;
      return [lado('Pasar', [], 'i-flecha'), conPago(lado('Comprar', comprar, 'i-oro'), carta.precio)];
    }
    case 'descanso': {
      const cura = Math.round(P.vidaMax * SW_CFG.curaDescanso);
      const ok = carta.pre && carta.pre.mejora != null;
      return [lado('Dormir', [{ t: 'cura', n: cura }], 'n-descanso'), lado('Entrenar', [{ t: 'mejora' }], 'a-golpe', ok ? {} : { bloqueado: true, porque: tr('Ya está todo mejorado') })];
    }
    case 'reliquia': return [lado('Venderla', [{ t: 'oro', n: 40 }], 'i-oro'), lado('Quedártela', [{ t: 'reliquia' }], carta.pre.reliquia)];
    case 'liberada': return [lado('¡Bienvenidos!', [{ t: 'reliquia' }], carta.pre.reliquia), lado('¡Bienvenidos!', [{ t: 'reliquia' }], carta.pre.reliquia)];
    case 'premio': return [lado('Descartar', [], 'i-flecha'), lado('Al mazo', [{ t: 'carta' }], SW_CARTAS[carta.pre.carta].arte[0])];
    case 'botin': return [lado('Todo el oro', [{ t: 'oro', n: carta.oro }], 'i-oro'), lado('Vendarte', [{ t: 'cura', n: SW_CFG.curaBotin }, { t: 'oro', n: Math.round(carta.oro / 2) }], 'a-cura')];
    case 'piso': return [lado('Seguir', [], 'i-flecha'), lado('Seguir', [], 'i-flecha')];
    case 'inicio': { const { a, b } = carta.pre; return [lado(SW_RELIQUIAS[a].nombre, [], a, { texto: SW_RELIQUIAS[a].texto }), lado(SW_RELIQUIAS[b].nombre, [], b, { texto: SW_RELIQUIAS[b].texto })]; }
  }
  return [lado('Seguir', [], 'i-flecha'), lado('Seguir', [], 'i-flecha')];
}
function swIconoEf(ef) {
  const t = ef[0] && ef[0].t;
  return { dano: 'a-golpe', escudo: 'a-escudo', cura: 'a-cura', oro: 'i-oro', herida: 'i-vida', reliquia: 'n-tesoro', carta: 'a-caos', mejora: 'a-golpe',
    quita: 'i-flecha', vidaMax: 'i-vida', fuerzaBase: 'i-espada', azar: 'n-evento' }[t] || 'n-evento';
}

/* ---------- los textos de cada efecto (para el lado de la carta) ---------- */
function swTextoEf(P, e, carta) {
  const pre = carta.pre || {};
  switch (e.t) {
    case 'dano': { let n = e.n + swFuerza(P) + (swTieneR(P, 'r-grapadora') ? 1 : 0); if (P.C && P.C.racha >= SW_CFG.frenesi) n = Math.round(n * SW_CFG.frenesiDano); return (e.k || 1) > 1 ? tr('{n} de daño x{k}', { n, k: e.k }) : tr('{n} de daño', { n }); }
    case 'danoEscudo': return tr('Daño igual a tu escudo');
    case 'devuelve': return tr('Devuelves lo que bloquees');
    case 'escudo': return tr('+{n} de escudo', { n: e.n });
    case 'cura': return e.n >= 99 ? tr('Te curas del todo') : tr('Te curas {n}', { n: e.n });
    case 'caos': return e.n > 0 ? tr('+{n} de caos', { n: e.n }) : tr('Gasta {n} de caos', { n: -e.n });
    case 'veneno': return tr('{n} de veneno', { n: e.n });
    case 'congela': return tr('Congela al enemigo');
    case 'debil': return tr('Lo debilita {n} turnos', { n: e.n });
    case 'fuerza': return tr('+{n} de fuerza', { n: e.n });
    case 'fuerzaBase': return tr('+{n} de fuerza para siempre', { n: e.n });
    case 'oro': return tr('+{n} de oro', { n: Math.round(e.n * (swTieneR(P, 'r-corbata') ? 1.3 : 1)) });
    case 'pagar': return tr('Cuesta {n} de oro', { n: e.n });
    case 'herida': return tr('Pierdes {n} de vida', { n: e.n });
    case 'vidaMax': return tr('+{n} de vida máxima', { n: e.n });
    case 'reliquia': return pre.reliquia ? tr(SW_RELIQUIAS[pre.reliquia].nombre) : tr('Una reliquia');
    case 'carta': return pre.carta ? tr('Carta: {n}', { n: swNombreCarta(pre.carta) }) : tr('Una carta nueva');
    case 'mejora': return pre.mejora != null && P.mazo[pre.mejora] ? tr('Mejora: {n}', { n: swNombreCarta(P.mazo[pre.mejora].id) }) : tr('Mejora una carta');
    case 'quita': return pre.quita != null && P.mazo[pre.quita] ? tr('Quita: {n}', { n: swNombreCarta(P.mazo[pre.quita].id, P.mazo[pre.quita].mejor) }) : tr('Quita una carta');
    case 'azar': return tr('{p} %: {a} / si no: {b}', { p: Math.round(e.p * 100), a: e.si.map(x => swTextoEf(P, x, carta)).join(', '), b: e.no.map(x => swTextoEf(P, x, carta)).join(', ') });
  }
  return '';
}
function swLineas(P, carta, L) {
  if (L.texto) return [tr(L.texto)];
  if (L.flujo && L.flujo.ir) return [tr(SW_NODOS[L.flujo.ir].nombre)];
  if (!L.ef.length) return [];
  return L.ef.map(e => swTextoEf(P, e, carta)).filter(Boolean);
}

/* ---------- el aspecto de cada carta ---------- */
function swAspecto(P, carta) {
  switch (carta.tipo) {
    case 'accion': { const D = SW_CARTAS[carta.id]; return { titulo: swNombreCarta(carta.id, carta.mejor), iconos: carta.giro ? [D.arte[1], D.arte[0]] : D.arte, rareza: D.rareza, texto: '' }; }
    case 'cruce': return { titulo: tr('Dos caminos'), arte: 'ev-cruce', texto: tr('¿Por dónde subes?') };
    case 'evento': { const E = SW_EVENTOS.find(e => e.id === carta.id); return { titulo: tr(E.titulo), arte: E.arte, texto: tr(E.texto) }; }
    case 'tienda': {
      const base = { arte: 'ev-tienda' };
      if (carta.que === 'carta') return { ...base, titulo: swNombreCarta(carta.id), iconos: SW_CARTAS[carta.id].arte, rareza: SW_CARTAS[carta.id].rareza, texto: swResumenCarta(P, carta.id), arte: null };
      if (carta.que === 'reliquia') return { ...base, titulo: tr(SW_RELIQUIAS[carta.id].nombre), reliquia: carta.id, texto: tr(SW_RELIQUIAS[carta.id].texto), arte: null };
      return { ...base, titulo: tr('Trituradora'), texto: tr('El mapache tritura una carta de tu mazo por un módico precio.') };
    }
    case 'descanso': return { titulo: tr('Hoguera de sillas'), arte: 'ev-descanso', texto: tr('Un rincón tranquilo detrás de la fotocopiadora.') };
    case 'reliquia': return { titulo: tr(SW_RELIQUIAS[carta.pre.reliquia].nombre), reliquia: carta.pre.reliquia, texto: tr(SW_RELIQUIAS[carta.pre.reliquia].texto) };
    case 'premio': return { titulo: swNombreCarta(carta.pre.carta), iconos: SW_CARTAS[carta.pre.carta].arte, rareza: SW_CARTAS[carta.pre.carta].rareza, texto: swResumenCarta(P, carta.pre.carta), etiqueta: tr('CARTA NUEVA') };
    case 'botin': return { titulo: tr('¡Victoria!'), arte: 'ev-tesoro', texto: tr('{n} de oro entre los restos. ¿Te lo llevas todo o te paras a vendarte?', { n: carta.oro }) };
    case 'inicio': return { titulo: tr('Elige tu reliquia'), arte: 'ev-tesoro', texto: tr('Antes de subir, coge una. Te acompaña toda la subida.') };
    case 'piso': return { titulo: carta.titulo ? tr(carta.titulo) : tr('Piso {n}', { n: P.piso }), etiqueta: carta.etiqueta ? tr(carta.etiqueta) : '', arte: carta.arte || null, texto: carta.texto ? tr(carta.texto) : '' };
    case 'liberada': { const R = SW_RELIQUIAS[carta.pre.reliquia]; return { titulo: tr(R.faccion), etiqueta: tr('¡SE UNE A TI!'), reliquia: carta.pre.reliquia, texto: tr(R.nombre) + ': ' + tr(R.texto) }; }
  }
  return { titulo: '' };
}
// «izquierda: … / derecha: …» de una carta de acción, para cuando te la ofrecen
function swResumenCarta(P, id) {
  const D = SW_CARTAS[id], f = L => (L.coste ? tr('({n} caos)', { n: L.coste }) + ' ' : '') + L.ef.map(e => swTextoEf(P, e, {})).join(', ');
  return tr('Izquierda: {a}', { a: f(D.izq) }) + '\n' + tr('Derecha: {b}', { b: f(D.der) });
}

;
// Fans of Swipe · PARTIDA: una subida a la Torre de Microblizz de principio a fin. Qué carta toca ahora, qué pasa al
// deslizarla a un lado, el turno del enemigo (con su pequeña espera para que se vea), el botín, subir de piso, caer y ganar.
// La subida se guarda entera después de cada carta (SAVE.run), así se puede cerrar el juego y seguir luego.
'use strict';
let SW_P = null;                      // la subida en curso (null = ninguna)
const SW_COLA = [];                   // pasos con espera: [{ t (segundos que faltan), fn }]
const swEspera = (t, fn) => SW_COLA.push({ t, fn });
function swAvanzaCola(dt) {
  for (const p of SW_COLA.slice()) { p.t -= dt; if (p.t <= 0) { SW_COLA.splice(SW_COLA.indexOf(p), 1); p.fn(); } }
}
// la mecha de la carta de combate que tienes delante (no se guarda: al volver a la partida empieza entera)
const SW_MECHA = { t: 5 };
function swNuevaMecha() { SW_MECHA.t = SW_MECHA.max = SW_P && SW_P.nodo === 'jefe' ? SW_CFG.mechaJefe : SW_CFG.mecha; SW_MECHA.ini = performance.now(); }
const swCtx = () => ({ P: SW_P, pre: SW_P.carta && SW_P.carta.pre, sim: false, fx: swFx });

// atajo = true: se empieza directamente en el Acto 2 (piso 16) con el mazo inicial y algo de ayuda (ver js/tienda-swipe.js)
function swNuevaSubida(atajo = false) {
  SW_P = { vida: SW_CFG.vida, vidaMax: SW_CFG.vida, oro: SW_CFG.oroInicio, fuerzaBase: 0, mazo: SW_CFG.mazoInicio.map(id => ({ id, mejor: false })),
    reliquias: [], piso: 1, acto: 1, mapa: swNuevoMapa(1), camino: [], eventosVistos: [], elitesVistas: [], pataUsada: false, revivido: false,
    C: null, carta: null, cola: [], fase: 'carta', nodo: null, combates: 0 };
  if (atajo) swPreparaAtajo(SW_P);
  SAVE.partidas++;
  // al empezar eliges una de dos reliquias deslizando (como el primer cofre de la torre)
  const a = swReliquiaLibre(SW_P); let b = swReliquiaLibre(SW_P); for (let i = 0; i < 8 && b === a; i++) b = swReliquiaLibre(SW_P);
  SW_P.cola = [];
  SW_P.carta = { tipo: 'inicio', pre: { a, b } };
  SW_P.nodo = 'inicio';
  swGuardaSubida();
}
function swGuardaSubida() { SAVE.run = SW_P && SW_P.fase !== 'fin' ? SW_P : null; swGuarda(); }
function swSigueSubida() { SW_P = SAVE.run; SW_P.fase = 'carta'; SW_COLA.length = 0; if (!SW_P.carta) { if (SW_P.C) SW_P.carta = swRoba(SW_P); else swSiguiente(); } swNuevaMecha(); swMusicaPiso(); }

/* ---------- los pisos ---------- */
function swEntraPiso() {
  const op = SW_P.mapa[SW_P.piso - 1];
  play('swPiso');
  if (op.length > 1) { SW_P.nodo = 'cruce'; SW_P.carta = swCartaCruce(SW_P); }
  else swEntraNodo(op[0]);
  swMusicaPiso();
}
function swEntraNodo(tipo) {
  const P = SW_P;
  P.camino[P.piso - 1] = tipo; P.nodo = tipo;
  switch (tipo) {
    case 'combate': case 'elite': case 'jefe': {
      let en;
      const A = swActo(P);
      if (tipo === 'jefe') en = A.jefe;
      else if (tipo === 'elite') { const todas = A.elites(), libres = todas.filter(e => !P.elitesVistas.includes(e)); en = pick(libres.length ? libres : todas); P.elitesVistas.push(en); }
      else en = pick(A.normales(P.piso));
      swNuevoCombate(P, en);
      P.carta = swRoba(P); swNuevaMecha();
      swAviso(tr(SW_ENEMIGOS[en].nombre), tipo === 'normal' ? '#ffffff' : '#ff8a2a');
      break;
    }
    case 'evento': P.carta = swCartaEvento(P); break;
    case 'tienda': P.cola = swCartasTienda(P); P.carta = P.cola.shift(); break;
    case 'descanso': P.carta = swCartaDescanso(P); break;
    case 'tesoro': { const r = swReliquiaLibre(P); P.carta = r ? { tipo: 'reliquia', pre: { reliquia: r } } : { tipo: 'botin', oro: 60 }; play('swCofre'); break; }
  }
  swMusicaPiso();
}
function swMusicaPiso() { swMusica(!SW_P ? 'menu' : SW_P.nodo === 'jefe' ? 'boss' : 'animales'); }
// lo que viene después de resolver una carta fuera de combate
function swSiguiente() {
  const P = SW_P;
  if (P.cola.length) { P.carta = P.cola.shift(); return; }
  P.piso++;
  if (P.piso > P.mapa.length) { swVictoria(); return; }
  swEntraPiso();
}

/* ---------- elegir un lado ---------- */
// devuelve false si ese lado no se puede elegir (la carta vuelve a su sitio)
function swElige(lado) {
  const P = SW_P, carta = P.carta; if (!carta || P.fase !== 'carta') return false;
  const L = swLados(P, carta)[lado === 'L' ? 0 : 1];
  if (L.bloqueado) { play('swNoVale'); swAviso(L.porque, '#ff5a4f'); return false; }
  play('swSwipe');
  if (carta.tipo === 'inicio') {   // la reliquia de salida
    swGanaReliquia(P, lado === 'L' ? carta.pre.a : carta.pre.b, swCtx());
    P.carta = null; swEntraPiso(); swGuardaSubida();
    return true;
  }
  if (carta.tipo === 'accion') {
    // la racha: si has deslizado rápido, sube; si has tardado, vuelve a cero
    const tardas = (performance.now() - (SW_MECHA.ini || 0)) / 1000;
    if (tardas <= SW_CFG.rapido) { P.C.racha++; if (P.C.racha === SW_CFG.frenesi) swFrenesiEntra(); else if (P.C.racha > SW_CFG.frenesi) play('swAvivar'); }
    else { if (P.C.racha >= SW_CFG.frenesi) swFrenesiSale(); P.C.racha = 0; }
    const res = swJuegaAccion(P, carta, lado, swCtx());
    P.carta = null;
    if (res.muere) { P.fase = 'espera'; swEspera(0.45, swGanaCombate); return true; }
    swTurnoDelEnemigo();
    return true;
  }
  // el resto de cartas: sus efectos y, si hace falta, ir a otro sitio
  swAplica(L.ef, swCtx());
  P.carta = null;
  if (P.vida <= 0) { P.fase = 'espera'; swEspera(0.6, swCae); return true; }
  if (L.flujo && L.flujo.ir) swEntraNodo(L.flujo.ir);
  else if (carta.tipo === 'evento' || carta.tipo === 'descanso' || carta.tipo === 'tienda' || carta.tipo === 'botin' || carta.tipo === 'premio' || carta.tipo === 'reliquia' || carta.tipo === 'liberada' || carta.tipo === 'piso') swSiguiente();
  swGuardaSubida();
  return true;
}

// el enemigo actúa (tras tu gesto, o porque se te acabó la mecha) y vuelve a ser tu turno
function swTurnoDelEnemigo() {
  const P = SW_P;
  P.fase = 'enemigo';
  swEspera(SW_CFG.esperaEnemigo, () => {
    const r = swTurnoEnemigo(P, swCtx());
    swEspera(SW_CFG.esperaEnemigo, () => {
      if (P.vida <= 0) { swCae(); return; }
      if (r.muere) { swGanaCombate(); return; }
      P.fase = 'carta'; P.carta = swRoba(P); swNuevaMecha(); swGuardaSubida();
    });
  });
}
// se acabó la mecha: pierdes la carta, la racha y el enemigo te pega
function swMechaAgotada() {
  const P = SW_P; if (!P || !P.C || !P.carta || P.fase !== 'carta') return;
  swAviso(tr('¡Demasiado lento!'), '#ff5a4f'); play('swNoVale');
  if (P.C.racha >= SW_CFG.frenesi) swFrenesiSale(); P.C.racha = 0; P.C.hist = '';
  SW_G.dir = 0; P.carta = null;
  swTurnoDelEnemigo();
}
function swAvanzaMecha(dt) {
  const P = SW_P; if (!P || !P.C || !P.carta || P.fase !== 'carta' || SW_G.sale) return;
  if (SW_G.entra < 1) { SW_MECHA.ini = performance.now(); return; }   // aún está cayendo: no cuenta
  if (SW_G.arrastra) dt *= 0.5;                                       // mientras la sujetas para leerla, la mecha va más despacio
  const antes = SW_MECHA.t; SW_MECHA.t -= dt;
  if (SW_MECHA.t < 1.5 && Math.ceil(antes * 2) !== Math.ceil(SW_MECHA.t * 2)) play('swTic');
  if (SW_MECHA.t <= 0) swMechaAgotada();
}

/* ---------- ganar un combate, caer, llegar arriba ---------- */
function swGanaCombate() {
  const P = SW_P, E = SW_ENEMIGOS[P.C.en];
  if (P.C.racha >= SW_CFG.frenesi) { swAviso(tr('¡Oro de frenesí x{n}!', { n: SW_CFG.frenesiOro }), '#ffd84a'); SW_FX.frenesi = 0; SW_FX.estallido = Math.min(SW_FX.estallido, 0.15); }
  swFx('ko', { id: P.C.en, s: swEscalaEnemigo(P.C.en) });
  play('swMuerte');
  P.combates++;
  if (swTieneR(P, 'r-auriculares')) { P.vida = Math.min(P.vidaMax, P.vida + 4); swFx('cura', { n: 4 }); }
  if (E.tipo === 'jefe') {
    P.C = null; P.fase = 'espera';
    // tras el CEO, si el Acto 2 ya está abierto, la subida sigue; si no, es la victoria (y lo abre)
    swEspera(0.8, P.acto === 1 && SAVE.acto2 ? swPasaActo : swVictoria);
    return;
  }
  const oro = swOroCombate(P);
  P.C = null;
  const premio = swCartaPremio(P);
  P.cola = [{ tipo: 'premio', pre: { carta: premio } }];
  if (E.tipo === 'elite') { const r = swReliquiaLibre(P); if (r) P.cola.push({ tipo: 'reliquia', pre: { reliquia: r } }); }
  // un líder corrupto vencido: su facción se libera y se une a ti con su reliquia
  if (E.libera && !P.reliquias.includes(E.libera)) { P.cola.push({ tipo: 'liberada', pre: { reliquia: E.libera, en: P.C ? P.C.en : null, quien: E.nombre } }); }
  P.carta = { tipo: 'botin', oro };
  P.fase = 'carta';
  swGuardaSubida();
}
function swCae() {
  const P = SW_P;
  if (swPuedeRevivir(P)) { P.fase = 'espera'; swOfreceRevivir(P); return; }   // una vez por subida, en el Acto 2: Lola te readmite (anuncio)
  P.fase = 'fin'; P.carta = null;
  SAVE.record = Math.max(SAVE.record, P.piso);
  SAVE.run = null; swGuarda();
  swSintonia('lose');
  swPantallaFin(false);
}
// del CEO al Acto 2: te curas del todo, se añaden los 15 pisos de Phony y una carta lo cuenta
function swPasaActo() {
  const P = SW_P;
  P.acto = 2; P.mapa = P.mapa.concat(swNuevoMapa(2)); P.vida = P.vidaMax;
  SAVE.record = Math.max(SAVE.record, P.piso);
  P.fase = 'carta'; P.nodo = 'piso';
  P.carta = { tipo: 'piso', arte: 'n-jefe2', titulo: 'La Era Digital', etiqueta: 'ACTO 2', texto: 'El CEO ha caído, pero Phony te esperaba detrás de su despacho. Lola te venda: vida a tope.' };
  swAviso(tr('ACTO 2'), '#ffd84a'); play('swReliquia');
  swGuardaSubida();
}
function swVictoria() {
  const P = SW_P;
  P.fase = 'fin'; P.carta = null;
  const abre = P.acto === 1 && !SAVE.acto2;   // ganar al CEO por primera vez abre el Acto 2
  if (abre) SAVE.acto2 = true;
  P.abreActo2 = abre;
  SAVE.record = Math.max(SAVE.record, P.mapa.length); SAVE.victorias++;
  SAVE.run = null; swGuarda();
  swSintonia('win');
  swPantallaFin(true);
}

;
// Fans of Swipe · PINTAR: todo lo que se ve en la partida menos la carta (js/carta.js). El fondo del piso, las manos de CrazyBunny
// en primera persona, el enemigo con su vida y su intención, el mapa de la torre arriba, las reliquias, los dos lados de la carta
// a izquierda y derecha y el marcador de abajo (vida, escudo, caos y tus últimos gestos). Letra pixelada con contorno grueso.
'use strict';
const SW_V = { H: 960, sc: 1, dpr: 1 };
const SW_LETRA = '"Jersey 10", "Courier New", monospace';
const SW_TINTA = '#1a0f1f';
let SW_BOTONES = [];

/* ---------- letra ---------- */
function swLetra(c, tam) { c.font = `${Math.round(tam * 1.5)}px ${SW_LETRA}`; }   // Jersey 10 es estrecha: se agranda para que se lea igual
function swTexto(c, txt, x, y, tam, col = '#fff', alinea = 'center', borde = 5, peso = 700) {
  swLetra(c, tam, peso); c.textAlign = alinea; c.textBaseline = 'middle';
  x = Math.round(x); y = Math.round(y);
  if (borde) {
    // contorno limpio: un trazo oscuro de esquinas rectas y una sombra dura debajo (nada de copias difuminadas)
    c.lineJoin = 'miter'; c.miterLimit = 2.5; c.lineWidth = Math.max(3, borde * 0.95); c.strokeStyle = SW_TINTA;
    c.strokeText(txt, x, y + Math.max(2, Math.round(borde * 0.45))); c.strokeText(txt, x, y);
  }
  c.fillStyle = col; c.fillText(txt, x, y);
}
// como swTexto, pero si no cabe en «max» se hace más pequeño (hasta un 60 %)
function swTextoCabe(c, txt, x, y, tam, max, col, alinea = 'center', borde = 5, peso = 700) {
  let t = tam; swLetra(c, t); while (t > tam * 0.6 && c.measureText(txt).width > max) { t -= 0.5; swLetra(c, t); }
  swTexto(c, txt, x, y, t, col, alinea, borde, peso);
}
// el título dorado de la serie (degradado de amarillo a naranja, contorno grueso y sombra)
function swTitulo(c, txt, x, y, tam) {
  swLetra(c, tam); c.textAlign = 'center'; c.textBaseline = 'middle';
  const b = Math.max(2, Math.round(tam * 0.09)); c.fillStyle = SW_TINTA;
  for (let dy = -b; dy <= b * 2.2; dy += b) for (const dx of [-b, 0, b]) c.fillText(txt, x + dx, y + dy);
  const g = c.createLinearGradient(0, y - tam / 2, 0, y + tam / 2); g.addColorStop(0, '#fff6a0'); g.addColorStop(0.5, '#ffd23a'); g.addColorStop(1, '#ff9a1a');
  c.fillStyle = g; c.fillText(txt, x, y);
}
function swParte(c, txt, max, tam) {
  swLetra(c, tam); const out = [];
  for (const parr of String(txt).split('\n')) {
    let l = '';
    for (const w of parr.split(' ')) { const t = l ? l + ' ' + w : w; if (c.measureText(t).width > max && l) { out.push(l); l = w; } else l = t; }
    if (l) out.push(l);
  }
  return out;
}

/* ---------- paneles pixelados (madera, pergamino, botones) ---------- */
function swPanel(c, x, y, w, h, base = '#8c2a26', luz = '#c2432e', sombra = '#5a1714', p = 3) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  c.fillStyle = SW_TINTA; c.fillRect(x + p, y, w - 2 * p, h); c.fillRect(x, y + p, w, h - 2 * p);
  c.fillStyle = base; c.fillRect(x + p, y + p, w - 2 * p, h - 2 * p);
  c.fillStyle = luz; c.fillRect(x + 2 * p, y + p, w - 4 * p, p);
  c.fillStyle = sombra; c.fillRect(x + 2 * p, y + h - 2 * p, w - 4 * p, p);
}
function swBarra(c, x, y, w, h, v, max, col, fantasma = 0, t = 0) {
  swPanel(c, x, y, w, h, '#2a1830', '#3a2440', '#1a0f1f');
  const iw = w - 12, f = clamp(v / Math.max(1, max), 0, 1), g = clamp(fantasma / Math.max(1, max), 0, f);
  c.fillStyle = col; c.fillRect(x + 6, y + 6, Math.round(iw * (f - g)), h - 12);
  if (g > 0) { c.fillStyle = `rgba(255,255,255,${0.45 + 0.45 * Math.sin(t * 10)})`; c.fillRect(x + 6 + Math.round(iw * (f - g)), y + 6, Math.round(iw * g), h - 12); }
  c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x + 6, y + 6, Math.round(iw * (f - g)), 3);
}

/* ---------- medidas que dependen del alto ---------- */
function swMide() {
  const H = SW_V.H, extra = H - 960;
  SW_V.hud = H - 96;
  SW_V.kc = 0.84;                                // la carta, algo más pequeña, abajo del todo (encima del marcador)
  SW_V.cartaCY = SW_V.hud - 38 - 180 * SW_V.kc;
  SW_V.cartaY = SW_V.cartaCY - 180 * SW_V.kc;    // arriba de la carta
  SW_V.barraE = 158 + extra * 0.25;              // nombre y vida del enemigo
  SW_V.pieE = SW_V.cartaY - 4;                   // el enemigo, entero, de pie justo encima de la carta
  SW_POS.enemigo = [270, SW_V.pieE - 140];
  SW_POS.vida = [96, SW_V.hud + 30]; SW_POS.escudo = [250, SW_V.hud + 30]; SW_POS.caos = [370, SW_V.hud + 30]; SW_POS.oro = [470, 28];
}

/* ---------- el escenario ---------- */
function swPintaFondo(c, zona, t) {
  const H = SW_V.H;
  c.fillStyle = '#120a1c'; c.fillRect(0, 0, 540, H);
  const im = SW_IMG[zona];
  if (im) { const s = Math.ceil(Math.max(540 / im.width, H / im.height)); swDibuja(c, zona, (540 - im.width * s) / 2, (H - im.height * s) / 2, s); }
  // oscurece arriba y abajo para que la carta y el marcador se lean
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(10,5,20,.55)'); g.addColorStop(0.18, 'rgba(10,5,20,0)'); g.addColorStop(0.55, 'rgba(10,5,20,0)'); g.addColorStop(1, 'rgba(10,5,20,.7)');
  c.fillStyle = g; c.fillRect(0, 0, 540, H);
}
// las manos de CrazyBunny: la izquierda (antorcha) se levanta al cubrirse y la derecha (garrote) golpea
function swPintaManos(c, t) {
  const im = SW_IMG.manos; if (!im) return;
  const s = 4, w = im.width, h = im.height, base = SW_V.H - h * s + 40, mitad = Math.floor(w / 2);
  const resp = Math.round(Math.sin(t * 2.2) * 2) * s;
  c.imageSmoothingEnabled = false;
  const izq = SW_FX.manoIzq, der = SW_FX.mano;
  c.save(); c.translate(0, base + resp - izq * 60); c.drawImage(im, 0, 0, mitad, h, 0, 0, mitad * s, h * s); c.restore();
  c.save(); c.translate(mitad * s + der * -40, base - resp - der * 120); c.translate(mitad * s / 2, h * s); c.rotate(-der * 0.5); c.translate(-mitad * s / 2, -h * s);
  c.drawImage(im, mitad, 0, w - mitad, h, 0, 0, (w - mitad) * s, h * s); c.restore();
}
function swEscalaEnemigo(id) { const [w, h] = swTam(id), alto = SW_V.pieE - SW_V.barraE - 40; return clamp(Math.min(Math.floor(alto / h), Math.floor(460 / w)), 3, 7); }
function swPintaEnemigo(c, t, prev) {
  const P = SW_P, C = P && P.C; if (!C) return;
  const id = C.en, s = swEscalaEnemigo(id), [w, h] = swTam(id, s), cx = 270, base = SW_V.pieE;
  const bob = Math.round(Math.sin(t * 2.6) * 1.5) * s, lunge = SW_FX.golpeE < 0 ? -SW_FX.golpeE : 0, empuje = SW_FX.golpeE > 0 ? SW_FX.golpeE : 0;
  const tx = cx + (SW_FX.temblor > 0 ? rand(-1, 1) * SW_FX.temblor * 0.6 : 0);
  // sombra en el suelo
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(cx - w * 0.35, base - 6, w * 0.7, 12);
  // al recibir: se encoge y salta hacia atrás; al atacar: se abalanza hacia la cámara
  c.save(); c.translate(tx, base - empuje * 22 + lunge * 60); const k = 1 + lunge * 0.4; c.scale(k * (1 + empuje * 0.16), k * (1 - empuje * 0.13)); c.rotate((empuje * 0.08) * (Math.sin(t * 50) > 0 ? 1 : -1));
  if (SW_FX.flashE > 0.5) c.filter = 'brightness(3) saturate(0)';
  else if (C.congelado > 0) c.filter = 'hue-rotate(160deg) saturate(.6) brightness(1.25)';
  swDibuja(c, id, -w / 2, -h + bob, s);
  c.filter = 'none'; c.restore();
  if (C.veneno > 0) for (let i = 0; i < 3; i++) { c.fillStyle = '#9cff57'; c.fillRect(Math.round(cx - w / 3 + ((t * 40 + i * 50) % (w * 0.66))), Math.round(base - h * 0.3 - ((t * 60 + i * 37) % 80)), 6, 6); }
  // nombre, vida y lo que va a hacer (la intención va en un globo a la izquierda de la barra)
  const top = base - h - 14 + bob, E = SW_ENEMIGOS[id];
  const yb = SW_V.barraE, bx = 214;
  swTexto(c, tr(E.nombre), bx + 105, yb - 22, 24, E.tipo === 'normal' ? '#ffffff' : E.tipo === 'elite' ? '#ffb13d' : '#ff5a4f');
  const fantasma = prev && prev.enemigo > 0 ? prev.enemigo : 0;
  swBarra(c, bx, yb - 6, 210, 26, C.vida, C.vidaMax, '#e8413a', fantasma, t);
  swTexto(c, `${C.vida}/${C.vidaMax}`, bx + 105, yb + 7, 16);
  if (C.escudo > 0) { swDibujaC(c, 'i-escudo', bx + 232, yb + 7, 2); swTexto(c, String(C.escudo), bx + 232, yb + 8, 15); }
  if (fantasma) swTexto(c, prev.mata ? tr('¡K.O.!') : '-' + fantasma, bx + 105, yb + 40, 26 + Math.sin(t * 10) * 2, prev.mata ? '#ffd84a' : '#ffffff', 'center', 6);
  const I = swIntencion(P), gx = 106, gy = yb + 4;
  swPanel(c, gx, gy - 30, 100, 56, '#f4e6c8', '#fff8e6', '#c8b08a');
  const ix = gx + 26;
  if (I.congelado) swDibujaC(c, 'a-hielo', gx + 50, gy - 2, 2);
  else if (I.aturdido) { for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; c.fillStyle = '#ffd84a'; c.fillRect(Math.round(gx + 50 + Math.cos(a) * 26) - 5, Math.round(gy - 2 + Math.sin(a) * 9) - 5, 10, 10); } swTexto(c, tr('¡ZZZ!'), gx + 50, gy - 1, 20, '#3a2414', 'center', 0); }
  else if (I.carga) {
    // cargando: cuánto daño le llevas este turno contra lo que hace falta para cortarlo
    const hecho = Math.min(I.carga, C.danoTurno + (prev && prev.enemigo > 0 ? prev.enemigo : 0)), parpadea = Math.sin(t * 12) > 0;
    swDibujaC(c, 'a-caos', ix, gy - 2, 2);
    swTexto(c, `${hecho}/${I.carga}`, ix + 44, gy - 1, 20, hecho >= I.carga ? '#4fc25a' : parpadea ? '#ff5a4f' : '#c2432e');
    swTexto(c, tr('¡Córtalo!'), gx + 50, gy + 58, 15, '#ff8a2a', 'center', 4);
  }
  else if (I.atq) { swDibujaC(c, 'i-espada', ix, gy - 2, 2); swTexto(c, I.k > 1 ? `${I.atq}x${I.k}` : String(I.atq), ix + 44, gy - 1, 21, '#ff5a4f'); }
  else if (I.def) { swDibujaC(c, 'i-escudo', ix, gy - 2, 2); swTexto(c, String(I.def), ix + 44, gy - 1, 21, '#9fd4ff'); }
  else if (I.cura) { swDibujaC(c, 'a-cura', ix, gy - 2, 2); swTexto(c, String(I.cura), ix + 44, gy - 1, 21, '#6ee36a'); }
  else if (I.fuerza) { swDibujaC(c, 'a-caos', ix, gy - 2, 2); swTexto(c, '+' + I.fuerza, ix + 44, gy - 1, 21, '#ffb13d'); }
  if (I.txt && !I.congelado) swTexto(c, tr(I.txt), gx + 50, gy + 40, 14, I.cargado ? '#ff5a4f' : '#fff6a0', 'center', 4);
  else if (I.congelado) swTexto(c, tr('Congelado'), gx + 50, gy + 40, 14, '#9fe8ff', 'center', 4);
}

/* ---------- arriba: piso, oro, mapa y reliquias ---------- */
function swPintaArriba(c, t) {
  const P = SW_P;
  swPanel(c, 10, 8, 52, 44, '#3a73c4', '#5a95e6', '#244e8c');
  c.fillStyle = '#fff'; c.fillRect(27, 20, 6, 20); c.fillRect(39, 20, 6, 20);
  SW_BOTONES.push({ id: 'pausa', x: 6, y: 4, w: 60, h: 52 });
  const A = swActoDePiso(P.piso);   // el mapa enseña los 15 pisos del acto en el que estás
  swTexto(c, tr('PISO {n}/{t}', { n: P.piso, t: P.mapa.length > 15 || SAVE.acto2 ? 30 : 15 }), 270, 30, 26);
  swDibujaC(c, 'i-oro', 448, 30, 2); swTexto(c, fmt(P.oro), 470, 31, 24, '#ffd84a', 'left');
  // el mapa de la torre
  const x0 = 270 - (15 * 32) / 2, y = 66;
  for (let k = 0; k < 15; k++) {
    const i = A.desde - 1 + k, x = x0 + k * 32, piso = i + 1, op = P.mapa[i] || ['combate'], hecho = P.camino[i];
    const actual = piso === P.piso, jefe = (hecho || op[0]) === 'jefe' && op.length === 1;
    let icono = jefe ? A.iconoJefe : hecho ? SW_NODOS[hecho].icono : op.length === 1 ? SW_NODOS[op[0]].icono : null;
    if (actual) swPanel(c, x, y - 4 + Math.round(Math.sin(t * 5)) * 2, 30, 34, '#ffd23a', '#fff6a0', '#c88a10');
    else swPanel(c, x, y, 30, 30, piso < P.piso ? '#3a2a40' : '#2a1a34', '#4a3a50', '#1a0f1f');
    c.save(); if (piso < P.piso) c.globalAlpha = 0.55;
    if (icono) swDibujaC(c, icono, x + 15, y + 15 + (actual ? Math.round(Math.sin(t * 5)) * 2 - 2 : 0), 1);
    else swTexto(c, '?', x + 15, y + 16, 16, '#8a7a9a', 'center', 3);
    c.restore();
  }
  // las reliquias
  const rel = P.reliquias;
  rel.forEach((r, i) => {
    const col = Math.floor(i / 7), x = col % 2 ? 484 : 4, yy = 108 + (i % 7) * 54 + (col > 1 ? 27 : 0);
    swDibuja(c, r, x, yy, 2);
    SW_BOTONES.push({ id: 'rel:' + r, x, y: yy, w: 48, h: 48 });
  });
}

/* ---------- los dos lados de la carta ---------- */
function swPintaLados(c, t, lados, carta, inclina) {
  const y0 = SW_V.cartaY + 70;
  for (const [i, L] of lados.entries()) {
    const izq = i === 0, cx = izq ? 74 : 466, hacia = izq ? inclina < -0.15 : inclina > 0.15, aleja = izq ? inclina > 0.15 : inclina < -0.15;
    const k = hacia ? 1 + Math.min(0.15, Math.abs(inclina) * 0.2) : 1;
    c.save(); c.translate(cx, y0); c.scale(k, k); c.globalAlpha = aleja ? 0.45 : 1;
    swDibujaC(c, 'i-flecha', izq ? -2 : 2, 0, 3, izq);
    const icono = L.icono && SW_IMG[L.icono] ? L.icono : null;
    if (icono) swDibujaC(c, icono, 0, 66, 4);
    const col = L.bloqueado ? '#ff8a80' : hacia ? '#ffd84a' : swEsAtaque(L) ? '#ff7a6e' : '#ffffff';   // los ataques, en rojo
    const ANCHO = 122;   // lo que cabe a cada lado de la carta
    const nom = swParte(c, (tr(L.nombre) + (L.mas ? '+' : '')).toUpperCase(), ANCHO, 19);
    nom.slice(0, 2).forEach((l, j) => swTextoCabe(c, l, 0, 114 + j * 28, 19, ANCHO, col));
    let yy = 114 + Math.min(2, nom.length) * 28 + 2;
    const lineas = L.bloqueado ? [L.porque] : swLineas(SW_P, carta, L);
    for (const ln of lineas) for (const l of swParte(c, ln, ANCHO, 15)) { swTextoCabe(c, l, 0, yy, 15, ANCHO, L.bloqueado ? '#ff8a80' : '#fff6d8', 'center', 4); yy += 23; }
    c.restore();
    SW_BOTONES.push({ id: izq ? 'lado:L' : 'lado:R', x: cx - 66, y: y0 - 30, w: 132, h: 260 });
  }
}

/* ---------- abajo: el marcador ---------- */
function swPintaMarcador(c, t, prev) {
  const P = SW_P, y = SW_V.hud, C = P.C;
  swPanel(c, -6, y, 552, 104);
  const vx = 20;
  swDibujaC(c, 'i-vida', vx + 14, y + 30, 3);
  swBarra(c, vx + 36, y + 16, 150, 28, P.vida, P.vidaMax, '#e8413a', prev && prev.vida < 0 ? -prev.vida : 0, t);
  swTexto(c, `${Math.max(0, P.vida)}/${P.vidaMax}`, vx + 111, y + 31, 17);
  if (prev && prev.vida) swTexto(c, (prev.vida > 0 ? '+' : '') + prev.vida, vx + 111, y + 64, 20, prev.vida > 0 ? '#6ee36a' : '#ff5a4f');
  if (C) {
    swDibujaC(c, 'i-escudo', 236, y + 30, 3); swTexto(c, String(C.escudoJ), 268, y + 31, 24, '#9fd4ff', 'left');
    if (prev && prev.escudo) swTexto(c, '+' + prev.escudo, 252, y + 64, 20, '#9fd4ff');
    for (let i = 0; i < SW_CFG.caosMax; i++) { c.save(); c.globalAlpha = i < C.caos ? 1 : 0.25; swDibujaC(c, 'i-caos', 326 + i * 30, y + 30, 2); c.restore(); }
    if (prev && prev.caos) swTexto(c, (prev.caos > 0 ? '+' : '') + prev.caos, 356, y + 64, 20, prev.caos > 0 ? '#ffb13d' : '#ff8a80');
    // tus últimos gestos (para los combos)
    const h = C.hist.padStart(3, ' ');
    for (let i = 0; i < 3; i++) {
      const x = 428 + i * 34; swPanel(c, x, y + 14, 32, 32, '#2a1830', '#3a2440', '#1a0f1f');
      if (h[i] !== ' ') swDibujaC(c, 'i-flecha', x + 16, y + 30, 1, h[i] === 'L');
    }
    swTexto(c, tr('COMBO'), 479, y + 64, 14, '#fff6a0', 'center', 4);
  } else {
    swTexto(c, tr('Mazo: {n} cartas', { n: P.mazo.length }), 300, y + 31, 18, '#fff6d8', 'left');
    SW_BOTONES.push({ id: 'mazo', x: 290, y, w: 240, h: 60 });
  }
  if (prev && prev.oro) swTexto(c, (prev.oro > 0 ? '+' : '') + prev.oro, 470, 66 + 44, 20, prev.oro > 0 ? '#ffd84a' : '#ff8a80', 'left');
}

/* ---------- la capa de efectos ---------- */
function swPintaEfectos(c, t) {
  for (const p of SW_FX.parts) { c.globalAlpha = 1 - p.t / p.vida; c.fillStyle = p.col; c.fillRect(Math.round(p.x), Math.round(p.y), p.lado, p.lado); }
  c.globalAlpha = 1;
  swPintaGolpes(c, t);
  // los números: revientan grandes, rebotan y suben
  for (const n of SW_FX.nums) {
    const k = n.t / n.vida, pop = n.grande ? 1 + Math.max(0, 1 - n.t * 7) * (n.enorme ? 1.6 : 1) : 1;
    c.save(); c.globalAlpha = 1 - k * k; c.translate(n.x, n.y - k * 70 - (n.grande ? Math.sin(Math.min(1, n.t * 5) * Math.PI) * 26 : 0)); c.rotate(n.grande ? n.rot : 0); c.scale(pop, pop);
    swTexto(c, n.txt, 0, 0, n.enorme ? 64 : n.grande ? 46 : 28, n.col, 'center', n.enorme ? 10 : 7); c.restore();
  }
  c.globalAlpha = 1;
  SW_FX.avisos.forEach((a, i) => {
    const k = a.t / 1.5, esc = a.t < 0.15 ? a.t / 0.15 : 1; c.save(); c.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1;
    c.translate(270, SW_V.cartaY - 36 - i * 40); c.scale(esc, esc); swTexto(c, a.txt, 0, 0, 30, a.col, 'center', 7); c.restore();
  });
  if (SW_FX.rojo > 0) { c.fillStyle = `rgba(220,30,30,${SW_FX.rojo * 0.35})`; c.fillRect(0, 0, 540, SW_V.H); }
  if (SW_FX.hielo > 0) { c.fillStyle = `rgba(160,230,255,${SW_FX.hielo * 0.25})`; c.fillRect(0, 0, 540, SW_V.H); }
}

/* ---------- toda la partida ---------- */
function swPintaPartida(c, t, dt) {
  const P = SW_P; SW_BOTONES = [];
  const sacude = SW_FX.temblor > 0 ? [rand(-1, 1) * SW_FX.temblor * 0.4, rand(-1, 1) * SW_FX.temblor * 0.4] : [0, 0];
  c.save(); c.translate(...sacude);
  const z = 1 + SW_FX.zoom * 0.07, ez = SW_POS.enemigo[1];   // el zoom del golpe, hacia el enemigo
  c.translate(270, ez); c.scale(z, z); c.translate(-270, -ez);
  swPintaFondo(c, swZona(P.piso), t);
  const prev = swPrevisionActual();
  swPintaEnemigo(c, t, prev);
  if (!P.C && P.carta) swPintaTituloNodo(c, t);
  swPintaManos(c, t);
  c.restore();
  swPintaArriba(c, t);
  swPintaProxima(c, t);
  if (P.carta) swPintaLados(c, t, swLados(P, P.carta), P.carta, SW_G.x / 120);
  if (P.carta || SW_G.sale) swPintaCarta(c, t, dt);
  if (!P.carta && !SW_G.sale && P.fase === 'enemigo') swTexto(c, tr('Turno del enemigo…'), 270, SW_V.cartaCY, 24, '#fff6a0');
  swPintaMecha(c, t);
  swPintaFrenesi(c, t);
  swPintaMarcador(c, t, prev);
  swPintaEstallido(c, t);
  if (prev && prev.combo) swTexto(c, tr('¡COMBO! {n}', { n: tr(prev.combo) }), 270, SW_V.cartaY - 24, 24 + Math.sin(t * 10), '#ffd84a', 'center', 6);
  else if (prev && prev.corta) swTexto(c, tr('¡LE CORTAS EL GOLPE!'), 270, SW_V.cartaY - 24, 24 + Math.sin(t * 12), '#4fc25a', 'center', 6);
  swPintaEfectos(c, t);
}
// fuera de combate: el nombre de lo que hay en el piso, grande, donde estaría el enemigo
function swPintaTituloNodo(c, t) {
  const P = SW_P, n = SW_NODOS[P.nodo] || null;
  const y = SW_V.pieE - 150;
  if (n) { swDibujaC(c, n.icono, 270, y - 50 + Math.round(Math.sin(t * 3) * 2) * 3, 6); swTitulo(c, tr(n.nombre).toUpperCase(), 270, y + 60, 44); }
  else if (P.nodo === 'cruce') { swTitulo(c, tr('ELIGE CAMINO'), 270, y + 40, 44); }
  else if (P.nodo === 'inicio') { swTitulo(c, tr('LA TORRE'), 270, y, 52); swTexto(c, tr('de Microblizz'), 270, y + 46, 26, '#fff6d8'); }
}

/* ---------- la mecha (el tiempo de cada carta en combate) y el frenesí ---------- */
function swPintaMecha(c, t) {
  const P = SW_P, C = P.C; if (!C) return;
  if (P.carta && P.fase === 'carta' && !SW_G.sale) {
    const k = clamp(SW_MECHA.t / (SW_MECHA.max || SW_CFG.mecha), 0, 1), y = SW_V.cartaCY + 180 * SW_V.kc + 6, w = 230;
    swPanel(c, 270 - w / 2 - 6, y, w + 12, 20, '#2a1830', '#3a2440', '#1a0f1f');
    const urge = k < 0.3;
    c.fillStyle = urge ? (Math.sin(t * 24) > 0 ? '#ff5a4f' : '#ffd84a') : '#ffb13d';
    c.fillRect(270 - w / 2, y + 6, Math.round(w * k), 8);
    // la chispa de la mecha
    const cx = 270 - w / 2 + w * k; c.fillStyle = '#fff6a0'; c.fillRect(Math.round(cx) - 3, y + 3 + (Math.sin(t * 40) > 0 ? 0 : 3), 6, 6);
  }
  // la racha: 4 llamitas que se encienden antes del frenesí
  // a la derecha de la carta, encima del marcador, sin pisar la mecha
  const fr = C.racha >= SW_CFG.frenesi, yr = SW_V.hud - 22;
  if (!fr) {
    for (let i = 0; i < SW_CFG.frenesi; i++) {
      const on = i < C.racha, x = 416 + i * 28;
      c.fillStyle = SW_TINTA; c.fillRect(x - 2, yr - 12, 22, 24);
      c.fillStyle = on ? (i === C.racha - 1 && Math.sin(t * 16) > 0 ? '#fff6a0' : '#ff8a2a') : '#3a2440'; c.fillRect(x, yr - 10, 18, 20);
      if (on) { c.fillStyle = '#ffd84a'; c.fillRect(x + 6, yr - 4, 6, 10); }
    }
    if (C.racha >= 1) swTexto(c, tr('RACHA'), 470, yr - 26, 16, '#fff6a0', 'center', 5);
  }
}
/* ---------- el FRENESÍ: la pantalla arde ---------- */
function swLlama(c, x, base, alto, t, sem) {
  // una lengua de fuego pixelada (columnas de 6 px: rojo abajo, naranja, amarillo y punta blanca)
  const capas = [['#b3200f', 1], ['#ff5a1f', 0.8], ['#ffb13d', 0.55], ['#fff2a0', 0.28]];
  for (const [col, f] of capas) {
    const h = Math.round((alto * f * (0.75 + 0.25 * Math.sin(t * 11 + sem))) / 6) * 6;
    c.fillStyle = col; c.fillRect(x, base - h, 12, h);
  }
}
function swPintaFrenesi(c, t) {
  const F = SW_FX, H = SW_V.H, P = SW_P, C = P && P.C;
  const ardor = F.calor, racha = C ? C.racha : 0;
  if (ardor > 0) {
    // calor: el borde de la pantalla se pone naranja y late
    const g = c.createRadialGradient(270, H * 0.45, H * 0.25, 270, H * 0.45, H * 0.75);
    g.addColorStop(0, 'rgba(255,90,20,0)'); g.addColorStop(1, `rgba(255,70,10,${(0.38 + 0.12 * Math.sin(t * 8)) * ardor})`);
    c.fillStyle = g; c.fillRect(0, 0, 540, H);
    // llamas por abajo (detrás del marcador) y por los lados; crecen con la racha
    const extra = Math.min(1.8, 1 + (racha - SW_CFG.frenesi) * 0.15), alto = 70 * ardor * extra;
    for (let x = -6; x < 546; x += 12) swLlama(c, x, SW_V.hud + 6, alto * (0.6 + 0.4 * Math.abs(Math.sin(x * 0.07))), t, x * 0.3);
    c.save(); c.translate(0, 0);
    for (let y = 120; y < SW_V.hud; y += 12) {
      const a = alto * 0.55 * (0.5 + 0.5 * Math.abs(Math.sin(y * 0.05 + t * 2)));
      c.save(); c.translate(0, y); c.rotate(Math.PI / 2); swLlama(c, 0, 0, a, t, y); c.restore();
      c.save(); c.translate(540, y + 12); c.rotate(-Math.PI / 2); swLlama(c, 0, 0, a, t, y + 9); c.restore();
    }
    c.restore();
    // las brasas que suben
    for (const b of F.brasas) { c.globalAlpha = 1 - b.t / b.vida; c.fillStyle = b.col; c.fillRect(Math.round(b.x / 3) * 3, Math.round(b.y / 3) * 3, b.lado, b.lado); }
    c.globalAlpha = 1;
    // el letrero de siempre mientras dura
    if (C && racha >= SW_CFG.frenesi && F.estallido < 0.55) {
      c.save(); c.translate(270, SW_V.barraE + 66); const k = 1 + 0.06 * Math.sin(t * 14); c.scale(k, k);
      swTituloFuego(c, tr('¡FRENESÍ! x{n}', { n: racha }), 0, 0, 30); c.restore();
    }
  }
}
// la entrada en FRENESÍ (encima de todo): onda de choque, destello y el letrero gigante
function swPintaEstallido(c, t) {
  const F = SW_FX, H = SW_V.H;
  if (F.humo > 0) { for (let i = 0; i < 14; i++) { c.globalAlpha = F.humo * 0.5; c.fillStyle = i % 2 ? '#5a4a66' : '#3a2e44'; const s = 18 + (1 - F.humo) * 40; c.fillRect(i * 40 + Math.sin(i) * 10, SW_V.hud - 30 - (1 - F.humo) * 80 - (i % 3) * 14, s, s); } c.globalAlpha = 1; }
  // la onda de choque al entrar: un anillo de píxeles que se abre
  if (F.onda > 0) {
    const r = F.onda * 620, n = 64; c.globalAlpha = 1 - F.onda;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; c.fillStyle = i % 2 ? '#fff6a0' : '#ff8a2a'; c.fillRect(Math.round(270 + Math.cos(a) * r) - 9, Math.round(SW_V.cartaCY + Math.sin(a) * r) - 9, 18, 18); }
    c.globalAlpha = 1;
  }
  // el estallido: destello blanco y el letrero gigante que cae y rebota
  if (F.estallido > 0) {
    const e = F.estallido, tt = 1 - e;   // tt va de 0 a 1
    if (tt < 0.15) { c.fillStyle = `rgba(255,240,200,${(1 - tt / 0.15) * 0.85})`; c.fillRect(0, 0, 540, H); }
    const caida = tt < 0.18 ? 3.2 - (tt / 0.18) * 2.2 : 1 + Math.sin((tt - 0.18) * 30) * 0.08 * Math.max(0, 1 - (tt - 0.18) * 3);
    c.save(); c.globalAlpha = tt > 0.8 ? (1 - tt) * 5 : 1;
    c.translate(270, SW_POS.enemigo[1] - 20); c.rotate(-0.08 + Math.sin(tt * 20) * 0.02 * e); c.scale(caida, caida);
    swTituloFuego(c, tr('¡FRENESÍ!'), 0, 0, 76);
    swTexto(c, tr('x{n} daño · x{m} oro', { n: SW_CFG.frenesiDano, m: SW_CFG.frenesiOro }), 0, 62, 24, '#fff6a0', 'center', 6);
    c.restore();
  }
}
// letras de fuego: degradado de amarillo a rojo, contorno grueso y sombra roja
function swTituloFuego(c, txt, x, y, tam) {
  swLetra(c, tam); c.textAlign = 'center'; c.textBaseline = 'middle';
  const b = Math.max(2, Math.round(tam * 0.08));
  c.fillStyle = '#7a1408'; for (const [dx, dy] of [[0, b * 3], [b, b * 3], [-b, b * 3]]) c.fillText(txt, x + dx, y + dy);
  c.fillStyle = SW_TINTA; for (let dy = -b; dy <= b * 2; dy += b) for (const dx of [-b, 0, b]) c.fillText(txt, x + dx, y + dy);
  const g = c.createLinearGradient(0, y - tam / 2, 0, y + tam / 2); g.addColorStop(0, '#fffbd0'); g.addColorStop(0.35, '#ffd23a'); g.addColorStop(0.7, '#ff7a1a'); g.addColorStop(1, '#e8301a');
  c.fillStyle = g; c.fillText(txt, x, y);
}

/* ---------- los golpes: tajos, estrellas de impacto, zarpazos, escudo, K.O. y el contador ---------- */
// una línea gorda de píxeles entre dos puntos (para los tajos y zarpazos)
function swLineaPx(c, x0, y0, x1, y1, grueso, col) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); c.fillStyle = col;
  for (let i = 0; i <= n; i++) { const k = i / n, g = Math.max(3, grueso * Math.sin(k * Math.PI)); c.fillRect(Math.round((x0 + (x1 - x0) * k - g / 2) / 3) * 3, Math.round((y0 + (y1 - y0) * k - g / 2) / 3) * 3, g, g); }
}
function swPintaGolpes(c, t) {
  const F = SW_FX;
  for (const s of F.tajos) {
    if (s.t < 0) continue;
    const k = s.t / s.vida, avance = Math.min(1, 0.45 + k * 4), dx = Math.cos(s.ang), dy = Math.sin(s.ang), L = s.largo;
    const ax = s.x - dx * L / 2, ay = s.y - dy * L / 2, bx = ax + dx * L * avance, by = ay + dy * L * avance;
    const g = 44 * (1 - k * 0.8);
    c.globalAlpha = 1 - k * 0.6;
    swLineaPx(c, ax, ay, bx, by, g + 24, SW_TINTA); swLineaPx(c, ax, ay, bx, by, g + 14, s.col[2]); swLineaPx(c, ax, ay, bx, by, g + 6, s.col[1]); swLineaPx(c, ax, ay, bx, by, g * 0.5, s.col[0]);
  }
  for (const e of F.estrellas) {
    const k = e.t / e.vida, r = e.r * (0.4 + k * 0.9); c.globalAlpha = 1 - k;
    for (const [col, f] of [['#ff8a2a', 1], ['#fff6a0', 0.7], ['#ffffff', 0.42]]) {
      c.fillStyle = col; c.beginPath();
      for (let i = 0; i < e.puntas * 2; i++) { const a = (i / (e.puntas * 2)) * Math.PI * 2 + e.x, rr = (i % 2 ? r * 0.38 : r) * f; c.lineTo(Math.round((e.x + Math.cos(a) * rr) / 4) * 4, Math.round((e.y + Math.sin(a) * rr) / 4) * 4); }
      c.closePath(); c.fill();
    }
  }
  for (const z of F.zarpazos) {
    if (z.t < 0) continue;
    const k = z.t / z.vida, av = Math.min(1, 0.4 + k * 5), L = SW_V.H * 0.55;
    c.globalAlpha = 1 - k * 0.7;
    const x0 = z.x + 90, y0 = z.y - L * 0.3, x1 = x0 - 180 * av, y1 = y0 + L * av;
    swLineaPx(c, x0, y0, x1, y1, 46 * (1 - k * 0.5), '#5a0606'); swLineaPx(c, x0, y0, x1, y1, 32 * (1 - k * 0.5), '#e8301a'); swLineaPx(c, x0, y0, x1, y1, 12, '#ffd0c0');
  }
  c.globalAlpha = 1;
  // el escudo: un muro de hexágonos azules delante de la cámara
  if (F.escudoFx > 0) {
    c.globalAlpha = F.escudoFx * 0.6;
    for (let y = SW_V.cartaY - 110; y < SW_V.cartaY + 90; y += 36) for (let x = 30 + ((y / 36) % 2) * 18; x < 520; x += 36) {
      c.fillStyle = '#3f8cff'; c.fillRect(x - 15, y - 15, 30, 30); c.fillStyle = '#9fe8ff'; c.fillRect(x - 11, y - 11, 22, 22); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(x - 11, y - 11, 22, 5);
    }
    c.globalAlpha = 1;
  }
  // K.O.: el enemigo sale volando dando vueltas y un sello gigante
  if (F.ko) {
    const k = F.ko.t, s = F.ko.s, [w, h] = swTam(F.ko.id, s), [ex, ey] = SW_POS.enemigo;
    c.save(); c.globalAlpha = Math.max(0, 1 - k * 0.9); c.translate(ex + k * 380, ey - k * 520 + k * k * 300); c.rotate(k * 9); const e = Math.max(0.2, 1 - k * 0.6); c.scale(e, e);
    c.filter = k < 0.12 ? 'brightness(4) saturate(0)' : 'none'; swDibuja(c, F.ko.id, -w / 2, -h / 2, s); c.filter = 'none'; c.restore();
    const sello = k < 0.12 ? 2.4 - k * 11 : 1 + Math.sin(k * 30) * 0.04 * Math.max(0, 1 - k);
    c.save(); c.globalAlpha = k > 0.85 ? (1.1 - k) * 4 : 1; c.translate(270, ey - 10); c.rotate(-0.12); c.scale(sello, sello);
    swTituloFuego(c, tr('¡K.O.!'), 0, 0, 110); c.restore();
  }
  // el contador de golpes seguidos
  if (F.cuenta.n >= 2 && F.cuenta.t < 1.1) {
    const pop = 1 + Math.max(0, 0.6 - F.cuenta.t * 4);
    c.save(); c.globalAlpha = F.cuenta.t > 0.8 ? (1.1 - F.cuenta.t) * 3.3 : 1; c.translate(420, SW_POS.enemigo[1] - 120); c.rotate(0.12); c.scale(pop, pop);
    swTituloFuego(c, tr('{n} GOLPES', { n: F.cuenta.n }), 0, 0, 40); c.restore();
  }
}

/* ---------- la siguiente carta (pequeña, a la derecha, para poder planear) ---------- */
function swPintaProxima(c, t) {
  const P = SW_P; if (!P.C || P.fase === 'fin') return;
  const sig = swProximaCarta(P); if (!sig) return;
  const D = SW_CARTAS[sig.id], arte = sig.giro ? [D.arte[1], D.arte[0]] : D.arte;
  const w = 92, h = 104, x = 540 - w - 6, y = SW_V.barraE + 58;
  c.save(); c.globalAlpha = 0.95;
  swPanel(c, x, y, w, h, '#6b4424', '#8a5a30', '#3e2612', 3);
  swPanel(c, x + 6, y + 6, w - 12, h - 12, '#f4e6c8', '#fff8e6', '#d8c49a', 3);
  swTexto(c, tr('SIGUIENTE'), x + w / 2, y - 10, 14, '#fff6a0', 'center', 4);
  swDibujaC(c, arte[0], x + 26, y + 38, 2); swDibujaC(c, arte[1], x + w - 26, y + 38, 2);
  c.fillStyle = '#c8b08a'; c.fillRect(x + w / 2 - 1, y + 18, 2, 40);
  swTextoCabe(c, swNombreCarta(sig.id, sig.mejor), x + w / 2, y + 80, 13, w - 16, '#3a2414', 'center', 0);
  c.restore();
}

;
// Fans of Swipe · CARTA: la carta del centro y el gesto de deslizarla. Arrastrar con el dedo (o el ratón) la inclina hacia
// un lado y enseña la previsión de ese lado; al soltar lejos (o con un tirón rápido) sale volando hacia ese lado y se elige.
// También vale tocar uno de los dos lados o usar las flechas del teclado. La siguiente carta cae desde arriba.
'use strict';
const SW_G = { x: 0, y: 0, arrastra: false, x0: 0, y0: 0, t0: 0, vx: 0, ux: 0, ut: 0, sale: 0, dir: 0, entra: 1, carta: null, prevL: null, prevR: null };
const SW_UMBRAL = 105;

// la previsión del lado hacia el que se inclina la carta (se calcula una vez por carta y lado)
function swPrevisionActual() {
  const P = SW_P; if (!P || !P.carta || P.fase !== 'carta') return null;
  if (SW_G.carta !== P.carta) { SW_G.carta = P.carta; SW_G.prevL = SW_G.prevR = undefined; SW_G.entra = 0; SW_G.x = 0; SW_G.sale = 0; }
  const k = SW_G.x / SW_UMBRAL;
  if (Math.abs(k) < 0.25) return null;
  if (k < 0) { if (SW_G.prevL === undefined) SW_G.prevL = swPrevision(P, P.carta, 'L'); return SW_G.prevL; }
  if (SW_G.prevR === undefined) SW_G.prevR = swPrevision(P, P.carta, 'R');
  return SW_G.prevR;
}

/* ---------- el gesto ---------- */
function swCartaDentro(lx, ly) { return Math.abs(lx - 270 - SW_G.x) < 135 * SW_V.kc + 24 && ly > SW_V.cartaY - 24 && ly < SW_V.cartaY + 360 * SW_V.kc + 20; }
function swEmpiezaArrastre(lx, ly) {
  if (!SW_P || !SW_P.carta || SW_P.fase !== 'carta' || SW_G.sale) return false;
  if (!swCartaDentro(lx, ly)) return false;
  Object.assign(SW_G, { arrastra: true, x0: lx - SW_G.x, y0: ly, t0: performance.now(), ux: lx, ut: performance.now(), vx: 0 });
  return true;
}
function swMueveArrastre(lx, ly) {
  if (!SW_G.arrastra) return;
  const ahora = performance.now(), dt = Math.max(1, ahora - SW_G.ut);
  SW_G.vx = SW_G.vx * 0.6 + ((lx - SW_G.ux) / dt) * 0.4; SW_G.ux = lx; SW_G.ut = ahora;
  SW_G.x = lx - SW_G.x0; SW_G.y = clamp((ly - SW_G.y0) * 0.25, -20, 30);
}
function swSueltaArrastre() {
  if (!SW_G.arrastra) return;
  SW_G.arrastra = false;
  const rapido = Math.abs(SW_G.vx) > 0.7 && Math.abs(SW_G.x) > 30;
  if (Math.abs(SW_G.x) > SW_UMBRAL || rapido) swLanza(SW_G.x < 0 || (rapido && SW_G.vx < 0) ? 'L' : 'R');
}
// intentar elegir un lado: si se puede, la carta sale volando; si no, vuelve con un meneo
function swLanza(lado) {
  const P = SW_P; if (!P || !P.carta || P.fase !== 'carta' || SW_G.sale) return;
  const L = swLados(P, P.carta)[lado === 'L' ? 0 : 1];
  if (L.bloqueado) { play('swNoVale'); swAviso(L.porque, '#ff5a4f'); SW_G.x = lado === 'L' ? 24 : -24; return; }
  SW_G.dir = lado === 'L' ? -1 : 1; SW_G.sale = 0.001;
  SW_G.cartaSale = P.carta;
  swElige(lado);
}

/* ---------- dibujarla ---------- */
function swPintaCarta(c, t, dt) {
  const P = SW_P;
  // animaciones: entrar cayendo, volver al centro al soltar, salir volando
  SW_G.entra = Math.min(1, SW_G.entra + dt * 4.5);
  if (!SW_G.arrastra && !SW_G.sale) { SW_G.x *= Math.pow(0.0005, dt); SW_G.y *= Math.pow(0.0005, dt); if (Math.abs(SW_G.x) < 0.5) SW_G.x = 0; }
  if (SW_G.sale) { SW_G.sale += dt * 3.2; if (SW_G.sale >= 1) { SW_G.sale = 0; SW_G.x = 0; SW_G.y = 0; SW_G.entra = 0; } }
  const carta = SW_G.sale ? SW_G.cartaSale : P.carta; if (!carta) return;
  let x = SW_G.x, y = SW_G.y, rot = SW_G.x / 700, alfa = 1;
  if (SW_G.sale) { const k = SW_G.sale; x = SW_G.dir * (SW_UMBRAL + k * 520); y = k * 60; rot = SW_G.dir * (0.18 + k * 0.6); alfa = 1 - k * 0.6; }
  else { const e = 1 - Math.pow(1 - SW_G.entra, 3); y += (1 - e) * -420; rot += (1 - e) * 0.3; alfa = Math.min(1, SW_G.entra * 2); }
  c.save(); c.globalAlpha = alfa;
  // al salir volando deja estelas (líneas de velocidad) detrás
  if (SW_G.sale) { const k = SW_G.sale; for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.55)' : 'rgba(255,216,74,.6)'; const ly = SW_V.cartaCY - 120 + i * 40 + k * 40, lx = 270 + x - SW_G.dir * (150 + i * 9), largo = 140 + i * 22; c.fillRect(Math.round(SW_G.dir > 0 ? lx - largo : lx), Math.round(ly), largo, 6); } }
  c.translate(270 + x, SW_V.cartaCY + y); c.rotate(rot); c.scale(SW_V.kc, SW_V.kc);
  swDibujaCartaEn(c, P, carta, t, Math.abs(SW_G.x) > 20 ? Math.sign(SW_G.x) : 0);
  c.restore();
}
// la carta centrada en (0,0): marco de pergamino, título, dibujo y texto
function swDibujaCartaEn(c, P, carta, t, inclina) {
  const A = swAspecto(P, carta), W = 270, Hh = 360;
  // sombra
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-W / 2 + 10, -Hh / 2 + 14, W, Hh);
  if (SW_FX.calor > 0 && P.C && carta.tipo === 'accion') {
    const p = 6 + Math.round((2 + 2 * Math.sin(t * 12)) / 2) * 6;
    c.globalAlpha *= SW_FX.calor;
    c.fillStyle = '#ff5a1f'; c.fillRect(-W / 2 - p, -Hh / 2 - p, W + 2 * p, Hh + 2 * p);
    c.fillStyle = '#ffd84a'; c.fillRect(-W / 2 - p / 2, -Hh / 2 - p / 2, W + p, Hh + p);
    for (let x = -W / 2; x < W / 2; x += 12) swLlama(c, x, -Hh / 2 - p + 6, 26 + 18 * Math.abs(Math.sin(x * 0.11 + t * 3)), t, x);
    c.globalAlpha /= SW_FX.calor;
  }
  // cada tipo de carta tiene su marco (combate, evento, tienda…); si aún no ha llegado su dibujo, el marco común
  const marco = 'carta-' + (SW_MARCO[carta.tipo] || 'combate');
  if (SW_IMG[marco]) swDibujaC(c, marco, 0, 0, 3);
  else if (SW_IMG.carta) swDibujaC(c, 'carta', 0, 0, 3);
  else { swPanel(c, -W / 2, -Hh / 2, W, Hh, '#6b4424', '#8a5a30', '#3e2612', 6); swPanel(c, -W / 2 + 18, -Hh / 2 + 18, W - 36, Hh - 36, '#f4e6c8', '#fff8e6', '#d8c49a', 3); }
  // la cinta del título, del color de la rareza
  const col = A.rareza != null ? SW_RAREZAS[A.rareza].col : '#c2432e';
  swPanel(c, -112, -Hh / 2 + 22, 224, 40, col, 'rgba(255,255,255,.35)', 'rgba(0,0,0,.25)');
  const tt = swParte(c, A.titulo.toUpperCase(), 206, 20);
  swTexto(c, tt[0] || '', 0, -Hh / 2 + 43, tt[0] && tt[0].length > 16 ? 17 : 20);
  if (A.etiqueta) swTexto(c, A.etiqueta, 0, -Hh / 2 + 76, 14, '#c2432e', 'center', 0);
  let y = -Hh / 2 + 78 + (A.etiqueta && !A.iconos ? 14 : 0);   // con etiqueta, el dibujo baja un poco para no taparla
  if (A.iconos) {
    // las dos acciones: izquierda y derecha, con su flecha
    const [a, b] = A.iconos;
    const lx = -58, rx = 58, yy = y + 68;
    if (carta.tipo === 'accion') {   // el lado que ataca lleva un fondo rojo
      const [LL, RR] = swLados(P, carta);
      for (const [S, x] of [[LL, lx], [RR, rx]]) if (swEsAtaque(S)) { c.fillStyle = 'rgba(232,65,58,.22)'; c.fillRect(x - 54, yy - 54, 108, 128); c.fillStyle = '#e8413a'; c.fillRect(x - 54, yy - 54, 108, 5); }
    }
    c.save(); c.globalAlpha = inclina > 0 ? 0.4 : 1; swDibujaC(c, a, lx, yy, 5); swDibujaC(c, 'i-flecha', lx, yy + 70, 2, true); c.restore();
    c.save(); c.globalAlpha = inclina < 0 ? 0.4 : 1; swDibujaC(c, b, rx, yy, 5); swDibujaC(c, 'i-flecha', rx, yy + 70, 2); c.restore();
    c.fillStyle = '#c8b08a'; c.fillRect(-2, yy - 54, 4, 128);
    if (carta.tipo === 'accion') {
      const [L, R] = swLados(P, carta);
      if (L.coste) { swDibujaC(c, 'i-caos', lx - 46, yy - 44, 2); swTexto(c, String(L.coste), lx - 30, yy - 36, 18, '#ffb13d', 'center', 4); }
      if (R.coste) { swDibujaC(c, 'i-caos', rx + 46, yy - 44, 2); swTexto(c, String(R.coste), rx + 62, yy - 36, 18, '#ffb13d', 'center', 4); }
      // el nombre de cada acción bajo su dibujo: en una o dos líneas, sin pisar al de al lado
      for (const [S, x] of [[L, lx], [R, rx]]) {
        const ls = swParte(c, tr(S.nombre) + (S.mas ? '+' : ''), 104, 15).slice(0, 2);
        ls.forEach((l, i) => swTextoCabe(c, l, x, yy + 100 + i * 23 - (ls.length - 1) * 8, 15, 104, '#3a2414', 'center', 0));
      }
    }
    y = yy + 122;
  } else if (A.reliquia) {
    swDibujaC(c, A.reliquia, 0, y + 78 + Math.round(Math.sin(t * 3) * 2) * 2, 6);
    y += 160;
  } else if (A.arte) {
    // si con el dibujo grande no cabe el texto entero, el dibujo se pinta un poco más pequeño
    let k = 3; if (A.texto && !swTextoEntra(c, A.texto, Hh / 2 - 32 - (y + swTam(A.arte, 3)[1] + 20)).cabe) k = 2;
    const [w, h] = swTam(A.arte, k);
    swPanel(c, -w / 2 - 6, y - 4, w + 12, h + 12, SW_TINTA, SW_TINTA, SW_TINTA, 3);
    swDibuja(c, A.arte, -w / 2, y + 2, k);
    y += h + 20;
  }
  if (A.texto) {
    // las cartas de acción (dos dibujos) aprovechan hasta el borde; las demás dejan más margen por sus marcos gruesos
    const T = A.iconos ? swTextoEntra(c, A.texto, Hh / 2 - 24 - y, 220) : swTextoEntra(c, A.texto, Hh / 2 - 32 - y);
    T.lineas.slice(0, T.caben).forEach((l, i) => swTexto(c, l, 0, y + 8 + i * T.paso, T.tam, '#3a2414', 'center', 0, 600));
  }
}
// el texto de la carta, entero: prueba de la letra más grande a la más pequeña hasta que quepa en el sitio que queda
// (si ni con la más pequeña cabe todo, .cabe es false y se pinta lo que entre)
function swTextoEntra(c, txt, sitio, ancho = 212) {
  let r = null;
  for (const [tam, paso] of [[16, 24], [15, 23], [14, 22], [13, 20], [13, 17]]) {   // la última, con las líneas más juntas
    const lineas = swParte(c, txt, ancho, tam), caben = Math.max(1, Math.floor((sitio + paso - tam) / paso));
    r = { tam, paso, lineas, caben: Math.min(caben, lineas.length), cabe: caben >= lineas.length };
    if (r.cabe) return r;
  }
  return r;
}

;
// Fans of Swipe · PANTALLAS: lo que va en HTML encima del canvas. La portada (Jugar o Seguir, Cómo se juega, Reliquias, Opciones),
// la pausa, el final de la subida, tu mazo, la colección de reliquias y las opciones. La portada se pinta en el canvas (swPintaPortada).
'use strict';
const SW_PANT = { actual: 'titulo', pausa: false };
const swH = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
function swIrA(p) {
  SW_PANT.actual = p; SW_PANT.pausa = false;
  $('#sw-titulo').hidden = p !== 'titulo';
  swCierraModal();
  if (p === 'titulo') { swMusica('menu'); swPortadaBotones(); }
}
function swPortadaBotones() {
  const hay = !!SAVE.run;
  $('#sw-seguir').hidden = !hay;
  $('#sw-jugar').textContent = hay ? tr('NUEVA SUBIDA') : tr('JUGAR');
  $('#sw-jugar').classList.toggle('sw-enorme', !hay);
  $('#sw-atajo').hidden = !SAVE.acto2;   // el Acto 2 abierto: se puede empezar directamente en él (js/monetiza.js)
  $('#sw-atajo').textContent = tr('EMPEZAR EN EL ACTO 2');
  $('#sw-record').textContent = SAVE.record ? tr('Récord: piso {n}', { n: SAVE.record }) + (SAVE.victorias ? ' · ' + tr('Victorias: {n}', { n: SAVE.victorias }) : '') : tr('Sube la Torre de Microblizz deslizando cartas.');
}
function swModal(html, clase = '') {
  const m = $('#sw-modal'), t = $('#sw-tarjeta');
  t.className = 'sw-tarjeta ' + clase; t.innerHTML = html; m.hidden = false;
  return t;
}
function swCierraModal() { $('#sw-modal').hidden = true; }

/* ---------- empezar ---------- */
function swEmpieza(seguir, atajo = false) {
  play('go'); swFxLimpia(); SW_COLA.length = 0;
  if (seguir && SAVE.run) swSigueSubida(); else swNuevaSubida(atajo);
  SW_PANT.actual = 'partida'; SW_PANT.pausa = false;
  $('#sw-titulo').hidden = true; swCierraModal();
  swMusicaPiso();
  if (!SAVE.ayuda) { SAVE.ayuda = true; swGuarda(); swAyuda(true); }
}
/* ---------- cómo se juega ---------- */
function swAyuda(enPartida) {
  if (enPartida) SW_PANT.pausa = true;
  const fila = (k, txt) => `<div class="sw-ay"><span data-mini="${k}"></span><p>${txt}</p></div>`;
  const t = swModal(`<h2>${tr('Cómo se juega')}</h2>
    ${fila('i-flecha', tr('<b>Desliza la carta</b> a la izquierda o a la derecha. Cada lado hace una cosa distinta: míralo antes de soltar.'))}
    ${fila('i-espada', tr('El enemigo enseña lo que va a hacer. <b>Ataca</b> o <b>cúbrete</b> con escudo a tiempo.'))}
    ${fila('i-escudo', tr('Cada carta tiene sus lados <b>fijos</b> y el que ataca va en <b>rojo</b>: apréndetelas y jugarás más rápido. El escudo que te sobra se guarda a medias (<b>guardia</b>) y la <b>Parada</b> devuelve lo que bloqueas.'))}
    ${fila('i-flecha', tr('A la derecha ves la <b>siguiente carta</b>: planea dos jugadas.'))}
    ${fila('n-elite', tr('Las élites y el CEO <b>cargan</b> golpes enormes. Hazles el daño que marcan mientras cargan y se lo <b>cortas</b>.'))}
    ${fila('i-caos', tr('Los ataques fuertes gastan <b>caos</b>. Ganas 1 cada turno.'))}
    ${fila('a-caos', tr('<b>¡Rápido!</b> Cada carta tiene su mecha. Si deslizas deprisa haces <b>racha</b>; con 4 seguidas entras en <b>FRENESÍ</b>: más daño y más oro.'))}
    ${fila('r-hielo', tr('Las <b>reliquias</b> premian tus gestos: tres a la izquierda, alternar lados… ¡Busca los combos!'))}
    ${fila('n-jefe', tr('Elige camino en cada piso y llega al piso 15: allí te espera <b>el CEO</b>.'))}
    ${fila('n-jefe2', tr('Gana al CEO y se abre el <b>Acto 2</b>: 15 pisos más contra <b>Phony</b>, con suscripciones, peajes y facciones que liberar.'))}
    <button class="sw-btn" id="sw-ay-ok" type="button">${tr('¡A SUBIR!')}</button>`, 'sw-ancha');
  t.querySelectorAll('[data-mini]').forEach(s => s.append(swMiniatura(s.dataset.mini, s.dataset.mini.startsWith('i-') ? 3 : 2)));
  $('#sw-ay-ok').onclick = () => { play('select'); swCierraModal(); SW_PANT.pausa = false; if (!enPartida) swIrA('titulo'); else swNuevaMecha(); };
}
/* ---------- pausa ---------- */
function swAbrePausa() {
  SW_PANT.pausa = true;
  swModal(`<h2>${tr('Pausa')}</h2>
    <button class="sw-btn" id="sw-p-seguir" type="button">${tr('SEGUIR')}</button>
    <button class="sw-btn2 sw-verde" id="sw-p-mazo" type="button">${tr('MI MAZO')}</button>
    <button class="sw-btn2 sw-verde" id="sw-p-ayuda" type="button">${tr('CÓMO SE JUEGA')}</button>
    <button class="sw-btn2 sw-azul" id="sw-p-opc" type="button">${tr('OPCIONES')}</button>
    <button class="sw-btn2 sw-rojo" id="sw-p-salir" type="button">${tr('SALIR (SE GUARDA)')}</button>`);
  $('#sw-p-seguir').onclick = () => { play('select'); swCierraModal(); SW_PANT.pausa = false; swNuevaMecha(); };
  $('#sw-p-mazo').onclick = () => { play('select'); swMazo(true); };
  $('#sw-p-ayuda').onclick = () => { play('select'); swAyuda(true); };
  $('#sw-p-opc').onclick = () => { play('select'); swAbreOpciones(true); };
  $('#sw-p-salir').onclick = () => { play('select'); swGuardaSubida(); swIrA('titulo'); };
}
/* ---------- tu mazo ---------- */
function swMazo(desdePausa) {
  if (!desdePausa) SW_PANT.pausa = true;
  const P = SW_P;
  const t = swModal(`<h2>${tr('Mi mazo')}</h2><p class="sw-sub">${tr('{n} cartas. Te van saliendo en orden aleatorio.', { n: P.mazo.length })}</p>
    <div class="sw-mazo">${P.mazo.map(c => { const D = SW_CARTAS[c.id]; return `<div class="sw-mc" style="--c:${SW_RAREZAS[D.rareza].col}"><b>${swH(swNombreCarta(c.id, c.mejor))}</b><span data-a="${D.arte[0]}"></span><span data-a="${D.arte[1]}"></span><small>${swH(swResumenCarta(P, c.id)).replace('\n', '<br>')}</small></div>`; }).join('')}</div>
    <button class="sw-btn" id="sw-mz-ok" type="button">${tr('CERRAR')}</button>`, 'sw-ancha');
  t.querySelectorAll('[data-a]').forEach(s => s.append(swMiniatura(s.dataset.a, 2)));
  $('#sw-mz-ok').onclick = () => { play('select'); if (desdePausa) swAbrePausa(); else { swCierraModal(); SW_PANT.pausa = false; swNuevaMecha(); } };
}
/* ---------- una reliquia (al tocarla arriba) ---------- */
function swInfoReliquia(id) {
  SW_PANT.pausa = true;
  const R = SW_RELIQUIAS[id];
  const t = swModal(`<span data-mini="${id}"></span><h2>${swH(tr(R.nombre))}</h2><p class="sw-sub">${swH(tr(R.texto))}</p><button class="sw-btn" id="sw-r-ok" type="button">${tr('VALE')}</button>`);
  t.querySelector('[data-mini]').append(swMiniatura(id, 5));
  $('#sw-r-ok').onclick = () => { play('select'); swCierraModal(); SW_PANT.pausa = false; swNuevaMecha(); };
}
/* ---------- el final ---------- */
const SW_FRASES_CAE = ['Recursos Humanos ha archivado tu caso. En la trituradora.', 'El CEO ni se ha enterado. Estaba en una reunión.', 'Microblizz te ofrece unas prácticas no remuneradas como consuelo.', 'CrazyBunny dice que la próxima vez sube por las escaleras.'];
const SW_FRASES_GANA_2 = ['El Presidente de Phony ha cancelado su propia suscripción. Le han cobrado la permanencia.', 'Los juegos vuelven a tener disco. Y manual. Y mapa de papel.', 'Phony ha anunciado que la libertad es un DLC. Nadie lo ha comprado.'];
const SW_FRASES_GANA = ['El CEO ha dimitido con una indemnización de nueve cifras. Pero ha dimitido.', 'La Torre de Microblizz ahora es un huerto de zanahorias.', 'Los becarios por fin cobran. En zanahorias, pero cobran.'];
function swPantallaFin(gana) {
  SW_PANT.pausa = true;
  const P = SW_P;
  const final = gana && P.acto === 2;   // ganar al Presidente de Phony
  const t = swModal(`<h2>${final ? tr('¡Phony ha caído!') : gana ? tr('¡Has llegado arriba!') : tr('Has caído')}</h2>
    <p class="sw-sub">${tr(pick(final ? SW_FRASES_GANA_2 : gana ? SW_FRASES_GANA : SW_FRASES_CAE))}</p>
    ${P.abreActo2 ? `<p class="sw-nuevo">${tr('¡ACTO 2 DESBLOQUEADO! Desde ahora, tras el CEO la subida sigue hasta el piso 30, contra Phony.')}</p>` : ''}
    <div class="sw-fin"><div><small>${tr('PISO')}</small><b>${P.piso}</b></div><div><small>${tr('ORO')}</small><b>${fmt(P.oro)}</b></div><div><small>${tr('RELIQUIAS')}</small><b>${P.reliquias.length}</b></div></div>
    <p class="sw-sub">${tr('Récord: piso {n}', { n: SAVE.record })}</p>
    <div class="sw-rel">${P.reliquias.map(r => `<span data-mini="${r}"></span>`).join('')}</div>
    <button class="sw-btn sw-enorme" id="sw-otra" type="button">${tr('OTRA SUBIDA')}</button>
    <button class="sw-btn2 sw-azul" id="sw-fin-sal" type="button">${tr('PORTADA')}</button>`);
  t.querySelectorAll('[data-mini]').forEach(s => s.append(swMiniatura(s.dataset.mini, 2)));
  $('#sw-otra').onclick = () => swEmpieza(false);
  $('#sw-fin-sal').onclick = () => { play('select'); SW_P = null; swIrA('titulo'); };
}
/* ---------- la colección de reliquias ---------- */
function swColeccion() {
  const todas = Object.keys(SW_RELIQUIAS), vistas = todas.filter(k => SAVE.vistas[k]).length;
  const t = swModal(`<h2>${tr('Reliquias')}</h2><p class="sw-sub">${tr('{n} de {t} descubiertas', { n: vistas, t: todas.length })}</p>
    <div class="sw-col">${todas.map(k => `<div class="sw-pz${SAVE.vistas[k] ? '' : ' sw-oculta'}"><span data-mini="${k}"></span><b>${SAVE.vistas[k] ? swH(tr(SW_RELIQUIAS[k].nombre)) : '?'}</b><small>${SAVE.vistas[k] ? swH(tr(SW_RELIQUIAS[k].texto)) : ''}</small></div>`).join('')}</div>
    <button class="sw-btn" id="sw-col-ok" type="button">${tr('CERRAR')}</button>`, 'sw-ancha');
  t.querySelectorAll('[data-mini]').forEach(s => s.append(swMiniatura(s.dataset.mini, 2)));
  $('#sw-col-ok').onclick = () => { play('select'); swCierraModal(); };
}
/* ---------- opciones ---------- */
function swAbreOpciones(desdePausa) {
  const t = swModal(`<h2>${tr('Opciones')}</h2><div id="sw-opc-lista"></div>`, 'sw-ancha');
  const { lista, version, cerrar } = OPCIONES.lista({
    filas: [
      OPCIONES.sonido({ efectos: [() => SAVE.vol, v => { SAVE.vol = v; applyVolume(); swGuarda(); }], musica: [() => SAVE.mus, v => { SAVE.mus = v; applyVolume(); swGuarda(); }] }),
      'idioma', 'cuenta',
    ],
    versionTexto: 'Fans of Swipe · v' + VERSION,
    alCerrar: () => { if (desdePausa) swAbrePausa(); else swCierraModal(); },
  });
  const sitio = t.querySelector('#sw-opc-lista'); sitio.append(lista); if (version) sitio.append(version); if (cerrar) sitio.append(cerrar);
}

;
// Fans of Swipe · LO QUE AYUDA A PAGAR EL JUEGO, siempre voluntario y a precio fijo (nada con azar se paga):
// · Revivir con un anuncio: una vez por subida, si caes en el Acto 2, Lola te readmite con media vida. El anuncio lo pone la capa
//   común de core (ANUNCIOS.ver). Por ahora solo sale en la alfa y en desarrollo, como en Snakes: en la web de verdad no aparece
//   hasta que estén AdMob y el sí de Arkioner.
// · El atajo al Acto 2: empezar directamente en el piso 16 (con el mazo inicial, oro y tres cartas). Gratis una vez al día; las demás
//   veces cuesta gemas (la moneda comprada, a precio fijo). Las gemas se guardan en SAVE.gemas; venderlas con dinero real llegará
//   con Google Play Billing (core/js/sistema/pagos.js) y el sí de Arkioner.
'use strict';
const swHayAnuncios = () => !!(NUCLEO.alfa || NUCLEO.desarrollo) && typeof ANUNCIOS !== 'undefined';

/* ---------- revivir ---------- */
function swPuedeRevivir(P) { return !!P && P.acto === 2 && !P.revivido && swHayAnuncios(); }
function swOfreceRevivir(P) {
  SW_PANT.pausa = true;
  const t = swModal(`<span data-mini="ev-lola"></span><h2>${tr('¡Lola te readmite!')}</h2>
    <p class="sw-sub">${tr('Has caído en el piso {n}. Lola conoce a alguien en Recursos Humanos: mira un anuncio y sigues con media vida. Solo una vez por subida.', { n: P.piso })}</p>
    <button class="sw-btn sw-enorme" id="sw-rev-si" type="button">${tr('VER ANUNCIO Y SEGUIR')}</button>
    <button class="sw-btn2 sw-rojo" id="sw-rev-no" type="button">${tr('NO, GRACIAS')}</button>`);
  const m = t.querySelector('[data-mini]'); if (m) m.append(swMiniatura('ev-lola', 1));
  const rinde = () => { P.revivido = true; swCierraModal(); SW_PANT.pausa = false; swCae(); };
  $('#sw-rev-no').onclick = () => { play('select'); rinde(); };
  $('#sw-rev-si').onclick = () => {
    play('select');
    ANUNCIOS.ver('swipe-revivir').then(r => { if (r && r.visto) swRevive(P); else rinde(); });
  };
}
function swRevive(P) {
  P.revivido = true; P.vida = Math.ceil(P.vidaMax / 2);
  swCierraModal(); SW_PANT.pausa = false;
  swAviso(tr('¡READMITIDO!'), '#6ee36a'); swFx('cura', { n: P.vida }); play('swReliquia');
  P.fase = 'carta';
  if (P.C && P.C.vida > 0) { P.carta = swRoba(P); swNuevaMecha(); }   // caíste en combate: sigue el combate
  else { P.C = null; swSiguiente(); }                                 // caíste en un evento: al piso siguiente
  swGuardaSubida();
}

/* ---------- el atajo al Acto 2 ---------- */
const swHoy = () => new Date().toISOString().slice(0, 10);
const swAtajoGratis = () => SAVE.atajoDia !== swHoy();
function swPreparaAtajo(P) {
  P.acto = 2; P.mapa = swNuevoMapa(1).concat(swNuevoMapa(2)); P.piso = SW_ACTOS[1].desde; P.revivido = false;
  P.oro += SW_CFG.atajo.oro; P.vidaMax += SW_CFG.atajo.vida; P.vida = P.vidaMax;
  for (let i = 0; i < SW_CFG.atajo.cartas; i++) P.mazo.push({ id: swCartaPremio(P), mejor: false });
}
function swAtajo() {
  const gratis = swAtajoGratis(), precio = SW_CFG.atajo.gemas, gemas = SAVE.gemas || 0;
  const t = swModal(`<span data-mini="n-jefe2"></span><h2>${tr('Atajo al Acto 2')}</h2>
    <p class="sw-sub">${tr('Empiezas en el piso 16, contra Phony, con tu mazo inicial, {o} de oro, {c} cartas nuevas y una reliquia a elegir.', { o: SW_CFG.oroInicio + SW_CFG.atajo.oro, c: SW_CFG.atajo.cartas })}</p>
    <p class="sw-nuevo">${gratis ? tr('Hoy es gratis (una vez al día).') : tr('Cuesta {p} gemas. Tienes {g}.', { p: precio, g: gemas })}</p>
    <button class="sw-btn sw-enorme" id="sw-at-si" type="button">${gratis ? tr('¡VAMOS!') : tr('USAR {p} GEMAS', { p: precio })}</button>
    <button class="sw-btn2 sw-azul" id="sw-at-no" type="button">${tr('VOLVER')}</button>`);
  const m = t.querySelector('[data-mini]'); if (m) m.append(swMiniatura('n-jefe2', 4));
  $('#sw-at-no').onclick = () => { play('select'); swCierraModal(); };
  $('#sw-at-si').onclick = () => {
    if (!gratis && gemas < precio) { play('swNoVale'); toast(tr('Te faltan {n} gemas', { n: precio - gemas })); return; }
    if (gratis) SAVE.atajoDia = swHoy(); else SAVE.gemas = gemas - precio;
    swGuarda(); swEmpieza(false, true);
  };
}

;
// Fans of Swipe · Novedades: lo publicado de esta demo, la versión más nueva primero. La Biblioteca de la raíz lo enseña en su tarjeta
// y en la ventana NOVEDADES. Al publicar un cambio que se note, añade arriba una entrada con su versión (y su inglés en idioma/en-novedades.js).
'use strict';
const NEWS = [
  { v: '0.2.12', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.2.11', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.2.10', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.2.9', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.2.8', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.2.7', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.2.6', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.2.5', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.2.4', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.2.3', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.2.2', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.2.1', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.2.0', real: ["<b>ACTO 2, La Era Digital</b>: gana al CEO y la subida sigue hasta el piso 30, contra <b>Phony</b> y su Presidente.", "Enemigos nuevos con <b>suscripciones</b>, <b>licencias caducadas</b>, <b>peajes</b> y facturas que caen del cielo; élites corruptas y 6 eventos nuevos.", "Libera a <b>ProGamer</b> y a <b>LaDirectora</b> y sus facciones se unen a ti con su reliquia. Y si te quedan pocas fuerzas: empieza directamente en el Acto 2 desde la portada."], joke: ["Phony ha intentado cobrar el Acto 2 como DLC. Microblizz ha denunciado a Phony por copiar su idea."] },
  { v: '0.1.1', real: ["<b>Más estrategia</b>: ves la <b>siguiente carta</b>, cada carta tiene sus lados fijos y el lado que <b>ataca</b> va en rojo, para que aprendas a jugar rápido.", "Nuevo en combate: <b>guardia</b> (guardas parte del escudo), <b>parada</b> (devuelves el golpe) y enemigos que <b>cargan un golpe fuerte</b> que puedes cortar.", "<b>Cada tipo de carta tiene su marco</b> (combate, evento, tienda, descanso, reliquia...), el texto de las cartas sale siempre entero y hay dibujos nuevos."], joke: ["Phony ha intentado copiar la idea de las cartas con marco de colores. Le ha salido una carta de cumpleaños."] },
  { v: '0.1.0', real: ["<b>FANS OF SWIPE</b>, demo nueva: sube los 15 pisos de la Torre de Microblizz con CrazyBunny <b>deslizando cartas</b> a la izquierda o a la derecha.", "Combates frenéticos con <b>mecha</b> y <b>racha</b> (¡FRENESÍ!), enemigos que enseñan lo que van a hacer, <b>reliquias con combos</b> de gestos, eventos, tienda, descanso y <b>el CEO</b> arriba del todo."], joke: ["Microblizz ha despedido al becario que inventó deslizar a la izquierda. Lo despidieron deslizándolo a la izquierda."] },
];

;
// Fans of Swipe · PRINCIPAL: el lienzo y su tamaño, los toques (arrastrar la carta, tocar un lado, la pausa, las reliquias),
// el teclado (flechas), el bucle de cada fotograma, la portada pintada y el arranque.
'use strict';
const SW_CV = document.getElementById('cv'), SW_CTX = SW_CV.getContext('2d');
const SW_ESCENARIO = document.getElementById('stage'), SW_UI = document.getElementById('sw-ui');

function swAjusta() {
  const bw = document.body.clientWidth, bh = document.body.clientHeight, estrecho = bw < 600, pad = estrecho ? 0 : 24;
  const LH = estrecho ? clamp(Math.round((540 * bh) / Math.max(1, bw)), 960, 1170) : 960;
  let w = bw - pad * 2, h = (w * LH) / 540;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * 540) / LH; }
  w = Math.max(200, Math.floor(w)); h = Math.floor((w * LH) / 540);
  SW_ESCENARIO.style.width = w + 'px'; SW_ESCENARIO.style.height = h + 'px';
  SW_V.H = LH; SW_V.sc = w / 540; SW_V.dpr = Math.min(window.devicePixelRatio || 1, 3);
  SW_CV.width = Math.round(w * SW_V.dpr); SW_CV.height = Math.round(h * SW_V.dpr);
  SW_UI.style.height = LH + 'px'; SW_UI.style.transform = `scale(${w / 540})`;
  swMide();
}
/* ---------- los toques ---------- */
function swLogico(e) { const r = SW_CV.getBoundingClientRect(); return [(e.clientX - r.left) / SW_V.sc, (e.clientY - r.top) / SW_V.sc]; }
function swBotonEn(lx, ly) { for (let i = SW_BOTONES.length - 1; i >= 0; i--) { const b = SW_BOTONES[i]; if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) return b; } return null; }
let SW_TOQUE = null;
SW_CV.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (SW_PANT.actual !== 'partida' || SW_PANT.pausa || !SW_P) return;
  const [lx, ly] = swLogico(e);
  try { SW_CV.setPointerCapture(e.pointerId); } catch (er) { /* sin captura */ }
  if (swEmpiezaArrastre(lx, ly)) { SW_TOQUE = { carta: true, lx, ly }; return; }
  SW_TOQUE = { carta: false, b: swBotonEn(lx, ly) };
});
SW_CV.addEventListener('pointermove', e => { if (SW_TOQUE && SW_TOQUE.carta) swMueveArrastre(...swLogico(e)); });
function swFinToque(e) {
  const T = SW_TOQUE; SW_TOQUE = null; if (!T) return;
  if (T.carta) {
    const [lx, ly] = swLogico(e);
    // un toque sin arrastrar sobre la carta no hace nada; arrastrar lo decide al soltar
    swSueltaArrastre();
    return;
  }
  const b = T.b; if (!b) return;
  const [lx, ly] = swLogico(e); if (swBotonEn(lx, ly) !== b) return;
  if (b.id === 'pausa') { play('select'); swAbrePausa(); }
  else if (b.id === 'mazo') { play('select'); swMazo(false); }
  else if (b.id.startsWith('rel:')) { play('select'); swInfoReliquia(b.id.slice(4)); }
  else if (b.id === 'lado:L') swLanza('L');
  else if (b.id === 'lado:R') swLanza('R');
}
SW_CV.addEventListener('pointerup', swFinToque);
SW_CV.addEventListener('pointercancel', () => { SW_TOQUE = null; SW_G.arrastra = false; });
document.addEventListener('keydown', e => {
  if (SW_PANT.actual !== 'partida') return;
  if (e.key === 'Escape') { if (SW_PANT.pausa) { swCierraModal(); SW_PANT.pausa = false; } else swAbrePausa(); return; }
  if (SW_PANT.pausa) return;
  if (e.key === 'ArrowLeft' || e.key === 'a') swLanza('L');
  if (e.key === 'ArrowRight' || e.key === 'd') swLanza('R');
});
/* ---------- la portada (pintada) ---------- */
const SW_PORTADA = { carta: { tipo: 'accion', id: 'garrote', mejor: false } };
function swPintaPortada(c, t) {
  swPintaFondo(c, 'fondo-vestibulo', t);
  SW_FX.mano = Math.max(0, Math.sin(t * 1.3) * 1.2 - 0.6);
  swPintaManos(c, t);
  swTitulo(c, 'FANS OF', 270, 120, 54);
  swTitulo(c, 'SWIPE', 270, 190, 92);
  swTexto(c, tr('La Torre de Microblizz'), 270, 262, 24, '#fff6d8');
  // una carta que se balancea de un lado a otro, como enseñando el gesto
  const fake = { piso: 1, reliquias: [], mazo: [], C: null, fuerzaBase: 0, vida: 1, oro: 0 };
  const lado = Math.sin(t * 1.6);
  c.save(); c.translate(270 + lado * 46, 470); c.rotate(lado * 0.12); c.scale(0.8, 0.8);
  swDibujaCartaEn(c, fake, SW_PORTADA.carta, t, Math.abs(lado) > 0.5 ? Math.sign(lado) : 0);
  c.restore();
  swDibujaC(c, 'i-flecha', 92, 470, 3, true); swDibujaC(c, 'i-flecha', 448, 470, 3);
}
/* ---------- el bucle ---------- */
let SW_ULT = 0;
function swFotograma(ahora) {
  requestAnimationFrame(swFotograma);
  const dt = Math.min(0.05, (ahora - SW_ULT) / 1000 || 0.016); SW_ULT = ahora;
  const t = ahora / 1000, c = SW_CTX;
  swMusicaBucle();
  c.setTransform(SW_V.sc * SW_V.dpr, 0, 0, SW_V.sc * SW_V.dpr, 0, 0);
  c.imageSmoothingEnabled = false;
  if (SW_PANT.actual === 'partida' && SW_P) {
    if (!SW_PANT.pausa) { swFxAvanza(dt); const lento = SW_FX.paron > 0 ? dt * 0.08 : dt; swAvanzaCola(lento); swAvanzaMecha(lento); }
    if (!SW_P.C || SW_P.C.racha < SW_CFG.frenesi) SW_FX.frenesi = 0;
    swPintaPartida(c, t, SW_PANT.pausa ? 0 : dt);
  } else { swFxAvanza(dt); swPintaPortada(c, t); }
}
function swArranque() {
  swCargaImagenes();
  swAjusta();
  window.addEventListener('resize', swAjusta);
  $('#sw-jugar').onclick = () => swEmpieza(false);
  $('#sw-seguir').onclick = () => swEmpieza(true);
  $('#sw-ayuda').onclick = () => { play('select'); swAyuda(false); };
  $('#sw-col').onclick = () => { play('select'); swColeccion(); };
  $('#sw-atajo').onclick = () => { play('select'); swAtajo(); };
  $('#sw-opc').onclick = () => { play('select'); swAbreOpciones(false); };
  swIrA('titulo');
  const carga = $('#carga'); if (carga) carga.remove();
  requestAnimationFrame(swFotograma);
}
swArranque();
