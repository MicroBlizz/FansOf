// Fans Of · paquete games/merge/paquetes/juego-1.js (construir, ADR 276): 15 archivos; la tabla de líneas va en games/merge/paquetes/juego-1.js.lineas.json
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
// Fans of Merge · la partida guardada: el récord, las piezas descubiertas (la colección), el sonido y si ya vio la ayuda,
// todo en un solo objeto (SAVE) que core sube a la nube (cuenta.js). Aquí están también los volúmenes que pide sonido.js.
'use strict';
const MG_NUEVA = () => ({ v: 1, record: 0, partidas: 0, coleccion: {}, niveles: {}, vol: 1, mus: 0.5, ayuda: false });
const MG_VOL = VOLUMEN.crear({ musicaBase: 0.3 });   // la mezcla del juego: lo que suena la música con la barra a la mitad, por dos
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  const n = MG_NUEVA();
  if (!s || typeof s !== 'object') return n;
  for (const k in n) if (s[k] === undefined || s[k] === null) s[k] = n[k];
  return MG_VOL.migra(s);
})();
function mgGuarda() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: se juega igual */ } if (typeof CUENTA !== 'undefined') CUENTA.cambio(); }
function mgBorraTodo() { const n = MG_NUEVA(); for (const k of Object.keys(SAVE)) delete SAVE[k]; Object.assign(SAVE, n); mgGuarda(); }
// lo que pide el motor de sonido de core
function sonidoApagado() { return MG_VOL.apagado(SAVE); }
function volGeneral() { return MG_VOL.general(SAVE); }
function volMusica() { return MG_VOL.musica(SAVE); }
function musicUpdate() { /* la música la elige mgMusica (js/sonidos.js) */ }
// apunta una pieza nueva en la colección; devuelve true si es la primera vez que la ve
function mgDescubre(tipo) { if (SAVE.coleccion[tipo]) return false; SAVE.coleccion[tipo] = 1; return true; }

;
// Fans of Merge · NIVELES de la Aventura: 15 niveles de más fácil a más difícil, cada uno con su tablero, sus turnos, su objetivo
// y, los primeros, un guion de tutorial (qué pieza te toca y dónde hay que plantarla, con su explicación).
// Cada nivel enseña UNA cosa nueva. Las cartas salen desde el nivel 6 y los eventos desde el 8. El Modo libre se abre al pasar el 3.
// Formato: lado (casillas por lado), movs (turnos), obj (lista: { crear: tipo, n } · { dormir: n } · { puntos: n }),
// inicio (piezas ya puestas: [x, y, tipo]), guion (las primeras piezas: { p: tipo, c: [x, y] casilla obligatoria, reserva: true para
// obligar a guardarla y despues: la pieza que llega entonces, txt }), pesos (qué sale después; si falta, los de MG_CFG), cartas y eventos (true para tenerlos), intro (frase al empezar).
'use strict';
const MG_LIBRE_DESDE = 3;   // el Modo libre se abre al pasar este nivel
const MG_NIVELES = [
  { id: 1, lado: 4, movs: 3, obj: [{ crear: 'huerto', n: 1 }], intro: 'Aprende a juntar.',
    inicio: [[0, 1, 'brote'], [1, 1, 'brote'], [2, 2, 'zanahoria'], [2, 3, 'zanahoria']],
    guion: [{ p: 'brote', c: [2, 1], txt: 'Planta el brote junto a los otros dos: tres iguales que se tocan se juntan.' }],
    pesos: { brote: 70, zanahoria: 30 } },
  { id: 2, lado: 4, movs: 12, obj: [{ crear: 'huerto', n: 2 }], intro: 'Tres zanahorias hacen un huerto.',
    inicio: [[0, 0, 'zanahoria'], [1, 0, 'zanahoria'], [3, 2, 'zanahoria'], [3, 3, 'zanahoria'], [0, 3, 'brote'], [1, 3, 'brote']],
    guion: [{ p: 'zanahoria', c: [2, 0], txt: 'Junta las zanahorias. ¡La pieza nueva sale justo donde pones la última!' }],
    pesos: { brote: 50, zanahoria: 50 } },
  { id: 3, lado: 5, movs: 12, obj: [{ dormir: 2 }], intro: 'Cuidado con el zorro.',
    inicio: [[0, 0, 'zorro'], [1, 0, 'brote'], [3, 3, 'zanahoria']],
    guion: [{ p: 'zanahoria', c: [0, 1], txt: 'El zorro solo anda por el camino de tierra. Si le tapas el paso, se duerme. ¡Tápale la salida!' }],
    pesos: { brote: 50, zanahoria: 25, zorro: 25 } },
  { id: 4, lado: 5, movs: 12, obj: [{ crear: 'madriguera', n: 1 }], intro: 'La semilla mágica.',
    inicio: [[1, 1, 'casita'], [3, 1, 'casita'], [0, 3, 'huerto'], [4, 4, 'huerto']],
    guion: [{ p: 'semilla', c: [2, 1], txt: 'La semilla mágica se convierte en lo que más te conviene. ¡Ponla entre las dos casitas!' }],
    pesos: { brote: 50, zanahoria: 25, huerto: 5, zorro: 12, semilla: 8 } },
  { id: 5, lado: 5, movs: 16, obj: [{ puntos: 1000 }], intro: 'La reserva.',
    inicio: [[0, 0, 'zanahoria'], [1, 0, 'zanahoria'], [4, 4, 'brote']],
    guion: [{ p: 'zorro', reserva: true, despues: 'zanahoria', txt: 'No quieres ese zorro ahora. Toca la RESERVA para guardarlo y usar otra pieza.' }],
    pesos: { brote: 55, zanahoria: 22, zorro: 15, semilla: 4, huerto: 4 } },
  { id: 6, lado: 5, movs: 18, obj: [{ crear: 'cueva', n: 1 }], intro: 'Elige una carta: te acompaña todo el nivel.', cartas: true,
    inicio: [[0, 4, 'dormido'], [1, 4, 'dormido'], [4, 0, 'piedra']],
    pesos: { brote: 50, zanahoria: 18, zorro: 22, topo: 5, semilla: 5 } },
  { id: 7, lado: 6, movs: 22, obj: [{ crear: 'madriguera', n: 1 }], intro: 'El topo quita la pieza que estorba.', cartas: true,
    inicio: [[2, 2, 'piedra'], [3, 3, 'piedra'], [0, 0, 'casita'], [5, 5, 'casita']],
    guion: [{ p: 'topo', c: [2, 2], txt: 'El topo quita una pieza. Toca la piedra para quitarla.' }],
    pesos: { brote: 55, zanahoria: 16, zorro: 14, topo: 5, semilla: 4, huerto: 4, casita: 2 } },
  { id: 8, lado: 6, movs: 22, obj: [{ dormir: 3 }], intro: 'Llegan los cuervos: saltan a cualquier hueco. Y empiezan los eventos.', cartas: true, eventos: true,
    pesos: { brote: 52, zanahoria: 15, zorro: 14, cuervo: 6, topo: 4, semilla: 4, huerto: 3, casita: 2 } },
  { id: 9, lado: 6, movs: 30, obj: [{ puntos: 5000 }], cartas: true, eventos: true, inicio: [[0, 0, 'casita'], [5, 5, 'casita']] },
  { id: 10, lado: 6, movs: 30, obj: [{ crear: 'madriguera', n: 2 }], cartas: true, eventos: true, inicio: [[0, 0, 'casita'], [5, 0, 'casita'], [2, 5, 'casita']] },
  { id: 11, lado: 6, movs: 30, obj: [{ crear: 'cueva', n: 2 }, { puntos: 3000 }], cartas: true, eventos: true, inicio: [[0, 5, 'dormido'], [5, 5, 'dormido'], [3, 0, 'zorro']] },
  { id: 12, lado: 6, movs: 35, obj: [{ puntos: 12000 }], cartas: true, eventos: true, inicio: [[0, 0, 'madriguera'], [5, 5, 'madriguera'], [5, 0, 'casita'], [0, 5, 'casita']] },
  { id: 13, lado: 6, movs: 35, obj: [{ crear: 'torre', n: 1 }], cartas: true, eventos: true, inicio: [[0, 0, 'madriguera'], [5, 5, 'madriguera'], [2, 2, 'casita'], [3, 3, 'casita']] },
  { id: 14, lado: 6, movs: 40, obj: [{ crear: 'torre', n: 2 }], cartas: true, eventos: true, inicio: [[0, 0, 'madriguera'], [5, 0, 'madriguera'], [0, 5, 'madriguera'], [2, 3, 'casita'], [3, 2, 'casita'], [5, 5, 'casita']] },
  { id: 15, lado: 6, movs: 45, obj: [{ crear: 'palacio', n: 1 }], cartas: true, eventos: true, inicio: [[0, 0, 'torre'], [5, 5, 'torre'], [5, 0, 'madriguera'], [0, 5, 'madriguera'], [2, 2, 'casita'], [3, 3, 'casita']] },
];
const mgNivel = id => MG_NIVELES.find(N => N.id === id);
const mgEstrellasDe = id => (SAVE.niveles && SAVE.niveles[id]) || 0;
const mgAbierto = id => id === 1 || mgEstrellasDe(id - 1) > 0;
const mgLibreAbierto = () => mgEstrellasDe(MG_LIBRE_DESDE) > 0;

// cuánto lleva de un objetivo y cuánto pide
function mgObjValor(o) {
  const P = MG_P;
  if (o.crear) return [Math.min(o.n, P.creadas[o.crear] || 0), o.n];
  if (o.dormir) return [Math.min(o.dormir, P.dormidos), o.dormir];
  return [Math.min(o.puntos, P.pts), o.puntos];
}
function mgObjTexto(o) {
  if (o.crear) return o.n > 1 ? tr('Haz {n}: {p}', { n: o.n, p: tr(MG_PIEZAS[o.crear].nombre) }) : tr('Haz una pieza: {p}', { p: tr(MG_PIEZAS[o.crear].nombre) });
  if (o.dormir) return tr('Duerme {n} bichos', { n: o.dormir });
  return tr('Consigue {n} puntos', { n: fmt(o.puntos) });
}
const mgNivelHecho = () => MG_P.nivel.obj.every(o => { const [a, b] = mgObjValor(o); return a >= b; });
// tras cada turno (y cada cofre o rayo): ¿ganado? ¿sin turnos?
function mgNivelComprueba() {
  const P = MG_P; if (!P.nivel || P.estado !== 'jugando') return false;
  if (mgNivelHecho()) { mgNivelFin(true); return true; }
  if (P.movs <= 0) { mgNivelFin(false); return true; }
  return false;
}
function mgNivelFin(gana) {
  const P = MG_P, N = P.nivel; P.estado = 'fin';
  let estrellas = 0;
  if (gana) {
    estrellas = P.movs >= Math.ceil(N.movs * 0.4) ? 3 : P.movs >= Math.ceil(N.movs * 0.2) ? 2 : 1;
    SAVE.niveles[N.id] = Math.max(estrellas, mgEstrellasDe(N.id));
    if (P.pts > SAVE.record) SAVE.record = P.pts;
    mgGuarda();
    play('mgRecord'); mgSintonia('win');
  } else { play('mgFin'); mgSintonia('lose'); }
  setTimeout(() => mgPantallaNivelFin(gana, estrellas), gana ? 1100 : 800);
}
// el paso del guion que toca ahora (o null)
const mgPaso = () => (MG_P.guion && MG_P.guion[MG_P.paso]) || null;

;
// Fans of Merge · TABLERO: las reglas puras, sin dibujo. Buscar grupos de piezas iguales que se tocan, juntarlas en cadena
// (siempre en la casilla donde se puso la última), decidir en qué se convierte la semilla mágica, mover zorros y cuervos
// y dormirlos cuando quedan encerrados, y sortear la pieza siguiente.
// Una casilla es null o { t: tipo, s: true si es dorada, id }.
'use strict';
let MG_ID = 1;
const mgPieza = (t, s = false) => ({ t, s: !!s, id: MG_ID++ });
const mgTableroNuevo = () => Array.from({ length: MG_CFG.lado }, () => Array(MG_CFG.lado).fill(null));
const mgDentro = (x, y) => x >= 0 && y >= 0 && x < MG_CFG.lado && y < MG_CFG.lado;
const MG_DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const mgTipoDe = t => MG_PIEZAS[t] && MG_PIEZAS[t].tipo;
const mgSeJunta = t => !!(MG_PIEZAS[t] && MG_PIEZAS[t].sig);
const mgCopia = B => B.map(f => f.map(c => (c ? { ...c } : null)));
function mgVacias(B) { const v = []; for (let y = 0; y < B.length; y++) for (let x = 0; x < B.length; x++) if (!B[y][x]) v.push([x, y]); return v; }

// el grupo de piezas `tipo` unidas a (x, y) por los lados; la casilla (x, y) cuenta como de ese tipo aunque aún esté vacía
function mgGrupo(B, x, y, tipo) {
  const visto = new Set([y * 8 + x]), pila = [[x, y]], g = [];
  while (pila.length) {
    const [cx, cy] = pila.pop(); g.push([cx, cy]);
    for (const [dx, dy] of MG_DIR) {
      const nx = cx + dx, ny = cy + dy, k = ny * 8 + nx;
      if (!mgDentro(nx, ny) || visto.has(k)) continue;
      const c = B[ny][nx]; if (!c || c.t !== tipo) continue;
      visto.add(k); pila.push([nx, ny]);
    }
  }
  return g;
}

// Junta en cadena desde (x, y), donde ya hay una pieza. Cambia B. Devuelve los pasos (para animarlos) y los puntos.
// mult(x, y) devuelve el multiplicador de puntos de una casilla (la lluvia, las cartas).
function mgResuelve(B, x, y, mult = () => 1) {
  const pasos = []; let pts = 0;
  for (let vuelta = 0; vuelta < 20; vuelta++) {
    const c = B[y][x]; if (!c || !mgSeJunta(c.t)) break;
    const g = mgGrupo(B, x, y, c.t);
    if (g.length < MG_CFG.minimo) break;
    const nuevo = MG_PIEZAS[c.t].sig, dorada = g.length >= MG_CFG.superDesde;
    const quitadas = g.filter(([gx, gy]) => gx !== x || gy !== y).map(([gx, gy]) => ({ x: gx, y: gy, p: B[gy][gx] }));
    for (const q of quitadas) B[q.y][q.x] = null;
    B[y][x] = mgPieza(nuevo, dorada);
    const p = Math.round(MG_PIEZAS[nuevo].pts * (dorada ? 2 : 1) * mult(x, y));
    pts += p;
    pasos.push({ x, y, de: c.t, nuevo, dorada, quitadas, pts: p, cuantas: g.length });
  }
  return { pasos, pts };
}

// ¿En qué se convierte la semilla mágica en (x, y)? En la pieza cuya cadena acabe valiendo más puntos; si no junta nada, en piedra.
function mgSemillaEn(B, x, y) {
  let mejor = null, valor = -1;
  const vistos = new Set();
  for (const [dx, dy] of MG_DIR) {
    const nx = x + dx, ny = y + dy; if (!mgDentro(nx, ny)) continue;
    const c = B[ny][nx]; if (!c || !mgSeJunta(c.t) || vistos.has(c.t)) continue;
    vistos.add(c.t);
    const prueba = mgCopia(B); prueba[y][x] = mgPieza(c.t);
    const r = mgResuelve(prueba, x, y);
    if (!r.pasos.length) continue;
    const v = r.pts + MG_PIEZAS[prueba[y][x].t].pts * 0.001;   // a igualdad de puntos, la que llega más lejos
    if (v > valor) { valor = v; mejor = c.t; }
  }
  return mejor || 'piedra';
}

// Lo que pasaría al poner `tipo` en (x, y): las casillas que se juntarían (para que reboten antes de soltar) y en qué acaba
function mgPrevision(B, x, y, tipo) {
  if (B[y][x]) return null;
  const T = mgTipoDe(tipo);
  if (T === 'topo') return null;
  const real = T === 'semilla' ? mgSemillaEn(B, x, y) : tipo;
  if (!mgSeJunta(real)) return { real, celdas: [], final: real };
  const prueba = mgCopia(B); prueba[y][x] = mgPieza(real);
  const r = mgResuelve(prueba, x, y);
  const celdas = []; for (const p of r.pasos) for (const q of p.quitadas) celdas.push([q.x, q.y]);
  return { real, celdas, final: prueba[y][x].t, pts: r.pts };
}

// Mueve los bichos. Los cuervos saltan a cualquier casilla libre; los zorros, a una libre de al lado.
// Después, los zorros de un grupo sin ninguna salida se duermen (y los cuervos, si no queda ni una casilla libre).
// camino (un Set de casillas y*8+x, opcional): los zorros solo andan por él; fuera del camino se pierden y, si no tienen camino
// libre al lado, se duermen. Los cuervos vuelan: el camino no les importa.
// Devuelve lo que se ha movido y los que se han dormido, para animarlo.
function mgMueveBichos(B, quietos, camino) {
  const andable = (x, y) => mgDentro(x, y) && !B[y][x] && (!camino || camino.has(y * 8 + x));
  const movidos = [], dormidos = [];
  const bichos = []; for (let y = 0; y < B.length; y++) for (let x = 0; x < B.length; x++) if (B[y][x] && (B[y][x].t === 'zorro' || B[y][x].t === 'cuervo')) bichos.push([x, y]);
  if (!quietos) {
    for (const [x, y] of bichos.filter(([x, y]) => B[y][x].t === 'cuervo')) {
      const v = mgVacias(B); if (!v.length) break;
      const [nx, ny] = pick(v); B[ny][nx] = B[y][x]; B[y][x] = null; movidos.push({ de: [x, y], a: [nx, ny], salto: true });
    }
    for (const [x, y] of bichos.filter(([x, y]) => B[y][x] && B[y][x].t === 'zorro')) {
      const libres = MG_DIR.map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => andable(nx, ny));
      if (!libres.length) continue;
      const [nx, ny] = pick(libres); B[ny][nx] = B[y][x]; B[y][x] = null; movidos.push({ de: [x, y], a: [nx, ny] });
    }
  }
  // los zorros encerrados: se mira cada grupo de zorros unidos; si ninguno tiene una casilla libre al lado, se duermen todos
  const visto = new Set();
  for (let y = 0; y < B.length; y++) for (let x = 0; x < B.length; x++) {
    const c = B[y][x]; if (!c || c.t !== 'zorro' || visto.has(y * 8 + x)) continue;
    const g = mgGrupo(B, x, y, 'zorro'); g.forEach(([gx, gy]) => visto.add(gy * 8 + gx));
    const salida = g.some(([gx, gy]) => MG_DIR.some(([dx, dy]) => andable(gx + dx, gy + dy)));
    if (!salida) dormidos.push(...g);
  }
  if (!mgVacias(B).length) for (let y = 0; y < B.length; y++) for (let x = 0; x < B.length; x++) if (B[y][x] && B[y][x].t === 'cuervo') dormidos.push([x, y]);
  for (const [x, y] of dormidos) B[y][x] = mgPieza('dormido');
  return { movidos, dormidos };
}

// La pieza siguiente, por sorteo con pesos (las cartas cambian algunos)
function mgSorteo(cartas, base = MG_CFG.pesos) {
  const pesos = { ...base };
  if (cartas.includes('espanta')) delete pesos.cuervo;
  let total = 0; for (const k in pesos) total += pesos[k];
  let r = Math.random() * total;
  for (const k in pesos) { r -= pesos[k]; if (r <= 0) return k; }
  return 'brote';
}

;
// Fans of Merge · SPRITES: dónde está la imagen de cada pieza (pintadas en Yoshi con ComfyUI) y cómo se dibuja.
// Si una imagen falta o aún no ha cargado, se dibuja un sustituto con código (forma y color de la pieza, contorno grueso),
// así el juego se puede jugar siempre (la portada no: espera a sus dibujos, ver MG_PORTADA). Cada imagen se reduce una vez al tamaño de la casilla y se guarda ya hecha.
'use strict';
const SPRITES = {
  brote: 'img/brote.png', zanahoria: 'img/zanahoria.png', huerto: 'img/huerto.png', casita: 'img/casita.png',
  madriguera: 'img/madriguera.png', torre: 'img/torre.png', palacio: 'img/palacio.png', flotante: 'img/flotante.png',
  dormido: 'img/dormido.png', cueva: 'img/cueva.png', piedra: 'img/piedra.png', roca: 'img/roca.png', cofre: 'img/cofre.png',
  zorro: 'img/zorro.png', cuervo: 'img/cuervo.png', semilla: 'img/semilla.png', topo: 'img/topo.png',
  FONDO: 'img/fondo.jpg', BUNNY: 'img/bunny.png',
  // el escenario y la interfaz, también pintados por Yoshi: suelo (textura que se repite), camino, conejito, iconos, charco y marco
  SUELO: 'img/suelo.jpg', TIERRA: 'img/tierra.jpg', ADOQUIN: 'img/losas.jpg', LOSA: 'img/losa.png', CONEJITO: 'img/conejito.png', RAYO: 'img/rayo.png', TIRACHINAS: 'img/tirachinas.png',
  FLECHA: 'img/flecha.png', CHARCO: 'img/charco.png', MARCO: 'img/marco.png',
  ADORNO1: 'img/adorno-hierba.png', ADORNO2: 'img/adorno-amarilla.png', ADORNO3: 'img/adorno-flor.png', ADORNO4: 'img/adorno-piedras.png', ADORNO5: 'img/adorno-hierba.png', ADORNO6: 'img/adorno-flor.png',
  CHISPA: 'img/chispa.png', HOJA: 'img/hoja.png', RELAMPAGO: 'img/relampago.png', ESTRELLA: 'img/estrella.png', TABLON: 'img/tablon.png', BOTON: 'img/boton.png', LOGO: 'img/logo.png',
};
// los detallitos del interior del camino (piedrecitas, hojas, huellas…): cada casilla lleva unos pocos al azar (ver mgDetalles en js/losetas.js)
// [nombre, tamaño en partes de casilla, si se puede girar del todo, su dibujo si no es img/detalle-<nombre>.png]
// (las flores y la matita son los adornos del borde del camino, que también quedan bien dentro)
const MG_DETALLES = [['guijarros', 0.24, 1], ['piedra', 0.17, 1], ['trebol', 0.15, 1], ['zanahoria', 0.16, 1],
  ['florecita', 0.14, 1, 'adorno-flor'], ['amarilla', 0.15, 1, 'adorno-amarilla'], ['matita', 0.17, 0, 'adorno-hierba']];
for (const [d, , , img] of MG_DETALLES) SPRITES['DET_' + d] = 'img/' + (img || 'detalle-' + d) + '.png';
const MG_IMG = {};
// Se cargan por turnos: primero lo que sale en la portada (el prado, el logo, el conejito, las piezas que caen y los botones), luego lo demás.
// Así la portada está lista antes y no se ve nada provisional. MG_PORTADA.lista se pone a true cuando ha llegado lo suyo (o a los 6 s, por si falla algo).
const MG_PORTADA = { lista: false, desde: 0, claves: ['FONDO', 'LOGO', 'BUNNY', 'brote', 'zanahoria', 'huerto', 'casita', 'madriguera', 'torre', 'palacio', 'flotante'], menus: ['boton-naranja', 'boton-verde', 'boton-azul', 'boton-rojo'] };
function mgCargaImg(src, listo) {
  return new Promise(fin => { const im = new Image(); im.decoding = 'async'; im.onload = () => { listo(im); fin(); }; im.onerror = fin; im.src = NUCLEO.ruta(src); });   // con su huella o su ?v= (NUCLEO.ruta, ADR 276)
}
// los dibujos de los menús en HTML: cuando uno carga, el body recibe la clase mg-img-<nombre> y merge.css lo usa en vez del dibujo de código
const mgCargaMenu = k => mgCargaImg('img/' + k + '.png', () => document.body.classList.add('mg-img-' + k));
const mgCargaSprite = k => mgCargaImg(SPRITES[k], im => { MG_IMG[k] = im; });
const mgPortadaLista = () => { if (!MG_PORTADA.lista) { MG_PORTADA.lista = true; MG_PORTADA.desde = performance.now(); document.body.classList.add('mg-listo'); } };
setTimeout(mgPortadaLista, 6000);
Promise.all([...MG_PORTADA.claves.map(mgCargaSprite), ...MG_PORTADA.menus.map(mgCargaMenu)]).then(() => {
  mgPortadaLista();
  for (const k in SPRITES) if (!MG_PORTADA.claves.includes(k)) mgCargaSprite(k);
  for (const k of ['panel', 'carta', 'nivel', 'candado']) mgCargaMenu(k);
});
const MG_CACHE = new Map();   // «tipo:tamaño» -> lienzo ya reducido
function mgSpriteListo(tipo, lado) {
  const im = MG_IMG[tipo]; if (!im) return null;
  const k = tipo + ':' + lado; let cv = MG_CACHE.get(k);
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = cv.height = lado;
    const c = cv.getContext('2d'), r = Math.min(lado / im.width, lado / im.height);
    c.imageSmoothingQuality = 'high';
    c.drawImage(im, (lado - im.width * r) / 2, (lado - im.height * r) / 2, im.width * r, im.height * r);
    MG_CACHE.set(k, cv);
  }
  return cv;
}
// Dibuja la imagen `k` (si ya ha cargado) en el rectángulo dado; devuelve false si no está, para que se use el dibujo de relleno
function mgImg(c, k, x, y, w, h) {
  const im = MG_IMG[k]; if (!im) return false;
  if (Math.abs(w / h - im.width / im.height) > 0.2) { c.drawImage(im, x, y, w, h); return true; }   // apaisados (tablón, logo): tal cual
  const lado = Math.max(16, Math.round(Math.max(w, h) * mgK())), sp = mgSpriteListo(k, lado);
  c.drawImage(sp || im, x, y, w, h); return true;
}
// Dibuja la pieza `tipo` centrada en (x, y), de `t` de lado (en unidades lógicas). k = escala real de la pantalla (para la nitidez).
function mgDibujaPieza(c, tipo, x, y, t, k = 1, dorada = false) {
  if (!tipo) return;
  if (dorada) {   // la dorada: un halo que brilla detrás
    const g = c.createRadialGradient(x, y, t * 0.1, x, y, t * 0.62);
    g.addColorStop(0, 'rgba(255,236,140,.95)'); g.addColorStop(1, 'rgba(255,200,60,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, t * 0.62, 0, Math.PI * 2); c.fill();
  }
  const lado = Math.max(16, Math.round(t * k)), sp = mgSpriteListo(tipo, lado);
  if (sp) { c.drawImage(sp, x - t / 2, y - t / 2, t, t); return; }
  mgSustituto(c, tipo, x, y, t);
}
// el dibujo de relleno: una base de hierba, el cuerpo con el color de la pieza y su nombre corto
function mgSustituto(c, tipo, x, y, t) {
  const P = MG_PIEZAS[tipo] || { col: '#ccc', nombre: tipo }, n = MG_CADENA.indexOf(tipo);
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineWidth = Math.max(2, t * 0.05); c.strokeStyle = OL;
  const base = !['zorro', 'cuervo', 'semilla', 'flotante'].includes(tipo);
  if (base) { c.beginPath(); c.ellipse(0, t * 0.28, t * 0.4, t * 0.13, 0, 0, Math.PI * 2); c.fillStyle = '#5cbf4a'; c.fill(); c.stroke(); }
  c.fillStyle = P.col; c.beginPath();
  if (tipo === 'zorro') {   // cabeza con orejas
    c.moveTo(-t * 0.3, -t * 0.05); c.lineTo(-t * 0.26, -t * 0.36); c.lineTo(-t * 0.08, -t * 0.16); c.lineTo(t * 0.08, -t * 0.16); c.lineTo(t * 0.26, -t * 0.36); c.lineTo(t * 0.3, -t * 0.05); c.quadraticCurveTo(t * 0.2, t * 0.3, 0, t * 0.3); c.quadraticCurveTo(-t * 0.2, t * 0.3, -t * 0.3, -t * 0.05);
  } else if (tipo === 'cuervo') { c.ellipse(0, 0, t * 0.26, t * 0.3, 0, 0, Math.PI * 2); }
  else if (tipo === 'semilla') { c.moveTo(0, -t * 0.34); c.quadraticCurveTo(t * 0.3, t * 0.05, 0, t * 0.3); c.quadraticCurveTo(-t * 0.3, t * 0.05, 0, -t * 0.34); }
  else if (n >= 3 || tipo === 'cueva') {   // edificios: una casa que crece con el nivel
    const h = t * (0.28 + Math.max(0, n - 3) * 0.04), w = t * 0.3;
    c.rect(-w, t * 0.24 - h, w * 2, h); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-w - t * 0.05, t * 0.24 - h); c.lineTo(0, t * 0.24 - h - t * 0.2); c.lineTo(w + t * 0.05, t * 0.24 - h); c.closePath(); c.fillStyle = '#d4543c';
  } else { c.ellipse(0, t * 0.06, t * 0.22 + Math.max(0, n) * t * 0.02, t * 0.22, 0, 0, Math.PI * 2); }
  c.fill(); c.stroke();
  if (tipo === 'zorro' || tipo === 'cuervo') {   // ojos
    c.fillStyle = '#fff'; [-1, 1].forEach(s => { c.beginPath(); c.arc(s * t * 0.1, 0, t * 0.05, 0, Math.PI * 2); c.fill(); });
    c.fillStyle = OL; [-1, 1].forEach(s => { c.beginPath(); c.arc(s * t * 0.1, 0, t * 0.025, 0, Math.PI * 2); c.fill(); });
  }
  const nombre = tr(P.nombre), corto = nombre.length > 9 ? nombre.slice(0, 8) + '.' : nombre;
  c.font = `800 ${Math.round(t * 0.15)}px "Baloo 2", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = Math.max(2, t * 0.04); c.strokeStyle = '#fff'; c.strokeText(corto, 0, t * 0.4); c.fillStyle = OL; c.fillText(corto, 0, t * 0.4);
  c.restore();
}

;
// Fans of Merge · las LOSETAS del camino de tierra, pintadas a mano como en Animal Crossing (no una forma recortada por código).
// De una losa grande de Yoshi (un cuadrado de tierra sobre hierba, img/losa.png) salen la tierra lisa del centro y los 4 bordes rectos,
// con la hierba, las flores y las piedrecitas pintadas comiéndose el borde. El contorno del camino es una sola línea que da la vuelta sin
// cortes: los tramos rectos llevan el borde pintado y cada curva, ese mismo borde doblado (mgBordeCurvo), así todo casa y enlaza suave.
// Dentro, unos detallitos de Yoshi repartidos al azar (mgDetalles). El dibujo en la partida y el camino de repuesto están en js/camino.js.
'use strict';
// Medidas, en partes del lado de la imagen (merge_losas.py deja el cuadrado de tierra en los 2/3 del centro):
// B = el borde de la losa (hierba, ondas y un poco de tierra); E = hasta dónde llega su esquina redonda (los lados se toman sin ella);
// O = cuánta tierra de más lleva cada pieza por dentro, que se funde con el centro; F = cuánta hierba se desvanece por fuera, para fundirse con el suelo;
// C = desde dónde se toma el centro liso.
// En partes de casilla: I = el margen de hierba que deja la tierra dentro de su casilla (como en Triple Town); S = cuánto más estrecho que la losa
// es el pasillo que la une con la vecina, por cada lado; A = lo ancho que se pinta el borde B; R = el radio más grande de una curva;
// T = cuántas casillas cubre cada copia de la textura del relleno.
const MG_LOSA = { de: '', piezas: null, B: 0.2, E: 0.38, O: 0.06, F: 0.14, C: 0.34, I: 0.16, S: 0.15, A: 0.22, R: 0.24, T: 2.6 };
// recorta una zona (x, y, w, h) de una imagen y la desvanece por los lados que se le digan: f = [izquierda, derecha, arriba, abajo], en px de la imagen
function mgLosaTrozo(im, x, y, w, h, f) {
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h));
  const c = cv.getContext('2d'); c.drawImage(im, x, y, w, h, 0, 0, cv.width, cv.height);
  c.globalCompositeOperation = 'destination-in';
  const tira = (L, horiz, f0, f1) => {
    if (!f0 && !f1) return;
    const g = horiz ? c.createLinearGradient(0, 0, L, 0) : c.createLinearGradient(0, 0, 0, L);
    g.addColorStop(0, f0 ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)'); g.addColorStop(Math.min(0.49, f0 / L), 'rgba(0,0,0,1)');
    g.addColorStop(Math.max(0.51, 1 - f1 / L), 'rgba(0,0,0,1)'); g.addColorStop(1, f1 ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
    c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
  };
  tira(cv.width, true, f[0], f[1]); tira(cv.height, false, f[2], f[3]);
  return cv;
}
function mgLosetasPrepara() {
  const A = MG_IMG.LOSA;
  if (!A) return false;
  if (MG_LOSA.de === A.src) return true;
  const L = MG_LOSA, w = A.width, b = w * L.B, o = w * L.O, f = w * L.F, e = w * L.E + o, lado = w - 2 * (e - o);   // lado = lo que queda de lado entre esquinas
  const cc = w * L.C, P = { c: mgLosaTrozo(A, cc, cc, w - 2 * cc, w - 2 * cc, [0, 0, 0, 0]) };   // el centro: tierra lisa, sin las manchas de cerca del borde (al voltearse formarían una flor en cada cruce)
  // los lados (sin sus esquinas): hierba por fuera, que se desvanece, y un poco de tierra por dentro, que se funde con el centro
  P.n = mgLosaTrozo(A, e - o, 0, lado, b + o, [0, 0, f, o]); P.s = mgLosaTrozo(A, e - o, w - b - o, lado, b + o, [0, 0, o, f]);
  P.o = mgLosaTrozo(A, 0, e - o, b + o, lado, [f, o, 0, 0]); P.e = mgLosaTrozo(A, w - b - o, e - o, b + o, lado, [o, f, 0, 0]);
  MG_LOSA.piezas = P; MG_LOSA.de = A.src;
  return true;
}
// Un borde pintado doblado en un cuarto de círculo de centro (cx, cy) y radio r, desde el punto t1 hasta el t2 (vistos desde el centro).
// Es el mismo borde de la losa (P.n), a tiras finas, así tiene el mismo trazo, color y grosor que los bordes rectos. fuera = true si la
// hierba queda por fuera de la curva (esquina de la tierra); false si queda por dentro (rincón, donde dos caminos se juntan en ángulo).
function mgBordeCurvo(c, cx, cy, r, t1, t2, fuera, sb, so) {
  const pz = MG_LOSA.piezas.n, grosor = sb + so, rr = pz.height / grosor;
  const a0 = Math.atan2(t1[1] - cy, t1[0] - cx); let a1 = Math.atan2(t2[1] - cy, t2[0] - cx);
  if (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; if (a0 - a1 > Math.PI) a1 += 2 * Math.PI;
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * (r + sb) / 3)), paso = (a1 - a0) / n;
  const b0 = fuera ? 0 : Math.max(0, sb - r + 0.5), b1 = fuera ? Math.min(grosor, r + sb - 0.5) : grosor;   // lo que cabe sin cruzar el centro
  for (let i = 0; i < n; i++) {
    const ang = a0 + paso * (i + 0.5), er = [Math.cos(ang), Math.sin(ang)], et = [-er[1], er[0]];
    const ancho = Math.abs(paso) * (r + sb) * 1.2, u = (i * Math.abs(paso) * r * rr) % Math.max(1, pz.width - ancho * rr);
    // la tira: a lo largo de la curva (et) y de través (er): la hierba, por fuera o por dentro según la curva
    c.save();
    if (fuera) c.transform(et[0], et[1], -er[0], -er[1], cx + er[0] * (r + sb), cy + er[1] * (r + sb));
    else c.transform(et[0], et[1], er[0], er[1], cx + er[0] * (r - sb), cy + er[1] * (r - sb));
    c.drawImage(pz, u, b0 * rr, Math.max(1, ancho * rr), (b1 - b0) * rr, -ancho / 2, b0, ancho, b1 - b0);
    c.restore();
  }
}
// El relleno del camino. Si ha llegado la textura de Yoshi (img/adoquin.jpg, sin costuras), esa: grande (cada copia cubre MG_LOSA.T casillas),
// empezando en un sitio al azar y girada al azar en cada partida, para que no se note que se repite. Si no, la tierra lisa del centro de
// la losa y sus tres reflejos, en un cuadro de 2x2 que se repite sin juntas.
function mgTierraPatron(c, cs) {
  const P = MG_LOSA.piezas, k = mgK(), tex = MG_IMG.ADOQUIN;
  if (tex) {
    const sem = MG_P.semillaCamino || 1, lado = cs * MG_LOSA.T, giro = (sem % 4) * Math.PI / 2, dx = (sem % 997) / 997 * lado, dy = (sem % 991) / 991 * lado;
    const pat = c.createPattern(tex, 'repeat'), e = lado / tex.width;
    pat.setTransform(new DOMMatrix().translate(MG_V.bx + dx, MG_V.by + dy).rotate(giro * 180 / Math.PI).scale(e, e));
    return pat;
  }
  const lado = Math.round(cs * k), clave = lado + '|' + MG_LOSA.de;
  if (MG_LOSA.patronDe !== clave) {
    const cv = document.createElement('canvas'); cv.width = cv.height = lado * 2; const g = cv.getContext('2d');
    for (const [vx, vy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.save(); g.translate(lado * (vx < 0 ? 2 : 0), lado * (vy < 0 ? 2 : 0)); g.scale(vx, vy); g.drawImage(P.c, 0, 0, lado, lado); g.restore(); }
    MG_LOSA.patron = cv; MG_LOSA.patronDe = clave;
  }
  const pat = c.createPattern(MG_LOSA.patron, 'repeat');
  pat.setTransform(new DOMMatrix([1 / k, 0, 0, 1 / k, MG_V.bx, MG_V.by]));
  return pat;
}
// Manchas suaves de luz y sombra encima del relleno, distintas en cada partida: rompen aún más la repetición
function mgTierraManchas(c, cs) {
  // un ruido suave en una imagen diminuta (8 puntos por casilla) que se estira con suavizado: manchas difusas, sin bordes
  const sem = MG_P.semillaCamino || 1, ruido = mgRuido(sem + 31), n = MG_CFG.lado, q = 8, W = n * q;
  const cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d'), im = g.createImageData(W, W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const v = ruido(x / 11, y / 11) - 0.5, i = (y * W + x) * 4;
    if (v > 0) { im.data[i] = 255; im.data[i + 1] = 238; im.data[i + 2] = 195; im.data[i + 3] = Math.min(60, v * 150); }
    else { im.data[i] = 95; im.data[i + 1] = 62; im.data[i + 2] = 30; im.data[i + 3] = Math.min(50, -v * 130); }
  }
  g.putImageData(im, 0, 0);
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cv, MG_V.bx, MG_V.by, n * cs, n * cs); c.restore();
}
// Pinta el camino con las losetas en el lienzo c (ya con la escala puesta). libre(x, y) dice si una casilla es del camino.
// Como en Triple Town, la tierra no llena la casilla: deja un margen de hierba (MG_LOSA.I) y solo llega al borde por donde sigue el camino,
// y por ahí con un pasillo más estrecho que la losa (le quita MG_LOSA.S por cada lado). Para eso cada casilla se parte en 5x5 trocitos
// (margen, hombro, medio, hombro, margen): los 3x3 del centro son la losa, siempre de tierra; el medio de un margen es el pasillo, de tierra
// si esa vecina es camino; las esquinas y los hombros de los márgenes son siempre hierba.
// Con los trocitos de tierra se saca el contorno entero del camino (una línea que da la vuelta sin cortes) y se redondea cada esquina con el
// radio más grande que cabe (la mitad del tramo recto más corto de los dos que llegan a ella): así las curvas enlazan suaves, también en
// el estrechamiento del pasillo. La tierra se rellena con esa forma; los tramos rectos llevan el borde pintado y las curvas, ese borde doblado.
function mgLosetasPinta(c, libre) {
  const L = MG_LOSA, P = L.piezas, cs = MG_V.cs, n = MG_CFG.lado, ins = cs * L.I;
  const esc = cs * L.A / L.B;   // px de pantalla por cada parte de imagen: el borde B se pinta de ancho A
  const sb = esc * L.B, so = esc * L.O, Rmax = cs * L.R;
  const sh = cs * L.S, off = [0, ins, ins + sh, cs - ins - sh, cs - ins, cs];
  const camino = (x, y) => x >= 0 && y >= 0 && x < n && y < n && libre(x, y);
  // ¿es tierra el trocito (i, j) de la casilla (x, y)? en coordenadas globales de trocito: gx = 5x + i
  const T = (gx, gy) => {
    const x = Math.floor(gx / 5), y = Math.floor(gy / 5), i = gx - 5 * x, j = gy - 5 * y;
    if (!camino(x, y)) return false;
    if (i >= 1 && i <= 3 && j >= 1 && j <= 3) return true;   // la losa
    if (i === 2 && (j === 0 || j === 4)) return camino(x, y + (j ? 1 : -1));   // el pasillo de arriba o abajo
    if (j === 2 && (i === 0 || i === 4)) return camino(x + (i ? 1 : -1), y);   // el de la izquierda o la derecha
    return false;
  };
  const PX = g => MG_V.bx + Math.floor(g / 5) * cs + off[((g % 5) + 5) % 5], PY = g => MG_V.by + Math.floor(g / 5) * cs + off[((g % 5) + 5) % 5];   // la esquina de un trocito, en px
  const celdas = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (camino(x, y)) celdas.push([x, y]);
  const trozos = []; for (const [x, y] of celdas) for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (T(5 * x + i, 5 * y + j)) trozos.push([5 * x + i, 5 * y + j]);
  // 1) las aristas del contorno, con la tierra a la derecha (y hacia abajo): de cada trocito, sus lados que dan a la hierba
  const sale = new Map(), clave = (a, b) => a + ',' + b;
  const arista = (x0, y0, x1, y1, nx, ny) => sale.set(clave(x0, y0), { x0, y0, x1, y1, nx, ny });
  for (const [gx, gy] of trozos) {
    if (!T(gx, gy - 1)) arista(gx, gy, gx + 1, gy, 0, -1);
    if (!T(gx + 1, gy)) arista(gx + 1, gy, gx + 1, gy + 1, 1, 0);
    if (!T(gx, gy + 1)) arista(gx + 1, gy + 1, gx, gy + 1, 0, 1);
    if (!T(gx - 1, gy)) arista(gx, gy + 1, gx, gy, -1, 0);
  }
  // 2) las vueltas: se siguen las aristas y se juntan las seguidas que van rectas en tramos
  const vueltas = [], vistas = new Set();
  for (const [k0] of sale) {
    if (vistas.has(k0)) continue;
    const tramos = []; let k = k0;
    while (!vistas.has(k) && sale.has(k)) {
      vistas.add(k); const e = sale.get(k), u = tramos[tramos.length - 1];
      if (u && u.nx === e.nx && u.ny === e.ny) { u.x1 = e.x1; u.y1 = e.y1; } else tramos.push({ ...e });
      k = clave(e.x1, e.y1);
    }
    const p = tramos[0], u = tramos[tramos.length - 1];
    if (tramos.length > 1 && p.nx === u.nx && p.ny === u.ny) { u.x1 = p.x1; u.y1 = p.y1; tramos.shift(); }   // la vuelta empezó a mitad de un tramo
    for (const t of tramos) { t.a = [PX(t.x0), PY(t.y0)]; t.b = [PX(t.x1), PY(t.y1)]; t.len = Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]); t.d = [(t.b[0] - t.a[0]) / t.len, (t.b[1] - t.a[1]) / t.len]; }
    // el radio de cada esquina (al final de cada tramo): el más grande que cabe sin comerse más de medio tramo
    tramos.forEach((t, i) => { const s = tramos[(i + 1) % tramos.length]; t.r = Math.min(Rmax, t.len / 2, s.len / 2); t.fuera = t.d[0] * s.d[1] - t.d[1] * s.d[0] > 0; });
    vueltas.push(tramos);
  }
  // 3) la tierra: la forma entera con las esquinas redondeadas (los huecos de hierba de dentro van al revés y quedan vacíos)
  const forma = () => {
    c.beginPath();
    for (const tr of vueltas) {
      const m = tr.length, ini = tr[m - 1];
      c.moveTo((tr[0].a[0] + tr[0].b[0]) / 2, (tr[0].a[1] + tr[0].b[1]) / 2);
      for (let i = 0; i < m; i++) { const t = tr[i], s = tr[(i + 1) % m]; c.arcTo(t.b[0], t.b[1], (s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, t.r); }
      c.closePath(); void ini;
    }
  };
  forma(); c.fillStyle = mgTierraPatron(c, cs); c.fill('nonzero');
  c.save(); forma(); c.clip('nonzero'); mgTierraManchas(c, cs); mgDetalles(c, celdas, trozos, g => PX(g), g => PX(g + 1), g => PY(g), g => PY(g + 1), cs); c.restore();
  // 4) los bordes rectos (cada tramo, sin lo que se lleva la curva de cada punta)
  const tira = (pz, horiz, a0, a1, q0, grosor, base) => {   // la tira pintada se repite en espejo desde la esquina del tablero: sin cortes
    const largo = horiz ? pz.width : pz.height, r = (horiz ? pz.height : pz.width) / grosor;
    let a = a0;
    while (a < a1 - 0.01) {
      const u = (a - base) * r, k = Math.floor(u / largo + 1e-6), dentro = u - k * largo;
      const fin = Math.min(a1, a + (largo - dentro) / r), len = (fin - a) * r, s0 = k % 2 ? largo - dentro - len : dentro;
      c.save();
      if (horiz) { c.translate(k % 2 ? fin : a, q0); c.scale(k % 2 ? -1 : 1, 1); c.drawImage(pz, s0, 0, len, pz.height, 0, 0, fin - a + 0.6, grosor); }
      else { c.translate(q0, k % 2 ? fin : a); c.scale(1, k % 2 ? -1 : 1); c.drawImage(pz, 0, s0, pz.width, len, 0, 0, grosor, fin - a + 0.6); }
      c.restore(); a = fin;
    }
  };
  for (const tr of vueltas) tr.forEach((t, i) => {
    const antes = tr[(i - 1 + tr.length) % tr.length].r, a = [t.a[0] + t.d[0] * antes, t.a[1] + t.d[1] * antes], b = [t.b[0] - t.d[0] * t.r, t.b[1] - t.d[1] * t.r];
    if (t.ny) { const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]); tira(t.ny < 0 ? P.n : P.s, true, x0, x1, t.ny < 0 ? a[1] - sb : a[1] - so, sb + so, MG_V.bx); }
    else { const y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); tira(t.nx < 0 ? P.o : P.e, false, y0, y1, t.nx < 0 ? a[0] - sb : a[0] - so, sb + so, MG_V.by); }
  });
  // 5) las curvas: el mismo borde, doblado
  for (const tr of vueltas) tr.forEach((t, i) => {
    const s = tr[(i + 1) % tr.length], r = t.r, t1 = [t.b[0] - t.d[0] * r, t.b[1] - t.d[1] * r], t2 = [t.b[0] + s.d[0] * r, t.b[1] + s.d[1] * r];
    const cx = t1[0] + (t.fuera ? -t.nx : t.nx) * r, cy = t1[1] + (t.fuera ? -t.ny : t.ny) * r;
    mgBordeCurvo(c, cx, cy, r, t1, t2, t.fuera, sb, so);
  });
}
// Los detallitos del interior del camino, pintados por Yoshi (MG_DETALLES en js/sprites.js): cada casilla lleva de 0 a 3, elegidos al azar
// con la semilla de la partida, sin repetir en la misma casilla, girados, volteados y de tamaños distintos, y alguno en los pasillos.
// Así ninguna casilla se parece a otra. Van debajo de los bordes, que los tapan si se salen un poco.
function mgDetalles(c, celdas, trozos, tx0, tx1, ty0, ty1, cs) {
  const listos = MG_DETALLES.filter(([d]) => MG_IMG['DET_' + d]); if (!listos.length) return;
  const sem = MG_P.semillaCamino || 1, k = mgK();
  const azar = (a, b, i) => { let n = (a * 374761393 + b * 668265263 + i * 2246822519 + sem * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const pon = (d, tam, gira, x, y, r1, r2, r3) => {
    const t = cs * tam * (0.8 + r1 * 0.35), sp = mgSpriteListo('DET_' + d, Math.max(16, Math.round(t * k))); if (!sp) return;
    c.save(); c.translate(x, y); c.rotate(gira ? r2 * Math.PI * 2 : (r2 - 0.5) * 0.4); c.scale(r3 < 0.5 ? -1 : 1, 1);
    c.globalAlpha = d === 'huellas' ? 0.7 : 0.95; c.drawImage(sp, -t / 2, -t / 2, t, t); c.restore();
  };
  for (const [x, y] of celdas) {
    // la losa de la casilla (sus 3x3 trocitos del centro), con un poco de margen para que no pisen el borde
    const g0 = 5 * x + 1, h0 = 5 * y + 1, x0 = tx0(g0), x1 = tx1(g0 + 2), y0 = ty0(h0), y1 = ty1(h0 + 2), m = cs * 0.08;
    const cuantos = Math.floor(azar(x, y, 0) * 3.4), usados = new Set(), puestos = [];
    for (let i = 0; i < cuantos; i++) {
      let elegido = null;
      for (let prueba = 0; prueba < 6 && !elegido; prueba++) { const e = listos[Math.floor(azar(x, y, 10 + i * 7 + prueba) * listos.length)]; if (!usados.has(e[0])) elegido = e; }
      if (!elegido) continue;
      let px = 0, py = 0, ok = false;
      for (let prueba = 0; prueba < 8 && !ok; prueba++) {   // un sitio que no pise a otro detallito
        px = x0 + m + azar(x, y, 100 + i * 13 + prueba) * (x1 - x0 - 2 * m); py = y0 + m + azar(x, y, 200 + i * 13 + prueba) * (y1 - y0 - 2 * m);
        ok = puestos.every(([qx, qy]) => Math.hypot(qx - px, qy - py) > cs * 0.2);
      }
      if (!ok) continue;
      usados.add(elegido[0]); puestos.push([px, py]);
      pon(elegido[0], elegido[1], elegido[2], px, py, azar(x, y, 300 + i), azar(x, y, 400 + i), azar(x, y, 500 + i));
    }
  }
  // y, a veces, uno pequeño en un pasillo
  for (const [gx, gy] of trozos) {
    const i = gx % 5, j = gy % 5; if (!((i === 2 && j === 0) || (i === 0 && j === 2))) continue;   // un pasillo por unión (el de arriba y el de la izquierda)
    if (azar(gx, gy, 600) > 0.4) continue;
    const e = listos.filter(([d]) => ['guijarros', 'hoja', 'trebol', 'florecita', 'huellas'].includes(d)); if (!e.length) continue;
    const d = e[Math.floor(azar(gx, gy, 601) * e.length)], cx = j === 0 ? (tx0(gx) + tx1(gx)) / 2 : tx0(gx), cy = j === 0 ? ty0(gy) : (ty0(gy) + ty1(gy)) / 2;
    pon(d[0], d[1] * 0.8, d[2], cx, cy, azar(gx, gy, 602), azar(gx, gy, 603), azar(gx, gy, 604));
  }
}
// el camino entero, dibujado una vez en su propio lienzo (a la escala real k de la pantalla)
function mgLosetasLienzo(libre, k) {
  const cv = document.createElement('canvas'); cv.width = Math.ceil(540 * k); cv.height = Math.ceil(MG_V.H * k);
  const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high';
  mgLosetasPinta(c, libre);
  return cv;
}

;
// Fans of Merge · el CAMINO en la partida (mgPintaCaminos: losetas de js/losetas.js, charcos de la lluvia) y su camino de repuesto
// (mgCaminoLienzo: una forma recortada por código con la textura de tierra, mientras la losa de Yoshi no ha cargado).
'use strict';
// Ruido suave (value noise) con semilla: devuelve una función (x, y) → 0..1 que cambia despacio. Sirve para que el borde del camino ondule.
function mgRuido(semilla) {
  const h = (x, y) => { let n = (x * 374761393 + y * 668265263 + semilla * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi);
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}
// El dibujo del camino, hecho una vez por partida: cada casilla es un cuadrado de tierra pintada que solo redondea las esquinas
// que dan a la hierba; donde se toca con otra casilla del camino, sigue recto y se une. Hundido, con el borde difuso y una sombra por dentro.
function mgCaminoLienzo(libre, k) {
  const cs = MG_V.cs, n = MG_CFG.lado, W = Math.ceil(540 * k), H = Math.ceil(MG_V.H * k), r = cs * 0.24;
  const forma = (c, pad) => {
    c.beginPath();
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!libre(x, y)) continue;
      const L = libre(x - 1, y), R = libre(x + 1, y), U = libre(x, y - 1), D = libre(x, y + 1), une = 1;   // hacia otra casilla del camino se pasa un poco: sin costura
      const x0 = MG_V.bx + x * cs - (L ? une : pad), y0 = MG_V.by + y * cs - (U ? une : pad), x1 = MG_V.bx + (x + 1) * cs + (R ? une : pad), y1 = MG_V.by + (y + 1) * cs + (D ? une : pad);
      const ri = (a, b) => (a || b ? 0 : r + pad);   // la esquina solo se redondea si no sigue el camino por ninguno de sus dos lados
      const tl = ri(L, U), tr = ri(R, U), br = ri(R, D), bl = ri(L, D);
      c.moveTo(x0 + tl, y0); c.lineTo(x1 - tr, y0); c.arcTo(x1, y0, x1, y0 + tr, tr); c.lineTo(x1, y1 - br); c.arcTo(x1, y1, x1 - br, y1, br);
      c.lineTo(x0 + bl, y1); c.arcTo(x0, y1, x0, y1 - bl, bl); c.lineTo(x0, y0 + tl); c.arcTo(x0, y0, x0 + tl, y0, tl); c.closePath();
    }
  };
  const capa = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); return [cv, x]; };
  const bl = px => `blur(${Math.max(1, Math.round(px * k))}px)`;
  // como en los juegos de este tipo: el camino es orgánico (todas las esquinas redondas, también las de dentro), un poco hundido,
  // con el borde difuso y una sombra suave por dentro, para que se funda con la hierba.
  // La forma: los cuadrados de las casillas, difuminados y vueltos a cortar por la mitad: así se redondea todo por igual.
  const [masc, m] = capa(); m.filter = bl(cs * 0.2); forma(m, cs * 0.02); m.fillStyle = '#000'; m.fill('nonzero');
  const d = m.getImageData(0, 0, W, H), a = d.data;
  const [borde, bo] = capa(); const db = bo.createImageData(W, H), ab = db.data;   // el contorno: la misma forma un poco más ancha, en marrón
  // el corte no es a la misma altura en todas partes: un ruido suave lo mueve, y el borde sale ondulado e irregular, como tierra pisada
  const ruido = mgRuido(MG_P.semillaCamino || 1), esc = 1 / (cs * k);
  for (let i = 3, p = 0; i < a.length; i += 4, p++) {
    ab[i - 3] = 107; ab[i - 2] = 69; ab[i - 1] = 35;
    if (a[i] === 0) continue;
    if (a[i] === 255) { ab[i] = 255; continue; }
    const px = (p % W) * esc, py = ((p / W) | 0) * esc;
    const corte = 0.45 + (ruido(px * 1.8, py * 1.8) - 0.5) * 0.55 + (ruido(px * 6, py * 6) - 0.5) * 0.22;
    const al = a[i] / 255, ve = (al - corte + 0.075) / 0.05;
    ab[i] = ve <= 0 ? 0 : ve >= 1 ? 255 : Math.round(ve * ve * (3 - 2 * ve) * 255);
    const v = (al - corte) / 0.05; a[i] = v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * v * (3 - 2 * v) * 255);
  }
  m.putImageData(d, 0, 0); bo.putImageData(db, 0, 0);
  const [lienzo, c] = capa(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.filter = bl(cs * 0.05); c.globalAlpha = 0.18; c.drawImage(masc, 0, 0); c.globalAlpha = 1; c.filter = 'none';   // la hierba se oscurece un poco junto al camino
  const [tierra, t] = capa();
  t.fillStyle = t.createPattern(MG_IMG.TIERRA, 'repeat'); t.fillRect(0, 0, 540, MG_V.H);
  t.fillStyle = 'rgba(150,125,70,.10)'; t.fillRect(0, 0, 540, MG_V.H);   // tierra pisada, cálida
  t.setTransform(1, 0, 0, 1, 0, 0);
  const [sombra, so] = capa(); so.setTransform(1, 0, 0, 1, 0, 0);   // la sombra de dentro: más fuerte arriba y a la izquierda, como un hueco
  so.fillStyle = 'rgba(80,58,25,.40)'; so.fillRect(0, 0, W, H);
  so.globalCompositeOperation = 'destination-out'; so.filter = bl(cs * 0.08); so.drawImage(masc, cs * 0.03 * k, cs * 0.045 * k);
  t.drawImage(sombra, 0, 0);
  t.globalCompositeOperation = 'destination-in'; t.drawImage(masc, 0, 0);
  c.globalAlpha = 0.85; c.drawImage(borde, 0, 0); c.globalAlpha = 1;   // contorno marrón, como el de los dibujos
  c.drawImage(tierra, 0, 0);
  // los adornos pintados por Yoshi a lo largo del borde (matitas, piedrecitas, florecillas): siempre en los mismos sitios en la partida
  const adornos = ['ADORNO1', 'ADORNO2', 'ADORNO3', 'ADORNO4', 'ADORNO5', 'ADORNO6'].filter(q => MG_IMG[q]);
  if (adornos.length) {
    c.setTransform(k, 0, 0, k, 0, 0);
    const azar = mgRuido((MG_P.semillaCamino || 1) + 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!libre(x, y)) continue;
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy], lado) => {
        if (libre(x + dx, y + dy)) return;   // solo donde el camino da a la hierba
        const z = azar(x * 3.7 + lado * 1.3, y * 2.9 + lado), cuantos = z < 0.35 ? 0 : z < 0.8 ? 1 : 2;
        for (let i = 0; i < cuantos; i++) {
          const u = azar(x * 5.1 + i * 2.3 + lado, y * 4.3 + i), q = adornos[Math.floor(azar(x * 7 + i, y * 9 + lado) * adornos.length * 0.999)];
          const along = (u - 0.5) * cs * 0.7, l = cs * (0.2 + azar(x + i * 3, y * 2 + lado) * 0.1);
          const cx = mgCx(x) + (dx ? dx * cs * 0.44 : along), cy = mgCy(y) + (dy ? dy * cs * 0.44 : along);
          mgImg(c, q, cx - l / 2, cy - l / 2, l, l);
        }
      });
    }
  }
  return lienzo;
}
function mgPintaCaminos(c, t) {
  const P = MG_P, cs = MG_V.cs, n = MG_CFG.lado, B = P.B, r = cs * 0.38, E = P.evento;
  const libre = (x, y) => mgDentro(x, y) && P.camino.has(y * 8 + x);   // el camino es fijo en cada partida: no cambia al poner piezas
  const forma = (pad) => {   // cada casilla libre es una mancha redonda, unida a las libres de al lado
    c.beginPath();
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!libre(x, y)) continue;
      const cx = mgCx(x), cy = mgCy(y);
      rrPath(c, cx - r - pad, cy - r - pad, (r + pad) * 2, (r + pad) * 2, r * 0.55 + pad);
      if (libre(x + 1, y)) c.rect(cx, cy - r * 0.7 - pad, cs, (r * 0.7 + pad) * 2);
      if (libre(x, y + 1)) c.rect(cx - r * 0.7 - pad, cy, (r * 0.7 + pad) * 2, cs);
    }
  };
  if (MG_IMG.TIERRA) {   // el camino, como en los juegos de este tipo: una casilla de tierra por hueco, y las que se tocan se unen
    const losas = mgLosetasPrepara();   // con las losetas pintadas por Yoshi (js/losetas.js); si aún no están, la forma recortada de abajo
    const k = mgK(), clave = [k, MG_V.H, MG_CFG.lado, cs, [...P.camino].join(','), MG_IMG.TIERRA.src, losas, ['ADORNO1', 'ADORNO2', 'ADORNO3', 'ADORNO4', 'ADORNO5', 'ADORNO6'].filter(q => MG_IMG[q]).length, MG_DETALLES.filter(([d]) => MG_IMG['DET_' + d]).length, P.semillaCamino, !!MG_IMG.ADOQUIN].join('|');   // se rehace cuando llega un dibujo
    if (MG_V.caminoClave !== clave) { MG_V.caminoLienzo = losas ? mgLosetasLienzo(libre, k) : mgCaminoLienzo(libre, k); MG_V.caminoClave = clave; }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(MG_V.caminoLienzo, 0, 0); c.restore();
  } else {
  forma(3); c.fillStyle = 'rgba(70,60,20,.45)'; c.fill('nonzero');
  forma(0); c.fillStyle = '#c9b46e'; c.fill('nonzero');
  // piedrecitas del camino (fijas por casilla)
  c.fillStyle = 'rgba(120,100,50,.35)';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (libre(x, y)) for (let i = 0; i < 3; i++) { const s = (x * 7 + y * 13 + i * 5) % 11; c.beginPath(); c.arc(mgCx(x) - r * 0.6 + s * 4.5, mgCy(y) - r * 0.5 + ((s * 3 + i * 17) % 22) * 2.4, 2 + (s % 2), 0, MG_TAU); c.fill(); }
  }
  if (E && E.casillas.size) {   // las casillas mojadas: un charco azul con gotas y su x2
    for (const k of E.casillas) {
      const x = k % 8, y = (k / 8) | 0, cx = mgCx(x), cy = mgCy(y);
      if (!mgImg(c, 'CHARCO', cx - cs * 0.48, cy - cs * 0.2, cs * 0.96, cs * 0.6)) { c.beginPath(); c.ellipse(cx, cy + cs * 0.2, cs * 0.44, cs * 0.22, 0, 0, MG_TAU); c.fillStyle = 'rgba(110,190,255,.55)'; c.fill(); }
      c.fillStyle = 'rgba(220,240,255,.85)';
      for (let i = 0; i < 3; i++) { const gy = (t * 70 + i * 29) % (cs * 0.8); c.beginPath(); c.ellipse(cx - cs * 0.3 + i * cs * 0.3, cy - cs * 0.45 + gy, 2.2, 6, 0, 0, MG_TAU); c.fill(); }
      mgTexto(c, 'x2', cx + cs * 0.32, cy - cs * 0.34, 15, '#bfe6ff', 'center', OL);
    }
  }
}

;
// Fans of Merge · BICHOS: cómo se mueven y respiran el zorro y el cuervo. Andan a saltitos (dos por casilla) con su estirar y encoger,
// el zorro mira hacia donde va, el cuervo aletea cuando salta, y quietos respiran y de vez en cuando cambian de postura.
// Los fotogramas son dibujos de Yoshi (img/zorro-andar-1.png…); si uno aún no ha llegado se usa el dibujo base, con el mismo movimiento.
// El cuervo nunca se voltea: lleva la zanahoria en un ala y al voltearlo cambiaría de lado.
'use strict';
for (const k of ['zorro-andar-1', 'zorro-andar-2', 'zorro-salto', 'zorro-reposo-2', 'cuervo-vuela-1', 'cuervo-vuela-2', 'cuervo-reposo-2']) {
  const im = new Image(); im.decoding = 'async'; im.onload = () => { MG_IMG[k] = im; }; im.src = NUCLEO.ruta('img/' + k + '.png');   // con su huella o su ?v= (NUCLEO.ruta, ADR 276)
}
const mgFot = (k, base) => (MG_IMG[k] ? k : base);
// dibuja un bicho en (cx, cy) de lado `l`; A = su animación en curso (o null)
function mgPintaBicho(c, p, A, cx, cy, l, t) {
  const zorro = p.t === 'zorro', fase = t * 1.3 + p.id * 2.1;
  let fot = p.t, sx = 1, sy = 1, giro = 0;
  if (A && A.mueve) {
    const k = A.k;
    if (zorro) { fot = mgFot(Math.floor(k * 4) % 2 ? 'zorro-andar-2' : 'zorro-andar-1', 'zorro'); if (A.dx) p.mira = A.dx < 0 ? -1 : 1; }
    else fot = mgFot(Math.floor(t * 12) % 2 ? 'cuervo-vuela-2' : 'cuervo-vuela-1', 'cuervo');
    const bote = Math.abs(Math.sin(k * Math.PI * (A.salto ? 1 : 2)));   // en el suelo: se aplasta; en el aire: se estira
    sy = 0.88 + bote * 0.2; sx = 1.1 - bote * 0.14; giro = (A.dx || 0) * 0.08 * Math.sin(k * Math.PI);
  } else {
    sy = 1 + Math.sin(fase * 2.4) * 0.035; sx = 1 - Math.sin(fase * 2.4) * 0.025;   // respira
    if ((fase % 5) > 4) fot = mgFot(p.t + '-reposo-2', p.t);   // de vez en cuando, otra postura
  }
  c.save(); c.translate(cx, cy + l * 0.4); c.rotate(giro); c.scale(sx * (zorro ? (p.mira || 1) : 1), sy);
  mgDibujaPieza(c, fot, 0, -l * 0.4, l, mgK());
  c.restore();
}

;
// Fans of Merge · EFECTOS: las animaciones que no cambian las reglas. Piezas que vuelan a juntarse, la nueva que salta,
// bichos que andan o saltan, chispas, puntos que suben, avisos grandes y el cartel de cada evento.
// Todo va en casillas (x, y del tablero); js/pintar.js lo pasa a la pantalla.
'use strict';
const MG_FX = { t: 0, anim: new Map(), fantasmas: [], parts: [], textos: [], avisos: [], cartel: null, temblor: 0, ondas: [], estreno: null, racha: 0 };
const MG_MAX_PARTS = 140;
const mgAhora = () => MG_FX.t;
function mgFxLimpia() { MG_FX.anim.clear(); MG_FX.fantasmas.length = 0; MG_FX.parts.length = 0; MG_FX.textos.length = 0; MG_FX.avisos.length = 0; MG_FX.cartel = null; MG_FX.ondas.length = 0; MG_FX.estreno = null; }

function mgParte(x, y, col, n = 8, fuerza = 2.2, vida = 0.6) {
  for (let i = 0; i < n && MG_FX.parts.length < MG_MAX_PARTS; i++) {
    const a = Math.random() * Math.PI * 2, v = fuerza * (0.4 + Math.random());
    MG_FX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, col, t0: mgAhora(), vida: vida * (0.6 + Math.random() * 0.6), r: 0.05 + Math.random() * 0.06 });
  }
}
// la pieza nueva salta (con un poco de retraso si viene detrás de otra cosa)
function mgFxNace(x, y, retraso = 0) { const c = MG_P.B[y][x]; if (c) MG_FX.anim.set(c.id, { tipo: 'nace', t0: mgAhora() + retraso }); }
// una fusión: las piezas quitadas vuelan hasta la casilla y la nueva sale con chispas
function mgFxJunta(p, i) {
  const t0 = mgAhora() + i * 0.18;
  for (const q of p.quitadas) MG_FX.fantasmas.push({ tipo: q.p.t, s: q.p.s, fx: q.x, fy: q.y, tx: p.x, ty: p.y, t0, dur: 0.2 });
  MG_FX.fantasmas.push({ tipo: p.de, s: false, fx: p.x, fy: p.y, tx: p.x, ty: p.y, t0, dur: 0.2 });
  const c = MG_P.B[p.y][p.x]; if (c) MG_FX.anim.set(c.id, { tipo: 'nace', t0: t0 + 0.2 });
  setTimeout(() => { mgParte(p.x, p.y, p.dorada ? '#ffd84a' : MG_PIEZAS[p.nuevo].col, p.dorada ? 26 : 16, 3); mgParte(p.x, p.y, '#ffffff', 6, 2.4); MG_FX.ondas.push({ x: p.x, y: p.y, t0: mgAhora(), col: p.dorada ? '#ffe14d' : '#ffffff', grande: i + 1 }); MG_FX.temblor = Math.max(MG_FX.temblor, 0.08 + i * 0.04); }, (i * 0.18 + 0.2) * 1000);
}
function mgFxMueve(movidos) {
  for (const m of movidos) {
    const c = MG_P.B[m.a[1]][m.a[0]]; if (!c) continue;
    MG_FX.anim.set(c.id, { tipo: m.salto ? 'salta' : 'anda', fx: m.de[0], fy: m.de[1], t0: mgAhora() + 0.15, dur: m.salto ? 0.6 : 0.5, dx: Math.sign(m.a[0] - m.de[0]) });
  }
}
function mgFxBrillo(x, y) { mgParte(x, y, '#ff8ae0', 14, 2.6); mgParte(x, y, '#9be7ff', 8, 2); }
function mgFxQuita(x, y, con) { mgParte(x, y, con === 'rayo' ? '#ffb02e' : con === 'topo' ? '#a8754a' : '#ffffff', 14, 3); MG_FX.temblor = 0.12; }
function mgFxRompe(x, y, tipo) { mgParte(x, y, (MG_PIEZAS[tipo] || {}).col || '#ccc', 12, 2.6); }
function mgFxCofre(x, y) { mgParte(x, y, '#ffd84a', 22, 3.4, 0.9); }
function mgFxTexto(x, y, txt) { MG_FX.textos.push({ x, y, txt, t0: mgAhora() + 0.15 }); }
function mgFxAviso(txt) { if (MG_FX.avisos.some(a => a.txt === txt)) return; MG_FX.avisos.push({ txt, t0: mgAhora() + MG_FX.avisos.length * 0.5 }); }
function mgFxEstreno(tipo) { MG_FX.estreno = { tipo, t0: mgAhora() }; play('mgEstreno'); for (let i = 0; i < 3; i++) mgParte(2.5, 2.5, ['#ffd84a', '#ff8a2a', '#9be35a'][i], 16, 5, 1.2); }
function mgFxRacha() { MG_FX.racha = mgAhora(); }
function mgFxEvento(E) { MG_FX.cartel = { nombre: tr(E.nombre), texto: tr(E.texto), t0: mgAhora() }; }

// cuánto se desplaza y se estira una pieza en este momento (dx, dy en casillas; sc = escala)
function mgAnimDe(c) {
  const A = MG_FX.anim.get(c.id); if (!A) return null;
  const t = mgAhora() - A.t0;
  if (A.tipo === 'nace') {
    if (t < 0) return { oculta: true };
    if (t > 0.35) { MG_FX.anim.delete(c.id); return null; }
    const k = t / 0.35; return { dx: 0, dy: -Math.sin(k * Math.PI) * 0.18, sc: 0.55 + 0.45 * k + Math.sin(k * Math.PI) * 0.18 };
  }
  const k = clamp(t / A.dur, 0, 1);
  if (t > A.dur) { MG_FX.anim.delete(c.id); return null; }
  const salto = A.tipo === 'salta', e = k * k * (3 - 2 * k);
  const alto = salto ? Math.sin(k * Math.PI) * 0.75 : Math.abs(Math.sin(k * Math.PI * 2)) * 0.16;   // el zorro, dos saltitos; el cuervo, un vuelo
  return { mueve: true, fx: A.fx, fy: A.fy, e, k, dy: -alto, sc: 1, dx: A.dx, salto };
}
// avanza lo que se mueve solo (chispas, textos); borra lo que ya acabó
function mgFxAvanza(dt) {
  MG_FX.t += dt; const t = MG_FX.t;
  MG_FX.temblor = Math.max(0, MG_FX.temblor - dt);
  for (const p of MG_FX.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 6 * dt; }
  MG_FX.parts = MG_FX.parts.filter(p => t - p.t0 < p.vida);
  MG_FX.fantasmas = MG_FX.fantasmas.filter(f => t - f.t0 < f.dur);
  MG_FX.textos = MG_FX.textos.filter(x => t - x.t0 < 1.1);
  MG_FX.avisos = MG_FX.avisos.filter(a => t - a.t0 < 2);
  if (MG_FX.cartel && t - MG_FX.cartel.t0 > 2.6) MG_FX.cartel = null;
  MG_FX.ondas = MG_FX.ondas.filter(o => t - o.t0 < 0.5);
  if (MG_FX.estreno && t - MG_FX.estreno.t0 > 2.2) MG_FX.estreno = null;
}

;
// Fans of Merge · SONIDOS: los efectos propios (hechos con tone y noise del motor de core, sin archivos) y qué música suena.
// Las canciones son las de la serie (core/js/serie/canciones.js): la del menú en la portada, la de los Animales Locos
// (la familia de CrazyBunny) en la partida y las sintonías de ganar o perder al acabar.
'use strict';
const MG_NOTAS = [0, 2, 4, 7, 9, 12, 14, 16, 19];
const mgNota = n => 392 * Math.pow(2, MG_NOTAS[Math.min(MG_NOTAS.length - 1, n)] / 12);
Object.assign(SFX, {
  mgPon: () => { tone(300, 180, 0.08, 'sine', 0.12); noise(0.06, 0.05, 900); },
  mgJunta: (i = 0) => { const f = mgNota(i + 2); tone(f, f * 1.5, 0.14, 'triangle', 0.1); tone(f * 2, f * 2, 0.1, 'sine', 0.05, 0.05); noise(0.08, 0.04, 5200, 'highpass'); },
  mgSemilla: () => [784, 988, 1318, 1568].forEach((f, i) => tone(f, f * 1.02, 0.12, 'sine', 0.06, i * 0.04)),
  mgZorro: () => { tone(520, 760, 0.07, 'square', 0.04); tone(760, 420, 0.1, 'square', 0.04, 0.07); },
  mgCuervo: () => { noise(0.12, 0.08, 1400, 'bandpass'); tone(700, 500, 0.12, 'sawtooth', 0.04); },
  mgDuerme: () => { tone(500, 300, 0.4, 'sine', 0.07); tone(300, 200, 0.5, 'sine', 0.05, 0.3); },
  mgTopo: () => { noise(0.25, 0.14, 500); tone(200, 90, 0.2, 'triangle', 0.1); },
  mgRayo: () => { tone(1500, 300, 0.3, 'sawtooth', 0.05); noise(0.3, 0.12, 2400, 'bandpass'); },
  mgNoVale: () => { tone(230, 170, 0.12, 'square', 0.05); },
  mgCofre: () => { [659, 784, 988, 1318].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.08, i * 0.06)); noise(0.4, 0.05, 7000, 'highpass', 0.1); },
  mgReserva: () => { tone(440, 660, 0.08, 'triangle', 0.07); },
  mgCarga: () => [523, 784, 1046].forEach((f, i) => tone(f, f, 0.16, 'square', 0.05, i * 0.08)),
  mgEvento: () => { tone(392, 392, 0.12, 'triangle', 0.08); tone(523, 523, 0.18, 'triangle', 0.08, 0.12); },
  mgRecord: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.08, i * 0.07)),
  mgFin: () => { tone(392, 196, 0.6, 'triangle', 0.1); },
  mgCadena: (n = 2) => { for (let i = 0; i < n + 1; i++) { const f = mgNota(i + 3); tone(f, f, 0.12, 'square', 0.05, i * 0.07); } noise(0.3, 0.08, 4000, 'highpass', 0.1); },
  mgEstreno: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.09, i * 0.09)); noise(0.6, 0.06, 8000, 'highpass', 0.3); },
  mgCarta: () => { noise(0.08, 0.06, 3000, 'bandpass'); tone(600, 900, 0.1, 'triangle', 0.06); },
});
Object.assign(THROTTLE, { mgPon: 40, mgJunta: 30, mgZorro: 60, mgDuerme: 120 });

// la música que debe sonar: el bucle la pone en cuanto el audio arranca (el navegador espera al primer toque) y no corta las sintonías de final
const MG_MUS = { quiere: 'menu' };
function mgMusica(nombre) { MG_MUS.quiere = nombre && TRACKS[nombre] ? nombre : 'menu'; }
function mgSintonia(nombre) { if (AC && M.bus && TRACKS[nombre]) musicSet(nombre); }
function mgMusicaBucle() {
  if (!AC || !M.bus) return;
  if (M.trk && M.trk.once) return;
  if (M.name !== MG_MUS.quiere) musicSet(MG_MUS.quiere);
  M.tmT = 1;
}

;
// Fans of Merge · DECORADO y OBJETIVOS: los conejitos que pasean por los caminos de tierra (solo de adorno: no cuentan para nada)
// y la lista de objetivos de puntos de la partida (cada uno cumplido da una carga del Rayo zanahoria).
'use strict';
const MG_OBJETIVOS = [2000, 5000, 7500, 10000, 15000, 25000, 40000, 60000, 100000, 150000, 250000, 400000, 600000, 1000000];
// el objetivo en curso: { desde, de } (de = null si ya están todos)
function mgObjetivo() {
  const i = MG_OBJETIVOS.findIndex(o => o > (MG_P.objetivoHecho || 0));
  return { desde: i > 0 ? MG_OBJETIVOS[i - 1] : 0, de: i >= 0 ? MG_OBJETIVOS[i] : null };
}
function mgCompruebaObjetivo() {
  if (MG_P.nivel) return;   // en la Aventura manda el objetivo del nivel
  const O = mgObjetivo(); if (!O.de || MG_P.pts < O.de) return;
  MG_P.objetivoHecho = O.de;
  if (MG_P.cargas < MG_CFG.cargasMax) MG_P.cargas++;
  mgFxAviso(tr('¡Objetivo cumplido! +1 rayo')); play('mgCarga');
  mgCompruebaObjetivo();   // por si una fusión enorme cumple dos de golpe
}

/* ---------- los conejitos ---------- */
const MG_CONEJOS = [];
function mgConejosNuevos() {
  MG_CONEJOS.length = 0;
  for (let i = 0; i < 3; i++) MG_CONEJOS.push({ x: 0, y: 0, ax: 0, ay: 0, k: 1, pausa: Math.random() * 2, col: ['#ffffff', '#e8c7a0', '#cfcfd8'][i], mira: 1, sitio: false });
}
function mgConejosAvanza(dt) {
  const P = MG_P; if (!P.B) return;
  for (const C of MG_CONEJOS) {
    const libre = (x, y) => mgDentro(x, y) && !P.B[y][x] && (!P.camino || P.camino.has(y * 8 + x));   // pasean por el camino
    if (!C.sitio || !libre(C.ax, C.ay)) {   // aparece en un camino cualquiera (si el suyo se ha ocupado)
      const v = mgVacias(P.B).filter(([x, y]) => libre(x, y)); if (!v.length) { C.sitio = false; continue; }
      [C.ax, C.ay] = pick(v); C.x = C.ax; C.y = C.ay; C.k = 1; C.sitio = true; continue;
    }
    if (C.k < 1) { C.k = Math.min(1, C.k + dt * 1.6); continue; }
    C.pausa -= dt; if (C.pausa > 0) continue;
    const opciones = MG_DIR.map(([dx, dy]) => [C.ax + dx, C.ay + dy]).filter(([x, y]) => libre(x, y));
    if (!opciones.length) { C.pausa = 1; continue; }
    const [nx, ny] = pick(opciones);
    C.x = C.ax; C.y = C.ay; C.ax = nx; C.ay = ny; C.k = 0; C.mira = nx < C.x ? -1 : nx > C.x ? 1 : C.mira; C.pausa = 0.6 + Math.random() * 2.2;
  }
}
function mgPintaConejos(c, t) {
  const cs = MG_V.cs;
  for (const C of MG_CONEJOS) {
    if (!C.sitio) continue;
    const e = C.k * C.k * (3 - 2 * C.k), x = mgCx(lerp(C.x, C.ax, e)) + cs * 0.18, y = mgCy(lerp(C.y, C.ay, e)) + cs * 0.12 - Math.abs(Math.sin(C.k * Math.PI * 2)) * 6;
    if (MG_IMG.CONEJITO) { c.save(); c.translate(x, y); c.scale(C.mira, 1); mgImg(c, 'CONEJITO', -cs * 0.2, -cs * 0.3, cs * 0.4, cs * 0.4); c.restore(); continue; }
    c.save(); c.translate(x, y); c.scale(C.mira, 1); c.lineWidth = 2; c.strokeStyle = OL; c.fillStyle = C.col;
    c.beginPath(); c.ellipse(0, 6, 8, 3, 0, 0, MG_TAU); c.fillStyle = 'rgba(40,40,10,.25)'; c.fill(); c.fillStyle = C.col;
    c.beginPath(); c.ellipse(-2, 0, 8, 6, 0, 0, MG_TAU); c.fill(); c.stroke();        // cuerpo
    c.beginPath(); c.arc(6, -5, 5, 0, MG_TAU); c.fill(); c.stroke();                  // cabeza
    [[4, -16], [8, -15]].forEach(([ox, oy]) => { c.beginPath(); c.ellipse(ox, oy, 1.8, 5.5, 0.15, 0, MG_TAU); c.fill(); c.stroke(); });   // orejas
    c.fillStyle = OL; c.beginPath(); c.arc(8, -6, 1.1, 0, MG_TAU); c.fill();
    c.restore();
  }
}

/* ---------- la portada: el logo, piezas que caen y CrazyBunny saltando ---------- */
const MG_LLUVIA = Array.from({ length: 10 }, (_, i) => ({ t: MG_CADENA[i % 8], x: (i * 97) % 540, y: (i * 173) % 960, v: 30 + (i * 37) % 40, r: i * 1.7 }));
function mgPintaPortada(c, t, dt) {
  mgFondo(c, true);
  if (!MG_PORTADA.lista) return;   // hasta que lleguen sus dibujos, solo el prado: nada provisional
  const a = Math.min(1, (performance.now() - MG_PORTADA.desde) / 350);   // y entra con un fundido
  c.save(); if (a < 1) c.globalAlpha = a;
  for (const L of MG_LLUVIA) {
    L.y += L.v * dt; L.r += dt; if (L.y > MG_V.H + 60) { L.y = -60; L.x = Math.random() * 540; }
    if (!MG_IMG[L.t]) continue;
    const g = mgCaeGirada(L.t, Math.sin(L.r) * 0.25), k = mgK();
    if (g) c.drawImage(g, L.x - g.width / 2 / k, L.y - g.height / 2 / k, g.width / k, g.height / k);
  }
  const y0 = MG_V.H * 0.2 + Math.sin(t * 1.6) * 4, logo = mgLogoListo();
  if (logo) c.drawImage(logo, 270 - logo.width / 2 / mgK(), y0 - logo.height / 2 / mgK(), logo.width / mgK(), logo.height / mgK());
  else { mgTexto(c, 'FANS OF', 270, y0 - 50, 44, '#ffffff'); mgTexto(c, 'MERGE', 270, y0 + 22, 108, '#ff8a2a'); }
  const by = MG_V.H * 0.52, salto = Math.abs(Math.sin(t * 2.4)) * 14;
  c.beginPath(); c.ellipse(270, by + 110, 84 - salto, 16, 0, 0, MG_TAU); c.fillStyle = 'rgba(20,40,10,.3)'; c.fill();
  if (MG_IMG.BUNNY) mgDibujaPieza(c, 'BUNNY', 270, by - salto, 260, mgK());
  c.restore();
}
// una pieza de las que caen en la portada, ya girada (9 giros por pieza, preparados una vez) y un poco transparente:
// girarlas en cada fotograma era lo otro que frenaba la portada
function mgCaeGirada(tipo, ang) {
  const k = mgK(), i = Math.round((ang / 0.25 + 1) * 4), clave = tipo + ':' + i + ':' + k;
  if (!MG_V.caen || MG_V.caenK !== k) { MG_V.caen = new Map(); MG_V.caenK = k; }
  let cv = MG_V.caen.get(clave);
  if (!cv) {
    const lado = Math.round(74 * k), W = Math.ceil(lado * 1.3), sp = mgSpriteListo(tipo, lado); if (!sp) return null;
    cv = document.createElement('canvas'); cv.width = cv.height = W;
    const c = cv.getContext('2d'); c.globalAlpha = 0.85; c.translate(W / 2, W / 2); c.rotate((i / 4 - 1) * 0.25); c.drawImage(sp, -lado / 2, -lado / 2);
    MG_V.caen.set(clave, cv);
  }
  return cv;
}
// el logo, encogido y girado una sola vez al tamaño real de la pantalla (hacerlo en cada fotograma era lo que frenaba la portada)
function mgLogoListo() {
  const im = MG_IMG.LOGO, k = mgK(); if (!im) return null;
  if (MG_V.logoK !== k) {
    const w = 500, h = 250, ang = -0.04, W = Math.ceil((w * Math.cos(-ang) + h * Math.sin(-ang)) * k) + 4, H = Math.ceil((h * Math.cos(-ang) + w * Math.sin(-ang)) * k) + 4;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.translate(W / 2, H / 2); c.rotate(ang); c.drawImage(im, -w * k / 2, -h * k / 2, w * k, h * k);
    MG_V.logo = cv; MG_V.logoK = k;
  }
  return MG_V.logo;
}

;
// Fans of Merge · PARTIDA: el estado de una partida y cada turno. Poner la pieza (o usar el topo), juntar, mover los bichos,
// la reserva, las cartas de habilidad, el Rayo zanahoria (se carga con fusiones), los eventos (lluvia, siesta, regalo) y el final.
// Las reglas puras están en js/tablero.js; aquí solo se encadenan y se avisa a los efectos (js/efectos.js) y al sonido.
'use strict';
const MG_P = { estado: 'nada' };

// carta: la elegida (o null) · nivelId: el nivel de la Aventura (o null para el Modo libre)
function mgEmpieza(carta, nivelId) {
  const N = nivelId ? mgNivel(nivelId) : null;
  MG_CFG.lado = N ? N.lado : 6; mgMide();
  const huecos = carta === 'bolsillo' ? 2 : 1;
  Object.assign(MG_P, {
    estado: 'jugando', B: mgTableroNuevo(), cartas: carta ? [carta] : [], reserva: Array(huecos).fill(null),
    actual: null, cola: null, turno: 0, pts: 0, fusiones: 0, carga: 0, cargas: 0, tirachinas: carta === 'tirachinas' ? 1 : 0,
    modo: null, evento: null, regalo: false, mejor: 0, record: false, sel: null, objetivoHecho: 0, reservaEspera: 0, racha: 0,
    nivel: N, movs: N ? N.movs : 0, guion: N && N.guion ? N.guion : null, paso: 0, creadas: {}, dormidos: 0, pesos: (N && N.pesos) || MG_CFG.pesos,
  });
  // el tablero empieza con unas pocas piezas sueltas, sin grupos ya hechos
  if (N) for (const [x, y, t] of N.inicio || []) MG_P.B[y][x] = mgPieza(t);
  const iniciales = N ? [] : ['brote', 'brote', 'brote', 'brote', 'zanahoria', 'zanahoria', 'brote', 'piedra'];
  for (const t of iniciales) {
    for (let i = 0; i < 30; i++) {
      const [x, y] = pick(mgVacias(MG_P.B));
      if (mgGrupo(MG_P.B, x, y, t).length >= MG_CFG.minimo - 1 && t !== 'piedra') continue;
      MG_P.B[y][x] = mgPieza(t); break;
    }
  }
  MG_P.cola = mgSorteo(MG_P.cartas, MG_P.pesos);
  mgSiguiente();
  MG_P.camino = mgCaminoNuevo(); MG_P.semillaCamino = 1 + ((Math.random() * 1e6) | 0);   // la semilla del borde ondulado
  mgConejosNuevos();
  SAVE.partidas = (SAVE.partidas || 0) + 1; mgGuarda();
  mgMusica('animales');
}
// el camino de tierra del tablero: un par de senderos que se cruzan, distinto en cada partida (solo de adorno)
function mgCaminoNuevo() {
  const n = MG_CFG.lado, s = new Set(), fila = 1 + ((Math.random() * (n - 2)) | 0), col = 1 + ((Math.random() * (n - 2)) | 0);
  for (let i = 0; i < n; i++) { s.add(fila * 8 + i); s.add(i * 8 + col); }
  let x = (Math.random() * n) | 0, y = 0;   // y un sendero que baja serpenteando
  while (y < n) { s.add(y * 8 + x); if (Math.random() < 0.45) { x = clamp(x + (Math.random() < 0.5 ? -1 : 1), 0, n - 1); s.add(y * 8 + x); } y++; }
  return s;
}
const mgTiene = id => MG_P.cartas && MG_P.cartas.includes(id);
function mgSiguiente() {
  const G = mgPaso(); if (G) { MG_P.actual = G.p; return; }   // el tutorial manda
  if (MG_P.regalo) { MG_P.regalo = false; MG_P.actual = 'semilla'; return; }
  if (mgTiene('abono') && MG_P.turno > 0 && MG_P.turno % 12 === 0) { MG_P.actual = 'semilla'; return; }
  MG_P.actual = MG_P.cola; MG_P.cola = mgSorteo(MG_P.cartas, MG_P.pesos);
}
// multiplicador de puntos de una casilla
// la racha: turnos seguidos juntando algo; cada uno suma un 25 % (hasta x2)
const mgMultRacha = () => 1 + 0.25 * Math.min(MG_P.racha || 0, 4);
function mgMult(x, y) {
  let m = (mgTiene('cosecha') ? 1.25 : 1) * mgMultRacha();
  const E = MG_P.evento; if (E && E.casillas.has(y * 8 + x)) m *= 2;
  if (MG_P.camino && MG_P.camino.has(y * 8 + x)) m *= MG_CFG.camino;   // lo que se construye junto al camino lo ve más gente: vale más
  return m;
}
function mgSuma(pts, x, y) {
  if (!pts) return;
  MG_P.pts += pts; if (pts >= 10) mgFxTexto(x, y, '+' + fmt(pts)); mgCompruebaObjetivo();
  if (MG_P.pts > SAVE.record && !MG_P.record && SAVE.record > 0) { MG_P.record = true; mgFxAviso(tr('¡Nuevo récord!')); play('mgRecord'); }
}
// apunta los pasos de una fusión: puntos, carga del rayo, efectos y piezas nuevas en la colección
function mgTrasJuntar(r) {
  r.pasos.forEach((p, i) => {
    MG_P.fusiones++; MG_P.carga++; MG_P.creadas[p.nuevo] = (MG_P.creadas[p.nuevo] || 0) + 1;
    if (MG_P.carga >= MG_CFG.cargaHabilidad) { MG_P.carga = 0; if (MG_P.cargas < MG_CFG.cargasMax) { MG_P.cargas++; mgFxAviso(tr('¡Rayo zanahoria listo!')); play('mgCarga'); } }
    mgFxJunta(p, i);
    setTimeout(() => play('mgJunta', i), i * 180);
    mgDescubre(p.nuevo);
    mgSuma(p.pts, p.x, p.y);
    if (mgDescubreGrande(p.nuevo)) setTimeout(() => mgFxEstreno(p.nuevo), 380 + i * 180);
  });
  if (r.pasos.length >= 2) {   // cadena: varias fusiones de golpe, premio extra y mucho ruido
    const n = r.pasos.length, ult = r.pasos[n - 1], extra = Math.round(r.pts * 0.15 * (n - 1));
    setTimeout(() => { mgFxAviso(tr('¡CADENA x{n}!', { n })); MG_FX.temblor = Math.max(MG_FX.temblor, 0.2 + n * 0.05); mgSuma(extra, ult.x, ult.y); play('mgCadena', n); }, 200 + n * 180);
  }
  if (navigator.vibrate) try { navigator.vibrate(r.pasos.length >= 2 ? [20, 40, 30] : 15); } catch (e) { /* sin vibración */ }
}
// la primera vez que se crea una pieza importante, se celebra a lo grande (una vez por jugador, guardado en la colección)
function mgDescubreGrande(tipo) {
  if (tipo === 'brote' || tipo === 'dormido' || tipo === 'piedra') return false;
  const k = 'estreno-' + tipo; if (SAVE.coleccion[k]) return false;
  SAVE.coleccion[k] = 1; mgGuarda(); return true;
}
// los zorros que se acaban de dormir se juntan (en la casilla del último que se durmió)
function mgJuntaDormidos(dormidos) {
  for (let i = dormidos.length - 1; i >= 0; i--) {
    const [x, y] = dormidos[i], c = MG_P.B[y][x];
    if (!c || c.t !== 'dormido') continue;
    const r = mgResuelve(MG_P.B, x, y, mgMult); if (r.pasos.length) mgTrasJuntar(r);
  }
}

// ¿Se puede hacer algo con la pieza actual en (x, y)?
function mgPuedePoner(x, y) {
  const c = MG_P.B[y][x], T = mgTipoDe(MG_P.actual), G = mgPaso();
  if (G && (G.reserva || (G.c && (G.c[0] !== x || G.c[1] !== y)))) return false;   // el tutorial dice dónde
  if (T === 'topo') return !!c;
  return !c;
}
// Pone la pieza actual en (x, y). Devuelve false si ahí no vale.
function mgPon(x, y) {
  if (MG_P.estado !== 'jugando' || !mgPuedePoner(x, y)) return false;
  const tipo = MG_P.actual, T = mgTipoDe(tipo);
  if (T === 'topo') { mgQuita(x, y, 'topo'); mgFinTurno(); return true; }
  const real = T === 'semilla' ? mgSemillaEn(MG_P.B, x, y) : tipo;
  if (T === 'semilla') { mgFxBrillo(x, y); play('mgSemilla'); }
  MG_P.B[y][x] = mgPieza(real); mgFxNace(x, y);
  play(real === 'zorro' ? 'mgZorro' : real === 'cuervo' ? 'mgCuervo' : 'mgPon');
  mgDescubre(real);
  const r = mgResuelve(MG_P.B, x, y, mgMult);
  const antes = MG_P.racha;
  if (r.pasos.length) mgTrasJuntar(r); else mgSuma(Math.round(MG_PIEZAS[real].pts * mgMult(x, y)), x, y);
  if (r.pasos.length) { MG_P.racha++; if (MG_P.racha >= 2) mgFxRacha(); }
  else if (!mgTipoDe(real)) { MG_P.racha = 0; if (antes >= 2) mgFxAviso(tr('Racha perdida')); }
  mgFinTurno();
  return true;
}
// quita la pieza de (x, y): con el topo, el tirachinas o el rayo. Un bicho se duerme; una roca se vuelve cofre.
function mgQuita(x, y, con) {
  const c = MG_P.B[y][x]; if (!c) return false;
  mgFxQuita(x, y, con); play(con === 'topo' ? 'mgTopo' : 'mgRayo');
  if (c.t === 'zorro' || c.t === 'cuervo') { MG_P.dormidos++; MG_P.B[y][x] = mgPieza('dormido'); mgFxNace(x, y); mgJuntaDormidos([[x, y]]); }
  else if (c.t === 'roca') { MG_P.B[y][x] = mgPieza('cofre'); mgFxNace(x, y); }
  else { MG_P.B[y][x] = null; mgFxRompe(x, y, c.t); }
  return true;
}
// el Rayo zanahoria o el tirachinas, ya elegido el modo: se aplica a la casilla tocada (no cuenta como turno)
function mgUsaModo(x, y) {
  const modo = MG_P.modo; MG_P.modo = null;
  if (!MG_P.B[y][x]) { play('mgNoVale'); return; }
  if (modo === 'rayo' && MG_P.cargas > 0) { MG_P.cargas--; mgQuita(x, y, 'rayo'); }
  else if (modo === 'tirachinas' && MG_P.tirachinas > 0) { MG_P.tirachinas--; mgQuita(x, y, 'tirachinas'); }
  mgCompruebaFin();
}
function mgAbreCofre(x, y) {
  const c = MG_P.B[y][x]; if (!c || c.t !== 'cofre') return false;
  MG_P.B[y][x] = null; play('mgCofre'); mgFxCofre(x, y);
  const [a, b] = MG_CFG.cofre; mgSuma(Math.round((a + Math.random() * (b - a)) * (c.s ? 2 : 1) * mgMult(x, y)), x, y);
  mgCompruebaFin();
  return true;
}
// La reserva: guarda la pieza actual; si el hueco tenía otra, se cambian
function mgReserva(i) {
  if (MG_P.estado !== 'jugando' || i >= MG_P.reserva.length) return;
  const G = mgPaso();
  if (G && !G.reserva) { play('mgNoVale'); return; }
  if (G) MG_P.paso++;   // el paso del tutorial que pedía usar la reserva
  else if (MG_P.reservaEspera > 0) { play('mgNoVale'); mgFxAviso(tr('La reserva estará lista en {n} turnos', { n: MG_P.reservaEspera })); return; }
  MG_P.reservaEspera = mgTiene('mercader') || G ? 0 : MG_CFG.reservaEspera;
  const guardada = MG_P.reserva[i];
  MG_P.reserva[i] = MG_P.actual;
  if (guardada) MG_P.actual = guardada; else if (G && G.despues) MG_P.actual = G.despues; else mgSiguiente();
  MG_P.sel = null; play('mgReserva');
}

function mgFinTurno() {
  MG_P.turno++; MG_P.sel = null;
  if (mgPaso()) MG_P.paso++;
  if (MG_P.nivel) MG_P.movs--;
  if (MG_P.reservaEspera > 0) MG_P.reservaEspera--;
  const E = MG_P.evento;
  if (E && E.id === 'tormenta') mgRelampago();
  const quietos = (E && E.id === 'siesta') || (mgTiene('encantador') && MG_P.turno % 2 === 1);
  const m = mgMueveBichos(MG_P.B, quietos, MG_P.camino);
  if (m.movidos.length) mgFxMueve(m.movidos);
  MG_P.dormidos += m.dormidos.length;
  if (m.dormidos.length) { setTimeout(() => play('mgDuerme'), 260); m.dormidos.forEach(([x, y]) => mgFxNace(x, y, 0.28)); mgJuntaDormidos(m.dormidos); }
  // los eventos
  if (E) { E.quedan--; if (E.quedan <= 0) MG_P.evento = null; }
  if (!MG_P.evento && MG_P.turno % MG_CFG.eventoCada === 0 && (!MG_P.nivel || MG_P.nivel.eventos)) mgEvento();
  mgSiguiente();
  mgCompruebaFin();
}
// la tormenta: un relámpago cae sobre una pieza pequeña o un bicho al azar (los bichos se duermen; lo demás se quita)
function mgRelampago() {
  const blancos = []; MG_P.B.forEach((f, y) => f.forEach((c, x) => { if (c && ['brote', 'zanahoria', 'piedra', 'zorro', 'cuervo'].includes(c.t)) blancos.push([x, y]); }));
  if (!blancos.length) return;
  const [x, y] = pick(blancos); MG_FX.relampago = { x, y, t0: mgAhora() }; mgQuita(x, y, 'rayo');
}
function mgEvento() {
  const E = { ...pick(MG_EVENTOS), quedan: MG_CFG.eventoDura, casillas: new Set() };
  if (E.id === 'lluvia' || E.id === 'tormenta') { const todas = []; for (let y = 0; y < MG_CFG.lado; y++) for (let x = 0; x < MG_CFG.lado; x++) todas.push(y * 8 + x); shuffle(todas).slice(0, MG_CFG.lluviaCasillas).forEach(k => E.casillas.add(k)); }
  if (E.id === 'regalo') { MG_P.regalo = true; E.quedan = 1; }
  MG_P.evento = E;
  mgFxEvento(E); play('mgEvento');
}
// La partida acaba cuando no queda ninguna casilla libre y no hay nada con lo que hacer sitio
function mgCompruebaFin() {
  if (MG_P.estado !== 'jugando' || mgNivelComprueba()) return;
  if (mgVacias(MG_P.B).length) return;
  const hayCofre = MG_P.B.some(f => f.some(c => c && c.t === 'cofre'));
  if (hayCofre || mgTipoDe(MG_P.actual) === 'topo' || MG_P.cargas > 0 || MG_P.tirachinas > 0 || MG_P.reserva.some(t => mgTipoDe(t) === 'topo')) { mgFxAviso(tr('¡Tablero lleno! Haz sitio como puedas.')); return; }
  mgTermina();
}
function mgTermina() {
  if (MG_P.nivel) { mgNivelFin(false); return; }
  MG_P.estado = 'fin';
  let mejor = 'brote'; for (const f of MG_P.B) for (const c of f) if (c && MG_CADENA.indexOf(c.t) > MG_CADENA.indexOf(mejor)) mejor = c.t;
  MG_P.mejor = mejor;
  const record = MG_P.pts > SAVE.record; if (record) SAVE.record = MG_P.pts;
  mgGuarda();
  play('mgFin'); mgSintonia(record ? 'win' : 'lose');
  setTimeout(() => mgPantallaFin(record), 900);
}

;
// Fans of Merge · PINTAR: el dibujo de la partida en el canvas. La pradera ES el tablero: sin cuadrícula ni marco, las piezas
// están sobre la hierba y las casillas vacías son caminitos de tierra que se unen. Arriba, poca cosa: puntos, el objetivo,
// la pieza actual, la reserva y el Rayo zanahoria. Abajo, qué es la pieza actual y en qué se convierte.
// Medidas lógicas: 540 de ancho y entre 960 y 1170 de alto (MG_V.H), como los demás juegos verticales de la serie.
'use strict';
const MG_V = { sc: 1, dpr: 1, H: 960, cs: 86, bx: 12, by: 250 };
const MG_HUD = { botones: [] };
const MG_TAU = Math.PI * 2;
function mgMide() { MG_V.cs = Math.min(104, Math.floor(516 / MG_CFG.lado)); MG_V.bx = (540 - MG_V.cs * MG_CFG.lado) / 2; MG_V.by = 246 + Math.round((MG_V.H - 960) * 0.45); }   // el tablero, debajo del marcador; si la pantalla es más alta, el hueco se reparte
const mgCx = x => MG_V.bx + (x + 0.5) * MG_V.cs, mgCy = y => MG_V.by + (y + 0.5) * MG_V.cs;
// lo que mide una pieza en el tablero (en partes de casilla) y cuánto sube: así su base de hierba cabe dentro de la tierra del camino, sin tocar su borde
const MG_PZ = { t: 0.74, sube: 0.05 }, mgPy = y => mgCy(y) - MG_PZ.sube * MG_V.cs;
function mgCasillaEn(lx, ly) { const x = Math.floor((lx - MG_V.bx) / MG_V.cs), y = Math.floor((ly - MG_V.by) / MG_V.cs); return mgDentro(x, y) ? [x, y] : null; }
const mgK = () => MG_V.sc * MG_V.dpr;

const MG_FB = '"Baloo 2", system-ui, sans-serif';   // la letra de los textos pequeños (la grande es la de la serie, FONT_D)
function mgTexto(c, txt, x, y, tam, col = '#fff', alin = 'center', borde = OL, fuente = FONT_D) {
  c.font = `${fuente === MG_FB ? '800 ' : ''}${tam}px ${fuente}`; c.textAlign = alin; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (borde) { c.lineWidth = Math.max(3, tam * 0.2); c.strokeStyle = borde; c.strokeText(txt, x, y); }
  c.fillStyle = col; c.fillText(txt, x, y);
}
function mgPanel(c, x, y, w, h, r, fondo, borde = OL, grosor = 4) { c.beginPath(); rrPath(c, x, y, w, h, r); c.fillStyle = fondo; c.fill(); if (borde) { c.lineWidth = grosor; c.strokeStyle = borde; c.stroke(); } }
function mgFondo(c, portada) {   // la portada usa la ilustración del prado; la partida, la textura lisa (no compite con las piezas)
  // se pinta una vez al tamaño real de la pantalla y luego solo se copia (escalarlo en cada fotograma frenaba la portada)
  const k = mgK(), modo = portada && MG_IMG.FONDO ? 'F' : MG_IMG.SUELO ? 'S' : '-', clave = [k, MG_V.H, modo].join('|');
  if (modo === '-') return mgFondoLiso(c);
  if (!MG_V.fondos) MG_V.fondos = {};
  let cv = MG_V.fondos[clave];
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = Math.ceil(540 * k); cv.height = Math.ceil(MG_V.H * k);
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.scale(k, k);
    if (modo === 'S') { g.scale(0.5, 0.5); g.fillStyle = g.createPattern(MG_IMG.SUELO, 'repeat'); g.fillRect(0, 0, 1080, MG_V.H * 2); }
    else { const im = MG_IMG.FONDO, r = Math.max(540 / im.width, MG_V.H / im.height); g.drawImage(im, (540 - im.width * r) / 2, (MG_V.H - im.height * r) / 2, im.width * r, im.height * r); g.fillStyle = 'rgba(255,248,230,.12)'; g.fillRect(0, 0, 540, MG_V.H); }   // con el velo claro de la portada ya puesto
    MG_V.fondos[clave] = cv;
  }
  c.drawImage(cv, 0, 0, 540, MG_V.H);
}
function mgFondoLiso(c) {   // mientras no ha llegado ninguna textura
  const g = c.createLinearGradient(0, 0, 0, MG_V.H); g.addColorStop(0, '#5f9e3f'); g.addColorStop(1, '#3f7a2c');
  c.fillStyle = g; c.fillRect(0, 0, 540, MG_V.H);
}
function mgBoton(id, x, y, w, h) { MG_HUD.botones.push({ id, x, y, w, h }); }
function mgBotonEn(lx, ly) { return MG_HUD.botones.find(b => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h); }
const MG_PILDORA = 'rgba(28,40,18,.72)';

/* ---------- arriba: puntos, objetivo, pieza actual, reserva y rayo ---------- */
function mgPintaMarcador(c, t) {
  const P = MG_P, k = mgK();
  // puntos y objetivo
  if (!mgImg(c, 'TABLON', 124, 4, 292, 64)) mgPanel(c, 130, 10, 280, 52, 18, MG_PILDORA, null);
  mgTexto(c, fmt(P.pts), 270, 37, 36, '#fff6c8', 'center', null);
  if (P.nivel) mgPintaTurnos(c, t);
  if (P.racha >= 2) {   // la racha: una llama con su multiplicador, que late
    const e = MG_FX.t - MG_FX.racha, s = 1 + Math.max(0, 0.4 - e) + Math.sin(t * 8) * 0.04, m = mgMultRacha();
    c.save(); c.translate(436, 38); c.scale(s * 0.72, s * 0.72);
    c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(26, -4, 16, 18); c.quadraticCurveTo(0, 30, -16, 18); c.quadraticCurveTo(-26, -4, 0, -30);
    c.fillStyle = m >= 2 ? '#ff4f2e' : '#ff8a2a'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OL; c.stroke();
    mgTexto(c, 'x' + fmtV(m), 0, 6, 17, '#fff', 'center', OL); c.restore();
  }
  if (P.nivel) { mgPintaObjNivel(c, t); mgEtiqueta(c, tr('Nivel {n}', { n: P.nivel.id }), 270, 66, 11); }
  else {
  const O = mgObjetivo(), ok = O.de ? clamp((P.pts - O.desde) / (O.de - O.desde), 0, 1) : 1;
  if (!mgImg(c, 'TABLON', 114, 64, 312, 42)) mgPanel(c, 120, 68, 300, 34, 14, MG_PILDORA, null);
  mgTexto(c, O.de ? tr('Consigue {n} puntos', { n: fmt(O.de) }) : tr('¡Todos los objetivos!'), 232, 86, 15, '#fff', 'center', null, MG_FB);
  mgPanel(c, 350, 76, 60, 18, 9, 'rgba(255,255,255,.18)', null); if (ok > 0.25) mgPanel(c, 350, 76, 60 * ok, 18, 9, '#9be35a', null);
  mgTexto(c, Math.floor(ok * 100) + '%', 380, 86, 12, '#fff', 'center', 'rgba(0,0,0,.5)', MG_FB);
  }
  // pausa (rueda dentada)
  if (mgImg(c, 'BOTON', 462, 8, 70, 70)) { /* el botón pintado ya lleva su símbolo de pausa */ } else {
  mgPanel(c, 466, 12, 62, 62, 18, '#ff9a3c', OL, 4);
  c.save(); c.translate(497, 43); c.fillStyle = '#fff'; c.strokeStyle = OL; c.lineWidth = 3;
  [-9, 9].forEach(d => { c.beginPath(); rrPath(c, d - 5, -14, 10, 28, 3); c.fill(); c.stroke(); }); c.restore(); }
  mgBoton('pausa', 466, 12, 62, 62);
  // la pieza actual (también va con el dedo por el tablero)
  const fila = 116;
  if (!mgImg(c, 'MARCO', 8, fila - 4, 108, 120)) mgPanel(c, 12, fila, 100, 112, 20, 'rgba(255,248,230,.94)', OL, 3);
  mgEtiqueta(c, tr('AHORA'), 62, fila - 2, 14);
  mgDibujaPieza(c, P.actual, 62, fila + 66 + Math.sin(t * 3) * 2, 82, k);
  let x = 122;
  if (mgTiene('lince')) {
    if (!mgImg(c, 'MARCO', x - 3, fila + 15, 76, 100)) mgPanel(c, x, fila + 18, 70, 94, 16, 'rgba(255,248,230,.8)', OL, 3);
    mgEtiqueta(c, tr('LUEGO'), x + 35, fila + 15, 12);
    mgDibujaPieza(c, P.cola, x + 35, fila + 72, 58, k); x += 80;
  }
  P.reserva.forEach((r, i) => {
    if (!mgImg(c, 'MARCO', x - 3, fila + 15, 82, 100)) mgPanel(c, x, fila + 18, 76, 94, 16, r ? 'rgba(220,245,255,.96)' : 'rgba(220,245,255,.7)', OL, 3);
    mgEtiqueta(c, tr('RESERVA'), x + 38, fila + 15, 12);
    if (r) mgDibujaPieza(c, r, x + 38, fila + 72, 60, k);
    if (P.reservaEspera > 0) { mgPanel(c, x + 6, fila + 26, 70, 82, 12, 'rgba(20,30,10,.45)', null); mgTexto(c, String(P.reservaEspera), x + 38, fila + 70, 34, '#fff'); }
    mgBoton('reserva' + i, x, fila + 18, 76, 94); x += 86;
  });
  // el Rayo zanahoria: se llena con las fusiones
  const bx = 486, by = fila + 52, R = 38, listo = P.cargas > 0;
  c.beginPath(); c.arc(bx, by, R, 0, MG_TAU); c.fillStyle = listo ? '#ffb02e' : 'rgba(255,248,230,.85)'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(bx, by, R - 7, -Math.PI / 2, -Math.PI / 2 + MG_TAU * (P.carga / MG_CFG.cargaHabilidad)); c.strokeStyle = '#ff6a2b'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
  if (MG_IMG.RAYO) { c.globalAlpha = listo ? 1 : 0.5; const g = P.modo === 'rayo' ? 1 + Math.sin(t * 10) * 0.08 : 1; mgImg(c, 'RAYO', bx - 30 * g, by - 30 * g, 60 * g, 60 * g); c.globalAlpha = 1; }
  else mgRayoIcono(c, bx, by, listo ? 1 : 0.45, P.modo === 'rayo' ? Math.sin(t * 10) * 0.15 : 0);
  if (P.cargas) { c.beginPath(); c.arc(bx + 27, by - 27, 13, 0, MG_TAU); c.fillStyle = '#ff4f6d'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); mgTexto(c, String(P.cargas), bx + 27, by - 26, 16, '#fff', 'center', null); }
  mgEtiqueta(c, tr('RAYO'), bx, by + R + 8, 12);
  mgBoton('rayo', bx - R, by - R, R * 2, R * 2 + 16);
  if (P.tirachinas > 0) {
    const tx = 382, ty = fila + 30;
    mgPanel(c, tx, ty, 58, 58, 16, P.modo === 'tirachinas' ? '#ffd84a' : '#ff8a3d', OL, 3);
    if (!mgImg(c, 'TIRACHINAS', tx + 4, ty + 4, 50, 50)) mgTirachinasIcono(c, tx + 29, ty + 29);
    mgEtiqueta(c, tr('TIRACHINAS'), tx + 29, ty + 66, 10);
    mgBoton('tirachinas', tx, ty, 58, 76);
  }
}
// el rótulo de un marco: una tablilla de madera pintada centrada sobre el borde de arriba, con la letra blanca bordeada
function mgEtiqueta(c, txt, cx, cy, tam) {
  c.font = `${tam}px ${FONT_D}`; const w = c.measureText(txt).width + 22, h = tam + 12;
  if (!mgImg(c, 'TABLON', cx - w / 2, cy - h / 2, w, h)) mgPanel(c, cx - w / 2, cy - h / 2, w, h, 8, '#9a6a3c', OL, 2);
  mgTexto(c, txt, cx, cy + 1, tam, '#fff', 'center', OL);
}
function mgRayoIcono(c, x, y, alfa, giro) {
  c.save(); c.translate(x, y); c.rotate(-0.5 + giro); c.globalAlpha = alfa; c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = OL;
  c.beginPath(); c.moveTo(-6, -16); c.quadraticCurveTo(10, -4, 3, 20); c.quadraticCurveTo(-12, 0, -6, -16); c.fillStyle = '#ff7b2e'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-6, -16); c.lineTo(-13, -26); c.moveTo(-6, -16); c.lineTo(-2, -27); c.moveTo(-6, -16); c.lineTo(4, -24); c.strokeStyle = '#3fae3a'; c.lineWidth = 4; c.stroke();
  c.restore();
}
function mgTirachinasIcono(c, x, y) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, 18); c.lineTo(0, 2); c.lineTo(-11, -14); c.moveTo(0, 2); c.lineTo(11, -14); c.strokeStyle = OL; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#a8673a'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.moveTo(-11, -14); c.quadraticCurveTo(0, -2, 11, -14); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
  c.restore();
}

/* ---------- el tablero: caminos de tierra, piezas, previsión ---------- */
// la mejor casilla para una pista (solo en los primeros turnos): la que más junta
function mgPista() {
  const P = MG_P; let mejor = null, v = 0;
  for (const [x, y] of mgVacias(P.B)) { const p = mgPrevision(P.B, x, y, P.actual); if (p && p.celdas.length > v) { v = p.celdas.length; mejor = [x, y]; } }
  return mejor;
}
function mgPintaTablero(c, t) {
  const P = MG_P, V = MG_V, cs = V.cs, n = MG_CFG.lado, k = mgK();
  const tx = MG_FX.temblor > 0 ? (Math.random() - 0.5) * 6 : 0, ty = MG_FX.temblor > 0 ? (Math.random() - 0.5) * 6 : 0;
  c.save(); c.translate(tx, ty);
  mgPintaCaminos(c, t);
  mgPintaConejos(c, t);
  // la casilla elegida: recuadro oscuro, como el dedo encima
  let prev = null;
  if (P.sel && P.estado === 'jugando' && !P.modo) {
    prev = mgPrevision(P.B, P.sel[0], P.sel[1], P.actual);
    const [x, y] = P.sel; c.beginPath(); rrPath(c, V.bx + x * cs + 3, V.by + y * cs + 3, cs - 6, cs - 6, 16);
    c.fillStyle = 'rgba(20,30,10,.28)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(20,20,10,.85)'; c.stroke();
  }
  const rebota = new Set(prev ? prev.celdas.map(([x, y]) => y * 8 + x) : []);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {   // fila a fila: las de abajo tapan a las de arriba
    const p = P.B[y][x]; if (!p) continue;
    const A = mgAnimDe(p); if (A && A.oculta) continue;
    let cx = mgCx(x), cy = mgPy(y), sc = 1;
    if (A && A.mueve) { cx = lerp(mgCx(A.fx), cx, A.e); cy = lerp(mgPy(A.fy), cy, A.e) + A.dy * cs; }
    else if (A) { cy += A.dy * cs; sc = A.sc; }
    if (rebota.has(y * 8 + x)) cy -= Math.abs(Math.sin(t * 9)) * 9;
    c.beginPath(); c.ellipse(cx, mgPy(y) + cs * MG_PZ.t * 0.42, cs * MG_PZ.t * 0.31 * sc, cs * 0.07, 0, 0, MG_TAU); c.fillStyle = 'rgba(20,40,10,.3)'; c.fill();
    if (P.modo) { c.beginPath(); c.arc(cx, cy, cs * 0.46, 0, MG_TAU); c.strokeStyle = `rgba(255,${P.modo === 'rayo' ? 120 : 200},40,${0.5 + Math.sin(t * 8) * 0.4})`; c.lineWidth = 4; c.stroke(); }
    if (!A) sc *= 1 + Math.sin(t * 2.2 + p.id * 1.7) * 0.025;   // respiran un poco: el tablero está vivo
    if (p.t === 'zorro' || p.t === 'cuervo') mgPintaBicho(c, p, A, cx, cy, cs * MG_PZ.t, t);
    else mgDibujaPieza(c, p.t, cx, cy, cs * MG_PZ.t * sc, k, p.s);
    if (p.t === 'cofre') mgEtiqueta(c, tr('¡Ábreme!'), cx, cy - cs * MG_PZ.t * 0.6 + Math.sin(t * 5) * 2, 11);
  }
  if (P.sel && prev) {   // la pieza, en la casilla, a punto de soltarla
    const [x, y] = P.sel, sube = Math.sin(t * 5) * 3;
    mgDibujaPieza(c, prev.real, mgCx(x), mgPy(y) - 6 + sube, cs * MG_PZ.t * 0.95, k);
    if (prev.final !== prev.real) { const w = 120; mgPanel(c, mgCx(x) - w / 2, mgCy(y) - cs * 0.82, w, 24, 12, '#fff8e6', OL, 3); mgTexto(c, '→ ' + tr(MG_PIEZAS[prev.final].nombre), mgCx(x), mgCy(y) - cs * 0.82 + 12, 12, '#c96a1e', 'center', null, MG_FB); }
  }
  const G = mgPaso();
  if (G && G.c && !P.sel) mgFlecha(c, mgCx(G.c[0]), mgCy(G.c[1]) - cs * 0.55 - Math.abs(Math.sin(t * 4)) * 10);
  else if (!G && !P.sel && !P.modo && P.turno < 5 && P.estado === 'jugando' && (!P.nivel || P.nivel.id <= 4)) {   // pista de los primeros turnos: una flecha que salta
    const q = mgPista(); if (q) mgFlecha(c, mgCx(q[0]), mgCy(q[1]) - cs * 0.55 - Math.abs(Math.sin(t * 4)) * 10);
  }
  for (const f of MG_FX.fantasmas) {   // las que vuelan a juntarse
    if (MG_FX.t < f.t0) { mgDibujaPieza(c, f.tipo, mgCx(f.fx), mgPy(f.fy), cs * MG_PZ.t, k, f.s); continue; }
    const e = clamp((MG_FX.t - f.t0) / f.dur, 0, 1) ** 2;
    mgDibujaPieza(c, f.tipo, lerp(mgCx(f.fx), mgCx(f.tx), e), lerp(mgPy(f.fy), mgPy(f.ty), e), cs * MG_PZ.t * (1 - e * 0.4), k, f.s);
  }
  for (const p of MG_FX.parts) {   // chispas y hojas pintadas (o puntos de color mientras no llegan)
    c.globalAlpha = clamp(1 - (MG_FX.t - p.t0) / p.vida, 0, 1);
    const k = p.r > 0.08 ? 'HOJA' : 'CHISPA', l = p.r * cs * 3.2;
    if (!mgImg(c, k, mgCx(p.x) - l / 2, mgCy(p.y) - l / 2, l, l)) { c.beginPath(); c.arc(mgCx(p.x), mgCy(p.y), p.r * cs, 0, MG_TAU); c.fillStyle = p.col; c.fill(); }
  }
  c.globalAlpha = 1;
  for (const o of MG_FX.ondas) {   // el anillo de luz de cada fusión
    const e = (MG_FX.t - o.t0) / 0.5; if (e < 0) continue;
    c.globalAlpha = 1 - e; const l = cs * (0.6 + e * (1.4 + o.grande * 0.5));
    if (!mgImg(c, 'CHISPA', mgCx(o.x) - l / 2, mgCy(o.y) - l / 2, l, l)) { c.beginPath(); c.arc(mgCx(o.x), mgCy(o.y), l / 2, 0, MG_TAU); c.strokeStyle = o.col; c.lineWidth = 8 * (1 - e) + 2; c.stroke(); }
  }
  c.globalAlpha = 1;
  const RL = MG_FX.relampago;
  if (RL && MG_FX.t - RL.t0 < 0.35) {   // el relámpago de la tormenta
    const cx = mgCx(RL.x), cy = mgCy(RL.y); c.globalAlpha = 1 - (MG_FX.t - RL.t0) / 0.35;
    if (mgImg(c, 'RELAMPAGO', cx - 50, cy - 270, 100, 280)) { c.globalAlpha = 1; } else {
    c.beginPath(); c.moveTo(cx + 20, cy - 260); c.lineTo(cx - 10, cy - 150); c.lineTo(cx + 14, cy - 140); c.lineTo(cx - 16, cy - 30); c.lineTo(cx + 6, cy - 34); c.lineTo(cx, cy);
    c.strokeStyle = '#fff6a0'; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; }
  }
  for (const x of MG_FX.textos) { const e = MG_FX.t - x.t0; if (e < 0) continue; c.globalAlpha = clamp(1.4 - e * 1.3, 0, 1); mgTexto(c, x.txt, mgCx(x.x), mgCy(x.y) - 20 - e * 50, 22, '#fff6c8'); }
  c.globalAlpha = 1;
  c.restore();
}
function mgFlecha(c, x, y) {
  if (mgImg(c, 'FLECHA', x - 26, y - 30, 52, 52)) return;
  c.save(); c.translate(x, y); c.beginPath();
  c.moveTo(0, 16); c.lineTo(-18, -4); c.lineTo(-8, -4); c.lineTo(-8, -22); c.lineTo(8, -22); c.lineTo(8, -4); c.lineTo(18, -4); c.closePath();
  c.fillStyle = '#ffd23a'; c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = OL; c.stroke(); c.restore();
}

/* ---------- abajo: la pieza actual, qué hace y en qué se convierte ---------- */
function mgPintaAbajo(c, t) {
  const P = MG_P, y0 = MG_V.by + MG_V.cs * MG_CFG.lado + 14, k = mgK(), tipo = P.actual;
  if (!mgImg(c, 'TABLON', 6, y0 - 6, 528, 78)) mgPanel(c, 12, y0, 516, 66, 18, MG_PILDORA, null);
  let linea;
  if (P.modo === 'rayo') linea = tr('Toca la pieza que quieras quitar con el rayo.');
  else if (P.modo === 'tirachinas') linea = tr('Toca la pieza que quieras quitar con el tirachinas.');
  else linea = tr(mgDescripcion(tipo));
  mgTexto(c, tr(MG_PIEZAS[tipo].nombre) + ':', 26, y0 + 20, 17, '#fff6c8', 'left', null);
  mgTexto(c, linea, 26, y0 + 46, 15, '#fff', 'left', null, MG_FB);
  const sig = MG_PIEZAS[tipo].sig;
  if (sig && !P.modo) {   // 3 iguales -> la siguiente, con dibujos pequeños
    c.font = `17px ${FONT_D}`; let x = 26 + c.measureText(tr(MG_PIEZAS[tipo].nombre) + ':').width + 16;
    for (let i = 0; i < 3; i++) { mgDibujaPieza(c, tipo, x + 14, y0 + 19, 30, k); x += 26; }
    mgTexto(c, '→', x + 12, y0 + 20, 18, '#fff6c8', 'center', null); mgDibujaPieza(c, sig, x + 40, y0 + 18, 34, k);
  }
  const E = P.evento;
  if (E && !P.modo) mgTexto(c, tr('{e}: {n} turnos', { e: tr(E.nombre), n: E.quedan }), 514, y0 + 20, 14, '#9fd4ff', 'right', null, MG_FB);
  if (P.cartas.length) { const C = MG_CARTAS.find(x => x.id === P.cartas[0]); mgEtiqueta(c, tr('Carta: {n}', { n: tr(C.nombre) }), 270, y0 + 90, 14); }
}
function mgDescripcion(tipo) {
  const T = mgTipoDe(tipo);
  if (T === 'zorro') return 'Solo anda por el camino de tierra. Tápale el paso y se dormirá.';
  if (T === 'cuervo') return 'Salta a cualquier hueco. Solo se duerme si no queda sitio.';
  if (T === 'semilla') return 'Se convierte en lo que mejor te venga.';
  if (T === 'topo') return 'Toca una pieza del tablero para quitarla.';
  if (MG_P.sel) return 'Suelta para plantar aquí. Arrastra para cambiar de casilla.';
  if (MG_P.turno < 4) return 'Toca una casilla para plantar. Mantén y arrastra para ver antes qué pasa.';
  return 'Junta tres que se toquen. Sobre el camino, +50 % de puntos.';
}
function mgPintaAvisos(c) {
  const a = MG_FX.avisos.find(x => MG_FX.t >= x.t0);
  if (a) { const e = MG_FX.t - a.t0, s = e < 0.2 ? e / 0.2 : 1; c.globalAlpha = clamp(2 - e, 0, 1); c.save(); c.translate(270, MG_V.by - 6); c.scale(s, s); mgTexto(c, a.txt, 0, 0, 28, '#ffe14d'); c.restore(); c.globalAlpha = 1; }
  const K = MG_FX.cartel;
  if (K) {
    const e = MG_FX.t - K.t0, s = e < 0.25 ? 0.6 + e * 1.6 : 1, cy = MG_V.by + MG_V.cs * 3;
    c.globalAlpha = clamp(2.6 - e, 0, 1); c.save(); c.translate(270, cy); c.scale(s, s);
    mgPanel(c, -200, -66, 400, 132, 28, '#fff8e6', OL, 5);
    mgTexto(c, K.nombre, 0, -24, 36, '#4fa8ff');
    mgTexto(c, K.texto, 0, 26, 18, '#5a3a20', 'center', null, MG_FB);
    c.restore(); c.globalAlpha = 1;
  }
}
function mgPintaEstreno(c, t) {
  const S = MG_FX.estreno; if (!S) return;
  const e = MG_FX.t - S.t0, al = clamp(e < 0.2 ? e / 0.2 : (2.2 - e) / 0.4, 0, 1), cy = MG_V.by + MG_V.cs * 2.6;
  c.globalAlpha = al * 0.55; c.fillStyle = '#10200a'; c.fillRect(0, 0, 540, MG_V.H); c.globalAlpha = al;
  c.save(); c.translate(270, cy); c.rotate(t * 0.6);   // rayos de luz que giran
  for (let i = 0; i < 12; i++) { c.rotate(MG_TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-26, -260); c.lineTo(26, -260); c.closePath(); c.fillStyle = i % 2 ? 'rgba(255,230,120,.35)' : 'rgba(255,255,255,.18)'; c.fill(); }
  c.restore();
  const s = e < 0.35 ? 0.3 + (e / 0.35) * 0.85 : 1.15 - Math.min(0.15, (e - 0.35) * 0.6);
  mgDibujaPieza(c, S.tipo, 270, cy + Math.sin(t * 3) * 4, 230 * s, mgK(), true);
  mgTexto(c, tr('¡NUEVA PIEZA!'), 270, cy - 150, 34, '#ffe14d');
  mgTexto(c, tr(MG_PIEZAS[S.tipo].nombre), 270, cy + 140, 40, '#fff');
  c.globalAlpha = 1;
}
function mgPintaPartida(c, t, dt) {
  MG_HUD.botones.length = 0;
  mgFondo(c);
  mgPintaTablero(c, t);
  mgPintaMarcador(c, t);
  mgPintaAbajo(c, t);
  mgPintaAvisos(c);
  mgPintaGuion(c, t);
  mgPintaEstreno(c, t);
  mgConejosAvanza(dt);
}

;
// Fans of Merge · PINTAR (Aventura): lo que solo sale en un nivel. Los turnos que quedan, el objetivo del nivel con su progreso
// y el bocadillo del tutorial (con la flecha a la reserva cuando el guion pide usarla).
'use strict';
function mgPintaTurnos(c, t) {
  const P = MG_P, pocos = P.movs <= 3, s = pocos ? 1 + Math.abs(Math.sin(t * 6)) * 0.08 : 1;
  c.save(); c.translate(64, 40); c.scale(s, s);
  if (!mgImg(c, 'ESTRELLA', -42, -42, 84, 84)) { c.beginPath(); c.arc(0, 0, 34, 0, MG_TAU); c.fillStyle = pocos ? '#ff5a4f' : '#ff9a3c'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
  mgTexto(c, String(Math.max(0, P.movs)), 0, 3, 30, '#fff', 'center', OL);
  c.restore();
  mgEtiqueta(c, tr('TURNOS'), 64, 84, 11);
}
// el objetivo del nivel: una píldora por objetivo (hasta dos), con su cuenta y una marca cuando está hecho
function mgPintaObjNivel(c) {
  const N = MG_P.nivel, n = N.obj.length, w = n > 1 ? 196 : 300, x0 = n > 1 ? 122 : 120;
  N.obj.forEach((o, i) => {
    const [a, b] = mgObjValor(o), hecho = a >= b, x = x0 + i * (w + 6);
    if (!mgImg(c, 'TABLON', x - 4, 76, w + 8, 40) || hecho) mgPanel(c, x, 80, w, 32, 14, hecho ? 'rgba(60,140,40,.9)' : MG_PILDORA, null);
    const icono = o.crear || (o.dormir ? 'dormido' : null), txt = o.puntos ? tr('PUNTOS') + ' ' + fmt(a) + ' / ' + fmt(b) : a + ' / ' + b;
    if (icono) mgDibujaPieza(c, icono, x + 20, 95, 32, mgK());
    mgTexto(c, txt, icono ? x + 42 : x + w / 2, 97, 14, '#fff', icono ? 'left' : 'center', null, MG_FB);
    if (hecho) mgTexto(c, '✓', x + w - 16, 96, 18, '#c8ff8a', 'center', null);
  });
}
// el bocadillo del tutorial: encima de la barra de abajo, con el texto partido en líneas
function mgPintaGuion(c, t) {
  const G = mgPaso(); if (!G || MG_P.estado !== 'jugando') return;
  const ancho = 470, lineas = mgLineas(c, tr(G.txt), ancho - 30, 17);
  const h = 22 + lineas.length * 24, y = MG_V.by + MG_V.cs * MG_CFG.lado + 8 + Math.sin(t * 2) * 2;   // tapa la barra de abajo mientras dura
  mgPanel(c, 270 - ancho / 2, y, ancho, h, 18, '#fff8e6', OL, 4);
  lineas.forEach((l, i) => mgTexto(c, l, 270, y + 22 + i * 24, 17, '#5a3a20', 'center', null, MG_FB));
  if (G.reserva) {   // la flecha apunta a la reserva
    const b = MG_HUD.botones.find(x => x.id === 'reserva0');
    if (b) { c.save(); c.translate(b.x + b.w / 2, b.y + b.h + 26 + Math.abs(Math.sin(t * 4)) * 8); c.rotate(Math.PI); mgFlecha(c, 0, 0); c.restore(); }
  }
}
// parte un texto en líneas que quepan en `ancho` con la letra pequeña de `tam`
function mgLineas(c, txt, ancho, tam) {
  c.font = `800 ${tam}px ${MG_FB}`;
  const out = []; let l = '';
  for (const p of txt.split(' ')) { const prueba = l ? l + ' ' + p : p; if (c.measureText(prueba).width > ancho && l) { out.push(l); l = p; } else l = prueba; }
  if (l) out.push(l);
  return out;
}

;
// Fans of Merge · PANTALLAS: lo que va en HTML encima del canvas. La portada (Jugar, Cómo se juega, Colección, Opciones),
// la elección de carta al empezar, la pausa, el final con la puntuación, la colección de piezas descubiertas y las opciones.
'use strict';
const MG_PANT = { actual: 'titulo', pausa: false };
const mgH = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
function mgIrA(p) {
  MG_PANT.actual = p; MG_PANT.pausa = false;
  $('#mg-titulo').hidden = p !== 'titulo';
  mgCierraModal();
  if (p === 'titulo') { mgMusica('menu'); if (typeof mgBotonLibre === 'function') mgBotonLibre(); }
}
function mgModal(html, clase = '') {
  const m = $('#mg-modal'), t = $('#mg-tarjeta');
  t.className = 'mg-tarjeta ' + clase; t.innerHTML = html; m.hidden = false;
  return t;
}
function mgCierraModal() { $('#mg-modal').hidden = true; }
// una pieza dibujada en un lienzo pequeño (para la colección y las cartas)
function mgMiniatura(tipo, lado = 72, oculta = false) {
  const cv = document.createElement('canvas'), k = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = cv.height = lado * k; cv.style.width = cv.style.height = lado + 'px';
  const c = cv.getContext('2d'); c.scale(k, k);
  if (oculta) c.filter = 'brightness(0) opacity(.35)';
  mgDibujaPieza(c, tipo, lado / 2, lado / 2, lado, k);
  return cv;
}

/* ---------- empezar: elegir una carta ---------- */
// nivelId: el nivel de la Aventura (o nada para el Modo libre). En la Aventura solo se eligen cartas desde el nivel que las trae.
function mgNuevaPartida(nivelId) {
  play('go');
  MG_PANT.nivelId = nivelId || null;
  if (nivelId && !mgNivel(nivelId).cartas) { mgArranca(null); return; }
  const tres = shuffle(MG_CARTAS.slice()).slice(0, 3);
  const t = mgModal(`<h2>${tr('Elige tu carta')}</h2><p class="mg-sub">${tr('Te acompaña toda la partida.')}</p>
    <div class="mg-cartas">${tres.map(C => `<button class="mg-carta" type="button" data-id="${C.id}" style="--c:${C.col}"><b>${mgH(tr(C.nombre))}</b><span>${mgH(tr(C.texto))}</span></button>`).join('')}</div>
    <button class="mg-btn2" id="mg-sin-carta" type="button">${tr('SIN CARTA')}</button>`, 'mg-ancha');
  t.querySelectorAll('.mg-carta').forEach(b => { b.onclick = () => { play('mgCarta'); mgArranca(b.dataset.id); }; });
  $('#mg-sin-carta').onclick = () => { play('select'); mgArranca(null); };
  MG_PANT.actual = 'cartas'; $('#mg-titulo').hidden = true;
}
function mgArranca(carta) {
  mgCierraModal(); mgFxLimpia();
  mgEmpieza(carta, MG_PANT.nivelId);
  MG_PANT.actual = 'partida'; MG_PANT.pausa = false; $('#mg-titulo').hidden = true;
  if (!MG_PANT.nivelId && !SAVE.ayuda) { SAVE.ayuda = true; mgGuarda(); mgAyuda(true); }
}
/* ---------- cómo se juega ---------- */
function mgAyuda(enPartida) {
  if (enPartida) MG_PANT.pausa = true;
  const fila = (tipo, txt) => `<div class="mg-ay"><span data-mini="${tipo}"></span><p>${txt}</p></div>`;
  const t = mgModal(`<h2>${tr('Cómo se juega')}</h2>
    ${fila('zanahoria', tr('Planta la pieza en una casilla libre. <b>Tres iguales que se tocan</b> se juntan en una mejor, justo donde pusiste la última.'))}
    ${fila('palacio', tr('Brote, zanahoria, huerto, casita, madriguera, torre, palacio… ¡Llega al <b>palacio flotante</b>! Con cuatro o más sale dorada y vale el doble.'))}
    ${fila('zorro', tr('El <b>zorro</b> solo anda por el <b>camino de tierra</b> y el <b>cuervo</b> salta a cualquier hueco. Enciérralos y se duermen; tres dormidos hacen una cueva. Lo que crece sobre el camino da <b>+50 % de puntos</b>.'))}
    ${fila('semilla', tr('La <b>semilla mágica</b> se convierte en lo que más te conviene. El <b>topo</b> quita una pieza.'))}
    ${fila('cofre', tr('Guarda una pieza en la <b>reserva</b> para luego. Abre los <b>cofres</b> para hacer sitio. Si el tablero se llena, se acaba.'))}
    <button class="mg-btn" id="mg-ay-ok" type="button">${tr('¡A PLANTAR!')}</button>`, 'mg-ancha');
  t.querySelectorAll('[data-mini]').forEach(s => s.append(mgMiniatura(s.dataset.mini, 58)));
  $('#mg-ay-ok').onclick = () => { play('select'); mgCierraModal(); MG_PANT.pausa = false; if (!enPartida) mgIrA('titulo'); };
}
/* ---------- pausa ---------- */
function mgAbrePausa() {
  MG_PANT.pausa = true;
  mgModal(`<h2>${tr('Pausa')}</h2>
    <button class="mg-btn" id="mg-seguir" type="button">${tr('SEGUIR')}</button>
    <button class="mg-btn2 mg-verde" id="mg-ayuda2" type="button">${tr('CÓMO SE JUEGA')}</button>
    <button class="mg-btn2 mg-azul" id="mg-opc2" type="button">${tr('OPCIONES')}</button>
    <button class="mg-btn2 mg-rojo" id="mg-reinicia" type="button">${tr('REINICIAR')}</button>
    <button class="mg-btn2 mg-rojo" id="mg-salir" type="button">${tr('SALIR')}</button>`);
  $('#mg-seguir').onclick = () => { play('select'); mgCierraModal(); MG_PANT.pausa = false; };
  $('#mg-ayuda2').onclick = () => { play('select'); mgAyuda(true); };
  $('#mg-opc2').onclick = () => { play('select'); mgAbreOpciones(true); };
  $('#mg-reinicia').onclick = () => { play('select'); if (MG_PANT.nivelId) mgAbreNivel(MG_PANT.nivelId); else mgNuevaPartida(); };
  $('#mg-salir').onclick = () => { play('select'); MG_P.estado = 'nada'; mgIrA('titulo'); if (MG_PANT.nivelId) mgAbreNiveles(); };
}
/* ---------- el final ---------- */
const MG_FRASES_FIN = ['Los zorros se han quedado con tu huerto. Por ahora.', 'CrazyBunny dice que ha sido una gran cosecha.', 'Microblizz quiere comprar tu palacio para hacer oficinas.', 'Ni un hueco libre: eso es aprovechar el terreno.'];
function mgPantallaFin(record) {
  MG_PANT.pausa = true;
  const t = mgModal(`<h2>${record ? tr('¡Nuevo récord!') : tr('Tablero lleno')}</h2>
    <p class="mg-sub">${tr(pick(MG_FRASES_FIN))}</p>
    <div class="mg-fin"><span data-mini="${MG_P.mejor}"></span><div><small>${tr('PUNTOS')}</small><b>${fmt(MG_P.pts)}</b><small>${tr('Récord: {n}', { n: fmt(SAVE.record) })}</small><small>${tr('Lo mejor: {n}', { n: tr(MG_PIEZAS[MG_P.mejor].nombre) })}</small><small>${tr('Turnos: {n}', { n: MG_P.turno })}</small></div></div>
    <button class="mg-btn" id="mg-otra" type="button">${tr('OTRA PARTIDA')}</button>
    <button class="mg-btn2 mg-azul" id="mg-fin-sal" type="button">${tr('PORTADA')}</button>`);
  t.querySelectorAll('[data-mini]').forEach(s => s.append(mgMiniatura(s.dataset.mini, 110)));
  $('#mg-otra').onclick = () => mgNuevaPartida();
  $('#mg-fin-sal').onclick = () => { play('select'); MG_P.estado = 'nada'; mgIrA('titulo'); };
}
/* ---------- la colección ---------- */
function mgColeccion() {
  const todas = [...MG_CADENA, 'dormido', 'cueva', 'piedra', 'roca', 'cofre', 'zorro', 'cuervo', 'semilla', 'topo'];
  const vistas = todas.filter(k => SAVE.coleccion[k]).length;
  const t = mgModal(`<h2>${tr('Colección')}</h2><p class="mg-sub">${tr('{n} de {t} piezas descubiertas', { n: vistas, t: todas.length })}</p>
    <div class="mg-col">${todas.map(k => `<div class="mg-pz" data-k="${k}"><span></span><small>${SAVE.coleccion[k] ? mgH(tr(MG_PIEZAS[k].nombre)) : '?'}</small></div>`).join('')}</div>
    <button class="mg-btn" id="mg-col-ok" type="button">${tr('CERRAR')}</button>`, 'mg-ancha');
  t.querySelectorAll('.mg-pz').forEach(d => d.querySelector('span').append(mgMiniatura(d.dataset.k, 62, !SAVE.coleccion[d.dataset.k])));
  $('#mg-col-ok').onclick = () => { play('select'); mgCierraModal(); };
}
/* ---------- opciones ---------- */
function mgAbreOpciones(desdePausa) {
  const t = mgModal(`<h2>${tr('Opciones')}</h2><div id="mg-opc-lista"></div>`, 'mg-ancha');
  const { lista, version, cerrar } = OPCIONES.lista({
    filas: [
      OPCIONES.sonido({ efectos: [() => SAVE.vol, v => { SAVE.vol = v; applyVolume(); mgGuarda(); }], musica: [() => SAVE.mus, v => { SAVE.mus = v; applyVolume(); mgGuarda(); }] }),
      'idioma', 'cuenta',
    ],
    versionTexto: 'Fans of Merge · v' + VERSION,
    alCerrar: () => { if (desdePausa) mgAbrePausa(); else mgCierraModal(); },
  });
  const sitio = t.querySelector('#mg-opc-lista'); sitio.append(lista); if (version) sitio.append(version); if (cerrar) sitio.append(cerrar);
}
