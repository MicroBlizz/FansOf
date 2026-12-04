// Fans Of · paquete games/snakes/paquetes/juego-1.js (construir, ADR 276): 31 archivos; la tabla de líneas va en games/snakes/paquetes/juego-1.js.lineas.json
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
// Fans of Snakes · Guardado: el récord, las monedas, el sonido y el control elegido, en localStorage (clave SAVE_KEY, de js/ajustes.js).
'use strict';

const SAVE = {
  record: 0,       // mejor puntuación
  monedas: 0,      // las que da la Demolición (todavía no se gastan en nada)
  partidas: 0,
  musica: 1,       // 0 o 1
  efectos: 1,      // 0 o 1
  daltonico: 0,    // 1: manzanas azules en vez de rojas
  fases: {},       // estrellas de cada fase de los Mundos: { 'jardin-1': 3, ... }
  piel: 'clasica', pieles: ['clasica'],   // la piel puesta y las compradas (js/tienda.js)
  reto: null,      // el Reto diario de hoy: { dia, mejor, manzanas, seg, intentos, subida }
  misiones: null,  // las misiones del día: { dia, lista: [{ id, n, va, cobrada }] }
  marcaSubida: 0,  // la mejor marca de Infinito que ya está en el ranking mundial
  tutorial: 0,     // 1 cuando ya se ha jugado la primera partida con consejos
  vsGanados: 0,
  control: 'toques',   // cómo se gira con el dedo: 'toques' | 'cruz' | 'palanca' | 'deslizar' (se elige en Opciones)
  menuMus: 'menu', // la canción a la que vuelve el motor de la serie al acabar una corta (ganar o perder)
};

function cargaGuarda() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    for (const k in SAVE) if (k in d && k !== 'menuMus') SAVE[k] = d[k];
  } catch (e) { /* sin guardado: valores de fábrica */ }
}

function guarda() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
  if (typeof CUENTA !== 'undefined') CUENTA.cambio();   // la partida en la nube (core): monedas, pieles y progreso no se pierden al cambiar de móvil
}

;
// Fans of Snakes · Dibujo: ayudas para pintar en el canvas (cajas redondeadas, letra con borde, botones).
// G es el pincel (lo crea js/principal.js). Todo se mide en el mundo de 200 de ancho.
'use strict';

let G = null;

// caja redondeada; fill o stroke pueden ser null
function caja(x, y, w, h, r, fill, stroke, lw = 1.5) {
  G.beginPath();
  G.moveTo(x + r, y); G.arcTo(x + w, y, x + w, y + h, r); G.arcTo(x + w, y + h, x, y + h, r);
  G.arcTo(x, y + h, x, y, r); G.arcTo(x, y, x + w, y, r); G.closePath();
  if (fill) { G.fillStyle = fill; G.fill(); }
  if (stroke) { G.strokeStyle = stroke; G.lineWidth = lw; G.stroke(); }
}

// letra con borde (Baloo 2); alin: 'left' | 'center' | 'right'
function letra(txt, x, y, tam, color = '#fff', alin = 'center', borde = '#06110a', lw = 3, peso = 800) {
  G.font = `${peso} ${tam}px "Baloo 2", system-ui, sans-serif`;
  G.textAlign = alin; G.textBaseline = 'middle'; G.lineJoin = 'round';
  if (borde && lw > 0) { G.lineWidth = lw; G.strokeStyle = borde; G.strokeText(txt, x, y); }
  G.fillStyle = color; G.fillText(txt, x, y);
}

// letra sin borde y en monoespaciada: para el marcador y el modo retro
function letraMono(txt, x, y, tam, color, alin = 'center', peso = 700) {
  G.font = `${peso} ${tam}px ui-monospace, Menlo, Consolas, monospace`;
  G.textAlign = alin; G.textBaseline = 'middle';
  G.fillStyle = color; G.fillText(txt, x, y);
}

// un botón grande con su sombra; devuelve su rectángulo para el dedo
function boton(txt, x, y, w, h, col = '#3ddc84', colTxt = '#06110a') {
  caja(x, y + 3, w, h, 8, '#06110a', null);
  caja(x, y, w, h, 8, col, '#06110a', 2);
  letra(txt, x + w / 2, y + h / 2 + 1, 13, colTxt, 'center', null, 0);
  return { x, y, w, h };
}

const dentro = (r, px, py) => r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;

// un círculo (manzana, moneda…)
function circulo(x, y, r, fill, stroke, lw = 1.5) {
  G.beginPath(); G.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { G.fillStyle = fill; G.fill(); }
  if (stroke) { G.strokeStyle = stroke; G.lineWidth = lw; G.stroke(); }
}

// el tono del arcoíris del Frenesí, según el segmento y el tiempo
const arcoiris = (i, t, l = 55) => `hsl(${(i * 18 + t * 240) % 360} 95% ${l}%)`;

// ---------- botones de las pantallas (portada, mapa, tienda, ranking, final…) ----------
// Cada fotograma se vacía la lista (js/pantalla.js) y cada botón dibujado se apunta con su acción; un toque (js/entrada.js)
// busca el último botón que esté debajo del dedo. Así cada pantalla solo dibuja sus botones y ya responden.
const UI = [];
function botonUI(txt, x, y, w, h, accion, col = '#3ddc84', colTxt = '#06110a', tam = 9) {
  caja(x, y + 2.5, w, h, 7, '#06110a', null);
  caja(x, y, w, h, 7, col, '#06110a', 1.8);
  letra(txt, x + w / 2, y + h / 2 + 0.5, tam, colTxt, 'center', null, 0);
  UI.push({ x, y, w, h, accion });
}
function zonaUI(x, y, w, h, accion) { UI.push({ x, y, w, h, accion }); }
function toqueUI(px, py) {
  for (let i = UI.length - 1; i >= 0; i--) if (dentro(UI[i], px, py)) { SONIDO.boton(); UI[i].accion(); return true; }
  return false;
}

// una estrella de cinco puntas (las de las fases), llena o vacía
function estrella(x, y, r, llena = true) {
  G.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; G.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  G.closePath(); G.fillStyle = llena ? '#ffd54a' : '#1b3a28'; G.fill(); G.strokeStyle = '#06110a'; G.lineWidth = Math.max(0.8, r * 0.22); G.lineJoin = 'round'; G.stroke();
}

;
// Fans of Snakes · Azar: lo que decide el juego (dónde sale la manzana, qué cartas y qué locuras) pasa por azar(). Normalmente es
// Math.random; en el Reto diario lleva una SEMILLA (la fecha) y sale la misma secuencia para todo el mundo. Los adornos (chispas,
// temblor) siguen con Math.random: no cambian la partida.
'use strict';

let SEMILLA = null;
function siembra(texto) {   // null = azar de verdad
  if (texto === null) { SEMILLA = null; return; }
  let h = 1779033703 ^ texto.length;
  for (let i = 0; i < texto.length; i++) { h = Math.imul(h ^ texto.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  SEMILLA = h >>> 0;
}
function azar() {
  if (SEMILLA === null) return Math.random();
  SEMILLA = (SEMILLA + 0x6D2B79F5) >>> 0;   // mulberry32
  let t = SEMILLA; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const azarEntero = n => Math.floor(azar() * n);

// el día de hoy en España (el del reto diario y las misiones), como '2026-10-23'
function hoy() {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
  catch (e) { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
}

;
// Fans of Snakes · Efectos: chispas, monedas que vuelan, números que suben, el «¡Uy!» del roce y el temblor de pantalla.
// Son solo adorno: la partida (js/partida.js) no depende de nada de aquí.
'use strict';

const PART = [];   // partículas: { x, y, vx, vy, t, dur, r, col, g (gravedad), forma }
const NUMS = [];   // números y letreros que suben: { x, y, txt, t, col, tam }
const TEMBLOR = { t: 0, fuerza: 0 };

function chispa(x, y, col, n = 8, vel = 60, forma = 'punto') {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = vel * (0.4 + Math.random() * 0.8);
    PART.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, dur: 0.35 + Math.random() * 0.3, r: 1.2 + Math.random() * 1.6, col, g: 60, forma });
  }
}

// una moneda que salta desde una casilla cortada
function monedaVuela(x, y) {
  const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, v = 90 + Math.random() * 60;
  PART.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, dur: 0.7 + Math.random() * 0.3, r: 3, col: '#ffd54a', g: 220, forma: 'moneda' });
}

function numero(x, y, txt, col = '#fff', tam = 9) {
  const medio = String(txt).length * tam * 0.3;   // que no se salga por los lados
  x = Math.max(medio + 4, Math.min(PAN.W - medio - 4, x));
  NUMS.push({ x, y, txt, t: 0, col, tam });
}

function tiembla(fuerza = 2, t = 0.2) { TEMBLOR.fuerza = Math.max(TEMBLOR.fuerza, fuerza); TEMBLOR.t = Math.max(TEMBLOR.t, t); }

function avanzaEfectos(dt) {
  for (let i = PART.length - 1; i >= 0; i--) {
    const p = PART[i]; p.t += dt;
    if (p.t >= p.dur) { PART.splice(i, 1); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  }
  for (let i = NUMS.length - 1; i >= 0; i--) { const n = NUMS[i]; n.t += dt; n.y -= 22 * dt; if (n.t > 0.9) NUMS.splice(i, 1); }
  if (TEMBLOR.t > 0) { TEMBLOR.t -= dt; if (TEMBLOR.t <= 0) TEMBLOR.fuerza = 0; }
}

// desplaza el pincel si la pantalla tiembla (se llama antes de pintar el tablero)
function aplicaTemblor() {
  if (TEMBLOR.t <= 0) return;
  G.translate((Math.random() - 0.5) * 2 * TEMBLOR.fuerza, (Math.random() - 0.5) * 2 * TEMBLOR.fuerza);
}

function pintaEfectos(retro = false) {
  for (const p of PART) {
    const k = 1 - p.t / p.dur;
    if (retro) { G.fillStyle = RETRO.tinta; G.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2); continue; }
    G.globalAlpha = Math.min(1, k * 2);
    if (p.forma === 'moneda') { circulo(p.x, p.y, p.r, '#ffd54a', '#8a5a00', 1); circulo(p.x, p.y, p.r * 0.45, '#fff2b0', null); }
    else circulo(p.x, p.y, p.r * k, p.col, null);
  }
  G.globalAlpha = 1;
  for (const n of NUMS) {
    G.globalAlpha = Math.min(1, (0.9 - n.t) * 3);
    if (retro) letraMono(n.txt, n.x, n.y, n.tam, RETRO.tinta); else letra(n.txt, n.x, n.y, n.tam, n.col, 'center', '#06110a', 2.5);
  }
  G.globalAlpha = 1;
}

;
// Fans of Snakes · Tablero: la cuadrícula de casillas, dónde cae en pantalla, y cómo se pintan el fondo, la serpiente,
// las manzanas y los ítems locos. Las reglas (moverse, comer, morir) están en js/partida.js; esto solo mide y pinta.
'use strict';

const COLS = 14;
let ROWS = 20;                              // las filas dependen del alto del móvil (de 20 a 34): el tablero llega hasta abajo
const ALTO_HUD = 44;                        // arriba: el marcador y la franja de la locura, el objetivo o el rival (js/hud.js)
const TAB = { x0: 0, y0: ALTO_HUD, c: 14, w: 0, h: 0 };   // dónde cae el tablero en el mundo (c = lado de la casilla)

// el tablero ocupa todo el ancho y, de alto, todo lo que queda bajo el marcador. Las filas solo cambian fuera de la partida
// (si el móvil gira a mitad de partida, la casilla se encoge para que quepa)
function calculaTablero(W, H) {
  const c = Math.floor((W - 6) / COLS * 10) / 10;
  if (typeof enPartida !== 'function' || !enPartida()) ROWS = Math.max(20, Math.min(34, Math.floor((H - ALTO_HUD - 4) / c)));
  TAB.c = Math.min(c, (H - ALTO_HUD - 4) / ROWS);
  TAB.w = TAB.c * COLS; TAB.h = TAB.c * ROWS;
  TAB.x0 = (W - TAB.w) / 2;
  TAB.y0 = ALTO_HUD;
}
// la fila donde sale la serpiente (los dibujos de muros dejan libre esa fila)
const filaSalida = () => Math.floor(10 * ROWS / 20);

// centro de una casilla en el mundo
const cx = c => TAB.x0 + (c + 0.5) * TAB.c;
const cy = r => TAB.y0 + (r + 0.5) * TAB.c;
const mismaCasilla = (a, b) => a[0] === b[0] && a[1] === b[1];

// la lista de casillas ocupadas (serpiente, manzanas e ítems) para no poner nada encima
function casillaLibre() {
  const ocupadas = new Set();
  for (const s of JUEGO.serp) ocupadas.add(s[0] + ',' + s[1]);
  for (const m of JUEGO.manzanas) ocupadas.add(m[0] + ',' + m[1]);
  for (const it of JUEGO.items) ocupadas.add(it.c + ',' + it.r);
  for (const k of JUEGO.muros) ocupadas.add(k);
  if (ocupadas.size >= COLS * ROWS - 2) return null;
  for (let i = 0; i < 200; i++) {
    const c = azarEntero(COLS), r = azarEntero(ROWS);
    if (!ocupadas.has(c + ',' + r)) return [c, r];
  }
  return null;
}

// ---------- pintar ----------

function pintaFondo(retro) {
  const { x0, y0, w, h, c } = TAB;
  if (retro) {   // pantalla de un solo color, con el borde grueso de la carcasa
    G.fillStyle = RETRO.fondo; G.fillRect(x0 - 3, y0 - 3, w + 6, h + 6);
    G.fillStyle = RETRO.tinta; G.fillRect(x0 - 3, y0 - 3, w + 6, 2); G.fillRect(x0 - 3, y0 + h + 1, w + 6, 2);
    G.fillRect(x0 - 3, y0 - 3, 2, h + 6); G.fillRect(x0 + w + 1, y0 - 3, 2, h + 6);
    return;
  }
  const fr = esFrenesi(), t = JUEGO.t;
  caja(x0 - 3, y0 - 3, w + 6, h + 6, 5, fr ? `hsl(${(t * 120) % 360} 70% 10%)` : TEMA.fondo, fr ? arcoiris(0, t, 60) : TEMA.borde, 2);
  G.strokeStyle = fr ? `hsl(${(t * 120 + 180) % 360} 80% 28%)` : TEMA.rejilla; G.lineWidth = 0.6;
  G.beginPath();
  for (let i = 1; i < COLS; i++) { G.moveTo(x0 + i * c, y0); G.lineTo(x0 + i * c, y0 + h); }
  for (let j = 1; j < ROWS; j++) { G.moveTo(x0, y0 + j * c); G.lineTo(x0 + w, y0 + j * c); }
  G.stroke();
}

function pintaManzanas(retro) {
  const c = TAB.c;
  for (const m of JUEGO.manzanas) {
    const x = cx(m[0]), y = cy(m[1]);
    if (retro) {   // una manzana de 5 píxeles gordos
      const p = c / 5; G.fillStyle = RETRO.tinta;
      G.fillRect(x - p * 1.5, y - p * 2, p, p); G.fillRect(x - p * 2, y - p, p, p); G.fillRect(x, y - p, p, p);
      G.fillRect(x - p * 1.5, y, p, p); G.fillRect(x - p * 2, y + p, p, p); G.fillRect(x, y + p, p, p);
      continue;
    }
    const oro = esFrenesi(), r = c * 0.36 + Math.sin(JUEGO.t * 6 + m[0]) * 0.4;
    circulo(x, y + 0.5, r, oro ? '#ffd54a' : SAVE.daltonico ? '#2f8cff' : '#ff4d4d', '#06110a', 1.2);
    circulo(x - r * 0.35, y - r * 0.25, r * 0.25, oro ? '#fff2b0' : SAVE.daltonico ? '#a8d0ff' : '#ff9d9d', null);
    G.fillStyle = '#3ddc84'; G.fillRect(x - 0.8, y - r - 2.5, 1.6, 2.5);
  }
}

function pintaItems(retro) {
  const c = TAB.c;
  for (const it of JUEGO.items) {
    const x = cx(it.c), y = cy(it.r), lat = c * 0.8, rebote = Math.sin(JUEGO.t * 5 + it.r) * 0.8;
    if (retro) { G.fillStyle = RETRO.tinta; G.fillRect(x - lat / 2, y - lat / 2, lat, lat); G.fillStyle = RETRO.fondo; G.fillRect(x - 1, y - 3, 2, 4); G.fillRect(x - 1, y + 2, 2, 1); continue; }
    caja(x - lat / 2, y - lat / 2 + rebote, lat, lat, 3, '#ffd54a', '#06110a', 1.2);
    letra('?', x, y + 0.6 + rebote, c * 0.75, '#06110a', 'center', null, 0);
  }
}

function pintaSerpiente(retro) {
  const S = JUEGO.serp, c = TAB.c, fr = esFrenesi(), t = JUEGO.t;
  if (retro) {   // cuadrados macizos, sin redondear, con un hueco de un píxel entre ellos
    G.fillStyle = RETRO.tinta; const g = Math.max(1, c * 0.1);
    for (const s of S) G.fillRect(cx(s[0]) - c / 2 + g / 2, cy(s[1]) - c / 2 + g / 2, c - g, c - g);
    return;
  }
  for (let i = S.length - 1; i >= 1; i--) {
    const s = S[i], k = 1 - i / S.length * 0.35, lat = c * (0.86 - (i / S.length) * 0.18);
    const col = fr ? arcoiris(i, t) : colorPiel(i, S.length, t, false);
    caja(cx(s[0]) - lat / 2, cy(s[1]) - lat / 2, lat, lat, 3, col, '#06110a', 1);
  }
  // la cabeza: más grande, con ojos que miran hacia donde va
  const h = S[0], lat = c * 0.96, x = cx(h[0]), y = cy(h[1]), [dx, dy] = JUEGO.dir;
  caja(x - lat / 2, y - lat / 2, lat, lat, 4, fr ? '#ffffff' : colorPiel(0, S.length, t, true), '#06110a', 1.4);
  const ox = dy !== 0 ? 2.6 : 0, oy = dx !== 0 ? 2.6 : 0, ax = dx * 1.8, ay = dy * 1.8;
  for (const sg of [1, -1]) {
    circulo(x + ax + ox * sg, y + ay + oy * sg, 1.9, '#fff', '#06110a', 0.8);
    circulo(x + ax * 1.4 + ox * sg, y + ay * 1.4 + oy * sg, 0.9, '#06110a', null);
  }
  if (JUEGO.uyT > 0) {   // el ¡Uy! del roce: un brillo alrededor de la cabeza
    G.globalAlpha = Math.min(1, JUEGO.uyT * 4); circulo(x, y, lat * 0.9, null, '#fff', 1.5); G.globalAlpha = 1;
  }
}

;
// Fans of Snakes · Muros y tema del tablero. Los muros son casillas que matan como la pared (el Escudo rebota en ellos; el
// Portal no los atraviesa). Se ponen con un DIBUJO (lista de abajo) al empezar la partida (js/modos.js) y, en el VS, el
// rival te los lanza de uno en uno. El TEMA son los colores del tablero: el de cada mundo (js/mundos.js) o el de siempre.
'use strict';

const TEMA_BASE = { fondo: '#0b1f14', rejilla: '#153a24', borde: '#2a4a36', muro: '#5b6b62', muroLuz: '#8fa39a' };
let TEMA = TEMA_BASE;

const esMuro = n => JUEGO.muros.has(n[0] + ',' + n[1]);
function ponMuro(c, r) { if (c >= 0 && c < COLS && r >= 0 && r < ROWS) JUEGO.muros.add(c + ',' + r); }
// los dibujos están hechos para 20 filas; en un tablero más alto cada fila del dibujo se estira a las que le tocan
let ESTIRA = false;
function ponMuroDibujo(c, r) {
  if (!ESTIRA) { ponMuro(c, r); return; }
  const k = ROWS / 20, a = Math.floor(r * k), b = Math.max(a, Math.floor((r + 1) * k) - 1);
  for (let rr = a; rr <= b; rr++) if (rr !== filaSalida()) ponMuro(c, rr);
}
function ponDibujo(nombre) { ESTIRA = true; DIBUJOS_MUROS[nombre](); ESTIRA = false; }

// los dibujos de muros, para 14 x 20 (se estiran si hay más filas; la serpiente sale en la fila 10, columnas 2 a 5, hacia la
// derecha: se deja libre)
const DIBUJOS_MUROS = {
  ninguno: () => {},
  esquinas: () => { for (const [c, r] of [[1, 1], [12, 1], [1, 18], [12, 18]]) for (let i = 0; i < 3; i++) { ponMuroDibujo(c + (c < 7 ? i : -i), r); ponMuroDibujo(c, r + (r < 10 ? i : -i)); } },
  barras: () => { for (let c = 3; c <= 10; c++) { ponMuroDibujo(c, 5); ponMuroDibujo(c, 15); } },
  escritorios: () => { for (const [c, r] of [[2, 3], [9, 3], [2, 15], [9, 15], [5, 6], [6, 13]]) for (let i = 0; i < 3; i++) ponMuroDibujo(c + i, r); },
  cruz: () => { for (let r = 2; r <= 17; r++) if (r < 8 || r > 12) ponMuroDibujo(7, r); for (let c = 1; c <= 12; c++) if (c < 5 || c > 9) ponMuroDibujo(c, 4), ponMuroDibujo(c, 16); },
  columnas: () => { for (const c of [3, 7, 11]) for (let r = 2; r <= 17; r++) if (r !== 9 && r !== 10 && r !== 11 && r % 5 !== 0) ponMuroDibujo(c, r); },
  marco: () => { for (let c = 2; c <= 11; c++) { if (c < 6 || c > 8) { ponMuroDibujo(c, 2); ponMuroDibujo(c, 17); } } for (let r = 2; r <= 17; r++) { if (r < 8 || r > 12) { ponMuroDibujo(1, r); ponMuroDibujo(12, r); } } },
  zigzag: () => { for (let i = 0; i < 6; i++) { ponMuroDibujo(2 + i, 3 + i); ponMuroDibujo(11 - i, 13 + i); } for (let c = 9; c <= 12; c++) ponMuroDibujo(c, 6); for (let c = 1; c <= 4; c++) ponMuroDibujo(c, 15); },
  laberinto: () => { for (let c = 0; c <= 9; c++) ponMuroDibujo(c, 4); for (let c = 4; c <= 13; c++) ponMuroDibujo(c, 15); for (let r = 6; r <= 8; r++) ponMuroDibujo(10, r); for (let r = 12; r <= 13; r++) ponMuroDibujo(3, r); },
};

// muros al azar (Reto diario): unos cuantos tramos sueltos lejos de la salida
function murosAlAzar(n) {
  for (let i = 0; i < n; i++) {
    const largo = 2 + azarEntero(3), vert = azar() < 0.5;
    let c = azarEntero(COLS), r = azarEntero(20);   // en el espacio de 20 filas de los dibujos
    if (Math.abs(r - 10) <= 1) r = r < 10 ? r - 3 : r + 3;
    for (let k = 0; k < largo; k++) { const rr = vert ? r + k : r; if (Math.abs(rr - 10) > 1) ponMuroDibujo(vert ? c : c + k, rr); }   // la fila de salida, libre
  }
}

// en el VS: un muro donde no moleste de golpe (lejos de la cabeza y libre)
function muroDeAtaque() {
  const h = JUEGO.serp[0];
  for (let i = 0; i < 40; i++) {
    const p = casillaLibre(); if (!p) return null;
    if (Math.abs(p[0] - h[0]) + Math.abs(p[1] - h[1]) >= 4) { ponMuro(p[0], p[1]); return p; }
  }
  return null;
}

function pintaMuros(retro) {
  const c = TAB.c;
  for (const k of JUEGO.muros) {
    const [mc, mr] = k.split(',').map(Number), x = cx(mc) - c / 2, y = cy(mr) - c / 2;
    if (retro) { G.fillStyle = RETRO.tinta; G.fillRect(x + 1, y + 1, c - 2, c - 2); G.fillStyle = RETRO.fondo; G.fillRect(x + c / 2 - 1, y + c / 2 - 1, 2, 2); continue; }
    caja(x + 0.5, y + 0.5, c - 1, c - 1, 2, TEMA.muro, '#06110a', 1);
    G.fillStyle = TEMA.muroLuz; G.fillRect(x + 2, y + 2, c - 5, 1.5);   // el brillo de arriba
    G.strokeStyle = 'rgba(6,17,10,0.45)'; G.lineWidth = 0.8; G.beginPath(); G.moveTo(x + 1, y + c / 2); G.lineTo(x + c - 1, y + c / 2); G.stroke();   // la junta de los ladrillos
  }
}

;
// Fans of Snakes · Frenesí: la barra se carga rozando tu propia cola (¡Uy!) y, menos, comiendo. Llena, explota:
// FRENESI_SEG segundos de neón, música acelerada, manzanas doradas que valen x10 y la Demolición: cruzar tu propio
// cuerpo ya no mata, lo corta, y cada casilla cortada es una moneda.
'use strict';

const FRENESI_SEG = 10;        // cuánto dura
const CARGA_UY = 0.1;          // cuánto llena cada roce
const CARGA_MANZANA = 0.07;    // y cada manzana (más si vas de racha: js/partida.js)
const MULT_FRENESI = 10;       // las manzanas valen esto durante el Frenesí
const PUNTOS_CORTE = 5;        // puntos por casilla cortada (además de la moneda), por el multiplicador

const esFrenesi = () => JUEGO.frenesiT > 0;

function cargaFrenesi(cuanto) {
  if (esFrenesi()) return;
  JUEGO.frenesi = Math.min(1, JUEGO.frenesi + cuanto * factorCarga());
  if (JUEGO.frenesi >= 1) activaFrenesi();
}

function activaFrenesi() {
  JUEGO.frenesiT = JUEGO.frenesiDur = segundosFrenesi(); JUEGO.frenesi = 0; JUEGO.mult = MULT_FRENESI;
  JUEGO.frenesis++; mision('frenesi', 1); ataqueFrenesi(); tutoAviso('frenesi', true);
  for (let i = 0; i < 3; i++) { const p = casillaLibre(); if (p) JUEGO.manzanas.push(p); }   // lluvia de manzanas doradas
  const h = JUEGO.serp[0]; chispa(cx(h[0]), cy(h[1]), '#ffd54a', 24, 110); tiembla(3, 0.35);
  numero(100, TAB.y0 + 60, tr('¡FRENESÍ!'), '#ffd54a', 18);
  SONIDO.frenesi();
}

function avanzaFrenesi(dt) {
  if (!esFrenesi()) return;
  JUEGO.frenesiT -= dt;
  if (JUEGO.frenesiT <= 0) {
    JUEGO.frenesiT = 0; JUEGO.mult = 1;
    if (nivel('tormenta')) JUEGO.frenesi = 0.5;   // la fusión Tormenta
    while (JUEGO.manzanas.length > manzanasEnTablero()) JUEGO.manzanas.pop();   // se quedan las de siempre
    SONIDO.fin_frenesi();
  }
}

// la cabeza ha pisado la casilla idx de su propio cuerpo durante el Frenesí: lo que hay desde ahí hasta la cola, fuera
function demolicion(idx) {
  const S = JUEGO.serp, cortadas = S.splice(idx);   // quita idx..final (idx >= 1 siempre)
  const n = cortadas.length;
  for (const s of cortadas) { monedaVuela(cx(s[0]), cy(s[1])); chispa(cx(s[0]), cy(s[1]), '#ff8a3d', 3, 50); }
  JUEGO.monedasPartida += n; JUEGO.cortes++; mision('trozos', n); ataqueCorte(n);
  const pts = Math.round(n * PUNTOS_CORTE * multPuntos()); JUEGO.puntos += pts;
  const h = S[0]; numero(cx(h[0]), cy(h[1]) - 8, '+' + pts, '#ffd54a', 11);
  numero(cx(h[0]), cy(h[1]) + 6, tr('¡{n} monedas!', { n }), '#fff2b0', 8);
  tiembla(2 + Math.min(4, n * 0.2), 0.25); SONIDO.corte(n);
}

// la barra del marcador (la pinta js/pantalla.js con esto)
function pintaBarraFrenesi(x, y, w, h, retro) {
  if (retro) {
    G.fillStyle = RETRO.tinta; G.fillRect(x, y, w, h);
    G.fillStyle = RETRO.fondo; G.fillRect(x + 1, y + 1, w - 2, h - 2);
    G.fillStyle = RETRO.tinta; G.fillRect(x + 1, y + 1, (w - 2) * JUEGO.frenesi, h - 2);
    return;
  }
  caja(x, y, w, h, 2, '#17331f', '#06110a', 1);
  if (esFrenesi()) {   // en Frenesí la barra es la cuenta atrás, en arcoíris
    const k = JUEGO.frenesiT / (JUEGO.frenesiDur || FRENESI_SEG);
    G.fillStyle = arcoiris(0, JUEGO.t * 2, 60); G.fillRect(x + 1, y + 1, (w - 2) * k, h - 2);
  } else {
    const k = JUEGO.frenesi, lleno = k > 0.8 && Math.sin(JUEGO.t * 12) > 0;
    G.fillStyle = lleno ? '#ffd54a' : k > 0.5 ? '#9cff6b' : '#3ddc84'; G.fillRect(x + 1, y + 1, (w - 2) * k, h - 2);
  }
  G.strokeStyle = '#06110a'; G.lineWidth = 0.8; G.beginPath();   // las rayitas
  for (let i = 1; i < 10; i++) { G.moveTo(x + (w * i) / 10, y); G.lineTo(x + (w * i) / 10, y + h); }
  G.stroke();
}

;
// Fans of Snakes · Locuras: los ítems locos («?») que salen en el tablero de vez en cuando. Al cogerlos la partida sigue
// tal cual (misma serpiente, misma casilla, mismos puntos), pero durante unos segundos el juego se ve o se controla
// de otra manera. Una locura nueva se añade a LOCURAS y, si pinta distinto, se consulta con locuraActiva('nombre').
'use strict';

const LOCURAS = {
  retro:  { dur: 8, aviso: 'MODO RETRO', color: '#b9c9a0' },   // blanco y negro de píxeles gordos, como el móvil de 1999
  espejo: { dur: 6, aviso: 'ESPEJO', color: '#7fd7ff' },       // izquierda es derecha y derecha es izquierda
  gigante: { dur: 6, aviso: 'GIGANTE', color: '#ff8a3d' },     // la cámara se acerca a la cabeza (js/locuras-pinta.js)
  anuncio: { dur: 6, aviso: 'ANUNCIO', color: '#d36bff' },     // un anuncio de Microblizz tapa medio tablero
  texto: { dur: 7, aviso: 'MODO TEXTO', color: '#33ff66' },    // el tablero es una terminal de letras
  apagon: { dur: 7, aviso: 'APAGÓN', color: '#ffe082' },        // todo a oscuras salvo una linterna en la cabeza
  lluvia: { dur: 7, aviso: 'LLUVIA DE MANZANAS', color: '#ff5a5a' },   // ocho manzanas de golpe
  turbo: { dur: 5, aviso: 'TURBO x2', color: '#ff3d71' },       // el doble de rápido y el doble de puntos
};
const LLUVIA_MANZANAS = 8;
const RETRO = { fondo: '#8a9a72', tinta: '#1a2214' };   // los dos únicos colores del modo retro

const ITEM_CADA = 8;        // segundos entre un ítem y el siguiente (si no hay ninguno en el tablero)
const ITEM_VIVE = 9;         // cuánto espera un ítem antes de desaparecer

const LOCURA = { tipo: null, t: 0, dur: 0, proximo: ITEM_CADA };

const locuraActiva = tipo => LOCURA.tipo === tipo && LOCURA.t > 0;
const esRetro = () => locuraActiva('retro');

// cada fotograma: cuenta atrás de la locura en marcha y aparición de ítems nuevos
function avanzaLocuras(dt) {
  if (LOCURA.t > 0) {
    LOCURA.t -= dt;
    if (LOCURA.t <= 0) {
      if (LOCURA.tipo === 'lluvia' && !esFrenesi()) while (JUEGO.manzanas.length > manzanasEnTablero()) JUEGO.manzanas.pop();   // escampa
      LOCURA.t = 0; LOCURA.tipo = null; SONIDO.locura_fin();
    }
  }
  for (let i = JUEGO.items.length - 1; i >= 0; i--) { const it = JUEGO.items[i]; it.vive -= dt; if (it.vive <= 0) JUEGO.items.splice(i, 1); }
  if (JUEGO.items.length === 0 && LOCURA.t <= 0) {
    LOCURA.proximo -= dt;
    if (LOCURA.proximo <= 0) {
      const p = casillaLibre(); if (!p) return;
      const tipos = Object.keys(LOCURAS), tipo = tipos[azarEntero(tipos.length)];
      JUEGO.items.push({ c: p[0], r: p[1], tipo, vive: ITEM_VIVE }); tutoAviso('item', true);
      LOCURA.proximo = ITEM_CADA;
    }
  }
}

// la cabeza ha pisado el ítem i
function cogeLocura(i) {
  const it = JUEGO.items.splice(i, 1)[0];
  JUEGO.locuras++; mision('locuras', 1);
  chispa(cx(it.c), cy(it.r), LOCURAS[it.tipo].color, 16, 90);
  activaLocura(it.tipo);
}
// pone una locura en marcha (al coger un «?», o porque te la manda el rival en el VS)
function activaLocura(tipo) {
  const L = LOCURAS[tipo];
  LOCURA.tipo = tipo; LOCURA.t = L.dur; LOCURA.dur = L.dur;
  if (tipo === 'anuncio') preparaAnuncio();
  if (tipo === 'gigante') preparaGigante();
  if (tipo === 'lluvia') for (let i = 0; i < LLUVIA_MANZANAS; i++) { const p = casillaLibre(); if (p) JUEGO.manzanas.push(p); }
  numero(100, TAB.y0 + 60, tr(L.aviso), L.color, 16);
  tiembla(2, 0.25); SONIDO.locura(tipo);
}

// el Espejo cambia izquierda por derecha en lo que pide el dedo (js/entrada.js lo pasa por aquí)
const espeja = d => locuraActiva('espejo') ? [-d[0], d[1]] : d;


function reiniciaLocuras() { LOCURA.tipo = null; LOCURA.t = 0; LOCURA.proximo = ITEM_CADA; }

;
// Fans of Snakes · Cómo se ven las locuras nuevas (las reglas y la lista están en js/locuras.js):
//   · Gigante: la cámara se acerca a la cabeza y la sigue; ves solo un trozo del tablero.
//   · Anuncio: un anuncio de Microblizz tapa un buen trozo del tablero y no se puede cerrar.
//   · Modo texto: el tablero es una terminal; la serpiente son letras y las manzanas, arrobas.
'use strict';

const ZOOM_GIGANTE = 2;
const CAM = { x: 100, y: 200 };      // a dónde mira la cámara del Gigante (va detrás de la cabeza, suave)
const ANUNCIO = { x: 0, y: 0, w: 0, h: 0, frase: 0 };
const FRASES_ANUNCIO = [
  ['MICROBLIZZ PREMIUM', 'Manzanas ilimitadas por 9,99 € a la semana'],
  ['MICROBLIZZ PASS', 'Desbloquea la cola dorada. Solo hoy, solo 49,99 €'],
  ['¡OFERTA!', 'Compra 3 manzanas y paga 4. Es un chollo.'],
];

// la cámara del Gigante: devuelve true si ha cambiado el pincel (hay que restaurarlo después con G.restore())
function camaraGigante(dt) {
  if (!locuraActiva('gigante')) return false;
  const h = JUEGO.serp[0], k = Math.min(1, dt * 8);
  CAM.x += (cx(h[0]) - CAM.x) * k; CAM.y += (cy(h[1]) - CAM.y) * k;
  // entra y sale con suavidad al principio y al final
  const z = 1 + (ZOOM_GIGANTE - 1) * Math.min(1, (LOCURA.dur - LOCURA.t) * 3, LOCURA.t * 3);
  G.save();
  G.beginPath(); G.rect(TAB.x0 - 3, TAB.y0 - 3, TAB.w + 6, TAB.h + 6); G.clip();
  const bx = TAB.x0 + TAB.w / 2, by = TAB.y0 + TAB.h / 2;
  const f = (z - 1) / (ZOOM_GIGANTE - 1);   // 0 = mira al centro del tablero, 1 = mira a la cabeza
  G.translate(bx, by); G.scale(z, z); G.translate(-(bx + (CAM.x - bx) * f), -(by + (CAM.y - by) * f));
  return true;
}
function preparaGigante() { const h = JUEGO.serp[0]; CAM.x = cx(h[0]); CAM.y = cy(h[1]); }

// el anuncio sale en una mitad del tablero que no sea la de la cabeza... casi siempre
function preparaAnuncio() {
  const h = JUEGO.serp[0], arriba = cy(h[1]) > TAB.y0 + TAB.h / 2 ? Math.random() < 0.8 : Math.random() < 0.2;
  ANUNCIO.w = TAB.w * 0.86; ANUNCIO.h = TAB.h * 0.34;
  ANUNCIO.x = TAB.x0 + (TAB.w - ANUNCIO.w) / 2;
  ANUNCIO.y = arriba ? TAB.y0 + TAB.h * 0.08 : TAB.y0 + TAB.h * 0.58;
  ANUNCIO.frase = Math.floor(Math.random() * FRASES_ANUNCIO.length);
}

function pintaAnuncio() {
  if (!locuraActiva('anuncio')) return;
  const { x, y, w, h } = ANUNCIO, [t1, t2] = FRASES_ANUNCIO[ANUNCIO.frase], t = JUEGO.t;
  const entra = Math.min(1, (LOCURA.dur - LOCURA.t) * 5), dy = (1 - entra) * -20;
  G.save(); G.globalAlpha = entra; G.translate(0, dy);
  caja(x, y + 3, w, h, 8, '#06110a', null);
  caja(x, y, w, h, 8, '#3b1466', '#d36bff', 2.5);
  caja(x + 4, y + 4, w - 8, 16, 5, '#5a2299', null);
  letra(tr(t1), x + w / 2, y + 12.5, 10, '#ffd54a', 'center', '#06110a', 2.5);
  G.font = `800 9px "Baloo 2", system-ui, sans-serif`;
  lineas(tr(t2), w - 20).slice(0, 3).forEach((l, i) => letra(l, x + w / 2, y + 32 + i * 11, 9, '#fff', 'center', '#06110a', 2.5));
  const bw = 70, bx = x + (w - bw) / 2, by = y + h - 24, late = 1 + Math.sin(t * 8) * 0.05;
  G.save(); G.translate(bx + bw / 2, by + 8); G.scale(late, late);
  caja(-bw / 2, -8, bw, 16, 6, '#ffd54a', '#06110a', 2); letra(tr('¡COMPRAR!'), 0, 0.5, 9, '#06110a', 'center', null, 0);
  G.restore();
  // la «X» de cerrar, que no cierra nada, y la cuenta atrás
  circulo(x + w - 9, y + 9, 6, '#06110a', '#d36bff', 1.2); letra('x', x + w - 9, y + 8.5, 8, '#d36bff', 'center', null, 0);
  letra(tr('Anuncio · {n} s', { n: Math.ceil(LOCURA.t) }), x + 8, y + h - 7, 6, '#d9b8ff', 'left', null, 0, 700);
  G.restore();
}

// el modo texto: sustituye a todo el dibujo del tablero
const LETRAS_SERPIENTE = 'SERPIENTEFANSOF';
function pintaTableroTexto() {
  const { x0, y0, w, h, c } = TAB, verde = '#33ff66', t = JUEGO.t;
  G.fillStyle = '#000'; G.fillRect(x0 - 3, y0 - 3, w + 6, h + 6);
  G.strokeStyle = verde; G.lineWidth = 1; G.strokeRect(x0 - 2.5, y0 - 2.5, w + 5, h + 5);
  G.globalAlpha = 0.07; G.fillStyle = verde; for (let y = y0; y < y0 + h; y += 3) G.fillRect(x0, y, w, 1); G.globalAlpha = 1;   // las rayas del monitor
  for (const k of JUEGO.muros) { const [mc, mr] = k.split(',').map(Number); letraMono('#', cx(mc), cy(mr) + 0.5, c * 0.95, '#888', 'center', 800); }
  for (const m of JUEGO.manzanas) letraMono('@', cx(m[0]), cy(m[1]) + 0.5, c * 0.95, '#ff5a5a', 'center', 800);
  for (const it of JUEGO.items) letraMono('?', cx(it.c), cy(it.r) + 0.5, c * 0.95, '#ffd54a', 'center', 800);
  JUEGO.serp.forEach((s, i) => letraMono(i === 0 ? '>' : LETRAS_SERPIENTE[(i - 1) % LETRAS_SERPIENTE.length], cx(s[0]), cy(s[1]) + 0.5, c * 0.95, i === 0 ? '#ffffff' : verde, 'center', 800));
  if (Math.sin(t * 6) > 0) { const hd = JUEGO.serp[0]; G.fillStyle = verde; G.fillRect(cx(hd[0]) + c * 0.35, cy(hd[1]) + c * 0.3, c * 0.4, 1.5); }   // el cursor
}

// el Apagón: todo negro salvo una linterna alrededor de la cabeza (y un brillito en cada manzana, para no ir del todo a ciegas)
function pintaApagon() {
  if (!locuraActiva('apagon')) return;
  const h = JUEGO.serp[0], x = cx(h[0]), y = cy(h[1]), r = TAB.c * (3.2 + Math.sin(JUEGO.t * 9) * 0.15);
  const entra = Math.min(1, (LOCURA.dur - LOCURA.t) * 4, LOCURA.t * 4);
  G.save();
  G.beginPath(); G.rect(TAB.x0 - 3, TAB.y0 - 3, TAB.w + 6, TAB.h + 6); G.clip();
  const g = G.createRadialGradient(x, y, r * 0.4, x, y, r);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.97 * entra})`);
  G.fillStyle = g; G.fillRect(TAB.x0 - 3, TAB.y0 - 3, TAB.w + 6, TAB.h + 6);
  G.restore();
  for (const m of JUEGO.manzanas) { G.globalAlpha = 0.35 + Math.sin(JUEGO.t * 5 + m[0]) * 0.2; circulo(cx(m[0]), cy(m[1]), 1.6, '#ff5a5a', null); }
  G.globalAlpha = 1;
}

;
// Fans of Snakes · Cartas: cada CARTAS_CADA manzanas la partida se para y eliges una de tres mejoras (si estás en Frenesí,
// espera a que acabe), y una al empezar cada partida (con el Portal siempre entre las tres). Se acumulan: cada carta sube de
// nivel hasta su máximo; las de `cargas` (Portal, Fantasma y Escudo) suman usos que se gastan. Con dos cartas concretas
// sale su FUSIÓN (siempre la primera de la oferta), una carta más fuerte: por ejemplo Portal + Escudo = Portal infinito.
// Aquí están las cartas y lo que hacen; cómo se ven está en js/cartas-pantalla.js. js/partida.js y js/frenesi.js preguntan
// por ellas con nivel('nombre') y las funciones de abajo.
'use strict';

const CARTAS_CADA = 5;   // cada cuántas manzanas sale la elección

const CARTAS = {
  iman:     { nombre: 'IMÁN', max: 3, col: '#ff5a5a', texto: n => tr('Come manzanas a {n} de distancia', { n }) },
  fantasma: { nombre: 'FANTASMA', max: 99, cargas: 1, col: '#cfe8ff', texto: () => tr('Atraviesa tu cola una vez') },
  dash:     { nombre: 'HYPER-DASH', max: 3, col: '#ffd54a', texto: () => tr('+30 % de puntos y +12 % de velocidad') },
  portal:   { nombre: 'PORTAL', max: 99, cargas: 10, col: '#b388ff', texto: () => tr('10 veces: las paredes te llevan al otro lado') },
  doble:    { nombre: 'BUFFET', max: 2, col: '#ff8a3d', texto: () => tr('Una manzana más en el tablero') },
  reloj:    { nombre: 'PRÓRROGA', max: 3, col: '#7fd7ff', texto: () => tr('El Frenesí dura 3 s más') },
  pila:     { nombre: 'TURBOCARGA', max: 3, col: '#9cff6b', texto: () => tr('La barra de Frenesí carga un 50 % más') },
  escudo:   { nombre: 'ESCUDO', max: 99, cargas: 1, col: '#3ddc84', texto: () => tr('Rebota una vez en la pared') },
  // las de acción (js/acciones.js): se usan con el dedo
  nitro:    { nombre: 'NITRO', max: 1, col: '#ff3d71', texto: () => tr('Mantén pulsado: el doble de rápido y de puntos'), consejo: 'NITRO: mantén el dedo pulsado (con Palanca, pon un segundo dedo; en el PC, Mayúsculas)' },
  salto:    { nombre: 'SALTO', max: 99, cargas: 3, col: '#40c4ff', texto: () => tr('Toca dos veces: saltas por encima'), consejo: 'SALTO: toca dos veces rápido y saltas por encima de lo que tengas delante (en el PC, Espacio)' },
  bala:     { nombre: 'TIEMPO BALA', max: 99, cargas: 2, col: '#b2ebf2', texto: () => tr('Si vas a chocar, el tiempo se frena') },
  dieta:    { nombre: 'DIETA', max: 2, col: '#c5e1a5', texto: n => tr('Cada 4 manzanas, tu cola pierde {n} trozos', { n: n * 2 }) },
  // las fusiones: salen cuando tienes las dos cartas de `fusion`
  gusano:   { nombre: 'AGUJERO DE GUSANO', max: 1, fusion: ['portal', 'escudo'], col: '#e040fb', texto: () => tr('Portal infinito: las paredes ya no te matan') },
  aspiradora: { nombre: 'ASPIRADORA', max: 1, fusion: ['iman', 'doble'], col: '#ff7043', texto: () => tr('Te comes las manzanas a 4 casillas') },
  tormenta: { nombre: 'TORMENTA', max: 1, fusion: ['reloj', 'pila'], col: '#40c4ff', texto: () => tr('Al acabar el Frenesí, la barra se queda a la mitad') },
  ninja:    { nombre: 'NINJA', max: 1, fusion: ['salto', 'bala'], col: '#26c6da', texto: () => tr('Saltos sin límite: se recargan cada 3 s') },
  cohete:   { nombre: 'COHETE', max: 1, fusion: ['nitro', 'dash'], col: '#ff6e40', texto: () => tr('Con el nitro, el Frenesí se carga solo') },
  muda:     { nombre: 'MUDA', max: 1, fusion: ['dieta', 'fantasma'], col: '#aed581', texto: () => tr('Tu cola ya no te mata: al morderla, se corta') },
};

const nivel = k => JUEGO.cartas[k] || 0;

// lo que piden la partida y el Frenesí
const multPuntos = () => JUEGO.mult * Math.pow(1.3, nivel('dash')) * (locuraActiva('turbo') ? 2 : 1) * (JUEGO.nitro ? 2 : 1);
const factorVelocidad = () => 1 / (1 + 0.12 * nivel('dash'));
const segundosFrenesi = () => FRENESI_SEG + 3 * nivel('reloj');
const factorCarga = () => 1 + 0.5 * nivel('pila');
const manzanasEnTablero = () => 1 + nivel('doble');

const usaPortal = () => nivel('gusano') > 0 || nivel('portal') > 0;
const radioIman = () => nivel('aspiradora') ? 4 : nivel('iman');
const fusionLista = k => CARTAS[k].fusion && !nivel(k) && CARTAS[k].fusion.every(r => nivel(r) > 0);

// tres cartas distintas que no estén al máximo; una fusión disponible va siempre la primera; en la primera de la partida,
// el Portal siempre está (es la que más gusta al empezar)
function ofertaCartas() {
  const libres = Object.keys(CARTAS).filter(k => !CARTAS[k].fusion && nivel(k) < CARTAS[k].max && !(k === 'portal' && nivel('gusano')));
  for (let i = libres.length - 1; i > 0; i--) { const j = azarEntero(i + 1); [libres[i], libres[j]] = [libres[j], libres[i]]; }
  const fusiones = Object.keys(CARTAS).filter(fusionLista);
  let oferta = [...fusiones.slice(0, 1), ...libres];
  if (JUEGO.cartasElegidas === 0) oferta = ['portal', ...libres.filter(k => k !== 'portal')];
  return oferta.slice(0, 3);
}

function abreCartas() {
  const J = JUEGO; J.cartasPend = false;
  const oferta = ofertaCartas(); if (!oferta.length) return;
  J.oferta = oferta; J.modo = 'cartas'; J.tCartas = 0;
  sueltaPalanca(); J.pend = [];
  SONIDO.cartas();
}

function eligeCarta(i) {
  const J = JUEGO, k = J.oferta[i]; if (!k) return;
  J.cartas[k] = nivel(k) + (CARTAS[k].cargas || 1); J.cartasElegidas++;
  if (CARTAS[k].fusion) { SONIDO.frenesi(); tiembla(3, 0.3); }
  if (CARTAS[k].consejo && nivel(k) === (CARTAS[k].cargas || 1)) consejo(CARTAS[k].consejo);   // la primera vez, cómo se usa
  if (k === 'doble') while (J.manzanas.length < manzanasEnTablero()) { const p = casillaLibre(); if (!p) break; J.manzanas.push(p); }
  J.modo = 'juego'; J.oferta = []; J.pend = [];
  J.acum = -0.45;   // un respiro antes de que vuelva a moverse
  const h = J.serp[0]; numero(cx(h[0]), cy(h[1]) - 10, tr(CARTAS[k].nombre), CARTAS[k].col, 11);
  chispa(cx(h[0]), cy(h[1]), CARTAS[k].col, 14, 80);
  SONIDO.elige();
}

// el Imán: las manzanas cerca de la cabeza se las come sin tocarlas (con su chispa volando hacia la boca)
function aplicaIman() {
  const r = radioIman(); if (!r) return;
  const J = JUEGO, h = J.serp[0];
  for (let i = J.manzanas.length - 1; i >= 0; i--) {
    const m = J.manzanas[i], d = Math.abs(m[0] - h[0]) + Math.abs(m[1] - h[1]);
    if (d > 0 && d <= r) {
      J.serp.push(J.serp[J.serp.length - 1].slice());   // crece igual que si la hubiera pisado
      chispa(cx(m[0]), cy(m[1]), '#ff5a5a', 5, 40);
      comeManzana(i, m);
    }
  }
}

// el Escudo: al chocar con la pared gasta una carga y gira hacia un lado libre en vez de morir
function rebotaEscudo() {
  const J = JUEGO, h = J.serp[0], d = J.dir;
  const libre = n => n[0] >= 0 && n[0] < COLS && n[1] >= 0 && n[1] < ROWS && !esMuro(n) && !J.serp.some(s => mismaCasilla(s, n));
  const lados = [[d[1], d[0]], [-d[1], -d[0]]].filter(l => libre([h[0] + l[0], h[1] + l[1]]));
  if (!lados.length) return false;
  J.cartas.escudo--; J.dir = lados[azarEntero(lados.length)]; J.pend = [];
  chispa(cx(h[0]), cy(h[1]), '#3ddc84', 14, 90); tiembla(2.5, 0.2);
  numero(cx(h[0]), cy(h[1]) - 8, tr('¡Escudo!'), '#3ddc84', 9);
  SONIDO.escudo();
  return true;
}

// el Fantasma: al morderte gasta una carga y atraviesa
function atraviesaFantasma(n) {
  const J = JUEGO; if (!nivel('fantasma')) return false;
  J.cartas.fantasma--;
  chispa(cx(n[0]), cy(n[1]), '#cfe8ff', 12, 60);
  numero(cx(n[0]), cy(n[1]) - 8, tr('¡Fantasma!'), '#cfe8ff', 9);
  SONIDO.fantasma();
  return true;
}

;
// Fans of Snakes · Las cartas de ACCIÓN, las que se usan con el dedo (o solas), y sus fusiones:
//   · NITRO: mientras mantienes el dedo pulsado (con Palanca, un segundo dedo; en el PC, Mayúsculas), el doble de rápido y el
//     doble de puntos. Con COHETE (Nitro + Hyper-Dash), cada casilla con nitro carga el Frenesí.
//   · SALTO: tocar dos veces rápido (en el PC, Espacio) salta dos casillas de golpe: lo de en medio no cuenta (ni tu cola, ni un
//     muro, ni una manzana). Gasta un uso; con NINJA (Salto + Tiempo bala) no gasta, pero se recarga en 3 s.
//   · TIEMPO BALA: si el próximo paso te mata, el tiempo va a un 30 % durante 1,2 s para que te dé tiempo a girar. Gasta un uso.
//   · DIETA: cada 4 manzanas tu cola pierde 2 trozos por nivel (nunca menos de 4). Con MUDA (Dieta + Fantasma), morderte la cola
//     no te mata: se corta por ahí.
'use strict';

const NITRO_PULSA = 0.28;        // segundos con el dedo quieto para que cuente como «mantener»
const BALA_SEG = 1.2, BALA_LENTO = 0.3, NINJA_SEG = 3;
let TECLA_NITRO = false;

// ¿está pidiendo nitro?
function nitroPulsado() {
  if (TECLA_NITRO) return true;
  if (!DEDO.activo || !DEDO.mando) return false;
  if (SAVE.control === 'palanca') return DEDOS.size >= 2;
  return (performance.now() - DEDO.t0) / 1000 > NITRO_PULSA;
}

// lo que pasa cada fotograma; devuelve el tiempo de juego (más lento con el Tiempo bala)
function avanzaAcciones(dt) {
  const J = JUEGO;
  const antes = J.nitro;
  J.nitro = nivel('nitro') > 0 && nitroPulsado();
  if (J.nitro && !antes) { SONIDO.nitro(); }
  if (J.ninjaT > 0) J.ninjaT -= dt;
  if (J.saltoT > 0) J.saltoT -= dt;
  if (J.balaT > 0) { J.balaT -= dt; return dt * BALA_LENTO; }
  if (nivel('bala') > 0 && J.acum > pasoActual() * 0.45 && mortal(siguienteCasilla())) {
    J.balaT = BALA_SEG; J.cartas.bala--;
    const h = J.serp[0]; numero(cx(h[0]), cy(h[1]) - 10, tr('¡TIEMPO BALA!'), '#b2ebf2', 10); SONIDO.bala();
    return dt * BALA_LENTO;
  }
  return dt;
}

// la casilla a la que va a ir la cabeza en el próximo paso (con el giro pedido, si hay)
function siguienteCasilla() {
  const J = JUEGO, h = J.serp[0], d = J.pend.length ? J.pend[0] : J.dir, k = J.saltoPend && puedeSaltar() ? 2 : 1;
  return [h[0] + d[0] * k, h[1] + d[1] * k];
}
// ¿esa casilla mata? (contando con Portal, Escudo, Fantasma, Muda y el Frenesí)
function mortal(n) {
  const J = JUEGO;
  if (n[0] < 0 || n[0] >= COLS || n[1] < 0 || n[1] >= ROWS) return !usaPortal() && !nivel('escudo');
  if (esMuro(n)) return !nivel('escudo');
  const i = J.serp.findIndex(s => mismaCasilla(s, n));
  return i >= 0 && i < J.serp.length - 1 && !esFrenesi() && !nivel('muda') && !nivel('fantasma');
}

// ---------- el salto ----------
const puedeSaltar = () => nivel('ninja') ? JUEGO.ninjaT <= 0 : nivel('salto') > 0;
function pideSalto() { if (JUEGO.modo === 'juego' && puedeSaltar()) JUEGO.saltoPend = true; }
// lo llama mueve(): cuántas casillas avanza este paso (y gasta el salto)
function largoDelPaso() {
  const J = JUEGO;
  if (!J.saltoPend) return 1;
  J.saltoPend = false;
  if (!puedeSaltar()) return 1;
  if (nivel('ninja')) J.ninjaT = NINJA_SEG; else J.cartas.salto--;
  J.saltoT = 0.3;
  const h = J.serp[0]; chispa(cx(h[0]), cy(h[1]), '#40c4ff', 10, 70); SONIDO.salto();
  return 2;
}

// ---------- la dieta y la muda ----------
function aplicaDieta() {
  const J = JUEGO, n = nivel('dieta'); if (!n || J.comidas % 4 !== 0) return;
  for (let i = 0; i < n * 2 && J.serp.length > 4; i++) { const s = J.serp.pop(); chispa(cx(s[0]), cy(s[1]), '#c5e1a5', 3, 40); }
}
function cortaMuda(idx) {
  const cortadas = JUEGO.serp.splice(idx);
  for (const s of cortadas) chispa(cx(s[0]), cy(s[1]), '#aed581', 3, 50);
  const h = JUEGO.serp[0]; numero(cx(h[0]), cy(h[1]) - 8, tr('¡MUDA!'), '#aed581', 9); SONIDO.corte(cortadas.length);
}

// lo que se ve: la estela del nitro y el tinte azul del Tiempo bala
function pintaAcciones(W, H) {
  const J = JUEGO;
  if (J.nitro && J.modo === 'juego') {
    const c = J.serp[J.serp.length - 1];
    if (Math.random() < 0.7) PART.push({ x: cx(c[0]) + (Math.random() - 0.5) * 4, y: cy(c[1]) + (Math.random() - 0.5) * 4, vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, t: 0, dur: 0.35, r: 2.4, col: Math.random() < 0.5 ? '#ff3d71' : '#ffd54a', g: 0, forma: 'punto' });
  }
  if (J.balaT > 0) {
    const a = Math.min(1, J.balaT * 3, (BALA_SEG - J.balaT) * 6) * 0.22;
    G.fillStyle = `rgba(120,220,255,${a})`; G.fillRect(TAB.x0, TAB.y0, TAB.w, TAB.h);
  }
  if (J.saltoT > 0) { const h = J.serp[0]; G.globalAlpha = J.saltoT / 0.3; circulo(cx(h[0]), cy(h[1]), TAB.c * (1.4 - J.saltoT), null, '#40c4ff', 2); G.globalAlpha = 1; }
}

;
// Fans of Snakes · Sonido: el altavoz, el motor de música y las canciones son los de la serie (core/js/sistema/sonido.js y
// core/js/serie/canciones.js). Aquí está lo que ese motor pide a cada juego (volumen y silencio), los efectos propios y
// qué canción suena: la de espera de Microblizz en la portada, «gamer» en la partida (más deprisa en el Frenesí) y la de
// perder al final. En el modo retro la música se calla y los efectos son un solo pitido cuadrado, como el móvil antiguo.
'use strict';

// lo que pide el motor de la serie
function musicUpdate() { /* la canción la elige vigilaMusica (más abajo) */ }
const sonidoApagado = () => !SAVE.efectos && !SAVE.musica;
const volGeneral = () => 1;
const volMusica = () => (typeof esRetro === 'function' && esRetro()) ? 0 : SAVE.musica;
const v = x => x * SAVE.efectos;   // los efectos, con su volumen

// el pitido único del modo retro
const pitido = (f = 1200, d = 0.06, delay = 0) => tone(f, f, d, 'square', v(0.05), delay);

const SONIDO = {
  come: () => esRetro() ? pitido() : tone(660, 990, 0.08, 'square', v(0.06)),
  come_oro: () => esRetro() ? pitido(1500) : [880, 1320, 1760].forEach((f, i) => tone(f, f, 0.07, 'square', v(0.05), i * 0.05)),
  uy: () => { if (esRetro()) { pitido(400, 0.04); return; } tone(300, 900, 0.12, 'sawtooth', v(0.05)); noise(0.06, v(0.04), 2500, 'bandpass'); },
  gira: () => esRetro() ? null : tone(520, 480, 0.03, 'triangle', v(0.02)),
  frenesi: () => [392, 523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, f * 1.01, 0.12, 'square', v(0.07), i * 0.05)),
  fin_frenesi: () => [784, 659, 523].forEach((f, i) => tone(f, f * 0.98, 0.14, 'triangle', v(0.06), i * 0.1)),
  corte: n => { for (let i = 0; i < Math.min(12, n); i++) tone(900 + i * 90, 1400 + i * 90, 0.05, 'square', v(0.05), i * 0.035); noise(0.15, v(0.1), 1500); },
  muere: () => { if (esRetro()) { [900, 700, 500, 300].forEach((f, i) => pitido(f, 0.12, i * 0.14)); return; } tone(220, 60, 0.5, 'sawtooth', v(0.12)); noise(0.3, v(0.12), 700); },
  boton: () => tone(700, 900, 0.05, 'triangle', v(0.06)),
  locura: tipo => tipo === 'turbo' ? [400, 800, 1600].forEach((f, i) => tone(f, f * 1.5, 0.1, 'sawtooth', v(0.05), i * 0.06)) : tipo === 'retro' ? [1200, 1200, 1600].forEach((f, i) => pitido(f, 0.08, i * 0.1)) : [600, 450, 600, 450].forEach((f, i) => tone(f, f, 0.08, 'triangle', v(0.06), i * 0.07)),
  locura_fin: () => tone(1000, 1400, 0.1, 'triangle', v(0.05)),
  cartas: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.12, 'triangle', v(0.07), i * 0.08)),
  elige: () => { [784, 988, 1318].forEach((f, i) => tone(f, f, 0.09, 'square', v(0.06), i * 0.05)); noise(0.1, v(0.05), 3000, 'bandpass'); },
  escudo: () => { tone(200, 600, 0.15, 'square', v(0.08)); noise(0.12, v(0.08), 900); },
  fantasma: () => tone(900, 300, 0.3, 'sine', v(0.08)),
  portal: () => tone(300, 1200, 0.12, 'sine', v(0.06)),
  nitro: () => { noise(0.35, v(0.08), 700); tone(150, 600, 0.3, 'sawtooth', v(0.04)); },
  salto: () => tone(300, 1100, 0.18, 'triangle', v(0.07)),
  bala: () => { tone(900, 200, 0.6, 'sine', v(0.08)); },
  racha: n => tone(700 + n * 90, 900 + n * 90, 0.06, 'triangle', v(0.05), 0.05),
};

// cada fotograma: qué canción toca y a qué velocidad (el audio arranca con el primer toque)
let finSonado = false;
function vigilaMusica() {
  if (!AC || !M.bus) return;
  const J = JUEGO;
  if (J.modo === 'fin') { if (!finSonado && J.tFin > 0.3) { finSonado = true; musicSet(J.fin.gana ? 'win' : 'lose'); } return; }
  finSonado = false;
  if (M.trk && M.trk.once) return;
  const menu = !enPartida(), quiero = menu ? 'menu' : 'gamer';
  if (M.name !== quiero) musicSet(quiero);
  M.tmT = menu ? 1 : J.modo === 'cartas' ? 0.85 : JUEGO.balaT > 0 ? 0.6 : esFrenesi() || locuraActiva('turbo') || JUEGO.nitro ? 1.35 : 1 + Math.min(0.15, (J.serp.length - 4) * 0.004);
}

;
// Fans of Snakes · Partida: la serpiente avanza una casilla cada «paso» de reloj. Comer alarga y da puntos; pasar rozando
// tu propio cuerpo (¡Uy!) carga el Frenesí; chocar con la pared o contigo mismo acaba la partida, salvo en Frenesí, donde
// cruzarte es la Demolición (js/frenesi.js). Comer deprisa hace racha y carga más el Frenesí. Cada CARTAS_CADA manzanas,
// cartas (js/cartas.js). Los ítems «?» son las locuras (js/locuras.js).
'use strict';

const PASO_INICIAL = 0.36;     // segundos por casilla al empezar (despacito)
const PASO_MINIMO = 0.09;      // lo más deprisa que va (se llega hacia las 35 manzanas)
const PASO_POR_MANZANA = 0.0065;   // cuánto acelera cada manzana comida
const LARGO_INICIAL = 4;
const PUNTOS_MANZANA = 10;
const RACHA_CARGA = 0.035;     // carga de Frenesí extra por cada manzana de racha (hasta x6)
const RACHA_CASILLAS = 14;     // la racha sigue si la siguiente manzana llega antes de esas casillas de camino

const JUEGO = {
  modo: 'menu',       // 'menu' | 'juego' | 'cartas' | 'fin'
  serp: [],           // casillas [c, r], la cabeza la primera
  dir: [1, 0],        // hacia dónde va
  muros: new Set(),   // casillas de muro 'c,r' (js/muros.js)
  pend: [],           // giros pedidos por el dedo, en cola (máximo 2)
  manzanas: [], items: [],
  puntos: 0, mult: 1, acum: 0, t: 0, tFin: 0, uyT: 0,
  frenesi: 0, frenesiT: 0, frenesiDur: 0, frenesis: 0, monedasPartida: 0, cortes: 0, locuras: 0, comidas: 0,
  racha: 0, pasosRacha: 0, mejorRacha: 0,
  cartas: {}, oferta: [], cartasPend: false, tCartas: 0, cartasElegidas: 0,
  fin: { motivo: '', record: false },
};

function nuevaPartida() {
  const J = JUEGO, c0 = Math.floor(COLS / 2) - 2, r0 = filaSalida();
  J.serp = []; for (let i = 0; i < LARGO_INICIAL; i++) J.serp.push([c0 - i, r0]);
  J.dir = [1, 0]; J.pend = []; J.manzanas = []; J.items = []; J.muros = new Set(); J.monedasCobradas = 0;
  J.puntos = 0; J.mult = 1; J.acum = 0; J.t = 0; J.tFin = 0; J.uyT = 0;
  J.frenesi = 0; J.frenesiT = 0; J.frenesiDur = 0; J.frenesis = 0; J.monedasPartida = 0; J.cortes = 0; J.locuras = 0; J.comidas = 0;
  J.racha = 0; J.pasosRacha = 0; J.mejorRacha = 0;
  J.nitro = false; J.saltoPend = false; J.saltoT = 0; J.balaT = 0; J.ninjaT = 0;
  J.cartas = {}; J.oferta = []; J.cartasPend = true; J.tCartas = 0; J.cartasElegidas = 0; J.tVivo = 0;   // la primera carta, al empezar
  reiniciaLocuras();
  J.manzanas.push(casillaLibre());
  J.modo = 'juego';
}

// el dedo pide un giro: no vale darse la vuelta ni repetir el último pedido
function pideDir(d) {
  const J = JUEGO; if (J.modo !== 'juego') return;
  const ult = J.pend.length ? J.pend[J.pend.length - 1] : J.dir;
  if (d[0] === -ult[0] && d[1] === -ult[1]) return;
  if (d[0] === ult[0] && d[1] === ult[1]) return;
  if (J.pend.length < 2) { J.pend.push(d); SONIDO.gira(); }
}

const pasoActual = () => Math.max(PASO_MINIMO, PASO_INICIAL - JUEGO.comidas * PASO_POR_MANZANA) * (esFrenesi() ? 0.85 : 1) * factorVelocidad() * (locuraActiva('turbo') ? 0.55 : 1) * (JUEGO.nitro ? 0.5 : 1);

function avanzaJuego(dt) {
  const J = JUEGO; J.t += dt;
  avanzaEfectos(dt);
  if (J.modo === 'fin') { J.tFin += dt; return; }
  if (J.modo === 'cartas') { J.tCartas += dt; return; }
  if (PUBLI.activo) return;
  if (J.modo !== 'juego') return;
  dt = avanzaAcciones(dt);   // el nitro, el salto y el Tiempo bala (que frena el tiempo de juego)
  J.tVivo += dt;
  if (J.uyT > 0) J.uyT -= dt;
  avanzaFrenesi(dt); avanzaLocuras(dt);
  if (PARTIDA.tipo === 'vs') avanzaVS(dt);
  if (J.cartasPend && !esFrenesi()) { abreCartas(); return; }   // en Frenesí espera a que acabe
  J.acum += dt;
  while (J.acum >= pasoActual() && J.modo === 'juego') { J.acum -= pasoActual(); mueve(); }
}

// un paso de reloj: la cabeza avanza una casilla
function mueve() {
  const J = JUEGO, S = J.serp;
  if (J.pend.length) J.dir = J.pend.shift();
  const h = S[0], k = largoDelPaso();   // 2 si salta (js/acciones.js): lo de en medio no cuenta
  let n = [h[0] + J.dir[0] * k, h[1] + J.dir[1] * k];
  if (n[0] < 0 || n[0] >= COLS || n[1] < 0 || n[1] >= ROWS) {
    if (usaPortal()) {
      if (!nivel('gusano')) J.cartas.portal--;   // el Agujero de gusano no gasta
      n = [(n[0] + COLS) % COLS, (n[1] + ROWS) % ROWS]; chispa(cx(h[0]), cy(h[1]), '#b388ff', 6, 50); SONIDO.portal();
    }
    else if (nivel('escudo') && rebotaEscudo()) return;   // este paso no avanza: gira
    else { muere('pared'); return; }
  }
  if (esMuro(n)) {
    if (nivel('escudo') && rebotaEscudo()) return;
    muere('muro'); return;
  }
  const iCuerpo = S.findIndex(s => mismaCasilla(s, n));
  const iMan = J.manzanas.findIndex(m => mismaCasilla(m, n));
  const come = iMan >= 0;
  // la cola se mueve antes de mirar el choque: pisar la última casilla de la cola es legal (ya no está)
  if (!come) S.pop();
  if (iCuerpo >= 0 && iCuerpo < S.length) {
    if (esFrenesi()) demolicion(iCuerpo);
    else if (nivel('muda')) cortaMuda(iCuerpo);
    else if (!atraviesaFantasma(n)) { muere('cola'); return; }
  }
  S.unshift(n);
  if (J.nitro && nivel('cohete')) cargaFrenesi(0.012);   // la fusión Cohete
  J.pasosRacha++;
  if (J.racha && J.pasosRacha > RACHA_CASILLAS) J.racha = 0;
  if (come) comeManzana(iMan, n);
  aplicaIman();
  const iItem = J.items.findIndex(it => it.c === n[0] && it.r === n[1]);
  if (iItem >= 0) cogeLocura(iItem);
  compruebaRoce(n);
  compruebaObjetivo();
  if (J.serp.length >= 15) mision('largo', J.serp.length, true);
}

// se come la manzana i (que está en la casilla m): puntos, racha, Frenesí, la siguiente manzana y, cada tanto, cartas
function comeManzana(i, m) {
  const J = JUEGO;
  J.manzanas.splice(i, 1); J.comidas++;
  J.racha = J.pasosRacha <= RACHA_CASILLAS || J.racha === 0 ? J.racha + 1 : 1; J.pasosRacha = 0;
  J.mejorRacha = Math.max(J.mejorRacha, J.racha);
  const pts = Math.round(PUNTOS_MANZANA * multPuntos()); J.puntos += pts;
  numero(cx(m[0]), cy(m[1]) - 6, '+' + pts, esFrenesi() ? '#ffd54a' : '#fff', esFrenesi() ? 11 : 9);
  chispa(cx(m[0]), cy(m[1]), esFrenesi() ? '#ffd54a' : '#ff4d4d', 8, 70);
  cargaFrenesi(CARGA_MANZANA + RACHA_CARGA * Math.min(6, J.racha - 1));
  mision('manzanas', 1); mision('racha', J.racha, true); ataqueRacha(J.racha);
  if (J.racha >= 2 && !esFrenesi()) { numero(cx(m[0]), cy(m[1]) + 7, tr('RACHA x{n}', { n: J.racha }), '#7fd7ff', 7 + Math.min(4, J.racha)); SONIDO.racha(J.racha); }
  if (esFrenesi()) SONIDO.come_oro(); else SONIDO.come();
  while (J.manzanas.length < manzanasEnTablero()) { const p = casillaLibre(); if (!p) break; J.manzanas.push(p); }
  if (J.comidas % CARTAS_CADA === 0) J.cartasPend = true;
  aplicaDieta();
  tutoAviso('racha', J.racha >= 2);
}

// ¡Uy!: la cabeza pasa pegada a su propio cuerpo (una casilla al lado, no la que acaba de dejar)
function compruebaRoce(n) {
  const J = JUEGO, S = J.serp, atras = S[1];
  let roces = 0;
  for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const v = [n[0] + d[0], n[1] + d[1]];
    if (atras && mismaCasilla(v, atras)) continue;
    for (let i = 2; i < S.length; i++) if (mismaCasilla(S[i], v)) { roces++; break; }
  }
  if (!roces || esFrenesi()) return;
  J.uyT = 0.25;
  cargaFrenesi(CARGA_UY * roces);
  if (Math.random() < 0.35) numero(cx(n[0]), cy(n[1]) - 7, tr('¡Uy!'), '#9cff6b', 7);
  chispa(cx(n[0]), cy(n[1]), '#9cff6b', 3, 40);
  SONIDO.uy();
}

function muere(motivo) { acaba(false, motivo); }   // el reparto de lo ganado y lo de cada modo: js/modos.js

;
// Fans of Snakes · Mundos: las fases tipo Candy Crush. Cada mundo tiene su aspecto (TEMA, js/muros.js) y 5 fases; la quinta es
// la del JEFE. Cada fase tiene sus muros, un objetivo y las estrellas por tiempo: 1 por superarla, 2 si tardas menos de t2
// segundos y 3 si tardas menos de t3. La primera vez que la superas da su premio en monedas. Se desbloquean en orden.
// Para añadir una fase: otra línea en `fases` (los muros, de DIBUJOS_MUROS). El progreso se guarda en SAVE.fases.
'use strict';

const OBJETIVOS = {
  manzanas: { texto: 'Come {n} manzanas', valor: J => J.comidas },
  puntos:   { texto: 'Consigue {n} puntos', valor: J => J.puntos },
  frenesis: { texto: 'Haz {n} Frenesís', valor: J => J.frenesis },
  cortes:   { texto: 'Corta {n} trozos de cola en Frenesí', valor: J => J.monedasPartida },
  locuras:  { texto: 'Coge {n} locuras', valor: J => J.locuras },
  racha:    { texto: 'Consigue una racha x{n}', valor: J => J.mejorRacha },
};

const MUNDOS = [
  {
    id: 'jardin', nombre: 'EL JARDÍN', color: '#3ddc84', tema: TEMA_BASE,
    fases: [
      { muros: 'ninguno', obj: ['manzanas', 8], t3: 35, t2: 60, premio: 20 },
      { muros: 'esquinas', obj: ['manzanas', 12], t3: 50, t2: 80, premio: 25 },
      { muros: 'barras', obj: ['puntos', 600], t3: 60, t2: 100, premio: 30 },
      { muros: 'columnas', obj: ['frenesis', 1], t3: 60, t2: 100, premio: 35 },
      { muros: 'cruz', obj: ['manzanas', 25], t3: 110, t2: 160, premio: 80, jefe: true },
    ],
  },
  {
    id: 'oficina', nombre: 'LA OFICINA DE MICROBLIZZ', color: '#b388ff',
    tema: { fondo: '#1a1526', rejilla: '#2c2440', borde: '#4a3d6b', muro: '#6b5a8f', muroLuz: '#a593d1' },
    fases: [
      { muros: 'escritorios', obj: ['manzanas', 15], t3: 60, t2: 95, premio: 40 },
      { muros: 'escritorios', obj: ['frenesis', 2], t3: 90, t2: 140, premio: 45 },
      { muros: 'columnas', obj: ['cortes', 15], t3: 100, t2: 150, premio: 50 },
      { muros: 'laberinto', obj: ['locuras', 3], t3: 70, t2: 110, premio: 55 },
      { muros: 'marco', obj: ['puntos', 3000], t3: 120, t2: 180, premio: 120, jefe: true },
    ],
  },
  {
    id: 'retro', nombre: 'EL MÓVIL DE 1999', color: '#c5d4a8',
    tema: { fondo: '#2c3a24', rejilla: '#3a4a30', borde: '#8a9a72', muro: '#8a9a72', muroLuz: '#c5d4a8' },
    fases: [
      { muros: 'zigzag', obj: ['racha', 5], t3: 50, t2: 90, premio: 60 },
      { muros: 'marco', obj: ['manzanas', 30], t3: 120, t2: 170, premio: 65 },
      { muros: 'laberinto', obj: ['frenesis', 3], t3: 130, t2: 190, premio: 70 },
      { muros: 'cruz', obj: ['cortes', 35], t3: 150, t2: 210, premio: 80 },
      { muros: 'laberinto', obj: ['puntos', 6000], t3: 170, t2: 240, premio: 200, jefe: true },
    ],
  },
];

const idFase = (m, f) => MUNDOS[m].id + '-' + (f + 1);
const estrellasDe = (m, f) => (SAVE.fases || {})[idFase(m, f)] || 0;
// abierta: la primera de todas, o si la anterior (de este mundo o la última del mundo de antes) está superada
function faseAbierta(m, f) {
  if (m === 0 && f === 0) return true;
  if (f > 0) return estrellasDe(m, f - 1) > 0;
  return estrellasDe(m - 1, MUNDOS[m - 1].fases.length - 1) > 0;
}
const textoObjetivo = f => tr(OBJETIVOS[f.obj[0]].texto, { n: f.obj[1].toLocaleString('es-ES') });
const totalEstrellas = () => MUNDOS.reduce((a, M, m) => a + M.fases.reduce((b, _, f) => b + estrellasDe(m, f), 0), 0);

;
// Fans of Snakes · Modos de juego: Infinito (el de siempre), Mundos (fases con objetivo, js/mundos.js), Reto diario (el mismo
// tablero y la misma suerte para todos hoy, js/reto.js) y VS contra un rival (js/vs.js). Aquí se empieza cada partida, se mira
// si se ha cumplido el objetivo de la fase y se reparte lo ganado al acabar. Revivir (una vez por partida) también está aquí.
'use strict';

const PARTIDA = { tipo: 'infinito', mundo: 0, fase: 0, revivido: false };
const COSTE_REVIVIR = 50;

function empieza(tipo, m = 0, f = 0) {
  Object.assign(PARTIDA, { tipo, mundo: m, fase: f, revivido: false });
  siembra(tipo === 'reto' ? 'fans-of-snakes-' + hoy() : null);
  TEMA = tipo === 'mundo' ? MUNDOS[m].tema : TEMA_BASE;
  nuevaPartida();
  const J = JUEGO;
  if (tipo === 'mundo') ponDibujo(MUNDOS[m].fases[f].muros);
  if (tipo === 'reto') { ESTIRA = true; murosAlAzar(5 + azarEntero(4)); ESTIRA = false; }
  J.manzanas = []; const p = casillaLibre(); if (p) J.manzanas.push(p);   // con los muros ya puestos
  if (tipo === 'vs') empiezaVS();
  if (tipo === 'reto') mision('reto', 1);
  empiezaTutorial();
}
const otraVez = () => empieza(PARTIDA.tipo, PARTIDA.mundo, PARTIDA.fase);
function alMenu(pantalla = 'menu') { siembra(null); TEMA = TEMA_BASE; JUEGO.modo = pantalla; JUEGO.muros = new Set(); LOCURA.t = 0; LOCURA.tipo = null; }

// cada paso: ¿se ha cumplido el objetivo de la fase?
function compruebaObjetivo() {
  if (PARTIDA.tipo !== 'mundo' || JUEGO.modo !== 'juego') return;
  const F = MUNDOS[PARTIDA.mundo].fases[PARTIDA.fase], O = OBJETIVOS[F.obj[0]];
  if (O.valor(JUEGO) >= F.obj[1]) acaba(true);
}
const progresoObjetivo = () => { const F = MUNDOS[PARTIDA.mundo].fases[PARTIDA.fase]; return Math.min(1, OBJETIVOS[F.obj[0]].valor(JUEGO) / F.obj[1]); };

// el final de una partida: gana = fase superada o VS ganado; motivo = 'pared' | 'cola' | 'muro' | 'vs' si se pierde
function acaba(gana, motivo = '') {
  const J = JUEGO; J.modo = 'fin'; J.tFin = 0; J.frenesiT = 0; J.mult = 1;
  const record = PARTIDA.tipo === 'infinito' && J.puntos > SAVE.record;
  J.fin = { gana, motivo, record, estrellas: 0, premio: 0, nueva: false };
  if (record) { SAVE.record = J.puntos; subeMarca(J.puntos, J.comidas, J.tVivo); }
  // las monedas cortadas se cobran (si revive, solo las nuevas)
  SAVE.monedas += J.monedasPartida - (J.monedasCobradas || 0); J.monedasCobradas = J.monedasPartida;
  if (!PARTIDA.revivido) SAVE.partidas++;
  if (PARTIDA.tipo === 'mundo' && gana) {
    const F = MUNDOS[PARTIDA.mundo].fases[PARTIDA.fase], id = idFase(PARTIDA.mundo, PARTIDA.fase), antes = SAVE.fases[id] || 0;
    J.fin.estrellas = J.tVivo <= F.t3 ? 3 : J.tVivo <= F.t2 ? 2 : 1;
    if (!antes) { J.fin.premio = F.premio; SAVE.monedas += F.premio; mision('fase', 1); }
    J.fin.nueva = J.fin.estrellas > antes;
    SAVE.fases[id] = Math.max(antes, J.fin.estrellas);
  }
  if (PARTIDA.tipo === 'reto') guardaReto(J.puntos, J.comidas, J.tVivo);
  if (PARTIDA.tipo === 'vs') acabaVS(gana);
  terminaTutorial();
  guarda();
  const h = J.serp[0];
  if (gana) { chispa(cx(h[0]), cy(h[1]), '#ffd54a', 30, 120); SONIDO.elige(); }
  else { chispa(cx(h[0]), cy(h[1]), '#ff4d4d', 18, 90); tiembla(4, 0.4); SONIDO.muere(); }
}

// revivir: una vez por partida (no en el Reto ni en el VS), con un anuncio (solo en la alfa y en desarrollo) o con monedas.
// La serpiente sigue donde estaba (el choque no llegó a moverla), mirando hacia un lado libre, y con un Escudo de regalo.
const puedeRevivir = () => !PARTIDA.revivido && (PARTIDA.tipo === 'infinito' || PARTIDA.tipo === 'mundo') && !JUEGO.fin.gana;
function revive(conMonedas) {
  if (!puedeRevivir()) return;
  if (conMonedas) { if (SAVE.monedas < COSTE_REVIVIR) return; SAVE.monedas -= COSTE_REVIVIR; guarda(); }
  const J = JUEGO, h = J.serp[0];
  PARTIDA.revivido = true;
  const libre = n => n[0] >= 0 && n[0] < COLS && n[1] >= 0 && n[1] < ROWS && !esMuro(n) && !J.serp.some(s => mismaCasilla(s, n));
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => libre([h[0] + d[0], h[1] + d[1]]));
  if (dirs.length) J.dir = dirs[0];
  J.cartas.escudo = nivel('escudo') + 1;
  J.modo = 'juego'; J.pend = []; J.acum = -1.2;   // un segundo para situarse
  chispa(cx(h[0]), cy(h[1]), '#3ddc84', 24, 100); numero(cx(h[0]), cy(h[1]) - 10, tr('¡SIGUES!'), '#3ddc84', 12);
  SONIDO.escudo();
}

;
// Fans of Snakes · Reto diario y ranking mundial (servidor/77-snakes-ranking.sql). El Reto diario es una partida de Infinito con
// la semilla del día (js/modos.js): los mismos muros, manzanas, cartas y locuras para todo el mundo. Se puede jugar las veces que
// quieras: cuenta la mejor. Tu mejor marca de Infinito y la del reto de hoy se suben al acabar (con la cuenta de invitado de core,
// sin pedir nada); si no hay red, al arrancar o al volver la conexión. En el ranking solo sale tu apodo y tu marca.
'use strict';

const RANKING = { pestana: 'infinito', datos: {}, cargando: false, error: false };
const hayRanking = () => typeof CUENTA !== 'undefined' && CUENTA.activa;

function guardaReto(puntos, manzanas, seg) {
  const dia = hoy();
  if (!SAVE.reto || SAVE.reto.dia !== dia) SAVE.reto = { dia, mejor: 0, manzanas: 0, seg: 0, intentos: 0, subida: true };
  const r = SAVE.reto; r.intentos++;
  if (puntos > r.mejor) { Object.assign(r, { mejor: puntos, manzanas, seg, subida: false }); JUEGO.fin.recordReto = true; }
  subeReto();
}

function subeMarca(puntos, manzanas, seg) {
  if (!hayRanking() || puntos <= 0) return;
  CUENTA.rpc('snakes_marca', { p_puntos: Math.round(puntos), p_manzanas: Math.round(manzanas), p_segundos: Math.max(1, Math.round(seg)) })
    .then(() => { SAVE.marcaSubida = Math.max(SAVE.marcaSubida || 0, puntos); guarda(); RANKING.datos.infinito = null; })
    .catch(e => { if (/marca_imposible/.test(String(e && (e.message || e)))) { SAVE.marcaSubida = Math.max(SAVE.marcaSubida || 0, puntos); guarda(); } });
}
function subeReto() {
  const r = SAVE.reto;
  if (!hayRanking() || !r || !r.mejor || r.subida) return;
  CUENTA.rpc('snakes_reto_marca', { p_dia: r.dia, p_puntos: Math.round(r.mejor), p_manzanas: Math.round(r.manzanas || 0), p_segundos: Math.max(1, Math.round(r.seg || 10)) })
    .then(() => { r.subida = true; guarda(); RANKING.datos.reto = null; })
    .catch(e => { if (/marca_imposible|dia_no_vale/.test(String(e && (e.message || e)))) { r.subida = true; guarda(); } });
}
// al arrancar (y al volver la red): lo que aún no esté subido. Las marcas de antes del ranking no tienen sus manzanas: se estiman por lo alto
function subePendiente() {
  if (SAVE.record > (SAVE.marcaSubida || 0)) subeMarca(SAVE.record, Math.ceil(SAVE.record / 12), Math.max(30, SAVE.record / 25));
  subeReto();
}
window.addEventListener('online', () => setTimeout(subePendiente, 1500));

function cargaRanking(pestana) {
  if (!hayRanking() || RANKING.cargando) return;
  RANKING.cargando = true; RANKING.error = false;
  (pestana === 'reto' ? CUENTA.rpc('snakes_reto_ranking', { p_dia: hoy() }) : CUENTA.rpc('snakes_ranking', {}))
    .then(d => { RANKING.datos[pestana] = d || { lista: [], yo: null, total: 0 }; })
    .catch(() => { RANKING.error = true; })
    .finally(() => { RANKING.cargando = false; });
}
function abreRanking(pestana = 'infinito') { alMenu('ranking'); RANKING.pestana = pestana; RANKING.datos[pestana] = null; cargaRanking(pestana); }

function pintaRanking(W, H) {
  const y0 = TAB.y0, R = RANKING, d = R.datos[R.pestana];
  G.fillStyle = 'rgba(6,17,10,0.86)'; G.fillRect(0, 0, W, H);
  letra(tr('RANKING MUNDIAL'), W / 2, y0 + 12, 14, '#d36bff', 'center', '#06110a', 3);
  const pest = (id, txt, x) => { const on = R.pestana === id; botonUI(txt, x, y0 + 24, 86, 16, () => { R.pestana = id; if (!R.datos[id]) cargaRanking(id); }, on ? '#d36bff' : '#2a2140', on ? '#06110a' : '#cbb6ff', 7.5); };
  pest('infinito', tr('INFINITO'), W / 2 - 89); pest('reto', tr('RETO DE HOY'), W / 2 + 3);
  const y = y0 + 50;
  if (!hayRanking()) letra(tr('El ranking necesita conexión'), W / 2, y + 40, 8, '#cfe', 'center', null, 0, 700);
  else if (R.error) { letra(tr('No se ha podido cargar'), W / 2, y + 40, 8, '#ff6b6b', 'center', null, 0, 700); botonUI(tr('REINTENTAR'), W / 2 - 40, y + 52, 80, 16, () => cargaRanking(R.pestana), '#d36bff'); }
  else if (!d) letra(tr('Cargando…'), W / 2, y + 40, 8, '#cfe', 'center', null, 0, 700);
  else {
    const fila = (f, yy) => {
      caja(12, yy - 7, W - 24, 13, 4, f.yo ? '#3b1466' : (f.puesto % 2 ? '#10251a' : '#0c1d13'), f.yo ? '#d36bff' : null, 1);
      const col = f.puesto === 1 ? '#ffd54a' : f.puesto === 2 ? '#e0e0e0' : f.puesto === 3 ? '#ff9a5a' : '#9fb3a6';
      letra(String(f.puesto), 26, yy, 7.5, col, 'right', null, 0);
      letra(String(f.nombre || '').slice(0, 16), 32, yy, 7.5, '#fff', 'left', null, 0, 700);
      letra(Number(f.puntos).toLocaleString('es-ES'), W - 16, yy, 7.5, '#ffd54a', 'right', null, 0);
    };
    const filas = Math.max(5, Math.floor((H - y - 70) / 14));
    if (!d.lista.length) letra(tr('Todavía no hay nadie: ¡sé el primero!'), W / 2, y + 40, 8, '#cfe', 'center', null, 0, 700);
    d.lista.slice(0, filas).forEach((f, i) => fila(f, y + 6 + i * 14));
    const yYo = y + 6 + Math.min(filas, d.lista.length) * 14 + 6;
    if (d.yo && d.yo.puesto > filas) { letra('…', W / 2, yYo - 4, 8, '#9fb3a6', 'center', null, 0); fila(d.yo, yYo + 8); }
    else if (!d.yo) letra(R.pestana === 'reto' ? tr('Juega el reto de hoy para salir aquí') : tr('Haz un récord en Infinito para salir aquí'), W / 2, yYo + 8, 7, '#9fb3a6', 'center', null, 0, 700);
    letra(tr('{n} jugadores', { n: d.total }), W / 2, yYo + 24, 6.5, '#9fb3a6', 'center', null, 0, 700);
  }
  const atras = () => alMenu('menu');
  if (R.pestana === 'reto') botonUI(tr('JUGAR EL RETO'), W / 2 - 92, H - 34, 88, 20, () => empieza('reto'), '#7fd7ff', '#06110a', 8);
  botonUI(tr('VOLVER'), R.pestana === 'reto' ? W / 2 + 4 : W / 2 - 44, H - 34, 88, 20, atras, '#9cff6b');
  UI.enter = atras; UI.atras = atras;
}

;
// Fans of Snakes · Misiones del día: tres al día, iguales para todo el mundo (salen de la fecha), con su premio en monedas. Lo que
// pasa en la partida avisa con mision('tipo', cuánto) (o mision('tipo', valor, true) si cuenta el máximo, como la racha). Se
// cuentan entre partidas del mismo día y se cobran en la portada. Para añadir una: otra línea en MISIONES.
'use strict';

const MISIONES = [
  { id: 'manzanas', texto: 'Come {n} manzanas', n: [40, 70, 100] },
  { id: 'frenesi', texto: 'Haz {n} Frenesís', n: [2, 4, 6] },
  { id: 'trozos', texto: 'Corta {n} trozos de cola', n: [20, 40, 60] },
  { id: 'locuras', texto: 'Coge {n} locuras', n: [3, 6, 9] },
  { id: 'racha', texto: 'Consigue una racha x{n}', n: [4, 6, 8], max: true },
  { id: 'largo', texto: 'Llega a medir {n}', n: [20, 30, 40], max: true },
  { id: 'fase', texto: 'Supera {n} fases nuevas', n: [1, 2, 3] },
  { id: 'vs', texto: 'Gana {n} VS', n: [1, 2, 3] },
  { id: 'reto', texto: 'Juega el Reto diario', n: [1, 1, 1] },
];
const PREMIO_MISION = [30, 50, 80];   // por dificultad

// las de hoy: tres distintas, una de cada dificultad, sacadas de la fecha (la misma para todos)
function misionesDeHoy() {
  const dia = hoy();
  if (SAVE.misiones && SAVE.misiones.dia === dia) return SAVE.misiones.lista;
  let h = 0; for (const ch of dia) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = MISIONES.map((m, i) => i), lista = [];
  for (let d = 0; d < 3; d++) { const k = pool.splice(h % pool.length, 1)[0]; h = (h * 1103515245 + 12345) >>> 0; lista.push({ id: MISIONES[k].id, n: MISIONES[k].n[d], dif: d, va: 0, cobrada: false }); }
  SAVE.misiones = { dia, lista };
  return lista;
}

function mision(id, cuanto = 1, esMax = false) {
  const lista = misionesDeHoy();
  for (const m of lista) {
    if (m.id !== id || m.va >= m.n) continue;
    m.va = esMax ? Math.max(m.va, cuanto) : m.va + cuanto;
    if (m.va >= m.n) { m.va = m.n; if (JUEGO.modo === 'juego') numero(PAN.W / 2, TAB.y0 + 40, tr('¡Misión cumplida!'), '#ffd54a', 10); }
  }
}

function cobraMision(m) {
  if (m.cobrada || m.va < m.n) return;
  m.cobrada = true; SAVE.monedas += PREMIO_MISION[m.dif]; guarda();
  chispa(PAN.W / 2, PAN.H * 0.75, '#ffd54a', 20, 90); SONIDO.elige();
}

function pintaMisiones(x, y, w) {
  const lista = misionesDeHoy();
  letra(tr('MISIONES DE HOY'), x + 2, y, 8, '#ffd54a', 'left', '#06110a', 2);
  lista.forEach((m, i) => {
    const M = MISIONES.find(q => q.id === m.id), yy = y + 8 + i * 24, hecha = m.va >= m.n;
    caja(x, yy, w, 21, 5, m.cobrada ? '#0c1d13' : '#10251a', hecha && !m.cobrada ? '#ffd54a' : '#2a4a36', 1.2);
    letra(tr(M.texto, { n: m.n }), x + 5, yy + 7, 6.8, m.cobrada ? '#5a7a66' : '#fff', 'left', null, 0, 700);
    // la barra de progreso y el premio
    const bw = w - 62; caja(x + 5, yy + 13, bw, 4, 2, '#06110a', null);
    G.fillStyle = hecha ? '#ffd54a' : '#3ddc84'; G.fillRect(x + 5.5, yy + 13.5, (bw - 1) * Math.min(1, m.va / m.n), 3);
    letra(m.va + '/' + m.n, x + 5 + bw + 3, yy + 15, 5.5, '#9fb3a6', 'left', null, 0, 700);
    if (m.cobrada) letra(tr('COBRADA'), x + w - 22, yy + 10.5, 6, '#5a7a66', 'center', null, 0);
    else if (hecha) botonUI('+' + PREMIO_MISION[m.dif], x + w - 38, yy + 3.5, 33, 14, () => cobraMision(m), '#ffd54a', '#06110a', 7.5);
    else { circulo(x + w - 30, yy + 10.5, 3, '#ffd54a', '#8a5a00', 0.8); letra(String(PREMIO_MISION[m.dif]), x + w - 24, yy + 11, 6.5, '#ffd54a', 'left', null, 0); }
  });
}

;
// Fans of Snakes · Tutorial: en la primera partida de Infinito salen consejos cortos en el momento justo (al empezar, la primera
// racha, el primer «?» y el primer Frenesí), un consejo cada vez y cada uno una sola vez. Las cartas ya se explican solas en su
// ventana. Después de esa primera partida no vuelve a salir (SAVE.tutorial).
'use strict';

const TUTO = { activo: false, visto: {}, txt: '', t: 0 };
const CONSEJOS = {
  inicio: 'Come manzanas para crecer. ¡No choques con nada!',
  racha: '¡Racha! Comer seguido llena la barra de Frenesí',
  item: 'Ese «?» es una locura: cógelo si te atreves',
  frenesi: '¡FRENESÍ! Ahora cruzar tu cola la corta: cada trozo es una moneda',
};

function empiezaTutorial() { TUTO.activo = !SAVE.tutorial && PARTIDA.tipo === 'infinito'; TUTO.visto = {}; TUTO.t = 0; TUTO.txt = ''; if (TUTO.activo) tutoAviso('inicio', true); }
function tutoAviso(clave, si) {
  if (!TUTO.activo || !si || TUTO.visto[clave]) return;
  TUTO.visto[clave] = true; TUTO.txt = CONSEJOS[clave]; TUTO.t = 4.5;
}
// un consejo suelto, fuera del tutorial (cómo se usa una carta de acción)
function consejo(txt) { TUTO.txt = txt; TUTO.t = 4.5; }
function terminaTutorial() { if (TUTO.activo) { SAVE.tutorial = 1; TUTO.activo = false; TUTO.t = 0; } }

function pintaTutorial(W, dt) {
  if (TUTO.t <= 0 || JUEGO.modo !== 'juego') return;
  TUTO.t -= dt;
  const a = Math.min(1, TUTO.t * 2, (4.5 - TUTO.t) * 4), y = TAB.y0 + 8;
  G.save(); G.globalAlpha = a;
  G.font = '800 8px "Baloo 2", system-ui, sans-serif';
  const ls = lineas(tr(TUTO.txt), W - 50), h = 8 + ls.length * 10;
  caja(16, y, W - 32, h, 6, '#fff8d6', '#06110a', 1.5);
  ls.forEach((l, i) => letra(l, W / 2, y + 9 + i * 10, 8, '#3a2a06', 'center', null, 0));
  G.restore();
}

;
// Fans of Snakes · VS tipo Tetris Attack, de momento contra un rival de la máquina (el online irá después, con el servidor). El
// rival juega de verdad en su propio tablero pequeño (RC x RR casillas): va a por su manzana esquivando muros y su cola, y a veces
// se equivoca (cada vez más). Lo que haces te sirve de ataque:
//   · cada racha x3, x6, x9… → 1 muro en su tablero · cada Frenesí → 2 muros · cada Demolición → 1 muro por cada 4 trozos
//     cortados (mínimo 1) y el rival va un poco más deprisa.
// Y él te ataca: cuando su barra de Frenesí se llena (comiendo), te manda una locura (Espejo, Apagón, Anuncio, Gigante o Modo
// texto) o, si ya tienes una encima, 3 muros. Gana quien sobrevive: si el rival choca, ganas (PREMIO_VS monedas).
'use strict';

const RC = 10, RR = 14, PREMIO_VS = 40;
const RIVALES = ['Becario de Microblizz', 'IAhorro Bot', 'Phony Jr.', 'Clippy 3000', 'Becaria de Phony'];
const ATAQUES_RIVAL = ['espejo', 'apagon', 'anuncio', 'gigante', 'texto'];
const VS = { rival: null, proy: [], t: 0, ver: false, pos: null, esquina: undefined, aparte: 0 };   // ver: su tablero a la vista (js/vs-pantalla.js)

function empiezaVS() {
  VS.t = 0; VS.proy = []; VS.ver = false; VS.pos = null; VS.esquina = undefined;
  VS.rival = { nombre: RIVALES[Math.floor(Math.random() * RIVALES.length)], serp: [[4, 7], [3, 7], [2, 7]], dir: [1, 0], manzana: null, muros: new Set(),
    paso: 0.3, acum: -1, vivo: true, frenesi: 0, puntos: 0, choque: 0 };
  manzanaRival();
}

const libreRival = (R, n, sinCola = true) => n[0] >= 0 && n[0] < RC && n[1] >= 0 && n[1] < RR && !R.muros.has(n[0] + ',' + n[1])
  && !R.serp.slice(0, sinCola ? -1 : undefined).some(s => s[0] === n[0] && s[1] === n[1]);
function libreAlAzarRival(R, lejos = 0) {
  for (let i = 0; i < 80; i++) {
    const p = [Math.floor(Math.random() * RC), Math.floor(Math.random() * RR)], h = R.serp[0];
    if (libreRival(R, p, false) && !(R.manzana && p[0] === R.manzana[0] && p[1] === R.manzana[1]) && Math.abs(p[0] - h[0]) + Math.abs(p[1] - h[1]) >= lejos) return p;
  }
  return null;
}
function manzanaRival() { VS.rival.manzana = libreAlAzarRival(VS.rival, 2); }

// cuántas casillas libres se alcanzan desde n (para no meterse en un callejón); corta en tope
function espacioRival(R, n, tope) {
  const visto = new Set([n[0] + ',' + n[1]]), cola = [n];
  while (cola.length && visto.size < tope) {
    const [c, r] = cola.shift();
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = [c + d[0], r + d[1]], k = m[0] + ',' + m[1]; if (!visto.has(k) && libreRival(R, m)) { visto.add(k); cola.push(m); } }
  }
  return visto.size;
}

function pasoRival() {
  const R = VS.rival, h = R.serp[0];
  const ops = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => !(d[0] === -R.dir[0] && d[1] === -R.dir[1]) && libreRival(R, [h[0] + d[0], h[1] + d[1]]));
  if (!ops.length) { R.vivo = false; return; }
  const error = Math.min(0.3, 0.04 + VS.t * 0.0016);   // se equivoca cada vez más
  let d;
  if (Math.random() < error) d = ops[Math.floor(Math.random() * ops.length)];
  else {
    const m = R.manzana || h;
    d = ops.map(o => { const n = [h[0] + o[0], h[1] + o[1]], esp = espacioRival(R, n, R.serp.length + 4); return { o, v: Math.abs(n[0] - m[0]) + Math.abs(n[1] - m[1]) + (esp < R.serp.length + 2 ? 50 : 0) }; })
      .sort((a, b) => a.v - b.v)[0].o;
  }
  R.dir = d;
  const n = [h[0] + d[0], h[1] + d[1]], come = R.manzana && n[0] === R.manzana[0] && n[1] === R.manzana[1];
  if (!come) R.serp.pop();
  R.serp.unshift(n);
  if (come) {
    R.puntos += 10; R.paso = Math.max(0.12, R.paso - 0.006); R.frenesi += 0.12;
    manzanaRival();
    if (R.frenesi >= 1) { R.frenesi = 0; ataqueDelRival(); }
  }
}

function avanzaVS(dt) {
  const R = VS.rival; if (!R) return;
  VS.t += dt;
  if (R.vivo) { R.acum += dt; while (R.acum >= R.paso && R.vivo) { R.acum -= R.paso; pasoRival(); } }
  if (R.choque > 0) R.choque -= dt;
  for (let i = VS.proy.length - 1; i >= 0; i--) { const p = VS.proy[i]; p.t += dt; if (p.t >= p.dur) { VS.proy.splice(i, 1); p.alLlegar(); } }
  if (!R.vivo && JUEGO.modo === 'juego') { R.vivo = null; numero(PAN.W / 2, TAB.y0 + 60, tr('¡{n} ha chocado!', { n: R.nombre }), '#ffd54a', 10); setTimeout(() => { if (JUEGO.modo === 'juego' && PARTIDA.tipo === 'vs') acaba(true); }, 700); }
}

// ---------- los ataques ----------
const enVS = () => PARTIDA.tipo === 'vs' && VS.rival && VS.rival.vivo && JUEGO.modo === 'juego';
function mandaMuros(k, txt) {
  if (!enVS()) return;
  const h = JUEGO.serp[0], P = panelVS();
  VS.proy.push({ x: cx(h[0]), y: cy(h[1]), tx: P.x + P.w / 2, ty: P.y + P.h / 2, t: 0, dur: 0.55, col: '#ffd54a', txt,
    alLlegar: () => { const R = VS.rival; if (!R || !R.vivo) return; for (let i = 0; i < k; i++) { const p = libreAlAzarRival(R, 3); if (p) R.muros.add(p[0] + ',' + p[1]); } R.choque = 0.3; SONIDO.corte(k); } });
}
const ataqueRacha = r => { if (r >= 3 && r % 3 === 0) mandaMuros(1, tr('+1 MURO')); };
const ataqueFrenesi = () => mandaMuros(2, tr('+2 MUROS'));
const ataqueCorte = n => { const k = 1 + Math.floor(n / 4); mandaMuros(k, tr('+{n} MUROS', { n: k })); if (enVS()) VS.rival.paso = Math.max(0.11, VS.rival.paso * 0.94); };

function ataqueDelRival() {
  if (PARTIDA.tipo !== 'vs' || JUEGO.modo !== 'juego') return;
  const P = panelVS(), h = JUEGO.serp[0], ocupada = LOCURA.t > 0;
  const tipo = ocupada ? 'muros' : ATAQUES_RIVAL[Math.floor(Math.random() * ATAQUES_RIVAL.length)];
  VS.proy.push({ x: P.x + P.w / 2, y: P.y + P.h / 2, tx: cx(h[0]), ty: cy(h[1]), t: 0, dur: 0.7, col: '#ff3d71', txt: tipo === 'muros' ? tr('+3 MUROS') : tr(LOCURAS[tipo].aviso),
    alLlegar: () => {
      if (JUEGO.modo !== 'juego') return;
      if (tipo === 'muros') { for (let i = 0; i < 3; i++) muroDeAtaque(); tiembla(2, 0.2); SONIDO.uy(); }
      else activaLocura(tipo);
    } });
}

function acabaVS(gana) {
  if (gana) { SAVE.monedas += PREMIO_VS; SAVE.vsGanados = (SAVE.vsGanados || 0) + 1; mision('vs', 1); }
  VS.proy = [];
}

;
// Fans of Snakes · Tienda: pieles para la serpiente, solo de adorno (no dan ventaja, ni en el ranking ni en el VS), que se compran
// con las monedas de la Demolición, las fases y las misiones. Todavía no se vende nada con dinero real: los packs de monedas y el
// pase de temporada irán aquí cuando estén Google Play Billing y el sí de Arkioner.
// colorPiel(i, n, t, cabeza) da el color del segmento i de n; la usa js/tablero.js (fuera del Frenesí, que va en arcoíris).
'use strict';

const PIELES = [
  { id: 'clasica', nombre: 'CLÁSICA', precio: 0, color: (i, n, t, cab) => cab ? '#9cff6b' : `hsl(140 70% ${28 + (1 - i / n * 0.35) * 22}%)` },
  { id: 'neon', nombre: 'NEÓN', precio: 150, color: (i, n, t, cab) => cab ? '#ffffff' : i % 2 ? '#00e5ff' : '#ff4fd8' },
  { id: 'lava', nombre: 'LAVA', precio: 300, color: (i, n, t, cab) => cab ? '#ffd54a' : `hsl(${10 + Math.sin(t * 6 + i) * 14} 95% ${45 + Math.sin(t * 9 + i * 1.7) * 8}%)` },
  { id: 'tigre', nombre: 'TIGRE', precio: 400, color: (i, n, t, cab) => cab ? '#ffb74d' : i % 3 === 0 ? '#1a120a' : '#ff9800' },
  { id: 'nokia', nombre: '3310', precio: 500, color: (i, n, t, cab) => cab ? '#c5d4a8' : '#8a9a72' },
  { id: 'oro', nombre: 'ORO', precio: 800, color: (i, n, t, cab) => cab ? '#fff6c8' : `hsl(45 95% ${50 + Math.sin(t * 5 - i * 0.6) * 12}%)` },
  { id: 'fantasma', nombre: 'FANTASMA', precio: 1000, color: (i, n, t, cab) => cab ? '#ffffff' : `rgba(207,232,255,${0.85 - i / n * 0.6})` },
  { id: 'arcoiris', nombre: 'ARCOÍRIS', precio: 1500, color: (i, n, t, cab) => cab ? '#ffffff' : arcoiris(i, t * 0.4, 58) },
];
const pielPuesta = () => PIELES.find(p => p.id === SAVE.piel) || PIELES[0];
const colorPiel = (i, n, t, cab) => pielPuesta().color(i, n, t, cab);

function compraPiel(p) {
  if (SAVE.pieles.includes(p.id)) { SAVE.piel = p.id; guarda(); return; }
  if (SAVE.monedas < p.precio) { numero(PAN.W / 2, PAN.H / 2, tr('Te faltan {n} monedas', { n: p.precio - SAVE.monedas }), '#ff6b6b', 9); return; }
  SAVE.monedas -= p.precio; SAVE.pieles.push(p.id); SAVE.piel = p.id; guarda();
  chispa(PAN.W / 2, PAN.H / 2, '#ffd54a', 24, 100); SONIDO.elige();
}

function pintaTienda(W, H) {
  const y0 = TAB.y0, t = JUEGO.t;
  G.fillStyle = 'rgba(6,17,10,0.82)'; G.fillRect(0, 0, W, H);
  letra(tr('TIENDA'), W / 2, y0 + 12, 16, '#ffd54a', 'center', '#06110a', 3.5);
  letra(tr('Pieles solo de adorno: no dan ventaja'), W / 2, y0 + 28, 7, '#cfe', 'center', null, 0, 700);
  const cw = (W - 30) / 2, ch = 54;
  PIELES.forEach((p, k) => {
    const x = 12 + (k % 2) * (cw + 6), y = y0 + 38 + Math.floor(k / 2) * (ch + 6), tiene = SAVE.pieles.includes(p.id), puesta = SAVE.piel === p.id;
    caja(x, y, cw, ch, 7, puesta ? '#1f5a36' : '#10251a', puesta ? '#9cff6b' : '#2a4a36', puesta ? 2 : 1.2);
    for (let i = 7; i >= 0; i--) { const lat = i ? 7 : 8.5; caja(x + 12 + (7 - i) * 8 - lat / 2, y + 14 - lat / 2 + Math.sin(t * 4 + i * 0.7) * 1.5, lat, lat, 2, colorDe(p, i, 8, t), '#06110a', 0.8); }
    letra(tr(p.nombre), x + cw / 2, y + 28, 8, '#fff', 'center', '#06110a', 2);
    const txt = puesta ? tr('PUESTA') : tiene ? tr('PONER') : p.precio.toLocaleString('es-ES');
    const col = puesta ? '#2a4a36' : tiene ? '#3ddc84' : SAVE.monedas >= p.precio ? '#ffd54a' : '#5a5a4a';
    botonUI(txt, x + 8, y + 36, cw - 16, 13, () => compraPiel(p), col, puesta ? '#9cff6b' : '#06110a', 7.5);
    if (!tiene) circulo(x + 18, y + 42.5, 3, '#ffd54a', '#8a5a00', 0.8);
  });
  letra(tr('Pronto: packs de monedas y pase de temporada'), W / 2, y0 + 38 + 4 * (ch + 6) + 4, 6.5, '#9fb3a6', 'center', null, 0, 700);
  const atras = () => alMenu('menu');
  botonUI(tr('VOLVER'), W / 2 - 40, Math.min(H - 30, y0 + 38 + 4 * (ch + 6) + 14), 80, 20, atras, '#9cff6b');
  UI.enter = atras; UI.atras = atras;
}
const colorDe = (p, i, n, t) => p.color(i, n, t, i === 0);

;
// Fans of Snakes · El anuncio con premio (de PRUEBA): siempre voluntario, nunca a la fuerza ni en mitad de la partida. Por ahora
// solo sale en la alfa y en desarrollo; en la web de verdad el botón no aparece hasta que estén AdMob y el sí de Arkioner.
// verAnuncio(alAcabar): pide el anuncio a la capa común y, si se ve entero, da el premio.
'use strict';

const PUBLI = { activo: false, t: 0, alAcabar: null };
const hayAnuncios = () => !!(NUCLEO.alfa || NUCLEO.desarrollo);

// mientras sale el anuncio (capa común ANUNCIOS de core) la partida espera y no se dibuja nada propio
function verAnuncio(alAcabar) { PUBLI.activo = true; ANUNCIOS.ver('snakes').then(r => { PUBLI.activo = false; if (r.visto) alAcabar(); }); }
function toqueAnuncio() { /* el anuncio de core recoge sus propios toques */ }
function pintaAnuncioPremio() {}

;
// Fans of Snakes · Entrada: el dedo según el control elegido en Opciones (SAVE.control) y el teclado (flechas o WASD).
//   · Toques: tocar arriba, abajo, a la izquierda o a la derecha de la pantalla (las diagonales desde el centro del
//     tablero parten la pantalla en cuatro zonas). Responde al bajar el dedo.
//   · Cruz: la pantalla partida por una cruz en cuatro cuadrados. La serpiente siempre va en horizontal o en vertical, así
//     que el cuadrado solo dice la otra mitad: yendo en horizontal importa si tocas arriba o abajo del centro, y yendo
//     en vertical, si tocas a la izquierda o a la derecha. Responde al bajar el dedo.
//   · Palanca: la palanca redonda que sale donde pones el dedo (js/palanca.js).
//   · Deslizar: arrastrar el dedo hacia donde quieres girar; sin levantarlo se encadenan giros.
// El Espejo (js/locuras.js) da la vuelta a izquierda y derecha antes de pedir el giro.
'use strict';

const DESLIZ_MIN = 10;
const DEDO = { x: 0, y: 0, ox: 0, oy: 0, activo: false, movido: false, mando: false, t0: 0, ultima: 0 };   // t0: cuándo bajó (nitro); ultima: el toque anterior (salto)
const TOQUE = { dir: null, t: 0 };   // el último toque, para el destello de la zona

// la zona que toca el dedo con el control Toques
function zonaToque(x, y) {
  const dx = (x - (TAB.x0 + TAB.w / 2)) / TAB.w, dy = (y - (TAB.y0 + TAB.h / 2)) / TAB.h;
  return Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy) || 1];
}

// con el control Cruz: el eje contrario al que lleva la serpiente (contando el giro que ya está en cola)
function zonaCruz(x, y) {
  const J = JUEGO, ult = J.pend.length ? J.pend[J.pend.length - 1] : J.dir;
  const dx = x - (TAB.x0 + TAB.w / 2), dy = y - (TAB.y0 + TAB.h / 2);
  return ult[0] !== 0 ? [0, dy < 0 ? -1 : 1] : [dx < 0 ? -1 : 1, 0];
}
const zonaDe = (x, y) => SAVE.control === 'cruz' ? zonaCruz(x, y) : zonaToque(x, y);
const conZonas = () => SAVE.control === 'toques' || SAVE.control === 'cruz';

function dedoBaja(x, y) {
  DEDO.x = DEDO.ox = x; DEDO.y = DEDO.oy = y; DEDO.activo = true; DEDO.movido = false; DEDO.mando = false;
  if (JUEGO.modo !== 'juego' || OPC.abierto || PUBLI.activo || y < TAB.y0) return;   // lo de arriba del tablero es el marcador
  DEDO.mando = true;
  // dos toques seguidos = salto (si tienes la carta). Con Toques, en la misma zona (dos giros rápidos distintos no saltan);
  // con Palanca y Deslizar, dos toques sin arrastrar
  const ahora = performance.now(), zona = conZonas() ? zonaDe(x, y).join(',') : 'toque';
  if (ahora - DEDO.ultima < 300 && zona === DEDO.ultimaZona && (conZonas() || DEDO.antesToque)) pideSalto();
  DEDO.ultima = ahora; DEDO.ultimaZona = zona; DEDO.t0 = ahora;
  if (SAVE.control === 'palanca') ponPalanca(x, y);
  else if (conZonas()) { const d = zonaDe(x, y); TOQUE.dir = d; TOQUE.t = 0.25; pideDir(espeja(d)); }
}

function dedoMueve(x, y) {
  if (!DEDO.activo) return;
  if (Math.hypot(x - DEDO.ox, y - DEDO.oy) > 6) DEDO.movido = true;
  if (!DEDO.mando || JUEGO.modo !== 'juego') return;
  if (SAVE.control === 'palanca') { muevePalanca(x, y); return; }
  if (SAVE.control === 'deslizar') {
    const dx = x - DEDO.x, dy = y - DEDO.y;
    if (Math.abs(dx) < DESLIZ_MIN && Math.abs(dy) < DESLIZ_MIN) return;
    pideDir(espeja(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]));
    DEDO.x = x; DEDO.y = y;   // se puede encadenar otro giro sin levantar el dedo
  }
}

function dedoSube(x, y) {
  if (!DEDO.activo) return;
  DEDO.activo = false;
  sueltaPalanca();
  DEDO.antesToque = !DEDO.movido;   // para el doble toque del salto
  if (DEDO.mando) return;          // era un giro, no un toque
  if (!DEDO.movido) toque(x, y);   // un toque sin arrastrar
}

// un toque fuera de la partida (o en el marcador): el anuncio de prueba, las Opciones, las cartas o los botones de la pantalla
function toque(x, y) {
  const J = JUEGO;
  if (PUBLI.activo) { toqueAnuncio(); return; }
  if (OPC.abierto) { toqueOpciones(x, y); return; }
  if (J.modo === 'cartas') { toqueCartas(x, y); return; }
  if (J.modo === 'fin' && J.tFin < 0.6) return;   // que no se pulse sin querer al morir
  toqueUI(x, y);
}

window.addEventListener('keydown', e => {
  const T = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  const d = T[e.key];
  audioInit();
  if (e.key === 'Escape' || e.key === 'p') { e.preventDefault(); if (OPC.abierto) cierraOpciones(); else if (JUEGO.modo === 'juego' || JUEGO.modo === 'menu') abreOpciones(); else if (UI.atras) UI.atras(); return; }
  if (OPC.abierto) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cierraOpciones(); } return; }
  if (JUEGO.modo === 'cartas') {
    if (d) e.preventDefault();
    if (['1', '2', '3'].includes(e.key) && JUEGO.tCartas > 0.4) eligeCarta(+e.key - 1);
    return;
  }
  if (d && JUEGO.modo === 'juego') { e.preventDefault(); pideDir(espeja(d)); return; }
  if (e.key === ' ' && JUEGO.modo === 'juego') { e.preventDefault(); pideSalto(); return; }
  if (e.key === 'Shift') { TECLA_NITRO = true; return; }
  if (e.key === ' ' || e.key === 'Enter') {   // el botón principal de la pantalla (lo marca cada pantalla en UI.enter)
    e.preventDefault();
    if (PUBLI.activo) toqueAnuncio(); else if (UI.enter && !(JUEGO.modo === 'fin' && JUEGO.tFin < 0.6)) { SONIDO.boton(); UI.enter(); }
  }
  if (e.key === 'Backspace' && UI.atras) { e.preventDefault(); UI.atras(); }
});

window.addEventListener('keyup', e => { if (e.key === 'Shift') TECLA_NITRO = false; });

// si te vas de la app (otra pestaña, una llamada, bloqueas el móvil), la partida se pausa sola con las Opciones abiertas
document.addEventListener('visibilitychange', () => { if (document.hidden && JUEGO.modo === 'juego' && !OPC.abierto) abreOpciones(); });

;
// Fans of Snakes · Palanca virtual: al poner el dedo en cualquier parte de la pantalla sale una palanca redonda justo debajo.
// Al arrastrar, la bolita sigue al dedo y la serpiente gira hacia donde apunta (arriba, abajo, izquierda o derecha, el eje
// que más pese). Si el dedo se aleja más que el borde, la palanca lo sigue: así se puede encadenar giros sin levantarlo.
// El Espejo (js/locuras.js) da la vuelta a izquierda y derecha.
'use strict';

const PALANCA_R = 26;        // radio del aro (en el mundo de 200 de ancho)
const PALANCA_MUERTA = 7;    // lo que hay que mover el dedo antes de que cuente como giro
const PALANCA = { on: false, x0: 0, y0: 0, x: 0, y: 0, dir: null };

function ponPalanca(x, y) { PALANCA.on = true; PALANCA.x0 = x; PALANCA.y0 = y; PALANCA.x = x; PALANCA.y = y; PALANCA.dir = null; }

function muevePalanca(x, y) {
  if (!PALANCA.on) return;
  let dx = x - PALANCA.x0, dy = y - PALANCA.y0;
  const d = Math.hypot(dx, dy);
  if (d > PALANCA_R) {   // el aro se arrastra detrás del dedo
    PALANCA.x0 = x - dx / d * PALANCA_R; PALANCA.y0 = y - dy / d * PALANCA_R;
    dx = x - PALANCA.x0; dy = y - PALANCA.y0;
  }
  PALANCA.x = x; PALANCA.y = y;
  if (Math.hypot(dx, dy) < PALANCA_MUERTA) return;
  const dir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
  if (PALANCA.dir && PALANCA.dir[0] === dir[0] && PALANCA.dir[1] === dir[1]) return;
  PALANCA.dir = dir;
  pideDir(espeja(dir));
}

function sueltaPalanca() { PALANCA.on = false; PALANCA.dir = null; }

function pintaPalanca(retro) {
  if (!PALANCA.on) return;
  const { x0, y0 } = PALANCA, dx = PALANCA.x - x0, dy = PALANCA.y - y0, d = Math.hypot(dx, dy), k = d > PALANCA_R ? PALANCA_R / d : 1;
  const bx = x0 + dx * k, by = y0 + dy * k;
  if (retro) {
    G.strokeStyle = RETRO.tinta; G.lineWidth = 2; G.beginPath(); G.arc(x0, y0, PALANCA_R, 0, Math.PI * 2); G.stroke();
    G.fillStyle = RETRO.tinta; G.fillRect(bx - 7, by - 7, 14, 14);
    return;
  }
  G.globalAlpha = 0.35; circulo(x0, y0, PALANCA_R, '#06110a', null); G.globalAlpha = 1;
  circulo(x0, y0, PALANCA_R, null, '#9cff6b', 2);
  // las cuatro marcas de dirección; la que manda, encendida
  for (const [mx, my] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const on = PALANCA.dir && PALANCA.dir[0] === mx && PALANCA.dir[1] === my;
    circulo(x0 + mx * (PALANCA_R - 5), y0 + my * (PALANCA_R - 5), on ? 2.6 : 1.6, on ? '#ffd54a' : '#9cff6b', null);
  }
  circulo(bx, by, 11, '#3ddc84', '#06110a', 2);
  circulo(bx - 3, by - 3, 3.5, '#9cff6b', null);
}

// los mandos en pantalla según el control elegido: la palanca, o con Toques una flechita un instante al tocar y, solo en
// las 3 primeras partidas y durante 2,5 s, la guía con las cuatro zonas (después no se ve nada: no tapa el tablero)
function pintaMandos(retro, dt) {
  if (SAVE.control === 'palanca') { pintaPalanca(retro); return; }
  if (!conZonas()) return;
  const cruz = SAVE.control === 'cruz';
  const mx = TAB.x0 + TAB.w / 2, my = TAB.y0 + TAB.h / 2, W = PAN.W, H = PAN.H;
  const flecha = (d, a, col) => {   // una flecha gorda en el centro de la zona
    const x = mx + d[0] * TAB.w * 0.36, y = my + d[1] * TAB.h * 0.38, f = 9;
    G.globalAlpha = a; G.fillStyle = col; G.strokeStyle = '#06110a'; G.lineWidth = 1.5;
    G.beginPath(); G.moveTo(x + d[0] * f, y + d[1] * f); G.lineTo(x - d[0] * f * 0.4 + d[1] * f, y - d[1] * f * 0.4 + d[0] * f); G.lineTo(x - d[0] * f * 0.4 - d[1] * f, y - d[1] * f * 0.4 - d[0] * f); G.closePath(); G.fill(); G.stroke();
    G.globalAlpha = 1;
  };
  // la guía: los 3 primeros segundos
  const guia = SAVE.partidas < 3 && JUEGO.tVivo < 2.5 ? Math.min(1, (2.5 - JUEGO.tVivo) * 1.5) : 0;
  if (guia > 0 && !retro) {
    G.globalAlpha = 0.25 * guia; G.strokeStyle = '#9cff6b'; G.lineWidth = 1; G.setLineDash([3, 3]);
    G.beginPath();
    if (cruz) { G.moveTo(mx - TAB.w * 1.5, my); G.lineTo(mx + TAB.w * 1.5, my); G.moveTo(mx, my - TAB.h * 1.5); G.lineTo(mx, my + TAB.h * 1.5); }
    else { G.moveTo(mx - TAB.w * 1.5, my - TAB.h * 1.5); G.lineTo(mx + TAB.w * 1.5, my + TAB.h * 1.5); G.moveTo(mx + TAB.w * 1.5, my - TAB.h * 1.5); G.lineTo(mx - TAB.w * 1.5, my + TAB.h * 1.5); }
    G.stroke(); G.setLineDash([]);
    G.globalAlpha = 1;
    if (cruz) { const h = JUEGO.dir[0] !== 0; for (const d of (h ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]])) { flecha(d, 0.55 * guia, '#9cff6b'); } }
    else for (const d of [[0, -1], [0, 1], [-1, 0], [1, 0]]) flecha(d, 0.55 * guia, '#9cff6b');
    letra(tr(cruz ? 'Toca arriba o abajo si vas de lado; izquierda o derecha si vas arriba o abajo' : 'Toca la zona hacia donde quieres ir'), W / 2, my - TAB.h * 0.2, 8, '#fff', 'center', '#06110a', 2.5);
  }
  if (TOQUE.t > 0) {
    TOQUE.t -= dt * 1.6;
    if (retro) return;
    const d = TOQUE.dir, k = Math.max(0, TOQUE.t / 0.25);
    flecha(d, 0.6 * k, '#ffd54a');   // solo la flechita, un instante
  }
}

;
// Fans of Snakes · Cartas en pantalla: la elección de tres cartas (con sus dibujos), los toques sobre ellas y la fila de
// cartas conseguidas bajo el tablero. Lo que hace cada carta está en js/cartas.js.
'use strict';

const RECT_CARTAS = [];

// los dibujos de las cartas (contorno grueso, sin emojis), centrados en x, y, de tamaño s
function iconoCarta(k, x, y, s) {
  if (CARTAS[k].fusion) {   // una fusión: sus dos cartas juntas dentro de un aro brillante
    G.save(); G.globalAlpha = 0.5 + Math.sin(JUEGO.t * 6) * 0.2; circulo(x, y, s * 0.46, null, CARTAS[k].col, Math.max(1, s * 0.08)); G.restore();
    const [a, b] = CARTAS[k].fusion; iconoCarta(a, x - s * 0.18, y - s * 0.08, s * 0.62); iconoCarta(b, x + s * 0.18, y + s * 0.1, s * 0.62);
    return;
  }
  const c = CARTAS[k].col, o = '#06110a', lw = Math.max(1, s * 0.09);
  G.lineJoin = 'round'; G.lineCap = 'round';
  if (k === 'iman') {
    G.lineWidth = s * 0.28; G.strokeStyle = o; G.beginPath(); G.arc(x, y - s * 0.05, s * 0.3, Math.PI, 0, true); G.lineTo(x + s * 0.3, y - s * 0.4); G.moveTo(x - s * 0.3, y - s * 0.05); G.lineTo(x - s * 0.3, y - s * 0.4); G.stroke();
    G.lineWidth = s * 0.18; G.strokeStyle = c; G.beginPath(); G.arc(x, y - s * 0.05, s * 0.3, Math.PI, 0, true); G.lineTo(x + s * 0.3, y - s * 0.25); G.moveTo(x - s * 0.3, y - s * 0.05); G.lineTo(x - s * 0.3, y - s * 0.25); G.stroke();
    G.strokeStyle = '#e8e8e8'; G.beginPath(); G.moveTo(x - s * 0.3, y - s * 0.27); G.lineTo(x - s * 0.3, y - s * 0.38); G.moveTo(x + s * 0.3, y - s * 0.27); G.lineTo(x + s * 0.3, y - s * 0.38); G.stroke();
  } else if (k === 'fantasma') {
    G.beginPath(); G.arc(x, y - s * 0.1, s * 0.3, Math.PI, 0); G.lineTo(x + s * 0.3, y + s * 0.32);
    for (let i = 0; i < 3; i++) { const x1 = x + s * 0.3 - (i + 0.5) * s * 0.2; G.lineTo(x1, y + s * 0.2); G.lineTo(x1 - s * 0.1, y + s * 0.32); }
    G.closePath(); G.fillStyle = c; G.fill(); G.strokeStyle = o; G.lineWidth = lw; G.stroke();
    circulo(x - s * 0.11, y - s * 0.1, s * 0.06, o, null); circulo(x + s * 0.11, y - s * 0.1, s * 0.06, o, null);
  } else if (k === 'dash') {
    G.beginPath(); G.moveTo(x + s * 0.08, y - s * 0.42); G.lineTo(x - s * 0.22, y + s * 0.04); G.lineTo(x - s * 0.01, y + s * 0.04); G.lineTo(x - s * 0.1, y + s * 0.42); G.lineTo(x + s * 0.24, y - s * 0.08); G.lineTo(x + s * 0.03, y - s * 0.08); G.closePath();
    G.fillStyle = c; G.fill(); G.strokeStyle = o; G.lineWidth = lw; G.stroke();
  } else if (k === 'portal') {
    for (const [r, col] of [[0.36, c], [0.24, '#e0ccff'], [0.12, '#4a2a8a']]) { G.beginPath(); G.ellipse(x, y, s * r, s * r * 1.15, 0, 0, Math.PI * 2); G.fillStyle = col; G.fill(); G.strokeStyle = o; G.lineWidth = lw; G.stroke(); }
  } else if (k === 'doble') {
    for (const dx of [-0.15, 0.15]) { circulo(x + dx * s, y + s * 0.06, s * 0.2, c, o, lw); G.fillStyle = '#3ddc84'; G.fillRect(x + dx * s - s * 0.02, y - s * 0.24, s * 0.04, s * 0.1); }
  } else if (k === 'reloj') {
    circulo(x, y, s * 0.34, c, o, lw); circulo(x, y, s * 0.26, '#eaf8ff', null);
    G.strokeStyle = o; G.lineWidth = lw; G.beginPath(); G.moveTo(x, y); G.lineTo(x, y - s * 0.2); G.moveTo(x, y); G.lineTo(x + s * 0.14, y + s * 0.06); G.stroke();
  } else if (k === 'pila') {
    caja(x - s * 0.18, y - s * 0.32, s * 0.36, s * 0.66, s * 0.06, '#17331f', o, lw); G.fillStyle = o; G.fillRect(x - s * 0.08, y - s * 0.4, s * 0.16, s * 0.08);
    G.fillStyle = c; for (let i = 0; i < 3; i++) G.fillRect(x - s * 0.12, y + s * 0.18 - i * s * 0.18, s * 0.24, s * 0.12);
  } else if (k === 'nitro') {   // una llama
    G.beginPath(); G.moveTo(x, y - s * 0.42); G.quadraticCurveTo(x + s * 0.34, y - s * 0.05, x + s * 0.22, y + s * 0.26); G.quadraticCurveTo(x, y + s * 0.44, x - s * 0.22, y + s * 0.26); G.quadraticCurveTo(x - s * 0.34, y - s * 0.05, x, y - s * 0.42); G.closePath();
    G.fillStyle = c; G.fill(); G.strokeStyle = o; G.lineWidth = lw; G.stroke();
    G.beginPath(); G.moveTo(x, y - s * 0.12); G.quadraticCurveTo(x + s * 0.14, y + s * 0.1, x, y + s * 0.28); G.quadraticCurveTo(x - s * 0.14, y + s * 0.1, x, y - s * 0.12); G.fillStyle = '#ffd54a'; G.fill();
  } else if (k === 'salto') {   // un arco con su flecha, por encima de un cuadradito (tu cola)
    caja(x - s * 0.1, y + s * 0.12, s * 0.2, s * 0.2, s * 0.04, '#3ddc84', o, lw * 0.8);
    G.strokeStyle = o; G.lineWidth = lw * 2.6; G.beginPath(); G.arc(x, y + s * 0.2, s * 0.32, Math.PI, 0); G.stroke();
    G.strokeStyle = c; G.lineWidth = lw * 1.4; G.beginPath(); G.arc(x, y + s * 0.2, s * 0.32, Math.PI, 0); G.stroke();
    G.fillStyle = c; G.beginPath(); G.moveTo(x + s * 0.32, y + s * 0.36); G.lineTo(x + s * 0.2, y + s * 0.18); G.lineTo(x + s * 0.44, y + s * 0.18); G.closePath(); G.fill(); G.strokeStyle = o; G.lineWidth = lw * 0.7; G.stroke();
  } else if (k === 'bala') {   // un reloj de arena
    G.beginPath(); G.moveTo(x - s * 0.24, y - s * 0.36); G.lineTo(x + s * 0.24, y - s * 0.36); G.lineTo(x + s * 0.03, y); G.lineTo(x + s * 0.24, y + s * 0.36); G.lineTo(x - s * 0.24, y + s * 0.36); G.lineTo(x - s * 0.03, y); G.closePath();
    G.fillStyle = '#eaf8ff'; G.fill(); G.strokeStyle = o; G.lineWidth = lw; G.stroke();
    G.fillStyle = c; G.beginPath(); G.moveTo(x - s * 0.15, y + s * 0.32); G.lineTo(x + s * 0.15, y + s * 0.32); G.lineTo(x, y + s * 0.12); G.closePath(); G.fill();
    G.fillStyle = o; G.fillRect(x - s * 0.3, y - s * 0.42, s * 0.6, s * 0.07); G.fillRect(x - s * 0.3, y + s * 0.35, s * 0.6, s * 0.07);
  } else if (k === 'dieta') {   // tres trozos de cola y unas tijeras de raya
    for (let i = 0; i < 3; i++) caja(x - s * 0.36 + i * s * 0.25, y - s * 0.08, s * 0.2, s * 0.2, s * 0.04, i < 2 ? '#3ddc84' : c, o, lw * 0.8);
    G.strokeStyle = '#ff6b6b'; G.lineWidth = lw * 1.3; G.setLineDash([s * 0.07, s * 0.05]); G.beginPath(); G.moveTo(x + s * 0.1, y - s * 0.3); G.lineTo(x + s * 0.1, y + s * 0.3); G.stroke(); G.setLineDash([]);
  } else if (k === 'escudo') {
    G.beginPath(); G.moveTo(x, y - s * 0.38); G.lineTo(x + s * 0.3, y - s * 0.26); G.quadraticCurveTo(x + s * 0.3, y + s * 0.2, x, y + s * 0.4); G.quadraticCurveTo(x - s * 0.3, y + s * 0.2, x - s * 0.3, y - s * 0.26); G.closePath();
    G.fillStyle = c; G.fill(); G.strokeStyle = o; G.lineWidth = lw; G.stroke();
    G.fillStyle = '#c9ffd9'; G.fillRect(x - s * 0.04, y - s * 0.22, s * 0.08, s * 0.4);
  }
}

// parte un texto en líneas que quepan en ancho w (con la letra ya puesta)
function lineas(txt, w) {
  const out = []; let l = '';
  for (const p of txt.split(' ')) { const t = l ? l + ' ' + p : p; if (G.measureText(t).width > w && l) { out.push(l); l = p; } else l = t; }
  if (l) out.push(l); return out;
}

function pintaCartas(W, H) {
  const J = JUEGO, k = Math.min(1, J.tCartas / 0.25);
  G.fillStyle = `rgba(6,17,10,${0.72 * k})`; G.fillRect(0, 0, W, H);
  const cw = 60, ch = 104, gap = 5, x0 = (W - (3 * cw + 2 * gap)) / 2, y0 = H / 2 - ch / 2 + 10;
  letra(J.comidas ? tr('¡MANZANA {n}!', { n: J.comidas }) : tr('¡CARTA DE SALIDA!'), W / 2, y0 - 34, 11, '#ff6b6b', 'center', '#06110a', 3);
  letra(tr('Elige una carta'), W / 2, y0 - 18, 10, '#fff', 'center', '#06110a', 3);
  RECT_CARTAS.length = 0;
  J.oferta.forEach((key, i) => {
    const C = CARTAS[key], x = x0 + i * (cw + gap), y = y0 + (1 - k) * 40 + Math.sin(J.t * 3 + i) * 1.2, nv = nivel(key) + 1;
    caja(x, y + 3, cw, ch, 7, '#06110a', null);
    caja(x, y, cw, ch, 7, '#10251a', C.col, 2.5);
    caja(x + 4, y + 4, cw - 8, 34, 5, '#1b3a28', null);
    iconoCarta(key, x + cw / 2, y + 21, 28);
    letra(tr(C.nombre), x + cw / 2, y + 47, C.nombre.length > 14 ? 5.2 : C.nombre.length > 8 ? 6.5 : 7.5, C.col, 'center', '#06110a', 2);
    if (C.fusion) letra(tr(CARTAS[C.fusion[0]].nombre) + ' + ' + tr(CARTAS[C.fusion[1]].nombre), x + cw / 2, y + 57, 4.8, '#ffd54a', 'center', null, 0, 700);
    else if (C.cargas) letra(tr('Usos: {n}', { n: nivel(key) + C.cargas }), x + cw / 2, y + 57, 5.5, '#cfe', 'center', null, 0, 700);
    else if (C.max > 1) letra(tr('Nivel {n}', { n: nv }), x + cw / 2, y + 57, 5.5, '#cfe', 'center', null, 0, 700);
    if (C.fusion) { caja(x + cw / 2 - 17, y - 6, 34, 10, 4, '#ffd54a', '#06110a', 1); letra(tr('FUSIÓN'), x + cw / 2, y - 0.5, 6, '#06110a', 'center', null, 0); }
    G.font = `700 6px "Baloo 2", system-ui, sans-serif`;
    lineas(C.texto(nv), cw - 8).slice(0, 3).forEach((l, j) => letra(l, x + cw / 2, y + 67 + j * 7, 6, '#fff', 'center', null, 0, 700));
    caja(x + 8, y + ch - 14, cw - 16, 10, 4, C.col, '#06110a', 1);
    letra(tr('ELEGIR'), x + cw / 2, y + ch - 8.5, 6, '#06110a', 'center', null, 0);
    RECT_CARTAS.push({ x, y, w: cw, h: ch });
  });
  if (J.tCartas > 0.4) letra(tr('Toca una (o pulsa 1, 2, 3)'), W / 2, y0 + ch + 16, 7, '#9cff6b', 'center', '#06110a', 2);
}

// un toque mientras se elige
function toqueCartas(x, y) {
  if (JUEGO.tCartas < 0.4) return;   // que no se elija sin querer con el dedo que venía de la palanca
  RECT_CARTAS.forEach((r, i) => { if (dentro(r, x, y)) eligeCarta(i); });
}

// la fila de cartas conseguidas, abajo a la izquierda
// la fila de cartas conseguidas, en el marcador (entre la barra de Frenesí y los puntos); en dos filas si no caben
function pintaMisCartas(retro) {
  const tengo = Object.keys(CARTAS).filter(k => nivel(k) > 0 && !(k === 'portal' && nivel('gusano')));
  if (!tengo.length) return;
  const x0 = TAB.x0 + 86, ancho = 60, porFila = tengo.length > 5 ? Math.ceil(tengo.length / 2) : tengo.length;
  const paso = Math.min(13.5, ancho / porFila), s = tengo.length > 5 ? 9 : 12;
  tengo.forEach((k, i) => {
    const fila = Math.floor(i / porFila), x = x0 + (i % porFila) * paso + paso / 2, y = tengo.length > 5 ? 10 + fila * 12 : 16, n = nivel(k);
    if (retro) { letraMono(CARTAS[k].nombre[0] + (CARTAS[k].cargas || n > 1 ? n : ''), x, y, 6, RETRO.tinta); return; }
    iconoCarta(k, x, y, s);
    if (CARTAS[k].cargas || n > 1) letra(String(n), x + s * 0.4, y + s * 0.35, 5.5, '#fff', 'center', '#06110a', 2);
  });
}

;
// Fans of Snakes · Opciones: la ventana con la música, los efectos, los colores para daltónicos (manzanas azules) y el control
// del dedo (Toques, Cruz, Palanca o Deslizar).
// Se abre con el botón de pausa del marcador (js/hud.js) o con el botón OPCIONES de la portada. Lo elegido se guarda en SAVE.
'use strict';

const CONTROLES = [
  { id: 'toques', nombre: 'TOQUES', texto: 'Toca arriba, abajo, a la izquierda o a la derecha de la pantalla' },
  { id: 'cruz', nombre: 'CRUZ', texto: 'Cuatro cuadrados: yendo en horizontal toca arriba o abajo; en vertical, izquierda o derecha' },
  { id: 'palanca', nombre: 'PALANCA', texto: 'Sale una palanca donde pones el dedo; arrastra hacia donde quieras ir' },
  { id: 'deslizar', nombre: 'DESLIZAR', texto: 'Desliza el dedo hacia donde quieras girar' },
];
const OPC = { abierto: false, antes: 'menu', t: 0, botones: [], confirma: false };   // confirma: el aviso de salir al menú

function abreOpciones() {
  OPC.abierto = true; OPC.antes = JUEGO.modo; OPC.t = 0; OPC.confirma = false;
  if (JUEGO.modo === 'juego') { JUEGO.modo = 'pausa'; sueltaPalanca(); JUEGO.pend = []; }
}
function cierraOpciones() {
  OPC.abierto = false;
  if (JUEGO.modo === 'pausa') { JUEGO.modo = 'juego'; JUEGO.acum = -0.5; }   // un respiro antes de seguir
  guarda(); SONIDO.boton();
}


function pintaOpciones(W, H) {
  if (!OPC.abierto) return;
  if (OPC.confirma) { pintaConfirmaSalir(W, H); return; }
  const enJuego = JUEGO.modo === 'pausa';
  const k = Math.min(1, OPC.t / 0.2), x = 10, w = W - 20, h = enJuego ? 338 : 312, y = (H - h) / 2 + (1 - k) * 20;
  G.fillStyle = `rgba(6,17,10,${0.75 * k})`; G.fillRect(0, 0, W, H);
  caja(x, y + 3, w, h, 10, '#06110a', null);
  caja(x, y, w, h, 10, '#0f2a1b', '#3ddc84', 2);
  letra(tr('OPCIONES'), W / 2, y + 16, 14, '#3ddc84', 'center', '#06110a', 3);
  OPC.botones = [];
  // música y efectos: interruptores
  const fila = (txt, on, yy, id) => {
    letra(tr(txt), x + 14, yy, 10, '#fff', 'left', '#06110a', 2.5);
    const bx = x + w - 52, r = { x: bx, y: yy - 9, w: 40, h: 18 };
    caja(r.x, r.y, r.w, r.h, 9, on ? '#3ddc84' : '#2a3a30', '#06110a', 1.5);
    circulo(on ? bx + 31 : bx + 9, yy, 7, '#fff', '#06110a', 1.2);
    letra(on ? tr('SÍ') : tr('NO'), on ? bx + 13 : bx + 27, yy + 0.5, 6.5, on ? '#06110a' : '#9fb3a6', 'center', null, 0);
    OPC.botones.push({ ...r, id });
  };
  fila('Música', SAVE.musica === 1, y + 40, 'musica');
  fila('Efectos', SAVE.efectos === 1, y + 62, 'efectos');
  fila('Colores para daltónicos', SAVE.daltonico === 1, y + 84, 'daltonico');
  // los controles
  letra(tr('Controles'), x + 14, y + 108, 10, '#fff', 'left', '#06110a', 2.5);
  CONTROLES.forEach((c, i) => {
    const yy = y + 119 + i * 37, on = SAVE.control === c.id, r = { x: x + 10, y: yy, w: w - 20, h: 34 };
    caja(r.x, r.y, r.w, r.h, 7, on ? '#1f5a36' : '#10251a', on ? '#9cff6b' : '#2a4a36', on ? 2 : 1.2);
    circulo(r.x + 11, yy + 11, 5, on ? '#9cff6b' : null, '#9cff6b', 1.5);
    letra(tr(c.nombre), r.x + 21, yy + 11, 9, on ? '#9cff6b' : '#cfe', 'left', '#06110a', 2);
    G.font = `700 6.5px "Baloo 2", system-ui, sans-serif`;
    lineas(tr(c.texto), r.w - 20).slice(0, 2).forEach((l, j) => letra(l, r.x + 10, yy + 22 + j * 7, 6.5, '#cfe', 'left', null, 0, 700));
    OPC.botones.push({ ...r, id: 'control-' + c.id });
  });
  // en la pausa de una partida: seguir o salir al menú (con aviso); fuera de la partida, cerrar
  if (enJuego) {
    const rb = { x: x + 12, y: y + h - 58, w: w - 24, h: 22 };
    boton(tr('SEGUIR JUGANDO'), rb.x, rb.y, rb.w, rb.h);
    OPC.botones.push({ ...rb, id: 'cerrar' });
    const rs = { x: x + 30, y: y + h - 30, w: w - 60, h: 18 };
    boton(tr('SALIR AL MENÚ'), rs.x, rs.y, rs.w, rs.h, '#ff6b6b');
    OPC.botones.push({ ...rs, id: 'salir' });
  } else {
    const rb = { x: W / 2 - 45, y: y + h - 32, w: 90, h: 22 };
    boton(tr('VOLVER'), rb.x, rb.y, rb.w, rb.h);
    OPC.botones.push({ ...rb, id: 'cerrar' });
  }
}

// el aviso de siempre antes de salir de una partida a medias
function pintaConfirmaSalir(W, H) {
  const w = W - 40, h = 124, x = 20, y = H / 2 - h / 2;
  G.fillStyle = 'rgba(6,17,10,0.85)'; G.fillRect(0, 0, W, H);
  caja(x, y + 3, w, h, 10, '#06110a', null);
  caja(x, y, w, h, 10, '#2a0f14', '#ff6b6b', 2);
  letra(tr('¿SALIR AL MENÚ?'), W / 2, y + 18, 12, '#ff6b6b', 'center', '#06110a', 3);
  G.font = '700 8px "Baloo 2", system-ui, sans-serif';
  lineas(tr('¿Seguro? Perderás todo el progreso de esta partida.'), w - 24).slice(0, 2).forEach((l, i) => letra(l, W / 2, y + 40 + i * 11, 8, '#fff', 'center', null, 0, 700));
  OPC.botones = [];
  const r1 = { x: x + 10, y: y + h - 32, w: (w - 30) / 2, h: 22 }, r2 = { x: x + 20 + (w - 30) / 2, y: y + h - 32, w: (w - 30) / 2, h: 22 };
  boton(tr('SALIR'), r1.x, r1.y, r1.w, r1.h, '#ff6b6b'); OPC.botones.push({ ...r1, id: 'salir-si' });
  boton(tr('SEGUIR'), r2.x, r2.y, r2.w, r2.h); OPC.botones.push({ ...r2, id: 'salir-no' });
}
function salirAlMenu() {
  OPC.abierto = false; OPC.confirma = false;
  terminaTutorial(); guarda();
  alMenu(PARTIDA.tipo === 'mundo' ? 'mapa' : 'menu');
}

function toqueOpciones(x, y) {
  if (OPC.t < 0.2) return;
  const b = OPC.botones.find(r => dentro(r, x, y)); if (!b) return;
  if (b.id === 'cerrar' || b.id === 'salir-no') { if (OPC.confirma) { OPC.confirma = false; SONIDO.boton(); } else cierraOpciones(); return; }
  if (b.id === 'salir') { OPC.confirma = true; SONIDO.boton(); return; }
  if (b.id === 'salir-si') { SONIDO.boton(); salirAlMenu(); return; }
  if (b.id === 'musica') { SAVE.musica = SAVE.musica ? 0 : 1; applyVolume(); }
  else if (b.id === 'efectos') SAVE.efectos = SAVE.efectos ? 0 : 1;
  else if (b.id === 'daltonico') SAVE.daltonico = SAVE.daltonico ? 0 : 1;
  else SAVE.control = b.id.slice(8);
  guarda(); SONIDO.boton();
}

;
// Fans of Snakes · Portada: el título, los modos (Infinito, Mundos, Reto diario, VS), la Tienda y el Ranking, y las tres
// misiones del día con su botón de cobrar. En el marcador de arriba, fuera de la partida, salen tus monedas y tu récord.
'use strict';

function pintaPortada(W, H) {
  const t = JUEGO.t, y0 = TAB.y0;
  G.fillStyle = 'rgba(6,17,10,0.6)'; G.fillRect(0, 0, W, H);
  // el título y una serpiente de adorno
  letra('FANS OF', W / 2, y0 + 16, 11, '#9cff6b', 'center', '#06110a', 3);
  letra('SNAKES', W / 2, y0 + 38, 28, '#3ddc84', 'center', '#06110a', 5);
  for (let i = 0; i < 12; i++) {
    const x = 34 + i * 11.5, y = y0 + 62 + Math.sin(t * 3 + i * 0.6) * 4, lat = 9 - i * 0.3;
    caja(x - lat / 2, y - lat / 2, lat, lat, 3, colorPiel(i, 12, t, i === 0), '#06110a', 1);
  }
  // los modos
  const x0 = 16, w = W - 32, mitad = (w - 6) / 2;
  botonUI(tr('JUGAR · INFINITO'), x0, y0 + 76, w, 26, () => empieza('infinito'), '#3ddc84', '#06110a', 11);
  botonUI(tr('MUNDOS'), x0, y0 + 108, mitad, 22, () => alMenu('mapa'), '#9cff6b');
  botonUI(tr('RETO DIARIO'), x0 + mitad + 6, y0 + 108, mitad, 22, () => empieza('reto'), '#7fd7ff');
  botonUI(tr('VS'), x0, y0 + 136, mitad, 22, () => empieza('vs'), '#ff6b6b');
  botonUI(tr('TIENDA'), x0 + mitad + 6, y0 + 136, mitad, 22, () => alMenu('tienda'), '#ffd54a');
  botonUI(tr('RANKING MUNDIAL'), x0, y0 + 164, mitad, 20, () => abreRanking(), '#d36bff', '#06110a', 8);
  botonUI(tr('OPCIONES'), x0 + mitad + 6, y0 + 164, mitad, 20, abreOpciones, '#9fb3a6', '#06110a', 8);
  // las estrellas de los mundos y el reto de hoy, pequeñito encima de sus botones
  const est = totalEstrellas(); if (est) { estrella(x0 + mitad - 22, y0 + 110, 3.5); letra(String(est), x0 + mitad - 4, y0 + 110.5, 6.5, '#ffd54a', 'right', '#06110a', 2); }
  if (SAVE.reto && SAVE.reto.dia === hoy() && SAVE.reto.mejor) letra(String(SAVE.reto.mejor), x0 + w - 4, y0 + 110, 6.5, '#fff', 'right', '#06110a', 2);
  pintaMisiones(x0, y0 + 194, w);
  UI.enter = () => empieza('infinito');
}

// el marcador fuera de la partida: tus monedas y tu récord
function pintaMarcadorMenu(W) {
  const y = 6, h = 24;
  caja(TAB.x0 - 3, y, TAB.w + 6, h, 5, '#0f2a1b', '#2a4a36', 1.5);
  letra(tr('Récord: {n}', { n: SAVE.record.toLocaleString('es-ES') }), TAB.x0 + 6, y + 12.5, 8, '#9cff6b', 'left', '#06110a', 2);
  circulo(TAB.x0 + TAB.w - 8, y + 12, 4, '#ffd54a', '#8a5a00', 1);
  letra(SAVE.monedas.toLocaleString('es-ES'), TAB.x0 + TAB.w - 15, y + 12.5, 10, '#ffd54a', 'right', '#06110a', 2.5);
}

;
// Fans of Snakes · Mapa de los Mundos: cada mundo con sus 5 fases en un caminito; cada fase, un círculo con su número (la del
// jefe, más grande), sus estrellas y un candado si aún no está abierta. Al tocar una abierta sale su ficha (objetivo, estrellas
// y premio) con el botón de jugar.
'use strict';

const MAPA = { elegida: null };   // [mundo, fase] de la ficha abierta

function pintaMapa(W, H) {
  const y0 = TAB.y0, t = JUEGO.t;
  G.fillStyle = 'rgba(6,17,10,0.86)'; G.fillRect(0, 0, W, H);
  letra(tr('MUNDOS'), W / 2, y0 + 10, 15, '#9cff6b', 'center', '#06110a', 3);
  const alto = Math.min(98, (H - y0 - 64) / MUNDOS.length);
  MUNDOS.forEach((M, m) => {
    const yb = y0 + 24 + m * alto, abierto = faseAbierta(m, 0);
    caja(8, yb, W - 16, alto - 6, 8, abierto ? M.tema.fondo : '#0c1210', abierto ? M.color : '#2a3a30', 1.5);
    letra(tr(M.nombre), 16, yb + 10, 8, abierto ? M.color : '#5a6a60', 'left', '#06110a', 2);
    const est = M.fases.reduce((a, _, f) => a + estrellasDe(m, f), 0);
    estrella(W - 40, yb + 10, 3.5); letra(est + '/' + M.fases.length * 3, W - 16, yb + 10.5, 7, '#ffd54a', 'right', null, 0);
    // el caminito y las fases
    const xs = f => 26 + f * ((W - 52) / (M.fases.length - 1)), ys = f => yb + alto / 2 + 4 + (f % 2 ? 8 : -6);
    G.strokeStyle = abierto ? M.color : '#2a3a30'; G.globalAlpha = 0.4; G.lineWidth = 2; G.setLineDash([2, 3]);
    G.beginPath(); M.fases.forEach((_, f) => G.lineTo(xs(f), ys(f))); G.stroke(); G.setLineDash([]); G.globalAlpha = 1;
    M.fases.forEach((F, f) => {
      const x = xs(f), y = ys(f), r = F.jefe ? 12 : 9.5, ok = faseAbierta(m, f), e = estrellasDe(m, f);
      const late = ok && !e ? 1 + Math.sin(t * 5) * 0.06 : 1;   // la siguiente por jugar, latiendo
      circulo(x, y + 2, r * late, '#06110a', null);
      circulo(x, y, r * late, ok ? (e ? M.color : '#ffd54a') : '#26332c', '#06110a', 1.6);
      if (ok) letra(F.jefe ? tr('JEFE') : String(f + 1), x, y + 0.5, F.jefe ? 6.5 : 9, '#06110a', 'center', null, 0);
      else candado(x, y);
      for (let s = 0; s < 3; s++) if (ok) estrella(x - 7 + s * 7, y + r + 5, 2.6, s < e);
      if (ok) zonaUI(x - r - 3, y - r - 3, 2 * r + 6, 2 * r + 12, () => { MAPA.elegida = [m, f]; });
    });
  });
  const atras = () => { if (MAPA.elegida) MAPA.elegida = null; else alMenu('menu'); };
  if (!MAPA.elegida) botonUI(tr('VOLVER'), W / 2 - 40, H - 32, 80, 20, atras, '#9cff6b');
  UI.atras = atras;
  UI.enter = () => { const sig = siguienteFase(); if (sig) MAPA.elegida = sig; };
  if (MAPA.elegida) pintaFicha(W, H);
}

function candado(x, y) {
  caja(x - 4, y - 1, 8, 6, 1.5, '#5a6a60', '#06110a', 1);
  G.strokeStyle = '#5a6a60'; G.lineWidth = 1.6; G.beginPath(); G.arc(x, y - 1.5, 2.6, Math.PI, 0); G.stroke();
}

// la primera fase abierta sin estrellas (la que toca jugar)
function siguienteFase() {
  for (let m = 0; m < MUNDOS.length; m++) for (let f = 0; f < MUNDOS[m].fases.length; f++) if (faseAbierta(m, f) && !estrellasDe(m, f)) return [m, f];
  return null;
}

// la ficha de una fase: su objetivo, las estrellas por tiempo y el premio
function pintaFicha(W, H) {
  const [m, f] = MAPA.elegida, M = MUNDOS[m], F = M.fases[f], e = estrellasDe(m, f);
  G.fillStyle = 'rgba(6,17,10,0.7)'; G.fillRect(0, 0, W, H);
  zonaUI(0, 0, W, H, () => { MAPA.elegida = null; });   // tocar fuera la cierra
  const w = W - 30, h = 170, x = 15, y = H / 2 - h / 2;
  caja(x, y + 3, w, h, 10, '#06110a', null);
  caja(x, y, w, h, 10, M.tema.fondo, M.color, 2);
  zonaUI(x, y, w, h, () => {});   // tocar dentro no la cierra
  letra(tr(M.nombre), W / 2, y + 14, 7.5, M.color, 'center', '#06110a', 2);
  letra(F.jefe ? tr('FASE {n} · JEFE', { n: f + 1 }) : tr('FASE {n}', { n: f + 1 }), W / 2, y + 30, 13, '#fff', 'center', '#06110a', 3);
  letra(tr('Objetivo'), W / 2, y + 50, 7, '#9fb3a6', 'center', null, 0, 700);
  letra(textoObjetivo(F), W / 2, y + 62, 9, '#ffd54a', 'center', '#06110a', 2.5);
  [[1, tr('Supérala')], [2, tr('En menos de {n} s', { n: F.t2 })], [3, tr('En menos de {n} s', { n: F.t3 })]].forEach(([n, txt], i) => {
    const yy = y + 80 + i * 12;
    for (let s = 0; s < 3; s++) estrella(x + 22 + s * 7, yy, 2.8, s < n);
    letra(txt, x + 50, yy + 0.5, 7, e >= n ? '#ffd54a' : '#cfe', 'left', null, 0, 700);
  });
  letra(e ? tr('Premio ya cobrado') : tr('Premio: {n} monedas', { n: F.premio }), W / 2, y + 124, 7, e ? '#5a7a66' : '#ffd54a', 'center', null, 0, 700);
  const jugar = () => { MAPA.elegida = null; empieza('mundo', m, f); };
  botonUI(e ? tr('REPETIR') : tr('JUGAR'), W / 2 - 50, y + 136, 100, 22, jugar, M.color, '#06110a', 10);
  UI.enter = jugar;
}

;
// Fans of Snakes · El VS en pantalla: el tablero pequeño del rival (oculto hasta que tocas RIVAL en la franja de arriba), su
// nombre y su barra de Frenesí, y los ataques volando entre tu serpiente y el rival (o su botón, si está oculto).
'use strict';

// dónde está el tablero del rival: oculto, es el botón RIVAL de la franja (de ahí salen y ahí llegan los ataques); a la vista,
// flota en una esquina del tablero (la de arriba a la derecha) y, si tu serpiente se acerca, se aparta a la esquina más lejana;
// cuando ya no molesta, vuelve a su sitio
const CASILLA_RIVAL = 3.6, ESQUINA_RIVAL = 1;   // 0 arriba-izquierda, 1 arriba-derecha, 2 abajo-izquierda, 3 abajo-derecha
function tamPanel() { return { w: RC * CASILLA_RIVAL + 6, h: RR * CASILLA_RIVAL + 16 }; }
function esquinaPanel(e) {
  const { w, h } = tamPanel(), m = 4;
  return { x: e % 2 ? TAB.x0 + TAB.w - w - m : TAB.x0 + m, y: e < 2 ? TAB.y0 + m : TAB.y0 + TAB.h - h - m, w, h };
}
function panelVS() {
  if (!VS.ver) { const r = rectRival(); return { x: r.x, y: r.y, w: r.w, h: r.h, oculto: true }; }
  if (!VS.pos) VS.pos = esquinaPanel(ESQUINA_RIVAL);
  return { ...VS.pos, ...tamPanel() };
}
const cercaDe = (r, x, y, m) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;
function muevePanel(dt) {
  if (VS.esquina === undefined) VS.esquina = ESQUINA_RIVAL;
  const h = JUEGO.serp[0], hx = cx(h[0]), hy = cy(h[1]), c = TAB.c;
  if (cercaDe(esquinaPanel(VS.esquina), hx, hy, c * 1.5)) {   // se acerca: a la esquina más lejana de la cabeza
    let mejor = VS.esquina, dmax = -1;
    for (let e = 0; e < 4; e++) { const r = esquinaPanel(e), d = Math.hypot(r.x + r.w / 2 - hx, r.y + r.h / 2 - hy); if (d > dmax) { dmax = d; mejor = e; } }
    VS.esquina = mejor; VS.aparte = 0;
  } else if (VS.esquina !== ESQUINA_RIVAL) {   // vuelve a su sitio cuando ya no molesta
    VS.aparte = (VS.aparte || 0) + dt;
    if (VS.aparte > 2 && !cercaDe(esquinaPanel(ESQUINA_RIVAL), hx, hy, c * 3)) VS.esquina = ESQUINA_RIVAL;
  }
  const t = esquinaPanel(VS.esquina), k = Math.min(1, dt * 8);
  if (!VS.pos) VS.pos = { x: t.x, y: t.y };
  VS.pos.x += (t.x - VS.pos.x) * k; VS.pos.y += (t.y - VS.pos.y) * k;
}

function pintaVS(dt) {
  const R = VS.rival; if (!R || PARTIDA.tipo !== 'vs') return;
  if (VS.ver) muevePanel(dt);
  if (VS.ver) pintaPanelRival(R);
  pintaProyectiles();
}

function pintaPanelRival(R) {
  const P = panelVS(), c = CASILLA_RIVAL, gx = P.x + 3, gy = P.y + 13, t = JUEGO.t;
  G.save(); G.globalAlpha = 0.9;
  const sacude = R.choque > 0 ? (Math.random() - 0.5) * 3 : 0;
  G.translate(sacude, 0);
  caja(P.x, P.y, P.w, P.h, 5, '#1a0f2a', R.vivo === true ? '#ff3d71' : '#5a4a6a', 1.5);
  letra(String(R.nombre).slice(0, 14), P.x + 3, P.y + 5, 5, '#ffb3c6', 'left', null, 0, 700);
  // su barra de Frenesí: cuando se llena, te ataca
  caja(P.x + 3, P.y + 8, P.w - 6, 3, 1.5, '#06110a', null); G.fillStyle = R.frenesi > 0.8 && Math.sin(t * 12) > 0 ? '#ffd54a' : '#ff3d71'; G.fillRect(P.x + 3.5, P.y + 8.5, (P.w - 7) * R.frenesi, 2);
  G.fillStyle = '#0b0614'; G.fillRect(gx, gy, RC * c, RR * c);
  for (const k of R.muros) { const [mc, mr] = k.split(',').map(Number); G.fillStyle = '#8a7aa0'; G.fillRect(gx + mc * c + 0.3, gy + mr * c + 0.3, c - 0.6, c - 0.6); }
  if (R.manzana) circulo(gx + (R.manzana[0] + 0.5) * c, gy + (R.manzana[1] + 0.5) * c, c * 0.38, '#ff4d4d', null);
  R.serp.forEach((s, i) => { G.fillStyle = i === 0 ? '#ffb3c6' : R.vivo === true ? '#ff3d71' : '#6a5a7a'; G.fillRect(gx + s[0] * c + 0.4, gy + s[1] * c + 0.4, c - 0.8, c - 0.8); });
  if (R.vivo !== true) letra(tr('¡FUERA!'), P.x + P.w / 2, P.y + P.h / 2, 8, '#ffd54a', 'center', '#06110a', 2);
  G.restore();
}

// los ataques en el aire
function pintaProyectiles() {
  for (const p of VS.proy) {
    const k = p.t / p.dur, e = k * k * (3 - 2 * k), x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e - Math.sin(k * Math.PI) * 30;
    for (let i = 1; i <= 4; i++) { G.globalAlpha = 0.15 * (5 - i); circulo(x - (p.tx - p.x) * 0.04 * i, y + 3 * i, 4 - i * 0.6, p.col, null); }
    G.globalAlpha = 1; circulo(x, y, 4.5, p.col, '#06110a', 1.2);
    letra(p.txt, x, y - 9, 6.5, p.col, 'center', '#06110a', 2);
  }
}

;
// Fans of Snakes · El marcador de arriba en la partida (todo arriba: abajo solo hay tablero). Dos filas:
//   1. el botón de PAUSA (abre las Opciones), la barra de Frenesí, tus cartas (js/cartas-pantalla.js) y puntos y monedas
//   2. la FRANJA: la locura en marcha con su barra de tiempo, el objetivo de la fase en los Mundos y, en el VS, el botón RIVAL
//      (enseña u oculta su tablero; su barrita de Frenesí parpadea cuando está a punto de atacarte)
'use strict';

const HUD = { y: 4, h: 24, fy: 31, fh: 11 };   // la fila del marcador y la de la franja
const rectPausa = () => ({ x: TAB.x0 - 3, y: 0, w: 24, h: HUD.y + HUD.h + 2 });
const rectRival = () => ({ x: TAB.x0 + TAB.w - 56, y: HUD.fy - 1, w: 58, h: HUD.fh + 3 });

function pintaMarcador(W, retro, fr) {
  const J = JUEGO, y = HUD.y, h = HUD.h, x0 = TAB.x0;
  // el botón de pausa (dos rayas)
  const p = rectPausa(); zonaUI(p.x, p.y, p.w, p.h, abreOpciones);
  if (retro) {   // el marcador del móvil antiguo: números a secas
    G.fillStyle = RETRO.fondo; G.fillRect(x0 - 3, y, TAB.w + 6, h);
    G.fillStyle = RETRO.tinta; G.fillRect(x0 + 4, y + 7, 3, 10); G.fillRect(x0 + 10, y + 7, 3, 10);
    letraMono(String(J.puntos).padStart(4, '0'), x0 + 22, y + 12, 10, RETRO.tinta, 'left');
    pintaBarraFrenesi(W / 2, y + 8, 48, 8, true);
    letraMono('$' + J.monedasPartida, x0 + TAB.w - 2, y + 12, 10, RETRO.tinta, 'right');
    return;
  }
  caja(x0 - 3, y, TAB.w + 6, h, 5, fr ? '#1a0f2a' : '#0f2a1b', fr ? arcoiris(3, J.t, 55) : '#2a4a36', 1.5);
  caja(x0 + 1, y + 4, 15, 16, 4, '#17331f', '#06110a', 1);
  G.fillStyle = '#9cff6b'; G.fillRect(x0 + 5, y + 8, 2.5, 8); G.fillRect(x0 + 9.5, y + 8, 2.5, 8);
  // la barra de Frenesí con su nombre
  letra(fr ? tr('¡FRENESÍ!') + ' x' + J.mult : tr('FRENESÍ'), x0 + 21, y + 7.5, 6.5, fr ? '#ffd54a' : '#9cff6b', 'left', '#06110a', 2);
  pintaBarraFrenesi(x0 + 21, y + 12.5, 60, 7, false);
  // puntos y monedas
  letra(J.puntos.toLocaleString('es-ES'), x0 + TAB.w - 4, y + 9, 11, '#fff', 'right', '#06110a', 2.5);
  circulo(x0 + TAB.w - 26, y + 18.5, 3, '#ffd54a', '#8a5a00', 0.8);
  letra(String(J.monedasPartida), x0 + TAB.w - 4, y + 18.5, 8, '#ffd54a', 'right', '#06110a', 2);
}

// la franja de debajo del marcador
function pintaFranja(W, retro) {
  const x0 = TAB.x0, y = HUD.fy, h = HUD.fh, tinta = retro ? RETRO.tinta : null;
  let x = x0, fin = x0 + TAB.w;
  if (PARTIDA.tipo === 'vs') { pintaBotonRival(retro); fin -= 60; }
  // en los Mundos, el objetivo (si además hay una locura, el objetivo ocupa la mitad)
  const hayLocura = LOCURA.t > 0, ancho = fin - x;
  if (PARTIDA.tipo === 'mundo') {
    const F = MUNDOS[PARTIDA.mundo].fases[PARTIDA.fase], v = Math.min(F.obj[1], OBJETIVOS[F.obj[0]].valor(JUEGO));
    const w = hayLocura ? ancho / 2 - 4 : ancho;
    tramo(x, y, w, h, textoObjetivo(F), v + '/' + F.obj[1], progresoObjetivo(), tinta || '#ffd54a', retro);
    x += w + 8;
  }
  if (hayLocura) {
    const L = LOCURAS[LOCURA.tipo];
    tramo(x, y, fin - x, h, tr(L.aviso), Math.ceil(LOCURA.t) + ' s', LOCURA.t / LOCURA.dur, tinta || L.color, retro);
  }
}

// un tramo de la franja: un texto a la izquierda, otro a la derecha y una barra debajo
function tramo(x, y, w, h, txt, der, k, col, retro) {
  if (retro) { letraMono(txt, x, y + 3, 6, col, 'left'); letraMono(der, x + w, y + 3, 6, col, 'right'); }
  else { letra(txt, x + 1, y + 3.5, 6.5, col, 'left', '#06110a', 2); letra(der, x + w - 1, y + 3.5, 6.5, '#fff', 'right', '#06110a', 2); }
  caja(x, y + 7, w, 4, 2, retro ? RETRO.fondo : '#06110a', retro ? col : null, 0.8);
  G.fillStyle = col; G.fillRect(x + 0.5, y + 7.5, (w - 1) * Math.max(0, Math.min(1, k)), 3);
}

// el botón RIVAL del VS: su nombre corto, su barrita de Frenesí y si está fuera
function pintaBotonRival(retro) {
  const R = VS.rival; if (!R) return;
  const r = rectRival(), aviso = R.vivo === true && R.frenesi > 0.8 && Math.sin(JUEGO.t * 14) > 0;
  zonaUI(r.x - 2, r.y - 2, r.w + 4, r.h + 6, () => { VS.ver = !VS.ver; VS.aparte = 0; });
  if (retro) { G.strokeStyle = RETRO.tinta; G.lineWidth = 1; G.strokeRect(r.x, r.y, r.w, r.h); letraMono(VS.ver ? tr('OCULTAR') : tr('RIVAL'), r.x + r.w / 2, r.y + r.h / 2, 6, RETRO.tinta); return; }
  caja(r.x, r.y, r.w, r.h, 4, VS.ver ? '#3b1466' : aviso ? '#5a1030' : '#1a0f2a', R.vivo === true ? '#ff3d71' : '#5a4a6a', 1.2);
  if (R.vivo !== true) { letra(tr('¡FUERA!'), r.x + r.w / 2, r.y + r.h / 2 + 0.5, 6.5, '#ffd54a', 'center', null, 0); return; }
  letra(VS.ver ? tr('OCULTAR') : tr('RIVAL'), r.x + 4, r.y + 4.5, 5.8, '#ffb3c6', 'left', null, 0, 800);
  // su barra de Frenesí: cuando se llena, te ataca
  const bx = r.x + 30, bw = r.w - 34;
  caja(bx, r.y + 3, bw, 4, 2, '#06110a', null); G.fillStyle = aviso ? '#ffd54a' : '#ff3d71'; G.fillRect(bx + 0.5, r.y + 3.5, (bw - 1) * R.frenesi, 3);
  letra(tr('{n} pts', { n: R.puntos }), r.x + 4, r.y + 10.5, 5, '#cbb6ff', 'left', null, 0, 700);
}

;
// Fans of Snakes · La tarjeta del final, según el modo: en Infinito, puntos y récord; en Mundos, fase superada (con sus estrellas
// y el premio) o no; en el Reto, tu mejor de hoy; en el VS, si ganas o pierdes. Y sus botones: seguir (revivir una vez, con un
// anuncio de prueba o con monedas), otra vez, la siguiente fase, el ranking o el menú.
'use strict';

function pintaFin(W, H) {
  const J = JUEGO, F = J.fin, k = Math.min(1, J.tFin / 0.4);
  if (k <= 0) return;
  G.fillStyle = `rgba(6,17,10,${0.65 * k})`; G.fillRect(0, 0, W, H);
  const w = W - 24, x = 12, h = 196, y = Math.max(TAB.y0 + 4, H / 2 - h / 2 - 10) + (1 - k) * -20;
  G.save(); G.globalAlpha = k;
  caja(x, y + 3, w, h, 10, '#06110a', null);
  caja(x, y, w, h, 10, '#0f2a1b', F.gana ? '#ffd54a' : '#3ddc84', 2);
  const tipo = PARTIDA.tipo;
  // el titular
  const titular = tipo === 'vs' ? (F.gana ? tr('¡HAS GANADO!') : tr('¡TE HAN GANADO!'))
    : tipo === 'mundo' ? (F.gana ? tr('¡FASE SUPERADA!') : tr('¡CASI!'))
    : F.motivo === 'pared' ? tr('¡Contra la pared!') : F.motivo === 'muro' ? tr('¡Contra un muro!') : tr('¡Te has mordido!');
  letra(titular, W / 2, y + 18, 13, F.gana ? '#ffd54a' : '#ff6b6b', 'center', '#06110a', 3);
  if (tipo === 'mundo') {
    const M = MUNDOS[PARTIDA.mundo], Fa = M.fases[PARTIDA.fase];
    letra(tr(M.nombre) + ' · ' + tr('FASE {n}', { n: PARTIDA.fase + 1 }), W / 2, y + 34, 7, M.color, 'center', null, 0, 700);
    if (F.gana) {
      for (let s = 0; s < 3; s++) { const sale = J.tFin > 0.4 + s * 0.25; estrella(W / 2 - 22 + s * 22, y + 56, sale && s < F.estrellas ? 9 : 7, sale && s < F.estrellas); }
      letra(tr('{n} s', { n: Math.round(J.tVivo) }), W / 2, y + 76, 8, '#cfe', 'center', null, 0, 700);
      if (F.premio) letra(tr('Premio: {n} monedas', { n: F.premio }), W / 2, y + 90, 8, '#ffd54a', 'center', '#06110a', 2);
    } else {
      letra(textoObjetivo(Fa), W / 2, y + 54, 8, '#ffd54a', 'center', null, 0, 700);
      caja(x + 20, y + 64, w - 40, 7, 3, '#06110a', null); G.fillStyle = '#3ddc84'; G.fillRect(x + 21, y + 65, (w - 42) * progresoObjetivo(), 5);
      letra(Math.round(progresoObjetivo() * 100) + ' %', W / 2, y + 82, 8, '#cfe', 'center', null, 0, 700);
    }
  } else {
    letra(J.puntos.toLocaleString('es-ES'), W / 2, y + 46, 24, '#fff', 'center', '#06110a', 4);
    const sub = tipo === 'infinito' ? (F.record ? tr('¡Nuevo récord!') : tr('Récord: {n}', { n: SAVE.record.toLocaleString('es-ES') }))
      : tipo === 'reto' ? (F.recordReto ? tr('¡Tu mejor marca de hoy!') : tr('Tu mejor de hoy: {n}', { n: (SAVE.reto && SAVE.reto.mejor || 0).toLocaleString('es-ES') }))
      : F.gana ? tr('+{n} monedas', { n: PREMIO_VS }) : tr('Rival: {n}', { n: VS.rival ? VS.rival.nombre : '' });
    letra(sub, W / 2, y + 68, 9, F.record || F.recordReto || F.gana ? '#ffd54a' : '#9cff6b', 'center', '#06110a', 2.5);
    letra(tr('Largo: {n}', { n: J.serp.length }) + ' · ' + tr('Frenesís: {n}', { n: J.frenesis }) + ' · ' + tr('Monedas: {n}', { n: J.monedasPartida }), W / 2, y + 86, 7, '#cfe', 'center', null, 0, 700);
  }
  G.restore();
  if (J.tFin < 0.6) return;   // los botones salen cuando ya se ha visto el golpe
  // seguir (revivir)
  let yb = y + 104;
  if (puedeRevivir()) {
    letra(tr('¿Sigues? Una vez por partida'), W / 2, yb, 7, '#9cff6b', 'center', null, 0, 700);
    const bw = hayAnuncios() ? (w - 30) / 2 : w - 40;
    if (hayAnuncios()) botonUI(tr('VER ANUNCIO'), x + 10, yb + 8, bw, 20, () => verAnuncio(() => revive(false)), '#7fd7ff', '#06110a', 8);
    const puede = SAVE.monedas >= COSTE_REVIVIR;
    botonUI(tr('{n} MONEDAS', { n: COSTE_REVIVIR }), hayAnuncios() ? x + 20 + bw : x + 20, yb + 8, bw, 20, () => revive(true), puede ? '#ffd54a' : '#4a4a3a', '#06110a', 8);
    yb += 36;
  }
  // el resto
  const mitad = (w - 30) / 2, bx1 = x + 10, bx2 = x + 20 + mitad;
  if (tipo === 'mundo' && F.gana) {
    const sig = siguienteDe(PARTIDA.mundo, PARTIDA.fase);
    if (sig) botonUI(tr('SIGUIENTE'), bx1, yb + 4, mitad, 22, () => empieza('mundo', sig[0], sig[1]), '#ffd54a');
    else botonUI(tr('REPETIR'), bx1, yb + 4, mitad, 22, otraVez, '#3ddc84');
    botonUI(tr('MAPA'), bx2, yb + 4, mitad, 22, () => alMenu('mapa'), '#9cff6b');
    UI.enter = sig ? () => empieza('mundo', sig[0], sig[1]) : otraVez;
  } else {
    const txt = tipo === 'vs' ? tr('REVANCHA') : tipo === 'mundo' ? tr('REINTENTAR') : tr('OTRA VEZ');
    botonUI(txt, bx1, yb + 4, mitad, 22, otraVez, '#3ddc84');
    if (tipo === 'mundo') botonUI(tr('MAPA'), bx2, yb + 4, mitad, 22, () => alMenu('mapa'), '#9cff6b');
    else if (tipo === 'reto') botonUI(tr('RANKING'), bx2, yb + 4, mitad, 22, () => abreRanking('reto'), '#d36bff');
    else botonUI(tr('MENÚ'), bx2, yb + 4, mitad, 22, () => alMenu('menu'), '#9cff6b');
    UI.enter = otraVez;
  }
  if (tipo === 'reto') botonUI(tr('MENÚ PRINCIPAL'), W / 2 - 45, yb + 32, 90, 14, () => alMenu('menu'), '#2a4a36', '#9cff6b', 7);
  UI.atras = () => alMenu(tipo === 'mundo' ? 'mapa' : 'menu');
}

// la fase que va después (la siguiente del mundo, o la primera del mundo siguiente)
function siguienteDe(m, f) {
  if (f + 1 < MUNDOS[m].fases.length) return [m, f + 1];
  if (m + 1 < MUNDOS.length) return [m + 1, 0];
  return null;
}
