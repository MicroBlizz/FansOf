// Fans Of · paquete games/island/paquetes/juego.js (construir, ADR 276): 22 archivos; la tabla de líneas va en games/island/paquetes/juego.js.lineas.json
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
// Fans Of · LONCHAS (lonchas apiladas; en inglés, sprite stacking) · pieza de core que NO va en COMUN: la carga solo quien la pide (en la lista `despues` de su NUCLEO.juego, /gestion y los visores; ADR 256). La técnica para cualquier juego: una cosa es un montón de hojas
// transparentes (cada una con la cosa entera pintada a su altura). Esta pieza hace tres cosas: puede dar LUZ a cada hoja (APAGADA: ensucia la imagen,
// mejor pintarla en los dibujos), PRECOCINA la pila ya girada y aplastada en una sola imagen por ángulo (así dibujarla
// cuesta 1 llamada en vez de una por hoja) y la PINTA en un lienzo pequeño. No sabe nada de ningún juego: recibe hojas, ángulo y cámara.
// Lo que solo quiere un juego va como OPCIÓN de `op`, con un valor por defecto que deja todo como estaba: `pasos` (ángulos por pila, 96), `contorno` (color
// de la raya de un píxel; sin él, ninguna), `exacto` (pintaHojaAHoja sin cuantizar el giro) y las de pintaPlana/quieta (pilas que no giran). Las usan Rally e Island.
'use strict';
const LONCHAS = (() => {
  const PASOS = 96;                                  // ángulos distintos que se precocinan por pila (3,75 grados cada uno)
  const MARGEN = 4;                                  // sitio de sobra para la sombra y el filo
  const cache = new WeakMap();                       // pila -> Map(clave -> sprite)
  const cuenta = { sprites: 0, llamadas: 0 };

  const lienzo = (an, la) => { const c = document.createElement('canvas'); c.width = an; c.height = la; return c; };
  const num = (n, d) => Math.round(n * d) / d;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  // ---- 1. luz por altura: un velo oscuro abajo y uno claro arriba, a escalones (se ve a pixel art, no a degradado)
  function ilumina(pila, { abajo = 0.3, arriba = 0.1, niveles = 4 } = {}) {
    const n = pila.hojas.length;
    const hojas = pila.hojas.map((h, z) => {
      const t = n > 1 ? z / (n - 1) : 1, q = Math.round(t * (niveles - 1)) / (niveles - 1);
      const c = lienzo(h.width, h.height), g = c.getContext('2d');
      g.drawImage(h, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = `rgba(10,14,40,${num(abajo * (1 - q), 100)})`; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = `rgba(255,244,200,${num(arriba * q, 100)})`; g.fillRect(0, 0, c.width, c.height);
      return c;
    });
    return { ...pila, hojas };
  }

  // ---- 2. luz de filo: la luz viene de arriba a la izquierda y NO gira con la cosa. Aclara el contorno que mira a la luz y oscurece el otro.
  function filoDeLuz(cv) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d'), img = g.getImageData(0, 0, w, h), d = img.data;
    const copia = new Uint8ClampedArray(d), lleno = (x, y) => x >= 0 && y >= 0 && x < w && y < h && copia[(y * w + x) * 4 + 3] > 200;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!lleno(x, y)) continue;
      const i = (y * w + x) * 4, luz = !lleno(x - 1, y) || !lleno(x, y - 1), sombra = !lleno(x + 1, y) || !lleno(x, y + 1);
      if (luz === sombra) continue;
      for (let k = 0; k < 3; k++) d[i + k] = luz ? d[i + k] + (255 - d[i + k]) * 0.2 : d[i + k] * 0.76;
    }
    g.putImageData(img, 0, 0);
  }

  // ---- 2b. contorno: una raya de un píxel del color dado alrededor de lo pintado (los píxeles vacíos que tocan, en cruz, uno pintado)
  function contorna(cv, color) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d'), img = g.getImageData(0, 0, w, h), d = img.data, [r, v, a] = hex(color);
    const lleno = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) lleno[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (lleno[i] || !((x > 0 && lleno[i - 1]) || (x < w - 1 && lleno[i + 1]) || (y > 0 && lleno[i - w]) || (y < h - 1 && lleno[i + w]))) continue;
      d[i * 4] = r; d[i * 4 + 1] = v; d[i * 4 + 2] = a; d[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }

  // ---- 3. el sprite: la pila entera, girada y aplastada, en una imagen. Pixel por pixel igual que dibujar hoja a hoja.
  function cocina(pila, paso, op) {
    const { K, alto, borde, sombra: alfaSombra, contorno } = op, giro = paso * 2 * Math.PI / (op.pasos || PASOS), n = pila.hojas.length;
    const diag = Math.ceil(Math.hypot(pila.an, pila.la)) + MARGEN, mitad = Math.ceil(diag * K / 2) + 1;
    const W = diag + MARGEN, H = mitad * 2 + n * alto + MARGEN, cx = W >> 1, cy = H - mitad - 1;
    const pilaCv = lienzo(W, H), g = pilaCv.getContext('2d');
    g.imageSmoothingEnabled = false;
    pila.hojas.forEach((h, z) => { g.save(); g.translate(cx, cy - z * alto); g.scale(1, K); g.rotate(giro); g.drawImage(h, -pila.an / 2, -pila.la / 2); g.restore(); });
    if (borde) filoDeLuz(pilaCv);
    if (contorno) contorna(pilaCv, contorno);
    const cv = lienzo(W, H), s = cv.getContext('2d');
    s.imageSmoothingEnabled = false;
    if (alfaSombra > 0) { s.save(); s.globalAlpha = alfaSombra; s.translate(cx + 2, cy + 1); s.scale(1, K); s.rotate(giro); s.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); s.restore(); }
    s.drawImage(pilaCv, 0, 0);
    cuenta.sprites++;
    return { cv, cx, cy };
  }
  const pasoDe = (giro, pasos = PASOS) => ((Math.round(giro / (2 * Math.PI) * pasos) % pasos) + pasos) % pasos;
  function sprite(pila, giro, op) {
    if (!cache.has(pila)) cache.set(pila, new Map());
    const m = cache.get(pila), paso = pasoDe(giro, op.pasos), clave = `${paso}|${op.K}|${op.alto}|${op.borde ? 1 : 0}|${op.sombra}|${op.pasos || PASOS}|${op.contorno || ''}`;
    if (!m.has(clave)) m.set(clave, cocina(pila, paso, op));
    return m.get(clave);
  }

  // ---- 4. pintar. op = { K (lo que aplasta la cámara), alto (lo que sube cada hoja), borde (luz de filo: apagada si no se pide), sombra (opacidad) }
  // La luz (ilumina y borde) viene APAGADA: cada juego la enciende solo si la quiere (Pepins, 21-11-2026: con luz se veía con ruido).
  function pinta(b, pila, x, y, giro, op, alfa = 1) {
    const s = sprite(pila, giro, op);
    if (alfa !== 1) b.globalAlpha = alfa;
    b.drawImage(s.cv, Math.round(x) - s.cx, Math.round(y) - s.cy);
    if (alfa !== 1) b.globalAlpha = 1;
    cuenta.llamadas++;
  }
  // la manera de siempre (una llamada por hoja), solo para comparar: tiene que salir igual que pinta() cuando no hay filo de luz
  function pintaHojaAHoja(b, pila, x, y, giro, op, alfa = 1) {
    const g = op.exacto ? giro : pasoDe(giro, op.pasos) * 2 * Math.PI / (op.pasos || PASOS);
    if (op.sombra > 0) { b.save(); b.globalAlpha = op.sombra * alfa; b.translate(x + 2, y + 1); b.scale(1, op.K); b.rotate(g); b.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); b.restore(); cuenta.llamadas++; }
    pila.hojas.forEach((h, z) => { b.save(); b.globalAlpha = alfa; b.translate(x, y - z * op.alto); b.scale(1, op.K); b.rotate(g); b.drawImage(h, -pila.an / 2, -pila.la / 2); b.restore(); cuenta.llamadas++; });
  }
  // pila que NO gira (los adornos de un juego, ya aplastados por la cámara): sombra a (dx, dy) y cada hoja `alto` más arriba. op = { alto, sombra, dx, dy }
  function pintaPlana(b, pila, x, y, op) {
    const x0 = x - (pila.an >> 1), y0 = y - (pila.la >> 1), { alto = 1, sombra = 0, dx = 3, dy = 2 } = op;
    if (sombra > 0) { b.globalAlpha = sombra; b.drawImage(pila.sombra, x0 + dx, y0 + dy); b.globalAlpha = 1; cuenta.llamadas++; }
    pila.hojas.forEach((h, z) => { b.drawImage(h, x0, y0 - z * alto); cuenta.llamadas++; });
  }
  // pila quieta (el escenario de un juego): cada hoja aplastada a K y subida `alto`, sin girar, en una sola imagen. op = { K, alto (1), contorno (color o nada) }
  // Da { cv, m } con m = el margen del contorno (0 sin él): la hoja de abajo queda en (m, m + (n - 1) * alto) del lienzo.
  function quieta(pila, op) {
    const { K, alto = 1, contorno } = op, n = pila.hojas.length, dk = Math.round(pila.la * K), m = contorno ? 1 : 0;
    const cv = lienzo(pila.an + 2 * m, (n - 1) * alto + 1 + dk + 2 * m), g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    pila.hojas.forEach((h, i) => g.drawImage(h, 0, 0, pila.an, pila.la, m, m + (n - 1 - i) * alto, pila.an, dk));
    if (contorno) contorna(cv, contorno);
    return { cv, m };
  }
  // las hojas separadas, para "ver lonchas": cada una con su marco, cada vez más arriba
  function pintaAbierta(b, pila, x, y, giro, op, sep, fuerza) {
    if (op.sombra > 0) { b.save(); b.globalAlpha = op.sombra * (1 - fuerza); b.translate(x + 2, y + 1); b.scale(1, op.K); b.rotate(giro); b.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); b.restore(); }
    pila.hojas.forEach((h, z) => {
      const yz = Math.round(y - z * op.alto * sep);
      b.save(); b.translate(x, yz); b.scale(1, op.K); b.rotate(giro);
      if (fuerza > 0.02) { b.fillStyle = `rgba(255,240,220,${0.035 * fuerza})`; b.fillRect(-pila.an / 2 - 5, -pila.la / 2 - 5, pila.an + 10, pila.la + 10); b.strokeStyle = `rgba(255,170,90,${0.75 * fuerza})`; b.lineWidth = 0.8; b.strokeRect(-pila.an / 2 - 5, -pila.la / 2 - 5, pila.an + 10, pila.la + 10); }
      b.drawImage(h, -pila.an / 2, -pila.la / 2); b.restore();
    });
  }
  // precocina todos los ángulos de una pila (para hacerlo al cargar y no en mitad de la partida)
  function precalienta(pila, op) { const pasos = op.pasos || PASOS; for (let p = 0; p < pasos; p++) sprite(pila, p * 2 * Math.PI / pasos, op); }
  const reiniciaCuenta = () => { cuenta.llamadas = 0; };
  return { PASOS, ilumina, contorna, pinta, pintaHojaAHoja, pintaPlana, quieta, pintaAbierta, precalienta, cuenta, reiniciaCuenta, sprite };
})();
if (typeof module !== 'undefined') module.exports = LONCHAS;   // en node (tests/core/lonchas.test.mjs)

;
// Fans of Island · adaptadores/fuera: el ÚNICO sitio donde Island llama a las funciones globales de core (sonido, música y volumen). El
// resto del juego pide IS.fuera.play(...), IS.fuera.musicSet(...)… y así sabemos de qué depende. Se leen al llamar, no al cargar. Los
// textos siguen con tr('…') en cada pantalla: herramientas/idioma.py busca esas llamadas por su nombre para comprobar las traducciones.
'use strict';
IS.fuera = Object.freeze({
  play: nombre => play(nombre),
  audioInit: () => audioInit(),
  musicSet: nombre => musicSet(nombre),
  aplicaVolumen: () => applyVolume(),
});

;
// Fans of Island · adaptadores/guardado: la partida guardada (SAVE): por ahora solo el silencio, que core sube a la nube (cuenta.js).
// Core pide por su nombre SAVE y los cuatro ganchos del motor de sonido (core/js/sistema/sonido.js): son las únicas globales propias del
// juego, además de IS y AJUSTES. Lo demás cuelga de IS.Guardado: silenciado(), alternaSilencio() y guarda().
'use strict';
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  return (s && typeof s === 'object') ? Object.assign({ v: 1, muted: false }, s) : { v: 1, muted: false };
})();
// lo que pide el motor de sonido de core
function sonidoApagado() { return !!SAVE.muted; }
function volGeneral() { return SAVE.muted ? 0 : 0.8; }
function volMusica() { return 0.6; }
function musicUpdate() { /* la canción la elige el arranque (principal.js) al empezar y al acabar */ }
{
  function guarda() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: se juega igual */ }
    if (typeof CUENTA !== 'undefined') CUENTA.cambio();
  }
  const silenciado = () => !!SAVE.muted;
  const alternaSilencio = () => { SAVE.muted = !SAVE.muted; guarda(); };
  IS.Guardado = Object.freeze({ silenciado, alternaSilencio, guarda });
}

;
// Fans of Island · adaptadores/lonchas: las piezas comunes de la técnica de lonchas apiladas (skill /lonchear, camino A: todo pintado
// por código). IS.Lonchas: pila() hace una imagen por altura; girada() las apila giradas (personajes) y quieta() sin girar (escenario), las dos con LONCHAS de core
// (ADR 256) y las opciones de Island: K 0,34, 64 ángulos y el contorno oscuro BORDE. Los utensilios de pintar píxeles (plano, mezcla...) son de Island.
// IS.TAREAS es la lista de piezas que se fabrican de una en una al cargar (cada tarea recibe el nivel), para no congelar el móvil.
'use strict';
{
const K = 0.34, ANG = 64, BORDE = '#2a1830';   // K = cuánto se ve el suelo desde arriba (bajo = cámara casi de lado); ANG = ángulos guardados
const dentro = (dx, dy, dz, rx, ry, rz) => (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 <= 1;
const mezcla = (a, b, t) => a + (b - a) * t;
function dist2Seg(px, py, pz, a, b) {
  const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2];
  let t = ((px - a[0]) * vx + (py - a[1]) * vy + (pz - a[2]) * vz) / (vx * vx + vy * vy + vz * vz);
  t = Math.max(0, Math.min(1, t));
  const qx = a[0] + vx * t - px, qy = a[1] + vy * t - py, qz = a[2] + vz * t - pz;
  return qx * qx + qy * qy + qz * qz;
}
const RGB = new Map();
function rgb(h) {
  let v = RGB.get(h);
  if (!v) { v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; RGB.set(h, v); }
  return v;
}
function pinta(w, h, fn) {   // un lienzo w x h pintado píxel a píxel: fn(x, y) da el color o null
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const col = fn(x, y); if (!col) continue;
    const v = rgb(col), i = (y * w + x) * 4;
    d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return c;
}
// Una pila de lonchas: una imagen por altura (z). fn(z, x, y) da el color o null.
function pila(an, fo, al, fn) {
  const hojas = [];
  for (let z = 0; z < al; z++) hojas.push(pinta(an, fo, (x, y) => fn(z, x, y)));
  return { hojas, an, fo, la: fo, al };   // la = el fondo, que es como LONCHAS llama a la medida de la hoja
}
const CAMARA = { K, alto: 1, sombra: 0, pasos: ANG, contorno: BORDE };   // la cámara de Island para LONCHAS
const contorno = c => LONCHAS.contorna(c, BORDE);   // raya oscura de un píxel alrededor de lo pintado
// Pila girada (personajes y objetos sueltos): una imagen por ángulo, con contorno, guardada por LONCHAS. suelo = la fila donde apoya la hoja de abajo
function girada(p, giro) {
  const s = LONCHAS.sprite(p, giro, CAMARA);
  return { c: s.cv, suelo: s.cy };
}
// Pila quieta (el escenario): sin girar, cada loncha aplastada a K y subida 1 píxel
function quieta(p, borde) {
  const r = LONCHAS.quieta(p, { K, alto: 1, contorno: borde ? BORDE : null });
  return { c: r.cv, m: r.m, al: p.al, fo: p.fo };
}
IS.TAREAS = [];
IS.Lonchas = Object.freeze({ K, ANG, BORDE, dentro, mezcla, dist2Seg, plano: pinta, pila, girada, quieta, contorno });   // plano(w, h, fn): dibujo plano (fondos), fn(x, y)
}

;
// Fans of Island · adaptadores/arte-crazybunny: CRAZYBUNNY en lonchas hechas por Yoshi (tarea #306): la tira img/crazybunny-lonchas.png (modelo 3D de Trellis2
// cortado en 96 lonchas con lonchas_cortar y retocado con herramientas/lonchas/retocar.py). Las posturas no son dibujos aparte:
// se estira al saltar y se aplasta al aterrizar escalando las lonchas. Desde la 0.4.2 (Pepins, ADR 196) el dibujo mide lo mismo que el golpe: C_H.
'use strict';
{
const { TAREAS } = IS;
const C_H = 66;   // alto con el que chocan enemigos, cocos y zanahorias (el de la 0.4.0) y alto del dibujo en reposo
const PILAS_C = {};
(() => {
  const TIRA = { src: 'img/crazybunny-lonchas.png', ancho: 44, fondo: 47, alto: 96 };
  const POSES = {   // sx = ancho, sz = alto (1 = como el modelo)
    reposo: { sx: 1, sz: 1 }, paso1: { sx: 1.02, sz: 0.97 }, paso2: { sx: 0.99, sz: 1.01 }, salto: { sx: 0.94, sz: 1.06 },
    cae: { sx: 0.97, sz: 1.03 }, flota: { sx: 1.03, sz: 0.98 }, aterriza: { sx: 1.12, sz: 0.84 }, herido: { sx: 1, sz: 0.95 },
  };
  const img = new Image();
  let fallo = null;
  img.onerror = () => { fallo = new Error('Island: no carga ' + TIRA.src); };
  img.src = typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(TIRA.src) : TIRA.src;   // con su huella o su ?v= (NUCLEO.ruta, ADR 276); en los tests, sin core, tal cual
  function hoja(z, an, fo, ancho) {   // la loncha z de la tira, escalada a an x fo
    const c = document.createElement('canvas'); c.width = an; c.height = fo;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(img, z * ancho, 0, ancho, TIRA.fondo, 0, 0, an, fo);
    return c;
  }
  function postura(p) {   // la pila de una postura: cada loncha nueva toma la del modelo a su altura
    const e = C_H / TIRA.alto;   // la tira de 96 lonchas, encogida al alto del golpe
    const an = Math.round(TIRA.ancho * p.sx * e), fo = Math.round(TIRA.fondo * p.sx * e), al = Math.round(TIRA.alto * p.sz * e), hojas = [];
    for (let z = 0; z < al; z++) hojas.push(hoja(Math.min(TIRA.alto - 1, Math.floor((z + 0.5) / (p.sz * e))), an, fo, TIRA.ancho));
    return { hojas, an, fo, la: fo, al };
  }
  function fabrica() {   // tarea de carga: si la imagen aún no ha llegado, vuelve a la cola
    if (fallo) throw fallo;
    if (!img.complete || !img.naturalWidth) { TAREAS.unshift(fabrica); return; }
    for (const n in POSES) PILAS_C[n] = postura(POSES[n]);
  }
  TAREAS.push(fabrica);
})();
IS.arte.C_H = C_H; IS.arte.PILAS_C = PILAS_C;
}

;
// Fans of Island · adaptadores/arte-personajes: ARTE DE LOS PERSONAJES en lonchas por código: Brotito, el pez gordito que escupe,
// la gota, la zanahoria y la bandera (CrazyBunny viene de Yoshi: arte-crazybunny.js). Cada uno es una función (z, x, y) → color; las pilas se fabrican en TAREAS al cargar.
'use strict';
{
const { TAREAS, ruido } = IS;
const { dentro, mezcla, dist2Seg, pila } = IS.Lonchas;
// ================= Brotito (enemigo): bola turquesa con cuernitos coral y un brote =================
const BROTO = (() => {
  const W = 40, D = 40, H = 38, cx = 19.5, cy = 19.5, SUELO_CUERPO = 4;
  const P = { cuerpoClaro: '#7fe6d4', cuerpo: '#35b3a3', cuerpoOscuro: '#1f7a74', tripa: '#fff1cf', tripaOscura: '#e8cf9c',
    ojo: '#1b1626', brillo: '#ffffff', boca: '#5a2233', cuerno: '#ff8f6b', cuernoPunta: '#c9503a',
    hoja: '#8fdc4a', hojaOscura: '#4f9e2a', tallo: '#5aa832', pie: '#245c7a', pieClaro: '#3a7fa3' };
  const tono = (dz, claro, medio, oscuro) => dz > 5 ? claro : (dz < -5 ? oscuro : medio);
  const POSTURAS = {
    reposo:   { sx: 1.00, sz: 1.00, a: 0.0 }, agachado: { sx: 1.12, sz: 0.82, a: 0.0 }, despegue: { sx: 0.92, sz: 1.12, a: 0.6 },
    arriba:   { sx: 1.00, sz: 1.04, a: 1.0 }, cayendo:  { sx: 0.97, sz: 1.06, a: 0.5 }, aterriza: { sx: 1.15, sz: 0.80, a: 0.1 },
  };
  function cuernos(pose, zc) {
    return (z, x, y) => {
      const base = zc + 8 * pose.sz, alto = 7;
      if (z < base || z > base + alto) return null;
      const r = 3.2 * (1 - (z - base) / alto) + 0.8;
      for (const lado of [-1, 1]) {
        const dx = x - (cx + lado * 6.5 * pose.sx), dy = y - (cy - 1);
        if (dx * dx + dy * dy <= r * r) return z > base + alto - 3 ? P.cuernoPunta : P.cuerno;
      }
      return null;
    };
  }
  function brote(pose, zc) {
    return (z, x, y) => {
      const arranque = Math.round(zc + 10 * pose.sz), copa = arranque + 4;
      const dxT = x - cx, dyT = y - (cy + 1);
      if (z >= arranque && z <= copa && dxT * dxT + dyT * dyT <= 1.3) return P.tallo;
      if (z >= copa - 0.5 && z < copa + 1.5) {
        for (const lado of [-1, 1]) {
          const dx = x - (cx + lado * 3.6), dy = y - (cy + 1);
          if ((dx / 4) ** 2 + (dy / 2.2) ** 2 <= 1) return z >= copa + 0.5 ? P.hoja : P.hojaOscura;
        }
      }
      return null;
    };
  }
  function pies(pose) {
    return (z, x, y) => {
      for (const lado of [-1, 1]) if (dentro(x - (cx + lado * 6.5 * pose.sx), y - (cy + 5), z - 2, 4.2, 5.2, 2.8)) return z >= 3 ? P.pieClaro : P.pie;
      return null;
    };
  }
  function brazos(pose, rx, rz, zc) {
    return (z, x, y) => {
      for (const lado of [-1, 1]) {
        const hombro = [cx + lado * (rx - 3), cy + 3, zc + 1];
        const mano = [cx + lado * mezcla(rx + 1.5, rx + 0.5, pose.a), cy + mezcla(3, 4, pose.a), mezcla(zc - 5, zc + rz + 2, pose.a)];
        if (dist2Seg(x, y, z, hombro, mano) <= 2.6 * 2.6) return tono(z - zc + 4, P.cuerpoClaro, P.cuerpo, P.cuerpoOscuro);
      }
      return null;
    };
  }
  function cara(pose, dx, dy, dz) {
    if (dy < 7 * pose.sx) return null;
    const ez0 = Math.round(dz / pose.sz);
    for (const lado of [-1, 1]) {
      const ex = dx - lado * 5.5 * pose.sx, ez = ez0 - 3;
      if (ex * ex + ez * ez <= 7.5) return (ez === 1 && Math.abs(ex + 1.5) < 0.6) ? P.brillo : P.ojo;
    }
    if (ez0 === -1 && Math.abs(dx) <= 1.5) return P.boca;
    return null;
  }
  function cuerpo(pose, rx, ry, rz, zc) {
    return (z, x, y) => {
      const dx = x - cx, dy = y - cy, dz = z - zc;
      if (!dentro(dx, dy, dz, rx, ry, rz)) return null;
      const c = cara(pose, dx, dy, dz);
      if (c) return c;
      if (dy > 5 && (dx / (8.5 * pose.sx)) ** 2 + ((dz / pose.sz + 3) / 6.5) ** 2 <= 1) return dz < -5 ? P.tripaOscura : P.tripa;
      return tono(dz / pose.sz, P.cuerpoClaro, P.cuerpo, P.cuerpoOscuro);
    };
  }
  function modelo(pose) {
    const rx = 15.5 * pose.sx, ry = 14.5 * pose.sx, rz = 11 * pose.sz, zc = SUELO_CUERPO + rz;
    const cola = (z, x, y) => dentro(x - cx, y - (cy - ry - 0.5), z - (zc - 4 * pose.sz), 3.6, 3.6, 3.2)
      ? (z > zc - 4 * pose.sz ? P.cuerpoClaro : P.cuerpo) : null;
    const PIEZAS = [cuernos(pose, zc), brote(pose, zc), brazos(pose, rx, rz, zc), cuerpo(pose, rx, ry, rz, zc), cola, pies(pose)];
    return (z, x, y) => {
      for (const f of PIEZAS) { const c = f(z, x + 0.5, y + 0.5); if (c) return c; }
      return null;
    };
  }
  return { modelo, POSTURAS, W, D, H };
})();
const EB = 0.85, B_H = Math.round(BROTO.H * EB);
// la pila de lonchas de Brotito para cualquier postura { sx, sz, a } (el juego usa solo las seis de POSTURAS) y a cualquier tamaño
// (e = píxeles por unidad del dibujo; el del juego es EB)
function pilaBrotito(pose, e = EB) {
  const m = BROTO.modelo(pose);
  return pila(Math.round(BROTO.W * e), Math.round(BROTO.D * e), Math.round(BROTO.H * e), (z, x, y) => m((z + 0.5) / e - 0.5, (x + 0.5) / e - 0.5, (y + 0.5) / e - 0.5));
}
const PILAS_B = {};
for (const n in BROTO.POSTURAS) TAREAS.push(() => { PILAS_B[n] = pilaBrotito(BROTO.POSTURAS[n]); });

// ================= Zanahoria y bandera =================
const PILA_ZANA = pila(16, 16, 24, (z, x, y) => {
  const dx = x + 0.5 - 8, dy = y + 0.5 - 8;
  if (z < 16) {
    const r = 1 + z * 0.42; if (dx * dx + dy * dy > r * r) return null;
    if (z > 12) return '#ffa63d';
    if (z % 4 === 1) return '#d2501a';
    return (dx < -r * 0.4) ? '#ffa63d' : '#f47c20';
  }
  for (const a of [0, 2.1, 4.2]) {
    const lx = Math.cos(a) * (z - 15) * 0.7, ly = Math.sin(a) * (z - 15) * 0.7;
    if ((dx - lx) ** 2 + (dy - ly) ** 2 <= 2.4) return z > 20 ? '#8cdc64' : '#52b846';
  }
  return null;
});
const PILA_BANDERA = pila(28, 12, 70, (z, x, y) => {
  const px = x + 0.5 - 5, py = y + 0.5 - 6;
  if (px * px + py * py <= 2.6) return z > 66 ? '#f9c531' : (px < 0 ? '#a0683a' : '#d8a070');
  if (z >= 45 && z <= 63 && x >= 7 && x <= 26) {
    const ola = Math.sin(x * 0.45) * 1.6;
    if (Math.abs(py - ola) <= 0.9) return ((x >> 2) + (z >> 2)) % 2 ? '#f04b53' : '#fff6e0';
  }
  return null;
});

// ================= Pez gordito: se asoma del agua y escupe =================
const PEZ_P = { claro: '#ffb38a', base: '#ff7a59', oscuro: '#c84a3a', tripa: '#fff1cf', tripaO: '#f2d6a0',
  aleta: '#ffd23f', aletaO: '#e09a1a', ojo: '#1b1626', brillo: '#ffffff', boca: '#5a1530', labio: '#ff9fb0', labioO: '#e8788f', mancha: '#ffd6c2' };
const POSE_PEZ = { cerrada: { boca: 0, s: 1, aleta: 0 }, abierta: { boca: 1, s: 1.1, aleta: 1 }, golpe: { boca: 0.4, s: 0.9, aleta: -1 } };
const PEZ_C = { cx: 18, cy: 21, zc: 14 };
function pezOjos(s) {
  const { cx, cy, zc } = PEZ_C;
  return (z, x, y) => {
    for (const l of [-1, 1]) {
      const dx = x - (cx + l * 7 * s), dy = y - (cy + 8), dz = z - (zc + 5);
      if (dx * dx + dy * dy + dz * dz > 3.7 * 3.7) continue;
      if (dy > 1.6 && Math.abs(dz) < 1.9 && Math.abs(dx) < 2.2) return (dz > 0.7 && dx * l > 0.3) ? PEZ_P.brillo : PEZ_P.ojo;
      return PEZ_P.brillo;
    }
    return null;
  };
}
function pezLabios(pose) {
  const { cx, cy, zc } = PEZ_C;
  return (z, x, y) => {
    if (!dentro(x - cx, y - (cy + 13.5), z - (zc - 1), 4.6 * pose.s, 3, 3.6)) return null;
    if (pose.boca > 0 && dentro(x - cx, y - (cy + 15), z - (zc - 1), 2.8 * pose.boca, 3, 2.2 * pose.boca)) return PEZ_P.boca;
    return z > zc - 1 ? PEZ_P.labio : PEZ_P.labioO;
  };
}
function pezAletas(pose) {
  const { cx, cy, zc } = PEZ_C;
  return (z, x, y) => {
    for (const l of [-1, 1]) if (dentro(x - (cx + l * 13 * pose.s), y - (cy + 1), z - (zc - 4 + pose.aleta * 2), 3.2, 4.5, 1.7)) return z > zc - 4 + pose.aleta * 2 ? PEZ_P.aleta : PEZ_P.aletaO;
    return null;
  };
}
function pezDorsal(s) {
  const { cx, cy, zc } = PEZ_C;
  return (z, x, y) => {
    const dy = y - cy; if (Math.abs(x - cx) > 1.5 || dy < -7 || dy > 5) return null;
    const b = zc + 9 * s, h = 6 - (dy + 7) * 0.35;
    if (z < b || z > b + h) return null;
    return z > b + h - 1.2 ? PEZ_P.aletaO : PEZ_P.aleta;
  };
}
function pezCola(z, x, y) {
  const { cx, cy, zc } = PEZ_C;
  const dy = y - cy; if (dy > -11 || dy < -20 || Math.abs(x - cx) > 1.7) return null;
  const u = -dy - 11, med = 2 + u * 0.95, dz = Math.abs(z - zc);
  if (dz > med || (u > 6 && dz < u * 0.35 - 1.5)) return null;
  return dz > med - 1.5 ? PEZ_P.aletaO : PEZ_P.aleta;
}
function pezCuerpo(s) {
  const { cx, cy, zc } = PEZ_C;
  return (z, x, y) => {
    const dx = x - cx, dy = y - cy, dz = z - zc;
    if (!dentro(dx, dy, dz, 12 * s, 13.5, 11 * s)) return null;
    if (dy > -3 && dz < -3) return dz < -7 ? PEZ_P.tripaO : PEZ_P.tripa;
    if (dz > 2 && ruido(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3)) < 0.13) return PEZ_P.mancha;
    return dz > 5 ? PEZ_P.claro : (dz < -4 ? PEZ_P.oscuro : PEZ_P.base);
  };
}
function pez(pose) {
  const piezas = [pezOjos(pose.s), pezLabios(pose), pezAletas(pose), pezDorsal(pose.s), pezCola, pezCuerpo(pose.s)];
  return (z, x, y) => { for (const f of piezas) { const c = f(z + 0.5, x + 0.5, y + 0.5); if (c) return c; } return null; };
}
const PILAS_PEZ = {};
for (const n in POSE_PEZ) TAREAS.push(() => { PILAS_PEZ[n] = pila(36, 40, 31, pez(POSE_PEZ[n])); });
const PILA_GOTA = pila(10, 10, 8, (z, x, y) => {
  const dx = x + 0.5 - 5, dy = y + 0.5 - 5, dz = z + 0.5 - 4;
  if (!dentro(dx, dy, dz, 4.6, 4.6, 3.6)) return null;
  return (dz > 1.2 && dx < -0.5) ? '#ffffff' : (dz > -0.5 ? '#9fdcf5' : '#3f9fdc');
});
Object.assign(IS.arte, { B_H, EB, BROTO_POSTURAS: BROTO.POSTURAS, PILAS_B, pilaBrotito, PILA_ZANA, PILA_BANDERA, PILAS_PEZ, PILA_GOTA });
}

;
// Fans of Island · adaptadores/arte-bichos: ARTE DE LOS BICHOS en lonchas: la gaviota que tira cocos, el coco, el cangrejo que anda de lado y la MechaVaca
// (una vaca en un mecha rosa con botas cohete) que vuela al fondo de vez en cuando. Cuelgan de IS.arte.
'use strict';
{
const { TAREAS, ruido } = IS;
const { dentro, dist2Seg, pila } = IS.Lonchas;
// ================= Gaviota y coco =================
const POSE_GAV = { arriba: { a: 1 }, medio: { a: 0.2 }, abajo: { a: -0.8 } };
const GAV_C = { cx: 29, cy: 15 };
function puntaAla(t, y, yb) {   // la punta negra del ala, con su rayita blanca
  return (t > 0.86 && y > yb + 1.5 && y < yb + 3) ? '#ffffff' : '#2a2f3a';
}
function gaviotaAlas(pose) {
  const { cx, cy } = GAV_C;
  return (z, x, y) => {
    const dx = Math.abs(x - cx); if (dx < 3.5 || dx > 28) return null;
    const t = (dx - 3.5) / 24.5, zw = 11 + t * pose.a * 9;
    if (Math.abs(z - zw) > 1.3) return null;
    const yf = cy + 5 - t * 5, yb = cy - 6 + t * 3;
    if (y < yb || y > yf) return null;
    if (t > 0.78) return puntaAla(t, y, yb);
    if (y > yf - 1.6) return '#ffffff';
    return z > zw ? '#aab6c4' : '#7d8a9c';
  };
}
function gaviotaCola(z, x, y) {
  const { cx, cy } = GAV_C;
  if (y < cy - 15 || y > cy - 7 || Math.abs(z - 11.5) > 1.2) return null;
  if (Math.abs(x - cx) > 2 + (cy - 7 - y) * 0.45) return null;
  return y < cy - 13 ? '#2a2f3a' : '#e6edf3';
}
function gaviota(pose) {
  const { cx, cy } = GAV_C;
  const pico = (z, x, y) => dist2Seg(x, y, z, [cx, cy + 13, 13], [cx, cy + 17.5, 12]) <= 1.6 ? (y > cy + 16.3 ? '#ff8a2a' : '#ffc531') : null;
  const ojos = (z, x, y) => { for (const l of [-1, 1]) if (dentro(x - (cx + l * 3.1), y - (cy + 11.5), z - 14.3, 1.25, 1.25, 1.25)) return '#2a1830'; return null; };
  const cabeza = (z, x, y) => dentro(x - cx, y - (cy + 10), z - 13, 4.3, 4.6, 4.2) ? (z > 14 ? '#ffffff' : '#eef3f7') : null;
  const cuerpo = (z, x, y) => dentro(x - cx, y - (cy + 1), z - 11, 5, 10, 4.8) ? (z < 9 ? '#d9e2ea' : '#ffffff') : null;
  const patas = (z, x, y) => { for (const l of [-1, 1]) if (dentro(x - (cx + l * 1.8), y - (cy - 6), z - 6.2, 1.2, 2.3, 1.1)) return '#ff8a2a'; return null; };
  const piezas = [pico, ojos, cabeza, gaviotaAlas(pose), gaviotaCola, cuerpo, patas];
  return (z, x, y) => { for (const f of piezas) { const c = f(z + 0.5, x + 0.5, y + 0.5); if (c) return c; } return null; };
}
const PILAS_GAV = {};
for (const n in POSE_GAV) TAREAS.push(() => { PILAS_GAV[n] = pila(58, 34, 24, gaviota(POSE_GAV[n])); });
function cocoCara(dx, dy, dz) {
  if (!(dy > 3 && dz > 0.5 && dz < 3.2)) return false;
  return (Math.abs(dx - 1.8) < 1 && dz > 1.8) || (Math.abs(dx + 1.8) < 1 && dz > 1.8) || (Math.abs(dx) < 1 && dz < 1.8);
}
const PILA_COCO = pila(14, 14, 10, (z, x, y) => {
  const dx = x + 0.5 - 7, dy = y + 0.5 - 7, dz = z + 0.5 - 5;
  if (!dentro(dx, dy, dz, 6.6, 6.6, 4.8)) return null;
  if (cocoCara(dx, dy, dz)) return '#2a1830';
  if (ruido(x, y, z) < 0.22) return '#5e3a1e';
  return dz > 2 ? '#b77c45' : (dz > -2 ? '#8a5a32' : '#6b4428');
});

// ================= Cangrejo: camina de lado, mirando a la cámara =================
const POSE_CANG = { paso1: { paso: 1, pinza: 0 }, paso2: { paso: -1, pinza: 1 } };
const CANG_C = { cx: 18, cy: 13 };
function cangrejoOjos(z, x, y) {
  const { cx, cy } = CANG_C;
  for (const l of [-1, 1]) {
    if (dentro(x - (cx + l * 4), y - (cy + 4.5), z - 17.5, 2.1, 2.1, 2.1)) return (y > cy + 5.6 && Math.abs(z - 17.4) < 1.1 && Math.abs(x - (cx + l * 4)) < 1.2) ? '#2a1830' : '#ffffff';
    if (dist2Seg(x, y, z, [cx + l * 3.5, cy + 3, 10], [cx + l * 4, cy + 4.3, 16]) <= 0.9) return '#d23a2a';
  }
  return null;
}
function cangrejoPinzas(pose) {
  const { cx, cy } = CANG_C;
  return (z, x, y) => {
    for (const l of [-1, 1]) {
      const pcx = cx + l * 13.5, pcy = cy + 7, pcz = 8 + pose.pinza * 2;
      if (dentro(x - pcx, y - pcy, z - pcz, 4.6, 4.2, 3.8)) {
        if (y > pcy + 0.8 && Math.abs(z - pcz) < (pose.pinza ? 1.5 : 0.45)) return null;
        return z > pcz + 1.2 ? '#ff8a6a' : (z < pcz - 1.5 ? '#c83a2a' : '#ff5a4a');
      }
      if (dist2Seg(x, y, z, [cx + l * 8, cy + 3, 7], [cx + l * 12, cy + 6, 8]) <= 3.2) return '#ff5a4a';
    }
    return null;
  };
}
function cangrejoVientre(dx, dy, dz) {   // la boca y la tripa clara de abajo
  if (dy > 7.2 && Math.abs(dx) < 2 && Math.abs(dz + 1) < 0.7) return '#5a1530';
  return (dy > 5 && dz < -0.5) ? '#ffd0a8' : null;
}
function cangrejoCuerpo(z, x, y) {
  const { cx, cy } = CANG_C;
  const dx = x - cx, dy = y - cy, dz = z - 8.5;
  if (!dentro(dx, dy, dz, 11, 8, 5.6)) return null;
  const vientre = cangrejoVientre(dx, dy, dz); if (vientre) return vientre;
  if (dz > 2.6 && ruido(x >> 1, y >> 1, 91) < 0.15) return '#ffb3a0';
  return dz > 2 ? '#ff8a6a' : (dz < -2.5 ? '#c83a2a' : '#ff5a4a');
}
function cangrejoPatas(pose) {
  const { cx, cy } = CANG_C;
  return (z, x, y) => {
    for (const l of [-1, 1]) for (let k = 0; k < 3; k++) {
      const m = ((k + (l > 0 ? 1 : 0)) % 2 ? 1 : -1) * pose.paso * 1.6;
      if (dist2Seg(x, y, z, [cx + l * 9, cy - 3 + k * 3, 7], [cx + l * 15.5, cy - 4 + k * 3.5 + m, 0.6]) <= 1.3) return '#c83a2a';
    }
    return null;
  };
}
function cangrejo(pose) {
  const piezas = [cangrejoOjos, cangrejoPinzas(pose), cangrejoCuerpo, cangrejoPatas(pose)];
  return (z, x, y) => { for (const f of piezas) { const c = f(z + 0.5, x + 0.5, y + 0.5); if (c) return c; } return null; };
}
const PILAS_CANG = {};
for (const n in POSE_CANG) TAREAS.push(() => { PILAS_CANG[n] = pila(36, 26, 21, cangrejo(POSE_CANG[n])); });

// ================= MechaVaca =================
const MV = { cx: 20, cy: 16, rosa: '#ff7eb6', rosaL: '#ffb0d4', rosaO: '#d2508a', gris: '#8c95a6', grisO: '#5b6474', crema: '#fff1cf', luz: '#ffe56e' };
function mvFuego(llama) {
  return (z, x, y) => {
    if (z > 8) return null;
    for (const l of [-1, 1]) {
      const largo = llama ? 9 : 6, t = (8.5 - z) / largo; if (t > 1) continue;
      const r = 3.2 * (1 - t) + 0.4, d = Math.hypot(x - (MV.cx + l * 6), y - MV.cy);
      if (d <= r) return d < r * 0.4 ? '#fff6a0' : (d < r * 0.75 ? '#ffc531' : '#ff6a2a');
    }
    return null;
  };
}
function mvBrazos(z, x, y) {
  const { cx, cy } = MV;
  for (const l of [-1, 1]) {
    if (dentro(x - (cx + l * 15), y - (cy + 5), z - 18, 3.6, 3.6, 3.6)) return z > 19 ? MV.gris : MV.grisO;
    if (dentro(x - (cx + l * 12), y - cy, z - 27, 3.4, 3.4, 3.4)) return MV.gris;
    if (dist2Seg(x, y, z, [cx + l * 12, cy, 27], [cx + l * 15, cy + 5, 18]) <= 7.8) return z > 24 ? MV.rosaL : MV.rosa;
  }
  return null;
}
function mvCaraVaca(dx, dy, dz) {
  if (dy > 3.4 && dz < -0.4) return (dz < -1.4 && dz > -2.8 && Math.abs(Math.abs(dx) - 1.6) < 0.7) ? '#c84a7a' : '#ffb3cf';
  if (dy > 3 && dz > 0.7 && dz < 2.5 && Math.abs(Math.abs(dx) - 2.4) < 0.9) return '#2a1830';
  return null;
}
function mvVaca(z, x, y) {
  const { cx, cy } = MV;
  const dx = x - cx, dy = y - (cy + 2), dz = z - 38;
  for (const l of [-1, 1]) {
    if (dist2Seg(x, y, z, [cx + l * 3.6, cy + 1, 41.5], [cx + l * 6.8, cy + 1, 45]) <= 1.7) return '#f6e8cc';
    if (dentro(x - (cx + l * 7), y - (cy + 1.5), z - 39.5, 2.6, 1.5, 1.3)) return y > cy + 2.2 ? '#ffb3cf' : '#ffffff';
  }
  if (!dentro(dx, dy, dz, 6, 5.6, 5.2)) return null;
  const cara = mvCaraVaca(dx, dy, dz); if (cara) return cara;
  if (ruido(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3)) < 0.3) return '#2a1830';
  return dz > 2 ? '#ffffff' : '#eef3f7';
}
function mvEscotilla(z, x, y) {
  if (z < 30 || z > 33) return null;
  const r = Math.hypot(x - MV.cx, y - (MV.cy + 1));
  return (r > 5.4 && r < 8.6) ? (z > 32 ? MV.gris : MV.grisO) : null;
}
function mvCuerpo(z, x, y) {
  const dx = x - MV.cx, dy = y - MV.cy, dz = z - 24;
  if (!dentro(dx, dy, dz, 12, 10, 9)) return null;
  if (dy > 7 && Math.abs(dx) < 4.5 && dz > -5 && dz < 3) return (dx * dx + (dz + 1) ** 2 < 2.3) ? MV.luz : MV.crema;
  return dz > 4 ? MV.rosaL : (dz < -4 ? MV.rosaO : MV.rosa);
}
const mvBotas = (z, x, y) => { for (const l of [-1, 1]) if (dentro(x - (MV.cx + l * 6), y - MV.cy, z - 11, 4, 4.6, 3)) return z > 11.5 ? MV.gris : MV.grisO; return null; };
const mvPiernas = (z, x, y) => { for (const l of [-1, 1]) if (z > 13 && z < 18 && (x - (MV.cx + l * 6)) ** 2 + (y - MV.cy) ** 2 < 6.5) return MV.rosaO; return null; };
function mechavaca(llama) {
  const piezas = [mvVaca, mvEscotilla, mvBrazos, mvCuerpo, mvPiernas, mvBotas, mvFuego(llama)], E = 1.05;
  return (z, x, y) => { const zz = (z + 0.5) / E, xx = (x + 0.5) / E, yy = (y + 0.5) / E; for (const f of piezas) { const c = f(zz, xx, yy); if (c) return c; } return null; };
}
const PILAS_MV = [];
TAREAS.push(() => { PILAS_MV[0] = pila(42, 34, 49, mechavaca(0)); });
TAREAS.push(() => { PILAS_MV[1] = pila(42, 34, 49, mechavaca(1)); });
Object.assign(IS.arte, { PILAS_GAV, PILA_COCO, PILAS_CANG, PILAS_MV });
}

;
// Fans of Island · adaptadores/arte-isla: ARTE DEL TERRENO en lonchas: los bloques (hierba, arena, base mojada, roca, caja), los puentes y
// las islas flotantes. Todo va a IS.arte.PIEZA; la caché de cada plataforma, a IS.arte.PLAT (un Map: el nivel no guarda dibujos).
// La vegetación y los detalles están en arte-vegetacion.js y las olas en arte-olas.js.
'use strict';
{
const { ruido } = IS;
const { T, D } = IS.MEDIDAS;
const { pila, quieta } = IS.Lonchas;
const FLORES = ['#ff6f91', '#ffd23f', '#ffffff', '#ff9a3c'];
const PIEZA = {}, PLAT = new Map();   // PLAT: plataforma del nivel → su dibujo
function arena(x, z, v) {       // la cara de arena: franjas, conchas y piedrecitas
  const n = ruido(x + v * 57, z, 11);
  if (n < 0.012) return '#fff3dc';
  if (n < 0.03) return '#c98a5a';
  if (z % 8 === 0 && ruido(x >> 2, z, v + 3) < 0.7) return '#d9a55a';
  return (z >> 3) % 2 ? '#f2c879' : '#ecbd6a';
}
function hierbaArriba(x, y, v) {
  if (ruido(x >> 1, Math.floor(y / 3), 7 + v) < 0.05) return FLORES[Math.floor(ruido(x >> 1, Math.floor(y / 3), 9 + v) * 4)];
  const n = ruido(x, y, 3 + v);
  return n < 0.15 ? '#8cdc64' : (n < 0.6 ? '#5cc04e' : '#52b846');
}
function pilaHierba(v) {        // bloque de arriba de la isla: hierba con flores y borde que gotea
  return pila(T, D, T, (z, x, y) => {
    if (z === T - 1) return hierbaArriba(x, y, v);
    const labio = 3 + Math.floor(ruido(x, 0, 5 + v) * 3) + (ruido(x >> 2, 0, 6 + v) < 0.3 ? 3 : 0);
    const prof = T - 1 - z;
    if (prof <= labio) return prof === 1 ? '#52b846' : (prof === labio ? '#1f6e2e' : '#2c8a38');
    return arena(x, z, v);
  });
}
const pilaArena = v => pila(T, D, T, (z, x) => arena(x, z, v));
function pilaBase() {           // lo que queda bajo el agua: arena mojada y algas
  return pila(T, D, T, (z, x) => {
    if (z < 12 && ruido(x, z, 31) < 0.18) return '#3f8f6a';
    if (ruido(x, z, 33) < 0.04) return '#8a5a3a';
    return (z >> 3) % 2 ? '#c9955a' : '#b98450';
  });
}
const GRIETAS = [[10, 10, 11, 24], [11, 21, 17, 17], [22, 22, 5, 16], [3, 9, 8, 8]];   // [x0, x1, z0, z1] de cada raya oscura de la roca
const grietaRoca = (x, z) => GRIETAS.some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
function rocaRecortada(x, y, z) {   // fuera del bloque: los bordes de arriba y abajo y las esquinas redondeadas
  if (y < 6 || y > D - 5) return true;
  const ex = Math.min(x, T - 1 - x), ez = Math.min(z, T - 1 - z);
  return ex < 4 && ez < 4 && (4 - ex) ** 2 + (4 - ez) ** 2 > 16;
}
function colorRoca(x, y, z) {
  if (z >= T - 2) return ruido(x >> 1, y >> 1, 21) < 0.4 ? (z === T - 1 ? '#6fcf5a' : '#4fae45') : '#e3b98a';
  if (grietaRoca(x, z)) return '#6b4630';
  if (x < 3 || z > T - 5) return '#e3b98a';
  if (x > T - 4 || z < 4) return '#8a5c3c';
  return ruido(x, z, 23) < 0.12 ? '#b98b62' : '#c99a6e';
}
function pilaRoca() {
  return pila(T, D, T, (z, x, y) => (rocaRecortada(x, y, z) ? null : colorRoca(x, y, z)));
}
const cajaFuera = (x, y, z) => y < 12 || y > D - 9 || x < 1 || x > T - 2 || z > T - 2;
const tapaCaja = (x, y) => ((x % 7 === 0) ? '#a0683a' : (ruido(x, y, 41) < 0.1 ? '#d8a070' : '#e0aa78'));
function marcoCaja(x, z) {   // el borde de madera, con sus clavos en las esquinas; null en el centro
  if (!(x <= 3 || x >= T - 4 || z <= 2 || z >= T - 5)) return null;
  return ((x === 2 || x === T - 3) && (z === 1 || z === T - 4)) ? '#5e3a1e' : '#9a6236';
}
function colorCaja(x, y, z) {
  if (z === T - 2) return tapaCaja(x, y);
  const marco = marcoCaja(x, z); if (marco) return marco;
  if (Math.abs((x - 4) - (z - 3)) < 1.6) return '#c48a52';
  return ((z - 3) % 6 === 0) ? '#a0683a' : '#d8a070';
}
function pilaCaja() {
  return pila(T, D, T, (z, x, y) => (cajaFuera(x, y, z) ? null : colorCaja(x, y, z)));
}
function pilaTabla(n) {         // puente de tablas, de n bloques de largo
  return pila(n * T, 24, 6, (z, x, y) => {
    if (x % 8 === 7) return z >= 2 ? null : '#5e3a1e';
    if (z === 5) return (y === 0 || y === 23) ? '#f2d9a0' : (ruido(x, y, 51) < 0.12 ? '#c48a52' : '#e0aa78');
    return z < 2 ? '#7a4a26' : '#b77c45';
  });
}
function cimaIsleta(x, y, pos) {   // la hierba de arriba de la isla flotante, con alguna flor
  if (ruido(x >> 1, Math.floor(y / 3), 61 + pos) < 0.05) return FLORES[Math.floor(ruido(x, y, 62) * 4)];
  return ruido(x, y, 63 + pos) < 0.2 ? '#8cdc64' : '#5cc04e';
}
function fondoIsleta(x, y, AN, FO, AL) {   // a qué altura empieza por abajo la isla en este punto (su panza), o null si ahí no hay isla
  const dy = (y + 0.5 - FO / 2) / (FO / 2);
  const ex = Math.min(1, (x + 1) / 12, (AN - x) / 12);
  const f = ex - dy * dy;
  return f <= 0 ? null : AL - 5 - 16 * Math.sqrt(f);
}
function pilaIsleta(n) {        // isla flotante de n bloques de largo, en una sola pieza
  const AL = 22, FO = 36, AN = n * T, pos = n % 3;
  return pila(AN, FO, AL, (z, x, y) => {
    const fondo = fondoIsleta(x, y, AN, FO, AL);
    if (fondo === null || z < fondo) return null;
    if (z === AL - 1) return cimaIsleta(x, y, pos);
    if (z >= AL - 4) return z === AL - 4 ? '#1f6e2e' : '#2c8a38';
    if (z < fondo + 3) return '#8a5a3a';
    return arena(x, z, pos);
  });
}
IS.TAREAS.push(() => {
  PIEZA.hierba = [0, 1, 2].map(v => quieta(pilaHierba(v), false));
  PIEZA.arena = [0, 1, 2].map(v => quieta(pilaArena(v), false));
  PIEZA.base = quieta(pilaBase(), false);
});
IS.TAREAS.push(nivel => {
  PIEZA.r = quieta(pilaRoca(), true);
  PIEZA.c = quieta(pilaCaja(), true);
  for (const p of nivel.PLAT) { const n = p.b - p.a + 1; PLAT.set(p, quieta(p.tipo === 'tabla' ? pilaTabla(n) : pilaIsleta(n), true)); }
});
IS.arte.PIEZA = PIEZA; IS.arte.PLAT = PLAT;
}

;
// Fans of Island · adaptadores/arte-vegetacion: ARTE DE LA VEGETACIÓN en lonchas: las palmeras (tronco, cocos y hojas), los arbustos y los
// detalles del suelo (matas, hibiscos, estrellas, conchas y rocas en el mar). Todo va a IS.arte.PIEZA (lo crea arte-isla.js).
'use strict';
{
const { ruido, TAREAS } = IS;
const { dentro, pila } = IS.Lonchas;
const { PIEZA } = IS.arte;
// ---- palmeras: tronco, cocos y hojas ----
function hojaDeFronda(k, ang, r, z, CO) {   // el color de la hoja k de la copa en ese punto, o null si ahí no pasa
  const a = k * Math.PI * 2 / 9 + 0.3 + (k % 2) * 0.17;
  let df = ang - a; df = Math.atan2(Math.sin(df), Math.cos(df));
  const largo = r * Math.cos(df); if (largo <= 0) return null;
  const lado = r * Math.abs(Math.sin(df)), w = 4.4 * (1 - largo / 28) + 0.9;
  const zf = CO + 6 + largo * 0.45 - (largo / 13) ** 2 * 10;
  if (lado >= w || Math.abs(z - zf) >= 1.8) return null;
  if (lado > w * 0.55 && Math.floor(largo) % 3 === 0) return null;
  if (lado < 0.7) return '#2c8a38';
  return z > zf ? (largo > 20 ? '#b6e86a' : '#8cdc64') : (lado > w * 0.5 ? '#3fa83f' : '#52b846');
}
function palmeraHoja(px, py, z, cx0, cy0, CO) {
  const dx = px - cx0, dy = py - cy0, r = Math.hypot(dx, dy);
  if (r > 27) return null;
  const ang = Math.atan2(dy, dx);
  for (let k = 0; k < 9; k++) { const c = hojaDeFronda(k, ang, r, z, CO); if (c) return c; }
  return null;
}
function palmeraTronco(px, py, z, cxz, by) {
  const r = 4.2 - z * 0.014 + (z < 6 ? (6 - z) * 0.35 : 0), dx = px - cxz, dy = py - by;
  if (dx * dx + dy * dy > r * r) return null;
  if (z % 5 === 0) return '#7a4a26';
  return dx < -1.4 ? '#e0b080' : (dx > 1.6 ? '#8a5a32' : '#b77c45');
}
function pilaPalmera(tipo) {     // 0: alta y curvada, 1: más baja e inclinada
  const AL = tipo ? 104 : 132, CO = AL - 16, bx = 30, by = 26, curva = tipo ? 13 : 8;
  const ox = z => bx + (tipo ? (z / AL) ** 1.6 * curva : Math.sin(z / AL * 2.4) * curva);
  const cx0 = ox(CO), cy0 = by;
  return pila(64, 52, AL, (z, x, y) => {
    const px = x + 0.5, py = y + 0.5;
    if (z < CO + 2) { const t = palmeraTronco(px, py, z, ox(z), by); if (t) return t; }
    for (let k = 0; k < 4; k++) {
      const a = k * 1.6 + 0.5;
      if (dentro(px - (cx0 + Math.cos(a) * 3), py - (cy0 + Math.sin(a) * 3), z - (CO - 3 - (k & 1) * 2), 2.7, 2.7, 2.7)) return z > CO - 3 ? '#a0683a' : '#5e3a1e';
    }
    return palmeraHoja(px, py, z, cx0, cy0, CO);
  });
}
// ---- vegetación y detalles ----
function pilaArbusto() {
  const bolas = [[9, 11, 6, 6.5], [19, 11, 7, 7.5], [25, 11, 5, 5]];
  return pila(30, 22, 15, (z, x, y) => {
    for (const [bx, by, bz, r] of bolas) {
      const dx = x + 0.5 - bx, dy = y + 0.5 - by, dz = z + 0.5 - bz;
      if (dx * dx + dy * dy + dz * dz > r * r) continue;
      if (dz > r * 0.45 && ruido(x, y, z) < 0.06) return '#ff6f91';
      return dz > r * 0.35 ? '#8cdc64' : (dz > -r * 0.3 ? '#52b846' : '#2c8a38');
    }
    return null;
  });
}
function pilaMata() {            // mata de hierba alta
  return pila(14, 8, 9, (z, x, y) => {
    for (let k = 0; k < 5; k++) {
      const bx = 2 + k * 2.5 + (z * (k - 2)) * 0.18, by = 4 + (k % 2) - 0.5;
      if (Math.abs(x + 0.5 - bx) < 0.9 && Math.abs(y + 0.5 - by) < 1.2 && z < 9 - Math.abs(k - 2)) return z > 5 ? '#8cdc64' : (z > 2 ? '#52b846' : '#2c8a38');
    }
    return null;
  });
}
function pilaFlor() {             // hibisco
  return pila(16, 12, 15, (z, x, y) => {
    const px = x + 0.5, py = y + 0.5;
    for (const [fx, fy, fz] of [[5, 6, 11], [11, 5, 13]]) {
      const dx = px - fx, dy = py - fy, dz = z + 0.5 - fz;
      if (dx * dx + dy * dy + dz * dz < 3.2) return '#ffd23f';
      if (dentro(dx, dy, dz, 3.6, 3.6, 1.6)) return dz > 0 ? '#ff6f91' : '#e0446e';
    }
    if (dentro(px - 8, py - 6, z + 0.5 - 5, 6.5, 5, 5.5)) return z > 6 ? '#5cc04e' : '#2c8a38';
    return null;
  });
}
function pilaEstrella() {
  return pila(12, 12, 3, (z, x, y) => {
    const dx = x + 0.5 - 6, dy = y + 0.5 - 6, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const R0 = 2 + 3.6 * Math.max(0, Math.cos(a * 5 / 2) ** 8 > 0.2 ? 1 : 0.35) * (Math.abs(Math.cos(a * 2.5)));
    if (r > Math.max(2.2, R0) || z > (r < 2 ? 2 : 1)) return null;
    return z === 2 ? '#ffe56e' : (ruido(x, y, 81) < 0.25 ? '#fff6e0' : '#ff8a2a');
  });
}
function pilaConcha() {
  return pila(8, 6, 4, (z, x, y) => {
    const dx = x + 0.5 - 4, dy = y + 0.5 - 3;
    if (!dentro(dx, dy, z + 0.5, 3.8, 2.8, 3.4)) return null;
    return (Math.round(dx * 1.2) & 1) ? '#ffd6c2' : '#fff6e0';
  });
}
function pilaRocaMar() {
  return pila(28, 18, 26, (z, x, y) => {
    const dx = x + 0.5 - 14, dy = y + 0.5 - 9, dz = z + 0.5;
    const a = dentro(dx + 3, dy, dz, 10, 8, 22), b = dentro(dx - 6, dy + 1, dz, 7, 7, 15);
    if (!a && !b) return null;
    if (z > (a ? 19 : 12) && ruido(x >> 1, y >> 1, 71) < 0.7) return '#5cc04e';
    if (ruido(x, z, 73) < 0.08) return '#5d5268';
    return dx < -4 ? '#b8aec6' : (dx > 5 ? '#6f6680' : '#8f86a0');
  });
}
TAREAS.push(() => { PIEZA.palmeras = [pilaPalmera(0)]; });
TAREAS.push(() => { PIEZA.palmeras[1] = pilaPalmera(1); PIEZA.arbusto = pilaArbusto(); });
TAREAS.push(() => {
  PIEZA.mata = pilaMata(); PIEZA.flor = pilaFlor(); PIEZA.estrella = pilaEstrella(); PIEZA.concha = pilaConcha(); PIEZA.rocaMar = pilaRocaMar();
});
}

;
// Fans of Island · adaptadores/arte-olas: las olas de delante (camino A, por código) en lonchas: una cresta alargada con espuma blanca
// arriba y sin contorno (Pepins, 21-11-2026); 3 variantes. Van a IS.arte.PILAS_OLA.
'use strict';
{
const { ruido, TAREAS } = IS;
const { pila, quieta } = IS.Lonchas;
const OLA = { an: 44, fo: 12, al: 10 }, PILAS_OLA = [];
function colorOla(z, h, y, x, v) {
  if (z >= h - 1.2) return ruido(x, y, v + 7) < 0.8 ? '#ffffff' : '#dff4ff';
  if (z >= h - 2.4) return ruido(x, y, v + 3) < 0.55 ? '#bfeaff' : '#ffffff';
  if (y < OLA.fo / 2) return '#7cc6ee';
  return z < 3 ? '#2a7fc0' : '#3f9ad8';
}
function pilaOla(v) {
  return pila(OLA.an, OLA.fo, OLA.al, (z, x, y) => {
    const fin = Math.sin(Math.PI * (x + 0.5) / OLA.an) ** 0.6, cuerpo = Math.sin(Math.PI * (y + 0.5) / OLA.fo);
    const h = OLA.al * fin * cuerpo * (0.75 + 0.25 * Math.sin(x * 0.45 + v * 2));
    return z < h ? colorOla(z, h, y, x, v) : null;
  });
}
TAREAS.push(() => { for (let v = 0; v < 3; v++) PILAS_OLA.push(quieta(pilaOla(v), false)); });
IS.arte.PILAS_OLA = PILAS_OLA;
}

;
// Fans of Island · adaptadores/arte-fondo: ARTE DEL FONDO (dibujos planos, sin lonchas): el cielo en degradado tramado, las nubes, el sol, el barco,
// el pececito que salta y las islas lejanas con palmeras. Cuelgan de IS.arte; cielo(ctx, h) necesita el contexto para crear su patrón.
'use strict';
{
const { plano } = IS.Lonchas;
const CIELO = new Map(), BAYER = [[0, 2], [3, 1]];
function cielo(ctx, h) {   // patrón del cielo para una altura h (se guarda: solo cambia al girar el móvil)
  if (CIELO.has(h)) return CIELO.get(h);
  const A = [0x3f, 0xa9, 0xe6], B = [0xc8, 0xee, 0xf9], N = 12;
  const tono = i => '#' + A.map((a, k) => Math.round(a + (B[k] - a) * i / N).toString(16).padStart(2, '0')).join('');
  const c = plano(4, Math.max(1, h), (x, y) => {
    const t = y / Math.max(1, h) * N, i = Math.floor(t), f = t - i;
    return tono(Math.min(N, i + (f * 4 > BAYER[y % 2][x % 2] + 0.5 ? 1 : 0)));
  });
  const r = ctx.createPattern(c, 'repeat-x');
  CIELO.set(h, r); return r;
}
const NUBE = plano(56, 20, (x, y) => {
  for (const [bx, by, r] of [[14, 13, 7], [26, 9, 9], [39, 12, 8], [48, 14, 6]]) {
    const dx = x + 0.5 - bx, dy = y + 0.5 - by;
    if (dx * dx + dy * dy <= r * r) return y > 15 ? '#d6f0fb' : '#ffffff';
  }
  return null;
});
const SOL = plano(40, 40, (x, y) => {
  const r = Math.hypot(x + 0.5 - 20, y + 0.5 - 20);
  if (r < 11) return r < 8 ? '#fffbe0' : '#fff2a8';
  if (r < 14 && ((x + y) & 1)) return '#ffe9a0';
  return null;
});
function barcoCasco(x, y) {
  const m = y - 18;
  if (x < 2 + m || x > 23 - m) return null;
  return y === 18 ? '#e0aa78' : (y === 21 ? '#5e3a1e' : '#a0683a');
}
const barcoMastil = (x, y) => (x === 12 && y >= 1 ? '#5e3a1e' : (barcoBandera(x, y) ? '#f04b53' : null));
const barcoBandera = (x, y) => y >= 1 && y <= 3 && x >= 13 && x <= 16 - (y === 2 ? 0 : 1);
function barcoVelas(x, y) {
  if (y >= 4 && y <= 17 && x >= 13 && x <= 13 + (y - 4) * 0.62) return (y % 4 === 0) ? '#ffd6c2' : '#fff6e0';
  if (y >= 7 && y <= 17 && x < 12 && x >= 11 - (y - 7) * 0.55) return '#ffc531';
  return null;
}
const BARCO = plano(26, 24, (x, y) => (y >= 18 ? barcoCasco(x, y) : (barcoMastil(x, y) || barcoVelas(x, y))));
const PECECITO = plano(8, 5, (x, y) => {
  const m = ['..o..oo.', '.ooo.oo.', 'oooooo..', '.ooo.oo.', '..o..oo.'][y][x];
  return m === 'o' ? (y < 2 ? '#ffb38a' : '#ff7a59') : null;
});
function palmeraLejos(x, yb) {
  for (const px of [44, 102]) {
    const tx = px + Math.round((yb - 22) * 0.15), top = 26 * Math.pow(Math.sin(Math.PI * px / 150), 0.7) + 12;
    if (yb > 20 && yb <= top && x === tx) return true;
    if (Math.abs(yb - top) <= 1 && Math.abs(x - tx) <= 5 - Math.abs(yb - top) * 2) return true;
  }
  return false;
}
const LEJOS = plano(150, 40, (x, y) => {
  const h = 26 * Math.pow(Math.sin(Math.PI * (x + 0.5) / 150), 0.7) + 3 * Math.sin(x * 0.13), yb = 40 - y;
  if (palmeraLejos(x, yb)) return '#2f7f72';
  if (yb > h) return null;
  if (yb <= 3) return '#e8d09a';
  return yb > h - 3 ? '#4fb39a' : '#3f9f8c';
});
Object.assign(IS.arte, { cielo, NUBE, SOL, BARCO, PECECITO, LEJOS });
}

;
// Fans of Island · adaptadores/lienzo: EL LIENZO NÍTIDO (IS.creaLienzo): se pinta en pequeño (píxeles gordos, ctx) y se copia a la pantalla
// a tamaño real del móvil con un aumento entero y sin suavizar, así no hay borrosidad. ajusta() lo recalcula al girar el móvil. Devuelve
// el objeto vivo { ctx, vw, vh, base, esc, presenta, ajusta }: vw y vh son el ancho y el alto pintados, base la línea del suelo.
'use strict';
IS.creaLienzo = () => {
  const vista = document.getElementById('lienzo'), vctx = vista.getContext('2d');
  const buf = document.createElement('canvas'), ctx = buf.getContext('2d');
  const L = { ctx, vw: 300, vh: 200, base: 140, esc: 2, ajusta, presenta };
  function ajusta() {
    const dpr = window.devicePixelRatio || 1;
    const bw = Math.round(innerWidth * dpr), bh = Math.round(innerHeight * dpr);
    vista.width = bw; vista.height = bh;
    vista.style.width = (bw / dpr) + 'px'; vista.style.height = (bh / dpr) + 'px';
    L.esc = Math.max(2, Math.round(Math.min(bw, bh) / 240));   // cuántas veces se amplía cada píxel
    L.vw = Math.ceil(bw / L.esc); L.vh = Math.ceil(bh / L.esc);
    buf.width = L.vw; buf.height = L.vh;
    L.base = Math.round(L.vh * 0.72);   // la línea del suelo: más abajo, para que se vea menos agua delante (Pepins, 21-11-2026)
    ctx.imageSmoothingEnabled = false; vctx.imageSmoothingEnabled = false;
    document.getElementById('girar').classList.toggle('oculto', innerWidth >= innerHeight);
  }
  function presenta() { vctx.drawImage(buf, 0, 0, L.vw, L.vh, 0, 0, L.vw * L.esc, L.vh * L.esc); }
  addEventListener('resize', ajusta); ajusta();
  return L;
};

;
// Fans of Island · adaptadores/entrada: LOS CONTROLES (IS.creaMandos). Mitad izquierda de la pantalla: moverse (según caiga el dedo a un
// lado u otro de las flechas; se puede deslizar). Mitad derecha: saltar. Funcionan a la vez con dos dedos. Teclado: flechas o A-D, y
// espacio, arriba, W o Z. lee() devuelve {dir, salto, buffer}: buffer guarda un pulsado de salto un instante, para que salte aunque se
// pulse un pelín antes de tocar el suelo.
'use strict';
IS.creaMandos = () => {
  const ent = { dir: 0, salto: false, buffer: 0, dirTactil: 0, saltoTactil: false };
  const teclas = new Set(), TECLAS_SALTO = ['Space', 'ArrowUp', 'KeyW', 'KeyZ'];
  const captura = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (err) { /* el dedo ya se fue: no pasa nada */ } };

  function conectaMover() {
    const zona = document.getElementById('zonaMover'), fIzq = document.getElementById('fIzq'), fDer = document.getElementById('fDer');
    const dedos = new Map();
    function dirTactil() {
      let d = 0;
      if (dedos.size) {
        const r = document.getElementById('cruceta').getBoundingClientRect(), m = r.left + r.width / 2;
        const x = [...dedos.values()].pop();
        d = x < m - 5 ? -1 : (x > m + 5 ? 1 : 0);
      }
      ent.dirTactil = d;
      fIzq.classList.toggle('pulsada', d < 0); fDer.classList.toggle('pulsada', d > 0);
    }
    zona.addEventListener('pointerdown', e => { e.preventDefault(); captura(zona, e); dedos.set(e.pointerId, e.clientX); dirTactil(); });
    zona.addEventListener('pointermove', e => { if (dedos.has(e.pointerId)) { dedos.set(e.pointerId, e.clientX); dirTactil(); } });
    const suelta = e => { if (dedos.delete(e.pointerId)) dirTactil(); };
    zona.addEventListener('pointerup', suelta); zona.addEventListener('pointercancel', suelta);
  }
  function conectaSalto() {
    const zona = document.getElementById('zonaSalto'), boton = document.getElementById('saltar'), dedos = new Set();
    zona.addEventListener('pointerdown', e => {
      e.preventDefault(); captura(zona, e);
      dedos.add(e.pointerId); ent.saltoTactil = true; ent.buffer = 0.13; boton.classList.add('pulsado');
    });
    const suelta = e => { dedos.delete(e.pointerId); if (!dedos.size) { ent.saltoTactil = false; boton.classList.remove('pulsado'); } };
    zona.addEventListener('pointerup', suelta); zona.addEventListener('pointercancel', suelta);
  }
  function conectaTeclado() {
    addEventListener('keydown', e => {
      if (TECLAS_SALTO.includes(e.code) && !teclas.has(e.code)) ent.buffer = 0.13;
      teclas.add(e.code);
    });
    addEventListener('keyup', e => teclas.delete(e.code));
  }
  function lee() {   // los mandos de este fotograma (se leen del teclado y de los dedos)
    const k = (teclas.has('ArrowRight') || teclas.has('KeyD')) - (teclas.has('ArrowLeft') || teclas.has('KeyA'));
    ent.dir = ent.dirTactil || k;
    ent.salto = !!ent.saltoTactil || TECLAS_SALTO.some(c => teclas.has(c));
    return ent;
  }
  conectaMover(); conectaSalto(); conectaTeclado();
  addEventListener('contextmenu', e => e.preventDefault());
  return { lee };
};

;
// Fans of Island · adaptadores/pantallas: LAS PANTALLAS Y EL MARCADOR (IS.creaPantallas): las vidas y las zanahorias de arriba, la pantalla
// de final, los botones de jugar, otra vez y silencio, y la vibración. La música del final (win o lose) la pone aquí el final.
'use strict';
{
  const CORAZON = '<svg viewBox="0 0 7 6" shape-rendering="crispEdges"><path fill="#2a1830" d="M1 0h2v1h1V0h2v1h1v3H6v1H5v1H2V5H1V4H0V1h1z"/><path fill="COLOR" d="M1 1h2v1h1V1h2v2H5v1H4v1H3V4H2V3H1z"/><path fill="#fff6e0" d="M1 1h1v1H1z"/></svg>';
  const el = id => document.getElementById(id);

  function marcador({ vidas, zanas, total }) {
    el('vidas').innerHTML = [0, 1, 2].map(i => CORAZON.replace('COLOR', i < vidas ? '#f04b53' : '#56101e')).join('');
    el('cuenta').textContent = zanas + '/' + total;
  }
  function final({ gana, zanas, total }) {
    IS.fuera.musicSet(gana ? 'win' : 'lose');
    el('finTitulo').textContent = gana ? tr('Meta') : tr('Otra vez será');
    el('finTexto').textContent = tr('Zanahorias: {n} de {t}', { n: zanas, t: total });
    el('fin').classList.remove('oculto');
  }
  function vibra() {
    try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) { /* sin vibración: se juega igual */ }
  }
  function pintaSonido() {
    el('ondas').style.display = IS.Guardado.silenciado() ? 'none' : '';
    el('tachado').style.display = IS.Guardado.silenciado() ? '' : 'none';
  }
  function conectaSonido() {
    const boton = el('sonido');
    boton.addEventListener('pointerdown', e => e.stopPropagation());
    boton.onclick = () => { IS.Guardado.alternaSilencio(); IS.fuera.aplicaVolumen(); pintaSonido(); };
    pintaSonido();
  }

  IS.creaPantallas = () => {
    const jugar = el('jugar');
    jugar.disabled = true; jugar.textContent = tr('Cargando...');
    conectaSonido();
    return {
      marcador, final, vibra,
      listo() { jugar.disabled = false; jugar.textContent = tr('Jugar'); },   // ya están todas las piezas dibujadas
      alEmpezar(empieza) {   // «Jugar» y «Otra vez»: empieza la partida y esconde las dos pantallas
        const pulsa = () => { empieza(); el('inicio').classList.add('oculto'); el('fin').classList.add('oculto'); };
        jugar.onclick = pulsa; el('otra').onclick = pulsa;
      },
    };
  };
}

;
// Fans of Island · adaptadores/dibujo-base: lo que comparten todas las piezas del dibujo (IS.Dibujo): pasar una altura y una profundidad
// del mundo a una fila de la pantalla (sy), saber si algo está cerca de la cámara, dar la vuelta a un valor para que los fondos se repitan,
// y pintar un bloque de lonchas (pieza) o un ente girado con su sombra (ente). Todas reciben la vista v (adaptadores/dibujo.js).
'use strict';
{
  const { K, girada } = IS.Lonchas;
  const sy = (v, y, z) => v.L.base + Math.round(y * K) - Math.round(z) + v.cz;
  const cerca = (v, x, margen) => Math.abs(x - v.cx - v.L.vw / 2) < v.L.vw / 2 + margen;
  const vuelta = (n, per, resta) => (((n % per) + per) % per) - resta;
  function pieza(v, q, x, y0, zb) { v.ctx.drawImage(q.c, Math.round(x) - q.m, sy(v, y0, zb) - (q.al - 1) - q.m); }   // un bloque de lonchas con su fondo y0 y su base zb
  function sombraPix(ctx, x, y, rx) {
    const ry = Math.max(1, Math.round(rx * K));
    ctx.fillStyle = 'rgba(42,24,48,0.30)';
    for (let r = -ry; r <= ry; r++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (r / (ry + 0.5)) ** 2)));
      if (w > 0) ctx.fillRect(x - w, y + r, 2 * w, 1);
    }
  }
  function ente(v, p, giro, x, y, z, sombra) {   // una pila girada en su sitio, con su sombra en el suelo si se pide
    const s = girada(p, giro), sx = Math.round(x - v.cx);
    if (sombra) {
      const g = v.fisica.sueloDe({ x, z: z + 0.5 }, 4);
      if (g > -Infinity && z - g < 160) sombraPix(v.ctx, sx, sy(v, y, g), Math.round(sombra * Math.max(0.45, 1 - (z - g) / 140)));
    }
    v.ctx.drawImage(s.c, sx - (s.c.width >> 1), sy(v, y, z) - s.suelo);
  }
  IS.Dibujo = { sy, cerca, vuelta, pieza, ente };
}

;
// Fans of Island · adaptadores/dibujo-fondo: EL FONDO VIVO (IS.Dibujo.fondo y IS.Dibujo.creaFondo): cielo, sol, pájaros, nubes, el mar, las
// islas lejanas, el barco, la MechaVaca que cruza de vez en cuando echando humo y un pez que salta. El estado de lo que se mueve
// solo (humo, MechaVaca, pez) lo guarda la vista en v.fondo; el tiempo, en v.reloj.
'use strict';
{
  const { girada } = IS.Lonchas;
  const { vuelta } = IS.Dibujo;
  const { NUBE, SOL, BARCO, PECECITO, LEJOS, cielo, PILAS_MV } = IS.arte;
  const creaFondo = () => ({ humo: [], mv: { x: -999, t: 0, espera: 4 }, saltarin: null, tSalto: 2 });

  function pajaros(v, hy) {
    const { ctx, reloj } = v, VW = v.L.vw;
    ctx.fillStyle = '#2f5f80';
    for (let i = 0; i < 5; i++) {
      const per = VW + 200, x = Math.round((((i * 37 + 400 - reloj * 14 - v.cx * 0.06) % per) + per) % per - 40), y = hy - 96 + (i % 3) * 6 + Math.round(Math.sin(reloj + i) * 3);
      const ala = Math.floor(reloj * 6 + i) % 2;
      ctx.fillRect(x, y, 1, 1); ctx.fillRect(x - 2, y - ala, 2, 1); ctx.fillRect(x + 1, y - ala, 2, 1);
    }
  }
  function vuelaMechavaca(v, hy) {   // un fotograma de la MechaVaca en vuelo (y su humo nuevo)
    const { ctx, reloj, fondo } = v, mv = fondo.mv;
    mv.t += 1 / 60; mv.x += 34 / 60;
    const s = girada(PILAS_MV[Math.floor(reloj * 14) % 2], -Math.PI / 2 + 0.45 + Math.sin(mv.t * 0.9) * 0.55), alto = hy - 30 + Math.sin(mv.t * 1.7) * 8;
    ctx.drawImage(s.c, Math.round(mv.x) - (s.c.width >> 1), Math.round(alto) - s.suelo);
    if (Math.floor(reloj * 20) % 3 === 0) fondo.humo.push({ x: mv.x - 12, y: alto + 2, t: 0.8 });
    if (mv.x > v.L.vw + 80) { mv.x = -999; mv.espera = 14 + Math.random() * 8; }
  }
  function pintaHumo(v) {
    const { ctx, fondo } = v;
    ctx.fillStyle = '#ffffff';
    fondo.humo = fondo.humo.filter(h => {
      h.t -= 1 / 60; h.x -= 0.2; h.y -= 0.15;
      if (h.t > 0.3 || (Math.floor(h.t * 20) & 1)) ctx.fillRect(Math.round(h.x), Math.round(h.y), h.t > 0.5 ? 2 : 1, h.t > 0.5 ? 2 : 1);
      return h.t > 0;
    });
  }
  function mechavacaFondo(v, hy) {   // vuela al fondo de vez en cuando, echando humo
    const mv = v.fondo.mv;
    if (mv.x < -900) { mv.espera -= 1 / 60; if (mv.espera <= 0) { mv.x = -60; mv.t = 0; } }
    else vuelaMechavaca(v, hy);
    pintaHumo(v);
  }
  function pezSaltarin(v, hy) {
    const { ctx, fondo } = v, VW = v.L.vw;
    fondo.tSalto -= 1 / 60;
    if (!fondo.saltarin && fondo.tSalto <= 0) fondo.saltarin = { x: 20 + Math.random() * (VW - 40), y: hy + 10 + Math.random() * 26, t: 0 };
    const f = fondo.saltarin; if (!f) return;
    f.t += 1 / 60;
    const k = f.t / 0.9, alto = Math.sin(Math.PI * k) * 16;
    if (k < 1) { ctx.save(); ctx.translate(Math.round(f.x + k * 24), Math.round(f.y - alto)); ctx.scale(1, k < 0.5 ? 1 : -1); ctx.drawImage(PECECITO, -4, -2); ctx.restore(); }
    ctx.fillStyle = '#ffffff';
    if (k < 0.15) ctx.fillRect(Math.round(f.x) - 2, Math.round(f.y), 5, 1);
    if (k > 0.85 && k < 1.2) ctx.fillRect(Math.round(f.x + 24) - 3, Math.round(f.y), 7, 1);
    if (k > 1.3) { fondo.saltarin = null; fondo.tSalto = 2 + Math.random() * 3; }
  }
  function cieloYMar(v, hy) {   // el cielo con sus nubes y el sol, y el mar liso hasta abajo
    const { ctx, reloj } = v, { vw: VW, vh: VH } = v.L;
    if (hy > 0) { ctx.fillStyle = cielo(ctx, hy); ctx.fillRect(0, 0, VW, hy); }
    ctx.drawImage(SOL, VW - 70, Math.max(4, hy - 120));
    pajaros(v, hy);
    for (let i = 0; i < 6; i++) ctx.drawImage(NUBE, Math.round(vuelta(i * 211 - v.cx * 0.12 - reloj * 4, VW + 120, 60)), hy - 46 - (i % 3) * 20 - Math.round(v.cz * 0.1));
    ctx.fillStyle = '#2f8fd0'; ctx.fillRect(0, hy, VW, VH - hy);
    ctx.fillStyle = '#57aee0'; ctx.fillRect(0, hy, VW, 3);
  }
  function fondo(v) {
    const { ctx, reloj, cx } = v, { vw: VW, vh: VH } = v.L, hy = v.L.base - 78 + Math.round(v.cz * 0.3);
    cieloYMar(v, hy);
    for (let i = 0; i < 4; i++) ctx.drawImage(LEJOS, Math.round(vuelta(i * 300 + 40 - cx * 0.3, 600, 160)), hy - LEJOS.height + 3);
    ctx.drawImage(BARCO, Math.round(vuelta(900 - cx * 0.18 + reloj * 3, VW + 400, 60)), hy - 18 + Math.round(Math.sin(reloj * 1.6)));   // el barco, por delante de las islas lejanas
    mechavacaFondo(v, hy);
    pezSaltarin(v, hy);
    ctx.fillStyle = '#7cc6ee';
    for (let i = 0; i < 40; i++) {
      const x = vuelta(i * 53 - cx * 0.45 + Math.floor(reloj * 5) * (i % 2 ? 1 : -1), VW + 20, 10);
      ctx.fillRect(Math.round(x), hy + 6 + ((i * 37) % Math.max(8, VH - hy - 6)), 3 + (i % 3) * 2, 1);
    }
  }
  Object.assign(IS.Dibujo, { fondo, creaFondo });
}

;
// Fans of Island · adaptadores/dibujo-terreno: EL TERRENO en lonchas (IS.Dibujo.terreno) con su contorno, y lo que va detrás de CrazyBunny
// (IS.Dibujo.atras): palmeras, hibiscos, puentes, islas flotantes y los peces que nadan por detrás del carril.
'use strict';
{
  const { T, D, CARRIL } = IS.MEDIDAS;
  const { BORDE } = IS.Lonchas;
  const { PIEZA, PLAT } = IS.arte;
  const { sy, cerca, pieza, ente } = IS.Dibujo;

  function bordes(v, c, x, top) {   // raya de contorno: borde de atrás y laterales donde la columna de al lado es más baja
    const { ctx, fisica } = v;
    ctx.fillStyle = BORDE; ctx.fillRect(x, sy(v, 0, top) - 1, T, 1);
    for (const [lado, xb] of [[-1, x], [1, x + T - 1]]) {
      const tv = fisica.arribaSuelo(c + lado);
      if (tv < top) { const y1 = sy(v, 0, top) - 1, y2 = tv === -Infinity ? v.L.vh : sy(v, D, tv); ctx.fillRect(xb, y1, 1, y2 - y1); }
    }
  }
  function columna(v, c) {
    const n = v.nivel.NIV[c]; if (n.s < 0) return;
    const x = c * T - v.cx, top = n.s * T;
    pieza(v, PIEZA.base, x, 0, -2 * T);
    for (let L = 0; L <= n.s; L++) pieza(v, L === n.s ? PIEZA.hierba[n.v] : PIEZA.arena[n.v], x, 0, (L - 1) * T);
    bordes(v, c, x, top);
    n.pila.forEach((t, k) => pieza(v, PIEZA[t], x, 0, (n.s + k) * T));
  }
  function terreno(v) {
    const c0 = Math.max(0, Math.floor(v.cx / T) - 1), c1 = Math.min(v.nivel.COLS - 1, Math.floor((v.cx + v.L.vw) / T) + 1);
    for (let c = c0; c <= c1; c++) columna(v, c);
  }
  function plataformas(v) {   // los puentes de tablas y las islas flotantes (su dibujo está en IS.arte.PLAT)
    for (const p of v.nivel.PLAT) {
      if (p.tipo === 'tabla') pieza(v, PLAT.get(p), p.a * T - v.cx, CARRIL - 12, p.z - 6);
      else pieza(v, PLAT.get(p), p.a * T - v.cx, CARRIL - 18, p.z - 22);
    }
  }
  function plantas(v) {   // palmeras e hibiscos
    const { NIV, ATRAS, DECO } = v.nivel, { arribaSuelo } = v.fisica;
    for (const a of ATRAS) if (NIV[a.c].s >= 0 && cerca(v, (a.c + 0.5) * T, 70)) ente(v, PIEZA.palmeras[a.tipo], a.giro, (a.c + 0.5) * T, a.y, arribaSuelo(a.c), 0);
    for (const d of DECO) if (d.t === 'flor' && cerca(v, d.x, 20)) ente(v, PIEZA.flor, d.giro, d.x, d.y, arribaSuelo(Math.floor(d.x / T)), 0);
  }
  function atras(v) {   // palmeras, hibiscos, puentes, islas flotantes y los peces del carril
    plantas(v);
    plataformas(v);
    for (const f of v.sesion.estado.peces) if (f.y <= CARRIL) IS.Dibujo.pez(v, f);
  }
  Object.assign(IS.Dibujo, { terreno, atras });
}

;
// Fans of Island · adaptadores/dibujo-escena: TODO LO QUE SE MUEVE y lo de delante: lo que va por el carril de CrazyBunny (IS.Dibujo.carril:
// gaviotas, cocos, zanahorias, bandera, cangrejos, Brotitos y el propio CrazyBunny), los peces y las rocas del mar, y lo de delante
// (IS.Dibujo.delante: detalles del suelo, gotas, salpicaduras, arbustos y el agua con su oleaje). Lee el estado de v.sesion.estado.
'use strict';
{
  const { T, D, CARRIL } = IS.MEDIDAS;
  const { MAR } = IS.FISICA;
  const { PIEZA, PILAS_PEZ, PILAS_GAV, PILA_COCO, PILA_ZANA, PILA_BANDERA, PILAS_CANG, PILAS_B, PILAS_C, PILA_GOTA, PILAS_OLA } = IS.arte;
  const { sy, cerca, vuelta, ente } = IS.Dibujo;
  const ALETEO = ['abajo', 'medio', 'arriba', 'medio'];
  const FILAS_OLA = [{ y: D + 1, sep: 62, vel: 7, sube: 3, lado: 1 }, { y: D + 9, sep: 78, vel: 10, sube: 4, lado: -1 }];   // dos filas de olas que suben, bajan y van y vienen

  function pez(v, f) {   // recortado en la línea del agua, con su espuma
    if (f.estado === 'oculto') return;
    const { ctx, reloj } = v, wl = sy(v, f.y, MAR), sx = Math.round(f.x - v.cx), VW = v.L.vw;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, wl); ctx.clip();
    ente(v, PILAS_PEZ[IS.posePez(f)], f.giro, f.x, f.y, f.z, 0);
    ctx.restore();
    ctx.fillStyle = '#bfeaff';
    const w = 13 + Math.round(Math.sin(reloj * 5 + f.x) * 2);
    ctx.fillRect(sx - w, wl, 2 * w, 1); ctx.fillRect(sx - w - 4, wl + 1, 5, 1); ctx.fillRect(sx + w - 1, wl + 1, 5, 1);
  }
  function rocaMar(v, r) {   // hundida: se corta en su línea del agua (como los peces) y lleva espuma alrededor
    const { ctx, reloj } = v, wl = sy(v, r.y, MAR), sx = Math.round(r.x - v.cx), w = 14 + Math.round(Math.sin(reloj * 3 + r.x) * 2);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, v.L.vw, wl); ctx.clip();
    ente(v, PIEZA.rocaMar, 0.3, r.x, r.y, MAR - 12, 0);
    ctx.restore();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - w, wl, 2 * w, 1);
    ctx.fillStyle = '#bfeaff'; ctx.fillRect(sx - w - 4, wl + 1, 5, 1); ctx.fillRect(sx + w - 1, wl + 1, 5, 1);
  }
  function aves(v, est) {   // gaviotas (con su coco en el pico) y cocos que caen
    for (const g of est.gaviotas) {
      ente(v, PILAS_GAV[ALETEO[Math.floor(g.t * 9) % 4]], g.giro, g.x, CARRIL - 4, g.z, 0);
      if (g.coco) ente(v, PILA_COCO, 0, g.x + g.mira * 3, CARRIL - 3, g.z - 8, 0);
    }
    for (const c of est.cocos) ente(v, PILA_COCO, c.giro, c.x, c.y, c.z, 7);
  }
  function coleccionables(v, est) {   // zanahorias y bandera
    for (const z of est.zanas) if (!z.cogida) ente(v, PILA_ZANA, v.reloj * 2, z.x, CARRIL, z.z + Math.round(Math.sin(v.reloj * 3 + z.x) * 3), 5);
    ente(v, PILA_BANDERA, 0, est.meta.x - 4, CARRIL - 4, est.meta.z, 5);
  }
  function bichos(v, est) {   // cangrejos y Brotitos
    for (const k of est.cangrejos) if (!(k.muerto > 0.3)) ente(v, PILAS_CANG[k.muerto ? 'paso2' : (Math.floor(k.t / 0.12) % 2 ? 'paso1' : 'paso2')], Math.sin(k.t * 9) * 0.12, k.x, CARRIL, k.z, 13);
    for (const e of est.enemigos) if (!(e.muerto > 0.35)) ente(v, PILAS_B[IS.poseBrotito(e)], e.giro, e.x, CARRIL, e.z, 13);
  }
  function carril(v) {   // todo lo que va por el carril de CrazyBunny
    const est = v.sesion.estado, J = est.J;
    aves(v, est); coleccionables(v, est); bichos(v, est);
    if (!(J.inv > 0 && Math.floor(J.inv * 12) % 2)) ente(v, PILAS_C[v.sesion.pose()], J.giro, J.x, CARRIL, J.z, 12);   // parpadea al estar herido
  }
  function filaOlas(v, f, n) {
    const { ctx, reloj } = v;
    for (let i = 0; i < Math.ceil(v.L.vw / f.sep) + 2; i++) {
      const q = PILAS_OLA[(i + n) % PILAS_OLA.length], fase = reloj * 1.8 + i * 1.7 + n;
      const x = vuelta(i * f.sep - v.cx + Math.floor(reloj * f.vel) * f.lado * 0.3 + n * 31, v.L.vw + f.sep * 2, f.sep);
      const z = MAR - q.al + 3 + Math.round((Math.sin(fase) * 0.5 + 0.5) * f.sube);
      ctx.drawImage(q.c, Math.round(x) - q.m, sy(v, f.y, z) - (q.al - 1) - q.m);
    }
  }
  function olas(v, wy) {   // el oleaje de delante (PILAS_OLA, arte-olas.js) y la espuma de la orilla
    const { ctx, reloj } = v;
    if (PILAS_OLA.length) FILAS_OLA.forEach((f, n) => filaOlas(v, f, n));
    ctx.fillStyle = '#ffffff';
    for (let x = 0; x < v.L.vw; x += 2) if (Math.sin((x + v.cx) * 0.11 + reloj * 2.5) > 0.1) ctx.fillRect(x, wy, 2, 1);
  }
  function agua(v) {   // el agua de delante, por encima de todo
    const wy = sy(v, D, MAR), { vw: VW, vh: VH } = v.L;
    if (wy >= VH) return;
    v.ctx.fillStyle = 'rgba(47,143,208,0.92)'; v.ctx.fillRect(0, wy, VW, VH - wy);
    olas(v, wy);
  }
  function delanteDelSuelo(v, est) {   // detalles del suelo, peces de delante, gotas, salpicaduras y arbustos
    const { NIV, DECO, DELANTE } = v.nivel, { arribaSuelo } = v.fisica;
    for (const d of DECO) if (d.t !== 'flor' && cerca(v, d.x, 20)) ente(v, PIEZA[d.t], d.giro, d.x, d.y, arribaSuelo(Math.floor(d.x / T)), 0);
    for (const f of est.peces) if (f.y > CARRIL) pez(v, f);
    for (const g of est.gotas) ente(v, PILA_GOTA, 0, g.x, g.y, g.z, 4);
    for (const p of v.parts) { v.ctx.fillStyle = p.c; v.ctx.fillRect(Math.round(p.x - v.cx), sy(v, p.y, p.z), 2, 2); }
    for (const a of DELANTE) if (NIV[a.c].s >= 0) ente(v, PIEZA.arbusto, a.giro, (a.c + 0.5) * T, D - 7, arribaSuelo(a.c), 0);
  }
  function delante(v) {   // detalles del suelo, peces de delante, gotas, salpicaduras, arbustos, rocas y el agua
    delanteDelSuelo(v, v.sesion.estado);
    for (const r of v.nivel.ROCAS_MAR) if (cerca(v, r.x, 30)) rocaMar(v, r);
    agua(v);
  }
  Object.assign(IS.Dibujo, { pez, carril, delante });
}

;
// Fans of Island · adaptadores/dibujo: LA VISTA (IS.creaVista(sesion, lienzo)): lo que cambia solo de dibujo y no es del juego: el reloj
// del dibujo, la cámara que sigue a CrazyBunny, las partículas de adorno (salpicaduras) y el estado del fondo vivo. Cada fotograma
// dibuja(): cámara, fondo, terreno, lo de detrás, lo del carril y lo de delante, leyendo el estado de la sesión (sesion.estado).
// Las piezas están en dibujo-base.js, dibujo-fondo.js, dibujo-terreno.js y dibujo-escena.js (IS.Dibujo).
'use strict';
{
  const { T } = IS.MEDIDAS;
  const COLORES_SALPICA = { agua: ['#ffffff', '#bfeaff', '#7cc6ee'], astillas: ['#6b4428', '#b77c45', '#fff6e0'], cangrejo: ['#ff5a4a', '#ff8a6a', '#ffffff'] };

  IS.creaVista = (sesion, lienzo) => {
    const v = { L: lienzo, ctx: lienzo.ctx, sesion, nivel: sesion.nivel, fisica: sesion.fisica, reloj: 0, cx: 0, cz: 0, cam: { x: 0, z: 0 },
      parts: [], fondo: IS.Dibujo.creaFondo() };
    function mueveCamara() {
      const J = sesion.estado.J, cam = v.cam;
      cam.x += (J.x + J.mira * 36 - lienzo.vw * 0.45 - cam.x) * 0.1;
      cam.x = Math.max(0, Math.min(v.nivel.COLS * T - lienzo.vw, cam.x));
      cam.z += (Math.max(0, J.z - lienzo.vh * 0.3) - cam.z) * 0.08;
      v.cx = Math.round(cam.x); v.cz = Math.round(cam.z);
    }
    return {
      avanza(dt) { v.reloj += dt; return v.reloj; },   // el reloj del dibujo (también corre mientras carga)
      reinicia() { v.parts = []; v.cam.x = sesion.estado.J.x - lienzo.vw * 0.4; v.cam.z = 0; },   // una partida nueva: cámara en CrazyBunny y sin salpicaduras
      salpica(x, y, z, n, col) {
        const cols = COLORES_SALPICA[col];
        for (let i = 0; i < n; i++) v.parts.push({ x, y, z, vx: (Math.random() - 0.5) * 120, vz: 90 + Math.random() * 140, t: 0.35 + Math.random() * 0.3, c: cols[i % cols.length] });
      },
      pasoParts(dt) { v.parts = v.parts.filter(p => { p.vz -= 700 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.t -= dt; return p.t > 0; }); },
      dibuja() {
        mueveCamara();
        const D = IS.Dibujo;
        D.fondo(v); D.terreno(v); D.atras(v); D.carril(v); D.delante(v);
      },
    };
  };
}

;
// Fans of Island · adaptadores/partida: LA PARTIDA (IS.creaPartida): arma la sesión (aplicacion/sesion.js) con el nivel, el azar de verdad,
// los mandos y las pantallas (marcador, final, vibración), el sonido de core y las salpicaduras de la vista (adaptadores/dibujo.js),
// y deja empezar una partida nueva con la cámara y las partículas de la vista al día. Devuelve { sesion, vista, nueva, empieza }.
'use strict';
IS.creaPartida = ({ lienzo, mandos, pantallas }) => {
  const nivel = IS.creaNivel(), fisica = IS.creaFisica(nivel);
  const sesion = IS.creaSesion({
    nivel, fisica, azar: Math.random, mandos: mandos.lee,
    lienzo: { get vw() { return lienzo.vw; }, cH: IS.arte.C_H, bH: IS.arte.B_H },
    puertos: { sonido: IS.fuera.play, marcador: pantallas.marcador, vibra: pantallas.vibra, final: pantallas.final,
      salpica: (x, y, z, n, col) => vista.salpica(x, y, z, n, col) },
  });
  const vista = IS.creaVista(sesion, lienzo);
  return {
    sesion, vista,
    nueva() { sesion.nueva(); vista.reinicia(); },
    empieza() { sesion.empieza(); vista.reinicia(); },
  };
};

;
// Fans of Island · adaptadores/principal: EL ARRANQUE: crea el lienzo, los mandos, las pantallas y la partida; fabrica las piezas de
// IS.TAREAS de una en una (con el botón «Cargando...») y lleva el bucle de cada fotograma; la música es la de los Animales Locos en
// partida («win» y «lose» al acabar, en pantallas.js).
'use strict';
{
  const lienzo = IS.creaLienzo(), mandos = IS.creaMandos(), pantallas = IS.creaPantallas();
  const { sesion, vista, nueva, empieza } = IS.creaPartida({ lienzo, mandos, pantallas });
  let antes = performance.now();

  function cargaUna() {   // una pieza de arte por fotograma, para no congelar el móvil; el fondo azul hasta que estén todas
    IS.TAREAS.shift()(sesion.nivel);
    lienzo.ctx.fillStyle = '#4fb8ee'; lienzo.ctx.fillRect(0, 0, lienzo.vw, lienzo.vh); lienzo.presenta();
    if (!IS.TAREAS.length) pantallas.listo();
  }
  function bucle(t) {
    const dt = Math.min(0.033, (t - antes) / 1000); antes = t;
    const reloj = vista.avanza(dt);
    if (IS.TAREAS.length) cargaUna();
    else {
      sesion.paso(dt, reloj);
      vista.pasoParts(dt);
      vista.dibuja(); lienzo.presenta();
    }
    requestAnimationFrame(bucle);
  }
  pantallas.alEmpezar(() => { IS.fuera.audioInit(); IS.fuera.musicSet('animales'); empieza(); });
  nueva();
  requestAnimationFrame(bucle);
}
