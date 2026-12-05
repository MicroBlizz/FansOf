// Fans Of · paquete games/goose/paquetes/juego-1.js (construir, ADR 276): 19 archivos; la tabla de líneas va en games/goose/paquetes/juego-1.js.lineas.json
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
// Fans Of · SALAS con amigos, comunes a todos los juegos: código de 4 letras, enlace para compartir (?sala=CODIGO) y un canal en directo para la partida.
// Es el sistema de salas de Rouflage (games/rouflage/js/comun/red/pvp-red.js) hecho común; el servidor está en servidor/89-salas.sql (salas_crear, salas_unirse, salas_estado, salas_poner, salas_salir).
// La sala vive mientras alguno de sus jugadores siga dentro (señal cada 2 s); quien se va puede volver con el código. El anfitrión es el de menor orden que sigue ahí.
// No se carga sola: cada juego que la usa la pide en su lista (NUCLEO.juego({ despues: ['../../core/js/sistema/salas.js', ...] })). Necesita la cuenta de core (CUENTA) y una cuenta vinculada.
// SALAS.red(juego) da la red del servidor; con ?salas=local (solo para desarrollar), una de PRUEBAS entre pestañas del mismo navegador, sin servidor ni cuenta.
// Una red: crear(max, misDatos) y unirse(codigo, misDatos) → Promise<sala>; seguir(aviso) avisa con la sala cada vez que cambia; misDatos(d) cambia los tuyos;
// poner(d, empezar) (anfitrión) cambia los de la sala o la arranca; salir(); canal(alMensaje, alEstado) → { enviar(d), cerrar() }.
// sala = { sala, codigo, max, estado: 'espera'|'jugando', datos, anfitrion, jugadores: [{ orden, nombre, datos, vivo, yo }] }.
'use strict';
const SALAS = (() => {
  const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // pública: la seguridad la ponen las funciones del servidor
  const LATIDO = 2000;
  const local = () => /[?&]salas=local/.test(location.search) && (typeof NUCLEO === 'undefined' || NUCLEO.desarrollo || NUCLEO.alfa);
  // ¿se puede jugar en línea? (cuenta vinculada, no invitado)
  const puede = () => local() || (typeof CUENTA !== 'undefined' && CUENTA.activa && !CUENTA.invitado);
  const errorTexto = e => {
    const m = String((e && e.message) || e);
    return /cuenta_no_vinculada|sin_sesion/.test(m) ? 'Para jugar con amigos entra con tu cuenta.'
      : /could not find|schema cache|PGRST202|HTTP 404/i.test(m) ? 'Las salas con amigos todavía no están abiertas en el servidor. Pronto.'
      : /refresh|jwt|token/i.test(m) ? 'Tu sesión ha caducado: vuelve a abrir el juego.'
      : /codigo_no_valido/.test(m) ? 'Ese código no existe o la sala ya se cerró.' : /sala_llena/.test(m) ? 'La sala está llena.'
      : /sala_empezada/.test(m) ? 'Esa partida ya empezó.' : /faltan_jugadores/.test(m) ? 'Hacen falta al menos dos personas para empezar.'
      : /no_eres_anfitrion/.test(m) ? 'Solo el anfitrión puede hacer eso.' : /demasiadas_salas/.test(m) ? 'Ya estás en demasiadas salas.' : 'Necesitas conexión para jugar con amigos.';
  };
  // el enlace para compartir y el código que trae la dirección
  const enlace = codigo => { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('sala', codigo); if (local()) u.searchParams.set('salas', 'local'); return u.toString(); };
  const codigoUrl = () => { const m = /[?&]sala=([A-Za-z]{4})\b/.exec(location.search); return m ? m[1].toUpperCase() : null; };
  const quitaCodigoUrl = () => { try { const u = new URL(location.href); u.searchParams.delete('sala'); history.replaceState(null, '', u.toString()); } catch (e) { /* da igual */ } };

  // ---------- el canal en directo (Supabase Realtime, protocolo Phoenix), como el de Rouflage ----------
  function canalServidor(juego, sala, alMensaje, alEstado) {
    const topic = 'realtime:' + juego + '-sala-' + sala;
    let ws = null, ref = 0, vivo = true, unido = false, reintentos = 0, cola = [];
    const manda = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(Object.assign({ ref: String(++ref) }, o))); };
    const abre = () => {
      if (!vivo) return;
      unido = false;
      ws = new WebSocket(SERVIDOR.replace('https', 'wss') + '/realtime/v1/websocket?apikey=' + CLAVE + '&vsn=1.0.0');
      ws.onopen = () => { reintentos = 0; manda({ topic, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } } }); };
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch (err) { return; }
        if (m.topic !== topic) return;
        if (m.event === 'phx_reply' && !unido) { unido = m.payload && m.payload.status === 'ok'; if (unido) { for (const d of cola) manda(d); cola = []; if (alEstado) alEstado('unido'); } }
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'r') alMensaje(m.payload.payload);
      };
      ws.onclose = () => { unido = false; if (!vivo) return; if (alEstado) alEstado('cortado'); if (reintentos++ < 6) setTimeout(abre, 400 * reintentos); else if (alEstado) alEstado('perdido'); };
      ws.onerror = () => { /* onclose se encarga */ };
    };
    abre();
    const latido = setInterval(() => manda({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000);
    return {
      enviar(datos) { const d = { topic, event: 'broadcast', payload: { type: 'broadcast', event: 'r', payload: datos } }; if (unido) manda(d); else if (cola.length < 40) cola.push(d); },
      cerrar() { vivo = false; clearInterval(latido); try { if (ws) { manda({ topic, event: 'phx_leave', payload: {} }); ws.close(); } } catch (e) { /* ya cerrado */ } },
    };
  }

  // ---------- la red del servidor ----------
  function redServidor(juego) {
    let sala = null, mios = null, tic = null, aviso = null;
    const rpc = (n, c) => CUENTA.rpc(n, c);
    const toma = r => { if (r && r.sala) { sala = r; if (aviso) aviso(r); } return r; };
    const sondeo = async () => {
      if (!sala) return;
      try { const r = await rpc('salas_estado', { p_sala: sala.sala, p_datos: mios }); mios = null; if (!sala) return; if (r && r.sala) toma(r); else { sala = null; if (aviso) aviso(null, new Error('codigo_no_valido')); return; } }
      catch (e) { /* un corte: se reintenta en el siguiente latido */ }
      tic = setTimeout(sondeo, LATIDO);
    };
    const entra = r => { toma(r); clearTimeout(tic); tic = setTimeout(sondeo, LATIDO); return r; };
    return {
      crear: (max, d) => rpc('salas_crear', { p_juego: juego, p_max: max, p_datos: d || {} }).then(entra),
      unirse: (codigo, d) => rpc('salas_unirse', { p_juego: juego, p_codigo: String(codigo).toUpperCase(), p_datos: d || {} }).then(entra),
      seguir(f) { aviso = f; if (sala) f(sala); },
      misDatos(d) { mios = d; clearTimeout(tic); tic = setTimeout(sondeo, 50); },
      poner: (d, empezar) => rpc('salas_poner', { p_sala: sala.sala, p_datos: d || {}, p_empezar: !!empezar }).then(toma),
      salir() { const s = sala; sala = null; aviso = null; clearTimeout(tic); if (s) rpc('salas_salir', { p_sala: s.sala }).catch(() => { /* da igual */ }); },
      canal: (alMensaje, alEstado) => canalServidor(juego, sala.sala, alMensaje, alEstado),
      get sala() { return sala; },
    };
  }

  // ---------- pruebas: pestañas del mismo navegador (BroadcastChannel). Cada pestaña anuncia sus datos; la que entró antes y sigue es el anfitrión y anuncia los de la sala ----------
  function redLocal(juego) {
    let id = Math.random().toString(36).slice(2, 8), t0 = Date.now();
    let bc = null, codigo = null, max = 2, mios = {}, datos = {}, estado = 'espera', aviso = null, tic = null, sala = null, host = null;
    const vistos = new Map();   // id → { t0, datos, visto }
    const calcula = () => {
      for (const [k, v] of vistos) if (k !== id && Date.now() - v.visto > 2500) vistos.delete(k);
      vistos.set(id, { t0, datos: mios, visto: Date.now() });
      const lista = [...vistos.entries()].sort((a, b) => a[1].t0 - b[1].t0 || (a[0] < b[0] ? -1 : 1)); host = lista[0][0];
      sala = { sala: 'local-' + codigo, juego, codigo, max, estado, datos, anfitrion: lista[0][0] === id,
        jugadores: lista.map(([k, v]) => ({ orden: v.t0, nombre: 'Pestaña ' + k.slice(0, 3).toUpperCase(), datos: v.datos, vivo: true, yo: k === id })) };
      return sala;
    };
    const anuncia = () => { if (!bc) return; const s = calcula(); bc.postMessage({ t: 'yo', id, t0, datos: mios }); if (s.anfitrion) bc.postMessage({ t: 'sala', id, datos, estado, max }); if (aviso) aviso(s); };
    const abre = (c, d) => {
      codigo = c; mios = d || {}; t0 = Date.now();
      // al recargar la pestaña se vuelve con el mismo sitio (como en el servidor, donde manda la cuenta)
      const k = 'fansof-salas-' + juego + '-' + c; try { const g = JSON.parse(sessionStorage.getItem(k) || 'null'); if (g) { id = g.id; t0 = g.t0; } else sessionStorage.setItem(k, JSON.stringify({ id, t0 })); } catch (e) { /* sin guardar */ }
      bc = new BroadcastChannel('fansof-salas-' + juego + '-' + c);
      bc.onmessage = e => {
        const m = e.data; if (!m) return;
        if (m.t === 'yo') vistos.set(m.id, { t0: m.t0, datos: m.datos, visto: Date.now() });
        else if (m.t === 'sala' && m.id !== id && (calcula(), host === m.id)) { datos = m.datos; estado = m.estado; max = m.max; }
        else if (m.t === 'canal' && canalLocal) canalLocal(m.d);
      };
      clearInterval(tic); tic = setInterval(anuncia, 700); anuncia();
    };
    let canalLocal = null;
    return {
      crear(n, d) { max = n; abre(String.fromCharCode(...[0, 0, 0, 0].map(() => 65 + Math.floor(Math.random() * 26))), d); return Promise.resolve(sala); },
      unirse(c, d) {
        abre(String(c).toUpperCase(), d);
        return new Promise((ok, mal) => setTimeout(() => {
          const s = calcula(), yo = s.jugadores.find(j => j.yo);
          if (s.jugadores.length < 2) { this.salir(); mal(new Error('codigo_no_valido')); } else if (s.jugadores.indexOf(yo) >= max) { this.salir(); mal(new Error('sala_llena')); } else ok(s);
        }, 1600));
      },
      seguir(f) { aviso = f; if (sala) f(sala); },
      misDatos(d) { mios = d; anuncia(); },
      poner(d, empezar) {
        if (!calcula().anfitrion) return Promise.reject(new Error('no_eres_anfitrion'));
        if (empezar && sala.jugadores.length < 2) return Promise.reject(new Error('faltan_jugadores'));
        datos = Object.assign({}, datos, d || {}); if (empezar) estado = 'jugando'; anuncia(); return Promise.resolve(sala);
      },
      salir() { clearInterval(tic); aviso = null; canalLocal = null; try { if (bc) bc.close(); } catch (e) { /* ya cerrado */ } bc = null; sala = null; vistos.clear(); },
      canal(alMensaje, alEstado) { canalLocal = alMensaje; if (alEstado) setTimeout(() => alEstado('unido'), 0); return { enviar: d => { if (bc) bc.postMessage({ t: 'canal', d }); }, cerrar: () => { canalLocal = null; } }; },
      get sala() { return sala; },
    };
  }

  return { red: juego => (local() ? redLocal(juego) : redServidor(juego)), puede, local, errorTexto, enlace, codigoUrl, quitaCodigoUrl };
})();

;
// Fans of Goose · Guardado: el récord, las monedas, las mejoras de la tienda y el sonido, en localStorage (clave SAVE_KEY).
// Desde la 0.10.0 las mejoras de combate son DE CADA PERSONAJE (SAVE.mejorasPers, las marcadas con propia: true en CFG.tienda) y
// las demás valen para todos (SAVE.mejoras). SAVE.v es la versión del guardado: una partida de una versión anterior se descarta
// (31-10-2026, Daniel: «resetea todo, es alfa»), salvo las opciones de sonido y el personaje elegido.
'use strict';

const SAVE_V = 2;   // súbelo para reiniciar a todos los jugadores (se quedan solo las opciones)
const SAVE = {
  v: SAVE_V,
  mejorCasilla: 0,   // la casilla más alta a la que se ha llegado
  mejorBajas: 0,     // más ocas eliminadas en una partida
  victorias: 0,
  partidas: 0,
  monedas: 0,
  mejoras: {},       // { codicia: 2, retiro: 1, ... } las de la tienda que valen para todos
  mejorasPers: {},   // { rojo: { vida: 3, fuerza: 1 }, verde: {...} } las propias de cada personaje
  musica: 1, efectos: 1,
  vibrar: 1,
  personaje: 'rojo',   // el elegido en el selector (js/personajes.js)
  noche: 1, nocheMax: 1,   // la Escalera de Noches (js/noches.js): la elegida y la más alta abierta
  desafios: {}, ganadoCon: [], peligros: 0,   // los desafíos cumplidos y con qué personajes has ganado (js/desafios.js)
  diario: null,   // el Tablero del día: { dia, mejor, casilla, intentos }
  aspecto: null,
  activo: {},        // el nivel puesto de la Maldición y la Horda (js/maldicion.js)
  autoElegir: 1,     // la Elección automática encendida (si se ha comprado)   // capas y farolillos comprados y puestos (js/aspecto.js)
  huevos: 0, sinAnuncios: 0, compras: null,   // los huevos de oro, «Sin anuncios» y lo comprado con euros (js/monetiza.js)
  pase: null,      // el Camino de la Oca de esta temporada (js/pase.js)
  tuto: {},        // las lecciones de la Oca Parca ya vistas (js/tutorial.js)
  menuMus: 'nomuertos',   // la canción a la que vuelve el motor tras un jingle
};

function cargaGuarda() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const vieja = Object.keys(d).length && (d.v || 1) < SAVE_V;   // un guardado de antes del reinicio: solo se quedan las opciones
    for (const k in SAVE) if (k in d && k !== 'menuMus' && k !== 'v' && (!vieja || k === 'musica' || k === 'efectos' || k === 'vibrar' || k === 'personaje')) SAVE[k] = d[k];
  } catch (e) { /* sin guardado: valores de fábrica */ }
}

function guarda() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin sitio: da igual */ }
  if (typeof CUENTA !== 'undefined' && CUENTA.cambio) try { CUENTA.cambio(); } catch (e) { /* sin cuenta */ }
}

// el nivel de una mejora de la tienda: las propias se miran en el personaje de la partida (o el elegido en el selector)
const mejoraPropia = id => CFG.tienda.some(m => m.id === id && m.propia);
const persMejoras = () => (typeof JUEGO !== 'undefined' && JUEGO.pers && JUEGO.pers.id) || SAVE.personaje || 'rojo';
const mejorasDe = pid => SAVE.mejorasPers[pid] || (SAVE.mejorasPers[pid] = {});
const nivelMejora = (id, pid) => (mejoraPropia(id) ? mejorasDe(pid || persMejoras())[id] : SAVE.mejoras[id]) || 0;   // pid: la tienda mira al personaje que enseña
function ponMejora(id, n, pid) { if (mejoraPropia(id)) mejorasDe(pid || persMejoras())[id] = n; else SAVE.mejoras[id] = n; }

;
// Fans of Goose · Sprites: los personajes son PNG pequeños de img/ (pixel art generado en Yoshi y reducido) y el resto se dibuja
// con código. Todo se pre-dibuja UNA vez por tamaño de pantalla en canvas ocultos (normal, girado y en blanco para el destello del
// golpe), y la partida solo hace drawImage: así aguantan cientos de ocas en un móvil flojo. Si un PNG falta, sale un dibujo de recambio.
'use strict';

let G = null;             // el pincel del canvas del juego (lo pone js/principal.js)
const SPR = {};         // nombre -> { n, f, b, w, h } (normal, flip, blanco; w y h en unidades del mundo)
const ARTE = 2;         // píxeles del dibujo por unidad del mundo: el pixel art de Yoshi se hizo a 2 (el canvas puede ir a más, PAN.k, y se amplía a número entero)
const IMG = {};           // los PNG cargados
// los objetos y adornos que tienen su PNG de Yoshi (si falta alguno, sale su dibujo de código, también pixelado)
const PNG_DE = { xp1: 'i-pluma', xp2: 'i-pluma-azul', xp3: 'i-pluma-roja', moneda: 'i-moneda', cuchilla: 'i-cuchilla', tornado: 'i-cuchilla-fuego', huevo: 'i-huevo', huevojefe: 'i-huevo-rojo', cofre: 'i-cofre', pollo: 'i-asada', iman: 'i-iman' };
const ICONO_PNG = { maldicion: 'i-maldicion', horda: 'i-horda', destierro: 'i-destierro', saltar: 'i-saltar', auto: 'i-auto', 'medalla-oro': 'i-medalla-oro', 'medalla-plata': 'i-medalla-plata', 'medalla-bronce': 'i-medalla-bronce', coraza: 'i-coraza', regen: 'i-regen', critico: 'i-critico', sabio: 'i-sabio', botin: 'i-botin', redado: 'i-redado', latigo: 'i-latigo', cuchilla: 'i-cuchilla', huevo: 'i-huevo', dado6: 'i-dado', fuerza: 'i-espada', prisa: 'i-bota', area: 'i-circulo', suerte: 'i-trebol', iman: 'i-iman', vida: 'i-corazon', plumon: 'i-pluma-azul', cadencia: 'i-reloj', moneda: 'i-moneda', pollo: 'i-asada', bolsa: 'i-bolsa', luna: 'i-luna', campana: 'i-campana', tirachinas: 'i-tirachinas', herradura: 'i-herradura', gaita: 'i-gaita', rayo: 'i-rayo', cepo: 'i-cepo', nota: 'i-nota', espinas: 'i-espinas', colmillo: 'i-colmillo', ojo: 'i-ojo', llave: 'i-llave', escudo: 'i-escudo', flechas: 'i-flechas', fenix: 'i-fenix', arsenal: 'i-arsenal', regateo: 'i-regateo', torbellino: 'h-torbellino', raices: 'h-raices', rafaga: 'h-rafaga', doble: 'h-doble', difuntos: 'h-difuntos', bendicion: 'h-bendicion', huevooro: 'i-huevo-oro', anuncio: 'i-anuncio', pase: 'i-pase', pack: 'i-pack' };   // los cuatro últimos: lo de pago (js/monetiza.js, js/pase.js)
const ADORNOS_PNG = ['arbol', 'seta', 'tocon', 'cuervo', 'calabaza', 'junco', 'charca', 'rana', 'lapida', 'cruz', 'vela', 'huesos', 'calavera', 'antorcha', 'cadena', 'barril', 'farol', 'carro', 'pozo', 'armadura', 'estandarte', 'estatua', 'carpa', 'globo', 'caballito', 'diana', 'pino', 'muneco', 'carambano', 'rocanieve', 'vagoneta', 'viga', 'cristal', 'pico'];
const ISLAS_PNG = ['bosque', 'pantano', 'cementerio', 'aldea', 'catacumbas', 'castillo', 'feria', 'helada', 'mina'].map(n => 'isla-' + n);   // la panza de las islas (js/tablero.js)
const FX_PNG = ['ui-panel', 'ui-losa', 'fx-charco', 'fx-charco-malo', 'fx-latigo', 'fx-onda', 'fx-estallido', 'fx-humo', 'fx-plumas', 'ui-panel', 'ui-carta', 's-cuerda'];
const ESCENAS_PNG = ['s-tabla', 's-pozo', 's-posada', 's-posadera', 's-cama', 's-dado', 's-cruce', 's-fuente', 's-mercader', 's-altar', 's-tesoro'];
const TEXTURAS_PNG = ['t-bosque', 't-pantano', 't-cementerio', 't-aldea', 't-catacumbas', 't-castillo', 't-feria', 't-helada', 't-mina'];
const HEROE_PNG = ['c-farol', ...['c-cuerpo', 'c-paso', 'c-golpe'].flatMap(n => [n, n + '-verde', n + '-azul', n + '-amarillo', n + '-negro', n + '-blanco']).flatMap(n => [n, n + '-izq'])];   // el héroe en capas (js/personajes.js)
// los fotogramas de los enemigos (Yoshi): cada ciclo es la lista de sprites que se van turnando
const CICLOS = {
  oca: ['e-oca-1', 'e-oca-2', 'e-oca-3', 'e-oca-2'],
  albatros: ['e-alb-1', 'albatros', 'e-alb-2', 'albatros'],
  gorda: ['e-gorda-1', 'gorda', 'e-gorda-2', 'gorda'],
  jefe: ['jefe', 'e-jefe-1'],
};
const NUEVOS_PNG = ['rana', 'cuervo', 'antorcha', 'armadura', 'zombi', 'mj-rana', 'mj-cuervo', 'mj-alcalde', 'mj-caballero', 'parca', 'parca-hoz', 'parca-guadana', 'payaso', 'nevada', 'minera', 'mj-domador', 'mj-yeti', 'mj-capataz'];
const ENEMIGOS_PNG = ['e-oca-1', 'e-oca-2', 'e-oca-3', 'e-alb-1', 'e-alb-2', 'e-gorda-1', 'e-gorda-2', 'e-jefe-1', 'e-jefe-2'];
// es una función: PARCA_PNG llega después (js/parca.js) y aquí aún no existe
const PNGS = () => [...new Set(['heroe', ...HEROE_PNG, ...ENEMIGOS_PNG, ...NUEVOS_PNG, ...(typeof PARCA_PNG !== 'undefined' ? PARCA_PNG : []), ...(typeof BARRERAS_PNG !== 'undefined' ? BARRERAS_PNG : []), 'oca', 'albatros', 'gorda', 'jefe', 'oca-dorada', 'portada', ...ESCENAS_PNG, ...ISLAS_PNG, ...FX_PNG, ...TEXTURAS_PNG, ...Object.values(PNG_DE), ...Object.values(ICONO_PNG), ...ADORNOS_PNG.map(n => 'a-' + n)])];

function cargaImagenes() {
  return Promise.all(PNGS().map(n => new Promise(ok => {
    const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => ok(); im.src = NUCLEO.ruta('img/' + n + (n === 'portada' ? '.jpg' : '.png'));   // con su huella o su ?v= (NUCLEO.ruta, ADR 276)
  })));
}

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// prepara un sprite: dibuja(ctx, w, h) en unidades del mundo; k = píxeles reales por unidad
function hazSprite(nombre, w, h, dibuja, pixel) {
  const png = PNG_DE[nombre] || (nombre.startsWith('ad-') ? 'a-' + nombre.slice(3) : null);
  if (png && IMG[png]) { dibuja = dePng(png); w = IMG[png].width / ARTE; h = IMG[png].height / ARTE; pixel = true; }
  const k = PAN.k, c = lienzo(w * k, h * k), x = c.getContext('2d');
  x.imageSmoothingEnabled = !pixel; x.scale(k, k); dibuja(x, w, h);
  if (!pixel) { const d = x.getImageData(0, 0, c.width, c.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; x.putImageData(d, 0, 0); }   // los de código, sin suavizado: píxeles llenos o vacíos
  const f = lienzo(c.width, c.height), xf = f.getContext('2d'); xf.translate(c.width, 0); xf.scale(-1, 1); xf.drawImage(c, 0, 0);
  const b = lienzo(c.width, c.height), xb = b.getContext('2d'); xb.drawImage(c, 0, 0); xb.globalCompositeOperation = 'source-in'; xb.fillStyle = '#fff'; xb.fillRect(0, 0, b.width, b.height);
  SPR[nombre] = { n: c, f, b, w, h };
}

// un PNG de pixel art: se amplía sin suavizar (píxeles gordos)
const dePng = n => (x, w, h) => { const im = IMG[n]; const s = Math.min(w / im.width, h / im.height); x.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s); };

// --- dibujos de recambio y los que siempre son de código ---
function trazo(x, c, lw = 1.4) { x.lineWidth = lw; x.strokeStyle = '#120a0a'; x.lineJoin = 'round'; x.fillStyle = c; x.fill(); x.stroke(); }
function ocaCodigo(cuerpo, ojo) {
  return (x, w, h) => {
    const cx = w / 2, cy = h * 0.58;
    x.beginPath(); x.ellipse(cx, cy, w * 0.34, h * 0.26, 0, 0, 7); trazo(x, cuerpo);
    x.beginPath(); x.ellipse(cx + w * 0.16, cy - h * 0.3, w * 0.12, h * 0.16, 0.3, 0, 7); trazo(x, cuerpo);
    x.beginPath(); x.moveTo(cx + w * 0.24, cy - h * 0.33); x.lineTo(cx + w * 0.46, cy - h * 0.27); x.lineTo(cx + w * 0.24, cy - h * 0.22); trazo(x, '#e8892a');
    x.beginPath(); x.arc(cx + w * 0.19, cy - h * 0.33, w * 0.04, 0, 7); x.fillStyle = ojo; x.fill();
  };
}
const RECAMBIO = {
  heroe: (x, w, h) => {
    x.beginPath(); x.moveTo(w * 0.5, h * 0.08); x.lineTo(w * 0.85, h * 0.92); x.lineTo(w * 0.15, h * 0.92); x.closePath(); trazo(x, '#8a1e22');
    x.beginPath(); x.arc(w * 0.5, h * 0.3, w * 0.16, 0, 7); trazo(x, '#2a1418');
    x.beginPath(); x.arc(w * 0.78, h * 0.62, w * 0.11, 0, 7); trazo(x, '#ffd34d');
  },
  oca: ocaCodigo('#d9d3c4', '#ff2d2d'),
  albatros: (x, w, h) => {
    x.beginPath(); x.moveTo(w * 0.02, h * 0.45); x.quadraticCurveTo(w * 0.5, h * 0.05, w * 0.98, h * 0.45); x.quadraticCurveTo(w * 0.5, h * 0.35, w * 0.02, h * 0.45); trazo(x, '#9aa39a');
    x.beginPath(); x.ellipse(w / 2, h * 0.55, w * 0.12, h * 0.28, 0, 0, 7); trazo(x, '#c9cfc4');
    x.beginPath(); x.arc(w / 2, h * 0.3, w * 0.035, 0, 7); x.fillStyle = '#7dff6b'; x.fill();
  },
  gorda: (x, w, h) => { ocaCodigo('#b9b0a0', '#ff2d2d')(x, w, h); x.beginPath(); x.arc(w * 0.66, h * 0.22, w * 0.16, Math.PI, 0); trazo(x, '#6d6a66'); },
  jefe: (x, w, h) => {
    for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(w * (0.25 + i * 0.1), h * 0.7); x.quadraticCurveTo(w * (0.2 + i * 0.12), h * 0.95, w * (0.3 + i * 0.09), h * 0.98); x.lineWidth = 3; x.strokeStyle = '#3f6b2a'; x.stroke(); }
    ocaCodigo('#e5dcc8', '#ff2d2d')(x, w, h);
    x.beginPath(); x.moveTo(w * 0.52, h * 0.15); x.lineTo(w * 0.58, h * 0.02); x.lineTo(w * 0.64, h * 0.12); x.lineTo(w * 0.7, h * 0.0); x.lineTo(w * 0.74, h * 0.15); x.closePath(); trazo(x, '#ffc93d');
  },
  'oca-dorada': ocaCodigo('#ffc93d', '#7a3b00'),
};

function pluma(x, w, h, c1, c2) {
  x.save(); x.translate(w / 2, h / 2); x.rotate(-0.6);
  x.beginPath(); x.moveTo(0, -h * 0.46); x.quadraticCurveTo(w * 0.36, 0, 0, h * 0.46); x.quadraticCurveTo(-w * 0.36, 0, 0, -h * 0.46); x.fillStyle = c1; x.fill();
  x.lineWidth = 1; x.strokeStyle = '#3a1d00'; x.stroke();
  x.beginPath(); x.moveTo(0, -h * 0.42); x.lineTo(0, h * 0.46); x.strokeStyle = c2; x.lineWidth = 0.8; x.stroke(); x.restore();
}
const PUNTOS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function caraDado(x, w, h, n, fondo = '#f1e6c8', punto = '#8a1010') {
  x.beginPath(); x.roundRect(1, 1, w - 2, h - 2, w * 0.2); x.fillStyle = fondo; x.fill(); x.lineWidth = Math.max(1.2, w * 0.07); x.strokeStyle = '#1a0d08'; x.stroke();
  x.fillStyle = punto; for (const [a, b] of PUNTOS[n]) { x.beginPath(); x.arc(w / 2 + a * w * 0.26, h / 2 + b * h * 0.26, w * 0.09, 0, 7); x.fill(); }
}

function preparaSprites() {
  for (const k in SPR) delete SPR[k];
  // con PNG, cada píxel del dibujo es un píxel de la pantalla pequeña (1:1): nada se deforma
  const pj = (n, w, h) => (IMG[n] ? hazSprite(n, IMG[n].width / ARTE, IMG[n].height / ARTE, dePng(n), true) : hazSprite(n, w, h, RECAMBIO[n], false));
  pj('heroe', 20, 20); pj('oca', 20, 20); pj('albatros', 26, 26); pj('gorda', 36, 36); pj('jefe', 72, 72); pj('oca-dorada', 30, 30);
  hazSprite('xp1', 6, 9, (x, w, h) => pluma(x, w, h, '#ffd34d', '#a45f00'));
  hazSprite('xp2', 8, 11, (x, w, h) => pluma(x, w, h, '#6bf2ff', '#086e8a'));
  hazSprite('xp3', 10, 14, (x, w, h) => pluma(x, w, h, '#ff6b4d', '#7a1000'));
  hazSprite('moneda', 8, 8, (x, w, h) => { x.beginPath(); x.arc(w / 2, h / 2, w * 0.42, 0, 7); trazo(x, '#ffcf33', 1); x.beginPath(); x.arc(w / 2, h / 2, w * 0.22, 0, 7); x.strokeStyle = '#a86a00'; x.lineWidth = 0.8; x.stroke(); });
  hazSprite('cuchilla', 10, 14, (x, w, h) => pluma(x, w, h, '#f4f0ff', '#5a6a8a'));
  hazSprite('tornado', 12, 16, (x, w, h) => pluma(x, w, h, '#ffe680', '#ff3b2f'));
  hazSprite('huevo', 8, 10, (x, w, h) => { x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.4, h * 0.44, 0, 0, 7); trazo(x, '#d8e3a0', 1); x.fillStyle = '#6b8a2a'; x.beginPath(); x.arc(w * 0.38, h * 0.4, w * 0.08, 0, 7); x.fill(); });
  hazSprite('bala', 8, 8, (x, w, h) => { x.beginPath(); x.arc(w / 2, h / 2, w * 0.36, 0, 7); trazo(x, '#7dff6b', 1); x.beginPath(); x.arc(w / 2, h / 2, w * 0.14, 0, 7); x.fillStyle = '#eaffdf'; x.fill(); });
  hazSprite('huevojefe', 10, 12, (x, w, h) => { x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.4, h * 0.44, 0, 0, 7); trazo(x, '#ff4d6b', 1.2); });
  hazSprite('cofre', 16, 14, (x, w, h) => {
    x.beginPath(); x.roundRect(1, h * 0.35, w - 2, h * 0.62, 2); trazo(x, '#7a3b16'); x.beginPath(); x.roundRect(1, 1, w - 2, h * 0.4, 3); trazo(x, '#9c4f1e');
    x.fillStyle = '#ffd34d'; x.fillRect(w * 0.42, h * 0.3, w * 0.16, h * 0.3); x.strokeRect(w * 0.42, h * 0.3, w * 0.16, h * 0.3);
  });
  hazSprite('pollo', 12, 10, (x, w, h) => { x.beginPath(); x.ellipse(w * 0.45, h * 0.55, w * 0.34, h * 0.36, 0, 0, 7); trazo(x, '#c9702a'); x.beginPath(); x.moveTo(w * 0.72, h * 0.45); x.lineTo(w * 0.95, h * 0.2); x.lineWidth = 2; x.strokeStyle = '#f1e6c8'; x.stroke(); });
  hazSprite('iman', 10, 8, (x, w, h) => { x.lineWidth = 2.4; x.strokeStyle = '#e0303a'; x.beginPath(); x.arc(w / 2, h * 0.55, w * 0.34, Math.PI, 0); x.stroke(); });
  for (const n of NUEVOS_PNG.concat(typeof PARCA_PNG !== 'undefined' ? PARCA_PNG : [])) if (IMG[n] && !SPR[n]) hazSprite(n, IMG[n].width / ARTE, IMG[n].height / ARTE, dePng(n), true);
  hazSprite('fuego', 8, 8, (x, w, h) => { x.beginPath(); x.arc(w / 2, h / 2, w * 0.36, 0, 7); trazo(x, '#ff7a2a', 1); x.fillStyle = '#ffd34d'; x.fillRect(w * 0.38, h * 0.3, w * 0.24, h * 0.3); });
  hazSprite('nieve', 8, 8, (x, w, h) => { x.beginPath(); x.arc(w / 2, h / 2, w * 0.38, 0, 7); trazo(x, '#eef6ff', 1); x.fillStyle = '#bfd8ef'; x.fillRect(w * 0.5, h * 0.5, w * 0.2, h * 0.2); });
  hazSprite('hoz', 10, 10, (x, w, h) => { x.beginPath(); x.arc(w / 2, h / 2, w * 0.4, 0.6, 4.2); x.lineWidth = 2.2; x.strokeStyle = '#120808'; x.stroke(); x.lineWidth = 1.2; x.strokeStyle = '#efe4c4'; x.stroke(); });
  for (const n of ENEMIGOS_PNG) if (IMG[n]) hazSprite(n, IMG[n].width / ARTE, IMG[n].height / ARTE, dePng(n), true);
  for (const n of HEROE_PNG) if (IMG[n]) hazSprite(n, IMG[n].width / ARTE, IMG[n].height / ARTE, dePng(n), true);
  for (const n of ISLAS_PNG.concat(FX_PNG)) if (IMG[n]) hazSprite(n, IMG[n].width / ARTE, IMG[n].height / ARTE, dePng(n), true);
  for (const n of ESCENAS_PNG) if (IMG[n]) hazSprite(n, IMG[n].width / ARTE, IMG[n].height / ARTE, dePng(n), true);
  for (const id in ICONO_PNG) if (IMG[ICONO_PNG[id]]) hazSprite('ic-' + id, IMG[ICONO_PNG[id]].width / ARTE, IMG[ICONO_PNG[id]].height / ARTE, dePng(ICONO_PNG[id]), true);
  const dadosYoshi = [1, 2, 3, 4, 5, 6].every(n => IMG['dado-' + n] && IMG['dadito-' + n]);   // las caras del dado de Yoshi (solo si están las seis)
  for (let n = 1; n <= 6; n++) if (dadosYoshi) { hazSprite('dado' + n, 12, 12, dePng('dadito-' + n), true); hazSprite('dadogrande' + n, 34, 34, dePng('dado-' + n), true); }
  if (!dadosYoshi) for (let n = 1; n <= 6; n++) hazSprite('dado' + n, 12, 12, (x, w, h) => caraDado(x, w, h, n));
  if (!dadosYoshi) for (let n = 1; n <= 6; n++) hazSprite('dadogrande' + n, 34, 34, (x, w, h) => caraDado(x, w, h, n, n % 2 ? '#3a1416' : '#f6e7b8', n % 2 ? '#ff4d4d' : '#8a1010'));
  preparaLosas();
}

// las losas del camino: tres variantes de tablones viejos, pre-dibujadas
const LOSAS = [];
function preparaLosas() {
  LOSAS.length = 0;
  const w = CFG.anchoCamino, h = CFG.altoCasilla;
  for (let v = 0; v < 3; v++) {
    const k = PAN.k, c = lienzo(w * k, h * k), x = c.getContext('2d'); x.scale(k, k);
    const r = azarSemilla(17 + v * 31);
    x.fillStyle = '#4a2f1d'; x.fillRect(0, 0, w, h);
    const tablas = 6; const tw = w / tablas;
    for (let i = 0; i < tablas; i++) {
      const tono = 50 + Math.floor(r() * 26);
      x.fillStyle = `rgb(${tono + 40},${tono + 12},${tono - 14})`; x.fillRect(i * tw + 0.6, 0, tw - 1.2, h);
      x.fillStyle = 'rgba(0,0,0,.18)'; for (let j = 0; j < 4; j++) x.fillRect(i * tw + 2 + r() * (tw - 6), r() * h, 0.8, 6 + r() * 16);
      x.fillStyle = '#26140a'; x.beginPath(); x.arc(i * tw + tw / 2, 4, 0.9, 0, 7); x.arc(i * tw + tw / 2, h - 4, 0.9, 0, 7); x.fill();
    }
    // grietas
    x.strokeStyle = 'rgba(15,6,2,.55)'; x.lineWidth = 0.8;
    for (let j = 0; j < 3; j++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let s = 0; s < 4; s++) { px += (r() - 0.5) * 18; py += (r() - 0.5) * 18; x.lineTo(px, py); } x.stroke(); }
    // borde oscuro y franja inferior (el canto de la losa)
    x.strokeStyle = '#1a0c05'; x.lineWidth = 2; x.strokeRect(1, 1, w - 2, h - 2);
    LOSAS.push(c);
  }
}

// un azar con semilla (para que el tablero sea siempre igual)
function azarSemilla(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// dibuja un sprite centrado en (x, y) en unidades del mundo
function pinta(nombre, x, y, voltea, blanco, escala = 1, alfa = 1) {
  const s = SPR[nombre]; if (!s) return;
  const w = s.w * escala, h = s.h * escala;
  if (alfa !== 1) G.globalAlpha = alfa;
  G.drawImage(blanco ? s.b : voltea ? s.f : s.n, x - w / 2, y - h / 2, w, h);
  if (alfa !== 1) G.globalAlpha = 1;
}
function pintaGirado(nombre, x, y, ang, escala = 1) {
  const s = SPR[nombre]; if (!s) return;
  G.save(); G.translate(x, y); G.rotate(ang); G.drawImage(s.n, -s.w * escala / 2, -s.h * escala / 2, s.w * escala, s.h * escala); G.restore();
}

;
// Fans of Goose · PIXEL: las formas que se dibujan con código (cajas, botones, barras, círculos, aros, arcos, líneas y degradados) salen
// en píxeles de verdad, sin suavizado: cada forma se pinta con rectángulos alineados a la rejilla de píxeles del canvas (o se guarda
// como un sprite de píxeles) para que nada parezca vectorial. Los dibujos grandes (charcos, latigazos, ondas, marcos) son de Yoshi.
'use strict';

const kPx = () => PAN.k;
const snap = v => Math.round(v * PAN.k) / PAN.k;   // a la rejilla de píxeles del canvas

// una caja con las esquinas redondeadas en escalera (en píxeles)
function cajaPixel(x, y, w, h, r, relleno, borde, grosor) {
  const k = kPx(), X = Math.round(x * k), Y = Math.round(y * k), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
  const R = Math.min(Math.round(r * k * 0.8), (W / 2) | 0, (H / 2) | 0), t = borde ? Math.max(1, Math.round((grosor || 1.5) * k * 0.55)) : 0;
  const forma = (x0, y0, w0, h0, rr, color) => {   // en píxeles del canvas; se pinta dividiendo por k (la cámara va a píxeles enteros)
    if (w0 <= 0 || h0 <= 0) return;
    G.fillStyle = color;
    G.fillRect(x0 / k, (y0 + rr) / k, w0 / k, (h0 - rr * 2) / k);
    for (let i = 0; i < rr; i++) {
      const d = rr - Math.round(Math.sqrt(rr * rr - (rr - i - 0.5) * (rr - i - 0.5)));
      G.fillRect((x0 + d) / k, (y0 + i) / k, (w0 - d * 2) / k, 1 / k); G.fillRect((x0 + d) / k, (y0 + h0 - 1 - i) / k, (w0 - d * 2) / k, 1 / k);
    }
  };
  if (!relleno) { if (t) { G.fillStyle = borde; G.fillRect((X + R) / k, Y / k, (W - R * 2) / k, t / k); G.fillRect((X + R) / k, (Y + H - t) / k, (W - R * 2) / k, t / k); G.fillRect(X / k, (Y + R) / k, t / k, (H - R * 2) / k); G.fillRect((X + W - t) / k, (Y + R) / k, t / k, (H - R * 2) / k); } return; }   // solo el marco
  if (t) forma(X, Y, W, H, R, borde);
  forma(X + t, Y + t, W - t * 2, H - t * 2, Math.max(0, R - t), relleno);
}

// círculos y elipses llenos, y aros: sprites de píxeles guardados por tamaño y color
const DISCOS = new Map();
function discoLienzo(rx, ry, color, grosor) {
  const k = kPx(), RX = Math.max(1, Math.round(rx * k)), RY = Math.max(1, Math.round(ry * k)), G2 = grosor ? Math.max(1, Math.round(grosor * k)) : 0;
  const clave = RX + '|' + RY + '|' + color + '|' + G2;
  let c = DISCOS.get(clave); if (c) return c;
  if (DISCOS.size > 500) DISCOS.clear();
  c = lienzo(RX * 2 + 1, RY * 2 + 1); const x = c.getContext('2d'); x.fillStyle = color;
  for (let j = 0; j <= RY * 2; j++) for (let i = 0; i <= RX * 2; i++) {
    const dx = (i - RX) / (RX + 0.5), dy = (j - RY) / (RY + 0.5), d = dx * dx + dy * dy;
    if (d > 1) continue;
    if (G2) { const ix = (i - RX) / Math.max(0.5, RX - G2 + 0.5), iy = (j - RY) / Math.max(0.5, RY - G2 + 0.5); if (ix * ix + iy * iy < 1) continue; }
    x.fillRect(i, j, 1, 1);
  }
  DISCOS.set(clave, c); return c;
}
function disco(x, y, rx, ry, color) { const c = discoLienzo(rx, ry, color, 0), k = kPx(); G.drawImage(c, snap(x) - (c.width - 1) / 2 / k, snap(y) - (c.height - 1) / 2 / k, c.width / k, c.height / k); }
function aro(x, y, r, grosor, color) { const c = discoLienzo(r, r, color, grosor), k = kPx(); G.drawImage(c, snap(x) - (c.width - 1) / 2 / k, snap(y) - (c.height - 1) / 2 / k, c.width / k, c.height / k); }

// un arco de aro (temporizadores): puntos de píxel a lo largo del círculo
function arcoPixel(x, y, r, a0, a1, grosor, color) {
  const k = kPx(), p = Math.max(1, Math.round(grosor * k)) / k, n = Math.ceil(Math.abs(a1 - a0) * r * k);
  G.fillStyle = color;
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; G.fillRect(snap(x + Math.cos(a) * r) - p / 2, snap(y + Math.sin(a) * r) - p / 2, p, p); }
}
// una línea de píxeles (cuerdas, rayos)
function lineaPixel(x0, y0, x1, y1, grosor, color) {
  const k = kPx(), p = Math.max(1, Math.round(grosor * k)) / k, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * k);
  G.fillStyle = color;
  for (let i = 0; i <= n; i++) { const t = i / Math.max(1, n); G.fillRect(snap(x0 + (x1 - x0) * t) - p / 2, snap(y0 + (y1 - y0) * t) - p / 2, p, p); }
}
// un cuadrado de partícula alineado a la rejilla
function puntoPixel(x, y, s) { const k = kPx(), S = Math.max(1, Math.round(s * k)) / k; G.fillRect(snap(x) - S / 2, snap(y) - S / 2, S, S); }

// degradados en bandas (como en las consolas de 16 bits), en vertical o en anillos
function bandasVerticales(x, y, w, h, colores) { const n = colores.length, bh = h / n; colores.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, y + Math.floor(i * bh), w, Math.ceil(bh) + 1); }); }
function mezcla(a, b, t) { const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16)); return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
// un brillo redondo en anillos de píxeles: el centro más fuerte
function brilloLienzo(r, color, alfa) {
  const clave = 'b' + r + color + alfa; let c = DISCOS.get(clave); if (c) return c;
  const k = kPx(), R = Math.max(2, Math.round(r * k)); c = lienzo(R * 2, R * 2); const x = c.getContext('2d');
  for (let j = 0; j < R * 2; j++) for (let i = 0; i < R * 2; i++) {
    const d = Math.hypot(i - R + 0.5, j - R + 0.5) / R; if (d >= 1) continue;
    const banda = Math.floor((1 - d) * 4) / 4; if (!banda) continue;
    x.globalAlpha = alfa * banda; x.fillStyle = color; x.fillRect(i, j, 1, 1);
  }
  DISCOS.set(clave, c); return c;
}
function brillo(x, y, r, color, alfa) { const c = brilloLienzo(r, color, alfa), k = kPx(); G.drawImage(c, snap(x) - c.width / 2 / k, snap(y) - c.height / 2 / k, c.width / k, c.height / k); }
// un disco de píxeles sobre otro lienzo (la oscuridad de las Catacumbas)
function discoEn(ctx, x, y, r, alfa) { const c = discoLienzo(r, r, '#000', 0), k = kPx(); ctx.globalAlpha = alfa; ctx.drawImage(c, Math.round(x * k) / k - (c.width - 1) / 2 / k, Math.round(y * k) / k - (c.height - 1) / 2 / k, c.width / k, c.height / k); ctx.globalAlpha = 1; }
// los rectángulos del canvas, siempre a la rejilla de píxeles (así ningún borde sale suavizado)
function pixelaContexto(ctx) {
  const fr = ctx.fillRect.bind(ctx);
  ctx.fillRect = (x, y, w, h) => { const k = PAN.k, x0 = Math.round(x * k) / k, y0 = Math.round(y * k) / k; fr(x0, y0, Math.max(1 / k, Math.round((x + w) * k) / k - x0), Math.max(1 / k, Math.round((y + h) * k) / k - y0)); };
  ctx.strokeRect = (x, y, w, h) => { const t = Math.max(1 / PAN.k, ctx.lineWidth), c = ctx.fillStyle; ctx.fillStyle = ctx.strokeStyle; ctx.fillRect(x, y, w, t); ctx.fillRect(x, y + h - t, w, t); ctx.fillRect(x, y, t, h); ctx.fillRect(x + w - t, y, t, h); ctx.fillStyle = c; };
}
// un panel de madera con esquinas de hierro (img/ui-panel.png de Yoshi) estirado en nueve trozos sin deformar las esquinas;
// si falta el dibujo, una caja de píxeles
function panelMadera(x, y, w, h, relleno = '#2a1610', borde = '#6e4426') {
  const im = IMG['ui-panel']; if (!im) { caja(x, y, w, h, 7, relleno, borde, 1.5); return; }
  const c = 12, cu = c / ARTE, X = snap(x), Y = snap(y), Wd = snap(w), Hd = snap(h), iw = im.width, ih = im.height;
  const pieza = (sx, sy, sw, sh, dx, dy, dw, dh) => { if (dw > 0 && dh > 0) G.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh); };
  pieza(0, 0, c, c, X, Y, cu, cu); pieza(iw - c, 0, c, c, X + Wd - cu, Y, cu, cu); pieza(0, ih - c, c, c, X, Y + Hd - cu, cu, cu); pieza(iw - c, ih - c, c, c, X + Wd - cu, Y + Hd - cu, cu, cu);
  pieza(c, 0, iw - c * 2, c, X + cu, Y, Wd - cu * 2, cu); pieza(c, ih - c, iw - c * 2, c, X + cu, Y + Hd - cu, Wd - cu * 2, cu);
  pieza(0, c, c, ih - c * 2, X, Y + cu, cu, Hd - cu * 2); pieza(iw - c, c, c, ih - c * 2, X + Wd - cu, Y + cu, cu, Hd - cu * 2);
  // el centro, repetido en lugar de estirado (las vetas no se alargan)
  const mw = (iw - c * 2) / ARTE, mh = (ih - c * 2) / ARTE;
  for (let yy = Y + cu; yy < Y + Hd - cu; yy += mh) for (let xx = X + cu; xx < X + Wd - cu; xx += mw) { const dw = Math.min(mw, X + Wd - cu - xx), dh = Math.min(mh, Y + Hd - cu - yy); pieza(c, c, dw * ARTE, dh * ARTE, xx, yy, dw, dh); }
}

;
// Fans of Goose · Reservas de objetos y rejilla de choques. Nada se crea durante la partida: enemigos, balas, plumas, partículas
// y textos salen de listas ya hechas al empezar (así el navegador no tiene que limpiar memoria y no hay tirones). Cada lista
// guarda primero los vivos: `n` dice cuántos hay; al quitar uno, el último ocupa su sitio.
// La rejilla divide la zona de la pantalla en celdas de 24 y apunta qué enemigo hay en cada una: una bala solo mira los de su
// celda y las vecinas, no los 200.
'use strict';

function reserva(max, nuevo) {
  const R = { lista: [], n: 0, max };
  for (let i = 0; i < max; i++) R.lista.push(nuevo());
  R.saca = () => (R.n < R.max ? R.lista[R.n++] : null);
  R.quita = i => { const l = R.lista, o = l[i]; R.n--; l[i] = l[R.n]; l[R.n] = o; };
  R.vacia = () => { R.n = 0; };
  return R;
}

const ENE = reserva(CFG.maxEnemigos + 4, () => ({ tipo: 'oca', x: 0, y: 0, vx: 0, vy: 0, kx: 0, ky: 0, hp: 1, hpMax: 1, r: 7, vel: 30, dano: 8, xp: 1, flash: 0, cd: 0, cdPl: 0, cdLat: 0, t: 0, fase: 0, f2: 0, id: 0, pozo: false, caida: 0, sx: 0, sy: 0, cx: 0, cy: 0, furia: false, mira: 1, estado: '', animT: 0, siegaX: 0, siegaDir: 1, regateado: false }));
const BALAS = reserva(CFG.maxBalas, () => ({ x: 0, y: 0, vx: 0, vy: 0, r: 3, dano: 5, vida: 0, spr: 'bala', rebota: 0 }));
const PROY = reserva(90, () => ({ tipo: 'huevo', x: 0, y: 0, vx: 0, vy: 0, x0: 0, y0: 0, x1: 0, y1: 0, t: 0, dur: 0, dano: 0, r: 0, rebotes: 0, ultimo: -1, nivel: 1, evo: false, gira: 0 }));
const CHARCOS = reserva(40, () => ({ x: 0, y: 0, r: 0, vida: 0, dps: 0, tic: 0, malo: false }));
const PLUMAS = reserva(CFG.maxPlumas, () => ({ tipo: 'xp', x: 0, y: 0, vx: 0, vy: 0, valor: 1, atraida: false, t: 0, resu: false }));
const PART = reserva(CFG.maxParticulas, () => ({ x: 0, y: 0, vx: 0, vy: 0, vida: 0, max: 0, tam: 1, color: '#fff', g: 0, tipo: 0, rot: 0, vr: 0 }));
const TXT = reserva(CFG.maxTextos, () => ({ x: 0, y: 0, vy: 0, vida: 0, max: 0, txt: '', color: '#fff', tam: 7 }));

// --- rejilla ---
const REJ = { celda: 24, x0: -72, cols: 15, y0: 0, filas: 0, cab: null, sig: new Int16Array(CFG.maxEnemigos + 4) };
const CERCA = new Int16Array(CFG.maxEnemigos + 4);   // resultado de la última consulta

function preparaRejilla(alto) {
  REJ.filas = Math.ceil((alto + 200) / REJ.celda) + 1;
  REJ.cab = new Int16Array(REJ.cols * REJ.filas);
}
function llenaRejilla(camY) {
  REJ.y0 = camY - 100; REJ.cab.fill(-1);
  const l = ENE.lista, c = REJ.celda;
  for (let i = 0; i < ENE.n; i++) {
    const e = l[i], cx = Math.floor((e.x - REJ.x0) / c), cy = Math.floor((e.y - REJ.y0) / c);
    if (cx < 0 || cy < 0 || cx >= REJ.cols || cy >= REJ.filas) { REJ.sig[i] = -2; continue; }
    const k = cy * REJ.cols + cx; REJ.sig[i] = REJ.cab[k]; REJ.cab[k] = i;
  }
}
// apunta en CERCA los enemigos que pueden estar a menos de r de (x, y) y dice cuántos son
function enemigosCerca(x, y, r) {
  const c = REJ.celda, a = Math.max(0, Math.floor((x - r - REJ.x0) / c)), b = Math.min(REJ.cols - 1, Math.floor((x + r - REJ.x0) / c));
  const d = Math.max(0, Math.floor((y - r - REJ.y0) / c)), f = Math.min(REJ.filas - 1, Math.floor((y + r - REJ.y0) / c));
  let n = 0;
  for (let cy = d; cy <= f; cy++) for (let cx = a; cx <= b; cx++) {
    let i = REJ.cab[cy * REJ.cols + cx];
    while (i >= 0) { CERCA[n++] = i; i = REJ.sig[i]; }
  }
  return n;
}

;
// Fans of Goose · Efectos: partículas (plumas que vuelan, astillas del tablero, chispas), números de daño, temblor de pantalla,
// destellos y la «pausa de golpe» (el juego se congela unas centésimas en los golpes gordos: da sensación de impacto).
'use strict';

const FX = { temblor: 0, destello: 0, colorDestello: '#fff', pausa: 0, lento: 0, anillos: [] };

function particula(x, y, vx, vy, vida, tam, color, g = 0, tipo = 0) {
  const p = PART.saca(); if (!p) return null;
  p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.vida = p.max = vida; p.tam = tam; p.color = color; p.g = g; p.tipo = tipo; p.rot = Math.random() * 6; p.vr = (Math.random() - 0.5) * 12;
  return p;
}
// tipo 0: cuadrado · 1: pluma (gira) · 2: chispa alargada · 3: astilla que cae al vacío (encoge)
// los dibujos de Yoshi que acompañan a los estallidos gordos (fx-estallido, fx-humo, fx-plumas): crecen y se apagan
const FXS = [];
function fxSprite(spr, x, y, esc = 1, dur = 0.3) { if (FXS.length < 24 && SPR[spr]) FXS.push({ spr, x, y, esc, t: 0, dur }); }
function estallido(x, y, n, color, fuerza = 60, vida = 0.5, tam = 2, tipo = 0, g = 0) {
  if (n >= 14) fxSprite(n >= 18 ? 'fx-estallido' : 'fx-humo', x, y, Math.min(1.4, n / 18), 0.28);
  if (tipo === 1 && n >= 7) fxSprite('fx-plumas', x, y, Math.min(1, n / 20), 0.35);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = fuerza * (0.35 + Math.random() * 0.8);
    particula(x, y, Math.cos(a) * v, Math.sin(a) * v, vida * (0.6 + Math.random() * 0.7), tam * (0.6 + Math.random() * 0.8), color, g, tipo);
  }
}
function texto(x, y, txt, color = '#fff', tam = 7, vida = 0.7, vy = -28) {
  const t = TXT.saca(); if (!t) return;
  t.x = x + (Math.random() - 0.5) * 6; t.y = y; t.vy = vy; t.vida = t.max = vida; t.txt = txt; t.color = color; t.tam = tam;
}
function tiembla(f) { FX.temblor = Math.min(9, Math.max(FX.temblor, f)); }
function destella(color, f = 0.35) { FX.colorDestello = color; FX.destello = Math.max(FX.destello, f); }
function congela(s) { FX.pausa = Math.max(FX.pausa, s); }
function anillo(x, y, r1, color, dur = 0.4, grosor = 3) { if (FX.anillos.length < 14) FX.anillos.push({ x, y, r0: 2, r1, t: 0, dur, color, grosor }); }
function vibra(ms) { if (SAVE.vibrar && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* sin vibración */ } }

function avanzaEfectos(dt) {
  const l = PART.lista;
  for (let i = PART.n - 1; i >= 0; i--) {
    const p = l[i]; p.vida -= dt; if (p.vida <= 0) { PART.quita(i); continue; }
    p.vx *= 1 - 2.2 * dt; p.vy = p.vy * (1 - 2.2 * dt) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
  }
  const t = TXT.lista;
  for (let i = TXT.n - 1; i >= 0; i--) { const o = t[i]; o.vida -= dt; if (o.vida <= 0) { TXT.quita(i); continue; } o.y += o.vy * dt; o.vy *= 1 - 3 * dt; }
  for (let i = FXS.length - 1; i >= 0; i--) { FXS[i].t += dt; if (FXS[i].t >= FXS[i].dur) FXS.splice(i, 1); }
  for (let i = FX.anillos.length - 1; i >= 0; i--) { const a = FX.anillos[i]; a.t += dt; if (a.t >= a.dur) FX.anillos.splice(i, 1); }
  FX.temblor = Math.max(0, FX.temblor - dt * 22);
  FX.destello = Math.max(0, FX.destello - dt * 2.2);
}

function pintaParticulas() {
  for (const f of FXS) { const k = f.t / f.dur; G.globalAlpha = 1 - k * k; pinta(f.spr, f.x, f.y, false, false, f.esc * (0.6 + k * 0.6)); }
  G.globalAlpha = 1;
  const l = PART.lista;
  for (let i = 0; i < PART.n; i++) {
    const p = l[i], k = p.vida / p.max;
    G.globalAlpha = k < 0.3 ? k / 0.3 : 1; G.fillStyle = p.color;
    if (p.tipo === 1) { puntoPixel(p.x, p.y - p.tam * 0.4, p.tam * 0.7); puntoPixel(p.x + Math.sin(p.rot) * p.tam * 0.4, p.y + p.tam * 0.4, p.tam * 0.7); }   // la pluma: dos píxeles que se mecen
    else if (p.tipo === 2) { const v = Math.hypot(p.vx, p.vy) || 1, l = (v * 0.03 + 1) * p.tam; lineaPixel(p.x - p.vx / v * l, p.y - p.vy / v * l, p.x + p.vx / v * l, p.y + p.vy / v * l, p.tam * 0.7, p.color); }
    else if (p.tipo === 3) puntoPixel(p.x, p.y, p.tam * k);
    else puntoPixel(p.x, p.y, p.tam);
  }
  G.globalAlpha = 1;
  for (const a of FX.anillos) {
    const k = a.t / a.dur, r = a.r0 + (a.r1 - a.r0) * (1 - (1 - k) * (1 - k));
    G.globalAlpha = 1 - k; aro(a.x, a.y, Math.round(r), Math.max(0.5, Math.round(a.grosor * (1 - k * 0.6) * 2) / 2), a.color);
  }
  G.globalAlpha = 1;
}

function pintaTextos() {
  const l = TXT.lista;
  for (let i = 0; i < TXT.n; i++) {
    const o = l[i], k = o.vida / o.max, pop = k > 0.8 ? 1 + (k - 0.8) * 2.5 : 1;
    G.globalAlpha = k < 0.35 ? k / 0.35 : 1;
    texto2(o.txt, o.x, o.y, Math.round(o.tam * pop * 2) / 2, o.color);   // el tamaño en medios: pocas letras distintas en la caché
  }
  G.globalAlpha = 1;
}

;
// Fans of Goose · El tablero: 63 casillas de madera, una encima de otra, que serpentean sobre el vacío (el camino «desenrollado»:
// la cámara no gira nunca). La casilla 1 está abajo y la 63 (el Jardín de la Oca, el triple de alta) arriba del todo.
// También el derrumbe (la línea que se come el tablero por detrás) y las casillas especiales del Juego de la Oca.
'use strict';

const TH = CFG.altoCasilla;
const yCentro = t => -(t - 0.5) * TH;            // centro de la casilla t (el mundo sube hacia y negativa)
const yTecho = () => -(CFG.jardin - 1 + 3) * TH; // el borde de arriba del jardín
function casillaDe(y) { const t = Math.floor(-y / TH) + 1; return t > CFG.jardin ? CFG.jardin : t; }
// EL CAMINO DE ISLAS: el centro serpentea suave con la altura (cxY) y cada casilla es una isla con el borde irregular que se estrecha
// donde toca con la siguiente (bordes). Lo que se ve es lo que se pisa: hayCamino usa los mismos bordes.
const tDe = y => -y / TH + 0.5;   // la casilla «continua» (el centro de la casilla t da t)
function cxY(y) {
  const tf = tDe(y); if (tf >= CFG.jardin - 2) return CFG.W / 2;
  const a = Math.max(0, Math.min(1, (CFG.jardin - 2 - tf) / 3, (tf - 0.6) / 1.4));
  return CFG.W / 2 + a * (CFG.vaiven * Math.sin(tf * 0.55) + 7 * Math.sin(tf * 1.7));
}
function centroX(t) { return cxY(yCentro(t)); }
function anchoDe(t) { return t >= CFG.jardin ? CFG.W - 8 : t >= CFG.jardin - 2 ? CFG.anchoCamino + 24 : CFG.anchoCamino; }
// los bordes izquierdo y derecho de la isla a esa altura: más ancha en el medio, estrecha en las juntas, y con mordiscos
function bordes(y) {
  const t = casillaDe(y), cx = cxY(y), m = anchoDe(t) / 2;
  if (t >= CFG.jardin - 2) return [cx - m, cx + m];
  const f = Math.max(0, Math.min(1, -y / TH - (t - 1))), forma = 0.64 + 0.36 * Math.pow(Math.sin(Math.PI * f), 0.55);
  const yy = Math.round(y / 4) * 4;   // los mordiscos van de 4 en 4: escalones de píxel
  return [cx - m * forma - 4 * Math.sin(yy * 0.23 + t * 1.7) - 2.5 * Math.sin(yy * 0.61 + t), cx + m * forma + 4 * Math.sin(yy * 0.19 + t * 2.3) + 2.5 * Math.sin(yy * 0.53 - t)];
}
const enCasilla = (y, t) => casillaDe(y) === t;

// ¿se puede pisar el punto (x, y)?
function hayCamino(x, y) {
  if (y > 0 || y < yTecho() || y > JUEGO.yD) return false;
  const E = JUEGO.escena;
  if (E && E.tipo === 'puente' && y < E.y0 + TH / 2 && y > E.y1 - TH / 2) return Math.abs(x - xPuente(y)) <= ESC.puenteAncho / 2;
  const [l, r] = bordes(y);
  return x >= l && x <= r;
}

// --- casillas especiales ---
const ESPECIALES = [];
function preparaEspeciales() {
  ESPECIALES.length = 0;
  const lado = t => (t % 2 ? 1 : -1) * anchoDe(t) * 0.22;
  for (const t in CFG.ocaSalta) ESPECIALES.push({ t: +t, tipo: 'oca', x: centroX(+t), y: yCentro(+t) - 22, r: 12, usado: false, a: CFG.ocaSalta[t] });
  const C = JUEGO.casillas;
  ESPECIALES.push({ t: C.puenteDe, tipo: 'puente', x: centroX(C.puenteDe), y: yCentro(C.puenteDe) - 22, r: 12, usado: false, a: C.puenteA });
  ESPECIALES.push({ t: C.pozo, tipo: 'pozo', x: centroX(C.pozo), y: yCentro(C.pozo) - 22, r: 13, usado: false });
  for (const t of [C.dado1, C.dado2]) ESPECIALES.push({ t, tipo: 'dadodado', x: centroX(t), y: yCentro(t) - 22, r: 11, usado: false });
  ESPECIALES.push({ t: C.posada, tipo: 'posada', x: centroX(C.posada), y: yCentro(C.posada), r: 0, usado: false });
  const m = CFG.muerte, wM = anchoDe(m) * 0.6;
  ESPECIALES.push({ t: m, tipo: 'muerte', x: centroX(m), y: yCentro(m), w: anchoDe(m) - 12, h: TH - 12, usado: false, cd: 0 });
}

// de oca a oca y tiro porque me toca: vuela hasta la siguiente oca y lo que haya en medio, frito
function saltoOca(e) {
  const J = JUEGO;
  const a = topePuerta(e.t, e.a);   // si hay una puerta o la Muerte en medio, el salto se queda ahí
  J.salto = 0.85; J.fase = 'escena'; J.saltoDe = { x: J.yo.x, y: J.yo.y }; J.saltoA = { x: centroX(a), y: yCentro(a) }; J.saltoT = 0;
  if (e.tipo === 'puente') { aviso(tr('¡DE PUENTE A PUENTE!'), '#9fe0ff', 1.6); aviso2(tr('y tiro porque me lleva la corriente')); }
  else { aviso(tr('¡DE OCA A OCA!'), '#ffd34d', 1.6); aviso2(tr('y tiro porque me toca')); }
  destella('#ffd34d', 0.6); tiembla(5); SONIDO.oca(); vibra(60);
  if (J.carrera) mandaCarrera({ t: 'e' });
}
function avanzaSalto(dt) {
  const J = JUEGO; if (J.salto <= 0) return;
  J.saltoT += dt; const k = Math.min(1, J.saltoT / 0.85), s = k * k * (3 - 2 * k);
  const px = J.yo.x, py = J.yo.y;
  J.yo.x = J.saltoDe.x + (J.saltoA.x - J.saltoDe.x) * s; J.yo.y = J.saltoDe.y + (J.saltoA.y - J.saltoDe.y) * s;
  // la estela: todo lo que toca, fuera
  const n = enemigosCerca(J.yo.x, J.yo.y, 34);
  for (let i = 0; i < n; i++) { const o = ENE.lista[CERCA[i]]; if (o.hp > 0 && Math.abs(o.x - J.yo.x) < 30 && o.tipo !== 'jefe') danar(o, 9999, (o.x - J.yo.x) > 0 ? 1 : -1, 0, 200); }
  for (let i = 0; i < 3; i++) particula(px + (Math.random() - 0.5) * 22, py + (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 40, 20, 0.6, 3, i ? '#ffd34d' : '#fff6c2', 0, 2);
  J.salto -= dt;
  if (J.salto <= 0) { J.invul = 1; anillo(J.yo.x, J.yo.y, 70, '#ffd34d', 0.5, 5); tiembla(4); SONIDO.aterriza(); J.casilla = casillaDe(J.yo.y); J.mejorCasilla = Math.max(J.mejorCasilla, J.casilla); J.fase = 'parado'; J.quieto = 0; J.mejorY = Math.min(J.mejorY, J.yo.y); aviso(tr('¡Y TIRO PORQUE ME TOCA!'), '#ffd34d', 1.4); }
  if (J.salto <= 0 && casillaEs.puerta(J.casilla) && !J.puertas.has(J.casilla)) { J.puertas.add(J.casilla); empiezaMinijefe(J.casilla); }   // de oca a oca hasta una puerta: el minijefe también te espera
  else if (J.salto <= 0 && casillaEs.muerte(J.casilla) && !J.parcaHecha && !J.minijefe) empiezaParca();
}

function casillaMuerte() {
  const J = JUEGO, atras = CFG.muerte - CFG.muerteAtras;
  J.vida -= J.vida * 0.4; J.invul = 1.4;
  J.yo.x = centroX(atras); J.yo.y = yCentro(atras); J.casilla = atras; J.fase = 'parado'; J.quieto = 0;
  J.yD = Math.max(J.yD, yCentro(atras) + TH * 1.6);   // el tablero se recompone detrás de ti
  aviso(tr('¡LA MUERTE!'), '#ff2d2d', 1.6); aviso2(tr('Pierdes vida y vuelves tres casillas'));
  destella('#ff0000', 0.7); tiembla(8); SONIDO.muerte(); vibra([100, 50, 100]);
  if (J.vida <= 1) J.vida = 1;
}

// --- el derrumbe ---
function avanzaDerrumbe(dt) {
  const J = JUEGO, D = CFG.derrumbe, yo = J.yo;
  if (yo.y < J.mejorY - 2) { J.mejorY = yo.y; J.sinAvanzar = 0; } else J.sinAvanzar += dt;
  let v = (D.base + D.crece * J.t) * (maldita('derrumbe') ? 1.5 : 1) * J.mod.derrumbe;
  const E = J.escena;
  J.impaciente = J.fase === 'parado' && J.quieto > D.sinAvanzar && !J.jefe && !E;
  if (J.impaciente) v *= D.impaciencia;
  if (E && E.tipo === 'puente') v = velTramo() * 0.72;                 // las tablas se caen justo detrás de ti
  if ((E && E.tipo !== 'puente') || J.salto > 0 || J.dado.rodando > 0 || J.minijefe) v = 0;   // en el Pozo, la Cárcel y la Posada el tablero espera
  const antes = J.yD;
  if (esCoop() && !anfitrionCoop()) derrumbeRemoto(dt);      // la línea es la del anfitrión
  else {
    J.yD -= v * dt;
    J.yD = Math.min(J.yD, (esCoop() ? yReferenciaCoop() : yo.y) + PAN.H * D.maxDetras);         // nunca muy lejos por detrás (del más atrasado, en el cooperativo)
  }
  J.yD = Math.max(J.yD, -(D.ultima - 1) * TH);               // el jardín y sus casillas de antes no se caen
  // astillas que caen al vacío por donde pasa la línea
  if (antes - J.yD > 0.01 || (J.cuadro & 3) === 0) {
    const t = casillaDe(J.yD - 1), cx = centroX(t), w = anchoDe(t);
    for (let i = 0; i < 2; i++) particula(cx + (Math.random() - 0.5) * w, J.yD + Math.random() * 3, (Math.random() - 0.5) * 20, 30 + Math.random() * 30, 1.1, 3 + Math.random() * 3, Math.random() < 0.5 ? '#6e4426' : '#3d2414', 120, 3);
    if (Math.random() < 0.4) particula(cx + (Math.random() - 0.5) * w, J.yD, (Math.random() - 0.5) * 30, -20 - Math.random() * 30, 0.6, 1.5, '#ff7a2a', -10, 0);
  }
}

// --- dibujo ---
let JARDIN = null;
function preparaJardin() {
  const w = CFG.W - 8, h = TH * 3, k = PAN.k, c = lienzo(w * k, h * k), x = c.getContext('2d'); x.scale(k, k);
  const r = azarSemilla(99);
  x.fillStyle = '#2f5a24'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? '#3c7030' : '#264b1d'; x.fillRect(r() * w, r() * h, 2, 3); }
  for (let i = 0; i < 40; i++) { x.fillStyle = ['#ffd34d', '#ff8fb1', '#f6f0e0'][i % 3]; const fx = r() * w, fy = r() * h; x.fillRect(fx, fy, 2, 2); x.fillRect(fx - 2, fy, 2, 2); x.fillRect(fx + 2, fy, 2, 2); x.fillRect(fx, fy - 2, 2, 2); x.fillRect(fx, fy + 2, 2, 2); }
  x.strokeStyle = '#1a0c05'; x.lineWidth = 2.5; x.strokeRect(1, 1, w - 2, h - 2);
  x.strokeStyle = '#c9a24a'; x.lineWidth = 1; x.strokeRect(5, 5, w - 10, h - 10);
  JARDIN = c;
}

function pintaTablero() {
  const J = JUEGO, arriba = J.camY - 20, abajo = J.camY + PAN.H + 20;
  const t0 = Math.max(1, casillaDe(abajo)), t1 = Math.min(CFG.jardin, casillaDe(arriba));
  G.textAlign = 'center'; G.textBaseline = 'middle';
  const P = J.escena && J.escena.tipo === 'puente' ? J.escena : null;
  for (let t = t0; t <= t1; t++) {
    if (P && t > P.de && t < P.a) continue;   // en el Puente, entre una orilla y otra solo hay vacío y tablas
    const top = t >= CFG.jardin ? yTecho() : -t * TH, alto = t >= CFG.jardin ? TH * 3 : TH;
    let bottom = top + alto;
    if (top >= J.yD) continue;               // ya se ha caído entera
    const cortada = bottom > J.yD; if (cortada) bottom = J.yD;
    const w = anchoDe(t), x0 = centroX(t) - w / 2;
    // tiembla un poco la que está a punto de caer
    const tb = cortada || bottom > J.yD - 18 ? Math.sin(J.t * 50 + t) * 0.8 : 0;
    if (t >= CFG.jardin) G.drawImage(JARDIN, x0, top, w, alto);
    else pintaIsla(t, top, bottom, tb, cortada);
    if (cortada) { const [l, r] = bordes(bottom - 1); G.fillStyle = '#ff7a2a'; G.fillRect(l + tb, bottom - 1.5, r - l, 1.5); G.fillStyle = 'rgba(255,90,30,.25)'; G.fillRect(l + tb, bottom - 6, r - l, 4.5); }
    pintaNumero(t, centroX(t), t >= CFG.jardin ? top + 26 : top + alto / 2, top, bottom);
    pintaAdornos(t);
  }
  pintaEspeciales(arriba, abajo);
  pintaBarreras();   // js/barreras.js
}

// una isla: el suelo de su tierra (patrón de Yoshi anclado al mundo, sin costuras) en franjas de 2 con sus bordes, un canto de roca
// por fuera (el grosor) y, si el derrumbe la está comiendo, su panza colgando (img/isla-<tierra>.png)
// RENDIMIENTO: cada isla se dibuja UNA vez (en tiras de 2, como siempre) en un lienzo aparte y luego se pega entera; antes se rehacía
// tira a tira en cada fotograma (miles de órdenes de dibujo) y era lo que más frenaba el móvil. Si el derrumbe la corta, se pega solo
// el trozo que queda. Lo que cambia con el tiempo (la junta de tierra, la panza que cuelga) se pinta encima en cada fotograma.
const ISLAS = new Map();
function vaciaIslas() { ISLAS.clear(); }
function islaLienzo(t, top, B) {
  const clave = t + '|' + B.id + '|' + PAN.k;
  let I = ISLAS.get(clave); if (I) return I;
  if (ISLAS.size >= 10) ISLAS.delete(ISLAS.keys().next().value);   // las de abajo ya no vuelven: fuera la más vieja
  const k = PAN.k, paso = 2, bottom = top + TH;
  let x0 = Infinity, x1 = -Infinity;
  for (let y = top; y < bottom; y += paso) { const [l, r] = bordes(y + Math.min(paso, bottom - y) / 2); x0 = Math.min(x0, l); x1 = Math.max(x1, r); }
  x0 = Math.floor(x0) - 6; x1 = Math.ceil(x1) + 6;
  const c = lienzo((x1 - x0) * k, (TH + 6) * k), x = c.getContext('2d');
  pixelaContexto(x); x.setTransform(k, 0, 0, k, -x0 * k, -top * k);   // en coordenadas del mundo: el patrón del suelo queda anclado igual que antes
  const pat = (() => { const im = IMG['t-' + B.id] || (SUELOS[B.id] && SUELOS[B.id][0]); if (!im) return null; const q = x.createPattern(im, 'repeat'); if (q && q.setTransform) q.setTransform(new DOMMatrix().scale(1 / ARTE)); return q; })();
  for (let y = top; y < bottom; y += paso) {
    const h = Math.min(paso, bottom - y), [l, r] = bordes(y + h / 2);
    x.fillStyle = '#0c0604'; x.fillRect(l - 5, y + 4, 5, h); x.fillRect(r, y + 4, 5, h);   // el canto de roca (grosor) asomando por fuera
    x.fillStyle = B.veta; x.fillRect(l - 4, y + 3, 4, h - 0.5); x.fillRect(r, y + 3, 4, h - 0.5);
    x.fillStyle = pat || B.suelo[0]; x.fillRect(l, y, r - l, h);
    if (t === 1) { x.globalAlpha = 0.16; x.fillStyle = '#ffd34d'; x.fillRect(l, y, r - l, h); x.globalAlpha = 1; }   // la salida
    x.fillStyle = B.niebla; x.globalAlpha = 0.28; x.fillRect(l + 1, y, 1.5, h); x.fillRect(r - 2.5, y, 1.5, h); x.globalAlpha = 1;   // el borde de hierba o piedra
    x.fillStyle = '#120805'; x.fillRect(l - 1, y, 1, h); x.fillRect(r, y, 1, h);   // el contorno
  }
  // la junta con la siguiente isla
  x.fillStyle = '#120805'; x.globalAlpha = 0.45; const [l0, r0] = bordes(top + 0.5); x.fillRect(l0, top, r0 - l0, 1); x.globalAlpha = 1;
  I = { c, x0, k }; ISLAS.set(clave, I);
  return I;
}
function pintaIsla(t, top, bottom, tb, cortada) {
  const B = biomaDe(t), I = islaLienzo(t, top, B), k = I.k;
  // el trozo que queda (más el canto, que asoma 4 por debajo); a píxeles enteros para que no se emborrone
  const alto = Math.min(I.c.height, Math.max(0, Math.round((bottom - top + (cortada ? 4 : 6)) * k)));
  const dx = Math.round((I.x0 + tb) * k) / k;
  if (alto > 0) G.drawImage(I.c, 0, 0, I.c.width, alto, dx, top, I.c.width / k, alto / k);
  if (BIOMAS.some(b => b.desde === t) && t > 1) { const [l, r] = bordes(bottom - 2); G.fillStyle = B.niebla; G.globalAlpha = 0.5; G.fillRect(l + tb, bottom - 3, r - l, 3); G.globalAlpha = 1; }
  // la panza de la isla colgando bajo el derrumbe
  if (cortada) { const [l, r] = bordes(bottom - 1), S = SPR['isla-' + B.id]; if (S) G.drawImage(S.n, l - 4 + tb, bottom - 2, r - l + 8, Math.min(40, S.h * (r - l + 8) / S.w)); }
}

function pintaNumero(t, x, y, top, bottom) {
  if (y > bottom - 6 || y < top) return;
  G.globalAlpha = 0.28;
  texto2(t >= CFG.jardin ? tr('JARDÍN DE LA OCA') : String(t), x, y + 1, t >= CFG.jardin ? 22 : 34, '#1a0a04', 'center', FUENTE_G, 400, 0);
  G.globalAlpha = 1;
  const nombre = nombreCasilla(t);
  if (nombre) { G.globalAlpha = 0.8; texto2(nombre, x, y + 21, 7, '#fff0c8', 'center', FUENTE, 800, 0.3); G.globalAlpha = 1; }
}
function nombreCasilla(t) {
  if (CFG.ocaSalta[t] || CFG.ocasAdorno.includes(t)) return tr('OCA');
  const C = JUEGO.casillas || {};
  if (t === C.puenteDe || t === C.puenteA) return tr('PUENTE');
  if (C.puertas && C.puertas.includes(t)) return tr('PUERTA');
  if (t === CFG.jardin) return tr('JARDÍN DE LA OCA');
  if (t === C.pozo) return tr('EL POZO'); if (t === C.posada) return tr('LA POSADA'); if (t === C.laberinto) return tr('EL LABERINTO');
  if (t === C.carcel) return tr('LA CÁRCEL'); if (t === CFG.muerte) return tr('LA MUERTE'); if (t === C.dado1 || t === C.dado2) return tr('DADO'); if (t === 1) return tr('SALIDA');
  return '';
}

function pintaEspeciales(arriba, abajo) {
  const J = JUEGO;
  // las ocas pintadas (adorno)
  for (const t of CFG.ocasAdorno) { const y = yCentro(t); if (y > arriba && y < abajo && y < J.yD - 10) pinta('oca-dorada', centroX(t) + (t % 2 ? -1 : 1) * anchoDe(t) * 0.3, y - 12, t % 2 === 0, false, 0.75, 0.35); }
  for (const e of ESPECIALES) {
    if (e.y < arriba - 30 || e.y > abajo + 30 || e.y > J.yD) continue;
    if (e.tipo === 'oca') {
      const b = Math.sin(J.t * 4) * 2;
      G.globalAlpha = 0.4 + Math.sin(J.t * 6) * 0.15; disco(e.x, e.y, e.r + 3, e.r + 3, '#ffd34d'); G.globalAlpha = 1;
      aro(e.x, e.y, e.r, 1.5, '#ffd34d');
      pinta('oca-dorada', e.x, e.y - 4 + b, false, false, 0.9, 1);
      etiqueta(tr('OCA'), e.x, e.y + e.r + 6, '#ffd34d');
    } else if (e.tipo === 'puente') {
      // un puentecillo de cuerda que brilla
      G.globalAlpha = 0.35 + Math.sin(JUEGO.t * 6) * 0.15; disco(e.x, e.y, e.r + 3, e.r + 3, '#9fe0ff'); G.globalAlpha = 1;
      G.fillStyle = '#120808'; G.fillRect(e.x - 11, e.y - 5, 22, 10);
      for (let i = 0; i < 5; i++) { G.fillStyle = i % 2 ? '#8a5a30' : '#a06a3a'; G.fillRect(e.x - 10 + i * 4.2, e.y - 4, 3.4, 8); }
      G.fillStyle = '#d9c08a'; G.fillRect(e.x - 11, e.y - 6, 22, 1.2); G.fillRect(e.x - 11, e.y + 4.8, 22, 1.2);
      etiqueta(tr('PUENTE'), e.x, e.y + e.r + 6, '#9fe0ff');
    } else if (e.tipo === 'pozo') {
      if (!J.escena) { disco(e.x, e.y, 15, 11, '#5c6b72'); disco(e.x, e.y, 12.5, 8.5, '#05060a'); }
    } else if (e.tipo === 'dadodado') {
      pintaGirado('dado' + (1 + ((J.t * 6) | 0) % 6), e.x, e.y + Math.sin(J.t * 3) * 2, Math.sin(J.t * 2) * 0.4, 1.6); etiqueta(tr('SUERTE'), e.x, e.y + e.r + 5, '#ffe9a8');
    } else if (e.tipo === 'posada') {
      dibujaFarol(e.x - anchoDe(e.t) * 0.36, e.y - 18); dibujaFarol(e.x + anchoDe(e.t) * 0.36, e.y - 18);
    } else if (e.tipo === 'muerte') {
      G.globalAlpha = 0.55 + Math.sin(J.t * 3) * 0.15; G.fillStyle = '#3a0006'; G.fillRect(e.x - e.w / 2, e.y - e.h / 2, e.w, e.h); G.globalAlpha = 1;
      G.fillStyle = '#ff2d2d'; for (let q = 0; q < e.w; q += 6) { G.fillRect(e.x - e.w / 2 + q, e.y - e.h / 2, 3, 1); G.fillRect(e.x - e.w / 2 + q, e.y + e.h / 2 - 1, 3, 1); } for (let q = 0; q < e.h; q += 6) { G.fillRect(e.x - e.w / 2, e.y - e.h / 2 + q, 1, 3); G.fillRect(e.x + e.w / 2 - 1, e.y - e.h / 2 + q, 1, 3); }
      dibujaCalavera(e.x, e.y);
    }
  }
}
function etiqueta(txt, x, y, color) { texto2(txt, x, y, 7, color); }
function dibujaFarol(x, y) { const J = JUEGO; G.globalAlpha = 0.6 + Math.sin(J.t * 7 + x) * 0.15; brillo(x, y, 14, '#ffb86b', 0.6); G.globalAlpha = 1; G.fillStyle = '#1a0c05'; G.fillRect(x - 3, y - 4, 6, 8); G.fillStyle = '#ffd34d'; G.fillRect(x - 2, y - 2.5, 4, 5); }
function dibujaCalavera(x, y) {
  if (SPR['ad-calavera']) { pinta('ad-calavera', x, y, false, false, 1.4); return; }
  disco(x, y - 2, 10, 10, '#120808'); disco(x, y - 2, 9, 9, '#f1e6c8'); G.fillStyle = '#120808'; G.fillRect(x - 6, y + 3, 12, 7); G.fillStyle = '#f1e6c8'; G.fillRect(x - 5, y + 4, 10, 5);
  disco(x - 3.5, y - 2, 2.4, 2.4, '#120808'); disco(x + 3.5, y - 2, 2.4, 2.4, '#120808');
}

;
// Fans of Goose · La temática de las casillas: como en un tablero de la Oca de verdad, cada casilla tiene su dibujo. El camino
// pasa por seis tierras (Bosque, Pantano, Cementerio, Aldea, Catacumbas y Castillo), cada una con su suelo, su color de fondo y
// sus adornos (árboles, lápidas, faroles, barriles, huesos, armaduras…), y cada casilla elige los suyos con una semilla fija.
// Al entrar en una tierra nueva sale su nombre. Todo se pre-dibuja una vez por tamaño de pantalla.
'use strict';

const BIOMAS = [
  { desde: 1,  id: 'bosque', nombre: 'EL BOSQUE MUSTIO',    suelo: ['#5d4128', '#6b4a2c'], veta: '#3a2414', fondo: '#0d1410', niebla: '#8fb39a', adornos: ['arbol', 'seta', 'tocon', 'cuervo', 'calabaza'] },
  { desde: 11, id: 'pantano', nombre: 'EL PANTANO',          suelo: ['#3f4a2a', '#4a5530'], veta: '#232b14', fondo: '#0a140e', niebla: '#7dbf6b', adornos: ['junco', 'charca', 'seta', 'tocon', 'rana'] },
  { desde: 21, id: 'cementerio', nombre: 'EL CEMENTERIO',       suelo: ['#4b4a50', '#55545a'], veta: '#2a292e', fondo: '#0e0c14', niebla: '#a8a0c9', adornos: ['lapida', 'cruz', 'vela', 'huesos', 'cuervo'] },
  { desde: 31, id: 'aldea', nombre: 'LA ALDEA MALDITA',    suelo: ['#6e5a44', '#7a6449'], veta: '#3d2f20', fondo: '#140e0a', niebla: '#d9b38a', adornos: ['barril', 'farol', 'carro', 'calabaza', 'pozo'] },
  { desde: 41, id: 'catacumbas', nombre: 'LAS CATACUMBAS',      suelo: ['#5a3a2e', '#653f31'], veta: '#2c1a13', fondo: '#120808', niebla: '#c98a6b', adornos: ['huesos', 'vela', 'calavera', 'antorcha', 'cadena'] },
  { desde: 51, id: 'castillo', nombre: 'EL CASTILLO DE LA OCA', suelo: ['#3a2a3a', '#432f42'], veta: '#1f141f', fondo: '#100810', niebla: '#d98aa8', adornos: ['armadura', 'estandarte', 'antorcha', 'estatua', 'vela'] },
];
const biomaDe = t => { let b = BIOMAS[0]; for (const x of BIOMAS) if (t >= x.desde) b = x; return b; };
const indiceBioma = t => BIOMAS.indexOf(biomaDe(t));

// --- suelos: dos variantes por tierra ---
const SUELOS = {};   // SUELOS[id de la tierra][variante] (todas las tierras, también las que no salen esta partida)
function preparaSuelos() {
  for (const k in SUELOS) delete SUELOS[k];
  const w = CFG.anchoCamino + 24, h = CFG.altoCasilla, k = PAN.k;
  const todas = typeof BIOMAS_FIJOS !== 'undefined' ? [...Object.values(BIOMAS_FIJOS), ...Object.values(BIOMAS_EXTRA)] : BIOMAS;
  todas.forEach((B, bi) => {
    bi = ['bosque', 'pantano', 'cementerio', 'aldea', 'catacumbas', 'castillo'].indexOf(B.id);   // el dibujo de recambio de cada tierra (las nuevas: losas)
    const lista = [];
    for (let v = 0; v < 2; v++) {
      const c = lienzo(w * k, h * k), x = c.getContext('2d'); x.scale(k, k);
      const r = azarSemilla(31 + bi * 17 + v * 7);
      x.fillStyle = B.veta; x.fillRect(0, 0, w, h);
      const tex = IMG['t-' + B.id];
      if (tex) {   // el suelo pintado por Yoshi, repetido (1 píxel del dibujo = 1 píxel de la pantalla pequeña)
        x.setTransform(k / ARTE, 0, 0, k / ARTE, 0, 0); x.imageSmoothingEnabled = false;   // 1 píxel del dibujo = ARTE unidades… ampliado a entero en el canvas
        const cw = c.width / (k / ARTE), chh = c.height / (k / ARTE);
        for (let ty = 0; ty < chh; ty += tex.height) for (let tx = 0; tx < cw; tx += tex.width) x.drawImage(tex, tx + (v ? tex.width / 2 : 0) - tex.width, ty, tex.width, tex.height), x.drawImage(tex, tx + (v ? tex.width / 2 : 0), ty, tex.width, tex.height);
        x.scale(k, k);
      } else if (bi === 0 || bi === 3) {   // tablones
        const n = 6, tw = w / n;
        for (let i = 0; i < n; i++) { x.fillStyle = B.suelo[(i + v) % 2]; x.fillRect(i * tw + 0.6, 0, tw - 1.2, h); x.fillStyle = 'rgba(0,0,0,.18)'; for (let j = 0; j < 4; j++) x.fillRect(i * tw + 2 + r() * (tw - 6), r() * h, 0.8, 6 + r() * 16); x.fillStyle = B.veta; x.beginPath(); x.arc(i * tw + tw / 2, 4, 0.9, 0, 7); x.arc(i * tw + tw / 2, h - 4, 0.9, 0, 7); x.fill(); }
      } else if (bi === 1) {        // tablas sobre el barro, con musgo
        x.fillStyle = '#2a3018'; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 9; i++) { const y = i * h / 9; x.fillStyle = B.suelo[(i + v) % 2]; x.fillRect(2 + r() * 4, y + 1, w - 8 - r() * 6, h / 9 - 2); }
        for (let i = 0; i < 40; i++) { x.fillStyle = r() < 0.5 ? '#5f7a2e' : '#7d9a3a'; x.fillRect(r() * w, r() * h, 2 + r() * 3, 1.5); }
      } else {                      // losas de piedra / ladrillo / alfombra
        const fil = bi === 4 ? 10 : 6, col = bi === 4 ? 6 : 4, cw = w / col, ch = h / fil;
        for (let f = 0; f < fil; f++) for (let cc = 0; cc < col + 1; cc++) {
          const off = f % 2 ? cw / 2 : 0;
          x.fillStyle = B.suelo[(f + cc + v) % 2]; x.globalAlpha = 0.85 + r() * 0.15;
          x.fillRect(cc * cw - off + 0.8, f * ch + 0.8, cw - 1.6, ch - 1.6);
        }
        x.globalAlpha = 1;
        if (bi === 5) { x.fillStyle = '#7a1420'; x.fillRect(w * 0.3, 0, w * 0.4, h); x.fillStyle = '#c9a24a'; x.fillRect(w * 0.3, 0, 1.5, h); x.fillRect(w * 0.7 - 1.5, 0, 1.5, h); }
        if (bi === 2) for (let i = 0; i < 25; i++) { x.fillStyle = '#3d5a2a'; x.fillRect(r() * w, r() * h, 2, 1); }
      }
      // grietas y borde
      x.strokeStyle = 'rgba(10,4,2,.5)'; x.lineWidth = 0.8;
      for (let j = 0; j < 3; j++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let s = 0; s < 4; s++) { px += (r() - 0.5) * 18; py += (r() - 0.5) * 18; x.lineTo(px, py); } x.stroke(); }
      x.strokeStyle = '#120805'; x.lineWidth = 2; x.strokeRect(1, 1, w - 2, h - 2);
      lista.push(c);
    }
    SUELOS[B.id] = lista;
  });
  preparaAdornos();
}

// --- adornos: pequeños dibujos con contorno grueso ---
function preparaAdornos() {
  const t = (x, c) => { x.lineWidth = 1.2; x.strokeStyle = '#120808'; x.lineJoin = 'round'; x.fillStyle = c; x.fill(); x.stroke(); };
  const A = {
    arbol: [18, 26, (x, w, h) => { x.beginPath(); x.moveTo(w * 0.45, h); x.lineTo(w * 0.5, h * 0.3); x.lineTo(w * 0.2, h * 0.1); x.moveTo(w * 0.5, h * 0.45); x.lineTo(w * 0.85, h * 0.2); x.moveTo(w * 0.48, h * 0.3); x.lineTo(w * 0.6, h * 0.02); x.lineWidth = 3.4; x.strokeStyle = '#120808'; x.stroke(); x.lineWidth = 2; x.strokeStyle = '#4a3020'; x.stroke(); }],
    seta: [10, 10, (x, w, h) => { x.fillStyle = '#e8dcc0'; x.fillRect(w * 0.4, h * 0.45, w * 0.2, h * 0.5); x.beginPath(); x.ellipse(w / 2, h * 0.45, w * 0.45, h * 0.32, 0, Math.PI, 0); t(x, '#c0302f'); x.fillStyle = '#fff'; x.fillRect(w * 0.3, h * 0.25, 1.5, 1.5); x.fillRect(w * 0.6, h * 0.2, 1.5, 1.5); }],
    tocon: [14, 9, (x, w, h) => { x.beginPath(); x.roundRect(1, h * 0.3, w - 2, h * 0.65, 2); t(x, '#5a3a22'); x.beginPath(); x.ellipse(w / 2, h * 0.32, w * 0.44, h * 0.22, 0, 0, 7); t(x, '#a07a4a'); }],
    cuervo: [12, 10, (x, w, h) => { x.beginPath(); x.ellipse(w * 0.45, h * 0.6, w * 0.32, h * 0.3, 0, 0, 7); t(x, '#1a1420'); x.beginPath(); x.arc(w * 0.72, h * 0.35, w * 0.16, 0, 7); t(x, '#1a1420'); x.fillStyle = '#e8a42a'; x.fillRect(w * 0.84, h * 0.33, w * 0.16, 1.4); x.fillStyle = '#ff2d2d'; x.fillRect(w * 0.74, h * 0.3, 1.2, 1.2); }],
    calabaza: [12, 10, (x, w, h) => { x.beginPath(); x.ellipse(w / 2, h * 0.6, w * 0.45, h * 0.38, 0, 0, 7); t(x, '#e8742a'); x.fillStyle = '#3a1d00'; x.fillRect(w * 0.3, h * 0.5, 2, 2); x.fillRect(w * 0.6, h * 0.5, 2, 2); x.fillRect(w * 0.35, h * 0.72, w * 0.3, 1.4); x.fillStyle = '#3f6b2a'; x.fillRect(w * 0.46, h * 0.12, 2, h * 0.14); }],
    junco: [10, 18, (x, w, h) => { for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(w * (0.2 + i * 0.2), h); x.quadraticCurveTo(w * (0.1 + i * 0.25), h * 0.4, w * (0.15 + i * 0.22), h * 0.05); x.lineWidth = 1.6; x.strokeStyle = '#5f7a2e'; x.stroke(); } x.fillStyle = '#5a3418'; x.fillRect(w * 0.12, h * 0.05, 2.4, 5); }],
    charca: [20, 8, (x, w, h) => { x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.48, h * 0.42, 0, 0, 7); t(x, '#2f4a3a'); x.fillStyle = 'rgba(180,255,200,.3)'; x.fillRect(w * 0.3, h * 0.35, w * 0.2, 1); }],
    rana: [9, 7, (x, w, h) => { x.beginPath(); x.ellipse(w / 2, h * 0.6, w * 0.45, h * 0.38, 0, 0, 7); t(x, '#5f9a2e'); x.fillStyle = '#ffd34d'; x.fillRect(w * 0.25, h * 0.25, 1.6, 1.6); x.fillRect(w * 0.62, h * 0.25, 1.6, 1.6); }],
    lapida: [12, 15, (x, w, h) => { x.beginPath(); x.moveTo(1, h); x.lineTo(1, h * 0.35); x.arc(w / 2, h * 0.35, w / 2 - 1, Math.PI, 0); x.lineTo(w - 1, h); x.closePath(); t(x, '#7a7a84'); x.fillStyle = '#3a3a44'; x.fillRect(w * 0.42, h * 0.3, w * 0.16, h * 0.4); x.fillRect(w * 0.28, h * 0.42, w * 0.44, h * 0.1); }],
    cruz: [10, 16, (x, w, h) => { x.beginPath(); x.rect(w * 0.38, h * 0.05, w * 0.24, h * 0.95); x.rect(w * 0.08, h * 0.28, w * 0.84, h * 0.18); t(x, '#5a4a3a'); }],
    vela: [6, 12, (x, w, h) => { x.beginPath(); x.rect(w * 0.25, h * 0.4, w * 0.5, h * 0.6); t(x, '#efe4c4'); x.beginPath(); x.ellipse(w / 2, h * 0.25, w * 0.22, h * 0.16, 0, 0, 7); x.fillStyle = '#ffb04d'; x.fill(); x.fillStyle = '#fff2a8'; x.fillRect(w * 0.42, h * 0.2, w * 0.16, h * 0.1); }],
    huesos: [14, 8, (x, w, h) => { x.lineCap = 'round'; x.strokeStyle = '#120808'; x.lineWidth = 3; x.beginPath(); x.moveTo(2, h - 2); x.lineTo(w - 2, 2); x.moveTo(2, 2); x.lineTo(w - 2, h - 2); x.stroke(); x.strokeStyle = '#efe4c4'; x.lineWidth = 1.6; x.stroke(); }],
    calavera: [10, 10, (x, w, h) => { x.beginPath(); x.arc(w / 2, h * 0.45, w * 0.42, 0, 7); t(x, '#efe4c4'); x.fillStyle = '#120808'; x.fillRect(w * 0.25, h * 0.38, 2, 2); x.fillRect(w * 0.58, h * 0.38, 2, 2); x.fillRect(w * 0.35, h * 0.78, w * 0.3, 1.2); }],
    antorcha: [6, 16, (x, w, h) => { x.fillStyle = '#4a3020'; x.fillRect(w * 0.35, h * 0.35, w * 0.3, h * 0.65); x.beginPath(); x.ellipse(w / 2, h * 0.22, w * 0.4, h * 0.2, 0, 0, 7); x.fillStyle = '#ff7a2a'; x.fill(); x.fillStyle = '#ffd34d'; x.fillRect(w * 0.38, h * 0.18, w * 0.24, h * 0.12); }],
    cadena: [6, 18, (x, w, h) => { for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(w / 2, 2 + i * 3.5, w * 0.35, 2, 0, 0, 7); x.lineWidth = 1.2; x.strokeStyle = '#8a8a94'; x.stroke(); } }],
    barril: [11, 13, (x, w, h) => { x.beginPath(); x.roundRect(1, 1, w - 2, h - 2, 3); t(x, '#7a4a26'); x.fillStyle = '#3a3a44'; x.fillRect(1, h * 0.25, w - 2, 1.4); x.fillRect(1, h * 0.7, w - 2, 1.4); }],
    farol: [8, 22, (x, w, h) => { x.fillStyle = '#1a1420'; x.fillRect(w * 0.42, h * 0.3, w * 0.16, h * 0.7); x.beginPath(); x.rect(w * 0.15, h * 0.05, w * 0.7, h * 0.28); t(x, '#ffd34d'); }],
    carro: [20, 12, (x, w, h) => { x.beginPath(); x.rect(2, 1, w - 4, h * 0.55); t(x, '#6b4a2c'); x.beginPath(); x.arc(w * 0.25, h * 0.75, h * 0.24, 0, 7); t(x, '#3a2414'); x.beginPath(); x.arc(w * 0.75, h * 0.75, h * 0.24, 0, 7); t(x, '#3a2414'); }],
    pozo: [14, 13, (x, w, h) => { x.beginPath(); x.roundRect(1, h * 0.45, w - 2, h * 0.5, 2); t(x, '#7a7a84'); x.beginPath(); x.ellipse(w / 2, h * 0.47, w * 0.4, h * 0.12, 0, 0, 7); x.fillStyle = '#05060a'; x.fill(); x.fillStyle = '#4a3020'; x.fillRect(2, 1, 1.6, h * 0.45); x.fillRect(w - 3.6, 1, 1.6, h * 0.45); x.fillRect(2, 1, w - 4, 1.6); }],
    armadura: [11, 20, (x, w, h) => { x.beginPath(); x.arc(w / 2, h * 0.16, w * 0.28, 0, 7); t(x, '#9aa0a8'); x.beginPath(); x.rect(w * 0.18, h * 0.3, w * 0.64, h * 0.4); t(x, '#8a9098'); x.beginPath(); x.rect(w * 0.25, h * 0.7, w * 0.18, h * 0.3); x.rect(w * 0.57, h * 0.7, w * 0.18, h * 0.3); t(x, '#7a8088'); x.fillStyle = '#120808'; x.fillRect(w * 0.3, h * 0.14, w * 0.4, 1.2); }],
    estandarte: [10, 22, (x, w, h) => { x.fillStyle = '#4a3020'; x.fillRect(1, 0, 1.6, h); x.beginPath(); x.moveTo(2.6, 2); x.lineTo(w - 1, 2); x.lineTo(w - 1, h * 0.75); x.lineTo((w + 2.6) / 2, h * 0.6); x.lineTo(2.6, h * 0.75); x.closePath(); t(x, '#8a1e22'); x.fillStyle = '#ffd34d'; x.beginPath(); x.arc((w + 2.6) / 2, h * 0.3, 2, 0, 7); x.fill(); }],
    estatua: [12, 18, (x, w, h) => { x.beginPath(); x.rect(1, h * 0.75, w - 2, h * 0.25); t(x, '#6e6e78'); x.beginPath(); x.ellipse(w / 2, h * 0.58, w * 0.32, h * 0.18, 0, 0, 7); t(x, '#8a8a94'); x.beginPath(); x.moveTo(w * 0.6, h * 0.5); x.quadraticCurveTo(w * 0.75, h * 0.2, w * 0.6, h * 0.08); x.lineWidth = 3; x.strokeStyle = '#8a8a94'; x.stroke(); x.fillStyle = '#e8a42a'; x.fillRect(w * 0.6, h * 0.06, w * 0.25, 1.6); }],
  };
  for (const n in A) hazSprite('ad-' + n, A[n][0], A[n][1], A[n][2]);
  for (const n of ADORNOS_PNG) if (!A[n] && IMG['a-' + n]) hazSprite('ad-' + n, 1, 1, () => {});   // los de las tierras nuevas: solo pixel art de Yoshi
}

// los adornos de cada casilla (siempre los mismos): 2 o 3, pegados a los bordes para no estorbar
const ADORNOS = [];
function preparaAdornosCasillas() {
  ADORNOS.length = 0;
  for (let t = 2; t < CFG.jardin; t++) {
    const B = biomaDe(t), r = azarSemilla(t * 131 + 7), n = 2 + (r() < 0.45 ? 1 : 0), w = anchoDe(t), lista = [];
    for (let i = 0; i < n; i++) {
      const lado = i % 2 ? 1 : -1, nombre = B.adornos[(r() * B.adornos.length) | 0];
      lista.push({ n: 'ad-' + nombre, x: centroX(t) + lado * (w / 2 - 9 - r() * 10), y: -(t - 1) * TH - 12 - r() * (TH - 30), f: r() < 0.5, vela: nombre === 'vela' || nombre === 'antorcha' || nombre === 'farol' });
    }
    ADORNOS[t] = lista;
  }
}
function pintaAdornos(t) {
  const L = ADORNOS[t]; if (!L) return;
  for (const a of L) {
    if (a.y > JUEGO.yD - 4) continue;
    if (a.vela) { G.globalAlpha = 0.22 + Math.sin(JUEGO.t * 9 + a.x) * 0.06; pinta('luz', a.x, a.y - 4, false, false, 0.35); G.globalAlpha = 1; }
    pinta(a.n, a.x, a.y, a.f);
  }
}

// al entrar en una tierra nueva, su nombre
function vigilaBioma() {
  const J = JUEGO, i = indiceBioma(J.casilla);
  if (J.bioma === undefined || i <= J.bioma) { if (J.bioma === undefined) J.bioma = i; return; }
  J.bioma = i;
  if (!J.avisos.length) { aviso(tr(BIOMAS[i].nombre), BIOMAS[i].niebla, 2); aviso2(tr('Casilla {n}', { n: BIOMAS[i].desde })); }
  SONIDO.casilla();
}

;
// Fans of Goose · Mejoras: las cuatro armas, las ocho pasivas, las cuatro evoluciones (arma al máximo + su pasiva = carta dorada)
// y cómo se reparten las cartas al subir de nivel o al abrir un cofre. Las cifras de cada arma por nivel están en NIV_* de js/armas.js.
'use strict';

const ARMAS = {
  latigo: { nombre: 'Látigo de junco', icono: 'latigo', color: '#c98a3d',
    niveles: ['Un latigazo delante que empuja a las ocas.', 'Más daño y más alcance.', 'También azota hacia atrás.', 'Más rápido y más daño.', 'Latigazos enormes que lo barren todo.'],
    evo: { pasiva: 'fuerza', nombre: 'Látigo del Pozo', desc: 'Un círculo entero de latigazos dobles. Nada se acerca.' } },
  plumas: { nombre: 'Cuchillas de pluma', icono: 'cuchilla', color: '#e8eefc',
    niveles: ['Dos plumas afiladas giran a tu alrededor.', 'Una pluma más.', 'Giran más deprisa y más lejos.', 'Una pluma más y más daño.', 'Cinco plumas, rapidísimas.'],
    evo: { pasiva: 'prisa', nombre: 'Tornado de plumas', desc: 'Ocho plumas de fuego que se abren y se cierran. Cuanto más corres, más pegan.' } },
  huevo: { nombre: 'Huevos podridos', icono: 'huevo', color: '#b9d36b',
    niveles: ['Lanza un huevo que explota y deja un charco tóxico.', 'Explosión más grande.', 'Dos huevos a la vez.', 'Charcos que duran más y pican más.', 'Tres huevos, explosiones enormes.'],
    evo: { pasiva: 'area', nombre: 'Huevo del Kraken', desc: 'Cada explosión suelta cuatro huevos más pequeños.' } },
  dados: { nombre: 'Dados cargados', icono: 'dado6', color: '#f1e6c8',
    niveles: ['Un dado que rebota de oca en oca.', 'Rebota una vez más.', 'Al golpear suelta metralla.', 'Dos dados a la vez.', 'Rebotes sin fin y más metralla.'],
    evo: { pasiva: 'suerte', nombre: 'Dados del Destino', desc: 'Cada golpe es un seis: críticos seguros y metralla en estrella.' } },
};
const PASIVAS = {
  fuerza: { nombre: 'Fuerza bruta', desc: '+12 % de daño.', icono: 'fuerza' },
  prisa:  { nombre: 'Patas ligeras', desc: '+9 % de velocidad.', icono: 'prisa' },
  area:   { nombre: 'Tamaño oca', desc: '+12 % de área de las armas.', icono: 'area' },
  suerte: { nombre: 'Trébol de la Oca', desc: '+7 % de golpe crítico.', icono: 'suerte' },
  iman:   { nombre: 'Imán de plumas', desc: 'Recoges plumas desde más lejos.', icono: 'iman' },
  vida:   { nombre: 'Corazón de pato', desc: '+20 de vida máxima y te cura.', icono: 'vida' },
  plumon: { nombre: 'Plumón', desc: 'Recuperas vida poco a poco.', icono: 'plumon' },
  cadencia: { nombre: 'Prisa de pico', desc: 'Las armas atacan un 8 % más a menudo.', icono: 'cadencia' },
};
const MAX_NIVEL = 5, MAX_ARMAS = 4, MAX_PASIVAS = 6;

// lo que valen las pasivas (y la tienda) para la partida en curso
function calculaStats() {
  const J = JUEGO, p = id => J.pasivas[id] || 0, m = nivelMejora;
  J.st = {
    dano: (1 + p('fuerza') * 0.12 + m('fuerza') * 0.06),
    vel: CFG.jugador.velocidad * (1 + p('prisa') * 0.09 + m('prisa') * 0.04),
    area: 1 + p('area') * 0.12,
    crit: 0.05 + p('suerte') * 0.07,
    iman: CFG.jugador.iman * (1 + p('iman') * 0.3 + m('iman') * 0.15),
    vidaMax: CFG.jugador.vida + p('vida') * 20 + m('vida') * 12,
    regen: p('plumon') * 0.45,
    cd: 1 / (1 + p('cadencia') * 0.08),
    monedas: 1 + m('codicia') * 0.15,
  };
  poderPersonaje(J.st);
  // las mejoras nuevas de la tienda
  J.st.armadura = m('coraza') * 0.05; J.st.regen += m('regen') * 0.12; J.st.crit += m('critico') * 0.03;
  J.st.plumas = (J.st.plumas || 1) * (1 + m('sabio') * 0.06) * ((J.mod && J.mod.xpRiesgo) || 1);   // el Libro de la Oca y la Maldición o la Horda
  statsNuevas(J.st);   // las pasivas nuevas (js/armas3.js)
  if (J.mod) { J.st.vidaMax *= J.mod.tuVida; J.st.regen *= J.mod.cura; }   // la Noche 10 y la de Sin piedad (js/noches.js)
}

// --- las cartas ---
function cartaArma(id) {
  const a = JUEGO.armas[id], n = a ? a.nivel : 0, A = ARMAS[id];
  return { clase: 'arma', id, nivel: n + 1, nombre: A.nombre, desc: A.niveles[n], icono: A.icono, color: A.color, nueva: !a };
}
function cartaPasiva(id) {
  const n = JUEGO.pasivas[id] || 0, P = PASIVAS[id];
  return { clase: 'pasiva', id, nivel: n + 1, nombre: P.nombre, desc: P.desc, icono: P.icono, color: '#7fd1ff', nueva: !n };
}
function evolucionesListas() {
  const out = [];
  for (const id in JUEGO.armas) { if (!ARMAS[id]) continue; const a = JUEGO.armas[id], E = ARMAS[id].evo; if (!a.evo && a.nivel >= MAX_NIVEL && JUEGO.pasivas[E.pasiva]) out.push({ clase: 'evo', id, nivel: 0, nombre: E.nombre, desc: E.desc, icono: ARMAS[id].icono, color: '#ffd34d', nueva: true }); }
  return out;
}
function cartasPosibles() {
  const J = JUEGO, out = [];
  const nArmas = Object.keys(J.armas).filter(k => ARMAS[k]).length, nPas = Object.keys(J.pasivas).length;
  for (const id in ARMAS) { const a = J.armas[id]; if ((!a && !armaAbierta(id)) || desterrada(id)) continue; if (a ? a.nivel < MAX_NIVEL : nArmas < MAX_ARMAS) out.push(cartaArma(id)); }
  for (const id in PASIVAS) { const n = J.pasivas[id] || 0; if (desterrada(id)) continue; if (n ? n < MAX_NIVEL : nPas < MAX_PASIVAS) out.push(cartaPasiva(id)); }
  return out;
}
// tres (o cuatro con suerte) cartas distintas; las evoluciones listas salen siempre primero
function reparteCartas() {
  const evo = evolucionesListas(), resto = shuffle(cartasPosibles());
  // las armas que ya llevas salen algo más a menudo que las nuevas (así suben de nivel y llegan a evolucionar)
  resto.sort((a, b) => (b.nueva ? 0 : 1) * 0.6 + Math.random() - ((a.nueva ? 0 : 1) * 0.6 + Math.random()));
  const n = Math.random() < JUEGO.st.crit * 0.6 + (JUEGO.st.cartas4 || 0) ? 4 : 3;
  const cartas = evo.concat(resto).slice(0, n);
  while (cartas.length < 3) cartas.push(cartas.length % 2 ? { clase: 'monedas', id: 'monedas', nombre: 'Bolsa de monedas', desc: '+25 monedas.', icono: 'moneda', color: '#ffcf33' } : { clase: 'pollo', id: 'pollo', nombre: 'Oca asada', desc: 'Te cura 50 de vida.', icono: 'pollo', color: '#ff9b6b' });
  return cartas;
}

function aplicaCarta(c) {
  const J = JUEGO;
  if (c.clase === 'arma') { if (!J.armas[c.id]) J.armas[c.id] = { nivel: 0, evo: false, t: 0.3, ang: 0, lado: 1 }; J.armas[c.id].nivel++; }
  else if (c.clase === 'pasiva') { J.pasivas[c.id] = (J.pasivas[c.id] || 0) + 1; if (c.id === 'vida') J.vida += 20; }
  else if (c.clase === 'evo') { J.armas[c.id].evo = true; destella('#ffd34d', 0.8); anillo(J.yo.x, J.yo.y, 120, '#ffd34d', 0.7, 5); SONIDO.evolucion(); }
  else if (c.clase === 'monedas') { J.monedasPartida += 25; }
  else if (c.clase === 'pollo') { J.vida += 50; }
  calculaStats(); J.vida = Math.min(J.vida, J.st.vidaMax);
}

;
// Fans of Goose · Los personajes (el mismo viajero con la capa de otro color, cada uno con su arma de salida y su poder: cuatro de
// salida y dos que se ganan con desafíos) y el selector (antes de cada partida, con la Noche) y
// cómo se dibuja el héroe EN CAPAS: el cuerpo (con la capa) tiene su dibujo mirando a cada lado (el de la izquierda lleva el puño
// en la misma mano que el de la derecha: img/c-*-izq.png); el farolillo es otro dibujo aparte que NUNCA se voltea y va colgado
// de ese puño (MANOS). Así el farol no cambia de mano al girarse.
'use strict';

const PERSONAJES = [
  { id: 'rojo', capa: '', color: '#d0342c', nombre: 'El Caminante', arma: 'latigo', poder: 'Corazón de viajero: +25 de vida máxima.' },
  { id: 'verde', capa: 'verde', color: '#3fbf4a', nombre: 'La Druida', arma: 'huevo', poder: 'Savia: recupera vida poco a poco y sus charcos duran la mitad más.' },
  { id: 'azul', capa: 'azul', color: '#3f8ee8', nombre: 'El Plumista', arma: 'plumas', poder: 'Pies de pluma: un 15 % más rápido.' },
  { id: 'amarillo', capa: 'amarillo', color: '#ffc93d', nombre: 'La Tahúr', arma: 'dados', poder: 'Suerte de tahúr: +10 % de crítico y el dado bendito llega antes.' },
  { id: 'negro', capa: 'negro', color: '#8a7a9a', nombre: 'El Sepulturero', arma: 'campana', poder: 'Pala vieja: las ocas le dan un 25 % más de plumas.' },
  { id: 'blanco', capa: 'blanco', color: '#efe4c4', nombre: 'La Peregrina', arma: 'tirachinas', poder: 'Fe de peregrina: +1 «Volver a tirar» y un 20 % más de monedas.' },
];
const personaje = () => { const p = PERSONAJES.find(x => x.id === SAVE.personaje); return p && personajeAbierto(p.id) ? p : PERSONAJES[0]; };

// lo que suma cada uno a las cifras de la partida (lo llama calculaStats)
function poderPersonaje(st) {
  const p = JUEGO.pers || personaje();
  st.charco = 1; st.barra = 1;
  if (p.id === 'rojo') st.vidaMax += 25;
  else if (p.id === 'verde') { st.regen += 0.6; st.charco = 1.5; }
  else if (p.id === 'azul') st.vel *= 1.15;
  else if (p.id === 'amarillo') { st.crit += 0.1; st.barra = 0.6; }
  else if (p.id === 'negro') st.plumas = 1.25;
  else if (p.id === 'blanco') st.monedas += 0.2;   // se suma, como todos los extras de monedas
}
const plumasDado = () => CFG.impulso.lleno * ((JUEGO.st && JUEGO.st.barra) || 1);

// --- el héroe en capas ---
// la mano (donde va el asa del farolillo) en cada pose, en píxeles desde el centro del dibujo mirando a la derecha
const MANOS = { 'c-cuerpo': [17.8, 1.9], 'c-paso': [18.2, 3.5], 'c-golpe': [19.5, 1.4], 'c-cuerpo-izq': [7.8, 7.9], 'c-paso-izq': [3.2, 6.5], 'c-golpe-izq': [5.5, 7.4] };
const capasListas = () => !!(SPR['c-cuerpo'] && SPR['c-farol']);

// dibuja al héroe: pose = 'c-cuerpo' | 'c-paso' | 'c-golpe'; dir = 1 (derecha) o -1 (izquierda); balanceo del farolillo en radianes
function pintaHeroeCapas(x, y, pose, dir, capa, esc, alfa, blanco, balanceo, conAspecto) {   // conAspecto: con la capa y el farol comprados (js/aspecto.js)
  const lado = dir < 0 ? '-izq' : '', nombre = (capa ? pose + '-' + capa : pose) + lado, body = SPR[nombre] || SPR[pose + lado] || SPR[pose];
  if (!body) return;
  const m = MANOS[pose + lado] || MANOS[pose] || MANOS['c-cuerpo'];
  // 1. el cuerpo: su dibujo de cada lado (nunca se voltea por código)
  if (alfa !== 1) G.globalAlpha = alfa;
  const w = body.w * esc, h = body.h * esc;
  G.drawImage(conAspecto ? cuerpoConAspecto(pose, lado, body, blanco) : blanco ? body.b : body.n, x - w / 2, y - h / 2, w, h);
  // 2. el farolillo: colgado del puño de ese dibujo, que está siempre en la misma mano
  const f = SPR['c-farol'], hx = x + (m[0] / ARTE) * esc, hy = y + (m[1] / ARTE) * esc;   // MANOS va en píxeles del dibujo (ARTE por unidad), no del canvas
  G.save(); G.translate(hx, hy); G.rotate(balanceo || 0);
  const fw = f.w * esc, fh = f.h * esc;
  G.drawImage(conAspecto ? farolConAspecto(f, blanco) : blanco ? f.b : f.n, -fw / 2, -1, fw, fh);
  G.restore();
  if (alfa !== 1) G.globalAlpha = 1;
  return [hx, hy + fh / 2];
}
// para las pantallas (selector, sala): el héroe quieto con la capa de un color
function pintaHeroeQuieto(x, y, capa, esc, dir = 1) {
  if (capasListas()) pintaHeroeCapas(x, y, 'c-cuerpo', dir, capa, esc, 1, false, Math.sin(performance.now() / 500) * 0.08);
  else pinta('heroe', x, y, false, false, esc);
}

// --- el selector de personaje (antes de cada partida): seis tarjetas, la ficha del elegido y la Noche ---
let ELIGE_T = 0;
function abreSelector(despues) { JUEGO.modo = 'elige'; JUEGO.trasElegir = despues || null; ELIGE_T = 0; }
function pintaSelector(dt) {
  const W = PAN.W, H = PAN.H; ELIGE_T += dt;
  G.drawImage(FONDO, 0, 0, W, H); oscurece(0.35);
  texto2(tr('ELIGE PERSONAJE'), W / 2, 22, 14, '#ffd34d', 'center', FUENTE_G, 400, 0.2);
  const sel = personaje(), cw = (W - 28) / 3, ch = 62;
  PERSONAJES.forEach((p, i) => {
    const x = 8 + (i % 3) * (cw + 6), y = 34 + Math.floor(i / 3) * (ch + 6), elegido = p.id === sel.id, abierto = personajeAbierto(p.id);
    const k = Math.max(0, Math.min(1, ELIGE_T * 5 - i * 0.3)), e = 1 - (1 - k) ** 3, yy = y + (1 - e) * 16;
    G.globalAlpha = e;
    if (elegido) { G.globalAlpha = e * (0.4 + Math.sin(ELIGE_T * 5) * 0.2); caja(x - 2, yy - 2, cw + 4, ch + 4, 9, p.color, null); G.globalAlpha = e; }
    caja(x, yy, cw, ch, 7, elegido ? '#3a2214' : '#2a1610', abierto ? p.color : '#4a3020', elegido ? 2.2 : 1.2);
    G.globalAlpha = e * 0.3; disco(x + cw / 2, yy + 40, 16, 4, p.color); G.globalAlpha = e * (abierto ? 1 : 0.35);
    pintaHeroeQuieto(x + cw / 2, yy + 24 + (elegido ? Math.sin(ELIGE_T * 6) * 1.2 : 0), p.capa, 1);
    G.globalAlpha = e;
    if (!abierto) { G.fillStyle = '#120808'; G.fillRect(x + cw / 2 - 5, yy + 20, 10, 8); G.fillStyle = '#c9b98a'; G.fillRect(x + cw / 2 - 4, yy + 21, 8, 6); arcoPixel(x + cw / 2, yy + 20, 3, Math.PI, 6.283, 1.4, '#c9b98a'); }
    texto2(tr(p.nombre), x + cw / 2, yy + 53, 5.5, abierto ? p.color : '#6e4426', 'center');
    G.globalAlpha = 1;
    BOTONES.push({ x, y, w: cw, h: ch, accion: () => { if (!abierto) { const d = desafioDe('personaje', p.id); toast(tr('Para jugar con él: {t}', { t: tr(d.txt) })); SONIDO.dadoMalo(); return; } SAVE.personaje = p.id; guarda(); SONIDO.elige(false); } });
  });
  // la ficha del elegido: su arma y su poder
  const fy = 34 + 2 * (ch + 6) + 2;
  caja(8, fy, W - 16, 42, 7, '#24120c', sel.color, 1.4);
  icono(ARMAS[sel.arma].icono, 20, fy + 12, 8);
  texto2(tr(sel.nombre) + ' · ' + tr(ARMAS[sel.arma].nombre), 30, fy + 12.5, 6.5, sel.color, 'left');
  parrafo(tr(sel.poder), 14, fy + 24, W - 28, 5.5, '#c9b98a');
  texto2(tr('Mejoras propias: {a}/{b}', { a: propiasDe(sel.id), b: propiasMax() }), W - 14, fy + 12.5, 5.5, '#ffd34d', 'right');   // las suyas de la tienda (js/tienda.js)
  // la noche (solo en partida normal: con amigos se juega la Noche 1)
  let yb = fy + 48;
  if (!JUEGO.trasElegir) {
    const n = pintaSelectorNoche(8, yb, W - 16);
    if (n > 1) parrafo(reglaNoche(n), 12, yb + 32, W - 24, 5.5, '#ff8a6b');
  }
  boton(30, H - 62, W - 60, 28, tr('¡A JUGAR!'), '#e8742a', () => { SONIDO.boton(); const f = JUEGO.trasElegir; JUEGO.trasElegir = null; if (f) f(); else nuevaPartida(); }, 13);
  boton(30, H - 30, W - 60, 22, tr('VOLVER'), '#2f74c0', () => { SONIDO.boton(); JUEGO.modo = 'portada'; }, 9);
}

;
// Fans of Goose · EL ASPECTO: capas y farolillos de colores que se compran en la tienda (pestaña ASPECTO) y solo cambian cómo se ve el
// héroe en la partida. No hay dibujos nuevos: se repinta el pixel art de Yoshi cambiando el tono de sus píxeles (la capa roja o la
// llama amarilla del farol) y se guarda hecho, así sigue siendo pixel art del mismo tamaño. Las cifras están en CFG.aspecto.
'use strict';

CFG.aspecto = {
  capas: [
    { id: 'fuego',   nombre: 'Capa de brasas',    tono: 18,  sat: 1.2, luz: 1.35, coste: 150 },
    { id: 'rosa',    nombre: 'Capa de feria',     tono: 330, sat: 0.9, luz: 1.25, coste: 150 },
    { id: 'morada',  nombre: 'Capa de la Parca',  tono: 275, sat: 0.8, luz: 1.0,  coste: 200 },
    { id: 'noche',   nombre: 'Capa de medianoche', tono: 225, sat: 0.7, luz: 0.7, coste: 200 },
    { id: 'dorada',  nombre: 'Capa dorada',       tono: 44,  sat: 1.3, luz: 1.75, coste: 400 },
    { id: 'camino',  nombre: 'Capa del Camino',   tono: 160, sat: 1.1, luz: 1.2,  pase: true },   // solo del Pase (js/pase.js)
    { id: 'real',    nombre: 'Capa real',         tono: 52,  sat: 1.5, luz: 1.4,  pack: true },   // solo del Pack de bienvenida (js/monetiza.js)
  ],
  luces: [
    { id: 'azul',    nombre: 'Llama fría',      tono: 195, coste: 120 },
    { id: 'verde',   nombre: 'Fuego fatuo',     tono: 120, coste: 120 },
    { id: 'rosa',    nombre: 'Llama de feria',  tono: 320, coste: 120 },
    { id: 'morada',  nombre: 'Llama de difunto', tono: 270, coste: 180 },
    { id: 'camino',  nombre: 'Llama del Camino', tono: 160, pase: true },
    { id: 'sol',     nombre: 'Llama de sol',     tono: 48,  huevos: 150 },   // se paga con huevos de oro
  ],
};
// lo comprado y lo puesto: SAVE.aspecto = { capas: { fuego: 1 }, luces: {}, capa: 'fuego', luz: '' }
const aspecto = () => { if (!SAVE.aspecto) SAVE.aspecto = { capas: {}, luces: {}, capa: '', luz: '' }; return SAVE.aspecto; };
const capaDe = id => CFG.aspecto.capas.find(c => c.id === id);
const luzDe = id => CFG.aspecto.luces.find(c => c.id === id);

// --- repintar un sprite cambiando el tono de unos píxeles (se hace una vez por sprite y color) ---
const REPINTADOS = new WeakMap();   // lienzo de origen -> Map(clave -> lienzo repintado); al cambiar el tamaño de pantalla se rehace solo
function rgbAHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l];
}
function hslARgb(h, s, l) {
  const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}
// toca: (h, s, l) -> ¿es de la parte a repintar?  pon: (h, s, l) -> [h, s, l] nuevo
function repinta(origen, clave, toca, pon) {
  let M = REPINTADOS.get(origen); if (!M) { M = new Map(); REPINTADOS.set(origen, M); }
  let c = M.get(clave); if (c) return c;
  c = lienzo(origen.width, origen.height); const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(origen, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 8) continue;
    const [h, s, l] = rgbAHsl(p[i], p[i + 1], p[i + 2]);
    if (!toca(h, s, l)) continue;
    const [h2, s2, l2] = pon(h, s, l), [r, g, b] = hslARgb(h2, Math.max(0, Math.min(1, s2)), Math.max(0, Math.min(1, l2)));
    p[i] = r; p[i + 1] = g; p[i + 2] = b;
  }
  x.putImageData(d, 0, 0); M.set(clave, c); return c;
}
// la capa roja del héroe: tonos rojos y saturados (la piel, más anaranjada y clara, no se toca)
const esCapaRoja = (h, s, l) => (h < 12 || h > 335) && s > 0.28 && l < 0.62;
function lienzoCapa(origen, C) { return repinta(origen, 'capa-' + C.id, esCapaRoja, (h, s, l) => [C.tono, s * C.sat, l * C.luz]); }
// la llama y el brillo del farol: amarillos y naranjas claros
const esLlama = (h, s, l) => h >= 28 && h <= 68 && s > 0.45 && l > 0.42;
function lienzoLuz(origen, L) { return repinta(origen, 'luz-' + L.id, esLlama, (h, s, l) => [L.tono, s, l]); }

// el cuerpo con la capa comprada (si la hay): se parte del dibujo de la capa roja
function cuerpoConAspecto(pose, lado, body, blanco) {
  const C = capaDe(aspecto().capa), base = SPR[pose + lado] || SPR[pose];
  if (!C || !base || blanco) return blanco ? body.b : body.n;
  return lienzoCapa(base.n, C);
}
function farolConAspecto(f, blanco) {
  const L = luzDe(aspecto().luz);
  if (!L || blanco) return blanco ? f.b : f.n;
  return lienzoLuz(f.n, L);
}
// el brillo del farol, del color de su llama
function pintaLuzFarol(x, y, esc) {
  const S = SPR.luz, L = luzDe(aspecto().luz); if (!S) return;
  if (!L) { pinta('luz', x, y, false, false, esc); return; }
  const w = S.w * esc, h = S.h * esc; G.drawImage(lienzoLuz(S.n, L), x - w / 2, y - h / 2, w, h);
}

// --- la pestaña ASPECTO de la tienda: capas o farolillos, de 2 en 2, con el héroe de muestra ---
let ASPECTO_SEC = 'capas', ASPECTO_PAG = 0;   // la sección y su página (si no caben todas, se pasa con < y >)
function pintaHeroeMuestra(x, y, capa, luz, esc) {
  const A = aspecto(), c0 = A.capa, l0 = A.luz; A.capa = capa; A.luz = luz;
  if (capasListas()) { pintaLuzFarol(x + 6 * esc, y + 4 * esc, 0.35 * esc); pintaHeroeCapas(x, y, 'c-cuerpo', 1, '', esc, 1, false, Math.sin(performance.now() / 500) * 0.08, true); }
  A.capa = c0; A.luz = l0;
}
function pintaAspecto() {
  const W = PAN.W, A = aspecto(), capas = ASPECTO_SEC === 'capas';
  const sec = (x, id, txt) => boton(x, 86, (W - 22) / 2, 18, txt, ASPECTO_SEC === id ? '#3f9a3a' : '#5a3418', () => { SONIDO.boton(); ASPECTO_SEC = id; ASPECTO_PAG = 0; }, 7);
  sec(8, 'capas', tr('CAPAS')); sec(14 + (W - 22) / 2, 'luces', tr('FAROLILLOS'));
  const lista = [{ id: '', nombre: capas ? 'Capa de tu personaje' : 'Llama de siempre', coste: 0 }, ...(capas ? CFG.aspecto.capas : CFG.aspecto.luces)];
  const tuyos = capas ? A.capas : A.luces, puesto = capas ? A.capa : A.luz;
  const H = PAN.H, cw = (W - 22) / 2, ch = 56, filas = Math.max(1, Math.floor((H - 110 - 78) / (ch + 5))), porPag = filas * 2, pags = Math.ceil(lista.length / porPag);
  ASPECTO_PAG = Math.max(0, Math.min(pags - 1, ASPECTO_PAG));
  if (pags > 1) {   // por páginas, como las MEJORAS: nada se mete debajo de VOLVER
    boton(8, H - 70, (W - 22) / 2, 22, '<', ASPECTO_PAG > 0 ? '#e8742a' : '#7a3a22', () => { ASPECTO_PAG = Math.max(0, ASPECTO_PAG - 1); }, 10);
    boton(14 + (W - 22) / 2, H - 70, (W - 22) / 2, 22, '>', ASPECTO_PAG < pags - 1 ? '#e8742a' : '#7a3a22', () => { ASPECTO_PAG = Math.min(pags - 1, ASPECTO_PAG + 1); }, 10);
    texto2(tr('Página {a} de {b}', { a: ASPECTO_PAG + 1, b: pags }), W / 2, H - 76, 7, '#c9b98a');
  }
  lista.slice(ASPECTO_PAG * porPag, ASPECTO_PAG * porPag + porPag).forEach((o, i) => {
    const x = 8 + (i % 2) * (cw + 6), y = 110 + Math.floor(i / 2) * (ch + 5), mio = !o.id || tuyos[o.id], esta = (puesto || '') === o.id;
    caja(x, y, cw, ch, 7, '#2a1610', esta ? '#ffd34d' : '#6e4426', 1.4);
    pintaHeroeMuestra(x + 16, y + 27, capas ? o.id : A.capa, capas ? A.luz : o.id, 0.95);
    parrafo(tr(o.nombre), x + 30, y + 9, cw - 34, 7, '#fff4dc');
    const bx = x + 30, bw = cw - 34, by = y + ch - 20;
    if (esta) texto2(tr('PUESTA'), bx + bw / 2, by + 8, 8, '#ffd34d');
    else if (mio) boton(bx, by, bw, 16, tr('PONER'), '#2f74c0', () => { SONIDO.elige(false); if (capas) A.capa = o.id; else A.luz = o.id; guarda(); }, 7);
    else if (o.pase) texto2(tr('EN EL PASE'), bx + bw / 2, by + 8, 6.5, '#ffd34d');
    else if (o.pack) texto2(tr('EN EL TESORO'), bx + bw / 2, by + 8, 6.5, '#ffd34d');
    else if (o.huevos) { boton(bx, by, bw, 16, '', huevos() >= o.huevos ? '#d99a1a' : '#7a3a22', () => compraAspecto(capas, o), 7); pintaHuevos(bx + bw / 2, by + 8, o.huevos, 7, 'center'); }   // con huevos de oro (js/monetiza.js)
    else boton(bx, by, bw, 16, String(o.coste), SAVE.monedas >= o.coste ? '#3f9a3a' : '#7a3a22', () => compraAspecto(capas, o), 7);
  });
}
function compraAspecto(capas, o) {
  const A = aspecto();
  if (o.pase || o.pack) return;
  if (o.huevos) { if (!gastaHuevos(o.huevos)) return; }
  else if (SAVE.monedas < o.coste) { toast(tr('Te faltan monedas: juega otra partida')); SONIDO.dadoMalo(); return; }
  else SAVE.monedas -= o.coste;
  (capas ? A.capas : A.luces)[o.id] = 1; if (capas) A.capa = o.id; else A.luz = o.id;
  guarda(); SONIDO.elige(false); destella('#ffd34d', 0.25);
}

;
// Fans of Goose · Armas: atacan solas. Látigo (delante, empuja), Cuchillas de pluma (giran alrededor), Huevos podridos (explotan y
// dejan charco) y Dados cargados (rebotan de oca en oca y sueltan metralla). Cada una con sus cifras por nivel (NIV) y su evolución.
'use strict';

const NIV = {
  latigo: { dano: [12, 16, 20, 26, 34], alcance: [40, 46, 50, 54, 62], cd: [1.25, 1.15, 1.05, 0.9, 0.8] },
  plumas: { n: [2, 3, 3, 4, 5], radio: [26, 28, 34, 36, 38], giro: [3.2, 3.4, 4.2, 4.4, 5.2], dano: [7, 9, 10, 13, 16] },
  huevo: { cd: [1.7, 1.6, 1.5, 1.4, 1.2], n: [1, 1, 2, 2, 3], radio: [20, 26, 26, 28, 34], dano: [18, 22, 26, 30, 38], charco: [2, 2, 2.6, 3.4, 3.4], dps: [6, 6, 7, 10, 12] },
  dados: { cd: [1.5, 1.4, 1.3, 1.2, 1.0], n: [1, 1, 1, 2, 2], rebotes: [2, 3, 3, 3, 6], dano: [12, 14, 16, 18, 22], metralla: [0, 0, 2, 2, 3] },
};
const LATIGAZOS = [];   // los trazos que se ven un momento: { x, y, ang, abre, r, t, dur, evo }

const nv = (arma, campo) => NIV[arma][campo][Math.min(MAX_NIVEL, JUEGO.armas[arma].nivel) - 1];
const multiDado = () => (JUEGO.dado.efecto === 6 ? 2 : 1) * (poderRueda('fuerza') ? 1.5 : 1);   // y la Rueda de la fortuna (js/armas4.js)
const multiArea = () => JUEGO.st.area * (JUEGO.dado.efecto === 4 ? 1.4 : 1);

function avanzaArmas(dt) {
  const J = JUEGO, A = J.armas;
  for (const id in A) { const a = A[id]; a.t -= dt; }
  if (A.latigo) { armaLatigo(A.latigo); latigoPendiente(dt); }
  if (A.plumas) armaPlumas(A.plumas, dt);
  if (A.huevo && A.huevo.t <= 0) armaHuevo(A.huevo);
  if (A.dados && A.dados.t <= 0) armaDados(A.dados);
  if (A.guadana) armaGuadana(A.guadana, dt);
  armasNuevas(A, dt);   // la campana y el tirachinas (js/armas2.js)
  armasMas(A, dt);      // herradura, gaita, rayo y cepos (js/armas3.js)
  avanzaProyectiles(dt);
  avanzaCharcos(dt);
  for (let i = LATIGAZOS.length - 1; i >= 0; i--) { LATIGAZOS[i].t += dt; if (LATIGAZOS[i].t >= LATIGAZOS[i].dur) LATIGAZOS.splice(i, 1); }
}

// --- látigo ---
function azote(ang, abre, r, dano, evo) {
  const yo = JUEGO.yo, n = enemigosCerca(yo.x, yo.y, r + 16), cx = Math.cos(ang), cy = Math.sin(ang), lim = Math.cos(abre);
  let golpes = 0;
  for (let k = 0; k < n; k++) {
    const e = ENE.lista[CERCA[k]]; if (e.hp <= 0) continue;
    const dx = e.x - yo.x, dy = e.y - yo.y, d = Math.hypot(dx, dy) || 1;
    if (d > r + e.r) continue;
    if (abre < 3 && (dx * cx + dy * cy) / d < lim) continue;
    danar(e, dano, dx / d, dy / d, 190); golpes++;
  }
  if (LATIGAZOS.length < 8) LATIGAZOS.push({ x: yo.x, y: yo.y, ang, abre, r, t: 0, dur: 0.22, evo, chispa: golpes > 0 });
  JUEGO.latigoT = 0.18;
  if (golpes >= 4) congela(0.03);
  if (golpes) SONIDO.latigo(golpes);
  else SONIDO.zas();
}
function armaLatigo(a) {
  if (a.t > 0) return;
  const yo = JUEGO.yo, area = multiArea(), dano = nv('latigo', 'dano') * JUEGO.st.dano * multiDado();
  const ang = Math.atan2(yo.miraY, yo.miraX), r = nv('latigo', 'alcance') * area;
  if (a.evo) {
    azote(ang, 3.3, 70 * area, 40 * JUEGO.st.dano * multiDado(), true);
    a.doble = 0.14; a.t = 0.75 * JUEGO.st.cd; tiembla(1.5);
    return;
  }
  azote(ang, 1.25, r, dano, false);
  if (a.nivel >= 3) a.atras = 0.16;
  a.t = nv('latigo', 'cd') * JUEGO.st.cd;
}
function latigoPendiente(dt) {   // el segundo latigazo (atrás, o el doble de la evolución), un poco después
  const a = JUEGO.armas.latigo; if (!a) return;
  const yo = JUEGO.yo, area = multiArea(), ang = Math.atan2(yo.miraY, yo.miraX);
  if (a.atras > 0) { a.atras -= dt; if (a.atras <= 0) azote(ang + Math.PI, 1.25, nv('latigo', 'alcance') * area, nv('latigo', 'dano') * JUEGO.st.dano * multiDado(), false); }
  if (a.doble > 0) { a.doble -= dt; if (a.doble <= 0) azote(ang + 1.5, 3.3, 70 * area, 40 * JUEGO.st.dano * multiDado(), true); }
}

// --- cuchillas de pluma ---
function plumasPosiciones(a) {
  const yo = JUEGO.yo, evo = a.evo, n = evo ? 8 : nv('plumas', 'n');
  const r = (evo ? 34 + Math.sin(JUEGO.t * 2.4) * 18 : nv('plumas', 'radio')) * multiArea();
  return { n, r, yo };
}
function armaPlumas(a, dt) {
  const evo = a.evo, giro = evo ? 6 : nv('plumas', 'giro');
  const corre = JUEGO.yo.moviendo ? 1.25 : 1;
  a.ang += giro * dt * corre * (JUEGO.st.vel / CFG.jugador.velocidad);
  const { n, r, yo } = plumasPosiciones(a);
  const dano = (evo ? 22 * (JUEGO.st.vel / CFG.jugador.velocidad) : nv('plumas', 'dano')) * JUEGO.st.dano * multiDado();
  const tam = 7 * multiArea();
  for (let i = 0; i < n; i++) {
    const an = a.ang + i * 6.283 / n, px = yo.x + Math.cos(an) * r, py = yo.y + Math.sin(an) * r;
    const m = enemigosCerca(px, py, tam + 10);
    for (let k = 0; k < m; k++) {
      const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.cdPl > 0) continue;
      const dx = e.x - px, dy = e.y - py; if (dx * dx + dy * dy > (tam + e.r) * (tam + e.r)) continue;
      e.cdPl = 0.42; const d = Math.hypot(e.x - yo.x, e.y - yo.y) || 1;
      danar(e, dano, (e.x - yo.x) / d, (e.y - yo.y) / d, 70);
      if (Math.random() < 0.3) SONIDO.corte();
    }
  }
}

// --- huevos podridos ---
function objetivoAlAzar(rango) {
  const yo = JUEGO.yo, n = enemigosCerca(yo.x, yo.y, rango);
  for (let intento = 0; intento < 6 && n; intento++) { const e = ENE.lista[CERCA[(Math.random() * n) | 0]]; if (e.hp > 0 && Math.hypot(e.x - yo.x, e.y - yo.y) < rango) return e; }
  return null;
}
function lanzaHuevo(x0, y0, x1, y1, dano, r, nivel, evo, mini) {
  const p = PROY.saca(); if (!p) return;
  p.tipo = mini ? 'minihuevo' : 'huevo'; p.x0 = p.x = x0; p.y0 = p.y = y0; p.x1 = x1; p.y1 = y1; p.t = 0; p.dur = mini ? 0.35 : 0.55; p.dano = dano; p.r = r; p.nivel = nivel; p.evo = evo; p.gira = Math.random() * 6;
}
function armaHuevo(a) {
  const yo = JUEGO.yo, n = (a.evo ? 3 : nv('huevo', 'n')) + JUEGO.st.extra;
  for (let i = 0; i < n; i++) {
    const e = objetivoAlAzar(130);
    const tx = e ? e.x + e.vx * 0.4 : yo.x + yo.miraX * 60 + (Math.random() - 0.5) * 50, ty = e ? e.y + e.vy * 0.4 : yo.y + yo.miraY * 60 + (Math.random() - 0.5) * 50;
    lanzaHuevo(yo.x, yo.y, tx, ty, (a.evo ? 44 : nv('huevo', 'dano')) * JUEGO.st.dano * multiDado(), (a.evo ? 36 : nv('huevo', 'radio')) * multiArea(), a.nivel, a.evo, false);
  }
  a.t = (a.evo ? 1.0 : nv('huevo', 'cd')) * JUEGO.st.cd;
  SONIDO.lanza();
}
function explotaHuevo(p) {
  const n = enemigosCerca(p.x, p.y, p.r + 14);
  for (let k = 0; k < n; k++) {
    const e = ENE.lista[CERCA[k]]; if (e.hp <= 0) continue;
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1; if (d > p.r + e.r) continue;
    danar(e, p.dano, dx / d, dy / d, 140);
  }
  estallido(p.x, p.y, p.tipo === 'minihuevo' ? 8 : 18, '#c8e65a', 90, 0.5, 2.4, 0, 0);
  estallido(p.x, p.y, 6, '#fff7c2', 50, 0.3, 2, 2);
  anillo(p.x, p.y, p.r, '#d9ff6b', 0.3, 3);
  if (p.tipo === 'huevo') {
    const c = CHARCOS.saca(); if (c) { c.malo = false; c.x = p.x; c.y = p.y; c.r = p.r * 0.85; c.vida = (p.evo ? 4 : NIV.huevo.charco[Math.min(5, p.nivel) - 1]) * (JUEGO.st.charco || 1); c.dps = (p.evo ? 16 : NIV.huevo.dps[Math.min(5, p.nivel) - 1]) * JUEGO.st.dano; c.tic = 0; }
    if (p.evo) for (let i = 0; i < 4; i++) { const an = i * 1.57 + Math.random() * 0.6; lanzaHuevo(p.x, p.y, p.x + Math.cos(an) * 40, p.y + Math.sin(an) * 40, p.dano * 0.45, 16 * multiArea(), p.nivel, false, true); }
    tiembla(1.2); SONIDO.explota();
  } else SONIDO.explotita();
}
function avanzaCharcos(dt) {
  const l = CHARCOS.lista;
  for (let i = CHARCOS.n - 1; i >= 0; i--) {
    const c = l[i]; c.vida -= dt; if (c.vida <= 0) { CHARCOS.quita(i); continue; }
    c.tic -= dt; if (c.tic > 0) continue; c.tic = 0.33;
    const n = enemigosCerca(c.x, c.y, c.r + 10);
    for (let k = 0; k < n; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp > 0 && Math.hypot(e.x - c.x, e.y - c.y) < c.r + e.r * 0.5) danar(e, c.dps * 0.33, 0, 0, 0, true); }
  }
}

// --- dados cargados ---
function masCercano(x, y, rango, salvo) {
  const n = enemigosCerca(x, y, rango); let mejor = null, md = rango * rango;
  for (let k = 0; k < n; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.id === salvo) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < md) { md = d; mejor = e; } }
  return mejor;
}
function tiraDadoArma(x, y, e, a) {
  const p = PROY.saca(); if (!p) return;
  const d = Math.hypot(e.x - x, e.y - y) || 1, v = 200;
  p.tipo = 'dado'; p.x = x; p.y = y; p.vx = (e.x - x) / d * v; p.vy = (e.y - y) / d * v; p.t = 0; p.dur = 1.4;
  p.dano = (a.evo ? 30 : nv('dados', 'dano')) * JUEGO.st.dano * multiDado(); p.r = 5 * multiArea(); p.rebotes = a.evo ? 7 : nv('dados', 'rebotes'); p.ultimo = -1; p.nivel = a.nivel; p.evo = a.evo; p.gira = Math.random() * 6;
}
function armaDados(a) {
  const yo = JUEGO.yo, n = (a.evo ? 3 : nv('dados', 'n')) + JUEGO.st.extra;
  let tiros = 0;
  for (let i = 0; i < n; i++) { const e = i === 0 ? masCercano(yo.x, yo.y, 150, -1) : objetivoAlAzar(150); if (e) { tiraDadoArma(yo.x, yo.y, e, a); tiros++; } }
  a.t = (tiros ? (a.evo ? 0.8 : nv('dados', 'cd')) : 0.3) * JUEGO.st.cd;
  if (tiros) SONIDO.dadoArma();
}
function metralla(x, y, n, dano, estrella) {
  for (let i = 0; i < n; i++) {
    const p = PROY.saca(); if (!p) return;
    const an = estrella ? i * 6.283 / n : Math.random() * 6.283;
    p.tipo = 'metralla'; p.x = x; p.y = y; p.vx = Math.cos(an) * 170; p.vy = Math.sin(an) * 170; p.t = 0; p.dur = 0.38; p.dano = dano; p.r = 3; p.ultimo = -1;
  }
}

function avanzaProyectiles(dt) {
  const l = PROY.lista;
  for (let i = PROY.n - 1; i >= 0; i--) {
    const p = l[i]; p.t += dt; p.gira += dt * 14;
    if (p.tipo === 'huevo' || p.tipo === 'minihuevo') {
      const k = Math.min(1, p.t / p.dur); p.x = p.x0 + (p.x1 - p.x0) * k; p.y = p.y0 + (p.y1 - p.y0) * k;
      if (k >= 1) { explotaHuevo(p); PROY.quita(i); }
      continue;
    }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.t >= p.dur) { PROY.quita(i); continue; }
    const n = enemigosCerca(p.x, p.y, p.r + 16); let golpe = null;
    for (let k = 0; k < n; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.id === p.ultimo) continue; const rr = p.r + e.r; if ((e.x - p.x) ** 2 + (e.y - p.y) ** 2 < rr * rr) { golpe = e; break; } }
    if (!golpe) continue;
    const d = Math.hypot(p.vx, p.vy) || 1;
    if (p.tipo === 'metralla') { danar(golpe, p.dano, p.vx / d, p.vy / d, 40); PROY.quita(i); continue; }
    // dado
    danar(golpe, p.dano, p.vx / d, p.vy / d, 90, false, p.evo);
    estallido(p.x, p.y, 5, '#f1e6c8', 60, 0.3, 1.6, 2);
    const nm = p.evo ? 6 : NIV.dados.metralla[Math.min(5, p.nivel) - 1];
    if (nm) metralla(p.x, p.y, nm, p.dano * 0.4, p.evo);
    p.ultimo = golpe.id; p.rebotes--;
    const sig = p.rebotes >= 0 ? masCercano(p.x, p.y, 100, golpe.id) : null;
    if (!sig) { PROY.quita(i); continue; }
    const dd = Math.hypot(sig.x - p.x, sig.y - p.y) || 1; p.vx = (sig.x - p.x) / dd * 210; p.vy = (sig.y - p.y) / dd * 210; p.t = 0;
    SONIDO.rebote();
  }
}

// --- dibujo de las armas ---
// los charcos, en el suelo: debajo del héroe y de las ocas y medio transparentes (31-10-2026, Daniel: «el charco verde lo tapa todo»)
function pintaCharcos() {
  const J = JUEGO, c = CHARCOS.lista;
  for (let i = 0; i < CHARCOS.n; i++) {
    const o = c[i], a = Math.min(1, o.vida / 0.6);
    const spr = o.malo ? 'fx-charco-malo' : 'fx-charco';
    if (SPR[spr]) { G.globalAlpha = 0.55 * a; pinta(spr, o.x, o.y, i % 2 === 1, false, (o.r * 2.2) / SPR[spr].w); }   // el charco de Yoshi
    else { G.globalAlpha = 0.45 * a; disco(o.x, o.y, Math.round(o.r), Math.round(o.r * 0.7), o.malo ? '#9a3fbf' : '#6fbf2a'); }
    G.globalAlpha = 0.5 * a; const b = (J.t * 3 + i) % 1; disco(o.x + Math.sin(i * 7 + J.t) * o.r * 0.4, o.y + Math.cos(i * 5) * o.r * 0.3, Math.round(1 + b * 2), Math.round(1 + b * 2), o.malo ? '#e0a0ff' : '#c8f25a');   // la burbuja
  }
  G.globalAlpha = 1;
}
function pintaArmas() {
  const J = JUEGO, yo = J.yo;
  pintaArmasNuevas();   // las ondas de la campana y las piedras (js/armas2.js)
  pintaArmasMas();      // cepos, herraduras, notas y rayos (js/armas3.js)
  // latigazos
  for (const l of LATIGAZOS) pintaLatigazo(l);
  G.globalAlpha = 1;
  // plumas giratorias
  const a = J.armas.plumas;
  if (a) {
    const { n, r } = plumasPosiciones(a), spr = a.evo ? 'tornado' : 'cuchilla', esc = multiArea();
    for (let i = 0; i < n; i++) { const an = a.ang + i * 6.283 / n; pintaGirado(spr, yo.x + Math.cos(an) * r, yo.y + Math.sin(an) * r, an + 1.57, esc); }
  }
  // proyectiles
  const p = PROY.lista;
  for (let i = 0; i < PROY.n; i++) {
    const o = p[i];
    if (o.tipo === 'huevo' || o.tipo === 'minihuevo') {
      const k = Math.min(1, o.t / o.dur), alto = Math.sin(k * Math.PI) * (o.tipo === 'huevo' ? 34 : 18);
      G.globalAlpha = 0.35; disco(o.x, o.y, 3, 1.5, '#000'); G.globalAlpha = 1;
      pintaGirado('huevo', o.x, o.y - alto, o.gira, o.tipo === 'huevo' ? 1 : 0.7);
    } else if (o.tipo === 'dado') pintaGirado('dado' + (1 + ((o.gira * 0.5) | 0) % 6), o.x, o.y, o.gira, o.evo ? 1.2 : 0.9);
    else { G.fillStyle = '#ffe9a8'; G.fillRect(o.x - 1.2, o.y - 1.2, 2.4, 2.4); }
  }
}

// el latigazo: el tajo de Yoshi (img/fx-latigo.png) girado hacia donde barre; si falta, la tira en píxeles
function pintaLatigazo(l) {
  const k = l.t / l.dur, barrido = Math.min(1, k * 1.8), col = l.evo ? '#ff5a3d' : '#c98a3d';
  const r = l.r * (0.7 + k * 0.3), ang0 = l.abre > 3 ? barrido * 6.283 - 3.2 : l.ang - l.abre, ang1 = l.abre > 3 ? ang0 + 2.4 : ang0 + l.abre * 2 * barrido;
  G.globalAlpha = 1 - k * k;
  const S = SPR['fx-latigo'];
  if (S) {   // el tajo, en medio del arco barrido, del tamaño del alcance
    const am = (ang0 + ang1) / 2, esc = (r * 1.15) / S.w;
    pintaGirado('fx-latigo', l.x + Math.cos(am) * r * 0.55, l.y + Math.sin(am) * r * 0.55, am + 1.57, esc);
    if (l.evo) { G.globalAlpha *= 0.5; pintaGirado('fx-latigo', l.x + Math.cos(am + 3.14) * r * 0.55, l.y + Math.sin(am + 3.14) * r * 0.55, am + 4.71, esc); }
  } else {
    G.globalAlpha = (1 - k) * 0.5; arcoPixel(l.x, l.y, r * 0.8, ang0, ang1, r * 0.3, col);
    G.globalAlpha = 1 - k * k; arcoPixel(l.x, l.y, r, ang0, ang1, 2.5, '#5a3418'); arcoPixel(l.x, l.y, r, ang0, ang1, 1.5, col);
  }
  if (l.chispa && k > 0.25 && k < 0.7) {   // el chasquido en la punta: una estrella de píxeles
    const px = l.x + Math.cos(ang1) * r, py = l.y + Math.sin(ang1) * r, s = (0.7 - k) / 0.45;
    G.globalAlpha = s; G.fillStyle = '#fff6c2'; const L = Math.round(5 * s);
    for (let q = -L; q <= L; q++) { puntoPixel(px + q, py, 1); puntoPixel(px, py + q, 1); }
    G.fillStyle = '#fff'; puntoPixel(px, py, 2.5);
  }
  G.globalAlpha = 1;
}

;
// Fans of Goose · Las dos armas que se ganan con desafíos (js/desafios.js): la CAMPANA DE DIFUNTOS (cada toque, una onda que sale de ti,
// pega a todo lo que hay en su círculo y lo echa para atrás) y el TIRACHINAS (una piedra a la oca más cercana que atraviesa a varias).
// Mismo sistema que las de js/armas.js: sus cifras por nivel en NIV, su carta en ARMAS y su evolución con una pasiva.
'use strict';

Object.assign(NIV, {
  campana: { cd: [2.6, 2.4, 2.2, 2.0, 1.7], radio: [40, 46, 52, 58, 66], dano: [10, 13, 16, 20, 26] },
  tirachinas: { cd: [0.9, 0.82, 0.75, 0.68, 0.58], n: [1, 1, 2, 2, 3], perfora: [1, 2, 2, 3, 4], dano: [14, 17, 20, 24, 30] },
});
Object.assign(ARMAS, {
  campana: { nombre: 'Campana de difuntos', icono: 'campana', color: '#d9a85a',
    niveles: ['Cada toque, una onda que pega y empuja a todo lo que hay cerca.', 'Onda más grande.', 'Toca más a menudo y pega más.', 'Más grande y más fuerte.', 'Ondas enormes, casi sin parar.'],
    evo: { pasiva: 'plumon', nombre: 'Campana del Juicio', desc: 'Dos ondas seguidas que dejan a las ocas atontadas.' } },
  tirachinas: { nombre: 'Tirachinas', icono: 'tirachinas', color: '#a07a4a',
    niveles: ['Una piedra a la oca más cercana que atraviesa a otra.', 'Atraviesa a una más.', 'Dos piedras a la vez.', 'Más rápido y atraviesa más.', 'Tres piedras, rapidísimas.'],
    evo: { pasiva: 'cadencia', nombre: 'Tirachinas de la Oca Real', desc: 'Cada piedra estalla al final y suelta metralla.' } },
});
const ONDAS = [];     // las ondas de la campana que se ven: { x, y, r, t, dur, evo }
const PIEDRAS = [];   // las piedras del tirachinas: { x, y, vx, vy, vida, dano, perfora, golpeadas, evo }

function armasNuevas(A, dt) {
  if (A.campana) armaCampana(A.campana, dt);
  if (A.tirachinas && A.tirachinas.t <= 0) armaTirachinas(A.tirachinas);
  avanzaPiedras(dt);
  for (let i = ONDAS.length - 1; i >= 0; i--) { ONDAS[i].t += dt; if (ONDAS[i].t >= ONDAS[i].dur) ONDAS.splice(i, 1); }
}

// --- la campana ---
function toque(r, dano, evo) {
  const yo = JUEGO.yo, n = enemigosCerca(yo.x, yo.y, r + 12);
  for (let k = 0; k < n; k++) {
    const e = ENE.lista[CERCA[k]]; if (e.hp <= 0) continue;
    const dx = e.x - yo.x, dy = e.y - yo.y, d = Math.hypot(dx, dy) || 1; if (d > r + e.r) continue;
    danar(e, dano, dx / d, dy / d, 260, true);
    if (evo) { e.vx *= 0.1; e.vy *= 0.1; e.kx *= 0.3; e.ky *= 0.3; }
  }
  if (ONDAS.length < 6) ONDAS.push({ x: yo.x, y: yo.y, r, t: 0, dur: 0.35, evo });
  SONIDO.casilla();
}
function armaCampana(a, dt) {
  if (a.eco > 0) { a.eco -= dt; if (a.eco <= 0) toque(76 * multiArea(), 30 * JUEGO.st.dano * multiDado(), true); }
  if (a.t > 0) return;
  if (a.evo) { toque(76 * multiArea(), 30 * JUEGO.st.dano * multiDado(), true); a.eco = 0.3; a.t = 1.5 * JUEGO.st.cd; tiembla(2); return; }
  toque(nv('campana', 'radio') * multiArea(), nv('campana', 'dano') * JUEGO.st.dano * multiDado(), false);
  a.t = nv('campana', 'cd') * JUEGO.st.cd;
}

// --- el tirachinas ---
function ocaMasCercana(rango) {
  const yo = JUEGO.yo, n = enemigosCerca(yo.x, yo.y, rango); let mejor = null, md = rango * rango;
  for (let k = 0; k < n; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.oculta) continue; const d = (e.x - yo.x) ** 2 + (e.y - yo.y) ** 2; if (d < md) { md = d; mejor = e; } }
  return mejor;
}
function armaTirachinas(a) {
  const yo = JUEGO.yo, obj = ocaMasCercana(150), n = (a.evo ? 3 : nv('tirachinas', 'n')) + JUEGO.st.extra;
  const base = obj ? Math.atan2(obj.y - yo.y, obj.x - yo.x) : Math.atan2(yo.miraY, yo.miraX);
  for (let i = 0; i < n; i++) {
    if (PIEDRAS.length >= 40) break;
    const an = base + (i - (n - 1) / 2) * 0.18;
    PIEDRAS.push({ x: yo.x, y: yo.y, vx: Math.cos(an) * 220, vy: Math.sin(an) * 220, vida: 0.8, dano: (a.evo ? 34 : nv('tirachinas', 'dano')) * JUEGO.st.dano * multiDado(), perfora: a.evo ? 5 : nv('tirachinas', 'perfora'), golpeadas: [], evo: a.evo });
  }
  a.t = (a.evo ? 0.5 : nv('tirachinas', 'cd')) * JUEGO.st.cd;
  SONIDO.lanza();
}
function avanzaPiedras(dt) {
  for (let i = PIEDRAS.length - 1; i >= 0; i--) {
    const p = PIEDRAS[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt;
    const n = enemigosCerca(p.x, p.y, 14);
    for (let k = 0; k < n && p.perfora >= 0; k++) {
      const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.oculta || p.golpeadas.includes(e.id)) continue;
      if ((e.x - p.x) ** 2 + (e.y - p.y) ** 2 > (e.r + 3) ** 2) continue;
      const d = Math.hypot(p.vx, p.vy) || 1; danar(e, p.dano, p.vx / d, p.vy / d, 90); p.golpeadas.push(e.id); p.perfora--;
    }
    if (p.vida <= 0 || p.perfora < 0) {
      if (p.evo) { estallido(p.x, p.y, 10, '#d9a85a', 80, 0.4, 2, 1, 20); const m = enemigosCerca(p.x, p.y, 26); for (let k = 0; k < m; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 22 + e.r) danar(e, p.dano * 0.6, 0, -1, 60, true); } }
      PIEDRAS.splice(i, 1);
    }
  }
}

// --- dibujo ---
function pintaArmasNuevas() {
  for (const o of ONDAS) {
    const k = o.t / o.dur;
    G.globalAlpha = (1 - k) * 0.9; const rr = o.r * (0.3 + k * 0.7);
    if (SPR['fx-onda']) pinta('fx-onda', o.x, o.y, false, false, (rr * 2) / SPR['fx-onda'].w);   // la onda de Yoshi
    else aro(o.x, o.y, Math.round(rr), Math.max(1, Math.round((3 * (1 - k) + 1) * 2) / 2), o.evo ? '#ffd34d' : '#d9a85a');
  }
  G.globalAlpha = 1;
  for (const p of PIEDRAS) { G.fillStyle = '#120808'; G.fillRect(p.x - 2, p.y - 2, 4, 4); G.fillStyle = p.evo ? '#ffd34d' : '#a09080'; G.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }
}
function vaciaArmasNuevas() { ONDAS.length = 0; PIEDRAS.length = 0; }

;
// Fans of Goose · Cuatro armas más y seis pasivas más (0.5.0). Armas: la HERRADURA (va y vuelve como un bumerán), la GAITA DE OCA (un
// bocinazo en cono que empuja), el RAYO DE TORMENTA (cae sobre las ocas y salta de una a otra) y los CEPOS (trampas en el suelo que
// atrapan y muerden). Pasivas: Plumas de erizo (espinas), Pico vampiro (curas al tumbar), Ojo de la Oca (más cartas para elegir),
// Llave del cofre (cofres mejores), Escudo de plumas (para un golpe cada poco) y Bolsillo de flechas (+1 proyectil). Todo pixel art.
'use strict';

Object.assign(NIV, {
  herradura: { cd: [1.6, 1.5, 1.4, 1.3, 1.1], n: [1, 1, 2, 2, 3], dano: [12, 15, 18, 22, 28], alcance: [70, 80, 85, 95, 110] },
  gaita: { cd: [2.2, 2.0, 1.8, 1.6, 1.4], alcance: [55, 60, 66, 72, 82], abre: [0.5, 0.55, 0.62, 0.7, 0.8], dano: [10, 12, 15, 18, 24] },
  rayo: { cd: [2.0, 1.8, 1.6, 1.4, 1.2], n: [1, 2, 2, 3, 4], dano: [25, 30, 36, 42, 52], cadena: [0, 0, 1, 1, 2] },
  cepo: { cd: [3.0, 2.8, 2.6, 2.3, 2.0], n: [1, 1, 2, 2, 3], dano: [30, 36, 44, 52, 64] },
});
Object.assign(ARMAS, {
  herradura: { nombre: 'Herradura de la suerte', icono: 'herradura', color: '#c9d3ff',
    niveles: ['Una herradura que va y vuelve, golpeando a la ida y a la vuelta.', 'Más daño y más lejos.', 'Dos herraduras.', 'Más rápida y más lejos.', 'Tres herraduras.'],
    evo: { pasiva: 'llave', nombre: 'Herraduras de oro', desc: 'Cuatro herraduras doradas: cada golpe es crítico.' } },
  gaita: { nombre: 'Gaita de oca', icono: 'gaita', color: '#c98a3d',
    niveles: ['Un bocinazo en cono hacia donde miras que pega y empuja.', 'Más lejos.', 'Cono más ancho y más fuerte.', 'Más a menudo.', 'Un bocinazo enorme.'],
    evo: { pasiva: 'ojo', nombre: 'Gaita del Diablo', desc: 'El bocinazo sale en todas direcciones y atonta a las ocas.' } },
  rayo: { nombre: 'Rayo de tormenta', icono: 'rayo', color: '#ffe680',
    niveles: ['Un rayo cae sobre una oca.', 'Dos rayos.', 'Saltan a otra oca cercana.', 'Tres rayos.', 'Cuatro rayos que saltan dos veces.'],
    evo: { pasiva: 'colmillo', nombre: 'Rayo vampírico', desc: 'Más rayos, y cada uno te cura un poco.' } },
  cepo: { nombre: 'Cepos', icono: 'cepo', color: '#a09080',
    niveles: ['Dejas un cepo que atrapa y muerde a la primera oca que lo pisa.', 'Más mordisco.', 'Dos cepos a la vez.', 'Más a menudo.', 'Tres cepos que muerden fortísimo.'],
    evo: { pasiva: 'espinas', nombre: 'Campo de cepos', desc: 'Los cepos explotan al cerrarse y pillan a todas las de alrededor.' } },
});
Object.assign(PASIVAS, {
  espinas: { nombre: 'Plumas de erizo', desc: 'Las ocas que te tocan reciben daño.', icono: 'espinas' },
  colmillo: { nombre: 'Pico vampiro', desc: 'Cada pocas ocas que tumbas, te curas.', icono: 'colmillo' },
  ojo: { nombre: 'Ojo de la Oca', desc: 'Más a menudo eliges entre cuatro cartas.', icono: 'ojo' },
  llave: { nombre: 'Llave del cofre', desc: 'Los cofres dan más mejoras.', icono: 'llave' },
  escudo: { nombre: 'Escudo de plumas', desc: 'Para un golpe cada pocos segundos.', icono: 'escudo' },
  flechas: { nombre: 'Bolsillo de flechas', desc: '+1 huevo, dado, piedra o herradura cada dos niveles.', icono: 'flechas' },
});
// lo que valen (lo llama calculaStats)
function statsNuevas(st) {
  const p = id => JUEGO.pasivas[id] || 0;
  st.espinas = p('espinas') * 8; st.vampiro = p('colmillo') ? 16 - p('colmillo') * 2 : 0;   // 1 de vida cada tantas bajas
  st.cartas4 = p('ojo') * 0.15; st.llave = p('llave') * 0.08;   // estaban dentro del comentario hasta la 0.9.0: Ojo y Llave no hacían nada
  st.escudo = p('escudo') ? 15 - p('escudo') * 2 : 0; st.extra = Math.floor((p('flechas') + 1) / 2);
}
// el escudo de plumas: ¿para este golpe? (lo llama heridaJugador)
function escudoPara() {
  const J = JUEGO; if (!J.st.escudo || J.t < (J.escudoListo || 0)) return false;
  J.escudoListo = J.t + J.st.escudo; J.invul = 0.6; anillo(J.yo.x, J.yo.y, 22, '#6bf2ff', 0.35, 2); texto(J.yo.x, J.yo.y - 14, tr('¡PARADO!'), '#6bf2ff', 7, 0.6); SONIDO.corte();
  return true;
}

const HERRADURAS = [], CEPOS = [], RAYOS = [], NOTAS = [];
function armasMas(A, dt) {
  if (A.herradura && A.herradura.t <= 0) armaHerradura(A.herradura);
  if (A.gaita && A.gaita.t <= 0) armaGaita(A.gaita);
  if (A.rayo && A.rayo.t <= 0) armaRayo(A.rayo);
  if (A.cepo && A.cepo.t <= 0) armaCepo(A.cepo);
  avanzaHerraduras(dt); avanzaCepos(dt);
  armasCuatro(A, dt);   // ficha, tintero, rueda, reloj de arena y la Paciencia (js/armas4.js)
  for (let i = RAYOS.length - 1; i >= 0; i--) { RAYOS[i].t -= dt; if (RAYOS[i].t <= 0) RAYOS.splice(i, 1); }
  for (let i = NOTAS.length - 1; i >= 0; i--) { const n = NOTAS[i]; n.t -= dt; n.x += n.vx * dt; n.y += n.vy * dt; if (n.t <= 0) NOTAS.splice(i, 1); }
}
function vaciaArmasMas() { HERRADURAS.length = 0; CEPOS.length = 0; RAYOS.length = 0; NOTAS.length = 0; }

// --- herradura: sale hacia la oca más cercana, llega a su alcance y vuelve a ti ---
function armaHerradura(a) {
  const yo = JUEGO.yo, obj = ocaMasCercana(160), n = (a.evo ? 4 : nv('herradura', 'n')) + JUEGO.st.extra;
  const base = obj ? Math.atan2(obj.y - yo.y, obj.x - yo.x) : Math.atan2(yo.miraY, yo.miraX);
  for (let i = 0; i < n && HERRADURAS.length < 16; i++) {
    const an = base + (i - (n - 1) / 2) * (a.evo ? 1.57 : 0.5);
    HERRADURAS.push({ x: yo.x, y: yo.y, an, d: 0, max: (a.evo ? 110 : nv('herradura', 'alcance')) * multiArea(), vuelve: false, gira: 0, dano: (a.evo ? 30 : nv('herradura', 'dano')) * JUEGO.st.dano * multiDado(), evo: a.evo, golpes: new Map() });
  }
  a.t = (a.evo ? 1.0 : nv('herradura', 'cd')) * JUEGO.st.cd; SONIDO.lanza();
}
function avanzaHerraduras(dt) {
  const yo = JUEGO.yo;
  for (let i = HERRADURAS.length - 1; i >= 0; i--) {
    const h = HERRADURAS[i]; h.gira += dt * 18;
    if (!h.vuelve) { h.d += 200 * dt; h.x = yo.x + Math.cos(h.an) * h.d; h.y = yo.y + Math.sin(h.an) * h.d; if (h.d >= h.max) h.vuelve = true; }
    else { const dx = yo.x - h.x, dy = yo.y - h.y, d = Math.hypot(dx, dy) || 1; h.x += dx / d * 230 * dt; h.y += dy / d * 230 * dt; if (d < 8) { HERRADURAS.splice(i, 1); continue; } }
    const n = enemigosCerca(h.x, h.y, 14);
    for (let k = 0; k < n; k++) {
      const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.oculta) continue;
      if ((e.x - h.x) ** 2 + (e.y - h.y) ** 2 > (e.r + 5) ** 2) continue;
      const t = h.golpes.get(e.id) || 0; if (JUEGO.t - t < 0.35) continue;
      h.golpes.set(e.id, JUEGO.t); const d = Math.hypot(e.x - yo.x, e.y - yo.y) || 1;
      danar(e, h.dano, (e.x - yo.x) / d, (e.y - yo.y) / d, 80, false, h.evo);
    }
  }
}

// --- gaita: un cono hacia donde miras (en la evolución, todo alrededor) ---
function armaGaita(a) {
  const yo = JUEGO.yo, ang = Math.atan2(yo.miraY, yo.miraX), r = (a.evo ? 90 : nv('gaita', 'alcance')) * multiArea(), abre = a.evo ? 4 : nv('gaita', 'abre');
  const dano = (a.evo ? 26 : nv('gaita', 'dano')) * JUEGO.st.dano * multiDado(), n = enemigosCerca(yo.x, yo.y, r + 10);
  for (let k = 0; k < n; k++) {
    const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.oculta) continue;
    const dx = e.x - yo.x, dy = e.y - yo.y, d = Math.hypot(dx, dy) || 1; if (d > r + e.r) continue;
    if (abre < 3 && (dx * Math.cos(ang) + dy * Math.sin(ang)) / d < Math.cos(abre)) continue;
    danar(e, dano, dx / d, dy / d, 240, true); if (a.evo) { e.raiz = Math.max(e.raiz || 0, 0.8); }
  }
  const m = a.evo ? 12 : 5;
  for (let i = 0; i < m && NOTAS.length < 30; i++) { const an = a.evo ? i * 6.283 / m : ang + (i - (m - 1) / 2) * (abre / 2); NOTAS.push({ x: yo.x, y: yo.y, vx: Math.cos(an) * r * 2, vy: Math.sin(an) * r * 2, t: 0.45 }); }
  a.t = (a.evo ? 1.4 : nv('gaita', 'cd')) * JUEGO.st.cd; SONIDO.bandada(); tiembla(1);
}

// --- rayo: cae sobre ocas al azar y salta a las vecinas ---
function golpeRayo(x0, y0, e, dano, saltos, evo) {
  RAYOS.push({ x0, y0, x1: e.x, y1: e.y, t: 0.18 });
  danar(e, dano, 0, -1, 40, false);
  if (evo) JUEGO.vida = Math.min(JUEGO.st.vidaMax, JUEGO.vida + 1.5);
  estallido(e.x, e.y, 6, '#ffe680', 70, 0.3, 2, 2);
  if (saltos > 0) { const n = enemigosCerca(e.x, e.y, 50); for (let k = 0; k < n; k++) { const o = ENE.lista[CERCA[k]]; if (o !== e && o.hp > 0 && !o.oculta && Math.hypot(o.x - e.x, o.y - e.y) < 50) { golpeRayo(e.x, e.y, o, dano * 0.7, saltos - 1, evo); break; } } }
}
function armaRayo(a) {
  const n = (a.evo ? 5 : nv('rayo', 'n')), dano = (a.evo ? 50 : nv('rayo', 'dano')) * JUEGO.st.dano * multiDado();
  for (let i = 0; i < n; i++) { const e = objetivoAlAzar(150); if (e) golpeRayo(e.x + (Math.random() - 0.5) * 20, JUEGO.camY - 10, e, dano, a.evo ? 2 : nv('rayo', 'cadena'), a.evo); }
  a.t = (a.evo ? 1.1 : nv('rayo', 'cd')) * JUEGO.st.cd; destella('#fff6c2', 0.12); SONIDO.explota();
}

// --- cepos: se quedan en el suelo hasta que una oca los pisa ---
function armaCepo(a) {
  const yo = JUEGO.yo, n = (a.evo ? 4 : nv('cepo', 'n')) + JUEGO.st.extra;
  for (let i = 0; i < n && CEPOS.length < 18; i++) { const an = Math.random() * 6.283, d = 14 + Math.random() * 28; CEPOS.push({ x: yo.x + Math.cos(an) * d, y: yo.y + Math.sin(an) * d, t: 10, cierra: 0, dano: (a.evo ? 70 : nv('cepo', 'dano')) * JUEGO.st.dano * multiDado(), evo: a.evo }); }
  a.t = (a.evo ? 1.8 : nv('cepo', 'cd')) * JUEGO.st.cd;
}
function avanzaCepos(dt) {
  for (let i = CEPOS.length - 1; i >= 0; i--) {
    const c = CEPOS[i]; c.t -= dt;
    if (c.cierra > 0) { c.cierra -= dt; if (c.cierra <= 0) CEPOS.splice(i, 1); continue; }
    if (c.t <= 0 || c.y > JUEGO.yD) { CEPOS.splice(i, 1); continue; }
    const n = enemigosCerca(c.x, c.y, 12);
    for (let k = 0; k < n; k++) {
      const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.oculta || (e.x - c.x) ** 2 + (e.y - c.y) ** 2 > (e.r + 4) ** 2) continue;
      c.cierra = 0.5; e.raiz = Math.max(e.raiz || 0, 1.5); danar(e, c.dano, 0, 0, 0); SONIDO.corte();
      if (c.evo) { estallido(c.x, c.y, 14, '#ff9b4d', 90, 0.4, 2.4, 1); const m = enemigosCerca(c.x, c.y, 34); for (let q = 0; q < m; q++) { const o = ENE.lista[CERCA[q]]; if (o.hp > 0 && Math.hypot(o.x - c.x, o.y - c.y) < 30 + o.r) danar(o, c.dano * 0.6, 0, -1, 60, true); } }
      break;
    }
  }
}

// --- dibujo (todo de píxeles: los iconos de Yoshi y líneas de píxel para el rayo) ---
function pintaArmasMas() {
  pintaArmasCuatro();   // manchas de tinta y fichas (js/armas4.js)
  for (const c of CEPOS) { G.globalAlpha = c.t < 1.5 ? 0.4 + Math.sin(JUEGO.t * 20) * 0.3 : 1; if (SPR['ic-cepo']) pinta('ic-cepo', c.x, c.y, false, c.cierra > 0, c.cierra > 0 ? 0.8 : 0.7); else { G.fillStyle = '#a09080'; puntoPixel(c.x, c.y, 6); } }
  G.globalAlpha = 1;
  for (const h of HERRADURAS) { if (SPR['ic-herradura']) pintaGirado('ic-herradura', h.x, h.y, h.gira, 0.7); else { G.fillStyle = h.evo ? '#ffd34d' : '#c9d3ff'; puntoPixel(h.x, h.y, 5); } }
  for (const n of NOTAS) { G.globalAlpha = Math.min(1, n.t * 4); if (SPR['ic-nota']) pinta('ic-nota', n.x, n.y, false, false, 0.5); else { G.fillStyle = '#f6e7b8'; puntoPixel(n.x, n.y, 3); } }
  G.globalAlpha = 1;
  for (const r of RAYOS) {   // un zigzag de píxeles desde el cielo
    let px = r.x0, py = r.y0; const pasos = 7;
    for (let s = 1; s <= pasos; s++) { const t = s / pasos, nx = r.x0 + (r.x1 - r.x0) * t + (s < pasos ? (Math.random() - 0.5) * 12 : 0), ny = r.y0 + (r.y1 - r.y0) * t; lineaPixel(px, py, nx, ny, 2.5, '#fff6c2'); lineaPixel(px, py, nx, ny, 1, '#ffffff'); px = nx; py = ny; }
  }
}

;
// Fans of Goose · MEJORAS NUEVAS (31-10-2026, Daniel). En la partida, dos armas y dos pasivas:
//  · FICHA DE PARCHÍS (arma): salta en arco sobre la oca con más vida y «se la come» (mucho daño a una sola; si la tumba, cuenta 20: te curas).
//  · TINTERO DEL ESCRIBA (arma): vas dejando manchas de tinta que frenan a las ocas y les pican.
//  · RUEDA DE LA FORTUNA (pasiva): cada poco gira y te da 8 s de un poder al azar (fuerza, prisa, imán o cura).
//  · RELOJ DE ARENA (pasiva): cada poco se para el tiempo: las ocas se quedan quietas y sus balas caen al suelo.
// Evoluciones: Ficha + Rueda = PARCHÍS DE CUATRO COLORES; Tintero + Reloj = TINTA DEL TIEMPO.
// Y tres de la tienda: PACIENCIA (premio por esperar con el dado listo), SEGURO DE VIDA (al perder te devuelve parte de lo gastado en la
// Posada y el Mercader) y TALISMÁN DE LA NOCHE (en cada partida anula una regla de la noche al azar; lo llama modNoche).
// Lo llaman armasMas y pintaArmasMas (js/armas3.js), terminaPartida (js/partida.js) y modNoche (js/noches.js). Todo pixel art.
'use strict';

Object.assign(NIV, {
  ficha: { cd: [2.4, 2.2, 2.0, 1.8, 1.5], n: [1, 1, 2, 2, 3], dano: [40, 55, 70, 85, 110] },
  tintero: { cd: [1.4, 1.3, 1.2, 1.0, 0.8], r: [12, 14, 16, 18, 22], dps: [6, 8, 10, 13, 17] },
});
Object.assign(ARMAS, {
  ficha: { nombre: 'Ficha de parchís', icono: 'ficha', color: '#ff5a4d',
    niveles: ['Salta sobre la oca con más vida y se la come.', 'Muerde más fuerte.', 'Dos fichas.', 'Salta más a menudo.', 'Tres fichas que muerden fortísimo.'],
    evo: { pasiva: 'rueda', nombre: 'Parchís de cuatro colores', desc: 'Cuatro fichas que se comen el doble a los jefes.' } },
  tintero: { nombre: 'Tintero del escriba', icono: 'tintero', color: '#6b5bd6',
    niveles: ['Dejas manchas de tinta que frenan y pican.', 'Manchas más grandes.', 'Pican más.', 'Más a menudo.', 'Charcos de tinta enormes.'],
    evo: { pasiva: 'arena', nombre: 'Tinta del tiempo', desc: 'Las ocas que pisan la tinta se quedan clavadas.' } },
});
Object.assign(PASIVAS, {
  rueda: { nombre: 'Rueda de la fortuna', desc: 'Cada poco, 8 s de un poder al azar.', icono: 'rueda' },
  arena: { nombre: 'Reloj de arena', desc: 'Cada poco se para el tiempo 2,5 s.', icono: 'arena' },
});
Object.assign(ICONO_PNG, { ficha: 'i-ficha', tintero: 'i-tintero', rueda: 'i-rueda', arena: 'i-arena', paciencia: 'i-paciencia', seguro: 'i-seguro', talisman: 'i-talisman' });

const FICHAS = [], MANCHAS = [];
const RUEDA_PODERES = [
  { id: 'fuerza', nombre: '¡FUERZA!', color: '#ff5a4d' },
  { id: 'prisa', nombre: '¡PRISA!', color: '#6bf2ff' },
  { id: 'iman', nombre: '¡IMÁN!', color: '#ffd34d' },
  { id: 'cura', nombre: '¡CURA!', color: '#7dff6b' },
];
// el poder de la rueda en marcha (lo miran multiDado y multiVel de js/armas.js y js/dado.js)
const poderRueda = id => JUEGO.rueda && JUEGO.rueda.id === id && JUEGO.rueda.t > 0;

function armasCuatro(A, dt) {
  const J = JUEGO;
  if (A.ficha && A.ficha.t <= 0) armaFicha(A.ficha);
  if (A.tintero && A.tintero.t <= 0) armaTintero(A.tintero);
  avanzaFichas(dt); avanzaManchas(dt);
  // la Rueda de la fortuna
  const pr = J.pasivas.rueda || 0;
  if (J.rueda && J.rueda.t > 0) J.rueda.t -= dt;
  if (pr) { J.tRueda = (J.tRueda === undefined ? 12 : J.tRueda) - dt; if (J.tRueda <= 0) { J.tRueda = 30 - pr * 4; giraRueda(); } }
  // el Reloj de arena
  const pa = J.pasivas.arena || 0;
  if (pa) { J.tArena = (J.tArena === undefined ? 15 : J.tArena) - dt; if (J.tArena <= 0) { J.tArena = 42 - pa * 5; paraElTiempo(); } }
  if (J.tiempoParado > 0) J.tiempoParado -= dt;
  // la Paciencia de la tienda: con el dado listo y quieto, cada 6 s, plumas doradas y monedas
  const pc = nivelMejora('paciencia');
  if (pc && puedeTirar() && !ENTRADA.mx && !ENTRADA.my) {
    J.tPaciencia = (J.tPaciencia || 0) + dt;
    if (J.tPaciencia >= 6) {
      J.tPaciencia = 0; J.impulso = Math.min(plumasDado(), J.impulso + pc * 2); J.monedasPartida += Math.ceil(pc / 2);
      texto(J.yo.x, J.yo.y - 16, tr('¡PACIENCIA! +{n}', { n: Math.ceil(pc / 2) }), '#ffd34d', 7, 0.9); SONIDO.moneda();
    }
  } else J.tPaciencia = 0;
}
function vaciaArmasCuatro() { FICHAS.length = 0; MANCHAS.length = 0; const J = JUEGO; J.rueda = null; J.tRueda = undefined; J.tArena = undefined; J.tiempoParado = 0; J.tPaciencia = 0; J.gastado = 0; }

// --- ficha: salta en arco hasta la oca con más vida cercana y se la come ---
function armaFicha(a) {
  const yo = JUEGO.yo, n = a.evo ? 4 : nv('ficha', 'n'), dano = (a.evo ? 120 : nv('ficha', 'dano')) * JUEGO.st.dano * multiDado();
  const cerca = enemigosCerca(yo.x, yo.y, 150), lista = [];
  for (let k = 0; k < cerca; k++) { const e = ENE.lista[CERCA[k]]; if (e.hp > 0 && !e.oculta && Math.hypot(e.x - yo.x, e.y - yo.y) < 150) lista.push(e); }
  lista.sort((p, q) => q.hp - p.hp);
  for (let i = 0; i < n && i < lista.length && FICHAS.length < 12; i++) FICHAS.push({ x0: yo.x, y0: yo.y, e: lista[i], t: 0, dur: 0.4, dano, evo: a.evo, color: ['#ff5a4d', '#ffd34d', '#4dc96b', '#4d8aff'][i % 4] });
  a.t = (a.evo ? 1.3 : nv('ficha', 'cd')) * JUEGO.st.cd; if (lista.length) SONIDO.lanza();
}
function avanzaFichas(dt) {
  for (let i = FICHAS.length - 1; i >= 0; i--) {
    const f = FICHAS[i]; f.t += dt;
    if (f.t < f.dur) continue;
    FICHAS.splice(i, 1);
    const e = f.e; if (e.hp <= 0) continue;
    danar(e, f.dano * (f.evo && esJefeGrande(e) ? 2 : 1), 0, -1, 60, false);
    estallido(e.x, e.y, 8, f.color, 80, 0.35, 2, 1); tiembla(1);
    if (e.hp <= 0) { const J = JUEGO; J.vida = Math.min(J.st.vidaMax, J.vida + 2); texto(e.x, e.y - 10, tr('¡COMIDA!'), f.color, 6, 0.6); }
  }
}

// --- tintero: manchas en el suelo donde pisas ---
function armaTintero(a) {
  const yo = JUEGO.yo, r = (a.evo ? 24 : nv('tintero', 'r')) * multiArea();
  if (MANCHAS.length < 14) MANCHAS.push({ x: yo.x + (Math.random() - 0.5) * 8, y: yo.y + 4, r, t: a.evo ? 5 : 4, max: a.evo ? 5 : 4, dps: (a.evo ? 20 : nv('tintero', 'dps')) * JUEGO.st.dano, evo: a.evo, tic: 0 });
  a.t = (a.evo ? 0.7 : nv('tintero', 'cd')) * JUEGO.st.cd;
}
function avanzaManchas(dt) {
  for (let i = MANCHAS.length - 1; i >= 0; i--) {
    const m = MANCHAS[i]; m.t -= dt; if (m.t <= 0 || m.y > JUEGO.yD) { MANCHAS.splice(i, 1); continue; }
    m.tic -= dt; const pica = m.tic <= 0; if (pica) m.tic = 0.4;
    const n = enemigosCerca(m.x, m.y, m.r + 8);
    for (let k = 0; k < n; k++) {
      const e = ENE.lista[CERCA[k]]; if (e.hp <= 0 || e.oculta || (e.x - m.x) ** 2 + ((e.y - m.y) / 0.6) ** 2 > (m.r + e.r * 0.5) ** 2) continue;
      if (m.evo && !esJefeGrande(e)) e.raiz = Math.max(e.raiz || 0, 0.5);
      else e.lento = 0.2;   // la tinta frena a la mitad (lo mira avanzaEnemigos)
      if (pica) danar(e, m.dps * 0.4, 0, 0, 0, true);
    }
  }
}

// --- la rueda de la fortuna y el reloj de arena ---
function giraRueda() {
  const J = JUEGO, P = RUEDA_PODERES[Math.floor(Math.random() * RUEDA_PODERES.length)];
  J.rueda = { id: P.id, t: 8 };
  aviso(tr(P.nombre), P.color, 1.2); anillo(J.yo.x, J.yo.y, 30, P.color, 0.5, 3); SONIDO.nivel();
  if (P.id === 'cura') J.vida = Math.min(J.st.vidaMax, J.vida + J.st.vidaMax * 0.3);
  if (P.id === 'iman') { const l = PLUMAS.lista; for (let i = 0; i < PLUMAS.n; i++) l[i].atraida = true; }
}
function paraElTiempo() {
  const J = JUEGO, l = ENE.lista;
  J.tiempoParado = 2.5;
  for (let i = 0; i < ENE.n; i++) { const e = l[i]; if (e.hp > 0 && !esJefeGrande(e)) e.raiz = Math.max(e.raiz || 0, 2.5); }
  BALAS.vacia();
  aviso(tr('¡EL TIEMPO SE PARA!'), '#c9b98a', 1.2); destella('#e8dcb0', 0.3); SONIDO.dadoRueda();
}

// --- la tienda: Seguro de vida (lo llama terminaPartida) y Talismán de la Noche (lo llama modNoche) ---
function seguroDeVida(gana) {
  const J = JUEGO, n = nivelMejora('seguro');
  if (gana || !n || !J.gastado) return 0;
  return Math.round(J.gastado * 0.2 * n);
}
const REGLAS_NOCHE = ['vida', 'oleada', 'derrumbe', 'jefes', 'dano', 'cura', 'elites', 'vel', 'madre'];
const REGLA_NOMBRE = { vida: 'Ocas duras', oleada: 'La horda', derrumbe: 'Tablero impaciente', jefes: 'Jefes de hierro', dano: 'Picotazos', cura: 'Sin piedad', elites: 'Élites', vel: 'Prisa eterna', madre: 'La Noche de la Oca' };
function talismanNoche(M) {
  if (!nivelMejora('talisman') || JUEGO.diario || JUEGO.contrarreloj || JUEGO.carrera) return M;
  const activas = REGLAS_NOCHE.filter(k => M[k] !== 1);
  if (!activas.length) return M;
  const k = activas[Math.floor(Math.random() * activas.length)];
  M[k] = 1; if (k === 'madre') M.tuVida = 1;
  M.talisman = k;
  return M;
}

// --- dibujo: las fichas en arco (el icono de Yoshi, o un punto de píxeles) y las manchas de tinta ---
function pintaArmasCuatro() {
  const J = JUEGO;
  for (const m of MANCHAS) { G.globalAlpha = Math.min(0.85, m.t / m.max * 1.6); disco(m.x, m.y, Math.round(m.r), Math.round(m.r * 0.6), m.evo ? '#2a1d4d' : '#1a1430'); disco(m.x - m.r * 0.25, m.y - m.r * 0.12, Math.round(m.r * 0.3), Math.round(m.r * 0.15), m.evo ? '#6b5bd6' : '#3a2f66'); }
  G.globalAlpha = 1;
  for (const f of FICHAS) {
    const k = Math.min(1, f.t / f.dur), x = f.x0 + (f.e.x - f.x0) * k, y = f.y0 + (f.e.y - f.y0) * k - Math.sin(k * Math.PI) * 30;
    if (SPR['ic-ficha']) pinta('ic-ficha', x, y, false, false, 0.6); else { G.fillStyle = f.color; puntoPixel(x, y, 5); }
  }
  if (J.tiempoParado > 0) {   // el tiempo parado: la pantalla en sepia unos instantes
    G.globalAlpha = Math.min(0.18, J.tiempoParado * 0.2); G.fillStyle = '#c9b98a'; G.fillRect(-20, J.camY - 20, CFG.W + 40, PAN.H + 40); G.globalAlpha = 1;
  }
}

;
// Fans of Goose · Enemigos: las ocas peón (van a por ti), los albatros (se quedan a distancia y escupen), la oca gorda (élite, suelta
// cofre), las bandadas (cruzan la pantalla en V) y la Oca Madre (el jefe de la casilla 63). Vuelan: el vacío no les afecta.
// También el daño (danar), las bajas (mata) y lo que sueltan: plumas de experiencia, monedas, cofres, oca asada e imán.
'use strict';

let SIG_ID = 1;
const escalaVida = () => 1 + CFG.escala.porCasilla * JUEGO.casilla + CFG.escala.porSegundo * JUEGO.t;

function creaEnemigo(tipo, x, y) {
  const e = ENE.saca(); if (!e) return null;
  const D = CFG.enemigos[tipo] || CFG.enemigos.oca, f = tipo === 'jefe' ? 1 + JUEGO.t * 0.0012 : escalaVida();
  e.tipo = tipo; e.x = x; e.y = y; e.vx = 0; e.vy = 0; e.kx = 0; e.ky = 0; e.hpMax = e.hp = D.vida * f; e.r = D.r; e.vel = D.vel * (0.9 + Math.random() * 0.2);
  e.dano = D.dano * (1 + JUEGO.casilla * 0.015); e.xp = D.xp; e.flash = 0; e.mira = 1; e.estado = ''; e.animT = 0; e.regateado = false; e.cd = D.disparo ? D.disparo * Math.random() + 1 : 0; e.cdPl = 0; e.t = Math.random() * 6; e.fase = 0; e.f2 = 0; e.id = SIG_ID++; e.pozo = false; e.caida = 0; e.sx = 0; e.sy = 0; e.cx = 0; e.cy = 0; e.furia = false;
  ajustaEnemigo(e);   // la noche y el camino (js/caminos.js)
  return e;
}

// un punto en el borde de la pantalla (sobre todo por delante, que es hacia donde vas)
function puntoBorde() {
  const J = JUEGO, r = Math.random(), m = 18;
  if (r < 0.5) return [Math.random() * CFG.W, J.camY - m];
  if (r < 0.92) return [r < 0.71 ? -m : CFG.W + m, J.camY + Math.random() * PAN.H * 0.85];
  return [Math.random() * CFG.W, J.camY + PAN.H + m];
}

function avanzaOleadas(dt) {
  const J = JUEGO, O = CFG.oleada;
  if (J.jefe || J.fin || J.minijefe || (J.carrera && J.carrera.llegada !== null)) return;
  const esc = J.escena;
  if (esc && esc.tipo !== 'puente') return;   // el Pozo y la Cárcel traen sus ocas; la Posada, ninguna
  // parado: cuanto más tardas en tirar, más ocas (la presión de la Oca). En el tramo, la horda te sale al paso
  let quiero = (O.base + O.porCasilla * J.casilla * 0.55 + O.porSegundo * J.t * 0.5) * J.mod.oleada;
  if (J.fase === 'parado') quiero += J.quieto * 1.0;
  else quiero *= 1.25;
  quiero = Math.min(CFG.maxEnemigos - 14, quiero);
  if (J.dado.efecto === 1 && J.dado.quedan > 0) quiero = Math.min(CFG.maxEnemigos - 6, quiero * 1.8);
  J.tOla -= dt;
  if (J.tOla <= 0) {
    J.tOla = 0.2;
    const falta = Math.min(6, Math.floor(quiero - ENE.n));
    const pAlb = J.casilla >= 6 ? Math.min(0.28, 0.06 + J.casilla * 0.007) : 0;
    for (let i = 0; i < falta; i++) { const [x, y] = puntoBorde(); const e = creaEnemigo(enemigoDeTierra(), x, y); if (e) e.vel *= velOcas(); }
  }
  // oca gorda (élite)
  J.tGorda -= dt;
  if (J.tGorda <= 0 && J.t > 35) {
    J.tGorda = O.gordaCada / J.mod.elites; const n = (1 + Math.floor(J.t / 170)) * (enTierra('aldea') ? 2 : 1);
    for (let i = 0; i < n; i++) { const [x, y] = puntoBorde(); const e = creaEnemigo('gorda', x, y); if (e) e.xp = 10; }
    aviso(tr('¡OCA GORDA!'), '#ff9b4d');
  }
  // bandada en V
  J.tBandada -= dt;
  if (J.tBandada <= 0 && J.casilla >= 5) {
    J.tBandada = O.bandadaCada * (0.8 + Math.random() * 0.4) / J.mod.elites;
    lanzaBandada(false);
  }
}
// una bandada en V que cruza la pantalla (también la que te manda un rival en la Carrera: más larga)
function lanzaBandada(rival) {
  const J = JUEGO, izq = Math.random() < 0.5, y0 = J.yo.y - 40 - Math.random() * 60, n = 7 + Math.min(8, Math.floor(J.casilla / 6)) + (rival ? 4 : 0);
  for (let i = 0; i < n; i++) {
    const fila = Math.ceil(i / 2), lado = i % 2 ? 1 : -1;
    const e = creaEnemigo('bandada', izq ? -20 - fila * 12 : CFG.W + 20 + fila * 12, y0 + lado * fila * 9);
    if (e) { e.vx = (izq ? 1 : -1) * e.vel; e.vy = 8; }
  }
  if (!rival) aviso(tr('¡BANDADA!'), '#9fe0ff');
  SONIDO.bandada();
}

function avanzaEnemigos(dt) {
  const J = JUEGO, yo = J.yo, l = ENE.lista, par = J.cuadro & 1;
  // fuera los muertos de la ronda anterior
  for (let i = ENE.n - 1; i >= 0; i--) if (l[i].hp <= 0) ENE.quita(i);
  llenaRejilla(J.camY);
  for (let i = 0; i < ENE.n; i++) {
    const e = l[i]; e.t += dt; if (e.flash > 0) e.flash -= dt; if (e.cdPl > 0) e.cdPl -= dt;
    if (e.caida > 0) { e.caida -= dt; if (e.caida <= 0) { estallido(e.x, e.y + 4, 4, '#c9b98a', 30, 0.3, 2, 0); } continue; }   // cayendo del cielo (el Pozo): todavía no toca el suelo
    const dx = yo.x - e.x, dy = yo.y - e.y, d = Math.hypot(dx, dy) || 1;
    let qx = 0, qy = 0;
    if (e.tipo === 'bandada') {
      e.x += e.vx * dt; e.y += e.vy * dt;
      if ((e.vx > 0 && e.x > CFG.W + 150) || (e.vx < 0 && e.x < -150)) e.hp = 0;
    } else if (e.tipo === 'jefe') { avanzaJefe(e, dt, dx / d, dy / d, d); }
    else {
      const propio = e.tipo === 'parca' ? mueveParca(e, dt, dx / d, dy / d, d) : e.tipo.startsWith('mj-') ? mueveMinijefe(e, dt, dx / d, dy / d, d) : muevePropio(e, dt, dx / d, dy / d, d);
      if (propio) { qx = propio[0]; qy = propio[1]; }
      else if (e.tipo === 'albatros') {
        const D = CFG.enemigos.albatros, lejos = d > D.distancia;
        qx = lejos ? dx / d : -dx / d * 0.6 - dy / d * 0.8; qy = lejos ? dy / d : -dy / d * 0.6 + dx / d * 0.8;
        e.cd -= dt;
        if (e.cd <= 0 && d < 150) { e.cd = D.disparo * (0.8 + Math.random() * 0.4); const abanico = enTierra('castillo') ? 3 : 1; for (let q = 0; q < abanico; q++) { const an = Math.atan2(dy, dx) + (q - (abanico - 1) / 2) * 0.3; disparaBala(e.x, e.y, Math.cos(an) * 70, Math.sin(an) * 70, D.bala * (1 + J.casilla * 0.015), 'bala'); } }
      } else { qx = dx / d; qy = dy / d; }
      // separación entre vecinos (la mitad de las ocas cada fotograma)
      if ((i & 1) === par) {
        const n = enemigosCerca(e.x, e.y, e.r * 2.2); let sx = 0, sy = 0, c = 0;
        for (let k = 0; k < n && c < 6; k++) { const o = l[CERCA[k]]; if (o === e) continue; const ox = e.x - o.x, oy = e.y - o.y, dd = ox * ox + oy * oy, rr = (e.r + o.r) * 0.9; if (dd < rr * rr && dd > 0.01) { const di = Math.sqrt(dd); sx += ox / di * (rr - di); sy += oy / di * (rr - di); c++; } }
        e.sx = sx * 7; e.sy = sy * 7;
      }
      if (e.raiz > 0) e.raiz -= dt;
      if (e.lento > 0) e.lento -= dt;
      const vel = e.raiz > 0 ? 0 : e.vel * (e.lento > 0 ? 0.5 : 1);   // y la tinta (js/armas4.js) la frena   // atrapada (cepo, raíces, gaita del Diablo)
      e.vx += (qx * vel - e.vx) * Math.min(1, dt * 4); e.vy += (qy * vel - e.vy) * Math.min(1, dt * 4);
      e.x += (e.vx + e.kx + (e.sx || 0)) * dt; e.y += (e.vy + e.ky + (e.sy || 0)) * dt;
      const fr = Math.max(0, 1 - dt * 7); e.kx *= fr; e.ky *= fr;
      // muy lejos: vuelve a entrar por delante (como en los survivors)
      if (d > PAN.H * 1.25 && e.tipo !== 'gorda' && !e.tipo.startsWith('mj-') && e.tipo !== 'parca') { const [x, y] = puntoBorde(); e.x = x; e.y = y; }
    }
    // toca al jugador
    const rr = e.r * 0.8 + CFG.jugador.radio;
    if (e.hp > 0 && !e.oculta && J.invul <= 0 && J.salto <= 0 && (e.x - yo.x) ** 2 + (e.y - yo.y) ** 2 < rr * rr) { heridaJugador(e.dano, e.x, e.y); if (J.st.espinas) danar(e, J.st.espinas * J.st.dano, (e.x - yo.x) / d, (e.y - yo.y) / d, 120, true); }
  }
  avanzaBalas(dt);
}

function disparaBala(x, y, vx, vy, dano, spr, r = 3) {
  const b = BALAS.saca(); if (!b) return null;
  b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.dano = dano; b.vida = 4; b.spr = spr; b.r = r; b.rebota = 0; b.frena = 0;
  return b;
}
function avanzaBalas(dt) {
  const J = JUEGO, yo = J.yo, l = BALAS.lista;
  for (let i = BALAS.n - 1; i >= 0; i--) {
    const b = l[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.vida -= dt; if (b.rebota) rebotaHoz(b);
    if (b.vida <= 0) { BALAS.quita(i); continue; }
    const rr = b.r + CFG.jugador.radio * 0.8;
    if (J.invul <= 0 && J.salto <= 0 && (b.x - yo.x) ** 2 + (b.y - yo.y) ** 2 < rr * rr) { heridaJugador(b.dano, b.x, b.y); if (b.frena) J.frenado = b.frena; BALAS.quita(i); }
  }
}

// --- daño y bajas ---
function danar(e, d, nx, ny, empuje, silencioso, critSeguro) {
  if (e.hp <= 0 || e.oculta) return;
  const crit = critSeguro || Math.random() < JUEGO.st.crit;
  if (crit) d *= 2.2;
  d *= escudoArmadura(e, nx, ny); if (d < 1) { texto(e.x, e.y - e.r, tr('¡BLOQUEADO!'), '#c9d3ff', 5, 0.5); return; }
  if (frenaJefe(e, d)) return;   // el escudo de los jefes y sus tramos de vida (js/jefes2.js)
  e.hp -= d; e.flash = 0.09;
  if (e.tipo === 'jefe' && esCoop()) JUEGO.carrera.danoJefe += d;   // la vida de la Oca Madre es de todos
  const kb = e.tipo === 'jefe' || e.tipo === 'parca' || e.tipo.startsWith('mj-') ? empuje * 0.05 : e.tipo === 'gorda' ? empuje * 0.35 : empuje;
  e.kx += nx * kb; e.ky += ny * kb;
  JUEGO.danoTotal += d;
  if (!silencioso || crit) texto(e.x, e.y - e.r, crit ? Math.round(d) + '!' : String(Math.round(d)), crit ? '#ffd34d' : '#ffffff', crit ? 9 : 6, crit ? 0.8 : 0.55);
  if (crit) { estallido(e.x, e.y, 4, '#ffe680', 80, 0.25, 1.6, 2); }
  if (e.hp <= 0) mata(e);
}

function mata(e) {
  const J = JUEGO;
  J.bajas++; J.combo++; J.comboT = 2.2;
  if (J.st.vampiro && J.bajas % J.st.vampiro === 0) J.vida = Math.min(J.st.vidaMax, J.vida + J.mod.cura);   // Pico vampiro: 1 de vida cada tantas bajas
  bajaEncierro(e);
  estallido(e.x, e.y, e.tipo === 'gorda' ? 22 : 7, e.tipo === 'albatros' ? '#b9c4b0' : '#ece6d6', 70, 0.7, 2.4, 1, 30);
  estallido(e.x, e.y, 3, '#c21b1b', 50, 0.4, 1.8, 0, 60);
  const xp = e.xp * (e.pozo || JUEGO.minijefe ? 2 : 1);
  if (e.tipo === 'jefe') { jefeMuere(e); return; }
  if (e.tipo === 'parca') { muereParca(e); return; }
  if (e.tipo.startsWith('mj-')) muereMinijefe(e);
  muerePropio(e);
  if (e.tipo === 'gorda') {
    suelta('cofre', e.x, e.y, 1); if (Math.random() < 0.35) suelta('iman', e.x + 10, e.y, 1);
    tiembla(4); congela(0.06); anillo(e.x, e.y, 40, '#ffb04d', 0.4, 4); SONIDO.muereGorda(); vibra(40);
  } else SONIDO.muere();
  if (xp > 0) suelta('xp', e.x, e.y, xp * (JUEGO.st.plumas || 1));
  if (Math.random() < CFG.monedaProb) suelta('moneda', e.x + 4, e.y, 1);
  if (Math.random() < 0.004) suelta('pollo', e.x - 4, e.y, 1);
  hitosCombo();
}

function suelta(tipo, x, y, valor) {
  let p = PLUMAS.saca();
  if (!p) {   // lleno: la experiencia se suma a una pluma que ya está (se vuelve de las gordas)
    if (tipo !== 'xp') { p = PLUMAS.lista.find(o => o.tipo === 'xp'); if (!p) return; }
    else { const o = PLUMAS.lista[(Math.random() * PLUMAS.n) | 0]; if (o.tipo === 'xp') o.valor += valor; return; }
  }
  p.tipo = tipo; p.resu = false; p.x = x + (Math.random() - 0.5) * 6; p.y = y + (Math.random() - 0.5) * 6; p.valor = valor; p.atraida = false; p.t = 0;
  const a = Math.random() * 6.283; p.vx = Math.cos(a) * 30; p.vy = Math.sin(a) * 30;
}

// --- la Oca Madre ---
function apareceJefe() {
  const J = JUEGO, yc = yCentro(CFG.jardin) - CFG.altoCasilla * 0.6;
  const e = creaEnemigo('jefe', CFG.W / 2, yc - 30);
  J.jefe = e; e.fase = 0; e.f2 = 2.5;
  if (esCoop()) { e.hpMax = e.hp = e.hpMax * (1 + 0.8 * J.carrera.rivales.size); e.hp -= J.carrera.danoPendiente || 0; J.carrera.danoPendiente = 0; }
  aviso(tr('¡LA OCA MADRE!'), '#ff4d6b', 3); SONIDO.jefe(); tiembla(8); destella('#ff2d4d', 0.5); vibra(200);
  for (let i = ENE.n - 1; i >= 0; i--) { const o = ENE.lista[i]; if (o !== e) { o.hp = 0; estallido(o.x, o.y, 4, '#ece6d6', 40, 0.4, 2, 1); } }
}
function avanzaJefe(e, dt, ux, uy, d) {
  const J = JUEGO, furia = e.hp < e.hpMax * 0.5;
  e.f2 -= dt;
  avanzaJefe2(e, dt, furia);   // escudo, zonas rojas y gran ataque (js/jefes2.js)
  if (e.fase === 0) {   // persigue despacio y llama a sus crías
    e.vx = ux * e.vel; e.vy = uy * e.vel;
    if (e.f2 <= 0) { e.fase = 1; e.f2 = 0.9; e.cd = 0; }
  } else if (e.fase === 1) {   // anillo de huevos
    e.vx *= 0.9; e.vy *= 0.9; e.cd -= dt;
    if (e.cd <= 0) {
      e.cd = furia ? 0.3 : 0.45; const n = furia ? 18 : 14, giro = e.t * 0.7;
      for (let i = 0; i < n; i++) { const a = giro + i * 6.283 / n; disparaBala(e.x + Math.cos(a) * 20, e.y + Math.sin(a) * 20, Math.cos(a) * 52, Math.sin(a) * 52, 12, 'huevojefe', 4); }
      SONIDO.jefeTiro();
    }
    if (e.f2 <= 0) { e.fase = 2; e.f2 = 0.7; aviso(tr('¡CARGA!'), '#ff4d6b', 0.8); SONIDO.jefeCarga(); }
  } else if (e.fase === 2) {   // se prepara y embiste
    e.vx = -ux * 10; e.vy = -uy * 10;
    if (e.f2 <= 0) { e.fase = 3; e.f2 = 0.55; e.cx = ux * (furia ? 260 : 210); e.cy = uy * (furia ? 260 : 210); }
  } else {
    e.vx = e.cx; e.vy = e.cy; if ((J.cuadro & 3) === 0) estallido(e.x, e.y + 14, 2, '#c9b98a', 30, 0.5, 2.5, 0);
    if (e.f2 <= 0) {
      e.fase = 0; e.f2 = furia ? 1.6 : 2.6; tiembla(3);
      const n = furia ? 6 : 4; for (let i = 0; i < n; i++) { const a = i * 6.283 / n; creaEnemigo('oca', e.x + Math.cos(a) * 34, e.y + Math.sin(a) * 34); }
    }
  }
  e.x += (e.vx + e.kx) * dt; e.y += (e.vy + e.ky) * dt; e.kx *= 0.9; e.ky *= 0.9;
  // no se sale del jardín
  const top = yTecho() + 30, fondo = yCentro(CFG.jardin) + CFG.altoCasilla * 1.4;
  e.x = clamp(e.x, 30, CFG.W - 30); e.y = clamp(e.y, top, fondo);
  if (!e.furia && furia) { e.furia = true; aviso(tr('¡FURIA!'), '#ff2d2d', 1.5); destella('#ff2d2d', 0.4); tiembla(6); }
}
function jefeMuere(e) {
  const J = JUEGO;
  J.jefe = null; J.victoria = true;
  if (esCoop()) mandaCarrera({ t: 'v' });
  for (let i = 0; i < 6; i++) estallido(e.x + (Math.random() - 0.5) * 50, e.y + (Math.random() - 0.5) * 50, 20, i % 2 ? '#ffd34d' : '#ece6d6', 160, 1.4, 3, 1, 20);
  for (let i = 0; i < 40; i++) suelta('moneda', e.x + (Math.random() - 0.5) * 60, e.y + (Math.random() - 0.5) * 40, 1);
  for (let i = ENE.n - 1; i >= 0; i--) ENE.lista[i].hp = 0;
  BALAS.vacia();
  tiembla(9); destella('#ffd34d', 1); congela(0.25); vibra([80, 40, 160]);
  SONIDO.victoria(); J.tVictoria = 3.2;
}

;
// Fans of Goose · EL DADO ES TUYO: como en el Juego de la Oca, avanzas tirando el dado (dos toques, el botón del dado o espacio).
// Sale un número y se abren las barreras hasta esa casilla: vas tú andando (el CAMINO, js/barreras.js) y paras en la que toque. Pares, bendición
// mientras dura el tramo (2 Prisa, 4 Gigante, 6 Doble daño); impares, maldición (1 Horda doble, 3 Patas de plomo, 5 Controles al revés).
// Con la barra de plumas llena el dado sale BENDITO (solo pares y una casilla más). Al salir de la Posada el dado sale MALDITO (impar).
'use strict';

const CARAS = {
  1: { nombre: 'HORDA DOBLE', desc: 'El doble de ocas', bueno: false, color: '#ff4d4d' },
  2: { nombre: 'PRISA', desc: 'Corres mucho más', bueno: true, color: '#6bf2ff' },
  3: { nombre: 'PATAS DE PLOMO', desc: 'Vas más lento', bueno: false, color: '#ff8a4d' },
  4: { nombre: 'GIGANTE', desc: 'Armas más grandes', bueno: true, color: '#7dff6b' },
  5: { nombre: 'CONTROLES AL REVÉS', desc: 'Izquierda es derecha', bueno: false, color: '#c9a0ff' },
  6: { nombre: 'DOBLE DAÑO', desc: '¡Todo pega el doble!', bueno: true, color: '#ffd34d' },
};

function nuevoDado() { return { rodando: 0, cara: 0, efecto: 0, quedan: 0, mostrar: 0, bendito: false, maldito: false, soloPares: false, soloImpares: false, extra: 0 }; }

// ¿se puede tirar ahora?
const puedeTirar = () => { const J = JUEGO; return J.modo === 'juego' && J.fase === 'parado' && !J.minijefe && !J.trato && J.dado.rodando <= 0 && J.salto <= 0 && J.caida <= 0 && J.muerto <= 0 && !J.jefe && !J.victoria && J.casilla < CFG.jardin; };

function tirarDado(opciones) {
  const J = JUEGO, D = J.dado; if (!puedeTirar()) return false;
  const o = opciones || {};
  salePosada();
  D.rodando = 1.0; D.cara = 0; D.extra = 0;
  D.soloPares = !!o.soloPares || D.bendito; D.soloImpares = !D.soloPares && (!!o.soloImpares || D.maldito);
  if (D.bendito) { D.extra = 1; D.bendito = false; J.impulso = 0; J.avisoImpulso = false; }
  D.maldito = false;
  J.yo.moviendo = false; cierraTutoDado();
  SONIDO.dadoRueda(); vibra(20);
  return true;
}
// la Tirada de la suerte (casillas 26 y 53): sale sola y siempre par
function tiradaSuerte() { aviso(tr('¡TIRADA DE LA SUERTE!'), '#ffe9a8', 1.3); tirarDado({ soloPares: true }); }

function avanzaDado(dt) {
  const J = JUEGO, D = J.dado;
  if (D.quedan > 0) { D.quedan -= dt; if (D.quedan <= 0) { D.efecto = 0; SONIDO.dadoFin(); } }
  if (D.mostrar > 0) D.mostrar -= dt;
  if (D.rodando <= 0) return;
  D.rodando -= dt;
  if ((J.cuadro % 4) === 0) SONIDO.dadoTic();
  if (D.rodando > 0) return;
  // ha caído: la cara
  let c = 1 + ((azarDado() * 6) | 0);   // azarDado: en el Tablero del día, los mismos dados para todos (js/desafios.js)
  if (D.soloPares) c = 2 * (1 + ((azarDado() * 3) | 0));
  if (D.soloImpares) c = 1 + 2 * ((azarDado() * 3) | 0);
  if (maldita('sinseis') && c === 6) c = 4;
  // al principio el dado da pasos cortos (1-3 en el Bosque, 1-4 en el Pantano): la partida dura más y se aprende con calma
  const tope = J.casilla < 11 ? 3 : J.casilla < 21 ? 4 : 6; if (c > tope) c = tope;
  D.cara = c; D.efecto = c; D.quedan = 99; D.mostrar = 1.6;   // el efecto dura todo el tramo (lo cierra la llegada, +3 s)
  const F = CARAS[c];
  aviso(tr(F.nombre), F.color, 1.6); aviso2(tr('{n} casillas', { n: c + D.extra }));
  if (F.bueno) { destella(F.color, 0.3); SONIDO.dadoBueno(c === 6); if (c === 6) { tiembla(4); congela(0.1); } }
  else { destella('#ff2d2d', 0.25); SONIDO.dadoMalo(); tiembla(3); }
  vibra(F.bueno ? 30 : [40, 30, 40]);
  empiezaTramo(c + D.extra);
}
// al llegar a la casilla, el efecto del dado aguanta 3 s más
function cierraEfectoDado() { const D = JUEGO.dado; if (D.efecto) D.quedan = Math.min(D.quedan, 3); }

const invertido = () => JUEGO.dado.efecto === 5 && JUEGO.dado.quedan > 0;
const multiVel = () => (JUEGO.dado.efecto === 2 ? 1.45 : JUEGO.dado.efecto === 3 ? 0.7 : 1) * frenadoNieve() * (poderRueda('prisa') ? 1.3 : 1);   // y la Rueda de la fortuna (js/armas4.js)

// el dado en pantalla: grande en el centro mientras rueda; el botón TIRA EL DADO cuando estás parado; el efecto en marcha en su esquina
function pintaDado() {
  const J = JUEGO, D = J.dado, W = PAN.W;
  if (D.rodando > 0) {
    const k = 1 - D.rodando, y = 120 + Math.abs(Math.sin(k * 9)) * (1 - k) * -40, x = W / 2 + Math.sin(k * 5) * 30 * (1 - k);
    const cara = 1 + ((J.t * 18) | 0) % 6;
    G.globalAlpha = 0.5; disco(x, 142, Math.round(14 * (0.6 + k * 0.4)), 4, '#000'); G.globalAlpha = 1;
    pintaGirado('dadogrande' + cara, x, y, k * 14 * (1 - k * 0.7), 1);
    return;
  }
  if (D.mostrar > 0) { const k = Math.min(1, (1.6 - D.mostrar) * 6); pinta('dadogrande' + D.cara, W / 2, 120, false, false, 0.6 + k * 0.4); }
  // la esquina derecha: el efecto en marcha
  const x = W - 16, y = 46;
  if (D.efecto && D.quedan > 0) {
    pinta('dado' + D.efecto, x, y, false, false, 1.3);
    const F = CARAS[D.efecto];
    arcoPixel(x, y, 12, -1.57, -1.57 + 6.283 * Math.min(1, D.quedan / 3), 2, F.color);
  }
  // el botón del dado: abajo a la izquierda, enfrente del de la habilidad (donde llega el pulgar). Su aro dorado es el Impulso:
  // las plumas doradas lo llenan y, lleno, el dado se vuelve de oro (el próximo sale bendito)
  if (J.modo !== 'juego') return;
  if (puedeRetirar()) { pintaRetirar(); return; }
  const bx = 26, by = PAN.H - 60, puede = puedeTirar(), ki = D.bendito ? 1 : Math.min(1, J.impulso / plumasDado());
  const pulso = puede ? 1 + Math.sin(J.t * 6) * 0.05 : 1, col = D.bendito ? '#ffd34d' : D.maldito ? '#c9a0ff' : '#f6e7b8';
  disco(bx, by, 17, 17, '#120808'); disco(bx, by, 15.5, 15.5, D.bendito ? '#8a5a10' : puede ? '#3a2a1a' : '#24170f');
  if (puede) { G.globalAlpha = 0.3 + Math.sin(J.t * 6) * 0.15; disco(bx, by, Math.round(15 * pulso), Math.round(15 * pulso), col); G.globalAlpha = 1; }
  // el aro de plumas (gris de fondo, dorado lo que llevas)
  arcoPixel(bx, by, 19.5, 0, 6.283, 2, '#2a1a10');
  if (ki > 0) arcoPixel(bx, by, 19.5, -1.57, -1.57 + 6.283 * ki, 2, D.bendito && ((J.t * 6) | 0) % 2 ? '#fff2a8' : '#ffd34d');
  G.globalAlpha = puede ? 1 : J.fase === 'camino' ? 0.18 : 0.45;   // caminando, el dado casi se apaga y se lee la casilla de destino
  if (D.bendito) pintaDadoOro(bx, by + (puede ? Math.sin(J.t * 5) : 0), 0.62 * pulso);
  else if (SPR['s-dado']) pinta('s-dado', bx, by + (puede ? Math.sin(J.t * 5) : 0), false, false, 0.7 * pulso);
  else pintaGirado('dadogrande' + (1 + ((J.t * 0.8) | 0) % 6), bx, by, puede ? Math.sin(J.t * 2) * 0.15 : 0, 0.55 * pulso);
  G.globalAlpha = 1;
  if (D.bendito) texto2(tr('¡DADO BENDITO!'), bx + 2, by - 28, 7, '#ffd34d', 'left');
  else if (D.maldito) texto2(tr('DADO MALDITO'), bx + 2, by - 28, 7, '#c9a0ff', 'left');
  else if (puede) texto2(tr('TIRA EL DADO'), bx - 14, by - 28, 7, '#fff4dc', 'left');
  else if (J.minijefe && J.minijefe.hp > 0) texto2(esParca(J.minijefe) ? tr('VENCE A LA PARCA') : tr('VENCE AL GUARDIÁN'), bx - 14, by - 28, 7, '#ff8a6b', 'left');   // por qué no se puede tirar
  else if (J.jefe) texto2(tr('VENCE A LA OCA MADRE'), bx - 14, by - 28, 7, '#ff8a6b', 'left');
  else if (J.fase === 'camino') { texto2(tr('Ve a la casilla {n}', { n: J.destino }), bx - 14, by - 28, 7, '#ffd34d', 'left'); texto2(String(J.destino), bx, by + 1, 13, '#ffd34d', 'center', FUENTE_G, 400, 0.3); }   // el dado se enciende al llegar
  if (puede) BOTONES.push({ x: bx - 24, y: by - 24, w: 48, h: 48, accion: () => tirarDado() });
}

// el dado de oro: el mismo dibujo teñido de dorado (se hace una vez y se guarda)
let DADO_ORO = null;
function pintaDadoOro(x, y, esc) {
  const S = SPR['s-dado'] || SPR.dadogrande6; if (!S) return;
  if (!DADO_ORO || DADO_ORO.de !== S.n) {
    const c = lienzo(S.n.width, S.n.height), o = c.getContext('2d');
    o.drawImage(S.n, 0, 0); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = 0.55; o.fillStyle = '#ffc21a'; o.fillRect(0, 0, c.width, c.height);
    DADO_ORO = { c, de: S.n, w: S.w, h: S.h };
  }
  const w = DADO_ORO.w * esc, h = DADO_ORO.h * esc;
  G.drawImage(DADO_ORO.c, x - w / 2, y - h / 2, w, h);
}

// la Segunda tirada (tienda): nada más tirar, mientras no hayas cruzado ninguna barrera, puedes volver a tirar una vez por partida
const puedeRetirar = () => { const J = JUEGO; return (J.redado || 0) > 0 && J.fase === 'camino' && J.paso === J.casilla && J.tramoT < 5 && J.dado.rodando <= 0; };
function retira() {
  const J = JUEGO, D = J.dado; if (!puedeRetirar()) return;
  J.redado--; J.fase = 'parado'; J.destino = J.casilla; D.efecto = 0; D.quedan = 0; D.mostrar = 0;
  aviso(tr('¡OTRA VEZ!'), '#ffd34d', 1); tirarDado();
}
function pintaRetirar() {
  const J = JUEGO, bx = 26, by = PAN.H - 60, k = 1 - J.tramoT / 5;
  disco(bx, by, 17, 17, '#120808'); disco(bx, by, 15.5, 15.5, '#7a3a10');
  arcoPixel(bx, by, 19.5, -1.57, -1.57 + 6.283 * k, 2, '#ffd34d');
  if (SPR['ic-redado']) icono('redado', bx, by, 13); else pintaGirado('dadogrande' + (1 + ((J.t * 6) | 0) % 6), bx, by, Math.sin(J.t * 8) * 0.3, 0.5);
  texto2(tr('¿OTRA VEZ?'), bx - 14, by - 28, 7, '#ffd34d', 'left');
  BOTONES.push({ x: bx - 24, y: by - 24, w: 48, h: 48, accion: () => retira() });
}

;
// Fans of Goose · El ritmo del Juego de la Oca: PARADO en una casilla (te defiendes, recoges plumas y decides cuándo tirar), el CAMINO
// (se abren las barreras hasta donde diga el dado y vas tú andando, js/barreras.js) y la LLEGADA, que resuelve la casilla: de oca a oca, el Puente (6→12, un puente de
// cuerda que se cae), el Pozo (19: encerrado, caen ocas del cielo), la Posada (31: tienda y descanso, con dado maldito al salir),
// las tiradas de la suerte (26 y 53), la Cárcel (52: entre barrotes), la Muerte (58) y el Jardín (63).
'use strict';

const ESC = { pozoMata: 28, carcelMata: 20, puenteAncho: 64 };

// --- el tramo: hasta dónde llega la tirada ---
function empiezaTramo(n) {
  const J = JUEGO;
  let destino = Math.min(CFG.jardin, J.casilla + n);
  // las puertas de las tierras y la Muerte no se saltan: el tramo se corta ahí (el minijefe te espera)
  for (let t = J.casilla + 1; t < destino; t++) if ((casillaEs.puerta(t) && !J.puertas.has(t)) || (casillaEs.muerte(t) && !J.parcaHecha)) { destino = t; break; }
  empiezaCamino(destino);   // se abren las barreras y vas andando tú (js/barreras.js)
}
const velTramo = () => JUEGO.st.vel * 1.6 * multiVel();   // el ritmo del Puente (las tablas se caen detrás)

// --- la llegada: para en la casilla y la resuelve ---
function llegada(t) {
  const J = JUEGO, yo = J.yo;
  J.casilla = t; J.mejorCasilla = Math.max(J.mejorCasilla, t); J.fase = 'parado'; J.escena = null; J.quieto = 0; J.mejorY = Math.min(J.mejorY, yCentro(t)); J.sinAvanzar = 0;
  yo.y = clamp(yo.y, -t * TH + 6, -(t - 1) * TH - 6); yo.moviendo = false;   // ya estás dentro: te quedas donde pisas
  cierraEfectoDado();
  tiembla(2.5); anillo(yo.x, yo.y, 36, '#f6e7b8', 0.35, 3); SONIDO.aterriza(); vibra(15);
  const nombre = nombreCasilla(t);
  if (t === CFG.jardin) { aviso(tr('EL JARDÍN DE LA OCA'), '#7dff6b', 2.2); return; }
  if (CFG.ocaSalta[t]) { saltoOca(ESPECIALES.find(e => e.tipo === 'oca' && e.t === t)); return; }
  if (casillaEs.puerta(t) && !J.puertas.has(t)) { J.puertas.add(t); empiezaMinijefe(t); return; }
  if (llegadaCamino(t)) return;   // Fuente, Mercader, Altar o Tesoro (js/caminos.js)
  if (casillaEs.puente(t)) { empiezaPuente(t, J.casillas.puenteA); return; }
  if (casillaEs.pozo(t)) { empiezaEncierro('pozo'); return; }
  if (casillaEs.carcel(t)) { empiezaEncierro('carcel'); return; }
  if (casillaEs.posada(t)) { if (maldita('sinposada')) { aviso(tr('POSADA CERRADA'), '#c9a0ff', 1.6); aviso2(tr('La maldición de esta noche')); return; } empiezaPosada(); return; }
  if (casillaEs.dado(t)) { aviso(tr('DE DADO A DADO'), '#ffe9a8', 1.2); J.suerteT = 0.9; return; }
  if (casillaEs.muerte(t)) { if (J.parcaHecha) { aviso(tr('LA MUERTE'), '#ff2d2d', 1.2); aviso2(tr('Ya no está. Sigue')); return; } empiezaParca(); return; }
  if (casillaEs.laberinto(t)) { J.dado.maldito = true; aviso(tr('EL LABERINTO'), '#c9a0ff', 1.6); aviso2(tr('Te pierdes: el próximo dado sale maldito')); return; }
  aviso(nombre ? tr(nombre) : tr('CASILLA {n}', { n: t }), '#f6e7b8', 1.1);
  if (t % 10 === 0) SONIDO.casilla();
}

// --- parado: te mueves por la casilla, las ocas aprietan cuanto más tardas ---
function avanzaParado(dt) {
  const J = JUEGO, yo = J.yo;
  J.quieto += dt;
  if (J.suerteT > 0) { J.suerteT -= dt; if (J.suerteT <= 0 && puedeTirar()) tiradaSuerte(); }
  let mx = ENTRADA.mx, my = ENTRADA.my; if (invertido()) { mx = -mx; my = -my; }
  const m = Math.hypot(mx, my), posada = J.escena && (J.escena.tipo === 'posada' || J.escena.tipo === 'mercader');
  yo.moviendo = m > 0.12 && !posada;
  const v = yo.moviendo ? J.st.vel * multiVel() * velTierra() * Math.min(1, m) : 0;
  const [vx, vy] = hielo(yo.moviendo ? mx / Math.max(1, m) * v : 0, yo.moviendo ? my / Math.max(1, m) * v : 0, dt);   // en el Lago Helado, resbalas (js/tierras2.js)
  yo.x += vx * dt; yo.y += vy * dt;
  if (yo.moviendo) { yo.miraX = mx / m; yo.miraY = my / m; yo.anda += dt * 10; }
  // encerrado: el Pozo es un círculo, la Cárcel un cuadrado
  const E = J.escena;
  if (E && (E.tipo === 'pozo' || E.tipo === 'carcel')) {
    if (E.tipo === 'pozo') { const dx = yo.x - E.cx, dy = yo.y - E.cy, d = Math.hypot(dx, dy); if (d > E.r - 7) { yo.x = E.cx + dx / d * (E.r - 7); yo.y = E.cy + dy / d * (E.r - 7); } }
    else { yo.x = clamp(yo.x, E.cx - E.r + 7, E.cx + E.r - 7); yo.y = clamp(yo.y, E.cy - E.r + 7, E.cy + E.r - 7); }
    avanzaEncierro(dt);
    return;
  }
  // en la casilla: por delante y por detrás no se pasa (se avanza con el dado), pero por los lados está el vacío: si te sales, te caes
  const t = J.casilla;
  const top = t >= CFG.jardin ? yTecho() + 10 : -t * TH + 6, bottom = -(t - 1) * TH - 6;
  yo.y = clamp(yo.y, top, bottom);
}

// --- el Puente: de puente a puente y tiro porque me lleva la corriente ---
// la primera puerta sin vencer (o la Muerte) entre de y a: ni el Puente ni las ocas la saltan
function topePuerta(de, a) { const J = JUEGO; for (let t = de + 1; t <= a; t++) if ((casillaEs.puerta(t) && !J.puertas.has(t)) || (casillaEs.muerte(t) && !J.parcaHecha)) return t; return a; }
function empiezaPuente(de, a) {
  const J = JUEGO; a = topePuerta(de, a);
  J.fase = 'escena'; J.escena = { tipo: 'puente', de, a, x0: centroX(de), x1: centroX(a), y0: yCentro(de), y1: yCentro(a), tAlb: 0.6 };
  J.destino = a; J.yo.x = centroX(de);
  aviso(tr('¡DE PUENTE A PUENTE!'), '#9fe0ff', 1.8); aviso2(tr('y tiro porque me lleva la corriente'));
  SONIDO.oca(); tiembla(3);
}
function xPuente(y) { const E = JUEGO.escena, k = clamp((y - E.y0) / (E.y1 - E.y0), 0, 1); return E.x0 + (E.x1 - E.x0) * k; }
function avanzaPuente(dt) {
  const J = JUEGO, yo = J.yo, E = J.escena;
  let mx = ENTRADA.mx; if (invertido()) mx = -mx;
  yo.x += mx * J.st.vel * 1.2 * dt;
  yo.y -= velTramo() * 0.75 * dt; yo.moviendo = true; yo.anda += dt * 14; yo.miraY = -1;
  // tablas que crujen y saltan
  if ((J.cuadro % 3) === 0) particula(xPuente(yo.y) + (Math.random() - 0.5) * ESC.puenteAncho, yo.y + 10, (Math.random() - 0.5) * 30, 40, 0.5, 2.5, '#6e4426', 90, 3);
  E.tAlb -= dt;
  if (E.tAlb <= 0) { E.tAlb = 0.9; const lado = Math.random() < 0.5 ? -40 : CFG.W + 40; creaEnemigo('albatros', lado, yo.y - 40 - Math.random() * 60); }
  if (yo.y <= E.y1) { J.escena = null; llegada(E.a); }
}

// --- el Pozo y la Cárcel: encerrado hasta tumbar N ocas (que caen del cielo) ---
function empiezaEncierro(tipo) {
  const J = JUEGO, t = J.casilla, n = Math.round((tipo === 'pozo' ? ESC.pozoMata : ESC.carcelMata) * (1 + t * 0.012));
  J.fase = 'parado'; J.escena = { tipo, cx: centroX(t), cy: yCentro(t), r: tipo === 'pozo' ? 44 : 38, restan: n, total: n, tCae: 0.4, t: 0 };
  J.yo.x = centroX(t); J.yo.y = yCentro(t);
  for (let i = ENE.n - 1; i >= 0; i--) { const e = ENE.lista[i]; if (e.tipo !== 'jefe' && Math.hypot(e.x - J.yo.x, e.y - J.yo.y) < 110) e.hp = 0; }
  if (tipo === 'pozo') { aviso(tr('¡EL POZO!'), '#7dff6b', 1.8); aviso2(tr('Tumba {n} ocas para salir: dan el doble', { n })); SONIDO.pozo(); }
  else { aviso(tr('¡LA CÁRCEL!'), '#c9d3ff', 1.8); aviso2(tr('Entre barrotes hasta tumbar {n} ocas', { n })); SONIDO.muerte(); }
  tiembla(5); vibra(80);
}
function avanzaEncierro(dt) {
  const J = JUEGO, E = J.escena; E.t += dt;
  E.tCae -= dt;
  if (E.tCae <= 0 && E.restan > 0) {
    E.tCae = Math.max(0.12, 0.42 - E.t * 0.012);
    const n = 1 + (Math.random() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, d = Math.random() * (E.r - 10);
      const e = creaEnemigo(Math.random() < 0.12 && E.tipo === 'carcel' ? 'gorda' : 'oca', E.cx + Math.cos(a) * d, E.cy + Math.sin(a) * d);
      if (e) { e.caida = 0.7; e.pozo = true; }
    }
  }
  if (E.restan <= 0) {
    J.escena = null; J.quieto = 0;
    estallidoPozo(); aviso(E.tipo === 'pozo' ? tr('¡FUERA DEL POZO!') : tr('¡LIBRE!'), '#7dff6b', 1.5);
    for (let i = 0; i < 6; i++) suelta('xp', E.cx + (Math.random() - 0.5) * 40, E.cy + (Math.random() - 0.5) * 40, 3);
    if (E.tipo === 'carcel') suelta('cofre', E.cx, E.cy - 20, 1);
  }
}
// cada oca del encierro que cae, una menos
function bajaEncierro(e) { const E = JUEGO.escena; if (E && E.restan > 0 && e.pozo) E.restan--; }

// --- la Posada: descanso, tienda y dado maldito al salir ---
const POSADA = [
  { id: 'asada', nombre: 'Oca asada', desc: 'Te cura del todo', coste: 12, icono: 'pollo' },
  { id: 'carta', nombre: 'Una ronda más', desc: 'Elige una mejora ahora', coste: 30, icono: 'cadencia' },
  { id: 'bendito', nombre: 'Dado bendito', desc: 'El próximo dado sale par, +1', coste: 20, icono: 'dado6' },
  { id: 'cofre', nombre: 'Cofre del posadero', desc: '1, 3 o 5 mejoras al azar', coste: 45, icono: 'moneda' },
];
function empiezaPosada() {
  const J = JUEGO;
  J.fase = 'parado'; J.escena = { tipo: 'posada', compradas: {} };
  for (let i = ENE.n - 1; i >= 0; i--) ENE.lista[i].hp = 0; BALAS.vacia();
  J.vida = Math.min(J.st.vidaMax, J.vida + J.st.vidaMax * 0.4 * J.mod.cura);
  aviso(tr('LA POSADA'), '#ffb86b', 1.8); aviso2(tr('Descansa y compra. Al salir, el dado sale maldito'));
  anillo(J.yo.x, J.yo.y, 90, '#ffb86b', 0.8, 5); SONIDO.posada();
}
function compraPosada(o) {
  const J = JUEGO, E = J.escena; if (!E || E.compradas[o.id]) return;
  if (o.anuncio) { regaloPosada(o); return; }   // los regalos con anuncio (js/monetiza.js)
  if (J.monedasPartida < precio(o)) { toast(tr('Te faltan monedas')); SONIDO.dadoMalo(); return; }
  J.gastado = (J.gastado || 0) + precio(o); J.monedasPartida -= precio(o); E.compradas[o.id] = true; J.compro = true; SONIDO.moneda();
  if (o.id === 'asada') { J.vida = J.st.vidaMax; texto(J.yo.x, J.yo.y - 16, tr('¡A tope!'), '#7dff6b', 9, 1); SONIDO.cura(); }
  else if (o.id === 'carta') { J.pendientes++; }
  else if (o.id === 'bendito') { J.dado.bendito = true; J.dado.maldito = false; }
  else if (o.id === 'cofre') { abreCofre(); }
}
// al tirar desde la Posada: maldito (salvo que hayas comprado el bendito)
function salePosada() { const J = JUEGO; if (J.escena && J.escena.tipo === 'posada' && !J.dado.bendito) J.dado.maldito = true; }

// --- dibujo de las escenas (en el mundo) ---
function pintaEscenas() {
  const J = JUEGO, E = J.escena;
  pintaCaminos(); pintaPeligros();   // las casillas de los caminos y las sombras de las rocas (js/caminos.js, js/tierras2.js)
  if (J.fase === 'parado' && !E) {   // la casilla en la que estás, resaltada
    const t = J.casilla, w = anchoDe(t), x0 = centroX(t) - w / 2, top = t >= CFG.jardin ? yTecho() : -t * TH, h = t >= CFG.jardin ? TH * 3 : TH;
    G.globalAlpha = 0.3 + Math.sin(J.t * 4) * 0.12; G.fillStyle = '#ffd34d'; const fin = Math.min(top + h, J.yD) - 2;   // el borde de la isla en la que estás, en píxeles
    for (let yy = top + 2; yy < fin; yy += 2) { const [l, r] = bordes(yy + 1); G.fillRect(l + 2, yy, 1.5, 2); G.fillRect(r - 3.5, yy, 1.5, 2); }
    G.globalAlpha = 1;
  }
  if (!E) return;
  if (E.tipo === 'puente') {
    // el vacío a los lados y las tablas en medio
    const paso = 7;
    for (let y = E.y0 + TH / 2; y > E.y1 - TH / 2; y -= paso) {
      if (y > J.yD) continue;
      const x = xPuente(y), w = ESC.puenteAncho;
      if (SPR['s-tabla']) pinta('s-tabla', x, y, (Math.round(y / paso) & 1) === 1, false, (w + 4) / SPR['s-tabla'].w);   // la tabla ocupa todo el ancho por el que se puede pisar
      else { G.fillStyle = (Math.round(y / paso) & 1) ? '#8a5a30' : '#a06a3a'; G.fillRect(x - w / 2, y - paso / 2 + 0.6, w, paso - 1.2); G.fillStyle = '#120808'; G.fillRect(x - w / 2, y - paso / 2, w, 0.8); }
    }
    for (const lado of [-1, 1]) { const a = ESC.puenteAncho / 2 + 2; lineaPixel(E.x0 + lado * a, E.y0 + TH / 2, E.x1 + lado * a, E.y1 - TH / 2, 2, '#120808'); lineaPixel(E.x0 + lado * a, E.y0 + TH / 2, E.x1 + lado * a, E.y1 - TH / 2, 1, '#d9c08a'); }   // las cuerdas, en píxeles
  } else if (E.tipo === 'pozo') {
    disco(E.cx, E.cy, E.r + 6, E.r + 6, '#05060a');
    if (SPR['s-pozo']) pinta('s-pozo', E.cx, E.cy + 4, false, false, 1);
    else { aro(E.cx, E.cy, E.r + 6, 5, '#5c6b72'); disco(E.cx, E.cy, E.r - 2, E.r - 2, '#1a2a22'); }
    G.globalAlpha = 0.4 + Math.sin(J.t * 5) * 0.2; aro(E.cx, E.cy, E.r - 2, 1.5, '#7dff6b'); G.globalAlpha = 1;
  } else if (E.tipo === 'carcel') {
    G.fillStyle = 'rgba(0,0,0,.35)'; G.fillRect(E.cx - E.r - 4, E.cy - E.r - 4, E.r * 2 + 8, E.r * 2 + 8);
    G.strokeStyle = '#6e6e78'; G.lineWidth = 3; G.strokeRect(E.cx - E.r - 2, E.cy - E.r - 2, E.r * 2 + 4, E.r * 2 + 4);
  } else if (E.tipo === 'posada') {
    const t = J.casillas.posada, top = -t * TH;
    G.globalAlpha = 0.2 + Math.sin(J.t * 4) * 0.06; G.fillStyle = '#ffb86b'; G.fillRect(centroX(t) - anchoDe(t) / 2, top, anchoDe(t), TH); G.globalAlpha = 1;
    if (SPR['s-posada']) pinta('s-posada', centroX(t), top + 30, false, false, 1);
    if (SPR['s-cama']) pinta('s-cama', centroX(t) - 44, top + TH - 28, false, false, 1);
    if (SPR['s-posadera']) pinta('s-posadera', centroX(t) + 42, top + TH - 32 + Math.sin(J.t * 3) * 1.5, false, false, 1);
    dibujaFarol(centroX(t) - anchoDe(t) * 0.4, top + 14); dibujaFarol(centroX(t) + anchoDe(t) * 0.4, top + 14);
  }
}
// los barrotes van por encima de todo (el jugador está dentro)
function pintaEscenasEncima() {
  if (typeof pintaRestosParca === 'function') pintaRestosParca();
  const J = JUEGO, E = J.escena; if (!E || E.tipo !== 'carcel') return;
  for (let x = E.cx - E.r; x <= E.cx + E.r; x += 9) { G.fillStyle = '#120808'; G.fillRect(x - 1.6, E.cy - E.r - 4, 3.2, E.r * 2 + 8); G.fillStyle = '#8a8a94'; G.fillRect(x - 1, E.cy - E.r - 4, 2, E.r * 2 + 8); }
}
// lo de la escena en el marcador: lo que queda por tumbar, o la tienda de la Posada
function pintaEscenasHud() {
  const J = JUEGO, E = J.escena, W = PAN.W, H = PAN.H; if (!E) return;
  if (pintaCaminosHud()) return;
  if (E.tipo === 'pozo' || E.tipo === 'carcel') {
    texto2(tr('QUEDAN'), W / 2, 66, 7, '#c9b98a');
    texto2(String(E.restan), W / 2, 80, 20, E.tipo === 'pozo' ? '#7dff6b' : '#c9d3ff', 'center', FUENTE_G, 400, 0.2);
  } else if (E.tipo === 'posada') {
    pintaTiendita(tr('LA POSADA'), '#ffb86b', listaPosada(), E.compradas, compraPosada, tr('tira el dado (saldrá impar)'));   // con los regalos de anuncio (js/monetiza.js)
  }
}
