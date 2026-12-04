// Fans Of · paquete games/kingdom/paquetes/juego.js (construir, ADR 276): 12 archivos; la tabla de líneas va en games/kingdom/paquetes/juego.js.lineas.json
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
// Fans of Kingdom · La partida guardada (SAVE, core la sube a la nube): las plumas (la moneda de fuera de la partida), el equipo puesto
// y la mochila, los contadores de los logros y cuáles se han cobrado, las zonas terminadas, el mejor nivel, el sonido y los consejos
// vistos. La partida en curso NO se guarda: cada bajada a la mazmorra empieza de cero.
'use strict';
const AS_NUEVA = () => ({ v: 2, plumas: 0, mejor: 0, partidas: 0, equipo: {}, mochila: [], zonas: [], logros: {},
  stats: { oroTotal: 0, enemigos: 0, jefes: 0, maxEquipo: 0, maxClase: {}, zonas: [] }, consejos: {}, vol: 1, mus: 0.5 });
const AS_VOL = VOLUMEN.crear({ musicaBase: 0.3 });   // la mezcla del juego: lo que suena la música con la barra a la mitad, por dos
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  const n = AS_NUEVA();
  if (!s || typeof s !== 'object') return n;
  if (s.gemas && !s.plumas) s.plumas = s.gemas;   // la partida de la versión anterior llamaba gemas a las plumas
  for (const k in n) if (s[k] === undefined || s[k] === null) s[k] = n[k];
  for (const k in n.stats) if (s.stats[k] === undefined) s.stats[k] = n.stats[k];
  return AS_VOL.migra(s);
})();
function asGuarda() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: se juega igual */ } if (typeof CUENTA !== 'undefined') CUENTA.cambio(); }
function asBorraTodo() { const n = AS_NUEVA(); for (const k of Object.keys(SAVE)) delete SAVE[k]; Object.assign(SAVE, n); asGuarda(); }
// lo que pide el motor de sonido de core
function sonidoApagado() { return AS_VOL.apagado(SAVE); }
function volGeneral() { return AS_VOL.general(SAVE); }
function volMusica() { return AS_VOL.musica(SAVE); }
function musicUpdate() { /* la música la elige asMusica (js/sonidos.js) */ }

/* ---------- el equipo: objetos, estadísticas y plumas ---------- */
let AS_OBJ_ID = 0;
// un objeto nuevo al azar para un hueco (o cualquiera), de una rareza (0 normal, 1 raro, 2 épico)
function asObjetoNuevo(rareza, hueco) {
  const E = AS_EQUIPO, h = hueco || pick(E.huecos), stat = pick(E.porHueco[h]), r = E.rarezas[rareza], v = r.valor;
  return { id: 'o' + Date.now().toString(36) + (AS_OBJ_ID++), hueco: h, stat, valor: v[0] + Math.floor(Math.random() * (v[1] - v[0] + 1)), rareza, nivel: 0 };
}
// la suma de lo puesto: { vida: 5, ataque: 2, … } en %
function asStatsEquipo() {
  const s = {}; for (const k in AS_EQUIPO.stats) s[k] = 0;
  for (const h of AS_EQUIPO.huecos) { const o = SAVE.equipo[h]; if (o) s[o.stat] += o.valor + o.nivel; }
  return s;
}
function asPonerObjeto(o) {
  const antes = SAVE.equipo[o.hueco];
  SAVE.mochila = SAVE.mochila.filter(x => x.id !== o.id);
  if (antes) SAVE.mochila.push(antes);
  SAVE.equipo[o.hueco] = o; asGuarda();
}
function asQuitarObjeto(hueco) {
  const o = SAVE.equipo[hueco]; if (!o) return false;
  if (SAVE.mochila.length >= AS_EQUIPO.mochila) return false;
  delete SAVE.equipo[hueco]; SAVE.mochila.push(o); asGuarda(); return true;
}
function asDesencantar(o) {
  SAVE.mochila = SAVE.mochila.filter(x => x.id !== o.id);
  for (const h of AS_EQUIPO.huecos) if (SAVE.equipo[h] && SAVE.equipo[h].id === o.id) delete SAVE.equipo[h];
  SAVE.plumas += AS_EQUIPO.desencantar(o.rareza); asGuarda();
}
// mete objetos en la mochila; los que no caben se deshacen en plumas. Devuelve cuántos no cupieron.
function asGuardaObjetos(lista) {
  let fuera = 0;
  for (const o of lista) { if (SAVE.mochila.length < AS_EQUIPO.mochila) SAVE.mochila.push(o); else { SAVE.plumas += AS_EQUIPO.desencantar(o.rareza); fuera++; } }
  asGuarda(); return fuera;
}
// los logros que se pueden cobrar ahora
function asLogrosPendientes() { return AS_LOGROS.filter(l => !SAVE.logros[l.id] && l.cond(SAVE.stats)); }
function asApuntaStat(k, v) { SAVE.stats[k] = (SAVE.stats[k] || 0) + v; }

;
// Fans of Kingdom · Qué fotogramas tiene cada tira de img/, qué iconos y fondos ha hecho ya Yoshi (lo escribe
// herramientas/comfyui/asalto/sprites.py --todos: no tocar a mano).
'use strict';
const AS_TIRAS = {"heroe-bunny": {"w": 38, "h": 34, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-mechavaca": {"w": 42, "h": 38, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-zorro": {"w": 35, "h": 29, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-ardilla": {"w": 42, "h": 36, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-mapache": {"w": 44, "h": 38, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-suricata": {"w": 37, "h": 34, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-castor": {"w": 39, "h": 35, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-huron": {"w": 36, "h": 34, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-becario": {"w": 36, "h": 33, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-starbot": {"w": 42, "h": 34, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-fallen": {"w": 37, "h": 35, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-cajabotin": {"w": 46, "h": 35, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-soportebot": {"w": 34, "h": 33, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-parche": {"w": 38, "h": 34, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "jefe-ceo": {"w": 52, "h": 52, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "cofre": {"w": 32, "h": 29, "f": ["cofre-1", "cofre-2", "cofre-3"]}};
const AS_ICONOS = ["clase-tirador", "reliquia-escudo", "reliquia-colmillo", "sala-reliquia", "clase-luchador", "clase-sanador", "sala-combate", "clase-asesino", "reliquia-reloj", "corazon", "clase-tanque", "clase-mago", "gema", "reliquia-tirita", "sala-jefe", "moneda", "reliquia-espejo", "reliquia-dado", "reliquia-hucha", "reliquia-coraza", "trofeo", "yunque", "equipo-casco", "equipo-pantalon", "clase-brujo", "equipo-guantes", "equipo-armadura", "equipo-arma", "pluma", "equipo-botas", "altar", "agujero"];
const AS_FONDOS = ["portada", "arena2", "arena2-arboles", "arena2-jefe", "pasillo", "bosque-cofre"];

;
// Fans of Kingdom · SPRITES: carga las tiras de img/ (pixel art de Yoshi, reducido con herramientas/comfyui/asalto/sprites.py) y pinta
// a cada muñeco en su animación: reposo, andar, ataque, golpe y muerte. Si a un personaje aún le falta algún fotograma, se suple
// moviendo su dibujo por código (botar, estirarse, embestir, parpadear). Nunca se voltea un dibujo: los héroes miran a la derecha
// y los enemigos a la izquierda, así el arma no cambia de mano. Todo se pinta a su tamaño real (AS_PX) y sin suavizar.
'use strict';
const AS_PX = 2;   // los muñecos a su tamaño real: cada píxel suyo es un píxel del lienzo pequeño (antes iban a la mitad y perdían píxeles)
const AS_IMG = {};
const AS_BLANCO = {};   // la misma tira en blanco, para el destello al recibir un golpe
function asCargaImagenes(listo) {
  const nombres = Object.keys(AS_TIRAS).concat(['portada', 'arena2', 'arena2-arboles', 'arena2-jefe', 'pasillo', 'bosque-cofre'].filter(n => (typeof AS_FONDOS === 'undefined') || AS_FONDOS.includes(n)));
  let faltan = nombres.length;
  const uno = () => { if (--faltan === 0) listo(); };
  for (const n of nombres) {
    const im = new Image();
    im.onload = () => { AS_IMG[n] = im; uno(); };
    im.onerror = uno;
    im.src = NUCLEO.ruta('img/' + n + '.png');   // con su huella o su ?v= (NUCLEO.ruta, ADR 276)
  }
}
function asHay(tipo) { return !!(AS_IMG[tipo] && AS_TIRAS[tipo]); }
function asBlanco(tipo) {
  if (AS_BLANCO[tipo]) return AS_BLANCO[tipo];
  const im = AS_IMG[tipo], cv = document.createElement('canvas');
  cv.width = im.width; cv.height = im.height;
  const c = cv.getContext('2d'); c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  return (AS_BLANCO[tipo] = cv);
}
// el fotograma que toca: el nombre en la tira (o el más parecido que haya) y el movimiento por código si falta el suyo
const AS_ANIM = {
  reposo: { f: ['reposo-1', 'reposo-2'], t: 0.45, bucle: true },
  andar: { f: ['andar-1', 'andar-2', 'andar-3', 'andar-4'], t: 0.12, bucle: true },
  ataque: { f: ['ataque-1', 'ataque-2', 'ataque-3', 'ataque-4'], t: 0, bucle: false },   // t lo pone la duración del ataque
  golpe: { f: ['golpe-1'], t: 0.22, bucle: false },
  muerte: { f: ['muerte-1', 'muerte-2'], t: 0.22, bucle: false },
};
function asCuadro(tipo, anim, tiempo, dura) {
  const d = AS_TIRAS[tipo], a = AS_ANIM[anim] || AS_ANIM.reposo, paso = a.t || (dura || 0.4) / a.f.length;
  let i = Math.floor(tiempo / paso);
  i = a.bucle ? i % a.f.length : Math.min(a.f.length - 1, i);
  const nombre = a.f[i], j = d.f.indexOf(nombre);
  return { i: j >= 0 ? j : 0, propio: j >= 0, fase: i, de: a.f.length };
}
// Pinta un muñeco con los pies en (x, y). u: { tipo, anim, tAnim, dura, destello, escala, alfa, lado }.
function asPintaMuneco(c, u, x, y, t) {
  if (!asHay(u.tipo)) return;
  const d = AS_TIRAS[u.tipo], esc = AS_PX * Math.max(1, Math.round(u.escala || 1)), w = d.w * esc, h = d.h * esc;   // siempre un número entero de píxeles del lienzo pequeño
  const f = asCuadro(u.tipo, u.anim, u.tAnim || 0, u.dura);
  const hacia = u.lado === 'heroe' ? 1 : -1;
  // movimiento por código cuando falta el fotograma propio (y un poco siempre, para que no se vea rígido)
  let dx = 0, dy = 0, sx = 1, sy = 1, giro = 0;
  const fase = (u.tAnim || 0) + (u.id || 0) * 0.37;
  if (u.anim === 'reposo') { const r = Math.sin(fase * 3.2); if (!f.propio || d.f.length < 2) { sy = 1 + r * 0.03; sx = 1 - r * 0.02; } }
  else if (u.anim === 'andar') { if (!f.propio) { dy = -Math.abs(Math.sin(fase * 11)) * 3 * esc / 2; giro = Math.sin(fase * 11) * 0.06; } }
  else if (u.anim === 'ataque') {
    const p = Math.min(1, (u.tAnim || 0) / (u.dura || 0.4));
    if (!f.propio) {   // embestida: echarse atrás, lanzarse y volver
      const emb = p < 0.35 ? -p / 0.35 * 0.4 : p < 0.6 ? -0.4 + (p - 0.35) / 0.25 * 1.4 : 1 - (p - 0.6) / 0.4;
      dx = emb * 7 * hacia * esc / 2; giro = emb * 0.12 * hacia; sx = 1 + Math.max(0, emb) * 0.08; sy = 1 - Math.max(0, emb) * 0.05;
    }
  } else if (u.anim === 'golpe') { if (!f.propio) { dx = -3 * hacia; giro = -0.1 * hacia; } }
  else if (u.anim === 'muerte') { if (!f.propio) { const p = Math.min(1, (u.tAnim || 0) / 0.5); giro = -p * 1.4 * hacia; dy = p * 4; } }
  c.save();
  c.globalAlpha = u.alfa === undefined ? 1 : u.alfa;
  c.translate(Math.round((x + dx) / 2) * 2, Math.round((y + dy) / 2) * 2);   // en un píxel entero del lienzo pequeño
  // sombra
  asElipsePix(c, 0, 0, Math.round(w * 0.36 / 2) * 2, Math.max(2, Math.round(1.5 * (u.escala || 1)) * 2), 'rgba(60,30,10,0.28)');
  c.rotate(giro); c.scale(sx, sy);
  c.imageSmoothingEnabled = false;
  c.drawImage(AS_IMG[u.tipo], f.i * d.w, 0, d.w, d.h, Math.round(-w / 2), Math.round(-h), w, h);
  if (u.destello > 0) { c.globalAlpha *= Math.min(1, u.destello * 6); c.drawImage(asBlanco(u.tipo), f.i * d.w, 0, d.w, d.h, Math.round(-w / 2), Math.round(-h), w, h); }
  c.restore();
}
// El alto en pantalla de un muñeco (para la barra de vida y los números)
function asAltoMuneco(tipo, escala) { return asHay(tipo) ? AS_TIRAS[tipo].h * AS_PX * Math.max(1, Math.round(escala || 1)) : 50; }
// Un retrato quieto (tienda, ventanas): el primer fotograma cabido en una caja de lado L
function asRetrato(c, tipo, cx, cy, L) {
  if (!asHay(tipo)) return;
  const d = AS_TIRAS[tipo];
  let k = Math.max(1, Math.floor(Math.min(L / d.w, L / d.h)));
  if (typeof AS_BCTX !== 'undefined' && c === AS_BCTX) k = Math.max(2, Math.floor(k / 2) * 2);   // en el lienzo del juego, píxeles enteros
  c.imageSmoothingEnabled = false;
  c.drawImage(AS_IMG[tipo], 0, 0, d.w, d.h, Math.round(cx - d.w * k / 2), Math.round(cy - d.h * k / 2), d.w * k, d.h * k);
}

;
// Fans of Kingdom · ICONOS de pixel art: moneda, gema, corazón, las clases, las salas del mapa y las reliquias. Si Yoshi ya hizo el suyo
// (img/icono-<nombre>.png, reducido con sprites.py) se pinta ese; si no, uno de píxeles hecho a mano aquí. Nunca vectores ni emojis.
'use strict';
// cada icono: filas de letras; cada letra un color de la paleta, '.' vacío. Todos de 10x10.
const AS_PAL = { k: '#20102c', y: '#ffd23a', o: '#e89a1a', w: '#ffffff', b: '#4f8ae8', c: '#9fd4ff', r: '#e8433a', p: '#ff8fb0', g: '#9aa4b8', s: '#d8dee8', m: '#8a5a2a', v: '#9b4fd8', l: '#5fb83a', n: '#3a2a20', e: '#f06aa0', f: '#ffa030' };
const AS_PIX = {
  moneda: ['..kkkkkk..', '.kyyyyyyk.', 'kyyowwyyok', 'kyyyowyyok', 'kyyyowyyok', 'kyyyowyyok', 'kyyyoyyyok', 'kyooooooyk', '.kyyyyyyk.', '..kkkkkk..'],
  gema: ['..kkkkkk..', '.kcwccbbk.', 'kcwccbbbbk', 'kkkkkkkkkk', '.kcbbbbbk.', '.kcbbbbbk.', '..kcbbbk..', '...kcbk...', '....kk....', '..........'],
  corazon: ['.kkk..kkk.', 'krrrkkrrrk', 'krwrrrrrrk', 'krrrrrrrrk', 'krrrrrrrrk', '.krrrrrrk.', '..krrrrk..', '...krrk...', '....kk....', '..........'],
  'clase-luchador': ['........kk', '.......ksk', '......kswk', '.....kswk.', 'kk..kswk..', 'krk.kwk...', '.krkkk....', '..kmk.....', '.kmkrk....', 'kmk..k....'],
  'clase-tanque': ['.kkkkkkkk.', 'kssssssssk', 'ksbbbbbbsk', 'ksbbwbbbsk', 'ksbwbbbbsk', 'ksbbbbbbsk', '.ksbbbbsk.', '.ksbbbbsk.', '..ksbbsk..', '...kkkk...'],
  'clase-asesino': ['......kk..', '.....kvk..', '....kvvk..', '...kvvk...', '..kvvk....', '.kkvk.....', 'kmkk......', 'kmmk......', '.kk..kl...', '.....kl...'],
  'clase-tirador': ['.kk.......', 'kmmk...kk.', 'k.kmk.kwk.', 'k..kmkwk..', 'k...kkk...', 'k...kwkk..', 'k..kmk.k..', 'k.kmk...k.', 'kmmk.....k', '.kk.......'],
  'clase-mago': ['...kkk....', '..kyfyk...', '.kyywyyk..', '..kyfyk...', '...kmk....', '...kmk....', '...kmk....', '...kmk....', '...kmk....', '...kkk....'],
  'clase-sanador': ['...kkkk...', '...kssk...', '..kkkkkk..', '.kppwwppk.', '.kpwwwwpk.', '.kppwwppk.', '.kppwwppk.', '.kpppppPk.', '..kkkkkk..', '..........'],
  'sala-combate': ['kk......kk', 'kwk....kwk', '.kwk..kwk.', '..kwkkwk..', '...kwwk...', '...kwwk...', '..kwkkwk..', 'kkmk..kmkk', 'kmk....kmk', 'kk......kk'],
  'sala-reliquia': ['..k....k..', '.kyk..kyk.', '..kykkyk..', '...kyyk...', '..kkvvkk..', '.kvvwvvvk.', '.kvwvvvvk.', '.kvvvvvvk.', '..kvvvvk..', '...kkkk...'],
  'sala-jefe': ['.ky.yy.yk.', '.kyyyyyyk.', '..kkkkkk..', '.kwwwwwwk.', 'kwkkwwkkwk', 'kwkkwwkkwk', 'kwwwkkwwwk', '.kwwwwwwk.', '..kwkwkk..', '...kkkk...'],
};
AS_PIX['clase-sanador'][7] = '.kpppppppk';
Object.assign(AS_PIX, {
  'clase-brujo': ['..kkkkkk..', '.kvvvvvvk.', 'kvvvvvvvvk', 'kvkkvvkkvk', 'kvkekvkekk', 'kvvvvvvvvk', '.kvvkkvvk.', '..kkvvkk..', '...kkkk...', '..........'],
  pluma: ['........k.', '.......ky.', '......kyk.', '.....kyyk.', '....kyyok.', '...kyyok..', '..kyyok...', '.kyyok....', 'kook......', 'kk........'],
  anuncio: ['kkkkkkkkkk', 'kwwwwwwwwk', 'kwkwwwwwwk', 'kwkkwwwwwk', 'kwkkkwwwwk', 'kwkkwwwwwk', 'kwkwwwwwwk', 'kwwwwwwwwk', 'kkkkkkkkkk', '..........'],
  tienda: ['.kkkkkkkk.', 'krwrwrwrwk', 'kwrwrwrwrk', 'kkkkkkkkkk', '.kssssss..', '.kskksskk.', '.ksmmssmk.', '.ksmmssmk.', '.kkkkkkkk.', '..........'],
  altar: ['....kk....', '...kvvk...', '..kvwvvk..', '...kvvk...', '..kssssk..', '.kssssssk.', '..kggggk..', '..kggggk..', '.kssssssk.', 'kkkkkkkkkk'],
  agujero: ['..kkkkkk..', '.knnnnnnk.', 'knnnnnnnnk', 'knnkkkknnk', 'knnnnnnnnk', 'knnnnnnnnk', '.knnnnnnk.', '..kkkkkk..', '..........', '..........'],
  'equipo-casco': ['...kkkk...', '..kssssk..', '.kssssssk.', '.kssssssk.', 'kssssssssk', 'ksskkkkssk', 'kssk..kssk', 'kssssssssk', '.kkkkkkkk.', '..........'],
  'equipo-arma': ['......kk..', '.....kyk..', '....kywk..', '...kywk...', '..kywk....', 'kkkywk....', 'kmkwk.....', 'kmmkk.....', 'kmk.k.....', 'kk........'],
  'equipo-armadura': ['kk......kk', 'ksk....ksk', 'kssk..kssk', 'kssssssssk', 'ksskssksss', 'kssssssssk', '.kssssssk.', '.kssssssk.', '..kkkkkk..', '..........'],
  'equipo-guantes': ['.kk....kk.', 'kmmk..kmmk', 'kmmmkkmmmk', 'kmmmmkmmmk', 'kmmmkkmmmk', '.kmmk.kmmk', '.kmmk.kmmk', '.kmmk.kmmk', '.kkk..kkk.', '..........'],
  'equipo-pantalon': ['.kkkkkkkk.', 'kbbbbbbbbk', 'kbbbbbbbbk', 'kbbbkkbbbk', 'kbbbk.kbbk', 'kbbbk.kbbk', 'kbbbk.kbbk', 'kbbbk.kbbk', 'kkkkk.kkkk', '..........'],
  'equipo-botas': ['.kk....kk.', 'kllk..kllk', 'kllk..kllk', 'kllk..kllk', 'kllk..kllk', 'klllkklllk', 'kllllkllll', 'klllllllll', 'kkkkkkkkkk', '..........'],
  reliquia: ['....kk....', '...kvvk...', '..kvwvvk..', '.kvwvvvvk.', 'kvvvvvvvvk', '.kvvvvvvk.', '..kvvvvk..', '...kvvk...', '....kk....', '..........'],
  equipo: ['..kkkkkk..', '.kssssssk.', 'kssssssssk', 'kssssssssk', 'kssssssssk', '.kssssssk.', '..kkkkkk..', '..........', '..........', '..........'],
  yunque: ['..........', '.kkkkkkkk.', 'kssssssssk', '.kssssssk.', '...kssk...', '...kssk...', '..kssssk..', '.kssssssk.', 'kkkkkkkkkk', '..........'],
  trofeo: ['kkkkkkkkkk', 'kyyyyyyyyk', 'kkyyyyyykk', '.kyyyyyyk.', '..kyyyyk..', '...kyyk...', '....kk....', '...kyyk...', '..kyyyyk..', '.kkkkkkkk.'],
});
// las reliquias: un dibujo sencillo de su color (la letra X es el color de cada una)
const AS_PIX_X = {};
for (const k in AS_RELIQUIAS) { AS_PIX['reliquia-' + k] = ['...kkkk...', '..kXXXXk..', '.kXwXXXXk.', 'kXwXXXXXXk', 'kXXXXXXXXk', 'kXXXXXXXXk', 'kXXXXXXXXk', '.kXXXXXXk.', '..kXXXXk..', '...kkkk...']; AS_PIX_X['reliquia-' + k] = AS_RELIQUIAS[k].col; }
const AS_ICO_IMG = {};
function asCargaIconos() {
  // solo los que ya hizo Yoshi (AS_ICONOS lo escribe sprites.py --todos en sprites-datos.js): así no se piden archivos que no existen
  for (const n of (typeof AS_ICONOS !== 'undefined' ? AS_ICONOS : [])) {
    const im = new Image();
    im.onload = () => { AS_ICO_IMG[n] = im; };
    im.src = NUCLEO.ruta('img/icono-' + n + '.png');   // con su huella o su ?v= (NUCLEO.ruta, ADR 276)
  }
}
// pinta el icono n en una caja de lado L centrada en (cx, cy)
function asIcono(c, n, cx, cy, L) {
  c.imageSmoothingEnabled = false;
  const im = AS_ICO_IMG[n];
  const par = typeof AS_BCTX !== 'undefined' && c === AS_BCTX;   // en el lienzo del juego, múltiplos de 2 para caer en píxeles enteros
  if (im) { let k = Math.max(1, Math.floor(L / Math.max(im.width, im.height))); if (par) k = Math.max(2, Math.floor(k / 2) * 2); c.drawImage(im, Math.round(cx - im.width * k / 2), Math.round(cy - im.height * k / 2), im.width * k, im.height * k); return; }
  const filas = AS_PIX[n] || AS_PIX[n.split('-')[0]]; if (!filas) return;   // sin dibujo propio: el genérico de su familia (reliquia, equipo…)
  let k = Math.max(1, Math.floor(L / 10)); if (par) k = Math.max(2, Math.floor(k / 2) * 2);
  const x0 = Math.round(cx - 5 * k), y0 = Math.round(cy - 5 * k);
  filas.forEach((f, y) => {
    for (let x = 0; x < f.length; x++) {
      const ch = f[x]; if (ch === '.') continue;
      c.fillStyle = ch === 'X' ? AS_PIX_X[n] : AS_PAL[ch] || '#000';
      c.fillRect(x0 + x * k, y0 + y * k, k, k);
    }
  });
}

;
// Fans of Kingdom · SONIDOS: los efectos propios (hechos con tone y noise del motor de core, sin archivos) y qué música suena.
// Las canciones son las de la serie (core/js/serie/canciones.js): la del menú en la portada, la de los Animales Locos en la tienda
// y el mapa, la de los jefes contra el jefe del piso y las sintonías de ganar o perder.
'use strict';
Object.assign(SFX, {
  asCompra: () => { tone(520, 780, 0.08, 'triangle', 0.08); tone(1040, 1040, 0.06, 'sine', 0.05, 0.06); },
  asSube: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.1, 'triangle', 0.07, i * 0.05)),
  asRefresca: () => { noise(0.12, 0.06, 2600, 'bandpass'); tone(400, 700, 0.1, 'sine', 0.05); },
  asNoVale: () => { tone(230, 170, 0.12, 'square', 0.05); },
  asEspada: () => { noise(0.06, 0.07, 3800, 'highpass'); tone(260, 140, 0.06, 'square', 0.04); },
  asFlecha: () => { noise(0.08, 0.04, 6000, 'highpass'); tone(900, 1400, 0.05, 'sine', 0.03); },
  asMagia: () => { tone(700, 1200, 0.16, 'sine', 0.05); tone(1400, 900, 0.12, 'triangle', 0.03, 0.05); },
  asBomba: () => { noise(0.35, 0.14, 420); tone(140, 50, 0.3, 'triangle', 0.1); },
  asCura: () => [784, 988, 1318].forEach((f, i) => tone(f, f * 1.02, 0.1, 'sine', 0.04, i * 0.05)),
  asMuere: () => { tone(330, 110, 0.25, 'square', 0.05); noise(0.15, 0.05, 800); },
  asEscudo: () => { tone(600, 900, 0.12, 'triangle', 0.05); tone(900, 900, 0.1, 'sine', 0.04, 0.08); },
  asCofre: () => { [659, 784, 988, 1318].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.08, i * 0.06)); noise(0.4, 0.05, 7000, 'highpass', 0.1); },
  asPaso: () => { tone(330, 300, 0.05, 'triangle', 0.05); },
  asLucha: () => { [392, 392, 523].forEach((f, i) => tone(f, f, 0.1, 'square', 0.06, i * 0.1)); noise(0.3, 0.06, 1800, 'bandpass', 0.2); },
});
Object.assign(THROTTLE, { asEspada: 45, asFlecha: 45, asMagia: 60, asBomba: 80, asCura: 90, asMuere: 60, asEscudo: 150 });

// la música que debe sonar: el bucle la pone en cuanto el audio arranca (el navegador espera al primer toque) y no corta las sintonías
const AS_MUS = { quiere: 'menu' };
function asMusica(nombre) { AS_MUS.quiere = nombre && TRACKS[nombre] ? nombre : 'menu'; }
function asSintonia(nombre) { if (AC && M.bus && TRACKS[nombre]) musicSet(nombre); }
function asMusicaBucle() {
  if (!AC || !M.bus) return;
  if (M.trk && M.trk.once) return;
  if (M.name !== AS_MUS.quiere) musicSet(AS_MUS.quiere);
  M.tmT = 1;
}

;
// Fans of Kingdom · COMBATE: la batalla automática. Los héroes salen de su casilla de la cuadrícula (4x8, a la izquierda) y los
// enemigos de sus puntos rojos (a la derecha); cada uno busca al rival más cercano, anda hasta tenerlo a tiro y ataca: cuerpo a
// cuerpo, flecha, bola mágica, bomba en área o cura. Aquí se aplican las 7 clases (AS_CLASES, con sus habilidades cada pocos
// segundos), las reliquias, el equipo (SAVE.equipo, en %), los críticos y esquivas, y el oro que suelta cada enemigo.
'use strict';
const AS_ARENA = { x: 0, y: 94, w: 540, h: 596 };
// el centro (los pies) de cada casilla de la cuadrícula de los héroes
function asCelda(col, fila) { return [44 + col * 66, AS_ARENA.y + 100 + Math.round(fila * (AS_ARENA.h - 150) / 7 / 2) * 2]; }   // 4 columnas x 8 filas repartidas por el alto de la arena
let AS_B = null;   // la batalla en curso
let AS_ID = 0;

// ¿qué clases están activas con este equipo? cuenta = héroes DISTINTOS por clase; act = nivel de cada habilidad (1, 2…)
function asSinergias(equipo) {
  const cuenta = {}, vistos = {};
  for (const h of equipo) { if (vistos[h.tipo]) continue; vistos[h.tipo] = 1; for (const k of AS_HEROES[h.tipo].clases) cuenta[k] = (cuenta[k] || 0) + 1; }
  const act = {};
  for (const k in AS_CLASES) { let n = 0; for (const u of AS_CLASES[k].umbral) if ((cuenta[k] || 0) >= u) n++; if (n) act[k] = n; }
  return { cuenta, act };
}
function asValorClase(k) { const n = AS_B && AS_B.sin[k]; return n ? AS_CLASES[k].v[n - 1] : 0; }
function asTiene(reliq) { return AS_P && AS_P.reliquias.includes(reliq); }

function asUnidad(lado, tipo, def, mult, pos, escala) {
  return { id: ++AS_ID, lado, tipo, def, x: pos[0], y: pos[1], max: Math.round(def.vida * mult.vida), vida: Math.round(def.vida * mult.vida),
    dano: def.dano * mult.dano, cada: def.cada / (mult.prisa || 1), alcance: def.alcance, vel: def.vel * (mult.botas || 1), area: def.area || 0,
    defensa: mult.defensa || 0, critico: mult.critico || 0, danoCrit: mult.danoCrit || 0, reflejo: mult.reflejo || 0, esquiva: mult.esquiva || 0,
    cd: 0.3 + Math.random() * 0.5, anim: 'reposo', tAnim: Math.random(), dura: 0.4, golpeYa: false, destello: 0, escudo: 0, tEscudo: 0,
    veneno: 0, tVeneno: 0, lento: 0, muerta: false, alfa: 1, escala: escala || 1, salto: !!def.salto, clases: AS_HEROES[tipo] ? AS_HEROES[tipo].clases : [], tHab: {} };
}

function asEmpiezaBatalla(enemigos) {
  const P = AS_P, sin = asSinergias(P.equipo).act, E = asStatsEquipo();
  const u = [];
  for (const h of P.equipo) {
    const d = AS_HEROES[h.tipo];
    const m = { vida: (1 + E.vida / 100) * (asTiene('coraza') ? 1.25 : 1), dano: (1 + E.ataque / 100) * (asTiene('zelote') ? 1.1 : 1), prisa: 1 + E.velAtaque / 100, botas: (1 + E.velMov / 100) * (asTiene('botas') ? 1.35 : 1),
      defensa: E.defensa / 100, critico: E.critico / 100 + (asTiene('mortal') ? 0.15 : 0), danoCrit: E.danoCrit / 100, reflejo: E.reflejo / 100 + (asTiene('reflejo') ? 0.1 : 0), esquiva: 0 };
    if (sin.luchador && d.clases.includes('luchador')) m.dano *= 1 + asValorClaseDe(sin, 'luchador') / 100;
    if (sin.tirador && d.clases.includes('tirador')) m.prisa *= 1 + asValorClaseDe(sin, 'tirador') / 100;
    if (asTiene('tenacidad') && d.clases.includes('luchador')) m.vida *= 1.25;
    if (asTiene('esprint') && d.clases.includes('asesino')) { m.prisa *= 1.3; m.botas *= 1.3; }
    if (asTiene('espinas') && d.clases.includes('tanque')) m.reflejo += 0.2;
    if (asTiene('escondite') && d.clases.includes('sanador')) m.esquiva = 0.3;
    const un = asUnidad('heroe', h.tipo, d, m, asCelda(h.celda[0], h.celda[1]));
    if (asTiene('carton')) un.escudo = Math.round(un.max * 0.2);
    un.equipo = h;
    u.push(un);
  }
  for (const e of enemigos) u.push(asUnidad('enemigo', e.tipo, AS_ENEMIGOS[e.tipo], { vida: e.fuerza, dano: Math.sqrt(e.fuerza) * (e.jefe ? 1.3 : 1) }, e.pos, e.escala));
  AS_B = { u, proy: [], nums: [], parts: [], rayos: [], t: 0, fin: null, tFin: 0, sin, tHab: {} };
  play('asLucha');
}
function asValorClaseDe(sin, k) { return sin[k] ? AS_CLASES[k].v[sin[k] - 1] : 0; }

function asVivos(lado) { return AS_B.u.filter(u => !u.muerta && u.lado === lado); }
function asRivales(u) { return asVivos(u.lado === 'heroe' ? 'enemigo' : 'heroe'); }
function asObjetivo(u) {
  const rivales = asRivales(u);
  if (!rivales.length) return null;
  if (u.salto) return rivales.reduce((a, b) => (u.lado === 'heroe' ? b.x > a.x : b.x < a.x) ? b : a);   // el asesino va a por el de más atrás
  let mejor = null, dm = 1e9;
  for (const r of rivales) { const d = Math.hypot(r.x - u.x, (r.y - u.y) * 1.3); if (d < dm) { dm = d; mejor = r; } }
  return mejor;
}
function asMasHerido(lado) {
  let mejor = null, pm = 0.98;
  for (const a of asVivos(lado)) { const p = a.vida / a.max; if (p < pm) { pm = p; mejor = a; } }
  return mejor;
}
function asNumero(x, y, txt, col, grande) { AS_B.nums.push({ x: x + rand(-6, 6), y, txt, col, t: 0, grande: !!grande }); }
function asChispas(x, y, col, n) { for (let i = 0; i < n; i++) AS_B.parts.push({ x, y, vx: rand(-90, 90), vy: rand(-140, -30), col, t: 0, vida: rand(0.25, 0.5), l: rand(2, 4) }); }
function asAlto(u) { return asAltoMuneco(u.tipo, u.escala); }

function asDana(de, a, dano, tipoGolpe) {
  if (!a || a.muerta) return;
  if (a.esquiva && Math.random() < a.esquiva) { asNumero(a.x, a.y - asAlto(a) - 4, tr('esquiva'), '#9fd4ff'); return; }
  let d = dano * rand(0.9, 1.1) * asMuerteSubita(), crit = false;
  if (de && de.critico && Math.random() < de.critico) { d *= 2 + (de.danoCrit || 0); crit = true; }
  if (de && de.lado === 'heroe' && asTiene('furia') && de.vida < de.max * 0.3) d *= 1.3;
  if (a.defensa) d *= Math.max(0.3, 1 - a.defensa);
  d = Math.max(1, Math.round(d));
  if (a.escudo > 0) { const q = Math.min(a.escudo, d); a.escudo -= q; d -= q; if (!d) { asNumero(a.x, a.y - asAlto(a), tr('bloqueo'), '#9fd4ff'); return; } }
  a.vida -= d; a.destello = 0.16;
  if (a.anim !== 'ataque' && a.anim !== 'muerte') { a.anim = 'golpe'; a.tAnim = 0; }
  asNumero(a.x, a.y - asAlto(a) - 4, '-' + d, a.lado === 'heroe' ? '#ff6a5a' : crit ? '#ffd23a' : '#fff', crit);
  if (crit) asNumero(a.x, a.y - asAlto(a) - 22, tr('¡crítico!'), '#ffd23a');
  asChispas(a.x, a.y - asAlto(a) * 0.5, tipoGolpe === 'magia' ? '#ffb347' : '#fff', 4);
  if (de && a.reflejo) { de.vida -= Math.max(1, Math.round(d * a.reflejo)); if (de.vida <= 0) asMuere(de); }
  if (de && de.lado === 'heroe' && asTiene('helado') && de.clases.includes('mago') && Math.random() < 0.3) a.lento = 2;
  if (a.vida <= 0) asMuere(a);
}
// para que ningún combate se eternice: desde el segundo 40 todo pega cada vez más
function asMuerteSubita() { return AS_B && AS_B.t > 40 ? 1 + (AS_B.t - 40) / 8 : 1; }
function asMuere(u) {
  if (u.muerta) return;
  u.muerta = true; u.vida = 0; u.anim = 'muerte'; u.tAnim = 0; play('asMuere');
  asChispas(u.x, u.y - 20, u.lado === 'heroe' ? '#ffd0d0' : '#ffe27a', 10);
  if (u.lado === 'enemigo' && AS_P) { AS_P.oroBatalla += AS_CFG.oroPorMuerte; asApuntaStat('enemigos', 1); AS_B.parts.push({ x: u.x, y: u.y - 10, vx: 0, vy: -50, col: '#ffd23a', t: 0, vida: 0.6, l: 4, moneda: true }); }
}
function asCura(a, cant) {
  if (!a || a.muerta) return;
  const c = Math.max(1, Math.round(cant));
  a.vida = Math.min(a.max, a.vida + c);
  asNumero(a.x, a.y - asAlto(a) - 4, '+' + c, '#7dff8a');
  for (let i = 0; i < 5; i++) AS_B.parts.push({ x: a.x + rand(-10, 10), y: a.y - rand(0, 24), vx: 0, vy: -rand(30, 60), col: '#9dffb0', t: 0, vida: 0.6, l: 3 });
}
// el momento del golpe de cada ataque
function asImpacto(u) {
  const ob = u.ob; if (!ob) return;
  const t = u.def.ataque;
  if (t === 'cuerpo') {
    if (u.area) { for (const r of asRivales(u)) if (Math.hypot(r.x - ob.x, r.y - ob.y) < u.area) asDana(u, r, u.dano); }
    else asDana(u, ob, u.dano);
    play('asEspada');
  } else if (t === 'cura') { if (u.curaA) { asCura(u.curaA, u.dano * 1.4); play('asCura'); } }
  else {
    const altura = asAlto(u) * 0.55;
    AS_B.proy.push({ x: u.x + (u.lado === 'heroe' ? 10 : -10), y: u.y - altura, ob, de: u, tipo: t, dano: u.dano, area: u.area,
      x0: u.x, y0: u.y - altura, t: 0, dura: t === 'bomba' ? 0.7 : 0.3 + Math.hypot(ob.x - u.x, ob.y - u.y) / 700, perfora: t === 'flecha' && asTiene('perforar') && u.clases.includes('tirador') });
    play(t === 'flecha' ? 'asFlecha' : t === 'bomba' ? 'asBomba' : 'asMagia');
  }
}

/* ---------- las habilidades de las clases, cada pocos segundos ---------- */
function asHabilidades(dt) {
  const B = AS_B, H = B.tHab, heroes = asVivos('heroe'), enem = asVivos('enemigo');
  if (!heroes.length || !enem.length) return;
  const de = k => heroes.filter(u => u.clases.includes(k));
  const cada = (k, s) => { H[k] = (H[k] || 0) + dt; if (H[k] >= s) { H[k] = 0; return true; } return false; };
  if (B.sin.tanque && cada('tanque', 6)) { for (const u of de('tanque')) u.escudo = Math.max(u.escudo, Math.round(u.max * asValorClase('tanque') / 100)); play('asEscudo'); }
  if (B.sin.asesino && cada('asesino', 12)) {
    for (const u of de('asesino')) { const r = pick(enem); if (r) { r.veneno = r.max * asValorClase('asesino') / 100; r.tVeneno = 3; B.proy.push({ x: u.x, y: u.y - 20, ob: r, de: u, tipo: 'dardo', dano: 0, x0: u.x, y0: u.y - 20, t: 0, dura: 0.3 }); } }
    play('asFlecha');
  }
  if (B.sin.mago && cada('mago', 6)) {
    for (const u of de('mago')) { let desde = u, lista = shuffle(enem.slice()).slice(0, 3); for (const r of lista) { B.rayos.push({ x1: desde.x, y1: desde.y - asAlto(desde) * 0.6, x2: r.x, y2: r.y - asAlto(r) * 0.5, t: 0 }); asDana(u, r, u.dano * asValorClase('mago') / 100, 'magia'); desde = r; } }
    play('asMagia');
  }
  if (B.sin.sanador && cada('sanador', 3)) { for (const u of de('sanador')) { const a = asMasHerido('heroe') || pick(heroes); asCura(a, a.max * asValorClase('sanador') / 100); } play('asCura'); }
  if (B.sin.brujo && cada('brujo', 6)) {
    for (const u of de('brujo')) for (let i = 0; i < asValorClase('brujo'); i++) { const r = pick(enem); if (r) B.proy.push({ x: u.x, y: u.y - 24, ob: r, de: u, tipo: 'sombra', dano: u.dano * 0.6 * (asTiene('sombra') ? 1.5 : 1), x0: u.x, y0: u.y - 24 - i * 6, t: -i * 0.08, dura: 0.5 }); }
    play('asMagia');
  }
}

function asAvanzaUnidad(u, dt) {
  u.tAnim += dt; u.destello = Math.max(0, u.destello - dt);
  if (u.muerta) { if (u.tAnim > 1.1) u.alfa = Math.max(0, u.alfa - dt * 2); return; }
  if (u.tVeneno > 0) { u.tVeneno -= dt; u.vida -= u.veneno * dt; if (Math.random() < dt * 2) asNumero(u.x, u.y - 30, '-' + Math.ceil(u.veneno), '#b56bff'); if (u.vida <= 0) { asMuere(u); return; } }
  if (u.lento > 0) u.lento -= dt;
  if (u.lado === 'heroe' && asTiene('tirita') && u.vida < u.max) u.vida = Math.min(u.max, u.vida + u.max * 0.02 * dt);   // la tirita regenera
  const frenado = u.lento > 0 ? 0.6 : 1;
  if (u.anim === 'ataque') {   // atacando: la animación manda; el golpe cae a mitad
    if (!u.golpeYa && u.tAnim >= u.dura * 0.6) { u.golpeYa = true; asImpacto(u); }
    if (u.tAnim >= u.dura) { u.anim = 'reposo'; u.tAnim = 0; }
    return;
  }
  if (u.anim === 'golpe' && u.tAnim < 0.22) return;
  u.cd -= dt * frenado;
  let ob = null;
  if (u.def.ataque === 'cura') { u.curaA = asMasHerido(u.lado); if (u.curaA) ob = u.curaA; }
  if (!ob) { u.curaA = null; ob = asObjetivo(u); }
  u.ob = ob;
  if (!ob) { if (u.anim !== 'reposo') { u.anim = 'reposo'; u.tAnim = 0; } return; }
  const dx = ob.x - u.x, dy = ob.y - u.y, d = Math.hypot(dx, dy);
  if (d > u.alcance) {
    const v = u.vel * (u.salto ? 2.6 : 1) * frenado;
    u.x += (dx / d) * v * dt; u.y += (dy / d) * v * dt;
    if (u.anim !== 'andar') { u.anim = 'andar'; u.tAnim = 0; }
  } else {
    u.salto = false;
    if (u.anim === 'andar') { u.anim = 'reposo'; u.tAnim = 0; }
    if (u.cd <= 0) { u.cd = u.cada; u.anim = 'ataque'; u.tAnim = 0; u.dura = Math.min(0.5, Math.max(0.3, u.cada * 0.5)); u.golpeYa = false; }
  }
}
// que no se amontonen
function asSepara(dt) {
  const v = AS_B.u.filter(u => !u.muerta);
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
    const a = v[i], b = v[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = 22 * Math.max(a.escala, b.escala);
    if (d < min) { const p = (min - d) / 2 * Math.min(1, dt * 12); a.x -= dx / d * p; a.y -= dy / d * p; b.x += dx / d * p; b.y += dy / d * p; }
  }
  for (const u of v) { u.x = clamp(u.x, 20, AS_ARENA.w - 20); u.y = clamp(u.y, AS_ARENA.y + 90, AS_ARENA.y + AS_ARENA.h - 6); }
}
function asAvanzaProyectiles(dt) {
  for (const p of AS_B.proy) {
    p.t += dt; if (p.t < 0) continue;
    const ob = p.ob, tx = ob.x, ty = ob.y - asAlto(ob) * 0.5, k = Math.min(1, p.t / p.dura);
    p.x = lerp(p.x0, tx, k); p.y = lerp(p.y0, ty, k) - (p.tipo === 'bomba' ? Math.sin(k * Math.PI) * 60 : 0);
    if ((p.tipo === 'magia' || p.tipo === 'sombra') && Math.random() < 0.6) AS_B.parts.push({ x: p.x, y: p.y, vx: rand(-20, 20), vy: rand(-20, 20), col: p.tipo === 'sombra' ? '#b56bff' : p.de.lado === 'enemigo' ? '#ff5050' : '#ffa030', t: 0, vida: 0.3, l: 3 });
    if (k >= 1) {
      p.fin = true;
      if (p.tipo === 'dardo') continue;
      if (p.area) {
        for (const r of asRivales(p.de)) if (Math.hypot(r.x - tx, r.y - ob.y) < p.area) asDana(p.de, r, p.dano, 'magia');
        AS_B.parts.push({ x: tx, y: ob.y, onda: p.area, t: 0, vida: 0.35, col: p.tipo === 'bomba' ? '#ffcf5a' : '#ffa030' });
        asChispas(tx, ty, '#ffcf5a', 12);
      } else {
        asDana(p.de, ob, p.dano, p.tipo);
        if (p.perfora) { const otro = asRivales(p.de).filter(r => r !== ob).sort((a, b) => Math.hypot(a.x - tx, a.y - ob.y) - Math.hypot(b.x - tx, b.y - ob.y))[0]; if (otro && Math.hypot(otro.x - tx, otro.y - ob.y) < 70) asDana(p.de, otro, p.dano * 0.7, 'flecha'); }
      }
    }
  }
  AS_B.proy = AS_B.proy.filter(p => !p.fin);
}
function asAvanzaBatalla(dt) {
  const B = AS_B; if (!B) return;
  B.t += dt;
  for (const u of B.u) asAvanzaUnidad(u, dt);
  if (!B.fin) asHabilidades(dt);
  asSepara(dt);
  asAvanzaProyectiles(dt);
  for (const n of B.nums) { n.t += dt; n.y -= dt * 34; }
  B.nums = B.nums.filter(n => n.t < 0.9);
  for (const p of B.parts) { p.t += dt; if (!p.onda) { p.x += p.vx * dt; p.y += p.vy * dt; if (!p.moneda) p.vy += 300 * dt; } }
  B.parts = B.parts.filter(p => p.t < p.vida);
  for (const r of B.rayos) r.t += dt;
  B.rayos = B.rayos.filter(r => r.t < 0.25);
  if (!B.fin) {
    if (!asVivos('enemigo').length) B.fin = 'victoria';
    else if (!asVivos('heroe').length || B.t > AS_CFG.limiteCombate) B.fin = 'derrota';
  } else B.tFin += dt;
}

;
// Fans of Kingdom · PARTIDA: una bajada a la mazmorra. La mazmorra es una tira de niveles (salas) con el jefe al final: en cada nivel
// hay de 1 a 3 salas (combate, cofre, altar de reliquias o vacía) y el jugador elige con las flechas de la arena. El oro, la tienda
// (5 héroes con su precio; cada compra añade OTRO muñeco a la cuadrícula, también si ya lo tienes), mejorar y refrescar la tienda,
// mover y vender héroes, las reliquias, y qué pasa al ganar o perder (perder acaba la partida: no hay corazones).
'use strict';
let AS_P = null;

function asNuevaPartida(zona) {
  AS_P = { zona: zona || 0, oro: AS_CFG.oro, plumas: 0, nivelTienda: 1, oferta: [], equipo: [], reliquias: [], mapa: null, nodo: null,
    nivel: 0, combates: 0, estado: 'elegir', vel: 1, oroBatalla: 0, camino: null, objetos: [], cofre: null, t: 0 };
  asNuevaMazmorra();
  AS_P.nodo.hecho = true;
  asLlenaOferta();
  SAVE.partidas++; asGuarda();
}
function asZona() { return AS_ZONAS[AS_P.zona]; }

/* ---------- la mazmorra: columnas de salas unidas por pasillos ---------- */
function asNuevaMazmorra() {
  const Z = asZona(), C = Z.niveles + 1, cols = [];
  for (let c = 0; c < C; c++) {
    const n = c === 0 || c === C - 1 ? 1 : 1 + (Math.random() < 0.75 ? 1 : 0) + (Math.random() < 0.4 ? 1 : 0);
    const col = [];
    for (let i = 0; i < n; i++) {
      let tipo = 'combate';
      if (c === C - 1) tipo = 'jefe';
      else if (c === 0) tipo = 'vacia';
      else if (c > 1) { const r = Math.random(), S = AS_SALAS; tipo = r < S.combate ? 'combate' : r < S.combate + S.cofre ? 'cofre' : r < S.combate + S.cofre + S.altar ? 'altar' : 'vacia'; }
      col.push({ c, i, n, tipo, sig: [], hecho: false });
    }
    if (c > 0 && c < C - 1 && Math.random() < 0.7 && !col.some(x => x.tipo === 'combate')) col[0].tipo = 'combate';
    cols.push(col);
  }
  for (let c = 0; c < C - 1; c++) {   // pasillos: cada sala lleva a 1-3 de la columna siguiente y a todas se puede llegar
    const a = cols[c], b = cols[c + 1];
    a.forEach((n, i) => {
      const j = Math.round(i * (b.length - 1) / Math.max(1, a.length - 1)); n.sig.push(j);
      for (const d of [-1, 1]) if (b[j + d] && Math.random() < 0.55) n.sig.push(j + d);
    });
    b.forEach((_, j) => { if (!a.some(n => n.sig.includes(j))) a[Math.min(a.length - 1, Math.round(j * (a.length - 1) / Math.max(1, b.length - 1)))].sig.push(j); });
    a.forEach(n => { n.sig = [...new Set(n.sig)].sort((x, y) => x - y); });
  }
  AS_P.mapa = cols; AS_P.nodo = cols[0][0];
}
// las salas a las que se puede ir ahora, con su flecha: 1 → derecha; 2 → arriba y abajo; 3 → arriba, derecha y abajo
function asSalidas() {
  const P = AS_P, n = P.nodo;
  if (!n || !n.hecho || P.estado !== 'elegir') return [];
  const sig = n.sig.map(j => P.mapa[n.c + 1][j]);
  const flechas = sig.length === 1 ? ['der'] : sig.length === 2 ? ['arr', 'aba'] : ['arr', 'der', 'aba'];
  return sig.map((s, i) => ({ nodo: s, flecha: flechas[i] }));
}
function asIrA(nodo) {
  const P = AS_P;
  if (!asSalidas().some(s => s.nodo === nodo)) { play('asNoVale'); return; }
  P.estado = 'camino'; P.camino = { a: nodo, t: 0, dura: 1.3 }; play('asPaso');
}
// el grupo ha llegado a la sala nueva
function asLlega() {
  const P = AS_P, n = P.camino.a;
  P.nodo = n; P.nivel = n.c; P.camino = null;
  if (n.tipo === 'combate' || n.tipo === 'jefe') {
    P.estado = 'tienda'; asLlenaOferta(); asPreparaCombate();
    asMusica(n.tipo === 'jefe' ? 'boss' : 'animales');
    if (n.tipo === 'jefe') { asAviso(tr('¡LLEGA EL JEFE!'), false, true); asConsejo('jefe'); } else asConsejo('tienda2');
  } else if (n.tipo === 'cofre') { P.estado = 'cofre'; P.cofre = { t: 0, abierto: false, oro: rand(AS_CFG.oroCofre[0], AS_CFG.oroCofre[1] + 1) | 0, plumas: rand(AS_CFG.plumasCofre[0], AS_CFG.plumasCofre[1] + 1) | 0 }; play('asPaso'); asConsejo('cofre'); }
  else if (n.tipo === 'altar') { P.estado = 'altar'; P.altar = { t: 0 }; asConsejo('altar'); setTimeout(() => { if (AS_P === P && P.estado === 'altar') asVentanaReliquias(() => asSalaHecha()); }, 900); }
  else asSalaHecha();
}
function asSalaHecha() { AS_P.nodo.hecho = true; AS_P.estado = 'elegir'; asMusica('animales'); asConsejo('flechas'); }

/* ---------- la tienda ---------- */
function asLlenaOferta() {
  const P = AS_P, n = P.nivelTienda, tipos = Object.keys(AS_HEROES).filter(asHay);
  P.oferta = [];
  for (let i = 0; i < AS_TIENDA.huecos; i++) {
    const pesos = tipos.map(t => AS_TIENDA.peso(AS_HEROES[t].precio, n)), total = pesos.reduce((a, b) => a + b, 0);
    let r = Math.random() * total, k = 0;
    while (k < tipos.length - 1 && r >= pesos[k]) { r -= pesos[k]; k++; }
    P.oferta.push(tipos[k] || null);
  }
}
function asCeldaLibre() {
  for (let col = AS_COLS - 1; col >= 0; col--) for (const f of [3, 4, 2, 5, 1, 6, 0, 7]) if (!AS_P.equipo.some(h => h.celda[0] === col && h.celda[1] === f)) return [col, f];
  return null;
}
// ¿se puede comprar? devuelve el motivo si no
function asPorQueNo(i) {
  const tipo = AS_P.oferta[i]; if (!tipo) return 'vacio';
  if (AS_P.oro < AS_HEROES[tipo].precio) return 'oro';
  if (!asCeldaLibre()) return 'lleno';
  return null;
}
function asCompra(i) {
  const no = asPorQueNo(i), tipo = AS_P.oferta[i];
  if (no) {
    play('asNoVale');
    if (no === 'oro') asAviso(tr('No tienes oro suficiente'));
    else if (no === 'lleno') asAviso(tr('La cuadrícula está llena'));
    return false;
  }
  AS_P.oro -= AS_HEROES[tipo].precio;
  AS_P.equipo.push({ tipo, celda: asCeldaLibre(), brillo: 1 });
  AS_P.oferta[i] = null; play('asCompra');
  asConsejo(AS_P.equipo.length === 1 ? 'mover' : AS_P.equipo.length === 2 ? 'clases' : 'repetir');
  return true;
}
function asPrecioVenta(h) { return Math.max(1, Math.ceil(AS_HEROES[h.tipo].precio / 2)); }
function asVende(h) {
  if (AS_P.equipo.length <= 1) { play('asNoVale'); asAviso(tr('Te quedarías sin equipo')); return; }
  AS_P.oro += asPrecioVenta(h); AS_P.equipo = AS_P.equipo.filter(x => x !== h); play('asCompra');
}
function asMueve(h, celda) {
  const otro = AS_P.equipo.find(x => x !== h && x.celda[0] === celda[0] && x.celda[1] === celda[1]);
  if (otro) otro.celda = h.celda;
  h.celda = celda; play('asPaso');
}
function asCosteMejora() { return AS_TIENDA.mejorar[AS_P.nivelTienda - 1] || 0; }
function asMejoraTienda() {
  if (AS_P.nivelTienda >= AS_TIENDA.nivelMax) { play('asNoVale'); asAviso(tr('La tienda ya está al máximo')); return; }
  const c = asCosteMejora();
  if (AS_P.oro < c) { play('asNoVale'); asAviso(tr('No tienes oro suficiente')); return; }
  AS_P.oro -= c; AS_P.nivelTienda++; play('asSube'); asAviso(tr('¡Tienda mejorada! Nivel {n}: salen héroes mejores', { n: AS_P.nivelTienda }), true);
}
function asRefresca() {
  if (AS_P.oro < AS_TIENDA.refrescar) { play('asNoVale'); asAviso(tr('No tienes oro suficiente')); return; }
  AS_P.oro -= AS_TIENDA.refrescar; asLlenaOferta(); play('asRefresca');
}

/* ---------- los combates ---------- */
// dónde van a salir los enemigos: puntos rojos repartidos por la mitad derecha, que no se pisen
function asPuntosEnemigos(n) {
  const pts = [], A = AS_ARENA;
  for (let i = 0; i < n * 20 && pts.length < n; i++) {
    const p = [rand(300, 506), rand(A.y + 110, A.y + A.h - 40)];
    if (!pts.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 58)) pts.push(p);
  }
  return pts;
}
function asOleada() {
  const P = AS_P, Z = asZona(), n = P.nodo, lista = Z.enemigos.filter(asHay), sale = [];
  if (n.tipo === 'jefe' && asHay(Z.jefe.tipo)) {
    const pts = asPuntosEnemigos(3);
    sale.push({ tipo: Z.jefe.tipo, fuerza: Z.jefe.fuerza * Z.fuerza(P.nivel), escala: Z.jefe.escala, pos: [400, AS_ARENA.y + AS_ARENA.h / 2], jefe: true });
    for (const p of pts.slice(0, 2)) if (lista.length) sale.push({ tipo: pick(lista), fuerza: Z.fuerza(P.nivel), pos: p });
    return sale;
  }
  const pts = asPuntosEnemigos(Z.cuantos(P.nivel));
  for (const p of pts) if (lista.length) sale.push({ tipo: pick(lista), fuerza: Z.fuerza(P.nivel), pos: p });
  return sale;
}
function asPreparaCombate() { AS_P.proxima = asOleada(); }   // los puntos rojos (o el jefe) se ven antes de luchar
function asLucha() {
  const P = AS_P;
  if (!P.equipo.length) { play('asNoVale'); asAviso(tr('Compra al menos un héroe')); return; }
  P.estado = 'batalla'; P.oroBatalla = 0;
  asEmpiezaBatalla(P.proxima || asOleada());
  asConsejo('batalla');
  // los logros de «lucha con N»
  const { cuenta } = asSinergias(P.equipo);
  SAVE.stats.maxEquipo = Math.max(SAVE.stats.maxEquipo || 0, P.equipo.length);
  for (const k in cuenta) SAVE.stats.maxClase[k] = Math.max(SAVE.stats.maxClase[k] || 0, cuenta[k]);
}
// la batalla ha acabado (lo llama el bucle cuando AS_B.fin lleva un rato puesto)
function asTrasBatalla() {
  const P = AS_P, fin = AS_B.fin, jefe = P.nodo.tipo === 'jefe';
  if (fin === 'victoria') {
    P.combates++;
    const oro = (jefe ? AS_CFG.oroJefe : AS_CFG.oroVictoria(P.nivel)) + (asTiene('hucha') ? 3 : 0) + P.oroBatalla;
    asSintonia('win');
    const objetos = jefe ? asPremioJefe() : [];
    asVentanaVictoria(oro, jefe ? AS_CFG.plumasJefe : 0, objetos, () => {
      AS_B = null; P.nodo.hecho = true;
      if (jefe) { asApuntaStat('jefes', 1); asTerminaZona(); return; }
      P.estado = 'elegir'; asMusica('animales'); asConsejo('flechas');
    });
  } else {
    asSintonia('lose');
    SAVE.mejor = Math.max(SAVE.mejor, P.nivel); asGuarda();
    asVentanaFin(false);
  }
}
function asPremioJefe() {
  const Z = asZona();
  return Z.rareza.map(r => asObjetoNuevo(Math.min(2, r + (Math.random() < 0.25 ? 1 : 0))));
}
// la zona entera está hecha: se abre la siguiente, se guardan los objetos y salen los logros
function asTerminaZona() {
  const P = AS_P;
  if (!SAVE.zonas.includes(P.zona)) SAVE.zonas.push(P.zona);
  if (!SAVE.stats.zonas.includes(P.zona)) SAVE.stats.zonas.push(P.zona);
  SAVE.mejor = Math.max(SAVE.mejor, P.nivel); asGuarda();
  asVentanaFin(true);
}
// lo que da el oro y las plumas durante la partida (y a las estadísticas de los logros)
function asGanaOro(n) { AS_P.oro += n; asApuntaStat('oroTotal', n); }
function asGanaPlumas(n) { AS_P.plumas += n; SAVE.plumas += n; asGuarda(); }

;
// Fans of Kingdom · PINTAR: la pantalla de juego en el lienzo de 540x960 (pintado a la mitad y ampliado entero), todo en pixel art.
// Arriba el marcador (nivel, oro, plumas) y las clases del equipo; en medio la arena (el 60 % de la pantalla) con la cuadrícula de los
// héroes, los puntos rojos de los enemigos, las flechas para elegir sala, el altar o el cofre; abajo la tienda, la batalla, el mapa o
// la escena del cofre. Cada botón se apunta en AS_BOTONES al pintarlo, para saber qué se ha tocado.
'use strict';
const AS_V = { H: 960, sc: 1, dpr: 1 };
// La letra de píxeles Jersey 10, siempre a su tamaño natural (16, o 32 en lo grande): así cada trazo cae en un píxel entero y se lee en el móvil.
// Siempre a su tamaño natural, así cada trazo cae en un píxel entero.
const AS_FUENTE = '"Jersey 10", "Courier New", monospace';
function asFuenteDe(tam) { return tam <= 34 ? `16px ${AS_FUENTE}` : `32px ${AS_FUENTE}`; }   // la de 10 no se leía en el móvil: todo va como mínimo a 16
let AS_BOTONES = [];
// colores claros, como el juego de referencia: paneles azul celeste con borde azul oscuro, fondo azul, luchar rojo, mejorar rosa, refrescar verde
const AS_COL = { tinta: '#2a3570', panel: '#a9bdf2', panel2: '#7f93e0', claro: '#dbe6ff', oscuro: '#55659e', fondo: '#4c56a8', rojo: '#e8503c', rosa: '#ff6a8a', verde: '#5bc44a', naranja: '#f08a2a', oro: '#ffd23a', gris: '#5a628f' };

// TEXTO DE PÍXELES: cada texto se dibuja una vez a su tamaño real (en píxeles del lienzo pequeño), se le quitan los grises del
// suavizado (o color o nada) y se le pone el contorno oscuro de 1 píxel; después se guarda y se pega tal cual. Así las letras son
// tan nítidas como los dibujos.
const AS_TXT = new Map(), AS_RGB = new Map();
function asRGB(col) {
  let v = AS_RGB.get(col); if (v) return v;
  const g = document.createElement('canvas').getContext('2d'); g.canvas.width = g.canvas.height = 1; g.fillStyle = col; g.fillRect(0, 0, 1, 1);
  v = g.getImageData(0, 0, 1, 1).data; AS_RGB.set(col, v); return v;
}
function asTextoImg(txt, tam, col, borde) {
  const clave = txt + '|' + tam + '|' + col + '|' + borde;
  let e = AS_TXT.get(clave); if (e) return e;
  if (AS_TXT.size > 700) AS_TXT.clear();
  const fuente = asFuenteDe(tam), px = parseInt(fuente, 10), b = borde ? (px >= 30 ? 2 : 1) : 0, pad = b + 1;
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  g.font = fuente; g.textRendering = 'optimizeSpeed';
  const w = Math.ceil(g.measureText(txt).width) + pad * 2, h = Math.ceil(px * 1.3) + pad * 2;
  cv.width = Math.max(1, w); cv.height = h;
  g.font = fuente; g.textRendering = 'optimizeSpeed'; g.textBaseline = 'middle'; g.fillStyle = '#000';
  g.fillText(txt, pad, Math.round(h / 2));
  const d = g.getImageData(0, 0, cv.width, h), a = d.data, W = cv.width, m = new Uint8Array(W * h);
  for (let i = 0; i < W * h; i++) m[i] = a[i * 4 + 3] >= 100 ? 1 : 0;
  const c1 = asRGB(col), c2 = asRGB(AS_COL.tinta);
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, o = i * 4;
    let rgb = null;
    if (m[i]) rgb = c1;
    else if (b) {
      for (let dy = -b; dy <= b && !rgb; dy++) for (let dx = -b; dx <= b; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < W && yy < h && m[yy * W + xx]) { rgb = c2; break; }
      }
    }
    if (rgb) { a[o] = rgb[0]; a[o + 1] = rgb[1]; a[o + 2] = rgb[2]; a[o + 3] = 255; } else a[o + 3] = 0;
  }
  g.putImageData(d, 0, 0);
  e = { cv, w: W, h, pad }; AS_TXT.set(clave, e); return e;
}
function asTexto(c, txt, x, y, tam, col, al, sinBorde) {
  const e = asTextoImg(String(txt), tam, col || '#fff', !sinBorde), W = e.w * 2, H = e.h * 2;
  al = al || 'center';
  let x0 = al === 'center' ? x - W / 2 : al === 'right' ? x - W + e.pad * 2 : x - e.pad * 2;
  const y0 = y - H / 2;
  c.imageSmoothingEnabled = false;
  c.drawImage(e.cv, Math.round(x0 / 2) * 2, Math.round(y0 / 2) * 2, W, H);
}
// Una línea gruesa hecha de cuadrados de píxeles (los pasillos del mapa y las flechas): sin bordes suavizados.
function asLineaPix(c, x1, y1, x2, y2, grosor, col) {
  c.fillStyle = col;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) / 2));
  for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; c.fillRect(x - grosor / 2, y - grosor / 2, grosor, grosor); }
}
// Una elipse de píxeles, rellena o solo el borde (grosor), por filas.
function asElipsePix(c, cx, cy, rx, ry, col, grosor) {
  if (rx < 2 || ry < 2) return;
  c.fillStyle = col;
  for (let dy = -ry; dy <= ry; dy += 2) {
    const hw = rx * Math.sqrt(Math.max(0, 1 - (dy / ry) * (dy / ry)));
    if (!grosor) { c.fillRect(cx - hw, cy + dy, hw * 2, 2); continue; }
    const ri = Math.max(0, ry - grosor), xi = rx - grosor, hi = Math.abs(dy) < ri ? xi * Math.sqrt(Math.max(0, 1 - (dy / ri) * (dy / ri))) : 0;
    c.fillRect(cx - hw, cy + dy, hw - hi, 2); c.fillRect(cx + hi, cy + dy, hw - hi, 2);
  }
}
// un panel de pixel art: borde oscuro de 3, luz arriba y sombra abajo
function asPanel(c, x, y, w, h, col, luz) {
  const p = v => Math.round(v / 2) * 2;   // todo en píxeles enteros del lienzo pequeño (2 unidades = 1 píxel)
  x = p(x); y = p(y); w = p(w); h = p(h);
  c.fillStyle = AS_COL.tinta; c.fillRect(x, y + 2, w, h - 4); c.fillRect(x + 2, y, w - 4, h);
  c.fillStyle = col || AS_COL.panel; c.fillRect(x + 2, y + 2, w - 4, h - 4);
  c.fillStyle = luz || 'rgba(255,255,255,0.35)'; c.fillRect(x + 2, y + 2, w - 4, 2);
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x + 2, y + h - 4, w - 4, 2);
}
function asBoton(c, id, x, y, w, h, col, txt, tam, apagado, extra) {
  const pulsado = AS_TOQUE.boton === id;
  asPanel(c, x, y + (pulsado ? 3 : 0), w, h - (pulsado ? 3 : 0), apagado ? '#7a7f99' : col);
  if (!pulsado) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x + 3, y + h, w - 6, 3); }
  if (txt) asTexto(c, txt, x + w / 2 + (extra ? 14 : 0), y + h / 2 + (pulsado ? 2 : 0), tam || 22, apagado ? '#d8d8e0' : '#fff');
  if (extra) extra(x, y + (pulsado ? 3 : 0));
  AS_BOTONES.push({ id, x, y, w, h });
}
function asBotonEn(x, y) { for (let i = AS_BOTONES.length - 1; i >= 0; i--) { const b = AS_BOTONES[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; } return null; }

/* ---------- arriba: marcador y clases ---------- */
function asPintaMarcador(c) {
  const P = AS_P;
  c.fillStyle = AS_COL.fondo; c.fillRect(0, 0, 540, AS_ARENA.y);
  asPanel(c, 4, 4, 532, 42, AS_COL.panel);
  asTexto(c, tr('NIVEL {n}', { n: P.nivel }), 14, 25, 18, '#fff', 'left');
  asIcono(c, 'moneda', 150, 25, 20); asTexto(c, String(P.oro), 166, 25, 20, AS_COL.oro, 'left');
  asIcono(c, 'pluma', 236, 25, 20); asTexto(c, String(P.plumas), 252, 25, 20, '#ffe9a0', 'left');
  asBoton(c, 'pausa', 492, 6, 40, 38, AS_COL.panel2, '', 0, false, (x, y) => { c.fillStyle = '#fff'; c.fillRect(x + 12, y + 10, 6, 18); c.fillRect(x + 22, y + 10, 6, 18); });
  if (P.estado === 'batalla') asBoton(c, 'vel', 436, 6, 52, 38, P.vel > 1 ? AS_COL.naranja : AS_COL.panel2, 'x' + P.vel, 18);
  else asBoton(c, 'equipo', 436, 6, 52, 38, AS_COL.panel2, '', 0, false, (x, y) => asIcono(c, 'equipo-casco', x + 26, y + 19, 24));
  // las clases del equipo: icono, «tengo / hacen falta» y nivel
  const { cuenta, act } = asSinergias(P.equipo);
  let x = 6;
  for (const k in AS_CLASES) {
    if (!cuenta[k]) continue;
    const cl = AS_CLASES[k], on = !!act[k], nivel = act[k] || 0, meta = cl.umbral[Math.min(cl.umbral.length - 1, nivel)];
    asPanel(c, x, 50, 44, 42, on ? cl.col : AS_COL.gris);
    asIcono(c, 'clase-' + k, x + 22, 65, 22);
    asTexto(c, cuenta[k] + '/' + meta, x + 22, 83, 14, on ? '#fff' : '#c8cbe0');
    AS_BOTONES.push({ id: 'clase-' + k, x, y: 50, w: 44, h: 42 });
    x += 48;
  }
  if (x === 6) asTexto(c, tr('Compra héroes en la tienda'), 270, 71, 16, '#dbe6ff');
}

/* ---------- en medio: la arena ---------- */
function asPintaSuelo(c, img, dy) {
  // el dibujo de Yoshi va a su tamaño (cada píxel suyo = 2 unidades = 1 píxel del lienzo pequeño): la parte de arriba (la orilla) arriba,
  // la de abajo abajo y, si la arena es más alta que el dibujo, el centro se repite en medio
  const A = AS_ARENA, im = AS_IMG[img];
  c.imageSmoothingEnabled = false;
  if (!im) { c.fillStyle = '#e2b268'; c.fillRect(0, A.y, 540, A.h); return; }
  const H = im.height, y0 = A.y + (dy || 0);
  if (img === 'pasillo') { for (let y = y0; y < A.y + A.h; y += H * 2) c.drawImage(im, 0, y, 540, H * 2); return; }   // se repite entero
  if (H * 2 >= A.h) { c.drawImage(im, 0, y0, 540, H * 2); return; }
  const arr = Math.floor(H * 0.55), aba = Math.floor(H * 0.3), med = H - arr - aba;
  c.drawImage(im, 0, 0, im.width, arr, 0, y0, 540, arr * 2);
  let y = y0 + arr * 2;
  const fin = A.y + A.h - aba * 2;
  while (y < fin) { const t = Math.min(med, (fin - y) / 2); c.drawImage(im, 0, arr, im.width, t, 0, y, 540, t * 2); y += t * 2; }
  c.drawImage(im, 0, H - aba, im.width, aba, 0, fin, 540, aba * 2);
}
function asPintaFlecha(c, x, y, dir, t) {
  const b = Math.round(Math.sin(t * 7) * 3) * 2, L = 36, k = AS_COL.tinta;
  c.save(); c.translate(x, y); if (dir === 'arr') c.rotate(-Math.PI / 2); else if (dir === 'aba') c.rotate(Math.PI / 2);
  c.translate(b, 0);
  c.fillStyle = k; c.fillRect(-L / 2 - 2, -8, L - 10, 16); for (let i = 0; i < 9; i++) c.fillRect(L / 2 - 12 - 2 + i * 2, -18 + i * 2, 4, 36 - i * 4);
  c.fillStyle = '#5fd0ff'; c.fillRect(-L / 2, -6, L - 12, 12); for (let i = 0; i < 7; i++) c.fillRect(L / 2 - 12 + i * 2, -14 + i * 2, 2, 28 - i * 4);
  c.restore();
}
function asPintaArena(c, t) {
  const A = AS_ARENA, P = AS_P, Z = asZona();
  c.save(); c.beginPath(); c.rect(0, A.y, 540, A.h); c.clip();
  const jefe = P.nodo && P.nodo.tipo === 'jefe' && P.estado !== 'camino';
  // el pasillo: el suelo se desplaza y el grupo anda en fila
  if (P.estado === 'camino') {
    const k = P.camino.t / P.camino.dura, img = AS_IMG.pasillo ? 'pasillo' : Z.arena;
    asPintaSuelo(c, img, -Math.round(((k * 900) % 300) / 2) * 2 - 300);
    P.equipo.forEach((h, i) => { const y = A.y + 140 + i * 24 + Math.sin(k * Math.PI) * 0; const x = 270 - 12 + ((i % 3) - 1) * 26; asPintaMuneco(c, { tipo: h.tipo, anim: 'andar', tAnim: t + i * 0.2, lado: 'heroe', id: i }, x, y, t); });
    c.restore(); return;
  }
  asPintaSuelo(c, jefe && AS_IMG['arena2-jefe'] ? 'arena2-jefe' : Z.arena);
  const quieto = P.estado !== 'batalla';
  if (quieto) {
    if (P.estado === 'tienda' || AS_DRAG.h) {   // la cuadrícula: crucecitas, como en la arena de verdad
      for (let col = 0; col < AS_COLS; col++) for (let f = 0; f < AS_FILAS; f++) {
        const [x, y] = asCelda(col, f), sel = AS_DRAG.h && AS_DRAG.celda && AS_DRAG.celda[0] === col && AS_DRAG.celda[1] === f;
        c.fillStyle = sel ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.45)';
        c.fillRect(x - 8, y - 2, 16, 4); c.fillRect(x - 2, y - 8, 4, 16);
        if (sel) { c.fillStyle = 'rgba(255,160,80,0.35)'; c.fillRect(x - 20, y - 50, 40, 60); }
      }
    }
    const quietos = P.equipo.map(h => {
      const arr = AS_DRAG.h === h && AS_DRAG.mov ? [AS_DRAG.x, AS_DRAG.y + 14] : asCelda(h.celda[0], h.celda[1]);
      return { u: { tipo: h.tipo, anim: 'reposo', tAnim: t, lado: 'heroe', id: h.celda[0] * 9 + h.celda[1], destello: h.brillo > 0.6 ? 0.1 : 0 }, x: arr[0], y: arr[1], h };
    });
    // los enemigos que vienen: puntos rojos (y el jefe, una calavera grande)
    if (P.estado === 'tienda') for (const e of P.proxima || []) {
      const [x, y] = e.pos;
      if (e.jefe) { const r = 22 + Math.round(Math.sin(t * 5) * 2) * 2; asElipsePix(c, x, y - 10, r, r, 'rgba(255,60,60,0.5)', 4); asIcono(c, 'sala-jefe', x, y - 10, 30); }
      else { asElipsePix(c, x, y - 4, 10, 10, 'rgba(255,60,60,0.35)'); asElipsePix(c, x, y - 4, 10, 10, 'rgba(255,60,60,0.9)', 2); }
    }
    for (const q of quietos.sort((a, b) => a.y - b.y)) asPintaMuneco(c, q.u, q.x, q.y, t);
    for (const q of quietos) if (q.h.brillo > 0) { q.h.brillo = Math.max(0, q.h.brillo - 0.03); c.globalAlpha = q.h.brillo; c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const a = t * 4 + i; c.fillRect(Math.round(q.x + Math.cos(a) * 18), Math.round(q.y - 12 + Math.sin(a) * 18), 4, 4); } c.globalAlpha = 1; }
    // el cofre que sale del agujero, o el altar
    if (P.estado === 'cofre' && P.cofre) {
      const k = Math.min(1, P.cofre.t / 0.8), x = 400, y = A.y + A.h / 2;
      asIcono(c, 'agujero', x, y - 4, 44);
      if (k > 0.3 && asHay('cofre')) { const d = AS_TIRAS.cofre, fi = P.cofre.abierto ? d.f.length - 1 : 0, sube = Math.round((1 - Math.min(1, (k - 0.3) / 0.7)) * 30 / 2) * 2; c.imageSmoothingEnabled = false; c.drawImage(AS_IMG.cofre, fi * d.w, 0, d.w, d.h, x - d.w, y - d.h * 2 + sube, d.w * 2, d.h * 2); }
    }
    if (P.estado === 'altar' && P.altar) { const k = Math.min(1, P.altar.t / 0.6); const x = 400, y = A.y + A.h / 2; asIcono(c, 'altar', x, y - 10 + Math.round((1 - k) * 20 / 2) * 2, 48); }
    // las flechas para elegir sala
    for (const s of asSalidas()) {
      const pos = s.flecha === 'arr' ? [270, A.y + 36] : s.flecha === 'aba' ? [270, A.y + A.h - 36] : [500, A.y + A.h / 2];
      asPintaFlecha(c, pos[0], pos[1], s.flecha, t);
      AS_BOTONES.push({ id: 'ir-' + s.flecha, x: pos[0] - 40, y: pos[1] - 40, w: 80, h: 80, nodo: s.nodo });
    }
    c.restore(); return;
  }
  if (!AS_B) { c.restore(); return; }
  const B = AS_B;
  for (const p of B.parts) if (p.onda) { c.globalAlpha = 1 - p.t / p.vida; const k = 0.5 + p.t / p.vida; asElipsePix(c, p.x, p.y, p.onda * k, p.onda * 0.45 * k, p.col, 4); c.globalAlpha = 1; }
  for (const u of [...B.u].sort((a, b) => a.y - b.y)) asPintaMuneco(c, u, u.x, u.y, t);
  // barras de vida (y de escudo)
  for (const u of B.u) {
    if (u.muerta) continue;
    const hh = asAlto(u), w = Math.round(24 * Math.min(1.6, u.escala) / 2) * 2, x = Math.round((u.x - w / 2) / 2) * 2, y = Math.round((u.y - hh - 8) / 2) * 2;
    c.fillStyle = AS_COL.tinta; c.fillRect(x - 2, y - 2, w + 4, 8);
    c.fillStyle = '#5a2030'; c.fillRect(x, y, w, 4);
    c.fillStyle = u.lado === 'heroe' ? '#5fd84a' : '#ff5a4a'; c.fillRect(x, y, Math.max(0, Math.round(w * u.vida / u.max / 2) * 2), 4);
    if (u.escudo > 0) { c.fillStyle = '#9fd4ff'; c.fillRect(x, y - 4, Math.min(w, Math.round(w * u.escudo / u.max / 2) * 2), 2); }
  }
  for (const r of B.rayos) { c.globalAlpha = 1 - r.t / 0.25; asLineaPix(c, r.x1, r.y1, r.x2, r.y2, 6, '#fff7b0'); asLineaPix(c, r.x1, r.y1, r.x2, r.y2, 2, '#ffd23a'); c.globalAlpha = 1; }
  for (const p of B.proy) {
    if (p.t < 0) continue;
    if (p.tipo === 'flecha' || p.tipo === 'dardo') { const a = Math.atan2(p.ob.y - 14 - p.y, p.ob.x - p.x), ca = Math.cos(a), sa = Math.sin(a); asLineaPix(c, p.x - ca * 8, p.y - sa * 8, p.x + ca * 6, p.y + sa * 6, 4, AS_COL.tinta); asLineaPix(c, p.x - ca * 8, p.y - sa * 8, p.x + ca * 4, p.y + sa * 4, 2, p.tipo === 'dardo' ? '#b56bff' : '#c88a4a'); }
    else if (p.tipo === 'bomba') { c.fillStyle = AS_COL.tinta; c.fillRect(Math.round(p.x) - 6, Math.round(p.y) - 6, 12, 12); c.fillStyle = '#3a3a48'; c.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 4, 8, 8); c.fillStyle = '#ffd23a'; c.fillRect(Math.round(p.x) + 2, Math.round(p.y) - 8, 2, 2); }
    else { const col = p.tipo === 'sombra' ? '#b56bff' : p.de.lado === 'enemigo' ? '#ff5050' : '#ffa030'; c.fillStyle = AS_COL.tinta; c.fillRect(Math.round(p.x) - 6, Math.round(p.y) - 6, 12, 12); c.fillStyle = col; c.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 4, 8, 8); c.fillStyle = '#fff'; c.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 2, 2, 2); }
  }
  for (const p of B.parts) if (!p.onda) { c.globalAlpha = 1 - p.t / p.vida; if (p.moneda) asIcono(c, 'moneda', p.x, p.y, 12); else { c.fillStyle = p.col; c.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, Math.max(2, Math.round(p.l / 2) * 2), Math.max(2, Math.round(p.l / 2) * 2)); } }
  c.globalAlpha = 1;
  for (const n of B.nums) { c.globalAlpha = n.t > 0.6 ? (0.9 - n.t) / 0.3 : 1; asTexto(c, n.txt, n.x, n.y - (n.t < 0.12 ? (0.12 - n.t) * 60 : 0), n.grande ? 22 : 16, n.col); }
  c.globalAlpha = 1;
  // el oro que va cayendo
  if (AS_P.oroBatalla) asTexto(c, '+' + AS_P.oroBatalla, 470, A.y + A.h - 40, 20, AS_COL.oro);
  if (B.t > 40 && !B.fin) asTexto(c, tr('¡MUERTE SÚBITA!'), 270, A.y + 70 + Math.round(Math.sin(t * 6) * 2) * 2, 22, '#ff6a5a');
  if (B.t < 1.2) { c.globalAlpha = Math.min(1, (1.2 - B.t) * 3); asPanel(c, 150, A.y + 230, 240, 50, AS_COL.panel); asTexto(c, AS_P.nodo.tipo === 'jefe' ? tr('¡EL JEFE!') : tr('¡A LUCHAR!'), 270, A.y + 255, 26); c.globalAlpha = 1; }
  c.restore();
}

/* ---------- abajo: tienda, batalla, mapa o la escena del cofre ---------- */
let AS_Y = 690;   // dónde empieza el panel de abajo (lo pone asAjusta: siempre 270 antes del final)
function asPintaTienda(c, t) {
  const P = AS_P, Y = AS_Y;
  c.fillStyle = AS_COL.fondo; c.fillRect(0, Y, 540, AS_V.H - Y);
  asPanel(c, 6, Y + 4, 150, 40, AS_COL.panel2); asIcono(c, 'tienda', 28, Y + 24, 22); asTexto(c, tr('NV {n} TIENDA', { n: P.nivelTienda }), 92, Y + 25, 16);
  asBoton(c, 'lucha', 170, Y - 4, 200, 50, AS_COL.rojo, P.nodo.tipo === 'jefe' ? tr('¡AL JEFE!') : tr('¡LUCHA!'), 26);
  asPanel(c, 384, Y + 4, 150, 40, AS_COL.panel2); asIcono(c, 'moneda', 412, Y + 24, 20); asTexto(c, String(P.oro), 430, Y + 25, 20, AS_COL.oro, 'left');
  // las 5 cartas
  for (let i = 0; i < AS_TIENDA.huecos; i++) {
    const x = 8 + i * 106, y = Y + 54, w = 100, h = 138, tipo = P.oferta[i];
    if (!tipo) { asPanel(c, x, y, w, h, AS_COL.gris); asTexto(c, tr('VENDIDO'), x + w / 2, y + h / 2, 14, '#9aa2d0'); continue; }
    const d = AS_HEROES[tipo], no = asPorQueNo(i);
    asBoton(c, 'carta' + i, x, y, w, h, no ? '#8a93c0' : AS_COL.claro);
    asRetrato(c, tipo, x + w / 2, y + 56, 76);
    d.clases.forEach((k, j) => { asPanel(c, x + 4 + j * 24, y + 4, 24, 24, AS_CLASES[k].col); asIcono(c, 'clase-' + k, x + 16 + j * 24, y + 16, 16); });
    asTexto(c, tr(d.corto), x + w / 2, y + 100, 14, AS_COL.tinta, 'center', true);
    asIcono(c, 'moneda', x + 30, y + 122, 16); asTexto(c, String(d.precio), x + 44, y + 122, 20, P.oro >= d.precio ? AS_COL.tinta : '#c03030', 'left', true);
  }
  const cm = asCosteMejora(), max = P.nivelTienda >= AS_TIENDA.nivelMax;
  asBoton(c, 'mejorar', 8, Y + 204, 256, 50, AS_COL.rosa, max ? tr('AL MÁXIMO') : tr('MEJORAR'), 20, max || P.oro < cm, max ? null : (x, y) => { asIcono(c, 'moneda', x + 26, y + 25, 20); asTexto(c, String(cm), x + 44, y + 25, 20, AS_COL.oro, 'left'); });
  asBoton(c, 'refrescar', 276, Y + 204, 256, 50, AS_COL.verde, tr('REFRESCAR'), 20, P.oro < AS_TIENDA.refrescar, (x, y) => { asIcono(c, 'moneda', x + 26, y + 25, 20); asTexto(c, String(AS_TIENDA.refrescar), x + 44, y + 25, 20, AS_COL.oro, 'left'); });
  if (AS_DRAG.h && AS_DRAG.mov) { c.globalAlpha = 0.3 + Math.sin(t * 8) * 0.1; c.fillStyle = AS_COL.rojo; c.fillRect(0, Y, 540, AS_V.H - Y); c.globalAlpha = 1; asTexto(c, tr('Suéltalo aquí para venderlo por {n} de oro', { n: asPrecioVenta(AS_DRAG.h) }), 270, Y + 130, 18, '#fff'); }
}
function asPintaPanelBatalla(c, t) {
  const Y = AS_Y;
  c.fillStyle = AS_COL.fondo; c.fillRect(0, Y, 540, AS_V.H - Y);
  asIcono(c, 'sala-combate', 270, Y + 100 + Math.round(Math.sin(t * 6) * 2) * 2, 90);
  asPanel(c, 170, Y + 170, 200, 40, AS_COL.panel2); asTexto(c, tr('LUCHANDO'), 270, Y + 190, 18);
  const vivos = AS_B ? asVivos('enemigo').length : 0;
  asTexto(c, tr('Quedan {n} enemigos', { n: vivos }), 270, Y + 236, 16, '#dbe6ff');
}
// el mapa: las columnas cerca de donde estás (3 a la izquierda, 4 a la derecha), pasillos grises
function asPintaMapa(c, t) {
  const P = AS_P, Y = AS_Y, Z = asZona();
  c.fillStyle = AS_COL.fondo; c.fillRect(0, Y, 540, AS_V.H - Y);
  asPanel(c, 6, Y + 6, 528, 258, AS_COL.panel);
  asTexto(c, tr('{z} · NIVEL {n} DE {m}', { z: tr(Z.nombre), n: P.nivel, m: Z.niveles }), 270, Y + 26, 16, AS_COL.tinta, 'center', true);
  const c0 = clamp(P.nodo.c - 2, 0, Math.max(0, P.mapa.length - 7)), paso = 76;
  const pos = n => [40 + (n.c - c0) * paso, Y + 150 + (n.i - (n.n - 1) / 2) * 60];
  c.save(); c.beginPath(); c.rect(8, Y + 40, 524, 220); c.clip();
  for (const col of P.mapa) for (const n of col) { if (n.c < c0 - 1 || n.c > c0 + 7) continue; for (const j of n.sig) { const [x1, y1] = pos(n), [x2, y2] = pos(P.mapa[n.c + 1][j]); asLineaPix(c, x1, y1, x2, y2, 12, '#7a85b8'); if (n === P.nodo && asSalidas().some(s => s.nodo === P.mapa[n.c + 1][j])) for (let k = 0; k < 3; k++) { const q = 0.3 + k * 0.2 + (t * 0.5 % 0.2); asTexto(c, '›', lerp(x1, x2, q), lerp(y1, y2, q), 16, '#fff'); } } }
  for (const col of P.mapa) for (const n of col) {
    if (n.c < c0 - 1 || n.c > c0 + 7) continue;
    const [x, y] = pos(n), aqui = n === P.nodo, L = n.tipo === 'jefe' ? 52 : 44;
    asPanel(c, x - L / 2, y - L / 2, L, L, aqui ? AS_COL.verde : n.hecho ? '#9aa3c8' : n.tipo === 'vacia' ? '#5a628f' : '#6a739f');
    if (n.tipo === 'cofre' && asHay('cofre')) asRetrato(c, 'cofre', x, y, L - 14);
    else if (n.tipo === 'combate') asIcono(c, 'sala-combate', x, y, L - 12);
    else if (n.tipo === 'altar') asIcono(c, 'sala-reliquia', x, y, L - 12);
    else if (n.tipo === 'jefe') asIcono(c, 'sala-jefe', x, y, L - 12);
    if (aqui) { const b = Math.round(Math.sin(t * 5) * 2) * 2; asRetrato(c, P.equipo.length ? P.equipo[0].tipo : 'heroe-bunny', x, y - L / 2 - 14 + b, 30); }
  }
  c.restore();
}
// la escena del cofre: un bosque con el cofre, abrir o doble con anuncio
function asPintaCofre(c, t) {
  const P = AS_P, Y = AS_Y, C = P.cofre;
  c.imageSmoothingEnabled = false;
  if (AS_IMG['bosque-cofre']) { const im = AS_IMG['bosque-cofre'], h = Math.round(im.height * 540 / im.width); c.drawImage(im, 0, Y, 540, Math.max(h, 200)); c.fillStyle = AS_COL.fondo; c.fillRect(0, Y + Math.max(h, 200), 540, 300); }
  else { c.fillStyle = '#2f4a3a'; c.fillRect(0, Y, 540, AS_V.H - Y); c.fillStyle = '#4a8a4a'; c.fillRect(0, Y + 150, 540, AS_V.H - Y - 150); }
  if (asHay('cofre')) {
    const d = AS_TIRAS.cofre, fi = C.abierto ? Math.min(d.f.length - 1, Math.floor(C.tAbre * 6)) : 0, k = 3;
    if (C.abierto) { c.globalAlpha = 0.35 + Math.sin(t * 6) * 0.1; c.fillStyle = '#ffe27a'; c.fillRect(270 - 40, Y, 80, 170); c.globalAlpha = 1; }
    c.drawImage(AS_IMG.cofre, fi * d.w, 0, d.w, d.h, 270 - d.w * k / 2, Y + 168 - d.h * k, d.w * k, d.h * k);
    if (C.abierto) for (let i = 0; i < 10; i++) { const a = C.tAbre * 3 + i; asIcono(c, 'moneda', 270 + Math.cos(a) * (60 + i * 8), Y + 120 - (C.tAbre * 90 + i * 17) % 120, 14); }
  }
  if (C.abierto) { asIcono(c, 'pluma', 200, Y + 206, 22); asTexto(c, '+' + C.plumasDadas, 216, Y + 206, 22, '#ffe9a0', 'left'); asIcono(c, 'moneda', 300, Y + 206, 22); asTexto(c, '+' + C.oroDado, 316, Y + 206, 22, AS_COL.oro, 'left'); asBoton(c, 'cofre-sigue', 170, Y + 226, 200, 40, AS_COL.panel2, tr('SEGUIR'), 18); }
  else if (C.t > 0.8) { asBoton(c, 'cofre-abrir', 40, Y + 212, 220, 48, AS_COL.rojo, tr('ABRIR'), 22); asBoton(c, 'cofre-doble', 280, Y + 212, 220, 48, AS_COL.verde, tr('DOBLE'), 22, false, (x, y) => asIcono(c, 'anuncio', x + 30, y + 24, 22)); }
}
function asPintaPartida(c, t) {
  AS_BOTONES = [];
  asPintaMarcador(c);
  asPintaArena(c, t);
  const e = AS_P.estado;
  if (e === 'tienda') asPintaTienda(c, t);
  else if (e === 'batalla') asPintaPanelBatalla(c, t);
  else if (e === 'cofre') asPintaCofre(c, t);
  else asPintaMapa(c, t);
  asPintaAvisos(c);
}
// los avisos cortos que suben en medio de la arena (grande = cartel que se queda más)
const AS_AVISOS = [];
function asAviso(txt, bien, grande) { AS_AVISOS.push({ txt, bien, grande, t: 0 }); if (AS_AVISOS.length > 3) AS_AVISOS.shift(); }
function asPintaAvisos(c) {
  AS_AVISOS.forEach((a, i) => {
    a.t += 1 / 60;
    const al = a.t < 1.8 ? 1 : Math.max(0, 1 - (a.t - 1.8) * 3), y = AS_ARENA.y + 60 + i * 40;
    c.globalAlpha = al; const w = Math.min(520, asTextoImg(a.txt, a.grande ? 26 : 16, '#fff', true).w * 2 + 30);
    asPanel(c, 270 - w / 2, y - (a.grande ? 24 : 17), w, a.grande ? 48 : 34, a.grande ? AS_COL.rojo : a.bien ? '#4f9a3a' : '#9a3a4a'); asTexto(c, a.txt, 270, y, a.grande ? 26 : 16);
  });
  c.globalAlpha = 1;
  while (AS_AVISOS.length && AS_AVISOS[0].t > 2.2) AS_AVISOS.shift();
}

;
// Fans of Kingdom · PANTALLAS: el menú principal (entrar en la mazmorra, equipo, herrería, logros, tienda y ajustes), las ventanas de
// la partida (la victoria con su cofre, elegir reliquia, el final de la partida o de la zona), el anuncio de PRUEBA (siempre
// voluntario) y los consejos de la guía (MeerCat), que salen una sola vez cada uno. Lo de fuera de la partida está en pantallas-fuera.js.
'use strict';
const AS_PANT = { actual: 'titulo', pausa: false };
function asH(s) { return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]); }
// un dibujo de pixel art metido en la ventana: un muñeco, el cofre o un icono
function asLienzo(nombre, L, icono) {
  const cv = document.createElement('canvas'); cv.width = L; cv.height = L; cv.className = 'as-pix';
  const c = cv.getContext('2d');
  if (icono) asIcono(c, nombre, L / 2, L / 2, L * 0.9); else asRetrato(c, nombre, L / 2, L / 2, L);
  return cv;
}
function asModal(html, clase) {
  const m = $('#as-modal'), t = $('#as-tarjeta');
  t.className = 'as-tarjeta' + (clase ? ' ' + clase : ''); t.innerHTML = html; m.hidden = false;
  return t;
}
function asCierraModal() { $('#as-modal').hidden = true; }
function asPlumasHtml(n) { return `<span class="as-plumas"><i class="as-ico-pluma"></i>${n}</span>`; }

/* ---------- el menú principal ---------- */
function asMenu() {
  AS_PANT.actual = 'titulo'; AS_PANT.pausa = false; AS_P = null; AS_B = null; asCierraModal();
  $('#as-titulo').hidden = false; asMusica('menu');
  $('#as-mejor').textContent = SAVE.mejor ? tr('Mejor nivel: {n}', { n: SAVE.mejor }) : tr('Baja a la mazmorra de Microblizz');
  $('#as-plumas-menu').textContent = String(SAVE.plumas);
  const g = $('#as-pluma-ico').getContext('2d'); g.clearRect(0, 0, 22, 22); asIcono(g, 'pluma', 11, 11, 20);
  const pend = asLogrosPendientes().length; $('#as-logros').classList.toggle('as-aviso', pend > 0);
}
function asEntrar() {
  const filas = AS_ZONAS.map((z, i) => { const abierta = i === 0 || SAVE.zonas.includes(i - 1); return `<button class="as-zona${abierta ? '' : ' cerrada'}" data-z="${i}" type="button"><b>${asH(tr(z.nombre))}</b><small>${abierta ? tr('{n} niveles · jefe: {j}', { n: z.niveles, j: tr(AS_ENEMIGOS[z.jefe.tipo].nombre) }) + (SAVE.zonas.includes(i) ? ' · ' + tr('terminada') : '') : tr('Termina la zona anterior para abrirla')}</small></button>`; }).join('');
  const t = asModal(`<h2>${tr('LA MAZMORRA')}</h2><div class="as-zonas">${filas}</div><button class="as-btn2 as-gris" id="as-z-no" type="button">${tr('VOLVER')}</button>`);
  t.querySelectorAll('.as-zona').forEach(b => b.onclick = () => {
    const i = +b.dataset.z;
    if (b.classList.contains('cerrada')) { play('asNoVale'); toast(tr('Termina la zona anterior para abrirla')); return; }
    play('select'); asCierraModal(); asEmpiezaPartida(i);
  });
  $('#as-z-no').onclick = () => { play('select'); asCierraModal(); };
}
function asEmpiezaPartida(zona) {
  $('#as-titulo').hidden = true; AS_PANT.actual = 'partida';
  asNuevaPartida(zona); asMusica('animales');
  asConsejo('flechas0');
}

/* ---------- el anuncio de prueba ---------- */
function asAnuncio(alAcabar) {
  const ov = $('#as-anuncio'); let t = NUCLEO.desarrollo ? 1 : 5;
  ov.hidden = false; play('select');
  const ok = $('#as-ad-ok'), barra = $('#as-ad-barra');
  const tic = () => {
    if (t > 0) { ok.disabled = true; ok.textContent = tr('El premio llega en {t}…', { t }); barra.style.width = ((5 - t) / 5 * 100) + '%'; t--; ov._t = setTimeout(tic, 1000); return; }
    barra.style.width = '100%'; ok.disabled = false; ok.textContent = tr('RECOGER PREMIO'); play('levelup');
  };
  clearTimeout(ov._t); tic();
  ok.onclick = () => { if (t > 0) return; ov.hidden = true; alAcabar(); };
  $('#as-ad-no').onclick = () => { clearTimeout(ov._t); ov.hidden = true; play('select'); toast(tr('Anuncio cerrado: sin premio')); };
}

/* ---------- el cofre de la sala (lo pinta la arena; aquí se abre) ---------- */
function asAbreCofre(mult) {
  const C = AS_P.cofre; if (!C || C.abierto) return;
  C.abierto = true; C.tAbre = 0; C.oroDado = C.oro * mult; C.plumasDadas = C.plumas * mult;
  asGanaOro(C.oroDado); asGanaPlumas(C.plumasDadas); play('asCofre');
}
/* ---------- la victoria: el cofre con el oro (y en el jefe, plumas y objetos) ---------- */
function asVentanaVictoria(oro, plumas, objetos, alAcabar) {
  const jefe = plumas > 0;
  asGanaOro(oro); if (plumas) asGanaPlumas(plumas);
  const objs = objetos.map(o => `<div class="as-obj r${o.rareza}" title="${asH(tr(AS_EQUIPO.nombres[o.hueco]))}"><i data-ico="equipo-${o.hueco}"></i><small>+${o.valor} % ${asH(tr(AS_EQUIPO.stats[o.stat]))}</small></div>`).join('');
  const t = asModal(`<h2>${jefe ? tr('¡JEFE DERROTADO!') : tr('¡VICTORIA!')}</h2><div class="as-cofre" id="as-cofre"></div>
    <p class="as-premio"><b class="as-mas">+${oro}</b> ${tr('de oro')}${plumas ? ` · <b class="as-mas">+${plumas}</b> ${tr('plumas')}` : ''}</p>${objs ? `<p class="as-sub">${tr('Botín de equipo')}</p><div class="as-objs">${objs}</div>` : ''}
    <button class="as-btn2" id="as-sigue" type="button">${tr('SEGUIR')}</button>`);
  t.querySelectorAll('[data-ico]').forEach(i => i.appendChild(asLienzo(i.dataset.ico, 40, true)));
  const caja = $('#as-cofre'), cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; cv.className = 'as-pix'; caja.appendChild(cv);
  const c = cv.getContext('2d'), t0 = performance.now();
  const pinta = () => {
    if (!cv.isConnected) return;
    const d = AS_TIRAS.cofre, k = 4, s = (performance.now() - t0) / 1000;
    c.clearRect(0, 0, 160, 120); c.imageSmoothingEnabled = false;
    if (d && AS_IMG.cofre) {
      const fi = Math.min(d.f.length - 1, Math.floor(s * 6));
      c.globalAlpha = 0.4; c.fillStyle = '#ffe27a'; c.fillRect(80 - 10 - s * 20 % 30, 0, 20 + s * 40 % 60, 120); c.globalAlpha = 1;
      c.drawImage(AS_IMG.cofre, fi * d.w, 0, d.w, d.h, 80 - d.w * k / 2, 112 - d.h * k, d.w * k, d.h * k);
      for (let i = 0; i < 8; i++) { const a = s * 3 + i; asIcono(c, 'moneda', 80 + Math.cos(a) * 50, 50 - (s * 60 + i * 9) % 60, 14); }
    }
    requestAnimationFrame(pinta);
  };
  pinta(); play('asCofre');
  if (objetos.length) { const fuera = asGuardaObjetos(objetos); if (fuera) toast(tr('Mochila llena: {n} objetos se han deshecho en plumas', { n: fuera })); }
  $('#as-sigue').onclick = () => { play('select'); asCierraModal(); alAcabar(); };
}

/* ---------- reliquias: 1 de 3, refrescar, o todas con anuncio ---------- */
function asVentanaReliquias(alAcabar) {
  const libres = Object.keys(AS_RELIQUIAS).filter(k => !AS_P.reliquias.includes(k));
  if (!libres.length) { asGanaOro(8); asAviso(tr('+8 de oro'), true); alAcabar(); return; }
  const tres = shuffle(libres.slice()).slice(0, 3);
  const t = asModal(`<h2>${tr('EL ALTAR')}</h2><p class="as-sub">${tr('Elige una reliquia: vale hasta el final de la partida.')}</p><div class="as-reliqs" id="as-reliqs"></div>
    <div class="as-fila"><button class="as-btn2 as-verde" id="as-r-ref" type="button">${tr('REFRESCAR')}</button><button class="as-btn2 as-rojo" id="as-r-todas" type="button">${tr('LAS QUIERO TODAS')}</button></div><small class="as-pie-ad">${tr('Las dos con anuncio de prueba.')}</small>`);
  const caja = $('#as-reliqs');
  for (const k of tres) {
    const r = AS_RELIQUIAS[k], b = document.createElement('button'); b.type = 'button'; b.className = 'as-reliq';
    b.appendChild(asLienzo(r.icono || (r.clase ? 'clase-' + r.clase : 'reliquia-' + k), 56, true));
    b.insertAdjacentHTML('beforeend', `<b>${asH(tr(r.nombre))}</b>${r.clase ? `<em>${asH(tr(AS_CLASES[r.clase].nombre))}</em>` : ''}<small>${asH(tr(r.txt))}</small>`);
    b.onclick = () => { play('asSube'); AS_P.reliquias.push(k); asCierraModal(); asAviso(tr(r.nombre), true); alAcabar(); };
    caja.appendChild(b);
  }
  $('#as-r-ref').onclick = () => asAnuncio(() => { play('asRefresca'); asVentanaReliquias(alAcabar); });
  $('#as-r-todas').onclick = () => asAnuncio(() => { for (const k of tres) AS_P.reliquias.push(k); play('asSube'); asCierraModal(); asAviso(tr('¡Tres reliquias!'), true); alAcabar(); });
}

/* ---------- el final: la zona terminada o la derrota ---------- */
function asVentanaFin(gano) {
  const P = AS_P, Z = asZona(), logros = asLogrosPendientes();
  const lis = `<ul class="as-datos"><li>${tr('Nivel alcanzado')}: <b>${P.nivel}</b> / ${Z.niveles}</li><li>${tr('Combates ganados')}: <b>${P.combates}</b></li><li>${tr('Plumas ganadas')}: <b>${P.plumas}</b></li></ul>`;
  asModal(`<h2>${gano ? tr('¡ZONA TERMINADA!') : tr('FIN DE LA PARTIDA')}</h2>
    ${gano ? `<div class="as-cofre" id="as-ceo"></div><p>${P.zona === AS_ZONAS.length - 1 ? tr('El CEO de Microblizz sale corriendo con su maletín. Los Animales Locos recuperan la mazmorra… por ahora.') : tr('{z} está limpia. Se abre la siguiente zona.', { z: tr(Z.nombre) })}</p>` : `<p>${tr('Tus héroes no pueden más. Las plumas y el equipo que has ganado se quedan contigo.')}</p>`}
    ${lis}${logros.length ? `<p class="as-sub">${tr('Logros nuevos: {n}. Cóbralos en el menú.', { n: logros.length })}</p>` : ''}
    <div class="as-fila"><button class="as-btn2" id="as-fin-otra" type="button">${tr('OTRA VEZ')}</button><button class="as-btn2 as-gris" id="as-fin-menu" type="button">${tr('MENÚ')}</button></div>`);
  if (gano) $('#as-ceo').appendChild(asLienzo(Z.jefe.tipo, 120));
  $('#as-fin-otra').onclick = () => { play('select'); asCierraModal(); asEmpiezaPartida(P.zona); };
  $('#as-fin-menu').onclick = () => { play('select'); asMenu(); };
}

/* ---------- la pausa y las opciones (las filas comunes de core: sonido, música, idioma y cuenta) ---------- */
function asOpciones(caja, alCerrar) {
  const { lista, version, cerrar } = OPCIONES.lista({
    filas: [
      OPCIONES.sonido({ efectos: [() => SAVE.vol, v => { SAVE.vol = v; applyVolume(); asGuarda(); }], musica: [() => SAVE.mus, v => { SAVE.mus = v; applyVolume(); asGuarda(); }] }),
      'idioma', 'cuenta',
    ],
    versionTexto: 'Fans of Kingdom · v' + VERSION,
    alCerrar,
  });
  caja.append(lista); if (version) caja.append(version); if (cerrar) caja.append(cerrar);
}
function asAbrePausa() {
  AS_PANT.pausa = true;
  const t = asModal(`<h2>${tr('PAUSA')}</h2><div class="as-fila"><button class="as-btn2" id="as-p-sigue" type="button">${tr('SEGUIR')}</button><button class="as-btn2 as-rojo" id="as-p-sale" type="button">${tr('ABANDONAR')}</button></div><div id="as-opc"></div>`, 'as-ancha');
  asOpciones(t.querySelector('#as-opc'));
  $('#as-p-sigue').onclick = () => { play('select'); asCierraModal(); AS_PANT.pausa = false; };
  $('#as-p-sale').onclick = () => confirmBox(tr('¿ABANDONAR?'), tr('Perderás la partida de ahora.'), tr('SÍ, SALIR'), () => { play('select'); asMenu(); });
}
function asAjustes() {
  const t = asModal(`<h2>${tr('AJUSTES')}</h2><div id="as-opc"></div>`, 'as-ancha');
  asOpciones(t.querySelector('#as-opc'), () => asCierraModal());
}

/* ---------- la guía: MeerCat da los consejos ---------- */
const AS_CONSEJOS = {
  flechas0: 'Toca la flecha azul de la arena para entrar en la primera sala.',
  tienda: 'Tienes 25 de oro. Toca un héroe de la tienda para comprarlo: cuesta lo que pone debajo.',
  mover: 'Arrastra a tus héroes por la cuadrícula: los de delante reciben los golpes. Si lo sueltas en la tienda, lo vendes.',
  clases: 'Mira arriba: con 2 héroes distintos de la misma clase se activa su habilidad. Toca el icono para ver qué hace.',
  repetir: 'Puedes comprar el mismo héroe muchas veces: cada compra es un muñeco más. Caben 32.',
  batalla: 'La batalla va sola. Cada enemigo derrotado suelta 1 de oro. Si quieres que vaya más rápido, toca x1 arriba.',
  flechas: 'Elige por dónde seguir con las flechas de la arena: abajo ves el mapa con lo que hay en cada sala.',
  tienda2: 'Mejora la tienda para que salgan héroes mejores (cuesta 5, 10, 15, 20 y 30). Refrescar cuesta 2.',
  cofre: 'Un cofre: ábrelo o dóblalo con un anuncio. Las plumas se quedan contigo para el equipo y la herrería.',
  altar: 'Un altar: elige una reliquia. Muchas son de una clase: mira qué héroes llevas.',
  jefe: 'El jefe pega fuerte. Pon a los tanques delante y a los magos y tiradores detrás.',
};
function asConsejo(id) {
  if (SAVE.consejos[id] || !AS_CONSEJOS[id]) return;
  SAVE.consejos[id] = 1; asGuarda();
  const b = $('#as-guia');
  $('#as-guia-txt').textContent = tr(AS_CONSEJOS[id]);
  const cara = $('#as-guia-cara'); cara.innerHTML = ''; cara.appendChild(asLienzo('heroe-suricata', 64));
  b.hidden = false; b.classList.remove('sale'); void b.offsetWidth; b.classList.add('sale');
  b.onclick = () => { play('select'); b.hidden = true; };
  clearTimeout(b._t); b._t = setTimeout(() => { b.hidden = true; }, 9000);
}
function asInfoClase(k) {
  const cl = AS_CLASES[k], { cuenta, act } = asSinergias(AS_P.equipo);
  const niveles = cl.umbral.map((u, i) => `<li class="${(act[k] || 0) > i ? 'on' : ''}"><b>(${u})</b> ${asH(tr(cl.txt, { v: cl.v[i] }))}</li>`).join('');
  const quien = Object.keys(AS_HEROES).filter(h => AS_HEROES[h].clases.includes(k));
  const t = asModal(`<h2>${asH(tr(cl.nombre)).toUpperCase()}</h2><p class="as-sub">${tr('{n} héroes distintos de esta clase. Más héroes distintos, más nivel.', { n: cuenta[k] || 0 })}</p><ul class="as-niveles">${niveles}</ul><div class="as-quien" id="as-quien"></div><button class="as-btn2" id="as-c-ok" type="button">${tr('VALE')}</button>`);
  for (const h of quien) { const d = document.createElement('div'); d.className = 'as-quien-h' + (AS_P.equipo.some(x => x.tipo === h) ? '' : ' apagado'); d.appendChild(asLienzo(h, 56)); d.insertAdjacentHTML('beforeend', `<small>${AS_HEROES[h].precio}</small>`); $('#as-quien').appendChild(d); }
  AS_PANT.pausa = true;
  $('#as-c-ok').onclick = () => { play('select'); asCierraModal(); AS_PANT.pausa = false; };
}

;
// Fans of Kingdom · PANTALLAS DE FUERA DE LA PARTIDA: el Equipo (6 huecos, las estadísticas en % para todos los héroes y la mochila
// de 12), la Herrería (subir un objeto puesto con plumas), los Logros (cobrar los cumplidos) y la Tienda (un cofre de equipo por
// plumas, o plumas con un anuncio de prueba). Todo vive en SAVE (js/guardado.js).
'use strict';
function asObjetoHtml(o, extra) {
  const E = AS_EQUIPO;
  return `<button class="as-obj r${o.rareza}" type="button" data-obj="${o.id}" ${extra || ''}><i data-ico="equipo-${o.hueco}"></i><small>${asH(tr(E.nombres[o.hueco]))}${o.nivel ? ' +' + o.nivel : ''}</small><small class="as-stat">+${o.valor + o.nivel} % ${asH(tr(E.stats[o.stat]))}</small></button>`;
}
function asPintaIconos(t) { t.querySelectorAll('[data-ico]').forEach(i => { i.innerHTML = ''; i.appendChild(asLienzo(i.dataset.ico, 40, true)); }); }

/* ---------- el equipo ---------- */
function asPantallaEquipo() {
  const E = AS_EQUIPO, s = asStatsEquipo();
  const huecos = E.huecos.map(h => { const o = SAVE.equipo[h]; return o ? asObjetoHtml(o, 'data-puesto="1"') : `<div class="as-obj vacio"><i data-ico="equipo-${h}"></i><small>${asH(tr(E.nombres[h]))}</small></div>`; }).join('');
  const stats = Object.keys(E.stats).map(k => `<li><span>${asH(tr(E.stats[k]))}</span><b>+${s[k]} %</b></li>`).join('');
  const mochila = SAVE.mochila.map(o => asObjetoHtml(o)).join('') + '<div class="as-obj vacio"></div>'.repeat(Math.max(0, E.mochila - SAVE.mochila.length));
  const t = asModal(`<h2>${tr('EQUIPO')}</h2><div class="as-equipo"><div class="as-huecos">${huecos}</div><ul class="as-stats">${stats}</ul></div>
    <p class="as-sub">${tr('Mochila')} ${SAVE.mochila.length}/${E.mochila} · ${tr('Toca un objeto para ponerlo; mantenlo pulsado para deshacerlo en plumas.')}</p><div class="as-mochila">${mochila}</div>
    <div class="as-fila"><button class="as-btn2 as-gris" id="as-e-todo" type="button">${tr('DESHACER LOS DE LA MOCHILA')}</button><button class="as-btn2" id="as-e-ok" type="button">${tr('VOLVER')}</button></div>`, 'as-ancha');
  asPintaIconos(t);
  t.querySelectorAll('[data-obj]').forEach(b => {
    const o = [...SAVE.mochila, ...Object.values(SAVE.equipo)].find(x => x.id === b.dataset.obj); if (!o) return;
    let largo = null;
    b.onpointerdown = () => { largo = setTimeout(() => { largo = 'hecho'; confirmBox(tr('¿DESHACER?'), tr('{o} se convierte en {n} plumas.', { o: tr(E.nombres[o.hueco]), n: E.desencantar(o.rareza) }), tr('SÍ'), () => { asDesencantar(o); play('asRefresca'); asPantallaEquipo(); }); }, 600); };
    b.onpointerup = b.onpointerleave = () => { if (largo && largo !== 'hecho') { clearTimeout(largo); largo = null; } };
    b.onclick = () => { if (largo === 'hecho') { largo = null; return; } play('select'); if (b.dataset.puesto) { if (!asQuitarObjeto(o.hueco)) toast(tr('La mochila está llena')); } else asPonerObjeto(o); asPantallaEquipo(); };
  });
  $('#as-e-todo').onclick = () => { if (!SAVE.mochila.length) { play('asNoVale'); return; } confirmBox(tr('¿DESHACER TODO?'), tr('Los {n} objetos de la mochila se convierten en plumas.', { n: SAVE.mochila.length }), tr('SÍ'), () => { for (const o of SAVE.mochila.slice()) asDesencantar(o); play('asRefresca'); asPantallaEquipo(); }); };
  $('#as-e-ok').onclick = () => { play('select'); asCierraModal(); asMenu(); };
}

/* ---------- la herrería ---------- */
function asPantallaHerreria() {
  const E = AS_EQUIPO, puestos = E.huecos.filter(h => SAVE.equipo[h]);
  const lista = puestos.map(h => { const o = SAVE.equipo[h], c = E.herreria(o.nivel); return `<div class="as-forja"><div>${asObjetoHtml(o)}</div><div class="as-forja-txt"><b>+${o.valor + o.nivel} % → +${o.valor + o.nivel + 1} %</b><button class="as-btn2 as-oro" type="button" data-forja="${h}" ${SAVE.plumas < c ? 'disabled' : ''}>${tr('MEJORAR')} · ${c}</button></div></div>`; }).join('');
  const t = asModal(`<h2>${tr('HERRERÍA')}</h2><p class="as-sub">${tr('Sube los objetos que llevas puestos: +1 % cada vez. Tienes {n} plumas.', { n: SAVE.plumas })}</p>
    ${lista || `<p>${tr('No llevas nada puesto. Ponte algo en el Equipo.')}</p>`}<button class="as-btn2" id="as-h-ok" type="button">${tr('VOLVER')}</button>`, 'as-ancha');
  asPintaIconos(t);
  t.querySelectorAll('[data-forja]').forEach(b => b.onclick = () => { const o = SAVE.equipo[b.dataset.forja], c = E.herreria(o.nivel); if (SAVE.plumas < c) { play('asNoVale'); return; } SAVE.plumas -= c; o.nivel++; asGuarda(); play('asSube'); asPantallaHerreria(); });
  $('#as-h-ok').onclick = () => { play('select'); asCierraModal(); asMenu(); };
}

/* ---------- los logros ---------- */
function asPantallaLogros() {
  const filas = AS_LOGROS.map(l => { const hecho = !!SAVE.logros[l.id], puede = !hecho && l.cond(SAVE.stats); return `<li class="${hecho ? 'hecho' : puede ? 'puede' : ''}"><span>${asH(tr(l.txt))}</span>${hecho ? `<b>✓</b>` : puede ? `<button class="as-btn2 as-oro" type="button" data-logro="${l.id}">${tr('COBRAR')} ${asPlumasHtml(l.premio)}</button>` : asPlumasHtml(l.premio)}</li>`; }).join('');
  const t = asModal(`<h2>${tr('LOGROS')}</h2><ul class="as-logros">${filas}</ul><button class="as-btn2" id="as-l-ok" type="button">${tr('VOLVER')}</button>`, 'as-ancha');
  t.querySelectorAll('[data-logro]').forEach(b => b.onclick = () => { const l = AS_LOGROS.find(x => x.id === b.dataset.logro); SAVE.logros[l.id] = 1; SAVE.plumas += l.premio; asGuarda(); play('asCofre'); asPantallaLogros(); });
  $('#as-l-ok').onclick = () => { play('select'); asCierraModal(); asMenu(); };
}

/* ---------- la tienda de fuera ---------- */
function asPantallaTienda() {
  const E = AS_EQUIPO;
  const t = asModal(`<h2>${tr('TIENDA')}</h2><p class="as-sub">${tr('Tienes {n} plumas.', { n: SAVE.plumas })}</p>
    <div class="as-ofertas">
      <button class="as-oferta" type="button" id="as-t-cofre" ${SAVE.plumas < E.cofreTienda ? 'disabled' : ''}><i data-ico="equipo-casco"></i><b>${tr('Cofre de equipo')}</b><small>${tr('Un objeto al azar, raro o épico')}</small>${asPlumasHtml(E.cofreTienda)}</button>
      <button class="as-oferta" type="button" id="as-t-ad"><i data-ico="anuncio"></i><b>${tr('Plumas gratis')}</b><small>${tr('+20 plumas con un anuncio de prueba')}</small></button>
    </div><button class="as-btn2" id="as-t-ok" type="button">${tr('VOLVER')}</button>`, 'as-ancha');
  asPintaIconos(t);
  $('#as-t-cofre').onclick = () => { if (SAVE.plumas < E.cofreTienda) { play('asNoVale'); return; } SAVE.plumas -= E.cofreTienda; const o = asObjetoNuevo(Math.random() < 0.3 ? 2 : 1); const fuera = asGuardaObjetos([o]); play('asCofre'); toast(fuera ? tr('Mochila llena: el objeto se ha deshecho en plumas') : tr('{o}: +{v} % de {s}', { o: tr(E.nombres[o.hueco]), v: o.valor, s: tr(E.stats[o.stat]) }), true); asPantallaTienda(); };
  $('#as-t-ad').onclick = () => asAnuncio(() => { SAVE.plumas += 20; asGuarda(); play('asCofre'); asPantallaTienda(); });
  $('#as-t-ok').onclick = () => { play('select'); asCierraModal(); asMenu(); };
}

;
// Fans of Kingdom · Novedades: lo publicado de esta demo, la versión más nueva primero. La Biblioteca de la raíz lo enseña en su tarjeta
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
  { v: '0.1.0', real: ["<b>FANS OF KINGDOM</b>, prototipo: vuelve la primera versión de Fans of Asalto con nombre propio. Compra a los Animales Locos en la tienda (cada compra es un héroe más en la cuadrícula), combina sus 7 clases y baja por la mazmorra de Microblizz en batallas automáticas.", "Elige camino con las flechas de la arena, abre cofres, escoge reliquias en los altares y derrota al jefe. Fuera de la partida: <b>Equipo</b>, <b>Herrería</b>, <b>Logros</b> y <b>Tienda</b>."], joke: ["Microblizz cerró el Asalto y los Animales Locos montaron un reino en el sótano. Recursos Humanos sigue buscando el formulario para quejarse."] },
];
