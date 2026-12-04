// Fans Of · paquete games/nova/paquetes/juego-1.js (construir, ADR 276): 73 archivos; la tabla de líneas va en games/nova/paquetes/juego-1.js.lineas.json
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
// Fans of Nova · MÚSICA PROPIA: las canciones del juego, escritas como partituras para el motor de la serie (core/js/serie/canciones.js
// explica el formato: 16 pasos por compás, grados de la escala, «-» alarga, «.» calla). Espacio de neón: sintetizadores, campanas lejanas
// y mucho bajo. Todo se crea con código, sin archivos de sonido. Los finales (nvVictoria, nvDerrota) suenan una vez y vuelve nvMenu.
'use strict';
(() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  Object.assign(TRACKS, {
    // GALAXIA / MENÚS: flotando entre estrellas, campanas y un latido lento
    nvMenu: mk({
      bpm: 86, tonic: 45, scale: 'min', prog: [0, 5, 3, 4], dv: 0.5,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 900, att: 0.6 },
      bass: { wave: 'sine', vol: 0.55, seq: 'r - - - - - - - o . . . f . . .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
      arp: { wave: 'sine', vol: 0.07, lp: 2600, oct: 14, gate: 0.6, seq: '0 . 1 . 2 . 1 . 0 . 1 . 3 . 2 .' },
      lead: { wave: 'sine', bell: true, vol: 0.3, gate: 1.4, min: 1.0, oct: 7, up: 0, seq: [
        '4 . . . 2 . . . 0 . . . 2 . 4 .',
        '5 . . . 4 . . . 2 . . . 4 . . .',
        '3 . . . 5 . . . 4 . . . 2 . 0 .',
        '2 . . . 4 . . . 6 . . . 4 - . .'] } }),
    // MISIÓN: el combate, ritmo constante y arpegio de nave en marcha
    nvMision: mk({
      bpm: 122, tonic: 43, scale: 'min', prog: [0, 0, 5, 3, 0, 0, 6, 4], dv: 0.9,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1100, att: 0.08 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, oct: 0, seq: 'r . r r . r . r r . r r . r o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.07, lp: 3000, oct: 7, gate: 0.4, seq: '0 1 2 1 0 1 2 3 0 1 2 1 2 3 2 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 8, lp: 2600, gate: 0.8, oct: 7, up: 7, seq: [
        '4 . . 2 . 4 . 5 . . 4 - . 2 . .',
        '5 . . 4 . 2 . 4 . . 2 - . 0 . .',
        '4 . . 5 . 7 . 5 . . 4 - . 2 . .',
        '3 . 4 . 2 . 4 . 0 - - . . . . .'] } }),
    // JEFE: más rápido y más oscuro, escala frigia y bombo doble
    nvJefe: mk({
      bpm: 146, tonic: 40, scale: 'phr', prog: [0, 1, 0, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 800, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 700, oct: 0, seq: 'r r . r r . r r . r r . r . r r' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'triangle', vol: 0.08, lp: 3000, oct: 14, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 12, lp: 2800, gate: 0.85, oct: 14, up: 0, seq: [
        '0 . 0 . 1 - 0 . . . 3 - 1 . 0 .',
        '1 . 1 . 2 - 1 . . . 4 - 2 . 1 .',
        '0 . 0 . 1 - 0 . . . 5 - 3 . 1 .',
        '6 . 6 . 5 - 6 . . . 4 - 3 - 2 .'] } }),
    // ESTACIÓN: respiro entre misiones, tienda de ascensor espacial
    nvEstacion: mk({
      bpm: 96, tonic: 48, scale: 'maj', prog: [0, 3, 4, 0], seven: true, swing: 0.1, dv: 0.5,
      pad: { wave: 'triangle', vol: 0.3, lp: 1500, att: 0.3 },
      bass: { wave: 'sine', vol: 0.5, seq: 'r . . . . . f . . . r . . . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
      lead: { wave: 'sine', bell: true, vol: 0.32, gate: 0.9, min: 0.8, oct: 7, up: 0, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // FINALES: suenan una vez y vuelve el menú
    nvVictoria: mk({
      bpm: 128, tonic: 48, scale: 'maj', prog: [0, 3, 0], dv: 1, once: true, next: 'nvMenu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 2500, att: 0.04 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . . . . . . . r . . . . . . .' },
      drums: { k: 'x...x...x...x...', s: '..x...x...x.x.xx' },
      lead: { wave: 'square', vol: 0.2, det: 6, lp: 4000, gate: 0.9, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 7 - - - . . 4 . 7 .',
        '3 . 5 . 7 . 10 - - - . . 7 . 10 .',
        '7 - - - 4 - 7 - 9 - - - 11 - - -'] } }),
    nvDerrota: mk({
      bpm: 72, tonic: 45, scale: 'min', prog: [0, 0], dv: 1, once: true, next: 'nvMenu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 600, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.6, oct: 0, seq: 'r - - - - - - - - - - - - - - -' },
      drums: { k: 'x...............' },
      lead: { wave: 'sawtooth', vol: 0.18, lp: 1200, gate: 0.95, oct: 7, up: 0, seq: [
        '4 - - - 3 - - - 2 - - - 1 - - -',
        '0 - - - - - - - - - - - - - - -'] } }),
  });
})();

;
// Fans of Nova · SONIDO: ajustes de volumen, efectos propios y qué canción suena en cada momento. Usa el motor de core (core/js/sistema/sonido.js):
// todo se crea con código. Las canciones están en musica.js. Muchos disparos por segundo: cada efecto tiene su pausa mínima (THROTTLE),
// hay un tope de sonidos por décima de segundo y los enemigos fuera de pantalla no suenan.
'use strict';
const NV_SON_CLAVE = 'fonova-sonido';
const NV_SON = (() => {   // la música empieza al 50 % (lo guardado manda)
  let s = null; try { s = JSON.parse(localStorage.getItem(NV_SON_CLAVE) || 'null'); } catch (e) { s = null; }
  return Object.assign({ mudo: false, vol: 0.8, mus: 0.5 }, s || {});
})();
function nvSonGuarda() { try { localStorage.setItem(NV_SON_CLAVE, JSON.stringify(NV_SON)); } catch (e) { /* sin almacenamiento: vale hasta cerrar la pestaña */ } applyVolume(); }
function sonidoApagado() { return NV_SON.mudo; }
function volGeneral() { return NV_SON.mudo ? 0 : 0.55 * NV_SON.vol; }
function volMusica() { return 0.7 * NV_SON.mus; }

Object.assign(SFX, {
  nvLaser: (v = 1) => tone(1900, 420, 0.1, 'sawtooth', 0.03 * v),
  nvRail: (v = 1) => { tone(520, 70, 0.26, 'sawtooth', 0.07 * v); noise(0.08, 0.12 * v, 1800, 'bandpass'); },
  nvFlak: (v = 1) => { noise(0.09, 0.1 * v, 2400, 'bandpass'); tone(240, 90, 0.08, 'square', 0.04 * v); },
  nvMisil: (v = 1) => { noise(0.28, 0.1 * v, 1500, 'bandpass'); tone(260, 800, 0.24, 'sawtooth', 0.035 * v); },
  nvDron: (v = 1) => tone(1300, 1700, 0.05, 'sine', 0.035 * v),
  nvLaserE: (v = 1) => tone(900, 240, 0.12, 'square', 0.03 * v),
  nvDisparoE: (v = 1) => { noise(0.06, 0.07 * v, 1500, 'bandpass'); tone(420, 160, 0.07, 'triangle', 0.04 * v); },
  nvImpacto: (v = 1) => noise(0.05, 0.08 * v, 2800, 'bandpass'),
  nvGolpeNave: () => { noise(0.18, 0.25, 700); tone(130, 55, 0.2, 'sawtooth', 0.14); },
  nvEstalla: (v = 1) => { noise(0.22, 0.2 * v, 900); tone(140, 50, 0.2, 'sine', 0.2 * v); },
  nvBoom: (v = 1) => { noise(0.35, 0.25 * v, 800); tone(110, 42, 0.3, 'sine', 0.25 * v); },
  nvBoomGrande: () => { noise(0.9, 0.5, 560); tone(90, 32, 0.7, 'sine', 0.45); noise(0.5, 0.25, 2200, 'bandpass', 0.18); },
  nvChatarra: () => tone(1400, 1900, 0.05, 'triangle', 0.035),
  nvSalto: () => { noise(0.7, 0.14, 500, 'bandpass'); tone(120, 900, 0.6, 'sawtooth', 0.05); tone(900, 200, 0.3, 'sine', 0.05, 0.55); },
  nvJefeLlega: () => { tone(110, 110, 0.9, 'sawtooth', 0.12); tone(165, 150, 0.9, 'sawtooth', 0.09, 0.05); noise(0.9, 0.12, 400); },
  nvRango: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.08, i * 0.07)),
  nvEvolucion: () => { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.09, i * 0.09)); noise(0.6, 0.12, 3000, 'highpass', 0.2); },
  nvCartas: () => { noise(0.2, 0.06, 5000, 'highpass'); tone(660, 1320, 0.2, 'sine', 0.06); tone(990, 1760, 0.2, 'sine', 0.05, 0.1); },
  nvDescubre: () => { [659, 880, 1175].forEach((f, i) => tone(f, f * 1.5, 0.16, 'triangle', 0.07, i * 0.08)); noise(0.3, 0.06, 4000, 'highpass', 0.2); },
  nvHabilidad: () => { tone(330, 990, 0.25, 'sawtooth', 0.06); noise(0.3, 0.1, 1800, 'bandpass', 0.05); tone(990, 1320, 0.15, 'triangle', 0.07, 0.2); },
  nvElige: () => { tone(880, 1320, 0.1, 'triangle', 0.08); tone(1320, 1760, 0.12, 'triangle', 0.07, 0.07); },
  nvEstacion: () => { tone(300, 180, 0.35, 'sine', 0.12); noise(0.3, 0.1, 600); tone(660, 660, 0.12, 'triangle', 0.06, 0.3); tone(880, 880, 0.2, 'triangle', 0.06, 0.4); },
});
Object.assign(THROTTLE, { nvLaser: 90, nvRail: 90, nvFlak: 110, nvMisil: 140, nvDron: 120, nvLaserE: 110, nvDisparoE: 110, nvImpacto: 55, nvGolpeNave: 160, nvEstalla: 90, nvBoom: 60, nvChatarra: 90, nvSalto: 300 });

// Todos los efectos de la partida pasan por aquí: tope de sonidos por décima de segundo y volumen según lo cerca que esté (x, y: dónde suena).
let nvSonCuenta = 0, nvSonVentana = 0;
function nvSnd(nombre, S, x, y, v) {
  const t = performance.now(); if (t - nvSonVentana > 100) { nvSonVentana = t; nvSonCuenta = 0; }
  if (nvSonCuenta >= 6) return; nvSonCuenta++;
  if (S && x !== undefined) { if (!nvVisible(S, x, y, 80)) return; const k = Math.hypot(x - S.nave.x, y - S.nave.y) / (nvVista(S) || 1); v = (v || 1) * Math.max(0.35, 1 - k * 0.5); }
  play(nombre, v === undefined ? 1 : v);
}

// Qué canción suena: menús y galaxia, misión, jefe (también cuando está saltando hacia aquí), estación y los finales (que suenan una vez).
let nvMusicaQue = undefined;
function nvMusicaDeseada() {
  const S = NVP.S; if (!S) return 'nvMenu';
  if (S.estado === 'final') return S.fin.estado === 'victoria' ? 'nvVictoria' : 'nvDerrota';
  if (S.estado === 'victoria' || S.estado === 'derrota') return undefined;   // el final ya sonó: sigue lo que haya
  if (S.estado === 'estacion') return 'nvEstacion';
  return S.jefe || S.jefeSalto ? 'nvJefe' : 'nvMision';
}
setInterval(() => {
  if (!AC || !M.bus) return;   // hasta el primer toque no hay audio; se vuelve a intentar
  const q = nvMusicaDeseada(); if (q === undefined || q === nvMusicaQue) return;
  nvMusicaQue = q; musicSet(q);
}, 250);

// Todos los botones del juego hacen «clic»; el audio arranca con el primer toque (core lo engancha).
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.nv-boton, button')) play('select'); }, true);

// Los controles de volumen (se pintan donde el juego quiera: galaxia).
function nvControlSonido() {
  const f = nvEl('nv-sonido');
  const fila = (txt, clave) => {
    const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = Math.round(NV_SON[clave] * 100); r.setAttribute('aria-label', txt);
    r.oninput = () => { NV_SON[clave] = r.value / 100; nvSonGuarda(); };
    const l = nvEl('nv-sonfila'); l.appendChild(nvEl('', txt)); l.appendChild(r); return l;
  };
  const mudo = nvEl('nv-boton', '', 'button'), pinta = () => { mudo.textContent = NV_SON.mudo ? tr('Sonido: no') : tr('Sonido: sí'); };
  mudo.onclick = () => { NV_SON.mudo = !NV_SON.mudo; nvSonGuarda(); pinta(); };
  pinta();
  f.appendChild(fila(tr('Música'), 'mus')); f.appendChild(fila(tr('Efectos'), 'vol')); f.appendChild(mudo);
  return f;
}

;
// Fans Of Nova · NV: el objeto global donde cuelgan las piezas con capas del juego (NV.Golpe…), en vez de soltar funciones globales.
// Capas (docs/calidad/ARQUITECTURA.md): dominio/ (las reglas, sin pantalla, sonido ni azar propio), los casos de uso y los adaptadores
// (dibujo, DOM, sonido). El resto de Nova sigue en el estilo de siempre (nv...) y se va moviendo aquí por la ficha docs/nova/MIGRACION.md.
'use strict';
const NV = {};
// la dirección de un archivo del juego (arte, sus .json) con su huella o su ?v= (NUCLEO.ruta, ADR 276); en los tests, sin core, tal cual
NV.ruta = src => (typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src);

;
// Fans Of Nova · NV.Golpe: las reglas de un impacto sobre un enemigo (escudo, estados, reacciones y combos), sin sonido, chispas ni azar.
// Cada paso es una función corta: unas devuelven el daño que queda, otras cambian al enemigo `e` (el dominio es suyo) y devuelven los avisos
// que la pantalla debe enseñar ({ txt, color, g, dy, t }). nvGolpe (armas.js) los junta y se ocupa de dibujar. Probado en tests/nova/unitarios.
'use strict';
NV.Golpe = (() => {
  const escudoEnPie = e => e.esc > 0 && !(e.est.escudoCaido > 0);
  const aviso = (e, txt, color, g, dy, t) => ({ x: e.x, y: e.y - dy, t, txt, color, g });

  // La EM no atraviesa un escudo en pie ni un casco pasivo: antes hay que tumbarlo
  function repele(e, carga) { return carga === 'em' && (escudoEnPie(e) || !!e.d.pasivo); }

  // Lo que cambia el daño antes de tocar el escudo: Brecha, Ablandado, Interferido, resistencia del casco y Cazador del lanzador.
  // `seAleja`: si el enemigo huye de tu nave (lo calcula quien llama, porque necesita la posición de la nave).
  // El daño según los estados del enemigo (brecha, calor e interferencia) y luego según el arma (resistencia y Cazador), en ese orden
  function porEstados(d, e, carga, K) {
    if (carga === 'cinetica' && e.est.brecha > 0) d *= 1.5;
    if ((carga === 'cinetica' || carga === 'explosiva') && e.calor > 0) d *= 1 + Math.min(K.ablandado.max, K.ablandado.porCalor * e.calor);
    if (e.est.interferido > 0 && carga !== 'em') d *= 1 + K.interferencia.defensa;
    return d;
  }
  function porArma(d, e, w, K, seAleja) {
    if (e.resiste === w.carga) d *= 0.5;
    if (w.portador === 'lanzador' && seAleja) d *= K.cazador.mult;
    return d;
  }
  function multiplicaDano(d, e, w, K, seAleja) { return porArma(porEstados(d, e, w.carga, K), e, w, K, seAleja); }

  // Qué reacción provocan el estado que ya tiene el enemigo y la carga que le llega (null si ninguna)
  // La reacción que salta: la primera cuyo estado lleva el enemigo y cuya carga encaja (la marca solo la hace saltar la explosiva)
  function cargaVale(r, carga) {
    return r.b === 'cualquiera' || r.b === carga || (r.id === 'impactoLimpio' && carga === 'cinetica') || (r.id === 'fundido' && carga === 'termica');
  }
  const encaja = (r, est, carga) => est[r.a] > 0 && cargaVale(r, carga) && (r.a !== 'marcado' || carga === 'explosiva');
  function eligeReaccion(est, carga, reacciones) { return reacciones.find(r => encaja(r, est, carga)) || null; }

  // El escudo absorbe y la energía lo tumba; devuelve el daño que pasa al casco (antes de multCasco)
  function absorbeEscudo(e, d, w, c, A) {
    const K = A.combos, est = e.est;
    const pasa = w.portador === 'railgun' && w.carga === 'cinetica' ? d * K.perforaescudos.pasa : 0;   // Perforaescudos: parte va directa al casco
    d -= pasa;
    const mE = c.multEscudo, abs = Math.min(e.esc, d * mE);
    e.esc -= abs; d = Math.max(0, d - abs / mE) + pasa;
    if (w.carga === 'energia' || e.esc <= 0) { est.escudoCaido = A.estados.escudoCaido.duracion; e.esc = 0; }
    return d;
  }

  // Térmica: acumula calor (por el `calorMult` de la fusión: el doble con Haz enfocado; más con el láser, menos con cada perdigón del flak, aunque más con el Flak
  // incandescente, y más si está Interferido); a 100 explota y vuelve a 0
  const CALOR_PORTADOR = { laser: K => K.laser.acumula, flak: (K, w) => (w.fusion && w.fusion.calorPerdigon) ?? K.metrallaIncendiaria.perdigon };
  function calienta(e, w, A, fuera) {
    const K = A.combos, porPortador = CALOR_PORTADOR[w.portador] ? CALOR_PORTADOR[w.portador](K, w) : 1;
    e.calor += 14 * ((w.fusion && w.fusion.calorMult) || 1) * porPortador * (e.est.interferido > 0 ? K.sobrecargaLenta.calor : 1);
    if (e.calor < 100) return;
    e.calor = 0; fuera.explosion = { radio: 70, dano: 50 * A.tamanos[w.tam] };
    fuera.avisos.push(aviso(e, '¡Sobrecarga!', '#ff4b4b', 1, 20, 1));
  }
  // EM: interfiere (el doble sobre una Brecha, salvo en área), alarga el Escudo caído (Cortacircuitos) y acumula sistemas hasta el Apagón
  function interfiere(e, w, c, A, sinReaccion, fuera) {
    const K = A.combos, est = e.est, nuevo = !(est.interferido > 0);
    est.interferido = A.estados[c.estado].duracion * ((est.brecha > 0 && !sinReaccion) ? 2 : 1);
    if (est.escudoCaido > 0) est.escudoCaido = Math.max(est.escudoCaido, K.cortacircuitos.escudoCaido);
    e.sis = (e.sis || 0) + K.interferencia.sistemas * (w.portador === 'laser' ? K.laser.acumula : 1);
    if (e.sis >= 100) { e.sis = 0; est.apagon = (e.d.jefe || e.d.capitan ? 0.5 : 1) * A.estados.apagon.duracion; fuera.avisos.push(aviso(e, 'Apagón', c.color, 1, 20, 1)); fuera.apagon = true; }
    else if (nuevo) fuera.avisos.push(aviso(e, 'Interferido', c.color, 0, 20, 0.8));
  }
  // El estado que deja cada carga. Devuelve { avisos, explosion, apagon }: `explosion` pide a quien llama una explosión de sobrecarga;
  // `apagon`, si este golpe ha llegado al Apagón (para el aviso de combo descubierto).
  function aplicaEstado(e, w, c, A, sinReaccion) {
    const fuera = { avisos: [], explosion: null, apagon: false };
    if (c.estado === 'sobrecalentado') calienta(e, w, A, fuera);
    else if (c.estado === 'interferido') interfiere(e, w, c, A, sinReaccion, fuera);
    else e.est[c.estado] = A.estados[c.estado].duracion;
    return fuera;
  }

  // El siguiente impacto de otro tipo que no sea explosivo contra un Marcado es crítico, y gasta la marca
  function consumeMarca(est, carga) {
    if (!(est.marcado > 0) || carga === 'explosiva') return false;
    est.marcado = 0;
    return true;
  }

  // Golpeado en el casco mientras está Interferido, el escudo tarda en volver (`d` es el daño que llegó al casco). Va ANTES de aplicar el estado.
  function frenaEscudo(e, d, K, sinEstado) {
    if (d > 0 && e.est.interferido > 0 && e.d.esc && !sinEstado) e.sinEsc = K.sobrecargaLenta.sinEscudo;
  }

  // Plasma: la energía atiza el calor que el enemigo ya tiene (sin pasar de 99: la sobrecarga la dispara un golpe térmico)
  function plasma(e, w, K, sinEstado) {
    if (w.carga === 'energia' && e.calor > 0 && e.calor < 99 && !sinEstado) e.calor = Math.min(99, e.calor + K.plasma.calor);
  }

  // Pulso expansivo: la explosión de una explosiva sobre un Interferido interfiere a los vecinos (los vivos y sin escudo en pie)
  function pulsoExpansivo(e, K) {
    if (e.muerto || escudoEnPie(e)) return;
    e.est.interferido = Math.max(e.est.interferido || 0, K.pulsoExpansivo.duracion);
    e.sis = Math.min(99, (e.sis || 0) + K.pulsoExpansivo.sistemas);
  }

  return { pulsoExpansivo, consumeMarca, frenaEscudo, plasma, repele, multiplicaDano, eligeReaccion, absorbeEscudo, aplicaEstado, escudoEnPie };
})();

;
// Fans Of Nova · NV.Campana: las reglas de la campaña personal (una campaña nueva, lo que paga una misión y cómo se cierra) sobre el objeto
// de la campaña guardada (SAVE). Sin localStorage, reloj, retos ni pantalla: el azar se le pasa y los avisos (retos, galaxia de la comunidad,
// guardar) los hace quien llama (campana.js). Probado en tests/nova/unitarios/campana-dominio.test.mjs.
'use strict';
NV.Campana = (() => {
  // Una campaña vacía; de la versión 1 (`prev`) se conservan la aleación, las mejoras y las cuentas. `azar` da un número en [0, 1).
  function nueva(prev, azar) {
    const p = prev || {};
    return { v: 2, faccion: null, semilla: 1 + Math.floor(azar() * 1e9), aleacion: p.aleacion || 0, mejoras: p.mejoras || {}, libres: [], misiones: p.misiones || 0, victorias: p.victorias || 0, fac: p.fac || {}, combos: p.combos || {} };
  }

  // Lo que paga una misión: 5 por rango y medio por enemigo, +30 % por cada nivel de peligro por encima de 1; perder paga la mitad
  function aleacionMision(rango, muertos, peligro, gano) {
    const base = 5 * rango + 0.5 * muertos, p = 1 + 0.3 * ((peligro || 1) - 1);
    return Math.round(base * p * (gano ? 1 : 0.5));
  }

  // Cierra una misión en la campaña `c`: suma la aleación, cuenta la misión y, si se ganó, la victoria y el sector liberado.
  // Devuelve { aleacion, libero } para que quien llama avise a los retos y a la galaxia de la comunidad.
  function cierraMision(c, { rango, muertos, peligro, gano, sector }) {
    const aleacion = aleacionMision(rango, muertos, peligro, gano);
    c.aleacion += aleacion; c.misiones++;
    let libero = false;
    if (gano) {
      c.victorias++;
      if (sector && !c.libres.includes(sector)) { c.libres.push(sector); libero = true; }
    }
    return { aleacion, libero };
  }

  // Lo que enseña la ventana de «¿qué partida quieres?» de la nube al comparar dos campañas
  function resumen(s) {
    const n = v => (typeof v === 'number' && isFinite(v) ? v : 0), suma = o => Object.keys(o || {}).reduce((a, k) => a + n(o[k]), 0);
    return [['Aleación', n(s.aleacion)], ['Sectores liberados', (s.libres || []).length], ['Misiones jugadas', n(s.misiones)],
      ['Misiones ganadas', n(s.victorias)], ['Mejoras de la nave capital', suma(s.mejoras)]];
  }

  return { nueva, aleacionMision, cierraMision, resumen };
})();

;
// Fans Of Nova · NV.Frente: las reglas de Nova sobre la galaxia de la comunidad (lo tuyo: patrón, aportes, parte de guerra, premios y
// cambio de patrón). No mira el reloj ni la partida guardada: recibe la campaña `c`, la semana de hoy y el estado de la semana que calcula
// el sistema común (core/js/sistema/frente.js). Los datos (NV_FRENTE) y el mapa están en frente-nova.js, que es quien lo usa.
'use strict';
NV.Frente = (() => {
  // Lo tuyo dentro de la campaña (c.frente). Si empieza otra semana, la anterior queda pendiente para el parte de guerra.
  function deSemana(c, hoy) {
    if (!c.frente) c.frente = { semana: null, aportes: [], previa: null, patron: null, cosmeticos: [] };
    const f = c.frente;
    if (f.semana !== hoy) {
      if (f.semana && f.aportes.length) f.previa = { semana: f.semana, aportes: f.aportes, cobrada: false };
      f.semana = hoy; f.aportes = [];
    }
    return f;
  }
  const patron = c => (c.frente && c.frente.patron) || c.faccion;

  // Lo que suma una misión a tu patrón
  function puntosMision(P, gano, libero) { return P.mision + (gano ? P.victoria : 0) + (libero ? P.libera : 0); }
  const misPuntos = aportes => aportes.reduce((a, x) => a + x.puntos, 0);

  // El parte de guerra de la semana pasada, con `est` = cómo quedó (simulada con sus 7 días). null si no hay nada que cobrar.
  function parte(f, est, R, cosmeticos) {
    if (!f.previa || f.previa.cobrada) return null;
    const ganadora = est.ranking[0].faccion, mios = misPuntos(f.previa.aportes), conGanadora = f.previa.aportes.some(a => a.faccion === ganadora);
    const aleacion = Math.round(Math.min(R.tope, mios * R.porPunto) * (conGanadora ? R.ganadora : 1));
    const cosmetico = conGanadora ? cosmeticos.map(t => ganadora + '-' + t).find(id => !f.cosmeticos.includes(id)) || null : null;
    const extra = conGanadora && !cosmetico ? R.repetida || 0 : 0;   // ya tenías los tres de la ganadora: un extra de aleación y nada más
    return { est, ganadora, mios, aleacion, cosmetico, extra };
  }
  function cobra(c, f, p) {
    c.aleacion += p.aleacion + (p.extra || 0);
    if (p.cosmetico) { f.cosmeticos.push(p.cosmetico); NV.Cosmeticos.estrena(f, p.cosmetico); }
    f.previa.cobrada = true;
  }

  // Cambiar de patrón: carísimo a la primera del ranking, casi gratis a la última
  function precio(fac, ranking, C) {
    const i = ranking.findIndex(x => x.faccion === fac), n = ranking.length - 1;
    return Math.round(C.min + (C.max - C.min) * (n - i) / n);
  }
  // Devuelve true si se cambió (y cobra la aleación); false si ya es tu patrón o no te llega
  function cambia(c, f, fac, cuesta) {
    if (fac === patron(c) || c.aleacion < cuesta) return false;
    c.aleacion -= cuesta; f.patron = fac;
    return true;
  }

  return { deSemana, patron, puntosMision, misPuntos, parte, cobra, precio, cambia };
})();

;
// Fans Of Nova · NV.Enemigo: lo que le pasa a una nave enemiga con el tiempo, sin mirar dónde está tu nave ni la pantalla: los estados se
// gastan, el fuego (Fundido) quema, los sistemas se reponen y el escudo se recarga si nada lo impide. Lo usa nvEnemigos (enemigos.js).
'use strict';
NV.Enemigo = (() => {
  // Los estados (brecha, escudoCaido, interferido…) duran segundos: se descuentan y se borran al acabar
  function gastaEstados(e, dt) { for (const k in e.est) if ((e.est[k] -= dt) <= 0) delete e.est[k]; }

  // El fuego del Fundido: quita vida cada segundo hasta que se apaga. Devuelve el daño hecho en este paso (0 si no arde).
  function quema(e, dt) {
    if (!e.dot) return 0;
    const d = e.dot.dps * dt;
    e.hp -= d;
    if ((e.dot.t -= dt) <= 0) e.dot = null;
    return d;
  }

  // Sistemas y escudo: los sistemas bajan cuando cesa la interferencia; el escudo vuelve a 6 por segundo si no está caído,
  // interferido ni frenado (sinEsc, de golpear el casco mientras estaba interferido)
  function recupera(e, dt) {
    if (e.sinEsc > 0) e.sinEsc -= dt;
    if (e.sis > 0 && !(e.est.interferido > 0)) e.sis = Math.max(0, e.sis - 20 * dt);
    if (e.d.esc && e.esc < e.escMax && !(e.est.escudoCaido > 0) && !(e.est.interferido > 0) && !(e.sinEsc > 0)) e.esc = Math.min(e.escMax, e.esc + dt * 6);
  }

  // Un paso de tiempo de todo lo anterior, en el orden de siempre. Devuelve { quemado, muere }.
  function pasaTiempo(e, dt) {
    gastaEstados(e, dt);
    if (e.flash > 0) e.flash -= dt;
    const quemado = quema(e, dt);
    if (quemado && e.hp <= 0) return { quemado, muere: true };
    recupera(e, dt);
    return { quemado, muere: false };
  }

  // A qué velocidad va una nave sin armas propias: más lenta si está apagada; el jefe, más rápido por debajo de media vida
  function velocidad(e, apagado) { return e.d.vel * (apagado ? 0.3 : 1) * (e.d.jefe && e.hp < e.hpMax / 2 ? 1.4 : 1); }

  return { gastaEstados, quema, recupera, pasaTiempo, velocidad };
})();

;
// Fans Of Nova · NV.Cartas: las reglas de las fusiones de armas (qué parejas se pueden fusionar y qué queda al hacerlo), sin textos ni pesos.
// Las cartas en sí (títulos, pesos, sorteo) están en cartas.js.
'use strict';
NV.Cartas = (() => {
  // Mixta: el portador de una con la carga de la otra (de cargas distintas). Doble: dos del mismo portador y la misma carga.
  function encaja(a, b, f) {
    if (f.tipo === 'doble') return a.portador === f.portador && b.portador === f.portador && a.carga === f.carga;
    return a.portador === f.portador && b.carga === f.carga && a.carga !== b.carga;
  }
  // Todas las fusiones posibles con las armas activas, como [a, b, fusion], en el orden de siempre. Un arma ya fusionada no vuelve a fusionarse.
  function fusiones(act, tabla) {
    const out = [];
    for (const a of act) for (const b of act) {
      if (a === b || a.fusion || b.fusion) continue;
      for (const f of tabla) if (encaja(a, b, f)) out.push([a, b, f]);
    }
    return out;
  }
  // Fusionar: `b` sale de la nave y `a` se queda con la fusión, el mejor nivel de los dos y el tamaño mayor
  function fusiona(armas, a, b, f) {
    armas.splice(armas.indexOf(b), 1);
    a.fusion = f; a.portador = f.portador; a.carga = f.carga; a.nivel = Math.max(a.nivel, b.nivel);
    if (b.tam === 'L' || (b.tam === 'M' && a.tam === 'S')) a.tam = b.tam;
  }
  return { encaja, fusiones, fusiona };
})();

;
// Fans Of Nova · NV.Dron: la batería de un dron. Trabajando (cazando o reparando) dura 8 s; orbitando sin hacer nada, 30 s; vacía, el dron se
// guarda en su hueco y tarda 3 s en recargarse del todo. Lo usa nvDrones (armas.js).
'use strict';
NV.Dron = (() => {
  const TRABAJO = 8, ORBITA = 30, RECARGA = 3;
  // Gasta batería; devuelve false si se ha vaciado (y lo deja guardándose)
  function gasta(d, dt, trabaja) {
    d.bat -= dt / (trabaja ? TRABAJO : ORBITA);
    if (d.bat > 0) return true;
    d.bat = 0; d.dock = true;
    return false;
  }
  // Recarga en el hueco; llena, vuelve a salir
  function recarga(d, dt) {
    d.bat += dt / RECARGA;
    if (d.bat >= 1) { d.bat = 1; d.dock = false; }
  }
  return { gasta, recarga, TRABAJO, ORBITA, RECARGA };
})();

;
// Fans Of Nova · NV.Jefe: cómo se mueve y apunta el jefe, en cuentas puras (sin azar, sin pantalla). El piloto entero, con sus ataques,
// está en jefe.js; aquí solo lo que se puede probar con números.
'use strict';
NV.Jefe = (() => {
  // Velocidad que quiere llevar: se acerca si estás lejos, se aleja si estás cerca y, a su distancia, gira de lado. Más rápido herido (f2),
  // muy lento apuntando el cañón (tele) y a medias justo después de disparar (quieto): ese es su punto débil.
  function velocidad(p, e, ideal, f2, J) {
    const dx = p.ve.x - e.x, dy = p.ve.y - e.y, d = Math.hypot(dx, dy) || 1, ax = dx / d, ay = dy / d;
    const rad = d > ideal * 1.15 ? 1 : d < ideal * 0.75 ? -1 : 0;
    const k = p.tele ? 0.2 : p.quieto > 0 ? 0.5 : 1, lado = rad ? 0.6 : 1, f = f2 ? 1.25 : 1;
    return [(ax * rad + -ay * p.lado * lado) * J.vel * f * k, (ay * rad + ax * p.lado * lado) * J.vel * f * k];
  }
  // Gira el ángulo `a` hacia `meta` como mucho `max` radianes, por el lado corto
  function giraCanon(a, meta, max) {
    let da = meta - a; da = Math.atan2(Math.sin(da), Math.cos(da));
    return a + Math.max(-max, Math.min(max, da));
  }
  return { velocidad, giraCanon };
})();

;
// Fans Of Nova · NV.Arma: las cuentas de tus armas que no dependen de la pantalla: a qué ángulo llega cada cara, cuántas balas sale de cada
// disparo y cómo son (velocidad, tamaño, vida, perforación). `kf` es el factor de tamaño del rango de tu nave (nvFactor). Lo usa armas.js.
'use strict';
NV.Arma = (() => {
  // ¿Está (vx, vy) dentro del arco de la cara que mira hacia (dx, dy)? `arco` es medio arco en radianes; con 360º todo vale
  function enArco(vx, vy, dx, dy, d2, grados, arco) {
    if (grados >= 360) return true;
    const dot = (vx * dx + vy * dy) / Math.sqrt(d2 || 1);
    return Math.acos(Math.max(-1, Math.min(1, dot))) <= arco;
  }
  // Cuántas balas salen: las que diga la fusión (`balas`: la Railgun gemela, 2; la Batería de flak, 10) o las del portador (flak 6,
  // lo demás 1); el flak y el lanzador suman además las de su variante
  function balas(portador, fusion, varN) {
    const propias = fusion && fusion.balas;
    if (portador === 'flak') return (propias || 6) + varN;
    if (propias) return propias;
    if (portador === 'lanzador') return 1 + varN;
    return 1;
  }
  // Cuánto se aparta de lado la bala i de n (0 = sale del centro): solo las fusiones con `separacion` (la Railgun gemela) disparan en
  // paralelo; las demás balas múltiples se abren en abanico
  function ladoParalelo(fusion, i, n, kf) { return fusion && fusion.separacion && n > 1 ? (i - (n - 1) / 2) * fusion.separacion * kf : 0; }
  // Velocidad de la bala: las balas también corren más cuanto mayor es la nave
  function velocidad(portador, kf) { return (portador === 'railgun' ? 900 : portador === 'flak' ? 430 : 270) * Math.pow(kf, 0.9); }
  function radio(portador, kf, tamBala) { return (portador === 'railgun' ? 4 : portador === 'flak' ? 3 : 4.5) * kf * tamBala; }
  // Cuánto vive: el flak, lo justo para llegar a su alcance; la railgun, casi un segundo; lo demás, 3 s
  function vida(portador, alcance, kf, tamRango, v) {
    if (portador === 'flak') return alcance * kf * tamRango / v + 0.1;
    if (portador === 'railgun') return 0.9 * Math.pow(kf, 0.1) * tamRango;
    return 3;
  }
  // A cuántos enemigos atraviesa
  function perfora(portador, varPerf) { return (portador === 'railgun' ? 3 : 1) + varPerf; }
  // El misil gira hacia (tx, ty) como mucho 3,5 rad/s, sin cambiar de velocidad
  function guia(b, tx, ty, dt) {
    const va = Math.atan2(b.vy, b.vx), na = Math.atan2(ty - b.y, tx - b.x);
    let d = na - va; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283;
    const a = va + Math.max(-3.5 * dt, Math.min(3.5 * dt, d)), v = Math.hypot(b.vx, b.vy);
    b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v;
  }
  return { guia, enArco, balas, ladoParalelo, velocidad, radio, vida, perfora };
})();

;
// Fans Of Nova · NV.Nave: lo que le pasa a tu nave con el tiempo: el escudo se recarga si llevas un rato sin que te peguen, el parpadeo del
// golpe se apaga y la regeneración (mejora de sistema) cura poco a poco. Lo usa nvPaso (partida.js).
'use strict';
NV.Nave = (() => {
  function recupera(n, mejoras, dt) {
    if (n.esc) { if (n.esc.sin > 0) n.esc.sin -= dt; else n.esc.hp = Math.min(n.esc.cap, n.esc.hp + n.esc.reg * dt); }
    if (n.golpeado > 0) n.golpeado -= dt;
    if (mejoras.regen) n.hp = Math.min(n.hpMax, n.hp + mejoras.regen * dt);
  }
  return { recupera };
})();

;
// Fans Of Nova · NV.Oleadas: cuándo salen enemigos y cuándo llega el jefe. Sin azar ni pantalla: dice QUÉ oleadas tocan; dónde y cómo
// entran (el salto hiperespacial) lo hace nvSpawn (enemigos.js).
'use strict';
NV.Oleadas = (() => {
  // Lo lleno que está tu zona (1200 alrededor): cada enemigo cuenta 1, y 2 si te saca más de un rango. Rocas y nidos no cuentan.
  function carga(enem, n) {
    let c = 0;
    for (const e of enem) if (!e.muerto && !e.d.pasivo && !e.d.nido && Math.hypot(e.x - n.x, e.y - n.y) < 1200) c += e.rango > n.rango + 1 ? 2 : 1;
    return c;
  }
  // Las oleadas que tocan en este paso (en su orden): cada una cuenta su tiempo en `cuentas` y sale al llegar a `cada`.
  // Con la zona llena (carga 12) no sale ninguna más. Apunta el tiempo también en la oleada (o.tiempo), como siempre.
  function tocan(oleadas, cuentas, t, dt, cargaZona) {
    const out = [];
    for (const o of oleadas) {
      if (cargaZona >= 12) break;
      if (t < o.desde) continue;
      const k = o.tipo + o.desde;
      o.tiempo = (cuentas[k] = (cuentas[k] || 0) + dt);
      if (o.tiempo < o.cada) continue;
      cuentas[k] = 0;
      out.push(o);
    }
    return out;
  }
  // El jefe llega al matar 3 capitanes o al cumplirse su tiempo
  function llegaJefe(capMuertos, t, tiempoJefe) { return capMuertos >= 3 || t >= tiempoJefe; }
  return { carga, tocan, llegaJefe };
})();

;
// Fans Of Nova · NV.Navega: cómo pilotan las naves enemigas armadas, en cuentas puras: el rumbo que buscan según su estilo y cuánto
// pueden girar. El estado de cada nave (e.nav) y el azar de sus cambios de lado los lleva navegacion-enemiga.js.
'use strict';
NV.Navega = (() => {
  // Gira el ángulo `a` hacia `meta` como mucho `max` radianes, por el lado corto
  function gira(a, meta, max) {
    const da = Math.atan2(Math.sin(meta - a), Math.cos(meta - a));
    return a + Math.max(-max, Math.min(max, da));
  }
  // Los de alcance medio y largo se quedan a su distancia ideal (70 % o 85 % del alcance): se acercan, se alejan girando o dan vueltas.
  // Devuelve [rumbo, multiplicador de velocidad]. `ang`: hacia tu nave; `bamb`: el zigzag de este momento.
  function rumboADistancia(st, ang, dist, alc, bamb) {
    const ideal = alc * (st.estilo === 'largo' ? 0.85 : 0.7);
    if (dist > ideal * 1.15) return [ang + bamb, 1];
    if (dist < ideal * 0.75) return [ang + Math.PI * 0.9 * st.lado + bamb, 1.1];
    return [ang + st.lado * 1.2 + bamb, 0.9];
  }
  return { gira, rumboADistancia };
})();

;
// Fans Of Nova · NV.Combos: qué combinaciones con nombre puede descubrir el jugador (reacciones, combos de carga, talentos de portador y el
// Apagón), cuáles actúan en un golpe y cómo se apuntan en la campaña. Sin pantalla, sonido ni azar: el aviso y la página del Arsenal son
// adaptadores (armas.js, interfaz.js, arsenal-combos.js). Diseño en docs/nova/avisos-de-combos.md; probado en tests/nova/unitarios.
'use strict';
NV.Combos = (() => {
  // Los combos de NOVA_ARMAS.combos que son reglas de base de una carga, no algo que se descubra al combinar
  const DE_BASE = ['interferencia', 'laser'];

  // La lista de descubribles, en orden de la página: { id, nombre, efecto, cargas: [dos cargas, la pista], portador? }
  function catalogo(A) {
    const out = A.reacciones.map(r => ({ id: r.id, nombre: r.nombre, efecto: r.efecto, cargas: [r.cargaA, r.cargaB] }));
    for (const id in A.combos) {
      if (DE_BASE.includes(id)) continue;
      const k = A.combos[id], cargas = (k.cargas || []).slice(0, 2);
      out.push({ id, nombre: k.nombre, efecto: k.efecto, cargas, portador: k.portador || null });
    }
    out.push({ id: 'apagon', nombre: A.estados.apagon.nombre, efecto: A.estados.apagon.efecto, cargas: ['em', 'em'] });
    return out;
  }

  // Cuándo actúa cada combo en un golpe, mirado ANTES de aplicarlo (las reacciones y el Apagón los avisa quien los resuelve).
  // g: { carga, portador, est, calor, seAleja, escudoArriba }. Los de `conEstado` no actúan en un golpe que no deja estado.
  const fisica = c => c === 'cinetica' || c === 'explosiva';
  const CUANDO = [
    ['ablandado', g => fisica(g.carga) && g.calor > 0],
    ['cazador', g => g.portador === 'lanzador' && g.seAleja],
    ['perforaescudos', g => g.portador === 'railgun' && g.carga === 'cinetica' && g.escudoArriba],
    ['sobrecargaLenta', g => g.carga === 'termica' && g.est.interferido > 0, true],
    ['cortacircuitos', g => g.carga === 'em' && g.est.escudoCaido > 0, true],
    ['plasma', g => g.carga === 'energia' && g.calor > 0 && g.calor < 99, true],
    ['metrallaIncendiaria', g => g.portador === 'flak' && g.carga === 'termica', true],
  ];
  // Los combos que actúan en este golpe. `seAleja` y `escudoArriba` los calcula quien llama; `sinEstado`: golpe que no deja estado
  // (onda de una sobrecarga).
  function delGolpe(e, w, seAleja, escudoArriba, sinEstado) {
    const g = { carga: w.carga, portador: w.portador, est: e.est, calor: e.calor || 0, seAleja, escudoArriba };
    return CUANDO.filter(([, si, conEstado]) => !(conEstado && sinEstado) && si(g)).map(([id]) => id);
  }

  // ¿Es la primera vez? `vistos` es lo que la campaña ya conoce ({ id: veces }) y `nuevos`, lo descubierto en esta misión
  function esNuevo(vistos, nuevos, id) { return !((vistos || {})[id] > 0) && !nuevos.includes(id); }

  // Al cerrar la misión: suma las veces de cada combo a la campaña (`c.combos`) y devuelve los que eran nuevos para ella
  function junta(c, veces) {
    const vistos = c.combos || (c.combos = {}), nuevos = [];
    for (const id in veces) {
      if (!(veces[id] > 0)) continue;
      if (!(vistos[id] > 0)) nuevos.push(id);
      vistos[id] = (vistos[id] || 0) + veces[id];
    }
    return nuevos;
  }

  // Cuántos llevas descubiertos de los que hay
  function cuenta(c, A) {
    const vistos = c.combos || {}, todos = catalogo(A);
    return { hechos: todos.filter(x => vistos[x.id] > 0).length, total: todos.length };
  }

  return { catalogo, delGolpe, esNuevo, junta, cuenta };
})();

;
// Fans Of Nova · NV.Habilidad: las reglas de la habilidad activa de la nave (cuál te toca, cuándo se desbloquea, la recarga y cuánto dura),
// sin pantalla, sonido ni azar propio: lo que hace cada una en la partida está en habilidad.js. Datos en datos-habilidades.js.
// Probado en tests/nova/unitarios/habilidad-dominio.test.mjs.
'use strict';
NV.Habilidad = (() => {
  // La habilidad de una facción, lista para la misión: sin usar, sin recarga y sin efecto activo
  function nueva(H, faccion) {
    const def = H.facciones[faccion];
    if (!def) return null;
    return { def, id: def.id, cd: 0, activa: 0, efecto: null };
  }

  // Se desbloquea en cada misión al llegar la nave al rango que dicen los datos (el 2)
  function desbloqueada(H, rango) { return rango >= H.rango; }
  function lista(h, H, rango) { return !!h && desbloqueada(H, rango) && h.cd <= 0 && h.activa <= 0; }

  // Cuánto falta de la recarga, de 0 (lista) a 1 (recién usada): el anillo del botón
  function falta(h) { return h && h.cd > 0 ? Math.min(1, h.cd / h.def.recarga) : 0; }

  // Usarla: empieza la recarga y el efecto. La Tirada elige con el azar que se le pasa cuál de sus opciones hace.
  // Devuelve la definición del efecto que toca (la propia o la elegida), o null si no se puede.
  function usa(h, H, rango, azar, F) {
    if (!lista(h, H, rango)) return null;
    let def = h.def;
    if (def.opciones) { const id = def.opciones[Math.floor(azar() * def.opciones.length)]; def = Object.values(F).find(f => f.id === id); }
    h.cd = h.def.recarga; h.activa = def.dura || 0; h.efecto = def;
    return def;
  }

  // Pasa el tiempo. Devuelve el efecto que acaba de terminar (para deshacerlo) o null.
  function paso(h, dt) {
    if (!h) return null;
    if (h.cd > 0) h.cd = Math.max(0, h.cd - dt);
    if (h.activa <= 0) return null;
    h.activa -= dt;
    if (h.activa > 0) return null;
    const fin = h.efecto; h.activa = 0; h.efecto = null;
    return fin;
  }

  // ¿Está actuando ahora este efecto?
  function actua(h, id) { return !!h && h.activa > 0 && !!h.efecto && h.efecto.id === id; }

  return { nueva, desbloqueada, lista, falta, usa, paso, actua };
})();

;
// Fans Of Nova · NV.Guion: la primera misión guiada como una lista de pasos. Cada suceso de la partida (moverse, una baja, comer restos,
// elegir carta…) avanza el paso que toca; los que dependen de la suerte se dan por hechos al pasar su espera. Sin pantalla ni reloj
// propio: el tiempo se le pasa. Datos en datos-guion.js; lo enseña guion.js. Probado en tests/nova/unitarios/guion-dominio.test.mjs.
'use strict';
NV.Guion = (() => {
  function nuevo() { return { i: 0, llevo: 0, tiempo: 0 }; }
  function actual(g, D) { return g && D.pasos[g.i] || null; }
  function hecho(g, D) { return !!g && g.i >= D.pasos.length; }
  function avanza(g) { g.i++; g.llevo = 0; g.tiempo = 0; return true; }

  // Un suceso de la partida: suma al paso actual si es el suyo y lo completa al llegar a `cuanto`. Devuelve true si avanzó.
  function suceso(g, D, nombre, cantidad) {
    const p = actual(g, D);
    if (!p || p.suceso !== nombre) return false;
    g.llevo += cantidad === undefined ? 1 : cantidad;
    return g.llevo >= (p.cuanto || 1) ? avanza(g) : false;
  }

  // Pasa el tiempo: un paso con `espera` se da por hecho al cumplirse. Devuelve true si avanzó.
  function paso(g, D, dt) {
    const p = actual(g, D);
    if (!p) return false;
    g.tiempo += dt;
    return p.espera !== undefined && g.tiempo >= p.espera ? avanza(g) : false;
  }

  // El jefe llega al empezar su paso o, como tarde, a los `jefeEn` segundos
  function llegaJefe(g, D, t) { const p = actual(g, D); return (!!p && p.suceso === 'victoria') || t >= D.jefeEn; }

  return { nuevo, actual, hecho, suceso, paso, llegaJefe };
})();

;
// Fans Of Nova · NV.Cosmeticos: la colección de cosméticos de la galaxia de la comunidad (qué tienes, qué llevas puesto y la fila de
// las 27 casillas), sin pantalla ni dibujo. Un cosmético es un dato, 'facción-pieza' (por ejemplo 'pop-estela'); cómo se pinta está
// en cosmeticos-dibujo.js. Lo tuyo vive en la campaña (c.frente: cosmeticos = lo ganado, lleva = lo puesto). Diseño:
// docs/nova/cosmeticos-galaxia.md. Probado en tests/nova/unitarios/cosmeticos-dominio.test.mjs.
'use strict';
NV.Cosmeticos = (() => {
  const id = (fac, pieza) => fac + '-' + pieza;
  const parte = c => { const i = c.lastIndexOf('-'); return { fac: c.slice(0, i), pieza: c.slice(i + 1) }; };
  const tiene = (f, c) => !!f && (f.cosmeticos || []).includes(c);

  // Lo que llevas puesto: { pintura, estela, emblema } con el id o null. Lo que ya no tienes no se lleva.
  function lleva(f, piezas) {
    const l = (f && f.lleva) || {}, out = {};
    for (const p of piezas) out[p] = l[p] && tiene(f, l[p]) && parte(l[p]).pieza === p ? l[p] : null;
    return out;
  }
  // Ponerte uno (o quitarte la pieza con c = null). Solo lo que tienes y en su sitio. Devuelve true si cambió algo.
  function pon(f, pieza, c) {
    if (c !== null && (!tiene(f, c) || parte(c).pieza !== pieza)) return false;
    f.lleva = f.lleva || {};
    if ((f.lleva[pieza] || null) === c) return false;
    f.lleva[pieza] = c;
    return true;
  }
  // Las 27 casillas, por facción y en el orden de las piezas: cuál tienes y cuál llevas
  function coleccion(f, facciones, piezas) {
    const puesto = lleva(f, piezas);
    return facciones.map(fac => piezas.map(p => ({ id: id(fac, p), fac, pieza: p, tiene: tiene(f, id(fac, p)), puesto: puesto[p] === id(fac, p) })));
  }
  const cuenta = (f, facciones, piezas) => coleccion(f, facciones, piezas).flat().filter(x => x.tiene).length;
  // ¿Ya tienes toda la colección de una facción?
  const completa = (f, fac, piezas) => piezas.every(p => tiene(f, id(fac, p)));

  // Al ganar uno: si esa pieza la llevabas vacía, te lo pones (lo acabas de ganar: que se vea)
  function estrena(f, c) {
    const p = parte(c).pieza;
    if (!(f.lleva && f.lleva[p])) pon(f, p, c);
  }

  return { id, parte, tiene, lleva, pon, coleccion, cuenta, completa, estrena };
})();

;
// Fans Of Nova · NV.Flota: las reglas de la flota que trabaja mientras no juegas (cuánto produce cada nave, el tope de la bodega,
// recoger y cambiar de trabajo), sin pantalla ni reloj propio: la hora la pasa quien llama (`ahora`, en ms). Si el reloj va hacia
// atrás no se produce nada, y adelantarlo da como mucho una bodega llena. Datos: datos-flota.js. Diseño: docs/nova/idle-flota.md.
// Probado en tests/nova/unitarios/flota-dominio.test.mjs.
'use strict';
NV.Flota = (() => {
  const HORA = 3600000;
  const nueva = () => ({ naves: {}, mejoras: {} });
  const nivel = (fl, m) => (fl.mejoras && fl.mejoras[m]) || 0;

  // Horas que caben en la bodega y cuántas naves pueden trabajar a la vez
  const topeHoras = (fl, F) => F.topeHoras + nivel(fl, 'bodega') * F.mejoras.bodega.horas;
  const maxNaves = (fl, F) => F.naves[Math.min(nivel(fl, 'naves'), F.naves.length - 1)];
  const trabajando = fl => Object.keys(fl.naves).filter(id => fl.naves[id].trabajo);

  // Lo que produce una nave por hora: el ritmo de su trabajo, por su sector, su nivel (+10 % cada uno) y la mejora de velocidad
  function ritmo(n, fl, F) {
    const T = F.trabajos[n.trabajo];
    if (!T || T.bloqueado) return 0;
    const sector = (T.sectores && T.sectores[n.tipo]) || 1;
    return T.ritmo * sector * (1 + 0.1 * ((n.nivel || 1) - 1)) * (1 + nivel(fl, 'velocidad') * F.mejoras.velocidad.parte);
  }
  // Horas de trabajo que lleva una nave hasta `ahora`, con el tope de la bodega
  function horas(n, ahora, tope) {
    if (!n.trabajo || !(ahora > n.desde)) return 0;
    return Math.min(tope, (ahora - n.desde) / HORA);
  }

  // Lo que hay para recoger: el total por recurso, por nave, y si alguna ya tiene la bodega llena
  function pendiente(fl, ahora, F) {
    const tope = topeHoras(fl, F), out = { total: {}, naves: {}, llena: false };
    for (const id of trabajando(fl)) {
      const n = fl.naves[id], T = F.trabajos[n.trabajo], h = horas(n, ahora, tope), x = Math.floor(h * ritmo(n, fl, F));
      out.naves[id] = { horas: h, cantidad: x };
      if (T && T.produce && x > 0) out.total[T.produce] = (out.total[T.produce] || 0) + x;
      if (h >= tope && ritmo(n, fl, F) > 0) out.llena = true;
    }
    return out;
  }
  // Recoger: devuelve lo producido y vuelve a empezar a contar desde `ahora` (también si el reloj fue hacia atrás)
  function recoge(fl, ahora, F) {
    const p = pendiente(fl, ahora, F);
    for (const id of trabajando(fl)) fl.naves[id].desde = ahora;
    return p.total;
  }

  // Poner una nave a trabajar (o quitarla con trabajo = null) en un sector de tipo `tipo`. Lo que llevaba se recoge antes:
  // devuelve lo recogido, o null si no se puede (nave sin reclutar, trabajo bloqueado o ya trabajan todas las que caben).
  // ¿Puede la nave `n` pasar a `trabajo`? Quitarla siempre; un trabajo, si existe, no está bloqueado y cabe (o ya trabajaba)
  function cabe(fl, n, trabajo, F) {
    if (!trabajo) return true;
    const T = F.trabajos[trabajo];
    if (!T || T.bloqueado) return false;
    return !!n.trabajo || trabajando(fl).length < maxNaves(fl, F);
  }
  function asigna(fl, id, trabajo, sector, tipo, ahora, F) {
    const n = fl.naves[id];
    if (!n || !cabe(fl, n, trabajo, F)) return null;   // sin reclutar, trabajo que no vale o no caben más
    const antes = n.trabajo ? recogeNave(fl, n, ahora, F) : {};
    Object.assign(n, { trabajo: trabajo || null, sector: trabajo ? sector : null, tipo: trabajo ? tipo : null, desde: ahora });
    return antes;
  }
  function recogeNave(fl, n, ahora, F) {
    const x = Math.floor(horas(n, ahora, topeHoras(fl, F)) * ritmo(n, fl, F)), produce = x > 0 && F.trabajos[n.trabajo].produce;   // x > 0: el trabajo existe
    return produce ? { [produce]: x } : {};
  }

  // Mejoras de la flota: lo que cuesta la siguiente (null si ya está al máximo) y comprarla con la aleación de la campaña `c`
  function coste(fl, m, F) { const k = nivel(fl, m); return k < F.mejoras[m].max ? F.mejoras[m].coste[k] : null; }
  function mejora(c, fl, m, F) {
    const p = coste(fl, m, F);
    if (p === null || c.aleacion < p) return false;
    c.aleacion -= p; fl.mejoras[m] = nivel(fl, m) + 1;
    return true;
  }

  // Subir de nivel una nave (+10 % de lo que produce) con la aleación de la campaña: lo que cuesta (null si ya está al máximo) y comprarlo.
  // Lo que llevaba producido se recoge antes, para que el nivel nuevo no cuente hacia atrás: devuelve lo recogido, o null si no se pudo.
  function costeNivel(n, F) { const k = (n && n.nivel) || 1; return k < F.nivel.max ? F.nivel.base + F.nivel.paso * k : null; }
  function subeNivel(c, fl, id, ahora, F) {
    const n = fl.naves[id], p = costeNivel(n, F);
    if (!n || p === null || c.aleacion < p) return null;
    const antes = n.trabajo ? recogeNave(fl, n, ahora, F) : {};
    if (n.trabajo) n.desde = ahora;
    c.aleacion -= p; n.nivel = (n.nivel || 1) + 1;
    return antes;
  }

  // Reclutar una nave nueva para la flota: la primera es gratis. Devuelve true si la recluta (y cobra).
  function costeRecluta(fl, F) { const n = Object.keys(fl.naves).length; return n ? F.recluta.base + F.recluta.paso * (n - 1) : 0; }
  function recluta(c, fl, id, F) {
    const p = costeRecluta(fl, F);
    if (fl.naves[id] || c.aleacion < p) return false;
    c.aleacion -= p; fl.naves[id] = { nivel: 1, trabajo: null };
    return true;
  }
  const tiene = (fl, id) => !!fl.naves[id];

  return { nueva, nivel, costeNivel, subeNivel, costeRecluta, recluta, tiene, topeHoras, maxNaves, trabajando, ritmo, horas, pendiente, recoge, asigna, coste, mejora };
})();

;
// Fans Of Nova · NV.Camara: reglas puras de la cámara en el modo 3D (flag nova-3d), sin reloj, azar ni DOM.
// La cámara de referencia (la de juego de siempre) es la de las reglas; la de dibujo puede alejarse para que la nave no pase de cierto
// ancho de la pantalla. Y con el modo 3D, lo que se ve ya no decide quién dispara: solo el alcance de cada arma (ADR 255).
'use strict';
NV.Camara = (() => {
  const TOPE_NAVE = 0.08;   // la nave ocupa como mucho el 8 % del ancho al crecer (salvo que ya ocupe más en rango 1)…
  const CRECE_CLASE = 0.015;   // …y 1,5 puntos más por cada clase que sube (acorazado ~14 %): que se note que crece (Arkioner, 2-12)
  const EVOLUCION = Object.freeze({ zoom: 1.6, entra: 0.4, dura: 2.2, sale: 0.8 });   // al cambiar de clase la cámara se acerca a tu nave: cuánto y en cuántos segundos

  // Fracción máxima del ancho que puede ocupar la nave: el 8 %, o lo que ya ocupa en rango 1 si es más (el rango 1 no cambia de zoom)
  function topeNave(anchoRango1, vistaRango1) {
    if (!(anchoRango1 > 0) || !(vistaRango1 > 0)) return TOPE_NAVE;
    return Math.max(TOPE_NAVE, anchoRango1 / vistaRango1);
  }
  // El tope en la clase k: el de la clase 0 (`base`, de topeNave) más CRECE_CLASE por clase
  function topeClase(base, k) { return base + CRECE_CLASE * (k > 0 ? k : 0); }
  // Acercamiento del momento de evolución a los `t` segundos del cambio de clase: 1 (nada) fuera; sube en `entra`, se queda y baja en `sale`
  function zoomEvolucion(t) {
    const E = EVOLUCION; if (!(t >= 0) || t >= E.dura) return 1;
    const sube = Math.min(1, t / E.entra), baja = Math.min(1, (E.dura - t) / E.sale), u = Math.min(sube, baja);
    return 1 + (E.zoom - 1) * u * u * (3 - 2 * u);   // suave al entrar y al salir
  }
  // Ancho de la vista de dibujo: la de referencia, o más si la nave `anchoNave` pasaría de la fracción `tope`
  function vista(ref, anchoNave, tope) {
    if (!(anchoNave > 0) || !(tope > 0)) return ref;
    return Math.max(ref, anchoNave / tope);
  }
  // Las tres vistas (ADR 255). K = inclinación (el eje y del mundo se aplasta por K, así que en vertical se ve hh/K de mundo) y centroY =
  // fracción del alto, desde arriba, donde se dibuja la nave. Un solo sitio: las usa también la vista 3D.
  const VISTAS = Object.freeze({
    d2: Object.freeze({ K: 1, centroY: 0.5 }),
    fija: Object.freeze({ K: 0.72, centroY: 0.55 }),
    cola: Object.freeze({ K: 0.6, centroY: 0.66, gira: true }),
  });
  const MARGEN_ALTO = 0.17;   // altura máxima de las pilas de lonchas, como fracción del ancho visible (mundo): algo fuera del borde asoma por ella. Medida con las pilas reales (vuelo + altura de la pila, tarea 482): capitán 0,169, jefe 0,144, nido 0,131, roca 0,118
  const HOLGURA_NACE = 1.15;  // lo que nace fuera de la vista lo hace a este múltiplo del radio visto

  // Margen por la altura de las pilas, en unidades de mundo, para una pantalla de medio ancho `hw`
  function margenAlto(hw) { return hw > 0 ? 2 * hw * MARGEN_ALTO : 0; }
  // Radio del círculo, centrado en la nave, que contiene todo lo que enseña una vista. hw/hh = mitad del ancho y del alto de la pantalla en
  // mundo (como si fuera 2D); el borde vertical más lejano es el de abajo o el de arriba según centroY, y se estira por 1/K. `rot` no
  // cambia nada (un círculo no se nota al girar) pero se admite para quien lo pase.
  function radioVisto({ hw, hh, centroY = 0.5, K = 1, margenAlto: m = 0 }) {
    const lejos = Math.max(centroY, 1 - centroY) * 2 * hh;
    return Math.hypot(hw, lejos / (K > 0 ? K : 1) + (m > 0 ? m : 0));
  }
  // El mayor radio de una lista de vistas ({ hw, hh, centroY, K, margenAlto }): lo que nace debe nacer fuera de TODAS
  function radioVistoMax(vistas) { return vistas.reduce((mx, v) => Math.max(mx, radioVisto(v)), 0); }
  // El de las tres vistas a la vez, para una pantalla de medio ancho hw y medio alto hh (en mundo)
  function radioVistoTodas(hw, hh) {
    const m = margenAlto(hw);
    return radioVistoMax(Object.values(VISTAS).map(v => ({ hw, hh, centroY: v.centroY, K: v.K, margenAlto: m })));
  }
  // Distancia a la que debe nacer algo lejos de la nave: fuera de todas las vistas
  function distNace(hw, hh) { return radioVistoTodas(hw, hh) * HOLGURA_NACE; }
  // Cuánto más allá del punto de llegada (a `llega` de la nave) parte un salto FTL para que su origen quede fuera de todas las vistas
  function lejosSalto(hw, hh, llega, base) { return Math.max(base, distNace(hw, hh) - llega); }
  // ¿Cuenta el objetivo para disparar? En modo 3D, siempre (manda el alcance); si no, solo si está en pantalla.
  function cuentaParaDisparar(modo3d, enPantalla) { return modo3d || enPantalla; }

  return { TOPE_NAVE, CRECE_CLASE, EVOLUCION, VISTAS, topeClase, zoomEvolucion, MARGEN_ALTO, HOLGURA_NACE, topeNave, vista, cuentaParaDisparar, margenAlto, radioVisto, radioVistoMax, radioVistoTodas, distNace, lejosSalto };
})();

;
// Fans Of Nova · NV.Pilas: de un PNG a una pila de lonchas (modo 3D, flag nova-3d, ADR 255). Dominio puro: trabaja con arrays RGBA y tamaños, sin DOM, reloj ni azar.
// Silueta desde el alfa, distancia (chaflán) al borde, relieve de cada píxel (bot/top), color medio, apilado de capas (cara de arriba = el color del PNG; lados mezclados
// con el color medio y más oscuros abajo), alturas de los anclajes y silueta para la sombra. Las torretas (base y cañón) se pintan aquí con formas. El adaptador (pilas-nova.js) hace el canvas.
'use strict';
NV.Pilas = (() => {
  const UMBRAL = 110, INF = 1e9, DIAG = 1.41;

  // ---- silueta, distancia, relieve ----
  // 1 donde el alfa pasa del umbral
  function silueta(d, n, umbral = UMBRAL) {
    const s = new Uint8Array(n);
    for (let i = 0; i < n; i++) s[i] = d[i * 4 + 3] > umbral ? 1 : 0;
    return s;
  }
  const valor = (D, w, h, x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : D[y * w + x]);
  function pasada(D, w, h, x, y, sx, sy) {   // un píxel de una pasada del chaflán, mirando hacia (sx, sy)
    const i = y * w + x;
    if (D[i]) D[i] = Math.min(D[i], valor(D, w, h, x + sx, y) + 1, valor(D, w, h, x, y + sy) + 1, valor(D, w, h, x + sx, y + sy) + DIAG, valor(D, w, h, x - sx, y + sy) + DIAG);
  }
  // distancia (chaflán 1 / 1,41) de cada píxel lleno al vacío más cercano; fuera de la imagen cuenta como vacío
  function distancia(lleno, w, h) {
    const D = new Float32Array(w * h);
    for (let i = 0; i < D.length; i++) D[i] = lleno[i] ? INF : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) pasada(D, w, h, x, y, -1, -1);
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) pasada(D, w, h, x, y, 1, 1);
    return D;
  }
  // Cuánto del grosor lleva un píxel a una fracción u (0 a 1) del redondeo: «circulo» (por defecto) sube enseguida y deja el canto casi recto;
  // «lente» sube despacio desde el borde (parábola), así el canto se afina y la pieza no parece una losa
  const PERFILES = { circulo: u => Math.sqrt(1 - (1 - u) * (1 - u)), lente: u => 1 - (1 - u) * (1 - u) };
  // [bot, top] de un píxel a distancia `dist` del borde. op = { z, min, max, redondeo, abajo, perfil } en píxeles de la pila
  function alturaPixel(dist, op) {
    const u = Math.min(1, dist / Math.max(1, op.redondeo)), t = op.min + (op.max - op.min) * (PERFILES[op.perfil] || PERFILES.circulo)(u);
    return [Math.max(0, Math.round(op.z - t * op.abajo)), Math.round(op.z + t)];
  }
  function relieve(lleno, dist, op) {
    const n = lleno.length, bot = new Int16Array(n).fill(-1), top = new Int16Array(n).fill(-1);
    for (let i = 0; i < n; i++) {
      if (!lleno[i]) continue;
      const a = alturaPixel(dist[i], op); bot[i] = a[0]; top[i] = a[1];
    }
    return { bot, top };
  }
  // color medio de los píxeles llenos (0,0,0 si no hay ninguno)
  function colorMedio(d, lleno) {
    let r = 0, g = 0, b = 0, k = 0;
    for (let i = 0; i < lleno.length; i++) if (lleno[i]) { r += d[i * 4]; g += d[i * 4 + 1]; b += d[i * 4 + 2]; k++; }
    return [r / k || 0, g / k || 0, b / k || 0];
  }
  // Una capa lista para apilar: el PNG (ya al tamaño de la pila) con su relieve. op añade x, y = dónde cae su esquina dentro de la pila.
  function capa(d, w, h, op) {
    const lleno = silueta(d, w * h), r = relieve(lleno, distancia(lleno, w, h), op);
    return { w, h, d, bot: r.bot, top: r.top, media: colorMedio(d, lleno), x: op.x || 0, y: op.y || 0 };
  }
  // el parámetro de una pieza (tabla NOVA_PILAS) pasado a píxeles de la pila; f = píxeles por unidad (nave) o tamaño en píxeles (enemigo)
  function escalaOp(p, f) { return { z: p.z * f, min: Math.max(1, p.min * f), max: Math.max(2, p.max * f), redondeo: p.redondeo * f, abajo: p.abajo, ...(p.perfil ? { perfil: p.perfil } : {}) }; }

  // ---- apilar ----
  const altoPila = capas => capas.reduce((a, k) => k.top.reduce((m, t) => Math.max(m, t + 1), a), 1);
  // color del píxel i de la capa k en la loncha z (entre bo y to): el de arriba tal cual; los lados, mezcla con el medio y más oscuros abajo
  function colorLoncha(k, i, z, bo, to) {
    if (z === to) return [k.d[i * 4], k.d[i * 4 + 1], k.d[i * 4 + 2]];
    const s = 0.48 + 0.3 * (z - bo) / Math.max(1, to - bo);
    return [0, 1, 2].map(c => (k.d[i * 4 + c] * 0.45 + k.media[c] * 0.55) * s);
  }
  function pintaColumna(hojas, k, i, j) {
    const bo = k.bot[i], to = k.top[i];
    for (let z = bo; z <= to; z++) {
      const o = hojas[z], col = colorLoncha(k, i, z, bo, to);
      o[j * 4] = col[0]; o[j * 4 + 1] = col[1]; o[j * 4 + 2] = col[2]; o[j * 4 + 3] = 255;
    }
  }
  function pintaCapa(P, k, an, la) {
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
      const i = y * k.w + x, gx = x + k.x, gy = y + k.y;
      if (k.top[i] < 0 || gx < 0 || gy < 0 || gx >= an || gy >= la) continue;
      const j = gy * an + gx;
      pintaColumna(P.hojas, k, i, j);
      P.alturas[j] = Math.max(P.alturas[j], k.top[i]); P.sombra[j] = 255;
    }
  }
  // Varias capas en una pila de an × la: { hojas: [RGBA], alturas (Int16, -1 vacío), sombra (alfa 0/255 de la silueta), an, la }
  function apila(capas, an, la) {
    const P = { an, la, hojas: Array.from({ length: altoPila(capas) }, () => new Uint8ClampedArray(an * la * 4)), alturas: new Int16Array(an * la).fill(-1), sombra: new Uint8ClampedArray(an * la) };
    for (const k of capas) pintaCapa(P, k, an, la);
    return P;
  }
  // altura (en lonchas) de la cara de arriba en (x, y) de la pila, o `defecto` si ahí no hay nada o cae fuera
  function alturaAnclaje(alturas, an, la, x, y, defecto) {
    const gx = Math.round(x), gy = Math.round(y);
    if (gx < 0 || gy < 0 || gx >= an || gy >= la) return defecto;
    const a = alturas[gy * an + gx];
    return a >= 0 ? a + 1 : defecto;
  }
  // Dónde cae cada pieza en la pila. piezas = [{ l, t, ancho, alto, param }] en unidades (esquina superior izquierda y medida); f = píxeles por unidad.
  // Da { an, la, ox, oy (el origen de las unidades dentro de la pila), items: [{ w, h, x, y, op }] }
  function disposicion(piezas, f) {
    const x0 = Math.min(...piezas.map(p => p.l)), y0 = Math.min(...piezas.map(p => p.t));
    const x1 = Math.max(...piezas.map(p => p.l + p.ancho)), y1 = Math.max(...piezas.map(p => p.t + p.alto));
    return {
      an: Math.ceil((x1 - x0) * f) + 2, la: Math.ceil((y1 - y0) * f) + 2, ox: -x0 * f + 1, oy: -y0 * f + 1,
      items: piezas.map(p => ({ w: Math.max(2, Math.round(p.ancho * f)), h: Math.max(2, Math.round(p.alto * f)), x: Math.round((p.l - x0) * f) + 1, y: Math.round((p.t - y0) * f) + 1, op: escalaOp(p.param, f) }))
    };
  }
  // tamaño en píxeles redondeado hacia arriba a un escalón (`paso` por octava): reduce el número de tamaños distintos que hay que cocinar
  function escalon(px, paso = 4) { return Math.max(1, Math.round(Math.pow(2, Math.ceil(Math.log2(Math.max(1, px)) * paso) / paso))); }

  // ---- torretas por código: base (disco) y cañón (tubos o bolas) aparte, para que gire ----
  const TUBOS = { railgun: [[0, 0.2, 2.2]], laser: [[0, 0.14, 1.7]], flak: [[-0.45, 0.2, 1.4], [0.45, 0.2, 1.4]] };   // [x, medio ancho, largo] en radios
  const BOLAS = { lanzador: [[-0.5, -0.5, 0.42], [0.5, -0.5, 0.42]] };                                                  // [x, y, radio] en radios
  const enTubo = (dx, dy, R, [x, a, l]) => Math.abs(dx - x * R) <= a * R && dy <= 0 && dy >= -l * R;
  const enBola = (dx, dy, R, [x, y, r]) => Math.hypot(dx - x * R, dy - y * R) <= r * R;
  const enCanon = (tipo, dx, dy, R) => (TUBOS[tipo] || []).some(t => enTubo(dx, dy, R, t)) || (BOLAS[tipo] || []).some(b => enBola(dx, dy, R, b));
  const hexa = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const sombrea = (col, s) => col.map(v => v * s);
  // Medidas de una torreta de radio R (píxeles de la pila): lado del lienzo cuadrado, lonchas de la base (hb) y de todo (alto)
  function medidasTorreta(R) {
    const r = Math.max(2, R), L = Math.ceil(r * 2.3) * 2 + 2, hb = Math.max(2, Math.round(r * 0.7));
    return { R: r, L, hb, alto: hb + Math.max(2, Math.round(r * 0.45)) };
  }
  function hojasTorreta(m, z0, nz, color) {   // nz lonchas desde z0; color(z, dx, dy, r) da [r,g,b] o null; la cara de arriba, entera; los lados, 0,72
    const { L } = m, c = L / 2, hojas = [];
    for (let z = 0; z < nz; z++) {
      const o = new Uint8ClampedArray(L * L * 4);
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
        const dx = x - c + 0.5, dy = y - c + 0.5, col = color(z0 + z, dx, dy);
        if (!col) continue;
        const arriba = z === nz - 1 || !color(z0 + z + 1, dx, dy), p = sombrea(col, arriba ? 1 : 0.72), i = (y * L + x) * 4;
        o[i] = p[0]; o[i + 1] = p[1]; o[i + 2] = p[2]; o[i + 3] = 255;
      }
      hojas.push(o);
    }
    return { hojas, an: L, la: L, sombra: new Uint8ClampedArray(L * L) };   // sin sombra propia: la torreta ya va sobre la sombra de la nave
  }
  // La base: un disco gris azulado de hb lonchas
  function baseTorreta(rr, f, base) {
    const m = medidasTorreta(rr * f), col = (z, dx, dy) => (Math.hypot(dx, dy) <= m.R ? base : null);   // (hojasTorreta solo pide lonchas de 0 a hb - 1)
    return Object.assign(hojasTorreta(m, 0, m.hb, col), { hb: m.hb, R: m.R });
  }
  // El cañón (sin base), de la loncha hb - 1 hacia arriba: el cañón del tipo y, en el centro, la luz del color de la carga. null si el tipo no tiene cañón.
  function canonTorreta(tipo, rr, f, canon, color) {
    if (!TUBOS[tipo] && !BOLAS[tipo]) return null;
    const m = medidasTorreta(rr * f), pip = hexa(color), z0 = m.hb - 1, nz = m.alto - z0;
    const col = (z, dx, dy) => {
      const r = Math.hypot(dx, dy);
      if (z === z0 && r <= m.R) return r <= m.R * 0.45 ? pip : null;   // dentro del disco, a esa altura, solo se ve la luz: lo demás es la base
      return enCanon(tipo, dx, dy, m.R) ? (z === m.alto - 1 ? canon : sombrea(canon, 0.7)) : null;
    };
    return Object.assign(hojasTorreta(m, z0, nz, col), { sube: z0, alto: m.alto, R: m.R });
  }

  return { UMBRAL, silueta, distancia, alturaPixel, relieve, colorMedio, capa, escalaOp, apila, alturaAnclaje, disposicion, escalon, enCanon, medidasTorreta, baseTorreta, canonTorreta };
})();

;
// Fans Of Nova · NV.Proyeccion: la cámara del modo 3D (flag nova-3d) como cuentas puras, sin reloj, azar ni DOM (ADR 255).
// Lleva un punto del mundo (x, y, z) a la pantalla para cada vista (fija: el eje y se aplasta por K y la nave cae en centroY; cola: además el mundo
// gira para que la proa mire arriba), hace la inversa para el suelo (z = 0), gira una DIRECCIÓN de pantalla a mundo (el joystick y las teclas) y da el orden de
// pintado por profundidad. Las vistas (K y centroY) son las de NV.Camara.VISTAS: un solo sitio.
'use strict';
NV.Proyeccion = (() => {
  const DOS_PI = 2 * Math.PI;
  const VISTAS_3D = Object.freeze(['fija', 'cola']);

  const datos = v => NV.Camara.VISTAS[v] || NV.Camara.VISTAS.d2;
  const es3d = v => VISTAS_3D.includes(v);
  const giraPunto = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  // El ángulo en (-π, π]
  function normaliza(a) { const m = ((a % DOS_PI) + DOS_PI) % DOS_PI; return m > Math.PI ? m - DOS_PI : m; }
  // La otra vista 3D (el botón de cámara de la partida): d2 y cualquier cosa rara pasan a la fija
  const siguiente = v => (v === 'fija' ? 'cola' : 'fija');
  // La vista que se pide, si existe; si no, la de siempre (d2)
  const valida = v => (NV.Camara.VISTAS[v] ? v : 'd2');

  // ---- cámara: cam = { x, y, rot } (rot gira el mundo alrededor de la cámara), pant = { P (píxeles por unidad de mundo), W, H } ----
  // Un punto del mundo en la pantalla (sin redondear). z sube el punto hacia arriba de la pantalla, P píxeles por unidad.
  function aPantalla(cam, v, pant, x, y, z = 0) {
    const { K, centroY } = datos(v), [rx, ry] = giraPunto(x - cam.x, y - cam.y, cam.rot || 0);
    return [rx * pant.P + pant.W / 2, ry * pant.P * K + pant.H * centroY - z * pant.P];
  }
  // La inversa en el suelo (z = 0): el punto del mundo que cae en (sx, sy)
  function suelo(cam, v, pant, sx, sy) {
    const { K, centroY } = datos(v), [x, y] = giraPunto((sx - pant.W / 2) / pant.P, (sy - pant.H * centroY) / (pant.P * K), -(cam.rot || 0));
    return [x + cam.x, y + cam.y];
  }
  // Mitad de lo que se ve, en unidades de mundo antes de girar (el borde de arriba se alarga por la altura de las pilas con `margen`)
  function mitad(v, pant, margen = 0) {
    const { K, centroY } = datos(v);
    return [pant.W / 2 / pant.P + margen, Math.max(centroY, 1 - centroY) * pant.H / (pant.P * K) + margen];
  }
  // ¿Cae (x, y, z) en la pantalla (con `m` píxeles de margen)?
  function visible(cam, v, pant, x, y, z = 0, m = 0) {
    const [sx, sy] = aPantalla(cam, v, pant, x, y, z);
    return sx > -m && sx < pant.W + m && sy > -m && sy < pant.H + m;
  }

  // ---- giro de la cámara de cola ----
  // El giro que quiere la cámara: la de cola gira el mundo para que la proa (n.ang, 0 = arriba) mire arriba; las demás, nada
  const rotObjetivo = (v, angNave) => (datos(v).gira ? -angNave : 0);
  // Acerca rot a su objetivo por el camino corto (k de 0 a 1 = cuánto del camino hace en este paso)
  function suavizaRot(rot, obj, k) { return normaliza(rot + normaliza(obj - rot) * Math.min(1, Math.max(0, k))); }

  // ---- entrada: de una dirección de PANTALLA (joystick o teclas: arriba = y negativa) a una del MUNDO ----
  // En la cámara fija, la y de la pantalla está aplastada por K: se deshace para que una diagonal de pantalla sea la misma en el mundo. Conserva la longitud.
  function direccionAMundo(v, rot, ix, iy) {
    const m = Math.hypot(ix, iy);
    if (!(m > 0)) return [0, 0];
    const ay = iy / datos(v).K, mm = Math.hypot(ix, ay), [x, y] = giraPunto(ix / mm * m, ay / mm * m, -rot);
    return [x, y];
  }

  // ---- orden de pintado ----
  // La profundidad de (x, y): su y en la pantalla sin aplastar (lo de abajo está más cerca y se pinta después)
  const profundidad = (cam, x, y) => giraPunto(x - cam.x, y - cam.y, cam.rot || 0)[1];
  // Ordena una lista de { x, y } de lo lejano a lo cercano (estable: a igual profundidad queda el orden de entrada). Devuelve una lista nueva.
  function ordena(lista, cam) {
    return lista.map((o, i) => ({ o, i, p: profundidad(cam, o.x, o.y) })).sort((a, b) => a.p - b.p || a.i - b.i).map(t => t.o);
  }

  return { VISTAS_3D, es3d, valida, siguiente, normaliza, giraPunto, aPantalla, suelo, mitad, visible, rotObjetivo, suavizaRot, direccionAMundo, profundidad, ordena };
})();

;
// Fans Of Nova · NV.Presupuesto: cuánta memoria cuesta precocinar una pila de lonchas (96 ángulos por inclinación) y qué se queda dentro de un tope (modo 3D, ADR 255).
// Dominio puro: cuentas con tamaños, sin DOM. Las medidas de un sprite repiten las de LONCHAS.cocina (core/js/sistema/lonchas.js): MARGEN y la altura de la imagen; el test del adaptador las compara con las reales.
// El tope se llena por prioridad: lo que no cabe no se cocina y, al dibujar, se usa el tamaño cocinado más cercano (cercano) o, si está lejos, un plano.
'use strict';
NV.Presupuesto = (() => {
  const MARGEN = 4;       // = MARGEN de LONCHAS
  const PASOS = 96;       // = LONCHAS.PASOS: ángulos que se precocinan por pila
  const BYTES_PX = 4;     // RGBA

  // Lo que mide el sprite de una pila de an × la con `hojas` lonchas, a inclinación K y `alto` píxeles por loncha: { an, la } (iguales para cualquiera de sus ángulos)
  function medidaSprite(an, la, hojas, K, alto = 1) {
    const diag = Math.ceil(Math.hypot(an, la)) + MARGEN, mitad = Math.ceil(diag * K / 2) + 1;
    return { an: diag + MARGEN, la: mitad * 2 + hojas * alto + MARGEN };
  }
  // Bytes de los 96 ángulos de una pila a una inclinación
  function bytesPila(an, la, hojas, K, alto = 1) {
    const m = medidaSprite(an, la, hojas, K, alto);
    return PASOS * m.an * m.la * BYTES_PX;
  }
  // Bytes de una pila para varias inclinaciones (las dos vistas 3D)
  const bytesPilaKs = (an, la, hojas, Ks) => Ks.reduce((s, K) => s + bytesPila(an, la, hojas, K), 0);

  // Lonchas de un enemigo cuadrado de n píxeles con su parámetro (z + max, como fracción del tamaño): la altura de su cara más alta + 1
  const hojasEnemigo = (n, p) => Math.round(n * (p.z + p.max)) + 1;

  // Los tamaños en píxeles (escalones de `paso` por octava: 2^(k/paso), redondeados) que cubren de `lo` a `hi`: de uno en uno, sin saltarse ninguno ni pasarse. Sin repetidos.
  function niveles(lo, hi, paso) {
    const a = Math.min(lo, hi), b = Math.max(lo, hi), k0 = Math.ceil(Math.log2(Math.max(1, a)) * paso - 1e-9), k1 = Math.ceil(Math.log2(Math.max(1, b)) * paso - 1e-9), out = [];
    for (let k = k0; k <= k1; k++) {
      const n = Math.max(1, Math.round(Math.pow(2, k / paso)));
      if (!out.includes(n)) out.push(n);
    }
    return out;
  }
  // Entre los tamaños `lista`, el más cercano a `px` en escala logarítmica: { n, razon } con razon = px / n; null si la lista está vacía
  function cercano(lista, px) {
    let mejor = null, d = Infinity;
    for (const n of lista) {
      const e = Math.abs(Math.log(Math.max(1e-6, px) / n));
      if (e < d) { d = e; mejor = n; }
    }
    return mejor === null ? null : { n: mejor, razon: px / mejor };
  }
  // ¿Vale el tamaño cocinado `n` para algo de `px`? Solo si no se aparta más de `tol` (1,25 = un cuarto) por arriba ni por abajo
  const vale = (razon, tol) => razon <= tol && razon >= 1 / tol;

  // Llena el tope por prioridad: items = [{ clave, bytes, prio }] (prio mayor = antes, y a igual prio el primero de la lista). Un item que no cabe se salta y los siguientes, más pequeños, aún pueden entrar.
  // Da { dentro (en orden de prioridad), fuera, bytes }.
  function recorta(items, tope) {
    const orden = items.map((it, i) => ({ it, i })).sort((a, b) => b.it.prio - a.it.prio || a.i - b.i), dentro = [], fuera = [];
    let bytes = 0;
    for (const { it } of orden) {
      if (bytes + it.bytes <= tope) { dentro.push(it); bytes += it.bytes; } else fuera.push(it);
    }
    return { dentro, fuera, bytes };
  }
  const MB = 1024 * 1024;

  return { MARGEN, PASOS, MB, medidaSprite, bytesPila, bytesPilaKs, hojasEnemigo, niveles, cercano, vale, recorta };
})();

;
// Fans Of Nova · NV.Grafico: reglas puras de la opción «Gráficos 2D / 3D» (modo 3D, flag nova-3d, ADR 255), sin reloj, azar, DOM ni localStorage.
// Dice si un aparato da para el 3D (memoria, núcleos y los fps que sacó en 2D en sus últimas partidas), si se le recomienda,
// con qué vista empieza la misión según la preferencia y cómo pasa el botón CÁMARA de una vista a la siguiente.
'use strict';
NV.Grafico = (() => {
  // El criterio, con sus cifras en un solo sitio. La memoria es la del presupuesto de pilas (NOVA_PILAS.presupuesto.mb = 150 MB de lonchas) más lo de siempre;
  // los 45 fps son los de la resolución adaptable de dibujo-cache.js (por debajo ya baja la calidad en 2D, así que el 3D no cabría).
  const CRITERIO = Object.freeze({ memoriaMinGB: 4, nucleosMin: 4, fpsMinimo: 45, fpsSobrado: 58, partidasMin: 2, partidasSobrado: 3, guardadas: 5, medidaMinMs: 20000 });   // medidaMinMs: una partida de menos de 20 s en 2D no cuenta
  const MODOS = Object.freeze(['2d', '3d']);
  const CICLO = Object.freeze({ d2: 'fija', fija: 'cola', cola: 'd2' });

  const mediaDe = l => l.reduce((a, b) => a + b, 0) / l.length;
  const fpsValidos = l => (Array.isArray(l) ? l.filter(f => typeof f === 'number' && isFinite(f) && f > 0) : []);
  const poco = (v, min) => typeof v === 'number' && v < min;   // un dato que no se conoce (null, undefined) no descarta

  // La preferencia guardada, si es una de las dos; si no, 2D
  const valida = m => (MODOS.includes(m) ? m : '2d');
  // ¿Da para el 3D? a = { memoria (GB, o null), nucleos (o null), fps (los medios de las últimas partidas en 2D) } → { ok, motivo: null | 'memoria' | 'nucleos' | 'fps' }
  function daPara3d(a) {
    const info = a || {}, fps = fpsValidos(info.fps);
    if (poco(info.memoria, CRITERIO.memoriaMinGB)) return { ok: false, motivo: 'memoria' };
    if (poco(info.nucleos, CRITERIO.nucleosMin)) return { ok: false, motivo: 'nucleos' };
    if (fps.length >= CRITERIO.partidasMin && mediaDe(fps) < CRITERIO.fpsMinimo) return { ok: false, motivo: 'fps' };
    return { ok: true, motivo: null };
  }
  // ¿Se le recomienda? Da para 3D y en sus últimas partidas en 2D iba sobrado (nunca se activa solo)
  function recomendado(a) {
    const fps = fpsValidos(a && a.fps);
    return daPara3d(a).ok && fps.length >= CRITERIO.partidasSobrado && mediaDe(fps) >= CRITERIO.fpsSobrado;
  }
  // La lista de fps medios con la partida nueva (las últimas `guardadas`); un valor que no vale no entra
  function anotaFps(lista, fps) {
    const l = fpsValidos(lista);
    if (typeof fps === 'number' && isFinite(fps) && fps > 0) l.push(Math.round(fps * 10) / 10);
    return l.slice(-CRITERIO.guardadas);
  }
  // Los fps medios de una partida en 2D (fotogramas y milisegundos de juego); null si es muy corta para fiarse
  const fpsDe = (frames, ms) => (ms >= CRITERIO.medidaMinMs && frames > 0 ? frames * 1000 / ms : null);
  // La vista con la que empieza la misión: la fija si eligió 3D y el aparato da; si no, la 2D
  const vistaInicial = (modo, da) => (valida(modo) === '3d' && da ? 'fija' : 'd2');
  // ¿Se cocinan las pilas al cargar? Si el aparato da para 3D siempre (aunque haya elegido 2D: así puede cambiar de cámara en plena misión)
  const cocina = da => !!da;
  // El botón CÁMARA: d2 → fija → cola → d2 (cualquier otra cosa vuelve a d2)
  const cicloVista = v => CICLO[v] || 'd2';

  return { CRITERIO, MODOS, valida, daPara3d, recomendado, anotaFps, fpsDe, vistaInicial, cocina, cicloVista };
})();

;
// Fans Of Nova · NV.Carga: reglas puras de la pantalla de carga de misión (briefing y precocinado del modo 3D, ADR 255), sin DOM ni reloj propio.
// Reparte el precocinado en trozos con presupuesto de milisegundos por fotograma, dice la fase de la pantalla (carga, lista, cierra) y elige el consejo.
'use strict';
NV.Carga = (() => {
  const T = Object.freeze({ trozoMs: 8, minimo2dMs: 1200, autoMs: 2500, esperaPngMs: 4000 });   // por fotograma, a lo menos en pantalla sin cocinar, espera para cerrarse sola con todo listo y, a lo más, a los PNG que aún no habían llegado

  // Un trozo de la tarea { paso(), terminada() }: llama a paso() hasta gastar `presupuesto` ms del reloj() o acabar. Siempre hace uno si queda trabajo (si no, nunca acabaría).
  // Devuelve cuántos pasos hizo.
  function trozo(tarea, reloj, presupuesto) {
    const ini = reloj();
    let n = 0;
    while (!tarea.terminada()) {
      tarea.paso(); n++;
      if (reloj() - ini >= presupuesto) break;
    }
    return n;
  }
  // La fracción hecha (0 a 1); sin trabajo, completa
  const progreso = (hechos, total) => (total > 0 ? Math.max(0, Math.min(1, hechos / total)) : 1);
  // La fase de la pantalla. c = { cocina, terminada, ms (desde que salió), desdeLista (ms desde que quedó lista) }
  //   'carga'  = trabajando (o, sin cocinar, enseñando un momento el briefing): no se puede cerrar
  //   'lista'  = ya se puede empezar con un toque
  //   'cierra' = lleva `autoMs` lista: se cierra sola
  function fase(c) {
    const minimo = c.cocina ? 0 : T.minimo2dMs;
    if (!c.terminada || c.ms < minimo) return 'carga';
    return c.desdeLista >= T.autoMs ? 'cierra' : 'lista';
  }
  // El consejo que toca: la lista rota con la semilla (las misiones que llevas); lista vacía, ''
  function consejo(lista, semilla) {
    if (!Array.isArray(lista) || !lista.length) return '';
    const s = Number.isFinite(semilla) ? Math.floor(Math.abs(semilla)) : 0;
    return lista[s % lista.length];
  }

  return { T, trozo, progreso, fase, consejo };
})();

;
// Fans Of Nova · NV.Expositor: reglas puras de la nave de expositor en las pantallas fuera de la partida (modo 3D, flag nova-3d, ADR 255), sin reloj, azar ni DOM.
// Decide si una pantalla usa lonchas, en qué tamaño entero se amplía el lienzo pequeño, a qué escala va la pila y dónde cae en pantalla un punto de la nave (anclajes, aros).
'use strict';
NV.Expositor = (() => {
  const K = 0.72;            // la inclinación de la cámara fija (la misma de NV.Camara.VISTAS.fija)
  const VUELTA = 24;         // segundos por vuelta del expositor: despacio
  const TAU = Math.PI * 2;

  // ¿Esta pantalla pinta en lonchas? Con el flag abierto Y la vista 3D elegida (cualquiera menos d2)
  const usa3d = (flag, vista) => !!flag && !!vista && vista !== 'd2';
  // El entero por el que se amplía el lienzo pequeño: los píxeles de pantalla por píxel del presupuesto (mínimo 1; 2 si no es un número)
  function ampliacion(pixel) {
    const n = Math.round(pixel);
    return n >= 1 ? n : (pixel > 0 ? 1 : 2);
  }
  // Lado del lienzo pequeño para un lado grande: justo el que, ampliado `z` veces, cubre el grande
  const ladoPequeno = (lado, z) => Math.max(1, Math.ceil(lado / z));
  // Píxeles de la pila por unidad de nave, cuando la nave se dibuja a `e` píxeles grandes por unidad y el lienzo se amplía `z` veces
  const escalaPila = (e, z) => e / z;
  // El giro del expositor en el instante t (segundos): una vuelta cada VUELTA, siempre en [0, 2π)
  function giro(t, vuelta = VUELTA) { const g = (t / vuelta) * TAU; return ((g % TAU) + TAU) % TAU; }
  // Dónde cae, respecto al centro del casco y en píxeles del lienzo pequeño, un punto (x, y) de la nave (unidades de nave, proa arriba) a altura z de pila:
  // se gira con la nave, se aplasta por K y sube z píxeles. e = píxeles pequeños por unidad de nave.
  function punto(x, y, z, e, ang, k = K) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [(x * c - y * s) * e, (x * s + y * c) * e * k - z];
  }
  // La escala (píxeles por unidad de nave) con la que una nave de la clase k cabe, aunque gire, en un cuadrado de `lado` píxeles (como el menú de naves: 330 + 80 por clase de largo)
  const encaje = (lado, k) => (0.9 * lado) / (330 + 80 * (k > 0 ? k : 0));
  return { K, VUELTA, usa3d, ampliacion, ladoPequeno, escalaPila, giro, punto, encaje };
})();

;
// Fans Of · RETOS PARA JUEGOS LIGEROS: misiones diarias, semanales y logros sin oro, gemas ni pase de core.
// El SISTEMA es común (qué misiones salen cada día, cómo se cuentan los avisos, qué está listo para cobrar);
// el juego pone sus DATOS y sus FIRMAS (dónde guarda, cómo paga, qué día es). Las pantallas son del juego.
// Uso:  const RETOS_X = RETOSL.crear({ save: () => SAVE, guardar, pagar, diarias, semanales, logros, nDiarias: 3, nSemanales: 2 });
//   save()          el objeto de la partida del juego (se guarda tal cual en la nube); aquí se usa su campo `retos`
//   guardar()       guarda la partida (y avisa a la cuenta) tras cada cambio
//   pagar(r, tipo)  entrega el premio r (el juego sabe en qué moneda); tipo: 'diaria' | 'semanal' | 'logro'
//   diarias, semanales   [{ id, txt, goal, ev, r }]: cada día/semana salen n de la lista, las mismas para todo el mundo
//   logros               [{ id, txt, goal, ev, r }]: se miden contra el total de toda la vida de ese evento
// El juego avisa de lo que pasa con evento(ev, n) (suma) o maximo(ev, n) (se queda con el mayor). Para el resto de reglas del
// proyecto (textos en español con tr(), monedas ganada/comprada) ver docs/guia/core/retos.md.
// Nota: retos.js (el de Rumble, TD y Survivors) no usa esto todavía; su migración está en docs/decisiones/023.
'use strict';
const RETOSL = (() => {
  const dosCifras = n => String(n).padStart(2, '0');
  const diaDe = d => d.getFullYear() + '-' + dosCifras(d.getMonth() + 1) + '-' + dosCifras(d.getDate());
  function lunesDe(d) { const atras = (d.getDay() + 6) % 7; return diaDe(new Date(d.getFullYear(), d.getMonth(), d.getDate() - atras)); }
  function semillaDe(texto) { let h = 7; for (const ch of texto) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  function azar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // n misiones de la lista, siempre las mismas para la misma clave (el día o la semana)
  function sortea(lista, n, clave) {
    const R = azar(semillaDe(clave)), resto = lista.slice(), salen = [];
    while (salen.length < n && resto.length) salen.push(resto.splice(Math.floor(R() * resto.length), 1)[0]);
    return salen.map(m => ({ id: m.id, prog: 0, cobrada: false }));
  }

  function crear(cfg) {
    const nD = cfg.nDiarias || 3, nS = cfg.nSemanales || 2;
    const hoy = cfg.hoy || (() => new Date());
    function datos() {
      const s = cfg.save(); if (!s.retos) s.retos = { dia: null, semana: null, total: {}, logros: {} };
      return s.retos;
    }
    // renueva las listas cuando cambia el día o la semana (o si la lista de datos cambió)
    function repasa() {
      const r = datos(), ahora = hoy(), dia = diaDe(ahora), sem = lunesDe(ahora);
      const cambioD = !r.dia || r.dia.clave !== dia || r.dia.lista.length !== Math.min(nD, cfg.diarias.length) || r.dia.lista.some(m => !cfg.diarias.some(x => x.id === m.id));
      const cambioS = !r.semana || r.semana.clave !== sem || r.semana.lista.length !== Math.min(nS, cfg.semanales.length) || r.semana.lista.some(m => !cfg.semanales.some(x => x.id === m.id));
      if (cambioD) r.dia = { clave: dia, lista: sortea(cfg.diarias, nD, 'd' + dia) };
      if (cambioS) r.semana = { clave: sem, lista: sortea(cfg.semanales, nS, 'w' + sem) };
      if (cambioD || cambioS) cfg.guardar();
      return r;
    }
    const defDe = (p, id) => (p === 'l' ? cfg.logros : p === 'd' ? cfg.diarias : cfg.semanales).find(x => x.id === id);

    // el juego avisa de lo que pasa: suma n a las misiones de ese evento y al total de toda la vida
    function evento(ev, n) {
      n = n === undefined ? 1 : n; if (!(n > 0)) return;
      const r = repasa();
      for (const lista of [r.dia.lista, r.semana.lista]) {
        const p = lista === r.dia.lista ? 'd' : 's';
        for (const m of lista) { const d = defDe(p, m.id); if (d && d.ev === ev && !m.cobrada) m.prog = Math.min(d.goal, m.prog + n); }
      }
      r.total[ev] = (r.total[ev] || 0) + n; cfg.guardar();
    }
    // como evento, pero para lo que se mide por el mejor valor (el rango más alto alcanzado)
    function maximo(ev, n) {
      const r = repasa(); if (!(n > (r.total[ev] || 0))) return;
      r.total[ev] = n; cfg.guardar();
    }

    // lo que enseña la pantalla: [{ id, txt, goal, prog, r, listo, cobrada }]
    function lista(p) {
      const r = repasa();
      if (p === 'l') return cfg.logros.map(d => { const prog = Math.min(d.goal, r.total[d.ev] || 0); return { id: d.id, txt: d.txt, goal: d.goal, prog, r: d.r, listo: prog >= d.goal, cobrada: !!r.logros[d.id] }; });
      const mias = p === 'd' ? r.dia.lista : r.semana.lista;
      return mias.map(m => { const d = defDe(p, m.id); return { id: m.id, txt: d.txt, goal: d.goal, prog: m.prog, r: d.r, listo: m.prog >= d.goal, cobrada: m.cobrada }; });
    }
    function cobrar(p, id) {
      const r = repasa(), d = defDe(p, id); if (!d) return false;
      if (p === 'l') { if (r.logros[id] || (r.total[d.ev] || 0) < d.goal) return false; r.logros[id] = 1; }
      else { const m = (p === 'd' ? r.dia.lista : r.semana.lista).find(x => x.id === id); if (!m || m.cobrada || m.prog < d.goal) return false; m.cobrada = true; }
      cfg.pagar(d.r, p === 'l' ? 'logro' : p === 'd' ? 'diaria' : 'semanal'); cfg.guardar(); return true;
    }
    // cuántos premios esperan en cada lista (para el globo del botón)
    function listos(p) { return lista(p).filter(x => x.listo && !x.cobrada).length; }
    function listosTodos() { return listos('d') + listos('s') + listos('l'); }
    return { evento, maximo, lista, cobrar, listos, listosTodos };
  }
  return { crear };
})();

;
// Fans Of · FRENTE DE TEMPORADA: una galaxia (o cualquier mapa de casillas) que las facciones se disputan con los puntos de la comunidad.
// Es el SISTEMA común y no sabe nada de ningún juego: el juego le da su mapa, sus facciones y los puntos de sus jugadores.
// Reglas (decididas el 01-11-2026, docs/decisiones/027):
// · Cada día se recalcula el mapa: en cada casilla, la facción atacante con más puntos se la queda si supera los del dueño más su defensa.
// · Los puntos de una casilla pierden una parte cada día (decae); al cambiar de dueño se ponen a cero.
// · Las facciones de IA reparten puntos de relleno cada día por su frontera, para que el mapa se mueva aunque juegue poca gente.
// · El domingo se cierra la semana: gana la facción con más casillas (si empatan, la de más puntos acumulados).
// Todo es determinista: el mismo mapa, la misma semilla y los mismos aportes dan siempre el mismo resultado (se puede simular en el aparato
// y, más adelante, en el servidor). Sin DOM: se prueba en Node (tests/core/frente.test.mjs).
'use strict';
const FRENTE = (() => {
  const DIA_MS = 86400000;

  // ---------- el calendario: semanas de lunes a domingo, en la hora local ----------
  function lunesDe(fecha) {
    const d = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    d.setDate(d.getDate() - (d.getDay() + 6) % 7);
    return d;
  }
  function claveSemana(fecha) {
    const l = lunesDe(fecha), dd = n => String(n).padStart(2, '0');
    return l.getFullYear() + '-' + dd(l.getMonth() + 1) + '-' + dd(l.getDate());
  }
  // días ya cerrados de esta semana: el lunes, 0 (el mapa de salida); el domingo, 6
  function diasCerrados(fecha) { return Math.min(6, Math.floor((fecha - lunesDe(fecha)) / DIA_MS)); }
  function semanaAnterior(fecha) { return claveSemana(new Date(lunesDe(fecha).getTime() - 3 * DIA_MS)); }
  function semillaDe(texto) { let h = 7; for (const ch of String(texto)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h || 1; }
  function azar(semilla) {
    let a = semilla >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- un día de guerra ----------
  // Casillas que una facción puede atacar: las que no son suyas, tocan una suya y no están cerradas.
  function frontera(mapa, duenos, fac) {
    const fuera = [];
    for (const id in mapa) {
      if (duenos[id] === fac || mapa[id].cerrada) continue;
      if (mapa[id].vecinos.some(v => duenos[v] === fac)) fuera.push(id);
    }
    return fuera;
  }
  function suma(puntos, id, fac, n) {
    const p = puntos[id] || (puntos[id] = {});
    p[fac] = (p[fac] || 0) + n;
  }
  // La IA reparte su relleno en tandas por su frontera, al azar pero con la semilla del día.
  function rellenoIA(mapa, duenos, puntos, cfg, R) {
    for (const fac of cfg.facciones) {
      const objetivos = frontera(mapa, duenos, fac);
      if (!objetivos.length) continue;
      const tanda = cfg.relleno / cfg.tandas;
      for (let i = 0; i < cfg.tandas; i++) suma(puntos, objetivos[Math.floor(R() * objetivos.length)], fac, tanda);
    }
  }
  // Quien más puntos tiene en una casilla se la queda si supera al dueño más su defensa.
  function resuelve(mapa, duenos, puntos, dia, cambios, cfg) {
    for (const id in puntos) {
      const p = puntos[id], dueno = duenos[id], defensa = (p[dueno] || 0) + (mapa[id].defensa || cfg.defensa);
      let mejor = null, max = 0;
      for (const fac in p) if (fac !== dueno && p[fac] > max) { max = p[fac]; mejor = fac; }
      if (mejor && max > defensa) { cambios.push({ dia, casilla: id, de: dueno, a: mejor }); duenos[id] = mejor; puntos[id] = {}; }
    }
  }
  function decae(puntos, cfg) {
    for (const id in puntos) for (const fac in puntos[id]) puntos[id][fac] *= 1 - cfg.decae;
  }

  // ---------- la semana entera ----------
  // cfg: { mapa: { id: { dueno, vecinos: [ids], defensa?, cerrada? } }, facciones: [ids], semilla, dias (0–7),
  //        aportes: [{ dia, casilla, faccion, puntos }], relleno (puntos de IA por facción y día), tandas, defensa, decae,
//        pesos? ({ faccion: multiplicador } de los aportes, ver pesosPilotos) }
  // Devuelve { duenos, puntos, cambios, ranking: [{ faccion, casillas, puntos }] }.
  function simula(entrada) {
    const cfg = Object.assign({ relleno: 60, tandas: 4, defensa: 20, decae: 0.3, aportes: [] }, entrada);
    const duenos = {}, puntos = {}, cambios = [], acumulados = {};
    for (const id in cfg.mapa) duenos[id] = cfg.mapa[id].dueno;
    for (let dia = 0; dia < cfg.dias; dia++) {
      rellenoIA(cfg.mapa, duenos, puntos, cfg, azar(semillaDe(cfg.semilla + ':' + dia)));
      for (const a of cfg.aportes) if (a.dia === dia && cfg.mapa[a.casilla] && !cfg.mapa[a.casilla].cerrada) {
        const n = a.puntos * (cfg.pesos && cfg.pesos[a.faccion] || 1);
        suma(puntos, a.casilla, a.faccion, n);
        acumulados[a.faccion] = (acumulados[a.faccion] || 0) + n;
      }
      resuelve(cfg.mapa, duenos, puntos, dia, cambios, cfg);
      decae(puntos, cfg);
    }
    return { duenos, puntos, cambios, ranking: ranking(duenos, cfg.facciones, acumulados) };
  }
  function ranking(duenos, facciones, acumulados) {
    const cuenta = {};
    for (const id in duenos) cuenta[duenos[id]] = (cuenta[duenos[id]] || 0) + 1;
    return facciones.map(f => ({ faccion: f, casillas: cuenta[f] || 0, puntos: Math.round(acumulados[f] || 0) }))
      .sort((a, b) => b.casillas - a.casillas || b.puntos - a.puntos || (a.faccion < b.faccion ? -1 : 1));
  }

  // Peso por pilotos (decidido el 01-11-2026): cada punto de una facción vale la raíz de (media de pilotos por facción ÷ sus pilotos),
  // entre min y max. Una facción pequeña y activa puede ganar a la más popular. Las facciones sin pilotos no aportan: no llevan peso.
  function pesosPilotos(pilotos, facciones, min = 0.5, max = 2) {
    const con = facciones.filter(f => pilotos[f] > 0), pesos = {};
    if (!con.length) return pesos;
    const media = con.reduce((a, f) => a + pilotos[f], 0) / facciones.length;
    for (const f of con) pesos[f] = Math.min(max, Math.max(min, Math.sqrt(media / pilotos[f])));
    return pesos;
  }

  return { simula, pesosPilotos, frontera, claveSemana, diasCerrados, semanaAnterior, semillaDe };
})();
if (typeof module !== 'undefined') module.exports = FRENTE;

;
// Fans of Nova · Retos: misiones diarias y semanales y logros (los DATOS). El sistema es común: core/js/sistema/retos-ligero.js.
// Se pagan en aleación, que se guarda con la campaña (SAVE, campana.js). La pantalla está en retos-ui.js.
// Eventos que avisa la partida (nvCierraMision, campana.js): mision, victoria, muertos, sector (liberado) y rango (el más alto).
'use strict';
const RETOS_NOVA = {
  diarias: [
    { id: 'm2', txt: 'Juega 2 misiones', goal: 2, ev: 'mision', r: 15 },
    { id: 'v1', txt: 'Gana una misión', goal: 1, ev: 'victoria', r: 20 },
    { id: 'v2', txt: 'Gana 2 misiones', goal: 2, ev: 'victoria', r: 35 },
    { id: 'k150', txt: 'Destruye 150 naves enemigas', goal: 150, ev: 'muertos', r: 20 },
    { id: 'k400', txt: 'Destruye 400 naves enemigas', goal: 400, ev: 'muertos', r: 35 },
  ],
  semanales: [
    { id: 'sm10', txt: 'Juega 10 misiones', goal: 10, ev: 'mision', r: 100 },
    { id: 'sv5', txt: 'Gana 5 misiones', goal: 5, ev: 'victoria', r: 120 },
    { id: 'sk1500', txt: 'Destruye 1.500 naves enemigas', goal: 1500, ev: 'muertos', r: 120 },
    { id: 'ss3', txt: 'Libera 3 sectores', goal: 3, ev: 'sector', r: 150 },
  ],
  logros: [
    { id: 'l-v1', txt: 'Gana tu primera misión', goal: 1, ev: 'victoria', r: 20 },
    { id: 'l-v10', txt: 'Gana 10 misiones', goal: 10, ev: 'victoria', r: 80 },
    { id: 'l-v50', txt: 'Gana 50 misiones', goal: 50, ev: 'victoria', r: 300 },
    { id: 'l-s5', txt: 'Libera 5 sectores', goal: 5, ev: 'sector', r: 60 },
    { id: 'l-s20', txt: 'Libera 20 sectores', goal: 20, ev: 'sector', r: 250 },
    { id: 'l-r10', txt: 'Llega al rango 10', goal: 10, ev: 'rango', r: 40 },
    { id: 'l-r30', txt: 'Llega al rango 30', goal: 30, ev: 'rango', r: 150 },
    { id: 'l-r50', txt: 'Llega al rango 50', goal: 50, ev: 'rango', r: 400 },
    { id: 'l-k500', txt: 'Destruye 500 naves enemigas', goal: 500, ev: 'muertos', r: 40 },
    { id: 'l-k5000', txt: 'Destruye 5.000 naves enemigas', goal: 5000, ev: 'muertos', r: 200 },
    { id: 'l-c8', txt: 'Descubre 8 combos', goal: 8, ev: 'combos', r: 60 },          // los combos los cuenta combos-ui.js (NV.Combos)
    { id: 'l-c16', txt: 'Descubre todos los combos', goal: 16, ev: 'combos', r: 200 },
  ],
};
// Las firmas que pide el sistema común: dónde se guarda y en qué se paga (aleación, de la campaña).
const NV_RETOS = RETOSL.crear({
  save: () => SAVE, guardar: () => nvCampGuarda(),
  pagar: r => { nvCamp().aleacion += r; },
  diarias: RETOS_NOVA.diarias, semanales: RETOS_NOVA.semanales, logros: RETOS_NOVA.logros, nDiarias: 3, nSemanales: 2,
});

;
// Fans of Rumble · Balance: vida, daño, costes de CAOS y demás números de cada carta, facción y torre
'use strict';
/* =========================================================
   CONFIG: every balance number lives here
   ========================================================= */
const W = 540, H = 960, RES = 3, BG_RES = 2;

const CFG = {
  // pasivas de facción
  // mazo: 1 líder + 6 unidades
  cards: {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
    bunny: null, squirrel: null, beaver: null, fox: null, meercat: null, junkcoon: null, mechavaca: null, necrolord: null,
    skeleton: null, zombie: null, ghostmage: null, banshee: null, skullknight: null, twitchking: null, subswarm: null,
    hypebeast: null, viralbot: null, snackmom: null, hypetrain: null, banhammer: null, epicchampion: null, cupidarcher: null,
    hoplite: null, shieldmaiden: null, thundergod: null, medusa: null, minotaur: null, cybermarine: null, nanobot: null,
    cyberninja: null, techdroid: null, hackerkid: null, neonsniper: null, siegemech: null, memelord: null, suchdog: null,
    gifblaster: null, synthcat: null, trollbot: null, stonks: null, chonkcat: null, stitchbrute: null, progamer: null, noobs: null,
    speedrunner: null, modder: null, coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null,
    vikingsquad: null, retromarine: null, ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null,
    doble: null, detective: null, heroe: null, spoiler: null, kaiju: null, huron: null, sombra: null, hater: null, arpia: null,
    dron: null, clickbait: null, campero: null, espia: null, paparazzi: null, sp_bellotas: null, sp_botiquin: null, sp_pulgas: null,
    sp_lapidas: null, sp_formol: null, sp_eternas: null, sp_donaciones: null, sp_merienda: null, sp_baneo: null, sp_rayo: null,
    sp_ambrosia: null, sp_nerfeo: null, sp_orbital: null, sp_nanobots: null, sp_update: null, sp_gatos: null, sp_likes: null,
    sp_confusion: null, sp_critico: null, sp_crunch: null, sp_review: null, sp_energetica: null, sp_ping: null, sp_cartuchos: null,
    sp_parchefan: null, sp_cancelado: null, sp_taquilla: null, sp_maquillaje: null, sp_remake: null,
  },
  enemyCards: {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
    becario: null, starbot: null, fallen: null, cajabotin: null, soportebot: null, parchebot: null, descargabot: null,
    licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null, remasterbot: null, sp_despido: null, sp_cobro: null,
  },
  units: {   // las claves, en su orden, van vacías; cada juego pone las cifras de las suyas
    squirrel: null, fox: null, bunny: null, beaver: null, meercat: null, junkcoon: null, mechavaca: null, vaca: null, necrolord: null,
    skeleton: null, zombie: null, ghostmage: null, banshee: null, twitchking: null, subswarm: null, hypebeast: null, viralbot: null,
    snackmom: null, hypetrain: null, banhammer: null, epicchampion: null, cupidarcher: null, hoplite: null, shieldmaiden: null,
    thundergod: null, medusa: null, minotaur: null, cybermarine: null, drone: null, nanobot: null, cyberninja: null, techdroid: null,
    hackerkid: null, neonsniper: null, siegemech: null, memelord: null, suchdog: null, gifblaster: null, synthcat: null,
    trollbot: null, stonks: null, chonkcat: null, skullknight: null, stitchbrute: null, becario: null, starbot: null, fallen: null,
    cajabotin: null, soportebot: null, parchebot: null, progamer: null, noobs: null, speedrunner: null, modder: null,
    coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null, vikingsquad: null, retromarine: null,
    ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null, doble: null, detective: null, heroe: null,
    spoiler: null, kaiju: null, descargabot: null, licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null,
    remasterbot: null, huron: null, sombra: null, hater: null, arpia: null, dron: null, clickbait: null, campero: null, espia: null,
    paparazzi: null,
  },
};

const TYPES = {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
  squirrel: null, fox: null, bunny: null, beaver: null, meercat: null, junkcoon: null, mechavaca: null, vaca: null, becario: null,
  starbot: null, necrolord: null, skeleton: null, zombie: null, ghostmage: null, banshee: null, skullknight: null, stitchbrute: null,
  twitchking: null, subswarm: null, hypebeast: null, viralbot: null, snackmom: null, hypetrain: null, banhammer: null,
  epicchampion: null, cupidarcher: null, hoplite: null, shieldmaiden: null, thundergod: null, medusa: null, minotaur: null,
  cybermarine: null, drone: null, nanobot: null, cyberninja: null, techdroid: null, hackerkid: null, neonsniper: null,
  siegemech: null, memelord: null, suchdog: null, gifblaster: null, synthcat: null, trollbot: null, stonks: null, chonkcat: null,
  fallen: null, cajabotin: null, soportebot: null, parchebot: null, progamer: null, noobs: null, speedrunner: null, modder: null,
  coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null, vikingsquad: null, retromarine: null,
  ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null, doble: null, detective: null, heroe: null,
  spoiler: null, kaiju: null, descargabot: null, licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null,
  remasterbot: null, huron: null, sombra: null, hater: null, arpia: null, dron: null, clickbait: null, campero: null, espia: null,
  paparazzi: null, survivalbot: null,
};
const TOPS = { ceo: 64, presi: 64, sp_crunch: 46, sp_review: 46, sp_bellotas: 46, sp_botiquin: 46, sp_pulgas: 46, sp_lapidas: 46, sp_formol: 46, sp_eternas: 46, sp_donaciones: 46, sp_merienda: 46, sp_baneo: 46, sp_rayo: 46, sp_ambrosia: 46, sp_nerfeo: 46, sp_orbital: 46, sp_nanobots: 46, sp_update: 46, sp_gatos: 46, sp_likes: 46, sp_confusion: 46, sp_critico: 46, sp_energetica: 46, sp_ping: 46, sp_cartuchos: 46, sp_parchefan: 46, sp_cancelado: 46, sp_taquilla: 46, sp_maquillaje: 46, sp_remake: 46, sp_despido: 46, sp_cobro: 46, p_tower: 86, p_base: 106, e_tower: 88, e_base: 140, u_tower: 84, u_base: 110, s_tower: 88, s_base: 104, h_tower: 106, h_base: 112, c_tower: 78, c_base: 102, m_tower: 90, m_base: 112, o_tower: 88, o_base: 104, y_tower: 92, y_base: 124, k_tower: 80, k_base: 108, g_tower: 82, g_base: 102 };
// por piel de edificio: [boca de disparo x, altura] y proyectil [torre, base]
const SKINS = {
  p: { tower: [0, 68], base: [0, 70], shot: ['acorn', 'carrot'], chips: ['#8b5530', '#d39a5f', '#ff7a1a'] },
  u: { tower: [0, 66], base: [0, 80], shot: ['soulfire', 'soulfire'], glow: { tower: [0, 68, 22, '94,242,160'], base: [0, 22, 30, '94,242,160'] }, chips: ['#6b6a7d', '#efeadf', '#5ef2a0'] },
  e: { tower: [-8, 76], base: [-9, 121], shot: ['laser', 'eyelaser'], chips: ['#26314d', '#3c4b72', '#33e0ff', '#c3cbe0'] },
  s: { tower: [0, 70], base: [0, 86], shot: ['heart', 'heart'], glow: { tower: [0, 70, 24, '255,220,255'] }, chips: ['#6d28d9', '#a855f7', '#22e3ff', '#f472b6'] },
  h: { tower: [0, 94], base: [0, 100], shot: ['bolt', 'bolt'], glow: { tower: [0, 97, 24, '255,190,70'], base: [0, 28, 26, '255,190,70'] }, chips: ['#f5f3ee', '#cfcac0', '#ffcb3d'] },
  c: { tower: [30, 58], base: [0, 74], shot: ['neon', 'neon'], glow: { tower: [-3.4, 55, 14, '34,227,255'], base: [0, 52, 30, '255,61,240'] }, chips: ['#4b5563', '#1f2937', '#22e3ff', '#ff3df0'] },
  m: { tower: [0, 64], base: [0, 95], shot: ['meme', 'meme'], chips: ['#e7dcc4', '#ffe14d', '#c4b5fd', '#fda4af'] },
  // v0.9.13
  o: { tower: [0, 78], base: [0, 62], shot: ['pixel', 'pixel'], glow: { tower: [0, 78, 15, '255,154,60'] }, chips: ['#b45309', '#7c3aed', '#0e7490', '#d6cfc0'] },
  y: { tower: [5, 80], base: [0, 98], shot: ['payray', 'payray'], glow: { tower: [5, 80, 15, '255,203,61'] }, chips: ['#334155', '#111827', '#ffcb3d', '#94a3b8'] },
  k: { tower: [9, 71], base: [0, 64], shot: ['popcorn', 'popcorn'], glow: { tower: [9.4, 71.4, 18, '255,240,170'], base: [27, 44, 12, '255,60,60'] }, chips: ['#e7dcc4', '#fde68a', '#dc2626', '#1f2937'] },
  g: { tower: [0, 77], base: [0, 71], shot: ['rgb', 'rgb'], glow: { tower: [0, 77, 13, '34,227,255'], base: [0, 71, 28, '124,58,237'] }, chips: ['#111827', '#22e3ff', '#ff3df0', '#7be04a'] },
};
// facciones jugables: líder fijo + 6 unidades + pasiva
const FACTIONS = {   // las nueve jugables, en su orden; Microblizz y Phony se añaden en su archivo
  animales: null, streamers: null, heroes: null, ciber: null, memes: null, gamer: null, olvidados: null, pop: null, nomuertos: null,
};
const FACTION_ORDER = ['animales', 'nomuertos', 'streamers', 'heroes', 'ciber', 'memes', 'gamer', 'olvidados', 'pop'];   // v0.9.13: la Comunidad Gamer es la facción 7
// v0.9.15: cartas del gashapón de cada facción (mata-sanadores, hechizo de daño, de cura y uno loco)
const CORP = { microblizz: 'Microblizz', phony: 'Phony' };   // las dos empresas malvadas (no son facciones corrompidas)
const isCorp = f => !!CORP[f];
const losOf = f => FACTIONS[f].los || 'los ' + FACTIONS[f].name;   // «los Olvidados», «los Gamers», «los de Cultura Pop»
const capFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
const ROLES = {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
  twitchking: null, subswarm: null, hypebeast: null, viralbot: null, snackmom: null, hypetrain: null, banhammer: null,
  epicchampion: null, cupidarcher: null, hoplite: null, shieldmaiden: null, thundergod: null, medusa: null, minotaur: null,
  cybermarine: null, nanobot: null, cyberninja: null, techdroid: null, hackerkid: null, neonsniper: null, siegemech: null,
  memelord: null, suchdog: null, gifblaster: null, synthcat: null, trollbot: null, stonks: null, chonkcat: null, becario: null,
  starbot: null, fallen: null, cajabotin: null, soportebot: null, parchebot: null, bunny: null, squirrel: null, beaver: null,
  fox: null, meercat: null, junkcoon: null, mechavaca: null, necrolord: null, skeleton: null, zombie: null, ghostmage: null,
  banshee: null, skullknight: null, stitchbrute: null, progamer: null, noobs: null, speedrunner: null, modder: null,
  coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null, vikingsquad: null, retromarine: null,
  ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null, doble: null, detective: null, heroe: null,
  spoiler: null, kaiju: null, descargabot: null, licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null,
  remasterbot: null, huron: null, sombra: null, hater: null, arpia: null, dron: null, clickbait: null, campero: null, espia: null,
  paparazzi: null, sp_bellotas: null, sp_botiquin: null, sp_pulgas: null, sp_lapidas: null, sp_formol: null, sp_eternas: null,
  sp_donaciones: null, sp_merienda: null, sp_baneo: null, sp_rayo: null, sp_ambrosia: null, sp_nerfeo: null, sp_orbital: null,
  sp_nanobots: null, sp_update: null, sp_gatos: null, sp_likes: null, sp_confusion: null, sp_critico: null, sp_crunch: null,
  sp_review: null, sp_energetica: null, sp_ping: null, sp_cartuchos: null, sp_parchefan: null, sp_cancelado: null, sp_taquilla: null,
  sp_maquillaje: null, sp_remake: null, sp_despido: null, sp_cobro: null,
};
const isLeader = k => !!CFG.cards[k] && CFG.cards[k].rarity === 'leader';
const cardDef = k => CFG.cards[k] || CFG.enemyCards[k];
// invocaciones que no son carta: suben de nivel con su carta "madre"
const SUMMON_PARENT = { drone: 'cybermarine', vaca: 'mechavaca' };


;
// Fans Of · Facción Animales Locos: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    bunny: { name: 'CrazyBunny', rarity: 'leader', rar: 'Líder', tag: 'Chaos Jump', desc: 'Salta sobre el grupo enemigo más grande y hace 50 de daño en área cada 8 s. Si cae, vuelve a los 12 s.' },
    squirrel: { name: 'MadSquirrel', rarity: 'basic', rar: 'Común', tag: 'Rápidas · x2', desc: 'Salen dos. Rápidas y frágiles: perfectas para distraer a las torres.' },
    beaver: { name: 'BoomBeaver', rarity: 'common', rar: 'Poco común', tag: 'Kamikaze', desc: 'Corre a la torre más cercana con dinamita y explota: 180 al edificio. Él no sobrevive, claro.' },
    fox: { name: 'SlyFox', rarity: 'rare', rar: 'Rara', tag: 'Invisible · x3', desc: 'Invisible hasta que ataca. Su primer golpe hace el triple y, si mata, vuelve a desaparecer.' },
    meercat: { name: 'MeerCat', rarity: 'rare', rar: 'Rara', tag: 'Cura aliados', desc: 'Enfermera con alas de ángel. Va detrás de tus tropas y cura a las que tiene delante. Casi no pega.' },
    junkcoon: { name: 'JunkCoon', rarity: 'rare', rar: 'Rara', tag: 'Daño en área', desc: 'Lanza bolsas de basura explosivas desde lejos. Ideal contra grupos de becarios.' },
    mechavaca: { name: 'MechaVaca', rarity: 'epic', rar: 'Épica', tag: 'Tanque + vaca', desc: 'Una vaca en un mecha rosa. Aguanta muchísimo y, cuando el mecha revienta, la vaca sale y sigue peleando.' },
    // v0.9.15: gashapón de cartas: un mata-sanadores y 3 hechizos por facción
    huron: { name: "HurónNinja", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Ninja del bosque: salta por encima de la primera línea y cae junto al sanador o al tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'animales' },
    sp_bellotas: { name: "Lluvia de bellotas", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Una tormenta de bellotas cae sobre la zona: 150 de daño a los enemigos (y un poco a los edificios).", gacha: true, fac: 'animales' },
    sp_botiquin: { name: "Botiquín del bosque", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Tiritas, hojas y mucho cariño: cura 170 a tus tropas de la zona.", gacha: true, fac: 'animales' },
    sp_pulgas: { name: "Pulgas", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Una plaga de pulgas: los enemigos de la zona se rascan sin parar y no pueden atacar durante 4 s.", gacha: true, fac: 'animales' },
});
Object.assign(TYPES, {
  squirrel: { top: 40, foot: '#7a3414' },
  fox:      { top: 44, foot: '#2b1622' },
  bunny:    { top: 66, foot: '#efe8ff' },
  beaver:   { top: 40, foot: '#5a3a20', spark: [3.2, -23] },
  meercat:  { top: 44, foot: '#b48a58' },
  junkcoon: { top: 44, foot: '#3b3d47' },
  mechavaca:{ top: 54, foot: '#b84f86' },
  vaca:     { top: 34, foot: '#efe8ff' },
  // v0.9.15: mata-sanadores
  huron: { top: 42, foot: "#5a3a20" },
});
Object.assign(ROLES, {
  bunny: 'tank', squirrel: 'swarm', beaver: 'buster', fox: 'assassin', meercat: 'support', junkcoon: 'ranged', mechavaca: 'tank',
  huron: 'assassin', sp_bellotas: 'spell', sp_botiquin: 'spell', sp_pulgas: 'spell',
});
Object.assign(FACTIONS, {
  animales: { name: 'Animales Locos', pname: 'Rabia', leader: 'bunny', units: ['squirrel', 'beaver', 'fox', 'meercat', 'junkcoon', 'mechavaca'], skin: 'p', base: 'LA MADRIGUERA', passive: 'RABIA', pkey: 'rage', passiveText: 'Cada animal pega un 10 % más por cada aliado que tenga cerca, hasta +50 %. Cuanto más juntos, más locos.', banner: 'Tus animales pegan +10 % por cada aliado cerca, hasta +50 %', trio: ['squirrel', 'bunny', 'fox'], kind: 'player', end: 'tu Madriguera', icon: 'flame', trioH: [82, 158, 100] },
});

;
// Fans Of · Facción No-Muertos: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // No-Muertos
    necrolord: { name: 'NecroLord', rarity: 'leader', rar: 'Líder', tag: 'Invoca', desc: 'Lanza rayos de sombra y cada 8 s levanta 2 esqueletos a su lado. Si cae del todo, vuelve a los 12 s.' },
    skeleton: { name: 'SkeletonCrew', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro esqueletos piratas, frágiles y muy rápidos. Rodean al enemigo y distraen a las torres.' },
    zombie: { name: 'CrunchZombie', rarity: 'common', rar: 'Poco común', tag: 'Lentos · x3', desc: 'Tres programadores convertidos en zombis por trabajar meses sin parar. Lentos pero duros, y no se quejan.' },
    ghostmage: { name: 'GhostMage', rarity: 'rare', rar: 'Rara', tag: 'A distancia', desc: 'Mago fantasma que lanza rayos de escarcha desde lejos. Cada impacto frena al enemigo.' },
    banshee: { name: 'Banshee', rarity: 'rare', rar: 'Rara', tag: 'Grito aturde', desc: 'Grita cada 7 s y aturde a los enemigos cercanos. Entre grito y grito, lanza ondas que golpean en área.' },
    skullknight: { name: 'SkullKnight', rarity: 'rare', rar: 'Rara', tag: 'Ralentiza', desc: 'Caballero esqueleto con espada rúnica de hielo: cada golpe frena al enemigo.' },
    stitchbrute: { name: 'StitchBrute', rarity: 'epic', rar: 'Épica', tag: 'Tanque tóxico', desc: 'Una mole cosida a trozos que va directa a por las torres. Aguanta muchísimo y, al morir, revienta en una nube tóxica.' },
    sombra: { name: "Sombra", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Una sombra sin cara: se desliza por encima de la pelea y cae junto al sanador o al tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'nomuertos' },
    sp_lapidas: { name: "Lluvia de lápidas", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Caen lápidas del cielo: 170 de daño y un pequeño aturdimiento a los enemigos de la zona.", gacha: true, fac: 'nomuertos' },
    sp_formol: { name: "Poción de formol", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Conserva a tus tropas como nuevas: cura 150 a las de la zona.", gacha: true, fac: 'nomuertos' },
    sp_eternas: { name: "Horas extra eternas", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los enemigos de la zona se arrastran como zombis: andan y atacan a la mitad de velocidad durante 6 s.", gacha: true, fac: 'nomuertos' },
    sp_crunch: { name: "Crunch", rarity: 'epic', rar: 'Épica', tag: 'Hechizo · loco', desc: "Semana de crunch: tus tropas de la zona atacan el doble de rápido durante 6 s… pero se van quemando (pierden un 4 % de vida por segundo).", gacha: true, fac: 'nomuertos' },
});
Object.assign(TYPES, {
  necrolord:   { top: 64, foot: '#2a1840' },
  skeleton:    { top: 28, foot: '#efeadf' },
  zombie:      { top: 36, foot: '#5b4a3a' },
  ghostmage:   { top: 52, foot: null, hover: true },
  banshee:     { top: 46, foot: null, hover: true },
  skullknight: { top: 56, foot: '#2f3a5c' },
  stitchbrute: { top: 52, foot: '#6f8a62' },
  sombra: { top: 46, foot: null, hover: true },
});
Object.assign(ROLES, {
  necrolord: 'support', skeleton: 'swarm', zombie: 'swarm', ghostmage: 'ranged', banshee: 'control', skullknight: 'tank',
  stitchbrute: 'tank', sombra: 'assassin', sp_lapidas: 'spell', sp_formol: 'spell', sp_eternas: 'spell', sp_crunch: 'spell',
});
Object.assign(FACTIONS, {
  nomuertos: { name: 'No-Muertos', pname: 'Renacer', leader: 'necrolord', units: ['skeleton', 'zombie', 'ghostmage', 'banshee', 'skullknight', 'stitchbrute'], skin: 'u', base: 'LA CRIPTA', passive: 'RENACER', pkey: 'revive', passiveText: 'Cada no-muerto revive una vez, con el 60 % de su vida, poco después de caer. Los esqueletos invocados no.', banner: 'Cada no-muerto revive una vez con el 60 % de su vida', trio: ['ghostmage', 'necrolord', 'skullknight'], kind: 'undead', end: 'tu Cripta', icon: 'soul', trioH: [96, 158, 104] },
});

;
// Fans Of · Facción Streamers: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Streamers
    twitchking: { name: 'StreamKing', rarity: 'leader', rar: 'Líder', tag: 'En directo', desc: 'El rey del directo. Mientras siga en pie, los aliados que tiene cerca pegan un 30 % más.' },
    subswarm: { name: 'SubSwarm', rarity: 'basic', rar: 'Común', tag: 'Salen 3', desc: 'Tres suscriptores con dedo de espuma. Frágiles, rápidos y muy entregados.' },
    hypebeast: { name: 'HypeBeast', rarity: 'common', rar: 'Poco común', tag: 'Rápido', desc: 'Fan con ropa de marca y hasta arriba de bebida energética. Pega rapidísimo.' },
    viralbot: { name: 'ViralBot', rarity: 'rare', rar: 'Rara', tag: 'Aturde', desc: 'Cámara voladora que graba clips: cada disparo aturde un instante al objetivo.' },
    snackmom: { name: 'SnackMom', rarity: 'rare', rar: 'Rara', tag: 'Cura aliados', desc: 'La madre del streamer va detrás de tus tropas y reparte bocadillos a las que tiene delante.' },
    hypetrain: { name: 'HypeTrain', rarity: 'rare', rar: 'Rara', tag: 'Rompe torres', desc: 'El tren del hype va directo a por los edificios. No hay quien lo pare.' },
    banhammer: { name: 'BanHammer', rarity: 'epic', rar: 'Épica', tag: 'Área · empuja', desc: 'El moderador. Aguanta muchísimo y cada martillazo golpea en área y aparta a los enemigos.' },
    hater: { name: "Hater", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Escribe «ESTO ES MALÍSIMO» y salta a por el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'streamers' },
    sp_donaciones: { name: "Lluvia de donaciones", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Caen monedas de los fans: 130 de daño en la zona, y cada enemigo al que da te devuelve 0,3 de CAOS (hasta 1,5).", gacha: true, fac: 'streamers' },
    sp_merienda: { name: "Pausa para merendar", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "La madre del streamer trae la merienda: cura 160 a tus tropas de la zona.", gacha: true, fac: 'streamers' },
    sp_baneo: { name: "Ban temporal", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "El moderador banea a los enemigos de la zona: desaparecen 3 s y no pueden hacer nada.", gacha: true, fac: 'streamers' },
});
Object.assign(TYPES, {
  twitchking:  { top: 63, foot: '#2b2d3a' },
  subswarm:    { top: 34, foot: '#f5f5f5' },
  hypebeast:   { top: 40, foot: '#f5f5f5' },
  viralbot:    { top: 44, foot: null, hover: true, jet: true },
  snackmom:    { top: 46, foot: '#f472b6' },
  hypetrain:   { top: 56, foot: null },
  banhammer:   { top: 66, foot: '#14532d' },
  hater: { top: 50, foot: "#334155" },
});
Object.assign(ROLES, {
  twitchking: 'tank', subswarm: 'swarm', hypebeast: 'assassin', viralbot: 'ranged', snackmom: 'support', hypetrain: 'buster',
  banhammer: 'tank', hater: 'assassin', sp_donaciones: 'spell', sp_merienda: 'spell', sp_baneo: 'spell',
});
Object.assign(FACTIONS, {
  streamers: { name: 'Streamers', pname: 'Hype', leader: 'twitchking', units: ['subswarm', 'hypebeast', 'viralbot', 'snackmom', 'hypetrain', 'banhammer'], skin: 's', base: 'EL PLATÓ', passive: 'HYPE', pkey: 'hype', passiveText: 'Cada bot que despides suma espectadores al chat. Cada 3, todo tu equipo ataca un 5 % más rápido (hasta +25 %). Si pierdes una torre, el chat se va.', banner: 'Cada 3 bajas, tu equipo ataca un 5 % más rápido (hasta +25 %)', trio: ['hypebeast', 'twitchking', 'viralbot'], kind: 'stream', end: 'tu Plató', icon: 'chat', trioH: [84, 150, 92] },
});

;
// Fans Of · Facción Héroes: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Héroes
    epicchampion: { name: 'EpicChampion', rarity: 'leader', rar: 'Líder', tag: 'Team Fight', desc: 'Cada 8 s grita ¡Team Fight! y todos los aliados cercanos dan a la vez un golpe extra con +50 % de daño.' },
    cupidarcher: { name: 'CupidArcher', rarity: 'common', rar: 'Poco común', tag: 'A distancia', desc: 'Un querubín con arco que dispara flechas rápidas desde lejos.' },
    hoplite: { name: 'Hoplites', rarity: 'basic', rar: 'Común', tag: 'Lanzas · x3', desc: 'Tres soldados con escudo y lanza larga. Aguantan bien en grupo.' },
    shieldmaiden: { name: 'ShieldMaiden', rarity: 'rare', rar: 'Rara', tag: 'Blindada', desc: 'Valquiria con escudo: recibe un 35 % menos de daño. Perfecta para ir delante.' },
    thundergod: { name: 'ThunderGod', rarity: 'rare', rar: 'Rara', tag: 'Rayo en cadena', desc: 'Dios del trueno: su rayo salta del objetivo a otros 2 enemigos cercanos.' },
    medusa: { name: 'Medusa', rarity: 'rare', rar: 'Rara', tag: 'Petrifica', desc: 'Cada 8 s se baja las gafas de sol y petrifica a los enemigos cercanos.' },
    minotaur: { name: 'Minotaur', rarity: 'epic', rar: 'Épica', tag: 'Embestida', desc: 'Mole con hacha doble. Si llega corriendo, su primer golpe hace más del doble y aturde.' },
    arpia: { name: "Arpía", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Mitad pájaro y muy mal humor: vuela por encima de la pelea y cae sobre el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'heroes' },
    sp_rayo: { name: "Rayo divino", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Un dios enfadado lanza un rayo: 260 de daño en una zona pequeña.", gacha: true, fac: 'heroes' },
    sp_ambrosia: { name: "Ambrosía", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "La bebida de los dioses: cura 200 a tus tropas de la zona.", gacha: true, fac: 'heroes' },
    sp_nerfeo: { name: "Nerfeo divino", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los dioses publican un parche: los enemigos de la zona encogen y pegan un 40 % menos durante 6 s.", gacha: true, fac: 'heroes' },
});
Object.assign(TYPES, {
  epicchampion:{ top: 68, foot: '#a16207' },
  cupidarcher: { top: 42, foot: null, hover: true },
  hoplite:     { top: 40, foot: '#7a4a1a' },
  shieldmaiden:{ top: 50, foot: '#5b6787' },
  thundergod:  { top: 56, foot: null, hover: true },
  medusa:      { top: 50, foot: '#15803d' },
  minotaur:    { top: 60, foot: '#3b2a1e' },
  arpia: { top: 46, foot: null, hover: true },
});
Object.assign(ROLES, {
  epicchampion: 'tank', cupidarcher: 'ranged', hoplite: 'swarm', shieldmaiden: 'tank', thundergod: 'ranged', medusa: 'control',
  minotaur: 'tank', arpia: 'assassin', sp_rayo: 'spell', sp_ambrosia: 'spell', sp_nerfeo: 'spell',
});
Object.assign(FACTIONS, {
  heroes:    { name: 'Héroes', pname: 'Experiencia', leader: 'epicchampion', units: ['cupidarcher', 'hoplite', 'shieldmaiden', 'thundergod', 'medusa', 'minotaur'], skin: 'h', base: 'EL TEMPLO', passive: 'EXPERIENCIA', chip: 'NIVEL', pkey: 'xp', passiveText: 'Cada bot que despides da experiencia a todo tu ejército: cada 3 bajas subís de nivel, +5 % de vida y daño, hasta nivel 5.', banner: 'Cada 3 bajas, +5 % de vida y daño a todo tu ejército', trio: ['shieldmaiden', 'epicchampion', 'thundergod'], kind: 'hero', end: 'tu Templo', icon: 'star', trioH: [104, 156, 104] },
});

;
// Fans Of · Facción Ciberpunks: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Ciberpunks
    cybermarine: { name: 'CyberMarine', rarity: 'leader', rar: 'Líder', tag: 'Orbital Drop', desc: 'Marine con armadura y fusil rápido. Cada 9 s le caen del cielo 2 drones de apoyo.' },
    nanobot: { name: 'NanoBots', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro robots diminutos y rápidos que rodean al enemigo.' },
    cyberninja: { name: 'CyberNinja', rarity: 'common', rar: 'Poco común', tag: 'Teletransporte', desc: 'Ninja con katana de neón: cada 5 s se teletransporta hacia su objetivo.' },
    techdroid: { name: 'TechDroid', rarity: 'rare', rar: 'Rara', tag: 'Repara', desc: 'Droide de soporte: va detrás de tus tropas y repara a las que tiene delante.' },
    hackerkid: { name: 'HackerKid', rarity: 'rare', rar: 'Rara', tag: 'Hackea torres', desc: 'Cada 8 s hackea la torre enemiga más cercana y la deja 3,5 s sin disparar.' },
    neonsniper: { name: 'NeonSniper', rarity: 'rare', rar: 'Rara', tag: 'Francotiradora', desc: 'Dispara muy despacio, pero desde muy lejos y con muchísimo daño.' },
    siegemech: { name: 'SiegeMech', rarity: 'epic', rar: 'Épica', tag: 'Artillería', desc: 'Mecha de asedio con cañón: daño en área desde lejos. Lento pero demoledor.' },
    dron: { name: "DronCazador", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Dron de caza: vuela por encima de la pelea y se lanza a por el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'ciber' },
    sp_orbital: { name: "Ataque orbital", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Un satélite marca la zona y, un segundo después, dispara: 240 de daño.", gacha: true, fac: 'ciber' },
    sp_nanobots: { name: "Parche de nanobots", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Nanobots que reparan: curan 130 a tus tropas de la zona y les dan un escudo de 60.", gacha: true, fac: 'ciber' },
    sp_update: { name: "Actualización obligatoria", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los enemigos de la zona se quedan «instalando la actualización 1 de 47»: no se mueven ni atacan durante 3 s.", gacha: true, fac: 'ciber' },
});
Object.assign(TYPES, {
  cybermarine: { top: 62, foot: '#1f2937' },
  drone:       { top: 24, foot: null, hover: true, jet: true },
  nanobot:     { top: 24, foot: '#4b5563' },
  cyberninja:  { top: 42, foot: '#111827' },
  techdroid:   { top: 40, foot: null, hover: true, jet: true },
  hackerkid:   { top: 38, foot: '#111827' },
  neonsniper:  { top: 42, foot: '#1f2937' },
  siegemech:   { top: 60, foot: '#1f2937' },
  dron: { top: 40, foot: null, hover: true },
});
Object.assign(ROLES, {
  cybermarine: 'support', nanobot: 'swarm', cyberninja: 'assassin', techdroid: 'support', hackerkid: 'control',
  neonsniper: 'ranged', siegemech: 'tank', dron: 'assassin', sp_orbital: 'spell', sp_nanobots: 'spell', sp_update: 'spell',
});
Object.assign(FACTIONS, {
  ciber:     { name: 'Ciberpunks', pname: 'Escudos', leader: 'cybermarine', units: ['nanobot', 'cyberninja', 'techdroid', 'hackerkid', 'neonsniper', 'siegemech'], skin: 'c', base: 'EL BÚNKER', passive: 'ESCUDOS', pkey: 'shield', passiveText: 'Cada unidad lleva un escudo de plasma del 25 % de su vida que se recarga si pasa 3 s sin recibir daño.', banner: 'Escudo de plasma del 25 % que se recarga a los 3 s sin daño', trio: ['cyberninja', 'cybermarine', 'neonsniper'], kind: 'ciber', end: 'tu Búnker', icon: 'shield', trioH: [92, 150, 92] },
});

;
// Fans Of · Facción Memes: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Memes
    memelord: { name: 'MemeLord', rarity: 'leader', rar: 'Líder', tag: 'Carta viral', desc: 'Cada 7 s juega una carta al azar: curación, aturdir, bola de fuego o invocar perros.' },
    suchdog: { name: 'SuchDog', rarity: 'basic', rar: 'Común', tag: 'Rápidos · x2', desc: 'Dos perros muy wow. Corren mucho y muerden más.' },
    gifblaster: { name: 'GifBlaster', rarity: 'common', rar: 'Poco común', tag: 'Ráfagas', desc: 'Dispara GIFs en bucle a toda velocidad. Poco daño por disparo, pero no para.' },
    synthcat: { name: 'SynthCat', rarity: 'rare', rar: 'Rara', tag: 'Daño en área', desc: 'Un gato con teclado: sus notas explotan en área. Nadie sabe por qué.' },
    trollbot: { name: 'TrollBot', rarity: 'rare', rar: 'Rara', tag: 'Provoca', desc: 'Obliga a los enemigos y torres cercanos a atacarle a él. Aguanta y se ríe.' },
    stonks: { name: 'Stonks', rarity: 'rare', rar: 'Rara', tag: 'Rompe torres', desc: 'Ejecutivo que solo ataca edificios: cada golpe pega un 15 % más que el anterior.' },
    chonkcat: { name: 'ChonkCat', rarity: 'epic', rar: 'Épica', tag: 'Aplasta', desc: 'Un gato enorme. Cada 6 s se sienta encima de los enemigos cercanos y los aturde.' },
    clickbait: { name: "Clickbait", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "«¡NO VAS A CREER A QUIÉN ATACA!»: salta a por el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'memes' },
    sp_gatos: { name: "Lluvia de gatos", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Llueven gatos (enfadados): 120 de daño en una zona grande y, a veces, cae uno gordo que hace el doble.", gacha: true, fac: 'memes' },
    sp_likes: { name: "Like masivo", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Mil likes de golpe: curan 140 a tus tropas de una zona grande.", gacha: true, fac: 'memes' },
    sp_confusion: { name: "Confusión", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Nadie entiende el meme: los enemigos de la zona se pelean entre ellos durante 3 s.", gacha: true, fac: 'memes' },
});
Object.assign(TYPES, {
  memelord:    { top: 60, foot: '#27272a' },
  suchdog:     { top: 36, foot: '#e8a04a' },
  gifblaster:  { top: 44, foot: '#f5f5f5' },
  synthcat:    { top: 40, foot: '#f59e0b' },
  trollbot:    { top: 56, foot: '#4b5563' },
  stonks:      { top: 52, foot: '#111827' },
  chonkcat:    { top: 54, foot: null },
  clickbait: { top: 44, foot: "#1f2937" },
});
Object.assign(ROLES, {
  memelord: 'support', suchdog: 'swarm', gifblaster: 'ranged', synthcat: 'ranged', trollbot: 'tank', stonks: 'buster',
  chonkcat: 'tank', clickbait: 'assassin', sp_gatos: 'spell', sp_likes: 'spell', sp_confusion: 'spell',
});
Object.assign(FACTIONS, {
  memes:     { name: 'Memes', pname: 'RNG', leader: 'memelord', units: ['suchdog', 'gifblaster', 'synthcat', 'trollbot', 'stonks', 'chonkcat'], skin: 'm', base: 'EL FORO', passive: 'RNG', pkey: 'rng', passiveText: 'Cada unidad sale con una mutación al azar: gigante, turbo, de cristal o normal. Nunca sabes lo que va a salir.', banner: 'Cada unidad sale con una mutación al azar', trio: ['suchdog', 'memelord', 'trollbot'], kind: 'meme', end: 'tu Foro', icon: 'dice', trioH: [74, 150, 104] },
});

;
// Fans Of · Facción Comunidad Gamer: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Comunidad Gamer (v0.9.13)
    progamer: { name: 'ProGamer', rarity: 'leader', rar: 'Líder', tag: 'Combo', desc: 'Campeón de torneos con un teclado como espada. Ataca rapidísimo y cada 4.º golpe es un ¡COMBO!: triple de daño y aturde. Si cae, vuelve a los 12 s.' },
    noobs: { name: 'Noobs', rarity: 'basic', rar: 'Común', tag: 'Salen 3', desc: 'Tres novatos con gorro de hélice. No saben jugar, pero le ponen muchas ganas.' },
    speedrunner: { name: 'Speedrunner', rarity: 'common', rar: 'Poco común', tag: 'Rompe torres', desc: 'Se salta a los enemigos (como en sus partidas) y corre directa a por las torres. Nadie corre más que ella.' },
    modder: { name: 'Modder', rarity: 'rare', rar: 'Rara', tag: 'Repara', desc: 'Arregla el juego mejor que la empresa: va detrás de tus tropas y repara a las que tiene delante.' },
    coleccionista: { name: 'Coleccionista', rarity: 'rare', rar: 'Rara', tag: 'Disco que rebota', desc: 'Lanza sus juegos en disco (los físicos, los de verdad). Cada disco rebota a otro enemigo cercano.' },
    ragequitter: { name: 'RageQuitter', rarity: 'rare', rar: 'Rara', tag: 'Explota al caer', desc: 'Pierde y se enfada. Al caer, tira el mando y explota: 100 de daño a los enemigos de alrededor.' },
    recreativa: { name: 'Recreativa', rarity: 'epic', rar: 'Épica', tag: 'Tanque + noobs', desc: 'Una máquina arcade con piernas. Aguanta muchísimo y, cuando cae, salen 2 noobs a seguir jugando.' },
    campero: { name: "Campero", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Sale escondido en un arbusto y, cuando ve a un sanador o a un tirador, salta a por él. A esos les hace el doble de daño.", gacha: true, fac: 'gamer' },
    sp_critico: { name: "Golpe crítico", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "¡CRÍTICO! Un golpe enorme en una zona pequeña: 300 de daño.", gacha: true, fac: 'gamer' },
    sp_review: { name: "Review bombing", rarity: 'epic', rar: 'Épica', tag: 'Hechizo · loco', desc: "La comunidad llena la tienda de reseñas de 1 estrella: las torres y la sede del rival en la zona reciben un 40 % más de daño durante 8 s.", gacha: true, fac: 'gamer' },
    sp_energetica: { name: "Bebida energética", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Una lata para todos: cura 120 a tus tropas de la zona y atacan un 30 % más rápido durante 5 s.", gacha: true, fac: 'gamer' },
    sp_ping: { name: "Ping de 999", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Lag horrible: los enemigos de la zona dan un salto hacia atrás y se quedan congelados 1 s.", gacha: true, fac: 'gamer' },
});
Object.assign(TYPES, {
  progamer:    { top: 58, foot: '#1f2937' }, noobs: { top: 34, foot: '#1f2937' }, speedrunner: { top: 42, foot: '#f5f5f5' }, modder: { top: 46, foot: '#1f2937' },
  coleccionista: { top: 46, foot: '#1f2937' }, ragequitter: { top: 52, foot: '#1f2937' }, recreativa: { top: 68, foot: '#1f2937' },
  campero: { top: 46, foot: "#3f6212" },
});
Object.assign(ROLES, {
  progamer: 'tank', noobs: 'swarm', speedrunner: 'buster', modder: 'support', coleccionista: 'ranged', ragequitter: 'assassin',
  recreativa: 'tank', campero: 'assassin', sp_critico: 'spell', sp_review: 'spell', sp_energetica: 'spell', sp_ping: 'spell',
});
Object.assign(FACTIONS, {
  gamer:     { name: 'Comunidad Gamer', los: 'los Gamers', corr: 'Gamers corrompidos', pname: 'Comunidad', leader: 'progamer', units: ['noobs', 'speedrunner', 'modder', 'coleccionista', 'ragequitter', 'recreativa'], skin: 'g', base: 'LA LAN PARTY', passive: 'COMUNIDAD', chip: 'EQUIPO', pkey: 'community', passiveText: 'Juntos son más fuertes: todo tu equipo pega un 5 % más por cada tipo distinto de unidad que tengas en el campo, hasta +30 %.', banner: '+5 % de daño por cada tipo distinto de unidad en el campo (hasta +30 %)', trio: ['speedrunner', 'progamer', 'recreativa'], kind: 'gamer', end: 'tu LAN Party', icon: 'pad', trioH: [92, 150, 132] },
});

;
// Fans Of · Facción Olvidados: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Olvidados (v0.9.13)
    vikingo: { name: 'VikingoPerdido', rarity: 'leader', rar: 'Líder', tag: 'Muro de escudos', desc: 'Lleva años perdido en el sótano. Cada 8 s levanta un muro de escudos: él y sus aliados cercanos reciben una barrera dorada que para 80 de daño. Si cae, vuelve a los 12 s.' },
    swarmbug: { name: 'SwarmBugs', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro bichos de un juego de estrategia que nunca salió. Rapidísimos y con muchas ganas de morder.' },
    vikingsquad: { name: 'Vikingos', rarity: 'common', rar: 'Poco común', tag: 'Salen 3', desc: 'Tres vikingos que se perdieron en un juego cancelado. Con escudo y espada, aguantan bien en grupo.' },
    retromarine: { name: 'RetroMarine', rarity: 'rare', rar: 'Rara', tag: 'Ráfagas', desc: 'Marine espacial de 1998 con hombreras enormes. Dispara ráfagas rapidísimas desde lejos.' },
    ghostagent: { name: 'GhostAgent', rarity: 'rare', rar: 'Rara', tag: 'Invisible · francotirador', desc: 'Agente de un juego que se canceló en secreto. Sale invisible y su primer disparo hace el doble. Si derriba a alguien, vuelve a desaparecer.' },
    rockracer: { name: 'RockRacer', rarity: 'rare', rar: 'Rara', tag: 'Rompe torres', desc: 'Un coche de carreras con lanzamisiles. Corre muchísimo y solo dispara a los edificios.' },
    titanbeta: { name: 'TitánBeta', rarity: 'epic', rar: 'Épica', tag: 'Furia', desc: 'Un gigante de un juego que se quedó en la beta. Con menos de la mitad de vida se enfada: pega un 50 % más y anda más rápido.' },
    espia: { name: "EspíaCancelado", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Protagonista de un juego de espías que nunca salió: salta por encima de la pelea y cae junto al sanador o al tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'olvidados' },
    sp_cartuchos: { name: "Lluvia de cartuchos", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Caen cartuchos de juegos olvidados: 150 de daño en la zona.", gacha: true, fac: 'olvidados' },
    sp_parchefan: { name: "Parche de la comunidad", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Los fans arreglan lo que la empresa abandonó: cura 160 a tus tropas de la zona.", gacha: true, fac: 'olvidados' },
    sp_cancelado: { name: "Juego cancelado", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los enemigos de la zona se quedan en gris, como un juego cancelado: no hacen nada durante 3 s.", gacha: true, fac: 'olvidados' },
});
Object.assign(TYPES, {
  vikingo:     { top: 62, foot: '#5a3a20' }, swarmbug: { top: 22, foot: null }, vikingsquad: { top: 38, foot: '#5a3a20' }, retromarine: { top: 50, foot: '#365314' },
  ghostagent:  { top: 46, foot: '#1f2937' }, rockracer: { top: 28, foot: null }, titanbeta: { top: 66, foot: '#44403c' },
  espia: { top: 49, foot: "#1f2937" },
});
Object.assign(ROLES, {
  vikingo: 'tank', swarmbug: 'swarm', vikingsquad: 'swarm', retromarine: 'ranged', ghostagent: 'assassin', rockracer: 'buster',
  titanbeta: 'tank', espia: 'assassin', sp_cartuchos: 'spell', sp_parchefan: 'spell', sp_cancelado: 'spell',
});
Object.assign(FACTIONS, {
  olvidados: { name: 'Olvidados', pname: 'Nostalgia', leader: 'vikingo', units: ['swarmbug', 'vikingsquad', 'retromarine', 'ghostagent', 'rockracer', 'titanbeta'], skin: 'o', base: 'EL ALMACÉN', passive: 'NOSTALGIA', pkey: 'nostalgia', passiveText: 'Nadie se acuerda de ellos: las torres y la base enemigas no les disparan hasta que llevan 3 s a su alcance.', banner: 'Las torres enemigas tardan 3 s en acordarse de cada unidad tuya', trio: ['retromarine', 'vikingo', 'titanbeta'], kind: 'olv', end: 'tu Almacén', icon: 'box', trioH: [96, 150, 124] },
});

;
// Fans Of · Facción Cultura Pop: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Cultura Pop (v0.9.13)
    directora: { name: 'LaDirectora', rarity: 'leader', rar: 'Líder', tag: '¡Acción!', desc: 'Dirige la batalla con su megáfono. Cada 8 s grita ¡ACCIÓN! y sus aliados cercanos atacan un 40 % más rápido y corren más durante 4 s. Si cae, vuelve a los 12 s.' },
    extras: { name: 'Extras', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro extras con disfraz de cartón. Cobran poco y se caen enseguida, pero distraen a las torres.' },
    doble: { name: 'DobleDeAcción', rarity: 'common', rar: 'Poco común', tag: 'Acrobacias', desc: 'El doble que rueda las escenas peligrosas. Cada 5 s da un salto acrobático hasta su objetivo.' },
    detective: { name: 'Detective', rarity: 'rare', rar: 'Rara', tag: 'Marca al enemigo', desc: 'Encuentra el punto débil: cada disparo marca al enemigo 4 s y todo tu equipo le hace un 25 % más de daño.' },
    heroe: { name: 'HéroeDeSaldo', rarity: 'rare', rar: 'Rara', tag: 'Vuela · blindado', desc: 'Superhéroe de película barata, con capa de cortina. Vuela y recibe un 30 % menos de daño.' },
    spoiler: { name: 'Spoiler', rarity: 'rare', rar: 'Rara', tag: 'Aturde', desc: 'Grita el final de la película cada 7 s: los enemigos cercanos se quedan en shock 1,3 s. Entre grito y grito, tira periódicos.' },
    kaiju: { name: 'KaijuDeGoma', rarity: 'epic', rar: 'Épica', tag: 'Rompe torres · pisotón', desc: 'Un monstruo de película (es un actor con un disfraz de goma). Va a por los edificios y cada pisotón da también a los enemigos de alrededor.' },
    paparazzi: { name: "Paparazzi", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Salta a por el sanador o el tirador enemigo y lo deslumbra con el flash (1 s sin moverse). A esos les hace el doble de daño.", gacha: true, fac: 'pop' },
    sp_taquilla: { name: "Explosión de taquilla", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Una explosión de 200 millones de presupuesto: 170 de daño en una zona grande.", gacha: true, fac: 'pop' },
    sp_maquillaje: { name: "Maquillaje de rodaje", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Un retoque rápido antes de la toma: cura 160 a tus tropas de la zona.", gacha: true, fac: 'pop' },
    sp_remake: { name: "Remake", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "El enemigo más fuerte de la zona sale en versión remake: más pequeño, con un 35 % menos de vida y pegando menos durante 10 s. Y más caro.", gacha: true, fac: 'pop' },
});
Object.assign(TYPES, {
  directora:   { top: 58, foot: '#3b2a1e' }, extras: { top: 32, foot: '#57534e' }, doble: { top: 42, foot: '#1f2937' }, detective: { top: 48, foot: '#3f2d20' },
  heroe:       { top: 50, foot: null, hover: true }, spoiler: { top: 46, foot: '#14532d' }, kaiju: { top: 64, foot: null },
  paparazzi: { top: 46, foot: "#1e3a8a" },
});
Object.assign(ROLES, {
  directora: 'support', extras: 'swarm', doble: 'assassin', detective: 'ranged', heroe: 'tank', spoiler: 'control',
  kaiju: 'buster', paparazzi: 'assassin', sp_taquilla: 'spell', sp_maquillaje: 'spell', sp_remake: 'spell',
});
Object.assign(FACTIONS, {
  pop:       { name: 'Cultura Pop', los: 'los de Cultura Pop', corr: 'Cultura Pop corrompida', pname: 'Secuela', leader: 'directora', units: ['extras', 'doble', 'detective', 'heroe', 'spoiler', 'kaiju'], skin: 'k', base: 'EL ESTUDIO', passive: 'SECUELA', pkey: 'sequel', passiveText: 'Toda buena película tiene secuela: cuando una de tus unidades cae, 3 de cada 10 veces vuelve en versión «2», más pequeña y con la mitad de vida.', banner: '3 de cada 10 unidades que caen vuelven en versión «2»', trio: ['heroe', 'directora', 'kaiju'], kind: 'pop', end: 'tu Estudio', icon: 'clap', trioH: [100, 150, 132] },
});

;
// Fans of Nova · Datos de armas: portadores, cargas, estados, reacciones, modificadores, fusiones estrella y defensas (PLAN-NOVA.md, «Sistema de armas»).
// Cada portador solo admite las cargas de su lista «admite» (un láser no dispara balas cinéticas).
// CIFRAS PROVISIONALES de la fase 0. El contenido es JSON estricto a propósito: herramientas/nova/nova-balance.py lo lee de aquí, así hay una sola fuente.
'use strict';
const NOVA_ARMAS = {
 "version": "provisional-0.1",
 "nota": "Cifras PROVISIONALES de la fase 0 (PLAN-NOVA.md). Lo decidido son las tablas; los números se iteran con herramientas/nova/nova-balance.py y con el prototipo.",
 "portadores": {
  "railgun": { "nombre": "Railgun", "dano": 62, "cadencia": 0.72, "proyectiles": 1, "acierto": 1.0, "alcance": 560, "arco": 3, "objetivos": 1.5, "admite": ["cinetica", "energia", "explosiva"], "fuerte": "Un objetivo, largo alcance", "debil": "Grupos" },
  "flak": { "nombre": "Flak", "dano": 14, "cadencia": 1.7, "proyectiles": 6, "acierto": 0.5, "alcance": 230, "arco": 50, "objetivos": 2.5, "admite": ["cinetica", "termica", "explosiva"], "fuerte": "Grupos, corto alcance", "debil": "Blindaje" },
  "laser": { "nombre": "Láser", "dano": 18, "cadencia": 2.4, "proyectiles": 1, "acierto": 0.8, "alcance": 320, "arco": 2, "objetivos": 1.0, "admite": ["energia", "termica", "em"], "fuerte": "Precisión, acumula estados", "debil": "Recarga lenta al saturar" },
  "lanzador": { "nombre": "Lanzador", "dano": 62, "cadencia": 1.0, "proyectiles": 1, "acierto": 0.8, "alcance": 640, "arco": 20, "objetivos": 1.0, "admite": ["explosiva", "termica", "em", "cinetica"], "fuerte": "Lo que huye, alcance", "debil": "Interceptables" },
  "drones": { "nombre": "Drones", "dano": 12, "cadencia": 3, "proyectiles": 4, "acierto": 1.0, "alcance": 320, "arco": 360, "objetivos": 1.0, "admite": ["cinetica", "energia", "em", "explosiva"], "fuerte": "Cobertura 360°, defensa", "debil": "Daño bajo por unidad" }
 },
 "cargas": {
  "cinetica": { "nombre": "Cinética", "contra": "Casco", "estado": "brecha", "multDano": 1.0, "multGrupo": 1.0, "multCasco": 1.0, "multEscudo": 0.6, "forma": "cuadrado", "color": "#ff9a3c", "especialidad": "Daño físico al casco; rebota en el escudo (×0,6)" },
  "energia": { "nombre": "Energía", "contra": "Escudos", "estado": "escudoCaido", "multDano": 1.0, "multGrupo": 1.0, "multCasco": 1.0, "multEscudo": 2.0, "forma": "círculo", "color": "#4aa8ff", "especialidad": "Doble daño a escudos y normal al casco" },
  "termica": { "nombre": "Térmica", "contra": "Casco a largo plazo", "estado": "sobrecalentado", "multDano": 0.85, "multGrupo": 1.1, "multCasco": 1.0, "multEscudo": 1.0, "forma": "rombo", "color": "#ff4b4b", "especialidad": "Ablanda el casco: cuanto más calor, más daño físico recibe" },
  "em": { "nombre": "EM", "contra": "Sistemas", "estado": "interferido", "multDano": 0.6, "multGrupo": 1.2, "multCasco": 0.0, "multEscudo": 0.0, "forma": "rayo", "color": "#b46bff", "especialidad": "No hace daño: debilita defensa, armas y regeneración; el escudo la repele" },
  "explosiva": { "nombre": "Explosiva", "contra": "Área", "estado": "marcado", "multDano": 1.1, "multGrupo": 1.5, "multCasco": 1.0, "multEscudo": 1.0, "forma": "estrella", "color": "#ffd93d", "especialidad": "Daño en área y marca: el siguiente impacto de otro tipo es crítico" }
 },
 "estados": {
  "brecha": { "nombre": "Brecha", "duracion": 4, "efecto": "El casco roto recibe +50 % de cinético y pierde blindaje", "visible": "grietas y chispas" },
  "escudoCaido": { "nombre": "Escudo caído", "duracion": 3, "efecto": "Ventana de 3 s sin escudo", "visible": "escudo apagado" },
  "sobrecalentado": { "nombre": "Sobrecalentado", "duracion": 5, "efecto": "Se acumula; al tope sus armas fallan y explota", "visible": "casco al rojo" },
  "interferido": { "nombre": "Interferido", "duracion": 5, "efecto": "Sus armas hacen −30 % de daño, recibe +15 % de daño, no regenera escudo y acumula sistemas hasta el apagón", "visible": "aro violeta" },
  "apagon": { "nombre": "Apagón", "duracion": 2, "efecto": "No dispara ni maniobra bien 2 s (jefes y capitanes, 1 s); lo causa acumular golpes de EM", "visible": "luces apagadas" },
  "marcado": { "nombre": "Marcado", "duracion": 4, "efecto": "El siguiente impacto de otro tipo es crítico", "visible": "retícula" }
 },
 "reacciones": [
  { "id": "fundido", "nombre": "Fundido", "a": "brecha", "b": "termica", "cargaA": "cinetica", "cargaB": "termica", "mult": 3.0, "efecto": "El casco roto se derrite: daño continuo ×3" },
  { "id": "impactoLimpio", "nombre": "Impacto limpio", "a": "escudoCaido", "b": "cinetica", "cargaA": "energia", "cargaB": "cinetica", "mult": 2.0, "efecto": "Crítico garantizado (crítico = ×2)" },
  { "id": "detonacion", "nombre": "Detonación", "a": "sobrecalentado", "b": "explosiva", "cargaA": "termica", "cargaB": "explosiva", "mult": 1.8, "efecto": "La explosión del enemigo se propaga a los vecinos" },
  { "id": "aQuemarropa", "nombre": "A quemarropa", "a": "interferido", "b": "cualquiera", "cargaA": "em", "cargaB": "cinetica", "mult": 2.0, "efecto": "+100 % mientras esté Interferido" },
  { "id": "dobleMarca", "nombre": "Doble marca", "a": "marcado", "b": "explosiva", "cargaA": "explosiva", "cargaB": "explosiva", "mult": 2.2, "efecto": "El crítico también aplica Brecha" },
  { "id": "cortocircuito", "nombre": "Cortocircuito", "a": "brecha", "b": "em", "cargaA": "cinetica", "cargaB": "em", "mult": 1.0, "duracionX": 2, "efecto": "Interferido dura el doble (alarga A quemarropa)" }
 ],
 "combos": {
  "ablandado": { "nombre": "Ablandado", "cargas": ["termica", "cinetica", "explosiva"], "porCalor": 0.005, "max": 0.5, "efecto": "Cada punto de calor suma 0,5 % de daño cinético y explosivo (tope +50 %)" },
  "sobrecargaLenta": { "nombre": "Sobrecarga lenta", "cargas": ["em", "termica"], "calor": 1.5, "sinEscudo": 8, "efecto": "Interferido: el calor sube ×1,5 más rápido; si le das al casco no regenera escudo durante 8 s" },
  "cortacircuitos": { "nombre": "Cortacircuitos", "cargas": ["energia", "em"], "escudoCaido": 6, "efecto": "EM sobre un escudo caído lo mantiene caído el doble (6 s)" },
  "plasma": { "nombre": "Plasma", "cargas": ["energia", "termica"], "calor": 6, "efecto": "La energía sobre un enemigo con calor le suma 6 de calor por impacto" },
  "pulsoExpansivo": { "nombre": "Pulso expansivo", "cargas": ["em", "explosiva"], "duracion": 3, "sistemas": 25, "efecto": "La explosión sobre un Interferido interfiere a los vecinos sin escudo" },
  "interferencia": { "nombre": "Interferencia", "cargas": ["em"], "sistemas": 25, "danoEnemigo": 0.7, "defensa": 0.15, "efecto": "Cada golpe de EM suma 25 de sistemas; a 100 llega el Apagón" },
  "laser": { "nombre": "Láser", "cargas": ["termica", "em"], "acumula": 1.5, "efecto": "El láser acumula calor y sistemas ×1,5" },
  "cazador": { "nombre": "Cazador", "portador": "lanzador", "mult": 1.2, "efecto": "El lanzador hace +20 % de daño a lo que se aleja de tu nave" },
  "perforaescudos": { "nombre": "Perforaescudos", "portador": "railgun", "cargas": ["cinetica"], "pasa": 0.5, "efecto": "La railgun cinética mete la mitad del daño en el casco aunque haya escudo" },
  "metrallaIncendiaria": { "nombre": "Metralla incendiaria", "portador": "flak", "cargas": ["termica"], "radio": 40, "calor": 2, "perdigon": 0.5, "efecto": "Cada perdigón térmico del flak calienta la mitad, pero calienta también a los enemigos de al lado" },
  "dronParasito": { "nombre": "Dron parásito", "portador": "drones", "cargas": ["em"], "duracion": 1, "efecto": "Un dron EM pegado a su presa la mantiene Interferida" }
 },
 "modificadores": {
  "cadena": { "nombre": "Cadena", "efecto": "Salta a otro enemigo", "mult": 1.3, "origen": "élites" },
  "perforante": { "nombre": "Perforante", "efecto": "Atraviesa", "mult": 1.2, "origen": "élites" },
  "vampirico": { "nombre": "Vampírico", "efecto": "Repara casco con el daño", "mult": 1.0, "origen": "élites" },
  "critico": { "nombre": "Crítico", "efecto": "+15 % de probabilidad de crítico", "mult": 1.15, "origen": "élites" },
  "rafaga": { "nombre": "Ráfaga", "efecto": "Tres disparos, más recarga", "mult": 1.2, "origen": "élites" },
  "sifon": { "nombre": "Sifón", "efecto": "Los enemigos muertos sueltan más chatarra", "mult": 1.0, "origen": "élites" }
 },
 "tamanos": { "S": 1.0, "M": 2.4, "L": 5.5 },
 "mejora": { "porNivel": 0.25, "maxNiveles": 5, "nota": "+25 % de daño por mejora de carta (provisional)" },
 "coincidencia": { "factor": 0.6, "nota": "Parte del tiempo en que los dos estados de una reacción coinciden sobre el mismo enemigo (provisional)" },
 "fusionMixta": { "mult": 1.4, "nota": "Una fusión ocupa una ranura y rinde lo de dos: premio +40 % (con +15 % casi nunca abatía más que una suelta)" },
 "fusiones": [
  { "id": "railgunMetralla", "nombre": "Railgun de metralla", "portador": "railgun", "carga": "explosiva", "tipo": "mixta", "nombreProvisional": false, "efecto": "Perfora y estalla" },
  { "id": "flakIncandescente", "nombre": "Flak incandescente", "portador": "flak", "carga": "termica", "tipo": "mixta", "calorPerdigon": 0.75, "nombreProvisional": false, "efecto": "Metralla recalentada: cada perdigón calienta la mitad más que el del flak térmico" },
  { "id": "misilEMP", "nombre": "Misil EMP", "portador": "lanzador", "carga": "em", "tipo": "mixta", "nombreProvisional": false, "efecto": "Apaga un enemigo" },
  { "id": "hazEnfocado", "nombre": "Haz enfocado", "portador": "laser", "carga": "termica", "tipo": "doble", "mult": 1.2, "calorMult": 2, "nombreProvisional": false, "efecto": "Sobrecalienta el doble de rápido" },
  { "id": "railgunGemela", "nombre": "Railgun gemela", "portador": "railgun", "carga": "cinetica", "tipo": "doble", "mult": 1.3, "balas": 2, "separacion": 10, "nombreProvisional": false, "efecto": "Dos proyectiles en paralelo" },
  { "id": "bateriaFlak", "nombre": "Batería de flak", "portador": "flak", "carga": "cinetica", "tipo": "doble", "mult": 1.25, "balas": 10, "nombreProvisional": false, "efecto": "Cono completo" },
  { "id": "canonIones", "nombre": "Cañón de iones", "portador": "railgun", "carga": "energia", "tipo": "mixta", "nombreProvisional": true, "efecto": "Perfora y deja sin escudo" },
  { "id": "misilRacimo", "nombre": "Misil de racimo", "portador": "lanzador", "carga": "explosiva", "tipo": "mixta", "nombreProvisional": true, "efecto": "Marca a todo un grupo" },
  { "id": "misilPerforador", "nombre": "Misil perforador", "portador": "lanzador", "carga": "cinetica", "tipo": "mixta", "nombreProvisional": true, "efecto": "Abre Brecha a distancia" },
  { "id": "dronesKamikaze", "nombre": "Drones kamikaze", "portador": "drones", "carga": "explosiva", "tipo": "mixta", "explosion": { "radio": 45, "dano": 0.5 }, "nombreProvisional": true, "efecto": "Los drones estallan al impactar" },
  { "id": "dronesParasito", "nombre": "Drones parásito", "portador": "drones", "carga": "em", "tipo": "mixta", "nombreProvisional": true, "efecto": "Se pegan al casco y lo apagan" },
  { "id": "tormentaDrones", "nombre": "Tormenta de drones", "portador": "drones", "carga": "cinetica", "tipo": "doble", "mult": 1.3, "nombreProvisional": true, "efecto": "Enjambre doble" },
  { "id": "enjambreMisiles", "nombre": "Enjambre de misiles", "portador": "lanzador", "carga": "explosiva", "tipo": "doble", "mult": 1.3, "nombreProvisional": true, "efecto": "Salva doble" }
 ],
 "modulosDefensa": {
  "escudo": { "nombre": "Escudo", "absorbe": "energía", "cae_ante": "cinético", "capacidad": 200, "regen": 15 },
  "blindaje": { "nombre": "Blindaje", "absorbe": "cinético", "cae_ante": "térmico", "capacidad": 260, "regen": 0 },
  "generadorEM": { "nombre": "Generador EM", "efecto": "Pulso que apaga lo cercano", "pulso": 3, "recarga": 12 },
  "interceptores": { "nombre": "Interceptores", "efecto": "Drones que derriban misiles", "derriba": 0.7 },
  "disipador": { "nombre": "Disipador", "efecto": "Vacía tu propio calor", "calorPorSeg": 20 }
 },
 "combosDefensa": [
  { "id": "escudoMetralla", "nombre": "Escudo de metralla", "a": "escudo", "b": "flak", "efecto": "Cada impacto que absorbe dispara metralla alrededor", "sirve": "Builds de embestida", "propuesta": false },
  { "id": "escudoTermico", "nombre": "Escudo térmico", "a": "escudo", "b": "laser", "efecto": "Refleja calor y Sobrecalienta a quien te pega de cerca", "sirve": "Contra enjambres", "propuesta": false },
  { "id": "misilesInterceptores", "nombre": "Misiles interceptores", "a": "lanzador", "b": "escudo", "efecto": "Los misiles derriban proyectiles enemigos", "sirve": "Contra misiles (Streamers)", "propuesta": false },
  { "id": "misilEMPdef", "nombre": "Misil EMP", "a": "lanzador", "b": "generadorEM", "efecto": "Apaga las armas de un enemigo 3 s (jefes, 1 s)", "sirve": "Anti-jefe", "propuesta": false },
  { "id": "burbuja", "nombre": "Burbuja", "a": "generadorEM", "b": "escudo", "efecto": "Mientras el escudo aguanta, nada alrededor dispara", "sirve": "Ventana para tragar naves", "propuesta": false },
  { "id": "cascoVivo", "nombre": "Casco vivo", "a": "blindaje", "b": "drones", "efecto": "Los drones reparan el blindaje entre oleadas", "sirve": "Expediciones largas", "propuesta": false },
  { "id": "sobrecargaControlada", "nombre": "Sobrecarga controlada", "a": "disipador", "b": "laser", "efecto": "Los láseres pasan su tope sin fallar 4 s", "sirve": "Builds láser", "propuesta": false },
  { "id": "ariete", "nombre": "Ariete", "a": "blindaje", "b": "cinetica", "efecto": "Embestir aplica Brecha sin coste de casco", "sirve": "Build Animales Locos", "propuesta": false },
  { "id": "escudoOrbital", "nombre": "Escudo orbital", "a": "escudo", "b": "drones", "efecto": "Los drones absorben impactos antes que el escudo", "sirve": "Builds de drones", "propuesta": true },
  { "id": "blindajeReactivo", "nombre": "Blindaje reactivo", "a": "blindaje", "b": "explosiva", "efecto": "Estalla al recibir un impacto fuerte", "sirve": "Contra embestidas", "propuesta": true },
  { "id": "cortinaFlak", "nombre": "Cortina de flak", "a": "interceptores", "b": "flak", "efecto": "Derriba misiles en cono", "sirve": "Contra enjambres de misiles", "propuesta": true },
  { "id": "defensaPuntual", "nombre": "Defensa puntual", "a": "interceptores", "b": "laser", "efecto": "El láser derriba proyectiles", "sirve": "Contra artillería", "propuesta": true },
  { "id": "enjambreAturdidor", "nombre": "Enjambre aturdidor", "a": "generadorEM", "b": "drones", "efecto": "Los drones llevan el pulso EM a distancia", "sirve": "Control de grupos", "propuesta": true },
  { "id": "escudoRefrigerado", "nombre": "Escudo refrigerado", "a": "disipador", "b": "escudo", "efecto": "El escudo regenera más rápido con poco calor", "sirve": "Builds de escudo", "propuesta": true },
  { "id": "radiador", "nombre": "Radiador", "a": "disipador", "b": "blindaje", "efecto": "El blindaje se repara al disipar", "sirve": "Contra térmico", "propuesta": true },
  { "id": "domo", "nombre": "Domo", "a": "interceptores", "b": "escudo", "efecto": "Un escudo pequeño sobre cada misil derribado", "sirve": "Resistencia a salvas", "propuesta": true }
 ],
 "combosDefensaNota": "El plan enumera 8 combinaciones (propuesta:false); las otras 8 (propuesta:true) completan las 16 del encargo y fueron aceptadas por Arkioner el 15-10-2026 (siguen con propuesta:true para saber su origen)."
};

;
// Fans of Nova · Variantes de armas y rarezas: cada portador tiene armas con nombre propio que se ofrecen en las cartas (y en la estación).
// Cuanto más rara, más fuerte y más difícil de encontrar. Cada variante multiplica la base del portador (datos-armas.js) sin tocar sus cifras.
// CIFRAS PROVISIONALES. dano/cad/alc multiplican; perf suma perforaciones (railgun, lanzador); n suma proyectiles (flak) o drones.
'use strict';
const NOVA_RAREZAS = {
  comun: { nombre: 'Común', peso: 1, color: '#9fb4d8', precio: 1 },
  rara: { nombre: 'Rara', peso: 0.45, color: '#4aa8ff', precio: 1.5 },
  epica: { nombre: 'Épica', peso: 0.18, color: '#b46bff', precio: 2.2 },
  legendaria: { nombre: 'Legendaria', peso: 0.06, color: '#ffb52e', precio: 3.5 }
};
const NOVA_RAREZAS_ORDEN = ['comun', 'rara', 'epica', 'legendaria'];
const NOVA_VARIANTES = [
  { id: 'carabinaRiel', portador: 'railgun', nombre: 'Carabina de riel', rareza: 'comun', dano: 0.8, cad: 1.35, efecto: 'Dispara más deprisa, pero pega menos' },
  { id: 'railgunPesado', portador: 'railgun', nombre: 'Railgun pesado', rareza: 'rara', dano: 1.45, cad: 0.85, alc: 1.1, efecto: 'Cada bala pega mucho más' },
  { id: 'lanzaRiel', portador: 'railgun', nombre: 'Lanza de riel', rareza: 'epica', dano: 1.2, alc: 1.25, perf: 3, efecto: 'Atraviesa a más enemigos y llega más lejos' },
  { id: 'railgunVacio', portador: 'railgun', nombre: 'Railgun del Vacío', rareza: 'legendaria', dano: 1.9, alc: 1.35, perf: 5, efecto: 'Una lanza de energía que perfora filas enteras' },
  { id: 'flakCalle', portador: 'flak', nombre: 'Flak de barrio', rareza: 'comun', dano: 0.9, n: 2, efecto: 'Dos perdigones más por salva' },
  { id: 'flakDispersion', portador: 'flak', nombre: 'Flak de dispersión', rareza: 'rara', dano: 0.85, n: 4, efecto: 'Cuatro perdigones más por salva' },
  { id: 'flakAsalto', portador: 'flak', nombre: 'Flak de asalto', rareza: 'epica', dano: 1.15, cad: 1.35, n: 2, efecto: 'Salvas más rápidas y más fuertes' },
  { id: 'flakTormenta', portador: 'flak', nombre: 'Flak tormenta', rareza: 'legendaria', dano: 1.1, cad: 1.2, n: 8, efecto: 'Una nube de metralla que limpia la pantalla' },
  { id: 'laserPulso', portador: 'laser', nombre: 'Láser de pulsos', rareza: 'comun', dano: 0.85, cad: 1.3, efecto: 'Pulsos rápidos y flojitos' },
  { id: 'laserPrecision', portador: 'laser', nombre: 'Láser de precisión', rareza: 'rara', dano: 1.35, alc: 1.2, efecto: 'Más daño y más alcance' },
  { id: 'laserPesado', portador: 'laser', nombre: 'Láser pesado', rareza: 'epica', dano: 1.8, cad: 0.7, alc: 1.15, efecto: 'Lento, pero cada haz quema' },
  { id: 'rayoSolar', portador: 'laser', nombre: 'Rayo solar', rareza: 'legendaria', dano: 1.6, cad: 1.25, alc: 1.3, efecto: 'Un haz de estrella rápido, fuerte y de largo alcance' },
  { id: 'miniMisiles', portador: 'lanzador', nombre: 'Minimisiles', rareza: 'comun', dano: 0.7, cad: 1.5, efecto: 'Muchos misiles pequeños' },
  { id: 'lanzamisiles', portador: 'lanzador', nombre: 'Lanzamisiles', rareza: 'rara', dano: 1.3, alc: 1.15, efecto: 'Misiles más grandes que llegan más lejos' },
  { id: 'torpedo', portador: 'lanzador', nombre: 'Torpedo', rareza: 'epica', dano: 2.0, cad: 0.6, perf: 1, efecto: 'Lento y devastador; atraviesa un enemigo' },
  { id: 'misilNuclear', portador: 'lanzador', nombre: 'Misil de cabeza nuclear', rareza: 'legendaria', dano: 2.6, cad: 0.7, alc: 1.2, perf: 2, efecto: 'El misil que borra al jefe' },
  { id: 'dronesEnjambre', portador: 'drones', nombre: 'Drones de enjambre', rareza: 'comun', dano: 0.8, n: 1, efecto: 'Un dron más, algo más flojos' },
  { id: 'dronesGuardian', portador: 'drones', nombre: 'Drones guardianes', rareza: 'rara', dano: 1.3, cad: 1.2, efecto: 'Pegan más y más a menudo' },
  { id: 'dronesReparador', portador: 'drones', nombre: 'Drones reparadores', rareza: 'rara', repara: true, efecto: 'No atacan: reparan tu casco cada pocos segundos' },
  { id: 'dronesCombate', portador: 'drones', nombre: 'Drones de combate', rareza: 'epica', dano: 1.2, n: 2, efecto: 'Dos drones más y con más mordisco' },
  { id: 'colmena', portador: 'drones', nombre: 'Colmena', rareza: 'legendaria', dano: 1.15, cad: 1.2, n: 4, efecto: 'Un enjambre de cuatro drones extra' }
];
const NV_VAR_ID = {};
for (const v of NOVA_VARIANTES) NV_VAR_ID[v.id] = v;
// Multiplicadores de la variante de un arma (1 / 0 si es la básica).
const NV_VAR_BASE = { dano: 1, cad: 1, alc: 1, perf: 0, n: 0, repara: false, rasgos: [] };
function nvVar(w) {
  const v = w && w.variante && NV_VAR_ID[w.variante];
  return v ? { dano: v.dano || 1, cad: v.cad || 1, alc: v.alc || 1, perf: v.perf || 0, n: v.n || 0, repara: !!v.repara, rasgos: v.rasgos || [] } : NV_VAR_BASE;
}

;
// Fans of Nova · Datos de cascos: plantilla de ranuras por facción (9 + Microblizz) y por rango 1-5, con tamaño S/M/L, tipos admitidos y arco por cara.
// PROVISIONAL (fase 0). JSON estricto a propósito: herramientas/nova/nova-balance.py lo lee de aquí. Abajo, novaPlantilla() saca las ranuras de una facción en un rango.
'use strict';
const NOVA_CASCOS = {
 "version": "provisional-0.1",
 "nota": "Plantillas PROVISIONALES de la fase 0 (PLAN-NOVA.md, «Afinidad arma-facción» y «Ranuras por cara»). Cada ranura se abre en el rango `desde`; `crece` dice a qué tamaño pasa en cada rango. JSON estricto para que herramientas/nova/nova-balance.py lo lea.",
 "caras": {
  "proa": { "arco": 90, "dano": 1.2, "nota": "Más daño, 90° al frente" },
  "babor": { "arco": 180, "dano": 1.0, "nota": "Lateral: 180° hacia su lado" },
  "estribor": { "arco": 180, "dano": 1.0, "nota": "Lateral: 180° hacia su lado" },
  "dorsal": { "arco": 360, "dano": 0.8, "nota": "Cobertura total, menos daño" },
  "popa": { "arco": 180, "dano": 0.9, "nota": "180° hacia atrás; las defensas van aquí por defecto" }
 },
 "tamanos": ["S", "M", "L"],
 "tipos": ["railgun", "flak", "laser", "lanzador", "drones", "defensa", "universal"],
 "reglas": "Una ranura acepta un arma de su tamaño o menor y del mismo tipo; universal acepta cualquier tipo pero el arma no sube de tamaño; defensa solo va en popa y dorsal; en la popa una ranura universal solo admite defensas. Multiplicadores de daño por cara (dano) provisionales.",
 "rangos": 5,
 "facciones": {
  "animales": {
   "nombre": "Animales Locos",
   "afinidad": "Cinético de corto alcance, embestida",
   "casco": "Ágil, proa fuerte",
   "jugable": true,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "S",
     "tipos": ["railgun", "flak"],
     "desde": 1,
     "crece": { "3": "M", "5": "L" }
    },
    {
     "cara": "babor",
     "tam": "S",
     "tipos": ["flak"],
     "desde": 2
    },
    {
     "cara": "estribor",
     "tam": "S",
     "tipos": ["flak"],
     "desde": 3
    },
    {
     "cara": "popa",
     "tam": "S",
     "tipos": ["defensa"],
     "desde": 4
    },
    {
     "cara": "dorsal",
     "tam": "M",
     "tipos": ["railgun", "flak", "defensa"],
     "desde": 5
    }
   ],
   "nota": "Proa que crece hasta L; el resto, ranuras de flak."
  },
  "nomuertos": {
   "nombre": "No-Muertos",
   "afinidad": "Drones y reparación (Renacer)",
   "casco": "Casco regenerativo",
   "jugable": true,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "S",
     "tipos": ["drones", "laser"],
     "desde": 1
    },
    {
     "cara": "dorsal",
     "tam": "S",
     "tipos": ["drones", "defensa"],
     "desde": 2,
     "crece": { "4": "M" }
    },
    {
     "cara": "babor",
     "tam": "S",
     "tipos": ["drones"],
     "desde": 3
    },
    {
     "cara": "estribor",
     "tam": "S",
     "tipos": ["drones"],
     "desde": 4
    },
    {
     "cara": "popa",
     "tam": "S",
     "tipos": ["defensa"],
     "desde": 5,
     "crece": { "5": "M" }
    }
   ],
   "nota": "Ranuras de drones; la popa lleva reparación."
  },
  "streamers": {
   "nombre": "Streamers",
   "afinidad": "Misiles en enjambre (Hype)",
   "casco": "Muchas ranuras S",
   "jugable": true,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "S",
     "tipos": ["lanzador"],
     "desde": 1
    },
    {
     "cara": "babor",
     "tam": "S",
     "tipos": ["lanzador"],
     "desde": 2
    },
    {
     "cara": "estribor",
     "tam": "S",
     "tipos": ["lanzador"],
     "desde": 3
    },
    {
     "cara": "dorsal",
     "tam": "S",
     "tipos": ["lanzador", "defensa"],
     "desde": 3
    },
    {
     "cara": "popa",
     "tam": "S",
     "tipos": ["defensa"],
     "desde": 4
    },
    {
     "cara": "dorsal",
     "tam": "S",
     "tipos": ["lanzador", "drones"],
     "desde": 5
    }
   ],
   "nota": "Una ranura más que el resto desde el rango 3: 1, 2, 4, 5, 6."
  },
  "heroes": {
   "nombre": "Héroes",
   "afinidad": "Energía pesada, crítico",
   "casco": "Equilibrado, ranura L dorsal",
   "jugable": true,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "S",
     "tipos": ["railgun", "laser"],
     "desde": 1
    },
    {
     "cara": "babor",
     "tam": "S",
     "tipos": ["railgun", "laser"],
     "desde": 2
    },
    {
     "cara": "estribor",
     "tam": "S",
     "tipos": ["railgun", "laser"],
     "desde": 3
    },
    {
     "cara": "dorsal",
     "tam": "M",
     "tipos": ["railgun", "laser", "defensa"],
     "desde": 4,
     "crece": { "5": "L" }
    },
    {
     "cara": "popa",
     "tam": "S",
     "tipos": ["defensa"],
     "desde": 5
    }
   ],
   "nota": "La dorsal pasa de M a L en el rango 5."
  },
  "ciber": {
   "nombre": "Ciberpunks",
   "afinidad": "Láser y escudos (Escudos)",
   "casco": "Escudo grande, casco fino",
   "jugable": true,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "S",
     "tipos": ["laser"],
     "desde": 1
    },
    {
     "cara": "popa",
     "tam": "M",
     "tipos": ["defensa"],
     "desde": 2,
     "crece": { "4": "L" }
    },
    {
     "cara": "babor",
     "tam": "S",
     "tipos": ["laser"],
     "desde": 3
    },
    {
     "cara": "estribor",
     "tam": "S",
     "tipos": ["laser"],
     "desde": 4
    },
    {
     "cara": "dorsal",
     "tam": "S",
     "tipos": ["laser", "defensa"],
     "desde": 5
    }
   ],
   "nota": "La popa de escudo es M desde el rango 2 y L desde el 4."
  },
  "memes": {
   "nombre": "Memes",
   "afinidad": "EM, aleatorio (RNG)",
   "casco": "Ranuras universales",
   "jugable": true,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "M",
     "tipos": ["universal"],
     "desde": 1
    },
    {
     "cara": "babor",
     "tam": "S",
     "tipos": ["universal"],
     "desde": 2
    },
    {
     "cara": "estribor",
     "tam": "S",
     "tipos": ["universal"],
     "desde": 3
    },
    {
     "cara": "dorsal",
     "tam": "S",
     "tipos": ["universal"],
     "desde": 4
    },
    {
     "cara": "popa",
     "tam": "S",
     "tipos": ["universal"],
     "desde": 5
    }
   ],
   "nota": "Todas universales: aceptan cualquier tipo, pero el arma no sube de tamaño."
  },
  "gamer": {
   "nombre": "Comunidad Gamer",
   "afinidad": "Railgun de precisión",
   "casco": "Torretas laterales",
   "jugable": true,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "S",
     "tipos": ["railgun"],
     "desde": 1
    },
    {
     "cara": "babor",
     "tam": "S",
     "tipos": ["railgun"],
     "desde": 2,
     "crece": { "4": "M" },
     "arco": 180
    },
    {
     "cara": "estribor",
     "tam": "S",
     "tipos": ["railgun"],
     "desde": 3,
     "crece": { "4": "M" },
     "arco": 180
    },
    {
     "cara": "popa",
     "tam": "S",
     "tipos": ["defensa"],
     "desde": 4
    },
    {
     "cara": "dorsal",
     "tam": "S",
     "tipos": ["railgun", "defensa"],
     "desde": 5
    }
   ],
   "nota": "Laterales con 180° de arco (torretas) y M desde el rango 4."
  },
  "olvidados": {
   "nombre": "Olvidados",
   "afinidad": "Flak y artillería retro",
   "casco": "Blindaje pesado",
   "jugable": true,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "M",
     "tipos": ["flak", "railgun"],
     "desde": 1,
     "crece": { "3": "L" }
    },
    {
     "cara": "dorsal",
     "tam": "L",
     "tipos": ["flak", "lanzador"],
     "desde": 2
    },
    {
     "cara": "popa",
     "tam": "M",
     "tipos": ["defensa"],
     "desde": 3,
     "crece": { "4": "L" }
    },
    {
     "cara": "dorsal",
     "tam": "L",
     "tipos": ["flak", "lanzador"],
     "desde": 5
    }
   ],
   "nota": "Pocas ranuras pero grandes: 1, 2, 3, 3, 4 (la última, una segunda dorsal)."
  },
  "pop": {
   "nombre": "Cultura Pop",
   "afinidad": "Apoyo, auras, combos",
   "casco": "Ranuras híbridas",
   "jugable": true,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "S",
     "tipos": ["railgun", "lanzador"],
     "desde": 1
    },
    {
     "cara": "babor",
     "tam": "S",
     "tipos": ["laser", "drones"],
     "desde": 2
    },
    {
     "cara": "estribor",
     "tam": "S",
     "tipos": ["flak", "lanzador"],
     "desde": 3
    },
    {
     "cara": "dorsal",
     "tam": "S",
     "tipos": ["drones", "laser", "defensa"],
     "desde": 4
    },
    {
     "cara": "popa",
     "tam": "S",
     "tipos": ["defensa"],
     "desde": 5
    }
   ],
   "nota": "Cada ranura admite dos o tres tipos."
  },
  "microblizz": {
   "nombre": "Microblizz / Phony",
   "afinidad": "De todo, por rango",
   "casco": "Jefes: estaciones que crecen como tú",
   "jugable": false,
   "ranuras": [
    {
     "cara": "proa",
     "tam": "M",
     "tipos": ["universal"],
     "desde": 1
    },
    {
     "cara": "babor",
     "tam": "M",
     "tipos": ["universal"],
     "desde": 1
    },
    {
     "cara": "estribor",
     "tam": "M",
     "tipos": ["universal"],
     "desde": 2
    },
    {
     "cara": "dorsal",
     "tam": "L",
     "tipos": ["universal"],
     "desde": 3
    },
    {
     "cara": "popa",
     "tam": "M",
     "tipos": ["universal"],
     "desde": 4,
     "crece": { "5": "L" }
    },
    {
     "cara": "dorsal",
     "tam": "L",
     "tipos": ["universal"],
     "desde": 5
    }
   ],
   "nota": "No es un casco de jugador: plantilla de los jefes, una ranura más que el jugador y todo universal."
  }
 }
};

// Las ranuras de una facción en un rango: [{ cara, tam, tipos, arco }]. `crece` cambia el tamaño al llegar a ciertos rangos.
function novaPlantilla(faccion, rango) {
  const f = NOVA_CASCOS.facciones[faccion];
  return f.ranuras.filter(r => r.desde <= rango).map(r => {
    let tam = r.tam;
    for (const k in (r.crece || {})) if (+k <= rango) tam = r.crece[k];
    return { cara: r.cara, tam, tipos: r.tipos, arco: r.arco || NOVA_CASCOS.caras[r.cara].arco };
  });
}

;
// Fans of Nova · Piezas de nave: medidas y anclajes estándar de las naves modulares (casco, alas, motor, escudo, armas).
// PROVISIONAL (fase 0). JSON estricto a propósito. Los anclajes de cada casco cuadran con las ranuras de datos-cascos.js (cara + número).
'use strict';
const NOVA_PIEZAS = {
 "version": "provisional-0.1",
 "nota": "Medidas y anclajes ESTÁNDAR de las naves modulares de Nova (idea de Arkioner, 15-10-2026): casco, alas, motor, escudo y armas son piezas separadas que se encajan en anclajes. Unidades de nave: 1 unidad = 2 px en los PNG exportados. Origen de la nave = centro del casco, eje y hacia abajo, proa en y negativa. JSON estricto: lo leen los bocetos y herramientas.",
 "pxPorUnidad": 2,
 "radioRanura": { "S": 8, "M": 11, "L": 14 },
 "radioTobera": { "S": 7, "M": 9, "L": 12 },
 "margenPlaca": 3,
 "largoMotor": 3,
 "motores": {
  "simple": { "toberas": 1, "nota": "Un motor central" },
  "doble": { "toberas": 2, "nota": "Dos motores, separados por el ancho de una tobera" },
  "triple": { "toberas": 3, "nota": "Tres motores: central y dos a los lados" }
 },
 "piezas": ["casco", "alas", "motor", "escudo", "arma"],
 "ordenDeCapas": ["llama", "alas", "motor", "casco", "escudo", "arma"],
 "convenio": "Cada anclaje de un casco es { x, y } en unidades de nave. Una pieza se coloca haciendo coincidir su pivote con el anclaje. Ranuras: id = cara + número (proa1, babor1, estribor1, dorsal1, dorsal2, popa1) y tamMax = el mayor tamaño que llegará a tener esa ranura (decide el tamaño de la placa de montaje). El motor se ancla por su borde superior; las alas, por la línea central a la altura de su raíz; el escudo, por su centro: una pompa que envuelve toda la nave (alas y toberas incluidas).",
 "cascos": {
  "caza": {
   "nombre": "Caza",
   "faccion": "animales",
   "motor": { "x": 0, "y": 84, "tamMax": "M" },
   "alas": { "x": 0, "y": -26 },
   "escudo": null,
   "ranuras": [
    { "id": "proa1", "cara": "proa", "x": 0, "y": -100, "tamMax": "L" },
    { "id": "babor1", "cara": "babor", "x": -58, "y": 50, "tamMax": "M" },
    { "id": "estribor1", "cara": "estribor", "x": 58, "y": 50, "tamMax": "M" },
    { "id": "dorsal1", "cara": "dorsal", "x": 0, "y": 4, "tamMax": "M" },
    { "id": "dorsal2", "cara": "dorsal", "x": 0, "y": -34, "tamMax": "L" },
    { "id": "popa1", "cara": "popa", "x": 0, "y": 66, "tamMax": "S" },
    { "id": "babor2", "cara": "babor", "x": -34, "y": -6, "tamMax": "L" },
    { "id": "estribor2", "cara": "estribor", "x": 34, "y": -6, "tamMax": "L" },
    { "id": "babor3", "cara": "babor", "x": -80, "y": 18, "tamMax": "L" },
    { "id": "estribor3", "cara": "estribor", "x": 80, "y": 18, "tamMax": "L" },
    { "id": "babor4", "cara": "babor", "x": -36, "y": 38, "tamMax": "L" },
    { "id": "estribor4", "cara": "estribor", "x": 36, "y": 38, "tamMax": "L" },
    { "id": "babor5", "cara": "babor", "x": -84, "y": 50, "tamMax": "L" },
    { "id": "estribor5", "cara": "estribor", "x": 84, "y": 50, "tamMax": "L" }
   ]
  },
  "crucero": {
   "nombre": "Crucero",
   "faccion": "ciber",
   "motor": { "x": 0, "y": 88, "tamMax": "M" },
   "alas": { "x": 0, "y": -50 },
   "escudo": { "x": 0, "y": -6, "rx": 134, "ry": 136 },
   "ranuras": [
    { "id": "proa1", "cara": "proa", "x": 0, "y": -96, "tamMax": "S" },
    { "id": "babor1", "cara": "babor", "x": -70, "y": 14, "tamMax": "S" },
    { "id": "estribor1", "cara": "estribor", "x": 70, "y": 14, "tamMax": "S" },
    { "id": "dorsal1", "cara": "dorsal", "x": 0, "y": 36, "tamMax": "S" },
    { "id": "dorsal2", "cara": "dorsal", "x": 0, "y": -34, "tamMax": "L" },
    { "id": "popa1", "cara": "popa", "x": 0, "y": 70, "tamMax": "L" },
    { "id": "babor2", "cara": "babor", "x": -40, "y": -24, "tamMax": "L" },
    { "id": "estribor2", "cara": "estribor", "x": 40, "y": -24, "tamMax": "L" },
    { "id": "babor3", "cara": "babor", "x": -96, "y": -2, "tamMax": "L" },
    { "id": "estribor3", "cara": "estribor", "x": 96, "y": -2, "tamMax": "L" },
    { "id": "babor4", "cara": "babor", "x": -96, "y": 34, "tamMax": "L" },
    { "id": "estribor4", "cara": "estribor", "x": 96, "y": 34, "tamMax": "L" },
    { "id": "babor5", "cara": "babor", "x": -44, "y": 52, "tamMax": "L" },
    { "id": "estribor5", "cara": "estribor", "x": 44, "y": 52, "tamMax": "L" }
   ]
  },
  "fragata": {
   "nombre": "Fragata",
   "faccion": "olvidados",
   "motor": { "x": 0, "y": 94, "tamMax": "L" },
   "alas": { "x": 0, "y": -30 },
   "escudo": null,
   "ranuras": [
    { "id": "proa1", "cara": "proa", "x": 0, "y": -84, "tamMax": "L" },
    { "id": "babor1", "cara": "babor", "x": -66, "y": 20, "tamMax": "L" },
    { "id": "estribor1", "cara": "estribor", "x": 66, "y": 20, "tamMax": "L" },
    { "id": "dorsal1", "cara": "dorsal", "x": 0, "y": 26, "tamMax": "L" },
    { "id": "dorsal2", "cara": "dorsal", "x": 0, "y": 58, "tamMax": "L" },
    { "id": "popa1", "cara": "popa", "x": 0, "y": 84, "tamMax": "L" },
    { "id": "babor2", "cara": "babor", "x": -38, "y": -24, "tamMax": "L" },
    { "id": "estribor2", "cara": "estribor", "x": 38, "y": -24, "tamMax": "L" },
    { "id": "babor3", "cara": "babor", "x": -92, "y": 0, "tamMax": "L" },
    { "id": "estribor3", "cara": "estribor", "x": 92, "y": 0, "tamMax": "L" },
    { "id": "babor4", "cara": "babor", "x": -98, "y": 40, "tamMax": "L" },
    { "id": "estribor4", "cara": "estribor", "x": 98, "y": 40, "tamMax": "L" },
    { "id": "babor5", "cara": "babor", "x": -40, "y": 58, "tamMax": "L" },
    { "id": "estribor5", "cara": "estribor", "x": 40, "y": 58, "tamMax": "L" }
   ]
  }
 }
};

;
// Fans of Nova · Datos de las pilas del modo 3D (flag nova-3d, ADR 255): cómo se saca el relieve de cada PNG según el TIPO de pieza.
// Los PNG de nave miden en unidades de nave (2 px de PNG = 1 unidad) y su parámetro se multiplica por f = P · escala de la nave (px de la pila por unidad);
// los enemigos, jefes, nidos y asteroides miden en fracciones de su tamaño en píxeles de la pila. JSON estricto: lo lee también la prueba de huella.
// vuelo = a qué altura flota cada cosa sobre su sombra: la nave, en unidades de mundo con la nave de rango 1 (crece con ella); las demás, como fracción de su radio.
// presupuesto = lo que se precocina (precocina-3d.js): mb = tope de memoria de los ángulos (mbAhorro con «Ahorro de batería»: en móviles modestos 150 MB no caben en la GPU), pixel = píxeles de pantalla por píxel del lienzo pequeño, rangosNave = cuántos rangos por delante de la nave se cocinan,
// ventana = rangos de enemigos respecto al tuyo (nvRangoRelativo llega a +8; si no cabe, el tope recorta primero los de más arriba y más lejos), pasos = tamaños por octava de cada tipo (2 = un tamaño cada 41 %), tolerancia = cuánto puede apartarse un tamaño cocinado del que hace falta (si más, se dibuja plano).
// z = altura del suelo de la pieza; min y max = grosor del borde y del centro; redondeo = a cuántos píxeles del borde llega el grosor máximo; abajo = cuánto cuelga por debajo de z (0 a 1);
// perfil = cómo sube el grosor desde el borde: «circulo» (por defecto, canto casi recto) o «lente» (sube despacio: canto fino y centro abombado; Arkioner 1-12: las naves grandes parecían losas).
'use strict';
const NOVA_PILAS = {
 "version": "1",
 "umbral": 110,
 "paso": 4,
 "piezas": {
  "alas": { "unidad": "nave", "z": 6, "min": 2, "max": 4.5, "redondeo": 10, "abajo": 0.5 },
  "motor": { "unidad": "nave", "z": 8, "min": 4, "max": 8, "redondeo": 6, "abajo": 0.8 },
  "casco": { "unidad": "nave", "z": 9, "min": 2, "max": 16, "redondeo": 24, "abajo": 0.7, "perfil": "lente" },
  "enemigo": { "unidad": "tamano", "z": 0.1, "min": 0.01, "max": 0.11, "redondeo": 0.3, "abajo": 0.8, "perfil": "lente" },
  "jefe": { "unidad": "tamano", "z": 0.1, "min": 0.01, "max": 0.12, "redondeo": 0.35, "abajo": 0.8, "perfil": "lente" },
  "nido": { "unidad": "tamano", "z": 0.1, "min": 0.03, "max": 0.14, "redondeo": 0.3, "abajo": 0.7 },
  "asteroide": { "unidad": "tamano", "z": 0.2, "min": 0.02, "max": 0.3, "redondeo": 0.42, "abajo": 0.6 }
 },
 "tipoEnemigo": { "asteroide": "asteroide", "jefe": "jefe", "nido": "nido", "defecto": "enemigo" },
 "vuelo": { "nave": 16, "enemigo": 0.6, "jefe": 0.5, "nido": 0.1, "asteroide": 0.13 },
 "presupuesto": { "mb": 150, "mbAhorro": 60, "pixel": 2, "rangosNave": 12, "ventana": [-4, 8], "pasos": { "rastrero": 4, "fusilero": 4, "sepulturero": 4, "capitan": 2, "nido": 2, "jefe": 2, "asteroide": 2 }, "tolerancia": 1.25 },
 "torreta": { "base": [123, 130, 200], "luz": "#7b82c8", "canon": [170, 176, 224], "largo": { "railgun": 2.2, "laser": 1.7, "flak": 1.4, "lanzador": 0.9 } }
};

;
// Fans of Nova · Datos de facciones: su nave y sus tres armas propias (diseño en docs/nova/facciones-y-armas.md).
// INSIGNIA: la lleva montada su nave desde el principio; solo existe en esa nave. SECRETA (legendaria): se desbloquea al pasarte la campaña con la facción
// y desde entonces sale en las cartas y la estación de todas tus partidas. ESPECIAL (rara, útil): se desbloquea al llegar a cierto rango con la facción.
// Las cargas respetan lo que admite cada portador (datos-armas.js) y no tocan la lógica de estados y combos: solo usan sus tipos.
// `rasgo` (o `rasgos`) es lo único que no es un multiplicador: lo aplica facciones.js. CIFRAS PROVISIONALES: se iteran jugando y con nova-balance.py.
// nave.anclajes[etapa][n] = [x, y] de las ranuras babor n / estribor n (x de estribor; babor es -x), o [id] para una del centro (proa1…), que con su arte propio quedaban fuera del casco, recolocadas por etapa.
// nave.base + nave.matiz: mientras llega el arte propio, la nave se dibuja con el casco de `base` teñido; con arte propio (ids «<facción>-casco…») se usa ese.
'use strict';
const NOVA_FACCIONES = {
  animales: {
    nave: { nombre: 'Caza', casco: 'caza', anclajes: { 6: { 1: [117, 112], 3: [142, 27], 5: [150, 86] } } },
    insignia: { id: 'lanzazanahorias', portador: 'lanzador', carga: 'explosiva', nombre: 'Lanzazanahorias', dano: 2, cad: 1.4, rasgo: { tipo: 'rabia', paso: 0.1, tope: 0.5, radio: 220 }, efecto: 'Rabia: pega un 10 % más por cada enemigo cerca, hasta un 50 %' },
    secreta: { id: 'zanahoriaAtomica', portador: 'lanzador', carga: 'explosiva', nombre: 'Zanahoria atómica', dano: 7, cad: 0.06, alc: 1.1, rasgo: { tipo: 'area', radio: 260, mult: 0.8 }, efecto: 'Una carga enorme cada 15 s que borra a los enemigos pequeños' },
    especial: { id: 'cuernosHierro', portador: 'railgun', carga: 'cinetica', nombre: 'Cuernos de hierro', dano: 1.3, perf: 3, efecto: 'Un railgun que atraviesa a cuatro enemigos', rango: 15 }
  },
  nomuertos: {
    nave: { nombre: 'Sepulcro', base: 'fragata', matiz: 135, anclajes: { 1: { 2: [22, -36], 3: [70, 0], 4: [78, 40] }, 2: { 1: [76, 42], 2: [24, -31], 3: [74, 22], 4: [90, 57] }, 3: { 2: [49, -10], 3: [105, 14], 4: [109, 42] }, 4: { 4: [129, 34] }, 5: { 3: [102, 16], 4: [143, 86] }, 6: { 3: [118, 2], 4: [163, 74] } }, brief: 'Casco morado oscuro con costillas de hueso, proa con calavera, alas de murciélago de hueso y brillo verde azulado.' },
    insignia: { id: 'segadoraAlmas', portador: 'drones', carga: 'energia', nombre: 'Segadora de almas', dano: 1.2, n: 1, rasgo: { tipo: 'robo', parte: 0.025 }, efecto: 'Sus drones te curan una parte del daño que hacen' },
    secreta: { id: 'coroAlmas', portador: 'drones', carga: 'energia', nombre: 'Coro de almas', dano: 0.8, n: 5, cad: 1.1, efecto: 'Un enjambre de ocho espectros que lo atraviesan todo' },
    especial: { id: 'dronesTumba', portador: 'drones', carga: 'cinetica', nombre: 'Drones de la tumba', dano: 1.15, n: 1, rasgo: { tipo: 'robo', parte: 0.03 }, efecto: 'Un dron más que cura un poco al golpear y derriba misiles', rango: 15 }
  },
  streamers: {
    nave: { nombre: 'Directo', base: 'caza', matiz: 245, anclajes: { 1: { 2: [18, -18], 3: [57, 30], 5: [72, 66] }, 2: { 3: [65, 34], 5: [94, 76] }, 3: { 3: [92, 7], 5: [97, 79] }, 4: { 3: [120, 5], 5: [110, 82] }, 5: { 3: [121, 49], 5: [147, 100] }, 6: { 5: [169, 72] } }, brief: 'Morado y rosa neón, luz roja «LIVE» en la proa, antenas parabólicas y vainas de cámara en las alas.' },
    insignia: { id: 'canonHype', portador: 'railgun', carga: 'explosiva', nombre: 'Cañón de Hype', dano: 1.4, rasgo: { tipo: 'hype', paso: 0.05, tope: 0.5 }, efecto: 'Dispara más rápido con cada baja seguida; se enfría si te hieren' },
    secreta: { id: 'hypeTrain', portador: 'flak', carga: 'explosiva', nombre: 'Hype train', dano: 0.9, n: 8, cad: 1.3, rasgo: { tipo: 'critico', prob: 0.35, mult: 2 }, efecto: 'Una tormenta de perdigones con críticos a menudo' },
    especial: { id: 'misilesSeguidores', portador: 'lanzador', carga: 'explosiva', nombre: 'Misiles de seguidores', dano: 0.8, cad: 1.5, n: 1, efecto: 'Dos misiles por salva y más a menudo, cada uno algo más flojo', rango: 15 }
  },
  heroes: {
    nave: { nombre: 'Templo', base: 'crucero', matiz: 185, anclajes: { 1: { 2: [49, -42], 3: [80, -14] }, 2: { 2: [34, -43], 3: [110, 18] }, 3: { 3: [125, 18] }, 4: { 2: [60, -54], 3: [128, -15] }, 5: { 3: [168, -23] }, 6: { 2: [62, -52] } }, brief: 'Dorado y azul real, columnas como motores, cresta alada de laurel; alas en forma de escudo.' },
    insignia: { id: 'rayoZeus', portador: 'laser', carga: 'energia', nombre: 'Rayo de Zeus', dano: 2.2, cad: 1, rasgos: [{ tipo: 'cadena', saltos: 2, mult: 0.5, radio: 240 }, { tipo: 'precision', cada: 5, mult: 2 }], efecto: 'Salta a dos enemigos más; cada quinto disparo es un crítico seguro' },
    secreta: { id: 'tormentaOlimpica', portador: 'laser', carga: 'energia', nombre: 'Tormenta olímpica', dano: 1.1, cad: 0.9, rasgo: { tipo: 'cadena', saltos: 3, mult: 0.7, radio: 99999 }, efecto: 'Cada rayo cae además sobre tres enemigos más, estén donde estén' },
    especial: { id: 'lanzaAlba', portador: 'railgun', carga: 'energia', nombre: 'Lanza del Alba', dano: 1.2, alc: 1.2, perf: 3, efecto: 'Una lanza de luz que llega lejos y atraviesa', rango: 15 }
  },
  ciber: {
    nave: { nombre: 'Crucero', casco: 'crucero', anclajes: { 6: { 1: [132, 44], 2: [80, -64], 3: [128, 20], 4: [181, 78] } } },
    insignia: { id: 'pulsoHackeo', portador: 'laser', carga: 'energia', nombre: 'Pulso de hackeo', dano: 2.2, cad: 1.7, alc: 0.85, rasgo: { tipo: 'hackeo', parte: 0.5 }, efecto: 'El primer pulso sobre un enemigo le quita la mitad del escudo' },
    secreta: { id: 'firewall', portador: 'drones', carga: 'cinetica', nombre: 'Firewall', dano: 1.2, n: 2, cad: 1.3, efecto: 'Drones cortafuegos que derriban misiles y pegan fuerte', },
    especial: { id: 'laserRed', portador: 'laser', carga: 'energia', nombre: 'Láser de red', dano: 1.1, cad: 1.3, alc: 1.2, efecto: 'Un láser rápido y de largo alcance', rango: 15 }
  },
  memes: {
    nave: { nombre: 'Troll', base: 'caza', matiz: 60, anclajes: { 1: { 3: [60, 18], 5: [72, 34] }, 2: { 3: [74, 32], 5: [97, 76] }, 3: { 3: [73, 19], 5: [92, 75] }, 4: { 5: [110, 82] }, 5: { 3: [128, 45], 5: [147, 100] }, 6: { 3: [152, 51], 5: [169, 112] } }, brief: 'Lima y amarillo, paneles desparejados y asimétricos, emblema de shiba, cabina con gafas de sol.' },
    insignia: { id: 'canonRNG', portador: 'flak', carga: 'cinetica', nombre: 'Cañón RNG', dano: 1.2, rasgo: { tipo: 'rng', prob: 0.1, mult: 5 }, efecto: 'Cada salva sale con una carga al azar; a veces es un meme crítico ×5' },
    secreta: { id: 'memeLegendario', portador: 'railgun', carga: 'energia', nombre: 'Meme legendario', dano: 1.2, rasgo: { tipo: 'azar', min: 0.3, max: 5 }, efecto: 'Cada disparo pega entre muy poco y muchísimo' },
    especial: { id: 'cajaSorpresa', portador: 'flak', carga: 'termica', nombre: 'Caja sorpresa', dano: 1, n: 3, rasgo: { tipo: 'azar', min: 0.7, max: 1.6 }, efecto: 'Una flak con más perdigones y daño variable', rango: 15 }
  },
  gamer: {
    nave: { nombre: 'Setup', base: 'fragata', matiz: 110, anclajes: { 1: { 3: [72, 0], 4: [86, 24] }, 2: { 1: [76, 42], 3: [69, 18], 4: [90, 57] }, 3: { 2: [49, -10], 3: [102, -10], 4: [109, 42] }, 4: { 3: [126, -16], 4: [124, 68] }, 5: { 2: [45, -24], 3: [121, 12], 4: [145, 72] }, 6: { 3: [148, 0], 4: [169, 88], 'proa1': [0, -171] } }, brief: 'Verde y negro, paneles de teclado, tiras LED RGB en las alas, torretas laterales.' },
    insignia: { id: 'francotirador', portador: 'railgun', carga: 'cinetica', nombre: 'Francotirador', dano: 1.1, cad: 1, alc: 1.4, perf: 4, rasgo: { tipo: 'lejano', mult: 1.5 }, efecto: 'Cuanto más lejos el blanco, más daño: hasta un 150 % más' },
    secreta: { id: 'aimbot', portador: 'lanzador', carga: 'cinetica', nombre: 'Aimbot', dano: 0.9, cad: 1.4, n: 2, perf: 2, efecto: 'Una salva de tres proyectiles guiados que no fallan', },
    especial: { id: 'rifleMarca', portador: 'railgun', carga: 'cinetica', nombre: 'Rifle de marca', dano: 1.25, alc: 1.4, efecto: 'Un railgun de alcance enorme', rango: 15 }
  },
  olvidados: {
    nave: { nombre: 'Fragata', casco: 'fragata', anclajes: { 6: { 3: [165, 6], 4: [195, 94] } } },
    insignia: { id: 'canonNostalgico', portador: 'flak', carga: 'explosiva', nombre: 'Cañón nostálgico', dano: 1.3, n: 2, cad: 0.8, rasgo: { tipo: 'nostalgia', porRango: 0.01 }, efecto: 'Un +1 % de daño por cada rango que tengas' },
    secreta: { id: 'titanBeta', portador: 'lanzador', carga: 'explosiva', nombre: 'Titán beta', dano: 4.5, cad: 0.2, perf: 1, rasgo: { tipo: 'area', radio: 190, mult: 0.9 }, efecto: 'Un obús enorme y lento con una onda expansiva gigante' },
    especial: { id: 'morteroOxidado', portador: 'lanzador', carga: 'termica', nombre: 'Mortero oxidado', dano: 1.5, cad: 0.7, alc: 1.1, efecto: 'Lento, pero cada obús deja al enemigo ardiendo', rango: 15 }
  },
  pop: {
    nave: { nombre: 'Estreno', base: 'crucero', matiz: 110, anclajes: { 1: { 2: [24, -36], 3: [105, 16] }, 2: { 2: [34, -11], 3: [110, 18] }, 4: { 3: [132, -19] }, 5: { 2: [50, -38], 3: [152, 9] }, 6: { 2: [80, -24], 3: [174, 2] } }, brief: 'Rosa y blanco, rayas de claqueta en las alas, focos en la proa, proa de megáfono.' },
    insignia: { id: 'secuela', portador: 'laser', carga: 'termica', nombre: 'Secuela', dano: 1.7, rasgo: { tipo: 'secuela', espera: 0.4, mult: 1.5 }, efecto: 'Cada disparo se repite como secuela con un 50 % más de daño' },
    secreta: { id: 'spoiler', portador: 'laser', carga: 'termica', nombre: 'Spoiler', dano: 1.3, cad: 1.1, rasgo: { tipo: 'jefe', mult: 2 }, efecto: 'Revela el punto débil de los jefes: el doble de daño contra ellos' },
    especial: { id: 'canonConfeti', portador: 'flak', carga: 'termica', nombre: 'Cañón de confeti', dano: 0.9, n: 5, efecto: 'Una nube de perdigones que calienta a todo el grupo', rango: 15 }
  }
};

;
// Fans of Nova · Clases de nave: cada 10 rangos la nave evoluciona (caza → corbeta → destructor → acorazado) y cambia de forma, no solo de tamaño.
// Si existe el arte propio de una clase (ids «<casco>-casco-c2», «<casco>-alas-c2»… en arte/piezas.json) se usa; si no, se compone con piezas del casco base (alas más anchas y góndolas).
'use strict';
const NV_ETAPAS = [   // rango desde el que la nave es de esa clase (dato de diseño: cambiar aquí mueve todo)
  { desde: 1, nombre: 'Caza' }, { desde: 10, nombre: 'Corbeta' }, { desde: 20, nombre: 'Fragata' }, { desde: 30, nombre: 'Crucero pesado' }, { desde: 40, nombre: 'Acorazado' },
  { desde: 50, nombre: 'Nave jefe', jefe: true }   // la última solo si has ganado la campaña con la facción de esa nave (nvJefeLibre)
];
// Clase del rango; sin casco, la de la nave de la partida en curso.
function nvClase(rango, casco) {
  casco = casco || (NVP.S && NVP.S.casco);
  const tope = NV_ETAPAS.length - (casco && nvJefeLibre(casco) ? 1 : 2);
  let k = 0; while (k < tope && rango >= NV_ETAPAS[k + 1].desde) k++; return k;
}
// La nave jefe de un casco: con su arte y la campaña ganada con la facción a la que pertenece.
function nvJefeLibre(casco) {
  if (!NVP.camp || !NVA.meta[casco + '-casco-c6'] || typeof NOVA_FACCIONES === 'undefined') return false;
  for (const f in NOVA_FACCIONES) if ((NOVA_FACCIONES[f].nave.casco || f) === casco) return !!(NVP.camp.fac && NVP.camp.fac[f] && NVP.camp.fac[f].campana);
  return false;
}
function nvRangoClase(k) { return NV_ETAPAS[k].desde; }
// Rango con el que empiezas a desplegar (la campaña podrá subirlo); el menú de naves enseña la nave de ese nivel.
function nvRangoInicial() { return NVP.camp ? 1 + nvNivelCapital('academia') : 1; }
// Casco con los anclajes de la clase del rango: el arte de cada clase es más grande, así que ranuras, alas y motor se recolocan a escala (y = proporcional a lo largo del casco, x = según la envergadura de las alas).
const NV_H_CACHE = {};
function nvHull(casco, rango) {
  const B = NOVA_PIEZAS.cascos[casco], k = nvClase(rango, casco), m = NVA.meta;
  if (k && !m[casco + '-casco-c' + (k + 1)]) return B;
  const clave = casco + k; if (NV_H_CACHE[clave]) return NV_H_CACHE[clave];
  let H = B;
  if (k) {
    const h1 = m[casco + '-casco'], hk = m[casco + '-casco-c' + (k + 1)], w1 = m[casco + '-alas'], wk = m[casco + '-alas-c' + (k + 1)];
    const top1 = -h1.pivote[1] / 2, lon1 = h1.alto / 2, topk = -hk.pivote[1] / 2, lonk = hk.alto / 2, sx = wk.ancho / w1.ancho;
    const fy = y => topk + (y - top1) / lon1 * lonk, fx = x => x * sx;
    H = Object.assign({}, B, { alas: { x: 0, y: fy(B.alas.y) }, motor: Object.assign({}, B.motor, { y: B.motor.y + (hk.alto - hk.pivote[1]) / 2 - (h1.alto - h1.pivote[1]) / 2 }),
      ranuras: B.ranuras.map(r => Object.assign({}, r, { x: fx(r.x), y: fy(r.y) })), escudo: B.escudo && Object.assign({}, B.escudo, { y: fy(B.escudo.y), rx: B.escudo.rx * sx, ry: B.escudo.ry * lonk / lon1 }) });
  }
  const A = B.anclajes && B.anclajes[k + 1];   // naves de facción: ranuras laterales recolocadas por etapa donde su arte no llega
  if (A) H = Object.assign({}, H, { ranuras: H.ranuras.map(r => { const p = A[r.id.replace(/^(babor|estribor)/, '')]; return p ? Object.assign({}, r, { x: r.id[0] === 'b' ? -p[0] : p[0], y: p[1] }) : r; }) });
  return NV_H_CACHE[clave] = H;
}
// Pieza de la clase k si hay arte propio; si no, la del casco base.
function nvPz(c, id, k, ax, ay) { nvPieza(c, k && NVA.meta[id + '-c' + (k + 1)] ? id + '-c' + (k + 1) : id, ax, ay); }
// Una capa del cuerpo: 'alas' (lo que va detrás del motor) o 'casco' (lo de delante).
function nvCuerpo(c, casco, k, capa) {
  const H = nvHull(casco, nvRangoClase(k)), propio = k && NVA.meta[casco + '-casco-c' + (k + 1)] && nvArteClaseLista(casco, k), kp = propio ? k : 0;   // sin su arte aún (arte.js), el compuesto del casco base
  if (capa === 'alas') {
    if (k && !propio) for (let j = k; j >= 1; j--) {   // alas cada vez más anchas, una capa por clase
      c.save(); c.translate(H.alas.x, H.alas.y + 6 * j); c.scale(1 + 0.16 * j, 1 + 0.05 * j); nvPieza(c, casco + '-alas', 0, 0); c.restore();
    }
    nvPz(c, casco + '-alas', kp, H.alas.x, H.alas.y);
    return;
  }
  if (k && !propio) {   // góndolas laterales: dos desde el destructor, cuatro en el acorazado
    const m = NVA.meta[casco + '-alas'], xs = [];
    if (k >= 2) xs.push([0.34, 0.5, 38]);
    if (k >= 3) xs.push([0.5, 0.42, 70]);
    for (const [fx, esc, dy] of xs) for (const s of [-1, 1]) {
      c.save(); c.translate(s * (m ? m.ancho / 2 : 200) * fx, H.alas.y + dy); c.scale(esc, esc); nvPieza(c, casco + '-casco', 0, 0); c.restore();
    }
  }
  nvPz(c, casco + '-casco', kp, 0, 0);
}
// Semienvergadura de la nave según su clase (el hitbox sale de ella).
function nvRAncho(casco, rango) { const k = nvClase(rango, casco), m = NVA.meta[casco + '-alas' + (k && NVA.meta[casco + '-alas-c' + (k + 1)] ? '-c' + (k + 1) : '')]; return m ? m.ancho / 2 : 200; }

;
// Fans of Nova · Datos de tripulación: las 5 facetas, qué ROLES de la serie encajan en cada una y los 9 capitanes con pasiva y pega (PLAN-NOVA.md, «Pilotos» y «Tripulación»).
// PROVISIONAL (fase 0). JSON estricto a propósito: herramientas/nova/nova-balance.py lo lee y lo comprueba contra core/js/serie.
'use strict';
const NOVA_TRIPULACION = {
 "version": "provisional-0.1",
 "nota": "Tripulación PROVISIONAL de la fase 0 (PLAN-NOVA.md, «Pilotos» y «Tripulación»). Las claves de capitán y los roles son los de core/js/serie. JSON estricto: herramientas/nova/nova-balance.py lo lee y comprueba los roles contra core.",
 "asientos": { "capitan": 1, "oficiales": 2, "cuartoAsiento": "por decidir (nivel de campaña, según pruebas)" },
 "facetas": {
  "fuego": {
   "nombre": "Potencia de fuego",
   "mejora": "Daño, crítico y cadencia de las armas",
   "roles": ["ranged", "assassin", "buster"]
  },
  "defensa": {
   "nombre": "Defensa",
   "mejora": "Casco, blindaje y escudos",
   "roles": ["tank"]
  },
  "ingenieria": {
   "nombre": "Ingeniería / Reparación",
   "mejora": "Reparación en combate, disipación, vampirismo",
   "roles": ["support"]
  },
  "tacticas": {
   "nombre": "Tácticas",
   "mejora": "La habilidad activa y las pasivas de la serie (CATALOGO.ab)",
   "roles": ["spell"],
   "lideres": true
  },
  "navegacion": {
   "nombre": "Navegación / Logística",
   "mejora": "Velocidad, radio de absorción de chatarra, sensores y producción idle de la flota",
   "roles": ["swarm"],
   "propuestaNueva": true
  }
 },
 "sinFaceta": {
  "roles": ["control"],
  "nota": "El rol `control` (HackerKid, Medusa, Banshee, Spoiler) no aparece en el plan: por decidir. Mientras, sirve en la flota idle."
 },
 "rolesSerie": ["tank", "swarm", "buster", "assassin", "support", "ranged", "spell", "control"],
 "capitanes": [
  {
   "id": "bunny",
   "nombre": "CrazyBunny",
   "faccion": "animales",
   "pasivaSerie": "Rabia",
   "ventaja": "+10 % de daño por enemigo a menos de 2 casillas, hasta +50 %",
   "ventajaFx": { "danoPorEnemigo": 0.1, "radioCasillas": 2, "tope": 0.5 },
   "pega": "Las armas de largo alcance −20 %",
   "pegaFx": { "largoAlcance": -0.2 }
  },
  {
   "id": "necrolord",
   "nombre": "NecroLord",
   "faccion": "nomuertos",
   "pasivaSerie": "Renacer",
   "ventaja": "Revives una vez por partida con la mitad de casco",
   "ventajaFx": { "revives": 1, "cascoAlRevivir": 0.5 },
   "pega": "Los drones cuestan el doble",
   "pegaFx": { "costeDrones": 2.0 }
  },
  {
   "id": "twitchking",
   "nombre": "TwitchKing",
   "faccion": "streamers",
   "pasivaSerie": "Hype",
   "ventaja": "Cada muerte en 2 s seguidas +5 % de cadencia, hasta +50 %",
   "ventajaFx": { "cadenciaPorMuerte": 0.05, "ventanaSeg": 2, "tope": 0.5 },
   "pega": "El hype se pierde al recibir daño",
   "pegaFx": { "pierdeAlRecibirDano": true }
  },
  {
   "id": "epicchampion",
   "nombre": "EpicChampion",
   "faccion": "heroes",
   "pasivaSerie": "Experiencia",
   "ventaja": "Subes de rango un 20 % antes",
   "ventajaFx": { "rangoAntes": 0.2 },
   "pega": "Las cartas de rango no dan reroll",
   "pegaFx": { "rerollPorRango": 0 }
  },
  {
   "id": "cybermarine",
   "nombre": "CyberMarine",
   "faccion": "ciber",
   "pasivaSerie": "Escudos",
   "ventaja": "Escudo +50 % y se regenera en combate",
   "ventajaFx": { "escudo": 0.5, "regeneraEnCombate": true },
   "pega": "Blindaje −30 %",
   "pegaFx": { "blindaje": -0.3 }
  },
  {
   "id": "memelord",
   "nombre": "MemeLord",
   "faccion": "memes",
   "pasivaSerie": "RNG",
   "ventaja": "Cada carta tiene un 25 % de salir de rareza superior",
   "ventajaFx": { "rarezaSuperior": 0.25 },
   "pega": "Cada carta tiene un 10 % de ser basura",
   "pegaFx": { "basura": 0.1 }
  },
  {
   "id": "vikingo",
   "nombre": "Vikingo",
   "faccion": "olvidados",
   "pasivaSerie": "Nostalgia",
   "ventaja": "Las armas L pegan +25 %",
   "ventajaFx": { "danoL": 0.25 },
   "pega": "Las armas S pegan −30 %",
   "pegaFx": { "danoS": -0.3 }
  },
  {
   "id": "progamer",
   "nombre": "ProGamer",
   "faccion": "gamer",
   "pasivaSerie": "Juego limpio",
   "ventaja": "Ni bonus ni pega: cifras base. Como única ventaja, ve la tendencia del pool y las probabilidades reales",
   "ventajaFx": { "veTendenciaPool": true, "veProbabilidades": true },
   "pega": "Ninguna",
   "pegaFx": {  }
  },
  {
   "id": "directora",
   "nombre": "La Directora",
   "faccion": "pop",
   "pasivaSerie": "Auras",
   "ventaja": "Empiezas con un aura al azar y ganas otra cada vez que tu nave evoluciona",
   "ventajaFx": { "auras": true },
   "pega": "Cada aura trae también su penalización",
   "pegaFx": { "auras": true }
  }
 ],
 "aurasDirectora": [
  {
   "id": "taquillazo",
   "nombre": "Taquillazo",
   "bono": "+20 % de daño explosivo",
   "bonoFx": { "danoExplosivo": 0.2 },
   "penalizacion": "−15 % de escudo",
   "penalizacionFx": { "escudo": -0.15 },
   "propuesta": false
  },
  {
   "id": "remake",
   "nombre": "Remake",
   "bono": "Las fusiones salen el doble",
   "bonoFx": { "pesoFusion": 2 },
   "penalizacion": "El pool se inclina menos",
   "penalizacionFx": { "inclinacionPool": -0.5 },
   "propuesta": false
  },
  {
   "id": "secuela",
   "nombre": "Secuela",
   "bono": "+15 % de cadencia",
   "bonoFx": { "cadencia": 0.15 },
   "penalizacion": "−15 % de casco",
   "penalizacionFx": { "casco": -0.15 },
   "propuesta": true
  },
  {
   "id": "crossover",
   "nombre": "Crossover",
   "bono": "+20 % a las fusiones de portador y carga distintos",
   "bonoFx": { "danoFusionMixta": 0.2 },
   "penalizacion": "−20 % a las fusiones de mismo tipo",
   "penalizacionFx": { "danoFusionDoble": -0.2 },
   "propuesta": true
  },
  {
   "id": "cameo",
   "nombre": "Cameo",
   "bono": "Un reroll más por rango",
   "bonoFx": { "rerollPorRango": 1 },
   "penalizacion": "−10 % de chatarra absorbida",
   "penalizacionFx": { "chatarra": -0.1 },
   "propuesta": true
  }
 ],
 "aurasNota": "El plan da 2 auras (Taquillazo y Remake, propuesta:false). Las otras 3 (propuesta:true) completan las 5 y están por confirmar: el encargo pedía al menos 4."
};

;
// Fans of Nova · Datos de la habilidad activa: una por facción (la de tu campaña; en el simulador, la del casco). Las reglas de la recarga
// están en dominio/habilidad.js (NV.Habilidad) y lo que hace cada una en la partida, en habilidad.js. Diseño: docs/nova/habilidad-activa.md.
// Cifras de partida: se ajustan con herramientas/nova/nova-balance.py y la partida automática. dura: segundos que actúa; recarga: segundos
// hasta poder usarla otra vez (cuentan desde que se usa).
'use strict';
const NOVA_HABILIDADES = {
 "rango": 2,
 "facciones": {
  "animales":  { "id": "estampida", "nombre": "Estampida", "recarga": 35, "dura": 1.5, "vel": 2.2, "dano": 3, "txt": "Embestida: los golpes no te dañan y dañas a lo que tocas" },
  "nomuertos": { "id": "legion", "nombre": "Legión", "recarga": 40, "dura": 8, "espiritus": 3, "cada": 0.5, "alcance": 420, "dano": 0.8, "txt": "Tres espíritus de los caídos luchan a tu lado" },
  "streamers": { "id": "directo", "nombre": "Directo", "recarga": 35, "dura": 4, "radio": 520, "tira": 240, "apagon": 0.2, "txt": "Atrae a los enemigos cercanos, que no disparan mientras dura, y tu hype no se pierde" },
  "heroes":    { "id": "gesta", "nombre": "Gesta", "recarga": 45, "dura": 6, "txt": "Subes un rango durante unos segundos" },
  "ciber":     { "id": "plasma", "nombre": "Escudo de plasma", "recarga": 35, "dura": 2.5, "radio": 380, "apagon": 2, "txt": "Escudo total y, al acabar, un pulso que apaga lo cercano" },
  "memes":     { "id": "tirada", "nombre": "Tirada", "recarga": 30, "opciones": ["estampida", "gesta", "plasma", "concierto"], "txt": "Una de cuatro habilidades al azar, todas útiles" },
  "gamer":     { "id": "bullettime", "nombre": "Bullet time", "recarga": 40, "dura": 3, "lento": 0.35, "txt": "Todo va a cámara lenta menos tus armas" },
  "olvidados": { "id": "radar", "nombre": "Fuera del radar", "recarga": 40, "dura": 4, "txt": "Nadie te apunta durante unos segundos" },
  "pop":       { "id": "concierto", "nombre": "Concierto", "recarga": 35, "dura": 1.5, "radio": 420, "empuje": 700, "txt": "Una onda que empuja y aturde a todo lo que te rodea" }
 }
};

;
// Fans of Nova · Datos de la primera misión guiada: los pasos (frase y suceso de la partida que lo completa) y lo que la hace fácil.
// El guion lo lleva NV.Guion (dominio/guion.js) y lo enseña guion.js. Diseño: docs/nova/primera-mision.md.
// cuanto: cuántas veces (o segundos, en «mueve») hace falta el suceso; espera: segundos tras los que el paso se da por hecho aunque no
// pase (los que dependen de la suerte de las cartas o de las cargas que lleves).
'use strict';
const NOVA_GUION = {
 "pasos": [
  { "id": "mueve", "suceso": "mueve", "cuanto": 1.5, "txt": "Arrastra el dedo para moverte (en el ordenador, las flechas o WASD)." },
  { "id": "baja", "suceso": "baja", "txt": "Tus armas disparan solas: acércate a un enemigo." },
  { "id": "chatarra", "suceso": "chatarra", "cuanto": 3, "txt": "Pasa por encima de los restos para comértelos y crecer." },
  { "id": "carta", "suceso": "carta", "txt": "Sigue comiendo restos: al subir de rango eliges una carta, una mejora para esta misión." },
  { "id": "habilidad", "suceso": "habilidad", "espera": 30, "txt": "Ya tienes tu habilidad activa: toca el botón redondo de abajo a la derecha." },
  { "id": "fusion", "suceso": "fusion", "espera": 75, "txt": "Cuando dos armas encajan sale una carta de fusión: elígela y mira lo que pasa al juntarlas." },
  { "id": "combo", "suceso": "combo", "espera": 60, "txt": "Dos cargas distintas sobre el mismo enemigo hacen un combo." },
  { "id": "jefe", "suceso": "victoria", "txt": "¡Llega el jefe! Derrótalo y el sector es tuyo." }
 ],
 "jefeEn": 300,
 "jefeVida": 0.35
};

;
// Fans of Nova · Datos de la flota que trabaja mientras no juegas: tope de la bodega, trabajos, lo que rinde cada tipo de sector y las
// mejoras. Las reglas están en dominio/flota.js (NV.Flota). Diseño: docs/nova/idle-flota.md (29-10-2026, elegido entero el 02-11-2026)
// con la bodega de 12 h (Arkioner, 02-11-2026). Calibración: 8 h con 3 naves de nivel 1 en sectores normales ≈ 60 % de una misión ganada.
'use strict';
const NOVA_FLOTA = {
 "topeHoras": 12,
 "naves": [3, 6, 9],
 "nivel": { "max": 10, "base": 30, "paso": 20 },
 "recluta": { "base": 60, "paso": 40 },
 "trabajos": {
  "minar":     { "produce": "aleacion", "ritmo": 4, "sectores": { "cinturon": 1.5, "pecio": 0.8 } },
  "patrullar": { "produce": null, "bloqueado": true },
  "escoltar":  { "produce": null, "bloqueado": true }
 },
 "mejoras": {
  "bodega":    { "max": 3, "horas": 2, "coste": [120, 240, 400] },
  "velocidad": { "max": 5, "parte": 0.1, "coste": [80, 140, 200, 280, 360] },
  "naves":     { "max": 2, "coste": [250, 600] }
 }
};

;
// Fans of Nova · Datos de los consejos de la pantalla de carga de la misión (uno por misión, rotando). Texto en español; su inglés, en idioma/en-14.js.
// `CAMARA` solo sale si el aparato da para el 3D (flag nova-3d): enseña el botón CÁMARA.
'use strict';
const NOVA_CONSEJOS = {
  "generales": [
    "Pasa por encima de los restos para comértelos: tu nave crece y nadie te pide que hagas dieta.",
    "Dos cargas distintas sobre el mismo enemigo hacen un combo. Mezclar vale, y no hace falta receta.",
    "Cuando dos armas encajan sale una carta de fusión: elígela y mira qué pasa. Spoiler: más pum.",
    "Las estaciones reparan el casco y cambian armas. El mecánico no pregunta cómo te hiciste eso.",
    "El botón redondo de abajo a la derecha es tu habilidad. Usarla a tiempo es media victoria.",
    "En el minimapa, las estaciones van en azul, los nidos en rojo y los capitanes en rosa. El Rey, en dorado, que es muy suyo.",
    "Un nido sin matar es una fábrica de problemas con alquiler gratis. Acaba con él pronto.",
    "Subir de rango no te cura: no te metas en un nido con medio casco por la emoción.",
    "Arrastra el dedo para moverte: tus armas disparan solas. Tú pon la cara de piloto."
  ],
  "camara": [
    "El botón CÁMARA pasa de la vista de arriba a la fija y a la de cola en plena misión. Si te mareas, vuelves a la 2D y aquí no ha pasado nada."
  ]
};

;
// Fans of Nova · Iconos de armas, módulos, capitanes y oficiales, dibujados en código (contorno grueso y colores de core).
// Provisionales: cuando lleguen los de arte final (docs/nova/encargo-iconos.md) se cargan como PNG y estos quedan de reserva.
'use strict';
const NV_TINTA = '#1a0f2e';
// Cada dibujo ocupa un cuadro de 64×64; `col` es el color de acento (la carga del arma, la facción...).
const NV_ICONOS = {
  arma: {
    railgun: (c, col) => { nvIcPoli(c, [[10, 40], [44, 12], [50, 18], [16, 46]], '#aab0e0'); nvIcPoli(c, [[20, 50], [54, 22], [58, 28], [26, 56]], '#7b82c8'); nvIcCirculo(c, 53, 15, 6, col); },
    flak: (c, col) => { for (const a of [-0.5, 0, 0.5]) { c.save(); c.translate(32, 54); c.rotate(a); nvIcRect(c, -5, -34, 10, 34, '#aab0e0'); nvIcCirculo(c, 0, -36, 4, col); c.restore(); } nvIcCirculo(c, 32, 54, 9, '#7b82c8'); },
    laser: (c, col) => { nvIcRect(c, 6, 22, 22, 20, '#7b82c8'); nvIcCirculo(c, 28, 32, 6, col); c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(34, 32); c.lineTo(60, 32); c.stroke(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(34, 32); c.lineTo(60, 32); c.stroke(); },
    lanzador: (c, col) => { c.save(); c.translate(32, 32); c.rotate(-0.78); nvIcPoli(c, [[-22, -7], [10, -7], [24, 0], [10, 7], [-22, 7]], '#d8dcf5'); nvIcPoli(c, [[-22, -7], [-30, -15], [-14, -7]], col); nvIcPoli(c, [[-22, 7], [-30, 15], [-14, 7]], col); nvIcCirculo(c, 6, 0, 4, col); c.restore(); },
    drones: (c, col) => { nvIcCirculo(c, 32, 32, 10, '#7b82c8'); nvIcCirculo(c, 32, 32, 4, col); for (const [x, y] of [[12, 12], [52, 12], [12, 52], [52, 52]]) { c.beginPath(); c.moveTo(32, 32); c.lineTo(x, y); c.lineWidth = 3; c.strokeStyle = NV_TINTA; c.stroke(); nvIcCirculo(c, x, y, 8, '#aab0e0'); } }
  },
  sis: {
    dano: c => nvIcPoli(c, nvIcEstrella(32, 32, 28, 12, 8), '#ff9a3c'),
    cadencia: c => { for (const x of [8, 24, 40]) nvIcPoli(c, [[x, 12], [x + 14, 32], [x, 52], [x + 8, 32]], '#ffd93d'); },
    robo: c => { c.beginPath(); c.moveTo(32, 6); c.bezierCurveTo(56, 30, 52, 56, 32, 56); c.bezierCurveTo(12, 56, 8, 30, 32, 6); nvIcRelleno(c, '#ff5b5b'); nvIcRect(c, 29, 28, 6, 18, '#fff'); nvIcRect(c, 23, 34, 18, 6, '#fff'); },
    casco: c => { nvIcPoli(c, nvIcEstrella(32, 32, 28, 28, 6, 0), '#9aa3d8'); nvIcPoli(c, nvIcEstrella(32, 32, 16, 16, 6, 0), '#5a63a8'); },
    regen: c => { nvIcCirculo(c, 32, 32, 22, '#5be36b'); nvIcRect(c, 28, 16, 8, 32, '#fff'); nvIcRect(c, 16, 28, 32, 8, '#fff'); },
    vel: c => { nvIcPoli(c, [[6, 24], [38, 24], [38, 12], [60, 32], [38, 52], [38, 40], [6, 40]], '#6fc4ff'); },
    iman: c => { c.lineWidth = 14; c.strokeStyle = NV_TINTA; c.beginPath(); c.arc(32, 34, 18, Math.PI, 0); c.lineTo(50, 52); c.moveTo(14, 34); c.lineTo(14, 52); c.stroke(); c.lineWidth = 8; c.strokeStyle = '#ff5b5b'; c.beginPath(); c.arc(32, 34, 18, Math.PI, 0); c.lineTo(50, 52); c.moveTo(14, 34); c.lineTo(14, 52); c.stroke(); nvIcRect(c, 8, 50, 12, 8, '#fff'); nvIcRect(c, 44, 50, 12, 8, '#fff'); },
    escudo: c => { nvIcCirculo(c, 32, 32, 26, 'rgba(74,168,255,.45)'); c.lineWidth = 3; c.strokeStyle = '#a8dcff'; c.beginPath(); c.arc(32, 32, 18, 0.6, 2.4); c.stroke(); },
    blindaje: c => { nvIcPoli(c, [[32, 6], [56, 14], [52, 42], [32, 58], [12, 42], [8, 14]], '#ff9a3c'); nvIcCirculo(c, 32, 30, 6, '#fff'); },
    fusion: c => { nvIcCirculo(c, 24, 32, 16, '#6fc4ff'); nvIcCirculo(c, 40, 32, 16, '#ff9a3c'); },
    mejora: c => { nvIcPoli(c, [[32, 6], [54, 32], [40, 32], [40, 58], [24, 58], [24, 32], [10, 32]], '#5be36b'); }
  },
  ui: {
    info: c => { nvIcCirculo(c, 32, 32, 26, '#2f8cff'); nvIcCirculo(c, 32, 19, 5, '#fff'); nvIcRect(c, 27, 28, 10, 22, '#fff'); },
    // el botón CÁMARA de la partida (boton-camara.js): la vista que se ve ahora, de arriba (2D), fija o de cola
    'cam-d2': c => { nvIcRect(c, 8, 8, 48, 48, '#2a2f5e'); nvIcPoli(c, [[32, 14], [44, 46], [32, 39], [20, 46]], '#6fc4ff'); },
    'cam-fija': c => { nvIcPoli(c, [[4, 54], [60, 54], [50, 30], [14, 30]], '#2a2f5e'); nvIcElipse(c, 32, 46, 10, 4, '#12142c'); nvIcPoli(c, [[32, 8], [43, 36], [32, 31], [21, 36]], '#6fc4ff'); },
    'cam-cola': c => { nvIcPoli(c, [[24, 10], [40, 10], [60, 58], [4, 58]], '#2a2f5e'); nvIcRect(c, 29, 18, 6, 8, '#ffd93d'); nvIcRect(c, 29, 34, 6, 10, '#ffd93d'); nvIcPoli(c, [[32, 28], [46, 54], [32, 48], [18, 54]], '#6fc4ff'); }
  },
  fac: {   // facetas de oficial
    fuego: c => { nvIcCirculo(c, 32, 32, 22, 'rgba(0,0,0,0)'); c.lineWidth = 4; c.strokeStyle = '#ff5b5b'; c.beginPath(); c.arc(32, 32, 20, 0, 6.283); c.moveTo(32, 4); c.lineTo(32, 20); c.moveTo(32, 44); c.lineTo(32, 60); c.moveTo(4, 32); c.lineTo(20, 32); c.moveTo(44, 32); c.lineTo(60, 32); c.stroke(); nvIcCirculo(c, 32, 32, 6, '#ffd93d'); },
    defensa: c => nvIcPoli(c, [[32, 4], [56, 14], [52, 42], [32, 60], [12, 42], [8, 14]], '#6fa8ff'),
    ingenieria: c => { nvIcPoli(c, nvIcEstrella(32, 32, 26, 20, 8, 0), '#aab0e0'); nvIcCirculo(c, 32, 32, 9, '#1a1f4a'); },
    tacticas: c => { nvIcRect(c, 14, 6, 6, 52, '#d8dcf5'); nvIcPoli(c, [[20, 8], [56, 18], [20, 32]], '#b46bff'); },
    navegacion: c => { nvIcCirculo(c, 32, 32, 26, '#2a2f5e'); nvIcPoli(c, [[32, 8], [40, 32], [32, 56], [24, 32]], '#ffd93d'); nvIcPoli(c, [[32, 8], [40, 32], [24, 32]], '#ff5b5b'); }
  },
  faccion: {   // emblemas de facción (los cosméticos de la galaxia de la comunidad): `col` es el color de la facción
    animales: (c, col) => { nvIcElipse(c, 32, 42, 15, 13, col); for (const [x, y] of [[14, 24], [25, 13], [39, 13], [50, 24]]) nvIcElipse(c, x, y, 6, 8, col); },
    nomuertos: (c, col) => { c.beginPath(); c.arc(32, 28, 22, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(44, 58); c.lineTo(20, 58); c.closePath(); nvIcRelleno(c, '#eef3ea'); nvIcCirculo(c, 23, 30, 6, col); nvIcCirculo(c, 41, 30, 6, col); nvIcPoli(c, [[32, 38], [36, 46], [28, 46]], NV_TINTA); },
    streamers: (c, col) => { nvIcPoli(c, [[6, 10], [58, 10], [58, 44], [30, 44], [16, 56], [18, 44], [6, 44]], col); nvIcPoli(c, [[26, 18], [42, 27], [26, 36]], '#fff'); },
    heroes: (c, col) => { nvIcPoli(c, [[32, 4], [56, 12], [52, 40], [32, 60], [12, 40], [8, 12]], '#2f5bd3'); nvIcPoli(c, nvIcEstrella(32, 31, 16, 7, 5), col); },
    ciber: (c, col) => { c.lineWidth = 4; c.strokeStyle = NV_TINTA; c.beginPath(); for (let k = 0; k < 4; k++) { const v = 18 + 9 * k; c.moveTo(v, 4); c.lineTo(v, 60); c.moveTo(4, v); c.lineTo(60, v); } c.stroke(); nvIcRect(c, 12, 12, 40, 40, '#2a2f5e'); nvIcRect(c, 22, 22, 20, 20, col); },
    memes: (c, col) => { nvIcPoli(c, [[12, 26], [14, 4], [28, 18], [36, 18], [50, 4], [52, 26]], col); nvIcElipse(c, 32, 36, 24, 20, col); nvIcElipse(c, 32, 44, 12, 9, '#fff5d6'); nvIcCirculo(c, 23, 31, 3, NV_TINTA); nvIcCirculo(c, 41, 31, 3, NV_TINTA); },
    gamer: (c, col) => { c.beginPath(); c.moveTo(14, 18); c.lineTo(50, 18); c.quadraticCurveTo(64, 20, 60, 46); c.quadraticCurveTo(56, 56, 46, 44); c.lineTo(18, 44); c.quadraticCurveTo(8, 56, 4, 46); c.quadraticCurveTo(0, 20, 14, 18); nvIcRelleno(c, '#2a2f5e'); nvIcRect(c, 13, 28, 14, 5, col); nvIcRect(c, 17.5, 23.5, 5, 14, col); nvIcCirculo(c, 44, 27, 4, '#ff3b3b'); nvIcCirculo(c, 50, 35, 4, '#3b82ff'); },
    olvidados: (c, col) => { nvIcPoli(c, nvIcEstrella(32, 32, 28, 21, 8, 0), col); nvIcCirculo(c, 32, 32, 10, '#2a2f5e'); },
    pop: (c, col) => { nvIcCirculo(c, 32, 20, 15, col); nvIcRect(c, 27, 34, 10, 22, '#c8ccdd'); nvIcPoli(c, nvIcEstrella(32, 20, 8, 3.5, 4), '#fff'); }
  },
  cap: {   // retratos provisionales: insignia con silueta y un rasgo propio
    progamer: (c, col) => { nvIcRetrato(c, col); c.lineWidth = 5; c.strokeStyle = NV_TINTA; c.beginPath(); c.arc(32, 22, 17, Math.PI, 0); c.stroke(); nvIcRect(c, 10, 22, 8, 12, '#6fc4ff'); nvIcRect(c, 46, 22, 8, 12, '#6fc4ff'); },
    bunny: (c, col) => { nvIcRetrato(c, col); nvIcElipse(c, 24, 6, 5, 14, '#fff'); nvIcElipse(c, 40, 6, 5, 14, '#fff'); },
    necrolord: (c, col) => { nvIcRetrato(c, col); nvIcPoli(c, [[14, 24], [32, 2], [50, 24], [44, 28], [20, 28]], '#2a1a4a'); nvIcCirculo(c, 26, 28, 3, '#9bff8a'); nvIcCirculo(c, 38, 28, 3, '#9bff8a'); },
    twitchking: (c, col) => { nvIcRetrato(c, col); nvIcPoli(c, [[16, 20], [20, 4], [26, 14], [32, 2], [38, 14], [44, 4], [48, 20]], '#ffd93d'); },
    epicchampion: (c, col) => { nvIcRetrato(c, col); nvIcPoli(c, [[16, 26], [18, 12], [46, 12], [48, 26]], '#c8ccdd'); nvIcPoli(c, [[32, 12], [28, -2], [40, 2], [36, 12]], '#ff5b5b'); }
  }
};
function nvIcRelleno(c, col) { c.fillStyle = col; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = NV_TINTA; c.stroke(); }
function nvIcPoli(c, pts, col) { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); nvIcRelleno(c, col); }
function nvIcRect(c, x, y, w, h, col) { c.beginPath(); c.rect(x, y, w, h); nvIcRelleno(c, col); }
function nvIcCirculo(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, 6.283); nvIcRelleno(c, col); }
function nvIcElipse(c, x, y, rx, ry, col) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.283); nvIcRelleno(c, col); }
function nvIcEstrella(x, y, R, r, n, giro) { const o = []; for (let i = 0; i < n * 2; i++) { const a = (giro === undefined ? -1.5708 : giro) + i * Math.PI / n, q = i % 2 ? r : R; o.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return o; }
function nvIcRetrato(c, col) { nvIcCirculo(c, 32, 32, 29, col); nvIcCirculo(c, 32, 26, 12, '#f1d2b0'); nvIcPoli(c, [[10, 58], [16, 44], [48, 44], [54, 58]], '#26306a'); }

// Un lienzo de `tam` px con el icono (grupo: arma | sis | fac | cap). Si el icono no existe, queda un círculo del color.
const NV_PNG_PREFIJO = { arma: 'arma', fac: 'ofi', cap: 'cap', taller: 'taller', cat: 'cat', estado: 'estado', ui: 'ui' };
const NV_PNG_SIS = { escudo: 'mod-escudo', blindaje: 'mod-blindaje', dano: 'sis-dano', cadencia: 'sis-cadencia', robo: 'sis-robo', casco: 'sis-casco', regen: 'sis-regen', vel: 'sis-vel', iman: 'sis-iman' };
// Si existe el PNG de arte final lo usa; si no carga, cae al dibujo de código.
function nvIcono(grupo, clave, col, tam) {
  const nombre = grupo === 'sis' ? NV_PNG_SIS[clave] : (NV_PNG_PREFIJO[grupo] ? NV_PNG_PREFIJO[grupo] + '-' + clave : null);
  if (nombre) {
    const im = new Image(); im.src = NV.ruta('arte/iconos/' + nombre + '.png');
    im.style.width = im.style.height = (tam || 52) + 'px'; im.style.imageRendering = 'pixelated';
    im.onerror = () => { im.onerror = null; im.replaceWith(nvIconoCodigo(grupo, clave, col, tam)); };
    return im;
  }
  return nvIconoCodigo(grupo, clave, col, tam);
}
function nvIconoCodigo(grupo, clave, col, tam) {
  const cv = document.createElement('canvas'), d = (tam || 52) * 2; cv.width = cv.height = d;
  const c = cv.getContext('2d'), V = grupo === 'arma' && typeof NV_VAR_ID !== 'undefined' ? NV_VAR_ID[clave] : null;
  let f = NV_ICONOS[grupo] && (NV_ICONOS[grupo][clave] || (V && NV_ICONOS[grupo][V.portador]));   // las armas de facción usan el dibujo de su portador
  c.scale(d / 64, d / 64);
  if (f) f(c, col || '#ffd93d'); else nvIcCirculo(c, 32, 32, 24, col || '#ffd93d');
  cv.style.width = cv.style.height = (tam || 52) + 'px';
  return cv;
}
// Pone el icono a la izquierda de un botón/tarjeta y deja el texto en columna a su lado.
function nvConIcono(b, grupo, clave, col, tam) {
  const t = document.createElement('div'); t.className = 'nv-ntxt';
  while (b.firstChild) t.appendChild(b.firstChild);
  b.classList.add('nv-cic'); b.appendChild(nvIcono(grupo, clave, col, tam)); b.appendChild(t);
}

;
// Fans of Nova · Armas de la nave: ranuras, disparo, proyectiles y el golpe (estados y reacciones de datos-armas.js).
// Usa la partida S de partida.js. Las cifras salen de NOVA_ARMAS; aquí solo está la mecánica.
'use strict';
const NV_CARAS_DIR = { proa: [0, -1], babor: [-1, 0], estribor: [1, 0], dorsal: [0, -1], popa: [0, 1] };   // hacia dónde mira cada cara, en el sistema de la nave

// Arco de tiro de cada cara (datos-cascos.js): proa 90° al frente, laterales 180° hacia su lado, popa 180° hacia atrás y dorsal 360°.

// Las ranuras del casco en un rango, con su id y su sitio en el casco (NOVA_PIEZAS).
// Las de arma siguen Fibonacci: 2 al empezar (una con el arma de la facción y otra vacía para la primera subida), 3, 5 y 8; la de popa (defensa) va aparte.
const NV_FIB_SLOTS = [[1, 2], [6, 3], [12, 5], [20, 8]];   // [rango desde el que vale, cuántas ranuras de arma]
const NV_ORDEN_SLOTS = ['proa1', 'babor1', 'estribor1', 'dorsal1', 'dorsal2', 'babor2', 'estribor2', 'babor3', 'estribor3', 'babor4', 'estribor4', 'babor5', 'estribor5'];
function nvNumSlots(rango) { let n = 0; for (const [r, c] of NV_FIB_SLOTS) if (rango >= r) n = c; return n; }
function nvTodasArmas() { return ['railgun', 'flak', 'laser', 'lanzador', 'drones']; }
// Cuánto encaja un tipo de arma con tu facción y tu piloto (1 = nada; sube por cada uno que lo usa en su plantilla). Solo sesga las ofertas.
function nvAfinidad(S, portador) {
  const usa = fid => { const F = NOVA_CASCOS.facciones[fid]; if (!F) return false; const ts = new Set([].concat(...F.ranuras.map(r => r.tipos))); return ts.has(portador) && nvTodasArmas().some(t => !ts.has(t)); };
  const capF = S.capFaccion;
  return 1 + (usa(S.faccion) ? 1.5 : 0) + (capF && usa(capF) ? 1 : 0);
}
function nvRanuras(rango, S) {
  const H = nvHull(S.casco, rango), F = NOVA_CASCOS.facciones[H.faccion], tier = nvTier(rango), N = nvNumSlots(rango);
  const tamEn = r => { let t = r.tam; for (const k in (r.crece || {})) if (+k <= tier) t = r.crece[k]; return t; };
  const prop = F.ranuras.filter(r => r.cara !== 'popa'), libres = nvTodasArmas();
  // cualquier ranura de arma admite cualquier arma; las de solo defensa siguen siendo solo defensa. La facción no limita: inclina lo que se ofrece (nvAfinidad)
  const abre = ts => ts.some(t => t !== 'defensa') ? nvTodasArmas().concat(ts.includes('defensa') || ts.includes('universal') ? ['defensa'] : []) : ts;   // «universal»: cualquier arma y la defensa
  const out = [];
  for (const id of NV_ORDEN_SLOTS.filter(i => H.ranuras.some(x => x.id === i)).slice(0, N)) {
    const cara = id.replace(/\d+/, ''), i = +id.slice(cara.length) - 1, fr = prop.filter(r => r.cara === cara)[i], a = H.ranuras.find(x => x.id === id);
    out.push({ id, x: a.x, y: a.y, cara, tam: fr ? tamEn(fr) : rango >= 24 ? 'L' : rango >= 14 ? 'M' : 'S', tipos: fr ? abre(fr.tipos) : libres, arco: NOVA_CASCOS.caras[cara].arco });
  }
  F.ranuras.filter(r => r.cara === 'popa' && r.desde <= tier).forEach((r, i) => { const id = 'popa' + (i + 1), a = H.ranuras.find(x => x.id === id); out.push({ id, x: a.x, y: a.y, cara: 'popa', tam: tamEn(r), tipos: abre(r.tipos), arco: NOVA_CASCOS.caras.popa.arco }); });
  return out;
}

// Un arma nueva en una ranura: portador + carga. `fusion` (de NOVA_ARMAS.fusiones) la sustituye por una de las estrella.
// El tamaño es del arma, no de la ranura: empieza pequeña y se une/divide en la estación. Más tamaño = mucho más daño, alcance y bala.
const NV_RANGO_TAM = { S: 1, M: 1.2, L: 1.4 }, NV_BALA_TAM = { S: 1, M: 1.25, L: 1.5 };
function nvArmaNueva(slot, portador, carga, fusion, tam) {
  return { slot: slot.id, cara: slot.cara, tam: tam || 'S', portador, carga, nivel: 0, fusion: fusion || null, cd: 0, ang: 0, fase: Math.random() * 6.28, rayo: 0 };
}
function nvNombreArma(w) {
  if (w.fusion) return tr(w.fusion.nombre);
  if (w.variante) return tr(NV_VAR_ID[w.variante].nombre) + ' · ' + tr(NOVA_ARMAS.cargas[w.carga].nombre);
  return tr(NOVA_ARMAS.portadores[w.portador].nombre) + ' · ' + tr(NOVA_ARMAS.cargas[w.carga].nombre);
}
// Daño de un proyectil de esa arma (todo multiplicado: tamaño, mejoras, cara, carga y premio de fusión).
function nvDanoArma(w) {
  const P = NOVA_ARMAS, p = P.portadores[w.portador], c = P.cargas[w.carga];
  let d = p.dano * P.tamanos[w.tam] * (1 + P.mejora.porNivel * w.nivel) * (NOVA_CASCOS.caras[w.cara].dano || 1) * c.multDano * nvVar(w).dano;
  d *= (NVP.S && NVP.S.mejoras.dano) || 1;
  if (NVP.S) { d *= (1 + (NVP.S.capDano || 0)) * (1 + (NVP.S.nucleoBono || 0)); if (NVP.S.cap === 'necrolord' && w.portador === 'drones') d *= 0.5; }
  if (w.fusion) d *= w.fusion.tipo === 'doble' ? (w.fusion.mult || 1) : P.fusionMixta.mult;
  if (NVP.S) d *= nvLiderDano(NVP.S, w);   // lideres.js
  return d;
}
function nvPosRanura(S, id) {
  const n = S.nave, a = nvHull(S.casco, n.rango).ranuras.find(x => x.id === id), e = n.escala, c = Math.cos(n.ang), s = Math.sin(n.ang);
  return { x: n.x + (a.x * c - a.y * s) * e, y: n.y + (a.x * s + a.y * c) * e };
}

// ---------- disparo ----------
function nvArmas(S, dt) {
  nvRasgoPaso(S, dt);   // facciones.js: la Secuela repite su disparo
  for (const w of S.nave.armas) if (w.portador !== 'defensa') nvArmaPaso(S, w, dt);
}
function nvArmaPaso(S, w, dt) {
  const n = S.nave, p = NOVA_ARMAS.portadores[w.portador], pos = nvPosRanura(S, w.slot);
  w.x = pos.x; w.y = pos.y;
  if (w.portador === 'drones') return nvDrones(S, w, p, dt);
  const f = NV_CARAS_DIR[w.cara], dx = f[0] * Math.cos(n.ang) - f[1] * Math.sin(n.ang), dy = f[0] * Math.sin(n.ang) + f[1] * Math.cos(n.ang);
  const alc = nvAlcanceArma(S, w, p), grados = NOVA_CASCOS.caras[w.cara].arco, arco = grados / 2 * Math.PI / 180;
  const obj = nvMisilCerca(S, w, dx, dy, arco, grados, alc) || nvArmaObjetivo(S, w, dx, dy, alc, grados, arco);   // las cinéticas derriban misiles: son lo primero
  w.cd -= dt;
  if (w.rayo > 0) w.rayo -= dt;
  if (!obj) { w.ang += (Math.atan2(dy, dx) - w.ang) * Math.min(1, dt * 6); return; }
  w.ang = Math.atan2(obj.y - w.y, obj.x - w.x);
  if (w.cd > 0) return;
  w.cd += 1 / (p.cadencia * nvVar(w).cad * (S.mejoras.cadencia || 1) * (S.hype || 1) * nvRasgoCad(S, w));
  nvDispara(S, w, p, obj);
}
// Alcance: el del portador, por el tamaño de la nave y del arma, la variante, la pega de Bunny (railgun y láser, −20 %) y la Batería de flak
function nvAlcanceArma(S, w, p) {
  return p.alcance * nvFactor(S.nave.rango) * NV_RANGO_TAM[w.tam] * nvVar(w).alc * (S.cap === 'bunny' && (w.portador === 'railgun' || w.portador === 'laser') ? 0.8 : 1) * (w.fusion && w.fusion.id === 'bateriaFlak' ? 1.1 : 1);
}
// El enemigo visible más cercano dentro del alcance y del arco; las rocas, solo si no hay enemigos a tiro
function nvArmaObjetivo(S, w, dx, dy, alc, grados, arco) {
  let obj = null, mejor = alc * alc, roca = null, mejorR = alc * alc;
  for (const e of S.enem) {
    if (e.muerto || e.d.pasivo === 2 || !nvDisparable(S, e.x, e.y, -e.r * 0.5)) continue;   // sin nova-3d, solo lo que se ve
    const vx = e.x - w.x, vy = e.y - w.y, d2 = vx * vx + vy * vy;
    if (d2 > mejor || !NV.Arma.enArco(vx, vy, dx, dy, d2, grados, arco)) continue;
    if (e.d.pasivo) { if (d2 < mejorR) { mejorR = d2; roca = e; } continue; }
    mejor = d2; obj = e;
  }
  return obj || roca;
}
function nvDispara(S, w, p, obj) {
  nvRasgoPre(S, w);   // facciones.js: rasgos de arma propia de facción
  const c = NOVA_ARMAS.cargas[w.carga], dano = nvDanoArma(w) * nvRasgoMult(S, w, obj);
  nvSnd({ laser: 'nvLaser', railgun: 'nvRail', flak: 'nvFlak', lanzador: 'nvMisil' }[w.portador] || 'nvLaser', S);
  if (w.portador === 'laser') return nvDisparaLaser(S, w, obj, dano, c.color);
  const kf = nvFactor(S.nave.rango), A = NV.Arma, n = A.balas(w.portador, w.fusion, nvVar(w).n);
  const base = { x: w.x, y: w.y, w, carga: w.carga, color: c.color, forma: c.forma, dano, golpeados: [] };
  S.fx.push({ t: 0.14, x: w.x, y: w.y, r: 8 * nvZ(S), color: c.color, tipo: 'flash' });   // fogonazo
  for (let i = 0; i < n; i++) {
    let a = Math.atan2(obj.y - w.y, obj.x - w.x);
    const lado = A.ladoParalelo(w.fusion, i, n, kf);   // la Railgun gemela: balas en paralelo, no en abanico (así las dos llegan al blanco)
    if (w.portador === 'flak') a += (Math.random() - 0.5) * 0.9; else if (n > 1 && !lado) a += (i - (n - 1) / 2) * 0.12;
    const v = A.velocidad(w.portador, kf);
    S.proy.push(Object.assign({}, base, { x: w.x - Math.sin(a) * lado, y: w.y + Math.cos(a) * lado,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: A.radio(w.portador, kf, NV_BALA_TAM[w.tam]),
      vida: A.vida(w.portador, p.alcance, kf, NV_RANGO_TAM[w.tam], v), perf: A.perfora(w.portador, nvVar(w).perf),
      guia: w.portador === 'lanzador' ? obj : null, golpeados: []
    }));
  }
  nvRasgoDespues(S, w, obj);
}
// El láser es un haz instantáneo contra el objetivo (el Haz enfocado: su +20 % va en nvDanoArma y su doble calor en NV.Golpe)
function nvDisparaLaser(S, w, obj, dano, color) {
  w.rayo = 0.09; w.rx = obj.x; w.ry = obj.y;
  nvGolpe(S, obj, dano, w, obj.x, obj.y);
  nvRasgoImpacto(S, w, dano, obj, obj.x, obj.y); nvRasgoDespues(S, w, obj);
  S.fx.push({ t: 0.16, x: w.x, y: w.y, r: 9 * nvZ(S), color, tipo: 'flash' });
}
// Drones: cada uno caza, vuelve a orbitar o se guarda a recargar. La batería y la recarga son reglas de dominio/dron.js (NV.Dron).
function nvDrones(S, w, p, dt) {
  const n = S.nave, v = nvVar(w), cant = p.proyectiles + (w.fusion ? 1 : 0) + v.n, kf = nvFactor(n.rango);
  w.fase += dt * 2.6;
  if (!w.drones) w.drones = [];
  while (w.drones.length < cant) w.drones.push({ x: w.x, y: w.y, cd: 0, bat: 1, dock: false });
  w.drones.length = cant;
  const ctx = { v, cant, R: 85 * n.escala, alc: p.alcance * kf * NV_RANGO_TAM[w.tam], vel: 340 * Math.pow(kf, 0.9), dano: nvDanoArma(w), cad: 1 / (p.cadencia * v.cad), elegidos: new Set(), herido: n.hp < n.hpMax };
  w.drones.forEach((d, i) => nvDronPaso(S, w, d, i, dt, ctx));
}
function nvDronPaso(S, w, d, i, dt, ctx) {
  d.cd -= dt;
  if (d.dock) { d.x = w.x; d.y = w.y; NV.Dron.recarga(d, dt); return; }   // guardado en el hueco, recargando
  const obj = ctx.v.repara ? null : nvDronObjetivo(S, d, ctx);
  if (obj) ctx.elegidos.add(obj);
  if (!NV.Dron.gasta(d, dt, ctx.v.repara ? ctx.herido : !!obj)) return;   // sin batería: a recargar
  nvDronVuela(S, w, d, i, dt, obj, ctx);
  if (ctx.v.repara) return nvDronRepara(S, d, ctx.herido);
  if (d.cd <= 0) nvDronGolpea(S, w, d, ctx);
}
// Cada dron caza al enemigo visible más cercano dentro del alcance (repartidos si hay varios; las rocas, lo último)
function nvDronObjetivo(S, d, ctx) {
  const n = S.nave;
  let obj = null, mejor = Infinity;
  for (const e of S.enem) {
    if (e.muerto || e.d.pasivo === 2 || !nvDisparable(S, e.x, e.y, -e.r * 0.5)) continue;
    if (Math.hypot(e.x - n.x, e.y - n.y) > ctx.alc + e.r) continue;
    const dd = Math.hypot(e.x - d.x, e.y - d.y) + (e.d.pasivo ? 1e5 : 0) + (ctx.elegidos.has(e) ? 300 : 0);
    if (dd < mejor) { mejor = dd; obj = e; }
  }
  return obj;
}
// Vuela hacia su presa o a su sitio en la órbita; los cinéticos derriban misiles y los EM interfieren al tocar (Dron parásito)
function nvDronVuela(S, w, d, i, dt, obj, ctx) {
  const n = S.nave, a = w.fase + i * 6.283 / ctx.cant, gx = obj ? obj.x : n.x + Math.cos(a) * ctx.R, gy = obj ? obj.y : n.y + Math.sin(a) * ctx.R;
  const dx = gx - d.x, dy = gy - d.y, dist = Math.hypot(dx, dy) || 1, paso = Math.min(dist, (obj ? ctx.vel : ctx.vel * 1.6) * dt);
  d.x += dx / dist * paso; d.y += dy / dist * paso;
  if (w.carga === 'cinetica') nvChocaMisil(S, d, 14);
  if (w.carga === 'em' && obj && !NV.Golpe.escudoEnPie(obj) && Math.hypot(obj.x - d.x, obj.y - d.y) < obj.r + 16) {
    obj.est.interferido = Math.max(obj.est.interferido || 0, NOVA_ARMAS.combos.dronParasito.duracion);
    if (d.presa !== obj) { d.presa = obj; nvDescubre(S, 'dronParasito'); }   // se cuenta una vez por presa, no en cada fotograma
  }
}
// El dron reparador cura cada pocos segundos mientras la nave está herida
function nvDronRepara(S, d, herido) {
  if (!herido || d.cd > 0) return;
  const n = S.nave;
  d.cd = 4; n.hp = Math.min(n.hpMax, n.hp + n.hpMax * 0.015);
  S.nums.push({ x: d.x, y: d.y - 12, t: 0.7, txt: '+', color: '#6fe08a', g: 0 });
}
// Un golpe por dron y turno, al primero que toque
function nvDronGolpea(S, w, d, ctx) {
  const e = S.enem.find(e => !e.muerto && Math.hypot(e.x - d.x, e.y - d.y) < e.r + 14);
  if (!e) return;
  d.cd = ctx.cad;
  nvGolpe(S, e, ctx.dano, w, d.x, d.y, 1);
  nvRasgoImpacto(S, w, ctx.dano, e, d.x, d.y);
  if (w.fusion && w.fusion.explosion) nvExplosion(S, d.x, d.y, w.fusion.explosion.radio, ctx.dano * w.fusion.explosion.dano, w, e);   // Drones kamikaze
}

// ---------- proyectiles ----------
function nvProyectiles(S, dt) {
  for (let i = S.proy.length - 1; i >= 0; i--) {
    const b = S.proy[i];
    b.vida -= dt;
    if (b.guia && !b.guia.muerto) NV.Arma.guia(b, b.guia.x, b.guia.y, dt);   // el misil gira hacia su objetivo
    b.x += b.vx * dt; b.y += b.vy * dt;
    let fin = b.vida <= 0;
    if (b.carga === 'cinetica' && nvChocaMisil(S, b) && --b.perf <= 0) fin = true;   // una bala cinética derriba misiles enemigos
    if (nvBalaImpacta(S, b)) fin = true;
    if (fin) S.proy.splice(i, 1);
  }
}
// La bala golpea a cada enemigo que toca una sola vez, hasta gastar su perforación; devuelve true si se ha gastado
function nvBalaImpacta(S, b) {
  for (const e of S.enem) {
    if (e.muerto || b.golpeados.includes(e) || Math.hypot(e.x - b.x, e.y - b.y) > e.r + b.r) continue;
    b.golpeados.push(e);
    nvGolpe(S, e, b.dano, b.w, b.x, b.y, 1);
    nvRasgoImpacto(S, b.w, b.dano, e, b.x, b.y);
    if (b.carga === 'explosiva' || (b.w.fusion && b.w.fusion.id === 'misilRacimo')) nvExplosion(S, b.x, b.y, 55, b.dano * 0.6, b.w, e);
    if (--b.perf <= 0) return true;
  }
  return false;
}
function nvExplosion(S, x, y, radio, dano, w, salvo, sinEstado) {
  nvSnd('nvEstalla', S, x, y);
  radio *= nvFactor(S.nave.rango);   // las explosiones también crecen con la nave
  S.fx.push({ t: 0.3, x, y, r: radio, color: NOVA_ARMAS.cargas[w.carga].color, tipo: 'onda' });
  // una explosión puede encender la sobrecarga de un vecino, que explota y enciende la del siguiente...: la cadena se corta a 3 saltos
  if ((S.expProf || 0) >= 3) return;
  S.expProf = (S.expProf || 0) + 1;
  const pulso = w.carga === 'explosiva' && !sinEstado && salvo && salvo.est && salvo.est.interferido > 0;   // Pulso expansivo: la explosión sobre un Interferido interfiere a los vecinos
  try {
    for (const e of S.enem) {
      if (e === salvo || e.muerto || Math.hypot(e.x - x, e.y - y) >= radio + e.r) continue;
      nvGolpe(S, e, dano, w, e.x, e.y, 0.5, true, sinEstado);
      if (pulso) { NV.Golpe.pulsoExpansivo(e, NOVA_ARMAS.combos); if (!e.muerto) nvDescubre(S, 'pulsoExpansivo'); }
    }
  }
  finally { S.expProf--; }
}

// ---------- el golpe: escudo, estados, reacciones ----------
// Las reglas (qué multiplica, qué absorbe el escudo, qué estado deja cada carga) están en dominio/golpe.js (NV.Golpe); aquí se junta todo,
// se llama a las explosiones y a las reacciones y se dibuja (chispas, números, sonido).
// mult: multiplicador extra del golpe (hoy no lo usa ningún arma: el premio de las fusiones va en nvDanoArma); sinReaccion: los golpes de área no encadenan reacciones.
function nvChispas(S, x, y, color) {
  const z = nvZ(S);
  for (let i = 0; i < 4; i++) { const a = Math.random() * 6.283, v = (60 + Math.random() * 140) * z; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.35, color, s: 3 * z }); }   // chispas de impacto
  S.fx.push({ t: 0.12, x, y, r: 7 * z, color: '#ffffff', tipo: 'flash' });
}
function nvAvisa(S, avisos) { for (const a of avisos) S.nums.push({ ...a, txt: tr(a.txt) }); }
function nvGolpe(S, e, dano, w, x, y, mult, sinReaccion, sinEstado) {
  nvSnd('nvImpacto', S, x, y, 0.8);
  const A = NOVA_ARMAS, G = NV.Golpe, carga = w.carga, c = A.cargas[carga], K = A.combos, est = e.est;
  nvChispas(S, x, y, c.color);
  const escudoArriba = G.escudoEnPie(e);
  if (G.repele(e, carga)) { S.nums.push({ x, y: y - 14, t: 0.6, txt: tr('Repelida'), color: c.color, g: 0 }); return; }   // el escudo repele la EM: antes hay que tumbarlo
  const seAleja = nvSeAleja(S, e);
  nvDescubreVarios(S, NV.Combos.delGolpe(e, w, seAleja, escudoArriba, sinEstado));   // combos-ui.js: la franja la primera vez
  let d = G.multiplicaDano(dano * (mult || 1), e, w, K, seAleja), crit = G.consumeMarca(est, carga);
  const reac = sinReaccion ? null : G.eligeReaccion(est, carga, A.reacciones);
  if (reac) nvReaccion(S, e, reac, w, d), d *= reac.id === 'fundido' ? 1 : reac.mult, crit = crit || reac.id === 'impactoLimpio';
  if (crit) d *= 2;
  if (escudoArriba) d = G.absorbeEscudo(e, d, w, c, A);   // el escudo del enemigo absorbe; la energía lo tumba
  d *= c.multCasco;
  G.frenaEscudo(e, d, K, sinEstado);
  if (!sinEstado) nvGolpeEstado(S, e, w, c, sinReaccion);   // la onda de una sobrecarga solo hace daño en área: no calienta a los vecinos
  G.plasma(e, w, K, sinEstado);
  nvGolpeCasco(S, e, d, crit, c.color, x, y);
}
// El estado que deja la carga, con su explosión de sobrecarga, sus avisos y la Metralla incendiaria del flak térmico
function nvGolpeEstado(S, e, w, c, sinReaccion) {
  const estado = NV.Golpe.aplicaEstado(e, w, c, NOVA_ARMAS, sinReaccion);
  if (estado.apagon) nvDescubre(S, 'apagon');
  if (estado.explosion) nvExplosion(S, e.x, e.y, estado.explosion.radio, estado.explosion.dano, w, e, true);
  nvAvisa(S, estado.avisos);
  if (w.portador === 'flak' && w.carga === 'termica') nvMetrallaIncendiaria(S, e);
}
// El daño entra en el casco: número en pantalla, robo de vida, estadísticas y, si toca, la muerte
function nvGolpeCasco(S, e, d, crit, color, x, y) {
  e.hp -= d;
  e.flash = 0.08;
  if (d > 0) S.nums.push({ x: x + (Math.random() - 0.5) * 14, y: y - 8, t: 0.7, txt: String(Math.round(d)), color: crit ? '#ffd93d' : color, g: crit ? 1 : 0 });
  if (S.mejoras.robo) S.nave.hp = Math.min(S.nave.hpMax, S.nave.hp + d * S.mejoras.robo);
  S.stats.dano += d; if (d > S.stats.mayor) S.stats.mayor = d;
  if (e.hp <= 0 && !e.muerto) nvMuere(S, e);
}
function nvReaccion(S, e, r, w, d) {
  S.stats.reacciones[r.id] = (S.stats.reacciones[r.id] || 0) + 1;
  nvDescubre(S, r.id);
  S.nums.push({ x: e.x, y: e.y - 34, t: 1.1, txt: tr(r.nombre), color: '#ffffff', g: 1 });
  if (r.id === 'fundido') e.dot = { t: 3, dps: d * 3 };
  if (r.id === 'detonacion') nvExplosion(S, e.x, e.y, 90, d * 1.2, w, e);
  if (r.id === 'dobleMarca') e.est.brecha = NOVA_ARMAS.estados.brecha.duracion;
}
// Especialidades de portador (NOVA_ARMAS.combos): si el enemigo se aleja de tu nave (Cazador del lanzador)
function nvSeAleja(S, e) { const n = S.nave; return ((e.x - n.x) * (e.vx || 0) + (e.y - n.y) * (e.vy || 0)) > 0; }
// Metralla incendiaria: el perdigón térmico del flak calienta también a los vecinos (sin pasar de 99: la sobrecarga la dispara un golpe)
function nvMetrallaIncendiaria(S, e) {
  const K = NOVA_ARMAS.combos.metrallaIncendiaria, r = K.radio * nvFactor(S.nave.rango);
  for (const o of S.enem) if (o !== e && !o.muerto && Math.hypot(o.x - e.x, o.y - e.y) < r + o.r) o.calor = Math.min(99, (o.calor || 0) + K.calor);
}

;
// Fans of Nova · Avisos de combos (adaptador de NV.Combos, dominio/combos.js): la franja de arriba la primera vez que haces un combo, la
// cuenta de la misión y la página «Combos» del Arsenal con los descubiertos y las pistas de los que faltan. Diseño: docs/nova/avisos-de-combos.md.
'use strict';
const NV_DESCUBRE_T = 2.6, NV_DESCUBRE_HUECO = 0.4;   // la franja dura 2,6 s y la siguiente espera 0,4 s más: como mucho una cada 3 s

// Un combo ha actuado en la misión: se cuenta y, si la campaña no lo conocía, se pone en cola su franja
function nvDescubre(S, id) {
  const veces = S.stats.combos || (S.stats.combos = {});
  veces[id] = (veces[id] || 0) + 1;
  nvGuion(S, 'combo');
  const vistos = NVP.camp ? NVP.camp.combos : null, nuevos = S.nuevos || (S.nuevos = []);
  if (!NVP.camp || !NV.Combos.esNuevo(vistos, nuevos, id)) return;
  nuevos.push(id);
  (S.colaDescubre || (S.colaDescubre = [])).push(id);
}
function nvDescubreVarios(S, ids) { for (const id of ids) nvDescubre(S, id); }

// Cada fotograma: caduca la franja que se ve y saca la siguiente de la cola
function nvDescubrePaso(S, dt) {
  if (S.descubre && (S.descubre.t -= dt) <= -NV_DESCUBRE_HUECO) S.descubre = null;
  if (S.descubre || !S.colaDescubre || !S.colaDescubre.length) return;
  const x = NV.Combos.catalogo(NOVA_ARMAS).find(c => c.id === S.colaDescubre.shift());
  if (!x) return;
  S.descubre = { t: NV_DESCUBRE_T, nombre: x.nombre, efecto: x.efecto, color: nvColorCombo(x) };
  play('nvDescubre');
}

// El color de un combo: el de su primera carga (el Cazador no pide carga: el naranja de las armas)
function nvColorCombo(x) { return x.cargas.length ? NOVA_ARMAS.cargas[x.cargas[0]].color : '#ff9a3c'; }
// Su pista: las cargas que junta y, si es un talento, el arma que lo tiene
function nvPistaCombo(x) {
  const A = NOVA_ARMAS, partes = x.cargas.map(k => tr(A.cargas[k].nombre));
  if (x.portador) partes.push(tr(A.portadores[x.portador].nombre));
  return partes.join(' + ');
}

// La franja, arriba y sin pausar: el nombre grande con el color de su carga y debajo lo que hace
function nvPintaDescubre(c, S, W, H, u) {
  const d = S.descubre;
  if (!d || d.t <= 0) return;
  const a = Math.min(1, d.t / 0.3, (NV_DESCUBRE_T - d.t) / 0.2), y = H * 0.16, alto = 54 * u;
  c.save(); c.globalAlpha = Math.max(0, a);
  c.fillStyle = 'rgba(10,14,40,.85)'; c.fillRect(0, y - alto / 2, W, alto);
  c.fillStyle = d.color; c.fillRect(0, y - alto / 2, W, 3 * u); c.fillRect(0, y + alto / 2 - 3 * u, W, 3 * u);
  c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#1a0f2e';
  c.font = '800 ' + 26 * u + 'px Luckiest Guy, Baloo 2, sans-serif'; c.fillStyle = d.color;
  const titulo = tr('¡Combo nuevo!') + ' ' + tr(d.nombre);
  c.strokeText(titulo, W / 2, y - 4 * u); c.fillText(titulo, W / 2, y - 4 * u);
  c.font = '700 ' + 13 * u + 'px Baloo 2, sans-serif'; c.fillStyle = '#fff';
  c.strokeText(tr(d.efecto), W / 2, y + 16 * u); c.fillText(tr(d.efecto), W / 2, y + 16 * u);
  c.restore();
}

// Al cerrar la misión: la campaña aprende lo descubierto y los retos cuentan cuántos llevas
function nvCombosCierra(S, c) {
  S.combosNuevos = NV.Combos.junta(c, S.stats.combos || {});
  NV_RETOS.maximo('combos', NV.Combos.cuenta(c, NOVA_ARMAS).hechos);
}
function nvCombosLineaFin(S, p) {
  const nuevos = S.combosNuevos || [];
  if (!nuevos.length) return;
  const cat = NV.Combos.catalogo(NOVA_ARMAS), nombre = id => tr(cat.find(x => x.id === id).nombre);
  p.appendChild(nvEl('nv-cdet', (nuevos.length > 1 ? tr('Combos nuevos descubiertos') : tr('Combo nuevo descubierto')) + ': ' + nuevos.map(nombre).join(', ')));
}

// ---------- la página «Combos» del Arsenal ----------
function nvArsenalCombos() {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const c = nvCamp(), vistos = c.combos || {}, A = NOVA_ARMAS, n = NV.Combos.cuenta(c, A);
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('COMBOS')));
  p.appendChild(nvEl('nv-cdet', tr('{n} de {t} descubiertos', { n: n.hechos, t: n.total }) + ' · ' + tr('Los que faltan dicen qué cargas juntar.')));
  for (const x of NV.Combos.catalogo(A)) p.appendChild(nvCartaCombo(x, vistos[x.id] || 0));
  const v = nvEl('nv-boton', tr('Volver al Arsenal'), 'button'); v.onclick = nvArsenal; p.appendChild(v);
  cont.appendChild(p);
}
function nvCartaCombo(x, veces) {
  const b = nvEl('nv-carta nv-combo'), cargas = nvPistaCombo(x);
  b.style.setProperty('--col', veces ? nvColorCombo(x) : '#5a5f7a');
  b.appendChild(nvEl('nv-ctipo', veces ? tr('Hecho {n} veces', { n: veces }) : tr('Sin descubrir')));
  b.appendChild(nvEl('nv-cnom', veces ? tr(x.nombre) : '???'));
  b.appendChild(nvEl('nv-cdet', veces ? tr(x.efecto) + ' · ' + cargas : tr('Pista') + ': ' + cargas));
  if (!veces) b.style.opacity = 0.7;
  return b;
}

;
// Fans of Nova · Habilidad activa en la partida (adaptador de NV.Habilidad, dominio/habilidad.js): qué hace cada una sobre la partida,
// el botón para el pulgar libre (y la barra espaciadora), el bot de pruebas y su dibujo. Datos: datos-habilidades.js.
// Diseño: docs/nova/habilidad-activa.md.
'use strict';

// La de tu campaña; en el simulador (sin campaña), la de la facción del casco
function nvHabInicio(S) {
  S.habFac = (NVP.camp && NVP.camp.faccion) || S.faccion;
  S.hab = NV.Habilidad.nueva(NOVA_HABILIDADES, S.habFac);
  S.espiritus = [];
}
function nvHabLista(S) { return NV.Habilidad.lista(S.hab, NOVA_HABILIDADES, S.nave.rango); }
function nvHabActua(S, id) { return NV.Habilidad.actua(S.hab, id); }

// Ganchos que miran otras partes de la partida (todo vale 1 o false si no hay habilidad actuando)
function nvHabProtege(S) { return nvHabActua(S, 'plasma') || nvHabActua(S, 'estampida'); }   // enemigos.js: nvDanoNave
function nvHabOculto(S) { return nvHabActua(S, 'radar'); }                                     // enemigos.js: no te apuntan
function nvHabLento(S) { return nvHabActua(S, 'bullettime') ? S.hab.efecto.lento : 1; }        // partida.js: enemigos y sus balas
function nvHabVel(S) { return nvHabActua(S, 'estampida') ? S.hab.efecto.vel : 1; }             // partida.js: nvMueve

// Usarla (botón, espacio o bot): el efecto empieza y, la primera vez, sale su aviso
function nvHabUsa(S) {
  if (!S || S.estado !== 'juego') return false;
  const def = NV.Habilidad.usa(S.hab, NOVA_HABILIDADES, S.nave.rango, Math.random, NOVA_HABILIDADES.facciones);
  if (!def) return false;
  const efecto = NV_HAB_EFECTO[def.id];
  if (efecto && efecto.empieza) efecto.empieza(S, def);
  S.aviso = { t: 1.6, txt: tr(def.nombre) + '!' };
  nvSnd('nvHabilidad', S);
  nvGuion(S, 'habilidad');
  if (typeof nvTuto === 'function') nvTuto('habilidad');
  return true;
}
function nvHabPaso(S, dt) {
  if (!S.hab) return;
  if (NVP.teclas[' '] && nvHabLista(S)) nvHabUsa(S);
  if (NVP.auto && nvHabLista(S) && nvHabBotQuiere(S)) nvHabUsa(S);
  const efecto = S.hab.activa > 0 && NV_HAB_EFECTO[S.hab.efecto.id];
  if (efecto && efecto.paso) efecto.paso(S, S.hab.efecto, dt);
  const fin = NV.Habilidad.paso(S.hab, dt);
  if (fin && NV_HAB_EFECTO[fin.id] && NV_HAB_EFECTO[fin.id].acaba) NV_HAB_EFECTO[fin.id].acaba(S, fin);
}
// El bot la usa cuando tiene enemigos armados cerca (para que el balance la mida)
function nvHabBotQuiere(S) {
  const n = S.nave, R = 450 * nvFactor(n.rango);
  return S.enem.some(e => !e.muerto && !e.d.pasivo && Math.hypot(e.x - n.x, e.y - n.y) < R + e.r);
}

// ---------- qué hace cada una ----------
const nvHabCerca = (S, R, conJefes) => { const n = S.nave; return S.enem.filter(e => !e.muerto && !e.d.pasivo && (conJefes || !e.d.jefe) && Math.hypot(e.x - n.x, e.y - n.y) < R + e.r); };
const nvHabArma = carga => ({ portador: 'drones', carga, tam: 'M', fusion: null, nivel: 0, cara: 'proa' });
function nvHabDanoBase(S) { const w = S.nave.armas.find(x => x.portador !== 'defensa'); return w ? nvDanoArma(w) : 10; }
const NV_HAB_EFECTO = {
  estampida: {
    empieza: S => { S.hab.tocados = []; },
    paso: (S, d) => {
      const n = S.nave;
      for (const e of S.enem) {
        if (e.muerto || e.d.pasivo || S.hab.tocados.includes(e) || Math.hypot(e.x - n.x, e.y - n.y) > n.r + e.r) continue;
        S.hab.tocados.push(e);
        nvGolpe(S, e, nvHabDanoBase(S) * d.dano, nvHabArma('cinetica'), e.x, e.y, 1, true);
      }
    },
  },
  legion: {
    empieza: (S, d) => { const n = S.nave; S.espiritus = []; for (let i = 0; i < d.espiritus; i++) S.espiritus.push({ x: n.x, y: n.y, a: i * 6.283 / d.espiritus, cd: i * d.cada / d.espiritus }); },
    paso: (S, d, dt) => {
      const n = S.nave, kf = nvFactor(n.rango), R = d.alcance * kf;
      for (const s of S.espiritus) {
        s.a += dt * 2.2; s.x = n.x + Math.cos(s.a) * 90 * n.escala; s.y = n.y + Math.sin(s.a) * 90 * n.escala;
        if ((s.cd -= dt) > 0) continue;
        const obj = nvHabCerca(S, R, true).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
        if (!obj) continue;
        s.cd = d.cada; s.tx = obj.x; s.ty = obj.y; s.rayo = 0.12;
        nvGolpe(S, obj, nvHabDanoBase(S) * d.dano, nvHabArma('termica'), obj.x, obj.y, 1);
      }
    },
    acaba: S => { S.espiritus = []; },
  },
  directo: {
    paso: (S, d, dt) => {
      const n = S.nave, kf = nvFactor(n.rango), primeraMitad = S.hab.activa > d.dura / 2;
      for (const e of nvHabCerca(S, d.radio * kf, false)) {
        const dx = n.x - e.x, dy = n.y - e.y, l = Math.hypot(dx, dy) || 1;
        if (l > n.r + e.r + 60 * kf) { e.x += dx / l * d.tira * kf * dt; e.y += dy / l * d.tira * kf * dt; }
        // se quedan mirando tu directo: no disparan mientras los atrae (los capitanes, la mitad del tiempo, como en todo apagón)
        if (!e.d.capitan || primeraMitad) e.est.apagon = Math.max(e.est.apagon || 0, d.apagon);
      }
    },
  },
  gesta: {
    empieza: S => { nvHabCambiaRango(S, +1); },
    acaba: S => { nvHabCambiaRango(S, -1); },
  },
  plasma: {
    acaba: (S, d) => {
      const n = S.nave;
      S.fx.push({ t: 0.4, x: n.x, y: n.y, r: d.radio * nvFactor(n.rango), color: NOVA_ARMAS.cargas.em.color, tipo: 'onda' });
      for (const e of nvHabCerca(S, d.radio * nvFactor(n.rango), true)) if (!NV.Golpe.escudoEnPie(e)) e.est.apagon = Math.max(e.est.apagon || 0, d.apagon * (e.d.jefe || e.d.capitan ? 0.5 : 1));
    },
  },
  concierto: {
    empieza: (S, d) => {
      const n = S.nave, kf = nvFactor(n.rango);
      S.fx.push({ t: 0.45, x: n.x, y: n.y, r: d.radio * kf, color: '#ff6b9a', tipo: 'onda' });
      for (const e of nvHabCerca(S, d.radio * kf, true)) {
        if (!e.d.jefe) { const dx = e.x - n.x, dy = e.y - n.y, l = Math.hypot(dx, dy) || 1; e.vx = dx / l * d.empuje * kf; e.vy = dy / l * d.empuje * kf; e.empujon = 0.3; }
        e.est.apagon = Math.max(e.est.apagon || 0, d.dura * (e.d.jefe || e.d.capitan ? 0.5 : 1));
      }
    },
    paso: (S, d, dt) => {
      for (const e of S.enem) if (e.empujon > 0) { e.empujon -= dt; e.x += e.vx * dt; e.y += e.vy * dt; if (e.empujon <= 0) { e.vx = 0; e.vy = 0; } }
    },
  },
};
// La Gesta sube (o devuelve) un rango de golpe: tamaño, alcance y casco, como al subir de verdad, pero sin cartas
function nvHabCambiaRango(S, k) {
  const n = S.nave, frac = n.hp / n.hpMax;
  n.rango += k; n.escala = nvEscalaRango(n.rango); n.rAncho = nvRAncho(S.casco, n.rango); n.r = 0.42 * n.rAncho * n.escala;
  n.hpMax = Math.round(n.hpMax * (k > 0 ? 1.08 : 1 / 1.08)); n.hp = Math.min(n.hpMax, n.hpMax * frac);
}

// ---------- el botón (abajo a la derecha, sobre el minimapa) ----------
function nvHabBoton(W, H, u) { const R = 52 * u; return { x: W - R - 10 * u, y: H - 2 * R - 52 * u, r: 28 * u }; }
// pointerdown en el lienzo: si cae en el botón, la usa y no mueve la nave
function nvHabToque(ev) {
  const S = NVP.S, cv = document.getElementById('nv-canvas');
  if (!S || !S.hab || !NV.Habilidad.desbloqueada(NOVA_HABILIDADES, S.nave.rango)) return false;
  const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * cv.width / r.width, y = (ev.clientY - r.top) * cv.height / r.height;
  const b = nvHabBoton(cv.width, cv.height, cv.width / 360);
  if (Math.hypot(x - b.x, y - b.y) > b.r * 1.3) return false;
  nvHabUsa(S);
  return true;
}
function nvHabPintaBoton(c, S, W, H, u) {
  if (!S.hab || !NV.Habilidad.desbloqueada(NOVA_HABILIDADES, S.nave.rango)) return;
  const b = nvHabBoton(W, H, u), lista = nvHabLista(S), col = NV_FAC_COLOR[S.habFac] || '#ffd93d';
  c.save();
  c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.283); c.fillStyle = lista ? col : 'rgba(10,14,40,.8)'; c.globalAlpha = lista ? 0.95 : 0.85; c.fill(); c.globalAlpha = 1;
  c.lineWidth = 4 * u; c.strokeStyle = '#1a0f2e'; c.stroke();
  const falta = NV.Habilidad.falta(S.hab);
  if (falta > 0) { c.beginPath(); c.arc(b.x, b.y, b.r - 3 * u, -Math.PI / 2, -Math.PI / 2 + 6.283 * (1 - falta)); c.lineWidth = 5 * u; c.strokeStyle = col; c.stroke(); }
  if (lista) { c.beginPath(); c.arc(b.x, b.y, b.r + 4 * u + 2 * u * Math.sin(S.t * 6), 0, 6.283); c.lineWidth = 2 * u; c.strokeStyle = '#fff'; c.stroke(); }
  c.textAlign = 'center'; c.font = '800 ' + 9 * u + 'px Baloo 2, sans-serif'; c.fillStyle = '#fff'; c.lineWidth = 3 * u; c.strokeStyle = '#1a0f2e';
  const t = lista ? tr(S.hab.def.nombre) : String(Math.ceil(S.hab.cd || S.hab.activa));
  c.strokeText(t, b.x, b.y + 3 * u); c.fillText(t, b.x, b.y + 3 * u);
  c.restore();
}
// En el mundo: el aura mientras actúa y los espíritus de la Legión
function nvHabPintaMundo(c, S) {
  const h = S.hab, n = S.nave;
  if (!h || h.activa <= 0) return;
  const z = nvZ(S), col = { plasma: '#22e3ff', estampida: '#ff9a3c', radar: '#d6a96a', gesta: '#ffcb3d', bullettime: '#4ade80', directo: '#c084fc', concierto: '#ff6b9a', legion: '#5ef2c0' }[h.efecto.id] || '#fff';
  c.save(); c.globalAlpha = h.efecto.id === 'radar' ? 0.25 : 0.4;
  c.beginPath(); c.arc(n.x, n.y, n.r * 1.35, 0, 6.283); c.lineWidth = 5 * z; c.strokeStyle = col; c.stroke();
  c.globalAlpha = 0.9;
  for (const s of S.espiritus || []) {
    c.beginPath(); c.arc(s.x, s.y, 12 * z, 0, 6.283); c.fillStyle = col; c.fill(); c.lineWidth = 3 * z; c.strokeStyle = '#1a0f2e'; c.stroke();
    if (s.rayo > 0) { s.rayo -= 1 / 60; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.tx, s.ty); c.lineWidth = 3 * z; c.strokeStyle = col; c.stroke(); }
  }
  c.restore();
}

;
// Fans of Nova · Primera misión guiada (adaptador de NV.Guion, dominio/guion.js): cuándo sale, los sucesos de la partida que la avanzan,
// lo que la hace fácil (no te destruyen, el jefe llega antes y con menos vida, la fusión sale segura) y la frase en pantalla con el
// botón «Ya sé jugar». Datos: datos-guion.js. Diseño: docs/nova/primera-mision.md.
'use strict';

// Solo en la primera misión de una campaña nueva, si no la has saltado (nunca con el bot ni en el simulador)
function nvGuionToca() { const c = NVP.camp; return !!c && !NVP.auto && !(c.misiones > 0) && !c.guia; }
function nvGuionInicio(S) { S.guion = nvGuionToca() ? NV.Guion.nuevo() : null; }

// Un suceso de la partida (mueve, baja, chatarra, carta, habilidad, fusion, combo, victoria)
function nvGuion(S, nombre, cantidad) {
  if (!S || !S.guion || !NV.Guion.suceso(S.guion, NOVA_GUION, nombre, cantidad)) return;
  nvGuionSiguiente(S);
}
function nvGuionPaso(S, dt) {
  if (!S.guion) return;
  if (Math.hypot(NVP.entrada.x, NVP.entrada.y) > 0.3 || NVP.teclas.ArrowLeft || NVP.teclas.ArrowRight || NVP.teclas.ArrowUp || NVP.teclas.ArrowDown || NVP.teclas.a || NVP.teclas.d || NVP.teclas.w || NVP.teclas.s) nvGuion(S, 'mueve', dt);
  if (NV.Guion.paso(S.guion, NOVA_GUION, dt)) nvGuionSiguiente(S);
}
function nvGuionSiguiente(S) {
  nvSnd('nvElige', S);
  if (NV.Guion.hecho(S.guion, NOVA_GUION)) nvGuionTermina(S, 'hecha');
}
// Al acabar (o saltarla) no vuelve a salir, y las páginas de ayuda que ya ha contado no salen solas
function nvGuionTermina(S, como) {
  S.guion = null;
  if (NVP.camp) { NVP.camp.guia = como; nvCampGuarda(); }
  if (como === 'hecha' && typeof nvTutoMarca === 'function') nvTutoMarca(['mision', 'cartas', 'fusion', 'habilidad', 'armas']);
}

// ---------- lo que la hace fácil ----------
function nvGuionAguanta(S, r) { return S.guion ? Math.min(r, Math.max(0, S.nave.hp - 1)) : r; }   // no te destruyen
function nvTiempoJefe(S) { return S.guion ? (NV.Guion.llegaJefe(S.guion, NOVA_GUION, S.t) ? S.t : Infinity) : NV_TIEMPO_JEFE; }
function nvGuionJefe(S, j) { if (S.guion) j.hp = j.hpMax = Math.round(j.hpMax * NOVA_GUION.jefeVida); }   // un jefe pequeño
// En el paso de la fusión, si hay una carta de fusión posible, sale seguro (la primera)
function nvGuionCartas(S, cartas, pool) {
  const p = NV.Guion.actual(S.guion, NOVA_GUION);
  if (!p || p.suceso !== 'fusion' || cartas.some(c => c.tipo === 'fusion')) return cartas;
  const f = pool.find(c => c.tipo === 'fusion');
  if (f) { f.rol = cartas[0] && cartas[0].rol; cartas[0] = f; }
  return cartas;
}

// ---------- en pantalla: la frase del paso y «Ya sé jugar» ----------
function nvGuionBoton(W, H, u) { return { x: W - 12 * u - 80 * u, y: 12 * u + 56 * u, w: 80 * u, h: 22 * u }; }
function nvGuionToque(ev) {
  const S = NVP.S, cv = document.getElementById('nv-canvas');
  if (!S || !S.guion) return false;
  const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * cv.width / r.width, y = (ev.clientY - r.top) * cv.height / r.height;
  const b = nvGuionBoton(cv.width, cv.height, cv.width / 360);
  if (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h) return false;
  nvGuionTermina(S, 'saltada');
  return true;
}
function nvGuionPinta(c, S, W, H, u) {
  const p = S.guion && NV.Guion.actual(S.guion, NOVA_GUION);
  if (!p || S.estado !== 'juego') return;
  const b = nvGuionBoton(W, H, u), y = H * 0.72, alto = 46 * u;
  c.save();
  c.fillStyle = 'rgba(10,14,40,.82)'; c.fillRect(16 * u, y - alto / 2, W - 32 * u, alto);
  c.lineWidth = 3 * u; c.strokeStyle = '#ffd93d'; c.strokeRect(16 * u, y - alto / 2, W - 32 * u, alto);
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '700 ' + 12 * u + 'px Baloo 2, sans-serif';
  nvGuionTexto(c, tr(p.txt), W / 2, y, W - 48 * u, 14 * u);
  c.font = '700 ' + 9 * u + 'px Baloo 2, sans-serif'; c.fillStyle = '#ffd93d';
  c.fillText((S.guion.i + 1) + ' / ' + NOVA_GUION.pasos.length, W / 2, y + alto / 2 - 4 * u);
  c.fillStyle = 'rgba(10,14,40,.82)'; c.fillRect(b.x, b.y, b.w, b.h); c.strokeStyle = '#fff'; c.lineWidth = 2 * u; c.strokeRect(b.x, b.y, b.w, b.h);
  c.fillStyle = '#fff'; c.font = '700 ' + 10 * u + 'px Baloo 2, sans-serif'; c.fillText(tr('Ya sé jugar'), b.x + b.w / 2, b.y + b.h * 0.68);
  c.restore();
}
// La frase en dos líneas como mucho, partida por palabras
function nvGuionTexto(c, txt, x, y, ancho, alto) {
  const pal = txt.split(' '), lineas = [''];
  for (const p of pal) { const l = lineas[lineas.length - 1], prueba = l ? l + ' ' + p : p; if (c.measureText(prueba).width > ancho && l) lineas.push(p); else lineas[lineas.length - 1] = prueba; }
  lineas.forEach((l, i) => c.fillText(l, x, y - (lineas.length - 1) * alto / 2 + i * alto - 2 * alto / 14));
}

;
// Fans of Nova · Armas de las naves enemigas: usan los mismos portadores y cargas que las tuyas (railgun, flak, láser y lanzador).
// Cada arma cuesta puntos según su tamaño (S 1, M 2, L 4) y una nave de rango k tiene 1 + 0,7·(k-1); se reparten por sus anclajes.
// El alcance sale de la pantalla (los de más alcance, railgun y misil, llegan casi al borde; la flak, a un tercio) y nada dispara desde fuera.
// Los misiles se pueden derribar con armas cinéticas (nvMisilCerca / nvChocaMisil, que usa armas.js).
'use strict';
// fr: alcance en fracción de media pantalla · cada: segundos entre disparos · dps: daño por segundo y por punto · n: balas por disparo
const NV_ARMA_E = {
  railgun: { fr: 0.95, cada: 3.0, dps: 1.1, n: 1, v: 950, r: 3.5, cargas: ['cinetica', 'energia'] },
  flak: { fr: 0.4, cada: 2.0, dps: 1.1, n: 5, v: 380, r: 3, cargas: ['cinetica', 'termica'] },
  laser: { fr: 0.62, cada: 1.1, dps: 0.9, n: 1, v: 0, r: 0, cargas: ['energia', 'termica'] },
  lanzador: { fr: 0.95, cada: 4.2, dps: 1.1, n: 1, v: 210, r: 5.5, giro: 1.5, cargas: ['explosiva', 'termica'] }
};
const NV_TAM_E = { S: { c: 1, fr: 0.85, cada: 1, r: 1 }, M: { c: 2, fr: 1, cada: 1.15, r: 1.3 }, L: { c: 4, fr: 1.1, cada: 1.3, r: 1.7 } };
const NV_DOCTRINA_E = { rastrero: ['flak', 'laser'], fusilero: ['railgun', 'laser'], sepulturero: ['lanzador', 'railgun', 'flak'] };   // qué suele llevar cada tipo

function nvArmasEnemigo(tipo, rango) {
  const anc = NV_ANCLAJES[tipo];
  if (!anc) return null;
  let resto = Math.round(1 + 0.7 * (rango - 1));
  const modos = [[4, 0.6, 0], [2, 3, 0.4], [0.5, 2, 3], [3, 2, 1]], w = modos[Math.floor(Math.random() * modos.length)], lista = [];
  const libres = anc.slice().sort(() => Math.random() - 0.5), doc = NV_DOCTRINA_E[tipo] || Object.keys(NV_ARMA_E), TT = ['S', 'M', 'L'];
  while (resto > 0 && lista.length < anc.length) {
    const op = TT.filter((t, i) => NV_TAM_E[t].c <= resto && w[i] > 0), tot = op.reduce((a, t) => a + w[TT.indexOf(t)], 0);
    let q = Math.random() * tot, t = op[0];
    for (const o of op) { q -= w[TT.indexOf(o)]; if (q <= 0) { t = o; break; } }
    resto -= NV_TAM_E[t].c;
    const a = libres[lista.length], por = doc[Math.floor(Math.random() * doc.length)], cs = NV_ARMA_E[por].cargas;
    lista.push({ tam: t, portador: por, carga: cs[Math.floor(Math.random() * cs.length)], ax: a[0], ay: a[1], cd: 0.5 + Math.random() * 2 });
  }
  return lista;
}
// Alcance de un arma enemiga: sale de la cámara de referencia (cifra fija, no cambia con la de dibujo), no de la nave.
// Alcance de un arma enemiga. Sin nova-3d, una fracción de la pantalla de referencia (topada al 97 %); con él, el mismo trato que tus armas
// (ADR 255, Arkioner 1-12): el alcance de su portador × el factor de tu rango × su tamaño, sin tope de pantalla.
function nvAlcE(S, w) { return nvModo3d() ? nvAlcE3d(S, w) : nvMediaRef(S)[0] * Math.min(0.97, NV_ARMA_E[w.portador].fr * NV_TAM_E[w.tam].fr); }
const NV_ALC_E_3D = 0.43;   // qué parte del alcance de tus armas tienen las enemigas iguales (una sola cifra para todas, medida con el balance)
function nvAlcE3d(S, w) { return NV_ALC_E_3D * NOVA_ARMAS.portadores[w.portador].alcance * nvFactor(S.nave.rango) * NV_RANGO_TAM[w.tam]; }
function nvAlcMaxE(S, e) { return e.armas.reduce((m, w) => Math.max(m, nvAlcE(S, w)), 0); }

// Un disparo de un arma enemiga contra tu nave desde su anclaje.
function nvDisparaE(S, e, w) {
  const A = NV_ARMA_E[w.portador], T = NV_TAM_E[w.tam], n = S.nave, c = NOVA_ARMAS.cargas[w.carga];
  const px = e.x + w.ax * e.r, py = e.y + w.ay * e.r, d = Math.hypot(n.x - px, n.y - py) || 1, ang = Math.atan2(n.y - py, n.x - px);
  const cada = A.cada * T.cada, dano = A.dps * T.c * cada / A.n * (e.est.interferido > 0 ? NOVA_ARMAS.combos.interferencia.danoEnemigo : 1);   // Interferido: sus armas pegan menos
  w.cd = cada;
  nvSnd(w.portador === 'laser' ? 'nvLaserE' : 'nvDisparoE', S, px, py, 0.8);
  S.fx.push({ t: 0.12, x: px, y: py, r: 6 * T.r * nvZ(S), color: c.color, tipo: 'flash' });
  if (w.portador === 'laser') {   // haz instantáneo
    S.rayosE.push({ x: px, y: py, rx: n.x, ry: n.y, t: 0.12, color: c.color, g: 2 + T.r });
    nvDanoNave(S, dano);
    return;
  }
  for (let i = 0; i < A.n; i++) {
    const a = ang + (A.n > 1 ? (Math.random() - 0.5) * 0.7 : 0), v = A.v * (0.9 + Math.random() * 0.2);
    const b = { x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dano, r: A.r * T.r, vida: nvAlcE(S, w) / v + 0.3, portador: w.portador, carga: w.carga, color: c.color, forma: c.forma };
    if (w.portador === 'lanzador') { b.misil = true; b.muerto = false; b.v = v; b.giro = A.giro; b.vida = 7; }
    S.eproy.push(b);
  }
}
// Disparos sueltos de los jefes, el nido y el capitán: balas cinéticas o de otra carga con el aspecto de las tuyas.
function nvBalaE(S, x, y, vx, vy, dano, r, vida, carga) {
  const c = NOVA_ARMAS.cargas[carga || 'cinetica'];
  S.eproy.push({ x, y, vx, vy, dano, r, vida, portador: 'flak', carga: carga || 'cinetica', color: c.color, forma: c.forma });
}

// ---------- balas enemigas en vuelo ----------
function nvProyectilesEnemigos(S, dt) {
  const n = S.nave;
  for (let i = S.rayosE.length - 1; i >= 0; i--) if ((S.rayosE[i].t -= dt) <= 0) S.rayosE.splice(i, 1);
  for (let i = S.eproy.length - 1; i >= 0; i--) {
    const b = S.eproy[i];
    if (b.muerto) { S.eproy.splice(i, 1); continue; }
    if (b.misil) {   // el misil gira hacia ti, pero con curva lenta: se esquiva o se derriba
      const va = Math.atan2(b.vy, b.vx), na = Math.atan2(n.y - b.y, n.x - b.x);
      let d = na - va; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283;
      const a = va + Math.max(-b.giro * dt, Math.min(b.giro * dt, d));
      b.vx = Math.cos(a) * b.v; b.vy = Math.sin(a) * b.v;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (Math.hypot(b.x - n.x, b.y - n.y) < b.r + n.r) {
      nvDanoNave(S, b.dano);
      if (b.carga === 'explosiva') S.fx.push({ t: 0.3, x: b.x, y: b.y, r: 40 * nvZ(S), color: b.color, tipo: 'onda' });
      S.eproy.splice(i, 1); continue;
    }
    if ((b.vida -= dt) <= 0) S.eproy.splice(i, 1);
  }
}

// ---------- derribar misiles con armas cinéticas ----------
// El misil enemigo más cercano a tiro de esa arma (dentro de su arco), si el arma es cinética.
function nvMisilCerca(S, w, dx, dy, arco, grados, alc) {
  if (w.carga !== 'cinetica') return null;
  let mejor = alc * alc, m = null;
  for (const b of S.eproy) {
    if (!b.misil || b.muerto || !nvDisparable(S, b.x, b.y)) continue;
    const vx = b.x - w.x, vy = b.y - w.y, d2 = vx * vx + vy * vy;
    if (d2 > mejor) continue;
    if (grados < 360) { const dot = (vx * dx + vy * dy) / Math.sqrt(d2 || 1); if (Math.acos(Math.max(-1, Math.min(1, dot))) > arco) continue; }
    mejor = d2; m = b;
  }
  return m;
}
// ¿Esta bala cinética tuya toca un misil? Lo destruye con un pequeño estallido.
function nvChocaMisil(S, b, r) {
  r = r || b.r;
  for (const m of S.eproy) {
    if (!m.misil || m.muerto || Math.hypot(m.x - b.x, m.y - b.y) > m.r + r + 2) continue;
    m.muerto = true;
    S.fx.push({ t: 0.3, x: m.x, y: m.y, r: 26 * nvZ(S), color: '#ffd93d', tipo: 'onda' }, { t: 0.14, x: m.x, y: m.y, r: 10 * nvZ(S), color: '#ffffff', tipo: 'flash' });
    S.nums.push({ x: m.x, y: m.y - 14, t: 0.8, txt: tr('¡Derribado!'), color: '#ffd93d', g: 0 });
    return true;
  }
  return false;
}

// ---------- dibujo ----------
function nvDibujaBalasE(c, S) {
  const z = nvZ(S);
  for (const b of S.eproy) {
    if (!nvVisible(S, b.x, b.y, 40)) continue;   // lo de fuera de la pantalla no se dibuja
    const a = Math.atan2(b.vy, b.vx);
    c.save(); c.translate(b.x, b.y); c.rotate(a);
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = b.color; c.globalAlpha = 0.4; c.lineWidth = b.r * 1.4; c.lineCap = 'round';   // estela
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-Math.hypot(b.vx, b.vy) * (b.misil ? 0.12 : 0.05), 0); c.stroke();
    c.globalAlpha = 1; c.lineCap = 'butt'; c.globalCompositeOperation = 'source-over';
    c.fillStyle = b.color; c.strokeStyle = '#1a0f2e'; c.lineWidth = 1.5 * z;
    if (b.misil) { c.beginPath(); c.moveTo(b.r * 2, 0); c.lineTo(-b.r * 1.4, -b.r * 1.1); c.lineTo(-b.r * 0.8, 0); c.lineTo(-b.r * 1.4, b.r * 1.1); c.closePath(); c.fill(); c.stroke(); }
    else if (b.portador === 'railgun') { c.fillRect(-b.r * 4, -b.r * 0.6, b.r * 8, b.r * 1.2); }
    else { c.rotate(-a); nvFormaCarga(c, b.forma || 'círculo', 0, 0, b.r); c.stroke(); }
    c.restore();
  }
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const r of S.rayosE) { c.strokeStyle = r.color; c.globalAlpha = Math.min(1, r.t * 9); c.lineWidth = (2 + r.g) * z; c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.rx, r.ry); c.stroke(); }
  c.globalAlpha = 1; c.lineCap = 'butt'; c.globalCompositeOperation = 'source-over';
}

;
// Fans of Nova · Navegación de las naves enemigas con armas: vuelan solo hacia delante y giran con curva limitada (no hay vuelo lateral ni marcha atrás).
// Las de corto alcance hacen pasadas (te embisten, disparan y se pasan de largo antes de dar la vuelta); las de medio y largo alcance
// intentan mantener la distancia, dan vueltas a tu alrededor y, si las acosas, huyen en línea recta: con motores mejores las alcanzas.
'use strict';
const NV_VEL_E = 1.05, NV_VEL_RANGO_E = 0.015;   // las naves armadas van más rápidas que su ficha base, y un 1,5 % más por rango

// Estilo de vuelo según el alcance medio de sus armas (ponderado por puntos): corto, medio o largo. Se calcula una vez.
function nvEstiloE(S, e) {
  let a = 0, c = 0;
  for (const w of e.armas) { const p = NV_TAM_E[w.tam].c; a += nvAlcE(S, w) * p; c += p; }
  const f = (a / (c || 1)) / nvMediaRef(S)[0];
  return f < 0.42 ? 'corto' : f < 0.7 ? 'medio' : 'largo';
}
function nvVelE(e) { return e.d.vel * NV_VEL_E * (1 + NV_VEL_RANGO_E * (e.rango - 1)); }

// Un paso de vuelo: decide el rumbo deseado, gira hacia él con el límite de giro y avanza. ang = hacia ti.
function nvNavegaE(S, e, dt, ang, dist, lento) {
  const alc = nvAlcMaxE(S, e);
  const st = e.nav || (e.nav = { est: 'ataque', t: 0, lado: Math.random() < 0.5 ? 1 : -1, fase: Math.random() * 6.28, cambio: 3 + Math.random() * 4, estilo: nvEstiloE(S, e) });
  if (e.proa === undefined) e.proa = e.rumbo !== undefined ? e.rumbo : ang;
  const amp = st.estilo === 'corto' ? 0.18 : st.estilo === 'medio' ? 0.4 : 0.55;
  const bamb = Math.sin(S.t * (1.1 + st.fase * 0.1) + st.fase) * amp;   // zigzag: nunca te enfilan en línea recta
  st.t -= dt;
  if ((st.cambio -= dt) <= 0) { st.cambio = 3 + Math.random() * 5; st.lado = -st.lado; }
  const [obj, vm] = st.estilo === 'corto' ? nvRumboCorto(e, st, ang, dist, alc, bamb) : NV.Navega.rumboADistancia(st, ang, dist, alc, bamb);
  e.proa = NV.Navega.gira(e.proa, obj, 3 / (1 + e.r / 50) * (lento < 1 ? 0.4 : 1) * dt);
  const v = nvVelE(e) * vm * lento;
  e.vx = Math.cos(e.proa) * v; e.vy = Math.sin(e.proa) * v;
  e.x += e.vx * dt; e.y += e.vy * dt;
}
// Los de corto alcance embisten: van a por ti y, al pasar, siguen de largo sin poder frenar y se abren en curva para volver
function nvRumboCorto(e, st, ang, dist, alc, bamb) {
  if (st.est === 'ataque') {
    if (dist < Math.max(e.r * 2.2, alc * 0.4)) { st.est = 'salida'; st.t = 1.1 + Math.random() * 1.3; }
    return [ang + bamb, 1];
  }
  if (st.t <= 0) st.est = 'ataque';
  return [e.proa + st.lado * 0.7, 1.15];
}

;
// Fans of Nova · Enemigos del prototipo: una facción (No-Muertos), tres tipos y un jefe, con su IA y sus oleadas.
// Cifras PROVISIONALES: se iteran con la partida (PLAN-NOVA.md, «Enemigos»).
'use strict';
const NV_ENEM = {
  rastrero:  { nombre: 'Rastrero',  hp: 40,  vel: 100, r: 17, contacto: 5,  chat: 6,  tragable: 1, color: '#9be26b' },
  fusilero:  { nombre: 'Fusilero',  hp: 90,  vel: 74, r: 21, contacto: 7,  chat: 8,  tragable: 3, color: '#d8e6c8' },
  sepulturero: { nombre: 'Sepulturero', hp: 320, vel: 50, r: 32, contacto: 16, chat: 22, tragable: 5, color: '#8a6bd1', esc: 150 },
  asteroide: { nombre: 'Asteroide', hp: 60, vel: 0, r: 30, contacto: 0, chat: 10, tragable: 1, color: '#8a8fa8', pasivo: 1 },
  nido:      { nombre: 'Nido', hp: 700, vel: 0, r: 62, contacto: 14, chat: 90, color: '#7ad06b', pasivo: 0, nido: 1 },
  capitan:   { nombre: 'Capitán', hp: 1100, vel: 78, r: 52, contacto: 22, chat: 140, color: '#b49cff', esc: 200, capitan: 1 },
  jefe:      { nombre: 'Rey de los huesos', hp: 7000, vel: 0, r: 80, contacto: 30, chat: 120, color: '#c8b6ff', esc: 700, resiste: 'cinetica', jefe: 1 }
};
// Oleadas: a partir de `desde` segundos aparece ese tipo cada `cada` segundos (por tandas de `lote`).
const NV_OLEADAS = [
  { tipo: 'rastrero', desde: 0, cada: 3.6, lote: 1 },
  { tipo: 'rastrero', desde: 60, cada: 4, lote: 3 },
  { tipo: 'fusilero', desde: 60, cada: 6, lote: 1 },
  { tipo: 'sepulturero', desde: 150, cada: 14, lote: 1 },
  { tipo: 'fusilero', desde: 200, cada: 6, lote: 2 }
];
const NV_TIEMPO_JEFE = 540;   // el Rey llega a los 11 min aunque no hayas matado a los capitanes (si matas a 3 antes, llega antes)

// Anclajes de las armas enemigas (sus armas y alcances, en armas-enemigas.js).
const NV_ANCLAJES = {   // posiciones sobre la nave, en fracciones del radio
  rastrero: [[0, -0.9], [-0.75, -0.3], [0.75, -0.3], [-0.5, 0.6], [0.5, 0.6], [0, 0.2], [-0.95, 0.3], [0.95, 0.3], [0, 0.9], [-0.3, -0.6], [0.3, -0.6], [0, -0.3]],
  fusilero: [[0, -1.1], [-0.55, 0.1], [0.55, 0.1], [-0.9, 0.8], [0.9, 0.8], [0, 0.3], [-0.3, -0.4], [0.3, -0.4], [-0.7, 0.45], [0.7, 0.45], [0, 0.8], [0, -0.6]],
  sepulturero: [[0, -0.9], [-0.7, -0.6], [0.7, -0.6], [-0.95, 0], [0.95, 0], [-0.7, 0.6], [0.7, 0.6], [0, 0.9], [0, 0], [-0.4, -0.3], [0.4, -0.3], [-0.4, 0.4], [0.4, 0.4], [0, -0.5]]
};
// Naves de todos los tamaños: cada rango es ×1,07 de tamaño (igual que tú), ×1,2 de casco, ×1,12 de daño y ×1,3 de chatarra.
function nvEnemigo(S, tipo, x, y, rango) {
  rango = Math.max(1, Math.min(40, rango || 1));
  let d = NV_ENEM[tipo];
  if (rango > 1) {
    const q = Math.pow(1.12, rango - 1);
    d = Object.assign({}, d, { r: Math.round(d.r * nvFactor(rango)), hp: Math.round(d.hp * Math.pow(1.2, rango - 1)), contacto: Math.round(d.contacto * q), chat: d.chat * Math.pow(1.3, rango - 1) });
    if (d.esc) d.esc = Math.round(d.esc * Math.pow(1.2, rango - 1));
  }
  const e = { tipo, d, rango, x, y, vx: 0, vy: 0, r: d.r, hp: d.hp, hpMax: d.hp, esc: d.esc || 0, escMax: d.esc || 0, resiste: d.resiste || null, est: {}, calor: 0, dot: null, cd: 1 + Math.random(), flash: 0, golpe: 0, fase: Math.random() * 6.28, muerto: false };
  if (S.peligro > 1) { const kp = 1 + 0.25 * (S.peligro - 1); e.hp = e.hpMax = Math.round(e.hp * kp); }   // sectores peligrosos: enemigos más duros
  e.armas = nvArmasEnemigo(tipo, rango);
  nvEnemigoFaccion(S, e);   // enemigos-faccion.js: en un sector de otra facción, sus naves y sus armas
  e.kf = nvFactor(rango);   // el alcance y el tamaño de las balas crecen con la nave, igual que las tuyas
    S.enem.push(e);
  return e;
}
function nvSpawn(S, dt) {
  if (S.jefe || S.jefeSalto) return;
  const n = S.nave, carga = NV.Oleadas.carga(S.enem, n);
  for (const o of NV.Oleadas.tocan(NV_OLEADAS, S.o_t, S.t, dt, carga)) for (let i = 0; i < o.lote; i++) nvSaltoEntra(S, o.tipo, nvRangoRelativo(n.rango), 0.8 + Math.random() * 0.2);
  if (NV.Oleadas.llegaJefe(S.capMuertos, S.t, nvTiempoJefe(S))) {   // guion.js: en la misión guiada llega antes
    S.jefeSalto = true;
    nvSaltoEntra(S, 'jefe', 1, 0.75, j => { S.jefe = j; S.jefeSalto = false; nvJefeNuevo(j); nvGuionJefe(S, j); });
    S.aviso = { t: 3, txt: tr('¡Llega el Rey de los huesos!') };
  }
}

// Los que salen a tu paso son de tu tamaño o algo menores, y de vez en cuando uno mucho mayor del que hay que huir.
function nvRangoRelativo(r) {
  const q = Math.random();
  return Math.max(1, r + (q < 0.25 ? -4 : q < 0.5 ? -2 : q < 0.7 ? -1 : q < 0.85 ? 0 : q < 0.93 ? 1 : q < 0.97 ? 3 : q < 0.99 ? 5 : 8));
}

// ---------- IA ----------
// Cada enemigo, cada paso: el tiempo (dominio/enemigo.js, NV.Enemigo) y luego su comportamiento según lo que sea.
function nvEnemigos(S, dt) {
  for (let i = S.enem.length - 1; i >= 0; i--) {
    const e = S.enem[i];
    if (e.muerto) { S.enem.splice(i, 1); continue; }
    const t = NV.Enemigo.pasaTiempo(e, dt);
    S.stats.dano += t.quemado;
    if (t.muere) { nvMuere(S, e); continue; }
    nvEnemigoActua(S, e, dt);
  }
}
function nvEnemigoActua(S, e, dt) {
  const n = S.nave, dx = n.x - e.x, dy = n.y - e.y, dist = Math.hypot(dx, dy) || 1, ux = dx / dist, uy = dy / dist;
  e.vis = nvDisparable(S, e.x, e.y) && !nvHabOculto(S);   // sin nova-3d, fuera de la pantalla no dispara; siempre, con Fuera del radar tampoco
  if (e.d.nido) return nvNidoEscupe(S, e, dt, ux, uy, dist);   // el nido no se mueve y escupe si te acercas
  if (e.d.pasivo) return;   // las rocas solo estorban: se rompen a tiros
  if (dist > (e.errante ? 900 : 2600) && !e.d.jefe && !e.d.capitan) return nvEnemigoLejos(e, dt);   // lejos: dormido o a lo suyo
  const apagado = e.est.apagon > 0;
  if (e.armas) return nvEnemigoArmado(S, e, dt, ux, uy, dist, apagado);   // las armadas se mueven solas (navegacion-enemiga.js)
  let vx = ux, vy = uy;
  if (e.d.capitan) [vx, vy] = nvCapitan(S, e, dt, ux, uy, dist, apagado);
  else if (e.d.jefe) { nvJefe(S, e, dt, ux, uy, dist, apagado); vx = 0; vy = 0; }   // pilota solo (jefe.js)
  const l = Math.hypot(vx, vy) || 1, v = NV.Enemigo.velocidad(e, apagado);
  e.x += vx / l * v * dt; e.y += vy / l * v * dt;
  // sin daño por choque: solo hacen daño con sus armas
}
function nvNidoEscupe(S, e, dt, ux, uy, dist) {
  if (dist >= 520 || !e.vis) return;
  e.golpe -= dt;
  if (e.golpe <= 0) { e.golpe = 2.2; nvBalaE(S, e.x, e.y, ux * 210, uy * 210, 9, 7, 3, 'termica'); }
}
function nvEnemigoLejos(e, dt) {
  if (!e.errante) return;
  e.fase += dt * 0.2; e.x += Math.cos(e.fase) * 25 * dt; e.y += Math.sin(e.fase) * 25 * dt;
}
// La nave armada orbita a su alcance y cada arma dispara desde su anclaje
function nvEnemigoArmado(S, e, dt, ux, uy, dist, apagado) {
  nvNavegaE(S, e, dt, Math.atan2(uy, ux), dist, apagado ? 0.3 : 1);
  if (apagado) return;
  for (const w of e.armas) {
    if ((w.cd -= dt) > 0 || dist > nvAlcE(S, w) + e.r || !e.vis) continue;
    nvDisparaE(S, e, w);
  }
}
// Salto hiperespacial: la nave entra a toda velocidad desde fuera de la pantalla y frena a una fracción `f` del borde,
// con un destello. Mientras viaja no existe para nadie (ni dispara ni se le puede dar); al llegar, nace de verdad.
const NV_SALTO_T = 0.45;
function nvSaltoEntra(S, tipo, rango, f, alLlegar) {
  nvSnd(tipo === 'jefe' ? 'nvJefeLlega' : 'nvSalto', S);
  const n = S.nave, [hw, hh] = nvMediaNace(S), a = Math.random() * 6.283, ca = Math.cos(a), sa = Math.sin(a);
  const borde = Math.min(hw / Math.abs(ca || 1e-6), hh / Math.abs(sa || 1e-6));   // distancia al borde de la pantalla en esa dirección
  const x = n.x + ca * borde * f, y = n.y + sa * borde * f;
  const base = Math.hypot(hw, hh) * 1.6, lejos = nvModo3d() ? NV.Camara.lejosSalto(hw, hh, borde * f, base) : base;   // con nova-3d el salto parte de fuera de todas las vistas
  S.saltos.push({ tipo, rango, x0: x + ca * lejos, y0: y + sa * lejos, x, y, ang: a + Math.PI, t: 0, alLlegar });
}
function nvSaltos(S, dt) {
  for (let i = S.saltos.length - 1; i >= 0; i--) {
    const s = S.saltos[i]; s.t += dt;
    if (s.t < NV_SALTO_T) continue;
    S.saltos.splice(i, 1);
    const e = nvEnemigo(S, s.tipo, s.x, s.y, s.rango); e.rumbo = s.ang;
    S.fx.push({ t: 0.25, x: s.x, y: s.y, r: e.r * 2.2, color: '#bff4ff', tipo: 'flash' }, { t: 0.45, x: s.x, y: s.y, r: e.r * 2.4, color: '#6fe3ff', tipo: 'onda' });
    if (s.alLlegar) s.alLlegar(e);
  }
}
// Posición de una nave en pleno salto: frena de golpe al final (curva de salida).
function nvSaltoPos(s) { const k = 1 - Math.pow(1 - Math.min(1, s.t / NV_SALTO_T), 3); return [s.x0 + (s.x - s.x0) * k, s.y0 + (s.y - s.y0) * k]; }
// El capitán patrulla, se come las rocas que encuentra (cada dos sube de rango y crece) y persigue y dispara si te acercas.
function nvCapitan(S, e, dt, ux, uy, dist, apagado) {
  e.vida = (e.vida || 0) + dt;
  if (e.vida > 100 * e.rango && e.rango < 1 + Math.floor(S.t / 100)) nvCapitanSube(e);
  if (dist < 1000) {
    e.cd -= dt * (apagado ? 0 : 1);
    if (e.cd <= 0 && dist < 700 && e.vis) { e.cd = Math.max(1.6, 3.6 - 0.35 * e.rango); for (const da of [-0.18, 0, 0.18]) { const a = Math.atan2(uy, ux) + da; nvBalaE(S, e.x, e.y, Math.cos(a) * 260, Math.sin(a) * 260, 8 + 2 * e.rango, 6, 3); } }
    return [ux * (dist > 260 ? 1 : 0.1) - uy * 0.35, uy * (dist > 260 ? 1 : 0.1) + ux * 0.35];
  }
  return [Math.cos(e.fase += dt * 0.3), Math.sin(e.fase)];   // patrulla; crece con el reloj
}
function nvCapitanSube(e) {
  e.rango++; e.r *= 1.1; e.hpMax *= 1.3; e.hp = Math.min(e.hpMax, e.hp + e.hpMax * 0.25); e.d = Object.assign({}, e.d, { contacto: e.d.contacto + 4 });
}
function nvMuere(S, e) {
  e.muerto = true; S.stats.muertos++; S.kills.push(S.t);
  nvGuion(S, 'baja');   // guion.js
  const grande = e.d.jefe || e.d.capitan || e.d.nido;
  if (grande) nvSnd('nvBoomGrande', S, e.x, e.y); else nvSnd('nvBoom', S, e.x, e.y, Math.min(1.3, 0.7 + e.r / 80));
  if (e.d.capitan) S.capMuertos++;
  // un enemigo con calor acumulado revienta y quema en área en proporción a ese calor (la onda no calienta a los vecinos)
  if (e.calor >= 10 && !e.d.pasivo) { const k = e.calor; e.calor = 0; nvExplosion(S, e.x, e.y, 40 + k * 0.5, k * 1.2, { carga: 'termica', tam: 0 }, e, true); }
  nvChatarra(S, e.x, e.y, e.d.pasivo || grande ? e.d.chat : nvValorKill(e.d.chat, e.rango, S.nave.rango));
  nvMuereEstalla(S, e);
  if (!e.d.pasivo && nvVisible(S, e.x, e.y, e.r, true)) nvTrozos(S, e, e.d.capitan || e.d.nido ? 6 : 4);   // revienta en pedazos
  if (e.d.jefe) nvAcaba(S, 'victoria', e.x, e.y, e.r);
}
// La onda, el destello y las chispas al morir (solo dibujo)
function nvMuereEstalla(S, e) {
  const z = nvZ(S);
  S.fx.push({ t: 0.4, x: e.x, y: e.y, r: e.r * 1.6, color: e.d.color, tipo: 'onda' });
  S.fx.push({ t: 0.25, x: e.x, y: e.y, r: e.r * 1.1, color: '#ffe9a8', tipo: 'flash' });
  for (let i = 0; i < 10 + Math.min(14, e.rango); i++) { const a = Math.random() * 6.283, v = (80 + Math.random() * 260) * Math.max(z, e.r / 24); S.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.5 + Math.random() * 0.4, color: i % 3 ? e.d.color : '#ffd93d', s: Math.max(3 * z, e.r * 0.12) }); }
}
// La chatarra queda flotando hasta que la nave se acerca (imán).
function nvChatarra(S, x, y, valor) {
  valor *= 1 + (S.chatExtra || 0);
  const k = Math.max(1, Math.min(6, Math.round(valor / 4)));
  for (let i = 0; i < k; i++) S.restos.push({ x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 30, v: valor / k, t: 0, ang: Math.random() * 6.28 });
}
function nvDanoNave(S, d) {
  if (nvHabProtege(S)) return;   // habilidad.js: Escudo de plasma y Estampida
  const n = S.nave, rd = d * (1 - (S.mejoras.blindaje || 0)) * (1 + 0.15 * ((S.peligro || 1) - 1));
  let r = rd;
  if (n.esc && n.esc.hp > 0) { const a = Math.min(n.esc.hp, r); n.esc.hp -= a; r -= a; n.esc.sin = 3; }
  if (NVP.inmortal) r = 0;   // ?inmortal=1: escenario de pruebas de rendimiento, no te matan (los enemigos siguen disparando y el daño se cuenta)
  if (r > 0) nvSnd('nvGolpeNave', S);
  r = nvGuionAguanta(S, r);   // guion.js: en la misión guiada no te destruyen
  n.hp -= r; n.golpeado = 0.15; S.stats.recibido += rd;
  if (S.cap === 'twitchking' && !nvHabActua(S, 'directo')) S.kills = [];   // el hype se pierde al recibir daño (no en Directo)
  if (n.hp <= 0 && S.cap === 'necrolord' && !S.revivido) { S.revivido = true; n.hp = n.hpMax * 0.5; S.aviso = { t: 2.5, txt: tr('¡Renaces!') }; return; }
  if (n.hp <= 0 && S.estado === 'juego') nvAcaba(S, 'derrota');
}

;
// Fans of Nova · El piloto del Rey de los huesos: se mueve y ataca como una persona (ve con retraso, rodea, apunta con adelanto, cambia de lado y se equivoca).
// Sus ataques avisan (línea de apuntado, huecos en los anillos): el sitio donde te pones decide si los esquivas. Sin naves de refuerzo salvo una vez, al caer a la mitad.
'use strict';
const NV_JEFE = { reaccion: 0.35, vel: 135, distIdeal: 0.5, balaRafaga: 330, balaCanon: 720, avisoCanon: 1.3, giroCanon: 2.2 };

function nvJefeNuevo(e) {
  e.pil = { lado: Math.random() < 0.5 ? 1 : -1, tLado: 2 + Math.random() * 2, tReac: 0, ve: null, bvx: 0, bvy: 0, tAtaque: 3, cola: [], ult: '', tele: null, quieto: 0, mitad: false };
}
// Ángulo hacia la nave del jugador con adelanto (a dónde estará cuando llegue la bala) y un pequeño error humano.
function nvJefeApunta(S, e, vb, error) {
  const n = S.nave, d = Math.hypot(n.x - e.x, n.y - e.y), t = d / vb;
  return Math.atan2(n.y + n.vy * t - e.y, n.x + n.vx * t - e.x) + (Math.random() - 0.5) * 2 * error;
}
function nvJefeAnillo(S, e, k, hueco, rumbo, v) {   // anillo de balas con un hueco por el que cabe la nave
  for (let i = 0; i < k; i++) {
    let a = i * 6.283 / k - rumbo; a = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(a) < hueco) continue;
    nvBalaE(S, e.x, e.y, Math.cos(i * 6.283 / k) * v, Math.sin(i * 6.283 / k) * v, 9, 6, 3.4, 'em');
  }
}
function nvJefeElige(S, e, dist, f2) {
  const p = e.pil, n = S.nave, ideal = nvMediaRef(S)[0] * NV_JEFE.distIdeal;
  const op = [['rafaga', 3], ['canon', dist > ideal * 0.7 ? 3 : 1], ['anillo', dist < ideal ? 3 : 1]];
  if (f2) op.push(['barrido', 2]);
  const lista = op.filter(o => o[0] !== p.ult);
  let q = Math.random() * lista.reduce((s, o) => s + o[1], 0), id = lista[0][0];
  for (const o of lista) { q -= o[1]; if (q <= 0) { id = o[0]; break; } }
  p.ult = id;
  if (id === 'rafaga') for (let i = 0; i < (f2 ? 5 : 4); i++) p.cola.push({ t: 0.25 + 0.2 * i, f: () => { const a = nvJefeApunta(S, e, NV_JEFE.balaRafaga, 0.05); nvSnd('nvDisparoE', S, e.x, e.y, 0.8); nvBalaE(S, e.x, e.y, Math.cos(a) * NV_JEFE.balaRafaga, Math.sin(a) * NV_JEFE.balaRafaga, 9, 6, 3, 'em'); } });
  else if (id === 'canon') { p.tele = { a: Math.atan2(n.y - e.y, n.x - e.x), t: 0, T: NV_JEFE.avisoCanon }; nvSnd('nvLaserE', S, e.x, e.y, 0.9); }
  else if (id === 'anillo') {
    const rumbo = Math.atan2(n.y - e.y, n.x - e.x) + (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 0.6);   // el hueco no está donde estás: hay que moverse
    p.cola.push({ t: 0.7, f: () => nvJefeAnillo(S, e, f2 ? 22 : 16, 0.5, rumbo, 200) });
    if (f2) p.cola.push({ t: 1.4, f: () => nvJefeAnillo(S, e, 22, 0.5, rumbo + 3.14 + 0.3, 200) });   // segundo anillo con el hueco al otro lado
    e.pil.aviso = { t: 0.7, rumbo };
  } else for (let i = 0; i < 14; i++) p.cola.push({ t: 0.4 + 0.1 * i, f: () => {   // barrido: abanico que cruza la pantalla
    const a = nvJefeApunta(S, e, 300, 0) - 0.7 + 1.4 * i / 13;
    nvBalaE(S, e.x, e.y, Math.cos(a) * 300, Math.sin(a) * 300, 9, 6, 3, 'em'); } });
  p.tAtaque = (f2 ? 1.6 : 2.4) + Math.random() * 0.9;
}
// Devuelve nada: el jefe se mueve solo (su velocidad tiene inercia). `apagado`: el apagón lo deja a la deriva.
function nvJefe(S, e, dt, ux, uy, dist, apagado) {
  if (!e.pil) nvJefeNuevo(e);
  const p = e.pil, f2 = e.hp < e.hpMax / 2;
  // refuerzos: solo una vez, al caer a la mitad
  if (f2 && !p.mitad) { p.mitad = true; for (let i = 0; i < 2; i++) nvEnemigo(S, 'rastrero', e.x + (i ? 70 : -70), e.y + 40); }
  if (apagado) { p.bvx *= 1 - Math.min(1, dt * 0.8); p.bvy *= 1 - Math.min(1, dt * 0.8); p.tele = null; }
  else nvJefePilota(S, e, p, dt, dist, f2);
  e.x += p.bvx * dt; e.y += p.bvy * dt;
}
// Lo que hace el jefe despierto: ve con retraso, se mueve hacia su distancia ideal girando a un lado, ataca y apunta el cañón
function nvJefePilota(S, e, p, dt, dist, f2) {
  const n = S.nave;
  if ((p.tReac -= dt) <= 0 || !p.ve) { p.tReac = NV_JEFE.reaccion + Math.random() * 0.15; p.ve = { x: n.x, y: n.y }; }   // lo que ve llega con retraso de reacción
  if ((p.tLado -= dt) <= 0) { p.lado = -p.lado; p.tLado = 1.8 + Math.random() * 2.7; }
  const [vx, vy] = NV.Jefe.velocidad(p, e, nvMediaRef(S)[0] * NV_JEFE.distIdeal, f2, NV_JEFE);
  p.bvx += (vx - p.bvx) * Math.min(1, dt * 1.6); p.bvy += (vy - p.bvy) * Math.min(1, dt * 1.6);
  if (p.quieto > 0) p.quieto -= dt;
  if (!p.tele && !p.cola.length && (p.tAtaque -= dt) <= 0 && e.vis) nvJefeElige(S, e, dist, f2);   // ataques
  if (p.tele) nvJefeCanon(S, e, p, dt);
  for (let i = p.cola.length - 1; i >= 0; i--) if ((p.cola[i].t -= dt) <= 0) { const o = p.cola.splice(i, 1)[0]; if (e.vis) o.f(); }
  if (p.aviso && (p.aviso.t -= dt) <= 0) p.aviso = null;
}
// El cañón: sigue al jugador con giro limitado y en los últimos 0,4 s fija el tiro; al acabar dispara y el jefe se queda quieto 1 s
function nvJefeCanon(S, e, p, dt) {
  const t = p.tele, n = S.nave;
  t.t += dt;
  if (t.t < t.T - 0.4) t.a = NV.Jefe.giraCanon(t.a, Math.atan2(n.y - e.y, n.x - e.x), NV_JEFE.giroCanon * dt);
  if (t.t < t.T) return;
  nvSnd('nvDisparoE', S, e.x, e.y, 1);
  nvBalaE(S, e.x, e.y, Math.cos(t.a) * NV_JEFE.balaCanon, Math.sin(t.a) * NV_JEFE.balaCanon, 34, 10, 1.8, 'energia');
  p.tele = null; p.quieto = 1;
}
// La línea de apuntado del cañón y el hueco del anillo, para que se pueda leer.
function nvDibujaJefe(c, S) {
  const z = nvZ(S);
  for (const e of S.enem) {
    const p = e.pil; if (!p || e.muerto) continue;
    if (p.tele) {
      const t = p.tele, k = Math.min(1, t.t / t.T), fijo = t.t >= t.T - 0.4;
      c.save(); c.globalAlpha = 0.25 + 0.5 * k; c.strokeStyle = fijo ? '#ffffff' : '#4aa8ff'; c.lineWidth = (fijo ? 5 : 2.5) * z; c.setLineDash([14 * z, 10 * z]);
      c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x + Math.cos(t.a) * 1600, e.y + Math.sin(t.a) * 1600); c.stroke(); c.restore();
    }
    if (p.aviso) {
      c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#b46bff'; c.lineWidth = 3 * z; c.setLineDash([8 * z, 8 * z]);
      c.beginPath(); c.arc(e.x, e.y, e.r + 40 * z, p.aviso.rumbo - 0.5, p.aviso.rumbo + 0.5); c.stroke(); c.restore();
    }
  }
}

;
// Fans of Nova · Cartas de rango: arma nueva, mejora, fusión o defensa, con el pool inclinado por sinergia (PLAN-NOVA.md, «El pool inclinado»).
// Cada carta es { tipo, titulo, detalle, carga, tendencia, peso, aplicar() }.
'use strict';
// Las armas nuevas salen del tamaño que toca a tu rango (más tarde, medianas y grandes); el taller de la estación las une o las divide.
function nvTamNuevo(rango) { return rango >= 18 ? 'L' : rango >= 9 ? 'M' : 'S'; }
const NV_CARGAS = ['cinetica', 'energia', 'termica', 'em', 'explosiva'];
// Las cargas que tienen sentido en ese portador (railgun de iones sí; láser cinético no).
function nvCargasDe(portador) { const p = NOVA_ARMAS.portadores[portador]; return (p && p.admite) || NV_CARGAS; }
// Prototipo: todas las ranuras de armas admiten los cinco portadores, para probar toda la matriz de fusiones (en el juego real manda la plantilla de la facción).
const NV_TIPOS_LIBRES = ['railgun', 'flak', 'laser', 'lanzador', 'drones'];
const NV_MEJORAS_SISTEMA = [
  { id: 'dano', cat: 'of', titulo: 'Munición mejorada', detalle: 'Todas las armas hacen un 8 % más de daño', max: 40, aplicar: S => { S.mejoras.dano = (S.mejoras.dano || 1) * 1.08; } },
  { id: 'cadencia', cat: 'of', titulo: 'Cargador rápido', detalle: 'Todas las armas disparan un 6 % más rápido', max: 25, aplicar: S => { S.mejoras.cadencia = (S.mejoras.cadencia || 1) * 1.06; } },
  { id: 'robo', cat: 'de', titulo: 'Sifón de casco', detalle: 'Un 1 % más del daño que haces repara tu casco', max: 25, aplicar: S => { S.mejoras.robo = (S.mejoras.robo || 0) + 0.01; } },
  { id: 'casco', cat: 'de', titulo: 'Casco reforzado', detalle: 'Casco +10 % y se repara un 30 %', max: 25, aplicar: S => { S.nave.hpMax = Math.round(S.nave.hpMax * 1.1); S.nave.hp = Math.min(S.nave.hpMax, S.nave.hp + S.nave.hpMax * 0.3); } },
  { id: 'regen', cat: 'de', titulo: 'Reparación automática', detalle: 'El casco se repara solo un poco más cada segundo', max: 20, aplicar: S => { S.mejoras.regen = (S.mejoras.regen || 0) + 0.6; } },
  { id: 'vel', cat: 'ut', titulo: 'Motores afinados', detalle: 'La nave va un 5 % más rápido', max: 15, aplicar: S => { S.mejoras.vel = (S.mejoras.vel || 1) * 1.05; } },
  { id: 'iman', cat: 'ut', titulo: 'Imán de chatarra', detalle: 'La chatarra te alcanza desde más lejos', max: 12, aplicar: S => { S.mejoras.iman = (S.mejoras.iman || 0) + 1; } }
];

// Variantes de un portador que están en el pool (la básica es la de id null).
function nvVariantesPool(portador) {
  const out = [];
  if (nvEnPool('arma:' + portador + ':base')) out.push({ id: 'arma:' + portador + ':base', variante: null, rareza: 'comun' });
  for (const v of NOVA_VARIANTES) if (v.portador === portador && v.tipoArma !== 'insignia' && nvEnPool('arma:' + portador + ':' + v.id)) out.push({ id: 'arma:' + portador + ':' + v.id, variante: v.id, rareza: v.rareza });
  return out;
}
// Cuánto «encaja» un arma nueva con lo que llevas: ×1,5 por portador o carga repetidos, hasta ×4.
function nvPesoTendencia(S, portador, carga) {
  let k = 1;
  for (const w of S.nave.armas) { if (w.portador === portador) k *= 1.5; if (w.carga === carga) k *= 1.5; }
  return nvAura(S, 'remake') ? 1 + (Math.min(4, k) - 1) * 0.5 : Math.min(4, k);   // Remake (La Directora): el pool se inclina menos
}
// Todas las cartas que pueden salir ahora, con su peso. El orden importa (el sorteo recorre la lista): armas y defensas por ranura libre,
// mejoras de arma, mejoras de sistema y fusiones. Las reglas de las fusiones están en dominio/cartas.js (NV.Cartas).
function nvCandidatas(S) {
  const n = S.nave, out = [], libres = nvRanuras(n.rango, S).filter(r => !n.armas.some(w => w.slot === r.id));
  for (const sl of libres) {
    if (sl.cara !== 'popa') for (const portador of NV_TIPOS_LIBRES) nvCandidatasArma(S, sl, portador, out);   // el pool lleva todas las armas: las desbloqueadas y no retiradas en el Arsenal
    if (sl.tipos.includes('defensa')) nvCandidatasDefensa(S, sl, out);
  }
  const act = n.armas.filter(w => w.portador !== 'defensa');
  for (const w of act) if (w.nivel < NOVA_ARMAS.mejora.maxNiveles) out.push(nvCartaMejora(w));
  nvCandidatasSistema(S, act, !out.some(o => o.tipo === 'arma'), out);
  for (const [a, b, f] of NV.Cartas.fusiones(act, NOVA_ARMAS.fusiones)) out.push(nvCartaFusion(S, a, b, f));
  return out;
}
// Un arma nueva de ese portador en la ranura `sl`: una carta por carga y variante del pool
function nvCandidatasArma(S, sl, portador, out) {
  const n = S.nave, vars = nvVariantesPool(portador), suma = vars.reduce((t, v) => t + NOVA_RAREZAS[v.rareza].peso, 0);
  for (const carga of nvCargasDe(portador)) {
    const tend = nvPesoTendencia(S, portador, carga);
    for (const v of vars) {
      const R = NOVA_RAREZAS[v.rareza], V = v.variante ? NV_VAR_ID[v.variante] : null;
      if (V && V.carga && V.carga !== carga) continue;   // las armas de facción tienen su carga propia
      out.push({ tipo: 'arma', cat: 'of', ic: ['arma', v.variante || portador], rareza: v.rareza, peso: tend * nvAfinidad(S, portador) * (n.armas.length ? 0.35 : 1) * (R.peso * nvPesoPool(v.id) / suma) / NV_TIPOS_LIBRES.length / 2, carga, tendencia: tend > 1.4,
        titulo: (V ? tr(V.nombre) : tr(NOVA_ARMAS.portadores[portador].nombre)) + ' · ' + tr(NOVA_ARMAS.cargas[carga].nombre),
        detalle: tr('Nueva en la ranura') + ' ' + tr(sl.cara) + ' (' + nvTamNuevo(n.rango) + '). ' + tr(V ? V.efecto : NOVA_ARMAS.portadores[portador].fuerte),
        aplicar: () => { const w = nvArmaNueva(sl, portador, carga, null, nvTamNuevo(n.rango)); if (V) w.variante = V.id; n.armas.push(w); } });
    }
  }
}
function nvCandidatasDefensa(S, sl, out) {
  const n = S.nave, ocupa = carga => n.armas.push({ slot: sl.id, cara: sl.cara, tam: sl.tam, portador: 'defensa', carga, nivel: 0, cd: 0 });
  if (!n.esc && nvEnPool('def:escudo')) out.push({ tipo: 'defensa', cat: 'de', ic: ['sis', 'escudo'], peso: 1.2 * nvPesoPool('def:escudo'), rareza: 'rara', carga: 'energia', titulo: tr('Escudo'), detalle: tr('Absorbe 200 de daño y se regenera si pasas 3 s sin que te peguen'), aplicar: () => { n.esc = { hp: 200, cap: 200, reg: 15, sin: 0 }; ocupa('energia'); } });
  if (!S.mejoras.blindaje && nvEnPool('def:blindaje')) out.push({ tipo: 'defensa', cat: 'de', ic: ['sis', 'blindaje'], peso: 1 * nvPesoPool('def:blindaje'), rareza: 'rara', carga: 'cinetica', titulo: tr('Blindaje'), detalle: tr('Recibes un 25 % menos de daño'), aplicar: () => { S.mejoras.blindaje = 0.25; ocupa('cinetica'); } });
}
function nvCartaMejora(w) {
  return { tipo: 'mejora', cat: 'of', ic: ['arma', w.portador], peso: 0.9, carga: w.carga, titulo: tr('Mejora') + ': ' + nvNombreArma(w), detalle: tr('+25 % de daño') + ' (' + (w.nivel + 1) + '/' + NOVA_ARMAS.mejora.maxNiveles + ')', aplicar: () => { w.nivel++; } };
}
// Mejoras pequeñas de sistema; con todas las ranuras llenas (`llenas`) pasan a ser lo normal
function nvCandidatasSistema(S, act, llenas, out) {
  for (const m of NV_MEJORAS_SISTEMA) {
    if (!nvEnPool('sis:' + m.id) || (S.sist[m.id] || 0) >= m.max || (m.id === 'robo' && !act.length)) continue;
    out.push({ tipo: 'sistema', cat: m.cat, ic: ['sis', m.id], peso: (llenas ? 1.6 : 0.5) * nvPesoPool('sis:' + m.id), carga: 'cinetica', titulo: tr(m.titulo), detalle: tr(m.detalle), aplicar: () => { m.aplicar(S); S.sist[m.id] = (S.sist[m.id] || 0) + 1; } });
  }
}
function nvCartaFusion(S, a, b, f) {
  return { tipo: 'fusion', cat: 'of', ic: ['sis', 'fusion'], peso: 3 * (nvAura(S, 'remake') ? 2 : 1), carga: f.carga, tendencia: true, titulo: tr('Fusión') + ': ' + tr(f.nombre), detalle: tr(f.efecto) + '. ' + tr('Ocupa una ranura y rinde lo de dos'),
    aplicar: () => NV.Cartas.fusiona(S.nave.armas, a, b, f) };
}
// Cuatro cartas: una ofensiva, una defensiva, una de utilidad y una al azar.
function nvElige(pool) {
  if (!pool.length) return null;
  const total = pool.reduce((s, c) => s + c.peso, 0);
  let r = Math.random() * total, i = 0;
  while (i < pool.length - 1 && (r -= pool[i].peso) > 0) i++;
  return pool[i];
}
// Una carta para un rol (ofensiva, defensiva, utilidad o al azar). Si hay una ranura libre, la ofensiva es siempre un arma (o una fusión).
function nvCartaRol(rol, pool) {
  if (rol === 'of') {
    const armas = pool.filter(c => c.tipo === 'arma'), fus = pool.filter(c => c.tipo === 'fusion');
    return armas.length ? (fus.length && Math.random() < 0.5 ? nvElige(fus) : nvElige(armas)) : nvElige(pool.filter(c => c.cat === 'of'));
  }
  return rol === 'azar' ? nvElige(pool) : nvElige(pool.filter(c => c.cat === rol));
}
const NV_ROLES = ['of', 'de', 'ut', 'azar'];
function nvTresCartas(S) {
  let pool = nvCandidatas(S);
  const todas = pool;
  const elegidas = [];
  for (const rol of NV_ROLES) {
    const c = nvCartaRol(rol, pool);
    if (!c) continue;
    c.rol = rol; elegidas.push(c); pool = pool.filter(x => x !== c && x.titulo !== c.titulo);
  }
  return S.guion ? nvGuionCartas(S, elegidas, todas) : elegidas;   // guion.js: la fusión sale segura en su paso
}
function nvAbrirCartas(S) {
  S.estado = 'cartas';
  S.cartas = nvTresCartas(S);
  nvLiderCartas(S);   // lideres.js: MemeLord
  S.rr = S.cartas.map(() => S.cap === 'epicchampion' ? 0 : 1 + (S.rerollExtra || 0));   // cada carta tiene sus propias repeticiones
  if (!S.cartas.length) { S.estado = 'juego'; return; }
  nvSnd('nvCartas', S);
}
function nvElegirCarta(S, i) {
  const c = S.cartas && S.cartas[i];
  if (!c) return;
  c.aplicar(); nvSnd('nvElige', S);
  nvGuion(S, 'carta'); if (c.tipo === 'fusion') nvGuion(S, 'fusion');   // guion.js
  S.stats.cartas.push(c.titulo);
  nvAjustaTamanos(S);
  S.cartas = null; S.estado = 'juego';
}
// Cambia SOLO la carta i por otra del mismo rol; las demás se quedan. No sale ninguna de las que ya ves.
function nvRerollCarta(S, i) {
  if (S.estado !== 'cartas' || !S.cartas || !S.cartas[i] || !(S.rr[i] > 0)) return false;
  const vistas = S.cartas.map(c => c.titulo), c = nvCartaRol(S.cartas[i].rol, nvCandidatas(S).filter(x => !vistas.includes(x.titulo)));
  if (!c) return false;
  c.rol = S.cartas[i].rol;
  S.rr[i]--;
  S.cartas = S.cartas.map((x, j) => j === i ? c : x);
  return true;
}
// Cada arma crece con su ranura (S→M→L según el rango).
function nvAjustaTamanos(S) {
  const sl = nvRanuras(S.nave.rango, S);
  // el tamaño ya es del arma (se cambia en la estación): nada que ajustar al subir de rango
}

// ---------- estación: cambiar el arma de una ranura (cuesta chatarra de la cartera) ----------
const NV_PRECIO_TAM = { S: 40, M: 90, L: 180 };
function nvOfertasEstacion(S, slotId) {
  const sl = nvRanuras(S.nave.rango, S).find(r => r.id === slotId), tipos = NV_TIPOS_LIBRES.filter(t => nvVariantesPool(t).length), out = [];
  const tam = (S.nave.armas.find(w => w.slot === slotId) || { tam: 'S' }).tam;
  for (let i = 0; i < 40 && out.length < 3; i++) {
    const p = tipos[Math.floor(Math.random() * tipos.length)], cs = nvCargasDe(p); let c = cs[Math.floor(Math.random() * cs.length)];
    const vs = nvVariantesPool(p), tot = vs.reduce((t, v) => t + NOVA_RAREZAS[v.rareza].peso, 0);
    let r = Math.random() * tot, v = vs[0];
    for (const x of vs) { v = x; if ((r -= NOVA_RAREZAS[x.rareza].peso) <= 0) break; }
    if (v.variante && NV_VAR_ID[v.variante].carga) c = NV_VAR_ID[v.variante].carga;
    if (!out.some(o => o.portador === p && o.carga === c && o.variante === v.variante)) out.push({ portador: p, carga: c, variante: v.variante, rareza: v.rareza, precio: Math.round(NV_PRECIO_TAM[tam] * NOVA_RAREZAS[v.rareza].precio), slot: sl });
  }
  return out;
}
function nvCompraArma(S, oferta, viejo) {
  if (S.cartera < oferta.precio) return false;
  S.cartera -= oferta.precio;
  const n = S.nave, w = nvArmaNueva(oferta.slot, oferta.portador, oferta.carga, null, viejo.tam);
  if (oferta.variante) w.variante = oferta.variante;
  w.nivel = viejo.nivel;   // la mejora se conserva; la fusión no
  n.armas.splice(n.armas.indexOf(viejo), 1, w);
  return true;
}

// ---------- taller de la estación: 2 pequeñas = 1 mediana, 2 medianas = 1 grande, y al revés (dividir necesita una ranura libre) ----------
const NV_SIG_TAM = { S: 'M', M: 'L' }, NV_ANT_TAM = { M: 'S', L: 'M' };
function nvPuedeUnir(a, b) { return a && b && a !== b && a.tam === b.tam && !!NV_SIG_TAM[a.tam] && a.portador !== 'defensa' && b.portador !== 'defensa'; }
function nvUneArmas(S, a, b) {
  if (!nvPuedeUnir(a, b)) return false;
  a.tam = NV_SIG_TAM[a.tam]; a.nivel = Math.max(a.nivel, b.nivel);
  if (!a.fusion && b.fusion) { a.fusion = b.fusion; a.portador = b.portador; a.carga = b.carga; }
  S.nave.armas.splice(S.nave.armas.indexOf(b), 1);
  return true;
}
function nvRanuraLibre(S, portador) {
  return nvRanuras(S.nave.rango, S).find(r => r.cara !== 'popa' && !S.nave.armas.some(w => w.slot === r.id) && r.tipos.includes(portador));
}
function nvDivideArma(S, a) {
  const sl = a.portador !== 'defensa' && NV_ANT_TAM[a.tam] ? nvRanuraLibre(S, a.portador) : null;
  if (!sl) return false;
  const t = NV_ANT_TAM[a.tam], b = nvArmaNueva(sl, a.portador, a.carga, null, t);
  b.nivel = a.nivel; a.tam = t; a.fusion = null;
  S.nave.armas.push(b);
  return true;
}

;
// Fans of Nova · El mundo de la partida: mapa grande con asteroides (se comen), pecios, nidos que sueltan enemigos, capitanes que crecen,
// estaciones donde cambiar armas y el Rey de los huesos al final. Todo se coloca al empezar con el azar de la partida.
'use strict';
const NV_MUNDO = { asteroides: 130, pecios: 18, pecioRaro: 5, nidos: 9, capitanes: 4, estaciones: 5, nebulosas: 18, naves: 90 };

function nvGeneraMundo(S) {
  const R = NV_ARENA, puestos = [];
  // un sitio libre: a más de `sep` de lo ya colocado y a más de `minC` del centro (donde empiezas)
  const sitio = (minC, maxC, sep) => {
    for (let i = 0; i < 80; i++) {
      const a = Math.random() * 6.283, r = minC + Math.sqrt(Math.random()) * (maxC - minC), x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (puestos.every(p => Math.hypot(p.x - x, p.y - y) > sep + p.r)) { puestos.push({ x, y, r: sep }); return { x, y }; }
    }
    return { x: 0, y: R * 0.5 };
  };
  S.pecios = []; S.estaciones = []; S.nebulosas = [];
  for (let i = 0; i < NV_MUNDO.estaciones; i++) { const p = i === 0 ? sitio(650, 900, 160) : sitio(900, R * 0.9, 600); S.estaciones.push({ x: p.x, y: p.y, r: 72, cd: 0 }); }
  for (let i = 0; i < NV_MUNDO.nidos; i++) { const p = sitio(1300, R * 0.95, 450); const e = nvEnemigo(S, 'nido', p.x, p.y); e.vivos = 0; e.cdNido = 2; }
  for (let i = 0; i < NV_MUNDO.capitanes; i++) { const p = sitio(1700, R * 0.9, 500); nvEnemigo(S, 'capitan', p.x, p.y); }
  for (let i = 0; i < NV_MUNDO.pecios; i++) { const p = sitio(450, R * 0.95, 140); S.pecios.push({ x: p.x, y: p.y, r: 34, rara: i < NV_MUNDO.pecioRaro, ang: Math.random() * 6.28 }); }
  for (let i = 0; i < NV_MUNDO.asteroides; i++) {
    const g = Math.random() < 0.35, p = g ? sitio(500, R, 60) : sitio(380, R, 60);
    nvAsteroide(S, p.x, p.y, 1);
  }
  // naves de todos los tamaños repartidas por el mapa: las grandes, lejos del centro
  for (let i = 0; i < NV_MUNDO.naves; i++) {
    const f = Math.random(), p = sitio(500, R, 120), d = Math.hypot(p.x, p.y) / R, rango = Math.max(1, Math.min(32, Math.round(1 + d * 24 * (0.35 + f * 0.9))));
    const e = nvEnemigo(S, f < 0.55 ? 'rastrero' : f < 0.85 ? 'fusilero' : 'sepulturero', p.x, p.y, rango); e.errante = 1;
  }
  const cols = ['#3b2a8c', '#1d5a8c', '#7a2a6a', '#1f6b5a'];
  for (let i = 0; i < NV_MUNDO.nebulosas; i++) S.nebulosas.push({ x: (Math.random() * 2 - 1) * R, y: (Math.random() * 2 - 1) * R, r: 300 + Math.random() * 500, col: cols[i % cols.length] });
}

function nvAsteroide(S, x, y, k) {
  const e = nvEnemigo(S, 'asteroide', x, y);
  e.r = (20 + Math.random() * 30) * k; e.hp = e.hpMax = Math.round(e.r * 2.2); e.valor = Math.round(e.r / 3); e.d = Object.assign({}, e.d, { chat: e.valor }); e.ang = Math.random() * 6.28; e.forma = Math.random();
  return e;
}
// El sector no se vacía: lo que comes, recoges o destruyes vuelve a aparecer fuera de la pantalla, a tu escala
// (asteroides más grandes y naves errantes de un rango parecido al tuyo). Las estaciones aumentan con el tamaño del sector.
function nvRepuebla(S, dt) {
  if ((S.cdRelleno = (S.cdRelleno || 0) - dt) > 0) return;
  S.cdRelleno = 1.5;
  const n = S.nave, [hw, hh] = nvMediaNace(S), dmin = nvModo3d() ? NV.Camara.distNace(hw, hh) : Math.hypot(hw, hh) * 1.3, dmax = Math.max(dmin + 200, nvLado(S) / 2 * 0.95);
  const fuera = () => { const a = Math.random() * 6.283, r = dmin + Math.random() * (dmax - dmin); return [n.x + Math.cos(a) * r, n.y + Math.sin(a) * r]; };
  const cuenta = f => S.enem.reduce((s, e) => s + (!e.muerto && f(e) ? 1 : 0), 0);
  const k = Math.pow(nvFactor(n.rango), 0.8);
  const nA = cuenta(e => e.tipo === 'asteroide'), nN = cuenta(e => e.errante);   // pocos por tanda: va llenando sin picos
  for (let i = nA; i < Math.min(NV_MUNDO.asteroides, nA + 6); i++) { const [x, y] = fuera(); nvAsteroide(S, x, y, k); }
  for (let i = nN; i < Math.min(NV_MUNDO.naves, nN + 3); i++) {
    const [x, y] = fuera(), f = Math.random(), rango = Math.max(1, n.rango + Math.round(Math.random() * 7 - 4));
    nvEnemigo(S, f < 0.55 ? 'rastrero' : f < 0.85 ? 'fusilero' : 'sepulturero', x, y, rango).errante = 1;
  }
  if (cuenta(e => e.d.nido) < NV_MUNDO.nidos) { const [x, y] = fuera(), e = nvEnemigo(S, 'nido', x, y, Math.max(1, n.rango - 2)); e.vivos = 0; e.cdNido = 2; }
  if (S.pecios.length < NV_MUNDO.pecios) { const [x, y] = fuera(); S.pecios.push({ x, y, r: 34 * k, rara: Math.random() < 0.15, ang: Math.random() * 6.28 }); }
  const est = Math.min(12, Math.round(NV_MUNDO.estaciones * Math.pow(nvLado(S) / (2 * NV_ARENA), 1.2)));
  if (S.estaciones.length < est) { const [x, y] = fuera(); S.estaciones.push({ x, y, r: 72, cd: 0 }); }
}
// Cada fotograma: los nidos sueltan enemigos si estás cerca, los pecios se recogen y las estaciones se abren al tocarlas.
function nvMundo(S, dt) {
  nvRepuebla(S, dt);
  for (const e of S.enem) if (e.d.nido && !e.muerto) nvNidoCria(S, e, dt);
  nvPecios(S);
  nvEstaciones(S, dt);
}
// Un nido cerca de ti suelta dos crías cada 3,4 s mientras tenga menos de 8 vivas
function nvNidoCria(S, e, dt) {
  const n = S.nave;
  if (Math.hypot(n.x - e.x, n.y - e.y) > 1100) return;
  e.cdNido -= dt;
  if (e.cdNido > 0) return;
  e.cdNido = 3.4;
  if (S.enem.filter(o => !o.muerto && o.nido === e).length >= 8) return;
  for (let i = 0; i < 2; i++) { const a = Math.random() * 6.283, o = nvEnemigo(S, Math.random() < 0.25 ? 'fusilero' : 'rastrero', e.x + Math.cos(a) * (e.r + 10), e.y + Math.sin(a) * (e.r + 10), e.rango); o.nido = e; }
}
// Tocar un pecio: chatarra, un 10 % de casco y, si es raro, cartas
function nvPecios(S) {
  const n = S.nave;
  for (let i = S.pecios.length - 1; i >= 0; i--) {
    const p = S.pecios[i];
    if (Math.hypot(n.x - p.x, n.y - p.y) > p.r + n.r) continue;
    S.pecios.splice(i, 1);
    nvChatarra(S, p.x, p.y, Math.round(40 * Math.pow(1.2, n.rango - 1))); n.hp = Math.min(n.hpMax, n.hp + n.hpMax * 0.1);
    S.nums.push({ x: p.x, y: p.y - 20, t: 1.2, txt: tr(p.rara ? '¡Pecio raro!' : 'Pecio'), color: '#6fe3ff', g: 1 });
    if (p.rara) nvAbrirCartas(S);
  }
}
// Entrar en una estación (si no acabas de salir de ella)
function nvEstaciones(S, dt) {
  const n = S.nave;
  for (const st of S.estaciones) {
    if (st.cd > 0) { st.cd -= dt; continue; }
    if (S.estado === 'juego' && Math.hypot(n.x - st.x, n.y - st.y) < st.r + n.r * 0.6) { S.estado = 'estacion'; S.est = st; S.estVista = null; nvSnd('nvEstacion', S); }
  }
}

;
// Fans of Nova · Campaña: la galaxia de sectores y la nave capital que guarda lo ganado entre misiones (aleación, núcleo, sectores liberados).
// Se guarda en este navegador (SAVE_KEY) y con la cuenta en la nube (core/js/sistema/cuenta.js lee SAVE y se avisa con CUENTA.cambio()). Diseño completo en docs/nova/mapa-y-facciones.md y docs/nova/economia.md.
'use strict';
const NV_CAMP_CLAVE = 'nova-campana-2';
const NV_GAL_R = 7;   // rejilla hexagonal de radio 5, recortada en forma de decágono: 10 cuñas = 9 facciones + tu enclave rebelde
// Mismos colores que la serie (core/js/serie/iconos.js, FAC_COLOR); Nova carga core «ligero» y no lo trae.
const NV_FAC_COLOR = { animales: '#ff9a3c', nomuertos: '#5ef2c0', streamers: '#c084fc', heroes: '#ffcb3d', ciber: '#22e3ff', memes: '#a3e635', gamer: '#4ade80', olvidados: '#d6a96a', pop: '#ff6b9a', microblizz: '#ff5b5b' };
const NV_FACCIONES = ['animales', 'nomuertos', 'streamers', 'heroes', 'ciber', 'memes', 'gamer', 'olvidados', 'pop'];
const NV_TIPOS_SECTOR = {
  planeta: { nombre: 'Planeta', color: '#5be36b', txt: 'Mucho tráfico: naves de todos los tamaños' },
  cinturon: { nombre: 'Cinturón de asteroides', color: '#c8a37a', txt: 'Rocas que estorban y esconden enemigos' },
  nebulosa: { nombre: 'Nebulosa', color: '#b46bff', txt: 'Se ve poco: los enemigos aparecen de cerca' },
  estacion: { nombre: 'Estación comercial', color: '#6fc4ff', txt: 'Más estaciones para reparar y cambiar armas' },
  pecio: { nombre: 'Pecio', color: '#ff9a3c', txt: 'Restos por todas partes: más chatarra' },
  nucleo: { nombre: 'Núcleo corporativo', color: '#ff5b5b', txt: 'La sede de Microblizz. Peligro máximo' }
};
// Mejoras de la nave capital. coste(nivel) en aleación; efecto aplicado al empezar cada misión (nvAplicaCampana).
const NV_CAPITAL = [
  { id: 'nucleo', nombre: 'Núcleo', txt: '+2 % de daño y de casco por nivel', max: 20, coste: k => 40 + 25 * k },
  { id: 'hangar', nombre: 'Hangar', txt: 'Empiezas con más chatarra en la cartera para la estación', max: 10, coste: k => 30 + 20 * k },
  { id: 'sensores', nombre: 'Sensores', txt: 'La chatarra te alcanza de más lejos', max: 5, coste: k => 50 + 40 * k },
  { id: 'academia', nombre: 'Academia', txt: '+1 rango al empezar cada misión; la chatarra para subir sigue igual', max: 40, coste: k => 50 + 30 * k },
  { id: 'arsenal', nombre: 'Arsenal', txt: 'Desbloquea armas y módulos mejores en el pool de cartas (rarezas hasta legendaria)', max: 4, coste: k => 80 + 100 * k },
  { id: 'astillero', nombre: 'Astillero', txt: 'Empiezas la misión con la ranura vacía ya armada', max: 1, coste: () => 300 }
];

function nvHexDist(a, b) { return (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs((a.q + a.r) - (b.q + b.r))) / 2; }
function nvHexVecinos(h) { return [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]].map(([dq, dr]) => ({ q: h.q + dq, r: h.r + dr })); }
function nvHexClave(h) { return h.q + ',' + h.r; }
function nvAzar(sem) { let s = sem >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

function nvHexXY(h) { return [Math.sqrt(3) * (h.q + h.r / 2), 1.5 * h.r]; }   // centro del hexágono, en tamaños de hexágono
// La galaxia sale siempre igual para la misma semilla y facción: un decágono de 10 cuñas alrededor del núcleo de Microblizz.
// Las 9 facciones se barajan; tu enclave rebelde ocupa la cuña opuesta a la de tu facción oficial, y tu base, su punta exterior.
function nvGalaxia(semilla, faccion) {
  const rnd = nvAzar(semilla), tipos = ['planeta', 'cinturon', 'nebulosa', 'estacion', 'pecio'], out = {};
  const cunas = nvGalaxiaCunas(rnd, faccion), ap = 8.4 * Math.cos(Math.PI / 10);   // radio 8,4: la apotema del decágono
  for (let q = -NV_GAL_R; q <= NV_GAL_R; q++) for (let r = -NV_GAL_R; r <= NV_GAL_R; r++) {
    const h = { q, r }; if (nvHexDist(h, { q: 0, r: 0 }) > NV_GAL_R) continue;
    const [x, y] = nvHexXY(h), dist = Math.hypot(x, y), ang = (Math.atan2(y, x) + Math.PI * 2.5) % (Math.PI * 2);   // 0 = arriba
    const rel = (ang % (Math.PI / 5)) - Math.PI / 10;
    if (dist > ap / Math.cos(rel) - 0.4) continue;   // fuera del decágono
    const anillo = nvHexDist(h, { q: 0, r: 0 }), dueno = anillo <= 2 ? 'microblizz' : cunas[Math.floor(ang / (Math.PI / 5)) % 10];   // Microblizz: el núcleo y dos anillos alrededor
    out[nvHexClave(h)] = { q, r, x, y, dist, dueno, tipo: anillo === 0 ? 'nucleo' : tipos[Math.floor(rnd() * tipos.length)] };
  }
  const base = nvGalaxiaBase(out, cunas.indexOf('rebelde'));
  out[base].base = true; out[base].tipo = 'estacion';
  nvGalaxiaPeligro(out, base);
  out._base = base;
  return out;
}
// 10 cuñas: las 9 facciones en su orden barajado y el enclave rebelde insertado enfrente de la tuya
function nvGalaxiaCunas(rnd, faccion) {
  const orden = NV_FACCIONES.slice().sort(() => rnd() - 0.5), cunas = new Array(10), suya = orden.indexOf(faccion);
  const sinYo = orden.filter(f => f !== faccion), iOf = suya < 0 ? 0 : suya, iReb = (iOf + 5) % 10;
  let k = 0;
  for (let i = 0; i < 10; i++) cunas[i] = i === iOf ? faccion : i === iReb ? 'rebelde' : sinYo[k++];
  return cunas;
}
// La base: la celda más exterior del enclave rebelde, en el eje de su cuña
function nvGalaxiaBase(out, iReb) {
  const ejeReb = (iReb + 0.5) * Math.PI / 5;
  let base = null, mejor = -1e9;
  for (const kk in out) { const s = out[kk]; if (s.dueno !== 'rebelde') continue; const ang = (Math.atan2(s.y, s.x) + Math.PI * 2.5) % (Math.PI * 2), v = s.dist - 3 * Math.abs(ang - ejeReb); if (v > mejor) { mejor = v; base = kk; } }
  return base;
}
// Peligro 1–5: por distancia a la base; lo de Microblizz, siempre 5
function nvGalaxiaPeligro(out, base) {
  let maxd = 1; for (const kk in out) maxd = Math.max(maxd, nvHexDist(out[kk], out[base]));
  for (const kk in out) { const s = out[kk]; s.peligro = s.dueno === 'microblizz' ? 5 : Math.max(1, Math.min(5, Math.ceil(5 * nvHexDist(s, out[base]) / maxd))); }
}

function nvCampNueva(prev) { return NV.Campana.nueva(prev, Math.random); }   // fac: armas de facción desbloqueadas, para siempre (dominio/campana.js)
// SAVE es la campaña misma (core la sube a la nube): un objeto fijo que se rellena al cargar, nunca se reemplaza.
const SAVE = {};
function nvCampCarga() {
  let c = null, viejo = null;
  try { c = JSON.parse(localStorage.getItem(SAVE_KEY) || localStorage.getItem(NV_CAMP_CLAVE) || 'null'); viejo = JSON.parse(localStorage.getItem('nova-campana-1') || 'null'); } catch (e) { c = null; }   // NV_CAMP_CLAVE: la clave de antes de la nube
  for (const k in SAVE) delete SAVE[k];
  Object.assign(SAVE, c && c.v === 2 ? c : nvCampNueva(viejo));   // de la v1 se conservan la aleación y las mejoras de la nave capital
}
nvCampCarga();
// Lo que enseña la ventana de «¿qué partida quieres?» de la nube (core/js/sistema/cuenta.js) al comparar dos campañas
function resumenPartida(s) { return NV.Campana.resumen(s); }
function nvCamp() {
  if (NVP.camp) return NVP.camp;
  NVP.camp = SAVE;
  if (SAVE.faccion) nvCampGalaxia();
  return SAVE;
}
function nvCampGalaxia() { NVP.gal = nvGalaxia(NVP.camp.semilla, NVP.camp.faccion); if (!NVP.camp.libres.length) NVP.camp.libres = [NVP.gal._base]; }
function nvCampFaccion(f) { const c = nvCamp(); c.faccion = f; nvCampGalaxia(); nvCampGuarda(); }
// De quién es un sector ahora: lo liberado pasa a ser de tu facción.
function nvDuenoActual(k) { const s = NVP.gal[k]; return nvCamp().libres.includes(k) ? NVP.camp.faccion : s.dueno; }
function nvCampGuarda() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: la campaña dura lo que la pestaña */ } CUENTA.cambio(); }
// Un sector se puede atacar si es vecino de uno liberado (o es tu base).
function nvSectorAbierto(k) {
  const c = nvCamp(), s = NVP.gal && NVP.gal[k]; if (!s || k[0] === '_') return false;
  if (c.libres.includes(k)) return true;
  return nvHexVecinos(s).some(v => c.libres.includes(nvHexClave(v)));
}
function nvNivelCapital(id) { return nvCamp().mejoras[id] || 0; }
function nvMejoraCapital(id) {
  const c = nvCamp(), m = NV_CAPITAL.find(x => x.id === id), k = nvNivelCapital(id);
  if (!m || k >= m.max || c.aleacion < m.coste(k)) return false;
  c.aleacion -= m.coste(k); c.mejoras[id] = k + 1; nvCampGuarda(); return true;
}

// Al empezar la misión: peligro del sector y mejoras de la nave capital.
function nvSectorPartida(S) {   // antes de generar el mundo: los enemigos ya nacen con el peligro del sector
  const s = NVP.sector && NVP.gal ? NVP.gal[NVP.sector] : null;
  if (s) S.duenoSector = s.dueno;
  S.sector = s ? NVP.sector : null; S.peligro = s ? s.peligro : 1; S.tipoSector = s ? s.tipo : null;
}
function nvAplicaCampana(S) {
  if (!NVP.camp) return;
  const n = S.nave, k = nvNivelCapital('nucleo'), r0 = nvRangoInicial();
  if (r0 > 1) {   // empiezas ya en ese rango (y su clase de nave); la chatarra que falta para el siguiente es la de siempre
    n.rango = r0; n.escala = nvEscalaRango(r0); n.rAncho = nvRAncho(S.casco, r0); n.r = 0.42 * n.rAncho * n.escala; n.hpMax = n.hp = Math.round(n.hpMax * Math.pow(1.08, r0 - 1));
    S.chat = nvUmbralS(S, r0 - 1); nvAjustaTamanos(S);
  }
  S.nucleoBono = 0.02 * k; n.hpMax = n.hp = Math.round(n.hpMax * (1 + S.nucleoBono));
  S.cartera += 25 * nvNivelCapital('hangar');
  S.mejoras.iman = (S.mejoras.iman || 0) + nvNivelCapital('sensores');
  if (S.tipoSector === 'pecio') S.chatExtra = 0.25;
  if (nvNivelCapital('astillero')) { const sl = nvRanuras(1, S)[1], C = NV_CASCOS[S.casco]; if (sl && !n.armas.some(w => w.slot === sl.id)) n.armas.push(nvArmaNueva(sl, C.arma[0], C.arma[1])); }
}
// Lo que paga una misión y cómo se cierra: reglas en dominio/campana.js (NV.Campana); aquí se avisa a retos, galaxia y nube.
function nvAleacionMision(S) { return NV.Campana.aleacionMision(S.nave.rango, S.stats.muertos, S.peligro, S.estado === 'victoria'); }
// Cierra la misión una sola vez: suma aleación y, si ganaste, libera el sector.
function nvCierraMision(S) {
  if (S.cerrada || !NVP.camp) return 0;
  S.cerrada = true;
  const c = nvCamp(), gano = S.estado === 'victoria';
  const { aleacion: a, libero } = NV.Campana.cierraMision(c, { rango: S.nave.rango, muertos: S.stats.muertos, peligro: S.peligro, gano, sector: S.sector });
  NV_RETOS.evento('mision'); NV_RETOS.evento('muertos', S.stats.muertos); NV_RETOS.maximo('rango', S.nave.rango);
  if (gano) NV_RETOS.evento('victoria');
  if (libero) NV_RETOS.evento('sector');
  S.frente = nvFrenteAporta(S, libero);   // frente-nova.js: tu misión suma a tu patrón en la galaxia de la comunidad
  nvCombosCierra(S, c);   // combos-ui.js: lo descubierto en la misión pasa a la campaña
  S.desbloqueos = nvFacCierra(S, c);   // facciones.js: rango máximo, campaña pasada y armas nuevas
  nvCampGuarda();
  S.aleacionGanada = a;
  return a;
}

;
// Fans of Nova · GALAXIA DE LA COMUNIDAD (datos y reglas de Nova sobre el sistema común core/js/sistema/frente.js).
// La campaña personal alimenta un mapa común: cada misión suma puntos de tu facción patrón al sector equivalente. El mapa se recalcula
// cada día y el domingo se cierra la semana con el parte de guerra. Diseño: /mnt/project-files/nova/MEJORAS-Y-GALAXIA-COMUNIDAD.md y
// docs/nova/galaxia-comunidad.md. FASE 1: se simula en este aparato (la IA rellena y solo cuentan tus aportes); los puntos de todos irán al servidor.
'use strict';
const NV_FRENTE = {
  puntos: { mision: 10, victoria: 20, libera: 10 },     // lo que suma una misión a tu patrón
  defensaNucleo: 60,                                    // Microblizz defiende mejor su núcleo
  premio: { porPunto: 0.5, tope: 200, ganadora: 2, repetida: 50 },   // aleación al cerrar la semana: la mitad de tus puntos, con tope; ×2 si tu patrón
                                                      // ganó; +50 si ganó y ya tenías sus tres cosméticos
  cambio: { max: 400, min: 10 },                        // aleación por cambiar de patrón: muy caro a la 1.ª facción, casi gratis a la última
  cosmeticos: ['pintura', 'estela', 'emblema'],         // la colección de cada facción: se gana uno por semana ganada, en este orden
};
const nvFrenteActivo = () => NUCLEO.flag('nova-galaxia-comun', 'Galaxia de la comunidad de Nova (simulada en el aparato)', false);

// ---------- el mapa común de una semana: la misma geometría que la campaña, barajada con la semana ----------
const NV_FRENTE_CACHE = {};
function nvFrenteMapa(semana) {
  if (NV_FRENTE_CACHE[semana]) return NV_FRENTE_CACHE[semana];
  const gal = nvGalaxia(FRENTE.semillaDe('nova-' + semana), NV_FACCIONES[0]), mapa = {};   // la cuña «rebelde» queda como tierra de nadie
  for (const k in gal) {
    if (k[0] === '_') continue;
    const s = gal[k], vecinos = nvHexVecinos(s).map(nvHexClave).filter(v => gal[v]);
    mapa[k] = { dueno: s.dueno, vecinos, defensa: s.dueno === 'microblizz' ? NV_FRENTE.defensaNucleo : undefined };
  }
  return (NV_FRENTE_CACHE[semana] = { gal, mapa });
}
// Cómo va una semana: hoy cuentan los días ya cerrados; una semana pasada, los 7. Con el servidor, los días y los puntos los dice él.
function nvFrenteEstado(semana, dias, aportes) {
  const { gal, mapa } = nvFrenteMapa(semana), red = nvFrenteDeRed(semana);   // frente-red.js: con los puntos de todos, si se han bajado
  const res = red ? FRENTE.simula({ mapa, facciones: NV_FACCIONES, semilla: 'nova-' + semana, dias: red.dias, aportes: red.aportes, pesos: red.pesos })
    : FRENTE.simula({ mapa, facciones: NV_FACCIONES, semilla: 'nova-' + semana, dias, aportes });
  return Object.assign({ semana, dias, gal }, res);
}

// ---------- lo tuyo: patrón, aportes y colección (en SAVE.frente, viaja a la nube con la campaña) ----------
// Las reglas están en dominio/frente.js (NV.Frente); aquí se les da la campaña, el reloj (NV_RELOJ) y los datos, y se guarda.
const NV_RELOJ = { ahora: () => new Date() };   // el único sitio de la galaxia de la comunidad que mira la hora (los tests lo cambian)
function nvFrente() { return NV.Frente.deSemana(nvCamp(), FRENTE.claveSemana(NV_RELOJ.ahora())); }
function nvPatron() { nvFrente(); return NV.Frente.patron(nvCamp()); }
function nvFrenteHoy() { return nvFrenteEstado(nvFrente().semana, FRENTE.diasCerrados(NV_RELOJ.ahora()), nvFrente().aportes); }

// El sector del mapa común que equivale al de tu campaña: uno del mismo dueño y del mismo anillo, mejor si toca a tu patrón.
function nvFrenteCasilla(S, est, patron) {
  const anillo = S.sector ? nvHexDist(NVP.gal[S.sector], { q: 0, r: 0 }) : 4, rival = S.duenoSector;
  let ids = Object.keys(est.duenos).filter(id => est.duenos[id] === rival);
  if (!ids.length) ids = FRENTE.frontera(nvFrenteMapa(est.semana).mapa, est.duenos, patron);
  let mejor = null, nota = Infinity;
  for (const id of ids.sort()) {
    const s = est.gal[id], toca = nvFrenteMapa(est.semana).mapa[id].vecinos.some(v => est.duenos[v] === patron);
    const n = 10 * Math.abs(nvHexDist(s, { q: 0, r: 0 }) - anillo) - (toca ? 5 : 0);
    if (n < nota) { nota = n; mejor = id; }
  }
  return mejor;
}
// Al cerrar una misión de campaña (nvCierraMision): suma los puntos de hoy a tu patrón.
function nvFrenteAporta(S, libero) {
  if (!nvFrenteActivo() || !NVP.camp || !NVP.camp.faccion) return null;
  const f = nvFrente(), patron = nvPatron(), est = nvFrenteHoy(), casilla = nvFrenteCasilla(S, est, patron);
  if (!casilla) return null;
  const puntos = NV.Frente.puntosMision(NV_FRENTE.puntos, S.estado === 'victoria', libero);
  f.aportes.push({ dia: FRENTE.diasCerrados(NV_RELOJ.ahora()), casilla, faccion: patron, puntos });
  nvFrenteEncola({ casilla, faccion: patron, puntos });   // frente-red.js: y al servidor, si hay cuenta
  return { casilla, puntos, patron };
}
const nvFrenteMisPuntos = aportes => NV.Frente.misPuntos(aportes);

// ---------- el cierre de la semana: parte de guerra y premios ----------
function nvFrenteParte() {
  const f = nvFrente();
  if (!f.previa || f.previa.cobrada) return null;
  return NV.Frente.parte(f, nvFrenteEstado(f.previa.semana, 7, f.previa.aportes), NV_FRENTE.premio, NV_FRENTE.cosmeticos);
}
function nvFrenteCobra(parte) { NV.Frente.cobra(nvCamp(), nvFrente(), parte); nvCampGuarda(); }

// ---------- cambiar de patrón: barato a quien va perdiendo, carísimo a quien va ganando ----------
function nvFrentePrecio(fac, est) { return NV.Frente.precio(fac, est.ranking, NV_FRENTE.cambio); }
function nvFrenteCambia(fac, est) {
  const ok = NV.Frente.cambia(nvCamp(), nvFrente(), fac, nvFrentePrecio(fac, est));
  if (ok) { nvCampGuarda(); nvFrentePatronRed(fac); }
  return ok;
}

;
// Fans of Nova · Galaxia de la comunidad con el servidor (fase 2, servidor/107-nova-galaxia-comun.sql): manda tus aportes y baja los
// totales de todos. El servidor solo suma; el mapa lo sigue calculando FRENTE.simula aquí, con los puntos de todos y el peso por pilotos.
// Sin cuenta, sin red o con el flag cerrado, todo sigue como en la fase 1 (simulado en el aparato). Diseño: docs/nova/galaxia-comunidad.md.
'use strict';
const NV_FRENTE_RED = { semanas: {} };
const nvFrenteEnRed = () => nvFrenteActivo() && typeof CUENTA !== 'undefined' && !!CUENTA.activa;

// Lo que dice el servidor al rechazar un aporte: 'red' y 'rapido' se reintentan más tarde; 'patron' se arregla avisando del patrón;
// el resto no tiene arreglo y el aporte se pierde (solo cuenta en tu campaña)
function nvFrenteError(e) {
  const m = String((e && e.message) || e);
  if (m.includes('no_es_tu_patron')) return 'patron';
  if (m.includes('demasiado_rapido')) return 'rapido';
  return ['aporte_imposible', 'faccion_no_vale', 'casilla_no_vale', 'tope_del_dia', 'cerrado', 'sin_sesion'].find(k => m.includes(k)) || 'red';
}

// ---------- mandar: cada misión va a la cola sin conexión de core (core/js/sistema/cola.js), guardada en la campaña ----------
const nvFrenteRpcAporta = a => CUENTA.rpc('nova_frente_aporta', { p_casilla: a.casilla, p_faccion: a.faccion, p_puntos: a.puntos });
let NV_FRENTE_COLA = null;
function nvFrenteCola() {
  return NV_FRENTE_COLA || (NV_FRENTE_COLA = COLA.crea({
    lista: () => { const f = nvFrente(); return f.cola || (f.cola = []); },
    guarda: nvCampGuarda,
    envia: nvFrenteRpcAporta,
    definitivo: e => !['red', 'rapido'].includes(nvFrenteError(e)),   // sin red o demasiado rápido: se reintenta en la próxima misión o al abrir
    arregla: async (a, e) => {   // cambiaste de patrón sin red: se avisa del patrón y se vuelve a mandar
      if (nvFrenteError(e) !== 'patron') return false;
      await CUENTA.rpc('nova_frente_patron', { p_faccion: a.faccion });
      return true;
    },
  }));
}
function nvFrenteEncola(a) { if (nvFrenteEnRed()) return nvFrenteCola().pon({ casilla: a.casilla, faccion: a.faccion, puntos: a.puntos }); }
function nvFrenteEnvia() { if (nvFrenteEnRed()) return nvFrenteCola().envia(); }
// Al cambiar de patrón en la campaña, también en el servidor (si falla, lo arregla el próximo aporte)
function nvFrentePatronRed(fac) { if (nvFrenteEnRed()) CUENTA.rpc('nova_frente_patron', { p_faccion: fac }).catch(() => { /* lo arregla la cola (arregla) en el próximo aporte */ }); }

// ---------- bajar: los totales de todos de una semana (los días ya cerrados) y los pilotos de cada facción ----------
async function nvFrenteBaja(semana) {
  if (!nvFrenteEnRed()) return null;
  try {
    const d = await CUENTA.rpc('nova_frente_semana', { p_semana: semana });
    if (!d || !Array.isArray(d.aportes)) return null;
    NV_FRENTE_RED.semanas[semana] = { dias: d.dias, aportes: d.aportes, pesos: FRENTE.pesosPilotos(d.pilotos || {}, NV_FACCIONES), mios: d.mios || 0 };
    return NV_FRENTE_RED.semanas[semana];
  } catch (e) { return null; }
}
// Lo último que se bajó de esa semana, o null (y entonces se simula solo con lo tuyo, como en la fase 1)
const nvFrenteDeRed = semana => (nvFrenteEnRed() && NV_FRENTE_RED.semanas[semana]) || null;

;
// Fans of Nova · La flota que trabaja mientras no juegas (adaptador de NV.Flota, dominio/flota.js): qué naves puedes reclutar, en qué
// sectores pueden minar, la hora (la del servidor si se puede, core/js/sistema/hora.js) y guardar. Las pantallas están en flota-ui.js.
// Diseño: docs/nova/idle-flota.md.
'use strict';
const NV_FLOTA_FUERA = 3600000;   // fuera más de una hora: al volver sale el informe
function nvFlota() { const c = nvCamp(); return c.flota || (c.flota = NV.Flota.nueva()); }
// La hora de la flota: la del servidor si se ha podido saber, y nunca antes de la última que se vio (el reloj no va hacia atrás)
function nvFlotaAhora() { return Math.max(HORA.ahora(), nvFlota().visto || 0); }

// Las naves que puedes reclutar: las 6 unidades de tu facción y las de cada facción a la que le has liberado un sector
function nvFlotaFacciones() {
  const c = nvCamp(), out = [c.faccion];
  for (const k of c.libres) { const d = NVP.gal[k] && NVP.gal[k].dueno; if (d && NV_FACCIONES.includes(d) && !out.includes(d)) out.push(d); }
  return out;
}
function nvFlotaCandidatas() {
  return nvFlotaFacciones().flatMap(f => ((typeof FACTIONS !== 'undefined' && FACTIONS[f] && FACTIONS[f].units) || []).map(u => ({ id: f + '-' + u, fac: f, unidad: u })));
}
const nvFlotaNombre = u => (typeof CFG !== 'undefined' && CFG.cards[u] ? CFG.cards[u].name : u);

// Los sectores donde se puede minar: los que has liberado (tu base incluida), con lo que rinde su tipo
function nvFlotaSectores() {
  return nvCamp().libres.filter(k => NVP.gal[k]).map(k => ({ id: k, tipo: NVP.gal[k].tipo, rinde: (NOVA_FLOTA.trabajos.minar.sectores[NVP.gal[k].tipo] || 1) }));
}

// ---------- lo que se hace desde las pantallas: cada una guarda y devuelve si se pudo ----------
function nvFlotaSuma(total) { const c = nvCamp(); c.aleacion += total.aleacion || 0; return total.aleacion || 0; }
function nvFlotaRecoge() {
  const x = nvFlotaSuma(NV.Flota.recoge(nvFlota(), nvFlotaAhora(), NOVA_FLOTA));
  nvCampGuarda();
  return x;
}
function nvFlotaRecluta(id) { const ok = NV.Flota.recluta(nvCamp(), nvFlota(), id, NOVA_FLOTA); if (ok) nvCampGuarda(); return ok; }
function nvFlotaAsigna(id, sector) {
  const s = sector && NVP.gal[sector], r = NV.Flota.asigna(nvFlota(), id, sector ? 'minar' : null, sector, s ? s.tipo : null, nvFlotaAhora(), NOVA_FLOTA);
  if (!r) return false;
  nvFlotaSuma(r); nvCampGuarda();
  return true;
}
function nvFlotaSubeNivel(id) {
  const r = NV.Flota.subeNivel(nvCamp(), nvFlota(), id, nvFlotaAhora(), NOVA_FLOTA);
  if (!r) return false;
  nvFlotaSuma(r); nvCampGuarda();
  return true;
}
function nvFlotaMejora(m) {
  const fl = nvFlota(), c = nvCamp(), coste = NV.Flota.coste(fl, m, NOVA_FLOTA);
  if (coste === null || c.aleacion < coste) return false;   // sin poder comprarla no se recoge nada
  nvFlotaSuma(NV.Flota.recoge(fl, nvFlotaAhora(), NOVA_FLOTA));   // antes de mejorar se recoge, para que la mejora no cuente hacia atrás
  const ok = NV.Flota.mejora(c, fl, m, NOVA_FLOTA);
  nvCampGuarda();
  return ok;
}

// ---------- al abrir: ¿sale el informe? ----------
// Devuelve lo pendiente si llevas más de una hora fuera y hay algo que recoger; apunta la visita en cualquier caso.
function nvFlotaAlVolver(ahora) {
  const fl = nvFlota(), fuera = ahora - (fl.visto || ahora), p = NV.Flota.pendiente(fl, ahora, NOVA_FLOTA);
  fl.visto = Math.max(fl.visto || 0, ahora);
  return fuera >= NV_FLOTA_FUERA && p.total.aleacion > 0 ? Object.assign(p, { fuera }) : null;
}

;
// Fans of Nova · Arsenal: el pool de cartas de la campaña. Empieza con las armas básicas; el Arsenal de la nave capital desbloquea armas y módulos nuevos,
// y desde aquí se pagan retiradas (cada una cuesta más) y subidas de probabilidad. Sin campaña (simulador) todo está disponible.
'use strict';
const NV_ARS_NIVEL = { comun: 1, rara: 2, epica: 3, legendaria: 4 };   // nivel del Arsenal que desbloquea cada rareza
const NV_ARS_BUFF_MAX = 5, NV_ARS_BUFF_PASO = 0.5;                     // cada subida de probabilidad suma +50 % de peso
let NV_ARS_CACHE = null;
function nvArsenalEntradas() {
  if (NV_ARS_CACHE) return NV_ARS_CACHE;
  const out = [];
  for (const p in NOVA_ARMAS.portadores) {
    out.push({ id: 'arma:' + p + ':base', tipo: 'arma', portador: p, variante: null, nombre: NOVA_ARMAS.portadores[p].nombre, rareza: 'comun', nivel: 0, txt: NOVA_ARMAS.portadores[p].fuerte, ic: ['arma', p] });
    for (const v of NOVA_VARIANTES) if (v.portador === p && v.tipoArma !== 'insignia') out.push({ id: 'arma:' + p + ':' + v.id, tipo: 'arma', portador: p, variante: v.id, nombre: v.nombre, rareza: v.rareza, nivel: v.faccion ? 0 : NV_ARS_NIVEL[v.rareza], txt: v.efecto, ic: ['arma', v.id], fac: v.faccion ? v : null });
  }
  out.push({ id: 'def:escudo', tipo: 'def', nombre: 'Escudo', rareza: 'rara', nivel: 1, txt: 'Absorbe daño y se regenera', ic: ['sis', 'escudo'] });
  out.push({ id: 'def:blindaje', tipo: 'def', nombre: 'Blindaje', rareza: 'rara', nivel: 2, txt: 'Recibes menos daño', ic: ['sis', 'blindaje'] });
  for (const m of NV_MEJORAS_SISTEMA) out.push({ id: 'sis:' + m.id, tipo: 'sis', nombre: m.titulo, rareza: 'comun', nivel: 0, txt: m.detalle, ic: ['sis', m.id] });
  NV_ARS_CACHE = out;
  return out;
}
function nvArsEntrada(id) { return nvArsenalEntradas().find(e => e.id === id); }
function nvArsEstado() { const c = nvCamp(); if (!c.arsenal) c.arsenal = { ret: {}, buff: {} }; return c.arsenal; }
function nvArsDesbloqueada(e) { return nvNivelCapital('arsenal') >= e.nivel && (!e.fac || nvFacArmaLibre(e.fac)); }
// ¿Puede salir en las cartas ahora mismo?
function nvEnPool(id) {
  const e = nvArsEntrada(id);
  if (!NVP.camp) return !e || !e.fac || nvFacArmaLibre(e.fac);
  return !e || (nvArsDesbloqueada(e) && !nvArsEstado().ret[id]);
}
function nvPesoPool(id) { return NVP.camp ? 1 + NV_ARS_BUFF_PASO * (nvArsEstado().buff[id] || 0) : 1; }
function nvArsRetiradas() { return Object.keys(nvArsEstado().ret).filter(k => nvArsEstado().ret[k]).length; }
function nvArsCosteRetirar() { return Math.round(30 * Math.pow(1.6, nvArsRetiradas())); }
function nvArsCosteBuff(id) { return Math.round(40 * Math.pow(1.5, nvArsEstado().buff[id] || 0)); }
function nvArsPuedeRetirar(e) {
  if (!nvArsDesbloqueada(e) || nvArsEstado().ret[e.id]) return false;
  if (e.tipo === 'arma' && nvArsenalEntradas().filter(x => x.tipo === 'arma' && nvEnPool(x.id)).length <= 1) return false;   // siempre queda alguna arma
  return nvCamp().aleacion >= nvArsCosteRetirar();
}
function nvArsRetirar(e) { if (!nvArsPuedeRetirar(e)) return false; nvCamp().aleacion -= nvArsCosteRetirar(); nvArsEstado().ret[e.id] = true; nvCampGuarda(); return true; }
function nvArsReponer(e) { if (!nvArsEstado().ret[e.id]) return false; delete nvArsEstado().ret[e.id]; nvCampGuarda(); return true; }
function nvArsPuedeBuff(e) { return nvArsDesbloqueada(e) && !nvArsEstado().ret[e.id] && (nvArsEstado().buff[e.id] || 0) < NV_ARS_BUFF_MAX && nvCamp().aleacion >= nvArsCosteBuff(e.id); }
function nvArsBuff(e) { if (!nvArsPuedeBuff(e)) return false; nvCamp().aleacion -= nvArsCosteBuff(e.id); nvArsEstado().buff[e.id] = (nvArsEstado().buff[e.id] || 0) + 1; nvCampGuarda(); return true; }

// ---------- pantalla del Arsenal (se abre desde la nave capital) ----------
function nvArsenal() {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const p = nvEl('nv-panel'); p.appendChild(nvEl('nv-titulo', tr('ARSENAL')));
  nvCabecera(p);
  p.appendChild(nvEl('nv-cdet', tr('Nivel del Arsenal') + ': ' + nvNivelCapital('arsenal') + '/4 · ' + tr('Retirar cuesta') + ' ' + nvArsCosteRetirar() + ' ' + tr('de aleación')));
  const grupos = [['arma', 'ARMAS'], ['def', 'DEFENSAS'], ['sis', 'SISTEMAS']];
  for (const [t, titulo] of grupos) {
    p.appendChild(nvEl('nv-ctipo', tr(titulo)));
    for (const e of nvArsenalEntradas().filter(x => x.tipo === t)) {
      const R = NOVA_RAREZAS[e.rareza], libre = nvArsDesbloqueada(e), ret = !!nvArsEstado().ret[e.id], bf = nvArsEstado().buff[e.id] || 0;
      const b = nvEl('nv-carta'); b.style.setProperty('--col', R.color); if (!libre || ret) b.style.opacity = 0.55;
      b.appendChild(nvEl('nv-ctipo', tr(R.nombre).toUpperCase() + ' · ' + (!libre ? (e.fac ? nvFacBloqueo(e.fac) : tr('Bloqueada: Arsenal nivel') + ' ' + e.nivel) : ret ? tr('Retirada del pool') : tr('En el pool') + (bf ? ' · ' + tr('Probabilidad') + ' +' + Math.round(bf * NV_ARS_BUFF_PASO * 100) + ' %' : ''))));
      b.appendChild(nvEl('nv-cnom', tr(e.nombre))); b.appendChild(nvEl('nv-cdet', tr(e.txt)));
      nvConIcono(b, e.ic[0], e.ic[1], R.color, 44);
      if (libre) {
        const f = nvEl('nv-botones');
        const q = nvEl('nv-boton nv-chico', ret ? tr('Reponer') : tr('Retirar') + ' · ' + nvArsCosteRetirar(), 'button'); q.disabled = !ret && !nvArsPuedeRetirar(e);
        q.onclick = () => { if (ret ? nvArsReponer(e) : nvArsRetirar(e)) nvArsenal(); };
        f.appendChild(q);
        if (!ret) {
          const u = nvEl('nv-boton nv-chico', bf >= NV_ARS_BUFF_MAX ? tr('Al máximo') : tr('Más probable') + ' · ' + nvArsCosteBuff(e.id), 'button'); u.disabled = !nvArsPuedeBuff(e);
          u.onclick = () => { if (nvArsBuff(e)) nvArsenal(); };
          f.appendChild(u);
        }
        b.appendChild(f);
      }
      p.appendChild(b);
    }
  }
  const nc = NV.Combos.cuenta(nvCamp(), NOVA_ARMAS);   // combos-ui.js: la página de combos descubiertos
  const cb = nvEl('nv-boton', tr('Combos') + ' · ' + tr('{n} de {t} descubiertos', { n: nc.hechos, t: nc.total }), 'button');
  cb.onclick = nvArsenalCombos; p.appendChild(cb);
  const v = nvEl('nv-boton', tr('Volver a la nave capital'), 'button'); v.onclick = nvNaveCapital; p.appendChild(v);
  nvInfo(p, ['arsenal', 'armasFaccion']);
  cont.appendChild(p);
}

;
// Fans of Nova · La partida: estado, bucle, movimiento de la nave, chatarra, rangos y fin de partida (prototipo de la fase 1).
// El dibujo está en dibujo.js y los menús en interfaz.js. Todo el estado vive en S; no se guarda nada (la partida dura 3-5 min).
'use strict';
const NV_ESCALA_NAVE = 0.2;                // tamaño inicial de la nave dibujada (1 = el PNG de arte tal cual); empiezas muy pequeño y creces; el hitbox sale de él
const NV_ARENA = 2900;                       // radio de la zona donde se reparte el mundo al empezar (el sector no tiene bordes: da la vuelta)
// Sin rango máximo: chatarra acumulada para pasar del rango k al k+1.
// Unos 30 rangos con subidas pequeñas: cada rango es un 7 % más grande (tú y las naves enemigas, con la misma regla).
function nvUmbral(k) { return Math.round(250 * (Math.pow(1.3, k) - 1)); }
function nvUmbralS(S, k) { return Math.round(nvUmbral(k) * (S.cap === 'epicchampion' ? 0.8 : 1)); }
function nvFactor(r) { return Math.pow(1.07, r - 1); }
function nvEscalaRango(r) { return NV_ESCALA_NAVE * nvFactor(r); }
// Flag nova-3d: gráficos 3D en lonchas y disparo solo por alcance (ADR 255). Se pregunta en el momento, nunca en una constante.
// En el bucle de la partida vale el modo con que nació la misión (NVP.m3d): no se lee el flag en cada cálculo ni cambia a media misión si se recargan los flags
function nvModo3d() { return NVP.m3d !== undefined ? NVP.m3d : typeof NUCLEO !== 'undefined' && NUCLEO.flag('nova-3d', 'Nova: gráficos 3D en lonchas y disparo solo por alcance', false); }
// Cámara de REFERENCIA (la de juego de siempre): de ella salen las reglas (alcance enemigo, distancia del jefe, estilo de vuelo). No depende de lo que se dibuje.
function nvVistaRef(S) { return 560 * Math.pow(nvFactor(S.nave.rango), 0.9); }   // la cámara se aleja según creces
// Cámara de DIBUJO: con nova-3d la nave no pasa del tope de ancho (NV.Camara); sin él, la de referencia.
function nvVista(S) { return nvModo3d() ? NV.Camara.vista(nvVistaRef(S), nvAnchoNave(S), nvTopeNave(S)) : nvVistaRef(S); }
function nvAnchoNave(S) { const n = S.nave; return (n.rAncho || 0) * 2 * n.escala; }   // ancho dibujado de las alas
// Tope de la nave de este casco: el 8 % o, si ya ocupa más en rango 1, esa fracción (se calcula una vez por partida), y más por cada clase que sube
function nvTopeNave(S) { return NV.Camara.topeClase(nvTopeBase(S), nvClase(S.nave.rango, S.casco)); }
function nvTopeBase(S) { return S.topeNave || (S.topeNave = NV.Camara.topeNave(nvRAncho(S.casco, 1) * 2 * nvEscalaRango(1), 560 * Math.pow(nvFactor(1), 0.9))); }
// Mitad del ancho y del alto de la vista de JUEGO: la del tope sin lo que sube por clase (siempre ≥ la que se dibuja). De ella salen dónde nace y adónde salta
// lo que llega, así el tamaño de tu nave en pantalla no cambia la partida (equilibrio-3d.md).
function nvMediaNace(S) { const w = (nvModo3d() ? NV.Camara.vista(nvVistaRef(S), nvAnchoNave(S), nvTopeBase(S)) : nvVistaRef(S)) / 2; return [w, w * (S.aspecto || 16 / 9)]; }
// Mitad del ancho y del alto de lo que se ve, en unidades de mundo (S.aspecto = alto/ancho del lienzo; sin lienzo, móvil en vertical).
function nvMediaPantalla(S) { const w = nvVista(S) / 2; return [w, w * (S.aspecto || 16 / 9)]; }
// Lo mismo con la cámara de referencia: es la medida de las reglas (alcance y distancias de los enemigos).
function nvMediaRef(S) { const w = nvVistaRef(S) / 2; return [w, w * (S.aspecto || 16 / 9)]; }
// ¿Está (x, y) dentro de la pantalla? `m` > 0 exige ese margen hacia dentro. Nada dispara desde fuera de la pantalla.
function nvEnPantalla(S, x, y, m) { const [hw, hh] = nvMediaPantalla(S); return Math.abs(x - S.cam.x) < hw - (m || 0) && Math.abs(y - S.cam.y) < hh - (m || 0); }
// ¿Puede ser objetivo de un disparo? Sin nova-3d, solo lo que está en pantalla; con él, vale cualquier sitio y manda el alcance del arma.
function nvDisparable(S, x, y, m) { return NV.Camara.cuentaParaDisparar(nvModo3d(), nvEnPantalla(S, x, y, m)); }
// ¿Se ve (x, y)? Con margen m hacia fuera (lo de fuera no se dibuja ni revienta en trozos).
// En las vistas 3D (inclinadas o giradas) se ve más hacia delante: vale el círculo de NV.Camara.radioVisto alrededor de la nave.
// `juego` = medir con la vista de juego (nvMediaNace) y no con la dibujada: lo que toca a la partida (y a su azar) no cambia con el tamaño de tu nave en pantalla.
function nvVisible(S, x, y, m, juego) {
  const [hw, hh] = juego ? nvMediaNace(S) : nvMediaPantalla(S), v = typeof nvModoVista === 'function' ? nvModoVista(S) : 'd2', V = NV.Camara.VISTAS[v];
  if (v !== 'd2' && V) return Math.hypot(x - S.nave.x, y - S.nave.y) < NV.Camara.radioVisto({ hw, hh, centroY: V.centroY, K: V.K, margenAlto: NV.Camara.margenAlto(hw) }) + m;
  return Math.abs(x - S.cam.x) < hw + m && Math.abs(y - S.cam.y) < hh + m;
}
function nvZ(S) { return nvVista(S) / 560; }   // cuántas unidades de mundo mide «un píxel de rango 1»: los efectos y trazos fijos se multiplican por esto para verse igual a cualquier tamaño
function nvTier(r) { return Math.min(5, 1 + Math.floor((r - 1) / 5)); }   // el casco gana ranuras y motores cada 5 rangos
// Chatarra de un enemigo según su tamaño frente al tuyo: uno mayor da muchísimo, uno menor casi nada.
function nvValorKill(base, rangoE, rangoN) { const d = rangoE - rangoN; return base * (d >= 0 ? Math.pow(1.5, Math.min(d, 8)) : Math.pow(0.6, Math.min(-d, 6))); }

const NVP = { casco: 'caza', cap: 'progamer', ofi: null, S: null, ult: 0, raf: 0, entrada: { x: 0, y: 0 }, teclas: {}, joy: null, auto: false, vel: 1 };   // auto y vel solo para pruebas (?auto=1&vel=4)

// Cascos del prototipo: cada facción empieza con un arma de su clase ya montada (afinidad de datos-cascos.js).
const NV_CASCOS = {
  caza:    { hp: 220, vel: 215, arma: ['flak', 'cinetica'] },
  crucero: { hp: 230, vel: 190, arma: ['laser', 'termica'] },
  fragata: { hp: 290, vel: 160, arma: ['flak', 'explosiva'] }
};
// Sector sin bordes: es un toro de lado L que crece con la nave. La nave nunca salta; lo que queda a más de L/2 de ella
// reaparece por el otro lado (siempre fuera de la pantalla), así que todo se ve, se apunta y se mide en su copia más cercana.
function nvLado(S) { return Math.max(2 * NV_ARENA, nvVistaRef(S) * 8); }   // el tamaño del sector es de reglas: sale de la cámara de referencia, no de la de dibujo
function nvEnvuelve(S) {
  const L = nvLado(S), h = L / 2, n = S.nave;
  const mueve = o => {
    let sx = 0, sy = 0; const dx = o.x - n.x, dy = o.y - n.y;
    if (dx > h || dx < -h) sx = -L * Math.round(dx / L);
    if (dy > h || dy < -h) sy = -L * Math.round(dy / L);
    if (!sx && !sy) return;
    o.x += sx; o.y += sy; if (o.x0 !== undefined) { o.x0 += sx; o.y0 += sy; }
  };
  for (const l of [S.enem, S.proy, S.eproy, S.restos, S.pecios, S.estaciones, S.nebulosas, S.saltos, S.trozos || [], S.parts, S.fx, S.nums]) for (const o of l) mueve(o);
}
function nvNuevaPartida(casco, cap, ofi) {
  casco = casco || 'caza'; cap = cap || NVP.cap || 'progamer'; ofi = ofi === undefined ? NVP.ofi : ofi;
  const H = NOVA_PIEZAS.cascos[casco], C = NV_CASCOS[casco], alas = NVA.meta[casco + '-alas'];
  const S = {
    t: 0, modo3d: nvModo3d(), estado: 'juego', cartas: null, rr: [], aviso: null, jefe: null, libre: false, casco, faccion: H.faccion, capMuertos: 0, cartera: 0,
    nave: { x: 0, y: 0, vx: 0, vy: 0, ang: 0, rango: 1, hp: C.hp, hpMax: C.hp, vel: C.vel, escala: NV_ESCALA_NAVE, armas: [], esc: null, golpeado: 0, r: 0 },
    enem: [], saltos: [], proy: [], eproy: [], rayosE: [], restos: [], parts: [], nums: [], fx: [], o_t: {}, mejoras: {}, sist: {},
    chat: 0, cam: { x: 0, y: 0, rot: 0 }, vista: 'd2',   // vista: 'd2', 'fija' o 'cola' (vista3d.js, modo nova-3d); cam.rot: el giro del mundo de la vista de cola
    stats: { dano: 0, mayor: 0, muertos: 0, tragados: 0, recibido: 0, reacciones: {}, combos: {}, cartas: [], rangoT: [] }, nuevos: [], colaDescubre: [], descubre: null
  };
  S.nave.rAncho = alas ? alas.ancho / 2 : 200;   // semienvergadura en unidades de nave: el hitbox sale del dibujo
  S.nave.r = 0.42 * S.nave.rAncho * S.nave.escala;
  NVP.S = S;
  const sl = nvRanuras(1, S)[0];
  S.nave.armas.push(nvArmaNueva(sl, C.arma[0], C.arma[1]));
  if (C.arma[2]) S.nave.armas[0].variante = C.arma[2];   // el arma insignia de la facción (facciones.js)
  nvSectorPartida(S);
  nvGeneraMundo(S);
  S.cap = cap; S.ofi = ofi; S.kills = [];
  nvAplicaTripulacion(S);
  nvAplicaCampana(S);
  nvHabInicio(S);   // habilidad.js: la habilidad activa de tu facción
  nvGuionInicio(S);   // guion.js: la primera misión guiada
  nvAspectoInicio(S);   // cosmeticos-dibujo.js: los cosméticos que llevas puestos
  return S;
}

// ---------- un paso de simulación (dt en segundos) ----------
function nvPaso(S, dt) {
  const fin = S.estado === 'final';   // los segundos del final: el mundo sigue, tú ya no
  if (S.estado !== 'juego' && !fin) return;
  if (!fin) { S.t += dt; nvMueve(S, dt); nvSpawn(S, dt); nvSaltos(S, dt); nvMundo(S, dt); nvTripulacionPaso(S); nvLiderPaso(S, dt); nvHabPaso(S, dt); nvGuionPaso(S, dt); }
  const dtE = dt * nvHabLento(S);   // Bullet time: los enemigos y sus balas, a cámara lenta
  nvEnemigos(S, dtE);
  if (!fin) { nvSumaChatarra(S, 0); nvArmas(S, dt); }
  nvProyectiles(S, dt);
  nvProyectilesEnemigos(S, dtE);
  if (!fin) nvRestos(S, dt);
  nvPasoTrozos(S, dt);
  NV.Nave.recupera(S.nave, S.mejoras, dt);
  nvEnvuelve(S);
  nvPasoEfectos(S, dt);
  if (fin) { nvPasoFinal(S, dt); return; }
  S.cam.x += (S.nave.x - S.cam.x) * Math.min(1, dt * 6); S.cam.y += (S.nave.y - S.cam.y) * Math.min(1, dt * 6);   // cámara suave
  if (S.vista !== 'd2') nvCamaraPaso(S, dt);   // vista3d.js: el giro de la cámara de cola
}
// Chispas, números y destellos: se mueven y se apagan; y el aviso de arriba caduca
function nvPasoEfectos(S, dt) {
  for (const l of [S.parts, S.nums, S.fx]) for (let i = l.length - 1; i >= 0; i--) { const o = l[i]; o.t -= dt; if (o.vx) { o.x += o.vx * dt; o.y += o.vy * dt; } else if (o.txt) o.y -= 30 * nvZ(S) * dt; if (o.t <= 0) l.splice(i, 1); }
  if (S.aviso && (S.aviso.t -= dt) <= 0) S.aviso = null;
  nvDescubrePaso(S, dt);   // combos-ui.js: la franja de combo nuevo
}
function nvMueve(S, dt) {
  const n = S.nave, e = NVP.entrada;
  let ix = e.x, iy = e.y;
  if (NVP.teclas.ArrowLeft || NVP.teclas.a) ix -= 1;
  if (NVP.teclas.ArrowRight || NVP.teclas.d) ix += 1;
  if (NVP.teclas.ArrowUp || NVP.teclas.w) iy -= 1;
  if (NVP.teclas.ArrowDown || NVP.teclas.s) iy += 1;
  if (NVP.auto) { const g = nvBotMeta(S); ix = g[0]; iy = g[1]; }   // bot de pruebas (ya en coordenadas del mundo)
  else if (S.vista !== 'd2') [ix, iy] = nvEntradaMundo(S, ix, iy);   // vista3d.js: con la cámara de cola, arriba en pantalla es adelante
  const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
  const vmax = (n.vel + 2.5 * Math.min(30, n.rango - 1)) * (S.mejoras.vel || 1) * nvHabVel(S);
  n.vx += (ix * vmax - n.vx) * Math.min(1, dt * 5); n.vy += (iy * vmax - n.vy) * Math.min(1, dt * 5);
  n.x += n.vx * dt; n.y += n.vy * dt;
  // la proa mira hacia donde te mueves (parado, se queda como estaba); las armas son las que apuntan a los enemigos
  if (m > 0.1) {
    let df = Math.atan2(n.vx, -n.vy) - n.ang; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283;
    n.ang += Math.max(-7 * dt, Math.min(7 * dt, df));
  }
}
// Bot de pruebas: va a la estación si tiene chatarra, si no a lo comestible más cercano (rocas, pecios, nidos, capitanes) y huye si le queda poca vida.
function nvBotMeta(S) {
  const n = S.nave, peligro = nvBotUltimoPeligro(S);   // si hay varios, huye del último de la lista, como siempre
  if (peligro) { const hx = n.x - peligro.x, hy = n.y - peligro.y, hd = Math.hypot(hx, hy) || 1; return [hx / hd, hy / hd]; }
  const mejor = S.jefe && !S.jefe.muerto ? [S.jefe.x, S.jefe.y] : nvBotObjetivo(S);
  if (!mejor) return [Math.cos(S.t * 0.6), Math.sin(S.t * 0.7)];
  const dx = mejor[0] - n.x, dy = mejor[1] - n.y, d = Math.hypot(dx, dy) || 1, k = n.hp < n.hpMax * 0.25 ? -1 : 1;
  return [dx / d * k, dy / d * k];
}
// Un enemigo que saca 3 rangos al bot y está cerca: hay que huir (los jefes no, a esos se les planta cara)
function nvBotPeligro(n, e) { return !e.d.pasivo && e.rango >= n.rango + 3 && !e.d.jefe && Math.hypot(e.x - n.x, e.y - n.y) < 450 + e.r; }
function nvBotUltimoPeligro(S) { let p = null; for (const e of S.enem) if (!e.muerto && nvBotPeligro(S.nave, e)) p = e; return p; }
// Lo más apetecible (distancia × peso): rocas, naves armadas de su tamaño, chatarra, pecios y, con dinero, estaciones
function nvBotObjetivo(S) {
  const n = S.nave;
  let mejor = null, md = 1e12;
  const mira = (x, y, peso) => { const d = (Math.hypot(x - n.x, y - n.y) + 1) * peso; if (d < md) { md = d; mejor = [x, y]; } };
  for (const e of S.enem) {
    if (e.muerto || nvBotPeligro(n, e)) continue;
    if (e.d.pasivo === 1) mira(e.x, e.y, 1.3);
    else if (!e.d.pasivo && !e.d.nido && e.armas && e.rango <= n.rango + 1) mira(e.x, e.y, 1.1);   // da caza a las naves que mantienen la distancia
  }
  for (const r of S.restos) mira(r.x, r.y, 0.5);
  for (const p of S.pecios) mira(p.x, p.y, 0.7);
  if (S.cartera >= 90) for (const st of S.estaciones) mira(st.x, st.y, 1);
  return mejor;
}
function nvRestos(S, dt) {
  const n = S.nave, im = 70 + 45 * (S.mejoras.iman || 0) + 6 * n.rango;
  for (let i = S.restos.length - 1; i >= 0; i--) {
    const r = S.restos[i], d = Math.hypot(n.x - r.x, n.y - r.y);
    r.t += dt;
    if (d < im || r.t > 6) { const v = Math.min(1, dt * (d < im ? 7 : 0)); r.x += (n.x - r.x) * v; r.y += (n.y - r.y) * v; }
    if (d < n.r + 10) { S.restos.splice(i, 1); S.stats.tragados++; nvGuion(S, 'chatarra'); nvSumaChatarra(S, r.v); }
    else if (r.t > 25) S.restos.splice(i, 1);
  }
}
function nvSumaChatarra(S, v) {
  if (v > 0) nvSnd('nvChatarra', S);
  S.chat += v; S.cartera += v;
  const n = S.nave;
  if (S.estado === 'juego' && S.chat >= nvUmbralS(S, n.rango)) {   // una subida cada vez; si queda chatarra, la siguiente llega tras elegir la carta
    n.rango++; n.escala = nvEscalaRango(n.rango); n.rAncho = nvRAncho(S.casco, n.rango); n.r = 0.42 * n.rAncho * n.escala;
    const hpAntes = n.hpMax; n.hpMax = Math.round(hpAntes * 1.08); n.hp += n.hpMax - hpAntes;   // el casco máximo crece poco a poco y solo ganas esa vida nueva: subir de rango no cura
    S.stats.rangoT.push(Math.round(S.t));
    S.aviso = { t: 2, txt: tr('Rango') + ' ' + n.rango + '!' };
    if (nvClase(n.rango) !== nvClase(n.rango - 1)) { S.aviso = { t: 3.5, txt: tr('Evolución') + ': ' + tr(NV_ETAPAS[nvClase(n.rango)].nombre) + '!' }; S.tEvolucion = S.t; }   // la nave cambia de clase (en 3D, la cámara se acerca: dibujo-3d.js)
    nvSnd(nvClase(n.rango) !== nvClase(n.rango - 1) ? 'nvEvolucion' : 'nvRango', S);
    nvAjustaTamanos(S);
    nvAbrirCartas(S);
  }
}

// ---------- bucle y entrada ----------
const NV_VISTAS_REND = ['d2', 'fija', 'cola'];   // cómo va la vista en el informe de rendimiento (número: RENDIMIENTO.dato guarda el mayor)
// Fps en pantalla y, al acabar la partida, resumen anónimo al servidor; con lo que ayuda a leerlo: tamaño de la partida y, con nova-3d, la vista
// más 3D que usó (0 2D, 1 fija, 2 cola), los MB precocinados y cuánto se fue de media en cada parte (décimas de ms: simulación, dibujo y escena 3D)
function nvApuntaRendimiento(S, msSim, msDib) {
  if (typeof RENDIMIENTO === 'undefined') return;
  const T = S.rendT || (S.rendT = { sim: 0, dib: 0, esc: 0, n: 0 });
  T.sim += msSim; T.dib += msDib; T.esc += NVP.msEscena || 0; T.n++; NVP.msEscena = 0;
  RENDIMIENTO.dato('enemigos', S.enem.length); RENDIMIENTO.dato('balas', S.proy.length + S.eproy.length); RENDIMIENTO.dato('particulas', S.parts.length + S.fx.length); RENDIMIENTO.dato('rango', S.nave.rango); RENDIMIENTO.dato('armas', S.nave.armas.length);
  if (S.modo3d) { RENDIMIENTO.dato('vista', NV_VISTAS_REND.indexOf(nvModoVista(S))); if (NVP.precocina) RENDIMIENTO.dato('mb3d', NVP.precocina.bytes / 1e6); nvApuntaSprites(S); }
  if ((S.estado === 'victoria' || S.estado === 'derrota') && !S.rendEnviado) { S.rendEnviado = true; nvCierraRendimiento(S); }
}
// Ángulos de lonchas que se tuvieron que cocinar EN la partida (no estaban precocinados): por minuto, para ver si hay tirones por eso
function nvApuntaSprites(S) {
  if (typeof LONCHAS === 'undefined') return;
  if (S.spr0 === undefined) { S.spr0 = LONCHAS.cuenta.sprites; S.sprT0 = S.t; return; }
  if (S.t - S.sprT0 > 10) RENDIMIENTO.dato('spr_min', (LONCHAS.cuenta.sprites - S.spr0) / ((S.t - S.sprT0) / 60));
}
// Los tiempos medios entran justo antes de mandar el resumen (RENDIMIENTO.dato se queda con el mayor: aquí solo se apunta una vez)
function nvCierraRendimiento(S) {
  const T = S.rendT;
  if (T && T.n) { RENDIMIENTO.dato('sim_dms', T.sim / T.n * 10); RENDIMIENTO.dato('dib_dms', T.dib / T.n * 10); RENDIMIENTO.dato('esc_dms', T.esc / T.n * 10); }
  RENDIMIENTO.parar();
}
function nvBucle(ahora) {
  const S = NVP.S;
  if (!S) return;
  NVP.m3d = S.modo3d;
  const real = ahora - (NVP.ult || ahora), dt = Math.min(0.05, real / 1000); NVP.ult = ahora;
  nvGrafMide(S, real);   // graficos.js: fps de la partida en 2D y los del primer segundo tras la carga
  if (NVP.auto && S.estado === 'cartas') nvElegirCarta(S, 0);   // bot de pruebas (?auto=1): elige la primera carta
  if (NVP.auto && S.estado === 'estacion') nvBotEstacion(S);
  const t0 = performance.now();
  if (!NVP.tuto) for (let i = 0; i < NVP.vel; i++) nvPaso(S, dt);   // con la ayuda abierta, la partida espera
  const t1 = performance.now();
  nvDibuja(S);
  nvApuntaRendimiento(S, t1 - t0, performance.now() - t1);
  NVP.m3d = undefined;
  NVP.raf = requestAnimationFrame(nvBucle);
}
// Empieza la misión: crea la partida y la vista de salida y, con el 3D posible, prepara el precocinado; la pantalla de carga (carga-ui.js) lo hace por pasos y llama a nvArranca.
// Con ?auto=1 (pruebas y bot) no sale la carga: se cocina de una vez y se empieza.
function nvEmpieza(casco, cap, ofi) {
  cancelAnimationFrame(NVP.raf);
  nvNuevaPartida(casco, cap, ofi);
  nvIniciaVista(NVP.S);   // vista3d.js: la de la preferencia de Gráficos o la de ?vista= (desarrollo)
  const S = NVP.S, falta = nvArteFaltaNave(S);   // arte.js: el arte de clase se baja bajo demanda; tu nave no sale a medias ni con otro dibujo
  nvArtePrecarga(S);   // en segundo plano: las clases siguientes y las de la facción del sector
  if (!falta.length) nvEmpiezaListo(S);
  else { nvEsperaArte(true); nvArtePide(falta).then(() => { if (NVP.S === S) { nvEsperaArte(false); nvEmpiezaListo(S); } }); }
}
// Mientras llega el arte de tu nave (conexión lenta): un panel que lo dice, en lugar de la pantalla vacía
function nvEsperaArte(sale) {
  const cont = typeof document !== 'undefined' && document.getElementById && document.getElementById('nv-paneles'); if (!cont) return;
  cont.textContent = ''; if (!sale) return;
  const p = nvEl('nv-panel nv-carga'); p.appendChild(nvEl('nv-ctxt', tr('Preparando la misión…'))); cont.appendChild(p);
}
// El arte de tu nave ya está: el precocinado y la carga (o el arranque directo)
function nvEmpiezaListo(S) {
  NVP.precocina = nvGrafCocina(S) ? NV.Precocina3d.inicia(S) : null;   // precocina-3d.js: las pilas de lonchas de la misión, por pasos
  if (NVP.auto) { if (NVP.precocina) NVP.precocina.cocinaTodo(); nvArranca(); }
  else if (S.modo3d) nvCargaMision(S, NVP.precocina, nvArranca);   // el briefing es del modo 3D (ADR 255): con el flag cerrado se juega como siempre
  else nvArranca();
}
// La partida echa a andar (tras la carga): el bucle, los fps y la ayuda de la primera misión
function nvArranca() {
  nvGrafArranca();
  if (typeof RENDIMIENTO !== 'undefined') RENDIMIENTO.activar();
  NVP.ult = 0;
  cancelAnimationFrame(NVP.raf);
  NVP.raf = requestAnimationFrame(nvBucle);
  if (typeof nvTuto === 'function') nvTuto('mision');   // la primera misión explica los controles (no existe en el simulador)
}
function nvParar() { cancelAnimationFrame(NVP.raf); if (NVP.S && typeof nvGrafCierra === 'function') nvGrafCierra(); NVP.precocina = null;   /* lo cocinado se queda para la siguiente misión (NV.Precocina3d); se suelta al pasar a 2D */ if (typeof RENDIMIENTO !== 'undefined') { if (NVP.S && !NVP.S.rendEnviado) nvCierraRendimiento(NVP.S); else RENDIMIENTO.parar(); } NVP.S = null; }

// Simulación sin dibujar, para el bot de pruebas: devuelve cuando acaba la partida o pasan `max` segundos.
function nvSimular(max, dt, bot) {
  const S = NVP.S || nvNuevaPartida(NVP.casco);
  NVP.auto = true;
  let pasos = 0;
  while (S.estado !== 'victoria' && S.estado !== 'derrota' && S.t < max && pasos++ < 400000) {
    if (S.estado === 'cartas') { nvElegirCarta(S, bot ? bot(S) : 0); continue; }
    if (S.estado === 'estacion') { nvBotEstacion(S); continue; }
    nvPaso(S, dt || 1 / 30);
  }
  return S;
}

// Bot en la estación: repara si hace falta y, si no, se va (los cambios de arma son cosa del jugador).
function nvBotEstacion(S) {
  for (let hecho = true; hecho;) { hecho = false; const a = S.nave.armas.filter(w => w.portador !== 'defensa'); for (const x of a) { const y = a.find(w => nvPuedeUnir(x, w)); if (y) { nvUneArmas(S, x, y); hecho = true; break; } } }   // el bot une las armas iguales
  if (S.nave.hp < S.nave.hpMax * 0.6 && S.cartera >= 40) { S.cartera -= 40; S.nave.hp = S.nave.hpMax; }
  S.est.cd = 25; S.estado = 'juego'; S.est = null;
}

// ---------- tripulación: capitán (ventaja y pega) y un oficial (faceta). Solo los capitanes que ya tienen mecánica en el prototipo ----------
const NV_CAPITANES = ['progamer', 'bunny', 'necrolord', 'twitchking', 'epicchampion', 'cybermarine', 'memelord', 'vikingo', 'directora'];   // los cuatro últimos, en lideres.js
const NV_OFICIALES = {   // faceta de datos-tripulacion.js → efecto en la partida
  fuego: S => { S.mejoras.dano = (S.mejoras.dano || 1) * 1.1; },
  defensa: S => { S.nave.hpMax = Math.round(S.nave.hpMax * 1.15); S.nave.hp = S.nave.hpMax; },
  ingenieria: S => { S.mejoras.regen = (S.mejoras.regen || 0) + 0.8; S.mejoras.robo = (S.mejoras.robo || 0) + 0.01; },
  tacticas: S => { S.rerollExtra = 1; },
  navegacion: S => { S.mejoras.vel = (S.mejoras.vel || 1) * 1.08; S.mejoras.iman = (S.mejoras.iman || 0) + 1; }
};
function nvAplicaTripulacion(S) {
  const K = NOVA_TRIPULACION.capitanes.find(c => c.id === S.cap);
  S.capFaccion = K ? K.faccion : NVP.camp && NVP.camp.faccion || null;   // una unidad de comandante es de la facción de la campaña
  const fc = typeof nvCapFaceta === 'function' ? nvCapFaceta(S.cap) : null;   // comandantes.js: líderes sin pasiva y unidades dan su faceta
  if (fc && NV_OFICIALES[fc]) NV_OFICIALES[fc](S);
  nvLiderInicio(S);   // lideres.js
  if (S.ofi && NV_OFICIALES[S.ofi]) NV_OFICIALES[S.ofi](S);
}
function nvTripulacionPaso(S) {
  const n = S.nave;
  if (S.cap === 'bunny') {   // +10 % de daño por enemigo cerca, hasta +50 %
    let k = 0; const R = 140 * nvFactor(n.rango);
    for (const e of S.enem) if (!e.muerto && !e.d.pasivo && Math.hypot(e.x - n.x, e.y - n.y) < R + e.r) k++;
    S.capDano = Math.min(0.5, 0.1 * k);
  }
  if (S.cap === 'twitchking') {   // cada baja en los últimos 2 s da +5 % de cadencia, hasta +50 %
    S.kills = S.kills.filter(t => S.t - t < 2);
    S.hype = 1 + Math.min(0.5, 0.05 * S.kills.length);
  }
}

;
// Fans of Nova · Carga del arte de las naves: lo base (piezas sin «etapa» o de etapa 1 en arte/piezas.json) se baja al abrir y el arte de cada clase (etapa 2 a 6, ~29 MB en total) bajo demanda.
// Las medidas (NVA.meta) se registran SIEMPRE para todas las piezas: la geometría y el simulador no dependen de qué imágenes haya cargadas.
'use strict';
const NV_ARTE = { cad: {}, fallo: {} };   // cad: una petición por id (dedup); fallo: ids cuyo PNG no llegó (se da por resuelto: se dibuja sin esa pieza, como siempre)

// Lo base se baja al abrir; el botón de la portada sale cuando está (NVA.listo). El arte de clase se pide luego con nvArtePide.
function nvCargaArte(listo) {
  const fin = () => { NVA.listo = true; listo && listo(); };
  fetch(NV.ruta(NVA.base + 'piezas.json')).then(r => r.json()).then(d => {
    for (const p of d.piezas) NVA.meta[p.id] = p;
    nvFacArtePrestado();   // facciones.js: las medidas de las piezas prestadas; su imagen llega con la de su base
    return nvArtePide(d.piezas.filter(p => !(p.etapa > 1)).map(p => p.id));
  }).catch(e => console.warn('Nova: arte', e)).then(fin);
}
// La imagen de un id, pedida UNA vez. Una pieza prestada espera a su base (que la tiñe al llegar) y a su propia imagen teñida.
function nvArteImg(id) {
  if (NV_ARTE.cad[id]) return NV_ARTE.cad[id];
  const m = NVA.meta[id]; if (!m || typeof Image === 'undefined') return Promise.resolve();
  return (NV_ARTE.cad[id] = m.deId ? nvArteImg(m.deId).then(() => nvArteEspera(id)) : nvArteBaja(id, m));
}
function nvArteBaja(id, m) {
  return new Promise(res => {
    const im = new Image(), fin = () => { if (typeof nvFacArtePrestado === 'function') nvFacArtePrestado(id); res(); };
    im.onload = fin; im.onerror = () => { NV_ARTE.fallo[id] = true; fin(); };
    im.src = NV.ruta(NVA.base + m.archivo); NVA.img[id] = im;
  });
}
// Resuelve cuando la imagen acaba de cargar (o falla); una imagen ausente o ya completa, al momento.
function nvArteEspera(id) {
  const im = NVA.img[id];
  return new Promise(res => {
    if (!im || im.complete) { if (im && !im.naturalWidth) NV_ARTE.fallo[id] = true; res(); return; }
    im.onload = res; im.onerror = () => { NV_ARTE.fallo[id] = true; res(); };
  });
}
// Promesa que resuelve cuando esas imágenes han cargado o fallado. Pedir dos veces el mismo id no repite la petición.
function nvArtePide(ids) { return Promise.all(ids.map(id => nvArteImg(id))).then(() => undefined); }
// ¿Se puede dibujar esa pieza? Sin ficha de medidas, o sin Image (node), no hay nada que esperar.
function nvArteListo(id) {
  const m = NVA.meta[id]; if (!m || typeof Image === 'undefined') return true;
  const im = NVA.img[id];
  if (im) return !!(im.complete && im.naturalWidth) || !!NV_ARTE.fallo[id];
  return !!m.deId && nvArteListo(m.deId);   // prestada: si su base ya está y no se pudo teñir, no hay más que esperar
}
// Los ids del arte propio de ese casco en la clase k (alas y casco «-c(k+1)» si existen en meta); [] en la clase 0.
function nvArteClase(casco, k) {
  if (!k) return [];
  return ['alas', 'casco'].map(p => casco + '-' + p + '-c' + (k + 1)).filter(id => NVA.meta[id]);
}
// Lo que falta por llegar para dibujar el cuerpo del casco en la clase k (alas y casco base incluidos: una prestada puede estar sin teñir).
function nvArteFalta(casco, k) {
  return [casco + '-alas', casco + '-casco'].concat(nvArteClase(casco, k)).filter(id => !nvArteListo(id));
}
// Para una caché: dice si el cuerpo ya se puede dibujar; si no, lo pide y devuelve false (el siguiente fotograma reintenta).
function nvArteCuerpoListo(casco, k) {
  const falta = nvArteFalta(casco, k);
  if (falta.length) nvArtePide(falta);
  return !falta.length;
}
// Al dibujar: ¿está ya el arte propio de la clase k? Si no, lo pide y quien dibuja usa el del casco base mientras llega (la nave nunca sale sin cuerpo).
function nvArteClaseLista(casco, k) {
  const falta = nvArteClase(casco, k).filter(id => !nvArteListo(id));
  if (falta.length) nvArtePide(falta);
  return !falta.length;
}
// Misión nueva: lo que falta de la clase actual de tu nave (hay que esperarlo antes de arrancar).
function nvArteFaltaNave(S) { return nvArteFalta(S.casco, nvClase(S.nave.rango, S.casco)); }
// En segundo plano, sin esperar: las 2 clases siguientes de tu nave y las clases 1 a 3 del casco de la facción dueña del sector.
function nvArtePrecarga(S) {
  const k = nvClase(S.nave.rango, S.casco), tope = NV_ETAPAS.length - (nvJefeLibre(S.casco) ? 1 : 2), ids = [];
  for (let j = k + 1; j <= Math.min(k + 2, tope); j++) ids.push(...nvArteClase(S.casco, j));
  const f = nvFacSector(S), c = f && (NOVA_FACCIONES[f].nave.casco || f);
  if (c) for (let j = 1; j <= 3; j++) ids.push(...nvArteClase(c, j));
  return nvArtePide(ids);
}

;
// Fans of Nova · Dibujo de la partida: fondo de estrellas, nave por piezas (arte/ + placas y armas pintadas en código), enemigos y efectos.
// Las piezas se colocan con los anclajes de datos-piezas.js: pivote de la pieza = anclaje (ver docs/nova/naves-modulares.md).
'use strict';
const NVA = { img: {}, meta: {}, listo: false, base: 'arte/' };   // piezas del arte final (cambiar base a 'bocetos/piezas/' usa el placeholder)
// Motor por rango: simple → doble → triple, y de tamaño S/M hasta el máximo de ese casco (tamMax de datos-piezas.js).
function nvMotorRango(casco, rango) {
  const L = NOVA_PIEZAS.cascos[casco].motor.tamMax === 'L';
  return [['simple', L ? 'M' : 'S'], ['simple', 'M'], ['doble', L ? 'L' : 'M'], ['doble', L ? 'L' : 'M'], ['triple', L ? 'L' : 'M']][nvTier(rango) - 1];
}

// Naves enemigas de arte final (arte/enemigos/enemigos.json): si un tipo no tiene PNG, se dibuja en código como antes.
const NVE = { img: {}, meta: {} };
function nvCargaEnemigos() {
  fetch(NV.ruta(NVA.base + 'enemigos/enemigos.json')).then(r => r.json()).then(d => {
    for (const m of d.enemigos) { const im = new Image(); im.src = NV.ruta(NVA.base + 'enemigos/' + m.archivo); NVE.img[m.id] = im; NVE.meta[m.id] = m; }
  }).catch(() => { /* sin arte: dibujo de código */ });
}
// Dibuja el sprite del enemigo (proa a la derecha) del tamaño de su radio; devuelve false si no hay PNG listo.
function nvSpriteEnemigo(c, e, S) {
  if (e.tipo === 'asteroide' && !e.spr) {   // variedad: «asteroide», «asteroide-2», «asteroide-3»… de enemigos.json, una por roca
    const vs = Object.keys(NVE.meta).filter(k => k === 'asteroide' || k.indexOf('asteroide-') === 0);
    if (vs.length) e.spr = vs[Math.floor((e.forma || 0) * vs.length) % vs.length];
  }
  if (e.fac && !NVE.meta[e.spr]) nvFacSpriteEnemigo(e.spr);   // enemigos-faccion.js: nave de su facción mientras no tenga arte propio
  const id = e.spr && NVE.meta[e.spr] ? e.spr : e.tipo, im = NVE.img[id], m = NVE.meta[id];
  if (!im || !im.complete || !im.naturalWidth) return false;
  const redondo = m.proa !== 'derecha', t = e.r * (redondo ? 2.3 : 2.6);   // las naves son alargadas: su largo supera el círculo de choque
  c.save();
  nvOrientaSprite(c, e, S, redondo);
  const sp = nvSpriteEscalado(id, im, t * (S.vs || 1));
  c.drawImage(sp, -t / 2, -t / 2, t, t);
  if (e.flash > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(0.7, e.flash * 6); c.drawImage(sp, -t / 2, -t / 2, t, t); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  c.restore();
  return true;
}
// El nido late; lo redondo gira sobre sí; las naves miran hacia donde van (paradas, hacia ti), con el giro suavizado
function nvOrientaSprite(c, e, S, redondo) {
  if (e.tipo === 'nido') { const lat = 1 + 0.05 * Math.sin(S.t * 5 + e.fase); c.scale(lat, lat); return; }
  if (redondo) { c.rotate(e.ang || 0); return; }
  const v = Math.hypot(e.vx, e.vy), obj = v > 8 ? Math.atan2(e.vy, e.vx) : Math.atan2(S.nave.y - e.y, S.nave.x - e.x);
  if (e.rumbo === undefined) e.rumbo = obj;
  e.rumbo += Math.atan2(Math.sin(obj - e.rumbo), Math.cos(obj - e.rumbo)) * 0.15; c.rotate(e.rumbo);
}
// Una pieza con su pivote sobre el anclaje (ax, ay), en unidades de nave (los PNG de muestra miden 2 px por unidad).
function nvPieza(c, id, ax, ay) {
  const m = NVA.meta[id], im = NVA.img[id];
  if (m && !im) nvArteImg(id);   // arte de clase aún sin pedir (arte.js): se baja y el siguiente fotograma ya lo dibuja
  if (!m || !im || !im.complete || !im.naturalWidth) return;
  c.drawImage(im, ax - m.pivote[0] / 2, ay - m.pivote[1] / 2, m.ancho / 2, m.alto / 2);
}

// ---------- fondo ----------
const NV_ESTRELLAS = (() => { const l = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 160; i++) l.push({ x: r(), y: r(), z: 0.2 + r() * 0.8, t: 0.6 + r() * 1.4 }); return l; })();
const NV_NUBES = [{ x: .1, y: .2, r: .55, c: 'rgba(70,40,140,.28)' }, { x: .6, y: .7, r: .65, c: 'rgba(20,90,140,.24)' }, { x: .85, y: .15, r: .4, c: 'rgba(140,40,90,.2)' }, { x: .35, y: .9, r: .5, c: 'rgba(40,60,150,.22)' }];
function nvFondo(c, S, W, H, vs) {
  const cf = c; c = nvFondoCapa(W, H).getContext('2d'); c.setTransform(c.canvas.width / W, 0, 0, c.canvas.height / H, 0, 0);   // degradado y nubes, a baja resolución
  c.fillStyle = '#070d1f'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, H * 0.3, 10, W / 2, H * 0.3, H * 0.9); g.addColorStop(0, '#16275a'); g.addColorStop(1, '#070d1f00'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const b of NV_NUBES) {   // nubes lejanas: se mueven poco, dan fondo
    const x = (((b.x * W * 1.6 - S.cam.x * vs * 0.06) % (W * 1.6)) + W * 1.6) % (W * 1.6) - W * 0.3, y = (((b.y * H * 1.6 - S.cam.y * vs * 0.06) % (H * 1.6)) + H * 1.6) % (H * 1.6) - H * 0.3, rr = b.r * W;
    const gn = c.createRadialGradient(x, y, 0, x, y, rr); gn.addColorStop(0, b.c); gn.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gn; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  cf.drawImage(c.canvas, 0, 0, W, H); c = cf;
  for (let k = 0; k < 4; k++) {   // estrellas en 4 capas de brillo: un solo relleno por capa
    c.beginPath();
    for (const e of NV_ESTRELLAS) {
      if (Math.min(3, Math.floor(e.z * 4 - 0.8)) !== k && !(k === 0 && e.z * 4 - 0.8 < 0)) continue;
      const x = (((e.x * W - S.cam.x * vs * e.z * 0.35) % W) + W) % W, y = (((e.y * H - S.cam.y * vs * e.z * 0.35) % H) + H) % H;
      c.rect(x, y, e.t * e.z * 1.6, e.t * e.z * 1.6);
    }
    c.fillStyle = 'rgba(255,255,255,' + (0.4 + k * 0.15) + ')'; c.fill();
  }
}

// ---------- nave ----------
function nvLlama(c, x, y, r, t, rango) {
  const l = (18 + 7 * rango) * (0.8 + 0.2 * Math.sin(t * 40 + x)), g = c.createLinearGradient(0, y, 0, y + l);
  g.addColorStop(0, '#fff6c2'); g.addColorStop(0.35, '#ffb347'); g.addColorStop(1, '#ff5a1f00');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - r * 0.8, y); c.quadraticCurveTo(x, y + l * 1.2, x + r * 0.8, y); c.closePath(); c.fill();
}
function nvPlaca(c, x, y, r) {
  c.beginPath(); c.arc(x, y, r + 3, 0, 6.283); c.fillStyle = '#2a2f5e'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1a0f2e'; c.stroke();
  c.beginPath(); c.arc(x, y, (r + 3) * 0.62, 0, 6.283); c.fillStyle = '#12142c'; c.fill();
}
function nvTorreta(c, w, r, rot) {
  const col = NOVA_ARMAS.cargas[w.carga].color, p = w.portador;
  c.save(); c.rotate(rot);
  c.lineWidth = 2; c.strokeStyle = '#1a0f2e'; c.fillStyle = '#aab0e0';
  if (p === 'railgun') { c.fillRect(-r * 0.18, -r * 2.1, r * 0.36, r * 1.8); c.strokeRect(-r * 0.18, -r * 2.1, r * 0.36, r * 1.8); }
  else if (p === 'flak') { for (const s of [-1, 1]) { c.fillRect(s * r * 0.45 - r * 0.2, -r * 1.35, r * 0.4, r * 1.1); c.strokeRect(s * r * 0.45 - r * 0.2, -r * 1.35, r * 0.4, r * 1.1); } }
  else if (p === 'lanzador') { for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.5, -r * 0.5, r * 0.4, 0, 6.283); c.fill(); c.stroke(); } }
  else if (p === 'laser') { c.fillRect(-r * 0.12, -r * 1.6, r * 0.24, r * 1.3); c.strokeRect(-r * 0.12, -r * 1.6, r * 0.24, r * 1.3); }
  c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fillStyle = '#7b82c8'; c.fill(); c.stroke();
  c.beginPath(); c.arc(0, 0, r * 0.45, 0, 6.283); c.fillStyle = col; c.fill();
  c.restore();
}
function nvDibujaNave(c, S) {
  const n = S.nave, e = n.escala, H = nvHull(S.casco, n.rango), [tm, tam] = nvMotorRango(S.casco, n.rango), r = NOVA_PIEZAS.radioTobera[tam], k = nvClase(n.rango);
  const so = nvSombraNave(S.casco, k);   // sombra proyectada: da altura sobre el fondo
  if (so) { c.save(); c.translate(n.x + 14 * e, n.y + 20 * e); c.rotate(n.ang); c.scale(e, e); c.globalAlpha = 0.28; c.drawImage(so, -NV_SOMBRA_L / 2, -NV_SOMBRA_L / 2); c.restore(); }
  nvDibujaEstela(c, S, H, r);   // cosmeticos-dibujo.js: la estela de la galaxia de la comunidad, si la llevas
  c.save(); c.translate(n.x, n.y); c.rotate(n.ang); c.scale(e, e);
  const xs = { simple: [0], doble: [-(r + 1.5), r + 1.5], triple: [-(2 * r + 3), 0, 2 * r + 3] }[tm];
  for (const x of xs) nvLlama(c, H.motor.x + x, H.motor.y + r * 1.9, r, S.t, n.rango);
  nvPintaCapa(c, S, k, 'alas');   // cosmeticos-dibujo.js: con la pintura que lleves, si llevas
  nvPieza(c, 'motor-' + tm + '-' + tam, H.motor.x, H.motor.y);
  nvPintaCapa(c, S, k, 'casco');
  nvPintaEmblema(c, S, H, k);
  for (const sl of nvRanuras(n.rango, S)) nvDibujaRanura(c, n, sl);
  if (n.golpeado > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; nvCuerpo(c, S.casco, k, 'casco'); }
  c.restore();
  nvDibujaEscudoNave(c, S, H, e);
  // drones orbitando
  for (const w of n.armas) if (w.drones) for (const d of w.drones) { if (d.dock) continue; c.beginPath(); c.arc(d.x, d.y, 7 * nvZ(S), 0, 6.283); c.fillStyle = NOVA_ARMAS.cargas[w.carga].color; c.fill(); c.lineWidth = 2 * nvZ(S); c.strokeStyle = '#1a0f2e'; c.stroke(); }
}
// Una ranura abierta: su placa y, encima, la torreta del arma o el hexágono de la defensa
function nvDibujaRanura(c, n, sl) {
  const w = n.armas.find(a => a.slot === sl.id), rr = NOVA_PIEZAS.radioRanura[w ? w.tam : 'S'];
  nvPlaca(c, sl.x, sl.y, rr);
  if (!w) return;
  if (w.portador === 'defensa') { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047 - 1.57; c[k ? 'lineTo' : 'moveTo'](sl.x + Math.cos(a) * rr, sl.y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = w.carga === 'energia' ? '#4aa8ff' : '#ff9a3c'; c.fill(); c.stroke(); return; }
  c.save(); c.translate(sl.x, sl.y); nvTorreta(c, w, rr, (w.ang || 0) - n.ang + 1.5708); c.restore();
}
// Escudo del jugador: una pompa que se apaga al caer (la del arte del casco, o un círculo si no la tiene)
function nvDibujaEscudoNave(c, S, H, e) {
  const n = S.nave;
  if (!n.esc || !(n.esc.hp > 0)) return;
  if (H.escudo) { c.save(); c.translate(n.x, n.y); c.rotate(n.ang); c.scale(e, e); c.globalAlpha = 0.35 + 0.65 * n.esc.hp / n.esc.cap; c.translate(H.escudo.x, H.escudo.y); c.scale(H.escudo.rx / NOVA_PIEZAS.cascos[S.casco].escudo.rx, H.escudo.ry / NOVA_PIEZAS.cascos[S.casco].escudo.ry); nvPieza(c, S.casco + '-escudo', 0, 0); c.restore(); return; }
  const R = 118 * e; c.beginPath(); c.arc(n.x, n.y, R, 0, 6.283); c.fillStyle = 'rgba(74,168,255,' + 0.10 * n.esc.hp / n.esc.cap + ')'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(160,220,255,' + (0.25 + 0.5 * n.esc.hp / n.esc.cap) + ')'; c.stroke();
}

// ---------- enemigos, disparos y efectos ----------
// Nave en salto: una estela de luz desde fuera de la pantalla y la nave estirada, que se recoge al frenar.
function nvDibujaSalto(c, s, S) {
  const [x, y] = nvSaltoPos(s), k = Math.min(1, s.t / NV_SALTO_T), r = (NV_ENEM[s.tipo] ? NV_ENEM[s.tipo].r : 20) * nvFactor(s.rango || 1);
  const largo = (1 - k) * Math.hypot(s.x - s.x0, s.y - s.y0) * 0.5 + r;
  c.save(); c.translate(x, y); c.rotate(s.ang);
  c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(-largo, 0, r, 0); g.addColorStop(0, 'rgba(111,227,255,0)'); g.addColorStop(1, 'rgba(191,244,255,.85)');
  c.fillStyle = g; c.fillRect(-largo, -r * 0.35, largo + r, r * 0.7);
  c.globalCompositeOperation = 'source-over';
  const f = nvFacSector(S), sid = f && (s.tipo in NV_ENEM_FAC_ETAPA || s.tipo === 'jefe') ? f + '-' + s.tipo : '';
  if (sid && !NVE.meta[sid]) nvFacSpriteEnemigo(sid);
  const im = NVE.img[sid && NVE.meta[sid] ? sid : s.tipo];
  if (im && im.complete && im.naturalWidth) { const t = r * 2.6, est = 1 + 2.5 * (1 - k); c.globalAlpha = 0.4 + 0.6 * k; c.drawImage(im, -t * est / 2, -t / 2, t * est, t); c.globalAlpha = 1; }
  c.restore();
}
function nvFormaCarga(c, forma, x, y, r) {
  c.beginPath();
  if (forma === 'cuadrado') c.rect(x - r, y - r, 2 * r, 2 * r);
  else if (forma === 'rombo') { c.moveTo(x, y - r * 1.3); c.lineTo(x + r * 1.3, y); c.lineTo(x, y + r * 1.3); c.lineTo(x - r * 1.3, y); c.closePath(); }
  else if (forma === 'estrella') { for (let k = 0; k < 8; k++) { const a = k * 0.785, rr = k % 2 ? r * 0.7 : r * 1.5; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }
  else if (forma === 'rayo') { c.moveTo(x - r, y - r * 1.2); c.lineTo(x + r * 0.2, y - r * 0.1); c.lineTo(x - r * 0.2, y + r * 0.1); c.lineTo(x + r, y + r * 1.2); c.lineTo(x - r * 0.1, y + r * 0.2); c.lineTo(x + r * 0.3, y - r * 0.2); c.closePath(); }
  else c.arc(x, y, r, 0, 6.283);
  c.fill();
}
function nvDibujaEstacion(c, st, t) {
  c.save(); c.translate(st.x, st.y);
  c.lineWidth = 4; c.strokeStyle = '#1a0f2e';
  c.rotate(t * 0.15); c.fillStyle = '#5a6bb8';
  for (let k = 0; k < 4; k++) { c.rotate(1.5708); c.fillRect(-9, 30, 18, 62); c.strokeRect(-9, 30, 18, 62); c.fillStyle = '#9fb3ff'; c.fillRect(-18, 84, 36, 14); c.strokeRect(-18, 84, 36, 14); c.fillStyle = '#5a6bb8'; }
  c.rotate(-t * 0.15);
  c.beginPath(); c.arc(0, 0, 34, 0, 6.283); c.fillStyle = '#c8d2ff'; c.fill(); c.stroke();
  c.beginPath(); c.arc(0, 0, 16, 0, 6.283); c.fillStyle = st.cd > 0 ? '#5a6bb8' : '#6fe3ff'; c.fill(); c.stroke();
  c.restore();
}
function nvDibujaPecio(c, p, t) {
  c.save(); c.translate(p.x, p.y); c.rotate(p.ang + Math.sin(t) * 0.1);
  c.lineWidth = 3; c.strokeStyle = '#1a0f2e'; c.fillStyle = p.rara ? '#ffd93d' : '#6f7fb8';
  c.beginPath(); c.moveTo(0, -p.r); c.lineTo(p.r * 0.7, p.r * 0.2); c.lineTo(p.r * 0.2, p.r * 0.8); c.lineTo(-p.r * 0.5, p.r * 0.5); c.lineTo(-p.r * 0.8, -p.r * 0.1); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(0, 0, p.r * 0.28, 0, 6.283); c.fillStyle = p.rara ? '#fff6c2' : '#6fe3ff'; c.fill();
  c.restore();
}
const NV_RESTO_FORMA = [[-1, -0.4], [0.2, -1], [1, 0.3], [-0.3, 0.8]];
function nvDibujaMundo(c, S) {
  const cx = S.cam.x, cy = S.cam.y, V = nvVista(S) * 0.75;
  for (const b of S.nebulosas) { if (Math.abs(b.x - cx) > b.r + V || Math.abs(b.y - cy) > b.r + V) continue; const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); g.addColorStop(0, b.col + '55'); g.addColorStop(1, b.col + '00'); c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.283); c.fill(); }
  const cerca = o => Math.abs(o.x - cx) < V && Math.abs(o.y - cy) < V * 1.6;
  for (const st of S.estaciones) if (cerca(st)) nvDibujaEstacion(c, st, S.t);
  for (const p of S.pecios) if (cerca(p)) nvDibujaPecio(c, p, S.t * 2);
  nvDibujaRestos(c, S);
  for (const e of S.enem) if (cerca(e)) nvDibujaEnemigo(c, e, S);
  for (const s of S.saltos) nvDibujaSalto(c, s, S);
  nvDibujaBalasE(c, S);
  nvDibujaJefe(c, S);
  if (!S.nave.destruida) nvDibujaNave(c, S);
  nvDibujaTrozos(c, S);
  const z = nvZ(S);   // los trazos fijos crecen con la cámara para verse igual a cualquier rango
  nvDibujaDisparos(c, S, z);
  nvDibujaFx(c, S, z);
  nvDibujaParticulas(c, S, z);
  nvDibujaNumeros(c, S, z);
}
// Restos de nave: chapas retorcidas con el borde dorado, todas en un solo trazo
function nvDibujaRestos(c, S) {
  c.beginPath();
  for (const r of S.restos) {
    if (!nvVisible(S, r.x, r.y, 20)) continue;
    const q = 5 + Math.min(10, r.v * 0.6), a = r.ang + r.t * 0.8, co = Math.cos(a) * q, si = Math.sin(a) * q;
    for (let i = 0; i < 4; i++) { const [px, py] = NV_RESTO_FORMA[i]; c[i ? 'lineTo' : 'moveTo'](r.x + px * co - py * si, r.y + px * si + py * co); }
    c.closePath();
  }
  c.fillStyle = '#6b7090'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#ffd93d'; c.stroke();
}
// Tus rayos y tus balas: primero las estelas (luz que se suma), luego cada bala con contorno oscuro para que se recorte nítida
function nvDibujaDisparos(c, S, z) {
  c.globalCompositeOperation = 'lighter';
  for (const w of S.nave.armas) if (w.rayo > 0) { c.strokeStyle = NOVA_ARMAS.cargas[w.carga].color; c.lineWidth = (3 + w.rayo * 20) * z; c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(w.rx, w.ry); c.stroke(); }
  const bv = S.proy.filter(b => nvVisible(S, b.x, b.y, 40));
  c.globalAlpha = 0.45; c.lineCap = 'round';
  for (const b of bv) { c.strokeStyle = b.color; c.lineWidth = b.r * 1.5; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.045, b.y - b.vy * 0.045); c.stroke(); }
  c.globalAlpha = 1; c.lineCap = 'butt'; c.globalCompositeOperation = 'source-over';
  c.strokeStyle = '#1a0f2e'; c.lineWidth = 1.5 * z;
  for (const b of bv) {
    c.fillStyle = b.color;
    if (b.w.portador === 'railgun') { c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx)); c.fillRect(-b.r * 4, -b.r * 0.6, b.r * 8, b.r * 1.2); c.strokeRect(-b.r * 4, -b.r * 0.6, b.r * 8, b.r * 1.2); c.restore(); }
    else { nvFormaCarga(c, b.forma, b.x, b.y, b.r); c.stroke(); }
  }
  c.globalCompositeOperation = 'source-over';
}
// Destellos y ondas
function nvDibujaFx(c, S, z) {
  for (const f of S.fx) {
    if (!nvVisible(S, f.x, f.y, f.r * 3)) continue;
    if (f.tipo === 'flash') { c.globalCompositeOperation = 'lighter'; c.beginPath(); c.arc(f.x, f.y, f.r * (0.6 + f.t * 4), 0, 6.283); c.fillStyle = f.color; c.globalAlpha = Math.min(1, f.t * 6); c.fill(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; continue; }
    c.beginPath(); c.arc(f.x, f.y, f.r * (1.4 - f.t * 2), 0, 6.283); c.lineWidth = 4 * z; c.strokeStyle = f.color; c.globalAlpha = Math.max(0, f.t * 2.4); c.stroke(); c.globalAlpha = 1;
  }
}
function nvDibujaParticulas(c, S, z) {
  c.globalCompositeOperation = 'lighter';
  for (const p of S.parts) { if (!nvVisible(S, p.x, p.y, 20)) continue; const q = p.s || 4 * z; c.globalAlpha = Math.max(0, p.t * 2); c.fillStyle = p.color; c.fillRect(p.x - q / 2, p.y - q / 2, q, q); c.globalAlpha = 1; }
  c.globalCompositeOperation = 'source-over';
}
// Números de daño y avisos flotantes
function nvDibujaNumeros(c, S, z) {
  c.textAlign = 'center';
  for (const t of S.nums) { if (!nvVisible(S, t.x, t.y, 60)) continue; c.globalAlpha = Math.min(1, t.t * 2); const zt = Math.pow(z, 0.6); c.font = (t.g ? '800 ' + 20 * zt + 'px' : '700 ' + 14 * zt + 'px') + ' Baloo 2, sans-serif'; c.lineWidth = 4 * zt; c.strokeStyle = '#1a0f2e'; c.strokeText(t.txt, t.x, t.y); c.fillStyle = t.color; c.fillText(t.txt, t.x, t.y); c.globalAlpha = 1; }
}

// ---------- fotograma completo ----------
function nvDibuja(S) {
  const cv = document.getElementById('nv-canvas');
  if (!cv) return;
  const W = cv.width, H = cv.height, vs = W / nvVista(S), c = cv.getContext('2d');
  S.aspecto = H / W; S.vs = vs; nvMideFotograma();
  if (nvModoVista(S) !== 'd2') { const t = performance.now(); nvDibuja3d(S, cv, c); NVP.msEscena = performance.now() - t; nvHud(c, S, W, H, vs); return; }   // dibujo-3d.js: la escena en lonchas (flag nova-3d, vista fija o de cola)
  nvFondo(c, S, W, H, vs);
  c.save(); c.translate(W / 2, H / 2); c.scale(vs, vs); c.translate(-S.cam.x, -S.cam.y);
  nvDibujaMundo(c, S);
  nvHabPintaMundo(c, S);   // habilidad.js: el aura y los espíritus
  c.restore();
  nvHud(c, S, W, H, vs);
}

;
// Fans of Nova · DIBUJO DE UN ENEMIGO: su cuerpo (el arte final con nvSpriteEnemigo, o el dibujo provisional de su tipo), el anillo de
// peligro, lo que se ve de sus estados y su rótulo. Solo lee el estado de la partida; lo llama nvDibujaMundo (dibujo.js).
'use strict';
function nvDibujaEnemigo(c, e, S) {
  const r = e.r;
  c.save(); c.translate(e.x, e.y);
  if (e.calor > 3) { c.beginPath(); c.arc(0, 0, r + 5, 0, 6.283); c.fillStyle = 'rgba(255,75,75,' + Math.min(0.5, e.calor / 200 + 0.05) + ')'; c.fill(); }
  c.lineWidth = 2.5; c.strokeStyle = '#1a0f2e'; c.fillStyle = e.flash > 0 ? '#ffffff' : e.d.color;
  const arte = nvSpriteEnemigo(c, e, S);
  if (!arte) {   // sin arte final: el dibujo provisional de cada tipo y sus armas en los anclajes
    (NV_CUERPOS[e.tipo] || nvCuerpoLapida)(c, e, S, r);
    if (e.armas) for (const w of e.armas) { c.beginPath(); c.arc(w.ax * r, w.ay * r, r * { S: 0.13, M: 0.2, L: 0.3 }[w.tam], 0, 6.283); c.fillStyle = '#ff6b6b'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#1a0f2e'; c.stroke(); }
  }
  if (!e.d.pasivo && !e.d.nido && !e.d.jefe) nvAnilloPeligro(c, e, S, r);
  nvDibujaEstadosEnemigo(c, e, r);
  nvRotuloEnemigo(c, e, r);
  c.restore();
}
// Dibujos provisionales (sin arte final), por tipo de enemigo; ya trasladados a su centro
const NV_CUERPOS = {
  asteroide(c, e, S, r) {   // roca irregular
    c.rotate(e.ang); c.beginPath();
    for (let k = 0; k < 9; k++) { const a = k * 0.698, q = r * (0.78 + 0.28 * Math.sin(k * 2.3 + e.forma * 9)); c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath(); c.fillStyle = e.flash > 0 ? '#fff' : '#7b7f9c'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(30,25,60,.45)'; c.beginPath(); c.arc(-r * 0.25, -r * 0.1, r * 0.22, 0, 6.283); c.arc(r * 0.3, r * 0.25, r * 0.15, 0, 6.283); c.fill();
  },
  nido(c, e, S, r) {   // nido de huesos que late
    const lat = 1 + 0.05 * Math.sin(S.t * 5 + e.fase);
    c.scale(lat, lat); c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fillStyle = e.flash > 0 ? '#fff' : '#3d7a3a'; c.fill(); c.stroke();
    c.fillStyle = '#d8e6c8'; for (let k = 0; k < 6; k++) { const a = k * 1.047 + e.fase; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5); c.lineTo(Math.cos(a + 0.18) * r * 1.2, Math.sin(a + 0.18) * r * 1.2); c.lineTo(Math.cos(a - 0.18) * r * 1.2, Math.sin(a - 0.18) * r * 1.2); c.fill(); c.stroke(); }
    c.fillStyle = '#9bff8a'; c.beginPath(); c.arc(0, 0, r * 0.3, 0, 6.283); c.fill(); c.stroke();
  },
  rastrero(c, e, S, r) {   // cráneo con patas
    c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill(); c.stroke();
    c.fillStyle = '#1a0f2e'; c.beginPath(); c.arc(-r * 0.35, -r * 0.1, r * 0.22, 0, 6.283); c.arc(r * 0.35, -r * 0.1, r * 0.22, 0, 6.283); c.fill();
  },
  fusilero(c, e, S, r) {   // nave de huesos en flecha
    const a = Math.atan2(S.nave.y - e.y, S.nave.x - e.x) + 1.5708; c.rotate(a);
    c.beginPath(); c.moveTo(0, -r * 1.2); c.lineTo(r, r); c.lineTo(0, r * 0.5); c.lineTo(-r, r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1a0f2e'; c.fillRect(-r * 0.3, -r * 0.2, r * 0.6, r * 0.3);
  },
};
function nvCuerpoLapida(c, e, S, r) {   // sepulturero y jefe: lápida / corona de huesos
  const d = e.d;
  c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.39; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#1a0f2e'; c.beginPath(); c.arc(-r * 0.3, -r * 0.1, r * 0.2, 0, 6.283); c.arc(r * 0.3, -r * 0.1, r * 0.2, 0, 6.283); c.fill();
  if (d.capitan) { c.fillStyle = '#ffd93d'; c.font = '800 ' + r * 0.7 + 'px Baloo 2, sans-serif'; c.textAlign = 'center'; c.fillText(String(e.rango), 0, r * 0.62); }
  if (d.jefe) { c.fillStyle = '#ffd93d'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * r * 0.3 - 6, -r * 0.95); c.lineTo(k * r * 0.3, -r * 1.3); c.lineTo(k * r * 0.3 + 6, -r * 0.95); c.fill(); } }
}
// Anillo de peligro según su rango frente al tuyo: rojo = huye, naranja = cuidado, amarillo = parecido, verde = presa
function nvAnilloPeligro(c, e, S, r) {
  const df = e.rango - S.nave.rango, col = df >= 4 ? '#ff3b3b' : df >= 2 ? '#ff9a3c' : df >= -1 ? '#ffe066' : '#6bff8a';
  c.beginPath(); c.arc(0, 0, r + 4, 0, 6.283); c.lineWidth = df >= 4 ? 4 : 2.5; c.strokeStyle = col; c.globalAlpha = df >= 4 ? 0.55 + 0.4 * Math.sin(S.t * 8) : 0.75; c.stroke(); c.globalAlpha = 1;
  if (e.d.capitan) return;
  c.fillStyle = col; c.font = '800 ' + Math.max(11, r * 0.5) + 'px Baloo 2, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#1a0f2e'; c.strokeText(String(e.rango), 0, -r - 8); c.fillText(String(e.rango), 0, -r - 8);
}
// Lo que se ve de sus estados: escudo, grietas, retícula, casco al rojo, apagón y aro de interferencia
function nvDibujaEstadosEnemigo(c, e, r) {
  if (e.esc > 0 && !(e.est.escudoCaido > 0)) { c.beginPath(); c.arc(0, 0, r + 6, 0, 6.283); c.lineWidth = 3; c.strokeStyle = 'rgba(120,190,255,' + (0.3 + 0.6 * e.esc / e.escMax) + ')'; c.stroke(); }
  if (e.est.brecha > 0) { c.strokeStyle = '#ff9a3c'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.6); c.lineTo(0, 0); c.lineTo(r * 0.4, r * 0.5); c.stroke(); }
  if (e.est.marcado > 0) { c.strokeStyle = '#ffd93d'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r + 9, 0, 6.283); c.moveTo(-r - 14, 0); c.lineTo(r + 14, 0); c.moveTo(0, -r - 14); c.lineTo(0, r + 14); c.stroke(); }
  if (e.calor > 3) { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); const q = Math.min(0.75, e.calor / 130); g.addColorStop(0, 'rgba(255,60,40,' + q + ')'); g.addColorStop(1, 'rgba(255,60,40,' + q * 0.35 + ')'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 0.95, 0, 6.283); c.fill(); }   // brillo rojo del casco según el calor acumulado
  if (e.est.apagon > 0) { c.fillStyle = 'rgba(180,107,255,.45)'; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill(); }
  if (e.est.interferido > 0) { c.save(); c.setLineDash([6, 5]); c.lineDashOffset = -(e.fase || 0) * 20; c.strokeStyle = 'rgba(180,107,255,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r + 12, 0, 6.283); c.stroke(); c.restore(); }
}
// El nombre del capitán y la barra de vida (si está herido, o siempre en jefes y capitanes)
function nvRotuloEnemigo(c, e, r) {
  const d = e.d;
  if (d.capitan) { c.fillStyle = '#fff'; c.font = '800 13px Baloo 2, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeText(tr(d.nombre) + ' ' + e.rango, 0, -r - 20); c.fillText(tr(d.nombre) + ' ' + e.rango, 0, -r - 20); }
  if (e.hp < e.hpMax || d.jefe || d.capitan) { c.fillStyle = '#1a0f2e'; c.fillRect(-r, -r - 12, 2 * r, 5); c.fillStyle = d.jefe ? '#ff4b9a' : '#ff6b6b'; c.fillRect(-r, -r - 12, 2 * r * Math.max(0, e.hp / e.hpMax), 5); }
}

;
// Fans of Nova · Rendimiento del dibujo: qué cae en pantalla, el fondo a baja resolución, la sombra de la nave y los sprites
// enemigos ya escalados (una vez, no en cada fotograma), y la resolución que baja sola si el móvil no llega a 45 fps.
'use strict';
const NV_CACHE = { fondo: null, sombra: {}, spr: {}, dts: [], ult: 0 };
// Lienzo a 1/4 de resolución para el degradado y las nubes del fondo (borrosos de por sí): un solo volcado a pantalla.
function nvFondoCapa(W, H) {
  let f = NV_CACHE.fondo; const w = Math.max(1, Math.round(W / 4)), h = Math.max(1, Math.round(H / 4));
  if (!f || f.width !== w || f.height !== h) { f = NV_CACHE.fondo = document.createElement('canvas'); f.width = w; f.height = h; }
  return f;
}
// Silueta negra de la nave (alas + casco) para su sombra, una vez por casco y clase: sin `filter`, que es carísimo en móvil.
const NV_SOMBRA_L = 1000;
function nvSombraNave(casco, k) { return nvNaveLienzo(casco, k, true); }
// La nave entera (alas + casco) en un lienzo, en color o en negro; también sirve para los trozos cuando revienta.
function nvNaveImagen(casco, k) { return nvNaveLienzo(casco, k, false); }
function nvNaveLienzo(casco, k, negra) {
  const id = casco + '-' + k + (negra ? '-n' : ''); if (NV_CACHE.sombra[id]) return NV_CACHE.sombra[id];
  if (!NVA.listo || !nvArteCuerpoListo(casco, k)) return null;   // falta arte de esa clase (arte.js): se pide y no se guarda nada
  const s = document.createElement('canvas'); s.width = s.height = NV_SOMBRA_L; const c = s.getContext('2d');
  c.translate(NV_SOMBRA_L / 2, NV_SOMBRA_L / 2); nvCuerpo(c, casco, k, 'alas'); nvCuerpo(c, casco, k, 'casco');
  if (negra) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#000'; c.fillRect(0, 0, NV_SOMBRA_L, NV_SOMBRA_L); }
  return (NV_CACHE.sombra[id] = s);
}
// Sprite enemigo escalado a su tamaño en pantalla (por escalones de ~19 %): reducir un PNG de 512 px en cada fotograma cuesta mucho.
function nvSpriteEscalado(tipo, im, px) {
  const t = Math.min(im.naturalWidth, Math.max(8, Math.round(Math.pow(2, Math.ceil(Math.log2(Math.max(1, px)) * 4) / 4)))), id = tipo + t;
  let s = NV_CACHE.spr[id];
  if (!s) { s = NV_CACHE.spr[id] = document.createElement('canvas'); s.width = s.height = t; const c = s.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, t, t); }
  return s;
}
// Resolución adaptable: si la media de los últimos 90 fotogramas pasa de 22 ms (< 45 fps), baja un escalón (hasta 3/4: más abajo
// todo se ve borroso); si vuelve a ir holgada (< 13 ms, más de 75 fps), sube otra vez.
function nvMideFotograma() {
  const ahora = performance.now(), dt = ahora - (NV_CACHE.ult || ahora); NV_CACHE.ult = ahora;
  if (dt <= 0 || dt > 200 || NVP.tuto) return;   // pausas, pestaña oculta o ayuda abierta: no cuentan
  const l = NV_CACHE.dts; l.push(dt); if (l.length < 90) return;
  const media = l.reduce((a, b) => a + b, 0) / l.length; l.length = 0;
  const q = NVP.calidad || 1;
  if (media > 22 && q > 0.75) { NVP.calidad = 0.75; nvAjustaLienzo(); }
  else if (media < 13 && q < 1) { NVP.calidad = 1; nvAjustaLienzo(); }
}
