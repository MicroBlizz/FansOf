// Fans Of · paquete games/vikings/paquetes/juego.js (construir, ADR 276): 12 archivos; la tabla de líneas va en games/vikings/paquetes/juego.js.lineas.json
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
// Fans of Vikings · La partida guardada: oro, almacén, nivel de aldea, los 4 fans (nivel, vida y equipo), las colas de cada
// edificio con su hora de fin (van con el reloj real: al volver se cobra lo que se hizo con el juego cerrado), el asalto y la
// planta de la sede por la que vas, la guía y el sonido. Todo en un objeto (SAVE) que core sube a la nube (cuenta.js).
'use strict';
const VK_NUEVA = () => {
  const s = { v: 1, oro: 20, inv: { zanahoria: 3, pan: 1, espada: 0, escudo: 0 }, nivel: 1, xp: 0, fans: {}, colas: {},
    asalto: 0, planta: 0, mision: 0, hechos: { zanahoria: 0, pan: 0, comer: 0, equipar: 0, espada: 0, escudo: 0 },
    vol: 1, mus: 0.5, ayuda: false };
  for (const id of VK_ORDEN_FANS) s.fans[id] = { nivel: 1, xp: 0, vida: VK_FANS[id].vida, arma: 0, escudo: 0 };
  for (const id in VK_EDIFICIOS) if (VK_EDIFICIOS[id].recetas) s.colas[id] = [];
  return s;
};
const VK_VOL = VOLUMEN.crear({ musicaBase: 0.28 });   // la mezcla del juego: lo que suena la música con la barra a la mitad, por dos
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  const n = VK_NUEVA();
  if (!s || typeof s !== 'object' || s.v !== 1) return n;
  for (const k in n) if (s[k] === undefined || s[k] === null) s[k] = n[k];
  for (const k of ['inv', 'hechos', 'colas', 'fans']) for (const j in n[k]) if (s[k][j] === undefined) s[k][j] = n[k][j];
  return VK_VOL.migra(s);
})();
let VK_GUARDA_T = 0;
function vkGuarda() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: se juega igual */ }
  if (typeof CUENTA !== 'undefined' && CUENTA.cambio) try { CUENTA.cambio(); } catch (e) { /* sin cuenta */ }
}
function vkGuardaLuego() { if (!VK_GUARDA_T) VK_GUARDA_T = setTimeout(() => { VK_GUARDA_T = 0; vkGuarda(); }, 400); }
function vkBorraTodo() { const n = VK_NUEVA(); for (const k of Object.keys(SAVE)) delete SAVE[k]; Object.assign(SAVE, n); vkGuarda(); }
addEventListener('pagehide', vkGuarda);
document.addEventListener('visibilitychange', () => { if (document.hidden) vkGuarda(); });

// lo que pide el motor de sonido de core
function sonidoApagado() { return VK_VOL.apagado(SAVE); }
function volGeneral() { return VK_VOL.general(SAVE); }
function volMusica() { return VK_VOL.musica(SAVE); }
function musicUpdate() { /* la música la elige vkMusica (js/sonidos.js) */ }

/* ---------- los fans: sus números con el nivel y el equipo ---------- */
function vkStats(id) {
  const F = VK_FANS[id], s = SAVE.fans[id], n = s.nivel - 1;
  const arma = s.arma ? VK_COSAS.espada : null, esc = s.escudo ? VK_COSAS.escudo : null;
  return {
    vidaMax: Math.round(F.vida * (1 + 0.08 * n)) + (esc ? esc.vida : 0),
    atq: F.atq + n + (arma ? arma.atq : 0),
    def: F.def + n + (esc ? esc.def : 0),
  };
}
function vkVida(id) { const s = SAVE.fans[id]; s.vida = Math.max(0, Math.min(vkStats(id).vidaMax, s.vida)); return s.vida; }
function vkDaXpFan(id, xp) {
  const s = SAVE.fans[id]; let sube = false;
  s.xp += xp;
  while (s.xp >= vkXpFan(s.nivel)) { s.xp -= vkXpFan(s.nivel); s.nivel++; sube = true; }
  if (sube) s.vida = Math.min(vkStats(id).vidaMax, s.vida + 15);
  return sube;
}

/* ---------- la aldea ---------- */
function vkDaXpAldea(xp) {
  let sube = false;
  SAVE.xp += xp;
  while (SAVE.xp >= vkXpNivel(SAVE.nivel)) { SAVE.xp -= vkXpNivel(SAVE.nivel); SAVE.nivel++; sube = true; }
  if (sube) { vkAviso(tr('¡Aldea a nivel {n}!', { n: SAVE.nivel }), 'oro'); play('vkNivel'); }
}
const vkCabe = cosa => (SAVE.inv[cosa] || 0) < VK_TOPE_ALMACEN;
function vkMete(cosa, n) { SAVE.inv[cosa] = Math.min(VK_TOPE_ALMACEN, (SAVE.inv[cosa] || 0) + n); }
function vkPuedePagar(coste) {
  for (const k in coste) if ((k === 'oro' ? SAVE.oro : SAVE.inv[k] || 0) < coste[k]) return false;
  return true;
}
function vkPaga(coste) { for (const k in coste) { if (k === 'oro') SAVE.oro -= coste[k]; else SAVE.inv[k] -= coste[k]; } }

// pone una receta en la cola del edificio: empieza cuando acabe la anterior (o ya, si no hay)
function vkEncola(edif, i) {
  const E = VK_EDIFICIOS[edif], r = E.recetas[i], cola = SAVE.colas[edif], ahora = Date.now();
  if (cola.length >= E.cola) return 'llena';
  if (!vkPuedePagar(r.coste)) return 'falta';
  vkPaga(r.coste);
  const ini = cola.length ? cola[cola.length - 1].fin : ahora;
  cola.push({ r: i, ini, fin: ini + r.seg * 1000 });
  vkGuardaLuego();
  return 'ok';
}
// cobra lo que ya ha terminado en todas las colas (también lo hecho con el juego cerrado). Devuelve [{ edif, cosa, n }]
function vkCobra() {
  const ahora = Date.now(), hecho = [];
  for (const edif in SAVE.colas) {
    const cola = SAVE.colas[edif];
    while (cola.length && cola[0].fin <= ahora) {
      const t = cola.shift(), r = VK_EDIFICIOS[edif].recetas[t.r];
      vkMete(r.da, r.n);
      SAVE.hechos[r.da] = (SAVE.hechos[r.da] || 0) + r.n;
      vkDaXpAldea(r.xp);
      hecho.push({ edif, cosa: r.da, n: r.n });
    }
  }
  if (hecho.length) vkGuardaLuego();
  return hecho;
}
// lo que falta de la tarea en marcha de un edificio (0..1) o null si está parado
function vkProgreso(edif) {
  const cola = SAVE.colas[edif]; if (!cola || !cola.length) return null;
  const t = cola[0], ahora = Date.now();
  return Math.max(0, Math.min(1, (ahora - t.ini) / Math.max(1, t.fin - t.ini)));
}
const vkTrabajando = edif => !!(SAVE.colas[edif] && SAVE.colas[edif].length && SAVE.colas[edif][0].ini <= Date.now());

/* ---------- la guía ---------- */
function vkMisionActual() { return VK_MISIONES[SAVE.mision] || null; }
function vkMiraMision() {
  const m = vkMisionActual();
  if (m && m.hecho(SAVE)) {
    SAVE.oro += m.oro; SAVE.mision++;
    vkAviso(tr('Misión cumplida: +{n} de oro', { n: m.oro }), 'oro'); play('vkMision');
    vkGuardaLuego();
  }
}

;
// Fans of Vikings · Qué animaciones fotograma a fotograma hay ya en img/anim/ (<fan>-<anim>-<n>.png) y cuántos fotogramas
// tiene cada una. Lo rellena herramientas/comfyui/vikings/fotogramas.py cuando llegan de Yoshi los vídeos de cada fan;
// lo que no esté aquí se anima por código con el dibujo base (js/sprites.js).
'use strict';
const VK_FOTOS = {
  crazybunny: { reposo: 10, andar: 10, trabajar: 10, atacar: 10 },
  madsquirrel: { reposo: 10, andar: 10, trabajar: 10, atacar: 10 },
  meercat: { reposo: 10, andar: 10, trabajar: 10, atacar: 10 },
  slyfox: { reposo: 10, andar: 10, trabajar: 10, atacar: 10 }
};

;
// Fans of Vikings · SPRITES y pincel: carga los dibujos de img/ (pixel art hecho en Yoshi y pasado a píxel con
// herramientas/comfyui/vikings/sprites.py), las animaciones fotograma a fotograma de img/anim/ cuando existen (VK_FOTOS,
// js/fotos.js) y, si aún no, una animación por código que mueve el mismo dibujo píxel a píxel (respirar, andar, trabajar, atacar).
// El dibujo va a un lienzo pequeño (VK_ANCHO de ancho) que se amplía sin suavizar; los textos se pintan después, encima y a la
// resolución de la pantalla, con la letra de píxeles (Pixelify Sans), para que se lean nítidos.
'use strict';
const VK_IMG = {};
const VK_NOMBRES_IMG = ['crazybunny', 'madsquirrel', 'slyfox', 'meercat', 'becario', 'abogado', 'ejecutivo',
  'casa', 'huerto', 'cocina', 'herreria', 'almacen', 'autobus', 'cesped', 'agua', 'camino', 'zanahoria', 'pan', 'espada', 'escudo'];
for (const n of VK_NOMBRES_IMG) { const im = new Image(); im.src = 'img/' + n + '.png'; VK_IMG[n] = im; }
const vkLista = im => im && im.complete && im.naturalWidth > 0;

// fotogramas de animación: VK_FOTOS = { crazybunny: { reposo: 10, andar: 10, ... } } (js/fotos.js); se cargan si están
const VK_ANIM = {};
function vkCargaFotos() {
  if (typeof VK_FOTOS === 'undefined') return;
  for (const quien in VK_FOTOS) for (const anim in VK_FOTOS[quien]) {
    const lista = [];
    for (let i = 1; i <= VK_FOTOS[quien][anim]; i++) { const im = new Image(); im.src = `img/anim/${quien}-${anim}-${i}.png`; lista.push(im); }
    (VK_ANIM[quien] = VK_ANIM[quien] || {})[anim] = lista;
  }
}
vkCargaFotos();
function vkFoto(quien, anim, t, fps = 12) {
  const l = VK_ANIM[quien] && VK_ANIM[quien][anim];
  if (!l || !l.length) return null;
  const L = l.length, k = Math.floor(t * fps);
  let i = k % L;
  if (anim === 'atacar') i = Math.min(L - 1, Math.floor((t / 0.55) * L));          // el ataque, una vez y entero en lo que dura el golpe
  else if (anim === 'reposo' && L > 2) { const c = k % (2 * L - 2); i = c < L ? c : 2 * L - 2 - c; }   // respirar: ida y vuelta, sin salto
  const im = l[i];
  return vkLista(im) ? im : null;
}

/* ---------- pintar personajes ---------- */
// dibuja a un personaje con los pies en (x, y). anim: reposo | andar | trabajar | atacar | golpe | ko.
// t = tiempo de su animación; o = { blanco, alfa, avance } (avance: cuánto se lanza hacia delante al atacar, en píxeles, con signo)
function vkPersonaje(c, quien, x, y, anim, t, o = {}) {
  const base = VK_IMG[quien]; if (!vkLista(base)) return;
  let im = vkFoto(quien, anim === 'golpe' ? 'reposo' : anim, t) || base;
  let dx = 0, dy = 0;
  const usaFotos = im !== base;
  if (!usaFotos) {   // la animación por código: el mismo dibujo, movido píxel a píxel
    const f = Math.floor(t * 8);
    if (anim === 'reposo') dy = Math.floor(t * 2) % 2;
    else if (anim === 'andar') { dy = -(f % 2); dx = (f % 4 < 2) ? 0 : 1; }
    else if (anim === 'trabajar') dy = [0, 1, 2, 1][Math.floor(t * 5) % 4];
  }
  if (anim === 'atacar') dy -= Math.round(Math.sin(Math.min(1, t / 0.45) * Math.PI) * 3);
  if (o.avance) dy += Math.round(o.avance);
  if (anim === 'golpe') dx += (Math.floor(t * 30) % 2) ? 1 : -1;
  const w = im.naturalWidth, h = im.naturalHeight;
  c.save();
  if (o.alfa !== undefined) c.globalAlpha = o.alfa;
  // sombra de píxel bajo los pies
  c.fillStyle = 'rgba(20,40,10,0.35)';
  c.fillRect(Math.round(x - w * 0.32), Math.round(y - 2), Math.round(w * 0.64), 3);
  if (anim === 'ko') {   // tumbado: girar 90° es exacto en pixel art
    c.translate(Math.round(x), Math.round(y - w / 2));
    c.rotate(-Math.PI / 2);
    c.drawImage(im, -w / 2 | 0, -h / 2 | 0);
  } else {
    const px = Math.round(x - w / 2 + dx), py = Math.round(y - h + dy);
    c.drawImage(im, px, py);
    if (o.blanco) vkBlanco(c, im, px, py, o.blanco);
  }
  c.restore();
}
// el destello blanco al recibir un golpe: la silueta del dibujo en blanco
const VK_SILUETA = new Map();
function vkBlanco(c, im, x, y, alfa) {
  let s = VK_SILUETA.get(im);
  if (!s) {
    s = document.createElement('canvas'); s.width = im.naturalWidth; s.height = im.naturalHeight;
    const g = s.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, s.width, s.height);
    VK_SILUETA.set(im, s);
  }
  c.save(); c.globalAlpha = Math.min(1, alfa); c.drawImage(s, x, y); c.restore();
}
function vkIcono(c, nombre, x, y) { const im = VK_IMG[nombre]; if (vkLista(im)) c.drawImage(im, Math.round(x - im.naturalWidth / 2), Math.round(y - im.naturalHeight / 2)); }

/* ---------- la interfaz de píxeles ---------- */
const VK_COL = { tinta: '#20142a', crema: '#fff4d6', madera: '#8a5a32', maderaClara: '#b9844f', naranja: '#ff8a2a', naranjaClaro: '#ffc07a',
  verde: '#4fb848', verdeClaro: '#9ee38a', azul: '#3f8fe0', azulClaro: '#9fd0ff', rojo: '#e8483f', rojoClaro: '#ff9e8e', oro: '#ffd34d', vida: '#5fd35a' };
// caja con contorno de 1 px y brillo arriba, como un panel de madera o un botón de juego retro
function vkCaja(c, x, y, w, h, fondo, claro) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  c.fillStyle = VK_COL.tinta; c.fillRect(x + 1, y, w - 2, h); c.fillRect(x, y + 1, w, h - 2);
  c.fillStyle = fondo; c.fillRect(x + 1, y + 1, w - 2, h - 2);
  if (claro) { c.fillStyle = claro; c.fillRect(x + 2, y + 1, w - 4, 1); c.fillRect(x + 1, y + 2, 1, Math.max(0, h - 5)); }
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x + 2, y + h - 2, w - 4, 1);
}
function vkBarra(c, x, y, w, h, frac, col) {
  vkCaja(c, x, y, w, h, '#3a2a30');
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, frac)));
  if (fw > 0) { c.fillStyle = col; c.fillRect(Math.round(x) + 1, Math.round(y) + 1, fw, Math.round(h) - 2); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(Math.round(x) + 1, Math.round(y) + 1, fw, 1); }
}

// los textos: se apuntan mientras se pinta y se dibujan al final a la resolución de la pantalla
const VK_TXT = [];
function vkTexto(x, y, txt, o = {}) { VK_TXT.push({ x, y, txt: String(txt), tam: o.tam || 8, col: o.col || VK_COL.crema, al: o.al || 'left', borde: o.borde !== false, ancho: o.ancho || 0, negrita: o.negrita }); }
function vkPintaTextos(c, esc) {
  for (const t of VK_TXT) {
    const tam = Math.round(t.tam * esc);
    c.font = `${t.negrita ? 700 : 500} ${tam}px 'Pixelify Sans', monospace`;
    c.textAlign = t.al; c.textBaseline = 'middle';
    const lineas = t.ancho ? vkParte(c, t.txt, t.ancho * esc) : [t.txt];
    lineas.forEach((l, i) => {
      const x = t.x * esc, y = (t.y + i * t.tam * 1.15) * esc, g = Math.max(1, Math.round(esc * 0.75));
      if (t.borde) { c.fillStyle = VK_COL.tinta; for (const [a, b] of [[g, 0], [-g, 0], [0, g], [0, -g], [g, g], [-g, g], [g, -g], [-g, -g]]) c.fillText(l, x + a, y + b); }
      c.fillStyle = t.col; c.fillText(l, x, y);
    });
  }
  VK_TXT.length = 0;
}
function vkParte(c, txt, ancho) {
  const pal = txt.split(' '), out = []; let l = '';
  for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (c.measureText(prueba).width > ancho && l) { out.push(l); l = p; } else l = prueba; }
  if (l) out.push(l);
  return out;
}

// botones de la pantalla: se apuntan al pintar y el toque los busca (la última capa pintada gana)
const VK_BOTONES = [];
function vkBoton(c, id, x, y, w, h, texto, o = {}) {
  const colores = { naranja: [VK_COL.naranja, VK_COL.naranjaClaro], verde: [VK_COL.verde, VK_COL.verdeClaro], azul: [VK_COL.azul, VK_COL.azulClaro],
    rojo: [VK_COL.rojo, VK_COL.rojoClaro], madera: [VK_COL.madera, VK_COL.maderaClara] };
  const [f, cl] = o.apagado ? ['#6b4a30', '#8a6440'] : colores[o.col || 'naranja'];
  const pulsado = VK_PULSA.id === id + ':' + JSON.stringify(o.dato);
  vkCaja(c, x, y + (pulsado ? 1 : 0), w, h, f, cl);
  if (!pulsado) { c.fillStyle = VK_COL.tinta; c.fillRect(Math.round(x) + 1, Math.round(y + h), Math.round(w) - 2, 1); }
  if (o.icono) vkIcono(c, o.icono, x + (texto ? 10 : w / 2), y + h / 2 + (pulsado ? 1 : 0));
  if (texto) vkTexto(x + w / 2 + (o.icono ? 6 : 0), y + h / 2 + (pulsado ? 1 : 0) + 0.5, texto, { tam: o.tam || 8, al: 'center', negrita: true, col: o.colTexto });
  VK_BOTONES.push({ id, x, y, w, h, dato: o.dato, apagado: !!o.apagado });
}
const VK_PULSA = { id: null };
function vkBotonEn(x, y) {
  for (let i = VK_BOTONES.length - 1; i >= 0; i--) { const b = VK_BOTONES[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; }
  return null;
}
// zonas que se pueden tocar sin dibujar botón (un edificio, un enemigo)
function vkZona(id, x, y, w, h, dato) { VK_BOTONES.push({ id, x, y, w, h, dato, zona: true }); }

;
// Fans of Vikings · LA ALDEA viva: dónde está cada edificio en el mapa, los 4 fans paseando (y yendo a su puesto cuando su
// edificio trabaja: MadSquirrel al huerto, SlyFox a la cocina, CrazyBunny a la herrería y MeerCat al almacén), los que están KO
// tumbados junto a la casa, los iconos que suben al terminar algo, los avisos y el desplazamiento del mapa con el dedo.
'use strict';
const VK_MAPA = { y0: 22, alto: 22 * 16, camY: 0 };   // el mapa: 22 filas de 16 px debajo de la barra de arriba
const VK_V = { W: VK_ANCHO, H: 420, esc: 2 };          // tamaño lógico del lienzo (lo calcula principal.js)
const VK_ALDEA = { fans: {}, flotan: [], avisos: [], panel: null, t: 0 };

// posición de un edificio en el mapa (sin el desplazamiento): esquina de arriba y los pies (centro de abajo)
function vkSitio(id) {
  const E = VK_EDIFICIOS[id], im = VK_IMG[E.dibujo];
  const w = vkLista(im) ? im.naturalWidth : 64, h = vkLista(im) ? im.naturalHeight : 64;
  const x = E.col * 16, y = E.fila * 16;
  return { x, y, w, h, pieX: x + w / 2, pieY: y + h };
}
// dónde se pone a trabajar su fan: al lado del edificio, por el lado con más sitio
function vkPuesto(id) {
  const s = vkSitio(id);
  const izq = s.pieX > VK_V.W / 2;
  return { x: izq ? s.x - 10 : s.x + s.w + 10, y: s.pieY - 2 };
}
const vkAbierto = id => SAVE.nivel >= VK_EDIFICIOS[id].nivel;
const vkCasa = () => { const s = vkSitio('casa'); return { x: s.pieX, y: s.pieY + 14 }; };

function vkIniciaFans() {
  VK_ORDEN_FANS.forEach((id, i) => {
    const c = vkCasa();
    VK_ALDEA.fans[id] = { x: c.x - 30 + i * 22, y: c.y + 30 + (i % 2) * 8, tx: null, ty: null, anim: 'reposo', t: Math.random() * 3, espera: 1 + Math.random() * 3 };
  });
}
// un sitio al azar de la hierba por donde pasear (sin meterse en el agua)
function vkSitioPaseo() { return { x: 14 + Math.random() * (VK_V.W - 28), y: 100 + Math.random() * (VK_MAPA.alto - 150) }; }

function vkAvanzaAldea(dt) {
  VK_ALDEA.t += dt;
  for (const id of VK_ORDEN_FANS) {
    const f = VK_ALDEA.fans[id]; f.t += dt;
    const ko = SAVE.fans[id].vida <= 0;
    // ¿a dónde va? KO: a la casa a descansar; si su edificio trabaja, a su puesto; si no, a pasear
    let meta = null;
    if (ko) { const c = vkCasa(); meta = { x: c.x - 24 + VK_ORDEN_FANS.indexOf(id) * 16, y: c.y + 4 }; }
    else {
      const edif = Object.keys(VK_EDIFICIOS).find(e => VK_EDIFICIOS[e].trabaja === id);
      if (edif && vkAbierto(edif) && (vkTrabajando(edif) || (edif === 'almacen' && VK_ALDEA.panel === 'almacen'))) meta = vkPuesto(edif);
    }
    if (meta) { f.tx = meta.x; f.ty = meta.y; f.trabajo = true; }
    else if (f.trabajo) { f.trabajo = false; f.tx = null; f.espera = 0.5 + Math.random(); }
    if (f.tx === null) {
      f.espera -= dt;
      if (f.espera <= 0) { const p = vkSitioPaseo(); f.tx = p.x; f.ty = p.y; }
    }
    if (f.tx !== null) {
      const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy), v = 22 * dt;
      if (d > 1) { f.x += (dx / d) * Math.min(v, d); f.y += (dy / d) * Math.min(v, d); f.anim = 'andar'; }
      else {
        f.x = f.tx; f.y = f.ty;
        if (f.trabajo) f.anim = ko ? 'ko' : 'trabajar';
        else { f.tx = null; f.espera = 2 + Math.random() * 4; f.anim = 'reposo'; }
      }
    } else f.anim = 'reposo';
    if (ko && f.tx !== null && Math.hypot(f.tx - f.x, f.ty - f.y) <= 1) f.anim = 'ko';
  }
  // lo que sube: iconos de lo hecho y avisos
  for (const o of VK_ALDEA.flotan) o.t += dt;
  VK_ALDEA.flotan = VK_ALDEA.flotan.filter(o => o.t < 1.4);
  for (const a of VK_ALDEA.avisos) a.t += dt;
  VK_ALDEA.avisos = VK_ALDEA.avisos.filter(a => a.t < 2.6);
  // cobrar lo terminado
  for (const h of vkCobra()) {
    const s = vkSitio(h.edif);
    VK_ALDEA.flotan.push({ x: s.pieX, y: s.y + 8, icono: VK_COSAS[h.cosa].icono, n: h.n, t: 0 });
    play('vkListo');
  }
  vkMiraMision();
}
function vkAviso(txt, tipo) { VK_ALDEA.avisos.push({ txt, tipo: tipo || 'info', t: 0 }); }

/* ---------- mover el mapa con el dedo ---------- */
const VK_ARRASTRE = { activo: false, y0: 0, cam0: 0, movido: false };
function vkMaxCam() { return Math.max(0, VK_MAPA.alto + VK_MAPA.y0 + 36 - VK_V.H); }
function vkEmpiezaArrastre(y) { VK_ARRASTRE.activo = true; VK_ARRASTRE.y0 = y; VK_ARRASTRE.cam0 = VK_MAPA.camY; VK_ARRASTRE.movido = false; }
function vkArrastra(y) {
  if (!VK_ARRASTRE.activo) return;
  const d = y - VK_ARRASTRE.y0;
  if (Math.abs(d) > 4) VK_ARRASTRE.movido = true;
  if (VK_ARRASTRE.movido) VK_MAPA.camY = Math.max(0, Math.min(vkMaxCam(), VK_ARRASTRE.cam0 - d));
}

;
// Fans of Vikings · SONIDOS: los efectos propios (hechos con tone y noise del motor de core, sin archivos) y qué música suena.
// Las canciones son las de la serie (core/js/serie/canciones.js): la de los Animales Locos en la aldea, la de los gamers en los
// asaltos, la del jefe contra el Ejecutivo y las sintonías de ganar o perder.
'use strict';
Object.assign(SFX, {
  vkPon: () => { tone(330, 495, 0.08, 'triangle', 0.08); noise(0.05, 0.04, 2400, 'bandpass'); },
  vkListo: () => [660, 880].forEach((f, i) => tone(f, f, 0.1, 'square', 0.04, i * 0.06)),
  vkNoVale: () => tone(220, 160, 0.12, 'square', 0.05),
  vkMoneda: () => { tone(988, 988, 0.05, 'square', 0.05); tone(1318, 1318, 0.12, 'square', 0.05, 0.05); },
  vkCura: () => [523, 659, 784].forEach((f, i) => tone(f, f * 1.01, 0.14, 'sine', 0.07, i * 0.05)),
  vkEquipa: () => { noise(0.08, 0.08, 3500, 'highpass'); tone(400, 800, 0.12, 'triangle', 0.07); },
  vkGolpe: () => { noise(0.1, 0.12, 700); tone(180, 70, 0.12, 'square', 0.07); },
  vkFlecha: () => { noise(0.12, 0.06, 4000, 'bandpass'); tone(900, 1500, 0.08, 'triangle', 0.04); },
  vkMagia: () => { tone(500, 1400, 0.22, 'sawtooth', 0.04); noise(0.2, 0.05, 6000, 'highpass'); },
  vkProvocar: () => { tone(200, 260, 0.16, 'sawtooth', 0.06); tone(260, 200, 0.16, 'sawtooth', 0.05, 0.14); },
  vkCae: () => { tone(400, 90, 0.35, 'triangle', 0.08); noise(0.2, 0.06, 500, 'lowpass', 0.15); },
  vkOleada: () => [392, 523, 659].forEach((f, i) => tone(f, f, 0.16, 'square', 0.05, i * 0.08)),
  vkNivel: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.08, i * 0.08)),
  vkMision: () => { [784, 988, 1318].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.07, i * 0.06)); noise(0.3, 0.04, 7000, 'highpass', 0.1); },
});
Object.assign(THROTTLE, { vkGolpe: 40, vkListo: 80, vkMoneda: 30, vkCae: 60 });

// la música que debe sonar: el bucle la pone en cuanto el audio arranca (el navegador espera al primer toque) y no corta las sintonías
const VK_MUS = { quiere: 'animales' };
function vkMusica(nombre) { VK_MUS.quiere = nombre && TRACKS[nombre] ? nombre : 'animales'; }
function vkSintonia(nombre) { if (typeof AC !== 'undefined' && AC && M.bus && TRACKS[nombre]) musicSet(nombre); }
function vkMusicaBucle() {
  if (typeof AC === 'undefined' || !AC || !M.bus) return;
  if (M.trk && M.trk.once) return;
  if (M.name !== VK_MUS.quiere) musicSet(VK_MUS.quiere);
  M.tmT = 1;
}

;
// Fans of Vikings · EL COMBATE por turnos (las reglas, sin pintar): tus fans vivos contra las oleadas de un asalto. En tu turno
// actúa cada fan una vez, en el orden que quieras: eliges su habilidad (ataque normal o la especial, que tiene recarga) y, si
// hace falta, a qué enemigo. Luego atacan los enemigos de izquierda a derecha (al que provoca, si alguien provoca). La vida no
// se recupera sola: lo que pierdes aquí lo curas con pan en la aldea. Daño = ataque x multiplicador - la mitad de la defensa.
'use strict';
const VK_C = { activo: false };

function vkEmpiezaAsalto(i) {
  const A = VK_ASALTOS[i], planta = i < SAVE.asalto ? Math.max(0, SAVE.planta) : SAVE.planta;
  const fans = VK_ORDEN_FANS.filter(id => SAVE.fans[id].vida > 0).map((id, k) => {
    const st = vkStats(id);
    return { id, lado: 'fan', vida: SAVE.fans[id].vida, max: st.vidaMax, atq: st.atq, def: st.def, rec: {}, provoca: 0, actuo: false, anim: 'reposo', t: k * 0.7, blanco: 0 };
  });
  Object.assign(VK_C, { activo: true, i, A, planta, oleada: 0, fans, enemigos: [], fase: 'entra', sel: 0, hab: null, cola: [], espera: 0.8,
    auto: VK_C.auto || false, numeros: [], turno: 1, resultado: null, premio: null, t: 0 });
  vkOleada();
  vkMusica(A.jefe ? 'boss' : 'gamer');
}
function vkOleada() {
  const lista = VK_C.A.oleadas[VK_C.oleada], f = 1 + VK_C.planta * VK_FUERZA_PLANTA;
  VK_C.enemigos = lista.map((tipo, k) => {
    const E = VK_ENEMIGOS[tipo];
    return { tipo, lado: 'ene', vida: Math.round(E.vida * f), max: Math.round(E.vida * f), atq: Math.round(E.atq * f), def: E.def, turnos: 0, anim: 'reposo', t: k * 0.5, blanco: 0, entra: 1 };
  });
  for (const fan of VK_C.fans) { fan.actuo = false; }
  VK_C.fase = 'entra'; VK_C.espera = 0.9;
}
const vkVivos = l => l.filter(x => x.vida > 0);
function vkSiguienteFan() {
  const i = VK_C.fans.findIndex(f => f.vida > 0 && !f.actuo);
  VK_C.sel = i; VK_C.hab = null;
  return i;
}

/* ---------- las acciones ---------- */
function vkDano(atq, mult, def, magia) {
  const base = atq * mult * (0.88 + Math.random() * 0.24);
  return Math.max(1, Math.round(base - def * (magia ? 0.25 : 0.5)));
}
// una acción ya decidida entra en la cola y se reproduce con su animación; el daño se aplica a mitad del golpe
function vkActua(actor, hab, objetivos) {
  VK_C.cola.push({ actor, hab, objetivos, t: 0, hecho: false });
}
function vkResuelve(a) {
  const yo = a.actor, H = a.hab;
  if (H.id === 'provocar') { yo.provoca = H.turnos + 1; vkNumero(yo, tr('¡PROVOCA!'), VK_COL.oro); play('vkProvocar'); return; }
  if (H.id === 'curar') {
    for (const f of vkVivos(VK_C.fans)) { const c = Math.min(f.max - f.vida, H.cura + yo.atq); f.vida += c; vkNumero(f, '+' + c, VK_COL.vida); }
    play('vkCura'); return;
  }
  for (const o of a.objetivos) {
    if (o.vida <= 0) continue;
    const def = o.def * (o.provoca > 0 ? 1.5 : 1);
    const d = vkDano(yo.atq, H.mult || 1, def, yo.lado === 'fan' && VK_FANS[yo.id].magia);
    o.vida = Math.max(0, o.vida - d); o.blanco = 1; o.anim = 'golpe'; o.t = 0;
    vkNumero(o, '-' + d, o.lado === 'fan' ? VK_COL.rojoClaro : VK_COL.crema);
    if (o.vida <= 0) { o.anim = 'ko'; play('vkCae'); }
  }
  const quien = yo.lado === 'fan' ? yo.id : 'ene';
  play(quien === 'madsquirrel' ? 'vkFlecha' : quien === 'meercat' ? 'vkMagia' : 'vkGolpe');
}
function vkNumero(o, txt, col) { VK_C.numeros.push({ o, txt, col, t: 0, dx: (Math.random() - 0.5) * 8 }); }

// el jugador toca una habilidad del fan elegido
function vkEligeHab(k) {
  const fan = VK_C.fans[VK_C.sel]; if (!fan || VK_C.fase !== 'jugador') return;
  const H = VK_FANS[fan.id].habs[k];
  if (fan.rec[H.id] > 0) { play('vkNoVale'); return; }
  if (H.obj === 'uno') { VK_C.hab = k; play('select'); return; }   // falta elegir a quién
  vkUsaHab(fan, k, null);
}
function vkUsaHab(fan, k, objetivo) {
  const H = VK_FANS[fan.id].habs[k], vivos = vkVivos(VK_C.enemigos);
  let obj = [];
  if (H.obj === 'uno') obj = [objetivo || vivos[0]];
  else if (H.obj === 'todos') obj = vivos;
  else if (H.obj === 'azar2') obj = [0, 1].map(() => vivos[Math.floor(Math.random() * vivos.length)]);
  if (H.rec) fan.rec[H.id] = H.rec + 1;
  fan.actuo = true; VK_C.hab = null;
  vkActua(fan, H, obj);
  VK_C.fase = 'animando';
}
function vkTocaEnemigo(e) {
  if (VK_C.fase !== 'jugador' || e.vida <= 0) return;
  const fan = VK_C.fans[VK_C.sel]; if (!fan) return;
  vkUsaHab(fan, VK_C.hab === null ? 0 : VK_C.hab, e);   // sin habilidad elegida: ataque normal
}
function vkTocaFan(i) {
  const f = VK_C.fans[i];
  if (VK_C.fase === 'jugador' && f.vida > 0 && !f.actuo) { VK_C.sel = i; VK_C.hab = null; play('select'); }
}
// la máquina juega por ti (botón AUTO): especial si está lista y sirve, si no, al enemigo con menos vida
function vkJuegaAuto(fan) {
  const habs = VK_FANS[fan.id].habs, esp = habs[1], vivos = vkVivos(VK_C.enemigos);
  const flojo = vivos.slice().sort((a, b) => a.vida - b.vida)[0];
  let usa = false;
  if (!(fan.rec[esp.id] > 0)) {
    if (esp.id === 'curar') usa = VK_C.fans.some(f => f.vida > 0 && f.vida < f.max * 0.65);
    else if (esp.id === 'provocar') usa = vivos.length >= 2 || vivos.some(e => VK_ENEMIGOS[e.tipo].jefe);
    else if (esp.id === 'barrido') usa = vivos.length >= 2;
    else usa = true;
  }
  vkUsaHab(fan, usa ? 1 : 0, flojo);
}

/* ---------- el turno de los enemigos ---------- */
function vkTurnoEnemigos() {
  const vivosF = vkVivos(VK_C.fans);
  for (const e of vkVivos(VK_C.enemigos)) {
    const E = VK_ENEMIGOS[e.tipo]; e.turnos++;
    if (E.especial && e.turnos % E.cada === 0) vkActua(e, { id: 'especial', nombre: E.especial, mult: E.mult }, vivosF);
    else {
      const provoca = vivosF.filter(f => f.provoca > 0);
      const lista = provoca.length ? provoca : vivosF;
      vkActua(e, { id: 'golpe', mult: 1 }, [lista[Math.floor(Math.random() * lista.length)]]);
    }
  }
  VK_C.fase = 'enemigos';
}
function vkFinTurno() {
  for (const f of VK_C.fans) { f.actuo = false; for (const k in f.rec) if (f.rec[k] > 0) f.rec[k]--; if (f.provoca > 0) f.provoca--; }
  VK_C.turno++;
  VK_C.fase = 'jugador'; vkSiguienteFan();
}

/* ---------- el reloj del combate ---------- */
function vkAvanzaCombate(dt) {
  const C = VK_C; C.t += dt;
  for (const o of [...C.fans, ...C.enemigos]) {
    o.t += dt; o.blanco = Math.max(0, o.blanco - dt * 5);
    if (o.anim === 'golpe' && o.t > 0.3) { o.anim = o.vida > 0 ? 'reposo' : 'ko'; o.t = 0; }
    if (o.anim === 'atacar' && o.t > 0.5) { o.anim = 'reposo'; o.t = 0; }
    if (o.entra) o.entra = Math.max(0, o.entra - dt * 2.5);
  }
  for (const n of C.numeros) n.t += dt;
  C.numeros = C.numeros.filter(n => n.t < 1);
  if (C.espera > 0) { C.espera -= dt; return; }
  // reproducir la cola de acciones, una tras otra
  if (C.cola.length) {
    const a = C.cola[0];
    if (a.t === 0) {
      if (a.actor.vida <= 0) { C.cola.shift(); return; }   // cayó antes de actuar
      a.actor.anim = 'atacar'; a.actor.t = 0; a.nombre = a.hab.nombre;
      if (a.hab.id === 'especial') vkNumero(a.actor, tr(a.hab.nombre).toUpperCase(), VK_COL.oro);
    }
    a.t += dt;
    if (!a.hecho && a.t >= 0.25) { a.hecho = true; vkResuelve(a); }
    if (a.t >= 0.62) C.cola.shift();
    return;
  }
  if (C.fase === 'entra') { C.fase = 'jugador'; vkSiguienteFan(); return; }
  if (C.fase === 'animando' || C.fase === 'enemigos' || C.fase === 'jugador') {
    if (!vkVivos(C.enemigos).length) { vkGanaOleada(); return; }
    if (!vkVivos(C.fans).length) { vkTerminaAsalto(false); return; }
  }
  if (C.fase === 'animando') {
    if (vkSiguienteFan() < 0) vkTurnoEnemigos(); else C.fase = 'jugador';
    return;
  }
  if (C.fase === 'enemigos') { vkFinTurno(); return; }
  if (C.fase === 'jugador' && C.auto && C.sel >= 0) vkJuegaAuto(C.fans[C.sel]);
}
function vkGanaOleada() {
  if (VK_C.oleada + 1 < VK_C.A.oleadas.length) { VK_C.oleada++; vkOleada(); play('vkOleada'); return; }
  vkTerminaAsalto(true);
}
function vkTerminaAsalto(gana) {
  const C = VK_C;
  // la vida que queda vuelve a la aldea (el que cae se queda KO hasta que coma)
  for (const f of C.fans) SAVE.fans[f.id].vida = f.vida;
  if (gana) {
    const p = vkPremio(C.i, C.planta);
    SAVE.oro += p.oro;
    const suben = C.fans.filter(f => vkDaXpFan(f.id, p.xp)).map(f => VK_FANS[f.id].nombre);
    vkDaXpAldea(p.xpAldea);
    if (C.i === SAVE.asalto) { SAVE.asalto++; if (SAVE.asalto >= VK_ASALTOS.length) { SAVE.asalto = 0; SAVE.planta++; } }
    C.premio = { ...p, suben };
  } else {
    const xp = Math.ceil(vkPremio(C.i, C.planta).xp / 3);
    C.premio = { xp, suben: C.fans.filter(f => vkDaXpFan(f.id, xp)).map(f => VK_FANS[f.id].nombre) };
  }
  C.resultado = gana ? 'gana' : 'pierde'; C.fase = 'fin';
  vkSintonia(gana ? 'win' : 'lose');
  vkGuarda();
}
function vkHuye() {
  for (const f of VK_C.fans) SAVE.fans[f.id].vida = f.vida;
  vkGuarda(); vkSalCombate();
}
function vkSalCombate() { VK_C.activo = false; vkMusica('animales'); }

;
// Fans of Vikings · PINTAR LA ALDEA: el suelo (hierba, caminos y el mar, con las casillas de Yoshi), los edificios y los fans
// ordenados por altura, las barras de progreso de cada cola, los iconos que suben, la barra de arriba (oro, almacén y nivel de
// aldea), la misión de la guía y la barra de abajo (TRIBU, AUTOBÚS, OPCIONES). Las ventanas de cada edificio, en paneles.js.
'use strict';
const VK_FONDO = { cv: null, hecho: false };
const VK_FILA_AGUA = 19;
function vkHazFondo() {
  const ces = VK_IMG.cesped, cam = VK_IMG.camino;
  if (!vkLista(ces) || !vkLista(cam)) return null;
  const cv = document.createElement('canvas'); cv.width = VK_V.W; cv.height = VK_MAPA.alto;
  const c = cv.getContext('2d');
  let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  // la hierba: los tonos de la casilla de Yoshi repartidos a manchas de 2 px (sin cuadrícula que se note)
  const tonos = vkTonosHierba(ces);
  c.fillStyle = tonos[0]; c.fillRect(0, 0, cv.width, VK_FILA_AGUA * 16);
  for (let y = 0; y < VK_FILA_AGUA * 16; y += 2) for (let x = 0; x < cv.width; x += 2) {
    const r = azar();
    if (r < 0.2) { c.fillStyle = tonos[1]; c.fillRect(x, y, 2, 2); } else if (r < 0.3) { c.fillStyle = tonos[2]; c.fillRect(x, y, 2, 2); }
  }
  for (let i = 0; i < 160; i++) {   // matojos en V
    const x = Math.floor(azar() * cv.width), y = Math.floor(azar() * VK_FILA_AGUA * 16);
    c.fillStyle = tonos[3]; c.fillRect(x, y, 1, 2); c.fillRect(x + 2, y, 1, 2); c.fillRect(x + 1, y + 1, 1, 2);
    c.fillStyle = tonos[2]; c.fillRect(x + 1, y - 1, 1, 1);
  }
  // matas y flores de píxel sueltas
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(azar() * VK_V.W), y = Math.floor(azar() * (VK_FILA_AGUA * 16 - 4));
    const col = ['#3d8a2e', '#6fcf4a', '#fff4d6', '#ffd34d', '#ff8a8a'][Math.floor(azar() * 5)];
    c.fillStyle = col; c.fillRect(x, y, 1, 1);
    if (col === '#3d8a2e' || col === '#6fcf4a') { c.fillRect(x - 1, y + 1, 1, 1); c.fillRect(x + 1, y + 1, 1, 1); }
  }
  // los caminos: uno cruza la aldea de lado a lado y otro baja hasta el muelle
  const tierra = (cx, cy) => c.drawImage(cam, cx * 16, cy * 16);
  for (let x = 0; x * 16 < VK_V.W; x++) { tierra(x, 6); tierra(x, 11); }
  for (let y = 6; y < VK_FILA_AGUA; y++) tierra(6, y);
  // la orilla
  c.fillStyle = '#e8cf8a'; c.fillRect(0, VK_FILA_AGUA * 16 - 3, VK_V.W, 3);
  c.fillStyle = '#c9a862'; c.fillRect(0, VK_FILA_AGUA * 16 - 1, VK_V.W, 1);
  VK_FONDO.cv = cv; VK_FONDO.hecho = true;
  return cv;
}
// los 4 tonos de la hierba sacados de la casilla de Yoshi: el más común (base), uno más oscuro, uno más claro y el de las matas
function vkTonosHierba(im) {
  const def = ['#6cc04a', '#5cad3e', '#86d65a', '#3f8a2e'];
  try {
    const g = document.createElement('canvas').getContext('2d'); g.canvas.width = 16; g.canvas.height = 16; g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, 16, 16).data, cuenta = {};
    for (let i = 0; i < d.length; i += 4) { const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; cuenta[k] = (cuenta[k] || 0) + 1; }
    const col = Object.keys(cuenta).map(Number).sort((a, b) => cuenta[b] - cuenta[a]);
    const luz = k => ((k >> 16) & 255) + ((k >> 8) & 255) + (k & 255);
    const hex = k => '#' + k.toString(16).padStart(6, '0');
    const base = col[0], resto = col.slice(1, 6);
    const osc = resto.filter(k => luz(k) < luz(base)).sort((a, b) => luz(b) - luz(a));
    const cla = resto.filter(k => luz(k) > luz(base)).sort((a, b) => luz(a) - luz(b));
    return [hex(base), osc[0] !== undefined ? hex(osc[0]) : def[1], cla[0] !== undefined ? hex(cla[0]) : def[2], osc[1] !== undefined ? hex(osc[osc.length - 1]) : def[3]];
  } catch (e) { return def; }
}
function vkPintaSuelo(c, t) {
  const fondo = VK_FONDO.cv || vkHazFondo();
  const oy = VK_MAPA.y0 - Math.round(VK_MAPA.camY);
  c.fillStyle = '#5aa63e'; c.fillRect(0, 0, VK_V.W, VK_V.H);
  if (fondo) c.drawImage(fondo, 0, oy);
  // el mar, con un vaivén de un píxel
  const agua = VK_IMG.agua;
  if (vkLista(agua)) {
    const d = Math.floor(t * 2) % 16;
    for (let y = VK_FILA_AGUA; y * 16 < VK_MAPA.alto + 64; y++) for (let x = -1; x * 16 < VK_V.W + 16; x++)
      c.drawImage(agua, x * 16 + (y % 2 ? d : -d) % 16, oy + y * 16);
    c.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 6; i++) { const x = (i * 41 + Math.floor(t * 6)) % VK_V.W, y = oy + VK_FILA_AGUA * 16 + 10 + (i * 23) % 40; c.fillRect(x, y, 3, 1); }
  }
}

function vkPintaAldea(c, t, dt) {
  VK_BOTONES.length = 0;
  vkPintaSuelo(c, t);
  const oy = VK_MAPA.y0 - Math.round(VK_MAPA.camY);
  // edificios y fans, de arriba abajo, para que lo de delante tape lo de detrás
  const cosas = [];
  for (const id in VK_EDIFICIOS) { const s = vkSitio(id); cosas.push({ y: s.pieY, pinta: () => vkPintaEdificio(c, id, s, oy, t) }); }
  for (const id of VK_ORDEN_FANS) { const f = VK_ALDEA.fans[id]; cosas.push({ y: f.y, pinta: () => vkPintaFanAldea(c, id, f, oy, t) }); }
  cosas.sort((a, b) => a.y - b.y).forEach(o => o.pinta());
  // los iconos de lo que se acaba de hacer
  for (const o of VK_ALDEA.flotan) {
    const y = oy + o.y - o.t * 18;
    c.globalAlpha = Math.min(1, 2 - o.t * 1.4); vkIcono(c, o.icono, o.x - 4, y); c.globalAlpha = 1;
    vkTexto(o.x + 6, y, '+' + o.n, { tam: 8, col: VK_COL.oro, negrita: true });
  }
  vkPintaBarraArriba(c, t);
  vkPintaBarraAbajo(c, t);
  if (VK_ALDEA.panel) vkPintaPanel(c, t);
  vkPintaAvisos(c);
}
function vkPintaEdificio(c, id, s, oy, t) {
  const E = VK_EDIFICIOS[id], im = VK_IMG[E.dibujo], y = oy + s.y;
  if (!vkLista(im)) return;
  const abierto = vkAbierto(id);
  c.save(); if (!abierto) c.globalAlpha = 0.55;
  // la cocina y la herrería echan humo al trabajar
  c.drawImage(im, s.x, y);
  c.restore();
  if (vkTrabajando(id) && (id === 'cocina' || id === 'herreria')) {
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.7 + i / 3) % 1;
      c.fillStyle = `rgba(240,240,240,${0.7 - k * 0.7})`;
      c.fillRect(Math.round(s.x + s.w * 0.62 + Math.sin(k * 6 + i) * 3), Math.round(y + 6 - k * 22), 3, 3);
    }
  }
  vkZona('edif', s.x, y, s.w, s.h, id);
  if (!abierto) { vkCaja(c, s.pieX - 22, y + s.h / 2 - 6, 44, 12, VK_COL.tinta); vkTexto(s.pieX, y + s.h / 2, tr('Nivel {n}', { n: E.nivel }), { tam: 7, al: 'center', col: VK_COL.oro }); return; }
  // la barra de la tarea en marcha y cuántas quedan en cola
  const p = vkProgreso(id);
  if (p !== null) {
    vkBarra(c, s.pieX - 18, y - 6, 36, 5, p, VK_COL.oro);
    const n = SAVE.colas[id].length;
    if (n > 1) vkTexto(s.pieX + 21, y - 4, 'x' + n, { tam: 6, col: VK_COL.crema });
  } else if (E.recetas && !(SAVE.colas[id] || []).length) {
    // parado: un bocadillo que pide trabajo
    const bote = Math.floor(t * 3) % 2;
    vkCaja(c, s.pieX - 6, y - 10 - bote, 12, 10, VK_COL.crema);
    vkTexto(s.pieX, y - 5 - bote, '!', { tam: 7, al: 'center', col: VK_COL.naranja, negrita: true, borde: false });
  }
}
function vkPintaFanAldea(c, id, f, oy, t) {
  const ko = SAVE.fans[id].vida <= 0;
  vkPersonaje(c, id, f.x, oy + f.y, ko && f.anim !== 'andar' ? 'ko' : f.anim, f.t);
  if (ko && f.anim !== 'andar') {   // Zzz
    const k = (t * 0.8) % 1;
    vkTexto(f.x + 10, oy + f.y - 20 - k * 10, 'z', { tam: 6 + k * 3, col: VK_COL.azulClaro });
  }
}

function vkPintaBarraArriba(c, t) {
  const W = VK_V.W;
  vkCaja(c, -1, -1, W + 2, 22, '#5a3a24', '#8a5a32');
  // oro y almacén
  c.fillStyle = VK_COL.oro; c.fillRect(5, 5, 5, 5); c.fillStyle = '#b8860b'; c.fillRect(6, 9, 4, 1); c.fillRect(9, 6, 1, 4);
  vkTexto(13, 8, SAVE.oro, { tam: 8, col: VK_COL.oro, negrita: true });
  vkIcono(c, 'zanahoria', 52, 8); vkTexto(60, 8, SAVE.inv.zanahoria, { tam: 8 });
  vkIcono(c, 'pan', 84, 8); vkTexto(93, 8, SAVE.inv.pan, { tam: 8 });
  // nivel de aldea y su barra
  vkCaja(c, W - 92, 3, 18, 15, VK_COL.azul, VK_COL.azulClaro);
  vkTexto(W - 83, 11, SAVE.nivel, { tam: 8, al: 'center', negrita: true });
  vkBarra(c, W - 72, 8, 68, 6, SAVE.xp / vkXpNivel(SAVE.nivel), VK_COL.azulClaro);
  vkTexto(W - 38, 4, tr('ALDEA'), { tam: 5, al: 'center', col: VK_COL.crema });
  // la misión de la guía
  const m = vkMisionActual();
  if (m && !VK_ALDEA.panel) {
    vkCaja(c, 4, 23, W - 8, 13, 'rgba(32,20,42,0.82)');
    vkTexto(W / 2, 29.5, tr(m.texto), { tam: 6.5, al: 'center', col: VK_COL.crema });
  }
}
function vkPintaBarraAbajo(c) {
  const W = VK_V.W, H = VK_V.H, y = H - 30;
  vkCaja(c, -1, y, W + 2, 31, '#5a3a24', '#8a5a32');
  vkBoton(c, 'abre', 4, y + 5, 64, 20, tr('TRIBU'), { col: 'verde', dato: 'casa' });
  vkBoton(c, 'abre', 72, y + 5, 72, 20, tr('ASALTO'), { col: 'naranja', dato: 'autobus' });
  vkBoton(c, 'opciones', 148, y + 5, 64, 20, tr('OPCIONES'), { col: 'azul', tam: 7 });
}
function vkPintaAvisos(c) {
  VK_ALDEA.avisos.slice(-3).forEach((a, i) => {
    const y = 44 + i * 16 - Math.max(0, a.t - 2.2) * 30;
    const col = a.tipo === 'oro' ? VK_COL.oro : a.tipo === 'mal' ? VK_COL.rojoClaro : VK_COL.crema;
    vkCaja(c, 16, y - 6, VK_V.W - 32, 13, 'rgba(32,20,42,0.9)');
    vkTexto(VK_V.W / 2, y + 0.5, a.txt, { tam: 6.5, al: 'center', col });
  });
}

;
// Fans of Vikings · LAS VENTANAS de la aldea (paneles que suben desde abajo): la de cada edificio que produce (sus recetas y
// su cola de 3 con el tiempo que falta), la Casa (la tribu: vida, nivel y equipo de cada fan, comer pan y equipar), el Almacén
// (vender lo que sobra) y el Autobús (los asaltos contra la sede de Microblizz). También qué hace cada botón al tocarlo.
'use strict';
const vkSeg = s => s >= 60 ? Math.floor(s / 60) + 'm ' + String(Math.floor(s % 60)).padStart(2, '0') + 's' : Math.ceil(s) + 's';

function vkPintaPanel(c, t) {
  const id = VK_ALDEA.panel, E = VK_EDIFICIOS[id], W = VK_V.W, H = VK_V.H;
  const alto = id === 'casa' ? 236 : id === 'autobus' ? 230 : id === 'almacen' ? 150 : 66 + E.recetas.length * 30;
  const y0 = H - 30 - alto;
  vkZona('fondo', 0, 0, W, H);   // tapa el mapa: tocar fuera cierra
  vkZona('nada', 2, y0, W - 4, alto);
  vkCaja(c, 2, y0, W - 4, alto, '#6b4428', VK_COL.maderaClara);
  vkCaja(c, 6, y0 + 4, W - 12, 15, '#4a2c18');
  vkTexto(12, y0 + 12, tr(E.nombre).toUpperCase(), { tam: 8, negrita: true, col: VK_COL.oro });
  vkBoton(c, 'cerrar', W - 22, y0 + 4, 15, 15, 'X', { col: 'rojo', tam: 7 });
  const y = y0 + 24;
  if (E.recetas) vkPanelProduce(c, id, y, t);
  else if (id === 'casa') vkPanelTribu(c, y);
  else if (id === 'almacen') vkPanelAlmacen(c, y);
  else if (id === 'autobus') vkPanelAsaltos(c, y);
}

function vkCoste(c, coste, x, y) {
  for (const k in coste) {
    const hay = k === 'oro' ? SAVE.oro : SAVE.inv[k] || 0, falta = hay < coste[k];
    if (k === 'oro') { c.fillStyle = VK_COL.oro; c.fillRect(x - 2, y - 2, 4, 4); }
    else vkIcono(c, VK_COSAS[k].icono, x, y);
    vkTexto(x + 6, y + 0.5, coste[k], { tam: 7, col: falta ? VK_COL.rojoClaro : VK_COL.crema });
    x += 26;
  }
  if (!Object.keys(coste).length) vkTexto(x - 2, y + 0.5, tr('Gratis'), { tam: 7, col: VK_COL.verdeClaro });
}
function vkPanelProduce(c, id, y, t) {
  const E = VK_EDIFICIOS[id], W = VK_V.W, cola = SAVE.colas[id];
  E.recetas.forEach((r, i) => {
    const yy = y + i * 30;
    vkCaja(c, 8, yy, W - 16, 26, '#8a5a32', '#a87444');
    vkCaja(c, 11, yy + 3, 20, 20, VK_COL.crema);
    vkIcono(c, VK_COSAS[r.da].icono, 21, yy + 13);
    vkTexto(36, yy + 7, (r.n > 1 ? r.n + ' x ' : '') + tr(VK_COSAS[r.da].nombre), { tam: 7, negrita: true });
    vkCoste(c, r.coste, 40, yy + 19);
    vkTexto(124, yy + 19, vkSeg(r.seg), { tam: 6, col: VK_COL.azulClaro });
    const puede = vkPuedePagar(r.coste) && cola.length < E.cola;
    vkBoton(c, 'encola', W - 58, yy + 4, 46, 18, tr('HACER'), { col: puede ? 'verde' : 'madera', dato: [id, i], apagado: !puede });
  });
  // la cola: 3 huecos
  const yc = y + E.recetas.length * 30 + 4;
  vkTexto(10, yc + 4, tr('Cola'), { tam: 6, col: VK_COL.crema });
  for (let i = 0; i < E.cola; i++) {
    const x = 36 + i * 58, tarea = cola[i];
    vkCaja(c, x, yc - 2, 54, 30, tarea ? '#4a2c18' : '#5a3a24');
    if (!tarea) { vkTexto(x + 27, yc + 13, tr('libre'), { tam: 6, al: 'center', col: '#c9a37a' }); continue; }
    const r = E.recetas[tarea.r], ahora = Date.now();
    vkIcono(c, VK_COSAS[r.da].icono, x + 12, yc + 10);
    const queda = Math.max(0, (tarea.fin - ahora) / 1000);
    vkTexto(x + 22, yc + 10, i === 0 ? vkSeg(queda) : tr('espera'), { tam: 6 });
    if (i === 0) vkBarra(c, x + 4, yc + 20, 46, 5, vkProgreso(id), VK_COL.oro);
  }
}

function vkPanelTribu(c, y) {
  const W = VK_V.W;
  VK_ORDEN_FANS.forEach((id, i) => {
    const yy = y + i * 51, F = VK_FANS[id], s = SAVE.fans[id], st = vkStats(id), vida = vkVida(id);
    vkCaja(c, 8, yy, W - 16, 48, vida > 0 ? '#8a5a32' : '#6a4a3a', '#a87444');
    // retrato: el sprite entero, de pie o tumbado si está KO
    c.save(); c.beginPath(); c.rect(10, yy + 2, 36, 44); c.clip();
    vkPersonaje(c, id, 28, yy + 47, vida > 0 ? 'reposo' : 'ko', VK_ALDEA.t + i);
    c.restore();
    vkTexto(50, yy + 7, F.nombre, { tam: 7, negrita: true, col: VK_COL.oro });
    vkTexto(50, yy + 15, tr(F.clase) + ' · ' + tr('nv. {n}', { n: s.nivel }), { tam: 6 });
    vkBarra(c, 50, yy + 20, 70, 6, vida / st.vidaMax, vida > 0 ? VK_COL.vida : VK_COL.rojo);
    vkTexto(124, yy + 23, vida + '/' + st.vidaMax, { tam: 5.5 });
    vkTexto(50, yy + 32, tr('Ataque {a} · Defensa {d}', { a: st.atq, d: st.def }), { tam: 5.5, col: VK_COL.crema });
    vkBarra(c, 50, yy + 39, 70, 4, s.xp / vkXpFan(s.nivel), VK_COL.azulClaro);
    // el equipo puesto y los botones
    vkCaja(c, 160, yy + 3, 16, 16, s.arma ? VK_COL.crema : '#5a3a24'); if (s.arma) vkIcono(c, 'espada', 168, yy + 11);
    vkCaja(c, 178, yy + 3, 16, 16, s.escudo ? VK_COL.crema : '#5a3a24'); if (s.escudo) vkIcono(c, 'escudo', 186, yy + 11);
    const lleno = vida >= st.vidaMax;
    if (!s.arma && SAVE.inv.espada > 0) vkBoton(c, 'equipa', 160, yy + 3, 16, 16, '', { col: 'verde', icono: 'espada', dato: [id, 'arma'] });
    if (!s.escudo && SAVE.inv.escudo > 0) vkBoton(c, 'equipa', 178, yy + 3, 16, 16, '', { col: 'verde', icono: 'escudo', dato: [id, 'escudo'] });
    vkBoton(c, 'comer', 156, yy + 24, 42, 18, tr('COMER'), { col: !lleno && SAVE.inv.pan > 0 ? 'naranja' : 'madera', icono: 'pan', tam: 6, dato: id, apagado: lleno || !SAVE.inv.pan });
  });
}

function vkPanelAlmacen(c, y) {
  const W = VK_V.W;
  ['zanahoria', 'pan', 'espada', 'escudo'].forEach((k, i) => {
    const yy = y + i * 26, C = VK_COSAS[k], n = SAVE.inv[k] || 0;
    vkCaja(c, 8, yy, W - 16, 23, '#8a5a32', '#a87444');
    vkIcono(c, C.icono, 20, yy + 11);
    vkTexto(32, yy + 8, tr(C.nombre), { tam: 7, negrita: true });
    vkTexto(32, yy + 17, n + ' / ' + VK_TOPE_ALMACEN, { tam: 6, col: n >= VK_TOPE_ALMACEN ? VK_COL.rojoClaro : VK_COL.crema });
    vkBoton(c, 'vende', W - 66, yy + 3, 54, 17, tr('VENDER {n}', { n: C.vende }), { col: n ? 'naranja' : 'madera', tam: 6, dato: k, apagado: !n });
  });
}

function vkPanelAsaltos(c, y) {
  const W = VK_V.W, vivos = VK_ORDEN_FANS.filter(id => SAVE.fans[id].vida > 0).length;
  vkTexto(10, y + 3, tr('Sede de Microblizz · planta {n}', { n: SAVE.planta + 1 }), { tam: 6.5, col: VK_COL.crema });
  VK_ASALTOS.forEach((a, i) => {
    const yy = y + 10 + i * 25, hecho = i < SAVE.asalto, toca = i === SAVE.asalto, cerrado = i > SAVE.asalto;
    vkCaja(c, 8, yy, W - 16, 22, toca ? '#a8642a' : hecho ? '#6b6a2a' : '#5a3a24', toca ? '#d08a44' : null);
    vkTexto(14, yy + 7, (i + 1) + '. ' + tr(a.nombre), { tam: 6.5, negrita: toca, col: cerrado ? '#c9a37a' : VK_COL.crema });
    const p = vkPremio(i, SAVE.planta);
    vkTexto(14, yy + 16, tr('{o} de oro · {n} oleadas', { o: p.oro, n: a.oleadas.length }) + (a.jefe ? ' · ' + tr('JEFE') : ''), { tam: 5.5, col: a.jefe ? VK_COL.rojoClaro : VK_COL.oro });
    if (!cerrado) vkBoton(c, 'asalta', W - 62, yy + 3, 50, 16, hecho ? tr('REPETIR') : tr('¡A POR ELLOS!'), { col: hecho ? 'azul' : 'naranja', tam: hecho ? 6 : 5.5, dato: i, apagado: !vivos });
  });
  if (!vivos) vkTexto(W / 2, y + 10 + 7 * 25 + 4, tr('Tus fans están KO: dales pan en la Casa'), { tam: 6, al: 'center', col: VK_COL.rojoClaro });
}

/* ---------- qué hace cada botón ---------- */
function vkPulsaAldea(b) {
  const id = b.id;
  if (id === 'fondo') { VK_ALDEA.panel = null; return; }
  if (id === 'nada') return;
  if (id === 'cerrar') { play('select'); VK_ALDEA.panel = null; return; }
  if (id === 'opciones') { play('select'); vkAbreOpciones(); return; }
  if (id === 'abre' || id === 'edif') {
    if (!vkAbierto(b.dato)) { play('vkNoVale'); vkAviso(tr('Se abre con la aldea a nivel {n}', { n: VK_EDIFICIOS[b.dato].nivel }), 'mal'); return; }
    play('select'); VK_ALDEA.panel = b.dato; return;
  }
  if (b.apagado) { play('vkNoVale'); return; }
  if (id === 'encola') {
    const r = vkEncola(b.dato[0], b.dato[1]);
    if (r === 'ok') play('vkPon'); else { play('vkNoVale'); vkAviso(r === 'llena' ? tr('La cola está llena') : tr('Te falta material'), 'mal'); }
    return;
  }
  if (id === 'comer') {
    const st = vkStats(b.dato);
    SAVE.inv.pan--; SAVE.fans[b.dato].vida = Math.min(st.vidaMax, SAVE.fans[b.dato].vida + VK_COSAS.pan.cura);
    SAVE.hechos.comer++; play('vkCura'); vkGuardaLuego(); return;
  }
  if (id === 'equipa') {
    const [fan, hueco] = b.dato, cosa = hueco === 'arma' ? 'espada' : 'escudo';
    SAVE.inv[cosa]--; SAVE.fans[fan][hueco] = 1;
    if (hueco === 'escudo') SAVE.fans[fan].vida += VK_COSAS.escudo.vida;
    SAVE.hechos.equipar++; play('vkEquipa'); vkGuardaLuego(); return;
  }
  if (id === 'vende') { SAVE.inv[b.dato]--; SAVE.oro += VK_COSAS[b.dato].vende; play('vkMoneda'); vkGuardaLuego(); return; }
  if (id === 'asalta') { play('select'); VK_ALDEA.panel = null; vkEmpiezaAsalto(b.dato); }
}

;
// Fans of Vikings · PINTAR EL COMBATE: la sede de Microblizz de fondo (moqueta azul de oficina y ventanales, en píxel),
// los enemigos arriba y tus fans abajo con su vida, la flecha del fan que actúa, los números de daño que saltan, el panel
// de habilidades (con su recarga), AUTO y HUIR, y la pantalla de victoria o derrota con el botín.
'use strict';
function vkPintaFondoCombate(c, t) {
  const W = VK_V.W, H = VK_V.H;
  // la pared con ventanales
  c.fillStyle = '#2c3e66'; c.fillRect(0, 0, W, 96);
  for (let x = 6; x < W; x += 42) {
    c.fillStyle = '#1a2440'; c.fillRect(x, 26, 34, 50);
    c.fillStyle = '#6fa8e8'; c.fillRect(x + 2, 28, 30, 46);
    c.fillStyle = '#9fd0ff'; c.fillRect(x + 2, 28, 30, 6);
    c.fillStyle = '#1a2440'; c.fillRect(x + 16, 28, 2, 46);
  }
  c.fillStyle = '#ffd34d'; c.fillRect(0, 92, W, 2);
  // la moqueta de cuadros
  for (let y = 96; y < H; y += 8) for (let x = 0; x < W; x += 8) {
    c.fillStyle = ((x + y) / 8) % 2 ? '#3a4f80' : '#34477a'; c.fillRect(x, y, 8, 8);
  }
  // el cartel de la planta
  vkCaja(c, W / 2 - 50, 6, 100, 16, '#c8d4ea', '#ffffff');
  vkTexto(W / 2, 14, tr('MICROBLIZZ · PLANTA {n}', { n: VK_C.planta + 1 }), { tam: 6, al: 'center', col: '#2c3e66', borde: false, negrita: true });
}
const vkPosEnemigo = (i, n) => ({ x: Math.round((VK_V.W * (i + 1)) / (n + 1)), y: Math.round(VK_V.H * 0.44) });
const vkPosFan = i => ({ x: 28 + i * 53, y: VK_V.H - 92 });

function vkPintaCombate(c, t) {
  const C = VK_C, W = VK_V.W, H = VK_V.H;
  VK_BOTONES.length = 0;
  vkPintaFondoCombate(c, t);
  // cabecera: el asalto y la oleada
  vkTexto(6, 102, tr(C.A.nombre), { tam: 7, negrita: true, col: VK_COL.oro });
  vkTexto(W - 6, 102, tr('Oleada {a}/{b}', { a: C.oleada + 1, b: C.A.oleadas.length }), { tam: 6.5, al: 'right' });
  // los enemigos
  C.enemigos.forEach((e, i) => {
    const p = vkPosEnemigo(i, C.enemigos.length), E = VK_ENEMIGOS[e.tipo];
    const marca = C.fase === 'jugador' && e.vida > 0;
    const avance = e.anim === 'atacar' ? Math.sin(Math.min(1, e.t / 0.45) * Math.PI) * 14 : 0;
    const x = p.x + Math.round(e.entra * 120);
    if (marca && (C.hab !== null || C.sel >= 0)) { c.fillStyle = `rgba(255,211,77,${0.35 + 0.25 * Math.sin(t * 8)})`; c.fillRect(x - 14, p.y - 2, 28, 4); }
    vkPersonaje(c, E.dibujo, x, p.y, e.vida > 0 ? e.anim : 'ko', e.t, { blanco: e.blanco, avance, alfa: e.vida > 0 ? 1 : Math.max(0, 1 - e.t * 1.5) });
    if (e.vida > 0) {
      vkBarra(c, x - 18, p.y + 4, 36, 5, e.vida / e.max, VK_COL.rojo);
      vkTexto(x, p.y + 13, tr(E.nombre), { tam: 5.5, al: 'center', col: E.jefe ? VK_COL.oro : VK_COL.crema });
      if (E.especial) { const falta = E.cada - (e.turnos % E.cada); if (falta === 1) vkTexto(x, p.y - 58, '!', { tam: 9, al: 'center', col: VK_COL.rojoClaro, negrita: true }); }
      vkZona('enemigo', x - 20, p.y - 56, 40, 66, i);
    }
  });
  // tus fans
  C.fans.forEach((f, i) => {
    const p = vkPosFan(i), elegido = C.fase === 'jugador' && i === C.sel;
    const avance = f.anim === 'atacar' ? -Math.sin(Math.min(1, f.t / 0.45) * Math.PI) * 14 : 0;
    if (elegido) { vkCaja(c, p.x - 22, p.y - 54, 44, 60, 'rgba(255,211,77,0.18)'); }
    vkPersonaje(c, f.id, p.x, p.y, f.vida > 0 ? (f.anim === 'reposo' && f.actuo ? 'reposo' : f.anim) : 'ko', f.t, { blanco: f.blanco, avance, alfa: f.actuo && f.vida > 0 && C.fase === 'jugador' ? 0.7 : 1 });
    vkBarra(c, p.x - 22, p.y + 4, 44, 6, f.vida / f.max, f.vida > f.max * 0.3 ? VK_COL.vida : VK_COL.rojo);
    vkTexto(p.x, p.y + 15, f.vida + '/' + f.max, { tam: 5.5, al: 'center' });
    if (f.provoca > 0) vkTexto(p.x, p.y - 56, tr('PROVOCA'), { tam: 5, al: 'center', col: VK_COL.oro });
    if (elegido) { const b = Math.floor(t * 4) % 2; c.fillStyle = VK_COL.oro; c.fillRect(p.x - 3, p.y - 62 - b, 7, 2); c.fillRect(p.x - 2, p.y - 60 - b, 5, 2); c.fillRect(p.x - 1, p.y - 58 - b, 3, 2); }
    vkZona('fanC', p.x - 24, p.y - 56, 48, 64, i);
  });
  // los números que saltan
  for (const n of C.numeros) {
    const lista = n.o.lado === 'fan' ? C.fans : C.enemigos, i = lista.indexOf(n.o);
    const p = n.o.lado === 'fan' ? vkPosFan(i) : vkPosEnemigo(i, lista.length);
    vkTexto(p.x + n.dx, p.y - 44 - n.t * 22, n.txt, { tam: 8, al: 'center', col: n.col, negrita: true });
  }
  vkPintaMandos(c, t);
  if (C.fase === 'fin') vkPintaFinCombate(c, t);
}
function vkPintaMandos(c, t) {
  const C = VK_C, W = VK_V.W, H = VK_V.H, y = H - 66;
  vkCaja(c, -1, y + 2, W + 2, 66, '#4a2c18', '#6b4428');
  const fan = C.fans[C.sel];
  if (C.fase === 'jugador' && fan && !C.auto) {
    const F = VK_FANS[fan.id];
    vkTexto(8, y + 10, F.nombre + ' · ' + tr(F.clase), { tam: 6.5, col: VK_COL.oro, negrita: true });
    F.habs.forEach((H2, k) => {
      const rec = fan.rec[H2.id] || 0, x = 6 + k * 70;
      const elegida = C.hab === k;
      vkBoton(c, 'hab', x, y + 18, 66, 24, rec ? tr(H2.nombre) + ' (' + rec + ')' : tr(H2.nombre), { col: elegida ? 'verde' : k ? 'naranja' : 'madera', tam: 6.5, dato: k, apagado: rec > 0 });
    });
    vkTexto(6, y + 52, C.hab !== null || VK_FANS[fan.id].habs[0].obj === 'uno' ? tr('Toca a un enemigo para atacarle') : '', { tam: 5.5, col: VK_COL.crema });
  } else if (C.fase !== 'fin') {
    vkTexto(76, y + 30, C.auto ? tr('Combate automático…') : C.fase === 'enemigos' ? tr('Turno de Microblizz…') : '…', { tam: 7, al: 'center', col: VK_COL.crema });
  }
  vkBoton(c, 'auto', W - 62, y + 10, 56, 20, C.auto ? tr('AUTO: SÍ') : tr('AUTO: NO'), { col: C.auto ? 'verde' : 'azul', tam: 6 });
  vkBoton(c, 'huye', W - 62, y + 36, 56, 20, tr('HUIR'), { col: 'rojo', tam: 7 });
}
function vkPintaFinCombate(c, t) {
  const C = VK_C, W = VK_V.W, H = VK_V.H, gana = C.resultado === 'gana';
  VK_BOTONES.length = 0;
  c.fillStyle = 'rgba(20,12,28,0.72)'; c.fillRect(0, 0, W, H);
  const y = H / 2 - 70;
  vkCaja(c, 14, y, W - 28, 140, gana ? '#6b4428' : '#4a2c2c', gana ? VK_COL.maderaClara : '#7a4a4a');
  vkTexto(W / 2, y + 16, gana ? tr('¡VICTORIA!') : tr('DERROTA'), { tam: 14, al: 'center', negrita: true, col: gana ? VK_COL.oro : VK_COL.rojoClaro });
  if (gana) {
    const p = C.premio;
    c.fillStyle = VK_COL.oro; c.fillRect(W / 2 - 40, y + 38, 6, 6);
    vkTexto(W / 2 - 30, y + 41, tr('+{n} de oro', { n: p.oro }), { tam: 8, col: VK_COL.oro });
    vkTexto(W / 2, y + 56, tr('+{n} de experiencia para cada fan', { n: p.xp }), { tam: 6.5, al: 'center' });
    if (p.suben.length) vkTexto(W / 2, y + 70, tr('¡Suben de nivel!') + ' ' + p.suben.join(', '), { tam: 6.5, al: 'center', col: VK_COL.verdeClaro, ancho: W - 44 });
    if (C.A.jefe) vkTexto(W / 2, y + 90, tr('El Ejecutivo huye a la planta de arriba con su bonus.'), { tam: 6, al: 'center', col: VK_COL.crema, ancho: W - 44 });
  } else {
    vkTexto(W / 2, y + 46, tr('Recursos Humanos ha despedido a tu equipo.'), { tam: 6.5, al: 'center', ancho: W - 44 });
    vkTexto(W / 2, y + 66, tr('Cúralos con pan en la Casa y vuelve a intentarlo.'), { tam: 6.5, al: 'center', col: VK_COL.naranjaClaro, ancho: W - 44 });
    vkTexto(W / 2, y + 92, tr('+{n} de experiencia para cada fan', { n: C.premio.xp }), { tam: 6.5, al: 'center' });
  }
  vkBoton(c, 'vuelve', W / 2 - 50, y + 108, 100, 22, tr('A LA ALDEA'), { col: 'naranja' });
}
function vkPulsaCombate(b) {
  const C = VK_C;
  if (b.id === 'vuelve') { play('select'); vkSalCombate(); return; }
  if (b.id === 'auto') { C.auto = !C.auto; play('select'); return; }
  if (b.id === 'huye') { play('vkNoVale'); vkHuye(); return; }
  if (C.auto) return;
  if (b.id === 'hab') { if (b.apagado) { play('vkNoVale'); return; } vkEligeHab(b.dato); return; }
  if (b.id === 'enemigo') { vkTocaEnemigo(C.enemigos[b.dato]); return; }
  if (b.id === 'fanC') vkTocaFan(b.dato);
}

;
// Fans of Vikings · Novedades: lo publicado de esta demo, la versión más nueva primero. La Biblioteca de la raíz lo enseña en su tarjeta
// y en la ventana NOVEDADES. Al publicar un cambio que se note, añade arriba una entrada con su versión (y su inglés en idioma/en-novedades.js).
'use strict';
const NEWS = [
  { v: '0.1.12', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.1.11', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.1.10', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.1.9', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.1.8', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.1.7', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.1.6', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.1.5', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.1.4', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.1.3', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.1.2', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.1.1', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.1.0', real: ["<b>FANS OF VIKINGS</b>, prototipo nuevo: la aldea de los Animales Locos contra Microblizz. CrazyBunny, MadSquirrel, SlyFox y MeerCat trabajan en el huerto, la cocina, la herrería y el almacén, y van de asalto en el autobús de fans.", "Colas de trabajo que siguen aunque cierres el juego, <b>combate por turnos</b> con habilidades y recarga, oleadas, el jefe <b>Ejecutivo</b> y pan para curar a tus fans.", "Todo en <b>pixel art</b>, dibujado en Yoshi."], joke: ["Microblizz ha comprado la aldea vikinga y ha cambiado los cuernos de los cascos por auriculares con micrófono «para mejorar la sinergia en las incursiones»."] },
];

;
// Fans of Vikings · PRINCIPAL: el lienzo (un lienzo pequeño de VK_ANCHO de ancho donde se pinta el pixel art, ampliado sin
// suavizar al de la pantalla, con los textos encima a resolución completa), los toques (tocar botones y edificios, arrastrar
// para mover el mapa), la ventana de opciones y de ayuda (HTML), el bucle de cada fotograma y el arranque.
'use strict';
const VK_CV = document.getElementById('cv'), VK_CTX = VK_CV.getContext('2d');
const VK_BAJA = document.createElement('canvas'), VK_BCTX = VK_BAJA.getContext('2d');
const VK_ESCENARIO = document.getElementById('stage');

function vkAjusta() {
  const bw = document.body.clientWidth, bh = document.body.clientHeight;
  // vertical: en el móvil, toda la pantalla; en el ordenador, un marco de móvil
  let w = bw, h = bh;
  if (bw > 600 || bw / bh > 0.75) { h = Math.min(bh - 24, 900); w = Math.round(h * 9 / 16); }
  VK_V.H = Math.max(360, Math.min(470, Math.round((VK_ANCHO * h) / Math.max(1, w))));
  VK_V.W = VK_ANCHO;
  w = Math.floor(Math.min(w, (h * VK_V.W) / VK_V.H)); h = Math.floor((w * VK_V.H) / VK_V.W);
  VK_ESCENARIO.style.width = w + 'px'; VK_ESCENARIO.style.height = h + 'px';
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  VK_CV.width = Math.round(w * dpr); VK_CV.height = Math.round(h * dpr);
  VK_V.esc = VK_CV.width / VK_V.W; VK_V.css = w / VK_V.W;
  VK_BAJA.width = VK_V.W; VK_BAJA.height = VK_V.H;
  VK_MAPA.camY = Math.min(VK_MAPA.camY, vkMaxCam());
}

/* ---------- los toques ---------- */
function vkLogico(e) { const r = VK_CV.getBoundingClientRect(); return [(e.clientX - r.left) / VK_V.css, (e.clientY - r.top) / VK_V.css]; }
let VK_TOQUE = null;
VK_CV.addEventListener('pointerdown', e => {
  e.preventDefault();
  try { VK_CV.setPointerCapture(e.pointerId); } catch (er) { /* sin captura */ }
  const [x, y] = vkLogico(e), b = vkBotonEn(x, y);
  VK_TOQUE = { x, y, b };
  VK_PULSA.id = b && !b.zona ? b.id + ':' + JSON.stringify(b.dato) : null;
  if (!VK_C.activo && !VK_ALDEA.panel) vkEmpiezaArrastre(y);
});
VK_CV.addEventListener('pointermove', e => { if (VK_TOQUE && !VK_C.activo) vkArrastra(vkLogico(e)[1]); });
VK_CV.addEventListener('pointerup', e => {
  const t = VK_TOQUE; VK_TOQUE = null; VK_PULSA.id = null;
  const movido = VK_ARRASTRE.movido; VK_ARRASTRE.activo = false; VK_ARRASTRE.movido = false;
  if (!t || movido) return;
  const [x, y] = vkLogico(e), b = vkBotonEn(x, y);
  if (!b || !t.b || b.id !== t.b.id || JSON.stringify(b.dato) !== JSON.stringify(t.b.dato)) return;
  if (VK_C.activo) vkPulsaCombate(b); else vkPulsaAldea(b);
});
VK_CV.addEventListener('pointercancel', () => { VK_TOQUE = null; VK_PULSA.id = null; VK_ARRASTRE.activo = false; });
VK_CV.addEventListener('wheel', e => { if (!VK_C.activo && !VK_ALDEA.panel) VK_MAPA.camY = Math.max(0, Math.min(vkMaxCam(), VK_MAPA.camY + e.deltaY * 0.3)); }, { passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (VK_ALDEA.panel) VK_ALDEA.panel = null; vkCierraModal(); } });

/* ---------- las ventanas HTML: opciones y cómo se juega ---------- */
function vkModal(html) {
  const m = document.getElementById('vk-modal'), t = document.getElementById('vk-tarjeta');
  t.innerHTML = html; m.hidden = false; return t;
}
function vkCierraModal() { const m = document.getElementById('vk-modal'); if (m) m.hidden = true; }
function vkAbreOpciones() {
  const t = vkModal(`<h2>${tr('Opciones')}</h2><div id="vk-opc-lista"></div>
    <div class="vk-fila"><button class="vk-btn vk-azul" id="vk-ayuda" type="button">${tr('CÓMO SE JUEGA')}</button></div>`);
  const { lista, version, cerrar } = OPCIONES.lista({
    filas: [
      OPCIONES.sonido({ efectos: [() => SAVE.vol, v => { SAVE.vol = v; applyVolume(); vkGuarda(); }], musica: [() => SAVE.mus, v => { SAVE.mus = v; applyVolume(); vkGuarda(); }] }),
      'idioma', 'cuenta',
    ],
    versionTexto: 'Fans of Vikings · v' + VERSION,
    alCerrar: vkCierraModal,
  });
  const sitio = t.querySelector('#vk-opc-lista'); sitio.append(lista); if (version) sitio.append(version); if (cerrar) sitio.append(cerrar);
  t.querySelector('#vk-ayuda').onclick = () => { play('select'); vkAyuda(); };
}
function vkAyuda() {
  const t = vkModal(`<h2>${tr('Cómo se juega')}</h2>
    <p>${tr('Microblizz ha comprado la aldea de los fans. Tus cuatro Animales Locos se defienden: trabajan de día y van de asalto a la sede.')}</p>
    <p>${tr('<b>Toca un edificio</b> para darle trabajo: el huerto da zanahorias, la cocina hace pan y la herrería forja espadas y escudos. Cada uno tiene una cola de 3 y sigue trabajando aunque cierres el juego.')}</p>
    <p>${tr('<b>ASALTO</b>: sube al autobús y lucha por turnos. Toca una habilidad y luego al enemigo. La vida no vuelve sola: <b>cura con pan</b> en la TRIBU.')}</p>
    <p>${tr('Gana asaltos para subir de nivel a tus fans y a la aldea. En la planta de arriba te espera el Ejecutivo.')}</p>
    <div class="vk-fila"><button class="vk-btn" id="vk-vale" type="button">${tr('¡A LA ALDEA!')}</button></div>`);
  t.querySelector('#vk-vale').onclick = () => { play('select'); SAVE.ayuda = true; vkGuarda(); vkCierraModal(); };
}

/* ---------- el bucle ---------- */
let VK_ULT = 0;
function vkFotograma(ahora) {
  requestAnimationFrame(vkFotograma);
  const dt = Math.min(0.05, (ahora - VK_ULT) / 1000 || 0.016); VK_ULT = ahora;
  const t = ahora / 1000, b = VK_BCTX;
  vkMusicaBucle();
  b.imageSmoothingEnabled = false;
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, VK_V.W, VK_V.H);
  vkAvanzaAldea(dt);   // la aldea sigue trabajando también durante el combate
  if (VK_C.activo) { vkAvanzaCombate(dt); vkPintaCombate(b, t); }
  else vkPintaAldea(b, t, dt);
  const c = VK_CTX;
  c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
  c.drawImage(VK_BAJA, 0, 0, VK_CV.width, VK_CV.height);
  vkPintaTextos(c, VK_V.esc);
}
function vkArranque() {
  vkAjusta();
  window.addEventListener('resize', vkAjusta);
  vkIniciaFans();
  vkCobra();
  document.getElementById('vk-modal').addEventListener('pointerdown', e => { if (e.target.id === 'vk-modal') vkCierraModal(); });
  const carga = document.getElementById('carga'); if (carga) carga.remove();
  if (!SAVE.ayuda) vkAyuda();
  requestAnimationFrame(vkFotograma);
}
// la letra de píxeles tiene que estar lista antes de pintar textos
(document.fonts && document.fonts.load ? Promise.all([document.fonts.load("500 16px 'Pixelify Sans'"), document.fonts.load("700 16px 'Pixelify Sans'")]).catch(() => 0) : Promise.resolve()).then(vkArranque);
