// Fans Of · paquete games/karts/paquetes/juego-1.js (construir, ADR 276): 59 archivos; la tabla de líneas va en games/karts/paquetes/juego-1.js.lineas.json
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
// Fans of Karts · TEXTOS: en el código y en los datos van en español; su inglés está en idioma/en*.js (lo carga NUCLEO.juego({ idioma }) de index.html).
// El idioma se elige como en los demás juegos: el de Opciones (`fansof-idioma`) o, si no hay, el del navegador (lo decide core y recarga). Para probar: ?idioma=en. tr('frase') traduce; trf('Adelantas a %1.', nombre) traduce y rellena los huecos.
'use strict';

// El idioma lo decide core (NUCLEO.idioma: el elegido en Opciones o el del navegador) y tr() es el de core (core/js/sistema/idioma.js),
// que traduce con los diccionarios de idioma/. Cambiarlo recarga la página, como en los demás juegos.
const IDIOMA_K = NUCLEO.idioma;
function trf(s, ...v) { let t = tr(s); v.forEach((x, i) => { t = t.replace('%' + (i + 1), x); }); return t; }
function ponIdioma(l) { NUCLEO.elegirIdioma(l); }

;
// Fans of Karts (prototipo) · UTILIDADES: el tamaño de la pantalla del juego, cuentas sueltas (ángulos, límites, azar con semilla)
// y colores. Los colores se escriben '#rrggbb' y se guardan como un número de 32 bits listo para escribir en la pantalla.
'use strict';

const PW = 240, PH = 160;            // la pantalla del juego: la de una consola portátil de 2001
const TAU = Math.PI * 2;
const OLK = '#1c1028';   // (OL es el de core/js/sistema/utiles.js; aquí el contorno es más oscuro)                // el contorno más oscuro (el de todos los juegos de Fans Of)

const limita = (v, a, b) => (v < a ? a : v > b ? b : v);
const entre = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);
// de un ángulo a otro por el camino corto (resultado entre -π y π)
function difAng(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return d; }
// una diferencia de casillas de vía en una pista de N casillas que da la vuelta: siempre entre -N/2 y N/2
const difVia = (d, N) => (d < -N / 2 ? d + N : d > N / 2 ? d - N : d);
const acerca = (v, meta, paso) => (v < meta ? Math.min(meta, v + paso) : Math.max(meta, v - paso));

// azar con semilla (para que cada pista salga siempre igual) y un «ruido» fijo por casilla
function azarDe(semilla) {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function ruido(x, y) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const azar = (a, b) => a + Math.random() * (b - a);
const elige = l => l[(Math.random() * l.length) | 0];

// ---------- colores ----------
const U32_CACHE = new Map();
// '#rrggbb' → número ABGR (el orden en que la pantalla guarda cada punto)
function u32(hex) {
  let v = U32_CACHE.get(hex);
  if (v !== undefined) return v;
  const n = parseInt(hex.slice(1, 7), 16);
  v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | (n >> 16)) >>> 0;
  U32_CACHE.set(hex, v);
  return v;
}
function mezcla(a, b, t) {
  const x = parseInt(a.slice(1, 7), 16), y = parseInt(b.slice(1, 7), 16);
  const c = s => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
}
// mezcla de dos números ABGR (t de 0 a 256)
function mezcla32(a, b, t) {
  const u = 256 - t;
  return ((255 << 24) | ((((a >> 16) & 255) * u + ((b >> 16) & 255) * t) >> 8 << 16) | ((((a >> 8) & 255) * u + ((b >> 8) & 255) * t) >> 8 << 8) | (((a & 255) * u + (b & 255) * t) >> 8)) >>> 0;
}
// los tres tonos de una pieza a partir de su color: la sombra tira a morado frío y la luz a amarillo cálido, como en el pixel art
function tonos(base, fuerza = 1) {
  return [mezcla(mezcla(base, '#2a1450', 0.46 * fuerza), '#000010', 0.08), base, mezcla(base, '#fff6d8', 0.42 * fuerza)];
}

// un lienzo pequeño donde dibujar (sin suavizado: cada punto, un cuadradito)
function lienzo(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  return [c, x];
}
// trama de Bayer de 4 × 4: para degradados con puntitos, como en las consolas de pocos colores
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

;
// Fans of Karts · VOLUMEN: las barras de Efectos y Música son de core (VOLUMEN, ADR 037); aquí está la mezcla de Karts y el paso de lo guardado de antes.
// Va después de lo común (core/js/sistema/volumen.js) y antes de audio.js, que usa KVOL. Los números viven en AJUSTES (js/ajustes.js).
'use strict';
// Quien guardó el silencio o la música apagada de antes pasa a las barras a cero
const KVOL = VOLUMEN.crear({ musicaBase: 0.5 });   // la música a la mitad (el valor de serie) suena a 0,25, como antes
if (AJUSTES.mudo !== undefined || AJUSTES.sinMusica !== undefined) { AJUSTES.muted = AJUSTES.mudo; AJUSTES.musica = !AJUSTES.sinMusica; delete AJUSTES.mudo; delete AJUSTES.sinMusica; }
KVOL.migra(AJUSTES);

;
// Fans of Karts (prototipo) · SONIDO: usa el motor de sonido y las canciones de la serie (core/js/sistema/sonido.js y
// core/js/serie/canciones.js, los mismos que Fans of Rumble; todo se crea con código, sin archivos). Aquí está lo que ese motor pide a
// cada juego (volumen y silencio), los efectos propios de las carreras, el ruido del motor del kart (dos osciladores que suben de tono
// con la velocidad) y qué canción suena en cada momento. Los ajustes que se guardan están en js/ajustes.js.
'use strict';

// SAVE (la canción del menú, que el motor mira al acabar las cortas) y AJUSTES están en js/ajustes.js
// lo que pide el motor de sonido: las barras de core (KVOL, js/ajustes.js) por la mezcla de Karts (efectos a 0,55 con la barra al tope)
const sonidoApagado = () => KVOL.apagado(AJUSTES);
const volGeneral = () => 0.55 * KVOL.general(AJUSTES);
const volMusica = () => KVOL.musica(AJUSTES);
// rand y pick (que el motor de sonido usa) vienen de core/js/sistema/utiles.js

Object.assign(SFX, {
  moneda: () => { tone(988, 988, 0.06, 'square', 0.05); tone(1319, 1319, 0.16, 'square', 0.05, 0.06); },
  ruleta: () => { for (let i = 0; i < 9; i++) tone(520 + (i % 3) * 140, 0, 0.05, 'square', 0.04, i * 0.13); },
  premio: () => { tone(784, 784, 0.08, 'triangle', 0.09); tone(1175, 1175, 0.2, 'triangle', 0.09, 0.08); },
  turbo: () => { noise(0.5, 0.2, 1400, 'bandpass'); tone(180, 620, 0.45, 'sawtooth', 0.08); },
  miniturbo: () => { tone(420, 1100, 0.2, 'square', 0.07); noise(0.2, 0.1, 2600, 'highpass'); },
  chispa: (n = 1) => tone(n === 2 ? 1500 : 1100, n === 2 ? 1900 : 1400, 0.09, 'square', 0.05),
  bote: () => tone(260, 520, 0.09, 'triangle', 0.09),
  aterriza: () => { noise(0.12, 0.16, 500); tone(140, 70, 0.1, 'sine', 0.16); },
  choque: () => { noise(0.14, 0.26, 700); tone(110, 55, 0.14, 'sine', 0.22); },
  golpe: () => { noise(0.08, 0.16, 1500, 'bandpass'); tone(200, 120, 0.08, 'square', 0.06); },
  resbala: () => { tone(900, 300, 0.4, 'sine', 0.08); noise(0.3, 0.06, 3000, 'highpass'); },
  trompo: () => { tone(700, 180, 0.55, 'sawtooth', 0.08); noise(0.4, 0.14, 900); },
  nerfeado: () => { tone(620, 130, 0.5, 'square', 0.07); tone(310, 65, 0.5, 'square', 0.05, 0.05); },
  caida: () => tone(880, 110, 0.8, 'triangle', 0.12),
});
Object.assign(THROTTLE, { moneda: 40, choque: 160, golpe: 140, chispa: 60, turbo: 250, bote: 80 });

// la canción que debe sonar ahora; las cortas (victoria, derrota) suenan una vez y luego sigue la del menú
let MUSICA = null;
function musica(n) {
  const T = TRACKS[n];
  MUSICA = T && T.once ? T.next === 'menu' ? SAVE.menuMus : T.next || null : n;
  if (AC && M.bus) musicSet(n);
}
// cada fotograma: si el audio ya está en marcha (hace falta un primer toque) y no suena lo que toca, se pone
function vigilaMusica() {
  if (!AC || !M.bus || (M.trk && M.trk.once)) return;
  if (M.name !== MUSICA) musicSet(MUSICA);
}

// ---------- el motor del kart: un zumbido que sube con la velocidad (y un silbido de neumático al derrapar) ----------
const MOTOR = { o1: null, o2: null, f: null, g: null, r: null, rg: null };
function motorSuena(k, activo) {
  if (!AC || !master) return;
  if (!MOTOR.o1) {
    try {
      MOTOR.o1 = AC.createOscillator(); MOTOR.o2 = AC.createOscillator(); MOTOR.f = AC.createBiquadFilter(); MOTOR.g = AC.createGain();
      MOTOR.o1.type = 'sawtooth'; MOTOR.o2.type = 'square'; MOTOR.o2.detune.value = 9; MOTOR.f.type = 'lowpass'; MOTOR.g.gain.value = 0;
      MOTOR.o1.connect(MOTOR.f); MOTOR.o2.connect(MOTOR.f); MOTOR.f.connect(MOTOR.g); MOTOR.g.connect(master); MOTOR.o1.start(); MOTOR.o2.start();
      MOTOR.r = AC.createBufferSource(); MOTOR.r.buffer = noiseBuf; MOTOR.r.loop = true; const rf = AC.createBiquadFilter(); rf.type = 'bandpass'; rf.frequency.value = 2600; rf.Q.value = 3;
      MOTOR.rg = AC.createGain(); MOTOR.rg.gain.value = 0; MOTOR.r.connect(rf); rf.connect(MOTOR.rg); MOTOR.rg.connect(master); MOTOR.r.start();
    } catch (e) { MOTOR.o1 = null; return; }
  }
  const t = AC.currentTime;
  if (!activo || !k || sonidoApagado()) { MOTOR.g.gain.setTargetAtTime(0, t, 0.05); MOTOR.rg.gain.setTargetAtTime(0, t, 0.05); return; }
  const vr = Math.min(1.4, Math.abs(k.v) / k.vmax), f = 52 + 120 * vr + (k.tTurbo > 0 ? 34 : 0) + (k.z > 0 ? 22 : 0);
  MOTOR.o1.frequency.setTargetAtTime(f, t, 0.05); MOTOR.o2.frequency.setTargetAtTime(f * 0.5, t, 0.05);
  MOTOR.f.frequency.setTargetAtTime(420 + 1500 * vr, t, 0.08);
  MOTOR.g.gain.setTargetAtTime(k.estado === 'cae' ? 0 : 0.035 + 0.045 * Math.min(1, vr), t, 0.08);
  MOTOR.rg.gain.setTargetAtTime(k.derrape || k.tResbala > 0 ? 0.05 : k.suelo === S_LENTO && k.v > 30 ? 0.02 : 0, t, 0.04);
}

;
// Fans of Karts (prototipo) · LETRA DE PÍXELES: la misma letra de consola portátil de Fans of Tactics Advance (mayúsculas de 7 de alto,
// minúsculas con rabitos, tildes, ñ, ¿ y ¡) y una pequeña de 3 × 5 para etiquetas. Cada letra se dibuja una vez por color y tamaño y se
// guarda, así escribir es pegar dibujitos ya hechos (el marcador cambia sesenta veces por segundo).
'use strict';

// cada letra: filas desde lo alto de las mayúsculas (fila 0) hasta el final de los rabitos (fila 8)
const LF = (arriba, filas) => Array(arriba).fill('').concat(filas);
const LETRAS = {
  A: LF(0, ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#']),
  B: LF(0, ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.']),
  C: LF(0, ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.']),
  D: LF(0, ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.']),
  E: LF(0, ['#####', '#....', '#....', '####.', '#....', '#....', '#####']),
  F: LF(0, ['#####', '#....', '#....', '####.', '#....', '#....', '#....']),
  G: LF(0, ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####']),
  H: LF(0, ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#']),
  I: LF(0, ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###']),
  J: LF(0, ['..###', '...#.', '...#.', '...#.', '#..#.', '#..#.', '.##..']),
  K: LF(0, ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#']),
  L: LF(0, ['#....', '#....', '#....', '#....', '#....', '#....', '#####']),
  M: LF(0, ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#']),
  N: LF(0, ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#']),
  O: LF(0, ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']),
  P: LF(0, ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....']),
  Q: LF(0, ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#']),
  R: LF(0, ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#']),
  S: LF(0, ['.####', '#....', '#....', '.###.', '....#', '....#', '####.']),
  T: LF(0, ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..']),
  U: LF(0, ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']),
  V: LF(0, ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..']),
  W: LF(0, ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#']),
  X: LF(0, ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#']),
  Y: LF(0, ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..']),
  Z: LF(0, ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####']),
  a: LF(2, ['.###.', '....#', '.####', '#...#', '.####']),
  b: LF(0, ['#....', '#....', '####.', '#...#', '#...#', '#...#', '####.']),
  c: LF(2, ['.###', '#...', '#...', '#...', '.###']),
  d: LF(0, ['....#', '....#', '.####', '#...#', '#...#', '#...#', '.####']),
  e: LF(2, ['.###.', '#...#', '#####', '#....', '.###.']),
  f: LF(0, ['..##', '.#..', '###.', '.#..', '.#..', '.#..', '.#..']),
  g: LF(2, ['.####', '#...#', '#...#', '#...#', '.####', '....#', '.###.']),
  h: LF(0, ['#....', '#....', '####.', '#...#', '#...#', '#...#', '#...#']),
  i: LF(0, ['#', '.', '#', '#', '#', '#', '#']),
  j: LF(0, ['..#', '...', '..#', '..#', '..#', '..#', '..#', '#.#', '.#.']),
  k: LF(0, ['#...', '#...', '#..#', '#.#.', '##..', '#.#.', '#..#']),
  l: LF(0, ['#.', '#.', '#.', '#.', '#.', '#.', '.#']),
  m: LF(2, ['##.#.', '#.#.#', '#.#.#', '#.#.#', '#.#.#']),
  n: LF(2, ['####.', '#...#', '#...#', '#...#', '#...#']),
  o: LF(2, ['.###.', '#...#', '#...#', '#...#', '.###.']),
  p: LF(2, ['####.', '#...#', '#...#', '#...#', '####.', '#....', '#....']),
  q: LF(2, ['.####', '#...#', '#...#', '#...#', '.####', '....#', '....#']),
  r: LF(2, ['#.##', '##..', '#...', '#...', '#...']),
  s: LF(2, ['.###', '#...', '.##.', '...#', '###.']),
  t: LF(0, ['.#..', '.#..', '###.', '.#..', '.#..', '.#..', '..##']),
  u: LF(2, ['#...#', '#...#', '#...#', '#...#', '.####']),
  v: LF(2, ['#...#', '#...#', '#...#', '.#.#.', '..#..']),
  w: LF(2, ['#...#', '#...#', '#.#.#', '#.#.#', '.#.#.']),
  x: LF(2, ['#...#', '.#.#.', '..#..', '.#.#.', '#...#']),
  y: LF(2, ['#...#', '#...#', '#...#', '#...#', '.####', '....#', '.###.']),
  z: LF(2, ['#####', '...#.', '..#..', '.#...', '#####']),
  'ñ': LF(0, ['.##.#', '#..#.', '####.', '#...#', '#...#', '#...#', '#...#']),
  0: LF(0, ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.']),
  1: LF(0, ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###']),
  2: LF(0, ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####']),
  3: LF(0, ['####.', '....#', '....#', '.###.', '....#', '....#', '####.']),
  4: LF(0, ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.']),
  5: LF(0, ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.']),
  6: LF(0, ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.']),
  7: LF(0, ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...']),
  8: LF(0, ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.']),
  9: LF(0, ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.']),
  '.': LF(6, ['#']), ',': LF(6, ['.#', '#.']), ':': LF(3, ['#', '.', '.', '#']), ';': LF(3, ['.#', '..', '..', '.#', '#.']),
  '!': LF(0, ['#', '#', '#', '#', '#', '.', '#']), '¡': LF(2, ['#', '.', '#', '#', '#', '#', '#']),
  '?': LF(0, ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..']),
  '¿': LF(2, ['..#..', '.....', '..#..', '.##..', '#....', '#...#', '.###.']),
  '-': LF(3, ['###']), '−': LF(3, ['###']), '…': LF(6, ['#.#.#']), '+': LF(2, ['.#.', '###', '.#.']), '/': LF(0, ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....']),
  '%': LF(0, ['##..#', '##.#.', '...#.', '..#..', '.#...', '.#.##', '#..##']),
  '(': LF(0, ['.#', '#.', '#.', '#.', '#.', '#.', '.#']), ')': LF(0, ['#.', '.#', '.#', '.#', '.#', '.#', '#.']),
  "'": LF(0, ['#', '#']), '"': LF(0, ['#.#', '#.#']), '·': LF(3, ['#']), '×': LF(2, ['#...#', '.#.#.', '..#..', '.#.#.', '#...#']),
  '«': LF(2, ['..#.#', '.#.#.', '#.#..', '.#.#.', '..#.#']), '»': LF(2, ['#.#..', '.#.#.', '..#.#', '.#.#.', '#.#..']),
  'º': LF(0, ['.#.', '#.#', '.#.', '...', '###']), 'ª': LF(0, ['.##', '#.#', '.##', '...', '###']),
  '™': LF(0, ['###.#.#', '.#..###', '.#..#.#']), '€': LF(0, ['..###', '.#...', '####.', '.#...', '####.', '.#...', '..###']),
  '=': LF(2, ['###', '...', '###']), '*': LF(1, ['#.#', '.#.', '#.#']), '#': LF(1, ['.#.#.', '#####', '.#.#.', '#####', '.#.#.']),
  '<': LF(1, ['..#', '.#.', '#..', '.#.', '..#']), '>': LF(1, ['#..', '.#.', '..#', '.#.', '#..']), '_': LF(6, ['####']),
  '▲': LF(1, ['..#..', '.###.', '#####']), '▼': LF(2, ['#####', '.###.', '..#..']),
};
LETRAS['Ñ'] = LETRAS.N; LETRAS['ı'] = LF(2, ['#', '#', '#', '#', '#']);
// letras con tilde: la base y la marca encima (en las mayúsculas, dos filas por encima de la fila 0)
const TILDES = { 'á': 'a', 'é': 'e', 'í': 'ı', 'ó': 'o', 'ú': 'u', 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'ü': 'u', 'Ñ': 'N' };
const GLIFOS = {};
function glifo(ch) {
  if (GLIFOS[ch]) return GLIFOS[ch];
  const base = TILDES[ch], filas = (base ? LETRAS[base] : LETRAS[ch]) || LETRAS['?'];
  const w = filas.find(f => f.length).length, alto = filas.findIndex(f => f.length), pts = [];
  filas.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === '#') pts.push([i, j]); });
  if (base) {
    const m = Math.floor(w / 2), y0 = alto >= 2 ? alto - 2 : -2;
    if (ch === 'ü') { pts.push([m - 1, y0 + 1], [m + 1, y0 + 1]); } else if (ch === 'Ñ') { for (let i = 1; i < w - 1; i++) pts.push([i, -2]); }
    else if (ch === 'í') { pts.push([1, 0]); return (GLIFOS[ch] = { w: 2, pts }); }   // la i es tan estrecha que su tilde va al lado
    else { pts.push([Math.min(w - 1, m + 1), y0], [m, y0 + 1]); }
  }
  return (GLIFOS[ch] = { w, pts });
}
function anchoTextoPx(t, esc = 1) { let w = 0; for (const ch of t) w += (ch === ' ' ? 3 : glifo(ch).w) + 1; return Math.max(0, w - 1) * esc; }

// el dibujito de una letra con su color, su sombra (abajo a la derecha) o su borde, a un tamaño: se hace una vez y se guarda
const SELLOS_LETRA = new Map();
function selloLetra(ch, color, sombra, borde, esc) {
  const k = ch + color + (sombra || '') + '|' + (borde || '') + esc;
  let s = SELLOS_LETRA.get(k);
  if (s) return s;
  const g = glifo(ch), [c, x] = lienzo(g.w * esc + 2 + esc, 11 * esc + 2 + esc);
  const pon = (col, dx, dy, gordo) => { x.fillStyle = col; for (const [i, j] of g.pts) x.fillRect(1 + i * esc + dx - gordo, 1 + (j + 2) * esc + dy - gordo, esc + 2 * gordo, esc + 2 * gordo); };
  if (borde) pon(borde, 0, 0, 1);
  if (sombra) pon(sombra, esc, esc, 0);
  pon(color, 0, 0, 0);
  s = { c, w: g.w };
  SELLOS_LETRA.set(k, s);
  return s;
}
// escribe en (x, y) = arriba a la izquierda de las mayúsculas. al: 'izq', 'centro' o 'der'. Con `borde`, la letra lleva contorno.
function escribePx(ctx, t, x, y, color = '#ffffff', sombra = '#1c1028', al = 'izq', esc = 1, borde = null) {
  t = String(t);
  if (al === 'der') x -= anchoTextoPx(t, esc); else if (al === 'centro') x -= Math.floor(anchoTextoPx(t, esc) / 2);
  for (const ch of t) {
    if (ch === ' ') { x += 4 * esc; continue; }
    const s = selloLetra(ch, color, sombra, borde, esc);
    ctx.drawImage(s.c, x - 1, y - 2 * esc - 1);
    x += (s.w + 1) * esc;
  }
}
const escribeB = (ctx, t, x, y, color = '#ffffff', borde = '#1c1028', al = 'izq', esc = 1) => escribe(ctx, t, x, y, color, null, al, esc, borde);
// parte un texto en líneas que quepan en `ancho` píxeles
function lineas(t, ancho, esc = 1) {
  const sal = []; let lin = '';
  for (const pal of String(t).split(' ')) {
    const prueba = lin ? lin + ' ' + pal : pal;
    if (lin && anchoTexto(prueba, esc) > ancho) { sal.push(lin); lin = pal; } else lin = prueba;
  }
  if (lin) sal.push(lin);
  return sal;
}
// (las frases largas van con la letra de cuerpo, Baloo 2: letras-nuevas.js)
function escribeLineas(ctx, t, x, y, ancho, color, sombra, al = 'izq', salto = 11) {
  const antes = LETRA_CUERPO; LETRA_CUERPO = true;
  try {
    const ls = lineas(t, ancho);
    ls.forEach((l, i) => escribe(ctx, l, x, y + i * salto, color, sombra, al));
    return ls.length;
  } finally { LETRA_CUERPO = antes; }
}

/* ---------- letra pequeña (3 × 5): etiquetas y cifras ---------- */
const MINI = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'],
  4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'], 6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '##.'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'], G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..#', '..#', '..#', '#.#', '.#.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'], N: ['##.', '#.#', '#.#', '#.#', '#.#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['.#.', '#.#', '#.#', '##.', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#.#', '#.#', '###', '###', '#.#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
  '/': ['..#', '..#', '.#.', '#..', '#..'], '%': ['#.#', '..#', '.#.', '#..', '#.#'], '.': ['.', '.', '.', '.', '#'], ':': ['.', '#', '.', '#', '.'], ',': ['..', '..', '..', '.#', '#.'],
  'Ñ': ['###', '...', '##.', '#.#', '#.#'], '+': ['...', '.#.', '###', '.#.', '...'], '-': ['...', '...', '###', '...', '...'], '!': ['#', '#', '#', '.', '#'], '¡': ['#', '.', '#', '#', '#'],
  '?': ['##.', '..#', '.#.', '...', '.#.'], '¿': ['.#.', '...', '.#.', '#..', '.##'], 'º': ['##', '##', '..', '..', '..'], '™': ['###.#.#', '.#..###', '.#..#.#', '.......', '.......'],
  "'": ['#', '#', '.', '.', '.'], '(': ['.#', '#.', '#.', '#.', '.#'], ')': ['#.', '.#', '.#', '.#', '#.'], '€': ['.##', '##.', '#..', '##.', '.##'], '=': ['...', '###', '...', '###', '...'],
  '>': ['#..', '.#.', '..#', '.#.', '#..'], '<': ['..#', '.#.', '#..', '.#.', '..#'], '×': ['...', '#.#', '.#.', '#.#', '...'], '·': ['.', '.', '#', '.', '.'],
};
const SIN_TILDE = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ü': 'U' };
const miniDe = ch => MINI[ch] || MINI[SIN_TILDE[ch]] || MINI['-'];
function anchoMiniPx(t) { let w = 0; for (const ch of t) w += (ch === ' ' ? 2 : miniDe(ch)[0].length) + 1; return Math.max(0, w - 1); }
const SELLOS_MINI = new Map();
function selloMini(ch, color, sombra) {
  const k = ch + color + (sombra || '');
  let s = SELLOS_MINI.get(k);
  if (s) return s;
  const g = miniDe(ch), [c, x] = lienzo(g[0].length + 1, 6);
  const pon = (col, d) => { x.fillStyle = col; g.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === '#') x.fillRect(i + d, j + d, 1, 1); }); };
  if (sombra) pon(sombra, 1);
  pon(color, 0);
  s = { c, w: g[0].length };
  SELLOS_MINI.set(k, s);
  return s;
}
// la letra pequeña solo tiene mayúsculas: el texto se pasa a mayúsculas solo
function miniPx(ctx, t, x, y, color = '#ffffff', sombra = null, al = 'izq') {
  t = String(t).toUpperCase();
  if (al === 'der') x -= anchoMiniPx(t); else if (al === 'centro') x -= Math.floor(anchoMiniPx(t) / 2);
  for (const ch of t) {
    if (ch === ' ') { x += 3; continue; }
    const s = selloMini(ch, color, sombra);
    ctx.drawImage(s.c, x, y);
    x += s.w + 1;
  }
}

;
// Fans of Karts · LA LETRA DEL JUEGO: la de los botones de Fans of Rumble (Luckiest Guy, gorda y con contorno) para títulos, cifras y
// etiquetas, y Baloo 2 para las frases largas (escribeLineas). Se pinta en el lienzo grande de los menús (suelo.js), así se ve nítida.
// La letra de píxeles de antes (letras.js: escribePx, miniPx) queda para lo que es dibujo del mundo: las letras amarillas de KARTS,
// los carteles de las pistas y las fotos de la tienda (conLetraPixel). Las coordenadas son las de siempre (240 × 160) y (x, y) sigue
// siendo arriba a la izquierda de las mayúsculas, así no cambia nada de dónde va cada texto.
'use strict';

let LETRA_NUEVA = true, LETRA_CUERPO = false;
// pinta con la letra de píxeles lo que haga f (carteles, fotos, el título)
function conLetraPixel(f) { const a = LETRA_NUEVA; LETRA_NUEVA = false; try { return f(); } finally { LETRA_NUEVA = a; } }
const FAM_TITULO = '"Luckiest Guy", "Arial Black", Impact, sans-serif', FAM_CUERPO = '"Baloo 2", "Trebuchet MS", sans-serif';
// tamaño de la letra para que sus mayúsculas midan lo mismo que las de píxeles (7 de alto la normal, 5 la pequeña)
const tamLetra = (esc, cuerpo) => (cuerpo ? 10.6 : 9.4) * esc;
const TAM_MINI = 7.2;
const fuenteDe = (px, cuerpo) => (cuerpo ? '800 ' : '400 ') + px.toFixed(2) + 'px ' + (cuerpo ? FAM_CUERPO : FAM_TITULO);
const [, MEDIDOR] = lienzo(4, 4);
function midePx(t, px, cuerpo) { MEDIDOR.font = fuenteDe(px, cuerpo); return MEDIDOR.measureText(t).width; }

function anchoTexto(t, esc = 1) { return LETRA_NUEVA ? midePx(String(t), tamLetra(esc, LETRA_CUERPO), LETRA_CUERPO) : anchoTextoPx(t, esc); }
function anchoMini(t) { return LETRA_NUEVA ? midePx(String(t).toUpperCase(), TAM_MINI, false) : anchoMiniPx(t); }

// una línea de texto: contorno (borde) o sombra abajo a la derecha, y el color encima
function pintaLetra(ctx, t, x, y, px, cap, color, sombra, borde, al, cuerpo) {
  ctx.save();
  ctx.font = fuenteDe(px, cuerpo); ctx.textBaseline = 'alphabetic'; ctx.textAlign = al === 'der' ? 'right' : al === 'centro' ? 'center' : 'left';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  const by = y + cap;
  if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = Math.max(1.2, px * 0.2); ctx.strokeText(t, x, by); }
  else if (sombra) {
    const d = Math.max(0.6, px * 0.09);
    ctx.fillStyle = sombra; ctx.fillText(t, x + d, by + d);
    ctx.strokeStyle = sombra; ctx.lineWidth = Math.max(0.8, px * 0.12); ctx.strokeText(t, x, by);
  }
  ctx.fillStyle = color; ctx.fillText(t, x, by);
  ctx.restore();
}
function escribe(ctx, t, x, y, color = '#ffffff', sombra = '#1c1028', al = 'izq', esc = 1, borde = null) {
  if (!LETRA_NUEVA) { escribePx(ctx, t, x, y, color, sombra, al, esc, borde); return; }
  const px = tamLetra(esc, LETRA_CUERPO);
  pintaLetra(ctx, String(t), x, y, px, 7 * esc, color, sombra, borde, al, LETRA_CUERPO);
}
// la pequeña (etiquetas y cifras): siempre en mayúsculas, como antes
function mini(ctx, t, x, y, color = '#ffffff', sombra = null, al = 'izq') {
  if (!LETRA_NUEVA) { miniPx(ctx, t, x, y, color, sombra, al); return; }
  pintaLetra(ctx, String(t).toUpperCase(), x, y, TAM_MINI, 5, color, sombra, null, al, false);
}

;
// Fans of Karts (prototipo) · FOTOS DE MODELOS: los karts y los objetos se montan con piezas sencillas en 3D (bolas, cajas y conos)
// y se les hace una «foto» de pocos píxeles desde cada ángulo, con tres tonos por pieza y contorno oscuro. Así salen con el aspecto
// de los muñecos pre-renderizados de las consolas portátiles, y un mismo modelo vale para todos los giros y todos los tamaños.
//
// Una pieza:  { t: 'esf' | 'caja' | 'cono', c: [x, y, z], r: [...], g: [giro z, giro x, giro y] en grados, m: 'material', parte: n }
//   esf  → r = [radio x, radio y, radio z]            (bola o huevo)
//   caja → r = [medio ancho, medio largo, medio alto]
//   cono → r = [radio abajo, radio arriba, media altura]   (con los dos radios iguales es un cilindro; el eje es su z)
// El modelo mira hacia +y, la derecha es +x y arriba es +z. Las piezas con la misma `parte` no se separan con una línea.
'use strict';

const RAD = Math.PI / 180;
const LUZ_FOTO = (() => { const l = [-0.5, 0.68, 0.54], n = Math.hypot(...l); return l.map(v => v / n); })();   // arriba a la izquierda, algo de frente
let NLX = 0, NLY = 0, NLZ = 0;   // la normal de la última pieza tocada (en sus propias coordenadas)

// ---------- dónde corta un rayo a cada tipo de pieza (devuelve la distancia, o -1 si no la toca) ----------
function cortaEsf(p, ox, oy, oz, dx, dy, dz) {
  const a = p.r[0], b = p.r[1], c = p.r[2];
  const qx = ox / a, qy = oy / b, qz = oz / c, ex = dx / a, ey = dy / b, ez = dz / c;
  const A = ex * ex + ey * ey + ez * ez, B = qx * ex + qy * ey + qz * ez, C = qx * qx + qy * qy + qz * qz - 1;
  const D = B * B - A * C;
  if (D < 0) return -1;
  const t = (-B - Math.sqrt(D)) / A;
  NLX = (ox + t * dx) / (a * a); NLY = (oy + t * dy) / (b * b); NLZ = (oz + t * dz) / (c * c);
  return t;
}
// el tramo de un rayo dentro de la losa de un eje de la caja: deja en LOSA_A y LOSA_B dónde entra y sale y en LOSA_S el signo de la cara de entrada.
// Devuelve 1 si el rayo cruza la losa, 0 si va paralelo dentro de ella y -1 si va paralelo y fuera
let LOSA_A = 0, LOSA_B = 0, LOSA_S = 1;
function losaDeEje(r, o, d) {
  if (d <= 1e-9 && d >= -1e-9) return o > r || o < -r ? -1 : 0;
  LOSA_A = (-r - o) / d; LOSA_B = (r - o) / d; LOSA_S = -1;
  if (LOSA_A > LOSA_B) { const x = LOSA_A; LOSA_A = LOSA_B; LOSA_B = x; LOSA_S = 1; }
  return 1;
}
function cortaCaja(p, ox, oy, oz, dx, dy, dz) {
  const o = [ox, oy, oz], d = [dx, dy, dz];
  let t0 = -1e9, t1 = 1e9, eje = 0, signo = 1;
  for (let e = 0; e < 3; e++) {
    const cruza = losaDeEje(p.r[e], o[e], d[e]);
    if (cruza < 0) return -1;
    if (!cruza) continue;
    if (e === 0) { t0 = LOSA_A; signo = LOSA_S; t1 = LOSA_B; continue; }
    if (LOSA_A > t0) { t0 = LOSA_A; eje = e; signo = LOSA_S; }
    if (LOSA_B < t1) t1 = LOSA_B;
    if (t0 > t1) return -1;
  }
  NLX = eje === 0 ? signo : 0; NLY = eje === 1 ? signo : 0; NLZ = eje === 2 ? signo : 0;
  return t0;
}
// el mejor corte de un rayo con un cono: t, y la normal en CONO_N
let CONO_T = 1e9; const CONO_N = [0, 0, 0];
function ponCorteCono(t, nx, ny, nz) { CONO_T = t; CONO_N[0] = nx; CONO_N[1] = ny; CONO_N[2] = nz; }
function cortaLadoCono(ox, oy, oz, dx, dy, dz, h, rm, k) {
  const ro = rm + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * ro, C = ox * ox + oy * oy - ro * ro;
  if (A <= 1e-9 && A >= -1e-9) return;
  const D = B * B - A * C;
  if (D < 0) return;
  const q = Math.sqrt(D);
  for (const t of [(-B - q) / A, (-B + q) / A]) {
    const z = oz + t * dz, rz = rm + k * z;
    if (t < CONO_T && z >= -h && z <= h && rz >= 0) ponCorteCono(t, ox + t * dx, oy + t * dy, -k * rz);
  }
}
function cortaTapasCono(ox, oy, oz, dx, dy, dz, h, rm, k) {
  if (dz <= 1e-9 && dz >= -1e-9) return;
  let t = (h - oz) / dz, x = ox + t * dx, y = oy + t * dy, rz = rm + k * h;
  if (t < CONO_T && x * x + y * y <= rz * rz) ponCorteCono(t, 0, 0, 1);
  t = (-h - oz) / dz; x = ox + t * dx; y = oy + t * dy; rz = rm - k * h;
  if (t < CONO_T && x * x + y * y <= rz * rz) ponCorteCono(t, 0, 0, -1);
}
function cortaCono(p, ox, oy, oz, dx, dy, dz) {
  const h = p.r[2], rm = (p.r[0] + p.r[1]) / 2, k = (p.r[1] - p.r[0]) / (2 * h);
  ponCorteCono(1e9, 0, 0, 0);
  cortaLadoCono(ox, oy, oz, dx, dy, dz, h, rm, k);
  cortaTapasCono(ox, oy, oz, dx, dy, dz, h, rm, k);
  if (CONO_T > 1e8) return -1;
  NLX = CONO_N[0]; NLY = CONO_N[1]; NLZ = CONO_N[2];
  return CONO_T;
}
const CORTA = { esf: cortaEsf, caja: cortaCaja, cono: cortaCono };

// ---------- preparar un modelo: cada pieza con su giro ya calculado y los colores de cada material ----------
function preparaModelo(piezas, mats) {
  const nombres = Object.keys(mats), paleta = [], plano = [], brillo = [];
  for (const n of nombres) {
    const m = typeof mats[n] === 'string' ? { c: mats[n] } : mats[n], t = tonos(m.c, m.fuerza === undefined ? 1 : m.fuerza);
    paleta.push([u32(m.s || t[0]), u32(m.c), u32(m.l || t[2]), u32(m.b || mezcla(m.l || t[2], '#ffffff', 0.7)), u32(mezcla(m.s || t[0], OLK, 0.6))]);
    plano.push(!!m.plano); brillo.push(!!m.brillo);
  }
  const lista = piezas.map((p, i) => {
    const g = p.g || [0, 0, 0], cz = Math.cos(g[0] * RAD), sz = Math.sin(g[0] * RAD), cx = Math.cos(g[1] * RAD), sx = Math.sin(g[1] * RAD), cy = Math.cos(g[2] * RAD), sy = Math.sin(g[2] * RAD);
    const R = [cz * cy - sz * sx * sy, -sz * cx, cz * sy + sz * sx * cy, sz * cy + cz * sx * sy, cz * cx, sz * sy - cz * sx * cy, -cx * sy, sx, cx * cy];
    const mi = nombres.indexOf(p.m);
    if (mi < 0) throw new Error('material desconocido: ' + p.m);
    const e = p.t === 'cono' ? [Math.max(p.r[0], p.r[1]), Math.max(p.r[0], p.r[1]), p.r[2]] : p.r;
    return { t: p.t, c: p.c, r: p.r, e, R, mi, corta: CORTA[p.t], parte: p.parte === undefined ? 1000 + i : p.parte, liso: !!p.liso };
  });
  return { lista, paleta, plano, brillo };
}

let FOTO_Z = new Float32Array(0), FOTO_ID = new Int16Array(0), FOTO_PARTE = new Int16Array(0);
// La foto: o = { w, h, ax, ay (dónde cae el punto [0,0,0] del modelo), esc (píxeles por unidad), giro (0 = visto por detrás, en radianes),
// incl (cuánto se mira desde arriba, en radianes), muestras (2 = cada píxel se decide con 4 puntos), contorno, lineas }
// Devuelve los colores (un número por píxel; 0 = transparente).
// los ejes de la cámara, el tamaño de la foto (con las muestras) y los buffers de profundidad, color y parte
function preparaFoto(o, n) {
  const W = o.w * n, H = o.h * n, sr = Math.sin(o.giro), cr = Math.cos(o.giro), sp = Math.sin(o.incl), cp = Math.cos(o.incl);
  if (FOTO_Z.length < W * H) { FOTO_Z = new Float32Array(W * H); FOTO_ID = new Int16Array(W * H); FOTO_PARTE = new Int16Array(W * H); }
  FOTO_Z.fill(1e9, 0, W * H); FOTO_ID.fill(-1, 0, W * H);
  return { W, H, esc: o.esc * n, ax: o.ax * n, ay: o.ay * n, K: 400, V: [sr * cp, cr * cp, -sp], Rr: [cr, -sr, 0], U: [sr * sp, cr * sp, cp], zb: FOTO_Z, id: FOTO_ID, pa: FOTO_PARTE };
}
// dónde cae una pieza en la foto: la cámara y los ejes vistos desde la pieza, y el trozo de foto que ocupa (null si cae fuera)
function proyectaPieza(p, G) {
  const { V, Rr, U, esc, ax, ay, W, H } = G, R = p.R, c = p.c;
  const d0 = V[0] * R[0] + V[1] * R[3] + V[2] * R[6], d1 = V[0] * R[1] + V[1] * R[4] + V[2] * R[7], d2 = V[0] * R[2] + V[1] * R[5] + V[2] * R[8];
  const r0 = Rr[0] * R[0] + Rr[1] * R[3], r1 = Rr[0] * R[1] + Rr[1] * R[4], r2 = Rr[0] * R[2] + Rr[1] * R[5];
  const u0 = U[0] * R[0] + U[1] * R[3] + U[2] * R[6], u1 = U[0] * R[1] + U[1] * R[4] + U[2] * R[7], u2 = U[0] * R[2] + U[1] * R[5] + U[2] * R[8];
  // el trozo de foto que ocupa: su centro y lo que se extiende a lo ancho y a lo alto
  const px = c[0] * Rr[0] + c[1] * Rr[1], py = c[0] * U[0] + c[1] * U[1] + c[2] * U[2];
  const ea = p.e[0], eb = p.e[1], ec = p.e[2];
  const mw = p.t === 'esf' ? Math.sqrt(ea * ea * r0 * r0 + eb * eb * r1 * r1 + ec * ec * r2 * r2) : ea * Math.abs(r0) + eb * Math.abs(r1) + ec * Math.abs(r2);
  const mh = p.t === 'esf' ? Math.sqrt(ea * ea * u0 * u0 + eb * eb * u1 * u1 + ec * ec * u2 * u2) : ea * Math.abs(u0) + eb * Math.abs(u1) + ec * Math.abs(u2);
  const i0 = Math.max(0, Math.floor(ax + (px - mw) * esc)), i1 = Math.min(W - 1, Math.ceil(ax + (px + mw) * esc));
  const j0 = Math.max(0, Math.floor(ay - (py + mh) * esc)), j1 = Math.min(H - 1, Math.ceil(ay - (py - mh) * esc));
  return i0 > i1 || j0 > j1 ? null : { R, c, d0, d1, d2, r0, r1, r2, u0, u1, u2, i0, i1, j0, j1 };
}
// el tono (0 sombra, 1 medio, 2 luz, 3 brillo) según lo que mira la superficie a la luz
function tonoDe(l0, l1, l2, plano, brillo, uLuz, uSombra) {
  if (plano) return 1;
  const luz = (NLX * l0 + NLY * l1 + NLZ * l2) / (Math.sqrt(NLX * NLX + NLY * NLY + NLZ * NLZ) || 1);
  return luz > uLuz ? (brillo && luz > 0.9 ? 3 : 2) : luz > uSombra ? 1 : 0;
}
// pinta una pieza en los buffers: para cada punto de su trozo de foto, si la toca y queda más cerca que lo que había, se queda con su color y su parte
function rellenaPieza(mod, p, G, Q) {
  const { V, Rr, U, esc, ax, ay, W, K, zb, id, pa } = G, { R, c, d0, d1, d2, r0, r1, r2, u0, u1, u2, i0, i1, j0, j1 } = Q;
  const cl0 = c[0] * R[0] + c[1] * R[3] + c[2] * R[6], cl1 = c[0] * R[1] + c[1] * R[4] + c[2] * R[7], cl2 = c[0] * R[2] + c[1] * R[5] + c[2] * R[8];
  const bx = -d0 * K - cl0, by = -d1 * K - cl1, bz = -d2 * K - cl2;
  const plano = mod.plano[p.mi], brillo = mod.brillo[p.mi], corta = p.corta, base = p.mi * 4, parte = p.parte, uLuz = p.liso ? 0.72 : 0.6, uSombra = p.liso ? -0.2 : 0.1;
  // la luz, pasada también a las coordenadas de la pieza (así cada punto solo necesita una cuenta)
  const lmx = Rr[0] * LUZ_FOTO[0] + U[0] * LUZ_FOTO[1] - V[0] * LUZ_FOTO[2], lmy = Rr[1] * LUZ_FOTO[0] + U[1] * LUZ_FOTO[1] - V[1] * LUZ_FOTO[2], lmz = U[2] * LUZ_FOTO[1] - V[2] * LUZ_FOTO[2];
  const l0 = lmx * R[0] + lmy * R[3] + lmz * R[6], l1 = lmx * R[1] + lmy * R[4] + lmz * R[7], l2 = lmx * R[2] + lmy * R[5] + lmz * R[8];
  for (let j = j0; j <= j1; j++) {
    const Y = (ay - (j + 0.5)) / esc, fx = bx + u0 * Y, fy = by + u1 * Y, fz = bz + u2 * Y;
    for (let i = i0; i <= i1; i++) {
      const X = (i + 0.5 - ax) / esc;
      const t = corta(p, fx + r0 * X, fy + r1 * X, fz + r2 * X, d0, d1, d2);
      const k = j * W + i;
      if (t < 0 || t >= zb[k]) continue;
      zb[k] = t;
      id[k] = base + tonoDe(l0, l1, l2, plano, brillo, uLuz, uSombra); pa[k] = parte;
    }
  }
}
// los votos de las n×n muestras de una casilla: cuántas están llenas y cuántos colores distintos hay (votos y cuenta se rellenan)
function votaCasilla(G, i, j, n, votos, cuenta) {
  let llenos = 0, distintos = 0;
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
    const v = G.id[(j * n + b) * G.W + i * n + a];
    if (v < 0) continue;
    llenos++;
    let q = 0; while (q < distintos && votos[q] !== v) q++;
    if (q === distintos) { votos[q] = v; cuenta[q] = 0; distintos++; }
    cuenta[q]++;
  }
  return { llenos, distintos };
}
// de las muestras a los píxeles: se queda el color que más se repite si al menos la mitad de la casilla está tapada
function bajaAPixeles(G, o, n) {
  const w = o.w, h = o.h, col = new Int16Array(w * h).fill(-1), prof = new Float32Array(w * h), parte = new Int16Array(w * h);
  const minimo = n === 1 ? 1 : n === 2 ? 2 : 4, votos = new Int16Array(n * n), cuenta = new Uint8Array(n * n);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const { llenos, distintos } = votaCasilla(G, i, j, n, votos, cuenta);
    if (llenos < minimo) continue;
    let m = 0; for (let q = 1; q < distintos; q++) if (cuenta[q] > cuenta[m]) m = q;
    const v = votos[m]; let z = 1e9, pt = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const k = (j * n + b) * G.W + i * n + a; if (G.id[k] === v && G.zb[k] < z) { z = G.zb[k]; pt = G.pa[k]; } }
    col[j * w + i] = v; prof[j * w + i] = z; parte[j * w + i] = pt;
  }
  return { w, h, col, prof, parte };
}
// líneas entre piezas: donde una pieza tapa a otra que queda bastante más lejos, el borde de la de detrás se oscurece
function dibujaLineas(sal, mod, X, umbral) {
  const { w, h, col, prof, parte } = X;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i; if (col[k] < 0) continue;
    const z = prof[k] - umbral, pt = parte[k], tapa = q => col[q] >= 0 && parte[q] !== pt && prof[q] < z;
    if ((i > 0 && tapa(k - 1)) || (i < w - 1 && tapa(k + 1)) || (j > 0 && tapa(k - w)) || (j < h - 1 && tapa(k + w))) sal[k] = mod.paleta[col[k] >> 2][(col[k] & 3) === 0 ? 4 : 0];
  }
}
// el vecino (izquierda, derecha, arriba, abajo, por ese orden) que tiene color, o -1
function vecinoLleno(col, i, j, w, h) {
  const k = j * w + i;
  if (i > 0 && col[k - 1] >= 0) return k - 1;
  if (i < w - 1 && col[k + 1] >= 0) return k + 1;
  if (j > 0 && col[k - w] >= 0) return k - w;
  return j < h - 1 && col[k + w] >= 0 ? k + w : -1;
}
// contorno: un píxel oscuro (con algo del color de la pieza) alrededor de la silueta
function dibujaContorno(sal, mod, X) {
  const { w, h, col } = X;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (col[j * w + i] >= 0) continue;
    const q = vecinoLleno(col, i, j, w, h);
    if (q >= 0) sal[j * w + i] = mod.paleta[col[q] >> 2][4];
  }
}
function fotoModelo(mod, o) {
  const n = o.muestras || 2, G = preparaFoto(o, n);
  for (const p of mod.lista) { const Q = proyectaPieza(p, G); if (Q) rellenaPieza(mod, p, G, Q); }
  const X = bajaAPixeles(G, o, n), sal = new Uint32Array(X.w * X.h), umbral = o.lineas === undefined ? 2.2 : o.lineas;
  for (let k = 0; k < X.w * X.h; k++) if (X.col[k] >= 0) sal[k] = mod.paleta[X.col[k] >> 2][X.col[k] & 3];
  if (umbral > 0) dibujaLineas(sal, mod, X, umbral);
  if (o.contorno !== false) dibujaContorno(sal, mod, X);
  return sal;
}

// ---------- una figura: un modelo fotografiado desde `angs` ángulos y a varios tamaños (cada tamaño, una tira de fotos) ----------
// def = { piezas, mats, medio (media anchura, en unidades), alto (por encima del suelo), bajo (por debajo), angs, incl }
// Los tamaños van bajando poco a poco (RAZON_NIVEL): de lejos se usa una foto más pequeña en vez de encoger la grande, y así
// los contornos no se rompen.
const RAZON_NIVEL = 0.88, EXTRA_FOTO = 6;      // EXTRA_FOTO: tamaños más grandes que el de siempre (para la imagen HD)
class Figura {
  constructor(def) {
    this.def = def; this.mod = preparaModelo(def.piezas, def.mats);
    this.angs = def.angs || 1; this.incl = (def.incl === undefined ? 20 : def.incl) * RAD;
    this.niveles = [];
  }
  // la tira de fotos de un tamaño: esc = píxeles por unidad. Se puede hacer de golpe (tira) o poco a poco, una foto cada vez
  // (empieza y luego sigue hasta que devuelva true), para repartir el trabajo entre fotogramas.
  empieza(esc) {
    const d = this.def, w = 2 * Math.ceil(d.medio * esc) + 2, arriba = Math.ceil(d.alto * esc) + 1, h = arriba + Math.ceil((d.bajo || 0) * esc) + 1;
    const [c, x] = lienzo(w * this.angs, h);
    return { c, w, h, ax: w / 2, ay: arriba, esc, x, img: x.createImageData(w * this.angs, h), hechas: 0 };
  }
  sigue(t) {
    const d = this.def, w = t.w, h = t.h, a = t.hechas, px = new Uint32Array(t.img.data.buffer);
    const f = fotoModelo(this.mod, { w, h, ax: t.ax, ay: t.ay, esc: t.esc, giro: (a / this.angs) * TAU + (d.giro0 || 0), incl: this.incl, muestras: t.esc < 1.2 ? 3 : 2, contorno: d.contorno, lineas: t.esc < 1.6 ? 0 : d.lineas });
    for (let j = 0; j < h; j++) px.set(f.subarray(j * w, j * w + w), j * w * this.angs + a * w);
    if (++t.hechas < this.angs) return false;
    t.x.putImageData(t.img, 0, 0); t.x = null; t.img = null;
    return true;
  }
  tira(esc) { const t = this.empieza(esc); while (!this.sigue(t)) { /* una foto más */ } return t; }
  // el tamaño que más se acerca a `esc` (píxeles por unidad); `base` es el del nivel 0
  // (los niveles se guardan desplazados EXTRA_FOTO: el hueco 0 es el más grande de la HD; el EXTRA_FOTO, el de siempre)
  // Las grandes de la HD no se hacen de golpe (tardan): se piden a la cola de fotos y, mientras, se amplía la mayor que ya haya.
  nivel(esc, base) {
    const k = limita(Math.round(Math.log(esc / base) / Math.log(RAZON_NIVEL)), CAL === 2 ? -EXTRA_FOTO : 0, 26), i = k + EXTRA_FOTO;
    if (this.niveles[i]) return this.niveles[i];
    if (k < 0) {
      if (!this.pedidas) this.pedidas = new Set();
      if (!this.pedidas.has(k)) { this.pedidas.add(k); COLA_FOTOS.push([this, k, base * Math.pow(RAZON_NIVEL, k)]); }
      for (let j = i + 1; j <= EXTRA_FOTO; j++) if (this.niveles[j]) return this.niveles[j];
    }
    return (this.niveles[i] = this.tira(base * Math.pow(RAZON_NIVEL, k)));
  }
  listo(k) { return !!this.niveles[k + EXTRA_FOTO]; }
  // pinta la figura con el punto del suelo en (x, y); ang = giro respecto a la cámara (0 = de espaldas)
  pinta(ctx, x, y, esc, base, ang) {
    const t = this.nivel(esc, base), a = ((Math.round((ang / TAU) * this.angs) % this.angs) + this.angs) % this.angs;
    if (esc > t.esc * 1.06) {   // más cerca que la foto que hay: se amplía
      const f = esc / t.esc, w = Math.round(t.w * f), h = Math.round(t.h * f);
      ctx.drawImage(t.c, a * t.w, 0, t.w, t.h, Math.round(x - t.ax * f), Math.round(y - t.ay * f), w, h);
    } else ctx.drawImage(t.c, a * t.w, 0, t.w, t.h, Math.round(x - t.ax), Math.round(y - t.ay), t.w, t.h);
  }
}

;
// Fans of Karts (prototipo) · LOS MODELOS DE LOS PILOTOS: cada uno con su kart, montados con las piezas de modelos.js y con los
// colores de sus dibujos en Fans of Rumble (core/js/serie/arte). El kart mira hacia +y; las medidas van en unidades de pista
// (un kart mide unas 10 de ancho). Los seis líderes son jugables; SurvivalBot y el CEO de Microblizz solo los lleva la máquina.
'use strict';

const ESF = (c, r, m, x = {}) => ({ t: 'esf', c, r, m, ...x });
const BLOQUE = (c, r, m, x = {}) => ({ t: 'caja', c, r, m, ...x });
const CONO = (c, r, m, x = {}) => ({ t: 'cono', c, r, m, ...x });
const EJE_X = [0, 0, 90], EJE_Y = [0, 90, 0];   // giros que tumban un cono para que su eje vaya de lado o a lo largo

// el kart de todos: ruedas, chasis, morro, motor y asiento. o = { morro: 'redondo' | 'plano' | 'punta', escape: true }
function kartBase(o = {}) {
  const p = [];
  for (const [x, y, r, a] of [[-3.95, -3.5, 1.75, 0.95], [3.95, -3.5, 1.75, 0.95], [-3.75, 4.1, 1.5, 0.85], [3.75, 4.1, 1.5, 0.85]]) {
    p.push(CONO([x, y, r], [r, r, a], 'rueda', { g: EJE_X, parte: 1 }));
    p.push(CONO([x + Math.sign(x) * a, y, r], [r * 0.5, r * 0.42, 0.14], 'llanta', { g: EJE_X, parte: 1 }));
  }
  p.push(BLOQUE([0, 0.2, 2.0], [2.5, 4.9, 0.85], 'kart', { parte: 2 }));
  p.push(ESF([-2.5, -0.4, 2.1], [1.25, 3.3, 0.95], 'kart', { parte: 2 }), ESF([2.5, -0.4, 2.1], [1.25, 3.3, 0.95], 'kart', { parte: 2 }));
  if (o.morro === 'plano') p.push(BLOQUE([0, 5.3, 2.1], [2.3, 0.9, 0.95], 'kart', { parte: 2 }));
  else if (o.morro === 'punta') p.push(CONO([0, 5.9, 2.1], [1.9, 0.5, 1.5], 'kart', { g: [0, -90, 0], parte: 2 }));
  else p.push(ESF([0, 5.0, 2.15], [2.2, 2.3, 1.05], 'kart', { parte: 2 }));
  p.push(BLOQUE([0, 2.6, 2.95], [1.7, 1.5, 0.25], 'raya', { parte: 2 }));                     // la franja del capó
  p.push(BLOQUE([0, 6.5, 1.5], [3.0, 0.4, 0.5], 'raya', { parte: 3 }));                       // parachoques de delante
  p.push(BLOQUE([0, -5.3, 1.6], [3.1, 0.4, 0.55], 'raya', { parte: 3 }));                     // y de detrás
  p.push(BLOQUE([0, -4.3, 3.0], [2.1, 1.0, 1.05], 'motor', { parte: 4 }));
  if (o.escape !== false) for (const x of [-1.2, 1.2]) p.push(CONO([x, -5.7, 3.3], [0.5, 0.62, 0.8], 'tubo', { g: EJE_Y, parte: 4 }));
  p.push(BLOQUE([0, -2.75, 4.0], [1.9, 0.45, 1.7], 'asiento', { parte: 5 }));
  p.push(CONO([0, 2.15, 3.75], [0.95, 0.95, 0.16], 'rueda', { g: [0, 62, 0], parte: 6 }));  // el volante
  return p;
}
// el cuerpo del piloto: tronco, brazos hacia el volante y manos
function cuerpo(m, mano, o = {}) {
  const a = o.ancho || 1;
  return [
    ESF([0, -1.15, 4.9], [2.05 * a, 1.65, 2.3], m, { parte: 10 }),
    ESF([-2.0 * a, 0.3, 4.9], [0.85, 1.9, 0.85], o.brazo || m, { g: [-14, 14, 0], parte: 11 }), ESF([2.0 * a, 0.3, 4.9], [0.85, 1.9, 0.85], o.brazo || m, { g: [14, 14, 0], parte: 11 }),
    ESF([-1.25, 2.0, 4.25], [0.7, 0.7, 0.7], mano, { parte: 11 }), ESF([1.25, 2.0, 4.25], [0.7, 0.7, 0.7], mano, { parte: 11 }),
  ];
}
const RUEDAS = { rueda: { c: '#3a3446', s: '#1c1028', l: '#5b556b' }, llanta: '#c3cbe0', tubo: { c: '#9aa5ba', brillo: true }, motor: { c: '#4a4e66', brillo: true } };

const MODELOS = {
  // ---------- CrazyBunny (Animales Locos): conejo blanco con corona, capa naranja y el kart-zanahoria ----------
  bunny: () => ({
    mats: { ...RUEDAS, kart: '#ff8a1f', raya: '#ffcb3d', asiento: '#8b5530', pelo: { c: '#f7f3ff', s: '#b9aee0', l: '#ffffff' }, rosa: '#ffb3cf', capa: '#ff7a1a', oro: { c: '#ffcb3d', brillo: true }, hoja: '#5cc23a', ojo: { c: '#ffffff', plano: true }, espiral: { c: '#8a2bff', plano: true }, negro: { c: '#1c1028', plano: true }, boca: { c: '#5a1530', plano: true }, nariz: { c: '#ff7aa8', plano: true }, joya: { c: '#ff4b5c', plano: true } },
    piezas: [
      ...kartBase({ morro: 'punta', escape: false }),
      // las hojas de la zanahoria, en la parte de atrás
      ESF([-1.1, -5.6, 4.6], [0.6, 0.6, 1.5], 'hoja', { g: [0, -28, -14], parte: 7 }), ESF([1.1, -5.6, 4.6], [0.6, 0.6, 1.5], 'hoja', { g: [0, -28, 14], parte: 7 }), ESF([0, -5.9, 4.9], [0.6, 0.6, 1.7], 'hoja', { g: [0, -36, 0], parte: 7 }),
      ...cuerpo('pelo', 'pelo'),
      BLOQUE([0, -2.3, 5.0], [2.3, 0.3, 2.3], 'capa', { g: [0, -12, 0], parte: 12 }), ESF([0, -1.2, 6.5], [2.3, 1.95, 0.75], 'capa', { parte: 12 }),
      ESF([0, -0.85, 8.6], [2.95, 2.8, 2.7], 'pelo', { parte: 20, liso: true }),
      ESF([-1.9, 0.6, 7.6], [1.0, 0.9, 0.8], 'pelo', { parte: 20, liso: true }), ESF([1.9, 0.6, 7.6], [1.0, 0.9, 0.8], 'pelo', { parte: 20, liso: true }),   // mofletes
      // orejas: la izquierda tiesa y la derecha doblada
      ESF([-1.35, -1.1, 12.6], [0.85, 0.6, 2.7], 'pelo', { g: [0, 0, -7], parte: 21 }), ESF([-1.35, -0.62, 12.6], [0.42, 0.3, 2.0], 'rosa', { g: [0, 0, -7], parte: 21 }),
      ESF([1.3, -1.1, 11.9], [0.85, 0.6, 1.9], 'pelo', { g: [0, 0, 10], parte: 22 }), ESF([2.55, -1.1, 13.5], [0.8, 0.58, 1.6], 'pelo', { g: [0, 0, 68], parte: 22 }),
      ESF([1.3, -0.62, 11.9], [0.4, 0.3, 1.4], 'rosa', { g: [0, 0, 10], parte: 22 }),
      // corona
      CONO([-0.1, -0.9, 11.25], [1.25, 1.4, 0.42], 'oro', { parte: 23 }),
      ...[[-1.0, -0.9], [0.0, -0.1], [0.9, -0.9], [0.0, -1.8]].map(([x, y]) => CONO([x - 0.1, y, 12.0], [0.42, 0.05, 0.42], 'oro', { parte: 23 })),
      ESF([-0.1, 0.45, 11.25], [0.32, 0.25, 0.3], 'joya', { parte: 23 }),
      // cara: el ojo en espiral, el otro, la nariz y los dientes
      ESF([-1.25, 1.55, 9.0], [0.95, 0.5, 1.0], 'ojo', { parte: 20 }), ESF([-1.25, 1.95, 9.0], [0.55, 0.25, 0.58], 'espiral', { parte: 20 }), ESF([-1.25, 2.12, 9.0], [0.24, 0.15, 0.25], 'ojo', { parte: 20 }),
      ESF([1.3, 1.5, 9.1], [1.0, 0.5, 1.1], 'ojo', { parte: 20 }), ESF([1.45, 1.92, 9.15], [0.36, 0.2, 0.4], 'negro', { parte: 20 }),
      ESF([0, 2.05, 8.05], [0.36, 0.25, 0.26], 'nariz', { parte: 20 }),
      ESF([0, 1.75, 7.25], [1.25, 0.5, 0.52], 'boca', { parte: 20 }), BLOQUE([0, 2.18, 7.4], [0.5, 0.12, 0.34], 'ojo', { parte: 20 }),
    ],
  }),
  // ---------- StreamKing (Streamers): corona, cascos con luces, sudadera morada y capa rosa ----------
  twitchking: () => ({
    mats: { ...RUEDAS, kart: '#8b5cf6', raya: '#f472b6', asiento: '#2b2d3a', sudadera: '#8b5cf6', capa: '#e11d74', piel: { c: '#f1c27d', s: '#c98a52', l: '#ffe0b0' }, pelo: '#5b3a26', cascos: '#2b2d3a', luz: { c: '#22e3ff', plano: true }, oro: { c: '#ffcb3d', brillo: true }, rojo: { c: '#ff3348', plano: true }, negro: { c: '#1c1028', plano: true }, blanco: { c: '#ffffff', plano: true }, movil: '#a855f7' },
    piezas: [
      ...kartBase({ morro: 'redondo' }),
      // el palo selfi con el móvil, a un lado
      CONO([3.3, -3.6, 6.2], [0.16, 0.16, 3.2], 'oro', { g: [0, 0, 6], parte: 7 }), BLOQUE([3.65, -3.6, 9.9], [0.95, 0.22, 0.65], 'movil', { parte: 7 }), ESF([3.65, -3.35, 9.9], [0.38, 0.12, 0.36], 'blanco', { parte: 7 }),
      BLOQUE([0, -5.75, 2.9], [0.9, 0.12, 0.45], 'rojo', { parte: 4 }),   // el piloto rojo de EN DIRECTO
      ...cuerpo('sudadera', 'piel'),
      BLOQUE([0, -2.3, 5.0], [2.3, 0.3, 2.3], 'capa', { g: [0, -12, 0], parte: 12 }), ESF([0, -1.2, 6.5], [2.3, 1.95, 0.75], 'capa', { parte: 12 }),
      BLOQUE([0, 0.5, 5.3], [0.95, 0.2, 0.45], 'rojo', { parte: 10 }),
      ESF([0, -0.85, 8.6], [2.8, 2.7, 2.65], 'piel', { parte: 20, liso: true }),
      ESF([0, -1.25, 9.25], [2.95, 2.8, 2.35], 'pelo', { parte: 20 }), ESF([0.5, 0.9, 10.4], [1.9, 1.3, 0.95], 'pelo', { g: [0, 0, -8], parte: 20 }),   // el pelo y el flequillo
      // cascos: el arco y las dos orejeras con su luz
      ...[-72, -48, -24, 0, 24, 48, 72].map(a => ESF([Math.sin(a * RAD) * 3.05, -1.0, 8.75 + Math.cos(a * RAD) * 2.95], [0.52, 0.6, 0.52], 'cascos', { parte: 24 })),
      ESF([-3.05, -0.95, 8.5], [0.75, 1.15, 1.35], 'cascos', { parte: 24 }), ESF([3.05, -0.95, 8.5], [0.75, 1.15, 1.35], 'cascos', { parte: 24 }),
      ESF([-3.7, -0.95, 8.5], [0.25, 0.45, 0.5], 'luz', { parte: 24 }), ESF([3.7, -0.95, 8.5], [0.25, 0.45, 0.5], 'luz', { parte: 24 }),
      CONO([2.2, 0.9, 7.35], [0.16, 0.16, 1.1], 'cascos', { g: [58, 90, 0], parte: 24 }), ESF([1.3, 1.9, 7.3], [0.38, 0.38, 0.38], 'negro', { parte: 24 }),   // el micro
      // corona
      CONO([0, -1.0, 11.75], [1.45, 1.6, 0.42], 'oro', { parte: 23 }),
      ...[[-1.2, -1.0], [0, -0.1], [1.2, -1.0], [0, -1.9]].map(([x, y]) => CONO([x, y, 12.55], [0.45, 0.05, 0.45], 'oro', { parte: 23 })),
      ESF([0, 0.55, 11.75], [0.32, 0.25, 0.3], 'rojo', { parte: 23 }),
      // cara: un ojo guiñado, el otro abierto y la sonrisa
      BLOQUE([-1.15, 1.72, 8.75], [0.62, 0.12, 0.16], 'negro', { parte: 20 }), ESF([1.2, 1.7, 8.8], [0.42, 0.25, 0.5], 'negro', { parte: 20 }),
      ESF([0.1, 1.72, 7.55], [1.05, 0.4, 0.42], 'blanco', { parte: 20 }),
    ],
  }),
  // ---------- EpicChampion (Héroes): armadura dorada, casco con penacho rojo, capa azul y escudo a la espalda ----------
  epicchampion: () => ({
    mats: { ...RUEDAS, kart: '#f5f3ee', raya: '#ffcb3d', asiento: '#7c2d12', armadura: { c: '#facc15', s: '#b4790a', l: '#fff3a0', brillo: true }, capa: '#2563eb', piel: { c: '#f1c27d', s: '#c98a52', l: '#ffe0b0' }, penacho: '#ef4444', oro: { c: '#eab308', brillo: true }, azul: '#2563eb', negro: { c: '#1c1028', plano: true }, blanco: { c: '#fff7d6', plano: true } },
    piezas: [
      ...kartBase({ morro: 'plano' }),
      BLOQUE([0, 5.9, 2.9], [1.9, 0.5, 0.5], 'raya', { parte: 2 }),
      ...cuerpo('armadura', 'piel', { ancho: 1.08 }),
      ESF([-2.5, -0.9, 6.3], [1.2, 1.3, 0.85], 'oro', { parte: 13 }), ESF([2.5, -0.9, 6.3], [1.2, 1.3, 0.85], 'oro', { parte: 13 }),   // hombreras
      BLOQUE([0, -2.5, 4.9], [2.4, 0.3, 2.4], 'capa', { g: [0, -12, 0], parte: 12 }),
      // el escudo redondo con su estrella, colgado detrás
      CONO([0, -3.45, 5.3], [2.0, 2.0, 0.22], 'azul', { g: [0, 78, 0], parte: 14 }), CONO([0, -3.72, 5.25], [1.3, 1.3, 0.14], 'armadura', { g: [0, 78, 0], parte: 14 }), ESF([0, -3.9, 5.22], [0.5, 0.2, 0.5], 'blanco', { parte: 14 }),
      ESF([0, -0.85, 8.5], [2.7, 2.65, 2.6], 'piel', { parte: 20, liso: true }),
      // casco: la cúpula, la visera abierta y el penacho
      ESF([0, -1.15, 9.3], [2.95, 2.9, 2.35], 'armadura', { parte: 25 }), BLOQUE([0, -1.0, 8.45], [3.0, 2.0, 0.3], 'oro', { parte: 25 }),
      ESF([-2.6, -0.2, 8.0], [0.55, 1.2, 1.3], 'armadura', { parte: 25 }), ESF([2.6, -0.2, 8.0], [0.55, 1.2, 1.3], 'armadura', { parte: 25 }),
      ...[[1.2, 11.5, 0.75], [0.3, 12.35, 0.95], [-0.9, 12.7, 1.0], [-2.1, 12.4, 0.95], [-3.0, 11.6, 0.8], [-3.5, 10.6, 0.65]].map(([y, z, r]) => ESF([0, y, z], [0.62, r, r], 'penacho', { parte: 26 })),
      // cara
      ESF([-1.1, 1.62, 8.5], [0.4, 0.25, 0.48], 'negro', { parte: 20 }), ESF([1.1, 1.62, 8.5], [0.4, 0.25, 0.48], 'negro', { parte: 20 }),
      ESF([0, 1.72, 7.35], [0.85, 0.3, 0.28], 'negro', { parte: 20 }),
    ],
  }),
  // ---------- CyberMarine (Ciberpunks): armadura gris, visor cian, antena con luz y mochila ----------
  cybermarine: () => ({
    mats: { ...RUEDAS, kart: '#374151', raya: '#22e3ff', asiento: '#1f2937', armadura: { c: '#5b6678', s: '#2a3140', l: '#9aa5ba', brillo: true }, hombrera: '#0e7490', visor: { c: '#22e3ff', plano: true }, neon: { c: '#ff3df0', plano: true }, oscuro: '#1f2937', blanco: { c: '#e8fbff', plano: true } },
    piezas: [
      ...kartBase({ morro: 'plano' }),
      BLOQUE([-2.62, -0.4, 2.75], [0.3, 2.6, 0.14], 'neon', { parte: 2 }), BLOQUE([2.62, -0.4, 2.75], [0.3, 2.6, 0.14], 'raya', { parte: 2 }),
      ...cuerpo('armadura', 'oscuro', { ancho: 1.1 }),
      ESF([-2.6, -0.9, 6.25], [1.35, 1.4, 0.9], 'hombrera', { parte: 13 }), ESF([2.6, -0.9, 6.25], [1.35, 1.4, 0.9], 'hombrera', { parte: 13 }),
      // la mochila con sus dos luces
      BLOQUE([0, -3.0, 5.6], [1.75, 0.9, 1.9], 'oscuro', { parte: 14 }), ESF([-0.8, -3.95, 6.4], [0.35, 0.15, 0.35], 'neon', { parte: 14 }), ESF([0.8, -3.95, 6.4], [0.35, 0.15, 0.35], 'visor', { parte: 14 }),
      BLOQUE([0, -3.95, 5.0], [1.1, 0.1, 0.16], 'visor', { parte: 14 }),
      // el casco, cuadrado y con el visor por delante
      ESF([0, -0.9, 8.65], [2.95, 2.9, 2.8], 'armadura', { parte: 25 }), BLOQUE([0, -0.9, 8.6], [2.5, 2.5, 2.3], 'armadura', { parte: 25 }),
      BLOQUE([0.35, 1.45, 9.0], [1.9, 0.3, 0.75], 'visor', { parte: 25 }), BLOQUE([0.9, 1.78, 9.25], [0.9, 0.06, 0.12], 'blanco', { parte: 25 }),
      BLOQUE([0, 1.5, 7.3], [1.3, 0.25, 0.45], 'oscuro', { parte: 25 }),
      CONO([-1.6, -1.5, 12.3], [0.14, 0.14, 1.3], 'oscuro', { g: [0, 0, -12], parte: 27 }), ESF([-1.88, -1.5, 13.7], [0.5, 0.5, 0.5], 'neon', { parte: 27 }),
    ],
  }),
  // ---------- MemeLord (Memes): chistera con cinta dorada, gafas de píxeles, traje morado y capa verde ----------
  memelord: () => ({
    mats: { ...RUEDAS, kart: '#ffe14d', raya: '#7c3aed', asiento: '#27272a', traje: '#7c3aed', capa: '#16a34a', piel: { c: '#f1c27d', s: '#c98a52', l: '#ffe0b0' }, chistera: { c: '#34343c', s: '#16161c', l: '#5a5a66' }, oro: { c: '#ffcb3d', brillo: true }, negro: { c: '#1c1028', plano: true }, blanco: { c: '#ffffff', plano: true }, carta: { c: '#22c55e', plano: true } },
    piezas: [
      ...kartBase({ morro: 'redondo' }),
      // la carta del «?» en un palo, detrás
      CONO([-3.2, -3.8, 5.9], [0.16, 0.16, 2.6], 'chistera', { parte: 7 }), BLOQUE([-3.2, -3.8, 9.6], [1.05, 0.2, 1.4], 'blanco', { parte: 7 }), BLOQUE([-3.2, -3.5, 9.6], [0.75, 0.1, 1.1], 'carta', { parte: 7 }), BLOQUE([-3.2, -4.1, 9.6], [0.75, 0.1, 1.1], 'carta', { parte: 7 }),
      ...cuerpo('traje', 'piel'),
      BLOQUE([0, -2.3, 5.0], [2.3, 0.3, 2.3], 'capa', { g: [0, -12, 0], parte: 12 }), ESF([0, -1.2, 6.5], [2.3, 1.95, 0.7], 'capa', { parte: 12 }),
      ...[4.3, 5.3].map(z => ESF([0, 0.5, z], [0.3, 0.2, 0.3], 'oro', { parte: 10 })),
      ESF([0, -0.85, 8.5], [2.75, 2.7, 2.6], 'piel', { parte: 20, liso: true }),
      // chistera: el ala, la copa y la cinta
      CONO([0, -0.95, 10.6], [3.7, 3.7, 0.22], 'chistera', { parte: 28 }), CONO([0, -0.95, 12.35], [2.15, 2.4, 1.6], 'chistera', { parte: 28 }), CONO([0, -0.95, 11.2], [2.28, 2.3, 0.36], 'oro', { parte: 28 }),
      // gafas de píxeles
      BLOQUE([0, 1.75, 8.75], [2.45, 0.22, 0.2], 'negro', { parte: 20 }), BLOQUE([-1.2, 1.78, 8.35], [0.95, 0.24, 0.5], 'negro', { parte: 20 }), BLOQUE([1.2, 1.78, 8.35], [0.95, 0.24, 0.5], 'negro', { parte: 20 }),
      BLOQUE([-1.55, 2.05, 8.5], [0.22, 0.06, 0.16], 'blanco', { parte: 20 }), BLOQUE([0.85, 2.05, 8.5], [0.22, 0.06, 0.16], 'blanco', { parte: 20 }),
      BLOQUE([0.35, 1.75, 7.1], [0.85, 0.2, 0.14], 'negro', { parte: 20 }),
    ],
  }),
  // ---------- NecroLord (No-Muertos): calavera con corona oscura, túnica morada y el kart-ataúd ----------
  necrolord: () => ({
    mats: { ...RUEDAS, kart: '#3b2457', raya: '#5ef2d0', asiento: '#2a1840', tunica: '#3b2457', hueso: { c: '#efeadf', s: '#a79cc0', l: '#ffffff' }, acero: { c: '#5c6d8a', brillo: true }, pincho: '#8d9cc0', corona: { c: '#4a5677', brillo: true }, fuego: { c: '#5ef2d0', plano: true }, hueco: { c: '#1a1022', plano: true }, llanta: '#efeadf' },
    piezas: [
      ...kartBase({ morro: 'punta', escape: false }),
      // la tapa del ataúd sobre el capó y dos calaveritas de faros
      BLOQUE([0, 3.4, 2.95], [1.35, 2.3, 0.3], 'asiento', { parte: 2 }), BLOQUE([0, 3.4, 3.3], [0.2, 1.5, 0.1], 'hueso', { parte: 2 }), BLOQUE([0, 4.1, 3.3], [0.8, 0.2, 0.1], 'hueso', { parte: 2 }),
      ESF([-1.1, -5.6, 4.3], [0.5, 0.5, 0.75], 'fuego', { parte: 4 }), ESF([1.1, -5.6, 4.3], [0.5, 0.5, 0.75], 'fuego', { parte: 4 }),
      ...cuerpo('tunica', 'hueso'),
      ESF([-2.5, -0.9, 6.25], [1.25, 1.3, 0.85], 'acero', { parte: 13 }), ESF([2.5, -0.9, 6.25], [1.25, 1.3, 0.85], 'acero', { parte: 13 }),
      CONO([-3.1, -0.9, 7.3], [0.5, 0.05, 0.75], 'pincho', { g: [0, 0, -28], parte: 13 }), CONO([3.1, -0.9, 7.3], [0.5, 0.05, 0.75], 'pincho', { g: [0, 0, 28], parte: 13 }),
      BLOQUE([0, -2.3, 4.9], [2.2, 0.3, 2.3], 'tunica', { g: [0, -12, 0], parte: 12 }),
      // la calavera: cráneo, mandíbula, cuencas con luz y la nariz
      ESF([0, -0.9, 8.9], [2.85, 2.85, 2.6], 'hueso', { parte: 20, liso: true }), BLOQUE([0, 0.15, 7.0], [1.55, 1.35, 0.75], 'hueso', { parte: 20, liso: true }),
      ESF([-1.15, 1.55, 8.8], [0.85, 0.45, 0.9], 'hueco', { parte: 20 }), ESF([1.15, 1.55, 8.8], [0.85, 0.45, 0.9], 'hueco', { parte: 20 }),
      ESF([-1.15, 1.85, 8.8], [0.38, 0.2, 0.4], 'fuego', { parte: 20 }), ESF([1.15, 1.85, 8.8], [0.38, 0.2, 0.4], 'fuego', { parte: 20 }),
      ESF([0, 1.85, 7.85], [0.3, 0.2, 0.36], 'hueco', { parte: 20 }),
      ...[-0.75, 0, 0.75].map(x => BLOQUE([x, 1.52, 6.85], [0.09, 0.06, 0.5], 'hueco', { parte: 20 })),
      // la corona de puntas
      CONO([0, -1.0, 11.0], [2.3, 2.5, 0.5], 'corona', { parte: 23 }),
      ...[0, 60, 120, 180, 240, 300].map(a => CONO([Math.sin(a * RAD) * 2.1, -1.0 + Math.cos(a * RAD) * 2.1, 12.2], [0.55, 0.05, 0.85], 'corona', { parte: 23 })),
      ESF([0, 1.4, 11.0], [0.36, 0.25, 0.36], 'fuego', { parte: 23 }),
    ],
  }),
  // ---------- SurvivalBot (Microblizz): la cabezota de robot con un ojo rojo y el otro tapado con un parche ----------
  survivalbot: () => ({
    mats: { ...RUEDAS, kart: '#3a7de0', raya: '#e8f1ff', asiento: '#16306b', metal: { c: '#9aa5ba', s: '#5a6378', l: '#dfe6f2', brillo: true }, gris: '#7d889e', oscuro: '#5a6378', ojo: { c: '#ff3348', plano: true }, cuenca: { c: '#2a0d14', plano: true }, parche: { c: '#f1e3c6', plano: true }, cinta: { c: '#b89a6e', plano: true }, negro: { c: '#1c1028', plano: true }, blanco: { c: '#ffd0d4', plano: true } },
    piezas: [
      ...kartBase({ morro: 'plano' }),
      ...cuerpo('gris', 'oscuro', { ancho: 1.05 }),
      BLOQUE([0, -1.0, 6.9], [1.1, 1.0, 0.5], 'oscuro', { parte: 10 }),   // el cuello
      BLOQUE([0, -0.9, 9.5], [3.3, 2.55, 2.35], 'metal', { parte: 25 }), ESF([0, -0.9, 9.5], [3.55, 2.8, 2.6], 'metal', { parte: 25 }),
      ESF([-1.4, 1.75, 9.8], [1.15, 0.4, 1.15], 'cuenca', { parte: 25 }), ESF([-1.4, 2.0, 9.8], [0.68, 0.25, 0.68], 'ojo', { parte: 25 }), ESF([-1.6, 2.2, 10.0], [0.22, 0.1, 0.22], 'blanco', { parte: 25 }),
      BLOQUE([1.45, 1.8, 9.85], [1.05, 0.14, 0.85], 'parche', { parte: 25 }), BLOQUE([1.45, 1.95, 9.85], [0.85, 0.05, 0.1], 'cinta', { g: [0, 0, 40], parte: 25 }), BLOQUE([1.45, 1.95, 9.85], [0.85, 0.05, 0.1], 'cinta', { g: [0, 0, -40], parte: 25 }),
      BLOQUE([0, 1.78, 8.0], [1.75, 0.14, 0.38], 'oscuro', { parte: 25 }), ...[-1.05, -0.35, 0.35, 1.05].map(x => BLOQUE([x, 1.94, 8.0], [0.07, 0.05, 0.3], 'negro', { parte: 25 })),
      CONO([-1.9, -0.9, 12.7], [0.14, 0.14, 0.95], 'oscuro', { g: [0, 0, -12], parte: 27 }), ESF([-2.1, -0.9, 13.8], [0.55, 0.55, 0.55], 'ojo', { parte: 27 }),
      CONO([1.9, -0.9, 12.5], [0.14, 0.14, 0.75], 'oscuro', { g: [0, 0, 12], parte: 27 }), ESF([2.05, -0.9, 13.35], [0.42, 0.42, 0.42], 'raya', { parte: 27 }),
    ],
  }),
  // ---------- el CEO de Microblizz: traje gris, corbata roja, gafas de sol, y el maletín del dinero en un kart negro y dorado ----------
  ceo: () => ({
    mats: { ...RUEDAS, kart: '#22212c', raya: '#ffcb3d', asiento: '#7a4d1c', llanta: '#ffcb3d', traje: '#5b6170', piel: { c: '#f2c7a5', s: '#c08a66', l: '#ffe6d0' }, pelo: '#3b2a1a', camisa: '#fff6ea', corbata: { c: '#e63946', plano: true }, gafas: { c: '#111827', plano: true }, maletin: '#7a4d1c', dinero: { c: '#9ef07a', plano: true }, oro: { c: '#ffcb3d', brillo: true }, negro: { c: '#1c1028', plano: true } },
    piezas: [
      ...kartBase({ morro: 'plano' }),
      BLOQUE([0, 6.0, 3.2], [0.3, 0.3, 0.55], 'oro', { parte: 2 }), ESF([0, 6.0, 4.0], [0.5, 0.5, 0.5], 'oro', { parte: 2 }),   // la figurita del capó
      // el maletín con el símbolo del dinero, atado detrás
      BLOQUE([0, -4.5, 4.9], [2.0, 0.75, 1.3], 'maletin', { parte: 14 }), BLOQUE([0, -5.3, 4.9], [0.55, 0.08, 0.7], 'dinero', { parte: 14 }), BLOQUE([0, -4.5, 6.35], [0.7, 0.2, 0.18], 'negro', { parte: 14 }),
      ...cuerpo('traje', 'piel', { ancho: 1.06 }),
      BLOQUE([0, 0.38, 5.6], [0.75, 0.2, 1.0], 'camisa', { parte: 10 }), BLOQUE([0, 0.56, 5.4], [0.3, 0.1, 0.95], 'corbata', { parte: 10 }),
      ESF([0, -0.85, 8.5], [2.75, 2.7, 2.6], 'piel', { parte: 20, liso: true }),
      ESF([0, -1.25, 9.25], [2.9, 2.75, 2.2], 'pelo', { parte: 20 }), ESF([-0.6, 0.7, 10.5], [1.9, 1.3, 0.75], 'pelo', { g: [0, 0, 8], parte: 20 }),
      BLOQUE([-1.2, 1.72, 8.7], [0.95, 0.2, 0.55], 'gafas', { parte: 20 }), BLOQUE([1.2, 1.72, 8.7], [0.95, 0.2, 0.55], 'gafas', { parte: 20 }), BLOQUE([0, 1.72, 8.85], [2.6, 0.16, 0.13], 'gafas', { parte: 20 }),
      BLOQUE([0, 1.75, 7.2], [0.7, 0.14, 0.12], 'negro', { g: [0, 0, 8], parte: 20 }),
    ],
  }),
};
// de cada piloto, la zona que ocupa su foto (media anchura, alto y lo que baja del suelo, en unidades)
const CAJA_KART = { medio: 8.1, alto: 16.2, bajo: 3.4, angs: 32, incl: 20 };
const BASE_KART = 10 / 3;   // píxeles por unidad del kart del jugador (el tamaño mayor)
const FIGURAS = {};
function figuraDe(id) {
  if (!FIGURAS[id]) { const m = MODELOS[id](); FIGURAS[id] = new Figura({ ...CAJA_KART, piezas: m.piezas, mats: m.mats }); }
  return FIGURAS[id];
}

;
// Fans of Karts (prototipo) · LOS PILOTOS: los seis líderes de Fans of Rumble (jugables) y los dos de Microblizz (los lleva la máquina).
// Cada uno puntúa de 1 a 5 en velocidad punta, aceleración, manejo (lo que gira) y peso (quién empuja a quién).
// Sus modelos están en pilotos-modelos.js. Los textos van en español; su inglés, en textos.js.
'use strict';

const PILOTOS = [
  { id: 'bunny', nombre: 'CrazyBunny', corto: 'BUNNY', faccion: 'Animales Locos', kart: 'Zanahoria Turbo', color: '#ff8a1f', vel: 3, ace: 5, man: 5, peso: 1, jugable: true,
    lema: 'Ligero, nervioso y con corona. Frena poco: no sabe.', gana: '¡Zanahorias para todos! Menos para Microblizz.' },
  { id: 'twitchking', nombre: 'StreamKing', corto: 'KING', faccion: 'Streamers', kart: 'El Directo', color: '#8b5cf6', vel: 4, ace: 4, man: 3, peso: 3, jugable: true,
    lema: 'Conduce con una mano: con la otra saluda al chat.', gana: '¡Dale a seguir! Esto ha sido contenido.' },
  { id: 'epicchampion', nombre: 'EpicChampion', corto: 'EPIC', faccion: 'Héroes', kart: 'Corcel Blanco', color: '#facc15', vel: 5, ace: 2, man: 2, peso: 5, jugable: true,
    lema: 'Pesado y veloz. Un héroe no frena: embiste.', gana: '¡Por el honor! Y por el patrocinador.' },
  { id: 'cybermarine', nombre: 'CyberMarine', corto: 'CYBER', faccion: 'Ciberpunks', kart: 'Blindado 2077', color: '#22e3ff', vel: 4, ace: 3, man: 3, peso: 4, jugable: true,
    lema: 'Tarda en arrancar. Después no hay quien lo pare.', gana: 'Objetivo cumplido. Bajas: todas las demás.' },
  { id: 'memelord', nombre: 'MemeLord', corto: 'MEME', faccion: 'Memes', kart: 'El Clickbait', color: '#ffe14d', vel: 3, ace: 4, man: 4, peso: 2, jugable: true,
    lema: 'Ágil y tramposo. Si te adelanta, ya eres un meme.', gana: 'Esto va directo a mis memes.' },
  { id: 'necrolord', nombre: 'NecroLord', corto: 'NECRO', faccion: 'No-Muertos', kart: 'El Ataúd', color: '#5ef2d0', vel: 5, ace: 2, man: 3, peso: 4, jugable: true,
    lema: 'Rapidísimo en recta. Las curvas le dan igual: ya está muerto.', gana: 'No me pueden despedir: ya estoy muerto.' },
  { id: 'survivalbot', nombre: 'SurvivalBot', corto: 'BOT', faccion: 'Microblizz', kart: 'Unidad 404', color: '#3a7de0', vel: 4, ace: 4, man: 4, peso: 4, jugable: false,
    lema: 'El robot de Microblizz. Optimizado para ganar y para despedir.', gana: 'PROTOCOLO COMPLETADO. ESTÁS DESPEDIDO.' },
  { id: 'ceo', nombre: 'El CEO', corto: 'CEO', faccion: 'Microblizz', kart: 'Bonus Anual', color: '#e63946', vel: 5, ace: 3, man: 3, peso: 5, jugable: false,
    lema: 'Ha comprado la carrera. Y piensa cerrarla.', gana: 'He comprado esta victoria. Y voy a cerrar el circuito.' },
];
const PILOTO = Object.fromEntries(PILOTOS.map(p => [p.id, p]));
const JUGABLES = PILOTOS.filter(p => p.jugable);

;
// Fans of Karts (prototipo) · LOS MODELOS DE LAS COSAS: los adornos de las pistas (plantas, mesas, lápidas, servidores…), lo que se
// recoge (monedas de oro, regalos y cápsulas de gashapon) y los objetos (el Nerf, el Parche, el cono de mantenimiento…). Se montan con las mismas
// piezas que los karts (modelos.js) y se les hace la foto igual, así todo tiene el mismo aspecto. Lo que se ve de frente es la cara -y.
// Los carteles con letras son aparte: un tablón pintado con la letra de píxeles (cartelDe).
'use strict';

const PL = (c, r, m, x = {}) => BLOQUE(c, r, m, { parte: 90, ...x });   // un detalle plano pegado a una cara (no hace línea con su pieza)
const COSAS = {
  // ---------- oficinas ----------
  planta: { medio: 5.5, alto: 13.5, mats: { maceta: '#c8643c', hoja: { c: '#3fae4a', s: '#1f6b3a', l: '#8be06a' }, tierra: '#5a3a2a' },
    piezas: [CONO([0, 0, 2], [2.2, 2.9, 2], 'maceta'), CONO([0, 0, 4.1], [2.6, 2.6, 0.2], 'tierra'), ESF([0, 0, 8.6], [3.6, 3.4, 4.2], 'hoja'), ESF([-2.9, 0, 6.6], [2.4, 2.2, 2.6], 'hoja'), ESF([2.8, -0.4, 7.2], [2.5, 2.2, 2.8], 'hoja')] },
  mesa: { medio: 7.5, alto: 12.5, mats: { madera: '#c98a4b', metal: '#7d889e', negro: '#2b2d3a', pantalla: { c: '#3a7de0', plano: true }, error: { c: '#ffffff', plano: true }, papel: '#f4f4f8' },
    piezas: [BLOQUE([0, 0, 5], [6.5, 3.6, 0.5], 'madera'), BLOQUE([-5.4, 0, 2.3], [0.5, 3, 2.3], 'metal'), BLOQUE([5.4, 0, 2.3], [0.5, 3, 2.3], 'metal'),
      BLOQUE([1, 0.6, 9], [3.3, 0.45, 2.5], 'negro', { parte: 3 }), PL([1, 0.1, 9], [2.8, 0.1, 2], 'pantalla'), PL([1, -0.05, 9.4], [1.7, 0.1, 0.3], 'error'), PL([1, -0.05, 8.4], [1.1, 0.1, 0.25], 'error'),
      BLOQUE([1, 0.6, 6.1], [0.6, 0.5, 0.7], 'negro', { parte: 3 }), BLOQUE([-3.8, -1, 5.9], [1.5, 1.9, 0.35], 'papel')] },
  fuente: { medio: 3.6, alto: 15, mats: { cuerpo: '#e8f1ff', agua: { c: '#4fc3ff', s: '#1f7fd0', l: '#bdeaff', brillo: true }, gris: '#7d889e', rojo: { c: '#ff3348', plano: true }, azul: { c: '#3a7de0', plano: true } },
    piezas: [BLOQUE([0, 0, 4.4], [2.4, 2.2, 4.4], 'cuerpo'), PL([-0.9, -2.25, 6.3], [0.45, 0.1, 0.45], 'rojo'), PL([0.9, -2.25, 6.3], [0.45, 0.1, 0.45], 'azul'), BLOQUE([0, -2.2, 4.4], [1.5, 0.5, 0.25], 'gris'),
      CONO([0, 0, 11.3], [2.1, 1.7, 2.5], 'agua', { parte: 2 }), CONO([0, 0, 14], [0.9, 0.9, 0.35], 'gris', { parte: 2 })] },
  archivador: { medio: 4, alto: 13.5, mats: { gris: { c: '#8f9bb3', s: '#5a6378', l: '#c3cbe0' }, oscuro: { c: '#3a4258', plano: true }, tirador: { c: '#e8f1ff', plano: true }, caja: '#c98a4b' },
    piezas: [BLOQUE([0, 0, 5.6], [3.1, 2.6, 5.6], 'gris'), ...[2.2, 5.6, 9].flatMap(z => [PL([0, -2.62, z], [2.6, 0.1, 1.35], 'oscuro'), PL([0, -2.75, z + 0.5], [0.9, 0.1, 0.22], 'tirador')]),
      BLOQUE([0.4, 0, 12.3], [2.2, 1.8, 1.1], 'caja', { parte: 2 })] },
  // ---------- cementerio ----------
  lapida: { medio: 4.2, alto: 10.5, mats: { piedra: { c: '#8d86a8', s: '#4a4368', l: '#c9c4e0' }, marca: { c: '#3a3356', plano: true }, musgo: '#4f9a5a' },
    piezas: [BLOQUE([0, 0, 3.6], [3.2, 1.1, 3.6], 'piedra'), CONO([0, 0, 7.2], [3.2, 3.2, 1.1], 'piedra', { g: EJE_Y }),
      PL([0, -1.15, 6.6], [0.42, 0.1, 1.9], 'marca'), PL([0, -1.15, 7.3], [1.3, 0.1, 0.42], 'marca'), PL([0, -1.15, 2.6], [2, 0.1, 0.3], 'marca'), PL([0, -1.15, 1.5], [1.4, 0.1, 0.3], 'marca'),
      ESF([-2.6, -0.6, 0.6], [1.6, 1.1, 0.9], 'musgo', { parte: 2 })] },
  cruz: { medio: 4.2, alto: 13.5, mats: { piedra: { c: '#a39cc0', s: '#55507a', l: '#dcd8f0' }, musgo: '#4f9a5a' },
    piezas: [BLOQUE([0, 0, 6.2], [0.95, 0.95, 6.2], 'piedra'), BLOQUE([0, 0, 8.6], [3.3, 0.95, 0.95], 'piedra'), ESF([0, -0.2, 0.7], [2.6, 1.6, 1], 'musgo', { parte: 2 })] },
  arbol: { medio: 8, alto: 21.5, mats: { tronco: { c: '#5a4a6e', s: '#2a2040', l: '#8a7aa0' } },
    piezas: [CONO([0, 0, 6.5], [1.9, 1, 6.5], 'tronco'), CONO([2.9, 0, 13.6], [0.8, 0.3, 4], 'tronco', { g: [0, 0, 42] }), CONO([-2.6, 0, 12.4], [0.8, 0.3, 3.6], 'tronco', { g: [0, 0, -50] }),
      CONO([0.3, 0, 16.2], [0.8, 0.25, 3.8], 'tronco', { g: [0, 0, -8] }), CONO([5.2, 0, 17.6], [0.4, 0.15, 2.2], 'tronco', { g: [0, 0, -20] }), CONO([-5.1, 0, 15.6], [0.4, 0.15, 2.2], 'tronco', { g: [0, 0, 16] })] },
  farol: { medio: 3, alto: 19, mats: { hierro: { c: '#3a3356', s: '#1c1028', l: '#6e6890' }, fuego: { c: '#5ef2d0', plano: true }, luz: { c: '#d8fff4', plano: true } },
    piezas: [CONO([0, 0, 0.5], [1.6, 1.2, 0.5], 'hierro'), CONO([0, 0, 7], [0.5, 0.5, 6.5], 'hierro'), BLOQUE([0, 0, 13.6], [1.5, 1.5, 0.3], 'hierro'), ESF([0, 0, 15.3], [1.25, 1.25, 1.6], 'fuego', { parte: 2 }),
      ESF([0, -0.6, 15.1], [0.55, 0.55, 0.8], 'luz', { parte: 2 }), CONO([0, 0, 17.6], [1.9, 0.3, 0.8], 'hierro', { parte: 3 })] },
  fantasma: { medio: 4, alto: 11.5, mats: { sabana: { c: '#eafcff', s: '#8fd0e0', l: '#ffffff' }, ojo: { c: '#1c1028', plano: true } },
    piezas: [ESF([0, 0, 6.5], [3.2, 2.8, 3.6], 'sabana'), CONO([0, 0, 3], [3.2, 3.2, 1.6], 'sabana'), ...[-2.2, 0, 2.2].map(x => ESF([x, 0, 1.3], [1.1, 1.6, 1], 'sabana')),
      ESF([-1.2, -2.6, 7.2], [0.6, 0.3, 0.9], 'ojo', { parte: 2 }), ESF([1.2, -2.6, 7.2], [0.6, 0.3, 0.9], 'ojo', { parte: 2 }), ESF([0, -2.75, 5.3], [0.7, 0.3, 0.55], 'ojo', { parte: 2 })] },
  // ---------- la nube ----------
  rack: { medio: 4.6, alto: 17, mats: { caja: { c: '#3a4258', s: '#1f2437', l: '#6a7390' }, frente: { c: '#1c2133', plano: true }, verde: { c: '#5ef27a', plano: true }, rojo: { c: '#ff3348', plano: true }, cian: { c: '#22e3ff', plano: true } },
    piezas: [BLOQUE([0, 0, 8], [3.6, 2.6, 8], 'caja'), PL([0, -2.62, 8], [3, 0.1, 7.2], 'frente'),
      ...[2.2, 4.6, 7, 9.4, 11.8, 14.2].flatMap((z, i) => [PL([-1.9, -2.75, z], [0.5, 0.1, 0.4], i % 3 === 1 ? 'rojo' : 'verde'), PL([-0.5, -2.75, z], [0.5, 0.1, 0.4], 'cian'), PL([1.6, -2.75, z], [1, 0.1, 0.22], 'caja')])] },
  nube: { medio: 9, alto: 8.5, mats: { nube: { c: '#ffffff', s: '#a8d4f5', l: '#ffffff' } },
    piezas: [ESF([0, 0, 4.2], [5.2, 3, 4], 'nube', { parte: 1 }), ESF([-4.6, 0, 2.8], [3.6, 2.6, 2.7], 'nube', { parte: 1 }), ESF([4.8, 0, 3], [3.8, 2.6, 2.9], 'nube', { parte: 1 })] },
  antena: { medio: 5.5, alto: 15, mats: { metal: { c: '#c3cbe0', s: '#6a7390', l: '#ffffff', brillo: true }, rojo: { c: '#ff3348', plano: true }, oscuro: '#3a4258' },
    piezas: [CONO([0, 0, 0.6], [2.2, 1.6, 0.6], 'oscuro'), CONO([0, 0, 5], [0.5, 0.5, 4.6], 'oscuro'), ESF([0.4, 0.6, 10.4], [4.6, 1.5, 4.2], 'metal', { g: [0, -24, 0], parte: 2 }),
      CONO([0.2, -1.6, 10.8], [0.25, 0.25, 2], 'oscuro', { g: [0, 66, 0], parte: 3 }), ESF([0.2, -3.5, 11.6], [0.65, 0.65, 0.65], 'rojo', { parte: 3 })] },
  // ---------- lo que se recoge ----------
  moneda: { medio: 3.4, alto: 7.5, angs: 8, mats: { oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, marca: { c: '#c9841a', plano: true } },
    piezas: [CONO([0, 0, 3.8], [2.8, 2.8, 0.55], 'oro', { g: EJE_Y }), BLOQUE([0, -0.6, 3.8], [0.45, 0.06, 1.5], 'marca', { parte: 2 }), BLOQUE([0, 0.6, 3.8], [0.45, 0.06, 1.5], 'marca', { parte: 2 })] },
  // ---------- los objetos ----------
  hotfix: { medio: 5.2, alto: 8.5, angs: 8, mats: { tirita: { c: '#f1c9a0', s: '#c08a66', l: '#ffe6d0' }, gasa: { c: '#fff6ea', plano: true }, punto: { c: '#c08a66', plano: true } },
    piezas: [BLOQUE([0, 0, 4.2], [4.4, 0.7, 1.7], 'tirita', { g: [0, 0, 24] }), BLOQUE([0, 0, 4.2], [1.5, 0.82, 1.5], 'gasa', { g: [0, 0, 24], parte: 2 })] },
  pase: { medio: 5.2, alto: 8.5, angs: 8, mats: { oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, morado: { c: '#7c3aed', plano: true }, blanco: { c: '#ffffff', plano: true } },
    piezas: [BLOQUE([0, 0, 4.2], [4.4, 0.5, 2.5], 'oro', { g: [0, 0, -10] }), BLOQUE([-2.6, 0, 4.6], [0.7, 0.62, 2.5], 'morado', { g: [0, 0, -10], parte: 2 }), BLOQUE([1, 0, 4], [1.5, 0.62, 0.45], 'blanco', { g: [0, 0, -10], parte: 2 })] },
  nerf: { medio: 3.8, alto: 9.5, angs: 8, mats: { rojo: { c: '#ff3348', s: '#a01030', l: '#ff9aa6' } },
    piezas: [CONO([0, 0, 2.6], [0.2, 3.1, 1.9], 'rojo'), BLOQUE([0, 0, 6.3], [1.25, 1.25, 1.9], 'rojo')] },
  parche: { medio: 4, alto: 8, angs: 8, mats: { disco: { c: '#2f4fae', s: '#16255c', l: '#6f8fe8' }, blanco: { c: '#f4f4f8', plano: true }, metal: { c: '#c3cbe0', plano: true }, raya: { c: '#2f4fae', plano: true } },
    piezas: [BLOQUE([0, 0, 3.6], [3, 0.55, 3], 'disco'), ...[-1, 1].flatMap(s => [PL([0, 0.62 * s, 4.7], [2, 0.06, 1.4], 'blanco'), PL([0, 0.7 * s, 5], [1.4, 0.06, 0.16], 'raya'), PL([0, 0.7 * s, 4.3], [1.4, 0.06, 0.16], 'raya'), PL([0.3, 0.62 * s, 1.6], [1.3, 0.06, 0.85], 'metal')])] },
  botin: { medio: 5, alto: 8.5, angs: 8, mats: { madera: { c: '#8b5530', s: '#4a2a18', l: '#c98a4b' }, oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, negro: { c: '#1c1028', plano: true } },
    piezas: [BLOQUE([0, 0, 2.3], [3.9, 2.5, 2.3], 'madera'), CONO([0, 0, 4.6], [2.5, 2.5, 3.9], 'madera', { g: EJE_X }), ...[-2.6, 2.6].map(x => CONO([x, 0, 4.6], [2.62, 2.62, 0.4], 'oro', { g: EJE_X, parte: 2 })),
      BLOQUE([0, 0, 4.3], [4.02, 2.62, 0.3], 'oro', { parte: 2 }), ...[-1, 1].map(s => BLOQUE([0, 2.7 * s, 4.2], [0.75, 0.2, 0.9], 'oro', { parte: 3 }))] },
  cono: { medio: 3.6, alto: 8.5, mats: { naranja: { c: '#ff7a1a', s: '#b0400a', l: '#ffb45c' }, blanco: '#f4f4f8', base: '#2b2d3a' },
    piezas: [BLOQUE([0, 0, 0.4], [2.9, 2.9, 0.4], 'base'), CONO([0, 0, 4.2], [2.3, 0.5, 3.6], 'naranja'), CONO([0, 0, 4.4], [1.75, 1.3, 0.7], 'blanco', { parte: 2 })] },
  reloj: { medio: 3.4, alto: 9, angs: 8, mats: { madera: { c: '#8b5530', s: '#4a2a18', l: '#c98a4b' }, cristal: { c: '#bdeaff', s: '#6fb0e0', l: '#ffffff', brillo: true }, arena: { c: '#ffcb3d', plano: true } },
    piezas: [CONO([0, 0, 0.4], [2.5, 2.5, 0.4], 'madera'), CONO([0, 0, 8], [2.5, 2.5, 0.4], 'madera'), CONO([0, 0, 2.5], [2.1, 0.35, 1.7], 'cristal', { parte: 2 }), CONO([0, 0, 5.9], [0.35, 2.1, 1.7], 'cristal', { parte: 2 }),
      CONO([0, 0, 1.6], [1.75, 1, 0.75], 'arena', { parte: 3 })] },
  spray: { medio: 2.8, alto: 9.5, mats: { bote: { c: '#9aa0ad', s: '#5a6070', l: '#d4d8e0', brillo: true }, tapa: '#6a7080', etiqueta: { c: '#7d8494', plano: true } },
    piezas: [CONO([0, 0, 3.4], [2, 2, 3.4], 'bote'), CONO([0, 0, 7.3], [2, 1, 0.5], 'bote'), CONO([0, 0, 8.3], [0.7, 0.7, 0.6], 'tapa', { parte: 2 }), PL([0, -2.02, 3.4], [1.3, 0.08, 1.6], 'etiqueta')] },
  // ---------- la meta y el dron que te devuelve a la pista ----------
  arco: { medio: 47, alto: 27, mats: { metal: { c: '#c3cbe0', s: '#6a7390', l: '#ffffff' }, pancarta: '#f4f4f8', negro: { c: '#22212c', plano: true }, rojo: '#e63946' },
    piezas: [CONO([-43, 0, 11], [1.6, 1.6, 11], 'metal'), CONO([43, 0, 11], [1.6, 1.6, 11], 'metal'), BLOQUE([-43, 0, 0.6], [3, 3, 0.6], 'rojo', { parte: 2 }), BLOQUE([43, 0, 0.6], [3, 3, 0.6], 'rojo', { parte: 2 }),
      BLOQUE([0, 0, 21.5], [45, 0.8, 3.6], 'pancarta', { parte: 3 }),
      ...Array.from({ length: 30 }, (_, i) => PL([-43.5 + i * 3, -0.85, (i & 1) ? 23.3 : 19.7], [1.5, 0.1, 1.8], 'negro')),
      ...Array.from({ length: 30 }, (_, i) => PL([-43.5 + i * 3, 0.85, (i & 1) ? 23.3 : 19.7], [1.5, 0.1, 1.8], 'negro'))] },
  dron: { medio: 7, alto: 7, bajo: 1, mats: { cuerpo: { c: '#e8f1ff', s: '#8f9bb3', l: '#ffffff' }, helice: { c: '#3a4258', plano: true }, ojo: { c: '#22e3ff', plano: true }, pinza: '#7d889e' },
    piezas: [ESF([0, 0, 3.6], [3.2, 2.6, 1.9], 'cuerpo'), ESF([0, -2.3, 3.8], [1.1, 0.5, 0.9], 'ojo', { parte: 2 }), ...[-5, 5].flatMap(x => [CONO([x, 0, 5.2], [1.8, 1.8, 0.14], 'helice', { parte: 3 }), BLOQUE([x * 0.7, 0, 4.6], [1.6, 0.3, 0.3], 'pinza', { parte: 4 })]),
      CONO([-1.2, 0, 1.2], [0.25, 0.25, 1.2], 'pinza', { parte: 4 }), CONO([1.2, 0, 1.2], [0.25, 0.25, 1.2], 'pinza', { parte: 4 })] },
};
// los regalos que dan objeto (los envuelve Microblizz: el contenido puede no coincidir con la caja), en tres colores de papel y de cinta
[['#ff5c8a', '#a8195a', '#ffb3cf', '#ffe14d', '#c9941a'], ['#22b8f0', '#0e6a9a', '#a8ecff', '#ff5c8a', '#a8195a'], ['#8b5cf6', '#4a2a9a', '#c9b3ff', '#5ef27a', '#1f9a4a']].forEach(([c, s, l, cinta, cintaS], i) => {
  COSAS['regalo' + i] = { medio: 4.8, alto: 10, mats: { papel: { c, s, l }, cinta: { c: cinta, s: cintaS }, cintaP: { c: cinta, plano: true } },
    piezas: [BLOQUE([0, 0, 3], [3.4, 3.4, 3], 'papel'), BLOQUE([0, 0, 6.5], [3.8, 3.8, 0.6], 'papel', { parte: 2 }),
      PL([0, -3.44, 3], [0.7, 0.08, 3], 'cintaP'), PL([0, -3.84, 6.5], [0.7, 0.08, 0.6], 'cintaP'),                                   // la cinta, por delante
      BLOQUE([0, 0, 7.14], [0.7, 3.8, 0.06], 'cinta', { parte: 3 }), BLOQUE([0, 0, 7.14], [3.8, 0.7, 0.06], 'cinta', { parte: 3 }),          // y en cruz por encima
      ESF([-1.7, 0, 8.3], [1.7, 0.85, 1.05], 'cinta', { g: [0, 0, 26], parte: 4 }), ESF([1.7, 0, 8.3], [1.7, 0.85, 1.05], 'cinta', { g: [0, 0, -26], parte: 4 }),   // el lazo
      ESF([0, -0.2, 7.8], [0.7, 0.7, 0.7], 'cinta', { parte: 4 })] };
});
// y las cápsulas de gashapon, por si se prefieren a los regalos (Opciones → Objetos): cúpula transparente con una zanahoria de premio
// dentro y media bola de color por abajo. Sin banda negra ni botón: son de máquina de bolas, no las de ningún otro juego.
[['#ff5c8a', '#a8195a', '#ffb3cf'], ['#22b8f0', '#0e6a9a', '#a8ecff'], ['#8b5cf6', '#4a2a9a', '#c9b3ff']].forEach(([c, s, l], i) => {
  COSAS['gashapon' + i] = { medio: 4.4, alto: 9, mats: { base: { c, s, l }, borde: { c: l, s: c }, cristal: { c: '#c6e8fb', s: '#8fbde0', l: '#eaf7ff', brillo: true }, naranja: { c: '#ff8a1f', plano: true }, verde: { c: '#3fae4a', plano: true } },
    piezas: [ESF([0, 0, 4.6], [3.5, 3.5, 3.5], 'cristal'), ESF([0, 0, 3.6], [3.45, 3.45, 2.7], 'base', { parte: 2 }), CONO([0, 0, 4.15], [3.66, 3.66, 0.3], 'borde', { parte: 2 }),
      CONO([0, -3.42, 6.5], [0.1, 1.05, 1.3], 'naranja', { parte: 90 }), PL([0, -3, 8.05], [0.55, 0.1, 0.36], 'verde')] };      // la zanahoria, pegada por delante
});

const BASE_COSA = 3;      // píxeles por unidad del tamaño mayor de una cosa
const FIG_COSAS = {};
function figCosa(id) {
  if (!FIG_COSAS[id]) { const d = COSAS[id]; FIG_COSAS[id] = new Figura({ medio: d.medio, alto: d.alto, bajo: d.bajo === undefined ? 1.2 : d.bajo, angs: d.angs || 1, incl: 20, piezas: d.piezas, mats: d.mats }); }
  return FIG_COSAS[id];
}
// el dibujito de un objeto para el marcador (unos 16 píxeles)
const ICONOS = {};
function iconoDe(id) {
  if (!ICONOS[id]) { const f = figCosa(id), t = f.tira(15 / (2 * f.def.medio)); ICONOS[id] = { c: t.c, w: t.w, h: t.h, ax: t.ax, ay: t.ay }; }
  return ICONOS[id];
}

// ---------- carteles: un tablón con letras de píxeles sobre un poste. Se pinta una vez a tamaño grande y se encoge con la distancia ----------
const BASE_CARTEL = 1.3;  // píxeles por unidad
const CARTELES = new Map();
function cartelDe(lineasTxt, fondo = '#22212c', tinta = '#ffcb3d', marco = '#f4f4f8') {
  const k = lineasTxt.join('|') + fondo + tinta;
  if (CARTELES.has(k)) return CARTELES.get(k);
  const w = Math.max(...lineasTxt.map(l => anchoTextoPx(l))) + 10, hTabla = lineasTxt.length * 10 + 7, poste = 14, [c, x] = lienzo(w, hTabla + poste);
  x.fillStyle = '#4a4e66'; x.fillRect((w >> 1) - 1, hTabla - 1, 3, poste + 1);
  x.fillStyle = '#1c1028'; x.fillRect((w >> 1) - 2, hTabla, 1, poste); x.fillRect((w >> 1) + 2, hTabla, 1, poste);
  x.fillStyle = '#1c1028'; x.fillRect(0, 0, w, hTabla);
  x.fillStyle = marco; x.fillRect(1, 1, w - 2, hTabla - 2);
  x.fillStyle = fondo; x.fillRect(2, 2, w - 4, hTabla - 4);
  lineasTxt.forEach((l, i) => escribePx(x, l, w >> 1, 5 + i * 10, tinta, null, 'centro'));      // los carteles son dibujo del mundo: letra de píxeles
  const s = { c, w, h: hTabla + poste };
  CARTELES.set(k, s);
  return s;
}

;
// Fans of Karts · LOS ADORNOS DE LOS MUNDOS 1 Y 2: playa, parque temático, centro comercial, desierto, minas y estadio. Se montan con
// las mismas piezas que todo lo demás (bolas, cajas y conos: cosas-modelos.js) y se fotografían igual. La cara de delante es -y.
// Los que cruzan la pista (cangrejo, tacita, carrito, rodadora, vagoneta) se colocan con movilEn (pista-temas-2.js).
'use strict';

Object.assign(COSAS, {
  // ---------- playa ----------
  palmera: { medio: 9, alto: 23, mats: { tronco: { c: '#b07a48', s: '#6e4628', l: '#d8a874' }, hoja: { c: '#3fae4a', s: '#1f6b3a', l: '#8be06a' }, coco: '#6e4628' },
    piezas: [CONO([0, 0, 3], [1.5, 1.25, 3], 'tronco'), CONO([0.7, 0, 8.6], [1.25, 1.05, 2.8], 'tronco', { g: [0, 0, 9] }), CONO([1.8, 0, 13.8], [1.05, 0.9, 2.7], 'tronco', { g: [0, 0, 15] }),
      CONO([3, 0, 18.3], [0.9, 0.8, 2.1], 'tronco', { g: [0, 0, 20] }),
      ...[0, 60, 120, 180, 240, 300].map(a => ESF([3.2 + Math.cos(a * RAD) * 4.2, Math.sin(a * RAD) * 4.2, 19.6], [4.6, 1.4, 0.7], 'hoja', { g: [a, 0, 22], parte: 2 })),
      ESF([2.6, -0.9, 19.4], [0.9, 0.9, 0.9], 'coco', { parte: 3 }), ESF([3.8, -0.4, 19.2], [0.9, 0.9, 0.9], 'coco', { parte: 3 })] },
  sombrilla: { medio: 7, alto: 12, mats: { tela: { c: '#ff5c8a', s: '#a8195a', l: '#ffb3cf' }, blanco: { c: '#f4f4f8', s: '#b8c0d0', l: '#ffffff' }, palo: '#d8d2c0', toalla: { c: '#22b8f0', plano: true }, raya: { c: '#ffe14d', plano: true } },
    piezas: [CONO([0, 0, 5], [0.3, 0.3, 5], 'palo'), CONO([0, 0, 10], [6.2, 0.4, 1.7], 'tela', { parte: 2 }), CONO([0, 0, 9.4], [6.3, 5.6, 0.25], 'blanco', { parte: 2 }), ESF([0, 0, 11.9], [0.6, 0.6, 0.6], 'blanco', { parte: 3 }),
      BLOQUE([3.2, -1, 0.15], [2, 3.6, 0.15], 'toalla', { parte: 4 }), BLOQUE([3.2, -1, 0.32], [2, 0.5, 0.05], 'raya', { parte: 4 })] },
  castillo: { medio: 6, alto: 10, mats: { arena: { c: '#f2d48a', s: '#c4a060', l: '#fff0c0' }, bandera: { c: '#ff3348', plano: true }, palo: '#6e4628', puerta: { c: '#b08850', plano: true } },
    piezas: [BLOQUE([0, 0, 2], [4, 3, 2], 'arena'), ...[[-3.6, -2.6], [3.6, -2.6], [-3.6, 2.6], [3.6, 2.6]].flatMap(([x, y]) => [CONO([x, y, 3.2], [1.6, 1.3, 3.2], 'arena', { parte: 2 }), CONO([x, y, 7.2], [1.5, 0.2, 0.9], 'arena', { parte: 2 })]),
      CONO([0, 0, 5.6], [2, 1.6, 1.6], 'arena', { parte: 3 }), CONO([0, 0, 8.3], [0.12, 0.12, 1.4], 'palo', { parte: 4 }), PL([0.9, -0.05, 9.2], [0.8, 0.1, 0.5], 'bandera'), PL([0, -3.05, 1.2], [1, 0.1, 1.2], 'puerta')] },
  cangrejo: { medio: 4.8, alto: 4.5, mats: { rojo: { c: '#ff5a3c', s: '#a82a18', l: '#ffa08a' }, ojo: { c: '#1c1028', plano: true }, blanco: { c: '#ffffff', plano: true } },
    piezas: [ESF([0, 0, 1.8], [2.8, 2, 1.4], 'rojo'), ...[-1, 1].flatMap(s => [ESF([s * 3.6, -1.4, 2.2], [1.3, 1, 0.9], 'rojo', { parte: 2 }), CONO([s * 0.8, -1.2, 3.5], [0.25, 0.25, 0.8], 'rojo', { parte: 3 }),
      ESF([s * 0.8, -1.3, 4.3], [0.55, 0.55, 0.55], 'blanco', { parte: 4 }), ESF([s * 0.8, -1.75, 4.3], [0.3, 0.2, 0.3], 'ojo', { parte: 5 }),
      ...[-0.8, 0.4, 1.4].map(y => BLOQUE([s * 2.9, y, 0.7], [0.9, 0.2, 0.2], 'rojo', { g: [0, 0, s * 30], parte: 6 }))])] },
  socorrista: { medio: 4.5, alto: 15, mats: { madera: { c: '#f4f4f8', s: '#a8b0c8', l: '#ffffff' }, rojo: { c: '#ff3348', s: '#a01030', l: '#ff9aa6' }, cruz: { c: '#ffffff', plano: true } },
    piezas: [...[[-2.5, -2], [2.5, -2], [-2.5, 2], [2.5, 2]].map(([x, y]) => BLOQUE([x * 0.8, y * 0.8, 4.5], [0.35, 0.35, 4.5], 'madera')), BLOQUE([0, 0, 9.2], [2.6, 2.2, 0.35], 'madera', { parte: 2 }),
      BLOQUE([0, 1.9, 11.5], [2.6, 0.3, 2.2], 'rojo', { parte: 3 }), PL([0, 1.55, 11.5], [0.35, 0.1, 1.2], 'cruz'), PL([0, 1.55, 11.5], [1.2, 0.1, 0.35], 'cruz'),
      ...[2.5, 5, 7.5].map(z => BLOQUE([0, -1.8, z], [2.2, 0.25, 0.2], 'madera', { parte: 4 }))] },
  // ---------- parque temático ----------
  noria: { medio: 13, alto: 28, angs: 1, mats: { metal: { c: '#e8f1ff', s: '#8f9bb3', l: '#ffffff' }, c1: { c: '#ff5c8a', s: '#a8195a', l: '#ffb3cf' }, c2: { c: '#22b8f0', s: '#0e6a9a', l: '#a8ecff' }, c3: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0' } },
    piezas: [BLOQUE([-4, 0, 7.5], [0.5, 0.6, 7.8], 'metal', { g: [0, 0, -16] }), BLOQUE([4, 0, 7.5], [0.5, 0.6, 7.8], 'metal', { g: [0, 0, 16] }), BLOQUE([0, 0, 0.4], [7, 1.6, 0.4], 'metal'),
      ...[0, 30, 60, 90, 120, 150].map(a => BLOQUE([0, 0.9, 15.5], [10.6, 0.25, 0.25], 'metal', { g: [0, 0, a], parte: 2 })), ESF([0, 0.4, 15.5], [1.3, 1.3, 1.3], 'c3', { parte: 3 }),
      ...Array.from({ length: 12 }, (_, i) => { const a = i * 30 * RAD; return ESF([Math.cos(a) * 10.6, 0.6, 15.5 + Math.sin(a) * 10.6], [1.4, 1.2, 1.3], ['c1', 'c2', 'c3'][i % 3], { parte: 4 + i }); })] },
  tiovivo: { medio: 9, alto: 14, mats: { techo: { c: '#ff5c8a', s: '#a8195a', l: '#ffb3cf' }, blanco: { c: '#f4f4f8', s: '#b8c0d0', l: '#ffffff' }, oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, caballo: { c: '#ffffff', s: '#c8c0e0', l: '#ffffff' } },
    piezas: [CONO([0, 0, 0.7], [8, 8, 0.7], 'blanco'), CONO([0, 0, 11.2], [8.6, 0.6, 2.6], 'techo', { parte: 2 }), CONO([0, 0, 8.4], [8.6, 8.6, 0.3], 'oro', { parte: 2 }), ESF([0, 0, 14], [0.9, 0.9, 0.9], 'oro', { parte: 3 }),
      CONO([0, 0, 4.8], [1.4, 1.4, 4], 'oro', { parte: 4 }),
      ...[-1, 1].flatMap(s => [CONO([s * 5, -2, 4.6], [0.22, 0.22, 4], 'oro', { parte: 5 }), ESF([s * 5, -2, 4.2], [0.9, 2, 1.1], 'caballo', { parte: 6 }), ESF([s * 5, -3.6, 5.3], [0.6, 0.9, 0.9], 'caballo', { parte: 6 })])] },
  globos: { medio: 3.5, alto: 15, mats: { r: { c: '#ff3348', s: '#a01030', l: '#ff9aa6', brillo: true }, a: { c: '#22b8f0', s: '#0e6a9a', l: '#a8ecff', brillo: true }, v: { c: '#5ef27a', s: '#1f9a4a', l: '#c0ffd0', brillo: true }, hilo: { c: '#f4f4f8', plano: true } },
    piezas: [ESF([-1.8, 0, 12.2], [1.7, 1.7, 2.1], 'r', { parte: 1 }), ESF([1.7, 0.4, 12.8], [1.7, 1.7, 2.1], 'a', { parte: 2 }), ESF([0, -0.6, 14.4], [1.6, 1.6, 2], 'v', { parte: 3 }),
      BLOQUE([-0.9, 0, 6], [0.08, 0.08, 4.4], 'hilo', { g: [0, 0, -10] }), BLOQUE([0.9, 0, 6], [0.08, 0.08, 4.4], 'hilo', { g: [0, 0, 10] })] },
  puesto: { medio: 5.5, alto: 12, mats: { madera: { c: '#c98a4b', s: '#8b5530', l: '#e8b884' }, rosa: { c: '#ff9ad0', s: '#d0609a', l: '#ffd0ea' }, blanco: { c: '#f4f4f8', s: '#b8c0d0', l: '#ffffff' }, raya: { c: '#ff5c8a', plano: true }, palo: '#d8d2c0' },
    piezas: [BLOQUE([0, 0, 2.6], [4.6, 2.6, 2.6], 'madera'), ...[-4.2, 4.2].map(x => CONO([x, -2.2, 7.4], [0.25, 0.25, 2.4], 'palo', { parte: 2 })), BLOQUE([0, 0, 10.1], [5.2, 3.2, 0.5], 'blanco', { parte: 3 }),
      ...[-3.6, -1.2, 1.2, 3.6].map(x => PL([x, -3.25, 10.1], [0.6, 0.1, 0.55], 'raya')), ...[-2, 0, 2].map((x, i) => ESF([x, -1, 6.6 + (i & 1)], [1.3, 1.3, 1.3], 'rosa', { parte: 4 + i }))] },
  taza: { medio: 5.2, alto: 6.5, mats: { taza: { c: '#5ef2d0', s: '#1f9a8a', l: '#c8fff0' }, plato: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0' }, lunar: { c: '#ffffff', plano: true } },
    piezas: [CONO([0, 0, 0.5], [5, 5, 0.5], 'plato'), CONO([0, 0, 3.3], [3, 4.4, 2.4], 'taza', { parte: 2 }), ESF([4.6, 0, 3.6], [0.9, 0.6, 1.4], 'taza', { parte: 3 }),
      ...[-2.2, 0, 2.2].map(x => PL([x, -3.75, 3.4], [0.5, 0.08, 0.5], 'lunar'))] },
  // ---------- centro comercial ----------
  carrito: { medio: 4.5, alto: 7.5, mats: { metal: { c: '#c3cbe0', s: '#6a7390', l: '#ffffff', brillo: true }, rojo: { c: '#e63946', s: '#a01030', l: '#ff9aa6' }, rueda: '#2b2d3a', bolsa: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0' } },
    piezas: [BLOQUE([0, 0, 4.3], [2.8, 3.6, 1.8], 'metal'), BLOQUE([0, 3.9, 6.6], [2.8, 0.3, 0.3], 'rojo', { parte: 2 }), ...[[-2.2, -3], [2.2, -3], [-2.2, 3], [2.2, 3]].map(([x, y]) => ESF([x, y, 0.8], [0.6, 0.6, 0.6], 'rueda', { parte: 3 })),
      BLOQUE([0, 0, 1.9], [2.4, 3.2, 0.2], 'metal', { parte: 4 }), BLOQUE([-0.6, 0.6, 6.7], [1.4, 1.2, 1.2], 'bolsa', { parte: 5 })] },
  maniqui: { medio: 2.6, alto: 14, mats: { piel: { c: '#f4f4f8', s: '#a8b0c8', l: '#ffffff' }, ropa: { c: '#8b5cf6', s: '#4a2a9a', l: '#c9b3ff' }, base: '#2b2d3a', precio: { c: '#ffcb3d', plano: true } },
    piezas: [CONO([0, 0, 0.3], [1.8, 1.8, 0.3], 'base'), CONO([0, 0, 2.6], [0.25, 0.25, 2.4], 'base'), ESF([0, 0, 7.6], [1.9, 1.2, 3], 'ropa', { parte: 2 }), ESF([0, 0, 12], [1.1, 1.1, 1.3], 'piel', { parte: 3 }),
      ESF([-2.2, 0, 7.6], [0.5, 0.5, 2.4], 'piel', { parte: 4 }), ESF([2.2, 0, 7.6], [0.5, 0.5, 2.4], 'piel', { parte: 4 }), PL([1.2, -1.25, 8.6], [0.7, 0.08, 0.45], 'precio')] },
  banco: { medio: 5.2, alto: 6, mats: { madera: { c: '#c98a4b', s: '#8b5530', l: '#e8b884' }, metal: '#3a4258' },
    piezas: [BLOQUE([0, 0, 2.6], [4.6, 1.5, 0.3], 'madera'), BLOQUE([0, 1.4, 4.4], [4.6, 0.25, 1.1], 'madera', { parte: 2 }), ...[-4, 4].map(x => BLOQUE([x, 0, 1.3], [0.3, 1.3, 1.3], 'metal', { parte: 3 }))] },
  papelera: { medio: 2.2, alto: 5.5, mats: { metal: { c: '#5a6378', s: '#3a4258', l: '#8f9bb3' }, tapa: '#2b2d3a', papel: { c: '#f4f4f8', plano: true } },
    piezas: [CONO([0, 0, 2.5], [1.6, 1.9, 2.5], 'metal'), CONO([0, 0, 5.1], [2, 2, 0.25], 'tapa', { parte: 2 }), ESF([0.6, -0.4, 5.5], [0.6, 0.6, 0.5], 'papel', { parte: 3 })] },
  expositor: { medio: 4, alto: 10, mats: { base: { c: '#f4f4f8', s: '#a8b0c8', l: '#ffffff' }, cristal: { c: '#bdeaff', s: '#6fb0e0', l: '#ffffff', brillo: true }, skin: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, etiqueta: { c: '#e63946', plano: true } },
    piezas: [BLOQUE([0, 0, 2.5], [3, 3, 2.5], 'base'), BLOQUE([0, 0, 7.2], [2.6, 2.6, 2.2], 'cristal', { parte: 2 }), ESF([0, 0, 7.4], [1.2, 1.2, 1.5], 'skin', { parte: 3 }), PL([0, -3.05, 3.4], [2.2, 0.1, 0.6], 'etiqueta')] },
  // ---------- desierto ----------
  cactus: { medio: 5, alto: 15, mats: { verde: { c: '#3fae4a', s: '#1f6b3a', l: '#8be06a' }, flor: { c: '#ff5c8a', plano: true } },
    piezas: [CONO([0, 0, 6.8], [1.6, 1.4, 6.8], 'verde'), ESF([0, 0, 13.6], [1.4, 1.4, 1.2], 'verde'), CONO([-2.4, 0, 6], [0.8, 0.8, 1.4], 'verde', { g: EJE_X, parte: 2 }), CONO([-3.4, 0, 8.4], [0.8, 0.7, 2.4], 'verde', { parte: 2 }),
      CONO([2.3, 0, 8.6], [0.75, 0.75, 1.3], 'verde', { g: EJE_X, parte: 3 }), CONO([3.2, 0, 10.6], [0.75, 0.65, 2], 'verde', { parte: 3 }), PL([0, -1.4, 14.5], [0.6, 0.1, 0.5], 'flor')] },
  roca: { medio: 7, alto: 8, mats: { roca: { c: '#d8925a', s: '#9a5a30', l: '#f2c08a' } },
    piezas: [ESF([0, 0, 3.4], [6, 4.4, 3.8], 'roca'), ESF([2.6, -1, 6], [3, 2.6, 2.4], 'roca', { parte: 2 }), ESF([-3, 0.6, 5.4], [2.2, 2.2, 2], 'roca', { parte: 3 })] },
  rodadora: { medio: 3.6, alto: 7, angs: 4, mats: { paja: { c: '#c4a060', s: '#8a6a38', l: '#f2d48a' }, rama: { c: '#8a6a38', plano: true } },
    piezas: [ESF([0, 0, 3.4], [3.2, 3.2, 3.2], 'paja'), ...[0, 45, 90, 135].map(a => BLOQUE([0, -3, 3.4], [2.8, 0.12, 0.25], 'rama', { g: [0, 0, a] })), ESF([1.2, -2.2, 4.6], [1.4, 1.2, 1.2], 'paja', { parte: 2 })] },
  craneo: { medio: 5, alto: 5, mats: { hueso: { c: '#f4ecd8', s: '#b8a888', l: '#ffffff' }, ojo: { c: '#2a1840', plano: true } },
    piezas: [ESF([0, 0, 2.4], [1.9, 2.4, 1.8], 'hueso'), ESF([0, -2.2, 1.6], [1.2, 1.2, 1.1], 'hueso'), ...[-1, 1].flatMap(s => [CONO([s * 2.8, 0, 3.4], [0.7, 0.2, 1.8], 'hueso', { g: [0, 0, s * 60], parte: 2 }),
      PL([s * 0.85, -2.2, 2.8], [0.5, 0.1, 0.5], 'ojo')])] },
  pregunta: { medio: 3.2, alto: 12, mats: { oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true } },
    piezas: [BLOQUE([-1.6, 0, 9.2], [0.7, 0.7, 1.2], 'oro'), BLOQUE([0, 0, 10.8], [1.9, 0.7, 0.7], 'oro'), BLOQUE([1.6, 0, 9.2], [0.7, 0.7, 1.4], 'oro'), BLOQUE([0.6, 0, 7.4], [1.2, 0.7, 0.7], 'oro'),
      BLOQUE([0, 0, 5.8], [0.7, 0.7, 1], 'oro'), BLOQUE([0, 0, 2.8], [0.8, 0.8, 0.8], 'oro', { parte: 2 })] },
  // ---------- minas ----------
  vagoneta: { medio: 5, alto: 8, mats: { madera: { c: '#8b5530', s: '#4a2a18', l: '#c98a4b' }, metal: { c: '#7d889e', s: '#3a4258', l: '#c3cbe0' }, oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, rueda: '#2b2d3a' },
    piezas: [BLOQUE([0, 0, 3.6], [3.4, 4, 2.2], 'madera'), BLOQUE([0, 0, 5.8], [3.6, 4.2, 0.3], 'metal', { parte: 2 }), BLOQUE([0, 0, 1.4], [3.6, 4.2, 0.3], 'metal', { parte: 2 }),
      ...[[-3.4, -2.6], [3.4, -2.6], [-3.4, 2.6], [3.4, 2.6]].map(([x, y]) => CONO([x, y, 1.1], [1.1, 1.1, 0.4], 'rueda', { g: EJE_X, parte: 3 })),
      ESF([-1.2, -0.6, 6.4], [1.4, 1.4, 1.1], 'oro', { parte: 4 }), ESF([1.3, 0.8, 6.5], [1.5, 1.4, 1.2], 'oro', { parte: 5 })] },
  viga: { medio: 6, alto: 15, mats: { madera: { c: '#8b5530', s: '#4a2a18', l: '#c98a4b' }, lampara: { c: '#ffcb3d', plano: true } },
    piezas: [BLOQUE([-4.6, 0, 7], [0.9, 0.9, 7], 'madera'), BLOQUE([4.6, 0, 7], [0.9, 0.9, 7], 'madera'), BLOQUE([0, 0, 14.2], [5.8, 1, 0.9], 'madera', { parte: 2 }), ESF([0, -0.6, 12.6], [0.7, 0.7, 0.9], 'lampara', { parte: 3 })] },
  gema: { medio: 4.5, alto: 9, mats: { a: { c: '#22e3ff', s: '#1f7fd0', l: '#d0fbff', brillo: true }, m: { c: '#c35cff', s: '#7a2ab0', l: '#f0c8ff', brillo: true }, roca: { c: '#5a4a66', s: '#2a2040', l: '#8a7aa0' } },
    piezas: [ESF([0, 0, 1.4], [4, 3, 1.6], 'roca'), CONO([0, 0, 4.6], [1.5, 0.2, 3.4], 'a', { parte: 2 }), CONO([-2.2, 0.4, 3.6], [1.1, 0.1, 2.4], 'm', { g: [0, 0, -24], parte: 3 }),
      CONO([2.2, -0.4, 3.4], [1, 0.1, 2.2], 'a', { g: [0, 0, 26], parte: 4 })] },
  dinamita: { medio: 3.5, alto: 6, mats: { caja: { c: '#c98a4b', s: '#8b5530', l: '#e8b884' }, rojo: { c: '#ff3348', s: '#a01030', l: '#ff9aa6' }, letra: { c: '#1c1028', plano: true } },
    piezas: [BLOQUE([0, 0, 1.8], [2.8, 2.2, 1.8], 'caja'), ...[-1.2, 0, 1.2].map(x => CONO([x, 0, 4.6], [0.5, 0.5, 1.2], 'rojo', { parte: 2 })), PL([0, -2.25, 2], [1.8, 0.1, 0.5], 'letra')] },
  // ---------- estadio ----------
  foco: { medio: 5, alto: 27, mats: { metal: { c: '#c3cbe0', s: '#6a7390', l: '#ffffff' }, panel: '#3a4258', luz: { c: '#fff9d0', plano: true } },
    piezas: [CONO([0, 0, 11], [1, 0.7, 11], 'metal'), BLOQUE([0, 0, 24], [4.4, 0.8, 2.6], 'panel', { parte: 2 }),
      ...[-3, -1, 1, 3].flatMap(x => [PL([x, -0.85, 25], [0.75, 0.1, 0.75], 'luz'), PL([x, -0.85, 23], [0.75, 0.1, 0.75], 'luz')])] },
  camaratv: { medio: 3.8, alto: 11, mats: { negro: { c: '#3a3f52', s: '#1c1f2a', l: '#6a7390' }, lente: { c: '#22e3ff', plano: true }, rojo: { c: '#ff3348', plano: true } },
    piezas: [...[-25, 25, 180].map(a => BLOQUE([Math.sin(a * RAD) * 1.6, Math.cos(a * RAD) * 1.6, 3.6], [0.25, 0.25, 3.8], 'negro', { g: [a, 0, 0] })), BLOQUE([0, 0, 8.4], [1.5, 2.8, 1.5], 'negro', { parte: 2 }),
      CONO([0, -3.4, 8.4], [1.1, 1.3, 0.8], 'negro', { g: EJE_Y, parte: 3 }), PL([0, -4.25, 8.4], [0.8, 0.1, 0.8], 'lente'), PL([1, -1, 10], [0.3, 0.1, 0.3], 'rojo')] },
  copa: { medio: 4.5, alto: 14, mats: { oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, base: '#2b2d3a' },
    piezas: [BLOQUE([0, 0, 1.4], [2.6, 2.6, 1.4], 'base'), CONO([0, 0, 4.4], [1.6, 0.5, 1.6], 'oro', { parte: 2 }), CONO([0, 0, 9.4], [0.8, 3.4, 3.4], 'oro', { parte: 3 }),
      ESF([-3.6, 0, 9.6], [0.9, 0.5, 1.6], 'oro', { parte: 4 }), ESF([3.6, 0, 9.6], [0.9, 0.5, 1.6], 'oro', { parte: 4 })] },
  altavoz: { medio: 3.4, alto: 10, mats: { negro: { c: '#3a3f52', s: '#1c1f2a', l: '#6a7390' }, cono: { c: '#8f9bb3', plano: true } },
    piezas: [BLOQUE([0, 0, 5], [2.6, 2, 5], 'negro'), ESF([0, -2, 7.4], [1.5, 0.2, 1.5], 'cono', { parte: 2 }), ESF([0, -2, 3], [1.9, 0.2, 1.9], 'cono', { parte: 2 })] },
});

;
// Fans of Karts · LOS ADORNOS DE LOS MUNDOS 3 Y 4: nieve, fondo del mar, volcán, selva, ciudad de neón, castillo y la torre del CEO.
// Igual que cosas-mundos-1.js: piezas sencillas fotografiadas, cara de delante en -y. Los que se mueven van con movilEn.
'use strict';

Object.assign(COSAS, {
  // ---------- nieve ----------
  pino: { medio: 6.5, alto: 21, mats: { hoja: { c: '#2f7a5a', s: '#1a4a38', l: '#4fa07a' }, nieve: { c: '#f4f8ff', s: '#b8c8e0', l: '#ffffff' }, tronco: '#5a3a2a' },
    piezas: [CONO([0, 0, 1.6], [1, 1, 1.6], 'tronco'), ...[[4, 5.8, 2.6], [3.4, 10.4, 2.4], [2.6, 14.6, 2.2], [1.8, 18.4, 2]].flatMap(([r, z, h], i) => [CONO([0, 0, z], [r + 1.4, 0.3, h + 1], 'hoja', { parte: 2 + i }),
      CONO([0, 0, z + h * 0.55], [r * 0.75, 0.2, h * 0.5], 'nieve', { parte: 2 + i })])] },
  muneco: { medio: 4, alto: 12, mats: { nieve: { c: '#f4f8ff', s: '#b8c8e0', l: '#ffffff' }, negro: { c: '#2b2d3a', s: '#14161f', l: '#4a4e66' }, zanahoria: { c: '#ff8a1f', plano: true }, bufanda: { c: '#e63946', s: '#a01030', l: '#ff9aa6' } },
    piezas: [ESF([0, 0, 2.6], [3, 3, 2.6], 'nieve'), ESF([0, 0, 6.6], [2.2, 2.2, 2], 'nieve', { parte: 2 }), ESF([0, 0, 9.4], [1.6, 1.6, 1.5], 'nieve', { parte: 3 }),
      CONO([0, 0, 11.2], [1.3, 1.2, 0.9], 'negro', { parte: 4 }), CONO([0, 0, 10.4], [2, 2, 0.15], 'negro', { parte: 4 }), CONO([0, -2, 9.3], [0.35, 0.05, 0.9], 'zanahoria', { g: EJE_Y, parte: 5 }),
      CONO([0, 0, 8.2], [1.9, 1.9, 0.4], 'bufanda', { parte: 6 }), PL([-0.6, -1.5, 9.8], [0.2, 0.08, 0.2], 'negro'), PL([0.6, -1.5, 9.8], [0.2, 0.08, 0.2], 'negro')] },
  pinguino: { medio: 3.2, alto: 7.5, mats: { negro: { c: '#2b2d3a', s: '#14161f', l: '#4a4e66' }, blanco: { c: '#ffffff', s: '#c8d0e0', l: '#ffffff' }, pico: { c: '#ffb020', plano: true } },
    piezas: [ESF([0, 0, 3.6], [2.2, 2, 3.4], 'negro'), ESF([0, -0.9, 3.2], [1.6, 1.3, 2.6], 'blanco', { parte: 2 }), ESF([0, 0, 6.6], [1.5, 1.4, 1.3], 'negro', { parte: 3 }),
      CONO([0, -1.6, 6.4], [0.4, 0.05, 0.6], 'pico', { g: EJE_Y, parte: 4 }), PL([-0.6, -1.25, 7], [0.2, 0.08, 0.2], 'blanco'), PL([0.6, -1.25, 7], [0.2, 0.08, 0.2], 'blanco'),
      ESF([-2.1, 0, 3.6], [0.5, 0.8, 1.8], 'negro', { g: [0, 0, -15], parte: 5 }), ESF([2.1, 0, 3.6], [0.5, 0.8, 1.8], 'negro', { g: [0, 0, 15], parte: 5 })] },
  bloquehielo: { medio: 4.5, alto: 7, mats: { hielo: { c: '#a8ecff', s: '#5ab0e0', l: '#ffffff', brillo: true } },
    piezas: [BLOQUE([0, 0, 2.8], [3.4, 2.8, 2.8], 'hielo', { g: [12, 0, 0] }), BLOQUE([2.4, -1.2, 5.8], [1.6, 1.4, 1.2], 'hielo', { g: [-20, 0, 0], parte: 2 })] },
  // ---------- fondo del mar ----------
  alga: { medio: 3, alto: 17, mats: { alga: { c: '#3fae6a', s: '#1f6b4a', l: '#8be0a6' } },
    piezas: [0, 1, 2, 3, 4, 5].map(i => ESF([Math.sin(i * 1.3) * 1.2, 0, 1.6 + i * 2.8], [1, 0.8, 1.8], 'alga', { g: [0, 0, Math.sin(i * 1.3) * 20], parte: 1 })).concat(
      [0, 1, 2, 3].map(i => ESF([2 + Math.sin(i * 1.7) * 0.8, 0.6, 1.4 + i * 2.6], [0.8, 0.7, 1.5], 'alga', { parte: 2 })))},
  coral: { medio: 5.5, alto: 10, mats: { rosa: { c: '#ff6fae', s: '#b0306a', l: '#ffc0dc' }, naranja: { c: '#ff9a3c', s: '#b05a18', l: '#ffd0a0' }, roca: { c: '#6a5a7a', s: '#3a2a4a', l: '#9a8aaa' } },
    piezas: [ESF([0, 0, 1], [4.6, 3.4, 1.4], 'roca'), CONO([-1, 0, 4.6], [0.8, 0.5, 3.4], 'rosa', { g: [0, 0, -14], parte: 2 }), CONO([-2.8, 0, 6.6], [0.5, 0.3, 1.8], 'rosa', { g: [0, 0, -50], parte: 2 }),
      CONO([0.8, 0, 6.8], [0.5, 0.35, 1.8], 'rosa', { g: [0, 0, 30], parte: 2 }), CONO([2.6, -0.6, 3.8], [0.7, 0.4, 2.6], 'naranja', { g: [0, 0, 22], parte: 3 }),
      ESF([3.6, -0.6, 6.6], [1, 1, 1], 'naranja', { parte: 3 }), ESF([-0.4, 0, 8.8], [0.9, 0.9, 0.9], 'rosa', { parte: 2 })] },
  medusa: { medio: 3.4, alto: 10, mats: { cuerpo: { c: '#e8a8ff', s: '#9a5ac8', l: '#ffe0ff', brillo: true }, tentaculo: { c: '#c88ae8', plano: true } },
    piezas: [ESF([0, 0, 8], [3, 3, 2.2], 'cuerpo'), CONO([0, 0, 6.2], [3, 3, 0.3], 'cuerpo', { parte: 2 }),
      ...[-2, -0.7, 0.7, 2].map((x, i) => BLOQUE([x, -0.4, 3.6 - (i & 1)], [0.2, 0.2, 2.4 + (i & 1)], 'tentaculo', { g: [0, 0, (i - 1.5) * 6] }))] },
  ancla: { medio: 4.5, alto: 11, mats: { hierro: { c: '#5a6378', s: '#2b2f3a', l: '#8f9bb3' }, oxido: { c: '#b0602a', plano: true } },
    piezas: [BLOQUE([0, 0, 5.6], [0.6, 0.6, 4.6], 'hierro'), CONO([0, 0, 10.4], [1.1, 1.1, 0.4], 'hierro', { g: EJE_Y }), BLOQUE([0, 0, 8.6], [2.4, 0.5, 0.4], 'hierro'),
      ESF([0, 0, 1.4], [4, 0.6, 1.4], 'hierro', { parte: 2 }), CONO([-3.8, 0, 2.6], [0.9, 0.1, 1.2], 'hierro', { parte: 2 }), CONO([3.8, 0, 2.6], [0.9, 0.1, 1.2], 'hierro', { parte: 2 }),
      PL([0.2, -0.65, 6], [0.4, 0.06, 1], 'oxido')] },
  cofre: { medio: 4.5, alto: 7, mats: { madera: { c: '#5a7a5a', s: '#2a4a3a', l: '#8aaa7a' }, oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true } },
    piezas: [BLOQUE([0, 0, 1.8], [3.6, 2.4, 1.8], 'madera'), BLOQUE([0, 0.6, 4.6], [3.6, 1.6, 1], 'madera', { g: [0, -24, 0], parte: 2 }), ESF([0, -0.4, 3.8], [2.6, 1.6, 0.8], 'oro', { parte: 3 }),
      PL([0, -2.45, 2.6], [0.6, 0.08, 0.6], 'oro')] },
  burbujas: { medio: 2.5, alto: 12, mats: { b: { c: '#d0f4ff', s: '#7ac0e8', l: '#ffffff', brillo: true } },
    piezas: [[0, 2, 1.2], [0.8, 5, 0.9], [-0.6, 7.6, 0.8], [0.4, 10, 0.6], [-1, 3.6, 0.5]].map(([x, z, r], i) => ESF([x, 0, z], [r, r, r], 'b', { parte: i }))},
  // ---------- volcán ----------
  rocalava: { medio: 6, alto: 7, mats: { roca: { c: '#3a2a3a', s: '#1c1020', l: '#5a4a5a' }, lava: { c: '#ff7a1a', plano: true }, brasa: { c: '#ffe14d', plano: true } },
    piezas: [ESF([0, 0, 3], [5.2, 4, 3.4], 'roca'), ESF([2.6, -0.8, 5.2], [2.4, 2, 2], 'roca', { parte: 2 }), PL([-1.6, -3.7, 3], [0.3, 0.1, 1.6], 'lava'), PL([-1, -3.75, 2], [1.2, 0.1, 0.25], 'lava'),
      PL([1.4, -3.6, 3.6], [0.25, 0.1, 1.2], 'brasa')] },
  fumarola: { medio: 4.5, alto: 15, mats: { roca: { c: '#4a3a4a', s: '#241a28', l: '#6a5a6a' }, humo: { c: '#9a90a8', s: '#6a6078', l: '#c8c0d8' }, lava: { c: '#ff7a1a', plano: true } },
    piezas: [CONO([0, 0, 2.6], [4, 1.6, 2.6], 'roca'), ESF([0, 0, 5.4], [1.4, 1.4, 0.4], 'lava', { parte: 2 }), ESF([0.4, 0, 8.2], [2, 2, 1.8], 'humo', { parte: 3 }), ESF([-0.6, 0, 11.4], [2.6, 2.4, 2], 'humo', { parte: 3 }),
      ESF([0.8, 0, 13.8], [2, 2, 1.4], 'humo', { parte: 3 })] },
  pcfuego: { medio: 4.5, alto: 12, mats: { caja: { c: '#c3cbe0', s: '#6a7390', l: '#ffffff' }, pantalla: { c: '#3a7de0', plano: true }, error: { c: '#ffffff', plano: true }, fuego: { c: '#ff7a1a', s: '#c03a0a', l: '#ffe14d' } },
    piezas: [BLOQUE([0, 0, 1], [3.6, 2.6, 1], 'caja'), BLOQUE([0, 0.4, 5], [3.4, 1, 2.8], 'caja', { parte: 2 }), PL([0, -0.62, 5], [2.9, 0.08, 2.3], 'pantalla'), PL([0, -0.7, 5.6], [1.8, 0.08, 0.3], 'error'),
      CONO([-1.6, 0, 9.4], [1.4, 0.1, 2.2], 'fuego', { parte: 3 }), CONO([1.2, 0, 9.8], [1.6, 0.1, 2.6], 'fuego', { parte: 4 }), CONO([0, 0.4, 8.8], [1.2, 0.1, 1.6], 'fuego', { parte: 5 })] },
  // ---------- selva ----------
  ceiba: { medio: 10, alto: 25, mats: { tronco: { c: '#6e5a40', s: '#3e3020', l: '#9a8264' }, hoja: { c: '#2f9a4a', s: '#1a5a2a', l: '#6ad070' }, liana: { c: '#3a7a3a', plano: true } },
    piezas: [CONO([0, 0, 7], [2.6, 1.6, 7], 'tronco'), ...[[-2.6, 0], [2.6, 0], [0, 2.4]].map(([x, y]) => CONO([x * 1.2, y, 1.4], [1, 0.4, 1.4], 'tronco', { g: [0, 0, x * 8] })),
      ESF([0, 0, 17], [9, 6.6, 4], 'hoja', { parte: 2 }), ESF([-4.6, 0.6, 20.2], [5, 4.4, 3.2], 'hoja', { parte: 2 }), ESF([4, -0.6, 21], [5, 4.4, 3.4], 'hoja', { parte: 2 }),
      BLOQUE([-5.4, -2, 11], [0.2, 0.2, 4], 'liana', { g: [0, 0, -6] }), BLOQUE([5, -2.4, 12], [0.2, 0.2, 3.4], 'liana', { g: [0, 0, 8] })] },
  helecho: { medio: 5.5, alto: 6, mats: { hoja: { c: '#4ab85a', s: '#1f6b3a', l: '#9ae88a' } },
    piezas: [-60, -30, 0, 30, 60, 180].map((a, i) => ESF([Math.sin(a * RAD) * 3, -Math.cos(a * RAD) * 1.6, 2.4], [0.9, 3.2, 0.5], 'hoja', { g: [a, 30, 0], parte: i }))},
  bicho: { medio: 5.5, alto: 6, mats: { caparazon: { c: '#7a3aed', s: '#3a1a8a', l: '#c9a0ff', brillo: true }, negro: { c: '#2b2d3a', s: '#14161f', l: '#4a4e66' }, ojo: { c: '#5ef27a', plano: true } },
    piezas: [ESF([0, 0.6, 3], [3.4, 4, 2.4], 'caparazon'), BLOQUE([0, 0.6, 3.2], [0.12, 4.1, 2.45], 'negro', { parte: 2 }), ESF([0, -3.6, 2.6], [1.8, 1.4, 1.4], 'negro', { parte: 3 }),
      PL([-0.8, -4.95, 2.9], [0.4, 0.08, 0.4], 'ojo'), PL([0.8, -4.95, 2.9], [0.4, 0.08, 0.4], 'ojo'),
      ...[-1, 1].flatMap(s => [BLOQUE([s * 1, -5, 4.6], [0.15, 0.15, 1.6], 'negro', { g: [0, s * 30, 0], parte: 4 }), ...[-1.8, 0.4, 2.6].map(y => BLOQUE([s * 3.6, y, 1], [1.1, 0.2, 0.2], 'negro', { g: [0, 0, -s * 28], parte: 5 }))])] },
  seta: { medio: 4.5, alto: 9, mats: { pie: { c: '#f4ecd8', s: '#b8a888', l: '#ffffff' }, sombrero: { c: '#e63946', s: '#a01030', l: '#ff9aa6' }, punto: { c: '#ffffff', plano: true } },
    piezas: [CONO([0, 0, 2.8], [1.4, 1, 2.8], 'pie'), ESF([0, 0, 6.6], [4, 4, 2.4], 'sombrero', { parte: 2 }), CONO([0, 0, 5.4], [3.9, 3.9, 0.3], 'pie', { parte: 3 }),
      PL([-1.6, -3.3, 6.8], [0.5, 0.1, 0.5], 'punto'), PL([1.2, -3.5, 6.2], [0.4, 0.1, 0.4], 'punto'), ESF([0, -1, 8.8], [0.6, 0.6, 0.3], 'punto', { parte: 4 })] },
  // ---------- ciudad de neón ----------
  farolaneon: { medio: 4, alto: 19, mats: { metal: { c: '#3a3f52', s: '#1c1f2a', l: '#6a7390' }, neon: { c: '#ff3df0', plano: true }, neon2: { c: '#22e3ff', plano: true } },
    piezas: [CONO([0, 0, 0.5], [1.4, 1.1, 0.5], 'metal'), CONO([0, 0, 8.6], [0.45, 0.45, 8.2], 'metal'), BLOQUE([1.8, 0, 16.6], [2, 0.4, 0.4], 'metal', { parte: 2 }),
      BLOQUE([3.2, 0, 15.8], [1, 0.6, 0.35], 'neon', { parte: 3 }), BLOQUE([0, -0.5, 10], [0.2, 0.1, 3], 'neon2', { parte: 4 })] },
  coche: { medio: 6, alto: 7, mats: { carroceria: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, cristal: { c: '#3a4258', s: '#1c2133', l: '#8fd0ff' }, rueda: '#2b2d3a', luz: { c: '#ffffff', plano: true }, cartel: { c: '#ff3df0', plano: true } },
    piezas: [BLOQUE([0, 0, 2.4], [3.2, 5.4, 1.3], 'carroceria'), BLOQUE([0, 0.6, 4.6], [2.8, 2.8, 1.1], 'cristal', { parte: 2 }), BLOQUE([0, 0.6, 6], [1.2, 0.6, 0.4], 'cartel', { parte: 3 }),
      ...[[-3.2, -3.4], [3.2, -3.4], [-3.2, 3.4], [3.2, 3.4]].map(([x, y]) => CONO([x, y, 1.2], [1.2, 1.2, 0.5], 'rueda', { g: EJE_X, parte: 4 })),
      PL([-2, -5.42, 2.6], [0.6, 0.08, 0.35], 'luz'), PL([2, -5.42, 2.6], [0.6, 0.08, 0.35], 'luz')] },
  holograma: { medio: 3.5, alto: 15, mats: { base: { c: '#3a3f52', s: '#1c1f2a', l: '#6a7390' }, holo: { c: '#5ef2f0', s: '#1f9ab0', l: '#d8ffff', brillo: true } },
    piezas: [CONO([0, 0, 0.8], [2.8, 2.4, 0.8], 'base'), ESF([0, 0, 6.8], [1.9, 1.3, 3], 'holo', { parte: 2 }), ESF([0, 0, 11.2], [1.3, 1.3, 1.4], 'holo', { parte: 3 }),
      CONO([0, 0, 13.2], [1.3, 0.1, 1], 'holo', { parte: 3 }), ESF([-2.4, 0, 8.6], [0.5, 0.5, 2.2], 'holo', { g: [0, 0, 40], parte: 4 })] },
  arcade: { medio: 3.5, alto: 12, mats: { mueble: { c: '#8b5cf6', s: '#4a2a9a', l: '#c9b3ff' }, pantalla: { c: '#22e3ff', plano: true }, boton: { c: '#ff3348', plano: true }, negro: '#1c1028' },
    piezas: [BLOQUE([0, 0, 5.6], [2.6, 2.2, 5.6], 'mueble'), PL([0, -2.22, 8.4], [2, 0.08, 1.6], 'pantalla'), BLOQUE([0, -2.6, 5.4], [2.4, 0.8, 0.4], 'negro', { parte: 2 }),
      PL([-0.8, -3.42, 5.4], [0.3, 0.08, 0.3], 'boton'), PL([0.6, -3.42, 5.4], [0.3, 0.08, 0.3], 'boton'), BLOQUE([0, -0.2, 11.4], [2.7, 2.4, 0.6], 'mueble', { parte: 3 })] },
  // ---------- castillo ----------
  torre: { medio: 6.5, alto: 27, mats: { piedra: { c: '#a8a0b8', s: '#5a5468', l: '#d8d0e8' }, tejado: { c: '#3a5ab0', s: '#1a2a6a', l: '#6a8ae0' }, ventana: { c: '#1c1028', plano: true }, bandera: { c: '#ffcb3d', plano: true } },
    piezas: [CONO([0, 0, 8.5], [4.6, 4.2, 8.5], 'piedra'), CONO([0, 0, 17.6], [5.2, 5.2, 0.8], 'piedra', { parte: 2 }), CONO([0, 0, 22], [5.4, 0.2, 3.8], 'tejado', { parte: 3 }),
      PL([0, -4.4, 12], [0.7, 0.1, 1.4], 'ventana'), PL([0, -4.35, 4.2], [1.4, 0.1, 2.2], 'ventana'), BLOQUE([0, 0, 26.6], [0.12, 0.12, 1], 'piedra', { parte: 4 }), PL([0.9, 0, 27.1], [0.8, 0.1, 0.45], 'bandera')] },
  andamio: { medio: 6, alto: 17, mats: { tubo: { c: '#c3cbe0', s: '#6a7390', l: '#ffffff' }, tabla: { c: '#c98a4b', s: '#8b5530', l: '#e8b884' }, red: { c: '#5ef27a', plano: true } },
    piezas: [...[-4.6, 4.6].flatMap(x => [BLOQUE([x, -1.8, 8], [0.3, 0.3, 8], 'tubo'), BLOQUE([x, 1.8, 8], [0.3, 0.3, 8], 'tubo')]), ...[5, 10.4, 15.6].map(z => BLOQUE([0, 0, z], [5, 2, 0.3], 'tabla', { parte: 2 })),
      BLOQUE([0, -1.8, 7.6], [4.7, 0.2, 0.2], 'tubo', { g: [0, 0, 0], parte: 3 }), PL([0, -2, 12.8], [4.4, 0.08, 2], 'red')] },
  caballero: { medio: 3.5, alto: 11, mats: { armadura: { c: '#c3cbe0', s: '#6a7390', l: '#ffffff', brillo: true }, capa: { c: '#e63946', s: '#a01030', l: '#ff9aa6' }, negro: { c: '#1c1028', plano: true }, espada: { c: '#f4f4f8', s: '#a8b0c8', l: '#ffffff' } },
    piezas: [CONO([-0.9, 0, 1.8], [0.7, 0.6, 1.8], 'armadura'), CONO([0.9, 0, 1.8], [0.7, 0.6, 1.8], 'armadura'), ESF([0, 0, 5.4], [1.9, 1.4, 2.2], 'armadura', { parte: 2 }),
      ESF([0, 0.9, 5.2], [1.8, 0.5, 2.6], 'capa', { parte: 3 }), ESF([0, 0, 8.6], [1.2, 1.2, 1.4], 'armadura', { parte: 4 }), PL([0, -1.2, 8.7], [0.8, 0.08, 0.15], 'negro'),
      BLOQUE([2.4, -0.6, 6.8], [0.25, 0.25, 3], 'espada', { g: [0, -10, 0], parte: 5 }), BLOQUE([2.4, -0.6, 4.4], [0.9, 0.3, 0.25], 'armadura', { parte: 5 })] },
  estandarte: { medio: 3, alto: 17, mats: { palo: '#6e4628', tela: { c: '#8b5cf6', s: '#4a2a9a', l: '#c9b3ff' }, oro: { c: '#ffcb3d', plano: true } },
    piezas: [CONO([0, 0, 8.4], [0.3, 0.3, 8.4], 'palo'), BLOQUE([0, 0, 16.4], [2.6, 0.2, 0.2], 'palo'), BLOQUE([0, 0, 12.2], [2.2, 0.2, 4], 'tela', { parte: 2 }), PL([0, -0.25, 12.6], [1, 0.08, 1.2], 'oro')] },
  // ---------- torre del CEO ----------
  estatua: { medio: 4.5, alto: 20, mats: { oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, marmol: { c: '#f4f4f8', s: '#a8b0c8', l: '#ffffff' }, corbata: { c: '#e63946', plano: true } },
    piezas: [BLOQUE([0, 0, 2.6], [3.6, 3.6, 2.6], 'marmol'), CONO([-1, 0, 7.4], [0.9, 0.8, 2.2], 'oro', { parte: 2 }), CONO([1, 0, 7.4], [0.9, 0.8, 2.2], 'oro', { parte: 2 }),
      ESF([0, 0, 12.2], [2.6, 1.8, 3.2], 'oro', { parte: 3 }), ESF([0, 0, 16.8], [1.6, 1.6, 1.8], 'oro', { parte: 4 }), PL([0, -1.85, 12], [0.4, 0.08, 2], 'corbata'),
      ESF([3, 0, 15], [0.7, 0.7, 2.6], 'oro', { g: [0, 0, -30], parte: 5 }), ESF([-2.8, 0, 11.6], [0.7, 0.7, 2.2], 'oro', { g: [0, 0, 20], parte: 5 })] },
  helicoptero: { medio: 12, alto: 10, mats: { cuerpo: { c: '#1c1f2a', s: '#0c0e14', l: '#4a4e66', brillo: true }, cristal: { c: '#8fd0ff', s: '#3a7de0', l: '#ffffff' }, oro: { c: '#ffcb3d', plano: true }, pala: '#3a3f52' },
    piezas: [ESF([0, 0, 4], [3.4, 4.6, 2.8], 'cuerpo'), ESF([0, -2.6, 4.6], [2.6, 2.2, 1.8], 'cristal', { parte: 2 }), CONO([0, 7, 4.6], [1.2, 0.5, 4], 'cuerpo', { g: [0, -90, 0], parte: 3 }),
      BLOQUE([0, 0, 7.4], [11, 0.6, 0.12], 'pala', { g: [30, 0, 0], parte: 4 }), BLOQUE([0, 0, 7.4], [11, 0.6, 0.12], 'pala', { g: [-60, 0, 0], parte: 4 }), CONO([0, 0, 6.8], [0.5, 0.5, 0.6], 'pala', { parte: 4 }),
      ...[-2.6, 2.6].map(x => BLOQUE([x, 0, 0.4], [0.3, 4, 0.3], 'pala', { parte: 5 })), PL([0, -0.2, 4.2], [3.42, 0.1, 0.4], 'oro')] },
  saco: { medio: 3.5, alto: 7, mats: { saco: { c: '#c9a060', s: '#8a6a38', l: '#f2d48a' }, cuerda: '#6e4628', dolar: { c: '#3fae4a', plano: true } },
    piezas: [ESF([0, 0, 2.8], [2.8, 2.6, 2.8], 'saco'), CONO([0, 0, 5.8], [0.9, 1.3, 0.8], 'saco', { parte: 2 }), CONO([0, 0, 5.2], [1, 1, 0.25], 'cuerda', { parte: 3 }),
      PL([0, -2.5, 3], [0.25, 0.08, 1.2], 'dolar'), PL([0, -2.55, 3.4], [0.8, 0.08, 0.25], 'dolar'), PL([0, -2.55, 2.4], [0.8, 0.08, 0.25], 'dolar')] },
  robot: { medio: 3.5, alto: 10, mats: { metal: { c: '#c3cbe0', s: '#6a7390', l: '#ffffff' }, negro: { c: '#2b2d3a', s: '#14161f', l: '#4a4e66' }, ojo: { c: '#ff3348', plano: true }, azul: { c: '#3a7de0', plano: true } },
    piezas: [CONO([0, 0, 1], [2.6, 2.4, 1], 'negro'), BLOQUE([0, 0, 4.6], [2.2, 1.8, 2.6], 'metal', { parte: 2 }), PL([0, -1.85, 4.8], [1.4, 0.08, 1], 'azul'), BLOQUE([0, 0, 8.4], [1.6, 1.4, 1.2], 'metal', { parte: 3 }),
      PL([0, -1.45, 8.5], [1.1, 0.08, 0.3], 'ojo'), CONO([0, 0, 10], [0.15, 0.15, 0.5], 'negro', { parte: 4 }), ESF([0, 0, 10.6], [0.4, 0.4, 0.4], 'ojo', { parte: 4 })] },
  clima: { medio: 4.5, alto: 6, mats: { caja: { c: '#d8dce8', s: '#8f9bb3', l: '#ffffff' }, rejilla: { c: '#5a6378', plano: true } },
    piezas: [BLOQUE([0, 0, 2.8], [3.8, 2.6, 2.8], 'caja'), ESF([1, -2.62, 3], [1.9, 0.08, 1.9], 'rejilla'), ...[1.4, 2.6, 3.8, 5].map(z => PL([-2.6, -2.62, z - 0.6], [0.8, 0.08, 0.15], 'rejilla'))] },
});

;
// Fans of Karts · LO QUE CAE, LO QUE MUERDE Y LO QUE VUELA: rocas, témpanos, bombas de lava, balones gigantes, cocos, tiburones y los
// guiños de Fans of Rumble que pasan volando al fondo (la MechaVaca con sus cohetes, el dirigible de Microblizz, el globo de CrazyBunny).
'use strict';

Object.assign(COSAS, {
  pedrusco: { medio: 5, alto: 9, mats: { roca: { c: '#8a7a6a', s: '#4a3e34', l: '#b8a890' } },
    piezas: [ESF([0, 0, 4], [4.4, 3.8, 3.8], 'roca'), ESF([1.8, -1.2, 6.4], [2.2, 2, 1.8], 'roca', { parte: 2 }), ESF([-2.2, 0.6, 2.6], [1.8, 1.8, 1.6], 'roca', { parte: 3 })] },
  carambano: { medio: 3.5, alto: 13, mats: { hielo: { c: '#bdeaff', s: '#6fb0e0', l: '#ffffff', brillo: true } },
    piezas: [CONO([0, 0, 6.4], [0.2, 2.8, 6], 'hielo'), CONO([1.8, 0.4, 8.6], [0.2, 1.4, 3.4], 'hielo', { parte: 2 }), CONO([-1.7, -0.4, 9], [0.2, 1.3, 3], 'hielo', { parte: 3 })] },
  bomba: { medio: 4.5, alto: 9, mats: { roca: { c: '#3a2a3a', s: '#1c1020', l: '#5a4a5a' }, lava: { c: '#ff7a1a', plano: true }, brasa: { c: '#ffe14d', plano: true } },
    piezas: [ESF([0, 0, 4.2], [3.8, 3.6, 3.8], 'roca'), PL([-1, -3.5, 4.6], [0.4, 0.1, 2], 'lava'), PL([1.2, -3.5, 3.6], [1.4, 0.1, 0.3], 'lava'), PL([0.4, -3.6, 5.6], [0.3, 0.1, 0.8], 'brasa'),
      ESF([0, 0, 8.2], [1.8, 1.8, 1.2], 'lava', { parte: 2 })] },
  balon: { medio: 5, alto: 10, mats: { blanco: { c: '#ffffff', s: '#b8c0d0', l: '#ffffff', brillo: true }, negro: { c: '#2b2d3a', plano: true } },
    piezas: [ESF([0, 0, 5], [4.6, 4.6, 4.6], 'blanco'), PL([0, -4.5, 5], [1.3, 0.1, 1.3], 'negro'), PL([-3, -3.3, 7], [0.9, 0.1, 0.9], 'negro'), PL([3, -3.3, 7], [0.9, 0.1, 0.9], 'negro'),
      PL([-3, -3.3, 2.6], [0.9, 0.1, 0.8], 'negro'), PL([3, -3.3, 2.6], [0.9, 0.1, 0.8], 'negro')] },
  coco: { medio: 3.5, alto: 7, mats: { coco: { c: '#7a5030', s: '#4a2e18', l: '#a8784c' }, punto: { c: '#2a1a10', plano: true } },
    piezas: [ESF([0, 0, 3.2], [3, 2.8, 3], 'coco'), PL([-0.8, -2.75, 4], [0.35, 0.1, 0.35], 'punto'), PL([0.8, -2.75, 4], [0.35, 0.1, 0.35], 'punto'), PL([0, -2.85, 3], [0.35, 0.1, 0.35], 'punto')] },
  tiburon: { medio: 5.5, alto: 9, mats: { gris: { c: '#6a8aa8', s: '#3a5070', l: '#a8c4dc' }, blanco: { c: '#ffffff', s: '#c8d4e0', l: '#ffffff' }, boca: { c: '#a01030', plano: true }, diente: { c: '#ffffff', plano: true }, ojo: { c: '#1c1028', plano: true } },
    piezas: [ESF([0, 0, 2.6], [3.4, 4.6, 2.6], 'gris'), ESF([0, -1.6, 1.8], [2.8, 3, 1.6], 'blanco', { parte: 2 }), CONO([0, 1.2, 6.4], [2.2, 0.2, 2.6], 'gris', { g: [0, 0, -12], parte: 3 }),
      PL([0, -4.4, 2.2], [2, 0.1, 0.9], 'boca'), ...[-1.4, -0.5, 0.5, 1.4].map(x => PL([x, -4.5, 2.8], [0.25, 0.1, 0.35], 'diente')), PL([-1.8, -3.6, 3.6], [0.35, 0.1, 0.35], 'ojo'), PL([1.8, -3.6, 3.6], [0.35, 0.1, 0.35], 'ojo')] },
  // ---------- de fondo ----------
  mechavaca: { medio: 11, alto: 24, bajo: 4, mats: { rosa: { c: '#ff8fc8', s: '#b84f86', l: '#ffd0ea' }, oscuro: { c: '#b84f86', s: '#7a2a5a', l: '#ff8fc8' }, cristal: { c: '#9fe3ff', s: '#5ab0e0', l: '#ffffff', brillo: true },
    vaca: { c: '#ffffff', s: '#d8d0e0', l: '#ffffff' }, mancha: { c: '#2b2d3a', plano: true }, morro: { c: '#ffb3cf', plano: true }, fuego: { c: '#ff8a1f', s: '#c03a0a', l: '#ffe14d' }, pie: '#3b3d47' },
    piezas: [ESF([0, 0, 11], [7.4, 5.6, 7], 'rosa'), BLOQUE([0, -5.4, 8.4], [5.6, 0.3, 0.9], 'vaca', { parte: 2 }), ...[-1, 1].flatMap(s => [BLOQUE([s * 4, 0, 3.6], [1.6, 2, 2.6], 'oscuro', { parte: 3 }),
      BLOQUE([s * 4, 0, 1], [1.9, 2.4, 0.6], 'pie', { parte: 3 }), CONO([s * 4, 0, -1.6], [1.2, 0.1, 2], 'fuego', { parte: 4 }), ESF([s * 9, 0, 11], [2, 2, 3.4], 'rosa', { parte: 5 }),
      BLOQUE([s * 9.2, 0, 7.4], [1.6, 1.6, 0.8], 'pie', { parte: 5 }), CONO([s * 5, 0, 18.4], [1.2, 0.2, 2.2], 'rosa', { g: [0, 0, s * 25], parte: 6 })]),
      ESF([0, -2.4, 16], [5.6, 4.4, 4.4], 'cristal', { parte: 7 }), ESF([0, -4.2, 15.8], [3.4, 2.4, 3], 'vaca', { parte: 8 }), PL([-1.6, -6.55, 16.8], [1, 0.08, 0.8], 'mancha'),
      PL([-1.2, -6.62, 16.2], [0.3, 0.08, 0.3], 'mancha'), PL([1.2, -6.62, 16.2], [0.3, 0.08, 0.3], 'mancha'), PL([0, -6.66, 14.6], [1.6, 0.08, 0.8], 'morro')] },
  dirigible: { medio: 14, alto: 12, mats: { lona: { c: '#e8ecf4', s: '#a8b0c8', l: '#ffffff' }, rojo: { c: '#e63946', plano: true }, cabina: '#3a4258', letra: { c: '#ffffff', plano: true } },
    piezas: [ESF([0, 0, 7.4], [13, 4, 4.4], 'lona'), BLOQUE([0, 0, 2.4], [3, 1.4, 1], 'cabina', { parte: 2 }), PL([0, -3.9, 7.6], [6.4, 0.1, 1.8], 'rojo'), PL([-3, -4.05, 7.6], [1.4, 0.08, 0.35], 'letra'),
      PL([1, -4.05, 7.6], [1.8, 0.08, 0.35], 'letra'), CONO([-12.6, 0, 7.4], [0.2, 2.8, 2.2], 'rojo', { g: EJE_X, parte: 3 })] },
  globoconejo: { medio: 7, alto: 22, mats: { blanco: { c: '#ffffff', s: '#d0c8e8', l: '#ffffff' }, rosa: { c: '#ff9ab8', plano: true }, ojo: { c: '#7c3aed', plano: true }, negro: { c: '#1c1028', plano: true }, oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0' }, hilo: { c: '#f4f4f8', plano: true } },
    piezas: [ESF([0, 0, 13], [5.6, 4.8, 5.2], 'blanco'), ESF([-2.6, 0, 20.4], [1.3, 1, 3.4], 'blanco', { g: [0, 0, -16], parte: 2 }), ESF([2.8, 0, 20.4], [1.3, 1, 3.4], 'blanco', { g: [0, 0, 20], parte: 2 }),
      PL([-2.6, -1.05, 20.4], [0.5, 0.06, 2], 'rosa'), PL([2.8, -1.05, 20.4], [0.5, 0.06, 2], 'rosa'), PL([2, -4.7, 14.2], [1, 0.1, 1], 'ojo'), PL([-2, -4.7, 14.2], [0.45, 0.1, 0.45], 'negro'),
      PL([0, -4.85, 11.2], [1.8, 0.1, 0.5], 'negro'), CONO([0, 0, 18.4], [1.6, 1.2, 0.8], 'oro', { parte: 3 }), BLOQUE([0, 0, 4], [0.1, 0.1, 4], 'hilo')] },
  // ---------- el tutorial: La Madriguera de CrazyBunny (la de Fans of Roguelite), zanahorias y vacas ----------
  madriguera: { medio: 13, alto: 15, mats: { cesped: { c: '#5cbf4a', s: '#2f7a3a', l: '#8be06a' }, tierra: { c: '#8a6038', s: '#5a3a20', l: '#b08050' }, puerta: { c: '#c98a4b', s: '#8b5530', l: '#e8b884' },
    pomo: { c: '#ffcb3d', plano: true }, ventana: { c: '#fff3a0', plano: true }, marco: '#5a3a20', piedra: { c: '#a8a0b8', s: '#5a5468', l: '#d8d0e8' }, humo: { c: '#e8e4f0', s: '#a8a0b8', l: '#ffffff' }, flor: { c: '#ff5c8a', plano: true } },
    piezas: [ESF([0, 2, 4.6], [12, 9, 8.6], 'cesped'), CONO([0, -6.2, 4], [4.2, 4.2, 1.2], 'tierra', { g: EJE_Y, parte: 2 }), CONO([0, -7.2, 4], [3.4, 3.4, 0.6], 'puerta', { g: EJE_Y, parte: 3 }),
      PL([1.8, -7.85, 4], [0.4, 0.08, 0.4], 'pomo'), ESF([-7.4, -4.4, 7], [1.6, 0.4, 1.4], 'marco', { parte: 4 }), PL([-7.4, -4.85, 7], [1.1, 0.06, 0.9], 'ventana'),
      ESF([7.6, -4.2, 7.4], [1.6, 0.4, 1.4], 'marco', { parte: 5 }), PL([7.6, -4.65, 7.4], [1.1, 0.06, 0.9], 'ventana'), CONO([5, 4, 12.6], [1.4, 1.2, 2], 'piedra', { parte: 6 }),
      ESF([5.4, 4, 15.2], [1.4, 1.4, 1], 'humo', { parte: 7 }), ...[-9, -5, 5, 9].map((x, i) => PL([x, -7.6 + Math.abs(x) * 0.25, 0.8], [0.6, 0.08, 0.6], 'flor'))] },
  zanahoria: { medio: 3, alto: 12, mats: { naranja: { c: '#ff8a1f', s: '#c05a0a', l: '#ffc070' }, hoja: { c: '#3fae4a', s: '#1f6b3a', l: '#8be06a' }, raya: { c: '#c05a0a', plano: true } },
    piezas: [CONO([0, 0, 3.6], [0.4, 2.2, 3.6], 'naranja'), PL([0, -1.6, 4.4], [1, 0.1, 0.15], 'raya'), PL([0, -1.4, 2.6], [0.7, 0.1, 0.15], 'raya'),
      ...[-25, 0, 25].map((a, i) => ESF([Math.sin(a * RAD) * 1.6, 0, 9 + (i === 1 ? 0.8 : 0)], [0.6, 0.5, 2.2], 'hoja', { g: [0, 0, a], parte: 2 }))] },
  vaca: { medio: 5.5, alto: 8, mats: { blanco: { c: '#ffffff', s: '#c8c0d8', l: '#ffffff' }, mancha: { c: '#2b2d3a', plano: true }, morro: { c: '#ffb3cf', s: '#d07a9a', l: '#ffd8e8' }, cuerno: '#f3e6cc', pata: '#2b2d3a' },
    piezas: [ESF([0, 1, 4.4], [3.4, 4.6, 2.6], 'blanco'), ...[[-1.8, -1.8], [1.8, -1.8], [-1.8, 3.6], [1.8, 3.6]].map(([x, y]) => BLOQUE([x, y, 1.2], [0.5, 0.5, 1.2], 'pata')),
      ESF([0, -3.8, 6], [2, 1.8, 1.8], 'blanco', { parte: 2 }), ESF([0, -5.2, 5.2], [1.4, 0.8, 1], 'morro', { parte: 3 }), PL([2.6, -1.6, 5.4], [0.9, 0.08, 0.8], 'mancha'),
      PL([-2, 2.4, 6.4], [1, 0.08, 0.7], 'mancha'), PL([-0.7, -5.45, 6.6], [0.3, 0.06, 0.3], 'mancha'), PL([0.7, -5.45, 6.6], [0.3, 0.06, 0.3], 'mancha'),
      CONO([-1.6, -3.6, 8], [0.3, 0.1, 0.7], 'cuerno', { parte: 4 }), CONO([1.6, -3.6, 8], [0.3, 0.1, 0.7], 'cuerno', { parte: 4 })] },
});

;
// Fans of Karts · LOS MODELOS DE LOS OBJETOS NUEVOS (objetos-2.js): el martillo de baneo, la bellota de MadSquirrel, la ventana de spam,
// el router del lag, el ticket de reembolso, el bot de emparejamiento, el tren del hype, el móvil del influencer y la tarjeta de la
// microtransacción. La MechaVaca que cae es la del suelo (vacaSuelo, bichos.js).
'use strict';

Object.assign(COSAS, {
  martillo: { medio: 6, alto: 11, angs: 8, mats: { mango: { c: '#8b5530', s: '#4a2a18', l: '#c98a4b' }, cabeza: { c: '#e63946', s: '#8a1020', l: '#ff8fa0', brillo: true }, letra: { c: '#ffffff', plano: true }, cinta: '#ffcb3d' },
    piezas: [CONO([0, 0, 4.2], [0.6, 0.6, 4.2], 'mango', { g: [0, 0, 0] }), BLOQUE([0, 0, 1.6], [0.75, 0.75, 0.7], 'cinta', { parte: 2 }), BLOQUE([0, 0, 9], [4.6, 2, 2], 'cabeza', { parte: 3 }),
      PL([0, -2.06, 9], [2.6, 0.06, 0.9], 'letra')] },
  bellota: { medio: 3, alto: 7, angs: 8, mats: { fruto: { c: '#c98a4b', s: '#8b5530', l: '#e8b07a' }, gorro: { c: '#6e4628', s: '#3b2410', l: '#a0703a' }, rabo: '#3b2410' },
    piezas: [ESF([0, 0, 2.9], [2.3, 2.3, 2.8], 'fruto'), ESF([0, 0, 4.8], [2.6, 2.6, 1.3], 'gorro', { parte: 2 }), CONO([0, 0, 6.4], [0.3, 0.3, 0.6], 'rabo', { parte: 3 })] },
  spam: { medio: 5.4, alto: 9, angs: 8, mats: { marco: { c: '#f4f4f8', s: '#a8b0c8', l: '#ffffff' }, barra: { c: '#3a7de0', plano: true }, aviso: { c: '#ff3348', s: '#a01030', l: '#ff9aa6' }, texto: { c: '#2b2d3a', plano: true } },
    piezas: [BLOQUE([0, 0, 4.6], [4.6, 0.5, 3.6], 'marco'), PL([0, -0.56, 7.4], [4.6, 0.06, 0.8], 'barra'), ...[5.6, 4.4, 3.2].map(z => PL([-0.6, -0.56, z], [3.2, 0.06, 0.25], 'texto')),
      ESF([4.2, -0.4, 8.2], [1.4, 1, 1.4], 'aviso', { parte: 2 })] },
  lag: { medio: 5, alto: 9, angs: 8, mats: { caja: { c: '#2b2d3a', s: '#16151c', l: '#4a4e66' }, antena: '#4a4e66', luz: { c: '#ff3348', plano: true }, ok: { c: '#5ef27a', plano: true } },
    piezas: [BLOQUE([0, 0, 1.6], [4, 2.4, 1.2], 'caja'), ...[-2.6, 2.6].map(x => CONO([x, 1.4, 5.2], [0.35, 0.3, 3], 'antena', { g: [0, 0, x > 0 ? -12 : 12], parte: 2 })),
      ...[-2, -0.7, 0.6].map((x, i) => PL([x, -2.46, 1.8], [0.45, 0.06, 0.35], i === 2 ? 'luz' : 'ok'))] },
  reembolso: { medio: 4.6, alto: 9, angs: 8, mats: { papel: { c: '#fff6ea', s: '#d8c8b0', l: '#ffffff' }, tinta: { c: '#2b2d3a', plano: true }, verde: { c: '#5ef27a', s: '#2f8a1f', l: '#c8ffd0' } },
    piezas: [BLOQUE([0, 0, 4.6], [3, 0.3, 4.2], 'papel'), ...[7, 5.8, 4.6, 3.4].map((z, i) => PL([i === 3 ? 0.8 : -0.4, -0.34, z], [i === 3 ? 1.6 : 2.2, 0.06, 0.22], 'tinta')),
      CONO([0, -0.5, 1.6], [1.6, 1.6, 0.35], 'verde', { g: EJE_Y, parte: 2 })] },
  botmini: { medio: 3.6, alto: 7, angs: 8, mats: { cuerpo: { c: '#c3cbe0', s: '#6a7390', l: '#ffffff' }, ojo: { c: '#22e3ff', plano: true }, rueda: '#2b2d3a', antena: '#ff3348' },
    piezas: [BLOQUE([0, 0, 3.4], [2.4, 2, 2], 'cuerpo'), ...[-1, 1].map(s => CONO([s * 2.6, 0, 1.2], [1.1, 1.1, 0.5], 'rueda', { g: EJE_X, parte: 2 })), PL([-0.9, -2.06, 3.8], [0.5, 0.06, 0.5], 'ojo'),
      PL([0.9, -2.06, 3.8], [0.5, 0.06, 0.5], 'ojo'), CONO([0, 0, 6.2], [0.2, 0.2, 0.9], 'antena', { parte: 3 }), ESF([0, 0, 7.1], [0.5, 0.5, 0.5], 'antena', { parte: 3 })] },
  tren: { medio: 6, alto: 10, angs: 8, mats: { locomotora: { c: '#ff3df0', s: '#9b1a90', l: '#ffa8f6' }, negro: '#2b2d3a', oro: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, cristal: { c: '#9fe3ff', plano: true } },
    piezas: [BLOQUE([0, 0.6, 3.6], [2.6, 3.6, 2], 'locomotora'), BLOQUE([0, -2.2, 6.4], [2.4, 1.4, 1.6], 'locomotora', { parte: 2 }), CONO([0, 3.2, 7.2], [0.9, 1.2, 1.6], 'negro', { parte: 3 }),
      ...[-1, 1].flatMap(s => [CONO([s * 2.8, 2.4, 1.4], [1.3, 1.3, 0.5], 'negro', { g: EJE_X, parte: 4 }), CONO([s * 2.8, -1.6, 1.4], [1.3, 1.3, 0.5], 'negro', { g: EJE_X, parte: 4 })]),
      BLOQUE([0, 4.3, 2.4], [2.8, 0.4, 0.5], 'oro', { parte: 5 }), PL([0, -3.66, 6.6], [1.6, 0.06, 0.8], 'cristal')] },
  influencer: { medio: 4.6, alto: 10, angs: 8, mats: { movil: { c: '#2b2d3a', s: '#16151c', l: '#4a4e66' }, pantalla: { c: '#ff5c8a', plano: true }, aro: { c: '#fff3a0', s: '#ffcb3d', l: '#ffffff', brillo: true }, palo: '#9aa5ba' },
    piezas: [CONO([0, 0, 2.6], [0.3, 0.3, 2.6], 'palo'), CONO([0, 0, 7.2], [3.6, 3.6, 0.45], 'aro', { g: EJE_Y, parte: 2 }), BLOQUE([0, -0.4, 7.2], [1.4, 0.3, 2.4], 'movil', { parte: 3 }),
      PL([0, -0.75, 7.3], [1.1, 0.06, 2], 'pantalla')] },
  tarjeta: { medio: 5, alto: 8, angs: 8, mats: { plastico: { c: '#ffcb3d', s: '#c9841a', l: '#fff3a0', brillo: true }, banda: { c: '#2b2d3a', plano: true }, chip: { c: '#c3cbe0', plano: true }, logo: { c: '#e63946', plano: true } },
    piezas: [BLOQUE([0, 0, 4.2], [4.4, 0.3, 2.8], 'plastico', { g: [0, 0, 12] }), PL([0, -0.34, 5.6], [4.4, 0.06, 0.55], 'banda', { g: [0, 0, 12] }), PL([-2.4, -0.34, 3.8], [0.8, 0.06, 0.6], 'chip', { g: [0, 0, 12] }),
      PL([2.6, -0.34, 2.6], [0.9, 0.06, 0.5], 'logo', { g: [0, 0, 12] })] },
});

;
// Fans of Karts · RELIEVE: lo que hace que las pistas no se vean planas. Arcos que cruzan por encima de la pista (y que, seguidos,
// hacen túneles), y monumentos gigantes de cada pista (versiones enormes de sus adornos) que se ven desde lejos.
// Los arcos se hacen con arcoDe(estilo, colores, mitad): 'portico' (dos pilares y una viga), 'arco' (medio círculo con luces),
// 'cartel' (dos postes y un panel) y 'cueva' (roca). `mitad` es la distancia del centro a cada pilar: más que media pista.
'use strict';

// cada estilo de arco añade sus piezas a `p`; `m` es la distancia del centro a cada pilar
const PIEZAS_DE_ARCO = {
  portico(p, m) {
    for (const s of [-1, 1]) p.push(BLOQUE([s * m, 0, 11], [2.6, 2.6, 11], 'a'), BLOQUE([s * m, 0, 0.8], [3.4, 3.4, 0.8], 'b', { parte: 2 }));
    p.push(BLOQUE([0, 0, 23.5], [m + 4, 2.4, 2.4], 'b', { parte: 3 }));
    for (let x = -m + 6; x <= m - 6; x += 8) p.push(PL([x, -2.45, 23.5], [2, 0.1, 1.1], 'luz'));
  },
  arco(p, m) {
    for (const s of [-1, 1]) p.push(BLOQUE([s * m, 0, 7], [2.4, 2.4, 7], 'a'));
    for (let a = 0; a <= 180; a += 12) { const r = a * RAD; p.push(ESF([Math.cos(r) * m, 0, 14 + Math.sin(r) * m * 0.42], [3.2, 2.4, 2.6], a % 24 ? 'a' : 'b', { parte: 2 })); }
    for (let a = 6; a < 180; a += 24) { const r = a * RAD; p.push(PL([Math.cos(r) * m, -2.45, 14 + Math.sin(r) * m * 0.42], [0.9, 0.1, 0.9], 'luz')); }
  },
  cartel(p, m) {
    for (const s of [-1, 1]) p.push(CONO([s * m, 0, 12], [1.2, 1, 12], 'a'));
    p.push(BLOQUE([0, 0, 22], [m * 0.62, 1, 5.4], 'b', { parte: 2 }), BLOQUE([0, 0, 22], [m + 1.5, 0.7, 0.7], 'a', { parte: 3 }));
    for (let x = -m * 0.5; x <= m * 0.5; x += m * 0.25) p.push(PL([x, -1.05, 23.6], [m * 0.08, 0.1, 1.2], 'luz'));
    p.push(PL([0, -1.05, 20], [m * 0.5, 0.1, 0.5], 'luz'));
  },
  cueva(p, m) {      // roca amontonada
    for (const s of [-1, 1]) for (let z = 3; z < 20; z += 5.5) p.push(ESF([s * (m + Math.sin(z) * 1.5), 0, z], [5, 4, 3.6], 'a'));
    for (let x = -m; x <= m; x += 7) p.push(ESF([x, 0, 22 + Math.cos(x / m * 1.4) * 2], [5.6, 4.2, 4], (x / 7 | 0) & 1 ? 'a' : 'b', { parte: 2 }));
    for (let x = -m + 8; x < m; x += 15) p.push(PL([x, -4, 19], [1, 0.1, 1.6], 'luz'));
  },
};
function arcoDe(estilo, c1, c2, c3, mitad = 44) {
  const m = mitad, p = [], mats = { a: { c: c1, s: mezcla(c1, '#000000', 0.45), l: mezcla(c1, '#ffffff', 0.4) }, b: { c: c2, s: mezcla(c2, '#000000', 0.45), l: mezcla(c2, '#ffffff', 0.4) }, luz: { c: c3, plano: true } };
  (PIEZAS_DE_ARCO[estilo] || PIEZAS_DE_ARCO.cueva)(p, m);      // cualquier otro nombre es una cueva
  return { medio: m + 6, alto: 29, mats, piezas: p };
}
// una versión enorme de un adorno (para los monumentos): todo multiplicado por `f`
function gigante(id, f) {
  const d = COSAS[id];
  return { medio: d.medio * f, alto: d.alto * f, bajo: (d.bajo === undefined ? 1.2 : d.bajo) * f, mats: d.mats, piezas: d.piezas.map(q => Object.assign({}, q, { c: q.c.map(v => v * f), r: q.r.map(v => v * f) })) };
}

Object.assign(COSAS, {
  // ---------- los arcos de cada pista ----------
  arcoOficinas: arcoDe('portico', '#d8dce8', '#3a7de0', '#ffffff', 42),
  arcoPlaya: arcoDe('cartel', '#c98a4b', '#22b8f0', '#ffffff', 44),
  arcoParque: arcoDe('arco', '#ff8ac0', '#ffe14d', '#ffffff', 42),
  arcoCentro: arcoDe('portico', '#f4f4f8', '#c35cff', '#ffe14d', 40),
  arcoDesierto: arcoDe('cueva', '#d8925a', '#c07a44', '#f2c08a', 45),
  arcoMinas: arcoDe('portico', '#8b5530', '#6e4628', '#ffcb3d', 36),
  arcoEstadio: arcoDe('cartel', '#c3cbe0', '#1c1f2a', '#22e3ff', 42),
  arcoCementerio: arcoDe('arco', '#3a3356', '#5a4a66', '#5ef2d0', 38),
  arcoNieve: arcoDe('arco', '#bdeaff', '#ffffff', '#22e3ff', 40),
  arcoFosa: arcoDe('cueva', '#ff6fae', '#ff9a3c', '#c35cff', 40),
  arcoVolcan: arcoDe('cueva', '#3a2a3a', '#4a3a42', '#ff7a1a', 40),
  arcoNube: arcoDe('arco', '#ffffff', '#c8e9ff', '#ff5cf0', 40),
  arcoSelva: arcoDe('arco', '#6e5a40', '#2f9a4a', '#5ef27a', 38),
  arcoHype: arcoDe('cartel', '#3a3f52', '#ff3df0', '#22e3ff', 41),
  arcoCastillo: arcoDe('portico', '#a8a0b8', '#8a8298', '#ffcb3d', 38),
  arcoTorre: arcoDe('cartel', '#c3cbe0', '#e63946', '#ffffff', 39),
  arcoTutorial: arcoDe('arco', '#ff8a1f', '#3fae4a', '#ffffff', 52),
});
// ---------- los monumentos (se crean cuando ya existen sus adornos) ----------
for (const [id, base, f] of [['granPlanta', 'planta', 3], ['granCastillo', 'castillo', 4], ['granTiovivo', 'tiovivo', 2.4], ['granManiqui', 'maniqui', 3.2], ['granCactus', 'cactus', 3.4],
  ['granCraneo', 'craneo', 4.5], ['granLapida', 'lapida', 4], ['granGema', 'gema', 3.6], ['granCopa', 'copa', 4], ['granMuneco', 'muneco', 4], ['granAncla', 'ancla', 3.4],
  ['granCofre', 'cofre', 3.4], ['granFumarola', 'fumarola', 4], ['granRack', 'rack', 2.6], ['granSeta', 'seta', 4], ['granHolograma', 'holograma', 3.6], ['granTorre', 'torre', 1.8],
  ['granEstatua', 'estatua', 3], ['granZanahoria', 'zanahoria', 4.2], ['granVaca', 'mechavaca', 1.5], ['granPalmera', 'palmera', 2.2], ['granPino', 'pino', 2.4]]) COSAS[id] = gigante(base, f);

;
// Fans of Karts (prototipo) · CONSTRUIR UNA PISTA: de unos pocos puntos (la línea central) saca todo lo que el juego necesita:
//   · la VÍA: un punto cada 8 unidades con su dirección y su ancho (la siguen los rivales y sirve para saber por dónde va cada uno)
//   · el CAMPO: para cada punto del mapa, a qué distancia está de la vía y cuál es su trozo más cercano
//   · el SUELO (sup): qué se pisa en cada punto (asfalto, hierba, muro, vacío, turbo…)
//   · el DIBUJO (tex): el mapa de 1024 × 1024 que luego se ve tumbado, pintado punto a punto con pocos colores
// Cada pista (pista-*.js) da sus puntos, sus tramos especiales, sus colores y sus adornos; aquí está lo común.
'use strict';

const TM = 1024, TM2 = TM * TM;      // lado del mapa (1 punto = 1 unidad de pista)
const PASO_VIA = 8;
// qué se pisa
const S_PISTA = 0, S_BORDILLO = 1, S_LENTO = 2, S_MURO = 3, S_VACIO = 4, S_TURBO = 5, S_CHARCO = 6, S_BARRO = 7, S_RAMPA = 8, S_FUERA = 9, S_ATAJO = 10;
const S_HIELO = 11, S_CORRIENTE = 12;      // hielo (se resbala sin parar) y corriente (olas, agua, escaleras mecánicas: empuja hacia un lado)
const S_PUENTE = 13;                       // un atajo estrecho por encima del vacío (o de la lava): se corre normal, pero sin barandilla
// S_ATAJO (10) es un atajo por terreno malo: frena, salvo con turbo
const ES_MURO = s => s === S_MURO || s === S_FUERA;

// curva suave y cerrada que pasa por todos los puntos (Catmull-Rom), troceada cada `paso` unidades
function curvaCerrada(pts, paso) {
  const n = pts.length, fino = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < 48; k++) {
      const t = k / 48, t2 = t * t, t3 = t2 * t;
      fino.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  // a pasos iguales: primero la longitud total, luego se reparte para que el último paso cierre justo
  let largo = 0; const acum = [0];
  for (let i = 0; i < fino.length; i++) { const a = fino[i], b = fino[(i + 1) % fino.length]; largo += Math.hypot(b[0] - a[0], b[1] - a[1]); acum.push(largo); }
  const cuantos = Math.round(largo / paso), sal = [];
  let j = 0;
  for (let k = 0; k < cuantos; k++) {
    const s = (k / cuantos) * largo;
    while (acum[j + 1] < s) j++;
    const a = fino[j], b = fino[(j + 1) % fino.length], t = (s - acum[j]) / ((acum[j + 1] - acum[j]) || 1);
    sal.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  // en qué fracción de la vuelta cae cada punto de control (para colocar cosas diciendo «entre el punto 3 y el 4»)
  return { pts: sal, largo, fp: pts.map((_, i) => acum[i * 48] / largo) };
}

// el valor de una propiedad (ancho, margen…) en la fracción f de la vuelta: el de la pista, salvo en los tramos que lo cambian
// (cada tramo entra y sale poco a poco para que el ancho no pegue saltos)
function enTramo(def, clave, f, base) {
  let v = base;
  for (const t of def.tramos || []) {
    if (t[clave] === undefined) continue;
    const de = t.de, a = t.a, g = t.suave === undefined ? 0.012 : t.suave;
    let dentro = 0;
    const ff = a >= de ? f : (f < a + g ? f + 1 : f), aa = a >= de ? a : a + 1;
    if (ff >= de - g && ff <= aa + g) dentro = Math.min(1, (ff - (de - g)) / (g || 1e-9), (aa + g - ff) / (g || 1e-9));
    if (dentro > 0) v = typeof t[clave] === 'number' ? v + (t[clave] - v) * suave(Math.min(1, dentro)) : (dentro >= 0.5 ? t[clave] : v);
  }
  return v;
}

let PISTA = null;   // la pista en juego
// la vía de la pista: posición, dirección, ancho, márgenes (lo que hay de hierba a cada lado antes del borde) y qué borde hay a cada lado. Devuelve { via, largo, N, fU }
function trazaVia(def, inv, conBarandilla) {
  const { pts, largo, fp } = curvaCerrada(inv ? [def.puntos[0], ...def.puntos.slice(1).reverse()] : def.puntos, PASO_VIA), N = pts.length;
  const fpU = inv ? curvaCerrada(def.puntos, PASO_VIA).fp : fp;
  // de «punto de control + trozo hasta el siguiente» (3.5 = a medio camino entre el punto 3 y el 4) a fracción de la vuelta
  const fU = u => { const n = fpU.length, k = Math.floor(u), i = ((k % n) + n) % n, a = fpU[i], b = i === n - 1 ? 1 : fpU[i + 1]; return (a + (b - a) * (u - k)) % 1; };
  for (const t of def.tramos || []) if (t.deU !== undefined) { t.de = fU(t.deU); t.a = fU(t.aU); }
  // al revés, los tramos van de su final a su principio y lo de la izquierda pasa a la derecha
  const TD = !inv ? def : { tramos: (def.tramos || []).map(t => {
    const c = {}; for (const k in t) c[k.replace('Izq', '\0').replace('Der', 'Izq').replace('\0', 'Der')] = t[k];
    c.de = (2 - t.a) % 1; c.a = (2 - t.de) % 1; return c;
  }) };
  const via = pts.map((p, i) => {
    const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, f = i / N;
    const mg = enTramo(TD, 'margen', f, def.margen === undefined ? 44 : def.margen), bd = conBarandilla ? 'muro' : enTramo(TD, 'borde', f, def.borde || 'muro');
    return {
      x: p[0], y: p[1], tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l, f, ancho: enTramo(TD, 'ancho', f, def.ancho || 64),
      mi: enTramo(TD, 'margenIzq', f, mg), md: enTramo(TD, 'margenDer', f, mg), bi: enTramo(TD, 'bordeIzq', f, bd), bdr: enTramo(TD, 'bordeDer', f, bd),
      tipo: enTramo(TD, 'tipo', f, ''),
    };
  });
  for (let i = 0; i < N; i++) { const v = via[i], w = via[(i + 1) % N]; v.ang = Math.atan2(v.ty, v.tx); v.curva = difAng(v.ang, Math.atan2(w.ty, w.tx)) / PASO_VIA; }
  return { via, largo, N, fU };
}
// el campo: para cada punto del mapa, la distancia (al cuadrado) a la vía y el trozo de vía más cercano
function calculaCampo(via, N) {
  const campoD = new Float32Array(TM2).fill(1e9), campoI = new Uint16Array(TM2);
  for (let i = 0; i < N; i++) {
    const a = via[i], b = via[(i + 1) % N], R = a.ancho / 2 + Math.max(a.mi, a.md) + 22;
    const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - R)), x1 = Math.min(TM - 1, Math.ceil(Math.max(a.x, b.x) + R));
    const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - R)), y1 = Math.min(TM - 1, Math.ceil(Math.max(a.y, b.y) + R));
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = limita(((x + 0.5 - a.x) * dx + (y + 0.5 - a.y) * dy) / l2, 0, 1), ex = x + 0.5 - a.x - dx * t, ey = y + 0.5 - a.y - dy * t, d = ex * ex + ey * ey, k = y * TM + x;
      if (d < campoD[k]) { campoD[k] = d; campoI[k] = i; }
    }
  }
  return { campoD, campoI };
}
// qué se pisa a m del borde de la pista (negativo = dentro), con mg de hierba y el borde bd
function superficieDe(m, mg, bd, T, alVacio) {
  if (m < 0) return S_PISTA;
  if (m < (T.bordillo === 0 ? 0 : 5) && mg > 0) return S_BORDILLO;
  if (m < mg) return S_LENTO;
  if (bd === 'vacio') return S_VACIO;
  if (m < mg + 7) return S_MURO;
  return alVacio ? S_VACIO : S_FUERA;
}
const TEXTURA_DE = { [S_PISTA]: 'pista', [S_BORDILLO]: 'bordillo', [S_LENTO]: 'lento', [S_MURO]: 'muro', [S_VACIO]: 'vacio', [S_FUERA]: 'fuera' };
// qué se pisa y de qué color, punto a punto
function pintaTexturaDelSuelo(P, T, alVacio) {
  const { via, campoD, campoI, sup, tex } = P;
  for (let y = 0; y < TM; y++) for (let x = 0; x < TM; x++) {
    const k = y * TM + x, d2 = campoD[k];
    if (d2 > 1e8) { tex[k] = T.fuera(x, y, 999, 0, 0, null); if (alVacio) sup[k] = S_VACIO; continue; }
    const i = campoI[k], v = via[i], d = Math.sqrt(d2), m = d - v.ancho / 2;          // m: lo que falta para el borde de la pista (negativo = dentro)
    const lado = (x + 0.5 - v.x) * v.ty - (y + 0.5 - v.y) * v.tx > 0 ? -1 : 1;        // -1 = a la izquierda de la marcha, 1 = a la derecha
    const mg = lado < 0 ? v.mi : v.md, bd = lado < 0 ? v.bi : v.bdr, s = superficieDe(m, mg, bd, T, alVacio);
    sup[k] = s;
    tex[k] = T[TEXTURA_DE[s]](x, y, s <= S_LENTO ? m : m - mg, i, lado, v);
  }
}
// Construye la pista `def`. Devuelve { def, via, largo, campoD, campoI, sup, tex, mips, mini, ... }
function creaPista(def) {
  const t0 = performance.now();
  INV_P = null;
  // def.invertida: la pista se corre al revés (los mismos puntos, del último al primero). Todo lo que la pista coloca (adornos,
  // turbos, tramos…) sigue escrito en el sentido de siempre y sale en el mismo sitio del mapa: enVia lo da la vuelta mientras se coloca.
  const inv = !!def.invertida;
  const conBarandilla = def.borde === 'vacio' && dificultad().barandilla;      // en el nivel fácil, las pistas sin borde llevan barandilla
  const { via, largo, N, fU } = trazaVia(def, inv, conBarandilla), { campoD, campoI } = calculaCampo(via, N);
  const sup = new Uint8Array(TM2).fill(S_FUERA), tex = new Uint32Array(TM2);
  const alVacio = def.borde === 'vacio' && !conBarandilla;      // pistas en el aire: lo de lejos también es vacío (por si llegas por un puente)
  const P = { def, via, largo, N, campoD, campoI, sup, tex, f: fU, monedas: [], regalos: [], corrientes: [] };
  pintaTexturaDelSuelo(P, def.tema, alVacio);
  return acabaPista(P, def, inv, t0);
}
// adornos y zonas especiales de cada pista (turbos, charcos, atajos, rayas…), la salida y la parrilla, las versiones a la mitad, el mapa pequeño y el cielo
function acabaPista(P, def, inv, t0) {
  INV_P = inv ? P : null;
  if (def.pinta) def.pinta(P);
  for (const a of def.atajos || []) atajoEn(P, ...a);
  INV_P = null;
  pintaSalida(P);
  // versiones a la mitad y a la cuarta parte (para lo lejano, que si no parpadea)
  P.mips = [P.tex, mitad(P.tex, TM), null]; P.mips[2] = mitad(P.mips[1], TM / 2);
  P.mini = miniMapa(P);
  INV_P = inv ? P : null;
  try { P.cosas = def.cosas ? def.cosas(P) : []; } finally { INV_P = null; }
  const m0 = enVia(P, 0);
  P.cosas.push({ x: m0.x, y: m0.y, fig: figCosa('arco'), r: 0, dmin: CAM_ATRAS + 9 });   // el arco de meta
  creaCielo(P);
  P.niebla = u32(def.cielo.niebla); P.nieblaFilas = def.cielo.filas || 11; P.lejosA = u32(def.lejos[0]); P.lejosB = u32(def.lejos[1]);
  P.ms = Math.round(performance.now() - t0);
  return P;
}
function mitad(src, lado) {
  const m = lado / 2, d = new Uint32Array(m * m);
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
    const k = (y * 2) * lado + x * 2, a = src[k], b = src[k + 1], c = src[k + lado], e = src[k + lado + 1];
    d[y * m + x] = ((255 << 24) | ((((a >> 16) & 255) + ((b >> 16) & 255) + ((c >> 16) & 255) + ((e >> 16) & 255)) >> 2 << 16)
      | ((((a >> 8) & 255) + ((b >> 8) & 255) + ((c >> 8) & 255) + ((e >> 8) & 255)) >> 2 << 8) | (((a & 255) + (b & 255) + (c & 255) + (e & 255)) >> 2)) >>> 0;
  }
  return d;
}

// ---------- ayudas para colocar y pintar cosas sobre la pista ----------
// un punto de la vía: f = fracción de la vuelta (0 a 1), lado = unidades a la derecha (negativo, a la izquierda), av = unidades hacia delante
let INV_P = null;      // la pista invertida que se está colocando ahora (ver creaPista)
function enVia(P, f, lado = 0, av = 0) {
  if (INV_P === P) { f = 1 - f; lado = -lado; av = -av; }
  const n = P.N, g = (((f % 1) + 1) % 1) * n, i = Math.floor(g) % n, t = g - Math.floor(g), a = P.via[i], b = P.via[(i + 1) % n];
  const tx = a.tx + (b.tx - a.tx) * t, ty = a.ty + (b.ty - a.ty) * t, l = Math.hypot(tx, ty) || 1;
  const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
  return { x: x - (ty / l) * lado + (tx / l) * av, y: y + (tx / l) * lado + (ty / l) * av, ang: Math.atan2(ty, tx), i, ancho: a.ancho };
}
// pinta con el pincel normal del navegador en un lienzo aparte y lo pasa al mapa con bordes limpios: `color(x, y, r, g, b)` decide el color
// de cada punto pintado (por defecto, el que se usó) y `tipo` cambia lo que se pisa ahí (si se da). `solo(s)` limita a ciertos suelos.
// Con `en` (un punto) y `r` solo se mira un cuadrado alrededor de ese punto, que es mucho más rápido que repasar el mapa entero.
let SELLO = null;
function sello(P, dibuja, { tipo, color, solo, en, r } = {}) {
  if (!SELLO) { const c = document.createElement('canvas'); c.width = c.height = TM; SELLO = [c, c.getContext('2d', { willReadFrequently: true })]; }
  const [, x] = SELLO;
  let x0 = 0, y0 = 0, w = TM, h = TM;
  if (en) {
    x0 = limita(Math.floor(en.x - r), 0, TM - 1); y0 = limita(Math.floor(en.y - r), 0, TM - 1);
    w = Math.min(TM, Math.ceil(en.x + r)) - x0; h = Math.min(TM, Math.ceil(en.y + r)) - y0;
    if (w <= 0 || h <= 0) return;
  }
  x.clearRect(x0, y0, w, h); x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); dibuja(x); x.restore();
  const d = x.getImageData(x0, y0, w, h).data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const q = (j * w + i) * 4;
    if (d[q + 3] < 128) continue;
    const k = (y0 + j) * TM + x0 + i;
    if (solo && !solo(P.sup[k], k)) continue;
    const c = color ? color(x0 + i, y0 + j, d[q], d[q + 1], d[q + 2]) : ((255 << 24) | (d[q + 2] << 16) | (d[q + 1] << 8) | d[q]) >>> 0;
    if (c) P.tex[k] = c;
    if (tipo !== undefined) P.sup[k] = tipo;
  }
}
// una figura girada y colocada en un punto de la vía (para dibujar flechas, rayas o letras siguiendo la pista)
function enPunto(x, p, dibuja) { x.save(); x.translate(p.x, p.y); x.rotate(p.ang); dibuja(x); x.restore(); }

// la línea de salida (a cuadros), las casillas de la parrilla y las posiciones de salida de los 8 karts
function pintaSalida(P) {
  const p0 = enVia(P, 0), w = P.via[0].ancho, B = u32('#f4f4f8'), Nn = u32('#22212c');
  sello(P, x => enPunto(x, p0, x => { x.fillStyle = '#fff'; x.fillRect(-4, -w / 2, 8, w); }), {
    solo: s => s === S_PISTA, en: p0, r: w,
    color: (px, py) => { const dx = px + 0.5 - p0.x, dy = py + 0.5 - p0.y, c = Math.cos(p0.ang), s = Math.sin(p0.ang), u = dx * c + dy * s, v = -dx * s + dy * c; return ((Math.floor((u + 4) / 4) + Math.floor((v + 400) / 4)) & 1) ? B : Nn; },
  });
  P.parrilla = [];
  for (let k = 0; k < 8; k++) {
    const atras = 16 + k * 13, lado = (k % 2 ? 1 : -1) * w * 0.2, g = enVia(P, -atras / P.largo, lado);
    P.parrilla.push(g);
    sello(P, x => enPunto(x, g, x => { x.strokeStyle = '#f4f4f8'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-2, -6.5); x.lineTo(5.5, -6.5); x.lineTo(5.5, 6.5); x.lineTo(-2, 6.5); x.stroke(); }), { solo: s => s === S_PISTA, en: g, r: 14 });
  }
}

// el mapa pequeño del marcador: la pista en claro con borde oscuro (un punto por cada `esc` unidades)
function marcaViaEnMini(P, hay, L, esc) {
  for (const v of P.via) for (let q = -1; q <= 1; q++) {
    const mx = Math.floor((v.x - v.ty * q * v.ancho * 0.3) / esc), my = Math.floor((v.y + v.tx * q * v.ancho * 0.3) / esc);
    if (mx >= 0 && my >= 0 && mx < L && my < L) hay[my * L + mx] = 1;
  }
}
function tocaVia(hay, L, xx, y, k) { return (xx > 0 && hay[k - 1]) || (xx < L - 1 && hay[k + 1]) || (y > 0 && hay[k - L]) || (y < L - 1 && hay[k + L]); }
function miniMapa(P) {
  const L = 44, esc = TM / L, [c, x] = lienzo(L, L), img = x.createImageData(L, L), px = new Uint32Array(img.data.buffer), hay = new Uint8Array(L * L);
  marcaViaEnMini(P, hay, L, esc);
  const claro = u32('#f4f4f8'), borde = u32('#1c1028');
  for (let y = 0; y < L; y++) for (let xx = 0; xx < L; xx++) {
    const k = y * L + xx;
    if (hay[k]) px[k] = claro; else if (tocaVia(hay, L, xx, y, k)) px[k] = borde;
  }
  x.putImageData(img, 0, 0);
  return { c, L, esc };
}
// por dónde va un punto del mapa: el trozo de vía más cercano y la fracción dentro de él (para ordenar a los karts con finura)
function avanceEn(P, x, y) {
  const xi = limita(x | 0, 0, TM - 1), yi = limita(y | 0, 0, TM - 1), i = P.campoI[yi * TM + xi], a = P.via[i], b = P.via[(i + 1) % P.N];
  const dx = b.x - a.x, dy = b.y - a.y, t = limita(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return i + t;
}
const supEn = (P, x, y) => (x < 0 || y < 0 || x >= TM || y >= TM ? S_FUERA : P.sup[(y | 0) * TM + (x | 0)]);

;
// Fans of Karts (prototipo) · LA VISTA: el mapa de la pista «tumbado» como en las consolas portátiles de 2001. Cada fila de la pantalla,
// del horizonte hacia abajo, es una línea del mapa cada vez más cercana; se pinta punto a punto en una pantalla de 240 × 160.
// Encima van el cielo (dos capas que giran con la cámara a distinta velocidad) y las cosas de pie (karts, regalos, carteles), que son
// dibujos que crecen al acercarse. Aquí están también la cámara, las sombras y las chispas.
'use strict';

const HZ = 52;            // la fila del horizonte (la de siempre)
let HZV = HZ;             // la de este fotograma: sube y baja con las cuestas (escena.js), así la pista no se ve plana
const FOCO = 150;         // cuanto mayor, más «teleobjetivo» (campo de visión de unos 77°)
const CAM_ALTO = 26, CAM_ATRAS = 45;   // la cámara, por encima y por detrás del kart (en unidades de pista)
// CALIDAD de imagen: 1 = clásica (el mundo a 240 × 160) o 2 = HD (el mundo al doble: 480 × 320). Son dos lienzos:
//  · el del MUNDO (cielo, suelo y cosas de pie) a esa resolución, pixelado (modoMundo);
//  · el de los MENÚS y el marcador, mucho más grande (UIK veces 240 × 160, según la pantalla), para que las letras se vean nítidas;
//    al pasar a modoUI el mundo se copia ampliado (sin suavizar) y encima va todo lo demás, siempre en coordenadas de 240 × 160.
// lo y lx son el lienzo de turno (el del mundo o el de los menús): el resto del juego pinta en ellos sin saber cuál es.
let CAL = 1, VW = PW, VH = PH, lo, lx, IMG, FB, LM, LMX, LU = null, LUX = null, UIK = 0, EN_MUNDO = false;
const PENDIENTES_UI = [];
function ponCalidad(k) {
  CAL = k === 2 ? 2 : 1; VW = PW * CAL; VH = PH * CAL;
  [LM, LMX] = lienzo(VW, VH); IMG = LMX.createImageData(VW, VH); FB = new Uint32Array(IMG.data.buffer);
  EN_MUNDO = false; modoUI();
}
// el tamaño del lienzo de los menús: lo que mida la pantalla (como mucho 6 veces 240 × 160)
function ponUIK() {
  const k = Math.max(CAL, Math.min(6, Math.ceil(typeof ESC === 'number' ? ESC : 3)));
  if (k === UIK && LU) return;
  UIK = k; [LU, LUX] = lienzo(PW * k, PH * k);
}
function modoMundo() { lo = LM; lx = LMX; lx.setTransform(1, 0, 0, 1, 0, 0); EN_MUNDO = true; }
function modoUI() {
  ponUIK();
  if (EN_MUNDO) {      // el mundo recién pintado, ampliado al lienzo de los menús (volteado en el modo espejo: crono.js)
    EN_MUNDO = false;
    const espejo = typeof CARRERA !== 'undefined' && CARRERA && CARRERA.espejo && PANT.id === 'carrera';
    LUX.setTransform(espejo ? -1 : 1, 0, 0, 1, espejo ? LU.width : 0, 0); LUX.imageSmoothingEnabled = false;
    LUX.drawImage(LM, 0, 0, LU.width, LU.height);
  }
  lo = LU; lx = LUX; lx.setTransform(UIK, 0, 0, UIK, 0, 0);
  if (PENDIENTES_UI.length) for (const f of PENDIENTES_UI.splice(0)) f();
}
// un texto (u otra cosa de interfaz) en mitad del mundo: se apunta y se pinta encima en cuanto el mundo pasa al lienzo de los menús
function enUI(f) {
  if (EN_MUNDO) { PENDIENTES_UI.push(() => f(1 / CAL)); return; }
  lx.save(); lx.setTransform(UIK, 0, 0, UIK, 0, 0); f(1 / CAL); lx.restore();
}
ponCalidad(AJUSTES.calidad === 'clasica' ? 1 : 2);
const CAM = { x: 512, y: 512, ang: 0, fx: 1, fy: 0, alto: CAM_ALTO };
function ponCamara(x, y, ang, alto = CAM_ALTO) { CAM.x = x; CAM.y = y; CAM.ang = ang; CAM.fx = Math.cos(ang); CAM.fy = Math.sin(ang); CAM.alto = alto; }

// ---------- el cielo: la capa de atrás (A) gira más despacio que la de delante (B, con huecos transparentes) ----------
const CIELO_W = 1024;
function pintaCielo(P, t) {
  const A = P.cieloA, B = P.cieloB, g = CAM.ang / TAU;
  const oB = Math.floor(g * CIELO_W) & 1023, oA = Math.floor(g * CIELO_W * 0.55 + t * (P.def.cielo.viento || 0)) & 1023;
  let o = 0;
  const K = CAL, sh = K === 2 ? 1 : 0;
  for (let y = 0; y < HZV * K; y++) {
    const f = limita((y >> sh) + HZ - HZV, 0, HZ - 1) * CIELO_W;
    for (let x = 0; x < VW; x++) { const xs = x >> sh, b = B[f + ((xs + oB) & 1023)]; FB[o++] = b || A[f + ((xs + oA) & 1023)]; }
  }
  const nb = P.niebla;
  for (let x = 0; x < VW; x++) FB[o++] = nb;
}
// ---------- el suelo ----------
function pintaSuelo(P) {
  const fx = CAM.fx, fy = CAM.fy, rx = -fy, ry = fx, alto = CAM.alto, mips = P.mips, nb = P.niebla, nf = P.nieblaFilas * CAL, lA = P.lejosA, lB = P.lejosB, hz = HZV * CAL, foco = FOCO * CAL;
  for (let y = hz + 1; y < VH; y++) {
    const h = y - hz, lam = alto / h, dist = foco * lam;
    // lo lejano se lee de una copia más pequeña del mapa (si no, parpadea)
    const k = lam > 3.4 ? 2 : lam > 1.7 ? 1 : 0, tex = mips[k], n = TM >> k, fuera = ~(n - 1), inv = 1 / (1 << k), cuadro = 64 >> k;
    let wx = (CAM.x + fx * dist - rx * lam * (VW / 2)) * inv, wy = (CAM.y + fy * dist - ry * lam * (VW / 2)) * inv;
    const sx = rx * lam * inv, sy = ry * lam * inv;
    let o = y * VW;
    if (h <= nf) {   // cerca del horizonte, niebla de puntitos (más tupida cuanto más lejos)
      const nivel = Math.ceil((nf - h + 1) * 14 / nf), by = (y & 3) << 2;
      for (let x = 0; x < VW; x++) {
        if (BAYER[by | (x & 3)] < nivel) FB[o++] = nb;
        else { const ix = wx | 0, iy = wy | 0; FB[o++] = ((ix | iy) & fuera) ? (((ix ^ iy) & cuadro) ? lA : lB) : tex[iy * n + ix]; }
        wx += sx; wy += sy;
      }
    } else {
      for (let x = 0; x < VW; x++) {
        const ix = wx | 0, iy = wy | 0;
        FB[o++] = ((ix | iy) & fuera) ? (((ix ^ iy) & cuadro) ? lA : lB) : tex[iy * n + ix];
        wx += sx; wy += sy;
      }
    }
  }
}

// ---------- dónde cae en la pantalla un punto del suelo ----------
let PRX = 0, PRY = 0, PRE = 0, PRD = 0;   // columna, fila del suelo, píxeles por unidad y distancia
function proyecta(x, y) {
  const dx = x - CAM.x, dy = y - CAM.y, d = dx * CAM.fx + dy * CAM.fy;
  if (d < 5) return false;
  PRD = d; PRE = FOCO * CAL / d; PRX = VW / 2 + (dy * CAM.fx - dx * CAM.fy) * PRE; PRY = HZV * CAL + CAM.alto * PRE;
  return true;
}

// ---------- sombras: una elipse oscura bajo cada cosa (sin suavizar, como todo lo demás) ----------
const SOMBRAS = [];
function sombraDe(w) {
  w = limita(w | 0, 2, 128);
  if (SOMBRAS[w]) return SOMBRAS[w];
  const h = Math.max(1, Math.round(w * 0.34)), [c, x] = lienzo(w, h);
  x.fillStyle = 'rgba(20,10,34,0.42)';
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + 0.5) / w * 2 - 1, v = (j + 0.5) / h * 2 - 1; if (u * u + v * v <= 1) x.fillRect(i, j, 1, 1); }
  return (SOMBRAS[w] = { c, w, h });
}
function pintaSombra(sx, sy, ancho) { const s = sombraDe(ancho); lx.drawImage(s.c, Math.round(sx - s.w / 2), Math.round(sy - s.h / 2)); }

// ---------- las cosas de pie: se apuntan, se ordenan de lejos a cerca y se pintan ----------
// cada una: { d (distancia), x, y (pantalla), e (píxeles por unidad), f (función que la pinta), ref }
const VISTOS = [];
let N_VISTOS = 0;
function apunta(x, y, f, ref, margen = 40) {
  if (!proyecta(x, y) || PRD > 1500 || PRX < -margen * PRE - 8 || PRX > VW + margen * PRE + 8) return;
  let v = VISTOS[N_VISTOS];
  if (!v) v = VISTOS[N_VISTOS] = { d: 0, x: 0, y: 0, e: 0, f: null, ref: null };
  v.d = PRD; v.x = PRX; v.y = PRY; v.e = PRE; v.f = f; v.ref = ref;
  N_VISTOS++;
}
function pintaVistos() {
  // ordenar por inserción (casi siempre ya están casi en orden) sin crear listas nuevas
  for (let i = 1; i < N_VISTOS; i++) {
    const v = VISTOS[i]; let j = i - 1;
    while (j >= 0 && VISTOS[j].d < v.d) { VISTOS[j + 1] = VISTOS[j]; j--; }
    VISTOS[j + 1] = v;
  }
  for (let i = 0; i < N_VISTOS; i++) { const v = VISTOS[i]; v.f(v.ref, v.x, v.y, v.e, v.d); }
  N_VISTOS = 0;
}

// ---------- chispas, humo y polvo: puntitos de colores que viven un momento (en el mundo, no en la pantalla) ----------
const CHISPAS = [];
for (let i = 0; i < 160; i++) CHISPAS.push({ vida: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, col: '#fff', tam: 1, g: 0 });
let SIG_CHISPA = 0;
function chispa(x, y, z, vx, vy, vz, vida, col, tam = 1, g = 120) {
  const c = CHISPAS[SIG_CHISPA]; SIG_CHISPA = (SIG_CHISPA + 1) % CHISPAS.length;
  c.x = x; c.y = y; c.z = z; c.vx = vx; c.vy = vy; c.vz = vz; c.vida = vida; c.col = col; c.tam = tam; c.g = g;
}
function mueveChispas(dt) {
  for (const c of CHISPAS) {
    if (c.vida <= 0) continue;
    c.vida -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vz -= c.g * dt;
    if (c.z < 0) { c.z = 0; c.vz *= -0.4; }
  }
}
function pintaChispas() {
  for (const c of CHISPAS) {
    if (c.vida <= 0 || !proyecta(c.x, c.y) || PRD > 420) continue;
    const t = Math.max(1, Math.round(c.tam * PRE * 0.5));
    lx.fillStyle = c.col;
    lx.fillRect(Math.round(PRX - t / 2), Math.round(PRY - c.z * PRE - t), t, t);
  }
}
function borraChispas() { for (const c of CHISPAS) c.vida = 0; }

// ---------- un fotograma del mundo: cielo, suelo y, encima, lo que se haya apuntado ----------
function pintaMundo(P, t) {
  modoMundo();
  pintaCielo(P, t);
  pintaSuelo(P);
  lx.putImageData(IMG, 0, 0);
}

;
// Fans of Karts (prototipo) · AYUDAS PARA LAS PISTAS: lo que comparten las tres (pista-oficinas, pista-cementerio y pista-nube):
// el cielo (dos tiras de 1024 × el alto del horizonte, pintadas a cuadraditos), las flechas de turbo, las manchas (charcos, barro),
// las rampas y los huecos, y colocar monedas, regalos, adornos y carteles. Las posiciones se dan con `u`: el punto de control
// de la pista más el trozo hasta el siguiente (3.5 = a medio camino entre el punto 3 y el 4).
'use strict';

const PISTAS = [];
// con qué nombre se guardan los récords y fantasmas de una pista: si se le da la vuelta, los de antes ya no valen
const claveCrono = d => (d.invertida ? d.id + '-inv' : d.id);
const C32 = (...h) => h.map(u32);

// ---------- el cielo ----------
// colores: de arriba abajo, mezclados con puntitos. `atras` y `delante` pintan encima con el pincel (sin suavizar: solo rectángulos).
function creaCielo(P) {
  const d = P.def.cielo, [, xa] = lienzo(CIELO_W, HZ), [, xb] = lienzo(CIELO_W, HZ);
  const img = xa.createImageData(CIELO_W, HZ), px = new Uint32Array(img.data.buffer), c = d.colores.map(u32), n = c.length - 1;
  for (let y = 0; y < HZ; y++) {
    const g = (y / (HZ - 1)) * n, i = Math.min(n - 1, g | 0), f = (g - i) * 16;
    for (let x = 0; x < CIELO_W; x++) px[y * CIELO_W + x] = BAYER[((y & 3) << 2) | (x & 3)] < f ? c[i + 1] : c[i];
  }
  xa.putImageData(img, 0, 0);
  if (d.atras) d.atras(xa, azarDe(d.semilla || 7));
  if (d.delante) d.delante(xb, azarDe((d.semilla || 7) + 1));
  P.cieloA = new Uint32Array(xa.getImageData(0, 0, CIELO_W, HZ).data.buffer);
  const b = new Uint32Array(xb.getImageData(0, 0, CIELO_W, HZ).data.buffer);
  for (let i = 0; i < b.length; i++) b[i] = (b[i] >>> 24) < 128 ? 0 : (b[i] | 0xff000000) >>> 0;
  P.cieloB = b;
}
// rectángulos y elipses de píxeles; si se salen por un lado de la tira, siguen por el otro (el cielo da la vuelta entera)
function rectPx(x, a, b, w, h, col) { x.fillStyle = col; for (const d of [-CIELO_W, 0, CIELO_W]) x.fillRect(Math.round(a + d), Math.round(b), Math.round(w), Math.round(h)); }
function elipsePx(x, cx, cy, rx, ry, col) {
  x.fillStyle = col;
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + 0.01))));
    if (w > 0) for (const d of [-CIELO_W, 0, CIELO_W]) x.fillRect(Math.round(cx - w + d), Math.round(cy + j), w * 2, 1);
  }
}
function nubePx(x, cx, cy, w, col, sombra) {
  const h = Math.max(2, Math.round(w * 0.22));
  if (sombra) elipsePx(x, cx, cy + 1, w, h, sombra);
  elipsePx(x, cx, cy, w, h, col); elipsePx(x, cx - w * 0.45, cy - h * 0.7, w * 0.42, h, col); elipsePx(x, cx + w * 0.3, cy - h * 0.9, w * 0.5, h * 1.2, col);
}
// un monte o un tejado: un triángulo de escalones
function montePx(x, cx, base, medio, alto, col) { x.fillStyle = col; for (let j = 0; j < alto; j++) { const w = Math.round(medio * (j + 1) / alto); for (const d of [-CIELO_W, 0, CIELO_W]) x.fillRect(Math.round(cx - w + d), Math.round(base - alto + j), w * 2, 1); } }

// ---------- sobre la pista ----------
// flechas de turbo: quien las pisa sale disparado
function turboEn(P, u, lado = 0, ancho = 22, largo = 30) {
  const p = enVia(P, P.f(u), lado), [A, B, Cn] = C32('#ff8a1f', '#ffe14d', '#b3360a'), c = Math.cos(p.ang), s = Math.sin(p.ang);
  sello(P, x => enPunto(x, p, x => { x.fillStyle = '#fff'; x.fillRect(-largo / 2, -ancho / 2, largo, ancho); }), {
    tipo: S_TURBO, en: p, r: largo, solo: t => t === S_PISTA || t === S_ATAJO,
    color: (px, py) => { const dx = px + 0.5 - p.x, dy = py + 0.5 - p.y, a = dx * c + dy * s, l = -dx * s + dy * c; return Math.abs(l) > ancho / 2 - 1.5 ? Cn : (((a + Math.abs(l) * 0.9 + 400) / 5) & 1) ? A : B; },
  });
}
// una mancha de bordes irregulares (charco de café, barro, aceite…): `tipo` dice qué se pisa
function manchaEn(P, u, lado, rx, ry, tipo, colores, semilla = 1) {
  const p = enVia(P, P.f(u), lado), az = azarDe(semilla * 7919 + 13), [c1, c2, c3] = colores.map(u32);
  const bolas = [[0, 0, rx, ry]];
  for (let i = 0; i < 5; i++) bolas.push([(az() - 0.5) * rx * 1.5, (az() - 0.5) * ry * 1.5, rx * (0.3 + az() * 0.4), ry * (0.3 + az() * 0.4)]);
  sello(P, x => enPunto(x, p, x => { x.fillStyle = '#fff'; for (const [a, b, r1, r2] of bolas) { x.beginPath(); x.ellipse(a, b, r1, r2, 0, 0, TAU); x.fill(); } }), {
    tipo, en: p, r: Math.max(rx, ry) * 2 + 4, solo: t => t === S_PISTA,
    color: (px, py) => { const r = ruido(px >> 1, py >> 1); return r < 0.18 ? c3 : r < 0.55 ? c2 : c1; },
  });
}
// rampa: una franja a rayas de lado a lado; quien la pisa con velocidad, salta
function rampaEn(P, u, largo = 12) {
  const p = enVia(P, P.f(u)), w = p.ancho + 4, [A, B] = C32('#ffe14d', '#22212c'), c = Math.cos(p.ang), s = Math.sin(p.ang);
  sello(P, x => enPunto(x, p, x => { x.fillStyle = '#fff'; x.fillRect(-largo / 2, -w / 2, largo, w); }), {
    tipo: S_RAMPA, en: p, r: w, solo: t => t === S_PISTA || t === S_BORDILLO,
    color: (px, py) => { const dx = px + 0.5 - p.x, dy = py + 0.5 - p.y, a = dx * c + dy * s, l = -dx * s + dy * c; return (((a + l + 800) / 4) & 1) ? A : B; },
  });
}
// hueco: un trozo de pista que falta (hay que saltarlo desde una rampa)
function huecoEn(P, u, largo) {
  const p = enVia(P, P.f(u)), w = p.ancho + 60, T = P.def.tema;
  // solo en lo que pertenece a este trozo de pista: si no, en una curva el hueco se comería la pista de antes de la rampa
  const cerca = Math.ceil(largo / 2 / PASO_VIA) + 3, N = P.N;
  sello(P, x => enPunto(x, p, x => { x.fillStyle = '#fff'; x.fillRect(-largo / 2, -w / 2, largo, w); }), { tipo: S_VACIO, en: p, r: w, color: (px, py) => T.vacio(px, py, 12, 0, 0, null),
    solo: (s, k) => { const d = Math.abs(P.campoI[k] - p.i); return Math.min(d, N - d) <= cerca; } });
}
// una fila de monedas a lo largo de la pista y una fila de regalos de lado a lado
function monedasEn(P, u, n = 5, lado = 0, paso = 13, deriva = 0) {
  const f0 = P.f(u);
  for (let i = 0; i < n; i++) { const p = enVia(P, f0 + (i * paso) / P.largo, lado + deriva * i); P.monedas.push({ x: p.x, y: p.y, t: 0, fase: i * 0.8 }); }
}
function regalosEn(P, u, n = 4) {
  const f = P.f(u), w = enVia(P, f).ancho * 0.7;
  for (let i = 0; i < n; i++) { const p = enVia(P, f, -w / 2 + (w * i) / (n - 1)); P.regalos.push({ x: p.x, y: p.y, t: 0, col: i % 3, fase: i * 1.3 }); }
}
// un adorno junto a la pista: `fuera` unidades más allá del borde (negativo = a la izquierda de la marcha). Los adornos son sólidos.
function adorno(P, lista, id, u, fuera, o = {}) {
  const f = P.f(u), lado = Math.sign(fuera) * (enVia(P, f).ancho / 2 + Math.abs(fuera)), p = enVia(P, f, lado);
  if (estorbaAtajo(P, p) || enOtraPista(P, p)) return;
  lista.push({ x: p.x, y: p.y, fig: figCosa(id), r: o.r === undefined ? 3.4 : o.r, flota: o.flota || 0, fase: (p.x * 0.37 + p.y * 0.11) % TAU });
}
function cartelEn(P, lista, lineasTxt, u, fuera, fondo, tinta) {
  const f = P.f(u), lado = Math.sign(fuera) * (enVia(P, f).ancho / 2 + Math.abs(fuera)), p = enVia(P, f, lado);
  if (estorbaAtajo(P, p) || enOtraPista(P, p)) return;
  lista.push({ x: p.x, y: p.y, cartel: cartelDe(lineasTxt.map(tr), fondo, tinta), r: 1.6 });
}
// ¿cae este punto sobre la pista (la de otro tramo, en las pistas que se cruzan o pasan muy cerca)? Ahí no se planta nada
const enOtraPista = (P, p) => { const s = supEn(P, p.x, p.y); return s === S_PISTA || s === S_BORDILLO || s === S_TURBO || s === S_RAMPA; };
// ---------- tramas de suelo ----------
// de una lista de colores, uno al azar pero siempre el mismo en cada punto (para que el suelo tenga grano)
const grano = (cols, paso = 0) => (x, y) => cols[(ruido(x >> paso, y >> paso) * cols.length) | 0];

;
// Fans of Karts · MÁS AYUDAS PARA LAS PISTAS (las de los 4 mundos): hielo, corrientes que empujan (olas, agua, escaleras mecánicas,
// cintas), cosas que se mueven cruzando la pista (cangrejos, vagonetas, bichos…) y pinceles para el cielo (palmeras, pinos, edificios).
// Las posiciones van con `u`, como en pista-temas.js.
'use strict';

// hielo: una mancha donde el kart patina (no frena, pero casi no gira)
function hieloEn(P, u, lado, rx, ry, colores, semilla = 1) { manchaEn(P, u, lado, rx, ry, S_HIELO, colores, semilla); }
// una zona de corriente: un rectángulo de `largo` × `ancho` que empuja `lat` unidades/s hacia la derecha de la marcha (negativo:
// izquierda) y `av` hacia delante (negativo: hacia atrás). Se pinta con flechas en la dirección del empujón.
function corrienteEn(P, u, lado, largo, ancho, lat, av, colores) {
  if (INV_P === P) lat = -lat;      // en una pista invertida empuja hacia el mismo lado del mapa (y hacia delante sigue siendo hacia delante)
  const p = enVia(P, P.f(u), lado), c = Math.cos(p.ang), s = Math.sin(p.ang), vx = -s * lat + c * av, vy = c * lat + s * av, v = Math.hypot(vx, vy) || 1;
  const ux = vx / v, uy = vy / v, [A, B, Cn] = C32(...colores);
  sello(P, x => enPunto(x, p, x => { x.fillStyle = '#fff'; x.fillRect(-largo / 2, -ancho / 2, largo, ancho); }), {
    tipo: S_CORRIENTE, en: p, r: Math.max(largo, ancho), solo: t => t === S_PISTA,      // solo en el asfalto: en el margen te dejaría atascado contra el muro
    color: (px, py) => { const dx = px + 0.5 - p.x, dy = py + 0.5 - p.y, a = dx * ux + dy * uy, l = -dx * uy + dy * ux; const r = (((a - Math.abs(l) * 0.8 + 600) / 6) | 0) % 3; return r === 0 ? A : r === 1 ? B : Cn; },
  });
  P.corrientes.push({ x: p.x, y: p.y, r: Math.hypot(largo, ancho) / 2 + 2, vx, vy });
}
// el kart que pisa una corriente se va hacia donde empuja (si no hay muro)
function empujaCorriente(k, P, dt) {
  let mejor = null, d0 = 1e9;
  for (const c of P.corrientes) { const d = (k.x - c.x) ** 2 + (k.y - c.y) ** 2; if (d < d0) { d0 = d; mejor = c; } }
  if (!mejor) return;
  const nx = k.x + mejor.vx * dt, ny = k.y + mejor.vy * dt;
  if (!ES_MURO(supEn(P, nx, ny))) { k.x = nx; k.y = ny; }
}
// algo que cruza la pista de lado a lado una y otra vez (con `amp` unidades a cada lado del centro) y que choca como un adorno
function movilEn(P, lista, id, u, amp, periodo, fase = 0, o = {}) {
  const f = P.f(u), p = enVia(P, f, o.lado || 0), c = { x: p.x, y: p.y, fig: figCosa(id), r: o.r === undefined ? 3.6 : o.r, flota: o.flota || 0, fase: fase * 3, muerde: !!o.muerde,
    mov: { cx: p.x, cy: p.y, nx: -Math.sin(p.ang), ny: Math.cos(p.ang), amp, periodo, fase } };
  lista.push(c);
  (P.moviles || (P.moviles = [])).push(c);
}
function mueveMovil(c, t) {
  const m = c.mov, s = Math.sin((t / m.periodo) * TAU + m.fase);
  c.x = m.cx + m.nx * m.amp * s; c.y = m.cy + m.ny * m.amp * s;
}

// ---------- pinceles para el cielo (siempre rectángulos de píxeles, como el resto) ----------
function palmeraPx(x, a, base, h, tronco, hoja) {
  for (let j = 0; j < h; j++) rectPx(x, a + Math.round(Math.sin(j / h * 1.6) * 3), base - j, 2, 1, tronco);
  const ta = a + Math.round(Math.sin(1.6) * 3), tb = base - h;
  for (const [dx, dy] of [[-7, 2], [-5, 0], [5, 0], [7, 2], [-3, -2], [3, -2]]) { const n = Math.abs(dx); for (let i = 0; i <= n; i++) rectPx(x, ta + Math.sign(dx) * i, tb + dy * i / n + (i * i) / (n * 2), 2, 1, hoja); }
}
function pinoPx(x, a, base, h, col, nieve) {
  rectPx(x, a, base - 3, 2, 3, '#4a3424');
  for (let j = 0; j < h; j++) { const w = Math.round(1 + (j % Math.max(3, h / 3 | 0)) * 0.9 + j * 0.25); rectPx(x, a + 1 - w, base - 3 - h + j, w * 2, 1, nieve && (j % Math.max(3, h / 3 | 0)) === 0 ? nieve : col); }
}
function edificioPx(x, a, base, w, h, col, ventana, az, encendidas = 0.5) {
  rectPx(x, a, base - h, w, h, col);
  for (let j = base - h + 2; j < base - 2; j += 3) for (let i = a + 1; i < a + w - 1; i += 3) if (az() < encendidas) rectPx(x, i, j, 1, 1, ventana);
}

// ---------- colocar en serie ----------
// adornos a ambos lados entre u0 y u1, uno cada `paso` (con algo de azar), a `d0`–`d1` unidades del borde; `ids` se reparten al azar
function adornosPor(P, l, ids, u0, u1, paso, d0, d1, semilla, o) {
  const az = azarDe(semilla * 977 + 3);
  for (let u = u0; u < u1; u += paso * (0.75 + az() * 0.5)) adorno(P, l, ids[(az() * ids.length) | 0], u, (az() < 0.5 ? -1 : 1) * (d0 + az() * (d1 - d0)), o);
}
// filas de monedas: [[u, cuántas, lado], …]
function monedasPor(P, filas) { for (const [u, n, lado, paso, deriva] of filas) monedasEn(P, u, n, lado, paso, deriva); }
// carteles: [[líneas, u, fuera, fondo, tinta], …]
function cartelesPor(P, l, lista) { for (const [t, u, d, f, c] of lista) cartelEn(P, l, t, u, d, f, c); }

// ---------- atajos ----------
// un camino recto de la vía en u1 a la vía en u2 por fuera de la pista. tipo 'atajo': terreno malo (frena sin turbo), se pinta con
// tema.atajo (o con lo de los márgenes); tipo 'puente': estrecho, por encima del vacío, se corre normal (tema.puente).
function pintaPuntoDeAtajo(P, a, dx, dy, L, x, y, ancho, puente, pinta) {
  const t = limita(((x + 0.5 - a.x) * dx + (y + 0.5 - a.y) * dy) / (L * L), 0, 1), ex = x + 0.5 - a.x - dx * t, ey = y + 0.5 - a.y - dy * t, d = Math.hypot(ex, ey), k = y * TM + x, s = P.sup[k];
  if (d > ancho / 2 || s === S_PISTA || s === S_TURBO || s === S_RAMPA || s === S_CHARCO || s === S_BARRO || s === S_HIELO || s === S_CORRIENTE) return;
  if (puente && d > ancho / 2 - 2.2) { P.tex[k] = u32('#4a2a18'); P.sup[k] = S_PUENTE; return; }     // el canto del puente
  P.sup[k] = puente ? S_PUENTE : S_ATAJO; P.tex[k] = pinta(x, y, d, t * L, 0, null);
}
function atajoEn(P, u1, u2, ancho = 26, tipo = 'atajo') {
  const a = enVia(P, P.f(u1)), b = enVia(P, P.f(u2)), T = P.def.tema, puente = tipo === 'puente';
  const pinta = puente ? (T.puente || (() => u32('#8b5530'))) : (T.atajo || T.lento), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
  const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - ancho)), x1 = Math.min(TM - 1, Math.ceil(Math.max(a.x, b.x) + ancho));
  const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - ancho)), y1 = Math.min(TM - 1, Math.ceil(Math.max(a.y, b.y) + ancho));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) pintaPuntoDeAtajo(P, a, dx, dy, L, x, y, ancho, puente, pinta);
  (P.atajos || (P.atajos = [])).push({ a, b, ancho });
}
// un adorno o un cartel no se planta en mitad de un atajo
function estorbaAtajo(P, p) {
  for (const t of P.atajos || []) { const dx = t.b.x - t.a.x, dy = t.b.y - t.a.y, l2 = dx * dx + dy * dy || 1, s = limita(((p.x - t.a.x) * dx + (p.y - t.a.y) * dy) / l2, 0, 1); if (Math.hypot(p.x - t.a.x - dx * s, p.y - t.a.y - dy * s) < t.ancho / 2 + 6) return true; }
  return false;
}

// ---------- lo que cae del cielo ----------
// cada `periodo` segundos cae algo en (u, lado): primero se ve su sombra crecer (aviso) y luego baja; a quien pilla debajo, le da.
// Se queda un momento en el suelo y desaparece.
function caidaEn(P, lista, id, u, lado, periodo, fase = 0, o = {}) {
  const p = enVia(P, P.f(u), lado), c = { x: p.x, y: p.y, fig: figCosa(id), r: 0, cae: { periodo, fase, alto: o.alto || 70, radio: o.radio || 9, tipo: o.tipo || 'trompo', ultima: -1 }, z: 0, ve: false, sombra: 0 };
  lista.push(c);
  (P.caidas || (P.caidas = [])).push(c);
}
function mueveCaida(c, C) {
  const q = c.cae, t = C.reloj / q.periodo + q.fase, ph = t - Math.floor(t), ciclo = Math.floor(t);
  if (ph < 0.14) { c.ve = true; c.z = 0; c.sombra = 0; }
  else if (ph < 0.55) { c.ve = false; c.sombra = 0; }
  else if (ph < 0.8) { c.ve = false; c.sombra = (ph - 0.55) / 0.25; }
  else { c.ve = true; c.sombra = 1; const f = (ph - 0.8) / 0.2; c.z = q.alto * (1 - f * f); }
  // el golpe, justo al llegar al suelo (una vez por ciclo)
  if (ph < 0.14 && q.ultima !== ciclo && C.estado !== 'cuenta') {
    q.ultima = ciclo;
    for (const k of C.karts) if (k.z < 6 && (k.x - c.x) ** 2 + (k.y - c.y) ** 2 < q.radio * q.radio) golpea(k, q.tipo, null);
    if (C.jugador && (C.jugador.x - c.x) ** 2 + (C.jugador.y - c.y) ** 2 < 140 * 140) play('golpe');
    for (let i = 0; i < 6; i++) chispa(c.x, c.y, 1, azar(-40, 40), azar(-40, 40), azar(20, 60), 0.5, PISTA.def.polvo || '#c9c2b0', 2);
  }
}
function pintaCaida(c, sx, sy, e) {
  if (c.sombra > 0 && e > 0.3) pintaSombra(sx, sy, c.fig.def.medio * (0.6 + c.sombra) * e);
  if (c.ve) c.fig.pinta(lx, Math.round(sx), Math.round(sy - c.z * e), e, BASE_COSA, 0);
}

// ---------- lo que vuela al fondo (la MechaVaca, dirigibles…) ----------
// def.voladores = [{ id, s (dónde empieza en la tira del cielo, 0–1024), y (altura en la pantalla), vel (puntos/s), tam }]
function pintaVoladores(P) {
  const V = P.def.voladores; if (!V) return;
  const oB = (CAM.ang / TAU) * CIELO_W;
  for (const v of V) {
    const s = (((v.s + RELOJ * v.vel - oB) % CIELO_W) + CIELO_W) % CIELO_W, x = s > CIELO_W - 60 ? s - CIELO_W : s;
    if (x < -40 || x > PW + 40) continue;
    figCosa(v.id).pinta(lx, Math.round(x * CAL), Math.round((v.y + HZV - HZ + Math.sin(RELOJ * 1.7 + v.s) * 2) * CAL), BASE_COSA * v.tam * CAL, BASE_COSA, v.vel < 0 ? Math.PI * 0.5 : Math.PI * 1.5);
  }
}

;
// Fans of Karts · TUTORIAL · LA MADRIGUERA: el circuito de prácticas de CrazyBunny, en el prado de los Animales Locos, junto a La
// Madriguera (la casa de Fans of Roguelite). Un ocho alto y torcido (dos lazos y dos rectas largas que se cruzan, para probar objetos), todo a ras de suelo: en el cruce se puede chocar (puente.js): aquí se aprende a jugar paso a
// paso (tutorial.js). No pertenece a ningún mundo (mundo 0): se entra desde el botón TUTORIAL.
'use strict';

PISTAS.push({
  id: 'tutorial', mundo: 0, nombre: 'La Madriguera', lema: 'El circuito de prácticas de CrazyBunny. Aquí no hay micropagos (todavía).', dificultad: 1, musica: 'animales', color: '#5cbf4a', polvo: '#c8a070',
  // un ocho alto y torcido: sale bajando por la recta de la derecha, da la vuelta al lazo de abajo, sube por la recta larga en diagonal
  // (a ras de suelo) hasta el lazo de arriba y vuelve a la salida. Las dos rectas se cruzan en el centro (en u 1,54 y u 9,5)
  puntos: [[620, 349], [560, 425], [542, 571], [530, 698], [560, 833], [656, 915], [764, 879], [797, 782], [746, 680], [644, 583], [446, 420], [326, 334], [230, 247],
    [242, 155], [350, 109], [488, 117], [602, 165], [653, 257]],
  ancho: 88, margen: 54, borde: 'muro',
  lejos: ['#4aa83a', '#46a036'],
  tema: (() => {
    const [t1, t2, t3, raya, borde, k1, k2, h1, h2, h3, flor1, flor2, v1, v2, f1, f2, surco] = C32('#c8a070', '#bc9466', '#d4ac7c', '#ff8a1f', '#f4f4f8', '#ff8a1f', '#ffffff', '#5cbf4a', '#52b444', '#68c856', '#ff5c8a', '#ffe14d', '#c98a4b', '#8b5530', '#4aa83a', '#46a036', '#8a6038');
    const prado = grano([h1, h1, h2, h3]);
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -3) return borde;
        if (m + v.ancho / 2 < 1.6 && ((i >> 1) & 1)) return raya;                              // rayas de color zanahoria
        return ruido(x >> 1, y >> 1) < 0.08 ? t3 : ruido(x, y) < 0.5 ? t1 : t2;               // camino de tierra
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y) => { const r = ruido(x, y); return r < 0.012 ? flor1 : r > 0.988 ? flor2 : prado(x >> 1, y >> 1); },
      muro: (x, y, m) => (((x + y) & 3) === 0 || m < 1.4 ? v2 : v1),                         // valla de madera
      vacio: () => f1,
      fuera: (x, y) => ((y >> 3) % 3 === 0 ? surco : ((x >> 5) + (y >> 5)) & 1 ? f1 : f2),   // huertos de zanahorias
    };
  })(),
  cielo: {
    colores: ['#4a9be6', '#78b8f0', '#b0d8f8', '#e8f8ff'], niebla: '#cfe8f0', filas: 10, viento: 3, semilla: 5,
    atras(x, az) {
      elipsePx(x, 200, 12, 9, 9, '#fff3a0'); elipsePx(x, 200, 12, 7, 7, '#ffffff');
      for (let i = 0; i < 12; i++) nubePx(x, az() * CIELO_W, 8 + az() * 24, 12 + az() * 18, '#ffffff', '#c8dcf4');
    },
    delante(x, az) {   // colinas verdes, el bosque de Fans of Roguelite y molinos
      for (let i = 0; i < 12; i++) montePx(x, i * 90 + az() * 40, HZ, 50 + az() * 30, 8 + az() * 10, i & 1 ? '#3f9a3a' : '#4aa83a');
      for (let i = 0; i < 40; i++) pinoPx(x, az() * CIELO_W, HZ, 5 + az() * 8, '#2f7a3a');
      for (const a of [140, 620]) { rectPx(x, a, HZ - 22, 4, 22, '#f4f4f8'); for (let k = 0; k < 4; k++) rectPx(x, a + 2 + Math.cos(k * 1.57 + 0.5) * 6, HZ - 22 + Math.sin(k * 1.57 + 0.5) * 6, 2, 2, '#c98a4b'); }
      for (let i = 0; i < 30; i++) { const a = az() * CIELO_W; rectPx(x, a, HZ - 2, 2, 2, '#ff8a1f'); rectPx(x, a, HZ - 4, 2, 2, '#3fae4a'); }
    },
  },
  voladores: [{ id: 'globoconejo', s: 800, y: 12, vel: -4, tam: 0.34 }],
  pinta(P) {
    turboEn(P, 2.7, 0); turboEn(P, 3.05, 0); turboEn(P, 11, 0); turboEn(P, 16.2, 0, 24);
    rampaEn(P, 3.8, 12); rampaEn(P, 11.6, 12);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 2.4, 5); regalosEn(P, 8.4, 5); regalosEn(P, 12.3, 5); regalosEn(P, 15.6, 5);      // en las rectas largas: hay sitio para probar lo que toque
    monedasPor(P, [[3.3, 6, 0], [4.6, 5, 16], [6, 5, -16], [7.4, 5, 0], [10.6, 6, 0], [12.9, 5, 16], [14, 5, -16], [17, 6, 0]]);
    adorno(P, l, 'madriguera', 5.9, 44); adorno(P, l, 'madriguera', 13.6, 44);
    const bichos = ['zanahoria', 'zanahoria', 'vaca', 'seta', 'globos', 'helecho', 'vaca'];      // lejos del cruce, que allí estorbarían a la otra recta
    adornosPor(P, l, bichos, 2.6, 8.6, 0.45, 14, 34, 21); adornosPor(P, l, bichos, 10.5, 17.9, 0.45, 14, 34, 22);
    cartelesPor(P, l, [[['LA', 'MADRIGUERA'], 17.9, -26, '#5cbf4a', '#ffffff'], [['CRUCE', 'PELIGROSO'], 0.4, 30, '#22212c', '#ffcb3d'], [['¡FLECHAS!', 'TURBO'], 2.5, 26, '#ff8a1f', '#ffffff'],
      [['REGALOS', 'AQUÍ'], 2.2, -26, '#ff5c8a', '#ffffff'], [['RAMPA'], 3.6, -26, '#ffcb3d', '#22212c'], [['¡DERRAPA!'], 4.6, 30, '#ffcb3d', '#22212c'], [['PELIGRO', 'CHOQUES'], 8.6, 28, '#e63946', '#ffffff'],
      [['PROHIBIDO', 'MICROBLIZZ'], 10.8, -28, '#e63946', '#ffffff'], [['ZANAHORIAS', 'POR LA CARA'], 13, 28, '#ff8a1f', '#ffffff'], [['TUTORIAL', 'SIN ANUNCIOS'], 15.2, -26, '#22212c', '#5ef27a']]);
    return l;
  },
});

;
// Fans of Karts (prototipo) · PISTA 1 · OFICINAS DE MICROBLIZZ: la planta 37, donde se cierran juegos de 9 a 5. Fácil: pasillo ancho de
// baldosas entre moqueta (frena) y mamparas de cubículo, con charcos de café que hacen resbalar. Trazado propio.
'use strict';

PISTAS.push({
  id: 'oficinas', mundo: 1, nombre: 'Oficinas de Microblizz', lema: 'Planta 37. Aquí se cierran juegos de 9 a 5.', dificultad: 1, musica: 'boss0', color: '#3a7de0',
  puntos: [[512, 170], [760, 170], [880, 260], [890, 430], [760, 520], [720, 660], [840, 780], [760, 880], [540, 870], [400, 760], [260, 840], [140, 740], [150, 540], [260, 430], [200, 310], [290, 190]],
  ancho: 70, margen: 40, borde: 'muro',
  tramos: [
    { deU: 4.3, aU: 5.7, ancho: 58, suave: 0.03 },    // el pasillo estrecho de la fotocopiadora
    { deU: 11.3, aU: 12.1, margen: 14, suave: 0.05 }, // entre dos filas de cubículos: las mamparas, pegadas
  ],
  lejos: ['#2d5068', '#274860'],
  tema: (() => {
    const [b1, b2, junta, raya, borde, k1, k2, m1, m2, m3, mLin, mur, murS, f1, f2, f3] = C32('#dcd6c8', '#d0c9b8', '#b8b09e', '#ffcb3d', '#f4f4f8', '#ffcb3d', '#2b2d3a', '#3f7391', '#447b9a', '#3a6a86', '#5490ae', '#e8e4da', '#8a8fa3', '#2d5068', '#274860', '#33597a');
    const moqueta = grano([m1, m1, m2, m3]);
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -3) return borde;                                                    // la raya blanca del borde
        if (m + v.ancho / 2 < 1.3 && ((i >> 1) & 1)) return raya;                    // la línea central, a trozos
        if ((x & 15) === 0 || (y & 15) === 0) return junta;                          // las juntas de las baldosas
        return ((x >> 4) + (y >> 4)) & 1 ? b1 : b2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),                            // cinta amarilla y negra
      lento: (x, y) => (((x + y) & 31) === 0 || ((x - y) & 31) === 0 ? mLin : moqueta(x, y)),   // moqueta de rombos
      muro: (x, y, m) => (m < 1.6 || m > 5.4 ? murS : mur),                          // la mampara, vista desde arriba
      vacio: () => f1,
      fuera: (x, y) => (((x >> 5) + (y >> 5)) & 1 ? (ruido(x, y) < 0.08 ? f3 : f1) : f2),
    };
  })(),
  cielo: {
    colores: ['#7f93b3', '#9db1cc', '#bccadd', '#d6e0ec'], niebla: '#c4cfdd', filas: 10, viento: 0, semilla: 37,
    // el techo: fluorescentes (alguno fundido) y conductos
    atras(x, az) {
      for (let i = 0; i < 16; i++) { const a = i * 64 + 14, on = az() > 0.18; rectPx(x, a, 6, 36, 3, on ? '#ffffff' : '#8fa0bb'); rectPx(x, a - 1, 9, 38, 1, '#6c7f9e'); if (on) rectPx(x, a + 4, 10, 28, 1, '#e8f1ff'); }
      for (let i = 0; i < 8; i++) rectPx(x, i * 128 + 70, 16, 3, 5, '#6c7f9e');
      rectPx(x, 0, 21, CIELO_W, 2, '#6c7f9e'); rectPx(x, 0, 23, CIELO_W, 1, '#8fa0bb');
    },
    // la pared del fondo: ventanales con la ciudad, columnas y una fila de cubículos con sus monitores
    delante(x, az) {
      rectPx(x, 0, 25, CIELO_W, HZ - 25, '#d9d4c7');
      for (let i = 0; i < 16; i++) {
        const a = i * 64 + 5;
        rectPx(x, a, 27, 54, 17, '#3a4258'); rectPx(x, a + 1, 28, 52, 15, '#8fd0ff'); rectPx(x, a + 1, 37, 52, 6, '#bfe6ff');
        for (let k = 0; k < 6; k++) { const w = 5 + ((az() * 6) | 0), h = 4 + ((az() * 10) | 0), bx = a + 2 + k * 8 + ((az() * 3) | 0); rectPx(x, bx, 43 - h, Math.min(w, a + 52 - bx), h, k & 1 ? '#5b7fae' : '#4a6a96'); if (h > 7) rectPx(x, bx + 1, 43 - h + 2, 1, 1, '#ffe14d'); }
        rectPx(x, a + 26, 27, 2, 17, '#3a4258');
        rectPx(x, a + 56, 25, 6, HZ - 25, '#b8b09e');
      }
      rectPx(x, 0, 44, CIELO_W, 1, '#8a8fa3');
      for (let i = 0; i < 43; i++) {
        const a = i * 24 + 2, h = 4 + ((az() * 3) | 0);
        rectPx(x, a, HZ - h, 20, h, '#6f8fae'); rectPx(x, a, HZ - h, 20, 1, '#a8c4de');
        if (az() > 0.35) { rectPx(x, a + 6, HZ - h - 4, 7, 4, '#2b2d3a'); rectPx(x, a + 7, HZ - h - 3, 5, 2, az() > 0.7 ? '#ff3348' : '#3a7de0'); }
        else if (az() > 0.5) { rectPx(x, a + 12, HZ - h - 3, 3, 3, '#3fae4a'); rectPx(x, a + 13, HZ - h - 5, 1, 2, '#3fae4a'); }
      }
    },
  },
  pinta(P) {
    turboEn(P, 0.62, 0); turboEn(P, 7.45, -14); turboEn(P, 14.55, 12);
    const cafe = ['#7a4a26', '#8b5a30', '#5a3418'];
    manchaEn(P, 2.55, -14, 9, 6, S_CHARCO, cafe, 1); manchaEn(P, 5.6, 8, 8, 6, S_CHARCO, cafe, 2); manchaEn(P, 8.5, 12, 10, 6, S_CHARCO, cafe, 3);
    manchaEn(P, 10.5, -10, 9, 6, S_CHARCO, cafe, 4); manchaEn(P, 13.45, 10, 8, 6, S_CHARCO, cafe, 5);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 2.2); regalosEn(P, 8.15); regalosEn(P, 12.5);
    monedasEn(P, 1.1, 5, 0); monedasEn(P, 3.3, 4, 14); monedasEn(P, 4.6, 4, 0); monedasEn(P, 6.3, 4, -14); monedasEn(P, 7.75, 4, 12);
    monedasEn(P, 9.2, 5, -12, 13, 5); monedasEn(P, 11.4, 5, 0); monedasEn(P, 13.2, 4, -14); monedasEn(P, 15.2, 4, 0);
    // por fuera de la pista: plantas en las esquinas, mesas, fuentes de agua y archivadores
    for (const [id, u, d] of [['planta', 1.9, 16], ['planta', 2.5, 20], ['mesa', 0.4, -22], ['mesa', 0.9, -22], ['fuente', 1.5, -18], ['archivador', 3.4, 20], ['mesa', 3.9, -24], ['planta', 4.6, 14],
      ['fuente', 5.4, -14], ['planta', 6.1, 18], ['mesa', 6.7, 24], ['archivador', 7.1, 18], ['mesa', 7.6, -24], ['mesa', 8.2, -24], ['planta', 8.9, 16], ['fuente', 9.5, -16], ['planta', 10.1, 16],
      ['archivador', 10.8, 20], ['planta', 12.6, 18], ['mesa', 13.1, 22], ['fuente', 13.6, -16], ['planta', 14.3, 18], ['mesa', 15.3, -22], ['mesa', 15.75, -22], ['archivador', 14.9, 18]]) adorno(P, l, id, u, d);
    cartelEn(P, l, ['SOON™'], 0.3, 26, '#22212c', '#ffcb3d');
    cartelEn(P, l, ['RRHH', '-->'], 2.9, 26, '#e63946', '#ffffff');
    cartelEn(P, l, ['ERROR 37'], 5.1, 20, '#2f4fae', '#ffffff');
    cartelEn(P, l, ['CAFÉ', '9,99 €'], 7.3, -26, '#7a4a26', '#ffe6d0');
    cartelEn(P, l, ['REUNIÓN', 'INFINITA'], 9.9, -26, '#22212c', '#5ef2d0');
    cartelEn(P, l, ['CIERRE', 'DE JUEGOS'], 12.9, -24, '#e63946', '#ffffff');
    cartelEn(P, l, ['NO CORRER'], 14.6, -24, '#ffcb3d', '#22212c');
    return l;
  },
});

;
// Fans of Karts · MUNDO 1 · PLAYA DEL EARLY ACCESS: un paseo de tablas junto al mar, con castillos de arena «en desarrollo desde 2014»
// y sombrillas de alquiler a precio de DLC. Las olas mojan la pista y empujan hacia el agua, y los cangrejos cruzan cuando quieren. Fácil.
'use strict';

PISTAS.push({
  id: 'playa', invertida: true, mundo: 1, nombre: 'Playa del Early Access', lema: 'Sol, arena y un juego en acceso anticipado desde 2014. Las olas no se arreglan con un parche.', dificultad: 1, musica: 'animales', color: '#2fb0d8', polvo: '#e8d0a0',
  puntos: [[512, 140], [700, 135], [860, 190], [905, 320], [840, 440], [880, 560], [900, 700], [820, 840], [650, 885], [480, 845], [330, 885], [180, 830], [125, 690], [200, 560], [140, 420], [165, 270], [300, 165]],
  ancho: 74, margen: 42, borde: 'muro',
  tramos: [{ deU: 9.2, aU: 10.6, ancho: 62, suave: 0.03 }],      // el muelle estrecho
  lejos: ['#2a9fd0', '#2696c8'],
  voladores: [{ id: 'dirigible', s: 640, y: 12, vel: -5, tam: 0.3 }],
  tema: (() => {
    const [t1, t2, t3, junta, borde, k1, k2, a1, a2, a3, concha, v1, v2, m1, m2, m3] = C32('#c99a64', '#bd8e58', '#d4a670', '#8a6038', '#f4f4f8', '#ff5c8a', '#ffffff', '#f2d48a', '#ead09a', '#f8e0a8', '#ffffff', '#c98a4b', '#8b5530', '#2fb0d8', '#2aa2cc', '#5cc8e8');
    const arena = grano([a1, a1, a2, a3]);
    return {
      pista: (x, y, m, i) => {
        if (m > -3) return borde;
        if ((i & 1) === 0 && ruido(x >> 1, y >> 1) < 0.5 && (m & 7) === 0) return junta;       // los clavos de las tablas
        return ruido(x >> 2, y) < 0.15 ? t3 : (i & 1) ? t1 : t2;                               // tablas de madera, una de cada tono
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),                                       // la cuerda de boyas
      lento: (x, y) => (ruido(x, y) < 0.012 ? concha : arena(x, y)),
      muro: (x, y, m) => (((x + y) & 3) === 0 || m < 1.4 ? v2 : v1),                            // la valla de estacas
      vacio: () => m1,
      fuera: (x, y) => { const n = ruido(x >> 4, y >> 4); return y > 900 || x > 950 || x < 60 ? (ruido(x >> 2, y >> 1) < 0.2 ? m3 : n < 0.5 ? m1 : m2) : arena(x, y); },
    };
  })(),
  cielo: {
    colores: ['#3aa0e8', '#62b8f0', '#94d0f6', '#d8f0ff'], niebla: '#cdeaf8', filas: 9, viento: 3, semilla: 21,
    atras(x, az) {
      elipsePx(x, 300, 13, 10, 10, '#fff3a0'); elipsePx(x, 300, 13, 8, 8, '#ffffff');
      for (let i = 0; i < 10; i++) nubePx(x, az() * CIELO_W, 8 + az() * 26, 12 + az() * 20, '#ffffff', '#b8dcf4');
      for (let i = 0; i < 6; i++) { const a = az() * CIELO_W, b = 10 + az() * 20; rectPx(x, a, b, 2, 1, '#2a3a5a'); rectPx(x, a + 2, b - 1, 2, 1, '#2a3a5a'); rectPx(x, a + 4, b, 2, 1, '#2a3a5a'); }   // gaviotas
    },
    delante(x, az) {
      rectPx(x, 0, HZ - 12, CIELO_W, 12, '#2a9fd0'); rectPx(x, 0, HZ - 12, CIELO_W, 1, '#8fd8f4');
      for (let i = 0; i < 40; i++) rectPx(x, az() * CIELO_W, HZ - 11 + az() * 10, 3 + az() * 6, 1, '#7fd0f0');
      // un crucero de Microblizz y unas islas con palmeras
      rectPx(x, 610, HZ - 19, 50, 7, '#f4f4f8'); rectPx(x, 616, HZ - 23, 34, 4, '#f4f4f8'); rectPx(x, 622, HZ - 27, 18, 4, '#f4f4f8'); rectPx(x, 640, HZ - 33, 5, 6, '#e63946');
      for (let k = 0; k < 8; k++) rectPx(x, 614 + k * 6, HZ - 17, 3, 2, '#3a7de0');
      for (let i = 0; i < 6; i++) { const a = i * 170 + az() * 60; if (a > 590 && a < 680) continue; elipsePx(x, a, HZ - 12, 18 + az() * 10, 4, '#e8d098'); palmeraPx(x, a - 4 + az() * 8, HZ - 14, 10 + az() * 6, '#8a6038', '#2f8a3a'); }
    },
  },
  pinta(P) {
    turboEn(P, 0.55, 0); turboEn(P, 6.4, 0); turboEn(P, 12.9, 0, 20);
    rampaEn(P, 9.0, 10);        // el trampolín del muelle
    const mojada = ['#b8945e', '#a88450', '#d8c08a'], ola = ['#5cc8e8', '#ffffff', '#2fb0d8'];
    manchaEn(P, 2.6, 14, 12, 7, S_BARRO, mojada, 1); manchaEn(P, 7.6, -12, 12, 7, S_BARRO, mojada, 2); manchaEn(P, 11.4, 14, 12, 7, S_BARRO, mojada, 3); manchaEn(P, 15.3, -12, 12, 7, S_BARRO, mojada, 4);
    corrienteEn(P, 4.6, 0, 40, 60, 26, 0, ola); corrienteEn(P, 10.1, 0, 36, 52, -24, 0, ola); corrienteEn(P, 14.2, 0, 40, 60, 26, 0, ola);     // las olas que se meten en la pista
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 2.0); regalosEn(P, 8.3); regalosEn(P, 13.6);
    monedasPor(P, [[1.1, 5, 0], [3.4, 4, 14], [5.4, 4, -12], [6.9, 5, 0], [9.6, 4, 0], [11.9, 4, -14], [13.0, 4, 12], [15.6, 5, 0]]);
    adornosPor(P, l, ['palmera', 'palmera', 'sombrilla', 'sombrilla', 'castillo', 'socorrista'], 0.4, 16.7, 0.55, 14, 26, 1);
    for (const [u, lado, per, f] of [[1.7, -12, 3.2, 0], [5.0, 12, 3.6, 0.4], [11.0, -10, 3.4, 0.7], [15.0, 12, 3.2, 0.2]]) caidaEn(P, l, 'balon', u, lado, per, f, { radio: 9, alto: 60 });   // balones de playa gigantes
    movilEn(P, l, 'cangrejo', 3.9, 26, 5.5, 0); movilEn(P, l, 'cangrejo', 8.9, 22, 6.2, 2); movilEn(P, l, 'cangrejo', 12.1, 26, 4.8, 4);
    cartelesPor(P, l, [[['ACCESO', 'ANTICIPADO'], 0.8, 26, '#22212c', '#ffcb3d'], [['HAMACA', '4,99 €/MIN'], 3.0, -24, '#2fb0d8', '#ffffff'],
      [['CASTILLO EN', 'DESARROLLO'], 5.9, 24, '#c99a64', '#22212c'], [['PROHIBIDO', 'EL BAÑO'], 8.0, -24, '#e63946', '#ffffff'],
      [['OLAS EN', 'VERSIÓN BETA'], 10.6, 26, '#22212c', '#5cc8e8'], [['SOON™'], 13.3, -24, '#22212c', '#ffcb3d'], [['CANGREJOS', 'NO REEMBOLS.'], 16.1, 24, '#ff5a3c', '#ffffff']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 1 · MICROBLIZZ-LAND: el parque temático de la empresa. Cada atracción cuesta una ficha, y las fichas solo se
// compran en packs de 1.200. Asfalto de colores, rampas de montaña rusa que te hacen saltar y tacitas giratorias que se cruzan. Fácil.
'use strict';

PISTAS.push({
  id: 'parque', mundo: 1, nombre: 'Microblizz-Land', lema: 'El parque más feliz del mundo. La felicidad se vende aparte, en packs de 1.200 fichas.', dificultad: 1, musica: 'memes', color: '#ff7ab8',
  puntos: [[480, 140], [700, 145], [850, 235], [870, 390], [750, 470], [610, 400], [480, 430], [440, 560], [560, 650], [760, 640], [880, 700], [870, 840], [700, 900], [500, 880], [320, 870],
    [170, 790], [130, 630], [230, 510], [150, 370], [190, 230], [320, 150]],
  ancho: 70, margen: 40, borde: 'muro',
  tramos: [{ deU: 5.3, aU: 6.7, ancho: 60, suave: 0.03 }],      // la cola de la montaña rusa
  lejos: ['#6ab04a', '#62a644'],
  voladores: [{ id: 'globoconejo', s: 300, y: 14, vel: 4, tam: 0.38 }],
  atajos: [[8.38, 12.14, 26]],
  tema: (() => {
    const [p1, p2, raya, borde, k1, k2, c1, c2, c3, flor, v1, v2, f1, f2, f3] = C32('#8a7aa8', '#8274a0', '#ffe14d', '#ffffff', '#ff5c8a', '#ffe14d', '#5cbf4a', '#52b444', '#68c856', '#ff9ad0', '#f4f4f8', '#ff5c8a', '#6ab04a', '#62a644', '#7ac25a');
    const cesped = grano([c1, c1, c2, c3]);
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -3) return borde;
        if (m + v.ancho / 2 < 1.3 && ((i >> 1) & 1)) return raya;
        const r = ruido(x >> 3, y >> 3);
        return r < 0.04 ? u32('#ff9ad0') : r > 0.96 ? u32('#5ef2f0') : ruido(x, y) < 0.5 ? p1 : p2;      // asfalto con confeti pisado
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y) => (ruido(x, y) < 0.02 ? flor : cesped(x >> 1, y >> 1)),
      muro: (x, y, m) => ((((x + y) >> 2) & 1) ? v1 : v2),                       // valla de rayas de feria
      vacio: () => f1,
      fuera: (x, y) => (ruido(x >> 2, y >> 2) < 0.08 ? f3 : ((x >> 5) + (y >> 5)) & 1 ? f1 : f2),
      atajo: (x, y) => (ruido(x >> 1, y >> 1) < 0.18 ? flor : ((x + y) >> 2) & 1 ? c1 : c3),          // los parterres (pisar el césped: prohibido)
    };
  })(),
  cielo: {
    colores: ['#4a9be6', '#7ab8f0', '#b0d8f8', '#ffe8f4'], niebla: '#f0dcf0', filas: 10, viento: 4, semilla: 55,
    atras(x, az) {
      for (let i = 0; i < 9; i++) nubePx(x, az() * CIELO_W, 8 + az() * 24, 12 + az() * 18, '#ffffff', '#c8dcf4');
      for (let i = 0; i < 18; i++) { const a = az() * CIELO_W, b = 6 + az() * 30, c = ['#ff3348', '#ffcb3d', '#22b8f0', '#5ef27a'][i & 3]; elipsePx(x, a, b, 2, 3, c); rectPx(x, a, b + 3, 1, 4, '#f4f4f8'); }   // globos sueltos
    },
    delante(x, az) {
      // la montaña rusa, una noria lejana, el castillo del parque y casetas
      for (let i = 0; i < CIELO_W; i++) { const h = 14 + Math.sin(i / 40) * 8 + Math.sin(i / 13) * 3; if (i % 3 === 0) rectPx(x, i, HZ - h, 1, h, '#c35cff'); rectPx(x, i, HZ - h - 1, 1, 2, '#ff5c8a'); }
      for (const c of [180, 700]) { for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; rectPx(x, c + Math.cos(a) * 14, HZ - 24 + Math.sin(a) * 14, 2, 2, k & 1 ? '#ffcb3d' : '#22b8f0'); } rectPx(x, c - 6, HZ - 24, 2, 24, '#f4f4f8'); rectPx(x, c + 5, HZ - 24, 2, 24, '#f4f4f8'); }
      rectPx(x, 440, HZ - 22, 40, 22, '#ffd0ea'); for (const t of [440, 456, 474]) { rectPx(x, t, HZ - 32, 6, 12, '#ffd0ea'); montePx(x, t + 3, HZ - 32, 5, 7, '#7c3aed'); } rectPx(x, 456, HZ - 10, 8, 10, '#a01050');
      for (let i = 0; i < 14; i++) { const a = i * 74 + az() * 30; if (a > 420 && a < 500) continue; rectPx(x, a, HZ - 8, 14, 8, '#f4f4f8'); montePx(x, a + 7, HZ - 8, 9, 5, i & 1 ? '#ff5c8a' : '#22b8f0'); }
    },
  },
  pinta(P) {
    turboEn(P, 0.55, 0); turboEn(P, 7.6, -12); turboEn(P, 12.5, 0); turboEn(P, 18.6, 0, 20);
    rampaEn(P, 3.4, 10); rampaEn(P, 9.6, 10); rampaEn(P, 15.6, 10);       // las subidas de la montaña rusa: saltas sin querer
    const helado = ['#ffd0ea', '#ff9ad0', '#ffffff'];
    manchaEn(P, 2.4, 12, 9, 6, S_CHARCO, helado, 1); manchaEn(P, 8.6, -12, 9, 6, S_CHARCO, helado, 2); manchaEn(P, 14.3, 10, 9, 6, S_CHARCO, helado, 3); manchaEn(P, 19.4, -10, 9, 6, S_CHARCO, helado, 4);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.8); regalosEn(P, 8.1); regalosEn(P, 14.8);
    monedasPor(P, [[1.0, 5, 0], [3.6, 3, 0, 15], [5.8, 4, 0], [9.8, 3, 0, 15], [11.2, 5, -12], [13.4, 4, 12], [15.8, 3, 0, 15], [17.6, 4, -12], [20.0, 5, 0]]);
    adornosPor(P, l, ['globos', 'puesto', 'tiovivo', 'globos', 'puesto', 'planta'], 0.4, 20.6, 0.62, 14, 24, 2);
    adorno(P, l, 'noria', 6.2, 34); adorno(P, l, 'noria', 17.1, -34);
    movilEn(P, l, 'taza', 4.6, 22, 5, 0); movilEn(P, l, 'taza', 11.9, 24, 6, 1.5); movilEn(P, l, 'taza', 16.6, 22, 5.5, 3);
    cartelesPor(P, l, [[['BIENVENIDO A', 'MICROBLIZZ-LAND'], 0.75, 26, '#ff5c8a', '#ffffff'], [['FICHAS', '1.200 X 99 €'], 2.9, -24, '#22212c', '#ffcb3d'],
      [['COLA: 3 H'], 5.6, 24, '#22212c', '#ff5c8a'], [['PROHIBIDO', 'DIVERTIRSE GRATIS'], 8.9, -24, '#e63946', '#ffffff'], [['FAST PASS', 'PREMIUM'], 12.0, 26, '#ffcb3d', '#22212c'],
      [['SALIDA POR', 'LA TIENDA'], 16.3, 24, '#7c3aed', '#ffffff'], [['SOON™'], 19.0, -24, '#22212c', '#ffcb3d'], [['PROHIBIDO PISAR', 'EL CÉSPED'], 8.2, -26, '#3fae4a', '#ffffff']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 1 · CENTRO COMERCIAL DE SKINS: tres plantas de tiendas que solo venden ropa para personajes. Suelo de mármol
// recién fregado (resbala), escaleras mecánicas que te llevan (o te echan para atrás) y carritos que nadie devuelve a su sitio.
'use strict';

PISTAS.push({
  id: 'centro', invertida: true, mundo: 1, nombre: 'Centro Comercial de Skins', lema: 'Oferta del −90 %. Solo hoy. Como ayer. Como mañana.', dificultad: 2, musica: 'boss8', color: '#c35cff',
  puntos: [[500, 160], [760, 160], [870, 230], [880, 390], [780, 450], [630, 450], [560, 530], [640, 610], [810, 610], [890, 700], [860, 850], [720, 890], [420, 890], [270, 860],
    [160, 760], [160, 600], [290, 520], [290, 390], [160, 310], [190, 180], [330, 150]],
  ancho: 66, margen: 36, borde: 'muro',
  tramos: [{ deU: 11.4, aU: 12.6, ancho: 58, suave: 0.03 }],
  lejos: ['#d8d0e8', '#ccc4de'],
  atajos: [[1.11, 5.04, 24]],
  tema: (() => {
    const [b1, b2, veta, junta, borde, k1, k2, mo1, mo2, mo3, v1, v2, v3, f1, f2] = C32('#e8e4f0', '#dcd6e8', '#c8c0d8', '#b8b0c8', '#ffffff', '#c35cff', '#2b2d3a', '#7a3a6a', '#82406f', '#6c3260', '#bdeaff', '#8fc8e8', '#ffffff', '#d8d0e8', '#ccc4de');
    return {
      pista: (x, y, m) => {
        if (m > -3) return borde;
        if ((x & 15) === 0 || (y & 15) === 0) return junta;
        const r = ruido((x + y) >> 2, (x - y) >> 3);
        return r < 0.06 ? veta : ((x >> 4) + (y >> 4)) & 1 ? b1 : b2;                         // mármol a cuadros con vetas
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y) => (((x >> 2) + (y >> 2)) & 3 ? (ruido(x, y) < 0.5 ? mo1 : mo2) : mo3),            // moqueta de tienda cara
      muro: (x, y, m) => (m < 1.2 || m > 5.6 ? v2 : ((x + y) & 7) < 2 ? v3 : v1),             // los escaparates de cristal
      vacio: () => f1,
      fuera: (x, y) => (((x >> 4) + (y >> 4)) & 1 ? f1 : f2),
      atajo: (x, y) => ((x & 7) === 0 || (y & 7) === 0 ? veta : ((x >> 3) + (y >> 3)) & 1 ? mo1 : u32('#f4f4f8')),      // por dentro de la tienda
    };
  })(),
  cielo: {
    colores: ['#a898c8', '#c0b4dc', '#d8d0ec', '#f0ecf8'], niebla: '#e4dcf0', filas: 10, viento: 0, semilla: 61,
    atras(x, az) {     // la cúpula de cristal del techo
      for (let i = 0; i < 16; i++) { const a = i * 64; rectPx(x, a, 0, 2, 22, '#7a6a98'); rectPx(x, a + 4, 4, 56, 14, '#bfe6ff'); rectPx(x, a + 4, 4, 56, 2, '#e8f8ff'); rectPx(x, a + 31, 4, 2, 14, '#7a6a98'); }
      rectPx(x, 0, 21, CIELO_W, 2, '#7a6a98');
    },
    delante(x, az) {   // las tiendas del fondo con sus letreros de neón, dos plantas
      rectPx(x, 0, 24, CIELO_W, HZ - 24, '#efe8f6');
      const letreros = ['#ff3df0', '#22e3ff', '#ffcb3d', '#5ef27a', '#ff5c8a'];
      for (let p = 0; p < 2; p++) for (let i = 0; i < 20; i++) {
        const a = i * 51 + 3, y = 26 + p * 13, c = letreros[(i + p * 2) % letreros.length];
        rectPx(x, a, y, 46, 11, '#5a4a78'); rectPx(x, a + 2, y + 3, 42, 8, az() < 0.5 ? '#bfe6ff' : '#ffe8f4'); rectPx(x, a + 6, y + 1, 34, 2, c);
        for (let k = 0; k < 3; k++) rectPx(x, a + 6 + k * 13, y + 6, 4, 5, ['#8b5cf6', '#ff8a1f', '#22b8f0'][(i + k) % 3]);      // maniquíes en el escaparate
      }
      rectPx(x, 0, 38, CIELO_W, 1, '#c8c0d8'); rectPx(x, 0, HZ - 1, CIELO_W, 1, '#b8b0c8');
    },
  },
  pinta(P) {
    turboEn(P, 0.6, 0); turboEn(P, 9.1, 0); turboEn(P, 16.4, 0, 20);
    const fregado = ['#d0f0ff', '#a8dcf4', '#ffffff'], mec = ['#6a7390', '#3a4258', '#c3cbe0'];
    manchaEn(P, 2.4, 10, 9, 6, S_CHARCO, fregado, 1); manchaEn(P, 6.6, -10, 9, 6, S_CHARCO, fregado, 2); manchaEn(P, 12.9, 10, 9, 6, S_CHARCO, fregado, 3); manchaEn(P, 18.3, -10, 9, 6, S_CHARCO, fregado, 4);
    corrienteEn(P, 4.6, -14, 46, 24, 0, 46, mec); corrienteEn(P, 11.9, 14, 50, 22, 0, 52, mec);     // escaleras mecánicas a favor (por un lado)
    corrienteEn(P, 14.6, 14, 44, 24, 0, -38, mec);                                                    // y una que va al revés
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.9); regalosEn(P, 7.9); regalosEn(P, 15.2);
    monedasPor(P, [[1.0, 5, 0], [3.3, 4, 12], [4.6, 4, -14], [6.0, 4, 0], [9.4, 5, 0], [11.9, 4, 14], [13.6, 4, -12], [17.2, 5, 0], [19.4, 4, 10]]);
    adornosPor(P, l, ['maniqui', 'banco', 'papelera', 'expositor', 'planta', 'maniqui'], 0.4, 20.6, 0.5, 12, 22, 3);
    for (const [u, lado, per, f] of [[7.2, -10, 3.4, 0], [7.6, 10, 3.4, 0.5], [13.4, 0, 3.8, 0.25], [19.0, -8, 3.6, 0.6]]) caidaEn(P, l, 'botin', u, lado, per, f, { radio: 8 });   // cajas de botín que caen de las estanterías
    movilEn(P, l, 'carrito', 3.6, 22, 4.6, 0); movilEn(P, l, 'carrito', 10.4, 20, 5.2, 2); movilEn(P, l, 'carrito', 17.6, 22, 4.2, 4);
    cartelesPor(P, l, [[['REBAJAS', '−90 %'], 0.8, 24, '#e63946', '#ffffff'], [['SUELO', 'MOJADO'], 2.9, -22, '#ffcb3d', '#22212c'], [['SKIN DORADA', '49,99 €'], 5.5, 22, '#22212c', '#ffcb3d'],
      [['SOLO HOY'], 8.6, -22, '#c35cff', '#ffffff'], [['ESCALERA', 'DE PAGO'], 11.2, -24, '#22212c', '#5ef2d0'], [['SIN', 'DEVOLUCIONES'], 14.0, -22, '#e63946', '#ffffff'],
      [['BLOQUE 1 DE 40', 'ABIERTA'], 17.0, 22, '#2f4fae', '#ffffff'], [['SOON™'], 19.8, -22, '#22212c', '#ffcb3d'], [['ATAJO POR', 'LA TIENDA'], 1.0, -22, '#c35cff', '#ffffff']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 2 · DESIERTO DEL MUNDO ABIERTO: un mapa enorme y nada que hacer. Carretera de asfalto viejo entre dunas, arena
// que frena, dunas que te hacen saltar, rodadoras que cruzan y signos de interrogación que no llevan a ninguna parte. Dificultad media.
'use strict';

PISTAS.push({
  id: 'desierto', mundo: 2, nombre: 'Desierto del Mundo Abierto', lema: 'Cien kilómetros cuadrados de mapa. Contenido: tres cactus y un DLC.', dificultad: 2, musica: 'olvidados', color: '#e0a050', polvo: '#e8c48a',
  puntos: [[520, 120], [760, 130], [900, 250], [885, 420], [700, 475], [520, 430], [380, 490], [365, 630], [505, 705], [700, 655], [860, 705], [900, 845], [740, 910], [480, 900], [260, 905],
    [130, 785], [115, 560], [185, 380], [140, 240], [260, 140]],
  ancho: 76, margen: 46, borde: 'muro',
  tramos: [{ deU: 15.4, aU: 16.6, ancho: 64, suave: 0.03 }],
  lejos: ['#e8b870', '#e0b068'],
  atajos: [[8.45, 11.55, 26]],
  tema: (() => {
    const [as1, as2, grieta, raya, borde, k1, k2, a1, a2, a3, d1, d2, f1, f2, f3] = C32('#7a6a62', '#73635b', '#5a4a44', '#ffe14d', '#d8c8a8', '#ffffff', '#e63946', '#f2c88a', '#e8bc7c', '#f8d8a0', '#c88a50', '#b07a44', '#e8b870', '#e0b068', '#f0c480');
    const arena = grano([a1, a1, a2, a3]);
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -3) return borde;
        if (m + v.ancho / 2 < 1.3 && ((i >> 1) & 1)) return raya;
        if (ruido(x >> 3, y >> 3) < 0.07 && ruido(x, y) < 0.5) return grieta;              // asfalto agrietado por el sol
        return ruido(x >> 1, y >> 1) < 0.5 ? as1 : as2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y) => arena(x, y),
      muro: (x, y, m) => (m < 2 ? d2 : d1),                                                // la duna que hace de pared
      vacio: () => f1,
      fuera: (x, y) => (Math.sin(x / 23 + y / 41) > 0.85 ? f3 : ((x >> 5) + (y >> 5)) & 1 ? f1 : f2),
    };
  })(),
  cielo: {
    colores: ['#3a8ae0', '#68aaee', '#a8d0f4', '#fbe8c0'], niebla: '#f6dcb0', filas: 12, viento: 1, semilla: 73,
    atras(x, az) {
      elipsePx(x, 520, 16, 12, 12, '#fff3a0'); elipsePx(x, 520, 16, 9, 9, '#ffffff');
      for (let i = 0; i < 4; i++) nubePx(x, az() * CIELO_W, 8 + az() * 14, 10 + az() * 10, '#ffffff', '#d8e8f4');
      for (let i = 0; i < 5; i++) { const a = az() * CIELO_W, b = 12 + az() * 14; rectPx(x, a, b, 3, 1, '#3a2a2a'); rectPx(x, a - 2, b - 1, 2, 1, '#3a2a2a'); rectPx(x, a + 3, b - 1, 2, 1, '#3a2a2a'); }   // buitres
    },
    delante(x, az) {
      for (let i = 0; i < 10; i++) montePx(x, i * 110 + az() * 50, HZ, 60 + az() * 40, 8 + az() * 8, '#d8a060');
      for (let i = 0; i < 5; i++) { const a = i * 205 + 60 + az() * 40; rectPx(x, a, HZ - 26, 22, 26, '#b86a3a'); rectPx(x, a - 2, HZ - 28, 26, 3, '#c87a44'); rectPx(x, a + 4, HZ - 22, 3, 18, '#a05a30'); }   // mesetas
      for (let i = 0; i < 16; i++) { const a = az() * CIELO_W, h = 6 + az() * 6; rectPx(x, a, HZ - h, 2, h, '#3f8a4a'); rectPx(x, a - 2, HZ - h + 2, 2, 1, '#3f8a4a'); rectPx(x, a - 2, HZ - h, 1, 2, '#3f8a4a'); }
      // el espejismo: un cartel de DLC flotando en el horizonte
      rectPx(x, 800, HZ - 18, 30, 10, '#ffcb3d'); rectPx(x, 802, HZ - 16, 26, 6, '#22212c'); rectPx(x, 806, HZ - 14, 18, 2, '#ffcb3d');
    },
  },
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 7.5, 0); turboEn(P, 13.4, 0); turboEn(P, 17.8, 0, 22);
    rampaEn(P, 3.3, 12); rampaEn(P, 11.3, 12);       // las dunas: saltas por encima
    const arena = ['#f2c88a', '#e8bc7c', '#d8a868'];
    manchaEn(P, 1.9, 16, 14, 8, S_BARRO, arena, 1); manchaEn(P, 4.9, -14, 14, 8, S_BARRO, arena, 2); manchaEn(P, 8.6, 16, 14, 8, S_BARRO, arena, 3);
    manchaEn(P, 12.4, -16, 14, 8, S_BARRO, arena, 4); manchaEn(P, 15.0, 14, 13, 8, S_BARRO, arena, 5); manchaEn(P, 18.9, -14, 14, 8, S_BARRO, arena, 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 2.4); regalosEn(P, 9.2); regalosEn(P, 15.8);
    monedasPor(P, [[1.0, 5, 0], [3.5, 3, 0, 16], [5.9, 4, 14], [7.0, 4, -14], [10.2, 5, 0], [11.5, 3, 0, 16], [13.9, 4, 14], [16.9, 5, -12], [19.1, 4, 0]]);
    adornosPor(P, l, ['cactus', 'cactus', 'roca', 'craneo', 'cactus', 'roca'], 0.4, 19.6, 0.6, 14, 30, 4);
    for (const [u, d] of [[2.9, -30], [6.4, 32], [9.8, -32], [14.4, 30], [18.4, -30]]) adorno(P, l, 'pregunta', u, d, { flota: 2, r: 0 });
    movilEn(P, l, 'rodadora', 4.3, 30, 4, 0, { r: 3 }); movilEn(P, l, 'rodadora', 8.1, 30, 3.6, 1); movilEn(P, l, 'rodadora', 14.6, 30, 4.4, 2.5); movilEn(P, l, 'rodadora', 17.3, 28, 3.8, 4);
    cartelesPor(P, l, [[['MAPA', '100 KM²'], 0.8, 28, '#22212c', '#ffcb3d'], [['NADA QUE', 'HACER: 99 KM'], 3.9, -28, '#b86a3a', '#ffffff'], [['MISIÓN', 'SECUNDARIA ?'], 6.9, 28, '#ffcb3d', '#22212c'],
      [['OASIS', '(DLC)'], 10.6, -28, '#22b8f0', '#ffffff'], [['GASOLINERA', 'CERRADA'], 13.1, 28, '#e63946', '#ffffff'], [['SOON™'], 16.3, -28, '#22212c', '#ffcb3d'], [['ESPEJISMO', 'PREMIUM'], 18.6, 28, '#22212c', '#5ef2d0'], [['ATAJO', '(SIN AGUA)'], 8.3, 30, '#b86a3a', '#ffffff']]);
    return l;
  },
});

;
// Fans of Karts (prototipo) · PISTA 2 · CEMENTERIO DE JUEGOS: donde descansan los juegos que Microblizz compró y cerró. De noche, con
// camino de tierra entre lápidas, verja de hierro, barro que frena y fantasmas mirando. Dificultad media: más larga y con horquillas.
// Trazado propio.
'use strict';

PISTAS.push({
  id: 'cementerio', invertida: true, mundo: 2, nombre: 'Cementerio de juegos', lema: 'Aquí descansan los juegos que Microblizz compró. Conduce con respeto. O no.', dificultad: 2, musica: 'boss6', color: '#3b2457', polvo: '#8a7a6a',
  puntos: [[440, 154], [560, 150], [790, 190], [890, 320], [850, 470], [700, 500], [600, 420], [480, 400], [420, 520], [520, 640], [700, 660], [860, 720], [880, 850], [740, 900],
    [520, 880], [330, 890], [170, 830], [140, 660], [230, 520], [150, 380], [160, 240], [300, 160]],
  ancho: 62, margen: 36, borde: 'muro',
  tramos: [
    { deU: 5.4, aU: 7.6, ancho: 52, suave: 0.03 },      // el paso estrecho entre los panteones
    { deU: 13.3, aU: 15.6, ancho: 74, suave: 0.03 },    // la avenida de los juegos cancelados
  ],
  lejos: ['#1f403a', '#1b3833'],
  tema: (() => {
    const [t1, t2, t3, piedra, borde, k1, k2, h1, h2, h3, mata, v1, v2, f1, f2, f3] = C32('#7c6c86', '#73637c', '#87778f', '#a898ac', '#5a4a66', '#e8e2d0', '#4a3f66', '#2f5f52', '#2a574a', '#356858', '#5a9a72', '#2a2438', '#6e6890', '#1f403a', '#1b3833', '#2a5248');
    const tierra = grano([t1, t1, t2, t3]), hierba = grano([h1, h1, h2, h3]);
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -2.5) return borde;                                                  // el borde del camino, más oscuro
        if (m + v.ancho / 2 < 1.6 && (i & 3) === 0) return piedra;                   // piedras claras por el centro
        return ruido(x >> 1, y >> 1) < 0.06 ? piedra : tierra(x, y);
      },
      bordillo: (x, y, m, i) => ((i & 1) ? k1 : k2),                                 // huesos y piedras
      lento: (x, y) => (ruido(x, y) < 0.035 ? mata : hierba(x >> 1, y >> 1)),
      muro: (x, y, m) => (((x + y) & 7) === 0 || m < 1.5 ? v2 : v1),                 // la verja de hierro
      vacio: () => f2,
      fuera: (x, y) => (ruido(x >> 2, y >> 2) < 0.1 ? f3 : ((x >> 5) + (y >> 5)) & 1 ? f1 : f2),
    };
  })(),
  cielo: {
    colores: ['#150d2c', '#231545', '#38235f', '#553a78'], niebla: '#4a5f72', filas: 13, viento: 2, semilla: 13,
    // noche: estrellas, la luna y nubes finas
    atras(x, az) {
      for (let i = 0; i < 150; i++) rectPx(x, az() * CIELO_W, az() * 34, 1, 1, az() > 0.75 ? '#ffffff' : '#a898d8');
      elipsePx(x, 250, 15, 11, 11, '#e8e2ff'); elipsePx(x, 247, 12, 3, 3, '#c9c0ee'); elipsePx(x, 254, 19, 2, 2, '#c9c0ee'); elipsePx(x, 244, 20, 1, 1, '#c9c0ee');
      elipsePx(x, 760, 22, 5, 5, '#8fe8d0');      // la «luna verde»: el fuego fatuo gigante
      for (let i = 0; i < 9; i++) { const cx = az() * CIELO_W, cy = 8 + az() * 26; rectPx(x, cx, cy, 30 + az() * 50, 1, '#4a3270'); rectPx(x, cx + 8, cy + 1, 20 + az() * 30, 1, '#4a3270'); }
    },
    // delante: colinas, árboles secos, cruces, un panteón y la verja
    delante(x, az) {
      const negro = '#120b24', casi = '#1c1338';
      for (let i = 0; i < 9; i++) montePx(x, i * 120 + az() * 60, HZ, 70 + az() * 50, 9 + az() * 9, casi);
      for (let i = 0; i < 20; i++) {
        const a = i * 51 + az() * 24, t = az();
        if (t < 0.38) {          // árbol seco
          const h = 16 + az() * 12; rectPx(x, a, HZ - h, 2, h, negro);
          for (let k = 0; k < 5; k++) { rectPx(x, a - 1 - k, HZ - h + 3 + k * 0.6 - k, 1, 2, negro); rectPx(x, a + 2 + k, HZ - h + 6 - k * 1.2, 1, 2, negro); }
          rectPx(x, a - 6, HZ - h - 2, 1, 3, negro); rectPx(x, a + 7, HZ - h - 1, 1, 4, negro);
        } else if (t < 0.62) { rectPx(x, a, HZ - 10, 2, 10, negro); rectPx(x, a - 3, HZ - 8, 8, 2, negro); }       // cruz
        else if (t < 0.86) { rectPx(x, a, HZ - 6, 6, 6, negro); rectPx(x, a + 1, HZ - 8, 4, 2, negro); }           // lápida
        else {                   // panteón con una luz dentro
          rectPx(x, a, HZ - 14, 18, 14, negro); montePx(x, a + 9, HZ - 14, 11, 6, negro); rectPx(x, a + 8, HZ - 23, 2, 4, negro); rectPx(x, a + 6, HZ - 21, 6, 1, negro);
          rectPx(x, a + 7, HZ - 8, 4, 8, '#5ef2d0'); rectPx(x, a + 8, HZ - 7, 2, 7, '#d8fff4');
        }
      }
      for (let i = 0; i < CIELO_W; i += 4) rectPx(x, i, HZ - 4, 1, 4, negro);
      rectPx(x, 0, HZ - 3, CIELO_W, 1, negro);
    },
  },
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 9.45, 10); turboEn(P, 14.3, -16); turboEn(P, 19.5, 0, 20);
    const barro = ['#4a3626', '#5a4430', '#3a2a1c'];
    manchaEn(P, 2.4, 12, 12, 7, S_BARRO, barro, 1); manchaEn(P, 4.5, -10, 11, 7, S_BARRO, barro, 2); manchaEn(P, 8.4, 10, 10, 7, S_BARRO, barro, 3);
    manchaEn(P, 11.4, -12, 12, 8, S_BARRO, barro, 4); manchaEn(P, 15.5, 16, 13, 8, S_BARRO, barro, 5); manchaEn(P, 17.5, -10, 11, 7, S_BARRO, barro, 6); manchaEn(P, 20.4, 10, 10, 7, S_BARRO, barro, 7);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.55); regalosEn(P, 9.9); regalosEn(P, 16.5);
    monedasEn(P, 0.9, 5, 0); monedasEn(P, 2.8, 4, -12); monedasEn(P, 4.1, 4, 12); monedasEn(P, 5.8, 5, 0); monedasEn(P, 7.5, 4, -10); monedasEn(P, 8.9, 4, -12);
    monedasEn(P, 10.6, 4, 12); monedasEn(P, 12.3, 4, -12); monedasEn(P, 13.6, 6, 14, 14, -4); monedasEn(P, 15.2, 4, -10); monedasEn(P, 17.9, 4, 12); monedasEn(P, 19.1, 4, -10); monedasEn(P, 20.8, 4, 0);
    for (const [id, u, d, o] of [['lapida', 0.3, 14], ['lapida', 0.6, 20], ['cruz', 0.3, -16], ['arbol', 1.2, -22], ['farol', 1.5, 12], ['lapida', 2.1, -16], ['fantasma', 2.6, 20, { flota: 4, r: 0 }], ['arbol', 3.2, 22],
      ['lapida', 3.6, -14], ['cruz', 4.2, 16], ['farol', 4.8, -12], ['lapida', 5.6, 10], ['lapida', 6.0, -10], ['cruz', 6.5, 10], ['lapida', 7.0, -10], ['arbol', 7.8, 20], ['fantasma', 8.3, -18, { flota: 4, r: 0 }],
      ['lapida', 8.8, 16], ['farol', 9.4, -12], ['cruz', 10.2, 14], ['lapida', 10.7, -16], ['arbol', 11.5, 22], ['lapida', 12.1, 14], ['farol', 12.8, 12], ['lapida', 13.5, -18], ['cruz', 13.9, -18], ['lapida', 14.3, 18],
      ['lapida', 14.7, -18], ['fantasma', 15.1, 22, { flota: 4, r: 0 }], ['arbol', 15.9, -22], ['lapida', 16.4, 16], ['farol', 16.9, 12], ['cruz', 17.6, 16], ['arbol', 18.3, -20], ['lapida', 18.8, 14], ['lapida', 19.6, -14],
      ['farol', 20.2, 12], ['cruz', 20.7, -14], ['lapida', 21.3, 16], ['arbol', 21.6, -22]]) adorno(P, l, id, u, d, o);
    cartelEn(P, l, ['AQUÍ YACE', 'TU JUEGO'], 0.75, -24, '#2a2438', '#e8e2d0');
    cartelEn(P, l, ['RIP'], 3.0, -22, '#2a2438', '#5ef2d0');
    cartelEn(P, l, ['SECUELA', 'CANCELADA'], 7.3, 18, '#e63946', '#ffffff');
    cartelEn(P, l, ['SERVIDORES', 'APAGADOS'], 11.0, 24, '#2a2438', '#ff8a1f');
    cartelEn(P, l, ['SOON™'], 13.2, 24, '#22212c', '#ffcb3d');
    cartelEn(P, l, ['NO PISAR', 'LOS JUEGOS'], 17.2, -24, '#2a2438', '#e8e2d0');
    cartelEn(P, l, ['RIP'], 19.9, 22, '#2a2438', '#5ef2d0');
    return l;
  },
});

;
// Fans of Karts · MUNDO 2 · MINAS DEL GRIND: aquí se farmea el oro con el que Microblizz paga sus yates. Túneles estrechos de roca,
// carriles, vigas de madera, gemas en las paredes, vagonetas que cruzan sin mirar y un pozo que hay que saltar. Dificultad media.
'use strict';

PISTAS.push({
  id: 'minas', mundo: 2, nombre: 'Minas del Grind', lema: 'Nivel 1 de 500. Cada vuelta da 0,01 % de experiencia.', dificultad: 2, musica: 'boss7', color: '#6a4a3a', polvo: '#8a7060',
  puntos: [[480, 130], [700, 120], [880, 180], [905, 330], [770, 390], [610, 340], [465, 370], [440, 490], [610, 530], [840, 535], [910, 640], [860, 775], [700, 810], [560, 730], [420, 770],
    [380, 895], [220, 905], [115, 785], [155, 625], [255, 520], [175, 400], [150, 250], [280, 150]],
  ancho: 60, margen: 24, borde: 'muro',
  tramos: [{ deU: 12.5, aU: 14.5, ancho: 52, suave: 0.03 }],
  lejos: ['#2a1e1a', '#261a16'],
  atajos: [[8.91, 12.69, 22]],
  tema: (() => {
    const [t1, t2, t3, riel, traviesa, borde, k1, k2, g1, g2, r1, r2, r3, oro, f1, f2] = C32('#6a5a50', '#62534a', '#73635a', '#a8b0c0', '#6e4628', '#4a3a34', '#ffcb3d', '#2b2d3a', '#4a3e38', '#42363a', '#3a2e2a', '#2e2420', '#54443e', '#ffcb3d', '#2a1e1a', '#241a16');
    const grava = grano([g1, g1, g2]);
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -2.5) return borde;
        const c = m + v.ancho / 2;
        if (c > 7 && c < 9) return riel;                                                    // los carriles de las vagonetas, a un lado
        if (c > 5 && c < 11 && (i & 1) === 0) return traviesa;
        return ruido(x >> 1, y >> 1) < 0.08 ? t3 : ruido(x, y) < 0.5 ? t1 : t2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y) => grava(x, y),
      muro: (x, y, m) => (ruido(x >> 1, y >> 1) < 0.03 ? oro : m < 1.6 ? r3 : ruido(x >> 2, y >> 2) < 0.5 ? r1 : r2),     // roca con vetas de oro
      vacio: () => f1,
      fuera: (x, y) => (ruido(x >> 3, y >> 3) < 0.5 ? f1 : f2),
      atajo: (x, y) => ((y + x) % 9 === 0 ? traviesa : grava(x, y)),        // el túnel viejo, sin asfaltar
    };
  })(),
  cielo: {
    colores: ['#120c0a', '#1c1410', '#2a1e18', '#3a2a20'], niebla: '#3a2a22', filas: 14, viento: 0, semilla: 81,
    atras(x, az) {     // el techo de la cueva: estalactitas y lámparas colgando
      for (let i = 0; i < 70; i++) { const a = az() * CIELO_W, h = 3 + az() * 12; rectPx(x, a, 0, 3, h, '#2a1e18'); rectPx(x, a + 1, h, 1, 2, '#2a1e18'); }
      for (let i = 0; i < 12; i++) { const a = i * 85 + az() * 30, h = 8 + az() * 10; rectPx(x, a, 0, 1, h, '#5a4a40'); rectPx(x, a - 1, h, 3, 2, '#ffcb3d'); rectPx(x, a - 3, h + 2, 7, 1, '#7a5a20'); }
    },
    delante(x, az) {   // la pared del fondo: vigas, carriles que se pierden y vetas de gemas
      rectPx(x, 0, 24, CIELO_W, HZ - 24, '#2e221c');
      for (let i = 0; i < 60; i++) rectPx(x, az() * CIELO_W, 26 + az() * 22, 2, 1, ['#22e3ff', '#c35cff', '#ffcb3d'][i % 3]);
      for (let i = 0; i < 12; i++) { const a = i * 86 + 10; rectPx(x, a, 22, 4, HZ - 22, '#6e4628'); rectPx(x, a + 30, 22, 4, HZ - 22, '#6e4628'); rectPx(x, a - 2, 20, 38, 4, '#8b5530'); rectPx(x, a + 6, 28, 22, HZ - 28, '#140e0c'); }
      rectPx(x, 0, HZ - 3, CIELO_W, 1, '#a8b0c0');
    },
  },
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 8.4, -8); turboEn(P, 17.2, 0, 20);
    rampaEn(P, 4.75, 10); huecoEn(P, 4.98, 26);      // el pozo de la mina: o saltas, o bajas a por más oro
    const charco = ['#3a3a48', '#2a2a38', '#5a5a70'];
    manchaEn(P, 2.5, 10, 8, 6, S_CHARCO, charco, 1); manchaEn(P, 10.6, -8, 8, 6, S_CHARCO, charco, 2); manchaEn(P, 15.4, 8, 8, 6, S_CHARCO, charco, 3); manchaEn(P, 20.3, -8, 8, 6, S_CHARCO, charco, 4);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.9); regalosEn(P, 9.6); regalosEn(P, 16.4);
    monedasPor(P, [[1.0, 5, 0], [3.3, 4, 0], [5.1, 3, 0, 15], [6.9, 4, 10], [8.9, 4, -10], [11.4, 5, 0], [13.6, 4, 0], [15.0, 4, 10], [18.6, 5, -8], [21.4, 4, 0]]);
    adornosPor(P, l, ['viga', 'gema', 'dinamita', 'viga', 'gema'], 0.4, 22.6, 0.55, 8, 16, 5);
    for (const [u, lado, per, f] of [[2.0, -6, 3, 0], [2.3, 8, 3, 0.5], [7.0, 0, 3.4, 0.3], [15.9, -8, 3.2, 0.1], [16.3, 8, 3.2, 0.6], [20.9, 0, 3.6, 0.4]]) caidaEn(P, l, 'pedrusco', u, lado, per, f, { radio: 9 });   // derrumbes
    movilEn(P, l, 'vagoneta', 3.2, 20, 3.4, 0, { r: 4.2 }); movilEn(P, l, 'vagoneta', 7.8, 18, 3.8, 2); movilEn(P, l, 'vagoneta', 12.2, 16, 3.2, 1, { r: 4.2 }); movilEn(P, l, 'vagoneta', 19.6, 18, 3.6, 3);
    cartelesPor(P, l, [[['NIVEL 1', 'DE 500'], 0.8, 18, '#22212c', '#ffcb3d'], [['¡SALTA!'], 4.4, -16, '#e63946', '#ffffff'], [['XP X 0,01'], 7.4, 16, '#22212c', '#5ef27a'],
      [['MINA DEL', 'PASE DE BATALLA'], 10.9, -16, '#7c3aed', '#ffffff'], [['FARMEO', 'OBLIGATORIO'], 14.0, 16, '#22212c', '#ffcb3d'], [['SOON™'], 18.0, -16, '#22212c', '#ffcb3d'], [['ORO PARA', 'EL CEO'], 21.0, 16, '#e63946', '#ffffff'], [['¡DERRUMBES!'], 1.6, 16, '#ffcb3d', '#22212c'], [['TÚNEL', 'VIEJO'], 8.7, -16, '#22212c', '#ffcb3d']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 2 · ESTADIO DE ESPORTS: la gran final de un torneo patrocinado por diecisiete bebidas energéticas. Pista de
// colores con gradas llenas, pantallas gigantes, focos, cámaras de televisión que cruzan y una chicane con nombre de patrocinador.
'use strict';

PISTAS.push({
  id: 'estadio', invertida: true, mundo: 2, nombre: 'Estadio de eSports', lema: 'La gran final. Premio: un millón de puntos de experiencia (no canjeables).', dificultad: 2, musica: 'boss10', color: '#22b8f0',
  puntos: [[512, 175], [760, 175], [885, 260], [905, 420], [860, 560], [885, 720], [800, 855], [620, 885], [500, 800], [380, 880], [220, 865], [130, 720], [140, 560], [230, 470], [160, 370], [160, 260], [300, 175]],
  ancho: 70, margen: 34, borde: 'muro',
  tramos: [{ deU: 7.4, aU: 9.6, ancho: 60, suave: 0.03 }, { deU: 12.4, aU: 14.4, ancho: 62, suave: 0.03 }],
  lejos: ['#1c2a4a', '#1a2644'],
  voladores: [{ id: 'dirigible', s: 500, y: 12, vel: 6, tam: 0.34 }],
  tema: (() => {
    const [p1, p2, raya, borde, k1, k2, h1, h2, h3, logo, v1, v2, v3, f1, f2] = C32('#3a4a8a', '#364684', '#ffffff', '#22e3ff', '#ff3df0', '#22e3ff', '#3fae4a', '#38a242', '#48b852', '#ffffff', '#1c1f2a', '#ffcb3d', '#22e3ff', '#1c2a4a', '#22325a');
    const cesped = (x, y) => ((y >> 4) & 1 ? h1 : h2);                                          // césped cortado a rayas
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -3) return borde;
        if (m + v.ancho / 2 < 1.3) return raya;
        return ruido(x >> 1, y >> 1) < 0.5 ? p1 : p2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y) => (ruido(x >> 3, y >> 3) < 0.03 ? logo : cesped(x, y)),
      muro: (x, y, m, i) => (m < 1.2 || m > 5.6 ? v1 : (i >> 2) & 1 ? v2 : v3),               // vallas publicitarias de colores
      vacio: () => f1,
      fuera: (x, y) => ((((x >> 3) + (y >> 3)) & 1) && ruido(x >> 3, y >> 3) < 0.6 ? f2 : f1),  // las gradas, llenas de gente
    };
  })(),
  cielo: {
    colores: ['#0a0e20', '#141c3a', '#202c54', '#34407a'], niebla: '#2a3666', filas: 11, viento: 0, semilla: 91,
    atras(x, az) {     // noche con focos y el marcador gigante
      for (let i = 0; i < 80; i++) rectPx(x, az() * CIELO_W, az() * 30, 1, 1, '#4a5a9a');
      for (let i = 0; i < 8; i++) { const a = i * 128 + 40; for (let k = 0; k < 14; k++) rectPx(x, a - k, 6 + k * 2, 3 + k * 0.4, 2, k < 3 ? '#fff9d0' : '#3a4a80'); }
      rectPx(x, 380, 4, 120, 18, '#1c1f2a'); rectPx(x, 382, 6, 116, 14, '#22e3ff'); rectPx(x, 386, 9, 30, 8, '#1c1f2a'); rectPx(x, 464, 9, 30, 8, '#1c1f2a'); rectPx(x, 428, 11, 24, 4, '#ff3df0');
    },
    delante(x, az) {   // las gradas: filas de gente de colores, con carteles y pantallas
      for (let f = 0; f < 6; f++) { const y = 26 + f * 4; rectPx(x, 0, y, CIELO_W, 4, f & 1 ? '#2a3666' : '#24305a'); for (let i = 0; i < 300; i++) if (az() < 0.85) rectPx(x, i * 3.4 + (f & 1) * 1.7, y, 2, 2, ['#ff5c8a', '#ffcb3d', '#22e3ff', '#f4f4f8', '#5ef27a', '#c35cff'][(az() * 6) | 0]); }
      for (let i = 0; i < 9; i++) { const a = i * 114 + 30; rectPx(x, a, 20, 26, 12, '#1c1f2a'); rectPx(x, a + 2, 22, 22, 8, ['#ff3df0', '#22e3ff', '#ffcb3d'][i % 3]); }
      rectPx(x, 0, HZ - 3, CIELO_W, 3, '#1c1f2a');
    },
  },
  pinta(P) {
    turboEn(P, 0.55, 0); turboEn(P, 4.3, 0); turboEn(P, 10.6, 0); turboEn(P, 15.3, 0, 20);
    rampaEn(P, 1.6, 10); rampaEn(P, 6.2, 10);       // el escenario de la ceremonia: se salta por encima
    const bebida = ['#5ef27a', '#c0ff60', '#2f9a4a'];
    manchaEn(P, 2.6, 12, 9, 6, S_CHARCO, bebida, 1); manchaEn(P, 6.1, -12, 9, 6, S_CHARCO, bebida, 2); manchaEn(P, 11.6, 10, 9, 6, S_CHARCO, bebida, 3); manchaEn(P, 14.8, -10, 9, 6, S_CHARCO, bebida, 4);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.9); regalosEn(P, 7.1); regalosEn(P, 12.1);
    monedasPor(P, [[0.9, 5, 0], [3.0, 4, 12], [5.2, 4, -12], [8.4, 4, 0], [9.9, 4, 10], [11.2, 4, -10], [13.4, 4, 0], [15.8, 5, 0]]);
    adornosPor(P, l, ['foco', 'altavoz', 'camaratv', 'copa', 'altavoz'], 0.4, 16.6, 0.6, 12, 22, 6);
    for (const [u, lado, per, f] of [[2.4, -12, 3.2, 0], [5.0, 12, 3.2, 0.5], [11.0, 0, 3.6, 0.2], [14.4, -10, 3.4, 0.7]]) caidaEn(P, l, 'balon', u, lado, per, f, { radio: 9, alto: 64 });   // los balones del descanso
    movilEn(P, l, 'camaratv', 3.8, 22, 4.8, 0); movilEn(P, l, 'camaratv', 9.0, 20, 4.2, 2); movilEn(P, l, 'camaratv', 13.9, 20, 5, 4);
    cartelesPor(P, l, [[['GRAN FINAL'], 0.8, 24, '#22212c', '#22e3ff'], [['PATROCINA:', 'MICROBLIZZ'], 2.8, -22, '#e63946', '#ffffff'], [['CHICANE', 'ENERGY+'], 8.0, 22, '#5ef27a', '#22212c'],
      [['PREMIO: XP', 'NO CANJEABLE'], 10.0, -22, '#22212c', '#ffcb3d'], [['PING: 999'], 12.8, 22, '#e63946', '#ffffff'], [['SOON™'], 15.0, -22, '#22212c', '#ffcb3d']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 3 · PICOS CONGELADOS: los servidores de Microblizz se enfriaron tanto que se congeló el juego entero. Carretera
// nevada entre muros de nieve, placas de hielo donde el kart patina, un lago helado y pingüinos que cruzan sin prisa. Difícil.
'use strict';

PISTAS.push({
  id: 'nieve', mundo: 3, nombre: 'Picos Congelados', lema: 'El juego está congelado hasta nuevo aviso. Literalmente.', dificultad: 3, musica: 'boss9', color: '#8fd0f5', polvo: '#ffffff',
  puntos: [[520, 890], [340, 895], [180, 825], [125, 660], [220, 545], [155, 400], [195, 240], [340, 135], [520, 150], [590, 270], [540, 400], [430, 470], [480, 610], [650, 640],
    [740, 570], [750, 410], [790, 250], [890, 240], [935, 420], [900, 620], [870, 790], [720, 885]],
  ancho: 66, margen: 36, borde: 'muro',
  tramos: [{ deU: 10.2, aU: 13.4, ancho: 78, tipo: 'hielo', suave: 0.03 }],       // el lago helado: más ancho, y todo hielo
  lejos: ['#e8f4ff', '#dceeff'],
  atajos: [[14.12, 17.89, 24]],
  tema: (() => {
    const [n1, n2, n3, rodada, borde, k1, k2, l1, l2, h1, h2, h3, m1, m2, f1, f2] = C32('#e8f0fa', '#dce8f6', '#f4f8ff', '#c4d4e8', '#8fa8c8', '#e63946', '#ffffff', '#f4f8ff', '#e4eef8', '#a8dcf4', '#c4ecff', '#88c8ec', '#ffffff', '#d0e4f6', '#e8f4ff', '#dceeff');
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -2.5) return borde;
        if (v.tipo === 'hielo') return ((x * 3 + y) & 31) < 2 ? h3 : ruido(x >> 3, y >> 3) < 0.5 ? h1 : h2;       // el lago: hielo azul con grietas
        const c = Math.abs(m + v.ancho / 2 - v.ancho * 0.25);
        if (c < 2.2 || Math.abs(m + v.ancho * 0.25) < 2.2) return rodada;                                         // las rodadas en la nieve
        return ruido(x >> 1, y >> 1) < 0.1 ? n3 : ruido(x, y) < 0.5 ? n1 : n2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),                                       // estacas rojas y blancas
      lento: (x, y) => (ruido(x, y) < 0.5 ? l1 : l2),                                          // nieve honda
      muro: (x, y, m) => (m < 1.5 ? m2 : ruido(x >> 1, y >> 1) < 0.3 ? m2 : m1),             // el muro de nieve
      vacio: () => f1,
      fuera: (x, y) => (ruido(x >> 3, y >> 3) < 0.06 ? u32('#2f7a5a') : ((x >> 5) + (y >> 5)) & 1 ? f1 : f2),
      atajo: (x, y) => (((x * 2 + y) & 15) < 2 ? rodada : ruido(x, y) < 0.5 ? l1 : l2),      // nieve honda con huellas
    };
  })(),
  cielo: {
    colores: ['#6a8ac0', '#8aa8d4', '#b4cce8', '#e8f2fc'], niebla: '#e4eefa', filas: 13, viento: 2, semilla: 17,
    atras(x, az) {
      for (let i = 0; i < 160; i++) rectPx(x, az() * CIELO_W, az() * HZ, 1, 1, '#ffffff');          // copos
      for (let i = 0; i < 6; i++) nubePx(x, az() * CIELO_W, 6 + az() * 14, 14 + az() * 16, '#f4f8ff', '#c4d4e8');
    },
    delante(x, az) {   // montañas nevadas, pinos y un servidor congelado en la cima
      for (let i = 0; i < 8; i++) { const a = i * 128 + az() * 50, w = 50 + az() * 30, h = 22 + az() * 12; montePx(x, a, HZ, w, h, '#7a90b8'); montePx(x, a, HZ - h * 0.55, w * 0.45, h * 0.45, '#ffffff'); }
      rectPx(x, 300, 8, 10, 12, '#3a4258'); for (let j = 0; j < 4; j++) rectPx(x, 302, 10 + j * 3, 6, 1, '#22e3ff'); rectPx(x, 298, 6, 14, 3, '#ffffff');
      for (let i = 0; i < 36; i++) pinoPx(x, az() * CIELO_W, HZ, 6 + az() * 8, '#2f7a5a', '#ffffff');
    },
  },
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 7.4, 0); turboEn(P, 15.6, 0); turboEn(P, 19.3, 0, 20);
    rampaEn(P, 6.6, 10); rampaEn(P, 18.8, 10);       // rampas de nieve
    const hielo = ['#a8dcf4', '#c4ecff', '#ffffff'];
    hieloEn(P, 2.4, 12, 13, 8, hielo, 1); hieloEn(P, 5.2, -12, 13, 8, hielo, 2); hieloEn(P, 8.6, 10, 12, 8, hielo, 3);
    hieloEn(P, 14.6, -12, 13, 8, hielo, 4); hieloEn(P, 17.3, 12, 12, 8, hielo, 5); hieloEn(P, 20.6, -10, 12, 8, hielo, 6);
    // el lago helado entero resbala
    for (let u = 10.3; u < 13.4; u += 0.12) sello(P, x => { const p = enVia(P, P.f(u)); enPunto(x, p, x => { x.fillStyle = '#fff'; x.fillRect(-7, -p.ancho / 2 + 2, 14, p.ancho - 4); }); }, { tipo: S_HIELO, solo: t => t === S_PISTA, en: enVia(P, P.f(u)), r: 60 });
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.8); regalosEn(P, 9.4); regalosEn(P, 16.2);
    monedasPor(P, [[1.0, 5, 0], [3.3, 4, -12], [6.2, 4, 12], [8.0, 4, 0], [11.0, 5, 0], [12.6, 4, 14], [14.0, 4, 0], [17.9, 5, 0], [20.0, 4, 10]]);
    adornosPor(P, l, ['pino', 'pino', 'muneco', 'bloquehielo', 'pino'], 0.4, 21.6, 0.5, 12, 26, 7);
    for (const [u, lado, per, f] of [[3.0, -12, 3, 0], [3.3, 10, 3, 0.5], [8.0, 0, 3.4, 0.2], [15.1, -10, 3.2, 0.7], [20.0, 10, 3.2, 0.3]]) caidaEn(P, l, 'carambano', u, lado, per, f, { radio: 8, alto: 76 });   // témpanos
    movilEn(P, l, 'pinguino', 4.1, 26, 6, 0); movilEn(P, l, 'pinguino', 11.8, 30, 7, 1.5); movilEn(P, l, 'pinguino', 12.6, 30, 6.4, 3); movilEn(P, l, 'pinguino', 18.4, 24, 5.6, 4);
    cartelesPor(P, l, [[['JUEGO', 'CONGELADO'], 0.8, 24, '#2f4fae', '#ffffff'], [['SERVIDORES', 'A -40 °C'], 3.6, -24, '#22212c', '#22e3ff'], [['HIELO', 'INCLUIDO'], 6.6, 24, '#22e3ff', '#22212c'],
      [['LAGO EN', 'MANTENIMIENTO'], 10.0, -28, '#e63946', '#ffffff'], [['PATINA', 'BAJO TU RIESGO'], 13.8, 26, '#22212c', '#ffcb3d'], [['SOON™'], 17.0, -24, '#22212c', '#ffcb3d'], [['DESHIELO:', 'Q4 2031'], 20.3, 24, '#2f4fae', '#ffffff'], [['¡TÉMPANOS!'], 2.6, -24, '#22e3ff', '#22212c']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 3 · FOSA DEL LAG: en el fondo del mar, por donde pasan los cables de internet que muerde todo bicho viviente.
// Arena entre paredes de coral, algas, medusas que cruzan flotando, corrientes que te arrastran y el barco hundido de Microblizz. Difícil.
'use strict';

PISTAS.push({
  id: 'fosa', invertida: true, mundo: 3, nombre: 'Fosa del Lag', lema: 'Aquí abajo pasan los cables de internet. Por eso tu ping es de 900.', dificultad: 3, musica: 'nomuertos', color: '#1a4a8a', polvo: '#a8c8e0',
  puntos: [[500, 880], [300, 890], [160, 800], [130, 640], [250, 580], [380, 610], [480, 520], [430, 380], [270, 400], [140, 320], [180, 170], [360, 130], [520, 200], [640, 140],
    [820, 150], [900, 280], [820, 400], [700, 420], [640, 540], [760, 640], [900, 640], [920, 800], [780, 890]],
  ancho: 66, margen: 34, borde: 'muro',
  tramos: [{ deU: 6.2, aU: 7.8, ancho: 56, suave: 0.03 }],
  lejos: ['#0e2a50', '#0c264a'],
  atajos: [[7.23, 11.04, 24]],
  tema: (() => {
    const [a1, a2, a3, cable, cableL, borde, k1, k2, s1, s2, c1, c2, c3, f1, f2, f3] = C32('#c8b890', '#bcac84', '#d8c8a0', '#2b2d3a', '#ffcb3d', '#7a6a50', '#ff6fae', '#ffcb3d', '#3a8a6a', '#347e60', '#ff6fae', '#ff9a3c', '#c35cff', '#0e2a50', '#123260', '#0a2244');
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -2.5) return borde;
        const c = Math.abs(m + v.ancho / 2 - 9);
        if (c < 1.6) return (i & 3) === 0 ? cableL : cable;                                // el cable de internet, con su lucecita
        if (Math.sin(x / 9 + Math.sin(y / 13) * 2) > 0.9) return a3;                         // ondas en la arena
        return ruido(x >> 1, y >> 1) < 0.5 ? a1 : a2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y) => (ruido(x >> 1, y >> 1) < 0.5 ? s1 : s2),                                // praderas de algas
      muro: (x, y) => [c1, c2, c3][(ruido(x >> 2, y >> 2) * 3) | 0],                          // la pared de coral
      vacio: () => f1,
      fuera: (x, y) => (ruido(x >> 3, y >> 3) < 0.2 ? f3 : ((x >> 5) + (y >> 5)) & 1 ? f1 : f2),
      atajo: (x, y) => ((y & 7) === 0 ? u32('#3a2a2a') : ((x >> 3) & 1 ? u32('#6a4a3a') : u32('#5a3e30'))),     // la cubierta del barco hundido
    };
  })(),
  cielo: {
    colores: ['#041838', '#0a2a5a', '#14447a', '#2a6a9a'], niebla: '#1e5a88', filas: 16, viento: 1, semilla: 41,
    atras(x, az) {     // la luz que entra desde la superficie y burbujas
      for (let i = 0; i < 10; i++) { const a = az() * CIELO_W; for (let k = 0; k < 30; k++) rectPx(x, a + k * 0.6, k, 4 + k * 0.1, 1, '#2a5a8a'); }
      for (let i = 0; i < 60; i++) { const a = az() * CIELO_W, b = az() * HZ; rectPx(x, a, b, 1, 1, '#a8d8f4'); }
      rectPx(x, 0, 0, CIELO_W, 2, '#3a7ab0');
    },
    delante(x, az) {   // el barco hundido de Microblizz, rocas y algas
      for (let i = 0; i < 10; i++) montePx(x, i * 110 + az() * 40, HZ, 50 + az() * 30, 10 + az() * 8, '#0a2244');
      rectPx(x, 520, HZ - 16, 90, 12, '#3a2a2a'); montePx(x, 520, HZ - 4, 10, 12, '#3a2a2a'); rectPx(x, 545, HZ - 34, 4, 20, '#4a3a3a'); rectPx(x, 580, HZ - 28, 3, 14, '#4a3a3a');
      rectPx(x, 534, HZ - 13, 60, 3, '#e63946'); for (let k = 0; k < 6; k++) rectPx(x, 530 + k * 12, HZ - 9, 4, 3, '#0a2244');
      for (let i = 0; i < 40; i++) { const a = az() * CIELO_W, h = 6 + az() * 12; for (let j = 0; j < h; j++) rectPx(x, a + Math.round(Math.sin(j * 0.6) * 1.2), HZ - j, 2, 1, '#2a7a5a'); }
    },
  },
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 9.6, 0); turboEn(P, 16.3, 0, 20);
    const ag = ['#2a6aa0', '#5aa0d0', '#1a4a80'];
    corrienteEn(P, 3.4, 0, 46, 62, 30, 0, ag); corrienteEn(P, 8.9, 0, 44, 58, -30, 0, ag); corrienteEn(P, 12.6, 0, 50, 62, 28, 0, ag); corrienteEn(P, 17.6, 0, 44, 60, -30, 0, ag); corrienteEn(P, 21.0, 0, 46, 62, 28, 0, ag);
    const pulpo = ['#2b2d3a', '#4a3a5a', '#1c1028'];      // tinta de calamar: resbala
    manchaEn(P, 5.4, 10, 9, 6, S_CHARCO, pulpo, 1); manchaEn(P, 14.5, -10, 9, 6, S_CHARCO, pulpo, 2); manchaEn(P, 19.4, 10, 9, 6, S_CHARCO, pulpo, 3);
  },
  cosas(P) {
    const l = [], aire = { r: 3.4 };
    regalosEn(P, 2.1); regalosEn(P, 10.4); regalosEn(P, 18.6);
    monedasPor(P, [[1.0, 5, 0], [4.4, 4, 10], [6.6, 4, 0], [7.9, 4, -10], [11.4, 5, 0], [13.8, 4, 10], [15.3, 4, -10], [19.9, 4, 0], [22.0, 4, 0]]);
    adornosPor(P, l, ['alga', 'coral', 'alga', 'ancla', 'cofre', 'burbujas', 'coral'], 0.4, 22.6, 0.5, 10, 22, 8, aire);
    movilEn(P, l, 'tiburon', 2.8, 24, 3.6, 0, { muerde: true, r: 4 }); movilEn(P, l, 'tiburon', 13.2, 24, 3.2, 1.4, { muerde: true, r: 4 }); movilEn(P, l, 'tiburon', 19.0, 22, 3.8, 2.6, { muerde: true, r: 4 });
    movilEn(P, l, 'medusa', 4.0, 24, 5.6, 0, { flota: 5, r: 3 }); movilEn(P, l, 'medusa', 9.6, 22, 6.4, 1.6, { flota: 6, r: 3 }); movilEn(P, l, 'medusa', 14.0, 24, 5.2, 3.1, { flota: 5, r: 3 }); movilEn(P, l, 'medusa', 20.2, 22, 6, 4.4, { flota: 6, r: 3 });
    cartelesPor(P, l, [[['PING: 900'], 0.8, 22, '#e63946', '#ffffff'], [['CABLE DE', 'INTERNET'], 3.9, -22, '#22212c', '#ffcb3d'], [['NO MORDER', 'EL CABLE'], 7.3, 22, '#ffcb3d', '#22212c'],
      [['CORRIENTE', 'DE PAGO'], 11.9, -22, '#2f4fae', '#ffffff'], [['MICROBLIZZ', 'TITANIC II'], 15.0, 22, '#e63946', '#ffffff'], [['SOON™'], 18.0, -22, '#22212c', '#ffcb3d'], [['LAG', 'INCLUIDO'], 21.5, 22, '#22212c', '#5ef2d0'], [['¡TIBURONES!'], 2.4, -22, '#e63946', '#ffffff']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 3 · VOLCÁN DEL CRUNCH: la semana 47 de horas extra. Un camino de roca negra sobre ríos de lava (quien se sale,
// se cae dentro), ordenadores ardiendo, fumarolas, piedras que se mueven y pocas barandillas: las pusieron en el presupuesto del año que viene.
'use strict';

PISTAS.push({
  id: 'volcan', mundo: 3, nombre: 'Volcán del Crunch', lema: 'Semana 47 de horas extra. El volcán es lo único que echa humo menos que el equipo.', dificultad: 3, musica: 'boss3', color: '#e8501a', polvo: '#6a5a5a',
  puntos: [[480, 900], [290, 880], [150, 780], [160, 620], [290, 560], [300, 420], [170, 350], [160, 200], [300, 120], [470, 170], [520, 320], [640, 380], [740, 300], [790, 180],
    [880, 150], [935, 260], [930, 420], [820, 520], [860, 680], [900, 820], [720, 900]],
  ancho: 66, margen: 22, borde: 'vacio',
  tramos: [
    { deU: 2.4, aU: 4.6, borde: 'muro', suave: 0.004 },       // las curvas de la izquierda, con barandilla
    { deU: 9.6, aU: 12.4, borde: 'muro', suave: 0.004 },
    { deU: 16.8, aU: 18.2, borde: 'muro', suave: 0.004 },
  ],
  lejos: ['#c0300a', '#b02a08'],
  atajos: [[5.34, 9.06, 20, 'puente']],
  tema: (() => {
    const [r1, r2, r3, grieta, borde, k1, k2, c1, c2, mu1, mu2, l1, l2, l3, l4] = C32('#3a3038', '#342a32', '#443a42', '#ff7a1a', '#7a6a72', '#ffcb3d', '#2b2d3a', '#5a4a52', '#524248', '#6a5a62', '#8a7a82', '#ff5a0a', '#ff8a1a', '#ffd23a', '#c0300a');
    const lava = (x, y) => { const n = ruidoSuave(x, y, 22) * 0.7 + ruidoSuave(x + 99, y + 7, 9) * 0.3; return n > 0.68 ? l3 : n > 0.55 ? l2 : n > 0.3 ? l1 : l4; };
    return {
      pista: (x, y, m) => {
        if (m > -2.5) return borde;
        if (ruido(x >> 2, y >> 2) < 0.05 && ruido(x, y) < 0.6) return grieta;            // grietas con lava debajo
        return ruido(x >> 1, y >> 1) < 0.1 ? r3 : ruido(x, y) < 0.5 ? r1 : r2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y) => (ruido(x, y) < 0.5 ? c1 : c2),                                       // ceniza
      muro: (x, y, m) => (m < 2 || m > 5 ? mu1 : mu2),
      vacio: lava, fuera: lava,
      puente: (x, y, d, a) => ((a | 0) % 5 === 0 ? u32('#2b2d3a') : u32('#7d889e')),     // una pasarela de rejilla metálica
    };
  })(),
  cielo: {
    colores: ['#1a0a10', '#3a1018', '#7a2a1a', '#d0601a'], niebla: '#8a3a1a', filas: 12, viento: 3, semilla: 47,
    atras(x, az) {     // humo y ceniza que cae
      for (let i = 0; i < 12; i++) nubePx(x, az() * CIELO_W, 6 + az() * 22, 16 + az() * 22, '#3a2a30', '#2a1a20');
      for (let i = 0; i < 90; i++) rectPx(x, az() * CIELO_W, az() * HZ, 1, 1, az() < 0.3 ? '#ffcb3d' : '#6a5a5a');
    },
    delante(x, az) {   // el volcán en erupción y la oficina de Microblizz en llamas
      montePx(x, 300, HZ, 120, 40, '#2a1a20'); rectPx(x, 290, HZ - 41, 20, 3, '#ff7a1a'); for (let k = 0; k < 14; k++) rectPx(x, 296 + Math.sin(k) * 6, HZ - 41 - k * 1.5, 3, 2, k < 6 ? '#ffd23a' : '#ff5a0a');
      for (let k = 0; k < 6; k++) rectPx(x, 300 - k * 4 - az() * 3, HZ - 38 + k * 6, 3, 6, '#ff5a0a');
      for (let i = 0; i < 9; i++) montePx(x, 520 + i * 60 + az() * 30, HZ, 40 + az() * 20, 10 + az() * 10, '#3a2028');
      rectPx(x, 760, HZ - 22, 40, 22, '#4a3a42'); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) rectPx(x, 764 + k * 9, HZ - 19 + j * 6, 5, 3, az() < 0.6 ? '#ff7a1a' : '#ffd23a');
      for (let k = 0; k < 8; k++) rectPx(x, 768 + k * 4, HZ - 26 - (k & 1) * 4, 3, 5, '#ff5a0a');
    },
  },
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 6.6, 0); turboEn(P, 13.6, 0); turboEn(P, 19.4, 0, 20);
    rampaEn(P, 15.25, 12); huecoEn(P, 15.5, 34);      // el salto sobre el río de lava
    const ceniza = ['#5a4a52', '#6a5a62', '#4a3a42'];
    manchaEn(P, 1.6, 12, 11, 7, S_BARRO, ceniza, 1); manchaEn(P, 5.4, -10, 11, 7, S_BARRO, ceniza, 2); manchaEn(P, 9.0, 12, 11, 7, S_BARRO, ceniza, 3); manchaEn(P, 17.4, -10, 11, 7, S_BARRO, ceniza, 4);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 2.0); regalosEn(P, 8.4); regalosEn(P, 16.4);
    monedasPor(P, [[1.0, 5, 0], [3.4, 4, -10], [4.6, 4, 10], [7.4, 5, 0], [10.4, 4, 10], [12.0, 4, -10], [15.42, 3, 0, 16], [16.5, 4, 0], [18.6, 4, -10], [20.2, 4, 0]]);
    adornosPor(P, l, ['rocalava', 'fumarola', 'pcfuego', 'rocalava'], 0.4, 20.6, 0.6, 8, 16, 9);
    for (const [u, a, p, f] of [[3.9, 22, 4.6, 0], [10.9, 20, 5, 2], [17.4, 22, 4.4, 4]]) movilEn(P, l, 'rocalava', u, a, p, f, { r: 4.6 });
    for (const [u, lado, per, f] of [[1.2, -10, 2.8, 0], [1.6, 10, 2.8, 0.5], [12.6, 0, 3.2, 0.3], [16.4, -8, 3, 0.1], [19.2, 10, 3, 0.6]]) caidaEn(P, l, 'bomba', u, lado, per, f, { radio: 9, alto: 80 });   // bombas de lava
    cartelesPor(P, l, [[['SEMANA 47', 'DE CRUNCH'], 0.8, 18, '#22212c', '#ff7a1a'], [['NO HAY', 'BARANDILLA'], 3.2, -20, '#e63946', '#ffffff'], [['HORAS', 'EXTRA: SÍ'], 6.2, 18, '#22212c', '#ffcb3d'],
      [['PAGADAS: NO'], 9.4, -18, '#e63946', '#ffffff'], [['¡SALTA!'], 15.0, 18, '#ffcb3d', '#22212c'], [['SOON™'], 17.0, -18, '#22212c', '#ffcb3d'], [['FECHA DE', 'SALIDA: AYER'], 19.9, 18, '#22212c', '#ff7a1a'], [['PASARELA', 'SIN SEGURO'], 5.2, -18, '#ffcb3d', '#22212c']]);
    return l;
  },
});

;
// Fans of Karts (prototipo) · PISTA 3 · LA NUBE DE MICROBLIZZ: donde viven tus partidas guardadas. Una autopista de cristal entre nubes,
// casi sin barandillas (como su soporte técnico): quien se sale, cae. Con un salto sobre un hueco, flechas de turbo y «bugs» en el suelo
// que hacen resbalar. La difícil. Trazado propio.
'use strict';

// nubes vistas desde arriba: un ruido suave (se mezclan los valores de las esquinas de cada casilla)
function ruidoSuave(x, y, celda) {
  const cx = Math.floor(x / celda), cy = Math.floor(y / celda), fx = suave(x / celda - cx), fy = suave(y / celda - cy);
  return entre(entre(ruido(cx, cy), ruido(cx + 1, cy), fx), entre(ruido(cx, cy + 1), ruido(cx + 1, cy + 1), fx), fy);
}
PISTAS.push({
  id: 'nube', invertida: true, mundo: 3, nombre: 'La Nube de Microblizz', lema: 'Tus partidas guardadas viven aquí arriba. Sin barandillas, como su soporte técnico.', dificultad: 3, musica: 'boss5', color: '#4a9be6',
  puntos: [[560, 892], [420, 890], [230, 840], [130, 700], [150, 540], [280, 450], [300, 310], [190, 220], [230, 110], [400, 100], [520, 190], [500, 340], [560, 470], [700, 480],
    [760, 360], [700, 220], [790, 120], [900, 200], [910, 400], [880, 600], [800, 740], [690, 870]],
  ancho: 66, margen: 5, borde: 'vacio',
  tramos: [
    { deU: 4.6, aU: 7.4, borde: 'muro', suave: 0.004 },       // las eses de la izquierda, con barandilla
    { deU: 11.6, aU: 15.4, borde: 'muro', suave: 0.004 },     // el bucle de dentro, también
    { deU: 20.2, aU: 21.6, borde: 'muro', suave: 0.004 },     // y la última curva antes de meta
  ],
  lejos: ['#58aee8', '#5db3ec'],
  tema: (() => {
    const [p1, p2, reja, raya, borde, k1, k2, r1, r2, c1, c2, c3, n1, n2] = C32('#d6f1ff', '#c4e9ff', '#8fd0f5', '#22c3ff', '#ffffff', '#ff5cf0', '#ffffff', '#6a7390', '#c3cbe0', '#58aee8', '#4fa5e2', '#63b8ee', '#ffffff', '#d8f0ff');
    const cielo = (x, y) => {
      const n = ruidoSuave(x, y, 46) * 0.65 + ruidoSuave(x + 300, y + 170, 19) * 0.35;
      return n > 0.6 ? n1 : n > 0.545 ? n2 : ((x >> 5) + (y >> 5)) & 1 ? c1 : (ruido(x >> 3, y >> 3) < 0.5 ? c2 : c3);
    };
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -3) return borde;
        if (m + v.ancho / 2 < 1.4 && ((i >> 1) & 1)) return raya;
        if ((x & 15) === 0 || (y & 15) === 0) return reja;
        return ((x >> 4) + (y >> 4)) & 1 ? p1 : p2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),       // luces de neón
      lento: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      muro: (x, y, m) => (m < 2 || m > 5 ? r1 : r2),            // la barandilla
      vacio: cielo, fuera: cielo,
    };
  })(),
  cielo: {
    colores: ['#2f7fd6', '#4a9be6', '#7fc1f5', '#c8e9ff'], niebla: '#bfe3ff', filas: 9, viento: 5, semilla: 99,
    // detrás: el sol y nubes grandes que se mueven con el viento
    atras(x, az) {
      elipsePx(x, 620, 14, 9, 9, '#fff3a0'); elipsePx(x, 620, 14, 7, 7, '#ffffff');
      for (let i = 0; i < 14; i++) nubePx(x, az() * CIELO_W, 10 + az() * 34, 14 + az() * 26, '#ffffff', '#a8d4f5');
    },
    // delante: islas de nube con torres de servidores (y sus lucecitas) y alguna antena
    delante(x, az) {
      for (let i = 0; i < 9; i++) {
        const cx = i * 114 + az() * 50, base = HZ - 2 - az() * 5, w = 22 + az() * 18;
        for (let k = 0; k < 3; k++) {
          const tx = cx - w * 0.5 + k * w * 0.36 + az() * 4, th = 9 + az() * 13;
          rectPx(x, tx, base - 4 - th, 7, th, '#3a4258'); rectPx(x, tx, base - 4 - th, 7, 1, '#6a7390');
          for (let j = 2; j < th - 2; j += 3) { rectPx(x, tx + 1, base - 4 - th + j, 1, 1, az() > 0.3 ? '#5ef27a' : '#ff3348'); rectPx(x, tx + 3, base - 4 - th + j, 3, 1, '#22e3ff'); }
        }
        if (az() > 0.5) { rectPx(x, cx + w * 0.55, base - 16, 1, 12, '#3a4258'); rectPx(x, cx + w * 0.55 - 2, base - 17, 5, 2, '#c3cbe0'); rectPx(x, cx + w * 0.55, base - 19, 1, 1, '#ff3348'); }
        nubePx(x, cx, base, w, '#ffffff', '#a8d4f5');
      }
    },
  },
  pinta(P) {
    turboEn(P, 0.45, 0); turboEn(P, 8.5, 0); turboEn(P, 18.55, 0); turboEn(P, 12.6, 0, 20);
    rampaEn(P, P.def.invertida ? 17.74 : 17.3, 12); huecoEn(P, 17.52, 34);      // la rampa, siempre antes del hueco
    // bugs: baldosas rotas de colores chillones; quien las pisa, resbala
    const bug = ['#ff3df0', '#22e3ff', '#1c1028'];
    manchaEn(P, 1.6, -10, 8, 6, S_CHARCO, bug, 1); manchaEn(P, 5.9, 8, 8, 6, S_CHARCO, bug, 2); manchaEn(P, 9.6, -8, 8, 6, S_CHARCO, bug, 3); manchaEn(P, 13.3, 8, 8, 6, S_CHARCO, bug, 4); manchaEn(P, 19.5, -10, 8, 6, S_CHARCO, bug, 5);
  },
  cosas(P) {
    const l = [], aire = { r: 0, flota: 2 };
    regalosEn(P, 2.4); regalosEn(P, 10.5); regalosEn(P, 16.45);
    monedasEn(P, 0.9, 5, 0); monedasEn(P, 3.2, 4, 0); monedasEn(P, 4.6, 4, 10); monedasEn(P, 6.3, 4, -10); monedasEn(P, 7.6, 4, 0); monedasEn(P, 8.9, 5, 0); monedasEn(P, 11.2, 4, 10);
    monedasEn(P, 12.5, 4, -10); monedasEn(P, 14.2, 4, 10); monedasEn(P, 15.6, 4, 0); monedasEn(P, 17.62, 3, 0, 15); monedasEn(P, 18.9, 5, 0); monedasEn(P, 20.5, 4, 8);
    for (const [id, u, d] of [['rack', 0.2, 14], ['rack', 0.2, -14], ['nube', 1.0, 18], ['antena', 1.8, -14], ['nube', 2.6, 20], ['rack', 3.4, 14], ['nube', 4.2, -20], ['rack', 5.2, -16], ['antena', 6.0, 16], ['nube', 6.9, -18],
      ['rack', 7.6, 14], ['nube', 8.3, 20], ['rack', 8.8, -14], ['antena', 9.5, 14], ['nube', 10.3, 20], ['rack', 11.0, -14], ['nube', 12.1, 20], ['antena', 12.9, -16], ['rack', 13.7, 16], ['nube', 14.6, -20],
      ['rack', 15.5, 16], ['antena', 16.2, 14], ['nube', 16.9, 20], ['rack', 17.2, -14], ['rack', 17.2, 14], ['nube', 17.6, 22], ['nube', 17.6, -22], ['nube', 18.6, 20], ['rack', 19.3, -14], ['antena', 20.0, 14], ['nube', 20.9, -20], ['rack', 21.5, 14]]) adorno(P, l, id, u, d, aire);
    cartelEn(P, l, ['SIN', 'BARANDILLA'], 0.75, 18, '#22212c', '#ff5cf0');
    cartelEn(P, l, ['COPIA DE', 'SEGURIDAD: NO'], 3.8, -18, '#2f4fae', '#ffffff');
    cartelEn(P, l, ['SUBIENDO', 'TUS DATOS'], 8.1, -18, '#22212c', '#22e3ff');
    cartelEn(P, l, ['ESPACIO', 'LLENO'], 10.0, -18, '#e63946', '#ffffff');
    cartelEn(P, l, ['SOON™'], 14.9, 18, '#22212c', '#ffcb3d');
    cartelEn(P, l, ['CAÍDA', 'GRATIS'], 17.05, 20, '#ffcb3d', '#22212c');
    cartelEn(P, l, ['ERROR 37'], 19.8, 18, '#2f4fae', '#ffffff');
    return l;
  },
});

;
// Fans of Karts · MUNDO 4 · SELVA DE LOS BUGS: aquí viven todos los bugs que Microblizz no ha arreglado, y ya son del tamaño de un
// kart. Camino de tierra entre árboles enormes, barro, setas, bichos gigantes que cruzan y un río que hay que saltar. Muy difícil.
'use strict';

PISTAS.push({
  id: 'selva', mundo: 4, nombre: 'Selva de los Bugs', lema: 'Cada bug sin arreglar acaba aquí. Y crecen. Y se reproducen.', dificultad: 3, musica: 'boss2', color: '#2f9a4a', polvo: '#6a5a3a',
  puntos: [[512, 890], [330, 880], [200, 800], [220, 660], [120, 560], [150, 400], [280, 330], [230, 190], [380, 120], [520, 200], [470, 340], [590, 430], [710, 350], [700, 210],
    [800, 120], [910, 220], [895, 390], [790, 490], [810, 620], [920, 690], [880, 830], [700, 890]],
  ancho: 62, margen: 30, borde: 'muro',
  tramos: [{ deU: 10.2, aU: 12.4, ancho: 54, suave: 0.03 }],
  lejos: ['#1a4a2a', '#184426'],
  atajos: [[6.11, 10.08, 22]],
  tema: (() => {
    const [t1, t2, t3, raiz, borde, k1, k2, h1, h2, h3, mu1, mu2, mu3, f1, f2, ag1, ag2] = C32('#8a6a44', '#80623e', '#94744c', '#5a4028', '#4a6a2a', '#c35cff', '#5ef27a', '#3a8a3a', '#348034', '#46a046', '#1f5a2a', '#2a6a32', '#174a22', '#1a4a2a', '#184426', '#3a8ab0', '#4a9ac0');
    const hierba = grano([h1, h1, h2, h3]);
    return {
      pista: (x, y, m) => {
        if (m > -2.5) return borde;
        if (Math.abs(Math.sin(x / 17) * 9 + Math.cos(y / 23) * 7) < 0.6 && ruido(x >> 3, y >> 3) < 0.35) return raiz;      // raíces que cruzan el camino
        return ruido(x >> 1, y >> 1) < 0.08 ? t3 : ruido(x, y) < 0.5 ? t1 : t2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),                                     // flores de colores chillones (bugs de textura)
      lento: (x, y) => hierba(x, y),
      muro: (x, y) => (ruido(x >> 2, y >> 2) < 0.3 ? mu3 : ruido(x >> 1, y >> 1) < 0.5 ? mu1 : mu2),    // la espesura
      vacio: (x, y) => (((x + y) >> 2) & 1 ? ag1 : ag2),                                         // el río
      fuera: (x, y) => (ruido(x >> 3, y >> 3) < 0.5 ? f1 : f2),
      atajo: (x, y) => (ruido(x >> 1, y >> 1) < 0.3 ? h2 : ruido(x, y) < 0.5 ? t2 : raiz),        // un sendero entre la maleza
    };
  })(),
  cielo: {
    colores: ['#6ab05a', '#8ac87a', '#b8e0a0', '#e8f8d0'], niebla: '#b0d8a0', filas: 13, viento: 1, semilla: 29,
    atras(x, az) {     // las copas de los árboles tapan casi todo el cielo
      for (let i = 0; i < 30; i++) elipsePx(x, az() * CIELO_W, az() * 14, 18 + az() * 20, 6 + az() * 6, i & 1 ? '#2f7a3a' : '#3a8a42');
      for (let i = 0; i < 20; i++) { const a = az() * CIELO_W; for (let j = 0; j < 20 + az() * 20; j++) rectPx(x, a + Math.sin(j / 4) * 2, j + 4, 1, 1, '#2a6a2a'); }      // lianas
    },
    delante(x, az) {   // troncos enormes, un templo con un bug gigante y helechos
      for (let i = 0; i < 14; i++) { const a = i * 73 + az() * 30, w = 6 + az() * 6; rectPx(x, a, 0, w, HZ, '#5a4630'); rectPx(x, a + 1, 0, 1, HZ, '#7a6448'); }
      rectPx(x, 600, HZ - 22, 46, 22, '#7a8a6a'); for (let k = 0; k < 4; k++) rectPx(x, 600 + k * 4, HZ - 26 - k * 4, 46 - k * 8, 4, '#8a9a7a');
      elipsePx(x, 623, HZ - 9, 9, 6, '#7a3aed'); rectPx(x, 615, HZ - 12, 3, 2, '#5ef27a'); rectPx(x, 628, HZ - 12, 3, 2, '#5ef27a');
      for (let i = 0; i < 50; i++) elipsePx(x, az() * CIELO_W, HZ - 2, 6 + az() * 8, 3 + az() * 3, i & 1 ? '#2f8a3a' : '#3fa04a');
    },
  },
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 7.6, 0); turboEn(P, 13.5, 0); turboEn(P, 19.4, 0, 20);
    rampaEn(P, 15.4, 12); huecoEn(P, 15.65, 32);       // el río: se salta
    const barro = ['#5a4028', '#6a4c30', '#4a3420'], bug = ['#ff3df0', '#22e3ff', '#1c1028'];
    manchaEn(P, 2.4, 10, 12, 7, S_BARRO, barro, 1); manchaEn(P, 5.4, -10, 12, 7, S_BARRO, barro, 2); manchaEn(P, 11.0, 8, 11, 7, S_BARRO, barro, 3); manchaEn(P, 17.6, -10, 12, 7, S_BARRO, barro, 4);
    manchaEn(P, 3.8, -8, 8, 6, S_CHARCO, bug, 5); manchaEn(P, 9.2, 8, 8, 6, S_CHARCO, bug, 6); manchaEn(P, 20.4, 8, 8, 6, S_CHARCO, bug, 7);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.8); regalosEn(P, 8.6); regalosEn(P, 16.5);
    monedasPor(P, [[1.0, 5, 0], [3.1, 4, 10], [6.2, 4, -10], [7.9, 4, 0], [10.6, 4, 0], [12.4, 4, 10], [14.0, 4, -10], [15.58, 3, 0, 15], [18.6, 4, 0], [21.0, 5, 0]]);
    adornosPor(P, l, ['ceiba', 'helecho', 'seta', 'helecho', 'ceiba', 'seta'], 0.4, 21.6, 0.5, 10, 22, 10);
    for (const [u, a, p, f] of [[4.4, 20, 4.2, 0], [12.8, 18, 4.6, 1], [18.1, 20, 4, 3.5]]) movilEn(P, l, 'bicho', u, a, p, f, { r: 4.4, muerde: true });     // los bugs muerden
    for (const [u, lado, per, f] of [[2.0, -10, 3, 0], [2.3, 10, 3, 0.5], [14.2, 0, 3.4, 0.2], [19.0, -8, 3.2, 0.6]]) caidaEn(P, l, 'coco', u, lado, per, f, { radio: 7 });
    cartelesPor(P, l, [[['BUGS', 'CONOCIDOS: 9.999'], 0.8, 20, '#22212c', '#5ef27a'], [['NO ES UN BUG', 'ES UNA FEATURE'], 4.0, -20, '#7c3aed', '#ffffff'], [['PARCHE', 'PREVISTO: NUNCA'], 7.2, 20, '#e63946', '#ffffff'],
      [['¡SALTA!'], 15.15, 20, '#ffcb3d', '#22212c'], [['NO DAR DE', 'COMER AL BUG'], 12.0, -20, '#22212c', '#ffcb3d'], [['SOON™'], 17.2, -20, '#22212c', '#ffcb3d'], [['REPORTA', 'TU BUG'], 20.0, 20, '#2f4fae', '#ffffff'], [['¡MUERDEN!'], 4.1, 20, '#e63946', '#ffffff']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 4 · DISTRITO HYPE: la ciudad de neón donde todo es anuncio de un juego que sale roto. Asfalto mojado de noche,
// rascacielos con pantallas, hologramas, tráfico que cruza, charcos que reflejan el neón y flechas de hype por todas partes. Muy difícil.
'use strict';

PISTAS.push({
  id: 'hype', invertida: true, mundo: 4, nombre: 'Distrito Hype', lema: 'El tráiler era mejor que el juego. Siempre lo es.', dificultad: 3, musica: 'ciber', color: '#ff3df0',
  puntos: [[500, 150], [700, 150], [860, 150], [900, 300], [780, 380], [640, 380], [560, 470], [640, 560], [860, 560], [900, 700], [860, 860], [640, 880], [500, 780], [360, 880],
    [160, 860], [130, 700], [260, 620], [260, 480], [130, 420], [130, 250], [260, 150]],
  ancho: 68, margen: 30, borde: 'muro',
  tramos: [{ deU: 5.4, aU: 7.6, ancho: 58, suave: 0.03 }, { deU: 16.2, aU: 18.4, ancho: 58, suave: 0.03 }],
  lejos: ['#140a28', '#120824'],
  voladores: [{ id: 'dirigible', s: 300, y: 10, vel: 6, tam: 0.32 }],
  atajos: [[12.13, 15.77, 22]],
  tema: (() => {
    const [as1, as2, refl, raya, borde, k1, k2, ac1, ac2, v1, v2, v3, f1, f2, ven] = C32('#2a2440', '#26203a', '#5a3a8a', '#ffe14d', '#ff3df0', '#ff3df0', '#22e3ff', '#4a4458', '#423c50', '#1c1f2a', '#22e3ff', '#ff3df0', '#140a28', '#1a1030', '#ffcb3d');
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -2.5) return borde;
        if (m + v.ancho / 2 < 1.3 && ((i >> 1) & 1)) return raya;
        if (ruido(x >> 3, y >> 3) < 0.12 && ruido(x, y >> 1) < 0.4) return refl;          // charcos con el neón reflejado
        return ruido(x >> 1, y >> 1) < 0.5 ? as1 : as2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y) => ((x & 7) === 0 || (y & 7) === 0 ? ac2 : ac1),                          // la acera
      muro: (x, y, m, i) => (m < 1.2 ? (i & 1 ? v2 : v3) : v1),                                // barrera con luces
      vacio: () => f1,
      fuera: (x, y) => (((x >> 4) + (y >> 4)) & 1 ? f1 : ruido(x >> 2, y >> 2) < 0.15 ? ven : f2),   // tejados con ventanas
      atajo: (x, y) => ((x & 15) === 0 ? refl : ruido(x >> 1, y >> 1) < 0.5 ? ac1 : ac2),          // el callejón
    };
  })(),
  cielo: {
    colores: ['#0a0418', '#1a0a30', '#3a1050', '#7a2070'], niebla: '#4a1a5a', filas: 12, viento: 2, semilla: 77,
    atras(x, az) {
      for (let i = 0; i < 60; i++) rectPx(x, az() * CIELO_W, az() * 26, 1, 1, '#c8a8ff');
      for (let i = 0; i < 4; i++) { const a = i * 256 + az() * 80, b = 8 + az() * 10; rectPx(x, a, b, 24, 6, '#22212c'); rectPx(x, a + 1, b + 1, 22, 4, i & 1 ? '#22e3ff' : '#ff3df0'); rectPx(x, a + 11, b + 6, 2, 3, '#22212c'); }   // dirigibles con anuncios
    },
    delante(x, az) {   // rascacielos con pantallas de anuncios
      for (let i = 0; i < 40; i++) { const a = i * 26 + az() * 10, w = 14 + az() * 12, h = 16 + az() * 28; edificioPx(x, a, HZ, w, h, i & 1 ? '#1c1430' : '#241a3a', az() < 0.5 ? '#ffcb3d' : '#22e3ff', az, 0.35);
        if (az() < 0.35) { rectPx(x, a + 2, HZ - h + 3, w - 4, 6, ['#ff3df0', '#22e3ff', '#5ef27a', '#ffcb3d'][(az() * 4) | 0]); rectPx(x, a + 4, HZ - h + 5, w - 8, 2, '#1c1028'); } }
    },
  },
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 4.4, -12); turboEn(P, 8.3, 12); turboEn(P, 12.6, 0); turboEn(P, 15.4, 0); turboEn(P, 19.5, 0, 20);
    const aceite = ['#3a2a5a', '#7a3aed', '#1c1028'], hype = ['#ff3df0', '#ffcb3d', '#22e3ff'];
    manchaEn(P, 2.4, 10, 9, 6, S_CHARCO, aceite, 1); manchaEn(P, 6.6, -10, 9, 6, S_CHARCO, aceite, 2); manchaEn(P, 11.2, 10, 9, 6, S_CHARCO, aceite, 3); manchaEn(P, 17.2, -8, 9, 6, S_CHARCO, aceite, 4);
    rampaEn(P, 2.6, 10); rampaEn(P, 18.6, 10);
    corrienteEn(P, 10.0, 0, 50, 30, 0, 50, hype); corrienteEn(P, 13.9, 0, 46, 30, 0, 50, hype);      // el tren del hype: te lleva sin que te enteres
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.9); regalosEn(P, 9.3); regalosEn(P, 16.0);
    monedasPor(P, [[1.0, 5, 0], [3.3, 4, 12], [5.6, 4, 0], [7.4, 4, -12], [10.4, 4, 0], [12.0, 5, 0], [14.6, 4, 10], [18.0, 4, 0], [20.2, 4, 0]]);
    adornosPor(P, l, ['farolaneon', 'holograma', 'arcade', 'farolaneon', 'papelera'], 0.4, 20.6, 0.5, 10, 20, 11);
    for (const [u, a, p, f] of [[4.0, 22, 4, 0], [6.0, 18, 3.4, 2], [11.6, 22, 4.4, 1], [17.4, 18, 3.6, 3.4]]) movilEn(P, l, 'coche', u, a, p, f, { r: 5.2, muerde: true });   // tráfico: atropella
    cartelesPor(P, l, [[['PREVENTA', 'YA'], 0.8, 22, '#ff3df0', '#ffffff'], [['GOTY 2031', '(PROMETIDO)'], 3.9, -20, '#22212c', '#ffcb3d'], [['TRÁILER', 'NO REPRESENT.'], 6.9, 20, '#22212c', '#22e3ff'],
      [['TREN DEL', 'HYPE'], 9.6, -22, '#ffcb3d', '#22212c'], [['DÍA 1:', 'PARCHE 80 GB'], 13.0, 22, '#e63946', '#ffffff'], [['SOON™'], 16.6, -20, '#22212c', '#ffcb3d'], [['RESERVA', 'Y REZA'], 19.2, 22, '#7c3aed', '#ffffff'], [['CALLEJÓN'], 12.0, -22, '#22212c', '#22e3ff']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 4 · CASTILLO DEL PARCHE 1.0: un castillo de fantasía en obras desde el lanzamiento. Adoquines entre murallas,
// andamios, caballeros que patrullan (y pinchan), una catapulta que tira piedras a la pista y el foso, que se salta por el puente roto.
'use strict';

PISTAS.push({
  id: 'castillo', mundo: 4, nombre: 'Castillo del Parche 1.0', lema: 'El castillo sale terminado en el parche 1.0. Lleva en el parche 0.9 desde 2019.', dificultad: 3, musica: 'heroes', color: '#8a7ab0', polvo: '#b8b0c8',
  puntos: [[520, 880], [320, 890], [170, 810], [150, 650], [280, 580], [260, 440], [130, 380], [150, 220], [300, 140], [460, 190], [540, 320], [680, 270], [720, 140], [880, 170],
    [910, 330], [800, 430], [650, 470], [580, 600], [720, 670], [880, 650], [920, 800], [760, 890]],
  ancho: 62, margen: 34, borde: 'muro',
  tramos: [{ deU: 4.2, aU: 5.8, ancho: 54, suave: 0.03 }, { deU: 15.6, aU: 17.2, ancho: 54, suave: 0.03 }],
  lejos: ['#4a6a3a', '#466436'],
  tema: (() => {
    const [a1, a2, a3, junta, borde, k1, k2, h1, h2, h3, m1, m2, m3, ag1, ag2, f1, f2] = C32('#a8a0b8', '#9c94ac', '#b4acc4', '#6a6478', '#5a5468', '#ffcb3d', '#8b5cf6', '#5a9a4a', '#529044', '#68a856', '#8a8298', '#7a7288', '#b0a8c0', '#3a7ab0', '#4a8ac0', '#4a6a3a', '#466436');
    const hierba = grano([h1, h1, h2, h3]);
    return {
      pista: (x, y, m) => {
        if (m > -2.5) return borde;
        const fila = y >> 3, cx = (x + (fila & 1) * 6) % 12;
        if ((y & 7) === 0 || cx === 0) return junta;                                           // adoquines
        return ruido((x + (fila & 1) * 6) / 12 | 0, fila) < 0.33 ? a3 : ruido(x, y) < 0.5 ? a1 : a2;
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),                                     // banderines del torneo
      lento: (x, y) => hierba(x, y),
      muro: (x, y, m) => { if (m < 1.5) return m3; const f = y >> 2; return ((y & 3) === 0 || ((x + (f & 1) * 4) & 7) === 0) ? m2 : m1; },    // muralla de piedra
      vacio: (x, y) => (((x + y) >> 3) & 1 ? ag1 : ag2),                                        // el foso
      fuera: (x, y) => (ruido(x >> 3, y >> 3) < 0.5 ? f1 : f2),
      atajo: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? u32('#c8a070') : u32('#b89060')),           // el patio de arena del torneo
    };
  })(),
  cielo: {
    colores: ['#3a5ab0', '#6a8ad0', '#a8c0e8', '#f0e0d0'], niebla: '#d8d0e0', filas: 11, viento: 2, semilla: 53,
    atras(x, az) {
      for (let i = 0; i < 8; i++) nubePx(x, az() * CIELO_W, 8 + az() * 22, 14 + az() * 20, '#ffffff', '#c8d0e8');
      // un dragón a lo lejos (con casco de obra)
      rectPx(x, 820, 14, 14, 4, '#3a7a4a'); rectPx(x, 832, 12, 5, 3, '#3a7a4a'); rectPx(x, 822, 10, 6, 4, '#2f6a3a'); rectPx(x, 826, 8, 4, 2, '#2f6a3a'); rectPx(x, 833, 10, 4, 2, '#ffcb3d');
    },
    delante(x, az) {   // el castillo de fondo con grúas, torres a medio hacer y colinas
      for (let i = 0; i < 9; i++) montePx(x, i * 120 + az() * 50, HZ, 60 + az() * 40, 8 + az() * 8, '#5a8a4a');
      rectPx(x, 380, HZ - 24, 120, 24, '#8a8298'); for (let k = 0; k < 15; k++) rectPx(x, 380 + k * 8, HZ - 27, 4, 3, '#8a8298');
      for (const [t, h] of [[372, 40], [432, 48], [496, 34]]) { rectPx(x, t, HZ - h, 14, h, '#9c94ac'); montePx(x, t + 7, HZ - h, 9, 9, '#3a5ab0'); rectPx(x, t + 5, HZ - h + 8, 3, 5, '#1c1028'); }
      rectPx(x, 520, HZ - 52, 2, 52, '#ffcb3d'); rectPx(x, 500, HZ - 52, 40, 2, '#ffcb3d'); rectPx(x, 506, HZ - 50, 1, 10, '#4a4e66'); rectPx(x, 503, HZ - 40, 7, 4, '#a8a0b8');   // la grúa
      rectPx(x, 420, HZ - 30, 40, 6, '#ffcb3d'); rectPx(x, 424, HZ - 29, 32, 4, '#22212c');
      for (let i = 0; i < 20; i++) { const a = az() * CIELO_W; if (a > 360 && a < 550) continue; pinoPx(x, a, HZ, 5 + az() * 6, '#2f6a3a'); }
    },
  },
  atajos: [[17.39, 21.14, 26]],
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 6.6, 0); turboEn(P, 10.9, 0); turboEn(P, 18.9, 0, 20);
    rampaEn(P, 13.45, 12); huecoEn(P, 13.68, 34);         // el puente levadizo, roto: se salta el foso
    const barro = ['#6a5a4a', '#7a6a58', '#5a4a3a'];
    manchaEn(P, 1.6, 10, 11, 7, S_BARRO, barro, 1); manchaEn(P, 8.6, -10, 11, 7, S_BARRO, barro, 2); manchaEn(P, 15.8, 8, 10, 7, S_BARRO, barro, 3); manchaEn(P, 20.2, -10, 11, 7, S_BARRO, barro, 4);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.9); regalosEn(P, 9.6); regalosEn(P, 16.6);
    monedasPor(P, [[1.0, 5, 0], [3.4, 4, 10], [6.0, 4, 0], [7.6, 4, -10], [11.6, 5, 0], [13.6, 3, 0, 15], [14.6, 4, 0], [17.8, 4, 10], [19.6, 4, -10], [21.2, 5, 0]]);
    adornosPor(P, l, ['torre', 'andamio', 'estandarte', 'andamio', 'estandarte', 'cono'], 0.4, 21.6, 0.55, 10, 22, 12);
    movilEn(P, l, 'caballero', 4.0, 18, 4.4, 0, { muerde: true, r: 3.2 }); movilEn(P, l, 'caballero', 9.0, 20, 5, 2, { muerde: true, r: 3.2 }); movilEn(P, l, 'caballero', 15.2, 18, 4.2, 1, { muerde: true, r: 3.2 }); movilEn(P, l, 'caballero', 19.0, 20, 4.8, 3, { muerde: true, r: 3.2 });
    // la catapulta del castillo tira piedras a la pista: la sombra avisa
    for (const [u, lado, per, f] of [[6.8, -10, 3.6, 0], [7.2, 12, 3.6, 0.5], [11.2, 0, 4.2, 0.2], [17.6, -8, 3.8, 0.7], [18.1, 10, 3.8, 0.2]]) caidaEn(P, l, 'pedrusco', u, lado, per, f, { radio: 9 });
    cartelesPor(P, l, [[['EN OBRAS', 'DESDE 2019'], 0.8, 20, '#ffcb3d', '#22212c'], [['ATAJO DEL', 'TORNEO'], 17.1, -22, '#8b5cf6', '#ffffff'], [['¡PIEDRAS!'], 6.5, 20, '#e63946', '#ffffff'],
      [['PARCHE 0.9', 'BETA'], 10.0, -20, '#22212c', '#ffcb3d'], [['¡SALTA!'], 13.2, 20, '#ffcb3d', '#22212c'], [['PUENTE', 'EN DLC'], 14.0, -22, '#e63946', '#ffffff'], [['SOON™'], 19.4, 20, '#22212c', '#ffcb3d']]);
    return l;
  },
});

;
// Fans of Karts · MUNDO 4 · LA TORRE DEL CEO: la gran final, en las azoteas del rascacielos de Microblizz. Se corre por tejados sin
// barandilla, se salta de edificio en edificio, los robots de seguridad dan calambre, llueven sacos del Bonus Anual y el helicóptero
// del CEO vigila. Quien se cae, se cae de verdad (el dron lo sube, y te lo cobra). La más difícil.
'use strict';

PISTAS.push({
  id: 'torre', invertida: true, mundo: 4, nombre: 'La Torre del CEO', lema: 'Planta 100. El CEO te espera en el helipuerto con tu despido impreso en papel de oro.', dificultad: 3, musica: 'boss', color: '#e63946',
  puntos: [[500, 900], [300, 880], [160, 780], [140, 610], [240, 500], [180, 370], [200, 210], [360, 130], [540, 170], [600, 300], [500, 420], [560, 560], [700, 600], [800, 480],
    [760, 330], [700, 200], [820, 120], [930, 230], [900, 420], [920, 600], [880, 780], [720, 880]],
  ancho: 64, margen: 6, borde: 'vacio',
  tramos: [
    { deU: 3.3, aU: 6.4, borde: 'muro', suave: 0.004 },
    { deU: 9.7, aU: 10.9, borde: 'muro', suave: 0.004 },       // donde se aterriza del primer salto, que ya es curva
    { deU: 12.2, aU: 14.6, borde: 'muro', suave: 0.004 },
    { deU: 17.2, aU: 18.05, borde: 'muro', suave: 0.004 },     // la curva antes del segundo salto
    { deU: 20.4, aU: 21.8, borde: 'muro', suave: 0.004 },
  ],
  lejos: ['#3a4a7a', '#364676'],
  tema: (() => {
    const [t1, t2, raya, junta, borde, k1, k2, r1, r2, c1, c2, c3, v1, v2, v3, oro] = C32('#5a6078', '#545a72', '#ffcb3d', '#454a60', '#e8ecf4', '#e63946', '#ffffff', '#6a7390', '#c3cbe0', '#2a3a6a', '#3a4a7a', '#8a9ac8', '#1a2240', '#22305a', '#ffe14d', '#ffcb3d');
    const ciudad = (x, y) => { const b = ((x >> 4) * 7 + (y >> 4) * 13) & 7; return b < 2 ? v1 : ((x & 15) > 2 && (y & 15) > 2 && ((x + y) & 3) === 0) ? (ruido(x >> 2, y >> 2) < 0.35 ? v3 : c3) : b < 5 ? c1 : c2; };
    return {
      pista: (x, y, m, i, lado, v) => {
        if (m > -3) return borde;
        if (m + v.ancho / 2 < 1.3 && ((i >> 1) & 1)) return raya;
        if ((x & 31) === 0 || (y & 31) === 0) return junta;
        return ruido(x >> 1, y >> 1) < 0.5 ? t1 : t2;                                          // tejado de hormigón
      },
      bordillo: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      lento: (x, y, m, i) => ((i >> 1) & 1 ? k1 : k2),
      muro: (x, y, m) => (m < 2 || m > 5 ? r1 : r2),
      vacio: ciudad, fuera: ciudad,                                                              // la ciudad, cien plantas más abajo
      puente: (x, y, d, a) => ((a | 0) & 3 ? oro : u32('#c9841a')),                               // una pasarela de oro (cómo no)
    };
  })(),
  cielo: {
    colores: ['#1a1040', '#3a2060', '#8a3a6a', '#f08a5a'], niebla: '#b05a6a', filas: 10, viento: 4, semilla: 66,
    atras(x, az) {     // atardecer, nubes rosas y el logo de Microblizz en el cielo
      elipsePx(x, 512, 30, 14, 14, '#ffcb7a'); elipsePx(x, 512, 30, 11, 11, '#fff0c0');
      for (let i = 0; i < 10; i++) nubePx(x, az() * CIELO_W, 10 + az() * 24, 14 + az() * 20, '#f8b0c0', '#c87090');
      rectPx(x, 150, 6, 50, 9, '#e63946'); rectPx(x, 153, 8, 44, 5, '#ffffff'); for (let k = 0; k < 7; k++) rectPx(x, 155 + k * 6, 9, 4, 3, '#e63946');
    },
    delante(x, az) {   // rascacielos de alrededor, más bajos que la torre
      for (let i = 0; i < 46; i++) { const a = i * 23 + az() * 8, w = 12 + az() * 12, h = 10 + az() * 22; edificioPx(x, a, HZ, w, h, i & 1 ? '#2a2a50' : '#32325a', '#ffcb7a', az, 0.3); if (az() < 0.2) { rectPx(x, a + w / 2, HZ - h - 6, 1, 6, '#6a7390'); rectPx(x, a + w / 2, HZ - h - 7, 1, 1, '#ff3348'); } }
    },
  },
  voladores: [{ id: 'helicoptero', s: 200, y: 22, vel: 14, tam: 0.42 }],
  atajos: [[13.42, 17.07, 22, 'puente']],
  pinta(P) {
    turboEn(P, 0.5, 0); turboEn(P, 7.6, 0); turboEn(P, 11.6, 0); turboEn(P, 16.9, 0, 20);
    rampaEn(P, P.def.invertida ? 9.75 : 9.25, 12); huecoEn(P, 9.5, 34);        // de una azotea a otra
    rampaEn(P, P.def.invertida ? 18.75 : 18.25, 12); huecoEn(P, 18.5, 34);
    const papeles = ['#ffffff', '#e8ecf4', '#c3cbe0'];        // despidos impresos: resbalan
    manchaEn(P, 2.6, 10, 9, 6, S_CHARCO, papeles, 1); manchaEn(P, 6.9, -10, 9, 6, S_CHARCO, papeles, 2); manchaEn(P, 13.4, 8, 9, 6, S_CHARCO, papeles, 3); manchaEn(P, 20.6, -8, 9, 6, S_CHARCO, papeles, 4);
  },
  cosas(P) {
    const l = [], aire = { r: 3.4 };
    regalosEn(P, 1.8); regalosEn(P, 8.2); regalosEn(P, 15.2);
    monedasPor(P, [[1.0, 5, 0], [3.4, 4, 0], [5.5, 4, 10], [7.0, 4, -10], [9.42, 3, 0, 15], [11.0, 4, 0], [13.0, 4, 10], [17.4, 4, 0], [18.42, 3, 0, 15], [20.0, 4, -10], [21.4, 5, 0]]);
    adornosPor(P, l, ['clima', 'antena', 'clima', 'saco', 'estatua'], 0.4, 21.6, 0.7, 4, 6, 13, aire);
    movilEn(P, l, 'robot', 3.9, 20, 3.8, 0, { muerde: true, r: 3.2 }); movilEn(P, l, 'robot', 7.9, 18, 4.4, 2, { muerde: true, r: 3.2 }); movilEn(P, l, 'robot', 12.6, 20, 3.6, 1, { muerde: true, r: 3.2 }); movilEn(P, l, 'robot', 19.6, 18, 4.2, 3, { muerde: true, r: 3.2 });
    for (const [u, lado, per, f] of [[2.0, -10, 3.4, 0], [2.4, 12, 3.4, 0.5], [11.8, 0, 4, 0.3], [16.6, -8, 3.6, 0.1], [20.9, 10, 3.6, 0.6]]) caidaEn(P, l, 'saco', u, lado, per, f, { radio: 8 });
    cartelesPor(P, l, [[['PLANTA 100'], 0.8, 16, '#e63946', '#ffffff'], [['BONUS', 'ANUAL'], 2.9, -16, '#ffcb3d', '#22212c'], [['¡SALTA!'], 9.0, 16, '#ffcb3d', '#22212c'],
      [['DESPIDOS', 'AQUÍ'], 12.0, -16, '#22212c', '#ff5c8a'], [['PASARELA', 'VIP'], 13.2, -16, '#ffcb3d', '#22212c'], [['¡SALTA!'], 18.0, 16, '#ffcb3d', '#22212c'], [['TU DESPIDO', 'TE ESPERA'], 20.3, -16, '#e63946', '#ffffff']]);
    return l;
  },
});

;
// Fans of Karts · EDICIÓN PREMIUM: la copa premium (viene con el pase premium). Cada pista premium es su pista normal con un trazado
// nuevo: mismo nombre, mundo, paisaje, colores, música y física, pero con cruces, rectas largas, zonas de saltos y atajos propios.
// Sus datos van en pista-premium-1..4.js (uno por mundo). El id es el de la pista normal con «-p» (oficinas-p…).
// En el online, si alguien de la sala tiene el pase premium, las pistas premium entran en la votación para todos (pvp-sala.js).
'use strict';

function pistaPremium(baseId, o) {
  const b = PISTAS.find(p => p.id === baseId);
  const d = Object.assign({}, b, { id: baseId + '-p', base: baseId, premium: true, invertida: false, tramos: [], atajos: [], puente: undefined }, o);
  PISTAS.push(d);
  return d;
}
// las pistas normales de un mundo o las premium (m: 0..3)
const pistasMundo = (m, premium) => PISTAS.filter(p => p.mundo === m + 1 && !!p.premium === !!premium);
// ¿puede jugar esta pista quien no tiene el pase? (las premium, solo con el pase; en el online, si alguien de la sala lo tiene)
const pistaAbierta = d => !d.premium || !!SAVE.premium;

;
// Fans of Karts · EDICIÓN PREMIUM · MUNDO 1 (Oficinas, Playa, Microblizz-Land y Centro Comercial): los trazados nuevos de la copa premium (pista-premium.js).
// Cada una lleva el paisaje, los adornos y los carteles de su pista normal; aquí van el trazado, los saltos, los atajos y dónde va cada cosa.
// Los números los sacó un generador a partir de los dibujos de los trazados: se pueden retocar a mano.
'use strict';

pistaPremium('oficinas', {
  lema: 'Edición Premium: los mismos pasillos, ahora se cruzan. Recursos Humanos tiene preferencia.',
  puntos: [[165, 659], [170, 560], [215, 512], [350, 512], [512, 512], [680, 512], [810, 512], [855, 470], [855, 300], [855, 195], [810, 150], [600, 150], [555, 195], [512, 240], [512, 512], [512, 780], [470, 825], [400, 870], [215, 870], [170, 825]],
  ancho: 66, margen: 30,
  tramos: [],
  atajos: [[5.14, 7.83, 26]],
  relieve: { arco: 'arcoOficinas', arcos: [0.18, 0.5, 0.82], filas: [['archivador', 0.13, 0.23, 26, 12], ['fuente', 0.63, 0.73, 30, 12]], hitos: ['granPlanta', 'granPlanta'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 2.7, 0);
    turboEn(P, 13.22, 0);
    manchaEn(P, 2.74, 14, 9, 6, S_CHARCO, ['#7a4a26', '#8b5a30', '#5a3418'], 1); manchaEn(P, 5.31, -12, 9, 6, S_CHARCO, ['#7a4a26', '#8b5a30', '#5a3418'], 2); manchaEn(P, 9.03, 14, 9, 6, S_CHARCO, ['#7a4a26', '#8b5a30', '#5a3418'], 3); manchaEn(P, 13.19, -12, 9, 6, S_CHARCO, ['#7a4a26', '#8b5a30', '#5a3418'], 4); manchaEn(P, 14.69, 14, 9, 6, S_CHARCO, ['#7a4a26', '#8b5a30', '#5a3418'], 5); manchaEn(P, 18.18, -12, 9, 6, S_CHARCO, ['#7a4a26', '#8b5a30', '#5a3418'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 3.08); regalosEn(P, 10.05); regalosEn(P, 14.98);
    monedasPor(P, [[4.78, 4, 0], [6.97, 5, -12], [8.57, 4, 0], [10.56, 4, 12], [13.86, 4, -12], [14.73, 4, 0], [17.03, 5, 12], [18.74, 4, 0]]);
    adornosPor(P, l, ['planta', 'mesa', 'fuente', 'archivador', 'mesa', 'planta'], 0.4, 19.6, 0.5, 14, 24, 21);
    cartelesPor(P, l, [[['SOON™'], 2.84, 24, '#22212c', '#ffcb3d'], [['RRHH', '-->'], 4.47, -24, '#e63946', '#ffffff'], [['ERROR 37'], 7.14, 24, '#2f4fae', '#ffffff'], [['CAFÉ', '9,99 €'], 9.83, -24, '#7a4a26', '#ffe6d0'], [['REUNIÓN', 'INFINITA'], 13.23, 24, '#22212c', '#5ef2d0'], [['CIERRE', 'DE JUEGOS'], 13.96, -24, '#e63946', '#ffffff'], [['NO CORRER'], 15.46, 24, '#ffcb3d', '#22212c'], [['PREMIUM'], 18.04, -24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('playa', {
  lema: 'Ahora en forma de ocho. Las olas siguen sin parche.',
  puntos: [[886, 655], [902, 520], [872, 343], [788, 270], [661, 343], [512, 520], [363, 697], [236, 770], [152, 697], [122, 520], [152, 343], [236, 270], [363, 343], [512, 520], [661, 697], [788, 770], [872, 697]],
  ancho: 70, margen: 40,
  tramos: [],
  relieve: { arco: 'arcoPlaya', arcos: [0.22, 0.5, 0.82], filas: [['palmera', 0.26, 0.34, 30, 14]], hitos: ['granCastillo', 'granPalmera', 'granCastillo'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 12.17, 0);
    turboEn(P, 4.18, 0);
    rampaEn(P, 1.85, 10); rampaEn(P, 2.54, 10); rampaEn(P, 3.24, 10);
    corrienteEn(P, 6.99, 0, 40, 60, 26, 0, ['#5cc8e8', '#ffffff', '#2fb0d8']);
    corrienteEn(P, 10.07, 0, 40, 60, -26, 0, ['#5cc8e8', '#ffffff', '#2fb0d8']);
    manchaEn(P, 1.06, 14, 12, 7, S_BARRO, ['#b8945e', '#a88450', '#d8c08a'], 1); manchaEn(P, 4.47, -12, 12, 7, S_BARRO, ['#b8945e', '#a88450', '#d8c08a'], 2); manchaEn(P, 6.63, 14, 12, 7, S_BARRO, ['#b8945e', '#a88450', '#d8c08a'], 3); manchaEn(P, 9.07, -12, 12, 7, S_BARRO, ['#b8945e', '#a88450', '#d8c08a'], 4); manchaEn(P, 12.41, 14, 12, 7, S_BARRO, ['#b8945e', '#a88450', '#d8c08a'], 5); manchaEn(P, 14.53, -12, 12, 7, S_BARRO, ['#b8945e', '#a88450', '#d8c08a'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 0.96); regalosEn(P, 7.22); regalosEn(P, 12.76);
    monedasPor(P, [[4.13, 4, 0], [5.16, 5, -12], [6.3, 4, 0], [8.09, 4, 12], [11.11, 4, -12], [12.45, 4, 0], [13.49, 5, 12], [14.8, 4, 0], [1.85, 1, 0], [2.54, 1, 0], [3.24, 1, 0]]);
    adornosPor(P, l, ['palmera', 'palmera', 'sombrilla', 'sombrilla', 'castillo', 'socorrista'], 0.4, 16.6, 0.55, 14, 26, 22);
    movilEn(P, l, 'cangrejo', 4.65, 24, 4.95, 0.0); movilEn(P, l, 'cangrejo', 8.84, 24, 5.5, 1.4); movilEn(P, l, 'cangrejo', 13.93, 24, 6.05, 2.8);
    for (const [u, lado, per, f] of [[4.04, -10, 3.2, 0], [8.24, 10, 3.4, 0.5], [11, 0, 3.6, 0.25], [14.98, -8, 3.3, 0.7]]) caidaEn(P, l, 'balon', u, lado, per, f, { radio: 9, alto: 60 });
    cartelesPor(P, l, [[['ACCESO', 'ANTICIPADO'], 0.98, 24, '#22212c', '#ffcb3d'], [['HAMACA', '4,99 €/MIN'], 4.19, -24, '#2fb0d8', '#ffffff'], [['CASTILLO EN', 'DESARROLLO'], 5.77, 24, '#c99a64', '#22212c'], [['PROHIBIDO', 'EL BAÑO'], 8.24, -24, '#e63946', '#ffffff'], [['OLAS EN', 'VERSIÓN BETA'], 10.68, 24, '#22212c', '#5cc8e8'], [['CANGREJOS', 'NO REEMBOLS.'], 12.63, -24, '#ff5a3c', '#ffffff'], [['PREMIUM'], 14.31, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('parque', {
  lema: 'Nueva montaña rusa con rizo. El seguro de vida se vende aparte.',
  puntos: [[300, 880], [700, 880], [860, 820], [880, 640], [860, 520], [700, 470], [560, 420], [470, 280], [520, 120], [680, 90], [800, 180], [760, 330], [560, 420], [380, 470], [200, 520], [140, 680], [170, 830]],
  ancho: 66, margen: 24,
  tramos: [],
  puente: { arriba: [10.72, 13.23], abajo: [5, 6.95], centro: 11.97, alto: 12, radio: 70 },
  relieve: { arco: 'arcoParque', arcos: [0.18, 0.5, 0.82], filas: [], hitos: ['granTiovivo', 'granTiovivo'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 11.5, 0);
    turboEn(P, 13.23, 0);
    rampaEn(P, 0.44, 10); rampaEn(P, 0.61, 10); rampaEn(P, 0.78, 10); rampaEn(P, 0.96, 10);
    manchaEn(P, 1.47, 14, 9, 6, S_CHARCO, ['#ffd0ea', '#ff9ad0', '#ffffff'], 1); manchaEn(P, 3.24, -12, 9, 6, S_CHARCO, ['#ffd0ea', '#ff9ad0', '#ffffff'], 2); manchaEn(P, 6.69, 14, 9, 6, S_CHARCO, ['#ffd0ea', '#ff9ad0', '#ffffff'], 3); manchaEn(P, 9.65, -12, 9, 6, S_CHARCO, ['#ffd0ea', '#ff9ad0', '#ffffff'], 4); manchaEn(P, 12.6, 14, 9, 6, S_CHARCO, ['#ffd0ea', '#ff9ad0', '#ffffff'], 5); manchaEn(P, 15.24, -12, 9, 6, S_CHARCO, ['#ffd0ea', '#ff9ad0', '#ffffff'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.58); regalosEn(P, 7.13); regalosEn(P, 12.9);
    monedasPor(P, [[2.68, 4, 0], [4.52, 5, -12], [7.85, 4, 12], [9.51, 5, 0], [11.16, 4, -12], [13.92, 5, 12], [15.53, 4, 0], [0.44, 1, 0], [0.61, 1, 0], [0.78, 1, 0], [0.96, 1, 0]]);
    adornosPor(P, l, ['globos', 'puesto', 'tiovivo', 'globos', 'puesto', 'planta'], 0.4, 16.6, 0.62, 14, 24, 23);
    movilEn(P, l, 'taza', 3.61, 22, 4.68, 0.0); movilEn(P, l, 'taza', 9.35, 22, 5.2, 1.4); movilEn(P, l, 'taza', 14.59, 22, 5.72, 2.8);
    cartelesPor(P, l, [[['BIENVENIDO A', 'MICROBLIZZ-LAND'], 1.49, 24, '#ff5c8a', '#ffffff'], [['FICHAS', '1.200 X 99 €'], 2.77, -24, '#22212c', '#ffcb3d'], [['COLA: 3 H'], 5.16, 24, '#22212c', '#ff5c8a'], [['PROHIBIDO', 'DIVERTIRSE GRATIS'], 8.03, -24, '#e63946', '#ffffff'], [['FAST PASS', 'PREMIUM'], 10.61, 24, '#ffcb3d', '#22212c'], [['SALIDA POR', 'LA TIENDA'], 12.71, -24, '#7c3aed', '#ffffff'], [['PREMIUM'], 15, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('centro', {
  lema: 'Tres plantas de escaleras mecánicas. La salida está en la tienda de regalos.',
  puntos: [[110, 600], [120, 800], [200, 880], [320, 870], [300, 780], [420, 710], [700, 710], [820, 700], [880, 610], [780, 530], [460, 530], [340, 510], [300, 420], [400, 350], [700, 350], [820, 340], [880, 250], [780, 170], [500, 170], [160, 170], [110, 250]],
  ancho: 66, margen: 34,
  tramos: [],
  relieve: { arco: 'arcoCentro', arcos: [0.18, 0.5, 0.82], filas: [['expositor', 0.75, 0.84, 22, 10]], hitos: ['granManiqui', 'granManiqui'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 17.38, 0);
    turboEn(P, 1.85, 0);
    corrienteEn(P, 9.71, 0, 50, 26, 0, 48, ['#6a7390', '#3a4258', '#c3cbe0']);
    corrienteEn(P, 13.77, 0, 50, 26, 0, 48, ['#6a7390', '#3a4258', '#c3cbe0']);
    corrienteEn(P, 5.79, 0, 44, 26, 0, -36, ['#6a7390', '#3a4258', '#c3cbe0']);
    manchaEn(P, 2.16, 14, 9, 6, S_CHARCO, ['#d0f0ff', '#a8dcf4', '#ffffff'], 1); manchaEn(P, 5.99, -12, 9, 6, S_CHARCO, ['#d0f0ff', '#a8dcf4', '#ffffff'], 2); manchaEn(P, 9.77, 14, 9, 6, S_CHARCO, ['#d0f0ff', '#a8dcf4', '#ffffff'], 3); manchaEn(P, 13.64, -12, 9, 6, S_CHARCO, ['#d0f0ff', '#a8dcf4', '#ffffff'], 4); manchaEn(P, 17.51, 14, 9, 6, S_CHARCO, ['#d0f0ff', '#a8dcf4', '#ffffff'], 5); manchaEn(P, 20.09, -12, 9, 6, S_CHARCO, ['#d0f0ff', '#a8dcf4', '#ffffff'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 3.1); regalosEn(P, 10.32); regalosEn(P, 17.91);
    monedasPor(P, [[0.94, 5, 0], [5.6, 4, 0], [7.86, 5, -12], [9.56, 4, 0], [11.65, 4, 12], [13.55, 5, 0], [15.66, 4, -12], [17.56, 4, 0], [18.61, 5, 12], [20.25, 4, 0]]);
    adornosPor(P, l, ['maniqui', 'banco', 'papelera', 'expositor', 'planta', 'maniqui'], 0.4, 20.6, 0.5, 12, 22, 24);
    movilEn(P, l, 'carrito', 6.44, 22, 4.14, 0.0); movilEn(P, l, 'carrito', 13.45, 22, 4.6, 1.4); movilEn(P, l, 'carrito', 19.1, 22, 5.06, 2.8);
    for (const [u, lado, per, f] of [[5.25, -10, 3.2, 0], [12.01, 10, 3.4, 0.5], [15.46, 0, 3.6, 0.25], [20.35, -8, 3.3, 0.7]]) caidaEn(P, l, 'botin', u, lado, per, f, { radio: 8 });
    cartelesPor(P, l, [[['REBAJAS', '−90 %'], 2.13, 24, '#e63946', '#ffffff'], [['SUELO', 'MOJADO'], 5.34, -24, '#ffcb3d', '#22212c'], [['SKIN DORADA', '49,99 €'], 8.15, 24, '#22212c', '#ffcb3d'], [['SOLO HOY'], 10.06, -24, '#c35cff', '#ffffff'], [['ESCALERA', 'DE PAGO'], 13.31, 24, '#22212c', '#5ef2d0'], [['SIN', 'DEVOLUCIONES'], 16, -24, '#e63946', '#ffffff'], [['BLOQUE 1 DE 40', 'ABIERTA'], 18.08, 24, '#2f4fae', '#ffffff'], [['PREMIUM'], 20.05, -24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

;
// Fans of Karts · EDICIÓN PREMIUM · MUNDO 2 (Desierto, Cementerio, Minas y Estadio): los trazados nuevos de la copa premium (pista-premium.js).
// Cada una lleva el paisaje, los adornos y los carteles de su pista normal; aquí van el trazado, los saltos, los atajos y dónde va cada cosa.
// Los números los sacó un generador a partir de los dibujos de los trazados: se pueden retocar a mano.
'use strict';

pistaPremium('desierto', {
  lema: 'La recta más larga del juego. Microblizz la llama «contenido».',
  puntos: [[492, 705], [597, 597], [894, 300], [915, 180], [816, 109], [689, 95], [668, 215], [533, 236], [512, 371], [385, 385], [364, 519], [229, 540], [208, 675], [81, 703], [95, 830], [187, 908], [300, 894]],
  ancho: 76, margen: 44,
  tramos: [],
  atajos: [[2.65, 5.92, 26]],
  relieve: { arco: 'arcoDesierto', arcos: [0.18, 0.42, 0.85], filas: [], hitos: ['granCactus', 'granCraneo', 'granCactus'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 16.3, 0);
    turboEn(P, 1.28, 0);
    rampaEn(P, 7.5, 10); rampaEn(P, 8.74, 10); rampaEn(P, 9.94, 10); rampaEn(P, 11.13, 10); rampaEn(P, 12.33, 10); rampaEn(P, 13.58, 10);
    manchaEn(P, 1.22, 14, 14, 8, S_BARRO, ['#f2c88a', '#e8bc7c', '#d8a868'], 1); manchaEn(P, 2.88, -12, 14, 8, S_BARRO, ['#f2c88a', '#e8bc7c', '#d8a868'], 2); manchaEn(P, 6.33, 14, 14, 8, S_BARRO, ['#f2c88a', '#e8bc7c', '#d8a868'], 3); manchaEn(P, 6.51, -12, 14, 8, S_BARRO, ['#f2c88a', '#e8bc7c', '#d8a868'], 4); manchaEn(P, 14.66, 14, 14, 8, S_BARRO, ['#f2c88a', '#e8bc7c', '#d8a868'], 5); manchaEn(P, 16.15, -12, 14, 8, S_BARRO, ['#f2c88a', '#e8bc7c', '#d8a868'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.41); regalosEn(P, 6.33); regalosEn(P, 14.79);
    monedasPor(P, [[0.89, 5, 0], [2.29, 4, 0], [4.14, 5, -12], [16.3, 4, 0], [7.5, 1, 0], [8.74, 1, 0], [9.94, 1, 0], [11.13, 1, 0], [12.33, 1, 0], [13.58, 1, 0]]);
    adornosPor(P, l, ['cactus', 'cactus', 'roca', 'craneo', 'cactus', 'roca'], 0.4, 16.6, 0.6, 14, 30, 25);
    movilEn(P, l, 'rodadora', 3.19, 30, 3.6, 0.0, { r: 3 }); movilEn(P, l, 'rodadora', 6.22, 30, 4, 1.4, { r: 3 }); movilEn(P, l, 'rodadora', 15.55, 30, 4.4, 2.8, { r: 3 });
    cartelesPor(P, l, [[['MAPA', '100 KM²'], 1.26, 24, '#22212c', '#ffcb3d'], [['NADA QUE', 'HACER: 99 KM'], 2.4, -24, '#b86a3a', '#ffffff'], [['MISIÓN', 'SECUNDARIA ?'], 5.21, 24, '#ffcb3d', '#22212c'], [['OASIS', '(DLC)'], 6.37, -24, '#22b8f0', '#ffffff'], [['GASOLINERA', 'CERRADA'], 14.76, 24, '#e63946', '#ffffff'], [['ESPEJISMO', 'PREMIUM'], 14.81, -24, '#22212c', '#5ef2d0'], [['PREMIUM'], 16.03, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('cementerio', {
  lema: 'Una cruz gigante para todos los juegos cancelados este año. Hubo que hacerla grande.',
  puntos: [[382, 140], [382, 382], [140, 382], [140, 642], [382, 642], [382, 884], [642, 884], [642, 642], [884, 642], [884, 382], [642, 382], [642, 140], [512, 140]],
  ancho: 62, margen: 36,
  tramos: [],
  atajos: [[6.23, 7.76, 24], [3.25, 4.79, 24]],
  relieve: { arco: 'arcoCementerio', arcos: [0.18, 0.5, 0.82], filas: [], hitos: ['granLapida', 'granLapida'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 1.99, 0);
    turboEn(P, 7.99, 0);
    manchaEn(P, 1.12, 14, 12, 7, S_BARRO, ['#4a3626', '#5a4430', '#3a2a1c'], 1); manchaEn(P, 3.07, -12, 12, 7, S_BARRO, ['#4a3626', '#5a4430', '#3a2a1c'], 2); manchaEn(P, 5.1, 14, 12, 7, S_BARRO, ['#4a3626', '#5a4430', '#3a2a1c'], 3); manchaEn(P, 7.06, -12, 12, 7, S_BARRO, ['#4a3626', '#5a4430', '#3a2a1c'], 4); manchaEn(P, 9.01, 14, 12, 7, S_BARRO, ['#4a3626', '#5a4430', '#3a2a1c'], 5); manchaEn(P, 11.11, -12, 12, 7, S_BARRO, ['#4a3626', '#5a4430', '#3a2a1c'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.49); regalosEn(P, 5.44); regalosEn(P, 9.38);
    monedasPor(P, [[0.62, 5, 0], [2.74, 4, 0], [3.8, 5, -12], [4.89, 4, 0], [5.9, 4, 12], [6.97, 5, 0], [8.06, 4, -12], [9.06, 4, 0], [10.15, 5, 12], [11.44, 4, 0]]);
    adornosPor(P, l, ['lapida', 'lapida', 'cruz', 'arbol', 'farol', 'lapida'], 0.4, 12.6, 0.42, 12, 22, 26);
    movilEn(P, l, 'fantasma', 3.26, 22, 4.32, 0.0, { flota: 4, r: 0 }); movilEn(P, l, 'fantasma', 6.88, 22, 4.8, 1.4, { flota: 4, r: 0 }); movilEn(P, l, 'fantasma', 10.62, 22, 5.28, 2.8, { flota: 4, r: 0 });
    cartelesPor(P, l, [[['AQUÍ YACE', 'TU JUEGO'], 1.21, 24, '#2a2438', '#e8e2d0'], [['RIP'], 2.8, -24, '#2a2438', '#5ef2d0'], [['SECUELA', 'CANCELADA'], 4.44, 24, '#e63946', '#ffffff'], [['SERVIDORES', 'APAGADOS'], 6.01, -24, '#2a2438', '#ff8a1f'], [['NO PISAR', 'LOS JUEGOS'], 7.67, 24, '#2a2438', '#e8e2d0'], [['RIP'], 9.24, -24, '#2a2438', '#5ef2d0'], [['PREMIUM'], 10.91, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('minas', {
  lema: 'Bajar, subir, bajar. El grind de verdad, ahora con ascensor de pago.',
  puntos: [[900, 455], [900, 210], [860, 125], [790, 110], [745, 180], [740, 500], [740, 680], [700, 770], [640, 795], [580, 770], [540, 680], [540, 400], [540, 250], [500, 160], [440, 140], [380, 160], [340, 250], [340, 500], [340, 680], [300, 770], [220, 795], [150, 830], [180, 905], [400, 915], [700, 915], [860, 905], [900, 860], [900, 500]],
  ancho: 60, margen: 22,
  tramos: [],
  relieve: { arco: 'arcoMinas', arcos: [0.18, 0.5, 0.87], filas: [], hitos: ['granGema', 'granGema'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 26.13, 0);
    turboEn(P, 22.52, 0);
    turboEn(P, 4.19, 0);
    rampaEn(P, 23.12, 10); rampaEn(P, 23.53, 10); rampaEn(P, 23.94, 10);
    manchaEn(P, 2.32, 14, 8, 6, S_CHARCO, ['#3a3a48', '#2a2a38', '#5a5a70'], 1); manchaEn(P, 6.29, -12, 8, 6, S_CHARCO, ['#3a3a48', '#2a2a38', '#5a5a70'], 2); manchaEn(P, 11.56, 14, 8, 6, S_CHARCO, ['#3a3a48', '#2a2a38', '#5a5a70'], 3); manchaEn(P, 17.13, -12, 8, 6, S_CHARCO, ['#3a3a48', '#2a2a38', '#5a5a70'], 4); manchaEn(P, 22.6, 14, 8, 6, S_CHARCO, ['#3a3a48', '#2a2a38', '#5a5a70'], 5); manchaEn(P, 26.19, -12, 8, 6, S_CHARCO, ['#3a3a48', '#2a2a38', '#5a5a70'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 3.78); regalosEn(P, 12.56); regalosEn(P, 22.49);
    monedasPor(P, [[0.83, 5, 0], [5.51, 4, 0], [9.34, 5, -12], [11.07, 4, 0], [14.81, 4, 12], [16.98, 5, 0], [19.84, 4, -12], [26.36, 4, 0], [23.12, 1, 0], [23.53, 1, 0], [23.94, 1, 0]]);
    adornosPor(P, l, ['viga', 'gema', 'dinamita', 'viga', 'gema'], 0.4, 27.6, 0.55, 8, 16, 27);
    movilEn(P, l, 'vagoneta', 6.9, 18, 3.24, 0.0, { r: 4.2 }); movilEn(P, l, 'vagoneta', 16.85, 18, 3.6, 1.4, { r: 4.2 }); movilEn(P, l, 'vagoneta', 25.04, 18, 3.96, 2.8, { r: 4.2 });
    for (const [u, lado, per, f] of [[4.95, -10, 3.2, 0], [15.28, 10, 3.4, 0.5], [19.55, 0, 3.6, 0.25], [26.47, -8, 3.3, 0.7]]) caidaEn(P, l, 'pedrusco', u, lado, per, f, { radio: 9 });
    cartelesPor(P, l, [[['NIVEL 1', 'DE 500'], 2.25, 24, '#22212c', '#ffcb3d'], [['XP X 0,01'], 5.06, -24, '#22212c', '#5ef27a'], [['MINA DEL', 'PASE DE BATALLA'], 9.73, 24, '#7c3aed', '#ffffff'], [['FARMEO', 'OBLIGATORIO'], 12.2, -24, '#22212c', '#ffcb3d'], [['ORO PARA', 'EL CEO'], 16.66, 24, '#e63946', '#ffffff'], [['¡DERRUMBES!'], 20.35, -24, '#ffcb3d', '#22212c'], [['TÚNEL', 'VIEJO'], 22.52, 24, '#22212c', '#ffcb3d'], [['PREMIUM'], 26.15, -24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('estadio', {
  lema: 'Un óvalo de verdad: todo a la izquierda. El premio se paga en criptomonedas de Microblizz.',
  puntos: [[443, 188], [260, 190], [140, 280], [120, 512], [140, 740], [260, 830], [400, 830], [460, 760], [560, 760], [620, 830], [760, 830], [880, 740], [900, 512], [880, 280], [760, 190], [512, 190]],
  ancho: 70, margen: 34,
  tramos: [],
  atajos: [[5.84, 9.04, 26]],
  relieve: { arco: 'arcoEstadio', arcos: [0.18, 0.52, 0.82], filas: [['foco', 0.7, 0.76, 40, 14], ['altavoz', 0.19, 0.25, 26, 10]], hitos: ['granCopa'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 2.46, 0);
    turboEn(P, 11.54, 0);
    turboEn(P, 14.43, 0);
    rampaEn(P, 5.65, 10); rampaEn(P, 7.13, 10);
    manchaEn(P, 1.34, 14, 9, 6, S_CHARCO, ['#5ef27a', '#c0ff60', '#2f9a4a'], 1); manchaEn(P, 3.42, -12, 9, 6, S_CHARCO, ['#5ef27a', '#c0ff60', '#2f9a4a'], 2); manchaEn(P, 4.71, 14, 9, 6, S_CHARCO, ['#5ef27a', '#c0ff60', '#2f9a4a'], 3); manchaEn(P, 10.02, -12, 9, 6, S_CHARCO, ['#5ef27a', '#c0ff60', '#2f9a4a'], 4); manchaEn(P, 12.22, 14, 9, 6, S_CHARCO, ['#5ef27a', '#c0ff60', '#2f9a4a'], 5); manchaEn(P, 14.38, -12, 9, 6, S_CHARCO, ['#5ef27a', '#c0ff60', '#2f9a4a'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.85); regalosEn(P, 8.79); regalosEn(P, 12.56);
    monedasPor(P, [[0.71, 5, 0], [3.09, 4, 0], [4.14, 5, -12], [9.89, 5, 0], [11.27, 4, -12], [12.27, 4, 0], [13.38, 5, 12], [14.54, 4, 0], [5.65, 1, 0], [7.13, 1, 0]]);
    adornosPor(P, l, ['foco', 'altavoz', 'camaratv', 'copa', 'altavoz'], 0.4, 15.6, 0.6, 12, 22, 28);
    movilEn(P, l, 'camaratv', 3.59, 20, 4.14, 0.0); movilEn(P, l, 'camaratv', 9.75, 20, 4.6, 1.4); movilEn(P, l, 'camaratv', 14.01, 20, 5.06, 2.8);
    for (const [u, lado, per, f] of [[2.79, -10, 3.2, 0], [8.67, 10, 3.4, 0.5], [11.2, 0, 3.6, 0.25], [14.64, -8, 3.3, 0.7]]) caidaEn(P, l, 'balon', u, lado, per, f, { radio: 9, alto: 64 });
    cartelesPor(P, l, [[['GRAN FINAL'], 1.65, 24, '#22212c', '#22e3ff'], [['PATROCINA:', 'MICROBLIZZ'], 3.53, -24, '#e63946', '#ffffff'], [['CHICANE', 'ENERGY+'], 4.64, 24, '#5ef27a', '#22212c'], [['PREMIO: XP', 'NO CANJEABLE'], 9.9, -24, '#22212c', '#ffcb3d'], [['PING: 999'], 12.05, 24, '#e63946', '#ffffff'], [['PREMIUM'], 14.13, -24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

;
// Fans of Karts · EDICIÓN PREMIUM · MUNDO 3 (Picos Congelados, Fosa del Lag, Volcán y la Nube): los trazados nuevos de la copa premium (pista-premium.js).
// Cada una lleva el paisaje, los adornos y los carteles de su pista normal; aquí van el trazado, los saltos, los atajos y dónde va cada cosa.
// Los números los sacó un generador a partir de los dibujos de los trazados: se pueden retocar a mano.
'use strict';

pistaPremium('nieve', {
  lema: 'Bajada con trampolines y telesilla. El forfait cuesta lo que un juego completo.',
  puntos: [[439, 115], [300, 120], [190, 200], [160, 310], [200, 430], [380, 480], [560, 540], [540, 650], [300, 700], [150, 760], [190, 880], [380, 895], [600, 895], [880, 890], [910, 700], [910, 300], [880, 120], [620, 120]],
  ancho: 66, margen: 36,
  tramos: [{ deU: 11.09, aU: 12.41, ancho: 76, tipo: 'hielo', suave: 0.03 }],
  atajos: [[5.42, 7.97, 24]],
  relieve: { arco: 'arcoNieve', arcos: [0.18, 0.49, 0.82], filas: [['pino', 0.71, 0.81, 22, 12]], hitos: ['granMuneco', 'granPino', 'granMuneco'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 13.56, 0);
    turboEn(P, 16.49, 0);
    rampaEn(P, 6.38, 10); rampaEn(P, 7.28, 10); rampaEn(P, 7.89, 10); rampaEn(P, 8.74, 10);
    for (let u = 11.09; u < 12.41; u += 0.12) sello(P, x => { const p = enVia(P, P.f(u)); enPunto(x, p, x => { x.fillStyle = '#fff'; x.fillRect(-7, -p.ancho / 2 + 2, 14, p.ancho - 4); }); }, { tipo: S_HIELO, solo: t => t === S_PISTA, en: enVia(P, P.f(u)), r: 60 });
    hieloEn(P, 2.33, 14, 13, 8, ['#a8dcf4', '#c4ecff', '#ffffff'], 1); hieloEn(P, 5.51, -12, 13, 8, ['#a8dcf4', '#c4ecff', '#ffffff'], 2); hieloEn(P, 9.7, 14, 13, 8, ['#a8dcf4', '#c4ecff', '#ffffff'], 3); hieloEn(P, 12.52, -12, 13, 8, ['#a8dcf4', '#c4ecff', '#ffffff'], 4); hieloEn(P, 14.39, 14, 13, 8, ['#a8dcf4', '#c4ecff', '#ffffff'], 5); hieloEn(P, 16.55, -12, 13, 8, ['#a8dcf4', '#c4ecff', '#ffffff'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 3.21); regalosEn(P, 10); regalosEn(P, 14.66);
    monedasPor(P, [[1.26, 5, 0], [5.42, 4, 0], [10.73, 4, 12], [13.32, 4, -12], [14.43, 4, 0], [15.42, 5, 12], [16.75, 4, 0], [6.38, 1, 0], [7.28, 1, 0], [7.89, 1, 0], [8.74, 1, 0]]);
    adornosPor(P, l, ['pino', 'pino', 'muneco', 'bloquehielo', 'pino'], 0.4, 17.6, 0.5, 12, 26, 29);
    movilEn(P, l, 'pinguino', 5.35, 26, 5.4, 0.0); movilEn(P, l, 'pinguino', 12.63, 26, 6, 1.4); movilEn(P, l, 'pinguino', 16.09, 26, 6.6, 2.8);
    for (const [u, lado, per, f] of [[4.94, -10, 3.2, 0], [10.81, 10, 3.4, 0.5], [13.21, 0, 3.6, 0.25], [16.89, -8, 3.3, 0.7]]) caidaEn(P, l, 'carambano', u, lado, per, f, { radio: 8, alto: 76 });
    cartelesPor(P, l, [[['JUEGO', 'CONGELADO'], 2.54, 24, '#2f4fae', '#ffffff'], [['SERVIDORES', 'A -40 °C'], 5.52, -24, '#22212c', '#22e3ff'], [['HIELO', 'INCLUIDO'], 9.69, 24, '#22e3ff', '#22212c'], [['LAGO EN', 'MANTENIMIENTO'], 10.92, -24, '#e63946', '#ffffff'], [['PATINA', 'BAJO TU RIESGO'], 12.83, 24, '#22212c', '#ffcb3d'], [['DESHIELO:', 'Q4 2031'], 14.56, -24, '#2f4fae', '#ffffff'], [['PREMIUM'], 16.39, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('fosa', {
  lema: 'El cable de internet, enredado. Por eso tu partida se corta a la mitad.',
  puntos: [[910, 512], [860, 296], [740, 296], [660, 512], [600, 730], [512, 781], [424, 730], [364, 512], [284, 296], [164, 296], [114, 512], [164, 730], [284, 730], [364, 512], [424, 288], [512, 245], [600, 288], [660, 512], [740, 730], [860, 730]],
  ancho: 66, margen: 28,
  tramos: [],
  atajos: [[3.49, 6.51, 22]],
  relieve: { arco: 'arcoFosa', arcos: [0.18, 0.5, 0.82], filas: [['alga', 0.81, 0.86, 18, 10], ['coral', 0.31, 0.36, 22, 10]], hitos: ['granAncla', 'granCofre'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 2.21, 0);
    turboEn(P, 12.23, 0);
    corrienteEn(P, 5.03, 0, 46, 62, 30, 0, ['#2a6aa0', '#5aa0d0', '#1a4a80']);
    corrienteEn(P, 10.03, 0, 46, 62, -30, 0, ['#2a6aa0', '#5aa0d0', '#1a4a80']);
    corrienteEn(P, 14.68, 0, 46, 62, 28, 0, ['#2a6aa0', '#5aa0d0', '#1a4a80']);
    manchaEn(P, 2.37, 14, 9, 6, S_CHARCO, ['#2b2d3a', '#4a3a5a', '#1c1028'], 1); manchaEn(P, 5.2, -12, 9, 6, S_CHARCO, ['#2b2d3a', '#4a3a5a', '#1c1028'], 2); manchaEn(P, 9, 14, 9, 6, S_CHARCO, ['#2b2d3a', '#4a3a5a', '#1c1028'], 3); manchaEn(P, 10.93, -12, 9, 6, S_CHARCO, ['#2b2d3a', '#4a3a5a', '#1c1028'], 4); manchaEn(P, 15.03, 14, 9, 6, S_CHARCO, ['#2b2d3a', '#4a3a5a', '#1c1028'], 5); manchaEn(P, 19, -12, 9, 6, S_CHARCO, ['#2b2d3a', '#4a3a5a', '#1c1028'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 2.47); regalosEn(P, 9.2); regalosEn(P, 16.04);
    monedasPor(P, [[0.83, 5, 0], [4.2, 4, 0], [6.59, 5, -12], [9.86, 4, 12], [13.12, 4, -12], [15.17, 4, 0], [17.04, 5, 12]]);
    adornosPor(P, l, ['alga', 'coral', 'alga', 'ancla', 'cofre', 'burbujas', 'coral'], 0.4, 19.6, 0.5, 10, 18, 30);
    movilEn(P, l, 'tiburon', 5.72, 24, 3.24, 0.0, { muerde: true, r: 4 }); movilEn(P, l, 'tiburon', 10.79, 24, 3.6, 1.4, { muerde: true, r: 4 }); movilEn(P, l, 'tiburon', 17.45, 24, 3.96, 2.8, { muerde: true, r: 4 });
    movilEn(P, l, 'medusa', 7.4, 22, 5.04, 0.0, { flota: 5, r: 3 }); movilEn(P, l, 'medusa', 13.66, 22, 5.6, 1.4, { flota: 5, r: 3 });
    cartelesPor(P, l, [[['PING: 900'], 2.39, 24, '#e63946', '#ffffff'], [['CABLE DE', 'INTERNET'], 4.39, -24, '#22212c', '#ffcb3d'], [['NO MORDER', 'EL CABLE'], 7.43, 24, '#ffcb3d', '#22212c'], [['CORRIENTE', 'DE PAGO'], 10.03, -24, '#2f4fae', '#ffffff'], [['MICROBLIZZ', 'TITANIC II'], 12.62, 24, '#e63946', '#ffffff'], [['LAG', 'INCLUIDO'], 15.69, -24, '#22212c', '#5ef2d0'], [['PREMIUM'], 17.53, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('volcan', {
  lema: 'Cinco puntas, cinco fechas de salida. No se cumplió ninguna.',
  puntos: [[246, 356], [132, 398], [274, 599], [277, 846], [512, 772], [747, 846], [750, 599], [892, 398], [659, 320], [512, 122], [365, 320]],
  ancho: 66, margen: 22,
  tramos: [{ deU: 0.12, aU: 1.4, margen: 20, suave: 0.02 }, { deU: 1.69, aU: 2.33, margen: 20, suave: 0.02 }, { deU: 2.56, aU: 3.45, margen: 20, suave: 0.02 }, { deU: 3.67, aU: 4.34, margen: 20, suave: 0.02 }, { deU: 4.56, aU: 5.45, margen: 20, suave: 0.02 }, { deU: 5.67, aU: 6.34, margen: 20, suave: 0.02 }, { deU: 6.56, aU: 7.45, margen: 20, suave: 0.02 }, { deU: 7.64, aU: 8.34, margen: 20, suave: 0.02 }, { deU: 8.56, aU: 9.45, margen: 20, suave: 0.02 }, { deU: 9.71, aU: 10.81, margen: 20, suave: 0.02 }],
  atajos: [[4.01, 5.91, 20, 'puente']],
  relieve: { arco: 'arcoVolcan', arcos: [0.14, 0.5, 0.82], filas: [], hitos: ['granFumarola', 'granFumarola'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 2.49, 0);
    turboEn(P, 6.5, 0);
    rampaEn(P, 2.23, 12); huecoEn(P, 2.39, 34);
    rampaEn(P, 8.17, 12); huecoEn(P, 8.33, 34);
    manchaEn(P, 1.38, 14, 11, 7, S_BARRO, ['#5a4a52', '#6a5a62', '#4a3a42'], 1); manchaEn(P, 3.04, -12, 11, 7, S_BARRO, ['#5a4a52', '#6a5a62', '#4a3a42'], 2); manchaEn(P, 4.69, 14, 11, 7, S_BARRO, ['#5a4a52', '#6a5a62', '#4a3a42'], 3); manchaEn(P, 6.34, -12, 11, 7, S_BARRO, ['#5a4a52', '#6a5a62', '#4a3a42'], 4); manchaEn(P, 7.94, 14, 11, 7, S_BARRO, ['#5a4a52', '#6a5a62', '#4a3a42'], 5); manchaEn(P, 9.65, -12, 11, 7, S_BARRO, ['#5a4a52', '#6a5a62', '#4a3a42'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.69); regalosEn(P, 4.99); regalosEn(P, 8.66);
    monedasPor(P, [[0.96, 5, 0], [2.75, 4, 0], [3.63, 5, -12], [4.51, 4, 0], [5.39, 4, 12], [6.27, 5, 0], [7.16, 4, -12], [8.92, 5, 12], [9.8, 4, 0]]);
    adornosPor(P, l, ['rocalava', 'fumarola', 'pcfuego', 'rocalava'], 0.4, 10.6, 0.6, 8, 16, 31);
    movilEn(P, l, 'rocalava', 3.19, 20, 4.14, 0.0, { r: 4.6 }); movilEn(P, l, 'rocalava', 6.19, 20, 4.6, 1.4, { r: 4.6 }); movilEn(P, l, 'rocalava', 9.3, 20, 5.06, 2.8, { r: 4.6 });
    for (const [u, lado, per, f] of [[2.73, -10, 3.2, 0], [5.49, 10, 3.4, 0.5], [7.1, 0, 3.6, 0.25], [9.9, -8, 3.3, 0.7]]) caidaEn(P, l, 'bomba', u, lado, per, f, { radio: 9, alto: 80 });
    cartelesPor(P, l, [[['SEMANA 47', 'DE CRUNCH'], 1.46, 24, '#22212c', '#ff7a1a'], [['NO HAY', 'BARANDILLA'], 2.81, -24, '#e63946', '#ffffff'], [['HORAS', 'EXTRA: SÍ'], 4.15, 24, '#22212c', '#ffcb3d'], [['PAGADAS: NO'], 5.49, -24, '#e63946', '#ffffff'], [['FECHA DE', 'SALIDA: AYER'], 6.84, 24, '#22212c', '#ff7a1a'], [['PASARELA', 'SIN SEGURO'], 7.89, -24, '#ffcb3d', '#22212c'], [['PREMIUM'], 9.53, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('nube', {
  lema: 'Saltos entre nubes. Tus datos ya los dimos por perdidos.',
  puntos: [[512, 98], [581, 134], [626, 208], [664, 257], [727, 264], [815, 265], [882, 305], [884, 381], [841, 456], [815, 512], [841, 568], [884, 643], [882, 719], [815, 759], [727, 760], [664, 767], [626, 816], [581, 890], [512, 926], [443, 890], [398, 816], [360, 767], [297, 760], [209, 759], [142, 719], [140, 643], [183, 568], [209, 512], [183, 456], [140, 381], [142, 305], [209, 265], [297, 264], [361, 257], [398, 208], [443, 134]],
  ancho: 66, margen: 5,
  tramos: [{ deU: 35.4, aU: 1.74, margen: 20, suave: 0.02 }, { deU: 1.56, aU: 4.4, margen: 20, suave: 0.02 }, { deU: 4.31, aU: 7.71, margen: 20, suave: 0.02 }, { deU: 7.61, aU: 10.39, margen: 20, suave: 0.02 }, { deU: 10.3, aU: 13.7, margen: 20, suave: 0.02 }, { deU: 13.61, aU: 16.44, margen: 20, suave: 0.02 }, { deU: 16.26, aU: 19.75, margen: 20, suave: 0.02 }, { deU: 19.56, aU: 22.4, margen: 20, suave: 0.02 }, { deU: 22.31, aU: 25.71, margen: 20, suave: 0.02 }, { deU: 25.62, aU: 28.39, margen: 20, suave: 0.02 }, { deU: 28.3, aU: 31.7, margen: 20, suave: 0.02 }, { deU: 31.61, aU: 34.44, margen: 20, suave: 0.02 }, { deU: 34.26, aU: 0.6, margen: 20, suave: 0.02 }],
  relieve: { arco: 'arcoNube', arcos: [0.18, 0.5, 0.82], filas: [], hitos: ['granRack', 'granRack'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 12.95, 0);
    turboEn(P, 24.8, 0);
    rampaEn(P, 8.36, 12); huecoEn(P, 9, 34);
    rampaEn(P, 20.44, 12); huecoEn(P, 21.08, 34);
    rampaEn(P, 32.51, 12); huecoEn(P, 33.13, 34);
    manchaEn(P, 3.29, 14, 8, 6, S_CHARCO, ['#ff3df0', '#22e3ff', '#1c1028'], 1); manchaEn(P, 10.01, -12, 8, 6, S_CHARCO, ['#ff3df0', '#22e3ff', '#1c1028'], 2); manchaEn(P, 15.14, 14, 8, 6, S_CHARCO, ['#ff3df0', '#22e3ff', '#1c1028'], 3); manchaEn(P, 22.08, -12, 8, 6, S_CHARCO, ['#ff3df0', '#22e3ff', '#1c1028'], 4); manchaEn(P, 27, 14, 8, 6, S_CHARCO, ['#ff3df0', '#22e3ff', '#1c1028'], 5); manchaEn(P, 34.17, -12, 8, 6, S_CHARCO, ['#ff3df0', '#22e3ff', '#1c1028'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 4.42); regalosEn(P, 16.33); regalosEn(P, 28.24);
    monedasPor(P, [[1.67, 5, 0], [11.35, 5, -12], [14.37, 4, 0], [17.66, 4, 12], [23.95, 4, -12], [27.18, 4, 0], [30.33, 5, 12]]);
    adornosPor(P, l, ['rack', 'nube', 'antena', 'nube', 'rack'], 0.4, 35.6, 0.55, 14, 20, 32, { r: 0, flota: 2 });
    cartelesPor(P, l, [[['SIN', 'BARANDILLA'], 3.6, 24, '#22212c', '#ff5cf0'], [['COPIA DE', 'SEGURIDAD: NO'], 7.56, -24, '#2f4fae', '#ffffff'], [['SUBIENDO', 'TUS DATOS'], 13.14, 24, '#22212c', '#22e3ff'], [['ESPACIO', 'LLENO'], 18, -24, '#e63946', '#ffffff'], [['CAÍDA', 'GRATIS'], 22.87, 24, '#ffcb3d', '#22212c'], [['ERROR 37'], 27.82, -24, '#2f4fae', '#ffffff'], [['PREMIUM'], 31.55, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

;
// Fans of Karts · EDICIÓN PREMIUM · MUNDO 4 (Selva, Distrito Hype, Castillo y la Torre del CEO): los trazados nuevos de la copa premium (pista-premium.js).
// Cada una lleva el paisaje, los adornos y los carteles de su pista normal; aquí van el trazado, los saltos, los atajos y dónde va cada cosa.
// Los números los sacó un generador a partir de los dibujos de los trazados: se pueden retocar a mano.
'use strict';

pistaPremium('selva', {
  lema: 'El bug más grande: la pista se muerde la cola. Cerrado como «funciona según lo previsto».',
  puntos: [[515, 892], [400, 880], [200, 880], [140, 760], [220, 640], [380, 640], [440, 520], [360, 400], [200, 380], [150, 250], [260, 140], [420, 170], [520, 300], [640, 420], [800, 400], [880, 280], [800, 150], [660, 170], [600, 300], [560, 520], [620, 700], [760, 700], [880, 780], [820, 900], [600, 900]],
  ancho: 62, margen: 24,
  tramos: [],
  atajos: [[3.99, 7.93, 22]],
  relieve: { arco: 'arcoSelva', arcos: [0.18, 0.5, 0.84], filas: [['helecho', 0.7, 0.73, 18, 8]], hitos: ['granSeta', 'granSeta'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 23.49, 0);
    turboEn(P, 14.66, 0);
    rampaEn(P, 11.28, 12); huecoEn(P, 11.52, 34);
    manchaEn(P, 2.28, 14, 12, 7, S_BARRO, ['#5a4028', '#6a4c30', '#4a3420'], 1); manchaEn(P, 6.67, -12, 12, 7, S_BARRO, ['#5a4028', '#6a4c30', '#4a3420'], 2); manchaEn(P, 10.8, 14, 12, 7, S_BARRO, ['#5a4028', '#6a4c30', '#4a3420'], 3); manchaEn(P, 15.25, -12, 12, 7, S_BARRO, ['#5a4028', '#6a4c30', '#4a3420'], 4); manchaEn(P, 18.76, 14, 12, 7, S_BARRO, ['#5a4028', '#6a4c30', '#4a3420'], 5); manchaEn(P, 22.79, -12, 12, 7, S_BARRO, ['#5a4028', '#6a4c30', '#4a3420'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 3.11); regalosEn(P, 12.09); regalosEn(P, 19.09);
    monedasPor(P, [[1.41, 5, 0], [5.89, 4, 0], [8.14, 5, -12], [10.37, 4, 0], [16.89, 4, -12], [20.81, 5, 12], [23.13, 4, 0]]);
    adornosPor(P, l, ['ceiba', 'helecho', 'seta', 'helecho', 'ceiba', 'seta'], 0.4, 24.6, 0.5, 10, 22, 33);
    movilEn(P, l, 'bicho', 7.06, 20, 3.78, 0.0, { r: 4.4, muerde: true }); movilEn(P, l, 'bicho', 13.49, 20, 4.2, 1.4, { r: 4.4, muerde: true }); movilEn(P, l, 'bicho', 21.84, 20, 4.62, 2.8, { r: 4.4, muerde: true });
    for (const [u, lado, per, f] of [[5.15, -10, 3.2, 0], [12.69, 10, 3.4, 0.5], [16.73, 0, 3.6, 0.25], [23.31, -8, 3.3, 0.7]]) caidaEn(P, l, 'coco', u, lado, per, f, { radio: 7 });
    cartelesPor(P, l, [[['BUGS', 'CONOCIDOS: 9.999'], 2.48, 24, '#22212c', '#5ef27a'], [['NO ES UN BUG', 'ES UNA FEATURE'], 6.04, -24, '#7c3aed', '#ffffff'], [['PARCHE', 'PREVISTO: NUNCA'], 9.49, 24, '#e63946', '#ffffff'], [['NO DAR DE', 'COMER AL BUG'], 12.69, -24, '#22212c', '#ffcb3d'], [['REPORTA', 'TU BUG'], 16.04, 24, '#2f4fae', '#ffffff'], [['¡MUERDEN!'], 19.1, -24, '#e63946', '#ffffff'], [['PREMIUM'], 22.46, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('hype', {
  lema: 'Dos autopistas que se cruzan. Como el tráiler y el juego: nunca coinciden.',
  puntos: [[443, 353], [512, 512], [684, 874], [844, 914], [914, 844], [874, 684], [512, 512], [150, 340], [110, 180], [180, 110], [340, 150]],
  ancho: 68, margen: 24,
  tramos: [],
  atajos: [[2.63, 5, 22]],
  relieve: { arco: 'arcoHype', arcos: [0.22, 0.5, 0.82], filas: [['farolaneon', 0.52, 0.62, 24, 10]], hitos: ['granHolograma', 'granHolograma'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 5.19, 0);
    turboEn(P, 10.45, 0);
    rampaEn(P, 1.41, 10); rampaEn(P, 1.6, 10);
    corrienteEn(P, 5.5, 0, 50, 30, 0, 50, ['#ff3df0', '#ffcb3d', '#22e3ff']);
    corrienteEn(P, 6.44, 0, 46, 30, 0, 50, ['#ff3df0', '#ffcb3d', '#22e3ff']);
    manchaEn(P, 1.13, 14, 9, 6, S_CHARCO, ['#3a2a5a', '#7a3aed', '#1c1028'], 1); manchaEn(P, 2.38, -12, 9, 6, S_CHARCO, ['#3a2a5a', '#7a3aed', '#1c1028'], 2); manchaEn(P, 5.29, 14, 9, 6, S_CHARCO, ['#3a2a5a', '#7a3aed', '#1c1028'], 3); manchaEn(P, 6.09, -12, 9, 6, S_CHARCO, ['#3a2a5a', '#7a3aed', '#1c1028'], 4); manchaEn(P, 7.29, 14, 9, 6, S_CHARCO, ['#3a2a5a', '#7a3aed', '#1c1028'], 5); manchaEn(P, 10.46, -12, 9, 6, S_CHARCO, ['#3a2a5a', '#7a3aed', '#1c1028'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.13); regalosEn(P, 5.32); regalosEn(P, 7.73);
    monedasPor(P, [[0.73, 5, 0], [1.98, 4, 0], [3.37, 5, -12], [5.5, 4, 12], [6.05, 5, 0], [6.6, 4, -12], [7.35, 4, 0], [9, 5, 12], [1.41, 1, 0], [1.6, 1, 0]]);
    adornosPor(P, l, ['farolaneon', 'holograma', 'arcade', 'farolaneon', 'papelera'], 0.4, 10.6, 0.5, 10, 20, 34);
    movilEn(P, l, 'coche', 2.6, 20, 3.6, 0.0, { r: 5.2, muerde: true }); movilEn(P, l, 'coche', 6, 20, 4, 1.4, { r: 5.2, muerde: true }); movilEn(P, l, 'coche', 9.03, 20, 4.4, 2.8, { r: 5.2, muerde: true });
    cartelesPor(P, l, [[['PREVENTA', 'YA'], 1.14, 24, '#ff3df0', '#ffffff'], [['GOTY 2031', '(PROMETIDO)'], 2.04, -24, '#22212c', '#ffcb3d'], [['TRÁILER', 'NO REPRESENT.'], 4.27, 24, '#22212c', '#22e3ff'], [['TREN DEL', 'HYPE'], 5.56, -24, '#ffcb3d', '#22212c'], [['DÍA 1:', 'PARCHE 80 GB'], 6.4, 24, '#e63946', '#ffffff'], [['RESERVA', 'Y REZA'], 7.56, -24, '#7c3aed', '#ffffff'], [['PREMIUM'], 9.2, 24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('castillo', {
  lema: 'Ahora con almenas. El puente levadizo sigue en el DLC.',
  puntos: [[894, 346], [870, 170], [640, 170], [620, 300], [400, 300], [380, 170], [150, 170], [150, 330], [150, 850], [380, 850], [400, 720], [620, 720], [640, 850], [870, 850]],
  ancho: 62, margen: 32,
  tramos: [],
  atajos: [[11.12, 13.25, 24]],
  relieve: { arco: 'arcoCastillo', arcos: [0.18, 0.5, 0.82], filas: [], hitos: ['granTorre', 'granTorre'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 13.2, 0);
    turboEn(P, 7.1, 0);
    rampaEn(P, 7.3, 12); huecoEn(P, 7.38, 34);
    manchaEn(P, 1.5, 14, 11, 7, S_BARRO, ['#6a5a4a', '#7a6a58', '#5a4a3a'], 1); manchaEn(P, 4.52, -12, 11, 7, S_BARRO, ['#6a5a4a', '#7a6a58', '#5a4a3a'], 2); manchaEn(P, 7.17, 14, 11, 7, S_BARRO, ['#6a5a4a', '#7a6a58', '#5a4a3a'], 3); manchaEn(P, 8.48, -12, 11, 7, S_BARRO, ['#6a5a4a', '#7a6a58', '#5a4a3a'], 4); manchaEn(P, 11.41, 14, 11, 7, S_BARRO, ['#6a5a4a', '#7a6a58', '#5a4a3a'], 5); manchaEn(P, 13.43, -12, 11, 7, S_BARRO, ['#6a5a4a', '#7a6a58', '#5a4a3a'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.93); regalosEn(P, 7.55); regalosEn(P, 12.07);
    monedasPor(P, [[0.91, 5, 0], [3.89, 4, 0], [5.56, 5, -12], [7.05, 4, 0], [8.38, 5, 0], [9.99, 4, -12], [11.51, 4, 0], [12.9, 5, 12], [13.53, 4, 0]]);
    adornosPor(P, l, ['torre', 'andamio', 'estandarte', 'andamio', 'estandarte', 'cono'], 0.4, 13.6, 0.55, 10, 22, 35);
    movilEn(P, l, 'caballero', 4.88, 18, 3.96, 0.0, { muerde: true, r: 3.2 }); movilEn(P, l, 'caballero', 8.28, 18, 4.4, 1.4, { muerde: true, r: 3.2 }); movilEn(P, l, 'caballero', 13.2, 18, 4.84, 2.8, { muerde: true, r: 3.2 });
    for (const [u, lado, per, f] of [[3.5, -10, 3.2, 0], [7.68, 10, 3.4, 0.5], [9.85, 0, 3.6, 0.25], [13.6, -8, 3.3, 0.7]]) caidaEn(P, l, 'pedrusco', u, lado, per, f, { radio: 9 });
    cartelesPor(P, l, [[['EN OBRAS', 'DESDE 2019'], 1.76, 24, '#ffcb3d', '#22212c'], [['ATAJO DEL', 'TORNEO'], 4.76, -24, '#8b5cf6', '#ffffff'], [['¡PIEDRAS!'], 7.18, 24, '#e63946', '#ffffff'], [['PARCHE 0.9', 'BETA'], 8.39, -24, '#22212c', '#ffcb3d'], [['PUENTE', 'EN DLC'], 11.05, 24, '#e63946', '#ffffff'], [['PREMIUM'], 13.28, -24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

pistaPremium('torre', {
  lema: 'Subes planta a planta hasta el CEO. Bajas en un segundo, como tu sueldo.',
  puntos: [[371, 887], [160, 880], [160, 680], [360, 680], [360, 480], [560, 480], [560, 280], [760, 280], [760, 120], [880, 120], [880, 400], [880, 880], [500, 880]],
  ancho: 64, margen: 6,
  tramos: [{ deU: 0.48, aU: 1.54, margen: 10, suave: 0.02 }, { deU: 1.5, aU: 2.53, margen: 10, suave: 0.02 }, { deU: 2.46, aU: 3.54, margen: 10, suave: 0.02 }, { deU: 3.47, aU: 4.51, margen: 10, suave: 0.02 }, { deU: 4.48, aU: 5.52, margen: 10, suave: 0.02 }, { deU: 5.49, aU: 6.54, margen: 10, suave: 0.02 }, { deU: 6.5, aU: 7.68, margen: 10, suave: 0.02 }, { deU: 7.39, aU: 9.32, margen: 10, suave: 0.02 }, { deU: 10.79, aU: 11.33, margen: 10, suave: 0.02 }],
  atajos: [[4.06, 5.92, 22, 'puente']],
  relieve: { arco: 'arcoTorre', arcos: [0.18, 0.5, 0.82], filas: [], hitos: ['granEstatua'] },
  pinta(P) {
    turboEn(P, 0.5, 0);
    turboEn(P, 9.36, 0);
    turboEn(P, 1.71, 0);
    rampaEn(P, 10.28, 12); huecoEn(P, 10.36, 34);
    rampaEn(P, 9.76, 12); huecoEn(P, 9.9, 34);
    manchaEn(P, 1.28, 14, 9, 6, S_CHARCO, ['#ffffff', '#e8ecf4', '#c3cbe0'], 1); manchaEn(P, 3.71, -12, 9, 6, S_CHARCO, ['#ffffff', '#e8ecf4', '#c3cbe0'], 2); manchaEn(P, 6.15, 14, 9, 6, S_CHARCO, ['#ffffff', '#e8ecf4', '#c3cbe0'], 3); manchaEn(P, 9.09, -12, 9, 6, S_CHARCO, ['#ffffff', '#e8ecf4', '#c3cbe0'], 4); manchaEn(P, 10.51, 14, 9, 6, S_CHARCO, ['#ffffff', '#e8ecf4', '#c3cbe0'], 5); manchaEn(P, 11.67, -12, 9, 6, S_CHARCO, ['#ffffff', '#e8ecf4', '#c3cbe0'], 6);
  },
  cosas(P) {
    const l = [];
    regalosEn(P, 1.71); regalosEn(P, 6.59); regalosEn(P, 10.69);
    monedasPor(P, [[0.71, 5, 0], [3.28, 4, 0], [4.58, 5, -12], [5.88, 4, 0], [7.23, 4, 12], [9.01, 5, 0], [10.53, 4, 0], [11.1, 5, 12], [11.79, 4, 0]]);
    adornosPor(P, l, ['clima', 'antena', 'clima', 'saco', 'estatua'], 0.4, 12.6, 0.7, 4, 6, 36, { r: 3.4 });
    movilEn(P, l, 'robot', 3.93, 20, 3.42, 0.0, { muerde: true, r: 3.2 }); movilEn(P, l, 'robot', 8.84, 20, 3.8, 1.4, { muerde: true, r: 3.2 }); movilEn(P, l, 'robot', 11.4, 20, 4.18, 2.8, { muerde: true, r: 3.2 });
    for (const [u, lado, per, f] of [[2.89, -10, 3.2, 0], [7.42, 10, 3.4, 0.5], [10.13, 0, 3.6, 0.25], [11.86, -8, 3.3, 0.7]]) caidaEn(P, l, 'saco', u, lado, per, f, { radio: 8 });
    cartelesPor(P, l, [[['PLANTA 100'], 1.55, 24, '#e63946', '#ffffff'], [['BONUS', 'ANUAL'], 3.85, -24, '#ffcb3d', '#22212c'], [['DESPIDOS', 'AQUÍ'], 6.17, 24, '#22212c', '#ff5c8a'], [['PASARELA', 'VIP'], 9.01, -24, '#ffcb3d', '#22212c'], [['TU DESPIDO', 'TE ESPERA'], 10.52, 24, '#e63946', '#ffffff'], [['PREMIUM'], 11.49, -24, '#ffcb3d', '#22212c']]);
    return l;
  },
});

;
// Fans of Karts · RELIEVE DE CADA PISTA: arcos que pasan por encima, un túnel (arcos muy seguidos), filas de adornos que hacen de pared
// a los lados y monumentos gigantes en el campo. Se añade a lo que ya pone cada pista (envuelve su `cosas`), así cada pista sigue en
// su archivo. Las posiciones de arcos y túneles van en fracción de vuelta (0–1) y se apartan solas de rampas y huecos.
'use strict';

const RELIEVE = {
  oficinas: { arco: 'arcoOficinas', arcos: [0.2, 0.5, 0.78], tunel: [0.6, 0.66], filas: [['archivador', 0.3, 0.38, 26, 12], ['fuente', 0.86, 0.94, 30, 12]], hitos: ['granPlanta', 'granPlanta'] },
  tutorial: { arco: 'arcoTutorial', arcos: [0.29, 0.72, 0.88], filas: [['zanahoria', 0.14, 0.19, 22, 14], ['zanahoria', 0.6, 0.65, 22, 14]], hitos: ['granZanahoria', 'granVaca', 'granZanahoria'] },
  playa: { arco: 'arcoPlaya', arcos: [0.18, 0.46, 0.8], filas: [['palmera', 0.24, 0.36, 30, 14], ['palmera', 0.62, 0.72, 30, 14]], hitos: ['granCastillo', 'granPalmera', 'granCastillo'] },
  parque: { arco: 'arcoParque', arcos: [0.12, 0.34, 0.56, 0.86], tunel: [0.68, 0.74], filas: [['globos', 0.4, 0.5, 26, 12]], hitos: ['granTiovivo', 'granTiovivo'] },
  centro: { arco: 'arcoCentro', arcos: [0.3, 0.62, 0.9], tunel: [0.4, 0.47], filas: [['maniqui', 0.7, 0.8, 18, 10], ['expositor', 0.12, 0.2, 22, 10]], hitos: ['granManiqui', 'granManiqui'] },
  desierto: { arco: 'arcoDesierto', arcos: [0.24, 0.52, 0.86], filas: [['cactus', 0.62, 0.74, 30, 16]], hitos: ['granCactus', 'granCraneo', 'granCactus'] },
  cementerio: { arco: 'arcoCementerio', arcos: [0.06, 0.42, 0.8], filas: [['lapida', 0.5, 0.58, 18, 10], ['cruz', 0.66, 0.72, 18, 10]], hitos: ['granLapida', 'granLapida'] },
  minas: { arco: 'arcoMinas', arcos: [0.62, 0.9], tunel: [0.3, 0.42], filas: [['gema', 0.72, 0.8, 22, 8]], hitos: ['granGema', 'granGema'] },
  estadio: { arco: 'arcoEstadio', arcos: [0.12, 0.5, 0.74, 0.9], filas: [['foco', 0.2, 0.32, 40, 14], ['altavoz', 0.56, 0.66, 26, 10]], hitos: ['granCopa'] },
  nieve: { arco: 'arcoNieve', arcos: [0.1, 0.72, 0.9], tunel: [0.3, 0.38], filas: [['pino', 0.76, 0.86, 22, 12], ['pino', 0.02, 0.08, 22, 12]], hitos: ['granMuneco', 'granPino', 'granMuneco'] },
  fosa: { arco: 'arcoFosa', arcos: [0.12, 0.56, 0.86], tunel: [0.66, 0.72], filas: [['alga', 0.2, 0.3, 18, 10], ['coral', 0.74, 0.82, 22, 10]], hitos: ['granAncla', 'granCofre'] },
  volcan: { arco: 'arcoVolcan', arcos: [0.06, 0.48, 0.88], tunel: [0.22, 0.28], hitos: ['granFumarola', 'granFumarola'] },
  nube: { arco: 'arcoNube', arcos: [0.12, 0.46, 0.92], hitos: ['granRack', 'granRack'] },
  selva: { arco: 'arcoSelva', arcos: [0.06, 0.4, 0.86], tunel: [0.56, 0.64], filas: [['ceiba', 0.12, 0.22, 34, 14], ['helecho', 0.44, 0.52, 18, 8]], hitos: ['granSeta', 'granSeta'] },
  hype: { arco: 'arcoHype', arcos: [0.06, 0.3, 0.8], tunel: [0.44, 0.5], filas: [['farolaneon', 0.12, 0.26, 24, 10], ['farolaneon', 0.84, 0.94, 24, 10]], hitos: ['granHolograma', 'granHolograma'] },
  castillo: { arco: 'arcoCastillo', arcos: [0.04, 0.5, 0.92], tunel: [0.25, 0.31], filas: [['estandarte', 0.36, 0.46, 24, 8]], hitos: ['granTorre', 'granTorre'] },
  torre: { arco: 'arcoTorre', arcos: [0.22, 0.52, 0.94], hitos: ['granEstatua'] },
};

// ¿se puede poner un arco en f? Ni sobre una rampa o un hueco, ni donde la pista es más ancha que el arco
function arcoCabe(P, f, fig) {
  for (let d = -40; d <= 40; d += 4) {
    const p = enVia(P, f + d / P.largo), s = supEn(P, p.x, p.y);
    if (s === S_RAMPA || s === S_VACIO) return false;
    if (p.ancho / 2 + 3 > fig.def.medio - 6) return false;
  }
  return true;
}
function arcoEn(P, l, id, f) {
  const fig = figCosa(id);
  for (const ff of [f, f + 0.02, f - 0.02, f + 0.04]) if (arcoCabe(P, ff, fig)) { const p = enVia(P, ff); l.push({ x: p.x, y: p.y, fig, r: 0, dmin: CAM_ATRAS + 9 }); return true; }
  return false;
}
// filas de adornos iguales a los dos lados, cada `paso` unidades, a `d` del borde: hacen de pared
function filaEn(P, l, id, f0, f1, paso, d) {
  for (let s = f0 * P.largo; s < f1 * P.largo; s += paso) for (const lado of [-1, 1]) {
    const f = s / P.largo, v = enVia(P, f), p = enVia(P, f, lado * (v.ancho / 2 + d));
    if (supEn(P, p.x, p.y) === S_PISTA || estorbaAtajo(P, p)) continue;
    l.push({ x: p.x, y: p.y, fig: figCosa(id), r: 3.4, flota: 0, fase: 0 });
  }
}
// monumentos: se buscan sitios lejos de la pista (en el campo de dentro o de fuera), separados entre sí
function hitosEn(P, l, ids) {
  const sitios = [], az = azarDe(P.N * 7 + 1);
  for (const id of ids) {
    const fig = figCosa(id), R = fig.def.medio;
    let mejor = null, nota = -1;
    for (let k = 0; k < 220; k++) {
      const x = 60 + az() * 904, y = 60 + az() * 904;
      let dmin = 1e9;
      for (const v of P.via) { const d = Math.hypot(v.x - x, v.y - y) - v.ancho / 2; if (d < dmin) dmin = d; }
      if (dmin < R + 26 || dmin > R + 90 || estorbaAtajo(P, { x, y })) continue;     // ni encima de la pista (o de un atajo) ni tan lejos que no se vea
      let lejos = 1e9; for (const s of sitios) lejos = Math.min(lejos, Math.hypot(s.x - x, s.y - y));
      const n = Math.min(lejos, 600) - dmin * 0.5;
      if (n > nota) { nota = n; mejor = { x, y }; }
    }
    if (mejor) { sitios.push(mejor); l.push({ x: mejor.x, y: mejor.y, fig, r: R * 0.55, flota: 0, fase: 0 }); }
  }
}
// las cuestas de cada pista (alto de las colinas en unidades y cuántas hay en una vuelta): solo cambian cómo se ve el horizonte
const COLINAS = { oficinas: [2, 3, 7], playa: [6, 2, 5], parque: [8, 3, 7], centro: [3, 4, 9], desierto: [11, 3, 5], cementerio: [6, 2, 6], minas: [5, 4, 7],
  estadio: [2, 2, 4], nieve: [11, 2, 6], fosa: [7, 3, 5], volcan: [9, 2, 7], nube: [6, 3, 8], selva: [8, 4, 6], hype: [6, 3, 7], castillo: [7, 2, 5], torre: [4, 3, 6] };
for (const def of PISTAS) {
  const C = COLINAS[def.base || def.id]; if (C) def.colinas = { a: C[0], n1: C[1], n2: C[2], p1: def.id.length, p2: def.id.charCodeAt(0) / 10 };
  const R = def.relieve || RELIEVE[def.id]; if (!R) continue;      // las premium traen el suyo (pista-premium-*.js)
  const original = def.cosas;
  def.cosas = P => {
    const l = original ? original(P) : [];
    for (const f of R.arcos || []) arcoEn(P, l, R.arco, f);
    if (R.tunel) for (let s = R.tunel[0] * P.largo; s < R.tunel[1] * P.largo; s += 26) arcoEn(P, l, R.arco, s / P.largo);
    for (const [id, f0, f1, paso, d] of R.filas || []) filaEn(P, l, id, f0, f1, paso, d);
    hitosEn(P, l, R.hitos || []);
    return l;
  };
}

;
// Fans of Karts · AMBIENTE DE CADA PISTA: lo que hace que cada una se sienta distinta al jugarla, no solo al verla.
//   fisica: agarre (menos = patina), vel (velocidad punta), gravedad (menos = saltos que flotan) y viento (empuja de lado, a rachas)
//   ambiente: lo que se ve por encima de la escena (nieve, lluvia, burbujas, ceniza, hojas, confeti…) y el tinte (oscuro, agua, calor)
// Todo se pinta en la pantalla pequeña, encima del mundo y debajo del marcador.
'use strict';

const AMBIENTE = {
  tutorial: { ambiente: [] },
  oficinas: { ambiente: ['papeles'] },
  playa: { fisica: { agarre: 0.9 }, ambiente: ['gaviotas', 'brillos'] },
  parque: { ambiente: ['confeti'] },
  centro: { fisica: { agarre: 0.9 }, ambiente: ['destellos'] },
  desierto: { fisica: { agarre: 0.85, vel: 1.05 }, ambiente: ['arena', 'calor'] },
  cementerio: { ambiente: ['luciernagas'] },
  minas: { ambiente: ['polvo', 'oscuro'] },
  estadio: { ambiente: ['flashes', 'confeti'] },
  nieve: { fisica: { agarre: 0.62 }, ambiente: ['nieve'] },
  fosa: { fisica: { gravedad: 0.42, vel: 0.95 }, ambiente: ['agua', 'burbujas'] },
  volcan: { ambiente: ['ceniza', 'calor'] },
  nube: { fisica: { gravedad: 0.8 }, ambiente: ['nubecillas'] },
  selva: { fisica: { agarre: 0.9 }, ambiente: ['hojas'] },
  hype: { fisica: { agarre: 0.8 }, ambiente: ['lluvia'] },
  castillo: { ambiente: ['petalos'] },
  torre: { fisica: { viento: 24 }, ambiente: ['viento'] },
};
for (const def of PISTAS) { const A = AMBIENTE[def.base || def.id]; if (A) { def.fisica = A.fisica; def.ambiente = A.ambiente; } }

// el viento de la azotea: sopla siempre hacia el mismo lado del mapa, con rachas
function soplaViento(k, P, fuerza, dt) {
  const s = fuerza * (0.45 + 0.55 * Math.max(0, Math.sin(CARRERA.reloj * 0.8))), nx = k.x + 0.6 * s * dt, ny = k.y + 0.8 * s * dt;
  if (!ES_MURO(supEn(P, nx, ny))) { k.x = nx; k.y = ny; }
}

// ---------- lo que se pinta encima ----------
const az1 = i => ruido(i * 7 + 3, i * 13 + 1), az2 = i => ruido(i * 11 + 5, i * 3 + 9);      // dos números fijos (0–1) para cada partícula
const giro = v => ((v % 1) + 1) % 1;
let OSCURO = null;
function capaOscura() {     // la mina: todo a oscuras salvo lo que ilumina el faro del kart (con puntitos, como el resto)
  if (OSCURO) return OSCURO;
  const [c, x] = lienzo(PW, PH), img = x.createImageData(PW, PH), px = new Uint32Array(img.data.buffer), negro = u32('#0c0810');
  for (let y = 0; y < PH; y++) for (let i = 0; i < PW; i++) {
    const dx = (i - PW / 2) / 120, dy = (y - 112) / 70, d = Math.sqrt(dx * dx + dy * dy), n = limita((d - 0.45) * 26, 0, 15);
    if (BAYER[((y & 3) << 2) | (i & 3)] < n) px[y * PW + i] = negro;
  }
  x.putImageData(img, 0, 0);
  return (OSCURO = c);
}
// el aire de cada pista (ambiente en su definición): partículas y velos que se pintan encima de todo. Cada tipo: (t = el reloj, cielo = dónde acaba el cielo, tipo)
const puntoAmb = (x, y, w, h, c) => { lx.fillStyle = c; lx.fillRect(Math.round(x), Math.round(y), w, h); };
const AIRE = {
  oscuro: (t, cielo, tipo) => { lx.globalAlpha = 0.7; lx.drawImage(capaOscura(), 0, 0); lx.globalAlpha = 1; },
  agua: (t, cielo, tipo) => { lx.fillStyle = 'rgba(40,110,200,0.16)'; lx.fillRect(0, 0, PW, PH); for (let i = 0; i < 6; i++) { const x = giro(az1(i) + t * 0.03 * (i & 1 ? 1 : -1)) * (PW + 60) - 30; lx.fillStyle = 'rgba(200,240,255,0.08)'; lx.beginPath(); lx.moveTo(x, 0); lx.lineTo(x + 10, 0); lx.lineTo(x + 40, PH); lx.lineTo(x + 24, PH); lx.fill(); } },
  calor: (t, cielo, tipo) => { lx.fillStyle = `rgba(255,110,30,${0.05 + 0.03 * Math.sin(t * 3)})`; lx.fillRect(0, 0, PW, PH); },
  nieve: (t, cielo, tipo) => { for (let i = 0; i < 70; i++) puntoAmb(giro(az1(i) + t * 0.02 + Math.sin(t + i) * 0.01) * PW, giro(az2(i) + t * (0.12 + az1(i) * 0.1)) * PH, i % 5 ? 1 : 2, i % 5 ? 1 : 2, '#ffffff'); },
  lluvia: (t, cielo, tipo) => { for (let i = 0; i < 60; i++) { const x = giro(az1(i) - t * 0.4) * PW, y = giro(az2(i) + t * 1.6) * PH; lx.fillStyle = 'rgba(180,200,255,0.55)'; lx.fillRect(Math.round(x), Math.round(y), 1, 5); } },
  burbujas: (t, cielo, tipo) => { for (let i = 0; i < 26; i++) { const x = giro(az1(i) + Math.sin(t * 2 + i) * 0.01) * PW, y = PH - giro(az2(i) + t * (0.08 + az1(i) * 0.08)) * PH; lx.strokeStyle = 'rgba(210,245,255,0.7)'; lx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, i % 3 ? 2 : 3, i % 3 ? 2 : 3); } },
  ceniza: (t, cielo, tipo) => { for (let i = 0; i < 50; i++) { if (i % 3) puntoAmb(giro(az1(i) + t * 0.03) * PW, giro(az2(i) + t * 0.1) * PH, 1, 1, '#8a7a82'); else puntoAmb(giro(az1(i) - t * 0.02) * PW, PH - giro(az2(i) + t * 0.18) * PH, 1, 1, (t * 8 + i) % 2 < 1 ? '#ffcb3d' : '#ff7a1a'); } },
  hojas: (t, cielo, tipo) => { for (let i = 0; i < 22; i++) puntoAmb(giro(az1(i) + Math.sin(t * 1.5 + i) * 0.03) * PW, giro(az2(i) + t * 0.09) * PH, 2, 1 + ((t * 4 + i) & 1), i & 1 ? '#5aa83a' : '#c08a3a'); },
  petalos: (t, cielo, tipo) => { for (let i = 0; i < 22; i++) puntoAmb(giro(az1(i) + t * 0.05 + Math.sin(t * 2 + i) * 0.02) * PW, giro(az2(i) + t * 0.08) * PH, 2, 1, i & 1 ? '#ff9ad0' : '#ffe14d'); },
  confeti: (t, cielo, tipo) => { for (let i = 0; i < 34; i++) puntoAmb(giro(az1(i) + Math.sin(t * 3 + i) * 0.015) * PW, giro(az2(i) + t * (0.1 + az1(i) * 0.08)) * cielo * 1.6, 2, 1 + ((t * 6 + i) & 1), ['#ff5c8a', '#ffe14d', '#22e3ff', '#5ef27a', '#c35cff'][i % 5]); },
  papeles: (t, cielo, tipo) => { for (let i = 0; i < 10; i++) puntoAmb(giro(az1(i) + t * 0.06) * PW, giro(az2(i) + t * 0.05 + Math.sin(t + i) * 0.02) * PH, 3, 2, '#f4f4f8'); },
  arena: (t, cielo, tipo) => { for (let i = 0; i < 40; i++) { lx.fillStyle = 'rgba(240,200,140,0.5)'; lx.fillRect(Math.round(giro(az1(i) + t * 0.7) * PW), Math.round(az2(i) * PH), 4 + (i % 4), 1); } },
  viento: (t, cielo, tipo) => { for (let i = 0; i < 18; i++) { const r = Math.max(0, Math.sin(CARRERA.reloj * 0.8)); if (r < 0.3) break; lx.fillStyle = `rgba(255,255,255,${0.25 + r * 0.35})`; lx.fillRect(Math.round(giro(az1(i) + t * 1.4) * (PW + 40) - 20), Math.round(az2(i) * PH), 10 + (i % 3) * 6, 1); } },
  polvo: (t, cielo, tipo) => { for (let i = 0; i < 24; i++) puntoAmb(giro(az1(i) + Math.sin(t * 0.5 + i) * 0.02) * PW, giro(az2(i) + t * 0.02) * PH, 1, 1, '#b8a890'); },
  luciernagas: (t, cielo, tipo) => { for (let i = 0; i < 18; i++) { if (Math.sin(t * 3 + i * 2.3) < 0.2) continue; puntoAmb(giro(az1(i) + Math.sin(t * 0.7 + i) * 0.04) * PW, cielo + giro(az2(i) + Math.cos(t * 0.6 + i) * 0.05) * (PH - cielo) * 0.7, 1, 1, '#c8ff8a'); } },
  mariposas: (t, cielo, tipo) => { for (let i = 0; i < 8; i++) { const x = giro(az1(i) + t * 0.03 + Math.sin(t + i) * 0.03) * PW, y = cielo - 8 + giro(az2(i) + Math.sin(t * 0.8 + i) * 0.06) * 60, a = (t * 10 + i) & 1; puntoAmb(x - 1 - a, y, 1, 2, ['#ffcb3d', '#ff9ad0', '#22e3ff'][i % 3]); puntoAmb(x + 1 + a, y, 1, 2, ['#ffcb3d', '#ff9ad0', '#22e3ff'][i % 3]); puntoAmb(x, y, 1, 2, '#2b2d3a'); } },
  gaviotas: (t, cielo, tipo) => { for (let i = 0; i < 4; i++) { const x = giro(az1(i) + t * 0.025) * (PW + 40) - 20, y = 10 + az2(i) * (cielo - 20) + Math.sin(t * 2 + i) * 2, a = (t * 4 + i) & 1; puntoAmb(x - 3, y + a, 3, 1, '#2a3a5a'); puntoAmb(x, y + 1, 1, 1, '#2a3a5a'); puntoAmb(x + 1, y + a, 3, 1, '#2a3a5a'); } },
  brillos: (t, cielo, tipo) => { for (let i = 0; i < 14; i++) { if (Math.sin(t * 5 + i * 1.7) < 0.75) continue; const x = az1(i + Math.floor(t * 0.5 + i) * 31) * PW, y = tipo === 'brillos' ? cielo - 12 + az2(i) * 10 : cielo + az2(i + Math.floor(t)) * (PH - cielo); puntoAmb(x, y, 1, 1, '#ffffff'); puntoAmb(x - 1, y, 3, 1, 'rgba(255,255,255,0.5)'); puntoAmb(x, y - 1, 1, 3, 'rgba(255,255,255,0.5)'); } },
  destellos: (t, cielo, tipo) => { for (let i = 0; i < 14; i++) { if (Math.sin(t * 5 + i * 1.7) < 0.75) continue; const x = az1(i + Math.floor(t * 0.5 + i) * 31) * PW, y = tipo === 'brillos' ? cielo - 12 + az2(i) * 10 : cielo + az2(i + Math.floor(t)) * (PH - cielo); puntoAmb(x, y, 1, 1, '#ffffff'); puntoAmb(x - 1, y, 3, 1, 'rgba(255,255,255,0.5)'); puntoAmb(x, y - 1, 1, 3, 'rgba(255,255,255,0.5)'); } },
  flashes: (t, cielo, tipo) => { for (let i = 0; i < 6; i++) { if (Math.sin(t * 7 + i * 3.1) < 0.9) continue; puntoAmb(az1(i + Math.floor(t * 2) * 17) * PW, cielo - 22 + az2(i + Math.floor(t * 2)) * 20, 2, 2, '#ffffff'); } },
  nubecillas: (t, cielo, tipo) => { for (let i = 0; i < 5; i++) { const x = giro(az1(i) - t * 0.25) * (PW + 120) - 60, y = cielo + 10 + az2(i) * 30; lx.fillStyle = 'rgba(255,255,255,0.35)'; lx.fillRect(Math.round(x), Math.round(y), 30, 4); lx.fillRect(Math.round(x) + 6, Math.round(y) - 3, 16, 3); } },
};
function pintaAmbiente(P, dt) {
  const A = P.def.ambiente; if (!A) return;
  for (const tipo of A) { const pinta = AIRE[tipo]; if (pinta) pinta(RELOJ, HZV, tipo); }
}

;
// Fans of Karts (prototipo) · LA ESCENA: pinta lo que hay de pie sobre la pista en este instante (adornos, carteles, monedas, regalos,
// karts, Nerfs y Parches), cada cosa en su sitio y a su tamaño. La cámara va detrás del kart del jugador y tarda un pelín en girar.
'use strict';

function pintaCosa(c, sx, sy, e, d) {
  if (c.dmin && d < c.dmin) return;      // el arco de meta, al pasar por debajo, no tapa la pantalla
  if (c.soloAbajo && CAPA_VISTA !== 'abajo') return;      // el puente visto desde abajo (desde encima se pisa, no se ve)
  if (c.cartel) {
    // de cerca, a cuadraditos; de lejos se suaviza para que las letras no se deshagan
    const s = c.cartel, f = e / BASE_CARTEL, w = Math.round(s.w * f), h = Math.round(s.h * f);
    if (h >= 3) { lx.imageSmoothingEnabled = f < 0.95; lx.drawImage(s.c, Math.round(sx - w / 2), Math.round(sy - h), w, h); lx.imageSmoothingEnabled = false; }
    return;
  }
  if (c.cae) { pintaCaida(c, sx, sy, e); return; }
  if (c.baila) { pintaVaca(c, sx, sy, e); return; }      // la MechaVaca mascota (bichos.js)
  const fl = c.flota ? (c.flota + Math.sin(RELOJ * 2.2 + c.fase) * 1.2) * e : 0;
  if (c.r && e > 0.5) pintaSombra(sx, sy, c.fig.def.medio * 1.5 * e);
  c.fig.pinta(lx, Math.round(sx), Math.round(sy - fl), e, BASE_COSA, 0);
}
function pintaMoneda(m, sx, sy, e) {
  if (e > 0.5) pintaSombra(sx, sy, 4.5 * e);
  figCosa('moneda').pinta(lx, Math.round(sx), Math.round(sy - (1.6 + Math.sin(RELOJ * 4 + m.fase) * 0.7) * e), e, BASE_COSA, RELOJ * 3.2 + m.fase);
}
function pintaRegalo(c, sx, sy, e) {
  if (e > 0.5) pintaSombra(sx, sy, 6 * e);
  figCosa(envoltorio() + c.col).pinta(lx, Math.round(sx), Math.round(sy - (2.4 + Math.sin(RELOJ * 3 + c.fase) * 1.1) * e), e, BASE_COSA, 0);
}
function pintaSuelto(o, sx, sy, e) {   // un Nerf volando o un Parche en el suelo
  if (o.pinta) { o.pinta(o, sx, sy, e); return; }      // los nuevos con su propio dibujo (objetos-2.js)
  if (e > 0.5) pintaSombra(sx, sy, 5 * e);
  figCosa(o.tipo).pinta(lx, Math.round(sx), Math.round(sy - (o.alto || 0) * e), e, BASE_COSA, RELOJ * (o.tipo === 'nerf' ? 9 : 2.4) + o.fase);
}
// un kart con todo lo suyo, en este orden: el lag, el kart, el bot y el martillo (objetos-2.js), y el tren, el imán y el escudo (efectos-objetos.js)
function pintaKart(k, sx, sy, e) {
  pintaLagDelKart(k, sx, sy, e);
  pintaKartBase(k, sx, sy, e);
  pintaExtrasDelKart(k, sx, sy, e);
  pintaEfectosEncima(k, sx, sy, e);
}
function pintaKartBase(k, sx, sy, e) {
  if (k.tInmune > 0 && k.estado === 'normal' && ((RELOJ * 15) & 1)) return;             // parpadea mientras no se le puede dar
  const ee = e * k.tam, alza = alzaPuente(k);
  if (alza === null) return;      // va por debajo del puente y lo miras desde arriba
  if (alza) sy -= alza * e;
  if (k.estado !== 'cae') pintaSombra(sx, sy, 11.5 * ee * (1 - Math.min(0.45, k.z * 0.02)));
  const rel = k.angVis - Math.atan2(k.y - CAM.y, k.x - CAM.x);
  k.fig.pinta(lx, Math.round(sx), Math.round(sy - k.z * e), ee, BASE_KART, -rel);
  // lo que lleva encima: el cono de «en mantenimiento», el reloj de la cola o el dron que lo devuelve a la pista
  const arriba = sy - (k.z + 17 * k.tam) * e;
  if (k.estado === 'parado') figCosa('cono').pinta(lx, Math.round(sx), Math.round(arriba), e * 0.8, BASE_COSA, 0);
  else if (k.tCola > 0) figCosa('reloj').pinta(lx, Math.round(sx), Math.round(arriba), e * 0.8, BASE_COSA, RELOJ * 5);
  else if (k.tDron > 0) figCosa('dron').pinta(lx, Math.round(sx), Math.round(arriba + 4 * e), e, BASE_COSA, 0);
  // el nombre del que va justo delante del jugador (para saber a quién se persigue)
  if (e > 0.9 && e < 2.8 && k.puesto === CARRERA.jugador.puesto - 1 && k.estado === 'normal' && CARRERA.estado === 'corre') enUI(f => mini(lx, k.nombre || k.piloto.corto, Math.round(sx * f), Math.round(arriba * f - 7), '#ffffff', '#1c1028', 'centro'));
}

// ---------- la cámara: detrás del jugador; sigue su giro con un poco de retraso y se abre en los derrapes ----------
const VISTA = { ang: 0, listo: false };
function sigueCamara(k, dt) {
  const meta = k.ang - k.derrape * 0.16;
  if (!VISTA.listo) { VISTA.ang = meta; VISTA.listo = true; VISTA.hz = HZ; }
  VISTA.ang += difAng(VISTA.ang, meta) * Math.min(1, dt * (k.estado === 'trompo' ? 3 : 9));
  ponCamara(k.x - Math.cos(VISTA.ang) * CAM_ATRAS, k.y - Math.sin(VISTA.ang) * CAM_ATRAS, VISTA.ang);
  // las cuestas: si la pista de delante sube más que la de aquí, el horizonte sube (y al revés). Solo se ve: el suelo sigue siendo un plano.
  const P = PISTA, f = k.idx / P.N, aqui = pendiente(P, f), alante = (pendiente(P, f + 60 / P.largo) + pendiente(P, f + 120 / P.largo)) / 2;
  VISTA.hz = (VISTA.hz === undefined ? HZ : VISTA.hz) + (HZ - (alante - aqui) * FOCO * 1.6 - (VISTA.hz === undefined ? HZ : VISTA.hz)) * Math.min(1, dt * 4);
  HZV = limita(Math.round(VISTA.hz), HZ - 14, HZ + 12);
}
// la altura de la pista en un punto de la vuelta (colinas suaves; cada pista dice cuántas y cómo de altas) y su pendiente
function alturaPista(P, f) { const c = P.def.colinas, b = P.puente ? alturaPuente(P, f) : 0; if (!c) return b; return b + c.a * (0.6 * Math.sin(TAU * f * c.n1 + c.p1) + 0.4 * Math.sin(TAU * f * c.n2 + c.p2)); }
function pendiente(P, f) { const d = 8 / P.largo; return (alturaPista(P, f + d) - alturaPista(P, f - d)) / 16; }

// ---------- todo lo que se ve en la carrera ----------
function pintaCarrera(P, C) {
  puenteAntesDePintar(P, C.jugador);      // el suelo del cruce según el piso del jugador (puente.js)
  pintaMundo(P, RELOJ);
  pintaVoladores(P);
  for (const c of P.cosas) apunta(c.x, c.y, pintaCosa, c, c.fig ? c.fig.def.medio : 20);
  for (const m of P.monedas) if (m.t <= 0) apunta(m.x, m.y, pintaMoneda, m, 4);
  for (const c of P.regalos) if (c.t <= 0) apunta(c.x, c.y, pintaRegalo, c, 5);
  for (const o of C.sueltos) apunta(o.x, o.y, pintaSuelto, o, 5);
  for (const k of C.karts) apunta(k.x, k.y, pintaKart, k, 10);
  if (C.fantasmas && C.fantasmas.length) pintaFantasmas(C);
  apuntaMariposas(P, C.karts);      // bichos.js      // la contrarreloj (crono.js)
  pintaVistos();
  pintaChispas();
  modoUI();
}

;
// Fans Of Karts · dominio · el objeto único del dominio (KD): cada archivo de js/dominio/ cuelga de él sus reglas. Va el primero.
'use strict';
const KD = {};

;
// Fans Of Karts · dominio · PREMIOS: lo que paga una carrera o una copa y en qué nivel del pase estás. Puro: recibe las cifras (la tabla KECO de js/economia.js)
// y devuelve números; no toca la partida (SAVE), ni el reloj, ni el azar, ni la pantalla. Quien lo llama cobra y avisa.
'use strict';
KD.premios = Object.freeze({
  // el oro y la XP del pase de una carrera. `llegada` = { puesto, monedas }; `modo` = { crono, pvp }; `dif` = 0, 1 o 2 (becario, empleado, CEO)
  pagoDeCarrera(llegada, modo, dif, vip, tabla) {
    const mult = modo.crono ? 1 : tabla.multNivel[dif] * (vip ? tabla.vipOro : 1);
    const base = modo.crono ? tabla.oroCrono : tabla.oroPuesto[llegada.puesto - 1] || tabla.oroDemas;
    const xp = modo.crono ? tabla.xpCrono : modo.pvp ? tabla.xpPvp : tabla.xpPuesto[llegada.puesto - 1] || tabla.xpDemas;
    return { oro: Math.round((base + llegada.monedas * tabla.oroMoneda) * mult), xp };
  },
  // el oro por quedar 1.º, 2.º o 3.º en una copa (0 si no hay premio)
  oroDeCopa(puesto, dif, vip, tabla) {
    if (puesto > 3) return 0;
    return Math.round(tabla.oroCopa[puesto - 1] * tabla.multNivel[dif] * (vip ? tabla.vipOro : 1));
  },
  // el nivel del pase con la XP que llevas (de 0 al máximo)
  nivelDePase(xp, xpPorNivel, maximo) { return Math.min(maximo, Math.floor(xp / xpPorNivel)); },
  // los cosméticos que dan las copas ganadas en nivel CEO: una, dos o cuatro copas
  premiosEjecutivos(copas) {
    const l = [];
    if (copas >= 1) l.push('kart-silla');
    if (copas >= 2) l.push('skin-ceo-bunny');
    if (copas >= 4) l.push('ruedas-oro', 'humo-oro');
    return l;
  },
});

;
// Fans Of Karts · dominio · CARRERA: el orden de los puestos, los puntos de una copa y qué objeto toca en la ruleta. Puro: sin azar (se le da el número),
// sin reloj ni pantalla. js/carrera.js, js/objetos.js y js/copa.js lo usan.
'use strict';
KD.carrera = Object.freeze({
  // el orden de los puestos: antes los que ya han llegado (por orden de llegada) y luego los demás, por lo que han avanzado
  comparaPuestos(a, b) { return (a.puestoFinal || 99) - (b.puestoFinal || 99) || b.avance - a.avance; },
  // el orden final: como arriba, pero los que se han ido van detrás de los que siguen
  comparaFinal(a, b) { return (a.puestoFinal || 99) - (b.puestoFinal || 99) || (a.ido ? 1 : 0) - (b.ido ? 1 : 0) || b.avance - a.avance; },
  // los puntos de una copa para el puesto dado (1 = primero)
  puntosDeCopa(puesto, tabla) { return tabla[puesto - 1] || 0; },
  // la columna de la ruleta que toca según el puesto: 0 = 1.º y 2.º, 1 = 3.º a 5.º, 2 = 6.º a 8.º
  columnaDeRuleta(puesto) { return puesto <= 2 ? 0 : puesto <= 5 ? 1 : 2; },
  // el objeto que sale con `r` entre 0 y 1: más peso a los mejores objetos cuanto más atrás vas
  sorteaObjeto(puesto, ids, reparto, r) {
    const col = KD.carrera.columnaDeRuleta(puesto);
    let resto = r * ids.reduce((t, id) => t + reparto[id][col], 0);
    for (const id of ids) { resto -= reparto[id][col]; if (resto < 0) return id; }
    return 'hotfix';
  },
});

;
// Fans Of Karts · dominio · FÍSICA (primera tanda, ADR 048 opción B): acelerar y frenar, el volante y el bote, el derrape con su miniturbo y el salto.
// Cambian el kart en su sitio (sin crear objetos por paso) y lo que no es suyo les llega por `puertos`: aj (las cifras de ajustes.js), suena(k, nombre, n),
// malTerreno(sup) y gravedad (el multiplicador de la pista). Sin azar, reloj, pista ni pantalla. kart.js (mueveKart) les da los puertos reales.
'use strict';
KD.fisica = Object.freeze({
  // v se acerca a `meta` en pasos de `paso` sin pasarse
  acerca(v, meta, paso) { return v < meta ? Math.min(meta, v + paso) : Math.max(meta, v - paso); },
  // acelerar y frenar según el estado del kart y los mandos c; vmax ya viene con suelo, turbo y golpes
  acelera(k, c, vmax, turbo, enSuelo, sup, dt, puertos) {
    const aj = puertos.aj, acerca = KD.fisica.acerca;
    if (k.estado === 'parado') k.v = acerca(k.v, 0, 320 * dt);
    else if (k.estado === 'trompo') k.v = Math.max(Math.min(k.v, 14), k.v - 150 * dt);
    else if (c.freno && enSuelo) k.v = k.v > 0 ? Math.max(0, k.v - aj.freno * dt) : Math.max(-aj.atras, k.v - 70 * dt);
    else if (c.gas) { if (k.v < vmax) k.v = Math.min(vmax, k.v + (turbo ? aj.turboAcel : k.acel * (1.08 - 0.8 * Math.max(0, k.v) / vmax)) * dt); }
    else k.v = acerca(k.v, 0, aj.roce * dt);
    if (k.v > vmax && enSuelo) k.v = Math.max(vmax, k.v - (puertos.malTerreno(sup) ? 200 : 60) * dt);      // en el aire no se frena: el salto llega siempre
  },
  // el volante y el bote; devuelve cuánto gira (w)
  gira(k, c, enSuelo, puede, dt, puertos) {
    k.giro = KD.fisica.acerca(k.giro, puede ? c.giro : 0, dt * 6.5);
    let w = k.giroMax * (1 - 0.3 * Math.min(1, Math.abs(k.v) / k.vmax)) * Math.min(1, Math.abs(k.v) / 20);
    if (!enSuelo) w *= 0.55;
    if (puede && c.salta && enSuelo) { k.vz = puertos.aj.bote; k.z = 0.01; k.botado = true; puertos.suena(k, 'bote'); }
    return w;
  },
  // el nivel del miniturbo según lo cargado: 0, 1 o 2
  nivelDeMiniturbo(carga, umbrales) { return carga > umbrales[1] ? 2 : carga > umbrales[0] ? 1 : 0; },
  // derrapando gira solo hacia ese lado; el volante cierra o abre la curva. Cuanto más se cierra, antes carga el miniturbo. T = { vmax, agarre }
  derrapa(k, c, w, T, puede, dt, puertos) {
    const s = k.derrape, mando = k.giro * s;
    k.ang += s * w * (0.72 + 0.6 * mando) * dt;
    T.agarre = Math.min(T.agarre, 2.7);
    k.tDerrape += dt * (0.6 + 0.7 * Math.max(0, mando));
    const nv = KD.fisica.nivelDeMiniturbo(k.tDerrape, puertos.aj.miniturbo);
    if (nv > k.nivel) { k.nivel = nv; puertos.suena(k, 'chispa', nv); }
    if (!c.derrapa || k.v < 36 || !puede) {
      if (!c.derrapa && k.nivel > 0 && puede) puertos.miniturbo(k, k.nivel === 2 ? 1.05 : 0.6);
      k.derrape = 0; k.nivel = 0;
    }
  },
  // el bote, el salto de las rampas y la caída; gravedadPista = el multiplicador de la pista (bajo el agua se cae más despacio)
  vertical(k, c, puede, dt, puertos) {
    if (k.z <= 0) return;
    k.vz -= puertos.aj.gravedad * (k.botado ? 1 : puertos.gravedadPista()) * dt; k.z += k.vz * dt;
    if (k.z > 0) return;
    k.z = 0; k.vz = 0;
    if (!k.botado) { puertos.suena(k, 'aterriza'); return; }
    k.botado = false;      // al caer de un bote con el botón apretado y el volante girado, empieza el derrape
    if (puede && c.derrapa && Math.abs(c.giro) > 0.25 && k.v > 42 && !k.derrape) { k.derrape = c.giro > 0 ? 1 : -1; k.tDerrape = 0; k.nivel = 0; }
  },
});

;
// Fans Of Karts · dominio · MARCHA (segunda tanda, ADR 048 opción B): cuánto puede correr y cuánto agarra un kart según lo que pisa, el turbo, los golpes
// y la física de la pista. Cambia el kart en su sitio y lo que no es suyo le llega por `puertos`: aj (cifras), azar() (0 a 1), suena(k, nombre),
// tipoDeSuelo(sup) (el nombre del suelo), empujaCorriente(k, dt), daTurbo(k, t, f, patada), soplaViento(k, fuerza, dt) y fisicaPista().
'use strict';
KD.marcha = (() => {
  // lo que hace cada suelo con la marcha: T = { vmax, agarre } se modifica; turbo = si llevaba turbo al empezar el paso
  const EFECTO_SUELO = Object.freeze({
    lento: (k, T, turbo, dt, P) => { T.vmax *= turbo ? 0.82 : P.aj.lento; },
    barro: (k, T, turbo, dt, P) => { T.vmax *= turbo ? 0.78 : P.aj.barro; T.agarre = 5; },
    charco: (k, T, turbo, dt, P) => { if (k.tResbala <= 0 && k.v > 35 && k.tInmune <= 0) { k.tResbala = 0.7; k.giroRes = P.azar() < 0.5 ? -1 : 1; k.derrape = 0; P.suena(k, 'resbala'); } },
    atajo: (k, T, turbo) => { T.vmax *= turbo ? 0.96 : 0.6; },                         // el atajo es terreno malo: sin turbo no compensa tanto
    hielo: (k, T, turbo) => { T.agarre = turbo ? 2.4 : 1.5; },                         // en el hielo el kart va adonde quiere él
    corriente: (k, T, turbo, dt, P) => P.empujaCorriente(k, dt),
    turbo: (k, T, turbo, dt, P) => { if (k.tTurbo < 0.6) P.daTurbo(k, 0.95, P.aj.turbo, true); },
    rampa: (k, T, turbo, dt, P) => { if (k.v > 12) { k.vz = P.aj.rampa; k.z = 0.01; k.botado = false; k.v = Math.max(k.v, 108); k.tTurbo = Math.max(k.tTurbo, 0.5); k.fTurbo = 1.2; P.suena(k, 'jump'); } },
  });
  // la física de cada pista (hielo, agua, asfalto mojado, viento…) cambia agarre y velocidad; el viento solo empuja en el suelo
  function conLaPista(k, T, enSuelo, dt, P) {
    const F = P.fisicaPista();
    if (!F) return;
    T.agarre *= F.agarre || 1; T.vmax *= F.vel || 1;
    if (F.viento && enSuelo) P.soplaViento(k, F.viento, dt);
  }
  return Object.freeze({
    // T = { vmax, agarre }: lo que puede correr y lo que agarra en este paso
    limites(k, sup, turbo, enSuelo, dt, P) {
      const T = { vmax: k.vmax * (1 + P.aj.moneda * k.monedas), agarre: 9.5 };
      if (k.ia) T.vmax *= k.ia.factor;
      if (k.tNerf > 0) T.vmax *= 0.74;
      if (k.tCola > 0) T.vmax *= 0.4;
      const efecto = EFECTO_SUELO[P.tipoDeSuelo(sup)];
      if (efecto) efecto(k, T, turbo, dt, P);
      if (turbo) T.vmax *= k.fTurbo;
      if (k.tResbala > 0) { T.agarre = 1.2; k.ang += k.giroRes * 1.5 * dt; }
      conLaPista(k, T, enSuelo, dt, P);
      return T;
    },
  });
})();

;
// Fans Of Karts · dominio · OBJETOS (tercera tanda, ADR 048 opción B): las reglas de los objetos que no son dibujo, sonido ni red: a quién le toca cada uno,
// qué sale de la caja de botín, cuándo conviene usarlos y qué monedas atrae el imán. Funciones puras sobre karts y números (la distancia de vía
// y lo que mide la pista llegan como argumentos). Los avisos, chispas y mensajes de red siguen en objetos.js y objetos-2.js, que las llaman.
'use strict';
KD.objetos = Object.freeze({
  // la caja de botín según el azar r (0 a 1): casi siempre un spray gris, a veces un Hotfix y rara vez un Pase de batalla
  premioDelBotin(r) { return r < 0.55 ? 'comun' : r < 0.85 ? 'hotfix' : 'pase'; },
  // a quien le toca el rival que la máquina o el jugador deja detrás: el primero, o el segundo si el primero eres tú
  rivalDelPuesto(orden, k) { return orden[0] === k ? orden[1] : orden[0]; },
  // el que va delante más cerca (como mucho a `max` unidades; pasoVia = lo que mide un tramo de vía)
  delanteDe(k, karts, max, pasoVia) {
    let mejor = null, d0 = max / pasoVia;
    for (const o of karts) { if (o === k || o.fin || o.estado === 'cae') continue; const d = o.avance - k.avance; if (d > 0 && d < d0) { d0 = d; mejor = o; } }
    return mejor;
  },
  // los que están a menos de `max` unidades
  cercaDe(k, karts, max) { return karts.filter(o => o !== k && !o.fin && Math.hypot(o.x - k.x, o.y - k.y) < max); },
  // los que van por delante en la carrera (sin contar a los que ya han acabado)
  porDelante(k, karts) { return karts.filter(o => o !== k && !o.fin && o.avance > k.avance); },
  // el kart que tiene delante un Nerf (el más cercano a menos de 9 casillas, sin contar a su autor ni a los que caen); N = casillas de la vía
  objetivoDelNerf(o, karts, N, difVia) {
    let obj = null, cerca = 9;
    for (const k of karts) {
      if (k === o.autor || k.estado === 'cae') continue;
      const d = difVia(k.idx - (((o.idx % N) + N) % N), N);
      if (d > -0.6 && d < cerca) { cerca = d; obj = k; }
    }
    return obj;
  },
  // las monedas que el imán se lleva: las que están listas y a menos de `radio`
  monedasAlAlcance(k, monedas, radio) { return monedas.filter(m => m.t <= 0 && Math.hypot(m.x - k.x, m.y - k.y) < radio); },
  // ¿hay un kart que cumpla cond(d, o), con d = su distancia de vía (positiva si va delante)?
  hayKartA(k, karts, cond, difVia, N) { return karts.some(o => o !== k && cond(difVia(o.idx - k.idx, N), o)); },
  // cuándo la máquina usa cada objeto: solo con alguien delante y cerca (Nerf) o si le pisan los talones (Parche)
  iaNerf(d, o, k) { return d > 1 && d < 16 && Math.abs(o.lat - k.lat) < 30; },
  iaParche(d) { return -d > 1 && -d < 9; },
  // los turbos, en recta: la curvatura de más adelante es casi nula
  iaEnRecta(curvaAdelante) { return curvaAdelante < 0.006; },
  // lo mismo que un objeto con delante cercano: hay alguien a menos de `max` y casi en su carril
  iaDelante(o, k) { return !!o && Math.abs(o.lat - k.lat) < 30; },
  // al menos n karts delante a menos de `max` unidades de avance
  iaVarios(k, karts, n, max, pasoVia) { return KD.objetos.porDelante(k, karts).filter(o => (o.avance - k.avance) * pasoVia < max).length >= n; },
});

;
// Fans of Karts (prototipo) · EL KART: cómo se conduce. Cada kart tiene hacia dónde mira (ang) y hacia dónde se mueve (dir): casi siempre
// coinciden, pero en un derrape o en un charco el morro gira antes y el kart patina. Aquí están la aceleración, el giro, el bote y el
// derrape con miniturbo, lo que hace cada suelo (moqueta, barro, turbo, rampa, vacío), los muros, los golpes y por dónde va de la vuelta.
// Todas las cifras de la conducción están en AJ. Los mandos de cada kart (k.c) los ponen controles.js (jugador) o rivales.js (máquina).
'use strict';

const AJ = {
  vBase: 94, vPunto: 3.6,          // velocidad punta (unidades por segundo): la base y lo que suma cada punto de «velocidad»
  aBase: 50, aPunto: 9,            // aceleración
  gBase: 2.0, gPunto: 0.15,        // giro (vueltas… bueno, radianes por segundo) a poca velocidad; a tope gira un 30 % menos
  freno: 150, roce: 28, atras: 28,
  moneda: 0.012, maxMonedas: 10,   // cada moneda, un 1,2 % más de velocidad punta
  lento: 0.5, barro: 0.42,         // lo que queda de velocidad en moqueta/hierba y en barro
  turbo: 1.34, turboAcel: 240,
  gravedad: 300, bote: 36, rampa: 104,
  radio: 4.2,
  miniturbo: [0.7, 1.55],          // segundos de derrape para las chispas azules y para las naranjas
};

function creaKart(piloto, esJugador, g) {   // g: su casilla de salida { x, y, ang }
  return {
    piloto, fig: esJugador && !PANT.auto ? figuraJugador(piloto.id) : figuraDe(piloto.id), esJugador, ia: null,
    vmax: AJ.vBase + piloto.vel * AJ.vPunto, acel: AJ.aBase + piloto.ace * AJ.aPunto, giroMax: AJ.gBase + piloto.man * AJ.gPunto, masa: 0.7 + piloto.peso * 0.16,
    x: g.x, y: g.y, z: 0, vz: 0, ang: g.ang, dir: g.ang, angVis: g.ang, v: 0, giro: 0,
    derrape: 0, tDerrape: 0, nivel: 0, botado: false, tTurbo: 0, fTurbo: 1, tResbala: 0, giroRes: 1,
    estado: 'normal', tEstado: 0, tInmune: 0, tNerf: 0, tCola: 0, tDron: 0, tam: 1, vueltaTrompo: 0,
    monedas: 0, objeto: null, usos: 0, tRuleta: 0,
    idx: 0, lat: 0, avance: 0, vuelta: 0, puesto: 0, fin: 0, puestoFinal: 0, mejorVuelta: 0, tVuelta: 0,
    suelo: S_PISTA, tAtasco: 0, tContra: 0, tChoque: 0,
    c: { giro: 0, gas: false, freno: false, salta: false, derrapa: false, usa: false },
  };
}
// el sonido de lo que le pasa a un kart solo se oye si es el del jugador
const suena = (k, nombre, ...a) => { if (k.esJugador) play(nombre, ...a); };

// ---------- por dónde va: el trozo de vía más cercano, buscando solo alrededor de donde iba (así no salta a otro tramo que pase cerca) ----------
function sigueVia(k) {
  const P = PISTA, N = P.N, i0 = Math.floor(k.idx);
  let mejor = 1e9, mi = i0, mt = 0, ml = 0;
  const lejos = k.suelo === S_ATAJO || k.suelo === S_PUENTE ? 80 : 14;      // por un atajo se puede salir muy por delante
  for (let d = -5; d <= lejos; d++) {
    const i = (((i0 + d) % N) + N) % N, a = P.via[i], b = P.via[(i + 1) % N], dx = b.x - a.x, dy = b.y - a.y;
    const t = limita(((k.x - a.x) * dx + (k.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1), ex = k.x - a.x - dx * t, ey = k.y - a.y - dy * t, q = ex * ex + ey * ey;
    if (q < mejor) { mejor = q; mi = i0 + d; mt = t; ml = (ex * dy - ey * dx) > 0 ? -1 : 1; }
  }
  const nuevo = mi + mt;
  k.avance += nuevo - k.idx;
  k.idx = ((nuevo % N) + N) % N;
  k.lat = Math.sqrt(mejor) * ml;       // a cuántas unidades del centro (positivo = a la derecha de la marcha)
}

// ---------- turbos, caídas y golpes ----------
function daTurbo(k, t, f, patada) {
  k.tTurbo = Math.max(k.tTurbo, t); k.fTurbo = f;
  if (patada && k.v < k.vmax) k.v = k.vmax;
  suena(k, 'turbo');
}
function cae(k) {
  k.estado = 'cae'; k.tEstado = 0.85; k.derrape = 0; k.nivel = 0; k.tTurbo = 0;
  suena(k, 'caida');
  if (k.esJugador) { aviso('¡AL VACÍO!', 'Su caída es importante para nosotros.', '#22e3ff'); comenta('Soporte técnico: «Tiempo de espera estimado: Soon™».'); }
}
// lo devuelve a la pista por donde se salió, parado, con el dron de soporte encima
function rescata(k) {
  const P = PISTA, N = P.N, ok = i => { const s = supEn(P, P.via[i].x, P.via[i].y); return s === S_PISTA || s === S_TURBO || s === S_BORDILLO; };
  // un punto de la vía «sano»: ni su centro ni sus lados son hueco
  const sano = i => { const v = P.via[i], q = v.ancho * 0.3; return ok(i) && supEn(P, v.x - v.ty * q, v.y + v.tx * q) !== S_VACIO && supEn(P, v.x + v.ty * q, v.y - v.tx * q) !== S_VACIO; };
  let i = Math.floor(k.idx) % N, n = 0, ultimo = -1;
  // si hay un hueco justo delante (se ha caído en él, o al lado), sale por el otro lado: si no, volvería a caer una y otra vez
  for (let d = 0; d <= 14; d++) if (!sano((i + d) % N)) ultimo = d;
  if (ultimo >= 0) {
    let j = (i + ultimo + 1) % N;
    while (!sano(j) && n++ < 12) j = (j + 1) % N;
    if (sano(j)) i = (j + 1) % N; else { n = 0; while (!ok(i) && n++ < 80) i = (i - 1 + N) % N; }
  } else if (!ok(i)) { while (!ok(i) && n++ < 80) i = (i - 1 + N) % N; }
  const v = P.via[i], antes = k.idx;
  k.x = v.x; k.y = v.y; k.ang = k.dir = k.angVis = v.ang; k.v = 0; k.z = 13; k.vz = 0; k.tam = 1; k.estado = 'normal'; k.tInmune = 1.6; k.tDron = 1.1; k.derrape = 0; k.tTurbo = 0; k.tAtasco = 0;
  let d = i - antes; if (d > N / 2) d -= N; else if (d < -N / 2) d += N;
  k.avance += d; k.idx = i;
  pierdeMonedas(k, 2);
  if (k.esJugador) VISTA.listo = false;
}
function pierdeMonedas(k, n) {
  n = Math.min(n, k.monedas); k.monedas -= n;
  for (let i = 0; i < n * 3; i++) chispa(k.x, k.y, 4, azar(-40, 40), azar(-40, 40), azar(50, 110), 0.7, i % 3 ? '#ffcb3d' : '#fff3a0', 2.2, 260);
}
// le han dado: 'trompo' (Parche), 'nerf' (trompo corto y encoge), 'parado' (mantenimiento) o 'cola' (casi parado un rato)
// un golpe a un kart: quién lo decide (el navegador que mueve ese kart en el PvP; el escudo del Reembolso y el Bot, objetos-2.js) y, si cuenta, qué le hace. Dice si ha dado.
function golpea(k, tipo, autor) {
  if (CARRERA && CARRERA.pvp && k.remoto) { if (!k.fin && !k.ido) pvpGolpeaRemoto(k, tipo, autor); return false; }      // cualquier golpe a un kart que mueve otro navegador se le manda a él
  if (frenaGolpe(k, tipo)) return false;
  return aplicaGolpe(k, tipo, autor);
}
function aplicaGolpe(k, tipo, autor) {
  if (k.tInmune > 0 || k.estado === 'cae' || k.fin) return false;
  k.derrape = 0; k.nivel = 0; k.tTurbo = 0;
  if (tipo === 'trompo' || tipo === 'nerf') {
    k.estado = 'trompo'; k.tEstado = tipo === 'nerf' ? 0.75 : 1.1; k.vueltaTrompo = 0; k.tInmune = k.tEstado + 1.2;
    if (tipo === 'nerf') k.tNerf = 4.5;
    pierdeMonedas(k, 3);
    suena(k, tipo === 'nerf' ? 'nerfeado' : 'trompo');
  } else if (tipo === 'parado') { k.estado = 'parado'; k.tEstado = 1.6; k.tInmune = 2.6; suena(k, 'deny'); }
  else if (tipo === 'cola') { k.tCola = 3; k.tInmune = 3.6; suena(k, 'deny'); }
  return true;
}

// ---------- contra un muro: el kart resbala a lo largo y rebota un poco hacia la pista ----------
function chocaMuro(k, qx, qy) {
  const P = PISTA, xi = limita(qx | 0, 0, TM - 1), yi = limita(qy | 0, 0, TM - 1), i = P.campoI[yi * TM + xi], a = P.via[i], b = P.via[(i + 1) % P.N];
  const dx = b.x - a.x, dy = b.y - a.y, t = limita(((k.x - a.x) * dx + (k.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  let nx = a.x + dx * t - k.x, ny = a.y + dy * t - k.y; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;     // hacia el centro de la pista
  const s = k.v >= 0 ? 1 : -1;
  let vx = Math.cos(k.dir) * k.v, vy = Math.sin(k.dir) * k.v;
  const vn = vx * nx + vy * ny;
  if (vn < 0) { vx -= 1.3 * vn * nx; vy -= 1.3 * vn * ny; }
  const golpe = -vn, vel = Math.hypot(vx, vy) * 0.96;
  if (vel > 1) { k.dir = Math.atan2(vy * s, vx * s); k.v = vel * s; }
  k.x += nx * 0.9; k.y += ny * 0.9;
  k.ang += difAng(k.ang, k.dir) * 0.3;
  if (golpe > 30) {
    k.v *= 0.78; k.derrape = 0; k.nivel = 0;
    if (k.tChoque <= 0) { suena(k, 'choque'); for (let j = 0; j < 5; j++) chispa(k.x - nx * 4, k.y - ny * 4, 3, azar(-30, 30) + nx * 30, azar(-30, 30) + ny * 30, azar(20, 70), 0.35, '#fff6d8', 1.6); }
    k.tChoque = 0.3;
  }
}
// dos karts que se tocan se separan y se empujan (el que pesa más, empuja más)
function chocanKarts(a, b) {
  if (enPisosDistintos(a, b)) return;
  const dx = b.x - a.x, dy = b.y - a.y, R = AJ.radio * (a.tam + b.tam), d2 = dx * dx + dy * dy;
  if (d2 > R * R || d2 < 1e-6 || a.z > 5 || b.z > 5 || a.estado === 'cae' || b.estado === 'cae') return;
  const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ma = a.masa * a.tam, mb = b.masa * b.tam, pen = R - d;
  a.x -= nx * pen * mb / (ma + mb); a.y -= ny * pen * mb / (ma + mb); b.x += nx * pen * ma / (ma + mb); b.y += ny * pen * ma / (ma + mb);
  let avx = Math.cos(a.dir) * a.v, avy = Math.sin(a.dir) * a.v, bvx = Math.cos(b.dir) * b.v, bvy = Math.sin(b.dir) * b.v;
  const rel = (bvx - avx) * nx + (bvy - avy) * ny;
  if (rel >= 0) return;
  const j = -1.45 * rel / (1 / ma + 1 / mb);
  avx -= (j / ma) * nx; avy -= (j / ma) * ny; bvx += (j / mb) * nx; bvy += (j / mb) * ny;
  for (const [k, vx, vy] of [[a, avx, avy], [b, bvx, bvy]]) {
    const vel = Math.hypot(vx, vy);
    if (vel > 6 && k.v >= 0) { k.dir = Math.atan2(vy, vx); k.v = vel; k.ang += difAng(k.ang, k.dir) * 0.25; }
  }
  if (-rel > 22) { suena(a, 'golpe'); suena(b, 'golpe'); }
}

// ---------- un paso de un kart (dt = 1/60 s) ----------
const TEMPORIZADORES = ['tInmune', 'tNerf', 'tCola', 'tDron', 'tTurbo', 'tResbala', 'tChoque'];
const bajaTemporizadores = (k, dt) => { for (const t of TEMPORIZADORES) if (k[t] > 0) k[t] -= dt; };
// cayendo al vacío: se hace pequeño y, al acabar, el dron lo devuelve
function pasoCayendo(k, dt) {
  k.tEstado -= dt; k.z -= 34 * dt; k.tam = Math.max(0.15, k.tam - dt); k.v *= 0.93;
  k.x += Math.cos(k.dir) * k.v * dt; k.y += Math.sin(k.dir) * k.v * dt; k.angVis += dt * 7;
  if (k.tEstado <= 0) rescata(k);
}
// en trompo o parado no se conduce hasta que se pasa; dice si se puede conducir
function puedeConducir(k, dt) {
  if (k.estado === 'normal') return true;
  k.tEstado -= dt;
  if (k.estado === 'trompo') k.vueltaTrompo += dt * 13;
  if (k.tEstado <= 0) { k.estado = 'normal'; k.vueltaTrompo = 0; }
  return false;
}
// lo que la física del dominio (dominio/fisica.js) necesita de fuera: cifras, sonido, el miniturbo y cómo es la pista
const PUERTOS_FISICA = {
  get aj() { return AJ; },
  suena: (k, nombre, n) => suena(k, nombre, n),
  malTerreno: sup => sup === S_LENTO || sup === S_BARRO,
  miniturbo: (k, t) => { daTurbo(k, t, 1.3, false); suena(k, 'miniturbo'); },
  gravedadPista: () => { const F = PISTA.def.fisica; return F && F.gravedad || 1; },
  azar: () => Math.random(),
  tipoDeSuelo: sup => NOMBRE_DE_SUELO.get(sup),
  empujaCorriente: (k, dt) => empujaCorriente(k, PISTA, dt),
  daTurbo: (k, t, f, patada) => daTurbo(k, t, f, patada),
  soplaViento: (k, fuerza, dt) => soplaViento(k, PISTA, fuerza, dt),
  fisicaPista: () => PISTA.def.fisica,
};
// los suelos que cambian la marcha, con el nombre que les da el dominio (dominio/marcha.js)
const NOMBRE_DE_SUELO = new Map([[S_LENTO, 'lento'], [S_BARRO, 'barro'], [S_CHARCO, 'charco'], [S_ATAJO, 'atajo'], [S_HIELO, 'hielo'], [S_CORRIENTE, 'corriente'], [S_TURBO, 'turbo'], [S_RAMPA, 'rampa']]);
// avanzar; los muros se miran con el morro (o con la cola, marcha atrás)
function avanzaKart(k, dt) {
  const cd = Math.cos(k.dir), sd = Math.sin(k.dir), nx = k.x + cd * k.v * dt, ny = k.y + sd * k.v * dt, s = k.v >= 0 ? 3.6 : -3.6;
  if (ES_MURO(supEn(PISTA, nx + cd * s, ny + sd * s)) || ES_MURO(supEn(PISTA, nx, ny))) chocaMuro(k, nx + cd * s, ny + sd * s);
  else { k.x = nx; k.y = ny; }
}
// un adorno de fuera de la pista es sólido: si el kart lo toca, lo aparta o le da
function chocaAdorno(k, o) {
  const dx = k.x - o.x, dy = k.y - o.y, R = o.r + AJ.radio * 0.8;
  if (dx > R || dx < -R || dy > R || dy < -R) return;
  const d2 = dx * dx + dy * dy;
  if (d2 >= R * R || d2 < 1e-6) return;
  if (o.muerde) { if (golpea(k, 'trompo', null)) suena(k, 'golpe'); return; }      // tiburones, bichos, coches…: no se apartan, te dan
  const d = Math.sqrt(d2), ux = dx / d, uy = dy / d, vn = Math.cos(k.dir) * k.v * ux + Math.sin(k.dir) * k.v * uy;
  k.x = o.x + ux * R; k.y = o.y + uy * R;
  if (vn < -12) { k.v *= 0.55; k.derrape = 0; k.nivel = 0; suena(k, 'choque'); }
}
function mueveKart(k, dt) {
  const c = k.c;
  bajaTemporizadores(k, dt);
  if (k.estado === 'cae') { pasoCayendo(k, dt); return; }
  k.tam = acerca(k.tam, k.tNerf > 0 ? 0.62 : 1, dt * 2.5);
  const enSuelo = k.z <= 0, sup = enSuelo ? supEn(PISTA, k.x, k.y) : S_PISTA;
  k.suelo = sup;
  if (enSuelo && sup === S_VACIO) { cae(k); return; }
  const puede = puedeConducir(k, dt), turbo = k.tTurbo > 0;
  const T = KD.marcha.limites(k, sup, turbo, enSuelo, dt, PUERTOS_FISICA), w = KD.fisica.gira(k, c, enSuelo, puede, dt, PUERTOS_FISICA);
  if (k.derrape) KD.fisica.derrapa(k, c, w, T, puede, dt, PUERTOS_FISICA); else k.ang += k.giro * w * dt * (k.v < 0 ? -1 : 1);
  if (enSuelo) k.dir += difAng(k.dir, k.ang) * Math.min(1, T.agarre * dt);
  KD.fisica.acelera(k, c, T.vmax, turbo, enSuelo, sup, dt, PUERTOS_FISICA);
  avanzaKart(k, dt);
  for (const o of PISTA.cosas) if (o.r) chocaAdorno(k, o);
  KD.fisica.vertical(k, c, puede, dt, PUERTOS_FISICA);
  k.angVis = k.ang + k.derrape * 0.42 + k.vueltaTrompo + (k.tResbala > 0 ? Math.sin(k.tResbala * 22) * 0.35 : 0);
  sigueVia(k);
  humos(k, sup, turbo);
}

// ---------- las chispas del derrape, el fuego del turbo y el polvo de la moqueta (solo cerca de la cámara) ----------
function colorDeDerrape(k) { return k.nivel === 2 ? (Math.random() < 0.5 ? '#ff8a1f' : '#ffe14d') : k.nivel === 1 ? (Math.random() < 0.5 ? '#22e3ff' : '#e8fbff') : colorHumo(k); }
function humoDeDerrape(k, ca, sa, rx, ry) {
  if (!(k.derrape && Math.random() < 0.7)) return;
  const col = colorDeDerrape(k);
  chispa(rx, ry, 0.5, -ca * 20 + azar(-18, 18), -sa * 20 + azar(-18, 18), azar(20, 60), k.nivel ? 0.32 : 0.22, col, k.nivel ? 1.5 : 1.2, 200);
}
function chispasDeTurbo(k, ca, sa) {
  if (Math.random() < 0.8) chispa(k.x - ca * 6, k.y - sa * 6, 2.6, -ca * 50 + azar(-12, 12), -sa * 50 + azar(-12, 12), azar(0, 30), 0.25, Math.random() < 0.5 ? '#ff8a1f' : '#ffe14d', 2.4, 60);
}
function polvoDelSuelo(k, sup, rx, ry) {
  if ((sup === S_LENTO || sup === S_BARRO) && Math.abs(k.v) > 25 && Math.random() < 0.5) chispa(rx, ry, 0.5, azar(-14, 14), azar(-14, 14), azar(20, 45), 0.4, PISTA.def.polvo || '#c9c2b0', 2, 90);
}
function humos(k, sup, turbo) {
  const dx = k.x - CAM.x, dy = k.y - CAM.y;
  if (dx * dx + dy * dy > 62500 || k.z > 1) return;
  const ca = Math.cos(k.ang), sa = Math.sin(k.ang), lado = Math.random() < 0.5 ? -3.6 : 3.6, rx = k.x - ca * 5 - sa * lado, ry = k.y - sa * 5 + ca * lado;
  humoDeDerrape(k, ca, sa, rx, ry);
  if (turbo) chispasDeTurbo(k, ca, sa);
  polvoDelSuelo(k, sup, rx, ry);
}

;
// Fans of Karts · BICHOS DE VERDAD: mariposas que revolotean junto a la pista (en el mundo, no pintadas encima de la pantalla: crecen
// al acercarte, baten las alas y se apartan cuando pasas) y la MechaVaca en el suelo, bailando como mascota en algunas pistas.
'use strict';

// ---------- mariposas ----------
const COLORES_MARIPOSA = [['#ffcb3d', '#ff8a1f'], ['#ff9ad0', '#ff5c8a'], ['#22e3ff', '#2f7ad8'], ['#ffffff', '#c8c0e0'], ['#c35cff', '#7a2ad6']];
// n mariposas repartidas por la vuelta, a los lados de la pista (en grupitos, como si hubiera flores)
function mariposasEn(P, n, semilla = 3) {
  const az = azarDe(semilla * 131 + 7), l = [];
  for (let g = 0; g < n; g += 3) {
    const f = az(), lado = (az() < 0.5 ? -1 : 1) * (enVia(P, f).ancho / 2 + 6 + az() * 22), p = enVia(P, f, lado);
    for (let i = 0; i < 3 && g + i < n; i++) l.push({ bx: p.x + (az() - 0.5) * 14, by: p.y + (az() - 0.5) * 14, x: 0, y: 0, z: 0, fase: az() * TAU, vel: 0.6 + az() * 0.6, col: COLORES_MARIPOSA[(az() * COLORES_MARIPOSA.length) | 0], susto: 0 });
  }
  return l;
}
// dónde va cada una ahora: vueltas a su flor con giros nerviosos; si un kart pasa cerca, sube y se aparta
function mueveMariposas(P, karts) {
  const t = RELOJ;
  for (const m of P.mariposas) {
    let susto = 0;
    if (karts) for (const k of karts) { const d = Math.hypot(k.x - m.bx, k.y - m.by); if (d < 26) susto = Math.max(susto, 1 - d / 26); }
    m.susto += (susto - m.susto) * 0.08;
    const a = t * m.vel + m.fase, r = 6 + m.susto * 18;
    m.x = m.bx + Math.cos(a) * r + Math.sin(a * 2.7) * 2.5; m.y = m.by + Math.sin(a * 1.3) * r + Math.cos(a * 3.1) * 2.5;
    m.z = 4 + Math.sin(a * 1.9) * 2 + Math.abs(Math.sin(a * 5)) * 1.2 + m.susto * 12;
  }
}
// una mariposa: cuerpo oscuro y cuatro alas que se abren y se cierran (de cerca, más detalle; de lejos no se pinta: serían puntos sueltos)
function pintaMariposa(m, sx, sy, e) {
  if (e < 0.45) return;
  const t = RELOJ * (14 + m.vel * 6) + m.fase, ab = Math.abs(Math.sin(t)), s = Math.max(1, e * 1.5);
  const cx = Math.round(sx), cy = Math.round(sy - m.z * e), wa = Math.max(1, Math.round(s * 1.6 * (0.25 + ab * 0.75))), ha = Math.max(1, Math.round(s * 1.3)), hb = Math.max(1, Math.round(s * 0.9));
  if (e > 1) pintaSombra(sx, sy, 3 * e);
  lx.fillStyle = '#1c1028';
  lx.fillRect(cx - wa - 1, cy - ha - 1, wa * 2 + 2, ha + hb + 2);
  lx.fillStyle = m.col[0]; lx.fillRect(cx - wa, cy - ha, wa, ha); lx.fillRect(cx + 1, cy - ha, wa, ha);
  lx.fillStyle = m.col[1]; lx.fillRect(cx - Math.max(1, wa - 1), cy, Math.max(1, wa - 1), hb); lx.fillRect(cx + 1, cy, Math.max(1, wa - 1), hb);
  if (wa > 2) { lx.fillStyle = '#ffffff'; lx.fillRect(cx - wa + 1, cy - ha + 1, 1, 1); lx.fillRect(cx + wa - 1, cy - ha + 1, 1, 1); }
  lx.fillStyle = '#1c1028'; lx.fillRect(cx, cy - ha - 1, 1, ha + hb + 1);
  if (s > 2) { lx.fillRect(cx - 1, cy - ha - 2, 1, 1); lx.fillRect(cx + 1, cy - ha - 2, 1, 1); }
}
function apuntaMariposas(P, karts) {
  if (!P.mariposas) return;
  mueveMariposas(P, karts);
  for (const m of P.mariposas) apunta(m.x, m.y, pintaMariposa, m, 3);
}

// ---------- la MechaVaca en el suelo (sin los cohetes): se fotografía desde 16 lados para poder girar mientras baila ----------
COSAS.vacaSuelo = Object.assign({}, COSAS.mechavaca, { angs: 16, bajo: 1.2, piezas: COSAS.mechavaca.piezas.filter(q => q.m !== 'fuego') });
// una MechaVaca bailando junto a la pista (y su cartel)
function vacaBailaEn(P, l, u, fuera) {
  const f = P.f(u), v = enVia(P, f), p = enVia(P, f, Math.sign(fuera) * (v.ancho / 2 + Math.abs(fuera)));
  l.push({ x: p.x, y: p.y, fig: figCosa('vacaSuelo'), r: 7, flota: 0, fase: u, baila: true, mira: v.ang + (fuera > 0 ? -Math.PI / 2 : Math.PI / 2) });
}
// cómo se mueve: gira a un lado y al otro, da saltitos y de vez en cuando una vuelta entera
function pintaVaca(c, sx, sy, e) {
  const t = RELOJ + c.fase, vuelta = (t % 9) < 1 ? (t % 9) * TAU : 0;
  const salto = Math.abs(Math.sin(t * 3.4)) * 2.2 * e;
  if (e > 0.5) pintaSombra(sx, sy, c.fig.def.medio * (1.5 - salto / (12 * e)) * e);
  const rel = c.mira + Math.sin(t * 1.7) * 0.7 + vuelta - Math.atan2(c.y - CAM.y, c.x - CAM.x);
  c.fig.pinta(lx, Math.round(sx), Math.round(sy - salto), e, BASE_COSA, -rel);
}

// ---------- dónde hay mariposas y MechaVaca (se añade a lo que pone cada pista) ----------
const BICHOS = { tutorial: { mariposas: 30 }, parque: { mariposas: 18, vaca: [[5.5, -40, ['MECHAVACA', 'NO DAR DE COMER']]] }, selva: { mariposas: 24 }, playa: { mariposas: 0, vaca: [[9.5, 40, ['MECHAVACA', 'DE VACACIONES']]] }, estadio: { vaca: [[2.5, 42, ['MECHAVACA', 'MASCOTA OFICIAL']]] } };
for (const def of PISTAS) {
  const B = BICHOS[def.id] || (def.base && BICHOS[def.base] && BICHOS[def.base].mariposas && { mariposas: BICHOS[def.base].mariposas }); if (!B) continue;      // las premium: solo las mariposas de su pista
  const original = def.cosas;
  def.cosas = P => {
    const l = original ? original(P) : [];
    if (B.mariposas) P.mariposas = mariposasEn(P, B.mariposas, def.id.length);
    for (const [u, fuera, txt] of B.vaca || []) { vacaBailaEn(P, l, u, fuera); cartelEn(P, l, txt, u + 0.5, fuera > 0 ? fuera + 14 : fuera - 14, '#ff8fc8', '#22212c'); }
    return l;
  };
}

;
// Fans of Karts · PUENTES: una pista que pasa por encima de otra (de momento, en el cruce del ocho del tutorial). El suelo de la consola
// es un plano, así que el puente es un truco en tres partes:
//  1. el tramo de arriba sube y baja (el horizonte se mueve, como en las cuestas) y en el cruce se pinta como un puente de tablas;
//  2. quien va por abajo ve el puente pasar por encima (una estructura de pie, como los arcos) y el suelo del paso, en sombra;
//  3. los karts de un piso y del otro no chocan en el cruce; desde abajo, los de arriba se ven subidos al puente, y desde arriba los
//     de abajo no se ven (van por debajo).
// El suelo del cruce tiene dos versiones (la de arriba y la de abajo) y se pone la del piso por el que vaya el jugador.
// def.puente = { arriba: [u0, u1] (el tramo que sube), abajo: [u0, u1] (el tramo que pasa por debajo), centro: u, alto, radio }
'use strict';

// la estructura que se ve desde abajo: dos pilares de piedra, el tablero de madera con su barandilla y una franja naranja
function modeloPuente(m) {
  const p = [], mats = { piedra: { c: '#a8a0b8', s: '#6e6680', l: '#d0c8e0' }, madera: { c: '#c98a4b', s: '#8b5530', l: '#e0a868' }, oscuro: '#5a3a20', naranja: { c: '#ff8a1f', plano: true }, blanco: { c: '#f4f4f8', plano: true } };
  for (const s of [-1, 1]) p.push(BLOQUE([s * m, 0, 11], [3.4, 3.4, 11], 'piedra'), BLOQUE([s * m, 0, 0.8], [4.4, 4.4, 0.8], 'piedra', { parte: 2 }), BLOQUE([s * m, 0, 21], [4.2, 4.2, 1], 'piedra', { parte: 2 }));
  p.push(BLOQUE([0, 0, 24], [m + 5, 5.5, 2.2], 'madera', { parte: 3 }), BLOQUE([0, 0, 21.6], [m + 5, 5, 0.5], 'oscuro', { parte: 3 }));
  for (let x = -m - 3; x <= m + 3; x += 5) p.push(BLOQUE([x, -5, 27.8], [0.4, 0.4, 1.8], 'blanco', { parte: 4 }));
  p.push(BLOQUE([0, -5, 29.4], [m + 4, 0.35, 0.4], 'madera', { parte: 4 }), PL([0, -5.6, 24], [m + 4.5, 0.1, 0.7], 'naranja'));
  return { medio: m + 9, alto: 31, mats, piezas: p };
}
COSAS.puenteTutorial = modeloPuente(54);
// las rampas de tierra que suben al puente (vistas desde abajo): un talud con hierba arriba y la franja naranja, de varias alturas
function modeloTalud(h) {
  const mats = { tierra: { c: '#a8784a', s: '#6e4a2a', l: '#c99a68' }, hierba: { c: '#5cbf4a', s: '#3f8a32', l: '#8ad870' }, naranja: { c: '#ff8a1f', plano: true } };
  return { medio: 36, alto: h + 3, mats, piezas: [BLOQUE([0, 0, h / 2], [32, 6, h / 2], 'tierra'), BLOQUE([0, 0, h + 0.8], [33, 6.5, 0.9], 'hierba', { parte: 2 }), PL([0, -6.6, h - 1.2], [32.5, 0.1, 0.6], 'naranja')] };
}
const ALTOS_TALUD = [4, 8, 12, 16, 20, 23];
for (const h of ALTOS_TALUD) COSAS['talud' + h] = modeloTalud(h);
// cuánto ha subido el tramo de arriba en este punto (0 al pie de la rampa, 1 en el tablero): plano encima del cruce (unas 64 unidades a
// cada lado del centro) y en cuesta recta hasta el suelo al final del tramo, como un talud
function perfilPuente(P, f) {
  const B = P.puente; if (!B || !enTramoF(f, B.fa0, B.fa1)) return 0;
  const fc = B.fc, lado = f >= fc ? (B.fa1 - fc + 1) % 1 : (fc - B.fa0 + 1) % 1, d = Math.min(Math.abs(f - fc), 1 - Math.abs(f - fc)) * P.largo, L = lado * P.largo;
  return limita((L - d) / Math.max(1, L - 64), 0, 1);
}

// ---------- quién va por arriba ----------
const enTramoF = (f, a, b) => (a <= b ? f >= a && f <= b : f >= a || f <= b);
function capaDe(P, k) {
  const B = P.puente; if (!B || !k) return 'abajo';
  const f = ((k.idx % P.N) + P.N) % P.N / P.N;
  return enTramoF(f, B.fa0, B.fa1) ? 'arriba' : 'abajo';
}
const cercaPuente = (P, k) => Math.hypot(k.x - P.puente.c.x, k.y - P.puente.c.y) < P.puente.radio;
// la altura de más del tramo de arriba (para el horizonte): sube y baja en una curva suave
function alturaPuente(P, f) {
  const B = P.puente; if (!B || !enTramoF(f, B.fa0, B.fa1)) return 0;
  let t = (f - B.fa0 + 1) % 1, L = (B.fa1 - B.fa0 + 1) % 1; t /= L;
  return B.alto * Math.sin(Math.PI * t) ** 2;
}

// ---------- el suelo del cruce, en sus dos versiones ----------
const sombraDePuente = c => { const r = (c & 255) * 0.62, g = ((c >> 8) & 255) * 0.62, b = ((c >> 16) & 255) * 0.62; return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; };
// lo más cerca de cada tramo: la distancia al centro de la pista y el índice de la vía
function cercaDeTramo(P, x, y, lista) { let m = 1e9, mi = 0; for (const i of lista) { const v = P.via[i], d = (v.x - x) ** 2 + (v.y - y) ** 2; if (d < m) { m = d; mi = i; } } return [Math.sqrt(m), mi]; }
// arriba: el tablero (tablas cruzadas a la marcha) con barandilla roja y blanca a los lados
function colorDelTablero(x, y, va, ia, ma, C) {
  const a = (x + 0.5 - va.x) * va.tx + (y + 0.5 - va.y) * va.ty + ia * PASO_VIA;
  return ma > -3 ? ((Math.floor(a / 3) & 1) ? C.rojo : C.blanco) : (Math.floor(a) % 4 === 0 ? C.junta : (Math.floor(a / 4) & 1) ? C.tabla1 : C.tabla2);
}
function pintaPuntoDePuente(P, B, o, x, y, R, IA, IB, C) {
  const T = P.def.tema, t = P.tex[y * TM + x];
  B.orig[o] = t; B.arriba[o] = t; B.abajo[o] = t;
  if (Math.hypot(x - B.c.x, y - B.c.y) > R) return;
  const [da, ia] = cercaDeTramo(P, x + 0.5, y + 0.5, IA), [db, ib] = cercaDeTramo(P, x + 0.5, y + 0.5, IB), va = P.via[ia], vb = P.via[ib], ma = da - va.ancho / 2, mb = db - vb.ancho / 2;
  if (ma < 0 && db < vb.ancho / 2 + 12) B.arriba[o] = colorDelTablero(x, y, va, ia, ma, C);
  // abajo: la pista de abajo sigue entera (en la sombra del puente) y lo de arriba no se ve
  if (mb < 0) { const p = T.pista(x, y, mb, ib, 1, vb); B.abajo[o] = da < va.ancho / 2 + 8 ? sombraDePuente(p) : p; }
  else if (ma < 0 && mb < 7) B.abajo[o] = sombraDePuente(T.muro ? T.muro(x, y, mb, ib, 1, vb) : t);
}
function preparaPuente(P) {
  const def = P.def.puente; if (!def) return;
  const B = P.puente = { fa0: P.f(def.arriba[0]), fa1: P.f(def.arriba[1]), fb0: P.f(def.abajo[0]), fb1: P.f(def.abajo[1]), alto: def.alto || 12, radio: def.radio || 70, capa: null };
  B.c = enVia(P, P.f(def.centro)); B.fc = P.f(def.centro);
  const R = B.radio + 10, x0 = Math.max(0, Math.floor(B.c.x - R)), y0 = Math.max(0, Math.floor(B.c.y - R)), x1 = Math.min(TM - 1, Math.ceil(B.c.x + R)), y1 = Math.min(TM - 1, Math.ceil(B.c.y + R));
  B.caja = { x0, y0, x1, y1 };
  const n = (x1 - x0 + 1) * (y1 - y0 + 1); B.orig = new Uint32Array(n); B.arriba = new Uint32Array(n); B.abajo = new Uint32Array(n);
  const tramo = (fa, fb) => P.via.map((v, i) => i).filter(i => enTramoF(i / P.N, fa, fb));
  const IA = tramo(B.fa0, B.fa1), IB = tramo(B.fb0, B.fb1);
  const [tabla1, tabla2, junta, rojo, blanco] = C32('#c98a4b', '#b47a40', '#7a4a24', '#e63946', '#f4f4f8'), C = { tabla1, tabla2, junta, rojo, blanco };
  let o = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++, o++) pintaPuntoDePuente(P, B, o, x, y, R, IA, IB, C);
  B.capa = null; ponCapaPuente(P, 'abajo');
}
// poner en el mapa el suelo del piso del jugador (y rehacer las copias pequeñas de esa zona)
function ponCapaPuente(P, capa) {
  const B = P.puente; if (!B || B.capa === capa) return;
  B.capa = capa;
  const { x0, y0, x1, y1 } = B.caja, src = capa === 'arriba' ? B.arriba : B.abajo, w = x1 - x0 + 1;
  for (let y = y0; y <= y1; y++) P.tex.set(src.subarray((y - y0) * w, (y - y0 + 1) * w), y * TM + x0);
  for (let nivel = 1; nivel <= 2; nivel++) {
    const d = P.mips[nivel], s = P.mips[nivel - 1], L = TM >> nivel, Ls = L * 2;
    for (let y = y0 >> nivel; y <= y1 >> nivel; y++) for (let x = x0 >> nivel; x <= x1 >> nivel; x++) {
      const k = (y * 2) * Ls + x * 2, a = s[k], b = s[k + 1], c = s[k + Ls], e = s[k + Ls + 1];
      d[y * L + x] = ((255 << 24) | ((((a >> 16) & 255) + ((b >> 16) & 255) + ((c >> 16) & 255) + ((e >> 16) & 255)) >> 2 << 16)
        | ((((a >> 8) & 255) + ((b >> 8) & 255) + ((c >> 8) & 255) + ((e >> 8) & 255)) >> 2 << 8) | (((a & 255) + (b & 255) + (c & 255) + (e & 255)) >> 2)) >>> 0;
    }
  }
}

// ---------- engancharlo a lo que ya hay ----------
for (const def of PISTAS) {
  if (!def.puente) continue;
  const original = def.cosas;
  def.cosas = P => {
    preparaPuente(P);
    const l = original ? original(P) : [];
    const c = P.puente.c; l.push({ x: c.x, y: c.y, fig: figCosa('puenteTutorial'), r: 0, dmin: CAM_ATRAS + 9, soloAbajo: true });
    // las rampas a los dos lados: trozos de talud por el tramo de arriba, cada uno de la altura que lleva la pista ahí
    const B = P.puente, d = P.def.puente;
    for (let u = d.arriba[0] + 0.15; u < d.arriba[1] - 0.1; u += 0.1) {
      const f = P.f(u), p = enVia(P, f);
      if (Math.hypot(p.x - c.x, p.y - c.y) < 58) continue;      // en el cruce ya está el puente
      const h = 26 * perfilPuente(P, f) - 3, alto = ALTOS_TALUD.reduce((m, a) => (Math.abs(a - h) < Math.abs(m - h) ? a : m), ALTOS_TALUD[0]);
      if (h < 2) continue;
      l.push({ x: p.x, y: p.y, fig: figCosa('talud' + alto), r: 0, dmin: CAM_ATRAS + 9, soloAbajo: true });
    }
    return l;
  };
}
// los karts de pisos distintos no chocan en el cruce (chocanKarts, en kart.js, lo pregunta)
function enPisosDistintos(a, b) { const P = PISTA; return !!(P && P.puente && cercaPuente(P, a) && cercaPuente(P, b) && capaDe(P, a) !== capaDe(P, b)); }
// antes de pintar: el suelo del piso del jugador. Lo que está en el otro piso se pinta (o no) según desde dónde se mire
let CAPA_VISTA = 'abajo';
function puenteAntesDePintar(P, yo) {
  if (!P.puente) { CAPA_VISTA = 'abajo'; return; }
  CAPA_VISTA = yo ? capaDe(P, yo) : 'abajo';
  ponCapaPuente(P, CAPA_VISTA);
}
// cuánto hay que subir (o si hay que esconder) un kart: null = no se ve; número = unidades de más
// visto desde abajo, el de arriba va subido a la rampa o al tablero (hasta 26 de alto), sin saltos; visto desde arriba, el de abajo
// no se ve mientras pasa por debajo del puente
function alzaPuente(k) {
  const P = PISTA; if (!P || !P.puente) return 0;
  const c = capaDe(P, k);
  if (c === CAPA_VISTA) return 0;
  if (c === 'arriba') return 26 * perfilPuente(P, ((k.idx % P.N) + P.N) % P.N / P.N);
  return cercaPuente(P, k) ? null : 0;
}

;
// Fans of Karts (prototipo) · LOS RIVALES: cómo conduce la máquina. Cada rival sigue la vía por su carril (que cambia de vez en cuando),
// apunta a un punto unos metros por delante, frena antes de las curvas que no puede tomar a esa velocidad y esquiva al kart que tiene
// delante. La «goma elástica» (C.goma) hace que corran un poco más si el jugador se escapa y un poco menos si se queda atrás, para que
// la carrera esté siempre reñida. Los de Microblizz (el CEO y SurvivalBot) son los más fuertes.
'use strict';

const IA = {
  nivel: { ceo: 1, survivalbot: 0.985 },      // el resto, entre 0.9 y 0.965 (se reparte al azar en cada carrera)
};
// los tres niveles (se eligen al escoger pista): cuánto corren los rivales y cómo es su goma elástica.
//   goma: [lo que frenan como mucho si van por delante de ti, lo que aprietan como mucho si van por detrás]
//   dist: a cuántas unidades de ti llega la goma a ese tope (cuanto más corta, más pegados van todos al jugador)
//   barandilla: las pistas sin borde (la Nube) llevan barandilla en todas partes
//   abanico: cuánto se separan los rivales flojos de los fuertes (en el nivel fácil, los flojos son muy flojos: se les puede ganar sin derrapar)
const DIFICULTADES = [
  { nombre: 'BECARIO', nivel: 0.8, abanico: 2.6, goma: [0.7, 1.02], dist: 480, barandilla: true },
  { nombre: 'EMPLEADO', nivel: 0.94, abanico: 1.3, goma: [0.78, 1.06], dist: 900, barandilla: false },
  { nombre: 'CEO', nivel: 1, abanico: 1, goma: [0.9, 1.1], dist: 1500, barandilla: false },
];
// en el PvP todos corren con el nivel del medio: así la pista (sin barandillas) y la máquina son iguales para todos
const nivelDif = () => (typeof KPVP !== 'undefined' && KPVP.activo ? 1 : limita(AJUSTES.dificultad | 0, 0, 2));
const dificultad = () => DIFICULTADES[nivelDif()];
function gomaDe(gap) {     // gap: unidades que el rival le saca al jugador (negativo si va por detrás)
  const d = dificultad(), f = limita(Math.abs(gap) / d.dist, 0, 1);
  return gap > 0 ? 1 - (1 - d.goma[0]) * f : 1 + (d.goma[1] - 1) * f;
}
// la curvatura de la vía, suavizada (para saber cuánto hay que frenar antes de cada curva)
function preparaIA(P) {
  const N = P.N; P.curvaS = new Float32Array(N);
  for (let i = 0; i < N; i++) { let s = 0; for (let d = -2; d <= 2; d++) s += P.via[(i + d + N) % N].curva; P.curvaS[i] = Math.abs(s / 5); }
}
function creaIA(k, nivel, i) {
  const d = dificultad();
  nivel = d.nivel * (1 - (1 - nivel) * d.abanico);
  k.ia = { nivel, factor: nivel, carril: (i % 2 ? 0.2 : -0.2), carrilMeta: (i % 2 ? 0.2 : -0.2), tCarril: 1 + Math.random() * 2, tUsa: 0, tSalida: 0.08 + Math.random() * 0.4, torpe: 0 };
}
// el carril: cambia cada pocos segundos; si hay un kart justo delante, se aparta hacia el lado con más sitio
function eligeCarril(k, dt, C) {
  const P = PISTA, ia = k.ia, N = P.N, i0 = Math.floor(k.idx);
  ia.tCarril -= dt;
  if (ia.tCarril <= 0) { ia.tCarril = 1.6 + Math.random() * 3; ia.carrilMeta = (Math.random() - 0.5) * 0.58; }
  for (const o of C.karts) {
    if (o === k) continue;
    const d = difVia(o.idx - k.idx, N);
    if (d > 0.3 && d < 4.5 && Math.abs(o.lat - k.lat) < 9 && o.v < k.v + 6) { ia.carrilMeta = limita(k.lat / P.via[i0].ancho + (o.lat > k.lat ? -0.3 : 0.3), -0.34, 0.34); ia.tCarril = 1.2; }
  }
  // los Parches del suelo también se esquivan (si los ve a tiempo)
  for (const o of C.sueltos) {
    if (o.tipo !== 'parche') continue;
    const d = difVia(o.idx - k.idx, N);
    if (d > 0 && d < 7 && Math.abs(o.lat - k.lat) < 8) { ia.carrilMeta = limita((o.lat + (o.lat > k.lat ? -17 : 17)) / P.via[i0].ancho, -0.36, 0.36); ia.tCarril = 1; }
  }
  ia.carril = acerca(ia.carril, ia.carrilMeta, dt * 0.45);
}
// a dónde apunta: un punto de la vía por delante (más lejos cuanto más corre), en su carril. Devuelve el error de ángulo
function apuntaAlCarril(k) {
  const P = PISTA, ia = k.ia, N = P.N, lejos = 3 + Math.abs(k.v) / 24, v = P.via[(Math.floor(k.idx) + Math.round(lejos)) % N];
  const tx = v.x - v.ty * ia.carril * v.ancho, ty = v.y + v.tx * ia.carril * v.ancho;
  const err = difAng(k.ang, Math.atan2(ty - k.y, tx - k.x));
  k.c.giro = limita(err * 2.8, -1, 1);
  return err;
}
// la curva más cerrada que viene: no entrar más rápido de lo que el kart puede girar
function aceleraEnRectas(k, err) {
  const P = PISTA, ia = k.ia, c = k.c, N = P.N, i0 = Math.floor(k.idx);
  let curva = 0; for (let d = 1; d <= 10; d++) { const q = P.curvaS[(i0 + d) % N]; if (q > curva) curva = q; }
  const vCurva = curva > 0.003 ? (k.giroMax * 0.7 * 0.97) / curva : 999;
  const tope = Math.max(40, vCurva * Math.min(1, ia.factor + 0.03));      // en los niveles fáciles también entran más despacio a las curvas
  c.gas = k.v < tope; c.freno = k.v > tope + 16 && k.z <= 0;
  if (Math.abs(err) > 1.3 && k.v > 30) c.gas = false;       // muy cruzado (después de un golpe): levanta el pie para enderezarse
}
function piensa(k, dt, C) {
  const ia = k.ia, c = k.c;
  c.salta = false; c.derrapa = false; c.usa = false;
  if (C.estado !== 'corre' && C.estado !== 'meta') { c.gas = false; c.freno = false; c.giro = 0; return; }
  if (ia.tSalida > 0) { ia.tSalida -= dt; c.gas = false; c.giro = 0; return; }
  eligeCarril(k, dt, C);
  aceleraEnRectas(k, apuntaAlCarril(k));
  iaUsa(k, dt, C);
}

;
// Fans of Karts (prototipo) · LOS OBJETOS: salen de los regalos de la pista, por ruleta. Cuanto más atrás vas, mejores
// tocan (REPARTO). Todos son bromas de la serie: el Hotfix, el Pase de batalla, el Nerf, el Parche, la Caja de botín, el Mantenimiento
// de servidores y la Cola de inicio de sesión. Aquí está también lo que anda suelto por la pista (Nerfs volando y Parches en el suelo)
// y cuándo usa cada rival lo que le ha tocado.
'use strict';

const OBJETOS = {
  hotfix: { nombre: 'Hotfix', fig: 'hotfix', texto: 'Un turbo de emergencia. Arregla tu velocidad y rompe otras tres cosas.' },
  pase: { nombre: 'Pase de batalla', fig: 'pase', usos: 3, texto: 'Tres turbos. El cuarto es de pago.' },
  nerf: { nombre: 'Nerf', fig: 'nerf', texto: 'Sale disparado hacia delante: a quien le da, encoge y corre menos.' },
  parche: { nombre: 'Parche', fig: 'parche', texto: 'Lo sueltas detrás. Quien lo pisa descubre que el parche lo ha roto todo.' },
  botin: { nombre: 'Caja de botín', fig: 'botin', texto: 'Casi siempre sale un spray gris común. Casi.' },
  mantenimiento: { nombre: 'Mantenimiento', fig: 'cono', texto: 'Servidores en mantenimiento: todos los que van delante se paran.' },
  cola: { nombre: 'Cola de inicio', fig: 'reloj', texto: 'Mete al primero en la cola de inicio de sesión. Posición: 9.999.' },
};
const LISTA_OBJETOS = Object.keys(OBJETOS);
// lo que pesa cada objeto en la ruleta según el puesto: [1º y 2º, 3º a 5º, 6º a 8º]
const REPARTO = { hotfix: [30, 24, 12], parche: [34, 16, 6], nerf: [24, 26, 16], botin: [12, 16, 12], pase: [0, 10, 24], mantenimiento: [2, 12, 22], cola: [0, 2, 12] };
function sorteaObjeto(puesto) { return KD.carrera.sorteaObjeto(puesto, LISTA_OBJETOS, REPARTO, Math.random()); }      // online también salen todos (los nuevos van por la red: pvp-objetos.js)
function cogeRegalo(k) {
  if (k.objeto || k.tRuleta > 0) return;
  k.tRuleta = 1.25;
  suena(k, 'ruleta');
  if (k.esJugador && !CARRERA.regaloVisto) { CARRERA.regaloVisto = true; comenta(envoltorio() === 'gashapon' ? 'Gashapon de Microblizz: te toca lo que salga. No se admiten devoluciones.' : 'Regalo de Microblizz: el contenido puede no coincidir con el envoltorio.'); }
}
// cada paso: la ruleta gira y, al parar, da el objeto
function giraRuleta(k, dt) {
  if (k.tRuleta <= 0) return;
  k.tRuleta -= dt;
  if (k.tRuleta <= 0) { k.objeto = sorteaObjeto(k.puesto); k.usos = OBJETOS[k.objeto].usos || 1; suena(k, 'premio'); if (k.ia) k.ia.tUsa = 0.8 + Math.random() * 3; }
}

// lo que hace cada objeto clásico al usarlo: (k = quien lo usa, C = la carrera, yo = si es el jugador, quien = su nombre)
const USO_OBJETO = {
  hotfix: (k, C, yo) => { daTurbo(k, 1.15, 1.36, true); if (yo) comenta('Hotfix aplicado. Efectos secundarios: todavía no se conocen.'); },
  pase: k => daTurbo(k, 0.85, 1.36, true),
  nerf: lanzaNerf, parche: lanzaParche, botin: abreBotin, mantenimiento: usaMantenimiento, cola: usaCola,
};
function usaObjeto(k, C) {
  const antes = k.objeto, usos = k.usos;
  usaObjetoBase(k, C);
  misionUsaObjeto(k, C, antes, usos);
}
function usaObjetoBase(k, C) {
  if (!k.objeto || k.tRuleta > 0 || k.estado !== 'normal' || k.fin) return;
  const id = k.objeto, yo = k.esJugador, quien = tr(k.piloto.nombre);
  if (--k.usos <= 0) k.objeto = null;
  if (OBJETOS[id].usa) { OBJETOS[id].usa(k, C, yo, quien); return; }      // los nuevos (objetos-2.js)
  const usa = USO_OBJETO[id];
  if (usa) usa(k, C, yo, quien);
}
function lanzaNerf(k, C, yo) {
  const o = { tipo: 'nerf', x: k.x, y: k.y, idx: k.idx + 1.2, lat: k.lat, vel: Math.max(k.v, 60) + 110, autor: k, vida: 4.5, alto: 3, fase: 0 };
  C.sueltos.push(o); suena(k, 'missile');
  if (C.pvp && (yo || k.plaza != null)) pvpLanza(o, k);
}
function lanzaParche(k, C, yo) {
  const o = { tipo: 'parche', x: k.x - Math.cos(k.ang) * 10, y: k.y - Math.sin(k.ang) * 10, idx: k.idx - 1.2, lat: k.lat, autor: k, vida: 45, armado: 0.35, alto: 0, fase: Math.random() * 6 };
  C.sueltos.push(o); suena(k, 'poof');
  if (C.pvp && (yo || k.plaza != null)) pvpLanza(o, k);
}
// la caja de botín: casi siempre un spray gris, a veces un Hotfix y rara vez un Pase de batalla de 3 turbos
function abreBotin(k, C, yo) {
  const premio = KD.objetos.premioDelBotin(Math.random());
  if (premio === 'comun') {     // lo de siempre
    for (let i = 0; i < 14; i++) chispa(k.x - Math.cos(k.ang) * 6, k.y - Math.sin(k.ang) * 6, 3, azar(-26, 26), azar(-26, 26), azar(10, 50), 0.8, i % 2 ? '#9aa0ad' : '#c3c8d2', 3, 40);
    if (yo) { aviso('SPRAY GRIS COMÚN', 'Otra vez.', '#9aa0ad'); comenta('Caja de botín: probabilidad de algo bueno, «variable».'); play('sad'); }
  } else if (premio === 'hotfix') { daTurbo(k, 1.15, 1.36, true); if (yo) aviso('¡HOTFIX!', 'Poco común.', '#5ef27a'); }
  else { k.objeto = 'pase'; k.usos = 3; if (yo) { aviso('¡LEGENDARIO!', 'Pase de batalla: 3 turbos.', '#ff8a1f'); play('levelup'); } }
}
function usaMantenimiento(k, C, yo, quien) {
  let n = 0;
  for (const o of C.karts) if (o !== k && o.avance > k.avance && (o.remoto ? (pvpGolpeaRemoto(o, 'parado', k), true) : golpea(o, 'parado', k))) { n++; if (o.esJugador) { aviso('MANTENIMIENTO', 'Volvemos enseguida™', '#ff8a1f'); comenta(trf('%1 ha puesto los servidores en mantenimiento.', quien)); } }
  if (yo) { aviso('MANTENIMIENTO', n ? 'Los de delante, parados.' : 'No había nadie delante.', '#ff8a1f'); play('horn'); }
}
function usaCola(k, C, yo, quien) {
  const obj = KD.objetos.rivalDelPuesto(C.orden, k);
  if (obj && obj.remoto) pvpGolpeaRemoto(obj, 'cola', k);      // el rival del PvP decide si le da (según su inmunidad) y avisa
  else if (obj && golpea(obj, 'cola', k)) {
    if (obj.esJugador) { aviso('EN COLA', 'Posición en la cola: 9.999', '#22e3ff'); comenta(trf('%1 te ha metido en la cola de inicio de sesión.', quien)); }
    else if (yo) { aviso('¡A LA COLA!', trf('%1: posición 9.999', tr(obj.piloto.nombre)), '#22e3ff'); play('hack'); }
  }
}

// ---------- lo que anda suelto por la pista ----------
// el Nerf le ha dado a k: avisos según quién lo sufre y quién lo lanzó
function nerfDa(o, C, k) {
  if (!golpea(k, 'nerf', o.autor)) return;
  if (k.esJugador) { aviso('¡NERFEADO!', 'Notas del parche: corres un 26 % menos.', '#ff3348'); comenta(trf('%1: «Era necesario para el equilibrio del juego».', o.autor.nombre || tr(o.autor.piloto.nombre))); if (C.pvp) pvpMeHanDado('nerf', o.autor); }
  else if (C.pvp && pvpAvisaAutor('nerf', o.autor, k)) { /* el autor humano ya sabe que ha dado */ }
  else if (o.autor.esJugador) { aviso('¡NERF!', trf('%1 corre un 26 % menos.', tr(k.piloto.nombre)), '#5ef27a'); play('laugh'); }
}
// vuela siguiendo la pista, se va hacia el kart que tenga delante y desaparece al darle
function pasoNerf(o, C, dt) {
  const P = PISTA, N = P.N;
  o.idx += (o.vel * dt) / PASO_VIA;
  const obj = KD.objetos.objetivoDelNerf(o, C.karts, N, difVia);
  if (obj) o.lat = acerca(o.lat, obj.lat, 46 * dt);
  const i = ((Math.floor(o.idx) % N) + N) % N, t = o.idx - Math.floor(o.idx), a = P.via[i], b = P.via[(i + 1) % N];
  o.lat = limita(o.lat, -a.ancho / 2 + 3, a.ancho / 2 - 3);
  o.x = a.x + (b.x - a.x) * t - a.ty * o.lat; o.y = a.y + (b.y - a.y) * t + a.tx * o.lat;
  if (Math.random() < 0.6) chispa(o.x, o.y, 4, azar(-8, 8), azar(-8, 8), azar(0, 20), 0.25, '#ff9aa6', 1.6, 30);
  const k = C.karts.find(q => q !== o.autor && q.z <= 6 && !q.remoto && (q.x - o.x) ** 2 + (q.y - o.y) ** 2 < 49);      // al rival del PvP le da (o no) en su navegador
  if (k) { nerfDa(o, C, k); o.vida = 0; }
}
// un Parche en el suelo: quien lo pisa (su dueño también) hace un trompo
function pasoParche(o, C, dt) {
  if (o.armado > 0) { o.armado -= dt; return; }
  const k = C.karts.find(q => q.z <= 3 && !q.remoto && (q.x - o.x) ** 2 + (q.y - o.y) ** 2 < 42);
  if (!k || !golpea(k, 'trompo', o.autor)) return;
  if (k.esJugador) { aviso('¡PARCHE APLICADO!', 'Se ha roto todo lo demás.', '#6f8fe8'); comenta(trf('Parche 1.0.%1: «Corregido un error por el que el jugador iba recto».', 1 + ((Math.random() * 8) | 0))); if (C.pvp) pvpMeHanDado('parche', o.autor); }
  else if (C.pvp && pvpAvisaAutor('parche', o.autor, k)) { /* idem */ }
  else if (o.autor.esJugador) { aviso('¡PARCHE!', trf('%1 se ha roto.', tr(k.piloto.nombre)), '#5ef27a'); play('laugh'); }
  o.vida = 0;
}
const COLOR_SUELTO = { nerf: '#ff3348', bellota: '#c98a4b', vacaSuelo: '#ff8fc8' };
function mueveSueltos(C, dt) {
  for (let n = C.sueltos.length - 1; n >= 0; n--) {
    const o = C.sueltos[n];
    o.vida -= dt;
    if (o.mueve) o.mueve(o, C, dt); else if (o.tipo === 'nerf') pasoNerf(o, C, dt); else pasoParche(o, C, dt);
    if (o.vida > 0) continue;
    for (let i = 0; i < 8; i++) chispa(o.x, o.y, 3, azar(-30, 30), azar(-30, 30), azar(20, 70), 0.4, COLOR_SUELTO[o.tipo] || '#6f8fe8', 2);
    C.sueltos.splice(n, 1);
  }
}

// ---------- cuándo usa su objeto un rival ----------
// ¿hay algún kart que cumpla cond(d, o) con d = su distancia de vía (positiva si va delante)?
const hayKartA = (k, C, cond) => KD.objetos.hayKartA(k, C.karts, cond, difVia, PISTA.N);
// cuándo conviene usar cada objeto (los nuevos traen su propia regla en objetos-2.js)
const IA_USA = {
  nerf: (k, C) => hayKartA(k, C, (d, o) => KD.objetos.iaNerf(d, o, k)),      // solo si tiene a alguien delante y cerca
  parche: (k, C) => { const pisan = hayKartA(k, C, d => KD.objetos.iaParche(d)), suerte = Math.random() < 0.004; return pisan || suerte; },      // si le pisan los talones (el azar se gasta siempre)
  hotfix: k => KD.objetos.iaEnRecta(PISTA.curvaS[(Math.floor(k.idx) + 6) % PISTA.N]) && k.suelo !== S_LENTO,      // los turbos, en recta
};
IA_USA.pase = IA_USA.hotfix;
function iaUsa(k, dt, C) {
  if (!k.objeto || k.tRuleta > 0 || k.estado !== 'normal') return;
  const ia = k.ia;
  ia.tUsa -= dt;
  if (ia.tUsa > 0) return;
  const id = k.objeto, regla = IA_USA[id] || (OBJETOS[id].ia ? OBJETOS[id].ia : () => true);
  if (regla(k, C)) { usaObjeto(k, C); ia.tUsa = 0.9 + Math.random() * 1.5; } else ia.tUsa = 0.25;
}

;
// Fans of Karts · LOS OBJETOS NUEVOS (se suman a los de objetos.js y salen en la misma ruleta; también en el PvP, por la red: pvp-objetos.js):
//   ataque: Martillo de baneo (al de delante), Bellotas de MadSquirrel (tres, en abanico, rebotan) y MechaVaca (cae encima del primero)
//   molestar: Spam (ventanas emergentes a los de delante) y Lag (los de cerca dan saltos hacia atrás)
//   defensa: Reembolso (escudo de un golpe) y Bot de emparejamiento (se come el próximo proyectil)
//   velocidad y monedas: Tren del hype (te lleva solo, a tope), Influencer (atrae monedas) y Microtransacción (cobra 3 al de delante)
'use strict';

// ---------- a quién le toca ----------
// el que va delante más cerca (como mucho a `max` unidades)
const delanteDe = (k, C, max) => KD.objetos.delanteDe(k, C.karts, max, PASO_VIA);
const cercaDe = (k, C, max) => KD.objetos.cercaDe(k, C.karts, max);
const nombreDe = k => k.nombre || tr(k.piloto.nombre);
// el bot de emparejamiento se come lo que venga (proyectiles y martillazos)
function paraBot(k) {
  if (!(k.tBot > 0)) return false;
  k.tBot = 0; for (let i = 0; i < 10; i++) chispa(k.x, k.y, 6, azar(-40, 40), azar(-40, 40), azar(30, 80), 0.5, i & 1 ? '#22e3ff' : '#c3cbe0', 2);
  if (k.esJugador) aviso('¡BLOQUEADO!', 'Tu bot se ha comido el golpe.', '#22e3ff');
  suena(k, 'poof'); return true;
}

// ---------- lo que hace cada uno ----------
function usaMartillo(k, C, yo, quien) {
  k.tMartillo = 0.45; suena(k, 'golpe');
  const o = delanteDe(k, C, 34);
  if (!o || Math.abs(o.lat - k.lat) > 26) { if (yo) aviso('¡FALLO!', 'No había nadie a quien banear.', '#9aa0ad'); return; }
  if (paraBot(o)) return;
  if (golpea(o, 'trompo', k)) {
    for (let i = 0; i < 12; i++) chispa(o.x, o.y, 8, azar(-50, 50), azar(-50, 50), azar(40, 90), 0.5, i & 1 ? '#e63946' : '#ffffff', 2);
    if (o.esJugador) { aviso('¡BANEADO!', 'Motivo: comportamiento sospechoso.', '#e63946'); comenta(trf('%1 te ha baneado. Puedes apelar en 30 días hábiles.', quien)); }
    else if (yo) { aviso('¡BANEADO!', trf('%1 fuera de la partida (un ratito).', nombreDe(o)), '#5ef27a'); play('laugh'); }
  }
}
function usaBellotas(k, C, yo) {
  for (const d of [-1, 0, 1]) { const o = { tipo: 'bellota', x: k.x, y: k.y, idx: k.idx + 1.2, lat: k.lat + d * 4, dlat: d * 26, vel: Math.max(k.v, 60) + 95, autor: k, vida: 3.2, alto: 2, fase: d, mueve: mueveBellota }; C.sueltos.push(o); if (C.pvp) pvpLanzaNuevo(o, k); }
  suena(k, 'missile'); if (yo) comenta('MadSquirrel te presta sus bellotas. Las quiere de vuelta.');
}
function mueveBellota(o, C, dt) {
  const P = PISTA, N = P.N;
  o.idx += (o.vel * dt) / PASO_VIA; o.lat += o.dlat * dt;
  const i = ((Math.floor(o.idx) % N) + N) % N, t = o.idx - Math.floor(o.idx), a = P.via[i], b = P.via[(i + 1) % N];
  if (Math.abs(o.lat) > a.ancho / 2 - 3) { o.lat = Math.sign(o.lat) * (a.ancho / 2 - 3); o.dlat = -o.dlat; suena(o.autor, 'tick'); }      // rebota en el borde
  o.x = a.x + (b.x - a.x) * t - a.ty * o.lat; o.y = a.y + (b.y - a.y) * t + a.tx * o.lat;
  o.alto = 2 + Math.abs(Math.sin(o.vida * 9)) * 3;
  for (const k of C.karts) {
    if (k === o.autor || k.z > 6 || k.remoto) continue;      // al rival del PvP le da (o no) en su navegador
    if ((k.x - o.x) ** 2 + (k.y - o.y) ** 2 < 49) {
      if (!paraBot(k) && golpea(k, 'trompo', o.autor)) {
        if (k.esJugador) aviso('¡BELLOTAZO!', 'Cortesía de MadSquirrel.', '#c98a4b');
        else if (o.autor.esJugador) { aviso('¡BELLOTAZO!', nombreDe(k), '#5ef27a'); play('laugh'); }
      }
      o.vida = 0; return;
    }
  }
}
function usaVaca(k, C, yo, quien) {
  const obj = KD.objetos.rivalDelPuesto(C.orden, k);
  if (!obj) return;
  const o = { tipo: 'vacaSuelo', x: obj.x, y: obj.y, objetivo: obj, t: 1.6, z: 90, autor: k, vida: 2.4, alto: 0, fase: 0, mueve: mueveVaca, pinta: pintaVacaCae };
  C.sueltos.push(o); if (C.pvp) pvpLanzaNuevo(o, k);
  play('horn');
  if (obj.esJugador) { aviso('¡MECHAVACA!', 'Mira arriba. No, más arriba.', '#ff8fc8'); comenta(trf('%1 ha llamado a la MechaVaca. Va a por ti.', quien)); }
  else if (yo) aviso('¡MECHAVACA!', trf('Rumbo a %1.', nombreDe(obj)), '#ff8fc8');
}
function mueveVaca(o, C, dt) {
  o.t -= dt;
  if (o.t > 0) { o.x = o.objetivo.x; o.y = o.objetivo.y; o.z = 90 * Math.min(1, o.t / 0.7); return; }      // sigue al objetivo y baja
  if (!o.aterriza) {
    o.aterriza = true; o.z = 0; play('golpe');
    for (let i = 0; i < 16; i++) chispa(o.x, o.y, 2, azar(-60, 60), azar(-60, 60), azar(30, 90), 0.6, i & 1 ? '#ff8fc8' : '#ffffff', 2.4);
    for (const k of C.karts) if (Math.hypot(k.x - o.x, k.y - o.y) < 16 && k !== o.autor && !k.remoto) {
      if (golpea(k, k === o.objetivo ? 'parado' : 'trompo', o.autor) && k.esJugador) aviso('¡MUUU!', 'La MechaVaca ha aterrizado encima.', '#ff8fc8');
    }
  }
}
function pintaVacaCae(o, sx, sy, e) {
  const sombra = o.t > 0 ? 1 - Math.min(1, o.t / 1.6) : 1;
  if (e > 0.3) pintaSombra(sx, sy, 22 * (0.4 + sombra * 0.6) * e);
  figCosa('vacaSuelo').pinta(lx, Math.round(sx), Math.round(sy - o.z * e), e * 1.3, BASE_COSA, RELOJ * 3);
}
const SPAM = { t: 0, dur: 2.6 };      // las ventanas tapan tu pantalla 2,6 s
function usaSpam(k, C, yo, quien) {
  let n = 0;
  for (const o of C.karts) if (o !== k && o.avance > k.avance && !o.fin) {
    n++;
    if (o.remoto) pvpGolpeaRemoto(o, 'spam', k);
    else if (o.esJugador) { SPAM.t = SPAM.dur; play('deny'); comenta(trf('%1 te ha suscrito a 40 boletines.', quien)); }
    else { o.tResbala = 0.9; o.giroRes = Math.random() < 0.5 ? -1 : 1; }
  }
  if (yo) aviso('¡SPAM!', n ? 'Los de delante, enterrados en ventanas.' : 'No había nadie delante.', '#3a7de0');
}
function usaLag(k, C, yo) {
  let n = 0;
  for (const o of cercaDe(k, C, 75)) { n++; if (o.remoto) { pvpGolpeaRemoto(o, 'lag', k); continue; } o.lag = { n: 3, t: 0.15 }; if (o.esJugador) aviso('LAG', 'Ping: 999 ms.', '#ff3348'); }
  if (yo) aviso('LAG', n ? 'Los de cerca van a tirones.' : 'Nadie cerca. El lag es solo tuyo.', '#5ef27a');
}
function usaReembolso(k, C, yo) { k.escudo = 10; suena(k, 'premio'); if (yo) comenta('Reembolso activado: el próximo golpe se devuelve. Plazo: 10 segundos.'); }
function usaBot(k, C, yo) { k.tBot = 14; suena(k, 'premio'); if (yo) comenta('Bot de emparejamiento: te acompaña y se come lo que venga. No habla.'); }
function usaTren(k, C, yo) {
  k.tTren = 4; k.tInmune = Math.max(k.tInmune, 4.4); daTurbo(k, 4, 1.42, true);
  if (yo && !k.ia) { creaIA(k, 1.2, 0); k.ia.tSalida = 0; k.trenLleva = true; }
  if (yo) { aviso('¡TREN DEL HYPE!', 'Siéntate y disfruta. Conduce el marketing.', '#ff3df0'); play('hype'); }
}
function usaIman(k, C, yo) { k.tIman = 6; suena(k, 'premio'); if (yo) comenta('Influencer: las monedas vienen solas. Como los seguidores.'); }
function usaMicro(k, C, yo, quien) {
  const o = delanteDe(k, C, 400);
  if (!o || !o.monedas) { if (yo) aviso('MICROTRANSACCIÓN', 'Rechazada: el de delante no tiene saldo.', '#9aa0ad'); return; }
  const n = Math.min(3, o.monedas); o.monedas -= n; if (o.remoto) pvpGolpeaRemoto(o, 'micro', k);      // el rival se lo descuenta en su navegador k.monedas = Math.min(AJ.maxMonedas, k.monedas + n);
  for (let i = 0; i < n * 3; i++) chispa(o.x, o.y, 6, (k.x - o.x) * 1.4 + azar(-12, 12), (k.y - o.y) * 1.4 + azar(-12, 12), azar(30, 60), 0.7, '#ffcb3d', 2);
  suena(k, 'moneda');
  if (o.esJugador) { aviso('MICROTRANSACCIÓN', trf('%1 te ha cobrado %2 monedas.', quien, n), '#ffcb3d'); }
  else if (yo) aviso('¡COBRADO!', trf('+%1 monedas de %2', n, nombreDe(o)), '#5ef27a');
}

// ---------- cuándo los usa la máquina ----------
const iaDelante = max => (k, C) => KD.objetos.iaDelante(delanteDe(k, C, max), k);
const iaVarios = (n, max) => (k, C) => KD.objetos.iaVarios(k, C.karts, n, max, PASO_VIA);
const iaRecta = k => KD.objetos.iaEnRecta(PISTA.curvaS[(Math.floor(k.idx) + 6) % PISTA.N]);

// ---------- la lista (se añade a la ruleta) ----------
const OBJETOS_2 = {
  martillo: { nombre: 'Martillo de baneo', fig: 'martillo', reparto: [10, 12, 8], usa: usaMartillo, ia: iaDelante(30) },
  bellotas: { nombre: 'Bellotas', fig: 'bellota', reparto: [8, 12, 12], usa: usaBellotas, ia: iaDelante(70) },
  vaca: { nombre: 'MechaVaca', fig: 'vacaSuelo', reparto: [0, 2, 10], usa: usaVaca },
  spam: { nombre: 'Spam', fig: 'spam', reparto: [0, 4, 5], usa: usaSpam, ia: iaVarios(2, 260) },      // la máquina, solo con al menos dos delante y cerca
  lag: { nombre: 'Lag', fig: 'lag', reparto: [4, 8, 8], usa: usaLag, ia: (k, C) => cercaDe(k, C, 60).length > 0 },
  reembolso: { nombre: 'Reembolso', fig: 'reembolso', reparto: [14, 8, 4], usa: usaReembolso },
  bot: { nombre: 'Bot', fig: 'botmini', reparto: [10, 8, 4], usa: usaBot },
  tren: { nombre: 'Tren del hype', fig: 'tren', reparto: [0, 0, 10], usa: usaTren, ia: iaRecta },
  iman: { nombre: 'Influencer', fig: 'influencer', reparto: [10, 10, 8], usa: usaIman },
  micro: { nombre: 'Microtransacción', fig: 'tarjeta', reparto: [4, 10, 10], usa: usaMicro, ia: iaDelante(400) },
};
for (const [id, o] of Object.entries(OBJETOS_2)) { OBJETOS[id] = Object.assign({ nuevo: true }, o); REPARTO[id] = o.reparto; LISTA_OBJETOS.push(id); }

// ---------- el escudo del reembolso y el bot (antes de que un golpe cuente) ----------
// dice si el escudo del Reembolso o el Bot paran el golpe
function frenaGolpe(k, tipo) {
  if (k.tInmune > 0 || k.estado === 'cae' || k.fin) return true;
  if (k.escudo > 0) {
    k.escudo = 0; k.monedas = Math.min(AJ.maxMonedas, k.monedas + 1);
    for (let i = 0; i < 12; i++) chispa(k.x, k.y, 5, azar(-40, 40), azar(-40, 40), azar(30, 70), 0.5, i & 1 ? '#5ef27a' : '#ffffff', 2);
    if (k.esJugador) aviso('¡REEMBOLSADO!', 'Ese golpe no cuenta. Y te devolvemos una moneda.', '#5ef27a');
    suena(k, 'premio'); k.tInmune = 0.8; return true;
  }
  return tipo === 'nerf' && paraBot(k);
}

// ---------- cada paso de la carrera: los efectos que duran ----------
// el tren: chispas de colores mientras dura y, al acabar, la máquina recupera el mando
function pasoTren(k, dt) {
  k.tTren -= dt;
  if (Math.random() < 0.7) chispa(k.x - Math.cos(k.ang) * 7, k.y - Math.sin(k.ang) * 7, 6, azar(-14, 14), azar(-14, 14), azar(20, 50), 0.5, Math.random() < 0.5 ? '#ff3df0' : '#ffe14d', 2.6, 30);
  if (k.tTren <= 0 && k.trenLleva) { k.trenLleva = false; if (!k.fin && !PANT.auto) k.ia = null; }
}
// el lag: cada 0,4 s el kart salta unos pasos hacia atrás
function pasoLag(k, dt) {
  k.lag.t -= dt;
  if (k.lag.t > 0) return;
  const nx = k.x - Math.cos(k.dir) * 9, ny = k.y - Math.sin(k.dir) * 9, s = supEn(PISTA, nx, ny);
  if (!ES_MURO(s) && s !== S_VACIO) { k.x = nx; k.y = ny; }
  for (let i = 0; i < 5; i++) chispa(k.x, k.y, 6, azar(-20, 20), azar(-20, 20), azar(10, 30), 0.3, i & 1 ? '#ff3348' : '#22e3ff', 2.2, 20);
  k.lag.n--; k.lag.t = 0.4; if (k.lag.n <= 0) k.lag = null;
}
// el imán: las monedas cercanas se las lleva
function pasoIman(k, dt) {
  k.tIman -= dt;
  for (const m of KD.objetos.monedasAlAlcance(k, PISTA.monedas, 48)) {
    m.t = 9; if (k.monedas < AJ.maxMonedas) k.monedas++; suena(k, 'moneda');
    for (let i = 0; i < 4; i++) chispa(m.x, m.y, 4, (k.x - m.x) * 2, (k.y - m.y) * 2, azar(20, 40), 0.35, '#ffcb3d', 2);
  }
}
function pasoObjetos2(C, dt) {
  if (SPAM.t > 0) SPAM.t -= dt;
  for (const k of C.karts) {
    if (k.escudo > 0) k.escudo -= dt;
    if (k.tBot > 0) k.tBot -= dt;
    if (k.tMartillo > 0) k.tMartillo -= dt;
    if (k.tTren > 0) pasoTren(k, dt);
    if (k.lag) pasoLag(k, dt);
    if (k.tIman > 0) pasoIman(k, dt);
  }
}

// ---------- lo que se ve: el bot que da vueltas y el martillazo (la burbuja, el lag, el influencer y el tren: efectos-objetos.js) ----------
function pintaExtrasDelKart(k, sx, sy, e) {
  if (k.tBot > 0) { const a = RELOJ * 4 + k.idx; figCosa('botmini').pinta(lx, Math.round(sx + Math.cos(a) * 11 * e), Math.round(sy - (2 + Math.abs(Math.sin(a * 2))) * e), e * 0.8, BASE_COSA, a); }
  if (k.tMartillo > 0) figCosa('martillo').pinta(lx, Math.round(sx), Math.round(sy - (k.z + 18) * e), e * 1.2, BASE_COSA, (0.45 - k.tMartillo) * 14);
}

// ---------- el spam en tu pantalla (encima del marcador) ----------
const VENTANAS_SPAM = [['¡OFERTA!', 'Solo hoy: aire.'], ['ACTUALIZA YA', '48 GB. Ahora no.'], ['1 MENSAJE NUEVO', 'Es publicidad.'], ['¡HAS GANADO!', 'Haz clic. O no.']];
function pintaEfectos(C) {
  if (SPAM.t <= 0) return;
  const t = SPAM.dur - SPAM.t;
  VENTANAS_SPAM.forEach(([a, b], i) => {
    if (t < i * 0.35 || SPAM.t < (3 - i) * 0.25) return;
    const x = [26, 120, 40, 132][i], y = [44, 58, 92, 100][i], w = 98, h = 30;
    marco(x, y, w, h, '#f4f4f8', '#1c1028', '#a8b0c8');
    lx.fillStyle = '#3a7de0'; lx.fillRect(x + 2, y + 2, w - 4, 8);
    mini(lx, tr(a), x + 4, y + 3, '#ffffff');
    lx.fillStyle = '#e63946'; lx.fillRect(x + w - 10, y + 2, 8, 8); mini(lx, 'X', x + w - 7, y + 3, '#ffffff');
    mini(lx, tr(b), x + w / 2, y + 17, '#2b2d3a', null, 'centro');
  });
}

;
// Fans of Karts · LOS EFECTOS QUE SE VEN DE LOS OBJETOS NUEVOS, en pixel art (se pintan con cada kart, encima de su dibujo):
//   · Reembolso: una burbuja transparente con el contorno pixelado; un brillo blanco le va dando la vuelta y revela el borde, con su
//     reflejo arriba a la izquierda. Al final del plazo parpadea.
//   · Lag: el kart se ve «a trozos»: dos copias desplazadas y franjas rojas y cian, como una imagen que no carga.
//   · Influencer: el móvil con el aro de luz flota encima del kart, con destellos rosas.
//   · Tren del hype: líneas de velocidad rosas y amarillas a los lados.
'use strict';

// ---------- la burbuja ----------
// los puntos de un círculo hecho a cuadraditos (el de toda la vida: punto medio), con su ángulo; se guarda por radio
const ANILLOS = new Map();
function anilloPx(r) {
  r = Math.max(3, Math.round(r));
  if (ANILLOS.has(r)) return ANILLOS.get(r);
  const vistos = new Set(), pts = [];
  let x = r, y = 0, err = 1 - r;
  while (x >= y) {
    for (const [a, b] of [[x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y]]) { const k = a + ',' + b; if (!vistos.has(k)) { vistos.add(k); pts.push([a, b, Math.atan2(b, a)]); } }
    y++;
    if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1; }
  }
  ANILLOS.set(r, pts);
  return pts;
}
const distAng = (a, b) => { const d = Math.abs(((a - b) % TAU + TAU) % TAU); return Math.min(d, TAU - d); };
function pintaBurbuja(cx, cy, R, t, final) {
  const b = Math.max(CAL, Math.round(R / 11)), r = Math.max(4, Math.round(R / b)), pts = anilloPx(r);      // cuadraditos que crecen con la cercanía: siempre de unos 11 de radio
  const px = (i, j) => lx.fillRect(Math.round(cx + i * b), Math.round(cy + j * b), b, b);
  // dentro, un velo muy suave (fila a fila, para que siga siendo de cuadraditos)
  lx.globalAlpha = final ? 0.1 : 0.18; lx.fillStyle = '#c8f2ff';
  for (let j = -r + 1; j < r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); lx.fillRect(Math.round(cx - w * b), Math.round(cy + j * b), (2 * w + 1) * b, b); }
  // un segundo aro por dentro, más flojo: el borde gana grosor y se ve sobre cualquier suelo
  lx.globalAlpha = final ? 0.18 : 0.3; lx.fillStyle = '#9fe6f8';
  for (const [i, j] of anilloPx(r - 1)) px(i, j);
  // el contorno: tenue por todo, y donde pasa el brillo se enciende (con estela)
  const a = t * 3.2;
  for (const [i, j, ang] of pts) {
    const d = distAng(ang, a), luz = d < 1.3 ? 1 - d / 1.3 : 0, base = 0.5 + 0.15 * Math.sin(ang * 3 + t * 2);
    lx.globalAlpha = Math.min(1, base + luz * 0.75); lx.fillStyle = luz > 0.5 ? '#ffffff' : luz > 0.15 ? '#c8f8ff' : '#6fd0ec';
    px(i, j);
  }
  lx.globalAlpha = 0.22; lx.fillStyle = '#1c4a66';
  for (const [i, j, ang] of anilloPx(r + 1)) if (Math.sin(ang) > 0.2) px(i, j);      // una sombrita por debajo: el borde se lee sobre la arena
  // el reflejo: un arquito blanco arriba a la izquierda y un punto
  lx.globalAlpha = 0.75; lx.fillStyle = '#ffffff';
  const rr = Math.max(2, Math.round(r * 0.62));
  for (const [i, j, ang] of anilloPx(rr)) if (ang < -1.95 && ang > -2.85) px(i, j);
  px(Math.round(-r * 0.25), Math.round(-r * 0.62));
  lx.globalAlpha = 1;
}

// ---------- el lag: copias desplazadas y franjas ----------
function pintaLag(k, sx, sy, e) {
  const rel = k.angVis - Math.atan2(k.y - CAM.y, k.x - CAM.x), y = Math.round(sy - k.z * e), d = Math.max(2, Math.round(2.5 * e)), f = Math.floor(RELOJ * 18);
  lx.globalAlpha = 0.35;
  k.fig.pinta(lx, Math.round(sx) - d - (f % 3), y, e * k.tam, BASE_KART, -rel);
  k.fig.pinta(lx, Math.round(sx) + d + (f % 2), y, e * k.tam, BASE_KART, -rel);
  lx.globalAlpha = 0.8;
  const az = azarDe(f * 7 + (k.idx | 0)), alto = Math.max(1, Math.round(e));
  for (let i = 0; i < 4; i++) {
    lx.fillStyle = i & 1 ? '#22e3ff' : '#ff3348';
    lx.fillRect(Math.round(sx + (az() - 0.5) * 22 * e), Math.round(sy - (k.z + az() * 14) * e), Math.round((4 + az() * 10) * e), alto);
  }
  lx.globalAlpha = 1;
}

// ---------- el tren del hype: líneas de velocidad ----------
function pintaTren(k, sx, sy, e) {
  const f = RELOJ * 6;
  for (let i = 0; i < 6; i++) {
    const lado = i & 1 ? 1 : -1, fase = (f + i * 0.37) % 1, x = Math.round(sx + lado * (11 + (i >> 1) * 3) * e), y = Math.round(sy - (2 + fase * 14) * e);
    lx.globalAlpha = 0.8 * (1 - fase); lx.fillStyle = i % 3 === 0 ? '#ffe14d' : '#ff3df0';
    lx.fillRect(x, y, Math.max(1, Math.round(e * 0.3)), Math.max(2, Math.round(3 * e)));
  }
  lx.globalAlpha = 1;
}

// antes del kart: el lag (el kart se ve a trompicones)
function pintaLagDelKart(k, sx, sy, e) { if (k.lag && k.estado !== 'cae') pintaLag(k, sx, sy, e); }
function pintaImanDelKart(k, sx, sy, e) {
  const bote = Math.sin(RELOJ * 5) * 1.5;
  figCosa('influencer').pinta(lx, Math.round(sx), Math.round(sy - (k.z + 21 + bote) * e), e * 0.32, BASE_COSA, RELOJ * 2);
  if ((RELOJ * 8) % 1 < 0.5) { lx.fillStyle = '#ff8fc8'; const s = Math.max(1, Math.round(e)); lx.fillRect(Math.round(sx + 7 * e), Math.round(sy - (k.z + 26 + bote) * e), s, s); lx.fillRect(Math.round(sx - 8 * e), Math.round(sy - (k.z + 20 + bote) * e), s, s); }
}
// encima del kart: el tren, el imán del influencer y la burbuja del escudo (nada si va por debajo de un puente)
function pintaEfectosEncima(k, sx, sy, e) {
  if (alzaPuente(k) === null) return;      // escondido bajo un puente
  if (k.tTren > 0) pintaTren(k, sx, sy, e);
  if (k.tIman > 0) pintaImanDelKart(k, sx, sy, e);
  if (k.escudo > 0 && (k.escudo > 2 || (RELOJ * 8) % 1 < 0.6)) pintaBurbuja(sx, sy - (k.z + 7 * k.tam) * e, 10 * e * k.tam, RELOJ + k.idx * 0.1, k.escudo <= 2);
}

;
// Fans of Karts (prototipo) · EL MARCADOR: lo que se ve encima de la carrera. Arriba, la vuelta, las monedas, el objeto (con su ruleta),
// el tiempo y el mapa pequeño con un punto por piloto; abajo, el puesto en grande y la cinta del comentarista; en el centro, los avisos
// (¡NERFEADO!, ¡ÚLTIMA VUELTA!…) y la cuenta atrás.
'use strict';

const AVISO = { t1: '', t2: '', color: '#ffffff', t: 0 };
let HM = 0;      // cuánto se aparta el marcador de los lados (con el móvil tumbado, para que los botones del dedo no lo tapen)
const TICKER = { txt: '', t: 0, x: 0, w: 0 };
// un aviso grande en el centro (dos líneas) y una frase del comentarista en la cinta de abajo
function aviso(t1, t2 = '', color = '#ffffff') { AVISO.t1 = tr(t1); AVISO.t2 = tr(t2); AVISO.color = color; AVISO.t = 2.1; }
function comenta(txt) { TICKER.txt = tr(txt); TICKER.w = anchoTexto(TICKER.txt); TICKER.x = PW + 4; TICKER.t = 1; }

const COLOR_PUESTO = ['#ffcb3d', '#dfe6f2', '#e89a5a', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'];
function caja(x, y, w, h, fondo = 'rgba(28,16,40,0.62)') { lx.fillStyle = fondo; lx.fillRect(x + 1, y, w - 2, h); lx.fillRect(x, y + 1, w, h - 2); }

function pintaMarcador(C, dt) {
  const yo = C.jugador, L = HM, R = PW - HM;      // los bordes izquierdo y derecho del marcador
  pintaVueltaYMonedas(yo, C, L);
  pintaObjetoDelMarcador(yo);
  pintaTiempoYMapa(C, yo, R);
  pintaPuestoGrande(C, yo, L);
  pintaCinta(dt);
  pintaAvisosCentrales(C, yo, dt);
}
function pintaVueltaYMonedas(yo, C, L) {
  caja(L + 3, 3, 50, 23);
  mini(lx, tr('VUELTA'), L + 7, 6, '#bdb6d6');
  escribe(lx, Math.min(C.vueltas, Math.max(1, yo.vuelta)) + '/' + C.vueltas, L + 49, 5, '#ffffff', '#1c1028', 'der');
  lx.drawImage(iconoMoneda(), L + 6, 14);
  escribe(lx, '×' + (yo.monedas < 10 ? '0' : '') + yo.monedas, L + 19, 16, yo.monedas >= AJ.maxMonedas ? '#ffcb3d' : '#ffffff', '#1c1028');
}
function pintaObjetoDelMarcador(yo) {
  caja(108, 3, 24, 24, 'rgba(28,16,40,0.7)');
  lx.strokeStyle = yo.objeto ? '#ffcb3d' : '#6e6890'; lx.lineWidth = 1; lx.strokeRect(108.5, 3.5, 23, 23);
  const idObj = yo.tRuleta > 0 ? LISTA_OBJETOS[Math.floor(RELOJ * 14) % LISTA_OBJETOS.length] : yo.objeto;
  if (!idObj) return;
  const ic = iconoDe(OBJETOS[idObj].fig);
  lx.drawImage(ic.c, 0, 0, ic.w, ic.h, Math.round(120 - ic.ax), Math.round(23 - ic.ay), ic.w, ic.h);
  if (yo.objeto && yo.tRuleta <= 0) {
    if (yo.usos > 1) mini(lx, '×' + yo.usos, 130, 20, '#ffcb3d', '#1c1028', 'der');
    mini(lx, tr(OBJETOS[yo.objeto].nombre), 120, 29, '#ffffff', '#1c1028', 'centro');
  }
}
function puntoDelMini(k, m, MX) { return [MX + Math.floor(k.x / m.esc), 17 + Math.floor(k.y / m.esc)]; }
function pintaRivalEnMini(k, m, MX) {
  const [mx, my] = puntoDelMini(k, m, MX);
  lx.fillStyle = '#1c1028'; lx.fillRect(mx - 1, my - 1, 3, 3); lx.fillStyle = k.piloto.color; lx.fillRect(mx, my, 1, 1); lx.fillRect(mx - 1, my, 3, 1); lx.fillRect(mx, my - 1, 1, 3);
}
function pintaYoEnMini(yo, m, MX) {
  const [mx, my] = puntoDelMini(yo, m, MX);
  lx.fillStyle = '#1c1028'; lx.fillRect(mx - 2, my - 2, 5, 5); lx.fillStyle = (RELOJ * 4) % 1 < 0.5 ? '#ffffff' : yo.piloto.color; lx.fillRect(mx - 1, my - 1, 3, 3);
}
function pintaMiniMapa(C, yo, R) {
  const m = PISTA.mini, MX = R - 54;
  if (C.espejo) { lx.save(); lx.setTransform(-1, 0, 0, 1, 2 * MX + m.c.width, 0); }      // el espejo: el mapa también, del revés
  lx.globalAlpha = 0.85; lx.drawImage(m.c, MX, 17); lx.globalAlpha = 1;
  for (let i = C.orden.length - 1; i >= 0; i--) if (C.orden[i] !== yo) pintaRivalEnMini(C.orden[i], m, MX);
  pintaYoEnMini(yo, m, MX);
  if (C.espejo) lx.restore();
  if (C.crono && SAVE.crono[C.def.id]) mini(lx, tr('RÉCORD') + ' ' + tiempoTxt(SAVE.crono[C.def.id]), R - 18, 16 + m.c.height + 3, '#ffe9a8', '#1c1028', 'der');
}
function pintaTiempoYMapa(C, yo, R) {
  caja(R - 59, 3, 44, 11);
  escribe(lx, tiempoTxt(C.reloj), R - 18, 5, '#ffffff', '#1c1028', 'der');
  pintaMiniMapa(C, yo, R);
  caja(R - 12, 3, 9, 11); lx.fillStyle = '#ffffff'; lx.fillRect(R - 10, 6, 2, 5); lx.fillRect(R - 7, 6, 2, 5);      // el botón de pausa
}
function pintaPuestoGrande(C, yo, L) {
  if (C.crono) return;
  const pt = puestoTxt(yo.puesto), num = String(yo.puesto), col = COLOR_PUESTO[yo.puesto - 1];
  const py = HM ? 30 : 121;        // con los botones del dedo a los lados, el puesto sube bajo las monedas
  escribeB(lx, num, L + 6, py, col, '#1c1028', 'izq', HM ? 3 : 4);
  escribeB(lx, pt.slice(num.length), L + 8 + anchoTexto(num, HM ? 3 : 4), py + 1, col, '#1c1028', 'izq', HM ? 1 : 2);
}
function pintaCinta(dt) {
  if (TICKER.t <= 0) return;
  TICKER.x -= dt * 62;
  if (TICKER.x < -TICKER.w - 6) { TICKER.t = 0; return; }
  lx.fillStyle = 'rgba(28,16,40,0.72)'; lx.fillRect(58, 148, PW - 58, 11); lx.save(); lx.beginPath(); lx.rect(60, 148, PW - 62, 11); lx.clip();
  escribe(lx, TICKER.txt, Math.round(TICKER.x), 150, '#ffe9a8', null); lx.restore();
}
function pintaCuentaAtras(C) {
  const n = Math.ceil(C.tCuenta);
  if (n <= 3 && n >= 1) { const f = C.tCuenta - (n - 1); escribeB(lx, String(n), PW / 2, 52 - Math.round(f * 6), n === 1 ? '#5ef27a' : '#ffcb3d', '#1c1028', 'centro', 5); }
  else if (n > 3) { caja(40, 55, 160, 15); escribe(lx, tr('Conectando con los servidores…'), PW / 2, 59, '#ffffff', '#1c1028', 'centro'); }
  caja(58, 147, 180, 11, 'rgba(28,16,40,0.72)');
  mini(lx, tr(ENT.tactil ? 'SALIDA TURBO: APRIETA DERRAPE JUSTO ANTES DEL YA' : 'SALIDA TURBO: ACELERA JUSTO ANTES DEL YA'), 148, 150, '#ffe9a8', null, 'centro');
}
function pintaAvisoGrande(dt) {
  if (AVISO.t <= 0) return;
  AVISO.t -= dt;
  const y = 64 - Math.round(Math.max(0, AVISO.t - 1.9) * 60);
  if (!(AVISO.t > 0.25 || (RELOJ * 16) & 1)) return;
  const e = anchoTexto(AVISO.t1, 2) > PW - 12 ? 1 : 2;
  escribeB(lx, AVISO.t1, PW / 2, y, AVISO.color, '#1c1028', 'centro', e);
  if (AVISO.t2) escribeB(lx, AVISO.t2, PW / 2, y + (e === 2 ? 19 : 11), '#ffffff', '#1c1028', 'centro');
}
function pintaAvisosCentrales(C, yo, dt) {
  if (C.estado === 'cuenta') pintaCuentaAtras(C);
  else if (C.estado === 'corre' && C.reloj < 0.9) escribeB(lx, tr('¡YA!'), PW / 2, 50, '#5ef27a', '#1c1028', 'centro', 5);
  pintaAvisoGrande(dt);
  if (yo.tContra > 1.1 && (RELOJ * 3) % 1 < 0.7) { escribeB(lx, tr('¡SENTIDO CONTRARIO!'), PW / 2, 100, '#ff3348', '#1c1028', 'centro'); mini(lx, tr('NO ES UN BUG: ES UNA FUNCIÓN'), PW / 2, 111, '#ffffff', '#1c1028', 'centro'); }
  if (C.tCierre >= 0 && C.estado === 'corre') escribeB(lx, trf('CIERRE EN %1', Math.ceil(C.tCierre)), PW / 2, 36, '#ff3348', '#1c1028', 'centro');
}
// la moneda pequeña del marcador (un dibujito de 10 × 10)
let ICONO_MONEDA = null;
function iconoMoneda() {
  if (ICONO_MONEDA) return ICONO_MONEDA;
  const [c, x] = lienzo(10, 10), filas = ['..oooo..', '.oAAAAo.', 'oAABBAAo', 'oABAABAo', 'oABAABAo', 'oAABBAAo', '.oAAAAo.', '..oooo..'], col = { o: '#1c1028', A: '#ffcb3d', B: '#fff3a0' };
  filas.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] !== '.') { x.fillStyle = col[f[i]]; x.fillRect(i + 1, j + 1, 1, 1); } });
  return (ICONO_MONEDA = c);
}
