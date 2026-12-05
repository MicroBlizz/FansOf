// Fans Of · paquete games/panic/paquetes/juego.js (construir, ADR 276): 24 archivos; la tabla de líneas va en games/panic/paquetes/juego.js.lineas.json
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
// Fans of Panic · Guardado: fichas, estrellas por nivel, galería destapada, vidas y ajustes, en localStorage (clave SAVE_KEY, de js/ajustes.js).
'use strict';

const SAVE = {
  fichas: 0,         // la moneda del juego: llaves, seguir tras perder, potenciadores
  estrellas: {},     // por nivel: { 'playa-1': 3, ... }
  galeria: {},       // ilustraciones destapadas: { 'playa-1': 1 } (1 = con menos de 3 estrellas, 2 = a pantalla completa)
  llaves: ['playa'], // mundos abiertos
  vidas: 5, vidaT: 0,// corazones y cuándo (ms) toca el siguiente
  musica: 1, efectos: 1,
  vibra: 1,
  tutorial: 0,       // 1 cuando ya se ha jugado el primer nivel con consejos
  partidas: 0,
  record: 0,         // mejor puntuación de un nivel
};

function cargaGuarda() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    for (const k in SAVE) if (k in d) SAVE[k] = d[k];
  } catch (e) { /* sin guardado: valores de fábrica */ }
  recuperaVidas();
}

function guarda() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
  if (typeof CUENTA !== 'undefined') CUENTA.cambio();   // la partida en la nube (core)
}

// los corazones vuelven solos, uno cada AJUSTES.vidaCada segundos
function recuperaVidas() {
  const ahora = Date.now();
  if (SAVE.vidas >= AJUSTES.vidas) { SAVE.vidaT = 0; return; }
  if (!SAVE.vidaT) { SAVE.vidaT = ahora + AJUSTES.vidaCada * 1000; return; }
  while (SAVE.vidas < AJUSTES.vidas && SAVE.vidaT <= ahora) { SAVE.vidas++; SAVE.vidaT += AJUSTES.vidaCada * 1000; }
  if (SAVE.vidas >= AJUSTES.vidas) SAVE.vidaT = 0;
}

function gastaVida() {
  recuperaVidas();
  if (SAVE.vidas <= 0) return false;
  if (SAVE.vidas === AJUSTES.vidas) SAVE.vidaT = Date.now() + AJUSTES.vidaCada * 1000;
  SAVE.vidas--; guarda();
  return true;
}

// segundos hasta el siguiente corazón (0 si están todos)
function segundosVida() { recuperaVidas(); return SAVE.vidaT ? Math.max(0, Math.ceil((SAVE.vidaT - Date.now()) / 1000)) : 0; }

const idNivel = (mundo, n) => `${mundo}-${n}`;
const estrellasDe = (mundo, n) => SAVE.estrellas[idNivel(mundo, n)] || 0;
const estrellasMundo = m => MUNDOS[m].niveles.reduce((s, _, i) => s + estrellasDe(m, i + 1), 0);

;
// Fans of Panic · Dibujo: ayudas para pintar en el canvas (cajas redondeadas, letra con borde, botones) y la lista de botones
// de cada fotograma. G es el pincel (lo crea js/principal.js). Todo se mide en el mundo de 360 de ancho.
'use strict';

let G = null;
const COL = { fondo: '#160a22', tinta: '#0d0516', rosa: '#ff5fa2', oro: '#ffd54a', cian: '#5ff2ff', verde: '#5fe88f', gris: '#5a5a66', panel: '#3a3444', blanco: '#fff8fc' };

function caja(x, y, w, h, r, fill, stroke, lw = 2) {
  G.beginPath();
  G.moveTo(x + r, y); G.arcTo(x + w, y, x + w, y + h, r); G.arcTo(x + w, y + h, x, y + h, r);
  G.arcTo(x, y + h, x, y, r); G.arcTo(x, y, x + w, y, r); G.closePath();
  if (fill) { G.fillStyle = fill; G.fill(); }
  if (stroke) { G.strokeStyle = stroke; G.lineWidth = lw; G.stroke(); }
}

// letra con borde (Baloo 2); alin: 'left' | 'center' | 'right'
function letra(txt, x, y, tam, color = COL.blanco, alin = 'center', borde = COL.tinta, lw = 4, peso = 800) {
  G.font = `${peso} ${tam}px "Baloo 2", system-ui, sans-serif`;
  G.textAlign = alin; G.textBaseline = 'middle'; G.lineJoin = 'round';
  if (borde && lw > 0) { G.lineWidth = lw; G.strokeStyle = borde; G.strokeText(txt, x, y); }
  G.fillStyle = color; G.fillText(txt, x, y);
}

// letra partida en líneas que quepan en un ancho
function parrafo(txt, x, y, w, tam, color = COL.blanco, alin = 'center', alto = tam * 1.25) {
  G.font = `700 ${tam}px "Baloo 2", system-ui, sans-serif`;
  const lineas = []; let fila = '';
  for (const p of txt.split(' ')) {
    const prueba = fila ? fila + ' ' + p : p;
    if (G.measureText(prueba).width > w && fila) { lineas.push(fila); fila = p; } else fila = prueba;
  }
  if (fila) lineas.push(fila);
  lineas.forEach((l, i) => letra(l, x, y + i * alto, tam, color, alin, COL.tinta, 3, 700));
  return lineas.length * alto;
}

function circulo(x, y, r, fill, stroke, lw = 2) {
  G.beginPath(); G.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { G.fillStyle = fill; G.fill(); }
  if (stroke) { G.strokeStyle = stroke; G.lineWidth = lw; G.stroke(); }
}

// texto oscuro sin borde (dentro de una burbuja blanca)
function parrafoTinta(txt, x, y, w, tam) {
  G.font = `700 ${tam}px "Baloo 2", system-ui, sans-serif`;
  const lineas = []; let fila = '';
  for (const p of txt.split(' ')) { const pr = fila ? fila + ' ' + p : p; if (G.measureText(pr).width > w && fila) { lineas.push(fila); fila = p; } else fila = pr; }
  if (fila) lineas.push(fila);
  lineas.forEach((l, i) => letra(l, x, y + i * tam * 1.2, tam, COL.tinta, 'center', null, 0, 700));
}

const dentro = (r, px, py) => r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;

// ---------- botones de las pantallas ----------
// Cada fotograma se vacía la lista (js/pantalla.js) y cada botón dibujado se apunta con su acción; un toque (js/entrada.js)
// busca el último botón que esté debajo del dedo.
const UI = []; UI.enter = null; UI.atras = null;
const PLACA = { [COL.rosa]: 'boton', [COL.oro]: 'boton-oro', [COL.panel]: 'boton-azul', [COL.verde]: 'boton-azul' };   // qué placa de Yoshi lleva cada color (nada de gris ni lila: Daniel)
function botonUI(txt, x, y, w, h, accion, col = COL.rosa, colTxt = COL.tinta, tam = 16) {
  const placa = sprite(PLACA[col] || 'boton-azul');
  if (placa) { G.drawImage(placa, x, y, w, h + 4); colTxt = COL.tinta; }
  else { caja(x, y + 4, w, h, 10, COL.tinta, null); caja(x, y, w, h, 10, col, COL.tinta, 2.5); }
  letra(txt, x + w / 2, y + h / 2 + 1, tam, colTxt, 'center', null, 0);
  UI.push({ x, y, w, h, accion });
  return { x, y, w, h };
}
function zonaUI(x, y, w, h, accion) { UI.push({ x, y, w, h, accion }); }
function toqueUI(px, py) {
  for (let i = UI.length - 1; i >= 0; i--) if (dentro(UI[i], px, py)) { SONIDO.boton(); UI[i].accion(); return true; }
  return false;
}

// una estrella de cinco puntas, llena o vacía (sprite de Yoshi si está; si no, dibujada)
function estrella(x, y, r, llena = true) {
  if (sprite('estrella')) { G.globalAlpha = llena ? 1 : 0.25; pintaSprite('estrella', x, y, r * 2.2); G.globalAlpha = 1; return; }
  G.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; G.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  G.closePath(); G.fillStyle = llena ? COL.oro : '#2a2235'; G.fill(); G.strokeStyle = COL.tinta; G.lineWidth = Math.max(1, r * 0.22); G.lineJoin = 'round'; G.stroke();
}

// una ficha (la moneda del juego)
function ficha(x, y, r) {
  if (sprite('ficha')) { pintaSprite('ficha', x, y, r * 2.2); return; }
  circulo(x, y + 1.5, r, COL.tinta, null); circulo(x, y, r, COL.rosa, COL.tinta, Math.max(1, r * 0.18));
  letra('P', x, y + 1, r * 1.3, COL.blanco, 'center', COL.tinta, r * 0.3);
}

// un corazón (las vidas)
function corazon(x, y, r, lleno = true) {
  if (sprite('corazon')) { G.globalAlpha = lleno ? 1 : 0.25; pintaSprite('corazon', x, y, r * 2.2); G.globalAlpha = 1; return; }
  G.beginPath();
  G.moveTo(x, y + r);
  G.bezierCurveTo(x - r * 1.4, y - r * 0.2, x - r * 0.7, y - r * 1.1, x, y - r * 0.4);
  G.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.4, y - r * 0.2, x, y + r);
  G.closePath(); G.fillStyle = lleno ? '#ff4d6d' : '#2a2235'; G.fill(); G.strokeStyle = COL.tinta; G.lineWidth = Math.max(1, r * 0.25); G.lineJoin = 'round'; G.stroke();
}

// ---------- con los dibujos de Yoshi (js/sprites.js) ----------
// una palabra pintada (img/palabra-<nombre>.png); si no está, el texto con letra
function palabra(nombre, txt, x, y, alto, col = COL.blanco) {
  if (sprite('palabra-' + nombre)) { pintaSprite('palabra-' + nombre, x, y, alto); return; }
  letra(txt, x, y, alto * 0.8, col);
}

// los diez dígitos de img/numeros.png: se buscan una vez por las columnas transparentes que los separan (Yoshi no los deja
// igual de separados). Devuelve [{x, w}] x10, o null si la hoja no está o no salen diez trozos.
let DIGITOS = null;
function digitos() {
  const im = sprite('numeros');
  if (!im) return null;
  if (DIGITOS) return DIGITOS.length === 10 ? DIGITOS : null;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, im.width, im.height).data, llena = x => { for (let y = 0; y < im.height; y++) if (d[(y * im.width + x) * 4 + 3] > 40) return true; return false; };
  DIGITOS = []; let desde = -1;
  for (let x = 0; x <= im.width; x++) {
    const l = x < im.width && llena(x);
    if (l && desde < 0) desde = x;
    else if (!l && desde >= 0) { if (x - desde > 2) DIGITOS.push({ x: desde, w: x - desde }); desde = -1; }
  }
  return DIGITOS.length === 10 ? DIGITOS : null;
}

// un número con los dígitos pintados por Yoshi; si no están, con letra
function numero(n, x, y, alto, col = COL.blanco, alin = 'center') {
  const im = sprite('numeros'), D = digitos(), s = String(n);
  if (!im || !D || !/^[0-9]+$/.test(s)) { letra(s, x, y, alto * 0.9, col, alin); return; }
  const k = alto / im.height, ancho = [...s].reduce((t, ch) => t + D[+ch].w * k + alto * 0.04, 0);
  let cx = alin === 'center' ? x - ancho / 2 : alin === 'right' ? x - ancho : x;
  for (const ch of s) { const dg = D[+ch]; G.drawImage(im, dg.x, 0, dg.w, im.height, cx, y - alto / 2, dg.w * k, alto); cx += dg.w * k + alto * 0.04; }
}

// una barra de progreso (img/barra-vacia.png y barra-llena.png); si no están, cajas
function barra(x, y, w, h, parte, colLleno) {
  if (sprite('barra-vacia') && sprite('barra-llena')) {
    const v = sprite('barra-vacia'); G.drawImage(v, x, y, w, h);
    G.save(); G.beginPath(); G.rect(x, y, w * Math.min(1, parte), h); G.clip(); G.drawImage(sprite('barra-llena'), x, y, w, h); G.restore();
    return;
  }
  caja(x, y, w, h, h / 2, 'rgba(13,5,22,.8)', null);
  caja(x + 1, y + 1, (w - 2) * Math.min(1, parte), h - 2, h / 2 - 1, colLleno, null);
}

;
// Fans of Panic · Sprites: todos los dibujos del juego los pinta Yoshi (/encolar-recurso, pedidos en herramientas/comfyui/panic/)
// y viven en img/<nombre>.png con el fondo ya quitado (los fondos y texturas, en .jpg). Aquí se cargan y se pintan centrados; mientras uno no exista, se pinta un
// disco liso del color que toque (solo para poder jugar: no es arte del juego).
'use strict';

const SPR = { cache: {} };
const EN_JPG = ['mapa-', 'portada-fondo', 'papel', 'panel'];   // fondos y texturas sin transparencia: van en jpg (pesan mucho menos)
const extension = nombre => (EN_JPG.some(p => nombre.startsWith(p)) ? 'jpg' : 'png');

function sprite(nombre) {
  if (!(nombre in SPR.cache)) {
    const im = new Image(); SPR.cache[nombre] = null;
    im.onload = () => { SPR.cache[nombre] = im; };
    const src = `img/${nombre}.${extension(nombre)}`;
    im.src = typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src;   // con su huella o su ?v= (NUCLEO.ruta, ADR 276); en los tests, sin core, tal cual
  }
  return SPR.cache[nombre];
}

// pinta el sprite centrado en (x, y) con `alto` de alto (el ancho sigue la proporción), girado `rot` radianes;
// si no está, un disco del color `col` con una letra encima. Devuelve si había sprite.
function pintaSprite(nombre, x, y, alto, rot = 0, col = COL.gris, letraProv = '') {
  const im = sprite(nombre);
  G.save(); G.translate(x, y); G.rotate(rot);
  if (im) G.drawImage(im, -alto * im.width / im.height / 2, -alto / 2, alto * im.width / im.height, alto);
  else { circulo(0, 0, alto / 2, col, COL.tinta, 2); if (letraProv) letra(letraProv, 0, 1, alto * 0.5, COL.tinta, 'center', null, 0); }
  G.restore();
  return !!im;
}

// las que conviene tener cargadas antes de empezar un nivel
function precargaSprites() {
  for (const n of ['cuter', 'becario', 'cangrejo', 'fotocopiadora', 'flamenco', 'mancuerna', 'dragon', 'kraken', 'hijo', 'lola',
    'obj-hielo', 'obj-escudo', 'obj-tijera', 'obj-bomba', 'obj-fantasma', 'obj-iman', 'obj-doble', 'obj-lola', 'obj-locura',
    'corazon', 'ficha', 'estrella', 'anuncio', 'boton', 'boton-oro', 'boton-azul', 'numeros', 'barra-vacia', 'barra-llena']) sprite(n);
}

;
// Fans of Panic · Mundos y niveles. TRASFONDO: Microblizz ha comprado la revista ilustrada PANIC! y ha tapado todas sus portadas
// con paneles grises de «Cumplimiento Corporativo» para venderlas después en cajas sorpresa. Tú eres el último becario de
// maquetación, con el cúter en la mano: recorta los paneles y destapa cada ilustración antes de que se acabe el turno. Dentro
// de cada panel patrulla un Inspector (el jefe del mundo) y por los bordes corren los becarios-robot de Microblizz.
// Cada mundo es un departamento al que Microblizz ha mandado a una ilustradora de la revista. Aquí van sus textos, colores,
// el jefe y las cifras de cada nivel (velocidades, becarios, tiempo); las cifras generales están en js/ajustes.js.
'use strict';

const MUNDOS = {
  playa: {
    nombre: 'PLAYA', color: '#1fb6c9', claro: '#8fe9f5', fondo: '#07323b', chica: 'Coral', oficio: 'La socorrista',
    jefe: { nombre: 'Cangrejo Rey', tipo: 'cangrejo', color: '#ff6b4a' },
    intro: 'Microblizz ha comprado la playa para que sus ejecutivos veraneen gratis. Coral sigue vigilando el agua… tapada por un panel gris.',
    niveles: [
      { jefe: 14, becarios: 1, tiempo: 90, tam: 10 },
      { jefe: 17, becarios: 1, tiempo: 80, tam: 10 },
      { jefe: 20, becarios: 2, tiempo: 75, tam: 10 },
      { jefe: 24, becarios: 2, tiempo: 75, tam: 11 },
      { jefe: 28, becarios: 3, tiempo: 70, tam: 12, final: true },
    ],
  },
  oficina: {
    nombre: 'OFICINA', color: '#8f7bff', claro: '#cfc4ff', fondo: '#1b1340', chica: 'Nora', oficio: 'La ejecutiva',
    jefe: { nombre: 'Fotocopiadora Poseída', tipo: 'fotocopiadora', color: '#9aa3b2' },
    intro: 'Nora dirigía la revista. Ahora dirige la planta 12 de la Torre de Microblizz, donde la fotocopiadora escupe hojas de recortes.',
    niveles: [
      { jefe: 18, becarios: 2, tiempo: 80, tam: 10 },
      { jefe: 22, becarios: 2, tiempo: 75, tam: 11 },
      { jefe: 26, becarios: 3, tiempo: 75, tam: 11 },
      { jefe: 30, becarios: 3, tiempo: 70, tam: 12 },
      { jefe: 34, becarios: 4, tiempo: 70, tam: 12, final: true },
    ],
  },
  piscina: {
    nombre: 'PISCINA', color: '#ff5fa2', claro: '#ffb3d6', fondo: '#3a0f2e', chica: 'Dalia', oficio: 'La DJ',
    jefe: { nombre: 'Flamenco Hinchable', tipo: 'flamenco', color: '#ff8ac2' },
    intro: 'La fiesta de la piscina la paga Microblizz, así que Dalia solo puede pinchar el jingle de la empresa. Un flamenco hinchable rebota entre los paneles.',
    niveles: [
      { jefe: 22, becarios: 2, tiempo: 75, tam: 11 },
      { jefe: 26, becarios: 3, tiempo: 75, tam: 11 },
      { jefe: 30, becarios: 3, tiempo: 70, tam: 12 },
      { jefe: 34, becarios: 4, tiempo: 70, tam: 12 },
      { jefe: 38, becarios: 4, tiempo: 65, tam: 13, final: true },
    ],
  },
  gimnasio: {
    nombre: 'GIMNASIO', color: '#5fe88f', claro: '#b6ffd0', fondo: '#0d2e1c', chica: 'Kira', oficio: 'La entrenadora',
    jefe: { nombre: 'Mancuerna Gólem', tipo: 'mancuerna', color: '#7c8a99' },
    intro: 'Microblizz obliga a los becarios a hacer cardio para ahorrar en sillas. Kira los entrena, y una mancuerna gigante embiste todo lo que se mueve.',
    niveles: [
      { jefe: 26, becarios: 3, tiempo: 75, tam: 11 },
      { jefe: 30, becarios: 3, tiempo: 70, tam: 12 },
      { jefe: 34, becarios: 4, tiempo: 70, tam: 12 },
      { jefe: 38, becarios: 4, tiempo: 65, tam: 13 },
      { jefe: 42, becarios: 5, tiempo: 65, tam: 13, final: true },
    ],
  },
  fantasia: {
    nombre: 'FANTASÍA', color: '#c86bff', claro: '#e9c4ff', fondo: '#2a0f3f', chica: 'Elira', oficio: 'La hechicera',
    jefe: { nombre: 'Dragón Mimético', tipo: 'dragon', color: '#b24dff' },
    intro: 'La saga de fantasía de la revista era la más vendida: Microblizz la ha cancelado. Elira sigue dentro, y el dragón cambia de forma en cada panel.',
    niveles: [
      { jefe: 30, becarios: 3, tiempo: 70, tam: 12 },
      { jefe: 34, becarios: 4, tiempo: 70, tam: 12 },
      { jefe: 38, becarios: 4, tiempo: 65, tam: 13 },
      { jefe: 42, becarios: 5, tiempo: 65, tam: 13 },
      { jefe: 46, becarios: 5, tiempo: 60, tam: 14, final: true },
    ],
  },
  espacio: {
    nombre: 'ESPACIO', color: '#5ff2ff', claro: '#c8fbff', fondo: '#070b2e', chica: 'Vega', oficio: 'La capitana',
    jefe: { nombre: 'Kraken Estelar', tipo: 'kraken', color: '#3ad1ff' },
    intro: 'Microblizz ha lanzado su sede al espacio para no pagar impuestos. Vega pilota la nave; el Kraken Estelar barre los paneles con tentáculos de energía.',
    niveles: [
      { jefe: 34, becarios: 4, tiempo: 70, tam: 12 },
      { jefe: 38, becarios: 4, tiempo: 65, tam: 13 },
      { jefe: 42, becarios: 5, tiempo: 65, tam: 13 },
      { jefe: 46, becarios: 5, tiempo: 60, tam: 14 },
      { jefe: 50, becarios: 6, tiempo: 60, tam: 14, final: true },
    ],
  },
};
const ORDEN_MUNDOS = ['playa', 'oficina', 'piscina', 'gimnasio', 'fantasia', 'espacio'];

// las frases de Lola al acabar: cada nivel enseña un trozo de la historia del mundo
const CHARLA = {
  playa: ['El panel decía «Contenido pendiente de revisión». Lo revisaba un cangrejo.', 'Coral dice que el cangrejo lleva corbata desde que lo ascendieron.', 'Microblizz ha puesto una sombrilla con su logo. Sin sombra: la sombra es de pago.', 'Los becarios-robot se oxidan con el agua. Les han dado chalecos salvavidas de cartón.', 'Playa libre. El Cangrejo Rey ha pedido el traslado a la Oficina.'],
  oficina: ['La planta 12 no tiene ventanas. Las ventanas eran un gasto.', 'La fotocopiadora escupe el mismo informe desde 2019.', 'Nora guarda las portadas originales en el cajón de los clips.', 'Hay una reunión que empezó el lunes y nadie se atreve a cerrar.', 'Fotocopiadora apagada. El CEO ha pedido que se vuelva a encender el lunes.'],
  piscina: ['El jingle de Microblizz suena a 140 pulsaciones por minuto. Es ilegal en tres países.', 'El flamenco lo compró el CEO con la tarjeta de empresa.', 'Dalia pincha de espaldas a los paneles para no verlos.', 'Las pelotas de playa llevan un anuncio de cada lado.', 'Fiesta liberada. El flamenco ha salido volando. No se sabe hacia dónde.'],
  gimnasio: ['Las cintas de correr generan la electricidad de la Torre.', 'Kira cuenta las flexiones de los becarios. Los becarios no tienen brazos.', 'La mancuerna pesa lo mismo que las deudas de Microblizz.', 'Hay una báscula que cobra por pesarte.', 'Gimnasio cerrado por fin. Los becarios han pedido una silla.'],
  fantasia: ['La saga tenía 34 tomos. Microblizz los ha fundido en un resumen de dos páginas.', 'El dragón no sabe qué forma tiene porque nadie ha terminado de dibujarlo.', 'Elira guarda un hechizo para devolver a los despedidos.', 'Los fuegos fatuos son becarios con una vela.', 'Saga recuperada. Microblizz ya la ha vuelto a cancelar por si acaso.'],
  espacio: ['La sede espacial no paga impuestos ni oxígeno.', 'El Kraken era el logo de un juego cancelado. Se escapó del cementerio.', 'Vega vuela sin GPS: el GPS es un servicio premium.', 'Los drones son becarios que no cabían en la nave.', 'Panel final recortado. La revista PANIC! vuelve a los quioscos. Microblizz va a por el siguiente.'],
};

;
// Fans of Panic · Ilustraciones: la portada que se destapa en cada nivel. Si existe img/<mundo>-<n>.jpg (la pinta Yoshi) se usa;
// mientras no, se dibuja un cartel provisional con los colores del mundo. También se dibuja el panel gris de Microblizz que la tapa.
'use strict';

const ILUS = { cache: {}, lienzo: null };

// la imagen del nivel (o null si aún no hay); la carga empieza la primera vez que se pide
function imagenNivel(mundo, n) {
  const k = `${mundo}-${n}`;
  if (!(k in ILUS.cache)) {
    const im = new Image(); ILUS.cache[k] = null;
    im.onload = () => {   // si el nivel ya había empezado con el cartel provisional, se rehace con la portada de verdad
      ILUS.cache[k] = im;
      if (enPartida() && `${JUEGO.mundo}-${JUEGO.n}` === k && !ILUS.conImagen) preparaIlustracion(JUEGO.mundo, JUEGO.n, TAB.w, TAB.h);
    };
    const src = `img/${k}.jpg`;
    im.src = typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src;   // con su huella o su ?v= (NUCLEO.ruta, ADR 276); en los tests, sin core, tal cual
  }
  return ILUS.cache[k];
}

// el cartel provisional: fondo degradado del mundo, rayos, el nombre de la ilustradora y su oficio
function pintaCartelProvisional(g, M, n, w, h) {
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, M.claro); d.addColorStop(1, M.color);
  g.fillStyle = d; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h * 0.45); g.globalAlpha = 0.18; g.fillStyle = '#fff';
  for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-h * 0.08, -h); g.lineTo(h * 0.08, -h); g.closePath(); g.fill(); }
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.25)';
  for (let i = 0; i < 40; i++) { const x = ((i * 97 + n * 31) % 100) / 100 * w, y = ((i * 57 + n * 13) % 100) / 100 * h, r = 3 + (i % 5) * 3; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = M.fondo; g.beginPath(); g.ellipse(w / 2, h * 0.62, w * 0.22, h * 0.3, 0, 0, Math.PI * 2); g.fill();   // la silueta provisional de la chica
  g.fillStyle = M.claro; g.beginPath(); g.arc(w / 2, h * 0.3, w * 0.13, 0, Math.PI * 2); g.fill();
  g.font = `800 ${Math.round(w * 0.1)}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = w * 0.02; g.strokeStyle = M.fondo; g.fillStyle = '#fff';
  g.strokeText(M.chica, w / 2, h * 0.86); g.fillText(M.chica, w / 2, h * 0.86);
  g.font = `700 ${Math.round(w * 0.05)}px "Baloo 2", system-ui, sans-serif`;
  g.strokeText(tr(M.oficio) + ' · ' + n, w / 2, h * 0.93); g.fillText(tr(M.oficio) + ' · ' + n, w / 2, h * 0.93);
}

// prepara el lienzo con la ilustración del nivel a las medidas del tablero (se pinta recortada por las casillas destapadas)
function preparaIlustracion(mundo, n, w, h) {
  const c = document.createElement('canvas'); c.width = Math.round(w * PAN.k); c.height = Math.round(h * PAN.k);
  const g = c.getContext('2d'); g.scale(PAN.k, PAN.k);
  const im = imagenNivel(mundo, n);
  if (im) {   // la portada de Yoshi ENTERA (sin recortar ni acercar el cuerpo); el hueco que sobra, con la misma imagen desenfocada y oscura
    const cubre = Math.max(w / im.width, h / im.height), cabe = Math.min(w / im.width, h / im.height);
    g.filter = 'blur(14px) brightness(.55)';
    g.drawImage(im, (w - im.width * cubre) / 2, (h - im.height * cubre) / 2, im.width * cubre, im.height * cubre);
    g.filter = 'none';
    g.drawImage(im, (w - im.width * cabe) / 2, (h - im.height * cabe) / 2, im.width * cabe, im.height * cabe);
  } else pintaCartelProvisional(g, MUNDOS[mundo], n, w, h);
  ILUS.lienzo = c; ILUS.conImagen = !!im;
}

// el panel gris de Cumplimiento de Microblizz: la textura de Yoshi (img/panel.png) repetida; mientras no esté, gris con rayas
function pintaPanel(x, y, w, h, t) {
  const tex = sprite('papel') || sprite('panel');   // el papel de Microblizz; si aún no está, el panel de metal
  if (tex) { G.save(); G.fillStyle = G.createPattern(tex, 'repeat'); G.translate(x, y); G.fillRect(0, 0, w, h); G.restore(); return; }
  G.fillStyle = COL.panel; G.fillRect(x, y, w, h);
  G.save(); G.beginPath(); G.rect(x, y, w, h); G.clip();
  G.globalAlpha = 0.12; G.fillStyle = '#fff';
  for (let i = -h; i < w + h; i += 28) { G.beginPath(); G.moveTo(x + i, y); G.lineTo(x + i + 14, y); G.lineTo(x + i + 14 - h, y + h); G.lineTo(x + i - h, y + h); G.closePath(); G.fill(); }
  G.globalAlpha = 0.35; G.translate(x + w / 2, y + h / 2); G.rotate(-0.45);
  G.font = `800 ${Math.round(w * 0.07)}px "Baloo 2", system-ui, sans-serif`; G.textAlign = 'center'; G.textBaseline = 'middle'; G.fillStyle = '#fff';
  for (let f = -3; f <= 3; f++) G.fillText(tr('CUMPLIMIENTO · MICROBLIZZ'), ((f % 2) ? 20 : -20) + Math.sin(t) * 2, f * w * 0.19);
  G.restore();
}

;
// Fans of Panic · Efectos: partículas (confeti del color del mundo al destapar), textos que suben (+puntos, COMBO x3),
// temblor de cámara, parón de un instante (hit-stop), cámara lenta en los cortes grandes y vibración del móvil.
'use strict';

const FX = { parts: [], textos: [], temblor: 0, paron: 0, lento: 0 };

function confeti(x, y, n, col) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 160;
    FX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0.6 + Math.random() * 0.6, col, r: 2 + Math.random() * 3 });
  }
}

function textoSube(txt, x, y, col = COL.oro, tam = 18, spr = '') { FX.textos.push({ txt, x, y, col, tam, t: 1, spr }); }

function temblor(f) { FX.temblor = Math.max(FX.temblor, f); }
function paron(s) { FX.paron = Math.max(FX.paron, s); }
function camaraLenta(s) { FX.lento = Math.max(FX.lento, s); }
function vibra(ms) { if (SAVE.vibra && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { /* sin vibración */ } } }

function avanzaEfectos(dt) {
  for (const p of FX.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.vx *= 0.98; }
  FX.parts = FX.parts.filter(p => p.t > 0);
  for (const s of FX.textos) { s.t -= dt * 0.9; s.y -= 30 * dt; }
  FX.textos = FX.textos.filter(s => s.t > 0);
  FX.temblor = Math.max(0, FX.temblor - dt * 12);
}

function aplicaTemblor() { if (FX.temblor > 0) G.translate((Math.random() - 0.5) * FX.temblor * 6, (Math.random() - 0.5) * FX.temblor * 6); }

function pintaEfectos() {
  const vir = sprite('viruta');
  for (const p of FX.parts) { G.globalAlpha = Math.min(1, p.t * 2); if (vir) pintaSprite('viruta', p.x, p.y, p.r * 3, p.t * 6 + p.x); else { G.fillStyle = p.col; G.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); } }
  G.globalAlpha = 1;
  for (const s of FX.textos) { G.globalAlpha = Math.min(1, s.t * 2); if (s.spr) palabra(s.spr, s.txt, s.x, s.y, s.tam * 1.3, s.col); else letra(s.txt, s.x, s.y, s.tam, s.col); }
  G.globalAlpha = 1;
}

// barrido de luz sobre lo recién destapado: un destello que se apaga
const BARRIDOS = [];
function barrido(x, y, w, h) { BARRIDOS.push({ x, y, w, h, t: 0.35 }); }
function pintaBarridos(dt) {
  for (const b of BARRIDOS) { b.t -= dt; G.globalAlpha = Math.max(0, b.t * 2.5); G.fillStyle = '#fff'; G.fillRect(b.x, b.y, b.w, b.h); }
  G.globalAlpha = 1;
  for (let i = BARRIDOS.length - 1; i >= 0; i--) if (BARRIDOS[i].t <= 0) BARRIDOS.splice(i, 1);
}

;
// Fans of Panic · Sonido: el altavoz, el motor de música y las canciones son los de la serie (core/js/sistema/sonido.js y
// core/js/serie/canciones.js). Aquí, lo que ese motor pide a cada juego (volumen y silencio), los efectos propios y qué canción
// suena: la de espera de Microblizz en la portada, «gamer» en el nivel (más deprisa con la Tijera) y ganar o perder al final.
'use strict';

function musicUpdate() { /* la canción la elige vigilaMusica (más abajo) */ }
const sonidoApagado = () => !SAVE.efectos && !SAVE.musica;
const volGeneral = () => 1;
const volMusica = () => SAVE.musica;
const v = x => x * SAVE.efectos;

const SONIDO = {
  boton: () => tone(700, 900, 0.05, 'triangle', v(0.06)),
  gira: () => tone(500, 460, 0.03, 'triangle', v(0.02)),
  corte: n => { for (let i = 0; i < Math.min(10, 3 + n); i++) tone(700 + i * 110, 1200 + i * 110, 0.05, 'square', v(0.05), i * 0.03); noise(0.12, v(0.08), 1800); },
  combo: n => tone(600 + n * 120, 800 + n * 120, 0.08, 'triangle', v(0.06), 0.04),
  grande: () => { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, f * 1.01, 0.14, 'square', v(0.07), i * 0.05)); noise(0.3, v(0.1), 900); },
  mecha: () => noise(0.05, v(0.04), 3000, 'bandpass'),
  muere: () => { tone(220, 60, 0.5, 'sawtooth', v(0.12)); noise(0.3, v(0.12), 700); },
  objeto: () => [660, 880, 1320].forEach((f, i) => tone(f, f, 0.08, 'triangle', v(0.06), i * 0.05)),
  congela: () => tone(1200, 300, 0.4, 'sine', v(0.08)),
  escudo: () => { tone(200, 600, 0.15, 'square', v(0.08)); noise(0.12, v(0.08), 900); },
  becario: () => { tone(300, 900, 0.12, 'sawtooth', v(0.05)); },
  atrapado: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.1, 'square', v(0.07), i * 0.06)),
  gana: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.14, 'triangle', v(0.08), i * 0.1)),
  tic: () => tone(1500, 1500, 0.03, 'square', v(0.03)),
  fantasma: () => tone(900, 300, 0.3, 'sine', v(0.08)),
  locura: mala => (mala ? [600, 450, 600, 450] : [450, 600, 750]).forEach((f, i) => tone(f, f, 0.08, 'triangle', v(0.06), i * 0.07)),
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
  M.tmT = menu ? 1 : J.rapidoT > 0 ? 1.3 : J.tiempo < 10 ? 1.15 : 1;
}

;
// Fans of Panic · Tablero: la rejilla de casillas del panel. Cada casilla está TAPADA (0), DESTAPADA (1) o es TRAZO (2, la línea
// que vas cortando). El borde exterior empieza destapado: por ahí se mueve el cúter. Al cerrar un trazo, se destapa todo lo que
// quede sin el Inspector dentro (relleno desde su casilla). La silueta (SIL) es la parte de la ilustración que cuenta para el porcentaje.
'use strict';

const TAB = { x0: 0, y0: 0, w: 360, h: 480, cols: 60, filas: 80, c: 6, cel: null, sil: null, total: 0 };
const TAPADA = 0, DESTAPADA = 1, TRAZO = 2;

function calculaTablero(W, H) {
  TAB.x0 = 0; TAB.y0 = 40; TAB.w = W; TAB.c = W / TAB.cols;   // una franja fina arriba; abajo nada: el marcador flota sobre el panel
  TAB.filas = Math.max(70, Math.min(120, Math.floor((H - 40 - 6) / TAB.c)));
  TAB.h = TAB.filas * TAB.c;
}

const idx = (x, y) => y * TAB.cols + x;
const enTablero = (x, y) => x >= 0 && y >= 0 && x < TAB.cols && y < TAB.filas;
const celda = (x, y) => (enTablero(x, y) ? TAB.cel[idx(x, y)] : DESTAPADA);   // fuera del tablero cuenta como destapado (es el marco)

// un tablero nuevo: todo tapado menos el marco, y la silueta: la franja donde está la portada entera (3:4, centrada en vertical;
// js/ilustra.js la pinta ahí y rellena arriba y abajo con la misma imagen desenfocada, que no cuenta para el porcentaje)
function nuevoTablero() {
  const n = TAB.cols * TAB.filas;
  TAB.cel = new Uint8Array(n); TAB.sil = new Uint8Array(n); TAB.total = 0;
  const alto = Math.round(TAB.cols * 4 / 3), y0 = Math.max(1, Math.floor((TAB.filas - alto) / 2)), y1 = Math.min(TAB.filas - 1, y0 + alto);
  for (let y = 0; y < TAB.filas; y++) for (let x = 0; x < TAB.cols; x++) {
    const i = idx(x, y);
    if (x === 0 || y === 0 || x === TAB.cols - 1 || y === TAB.filas - 1) TAB.cel[i] = DESTAPADA;
    else if (y >= y0 && y < y1) { TAB.sil[i] = 1; TAB.total++; }
  }
}

// parte destapada de la silueta (0..1) y casillas tapadas en total
function porcentaje() {
  let d = 0;
  for (let i = 0; i < TAB.cel.length; i++) if (TAB.sil[i] && TAB.cel[i] === DESTAPADA) d++;
  return d / TAB.total;
}
function tapadasTotal() { let n = 0; for (let i = 0; i < TAB.cel.length; i++) if (TAB.cel[i] === TAPADA) n++; return n; }

// relleno desde una casilla: marca en `vis` todas las casillas TAPADAS conectadas (por los cuatro lados). Devuelve cuántas.
function rellena(x0, y0, vis) {
  if (celda(x0, y0) !== TAPADA) return 0;
  const pila = [idx(x0, y0)]; vis[pila[0]] = 1; let n = 0;
  while (pila.length) {
    const i = pila.pop(); n++;
    const x = i % TAB.cols, y = (i - x) / TAB.cols;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!enTablero(nx, ny)) continue;
      const j = idx(nx, ny);
      if (!vis[j] && TAB.cel[j] === TAPADA) { vis[j] = 1; pila.push(j); }
    }
  }
  return n;
}

// cerrar un trazo: todo lo tapado que NO alcance el Inspector se destapa, y el trazo también. Devuelve las casillas destapadas
// y, de ellas, cuántas de la silueta.
function cierraTrazo(jx, jy) {
  const vis = new Uint8Array(TAB.cel.length);
  rellena(jx, jy, vis);   // lo que queda del lado del jefe
  let n = 0, sil = 0; const nuevo = new Uint8Array(TAB.cel.length);
  for (let i = 0; i < TAB.cel.length; i++) {
    if (TAB.cel[i] === TRAZO || (TAB.cel[i] === TAPADA && !vis[i])) { TAB.cel[i] = DESTAPADA; nuevo[i] = 1; n++; if (TAB.sil[i]) sil++; }
  }
  return { n, sil, nuevo };
}

// borrar un trazo a medias (al morir): vuelve a tapado
function borraTrazo() { for (let i = 0; i < TAB.cel.length; i++) if (TAB.cel[i] === TRAZO) TAB.cel[i] = TAPADA; }

// casillas tapadas que alcanza el jefe (para saber si está ATRAPADO)
function libresDelJefe(jx, jy) { return rellena(jx, jy, new Uint8Array(TAB.cel.length)); }

// ¿es una casilla destapada con alguna tapada al lado? (el borde por el que corren los becarios)
function esBorde(x, y) {
  if (celda(x, y) !== DESTAPADA) return false;
  return celda(x + 1, y) !== DESTAPADA || celda(x - 1, y) !== DESTAPADA || celda(x, y + 1) !== DESTAPADA || celda(x, y - 1) !== DESTAPADA;
}

// ---------- pintar ----------
// la ilustración solo se ve por las casillas destapadas; el resto es el panel gris. Se pinta por filas de casillas seguidas.
function pintaTablero(t) {
  const { x0, y0, w, h, c } = TAB;
  pintaPanel(x0, y0, w, h, t);
  if (!ILUS.lienzo) return;
  G.save(); G.beginPath();
  for (let y = 0; y < TAB.filas; y++) {
    let desde = -1;
    for (let x = 0; x <= TAB.cols; x++) {
      const d = x < TAB.cols && TAB.cel[idx(x, y)] === DESTAPADA;
      if (d && desde < 0) desde = x;
      else if (!d && desde >= 0) { G.rect(x0 + desde * c, y0 + y * c, (x - desde) * c, c); desde = -1; }
    }
  }
  G.clip(); G.drawImage(ILUS.lienzo, x0, y0, w, h); G.restore();
  pintaRasgado();
  pintaTrazo(t);
}

// el borde rasgado del papel: la tira de Yoshi (img/rasgado.png) sobre cada casilla destapada del interior que tenga papel al lado,
// girada para que las fibras apunten al papel. Sin la tira no se pinta nada (el corte queda recto).
function pintaRasgado() {
  const im = sprite('rasgado'); if (!im) return;
  const { x0, y0, c } = TAB, lados = [[1, 0, 0], [0, 1, Math.PI / 2], [-1, 0, Math.PI], [0, -1, -Math.PI / 2]];
  let n = 0;
  for (let y = 1; y < TAB.filas - 1 && n < 900; y++) for (let x = 1; x < TAB.cols - 1; x++) {
    if (TAB.cel[idx(x, y)] !== DESTAPADA) continue;
    for (const [dx, dy, rot] of lados) {
      if (TAB.cel[idx(x + dx, y + dy)] !== TAPADA) continue;
      G.save(); G.translate(x0 + (x + 0.5) * c, y0 + (y + 0.5) * c); G.rotate(rot);
      G.drawImage(im, 0, -c * 0.6, c * 1.1, c * 1.2); G.restore(); n++;
    }
  }
}

// el marco de revista alrededor del panel (img/marco.png, con el centro transparente); sin él no hay marco
function pintaMarco() {
  const im = sprite('marco'); if (!im) return;
  G.drawImage(im, TAB.x0 - 4, TAB.y0 - 4, TAB.w + 8, TAB.h + 8);
}

// el trazo que vas cortando: una línea viva que cambia de color según el peligro
function pintaTrazo(t) {
  const { x0, y0, c } = TAB, J = JUEGO;
  const col = J.mechaT > 0 ? '#ff3b3b' : J.peligro ? COL.oro : COL.blanco, linea = sprite('corte');
  G.fillStyle = col; G.shadowColor = col; G.shadowBlur = linea ? 0 : 6;
  if (J.peligro || J.mechaT > 0) G.globalAlpha = 0.85;
  for (let i = 0; i < TAB.cel.length; i++) {
    if (TAB.cel[i] !== TRAZO) continue;
    const x = i % TAB.cols, y = (i - x) / TAB.cols;
    if (!linea) { G.fillRect(x0 + x * c + 1, y0 + y * c + 1, c - 2, c - 2); continue; }
    const vert = celda(x, y - 1) === TRAZO || celda(x, y + 1) === TRAZO;   // la línea de corte punteada de Yoshi, en horizontal o en vertical
    G.save(); G.translate(x0 + (x + 0.5) * c, y0 + (y + 0.5) * c); if (vert) G.rotate(Math.PI / 2); G.drawImage(linea, -c / 2, -c / 2, c, c); G.restore();
  }
  G.shadowBlur = 0; G.globalAlpha = 1;
  if (J.mechaT > 0 && J.mecha) { const m = J.mecha; circulo(x0 + (m.x + 0.5) * c, y0 + (m.y + 0.5) * c, c * 0.9 + Math.sin(t * 40) * 1.5, '#ffb347', COL.tinta, 1.5); }
}

// ---------- zonas (poderes y locuras) ----------
// destapa las casillas tapadas a menos de r de (cx, cy); devuelve cuántas de la silueta
function destapaCirculo(cx, cy, r) {
  let sil = 0;
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    if (!enTablero(x, y) || (x - cx) ** 2 + (y - cy) ** 2 > r * r) continue;
    const i = idx(x, y);
    if (TAB.cel[i] === TAPADA) { TAB.cel[i] = DESTAPADA; if (TAB.sil[i]) sil++; }
  }
  return sil;
}

// destapa (o tapa) un rectángulo de casillas; devuelve cuántas cambió
function cambiaRect(x0, y0, w, h, de, a) {
  let n = 0;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    if (x <= 0 || y <= 0 || x >= TAB.cols - 1 || y >= TAB.filas - 1) continue;   // el marco nunca cambia
    const i = idx(x, y);
    if (TAB.cel[i] === de) { TAB.cel[i] = a; n++; }
  }
  return n;
}

// el reflejo de lo recién destapado al otro lado del eje vertical (Doble cúter): lo que tenga `vis` marcado
function reflejaDestapado(vis) {
  let sil = 0;
  for (let y = 0; y < TAB.filas; y++) for (let x = 0; x < TAB.cols; x++) {
    if (!vis[idx(x, y)]) continue;
    const j = idx(TAB.cols - 1 - x, y);
    if (TAB.cel[j] === TAPADA) { TAB.cel[j] = DESTAPADA; if (TAB.sil[j]) sil++; }
  }
  return sil;
}

// el panel crece: tapa de nuevo `n` casillas destapadas del interior que tengan una tapada al lado
function creceTapado(n) {
  const cand = [];
  for (let y = 1; y < TAB.filas - 1; y++) for (let x = 1; x < TAB.cols - 1; x++) if (esBorde(x, y)) cand.push(idx(x, y));
  for (let k = 0; k < n && cand.length; k++) { const i = Math.floor(Math.random() * cand.length); TAB.cel[cand[i]] = TAPADA; cand.splice(i, 1); }
}

;
// Fans of Panic · El cúter: se mueve casilla a casilla por lo destapado y, al entrar en lo tapado, va dejando TRAZO. Al volver a
// lo destapado, el trazo se cierra (js/tablero.js). Si se para a medio trazo, arde la mecha desde el principio del trazo.
'use strict';

const CUR = { x: 0, y: 0, dir: null, pend: null, acum: 0, trazando: false, trail: [], quieto: 0, ultimo: [0, 1] };

function colocaCursor() {
  CUR.x = Math.floor(TAB.cols / 2); CUR.y = TAB.filas - 1; CUR.dir = null; CUR.pend = null; CUR.acum = 0;
  CUR.trazando = false; CUR.trail = []; CUR.quieto = 0; CUR.ultimo = [0, -1];
}

function pideDir(d) {
  if (JUEGO.modo !== 'juego') return;
  const act = CUR.dir;
  if (act && act[0] === d[0] && act[1] === d[1]) return;
  CUR.pend = d; SONIDO.gira();
}
function paraCursor() { CUR.pend = null; CUR.dir = null; }

const velCursor = () => (JUEGO.rapidoT > 0 ? AJUSTES.velCursorRapido : AJUSTES.velCursor);

function avanzaCursor(dt) {
  if (CUR.pend) { CUR.dir = CUR.pend; CUR.pend = null; }
  if (!CUR.dir) { quietoCursor(dt); return; }
  CUR.acum += dt * velCursor();
  while (CUR.acum >= 1) { CUR.acum -= 1; if (!pasoCursor()) { CUR.dir = null; CUR.acum = 0; break; } }
  if (CUR.dir) { CUR.quieto = 0; JUEGO.mechaT = 0; JUEGO.mecha = null; }
  else quietoCursor(dt);
}

// un paso del cúter; false si no puede seguir
function pasoCursor() {
  const [dx, dy] = CUR.dir, nx = CUR.x + dx, ny = CUR.y + dy;
  if (!enTablero(nx, ny)) return false;
  const sig = TAB.cel[idx(nx, ny)];
  if (sig === TRAZO) return false;
  CUR.ultimo = CUR.dir;
  if (sig === TAPADA) {
    if (!CUR.trazando) { CUR.trazando = true; CUR.trail = []; }
    TAB.cel[idx(nx, ny)] = TRAZO; CUR.trail.push(idx(nx, ny));
    CUR.x = nx; CUR.y = ny;
    return true;
  }
  CUR.x = nx; CUR.y = ny;
  if (CUR.trazando) { CUR.trazando = false; cierraCorte(); }
  return true;
}

// parado: si hay trazo a medias, la mecha
function quietoCursor(dt) {
  if (!CUR.trazando) return;
  CUR.quieto += dt;
  if (CUR.quieto < AJUSTES.mecha) return;
  const J = JUEGO;
  if (!J.mecha) { J.mecha = { i: 0, x: 0, y: 0, acum: 0 }; SONIDO.mecha(); }
  J.mechaT = 1; J.mecha.acum += dt * AJUSTES.velMecha;
  while (J.mecha.acum >= 1) {
    J.mecha.acum -= 1; J.mecha.i++;
    if (J.mecha.i >= CUR.trail.length) { muere('mecha'); return; }
    if (J.mecha.i % 3 === 0) SONIDO.mecha();
  }
  const c = CUR.trail[Math.min(J.mecha.i, CUR.trail.length - 1)];
  J.mecha.x = c % TAB.cols; J.mecha.y = (c - J.mecha.x) / TAB.cols;
}

// pintar el cúter (sprite de Yoshi, girado hacia donde va; mientras no esté, un disco)
function pintaCursor(t) {
  const { x0, y0, c } = TAB, px = x0 + (CUR.x + 0.5) * c, py = y0 + (CUR.y + 0.5) * c;
  const alto = c * 2.6 * AJUSTES.escala + (CUR.trazando ? Math.sin(t * 30) * 1.5 : 0);
  if (JUEGO.escudo) circulo(px, py, alto * 0.7, 'rgba(95,242,255,.25)', COL.cian, 1.5);
  if (JUEGO.fantasmaT > 0) G.globalAlpha = 0.5 + Math.sin(t * 10) * 0.2;
  pintaSprite('cuter', px, py, alto, Math.atan2(CUR.ultimo[1], CUR.ultimo[0]) + Math.PI / 2, CUR.trazando ? COL.oro : COL.rosa, '');
  G.globalAlpha = 1;
}

;
// Fans of Panic · Enemigos: el Inspector (el jefe del mundo) rebota dentro de lo tapado y mata si toca el trazo o al cúter;
// sus hijos (con el Jefe furioso) son bolas pequeñas que rebotan igual; los becarios-robot de Microblizz corren por el borde
// de lo destapado y matan si te pillan. Se miden en casillas. Los dibujos son de Yoshi (js/sprites.js).
'use strict';

const JEFE = { x: 30, y: 40, vx: 10, vy: 8, r: 5, vel: 10, congelaT: 0, tipo: 'cangrejo', giro: 0 };
const HIJOS = [];
const BECARIOS = []; BECARIOS.huelga = false;
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

function nuevoJefe(nivel, M) {
  const a = Math.random() * Math.PI * 2;
  JEFE.x = TAB.cols / 2; JEFE.y = TAB.filas * 0.45; JEFE.r = nivel.tam / 2;
  JEFE.vel = nivel.jefe; JEFE.vx = Math.cos(a) * JEFE.vel; JEFE.vy = Math.sin(a) * JEFE.vel;
  JEFE.congelaT = 0; JEFE.tipo = M.jefe.tipo; JEFE.giro = 0;
  HIJOS.length = 0;
}

function nuevosHijos(n) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, vel = JEFE.vel * 0.7; HIJOS.push({ x: JEFE.x, y: JEFE.y, r: 1.6, vel, vx: Math.cos(a) * vel, vy: Math.sin(a) * vel }); }
}

// ¿cabe una bola de radio r en (x, y)? (todo lo que toca tiene que estar tapado)
function bolaCabe(x, y, r) {
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, px = Math.floor(x + Math.cos(a) * r), py = Math.floor(y + Math.sin(a) * r);
    if (celda(px, py) !== TAPADA) return false;
  }
  return true;
}

// una bola que rebota dentro de lo tapado (el jefe o un hijo)
function avanzaBola(b, dt) {
  const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
  if (bolaCabe(nx, ny, b.r)) { b.x = nx; b.y = ny; return; }
  const ex = bolaCabe(nx, b.y, b.r), ey = bolaCabe(b.x, ny, b.r);
  if (ex) b.x = nx; else b.vx = -b.vx;
  if (ey) b.y = ny; else b.vy = -b.vy;
  const a = (!ex && !ey) ? Math.random() * Math.PI * 2 : Math.atan2(b.vy, b.vx) + (Math.random() - 0.5) * 0.6;   // un poco de azar al rebotar
  b.vx = Math.cos(a) * b.vel; b.vy = Math.sin(a) * b.vel;
}

function avanzaJefe(dt) {
  if (JEFE.congelaT > 0) { JEFE.congelaT -= dt; return; }
  JEFE.giro += dt * (Math.abs(JEFE.vx) + Math.abs(JEFE.vy)) * 0.1;
  avanzaBola(JEFE, dt);
  for (const h of HIJOS) avanzaBola(h, dt);
}

// ¿toca una bola el trazo o al cúter mientras traza?
function bolaToca(b) {
  const r = b.r + 0.5, x0 = Math.floor(b.x - r), x1 = Math.ceil(b.x + r), y0 = Math.floor(b.y - r), y1 = Math.ceil(b.y + r);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!enTablero(x, y)) continue;
    const dx = x + 0.5 - b.x, dy = y + 0.5 - b.y;
    if (dx * dx + dy * dy > r * r) continue;
    if (TAB.cel[idx(x, y)] === TRAZO) return true;
    if (CUR.trazando && x === CUR.x && y === CUR.y) return true;
  }
  return false;
}
const jefeToca = () => JUEGO.fantasmaT <= 0 && (bolaToca(JEFE) || HIJOS.some(bolaToca));

// si al cerrar un corte una bola se queda sobre lo destapado, se recoloca en lo tapado más cercano
function recolocaBola(b) {
  if (bolaCabe(b.x, b.y, b.r)) return;
  let mejor = null, md = 1e9;
  for (let y = 1; y < TAB.filas - 1; y += 2) for (let x = 1; x < TAB.cols - 1; x += 2) {
    if (TAB.cel[idx(x, y)] !== TAPADA) continue;
    const d = (x - b.x) ** 2 + (y - b.y) ** 2;
    if (d < md) { md = d; mejor = [x + 0.5, y + 0.5]; }
  }
  if (mejor) { b.x = mejor[0]; b.y = mejor[1]; }
}
const recolocaJefe = () => recolocaBola(JEFE);
const recolocaHijos = () => HIJOS.forEach(recolocaBola);

// ---------- becarios ----------
function nuevosBecarios(n, vel) {
  BECARIOS.length = 0; BECARIOS.huelga = false;
  for (let i = 0; i < n; i++) BECARIOS.push({ x: i % 2 ? TAB.cols - 1 : 0, y: Math.floor(i / 2) % 2 ? TAB.filas - 1 : 0, d: i % 2 ? 1 : 2, acum: -i * 0.7, vel, t: Math.random() * 6 });
}

function avanzaBecarios(dt) {
  if (JEFE.congelaT > 0 || BECARIOS.huelga) return;
  for (const b of BECARIOS) {
    b.t += dt; b.acum += dt * b.vel;
    while (b.acum >= 1) { b.acum -= 1; pasoBecario(b); }
  }
}

// un paso por el borde: sigue recto si puede, si no gira; solo da la vuelta en un callejón
function pasoBecario(b) {
  if (!esBorde(b.x, b.y)) { acercaBorde(b); return; }
  const orden = [b.d, (b.d + 1) % 4, (b.d + 3) % 4, (b.d + 2) % 4];
  if (Math.random() < 0.15) [orden[1], orden[2]] = [orden[2], orden[1]];
  for (const d of orden) {
    const nx = b.x + DIRS[d][0], ny = b.y + DIRS[d][1];
    if (enTablero(nx, ny) && esBorde(nx, ny)) { b.x = nx; b.y = ny; b.d = d; return; }
  }
}

// un becario que se ha quedado lejos del borde (tras un corte) camina por lo destapado hacia el borde más cercano
function acercaBorde(b) {
  let mejor = null, md = 1e9;
  for (let y = 0; y < TAB.filas; y++) for (let x = 0; x < TAB.cols; x++) {
    if (!esBorde(x, y)) continue;
    const d = (x - b.x) ** 2 + (y - b.y) ** 2;
    if (d < md) { md = d; mejor = [x, y]; }
  }
  if (!mejor) return;
  if (Math.abs(mejor[0] - b.x) >= Math.abs(mejor[1] - b.y)) b.x += Math.sign(mejor[0] - b.x); else b.y += Math.sign(mejor[1] - b.y);
}

const becarioPilla = () => !BECARIOS.huelga && BECARIOS.some(b => b.x === CUR.x && b.y === CUR.y);

// ---------- pintar (sprites de Yoshi; mientras no estén, un disco) ----------
function pintaJefe(t) {
  const { x0, y0, c } = TAB, px = x0 + JEFE.x * c, py = y0 + JEFE.y * c, r = JEFE.r * c * AJUSTES.escala;
  const helado = JEFE.congelaT > 0;
  circulo(px, py + 3, r * 0.9, 'rgba(0,0,0,.3)', null);
  if (helado) G.globalAlpha = 0.85;
  pintaSprite(JEFE.tipo, px, py, r * 2, Math.sin(JEFE.giro) * 0.15, helado ? '#9fe8ff' : MUNDOS[JUEGO.mundo].jefe.color, 'J');
  G.globalAlpha = 1;
  if (helado) letra(tr('¡CONGELADO!'), px, py - r - 10, 12, COL.cian);
  for (const h of HIJOS) pintaSprite('hijo', x0 + h.x * c, y0 + h.y * c, h.r * c * 2 * AJUSTES.escala, t * 4, '#ff6b4a', 'h');
}

function pintaBecarios(t) {
  const { x0, y0, c } = TAB, alto = c * 2.2 * AJUSTES.escala;
  for (const b of BECARIOS) {
    const px = x0 + (b.x + 0.5) * c, py = y0 + (b.y + 0.5) * c + (BECARIOS.huelga ? 0 : Math.sin(b.t * 12) * 1.5);
    if (JEFE.congelaT > 0 || BECARIOS.huelga) G.globalAlpha = 0.7;
    pintaSprite('becario', px, py, alto, 0, '#c0c7d4', 'b');
    G.globalAlpha = 1;
    if (BECARIOS.huelga) letra('zZ', px + alto * 0.5, py - alto * 0.6 + Math.sin(t * 3) * 2, 9, COL.blanco);
  }
}

;
// Fans of Panic · Locuras: lo que suelta el «?» del panel. Unas lo ponen difícil y otras ayudan, y duran unos segundos:
// Espejo (izquierda y derecha al revés), Apagón (solo se ve alrededor del cúter), El panel crece (Microblizz vuelve a tapar lo
// recortado, poco a poco), Jefe furioso (el doble de rápido y suelta hijos), Huelga (los becarios se paran) y Anuncio de
// Microblizz (un cartel tapa un trozo del panel y hay que recortarlo).
'use strict';

const LOC = { activa: null, t: 0, crece: 0 };
const CARTELES = [];   // rectángulos tapados por un cartel: { x, y, w, h }

const LOCURAS = {
  espejo: { nombre: 'ESPEJO', dura: 7, mala: true, inicio: () => {} },
  apagon: { nombre: 'APAGÓN', dura: 7, mala: true, inicio: () => {} },
  crece: { nombre: 'EL PANEL CRECE', dura: 10, mala: true, inicio: () => { LOC.crece = 0; } },
  furioso: { nombre: 'JEFE FURIOSO', dura: 7, mala: true, inicio: () => { JEFE.vel *= 2; JEFE.vx *= 2; JEFE.vy *= 2; nuevosHijos(2); }, fin: () => { JEFE.vel /= 2; JEFE.vx /= 2; JEFE.vy /= 2; HIJOS.length = 0; } },
  huelga: { nombre: 'HUELGA', dura: 6, mala: false, inicio: () => { BECARIOS.huelga = true; }, fin: () => { BECARIOS.huelga = false; } },
  anuncio: { nombre: 'ANUNCIO', dura: 0, mala: true, inicio: () => ponAnuncio() },
};
const ORDEN_LOCURAS = Object.keys(LOCURAS);

function lanzaLocura(px, py) {
  const id = ORDEN_LOCURAS[Math.floor(Math.random() * ORDEN_LOCURAS.length)], L = LOCURAS[id];
  if (LOC.activa && LOCURAS[LOC.activa].fin) LOCURAS[LOC.activa].fin();
  LOC.activa = L.dura ? id : null; LOC.t = L.dura;
  L.inicio();
  textoSube(tr(L.nombre), px, py, L.mala ? '#ff6b6b' : COL.verde, 22);
  SONIDO.locura(L.mala); temblor(0.6); vibra(L.mala ? [40, 40, 40] : 40);
}

function avanzaLocuras(dt) {
  if (!LOC.activa) return;
  LOC.t -= dt;
  if (LOC.activa === 'crece') { LOC.crece += dt; while (LOC.crece > 0.25) { LOC.crece -= 0.25; creceTapado(6); JUEGO.pct = porcentaje(); } }
  if (LOC.t > 0) return;
  const L = LOCURAS[LOC.activa]; if (L.fin) L.fin();
  LOC.activa = null;
}

function limpiaLocuras() { if (LOC.activa && LOCURAS[LOC.activa].fin) LOCURAS[LOC.activa].fin(); LOC.activa = null; CARTELES.length = 0; HIJOS.length = 0; BECARIOS.huelga = false; }

const espejoActivo = () => LOC.activa === 'espejo';
const espeja = d => (espejoActivo() ? [-d[0], d[1]] : d);

// un cartel de Microblizz: tapa un rectángulo de lo destapado (si no hay sitio, no pasa nada)
function ponAnuncio() {
  const w = 14, h = 9;
  for (let i = 0; i < 20; i++) {
    const x = 1 + Math.floor(Math.random() * (TAB.cols - 2 - w)), y = 1 + Math.floor(Math.random() * (TAB.filas - 2 - h));
    if (Math.abs(x + w / 2 - CUR.x) < w && Math.abs(y + h / 2 - CUR.y) < h) continue;   // nunca encima del cúter
    const n = cambiaRect(x, y, w, h, DESTAPADA, TAPADA);
    if (n < w * h * 0.5) { cambiaRect(x, y, w, h, TAPADA, DESTAPADA); continue; }   // casi todo ya era tapado: no vale, deshacer lo poco cambiado no importa
    CARTELES.push({ x, y, w, h }); JUEGO.pct = porcentaje(); return;
  }
}

// los carteles se van (del todo) en cuanto se recorta la mitad de su rectángulo
function limpiaAnuncios() {
  for (let i = CARTELES.length - 1; i >= 0; i--) {
    const a = CARTELES[i]; let tap = 0;
    for (let y = a.y; y < a.y + a.h; y++) for (let x = a.x; x < a.x + a.w; x++) if (TAB.cel[idx(x, y)] === TAPADA) tap++;
    if (tap < a.w * a.h * 0.5) CARTELES.splice(i, 1);
  }
}

function pintaLocuras(t) {
  const { x0, y0, c } = TAB;
  for (const a of CARTELES) {
    G.save(); G.beginPath();
    for (let y = a.y; y < a.y + a.h; y++) for (let x = a.x; x < a.x + a.w; x++) if (TAB.cel[idx(x, y)] === TAPADA) G.rect(x0 + x * c, y0 + y * c, c, c);
    G.clip();
    pintaSprite('anuncio', x0 + (a.x + a.w / 2) * c, y0 + (a.y + a.h / 2) * c, a.h * c, 0, COL.oro, 'AD');
    G.restore();
  }
  if (LOC.activa === 'apagon') {
    const px = x0 + (CUR.x + 0.5) * c, py = y0 + (CUR.y + 0.5) * c, r = c * 9 + Math.sin(t * 6) * 4;
    const g = G.createRadialGradient(px, py, r * 0.5, px, py, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.96)');
    G.fillStyle = g; G.fillRect(x0, y0, TAB.w, TAB.h);
  }
  if (LOC.activa === 'espejo') { G.save(); G.globalAlpha = 0.35 + Math.sin(t * 8) * 0.1; G.fillStyle = COL.cian; G.fillRect(x0, y0, 3, TAB.h); G.fillRect(x0 + TAB.w - 3, y0, 3, TAB.h); G.restore(); }
  if (LOC.activa === 'crece') { G.save(); G.globalAlpha = 0.15 + Math.sin(t * 10) * 0.05; G.fillStyle = COL.panel; G.fillRect(x0, y0, TAB.w, TAB.h); G.restore(); }
}

;
// Fans of Panic · Objetos del panel: salen sobre lo tapado y se cogen al destaparlos con un corte. Poderes: Hielo (congela a los
// enemigos), Escudo (aguanta un golpe), Tijera (el cúter va más deprisa), Bomba (destapa un círculo), Fantasma (atraviesas al
// Inspector), Imán (coge todos los objetos del panel), Doble cúter (tus cortes se reflejan al otro lado) y Lola (corta ella un
// trozo grande). Y el «?» de locura, que lanza una de js/locuras.js. Los dibujos son de Yoshi (img/obj-<tipo>.png).
'use strict';

const OBJETOS = [];
const PODERES = ['hielo', 'escudo', 'tijera', 'bomba', 'fantasma', 'iman', 'doble', 'lola'];
const OBJ_COL = { hielo: COL.cian, escudo: COL.verde, tijera: COL.oro, bomba: '#ff6b4a', fantasma: '#d8d8ff', iman: '#ff5fa2', doble: '#ffb347', lola: '#c86bff', locura: '#ffffff' };
const OBJ_TXT = { hielo: '¡HIELO!', escudo: '¡ESCUDO!', tijera: '¡TIJERA!', bomba: '¡BOMBA!', fantasma: '¡FANTASMA!', iman: '¡IMÁN!', doble: '¡DOBLE CÚTER!', lola: '¡Lola al rescate!' };

function nuevosObjetos() { OBJETOS.length = 0; JUEGO.objT = 5; JUEGO.locT = AJUSTES.locuraCada[0]; }

function avanzaObjetos(dt) {
  const J = JUEGO;
  J.objT -= dt; J.locT -= dt;
  for (const o of OBJETOS) o.t += dt;
  if (J.locT <= 0 && !OBJETOS.some(o => o.tipo === 'locura')) { J.locT = AJUSTES.locuraCada[0] + Math.random() * AJUSTES.locuraCada[1]; sueltaObjeto('locura'); return; }
  if (J.objT > 0 || OBJETOS.filter(o => o.tipo !== 'locura').length >= 2) return;
  J.objT = 6 + Math.random() * 4;
  sueltaObjeto(PODERES[Math.floor(Math.random() * PODERES.length)]);
}

// un objeto en una casilla tapada, lejos del jefe
function sueltaObjeto(tipo) {
  for (let i = 0; i < 30; i++) {
    const x = 2 + Math.floor(Math.random() * (TAB.cols - 4)), y = 2 + Math.floor(Math.random() * (TAB.filas - 4));
    if (TAB.cel[idx(x, y)] !== TAPADA || Math.hypot(x - JEFE.x, y - JEFE.y) < JEFE.r + 4) continue;
    OBJETOS.push({ x, y, tipo, t: 0 });
    return;
  }
}

// tras un corte: los objetos que han quedado destapados se cogen
function recogeObjetos() {
  for (let i = OBJETOS.length - 1; i >= 0; i--) {
    const o = OBJETOS[i];
    if (TAB.cel[idx(o.x, o.y)] !== DESTAPADA) continue;
    OBJETOS.splice(i, 1); cogeObjeto(o);
  }
}

const centroObj = o => [TAB.x0 + (o.x + 0.5) * TAB.c, TAB.y0 + (o.y + 0.5) * TAB.c];

function cogeObjeto(o) {
  const [px, py] = centroObj(o);
  if (o.tipo === 'locura') { lanzaLocura(px, py); return; }
  EFECTO_PODER[o.tipo](o, px, py);
  textoSube(tr(OBJ_TXT[o.tipo]), px, py, OBJ_COL[o.tipo]);
  confeti(px, py, 20, OBJ_COL[o.tipo]);
}

// qué hace cada poder (una tabla, no un switch)
const EFECTO_PODER = {
  hielo: () => { JEFE.congelaT = 4; SONIDO.congela(); },
  escudo: () => { JUEGO.escudo = true; SONIDO.escudo(); },
  tijera: () => { JUEGO.rapidoT = 6; SONIDO.objeto(); },
  fantasma: () => { JUEGO.fantasmaT = 4; SONIDO.fantasma(); },
  doble: () => { JUEGO.dobleT = 10; SONIDO.objeto(); },
  bomba: o => { const sil = destapaCirculo(o.x, o.y, 7); recolocaJefe(); recolocaHijos(); sumaDestapado(sil, 'bomba'); SONIDO.grande(); temblor(1.2); vibra([40, 30, 80]); },
  iman: () => { SONIDO.objeto(); for (const o of OBJETOS.splice(0)) if (o.tipo !== 'locura') { EFECTO_PODER[o.tipo](o); textoSube(tr(OBJ_TXT[o.tipo]), ...centroObj(o), OBJ_COL[o.tipo]); } },
  lola: () => { const sil = corteDeLola(); recolocaJefe(); recolocaHijos(); sumaDestapado(sil, 'lola'); SONIDO.gana(); JUEGO.lolaT = 2; },
};

// Lola corta un rectángulo grande (un sexto del panel) donde no esté el jefe
function corteDeLola() {
  const w = Math.floor(TAB.cols * 0.4), h = Math.floor(TAB.filas * 0.4);
  const izq = JEFE.x > TAB.cols / 2, arr = JEFE.y > TAB.filas / 2;
  const x0 = izq ? 1 : TAB.cols - 1 - w, y0 = arr ? 1 : TAB.filas - 1 - h;
  let sil = 0;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (TAB.sil[idx(x, y)] && TAB.cel[idx(x, y)] === TAPADA) sil++;
  cambiaRect(x0, y0, w, h, TAPADA, DESTAPADA);
  return sil;
}

function pintaObjetos(t) {
  for (const o of OBJETOS) {
    const [px, py0] = centroObj(o), py = py0 + Math.sin(t * 4 + o.x) * 2, alto = TAB.c * 3.6;
    circulo(px, py, alto / 2 + 2, 'rgba(255,255,255,.15)', null);
    pintaSprite('obj-' + o.tipo, px, py, alto, 0, OBJ_COL[o.tipo], o.tipo === 'locura' ? '?' : o.tipo[0].toUpperCase());
  }
}

;
// Fans of Panic · Partida: el estado del juego (JUEGO), empezar un nivel, el avance de cada fotograma, qué pasa al cerrar un
// corte (porcentaje, combo, corte grande, ATRAPADO), morir, ganar y seguir tras perder. Las pantallas están en sus archivos.
'use strict';

const JUEGO = {
  modo: 'menu', t: 0, mundo: 'playa', n: 1, nivel: null,
  tiempo: 0, pct: 0, puntos: 0, combo: 0, comboT: 0, mejorCombo: 0,
  vidasNivel: 3, escudo: false, rapidoT: 0, fantasmaT: 0, dobleT: 0, lolaT: 0, mechaT: 0, mecha: null, peligro: false, objT: 0, locT: 0,
  seguidos: 0, tFin: 0, fin: null, tInicio: 0, tapadas0: 1, muerteT: 0, cortes: 0,
};

const enPartida = () => ['juego', 'pausa', 'fin'].includes(JUEGO.modo);

function empiezaNivel(mundo, n) {
  const J = JUEGO, M = MUNDOS[mundo], nv = M.niveles[n - 1];
  J.mundo = mundo; J.n = n; J.nivel = nv; J.modo = 'juego'; J.t = 0;
  J.tiempo = nv.tiempo; J.pct = 0; J.puntos = 0; J.combo = 0; J.comboT = 0; J.mejorCombo = 0; J.cortes = 0;
  J.vidasNivel = 3; J.escudo = false; J.rapidoT = 0; J.fantasmaT = 0; J.dobleT = 0; J.lolaT = 0; J.mechaT = 0; J.mecha = null; J.seguidos = 0; J.tInicio = 1.2; J.muerteT = 0;
  nuevoTablero(); preparaIlustracion(mundo, n, TAB.w, TAB.h); limpiaLocuras(); precargaSprites();
  colocaCursor(); nuevoJefe(nv, M); nuevosBecarios(nv.becarios, 9 + n * 1.5); nuevosObjetos();
  J.tapadas0 = tapadasTotal();
  FX.parts.length = 0; FX.textos.length = 0; OPC.abierto = false;
  SAVE.partidas++; guarda();
}

function avanzaJuego(dt0) {
  const J = JUEGO;
  if (FX.paron > 0) { FX.paron -= dt0; return; }
  const dt = FX.lento > 0 ? (FX.lento -= dt0, dt0 * 0.3) : dt0;
  J.t += dt; avanzaEfectos(dt);
  if (J.modo === 'fin') { J.tFin += dt; return; }
  if (J.modo !== 'juego' || OPC.abierto) return;
  if (J.tInicio > 0) { J.tInicio -= dt; return; }
  if (J.muerteT > 0) { J.muerteT -= dt; if (J.muerteT <= 0) reanuda(); return; }
  if (!avanzaReloj(dt)) return;
  avanzaCursor(dt); if (J.modo !== 'juego') return;
  avanzaJefe(dt); avanzaBecarios(dt); avanzaObjetos(dt); avanzaLocuras(dt);
  J.peligro = CUR.trazando && Math.hypot(JEFE.x - CUR.x - 0.5, JEFE.y - CUR.y - 0.5) < JEFE.r + 6;
  if (jefeToca()) muere('jefe');
  else if (becarioPilla()) muere('becario');
}

// el tiempo del nivel y los contadores que se agotan (Tijera, combo); false si se acabó el turno
function avanzaReloj(dt) {
  const J = JUEGO;
  J.tiempo -= dt;
  if (J.tiempo <= 0) { J.tiempo = 0; muere('tiempo'); return false; }
  if (J.tiempo < 10 && Math.floor(J.tiempo) !== Math.floor(J.tiempo + dt)) SONIDO.tic();
  for (const k of ['rapidoT', 'fantasmaT', 'dobleT', 'lolaT']) if (J[k] > 0) J[k] -= dt;
  if (J.comboT > 0) { J.comboT -= dt; if (J.comboT <= 0) J.combo = 0; }
  return true;
}

// al cerrar un trazo: destapar, contar, combo, premios
function cierraCorte() {
  const J = JUEGO, jx = Math.floor(JEFE.x), jy = Math.floor(JEFE.y);
  const corte = cierraTrazo(jx, jy); let { n, sil } = corte;
  if (J.dobleT > 0 && n > 0) { const s2 = reflejaDestapado(corte.nuevo); sil += s2; n += s2; }
  CUR.trail = []; J.mechaT = 0; J.mecha = null; J.cortes++;
  recolocaJefe(); recolocaHijos(); recogeObjetos(); limpiaAnuncios();
  const parte = sil / TAB.total, antes = J.pct; J.pct = porcentaje();
  J.combo = J.comboT > 0 ? J.combo + 1 : 1; J.comboT = AJUSTES.combo; J.mejorCombo = Math.max(J.mejorCombo, J.combo);
  const pts = Math.round(sil * 10 * Math.max(1, J.combo));
  J.puntos += pts;
  const px = TAB.x0 + (CUR.x + 0.5) * TAB.c, py = TAB.y0 + (CUR.y + 0.5) * TAB.c;
  if (sil > 0) textoSube(`+${pts}`, px, py - 10, COL.blanco, 16);
  if (J.combo > 1) { textoSube(tr('COMBO'), px, py - 30, COL.oro, 20, 'combo'); textoSube(`x${J.combo}`, px, py - 50, COL.oro, 18); SONIDO.combo(J.combo); }
  SONIDO.corte(Math.round(parte * 20)); vibra(parte > AJUSTES.corteGrande ? [30, 30, 60] : 20);
  confeti(px, py, Math.min(60, 6 + n / 10), MUNDOS[J.mundo].claro);
  temblor(Math.min(1, parte * 4));
  if (parte >= AJUSTES.corteGrande) { camaraLenta(0.3); SONIDO.grande(); textoSube(tr('¡CORTE GRANDE!'), TAB.x0 + TAB.w / 2, TAB.y0 + TAB.h / 2, COL.rosa, 26, 'corte'); temblor(1); }
  if (antes < 0.5 && J.pct >= 0.5) textoSube(tr('¡Mitad!'), TAB.x0 + TAB.w / 2, TAB.y0 + 40, COL.cian, 18);
  if (libresDelJefe(jx, jy) < J.tapadas0 * AJUSTES.atrapado) { atrapado(); return; }
  if (J.pct >= AJUSTES.objetivo) gana();
}

// lo que destapa un poder (Bomba, Lola): puntos, porcentaje y fin del nivel si toca
function sumaDestapado(sil, motivo) {
  const J = JUEGO, jx = Math.floor(JEFE.x), jy = Math.floor(JEFE.y);
  J.puntos += sil * 10; J.pct = porcentaje(); limpiaAnuncios();
  barrido(TAB.x0, TAB.y0, TAB.w, TAB.h);
  if (libresDelJefe(jx, jy) < J.tapadas0 * AJUSTES.atrapado) { atrapado(); return; }
  if (J.pct >= AJUSTES.objetivo) gana();
}

// el jefe acorralado: se destapa todo
function atrapado() {
  for (let i = 0; i < TAB.cel.length; i++) TAB.cel[i] = DESTAPADA;
  JUEGO.pct = 1; JUEGO.puntos += 500;
  SONIDO.atrapado(); temblor(1.5); vibra([50, 40, 50, 40, 120]);
  textoSube(tr('¡ATRAPADO!'), TAB.x0 + TAB.w / 2, TAB.y0 + TAB.h / 2, COL.oro, 30, 'atrapado');
  gana();
}

function muere(motivo) {
  const J = JUEGO;
  if (J.escudo && motivo !== 'tiempo') { J.escudo = false; SONIDO.escudo(); textoSube(tr('¡Escudo roto!'), TAB.x0 + TAB.w / 2, TAB.y0 + 60, COL.verde, 18); empujaJefe(); return; }
  SONIDO.muere(); temblor(1.5); vibra(150); paron(0.08);
  borraTrazo(); CUR.trazando = false; CUR.trail = []; J.mechaT = 0; J.mecha = null; paraCursor();
  J.combo = 0; J.comboT = 0;
  const px = TAB.x0 + (CUR.x + 0.5) * TAB.c, py = TAB.y0 + (CUR.y + 0.5) * TAB.c;
  confeti(px, py, 30, '#ff3b3b');
  if (motivo === 'tiempo') { pierde('tiempo'); return; }
  J.vidasNivel--;
  textoSube(motivo === 'mecha' ? tr('¡La mecha!') : motivo === 'becario' ? tr('¡Un becario!') : tr('¡El Inspector!'), px, py - 20, '#ff6b6b', 18);
  if (J.vidasNivel <= 0) { pierde(motivo); return; }
  J.muerteT = 0.8;
}

// al romper el escudo, el jefe sale rebotado para que no te mate en el mismo sitio
function empujaJefe() { JEFE.vx = -JEFE.vx; JEFE.vy = -JEFE.vy; JEFE.congelaT = 0.6; }

// tras morir: el cúter vuelve al borde de abajo
function reanuda() { colocaCursor(); JUEGO.tInicio = 0.5; }

function estrellasPor(pct) { return AJUSTES.estrellas.filter(e => pct >= e - 1e-6).length; }

function gana() {
  const J = JUEGO, id = idNivel(J.mundo, J.n), est = estrellasPor(J.pct), antes = SAVE.estrellas[id] || 0;
  const bonus = Math.round(J.tiempo * 5); J.puntos += bonus;
  const fichas = antes >= est ? 1 : AJUSTES.fichasEstrella[est - 1] + (antes ? -AJUSTES.fichasEstrella[antes - 1] : 0);
  SAVE.fichas += fichas; SAVE.estrellas[id] = Math.max(antes, est);
  SAVE.galeria[id] = Math.max(SAVE.galeria[id] || 0, est >= 3 ? 2 : 1);
  SAVE.record = Math.max(SAVE.record, J.puntos); SAVE.tutorial = 1; guarda();
  J.fin = { gana: true, est, fichas, bonus, nuevo: !antes }; J.modo = 'fin'; J.tFin = 0;
  SONIDO.gana(); confeti(TAB.x0 + TAB.w / 2, TAB.y0 + TAB.h / 2, 80, COL.oro);
}

function pierde(motivo) {
  JUEGO.fin = { gana: false, motivo }; JUEGO.modo = 'fin'; JUEGO.tFin = 0;
}

// seguir tras perder: +15 s, escudo y una vida más (cuesta fichas o un anuncio; la primera vez de cada nivel sale el anuncio)
const puedeSeguir = () => JUEGO.seguidos < 2;
function sigue() {
  const J = JUEGO;
  J.seguidos++; J.modo = 'juego'; J.tiempo = Math.max(J.tiempo, 0) + 15; J.escudo = true; J.vidasNivel = Math.max(1, J.vidasNivel); J.tInicio = 0.8;
  colocaCursor(); JEFE.congelaT = 1.5;
}

function alMenu(modo) { JUEGO.modo = modo; OPC.abierto = false; }

;
// Fans of Panic · Entrada: el dedo y el teclado. En el nivel se juega DESLIZANDO: arrastra hacia donde quieres que vaya el cúter
// (sin levantar el dedo se encadenan giros) y un toque sin arrastrar lo para. Fuera del nivel, un toque pulsa los botones de la pantalla.
'use strict';

const DESLIZ_MIN = 14;
const DEDO = { x: 0, y: 0, ox: 0, oy: 0, activo: false, movido: false, mando: false };

function dedoBaja(x, y) {
  DEDO.x = DEDO.ox = x; DEDO.y = DEDO.oy = y; DEDO.activo = true; DEDO.movido = false; DEDO.mando = false;
  if (JUEGO.modo !== 'juego' || OPC.abierto) return;
  if (y < TAB.y0) return;   // lo de arriba del panel es el marcador (la pausa)
  DEDO.mando = true;
}

function dedoMueve(x, y) {
  if (!DEDO.activo) return;
  if (Math.hypot(x - DEDO.ox, y - DEDO.oy) > 8) DEDO.movido = true;
  if (!DEDO.mando || JUEGO.modo !== 'juego') return;
  const dx = x - DEDO.x, dy = y - DEDO.y;
  if (Math.abs(dx) < DESLIZ_MIN && Math.abs(dy) < DESLIZ_MIN) return;
  pideDir(espeja(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]));
  DEDO.x = x; DEDO.y = y;
}

function dedoSube(x, y) {
  if (!DEDO.activo) return;
  DEDO.activo = false;
  if (DEDO.mando) { if (!DEDO.movido) paraCursor(); return; }
  if (!DEDO.movido) toque(x, y);
}

function toque(x, y) {
  const J = JUEGO;
  if (OPC.abierto) { toqueOpciones(x, y); return; }
  if (J.modo === 'fin' && J.tFin < 0.6) return;   // que no se pulse sin querer al morir
  toqueUI(x, y);
}

const TECLAS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };

// Escape o P: pausa, cerrar las opciones o atrás
function teclaEscape() {
  if (OPC.abierto) cierraOpciones();
  else if (JUEGO.modo === 'juego' || JUEGO.modo === 'menu') abreOpciones();
  else if (UI.atras) UI.atras();
}

// Espacio o Enter: parar el cúter en el nivel, o el botón principal de la pantalla
function teclaEnter() {
  if (JUEGO.modo === 'juego') { paraCursor(); return; }
  if (UI.enter && !(JUEGO.modo === 'fin' && JUEGO.tFin < 0.6)) { SONIDO.boton(); UI.enter(); }
}

window.addEventListener('keydown', e => {
  const d = TECLAS[e.key];
  audioInit();
  if (e.key === 'Escape' || e.key === 'p') { e.preventDefault(); teclaEscape(); return; }
  if (OPC.abierto) { if (e.key === 'Enter') { e.preventDefault(); cierraOpciones(); } return; }
  if (d && JUEGO.modo === 'juego') { e.preventDefault(); pideDir(espeja(d)); return; }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); teclaEnter(); return; }
  if (e.key === 'Backspace' && UI.atras) { e.preventDefault(); UI.atras(); }
});

// si te vas de la app, el nivel se pausa solo
document.addEventListener('visibilitychange', () => { if (document.hidden && JUEGO.modo === 'juego' && !OPC.abierto) abreOpciones(); });

;
// Fans of Panic · Marcador del nivel: una franja fina arriba (corazones a la izquierda, pausa a la derecha y por el centro el tiempo,
// el mundo y los puntos) y, flotando sobre el panel, la barra del porcentaje (que late al acercarse al objetivo), el combo, los
// poderes activos y los consejos del primer nivel.
// También la cuenta atrás de salida. El panel ocupa casi toda la pantalla: nada se pinta debajo de él.
'use strict';

function pintaMarcador(W, H, dt) {
  const J = JUEGO, M = MUNDOS[J.mundo];
  G.fillStyle = M.fondo; G.fillRect(0, 0, W, TAB.y0);
  for (let i = 0; i < 3; i++) corazon(16 + i * 20, 20, 7, i < J.vidasNivel);          // corazones arriba a la izquierda
  botonUI('II', W - 36, 5, 30, 30, abreOpciones, COL.panel, COL.blanco, 14);       // pausa arriba a la derecha
  const urge = J.tiempo < 10;                                                        // y el resto, por el centro
  numero(Math.ceil(J.tiempo), W / 2, 20, urge ? 26 + Math.sin(J.t * 20) * 3 : 24, urge ? '#ff6b6b' : COL.blanco);
  letra(`${tr(M.nombre)} ${J.n}`, W / 2 - 36, 20, 11, M.claro, 'right');
  numero(J.puntos, W / 2 + 36, 20, 14, COL.oro, 'left');
  pintaBarraPct(W, M);
  pintaFlotante(W, H, M);
  if (J.tInicio > 0) pintaSalida(W, H);
}

// la barra del porcentaje, flotando justo bajo la franja de arriba
function pintaBarraPct(W, M) {
  const J = JUEGO, bx = 70, bw = W - 140, by = TAB.y0 + 6, lat = J.pct >= 0.7 ? Math.sin(J.t * 10) : 0;
  barra(bx, by - lat, bw, 11 + lat * 2, J.pct, J.pct >= AJUSTES.objetivo ? COL.oro : M.claro);
  const ox = bx + bw * AJUSTES.objetivo; G.fillStyle = COL.blanco; G.fillRect(ox - 1, by - 3, 2, 17);
  letra(`${Math.floor(J.pct * 100)} %`, bx + bw / 2, by + 6, 10, COL.blanco, 'center', COL.tinta, 2.5);
}

// abajo del panel, flotando: combo, poderes y consejos
function pintaFlotante(W, H, M) {
  const J = JUEGO, y = H - 22;
  if (J.combo > 1) letra(tr('COMBO x{n}', { n: J.combo }), W / 2, y - 2, 18, COL.oro);
  const activos = poderesActivos();
  if (activos.length) letra(activos.join(' · '), W - 10, y, 11, COL.oro, 'right');
  if (!SAVE.tutorial) pintaConsejo(W, y - 34);
}

// los poderes y locuras con tiempo, para el marcador
function poderesActivos() {
  const J = JUEGO, l = [];
  if (J.rapidoT > 0) l.push(tr('TIJERA {n}', { n: Math.ceil(J.rapidoT) }));
  if (J.fantasmaT > 0) l.push(tr('FANTASMA {n}', { n: Math.ceil(J.fantasmaT) }));
  if (J.dobleT > 0) l.push(tr('DOBLE {n}', { n: Math.ceil(J.dobleT) }));
  if (J.escudo) l.push(tr('ESCUDO'));
  if (LOC.activa) l.push(tr(LOCURAS[LOC.activa].nombre) + ' ' + Math.ceil(LOC.t));
  return l;
}

// los consejos del primer nivel, uno tras otro, sobre una banda oscura
function pintaConsejo(W, y) {
  const J = JUEGO, t = J.t;
  const c = !CUR.dir && J.cortes === 0 ? tr('Desliza el dedo para mover el cúter') : J.cortes === 0 ? tr('Entra en el panel y vuelve al borde para recortarlo') : J.cortes < 3 ? tr('No toques al Inspector ni a los becarios mientras cortas') : tr('Si te paras a medio corte, arde la mecha');
  caja(10, y - 12, W - 20, 30, 8, 'rgba(13,5,22,.7)', null);
  parrafo(c, W / 2, y + 2, W - 30, 12, COL.blanco);
  if (J.cortes === 0 && t % 2 < 1) { const x = W / 2 + Math.sin(t * 6) * 30; circulo(x, TAB.y0 + TAB.h - 60, 10, 'rgba(255,255,255,.35)', COL.blanco, 2); }
}

function pintaSalida(W, H) {
  const J = JUEGO, M = MUNDOS[J.mundo];
  G.fillStyle = 'rgba(0,0,0,.45)'; G.fillRect(0, TAB.y0, W, TAB.h);
  const cy = TAB.y0 + TAB.h / 2;
  palabra(J.mundo, tr(M.nombre), W / 2, cy - 44, 38, M.claro);
  palabra('nivel', tr('NIVEL'), W / 2 - 24, cy - 4, 28); numero(J.n, W / 2 + 30, cy - 4, 24);
  if (J.nivel.final) letra(tr('¡Jefe final!'), W / 2, cy + 20, 16, COL.rosa);
  if (J.tInicio > 0.3) numero(J.tInicio > 0.9 ? 3 : J.tInicio > 0.6 ? 2 : 1, W / 2, cy + 60, 44, COL.oro); else letra(tr('¡YA!'), W / 2, cy + 60, 40, COL.oro);
}

;
// Fans of Panic · Portada: el título, la historia en dos líneas, las fichas y los corazones, y los botones JUGAR, GALERÍA y OPCIONES.
'use strict';

// un fondo de Yoshi a pantalla completa (recortado sin deformar); si no está, el color liso del juego
function pintaFondo(nombre, W, H, col = COL.fondo) {
  const im = sprite(nombre);
  G.fillStyle = col; G.fillRect(0, 0, W, H);
  if (!im) return false;
  const esc = Math.max(W / im.width, H / im.height), iw = im.width * esc, ih = im.height * esc;
  G.drawImage(im, (W - iw) / 2, (H - ih) / 2, iw, ih);
  return true;
}

function pintaPortada(W, H) {
  const t = JUEGO.t;
  pintaFondo('portada-fondo', W, H);
  if (sprite('logo')) pintaSprite('logo', W / 2, H * 0.2 + Math.sin(t * 3) * 2, H * 0.24);
  else { letra('FANS OF', W / 2, H * 0.17, 26, COL.blanco); letra('PANIC', W / 2 + Math.sin(t * 3) * 2, H * 0.17 + 48, 70, COL.rosa, 'center', COL.tinta, 8); }
  caja(W / 2 - 110, H * 0.17 + 92, 220, 22, 11, COL.oro, COL.tinta, 2);
  letra(tr('RECORTA · ESQUIVA · DESTAPA'), W / 2, H * 0.17 + 104, 13, COL.tinta, 'center', null, 0);
  parrafo(tr('Microblizz ha tapado las portadas de la revista PANIC! con paneles grises. Tú tienes el cúter.'), W / 2, H * 0.17 + 140, W - 50, 14, COL.blanco);
  // fichas y corazones
  ficha(W / 2 - 60, H * 0.5, 11); letra(String(SAVE.fichas), W / 2 - 42, H * 0.5 + 1, 16, COL.blanco, 'left');
  for (let i = 0; i < AJUSTES.vidas; i++) corazon(W / 2 + 14 + i * 22, H * 0.5, 8, i < SAVE.vidas);
  const sv = segundosVida(); if (sv) letra(`${Math.floor(sv / 60)}:${String(sv % 60).padStart(2, '0')}`, W / 2 + 66, H * 0.5 + 20, 11, COL.gris);
  const jugar = () => { alMenu('mapa'); };
  botonUI(tr('JUGAR'), W / 2 - 110, H * 0.58, 220, 56, jugar, COL.rosa, COL.tinta, 24); UI.enter = jugar;
  botonUI(tr('GALERÍA'), W / 2 - 110, H * 0.58 + 70, 106, 44, () => alMenu('galeria'), COL.oro, COL.tinta, 15);
  botonUI(tr('OPCIONES'), W / 2 + 4, H * 0.58 + 70, 106, 44, abreOpciones, COL.panel, COL.blanco, 15);
  letra(tr('Récord: {n}', { n: SAVE.record }), W / 2, H - 28, 12, COL.gris);
}

;
// Fans of Panic · Mapa: los mundos en orden, cada uno con sus niveles, estrellas y la llave para abrir el siguiente (con las
// estrellas del mundo anterior o con fichas). Al tocar un nivel se gasta un corazón y empieza.
'use strict';

const MAPA = { mundo: 0 };

// una flecha de Yoshi (img/flecha.png, mira a la derecha; a la izquierda, volteada); si no está, un botón con «<» o «>»
function flechaUI(x, y, izquierda, accion) {
  if (!sprite('flecha')) { botonUI(izquierda ? '<' : '>', x - 18, y - 30, 36, 60, accion, COL.panel, COL.blanco, 20); return; }
  G.save(); G.translate(x, y); if (izquierda) G.scale(-1, 1); pintaSprite('flecha', 0, 0, 40); G.restore();
  zonaUI(x - 24, y - 30, 48, 60, accion);
}

function mundoAbierto(m) { return SAVE.llaves.includes(m); }

function abreMundo(m, con) {
  const i = ORDEN_MUNDOS.indexOf(m), ant = ORDEN_MUNDOS[i - 1];
  if (con === 'estrellas') { if (estrellasMundo(ant) < AJUSTES.llaveEstrellas) return; }
  else { if (SAVE.fichas < AJUSTES.llaveFichas) { toast(tr('Te faltan fichas')); return; } SAVE.fichas -= AJUSTES.llaveFichas; }
  SAVE.llaves.push(m); guarda(); SONIDO.gana(); toast(tr('¡Mundo abierto!'), true);
}

function entraNivel(m, n) {
  if (!gastaVida()) { toast(tr('Sin corazones: espera o mira un anuncio')); return; }
  empiezaNivel(m, n);
}

function pintaMapa(W, H) {
  const m = ORDEN_MUNDOS[MAPA.mundo], M = MUNDOS[m], t = JUEGO.t, abierto = mundoAbierto(m);
  if (!pintaFondo('mapa-' + m, W, H, M.fondo)) { G.fillStyle = M.color; G.globalAlpha = 0.15; for (let i = 0; i < 8; i++) { G.beginPath(); G.arc((i * 73) % W, (i * 131 + t * 10) % H, 30 + i * 6, 0, Math.PI * 2); G.fill(); } G.globalAlpha = 1; }
  botonUI('<', 8, 12, 40, 40, () => alMenu('menu'), COL.panel, COL.blanco, 18); UI.atras = () => alMenu('menu');
  ficha(W - 70, 32, 10); letra(String(SAVE.fichas), W - 56, 33, 15, COL.blanco, 'left');
  // flechas entre mundos
  if (MAPA.mundo > 0) flechaUI(32, 112, true, () => { MAPA.mundo--; });
  if (MAPA.mundo < ORDEN_MUNDOS.length - 1) flechaUI(W - 32, 112, false, () => { MAPA.mundo++; });
  palabra(m, tr(M.nombre), W / 2, 96, 36, M.claro);
  letra(`${M.chica} · ${tr(M.oficio)}`, W / 2, 124, 13, COL.blanco);
  letra(`${estrellasMundo(m)} / 15`, W / 2, 142, 12, COL.oro);
  parrafo(tr(M.intro), W / 2, 172, W - 60, 12, COL.blanco);
  if (!abierto) { pintaLlave(W, H, m, M); return; }
  // los niveles en zigzag
  let yaBloqueado = false;
  M.niveles.forEach((nv, i) => {
    const n = i + 1, x = W / 2 + (i % 2 ? 70 : -70) + (i === 4 ? 70 : 0), y = 260 + i * 68;
    const est = estrellasDe(m, n), puede = !yaBloqueado;
    if (i > 0) { G.beginPath(); G.moveTo(W / 2 + ((i - 1) % 2 ? 70 : -70) + (i - 1 === 4 ? 70 : 0), y - 68); G.lineTo(x, y); G.strokeStyle = 'rgba(255,255,255,.3)'; G.lineWidth = 4; G.setLineDash([6, 6]); G.stroke(); G.setLineDash([]); }
    const spr = !puede ? 'nivel-cerrado' : nv.final ? 'nivel-jefe' : 'nivel';
    if (!pintaSprite(spr, x, y, 56)) { circulo(x, y + 3, 26, COL.tinta, null); circulo(x, y, 26, puede ? (nv.final ? COL.rosa : M.color) : COL.panel, COL.tinta, 2.5); }
    if (puede) numero(n, x, y + 1, 22);
    for (let k = 0; k < 3; k++) estrella(x - 16 + k * 16, y + 36, 7, k < est);
    if (puede) zonaUI(x - 30, y - 30, 60, 60, () => entraNivel(m, n));
    if (!est) yaBloqueado = true;
  });
  for (let i = 0; i < AJUSTES.vidas; i++) corazon(W / 2 - 44 + i * 22, H - 30, 8, i < SAVE.vidas);
  const sv = segundosVida(); if (sv) letra(`${Math.floor(sv / 60)}:${String(sv % 60).padStart(2, '0')}`, W / 2 + 80, H - 30, 11, COL.gris);
}

// un mundo cerrado: cómo abrirlo
function pintaLlave(W, H, m, M) {
  const ant = ORDEN_MUNDOS[ORDEN_MUNDOS.indexOf(m) - 1], tiene = estrellasMundo(ant);
  caja(30, 280, W - 60, 190, 14, 'rgba(0,0,0,.4)', M.color, 2);
  pintaSprite('candado', W / 2, 300, 40, 0, COL.gris, '');
  letra(tr('MUNDO CERRADO'), W / 2, 330, 20, M.claro);
  parrafo(tr('Microblizz ha puesto una llave. Ábrelo con las estrellas del mundo anterior o con fichas.'), W / 2, 340, W - 100, 12, COL.blanco);
  const gratis = tiene >= AJUSTES.llaveEstrellas;
  botonUI(tr('{a}/{b} ESTRELLAS', { a: tiene, b: AJUSTES.llaveEstrellas }), 50, 395, W - 100, 32, () => abreMundo(m, 'estrellas'), gratis ? COL.oro : COL.panel, gratis ? COL.tinta : COL.gris, 13);
  botonUI(tr('{n} FICHAS', { n: AJUSTES.llaveFichas }), 50, 432, W - 100, 32, () => abreMundo(m, 'fichas'), SAVE.fichas >= AJUSTES.llaveFichas ? COL.rosa : COL.panel, SAVE.fichas >= AJUSTES.llaveFichas ? COL.tinta : COL.gris, 13);
}

;
// Fans of Panic · Final del nivel: al ganar, la ilustración destapada con sus estrellas, las fichas y una frase de Lola;
// al perder, qué te ha matado y SEGUIR (por fichas o con un anuncio de mentira, hasta que haya anuncios de verdad).
'use strict';

function pintaFin(W, H) {
  const J = JUEGO, f = J.fin, M = MUNDOS[J.mundo], tf = Math.min(1, J.tFin * 2);
  G.fillStyle = `rgba(13,5,22,${0.75 * tf})`; G.fillRect(0, 0, W, H);
  if (f.gana) pintaGana(W, H, M, tf); else pintaPierde(W, H, M, tf);
}

function pintaGana(W, H, M, tf) {
  const J = JUEGO, f = J.fin, cy = 70;
  palabra('destapada', tr('¡DESTAPADA!'), W / 2, cy, 44 * tf, COL.oro);
  letra(`${Math.round(J.pct * 100)} %`, W / 2, cy + 36, 20, COL.blanco);
  // la ilustración entera, pequeña
  { const w = 150, h = 200; caja(W / 2 - w / 2 - 4, cy + 56, w + 8, h + 8, 8, COL.blanco, COL.tinta, 2); pintaMini(J.mundo, J.n, W / 2 - w / 2, cy + 60, w, h); }
  for (let k = 0; k < 3; k++) { const on = k < f.est && J.tFin > 0.6 + k * 0.3; estrella(W / 2 - 40 + k * 40, cy + 290, on ? 18 + Math.max(0, 4 - (J.tFin - 0.6 - k * 0.3) * 20) : 14, on); }
  letra(tr('Puntos: {n}', { n: J.puntos }) + (f.bonus ? `  (+${f.bonus} ${tr('tiempo')})` : ''), W / 2, cy + 322, 14, COL.blanco);
  ficha(W / 2 - 30, cy + 348, 10); letra(`+${f.fichas}`, W / 2 - 14, cy + 349, 16, COL.oro, 'left');
  pintaCharla(W, cy + 372, M);
  const sig = J.n < M.niveles.length ? () => entraNivel(J.mundo, J.n + 1) : () => { alMenu('mapa'); MAPA.mundo = Math.min(ORDEN_MUNDOS.length - 1, ORDEN_MUNDOS.indexOf(J.mundo) + 1); };
  botonUI(J.n < M.niveles.length ? tr('SIGUIENTE') : tr('AL MAPA'), W / 2 - 100, H - 100, 200, 48, sig, COL.rosa, COL.tinta, 18); UI.enter = sig;
  botonUI(tr('REPETIR'), W / 2 - 100, H - 46, 96, 34, () => entraNivel(J.mundo, J.n), COL.panel, COL.blanco, 13);
  botonUI(tr('MAPA'), W / 2 + 4, H - 46, 96, 34, () => { alMenu('mapa'); MAPA.mundo = ORDEN_MUNDOS.indexOf(J.mundo); }, COL.panel, COL.blanco, 13);
  UI.atras = () => alMenu('mapa');
}

// la frase de Lola: su cara pequeña y la burbuja de Yoshi estirada al tamaño del texto (sin burbuja, el texto suelto)
function pintaCharla(W, y, M) {
  const J = JUEGO, txt = tr(CHARLA[J.mundo][J.n - 1]), b = sprite('burbuja');
  if (!b) { parrafo('Lola: ' + txt, W / 2, y + 8, W - 50, 12, M.claro); return; }
  const x = 70, w = W - 90, h = 62;
  G.drawImage(b, x, y - 6, w, h);
  pintaSprite('lola', 38, y + 26, 58);
  parrafoTinta(txt, x + w / 2, y + 12, w - 30, 11.5);
}

function pintaPierde(W, H, M, tf) {
  const J = JUEGO, f = J.fin, cy = H * 0.3;
  if (f.motivo === 'tiempo') letra(tr('¡SE ACABÓ EL TURNO!'), W / 2, cy, 30 * tf, '#ff6b6b'); else palabra('tapada', tr('¡TAPADA!'), W / 2, cy, 40 * tf, '#ff6b6b');
  letra(`${Math.round(J.pct * 100)} % ${tr('de')} ${Math.round(AJUSTES.objetivo * 100)} %`, W / 2, cy + 36, 18, COL.blanco);
  parrafo(f.motivo === 'tiempo' ? tr('Microblizz ha cerrado la oficina. Mañana más.') : f.motivo === 'becario' ? tr('Un becario-robot te ha pillado en el borde.') : f.motivo === 'mecha' ? tr('La mecha ha llegado al cúter.') : tr('El Inspector ha tocado tu corte.'), W / 2, cy + 70, W - 60, 13, COL.blanco);
  if (puedeSeguir()) {
    letra(tr('SEGUIR: +15 s, escudo y una vida'), W / 2, cy + 120, 13, COL.oro);
    const conFichas = () => { if (SAVE.fichas < AJUSTES.seguirFichas) { toast(tr('Te faltan fichas')); return; } SAVE.fichas -= AJUSTES.seguirFichas; guarda(); sigue(); };
    botonUI(tr('{n} FICHAS', { n: AJUSTES.seguirFichas }), W / 2 - 110, cy + 140, 106, 44, conFichas, SAVE.fichas >= AJUSTES.seguirFichas ? COL.rosa : COL.panel, SAVE.fichas >= AJUSTES.seguirFichas ? COL.tinta : COL.gris, 14);
    if (J.seguidos === 0) botonUI(tr('VER ANUNCIO'), W / 2 + 4, cy + 140, 106, 44, () => { toast(tr('(Anuncio de mentira: aquí irá uno de verdad)')); sigue(); }, COL.verde, COL.tinta, 13);
  }
  botonUI(tr('REPETIR'), W / 2 - 100, H - 100, 200, 48, () => entraNivel(J.mundo, J.n), COL.oro, COL.tinta, 18); UI.enter = () => entraNivel(J.mundo, J.n);
  botonUI(tr('AL MAPA'), W / 2 - 100, H - 46, 200, 34, () => { alMenu('mapa'); MAPA.mundo = ORDEN_MUNDOS.indexOf(J.mundo); }, COL.panel, COL.blanco, 13);
  UI.atras = () => alMenu('mapa');
}

;
// Fans of Panic · Galería: las ilustraciones destapadas, mundo a mundo. Con 3 estrellas se ven a pantalla completa (marco dorado);
// con menos, pequeñas; las que faltan salen tapadas con su panel. Al tocar una abierta se ve en grande.
'use strict';

const GAL = { mundo: 0, grande: null, lienzo: null };

function pintaGaleria(W, H) {
  if (GAL.grande) { pintaGrande(W, H); return; }
  const m = ORDEN_MUNDOS[GAL.mundo], M = MUNDOS[m], t = JUEGO.t;
  G.fillStyle = M.fondo; G.fillRect(0, 0, W, H);
  botonUI('<', 8, 12, 40, 40, () => alMenu('menu'), COL.panel, COL.blanco, 18); UI.atras = () => alMenu('menu');
  letra(tr('GALERÍA'), W / 2, 32, 24, COL.oro);
  if (GAL.mundo > 0) botonUI('<', 14, 70, 36, 44, () => { GAL.mundo--; }, COL.panel, COL.blanco, 20);
  if (GAL.mundo < ORDEN_MUNDOS.length - 1) botonUI('>', W - 50, 70, 36, 44, () => { GAL.mundo++; }, COL.panel, COL.blanco, 20);
  letra(tr(M.nombre), W / 2, 84, 24, M.claro); letra(M.chica, W / 2, 106, 13, COL.blanco);
  const w = 96, h = 128;
  M.niveles.forEach((nv, i) => {
    const n = i + 1, x = 24 + (i % 3) * 108, y = 140 + Math.floor(i / 3) * 160, g = SAVE.galeria[idNivel(m, n)] || 0;
    caja(x - 3, y - 3, w + 6, h + 6, 6, g === 2 ? COL.oro : COL.tinta, COL.tinta, 2);
    if (g) { pintaMini(m, n, x, y, w, h); zonaUI(x, y, w, h, () => abreGrande(m, n)); }
    else pintaPanel(x, y, w, h, t);
    letra(nv.final ? tr('JEFE') : String(n), x + w / 2, y + h + 14, 12, COL.blanco);
  });
  const abiertas = Object.keys(SAVE.galeria).length, total = ORDEN_MUNDOS.length * 5;
  letra(tr('{a} de {b} destapadas', { a: abiertas, b: total }), W / 2, H - 30, 13, COL.gris);
}

// una miniatura: la imagen de Yoshi si hay, si no el cartel provisional
function pintaMini(m, n, x, y, w, h) {
  const im = imagenNivel(m, n);
  if (im) { const esc = Math.max(w / im.width, h / im.height), iw = im.width * esc, ih = im.height * esc; G.save(); G.beginPath(); G.rect(x, y, w, h); G.clip(); G.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); G.restore(); return; }
  G.save(); G.translate(x, y); pintaCartelProvisional(G, MUNDOS[m], n, w, h); G.restore();
}

function abreGrande(m, n) { GAL.grande = { m, n }; }

function pintaGrande(W, H) {
  const { m, n } = GAL.grande, M = MUNDOS[m];
  G.fillStyle = COL.tinta; G.fillRect(0, 0, W, H);
  const w = W - 40, h = Math.min(H - 120, w * 4 / 3);
  pintaMini(m, n, 20, 60, w, h);
  letra(`${M.chica} · ${tr(M.nombre)} ${n}`, W / 2, 34, 16, COL.blanco);
  const cierra = () => { GAL.grande = null; };
  botonUI(tr('CERRAR'), W / 2 - 80, H - 50, 160, 38, cierra, COL.rosa, COL.tinta, 15); UI.atras = cierra; UI.enter = cierra;
}

;
// Fans of Panic · Opciones (y la pausa del nivel): música, efectos, vibración, cómo se juega, salir al mapa y empezar de nuevo.
'use strict';

const OPC = { abierto: false, t: 0, botones: [], ayuda: false };

function abreOpciones() { OPC.abierto = true; OPC.t = 0; OPC.ayuda = false; }
function cierraOpciones() { OPC.abierto = false; applyVolume(); }

function pintaOpciones(W, H) {
  OPC.botones = [];
  G.fillStyle = 'rgba(13,5,22,.8)'; G.fillRect(0, 0, W, H);
  if (OPC.ayuda) { pintaAyuda(W, H); return; }
  const x = 40, w = W - 80; let y = 90;
  letra(JUEGO.modo === 'juego' ? tr('PAUSA') : tr('OPCIONES'), W / 2, 54, 28, COL.rosa);
  const fila = (txt, on, accion) => { OPC.botones.push(botonUI(`${txt}: ${on ? tr('SÍ') : tr('NO')}`, x, y, w, 44, accion, on ? COL.verde : COL.panel, on ? COL.tinta : COL.blanco, 15)); y += 54; };
  fila(tr('MÚSICA'), SAVE.musica, () => { SAVE.musica = SAVE.musica ? 0 : 1; guarda(); applyVolume(); });
  fila(tr('EFECTOS'), SAVE.efectos, () => { SAVE.efectos = SAVE.efectos ? 0 : 1; guarda(); });
  fila(tr('VIBRACIÓN'), SAVE.vibra, () => { SAVE.vibra = SAVE.vibra ? 0 : 1; guarda(); });
  OPC.botones.push(botonUI(tr('CÓMO SE JUEGA'), x, y, w, 44, () => { OPC.ayuda = true; }, COL.oro, COL.tinta, 15)); y += 54;
  if (JUEGO.modo === 'juego') { OPC.botones.push(botonUI(tr('SALIR AL MAPA'), x, y, w, 44, () => { cierraOpciones(); alMenu('mapa'); }, COL.panel, COL.blanco, 15)); y += 54; }
  else { OPC.botones.push(botonUI(tr('EMPEZAR DE NUEVO'), x, y, w, 44, borraTodo, COL.panel, COL.blanco, 15)); y += 54; }
  const seguir = () => cierraOpciones();
  OPC.botones.push(botonUI(JUEGO.modo === 'juego' ? tr('SEGUIR') : tr('VOLVER'), x, y + 10, w, 50, seguir, COL.rosa, COL.tinta, 18)); UI.enter = seguir;
}

function pintaAyuda(W, H) {
  letra(tr('CÓMO SE JUEGA'), W / 2, 54, 24, COL.oro);
  const lineas = [tr('Desliza el dedo: el cúter va hacia allí y no para hasta que deslices otra vez (un toque lo para).'), tr('Por el borde destapado vas seguro. Entra en el panel gris y vuelve al borde: lo que cierres sin el Inspector dentro se destapa.'), tr('Si el Inspector toca tu corte, o un becario te pilla, pierdes una vida. Si te paras a medio corte, arde la mecha.'), tr('Destapa el 80 % de la ilustración para ganar; el 90 % y el 100 % dan más estrellas. Acorrala al Inspector y lo destapas todo.'), tr('Cortes seguidos hacen COMBO. Los objetos del panel se cogen destapándolos: Hielo, Escudo y Tijera.')];
  let y = 90;
  for (const l of lineas) { y += parrafo(l, W / 2, y, W - 60, 13, COL.blanco) + 14; }
  const volver = () => { OPC.ayuda = false; };
  OPC.botones.push(botonUI(tr('VOLVER'), 40, H - 80, W - 80, 48, volver, COL.rosa, COL.tinta, 16)); UI.enter = volver;
}

function toqueOpciones(x, y) { toqueUI(x, y); }

function borraTodo() {
  confirmBox(tr('EMPEZAR DE NUEVO'), tr('Se borran las estrellas, las fichas y la galería de este navegador.'), tr('BORRAR'), () => {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* da igual */ }
    location.reload();
  });
}

;
// Fans of Panic · Novedades: lo publicado de esta demo, la versión más nueva primero. La Biblioteca de la raíz lo enseña en su tarjeta
// y en la ventana NOVEDADES. Al publicar un cambio que se note, añade arriba una entrada con su versión (y su inglés en idioma/en-novedades.js).
'use strict';
const NEWS = [
  { v: '0.1.14', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.1.13', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.1.12', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.1.11', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.1.10', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.1.9', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.1.8', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.1.7', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.1.6', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.1.5', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.1.4', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.1.3', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.1.2', real: ["<b>ARTE PINTADO</b>: las cinco portadas de Coral en la Playa, los seis Inspectores, el cúter, Lola, los poderes, la portada, los mapas de los seis mundos, botones, números y palabras. La zona de juego es una página de revista de papel con su marco."], joke: ["Microblizz ha pedido que las portadas lleven marca de agua. Yoshi ha dicho que no y ha seguido pintando."] },
  { v: '0.1.1', real: ["<b>PANEL A PANTALLA COMPLETA</b> en el móvil: solo una franja fina arriba, el marcador flota sobre el panel y el Inspector, los becarios y el cúter se ven más grandes.", "<b>PODERES NUEVOS</b>: Bomba (destapa un círculo), Fantasma (atraviesas al Inspector), Imán (coge todos los objetos), Doble cúter (tus cortes se reflejan al otro lado) y Lola (corta ella un trozo grande).", "<b>LOCURAS</b>, con el «?» del panel: Espejo, Apagón, El panel crece, Jefe furioso (con hijos), Huelga de becarios y Anuncio de Microblizz (un cartel que hay que recortar)."], joke: ["Microblizz ha puesto un anuncio dentro del panel que tapa el anuncio. Phony dice que es publicidad recursiva y que cobra el doble."] },
  { v: '0.1.0', real: ["<b>PRIMER PROTOTIPO</b>: recorta los paneles de Cumplimiento de Microblizz con el cúter deslizando el dedo, esquiva al Inspector y a los becarios-robot, y destapa el 80 % de cada portada antes de que se acabe el turno. Combos, cortes grandes, la mecha, Hielo, Escudo y Tijera, y el ATRAPADO si acorralas al Inspector. Seis mundos con cinco niveles (de momento con carteles provisionales hasta que Yoshi pinte las ilustraciones), estrellas, fichas, llaves de mundo, corazones y galería."], joke: ["Microblizz ha tapado las portadas «por cumplimiento». Nadie sabe de qué, pero el panel gris ya tiene patrocinador."] },
];

;
// Fans of Panic · Pantalla: el orden de todo lo que se pinta (el panel, los enemigos, el cúter, el marcador y, encima,
// la pantalla en la que estés: portada, mapa, galería o final; y las Opciones por encima de todo).
'use strict';

// Lola entra por un lado cuando corta ella
function pintaLola(t) {
  if (JUEGO.lolaT <= 0) return;
  const k = Math.min(1, (2 - JUEGO.lolaT) * 3), alto = TAB.c * 14;
  pintaSprite('lola', TAB.x0 + TAB.w + alto * 0.5 - alto * 0.95 * k, TAB.y0 + TAB.h - alto * 0.5, alto, 0, '#c86bff', 'L');
}

function pintaTodo(W, H, dt) {
  UI.length = 0; UI.enter = null; UI.atras = null;
  const J = JUEGO, jugando = enPartida();
  G.fillStyle = COL.fondo; G.fillRect(0, 0, W, H);
  if (jugando) {
    G.save(); aplicaTemblor();
    pintaTablero(J.t); pintaLocuras(J.t); pintaObjetos(J.t); pintaBecarios(J.t); pintaJefe(J.t); pintaCursor(J.t);
    pintaBarridos(dt); pintaMarco(); pintaEfectos(); pintaLola(J.t);
    G.restore();
    pintaMarcador(W, H, dt);
  }
  if (J.modo === 'menu') pintaPortada(W, H);
  if (J.modo === 'mapa') pintaMapa(W, H);
  if (J.modo === 'galeria') pintaGaleria(W, H);
  if (J.modo === 'fin') pintaFin(W, H);
  if (OPC.abierto) { OPC.t += dt; pintaOpciones(W, H); }
}

;
// Fans of Panic · Arranque y bucle: el mundo mide 360 de ancho y el canvas va a la resolución real de la pantalla (con la
// densidad de píxeles del móvil). Recoge el dedo (o el ratón) y se lo pasa a js/entrada.js.
'use strict';

const PAN = { W: 360, H: 640, k: 1 };
const cv = document.getElementById('juego');
G = cv.getContext('2d');
let PRIMARIO = null;

function ajusta() {
  const dpr = Math.min(3, window.devicePixelRatio || 1), r = document.getElementById('caja').getBoundingClientRect();
  const W = 360, H = Math.max(600, Math.min(780, Math.round(r.height / r.width * W)));
  const css = Math.min(r.width / W, r.height / H);
  PAN.W = W; PAN.H = H; PAN.k = css * dpr;
  cv.width = Math.round(W * PAN.k); cv.height = Math.round(H * PAN.k);
  cv.style.width = Math.round(W * css) + 'px'; cv.style.height = Math.round(H * css) + 'px';
  calculaTablero(W, H);
  if (enPartida() && ILUS.lienzo) preparaIlustracion(JUEGO.mundo, JUEGO.n, TAB.w, TAB.h);
}

let ultimo = performance.now();
function fotograma(ahora) {
  const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000)); ultimo = ahora;
  avanzaJuego(dt);
  vigilaMusica();
  G.setTransform(PAN.k, 0, 0, PAN.k, 0, 0);
  pintaTodo(PAN.W, PAN.H, dt);
  requestAnimationFrame(fotograma);
}

async function arranca() {
  cargaGuarda();
  ajusta();
  for (const m of ORDEN_MUNDOS) imagenNivel(m, 1);   // que las ilustraciones de Yoshi empiecen a cargar
  try { await Promise.race([document.fonts.load('800 20px "Baloo 2"'), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* sin letra propia */ }
  document.getElementById('carga').hidden = true;
  const punto = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * PAN.W / r.width, (e.clientY - r.top) * PAN.H / r.height]; };
  cv.addEventListener('pointerdown', e => {
    audioInit(); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* da igual */ } e.preventDefault();
    if (PRIMARIO !== null && JUEGO.modo !== 'juego') PRIMARIO = null;   // fuera del nivel un dedo que no soltó nunca no puede dejar los botones sin respuesta
    if (PRIMARIO === null) { PRIMARIO = e.pointerId; dedoBaja(...punto(e)); }
  });
  cv.addEventListener('pointermove', e => { if (e.pointerId === PRIMARIO && DEDO.activo) dedoMueve(...punto(e)); });
  const suelta = (e, cancela) => { if (e.pointerId !== PRIMARIO) return; PRIMARIO = null; if (cancela) DEDO.activo = false; else dedoSube(...punto(e)); };
  cv.addEventListener('pointerup', e => suelta(e, false));
  cv.addEventListener('pointercancel', e => suelta(e, true));
  const sueltaTodo = () => { PRIMARIO = null; DEDO.activo = false; };
  window.addEventListener('blur', sueltaTodo); document.addEventListener('visibilitychange', () => { if (document.hidden) sueltaTodo(); });
  window.addEventListener('resize', ajusta);
  requestAnimationFrame(fotograma);
}
arranca();
