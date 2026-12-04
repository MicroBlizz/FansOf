// Fans Of · paquete games/rouflage/paquetes/juego-1.js (construir, ADR 276): 13 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-1.js.lineas.json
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
// Fans of Rouflage · TEXTOS: en el código y en la página van en español; su inglés está en idioma/en.js (lo carga NUCLEO.juego).
// El idioma se elige como en los demás juegos: el guardado (`fansof-idioma`) o, si no hay, el del navegador. Para probar: el botón de idioma de Opciones (cambiaIdioma), el panel DEV o localStorage 'fansof-idioma' = 'en' (no hay ?idioma=).
'use strict';


// El idioma lo decide core (NUCLEO.idioma: el elegido o el del navegador; cambiarlo recarga la página) y tr() es el de core
// (core/js/sistema/idioma.js), que traduce con idioma/en.js.
const IDIOMA_RF = NUCLEO.idioma;
const LOCALE_RF = { es: 'es-ES', en: 'en-GB', pt: 'pt-BR' }[IDIOMA_RF] || IDIOMA_RF;      // para números y fechas (toLocaleString): fr, de e it valen tal cual

// la página: data-tr traduce el texto de un elemento; data-tr-html, su contenido con negritas; data-tr-aria y data-tr-title, sus descripciones.
// Cada elemento se guarda su español la primera vez, así que se puede llamar otra vez al cambiar de idioma.
function traducePagina() {
  const es = (el, clave, lee) => { if (el[clave] === undefined) el[clave] = lee(); return el[clave]; };
  for (const el of document.querySelectorAll('[data-tr]')) el.textContent = tr(es(el, '_es', () => el.textContent.trim()));
  for (const el of document.querySelectorAll('[data-tr-html]')) el.innerHTML = tr(es(el, '_esHtml', () => el.innerHTML.trim()));
  for (const el of document.querySelectorAll('[data-tr-aria]')) el.setAttribute('aria-label', tr(es(el, '_esAria', () => el.getAttribute('aria-label'))));
  for (const el of document.querySelectorAll('[data-tr-title]')) el.setAttribute('title', tr(es(el, '_esTitulo', () => el.getAttribute('title'))));
}

;
// Fans of Rouflage · ESCALA DE LOS MENÚS: los menús están pensados para un móvil de 360 px de ancho o más. Si la pantalla mide menos (un móvil pequeño,
// o uno grande con la letra o el zoom del sistema aumentados, que en Chrome hace la página más estrecha), se reducen enteros en la misma proporción
// (la variable CSS --escala-menu, que usa estilo-titulo.css en `.pantalla > *`), en vez de salirse por los lados. La partida no se toca: el lienzo ya se adapta solo.
'use strict';
const ESCALA = { ancho: 360, minimo: 0.7 };
function escalaMenus() {
  const w = document.documentElement.clientWidth || innerWidth;
  const z = Math.max(ESCALA.minimo, Math.min(1, w / ESCALA.ancho));
  document.documentElement.style.setProperty('--escala-menu', String(Math.round(z * 1000) / 1000));
}
escalaMenus();
addEventListener('resize', escalaMenus);
addEventListener('orientationchange', () => setTimeout(escalaMenus, 200));

;
// Fans of Rouflage (prototipo) · UTILIDADES: números, azar repetible, colores, lienzos y las ayudas de dibujo (formas con contorno).
'use strict';

const TAU = Math.PI * 2;
const limita = (v, a, b) => (v < a ? a : v > b ? b : v);
const entre = (a, b, t) => a + (b - a) * t;
const lejos = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const suaviza = t => t * t * (3 - 2 * t);
// lo que hay que girar para ir del ángulo a al b por el camino corto (entre -PI y PI)
const giro = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
// (OL, rand y pick vienen de core/js/sistema/utiles.js)
const baraja = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// azar repetible: siempre el mismo número para la misma casilla y semilla (el mapa se pinta varias veces y tiene que salir idéntico)
function hash2(x, y, s = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ---------- colores ---------- */
function hexRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return h.length === 4 ? [((n >> 8) & 15) * 17, ((n >> 4) & 15) * 17, (n & 15) * 17] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgbHex = (r, g, b) => '#' + ((1 << 24) | (limita(Math.round(r), 0, 255) << 16) | (limita(Math.round(g), 0, 255) << 8) | limita(Math.round(b), 0, 255)).toString(16).slice(1);
// un color más claro (t > 0, hacia el blanco) o más oscuro (t < 0, hacia el contorno)
function tono(hex, t) {
  const [r, g, b] = hexRgb(hex), [R, G, B] = t > 0 ? [255, 255, 255] : [32, 16, 44], k = Math.abs(t);
  return rgbHex(r + (R - r) * k, g + (G - g) * k, b + (B - b) * k);
}
// lo distintos que se ven dos colores: 0 si son iguales y unos 765 como mucho. Es la fórmula «redmean»:
// casi tan fiel al ojo como las de laboratorio y muy barata, así que se puede usar píxel a píxel.
function difColor(r1, g1, b1, r2, g2, b2) {
  const rm = (r1 + r2) / 2, dr = r1 - r2, dg = g1 - g2, db = b1 - b2;
  return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db);
}

/* ---------- lienzos ---------- */
// un lienzo fuera de pantalla; con `leer`, pensado para leerle los píxeles a menudo (cuentagotas, medir el camuflaje)
function lienzo(w, h, leer) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return [c, c.getContext('2d', leer ? { willReadFrequently: true } : undefined)];
}
function rrPathRF(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}

/* ---------- dibujo: una forma con su relleno y su contorno grueso, como en el resto de la serie ---------- */
function forma(c, traza, relleno, lw = 3, borde = OL) {
  c.beginPath(); traza(c);
  if (relleno) { c.fillStyle = relleno; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = borde; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
const caja = (x, y, w, h, r = 0) => c => (r ? rrPathRF(c, x, y, w, h, r) : c.rect(x, y, w, h));
const ovalo = (x, y, rx, ry, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, TAU);
const poli = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
function raya(c, p, color, lw) {
  c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}
function punto(c, x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = color; c.fill(); }
// un texto con la letra gorda de la serie, centrado; con `borde`, lleva contorno
const LETRA_GORDA = '"Luckiest Guy", "Arial Black", Impact, sans-serif', LETRA_UI = '"Baloo 2", "Trebuchet MS", system-ui, sans-serif';
function rotulo(c, s, x, y, tam, color, borde, letra = LETRA_GORDA) {
  c.font = (letra === LETRA_UI ? '800 ' : '') + tam + 'px ' + letra; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (borde) { c.lineJoin = 'round'; c.lineWidth = Math.max(2, tam * 0.28); c.strokeStyle = borde; c.strokeText(s, x, y); }
  c.fillStyle = color; c.fillText(s, x, y);
}

// ---------- compartir ----------
// ¿estamos dentro de la app de Android (Capacitor)?
const enApp = () => !!(window.Capacitor && typeof Capacitor.isNativePlatform === 'function' && Capacitor.isNativePlatform());
// la dirección del juego para mandar a otros: dentro de la app la página vive en https://localhost/…, que no le sirve a nadie, así que va la de la web
const urlJuego = () => enApp() ? 'https://fansof.games' + location.pathname.replace(/index\.html$/, '') : location.origin + location.pathname;
// el menú de compartir de Android (plugin Compartir.java de la app): el WebView no tiene navigator.share. Con `blob`, manda también la imagen.
// Devuelve true si lo ha abierto; false si no hay plugin (la web, o una app antigua) y toca el camino de siempre
async function appCompartir(texto, url, blob, nombre) {
  const C = window.Capacitor;
  if (!enApp() || typeof C.isPluginAvailable !== 'function' || !C.isPluginAvailable('Compartir')) return false;
  const P = typeof C.registerPlugin === 'function' ? C.registerPlugin('Compartir') : C.Plugins && C.Plugins.Compartir; if (!P) return false;
  let imagen = null;
  if (blob) imagen = await new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1] || null); f.onerror = () => r(null); f.readAsDataURL(blob); });
  try { await P.compartir({ texto, url, imagen, nombre: nombre || 'fansof.png' }); return true; } catch (e) { console.warn('[compartir]', e); return false; }
}

;
// Fans of Rouflage · EL OBJETO DEL JUEGO: el único nombre global nuevo (RF) del que cuelgan, poco a poco, las reglas puras del dominio
// (js/dominio/*.js: sin pantalla, sin reloj y sin SAVE; lo que necesitan se les pasa). Es parte del refactor por riesgo (docs/rouflage/MIGRACION.md).
'use strict';

const RF = {};

;
// Fans of Rouflage · DOMINIO: LOS PUNTOS de cada uno al acabar la partida. Reglas puras: reciben las cifras de quien puntúa y lo que pasa
// en la partida (no miran J, el reloj ni el PvP) y devuelven un número. Las cifras salen de AJUSTES.puntos.
//   colado: camuflaje × 3 + segundos delante de sus narices × peso + silbidos por gusto × 25 + segundos aguantados × 2 + 300 si no le pillan
//   becario: despidos × 150 − despidos improcedentes × 30 + (si no queda nadie) segundos de sobra × 4 y cartas que le quedan × 40
'use strict';

RF.Puntos = (() => {
  const P = AJUSTES.puntos;
  const extra = e => (e.galeria || 0) + (e.bonus || 0);      // la galería de disfraces y el bonus del modo suman aparte
  // lo ganado como colado, sin redondear (el Contagio lo suma a lo ganado como becario). `pesoNarices` lo da el modo (Ojo de halcón)
  const coladoCrudo = (camo, pts, pesoNarices) => camo * P.camo + pts.narices * pesoNarices + pts.silbidos * P.silbido + pts.aguante * P.aguante;
  return {
    // un colado: `fuera` si lo han despedido
    colado: (e, pesoNarices) => Math.round(coladoCrudo(e.camo, e.pts, pesoNarices) + (e.fuera ? 0 : P.sinPillar)) + extra(e),
    // lo que un becario se lleva de lo que fue de colado (Contagio) para sumarlo a sus despidos
    coladoContagiado: (e, pesoNarices) => coladoCrudo(e.camo, e.pts, pesoNarices),
    // un becario: `coladoPrevio` lo que ganó antes de colado (0 si siempre fue becario), `quedanEscondidos` cuántos colados siguen en juego
    becario: (e, coladoPrevio, quedanEscondidos, reloj) => {
      const fin = quedanEscondidos ? 0 : Math.max(0, reloj) * P.segundoSobra + Math.max(0, e.balas) * P.carta;
      return Math.max(0, Math.round(coladoPrevio + e.pts.aciertos * P.despido - e.pts.fallos * P.fallo + fin)) + (e.bonus || 0);
    },
    // en el PvP los puntos los cuenta el anfitrión
    deRed: e => e.puntosRed + extra(e),
  };
})();

;
// Fans of Rouflage · DOMINIO: CUÁNDO SE ACABA LA CAZA y quién gana (fuera del PvP, donde lo decide el anfitrión con rfpComprueba). Regla pura:
// recibe lo que pasa en la partida y devuelve { victoria, motivo } o null si sigue. El orden de las comprobaciones es el de siempre.
// `victoria` es la del jugador: como colado gana si aguanta; como becario, si despide a todos.
'use strict';

RF.Fin = (() => {
  // s: { modo: 'camaleon'|'cazador', yoFuera, escondidos (cuántos colados siguen), cazadoresVivos (becarios con cartas), boteLleno, reloj (segundos que quedan) }
  const caza = s => {
    if (s.modo === 'camaleon') {
      if (s.yoFuera && !s.escondidos) return { victoria: false, motivo: 'despedido' };      // despedido, pero sigue de espectador mientras algún compañero aguante
      if (s.reloj <= 0) return { victoria: true, motivo: 'tiempo' };
      if (!s.cazadoresVivos) return { victoria: true, motivo: 'cartas' };
      if (s.boteLleno) return { victoria: true, motivo: 'bote' };
      return null;
    }
    if (!s.escondidos) return { victoria: true, motivo: 'todos' };
    if (!s.cazadoresVivos) return { victoria: false, motivo: 'cartas' };      // sin cartas sigues de espectador mientras otro cazador aguante
    if (s.boteLleno) return { victoria: false, motivo: 'bote' };
    if (s.reloj <= 0) return { victoria: false, motivo: 'tiempo' };
    return null;
  };
  return { caza };
})();

;
// Fans of Rouflage · DOMINIO: EL AGUANTE de un colado. Corriendo se gasta (`seg` segundos seguidos); parado o congelado se recupera (`descanso`
// segundos para entero). Al agotarse queda «cansado» (va a paso de tortuga) hasta recuperar la mitad. Regla pura: devuelve el estado nuevo.
'use strict';

RF.Aguante = (() => {
  const limita = (v, a, b) => (v < a ? a : v > b ? b : v);
  // estado: { aguante (0 a 1), cansado }; reglas: { aguante (segundos corriendo), descanso (segundos parado) }
  // → { aguante, cansado, seAgota } (seAgota: justo ahora ha llegado a 0, para el aviso)
  const paso = (estado, dt, corre, reglas) => {
    const aguante = limita(estado.aguante + (corre ? -dt / reglas.aguante : dt / reglas.descanso), 0, 1);
    if (!estado.cansado && aguante <= 0) return { aguante, cansado: true, seAgota: true };
    if (estado.cansado && aguante >= 0.5) return { aguante, cansado: false, seAgota: false };
    return { aguante, cansado: estado.cansado, seAgota: false };
  };
  return { paso };
})();

;
// Fans of Rouflage · DOMINIO: EL SILBIDO OBLIGATORIO. Cada colado tiene su propio reloj: al llegar a 0 silba a la fuerza y, si silba por gusto,
// su reloj vuelve a empezar. A 5 segundos avisa a su dueño. Los bots con maña también silban por gusto, en el momento que ellos eligen, cuando
// están congelados y no hay ningún becario cerca. Regla pura: dice qué toca; quien llama silba, avisa y suena.
'use strict';

RF.Silbidos = (() => {
  const AVISO = 5, GUSTO = { manaMin: 0.5, desde: 1, hasta: 9, probabilidad: 0.5 };      // probabilidad por segundo
  // e: { silbido (segundos que le quedan), avisado, esMio (lo lleva este navegador: yo o, en el PvP, la máquina que llevo), congelado, bot: { mana } | null }
  // azar() y sinBecariosCerca() se piden solo si hacen falta (el azar no se gasta sin motivo)
  // → { silbido, avisado, avisa, forzado, gusto }
  const paso = (e, dt, azar, sinBecariosCerca) => {
    const silbido = e.silbido - dt;
    let avisado = e.avisado, avisa = false;
    if (e.esMio && silbido <= AVISO && !avisado) { avisado = true; avisa = true; }
    const forzado = silbido <= 0;
    const gusto = !forzado && !!e.bot && e.congelado && e.bot.mana >= GUSTO.manaMin && silbido > GUSTO.desde && silbido < GUSTO.hasta
      && azar() < dt * GUSTO.probabilidad && sinBecariosCerca();
    return { silbido, avisado, avisa, forzado, gusto };
  };
  return { paso, AVISO };
})();

;
// Fans of Rouflage · DOMINIO: LA SOSPECHA de un becario bot hacia un colado. Es un número de 0 a 1,3: con 0,5 le pica la curiosidad y se acerca a
// mirar («?»); con 1 te ha visto, apunta («!») y dispara. Sube hacia lo que «cantas» dividido por el mínimo que necesita para distinguirte
// desde esa distancia, y baja cuando no te ve. Reglas puras: no miran la partida, solo los números que se les pasan.
'use strict';

RF.Sospecha = (() => {
  const CONTORNO = 0.85;      // por debajo de este hielo se le ve el contorno (se mueve o se acaba de mover)
  const entre = (a, b, t) => a + (b - a) * t;
  // lo que sube la sospecha hacia un colado que está en la luz, a distancia `d`.
  // o: { d, canta (0 a 1), minimo (lo que debe cantar a esa distancia), ojo (el ojo que tiene hoy, 0,55 a 1,45), hielo, camo, uv (la linterna ultravioleta ve mejor la pintura: su factor, o 1) }
  const nivel = o => {
    const quieto = o.hielo >= CONTORNO;
    let n = o.canta / (o.minimo * (quieto ? o.ojo : 1)) * (quieto ? o.uv : 1);
    if (quieto && o.d < 45) n = Math.max(n, 0.35 + 0.8 * (1 - o.d / 45));      // pegado a él, hasta el mejor camuflaje se nota (el contorno, la sombra)
    if (quieto && o.camo >= 100 && o.d < 110) n = Math.max(n, 0.5 + 0.8 * (1 - o.d / 110));      // al 100 % le brilla el contorno: se acerca a mirar y, de cerca, lo ve
    return n;
  };
  // la sospecha ya tenida `s` ante un nivel `n` durante `dt` segundos; `rapida`: lo ve moverse con el contorno (y sin pasos de gato)
  const avanza = (s, n, rapida, dt) => (n > s ? Math.min(1.3, s + (n - s) * (rapida ? 3 : 1.4) * dt + 0.02 * dt) : Math.max(n, s - 0.2 * dt));
  const pierde = (s, dt) => Math.max(0, s - 0.14 * dt);      // no lo ve: se le va olvidando
  const tropieza = s => Math.max(s, 0.55);      // se ha tropezado con él: se para a mirar
  // lo que tiene que «cantar» un camaleón para que un becario lo distinga a esa distancia; si va atento (tras un silbido), algo menos
  const minimoVista = (d, atento, cerca, lejos, luzLargo) => entre(cerca, lejos, Math.min(1, d / luzLargo)) * (atento > 1 ? 0.85 : 1);
  return { nivel, avanza, pierde, tropieza, minimoVista, CONTORNO };
})();

;
// Fans of Rouflage · DOMINIO: EL ESCAPARATE DE LA TIENDA (decidido por Daniel el 5-11-2026, ADR 052). La tienda vende todo lo de pago del
// armario por categorías; el armario ya solo sirve para vestirse. Lo de la TIENDA (de: 'tienda') se paga solo con Acciones; lo que siempre
// fue de Gotas (de: 'gotas': escenarios y muebles de Mi escenario) sigue pudiéndose pagar con las dos. Si te faltan Acciones, la pestaña
// ACCIONES marca el paquete de cambio de Gotas que te llega. Cada semana hay un conjunto del Rumble destacado, el mismo para todos.
// Reglas puras: sin pantalla, sin SAVE, sin reloj (la fecha llega de fuera).
'use strict';

RF.Escaparate = (() => {
  // con qué se puede pagar una pieza
  const monedas = it => (it && it.de === 'tienda' ? ['acciones'] : ['gotas', 'acciones']);

  // las categorías con algo a la venta y sus piezas: primero lo que aún no tienes, de más barato a más caro (lo tuyo, al final).
  // catalogo: [{ id, corto, items }]; precio(it) → { acciones } | null; tuyo(catId, it) → true si ya la tienes y no se compra otra
  const enVenta = (catalogo, precio, tuyo) => {
    const cats = [];
    for (const cat of catalogo) {
      const items = [];
      for (const it of cat.items) { const pr = precio(it); if (pr) items.push({ it, precio: pr, tuyo: !!tuyo(cat.id, it) }); }
      if (!items.length) continue;
      items.sort((a, b) => (a.tuyo - b.tuyo) || (a.precio.acciones - b.precio.acciones));
      cats.push({ id: cat.id, corto: cat.corto, items });
    }
    return cats;
  };

  // el paquete de cambio de Gotas más pequeño que cubre lo que te falta (canje: [{ gotas, n }], de menor a mayor); -1 si ninguno llega
  const paqueteQueLlega = (canje, faltan) => {
    if (!(faltan > 0)) return -1;
    return canje.findIndex(pk => pk.n >= faltan);
  };

  // la semana (número) de una fecha 'AAAA-MM-DD', contando desde el 1-1-1970; cambia de golpe cada 7 días
  const semanaDe = fecha => {
    const ms = Date.parse(String(fecha) + 'T00:00:00Z');
    return Number.isFinite(ms) ? Math.floor(ms / 864e5 / 7) : 0;
  };

  // el conjunto destacado de la semana: va rotando por la lista, igual para todos
  const destacado = (lista, semana) => (lista.length ? lista[((semana % lista.length) + lista.length) % lista.length] : null);

  return Object.freeze({ monedas, enVenta, paqueteQueLlega, semanaDe, destacado });
})();

;
// Fans of Rouflage · DOMINIO: LA CUENTA DE PROBADOR (rol alfa, ADR 146; core/js/sistema/probador.js). Lo que decide Rouflage:
// · por dónde va una compra con euros de la tienda (viaEuros): con cuenta de probador la lleva core (MONEDAS.compraReal, que en la alfa y en
//   localhost no cobra y pide la entrega al servidor), igual que donde hay pago de verdad; si no, lo de siempre;
// · qué hacer con lo que devuelve esa compra (trasCompra): ya entregada, o la compra de prueba de siempre si core cae en ella;
// · qué es un estado de la cuenta que se puede aplicar (esEstado: lo que devuelven rf_estado y el regalo de probador);
// · qué se limpia de la partida de este navegador tras resetear la cuenta (limpia), para que al recargar mande el servidor y ninguna copia de
//   aquí vuelva a subir lo borrado. Sigue lo que borra el servidor (servidor/162, _rouflage_resetear):
//     siempre    las partidas y los premios diarios pendientes de mandar (rfCola, rfDiarioCola)
//     recursos   Gotas, Acciones, lo comprado en la tienda, la cuenta del gachapón, la colección, lo puesto, el DESBLOQUEAR TODO de pruebas y el pase premium
//     progreso   los puntos y cobros del pase, el calendario del diario (no el día del último cobro: es un tope), misiones, semana, logros,
//                talentos, tutoriales y guías vistos, y los mapas abiertos ganando
//   Se quedan las preferencias (canción, mapa elegido, menú de pintar, avisos), Mi escenario y el tope de Gotas del día.
// Reglas puras: sin pantalla, sin SAVE, sin reloj ni almacén (la partida llega de fuera).
'use strict';

RF.Probador = (() => {
  const viaEuros = ({ pago, probador, servidor }) => (pago || probador ? 'pago' : servidor ? 'servidor' : 'local');
  // qué hacer con lo que devuelve MONEDAS.compraReal: una compra de verdad o de probador ya la ha entregado el servidor ('hecha'); si core
  // cae en la compra de prueba local ({ prueba: true }: en desarrollo, con un producto que aún no está en el servidor), se entrega por el
  // camino de prueba de siempre, el del servidor o el de la partida local; cualquier otra cosa, nada
  const trasCompra = (r, { servidor }) => (r && r.real ? 'hecha' : r && r.prueba ? (servidor ? 'servidor' : 'local') : 'nada');
  const esEstado = e => !!e && typeof e === 'object' && Number.isFinite(e.gotas) && Number.isFinite(e.acciones);

  const PENDIENTE = ['rfCola', 'rfDiarioCola'];
  const RECURSOS = ['tienda', 'gacha', 'gachaCasa'];
  const PROGRESO = ['misiones', 'semana', 'logros', 'talentos', 'tuto', 'guia', 'jugado', 'gana', 'mapasGana'];
  // lo que hay en el navegador fuera de la partida y es progreso: partidas jugadas, la ayuda y los avisos ya vistos
  const CLAVES_PROGRESO = ['rouflage-jugadas', 'rouflage-ayuda', 'rouflage-perfil-visto', 'rouflage-guarda-visto', 'rouflage-aviso-cuenta'];
  const toca = que => ({ recursos: que === 'recursos' || que === 'todo', progreso: que === 'progreso' || que === 'todo' });

  function limpiaRecursos(p) {
    p.gotas = 0; p.acciones = 0;
    for (const k of RECURSOS) delete p[k];
    if (p.armario && typeof p.armario === 'object') Object.assign(p.armario, { tengo: [], unidades: {}, puesto: {}, todo: false });
    if (p.pase && typeof p.pase === 'object') { p.pase.premium = false; delete p.pase.repes; }
  }
  function limpiaProgreso(p) {
    for (const k of PROGRESO) delete p[k];
    const pase = p.pase && typeof p.pase === 'object' ? p.pase : null;
    if (pase) { p.pase = { xp: 0, premium: !!pase.premium, purp: [] }; if (pase.repes !== undefined) p.pase.repes = pase.repes; }
    const ultimo = p.diario && typeof p.diario === 'object' ? p.diario.ultimo : undefined;
    delete p.diario;
    if (ultimo) p.diario = { dia: 0, ultimo, mes: '', delMes: 0, hito: '' };
  }
  // limpia la partida `p` (se cambia la que llega) según `que`: 'recursos' | 'progreso' | 'todo'. Otro valor no toca nada. Devuelve `p`
  function limpia(p, que) {
    const t = toca(que);
    if (!p || typeof p !== 'object' || (!t.recursos && !t.progreso)) return p;
    for (const k of PENDIENTE) delete p[k];
    if (t.recursos) limpiaRecursos(p);
    if (t.progreso) limpiaProgreso(p);
    return p;
  }
  // las claves del navegador, fuera de la partida, que hay que borrar con ese reseteo
  const claves = que => (toca(que).progreso ? CLAVES_PROGRESO.slice() : []);

  return { viaEuros, trasCompra, esEstado, limpia, claves };
})();

;
// Fans of Rouflage · SONIDO: usa el motor de sonido de la serie (core/js/sistema/sonido.js; todo se crea con código, sin archivos, y
// aquí no se cambia). Este archivo pone lo que ese motor pide a cada juego (los volúmenes), los efectos propios de este juego, los
// que suenan desde un sitio del mapa (más flojo cuanto más lejos y por el altavoz del lado donde pasa) y la bajada de la música en
// los momentos gordos. Las canciones están en musica.js.
'use strict';

// volúmenes de 0 a 1 (efectos y música por separado); se guardan en el navegador. `mudo`/`sinMusica` quedan por si algo viejo los mira.
const AUDIO = { vol: 1, volMus: 0.5, get mudo() { return this.vol === 0; }, get sinMusica() { return this.volMus === 0; } };
try {
  const v = localStorage.getItem('rouflage-vol'), m = localStorage.getItem('rouflage-vol-musica');
  AUDIO.vol = v === null ? (localStorage.getItem('rouflage-mudo') === '1' ? 0 : 1) : limita(+v, 0, 1);
  AUDIO.volMus = m === null ? (localStorage.getItem('rouflage-sin-musica') === '1' ? 0 : 0.5) : limita(+m, 0, 1);
} catch (_) { /* sin guardar */ }
// PARA COMPARAR (temporal, alfa): con `viejo` suenan la música y los efectos de antes (los prestados del Rumble); se quita al decidir
try { AUDIO.viejo = localStorage.getItem('rouflage-sonido-viejo') === '1'; } catch (_) { AUDIO.viejo = false; }
function cambiaSonidoViejo() {
  AUDIO.viejo = !AUDIO.viejo; try { localStorage.setItem('rouflage-sonido-viejo', AUDIO.viejo ? '1' : '0'); } catch (_) { /* sin guardar */ }
  audioInit(); if (typeof MUSICA_PEDIDA !== 'undefined' && MUSICA_PEDIDA) musica(MUSICA_PEDIDA); play('select');
}
const sonidoApagado = () => AUDIO.vol === 0;
const volGeneral = () => AUDIO.vol * 0.55;
const volMusica = () => AUDIO.volMus * 0.5;
function guardaVolumen() { try { localStorage.setItem('rouflage-vol', String(AUDIO.vol)); localStorage.setItem('rouflage-vol-musica', String(AUDIO.volMus)); } catch (_) { /* sin guardar */ } }
// las barras del menú: `que` es 'vol' o 'volMus', `v` de 0 a 1
function ponVolumen(que, v) {
  AUDIO[que] = limita(Math.round(v * 20) / 20, 0, 1); guardaVolumen(); audioInit();
  if (AC && M.bus) M.bus.gain.cancelScheduledValues(AC.currentTime);      // por si la música estaba agachada
  applyVolume();
  if (que === 'vol' && AUDIO.vol > 0) play('select');
}
// el botón del icono: silencia o recupera el último volumen que tenía
const _ultimoVol = { vol: 1, volMus: 0.5 };
function cambiaSonido() { if (AUDIO.vol > 0) { _ultimoVol.vol = AUDIO.vol; ponVolumen('vol', 0); } else ponVolumen('vol', _ultimoVol.vol || 1); }
function cambiaMusica() { if (AUDIO.volMus > 0) { _ultimoVol.volMus = AUDIO.volMus; ponVolumen('volMus', 0); } else ponVolumen('volMus', _ultimoVol.volMus || 1); }

/* ---------- sonidos con sitio: más flojo cuanto más lejos del centro de la pantalla y por el lado donde pasa ---------- */
const PAN = { nodos: {} };
// un altavoz para cada lado (cinco posiciones bastan); se crean cuando el audio ya existe
function panDe(p) {
  if (!AC) return master;
  const k = Math.round(limita(p, -1, 1) * 2);
  if (!PAN.nodos[k]) { try { const n = AC.createStereoPanner(); n.pan.value = k / 2; n.connect(master); PAN.nodos[k] = n; } catch (_) { PAN.nodos[k] = master; } }
  return PAN.nodos[k];
}
// como tone() y noise() de core, pero hacia el altavoz de un lado (`out`)
function tonoEn(out, f0, f1, dur, type = 'sine', vol = 0.3, delay = 0) {
  if (!AC) return; const t = AC.currentTime + delay; const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
}
function ruidoEn(out, dur, vol, freq = 1200, ftype = 'lowpass', delay = 0) {
  if (!AC) return; const t = AC.currentTime + delay; const s = AC.createBufferSource(); s.buffer = noiseBuf;
  const f = AC.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; const g = AC.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05);
}
// toca un efecto desde un punto del mundo: `SFX[nombre](volumen, altavoz)`; si queda lejos, no suena
function suenaEn(nombre, x, y, v = 1) {
  const d = typeof volumenEn === 'function' ? volumenEn(x, y) : 1; if (d < 0.05) return;
  play(nombre, v * d, panDe((x - CAM.x) / 420));
}

// los efectos grabados (core/js/sistema/sonido-archivos.js): se bajan ya, y hasta que lleguen suena el de código; con su huella o su ?v= (NUCLEO.ruta, ADR 276)
SONIDO_ARCHIVO.registra('brochazo', NUCLEO.ruta('snd/brochazo.mp3'));
SONIDO_ARCHIVO.registra('pincel', NUCLEO.ruta('snd/pincel.mp3'));
SONIDO_ARCHIVO.registra('gota', NUCLEO.ruta('snd/gota.mp3'));
SONIDO_ARCHIVO.registra('cubo', NUCLEO.ruta('snd/cubo.mp3'));
SONIDO_ARCHIVO.registra('salpica', NUCLEO.ruta('snd/salpica.mp3'));
SONIDO_ARCHIVO.registra('disparo', NUCLEO.ruta('snd/disparo.mp3'));

// efectos propios: pintar, coger un color, congelarse, silbar, pasos, la linterna, la persiana, el sello de despido y los poderes
Object.assign(SFX, {
  // el toque de pincel al pintar (snd/pincel.mp3, de Yoshi, elegido por Daniel el 7-11-2026): suena muy a menudo, así que cada toque va
  // un poco más agudo o más grave para que no canse; si el archivo no ha llegado, el «fsss» de código
  pincel: () => { if (!SONIDO_ARCHIVO.toca('pincel', { vol: 0.45, vel: 0.9 + Math.random() * 0.2 })) noise(0.09, 0.045, 2600, 'bandpass'); },
  // la gota: al coger un color con el cuentagotas y, en ráfaga, al contar las Gotas del final (snd/gota.mp3, de Yoshi, elegida por Daniel
  // el 7-11-2026), cada una un poco distinta; si no ha llegado, el «plip» de código
  gota: () => {
    if (SONIDO_ARCHIVO.toca('gota', { vol: 0.6, vel: 0.92 + Math.random() * 0.16 })) return;
    tone(880, 1500, 0.07, 'sine', 0.09); tone(1500, 1900, 0.06, 'sine', 0.05, 0.06);
  },
  // el cubo: te pinta entero de golpe en el taller, y la mancha al cobrar una misión (snd/cubo.mp3: un pegote de pintura de Yoshi, el 90 que
  // eligió Daniel el 7-11-2026; con «cubo» en la petición salían golpes de metal); si no ha llegado, el «chof» de código
  cubo: () => { if (!SONIDO_ARCHIVO.toca('cubo', { vol: 0.75 })) { noise(0.22, 0.12, 900); tone(300, 160, 0.2, 'sine', 0.1); } },
  // la brocha gigante de la pintura rápida (brochazo.js): el «frus, fras» de ida y vuelta (snd/brochazo.mp3, de Yoshi, elegido por Daniel
  // el 6-11-2026) al ritmo de las dos pasadas; si el archivo no ha llegado, el de repuesto hecho con código: las dos pasadas y la salida
  brochazo: () => {
    if (SONIDO_ARCHIVO.toca('brochazo', { vol: 0.8 })) return;
    [[0.06, 1500], [0.38, 1900]].forEach(([d, f]) => { noise(0.28, 0.13, f, 'bandpass', d); tone(f / 6, f / 9, 0.22, 'triangle', 0.025, d); });
    noise(0.25, 0.05, 3200, 'highpass', 0.72);
  },
  congela: () => { [1318, 1568, 2093].forEach((f, i) => tone(f, f, 0.16, 'sine', 0.07, i * 0.05)); noise(0.2, 0.05, 6000, 'highpass'); },
  descongela: () => { noise(0.12, 0.08, 3600, 'highpass'); [1568, 1318, 988].forEach((f, i) => tone(f, f * 0.9, 0.09, 'sine', 0.05, i * 0.045)); },
  silbido: (v = 1, out = master) => { tonoEn(out, 1500, 2300, 0.16, 'sine', 0.13 * v); tonoEn(out, 2300, 1700, 0.22, 'sine', 0.12 * v, 0.17); },
  // el disparo del becario, desde donde dispara (snd/disparo.mp3: el «pfum» de una pistola de paintball de Yoshi con este «piu» encima, la A
  // que eligió Daniel el 7-11-2026); si no ha llegado, el de código
  disparo: (v = 1, out = master) => {
    if (SONIDO_ARCHIVO.toca('disparo', { vol: 0.8 * v, salida: out })) return;
    ruidoEn(out, 0.08, 0.22 * v, 1800, 'bandpass'); tonoEn(out, 520, 150, 0.14, 'square', 0.07 * v);
  },
  // un becario anda: zapato de oficina sobre moqueta
  // pasos «boing» (Daniel, 7-11-2026: monos y divertidos, como de goma): un tono que sube y rebota, y cada pie un poco más agudo que el otro
  paso: (() => {
    let pie = 0;
    return (v = 1, out = master) => {
      // dos números al azar por pisada, como el paso de antes: el azar es el mismo que el de la partida y así no cambia lo que viene después
      const k = ((pie++ % 2) ? 1.12 : 1) * (0.98 + Math.random() * 0.04), w = v * (0.9 + Math.random() * 0.2);
      tonoEn(out, 180 * k, 300 * k, 0.09, 'sine', 0.11 * w); tonoEn(out, 300 * k, 260 * k, 0.05, 'sine', 0.05 * w, 0.08);
    };
  })(),
  // la linterna barre la sala: un «fiuu» que sube y baja, de dibujos animados (elegido por Daniel el 7-11-2026), con el aire de antes debajo
  linterna: (v = 1, out = master) => {
    tonoEn(out, 500, 1100, 0.14, 'sine', 0.06 * v); tonoEn(out, 1100, 600, 0.16, 'sine', 0.05 * v, 0.13); ruidoEn(out, 0.28, 0.03 * v, 1400, 'bandpass');
  },
  luces: () => { tone(420, 60, 0.7, 'sawtooth', 0.07); noise(0.5, 0.08, 500); },
  // la persiana de Recursos Humanos sube, se apagan las luces y suena la bocina: empieza la caza
  comienzaCaza: () => { noise(0.55, 0.18, 700, 'lowpass'); tone(90, 240, 0.5, 'sawtooth', 0.05); noise(0.08, 0.2, 2000, 'bandpass', 0.55); tone(420, 60, 0.7, 'sawtooth', 0.07, 0.7); noise(0.5, 0.08, 500, 'lowpass', 0.7); tone(880, 1320, 0.3, 'square', 0.1, 1.15); agachaMusica(1.6); },
  // «¡te he visto!»: dos notas de susto, de dibujo animado
  visto: () => { tone(420, 520, 0.14, 'sawtooth', 0.08); tone(620, 760, 0.3, 'sawtooth', 0.08, 0.15); agachaMusica(0.6); },
  // la cuenta atrás: 3, 2, 1 cada vez más agudo
  cuenta: (d = 1) => tone(520 + (3 - d) * 160, 520 + (3 - d) * 160, 0.12, 'square', 0.09),
  // el sello de DESPEDIDO: un «bonk» de dibujos animados, como un coscorrón (elegido por Daniel el 7-11-2026)
  sello: (v = 1, out = master) => { ruidoEn(out, 0.12, 0.3 * v, 600); tonoEn(out, 700, 140, 0.18, 'square', 0.06 * v); tonoEn(out, 140, 60, 0.2, 'sine', 0.25 * v); agachaMusica(0.9); },
  // despido improcedente: la pintura salpica un mueble
  // (snd/salpica.mp3: este mismo sonido con un poco de splat de pintura de Yoshi debajo, la mezcla 1 que eligió Daniel el 7-11-2026; las de
  // Yoshi solas sonaban serias: lo gracioso es el tono que cae); si no ha llegado, el de código
  salpica: () => {
    if (SONIDO_ARCHIVO.toca('salpica', { vol: 0.8 })) return;
    noise(0.14, 0.16, 1200, 'bandpass'); tone(300, 110, 0.14, 'sine', 0.08); tone(900, 400, 0.09, 'triangle', 0.04, 0.05);
  },
  // la granada de humo: pum y el siseo del humo
  humo: () => { tone(220, 60, 0.18, 'sine', 0.22); noise(0.12, 0.2, 1500, 'bandpass'); noise(1.1, 0.08, 2200, 'highpass', 0.12); },
  // prácticas: diana (campanita) al acertar a un camaleón de entrenamiento
  diana: () => { tone(1760, 1760, 0.12, 'sine', 0.09); tone(2637, 2637, 0.18, 'sine', 0.06, 0.06); },
  // los poderes del fantasma: apagón (clic y la pila que se muere), mano fría (escalofrío)
  apagon: () => { noise(0.04, 0.14, 3000, 'highpass'); tone(600, 40, 0.5, 'sawtooth', 0.06, 0.05); },
  manoFria: () => { for (let i = 0; i < 6; i++) tone(1100 + (i % 2) * 180, 1000, 0.06, 'triangle', 0.05, i * 0.06); noise(0.4, 0.05, 5000, 'highpass'); },
  // la recta final: bocina y la música que cambia
  recta: () => { tone(330, 330, 0.25, 'sawtooth', 0.07); tone(440, 440, 0.3, 'sawtooth', 0.06, 0.05); tone(660, 660, 0.35, 'sawtooth', 0.06, 0.1); agachaMusica(0.8); },
  latido: (v = 1) => { tone(72, 46, 0.12, 'sine', 0.34 * v); tone(64, 42, 0.12, 'sine', 0.24 * v, 0.17); },
});
Object.assign(THROTTLE, { pincel: 70, silbido: 110, disparo: 80, latido: 280, paso: 90, linterna: 700, visto: 2500, sello: 150 });
// PARA COMPARAR (temporal): con el sonido viejo, cada efecto nuevo suena como sonaba antes (o no suena, si antes no había nada)
const FX_VIEJO = { paso: [], linterna: [], visto: [], comienzaCaza: ['go', 'luces'], cuenta: ['tick'], sello: ['despido', 'slam'], salpica: ['clank'], humo: ['luces', ['disparo', 0.8]], diana: ['pop'], apagon: ['luces'], manoFria: ['pop'], descongela: ['pop'], recta: ['horn'] };
const _playNuevo = play;
play = (n, ...a) => {
  if (!AUDIO.viejo) return _playNuevo(n, ...a);
  if (n in FX_VIEJO) { for (const v of FX_VIEJO[n]) Array.isArray(v) ? _playNuevo(...v) : _playNuevo(v); return; }
  return _playNuevo(n, typeof a[0] === 'number' ? a[0] : 1);      // sin altavoz de lado
};

// la música baja un momento para que un efecto gordo se oiga bien, y vuelve sola
function agachaMusica(seg = 0.8) {
  if (!AC || !M.bus || volMusica() === 0) return;
  const g = M.bus.gain, t = AC.currentTime;
  if (AUDIO.viejo) return;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(volMusica() * 0.3, t + 0.06); g.setTargetAtTime(volMusica(), t + seg, 0.25);
}
