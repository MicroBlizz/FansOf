// Fans Of · paquete games/ratkov/paquetes/juego-1.js (construir, ADR 276): 22 archivos; la tabla de líneas va en games/ratkov/paquetes/juego-1.js.lineas.json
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
// Fans of Ratkov · TEXTOS: en el código y en los datos todo va en español; el inglés está en idioma/en*.js y solo se carga si juegas
// en inglés. tr() es el de core; trf('Has usado: %1.', nombre) traduce y rellena los huecos. Para probar: ?idioma=en
'use strict';
function trf(s, ...v) { let t = tr(s); v.forEach((x, i) => { t = t.split('%' + (i + 1)).join(x); }); return t; }

;
// Fans of Ratkov · UTILIDADES: cuentas pequeñas que usa todo el juego. Lo de core/js/sistema/utiles.js ($, rand, clamp, lerp, pick…)
// ya está cargado; aquí va lo que falta, con nombres propios para no pisarlo.
'use strict';
const TAU = Math.PI * 2;
const entre = (a, b) => a + Math.random() * (b - a);
const entero = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const azar = p => Math.random() < p;
const lejos = (ax, az, bx, bz) => Math.hypot(bx - ax, bz - az);
// la diferencia entre dos ángulos, de -π a π
function giroA(a, b) { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
// elige de una lista de [cosa, peso]
function sorteo(lista) { let t = 0; for (const [, p] of lista) t += p; let r = Math.random() * t; for (const [c, p] of lista) { r -= p; if (r <= 0) return c; } return lista[lista.length - 1][0]; }
// azar repetible (para el decorado: tiene que salir siempre igual)
function semilla(s) { let x = s >>> 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; }
// minutos y segundos
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
// número con separador de miles (las chapas)
const miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// escapar texto para meterlo en HTML
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// un elemento por id
const el = id => document.getElementById(id);

;
// Fans of Ratkov · SONIDO: usa el motor de sonido y las canciones de la serie (core/js/sistema/sonido.js y core/js/serie/canciones.js;
// todo se crea con código, sin archivos). Aquí está lo que ese motor pide al juego (volumen y silencio), los efectos propios
// (cada arma suena distinta, recargar, registrar, la anomalía…), el viento que sube cuando llega la ventisca y qué canción suena.
'use strict';
const sonidoApagado = () => AJUSTES.mudo;
const volGeneral = () => (AJUSTES.mudo ? 0 : 0.55);
const volMusica = () => (AJUSTES.sinMusica ? 0 : 0.21);

Object.assign(SFX, {
  pistola: (v = 1) => { noise(0.07, 0.16 * v, 2200, 'bandpass'); tone(420, 120, 0.06, 'square', 0.05 * v); },
  metralleta: (v = 1) => { noise(0.05, 0.12 * v, 2600, 'bandpass'); tone(300, 110, 0.04, 'square', 0.04 * v); },
  escopeta: (v = 1) => { noise(0.22, 0.32 * v, 900); tone(140, 50, 0.18, 'sine', 0.22 * v); },
  fusil: (v = 1) => { noise(0.08, 0.2 * v, 1600, 'bandpass'); tone(220, 70, 0.08, 'sawtooth', 0.06 * v); },
  franco: (v = 1) => { noise(0.3, 0.3 * v, 1200); tone(1600, 160, 0.25, 'sawtooth', 0.06 * v); },
  silencio: () => { noise(0.05, 0.05, 4200, 'highpass'); },
  enemigo: () => noise(0.06, 0.07, 1800, 'bandpass'),
  minigun: () => { noise(0.04, 0.08, 2000, 'bandpass'); tone(160, 120, 0.04, 'square', 0.03); },
  vacio: () => tone(900, 900, 0.03, 'square', 0.05),
  recarga: () => { noise(0.05, 0.1, 3000, 'highpass'); noise(0.06, 0.1, 2400, 'highpass', 0.22); tone(500, 700, 0.05, 'square', 0.04, 0.3); },
  registra: () => { noise(0.08, 0.06, 1400, 'bandpass'); noise(0.08, 0.05, 1100, 'bandpass', 0.12); },
  aparece: () => tone(720, 960, 0.06, 'triangle', 0.05),
  coge: () => { tone(520, 780, 0.06, 'triangle', 0.07); noise(0.04, 0.05, 2000, 'bandpass'); },
  raro: () => { tone(1600, 1600, 0.06, 'square', 0.04); tone(1200, 1200, 0.06, 'square', 0.04, 0.07); tone(1900, 1900, 0.1, 'square', 0.04, 0.14); },
  impacto: () => noise(0.05, 0.08, 2600, 'bandpass'),
  carne: () => { noise(0.07, 0.12, 700); tone(160, 90, 0.06, 'sine', 0.1); },
  metal: () => { noise(0.05, 0.08, 4200, 'highpass'); tone(1800, 1400, 0.05, 'square', 0.03); },
  dolor: () => { noise(0.1, 0.18, 500); tone(240, 120, 0.12, 'sawtooth', 0.06); },
  esquiva: () => noise(0.14, 0.1, 1800, 'bandpass'),
  cura: () => { tone(500, 760, 0.16, 'sine', 0.06); tone(760, 1020, 0.18, 'sine', 0.05, 0.1); },
  bebe: () => { tone(300, 260, 0.1, 'sine', 0.06); tone(280, 240, 0.1, 'sine', 0.06, 0.14); },
  lanza: () => tone(500, 260, 0.15, 'triangle', 0.06),
  explota: () => { noise(0.8, 0.5, 520); tone(90, 32, 0.6, 'sine', 0.45); },
  lag: () => { for (let i = 0; i < 6; i++) tone(entre(200, 1800), 0, 0.03, 'square', 0.05, i * 0.035); },
  cuelgue: () => { tone(880, 880, 0.12, 'square', 0.06); tone(660, 660, 0.12, 'square', 0.06, 0.15); tone(440, 440, 0.3, 'square', 0.06, 0.3); },
  alarma: () => { tone(620, 620, 0.3, 'sawtooth', 0.05); tone(460, 460, 0.3, 'sawtooth', 0.05, 0.35); },
  salida: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.08, i * 0.1)),
  puerta: () => { noise(0.25, 0.12, 600); tone(140, 100, 0.25, 'square', 0.04); },
  compra: () => { tone(988, 988, 0.06, 'square', 0.05); tone(1319, 1319, 0.14, 'square', 0.05, 0.06); },
  fabrica: () => { noise(0.1, 0.08, 2500, 'bandpass'); noise(0.1, 0.08, 1500, 'bandpass', 0.12); tone(700, 1050, 0.14, 'triangle', 0.06, 0.26); },
  alerta: () => { tone(880, 1320, 0.08, 'square', 0.04); },
  bocina: () => { tone(98, 94, 1.1, 'sawtooth', 0.07); tone(147, 141, 1.1, 'sawtooth', 0.05); tone(98, 94, 0.7, 'sawtooth', 0.06, 1.3); },
});
Object.assign(THROTTLE, { metralleta: 50, fusil: 60, minigun: 45, enemigo: 60, impacto: 40, carne: 50, metal: 50, dolor: 200, registra: 300, aparece: 90, vacio: 200, alerta: 400 });

// la canción que debe sonar ahora (las cortas suenan una vez y sigue la del refugio)
let MUSICA = null;
function musica(n) {
  const T = TRACKS[n];
  MUSICA = T && T.once ? T.next === 'menu' ? SAVE.menuMus : T.next || null : n;
  if (AC && M.bus) musicSet(n);
}
function vigilaMusica() {
  if (!AC || !M.bus || (M.trk && M.trk.once)) return;
  if (M.name !== MUSICA) musicSet(MUSICA);
}
function cambiaSonido() { AJUSTES.mudo = !AJUSTES.mudo; guardaAjustes(); applyVolume(); if (!AJUSTES.mudo) { audioInit(); play('select'); } }
function cambiaMusica() { AJUSTES.sinMusica = !AJUSTES.sinMusica; guardaAjustes(); applyVolume(); play('select'); }

// ---------- el viento: un ruido que sopla siempre bajito y ruge cuando llega la ventisca ----------
const VIENTO = { s: null, g: null, f: null };
function vientoSuena(fuerza) {
  if (!AC || !master || !noiseBuf) return;
  if (!VIENTO.s) {
    try {
      VIENTO.s = AC.createBufferSource(); VIENTO.s.buffer = noiseBuf; VIENTO.s.loop = true;
      VIENTO.f = AC.createBiquadFilter(); VIENTO.f.type = 'bandpass'; VIENTO.f.Q.value = 0.7; VIENTO.f.frequency.value = 500;
      VIENTO.g = AC.createGain(); VIENTO.g.gain.value = 0; VIENTO.s.connect(VIENTO.f); VIENTO.f.connect(VIENTO.g); VIENTO.g.connect(master); VIENTO.s.start();
    } catch (e) { VIENTO.s = null; return; }
  }
  const t = AC.currentTime, f = sonidoApagado() ? 0 : fuerza;
  VIENTO.g.gain.setTargetAtTime(0.012 + 0.11 * f, t, 0.4);
  VIENTO.f.frequency.setTargetAtTime(380 + 900 * f + Math.sin(t * 0.7) * 120, t, 0.3);
}
function vientoCalla() { if (VIENTO.g && AC) VIENTO.g.gain.setTargetAtTime(0, AC.currentTime, 0.2); }

;
// Fans of Ratkov · LOS OBJETOS: todo lo que se puede encontrar, llevar, vender o fabricar. Cada uno tiene nombre (n), tipo (t), peso en kg (p),
// valor en chapas (v), rareza de 0 a 4 (r), cuántos caben en una casilla (max) y una frase (d). Los dibujos de sus iconos están en js/iconos.js.
// Tipos: botin (solo para vender), material (para fabricar), muni (balas de un calibre), med (se usa), granada, arma, mod (pieza de arma),
// anom (anomalía bugueada para el taller), chaleco, casco, mochila y llave.
'use strict';
const RAREZA = ['COMÚN', 'NORMAL', 'BUENO', 'RARO', 'ANÓMALO'];
const COLOR_RAREZA = ['#8a9aa4', '#7ec0e0', '#7ee04a', '#ffcb3d', '#c99bff'];
const OBJ = {
  // ---- materiales para el banco ----
  tornillos: { n: 'Tornillos', t: 'material', p: 0.2, v: 18, r: 0, max: 10, d: 'Un puñado de tornillos de una mesa de oficina de Microblizz.' },
  tuberia: { n: 'Tubería', t: 'material', p: 1.0, v: 30, r: 0, max: 3, d: 'Sirve para fabricar silenciadores y cañones. También para pegar.' },
  cables: { n: 'Cables', t: 'material', p: 0.3, v: 24, r: 0, max: 6, d: 'Cables de cargadores que ya no cargan nada.' },
  tela: { n: 'Tela', t: 'material', p: 0.3, v: 20, r: 0, max: 6, d: 'Restos de uniformes de becario. Huelen a café.' },
  cinta: { n: 'Cinta americana', t: 'material', p: 0.2, v: 40, r: 1, max: 5, d: 'Arregla cualquier cosa. Incluso esta ciudad, si tuvieras bastante.' },
  polvora: { n: 'Pólvora', t: 'material', p: 0.3, v: 45, r: 1, max: 6, d: 'Para fabricar balas y zanahorias bomba.' },
  lente: { n: 'Lente', t: 'material', p: 0.2, v: 70, r: 1, max: 3, d: 'De una cámara de seguridad. Te sigue mirando.' },
  alcohol: { n: 'Alcohol', t: 'material', p: 0.5, v: 38, r: 0, max: 3, d: 'Para desinfectar. Solo para desinfectar.' },
  hierbas: { n: 'Hierbas', t: 'material', p: 0.1, v: 22, r: 0, max: 6, d: 'Lo único verde que queda en la ciudad.' },
  lata: { n: 'Lata de conserva', t: 'material', p: 0.4, v: 26, r: 0, max: 4, d: 'Caducó durante la guerra. Está buenísima.' },
  placa: { n: 'Placa de blindaje', t: 'material', p: 2.0, v: 110, r: 2, max: 2, d: 'Para fabricar chalecos. Pesa como un lunes.' },
  chip: { n: 'Chip de Microblizz', t: 'material', p: 0.1, v: 130, r: 2, max: 5, d: 'Tiene grabado «propiedad intelectual». Ahora es tuya.' },
  // ---- botín: solo vale chapas ----
  taza: { n: 'Taza «Mejor CEO»', t: 'botin', p: 0.3, v: 70, r: 0, max: 2, d: 'Nadie se la regaló. Se la compró él.' },
  disco: { n: 'Disco duro de Microblizz', t: 'botin', p: 0.4, v: 260, r: 2, max: 3, d: 'Lleno de juegos cancelados. Alguien pagará por ellos.' },
  documentos: { n: 'Documentos del parche', t: 'botin', p: 0.2, v: 380, r: 2, max: 3, d: 'El parche que empezó la guerra. Pone «solo es un pequeño cambio».' },
  figura: { n: 'Figura de CrazyBunny', t: 'botin', p: 0.6, v: 450, r: 3, max: 1, d: 'Edición de coleccionista, con la corona torcida de serie.' },
  mando: { n: 'Mando dorado', t: 'botin', p: 0.5, v: 720, r: 3, max: 1, d: 'Premio al empleado del mes. Los botones no hacen nada.' },
  grafica: { n: 'Tarjeta gráfica GeForzuda', t: 'botin', p: 0.8, v: 1400, r: 4, max: 1, d: 'Lo más valioso del mundo después de la guerra. Y antes.' },
  blizzcoin: { n: 'Blizzcoin físico', t: 'botin', p: 0.1, v: 950, r: 4, max: 3, d: 'Una moneda de una criptomoneda. Nadie ha entendido nunca por qué.' },
  muestra: { n: 'Muestra sin etiquetar', t: 'botin', p: 0.5, v: 520, r: 3, max: 2, d: 'Algo burbujea dentro. Pone «no abrir hasta el parche 2.0».' },
  cafe: { n: 'Café de máquina', t: 'botin', p: 0.3, v: 35, r: 0, max: 3, d: 'Frío desde hace años. Aun así, mejor que el de la oficina.' },
  // ---- munición: el número es cuántas balas ----
  m9: { n: 'Balas de 9 mm', t: 'muni', p: 0.01, v: 6, r: 0, max: 90, d: 'Para la pistola y la metralleta.' },
  cart: { n: 'Cartuchos', t: 'muni', p: 0.04, v: 15, r: 0, max: 30, d: 'Para la escopeta. De cerca no fallan.' },
  m762: { n: 'Balas de 7,62', t: 'muni', p: 0.02, v: 18, r: 1, max: 60, d: 'Para el fusil y el de precisión.' },
  // ---- lo que se usa ----
  venda: { n: 'Venda', t: 'med', p: 0.1, v: 35, r: 0, max: 4, d: 'Corta la hemorragia y cura 10.', usa: { sangra: true, vida: 10, t: 2.4 } },
  botiquin: { n: 'Botiquín', t: 'med', p: 0.6, v: 150, r: 1, max: 1, d: 'Cura 60 poco a poco y corta la hemorragia.', usa: { sangra: true, vida: 60, t: 4 } },
  te: { n: 'Té caliente', t: 'med', p: 0.4, v: 60, r: 0, max: 2, d: 'Quita 45 de frío. Sabe a refugio.', usa: { frio: 45, t: 1.6 } },
  inyector: { n: 'Inyector de horas extra', t: 'med', p: 0.1, v: 240, r: 2, max: 2, d: 'Cura 30 y corres más durante 20 s. Microblizz lo daba en la cena de Navidad.', usa: { vida: 30, prisa: 20, t: 0.8 } },
  granada: { n: 'Zanahoria bomba', t: 'granada', p: 0.4, v: 90, r: 1, max: 3, d: 'Se lanza con el botón de granada. Explota a los dos segundos.' },
  // ---- armas (sus números están en js/datos-armas.js) ----
  pistola: { n: 'Pistola Zanahórov', t: 'arma', p: 1.0, v: 160, r: 0, max: 1, d: 'Fiable, pequeña y con poco cargador.' },
  metralleta: { n: 'Metralleta Bellota-9', t: 'arma', p: 2.4, v: 900, r: 1, max: 1, d: 'Escupe 9 mm muy deprisa. Gasta mucho.' },
  escopeta: { n: 'Escopeta Trituradora', t: 'arma', p: 3.2, v: 750, r: 1, max: 1, d: 'Siete perdigones. Para los pasillos y los becarios confiados.' },
  fusil: { n: 'Fusil AK-Bunny', t: 'arma', p: 3.6, v: 1900, r: 2, max: 1, d: 'El de toda la vida, con una zanahoria pintada en la culata.' },
  franco: { n: 'Fusil Lupa Larga', t: 'arma', p: 5.0, v: 2700, r: 3, max: 1, d: 'De precisión. Un tiro, una baja, un enemigo menos en la nómina.' },
  // ---- piezas de arma (se montan en el taller) ----
  silenciador: { n: 'Silenciador', t: 'mod', ranura: 'boca', p: 0.4, v: 320, r: 1, max: 1, d: 'Los disparos se oyen mucho menos lejos. Algo menos de daño.' },
  canon: { n: 'Cañón largo', t: 'mod', ranura: 'canon', p: 0.6, v: 360, r: 1, max: 1, d: 'Más daño y más alcance. Pesa más.' },
  mira: { n: 'Mira', t: 'mod', ranura: 'mira', p: 0.3, v: 380, r: 2, max: 1, d: 'Disparos más precisos y más lejos.' },
  cargador: { n: 'Cargador ampliado', t: 'mod', ranura: 'cargador', p: 0.3, v: 300, r: 1, max: 1, d: 'Caben la mitad más de balas.' },
  culata: { n: 'Culata', t: 'mod', ranura: 'culata', p: 0.5, v: 260, r: 1, max: 1, d: 'Retrocede menos al disparar seguido.' },
  // ---- anomalías: piezas que no deberían existir (ver ANOMALIAS en js/datos-armas.js) ----
  'an-lag': { n: 'Cañón con lag', t: 'anom', p: 0.5, v: 1100, r: 4, max: 1, d: 'Cada disparo sale dos veces: la segunda, medio segundo tarde.' },
  'an-crack': { n: 'Cargador crackeado', t: 'anom', p: 0.3, v: 1300, r: 4, max: 1, d: 'No gasta balas. A veces el arma «deja de responder». Muy pocas veces explota.' },
  'an-rebote': { n: 'Física rota', t: 'anom', p: 0.3, v: 1000, r: 4, max: 1, d: 'Las balas rebotan en las paredes dos veces.' },
  'an-hitbox': { n: 'Hitbox gigante', t: 'anom', p: 0.4, v: 900, r: 4, max: 1, d: 'Tus balas son tres veces más gordas. Cuesta fallar.' },
  'an-hielo': { n: 'Parche de invierno', t: 'anom', p: 0.3, v: 950, r: 4, max: 1, d: 'Lo que tocas se congela un poco: va a la mitad de rápido.' },
  'an-desync': { n: 'Desincronía', t: 'anom', p: 0.3, v: 1200, r: 4, max: 1, d: 'Las balas atraviesan a los enemigos y siguen.' },
  // ---- lo que se lleva puesto ----
  'chaleco-l': { n: 'Chaleco de becario', t: 'chaleco', p: 3.0, v: 400, r: 1, max: 1, d: 'Para el 25 % del daño hasta que se rompe.', arm: 0.25, dur: 80 },
  'chaleco-p': { n: 'Chaleco de Seguridad', t: 'chaleco', p: 6.0, v: 1500, r: 3, max: 1, d: 'Para el 45 % del daño. Lleva el logo de Microblizz: tápalo.', arm: 0.45, dur: 150 },
  casco: { n: 'Casco con orejeras', t: 'casco', p: 1.4, v: 450, r: 1, max: 1, d: 'Para el 12 % del daño y abriga: el frío sube más despacio.', arm: 0.12, dur: 60 },
  'mochila-p': { n: 'Mochila pequeña', t: 'mochila', p: 0.6, v: 120, r: 0, max: 1, d: '4 × 4 casillas.', cas: 8 },
  'mochila-m': { n: 'Mochila de excursión', t: 'mochila', p: 1.2, v: 650, r: 1, max: 1, d: '5 × 5 casillas.', cas: 12 },
  'mochila-g': { n: 'Mochila de mudanza', t: 'mochila', p: 2.0, v: 1600, r: 2, max: 1, d: '6 × 7 casillas. Cabe una oficina entera.', cas: 16 },
  // ---- llaves ----
  palanca: { n: 'Palanca', t: 'llave', p: 1.5, v: 500, r: 2, max: 1, d: 'Abre la tapa de la alcantarilla: una salida que nadie vigila.' },
  tarjeta: { n: 'Tarjeta roja de directivo', t: 'llave', p: 0.05, v: 800, r: 3, max: 1, d: 'Abre el Despacho del Director, junto a la torre. Se gasta al usarla.' },
  'llave-despacho': { n: 'Llave de despacho', t: 'llave', p: 0.05, v: 420, r: 2, max: 1, dur: 3, d: 'Abre cajas fuertes y archivadores cerrados sin hacer ruido. Se gasta: tres usos.' },
  abrecartas: { n: 'Abrecartas de directivo', t: 'llave', p: 0.2, v: 260, r: 1, max: 1, dur: 4, d: 'Hace falta para despedir a alguien por la espalda. Se mella: cuatro despidos y a la basura.' },
};
for (const [id, o] of Object.entries(OBJ)) o.id = id;
const esArma = id => OBJ[id] && OBJ[id].t === 'arma';
const nombreDe = id => tr(OBJ[id] ? OBJ[id].n : id);

;
// Fans of Ratkov · LAS ARMAS: sus números, las piezas que se les montan, las anomalías bugueadas y los efectos secundarios que puede
// dejar montar una anomalía. statsArma(objeto) junta todo y da los números finales con los que dispara.
// Números: daño por bala (dano), balas por disparo (perd), segundos entre disparos (cad), automática (auto), cargador (carg), segundos
// de recarga (rec), dispersión en radianes (disp), alcance (alc), velocidad de la bala (vel), calibre (cal) y lo que se oye (ruido, 1 = normal).
'use strict';
const ARMAS = {
  pistola: { dano: 24, perd: 1, cad: 0.22, auto: false, carg: 8, rec: 1.2, disp: 0.05, alc: 20, vel: 46, cal: 'm9', ruido: 0.9, son: 'pistola' },
  metralleta: { dano: 15, perd: 1, cad: 0.075, auto: true, carg: 30, rec: 1.8, disp: 0.1, alc: 18, vel: 44, cal: 'm9', ruido: 1, son: 'metralleta' },
  escopeta: { dano: 13, perd: 7, cad: 0.75, auto: false, carg: 6, rec: 2.3, disp: 0.26, alc: 11, vel: 40, cal: 'cart', ruido: 1.3, son: 'escopeta' },
  fusil: { dano: 31, perd: 1, cad: 0.11, auto: true, carg: 30, rec: 2.2, disp: 0.055, alc: 28, vel: 54, cal: 'm762', ruido: 1.2, son: 'fusil' },
  franco: { dano: 105, perd: 1, cad: 1.25, auto: false, carg: 5, rec: 2.9, disp: 0.008, alc: 46, vel: 80, cal: 'm762', ruido: 1.5, son: 'franco', lento: 0.55 },
};
// las ranuras de un arma, en el orden del taller
const RANURAS = ['boca', 'canon', 'mira', 'cargador', 'culata'];
const NOMBRE_RANURA = { boca: 'BOCA', canon: 'CAÑÓN', mira: 'MIRA', cargador: 'CARGADOR', culata: 'CULATA', anom: 'ANOMALÍA' };
// lo que hace cada pieza (multiplica)
const MODS = {
  silenciador: { ruido: 0.35, dano: 0.95 },
  canon: { dano: 1.15, alc: 1.18, vel: 1.1 },
  mira: { disp: 0.65, alc: 1.25 },
  cargador: { carg: 1.5 },
  culata: { disp: 0.8, retro: 0.5 },
};
// las anomalías: lo que hacen está en js/balas.js y js/jugador.js (efecto 'lag', 'crack', 'rebote', 'hitbox', 'hielo', 'desync')
const ANOMALIAS = { 'an-lag': 'lag', 'an-crack': 'crack', 'an-rebote': 'rebote', 'an-hitbox': 'hitbox', 'an-hielo': 'hielo', 'an-desync': 'desync' };
// lo malo que puede quedarse al montar una anomalía (una de cada tres veces, más o menos)
const EFECTOS = {
  pesada: { n: 'PESADA', d: 'El arma pesa 2 kg más.', peso: 2 },
  ruidosa: { n: 'RUIDOSA', d: 'Se oye el doble de lejos.', ruido: 2 },
  temblona: { n: 'TEMBLONA', d: 'Dispersa un 40 % más.', disp: 1.4 },
  hambrienta: { n: 'HAMBRIENTA', d: 'Cargador un 40 % más pequeño.', carg: 0.6 },
  perezosa: { n: 'PEREZOSA', d: 'Dispara un 25 % más despacio.', cad: 1.25 },
};
const PROB_EFECTO = 0.35, COSTE_ANOMALIA = 150;

function statsArma(o) {
  if (!o || !ARMAS[o.id]) return null;
  const s = Object.assign({ retro: 1, peso: OBJ[o.id].p }, ARMAS[o.id]);
  const mods = o.mods || {};
  for (const r of RANURAS) { const m = mods[r]; if (m && MODS[m]) for (const [k, f] of Object.entries(MODS[m])) s[k] *= f; if (m && OBJ[m]) s.peso += OBJ[m].p; }
  if (o.anom) { s.anom = ANOMALIAS[o.anom]; s.peso += OBJ[o.anom].p; }
  const e = o.efecto && EFECTOS[o.efecto];
  if (e) { if (e.peso) s.peso += e.peso; if (e.ruido) s.ruido *= e.ruido; if (e.disp) s.disp *= e.disp; if (e.carg) s.carg *= e.carg; if (e.cad) s.cad *= e.cad; }
  s.carg = Math.max(1, Math.round(s.carg));
  return s;
}
// el peso de cualquier objeto guardado (las armas con sus piezas; la munición por bala)
function pesoDe(o) {
  if (!o) return 0;
  if (ARMAS[o.id]) return statsArma(o).peso;
  return (OBJ[o.id] ? OBJ[o.id].p : 0) * (o.n || 1);
}
// lo que vale (las armas, con sus piezas; las anomalías montadas cuentan)
function valorDe(o) {
  if (!o || !OBJ[o.id]) return 0;
  let v = OBJ[o.id].v * (o.n || 1);
  if (o.mods) for (const m of Object.values(o.mods)) if (m && OBJ[m]) v += OBJ[m].v;
  if (o.anom && OBJ[o.anom]) v += OBJ[o.anom].v;
  if (o.dur != null && OBJ[o.id].dur) v = Math.round(v * (0.35 + 0.65 * o.dur / OBJ[o.id].dur));
  return v;
}

;
// Fans of Ratkov · DATOS DEL REFUGIO Y DEL BOTÍN: el escuadrón (cada animal con su ventaja y su precio), las recetas del banco, lo que
// vende BoomBeaver, los encargos y qué sale de cada tipo de contenedor.
'use strict';
// ---- la dificultad (Opciones): Becario es la de empezar; Normal, la de verdad ----
// dano: lo que pegan los enemigos · vista: de lejos que te ven · reaccion: lo que tardan en disparar · cuantos: cuántos hay · dur: segundos hasta la ventisca · frio: lo deprisa que sube
const DIFICULTAD = {
  becario: { n: 'BECARIO (FÁCIL)', dano: 0.5, vista: 0.75, reaccion: 1.7, cuantos: 0.6, dur: 720, frio: 0.7 },
  normal: { n: 'NORMAL', dano: 1, vista: 1, reaccion: 1, cuantos: 1, dur: 540, frio: 1 },
};
const dif = () => DIFICULTAD[AJUSTES.dificultad] || DIFICULTAD.becario;
// ---- el escuadrón: vida, velocidad y su ventaja (las cuentas están en js/jugador.js) ----
const ANIMALES = {
  bunny: { n: 'CrazyBunny', rol: 'LÍDER', precio: 0, vida: 120, vel: 1, d: 'Más vida y esquiva el doble de seguido. El Salto del Caos, versión invierno. Su culatazo es una patada que aturde el doble.' },
  squirrel: { n: 'MadSquirrel', rol: 'EXPLORADORA', precio: 1500, vida: 95, vel: 1.2, d: 'Corre un 20 % más y el peso la frena la mitad. Correr le gasta la mitad de aguante.' },
  fox: { n: 'SlyFox', rol: 'TIRADORA', precio: 3000, vida: 100, vel: 1, d: 'Los enemigos la ven desde mucho más cerca y hace un 25 % más de daño de lejos. Despide por la espalda sin agacharse y su abrecartas se mella la mitad.' },
  junkcoon: { n: 'JunkCoon', rol: 'CARROÑERO', precio: 2500, vida: 105, vel: 0.95, d: 'Cuatro casillas más en la mochila y registra el doble de rápido. En las cerraduras necesita un acierto menos y rebusca cuerpos más rápido.' },
  meercat: { n: 'MeerCat', rol: 'MÉDICA', precio: 3500, vida: 100, vel: 1, d: 'Se cura sola fuera de combate y las vendas y botiquines le curan la mitad más. Recupera el aguante el doble de rápido.' },
};
const ORDEN_ANIMALES = ['bunny', 'squirrel', 'fox', 'junkcoon', 'meercat'];

// ---- el banco: qué se fabrica con qué ----
const RECETAS = [
  { sale: ['venda', 2], con: [['tela', 2]] },
  { sale: ['botiquin', 1], con: [['venda', 2], ['alcohol', 1]] },
  { sale: ['te', 2], con: [['hierbas', 2], ['lata', 1]] },
  { sale: ['inyector', 1], con: [['alcohol', 1], ['chip', 1], ['cafe', 1]] },
  { sale: ['m9', 40], con: [['polvora', 1], ['tornillos', 1]] },
  { sale: ['cart', 14], con: [['polvora', 1], ['tornillos', 1]] },
  { sale: ['m762', 30], con: [['polvora', 2], ['tornillos', 1]] },
  { sale: ['granada', 2], con: [['polvora', 1], ['lata', 1], ['cinta', 1]] },
  { sale: ['silenciador', 1], con: [['tuberia', 2], ['cinta', 1]] },
  { sale: ['canon', 1], con: [['tuberia', 2], ['tornillos', 2]] },
  { sale: ['mira', 1], con: [['lente', 1], ['cables', 1], ['cinta', 1]] },
  { sale: ['cargador', 1], con: [['tornillos', 3], ['cinta', 1]] },
  { sale: ['culata', 1], con: [['tuberia', 1], ['tela', 2], ['cinta', 1]] },
  { sale: ['chaleco-l', 1], con: [['tela', 3], ['placa', 1]] },
  { sale: ['chaleco-p', 1], con: [['tela', 4], ['placa', 3], ['cinta', 2]] },
  { sale: ['casco', 1], con: [['placa', 1], ['tela', 2]] },
  { sale: ['mochila-m', 1], con: [['tela', 5], ['cinta', 1]] },
  { sale: ['mochila-g', 1], con: [['tela', 8], ['cinta', 3], ['cables', 2]] },
  { sale: ['palanca', 1], con: [['tuberia', 2], ['cinta', 2]] },
];

// ---- BoomBeaver, el mercader: lo que vende (a su valor) y lo que paga por lo tuyo ----
const TIENDA = ['m9', 'cart', 'm762', 'venda', 'botiquin', 'te', 'granada', 'pistola', 'metralleta', 'escopeta', 'fusil', 'chaleco-l', 'casco', 'mochila-m', 'palanca', 'llave-despacho', 'abrecartas'];
const PAGA = 0.55;            // te paga el 55 % de lo que vale
const RECARGO = 1.15;          // y te cobra un 15 % más
const precioCompra = id => Math.round(OBJ[id].v * RECARGO * (OBJ[id].t === 'muni' ? 1 : 1));
const lotesTienda = { m9: 30, cart: 12, m762: 30 };   // la munición se vende en paquetes

// ---- los encargos de BoomBeaver: uno tras otro ----
// tipo 'cuenta': se cumple solo cuando una cuenta llega a un número · tipo 'entrega': hay que darle objetos del alijo
const ENCARGOS = [
  { id: 'e1', n: 'Bienvenida al frío', d: 'Sal con vida de una incursión.', tipo: 'cuenta', cuenta: 'salidas', meta: 1, premio: { chapas: 300 } },
  { id: 'e2', n: 'Chatarra útil', d: 'Tráele a BoomBeaver 5 tornillos y 2 cintas americanas.', tipo: 'entrega', pide: [['tornillos', 5], ['cinta', 2]], premio: { obj: ['silenciador', 1], chapas: 200 } },
  { id: 'e3', n: 'Despidos improcedentes', d: 'Elimina a 8 becarios carroñeros.', tipo: 'cuenta', cuenta: 'carroneros', meta: 8, premio: { chapas: 700 } },
  { id: 'e4', n: 'Discos de la verdad', d: 'Entrega 3 discos duros de Microblizz.', tipo: 'entrega', pide: [['disco', 3]], premio: { obj: ['mochila-m', 1], chapas: 300 } },
  { id: 'e5', n: 'Auditoría externa', d: 'Derrota a El Auditor, en la explanada de la torre.', tipo: 'cuenta', cuenta: 'auditor', meta: 1, premio: { chapas: 2000, obj: ['chaleco-p', 1] } },
  { id: 'e6', n: 'Lo que no debería existir', d: 'Monta una anomalía en un arma en el taller.', tipo: 'cuenta', cuenta: 'anomalias', meta: 1, premio: { chapas: 1200, obj: ['muestra', 1] } },
  { id: 'e7', n: 'Por las cloacas', d: 'Sal por la alcantarilla (hace falta una palanca).', tipo: 'cuenta', cuenta: 'alcantarilla', meta: 1, premio: { obj: ['blizzcoin', 1], chapas: 500 } },
  { id: 'e8', n: 'Cazafantasmas del código', d: 'Acaba con El Lag, junto a la estatua del Director.', tipo: 'cuenta', cuenta: 'lag', meta: 1, premio: { chapas: 1500, obj: ['an-hitbox', 1] } },
];

// ---- el botín: qué sale de cada contenedor ([objeto, peso en el sorteo, cuántos min-max]) ----
const TABLAS = {
  caja: { n: 'Cajas', veces: [1, 3], t: 1.4, sale: [['tornillos', 10, 1, 3], ['tela', 9, 1, 2], ['cables', 7, 1, 2], ['tuberia', 5, 1, 1], ['cinta', 4, 1, 1], ['lata', 6, 1, 1], ['taza', 4, 1, 1], ['polvora', 3, 1, 1], ['m9', 4, 8, 20], ['cafe', 3, 1, 1]] },
  archivador: { n: 'Archivador', veces: [1, 3], t: 1.8, sale: [['abrecartas', 3, 1, 1], ['documentos', 4, 1, 1], ['disco', 7, 1, 1], ['chip', 5, 1, 1], ['cables', 6, 1, 2], ['taza', 5, 1, 1], ['cafe', 4, 1, 1], ['tarjeta', 0.4, 1, 1]] },
  coche: { n: 'Maletero', veces: [1, 2], t: 2.0, sale: [['lata', 6, 1, 2], ['alcohol', 5, 1, 1], ['tela', 5, 1, 2], ['tuberia', 4, 1, 1], ['cart', 4, 6, 12], ['venda', 3, 1, 1], ['palanca', 1, 1, 1], ['escopeta', 0.8, 1, 1], ['figura', 0.6, 1, 1]] },
  militar: { n: 'Caja militar', veces: [2, 3], t: 2.4, sale: [['abrecartas', 2, 1, 1], ['m762', 6, 20, 40], ['m9', 5, 20, 40], ['cart', 4, 8, 16], ['granada', 4, 1, 2], ['polvora', 5, 1, 2], ['placa', 3, 1, 1], ['silenciador', 1.5, 1, 1], ['mira', 1.5, 1, 1], ['cargador', 1.5, 1, 1], ['culata', 1.5, 1, 1], ['canon', 1.2, 1, 1], ['fusil', 0.8, 1, 1], ['casco', 1, 1, 1], ['chaleco-l', 1, 1, 1]] },
  medico: { n: 'Botiquín de pared', veces: [1, 2], t: 1.4, sale: [['venda', 8, 1, 2], ['alcohol', 6, 1, 1], ['botiquin', 3, 1, 1], ['hierbas', 4, 1, 2], ['inyector', 1.2, 1, 1], ['te', 3, 1, 1]] },
  maquina: { n: 'Máquina de café', veces: [1, 2], t: 1.2, sale: [['cafe', 8, 1, 2], ['lata', 6, 1, 1], ['hierbas', 3, 1, 1], ['blizzcoin', 0.3, 1, 1]] },
  caja_fuerte: { n: 'Caja fuerte', veces: [3, 4], t: 3.2, sale: [['grafica', 4, 1, 1], ['blizzcoin', 5, 1, 2], ['mando', 4, 1, 1], ['documentos', 5, 1, 2], ['figura', 3, 1, 1], ['an-lag', 1, 1, 1], ['an-rebote', 1, 1, 1], ['an-desync', 1, 1, 1], ['chaleco-p', 1, 1, 1], ['franco', 1, 1, 1]] },
  grieta: { n: 'Grieta bugueada', veces: [1, 2], t: 2.6, sale: [['muestra', 6, 1, 1], ['an-hielo', 1.5, 1, 1], ['an-hitbox', 1.5, 1, 1], ['an-crack', 1, 1, 1], ['chip', 3, 1, 2]] },
};
// lo que lleva encima cada enemigo cuando cae
const TABLAS_ENEMIGO = {
  carronero: { veces: [1, 3], sale: [['m9', 6, 6, 16], ['cart', 3, 4, 8], ['tornillos', 5, 1, 2], ['tela', 4, 1, 2], ['lata', 4, 1, 1], ['venda', 3, 1, 1], ['taza', 2, 1, 1], ['pistola', 1.2, 1, 1], ['escopeta', 0.6, 1, 1], ['polvora', 2, 1, 1]] },
  seguridad: { veces: [2, 3], sale: [['abrecartas', 1.5, 1, 1], ['m762', 6, 15, 30], ['m9', 3, 10, 20], ['placa', 3, 1, 1], ['venda', 3, 1, 1], ['chip', 3, 1, 1], ['granada', 2, 1, 1], ['casco', 1.2, 1, 1], ['chaleco-l', 1, 1, 1], ['chaleco-p', 0.5, 1, 1], ['fusil', 0.8, 1, 1], ['metralleta', 1, 1, 1], ['mira', 0.8, 1, 1]] },
  auditor: { veces: [3, 3], fijo: [['tarjeta', 1]], sale: [['grafica', 3, 1, 1], ['blizzcoin', 3, 1, 2], ['mando', 2, 1, 1], ['an-lag', 1, 1, 1], ['an-crack', 1, 1, 1], ['chaleco-p', 2, 1, 1], ['m762', 3, 30, 60]] },
  practicas: { veces: [1, 1], sale: [['tornillos', 1, 1, 2]] },
  lag: { veces: [1, 2], fijo: [['muestra', 1]], sale: [['an-hielo', 1, 1, 1], ['an-hitbox', 1, 1, 1], ['an-rebote', 1, 1, 1], ['an-desync', 1, 1, 1], ['an-lag', 1, 1, 1], ['an-crack', 0.6, 1, 1]] },
};

;
// Fans of Ratkov · INVENTARIO: cómo se guardan las cosas. Hay dos clases de listas:
// - de casillas sueltas (el alijo y los bolsillos): cada casilla es un objeto { id, n } o null;
// - de cuadrícula, la mochila Tetris (la mochila, la riñonera y lo que hay dentro de un contenedor): cada objeto lleva además su sitio
//   (gx, gy) y su giro (gr), y ocupa las casillas de su forma (js/formas.js).
// meter() sabe cuál es cuál por lo que le pasas: un número de casillas o unas medidas { w, h }.
// Lo que se apila (balas, vendas…) se junta hasta su máximo (OBJ[id].max), pero solo con lo de su misma clase: lo «encontrado en
// incursión» (fir) no se mezcla con lo comprado.
'use strict';
let ALIJO_MAX = 120;   // crece con las estanterías (js/mejoras.js, ajustaAlijo)

// un objeto nuevo listo para guardar (las armas, con su cargador; lo que se gasta, con su durabilidad entera)
function nuevoObj(id, n = 1) {
  const o = { id, n };
  if (ARMAS[id]) { o.n = 1; o.mods = {}; o.bal = 0; }
  if (OBJ[id] && OBJ[id].dur) o.dur = OBJ[id].dur;
  return o;
}
const apilable = o => !ARMAS[o.id] && OBJ[o.id] && OBJ[o.id].max > 1 && o.dur == null;
const copia = o => (o ? JSON.parse(JSON.stringify(o)) : null);
const juntables = (a, b) => a.id === b.id && !!a.fir === !!b.fir;
const sinSitio = o => { delete o.gx; delete o.gy; delete o.gr; return o; };

/* ---------- la cuadrícula ---------- */
const enRejilla = cap => typeof cap === 'object' && cap !== null;
// ¿cabe la pieza id, girada rot, con su esquina en (x, y)? «sin» es la pieza que se está moviendo (no choca consigo misma)
function cabeEn(lista, dim, id, rot, x, y, sin) {
  const f = formaDe(id, rot);
  if (x < 0 || y < 0 || x + f.w > dim.w || y + f.h > dim.h) return false;
  for (const o of lista) {
    if (!o || o === sin || o.gx == null) continue;
    const g = formaDe(o.id, o.gr || 0);
    if (o.gx >= x + f.w || o.gx + g.w <= x || o.gy >= y + f.h || o.gy + g.h <= y) continue;
    for (const [a, b] of f.c) if (g.c.some(([c, d]) => o.gx + c === x + a && o.gy + d === y + b)) return false;
  }
  return true;
}
// el primer hueco (de arriba abajo, de izquierda a derecha) donde cabe, probando los cuatro giros
function sitioPara(lista, dim, id, rot0 = 0, sin = null) {
  for (let y = 0; y < dim.h; y++) for (let x = 0; x < dim.w; x++) for (let r = 0; r < 4; r++) { const rot = (rot0 + r) % 4; if (cabeEn(lista, dim, id, rot, x, y, sin)) return { gx: x, gy: y, gr: rot }; }
  return null;
}
// la pieza que ocupa la casilla (x, y)
function piezaEn(lista, x, y) {
  return lista.find(o => o && o.gx != null && formaDe(o.id, o.gr || 0).c.some(([a, b]) => o.gx + a === x && o.gy + b === y)) || null;
}
// coloca todo lo que no tenga sitio (partidas viejas, botín recién sorteado). Devuelve lo que no ha cabido (y lo saca de la lista)
function colocaTodo(lista, dim, crece = false) {
  compacta(lista);
  const fuera = [], sueltos = lista.filter(o => o.gx == null || !cabeEn(lista.filter(p => p !== o && p.gx != null), dim, o.id, o.gr || 0, o.gx, o.gy));
  for (const o of sueltos) sinSitio(o);
  sueltos.sort((a, b) => celdasDe(b.id) - celdasDe(a.id));
  for (const o of sueltos) {
    let s = sitioPara(lista, dim, o.id);
    while (!s && crece && dim.h < 40) { dim.h++; s = sitioPara(lista, dim, o.id); }
    if (s) Object.assign(o, s); else fuera.push(o);
  }
  for (const o of fuera) lista.splice(lista.indexOf(o), 1);
  return fuera;
}
// ORDENAR (solo en el refugio): vuelve a colocar todo de mayor a menor; si así no cabe, lo deja como estaba
function ordenaRejilla(lista, dim) {
  compacta(lista); const antes = lista.map(o => [o, o.gx, o.gy, o.gr]);
  lista.forEach(sinSitio);
  const orden = lista.slice().sort((a, b) => celdasDe(b.id) - celdasDe(a.id) || formaDe(b.id).w - formaDe(a.id).w);
  for (const o of orden) { const s = sitioPara(lista, dim, o.id); if (!s) { for (const [p, x, y, r] of antes) Object.assign(p, { gx: x, gy: y, gr: r }); return false; } Object.assign(o, s); }
  return true;
}

// mete un objeto en una lista: con «cap» número, en casillas sueltas; con «cap» { w, h }, en la cuadrícula.
// Devuelve cuántos no han cabido (0 si todo)
function meter(lista, o, cap) {
  if (!o) return 0;
  // un arma o algo de uno en uno sin su «n» (partidas viejas): cuenta como 1. Antes se daba por metido y se perdía
  if (!o.n && OBJ[o.id] && (ARMAS[o.id] || OBJ[o.id].max === 1)) o.n = 1;
  if (!o.n) return 0;
  const rejilla = enRejilla(cap);
  // en los bolsillos solo cabe lo de una casilla
  if (!rejilla && cap !== ALIJO_MAX && celdasDe(o.id) > 1) return o.n;
  let n = o.n;
  const nueva = m => { const p = copia(o); p.n = m; if (rejilla) { const s = sitioPara(lista, cap, o.id, o.gr || 0); if (!s) return false; Object.assign(p, s); lista.push(p); return true; } sinSitio(p); const i = huecoEn(lista, cap); if (i < 0) return false; lista[i] = p; return true; };
  if (apilable(o)) {
    const max = OBJ[o.id].max;
    for (const c of lista) if (c && juntables(c, o) && c.n < max) { const m = Math.min(max - c.n, n); c.n += m; n -= m; if (!n) return 0; }
    while (n > 0) { const m = Math.min(max, n); if (!nueva(m)) return n; n -= m; }
    return 0;
  }
  for (let k = 0; k < n; k++) if (!nueva(1)) return n - k;
  return 0;
}
// la primera casilla libre (o -1). Las listas fijas (bolsillos) tienen null; las variables (alijo) crecen hasta «casillas»
function huecoEn(lista, casillas) {
  for (let i = 0; i < Math.min(lista.length, casillas); i++) if (!lista[i]) return i;
  return lista.length < casillas ? lista.length : -1;
}
// ¿cabría? (sin meterlo)
function cabe(lista, o, cap) { const prueba = lista.map(copia); return meter(prueba, o, cap) === 0; }
const cuantos = (lista, id) => lista.reduce((t, c) => t + (c && c.id === id ? c.n : 0), 0);
const cuantosFir = (lista, id) => lista.reduce((t, c) => t + (c && c.id === id && c.fir ? c.n : 0), 0);
// quita n de un objeto (de las casillas que haga falta; «soloFir» para los encargos). Devuelve cuántos ha quitado
function quitar(lista, id, n, soloFir = false) {
  let q = 0;
  for (let i = lista.length - 1; i >= 0 && q < n; i--) {
    const c = lista[i]; if (!c || c.id !== id || (soloFir && !c.fir)) continue;
    const m = Math.min(c.n, n - q); c.n -= m; q += m; if (c.n <= 0) lista[i] = null;
  }
  return q;
}
// quita los huecos vacíos (para listas variables y cuadrículas)
function compacta(lista) { for (let i = lista.length - 1; i >= 0; i--) if (!lista[i]) lista.splice(i, 1); return lista; }
// casillas ocupadas: en la cuadrícula cuenta la forma; en casillas sueltas, una por objeto
const casillasUsadas = lista => lista.reduce((t, o) => t + (!o ? 0 : o.gx != null ? celdasDe(o.id) : 1), 0);
const pesoLista = lista => lista.reduce((t, c) => t + pesoDe(c), 0);
const valorLista = lista => lista.reduce((t, c) => t + valorDe(c), 0);

// las medidas de la mochila que llevas ({ w, h }; JunkCoon, una fila más)
function casillasMochila(eq = SAVE.equipo, animal = SAVE.animal) {
  const d = DIM_MOCHILA[eq.mochila && DIM_MOCHILA[eq.mochila.id] ? eq.mochila.id : ''];
  return { w: d.w, h: d.h + (animal === 'junkcoon' ? 1 : 0) };
}
const totalCasillas = d => d.w * d.h;
// lo que pesa todo lo que llevas encima
function pesoEncima(eq, mochila, bolsillos, rinonera) {
  let p = 0;
  for (const k of ['arma1', 'arma2', 'chaleco', 'casco', 'mochila']) p += pesoDe(eq[k]);
  return p + pesoLista(mochila) + pesoLista(bolsillos) + pesoLista(rinonera);
}
// a partir de este peso empiezas a ir más lento y a cansarte al esquivar (y con el doble, muy lento)
const PESO_LIBRE = 22;

// meter en el alijo (lo que no quepa se pierde: se avisa antes)
const meterAlijo = o => meter(SAVE.alijo, o, ALIJO_MAX);
const uid = () => (SAVE.uid = (SAVE.uid || 1) + 1);
// las partidas de antes de la mochila Tetris: la mochila y la riñonera pasan a cuadrícula; lo que no quepa, al alijo
function ajustaMochilas() {
  for (const o of colocaTodo(SAVE.mochila, casillasMochila())) meterAlijo(o);
  for (const o of colocaTodo(SAVE.rinonera, DIM_RINONERA)) meterAlijo(o);
  SAVE.bolsillos = SAVE.bolsillos.map(o => (o && celdasDe(o.id) > 1 ? (meterAlijo(o), null) : o));
  while (SAVE.bolsillos.length < 3) SAVE.bolsillos.push(null);
}

;
// Fans of Ratkov · ICONOS de los objetos: cada uno se dibuja píxel a píxel en un lienzo de 16 x 16 con formas sencillas; luego se le pone
// un contorno oscuro de un píxel por fuera y se guarda como imagen. En pantalla se amplía sin suavizar. Nada de emojis.
'use strict';
const ICONO_CACHE = {};
const CONTORNO = '#120e18';
function iconoDe(id) {
  if (ICONO_CACHE[id]) return ICONO_CACHE[id];
  const c = document.createElement('canvas'); c.width = c.height = 18;
  const g = c.getContext('2d');
  g.translate(1, 1);
  const f = DIBUJOS[id] || DIBUJOS._;
  f(g);
  // contorno: cada píxel vacío que toca uno pintado
  const d = g.getImageData(0, 0, 18, 18), a = i => d.data[i * 4 + 3] > 0, borde = [];
  for (let y = 0; y < 18; y++) for (let x = 0; x < 18; x++) {
    const i = y * 18 + x; if (a(i)) continue;
    if ((x > 0 && a(i - 1)) || (x < 17 && a(i + 1)) || (y > 0 && a(i - 18)) || (y < 17 && a(i + 18))) borde.push([x, y]);
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = CONTORNO; for (const [x, y] of borde) g.fillRect(x, y, 1, 1);
  ICONO_LIENZO[id] = c;
  return (ICONO_CACHE[id] = c.toDataURL());
}
// el mismo icono como lienzo (18 x 18, con su contorno), para dibujarlo dentro de otra cosa
const ICONO_LIENZO = {};
function iconoLienzo(id) { iconoDe(id); return ICONO_LIENZO[id]; }
// trocitos para dibujar
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function circulo(g, cx, cy, r, c) { g.fillStyle = c; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) g.fillRect(cx + x, cy + y, 1, 1); }
function linea(g, x0, y0, x1, y1, c, w = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w); }
// un arma vista de lado: cañón, cuerpo, empuñadura, culata y cargador
function armaIcono(g, o) {
  const m = o.metal || '#4a4f58', l = o.luz || '#7a828e', mad = o.madera || '#8a5a32';
  px(g, o.x0, 6, o.largo, 2, m); px(g, o.x0, 6, o.largo, 1, l);
  px(g, o.cx, 5, o.cw, 4, m); px(g, o.cx, 5, o.cw, 1, l);
  px(g, o.cx + 1, 9, 2, 4, '#2a2d33');
  if (o.culata) { px(g, 0, 6, o.cx, 3, mad); px(g, 0, 7, 2, 3, mad); }
  if (o.carg) { px(g, o.cx + o.cw - 3, 9, 2, o.carg, o.cargC || '#2a2d33'); if (o.curvo) px(g, o.cx + o.cw - 2, 9 + o.carg, 2, 1, '#2a2d33'); }
  if (o.mira) { px(g, o.cx + 1, 3, 5, 2, '#22252b'); px(g, o.cx + 1, 3, 1, 2, '#6ad8ff'); }
}
function anomIcono(g, base, acento) {
  px(g, 6, 2, 9, 9, '#39d5e8'); px(g, 1, 5, 9, 9, '#ff4b5c');
  px(g, 3, 3, 10, 10, base); px(g, 4, 4, 8, 3, '#e2c8ff'); px(g, 6, 5, 2, 2, CONTORNO); px(g, 9, 5, 2, 2, CONTORNO);
  acento(g); px(g, 0, 14, 5, 1, '#39d5e8'); px(g, 11, 1, 5, 1, '#ff4b5c');
}
function chalecoIcono(g, c, c2) { px(g, 3, 2, 3, 3, c); px(g, 10, 2, 3, 3, c); px(g, 2, 4, 12, 10, c); px(g, 6, 2, 4, 3, '#00000000'); px(g, 3, 8, 3, 3, c2); px(g, 7, 8, 3, 3, c2); px(g, 11, 8, 2, 3, c2); px(g, 2, 4, 12, 1, '#ffffff33'); }
function mochilaIcono(g, h) { const y = 15 - h; px(g, 3, y, 10, h, '#7a5a34'); px(g, 4, y - 2, 8, 3, '#5a4024'); px(g, 3, y + 3, 10, 1, '#5a4024'); px(g, 5, y + 5, 6, h - 7, '#8e6c40'); px(g, 7, y + 6, 2, 1, '#ffcb3d'); }

const DIBUJOS = {
  _: g => { px(g, 3, 3, 10, 10, '#8a8f99'); },
  tornillos: g => { for (const [x, y] of [[2, 3], [8, 2], [5, 9]]) { px(g, x, y, 5, 2, '#b8c0cc'); px(g, x + 2, y + 2, 1, 4, '#8a9099'); } },
  tuberia: g => { linea(g, 1, 13, 13, 1, '#7a828e', 3); linea(g, 1, 12, 12, 1, '#b8c0cc'); px(g, 12, 0, 3, 3, '#5a6068'); px(g, 0, 12, 3, 3, '#5a6068'); },
  cables: g => { linea(g, 1, 4, 14, 6, '#e0484f', 2); linea(g, 1, 9, 14, 11, '#3a7de0', 2); px(g, 13, 5, 2, 2, '#c8a030'); px(g, 13, 10, 2, 2, '#c8a030'); },
  tela: g => { px(g, 2, 4, 12, 9, '#a89070'); px(g, 2, 7, 12, 1, '#8a7458'); px(g, 2, 10, 12, 1, '#8a7458'); px(g, 3, 4, 10, 1, '#c8b090'); },
  cinta: g => { circulo(g, 8, 8, 6, '#9aa2ac'); circulo(g, 8, 8, 3, '#00000000'); g.clearRect(6, 6, 5, 5); px(g, 4, 3, 4, 2, '#c8d0d8'); },
  polvora: g => { px(g, 4, 5, 8, 9, '#3a3430'); px(g, 5, 3, 6, 3, '#4a4440'); px(g, 6, 2, 4, 1, '#c8a030'); px(g, 6, 8, 4, 3, '#ff8a3a'); },
  lente: g => { circulo(g, 8, 8, 6, '#3a4048'); circulo(g, 8, 8, 4, '#4aa8e0'); px(g, 6, 5, 2, 2, '#c8f0ff'); },
  alcohol: g => { px(g, 6, 1, 4, 3, '#c8d0d8'); px(g, 4, 4, 8, 11, '#9ad8e8'); px(g, 4, 8, 8, 4, '#f0f4f8'); px(g, 7, 9, 2, 2, '#e0484f'); },
  hierbas: g => { linea(g, 8, 15, 8, 4, '#2c6a34'); for (const [x, y, d] of [[4, 5, 1], [10, 3, -1], [3, 10, 1], [11, 8, -1]]) { px(g, x, y, 4, 2, '#52b846'); px(g, x + d, y + 1, 3, 2, '#3c9a3a'); } },
  lata: g => { px(g, 4, 3, 8, 11, '#9aa2ac'); px(g, 4, 6, 8, 5, '#c84a3a'); px(g, 4, 3, 8, 1, '#c8d0d8'); px(g, 6, 7, 4, 2, '#f9c531'); },
  placa: g => { px(g, 2, 2, 12, 12, '#4a5058'); px(g, 3, 3, 10, 1, '#6a727c'); for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) px(g, x, y, 1, 1, '#b8c0cc'); },
  chip: g => { px(g, 3, 3, 10, 10, '#2c7a44'); px(g, 5, 5, 6, 6, '#1a1c22'); for (let i = 0; i < 4; i++) { px(g, 1, 4 + i * 2, 2, 1, '#e0b030'); px(g, 13, 4 + i * 2, 2, 1, '#e0b030'); } px(g, 6, 6, 2, 2, '#58c8ff'); },
  taza: g => { px(g, 3, 4, 8, 10, '#f0ece4'); px(g, 11, 6, 3, 5, '#f0ece4'); px(g, 12, 7, 1, 3, '#00000000'); g.clearRect(12, 7, 1, 3); px(g, 4, 8, 6, 1, '#c9a032'); px(g, 3, 4, 8, 1, '#5a3a20'); },
  disco: g => { px(g, 2, 3, 12, 10, '#2a2e36'); circulo(g, 8, 8, 3, '#b8c0cc'); px(g, 8, 8, 1, 1, '#2a2e36'); px(g, 3, 4, 3, 1, '#58c8ff'); },
  documentos: g => { px(g, 4, 2, 9, 12, '#d8d4c8'); px(g, 2, 4, 9, 11, '#f0ece0'); for (let i = 0; i < 4; i++) px(g, 4, 6 + i * 2, 5, 1, '#8a8a8a'); circulo(g, 9, 12, 2, '#c8202c'); },
  figura: g => { px(g, 5, 7, 6, 7, '#f4f2ff'); px(g, 5, 3, 6, 5, '#f4f2ff'); px(g, 5, 0, 2, 4, '#f4f2ff'); px(g, 9, 0, 2, 4, '#f4f2ff'); px(g, 6, 1, 1, 2, '#f595be'); px(g, 5, 2, 6, 1, '#f9c531'); px(g, 9, 5, 2, 2, '#8a2bff'); px(g, 4, 14, 8, 2, '#3a3e48'); px(g, 3, 8, 3, 4, '#ff7a1a'); },
  mando: g => { px(g, 2, 5, 12, 6, '#f9c531'); px(g, 1, 7, 3, 6, '#f9c531'); px(g, 12, 7, 3, 6, '#f9c531'); px(g, 3, 5, 10, 1, '#fff2a0'); px(g, 4, 7, 3, 1, '#a8600e'); px(g, 5, 6, 1, 3, '#a8600e'); px(g, 10, 6, 1, 1, '#c8202c'); px(g, 12, 8, 1, 1, '#3a7de0'); },
  grafica: g => { px(g, 1, 4, 14, 8, '#2a2e36'); circulo(g, 5, 8, 3, '#4a505a'); circulo(g, 11, 8, 3, '#4a505a'); px(g, 5, 8, 1, 1, '#1a1c22'); px(g, 11, 8, 1, 1, '#1a1c22'); px(g, 1, 12, 10, 2, '#2c7a44'); px(g, 2, 13, 8, 1, '#e0b030'); px(g, 1, 4, 14, 1, '#7ee04a'); },
  blizzcoin: g => { circulo(g, 8, 8, 6, '#e0a820'); circulo(g, 8, 8, 4, '#f9c531'); px(g, 6, 5, 4, 6, '#3a7de0'); px(g, 7, 6, 2, 4, '#f9c531'); },
  muestra: g => { px(g, 6, 1, 4, 2, '#8a9099'); px(g, 5, 3, 6, 11, '#c8e0f0'); px(g, 5, 7, 6, 7, '#8a2bff'); px(g, 6, 8, 2, 2, '#e2c8ff'); px(g, 8, 11, 1, 1, '#39d5e8'); },
  cafe: g => { px(g, 4, 3, 8, 11, '#f0ece4'); px(g, 3, 2, 10, 2, '#5a3a20'); px(g, 4, 7, 8, 3, '#a87a4e'); },
  m9: g => { for (const x of [3, 7, 11]) { px(g, x, 5, 3, 8, '#c8a030'); px(g, x, 3, 3, 3, '#b8763a'); px(g, x, 12, 3, 1, '#8a6a20'); } },
  cart: g => { for (const x of [3, 9]) { px(g, x, 3, 5, 8, '#c8202c'); px(g, x, 11, 5, 3, '#c8a030'); px(g, x + 1, 4, 1, 6, '#e85050'); } },
  m762: g => { for (const x of [4, 9]) { px(g, x, 4, 3, 10, '#c8a030'); px(g, x + 1, 1, 1, 3, '#b8763a'); px(g, x, 3, 3, 1, '#b8763a'); } },
  venda: g => { circulo(g, 8, 8, 6, '#f4f2ec'); circulo(g, 8, 8, 2, '#c8c4bc'); px(g, 3, 13, 10, 2, '#f4f2ec'); px(g, 11, 4, 3, 1, '#e0484f'); px(g, 12, 3, 1, 3, '#e0484f'); },
  botiquin: g => { px(g, 2, 4, 12, 10, '#d8303a'); px(g, 6, 2, 4, 3, '#a02028'); px(g, 7, 6, 2, 6, '#ffffff'); px(g, 5, 8, 6, 2, '#ffffff'); },
  te: g => { px(g, 5, 1, 6, 3, '#3a3e48'); px(g, 4, 4, 8, 11, '#3a8a5a'); px(g, 4, 8, 8, 2, '#c8d0d8'); px(g, 5, 4, 2, 10, '#5ab07a'); },
  inyector: g => { linea(g, 2, 13, 11, 4, '#f9c531', 3); linea(g, 11, 4, 14, 1, '#c8d0d8'); px(g, 1, 12, 3, 3, '#5a6068'); px(g, 5, 9, 2, 2, '#ff6a1a'); },
  granada: g => { for (let i = 0; i < 6; i++) px(g, 3 + i, 4 + i, 6 - Math.floor(i / 2), 3, '#ff7a1a'); px(g, 10, 12, 2, 2, '#ff7a1a'); px(g, 2, 1, 2, 4, '#52b846'); px(g, 4, 1, 2, 3, '#3c9a3a'); px(g, 0, 3, 3, 2, '#52b846'); circulo(g, 6, 6, 1, '#c8a030'); },
  pistola: g => armaIcono(g, { x0: 8, largo: 7, cx: 4, cw: 6 }),
  metralleta: g => armaIcono(g, { x0: 9, largo: 6, cx: 3, cw: 8, carg: 5, culata: false }),
  escopeta: g => armaIcono(g, { x0: 6, largo: 10, cx: 3, cw: 6, culata: true, metal: '#3a3a3a' }),
  fusil: g => armaIcono(g, { x0: 9, largo: 7, cx: 3, cw: 8, carg: 5, curvo: true, culata: true, cargC: '#4a3a2a' }),
  franco: g => armaIcono(g, { x0: 8, largo: 8, cx: 3, cw: 7, carg: 3, culata: true, mira: true, metal: '#3a4a3a' }),
  silenciador: g => { px(g, 1, 6, 14, 5, '#3a3e44'); px(g, 1, 6, 14, 1, '#7a828e'); px(g, 13, 7, 2, 3, '#1a1c22'); },
  canon: g => { px(g, 0, 7, 16, 3, '#4a4f58'); px(g, 0, 7, 16, 1, '#8a929e'); px(g, 13, 6, 3, 5, '#3a3e44'); },
  mira: g => { px(g, 2, 5, 12, 5, '#22252b'); circulo(g, 3, 7, 3, '#3a3e44'); px(g, 1, 6, 2, 3, '#6ad8ff'); px(g, 6, 10, 4, 3, '#3a3e44'); },
  cargador: g => { px(g, 5, 1, 6, 6, '#3a3e44'); px(g, 6, 6, 6, 5, '#3a3e44'); px(g, 7, 10, 6, 5, '#3a3e44'); px(g, 6, 2, 4, 1, '#c8a030'); },
  culata: g => { px(g, 2, 5, 12, 4, '#8a5a32'); px(g, 1, 7, 4, 7, '#8a5a32'); px(g, 2, 5, 12, 1, '#b07a4a'); },
  'an-lag': g => anomIcono(g, '#8a2bff', g => { px(g, 13, 8, 3, 2, '#ffffff'); px(g, 1, 8, 2, 2, '#ffffff'); }),
  'an-crack': g => anomIcono(g, '#6a20c0', g => { linea(g, 4, 12, 12, 4, '#ffcb3d'); }),
  'an-rebote': g => anomIcono(g, '#8a2bff', g => { linea(g, 2, 2, 7, 7, '#7ee04a'); linea(g, 7, 7, 13, 2, '#7ee04a'); }),
  'an-hitbox': g => anomIcono(g, '#a03af0', g => { px(g, 2, 2, 12, 1, '#ffffff'); px(g, 2, 13, 12, 1, '#ffffff'); px(g, 2, 2, 1, 12, '#ffffff'); px(g, 13, 2, 1, 12, '#ffffff'); }),
  'an-hielo': g => anomIcono(g, '#5a3ae0', g => { px(g, 7, 9, 2, 6, '#c8f0ff'); px(g, 5, 11, 6, 2, '#c8f0ff'); }),
  'an-desync': g => anomIcono(g, '#8a2bff', g => { px(g, 0, 10, 16, 1, '#39d5e8'); px(g, 2, 12, 12, 1, '#ff4b5c'); }),
  'chaleco-l': g => chalecoIcono(g, '#5a6244', '#3a4028'),
  'chaleco-p': g => { chalecoIcono(g, '#2a3448', '#3a4660'); px(g, 7, 5, 2, 3, '#58c8ff'); },
  casco: g => { px(g, 3, 4, 10, 6, '#5a6244'); px(g, 2, 9, 12, 2, '#4a5236'); px(g, 4, 3, 8, 2, '#6a7454'); px(g, 2, 10, 3, 5, '#6a5040'); px(g, 11, 10, 3, 5, '#6a5040'); },
  'mochila-p': g => mochilaIcono(g, 9),
  'mochila-m': g => mochilaIcono(g, 11),
  'mochila-g': g => { mochilaIcono(g, 13); px(g, 1, 6, 2, 8, '#5a4024'); px(g, 13, 6, 2, 8, '#5a4024'); },
  palanca: g => { linea(g, 3, 14, 12, 3, '#c8202c', 2); px(g, 11, 1, 4, 2, '#c8202c'); px(g, 1, 13, 3, 2, '#c8202c'); },
  'llave-despacho': g => { circulo(g, 4, 5, 3, '#f9c531'); g.clearRect(3, 4, 2, 2); px(g, 7, 5, 8, 2, '#f9c531'); px(g, 11, 7, 1, 3, '#f9c531'); px(g, 13, 7, 1, 2, '#f9c531'); px(g, 7, 5, 8, 1, '#ffe59a'); },
  abrecartas: g => { linea(g, 3, 13, 11, 5, '#c8d0d8', 2); linea(g, 4, 13, 11, 6, '#ffffff', 1); px(g, 11, 2, 3, 3, '#c8d0d8'); px(g, 1, 12, 4, 3, '#c99a3a'); px(g, 2, 11, 2, 1, '#f9c531'); px(g, 0, 14, 2, 2, '#c99a3a'); },
  tarjeta: g => { px(g, 1, 4, 14, 9, '#c8202c'); px(g, 2, 6, 4, 3, '#f9c531'); px(g, 8, 6, 6, 1, '#ffd0d0'); px(g, 8, 9, 4, 1, '#ffd0d0'); px(g, 1, 4, 14, 1, '#e85050'); },
};
// una imagen de icono para HTML (con su clase de rareza)
function imgObj(id, clase = '') { return '<img class="ic ' + clase + '" alt="" src="' + iconoDe(id) + '">'; }
// la chapa (la moneda)
function iconoChapa() { return iconoDe('_chapa'); }
DIBUJOS._chapa = g => { circulo(g, 8, 8, 6, '#c8ccd2'); circulo(g, 8, 8, 4, '#e0484f'); px(g, 6, 6, 4, 4, '#f0f0f0'); px(g, 7, 7, 2, 2, '#e0484f'); };

;
// Fans of Ratkov · FORMAS de los objetos para la mochila Tetris: cuántas casillas ocupa cada cosa y con qué forma (X = casilla llena),
// cómo se gira y cómo se dibuja la pieza (las casillas del color de su rareza y encima el objeto con su contorno). Lo que no sale aquí
// ocupa una sola casilla. Las armas se dibujan solas a partir de su forma; el resto usa su icono en grande o un dibujo propio.
'use strict';
const FORMAS = {
  tuberia: ['XXX'], cables: ['.XX', 'XX.'], placa: ['XX', 'XX'],
  disco: ['X', 'X'], documentos: ['XX'], figura: ['.X.', 'XXX'], mando: ['XX'], grafica: ['XXX', 'XX.'], muestra: ['X', 'X'],
  botiquin: ['XX', 'XX'], te: ['X', 'X'],
  pistola: ['XX', 'X.'], metralleta: ['XXX', '.X.'], escopeta: ['XXXX', '.X..'], fusil: ['XXXXX', '.X.X.'], franco: ['XXXXX', '.X..X'],
  silenciador: ['XX'], canon: ['XXX'], mira: ['XX'], cargador: ['X', 'X'], culata: ['XX', 'X.'],
  'chaleco-l': ['XX', 'XX'], 'chaleco-p': ['XXX', 'XXX'], casco: ['XX', 'XX'],
  'mochila-p': ['XX', 'XX'], 'mochila-m': ['XX', 'XX', 'XX'], 'mochila-g': ['XXX', 'XXX', 'XXX'],
  palanca: ['XXX'], 'an-lag': ['XX'], 'an-hitbox': ['XX', 'XX'],
};
// las casillas de una forma girada rot veces (90° cada vez), con su ancho y alto
const FORMA_CACHE = {};
function formaDe(id, rot = 0) {
  const k = id + '|' + (rot % 4); if (FORMA_CACHE[k]) return FORMA_CACHE[k];
  const f = FORMAS[id] || ['X']; let c = [], w = f[0].length, h = f.length;
  f.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === 'X') c.push([x, y]); }));
  for (let i = 0; i < rot % 4; i++) { c = c.map(([x, y]) => [h - 1 - y, x]); [w, h] = [h, w]; }
  return (FORMA_CACHE[k] = { c, w, h });
}
const celdasDe = id => formaDe(id).c.length;

// las mochilas: ancho por alto (sin mochila, lo que cabe en las manos). JunkCoon lleva una fila más
const DIM_MOCHILA = { '': { w: 3, h: 2 }, 'mochila-p': { w: 4, h: 4 }, 'mochila-m': { w: 5, h: 5 }, 'mochila-g': { w: 6, h: 7 } };
const DIM_RINONERA = { w: 2, h: 2 };
// los contenedores y los cuerpos: 5 x 3 (crecen hacia abajo si no cabe todo)
function dimContenedor() { return { w: 5, h: 3 }; }

/* ---------- el dibujo de una pieza (16 píxeles por casilla) ---------- */
const RAR_PIEZA = [['#262b33', '#3b4350'], ['#1f3326', '#3d6b47'], ['#1f2c42', '#3d5f8f'], ['#2f2342', '#6a4a96'], ['#3f3216', '#b08a2a']];
const PIEZA_CACHE = {};
// un arma a partir de su forma: el cuerpo a lo largo de la fila de arriba, la empuñadura bajo la primera casilla de abajo y el cargador bajo la segunda
function arteArma(a, id, f) {
  const W = f[0].length * 16, abajo = [...(f[1] || '')].map((ch, x) => (ch === 'X' ? x : -1)).filter(x => x >= 0);
  const madera = ['fusil', 'escopeta', 'franco'].includes(id), m = '#3a3f47', l = '#5c6670', mad = '#6e4a2e';
  if (madera) { a.fillStyle = mad; a.fillRect(2, 5, 14, 7); a.fillRect(2, 5, 4, 9); }
  a.fillStyle = m; a.fillRect(madera ? 16 : 3, 4, W * 0.55, 8); a.fillStyle = l; a.fillRect(madera ? 16 : 3, 4, W * 0.55, 2);
  a.fillStyle = '#2b313a'; a.fillRect(W * 0.55, 7, W * 0.45 - 2, 3); a.fillRect(W - 6, 4, 2, 3);
  if (id === 'franco') { a.fillStyle = '#22252b'; a.fillRect(24, 0, 20, 4); a.fillStyle = '#6ad8ff'; a.fillRect(26, 1, 2, 2); }
  if (abajo[0] != null) { const x = abajo[0] * 16 + 4; a.fillStyle = '#5a3a24'; a.fillRect(x, 12, 7, 14); a.fillStyle = '#2b313a'; a.fillRect(x + 7, 12, 5, 3); }
  if (abajo[1] != null) { const x = abajo[1] * 16 + 3; a.fillStyle = id === 'fusil' ? '#c27a2a' : '#2b313a'; a.fillRect(x, 12, 9, 8); a.fillRect(x + 2, 19, 9, 8); }
}
function lienzoPieza(id, rot = 0) {
  const k = id + '|' + (rot % 4); if (PIEZA_CACHE[k]) return PIEZA_CACHE[k];
  const f = FORMAS[id] || ['X'], base = formaDe(id), W = base.w * 16, H = base.h * 16, D = OBJ[id] || { r: 0 };
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const [fondo, borde] = RAR_PIEZA[Math.min(4, D.r || 0)];
  for (const [x, y] of base.c) { g.fillStyle = borde; g.fillRect(x * 16, y * 16, 16, 16); g.fillStyle = fondo; g.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); }
  for (const [x, y] of base.c) {
    if (base.c.some(([a, b]) => a === x + 1 && b === y)) { g.fillStyle = fondo; g.fillRect(x * 16 + 15, y * 16 + 1, 2, 14); }
    if (base.c.some(([a, b]) => a === x && b === y + 1)) { g.fillStyle = fondo; g.fillRect(x * 16 + 1, y * 16 + 15, 14, 2); }
  }
  // el objeto: las armas, dibujadas a su medida; el resto, su icono lo más grande que quepa, centrado
  const art = document.createElement('canvas'); art.width = W; art.height = H; const a = art.getContext('2d');
  if (ARMAS[id] && f.length > 1) arteArma(a, id, f);
  else {
    const ic = iconoLienzo(id), esc = Math.max(1, Math.floor(Math.min(W, H) / 16));
    a.imageSmoothingEnabled = false; a.drawImage(ic, 1, 1, 16, 16, Math.round((W - 16 * esc) / 2), Math.round((H - 16 * esc) / 2), 16 * esc, 16 * esc);
    // que no se salga de sus casillas (las formas con huecos)
    const m = document.createElement('canvas'); m.width = W; m.height = H; const mg = m.getContext('2d'); mg.fillStyle = '#000'; for (const [x, y] of base.c) mg.fillRect(x * 16, y * 16, 16, 16);
    a.globalCompositeOperation = 'destination-in'; a.drawImage(m, 0, 0); a.globalCompositeOperation = 'source-over';
  }
  if (ARMAS[id] && f.length > 1) {
    const s = document.createElement('canvas'); s.width = W; s.height = H; const sg = s.getContext('2d');
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) sg.drawImage(art, dx, dy);
    sg.globalCompositeOperation = 'source-in'; sg.fillStyle = CONTORNO; sg.fillRect(0, 0, W, H); g.drawImage(s, 0, 0);
  }
  g.drawImage(art, 0, 0);
  // girado
  let out = cv;
  if (rot % 4) {
    out = document.createElement('canvas'); const t = rot % 2 === 1; out.width = t ? H : W; out.height = t ? W : H;
    const o = out.getContext('2d'); o.translate(out.width / 2, out.height / 2); o.rotate(rot * Math.PI / 2); o.drawImage(cv, -W / 2, -H / 2);
  }
  return (PIEZA_CACHE[k] = out);
}

;
// Fans of Ratkov · EL MOTOR 3D: three.js (el mismo de Terminal Shock). El mundo se pinta a poca resolución (unos 300 puntos de alto) y se
// amplía sin suavizar, con un contorno oscuro en los bordes de las cosas: así parece pixel art. La cámara es ortográfica (sin perspectiva),
// mira de frente y desde arriba, y sigue al jugador. Aquí también está la OBRA, que junta muchas cajas en una sola malla para que
// el móvil pinte la ciudad entera sin ahogarse, y los edificios que se vuelven transparentes cuando te tapan.
'use strict';
const MOTOR = { r: null, escena: null, cam: null, rt: null, post: null, postCam: null, postMat: null, W: 0, H: 0, RW: 0, RH: 0, vista: 24, x: 0, z: 0, sol: null, luces: [], nieve: null, tapan: [] };
const ELEV = 0.74;                   // la inclinación de la cámara (en radianes, desde el suelo)
const DIST_CAM = 60;

function iniciaMotor() {
  const r = new THREE.WebGLRenderer({ canvas: el('cv'), antialias: false, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap; r.autoClear = true;
  MOTOR.r = r;
  const e = new THREE.Scene(); e.background = new THREE.Color(0x7a8692); e.fog = new THREE.Fog(0x8a96a2, 50, 95); MOTOR.escena = e;
  MOTOR.cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 1, 160);
  // luz: cielo gris de invierno y un sol pálido que hace sombras (la sombra sigue a la cámara)
  e.add(MOTOR.hemi = new THREE.HemisphereLight(0xc4d2e4, 0x4a5262, 0.68));
  const s = new THREE.DirectionalLight(0xeef0f8, 0.55); s.castShadow = true; s.shadow.mapSize.set(1024, 1024);
  Object.assign(s.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 }); s.shadow.bias = -0.002;
  e.add(s, s.target); MOTOR.sol = s;
  // luces que se mueven (fogonazos, explosiones, la salida): unas pocas y se reutilizan
  for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xffa040, 0, 6, 2); e.add(l); MOTOR.luces.push({ l, t: 0, dura: 0, f: 0 }); }
  // el pintado a poca resolución y el retoque final
  MOTOR.rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  MOTOR.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  MOTOR.postMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: MOTOR.rt.texture }, res: { value: new THREE.Vector2(4, 4) }, frio: { value: 0 }, dano: { value: 0 }, lag: { value: 0 }, hora: { value: 0 }, blanco: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: [
      'varying vec2 v; uniform sampler2D t; uniform vec2 res; uniform float frio, dano, lag, hora, blanco;',
      'float L(vec3 c){ return dot(c,vec3(.3,.59,.11)); }',
      'float h1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
      'void main(){ vec2 uv=v;',
      ' if(lag>0.){ float fila=floor(uv.y*res.y/6.); float s=step(0.86,h1(vec2(fila,floor(hora*12.)))); uv.x+=s*lag*0.04*(h1(vec2(fila,hora))-.5); }',
      ' vec2 px=1.0/res; vec2 q=(floor(uv*res)+0.5)/res; vec3 c=texture2D(t,q).rgb; float l=L(c);',
      ' float n=L(texture2D(t,q+vec2(0.,px.y)).rgb), e=L(texture2D(t,q+vec2(px.x,0.)).rgb);',
      ' if(max(abs(l-n),abs(l-e))>0.15) c*=0.72;',
      ' if(lag>0.){ c.r=mix(c.r,texture2D(t,q+vec2(px.x*2.,0.)).r,lag); c.b=mix(c.b,texture2D(t,q-vec2(px.x*2.,0.)).b,lag); }',
      ' c=mix(c,c*vec3(.93,.98,1.07),.5);',
      ' float vg=distance(v,vec2(.5));',
      ' c=mix(c,vec3(.82,.9,1.),frio*smoothstep(.35,.75,vg)*.7);',
      ' c=mix(c,vec3(.6,.02,.04),dano*smoothstep(.25,.75,vg));',
      ' c=mix(c,vec3(.9,.94,1.),blanco*(.25+.35*h1(floor(v*res/2.)+hora)));',
      ' c=floor(c*22.0+0.5)/22.0; c*=smoothstep(1.05,.5,vg)*.22+.78;',
      ' gl_FragColor=vec4(c,1.); }'].join('\n'),
  });
  MOTOR.post = new THREE.Scene(); MOTOR.post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), MOTOR.postMat));
  // los copos que caen alrededor de la cámara
  const n = 900, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = entre(-30, 30); pos[i * 3 + 1] = entre(0, 20); pos[i * 3 + 2] = entre(-30, 30); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  MOTOR.nieve = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false }));
  MOTOR.nieve.frustumCulled = false; e.add(MOTOR.nieve);
  ajustaTamano(); window.addEventListener('resize', ajustaTamano);
}
// cuántos puntos tiene de alto la imagen pequeña (según la calidad) y cuánto mundo se ve
function ajustaTamano() {
  const W = window.innerWidth, H = window.innerHeight; MOTOR.W = W; MOTOR.H = H;
  MOTOR.r.setSize(W, H, false);
  const corto = AJUSTES.calidad === 'baja' ? 220 : AJUSTES.calidad === 'alta' ? 360 : (Math.min(W, H) < 500 ? 260 : 300);
  const k = corto / Math.min(W, H);
  MOTOR.RW = Math.max(64, Math.round(W * k)); MOTOR.RH = Math.max(64, Math.round(H * k));
  MOTOR.rt.setSize(MOTOR.RW, MOTOR.RH); MOTOR.postMat.uniforms.res.value.set(MOTOR.RW, MOTOR.RH);
  // en vertical se ve algo más de mundo para no ir a ciegas
  const vista = W < H ? 21 : 25, ar = W / H;
  const c = MOTOR.cam;
  if (ar >= 1) { c.top = vista / 2; c.bottom = -vista / 2; c.left = -vista * ar / 2; c.right = vista * ar / 2; }
  else { c.left = -vista / 2; c.right = vista / 2; c.top = vista / ar / 2; c.bottom = -vista / ar / 2; }
  c.updateProjectionMatrix(); MOTOR.vista = vista;
}
// la cámara mira al punto (x, z) del suelo; se mueve a saltos de un punto de pantalla para que el pixel art no tiemble
function camaraEn(x, z) {
  const c = MOTOR.cam, tx = (c.right - c.left) / MOTOR.RW;
  const sx = Math.round(x / tx) * tx, sz = Math.round(z * Math.sin(ELEV) / tx) * tx / Math.sin(ELEV);
  MOTOR.x = sx; MOTOR.z = sz;
  c.position.set(sx, Math.sin(ELEV) * DIST_CAM, sz + Math.cos(ELEV) * DIST_CAM); c.lookAt(sx, 0, sz);
  const s = MOTOR.sol; s.position.set(sx - 18, 34, sz + 14); s.target.position.set(sx, 0, sz); s.target.updateMatrixWorld();
}
// de la pantalla (en puntos de la ventana) al suelo, y del suelo a la pantalla
const _v3 = new THREE.Vector3();
function pantallaASuelo(px, py) {
  const c = MOTOR.cam; _v3.set(px / MOTOR.W * 2 - 1, -(py / MOTOR.H) * 2 + 1, 0).unproject(c);
  const dir = new THREE.Vector3(); c.getWorldDirection(dir);
  const t = -_v3.y / dir.y; return { x: _v3.x + dir.x * t, z: _v3.z + dir.z * t };
}
function sueloAPantalla(x, y, z) { _v3.set(x, y, z).project(MOTOR.cam); return { x: (_v3.x + 1) / 2 * MOTOR.W, y: (1 - _v3.y) / 2 * MOTOR.H }; }

// un destello de luz que se apaga solo (fogonazo, explosión)
function destello(x, y, z, color, fuerza, dura, alcance = 6) {
  let m = MOTOR.luces.find(l => l.t <= 0) || MOTOR.luces.reduce((a, b) => (a.t < b.t ? a : b));
  m.l.position.set(x, y, z); m.l.color.setHex(color); m.l.distance = alcance; m.f = fuerza; m.t = dura; m.dura = dura;
}
function avanzaMotor(dt, hora) {
  for (const m of MOTOR.luces) { m.t -= dt; m.l.intensity = m.t > 0 ? m.f * (m.t / m.dura) : 0; }
  // la nieve cae con viento y se recoloca alrededor de la cámara
  const p = MOTOR.nieve.geometry.attributes.position, a = p.array, v = (RAID.ventisca || 0), cx = MOTOR.x, cz = MOTOR.z;
  for (let i = 0; i < a.length; i += 3) {
    a[i] += dt * (1.2 + v * 9) + Math.sin(hora + i) * dt * 0.4; a[i + 1] -= dt * (2.2 + v * 3); a[i + 2] += dt * (0.4 + v * 3);
    if (a[i + 1] < 0) a[i + 1] += 20;
    if (a[i] > cx + 30) a[i] -= 60; else if (a[i] < cx - 30) a[i] += 60;
    if (a[i + 2] > cz + 30) a[i + 2] -= 60; else if (a[i + 2] < cz - 30) a[i + 2] += 60;
  }
  p.needsUpdate = true;
  MOTOR.nieve.material.size = 1.5 + v * 1.5;
}
function pintaEscena() {
  const r = MOTOR.r;
  r.setRenderTarget(MOTOR.rt); r.render(MOTOR.escena, MOTOR.cam);
  r.setRenderTarget(null); r.render(MOTOR.post, MOTOR.postCam);
}

/* ---------- materiales y texturas ---------- */
const MATS = {};
function matColor(c, e) { const k = c + ':' + (e || 0); return MATS[k] || (MATS[k] = new THREE.MeshLambertMaterial({ color: c, emissive: e || 0 })); }
function matBasico(c) { const k = 'b' + c; return MATS[k] || (MATS[k] = new THREE.MeshBasicMaterial({ color: c })); }
const MAT_VC = new THREE.MeshLambertMaterial({ vertexColors: true });
function textura(w, h, dibuja) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dibuja(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/* ---------- la OBRA: junta muchas piezas en pocas mallas ---------- */
// piezas de color (cajas, cilindros, conos) → una malla con colores por vértice; piezas con textura → una malla por textura
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _col = new THREE.Color();
class Obra {
  constructor() { this.color = []; this.tex = new Map(); }
  _pon(geo, x, y, z, rx, ry, rz, destino, color) {
    _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _p.set(x, y, z); _m4.compose(_p, _q, _s);
    const g = (geo.index ? geo.toNonIndexed() : geo); g.applyMatrix4(_m4);
    if (color != null) { _col.setHex(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = _col.r; a[i * 3 + 1] = _col.g; a[i * 3 + 2] = _col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    destino.push(g); return g;
  }
  caja(w, h, d, color, x, y, z, ry, rx, rz) { this._pon(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz, this.color, color); }
  cil(r1, r2, h, n, color, x, y, z, rx, ry, rz) { this._pon(new THREE.CylinderGeometry(r1, r2, h, n), x, y, z, rx, ry, rz, this.color, color); }
  cono(r, h, n, color, x, y, z, rx, ry, rz) { this._pon(new THREE.ConeGeometry(r, h, n), x, y, z, rx, ry, rz, this.color, color); }
  // un plano con textura (repetida rx × ry veces), de pie mirando hacia +z (o tumbado si tumbado = true)
  plano(w, h, tex, rx, ry, x, y, z, giro = 0, tumbado = false) {
    const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry);
    if (!this.tex.has(tex)) this.tex.set(tex, []);
    this._pon(g, x, y, z, tumbado ? -Math.PI / 2 : 0, giro, 0, this.tex.get(tex), null);
  }
  // termina: devuelve un grupo con las mallas (y lo añade a la escena si se pide)
  hecha(sombra = true, transparente = false) {
    const grupo = new THREE.Group();
    if (this.color.length) grupo.add(this._malla(this.color, transparente ? MAT_VC.clone() : MAT_VC, sombra, true));
    for (const [tex, geos] of this.tex) { const m = new THREE.MeshLambertMaterial({ map: tex }); grupo.add(this._malla(geos, m, sombra, false)); }
    this.color = []; this.tex = new Map();
    return grupo;
  }
  _malla(geos, mat, sombra, conColor) {
    let n = 0; for (const g of geos) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), extra = new Float32Array(n * (conColor ? 3 : 2));
    let i = 0, j = 0;
    for (const g of geos) {
      pos.set(g.attributes.position.array, i * 3); nor.set(g.attributes.normal.array, i * 3);
      const ex = conColor ? g.attributes.color : g.attributes.uv; extra.set(ex.array, j); j += ex.array.length; i += g.attributes.position.count;
      g.dispose();
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute(conColor ? 'color' : 'uv', new THREE.BufferAttribute(extra, conColor ? 3 : 2)); geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, mat); m.castShadow = sombra; m.receiveShadow = true; return m;
  }
}

/* ---------- los edificios que te tapan se vuelven transparentes ---------- */
// cada uno: { grupo, x0, x1, z0, z1, h }. Te tapa si estás detrás (más al norte) y dentro de lo que su altura cubre en pantalla
function apuntaTapa(grupo, x0, x1, z0, z1, h) {
  const mats = []; grupo.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); } });
  MOTOR.tapan.push({ grupo, x0, x1, z0, z1, h, mats, op: 1 });
}
function avanzaTapan(px, pz, dt) {
  const fondo = 1 / Math.tan(ELEV);
  for (const t of MOTOR.tapan) {
    const tapa = px > t.x0 - 0.8 && px < t.x1 + 0.8 && pz < t.z1 && pz > t.z0 - t.h * fondo - 0.5;
    const quiere = tapa ? 0.28 : 1;
    if (Math.abs(t.op - quiere) < 0.01) continue;
    t.op += (quiere - t.op) * Math.min(1, dt * 8);
    for (const m of t.mats) { m.opacity = t.op; m.depthWrite = t.op > 0.95; }
  }
}

;
// Fans of Ratkov · LOS MODELOS: el escuadrón (CrazyBunny, MadSquirrel, SlyFox, JunkCoon y MeerCat con equipo de invierno) y lo que hay
// ahí fuera (becario carroñero, Seguridad Microblizz, El Auditor y El Lag). Cada uno es un grupo con su cuerpo, dos piernas que se
// mueven al andar y el arma en la mano. Todo low-poly con cajas, juntadas con la OBRA (js/motor.js) para que pesen poco.
'use strict';
const NIEVE_C = 0xdfe6ee, NEGRO_C = 0x16181c, ARMA_C = 0x24272c;
// una caja dentro de otra pieza (con su desplazamiento)
const en = (o, b) => (w, h, d, c, x, y, z, rx, ry, rz) => o.caja(w, h, d, c, b[0] + x, b[1] + y, b[2] + z, ry, rx, rz);

// el cuerpo común: chaquetón, chaleco con cargadores, brazos, mochila y bufanda. Devuelve también las piernas
function cuerpoBase(o, op) {
  const c = en(o, [0, 0, 0]);
  c(0.62, 0.66, 0.42, op.chaqueta, 0, 0.92, 0);
  c(0.66, 0.5, 0.48, op.chaleco || 0x4a5236, 0, 0.95, 0.01);
  for (const x of [-0.2, 0, 0.2]) c(0.16, 0.18, 0.08, op.bolsillo || 0x3a4028, x, 0.84, 0.27);
  if (op.parche) c(0.14, 0.1, 0.02, op.parche, -0.2, 1.1, 0.26);
  for (const s of [-1, 1]) { c(0.2, 0.5, 0.22, op.chaqueta, s * 0.42, 0.95, 0.06, 0, 0, s * 0.15); c(0.18, 0.14, 0.2, op.guante || ARMA_C, s * 0.44, 0.7, 0.16); }
  if (op.mochila !== false) { const m = op.mochila || {}; const w = m.w || 0.56, h = m.h || 0.6, d = m.d || 0.32, y = m.y || 1.0; c(w, h, d, m.c || 0x5a4a32, 0, y, -0.22 - d / 2); c(w * 0.8, 0.12, 0.1, 0x3a3024, 0, y + 0.1, -0.24 - d); if (m.nieve) c(w + 0.02, 0.06, d + 0.02, NIEVE_C, 0, y + h / 2, -0.22 - d / 2); }
  if (op.bufanda) c(0.5, 0.14, 0.44, op.bufanda, 0, 1.3, 0.02);
}
function piernas(op) {
  return [-1, 1].map(s => { const o = new Obra(); o.caja(0.24, 0.5, 0.26, op.pantalon, 0, -0.27, 0); o.caja(0.28, 0.16, 0.34, NEGRO_C, 0, -0.52, 0.04); const m = o.hecha(); m.position.set(s * 0.15, 0.6, 0); return m; });
}
function cabezaBase(o, op) {
  const b = [0, 1.58, 0.02], c = en(o, b);
  c(0.62, 0.52, 0.52, op.pelo, 0, 0, 0);
  c(0.36, 0.22, 0.2, op.hocico || 0xf2ece4, 0, -0.1, 0.3); c(0.1, 0.08, 0.06, op.nariz || 0xff8aa8, 0, -0.04, 0.41);
  ojos(c, 0.06, 0.27, 0.15, op.espiral);
  return c;
}
function ojos(c, y, z, sep, espiral) {
  c(0.12, 0.12, 0.04, 0xffffff, -sep, y, z); c(0.07, 0.08, 0.05, NEGRO_C, -sep + 0.02, y, z + 0.01);
  if (espiral) { c(0.16, 0.16, 0.05, 0x8a2bff, sep, y, z); c(0.08, 0.08, 0.06, 0xe2c8ff, sep, y, z + 0.01); }
  else { c(0.12, 0.12, 0.04, 0xffffff, sep, y, z); c(0.07, 0.08, 0.05, NEGRO_C, sep - 0.02, y, z + 0.01); }
}

/* ---------- el escuadrón ---------- */
const ANIMAL_MODELO = {
  bunny: o => {
    cuerpoBase(o, { chaqueta: 0xe8e4f0, chaleco: 0x4a5236, parche: 0xff7a1a, bufanda: 0xff7a1a, mochila: { c: 0xc45a12, h: 0.66, nieve: true } });
    const c0 = en(o, [0, 0, 0]); c0(0.78, 0.5, 0.1, 0xff7a1a, 0, 1.05, -0.18, -0.15);
    const c = cabezaBase(o, { pelo: 0xf7f3ff, hocico: 0xffffff, nariz: 0xffb3cf, espiral: true });
    for (const s of [-1, 1]) { c(0.14, 0.7, 0.1, 0xf7f3ff, s * 0.17, 0.62, -0.02, 0, 0, -s * 0.12); c(0.07, 0.5, 0.02, 0xffb3cf, s * 0.17, 0.62, 0.04, 0, 0, -s * 0.12); }
    c(0.7, 0.2, 0.6, 0x4a5236, 0, 0.26, 0); c(0.74, 0.06, 0.64, 0x5a6244, 0, 0.16, 0);
    c(0.3, 0.14, 0.14, NEGRO_C, 0, 0.38, 0.2, -0.6); c(0.08, 0.08, 0.08, 0x2a8a4a, -0.07, 0.44, 0.3); c(0.08, 0.08, 0.08, 0x2a8a4a, 0.07, 0.44, 0.3);
    c(0.4, 0.08, 0.3, 0xf9c531, 0.08, 0.42, -0.02, 0, 0, 0.25); for (const x of [-0.13, 0.02, 0.17]) o.cono(0.06, 0.16, 4, 0xf9c531, x + 0.08, 1.58 + 0.53 + x * 0.25, 0, 0, 0, 0.25);
    return { pantalon: 0x3a3e48 };
  },
  squirrel: o => {
    cuerpoBase(o, { chaqueta: 0x6a4a3a, chaleco: 0x5a6244, bufanda: 0xff9bb0, mochila: { c: 0x6a5a40, h: 0.46, w: 0.44, y: 1.05 } });
    const c = cabezaBase(o, { pelo: 0xb14d1c, hocico: 0xf6d7a7, nariz: 0xff9bb0 });
    for (const s of [-1, 1]) { c(0.14, 0.2, 0.1, 0xb14d1c, s * 0.22, 0.32, 0, 0, 0, -s * 0.3); c(0.06, 0.1, 0.06, 0x7a3410, s * 0.25, 0.45, 0, 0, 0, -s * 0.3); }
    c(0.66, 0.18, 0.56, 0xd8443a, 0, 0.26, 0); c(0.14, 0.14, 0.14, 0xf0e8e0, 0, 0.42, 0);
    const k = en(o, [0, 0, 0]);
    [[0, 0.5, -0.5, 0.4], [0, 0.9, -0.75, 0.46], [0, 1.4, -0.8, 0.46], [0, 1.85, -0.62, 0.4]].forEach(([x, y, z, s], i) => k(s, s, s * 0.8, i % 2 ? 0xc45a22 : 0xb14d1c, x, y, z, 0.3 * i));
    k(0.4, 0.08, 0.3, NIEVE_C, 0, 2.08, -0.6);
    return { pantalon: 0x4a4038 };
  },
  fox: o => {
    cuerpoBase(o, { chaqueta: 0xe4e8ee, chaleco: 0xc8ced6, bolsillo: 0xb0b8c2, mochila: false });
    const k = en(o, [0, 0, 0]); k(0.8, 0.9, 0.12, 0xe8ecf0, 0, 1.0, -0.3, -0.1);
    for (const [x, y, c2] of [[-0.25, 0.7, 0xc8d0d8], [0.1, 1.2, 0x9aa4ae], [0.25, 0.8, 0xc8d0d8], [-0.1, 1.1, 0x9aa4ae]]) k(0.16, 0.25, 0.06, c2, x, y, -0.38);
    const c = cabezaBase(o, { pelo: 0xe8702a, hocico: 0xfff4e6, nariz: 0x2b1622 });
    for (const s of [-1, 1]) { o.cono(0.15, 0.34, 4, 0xe8702a, s * 0.2, 1.58 + 0.4, 0.02, 0, Math.PI / 4, -s * 0.2); }
    c(0.68, 0.22, 0.58, 0xe4e8ee, 0, 0.22, -0.04); c(0.5, 0.1, 0.06, NEGRO_C, 0, 0.1, 0.28);
    k(0.3, 0.3, 0.7, 0xe8702a, 0, 0.55, -0.55, -0.6); k(0.28, 0.28, 0.3, 0xfff4e6, 0, 0.3, -0.9, -0.6);
    return { pantalon: 0xd8dee6 };
  },
  junkcoon: o => {
    cuerpoBase(o, { chaqueta: 0x5a5e68, chaleco: 0x4a4a40, bufanda: 0x6a8a3a, mochila: { c: 0x6a6252, h: 1.0, w: 0.74, d: 0.5, y: 1.25 } });
    const k = en(o, [0, 0, 0]);
    k(0.2, 0.5, 0.2, 0x8a8f99, -0.2, 1.95, -0.45, 0.3); k(0.3, 0.2, 0.2, 0xffcb3d, 0.18, 1.85, -0.6, 0, 0.4); k(0.24, 0.24, 0.24, 0x3a7de0, -0.05, 1.8, -0.7);
    const c = cabezaBase(o, { pelo: 0x8d8f99, hocico: 0xc9cbd3, nariz: 0x2a2e3a });
    c(0.64, 0.14, 0.1, 0x2a2e3a, 0, 0.07, 0.26); ojos(c, 0.07, 0.32, 0.15);
    for (const s of [-1, 1]) c(0.18, 0.2, 0.1, 0x8d8f99, s * 0.22, 0.32, 0);
    c(0.66, 0.14, 0.56, 0x3a3e48, 0, 0.3, 0); c(0.7, 0.04, 0.3, 0x3a3e48, 0, 0.24, 0.32);
    for (let i = 0; i < 4; i++) k(0.24, 0.24, 0.2, i % 2 ? 0x2a2e3a : 0x8d8f99, 0, 0.45 - i * 0.03, -0.62 - i * 0.18, -0.4);
    return { pantalon: 0x3a3e48 };
  },
  meercat: o => {
    cuerpoBase(o, { chaqueta: 0xd6def0, chaleco: 0xd6def0, bolsillo: 0xff4b5c, mochila: { c: 0xf4f4f4, h: 0.6, w: 0.5 } });
    const k = en(o, [0, 0, 0]); k(0.2, 0.06, 0.02, 0xff4b5c, 0, 1.0, -0.55); k(0.06, 0.2, 0.02, 0xff4b5c, 0, 1.0, -0.55);
    for (const s of [-1, 1]) k(0.08, 0.5, 0.3, 0xffffff, s * 0.38, 1.15, -0.42, 0, s * 0.5);
    const c = cabezaBase(o, { pelo: 0xd9b07a, hocico: 0xf0dcb8, nariz: 0x5b3a26 });
    c(0.62, 0.18, 0.2, 0x5b3a26, 0, 0.06, 0.2); ojos(c, 0.06, 0.3, 0.15);
    for (const s of [-1, 1]) c(0.12, 0.14, 0.08, 0x5b3a26, s * 0.26, 0.2, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c(0.1, 0.05, 0.1, 0xffcb3d, Math.cos(a) * 0.26, 0.55, Math.sin(a) * 0.26); }
    return { pantalon: 0x4a4e58 };
  },
};

/* ---------- lo que hay ahí fuera ---------- */
const ENEMIGO_MODELO = {
  carronero: o => {
    const k = en(o, [0, 0, 0]);
    k(0.62, 0.62, 0.42, 0x2a3a6a, 0, 0.92, 0); k(0.04, 0.5, 0.44, 0xe8eef4, -0.24, 0.92, 0); k(0.04, 0.5, 0.44, 0xe8eef4, 0.24, 0.92, 0);
    for (const s of [-1, 1]) k(0.2, 0.5, 0.22, 0x2a3a6a, s * 0.42, 0.95, 0.06, 0, 0, s * 0.15);
    const c = en(o, [0, 1.55, 0]);
    c(0.64, 0.5, 0.5, 0xb8c0cc, 0, 0, 0); c(0.5, 0.34, 0.04, 0x1a3a8a, 0, 0, 0.26);
    c(0.1, 0.06, 0.05, 0x9fd0ff, -0.12, 0.04, 0.29); c(0.1, 0.06, 0.05, 0x9fd0ff, 0.12, 0.04, 0.29); c(0.2, 0.04, 0.05, 0x9fd0ff, 0, -0.1, 0.29);
    c(0.72, 0.26, 0.6, 0x5a4030, 0, 0.32, 0); c(0.74, 0.1, 0.14, 0x8a6a50, 0, 0.22, 0.3); for (const s of [-1, 1]) c(0.12, 0.34, 0.3, 0x5a4030, s * 0.38, 0.02, 0);
    k(0.4, 0.3, 0.3, 0x6a5a40, 0, 1.0, -0.38);
    return { pantalon: 0x2a3a6a, escala: 1.5 };
  },
  seguridad: o => {
    const k = en(o, [0, 0, 0]);
    k(0.8, 0.78, 0.5, 0x3a4660, 0, 1.05, 0); k(0.84, 0.3, 0.54, 0x2a3448, 0, 1.3, 0);
    for (const s of [-1, 1]) { k(0.32, 0.32, 0.4, 0x2a3448, s * 0.55, 1.3, 0); k(0.24, 0.6, 0.26, 0x3a4660, s * 0.55, 0.95, 0.04); }
    const c = en(o, [0, 1.78, 0]);
    c(0.5, 0.42, 0.46, 0x2a3448, 0, 0, 0); c(0.42, 0.1, 0.04, 0xff3a40, 0, 0.02, 0.24); c(0.56, 0.1, 0.52, 0x3a4660, 0, 0.2, 0);
    // el escudo con el logo
    k(0.9, 1.3, 0.08, 0x1a2230, -0.35, 0.95, 0.45, 0, 0.3); k(0.4, 0.6, 0.02, 0x58c8ff, -0.33, 1.0, 0.5, 0, 0.3); k(0.2, 0.4, 0.03, 0x1a2230, -0.32, 1.0, 0.51, 0, 0.3);
    return { pantalon: 0x2a3448, escala: 1.5, piernaAncha: true };
  },
  auditor: o => {
    const k = en(o, [0, 0, 0]);
    k(1.0, 1.0, 0.64, 0x2a2420, 0, 1.4, 0); k(1.04, 0.3, 0.68, 0x6a5a4a, 0, 1.86, 0);
    k(0.4, 0.9, 0.04, 0xe8e4dc, 0, 1.4, 0.33); k(0.14, 0.5, 0.05, 0x8a2a2a, 0, 1.4, 0.35);
    for (const s of [-1, 1]) { k(0.42, 0.42, 0.48, 0x3a3e44, s * 0.7, 1.75, 0); k(0.3, 0.7, 0.32, 0x2a2420, s * 0.7, 1.3, 0.04); }
    k(0.6, 0.7, 0.4, 0x3a3e44, 0, 1.5, -0.45); for (const s of [-1, 1]) o.cil(0.08, 0.08, 0.4, 6, 0xff6a1a, s * 0.2, 1.9, -0.58);
    const c = en(o, [0, 2.28, 0]);
    c(0.52, 0.5, 0.46, 0xe0c4a8, 0, 0, 0); c(0.46, 0.1, 0.06, NEGRO_C, 0, 0.06, 0.24); c(0.3, 0.06, 0.05, 0x8a5a4a, 0, -0.14, 0.24);
    c(0.66, 0.3, 0.6, 0x4a3a30, 0, 0.32, 0); for (const s of [-1, 1]) c(0.14, 0.4, 0.44, 0x4a3a30, s * 0.36, 0.04, 0); c(0.16, 0.14, 0.04, 0xf9c531, 0, 0.36, 0.31);
    return { pantalon: 0x3a3e44, escala: 1.6, piernaAncha: true, alto: 1 };
  },
  lag: o => {
    // tres copias desfasadas: cian, roja y la de verdad morada
    for (const [dx, c1] of [[-0.6, 0x39d5e8], [-0.3, 0xff4b5c], [0, 0x8a2bff]]) {
      const k = en(o, [dx, 0, dx * 0.3]);
      k(0.5, 0.9, 0.4, c1, 0, 0.9, 0); k(0.6, 0.5, 0.5, c1, 0.06, 1.6, 0, 0, 0, 0.2); k(0.3, 0.3, 0.3, dx ? c1 : 0x39d5e8, -0.2, 2.0, 0.1, 0.5, 0.3);
      k(0.16, 1.0, 0.16, c1, 0.45, 1.0, 0.1, 0, 0, 0.5); k(0.16, 0.9, 0.16, c1, -0.4, 0.9, 0, 0, 0, -0.7);
      if (!dx) { k(0.1, 0.1, 0.05, 0xffffff, -0.08, 1.65, 0.26); k(0.1, 0.1, 0.05, 0xffffff, 0.16, 1.62, 0.26); }
    }
    return { pantalon: 0x8a2bff, escala: 1.5, brilla: true };
  },
};

ENEMIGO_MODELO.practicas = ENEMIGO_MODELO.carronero;   // el del tutorial: un carroñero en prácticas

/* ---------- las armas en la mano ---------- */
function modeloArma(id) {
  const o = new Obra();
  const largo = { pistola: 0.35, metralleta: 0.6, escopeta: 0.95, fusil: 1.0, franco: 1.45, trabuco: 0.75, rifleSeg: 0.95, maletin: 0, puno: 0 }[id] ?? 0.6;
  if (id === 'maletin') { o.caja(0.7, 0.5, 0.2, 0x3a2a20, 0, 0, 0); o.caja(0.2, 0.06, 0.06, 0xf9c531, 0, 0.28, 0); for (let i = 0; i < 4; i++) o.cil(0.04, 0.04, 0.7, 5, NEGRO_C, -0.15 + i * 0.1, 0, 0.45, Math.PI / 2); }
  else if (id === 'trabuco') { o.caja(0.18, 0.16, 0.5, 0xc84a3a, 0, 0, 0); o.cil(0.07, 0.07, 0.7, 6, 0x6a6a6a, 0, 0.02, 0.55, Math.PI / 2); }
  else if (largo > 0) {
    o.caja(0.1, 0.14, largo, ARMA_C, 0, 0, largo * 0.35); o.caja(0.08, 0.2, 0.1, ARMA_C, 0, -0.14, 0);
    if (id !== 'pistola') o.caja(0.08, 0.12, 0.24, id === 'rifleSeg' ? 0x2a2e36 : 0x5a4a32, 0, -0.02, -0.15);
    if (id === 'metralleta' || id === 'fusil' || id === 'rifleSeg') o.caja(0.08, 0.2, 0.1, 0x2a2e36, 0, -0.16, largo * 0.3);
    if (id === 'franco') { o.caja(0.08, 0.1, 0.4, NEGRO_C, 0, 0.12, largo * 0.25); o.caja(0.06, 0.06, 0.04, 0x6ad8ff, 0, 0.12, largo * 0.25 + 0.21); }
  }
  const m = o.hecha(); m.userData.boca = largo * 0.85 + 0.1; return m;
}

// monta un personaje: { grupo, cuerpo, piernas, mano (donde va el arma), arma, alto }
function montaPersonaje(tipo, esAnimal) {
  const o = new Obra();
  const op = (esAnimal ? ANIMAL_MODELO[tipo] : ENEMIGO_MODELO[tipo])(o);
  const grupo = new THREE.Group(), cuerpo = o.hecha(); grupo.add(cuerpo);
  const ps = piernas({ pantalon: op.pantalon }); if (op.piernaAncha) ps.forEach(p => p.scale.set(1.3, 1, 1.2));
  ps.forEach(p => grupo.add(p));
  if (op.brilla) { cuerpo.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissive = new THREE.Color(0x401070); } }); }
  const mano = new THREE.Group(); mano.position.set(0.36, op.alto ? 1.15 : 0.82, 0.22); grupo.add(mano);
  grupo.scale.setScalar(op.escala || 1.5);
  return { grupo, cuerpo, piernas: ps, mano, arma: null, escala: op.escala || 1.5 };
}
function ponArma(p, id) {
  if (p.arma) { p.mano.remove(p.arma); p.arma.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); }
  p.arma = id ? modeloArma(id) : null; if (p.arma) p.mano.add(p.arma);
}
// andar: las piernas van adelante y atrás y el cuerpo bota un poco
function animaPersonaje(p, fase, mueve) {
  const a = mueve ? Math.sin(fase) * 0.7 : 0;
  p.piernas[0].rotation.x = a; p.piernas[1].rotation.x = -a;
  p.cuerpo.position.y = mueve ? Math.abs(Math.sin(fase)) * 0.06 : 0;
}

;
// Fans of Ratkov · PIEZAS DEL MAPA (1): el registro del mapa (lo sólido, los contenedores, los fuegos, las salidas) y las piezas grandes:
// bloques de viviendas de paneles medio derrumbados, la torre de Microblizz partida y la estatua derribada del Director General.
// Cada pieza se dibuja en una OBRA (js/motor.js) y apunta sus rectángulos sólidos para chocar y para que las balas se paren.
'use strict';
const MAPA = { x0: -80, x1: 80, z0: -60, z1: 60, solidos: [], rejilla: new Map(), CEL: 4, contenedores: [], fuegos: [], salidas: [], obra: null, grupo: null };
// un rectángulo sólido: de (x0, z0) a (x1, z1), con su altura (bajo = sacos o coches: tapan menos la vista)
function solido(x0, z0, x1, z1, h = 3, tipo = 'muro') {
  const s = { x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), h, tipo };
  MAPA.solidos.push(s);
  const C = MAPA.CEL;
  for (let i = Math.floor(s.x0 / C); i <= Math.floor(s.x1 / C); i++) for (let j = Math.floor(s.z0 / C); j <= Math.floor(s.z1 / C); j++) {
    const k = i + ',' + j; if (!MAPA.rejilla.has(k)) MAPA.rejilla.set(k, []); MAPA.rejilla.get(k).push(s);
  }
  return s;
}
// un rectángulo sólido girado (se aproxima con el rectángulo que lo envuelve, un poco encogido)
function solidoGirado(x, z, w, d, giro, h, tipo) {
  const c = Math.abs(Math.cos(giro)), s = Math.abs(Math.sin(giro)), ww = (w * c + d * s) * 0.92, dd = (w * s + d * c) * 0.92;
  return solido(x - ww / 2, z - dd / 2, x + ww / 2, z + dd / 2, h, tipo);
}
// un contenedor que se puede registrar
function contenedor(tipo, x, z, extra = {}) { const c = Object.assign({ tipo, x, z, abierto: false, cosas: null, cerrado: false }, extra); MAPA.contenedores.push(c); return c; }
// un bidón con fuego: calienta a su alrededor
function bidonFuego(o, x, z) {
  o.cil(0.45, 0.45, 1.1, 8, 0x3a2c24, x, 0.55, z); o.cil(0.47, 0.47, 0.08, 8, 0x5a4434, x, 0.95, z);
  MAPA.fuegos.push({ x, z }); solido(x - 0.45, z - 0.45, x + 0.45, z + 0.45, 1.1, 'bajo');
}

/* ---------- los fuegos: llamas que se mueven, el círculo de calor en el suelo y luz en los dos más cercanos ---------- */
const RADIO_CALOR = 4.2;
const FUEGOS_V = { llamas: [], luces: [] };
function creaFuegos() {
  const e = MOTOR.escena, calor = new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.2, depthWrite: false }), borde = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.55, depthWrite: false });
  const geo = new THREE.BoxGeometry(0.42, 0.42, 0.42), mats = [0xffd27a, 0xff9a3a, 0xff6a1a].map(c => new THREE.MeshBasicMaterial({ color: c }));
  for (const f of MAPA.fuegos) {
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(RADIO_CALOR, 24), calor); suelo.rotation.x = -Math.PI / 2; suelo.position.set(f.x, 0.04, f.z); e.add(suelo);
    const aro = new THREE.Mesh(new THREE.RingGeometry(RADIO_CALOR - 0.25, RADIO_CALOR, 32), borde); aro.rotation.x = -Math.PI / 2; aro.position.set(f.x, 0.05, f.z); e.add(aro);
    for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(geo, mats[k % 3]); m.position.set(f.x + (k % 2 ? 0.12 : -0.12), 1.2 + k * 0.12, f.z + (k % 3 - 1) * 0.12); e.add(m); FUEGOS_V.llamas.push({ m, f, k }); }
  }
  for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xff8a3a, 0, 7, 2); e.add(l); FUEGOS_V.luces.push(l); }
}
function animaFuegos(t, cx, cz) {
  for (const L of FUEGOS_V.llamas) { const s = 0.6 + 0.5 * Math.abs(Math.sin(t * 9 + L.k * 1.7 + L.f.x)); L.m.scale.setScalar(s); L.m.position.y = 1.2 + ((t * 1.4 + L.k * 0.2) % 0.9); L.m.rotation.y = t * 3 + L.k; }
  const cerca = MAPA.fuegos.slice().sort((a, b) => lejos(cx, cz, a.x, a.z) - lejos(cx, cz, b.x, b.z)).slice(0, 2);
  FUEGOS_V.luces.forEach((l, i) => { const f = cerca[i]; if (!f) { l.intensity = 0; return; } l.position.set(f.x, 1.8, f.z); l.intensity = 2.6 + Math.sin(t * 13 + i) * 0.5; });
}

/* ---------- texturas de fachada ---------- */
let TX_PANEL = null, TX_CRISTAL = null, TX_LETRERO = null;
function texturasMapa() {
  const az = semilla(77);
  TX_PANEL = textura(16, 16, g => {
    g.fillStyle = '#9c968c'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#857f75'; g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16);
    for (const x of [2, 9]) { g.fillStyle = '#262c34'; g.fillRect(x, 4, 5, 7); g.fillStyle = '#3a424c'; g.fillRect(x, 4, 5, 1); g.fillStyle = '#e8eef4'; g.fillRect(x - 1, 11, 7, 1); }
    for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(40,36,30,.25)'; g.fillRect(az() * 16 | 0, az() * 16 | 0, 1, 2 + (az() * 4 | 0)); }
  });
  TX_CRISTAL = textura(16, 16, g => { g.fillStyle = '#3a4a5a'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#50667a'; for (const [x, y] of [[1, 1], [9, 1], [1, 9], [9, 9]]) g.fillRect(x, y, 6, 6); g.fillStyle = '#0d1014'; g.fillRect(9, 9, 6, 6); g.fillRect(1, 1, 3, 3); });
  TX_LETRERO = textura(64, 12, g => { g.fillStyle = '#10141a'; g.fillRect(0, 0, 64, 12); g.fillStyle = '#58c8ff'; g.font = 'bold 10px monospace'; g.fillText('MICROBLIZZ', 3, 10); g.fillStyle = '#10141a'; g.fillRect(16, 2, 6, 9); g.fillRect(45, 2, 5, 9); });
  TX_LETRERO.wrapS = TX_LETRERO.wrapT = THREE.ClampToEdgeWrapping;
}

/* ---------- bloque de viviendas de paneles ---------- */
// x0: esquina oeste; z: centro de su fondo; tramos: alturas en pisos de cada tramo de 3 de ancho (0 = derrumbado, solo escombros)
// gira = true: el bloque va de norte a sur (fachada mirando al este)
const PISO = 1.5;
function bloque(x0, z, tramos, d, color, azar) {
  const ob = new Obra(), w = tramos.length * 3, pmax = Math.max(...tramos);
  tramos.forEach((p, i) => {
    const x = x0 + i * 3 + 1.5, h = p * PISO;
    if (p <= 0) {
      for (let k = 0; k < 7; k++) { const s = 0.5 + azar() * 1.1; ob.caja(s, s * 0.5, s, azar() < 0.5 ? 0x8a847a : 0x6e6a64, x - 1.2 + azar() * 2.4, s * 0.25, z - d / 2 + azar() * d, azar() * 3); }
      ob.caja(2.8, 0.5, d * 0.85, 0x7e7a72, x, 0.25, z); ob.caja(2.7, 0.1, d * 0.8, 0xc4ccd6, x, 0.52, z);
      solido(x - 1.5, z - d / 2, x + 1.5, z + d / 2, 0.8, 'bajo');
      return;
    }
    ob.caja(3, h, d, color, x, h / 2, z);
    ob.plano(3, h, TX_PANEL, 1.5, p, x, h / 2, z + d / 2 + 0.01);
    ob.caja(3.1, 0.25, d + 0.1, NIEVE_C, x, h + 0.12, z);
    if (p < pmax) {
      for (let k = 1; k <= pmax - p; k++) if (azar() < 0.5) { const fw = 1.2 + azar(), rz = (azar() - 0.5) * 0.4, xx = x + (i % 2 ? 1 : -1) * 0.6, y = h + k * PISO; ob.caja(fw, 0.15, d * 0.6, 0x7a766e, xx, y, z, 0, 0, rz); ob.caja(fw, 0.08, d * 0.6, NIEVE_C, xx, y + 0.1, z, 0, 0, rz); }
      for (let k = 0; k < 3; k++) ob.cil(0.03, 0.03, 1.2, 3, 0x5a3a2a, x - 1 + k, h + 0.5, z + d / 2 - 0.2, 0, 0, (azar() - 0.5) * 0.8);
    }
    for (let f = 1; f < p; f += 2) if (azar() < 0.45) { const xx = x - 0.6 + (f % 3) * 0.6; ob.caja(1.1, 0.12, 0.5, 0x8a847a, xx, f * PISO + 0.1, z + d / 2 + 0.25); ob.caja(1.1, 0.06, 0.5, NIEVE_C, xx, f * PISO + 0.19, z + d / 2 + 0.25); }
    solido(x - 1.5, z - d / 2, x + 1.5, z + d / 2, h, 'edificio');
  });
  const g = ob.hecha(); MOTOR.escena.add(g);
  apuntaTapa(g, x0, x0 + w, z - d / 2, z + d / 2, pmax * PISO);
  return { x0, x1: x0 + w, z0: z - d / 2, z1: z + d / 2 };
}
// el mismo bloque, de norte a sur, con la fachada mirando al este (+x) o al oeste (-x)
function bloqueGirado(x, z0, tramos, d, color, azar, mira = 1) {
  const ob = new Obra(), pmax = Math.max(...tramos);
  tramos.forEach((p, i) => {
    const z = z0 + i * 3 + 1.5, h = p * PISO;
    if (p <= 0) { for (let k = 0; k < 6; k++) { const s = 0.5 + azar(); ob.caja(s, s * 0.5, s, 0x7a766e, x - d / 2 + azar() * d, s * 0.25, z - 1.2 + azar() * 2.4, azar() * 3); } solido(x - d / 2, z - 1.5, x + d / 2, z + 1.5, 0.8, 'bajo'); return; }
    ob.caja(d, h, 3, color, x, h / 2, z); ob.caja(d + 0.1, 0.25, 3.1, NIEVE_C, x, h + 0.12, z);
    ob.plano(3, h, TX_PANEL, 1.5, p, x + mira * (d / 2 + 0.01), h / 2, z, mira * Math.PI / 2);
    ob.plano(3, h, TX_PANEL, 1.5, p, x, h / 2, z + 1.51, 0);
    solido(x - d / 2, z - 1.5, x + d / 2, z + 1.5, h, 'edificio');
  });
  const g = ob.hecha(); MOTOR.escena.add(g);
  apuntaTapa(g, x - d / 2, x + d / 2, z0, z0 + tramos.length * 3, pmax * PISO);
}

/* ---------- la sede de Microblizz: una torre partida con el letrero sin letras ---------- */
function torreMicroblizz(x, z) {
  const ob = new Obra(), w = 10, d = 7, h = 18;
  ob.caja(w, h, d, 0x2e3a46, x, h / 2, z); ob.plano(w, h, TX_CRISTAL, 4, 9, x, h / 2, z + d / 2 + 0.01);
  ob.caja(w + 0.2, 0.3, d + 0.2, NIEVE_C, x, h + 0.15, z);
  ob.caja(7, 6, 6.4, 0x34404c, x - 3, h + 2.6, z + 0.4, 0, 0, 0.5); ob.caja(7.1, 0.25, 6.5, NIEVE_C, x - 1.6, h + 5.4, z + 0.4, 0, 0, 0.5);
  ob.plano(9, 1.7, TX_LETRERO, 1, 1, x, h - 3, z + d / 2 + 0.06);
  // soportales con columnas
  for (let i = -2; i <= 2; i++) ob.cil(0.35, 0.35, 4, 8, 0x7a7f86, x + i * 2.2, 2, z + d / 2 + 1.6);
  ob.caja(w + 1, 0.5, 2.4, 0x3a3f46, x, 4.2, z + d / 2 + 1.4); ob.caja(w + 1, 0.12, 2.4, NIEVE_C, x, 4.5, z + d / 2 + 1.4);
  const g = ob.hecha(); MOTOR.escena.add(g); apuntaTapa(g, x - w / 2, x + w / 2, z - d / 2, z + d / 2, h);
  solido(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, 'edificio');
  for (let i = -2; i <= 2; i++) solido(x + i * 2.2 - 0.35, z + d / 2 + 1.25, x + i * 2.2 + 0.35, z + d / 2 + 1.95, 4, 'muro');
  destelloFijo(0x58c8ff, 3, 12, x, h - 2, z + d / 2 + 3);
}
// una luz que no se apaga (el letrero, la salida)
function destelloFijo(color, f, alc, x, y, z) { const l = new THREE.PointLight(color, f, alc, 2); l.position.set(x, y, z); MOTOR.escena.add(l); return l; }

/* ---------- el monumento derribado al Director General ---------- */
function estatua(o, x, z) {
  const br = 0x5f7a6a, brO = 0x4a5e52, bug = 0x8a2bff, cian = 0x39d5e8;
  o.caja(4.4, 2.6, 3, 0x7a7670, x, 1.3, z - 3); o.caja(4.6, 0.2, 3.2, 0xc4ccd6, x, 2.7, z - 3);
  o.caja(1.1, 1.2, 1.4, brO, x - 0.8, 3.4, z - 3); o.caja(1.1, 0.9, 1.4, brO, x + 0.8, 3.25, z - 3);
  solido(x - 2.2, z - 4.5, x + 2.2, z - 1.5, 3, 'muro');
  // tumbada en la nieve: piernas, cuerpo, brazo con maletín; la cabeza rodó más allá
  o.caja(1.6, 1.0, 4.0, brO, x - 0.6, 0.5, z + 1.4); o.caja(1.6, 1.0, 4.0, brO, x + 1.2, 0.5, z + 1.6);
  o.caja(3.6, 1.4, 4.4, br, x + 0.4, 0.7, z + 5.4); o.caja(0.5, 0.05, 2.6, 0x8a2a2a, x + 0.4, 1.42, z + 5.6);
  o.caja(1.0, 1.0, 3.6, br, x + 2.8, 0.5, z + 5.0, 0.5); o.caja(1.8, 1.2, 0.6, 0x3a2a20, x + 4.0, 0.6, z + 3.4);
  o.caja(1.0, 1.0, 3.2, br, x - 2.0, 0.5, z + 6.4, -0.7);
  o.caja(2.0, 2.0, 2.2, br, x - 3.6, 1.0, z + 9.0, 0.6, 0.2, 0.3);
  o.caja(1.6, 0.12, 1.4, 0xdfe6ee, x - 0.2, 1.46, z + 4.4); o.caja(1.0, 0.1, 1.2, 0xdfe6ee, x - 0.6, 1.05, z + 0.6);
  solido(x - 1.4, z - 0.6, x + 2.0, z + 3.6, 1, 'bajo'); solido(x - 1.4, z + 3.2, x + 2.2, z + 7.6, 1.4, 'bajo'); solido(x - 4.6, z + 8, x - 2.6, z + 10, 2, 'bajo');
  solido(x + 3.1, z + 3.1, x + 4.9, z + 3.7, 1.2, 'bajo');
  // del cuello sale la grieta bugueada
  [[0.4, 1.6, 7.8, 0.7], [1.0, 2.2, 8.2, 0.5], [-0.2, 1.9, 8.4, 0.45], [0.6, 2.8, 8.0, 0.35], [-0.6, 1.4, 7.9, 0.4]].forEach(([dx, y, dz, s], i) => o.caja(s, s, s, i % 3 === 2 ? cian : bug, x + dx, y, z + dz, i * 0.7, i, i * 0.3));
  destelloFijo(0xa050ff, 2.2, 6, x + 0.4, 2.4, z + 8.6);
  return { x: x + 0.4, z: z + 8.4 };
}

;
// Fans of Ratkov · PIEZAS DEL MAPA (2): lo pequeño y lo mediano. Coches y un trolebús sepultados, el tanque quemado, erizos antitanque,
// sacos terreros, postes, árboles pelados, contenedores de barco, quioscos, garajes, la policlínica, el Despacho del Director y las
// salidas (metro, puente y alcantarilla). Las piezas con botín apuntan su contenedor (contenedor() en js/mapa-piezas.js).
'use strict';
const NIEVE_M = 0xdfe6ee;
// para las piezas altas: se dibujan en su propia obra y se vuelven transparentes si te tapan
function obraQueTapa(dibuja, x0, x1, z0, z1, h) { const ob = new Obra(); dibuja(ob); const g = ob.hecha(); MOTOR.escena.add(g); apuntaTapa(g, x0, x1, z0, z1, h); }
function coche(o, x, z, color, giro, conBotin = true) {
  const c = Math.cos(giro), s = Math.sin(giro), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  const pz = (w, h, d, col, dx, y, dz) => { const [px, pz2] = P(dx, dz); o.caja(w, h, d, col, px, y, pz2, giro); };
  pz(3.4, 0.8, 1.6, color, 0, 0.6, 0); pz(1.9, 0.6, 1.4, 0x1a1c20, -0.2, 1.3, 0); pz(1.9, 0.12, 1.4, NIEVE_M, -0.2, 1.66, 0); pz(1.4, 0.1, 1.6, NIEVE_M, 1.1, 1.05, 0);
  for (const [a, b] of [[-1.1, 0.8], [1.1, 0.8], [-1.1, -0.8], [1.1, -0.8]]) { const [px, pz2] = P(a, b); o.cil(0.3, 0.3, 0.2, 8, 0x111111, px, 0.3, pz2, Math.PI / 2, giro); }
  solidoGirado(x, z, 3.4, 1.6, giro, 1.1, 'bajo');
  if (conBotin) { const [bx, bz] = P(-2.1, 0); contenedor('coche', bx, bz); }
}
function trolebus(o, x, z, giro) {
  o.caja(9, 2.4, 2.4, 0x7a5a30, x, 1.4, z, giro); o.caja(9.02, 0.6, 2.42, 0x2a2420, x, 2.0, z, giro); o.caja(9.1, 0.2, 2.5, NIEVE_M, x, 2.7, z, giro);
  o.cil(0.03, 0.03, 3, 3, 0x333333, x + 2, 3.9, z, 0, giro, 0.9);
  solidoGirado(x, z, 9, 2.4, giro, 2.6, 'bajo');
}
function tanque(o, x, z, giro) {
  const ch = 0x3c4038;
  o.caja(5, 1.2, 3, ch, x, 0.9, z, giro); o.caja(5.4, 0.7, 3.6, 0x24262a, x, 0.45, z, giro);
  o.caja(2.6, 0.9, 2.2, ch, x - 0.3 * Math.cos(giro), 1.95, z + 0.3 * Math.sin(giro), giro + 0.4);
  o.cil(0.14, 0.14, 3.6, 6, ch, x + 1.6 * Math.cos(giro + 0.4), 2.0, z - 1.6 * Math.sin(giro + 0.4), 0, giro + 0.4, Math.PI / 2 - 0.25);
  o.caja(5, 0.15, 3, NIEVE_M, x, 1.58, z, giro); o.caja(2.6, 0.15, 2.2, NIEVE_M, x - 0.3 * Math.cos(giro), 2.45, z + 0.3 * Math.sin(giro), giro + 0.4);
  solidoGirado(x, z, 5.4, 3.6, giro, 2.4, 'bajo');
}
function erizo(o, x, z, giro) {
  for (const [a, b, c] of [[0, 0.7, 0.8], [0.7, 0, 0.8], [0, -0.7, -0.8]]) o.caja(0.2, 2.0, 0.2, 0x3a3632, x, 0.6, z, giro + b, a, c);
  solido(x - 0.6, z - 0.6, x + 0.6, z + 0.6, 1.2, 'bajo');
}
function sacos(o, x, z, n, giro) {
  const c = Math.cos(giro), s = Math.sin(giro);
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const dx = i * 0.85 - n * 0.42 + (j % 2) * 0.4; o.caja(0.9, 0.4, 0.5, 0x8a7a5a, x + dx * c, 0.2 + j * 0.38, z - dx * s, giro); }
  o.caja(n * 0.85, 0.1, 0.55, NIEVE_M, x, 0.82, z, giro);
  solidoGirado(x, z, n * 0.85 + 0.4, 0.6, giro, 0.9, 'bajo');
}
function poste(o, x, z, inclina) { o.cil(0.1, 0.12, 7, 5, 0x5a4a3a, x, 3.4, z, 0, 0, inclina); o.caja(1.6, 0.1, 0.1, 0x5a4a3a, x - Math.sin(inclina) * 3, 6.6, z, 0, 0, inclina); solido(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 6, 'poste'); }
function arbolPelado(o, x, z, s, azar) {
  o.cil(0.08 * s, 0.14 * s, 3 * s, 4, 0x3a3430, x, 1.5 * s, z);
  for (let i = 0; i < 4; i++) o.cil(0.03 * s, 0.05 * s, 1.4 * s, 3, 0x3a3430, x, (1.8 + i * 0.35) * s, z, azar() - 0.5, 0, (i % 2 ? 1 : -1) * (0.6 + azar() * 0.4));
  solido(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 3, 'poste');
}
function escombro(o, x, z, s, azar) { o.caja(s, s * 0.5, s, azar() < 0.5 ? 0x8a847a : 0x6e6a64, x, s * 0.25, z, azar() * 3); if (s > 0.9) solido(x - s / 2.4, z - s / 2.4, x + s / 2.4, z + s / 2.4, s * 0.5, 'bajo'); }
function maritimo(o0, x, z, color, giro, alto = 0, conBotin = false) {
  const y = alto * 2.6;
  obraQueTapa(o => {
    o.caja(6, 2.6, 2.4, color, x, y + 1.3, z, giro); o.caja(6.04, 0.12, 2.44, NIEVE_M, x, y + 2.66, z, giro);
    for (let k = -2.7; k <= 2.7; k += 0.6) o.caja(0.1, 2.4, 2.46, color - 0x101010 > 0 ? color - 0x101010 : color, x + k * Math.cos(giro), y + 1.3, z - k * Math.sin(giro), giro);
  }, x - 3.1, x + 3.1, z - 1.3, z + 1.3, y + 2.6);
  if (!alto) solidoGirado(x, z, 6, 2.4, giro, 2.6, 'edificio');
  if (conBotin) contenedor('caja', x + 1.6 * Math.sin(giro), z + 1.6 * Math.cos(giro));
}
function cajasCarton(o, x, z, azar) {
  for (let i = 0; i < 3; i++) { const s = 0.6 + azar() * 0.4; o.caja(s, s * 0.8, s, 0xa8865a, x + (i - 1) * 0.55, s * 0.4 + (i === 1 ? 0.5 : 0), z + azar() * 0.3, azar()); }
  solido(x - 0.9, z - 0.4, x + 0.9, z + 0.5, 1.2, 'bajo'); contenedor('caja', x, z + 1.0);
}
function cajaMilitar(o, x, z, giro = 0) {
  o.caja(1.4, 0.7, 0.8, 0x4a5a3a, x, 0.35, z, giro); o.caja(1.42, 0.08, 0.82, 0x3a4a2a, x, 0.72, z, giro); o.caja(0.5, 0.05, 0.4, 0xd8c040, x, 0.75, z, giro); o.caja(1.4, 0.06, 0.8, NIEVE_M, x, 0.78, z, giro);
  solidoGirado(x, z, 1.4, 0.8, giro, 0.8, 'bajo'); contenedor('militar', x, z + 0.9);
}
function archivador(o, x, z) { o.caja(0.9, 1.6, 0.7, 0x6a7078, x, 0.8, z); for (let k = 0; k < 3; k++) o.caja(0.7, 0.04, 0.02, 0xb8c0cc, x, 0.4 + k * 0.5, z + 0.36); solido(x - 0.45, z - 0.35, x + 0.45, z + 0.35, 1.6, 'bajo'); contenedor('archivador', x, z + 0.95); }
function maquinaCafe(o, x, z) { o.caja(1.0, 2.0, 0.8, 0xc84a3a, x, 1.0, z); o.caja(0.6, 0.7, 0.05, 0x1a1c22, x - 0.1, 1.3, z + 0.41); o.caja(0.2, 0.2, 0.05, 0xf9c531, x + 0.3, 1.5, z + 0.41); o.caja(1.0, 0.08, 0.8, NIEVE_M, x, 2.04, z); solido(x - 0.5, z - 0.4, x + 0.5, z + 0.4, 2, 'bajo'); contenedor('maquina', x, z + 1.0); }
function botiquinPared(o, x, z) { o.caja(0.8, 0.7, 0.2, 0xf0f0f0, x, 1.6, z); o.caja(0.14, 0.44, 0.02, 0xe0303a, x, 1.6, z + 0.11); o.caja(0.44, 0.14, 0.02, 0xe0303a, x, 1.6, z + 0.11); contenedor('medico', x, z + 0.8); }
function kiosco(o, x, z, color, azar) {
  obraQueTapa(o => { o.caja(3, 2.4, 2.6, color, x, 1.2, z); o.caja(3.4, 0.2, 3.0, 0x3a3e46, x, 2.5, z); o.caja(3.4, 0.2, 3.0, NIEVE_M, x, 2.7, z);
    o.caja(2.2, 0.9, 0.05, 0x20262e, x, 1.5, z + 1.31); o.caja(2.4, 0.1, 0.5, 0x8a8478, x, 1.0, z + 1.5); }, x - 1.7, x + 1.7, z - 1.5, z + 1.5, 2.8);
  solido(x - 1.5, z - 1.3, x + 1.5, z + 1.3, 2.6, 'edificio');
  contenedor(azar() < 0.5 ? 'caja' : 'maquina', x, z + 2.2);
}
function garaje(o, x, z, azar) {
  const abierto = azar() < 0.5;
  obraQueTapa(o => { o.caja(4, 2.6, 5, 0x8a8478, x, 1.3, z); o.caja(4.2, 0.2, 5.2, NIEVE_M, x, 2.7, z); o.caja(3.2, 2.0, 0.05, abierto ? 0x1a1c20 : 0x6a7a6a, x, 1.0, z + 2.51); }, x - 2.1, x + 2.1, z - 2.6, z + 2.6, 2.8);
  solido(x - 2, z - 2.5, x + 2, z + 2.5, 2.6, 'edificio');
  contenedor(abierto ? 'coche' : 'caja', x, z + 3.3);
}
function farola(o, x, z) { o.cil(0.08, 0.1, 4, 5, 0x2e3236, x, 2, z); o.caja(0.9, 0.12, 0.3, 0x2e3236, x + 0.35, 4, z); solido(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 4, 'poste'); }
function banco(o, x, z, giro) { o.caja(2, 0.12, 0.6, 0x5a4030, x, 0.5, z, giro); o.caja(2, 0.5, 0.1, 0x5a4030, x, 0.8, z - 0.3, giro); o.caja(2, 0.08, 0.6, NIEVE_M, x, 0.6, z, giro); solidoGirado(x, z, 2, 0.6, giro, 0.8, 'bajo'); }
function muroBajo(o, x0, z0, x1, z1, h = 2.4, color = 0x7e7a72) {
  const w = Math.abs(x1 - x0) || 0.5, d = Math.abs(z1 - z0) || 0.5;
  o.caja(w, h, d, color, (x0 + x1) / 2, h / 2, (z0 + z1) / 2); o.caja(w + 0.05, 0.12, d + 0.05, NIEVE_M, (x0 + x1) / 2, h + 0.06, (z0 + z1) / 2);
  return solido(Math.min(x0, x1) - (x0 === x1 ? 0.25 : 0), Math.min(z0, z1) - (z0 === z1 ? 0.25 : 0), Math.max(x0, x1) + (x0 === x1 ? 0.25 : 0), Math.max(z0, z1) + (z0 === z1 ? 0.25 : 0), h, 'edificio');
}
function policlinica(o, x, z) {
  const w = 14, d = 7, h = 5;
  obraQueTapa(o => { o.caja(w, h, d, 0xc8c0b0, x, h / 2, z); o.plano(w, h, TX_PANEL, 7, 3, x, h / 2, z + d / 2 + 0.01); o.caja(w + 0.2, 0.25, d + 0.2, NIEVE_M, x, h + 0.12, z);
    o.caja(1.2, 3, 0.1, 0xe0303a, x, h + 1.4, z); o.caja(3, 1.2, 0.1, 0xe0303a, x, h + 1.4, z); }, x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 2);
  solido(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, 'edificio');
  for (const dx of [-4, 0, 4]) botiquinPared(o, x + dx, z + d / 2 + 0.1);
}

/* ---------- el Despacho del Director: un patio con muros y una verja que abre la tarjeta roja ---------- */
function despacho(o, x0, z0, x1, z1) {
  const gx = (x0 + x1) / 2;
  muroBajo(o, x0, z0, x1, z0, 2.6, 0x5a5e66); muroBajo(o, x0, z0, x0, z1, 2.6, 0x5a5e66); muroBajo(o, x1, z0, x1, z1, 2.6, 0x5a5e66);
  muroBajo(o, x0, z1, gx - 1.6, z1, 2.6, 0x5a5e66); muroBajo(o, gx + 1.6, z1, x1, z1, 2.6, 0x5a5e66);
  // la verja (se quita al abrirla)
  const v = new Obra(); for (let k = -1.4; k <= 1.4; k += 0.35) v.caja(0.08, 2.4, 0.08, 0xc8202c, gx + k, 1.2, z1); v.caja(3.2, 0.12, 0.12, 0xc8202c, gx, 2.3, z1); v.caja(0.4, 0.3, 0.12, 0xf9c531, gx, 1.2, z1 + 0.08);
  const verja = v.hecha(); MOTOR.escena.add(verja);
  const sol = solido(gx - 1.6, z1 - 0.25, gx + 1.6, z1 + 0.25, 2.4, 'verja');
  const puerta = contenedor('verja', gx, z1 + 1.0, { verja, sol, cerrado: true });
  // dentro: alfombra, mesa del director, cajas fuertes y archivadores
  o.caja(x1 - x0 - 2, 0.04, z1 - z0 - 2, 0x6a1a24, gx, 0.02, (z0 + z1) / 2);
  o.caja(3, 0.9, 1.4, 0x4a2a1a, gx, 0.45, z0 + 3); solido(gx - 1.5, z0 + 2.3, gx + 1.5, z0 + 3.7, 0.9, 'bajo');
  for (const dx of [-4, 4]) { o.caja(1.2, 1.4, 1.0, 0x2a2e36, gx + dx, 0.7, z0 + 1.6); o.cil(0.2, 0.2, 0.1, 8, 0xb8c0cc, gx + dx, 0.8, z0 + 2.12, Math.PI / 2); solido(gx + dx - 0.6, z0 + 1.1, gx + dx + 0.6, z0 + 2.1, 1.4, 'bajo'); contenedor('caja_fuerte', gx + dx, z0 + 3.0, { dentro: true }); }
  archivador(o, x0 + 1.4, z1 - 3); archivador(o, x1 - 1.4, z1 - 3);
  return puerta;
}

/* ---------- las salidas ---------- */
function bocaMetro(o, x, z) {
  o.caja(4, 0.3, 3, 0x5a5652, x, 0.15, z); o.caja(3, 0.2, 2, 0x10141a, x, 0.32, z + 0.2);
  for (const s of [-1, 1]) o.caja(0.2, 2.4, 0.2, 0x8a2a2a, x + s * 1.8, 1.2, z - 1.3); o.caja(4, 0.7, 0.2, 0x8a2a2a, x, 2.5, z - 1.3); o.caja(1.2, 0.6, 0.05, 0xffffff, x, 2.5, z - 1.18);
  for (const s of [-1, 1]) o.caja(0.2, 0.9, 3, 0x6a6660, x + s * 1.9, 0.45, z);
}
function puenteRoto(o, x, z) {
  o.caja(10, 0.6, 7, 0x6a6660, x, 0.3, z); o.caja(10, 0.1, 7, NIEVE_M, x, 0.62, z);
  for (const s of [-1, 1]) { o.caja(10, 0.9, 0.3, 0x5a5652, x, 1.1, z + s * 3.4); }
  for (let i = 0; i < 4; i++) o.caja(0.6, 1.6, 0.6, 0x3a3632, x - 4 + i * 2.6, 0.8, z + 3.8);
}
function alcantarilla(o, x, z) { o.cil(0.9, 0.9, 0.12, 10, 0x2a2c30, x, 0.06, z); o.cil(0.7, 0.7, 0.14, 10, 0x4a4e54, x, 0.08, z); for (let k = -2; k <= 2; k++) o.caja(1.2, 0.02, 0.06, 0x2a2c30, x, 0.16, z + k * 0.25); }

;
// Fans of Ratkov · EL MAPA: el Distrito Microblizz, una ciudad nevada en ruinas de 160 x 120. Al norte, los bloques de viviendas, la torre
// de Microblizz con su explanada y el Despacho del Director; en el centro, la estatua derribada; al este, el control militar con el tanque;
// al oeste, el mercadillo; al sur, la carretera, los garajes, la policlínica, el parque y la playa de vías con contenedores de barco.
// Aquí se construye todo y están las preguntas de choque: ¿cabe aquí?, ¿hay algo entre estos dos puntos?
'use strict';
const SALIDAS = [
  { id: 'metro', n: 'Metro', x: 0, z: 52, r: 2.4, siempre: true },
  { id: 'puente', n: 'Puente del este', x: 76, z: 8, r: 3.2, prob: 0.6 },
  { id: 'alcantarilla', n: 'Alcantarilla', x: -64, z: -32, r: 1.8, pide: 'palanca' },
  // las dos de js/tren.js: el tren pasa una vez a una hora al azar; por la rejilla solo se cabe sin mochila
  { id: 'tren', n: 'Tren de mercancías', x: 48, z: 42, r: 3.4, siempre: true, cond: 'horario', dentro: J => juntoAlTren(J) },
  { id: 'rejilla', n: 'Rejilla del colector', x: 66, z: -46, r: 1.6, siempre: true, cond: 'sinMochila' },
];
const ENTRADAS = [{ x: -74, z: 8, a: Math.PI / 2 }, { x: 62, z: 52, a: Math.PI }, { x: -52, z: 52, a: Math.PI }, { x: 74, z: -26, a: -Math.PI / 2 }];

function construyeMapa() {
  texturasMapa();
  const az = semilla(20261014), o = new Obra(), e = MOTOR.escena;
  MAPA.solidos = []; MAPA.rejilla = new Map(); MAPA.contenedores = []; MAPA.fuegos = [];
  // ---- el suelo: nieve, carretera, explanadas pisadas ----
  const nieveTx = textura(32, 32, g => { g.fillStyle = '#cdd6e0'; g.fillRect(0, 0, 32, 32); const r = semilla(5); for (let i = 0; i < 120; i++) { g.fillStyle = ['#bcc6d2', '#dde4ec', '#b0bac6', '#a4aeb8'][i % 4]; g.fillRect(r() * 32 | 0, r() * 32 | 0, 1 + (r() * 2 | 0), 1); } });
  nieveTx.repeat.set(85, 45);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(340, 180), new THREE.MeshLambertMaterial({ map: nieveTx })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; e.add(suelo);
  const barroTx = textura(32, 16, g => { g.fillStyle = '#6a6460'; g.fillRect(0, 0, 32, 16); const r = semilla(9); for (let i = 0; i < 70; i++) { g.fillStyle = ['#57524f', '#7c7672', '#8e8a88', '#c8ccd2'][i % 4]; g.fillRect(r() * 32 | 0, r() * 16 | 0, 2, 1); } g.fillStyle = '#4a4542'; g.fillRect(0, 4, 32, 1); g.fillRect(0, 11, 32, 1); });
  const sucioTx = textura(32, 32, g => { g.fillStyle = '#9a968e'; g.fillRect(0, 0, 32, 32); const r = semilla(13); for (let i = 0; i < 110; i++) { g.fillStyle = ['#8a867e', '#b4b4b0', '#c8ced6', '#7a766e'][i % 4]; g.fillRect(r() * 32 | 0, r() * 32 | 0, 2, 1); } g.fillStyle = '#7e7a72'; g.fillRect(0, 0, 32, 1); g.fillRect(0, 0, 1, 32); });
  const suelos = new Obra();
  suelos.plano(170, 8, barroTx, 34, 1, 0, 0.02, 8, 0, true);                         // la carretera
  suelos.plano(8, 44, barroTx, 1, 9, -30, 0.021, -22, 0, true);                      // la avenida del oeste
  suelos.plano(30, 26, sucioTx, 8, 7, 0, 0.022, -38, 0, true);                       // la explanada de la torre
  suelos.plano(36, 26, sucioTx, 9, 7, 0, 0.022, -14, 0, true);                       // la plaza de la estatua
  suelos.plano(26, 18, sucioTx, 7, 5, -45, 0.022, -21, 0, true);                     // el mercadillo
  suelos.plano(28, 24, sucioTx, 7, 6, 48, 0.022, -19, 0, true);                      // el control militar
  suelos.plano(44, 30, sucioTx, 11, 8, 50, 0.022, 37, 0, true);                      // la playa de vías
  suelos.plano(8, 40, barroTx, 1, 8, 0, 0.021, 32, 0, true);                         // el camino del metro
  e.add(suelos.hecha(false));
  // vías del tren
  for (let i = 0; i < 2; i++) { const z = 30 + i * 12; o.caja(44, 0.12, 0.15, 0x5a4a3a, 50, 0.06, z - 0.7); o.caja(44, 0.12, 0.15, 0x5a4a3a, 50, 0.06, z + 0.7); for (let x = 29; x < 72; x += 1.2) o.caja(0.3, 0.06, 2, 0x4a3a2a, x, 0.03, z); }
  // bordillos y marcas
  o.caja(170, 0.3, 0.4, 0x8a8c90, 0, 0.15, 3.8); o.caja(170, 0.3, 0.4, 0x8a8c90, 0, 0.15, 12.2);
  for (let x = -80; x < 80; x += 5) o.caja(2.2, 0.03, 0.18, 0x8a8250, x, 0.03, 8);

  // ---- el borde del mapa: montañas de nieve y escombros (no se pasa) ----
  // montones de nieve bajos y redondeados, con trozos de muro y vallas caídas asomando
  const monton = (x, z) => { const s = 3 + az() * 3, r = (az() - 0.5) * 0.5; o.caja(s * 1.5, 1.0 + az() * 0.6, s * 1.2, 0xd6dee8, x, 0.5, z, r); o.caja(s * 0.9, 0.8, s * 0.7, 0xe6ecf2, x + (az() - 0.5), 1.3, z + (az() - 0.5), r);
    if (az() < 0.25) o.caja(0.4, 1.4 + az(), 2 + az() * 2, 0x7a766e, x + (az() - 0.5) * 2, 0.9, z, az() * 3); };
  for (let x = -84; x <= 84; x += 3.5) for (const z of [-62.5, 62.5]) monton(x, z + (az() - 0.5) * 2);
  for (let z = -60; z <= 60; z += 3.5) for (const x of [-82.5, 82.5]) { if (x > 0 && Math.abs(z - 8) < 6) continue; monton(x + (az() - 0.5) * 2, z); }
  solido(-90, -70, 90, -60.5, 4, 'muro'); solido(-90, 60.5, 90, 70, 4, 'muro'); solido(-90, -70, -80.5, 70, 4, 'muro'); solido(80.5, -70, 90, 70, 4, 'muro');
  for (let i = 0; i < 26; i++) arbolPelado(o, -78 + az() * 156, (az() < 0.5 ? -57 : 57) + (az() - 0.5) * 3, 1 + az() * 0.4, az);

  // ---- el norte: bloques, la torre, el despacho ----
  bloque(-76, -54, [8, 8, 7, 3, 0, 5, 8, 8, 6], 6, 0xb4ada2, az);
  torreMicroblizz(0, -53);
  bloque(36, -54, [9, 9, 9, 6, 2, 9, 9], 6, 0xa8a49c, az);
  bloque(60, -54, [4, 0, 5, 5, 3, 5], 6, 0xb0aaa0, az);
  const verja = despacho(o, 14, -46, 30, -34);
  // la explanada de la torre: sacos, una barricada de Seguridad y un fuego
  sacos(o, -8, -32, 5, 0.1); sacos(o, 8, -32, 5, -0.1); bidonFuego(o, 0, -30);
  cajaMilitar(o, -11, -42, 0.2); maquinaCafe(o, 11, -44); archivador(o, -6, -45.5);
  coche(o, -18, -40, 0x2a2a30, 0.4, true);

  // ---- el centro: la estatua y su plaza ----
  const grieta = estatua(o, -1, -20);
  contenedor('grieta', grieta.x + 1.6, grieta.z + 0.6, { brilla: true });
  for (const [x, z] of [[-13, -8], [13, -8], [-13, -22], [13, -22]]) farola(o, x, z);
  banco(o, -9, -4, 0); banco(o, 9, -4, 0); bidonFuego(o, -14, -14); bidonFuego(o, 14, -16);
  for (let i = 0; i < 26; i++) escombro(o, -16 + az() * 32, -26 + az() * 22, 0.3 + az() * 0.8, az);
  for (const [x, z] of [[-6, -4.5], [6, -5.5], [-20, -10], [20, -6]]) erizo(o, x, z, az() * 3);

  // ---- el oeste: el mercadillo y los bloques de la avenida ----
  bloqueGirado(-72, -46, [6, 6, 0, 5, 6, 6, 4], 6, 0xb8b0a6, az, 1);
  bloqueGirado(-72, -14, [5, 2, 5, 5], 6, 0xaca69c, az, 1);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) kiosco(o, -54 + i * 6, -28 + j * 9, [0x6a8a5a, 0x8a5a4a, 0x4a6a8a, 0x8a7a4a][(i + j) % 4], az);
  bidonFuego(o, -45, -21); cajasCarton(o, -38, -16, az); cajasCarton(o, -56, -14, az);
  alcantarilla(o, -64, -32); coche(o, -60, -24, 0x5a3a30, 1.4, true);
  for (const [x, z] of [[-34, -40], [-34, -30], [-34, -8]]) poste(o, x, z, (az() - 0.5) * 0.4);

  // ---- el este: el control militar ----
  tanque(o, 48, -18, -0.5);
  sacos(o, 38, -12, 6, 0); sacos(o, 58, -12, 5, 0.2); sacos(o, 38, -26, 4, 0.3); sacos(o, 60, -26, 5, -0.2);
  cajaMilitar(o, 44, -24, 0); cajaMilitar(o, 54, -22, 0.4); cajaMilitar(o, 50, -10, -0.2); bidonFuego(o, 44, -14);
  for (const [x, z] of [[34, -18], [36, -20], [62, -18], [64, -16]]) erizo(o, x, z, az() * 3);
  maritimo(o, 66, -36, 0x8a3a2a, 0.1, 0, true); maritimo(o, 66, -36, 0x2a5a7a, 0.15, 1); maritimo(o, 72, -30, 0x3a6a3a, 1.5, 0, true);
  bloqueGirado(78, -46, [3, 4, 0, 4], 5, 0xb0aaa0, az, -1);

  // ---- la carretera: coches, el trolebús y postes ----
  coche(o, -48, 9.4, 0x5a3a30, 0.2); coche(o, -40, 6.4, 0x3a3a3a, 2.6); coche(o, -18, 9.8, 0x6a6a5a, 0.05);
  coche(o, 22, 10, 0x4a5a4a, -0.35); coche(o, 34, 6.2, 0x6a2a2a, 2.9); coche(o, 58, 9.6, 0x3a4a6a, 0.3); coche(o, -64, 6.4, 0x7a7a6a, 3.0);
  trolebus(o, 6, 9.6, 0.12);
  for (let x = -70; x <= 70; x += 16) poste(o, x, 3, (az() - 0.5) * 0.5);

  // ---- el sur ----
  for (let i = 0; i < 6; i++) garaje(o, -74 + i * 5, 22, az);                        // garajes
  bidonFuego(o, -58, 30); cajasCarton(o, -66, 32, az); coche(o, -48, 34, 0x4a4a52, 1.2, true);
  policlinica(o, -24, 22);
  bidonFuego(o, -24, 30);
  for (let i = 0; i < 14; i++) arbolPelado(o, -10 + az() * 20, 20 + az() * 22, 1 + az() * 0.4, az);   // el parque
  banco(o, -6, 34, 0.2); banco(o, 6, 30, -0.3); bidonFuego(o, 5, 38);
  bocaMetro(o, 0, 53);
  // la playa de vías: contenedores de barco, cajas, un vagón
  const colores = [0x8a3a2a, 0x2a5a7a, 0x3a6a3a, 0xb07a20, 0x5a5a62, 0x6a2a5a];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = 32 + i * 8, z = 24 + j * 12 + (az() - 0.5) * 2, c = colores[(i * 2 + j) % colores.length]; maritimo(o, x, z, c, (az() - 0.5) * 0.1, 0, (i + j) % 2 === 0); if (az() < 0.4) maritimo(o, x, z, colores[(i + j + 3) % colores.length], 0.05, 1); }
  cajaMilitar(o, 70, 44, 0.3); cajasCarton(o, 40, 48, az); cajasCarton(o, 60, 50, az); bidonFuego(o, 52, 48);
  maquinaCafe(o, 30, 50);
  puenteRoto(o, 76, 8);
  // escombros sueltos por todas partes (no encima de los caminos)
  for (let i = 0; i < 70; i++) { const x = -76 + az() * 152, z = -56 + az() * 112; if (Math.abs(z - 8) < 5 || (Math.abs(x) < 20 && z > -30 && z < 0)) continue; escombro(o, x, z, 0.3 + az() * 1.0, az); }

  MAPA.grupo = o.hecha(); e.add(MAPA.grupo);
  construyeTutorial();
  construyeTren();
  construyeTerminales();
  creaFuegos();
  MAPA.verja = verja;
}

/* ---------- preguntas de choque ---------- */
function solidosCerca(x, z) { const C = MAPA.CEL; return MAPA.rejilla.get(Math.floor(x / C) + ',' + Math.floor(z / C)) || []; }
// ¿choca un círculo de radio r en (x, z) con algo sólido?
function choca(x, z, r) {
  const C = MAPA.CEL, vistos = new Set();
  for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) for (let j = Math.floor((z - r) / C); j <= Math.floor((z + r) / C); j++) {
    for (const s of MAPA.rejilla.get(i + ',' + j) || []) {
      if (vistos.has(s) || s.abierto) continue; vistos.add(s);
      const cx = Math.max(s.x0, Math.min(x, s.x1)), cz = Math.max(s.z0, Math.min(z, s.z1));
      if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return s;
    }
  }
  return null;
}
// mueve un círculo por (dx, dz) resbalando por las paredes. Devuelve si ha chocado
function mueve(e, dx, dz, r) {
  let golpe = false;
  if (!choca(e.x + dx, e.z, r)) e.x += dx; else golpe = true;
  if (!choca(e.x, e.z + dz, r)) e.z += dz; else golpe = true;
  return golpe;
}
// el primer sólido que corta el segmento de (x0, z0) a (x1, z1): { t (0 a 1), s, nx, nz } o null. bajo = false: los sacos y coches no cuentan
function corta(x0, z0, x1, z1, bajo = true) {
  const dx = x1 - x0, dz = z1 - z0, largo = Math.hypot(dx, dz) || 0.0001, pasos = Math.ceil(largo / 2) + 1, vistos = new Set();
  let mejor = null;
  for (let k = 0; k <= pasos; k++) {
    const x = x0 + dx * k / pasos, z = z0 + dz * k / pasos;
    for (const s of solidosCerca(x, z)) {
      if (vistos.has(s) || s.abierto || (!bajo && s.h < 1.3) || s.tipo === 'poste' && !bajo) continue; vistos.add(s);
      // corte del segmento con la caja (método de las placas)
      let t0 = 0, t1 = 1, nx = 0, nz = 0;
      const ejes = [[dx, x0, s.x0, s.x1, 'x'], [dz, z0, s.z0, s.z1, 'z']];
      let fuera = false;
      for (const [d, p, a, b, eje] of ejes) {
        if (Math.abs(d) < 1e-9) { if (p < a || p > b) { fuera = true; break; } continue; }
        let ta = (a - p) / d, tb = (b - p) / d, n = -1; if (ta > tb) { [ta, tb] = [tb, ta]; n = 1; }
        if (ta > t0) { t0 = ta; nx = eje === 'x' ? n : 0; nz = eje === 'z' ? n : 0; }
        t1 = Math.min(t1, tb); if (t0 > t1) { fuera = true; break; }
      }
      if (!fuera && (!mejor || t0 < mejor.t)) mejor = { t: t0, s, nx, nz };
    }
    if (mejor && mejor.t <= (k + 1) / pasos) break;
  }
  return mejor;
}
// ¿se ve el punto B desde A? (los sacos y los coches no tapan la vista)
const seVe = (x0, z0, x1, z1) => !corta(x0, z0, x1, z1, false);
// un sitio libre cerca de (x, z)
function libreCerca(x, z, r = 0.6) {
  for (let k = 0; k < 40; k++) { const a = k * 2.4, d = k * 0.35, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!choca(px, pz, r)) return { x: px, z: pz }; }
  return { x, z };
}
// las casillas (de 1 m) a las que se llega andando desde donde empiezas: se calcula al empezar cada incursión. Así ningún enemigo
// aparece ni pasea hacia un hueco cerrado (el despacho con la verja, el espacio entre dos edificios pegados…)
const ALCANCE = { set: null };
function calculaAlcance(x0, z0) {
  const ok = new Set(), cola = [[Math.round(x0), Math.round(z0)]], k = (i, j) => i + ',' + j;
  ok.add(k(cola[0][0], cola[0][1]));
  while (cola.length) {
    const [i, j] = cola.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + a, nj = j + b, kk = k(ni, nj);
      if (ok.has(kk) || Math.abs(ni) > 92 || Math.abs(nj) > 92 || choca(ni, nj, 0.45)) continue;
      ok.add(kk); cola.push([ni, nj]);
    }
  }
  ALCANCE.set = ok;
}
const alcanzable = (x, z) => !ALCANCE.set || ALCANCE.set.has(Math.round(x) + ',' + Math.round(z));
// como libreCerca, pero además en un sitio al que se puede llegar andando
function libreAlcanzable(x, z, r = 0.6) {
  for (let k = 0; k < 120; k++) { const a = k * 2.4, d = k * 0.3, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!choca(px, pz, r) && alcanzable(px, pz)) return { x: px, z: pz }; }
  return libreCerca(x, z, r);
}
// si algo se ha quedado metido en un sólido (el tren que llega y se para encima, por ejemplo), lo saca al sitio libre más cercano
function desatasca(e, r) {
  if (!choca(e.x, e.z, r * 0.8)) return false;
  const p = libreAlcanzable(e.x, e.z, r); e.x = p.x; e.z = p.z; return true;
}
// lo cerca que está el fuego más cercano
function fuegoCerca(x, z) { let d = 99; for (const f of MAPA.fuegos) d = Math.min(d, lejos(x, z, f.x, f.z)); return d; }

;
// Fans of Ratkov · DOS SALIDAS NUEVAS DEL DISTRITO. El TREN DE MERCANCÍAS llega a la playa de vías una vez por incursión, a una hora al
// azar: toca la bocina, se queda dos minutos con las puertas abiertas (súbete: es una salida) y se va. Y la REJILLA DEL COLECTOR, en la
// esquina del control militar: tan estrecha que solo se pasa sin mochila (suéltala en la ventana MOCHILA; te quedan las manos, los
// bolsillos y la riñonera). Las dos van en SALIDAS (js/mapa.js) con cond: 'horario' o 'sinMochila'.
'use strict';
const TREN = { x0: 30, x1: 66, z: 42, grupo: null, solido: null, entra: 5, sale: 5 };
// el tren: una locomotora y tres vagones sobre la vía de arriba de la playa de vías (z = 42). Empieza escondido
function construyeTren() {
  const o = new Obra(), z = TREN.z, cx = (TREN.x0 + TREN.x1) / 2;
  // la locomotora (al este) y los vagones de carga
  o.caja(9, 3.2, 3, 0x2a3a4a, TREN.x1 - 4.5, 1.9, z); o.caja(9.1, 0.15, 3.1, NIEVE_M, TREN.x1 - 4.5, 3.55, z);
  o.caja(3, 1.2, 2.6, 0x1e2a36, TREN.x1 - 1.5, 4.0, z); o.caja(1.2, 0.8, 0.1, 0xffe07a, TREN.x1 + 0.05, 2.4, z, Math.PI / 2);
  o.caja(0.5, 0.5, 0.06, 0xffd27a, TREN.x1 - 1.5, 4.2, z + 1.32);
  for (let i = 0; i < 3; i++) {
    const x = TREN.x0 + 4 + i * 9.2, col = [0x6a3a2a, 0x4a5a3a, 0x5a4a6a][i];
    o.caja(8.4, 2.8, 2.9, col, x, 1.7, z); o.caja(8.5, 0.14, 3.0, NIEVE_M, x, 3.17, z);
    o.caja(2.4, 2.2, 0.08, 0x1a1208, x, 1.6, z - 1.47);   // la puerta abierta (el hueco oscuro)
    o.caja(2.4, 2.2, 0.08, 0x1a1208, x, 1.6, z + 1.47);
  }
  for (let x = TREN.x0 + 1; x < TREN.x1; x += 2.3) for (const s of [-1, 1]) o.cil(0.42, 0.42, 0.2, 8, 0x1a1a1e, x, 0.42, z + s * 1.3, Math.PI / 2);
  TREN.grupo = o.hecha(); TREN.grupo.visible = false; MOTOR.escena.add(TREN.grupo);
  // choca solo mientras está (abierto = no choca)
  TREN.solido = solido(TREN.x0, z - 1.5, TREN.x1, z + 1.5, 3.2, 'tren'); TREN.solido.abierto = true;
  // la rejilla del colector: un hueco en el suelo con barrotes y una farola roja
  const r = SALIDAS.find(s => s.id === 'rejilla'), g = new Obra();
  g.caja(2.2, 0.06, 2.2, 0x0a0c10, r.x, 0.05, r.z); for (let i = -2; i <= 2; i++) g.caja(0.12, 0.08, 2.0, 0x5c6670, r.x + i * 0.42, 0.09, r.z);
  g.caja(0.18, 2.6, 0.18, 0x3a3f46, r.x + 1.6, 1.3, r.z - 1.2); g.caja(0.4, 0.4, 0.4, 0xd8303a, r.x + 1.6, 2.7, r.z - 1.2);
  MOTOR.escena.add(g.hecha());
}
// al empezar cada incursión: a qué hora llega el tren (entre el minuto 2:20 y el 5:20) y cuánto se queda
function preparaTren() {
  RAID.tren = { llega: entre(140, 320), dura: 120, esta: false, fase: 'espera', t: 0, aviso: false };
  if (TREN.grupo) { TREN.grupo.visible = false; TREN.solido.abierto = true; }
}
// ¿estás pegado al tren? (cualquier punto a lo largo de los vagones vale)
const juntoAlTren = J => J.x > TREN.x0 - 1 && J.x < TREN.x1 + 1 && Math.abs(J.z - TREN.z) < 3.4;
function avanzaTren(dt) {
  const T = RAID.tren; if (!T || RAID.tuto || !TREN.grupo) return;
  const g = TREN.grupo;
  if (T.fase === 'espera' && RAID.t >= T.llega) { T.fase = 'entra'; T.t = 0; g.visible = true; play('bocina'); avisa(tr('Bocina en la playa de vías: llega un tren de mercancías. Se va en dos minutos.'), 'info'); oyeRuido(48, TREN.z, 40); }
  if (T.fase === 'entra') { T.t += dt; const f = Math.min(1, T.t / TREN.entra); g.position.x = (1 - f) * (1 - f) * 70; if (f >= 1) { T.fase = 'para'; T.t = 0; T.esta = true; TREN.solido.abierto = false; if (JUG && JUG.vivo) desatasca(JUG, JUG.radio); } }
  if (T.fase === 'para') {
    T.t += dt;
    if (!T.aviso && T.t > T.dura - 20) { T.aviso = true; play('bocina'); avisa(tr('¡El tren se va en 20 segundos!'), 'malo'); }
    if (T.t >= T.dura) { T.fase = 'sale'; T.t = 0; T.esta = false; TREN.solido.abierto = true; avisa(tr('El tren se ha ido. Hasta otro día.'), 'info'); }
  }
  if (T.fase === 'sale') { T.t += dt; const f = Math.min(1, T.t / TREN.sale); g.position.x = -f * f * 80; if (f >= 1) { T.fase = 'fuera'; g.visible = false; } }
}

/* ---------- soltar la mochila (para la rejilla) ---------- */
// la mochila cae al suelo con todo lo de dentro: queda un montón que se puede registrar (y volver a ponérsela desde ahí)
function sueltaMochila() {
  const m = RAID.eq.mochila; if (!m) return;
  contenedor('cadaver', JUG.x + entre(-0.5, 0.5), JUG.z + entre(-0.5, 0.5), { nombre: 'Tu mochila', cosas: [sinSitio(m), ...RAID.mochila.filter(Boolean).map(sinSitio)], abierto: true });
  RAID.eq.mochila = null; RAID.mochila = []; play('select'); avisa(tr('Has soltado la mochila. Ahora solo llevas lo que cabe en las manos.'), 'info');
}

;
// Fans of Ratkov · CONTROLES: teclado y ratón (WASD para andar, el ratón apunta y dispara), dos palancas en el móvil (la izquierda anda,
// la derecha apunta y, si la llevas al borde, dispara) y mando de consola. Todo acaba en ENT, que lee el juego en cada fotograma.
// Las pulsaciones sueltas (recargar, esquivar…) se apuntan en PULSO y el juego las gasta con pulsado('nombre').
'use strict';
const ENT = { mx: 0, mz: 0, ax: 0, az: 1, apunta: false, dispara: false, accion: false, raton: null, tactil: false, mando: false };
const PULSO = new Set();
const pulsado = n => { if (PULSO.has(n)) { PULSO.delete(n); return true; } return false; };
const TECLAS = new Set();
// las teclas de cada acción (se pueden cambiar en Opciones > TECLAS; se guardan en AJUSTES.teclas). «pulso» = lo que se apunta en PULSO
// al pulsarla; sin pulso, la acción se mira mientras la mantienes (andar, correr, registrar)
const ACCIONES_TECLA = [
  { id: 'arriba', n: 'ANDAR HACIA ARRIBA', def: ['KeyW', 'ArrowUp'] }, { id: 'abajo', n: 'ANDAR HACIA ABAJO', def: ['KeyS', 'ArrowDown'] },
  { id: 'izq', n: 'ANDAR A LA IZQUIERDA', def: ['KeyA', 'ArrowLeft'] }, { id: 'der', n: 'ANDAR A LA DERECHA', def: ['KeyD', 'ArrowRight'] },
  { id: 'correr', n: 'CORRER (mantener)', def: ['ShiftLeft', 'ShiftRight'] }, { id: 'agacha', n: 'AGACHARSE', def: ['KeyC'], pulso: 'agacha' },
  { id: 'despide', n: 'GOLPE / DESPEDIR POR LA ESPALDA', def: ['KeyF'], pulso: 'despide' },
  { id: 'accion', n: 'REGISTRAR / FROTAR MANOS', def: ['KeyE'], pulso: 'frota' }, { id: 'esquiva', n: 'ESQUIVAR', def: ['Space'], pulso: 'esquiva' },
  { id: 'recarga', n: 'RECARGAR', def: ['KeyR'], pulso: 'recarga' }, { id: 'granada', n: 'ZANAHORIA BOMBA', def: ['KeyG'], pulso: 'granada' },
  { id: 'cambia', n: 'CAMBIAR DE ARMA', def: ['KeyQ'], pulso: 'cambia' }, { id: 'b1', n: 'BOLSILLO 1', def: ['Digit1'], pulso: 'b1' },
  { id: 'b2', n: 'BOLSILLO 2', def: ['Digit2'], pulso: 'b2' }, { id: 'b3', n: 'BOLSILLO 3', def: ['Digit3'], pulso: 'b3' },
  { id: 'mochila', n: 'MOCHILA', def: ['Tab', 'KeyI'], pulso: 'mochila' }, { id: 'mapa', n: 'MAPA', def: ['KeyM'], pulso: 'mapa' },
  { id: 'pausa', n: 'PAUSA', def: ['KeyP'], pulso: 'pausa' },
];
const teclasDe = id => (AJUSTES.teclas && AJUSTES.teclas[id]) || (ACCIONES_TECLA.find(a => a.id === id) || { def: [] }).def;
const mantiene = id => teclasDe(id).some(c => TECLAS.has(c));
// qué pulsos da cada tecla (se rehace al cambiarlas). Esc siempre pausa
let TECLA_PULSO = {};
function rehaceTeclas() { TECLA_PULSO = { Escape: ['pausa'] }; for (const a of ACCIONES_TECLA) if (a.pulso) for (const c of teclasDe(a.id)) (TECLA_PULSO[c] = TECLA_PULSO[c] || []).push(a.pulso); }
rehaceTeclas();
// el nombre que se enseña de una tecla
function nombreTecla(c) {
  if (!c) return '—';
  const fijos = { Space: tr('ESPACIO'), ShiftLeft: tr('MAYÚS'), ShiftRight: tr('MAYÚS DCHA.'), ControlLeft: 'CTRL', ControlRight: tr('CTRL DCHA.'), AltLeft: 'ALT', AltRight: 'ALT GR', Tab: 'TAB', Escape: 'ESC', Enter: 'INTRO', Backspace: tr('BORRAR'), CapsLock: tr('BLOQ MAYÚS'),
    ArrowUp: tr('FLECHA ARRIBA'), ArrowDown: tr('FLECHA ABAJO'), ArrowLeft: tr('FLECHA IZQ.'), ArrowRight: tr('FLECHA DCHA.'), Backquote: 'º', Minus: "'", Equal: '¡', BracketLeft: '`', BracketRight: '+', Semicolon: 'Ñ', Quote: '´', Backslash: 'Ç', Comma: ',', Period: '.', Slash: '-', IntlBackslash: '<' };
  if (fijos[c]) return fijos[c];
  if (/^Key[A-Z]$/.test(c)) return c.slice(3); if (/^Digit\d$/.test(c)) return c.slice(5); if (/^Numpad/.test(c)) return 'NUM ' + c.slice(6).toUpperCase();
  return c.toUpperCase();
}

// instalado como app en el móvil: al primer toque, pantalla completa (sin la barra de la hora arriba). Si el móvil la quita, al siguiente toque vuelve
const COMO_APP = () => (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true || window.self !== window.top;
function pantallaCompleta() {
  const d = document.documentElement, pide = d.requestFullscreen || d.webkitRequestFullscreen;
  if (!pide || document.fullscreenElement || document.webkitFullscreenElement || !COMO_APP() || !ENT.tactil) return;
  try { const r = pide.call(d, { navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* el móvil no deja: se juega igual */ }
}
function preparaControles() {
  window.addEventListener('pointerup', pantallaCompleta, true);
  // táctil = móvil o tableta. Un portátil con pantalla táctil, si tiene ratón o panel, se juega como ordenador
  ENT.tactil = matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && !matchMedia('(any-pointer: fine)').matches);
  document.body.classList.toggle('tactil', ENT.tactil);
  window.addEventListener('keydown', e => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (CAPTURA_TECLA) return;   // cambiando una tecla en Opciones
    if (!TECLAS.has(e.code) && TECLA_PULSO[e.code]) for (const p of TECLA_PULSO[e.code]) PULSO.add(p);
    TECLAS.add(e.code);
    if (RAID.activa && (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow') || TECLA_PULSO[e.code] || e.code.startsWith('Shift'))) e.preventDefault();
  });
  window.addEventListener('keyup', e => TECLAS.delete(e.code));
  window.addEventListener('blur', () => { TECLAS.clear(); ENT.dispara = false; });
  // el ratón: apunta a donde esté y dispara con el botón izquierdo (solo sobre el juego, no sobre ventanas)
  const cv = el('cv');
  cv.addEventListener('mousemove', e => { ENT.raton = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('mousedown', e => { if (e.button === 0) ENT.dispara = true; if (e.button === 2) PULSO.add('granada'); ENT.raton = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('mouseup', e => { if (e.button === 0) ENT.dispara = false; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  // botones de la pantalla
  const boton = (id, n, mantener) => {
    const b = el(id); if (!b) return;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (mantener) ENT[n] = true; else PULSO.add(n); });
    if (mantener) for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { ENT[n] = false; });
  };
  boton('b-recarga', 'recarga'); boton('b-agacha', 'agacha'); boton('b-esquiva', 'esquiva'); boton('b-granada', 'granada'); boton('b-cambia', 'cambia');
  boton('b-mochila', 'mochila'); boton('b-mapa', 'mapa'); boton('b-pausa', 'pausa');
  el('b-accion').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); PULSO.add(JUG && JUG.blancoDespide ? 'despide' : 'registrar'); });
  // el botón grande de disparar (de pie, con apuntado automático): se mantiene
  const f = el('b-fuego');
  // si no hay a quién disparar y estás junto a algo, el mismo botón registra (un toque basta)
  f.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (f.dataset.modo === 'despide') { PULSO.add('despide'); return; } if (f.dataset.modo === 'accion') { PULSO.add('registrar'); return; } ENT.fuego = true; f.setPointerCapture(e.pointerId); });
  for (const ev of ['pointerup', 'pointercancel']) f.addEventListener(ev, () => { ENT.fuego = false; });
  // ¿de pie o tumbado? Se mira al empezar y cada vez que se gira el móvil
  const mira = () => ponOrientacion(); matchMedia('(orientation: portrait)').addEventListener('change', mira); window.addEventListener('resize', mira); mira();
  // la palanca izquierda: si llevas el dedo bastante más allá del aro, corres
  palanca('p-izq', (x, y, m, bruto) => { ENT.mx = x; ENT.mz = y; ENT.correTactil = bruto > CORRE_PALANCA; }, () => { ENT.mx = 0; ENT.mz = 0; ENT.correTactil = false; });
  palanca('p-der', (x, y, m) => { if (m > 0.2) { ENT.ax = x / m; ENT.az = y / m; ENT.apunta = true; } ENT.dispara = m > 0.62; }, () => { ENT.dispara = false; ENT.apunta = false; });
}
// una palanca táctil: aparece donde pones el dedo dentro de su zona y devuelve el vector (-1 a 1)
// El centro nunca queda pegado a un borde: siempre hay sitio para empujar hasta correr (abajo, además, Android se queda los toques de sus gestos)
const CORRE_PALANCA = 1.3;   // más allá de este tanto del aro, se corre
function palanca(id, mueve, suelta) {
  const zona = el(id), bola = zona.querySelector('i'); let dedo = null, cx = 0, cy = 0;
  const R = 56, lado = Math.round(R * CORRE_PALANCA) + 26, abajo = Math.round(R * CORRE_PALANCA) + 64;
  zona.addEventListener('pointerdown', e => { e.preventDefault(); dedo = e.pointerId; zona.setPointerCapture(dedo); const b = zona.getBoundingClientRect();
    cx = Math.max(lado, Math.min(innerWidth - lado, e.clientX)); cy = Math.max(lado, Math.min(innerHeight - abajo, e.clientY)); zona.classList.add('activa'); bola.style.left = (cx - b.left) + 'px'; bola.style.top = (cy - b.top) + 'px'; zona.style.setProperty('--cx', (cx - b.left) + 'px'); zona.style.setProperty('--cy', (cy - b.top) + 'px'); mover(e); });
  const mover = e => { if (e.pointerId !== dedo) return; let dx = (e.clientX - cx) / R, dy = (e.clientY - cy) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } zona.classList.toggle('corre', m > CORRE_PALANCA); const b = zona.getBoundingClientRect(); bola.style.left = (cx - b.left + dx * R) + 'px'; bola.style.top = (cy - b.top + dy * R) + 'px'; mueve(dx, dy, Math.min(1, m), m); };
  zona.addEventListener('pointermove', mover);
  const fin = e => { if (e.pointerId !== dedo) return; dedo = null; zona.classList.remove('activa', 'corre'); bola.style.left = bola.style.top = ''; zona.style.removeProperty('--cx'); zona.style.removeProperty('--cy'); suelta(); };
  zona.addEventListener('pointerup', fin); zona.addEventListener('pointercancel', fin);
}
// cada fotograma: teclado y mando se juntan en ENT
let MANDO_ANTES = [], CAPTURA_TECLA = null;
function leeControles(jx, jz) {
  // teclado
  if (!ENT.tactil || TECLAS.size || ENT.teclado) {
    let x = 0, z = 0;
    if (mantiene('izq')) x -= 1; if (mantiene('der')) x += 1;
    if (mantiene('arriba')) z -= 1; if (mantiene('abajo')) z += 1;
    const m = Math.hypot(x, z) || 1;
    if (x || z) { ENT.mx = x / m; ENT.mz = z / m; ENT.teclado = true; }
    else if (ENT.teclado || !ENT.tactil) { ENT.mx = 0; ENT.mz = 0; ENT.teclado = false; } // al soltar las teclas, quieto
    ENT.accion = mantiene('accion') || !!ENT.accionB;
    ENT.corre = mantiene('correr');
  } else { ENT.accion = !!ENT.accionB; ENT.corre = !!ENT.correTactil; }
  // el ratón apunta desde el jugador
  if (ENT.raton && !ENT.tactil) { const p = pantallaASuelo(ENT.raton.x, ENT.raton.y), dx = p.x - jx, dz = p.z - jz, m = Math.hypot(dx, dz) || 1; ENT.ax = dx / m; ENT.az = dz / m; ENT.apunta = true; ENT.distRaton = m; }
  // mando
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const g = pads && Array.from(pads).find(p => p && p.connected);
  if (g) {
    const dz0 = v => (Math.abs(v) < 0.18 ? 0 : v);
    const lx = dz0(g.axes[0]), ly = dz0(g.axes[1]), rx = dz0(g.axes[2] || 0), ry = dz0(g.axes[3] || 0);
    if (lx || ly) { ENT.mx = lx; ENT.mz = ly; ENT.mando = true; }
    if (rx || ry) { const m = Math.hypot(rx, ry); ENT.ax = rx / m; ENT.az = ry / m; ENT.apunta = true; ENT.mando = true; }
    const b = i => !!(g.buttons[i] && g.buttons[i].pressed);
    const nuevo = i => b(i) && !MANDO_ANTES[i];
    if (ENT.mando) ENT.dispara = b(7) || b(5);
    if (nuevo(0)) PULSO.add('esquiva'); if (nuevo(2)) PULSO.add('recarga'); if (nuevo(3)) PULSO.add('cambia'); if (nuevo(4)) PULSO.add('granada'); if (nuevo(1)) PULSO.add('frota');
    if (nuevo(8)) PULSO.add('mochila'); if (nuevo(9)) PULSO.add('pausa'); if (nuevo(14)) PULSO.add('b1'); if (nuevo(15)) PULSO.add('b2'); if (nuevo(13)) PULSO.add('b3');
    if (ENT.mando) { ENT.accion = ENT.accion || b(1); ENT.corre = ENT.corre || b(10); }
    if (nuevo(11)) PULSO.add('agacha'); if (nuevo(12)) PULSO.add('despide');
    MANDO_ANTES = g.buttons.map(x => x.pressed);
  }
}

/* ---------- de pie o tumbado ---------- */
// En el móvil hay dos maneras de jugar (Opciones, «Apuntado automático»): sí = una palanca y un botón de disparar que apunta solo al
// enemigo más cercano (lo normal); no = dos palancas. De pie y tumbado se colocan distinto. El cuerpo de la página lleva las clases para el CSS.
const ORIENTA = { vertical: false };
const modoAuto = () => ENT.tactil && AJUSTES.autoApunta !== false;
function ponOrientacion() {
  const v = window.innerHeight > window.innerWidth;
  if (v !== ORIENTA.vertical && typeof RAID !== 'undefined' && RAID.activa) avisa(tr(v ? 'Móvil de pie: controles en vertical.' : 'Móvil tumbado: controles en horizontal.'), 'info');
  ORIENTA.vertical = v;
  const b = document.body.classList; b.toggle('vertical', v); b.toggle('horizontal', !v);
  b.toggle('modo-auto', AJUSTES.autoApunta !== false); b.toggle('modo-palancas', AJUSTES.autoApunta === false);
  ENT.dispara = false; ENT.fuego = false; ENT.mx = 0; ENT.mz = 0;
}
// el apuntado automático: el enemigo vivo más cercano que se vea y esté a tiro; si no hay, hacia donde andas
function apuntaSolo(J, st) {
  let mejor = null, dMin = st ? st.alc * 1.05 : 18;
  for (const e of ENEMIGOS) { if (!e.vivo) continue; const d = lejos(J.x, J.z, e.x, e.z); if (d < dMin && seVe(J.x, J.z, e.x, e.z)) { dMin = d; mejor = e; } }
  const b = el('h-blanco'); ENT.blanco = mejor;
  if (mejor) {
    const dx = mejor.x - J.x, dz = mejor.z - J.z, m = Math.hypot(dx, dz) || 1; ENT.ax = dx / m; ENT.az = dz / m; ENT.apunta = true;
    const p = sueloAPantalla(mejor.x, 1.2, mejor.z); b.hidden = false; b.style.left = p.x + 'px'; b.style.top = p.y + 'px';
  } else { ENT.apunta = !!ENT.fuego; if (Math.hypot(ENT.mx, ENT.mz) > 0.2) { ENT.ax = Math.sin(J.a); ENT.az = Math.cos(J.a); } b.hidden = true; }
  ENT.dispara = !!ENT.fuego;
  return mejor;
}

;
// Fans of Ratkov · LO DEL MÓVIL: si sales del juego en plena incursión (una llamada, un mensaje, bloquear el móvil), se pone en PAUSA solo;
// mientras dura una incursión la pantalla no se apaga; y vibra un poco al recibir un disparo, al despedir a alguien y en la cerradura
// (se apaga en Opciones > VIBRACIÓN).
'use strict';
// vibrar: solo en el móvil y si no está apagado en Opciones
function vibra(patron) {
  if (AJUSTES.vibra === false || !ENT.tactil || !navigator.vibrate) return;
  try { navigator.vibrate(patron); } catch (e) { /* el móvil no deja */ }
}

// la pausa al salir: el juego no sigue mientras no miras
document.addEventListener('visibilitychange', () => {
  if (document.hidden && typeof RAID !== 'undefined' && RAID.activa && !RAID.pausa && JUG && JUG.vivo) { ENT.dispara = false; ENT.fuego = false; ENT.mx = 0; ENT.mz = 0; abrePausa(); }
  if (!document.hidden) mantenEncendida();
});

// la pantalla encendida durante la incursión (el móvil suelta el permiso al salir del juego: al volver se pide otra vez)
let CANDADO_PANTALLA = null;
function mantenEncendida() {
  const quiere = typeof RAID !== 'undefined' && RAID.activa && !document.hidden;
  if (quiere && !CANDADO_PANTALLA && navigator.wakeLock) {
    CANDADO_PANTALLA = 'pidiendo';
    navigator.wakeLock.request('screen').then(c => { CANDADO_PANTALLA = c; c.addEventListener('release', () => { CANDADO_PANTALLA = null; }); }).catch(() => { CANDADO_PANTALLA = null; });
  } else if (!quiere && CANDADO_PANTALLA && CANDADO_PANTALLA !== 'pidiendo') { CANDADO_PANTALLA.release().catch(() => {}); CANDADO_PANTALLA = null; }
}
setInterval(mantenEncendida, 2000);   // cada poco se mira si hay incursión (empieza y acaba en sitios distintos)

;
// Fans of Ratkov · BALAS, GRANADAS Y EFECTOS: cada bala es un trazo que avanza, se para en lo sólido (o rebota, con la anomalía de la
// física rota) y daña a quien toca. Las zanahorias bomba botan y explotan. Los efectos son cubitos que saltan (chispas, nieve,
// trocitos bugueados) y se apagan solos. Los disparos hacen ruido: los enemigos que lo oyen vienen a mirar (oyeRuido en js/enemigos.js).
'use strict';
const BALAS = [], GRANADAS = [], PARTICULAS = [];
let POOL_BALAS = [], POOL_PART = [];
function preparaBalas() {
  const geo = new THREE.BoxGeometry(0.09, 0.09, 0.7), geoP = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  for (let i = 0; i < 180; i++) { const m = new THREE.Mesh(geo, matBasico(0xffd27a)); m.visible = false; MOTOR.escena.add(m); POOL_BALAS.push(m); }
  for (let i = 0; i < 260; i++) { const m = new THREE.Mesh(geoP, matBasico(0xffffff)); m.visible = false; MOTOR.escena.add(m); POOL_PART.push(m); }
}
function limpiaBalas() {
  for (const b of BALAS) b.m.visible = false; BALAS.length = 0;
  for (const g of GRANADAS) MOTOR.escena.remove(g.m); GRANADAS.length = 0;
  for (const p of PARTICULAS) p.m.visible = false; PARTICULAS.length = 0;
}
// dispara una bala. o: { x, z, a (ángulo), dano, vel, alc, quien ('j' o 'e'), dueno, anom, gorda }
function bala(o) {
  const m = POOL_BALAS.find(p => !p.visible); if (!m) return;
  const b = Object.assign({ y: 1.25, rebotes: o.anom === 'rebote' ? 2 : 0, r: o.anom === 'hitbox' ? 0.45 : 0.12, tocados: new Set() }, o);
  b.vx = Math.sin(o.a) * o.vel; b.vz = Math.cos(o.a) * o.vel; b.vida = o.alc; b.m = m;
  m.material = matBasico(o.quien === 'j' ? (o.anom ? 0xd08aff : 0xffd27a) : 0xffe8e8);
  m.scale.setScalar(o.anom === 'hitbox' ? 3 : 1);
  m.position.set(b.x, b.y, b.z); m.rotation.y = o.a; m.visible = true;
  BALAS.push(b);
}
function avanzaBalas(dt) {
  for (let i = BALAS.length - 1; i >= 0; i--) {
    const b = BALAS[i];
    let paso = Math.hypot(b.vx, b.vz) * dt, x1 = b.x + b.vx * dt, z1 = b.z + b.vz * dt, fin = false;
    if (paso > b.vida) { const k = b.vida / paso; x1 = b.x + b.vx * dt * k; z1 = b.z + b.vz * dt * k; paso = b.vida; fin = true; }
    // ¿toca a alguien por el camino?
    const blancos = b.quien === 'j' ? ENEMIGOS.filter(e => e.vivo) : (JUG && JUG.vivo ? [JUG] : []);
    let tocado = null, tMin = 2;
    for (const e of blancos) {
      if (b.tocados.has(e)) continue;
      const t = tocaSegmento(b.x, b.z, x1, z1, e.x, e.z, e.radio + b.r); if (t != null && t < tMin) { tMin = t; tocado = e; }
    }
    const pared = corta(b.x, b.z, x1, z1, true);
    if (pared && pared.t < tMin) {
      const px = b.x + (x1 - b.x) * pared.t, pz = b.z + (z1 - b.z) * pared.t;
      if (b.rebotes > 0) {
        b.rebotes--; if (pared.nx) b.vx = -b.vx; if (pared.nz) b.vz = -b.vz; if (!pared.nx && !pared.nz) { b.vx = -b.vx; b.vz = -b.vz; }
        b.x = px + Math.sign(b.vx) * 0.05; b.z = pz + Math.sign(b.vz) * 0.05; b.vida -= paso * pared.t; b.m.rotation.y = Math.atan2(b.vx, b.vz);
        chispas(px, b.y, pz, 0xd08aff, 4); play('metal'); continue;
      }
      chispas(px, b.y, pz, pared.s.tipo === 'edificio' || pared.s.tipo === 'muro' ? 0xc8c0b0 : 0xffd27a, 4); play('impacto');
      quitaBala(i); continue;
    }
    if (tocado) {
      const px = b.x + (x1 - b.x) * tMin, pz = b.z + (z1 - b.z) * tMin;
      if (b.quien === 'j') golpeaEnemigo(tocado, b.dano, b); else golpeaJugador(b.dano, b);
      b.tocados.add(tocado);
      if (b.anom !== 'desync') { quitaBala(i); continue; }
      b.x = px; b.z = pz; b.vida -= paso * tMin; continue;
    }
    b.x = x1; b.z = z1; b.vida -= paso; b.m.position.set(b.x, b.y, b.z);
    if (fin || b.vida <= 0) quitaBala(i);
  }
}
function quitaBala(i) { BALAS[i].m.visible = false; BALAS.splice(i, 1); }
// ¿el segmento (a → b) pasa a menos de r del punto (cx, cz)? Devuelve dónde (0 a 1) o null
function tocaSegmento(ax, az, bx, bz, cx, cz, r) {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1e-9;
  let t = ((cx - ax) * dx + (cz - az) * dz) / L; t = Math.max(0, Math.min(1, t));
  const px = ax + dx * t, pz = az + dz * t;
  return (px - cx) ** 2 + (pz - cz) ** 2 <= r * r ? t : null;
}

/* ---------- zanahorias bomba ---------- */
function lanzaGranada(x, z, a, fuerza, quien) {
  const o = new Obra(); o.cono(0.16, 0.6, 6, 0xff7a1a, 0, 0, 0, Math.PI / 2); o.caja(0.06, 0.24, 0.06, 0x52b846, 0, 0.08, -0.34);
  const m = o.hecha(); MOTOR.escena.add(m);
  GRANADAS.push({ x, z, y: 1.2, vx: Math.sin(a) * fuerza, vz: Math.cos(a) * fuerza, vy: 4, t: 2.0, m, quien });
  play('lanza');
}
function avanzaGranadas(dt) {
  for (let i = GRANADAS.length - 1; i >= 0; i--) {
    const g = GRANADAS[i];
    g.vy -= 14 * dt; g.y += g.vy * dt; if (g.y < 0.2) { g.y = 0.2; g.vy = Math.abs(g.vy) * 0.35; g.vx *= 0.6; g.vz *= 0.6; }
    const nx = g.x + g.vx * dt, nz = g.z + g.vz * dt;
    if (choca(nx, g.z, 0.2)) g.vx = -g.vx * 0.5; else g.x = nx;
    if (choca(g.x, nz, 0.2)) g.vz = -g.vz * 0.5; else g.z = nz;
    g.m.position.set(g.x, g.y, g.z); g.m.rotation.y += dt * 8; g.m.rotation.x += dt * 5;
    g.t -= dt; if (g.t <= 0) { explosion(g.x, g.z, 4.6, 95, g.quien); MOTOR.escena.remove(g.m); g.m.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); GRANADAS.splice(i, 1); }
  }
}
function explosion(x, z, radio, dano, quien) {
  play('explota'); destello(x, 1.5, z, 0xffa040, 6, 0.5, 12); temblor(0.5);
  for (let k = 0; k < 26; k++) particula(x, 0.6, z, k % 3 ? 0xff9a3a : 0x5a5a60, entre(-6, 6), entre(4, 10), entre(-6, 6), entre(0.4, 0.9));
  for (let k = 0; k < 14; k++) particula(x, 0.3, z, 0xe8eef4, entre(-5, 5), entre(2, 6), entre(-5, 5), 0.8);
  const efecto = (e, d) => { const f = Math.max(0, 1 - d / radio); return f > 0 && seVe(x, z, e.x, e.z) ? dano * (0.35 + 0.65 * f) : 0; };
  for (const e of ENEMIGOS) if (e.vivo) { const d = lejos(x, z, e.x, e.z); if (d < radio) golpeaEnemigo(e, efecto(e, d), { quien, x, z, explosion: true }); }
  if (JUG && JUG.vivo) { const d = lejos(x, z, JUG.x, JUG.z); if (d < radio) golpeaJugador(efecto(JUG, d), { x, z, explosion: true }); }
  oyeRuido(x, z, 34);
}

/* ---------- cubitos que saltan ---------- */
function particula(x, y, z, color, vx, vy, vz, vida = 0.5, gravedad = 18) {
  const m = POOL_PART.find(p => !p.visible); if (!m) return;
  m.material = matBasico(color); m.position.set(x, y, z); m.visible = true; m.scale.setScalar(1);
  PARTICULAS.push({ m, vx, vy, vz, vida, max: vida, g: gravedad });
}
function chispas(x, y, z, color, n) { for (let k = 0; k < n; k++) particula(x, y, z, color, entre(-3, 3), entre(1, 5), entre(-3, 3), entre(0.15, 0.35)); }
function avanzaParticulas(dt) {
  for (let i = PARTICULAS.length - 1; i >= 0; i--) {
    const p = PARTICULAS[i]; p.vida -= dt;
    if (p.vida <= 0) { p.m.visible = false; PARTICULAS.splice(i, 1); continue; }
    p.vy -= p.g * dt; p.m.position.x += p.vx * dt; p.m.position.y = Math.max(0.05, p.m.position.y + p.vy * dt); p.m.position.z += p.vz * dt;
    p.m.scale.setScalar(Math.max(0.2, p.vida / p.max));
  }
}
// la pantalla tiembla un poco (explosiones, golpes fuertes)
let TEMBLOR = 0;
function temblor(f) { TEMBLOR = Math.max(TEMBLOR, f); }

;
// Fans of Ratkov · LO QUE HAY AHÍ FUERA: becarios carroñeros (van por libre y huyen si les va mal), Seguridad Microblizz (en grupo, con
// escudo por delante), El Auditor (el jefe: su maletín es una ametralladora, y pide refuerzos a media vida) y El Lag (la anomalía de la
// grieta: va a saltos y, si te toca, te desincroniza). Ven con un cono de vista (SlyFox se esconde mejor), oyen los disparos y, cuando
// caen, dejan su cuerpo con lo que llevaban (un contenedor más).
'use strict';
const ENEMIGOS = [];
const TIPOS_ENEMIGO = {
  carronero: { n: 'Becario carroñero', vida: 75, vel: 3.3, radio: 0.5, vista: 17, dist: [5, 9], arma: 'trabuco', dano: 7, perd: 4, disp: 0.22, balaVel: 30, alc: 13, cad: 1.35, rafaga: 1, cadRafaga: 0, reaccion: 0.7 },
  seguridad: { n: 'Seguridad Microblizz', vida: 135, vel: 2.9, radio: 0.6, vista: 21, dist: [9, 15], arma: 'rifleSeg', dano: 9, perd: 1, disp: 0.07, balaVel: 42, alc: 23, cad: 1.5, rafaga: 3, cadRafaga: 0.13, reaccion: 0.5, escudo: true },
  auditor: { n: 'El Auditor', vida: 1150, vel: 2.3, radio: 0.85, vista: 24, dist: [8, 14], arma: 'maletin', dano: 6, perd: 1, disp: 0.15, balaVel: 40, alc: 22, cad: 1.6, rafaga: 34, cadRafaga: 0.07, reaccion: 0.4, jefe: true },
  practicas: { n: 'Becario de prácticas', vida: 40, vel: 1.9, radio: 0.5, vista: 14, dist: [3, 6], arma: 'trabuco', dano: 2, perd: 3, disp: 0.3, balaVel: 22, alc: 10, cad: 2.2, rafaga: 1, cadRafaga: 0, reaccion: 1.5 },
  lag: { n: 'El Lag', vida: 280, vel: 3.6, radio: 0.6, vista: 18, dist: [0, 1.4], arma: null, dano: 22, reaccion: 0.3, salta: true },
};
// dónde puede aparecer cada uno (se sortea en cada incursión)
const SITIOS = {
  carronero: [[-45, -24], [-52, -12], [-60, 26], [-70, 30], [-24, 32], [-4, 30], [6, 40], [40, 32], [56, 28], [66, 46], [-30, 0], [22, 2], [-56, -40], [70, -8], [30, -40], [-20, -34]],
  seguridad: [[48, -14, 3], [-2, 6, 2], [58, 44, 2], [-36, -46, 2]],
};
let MARCAS = null;
function marcaTex(txt, color) { return textura(16, 16, g => { g.fillStyle = '#120e18'; g.fillRect(3, 1, 10, 14); g.fillStyle = color; g.fillRect(4, 2, 8, 12); g.fillStyle = '#120e18'; g.font = 'bold 11px monospace'; g.textAlign = 'center'; g.fillText(txt, 8, 12); }); }

function creaEnemigo(tipo, x, z, extra = {}) {
  const T = TIPOS_ENEMIGO[tipo], p = libreAlcanzable(x, z, T.radio);
  const mod = montaPersonaje(tipo, false); ponArma(mod, T.arma);
  if (!MARCAS) MARCAS = { '?': new THREE.SpriteMaterial({ map: marcaTex('?', '#ffcb3d') }), '!': new THREE.SpriteMaterial({ map: marcaTex('!', '#ff4b5c') }) };
  const marca = new THREE.Sprite(MARCAS['?']); marca.scale.set(0.9, 0.9, 1); marca.visible = false; MOTOR.escena.add(marca);
  const e = Object.assign({ tipo, T, x: p.x, z: p.z, a: entre(0, TAU), vida: T.vida, max: T.vida, radio: T.radio, vivo: true, estado: 'ronda', alerta: 0,
    casa: { x: p.x, z: p.z }, obj: null, tPensar: 0, tDisparo: entre(0.5, 1.5), quedan: 0, visto: null, tVisto: 0, tReaccion: 0, fase: entre(0, 6),
    hielo: 0, atasco: 0, desvio: null, tDesvio: 0, mod, marca, salto: 0, refuerzos: false, ruido: 0 }, extra);
  mod.grupo.position.set(e.x, 0, e.z); MOTOR.escena.add(mod.grupo);
  ENEMIGOS.push(e); return e;
}
function limpiaEnemigos() { for (const e of ENEMIGOS) { MOTOR.escena.remove(e.mod.grupo); MOTOR.escena.remove(e.marca); } ENEMIGOS.length = 0; }
function pueblaMapa() {
  if (JUG) calculaAlcance(JUG.x, JUG.z);
  const sitios = baraja(SITIOS.carronero.slice()).slice(0, Math.round(10 * dif().cuantos));
  for (const [x, z] of sitios) creaEnemigo('carronero', x + entre(-2, 2), z + entre(-2, 2));
  for (const [x, z, n0] of SITIOS.seguridad) { const g = {}, n = Math.max(1, Math.round(n0 * dif().cuantos)); for (let i = 0; i < n; i++) creaEnemigo('seguridad', x + i * 1.6, z + (i % 2) * 1.4, { grupo: g }); }
  if (azar(0.7)) { const g = {}; creaEnemigo('auditor', 0, -40, { grupo: g }); creaEnemigo('seguridad', -3, -38, { grupo: g }); creaEnemigo('seguridad', 3, -38, { grupo: g }); RAID.hayAuditor = true; }
  if (azar(0.75)) { creaEnemigo('lag', 1, -11); RAID.hayLag = true; }
}
const baraja = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- pensar y moverse ---------- */
function avanzaEnemigos(dt) {
  for (const e of ENEMIGOS) {
    if (!e.vivo) continue;
    const dJ = JUG && JUG.vivo ? lejos(e.x, e.z, JUG.x, JUG.z) : 999;
    if (dJ > 70 && e.estado === 'ronda') { e.marca.visible = false; continue; }      // muy lejos: duerme
    const T = e.T, lento = e.hielo > 0 ? 0.5 : 1; e.hielo -= dt;
    // el del tutorial que espera de espaldas, y el que se ha llevado un culatazo: no hacen nada un momento
    if (e.quieto) { e.marca.visible = false; mueveEnemigo(e, 0, 0, 0, dt); continue; }
    if (e.aturdido > 0) { e.aturdido -= dt; e.marca.visible = true; e.marca.material = MARCAS['?']; e.marca.position.set(e.x, 2.3 * e.mod.escala / 1.5 + 1.2, e.z); mueveEnemigo(e, 0, 0, 0, dt); continue; }
    // ¿te ve?
    let ve = false;
    if (JUG && JUG.vivo) {
      const rango = T.vista * dif().vista * vistaJugador(JUG) * (RAID.ventisca > 0.5 ? 0.7 : 1), pegado = JUG.agacha ? 1.6 : 4;
      const ang = Math.abs(giroA(e.a, Math.atan2(JUG.x - e.x, JUG.z - e.z)));
      if (dJ < rango && (dJ < pegado || ang < 1.15 || e.estado === 'combate') && seVe(e.x, e.z, JUG.x, JUG.z)) ve = true;
    }
    if (ve) {
      e.alerta = Math.min(1.2, e.alerta + dt * (e.estado === 'combate' ? 9 : 1.4 + 4 * (1 - dJ / T.vista)));
      if (e.alerta >= 1 && e.estado !== 'combate') { e.estado = 'combate'; e.tReaccion = T.reaccion * dif().reaccion * entre(0.8, 1.4); avisaGrupo(e); if (T.jefe) avisaJefe(e); play('alerta'); }
      e.visto = { x: JUG.x, z: JUG.z }; e.tVisto = 0;
    } else {
      e.tVisto += dt;
      if (e.estado === 'combate' && e.tVisto > 1.2) { e.estado = 'busca'; e.obj = e.visto ? { x: e.visto.x, z: e.visto.z } : null; }
      if (e.estado === 'busca' && e.tVisto > 9) { e.estado = 'ronda'; e.alerta = 0.2; e.obj = null; }
      if (e.estado === 'ronda') e.alerta = Math.max(0, e.alerta - dt * 0.2);
    }
    // la marca encima de la cabeza
    const marca = e.estado === 'combate' ? '!' : e.alerta > 0.25 || e.estado === 'busca' || e.estado === 'oye' ? '?' : null;
    e.marca.visible = !!marca; if (marca) { e.marca.material = MARCAS[marca]; e.marca.position.set(e.x, 2.3 * e.mod.escala / 1.5 + 1.2, e.z); }
    // qué hace
    let mx = 0, mz = 0, corre = 1;
    if (e.estado === 'combate' && JUG && JUG.vivo) {
      e.a = Math.atan2(JUG.x - e.x, JUG.z - e.z);
      if (T.salta) { lagSalta(e, dt, dJ); continue; }
      const huye = e.tipo === 'carronero' && e.vida < e.max * 0.3 && dJ < 9;
      const [cerca, lejosD] = T.dist;
      if (huye) { mx = -Math.sin(e.a); mz = -Math.cos(e.a); corre = 1.25; }
      else if (dJ > lejosD) { mx = Math.sin(e.a); mz = Math.cos(e.a); }
      else if (dJ < cerca) { mx = -Math.sin(e.a) * 0.7; mz = -Math.cos(e.a) * 0.7; }
      else { const lado = Math.sin(e.fase * 0.4) > 0 ? 1 : -1; mx = Math.cos(e.a) * lado * 0.6; mz = -Math.sin(e.a) * lado * 0.6; }
      if (ve) disparaEnemigo(e, dt, dJ);
    } else if (e.estado === 'busca' || e.estado === 'oye') {
      if (e.obj) { const d = lejos(e.x, e.z, e.obj.x, e.obj.z); if (d > 1) { e.a = Math.atan2(e.obj.x - e.x, e.obj.z - e.z); mx = Math.sin(e.a); mz = Math.cos(e.a); } else { e.obj = null; e.a += dt * 1.5; } }
      else e.a += dt * 1.2;
      if (e.estado === 'oye') { e.tPensar -= dt; if (e.tPensar <= 0) e.estado = 'ronda'; }
    } else {
      // la ronda: pasea cerca de su casa
      e.tPensar -= dt;
      if (!e.obj || e.tPensar <= 0) { const p = libreAlcanzable(e.casa.x + entre(-9, 9), e.casa.z + entre(-9, 9), e.radio); e.obj = p; e.tPensar = entre(4, 9); }
      const d = lejos(e.x, e.z, e.obj.x, e.obj.z);
      if (d > 0.8) { const q = Math.atan2(e.obj.x - e.x, e.obj.z - e.z); e.a += giroA(e.a, q) * Math.min(1, dt * 4); mx = Math.sin(e.a) * 0.45; mz = Math.cos(e.a) * 0.45; }
    }
    mueveEnemigo(e, mx, mz, T.vel * corre * lento, dt);
  }
  separaEnemigos();
}
// que no se queden unos dentro de otros (los de un grupo nacen juntos y van al mismo sitio)
function separaEnemigos() {
  for (let i = 0; i < ENEMIGOS.length; i++) {
    const a = ENEMIGOS[i]; if (!a.vivo) continue;
    if (desatasca(a, a.radio)) a.mod.grupo.position.set(a.x, 0, a.z);
    for (let j = i + 1; j < ENEMIGOS.length; j++) {
      const b = ENEMIGOS[j]; if (!b.vivo) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), min = (a.radio + b.radio) * 0.9;
      if (d >= min) continue;
      const ux = d > 0.001 ? dx / d : 1, uz = d > 0.001 ? dz / d : 0, emp = (min - d) / 2;
      mueve(a, -ux * emp, -uz * emp, a.radio); mueve(b, ux * emp, uz * emp, b.radio);
      a.mod.grupo.position.set(a.x, 0, a.z); b.mod.grupo.position.set(b.x, 0, b.z);
    }
  }
}
function mueveEnemigo(e, mx, mz, vel, dt) {
  if (e.desvio && e.tDesvio > 0) { e.tDesvio -= dt; mx = e.desvio.x; mz = e.desvio.z; }
  const quiere = Math.hypot(mx, mz) > 0.05;
  if (quiere) {
    const ax = e.x, az = e.z;
    mueve(e, mx * vel * dt, mz * vel * dt, e.radio);
    if (lejos(ax, az, e.x, e.z) < vel * dt * 0.3) { e.atasco += dt; if (e.atasco > 0.4) { const s = azar(0.5) ? 1 : -1; e.desvio = { x: mz * s, z: -mx * s }; e.tDesvio = entre(0.5, 1.1); e.atasco = 0; } }
    else e.atasco = 0;
    e.fase += dt * 9 * vel / 3;
  }
  e.mod.grupo.position.set(e.x, 0, e.z);
  e.mod.grupo.rotation.y += giroA(e.mod.grupo.rotation.y, e.a) * Math.min(1, dt * 12);
  animaPersonaje(e.mod, e.fase, quiere);
}
// disparar: espera a reaccionar, luego ráfagas con algo de error (peor si te mueves y si está lejos)
function disparaEnemigo(e, dt, d) {
  const T = e.T; if (!T.arma) return;
  if (e.tReaccion > 0) { e.tReaccion -= dt; return; }
  e.tDisparo -= dt; if (e.tDisparo > 0) return;
  if (d > T.alc + 2) return;
  if (e.quedan <= 0) e.quedan = T.rafaga;
  const mueveJ = JUG.moviendo ? 0.06 : 0, error = T.disp + mueveJ + d * 0.003;
  // apunta adonde vas a estar (más o menos)
  const t = d / T.balaVel, px = JUG.x + JUG.vx * t * 0.6, pz = JUG.z + JUG.vz * t * 0.6, a = Math.atan2(px - e.x, pz - e.z);
  for (let k = 0; k < T.perd; k++) bala({ x: e.x + Math.sin(a) * 0.8, z: e.z + Math.cos(a) * 0.8, a: a + entre(-error, error), dano: T.dano * dif().dano, vel: T.balaVel, alc: T.alc, quien: 'e', dueno: e });
  play(e.tipo === 'auditor' ? 'minigun' : 'enemigo');
  destello(e.x + Math.sin(a), 1.3, e.z + Math.cos(a), 0xffc060, 2, 0.08, 4);
  e.quedan--; e.tDisparo = e.quedan > 0 ? T.cadRafaga : T.cad * entre(0.8, 1.3);
}
// El Lag: va a saltos hacia ti, dejando trocitos bugueados; si te alcanza, te pega y te desincroniza
function lagSalta(e, dt, d) {
  e.salto -= dt; e.tDisparo -= dt;
  if (d < 1.6 && e.tDisparo <= 0) { golpeaJugador(e.T.dano * dif().dano, { x: e.x, z: e.z, lag: true }); JUG.lag = 4; play('lag'); e.tDisparo = 1.3; }
  if (e.salto <= 0 && d > 1.4) {
    const paso = Math.min(d - 1.2, entre(2.5, 4.5)), a = e.a + entre(-0.5, 0.5), nx = e.x + Math.sin(a) * paso, nz = e.z + Math.cos(a) * paso;
    for (let k = 0; k < 8; k++) particula(e.x, entre(0.5, 2.2), e.z, k % 2 ? 0x8a2bff : 0x39d5e8, entre(-2, 2), entre(0, 3), entre(-2, 2), 0.4, 2);
    if (!choca(nx, nz, e.radio)) { e.x = nx; e.z = nz; }
    e.salto = entre(0.9, 1.5); play('lag');
  }
  e.mod.grupo.position.set(e.x + (Math.random() < 0.1 ? entre(-0.2, 0.2) : 0), 0, e.z); e.mod.grupo.rotation.y = e.a;
  e.marca.position.set(e.x, 4.2, e.z);
}
// cuando uno te ve, los de su grupo también se enteran
function avisaGrupo(e) { if (!e.grupo) return; for (const o of ENEMIGOS) if (o.vivo && o.grupo === e.grupo && o !== e && o.estado !== 'combate') { o.estado = 'busca'; o.alerta = 0.8; o.obj = { x: JUG.x, z: JUG.z }; o.tVisto = 0; o.visto = { x: JUG.x, z: JUG.z }; } }
function avisaJefe(e) { avisa(tr('EL AUDITOR te ha visto. Que empiece la auditoría.'), 'jefe'); musica('boss'); }
// un ruido en (x, z) que se oye a «radio»: los que lo oyen vienen a mirar
function oyeRuido(x, z, radio) {
  for (const e of ENEMIGOS) {
    if (!e.vivo || e.estado === 'combate') continue;
    const d = lejos(x, z, e.x, e.z); if (d > radio) continue;
    e.estado = 'oye'; e.obj = { x: x + entre(-3, 3), z: z + entre(-3, 3) }; e.tPensar = 10; e.alerta = Math.max(e.alerta, 0.5);
  }
}

/* ---------- recibir daño y caer ---------- */
function golpeaEnemigo(e, dano, b) {
  if (!e.vivo || !(dano > 0)) return;
  if (e.tipo === 'lag' && !b.explosion && azar(0.25)) { avisa(tr('Impacto no registrado.'), 'raro'); chispas(e.x, 1.4, e.z, 0x39d5e8, 5); return; }
  // el escudo de Seguridad para casi todo lo que le llega de frente
  if (e.T.escudo && !b.explosion) { const de = Math.atan2(b.x - e.x, b.z - e.z); if (Math.abs(giroA(e.a, de)) < 0.9) { dano *= 0.25; play('metal'); chispas(e.x + Math.sin(e.a) * 0.7, 1.2, e.z + Math.cos(e.a) * 0.7, 0xffd27a, 3); } }
  if (b.hielo || (b.anom === 'hielo')) e.hielo = 2;
  e.vida -= dano; play('carne');
  for (let k = 0; k < 3; k++) particula(e.x, 1.2, e.z, e.tipo === 'lag' ? 0x8a2bff : e.tipo === 'carronero' ? 0xb8c0cc : 0x3a4660, entre(-2, 2), entre(1, 4), entre(-2, 2), 0.3);
  // si no te había visto, ahora sí sabe de dónde viene
  if (e.estado !== 'combate' && JUG && !(b.sigilo && e.vida <= 0)) { e.estado = 'combate'; e.alerta = 1; e.visto = { x: JUG.x, z: JUG.z }; e.tVisto = 0; e.tReaccion = 0.3; avisaGrupo(e); if (e.T.jefe) avisaJefe(e); }
  if (e.tipo === 'auditor' && !e.refuerzos && e.vida < e.max * 0.5) {
    e.refuerzos = true; avisa(tr('El Auditor llama a Recursos Humanos: llegan refuerzos.'), 'jefe');
    for (let i = 0; i < 2; i++) { const r = creaEnemigo('seguridad', e.x + entre(-6, 6), e.z - 6, { grupo: e.grupo }); r.estado = 'busca'; r.obj = { x: JUG.x, z: JUG.z }; r.alerta = 1; }
  }
  if (e.vida <= 0) muere(e);
}
function muere(e) {
  e.vivo = false; e.marca.visible = false;
  const g = e.mod.grupo; g.rotation.x = -Math.PI / 2; g.position.y = 0.35; g.rotation.y = e.a;
  if (e.tipo === 'lag') { MOTOR.escena.remove(g); for (let k = 0; k < 30; k++) particula(e.x, entre(0.5, 2.5), e.z, [0x8a2bff, 0x39d5e8, 0xff4b5c][k % 3], entre(-4, 4), entre(1, 6), entre(-4, 4), 0.9); play('raro'); }
  RAID.cuentas.bajas++; if (e.tipo === 'carronero') RAID.cuentas.carroneros++; if (e.tipo === 'auditor') { RAID.cuentas.auditor++; avisa(tr('El Auditor ha sido auditado.'), 'bien'); musica('ciber'); } if (e.tipo === 'lag') { RAID.cuentas.lag++; avisa(tr('El Lag se ha desconectado.'), 'bien'); }
  const c = contenedor('cadaver', e.x, e.z, { nombre: e.T.n, cosas: sorteaBotin(TABLAS_ENEMIGO[e.tipo]), t: 1.0 });
  // lo que llevaba en la mano a veces se queda (las armas de los enemigos no son de tu tamaño)
  if (e.tipo === 'carronero' && azar(0.3)) c.cosas.push({ id: 'm9', n: entero(8, 20) });
  // y a veces esconde algo mejor (el minijuego de rebuscar)
  if (e.tipo !== 'lag') ponEscondite(c, e.tipo, RAID.tuto);
  play('dolor');
}

;
// Fans of Ratkov · CORRER, AGACHARSE Y DESPEDIR. Correr (Mayús, o el dedo más allá del aro de la palanca) va más rápido, gasta AGUANTE
// (más con sobrepeso), hace ruido, calienta un poco y no deja disparar. Agacharse (C, o el botón AGACHARSE) va a media velocidad, los
// enemigos te ven a la mitad de distancia y no haces ruido. Con F (o el botón grande): agachado y por la espalda de alguien que no te ha
// visto, lo DESPIDES de un golpe y sin ruido (a los jefes solo les quita mucha vida). Para despedir hace falta llevar un ABRECARTAS
// (bolsillos, mochila o riñonera), que se mella con cada despido. Si no, das un culatazo que empuja y aturde (eso es gratis).
'use strict';
// lo especial de cada animal con esto: CrazyBunny patea (aturde el doble), MadSquirrel gasta la mitad de aguante, SlyFox despide sin
// agacharse y su abrecartas se mella la mitad, JunkCoon (en js/minijuegos.js) necesita un acierto menos en las cerraduras y rebusca
// más rápido, y MeerCat recupera el aguante el doble de rápido
const esAnimal = id => SAVE.animal === id;
const SIGILO = {
  velCorre: 1.55, velAgacha: 0.5,     // lo que multiplica la velocidad
  gastoCorre: 1 / 5.5,                 // aguante por segundo corriendo (se vacía en 5,5 s)
  recupera: 1 / 4, recuperaAndando: 1 / 7,
  ruidoCorre: 10,                      // a cuántos metros te oyen correr
  vistaAgacha: 0.5,                    // los enemigos te ven a esta parte de la distancia
  alcanceGolpe: 1.8, danoCulatazo: 16, danoPunetazo: 9, empuje: 1.3, aturde: 0.9, esperaGolpe: 0.75,
  danoJefe: 0.3,                       // a los jefes, por la espalda: esta parte de su vida
};
// cada fotograma, antes de mover al jugador: decide si corre, si está agachado y lo que eso cambia. Devuelve el multiplicador de velocidad
function avanzaSigilo(J, dt, mx, mz, peso) {
  if (J.aguante == null) { J.aguante = 1; J.agacha = false; J.corre = false; J.agotado = false; J.tRuido = 0; J.tGolpe = 0; J.alto = 1; }
  J.tGolpe -= dt;
  if (pulsado('agacha')) { J.agacha = !J.agacha; play('select'); }
  const anda = Math.hypot(mx, mz) > 0.2;
  // correr: hace falta aguante (si se vacía, hasta que recuperes un tercio no vuelves a correr)
  if (J.agotado && J.aguante > 0.33) J.agotado = false;
  const quiere = ENT.corre && anda && !J.uso && J.tEsquiva <= 0;
  J.corre = quiere && !J.agotado && J.aguante > 0;
  if (J.corre) {
    if (J.agacha) J.agacha = false;   // correr te levanta
    const extra = peso > PESO_LIBRE ? 1 + Math.min(1.5, (peso - PESO_LIBRE) / PESO_LIBRE * 2) : 1;
    J.aguante = Math.max(0, J.aguante - SIGILO.gastoCorre * extra * (esAnimal('squirrel') ? 0.5 : 1) / (1 + 0.15 * nivelMejora('gimnasio')) * dt);
    if (J.aguante <= 0) { J.agotado = true; avisa(tr('Sin aliento. Microblizz no paga el gimnasio.'), 'malo'); }
    J.tRuido -= dt; if (J.tRuido <= 0) { J.tRuido = 0.45; oyeRuido(J.x, J.z, SIGILO.ruidoCorre); }
    J.frio = Math.max(0, J.frio - 0.7 * dt);   // correr calienta un poco
    if (J.recarga > 0) J.recarga = 0;          // no se puede recargar corriendo
  } else J.aguante = Math.min(1, J.aguante + (anda ? SIGILO.recuperaAndando : SIGILO.recupera) * (esAnimal('meercat') ? 2 : 1) * dt);
  // el cuerpo: más bajito si vas agachado
  const alto = J.agacha ? 0.72 : 1; J.alto += (alto - J.alto) * Math.min(1, dt * 12);
  J.mod.grupo.scale.y = J.alto;
  return J.corre ? SIGILO.velCorre : J.agacha ? SIGILO.velAgacha : 1;
}
// cuánto te ve un enemigo: lo del animal, por si vas agachado
const vistaJugador = J => (J.sigilo || 1) * (J.agacha ? SIGILO.vistaAgacha : 1);

/* ---------- el golpe ---------- */
// ¿a quién golpearías? El enemigo vivo más cercano a tu alcance y por delante de ti (o pegado a ti)
function blancoGolpe(J) {
  let mejor = null, dMin = SIGILO.alcanceGolpe;
  for (const e of ENEMIGOS) {
    if (!e.vivo) continue; const d = lejos(J.x, J.z, e.x, e.z); if (d > dMin + e.radio) continue;
    const delante = Math.abs(giroA(J.a, Math.atan2(e.x - J.x, e.z - J.z))) < 1.1;
    if (delante || d < 1) { dMin = d - e.radio; mejor = e; }
  }
  return mejor;
}
// ¿estás a su espalda y no te ha visto? (el ángulo entre hacia dónde mira él y dónde estás tú)
function porLaEspalda(J, e) {
  if (e.estado === 'combate' || e.alerta >= 1) return false;
  return Math.abs(giroA(e.a, Math.atan2(J.x - e.x, J.z - e.z))) > 1.9;
}
// cada fotograma: busca a quién despedirías (para el botón y el aviso) y da el golpe si lo pides
const LISTAS_J = () => [RAID.bolsillos, RAID.mochila, RAID.rinonera];
const abrecartas = () => { for (const li of LISTAS_J()) { const o = li.find(o => o && o.id === 'abrecartas'); if (o) return o; } return null; };
// cada despido mella el abrecartas; con la última mella se rompe y desaparece
function gastaAbrecartas() {
  const o = abrecartas(); if (!o) return;
  o.dur = (o.dur || 1) - (esAnimal('fox') ? 0.5 : 1);
  if (o.dur <= 0) { for (const li of LISTAS_J()) { const k = li.indexOf(o); if (k < 0) continue; if (li === RAID.bolsillos) li[k] = null; else li.splice(k, 1); } avisa(tr('El abrecartas se ha roto. Toca comprar otro.'), 'malo'); }
}
function avanzaGolpe(J) {
  const e = J.tGolpe > 0 ? null : blancoGolpe(J);
  const espalda = e && (J.agacha || esAnimal('fox')) && porLaEspalda(J, e);
  J.blancoDespide = espalda && abrecartas() ? e : null;
  J.sinAbrecartas = espalda && !J.blancoDespide ? e : null;   // podrías, pero no llevas con qué
  if (!pulsado('despide') || J.tGolpe > 0 || J.tEsquiva > 0 || J.uso) return;
  J.tGolpe = SIGILO.esperaGolpe; J.corre = false;
  const o = armaJ();
  // un pasito hacia delante y el golpe
  mueve(J, Math.sin(J.a) * 0.35, Math.cos(J.a) * 0.35, J.radio);
  if (!e) { play('esquiva'); return; }
  const b = { x: J.x, z: J.z, melee: true };
  if (J.blancoDespide === e) {
    // DESPEDIR: por la espalda y sin que te vea
    const jefe = e.T.jefe || e.tipo === 'lag';
    const dano = jefe ? e.max * SIGILO.danoJefe : e.vida + 999;
    golpeaEnemigo(e, dano, Object.assign(b, { sigilo: !jefe, explosion: e.tipo === 'lag' }));
    gastaAbrecartas(); vibra([40, 30, 80]);
    if (!e.vivo) { avisa(tr(pick(FRASES_DESPIDO)), 'bien'); RAID.cuentas.despidos = (RAID.cuentas.despidos || 0) + 1; }
    else avisa(tr('Es un jefe: no se deja despedir así como así.'), 'malo');
    temblor(0.15); for (let k = 0; k < 8; k++) particula(e.x, 1.1, e.z, 0xf9c531, entre(-2, 2), entre(1, 3), entre(-2, 2), 0.4);
    J.blancoDespide = null; return;
  }
  // el culatazo (o el puñetazo, sin arma): poco daño, lo empuja y lo deja aturdido un momento
  golpeaEnemigo(e, o ? SIGILO.danoCulatazo : SIGILO.danoPunetazo, b);
  if (e.vivo) {
    const a = Math.atan2(e.x - J.x, e.z - J.z);
    mueve(e, Math.sin(a) * SIGILO.empuje, Math.cos(a) * SIGILO.empuje, e.radio);
    const at = SIGILO.aturde * (esAnimal('bunny') ? 2 : 1);   // la patada de CrazyBunny
    e.aturdido = at; e.tDisparo = Math.max(e.tDisparo || 0, at);
  }
  play('metal'); temblor(0.08); oyeRuido(J.x, J.z, 6);
}
const FRASES_DESPIDO = ['Despido por la espalda. Recursos Humanos lo aprueba.', 'Despedido. Ni carta de despido ni finiquito.', 'Reestructuración de plantilla completada.', 'Ha pasado a «buscar nuevos retos profesionales».'];

;
// Fans of Ratkov · EL JUGADOR: andar (el peso, el frío y tu animal cuentan), esquivar, apuntar, disparar con tu arma y sus piezas y
// anomalías, recargar con las balas de la mochila, cambiar de arma, lanzar zanahorias bomba, usar vendas y botiquines (tardan), sangrar,
// que el chaleco y el casco paren daño y se gasten, y el Lag, que te desincroniza los controles unos segundos.
'use strict';
let JUG = null;
function creaJugador(x, z, a) {
  const A = ANIMALES[SAVE.animal];
  const mod = montaPersonaje(SAVE.animal, true);
  JUG = { x, z, a, vx: 0, vz: 0, radio: 0.5, vivo: true, vida: A.vida + 10 * nivelMejora('enfermeria'), max: A.vida + 10 * nivelMejora('enfermeria'), frio: 0, sangra: false, prisa: 0, lag: 0, esquiva: 0, tEsquiva: 0, invul: 0,
    activa: RAID.eq.arma1 ? 'arma1' : 'arma2', tDisparo: 0, recarga: 0, cuelgue: 0, uso: null, combate: 0, moviendo: false, fase: 0, mod, sigilo: SAVE.animal === 'fox' ? 0.6 : 1,
    retroceso: 0, colaLag: [], historial: [], tiroSuelto: true, apuntaT: 0 };
  mod.grupo.position.set(x, 0, z); MOTOR.escena.add(mod.grupo);
  ponArma(mod, armaJ() ? armaJ().id : null);
  // la línea de apuntar
  const linea = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 1), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.55, depthWrite: false }));
  linea.geometry.translate(0, 0, 0.5); MOTOR.escena.add(linea); JUG.linea = linea;
}
function quitaJugador() { if (!JUG) return; MOTOR.escena.remove(JUG.mod.grupo); MOTOR.escena.remove(JUG.linea); JUG = null; }
const armaJ = () => (JUG ? RAID.eq[JUG.activa] : null);

function avanzaJugador(dt) {
  const J = JUG; if (!J || !J.vivo) return;
  const A = ANIMALES[SAVE.animal];
  // con el Lag encima, los controles llegan tarde y a trompicones
  let mx = ENT.mx, mz = ENT.mz;
  J.historial.push([mx, mz]); if (J.historial.length > 30) J.historial.shift();
  if (J.lag > 0) { J.lag -= dt; const h = J.historial[Math.max(0, J.historial.length - 1 - 14)]; mx = h[0]; mz = h[1]; if (Math.random() < 0.08) { mx = 0; mz = 0; } }
  // la velocidad: tu animal, el peso, el frío y lo que estés haciendo
  const peso = pesoEncima(RAID.eq, RAID.mochila, RAID.bolsillos, RAID.rinonera);
  let fPeso = 1; if (peso > PESO_LIBRE) fPeso = Math.max(0.5, 1 - (peso - PESO_LIBRE) / PESO_LIBRE * (SAVE.animal === 'squirrel' ? 0.3 : 0.6));
  const st = statsArma(armaJ());
  const fSigilo = avanzaSigilo(J, dt, mx, mz, peso);
  let vel = fSigilo * 5.2 * A.vel * fPeso * (J.prisa > 0 ? 1.25 : 1) * (J.frio > 80 ? 0.85 : 1) * (J.uso ? 0.5 : 1) * (st && st.lento && J.apuntaT > 0 ? st.lento : 1);
  J.esquiva -= dt; J.invul -= dt; J.prisa -= dt; J.combate -= dt; J.apuntaT -= dt;
  // esquivar: un salto rápido hacia donde vas
  if (pulsado('esquiva') && J.esquiva <= 0) {
    const m = Math.hypot(mx, mz); const dx = m > 0.1 ? mx / m : Math.sin(J.a), dz = m > 0.1 ? mz / m : Math.cos(J.a);
    J.tEsquiva = 0.22; J.dEsquiva = { x: dx, z: dz }; J.invul = 0.25; J.esquiva = (SAVE.animal === 'bunny' ? 2.5 : 5) * (peso > PESO_LIBRE ? 1 + Math.min(1.5, (peso - PESO_LIBRE) / PESO_LIBRE * 2) : 1); 
    play('esquiva'); J.uso = null; J.agacha = false; // con sobrepeso te cansas: tardas más en volver a esquivar
    for (let k = 0; k < 6; k++) particula(J.x, 0.3, J.z, 0xe8eef4, entre(-2, 2), entre(1, 3), entre(-2, 2), 0.4);
  }
  let dx = mx * vel * dt, dz = mz * vel * dt;
  if (J.tEsquiva > 0) { J.tEsquiva -= dt; dx = J.dEsquiva.x * 16 * dt; dz = J.dEsquiva.z * 16 * dt; }
  const ax = J.x, az = J.z; mueve(J, dx, dz, J.radio);
  J.vx = (J.x - ax) / Math.max(dt, 1e-4); J.vz = (J.z - az) / Math.max(dt, 1e-4); J.moviendo = Math.hypot(J.vx, J.vz) > 0.5;
  if (J.moviendo) J.fase += dt * 11;
  if (modoAuto()) apuntaSolo(J, st); else el('h-blanco').hidden = true;
  // hacia dónde mira: adonde apuntas o adonde vas
  if (J.corre) J.a = Math.atan2(mx, mz);   // corriendo miras adonde vas
  else if (ENT.apunta) J.a = Math.atan2(ENT.ax, ENT.az); else if (Math.hypot(mx, mz) > 0.2) J.a = Math.atan2(mx, mz);
  J.mod.grupo.position.set(J.x, 0, J.z); J.mod.grupo.rotation.y += giroA(J.mod.grupo.rotation.y, J.a) * Math.min(1, dt * 18);
  animaPersonaje(J.mod, J.fase, J.moviendo);
  J.linea.visible = !!(ENT.apunta && ENT.tactil); if (J.linea.visible) { J.linea.position.set(J.x, 1.1, J.z); J.linea.rotation.y = J.a; J.linea.scale.z = st ? Math.min(12, st.alc * 0.5) : 4; }
  // el arma: recargar, cambiar, disparar
  if (J.cuelgue > 0) J.cuelgue -= dt;
  if (J.recarga > 0) { J.recarga -= dt; if (J.recarga <= 0) terminaRecarga(); }
  if (pulsado('recarga')) empiezaRecarga();
  if (pulsado('cambia')) cambiaArma();
  if (pulsado('granada')) tiraGranada();
  for (let i = 0; i < 3; i++) if (pulsado('b' + (i + 1))) usaBolsillo(i);
  J.tDisparo -= dt; J.retroceso = Math.max(0, J.retroceso - dt * 2.5);
  avanzaGolpe(J);
  if (ENT.dispara && !J.corre) intentaDisparo(st); else J.tiroSuelto = true;
  // la cola de disparos con lag (la anomalía): salen medio segundo tarde
  for (let i = J.colaLag.length - 1; i >= 0; i--) { const c = J.colaLag[i]; c.t -= dt; if (c.t <= 0) { bala(Object.assign(c.b, { x: J.x + Math.sin(c.b.a) * 0.9, z: J.z + Math.cos(c.b.a) * 0.9 })); play('lag'); J.colaLag.splice(i, 1); } }
  // usar algo (venda, botiquín…): tarda y se corta si disparas o esquivas
  if (J.uso) { J.uso.t -= dt; if (J.uso.t <= 0) terminaUso(); }
  // sangrar, curarse sola (MeerCat) y el frío
  if (J.sangra) J.vida -= 0.9 * dt;
  if (SAVE.animal === 'meercat' && J.combate <= 0 && !J.sangra) J.vida = Math.min(J.max, J.vida + 0.7 * dt);
  const fuego = fuegoCerca(J.x, J.z), casco = RAID.eq.casco ? 0.7 : 1;
  if (fuego < RADIO_CALOR) J.frio = Math.max(0, J.frio - 4 * dt);
  else J.frio = Math.min(100, J.frio + (0.22 * dif().frio + RAID.ventisca * 3.8) * casco * (1 - 0.12 * nivelMejora('estufa')) * dt);
  if (J.frio >= 100) J.vida -= (2 + RAID.ventisca * 4) * dt;
  if (J.vida <= 0) muereJugador();
}

/* ---------- disparar ---------- */
function intentaDisparo(st) {
  const J = JUG, o = armaJ();
  if (!o || !st || J.recarga > 0 || J.tEsquiva > 0) return;
  if (J.tDisparo > 0) return;
  if (!st.auto && !J.tiroSuelto && !ENT.tactil && !ENT.mando) return;      // con ratón, semiautomática = un clic por tiro; con el dedo o el mando, se mantiene
  if (J.cuelgue > 0) { play('vacio'); return; }
  if (st.anom !== 'crack' && (o.bal || 0) <= 0) { play('vacio'); J.tiroSuelto = false; J.tDisparo = 0.3; empiezaRecarga(); return; }
  J.tiroSuelto = false; J.uso = null; J.combate = 4; J.apuntaT = 0.6; RAID.tapReg = null;
  J.tDisparo = st.cad;
  // el cargador crackeado: no gasta, pero a veces el arma «deja de responder» (y muy pocas veces revienta)
  if (st.anom === 'crack') {
    if (azar(0.004)) { avisa(tr('¡El cargador crackeado ha reventado!'), 'malo'); golpeaJugador(15, { x: J.x, z: J.z, explosion: true }); o.anom = null; o.efecto = null; ponArma(J.mod, o.id); chispas(J.x, 1.2, J.z, 0x8a2bff, 12); return; }
    if (azar(0.022)) { J.cuelgue = 2.5; avisa(tr('El arma no responde. ¿Esperar o cerrar?'), 'raro'); play('cuelgue'); return; }
  } else o.bal--;
  const frio = J.frio > 70 ? 1.5 : 1, disp = st.disp * (1 + J.retroceso * (st.retro || 1)) * frio * (J.moviendo ? 1.3 : 1) * (J.agacha ? 0.75 : 1);
  const lejosB = SAVE.animal === 'fox' ? 1.25 : 1;
  for (let k = 0; k < st.perd; k++) {
    const a = J.a + entre(-disp, disp);
    const b = { x: J.x + Math.sin(J.a) * 0.9, z: J.z + Math.cos(J.a) * 0.9, a, dano: st.dano, vel: st.vel, alc: st.alc, quien: 'j', anom: st.anom, lejosB };
    bala(b);
    if (st.anom === 'lag') J.colaLag.push({ t: 0.45, b: Object.assign({}, b, { a: a + entre(-0.03, 0.03) }) });
  }
  J.retroceso = Math.min(2.5, J.retroceso + (st.auto ? 0.28 : 0.6));
  play(st.ruido < 0.6 ? 'silencio' : st.son, 1);
  const bx = J.x + Math.sin(J.a) * 1.1, bz = J.z + Math.cos(J.a) * 1.1;
  destello(bx, 1.3, bz, 0xffc060, 2.6, 0.06, 5); chispas(bx, 1.2, bz, 0xffd27a, 2);
  oyeRuido(J.x, J.z, 30 * st.ruido);
  if (st.perd > 3) temblor(0.12);
}
// el daño lejano de SlyFox: se aplica al dar (golpeaEnemigo no sabe de animales)
const _golpeaEnemigo = golpeaEnemigo;
golpeaEnemigo = function (e, dano, b) { if (b && b.lejosB > 1 && JUG && lejos(JUG.x, JUG.z, e.x, e.z) > 12) dano *= b.lejosB; return _golpeaEnemigo(e, dano, b); };

/* ---------- recargar y cambiar de arma ---------- */
function balasDisponibles(cal) { return cuantos(RAID.mochila, cal) + cuantos(RAID.bolsillos, cal); }
function empiezaRecarga() {
  const J = JUG, o = armaJ(), st = statsArma(o); if (!o || !st || J.recarga > 0 || st.anom === 'crack') return;
  if ((o.bal || 0) >= st.carg) return;
  if (balasDisponibles(st.cal) <= 0) { avisa(trf('No te quedan %1.', nombreDe(st.cal).toLowerCase()), 'malo'); play('vacio'); return; }
  J.recarga = st.rec; play('recarga'); J.uso = null;
}
function terminaRecarga() {
  const o = armaJ(), st = statsArma(o); if (!o) return;
  const falta = st.carg - (o.bal || 0);
  let q = quitar(RAID.mochila, st.cal, falta); if (q < falta) q += quitar(RAID.bolsillos, st.cal, falta - q);
  o.bal = (o.bal || 0) + q; compacta(RAID.mochila);
}
function cambiaArma() {
  const J = JUG, otra = J.activa === 'arma1' ? 'arma2' : 'arma1';
  if (!RAID.eq[otra]) { avisa(tr('No llevas otra arma.'), 'malo'); return; }
  J.activa = otra; J.recarga = 0; J.tDisparo = 0.35; ponArma(J.mod, RAID.eq[otra].id); play('select');
}
function tiraGranada() {
  const J = JUG;
  let q = quitar(RAID.bolsillos, 'granada', 1); if (!q) q = quitar(RAID.mochila, 'granada', 1);
  if (!q) { avisa(tr('No llevas zanahorias bomba.'), 'malo'); return; }
  compacta(RAID.mochila);
  const d = ENT.distRaton ? Math.min(15, ENT.distRaton) : 9;
  lanzaGranada(J.x + Math.sin(J.a) * 0.8, J.z + Math.cos(J.a) * 0.8, J.a, d * 0.95, 'j'); J.combate = 4;
}

/* ---------- usar cosas ---------- */
function usaBolsillo(i) { const o = RAID.bolsillos[i]; if (o) usaObjeto(RAID.bolsillos, i); }
function usaObjeto(lista, i) {
  const o = lista[i]; if (!o) return false;
  const D = OBJ[o.id];
  if (D.t === 'granada') { tiraGranada(); return true; }
  if (D.t !== 'med' || !D.usa) return false;
  if (JUG.uso) return false;
  JUG.uso = { t: D.usa.t, max: D.usa.t, id: o.id, lista, i, o }; empiezaCura(JUG.uso);   // la venda y el botiquín, con minijuego (js/minijuegos-cura.js)
  play(o.id === 'te' ? 'bebe' : 'registra'); return true;
}
function terminaUso() {
  const J = JUG, u = J.uso; J.uso = null; if (!u) return; u.terminado = true;
  const o = u.o; if (!o || o.id !== u.id || u.lista.indexOf(o) < 0) return;
  const ef = OBJ[u.id].usa, k = SAVE.animal === 'meercat' ? 1.5 : 1;
  // el minijuego bien hecho: vendaje perfecto (+5) o cura de manual (+25 %)
  const extra = u.perfecto ? (u.id === 'venda' ? 5 : u.id === 'botiquin' ? ef.vida * 0.25 : 0) : 0;
  if (u.perfecto) avisa(tr(u.id === 'venda' ? '¡Vendaje perfecto!' : '¡Cura de manual!'), 'bien');
  if (ef.vida) J.vida = Math.min(J.max, J.vida + ef.vida * k + extra);
  if (ef.sangra) J.sangra = false;
  if (ef.frio) J.frio = Math.max(0, J.frio - ef.frio);
  if (ef.prisa) J.prisa = ef.prisa;
  o.n--; if (o.n <= 0) u.lista[u.lista.indexOf(o)] = null; if (u.lista !== RAID.bolsillos) compacta(u.lista);
  play(u.id === 'te' ? 'bebe' : 'cura'); avisa(trf('Has usado: %1.', nombreDe(u.id)), 'bien');
}

/* ---------- recibir daño ---------- */
function golpeaJugador(dano, b) {
  const J = JUG; if (!J || !J.vivo || !(dano > 0)) return;
  if (J.invul > 0 && !b.explosion) return;
  // el chaleco y el casco paran parte y se gastan
  let resto = dano;
  for (const k of ['chaleco', 'casco']) {
    const p = RAID.eq[k]; if (!p || !(p.dur > 0)) continue;
    const para = resto * OBJ[p.id].arm; resto -= para; p.dur = Math.max(0, p.dur - para * 0.9);
    if (p.dur <= 0) avisa(trf('Tu %1 se ha roto.', nombreDe(p.id).toLowerCase()), 'malo');
  }
  J.vida -= resto; J.combate = 4; J.uso = null;
  if (!b.explosion && !b.lag && resto > 5 && azar(0.18) && !J.sangra) { J.sangra = true; avisa(tr('Estás sangrando: usa una venda.'), 'malo'); }
  RAID.dano = Math.min(1, RAID.dano + resto / 40); play('dolor'); vibra(Math.min(120, 30 + resto * 3)); temblor(Math.min(0.3, resto / 60));
  for (let k = 0; k < 3; k++) particula(J.x, 1.2, J.z, 0xd8303a, entre(-2, 2), entre(1, 3), entre(-2, 2), 0.3);
  // si no ves a quien te da, al menos sabes de dónde viene
  if (b && b.x != null) RAID.deDonde = { a: Math.atan2(b.x - J.x, b.z - J.z), t: 1.2 };
  if (J.vida <= 0) muereJugador();
}
function muereJugador() {
  const J = JUG; if (!J.vivo) return;
  J.vivo = false; J.vida = 0; J.mod.grupo.rotation.x = -Math.PI / 2; J.mod.grupo.position.y = 0.35; J.linea.visible = false;
  play('lose'); terminaIncursion(false);
}
