// Fans Of · paquete games/pop/paquetes/juego-1.js (construir, ADR 276): 44 archivos; la tabla de líneas va en games/pop/paquetes/juego-1.js.lineas.json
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
// Fans of Pop · la partida guardada: el récord (salas superadas), las victorias, los slimes vistos, el sonido y, desde la fase 2,
// los corazones, las monedas, los huecos comprados y el récord de estrellas de cada nivel.
// El camino a medias se guarda en `run` (ppGuardaCamino en partida.js) y los tutoriales de Lola ya vistos en `tuto`.
'use strict';
const PP_NUEVA = () => ({ v: 1, record: 0, victorias: 0, partidas: 0, vistos: {}, estrellas: 0, vol: 1, mus: 0.5, ayuda: false, tuto: {}, run: null, pixel: false,
  vidas: 5, vidaT: 0, monedas: 0, huecos: 0, huecosV: 2, mejor: {}, cofres: 0, dentro: false,
  cofreDia: '', cofreHoy: 0,   // los corazones de hoy de la Caja de botín (js/comun/tienda/monedero.js, tarea #236)
  bote: 0, invita: null,   // el bote de corazones de amigos (hasta 20) y, si entraste invitado, hasta qué nivel lo has dicho ({ nivel }) (js/comun/amigos/, tarea 756)
  llenaDia: '', llenaHoy: 0,   // las veces de hoy que se han llenado los corazones con monedas (js/comun/tienda/monedero.js, tarea 699)
  redes: null,   // ¡VISÍTANOS!: { cobradas: { red: true }, salio: red sin cobrar } (js/comun/redes/redes-reglas.js, tarea 953)
  perlas: 0, anuncioDia: '', anunciosHoy: 0,                                                    // fase 3: la moneda de pago y los anuncios del día (js/comun/tienda/tienda.js)
  ayudasDia: null,  // ayudas sin perlas de hoy en la ventanita de comprar (js/comun/tienda/ayudas-dia-reglas.js, tarea 648): { dia, anuncios, monedas: { ayuda: n } }
  duelo: { gan: 0, per: 0, fallo: 0.45, dia: '', hoy: 0 },                                    // el duelo contra el CEO (js/modos/duelo/duelo.js)
  memoria: { record: 0, partidas: 0, dia: '', hoy: 0, records: {}, mundo: 0, dif: 'normal' },   // records: Fácil y Difícil; mundo y dif: lo último elegido (tarea #141)
  crea: null,        // «Crea tu nivel» (tarea 958): { dibujo }, el último tablero pintado
  diario: null,      // el tablero del día de hoy (tarea 963): { dia, g, toques, fin, estrellas, monedas }
  excursion: null,   // las excursiones (tarea 960): { dia, hechas, viajes: [{ id, sitio, vuelve, antes }] } (dos a la vez con la tarjeta, tarea 978)
  casita: null,      // la casita de tus compañeros (tarea 959): { puesto: { hueco: estilo }, vistos: [mueble] }
  traje: null,       // los gorros puestos a tus compañeros (tarea 965): { puesto: { compañero: gorro } }
  relax: { paisaje: 'lago', dia: '', hechos: 0, extra: 0 },   // el modo Relax: paisaje elegido y los tableros de hoy (tareas 964 y 970)
  reto: null,        // el reto del día de hoy (js/modos/memoria/reto-dia.js, tarea 367): { dia, jugados, mejor, subido, cobradas }; null = sin jugar nunca
  // «copiarnos de Candy Crush» (js/comun/tienda/potenciadores.js, ofertas.js y pase.js): ayudas, fallos por nivel, racha, hucha, pase, regalo, compras y bandejas
  ayudas: {}, fallos: {}, racha: 0, hucha: 0, pase: null, regaloDia: '', diasSeguidos: null, infinitas: 0, infinitasProbador: 0, infinitasResto: 0, atasco: 0, atascoDia: '', compras: {}, vistoBienvenida: false, bandeja: 'arcoiris', bandejas: {},
  // infinitasProbador: hasta cuándo valen los corazones infinitos de un código regalo de probador (ms); infinitasResto: los infinitos comprados guardados mientras valen (ms) (js/comun/tienda/probador-reglas.js, tarea 118)
  raidVista: '',     // el lunes de la última raid que abriste: hasta abrirla, el botón del camino lleva punto rojo (js/modos/raid/adaptadores/camino.js)
  raid: null,      // la raid entre todos (js/modos/raid/adaptadores/sucesos.js, tarea 448): { firma de la raid, cofres ya cobrados en ella }
  raidCuentas: {},   // por firma de raid (las 4 últimas): objetos ya descontados del inventario, escalón ya pagado en el Pase y premio final ya cobrado (js/modos/raid/adaptadores/sucesos.js)
  raidAnterior: '',  // el lunes de la raid pasada cuyo premio ya está mirado (cobrado o sin nada que cobrar): no se vuelve a preguntar (js/modos/raid/adaptadores/premio.js)
  raidAnuncios: [],  // anuncios de la raid vistos sin red, por apuntar al volver: { raid, tipo, clave, regalo } (js/modos/raid/adaptadores/anuncio-cola.js, ADR 418)
  carrera: null,     // la carrera de globos (js/comun/carrera/carrera-juego.js): { estado, rivales, tope, fin, ultimos, visto }
  evento: null,      // el Mundo de Nieve (js/comun/evento/evento-juego.js, tarea 857): { estado (de PP_EVENTO), estrellas: { nivel: n }, pendientes, exclusivos, entregados, bienvenida, estreno }
  feria: null,       // la Feria del finde (js/comun/feria/feria-pantalla.js): { estado (de PP_FERIA), bienvenida: id del finde ya saludado, entregados: premios dados solos aún sin contar }
  primeros: 'nueva', estrenos: {},   // primeros pasos (js/comun/pantallas/primeros-pasos-juego.js, tarea #140): 'nueva' desde que existen; lo ya estrenado
  edad: '',          // 'menor' o 'adulto' (nunca el año): la pregunta de js/comun/pantallas/edad-juego.js, tarea #254; '' = aún no se sabe
  cuentaInv: 0,      // la invitación a crear cuenta (js/comun/amigos/cuenta-invitacion-juego.js, tarea #155): 0 sin ver, 1 vista, 2 recordada
  mundos: null,      // los mundos ya presentados (js/comun/mundos/mundo-presenta-juego.js, tarea #272); null = partida de antes: solo el de ahora
  historiaFin: false,   // el final de la Torre del CEO ya contado, de antes de los pisos por región: solo la región 1 (tarea 514)
  historiaFines: [],    // los finales de la Torre ya contados, por número de región (js/comun/mundos/historia-juego.js, tarea 619)
  misticos: null,    // la carga de los místicos y el mítico entre niveles (tarea 835, js/comun/misticos/misticos.js): { carga: { id: victorias } }
  llegada: null,     // los compañeros del jefe del Jardín aún sin enseñar (js/comun/coleccion/llegada-juego.js, tarea 1046)
  cole: null,        // la colección de compañeros (tarea #142, js/comun/coleccion/coleccion-juego.js), creada la primera vez
  pops: null,        // la biblioteca de pops (tarea 708, js/comun/pops/pops-juego.js): { tiene, brillo, reventados, puesta, cofres, vistos }; null = aún sin abrir
  amigosLola: '' });   // el último día (AAAA-MM-DD de España) en que se abrió el regalo de Lola de la pestaña Amigos (tarea #145, js/comun/amigos/pantalla-amigos.js)
const PP_VOL = VOLUMEN.crear({ musicaBase: 0.3 });   // la mezcla de Pop: la música a la mitad suena a 0,15
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  const n = PP_NUEVA();
  if (!s || typeof s !== 'object') return n;
  // 02-11-2026: el equipo pasa de 4 huecos de serie a 3. Quien ya jugaba antes se queda con el 4.º gratis (Daniel): un hueco comprado más
  if (s.huecosV === undefined) { s.huecos = (s.huecos || 0) + 1; s.huecosV = 2; }
  if (s.primeros === undefined) s.primeros = 'vieja';   // 19-11-2026: una partida de antes de los primeros pasos lo ve todo (tarea #140)
  for (const k in n) if (s[k] === undefined) s[k] = n[k];
  return PP_VOL.migra(s);
})();
// si el móvil no deja guardar (sin espacio, o sin almacenamiento), se juega igual, pero Lola lo avisa una vez por sesión (tarea 688)
const ppAvisaSinGuardar = (() => {
  let dado = false;
  return () => { if (dado || typeof ppLolaDice !== 'function') return; dado = true; ppLolaDice(tr('¡Tu móvil está lleno! No puedo guardar tu partida.'), true); };
})();
function ppGuarda() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { ppAvisaSinGuardar(); } if (typeof CUENTA !== 'undefined') CUENTA.cambio(); }
// lo que pide el motor de sonido de core
function sonidoApagado() { return PP_VOL.apagado(SAVE); }
function volGeneral() { return PP_VOL.general(SAVE); }
function volMusica() { return PP_VOL.musica(SAVE); }
function musicUpdate() { /* la música la elige ppMusica (js/comun/dibujo/sonidos.js) */ }

;
// Fans of Pop · EL ENTORNO: en qué web corre el juego y si hay una prueba automática en marcha. Lo usa el juego publicado para decidir
// lo que solo sale en la alfa y en localhost (ppEsPruebas), si salen el bote de amigos e Invitar (ppAmigosBote), si salen las ofertas de apoyo (ppOfertasApoyo), si una compra se da sin cobrar (ppCompraDePrueba: el interruptor del panel DEV,
// SAVE.devCompras, que solo vale ahí) y si hay un escenario automático jugando (PP_AUTOMATICO: lo enciende y apaga js/dev/escenarios-juego.js;
// mientras tanto no salen compañeros escondidos) y si la prueba de rendimiento puede correr (ppBancoPuede). Vive en común porque lo lee el juego; los botones que lo cambian están en js/dev/.
'use strict';
const ppEsPruebas = () => typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo);
// ¿salen el bote de corazones de amigos y la pantalla Invitar (tarea 756, ADR 377)? En la alfa y en localhost, siempre; fuera, con el flag
// 'pop-amigos-bote' (abierto en la app de Android de pruebas, SQL 282). Se quita cuando Pepins lo dé por bueno.
const ppAmigosBote = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-amigos-bote', 'Pop: bote de corazones de amigos e invitar con premio (tarea 756)', false));
// ¿salen las ofertas de apoyo (Fundador, Sin anuncios y café; tarea 415, ADR 401)? En la alfa y en localhost, siempre; fuera, el flag `pop-ofertas-apoyo` (SQL 305: cerrado hasta tener los productos en Play)
const ppOfertasApoyo = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-ofertas-apoyo', 'Pop: ofertas Fundador, Sin anuncios y café (tarea 415)', false));
// ¿sale la tarjeta de 30 días (tarea 971, ADR 458)? En la alfa y en localhost, siempre; fuera, el flag `pop-tarjeta-perlas` (SQL 345: cerrado hasta tenerla en Play)
const ppTarjetaAbierta = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-tarjeta-perlas', 'Pop: tarjeta de 30 días de perlas (tarea 971)', false));
// ¿puede correr la prueba de rendimiento automática (js/dev/banco-juego.js y banco-envio.js)? La alfa y localhost (ppEsPruebas) y la app de Android:
// allí no se puede escribir una dirección, y a ?banco=1 solo se llega desde el botón del panel DEV, que en la app solo sale con el rol «alfa».
// En la web de la release no hace nada.
const ppBancoPuede = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && !!NUCLEO.nativa);
// La tarjeta de 30 días la cuenta el servidor: con cuenta de probador se compra allí (no cobra) aunque estén las compras de prueba, que
// solo darían las perlas del primer día y ninguna tarjeta (tarea 971).
const ppCompraDePrueba = producto => ppEsPruebas() && !!SAVE.devCompras
  && !(producto && PP_CFG.tarjeta && producto === PP_CFG.tarjeta.id && typeof PROBADOR !== 'undefined' && !!PROBADOR.puede && PROBADOR.puede());
const PP_AUTOMATICO = (() => {
  let enCurso = false;
  return Object.freeze({ pon: si => { enCurso = !!si; }, enCurso: () => enCurso });
})();

;
// Fans of Pop · EL REGISTRO DE MODOS (ADR 285): cómo le pregunta común algo a un modo (duelo, memoria, raid) sin conocerlo.
// Cada modo se apunta al cargarse con su puerto: un objeto con las funciones que común le puede pedir (tablero, estado, salir, textoSalir,
// atras, activa, disponible, botonLateral, retar, retos, rankingDelDia…; cada modo dice en su archivo cuáles da). Común las pide en marcha,
// nunca mientras se carga, y si el modo no está o no da esa función, pide() devuelve undefined y común hace lo de siempre.
// Para AVISAR (algo ha pasado) se usa hook/fire de core; esto es solo para PREGUNTAR. herramientas/calidad/dependencias.mjs lee los
// nombres de apunta() y pide() para que estas dependencias no queden escondidas.
'use strict';
const PP_MODOS = (() => {
  const puertos = new Map();
  // apuntar dos veces el mismo modo es un fallo de programación (dos archivos que creen ser el mismo modo)
  function apunta(nombre, puerto) {
    if (puertos.has(nombre)) throw new Error(`PP_MODOS: el modo «${nombre}» ya está apuntado`);
    puertos.set(nombre, Object.freeze({ ...puerto }));
  }
  const tiene = (nombre, clave) => { const p = puertos.get(nombre); return !!p && typeof p[clave] === 'function'; };
  const pide = (nombre, clave, ...args) => (tiene(nombre, clave) ? puertos.get(nombre)[clave](...args) : undefined);
  return Object.freeze({ apunta, tiene, pide });
})();
if (typeof module !== 'undefined') module.exports = PP_MODOS;

;
// Fans of Pop · el resumen de una partida para la ventana «¿QUÉ PARTIDA QUIERES?» de core (core/js/sistema/cuenta.js, tarea 408).
// Pop tiene su propia partida: sin esto la tabla de esa ventana salía vacía y no había forma de saber cuál era cuál.
// Puro: recibe una partida (la de aquí o la de la nube, quizá a medias o de una versión vieja) y da [[texto en español, número], …].
'use strict';
const PP_RESUMEN_PARTIDA = (() => {
  const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
  // SAVE.mejor: el récord de estrellas por nivel; 'd' delante = difícil y 'p' = pesadilla (js/comun/tienda/monedero.js, js/comun/amigos/ranking.js)
  // los niveles pasados cuentan las tres dificultades (tarea 809)
  function niveles(mejor) {
    let pasados = 0, estrellas = 0;
    for (const k of Object.keys(mejor && typeof mejor === 'object' ? mejor : {})) {
      estrellas += num(mejor[k]);
      pasados++;
    }
    return { pasados, estrellas };
  }
  function filas(s) {
    const p = s && typeof s === 'object' ? s : {}, n = niveles(p.mejor);
    return [['Niveles pasados', n.pasados], ['Estrellas de los niveles', n.estrellas], ['Monedas', num(p.monedas)], ['Perlas', num(p.perlas)], ['Corazones', num(p.vidas)]];
  }
  return Object.freeze({ filas });
})();
// el gancho que busca core (cuenta.js): un juego con su propia partida define resumenPartida(s)
function resumenPartida(s) { return PP_RESUMEN_PARTIDA.filas(s); }

;
// Fans of Pop · COMPAÑEROS DE LA REGIÓN 2 «Valle Arcoíris» (datos; tarea #152, nodo B3; diseño en docs/pop/tarea-152/companeros-region-2.md): 10 de rescate
// (nivel 7 de cada mundo 11 a 20, modo Niveles) y 10 escondidos (burbuja arcoíris, de día los de Duelos y de noche los de Pesadilla), con sus 20 habilidades
// nuevas y su página del álbum. Aquí solo hay datos: js/comun/coleccion/companeros-datos.js los suma a PP_COMP SOLO cuando la región 2 existe (la alfa y el
// modo desarrollo, la misma condición que js/comun/mundos/regiones/r02-valle-arcoiris.js); en la release no se ve nada de esto. Las cifras de los de rescate son
// de salida (el robot las mide en B5). Las habilidades de Duelos y Pesadilla llevan su clave en `fx` (dEscudo, pBola...) y las hacen js/comun/nim/habilidades-duelo.js (Duelos) y js/comun/mundos/pesadilla-companeros.js (Pesadilla).
// `prefiere`: a qué piezas salta antes: un tipo de PP_ESP (js/comun/mundos/niveles.js), una lista de tipos o 'especial' (cualquiera) y 'aspaDoble' (un aspa con
// 2 golpes); lo lee ppEsSuya (js/comun/mundos/regiones/aspas.js). `mismo`: sus golpes caen todos sobre la misma pieza. `miel`: pega miel a una camaleona.
'use strict';
const PP_COMP_R2 = (() => {
  const f = Object.freeze;
  // N = Niveles, D = Duelos, P = Pesadilla
  const HAB = f({
    brinco: f({ modo: 'N', nombre: 'Brinco', texto: 'Salta antes a las aspas.' }),
    guadana: f({ modo: 'N', nombre: 'Guadaña', texto: 'Salta a un aspa doble y le quita los 2 golpes de una vez.' }),
    aguacero: f({ modo: 'N', nombre: 'Aguacero', texto: 'Salta antes a las aspas de hielo y las rompe.' }),
    aspazo: f({ modo: 'N', nombre: 'Aspazo', texto: 'Salta antes a las aspas grandes.' }),
    rayo: f({ modo: 'N', nombre: 'Rayo largo', texto: 'Salta antes a las aspas largas.' }),
    miel: f({ modo: 'N', nombre: 'Miel', texto: 'Cada pocos pops pega miel a un camaleón: deja de cambiar de cara.' }),
    oleaje: f({ modo: 'N', nombre: 'Oleaje', texto: 'Salta antes a las burbujeantes.' }),
    olimpica: f({ modo: 'N', nombre: 'Llama olímpica', texto: 'Salta a los cohetes y a los pétalos y los apaga: hacen pop sin más.' }),
    pocion: f({ modo: 'N', nombre: 'Poción', texto: 'Salta a cualquier pieza especial.' }),
    arcoiris: f({ modo: 'N', nombre: 'Lluvia arcoíris', texto: 'Cada muchos pops hace pop en cinco burbujas buenas.' }),
    escudo: f({ modo: 'D', nombre: 'Escudo', texto: 'En tu primer turno la barra de estrellas no baja.' }),
    turbo: f({ modo: 'D', nombre: 'Turbo', texto: 'Una vez por duelo juegas dos turnos seguidos.' }),
    cierra: f({ modo: 'D', nombre: 'Prohibido el paso', texto: 'Cierras una fila al rival durante un turno.' }),
    regalo: f({ modo: 'D', nombre: 'Regalito', texto: 'Añades una burbuja a la fila que elijas.' }),
    canon: f({ modo: 'D', nombre: 'Cañonazo', texto: 'Partes una fila en dos.' }),
    bola: f({ modo: 'P', nombre: 'Bola de cristal', texto: 'Ves cuántos toques faltan como mínimo.' }),
    descarte: f({ modo: 'P', nombre: 'Descarte', texto: 'Tacha 3 burbujas que no hay que tocar.' }),
    tirita: f({ modo: 'P', nombre: 'Tirita', texto: '+1 toque cada vez que hundes una fila entera (el toque que gana no cuenta).' }),
    repite: f({ modo: 'P', nombre: 'Repetición', texto: 'Al reintentar el nivel te enseña tu mejor intento.' }),
    vista: f({ modo: 'P', nombre: 'Vista previa', texto: 'Dejando el dedo ves qué cambiaría, sin gastar toque.' }),
  });
  // dibujo de repuesto por código (color, color2 y pinta, como PP_COMP.NUEVOS) hasta que cargue el de Yoshi, y su fx
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  // tipos de PP_ESP: aspa 6, aspa de hielo 7, aspa grande 8, aspa larga 9, camaleón 10 y 11; cohete 3, burbujeante 4, pétalo 5
  const DIBUJOS = f({
    pulguita: a('Pulguita Saltarina', '#f0b0d0', '#c8508a', '', { salta: 12, golpes: 1, prefiere: 6 }),
    zorroguadana: a('Zorro Guadaña', '#f09050', '#b03a1e', 'orejas', { salta: 14, golpes: 2, mismo: 1, prefiere: 'aspaDoble' }),
    gatitollovido: a('Gatito Llovido', '#a8c8e8', '#4a6a98', 'orejas', { salta: 12, golpes: 1, prefiere: 7 }),
    zombifresa: a('No-muerto de Fresa', '#b0e8c0', '#d84a5a', '', { salta: 13, golpes: 1, prefiere: 8 }),
    foquito: a('Foquito de Rodaje', '#d0d0d8', '#5a5a6a', '', { salta: 13, golpes: 1, prefiere: 9 }),
    ambrosia: a('Copita de Ambrosía', '#ffe49a', '#d89a20', '', { salta: 15, golpes: 1, miel: 1, prefiere: f([10, 11]) }),
    templete: a('Templete', '#f0e0c0', '#a89060', '', { salta: 12, golpes: 1, prefiere: 4 }),
    nubeolimpica: a('Nube Olímpica', '#c0e0ff', '#5a9ad8', '', { salta: 14, golpes: 1, prefiere: f([3, 5]) }),
    pocioncita: a('Pocioncita', '#b0f0d0', '#3aa88a', '', { salta: 13, golpes: 1, prefiere: 'especial' }),
    reyconejo: a('Rey Conejo Desatado', '#f0c8d8', '#a85078', 'orejas', { salta: 20, golpes: 5 }),
    conejomuralla: a('Conejo Muralla', '#f0d0d0', '#b07080', 'orejas', { dEscudo: 1 }),
    latitaturbo: a('Latita Turbo', '#b0f090', '#50a030', '', { dTurbo: 1 }),
    vigilante: a('Vigilante de la Garita', '#90d0f0', '#305090', '', { dCierra: 1 }),
    slimebote: a('Slime en Botecito', '#b0f0d0', '#40b890', '', { dRegalo: 1 }),
    castorartillero: a('Castor Artillero Mayor', '#f09070', '#8a4a2a', 'dientes', { dCanon: 1 }),
    suricatavidente: a('Suricata Vidente', '#f0e0b0', '#a07838', '', { pBola: 1 }),
    suricatamalojo: a('Suricata del Mal de Ojo', '#f0d0d0', '#8a4a8a', '', { pDescarte: 3 }),
    botiquinete: a('Botiquinete', '#f0f0d0', '#e04a4a', '', { pTirita: 1 }),
    relojeterno: a('Relojito Eterno', '#f0e8b0', '#b08a20', '', { pRepite: 1 }),
    satelitin: a('Satelitín', '#d0d8e0', '#6a7a9a', 'antena', { pVista: 1 }),
  });
  // la ficha: rareza, página, habilidad y vía (rescate o escondido, como en companeros-datos.js); las rarezas de los escondidos las puso Claude
  const i = (rar, hab, via) => f({ rar, pag: 'valle', hab, via: f(via) });
  const RESC = { t: 'rescate' };
  const ESC = { t: 'escondido' };
  const INFO = f({
    pulguita: i('c', 'brinco', RESC), zorroguadana: i('c', 'guadana', RESC), gatitollovido: i('c', 'aguacero', RESC),
    zombifresa: i('r', 'aspazo', RESC), foquito: i('r', 'rayo', RESC), ambrosia: i('r', 'miel', RESC), templete: i('r', 'oleaje', RESC),
    nubeolimpica: i('e', 'olimpica', RESC), pocioncita: i('e', 'pocion', RESC), reyconejo: i('l', 'arcoiris', RESC),
    conejomuralla: i('c', 'escudo', ESC), latitaturbo: i('c', 'turbo', ESC), vigilante: i('r', 'cierra', ESC), slimebote: i('r', 'regalo', ESC), castorartillero: i('e', 'canon', ESC),
    suricatavidente: i('c', 'bola', ESC), suricatamalojo: i('r', 'descarte', ESC), botiquinete: i('r', 'tirita', ESC), relojeterno: i('e', 'repite', ESC), satelitin: i('e', 'vista', ESC),
  });
  // la página del álbum: el premio de siempre (300 monedas y 1 perla), sin marco nuevo ni compañero
  const PAGINA = f({ id: 'valle', nombre: 'Valle Arcoíris', premio: f({ monedas: 300, perlas: 1 }) });
  // dónde se esconden: mundo (índice en PP_MUNDOS: el mundo 11 es el 10) y momento; de día los impares (Duelos) y de noche los pares (Pesadilla)
  const d = (mundo, momento) => f({ mundo, momento });
  const DONDE = f({
    conejomuralla: d(10, 'dia'), latitaturbo: d(12, 'dia'), vigilante: d(14, 'dia'), slimebote: d(16, 'dia'), castorartillero: d(18, 'dia'),
    suricatavidente: d(11, 'noche'), suricatamalojo: d(13, 'noche'), botiquinete: d(15, 'noche'), relojeterno: d(17, 'noche'), satelitin: d(19, 'noche'),
  });
  // los de rescate de los mundos 11 a 20, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 10 a 19)
  const RESCATES = f(['pulguita', 'zorroguadana', 'gatitollovido', 'zombifresa', 'foquito', 'ambrosia', 'templete', 'nubeolimpica', 'pocioncita', 'reyconejo']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE, RESCATES });
})();

;
// Fans of Pop · COMPAÑEROS DE LA REGIÓN 3 «Mundo Píxel» (datos; tarea 616): 10 de rescate (nivel 7 de cada mundo 21 a 30, modo Niveles), con sus 10 habilidades
// y su página del álbum. Nombres y habilidades elegidos por Pepins el 08-12-2026 (tarjeta); dibujos de Yoshi, versión A salvo el Salón Recreativo (B), preparados
// con herramientas/comfyui/pop/preparar_companeros_region3.py. Como la región, para todos desde la tarea 621
// (11-12-2026). Mismo formato que la región 2 (companeros-region2.js): `prefiere` es un tipo de
// PP_ESP (cohete 3, pétalo 5, aspas 6 a 9, aspa grande 8, moneda 12), una lista, 'especial' o 'tubo' (las pegadas a una tubería: js/comun/mundos/regiones/aspas.js); sin `prefiere`, a burbujas buenas.
// Todos saltan a piezas que salen en la región 3 (Pepins, 08-12-2026: «Que ayuden en los mundos píxel»).
// Y 10 escondidos (tarea 723, aprobados por Pepins el 09-12-2026 tal cual la hoja): de día los de Duelos (mundos 21, 23, 25, 27 y 29) y de noche los de
// Pesadilla (22 a 30, los pares), con 10 habilidades que no repiten ninguna. Su clave en `fx` (dTele, pFoto...) la hacen js/comun/nim/habilidades-duelo-r3.js
// (Duelos) y js/comun/mundos/pesadilla-companeros-r3.js (Pesadilla).
'use strict';
const PP_COMP_R3 = (() => {
  const f = Object.freeze;
  const HAB = f({
    fontanero: f({ modo: 'N', nombre: 'Fontanero', texto: 'Salta a una burbuja pegada a una tubería: revienta también la del otro lado.' }),
    picotazo: f({ modo: 'N', nombre: 'Picotazo', texto: 'Salta antes a las aspas.' }),
    pinchito: f({ modo: 'N', nombre: 'Pinchito', texto: 'Salta antes a los pétalos.' }),
    gominola: f({ modo: 'N', nombre: 'Gominola', texto: 'Salta antes a los cohetes.' }),
    bolanieve: f({ modo: 'N', nombre: 'Bola de nieve', texto: 'Salta antes a las monedas píxel.' }),
    botin: f({ modo: 'N', nombre: 'Botín', texto: 'Salta antes a las monedas píxel.' }),
    cuerda: f({ modo: 'N', nombre: 'Dale cuerda', texto: 'Salta antes a las aspas grandes.' }),
    hechizo: f({ modo: 'N', nombre: 'Hechizo', texto: 'Salta a los cohetes y a los pétalos y los apaga: hacen pop sin más.' }),
    comodin: f({ modo: 'N', nombre: 'Comodín', texto: 'Salta a cualquier pieza especial.' }),
    lluviapixel: f({ modo: 'N', nombre: 'Lluvia píxel', texto: 'Cada muchos pops hace pop en cinco burbujas buenas.' }),
    teletransporte: f({ modo: 'D', nombre: 'Teletransporte', texto: 'Pasa 1 burbuja de una fila a otra. Una vez por duelo.' }),
    lag: f({ modo: 'D', nombre: 'Lag', texto: 'El rival tiene que hacer pop en 2 o más en su próximo turno.' }),
    encoger: f({ modo: 'D', nombre: 'Encoger', texto: 'Una vez, todas las filas de 3 o más pierden 1 burbuja.' }),
    doblefila: f({ modo: 'D', nombre: 'Doble fila', texto: 'Una vez, haces pop en dos filas en el mismo turno.' }),
    pausa: f({ modo: 'D', nombre: 'Pausa', texto: 'En un turno tuyo la barra de estrellas no baja.' }),
    fotosol: f({ modo: 'P', nombre: 'Foto de la solución', texto: 'Te enseña la solución entera 2 segundos. Una vez.' }),
    arranque: f({ modo: 'P', nombre: 'Arranque', texto: 'Los toques buenos de la primera fila no gastan toque.' }),
    guardar: f({ modo: 'P', nombre: 'Guardar partida', texto: 'Guardas el tablero y vuelves a ese momento cuando quieras. Una vez.' }),
    filasverdes: f({ modo: 'P', nombre: 'Filas en verde', texto: 'Las filas que ya no necesitan más toques se ponen verdes.' }),
    calorfrio: f({ modo: 'P', nombre: 'Caliente o frío', texto: 'Tras cada toque, su barrita sube si te acercaste y baja si no.' }),
  });
  // dibujo de repuesto por código (color, color2 y pinta) hasta que cargue el de Yoshi, y su fx (cifras de salida, como la región 2)
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    minerito: a('Minerito Linterna', '#a8f0d0', '#e0b020', '', { salta: 12, golpes: 1, prefiere: 'tubo' }),
    tucanloco: a('Tucán Pico Loco', '#f0a050', '#3a8a3a', '', { salta: 12, golpes: 1, prefiere: f([6, 7, 8, 9]) }),
    cactuspinchudo: a('Cactus Pinchudo', '#b0e090', '#4a8a3a', '', { salta: 12, golpes: 1, prefiere: 5 }),
    dinogominola: a('Dinosaurito Gominola', '#90d870', '#e07a30', '', { salta: 13, golpes: 1, prefiere: 3 }),
    bolitanieve: a('Bolita de Nieve', '#f4f6fa', '#e07aa0', '', { salta: 13, golpes: 1, prefiere: 12 }),
    piratapeque: a('Pirata Pequeñín', '#90b8f0', '#3a3a5a', '', { salta: 13, golpes: 1, prefiere: 12 }),
    juguetecuerda: a('Juguete de Cuerda', '#ffe066', '#c08a20', '', { salta: 13, golpes: 1, prefiere: 8 }),
    aprendizmago: a('Aprendiz de Mago', '#a8d8f0', '#5a3a8a', '', { salta: 14, golpes: 1, prefiere: f([3, 5]) }),
    gamerjoystick: a('Gamer Joystick', '#90e8f0', '#d0404a', '', { salta: 13, golpes: 1, prefiere: 'especial' }),
    caballerito: a('Caballerito del Castillo', '#f0b0c8', '#a0a8b8', '', { salta: 20, golpes: 5 }),
    telescopito: a('Telescopito Neón', '#d8d8f8', '#30c8d8', 'antena', { dTele: 1 }),
    lagui: a('Lagui', '#f06a5a', '#f0b040', '', { dLag: 1 }),
    encogidin: a('Encogidín', '#8ad0f0', '#3a7ab8', '', { dEncoger: 1 }),
    chipito: a('Chipito', '#90e090', '#c8f040', '', { dDoble: 1 }),
    consolita: a('Consolita', '#9aa0b0', '#f0c840', 'antena', { dPausa: 1 }),
    camaritaojo: a('Camarita Ojo', '#a8acb8', '#f0c020', '', { pFoto: 1 }),
    teletorrecita: a('Teletorrecita', '#f8e8c8', '#c0a0e0', '', { pArranque: 1 }),
    cartuchito: a('Cartuchito', '#f0d8f0', '#3a3a5a', '', { pGuarda: 1 }),
    torrecitargb: a('Torrecita RGB', '#f8d8f0', '#2a2a3a', '', { pVerde: 1 }),
    cargandito: a('Cargandito', '#2a3a7a', '#40c8e8', '', { pCalor: 1 }),
  });
  const i = (rar, hab, t = 'rescate') => f({ rar, pag: 'pixel', hab, via: f({ t }) });
  const e = (rar, hab) => i(rar, hab, 'escondido');
  const INFO = f({
    minerito: i('c', 'fontanero'), tucanloco: i('c', 'picotazo'), cactuspinchudo: i('c', 'pinchito'), dinogominola: i('r', 'gominola'),
    bolitanieve: i('r', 'bolanieve'), piratapeque: i('r', 'botin'), juguetecuerda: i('r', 'cuerda'), aprendizmago: i('e', 'hechizo'),
    gamerjoystick: i('e', 'comodin'), caballerito: i('l', 'lluviapixel'),
    telescopito: e('c', 'teletransporte'), lagui: e('c', 'lag'), encogidin: e('r', 'encoger'), chipito: e('r', 'doblefila'), consolita: e('e', 'pausa'),
    camaritaojo: e('c', 'fotosol'), teletorrecita: e('c', 'arranque'), cartuchito: e('r', 'guardar'), torrecitargb: e('r', 'filasverdes'), cargandito: e('e', 'calorfrio'),
  });
  // dónde se esconden: mundo (índice en PP_MUNDOS: el mundo 21 es el 20) y momento; de día los impares (Duelos) y de noche los pares (Pesadilla)
  const d = (mundo, momento) => f({ mundo, momento });
  const DONDE = f({
    telescopito: d(20, 'dia'), lagui: d(22, 'dia'), encogidin: d(24, 'dia'), chipito: d(26, 'dia'), consolita: d(28, 'dia'),
    camaritaojo: d(21, 'noche'), teletorrecita: d(23, 'noche'), cartuchito: d(25, 'noche'), torrecitargb: d(27, 'noche'), cargandito: d(29, 'noche'),
  });
  // la página del álbum: el premio de siempre (300 monedas y 1 perla)
  const PAGINA = f({ id: 'pixel', nombre: 'Mundo Píxel', premio: f({ monedas: 300, perlas: 1 }) });
  // los de rescate de los mundos 21 a 30, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 20 a 29)
  const RESCATES = f(['minerito', 'tucanloco', 'cactuspinchudo', 'dinogominola', 'bolitanieve', 'piratapeque', 'juguetecuerda', 'aprendizmago', 'gamerjoystick', 'caballerito']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE, RESCATES });
})();

;
// Fans of Pop · COMPAÑEROS DE LA REGIÓN 4 «Espacio Profundo» (datos; tarea 747): 10 de rescate (nivel 7 de cada mundo 31 a 40, modo Niveles), con sus 10 habilidades
// y su página del álbum. Dibujos de Yoshi ya elegidos por Pepins (versión A salvo Galaxia y Portal, B), preparados con herramientas/comfyui/pop/preparar_companeros_region4.py.
// Nombres y habilidades: propuesta del hilo (Pepins dormía y dijo «lo recomendado»); se cambian aquí, en un solo sitio. Como la región, SOLO EN PRUEBAS (alfa y desarrollo,
// ppEsPruebas) hasta la 755: fuera de ellas PP_COMP_R4 es null y js/comun/coleccion/companeros-datos.js no suma nada. Mismo formato que las regiones 2 y 3: `prefiere` es un tipo de
// PP_ESP (planeta 13, hielo 1, cohete 3, pétalo 5), una lista, 'especial' o 'agujero' (las burbujas pegadas a un agujero gemelo, js/comun/mundos/regiones/aspas.js, ppSuyasAgujero);
// sin `prefiere`, a burbujas buenas. Cada uno solo salta a piezas que salen en su región (31-33 planetas; 34-37 agujeros; 38-40 todo mezclado).
'use strict';
const PP_COMP_R4 = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? (() => {
  const f = Object.freeze;
  const HAB = f({
    planeteo: f({ modo: 'N', nombre: 'Planeteo', texto: 'Salta antes a los planetas: hace pop también en su anillo.' }),
    anilloOro: f({ modo: 'N', nombre: 'Anillo de oro', texto: 'Salta antes a los planetas.' }),
    impactoDoble: f({ modo: 'N', nombre: 'Doble impacto', texto: 'Salta a dos planetas seguidos.' }),
    puertaTrasera: f({ modo: 'N', nombre: 'Puerta trasera', texto: 'Salta a una burbuja pegada a un agujero: la cruz sale por el otro.' }),
    bufandaFria: f({ modo: 'N', nombre: 'Bufanda fría', texto: 'Salta antes a los hielos.' }),
    dobleSalida: f({ modo: 'N', nombre: 'Doble salida', texto: 'Salta dos veces a burbujas pegadas a un agujero.' }),
    gemeloTravieso: f({ modo: 'N', nombre: 'Gemelo travieso', texto: 'Salta muy a menudo a una burbuja pegada a un agujero.' }),
    espiral: f({ modo: 'N', nombre: 'Espiral', texto: 'Salta a cualquier pieza especial.' }),
    riegoEstelar: f({ modo: 'N', nombre: 'Riego estelar', texto: 'Salta antes a planetas, cohetes y pétalos.' }),
    lluviaEstelar: f({ modo: 'N', nombre: 'Lluvia estelar', texto: 'Cada muchos pops hace pop en cinco burbujas buenas.' }),
  });
  // dibujo de repuesto por código (color, color2 y pinta) hasta que cargue el de Yoshi, y su fx (cifras de salida, como las regiones 2 y 3)
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    nebulin: a('Nebulín de Algodón', '#a8f0d0', '#f4f6fa', '', { salta: 14, golpes: 1, prefiere: 13 }),
    anillin: a('Anillín Dorado', '#f8e4c4', '#e8b830', '', { salta: 13, golpes: 1, prefiere: 13 }),
    meteorin: a('Meteorín', '#f8a8a0', '#e05a5a', '', { salta: 16, golpes: 2, prefiere: 13 }),
    cadete: a('Cadete Orbital', '#f4f6fa', '#4a8ae0', '', { salta: 13, golpes: 1, prefiere: 'agujero' }),
    cometin: a('Cometín Bufanda', '#90c8f0', '#f4f6fa', '', { salta: 12, golpes: 1, prefiere: 1 }),
    gominolo: a('Gominolo Casco', '#f8a8b8', '#a8d8f0', '', { salta: 15, golpes: 2, prefiere: 'agujero' }),
    gemelin: a('Gemelín Espiral', '#70d8d0', '#2a9a9a', '', { salta: 11, golpes: 1, prefiere: 'agujero' }),
    galaxin: a('Galaxín Piruleta', '#f8d890', '#f08ab0', '', { salta: 13, golpes: 1, prefiere: 'especial' }),
    estrellin: a('Estrellín Jardinero', '#90e090', '#f8e060', '', { salta: 14, golpes: 1, prefiere: f([13, 3, 5]) }),
    constelin: a('Constelín Lunar', '#5aa8f0', '#f8e060', '', { salta: 20, golpes: 5 }),
  });
  const i = (rar, hab) => f({ rar, pag: 'espacio', hab, via: f({ t: 'rescate' }) });
  const INFO = f({
    nebulin: i('c', 'planeteo'), anillin: i('c', 'anilloOro'), meteorin: i('r', 'impactoDoble'), cadete: i('c', 'puertaTrasera'), cometin: i('r', 'bufandaFria'),
    gominolo: i('r', 'dobleSalida'), gemelin: i('e', 'gemeloTravieso'), galaxin: i('e', 'espiral'), estrellin: i('e', 'riegoEstelar'), constelin: i('l', 'lluviaEstelar'),
  });
  // la página del álbum: el premio de siempre (300 monedas y 1 perla)
  const PAGINA = f({ id: 'espacio', nombre: 'Espacio Profundo', premio: f({ monedas: 300, perlas: 1 }) });
  // los de rescate de los mundos 31 a 40, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 30 a 39)
  const RESCATES = f(['nebulin', 'anillin', 'meteorin', 'cadete', 'cometin', 'gominolo', 'gemelin', 'galaxin', 'estrellin', 'constelin']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE: f({}), RESCATES });
})() : null;

;
// Fans of Pop · COMPAÑEROS DE LA REGIÓN 5 «Pueblo de las Estaciones» (datos; tarea 951): 10 de rescate (nivel 7 de cada mundo 41 a 50), con sus habilidades y su
// página del álbum. Dibujos de Yoshi (herramientas/comfyui/pop/preparar_region5.py). Nombres y habilidades: propuesta del hilo (Pepins dijo «todo en recomendado»);
// se cambian aquí. Como la región, SOLO EN PRUEBAS. Mismo formato que companeros-region4.js; `prefiere` 16 es la burbuja gigante. Solo saltan a piezas que
// salen en su región (41-43 gigante y hielo; conchas desde el 42; pétalos y burbujeantes del 48 al 50).
'use strict';
const PP_COMP_R5 = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? (() => {
  const f = Object.freeze;
  const HAB = f({
    bolaNieveR: f({ modo: 'N', nombre: 'Bola de nieve', texto: 'Salta antes a la burbuja gigante.' }),
    doblePepita: f({ modo: 'N', nombre: 'Doble pepita', texto: 'Salta dos veces a la burbuja gigante.' }),
    enHora: f({ modo: 'N', nombre: 'En hora', texto: 'Salta antes a los hielos.' }),
    vueltaEntera: f({ modo: 'N', nombre: 'Vuelta entera', texto: 'Salta antes a las conchas.' }),
    sorbito: f({ modo: 'N', nombre: 'Sorbito', texto: 'Salta muy a menudo a la burbuja gigante.' }),
    cosecha: f({ modo: 'N', nombre: 'Cosecha', texto: 'Salta dos veces a las conchas.' }),
    hojarasca: f({ modo: 'N', nombre: 'Hojarasca', texto: 'Salta antes a la gigante y a los hielos.' }),
    nana: f({ modo: 'N', nombre: 'Nana', texto: 'Salta antes a los pétalos y a las burbujeantes.' }),
    remolino: f({ modo: 'N', nombre: 'Remolino', texto: 'Salta a cualquier pieza especial.' }),
    cuatroEstaciones: f({ modo: 'N', nombre: 'Cuatro estaciones', texto: 'Cada muchos pops hace pop en cinco burbujas buenas.' }),
  });
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    bufandin: a('Bufandín', '#f4f6fa', '#d8303a', '', { salta: 14, golpes: 1, prefiere: 16 }),
    cacaolin: a('Cacaolín', '#b07a50', '#f4e8d8', '', { salta: 16, golpes: 2, prefiere: 16 }),
    tictaquin: a('Tictaquín', '#f8d860', '#c8902f', '', { salta: 12, golpes: 1, prefiere: 1 }),
    tiovivin: a('Tiovivín', '#f8a8d0', '#f4f6fa', '', { salta: 13, golpes: 1, prefiere: 2 }),
    tacita: a('Tacita', '#a8e8d8', '#3fa890', '', { salta: 11, golpes: 1, prefiere: 16 }),
    espiguin: a('Espiguín', '#f8d878', '#d9a02f', '', { salta: 15, golpes: 2, prefiere: 2 }),
    bellotin: a('Bellotín', '#f8a860', '#8a5a3a', '', { salta: 13, golpes: 1, prefiere: f([16, 1]) }),
    lunita: a('Lunita', '#90c8f0', '#f8e060', '', { salta: 13, golpes: 1, prefiere: f([5, 4]) }),
    cometina: a('Cometina', '#5aa8f0', '#f8a8b8', '', { salta: 13, golpes: 1, prefiere: 'especial' }),
    brotin: a('Brotín', '#90e090', '#5f9f3f', '', { salta: 20, golpes: 5 }),
  });
  const i = (rar, hab) => f({ rar, pag: 'pueblo', hab, via: f({ t: 'rescate' }) });
  const INFO = f({
    bufandin: i('c', 'bolaNieveR'), cacaolin: i('r', 'doblePepita'), tictaquin: i('c', 'enHora'), tiovivin: i('c', 'vueltaEntera'), tacita: i('e', 'sorbito'), espiguin: i('r', 'cosecha'), bellotin: i('e', 'hojarasca'), lunita: i('r', 'nana'), cometina: i('e', 'remolino'), brotin: i('l', 'cuatroEstaciones'),
  });
  const PAGINA = f({ id: 'pueblo', nombre: 'Pueblo de las Estaciones', premio: f({ monedas: 300, perlas: 1 }) });
  // los de rescate de los mundos 41 a 50, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 40 a 49)
  const RESCATES = f(['bufandin', 'cacaolin', 'tictaquin', 'tiovivin', 'tacita', 'espiguin', 'bellotin', 'lunita', 'cometina', 'brotin']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE: f({}), RESCATES });
})() : null;

;
// Fans of Pop · COMPAÑEROS DE LA REGIÓN 6 «Mundo Fans Of» (datos; tarea 744): uno de rescate por mundo (nivel 7 del 51 al 60), que ayuda con la
// mecánica de SU mundo (`mecanica`: ppSaltaSlime, partida/toque.js). Fuera de su mundo saltan como uno normal (el de la torre salta siempre así: lo suyo va al
// colocarla, `torre`). Como la región, SOLO EN PRUEBAS. Mismo formato que companeros-region5.js.
'use strict';
const PP_COMP_R6 = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? (() => {
  const f = Object.freeze;
  const HAB = f({
    linternaCamu: f({ modo: 'N', nombre: 'Linterna encendida', texto: 'Al saltar, destapa las escondidas.' }),
    selloOk: f({ modo: 'N', nombre: 'Visto bueno', texto: 'Al saltar, abre la siguiente cerrada.' }),
    gruaMas: f({ modo: 'N', nombre: 'Brazo de repuesto', texto: 'Al saltar, da un cambio más.' }),
    antorchaOn: f({ modo: 'N', nombre: 'Yesca siempre a mano', texto: 'Al saltar, enciende una antorcha.' }),
    trapoCharco: f({ modo: 'N', nombre: 'Trapo rápido', texto: 'Al saltar, limpia un charco.' }),
    cartaMas: f({ modo: 'N', nombre: 'Carta en la manga', texto: 'Al saltar, la próxima vez eliges entre 4.' }),
    vueloSuelto: f({ modo: 'N', nombre: 'Vuelo suelto', texto: 'Al saltar, tu próximo toque va sin espejo y es gratis.' }),
    nanaSerpiente: f({ modo: 'N', nombre: 'Nana de siesta', texto: 'Al saltar, duerme a la serpiente 3 toques.' }),
    torreLista: f({ modo: 'N', nombre: 'Torre cargada', texto: 'Si lo llevas, tu torre dispara nada más colocarla.' }),
    miraCarta: f({ modo: 'N', nombre: 'Ojo de rey', texto: 'Al saltar, mira una carta boca abajo.' }),
  });
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    linternin: a('Linternín', '#f8c8c8', '#90e0d0', '', { salta: 40, golpes: 1, mecanica: 'camuflaje' }),
    sellin: a('Sellín', '#fbe0b0', '#c8902f', '', { salta: 30, golpes: 1, mecanica: 'orden' }),
    imantin: a('Imantín', '#ffc078', '#e07a00', '', { salta: 40, golpes: 1, mecanica: 'grua' }),
    chispin: a('Chispín', '#a8ecc0', '#3aa070', '', { salta: 25, golpes: 1, mecanica: 'muralla' }),
    derrapin: a('Derrapín', '#ff9aa8', '#d8405a', '', { salta: 30, golpes: 1, mecanica: 'charco' }),
    naipin: a('Naipín', '#ffc4de', '#e87aa8', 'orejas', { salta: 30, golpes: 1, mecanica: 'horda' }),
    helicin: a('Helicín', '#a8dcf8', '#3a7ac0', '', { salta: 30, golpes: 1, mecanica: 'espejo' }),
    manzanin: a('Manzanín', '#b8ecac', '#4a9a50', '', { salta: 30, golpes: 1, mecanica: 'serpiente' }),
    torrecin: a('Torrecín', '#a8ecdc', '#2a9a90', '', { salta: 30, golpes: 1, torre: true }),
    coronin: a('Coronín', '#ffe2a0', '#c8902f', '', { salta: 30, golpes: 1, mecanica: 'cartas' }),
  });
  const i = (rar, hab) => f({ rar, pag: 'fans', hab, via: f({ t: 'rescate' }) });
  const INFO = f({ linternin: i('r', 'linternaCamu'), sellin: i('e', 'selloOk'), imantin: i('r', 'gruaMas'), chispin: i('e', 'antorchaOn'),
    derrapin: i('r', 'trapoCharco'), naipin: i('e', 'cartaMas'),
    helicin: i('r', 'vueloSuelto'), manzanin: i('e', 'nanaSerpiente'),
    torrecin: i('r', 'torreLista'), coronin: i('l', 'miraCarta') });
  const PAGINA = f({ id: 'fans', nombre: 'Mundo Fans Of', premio: f({ monedas: 100, perlas: 0 }) });
  // los de rescate de los mundos 51 a 60, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 50 a 59)
  const RESCATES = f(['linternin', 'sellin', 'imantin', 'chispin', 'derrapin', 'naipin', 'helicin', 'manzanin', 'torrecin', 'coronin']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE: f({}), RESCATES });
})() : null;

;
// Fans of Pop · LOS MÍSTICOS Y EL MÍTICO (datos; tarea 835 del tablero): compañeros dorados que se ganan por completar páginas del álbum. Cada página trae el suyo
// (vía 'pagina', rareza m = Místico) y el mítico (vía 'album', rareza x) llega al cobrar todas las páginas. No suben de estrellas ni salen en cofres, rescates, tienda ni
// escondidos. Cada uno es un botón de la barra del nivel que se recarga entre niveles (js/comun/misticos/misticos-reglas.js); su explosión, en misticos-explosion.js.
// Mismo formato que la región 4 (HAB, DIBUJOS, INFO) para que js/comun/coleccion/companeros-datos.js los sume igual; dibujos de Yoshi en img-liso/sl-<id>.png.
// SOLO EN PRUEBAS (alfa y desarrollo, ppEsPruebas): fuera de ellas PP_COMP_MIS es null y nada cambia. Una página nueva trae su místico solo con datos: un compañero
// con `pag` de esa página, vía { t: 'pagina' }, rareza 'm' y una habilidad con `fx.mistico` en su dibujo. Las cifras (premio, recarga, toques de Pesadilla) están en AJUSTES; el ataque pasivo, en PASIVA y ATAQUES (tarea 839).
'use strict';
const PP_COMP_MIS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? (() => {
  const f = Object.freeze;
  // `modos`: dónde se pueden poner en el equipo (los de Niveles y los de Pesadilla; nunca Duelos)
  const h = (nombre, texto) => f({ modo: 'N', modos: f(['N', 'P']), nombre, texto });
  const HAB = f({
    mCruz: h('Explosión en cruz', 'Hace pop en la fila y la columna de la burbuja que elijas.'),
    mEquis: h('Explosión en equis', 'Hace pop en las dos diagonales de la burbuja que elijas.'),
    mRayos: h('Lluvia de rayos', 'Un golpe a 8 burbujas repartidas por el tablero.'),
    mBomba: h('Bomba recreativa', 'Hace pop del todo en el cuadrado de 3x3 que elijas.'),
    mSuper: h('Superbomba espacial', 'Hace pop del todo en un círculo grande alrededor de la burbuja que elijas.'),
    mGana: h('Gana el nivel', 'Con un toque, gana el nivel.'),
  });
  // su ataque pasivo, como la lluvia del CEO (tarea 839): cada `salta` pops hace pop en `golpes` burbujas buenas (el mítico, una más). Lo lleva el mismo fx que `mistico`
  const PASIVA = f({ salta: 15, golpes: 2, golpesMitico: 3 });
  // dibujo de repuesto por código y su fx: `mistico` dice qué explosión es (js/comun/misticos/misticos-explosion.js) y `salta` y `golpes`, su ataque pasivo
  const a = (nombre, color, color2, mistico) => f({ nombre, color, color2, pinta: '', fx: f({ mistico, salta: PASIVA.salta, golpes: mistico === 'gana' ? PASIVA.golpesMitico : PASIVA.golpes }) });
  const DIBUJOS = f({
    progamerdorado: a('Pro Gamer Dorado', '#ffd84a', '#c89a10', 'cruz'),
    cupidodorado: a('Cupido Dorado', '#ffd84a', '#c89a10', 'x'),
    truenodorado: a('Dios del Trueno Dorado', '#ffd84a', '#c89a10', 'lluvia'),
    recreativadorada: a('Recreativa Dorada', '#ffd84a', '#c89a10', 'bomba'),
    marinedorado: a('Marine Dorado', '#ffd84a', '#c89a10', 'superbomba'),
    campeondorado: a('Campeón Épico Dorado', '#ffd84a', '#c89a10', 'gana'),
  });
  const PAGINA = f({ t: 'pagina' }), ALBUM = f({ t: 'album' });
  const i = (rar, pag, hab, via) => f({ rar, pag, hab, via });
  const INFO = f({
    progamerdorado: i('m', 'siempre', 'mCruz', PAGINA),
    cupidodorado: i('m', 'animales', 'mEquis', PAGINA),
    truenodorado: i('m', 'valle', 'mRayos', PAGINA),
    recreativadorada: i('m', 'pixel', 'mBomba', PAGINA),
    marinedorado: i('m', 'espacio', 'mSuper', PAGINA),
    campeondorado: i('x', 'siempre', 'mGana', ALBUM),
  });
  const AJUSTES = f({
    // el premio de cada página (en vez de los 300 monedas y 1 perla de antes): `infinitas` son minutos de corazones infinitos; más su místico
    premio: f({ monedas: 1000, perlas: 20, infinitas: 120, ayudas: f({ martillo: 2, bomba: 2 }) }),
    // victorias que tardan en recargarse (por rareza): los místicos 5 y el mítico 30. Al ganarlos empiezan llenos
    recarga: f({ m: 5, x: 30 }),
    // en Pesadilla no se rompen burbujas: toques gratis de la solución por explosión (el mítico aplica toda la solución)
    pesadilla: f({ cruz: 2, x: 2, lluvia: 3, bomba: 3, superbomba: 4 }),
    lluvia: 8,   // burbujas que golpea la lluvia de rayos
    radio: 2,    // radio de la superbomba (dx² + dy² <= radio²)
  });
  // el ataque propio de cada uno en el motor de ataques (js/comun/ataques/ataques-datos.js lo suma a PP_ATAQUES.cositas): brillo de hada dorado, un vuelo+golpe que ningún otro compañero tiene
  // (encaja con su explosión) y piezas doradas que ya existen. `porHabilidad`: su forma de respaldo, que pone el sonido
  const c = (vuelo, golpe, ...piezas) => f({ estilo: 'hada', color: '#ffd84a', vuelo, golpe, piezas: f(piezas), grande: true });
  const ATAQUES = f({
    cositas: f({
      progamerdorado: c('recto', 'tintineo', 'moneda', 'estrellita'),                    // la cruz: derecho y un tintineo de monedas
      cupidodorado: c('zigzag', 'destello', 'estrella', 'luz'),                          // la equis: en zigzag y destello
      truenodorado: c('lluvia', 'chaparron', 'chispa-electrica', 'estrella', 'luz'),     // la lluvia de rayos: cae y chaparrón
      recreativadorada: c('fuente', 'fuegos', 'moneda', 'luz', 'chispa-electrica'),     // la bomba: chorro de monedas y fuegos
      marinedorado: c('cohete', 'estallido', 'estrella', 'moneda', 'estrellita'),       // la superbomba: cohete y estallido
      campeondorado: c('fugaz', 'fuegos', 'moneda', 'estrella', 'estrellita'),          // el mítico: estrella fugaz y fuegos
    }),
    porHabilidad: f({ mCruz: 'premio', mEquis: 'premio', mRayos: 'lluvia', mBomba: 'monedas', mSuper: 'premio', mGana: 'premio' }),
  });
  return f({ HAB, DIBUJOS, INFO, AJUSTES, ATAQUES });
})() : null;

;
// Fans of Pop · COMPAÑERO DEL MUNDO DE NIEVE (datos; tarea 857, evento de Navidad): el muñeco de nieve del tramo 50 (su exclusivo es 'companero:copito'; el id del compañero es
// `muneco` porque Copito ya es un amigo del Jardín). No se rescata, ni sale en cofres nuevos, ni en tienda: lo da el evento (js/comun/evento/evento-catalogo.js, ppViaGana) y su
// vía es { t: 'evento' }. Ayuda con lo que sale en los niveles del evento (burbujas normales y dobles: lanza la Bola de nieve). Mismo formato que la región 4 (HAB, DIBUJOS, INFO).
// Dibujo de repuesto por código, de frente (js/comun/coleccion/pintar-companero.js,
// adorno 'nieve'); el de Yoshi, en img-liso/sl-muneco.png cuando llegue.
'use strict';
const PP_COMP_EV = (() => {
  const f = Object.freeze;
  // la Bola de nieve (tarea 1024, idea de Pepins: con Saltito se quedaba flojo): revienta `bola` burbujas juntas cada `salta` pops (con 5 estrellas,
  // cada 9: ADELANTO de coleccion.js). `golpes` es lo que usan los consejos para comparar
  const HAB = f({ bolanieve: f({ modo: 'N', nombre: 'Bola de nieve', texto: 'Cada 12 pops lanza una bola que hace pop en 4 burbujas juntas. Con 5 estrellas, cada 9.' }) });
  const DIBUJOS = f({ muneco: f({ nombre: 'Muñeco de Nieve', color: '#ffffff', color2: '#bfe9ff', pinta: '', fx: f({ salta: 12, golpes: 4, bola: 1 }) }) });
  const INFO = f({ muneco: f({ rar: 'e', pag: 'siempre', hab: 'bolanieve', via: f({ t: 'evento' }) }) });
  return f({ HAB, DIBUJOS, INFO, DE_EXCLUSIVO: f({ copito: 'muneco' }) });
})();

;
// Fans of Pop · COMPAÑEROS PARA COLECCIONAR (datos; tarea #142, ADR 157): las páginas del álbum, la ficha de cada compañero (rareza,
// modo en el que ayuda, habilidad y cómo se consigue), las 28 habilidades y los precios. Los 13 de siempre siguen en PP_SLIMES
// (js/comun/partida/ajustes.js) con su dibujo y su fx de hoy; los 20 Animales nuevos van en PP_COMP.NUEVOS para que
// no se mezclen con los de siempre; los 20 de la región 2 se suman desde js/comun/coleccion/companeros-region2.js. Las reglas están en js/comun/coleccion/coleccion.js.
'use strict';
const PP_COMP = (() => {
  const f = o => Object.freeze(o);
  // modo: N = Niveles, P = Pesadilla, D = Duelos contra la máquina. Las 11 primeras son las de hoy. `estrellas`: lo que ganan con
  // estrellas las de «una vez» (sale en su ficha del álbum; las cifras, en MEJORA de js/comun/coleccion/coleccion.js, tarea #294)
  const HAB = f({
    saltito: f({ modo: 'N', nombre: 'Saltito', texto: 'Cada pocos pops, hace pop en una burbuja buena.' }),
    lluvia: f({ modo: 'N', nombre: 'Lluvia', texto: 'Cada muchos pops hace pop en varias burbujas buenas.' }),
    hielo: f({ modo: 'N', nombre: 'Rompehielos', texto: 'Salta antes a las burbujas de hielo.' }),
    concha: f({ modo: 'N', nombre: 'Abreconchas', texto: 'Salta antes a las conchas.' }),
    cohete: f({ modo: 'N', nombre: 'Mecha corta', texto: 'Salta antes a los cohetes y los apaga: hacen pop sin levantar nada.' }),
    burbuja: f({ modo: 'N', nombre: 'Ola', texto: 'Salta antes a las burbujeantes.' }),
    horas: f({ modo: 'N', nombre: 'Horas extra', texto: 'Con un COMBO x3, el siguiente toque no cuenta.' }),
    chivato: f({ modo: 'N', nombre: 'Chivatazo', texto: 'Con un COMBO x2 te marca una burbuja buena.', estrellas: 'Con 4 estrellas, con cada COMBO; con 5, al hacer pop en la primera marca te da otra.' }),
    gordo: f({ modo: 'N', nombre: 'Premio doble', texto: 'Con 4 pops en un toque, +1 toque. Con 5, +1 corazón (máximo 1 vez al día).', estrellas: 'Con 3 estrellas, el corazón ya con 4 pops; con 5, hasta 2 corazones al día.' }),
    cielo: f({ modo: 'N', nombre: 'Cielo despejado', texto: '+1 toque extra al empezar el nivel.' }),
    fortuna: f({ modo: 'N', nombre: 'Fortuna', texto: 'La mitad de monedas más en el premio de cada nivel.' }),
    estrella: f({ modo: 'N', nombre: 'Imán de estrellas', texto: 'La 3.ª estrella pide un toque menos.' }),
    ticket: f({ modo: 'N', nombre: 'Feriante', texto: 'Con 3 estrellas, +1 ticket de la Feria del finde.' }),
    primero: f({ modo: 'N', nombre: 'Buen comienzo', texto: 'Con tu primer toque, hace pop en una burbuja buena.' }),
    rescate: f({ modo: 'N', nombre: 'Al rescate', texto: 'Si te quedas sin toques, te da 2. Una vez por nivel.' }),
    racha: f({ modo: 'N', nombre: 'Victorias a salvo', texto: 'Una vez al día, perder no corta tus victorias seguidas.', estrellas: 'Con 5 estrellas, dos veces al día.' }),
    limpia: f({ modo: 'N', nombre: 'Limpieza', texto: 'Al ganar, +5 monedas por cada toque extra.' }),
    linterna: f({ modo: 'P', nombre: 'Linterna', texto: 'Te marca una burbuja buena.', estrellas: 'Con 5 estrellas, al hacerle pop te marca otra.' }),
    rebobina: f({ modo: 'P', nombre: 'Marcha atrás', texto: 'Deshace tu último toque.', estrellas: 'Con 5 estrellas, dos veces por nivel.' }),
    fantasma: f({ modo: 'P', nombre: 'Toque fantasma', texto: 'Tu primer toque no cuenta.' }),
    calma: f({ modo: 'P', nombre: 'Calma', texto: '+1 toque extra al empezar.' }),
    volteo: f({ modo: 'P', nombre: 'Volteo', texto: 'Da la vuelta a una burbuja, no a sus vecinas.', estrellas: 'Con 5 estrellas, dos veces por nivel.' }),
    lupa: f({ modo: 'D', nombre: 'Lupa', texto: 'Una pista gratis por duelo (marca la jugada que gana).', estrellas: 'Con 5 estrellas, dos pistas por duelo.' }),
    deshaz: f({ modo: 'D', nombre: 'Otra vez', texto: 'Un deshacer gratis por duelo.', estrellas: 'Con 5 estrellas, dos deshacer por duelo.' }),
    despiste: f({ modo: 'D', nombre: 'Despiste', texto: 'El rival se equivoca un poco más.' }),
    salida: f({ modo: 'D', nombre: 'Saque', texto: 'Eliges quién empieza el duelo.', estrellas: 'Con 5 estrellas, además te chiva con quién empiezas ganando.' }),
    quita: f({ modo: 'D', nombre: 'Pellizco', texto: 'Antes de empezar quitas una burbuja del tablero.', estrellas: 'Con 5 estrellas, quitas dos.' }),
    bolsa: f({ modo: 'D', nombre: 'Hucha', texto: 'Ganar un duelo da 5 monedas más.' }),
  });
  // los 20 Animales: dibujo por código (color, color2 y pinta, como PP_SLIMES) hasta que los pinte Yoshi, y su fx
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    ardilla: a('Ardillita', '#e8a060', '#b8662c', 'orejas', { primero: 1 }),
    castor: a('Castorcito', '#c08a5a', '#8a5a30', 'dientes', { limpia: 5 }),
    capibara: a('Capibara', '#d8a878', '#a87848', '', { pCalma: 1 }),
    pinguino: a('Pingüinito', '#9fc8f0', '#2f5a8a', '', { salta: 11, golpes: 1, prefiere: 1 }),
    pato: a('Patito', '#ffe680', '#e0b020', '', { dMonedas: 5 }),
    cangrejo: a('Cangrejito', '#ff9a80', '#d8583c', 'antena', { salta: 13, golpes: 1, prefiere: 2 }),
    osito: a('Osito', '#d8b090', '#a87a58', 'orejas', { pGratis: 1 }),
    mariquita: a('Mariquita', '#ff8080', '#d83a3a', 'antena', { ticket: 1 }),
    zorro: a('Zorrito', '#ffa860', '#e06a20', 'orejas', { dFallo: 0.1 }),
    suricata: a('Suricata', '#f0d0a0', '#c0a070', '', { pPista: 1 }),
    mapache: a('Mapachito', '#b0b8c8', '#5a6070', 'orejas', { pDeshaz: 1 }),
    pulpito: a('Pulpito', '#ff9ad0', '#d85aa0', '', { salta: 12, golpes: 1, prefiere: 4 }),
    mariposa: a('Mariposa', '#ffc0e8', '#ff7ab8', 'antena', { estrella: 1 }),
    luciernaga: a('Luciérnaga', '#e8ff90', '#a8c830', 'antena', { dPista: 1 }),
    erizo: a('Erizo', '#d0a080', '#7a5038', '', { dDeshaz: 1 }),
    huron: a('Hurón Ninja', '#a08060', '#3a2a20', 'orejas', { dQuita: 1 }),
    pezglobo: a('Pez globo', '#ffe0a0', '#e0a040', 'dientes', { pVolteo: 1 }),
    caballito: a('Caballito de mar', '#a0f0e0', '#40b8a0', '', { rescate: 2 }),
    panda: a('Panda', '#ffffff', '#3a3a3a', 'orejas', { racha: 1 }),
    mechavaca: a('MechaVaca', '#ffb0d0', '#b84f86', 'antena', { dSaque: 1 }),
  });
  // la ficha de cada uno: rareza (c, r, e, l), página, habilidad y cómo se consigue (`via`)
  const i = (rar, pag, hab, via) => f({ rar, pag, hab, via: f(via) });
  const RESC = { t: 'rescate' }, JARDIN = { t: 'jardin' };   // jardin: llegan al ganar al jefe del Jardín (llegada-reglas.js)
  const ESC = { t: 'escondido' };   // salen en la burbuja brillante de su mundo y momento (js/comun/coleccion/escondidos.js, ADR 199, tarea #294)
  const INFO = f({
    lola: i('c', 'siempre', 'chivato', { t: 'serie' }),
    becario: i('c', 'siempre', 'horas', JARDIN),
    bunny: i('r', 'siempre', 'saltito', JARDIN),
    cofre: i('r', 'siempre', 'gordo', JARDIN),
    ceo: i('e', 'siempre', 'lluvia', RESC),
    copito: i('c', 'siempre', 'hielo', RESC),
    medusa: i('c', 'siempre', 'concha', RESC),
    algodon: i('e', 'siempre', 'lluvia', RESC),
    nubecita: i('r', 'siempre', 'cielo', RESC),
    hada: i('r', 'siempre', 'cohete', RESC),
    sirena: i('r', 'siempre', 'burbuja', RESC),
    maneki: i('e', 'siempre', 'fortuna', RESC),
    astro: i('l', 'siempre', 'lluvia', RESC),
    ardilla: i('c', 'animales', 'primero', ESC),
    castor: i('c', 'animales', 'limpia', ESC),
    capibara: i('c', 'animales', 'calma', ESC),
    pinguino: i('c', 'animales', 'hielo', ESC),
    pato: i('c', 'animales', 'bolsa', { t: 'duelos', n: 10 }),
    cangrejo: i('c', 'animales', 'concha', ESC),
    osito: i('c', 'animales', 'fantasma', ESC),
    mariquita: i('c', 'animales', 'ticket', { t: 'feria' }),
    zorro: i('r', 'animales', 'despiste', { t: 'duelos', n: 25 }),
    suricata: i('r', 'animales', 'linterna', { t: 'pase' }),
    mapache: i('r', 'animales', 'rebobina', ESC),
    pulpito: i('r', 'animales', 'burbuja', { t: 'tienda', perlas: 40 }),
    mariposa: i('r', 'animales', 'estrella', { t: 'feria' }),
    luciernaga: i('r', 'animales', 'lupa', { t: 'paseP' }),
    erizo: i('r', 'animales', 'deshaz', ESC),
    huron: i('e', 'animales', 'quita', { t: 'jefes', n: 3 }),
    pezglobo: i('e', 'animales', 'volteo', { t: 'tienda', perlas: 60 }),
    caballito: i('e', 'animales', 'rescate', { t: 'paseP' }),
    panda: i('l', 'animales', 'racha', { t: 'pagina' }),
    mechavaca: i('l', 'animales', 'salida', { t: 'jefe' }),
  });
  // los nuevos con el nombre y el texto de su habilidad, como los de PP_SLIMES (pasiva y texto), para las fichas de siempre
  // la región 2 (js/comun/coleccion/companeros-region2.js: 20 compañeros más y la página «Valle Arcoíris»), para todos desde el 05-12-2026 (tarea 624).
  // `R2` lista sus ids (vacía si ese archivo no está cargado)
  // y la región 3 (companeros-region3.js: 10 de rescate y la página «Mundo Píxel»), para todos desde la tarea 621. `R3` lista sus ids
  const R2 = typeof PP_COMP_R2 !== 'undefined' ? PP_COMP_R2 : null;
  const R3 = typeof PP_COMP_R3 !== 'undefined' ? PP_COMP_R3 : null;
  // y la región 4 (companeros-region4.js: 10 de rescate y la página «Espacio Profundo», tarea 747), también solo en pruebas. `R4` lista sus ids
  const R4 = typeof PP_COMP_R4 !== 'undefined' ? PP_COMP_R4 : null;
  // y la región 5 (companeros-region5.js, tarea 951), solo en pruebas. `R5` lista sus ids
  const R5 = typeof PP_COMP_R5 !== 'undefined' ? PP_COMP_R5 : null;
  // y la región 6 (companeros-region6.js, tarea 744), solo en pruebas. `R6` lista sus ids
  const R6 = typeof PP_COMP_R6 !== 'undefined' ? PP_COMP_R6 : null;
  // y los místicos y el mítico (js/comun/misticos/companeros-misticos.js, tarea 835): también solo en pruebas. `MIS` lista sus ids; no traen página, solo compañeros y sus cifras (`MISTICOS`)
  const MIS = typeof PP_COMP_MIS !== 'undefined' ? PP_COMP_MIS : null;
  // y el muñeco de nieve del Mundo de Nieve (companeros-evento.js, tarea 857), también solo en pruebas: su vía es 'evento' y no cuenta para completar la página
  const EV = typeof PP_COMP_EV !== 'undefined' ? PP_COMP_EV : null;
  const suma = (base, clave) => f(Object.assign({}, base, ...[R2, R3, R4, R5, R6, MIS, EV].filter(Boolean).map(R => R[clave])));
  const HAB_T = suma(HAB, 'HAB'), DIBUJOS_T = suma(DIBUJOS, 'DIBUJOS'), INFO_T = suma(INFO, 'INFO');
  const NUEVOS = f(Object.fromEntries(Object.entries(DIBUJOS_T).map(([id, d]) => [id, f({ ...d, pasiva: HAB_T[INFO_T[id].hab].nombre, texto: HAB_T[INFO_T[id].hab].texto })])));
  // el álbum: solo las páginas que ya han salido (la siguiente facción, otra tanda)
  const PAGINAS_BASE = f([
    f({ id: 'siempre', nombre: 'Los de siempre', premio: f({ marco: 'gelatina', monedas: 300, perlas: 1 }) }),
    f({ id: 'animales', nombre: 'Animales', premio: f({ marco: 'huellas', monedas: 300, perlas: 1, companero: 'panda' }) }),
  ]);
  const PAGINAS = f([...PAGINAS_BASE, ...[R2, R3, R4, R5, R6].filter(Boolean).map(R => R.PAGINA)]);   // los místicos no traen página: viven en las de siempre
  // m (Místico) y x (Mítico): los dorados del premio de las páginas (js/comun/misticos/companeros-misticos.js); no salen en cofres, rescates, tienda ni escondidos
  const RAREZAS = f({ c: 'Común', r: 'Raro', e: 'Épico', l: 'Legendario', m: 'Místico', x: 'Mítico' });
  // Pepins, 19-11-2026: casillas de cada equipo (en monedas, mucho más caras desde el 21-11-2026: «con las monedas gratuitas es un
  // regalo»; unos 50 niveles la primera y 100 más la segunda, para que no se abran de un día para otro) (de serie, tope y lo que cuesta cada una de las siguientes), estrellas y repetidos
  const PRECIOS = f({
    casillas: f({
      N: f({ serie: 3, tope: 5, monedas: f([1000, 2500]), perlas: f([20, 40]) }),
      P: f({ serie: 1, tope: 3, monedas: f([1500, 3750]), perlas: null }),
      D: f({ serie: 1, tope: 3, monedas: f([1500, 3750]), perlas: null }),
    }),
    estrellas: f([100, 250, 500, 1000]),   // monedas para pasar de 1 a 2, de 2 a 3, de 3 a 4 y de 4 a 5
    repetidos: f([2, 3, 5, 8]),            // repetidos de cada una de esas subidas, al estilo Fibonacci (18 en total; ADR 199)
    sobra: 25,                             // monedas por un repetido que ya no hace falta (compañero a 5 estrellas)
  });
  // qué escalón del pase (de 30) y qué tramo de la Feria del finde (desde 0) dan un compañero, además de su premio de siempre
  const VIAS = f({
    pase: f({ gratis: f({ 15: 'suricata' }), premium: f({ 15: 'luciernaga', 30: 'caballito' }) }),
    feria: f({ 4: 'mariquita', 9: 'mariposa' }),
  });
  return f({ HAB: HAB_T, NUEVOS, INFO: INFO_T, PAGINAS, RAREZAS, PRECIOS, VIAS, IDS: f(Object.keys(INFO_T)), R2: f(R2 ? Object.keys(R2.DIBUJOS) : []), R3: f(R3 ? Object.keys(R3.DIBUJOS) : []), R4: f(R4 ? Object.keys(R4.DIBUJOS) : []), R5: f(R5 ? Object.keys(R5.DIBUJOS) : []), R6: f(R6 ? Object.keys(R6.DIBUJOS) : []), MIS: f(MIS ? Object.keys(MIS.DIBUJOS) : []), EV: f(EV ? Object.keys(EV.DIBUJOS) : []), MISTICOS: MIS ? MIS.AJUSTES : null });
})();

;
// Fans of Pop · LA NUEVA DIFICULTAD (tarea 494 del tablero, ADR 269): los toques de los niveles
// cuentan el equipo y la racha (js/comun/coleccion/lista-equipo.js), los compañeros son más flojos (las cifras y textos de aquí, que pisan a los de siempre),
// el Cofre ya no da toques y los compañeros se activan al tocarlos (js/comun/partida/pulsar.js).
// PP_DIFICIL es dominio: datos y funciones puras, sin reloj. Lo usan ppSlimeDe, ppHabDe y ppFxDe (js/comun/coleccion/coleccion-juego.js) y ppNivel (js/comun/mundos/niveles.js).
'use strict';
const PP_DIFICIL = Object.freeze((() => {
  const f = Object.freeze;
  // lo que pisa a un compañero (su id de PP_SLIMES o PP_COMP.NUEVOS): su `fx` entero y, si cambia lo que dice, su `texto`.
  // Los que saltan, cada 13 a 18 pops para que salten casi siempre una vez por nivel (un nivel da unos 14-25 pops y la barra se vacía al empezar;
  // con el triple no saltaban nunca: Pepins, 03-12-2026, tarea 533); el Becario, con un COMBO x5; el Cofre ya no da toques (Pepins, 01-12-2026)
  const slimes = f({
    bunny: f({ texto: 'Cada 14 pops, hace pop en una burbuja buena.', fx: f({ salta: 14, golpes: 1 }) }),
    becario: f({ texto: 'Con un COMBO x5, tu siguiente toque no cuenta.', fx: f({ combo: 5, gratis: 1 }) }),
    cofre: f({ texto: 'Con 5 pops en un toque, +1 corazón (máximo 1 vez al día).', fx: f({ premio: 1 }) }),
    ceo: f({ texto: 'Cada 15 pops, hace pop en dos burbujas buenas.', fx: f({ salta: 15, golpes: 2 }) }),
    copito: f({ texto: 'Cada 13 pops, hace pop en un hielo.', fx: f({ salta: 13, golpes: 1, prefiere: 1 }) }),
    medusa: f({ texto: 'Cada 14 pops, hace pop en una concha.', fx: f({ salta: 14, golpes: 1, prefiere: 2 }) }),
    algodon: f({ texto: 'Cada 16 pops llueve azúcar sobre tres burbujas buenas.', fx: f({ salta: 16, golpes: 3 }) }),
    hada: f({ texto: 'Cada 16 pops vuela a un cohete y lo apaga: hace pop sin levantar nada.', fx: f({ salta: 16, golpes: 1, prefiere: 3 }) }),
    sirena: f({ texto: 'Cada 14 pops, hace pop en una burbujeante.', fx: f({ salta: 14, golpes: 1, prefiere: 4 }) }),
    astro: f({ texto: 'Cada 18 pops caen estrellas sobre cuatro burbujas buenas.', fx: f({ salta: 18, golpes: 4 }) }),
    pinguino: f({ fx: f({ salta: 13, golpes: 1, prefiere: 1 }) }),
    cangrejo: f({ fx: f({ salta: 15, golpes: 1, prefiere: 2 }) }),
    pulpito: f({ fx: f({ salta: 14, golpes: 1, prefiere: 4 }) }),
  });
  // el texto de las habilidades de PP_COMP.HAB que cambian (el álbum y el equipo)
  const habilidades = f({
    horas: 'Con un COMBO x5, el siguiente toque no cuenta.',
    gordo: 'Con 5 pops en un toque, +1 corazón (máximo 1 vez al día).',
  });
  const hechos = new Map();   // los datos ya mezclados de cada compañero (solo se mezclan una vez)

  // lo que hace un compañero con la nueva dificultad: su `fx` de aquí o, si no cambia, el de siempre (`base`)
  const fxDe = (id, base) => (slimes[id] ? slimes[id].fx : base);
  // sus datos (nombre, color, fx, texto...) con lo de aquí encima de los de siempre (`base`: lo de PP_SLIMES o PP_COMP.NUEVOS)
  function datosDe(id, base) {
    if (!slimes[id] || !base) return base;
    const antes = hechos.get(id);
    if (antes && antes.base === base) return antes.datos;
    const datos = f({ ...base, ...slimes[id] });
    hechos.set(id, { base, datos });
    return datos;
  }
  // una habilidad de PP_COMP.HAB (`clave`: horas, gordo...) con su texto de aquí si cambia
  const habilidad = (clave, h) => (habilidades[clave] ? f({ ...h, texto: habilidades[clave] }) : h);

  return { slimes, habilidades, fxDe, datosDe, habilidad };
})());

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS (solo datos; tarea #160, ADR 197). Cada COMPAÑERO tiene su ataque PROPIO
// (Pepins, 21-11-2026: «cada compañero tiene un ataque diferente para diferenciarlos y enamorarte de ellos»): cómo vuela de
// su hueco a la burbuja, qué golpe hace al llegar, sus «cositas» (piezas pequeñas de la estela y del golpe), su color y su
// estilo (brillo de hada o acuarela). La habilidad solo pone el sonido y, para un compañero nuevo sin fila, la forma de
// RESPALDO. Uno nuevo añade su fila en `cositas` con un vuelo+golpe que no tenga nadie (y, si trae una pieza nueva, su fila
// en `piezas` y su dibujo en js/comun/ataques/ataques-piezas.js). Lo pinta el motor (js/comun/ataques/ataques.js y js/comun/ataques/ataques-fx.js) con el flag
// 'ataques-companeros'. Las habilidades están en PP_COMP.HAB (js/comun/coleccion/companeros-datos.js).
'use strict';
const PP_ATAQUES = (() => {
  const f = o => Object.freeze(o);
  const forma = (vuelo, golpe, sonido) => f({ vuelo, golpe, sonido });
  // vuelo: cómo va del hueco a su sitio · golpe: qué hace al llegar · sonido: id del sonido de esa forma (PP_SON_ATAQUE de
  // js/comun/dibujo/sonidos.js; las formas de las habilidades que saltan, revisión del 21-11-2026, reutilizan el más parecido)
  const formas = f({
    salto: forma('salto', 'estallido', 'ataque-salto'),          // salta a una burbuja buena y le hace pop
    hielo: forma('recto', 'zarpazo', 'ataque-especial'),         // derecho al hielo y escarcha
    concha: forma('arco', 'ola', 'ataque-pellizco'),             // un arco amplio y una ola con perlita (el plop del pellizco)
    cohete: forma('cohete', 'fuegos', 'ataque-rival'),           // sube en zigzag y estalla en fuegos (los silbidos del rayo)
    burbuja: forma('espiral', 'pompas', 'ataque-tiempo'),        // en espiral y pompas de jabón (el remolino del tiempo)
    lluvia: forma('lluvia', 'chaparron', 'ataque-lluvia'),       // cae sobre varias burbujas buenas a la vez
    marca: forma('arco', 'chispa', 'ataque-marca'),              // deja una marca o una pista brillando
    toque: forma('subida', 'onda', 'ataque-toque'),              // sube al contador: toques extra o que no cuentan
    premio: forma('arco', 'destello', 'ataque-premio'),          // estrellas, tickets y premios de toques gordos
    monedas: forma('fuente', 'tintineo', 'ataque-monedas'),      // monedas de más al ganar
    tiempo: forma('espiral', 'remolino', 'ataque-tiempo'),       // deshacer y no perder lo hecho
    pellizco: forma('recto', 'pellizco', 'ataque-pellizco'),     // cambia una sola burbuja (voltearla o quitarla)
    rival: forma('zigzag', 'rayo', 'ataque-rival'),              // va contra el rival del duelo
  });
  const porHabilidad = f({
    saltito: 'salto', primero: 'salto',
    hielo: 'hielo', concha: 'concha', cohete: 'cohete', burbuja: 'burbuja',
    lluvia: 'lluvia',
    chivato: 'marca', linterna: 'marca', lupa: 'marca',
    horas: 'toque', cielo: 'toque', calma: 'toque', fantasma: 'toque', rescate: 'toque',
    gordo: 'premio', estrella: 'premio', ticket: 'premio',
    fortuna: 'monedas', limpia: 'monedas', bolsa: 'monedas',
    rebobina: 'tiempo', deshaz: 'tiempo', racha: 'tiempo',
    volteo: 'pellizco', quita: 'pellizco',
    despiste: 'rival', salida: 'rival',
  });
  // los estilos de dibujo de un ataque (los dos del boceto cozy que eligió Pepins): 'hada' (brillo de hada: halo pastel,
  // destellitos, polvo de hada y corazoncitos) y 'acuarela' (piezas translúcidas con el color corrido a los bordes y manchas)
  const estilos = f(['hada', 'acuarela']);
  // el ataque PROPIO de cada compañero: su estilo ('hada' o 'acuarela', repartido al azar UNA vez con semilla 20261121 y
  // escrito aquí), el color de su estela (su color2 de PP_SLIMES o PP_COMP.NUEVOS), su VUELO (una de PP_ATAQUE.RUTAS), su
  // GOLPE (uno de PP_ATAQUE.EXTRA) y sus cositas. Ninguna pareja vuelo+golpe se repite (lo vigila el test). Uno nuevo sin
  // fila usa la forma de su habilidad y el estilo que le toca por su id (PP_ATAQUE.estiloPorId).
  const c = (estilo, color, vuelo, golpe, ...piezas) => f({ estilo, color, vuelo, golpe, piezas: f(piezas) });
  const cositas = f({
    // los 13 de siempre (PP_SLIMES)
    lola: c('hada', '#e07a3c', 'arco', 'chispa', 'lupa', 'estrellita'),                   // lupa y destello
    becario: c('acuarela', '#3f86d8', 'recto', 'carrusel', 'clip', 'cafe'),                // papeles y clips en corro
    bunny: c('hada', '#cfc2ea', 'salto', 'estallido', 'zanahoria', 'huella'),              // salta con zanahorias
    cofre: c('hada', '#c98a12', 'columna', 'carrusel', 'moneda', 'llave'),                  // cae en columna: monedas y llaves
    ceo: c('acuarela', '#4a4a66', 'columna', 'chaparron', 'billete', 'corbata'),            // llueven billetes y corbatas
    copito: c('hada', '#6fb8e8', 'ventisca', 'zarpazo', 'copo', 'cristal-hielo'),             // escarcha
    medusa: c('hada', '#e07ab5', 'centro', 'ola', 'burbuja-rosa', 'concha', 'perla'),        // se planta en el centro y dispara perlas
    algodon: c('hada', '#9fdcff', 'columna', 'destello', 'azucar', 'nube'),                // cae en columna: llueve azúcar
    nubecita: c('acuarela', '#c9b8f0', 'planeo', 'chaparron', 'nube', 'gota', 'arcoiris'), // planea y chispea
    hada: c('hada', '#4fc98a', 'orbita', 'fuegos', 'polvo-hada', 'estrellita', 'flor'),   // da vueltas al tablero soltando polvo de hada
    sirena: c('hada', '#3ab0c8', 'ventisca', 'ola', 'burbuja', 'perla'),  // ventisca de agua
    maneki: c('hada', '#e0c8b0', 'columna', 'fuegos', 'moneda', 'cascabel'),  // columna: cae una lluvia de moneditas doradas
    astro: c('acuarela', '#9a80d8', 'cometa', 'chispa', 'estrella', 'planeta'),             // estrellas fugaces
    // los 20 Animales (PP_COMP.NUEVOS)
    ardilla: c('acuarela', '#b8662c', 'rebote', 'carrusel', 'bellota', 'hoja-otono'),
    castor: c('acuarela', '#8a5a30', 'salto', 'ola', 'astilla', 'gota'),
    capibara: c('acuarela', '#a87848', 'planeo', 'pompas', 'mandarina', 'gota'),
    pinguino: c('acuarela', '#2f5a8a', 'ventisca', 'estallido', 'copo', 'pez'),
    pato: c('acuarela', '#e0b020', 'rebote', 'pompas', 'pluma', 'gota'),
    cangrejo: c('acuarela', '#d8583c', 'zigzag', 'pompas', 'concha', 'burbuja'),
    osito: c('acuarela', '#a87a58', 'salto', 'tinta', 'miel', 'huella'),
    mariquita: c('acuarela', '#d83a3a', 'orbita', 'pompas', 'hoja', 'ticket'),
    zorro: c('acuarela', '#e06a20', 'cometa', 'fuegos', 'hoja-otono', 'huella'),
    suricata: c('acuarela', '#c0a070', 'cometa', 'zarpazo', 'luz', 'huella'),
    mapache: c('hada', '#5a6070', 'espiral', 'carrusel', 'manzana', 'huella'),
    pulpito: c('acuarela', '#d85aa0', 'centro', 'tinta', 'burbuja-rosa', 'tinta'),  // se planta en el centro y dispara tinta pastel
    mariposa: c('hada', '#ff7ab8', 'orbita', 'estallido', 'flor', 'polvo-hada'),
    luciernaga: c('acuarela', '#a8c830', 'orbita', 'chispa', 'luz', 'hoja'),
    erizo: c('hada', '#7a5038', 'centro', 'fuegos', 'pua', 'manzana'),
    huron: c('hada', '#3a2a20', 'cometa', 'tinta', 'shuriken', 'humo'),
    pezglobo: c('hada', '#e0a040', 'centro', 'pompas', 'burbuja', 'pua'),
    caballito: c('hada', '#40b8a0', 'ventisca', 'carrusel', 'burbuja', 'alga', 'perla'),
    panda: c('hada', '#3a3a3a', 'subida', 'estallido', 'bambu', 'hoja'),
    mechavaca: c('acuarela', '#b84f86', 'cohete', 'fuegos', 'tuerca', 'chispa-electrica', 'flor'),
  });
  // qué pedirle a Yoshi de cada pieza (en inglés, como sus recetas); se reutilizan entre compañeros
  const piezas = f({
    'lupa': 'tiny magnifying glass with a shiny lens',
    'estrellita': 'tiny five-point yellow star sparkle',
    'clip': 'small bent paper clip, light blue metal',
    'cafe': 'tiny steaming coffee cup',
    'zanahoria': 'small orange carrot with green leafy top',
    'huella': 'small round animal paw print',
    'moneda': 'small shiny gold coin',
    'llave': 'tiny old golden key',
    'billete': 'small folded green banknote',
    'corbata': 'tiny dark blue necktie',
    'copo': 'small white-blue snowflake',
    'cristal-hielo': 'small pale blue ice crystal shard',
    'burbuja-rosa': 'small glossy pink bubble',
    'concha': 'tiny pink scallop seashell',
    'perla': 'small round white pearl with soft shine',
    'azucar': 'tiny sparkling sugar crystal cube',
    'nube': 'small fluffy white cloud puff',
    'gota': 'small clear blue water drop',
    'arcoiris': 'tiny short rainbow arc',
    'polvo-hada': 'cluster of tiny green-gold fairy dust sparkles',
    'flor': 'small white daisy flower',
    'burbuja': 'small glossy clear blue bubble',
    'cascabel': 'tiny golden jingle bell with red ribbon',
    'estrella': 'small chubby yellow star with a soft glow',
    'planeta': 'tiny ringed purple planet',
    'bellota': 'small brown acorn with cap',
    'hoja-otono': 'small orange autumn leaf',
    'astilla': 'small wood chip splinter',
    'mandarina': 'tiny round mandarin orange with leaf',
    'pez': 'tiny blue fish',
    'pluma': 'small soft yellow feather',
    'miel': 'small golden honey drop',
    'hoja': 'small bright green leaf',
    'ticket': 'tiny red-and-white fair ticket stub',
    'luz': 'small glowing yellow-green firefly light orb',
    'manzana': 'tiny shiny red apple',
    'tinta': 'small dark purple ink blot splash',
    'pua': 'small brown hedgehog spine quill',
    'shuriken': 'tiny dark grey ninja throwing star',
    'humo': 'small grey smoke puff',
    'alga': 'small wavy green seaweed strand',
    'bambu': 'short green bamboo segment with a leaf',
    'tuerca': 'small silver hex nut',
    'chispa-electrica': 'small yellow electric zigzag spark',
  });
  // los místicos y el mítico (solo en pruebas; js/comun/misticos/companeros-misticos.js, tarea 839) suman su ataque: fuera de ellas PP_COMP_MIS es null y no cambia nada
  const M = typeof PP_COMP_MIS !== 'undefined' && PP_COMP_MIS ? PP_COMP_MIS.ATAQUES : null;
  return f({ formas, porHabilidad: M ? f({ ...porHabilidad, ...M.porHabilidad }) : porHabilidad, estilos, cositas: M ? f({ ...cositas, ...M.cositas }) : cositas, piezas });
})();

;
// Fans of Pop · TIPOS de ataque de los compañeros (tarea #160, nodo n1). Dominio puro: sin reloj, azar, DOM ni SAVE.
// Cinco rutas de vuelo que miran el tablero (centro, ventisca, orbita, columna, cometa): como las de PP_ATAQUE.RUTAS van de
// a (hueco del equipo) a b (burbuja) con u de 0 a 1, pero reciben además ctx = {cx, cy, lado} (centro y lado del tablero).
// También dice qué momentos únicos (corona, cascada) disparan durante el vuelo y cuánto más densa es su estela.
// Los ejecuta js/comun/ataques/ataques-fx.js; PP_ATAQUE.ruta() las consulta en el momento de la llamada.
// Nota de continuidad: la fase de salida (a hasta el punto de paso) puede pasar de 30 px por paso de u = 0.01 si a está muy
// lejos; los tests aceptan hasta 60 px porque esa fase frena al llegar y arranca a doble de la velocidad media.
'use strict';
const PP_ATAQUE_MODOS = (() => {
  const f = o => Object.freeze(o);
  const lerp = (a, b, k) => a + (b - a) * k;
  const frena = k => 1 - (1 - k) * (1 - k);        // sale rápido y frena
  const acelera = k => k * k;                       // sale despacio y llega rápido
  const recta = (a, b, e) => ({ x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) });
  const rotDe = u => 0.12 * Math.sin(u * Math.PI * 2);   // inclinación pequeña y suave, 0 en los extremos
  // cierra la ruta: en los extremos devuelve a y b exactos (sin error de redondeo) y en medio el punto con su inclinación
  const cierra = (a, b, u, p) => {
    if (u <= 0) return { x: a.x, y: a.y, rot: 0 };
    if (u >= 1) return { x: b.x, y: b.y, rot: 0 };
    return { x: p.x, y: p.y, rot: rotDe(u) };
  };
  const tramo = (u, d, h) => (u - d) / (h - d);     // u dentro del tramo [d, h] como 0..1

  const RUTAS = f({
    // sube al centro del tablero, flota con un vaivén y de ahí va a la burbuja
    centro: (a, b, u, ctx) => {
      const c = { x: ctx.cx, y: ctx.cy };
      let p;
      if (u < 0.35) p = recta(a, c, frena(tramo(u, 0, 0.35)));
      else if (u < 0.65) p = { x: c.x, y: c.y + 10 * Math.sin(tramo(u, 0.35, 0.65) * Math.PI * 2) };
      else p = recta(c, b, acelera(tramo(u, 0.65, 1)));
      return cierra(a, b, u, p);
    },
    // al borde del lado contrario y barre en horizontal hasta b ondulando (la onda muere al llegar)
    ventisca: (a, b, u, ctx) => {
      const borde = { x: b.x >= ctx.cx ? ctx.cx - ctx.lado * 0.62 : ctx.cx + ctx.lado * 0.62, y: b.y };
      let p;
      if (u < 0.2) p = recta(a, borde, tramo(u, 0, 0.2));   // lineal: el tramo es corto y a puede estar lejos
      else {
        const k = tramo(u, 0.2, 1);
        p = { x: lerp(borde.x, b.x, acelera(k)), y: b.y + 18 * Math.sin(k * Math.PI * 4) * (1 - k) };
      }
      return cierra(a, b, u, p);
    },
    // entra en la circunferencia de radio lado*0.6, le da una vuelta entera hasta el ángulo de b y baja radialmente
    orbita: (a, b, u, ctx) => {
      const R = ctx.lado * 0.6, c = { x: ctx.cx, y: ctx.cy };
      const t0 = Math.atan2(a.y - c.y, a.x - c.x), tb = Math.atan2(b.y - c.y, b.x - c.x);
      const vuelta = 2 * Math.PI + ((((tb - t0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
      const en = ang => ({ x: c.x + R * Math.cos(ang), y: c.y + R * Math.sin(ang) });
      let p;
      if (u < 0.15) p = recta(a, en(t0), tramo(u, 0, 0.15));
      else if (u < 0.85) p = en(t0 + vuelta * tramo(u, 0.15, 0.85));
      else {
        const rb = Math.hypot(b.x - c.x, b.y - c.y), r = lerp(R, rb, tramo(u, 0.85, 1));
        p = { x: c.x + r * Math.cos(tb), y: c.y + r * Math.sin(tb) };
      }
      return cierra(a, b, u, p);
    },
    // sube encima del tablero a la altura de b, espera y cae recto acelerando
    columna: (a, b, u, ctx) => {
      const arriba = { x: b.x, y: ctx.cy - ctx.lado * 0.62 };
      let p;
      if (u < 0.4) p = recta(a, arriba, frena(tramo(u, 0, 0.4)));
      else if (u < 0.6) p = arriba;
      else p = recta(arriba, b, acelera(tramo(u, 0.6, 1)));
      return cierra(a, b, u, p);
    },
    // al punto de salida (diagonal hacia b desde el rincón más lejano) y de ahí recta a b acelerando
    cometa: (a, b, u, ctx) => {
      const sx = b.x >= ctx.cx ? -1 : 1, sy = b.y >= ctx.cy ? -1 : 1;    // rincón más lejano
      const d = ctx.lado * 1.1 / Math.SQRT2;
      const salida = { x: b.x + sx * d, y: b.y + sy * d };                // b - dir*lado*1.1, con dir = (-sx, -sy)/√2
      const p = u < 0.3 ? recta(a, salida, tramo(u, 0, 0.3)) : recta(salida, b, acelera(tramo(u, 0.3, 1)));
      return cierra(a, b, u, p);
    },
  });

  const MOMENTOS = f({
    centro: f([f({ u: 0.5, tipo: 'corona', escala: 1.4 })]),
    columna: f([f({ u: 0.5, tipo: 'cascada', escala: 1 })]),
    orbita: f([f({ u: 0.45, tipo: 'corona', escala: 0.8 })]),
    ventisca: f([]),
    cometa: f([]),
  });
  const DENSIDAD = f({ ventisca: 2.2, cometa: 1.8, orbita: 1.5, columna: 1.2, centro: 1 });

  const esModo = nombre => typeof nombre === 'string' && Object.prototype.hasOwnProperty.call(RUTAS, nombre);
  const momentos = vuelo => (esModo(vuelo) ? MOMENTOS[vuelo] : []);
  const densidad = vuelo => (esModo(vuelo) ? DENSIDAD[vuelo] : 1);

  // la cascada de la columna: n cositas del ataque que caen rectas desde (x, y) como una cortina (el azar `rnd` entra de fuera)
  function cascada(x, y, ataque, rnd, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const c = PP_ATAQUE.cosita(x + (rnd() - 0.5) * 40, y - rnd() * 40, ataque, rnd);
      c.vx = 0; c.vy = 220 + rnd() * 160; c.g = 260;
      out.push(c);
    }
    return out;
  }

  return f({ RUTAS, MOMENTOS, DENSIDAD, esModo, momentos, densidad, cascada });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, las cuentas (tarea #160, ADR 197). Dominio puro: sin reloj, azar, SAVE ni dibujo
// (el tiempo `u` y el azar `rnd` entran como parámetros). Dice por dónde vuela un compañero de su hueco a la burbuja según la
// vuelo propio del compañero (o la forma de su habilidad, de respaldo), cuánto se estira al despegar, cuántas cositas suelta la estela por segundo y en la
// ráfaga del golpe (intensidad FIESTA, la que eligió Pepins en el boceto) y qué forma, cositas y estilo ('hada' o 'acuarela',
// revisión cozy del 21-11-2026) tiene cada compañero. Un compañero sin fila en PP_ATAQUES.cositas usa la forma de su
// habilidad, una gotita de su color y el estilo que le toca por su id. Lo pinta js/comun/ataques/ataques-fx.js con js/comun/ataques/ataques-estilos.js.
'use strict';
const PP_ATAQUE = (() => {
  const f = o => Object.freeze(o);
  const lerp = (a, b, k) => a + (b - a) * k;
  const sube = k => 1 - Math.pow(1 - k, 3);        // sale rápido y frena
  const acelera = k => k * k;                       // sale despacio y llega rápido
  const acota = u => Math.max(0, Math.min(1, u));
  const recta = (a, b, e) => ({ x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) });
  // bezier cuadrática de a a b con el punto de control q
  const curva = (a, q, b, e) => { const m = 1 - e; return { x: m * m * a.x + 2 * m * e * q.x + e * e * b.x, y: m * m * a.y + 2 * m * e * q.y + e * e * b.y }; };
  const con = (p, rot) => ({ x: p.x, y: p.y, rot });
  // cada ruta va de a (el hueco del equipo) a b (la burbuja) con u de 0 a 1: en u = 0 está en a y en u = 1 en b
  const RUTAS = f({
    // un brinco alto en parábola (el de siempre)
    salto: (a, b, u) => { const p = recta(a, b, u); return con({ x: p.x, y: p.y - 220 * 4 * u * (1 - u) }, Math.sin(u * Math.PI) * 0.5); },
    // derecho a la burbuja, acelerando
    recto: (a, b, u) => con(recta(a, b, acelera(u)), (Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2) * 0.35),
    // un arco ancho por un lado del tablero
    arco: (a, b, u) => con(curva(a, { x: Math.min(a.x, b.x) - 200, y: Math.min(a.y, b.y) - 160 }, b, sube(u)), Math.sin(u * Math.PI * 2) * 0.25),
    // sube por encima de la burbuja y cae a plomo sobre ella
    lluvia: (a, b, u) => {
      const alto = { x: b.x, y: b.y - 300 };
      if (u < 0.6) return con(curva(a, { x: lerp(a.x, b.x, 0.3), y: alto.y }, alto, sube(u / 0.6)), Math.sin(u / 0.6 * Math.PI) * 0.3);
      return con(recta(alto, b, acelera((u - 0.6) / 0.4)), 0);
    },
    // sube derecho hacia arriba (al contador) y baja sobre la burbuja
    subida: (a, b, u) => { const e = sube(u), m = 1 - e, q1 = { x: a.x, y: a.y - 420 }, q2 = { x: b.x, y: b.y - 320 };
      return con({ x: m * m * m * a.x + 3 * m * m * e * q1.x + 3 * m * e * e * q2.x + e * e * e * b.x, y: m * m * m * a.y + 3 * m * m * e * q1.y + 3 * m * e * e * q2.y + e * e * e * b.y }, 0); },
    // un chorro muy alto que se mece, como una fuente de monedas
    fuente: (a, b, u) => { const p = recta(a, b, u); return con({ x: p.x + Math.sin(u * Math.PI * 4) * 30 * Math.sin(u * Math.PI), y: p.y - 340 * 4 * u * (1 - u) }, Math.sin(u * Math.PI * 4) * 0.3); },
    // da vueltas alrededor de la recta (el tiempo que se rebobina)
    espiral: (a, b, u) => { const p = recta(a, b, u), r = 90 * Math.sin(u * Math.PI), g = u * Math.PI * 4;
      return con({ x: p.x + Math.cos(g) * r - r, y: p.y + Math.sin(g) * r }, u * Math.PI * 4); },
    // en zigzag, como un rayo
    zigzag: (a, b, u) => { const p = recta(a, b, u), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, n = { x: -(b.y - a.y) / d, y: (b.x - a.x) / d };
      const tri = 2 * Math.abs(2 * ((u * 3) % 1) - 1) - 1, o = 70 * tri * Math.sin(u * Math.PI);
      return con({ x: p.x + n.x * o, y: p.y + n.y * o }, tri * 0.3); },
    // tres botes que van menguando (revisión del 21-11-2026: un ataque propio por compañero)
    rebote: (a, b, u) => { const k = u * 3, i = Math.min(2, Math.floor(k)), e = k - i, p = recta(a, b, u);
      return con({ x: p.x, y: p.y - [150, 105, 70][i] * 4 * e * (1 - e) }, (e - 0.5) * 0.3); },
    // ondulando como una ola a lo largo de la recta
    ola: (a, b, u) => { const p = recta(a, b, u), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, o = 60 * Math.sin(u * Math.PI * 3) * Math.sin(u * Math.PI);
      return con({ x: p.x - (b.y - a.y) / d * o, y: p.y + (b.x - a.x) / d * o }, Math.cos(u * Math.PI * 3) * 0.35); },
    // estrella fugaz: sube a un lado de la burbuja y baja en diagonal, deprisa
    fugaz: (a, b, u) => {
      const lado = b.x >= a.x ? 1 : -1, alto = { x: b.x + 220 * lado, y: Math.min(a.y, b.y) - 340 };
      if (u < 0.4) return con(curva(a, { x: a.x, y: alto.y }, alto, sube(u / 0.4)), 0);
      return con(recta(alto, b, acelera((u - 0.4) / 0.6)), -lado * 0.6);
    },
    // como una hoja: sube y baja meciéndose de lado a lado
    planeo: (a, b, u) => {
      const alto = { x: lerp(a.x, b.x, 0.5), y: Math.min(a.y, b.y) - 260 };
      if (u < 0.35) return con(curva(a, { x: a.x, y: alto.y }, alto, sube(u / 0.35)), 0);
      const e = (u - 0.35) / 0.65, vaiven = Math.sin(e * Math.PI * 3);
      return con({ x: lerp(alto.x, b.x, e) + vaiven * 70 * (1 - e), y: lerp(alto.y, b.y, e) }, vaiven * 0.5);
    },
    // cohete: sube rápido en zigzag por encima del tablero y cae en picado
    cohete: (a, b, u) => {
      const alto = { x: lerp(a.x, b.x, 0.5), y: Math.min(a.y, b.y) - 320 };
      if (u >= 0.7) return con(recta(alto, b, acelera((u - 0.7) / 0.3)), Math.atan2(b.y - alto.y, b.x - alto.x) - Math.PI / 2);
      const k = u / 0.7, p = recta(a, alto, sube(k)), tri = 2 * Math.abs(2 * ((k * 4) % 1) - 1) - 1;
      return con({ x: p.x + 45 * tri * Math.sin(k * Math.PI), y: p.y }, tri * 0.4);
    },
  });
  // dónde está el compañero en el vuelo `vuelo` (una de RUTAS; si no existe, el salto) en u ∈ [0, 1]
  // los tipos nuevos (js/comun/ataques/ataques-modos.js) miran el tablero: reciben ctx = {cx, cy, lado}, por defecto el de 540 de ancho
  const CTX = f({ cx: 270, cy: 300, lado: 440 });
  const modos = () => (typeof PP_ATAQUE_MODOS === 'undefined' ? null : PP_ATAQUE_MODOS);
  const ruta = (vuelo, a, b, u, ctx) => {
    const m = modos();
    if (m && m.esModo(vuelo)) return m.RUTAS[vuelo](a, b, acota(u), ctx || CTX);
    return (RUTAS[vuelo] || RUTAS.salto)(a, b, acota(u));
  };
  // todos los nombres de vuelo conocidos (los de RUTAS y los tipos nuevos, si están cargados)
  const vuelos = () => Object.keys(RUTAS).concat(modos() ? Object.keys(modos().RUTAS) : []);
  // aplastar y estirar al despegar: se achata, sale estirado hacia arriba y vuela así; devuelve [sx, sy]
  function estira(u) {
    const k = acota(u);
    if (k < 0.15) { const e = k / 0.15; return [1.2 - 0.32 * e, 0.8 + 0.36 * e]; }
    return [0.88, 1.16];
  }
  // las intensidades del boceto (en píxeles del juego, 540 de ancho); Pop usa FIESTA: el doble de cositas que NORMAL,
  // golpe grande con doble onda y el tablero tiembla
  const INTENSIDAD = f({
    normal: f({ porSegundo: 21, rafaga: 10, gotitas: 5, ondas: f([f({ retraso: 0, k: 1 })]), golpe: 1, temblor: 0, tam: 13, estela: 1 }),
    // temblor 0.3: el tablero se mece unos 2 px (pintar.js lo multiplica por 7), un vaivén suave y no un golpe (Pepins, 21-11-2026)
    fiesta: f({ porSegundo: 45, rafaga: 20, gotitas: 10, ondas: f([f({ retraso: 0, k: 1 }), f({ retraso: 0.12, k: 1.3 })]), golpe: 1.45, temblor: 0.3, tam: 15, estela: 1.35 }),
  });
  const E = 1.7;   // píxeles del juego (540 de ancho) por píxel del boceto cozy (320): las velocidades del boceto, a escala
  // el confeti pastel de la ráfaga y de las manchas del golpe en acuarela
  const CONFETI = f(['#ffb8d9', '#ffe08a', '#b8ecc0', '#bcdcff', '#e0c8ff', '#ffd0b0']);
  const FIESTA = INTENSIDAD.fiesta;
  // cuántas cositas suelta la estela en un paso de dt segundos: `acc` es lo que sobró del paso anterior (fracción)
  function emite(acc, dt, porSegundo = FIESTA.porSegundo) { const total = acc + porSegundo * dt, n = Math.floor(total); return f({ n, acc: total - n }); }
  // lo que añade cada golpe a sus ondas (los cozy de Pepins), siempre con las cositas del compañero: una flor de burbujitas,
  // un destello de escarcha, un brillo, una onda más y, desde la revisión del 21-11-2026, una ola de agua con perlita, fuegos
  // artificiales pastel, pompas de jabón, una mancha de tinta pastel, un chaparrón de cositas y un corro de cositas que gira
  const EXTRA = f({ estallido: 'flor', zarpazo: 'escarcha', pellizco: 'escarcha', rayo: 'escarcha', chispa: 'chispa', destello: 'chispa', tintineo: 'chispa', onda: 'anillo', remolino: 'anillo',
    ola: 'ola', fuegos: 'fuegos', pompas: 'pompas', tinta: 'tinta', chaparron: 'chaparron', carrusel: 'carrusel' });
  // el golpe al llegar: sus ondas, su dibujo extra, cuántas cositas y gotitas salen y cuánto tiembla (`grande`: el del CEO)
  function golpe(golpeId, grande = false, I = FIESTA) {
    const m = grande ? 1.4 : 1, k = I.golpe * m;
    const ondas = I.ondas.map(o => f({ retraso: o.retraso, k: o.k * k }));
    const extra = EXTRA[golpeId] || null;
    if (extra === 'anillo') ondas.push(f({ retraso: 0.24, k: 1.6 * k }));
    return f({ ondas: f(ondas), extra, k, rafaga: Math.round(I.rafaga * m), gotitas: Math.round(I.gotitas * m), vel: 130 * E * k, temblor: I.temblor * (grande ? 1.3 : 1) });
  }
  // el estilo de un compañero sin fila (uno nuevo): siempre el mismo para el mismo id, por la suma de sus letras
  function estiloPorId(id, estilos = PP_ATAQUES.estilos) {
    let suma = 0;
    for (const letra of String(id)) suma += letra.codePointAt(0);
    return estilos[suma % estilos.length];
  }
  // qué ataque tiene un compañero: el suyo propio (su fila de PP_ATAQUES.cositas: vuelo, golpe, cositas, color y estilo); la
  // habilidad `hab` (PP_COMP.INFO[id].hab) pone el sonido y, a quien no tenga fila, la forma de respaldo con una gotita de `color`
  function de(id, hab, color, datos = PP_ATAQUES) {
    const formaId = datos.porHabilidad[hab] || 'salto', forma = datos.formas[formaId], co = datos.cositas[id];
    if (!co) return f({ id, formaId, vuelo: forma.vuelo, golpe: forma.golpe, sonido: forma.sonido, color, piezas: f(['gotita']), estilo: estiloPorId(id, datos.estilos) });
    return f({ id, formaId, vuelo: co.vuelo, golpe: co.golpe, sonido: forma.sonido, color: co.color, piezas: co.piezas, estilo: co.estilo });
  }
  const elige = (lista, rnd) => lista[Math.min(lista.length - 1, Math.floor(rnd() * lista.length))];
  const entre = (a, b, rnd) => a + rnd() * (b - a);
  // una cosita de la estela en (x, y): una de las piezas del `ataque` (de su color, para el repuesto) o, a veces, un
  // corazoncito; flota un poco y se apaga despacio (los tiempos del boceto cozy)
  function cosita(x, y, ataque, rnd, tam = FIESTA.tam) {
    const vida = entre(0.8, 1.3, rnd), pieza = rnd() < 0.18 ? 'corazon' : elige(ataque.piezas, rnd);
    return { x: x + entre(-10, 10, rnd) * E, y: y + entre(-10, 10, rnd) * E, vx: entre(-22, 22, rnd) * E, vy: entre(0, 20, rnd) * E, g: 40 * E, vida, max: vida,
      s: tam * entre(0.85, 1.2, rnd), rot: entre(-0.4, 0.4, rnd), vr: entre(-1.5, 1.5, rnd), fase: entre(0, Math.PI * 2, rnd), pieza, color: ataque.color, estilo: ataque.estilo };
  }
  // el polvo de hada (en acuarela, gotitas y algún brillito): motas pequeñas que suben despacio y titilan
  function polvo(x, y, ataque, rnd, tam = FIESTA.tam) {
    const vida = entre(0.9, 1.7, rnd);
    return { x: x + entre(-12, 12, rnd) * E, y: y + entre(-12, 12, rnd) * E, vx: entre(-14, 14, rnd) * E, vy: entre(-28, -6, rnd) * E, g: -4 * E, vida, max: vida,
      s: tam * entre(0.3, 0.52, rnd), rot: 0, vr: 0, fase: entre(0, Math.PI * 2, rnd), pieza: 'polvo', color: ataque.color, estilo: ataque.estilo };
  }
  // la ráfaga del golpe: g.rafaga cositas en corona (una de cada cinco, un corazoncito) y, por cada gotita de la intensidad,
  // un confeti pastel y una mota de polvo, todo hacia fuera y cayendo despacio
  function rafaga(x, y, g, ataque, rnd, tam = FIESTA.tam) {
    const { piezas, color, estilo } = ataque, out = [];
    for (let i = 0; i < g.rafaga; i++) {
      const a = Math.PI * 2 * i / g.rafaga + entre(-0.3, 0.3, rnd), v = g.vel * entre(0.55, 1.1, rnd), vida = entre(0.9, 1.4, rnd);
      out.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40 * E, g: 130 * E, vida, max: vida, s: tam * 1.1 * entre(0.85, 1.15, rnd), rot: entre(-0.4, 0.4, rnd),
        vr: entre(-1.5, 1.5, rnd), fase: entre(0, Math.PI * 2, rnd), pieza: i % 5 === 0 ? 'corazon' : elige(piezas, rnd), color, estilo });
    }
    for (let i = 0; i < g.gotitas; i++) out.push(confeti(x, y, g, ataque, rnd, tam, CONFETI[i % CONFETI.length]));
    for (let i = 0; i < g.gotitas; i++) out.push(polvo(x, y, ataque, rnd, tam));
    return out;
  }
  function confeti(x, y, g, ataque, rnd, tam, color) {
    const a = entre(0, Math.PI * 2, rnd), v = g.vel * entre(0.35, 0.9, rnd), vida = entre(1, 1.6, rnd);
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50 * E, g: 70 * E, vida, max: vida, s: tam * 0.65, rot: entre(-0.4, 0.4, rnd), vr: entre(-3, 3, rnd),
      fase: entre(0, Math.PI * 2, rnd), pieza: 'confeti', color, estilo: ataque.estilo };
  }
  // un paso de las cositas: se mueven, caen (o suben, el polvo), frenan de lado, giran y se gastan; devuelve las vivas
  function avanzaCositas(parts, dt) {
    const roce = Math.exp(-dt * 1.2);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= roce; p.rot += p.vr * dt; p.vida -= dt; }
    return parts.filter(p => p.vida > 0);
  }
  return f({ RUTAS, ruta, vuelos, estira, INTENSIDAD, FIESTA, CONFETI, emite, EXTRA, golpe, estiloPorId, de, cosita, polvo, rafaga, avanzaCositas });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS QUE NO SALTAN, las cuentas (tarea #160, ADR 197, revisión del 25-11-2026 de Pepins:
// «los que no saltan lucen su ataque hacia lo que tocan»). Dominio puro: sin reloj, azar, SAVE ni dibujo. Dice a qué va cada
// habilidad que no salta ('pista': la burbuja que marca; 'toques', 'monedas' o 'corazones': ese contador de la cabecera;
// 'tablero': el centro del tablero o la burbuja que toca), dónde está cada contador de la cabecera y por dónde vuela el
// compañero de ida (de su hueco al destino, por su ruta propia de PP_ATAQUE.RUTAS) y de vuelta, sin salirse de la pantalla.
// Lo usa js/comun/ataques/ataques-fx.js (PP_ATAQUE_FX.luce), solo con el flag 'ataques-companeros' abierto. Las reglas no cambian: esto solo se ve.
'use strict';
const PP_ATAQUE_DESTINO = (() => {
  const f = o => Object.freeze(o);
  const TIPOS = f(['pista', 'toques', 'monedas', 'corazones', 'tablero']);
  // las habilidades que no saltan (PP_COMP.HAB) y a qué van; las que saltan (saltito, lluvia, hielo, concha, cohete, burbuja y
  // primero) vuelan a sus burbujas con ppSaltaSlime y no están aquí
  const POR_HABILIDAD = f({
    chivato: 'pista', linterna: 'pista', lupa: 'pista',
    horas: 'toques', gordo: 'toques', cielo: 'toques', rescate: 'toques', calma: 'toques', fantasma: 'toques', estrella: 'toques',
    fortuna: 'monedas', limpia: 'monedas', bolsa: 'monedas',
    racha: 'tablero', ticket: 'tablero', rebobina: 'tablero', volteo: 'tablero', deshaz: 'tablero', despiste: 'tablero', salida: 'tablero', quita: 'tablero',
  });
  // a qué va la habilidad `hab` (las que no tienen fila, al tablero)
  const tipo = hab => POR_HABILIDAD[hab] || 'tablero';
  // dónde está cada contador de la cabecera (píxeles del juego, 540 de ancho): los de ppPintaMarcador (js/comun/partida/marcador.js) en la
  // sala y el monedero de ppPintaDuelo (js/modos/duelo/duelo.js) en el duelo contra el CEO, que no tiene corazones ni toques
  const CABECERA = f({
    sala: f({ corazones: f({ x: 124, y: 52 }), monedas: f({ x: 40, y: 88 }), toques: f({ x: 396, y: 56 }) }),
    nim: f({ corazones: f({ x: 124, y: 52 }), monedas: f({ x: 40, y: 88 }) }),   // un nivel con duelo: sin toques (ppMarcadorNim)
    duelo: f({ monedas: f({ x: 40, y: 32 }) }),
  });
  // el punto del contador `t` en la pantalla `pantalla` ('sala', 'nim' o 'duelo'), o null si allí no está
  const cabecera = (t, pantalla) => (CABECERA[pantalla] && CABECERA[pantalla][t]) || null;
  // un valor que se acerca a un borde frena suave (tanh) en vez de salirse: dentro de [lo + borde, hi - borde] no cambia
  function suave(v, lo, hi, borde) {
    if (v < lo + borde) return lo + borde - borde * Math.tanh((lo + borde - v) / borde);
    if (v > hi - borde) return hi - borde + borde * Math.tanh((v - hi + borde) / borde);
    return v;
  }
  // el vuelo en u ∈ [0, 1]: de ida hasta IDA (llega al destino), se queda allí un momento hasta VUELTA (que se vea en el
  // contador o en la burbuja) y vuelve a su hueco
  const IDA = 0.45, VUELTA = 0.6;
  // el tramo del vuelo en u: de ida (k de 0 a 1 hacia el destino; 1 mientras se queda) o de vuelta (k de 0 a 1 hacia el hueco)
  function tramo(u) {
    if (u < IDA) return f({ ida: true, k: u / IDA });
    if (u < VUELTA) return f({ ida: true, k: 1 });
    return f({ ida: false, k: Math.min(1, (u - VUELTA) / (1 - VUELTA)) });
  }
  // dónde está en u el compañero que va de a (su hueco) a b (el destino) por su `vuelo` y vuelve por el mismo camino, dentro
  // de la caja { ancho, alto } con un margen que frena suave
  function ruta(vuelo, a, b, u, caja, margen = 24, ctx) {
    const t = tramo(Math.max(0, Math.min(1, u))), p = PP_ATAQUE.ruta(vuelo, a, b, t.ida ? t.k : 1 - t.k, ctx);
    return f({ x: suave(p.x, 0, caja.ancho, margen), y: suave(p.y, 0, caja.alto, margen), rot: p.rot });
  }
  return f({ TIPOS, POR_HABILIDAD, tipo, CABECERA, cabecera, suave, IDA, VUELTA, tramo, ruta });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, el presupuesto de efectos (tarea 454 del tablero; propuesta B de
// docs/pop/RENDIMIENTO-MOVIL.md). Dominio puro: sin reloj, azar, SAVE ni dibujo. Con muchos compañeros atacando a la vez (el
// equipo explosivo), las cositas, los puntos de la estela y los golpes vivos se amontonan y el móvil da tirones. Aquí está el tope
// de cada cosa: hasta `blando` todo sale entero; pasado, cada ataque nuevo pinta menos (como poco la parte `suelo` de lo que
// pedía, redondeada hacia arriba: una estela nunca se corta del todo antes del duro), y `duro` no se pasa nunca. Lo usa
// js/comun/ataques/ataques-fx.js; `k` encoge los topes (el ahorro de batería los parte por la mitad).
'use strict';
const PP_ATAQUE_PRESUPUESTO = (() => {
  const f = Object.freeze;
  // los topes, en piezas vivas a la vez: las cositas (estela, polvo y ráfagas), los puntos de luz de la estela y los golpes (aros,
  // fondos y dibujos propios). Con todo entero, un ataque suelto se queda muy por debajo: solo se nota con varios a la vez
  const TOPE = f({
    cositas: f({ blando: 200, duro: 280, suelo: 0.3 }),
    puntos: f({ blando: 110, duro: 150, suelo: 0.5 }),
    golpes: f({ blando: 14, duro: 20, suelo: 0.5 }),
  });
  // cuántas de las `pedidas` caben con `vivas` ya en pantalla
  function cuantas(pedidas, vivas, tope, k = 1) {
    const blando = Math.round(tope.blando * k), duro = Math.round(tope.duro * k);
    if (vivas + pedidas <= blando) return pedidas;
    const minimo = Math.max(blando - vivas, Math.ceil(pedidas * tope.suelo));
    return Math.max(0, Math.min(duro - vivas, minimo));
  }
  // `n` de la lista repartidas a lo largo de ella, en su orden (la corona de la ráfaga sigue redonda)
  function reparte(lista, n) {
    if (n >= lista.length) return lista;
    const out = [];
    for (let i = 0; i < n; i++) out.push(lista[Math.floor(i * lista.length / n)]);
    return out;
  }
  const recorta = (lista, vivas, tope, k = 1) => reparte(lista, cuantas(lista.length, vivas, tope, k));
  // lo que más dice de cada golpe va primero: su dibujo propio, luego el fondo de su estilo (resplandor o manchón de aguada), luego
  // la primera onda y luego las demás
  const esFondo = g => g.fondo || g.tipo === 'resplandor';
  const rango = (g, i, primeraOnda) => (esFondo(g) ? 1 : g.tipo !== 'aro' ? 0 : i === primeraOnda ? 2 : 3);
  // los golpes de un ataque que caben con `vivos` golpes en pantalla, los más suyos primero y en el orden en que venían
  function golpes(lista, vivos, tope = TOPE.golpes, k = 1) {
    const n = cuantas(lista.length, vivos, tope, k);
    if (n >= lista.length) return lista;
    const primeraOnda = lista.findIndex(g => g.tipo === 'aro');
    const orden = lista.map((g, i) => ({ i, r: rango(g, i, primeraOnda) })).sort((a, b) => a.r - b.r || a.i - b.i);
    const quedan = new Set(orden.slice(0, n).map(o => o.i));
    return lista.filter((_, i) => quedan.has(i));
  }
  return f({ TOPE, cuantas, reparte, recorta, golpes });
})();

;
// Fans of Pop · COLECCIÓN DE COMPAÑEROS (dominio; tarea #142, ADR 157): qué compañeros tienes, sus estrellas y repetidos, el equipo de
// cada modo (N Niveles, P Pesadilla, D Duelos) con sus casillas, el premio de cada página del álbum, los contadores de las vías por
// logros y lo que hace cada uno según sus estrellas. Funciones puras: sin SAVE, reloj, azar, red ni dibujo; el estado entra y sale
// como objeto nuevo (nunca se cambia el que llega). Los errores son resultados con nombre (ver ERRORES). Datos: js/comun/coleccion/companeros-datos.js.
'use strict';
const PP_COLE = (() => {
  const C = PP_COMP, M = C.MISTICOS, MODOS = Object.freeze(['N', 'P', 'D']), TOPE_EST = 5;
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const ERRORES = Object.freeze(['no_existe', 'no_tiene', 'modo', 'otro_modo', 'ya_esta', 'lleno', 'no_esta', 'tope', 'sin_repetido', 'monedas', 'incompleta', 'ya_cobrada', 'pagina']);
  const existe = id => Object.prototype.hasOwnProperty.call(C.INFO, id);
  const modoDe = id => C.HAB[C.INFO[id].hab].modo;
  // los místicos y el mítico (rareza m y x; js/comun/misticos/companeros-misticos.js) pueden ir en más de un equipo (`modos` de su habilidad) y no suben de estrellas
  const sirveEn = (id, m) => (C.HAB[C.INFO[id].hab].modos || [modoDe(id)]).includes(m);
  const esMistico = id => existe(id) && ['m', 'x'].includes(C.INFO[id].rar);
  const copia = e => ({
    v: 1, tiene: Object.fromEntries(Object.entries(e.tiene).map(([k, x]) => [k, { est: x.est, rep: x.rep }])),
    eq: { N: [...e.eq.N], P: [...e.eq.P], D: [...e.eq.D] }, cas: { ...e.cas }, pags: { ...e.pags }, cont: { ...e.cont }, pagsMejora: { ...e.pagsMejora }, guardados: { ...e.guardados },
  });
  // un estado nuevo: Lola de serie (en el equipo de Niveles) y las casillas de serie de cada modo
  function nuevo() {
    const c = C.PRECIOS.casillas;
    return { v: 1, tiene: { lola: { est: 1, rep: 0 } }, eq: { N: ['lola'], P: [], D: [] }, cas: { N: c.N.serie, P: c.P.serie, D: c.D.serie }, pags: {}, pagsMejora: {}, guardados: {}, cont: { duelos: 0, jefes: 0 } };
  }
  // lo guardado (o nada) → un estado válido: lo que no existe o no cuadra se descarta, nunca se rompe la partida
  function lee(g) {
    if (!g || g.v !== 1 || typeof g.tiene !== 'object') return nuevo();
    const e = nuevo(), c = g.cas || {}, q = g.eq || {};
    leeTiene({ ...(esObjeto(g.guardados) ? g.guardados : {}), ...(g.tiene || {}) }, e);
    for (const m of MODOS) e.cas[m] = entero(c[m], C.PRECIOS.casillas[m].serie, topeDe(m, c[m]));
    for (const m of MODOS) e.eq[m] = [...new Set(q[m] || [])].filter(id => e.tiene[id] && sirveEn(id, m)).slice(0, e.cas[m]);
    leePaginas(g, e);
    e.cont = { duelos: entero(g.cont && g.cont.duelos, 0, 1e6), jefes: entero(g.cont && g.cont.jefes, 0, 1e6) };
    return e;
  }
  const esObjeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // lo que tienes: un místico no tiene estrellas ni repetidos. Lo que esta versión no conoce (los místicos fuera de pruebas, o de una versión nueva) no se pierde:
  // se guarda tal cual en `guardados` y, cuando una versión que sí lo conoce lo lee, vuelve a `tiene`
  function leeTiene(tiene, e) {
    for (const [id, x] of Object.entries(tiene)) {
      if (!existe(id)) { if (esObjeto(x)) e.guardados[id] = x; continue; }
      e.tiene[id] = esMistico(id) ? { est: 1, rep: 0 } : { est: entero(x && x.est, 1, TOPE_EST), rep: entero(x && x.rep, 0, 99) };
    }
  }
  // las páginas cobradas y las que ya tienen la mejora del premio nuevo (una partida de antes no la trae: queda por mejorar)
  function leePaginas(g, e) {
    for (const p of C.PAGINAS) {
      if (!(g.pags && g.pags[p.id])) continue;
      e.pags[p.id] = true;
      if (g.pagsMejora && g.pagsMejora[p.id]) e.pagsMejora[p.id] = true;
    }
  }
  function entero(x, min, max) { const n = Math.floor(Number(x)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; }
  // el tope de casillas de un modo; quien compró el 6.º hueco de antes lo conserva en Niveles
  const topeDe = (m, actual) => Math.max(C.PRECIOS.casillas[m].tope, m === 'N' ? Math.min(6, actual || 0) : 0);
  // lo de antes del álbum: los amigos vistos, el equipo del camino y los huecos comprados (SAVE.huecos)
  function desdeViejo(vistos, equipo, huecos) {
    const e = nuevo();
    for (const id of Object.keys(vistos || {})) if (existe(id) && !e.tiene[id]) e.tiene[id] = { est: 1, rep: 0 };
    e.cas.N = Math.min(6, C.PRECIOS.casillas.N.serie + entero(huecos, 0, 3));
    const eqN = (equipo || []).filter(id => e.tiene[id] && modoDe(id) === 'N');
    e.eq.N = (eqN.length ? [...new Set(eqN)] : e.eq.N).slice(0, e.cas.N);
    return e;
  }
  // los repetidos que piden las estrellas que faltan hasta 5 (con 5 estrellas, ninguno)
  const faltan = est => C.PRECIOS.repetidos.slice(est - 1).reduce((a, n) => a + n, 0);
  // conseguir un compañero: nuevo, o un repetido para subirle estrellas (si los que ya guardas cubren todas las que faltan, `sobra`: monedas)
  function gana(e, id) {
    if (!existe(id)) return error('no_existe');
    const n = copia(e), x = n.tiene[id];
    if (!x) { n.tiene[id] = { est: 1, rep: 0 }; return ok({ estado: n, nuevo: true, sobra: 0 }); }
    if (esMistico(id)) return ok({ estado: n, nuevo: false, sobra: 0 });   // un místico no tiene repetidos ni estrellas
    if (x.rep >= faltan(x.est)) return ok({ estado: n, nuevo: false, sobra: C.PRECIOS.sobra });
    x.rep++;
    return ok({ estado: n, nuevo: false, sobra: 0 });
  }
  // el rescate de un nivel solo da el compañero la primera vez en tu vida (Pepins, 19-11-2026): reiniciar el camino no da repetidos
  function rescata(e, id) {
    if (!existe(id)) return error('no_existe');
    if (e.tiene[id]) return ok({ estado: copia(e), nuevo: false, sobra: 0 });
    return gana(e, id);
  }
  // cuánto cuesta la siguiente estrella
  function costeEstrella(e, id) {
    if (!existe(id)) return error('no_existe');
    const x = e.tiene[id];
    if (!x) return error('no_tiene');
    if (x.est >= TOPE_EST || esMistico(id)) return error('tope');
    const repetidos = C.PRECIOS.repetidos[x.est - 1];
    if (x.rep < repetidos) return error('sin_repetido');
    return ok({ monedas: C.PRECIOS.estrellas[x.est - 1], repetidos });
  }
  function subeEstrella(e, id, monedas) {
    const c = costeEstrella(e, id);
    if (!c.ok) return c;
    if (monedas < c.monedas) return error('monedas');
    const n = copia(e);
    n.tiene[id].est++; n.tiene[id].rep -= c.repetidos;
    return ok({ estado: n, gasta: c.monedas });
  }
  // el equipo de cada modo
  const valeModo = m => MODOS.includes(m);
  function pon(e, m, id) {
    if (!valeModo(m)) return error('modo');
    if (!existe(id)) return error('no_existe');
    if (!e.tiene[id]) return error('no_tiene');
    if (!sirveEn(id, m)) return error('otro_modo');
    if (e.eq[m].includes(id)) return error('ya_esta');
    if (e.eq[m].length >= e.cas[m]) return error('lleno');
    const n = copia(e); n.eq[m].push(id);
    return ok({ estado: n });
  }
  function quita(e, m, id) {
    if (!valeModo(m)) return error('modo');
    if (!e.eq[m].includes(id)) return error('no_esta');
    const n = copia(e); n.eq[m] = n.eq[m].filter(k => k !== id);
    return ok({ estado: n });
  }
  // la siguiente casilla de un modo: { monedas, perlas } (perlas null si no se vende con perlas); error 'tope' si no quedan
  function precioCasilla(e, m) {
    if (!valeModo(m)) return error('modo');
    const p = C.PRECIOS.casillas[m], k = e.cas[m] - p.serie;
    if (e.cas[m] >= p.tope) return error('tope');
    return ok({ monedas: p.monedas[k], perlas: p.perlas ? p.perlas[k] : null });
  }
  function abreCasilla(e, m) {
    const p = precioCasilla(e, m);
    if (!p.ok) return p;
    const n = copia(e); n.cas[m]++;
    return ok({ estado: n, precio: p });
  }
  // las páginas del álbum: cuántos tienes y si ya cobraste su premio
  const pagina = pid => C.PAGINAS.find(p => p.id === pid);
  const idsDe = pid => C.IDS.filter(id => C.INFO[id].pag === pid);
  // los que da el premio de una página (vía 'pagina': el Panda y los místicos) y el que da el álbum entero (vía 'album': el mítico) no cuentan para completarla
  const ganaPagina = pid => idsDe(pid).filter(id => C.INFO[id].via.t === 'pagina');
  const sinContar = id => ['pagina', 'album', 'evento'].includes(C.INFO[id].via.t);
  function progreso(e, pid) {
    if (!pagina(pid)) return error('pagina');
    const ids = idsDe(pid).filter(id => !sinContar(id)), tengo = ids.filter(id => e.tiene[id]).length;
    const falta = ids.length - tengo, cobrada = !!e.pags[pid];
    // `mejora`: cobrada con el premio de antes (300 monedas y 1 perla): con los místicos queda lista otra vez para cobrar la diferencia
    return ok({ tengo, total: ids.length, completa: falta === 0, cobrada, mejora: cobrada && !!M && !e.pagsMejora[pid] });
  }
  // el premio de una página: el de siempre y, con los místicos (M), el nuevo (monedas, perlas, corazones infinitos y ayudas) más sus místicos
  function premioDe(pid) {
    const p = pagina(pid);
    if (!p) return null;
    return M ? Object.freeze({ ...p.premio, ...M.premio, misticos: ganaPagina(pid).filter(esMistico) }) : p.premio;
  }
  const resta = (a, b) => Math.max(0, (a || 0) - (b || 0));
  // lo que falta por dar a quien ya cobró el de antes: la diferencia en monedas y perlas, lo demás entero y sus místicos (el marco y el compañero de antes, no otra vez)
  function premioMejora(pid) {
    const p = pagina(pid);
    if (!p || !M) return null;
    const d = { monedas: resta(M.premio.monedas, p.premio.monedas), perlas: resta(M.premio.perlas, p.premio.perlas) };
    if (M.premio.infinitas) d.infinitas = M.premio.infinitas;
    if (M.premio.ayudas) d.ayudas = { ...M.premio.ayudas };
    d.misticos = ganaPagina(pid).filter(esMistico);
    return Object.freeze(d);
  }
  // con todas las páginas cobradas (y, con los místicos, con el premio nuevo: quien cobró todo con el de antes espera a mejorar la última) llega el mítico (a quien aún no lo tiene)
  const albumListo = e => C.PAGINAS.every(p => e.pags[p.id] && (!M || e.pagsMejora[p.id]));
  const mitico = e => (albumListo(e) ? C.IDS.filter(id => C.INFO[id].via.t === 'album' && !e.tiene[id]) : []);
  // da los compañeros del cobro (y el mítico si ya está el álbum) a un estado ya con la página cobrada: { estado, ganados }
  function daCompaneros(e, ids) {
    let n = e;
    const ganados = [];
    for (const id of [...ids, ...mitico(e)]) {
      const r = gana(n, id);
      n = r.estado;
      if (r.nuevo || !esMistico(id)) ganados.push(id);
    }
    return { estado: n, ganados };
  }
  // cobrar una página completa, o su mejora si la cobraste con el premio de antes. Devuelve el premio a dar (con `misticos` y `companero`: ids, no se dan solos),
  // los compañeros ganados (`ganados`: ya están en el estado nuevo) y si era `mejora`
  function cobraPagina(e, pid) {
    const p = progreso(e, pid);
    if (!p.ok) return p;
    if (!p.mejora && p.cobrada) return error('ya_cobrada');
    if (!p.cobrada && !p.completa) return error('incompleta');
    const n = copia(e), mejora = p.cobrada;
    n.pags[pid] = true;
    if (M) n.pagsMejora[pid] = true;
    const ids = mejora ? ganaPagina(pid).filter(esMistico) : ganaPagina(pid), d = daCompaneros(n, ids);
    return ok({ estado: d.estado, premio: mejora ? premioMejora(pid) : premioDe(pid), ganados: d.ganados, mejora });
  }
  // los logros de duelos: cuenta una victoria contra la máquina (y si era un jefe) y da los compañeros que ya tocan
  function cuentaDuelo(e, jefe) {
    let n = copia(e); n.cont.duelos++; if (jefe) n.cont.jefes++;
    const nuevos = [];
    for (const id of C.IDS) {
      const v = C.INFO[id].via, llega = (v.t === 'duelos' && n.cont.duelos >= v.n) || (v.t === 'jefes' && n.cont.jefes >= v.n);
      if (llega && !n.tiene[id]) { n = gana(n, id).estado; nuevos.push(id); }
    }
    return ok({ estado: n, nuevos });
  }
  // las vías del juego. Los que pueden salir atrapados en un nivel: los de rescate que aún no tienes (da igual el equipo)
  const deVia = t => C.IDS.filter(id => C.INFO[id].via.t === t);
  const atrapables = e => deVia('rescate').filter(id => !e.tiene[id]);
  // el compañero de un cofre de estrellas: un repetido al azar de uno que ya tienes (ADR 199: sus Animales pasaron a escondidos).
  // `azar`: una función en [0, 1) (Math.random en el juego): es azar ganado jugando, nunca comprado (ADR 004). Lola siempre está.
  function deCofre(e, azar) {
    const bolsa = Object.keys(e.tiene).filter(id => existe(id) && !esMistico(id));   // los místicos no salen en cofres
    return bolsa[Math.min(bolsa.length - 1, Math.floor(azar() * bolsa.length))];
  }
  // el de un jefe nuevo (MechaVaca), si aún no lo tienes; si no, null
  const deJefe = e => deVia('jefe').find(id => !e.tiene[id]) || null;
  // el compañero que da un escalón `k` del pase (gratis o premium) o un tramo `k` de la Feria; null si no da ninguno
  const delPase = (k, premium) => C.VIAS.pase[premium ? 'premium' : 'gratis'][k] || null;
  const deFeria = k => C.VIAS.feria[k] || null;
  // a 5 estrellas el compañero se ve dorado (ADR 199); el dibujo lo hace la vista
  const dorado = (e, id) => !!(e.tiene[id] && e.tiene[id].est >= TOPE_EST);
  // lo que hace un compañero con sus estrellas: con 1, lo mismo que hoy; cada estrella lo mejora un poco (Pepins: «poca ventaja, mucho
  // lucimiento»). Con cifras de «cada N» se baja N con un suelo; con cantidades se sube una al llegar a las 5. Las 10 de «una vez»
  // (Pepins, 21-11-2026, «1 y 2 con equilibrio»): su cifra es cuántas veces ayudan (1) y a las 5 estrellas ayudan una vez más (`usos`);
  // las que esperan algo para actuar lo esperan un poco menos (el COMBO de Lola en `combo`; el corazón de Premio doble en ADELANTO).
  const usos = (v, s) => (s >= TOPE_EST ? v + 1 : v);
  const MEJORA = Object.freeze({
    salta: (v, s) => Math.max(4, v - Math.floor((s - 1) / 2)),
    golpes: (v, s) => (s >= TOPE_EST ? v + 1 : v),
    monedas: (v, s) => Math.round((v + 0.1 * (s - 1)) * 10) / 10,
    limpia: (v, s) => v + (s - 1),
    dMonedas: (v, s) => v + 2 * (s - 1),
    dFallo: (v, s) => Math.round((v + 0.02 * (s - 1)) * 100) / 100,
    combo: (v, s) => (s >= 4 ? Math.max(1, v - 1) : v),   // desde las 4 estrellas, un COMBO menos: Horas extra x3 → x2 (x5 → x4 con la nueva dificultad) y el Chivatazo de Lola x2 → x1
    primero: (v, s) => (s >= TOPE_EST ? v + 1 : v),    // Buen comienzo: un pop más en su primer toque
    extra: (v, s) => (s >= TOPE_EST ? v + 1 : v),      // Cielo despejado: otro toque al empezar
    estrella: (v, s) => (s >= TOPE_EST ? v + 1 : v),   // Imán de estrellas: otro toque menos para la 3.ª
    ticket: (v, s) => (s >= TOPE_EST ? v + 1 : v),     // Feriante: otro ticket de la Feria
    rescate: (v, s) => (s >= TOPE_EST ? v + 1 : v),    // Al rescate: un toque más al quedarte sin toques
    pCalma: (v, s) => (s >= TOPE_EST ? v + 1 : v),     // Calma: otro toque extra en Pesadilla
    pGratis: (v, s) => (s >= TOPE_EST ? v + 1 : v),    // Toque fantasma: otro toque que no cuenta
    // las de «una vez»: a las 5 estrellas, una vez más por nivel, duelo o día (nunca regalan martillos, bombas ni perlas)
    pista: usos,     // Chivatazo: al reventar la marca del principio, Lola marca otra
    premio: usos,    // Premio doble: un corazón más al día (4 en vez de 3)
    racha: usos,     // Victorias a salvo: dos veces al día
    dPista: usos,    // Lupa: dos pistas gratis por duelo
    dDeshaz: usos,   // Otra vez: dos deshacer gratis por duelo
    dSaque: usos,    // Saque: además te chiva con qué empiezas ganando (en un duelo solo se empieza una vez)
    dQuita: usos,    // Pellizco: quitas dos burbujas
    pPista: usos,    // Linterna: al reventar su marca, marca otra
    pDeshaz: usos,   // Marcha atrás: deshace dos veces por nivel
    pVolteo: usos,   // Volteo: voltea dos veces por nivel
  });
  // las cifras que salen con las estrellas (con menos, no están: el fx queda idéntico al de hoy). `premioAntes`: los pops de menos que
  // pide el corazón de Premio doble; desde las 3 estrellas, con 4 en vez de 5 (sigue con su tope al día: poca ventaja, se ve antes)
  const ADELANTO = Object.freeze({
    premio: s => (s >= 3 ? { premioAntes: 1 } : null),
    bola: s => ({ salta: s >= TOPE_EST ? 9 : 12, golpes: 4 }),   // Bola de nieve: siempre 4 burbujas; cada 12 pops y, a 5 estrellas, cada 9
  });
  // `fxBase`: lo que hace de serie si no es lo de PP_SLIMES o PP_COMP.NUEVOS (la nueva dificultad, js/comun/partida/dificultad.js)
  function fxDe(e, id, fxBase) {
    if (!existe(id)) return error('no_existe');
    const base = fxBase || (C.NUEVOS[id] || PP_SLIMES[id]).fx, s = e.tiene[id] ? e.tiene[id].est : 1, fx = {};
    for (const [k, v] of Object.entries(base)) Object.assign(fx, { [k]: MEJORA[k] ? MEJORA[k](v, s) : v }, ADELANTO[k] && ADELANTO[k](s));
    return ok({ fx: Object.freeze(fx) });
  }
  // solo para probar (panel DEV de Pop, Pepins 25-11-2026): todos los compañeros a 5 estrellas y las casillas de cada equipo al tope;
  // el equipo puesto se queda como estaba
  // panel DEV (tarea 835): todos al máximo MENOS los que da el premio de una página o del álbum (místicos, mítico y Panda), con las páginas sin
  // cobrar, para probar RECOGER PREMIO de cada página y ganar los místicos y el mítico como un jugador
  function albumParaRecoger(e) {
    const n = copia(todosAlMaximo(e));
    for (const id of C.IDS) if (sinContar(id)) delete n.tiene[id];
    for (const m of MODOS) n.eq[m] = n.eq[m].filter(id => n.tiene[id]);
    n.pags = {}; n.pagsMejora = {};
    return n;
  }
  function todosAlMaximo(e) {
    const n = copia(e);
    for (const id of C.IDS) n.tiene[id] = { est: esMistico(id) ? 1 : TOPE_EST, rep: 0 };
    for (const m of MODOS) n.cas[m] = Math.max(n.cas[m], C.PRECIOS.casillas[m].tope);
    return n;
  }
  return Object.freeze({ MODOS, TOPE_EST, ERRORES, nuevo, lee, todosAlMaximo, albumParaRecoger, desdeViejo, gana, rescata, costeEstrella, subeEstrella, pon, quita, precioCasilla, abreCasilla, progreso, premioDe, premioMejora, ganaPagina, cobraPagina, cuentaDuelo, esMistico, sirveEn, fxDe, dorado, modoDe, existe, idsDe, deVia, atrapables, deCofre, deJefe, delPase, deFeria });
})();

;
// Fans of Pop · LA LLEGADA DEL EQUIPO (dominio; tarea 1046): los compañeros empiezan en el mundo 2. En el Jardín no hay amigos atrapados: al
// ganar o saltar a su jefe llegan los que falten de estos tres, y los dos que ayudan en Niveles entran en el equipo si hay sitio. Sin SAVE,
// reloj, azar ni DOM: usa las reglas de la colección (coleccion.js). La pantalla y la partida, en llegada-juego.js.
'use strict';
const PP_LLEGADA = (() => {
  const IDS = Object.freeze(['becario', 'bunny', 'cofre']), EQUIPO = Object.freeze(['becario', 'bunny']);
  // { estado: la colección con los que faltaban, llegan: sus ids }; quien ya tenía uno lo conserva, sin copia
  function entrega(cole) {
    let estado = cole;
    const llegan = IDS.filter(id => !cole.tiene[id]);
    for (const id of llegan) {
      estado = PP_COLE.gana(estado, id).estado;
      const puesto = EQUIPO.includes(id) ? PP_COLE.pon(estado, 'N', id) : null;
      if (puesto && puesto.ok) estado = puesto.estado;
    }
    return Object.freeze({ estado, llegan: Object.freeze(llegan) });
  }
  return Object.freeze({ IDS, EQUIPO, entrega });
})();

;
// Fans of Pop · COLECCIÓN EN EL JUEGO (aplicación; tarea #142, ADR 157): une las reglas de js/comun/coleccion/coleccion.js con la partida guardada
// (SAVE.cole). La colección vive en SAVE (no se pierde al empezar de nuevo el camino) y cada modo tiene su
// equipo. La primera vez que se abre, lo de antes (amigos vistos, equipo del camino y huecos comprados) pasa a la colección.
'use strict';
// la colección de ahora (la crea desde lo de antes si aún no existe)
// Se valida una sola vez por cada SAVE.cole distinto (se llama en cada toque): las reglas nunca cambian el estado que reciben, y
// ppColeGuarda pone uno nuevo, así que mientras SAVE.cole sea el mismo objeto la lectura sirve
const PP_COLE_LEIDA = { de: null, e: null };
function ppCole() {
  if (!SAVE.cole) { SAVE.cole = PP_COLE.desdeViejo(SAVE.vistos, SAVE.run && SAVE.run.equipo, SAVE.huecos); ppGuarda(); }
  if (PP_COLE_LEIDA.de !== SAVE.cole) { PP_COLE_LEIDA.de = SAVE.cole; PP_COLE_LEIDA.e = PP_COLE.lee(SAVE.cole); }
  return PP_COLE_LEIDA.e;
}
function ppColeGuarda(e) { SAVE.cole = e; ppGuarda(); }
// el dibujo y los datos de un compañero (los 13 de siempre en PP_SLIMES; los nuevos en PP_COMP.NUEVOS) o de un jefe disfrazado (PP_JEFES), con las
// cifras y el texto de la nueva dificultad (js/comun/partida/dificultad.js)
const ppSlimeDe = id => PP_DIFICIL.datosDe(id, PP_SLIMES[id] || PP_COMP.NUEVOS[id] || PP_JEFES.de(id));
// la habilidad de un compañero (PP_COMP.HAB) con su texto de ahora
const ppHabDe = id => {
  const clave = PP_COMP.INFO[id].hab, h = PP_COMP.HAB[clave];
  return PP_DIFICIL.habilidad(clave, h);
};
// el modo en el que se juega un nivel: Pesadilla (d.lo), Duelos (d.nim: jefes y, en difícil, niveles difíciles) o Niveles
const ppModoDeNivel = d => (d && d.lo ? 'P' : d && d.nim ? 'D' : 'N');
// el equipo que ayuda en un modo
function ppEquipoDe(modo) {
  return ppCole().eq[modo] || [];
}
// el equipo y los huecos que enseña el mapa bajo la barra: el de Niveles (fácil y difícil) o el de Pesadilla (dif 2)
function ppEquipoMapa(dif) {
  const modo = dif === 2 ? 'P' : 'N';
  return { eq: ppEquipoDe(modo), huecos: ppCole().cas[modo] };
}
// lo que hace un compañero ahora (con sus estrellas)
function ppFxDe(id) {
  const r = PP_COLE.fxDe(ppCole(), id, PP_DIFICIL.fxDe(id));
  return r.ok ? r.fx : {};
}
// lo que hace en el nivel que se juega: el que salta pide más pops en un tablero grande (PP_SALTOS.cada, tarea 699)
function ppFxNivel(id) {
  const fx = ppFxDe(id), x = PP_P && PP_P.T ? PP_P.T.saltaX : 1;
  return fx.salta ? { ...fx, salta: PP_SALTOS.cada(fx.salta, x) } : fx;
}
// conseguir un compañero (`rescate`: solo la primera vez). Devuelve el resultado de la regla; un repetido que sobra da sus monedas
function ppColeGana(id, rescate = false) {
  const r = (rescate ? PP_COLE.rescata : PP_COLE.gana)(ppCole(), id);
  if (!r.ok) return r;
  if (r.sobra) SAVE.monedas += r.sobra;
  ppColeGuarda(r.nuevo ? ppColeMete(r.estado, id) : r.estado);
  return r;
}
// uno nuevo: se apunta como visto (el perfil lo da de personaje) y entra solo en su equipo si hay sitio (como el rescate de antes)
function ppColeMete(e, id) {
  SAVE.vistos[id] = true;
  const puesto = ppPrimerosVe('equipo') ? PP_COLE.pon(e, PP_COLE.modoDe(id), id) : null;   // con el equipo cerrado, solo al álbum
  return puesto && puesto.ok ? puesto.estado : e;
}

;
// Fans of Pop · LA BARRA DE LOS MÍSTICOS (dominio; tarea 835 del tablero): cada místico y el mítico (js/comun/misticos/companeros-misticos.js) tiene una carga que se
// guarda ENTRE niveles: al usarlo baja a 0 y se recarga con victorias (los místicos 5, el mítico 30; las cifras, en PP_COMP.MISTICOS.recarga). Al ganarlo empieza lleno.
// Estado: { carga: { <id>: victorias desde el último uso } }; sin entrada = lleno. Funciones puras: sin reloj, azar, SAVE ni dibujo; el estado entra y sale como objeto nuevo
// (si nada cambia, devuelve el mismo). Errores = resultados con nombre ({ ok: false, error }): 'no_existe', 'no_listo'.
// · nuevo() · normaliza(g) · recargaDe(id) · cargaDe(e, id) · listo(e, id) · gana(e, id) · victoria(e, ids) · gasta(e, id) · valeAqui(id, ctx) · tipoDe(id)
'use strict';
const PP_MIS_R = (() => {
  const error = e => Object.freeze({ ok: false, error: e });
  const ids = () => (PP_COMP.MIS || []);
  const existe = id => ids().includes(id);
  const recargaDe = id => (existe(id) ? PP_COMP.MISTICOS.recarga[PP_COMP.INFO[id].rar] : 0);
  const nuevo = () => ({ carga: {} });
  // lo guardado (o nada) → un estado válido: lo que no es de un místico se descarta y la carga se queda entre 0 y la recarga
  function normaliza(g) {
    const e = nuevo(), c = g && typeof g === 'object' && g.carga && typeof g.carga === 'object' ? g.carga : {};
    for (const id of ids()) {
      const n = Math.floor(Number(c[id]));
      if (c[id] !== undefined && Number.isFinite(n)) e.carga[id] = Math.min(recargaDe(id), Math.max(0, n));
    }
    return e;
  }
  const cargaDe = (e, id) => (existe(id) ? (e.carga[id] === undefined ? recargaDe(id) : e.carga[id]) : 0);
  const listo = (e, id) => existe(id) && cargaDe(e, id) >= recargaDe(id);
  // al ganarlo empieza lleno
  const gana = (e, id) => (existe(id) ? { carga: { ...e.carga, [id]: recargaDe(id) } } : e);
  // una victoria en cualquier nivel del camino: +1 a cada uno de `tengo` (los que tienes, estén o no en el equipo) que no esté lleno
  function victoria(e, tengo) {
    const sube = tengo.filter(id => existe(id) && !listo(e, id));
    if (!sube.length) return e;
    const carga = { ...e.carga };
    for (const id of sube) carga[id] = cargaDe(e, id) + 1;
    return { carga };
  }
  // usarlo: la carga a 0
  function gasta(e, id) {
    if (!existe(id)) return error('no_existe');
    if (!listo(e, id)) return error('no_listo');
    return Object.freeze({ ok: true, estado: { carga: { ...e.carga, [id]: 0 } } });
  }
  // ¿vale en este nivel? `ctx`: { jefe, duelo, carrera } (verdadero o no). Ninguno en duelos (la Raid es otro modo y nunca llega aquí); el mítico tampoco en jefes ni en un nivel
  // que cuenta para una carrera de globos en marcha (Pepins: daría ventaja); los místicos sí valen en ambos; en niveles normales y en Pesadilla valen todos
  function valeAqui(id, ctx) {
    if (!existe(id) || !ctx) return false;
    if (ctx.duelo) return false;
    return !((ctx.jefe || ctx.carrera) && PP_COMP.INFO[id].rar === 'x');
  }
  // la explosión que hace (cruz, x, lluvia, bomba, superbomba o gana): la `mistico` de su fx
  const tipoDe = id => (existe(id) ? PP_COMP.NUEVOS[id].fx.mistico : null);
  return Object.freeze({ nuevo, normaliza, recargaDe, cargaDe, listo, gana, victoria, gasta, valeAqui, tipoDe });
})();

;
// Fans of Pop · LAS EXPLOSIONES DE LOS MÍSTICOS (dominio; tarea 835 del tablero): qué burbujas golpea cada patrón y cuánto. Cada patrón se elige con una burbuja `i`:
// · cruz: su fila y su columna enteras · x: las dos diagonales enteras que pasan por ella · bomba: el cuadrado de 3x3 · superbomba: el círculo de radio 2 (dx² + dy² <= 2²)
// · lluvia: 8 burbujas levantadas repartidas por el tablero, sin elegir (se ordenan por índice y se cogen exactamente 8, o todas si hay menos, a partes iguales)
// Cruz, x y lluvia dan un golpe a cada una (las dobles se resquebrajan); bomba y superbomba las revientan del todo. Solo cuentan las que existen (mask) y siguen levantadas (up > 0).
// El mítico no tiene patrón: gana el nivel (lo aplica js/comun/misticos/misticos-juego.js). Sin reloj, azar, SAVE ni dibujo. Cifras: PP_COMP.MISTICOS (con repuesto aquí).
// · celdas(tipo, n, mask, up, i) → { celdas: [índices], todo } · toquesPesadilla(tipo)
'use strict';
const PP_MIS_EXP = (() => {
  const TIPOS = Object.freeze(['cruz', 'x', 'lluvia', 'bomba', 'superbomba']);
  const TODO = Object.freeze({ cruz: false, x: false, lluvia: false, bomba: true, superbomba: true });
  const DEFECTO = Object.freeze({ lluvia: 8, radio: 2, pesadilla: Object.freeze({ cruz: 2, x: 2, lluvia: 3, bomba: 3, superbomba: 4 }) });
  const ajustes = () => PP_COMP.MISTICOS || DEFECTO;
  // la forma de cada patrón alrededor de (x0, y0): ¿entra la casilla (x, y)?
  const FORMAS = Object.freeze({
    cruz: (x0, y0) => (x, y) => x === x0 || y === y0,
    x: (x0, y0) => (x, y) => Math.abs(x - x0) === Math.abs(y - y0),
    bomba: (x0, y0) => (x, y) => Math.abs(x - x0) <= 1 && Math.abs(y - y0) <= 1,
    superbomba: (x0, y0, r) => (x, y) => (x - x0) ** 2 + (y - y0) ** 2 <= r * r,
  });
  // exactamente min(cuantas, total) de las levantadas, repartidas a partes iguales por orden de índice (la k-ésima es la de la posición floor(k · total / cuantas))
  function repartidas(levantadas, cuantas) {
    const total = levantadas.length, n = Math.min(cuantas, total);
    return Array.from({ length: n }, (_, k) => levantadas[Math.floor((k * total) / n)]);
  }
  function celdas(tipo, n, mask, up, i) {
    if (!TIPOS.includes(tipo)) return Object.freeze({ celdas: Object.freeze([]), todo: false });
    const A = ajustes(), x0 = i % n, y0 = Math.floor(i / n), dentro = tipo === 'lluvia' ? () => true : FORMAS[tipo](x0, y0, A.radio);
    const vivas = [];
    for (let j = 0; j < n * n; j++) if (mask[j] && up[j] > 0 && dentro(j % n, Math.floor(j / n))) vivas.push(j);
    return Object.freeze({ celdas: Object.freeze(tipo === 'lluvia' ? repartidas(vivas, A.lluvia) : vivas), todo: TODO[tipo] });
  }
  // en Pesadilla no se rompe nada: cuántos toques gratis de la solución vale cada explosión
  const toquesPesadilla = tipo => ajustes().pesadilla[tipo] || 0;
  return Object.freeze({ TIPOS, celdas, toquesPesadilla });
})();

;
// Fans of Pop · LOS MÍSTICOS EN LA PARTIDA GUARDADA (aplicación; tarea 835 del tablero): une las reglas de js/comun/misticos/misticos-reglas.js con SAVE.misticos
// ({ carga: { <id>: victorias desde el último uso } }). La carga vive en SAVE (no se pierde al empezar de nuevo el camino, como la colección). Una victoria en CUALQUIER nivel del
// camino (ppViasAlGanar, js/comun/coleccion/companeros-vias.js) suma 1 a cada místico que tienes y no está lleno, estén o no en el equipo. Los botones y las explosiones, en misticos-juego.js.
// · estado() · tengo() · gana(ids) · alGanar() · gasta(id)
'use strict';
const PP_MIS = (() => {
  const R = PP_MIS_R;
  const estado = () => R.normaliza(SAVE.misticos);
  function guarda(e) { SAVE.misticos = e; ppGuarda(); }
  // los místicos que tienes (los de la colección; ninguno fuera de pruebas)
  const tengo = () => (PP_COMP.MIS || []).filter(id => ppCole().tiene[id]);
  // recién ganados (al cobrar una página): empiezan llenos
  function gana(ids) {
    if (ids.length) guarda(ids.reduce((e, id) => R.gana(e, id), estado()));
  }
  // una victoria: +1 a los que no están llenos (solo se guarda si cambia algo)
  function alGanar() {
    const e = estado(), n = R.victoria(e, tengo());
    if (n !== e) guarda(n);
  }
  // gastarlo: la carga a 0 y guardado. Devuelve el resultado de la regla
  function gasta(id) {
    const r = R.gasta(estado(), id);
    if (r.ok) guarda(r.estado);
    return r;
  }
  return Object.freeze({ estado, tengo, gana, alGanar, gasta });
})();

;
// Fans of Pop · LA ENTRADA DE ESTRELLA DE LOS MÍSTICOS, LAS CUENTAS (dominio; tarea 839 del tablero; boceto C que eligió Pepins): el grito de cada explosión, cuánto dura la escena
// (el mítico, más larga), cuánto lo que vuela a la burbuja y cuántas monedas y estrellas doradas caen al llegar. Con «reducir movimiento» la escena se queda quieta y sin vuelo.
// Funciones puras: sin reloj, azar, SAVE ni DOM. La pantalla, en js/comun/misticos/misticos-escena.js.
// · grito(tipo) · tiempos(tipo, quieto) → { entra, vuela } en ms · lluvia(tipo) · VICTORIA · CARTEL
'use strict';
const PP_MIS_ESC_R = (() => {
  const f = Object.freeze;
  const GRITOS = f({ cruz: '¡CRUZ DORADA!', x: '¡EQUIS DORADA!', lluvia: '¡LLUVIA DE RAYOS!', bomba: '¡BOMBA DORADA!', superbomba: '¡SUPERBOMBA DORADA!', gana: '¡CAMPEÓN MÍTICO!' });
  const ENTRA = f({ normal: 1200, gana: 1900 }), VUELA = 420, QUIETO = 800;
  const LLUVIA = f({ normal: 22, superbomba: 32, gana: 44 });
  const clave = tipo => (tipo === 'gana' ? 'gana' : 'normal');
  // el grito de la explosión `tipo` (uno desconocido, el de la cruz)
  const grito = tipo => GRITOS[tipo] || GRITOS.cruz;
  // cuánto dura la entrada (`entra`) y el vuelo a la burbuja (`vuela`); quieto (reducir movimiento): más corta y sin vuelo
  const tiempos = (tipo, quieto) => (quieto ? f({ entra: QUIETO, vuela: 0 }) : f({ entra: ENTRA[clave(tipo)], vuela: VUELA }));
  // cuántas monedas y estrellas caen al llegar la explosión
  const lluvia = tipo => (tipo === 'superbomba' ? LLUVIA.superbomba : LLUVIA[clave(tipo)]);
  return f({ GRITOS, VICTORIA: '¡VICTORIA MÍTICA!', CARTEL: 1500, grito, tiempos, lluvia });
})();

;
// Fans of Pop · LA ENTRADA DE ESTRELLA DE LOS MÍSTICOS (adaptador de pantalla; tarea 839 del tablero; boceto C elegido por Pepins): al usar un místico listo, antes de la explosión, la pantalla
// se oscurece con un degradado, giran los rayos dorados, el místico sale GRANDE con un rebote y grita su explosión; luego vuela a la burbuja elegida y, al llegar, cae una lluvia de monedas y estrellas
// doradas con destello y temblor. El mítico, más larga y con su cartel «¡VICTORIA MÍTICA!» al ganar. Es HTML y CSS encima del lienzo (css/misticos.css; un solo nodo con pocos hijos, sin un lienzo por
// elemento): mientras dura, la capa tapa el tablero y no se puede tocar. Las cuentas, en misticos-escena-reglas.js. Con «reducir movimiento» no gira ni rebota ni vuela.
// · juega({ id, tipo, destino, alLlegar }) · cartel(texto, alAcabar) · llega(T, id, i, tipo) · activa() · cancela()
'use strict';
const PP_MIS_ESCENA = (() => {
  const R = PP_MIS_ESC_R, DORADAS = ['#ffd84a', '#fff3a0', '#ffb800', '#fff'];
  const estado = { capa: null, reloj: null, lluvia: null };
  const quieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const activa = () => !!estado.capa;
  // quita la escena sin dejar nada (alLlegar no se llama): lo usa quien se va del nivel
  function cancela() {
    clearTimeout(estado.reloj); estado.reloj = null;
    if (estado.capa) estado.capa.remove();
    estado.capa = null;
  }
  const monta = (clase, html) => {
    cancela();
    const capa = document.createElement('div');
    capa.id = 'pp-mis-escena'; capa.className = clase; capa.style.setProperty('--pp-mis-h', PP_V.H + 'px');
    capa.innerHTML = '<i class="pp-mis-vel"></i><i class="pp-mis-rayos"></i>' + html;
    $pp('#pp-ui').appendChild(capa); estado.capa = capa;
    return capa;
  };
  // seis dibujitos que flotan alrededor (las piezas doradas que ya existen: img-liso/fx-*.png)
  const ADORNOS = ['moneda', 'estrella', 'luz', 'moneda', 'estrella', 'estrellita'];
  const adornos = () => ADORNOS.map((p, k) => `<img class="pp-mis-adorno pp-mis-a${k}" src="${ppDibujoRuta('fx-' + p)}" alt="">`).join('');
  // la entrada: ~1,2 s (el mítico, 1,9 s) y el vuelo; `destino` [x, y] en el lienzo lógico; al llegar, `alLlegar()`
  function juega({ id, tipo, destino, alLlegar }) {
    const t = R.tiempos(tipo, quieto()), capa = monta('pp-mis-esc pp-mis-' + tipo, `<img class="pp-mis-grande" src="${ppDibujoRuta('sl-' + id)}" alt=""><b class="pp-mis-grito">${tr(R.grito(tipo))}</b>${adornos()}`);
    play(tipo === 'gana' ? 'mistico-gana' : 'mistico-entra');
    estado.reloj = setTimeout(() => {
      if (estado.capa !== capa) return;
      if (t.vuela) {
        capa.style.setProperty('--pp-mis-dx', Math.round(destino[0] - PP_DISPOSICION.avisos(PP_V).x) + 'px'); capa.style.setProperty('--pp-mis-dy', Math.round(destino[1] - PP_V.H * 0.4) + 'px');
        capa.classList.add('pp-mis-vuela');
      }
      estado.reloj = setTimeout(() => { if (estado.capa !== capa) return; cancela(); alLlegar(); }, t.vuela);
    }, t.entra);
  }
  // el cartel «¡VICTORIA MÍTICA!» (con los mismos rayos), y después `alAcabar()`
  function cartel(texto, alAcabar) {
    const capa = monta('pp-mis-esc pp-mis-cartel', `<b class="pp-mis-grito">${tr(texto)}</b>${adornos()}`);
    play('mistico-gana');
    estado.reloj = setTimeout(() => { if (estado.capa !== capa) return; cancela(); alAcabar(); }, quieto() ? R.CARTEL / 2 : R.CARTEL);
  }
  // al llegar la explosión: el golpe de su ataque dorado (js/comun/ataques/ataques-fx.js), gotitas doradas, el destello, el temblor y la lluvia de monedas y estrellas
  function llega(T, id, i, tipo) {
    const [cx, cy] = ppCentro(ppGeom(T.n), i);
    PP_ATAQUE_FX.golpe(T, i, id);
    for (let k = 0; k < 30; k++) { const a = rand(0, Math.PI * 2), v = rand(160, 560); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 180, r: rand(4, 10), t: 0, vida: rand(0.6, 1), col: DORADAS[k % 4] }); }
    PP_FX.temblor = Math.max(PP_FX.temblor, 1.8); ppVibra([50, 30, 80]); play('mistico-explota');
    if (!quieto()) caeLluvia(R.lluvia(tipo));
  }
  // un destello dorado y `n` monedas y estrellas que caen por todo el ancho (una capa con CSS que se quita sola)
  function caeLluvia(n) {
    const paso = (PP_DISPOSICION.avisos(PP_V).ancho - 20) / 100;
    if (estado.lluvia) estado.lluvia.remove();
    const capa = document.createElement('div');
    capa.id = 'pp-mis-lluvia'; capa.innerHTML = '<i class="pp-mis-flash"></i>' + Array.from({ length: n }, (_, k) => `<img style="left:${Math.round(((k * 37) % 100) * paso)}px;animation-delay:${(k % 9) * 60}ms" src="${ppDibujoRuta('fx-' + (k % 3 ? 'moneda' : 'estrella'))}" alt="">`).join('');
    $pp('#pp-ui').appendChild(capa); estado.lluvia = capa;
    setTimeout(() => { capa.remove(); if (estado.lluvia === capa) estado.lluvia = null; }, 1800);
  }
  return Object.freeze({ juega, cartel, llega, activa, cancela });
})();
// pausar o salir del nivel corta la entrada sin gastar nada (la capa iría encima de la ventana de pausa)
hook('pp-ir-a', () => PP_MIS_ESCENA.cancela());
hook('pp-pausa', () => PP_MIS_ESCENA.cancela());
// sus sonidos, por código y con las piezas de los demás de Pop (js/comun/dibujo/sonidos.js): la entrada sube con una fanfarria de campanitas, la del mítico es más larga, y la explosión da un golpe y un tintineo
Object.assign(SFX, {
  'mistico-entra': () => { ppSilbato(392, 1175, 0.3, 0, 0.13); [7, 9, 10, 12].forEach((n, k) => ppCampana(PP_NOTAS[n], 0.3 + k * 0.1, 0.12, 0.4)); },
  'mistico-gana': () => { ppSilbato(262, 1046, 0.5, 0, 0.14, 30); [5, 7, 9, 10, 12, 12].forEach((n, k) => ppCampana(PP_NOTAS[n], 0.5 + k * 0.12, 0.13, 0.5)); },
  'mistico-explota': () => { ppPlop(0.5); ppPlop(0.75, 0.04); [12, 10, 12, 9].forEach((n, k) => ppCampana(PP_NOTAS[n], 0.05 + k * 0.05, 0.12, 0.3)); },
});

;
// Fans of Pop · LOS MÍSTICOS EN EL NIVEL (aplicación; tarea 835 del tablero): un botón encima de su hueco de «Tu equipo» (#pp-ayudas-equipo, ppBarraEquipoMisticos en potenciadores.js) por cada místico o mítico del equipo del modo
// (Niveles o Pesadilla) que valga en este nivel (PP_MIS_R.valeAqui), con su barra de carga. Listo: al pulsarlo se elige dónde (el siguiente toque al tablero lanza la explosión,
// como la bomba: PP_AYUDA.modo = 'mistico'); la lluvia y el mítico no piden sitio y actúan al pulsar, con una confirmación. Sin carga, avisa de cuántas victorias lleva.
// Las explosiones golpean el tablero como la bomba de ayuda (js/comun/tienda/potenciadores.js, ppAplicaAyuda): sin gastar toque, sin reglas de hielo, conchas ni cohetes.
// En Pesadilla (T.lo) no se rompe nada: son toques gratis de la solución. El mítico gana el nivel por la vía de siempre (ppTrasToque), tras su cartel «¡VICTORIA MÍTICA!». Reglas: misticos-reglas.js y misticos-explosion.js.
// Entrada de estrella (tarea 839): antes de la explosión sale la escena de js/comun/misticos/misticos-escena.js (~1,2 s, la tapa no deja tocar el tablero); la carga se gasta y la explosión se aplica
// al llegar, así que si se sale del nivel antes no se gasta nada. Además, cada uno ataca solo mientras juegas como la lluvia del CEO (su fx `salta`; companeros-misticos.js).
// · botones(barra, T) (lo llama ppBarraAyudas) · aplica(i) (lo llama ppAplicaAyuda) · pulsa(id)
'use strict';
const PP_MIS_JUEGO = (() => {
  const R = PP_MIS_R, EXP = PP_MIS_EXP, ESC = PP_MIS_ESCENA, elegido = { id: null };
  // la Raid es otro modo (js/modos/raid/) con su propia pantalla: ppBarraAyudas solo pinta en la sala, así que aquí nunca llega y no hace falta señal.
  // `carrera`: este nivel cuenta para una carrera de globos en marcha (PP_CARRERA_JUEGO.cuenta): el mítico no vale (daría ventaja); los místicos sí
  const contexto = T => ({ jefe: !!(T.d && T.d.jefe), duelo: !!T.nim, carrera: PP_CARRERA_JUEGO.cuenta(T.d) });
  // los del equipo de este nivel a los que les toca aparecer
  const disponibles = T => (PP_COMP.MIS && PP_COMP.MIS.length ? ppEquipoNivel(T.d).filter(id => PP_COMP.MIS.includes(id) && R.valeAqui(id, contexto(T))) : []);
  const nombreDe = id => tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].nombre);
  const sinPunto = id => ['lluvia', 'gana'].includes(R.tipoDe(id));   // los que no piden elegir burbuja
  function botones(barra, T) {
    if (T.hecho) return;
    const e = PP_MIS.estado();
    for (const id of disponibles(T)) {
      const listo = R.listo(e, id), pct = Math.round((100 * R.cargaDe(e, id)) / R.recargaDe(id));
      const bt = document.createElement('button');
      bt.type = 'button'; bt.dataset.id = id; bt.className = 'pp-ayuda pp-mis' + (listo ? ' pp-mis-listo' : '') + (PP_AYUDA.modo === 'mistico' && elegido.id === id ? ' pp-activa' : '');
      bt.appendChild(ppMiniatura('sl-' + id, 52));
      bt.insertAdjacentHTML('beforeend', `<span class="pp-mis-barra"><i style="width:${pct}%"></i></span><i>${nombreDe(id)}</i>${listo ? `<b class="pp-mis-ya">${tr('¡A TOPE!')}</b>` : ''}`);
      bt.setAttribute('aria-label', nombreDe(id));
      bt.onclick = () => { play('select'); pulsa(id); };
      barra.appendChild(bt);
      if (listo) lolaUnaVez(id);
    }
  }
  // Lola lo explica la primera vez que tienes uno listo (una frase suelta, no una página de la agenda: no va en PP_TUTO); no habla jugando ni con los consejos apagados
  function lolaUnaVez(id) {
    if (SAVE.tuto.mistico || SAVE.sinConsejos || ppLolaEnJuego() || ppCortActiva()) return;
    SAVE.tuto.mistico = true; ppGuarda();
    ppLolaDice(tr(sinPunto(id) ? '¡Tu místico está listo! Tócalo y mira qué pasa.' : '¡Tu místico está listo! Tócalo y luego toca el tablero.'));
  }
  function pulsa(id) {
    const T = PP_P && PP_P.T;
    if (ESC.activa() || !ppHabLibre(T) || !disponibles(T).includes(id)) return;
    const e = PP_MIS.estado();
    if (!R.listo(e, id)) { ppFlota(tr('Se recarga con tus victorias: {n} de {t}', { n: R.cargaDe(e, id), t: R.recargaDe(id) }), null, 'medio', '#ff8a2a'); return; }
    if (sinPunto(id)) { confirma(id, () => usa(T, id, -1)); return; }
    PP_AYUDA.modo = PP_AYUDA.modo === 'mistico' && elegido.id === id ? null : 'mistico';   // otra pulsación, cancela
    elegido.id = id; T.habModo = null;
    if (PP_AYUDA.modo) ppFlota(tr('Toca dónde quieres la explosión'), null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  // la confirmación sencilla de los que actúan al pulsar
  function confirma(id, alSi) {
    const t = ppAbre(`<h2>${nombreDe(id)}</h2><p class="pp-sub">${tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].texto)}</p>`);
    t.appendChild(ppMiniatura('sl-' + id, 90));
    t.appendChild(ppBoton(tr('¡USAR!'), 'pp-btn', () => { ppCierra(); alSi(); }));
    t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', ppCierra));
  }
  // el toque al tablero con un místico elegido
  function aplica(i) {
    const T = PP_P.T;
    if (ESC.activa()) return;
    if (!elegido.id) { PP_AYUDA.modo = null; return; }
    if (!T.lo && !EXP.celdas(R.tipoDe(elegido.id), T.n, T.mask, T.up, i).celdas.length) { ppFlota(tr('Ahí no hay nada que hacer pop'), null, 'medio', '#ff6ec7'); return; }
    usa(T, elegido.id, i);
  }
  // la entrada de estrella y, al llegar, gasta la carga y lanza la explosión en `i` (-1: sin sitio, al centro del tablero). Si ya no vale al llegar (te fuiste del nivel), no se gasta nada
  function usa(T, id, i) {
    PP_AYUDA.modo = null; elegido.id = null;
    if (!ppHabLibre(T) || !R.listo(PP_MIS.estado(), id)) { ppBarraAyudas(); return; }
    const tipo = R.tipoDe(id), g = ppGeom(T.n), [x, y] = i >= 0 ? ppCentro(g, i) : [g.x + g.lado / 2, g.y + g.lado / 2];
    ESC.juega({ id, tipo, destino: [x, y], alLlegar: () => explota(T, id, tipo, i) });
    ppBarraAyudas();
  }
  // la explosión de siempre al llegar el místico: gasta la carga y golpea
  // el mítico enseña antes su cartel «¡VICTORIA MÍTICA!» y gasta y gana a la vez al acabarlo (si te vas antes, no se gasta nada)
  function explota(T, id, tipo, i, conCartel) {
    if (tipo === 'gana' && !conCartel) { ESC.cartel(PP_MIS_ESC_R.VICTORIA, () => explota(T, id, tipo, i, true)); return; }
    const vale = PP_P && PP_P.T === T && ppHabLibre(T) && (T.lo || tipo === 'gana' || golpeables(T, EXP.celdas(tipo, T.n, T.mask, T.up, i).celdas).length);
    if (!vale || !PP_MIS.gasta(id).ok) { ppBarraAyudas(); return; }   // sin nada que explotar (un ataque se adelantó): no se gasta
    ppMarcaDentro(true);
    if (T.lo) pesadilla(T, id, tipo, i); else if (tipo === 'gana') ganaNivel(T, id); else golpea(T, id, tipo, i);
    ppBarraAyudas();
  }
  // en Pesadilla, hundir una burbuja podría dejar el tablero sin solución: toques gratis de la solución (el mítico, toda)
  function pesadilla(T, id, tipo, i) {
    const k = tipo === 'gana' ? Infinity : EXP.toquesPesadilla(tipo), objetivos = [...T.sol].slice(0, k);
    ppFxImpacto(T, i >= 0 ? i : (objetivos[0] || 0), true); play('ppSalto'); ESC.llega(T, id, i >= 0 ? i : (objetivos[0] || 0), tipo);
    for (const j of objetivos) {
      const r = ppToca(T, j, true);
      if (!r) break;
      ppFxToque(T, j, r); ppTrasToque(T, j, r);
      if (T.hecho) break;
    }
  }
  // las cerradas de la región 6 no reciben golpes
  const golpeables = (T, celdas) => (T.mec ? PP_MEC.alcanza(T.mec, T.up, celdas) : celdas);
  function golpea(T, id, tipo, i) {
    const x = EXP.celdas(tipo, T.n, T.mask, T.up, i);
    const { pops, grietas } = ppGiganteGolpe(T.n, T.mask, T.esp, T.up, golpeables(T, x.celdas), x.todo);   // (mundos/regiones/gigante.js)
    cierra(T, id, tipo, i >= 0 ? i : (x.celdas[0] || 0), pops, grietas);
  }
  function ganaNivel(T, id) {
    const pops = [];
    for (let j = 0; j < T.up.length; j++) if (T.mask[j] && T.up[j] > 0) { T.up[j] = 0; pops.push(j); }
    cierra(T, id, 'gana', pops[0] || 0, pops, []);
  }
  // lo que sigue a un golpe como el de la bomba de ayuda: solución nueva, efectos y el resto de siempre (ppTrasToque gana el nivel si ya no queda nada)
  function cierra(T, id, tipo, i, pops, grietas) {
    T.pops += pops.length;
    T.hecho = ppResuelto(T);
    if (T.mec) ppMecResuelve(T); else T.sol = new Set(T.hecho ? [] : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
    if (T.pista !== null && !T.sol.has(T.pista)) T.pista = null;
    const r = { pops, grietas, subes: [], hecho: T.hecho, golpes: pops.length + grietas.length };
    ppFxImpacto(T, i, true); ppFxToque(T, i, r); play('ppSalto'); ESC.llega(T, id, i, tipo);
    ppTrasToque(T, i, r);
  }
  // su ataque pasivo de cada 15 pops (el del CEO, js/comun/partida/pulsar.js): null si `id` no es místico; 'no' si no vale en este nivel (el mítico en jefes y carreras);
  // 'solo' si salta SOLO al llenarse (su hueco lo tapa el botón)
  const pasiva = (T, id) => (!T || !PP_COMP.MIS || !PP_COMP.MIS.includes(id) ? null : R.valeAqui(id, contexto(T)) ? 'solo' : 'no');
  // salta solo tras el toque que lo llenó; mientras dure una entrada de estrella o la pausa, espera. Un solo reloj, que se apaga si cambia el nivel
  const espera = { reloj: null };
  function saltaSolo(T, id, hace) {
    clearTimeout(espera.reloj);
    espera.reloj = setTimeout(function intenta() {
      espera.reloj = null;
      if (!PP_P || PP_P.T !== T || T.hecho || PP_PANT.actual !== 'sala') return;
      if (ESC.activa() || PP_PANT.pausa) { espera.reloj = setTimeout(intenta, 400); return; }
      hace(Math.max(0, ppEquipoNivel(T.d).indexOf(id)));
    }, 350);
  }
  return Object.freeze({ botones, aplica, pulsa, pasiva, saltaSolo });
})();

;
// Fans of Pop · COMPAÑEROS ESCONDIDOS (dominio; tarea #294, ADR 199): en qué mundo y momento (de día = camino, de noche = Difícil) se
// esconde cada compañero, cada cuántos niveles sale la burbuja brillante (con garantía), qué rareza trae y cuál sale. Desde la tarea #329
// (ADR 205): qué pasa con la burbuja en la primera acción del nivel y cómo es el duelo por un compañero nuevo. Funciones puras:
// sin SAVE, reloj, DOM ni Math.random; el azar entra como función `azar()` que devuelve [0,1). Datos de los compañeros: js/comun/coleccion/companeros-datos.js.
'use strict';
const PP_ESC = (() => {
  const C = PP_COMP;
  // la pista de cada escondido: índice de su mundo en PP_MUNDOS (datos en js/regiones/) y momento. Un sitio (mundo + momento) solo lo ocupa uno.
  const DONDE = Object.freeze({
    ardilla: Object.freeze({ mundo: 1, momento: 'dia' }),
    pinguino: Object.freeze({ mundo: 2, momento: 'dia' }),
    osito: Object.freeze({ mundo: 2, momento: 'noche' }),
    cangrejo: Object.freeze({ mundo: 3, momento: 'dia' }),
    capibara: Object.freeze({ mundo: 3, momento: 'noche' }),
    mapache: Object.freeze({ mundo: 4, momento: 'noche' }),
    castor: Object.freeze({ mundo: 6, momento: 'dia' }),
    erizo: Object.freeze({ mundo: 6, momento: 'noche' }),
    // los 10 de la región 2 (mundos 11 a 20), solo donde esa región existe (js/comun/coleccion/companeros-region2.js; PP_COMP.R2 va vacía en la release)
    ...(C.R2.length ? PP_COMP_R2.DONDE : {}),
    // y los 10 de la región 3 (mundos 21 a 30), como la región (js/comun/coleccion/companeros-region3.js)
    ...(C.R3.length ? PP_COMP_R3.DONDE : {}),
  });
  // dónde empieza la burbuja brillante, de día y de noche: el nivel `l` del mundo `mundo` (la Pastelería, 5). Antes no sale, para que lo nuevo entre despacio
  const DESDE = Object.freeze({ mundo: 1, l: 5 });
  // ¿el nivel { mundo, l } ya la alcanza? Los mundos de después, enteros
  const alcanza = d => d.mundo > DESDE.mundo || (d.mundo === DESDE.mundo && d.l >= DESDE.l);
  const CONSTANTES = Object.freeze({ frecuencia: 1 / 10, garantia: 15, rareza: Object.freeze({ c: 60, r: 28, e: 10, l: 2 }) });
  const ORDEN = Object.freeze(['c', 'r', 'e', 'l']);
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const esEscondido = id => has(DONDE, id);
  const ids = () => Object.keys(DONDE);
  const pista = id => esEscondido(id) ? DONDE[id] : null;
  const entero = x => { const n = Math.floor(Number(x)); return Number.isFinite(n) && n >= 0 ? n : 0; };
  // ¿sale la burbuja brillante en este nivel? `sinBrillo` = niveles seguidos sin ninguna; devuelve si sale y el contador nuevo
  function sale(sinBrillo, azar) {
    const n = entero(sinBrillo);
    const si = n >= CONSTANTES.garantia || azar() < CONSTANTES.frecuencia;
    return Object.freeze({ sale: si, sinBrillo: si ? 0 : n + 1 });
  }
  // la rareza del que sale, según los pesos de cada 100
  function rareza(azar) {
    let x = azar() * 100;
    for (const r of ORDEN) { x -= CONSTANTES.rareza[r]; if (x < 0) return r; }
    return ORDEN[ORDEN.length - 1];
  }
  const elige1 = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  const nuevosDe = (tiene, mundo, momento, rar) => ids().filter(id => C.INFO[id].rar === rar && !has(tiene, id) && DONDE[id].mundo === mundo && DONDE[id].momento === momento);
  const repetidosDe = (tiene, rar) => Object.keys(tiene).filter(id => has(C.INFO, id) && C.INFO[id].rar === rar);
  // las rarezas a probar: la sacada primero y luego las demás de más común a más rara
  const probar = rar => [rar, ...ORDEN.filter(r => r !== rar)];
  // el compañero de la burbuja: { id, nuevo } o null. Un nuevo solo si se esconde en ese mundo y momento; si no, un repetido de los que ya tienes
  function elige(tiene, mundo, momento, azar) {
    const t = tiene || {};
    for (const r of probar(rareza(azar))) {
      const nuevos = nuevosDe(t, mundo, momento, r);
      if (nuevos.length) return Object.freeze({ id: elige1(nuevos, azar), nuevo: true });
      const reps = repetidosDe(t, r);
      if (reps.length) return Object.freeze({ id: elige1(reps, azar), nuevo: false });
    }
    return null;
  }
  /* ---------- el duelo por un compañero nuevo (tarea #329, ADR 205) ---------- */
  // cuánto se despista el rival según la rareza del compañero (de noche, la mitad) y el tablero: 6 filas de 2 a 6 burbujas
  const DUELO = Object.freeze({ fallo: Object.freeze({ c: 0.8, r: 0.55, e: 0.3, l: 0.08 }), noche: 0.5, minimo: 0.02, filas: 6, largo: Object.freeze([2, 6]),
    copias: Object.freeze({ nuevo: 1, duelo: 2, red: 1 }) });   // lo que se lleva: el nuevo; de un repetido, 2 copias ganando su duelo y 1 con la red
  // la primera acción del nivel (toque, martillo o bomba) en la casilla `i`: 'nada' (no hay burbuja), 'duelo' (es la burbuja y trae uno
  // nuevo: ventana y duelo), 'repetido' (trae uno que ya tienes y aún le sirve: ventana con duelo o red), 'regalo' (trae uno que ya
  // está al máximo, `lleno`: se da sin más, son monedas) o 'se-va' (cualquier otra cosa: se pierde la oportunidad)
  function primera(brillo, i) {
    if (!brillo) return 'nada';
    if (i !== brillo.i) return 'se-va';
    if (brillo.nuevo) return 'duelo';
    return brillo.lleno ? 'regalo' : 'repetido';
  }
  // cómo va un compañero que ya tienes (`x` = { est, rep }): sus estrellas, los repetidos guardados, los que pide la siguiente estrella,
  // los que le faltan para las 5 y si ya está `lleno` (otro repetido solo daría monedas)
  function progreso(x) {
    const precios = C.PRECIOS.repetidos, tope = precios.length + 1;
    const est = Math.min(tope, Math.max(1, entero(x && x.est))), rep = entero(x && x.rep);
    const faltan = Math.max(0, precios.slice(est - 1).reduce((a, n) => a + n, 0) - rep);
    return Object.freeze({ est, tope, rep, siguiente: precios[est - 1] || 0, faltan, lleno: faltan === 0 });
  }
  // el despiste del rival en el duelo por el compañero `id`
  function falloDuelo(id, momento) {
    const base = DUELO.fallo[has(C.INFO, id) ? C.INFO[id].rar : 'c'] || DUELO.fallo.c;
    return momento === 'noche' ? Math.max(DUELO.minimo, base * DUELO.noche) : base;
  }
  // el tablero del duelo: cuántas burbujas lleva cada una de las 6 filas
  function filasDuelo(azar) {
    const [a, b] = DUELO.largo;
    return Object.freeze(Array.from({ length: DUELO.filas }, () => a + Math.min(b - a, Math.floor(azar() * (b - a + 1)))));
  }
  return Object.freeze({ DONDE, DESDE, alcanza, CONSTANTES, DUELO, sale, rareza, elige, pista, esEscondido, ids, primera, progreso, falloDuelo, filasDuelo });
})();

;
// Fans of Pop · HABILIDADES DE LOS COMPAÑEROS (dominio; tarea #142, ADR 157, nodos n3 a n5; tarea #294): las cuentas de las habilidades
// nuevas de Niveles (estrella, ticket, rescate, racha, limpia), las veces de las de «una vez» con sus estrellas, el Premio doble, de
// Pesadilla (foto para deshacer y volteo de una sola burbuja) y de Duelos contra la máquina (fallo del rival y quitar una burbuja). Funciones puras: sin SAVE, reloj, azar, red ni dibujo; lo que cambian lo
// devuelven nuevo. Las usan js/comun/mundos/habilidades-niveles.js, js/comun/mundos/habilidades-pesadilla.js y js/comun/nim/habilidades-duelo.js.
'use strict';
const PP_HAB = Object.freeze((() => {
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  // lo que suma una clave de fx en un equipo (`fxDe`: id → fx con sus estrellas)
  const suma = (equipo, fxDe, k) => (equipo || []).reduce((a, id) => a + (Number((fxDe(id) || {})[k]) || 0), 0);
  // los del equipo que tienen esa habilidad
  const conHab = (equipo, fxDe, k) => (equipo || []).filter(id => (fxDe(id) || {})[k]);
  // LAS DE «UNA VEZ» (su cifra es cuántas veces ayudan: 1, y 2 a las 5 estrellas, js/comun/coleccion/coleccion.js). Las veces de una habilidad en un
  // equipo: las del que más tiene (dos iguales no suman: «una vez» sigue siendo una), 0 si nadie la tiene
  const usos = (equipo, fxDe, k) => (equipo || []).reduce((a, id) => Math.max(a, Number((fxDe(id) || {})[k]) || 0), 0);
  // las veces de un compañero con varias claves de «una vez» (como mínimo 1: las que actúan solas al empezar)
  const usosDe = (fx, claves) => claves.reduce((a, k) => Math.max(a, Number((fx || {})[k]) || 0), 1);
  // las veces de más que la primera
  const extra = n => Math.max(0, (Number(n) || 0) - 1);
  // ¿le queda alguna? (`usadas`: las que ya ha gastado)
  const queda = (n, usadas) => (Number(usadas) || 0) < (Number(n) || 0);
  // Premio doble: lo que da un toque de `pops` (`umbral`: { toque, vida }, PP_CFG.cofrePops) con `antes` pops de menos para el corazón:
  // 'vida' (si aún puede darlo), 'toque' o null. Con `sinToques` (nueva dificultad: Pepins, 01-12-2026, tarea 494, ADR 269) ya no da toques:
  // solo 'vida' o null, y `toque` queda de suelo del adelanto de estrellas
  function premio(pops, umbral, antes, sinToques = false) {
    const vida = pops >= Math.max(umbral.toque, umbral.vida - (Number(antes) || 0));
    if (vida) return 'vida';
    return sinToques || pops < umbral.toque ? null : 'toque';
  }
  // las estrellas de un nivel de pop-it: 3 con el mínimo de toques (más `iman`, el Imán de estrellas), 2 a medio camino, 1 si no.
  // Si el límite baja del mínimo (los toques cuentan el equipo y la racha, tarea 494), las 3 estrellas piden sobrar al menos un toque
  // y ganar con el límite justo son 2: nunca son automáticas
  function estrellas(toques, minimo, limite, iman = 0) {
    const tres = limite < minimo ? limite - 1 : minimo;
    if (toques <= tres + iman) return 3;
    return toques <= tres + Math.ceil((limite - tres) / 2) ? 2 : 1;
  }
  // el Feriante: tickets de más con 3 estrellas
  const ticketsExtra = (est, n) => (est >= 3 ? Math.max(0, n) : 0);
  // la Limpieza: monedas por cada toque que sobra al ganar
  const limpia = (limite, toques, porToque) => Math.max(0, limite - toques) * Math.max(0, porToque);
  // Al rescate: los toques que da al quedarte sin toques (una vez por nivel)
  const rescate = (n, usado) => (n > 0 && !usado ? n : 0);
  // el día de una fecha en hora local, «2026-11-19»
  const diaLocal = f => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
  // Racha a salvo: `veces` al día (1; 2 a las 5 estrellas; true vale 1), perder un nivel no rompe la racha. { salva, usado }. `usado`
  // es lo que se guarda: el día de la primera vez (como siempre) o { dia, n } desde la segunda
  const usadasHoy = (usado, hoy) => (usado === hoy ? 1 : usado && usado.dia === hoy ? Number(usado.n) || 0 : 0);
  function racha(veces, rachaAhora, usado, hoy) {
    const n = usadasHoy(usado, hoy) + 1;
    if (!(rachaAhora > 0) || !queda(Number(veces), n - 1)) return Object.freeze({ salva: false, usado });
    return Object.freeze({ salva: true, usado: n === 1 ? hoy : Object.freeze({ dia: hoy, n }) });
  }
  // PESADILLA · la foto del tablero antes de un toque (para Marcha atrás) y la vuelta a ella
  const foto = T => Object.freeze({ up: Array.from(T.up), sol: [...T.sol], toques: T.toques, gratis: T.gratis, combo: T.combo, pops: T.pops, pista: T.pista });
  function vuelve(f) {
    if (!f) return error('sin_foto');
    return ok({ tablero: { up: Uint8Array.from(f.up), sol: new Set(f.sol), toques: f.toques, gratis: f.gratis, combo: f.combo, pops: f.pops, pista: f.sol.includes(f.pista) ? f.pista : null } });
  }
  // PESADILLA · Volteo: da la vuelta a la burbuja i sola. `resuelve(up)` da la solución que queda o null si ya no la tiene: entonces
  // no se puede (dejaría el nivel imposible)
  function voltea(up, mask, i, resuelve) {
    if (!mask[i]) return error('fuera');
    const n = Uint8Array.from(up); n[i] ^= 1;
    const sol = resuelve(n);
    if (!sol) return error('sin_solucion');
    return ok({ up: n, sol: new Set(sol), sube: !!n[i] });
  }
  // DUELOS · Despiste: la probabilidad de que el rival se equivoque, con lo que suma el equipo (nunca más de 1). Sin nada que sumar,
  // la de siempre tal cual
  function fallo(base, extra) {
    const e = Math.max(0, Number(extra) || 0);
    return e ? Math.min(1, Math.round(((Number(base) || 0) + e) * 1000) / 1000) : base;
  }
  // DUELOS · Pellizco: quitar la burbuja i antes de empezar (nunca la última que queda: el duelo se quedaría sin nada)
  const levantadas = (up, mask) => { let n = 0; for (let j = 0; j < up.length; j++) if (mask[j] && up[j]) n++; return n; };
  // ¿se puede quitar alguna? (con 5 estrellas se quitan dos: la segunda, solo si queda más de una)
  const puedeQuitar = (up, mask) => levantadas(up, mask) > 1;
  function quita(up, mask, i) {
    if (!mask[i] || !up[i]) return error('no_hay');
    if (!puedeQuitar(up, mask)) return error('ultima');
    const n = Uint8Array.from(up); n[i] = 0;
    return ok({ up: n });
  }
  return { suma, conHab, usos, usosDe, extra, queda, premio, estrellas, ticketsExtra, limpia, rescate, diaLocal, racha, foto, vuelve, voltea, fallo, puedeQuitar, quita };
})());

;
// Fans of Pop · HABILIDADES DE PESADILLA DE LA REGIÓN 2 (dominio; tarea 152, nodo B3c): las cuentas de la Bola de cristal (el mínimo de toques
// que faltan), el Descarte (burbujas que no hay que tocar), la Tirita (filas hundidas), la Repetición (el mejor intento) y la Vista previa
// (qué casillas cambian). Funciones puras: sin SAVE, reloj, azar, red ni dibujo; `cruz(n, mask, i)` (las casillas que cambian al tocar i)
// llega de fuera. Las usa js/comun/mundos/pesadilla-companeros.js. En Pesadilla tocar da la vuelta a la burbuja y a sus cuatro vecinas
// («Lights Out»): una solución es el conjunto de casillas que, tocadas una vez cada una, dejan todo hundido; si el tablero tiene «huecos
// de solución» (el núcleo), hay varias y la mínima es la de menos casillas de todas.
'use strict';
const PP_PES = Object.freeze((() => {
  const TOPE_NUCLEO = 14;   // hasta 2^14 soluciones se miran todas (en 6x6 como mucho 36 casillas: unos pocos milisegundos); más allá, solo la que ya hay
  const casillas = mask => [...mask.keys()].filter(i => mask[i]);
  // la matriz «tocar la columna c cambia la fila f» de las casillas de la forma (no tiene por qué ser simétrica: el damero de la Pesadilla del mundo 16)
  function matriz(n, mask, cruz, vars) {
    const idx = new Map(vars.map((v, k) => [v, k])), m = vars.map(() => new Uint8Array(vars.length));
    vars.forEach((i, c) => { for (const j of cruz(n, mask, i)) m[idx.get(j)][c] = 1; });
    return m;
  }
  // eliminación de Gauss en GF(2) en el sitio: deja la matriz escalonada y devuelve las columnas pivote
  function escalona(m) {
    const V = m.length, piv = []; let fila = 0;
    for (let c = 0; c < V && fila < V; c++) {
      let p = fila; while (p < V && !m[p][c]) p++;
      if (p === V) continue;
      [m[fila], m[p]] = [m[p], m[fila]];
      for (let r = 0; r < V; r++) if (r !== fila && m[r][c]) for (let k = c; k < V; k++) m[r][k] ^= m[fila][k];
      piv.push(c); fila++;
    }
    return piv;
  }
  // el NÚCLEO del tablero: los conjuntos de casillas que, tocados, no cambian nada (cada solución más uno de ellos es otra solución).
  // Devuelve una lista de Uint8Array (1 = esa casilla va en el conjunto)
  function nucleo(n, mask, cruz) {
    const vars = casillas(mask), m = matriz(n, mask, cruz, vars), piv = escalona(m);
    const libres = [...vars.keys()].filter(c => !piv.includes(c));
    return libres.map(f => { const b = new Uint8Array(n * n); b[vars[f]] = 1; piv.forEach((c, r) => { if (m[r][f]) b[vars[c]] = 1; }); return b; });
  }
  // las soluciones de un estado: dada UNA solución (`sol`, lista de casillas) y el núcleo, todas son sol XOR una combinación del núcleo.
  // Recorre las 2^k combinaciones con el código de Gray (cada paso cambia un solo vector) y devuelve las mínimas (Uint8Array)
  function minimas(N, sol, base) {
    const actual = new Uint8Array(N), cuenta = v => v.reduce((a, x) => a + x, 0);
    for (const i of sol) actual[i] = 1;
    let minimo = cuenta(actual), optimas = [Uint8Array.from(actual)];
    for (let g = 1; g < (1 << base.length); g++) {
      const b = base[31 - Math.clz32(g & -g)];
      for (let i = 0; i < N; i++) actual[i] ^= b[i];
      const c = cuenta(actual);
      if (c < minimo) { minimo = c; optimas = []; }
      if (c === minimo) optimas.push(Uint8Array.from(actual));
    }
    return optimas;
  }
  // { minimo, optima (una de las mínimas, lista), union (casillas que están en alguna mínima, Set) o null, exacto }. Con el núcleo demasiado
  // grande no se miran todas: el mínimo es solo una cota de arriba (`exacto` false)
  function analiza(n, sol, base) {
    if (base.length > TOPE_NUCLEO) return Object.freeze({ minimo: sol.length, optima: [...sol], union: null, exacto: false });
    const o = minimas(n * n, sol, base), lista = v => [...v.keys()].filter(i => v[i]);
    return Object.freeze({ minimo: lista(o[0]).length, optima: lista(o[0]), union: new Set(o.flatMap(lista)), exacto: true });
  }
  // DESCARTE: las casillas que NO hay que tocar. Con todas las mínimas a la vista, las que no están en ninguna; si el núcleo es demasiado grande
  // para mirarlas, solo las que no están en NINGUNA solución (ni la nuestra ni sus variantes: nunca se tacha una que otra solución necesite).
  // Primero las levantadas (las que dan ganas de tocar) y luego por orden; `cuantas` como mucho
  function descartables(n, mask, up, sol, base, a, cuantas) {
    const ocupada = a.exacto ? a.union : new Set([...sol, ...base.flatMap(b => [...b.keys()].filter(i => b[i]))]);
    const libres = casillas(mask).filter(i => !ocupada.has(i));
    libres.sort((x, y) => (up[y] ? 1 : 0) - (up[x] ? 1 : 0) || x - y);
    return libres.slice(0, Math.max(0, cuantas));
  }
  // las marcas del Descarte que siguen valiendo ahora (una burbuja que ya no es de descarte pierde su marca)
  const vigentes = (marcas, ahora) => marcas.filter(i => ahora.includes(i));
  // TIRITA: las filas que este toque ha hundido del todo (antes tenían alguna levantada, ahora ninguna); solo cuentan las que tienen burbujas
  function filasHundidas(n, mask, antes, despues) {
    const filas = [];
    for (let y = 0; y < n; y++) {
      let hay = false, antesAlgo = false, ahoraAlgo = false;
      for (let x = 0; x < n; x++) { const i = y * n + x; if (!mask[i]) continue; hay = true; if (antes[i]) antesAlgo = true; if (despues[i]) ahoraAlgo = true; }
      if (hay && antesAlgo && !ahoraAlgo) filas.push(y);
    }
    return filas;
  }
  // REPETICIÓN: las burbujas que quedan levantadas, el mejor de dos intentos ({ celdas: toques en orden, quedan }) y lo que se enseña de él.
  // El mejor es el que deja MENOS burbujas levantadas; con las mismas, el de menos toques; con lo mismo, el que ya estaba. Uno sin toques no cuenta
  const quedan = (up, mask) => { let q = 0; for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) q++; return q; };
  function mejorIntento(a, b) {
    const vale = x => x && x.celdas && x.celdas.length > 0;
    if (!vale(b)) return vale(a) ? a : null;
    if (!vale(a)) return b;
    if (b.quedan !== a.quedan) return b.quedan < a.quedan ? b : a;
    return b.celdas.length < a.celdas.length ? b : a;
  }
  // los toques de un intento que cuentan de verdad: una casilla tocada dos veces se queda como estaba, así que no se enseña (el orden, el de la primera vez)
  function netas(celdas) {
    const veces = new Map();
    for (const i of celdas) veces.set(i, (veces.get(i) || 0) + 1);
    return [...veces].filter(([, v]) => v % 2).map(([i]) => i);
  }
  // VISTA PREVIA: qué casillas cambiarían al tocar i y cómo: { i, sube } (sube: está hundida y se levantaría)
  const vista = (n, mask, up, i, cruz) => (mask[i] ? cruz(n, mask, i).map(j => Object.freeze({ i: j, sube: !up[j] })) : []);
  return { TOPE_NUCLEO, nucleo, analiza, descartables, vigentes, filasHundidas, quedan, mejorIntento, netas, vista };
})());

;
// Fans of Pop · HABILIDADES DE PESADILLA DE LA REGIÓN 3 (dominio; tarea 723): las cuentas del Arranque (los toques buenos de la primera fila), las Filas en verde
// (las que ya no necesitan más toques) y el Caliente o frío (su barrita). La Foto de la solución y Guardar partida no llevan cuentas propias: usan la solución
// mínima de PP_PES (js/comun/coleccion/habilidades-pesadilla.js) y la foto de PP_HAB (js/comun/coleccion/habilidades.js). Funciones puras: sin SAVE, reloj,
// azar, red ni dibujo. `optima` es la lista de casillas de la solución mínima (las que hay que tocar una vez cada una para dejar todo hundido).
'use strict';
const PP_PES_R3 = Object.freeze((() => {
  const CALOR = Object.freeze({ tope: 5, salida: 2 });   // la barrita del Caliente o frío: de 0 a 5 rayitas, empieza en 2
  // la primera fila del tablero con alguna casilla de la forma (-1 si no hay ninguna)
  function primeraFila(n, mask) {
    for (let i = 0; i < mask.length; i++) if (mask[i]) return Math.floor(i / n);
    return -1;
  }
  // Arranque: las casillas de la solución que están en la primera fila (sus toques serán gratis)
  function arranque(n, mask, optima) {
    const y = primeraFila(n, mask);
    return optima.filter(i => mask[i] && Math.floor(i / n) === y).sort((a, b) => a - b);
  }
  // Filas en verde: las filas con forma en las que la solución no tiene ninguna casilla (ya no hay que tocar nada en ellas)
  function filasVerdes(n, mask, optima) {
    const conToque = new Set(optima.map(i => Math.floor(i / n))), filas = [];
    for (let y = 0; y < n; y++) {
      const tieneForma = mask.slice(y * n, y * n + n).some(Boolean);
      if (tieneForma && !conToque.has(y)) filas.push(y);
    }
    return filas;
  }
  // Caliente o frío: tras un toque, con el mínimo de toques que faltaban antes y después; si te acercaste sube una rayita y si no, baja
  function calor(nivel, antes, despues) {
    const sube = despues < antes;
    const siguiente = Math.max(0, Math.min(CALOR.tope, nivel + (sube ? 1 : -1)));
    return Object.freeze({ nivel: siguiente, sube });
  }
  return { CALOR, primeraFila, arranque, filasVerdes, calor };
})());
if (typeof module !== 'undefined') module.exports = PP_PES_R3;

;
// Fans of Pop · MENOS PRESIÓN AL PERDER (dominio; tarea #186, Pepins 20-11-2026): las dos reglas que quitan presión al fallar. Funciones puras:
// sin SAVE, reloj, azar ni dibujo. Las usan js/comun/tienda/ofertas.js (el regalo de Lola tras varios fallos) y js/comun/tienda/monedero.js (la racha).
'use strict';
const PP_PRESION = Object.freeze((() => {
  // Lola regala una ayuda tras `minimo` fallos seguidos en el mismo nivel, una vez al día como mucho (`ultimoDia`: el día del último regalo)
  const regalaAtasco = (fallos, minimo, ultimoDia, hoy) => fallos >= minimo && ultimoDia !== hoy;
  // perder un corazón baja la racha un escalón en vez de borrarla (nunca por debajo de 0)
  const bajaRacha = racha => Math.max(0, (Number(racha) || 0) - 1);
  return { regalaAtasco, bajaRacha };
})());

;
// Fans of Pop · LO QUE ENSEÑAN EL ÁLBUM Y MI EQUIPO (aplicación pura; tarea #142, ADR 157): cómo se consigue cada compañero (frase en
// español con sus datos, para pasarla por tr()), cómo está cada carta y cada casilla de un equipo y si una página tiene premio por recoger.
// Sin SAVE, DOM ni dibujo: el estado de la colección entra como objeto (js/comun/coleccion/coleccion.js) y sale lo que hay que pintar. Lo pintan
// js/comun/coleccion/pantalla-album.js y js/comun/coleccion/pantalla-equipo.js.
'use strict';
const PP_COMP_VISTA = (() => {
  const C = PP_COMP, K = PP_COLE;
  // cómo se consigue: { texto, datos }; `datos.p` es el id de una página y `datos.m`, el índice de un mundo
  // (sus nombres se traducen aparte, al pegarlos)
  const VIAS = Object.freeze({
    serie: () => ({ texto: 'De serie' }),
    jardin: () => ({ texto: 'Llega al ganar al jefe del Jardín' }),
    rescate: (v, id) => { const r = rescateDe(id); return r ? { texto: 'Rescate: {m}, nivel {n}', datos: r } : { texto: 'Rescate en un nivel (solo la primera vez)' }; },
    cofre: () => ({ texto: 'Cofre de estrellas' }),
    pase: () => ({ texto: 'Pase de Pop' }),
    paseP: () => ({ texto: 'Pase premium (exclusivo)' }),
    feria: () => ({ texto: 'Feria del finde' }),
    duelos: v => ({ texto: 'Duelos: gana {n} a la máquina', datos: { n: v.n } }),
    jefes: v => ({ texto: 'Duelos: gana a {n} jefes', datos: { n: v.n } }),
    tienda: v => ({ texto: 'Tienda: {n} perlas', datos: { n: v.perlas } }),
    pagina: (v, id) => ({ texto: 'Premio por completar la página {p}', datos: { p: C.INFO[id].pag } }),
    jefe: () => ({ texto: 'Rescate: jefe de un mundo' }),
    evento: () => ({ texto: 'Premio del Mundo de Nieve' }),
    album: () => ({ texto: 'Premio por cobrar todas las páginas del álbum' }),
    // la pista de un escondido (ADR 199): `datos.m` es el índice de su mundo (su nombre se traduce aparte, al pegarlo)
    escondido: (v, id) => {
      const p = PP_ESC.pista(id);
      return { texto: p.momento === 'noche' ? 'Escondido: {m}, de noche' : 'Escondido: {m}, de día', datos: { m: p.mundo } };
    },
  });
  function via(id) {
    if (!K.existe(id)) return null;
    const v = C.INFO[id].via, f = VIAS[v.t];
    return f ? Object.freeze(f(v, id)) : null;
  }
  // la etiqueta corta de color bajo una carta que falta, en vez de «???» (Pepins, tarea 319): { tipo, texto, datos }. `tipo` da el color
  // («Finde» es la Feria del finde, que no se confunda con el mundo Feria; nivel rosa, arco arcoíris, pago dorado, duelo azul, otro turquesa). Un rescate dice su mundo y su nivel (`datos.m`, índice del
  // mundo, y `datos.n`, el nivel; PP_RESCATES de js/comun/partida/tablero.js); un escondido, su mundo (su momento lo dibuja la carta)
  const ETIQUETAS = Object.freeze({
    serie: ['otro', 'De serie'], cofre: ['otro', 'Cofre'], pase: ['pago', 'Pase'], paseP: ['pago', 'Pase'], feria: ['otro', 'Finde'],
    duelos: ['duelo', 'Duelos'], jefes: ['duelo', 'Duelos'], tienda: ['pago', 'Tienda'], pagina: ['otro', 'Premio'], album: ['otro', 'Premio'], evento: ['otro', 'Evento'], jefe: ['nivel', 'Jefe'], jardin: ['nivel', 'Jefe Jardín'],
  });
  function rescateDe(id) {
    for (let m = 0; m < PP_RESCATES.length; m++) {
      const k = PP_RESCATES[m].indexOf(id);
      if (k >= 0 && PP_MUNDOS[m] && PP_MUNDOS[m].amigos[k]) return { m, n: PP_MUNDOS[m].amigos[k] };
    }
    return null;
  }
  function etiqueta(id) {
    if (!K.existe(id)) return null;
    const v = C.INFO[id].via;
    if (v.t === 'escondido') return Object.freeze({ tipo: 'arco', texto: '{m}', datos: { m: PP_ESC.pista(id).mundo } });
    if (v.t === 'rescate') {
      const r = rescateDe(id);
      return Object.freeze(r ? { tipo: 'nivel', texto: '{m} {n}', datos: r } : { tipo: 'nivel', texto: 'Rescate' });
    }
    const e = ETIQUETAS[v.t];
    return e ? Object.freeze({ tipo: e[0], texto: e[1] }) : null;
  }
  // una carta del álbum: si lo tienes, sus estrellas y repetidos; su rareza y el modo en el que ayuda; si es dorado (5 estrellas) y,
  // si te falta (Pepins, 04-12-2026: todos, no solo los escondidos de ADR 199), que se enseña su silueta de verdad (`silueta`, si tiene dibujo; si no, el «?») con su
  // pista (`pista`: la frase de su vía) y, en un escondido (`escondido`), su momento
  function carta(e, id) {
    if (!K.existe(id)) return null;
    // un místico o el mítico que te falta (tarea 835) no va en silueta: se enseña dorado y un poco apagado, para que se vea lo que ganas (`premio`)
    const x = e.tiene[id], premio = !x && K.esMistico(id), esc = !x && PP_ESC.esEscondido(id), silueta = !x && !premio && !!(PP_SLIMES[id] || C.NUEVOS[id]);
    return Object.freeze({
      id, tiene: !!x, est: x ? x.est : 0, rep: x ? x.rep : 0, rar: C.INFO[id].rar, modo: K.modoDe(id), dorado: K.dorado(e, id),
      escondido: esc, silueta, premio, momento: esc ? PP_ESC.pista(id).momento : null, pista: silueta ? via(id) : null,
    });
  }
  // las estrellas de la ficha: llenas y vacías hasta el tope
  const estrellas = est => Object.freeze({ llenas: Math.max(0, Math.min(K.TOPE_EST, est)), vacias: K.TOPE_EST - Math.max(0, Math.min(K.TOPE_EST, est)) });
  // las casillas de un modo, hasta su tope: 'abierta' (con su compañero o null), 'siguiente' (con su precio) o 'cerrada'
  function casillas(e, m) {
    if (!K.MODOS.includes(m)) return [];
    const tope = Math.max(C.PRECIOS.casillas[m].tope, e.cas[m]), precio = K.precioCasilla(e, m), lista = [];
    for (let i = 0; i < tope; i++) {
      if (i < e.cas[m]) lista.push(Object.freeze({ tipo: 'abierta', id: e.eq[m][i] || null }));
      else if (i === e.cas[m] && precio.ok) lista.push(Object.freeze({ tipo: 'siguiente', monedas: precio.monedas, perlas: precio.perlas }));
      else lista.push(Object.freeze({ tipo: 'cerrada' }));
    }
    return lista;
  }
  // los tuyos que ayudan en un modo, en el orden del álbum
  const tuyosDe = (e, m) => C.IDS.filter(id => e.tiene[id] && K.sirveEn(id, m));
  // ¿hay premio de página por recoger? (o su mejora, si la cobraste con el premio de antes)
  function recoger(e, pid) {
    const p = K.progreso(e, pid);
    return p.ok && ((p.completa && !p.cobrada) || p.mejora);
  }
  // lo que le falta para la siguiente estrella: 'tope', 'sin_repetido' o el precio en monedas y repetidos
  function siguienteEstrella(e, id) {
    const c = K.costeEstrella(e, id), x = e.tiene[id];
    if (c.ok) return Object.freeze({ puede: true, monedas: c.monedas, repetidos: c.repetidos });
    // sin repetidos de sobra: cuántos pide la siguiente estrella, para decir «3/5»
    return Object.freeze({ puede: false, motivo: c.error, repetidos: x ? C.PRECIOS.repetidos[x.est - 1] || 0 : 0 });
  }
  return Object.freeze({ via, etiqueta, carta, estrellas, casillas, tuyosDe, recoger, siguienteEstrella });
})();

;
// Fans of Pop · EL CONSEJO DE LOLA AL PERDER UN NIVEL (regla de dominio pura; tarea 547 del tablero): cuenta los obstáculos del nivel y
// dice qué compañero del modo Niveles conviene poner, conseguir o subir de estrella. Sin SAVE, DOM, reloj ni azar: el estado de la colección,
// el fx actual de cada compañero (`fxDe`) y si puede subir de estrella (`pasa`) entran por parámetro; los pinta la pantalla de derrota.
// Usa PP_COMP (js/comun/coleccion/companeros-datos.js), PP_COLE (js/comun/coleccion/coleccion.js), PP_ESC (js/comun/coleccion/escondidos.js) y ppEsSuya (js/comun/mundos/regiones/aspas.js,
// el aspa de hielo cuenta como hielo) y ppVecinasTunel (js/comun/mundos/regiones/tunel.js, el túnel del Mundo Píxel): se cargan más tarde que este archivo, pero solo se leen al llamar a las funciones, nunca al cargar.
'use strict';
const PP_CONSEJO = (() => {
  // lo que ataca `prefiere` (PP_ESP): 1 hielo, 2 concha, 3 cohete, 4 burbujeante, 5 pétalo, 6 a 11 aspas y camaleones, 12 moneda (regiones 2 y 3), 13 planeta (región 4), 16 gigante (región 5)
  const TIPOS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16]);
  const AGUJERO = 'agujero';   // y las burbujas pegadas a un agujero gemelo (región 4, tarea 747): no es un tipo de casilla, se cuenta aparte
  const TUBO = 'tubo';   // y las que alcanzan otra por el túnel (región 3, Minerito; tarea 732): tampoco es un tipo de casilla; cada extremo suma 1, así que una línea de túnel ya cuenta 2 y en los mundos con túnel Minerito va primero (a propósito)
  const ORDEN = Object.freeze([...TIPOS, AGUJERO, TUBO]);
  const ordenRar = Object.freeze({ c: 0, r: 1, e: 2, l: 3 });
  const f = Object.freeze;
  // ¿tiene la casilla i un agujero gemelo a su lado (arriba, abajo, izquierda o derecha)? PP_DIRS y ppEsAgujero: js/comun/mundos/regiones/espacio.js
  const pegadaAgujero = (esp, n, i) => PP_DIRS.some(([dx, dy]) => {
    const x = (i % n) + dx, y = Math.floor(i / n) + dy;
    return x >= 0 && y >= 0 && x < n && y < n && ppEsAgujero(esp[y * n + x]);
  });
  // el tipo de la casilla i: el de su pieza o, si es una burbuja normal pegada a un agujero gemelo, AGUJERO; sin nada de eso, undefined
  function tipoDe(esp, n, i) {
    const t = TIPOS.find(x => ppEsSuya(esp[i], x));
    return t || (!esp[i] && pegadaAgujero(esp, n, i) ? AGUJERO : undefined);
  }
  // ¿es un extremo de túnel con otro al otro lado? (el aspa no: su dibujo revienta otra cosa; igual que ppSuyasDe en regiones/aspas.js)
  const esTubo = (esp, n, mask, i) => !(esp[i] >= PP_ESP.aspa && esp[i] <= PP_ESP.moneda) && ppVecinasTunel(n, mask, i).length > 0;
  // cuántas casillas de cada tipo (con `mask` verdadero); sin tablero, nada
  function obstaculos(esp, mask) {
    const r = {};
    if (!esp) return f(r);
    const n = Math.round(Math.sqrt(esp.length));
    const suma = t => { r[t] = (r[t] || 0) + 1; };
    for (let i = 0; i < esp.length; i++) {
      if (!(mask && mask[i])) continue;
      const t = tipoDe(esp, n, i);
      if (t) suma(t);
      if (esTubo(esp, n, mask, i)) suma(TUBO);
    }
    return f(r);
  }
  // lo que vale un compañero fuera de su obstáculo: lluvia (pops por salto), toques extra o rescate
  function ayuda(fx) {
    if (fx.salta) return 10 * fx.golpes / fx.salta;
    if (fx.extra) return 2 * fx.extra;
    return fx.rescate || 0;
  }
  const motivoGeneral = fx => (fx.salta ? 'lluvia' : fx.extra ? 'toques' : 'rescate');
  const idsN = () => PP_COMP.IDS.filter(id => PP_COLE.modoDe(id) === 'N');
  // los tipos con 2 o más casillas, del que más hay al que menos (empate: el número menor)
  function tiposVivos(obst) {
    return ORDEN.filter(t => (obst[t] || 0) >= 2).sort((a, b) => obst[b] - obst[a] || ORDEN.indexOf(a) - ORDEN.indexOf(b));
  }
  // `prefiere` puede ser un tipo o una lista de tipos (Tucán: aspas; Aprendiz: cohetes y pétalos)
  const atiende = (prefiere, tipo) => (Array.isArray(prefiere) ? prefiere.includes(tipo) : prefiere === tipo);
  const especialistas = (tipo, fxDe) => idsN().filter(id => atiende(fxDe(id).prefiere, tipo));
  const estrellasDe = (e, id) => e.tiene[id].est;
  function masEstrellas(e, ids) {
    return ids.reduce((mejor, id) => (mejor === null || estrellasDe(e, id) > estrellasDe(e, mejor) ? id : mejor), null);
  }
  // el de rareza más baja (empate: el primero de IDS), sin los escondidos que aún no tienes: el álbum no los enseña (ADR 199)
  function masComun(ids) {
    return ids.filter(id => !PP_ESC.esEscondido(id)).reduce((mejor, id) => (mejor === null || ordenRar[PP_COMP.INFO[id].rar] < ordenRar[PP_COMP.INFO[mejor].rar] ? id : mejor), null);
  }
  const hayHueco = e => e.eq.N.length < e.cas.N;
  // lo que cuesta quitar a un puesto: un especialista de un tipo que pide el nivel no se toca; el resto vale su ayuda
  function valorPuesto(id, fxDe, vivos) {
    const p = fxDe(id).prefiere;
    return p && vivos.some(t => atiende(p, t)) ? Infinity : ayuda(fxDe(id));
  }
  // el puesto de menos valor para este nivel (empate: el último del equipo); null si hay casilla libre
  function peorPuesto(e, fxDe, vivos) {
    if (hayHueco(e)) return null;
    let peor = null, vp = Infinity;
    for (const id of e.eq.N) {
      const v = valorPuesto(id, fxDe, vivos);
      if (peor === null || v <= vp) { peor = id; vp = v; }
    }
    return peor;
  }
  const poner = (id, motivo, fuera) => f({ tipo: 'poner', id, motivo, fuera });
  // paso 1: el especialista del tipo más abundante que aún no está puesto
  function paso1(e, vivos, fxDe) {
    for (const t of vivos) {
      const esp = especialistas(t, fxDe);
      if (esp.some(id => e.eq.N.includes(id))) continue;
      const mios = esp.filter(id => e.tiene[id]), fuera = peorPuesto(e, fxDe, vivos);
      if (fuera !== null && valorPuesto(fuera, fxDe, vivos) === Infinity) continue;   // el equipo lleno de especialistas que el nivel pide: no se quita a ninguno
      if (mios.length) return poner(masEstrellas(e, mios), t, fuera);
      const falta = masComun(esp);
      if (falta) return f({ tipo: 'conseguir', id: falta, motivo: t });
    }
    return null;
  }
  // paso 2: el mejor ayudante general que no está puesto, si mejora al peor puesto
  function paso2(e, vivos, fxDe) {
    let mejor = null, am = 0;
    for (const id of idsN()) {
      if (!e.tiene[id] || e.eq.N.includes(id)) continue;
      const a = ayuda(fxDe(id));
      if (a > am) { mejor = id; am = a; }
    }
    if (mejor === null) return null;
    const fuera = peorPuesto(e, fxDe, vivos);
    if (fuera !== null && am <= valorPuesto(fuera, fxDe, vivos)) return null;
    return poner(mejor, motivoGeneral(fxDe(mejor)), fuera);
  }
  // paso 3: subir de estrella a un especialista puesto (o, sin obstáculos, al puesto de más ayuda)
  function paso3(e, vivos, fxDe, pasa) {
    const ok = id => f({ tipo: 'estrellas', id });
    for (const t of vivos) {
      const id = especialistas(t, fxDe).find(x => e.eq.N.includes(x) && pasa(x));
      if (id) return f({ ...ok(id), motivo: t });
    }
    if (vivos.length) return null;
    const puestos = e.eq.N.filter(id => ayuda(fxDe(id)) > 0).sort((a, b) => ayuda(fxDe(b)) - ayuda(fxDe(a)));
    const id = puestos.find(pasa);
    return id ? f({ ...ok(id), motivo: motivoGeneral(fxDe(id)) }) : null;
  }
  // el consejo: un resultado { tipo: 'poner'|'conseguir'|'estrellas', id, motivo, fuera? } o null
  function elige({ e, obst, fxDe, pasa }) {
    const vivos = tiposVivos(obst || {});
    return paso1(e, vivos, fxDe) || paso2(e, vivos, fxDe) || paso3(e, vivos, fxDe, pasa || (() => false));
  }
  return f({ obstaculos, elige, ayuda });
})();

;
// Fans of Pop · LIBRO DE PERLAS (dominio; tarea #41, ADR 130): las reglas para llevar las perlas al servidor, donde son las gemas del
// monedero de 'pop'. Funciones puras: sin reloj, azar, SAVE, red ni dibujo.
// · Lo que se gana jugando (jefe, regalo, pase; pagina, al completar una página del álbum, tarea #142; seguidos, las metas de días seguidos del Regalo diario, tarea #383; agenda, los regalos de la agenda de Lola, tarea 823) y lo que se gasta (ayuda, seguir, vidas, hueco, infinitas; mundo, al saltar un jefe, tarea #95; crea, los tableros XL y los huecos de «Crea tu nivel», tareas 986 y 988) viaja como un movimiento
//   { motivo, clave, gemas } para `anotar` (servidor/09): los motivos son los de la fila 'pop' de tablas_juego (herramientas/pop/pop_datos.js).
// · Las perlas DE PRUEBA (panel DEV y compras de prueba, solo en la alfa y en desarrollo) no existen en el servidor: se llevan aparte y
//   son las primeras que se gastan, así el servidor nunca recibe un gasto de perlas que no tiene.
// · El saldo que se pinta: lo que dice el servidor, más lo que aún no se le ha podido mandar, más las de prueba.
// Los errores son resultados con nombre: cantidad, motivo, clave.
'use strict';
const PP_LIBRO = Object.freeze((() => {
  const GANAR = Object.freeze(['jefe', 'regalo', 'pase', 'pagina', 'seguidos', 'agenda']);
  const GASTAR = Object.freeze(['ayuda', 'seguir', 'vidas', 'hueco', 'infinitas', 'mundo', 'reto', 'crea']);
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const entero = n => (Number.isInteger(n) && n > 0 ? n : 0);
  // un movimiento para el servidor: `perlas` positivo es ganar, negativo es gastar
  function mov(motivo, perlas, clave) {
    if (!Number.isInteger(perlas) || perlas === 0) return error('cantidad');
    if (!(perlas > 0 ? GANAR : GASTAR).includes(motivo)) return error('motivo');
    if (typeof clave !== 'string' || !clave || clave.length > 80) return error('clave');
    return ok({ mov: Object.freeze({ motivo, clave, gemas: perlas }) });
  }
  // un gasto: cuánto sale de las de prueba (primero) y cuánto del servidor
  function reparte(gasto, prueba) {
    const g = entero(gasto), dePrueba = Math.min(g, entero(prueba));
    return Object.freeze({ dePrueba, delServidor: g - dePrueba });
  }
  const pendiente = cola => (Array.isArray(cola) ? cola : []).reduce((a, m) => a + (m && Number.isInteger(m.gemas) ? m.gemas : 0), 0);
  // las que el servidor tendrá cuando reciba lo pendiente: con ellas se compra el perfil (las de prueba no cuentan)
  const deVerdad = (servidor, cola) => Math.max(0, (Number.isFinite(servidor) ? Math.floor(servidor) : 0) + pendiente(cola));
  // el saldo que se pinta en el juego
  const saldo = (servidor, cola, prueba) => deVerdad(servidor, cola) + entero(prueba);
  return { GANAR, GASTAR, mov, reparte, pendiente, deVerdad, saldo };
})());
if (typeof module !== 'undefined') module.exports = PP_LIBRO;

;
// Fans of Pop · PERLAS Y PERFIL EN EL SERVIDOR (aplicación; tarea #41, ADR 130): los casos de uso que juntan la partida del móvil con el
// monedero de 'pop' del servidor. Las reglas están en js/comun/tienda/perlas-libro.js y js/comun/coleccion/perfil.js; aquí solo se ordena quién habla con quién.
// · arranca(): con cuenta y red, abre el monedero la primera vez (pop_monedero trae las perlas del móvil, hasta 300) y después pide el saldo.
// · mueve(perlas, motivo, clave): TODA perla que entra o sale del juego pasa por aquí (ppPerlas). Cambia la copia del móvil al momento y, si
//   el monedero está abierto, apunta el movimiento en una cola (core/js/sistema/cola.js) que se manda a `anotar` cuando hay red.
// · compra(artículo, precio): una cosa del perfil con comprar_fijo. Sin cuenta no se compra (salvo las compras de prueba del panel DEV).
// · apuntaPrueba(reclamo): una compra de prueba con euros de las ofertas de apoyo (tarea 415): apunta su reclamo solo en este móvil.
// · pon(perfil): guarda lo puesto en el móvil y, con cuenta, en el servidor (pop_poner), que comprueba que se tiene.
// · regala(n): las perlas del panel DEV. Con cuenta de probador (rol alfa, tarea #120, ADR 146) y el monedero abierto las suma el servidor
//   (PROBADOR.regalo) y son de verdad; si no, son de prueba, como siempre. alRegalo(estado) aplica lo que devuelve (gancho 'probador-regalo').
// · olvida(): tras resetear los recursos de la cuenta en el servidor (gancho 'probador-reseteo'), vacía la copia de este móvil.
// Sin globales ni DOM: todo entra por puertos. cuenta (como CUENTA, o null), save() (la partida), guarda(), cola (como COLA),
// enLinea(), pruebas() (¿compras de prueba encendidas?), alCambiar() (repintar), sello() (un texto distinto cada vez) y
// probador (como PROBADOR de core, o null: puede() y regalo(n)).
// Lo guarda en save().srv: { usuario, abierto, gemas, cola, prueba, n, reclamos, reclamosPrueba, puesto }.
// Los errores son resultados con nombre: sin_cuenta, sin_red, faltan_perlas, tienda_cerrada, no_existe, no_lo_tienes, servidor; los de
// regala(), los de PROBADOR (sin_monedero, sin_funcion…) y `datos`.
'use strict';
const PP_PERLAS = {};
PP_PERLAS.crea = ({ cuenta, save, guarda, cola, enLinea = () => true, pruebas = () => false, alCambiar = () => {}, sello = () => Date.now().toString(36), probador = null }) => {
  const NUEVO = () => ({ usuario: '', abierto: false, gemas: 0, cola: [], prueba: 0, n: 0, reclamos: [], reclamosPrueba: [], puesto: '' });
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  function S() {
    const s = save();
    if (!s.srv || typeof s.srv !== 'object' || !Array.isArray(s.srv.cola)) s.srv = NUEVO();
    return s.srv;
  }
  const conectado = () => !!(cuenta && cuenta.activa && cuenta.usuario);
  const listo = () => conectado() && S().abierto && S().usuario === cuenta.usuario;
  // lo comprado que guarda el móvil: lo del perfil y, desde la tarea #142, los compañeros del álbum ('fijo:companero:<id>') y, desde la
  // tarea 415, el derecho 'sin-anuncios' (ADR 401; el servidor lo apunta en los reclamos de 'pop' como en Paperwork)
  const esPerfil = c => typeof c === 'string' && (c.startsWith('fijo:perfil:') || c.startsWith('fijo:companero:') || c.startsWith('fijo:casa:') || c === 'sin-anuncios');
  const avisa = e => console.warn('Pop: el servidor de perlas no responde', e);
  // un fallo que no se arregla reintentando (lo rechaza el servidor); sin red o con el servidor caído se reintenta
  const definitivo = e => { const n = e && e.estado; return n >= 400 && n < 500 && n !== 401 && n !== 408 && n !== 429; };
  const CONOCIDOS = ['faltan_gemas', 'ya_lo_tienes', 'tienda_cerrada', 'no_existe', 'no_lo_tienes', 'sin_monedero', 'sin_sesion'];
  function nombreError(e) {
    const m = String((e && e.message) || e), k = CONOCIDOS.find(x => m.includes(x));
    if (k) return k === 'faltan_gemas' ? 'faltan_perlas' : k;
    return definitivo(e) ? 'servidor' : 'sin_red';
  }
  // el saldo que dice el servidor (y lo comprado del perfil) pasa a la copia del móvil
  function aplica(e) {
    if (!e || typeof e.gemas !== 'number') return;
    const s = S();
    s.gemas = e.gemas;
    if (Array.isArray(e.reclamos)) s.reclamos = e.reclamos.filter(esPerfil);
    save().perlas = PP_LIBRO.saldo(s.gemas, s.cola, s.prueba);
    guarda(); alCambiar();
  }
  let ultimo = null;   // lo último que ha contestado `anotar`: se aplica cuando la cola deja de mandar
  const C = cola.crea({
    lista: () => S().cola, guarda, definitivo,
    envia: async m => { ultimo = await cuenta.rpc('anotar', { p_juego: 'pop', p_movs: [m] }); },
  });
  // manda lo pendiente; true si no queda nada por mandar
  async function manda() {
    if (!listo() || !enLinea()) return false;
    const vacia = await C.envia();
    if (ultimo) { aplica(ultimo); ultimo = null; }
    return vacia;
  }
  async function abre() {
    const u = cuenta.usuario, s = S();
    if (s.usuario !== u) Object.assign(s, NUEVO(), { usuario: u, reclamosPrueba: s.reclamosPrueba || [] });   // otra cuenta: su libro empieza limpio
    const e = await cuenta.rpc('pop_monedero', { p_perlas: Math.max(0, Math.floor(save().perlas || 0)) });
    if (cuenta.usuario !== u) return;
    s.abierto = true; s.prueba = 0; s.cola.length = 0;   // desde aquí manda el servidor: lo del móvil ya se ha traído (hasta el tope)
    aplica(e);
  }
  async function refresca() {
    if (!await manda()) return;
    aplica(await cuenta.rpc('estado', { p_juego: 'pop' }));
  }
  // la insignia Fundador (tarea 415) la pone el servidor según la compra; no es algo que uno se ponga, así que no se guarda en lo puesto
  const sinInsignia = p => { if (!p || !p.insignia) return p; const { insignia, ...resto } = p; return Object.keys(resto).length ? resto : null; };
  // lo puesto: si este móvil no tiene nada, se trae lo del servidor; si tiene algo sin subir, se sube
  async function igualaPuesto() {
    const sv = save(), s = S();
    if (!sv.perfil) { const p = sinInsignia(await cuenta.rpc('pop_perfil_de', { p_usuario: cuenta.usuario })); if (p) { sv.perfil = p; s.puesto = JSON.stringify(p); guarda(); alCambiar(); } return; }
    if (s.puesto !== JSON.stringify(sv.perfil)) await pon(sv.perfil);
  }
  let arrancando = null;
  function arranca() {
    if (!conectado() || !enLinea()) return Promise.resolve(false);
    if (!arrancando) arrancando = (async () => { if (listo()) await refresca(); else await abre(); await igualaPuesto(); return true; })()
      .catch(e => { avisa(e); return false; }).finally(() => { arrancando = null; });
    return arrancando;
  }
  // apunta en el libro un movimiento ya hecho en la copia del móvil
  function apunta(delta, motivo, clave) {
    const s = S();
    let alServidor = delta;
    if (delta < 0) { const r = PP_LIBRO.reparte(-delta, s.prueba); s.prueba -= r.dePrueba; alServidor = -r.delServidor; }
    if (!alServidor) return;
    const m = PP_LIBRO.mov(motivo, alServidor, clave || `${motivo}:${sello()}:${++s.n}`);
    if (m.ok) { s.cola.push(m.mov); manda().catch(avisa); return; }
    if (delta > 0) s.prueba += delta;   // lo que no gana jugando (panel DEV, compras de prueba) no existe en el servidor
    else console.warn('Pop: gasto de perlas sin motivo del servidor', motivo, delta);
  }
  // sumar (perlas > 0) o gastar (perlas < 0); false si no llegan para gastar
  function mueve(perlas, motivo, clave) {
    const sv = save(), antes = Math.max(0, Math.floor(sv.perlas || 0));
    if (!Number.isInteger(perlas) || perlas === 0 || (perlas < 0 && antes < -perlas)) return false;
    sv.perlas = antes + perlas;
    if (listo()) apunta(perlas, motivo, clave);
    guarda(); alCambiar();
    return true;
  }
  const comprados = () => { const s = S(); return [...s.reclamos, ...(pruebas() ? s.reclamosPrueba || [] : [])]; };
  // las perlas con las que se puede comprar el perfil: las del servidor (las de prueba solo valen en las compras de prueba)
  const paraPerfil = () => { const s = S(); return listo() ? PP_LIBRO.deVerdad(s.gemas, s.cola) : pruebas() ? Math.max(0, save().perlas || 0) : 0; };
  const puedeComprar = () => (listo() && enLinea()) || (!listo() && pruebas());
  function compraDePrueba(articulo, precio) {
    if (!pruebas()) return error('sin_cuenta');
    if (!mueve(-precio, null)) return error('faltan_perlas');
    const s = S(); s.reclamosPrueba = [...new Set([...(s.reclamosPrueba || []), 'fijo:' + articulo])];
    guarda(); alCambiar();
    return ok({ prueba: true });
  }
  // una compra de prueba con euros (panel DEV, tarea 415): el reclamo que daría el servidor ('sin-anuncios', 'fijo:perfil:pegatina:cafe'…), solo en esta copia
  function apuntaPrueba(reclamo) {
    if (!pruebas() || typeof reclamo !== 'string') return false;
    const s = S(); s.reclamosPrueba = [...new Set([...(s.reclamosPrueba || []), reclamo])];
    guarda(); alCambiar();
    return true;
  }
  async function compra(articulo, precio) {
    if (!listo()) return compraDePrueba(articulo, precio);
    if (!enLinea()) return error('sin_red');
    const s = S(), tuyo = () => { if (!s.reclamos.includes('fijo:' + articulo)) s.reclamos.push('fijo:' + articulo); };
    try {
      await manda();
      const r = await cuenta.rpc('comprar_fijo', { p_juego: 'pop', p_articulo: articulo, p_clave: ('c:' + articulo).slice(0, 80) });   // la misma clave al reintentar: no se cobra dos veces
      tuyo(); aplica({ gemas: r.gemas });
      return ok({});
    } catch (e) {
      const n = nombreError(e);
      if (n !== 'ya_lo_tienes') return error(n);
      tuyo(); guarda(); alCambiar();   // ya era tuyo (comprado en otro móvil): no es un fallo
      return ok({});
    }
  }
  async function pon(perfil) {
    const sv = save(), s = S();
    sv.perfil = perfil; guarda(); alCambiar();
    if (!listo() || !enLinea()) return ok({ local: true });
    try { await cuenta.rpc('pop_poner', { p_perfil: perfil }); s.puesto = JSON.stringify(perfil); guarda(); return ok({}); }
    catch (e) { return error(nombreError(e)); }
  }
  // ---------- cuenta de probador (rol alfa, ADR 146) ----------
  // ¿las perlas del panel DEV las suma el servidor? Con cuenta de probador y el monedero abierto; si no, son de prueba
  const deVerdad = () => !!(probador && probador.puede() && listo());
  // lo que devuelve el servidor tras un regalo pasa a la copia del móvil; false si aquí no manda el servidor (flag cerrado o monedero sin abrir)
  function alRegalo(e) {
    if (!listo() || !e || typeof e.gemas !== 'number') return false;
    ultimo = null; aplica(e);   // una respuesta de `anotar` que estuviera esperando es anterior al regalo: no puede pisarlo
    if (S().cola.length) refresca().catch(avisa);   // y si algo sigue saliendo, al acabar se vuelve a pedir el saldo
    return true;
  }
  // las perlas del panel DEV. Si el servidor falla no se suma nada, tampoco de prueba
  async function regala(n) {
    if (!Number.isInteger(n) || n < 1) return error('datos');
    if (!deVerdad()) { mueve(n, null); return ok({ prueba: true }); }
    await manda();   // lo pendiente, antes: la respuesta de `anotar` no puede llegar después y pisar el saldo del regalo
    const r = await probador.regalo(n);   // el estado lo aplica el gancho 'probador-regalo' (alRegalo)
    return r.ok ? ok({ prueba: false }) : error(r.error);
  }
  // los recursos de la cuenta se han reseteado en el servidor: fuera las perlas de aquí (las de prueba también), lo pendiente de mandar, lo
  // comprado y lo puesto. El monedero sigue abierto: al recargar se pide el saldo y manda el servidor
  function olvida() {
    const s = S(), sv = save();
    C.olvida(); ultimo = null;
    Object.assign(s, NUEVO(), { usuario: s.usuario, abierto: s.abierto });
    sv.perlas = 0; delete sv.perfil;
    guarda();
  }
  return { arranca, mueve, compra, apuntaPrueba, pon, comprados, paraPerfil, puedeComprar, listo, conectado, deVerdad, regala, alRegalo, olvida };
};
if (typeof module !== 'undefined') module.exports = PP_PERLAS;

;
// Fans of Pop · RESETEO DE UNA CUENTA DE PROBADOR (dominio; tarea #120, ADR 146): qué cambia en la partida de este móvil cuando la cuenta
// se resetea en el servidor (servidor/162), para que al recargar no vuelva nada de lo de antes. Funciones puras: sin SAVE, red ni dibujo.
// · recursos: lo que se tiene y lo comprado. Monedas, corazones (y el bote de amigos), huecos, ayudas, bandejas, hucha, corazones infinitos (y los de probador, que el servidor vuelve a decir al arrancar), los packs ya
//   comprados, el pase premium y «Crea tu nivel» (XL y huecos, con sus dibujos). Las perlas, lo comprado del perfil y lo puesto los vacía PP_PERLAS.olvida (js/comun/tienda/perlas-servidor.js).
// · progreso: el camino a medias, los niveles y sus estrellas, los amigos rescatados, los tutoriales vistos, Memoria, la racha, el pase, los primeros pasos y los mundos presentados (tarea #272)
//   (la partida vuelve a ser nueva: tarea #140).
// · todo: las dos cosas.
// No se tocan los duelos (el servidor tampoco: ni puntos ni PvP), el volumen y demás opciones, ni los cupos del día (regalo y anuncios).
// Los errores son resultados con nombre: que.
'use strict';
const PP_RESETEO = Object.freeze((() => {
  const QUE = Object.freeze(['recursos', 'progreso', 'todo']);
  const RECURSOS = Object.freeze(['monedas', 'vidas', 'vidaT', 'huecos', 'ayudas', 'bandejas', 'bandeja', 'hucha', 'infinitas', 'infinitasProbador', 'infinitasResto', 'compras', 'bote', 'crea']);
  const PROGRESO = Object.freeze(['record', 'victorias', 'partidas', 'vistos', 'estrellas', 'tuto', 'run', 'mejor', 'cofres', 'dentro', 'memoria', 'fallos', 'racha', 'pase', 'primeros', 'estrenos', 'cole', 'mundos', 'excursion', 'traje', 'casita']);
  const QUITA_PROGRESO = Object.freeze(['marcasSubidas', 'amigosFoto', 'agenda', 'agendaRegalos', 'invita', 'premiosMundo']);   // las marcas del ranking ya subidas (el servidor las ha puesto a cero), la foto de por dónde iban tus amigos (tarea 384), las páginas nuevas de la agenda de Lola (tarea 588), sus regalos recogidos (tarea 823) y si entraste invitado (tarea 756: el servidor borra la invitación) y los premios de perfil ya ganados en la región 6 (tarea 744)
  // `nueva`: una partida recién creada (PP_NUEVA()); `partida`: la de ahora (solo se lee). Devuelve qué campos poner y cuáles quitar
  function cambios(que, nueva, partida) {
    if (!QUE.includes(que) || !nueva || typeof nueva !== 'object') return Object.freeze({ ok: false, error: 'que' });
    const recursos = que !== 'progreso', progreso = que !== 'recursos', pon = {};
    for (const k of [...(recursos ? RECURSOS : []), ...(progreso ? PROGRESO : [])]) pon[k] = nueva[k];
    const pase = partida && partida.pase;
    if (recursos && !progreso && pase && typeof pase === 'object') pon.pase = { ...pase, premium: false };   // el pase sigue; lo comprado, no
    return Object.freeze({ ok: true, recursos, progreso, pon: Object.freeze(pon), quita: progreso ? QUITA_PROGRESO : Object.freeze([]) });
  }
  return { QUE, RECURSOS, PROGRESO, cambios };
})());
if (typeof module !== 'undefined') module.exports = PP_RESETEO;

;
// Fans of Pop · REGLAS DE LAS OFERTAS DE APOYO (dominio puro; tarea 415, ADR 401). Sin SAVE, reloj, azar, DOM ni textos: entran datos simples
// (la fecha de hoy como texto AAAA-MM-DD, lo que tiene el jugador, el flag…) y salen sí o no y cifras. Reglas:
// · Solo adultos y solo con el flag abierto: un menor (ppVentaCerrada) o el flag cerrado no ven ninguna de las cuatro.
// · Pack Fundador: una vez; no sale si ya se tiene (su bandeja) ni pasada la fecha de fin (`hasta`, ISO; null = sin fecha: «mientras dure el lanzamiento»).
// · Sin anuncios: no sale si ya se tiene el derecho ni donde Pop no enseña anuncios.
// · Invita a un café: siempre (se repite cuantas veces se quiera).
// · Con el derecho `sin-anuncios`, el botón de un anuncio da su premio al momento (`directo`); los topes del día los lleva quien llama.
// Las pantallas y la compra están en js/comun/tienda/apoyo-juego.js.
'use strict';
const PP_APOYO_R = Object.freeze((() => {
  const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
  // una fecha ISO válida como { dia, mes (0 a 11) }; null si no lo es
  function fecha(iso) {
    const m = ISO.exec(String(iso));
    if (!m) return null;
    const mes = Number(m[2]) - 1, dia = Number(m[3]);
    return mes >= 0 && mes < 12 && dia >= 1 && dia <= 31 ? { dia, mes } : null;
  }
  // ¿aún se vende? Sin fecha (o una que no se entiende) no caduca; con ella se vende hasta ese día incluido
  const vigente = (hasta, hoy) => !fecha(hasta) || String(hoy) <= String(hasta);
  // lo que dice la ventana del Fundador: { tipo: 'lanzamiento' } o { tipo: 'hasta', dia, mes }
  function aviso(hasta) {
    const f = fecha(hasta);
    return f ? { tipo: 'hasta', dia: f.dia, mes: f.mes } : { tipo: 'lanzamiento' };
  }
  const abierto = e => !!(e && e.abierto && !e.menor);
  const fundadorVisible = e => abierto(e) && !e.tiene && vigente(e.hasta, e.hoy);
  const sinAnunciosVisible = e => abierto(e) && !e.tiene && !!e.hayAnuncios;
  const cafeVisible = e => abierto(e);
  // con el derecho el anuncio no se ve: el premio llega al momento
  const directo = tiene => !!tiene;
  // el texto de un botón de anuncio: el de siempre o, con el derecho, el de «GRATIS»
  const texto = (tiene, conAnuncio, gratis) => (directo(tiene) ? gratis : conAnuncio);
  // la insignia «Fundador» es de quien tiene la bandeja Fundador
  const insignia = (bandejaFundador, bandejas) => !!bandejaFundador && !!bandejas && bandejas[bandejaFundador] === true;
  return { fecha, vigente, aviso, fundadorVisible, sinAnunciosVisible, cafeVisible, directo, texto, insignia };
})());
if (typeof module !== 'undefined') module.exports = PP_APOYO_R;

;
// Fans of Pop · REGLAS DE LA TARJETA DE 30 DÍAS (dominio puro; tarea 971, ADR 458). Sin SAVE, reloj, azar, DOM ni textos. Los días y las
// perlas pendientes los cuenta el servidor (pop_tarjeta, servidor/344); aquí se lee lo que contesta y se decide qué se enseña.
// · lee(t): la tarjeta del servidor, limpia { dia, dias, alDia, pendientes, comprable }, o null si no hay o llega mal escrita.
// · vieja(sabe, usuario, hoy): hay que volver a preguntar (nunca se preguntó, era de otra cuenta o de otro día).
// · total(cfg): todas las perlas que da una tarjeta.
// · quedan(t): los días de la tarjeta activa que faltan, contando hoy.
// · tachados(t): hasta qué día del calendario está todo cobrado o perdido; sin tarjeta, ninguno.
// · casilla(t, d): cómo sale el día d: 'cobrado' (tachado), 'perdido' (borde de rayitas) o ''.
// · enTienda(e): 'comprar', 'activa' o null (no sale). Solo adultos y con la tarjeta abierta. `sabido` es que el servidor ha contestado
//   (sin cuenta se puede comprar igual: al pulsar se pide la cuenta); con cuenta y sin respuesta no sale, para no vender dos veces.
// · avisa(t, vista, hoy): la ventana diaria sale sola si hay perlas pendientes y hoy no ha salido aún.
'use strict';
const PP_TARJETA_R = Object.freeze((() => {
  const entero = (n, min) => Number.isInteger(n) && n >= min;
  function lee(t) {
    if (!t || typeof t !== 'object' || !entero(t.dia, 1) || !entero(t.dias, t.dia) || !entero(t.al_dia, 1) || !entero(t.pendientes, 0)) return null;
    const perdidos = Object.freeze(Array.isArray(t.perdidos) ? t.perdidos.filter(d => entero(d, 1)) : []);   // un servidor sin el 346 no los manda
    return Object.freeze({ dia: t.dia, dias: t.dias, alDia: t.al_dia, pendientes: t.pendientes, comprable: t.comprable === true, perdidos });
  }
  const vieja = (sabe, usuario, hoy) => !!usuario && (!sabe || sabe.usuario !== usuario || sabe.hoy !== hoy);
  // días que faltan para poder comprar otra, contando hoy (el servidor no vende mientras dura); acabada o sin tarjeta, ninguno
  const quedan = t => (t && !t.comprable ? t.dias - t.dia + 1 : 0);
  const total = cfg => cfg.perlas + cfg.alDia * cfg.dias;
  // los días ya cobrados, que salen tachados en el calendario: los que han pasado menos los que quedan por recoger
  const tachados = t => (t ? Math.max(0, t.dia - Math.ceil(t.pendientes / t.alDia)) : 0);
  // cómo sale el día `d` del calendario: 'perdido' (ya no se cobra), 'cobrado' (tachado) o '' (por cobrar o por llegar)
  function casilla(t, d) {
    if (t && t.perdidos && t.perdidos.includes(d)) return 'perdido';
    return d <= tachados(t) ? 'cobrado' : '';
  }
  function enTienda({ abierta, menor, conCuenta, sabido, tarjeta }) {
    if (!abierta || menor || (conCuenta && !sabido)) return null;
    // acabada y con perlas por recoger: primero se recogen
    return tarjeta && (!tarjeta.comprable || tarjeta.pendientes > 0) ? 'activa' : 'comprar';
  }
  const avisa = (t, vista, hoy) => !!t && t.pendientes > 0 && vista !== hoy;
  return { lee, vieja, total, quedan, tachados, casilla, enTienda, avisa };
})());
if (typeof module !== 'undefined') module.exports = PP_TARJETA_R;

;
// Fans of Pop · CATÁLOGO DEL PERFIL DE JUGADOR (tarea #41, ADR 130): qué se puede elegir para lucir en el VS. Solo datos.
// Los precios en perlas por tipo están en PP_CFG.perfil (js/comun/partida/ajustes.js); las reglas, en js/comun/coleccion/perfil.js; el dibujo, en js/comun/coleccion/pintar-perfil.js.
// `serie: true` = viene gratis con el juego (Pepins, 17-11-2026: Lola, un marco sencillo, una frase, un título, una pegatina y el fondo
// del Jardín; el efecto y la entrada normales). Los personajes son los amigos rescatables (PP_SLIME_IDS): gratis si ya lo rescataste.
// Arte de Yoshi (nodo n11, elegido por Pepins el 19-11-2026; recortes de herramientas/comfyui/pop/preparar_perfil.py): `img` de un marco es el adorno
// de sus esquinas (pf-*; el borde lo pinta el juego y `adorno` es el de repuesto dibujado por código), las pegatinas son pegatinas de verdad (pg-*) y
// `img` de una entrada es lo que acompaña al panel al llegar (en-*). Los efectos de pop siguen por código: esperan a la tarea #110.
'use strict';
// los premios del pasaporte (tarea #152, A12; js/comun/retos/retos-datos.js): `logro` es el de la región entera y `pasaporte` dice de dónde
// sale; para todos desde el 05-12-2026 (tarea 624), como los retos. Su marco lleva en las esquinas un sello de su región
const PP_PERFIL_CAT = Object.freeze({
  marco: [
    { id: 'sencillo', nombre: 'Sencillo', colores: ['#ffffff', '#ffd1ec'], serie: true },
    { id: 'flores', nombre: 'Flores', colores: ['#ffe3f1', '#ff8cc6'], adorno: 'flor', img: 'pf-flor' },
    { id: 'corazones', nombre: 'Corazones', colores: ['#ffd9e2', '#ff5d8f'], adorno: 'corazon', img: 'pf-corazon' },
    { id: 'estrellas', nombre: 'Estrellas', colores: ['#fff4c4', '#ffc22e'], adorno: 'estrella', img: 'pf-estrella' },
    { id: 'menta', nombre: 'Menta', colores: ['#d9fff0', '#3fcf98'], adorno: 'punto', img: 'pf-menta' },
    { id: 'arcoiris', nombre: 'Arcoíris', colores: ['#ff8a8a', '#ffd166', '#7be0a0', '#7ec8ff', '#ff9ad5'], adorno: 'arcoiris', img: 'pf-arcoiris' },
    { id: 'perlas', nombre: 'Perlas', colores: ['#fff8fc', '#e8c9ff'], adorno: 'perla', img: 'pf-perla' },
    // el de la raid (tarea 448): no se vende; es tuyo al cobrar una raid con 1.000 pops o más. El servidor lo apunta como 'raid-<semana>'
    // (`pref`: todos los que empiezan así son este) y en sus esquinas va el jefe CEO, el dibujo del juego
    { id: 'dulce-hogar', nombre: 'Dulce Hogar', colores: ['#ffe3f1', '#ff8cc6', '#ffd166'], adorno: 'corazon', img: 'f-mariposa', logro: 'pasaporte-r1', pasaporte: 1 },
    // el de la región 2 lleva en las esquinas el arcoíris del camino del Prado (cm-prado-adorno-1): por eso ese dibujo del camino está también en PP_IMG_PERFIL
    { id: 'valle', nombre: 'Valle Arcoíris', colores: ['#ff8a8a', '#ffd166', '#7be0a0', '#7ec8ff', '#ff9ad5'], adorno: 'arcoiris', img: 'cm-prado-adorno-1', logro: 'pasaporte-r2', pasaporte: 2 },
    // el del Mundo Píxel (tarea 717; para todos desde la tarea 621)
    { id: 'pixel', nombre: 'Mundo Píxel', colores: ['#7ec8ff', '#3fcf98', '#ffd166'], adorno: 'estrella', logro: 'pasaporte-r3', pasaporte: 3 },
    // el del Espacio Profundo (tarea 753; estrellas con los colores del espacio, elegido por Pepins): `alfa` hasta que la región se abra (755)
    { id: 'espacio-profundo', nombre: 'Espacio Profundo', colores: ['#7ec8ff', '#ff6fae', '#3fcf98'], adorno: 'estrella', logro: 'pasaporte-r4', pasaporte: 4, alfa: true },
    { id: 'estaciones', nombre: 'Las Estaciones', colores: ['#ffb347', '#ff8fc8', '#7be0a0', '#7ec8ff'], adorno: 'estrella', logro: 'pasaporte-r5', pasaporte: 5, alfa: true },
    { id: 'mundo-fans', nombre: 'Mundo Fans Of', colores: ['#ff6fae', '#ffd166', '#3fcf98', '#7a6bff'], adorno: 'corazon', logro: 'pasaporte-r6', pasaporte: 6, alfa: true },
    // los de la región 6 (tarea 744): uno por mundo, al ganar su jefe en pesadilla (premios-mundo.js; `mundo`: su etiqueta y su aviso en el perfil)
    { id: 'jefe-colados', nombre: 'Andén nocturno', colores: ['#2f3f8f', '#7ec8ff', '#ffd166'], adorno: 'punto', logro: 'pes-51', mundo: 51, alfa: true },
    { id: 'jefe-archivo', nombre: 'Carpeta sellada', colores: ['#f5d9a8', '#c98a5a', '#e0533f'], adorno: 'punto', logro: 'pes-52', mundo: 52, alfa: true },
    { id: 'jefe-chatarra', nombre: 'Imán espacial', colores: ['#c9d2e8', '#8a5cd6', '#e8364f'], adorno: 'estrella', logro: 'pes-53', mundo: 53, alfa: true },
    { id: 'jefe-altar', nombre: 'Runas encendidas', colores: ['#ffd64a', '#ff9f45', '#7a3fb0'], adorno: 'perla', logro: 'pes-54', mundo: 54, alfa: true },
    { id: 'jefe-circuito', nombre: 'Bandera a cuadros', colores: ['#ffffff', '#e0533f', '#33304a'], adorno: 'punto', logro: 'pes-55', mundo: 55, alfa: true },
    { id: 'jefe-horda', nombre: 'Pradera salvaje', colores: ['#c8f08a', '#5fbf7a', '#ffb347'], adorno: 'flor', logro: 'pes-56', mundo: 56, alfa: true },
    { id: 'jefe-cielo', nombre: 'Islas flotantes', colores: ['#d9f4ff', '#45a9f0', '#7be0a0'], adorno: 'estrella', logro: 'pes-57', mundo: 57, alfa: true },
    { id: 'jefe-serpiente', nombre: 'Escamas de oro', colores: ['#ffe07a', '#3fb57a', '#1f7a55'], adorno: 'perla', logro: 'pes-58', mundo: 58, alfa: true },
    { id: 'jefe-laberinto', nombre: 'Almenas', colores: ['#b8c0e0', '#5a6fd6', '#ff8a2a'], adorno: 'punto', logro: 'pes-59', mundo: 59, alfa: true },
    { id: 'jefe-jefazo', nombre: 'Corona del Jefazo', colores: ['#fff3a0', '#f0a400', '#c43a84'], adorno: 'estrella', logro: 'pes-60', mundo: 60, alfa: true },
    // el de la agenda de Lola (tarea 823): lo da el cofre de la agenda completa; en el borde, el sello del pasaporte de cada mundo como medalla
    // (`sellos`: lo pinta js/comun/coleccion/pintar-perfil.js; `agenda`: su etiqueta y su aviso en el perfil)
    { id: 'agenda', nombre: 'Agenda de Lola', colores: ['#ffd166', '#ff8cc6', '#7ec8ff', '#7be0a0'], sellos: true, logro: 'agenda', agenda: true },
    // el de las 60 medallas de los logros (tarea #1013)
    { id: 'medallas', nombre: 'Todas las medallas', colores: ['#ffe07a', '#ffc93c', '#ff8fc8', '#7ec8ff'], adorno: 'estrella', logro: 'medalla-todas', alfa: true },
    // el del Mundo de Nieve (tarea 857, tramo 36 del evento): no se vende; es tuyo cuando el evento te lo entrega (SAVE.evento.exclusivos; yo.evento, ppEventoPerfil en
    // js/comun/evento/evento-catalogo.js; sin `logro`: el servidor aún no lo conoce). `evento`: su etiqueta y su aviso en el perfil. `alfa`: el evento solo sale en la alfa y en desarrollo
    { id: 'acebo', nombre: 'Marco de acebo', colores: ['#d83a4a', '#2fa24f', '#ffd166'], adorno: 'acebo', img: 'pf-acebo', evento: true, premio: true },
    { id: 'raid', pref: 'raid-', nombre: 'Raid', colores: ['#fff3a0', '#ffc22e', '#ff8a2a'], adorno: 'estrella', img: 'sl-ceo' },
  ],
  frase: [
    { id: 'hola', texto: '¡A por todas!', serie: true },
    { id: 'plop', texto: '¡Plop, plop, plop!' },
    { id: 'suerte', texto: '¡Que gane el más pop!' },
    { id: 'calma', texto: 'Respira y haz pop.' },
    { id: 'reto', texto: '¿De verdad quieres jugar?' },
    { id: 'merienda', texto: 'Juego y me voy a merendar.' },
    { id: 'capibara', texto: 'Hoy vengo en modo capibara.' },
  ],
  titulo: [
    { id: 'aprendiz', texto: 'Aprendiz de pop', serie: true },
    { id: 'burbujas', texto: 'Maestría en burbujas' },
    { id: 'jefa', texto: 'Mandamás de las burbujas' },
    { id: 'nube', texto: 'Cabeza en las nubes' },
    { id: 'dulce', texto: 'Pura chuche' },
    { id: 'imparable', texto: 'Imparable' },
    // de logro (tarea 396): no se venden; son tuyos al conseguir su logro de combo (js/comun/combos/combos.js) y salen con candado hasta entonces
    { id: 'combo8', texto: 'Combo infinito', logro: 'x8' },
    { id: 'pesadilla5', texto: 'Pesadilla en cadena', logro: 'p5' },
    // los de las medallas de oro (tarea #1013, js/comun/logros/logros-reglas.js): `alfa` mientras los logros no se abran a todos
    { id: 'cazaestrellas', texto: 'Cazaestrellas', logro: 'medalla-estrellas', alfa: true },
    { id: 'trotamundos', texto: 'Trotamundos', logro: 'medalla-nivel', alfa: true },
    { id: 'iman', texto: 'Imán de amigos', logro: 'medalla-amigos', alfa: true },
    { id: 'rompejefes', texto: 'Terror de jefes', logro: 'medalla-jefes', alfa: true },
    // los de la región 6 (tarea 744): uno al pasar cada mundo (premios-mundo.js)
    { id: 'mundo-colados', texto: 'Cazacolados', logro: 'mundo-51', mundo: 51, alfa: true },
    { id: 'mundo-archivo', texto: 'Sin papeleo pendiente', logro: 'mundo-52', mundo: 52, alfa: true },
    { id: 'mundo-chatarra', texto: 'Chatarra con estilo', logro: 'mundo-53', mundo: 53, alfa: true },
    { id: 'mundo-altar', texto: 'Luz de las runas', logro: 'mundo-54', mundo: 54, alfa: true },
    { id: 'mundo-circuito', texto: 'Derrape perfecto', logro: 'mundo-55', mundo: 55, alfa: true },
    { id: 'mundo-horda', texto: 'Horda domada', logro: 'mundo-56', mundo: 56, alfa: true },
    { id: 'mundo-cielo', texto: 'Vuelo en espejo', logro: 'mundo-57', mundo: 57, alfa: true },
    { id: 'mundo-serpiente', texto: 'Encantadora de serpientes', logro: 'mundo-58', mundo: 58, alfa: true },
    { id: 'mundo-laberinto', texto: 'Torre en guardia', logro: 'mundo-59', mundo: 59, alfa: true },
    { id: 'mundo-jefazo', texto: 'Por encima del Jefazo', logro: 'mundo-60', mundo: 60, alfa: true },
  ],
  pegatina: [
    { id: 'corazon', img: 'pg-corazon', serie: true },
    { id: 'unicornio', img: 'pg-unicornio' }, { id: 'capibara', img: 'pg-capibara' }, { id: 'arcoiris', img: 'pg-arcoiris' },
    { id: 'gatito', img: 'pg-gatito' }, { id: 'conejito', img: 'pg-conejito' }, { id: 'cupcake', img: 'pg-cupcake' },
    { id: 'helado', img: 'pg-helado' }, { id: 'donut', img: 'pg-donut' }, { id: 'piruleta', img: 'pg-piruleta' },
    // las 6 de gestos de duelo (Pepins, 19-11-2026; en el servidor desde el SQL 165)
    { id: 'guay', img: 'pg-guay' }, { id: 'burla', img: 'pg-burla' }, { id: 'llanto', img: 'pg-llanto' },
    { id: 'risa', img: 'pg-risa' }, { id: 'susto', img: 'pg-susto' }, { id: 'campeona', img: 'pg-campeona' },
    // la de la burbuja sorpresa de la raid (tarea 626): `premio` = no se vende; es tuya cuando el servidor apunta su reclamo al ganarla (servidor/253).
    // `alfa`: ninguna raid de la release tiene sorpresas aún, así que en la lista del perfil solo sale en la alfa y en desarrollo, o si ya la tienes (perfil.js visible)
    // Hasta que Yoshi la pinte, `repuesto`: una burbuja arcoíris con brillitos dibujada por código (ppPfPegatina, js/comun/coleccion/pintar-perfil.js)
    { id: 'arcoiris-raid', nombre: 'Arcoíris de la raid', premio: true, repuesto: 'arcoiris', alfa: true },
    // las del café (tarea 415, ADR 401): no se venden con perlas; son tuyas con su reclamo ('fijo:perfil:pegatina:<id>', servidor/304). La taza viene también con los
    // churros (`tambien`). `alfa`: hasta abrir el flag `pop-ofertas-apoyo` salen en la lista solo en la alfa y en desarrollo, o si ya las tienes. Imagen de Yoshi
    // (of-cafe y of-churros, img-liso/) cuando llegue; hasta entonces `repuesto`: la taza y los churros dibujados por código (js/comun/dibujo/apoyo-dibujos.js)
    { id: 'cafe', nombre: 'Café', img: 'of-cafe', premio: true, tambien: 'churros', repuesto: 'taza', alfa: true },
    // el duende del Mundo de Nieve (tarea 857, tramo 10 del evento; su exclusivo 'avatar:duende'): una pegatina con el gorro de duende, de premio como las de arriba. `repuesto`:
    // dibujada por código (ppPfPegatina) hasta que Yoshi pinte su `img`. Es tuya cuando el evento te la entrega (yo.evento); `alfa`, como el evento
    { id: 'duende', nombre: 'Duende', img: 'pg-duende', repuesto: 'duende', evento: true, premio: true },
    { id: 'ceonavidad', nombre: 'CEO Papá Noel', img: 'pg-ceonavidad', repuesto: 'duende', evento: true, premio: true },
    { id: 'churros', nombre: 'Churros', img: 'of-churros', premio: true, repuesto: 'churros', alfa: true },
  ],
  efecto: [
    { id: 'normal', nombre: 'Normal', serie: true },
    { id: 'corazones', nombre: 'Corazones', color: '#ff5d8f' },
    { id: 'estrellas', nombre: 'Estrellas', color: '#ffc22e' },
    { id: 'confeti', nombre: 'Confeti', color: '#7ec8ff' },
    { id: 'burbujitas', nombre: 'Burbujitas', color: '#9fe8ff' },
  ],
  fondo: [
    { id: 'jardin', img: 'fondo-jardin', serie: true },
    { id: 'pasteleria', img: 'fondo-pasteleria' }, { id: 'heladeria', img: 'fondo-heladeria' }, { id: 'playa', img: 'fondo-playa' },
    { id: 'feria', img: 'fondo-feria' }, { id: 'nubes', img: 'fondo-nubes' }, { id: 'bosque', img: 'fondo-bosque' },
    { id: 'mar', img: 'fondo-mar' }, { id: 'sakura', img: 'fondo-sakura' }, { id: 'espacio', img: 'fondo-espacio' },
    // las postales del pasaporte (Pepins, 04-12-2026): la del Valle es el fondo de la Cascada Arcoíris; la de Dulce Hogar, la casita de
    // tarta que pintó Yoshi para ella (tarea 562; img-liso/postal-dulce-hogar.png, sale en la primera tanda)
    { id: 'postal-dulce-hogar', nombre: 'Postal de Dulce Hogar', img: 'postal-dulce-hogar', logro: 'pasaporte-r1', pasaporte: 1 },
    { id: 'postal-valle', nombre: 'Postal del Valle Arcoíris', img: 'fondo-cascada', logro: 'pasaporte-r2', pasaporte: 2 },
    { id: 'postal-pixel', nombre: 'Postal del Mundo Píxel', img: 'fondo-castillo', logro: 'pasaporte-r3', pasaporte: 3 },   // el Castillo Píxel (tarea 717)
    // la postal B de Yoshi (tarea 753; herramientas/comfyui/pop/preparar_region4.py), que solo se carga en pruebas (js/comun/dibujo/sprites.js)
    { id: 'postal-espacio-profundo', nombre: 'Postal del Espacio Profundo', img: 'postal-espacio-profundo', logro: 'pasaporte-r4', pasaporte: 4, alfa: true },
    { id: 'postal-estaciones', nombre: 'Postal de las Estaciones', img: 'postal-estaciones', logro: 'pasaporte-r5', pasaporte: 5, alfa: true },
    { id: 'postal-mundo-fans', nombre: 'Postal del Mundo Fans Of', img: 'fondo-jefazo', logro: 'pasaporte-r6', pasaporte: 6, alfa: true },
    // el fondo de cada mundo de la región 6 (tarea 744): al pasarlo (premios-mundo.js)
    { id: 'mundo-colados', img: 'fondo-colados', logro: 'mundo-51', mundo: 51, alfa: true },
    { id: 'mundo-archivo', img: 'fondo-archivo', logro: 'mundo-52', mundo: 52, alfa: true },
    { id: 'mundo-chatarra', img: 'fondo-chatarra', logro: 'mundo-53', mundo: 53, alfa: true },
    { id: 'mundo-altar', img: 'fondo-altar', logro: 'mundo-54', mundo: 54, alfa: true },
    { id: 'mundo-circuito', img: 'fondo-circuito', logro: 'mundo-55', mundo: 55, alfa: true },
    { id: 'mundo-horda', img: 'fondo-horda', logro: 'mundo-56', mundo: 56, alfa: true },
    { id: 'mundo-cielo', img: 'fondo-cielo', logro: 'mundo-57', mundo: 57, alfa: true },
    { id: 'mundo-serpiente', img: 'fondo-serpiente', logro: 'mundo-58', mundo: 58, alfa: true },
    { id: 'mundo-laberinto', img: 'fondo-laberinto', logro: 'mundo-59', mundo: 59, alfa: true },
    { id: 'mundo-jefazo', img: 'fondo-jefazo', logro: 'mundo-60', mundo: 60, alfa: true },
  ],
  entrada: [
    { id: 'normal', nombre: 'Normal', serie: true },
    { id: 'salto', nombre: 'De un salto', img: 'en-polvo' },
    { id: 'giro', nombre: 'Girando', img: 'en-estrellitas' },
    { id: 'nube', nombre: 'En una nube', img: 'en-nube' },
  ],
});

;
// Fans of Pop · PERFIL DE JUGADOR (dominio; tarea #41, ADR 130): qué se tiene, qué se puede poner, cuánto cuesta y qué viaja al rival.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo. Reciben el catálogo (PP_PERFIL_CAT más los personajes), los precios por tipo
// (PP_CFG.perfil) y lo que tiene el jugador: { comprados: [reclamos 'fijo:perfil:<tipo>:<id>'], rescatados: { id: true }, evento: { 'tipo:id': true } }.
// Los errores son resultados con nombre: no_existe, no_lo_tienes, ya_lo_tienes, gratis, de_logro y de_premio (no se venden), faltan_perlas, pegatinas_llenas.
// Lo que viaja al rival (publico/deRival) son solo ids del catálogo, nunca la foto ni nada libre: lo que no existe se cambia por lo de serie.
// Tarea 415 (ADR 401): una cosa del catálogo con `tambien` es tuya también con el reclamo de esa otra (la taza viene con los churros); `insignia` (la del
// Fundador, `yo.fundador`) viaja al rival como un booleano más (`i`), que las versiones anteriores ignoran.
'use strict';
const PP_PERFIL = Object.freeze((() => {
  const TIPOS = Object.freeze(['personaje', 'marco', 'frase', 'titulo', 'pegatina', 'efecto', 'fondo', 'entrada']);
  const CORTO = Object.freeze({ personaje: 'p', marco: 'm', frase: 'f', titulo: 't', pegatina: 'g', efecto: 'e', fondo: 'o', entrada: 'n' });
  const PEGATINAS = 4;   // cuántas pegatinas se llevan al duelo como mucho
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  // una cosa del catálogo por su id. Las de premio llevan `pref`: valen para todos los ids que empiezan así (el marco de la raid es 'raid-<su
  // semana>', uno por raid ganada y todos con el mismo dibujo: servidor/205-pop-raid.sql)
  const esDe = (x, id) => x.id === id || (!!x.pref && typeof id === 'string' && id.startsWith(x.pref));
  const busca = (cat, tipo, id) => (cat[tipo] || []).find(x => esDe(x, id)) || null;
  const articulo = (tipo, id) => `perfil:${tipo}:${id}`;
  const reclamo = (tipo, id) => `fijo:${articulo(tipo, id)}`;
  const deSerie = (cat, tipo) => (cat[tipo] || []).filter(x => x.serie).map(x => x.id);
  // gratis: lo de serie, el amigo ya rescatado y lo de logro ya conseguido (`logro` en el catálogo; yo.logros = { id del logro: true }, tarea 396)
  const deLogro = (x, yo) => !!(x.logro && yo.logros && yo.logros[x.logro]);
  // lo del Mundo de Nieve (tarea 857, `evento` en el catálogo): tuyo cuando el evento te lo entregó (yo.evento = { 'marco:acebo': true }); aún sin logro en el servidor
  const deEvento = (x, tipo, yo) => !!(x.evento && yo.evento && yo.evento[tipo + ':' + x.id]);
  const gratis = (cat, tipo, id, yo) => { const x = busca(cat, tipo, id); return !!(x && (x.serie || (tipo === 'personaje' && yo.rescatados && yo.rescatados[id]) || deLogro(x, yo) || deEvento(x, tipo, yo))); };
  // comprado: su reclamo o, si el catálogo dice `tambien`, el de otra cosa que lo trae (la pegatina del café viene también con los churros, tarea 415)
  const comprado = (x, tipo, id, yo) => (yo.comprados || []).includes(reclamo(tipo, id)) || (!!x.tambien && (yo.comprados || []).includes(reclamo(tipo, x.tambien)));
  const loTiene = (cat, tipo, id, yo) => !!busca(cat, tipo, id) && (gratis(cat, tipo, id, yo) || comprado(busca(cat, tipo, id), tipo, id, yo));
  function precio(cat, precios, tipo, id, yo) {
    if (!busca(cat, tipo, id)) return error('no_existe');
    return ok({ perlas: gratis(cat, tipo, id, yo) ? 0 : precios[tipo] });
  }
  // lo que se puede comprar ahora: comprueba lo mismo que el servidor (comprar_fijo) para avisar antes de pedirlo
  function comprar(cat, precios, tipo, id, yo) {
    if (!busca(cat, tipo, id)) return error('no_existe');
    if (gratis(cat, tipo, id, yo)) return error('gratis');
    if (busca(cat, tipo, id).logro) return error('de_logro');   // no se vende: se gana con su logro
    if (busca(cat, tipo, id).pref || busca(cat, tipo, id).premio) return error('de_premio');   // tampoco: se gana jugando (el marco y la pegatina de la raid)
    if (loTiene(cat, tipo, id, yo)) return error('ya_lo_tienes');
    if ((yo.perlas || 0) < precios[tipo]) return error('faltan_perlas');
    return ok({ perlas: precios[tipo], articulo: articulo(tipo, id) });
  }
  // el perfil de quien empieza: lo de serie de cada tipo (una pegatina)
  function inicial(cat) {
    const p = {};
    for (const t of TIPOS) if (t !== 'pegatina') p[t] = deSerie(cat, t)[0] || ((cat[t] || [])[0] || {}).id || '';
    p.pegatinas = deSerie(cat, 'pegatina').slice(0, PEGATINAS);
    return Object.freeze(p);
  }
  // ponerse algo; una pegatina entra o sale de la fila (hasta PEGATINAS)
  function poner(perfil, cat, tipo, id, yo) {
    if (!TIPOS.includes(tipo) || !busca(cat, tipo, id)) return error('no_existe');
    if (!loTiene(cat, tipo, id, yo)) return error('no_lo_tienes');
    if (tipo !== 'pegatina') return ok({ perfil: Object.freeze({ ...perfil, [tipo]: id }) });
    const fila = perfil.pegatinas || [];
    if (fila.includes(id)) return ok({ perfil: Object.freeze({ ...perfil, pegatinas: fila.filter(x => x !== id) }) });
    if (fila.length >= PEGATINAS) return error('pegatinas_llenas');
    return ok({ perfil: Object.freeze({ ...perfil, pegatinas: [...fila, id] }) });
  }
  // deja el perfil solo con lo que existe y (si se pasa `yo`) lo que se tiene: lo demás vuelve a lo de serie
  function limpia(perfil, cat, yo) {
    const base = inicial(cat), p = {}, vale = (t, id) => !!busca(cat, t, id) && (!yo || loTiene(cat, t, id, yo));
    const src = perfil && typeof perfil === 'object' ? perfil : {};
    for (const t of TIPOS) if (t !== 'pegatina') p[t] = vale(t, src[t]) ? src[t] : base[t];
    const fila = Array.isArray(src.pegatinas) ? [...new Set(src.pegatinas)].filter(id => vale('pegatina', id)) : base.pegatinas;
    p.pegatinas = fila.slice(0, PEGATINAS);
    if (insigniaDe(src, yo)) p.insignia = true;   // solo si la hay: el perfil de quien no la tiene queda como siempre
    return Object.freeze(p);
  }
  // la insignia «Fundador» (tarea 415): la propia, de quien tiene la bandeja (`yo.fundador`); la del rival (sin `yo`), el booleano que manda su móvil
  const insigniaDe = (src, yo) => (yo ? !!yo.fundador : src.insignia === true);
  // lo que se manda al rival por la sala: solo ids, con claves cortas
  function publico(perfil) {
    const d = {};
    for (const t of TIPOS) if (t !== 'pegatina') d[CORTO[t]] = perfil[t];
    d[CORTO.pegatina] = (perfil.pegatinas || []).slice(0, PEGATINAS);
    if (perfil.insignia) d.i = 1;   // un booleano más: las versiones anteriores no lo conocen y lo ignoran
    return d;
  }
  // lo que llega del rival: nunca se fía, lo que no exista en el catálogo se cambia por lo de serie
  function deRival(datos, cat) {
    const d = datos && typeof datos === 'object' ? datos : {}, p = {};
    for (const t of TIPOS) p[t === 'pegatina' ? 'pegatinas' : t] = d[CORTO[t]];
    if (d.i === 1) p.insignia = true;
    return limpia(p, cat, null);
  }
  // el perfil del rival en un duelo contra gente: de la lista de pop_perfil_sala (servidor/150; [{ orden, perfil }]) el de su orden, ya
  // comprobado por el servidor pero limpiado igual; si no está o nunca se puso nada, lo de serie (lo gratis)
  function deSala(lista, orden, cat) {
    const e = Array.isArray(lista) ? lista.find(x => x && x.orden === orden) : null;
    return limpia(e && e.perfil, cat, null);
  }
  // el dibujo de fondo que lleva un perfil (limpiado contra el catálogo: lo desconocido es lo de serie; null si ese fondo no es un dibujo) y los de
  // todo el catálogo: lo que hay que tener cargado para pintar ese panel o la lista de fondos (js/comun/partida/carga-dibujos.js, PP_CARGA.deFondos)
  const fondoDe = (perfil, cat) => { const d = busca(cat, 'fondo', limpia(perfil, cat, null).fondo); return (d && d.img) || null; };
  const fondosDeCatalogo = cat => (cat.fondo || []).map(d => d.img).filter(Boolean);
  // ¿sale en la lista del perfil? Los del álbum (`coleccion`) solo si los tienes; los `alfa` (aún sin salir en la release), en la alfa y en desarrollo o si ya los tienes
  const visible = (d, tengo, alfa) => (!d.coleccion || tengo) && (!d.alfa || !!alfa || tengo);
  return { TIPOS, PEGATINAS, visible, busca, articulo, reclamo, gratis, loTiene, precio, comprar, inicial, poner, limpia, publico, deRival, deSala, fondoDe, fondosDeCatalogo };
})());

;
// Fans of Pop · LOS PREMIOS DE PERFIL DE CADA MUNDO DE LA REGIÓN 6 (dominio puro; tarea 744): qué logros da el avance. Al PASAR un mundo
// (ganar su jefe en cualquier dificultad), 'mundo-<n>' (su fondo y su título); al ganar su jefe en PESADILLA, 'pes-<n>' (su marco). `n` es el
// número del mundo (51 a 60). Qué da cada logro, en perfil-catalogo.js; quién lo guarda, perfil-juego.js. Sin SAVE, DOM, reloj ni azar.
'use strict';
const PP_PREMIOS_MUNDO = (() => {
  const MUNDOS = Object.freeze(Array.from({ length: 10 }, (_, i) => 51 + i));
  // `niveles`: los de cada mundo (índice 0 = mundo 1; el que no esté, no da nada); `vaPor(m, dif)`: niveles ganados (PP_AVANCE.vaPor);
  // `pendientes`: los mundos cuyo jefe fácil se saltó con perlas (no cuentan como pasados en fácil, aunque el avance antiguo los dé por hechos)
  function delAvance(niveles, vaPor, pendientes = []) {
    const out = {};
    for (const n of MUNDOS) {
      const m = n - 1, total = niveles[m];
      if (!(total > 0)) continue;
      const hecho = dif => vaPor(m, dif) >= total && !(dif === 0 && pendientes.includes(m));
      if ([0, 1, 2].some(hecho)) out['mundo-' + n] = true;
      if (hecho(2)) out['pes-' + n] = true;
    }
    return out;
  }
  // lo ya guardado más lo nuevo: nunca se pierde nada (empezar de nuevo el camino no quita un premio)
  const junta = (guardado, nuevo) => ({ ...(guardado && typeof guardado === 'object' ? guardado : {}), ...nuevo });
  return Object.freeze({ MUNDOS, delAvance, junta });
})();

;
// Fans of Pop · MI PERFIL (composición; tarea #41, ADR 130): junta las reglas del perfil (js/comun/coleccion/perfil.js), el libro de perlas con el servidor
// (js/comun/tienda/perlas-servidor.js) y la partida de este móvil. De aquí cuelgan:
// Siempre activo (el flag de Pop de la tienda de gemas se retiró el 01-12-2026).
// · PP_SRV: el libro de perlas ya montado con la cuenta, la partida y la cola de core.
// · ppPerlas(n, motivo, clave): TODA perla que entra (n > 0) o sale (n < 0) del juego pasa por aquí; false si no llegan para gastar.
//   `motivo` es el del servidor (jefe, regalo, pase, pagina, seguidos; ayuda, seguir, vidas, hueco, infinitas, mundo). Sin motivo son perlas de prueba (panel DEV).
// · La cuenta de probador (rol alfa, tarea #120, ADR 146): los ganchos 'probador-regalo' (las perlas que suma el servidor) y
//   'probador-reseteo' (vaciar lo de este móvil tras resetear la cuenta; las reglas, en js/comun/partida/reseteo.js).
// · PP_MI: el catálogo entero (con los personajes), lo que tengo, lo que llevo puesto y los casos de uso de la pantalla: poner y comprar; y el nombre de la cuenta.
'use strict';
const PP_SRV = PP_PERLAS.crea({
  cuenta: typeof CUENTA !== 'undefined' ? CUENTA : null, save: () => SAVE, guarda: ppGuarda, cola: COLA,
  enLinea: () => navigator.onLine !== false, pruebas: () => ppCompraDePrueba(),
  alCambiar: () => { if (typeof ppColeIgualaCompras === 'function') ppColeIgualaCompras(); if (typeof ppPerfilRepinta === 'function') ppPerfilRepinta(); },   // los compañeros comprados, a la colección (tarea #142)
  probador: typeof PROBADOR !== 'undefined' ? PROBADOR : null,
});
function ppPerlas(n, motivo = null, clave = null) { return PP_SRV.mueve(n, motivo, clave); }
window.addEventListener('online', () => setTimeout(() => PP_SRV.arranca(), 1500));
// tras un regalo de probador (lo pida el botón de Pop o el bloque «Probador» del panel DEV): el saldo del servidor, a la vista
// Si aquí no manda el servidor, devuelve el motivo: core lo enseña en el panel DEV en vez de dar el regalo por visto
hook('probador-regalo', estado => {
  if (!PP_SRV.alRegalo(estado)) return 'tu monedero de Pop aún no está abierto';
  ppRefrescaTodo();   // la barra, el lateral y la portada (js/comun/pantallas/pantallas.js)
});
// la cuenta ya está reseteada en el servidor y la página va a recargarse: se vacía lo de este móvil (con «todo», core borra además la partida)
hook('probador-reseteo', que => {
  const c = PP_RESETEO.cambios(que, PP_NUEVA(), SAVE);
  if (!c.ok) return;
  if (c.recursos) PP_SRV.olvida();
  Object.assign(SAVE, c.pon);
  for (const k of c.quita) delete SAVE[k];
  ppGuarda();
});

// los premios de cada mundo de la región 6 (premios-mundo.js): lo guardado en SAVE.premiosMundo más lo que ya dice el avance de la partida
function ppPremiosMundoLogros() {
  const f = ppAvanceFuente();
  if (!f) return PP_PREMIOS_MUNDO.junta(SAVE.premiosMundo, {});
  const e = ppAvanceEstado(f);
  return PP_PREMIOS_MUNDO.junta(SAVE.premiosMundo, PP_PREMIOS_MUNDO.delAvance(ppAvanceCfg().niveles, (m, dif) => PP_AVANCE.vaPor(e, m, dif), e.pendientes));
}
// al ganar un nivel y antes de empezar de nuevo (partida.js): lo conseguido queda apuntado, aunque después se empiece de nuevo el camino
function ppPremiosMundoApunta() {
  const todo = ppPremiosMundoLogros();
  if (Object.keys(todo).length) { SAVE.premiosMundo = todo; ppGuarda(); }
}

const PP_MI = (() => {
  // los personajes: Lola de serie y los amigos rescatables (gratis si ya lo rescataste). Los Animales del álbum (tarea #142) van marcados
  // `coleccion`: no se venden en el perfil; se ponen solo si los tienes (están en SAVE.vistos) y así el VS sabe pintar el del rival
  const nuevos = typeof PP_COMP === 'undefined' ? [] : Object.keys(PP_COMP.NUEVOS).map(id => ({ id, coleccion: true }));
  const cat = Object.freeze({ ...PP_PERFIL_CAT, personaje: Object.freeze([{ id: 'lola', serie: true }, ...PP_SLIME_IDS.filter(id => id !== 'lola').map(id => ({ id })), ...nuevos]) });
  const yo = () => ({ comprados: PP_SRV.comprados(), rescatados: SAVE.vistos || {}, perlas: PP_SRV.paraPerfil(), logros: { ...PP_COMBO.titulos(), ...ppRetosLogros(), ...PP_AGENDA_REGALOS.logros(), ...PP_LOGROS.perfil(), ...ppPremiosMundoLogros() }, fundador: PP_APOYO_R.insignia(PP_CFG.apoyo.fundador.bandeja, SAVE.bandejas), evento: typeof ppEventoPerfil === 'function' ? ppEventoPerfil() : {} });   // logros: los de combo (tarea 396), el pasaporte, la agenda (tarea 823) y los de cada mundo de la región 6
  const perfil = () => PP_PERFIL.limpia(SAVE.perfil, cat, yo());
  const dato = (tipo, id) => PP_PERFIL.busca(cat, tipo, id);
  // lo puesto: en las cosas de premio (`pref`) vale cualquiera de las suyas (el marco de la raid de otra semana es el mismo marco)
  const puesto = (tipo, id) => { const p = perfil(); return tipo === 'pegatina' ? p.pegatinas.includes(id) : p[tipo] === id || (!!dato(tipo, id) && dato(tipo, id) === dato(tipo, p[tipo])); };
  // el id con que se pide una cosa del catálogo: el suyo, o en las de premio el que tienes (la última raid ganada); si no tienes ninguno, el suyo
  function idDe(tipo, d) {
    if (!d.pref) return d.id;
    const pre = PP_PERFIL.reclamo(tipo, d.pref), mios = PP_SRV.comprados().filter(c => c.startsWith(pre)).sort();
    return mios.length ? mios[mios.length - 1].slice(PP_PERFIL.reclamo(tipo, '').length) : d.id;
  }
  const loTengo = (tipo, id) => PP_PERFIL.loTiene(cat, tipo, id, yo());
  const precio = (tipo, id) => { const r = PP_PERFIL.precio(cat, PP_CFG.perfil, tipo, id, yo()); return r.ok ? r.perlas : 0; };
  // ponerse algo que ya se tiene (una pegatina entra o sale de la fila)
  function pon(tipo, id) {
    const r = PP_PERFIL.poner(perfil(), cat, tipo, id, yo());
    return r.ok ? PP_SRV.pon(r.perfil) : Promise.resolve(r);
  }
  // comprar y, si se puede, ponérselo ya
  async function compra(tipo, id) {
    const r = PP_PERFIL.comprar(cat, PP_CFG.perfil, tipo, id, yo());
    if (!r.ok) return r;
    const c = await PP_SRV.compra(r.articulo, r.perlas);
    if (!c.ok) return c;
    await pon(tipo, id);   // si no cabe (pegatinas llenas) o el servidor no contesta, queda comprado igual
    return c;
  }
  // el nombre de la cuenta (nunca la foto, ADR 098); mientras llega o sin cuenta, «Tú»
  let nombre = '';
  function pideNombre() {
    if (nombre || typeof CUENTA === 'undefined' || !CUENTA.activa) return;
    CUENTA.perfil().then(p => { if (p && typeof p.nombre === 'string' && p.nombre) { nombre = p.nombre; if (typeof ppPerfilRepinta === 'function') ppPerfilRepinta(); } });
  }
  // el nombre recién cambiado en Pop (js/comun/coleccion/pantalla-nombre.js, tarea 782): el servidor ya dijo que sí
  const apuntaNombre = n => { nombre = n; };
  const nombreCuenta = () => nombre;   // el de la cuenta tal cual ('' si aún no ha llegado o no hay)
  return { cat, yo, perfil, dato, idDe, puesto, loTengo, precio, pon, compra, pideNombre, apuntaNombre, nombreCuenta, get nombre() { return nombre || tr('Tú'); } };
})();
