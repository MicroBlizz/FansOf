// Fans Of · paquete games/zombies/paquetes/juego.js (construir, ADR 276): 60 archivos; la tabla de líneas va en games/zombies/paquetes/juego.js.lineas.json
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
// Fans of Zombies (copiado de Fans of Ratkov, ADR 068) · TEXTOS: en el código y en los datos todo va en español; el inglés está en idioma/en*.js y solo se carga si juegas
// en inglés. tr() es el de core; trf('Has usado: %1.', nombre) traduce y rellena los huecos. Para probar: ?idioma=en
'use strict';
function trf(s, ...v) { let t = tr(s); v.forEach((x, i) => { t = t.split('%' + (i + 1)).join(x); }); return t; }

;
// Fans of Zombies (copiado de Fans of Ratkov, ADR 068) · UTILIDADES: cuentas pequeñas que usa todo el juego. Lo de core/js/sistema/utiles.js ($, rand, clamp, lerp, pick…)
// ya está cargado; aquí va lo que falta, con nombres propios para no pisarlo.
'use strict';
const TAU = Math.PI * 2;
const entre = (a, b) => a + Math.random() * (b - a);
const entero = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const azar = p => Math.random() < p;
const lejos = (ax, az, bx, bz) => Math.hypot(bx - ax, bz - az);
// la diferencia entre dos ángulos, de -π a π
function giroA(a, b) { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
// elige de una lista de [cosa, peso]
function sorteo(lista) { let t = 0; for (const [, p] of lista) t += p; let r = Math.random() * t; for (const [c, p] of lista) { r -= p; if (r <= 0) return c; } return lista[lista.length - 1][0]; }
// azar repetible (para el decorado: tiene que salir siempre igual)
function semilla(s) { let x = s >>> 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; }
// minutos y segundos
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
// número con separador de miles (las chapas)
const miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// escapar texto para meterlo en HTML
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// un elemento por id
const el = id => document.getElementById(id);

;
// Fans of Zombies (copiado de Fans of Ratkov, ADR 068) · SONIDO: usa el motor de sonido y las canciones de la serie (core/js/sistema/sonido.js y core/js/serie/canciones.js;
// todo se crea con código, sin archivos). Aquí está lo que ese motor pide al juego (volumen y silencio), los efectos propios
// (cada arma suena distinta, recargar, registrar, la anomalía…), el viento que sube cuando llega la ventisca y qué canción suena.
'use strict';
const sonidoApagado = () => AJUSTES.mudo;
const volGeneral = () => (AJUSTES.mudo ? 0 : 0.55);
const volMusica = () => (AJUSTES.sinMusica ? 0 : 0.21);

Object.assign(SFX, {
  pistola: (v = 1) => { noise(0.07, 0.16 * v, 2200, 'bandpass'); tone(420, 120, 0.06, 'square', 0.05 * v); },
  metralleta: (v = 1) => { noise(0.05, 0.12 * v, 2600, 'bandpass'); tone(300, 110, 0.04, 'square', 0.04 * v); },
  escopeta: (v = 1) => { noise(0.22, 0.32 * v, 900); tone(140, 50, 0.18, 'sine', 0.22 * v); },
  fusil: (v = 1) => { noise(0.08, 0.2 * v, 1600, 'bandpass'); tone(220, 70, 0.08, 'sawtooth', 0.06 * v); },
  franco: (v = 1) => { noise(0.3, 0.3 * v, 1200); tone(1600, 160, 0.25, 'sawtooth', 0.06 * v); },
  silencio: () => { noise(0.05, 0.05, 4200, 'highpass'); },
  enemigo: () => noise(0.06, 0.07, 1800, 'bandpass'),
  minigun: () => { noise(0.04, 0.08, 2000, 'bandpass'); tone(160, 120, 0.04, 'square', 0.03); },
  vacio: () => tone(900, 900, 0.03, 'square', 0.05),
  recarga: () => { noise(0.05, 0.1, 3000, 'highpass'); noise(0.06, 0.1, 2400, 'highpass', 0.22); tone(500, 700, 0.05, 'square', 0.04, 0.3); },
  registra: () => { noise(0.08, 0.06, 1400, 'bandpass'); noise(0.08, 0.05, 1100, 'bandpass', 0.12); },
  aparece: () => tone(720, 960, 0.06, 'triangle', 0.05),
  coge: () => { tone(520, 780, 0.06, 'triangle', 0.07); noise(0.04, 0.05, 2000, 'bandpass'); },
  raro: () => { tone(1600, 1600, 0.06, 'square', 0.04); tone(1200, 1200, 0.06, 'square', 0.04, 0.07); tone(1900, 1900, 0.1, 'square', 0.04, 0.14); },
  impacto: () => noise(0.05, 0.08, 2600, 'bandpass'),
  carne: () => { noise(0.07, 0.12, 700); tone(160, 90, 0.06, 'sine', 0.1); },
  metal: () => { noise(0.05, 0.08, 4200, 'highpass'); tone(1800, 1400, 0.05, 'square', 0.03); },
  dolor: () => { noise(0.1, 0.18, 500); tone(240, 120, 0.12, 'sawtooth', 0.06); },
  esquiva: () => noise(0.14, 0.1, 1800, 'bandpass'),
  cura: () => { tone(500, 760, 0.16, 'sine', 0.06); tone(760, 1020, 0.18, 'sine', 0.05, 0.1); },
  bebe: () => { tone(300, 260, 0.1, 'sine', 0.06); tone(280, 240, 0.1, 'sine', 0.06, 0.14); },
  lanza: () => tone(500, 260, 0.15, 'triangle', 0.06),
  explota: () => { noise(0.8, 0.5, 520); tone(90, 32, 0.6, 'sine', 0.45); },
  lag: () => { for (let i = 0; i < 6; i++) tone(entre(200, 1800), 0, 0.03, 'square', 0.05, i * 0.035); },
  cuelgue: () => { tone(880, 880, 0.12, 'square', 0.06); tone(660, 660, 0.12, 'square', 0.06, 0.15); tone(440, 440, 0.3, 'square', 0.06, 0.3); },
  alarma: () => { tone(620, 620, 0.3, 'sawtooth', 0.05); tone(460, 460, 0.3, 'sawtooth', 0.05, 0.35); },
  salida: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.08, i * 0.1)),
  puerta: () => { noise(0.25, 0.12, 600); tone(140, 100, 0.25, 'square', 0.04); },
  compra: () => { tone(988, 988, 0.06, 'square', 0.05); tone(1319, 1319, 0.14, 'square', 0.05, 0.06); },
  fabrica: () => { noise(0.1, 0.08, 2500, 'bandpass'); noise(0.1, 0.08, 1500, 'bandpass', 0.12); tone(700, 1050, 0.14, 'triangle', 0.06, 0.26); },
  alerta: () => { tone(880, 1320, 0.08, 'square', 0.04); },
  bocina: () => { tone(98, 94, 1.1, 'sawtooth', 0.07); tone(147, 141, 1.1, 'sawtooth', 0.05); tone(98, 94, 0.7, 'sawtooth', 0.06, 1.3); },
});
Object.assign(THROTTLE, { metralleta: 50, fusil: 60, minigun: 45, enemigo: 60, impacto: 40, carne: 50, metal: 50, dolor: 200, registra: 300, aparece: 90, vacio: 200, alerta: 400 });

// la canción que debe sonar ahora (las cortas suenan una vez y sigue la del refugio)
let MUSICA = null;
function musica(n) {
  const T = TRACKS[n];
  MUSICA = T && T.once ? T.next || null : n;
  if (AC && M.bus) musicSet(n);
}
function vigilaMusica() {
  if (!AC || !M.bus || (M.trk && M.trk.once)) return;
  if (M.name !== MUSICA) musicSet(MUSICA);
}
function cambiaSonido() { AJUSTES.mudo = !AJUSTES.mudo; guardaAjustes(); applyVolume(); if (!AJUSTES.mudo) { audioInit(); play('select'); } }
function cambiaMusica() { AJUSTES.sinMusica = !AJUSTES.sinMusica; guardaAjustes(); applyVolume(); play('select'); }

// ---------- el viento: un ruido que sopla siempre bajito y ruge cuando llega la ventisca ----------
const VIENTO = { s: null, g: null, f: null };
function vientoSuena(fuerza) {
  if (!AC || !master || !noiseBuf) return;
  if (!VIENTO.s) {
    try {
      VIENTO.s = AC.createBufferSource(); VIENTO.s.buffer = noiseBuf; VIENTO.s.loop = true;
      VIENTO.f = AC.createBiquadFilter(); VIENTO.f.type = 'bandpass'; VIENTO.f.Q.value = 0.7; VIENTO.f.frequency.value = 500;
      VIENTO.g = AC.createGain(); VIENTO.g.gain.value = 0; VIENTO.s.connect(VIENTO.f); VIENTO.f.connect(VIENTO.g); VIENTO.g.connect(master); VIENTO.s.start();
    } catch (e) { VIENTO.s = null; return; }
  }
  const t = AC.currentTime, f = sonidoApagado() ? 0 : fuerza;
  VIENTO.g.gain.setTargetAtTime(0.012 + 0.11 * f, t, 0.4);
  VIENTO.f.frequency.setTargetAtTime(380 + 900 * f + Math.sin(t * 0.7) * 120, t, 0.3);
}
function vientoCalla() { if (VIENTO.g && AC) VIENTO.g.gain.setTargetAtTime(0, AC.currentTime, 0.2); }

;
// Fans of Zombies (copiado de Fans of Ratkov, ADR 068) · EL MOTOR 3D: three.js (el mismo de Terminal Shock). El mundo se pinta a poca resolución (unos 300 puntos de alto) y se
// amplía sin suavizar, con un contorno oscuro en los bordes de las cosas: así parece pixel art. La cámara es ortográfica (sin perspectiva),
// mira de frente y desde arriba, y sigue al jugador. Aquí también está la OBRA, que junta muchas cajas en una sola malla para que
// el móvil pinte la ciudad entera sin ahogarse, y los edificios que se vuelven transparentes cuando te tapan.
'use strict';
const MOTOR = { r: null, escena: null, cam: null, rt: null, post: null, postCam: null, postMat: null, W: 0, H: 0, RW: 0, RH: 0, vista: 24, x: 0, z: 0, sol: null, luces: [], nieve: null, tapan: [], ventisca: 0 };
const ELEV = 0.74;                   // la inclinación de la cámara (en radianes, desde el suelo)
const DIST_CAM = 60;

function iniciaMotor() {
  const r = new THREE.WebGLRenderer({ canvas: el('cv'), antialias: false, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap; r.autoClear = true;
  MOTOR.r = r;
  const e = new THREE.Scene(); e.background = new THREE.Color(0x7a8692); e.fog = new THREE.Fog(0x8a96a2, 50, 95); MOTOR.escena = e;
  MOTOR.cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 1, 160);
  // luz: cielo gris de invierno y un sol pálido que hace sombras (la sombra sigue a la cámara)
  e.add(MOTOR.hemi = new THREE.HemisphereLight(0xc4d2e4, 0x4a5262, 0.68));
  const s = new THREE.DirectionalLight(0xeef0f8, 0.55); s.castShadow = true; s.shadow.mapSize.set(1024, 1024);
  Object.assign(s.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 }); s.shadow.bias = -0.002;
  e.add(s, s.target); MOTOR.sol = s;
  // luces que se mueven (fogonazos, explosiones, la salida): unas pocas y se reutilizan
  for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xffa040, 0, 6, 2); e.add(l); MOTOR.luces.push({ l, t: 0, dura: 0, f: 0 }); }
  // el pintado a poca resolución y el retoque final
  MOTOR.rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  MOTOR.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  MOTOR.postMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: MOTOR.rt.texture }, res: { value: new THREE.Vector2(4, 4) }, frio: { value: 0 }, dano: { value: 0 }, lag: { value: 0 }, hora: { value: 0 }, blanco: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: [
      'varying vec2 v; uniform sampler2D t; uniform vec2 res; uniform float frio, dano, lag, hora, blanco;',
      'float L(vec3 c){ return dot(c,vec3(.3,.59,.11)); }',
      'float h1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
      'void main(){ vec2 uv=v;',
      ' if(lag>0.){ float fila=floor(uv.y*res.y/6.); float s=step(0.86,h1(vec2(fila,floor(hora*12.)))); uv.x+=s*lag*0.04*(h1(vec2(fila,hora))-.5); }',
      ' vec2 px=1.0/res; vec2 q=(floor(uv*res)+0.5)/res; vec3 c=texture2D(t,q).rgb; float l=L(c);',
      ' float n=L(texture2D(t,q+vec2(0.,px.y)).rgb), e=L(texture2D(t,q+vec2(px.x,0.)).rgb);',
      ' if(max(abs(l-n),abs(l-e))>0.15) c*=0.72;',
      ' if(lag>0.){ c.r=mix(c.r,texture2D(t,q+vec2(px.x*2.,0.)).r,lag); c.b=mix(c.b,texture2D(t,q-vec2(px.x*2.,0.)).b,lag); }',
      ' c=mix(c,c*vec3(.93,.98,1.07),.5);',
      ' float vg=distance(v,vec2(.5));',
      ' c=mix(c,vec3(.82,.9,1.),frio*smoothstep(.35,.75,vg)*.7);',
      ' c=mix(c,vec3(.6,.02,.04),dano*smoothstep(.25,.75,vg));',
      ' c=mix(c,vec3(.9,.94,1.),blanco*(.25+.35*h1(floor(v*res/2.)+hora)));',
      ' c=floor(c*22.0+0.5)/22.0; c*=smoothstep(1.05,.5,vg)*.22+.78;',
      ' gl_FragColor=vec4(c,1.); }'].join('\n'),
  });
  MOTOR.post = new THREE.Scene(); MOTOR.post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), MOTOR.postMat));
  // los copos que caen alrededor de la cámara
  const n = 900, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = entre(-30, 30); pos[i * 3 + 1] = entre(0, 20); pos[i * 3 + 2] = entre(-30, 30); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  MOTOR.nieve = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false }));
  MOTOR.nieve.frustumCulled = false; e.add(MOTOR.nieve);
  ajustaTamano(); window.addEventListener('resize', ajustaTamano);
}
// cuántos puntos tiene de alto la imagen que se pinta y cuánto mundo se ve
function ajustaTamano() {
  const W = window.innerWidth, H = window.innerHeight; MOTOR.W = W; MOTOR.H = H;
  MOTOR.r.setSize(W, H, false);
  // Zombies va siempre en HD (Daniel, 6-11-2026): 540 puntos de alto (o los de la pantalla, si tiene menos); Ratkov pinta a 300 para el pixel art
  const corto = Math.min(540, Math.min(W, H));
  const k = corto / Math.min(W, H);
  MOTOR.RW = Math.max(64, Math.round(W * k)); MOTOR.RH = Math.max(64, Math.round(H * k));
  MOTOR.rt.setSize(MOTOR.RW, MOTOR.RH); MOTOR.postMat.uniforms.res.value.set(MOTOR.RW, MOTOR.RH);
  // en vertical se ve algo más de mundo para no ir a ciegas
  const vista = W < H ? 21 : 25, ar = W / H;
  const c = MOTOR.cam;
  if (ar >= 1) { c.top = vista / 2; c.bottom = -vista / 2; c.left = -vista * ar / 2; c.right = vista * ar / 2; }
  else { c.left = -vista / 2; c.right = vista / 2; c.top = vista / ar / 2; c.bottom = -vista / ar / 2; }
  c.updateProjectionMatrix(); MOTOR.vista = vista;
}
// la cámara mira al punto (x, z) del suelo; se mueve a saltos de un punto de pantalla para que el pixel art no tiemble
function camaraEn(x, z) {
  const c = MOTOR.cam, tx = (c.right - c.left) / MOTOR.RW;
  const sx = Math.round(x / tx) * tx, sz = Math.round(z * Math.sin(ELEV) / tx) * tx / Math.sin(ELEV);
  MOTOR.x = sx; MOTOR.z = sz;
  c.position.set(sx, Math.sin(ELEV) * DIST_CAM, sz + Math.cos(ELEV) * DIST_CAM); c.lookAt(sx, 0, sz);
  const s = MOTOR.sol; s.position.set(sx - 18, 34, sz + 14); s.target.position.set(sx, 0, sz); s.target.updateMatrixWorld();
}
// de la pantalla (en puntos de la ventana) al suelo, y del suelo a la pantalla
const _v3 = new THREE.Vector3();
function pantallaASuelo(px, py) {
  const c = MOTOR.cam; _v3.set(px / MOTOR.W * 2 - 1, -(py / MOTOR.H) * 2 + 1, 0).unproject(c);
  const dir = new THREE.Vector3(); c.getWorldDirection(dir);
  const t = -_v3.y / dir.y; return { x: _v3.x + dir.x * t, z: _v3.z + dir.z * t };
}
function sueloAPantalla(x, y, z) { _v3.set(x, y, z).project(MOTOR.cam); return { x: (_v3.x + 1) / 2 * MOTOR.W, y: (1 - _v3.y) / 2 * MOTOR.H }; }

// un destello de luz que se apaga solo (fogonazo, explosión)
function destello(x, y, z, color, fuerza, dura, alcance = 6) {
  let m = MOTOR.luces.find(l => l.t <= 0) || MOTOR.luces.reduce((a, b) => (a.t < b.t ? a : b));
  m.l.position.set(x, y, z); m.l.color.setHex(color); m.l.distance = alcance; m.f = fuerza; m.t = dura; m.dura = dura;
}
function avanzaMotor(dt, hora) {
  for (const m of MOTOR.luces) { m.t -= dt; m.l.intensity = m.t > 0 ? m.f * (m.t / m.dura) : 0; }
  // la nieve cae con viento y se recoloca alrededor de la cámara
  const p = MOTOR.nieve.geometry.attributes.position, a = p.array, v = (MOTOR.ventisca || 0), cx = MOTOR.x, cz = MOTOR.z;
  for (let i = 0; i < a.length; i += 3) {
    a[i] += (dt * (1.2 + v * 9) + Math.sin(hora + i) * dt * 0.4) * (MOTOR.deriva || 1); a[i + 1] -= dt * (2.2 + v * 3) * (MOTOR.caida || 1); a[i + 2] += dt * (0.4 + v * 3);
    if (a[i + 1] < 0) a[i + 1] += 20;
    if (a[i] > cx + 30) a[i] -= 60; else if (a[i] < cx - 30) a[i] += 60;
    if (a[i + 2] > cz + 30) a[i + 2] -= 60; else if (a[i + 2] < cz - 30) a[i + 2] += 60;
  }
  p.needsUpdate = true;
  MOTOR.nieve.material.size = (MOTOR.tamCopo || 1.5) + v * 1.5;   // Zombies: el tamaño y la caída cambian con la estación (js/estaciones-vista.js)
}
function pintaEscena() {
  const r = MOTOR.r;
  r.setRenderTarget(MOTOR.rt); r.render(MOTOR.escena, MOTOR.cam);
  r.setRenderTarget(null); r.render(MOTOR.post, MOTOR.postCam);
}

/* ---------- materiales y texturas ---------- */
const MATS = {};
function matColor(c, e) { const k = c + ':' + (e || 0); return MATS[k] || (MATS[k] = new THREE.MeshLambertMaterial({ color: c, emissive: e || 0 })); }
function matBasico(c) { const k = 'b' + c; return MATS[k] || (MATS[k] = new THREE.MeshBasicMaterial({ color: c })); }
const MAT_VC = new THREE.MeshLambertMaterial({ vertexColors: true });
function textura(w, h, dibuja) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dibuja(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/* ---------- la OBRA: junta muchas piezas en pocas mallas ---------- */
// piezas de color (cajas, cilindros, conos) → una malla con colores por vértice; piezas con textura → una malla por textura
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _col = new THREE.Color();
class Obra {
  constructor() { this.color = []; this.tex = new Map(); }
  _pon(geo, x, y, z, rx, ry, rz, destino, color) {
    _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _p.set(x, y, z); _m4.compose(_p, _q, _s);
    const g = (geo.index ? geo.toNonIndexed() : geo); g.applyMatrix4(_m4);
    if (color != null) { _col.setHex(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = _col.r; a[i * 3 + 1] = _col.g; a[i * 3 + 2] = _col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    destino.push(g); return g;
  }
  caja(w, h, d, color, x, y, z, ry, rx, rz) { this._pon(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz, this.color, color); }
  cil(r1, r2, h, n, color, x, y, z, rx, ry, rz) { this._pon(new THREE.CylinderGeometry(r1, r2, h, n), x, y, z, rx, ry, rz, this.color, color); }
  cono(r, h, n, color, x, y, z, rx, ry, rz) { this._pon(new THREE.ConeGeometry(r, h, n), x, y, z, rx, ry, rz, this.color, color); }
  // un plano con textura (repetida rx × ry veces), de pie mirando hacia +z (o tumbado si tumbado = true)
  plano(w, h, tex, rx, ry, x, y, z, giro = 0, tumbado = false) {
    const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry);
    if (!this.tex.has(tex)) this.tex.set(tex, []);
    this._pon(g, x, y, z, tumbado ? -Math.PI / 2 : 0, giro, 0, this.tex.get(tex), null);
  }
  // termina: devuelve un grupo con las mallas (y lo añade a la escena si se pide)
  hecha(sombra = true, transparente = false) {
    const grupo = new THREE.Group();
    if (this.color.length) grupo.add(this._malla(this.color, transparente ? MAT_VC.clone() : MAT_VC, sombra, true));
    for (const [tex, geos] of this.tex) { const m = new THREE.MeshLambertMaterial({ map: tex }); grupo.add(this._malla(geos, m, sombra, false)); }
    this.color = []; this.tex = new Map();
    return grupo;
  }
  _malla(geos, mat, sombra, conColor) {
    let n = 0; for (const g of geos) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), extra = new Float32Array(n * (conColor ? 3 : 2));
    let i = 0, j = 0;
    for (const g of geos) {
      pos.set(g.attributes.position.array, i * 3); nor.set(g.attributes.normal.array, i * 3);
      const ex = conColor ? g.attributes.color : g.attributes.uv; extra.set(ex.array, j); j += ex.array.length; i += g.attributes.position.count;
      g.dispose();
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute(conColor ? 'color' : 'uv', new THREE.BufferAttribute(extra, conColor ? 3 : 2)); geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, mat); m.castShadow = sombra; m.receiveShadow = true; return m;
  }
}

/* ---------- los edificios que te tapan se vuelven transparentes ---------- */
// cada uno: { grupo, x0, x1, z0, z1, h }. Te tapa si estás detrás (más al norte) y dentro de lo que su altura cubre en pantalla
function apuntaTapa(grupo, x0, x1, z0, z1, h) {
  const mats = []; grupo.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); } });
  MOTOR.tapan.push({ grupo, x0, x1, z0, z1, h, mats, op: 1 });
}
function avanzaTapan(px, pz, dt) {
  const fondo = 1 / Math.tan(ELEV);
  for (const t of MOTOR.tapan) {
    const tapa = px > t.x0 - 0.8 && px < t.x1 + 0.8 && pz < t.z1 && pz > t.z0 - t.h * fondo - 0.5;
    const quiere = tapa ? 0.28 : 1;
    if (Math.abs(t.op - quiere) < 0.01) continue;
    t.op += (quiere - t.op) * Math.min(1, dt * 8);
    for (const m of t.mats) { m.opacity = t.op; m.depthWrite = t.op > 0.95; }
  }
}

;
// Fans of Zombies (copiado de Fans of Ratkov, ADR 068) · LOS MODELOS: el escuadrón (CrazyBunny, MadSquirrel, SlyFox, JunkCoon y MeerCat con equipo de invierno) y lo que hay
// ahí fuera (becario carroñero, Seguridad Microblizz, El Auditor y El Lag). Cada uno es un grupo con su cuerpo, dos piernas que se
// mueven al andar y el arma en la mano. Todo low-poly con cajas, juntadas con la OBRA (js/motor.js) para que pesen poco.
'use strict';
const NIEVE_C = 0xdfe6ee, NEGRO_C = 0x16181c, ARMA_C = 0x24272c;
// una caja dentro de otra pieza (con su desplazamiento)
const en = (o, b) => (w, h, d, c, x, y, z, rx, ry, rz) => o.caja(w, h, d, c, b[0] + x, b[1] + y, b[2] + z, ry, rx, rz);

// el cuerpo común: chaquetón, chaleco con cargadores, brazos, mochila y bufanda. Devuelve también las piernas
function cuerpoBase(o, op) {
  const c = en(o, [0, 0, 0]);
  c(0.62, 0.66, 0.42, op.chaqueta, 0, 0.92, 0);
  c(0.66, 0.5, 0.48, op.chaleco || 0x4a5236, 0, 0.95, 0.01);
  for (const x of [-0.2, 0, 0.2]) c(0.16, 0.18, 0.08, op.bolsillo || 0x3a4028, x, 0.84, 0.27);
  if (op.parche) c(0.14, 0.1, 0.02, op.parche, -0.2, 1.1, 0.26);
  for (const s of [-1, 1]) { c(0.2, 0.5, 0.22, op.chaqueta, s * 0.42, 0.95, 0.06, 0, 0, s * 0.15); c(0.18, 0.14, 0.2, op.guante || ARMA_C, s * 0.44, 0.7, 0.16); }
  if (op.mochila !== false) { const m = op.mochila || {}; const w = m.w || 0.56, h = m.h || 0.6, d = m.d || 0.32, y = m.y || 1.0; c(w, h, d, m.c || 0x5a4a32, 0, y, -0.22 - d / 2); c(w * 0.8, 0.12, 0.1, 0x3a3024, 0, y + 0.1, -0.24 - d); if (m.nieve) c(w + 0.02, 0.06, d + 0.02, NIEVE_C, 0, y + h / 2, -0.22 - d / 2); }
  if (op.bufanda) c(0.5, 0.14, 0.44, op.bufanda, 0, 1.3, 0.02);
}
function piernas(op) {
  return [-1, 1].map(s => { const o = new Obra(); o.caja(0.24, 0.5, 0.26, op.pantalon, 0, -0.27, 0); o.caja(0.28, 0.16, 0.34, NEGRO_C, 0, -0.52, 0.04); const m = o.hecha(); m.position.set(s * 0.15, 0.6, 0); return m; });
}
function cabezaBase(o, op) {
  const b = [0, 1.58, 0.02], c = en(o, b);
  c(0.62, 0.52, 0.52, op.pelo, 0, 0, 0);
  c(0.36, 0.22, 0.2, op.hocico || 0xf2ece4, 0, -0.1, 0.3); c(0.1, 0.08, 0.06, op.nariz || 0xff8aa8, 0, -0.04, 0.41);
  ojos(c, 0.06, 0.27, 0.15, op.espiral);
  return c;
}
function ojos(c, y, z, sep, espiral) {
  c(0.12, 0.12, 0.04, 0xffffff, -sep, y, z); c(0.07, 0.08, 0.05, NEGRO_C, -sep + 0.02, y, z + 0.01);
  if (espiral) { c(0.16, 0.16, 0.05, 0x8a2bff, sep, y, z); c(0.08, 0.08, 0.06, 0xe2c8ff, sep, y, z + 0.01); }
  else { c(0.12, 0.12, 0.04, 0xffffff, sep, y, z); c(0.07, 0.08, 0.05, NEGRO_C, sep - 0.02, y, z + 0.01); }
}

/* ---------- el escuadrón ---------- */
const ANIMAL_MODELO = {
  bunny: o => {
    cuerpoBase(o, { chaqueta: 0xe8e4f0, chaleco: 0x4a5236, parche: 0xff7a1a, bufanda: 0xff7a1a, mochila: { c: 0xc45a12, h: 0.66, nieve: true } });
    const c0 = en(o, [0, 0, 0]); c0(0.78, 0.5, 0.1, 0xff7a1a, 0, 1.05, -0.18, -0.15);
    const c = cabezaBase(o, { pelo: 0xf7f3ff, hocico: 0xffffff, nariz: 0xffb3cf, espiral: true });
    for (const s of [-1, 1]) { c(0.14, 0.7, 0.1, 0xf7f3ff, s * 0.17, 0.62, -0.02, 0, 0, -s * 0.12); c(0.07, 0.5, 0.02, 0xffb3cf, s * 0.17, 0.62, 0.04, 0, 0, -s * 0.12); }
    c(0.7, 0.2, 0.6, 0x4a5236, 0, 0.26, 0); c(0.74, 0.06, 0.64, 0x5a6244, 0, 0.16, 0);
    c(0.3, 0.14, 0.14, NEGRO_C, 0, 0.38, 0.2, -0.6); c(0.08, 0.08, 0.08, 0x2a8a4a, -0.07, 0.44, 0.3); c(0.08, 0.08, 0.08, 0x2a8a4a, 0.07, 0.44, 0.3);
    c(0.4, 0.08, 0.3, 0xf9c531, 0.08, 0.42, -0.02, 0, 0, 0.25); for (const x of [-0.13, 0.02, 0.17]) o.cono(0.06, 0.16, 4, 0xf9c531, x + 0.08, 1.58 + 0.53 + x * 0.25, 0, 0, 0, 0.25);
    return { pantalon: 0x3a3e48 };
  },
  squirrel: o => {
    cuerpoBase(o, { chaqueta: 0x6a4a3a, chaleco: 0x5a6244, bufanda: 0xff9bb0, mochila: { c: 0x6a5a40, h: 0.46, w: 0.44, y: 1.05 } });
    const c = cabezaBase(o, { pelo: 0xb14d1c, hocico: 0xf6d7a7, nariz: 0xff9bb0 });
    for (const s of [-1, 1]) { c(0.14, 0.2, 0.1, 0xb14d1c, s * 0.22, 0.32, 0, 0, 0, -s * 0.3); c(0.06, 0.1, 0.06, 0x7a3410, s * 0.25, 0.45, 0, 0, 0, -s * 0.3); }
    c(0.66, 0.18, 0.56, 0xd8443a, 0, 0.26, 0); c(0.14, 0.14, 0.14, 0xf0e8e0, 0, 0.42, 0);
    const k = en(o, [0, 0, 0]);
    [[0, 0.5, -0.5, 0.4], [0, 0.9, -0.75, 0.46], [0, 1.4, -0.8, 0.46], [0, 1.85, -0.62, 0.4]].forEach(([x, y, z, s], i) => k(s, s, s * 0.8, i % 2 ? 0xc45a22 : 0xb14d1c, x, y, z, 0.3 * i));
    k(0.4, 0.08, 0.3, NIEVE_C, 0, 2.08, -0.6);
    return { pantalon: 0x4a4038 };
  },
  fox: o => {
    cuerpoBase(o, { chaqueta: 0xe4e8ee, chaleco: 0xc8ced6, bolsillo: 0xb0b8c2, mochila: false });
    const k = en(o, [0, 0, 0]); k(0.8, 0.9, 0.12, 0xe8ecf0, 0, 1.0, -0.3, -0.1);
    for (const [x, y, c2] of [[-0.25, 0.7, 0xc8d0d8], [0.1, 1.2, 0x9aa4ae], [0.25, 0.8, 0xc8d0d8], [-0.1, 1.1, 0x9aa4ae]]) k(0.16, 0.25, 0.06, c2, x, y, -0.38);
    const c = cabezaBase(o, { pelo: 0xe8702a, hocico: 0xfff4e6, nariz: 0x2b1622 });
    for (const s of [-1, 1]) { o.cono(0.15, 0.34, 4, 0xe8702a, s * 0.2, 1.58 + 0.4, 0.02, 0, Math.PI / 4, -s * 0.2); }
    c(0.68, 0.22, 0.58, 0xe4e8ee, 0, 0.22, -0.04); c(0.5, 0.1, 0.06, NEGRO_C, 0, 0.1, 0.28);
    k(0.3, 0.3, 0.7, 0xe8702a, 0, 0.55, -0.55, -0.6); k(0.28, 0.28, 0.3, 0xfff4e6, 0, 0.3, -0.9, -0.6);
    return { pantalon: 0xd8dee6 };
  },
  junkcoon: o => {
    cuerpoBase(o, { chaqueta: 0x5a5e68, chaleco: 0x4a4a40, bufanda: 0x6a8a3a, mochila: { c: 0x6a6252, h: 1.0, w: 0.74, d: 0.5, y: 1.25 } });
    const k = en(o, [0, 0, 0]);
    k(0.2, 0.5, 0.2, 0x8a8f99, -0.2, 1.95, -0.45, 0.3); k(0.3, 0.2, 0.2, 0xffcb3d, 0.18, 1.85, -0.6, 0, 0.4); k(0.24, 0.24, 0.24, 0x3a7de0, -0.05, 1.8, -0.7);
    const c = cabezaBase(o, { pelo: 0x8d8f99, hocico: 0xc9cbd3, nariz: 0x2a2e3a });
    c(0.64, 0.14, 0.1, 0x2a2e3a, 0, 0.07, 0.26); ojos(c, 0.07, 0.32, 0.15);
    for (const s of [-1, 1]) c(0.18, 0.2, 0.1, 0x8d8f99, s * 0.22, 0.32, 0);
    c(0.66, 0.14, 0.56, 0x3a3e48, 0, 0.3, 0); c(0.7, 0.04, 0.3, 0x3a3e48, 0, 0.24, 0.32);
    for (let i = 0; i < 4; i++) k(0.24, 0.24, 0.2, i % 2 ? 0x2a2e3a : 0x8d8f99, 0, 0.45 - i * 0.03, -0.62 - i * 0.18, -0.4);
    return { pantalon: 0x3a3e48 };
  },
  meercat: o => {
    cuerpoBase(o, { chaqueta: 0xd6def0, chaleco: 0xd6def0, bolsillo: 0xff4b5c, mochila: { c: 0xf4f4f4, h: 0.6, w: 0.5 } });
    const k = en(o, [0, 0, 0]); k(0.2, 0.06, 0.02, 0xff4b5c, 0, 1.0, -0.55); k(0.06, 0.2, 0.02, 0xff4b5c, 0, 1.0, -0.55);
    for (const s of [-1, 1]) k(0.08, 0.5, 0.3, 0xffffff, s * 0.38, 1.15, -0.42, 0, s * 0.5);
    const c = cabezaBase(o, { pelo: 0xd9b07a, hocico: 0xf0dcb8, nariz: 0x5b3a26 });
    c(0.62, 0.18, 0.2, 0x5b3a26, 0, 0.06, 0.2); ojos(c, 0.06, 0.3, 0.15);
    for (const s of [-1, 1]) c(0.12, 0.14, 0.08, 0x5b3a26, s * 0.26, 0.2, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c(0.1, 0.05, 0.1, 0xffcb3d, Math.cos(a) * 0.26, 0.55, Math.sin(a) * 0.26); }
    return { pantalon: 0x4a4e58 };
  },
};

/* ---------- lo que hay ahí fuera ---------- */
const ENEMIGO_MODELO = {
  carronero: o => {
    const k = en(o, [0, 0, 0]);
    k(0.62, 0.62, 0.42, 0x2a3a6a, 0, 0.92, 0); k(0.04, 0.5, 0.44, 0xe8eef4, -0.24, 0.92, 0); k(0.04, 0.5, 0.44, 0xe8eef4, 0.24, 0.92, 0);
    for (const s of [-1, 1]) k(0.2, 0.5, 0.22, 0x2a3a6a, s * 0.42, 0.95, 0.06, 0, 0, s * 0.15);
    const c = en(o, [0, 1.55, 0]);
    c(0.64, 0.5, 0.5, 0xb8c0cc, 0, 0, 0); c(0.5, 0.34, 0.04, 0x1a3a8a, 0, 0, 0.26);
    c(0.1, 0.06, 0.05, 0x9fd0ff, -0.12, 0.04, 0.29); c(0.1, 0.06, 0.05, 0x9fd0ff, 0.12, 0.04, 0.29); c(0.2, 0.04, 0.05, 0x9fd0ff, 0, -0.1, 0.29);
    c(0.72, 0.26, 0.6, 0x5a4030, 0, 0.32, 0); c(0.74, 0.1, 0.14, 0x8a6a50, 0, 0.22, 0.3); for (const s of [-1, 1]) c(0.12, 0.34, 0.3, 0x5a4030, s * 0.38, 0.02, 0);
    k(0.4, 0.3, 0.3, 0x6a5a40, 0, 1.0, -0.38);
    return { pantalon: 0x2a3a6a, escala: 1.5 };
  },
  seguridad: o => {
    const k = en(o, [0, 0, 0]);
    k(0.8, 0.78, 0.5, 0x3a4660, 0, 1.05, 0); k(0.84, 0.3, 0.54, 0x2a3448, 0, 1.3, 0);
    for (const s of [-1, 1]) { k(0.32, 0.32, 0.4, 0x2a3448, s * 0.55, 1.3, 0); k(0.24, 0.6, 0.26, 0x3a4660, s * 0.55, 0.95, 0.04); }
    const c = en(o, [0, 1.78, 0]);
    c(0.5, 0.42, 0.46, 0x2a3448, 0, 0, 0); c(0.42, 0.1, 0.04, 0xff3a40, 0, 0.02, 0.24); c(0.56, 0.1, 0.52, 0x3a4660, 0, 0.2, 0);
    // el escudo con el logo
    k(0.9, 1.3, 0.08, 0x1a2230, -0.35, 0.95, 0.45, 0, 0.3); k(0.4, 0.6, 0.02, 0x58c8ff, -0.33, 1.0, 0.5, 0, 0.3); k(0.2, 0.4, 0.03, 0x1a2230, -0.32, 1.0, 0.51, 0, 0.3);
    return { pantalon: 0x2a3448, escala: 1.5, piernaAncha: true };
  },
  auditor: o => {
    const k = en(o, [0, 0, 0]);
    k(1.0, 1.0, 0.64, 0x2a2420, 0, 1.4, 0); k(1.04, 0.3, 0.68, 0x6a5a4a, 0, 1.86, 0);
    k(0.4, 0.9, 0.04, 0xe8e4dc, 0, 1.4, 0.33); k(0.14, 0.5, 0.05, 0x8a2a2a, 0, 1.4, 0.35);
    for (const s of [-1, 1]) { k(0.42, 0.42, 0.48, 0x3a3e44, s * 0.7, 1.75, 0); k(0.3, 0.7, 0.32, 0x2a2420, s * 0.7, 1.3, 0.04); }
    k(0.6, 0.7, 0.4, 0x3a3e44, 0, 1.5, -0.45); for (const s of [-1, 1]) o.cil(0.08, 0.08, 0.4, 6, 0xff6a1a, s * 0.2, 1.9, -0.58);
    const c = en(o, [0, 2.28, 0]);
    c(0.52, 0.5, 0.46, 0xe0c4a8, 0, 0, 0); c(0.46, 0.1, 0.06, NEGRO_C, 0, 0.06, 0.24); c(0.3, 0.06, 0.05, 0x8a5a4a, 0, -0.14, 0.24);
    c(0.66, 0.3, 0.6, 0x4a3a30, 0, 0.32, 0); for (const s of [-1, 1]) c(0.14, 0.4, 0.44, 0x4a3a30, s * 0.36, 0.04, 0); c(0.16, 0.14, 0.04, 0xf9c531, 0, 0.36, 0.31);
    return { pantalon: 0x3a3e44, escala: 1.6, piernaAncha: true, alto: 1 };
  },
  lag: o => {
    // tres copias desfasadas: cian, roja y la de verdad morada
    for (const [dx, c1] of [[-0.6, 0x39d5e8], [-0.3, 0xff4b5c], [0, 0x8a2bff]]) {
      const k = en(o, [dx, 0, dx * 0.3]);
      k(0.5, 0.9, 0.4, c1, 0, 0.9, 0); k(0.6, 0.5, 0.5, c1, 0.06, 1.6, 0, 0, 0, 0.2); k(0.3, 0.3, 0.3, dx ? c1 : 0x39d5e8, -0.2, 2.0, 0.1, 0.5, 0.3);
      k(0.16, 1.0, 0.16, c1, 0.45, 1.0, 0.1, 0, 0, 0.5); k(0.16, 0.9, 0.16, c1, -0.4, 0.9, 0, 0, 0, -0.7);
      if (!dx) { k(0.1, 0.1, 0.05, 0xffffff, -0.08, 1.65, 0.26); k(0.1, 0.1, 0.05, 0xffffff, 0.16, 1.62, 0.26); }
    }
    return { pantalon: 0x8a2bff, escala: 1.5, brilla: true };
  },
};

ENEMIGO_MODELO.practicas = ENEMIGO_MODELO.carronero;   // el del tutorial: un carroñero en prácticas

/* ---------- las armas en la mano ---------- */
function modeloArma(id) {
  const o = new Obra();
  const largo = { pistola: 0.35, metralleta: 0.6, escopeta: 0.95, fusil: 1.0, franco: 1.45, trabuco: 0.75, rifleSeg: 0.95, maletin: 0, puno: 0 }[id] ?? 0.6;
  if (id === 'maletin') { o.caja(0.7, 0.5, 0.2, 0x3a2a20, 0, 0, 0); o.caja(0.2, 0.06, 0.06, 0xf9c531, 0, 0.28, 0); for (let i = 0; i < 4; i++) o.cil(0.04, 0.04, 0.7, 5, NEGRO_C, -0.15 + i * 0.1, 0, 0.45, Math.PI / 2); }
  else if (id === 'trabuco') { o.caja(0.18, 0.16, 0.5, 0xc84a3a, 0, 0, 0); o.cil(0.07, 0.07, 0.7, 6, 0x6a6a6a, 0, 0.02, 0.55, Math.PI / 2); }
  else if (largo > 0) {
    o.caja(0.1, 0.14, largo, ARMA_C, 0, 0, largo * 0.35); o.caja(0.08, 0.2, 0.1, ARMA_C, 0, -0.14, 0);
    if (id !== 'pistola') o.caja(0.08, 0.12, 0.24, id === 'rifleSeg' ? 0x2a2e36 : 0x5a4a32, 0, -0.02, -0.15);
    if (id === 'metralleta' || id === 'fusil' || id === 'rifleSeg') o.caja(0.08, 0.2, 0.1, 0x2a2e36, 0, -0.16, largo * 0.3);
    if (id === 'franco') { o.caja(0.08, 0.1, 0.4, NEGRO_C, 0, 0.12, largo * 0.25); o.caja(0.06, 0.06, 0.04, 0x6ad8ff, 0, 0.12, largo * 0.25 + 0.21); }
  }
  const m = o.hecha(); m.userData.boca = largo * 0.85 + 0.1; return m;
}

// monta un personaje: { grupo, cuerpo, piernas, mano (donde va el arma), arma, alto }
function montaPersonaje(tipo, esAnimal) {
  const o = new Obra();
  const op = (esAnimal ? ANIMAL_MODELO[tipo] : ENEMIGO_MODELO[tipo])(o);
  const grupo = new THREE.Group(), cuerpo = o.hecha(); grupo.add(cuerpo);
  const ps = piernas({ pantalon: op.pantalon }); if (op.piernaAncha) ps.forEach(p => p.scale.set(1.3, 1, 1.2));
  ps.forEach(p => grupo.add(p));
  if (op.brilla) { cuerpo.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissive = new THREE.Color(0x401070); } }); }
  const mano = new THREE.Group(); mano.position.set(0.36, op.alto ? 1.15 : 0.82, 0.22); grupo.add(mano);
  grupo.scale.setScalar(op.escala || 1.5);
  return { grupo, cuerpo, piernas: ps, mano, arma: null, escala: op.escala || 1.5 };
}
function ponArma(p, id) {
  if (p.arma) { p.mano.remove(p.arma); p.arma.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); }
  p.arma = id ? modeloArma(id) : null; if (p.arma) p.mano.add(p.arma);
}
// andar: las piernas van adelante y atrás y el cuerpo bota un poco
function animaPersonaje(p, fase, mueve) {
  const a = mueve ? Math.sin(fase) * 0.7 : 0;
  p.piernas[0].rotation.x = a; p.piernas[1].rotation.x = -a;
  p.cuerpo.position.y = mueve ? Math.abs(Math.sin(fase)) * 0.06 : 0;
}

;
// Fans of Zombies · LOS MODELOS DE LOS FANS ZOMBIFICADOS (pantalla): cajas low-poly como los de Ratkov (js/modelos.js), con los brazos
// estirados hacia ti. Uno por tipo de js/ajustes.js (zombis): fan, streamer (cascos y micro), speedrunner (cinta y cronómetro),
// ballena (enorme, de oro), bot (gris, con antena) y troll (con su maza). Se montan con montaPersonaje('z_' + tipo, false).
'use strict';
const ZB_PIEL = 0x9fb08a, ZB_PIEL2 = 0x7e9070;
function zbCuerpo(o, op) {
  const k = en(o, [0, 0, 0]), piel = op.piel || ZB_PIEL;
  k(0.6 * (op.ancho || 1), 0.66, 0.42, op.sudadera, 0, 0.92, 0, 0.12);          // la sudadera, algo encorvada hacia delante
  if (op.logo) k(0.22, 0.2, 0.02, op.logo, 0, 1.0, 0.24);
  k(0.18, 0.12, 0.02, 0x7a1a1a, 0.14, 0.8, 0.23);                                // una mancha
  for (const s of [-1, 1]) {                                                     // los brazos estirados hacia ti
    k(0.2, 0.62, 0.22, op.sudadera, s * 0.4 * (op.ancho || 1), 1.12, 0.3, Math.PI / 2 - 0.15 + s * 0.08);
    k(0.17, 0.18, 0.2, piel, s * 0.4 * (op.ancho || 1), 1.18, 0.68);
  }
  const c = en(o, [0, 1.56, 0.08]);
  c(0.56, 0.54, 0.52, piel, 0, 0, 0);
  c(0.6, 0.16, 0.56, op.pelo || 0x3a2e28, 0, 0.27, -0.02);
  c(0.13, 0.11, 0.04, 0xf4f0c8, -0.13, 0.04, 0.27); c(0.06, 0.06, 0.05, 0xc02020, -0.13, 0.04, 0.28);
  c(0.13, 0.11, 0.04, op.ojo2 || 0xf4f0c8, 0.13, 0.04, 0.27); c(0.06, 0.06, 0.05, op.pupila || 0xc02020, 0.13, 0.04, 0.28);
  c(0.28, 0.08, 0.04, 0x3a0a10, 0, -0.15, 0.27); c(0.06, 0.08, 0.04, 0xe8e4d0, 0.05, -0.12, 0.28);
  return c;
}
ENEMIGO_MODELO.z_fan = o => { zbCuerpo(o, { sudadera: 0x34548a, logo: 0x58c8ff }); return { pantalon: 0x2e3440 }; };
ENEMIGO_MODELO.z_streamer = o => {
  const c = zbCuerpo(o, { sudadera: 0x6a3a9a, logo: 0xff4b5c, pelo: 0x2a8a8a });
  c(0.66, 0.08, 0.1, NEGRO_C, 0, 0.3, 0); for (const s of [-1, 1]) c(0.1, 0.22, 0.22, NEGRO_C, s * 0.31, 0.02, 0);
  c(0.04, 0.04, 0.3, NEGRO_C, -0.3, -0.1, 0.16, 0, -0.5); c(0.08, 0.08, 0.08, 0xff4b5c, -0.22, -0.14, 0.32);
  return { pantalon: 0x22222a };
};
ENEMIGO_MODELO.z_speedrunner = o => {
  const c = zbCuerpo(o, { sudadera: 0xd84a3a, ancho: 0.85, pelo: 0xf9c531 });
  en(o, [0, 0, 0])(0.16, 0.16, 0.04, 0xf4f4f4, 0, 1.05, 0.25); c(0.62, 0.08, 0.58, 0xffffff, 0, 0.18, 0);
  return { pantalon: 0x1a1a22 };
};
ENEMIGO_MODELO.z_ballena = o => {
  zbCuerpo(o, { sudadera: 0xc8a030, ancho: 1.35, logo: 0xfff0a0, pelo: 0xe8e8e8 });
  const k = en(o, [0, 0, 0]); for (let i = 0; i < 5; i++) k(0.1, 0.08, 0.04, 0xffd84a, -0.24 + i * 0.12, 1.22 - Math.abs(i - 2) * 0.05, 0.25);
  k(0.32, 0.2, 0.1, 0x3a2a20, 0.46, 0.7, 0.1); k(0.2, 0.06, 0.12, 0x5ac85a, 0.46, 0.82, 0.1);
  return { pantalon: 0x3a3020, escala: 1.95, piernaAncha: true };
};
ENEMIGO_MODELO.z_bot = o => {
  const c = zbCuerpo(o, { sudadera: 0x8a8f99, piel: 0xb8bcc4, pelo: 0x6a6e78, ojo2: 0x39d5e8, pupila: 0x39d5e8 });
  c(0.04, 0.36, 0.04, NEGRO_C, 0.16, 0.44, 0); c(0.1, 0.1, 0.1, 0x39d5e8, 0.16, 0.64, 0);
  return { pantalon: 0x5a5e68 };
};
ENEMIGO_MODELO.z_troll = o => {
  const c = zbCuerpo(o, { sudadera: 0x4a6a3a, piel: ZB_PIEL2, pelo: 0x8a2a2a });
  c(0.16, 0.2, 0.18, ZB_PIEL2, 0, -0.04, 0.32);                                  // la nariz
  const k = en(o, [0, 0, 0]); k(0.12, 1.1, 0.12, 0x6a4a2a, 0.5, 1.2, 0.86, 0.6); k(0.3, 0.26, 0.3, 0x5a5e68, 0.5, 1.5, 1.3, 0.6);
  return { pantalon: 0x3a3e30, escala: 1.65 };
};
// EL CEO: traje caro, corbata, gafas de sol, maletín de monedas y una corona de diapositivas. Grande (el jefe de la torre)
ENEMIGO_MODELO.z_ceo = o => {
  const c = zbCuerpo(o, { sudadera: 0x1a1e2a, ancho: 1.2, piel: 0x8aa080, pelo: 0xd8d8d8 });
  const k = en(o, [0, 0, 0]);
  k(0.14, 0.5, 0.03, 0xc8282e, 0, 1.0, 0.24); k(0.62, 0.1, 0.46, 0xe8e4dc, 0, 1.22, 0.02);
  c(0.5, 0.1, 0.05, NEGRO_C, 0, 0.06, 0.28);
  k(0.6, 0.45, 0.18, 0x3a2a20, -0.55, 0.75, 0.2); k(0.3, 0.12, 0.2, 0xf9c531, -0.55, 1.0, 0.2);
  for (let i = 0; i < 5; i++) c(0.14, 0.2, 0.04, [0x58c8ff, 0xf9c531, 0xff4b5c][i % 3], -0.28 + i * 0.14, 0.44, 0, 0, 0, (i - 2) * 0.15);
  return { pantalon: 0x1a1e2a, escala: 2.7, piernaAncha: true };
};

;
// Fans of Zombies (copiado de Fans of Ratkov, ADR 068) · PIEZAS DEL MAPA (1): el registro del mapa (lo sólido, los contenedores, los fuegos, las salidas) y las piezas grandes:
// bloques de viviendas de paneles medio derrumbados, la torre de Microblizz partida y la estatua derribada del Director General.
// Cada pieza se dibuja en una OBRA (js/motor.js) y apunta sus rectángulos sólidos para chocar y para que las balas se paren.
'use strict';
const MAPA = { x0: -206, x1: 80, z0: -60, z1: 186, solidos: [], arboles: [], rejilla: new Map(), CEL: 4, contenedores: [], fuegos: [], salidas: [], obra: null, grupo: null };
// un rectángulo sólido: de (x0, z0) a (x1, z1), con su altura (bajo = sacos o coches: tapan menos la vista)
function solido(x0, z0, x1, z1, h = 3, tipo = 'muro') {
  const s = { x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), h, tipo };
  MAPA.solidos.push(s);
  const C = MAPA.CEL;
  for (let i = Math.floor(s.x0 / C); i <= Math.floor(s.x1 / C); i++) for (let j = Math.floor(s.z0 / C); j <= Math.floor(s.z1 / C); j++) {
    const k = i + ',' + j; if (!MAPA.rejilla.has(k)) MAPA.rejilla.set(k, []); MAPA.rejilla.get(k).push(s);
  }
  return s;
}
// un rectángulo sólido girado (se aproxima con el rectángulo que lo envuelve, un poco encogido)
function solidoGirado(x, z, w, d, giro, h, tipo) {
  const c = Math.abs(Math.cos(giro)), s = Math.abs(Math.sin(giro)), ww = (w * c + d * s) * 0.92, dd = (w * s + d * c) * 0.92;
  return solido(x - ww / 2, z - dd / 2, x + ww / 2, z + dd / 2, h, tipo);
}
// un contenedor que se puede registrar
function contenedor(tipo, x, z, extra = {}) { const c = Object.assign({ tipo, x, z, abierto: false, cosas: null, cerrado: false }, extra); MAPA.contenedores.push(c); return c; }
// un bidón con fuego: calienta a su alrededor
function bidonFuego(o, x, z) {
  o.cil(0.45, 0.45, 1.1, 8, 0x3a2c24, x, 0.55, z); o.cil(0.47, 0.47, 0.08, 8, 0x5a4434, x, 0.95, z);
  MAPA.fuegos.push({ x, z }); solido(x - 0.45, z - 0.45, x + 0.45, z + 0.45, 1.1, 'bajo');
}

/* ---------- los fuegos: llamas que se mueven y luz en los dos más cercanos ---------- */
const FUEGOS_V = { llamas: [], luces: [] };
function creaFuegos() {
  const e = MOTOR.escena;
  const geo = new THREE.BoxGeometry(0.42, 0.42, 0.42), mats = [0xffd27a, 0xff9a3a, 0xff6a1a].map(c => new THREE.MeshBasicMaterial({ color: c }));
  for (const f of MAPA.fuegos) {
    // (en Zombies no hay frío: sin el círculo de calor de Ratkov, que se confundía con los anillos del ruido)
    for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(geo, mats[k % 3]); m.position.set(f.x + (k % 2 ? 0.12 : -0.12), 1.2 + k * 0.12, f.z + (k % 3 - 1) * 0.12); e.add(m); FUEGOS_V.llamas.push({ m, f, k }); }
  }
  for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xff8a3a, 0, 7, 2); e.add(l); FUEGOS_V.luces.push(l); }
}
function animaFuegos(t, cx, cz) {
  for (const L of FUEGOS_V.llamas) { const s = 0.6 + 0.5 * Math.abs(Math.sin(t * 9 + L.k * 1.7 + L.f.x)); L.m.scale.setScalar(s); L.m.position.y = 1.2 + ((t * 1.4 + L.k * 0.2) % 0.9); L.m.rotation.y = t * 3 + L.k; }
  const cerca = MAPA.fuegos.slice().sort((a, b) => lejos(cx, cz, a.x, a.z) - lejos(cx, cz, b.x, b.z)).slice(0, 2);
  FUEGOS_V.luces.forEach((l, i) => { const f = cerca[i]; if (!f) { l.intensity = 0; return; } l.position.set(f.x, 1.8, f.z); l.intensity = 2.6 + Math.sin(t * 13 + i) * 0.5; });
}

/* ---------- texturas de fachada ---------- */
let TX_PANEL = null, TX_CRISTAL = null, TX_LETRERO = null;
function texturasMapa() {
  const az = semilla(77);
  TX_PANEL = textura(16, 16, g => {
    g.fillStyle = '#9c968c'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#857f75'; g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16);
    for (const x of [2, 9]) { g.fillStyle = '#262c34'; g.fillRect(x, 4, 5, 7); g.fillStyle = '#3a424c'; g.fillRect(x, 4, 5, 1); g.fillStyle = '#e8eef4'; g.fillRect(x - 1, 11, 7, 1); }
    for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(40,36,30,.25)'; g.fillRect(az() * 16 | 0, az() * 16 | 0, 1, 2 + (az() * 4 | 0)); }
  });
  TX_CRISTAL = textura(16, 16, g => { g.fillStyle = '#3a4a5a'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#50667a'; for (const [x, y] of [[1, 1], [9, 1], [1, 9], [9, 9]]) g.fillRect(x, y, 6, 6); g.fillStyle = '#0d1014'; g.fillRect(9, 9, 6, 6); g.fillRect(1, 1, 3, 3); });
  TX_LETRERO = textura(64, 12, g => { g.fillStyle = '#10141a'; g.fillRect(0, 0, 64, 12); g.fillStyle = '#58c8ff'; g.font = 'bold 10px monospace'; g.fillText('MICROBLIZZ', 3, 10); g.fillStyle = '#10141a'; g.fillRect(16, 2, 6, 9); g.fillRect(45, 2, 5, 9); });
  TX_LETRERO.wrapS = TX_LETRERO.wrapT = THREE.ClampToEdgeWrapping;
}

/* ---------- bloque de viviendas de paneles ---------- */
// x0: esquina oeste; z: centro de su fondo; tramos: alturas en pisos de cada tramo de 3 de ancho (0 = derrumbado, solo escombros)
// gira = true: el bloque va de norte a sur (fachada mirando al este)
const PISO = 1.5;
function bloque(x0, z, tramos, d, color, azar) {
  const ob = new Obra(), w = tramos.length * 3, pmax = Math.max(...tramos);
  tramos.forEach((p, i) => {
    const x = x0 + i * 3 + 1.5, h = p * PISO;
    if (p <= 0) {
      for (let k = 0; k < 7; k++) { const s = 0.5 + azar() * 1.1; ob.caja(s, s * 0.5, s, azar() < 0.5 ? 0x8a847a : 0x6e6a64, x - 1.2 + azar() * 2.4, s * 0.25, z - d / 2 + azar() * d, azar() * 3); }
      ob.caja(2.8, 0.5, d * 0.85, 0x7e7a72, x, 0.25, z); ob.caja(2.7, 0.1, d * 0.8, 0xc4ccd6, x, 0.52, z);
      solido(x - 1.5, z - d / 2, x + 1.5, z + d / 2, 0.8, 'bajo');
      return;
    }
    ob.caja(3, h, d, color, x, h / 2, z);
    ob.plano(3, h, TX_PANEL, 1.5, p, x, h / 2, z + d / 2 + 0.01);
    ob.caja(3.1, 0.25, d + 0.1, NIEVE_C, x, h + 0.12, z);
    if (p < pmax) {
      for (let k = 1; k <= pmax - p; k++) if (azar() < 0.5) { const fw = 1.2 + azar(), rz = (azar() - 0.5) * 0.4, xx = x + (i % 2 ? 1 : -1) * 0.6, y = h + k * PISO; ob.caja(fw, 0.15, d * 0.6, 0x7a766e, xx, y, z, 0, 0, rz); ob.caja(fw, 0.08, d * 0.6, NIEVE_C, xx, y + 0.1, z, 0, 0, rz); }
      for (let k = 0; k < 3; k++) ob.cil(0.03, 0.03, 1.2, 3, 0x5a3a2a, x - 1 + k, h + 0.5, z + d / 2 - 0.2, 0, 0, (azar() - 0.5) * 0.8);
    }
    for (let f = 1; f < p; f += 2) if (azar() < 0.45) { const xx = x - 0.6 + (f % 3) * 0.6; ob.caja(1.1, 0.12, 0.5, 0x8a847a, xx, f * PISO + 0.1, z + d / 2 + 0.25); ob.caja(1.1, 0.06, 0.5, NIEVE_C, xx, f * PISO + 0.19, z + d / 2 + 0.25); }
    solido(x - 1.5, z - d / 2, x + 1.5, z + d / 2, h, 'edificio');
  });
  const g = ob.hecha(); MOTOR.escena.add(g);
  apuntaTapa(g, x0, x0 + w, z - d / 2, z + d / 2, pmax * PISO);
  return { x0, x1: x0 + w, z0: z - d / 2, z1: z + d / 2 };
}
// el mismo bloque, de norte a sur, con la fachada mirando al este (+x) o al oeste (-x)
function bloqueGirado(x, z0, tramos, d, color, azar, mira = 1) {
  const ob = new Obra(), pmax = Math.max(...tramos);
  tramos.forEach((p, i) => {
    const z = z0 + i * 3 + 1.5, h = p * PISO;
    if (p <= 0) { for (let k = 0; k < 6; k++) { const s = 0.5 + azar(); ob.caja(s, s * 0.5, s, 0x7a766e, x - d / 2 + azar() * d, s * 0.25, z - 1.2 + azar() * 2.4, azar() * 3); } solido(x - d / 2, z - 1.5, x + d / 2, z + 1.5, 0.8, 'bajo'); return; }
    ob.caja(d, h, 3, color, x, h / 2, z); ob.caja(d + 0.1, 0.25, 3.1, NIEVE_C, x, h + 0.12, z);
    ob.plano(3, h, TX_PANEL, 1.5, p, x + mira * (d / 2 + 0.01), h / 2, z, mira * Math.PI / 2);
    ob.plano(3, h, TX_PANEL, 1.5, p, x, h / 2, z + 1.51, 0);
    solido(x - d / 2, z - 1.5, x + d / 2, z + 1.5, h, 'edificio');
  });
  const g = ob.hecha(); MOTOR.escena.add(g);
  apuntaTapa(g, x - d / 2, x + d / 2, z0, z0 + tramos.length * 3, pmax * PISO);
}

/* ---------- la sede de Microblizz: una torre partida con el letrero sin letras ---------- */
function torreMicroblizz(x, z) {
  const ob = new Obra(), w = 10, d = 7, h = 46;   // Zombies: un rascacielos de 11 plantas (por dentro, js/torre-plantas.js)
  ob.caja(w, h, d, 0x2e3a46, x, h / 2, z); ob.plano(w, h, TX_CRISTAL, 4, 23, x, h / 2, z + d / 2 + 0.01); for (const s of [-1, 1]) ob.plano(d, h, TX_CRISTAL, 3, 23, x + s * (w / 2 + 0.01), h / 2, z, s * Math.PI / 2);
  ob.cil(0.25, 0.25, 9, 6, 0x3a3e46, x + 2, h + 4.5, z); ob.caja(0.5, 0.5, 0.5, 0xff4b5c, x + 2, h + 9.2, z);
  ob.caja(w + 0.2, 0.3, d + 0.2, NIEVE_C, x, h + 0.15, z);
  ob.caja(7, 6, 6.4, 0x34404c, x - 3, h + 2.6, z + 0.4, 0, 0, 0.5); ob.caja(7.1, 0.25, 6.5, NIEVE_C, x - 1.6, h + 5.4, z + 0.4, 0, 0, 0.5);
  ob.plano(9, 1.7, TX_LETRERO, 1, 1, x, h - 3, z + d / 2 + 0.06); ob.plano(9, 1.7, TX_LETRERO, 1, 1, x, 6.5, z + d / 2 + 0.06);
  ob.caja(1.6, 2.4, 0.1, 0x1a2a3a, x + 1.1, 1.2, z + d / 2 + 0.06); ob.caja(1.2, 0.12, 0.12, 0x58c8ff, x + 1.1, 2.5, z + d / 2 + 0.1);   // la puerta
  // soportales con columnas
  for (let i = -2; i <= 2; i++) ob.cil(0.35, 0.35, 4, 8, 0x7a7f86, x + i * 2.2, 2, z + d / 2 + 1.6);
  ob.caja(w + 1, 0.5, 2.4, 0x3a3f46, x, 4.2, z + d / 2 + 1.4); ob.caja(w + 1, 0.12, 2.4, NIEVE_C, x, 4.5, z + d / 2 + 1.4);
  const g = ob.hecha(); MOTOR.escena.add(g); apuntaTapa(g, x - w / 2, x + w / 2, z - d / 2, z + d / 2, h);
  solido(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, 'edificio');
  for (let i = -2; i <= 2; i++) solido(x + i * 2.2 - 0.35, z + d / 2 + 1.25, x + i * 2.2 + 0.35, z + d / 2 + 1.95, 4, 'muro');
  destelloFijo(0x58c8ff, 3, 12, x, h - 2, z + d / 2 + 3);
}
// una luz que no se apaga (el letrero, la salida)
function destelloFijo(color, f, alc, x, y, z) { const l = new THREE.PointLight(color, f, alc, 2); l.position.set(x, y, z); MOTOR.escena.add(l); return l; }

/* ---------- el monumento derribado al Director General ---------- */
function estatua(o, x, z) {
  const br = 0x5f7a6a, brO = 0x4a5e52, bug = 0x8a2bff, cian = 0x39d5e8;
  o.caja(4.4, 2.6, 3, 0x7a7670, x, 1.3, z - 3); o.caja(4.6, 0.2, 3.2, 0xc4ccd6, x, 2.7, z - 3);
  o.caja(1.1, 1.2, 1.4, brO, x - 0.8, 3.4, z - 3); o.caja(1.1, 0.9, 1.4, brO, x + 0.8, 3.25, z - 3);
  solido(x - 2.2, z - 4.5, x + 2.2, z - 1.5, 3, 'muro');
  // tumbada en la nieve: piernas, cuerpo, brazo con maletín; la cabeza rodó más allá
  o.caja(1.6, 1.0, 4.0, brO, x - 0.6, 0.5, z + 1.4); o.caja(1.6, 1.0, 4.0, brO, x + 1.2, 0.5, z + 1.6);
  o.caja(3.6, 1.4, 4.4, br, x + 0.4, 0.7, z + 5.4); o.caja(0.5, 0.05, 2.6, 0x8a2a2a, x + 0.4, 1.42, z + 5.6);
  o.caja(1.0, 1.0, 3.6, br, x + 2.8, 0.5, z + 5.0, 0.5); o.caja(1.8, 1.2, 0.6, 0x3a2a20, x + 4.0, 0.6, z + 3.4);
  o.caja(1.0, 1.0, 3.2, br, x - 2.0, 0.5, z + 6.4, -0.7);
  o.caja(2.0, 2.0, 2.2, br, x - 3.6, 1.0, z + 9.0, 0.6, 0.2, 0.3);
  o.caja(1.6, 0.12, 1.4, 0xdfe6ee, x - 0.2, 1.46, z + 4.4); o.caja(1.0, 0.1, 1.2, 0xdfe6ee, x - 0.6, 1.05, z + 0.6);
  solido(x - 1.4, z - 0.6, x + 2.0, z + 3.6, 1, 'bajo'); solido(x - 1.4, z + 3.2, x + 2.2, z + 7.6, 1.4, 'bajo'); solido(x - 4.6, z + 8, x - 2.6, z + 10, 2, 'bajo');
  solido(x + 3.1, z + 3.1, x + 4.9, z + 3.7, 1.2, 'bajo');
  // del cuello sale la grieta bugueada
  [[0.4, 1.6, 7.8, 0.7], [1.0, 2.2, 8.2, 0.5], [-0.2, 1.9, 8.4, 0.45], [0.6, 2.8, 8.0, 0.35], [-0.6, 1.4, 7.9, 0.4]].forEach(([dx, y, dz, s], i) => o.caja(s, s, s, i % 3 === 2 ? cian : bug, x + dx, y, z + dz, i * 0.7, i, i * 0.3));
  destelloFijo(0xa050ff, 2.2, 6, x + 0.4, 2.4, z + 8.6);
  return { x: x + 0.4, z: z + 8.4 };
}

;
// Fans of Zombies (copiado de Fans of Ratkov, ADR 068) · PIEZAS DEL MAPA (2): lo pequeño y lo mediano. Coches y un trolebús sepultados, el tanque quemado, erizos antitanque,
// sacos terreros, postes, árboles pelados, contenedores de barco, quioscos, garajes, la policlínica, el Despacho del Director y las
// salidas (metro, puente y alcantarilla). Las piezas con botín apuntan su contenedor (contenedor() en js/mapa-piezas.js).
'use strict';
const NIEVE_M = 0xdfe6ee;
// para las piezas altas: se dibujan en su propia obra y se vuelven transparentes si te tapan
function obraQueTapa(dibuja, x0, x1, z0, z1, h) { const ob = new Obra(); dibuja(ob); const g = ob.hecha(); MOTOR.escena.add(g); apuntaTapa(g, x0, x1, z0, z1, h); }
function coche(o, x, z, color, giro, conBotin = true) {
  const c = Math.cos(giro), s = Math.sin(giro), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  const pz = (w, h, d, col, dx, y, dz) => { const [px, pz2] = P(dx, dz); o.caja(w, h, d, col, px, y, pz2, giro); };
  pz(3.4, 0.8, 1.6, color, 0, 0.6, 0); pz(1.9, 0.6, 1.4, 0x1a1c20, -0.2, 1.3, 0); pz(1.9, 0.12, 1.4, NIEVE_M, -0.2, 1.66, 0); pz(1.4, 0.1, 1.6, NIEVE_M, 1.1, 1.05, 0);
  for (const [a, b] of [[-1.1, 0.8], [1.1, 0.8], [-1.1, -0.8], [1.1, -0.8]]) { const [px, pz2] = P(a, b); o.cil(0.3, 0.3, 0.2, 8, 0x111111, px, 0.3, pz2, Math.PI / 2, giro); }
  solidoGirado(x, z, 3.4, 1.6, giro, 1.1, 'bajo');
  if (conBotin) { const [bx, bz] = P(-2.1, 0); contenedor('coche', bx, bz); }
}
function trolebus(o, x, z, giro) {
  o.caja(9, 2.4, 2.4, 0x7a5a30, x, 1.4, z, giro); o.caja(9.02, 0.6, 2.42, 0x2a2420, x, 2.0, z, giro); o.caja(9.1, 0.2, 2.5, NIEVE_M, x, 2.7, z, giro);
  o.cil(0.03, 0.03, 3, 3, 0x333333, x + 2, 3.9, z, 0, giro, 0.9);
  solidoGirado(x, z, 9, 2.4, giro, 2.6, 'bajo');
}
function tanque(o, x, z, giro) {
  const ch = 0x3c4038;
  o.caja(5, 1.2, 3, ch, x, 0.9, z, giro); o.caja(5.4, 0.7, 3.6, 0x24262a, x, 0.45, z, giro);
  o.caja(2.6, 0.9, 2.2, ch, x - 0.3 * Math.cos(giro), 1.95, z + 0.3 * Math.sin(giro), giro + 0.4);
  o.cil(0.14, 0.14, 3.6, 6, ch, x + 1.6 * Math.cos(giro + 0.4), 2.0, z - 1.6 * Math.sin(giro + 0.4), 0, giro + 0.4, Math.PI / 2 - 0.25);
  o.caja(5, 0.15, 3, NIEVE_M, x, 1.58, z, giro); o.caja(2.6, 0.15, 2.2, NIEVE_M, x - 0.3 * Math.cos(giro), 2.45, z + 0.3 * Math.sin(giro), giro + 0.4);
  solidoGirado(x, z, 5.4, 3.6, giro, 2.4, 'bajo');
}
function erizo(o, x, z, giro) {
  for (const [a, b, c] of [[0, 0.7, 0.8], [0.7, 0, 0.8], [0, -0.7, -0.8]]) o.caja(0.2, 2.0, 0.2, 0x3a3632, x, 0.6, z, giro + b, a, c);
  solido(x - 0.6, z - 0.6, x + 0.6, z + 0.6, 1.2, 'bajo');
}
function sacos(o, x, z, n, giro) {
  const c = Math.cos(giro), s = Math.sin(giro);
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const dx = i * 0.85 - n * 0.42 + (j % 2) * 0.4; o.caja(0.9, 0.4, 0.5, 0x8a7a5a, x + dx * c, 0.2 + j * 0.38, z - dx * s, giro); }
  o.caja(n * 0.85, 0.1, 0.55, NIEVE_M, x, 0.82, z, giro);
  solidoGirado(x, z, n * 0.85 + 0.4, 0.6, giro, 0.9, 'bajo');
}
function poste(o, x, z, inclina) { o.cil(0.1, 0.12, 7, 5, 0x5a4a3a, x, 3.4, z, 0, 0, inclina); o.caja(1.6, 0.1, 0.1, 0x5a4a3a, x - Math.sin(inclina) * 3, 6.6, z, 0, 0, inclina); solido(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 6, 'poste'); }
function arbolPelado(o, x, z, s, azar) {
  o.cil(0.08 * s, 0.14 * s, 3 * s, 4, 0x3a3430, x, 1.5 * s, z);
  for (let i = 0; i < 4; i++) o.cil(0.03 * s, 0.05 * s, 1.4 * s, 3, 0x3a3430, x, (1.8 + i * 0.35) * s, z, azar() - 0.5, 0, (i % 2 ? 1 : -1) * (0.6 + azar() * 0.4));
  solido(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 3, 'poste');
  MAPA.arboles.push({ x, z, s });   // Zombies: para ponerle copa según la estación (js/estaciones-vista.js)
}
function escombro(o, x, z, s, azar) { o.caja(s, s * 0.5, s, azar() < 0.5 ? 0x8a847a : 0x6e6a64, x, s * 0.25, z, azar() * 3); if (s > 0.9) solido(x - s / 2.4, z - s / 2.4, x + s / 2.4, z + s / 2.4, s * 0.5, 'bajo'); }
function maritimo(o0, x, z, color, giro, alto = 0, conBotin = false) {
  const y = alto * 2.6;
  obraQueTapa(o => {
    o.caja(6, 2.6, 2.4, color, x, y + 1.3, z, giro); o.caja(6.04, 0.12, 2.44, NIEVE_M, x, y + 2.66, z, giro);
    for (let k = -2.7; k <= 2.7; k += 0.6) o.caja(0.1, 2.4, 2.46, color - 0x101010 > 0 ? color - 0x101010 : color, x + k * Math.cos(giro), y + 1.3, z - k * Math.sin(giro), giro);
  }, x - 3.1, x + 3.1, z - 1.3, z + 1.3, y + 2.6);
  if (!alto) solidoGirado(x, z, 6, 2.4, giro, 2.6, 'edificio');
  if (conBotin) contenedor('caja', x + 1.6 * Math.sin(giro), z + 1.6 * Math.cos(giro));
}
function cajasCarton(o, x, z, azar) {
  for (let i = 0; i < 3; i++) { const s = 0.6 + azar() * 0.4; o.caja(s, s * 0.8, s, 0xa8865a, x + (i - 1) * 0.55, s * 0.4 + (i === 1 ? 0.5 : 0), z + azar() * 0.3, azar()); }
  solido(x - 0.9, z - 0.4, x + 0.9, z + 0.5, 1.2, 'bajo'); contenedor('caja', x, z + 1.0);
}
function cajaMilitar(o, x, z, giro = 0) {
  o.caja(1.4, 0.7, 0.8, 0x4a5a3a, x, 0.35, z, giro); o.caja(1.42, 0.08, 0.82, 0x3a4a2a, x, 0.72, z, giro); o.caja(0.5, 0.05, 0.4, 0xd8c040, x, 0.75, z, giro); o.caja(1.4, 0.06, 0.8, NIEVE_M, x, 0.78, z, giro);
  solidoGirado(x, z, 1.4, 0.8, giro, 0.8, 'bajo'); contenedor('militar', x, z + 0.9);
}
function archivador(o, x, z) { o.caja(0.9, 1.6, 0.7, 0x6a7078, x, 0.8, z); for (let k = 0; k < 3; k++) o.caja(0.7, 0.04, 0.02, 0xb8c0cc, x, 0.4 + k * 0.5, z + 0.36); solido(x - 0.45, z - 0.35, x + 0.45, z + 0.35, 1.6, 'bajo'); contenedor('archivador', x, z + 0.95); }
function maquinaCafe(o, x, z) { o.caja(1.0, 2.0, 0.8, 0xc84a3a, x, 1.0, z); o.caja(0.6, 0.7, 0.05, 0x1a1c22, x - 0.1, 1.3, z + 0.41); o.caja(0.2, 0.2, 0.05, 0xf9c531, x + 0.3, 1.5, z + 0.41); o.caja(1.0, 0.08, 0.8, NIEVE_M, x, 2.04, z); solido(x - 0.5, z - 0.4, x + 0.5, z + 0.4, 2, 'bajo'); contenedor('maquina', x, z + 1.0); }
function botiquinPared(o, x, z) { o.caja(0.8, 0.7, 0.2, 0xf0f0f0, x, 1.6, z); o.caja(0.14, 0.44, 0.02, 0xe0303a, x, 1.6, z + 0.11); o.caja(0.44, 0.14, 0.02, 0xe0303a, x, 1.6, z + 0.11); contenedor('medico', x, z + 0.8); }
function kiosco(o, x, z, color, azar) {
  obraQueTapa(o => { o.caja(3, 2.4, 2.6, color, x, 1.2, z); o.caja(3.4, 0.2, 3.0, 0x3a3e46, x, 2.5, z); o.caja(3.4, 0.2, 3.0, NIEVE_M, x, 2.7, z);
    o.caja(2.2, 0.9, 0.05, 0x20262e, x, 1.5, z + 1.31); o.caja(2.4, 0.1, 0.5, 0x8a8478, x, 1.0, z + 1.5); }, x - 1.7, x + 1.7, z - 1.5, z + 1.5, 2.8);
  solido(x - 1.5, z - 1.3, x + 1.5, z + 1.3, 2.6, 'edificio');
  contenedor(azar() < 0.5 ? 'caja' : 'maquina', x, z + 2.2);
}
function garaje(o, x, z, azar) {
  const abierto = azar() < 0.5;
  obraQueTapa(o => { o.caja(4, 2.6, 5, 0x8a8478, x, 1.3, z); o.caja(4.2, 0.2, 5.2, NIEVE_M, x, 2.7, z); o.caja(3.2, 2.0, 0.05, abierto ? 0x1a1c20 : 0x6a7a6a, x, 1.0, z + 2.51); }, x - 2.1, x + 2.1, z - 2.6, z + 2.6, 2.8);
  solido(x - 2, z - 2.5, x + 2, z + 2.5, 2.6, 'edificio');
  contenedor(abierto ? 'coche' : 'caja', x, z + 3.3);
}
function farola(o, x, z) { o.cil(0.08, 0.1, 4, 5, 0x2e3236, x, 2, z); o.caja(0.9, 0.12, 0.3, 0x2e3236, x + 0.35, 4, z); solido(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 4, 'poste'); }
function banco(o, x, z, giro) { o.caja(2, 0.12, 0.6, 0x5a4030, x, 0.5, z, giro); o.caja(2, 0.5, 0.1, 0x5a4030, x, 0.8, z - 0.3, giro); o.caja(2, 0.08, 0.6, NIEVE_M, x, 0.6, z, giro); solidoGirado(x, z, 2, 0.6, giro, 0.8, 'bajo'); }
function muroBajo(o, x0, z0, x1, z1, h = 2.4, color = 0x7e7a72) {
  const w = Math.abs(x1 - x0) || 0.5, d = Math.abs(z1 - z0) || 0.5;
  o.caja(w, h, d, color, (x0 + x1) / 2, h / 2, (z0 + z1) / 2); o.caja(w + 0.05, 0.12, d + 0.05, NIEVE_M, (x0 + x1) / 2, h + 0.06, (z0 + z1) / 2);
  return solido(Math.min(x0, x1) - (x0 === x1 ? 0.25 : 0), Math.min(z0, z1) - (z0 === z1 ? 0.25 : 0), Math.max(x0, x1) + (x0 === x1 ? 0.25 : 0), Math.max(z0, z1) + (z0 === z1 ? 0.25 : 0), h, 'edificio');
}
function policlinica(o, x, z) {
  const w = 14, d = 7, h = 5;
  obraQueTapa(o => { o.caja(w, h, d, 0xc8c0b0, x, h / 2, z); o.plano(w, h, TX_PANEL, 7, 3, x, h / 2, z + d / 2 + 0.01); o.caja(w + 0.2, 0.25, d + 0.2, NIEVE_M, x, h + 0.12, z);
    o.caja(1.2, 3, 0.1, 0xe0303a, x, h + 1.4, z); o.caja(3, 1.2, 0.1, 0xe0303a, x, h + 1.4, z); }, x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 2);
  solido(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, 'edificio');
  for (const dx of [-4, 0, 4]) botiquinPared(o, x + dx, z + d / 2 + 0.1);
}

/* ---------- el Despacho del Director: un patio con muros y una verja que abre la tarjeta roja ---------- */
function despacho(o, x0, z0, x1, z1) {
  const gx = (x0 + x1) / 2;
  muroBajo(o, x0, z0, x1, z0, 2.6, 0x5a5e66); muroBajo(o, x0, z0, x0, z1, 2.6, 0x5a5e66); muroBajo(o, x1, z0, x1, z1, 2.6, 0x5a5e66);
  muroBajo(o, x0, z1, gx - 1.6, z1, 2.6, 0x5a5e66); muroBajo(o, gx + 1.6, z1, x1, z1, 2.6, 0x5a5e66);
  // la verja (se quita al abrirla)
  const v = new Obra(); for (let k = -1.4; k <= 1.4; k += 0.35) v.caja(0.08, 2.4, 0.08, 0xc8202c, gx + k, 1.2, z1); v.caja(3.2, 0.12, 0.12, 0xc8202c, gx, 2.3, z1); v.caja(0.4, 0.3, 0.12, 0xf9c531, gx, 1.2, z1 + 0.08);
  const verja = v.hecha(); MOTOR.escena.add(verja);
  const sol = solido(gx - 1.6, z1 - 0.25, gx + 1.6, z1 + 0.25, 2.4, 'verja');
  const puerta = contenedor('verja', gx, z1 + 1.0, { verja, sol, cerrado: true });
  // dentro: alfombra, mesa del director, cajas fuertes y archivadores
  o.caja(x1 - x0 - 2, 0.04, z1 - z0 - 2, 0x6a1a24, gx, 0.02, (z0 + z1) / 2);
  o.caja(3, 0.9, 1.4, 0x4a2a1a, gx, 0.45, z0 + 3); solido(gx - 1.5, z0 + 2.3, gx + 1.5, z0 + 3.7, 0.9, 'bajo');
  for (const dx of [-4, 4]) { o.caja(1.2, 1.4, 1.0, 0x2a2e36, gx + dx, 0.7, z0 + 1.6); o.cil(0.2, 0.2, 0.1, 8, 0xb8c0cc, gx + dx, 0.8, z0 + 2.12, Math.PI / 2); solido(gx + dx - 0.6, z0 + 1.1, gx + dx + 0.6, z0 + 2.1, 1.4, 'bajo'); contenedor('caja_fuerte', gx + dx, z0 + 3.0, { dentro: true }); }
  archivador(o, x0 + 1.4, z1 - 3); archivador(o, x1 - 1.4, z1 - 3);
  return puerta;
}

/* ---------- las salidas ---------- */
function bocaMetro(o, x, z) {
  o.caja(4, 0.3, 3, 0x5a5652, x, 0.15, z); o.caja(3, 0.2, 2, 0x10141a, x, 0.32, z + 0.2);
  for (const s of [-1, 1]) o.caja(0.2, 2.4, 0.2, 0x8a2a2a, x + s * 1.8, 1.2, z - 1.3); o.caja(4, 0.7, 0.2, 0x8a2a2a, x, 2.5, z - 1.3); o.caja(1.2, 0.6, 0.05, 0xffffff, x, 2.5, z - 1.18);
  for (const s of [-1, 1]) o.caja(0.2, 0.9, 3, 0x6a6660, x + s * 1.9, 0.45, z);
}
function puenteRoto(o, x, z) {
  o.caja(10, 0.6, 7, 0x6a6660, x, 0.3, z); o.caja(10, 0.1, 7, NIEVE_M, x, 0.62, z);
  for (const s of [-1, 1]) { o.caja(10, 0.9, 0.3, 0x5a5652, x, 1.1, z + s * 3.4); }
  for (let i = 0; i < 4; i++) o.caja(0.6, 1.6, 0.6, 0x3a3632, x - 4 + i * 2.6, 0.8, z + 3.8);
}
function alcantarilla(o, x, z) { o.cil(0.9, 0.9, 0.12, 10, 0x2a2c30, x, 0.06, z); o.cil(0.7, 0.7, 0.14, 10, 0x4a4e54, x, 0.08, z); for (let k = -2; k <= 2; k++) o.caja(1.2, 0.02, 0.06, 0x2a2c30, x, 0.16, z + k * 0.25); }

;
// Fans of Zombies · EL BARRIO RESIDENCIAL (pantalla y mapa): al oeste de la ciudad de Ratkov, calles con aceras, farolas, vallas,
// buzones, cubos de basura, árboles, coches aparcados y unas 25 casas en las que se entra. Cada casa tiene paredes de verdad (sólidos),
// un tabique, muebles que se registran (nevera, armario, cubo) y huecos: una puerta y ventanas. El tejado va aparte para quitarlo
// cuando estás dentro. Los huecos se apuntan en BARRIO.huecos (id, tipo, x, z, su sólido y sus piezas para pintarlos) y las reglas
// llevan su estado en e.huecos (js/casas.js). Aquí no hay reglas: solo se construye y se pinta.
'use strict';
const BARRIO = { casas: [], huecos: [], porId: {}, x0: -204, x1: -86, inicio: null };
const ALTO_CASA = 3.6, GROSOR = 0.3;   // a la escala de los personajes (se dibujan 1,5 veces más grandes): la puerta mide 3 m
const ALTO_PUERTA = 3.0, VENTANA = [1.0, 2.6];
const COLORES_CASA = [[0xb8a888, 0x8a3a2a], [0x9ab0a0, 0x3a4a6a], [0xc8b0a0, 0x5a3a2a], [0xa8b8c8, 0x6a2a2a], [0xd0c4a0, 0x4a5a3a], [0xb0a0b8, 0x3a3a4a]];

function construyeBarrio(o, az) {
  calles(o);
  const columnas = [-192, -177, -162, -129, -114, -99], filas = [[-42, 1], [-16, -1], [-4, 1], [20, -1], [32, 1]];
  let n = 0;
  for (const [cz, frente] of filas) for (const cx of columnas) {
    const inicio = cx === -99 && cz === -4;
    if (!inicio && az() < 0.15) { parque(o, cx, cz, az); continue; }
    const w = 8 + Math.round(az() * 2), d = 7 + Math.round(az()), col = COLORES_CASA[Math.floor(az() * COLORES_CASA.length)];
    const c = casa(o, 'k' + (n++), cx, cz, w, d, frente, col, az);
    if (inicio) BARRIO.inicio = { x: cx - w * 0.25, z: cz, casa: c };
  }
}
// las calles: la carretera de Ratkov sigue hacia el oeste, dos calles más y una que las cruza
function calles(o) {
  const asfalto = 0x3c4048, acera = 0x8a8e96, raya = 0xd8d0a0;
  const calle = (x0, x1, z, ancho) => {
    o.caja(x1 - x0, 0.06, ancho, asfalto, (x0 + x1) / 2, 0.03, z);
    for (const s of [-1, 1]) o.caja(x1 - x0, 0.14, 1.4, acera, (x0 + x1) / 2, 0.07, z + s * (ancho / 2 + 0.7));
    for (let x = x0 + 2; x < x1 - 1; x += 5) o.caja(2.2, 0.07, 0.22, raya, x, 0.04, z);
    for (let x = x0 + 6; x < x1; x += 18) for (const s of [-1, 1]) farolaBarrio(o, x, z + s * (ancho / 2 + 1.2));
  };
  calle(-204, -84, 8, 8); calle(-204, -90, -28, 7); calle(-204, -90, 44, 7);
  o.caja(7, 0.06, 112, asfalto, -146, 0.03, 4); for (const s of [-1, 1]) o.caja(1.4, 0.14, 112, acera, -146 + s * 4.2, 0.07, 4);
}
function farolaBarrio(o, x, z) { o.caja(0.16, 4, 0.16, 0x2a2e36, x, 2, z); o.caja(0.9, 0.12, 0.25, 0x2a2e36, x, 3.95, z); solido(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 3, 'poste'); }
function parque(o, cx, cz, az) {
  for (let i = 0; i < 5; i++) arbolPelado(o, cx - 5 + az() * 10, cz - 3 + az() * 6, 1 + az() * 0.4, az);
  banco(o, cx, cz + 2, 0);
}

// una pared recta de (a) a (b) en el eje 'x' (a lo largo de x, en z fijo) o 'z', con huecos [{ en, ancho, tipo }]
function pared(o, eje, fijo, a, b, color, huecos, casaId) {
  const cortes = huecos.slice().sort((p, q) => p.en - q.en);
  let desde = a;
  const tramo = (p, q) => {
    if (q - p < 0.05) return;
    const m = (p + q) / 2, L = q - p;
    if (eje === 'x') { o.caja(L, ALTO_CASA, GROSOR, color, m, ALTO_CASA / 2, fijo); solido(p, fijo - GROSOR / 2, q, fijo + GROSOR / 2, 3, 'muro'); }
    else { o.caja(GROSOR, ALTO_CASA, L, color, fijo, ALTO_CASA / 2, m); solido(fijo - GROSOR / 2, p, fijo + GROSOR / 2, q, 3, 'muro'); }
  };
  for (const h of cortes) {
    tramo(desde, h.en - h.ancho / 2); desde = h.en + h.ancho / 2;
    // lo de encima del hueco (y lo de debajo, si es ventana)
    const L = h.ancho, arriba = h.tipo === 'puerta' ? ALTO_PUERTA : VENTANA[1];
    const caja = (y0, y1) => (eje === 'x' ? o.caja(L, y1 - y0, GROSOR, color, h.en, (y0 + y1) / 2, fijo) : o.caja(GROSOR, y1 - y0, L, color, fijo, (y0 + y1) / 2, h.en));
    if (!h.tipo) { umbral(o, eje, fijo, h.en, L); continue; }   // un paso sin puerta: sin dintel (desde arriba se ve el hueco) y con su franja en el suelo
    caja(arriba, ALTO_CASA); if (h.tipo === 'ventana') caja(0, VENTANA[0]);
    if (h.tipo) hueco(casaId, h.tipo, eje, fijo, h.en, L);
  }
  tramo(desde, b);
}
function umbral(o, eje, fijo, en, L) {
  const x = eje === 'x', MARCO = 0x6a4020;   // madera oscura: contrasta con lo alto claro de las paredes
  if (x) o.caja(L, 0.03, GROSOR + 0.7, 0xe8c070, en, 0.14, fijo); else o.caja(GROSOR + 0.7, 0.03, L, 0xe8c070, fijo, 0.14, en);   // por encima del suelo de la casa (0,12)
  for (const s of [-1, 1]) { const p = en + s * (L / 2 + 0.07); if (x) o.caja(0.14, ALTO_CASA + 0.02, GROSOR + 0.1, MARCO, p, ALTO_CASA / 2, fijo); else o.caja(GROSOR + 0.1, ALTO_CASA + 0.02, 0.14, MARCO, fijo, ALTO_CASA / 2, p); }
}
// el marco claro de una puerta y la franja del umbral en el suelo: así se ve desde arriba aunque esté abierta
function marcoPuerta(pieza, ancho) {
  for (const s of [-1, 1]) pieza(0.14, ALTO_PUERTA, GROSOR + 0.08, 0xe8e0cc, s * (ancho / 2 + 0.03), ALTO_PUERTA / 2, 0);
  pieza(ancho + 0.34, 0.16, GROSOR + 0.08, 0xe8e0cc, 0, ALTO_PUERTA + 0.04, 0);
  pieza(ancho, 0.03, GROSOR + 0.7, 0xe8c070, 0, 0.14, 0);
}
// un hueco: su sólido (que se abre al poder pasar) y sus piezas (puerta, cristal y hasta 3 tablas)
function hueco(casaId, tipo, eje, fijo, en, ancho) {
  const id = casaId + '-' + tipo[0] + BARRIO.huecos.filter((h) => h.casa === casaId).length;
  const x = eje === 'x' ? en : fijo, z = eje === 'x' ? fijo : en, hx = eje === 'x' ? ancho / 2 : GROSOR / 2, hz = eje === 'x' ? GROSOR / 2 : ancho / 2;
  const sol = solido(x - hx, z - hz, x + hx, z + hz, tipo === 'puerta' ? 2.4 : 1.0, tipo === 'puerta' ? 'muro' : 'bajo');
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = eje === 'x' ? 0 : Math.PI / 2; MOTOR.escena.add(g);
  const pieza = (w, h, d, color, px, py, pz, transparente) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), transparente ? new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0.55 }) : matColor(color)); m.position.set(px, py, pz); g.add(m); return m; };
  let puerta = null, cristal = null;
  if (tipo === 'puerta') { puerta = new THREE.Group(); puerta.position.set(-ancho / 2, 0, 0); g.add(puerta); const p = pieza(ancho, ALTO_PUERTA - 0.05, 0.12, 0x9a6a3e, ancho / 2, ALTO_PUERTA / 2, 0); g.remove(p); puerta.add(p); const pomo = pieza(0.12, 0.12, 0.24, 0xd8b040, ancho - 0.2, 1.4, 0); g.remove(pomo); puerta.add(pomo); marcoPuerta(pieza, ancho); }
  else cristal = pieza(ancho, VENTANA[1] - VENTANA[0], 0.08, 0x9ad0f0, 0, (VENTANA[0] + VENTANA[1]) / 2, 0, true);
  const tablas = [0, 1, 2].map((k) => { const t = pieza(ancho + 0.3, 0.2, 0.1, 0x9a6a3a, 0, (tipo === 'puerta' ? 0.8 : VENTANA[0] + 0.3) + k * (tipo === 'puerta' ? 0.8 : 0.5), 0.22); t.rotation.z = (k - 1) * 0.12; t.visible = false; return t; });
  const H = { id, tipo, casa: casaId, x, z, sol, g, puerta, cristal, tablas, eje };
  BARRIO.huecos.push(H); BARRIO.porId[id] = H;
  return H;
}

// una casa: suelo, paredes con su puerta y ventanas, tabique, muebles, valla con buzón y el tejado aparte
function casa(o, id, cx, cz, w, d, frente, [color, tejado], az) {
  const x0 = cx - w / 2, x1 = cx + w / 2, zf = cz + frente * d / 2, zb = cz - frente * d / 2;
  o.caja(w, 0.12, d, 0x8a6a48, cx, 0.06, cz);
  for (let i = 1; i < w; i++) o.caja(0.04, 0.13, d, 0x6a5038, x0 + i, 0.07, cz);
  pared(o, 'x', zf, x0, x1, color, [{ en: cx, ancho: 1.3, tipo: 'puerta' }, { en: cx - w * 0.3, ancho: 1.3, tipo: 'ventana' }, { en: cx + w * 0.3, ancho: 1.3, tipo: 'ventana' }], id);
  pared(o, 'x', zb, x0, x1, color, [{ en: cx + w * 0.25, ancho: 1.3, tipo: 'ventana' }], id);
  const z0 = Math.min(zf, zb), z1 = Math.max(zf, zb);
  pared(o, 'z', x0, z0 + GROSOR / 2, z1 - GROSOR / 2, color, [{ en: cz, ancho: 1.3, tipo: 'ventana' }], id);
  pared(o, 'z', x1, z0 + GROSOR / 2, z1 - GROSOR / 2, color, [{ en: cz, ancho: 1.3, tipo: 'ventana' }], id);
  pared(o, 'z', cx + w * 0.1, z0 + GROSOR / 2, z1 - GROSOR / 2, color, [{ en: cz, ancho: 1.6, tipo: null }], id);   // el tabique, con paso
  muebles(o, cx, cz, w, d, frente, az);
  // el jardín: valla con hueco delante de la puerta, buzón y cubo de basura
  const zv = zf + frente * 2.6;
  for (let x = x0 - 1; x <= x1 + 1; x += 1) if (Math.abs(x - cx) > 1.2) o.caja(0.12, 0.9, 0.12, 0x7a5a3a, x, 0.45, zv);
  for (const s of [-1, 1]) { const a = s < 0 ? x0 - 1 : cx + 1.2, b = s < 0 ? cx - 1.2 : x1 + 1; o.caja(b - a, 0.1, 0.06, 0x7a5a3a, (a + b) / 2, 0.72, zv); solido(a, zv - 0.08, b, zv + 0.08, 0.9, 'bajo'); }
  o.caja(0.12, 1.1, 0.12, 0x3a3e46, cx + 1.8, 0.55, zv + frente * 0.3); o.caja(0.45, 0.35, 0.32, 0x2a5aa8, cx + 1.8, 1.2, zv + frente * 0.3);
  o.cil(0.3, 0.27, 0.9, 8, 0x3a5a3a, x1 + 0.4, 0.45, zv - frente * 0.6); solido(x1 + 0.1, zv - frente * 0.6 - 0.3, x1 + 0.7, zv - frente * 0.6 + 0.3, 0.9, 'bajo');
  contenedor('basura', x1 + 0.4, zv - frente * 1.3);
  if (az() < 0.35) coche(o, cx + (az() - 0.5) * 6, zv + frente * 4.2, [0x2a6ab8, 0xb8282e, 0x3a3a3e, 0xd8d8d0][Math.floor(az() * 4)], Math.PI / 2 + (az() - 0.5) * 0.2, true);
  // el tejado (a dos aguas, con nieve), aparte para quitarlo cuando estás dentro
  const r = new Obra();
  for (const s of [-1, 1]) {
    const zc = cz + s * d / 4;
    r.caja(w + 0.6, 0.3, d / 2 + 0.7, tejado, cx, ALTO_CASA + 0.55, zc, 0, s * 0.32);
    r.caja(w + 0.65, 0.12, d / 2 + 0.75, 0xeef2f6, cx, ALTO_CASA + 0.76, zc, 0, s * 0.32);
  }
  const techo = r.hecha(); MOTOR.escena.add(techo);
  const C = { id, x0, x1, z0, z1, techo };
  BARRIO.casas.push(C);
  return C;
}
// los muebles: cama y mesa (no se registran), y nevera y armario (sí)
function muebles(o, cx, cz, w, d, frente, az) {
  const izq = cx - w / 2 + 0.4, der = cx + w / 2 - 0.4, fondo = cz - frente * (d / 2 - 0.5);
  o.caja(1.2, 0.45, 2.0, 0xe8e0d0, izq + 0.6, 0.35, fondo + frente * 1.0); o.caja(1.2, 0.2, 0.6, 0x5a7ab8, izq + 0.6, 0.65, fondo + frente * 0.3);
  solido(izq, fondo - 0.05, izq + 1.2, fondo + frente * 2.0, 0.6, 'bajo');
  o.caja(0.8, 1.8, 0.7, 0xf0f0f0, der - 0.1, 0.95, fondo); solido(der - 0.5, fondo - 0.35, der + 0.3, fondo + 0.35, 1.8, 'bajo');
  contenedor('nevera', der - 0.1, fondo + frente * 0.9);
  o.caja(1.4, 0.75, 0.9, 0x7a5a3a, der - 1.6, 0.45, cz + frente * 0.6); solido(der - 2.3, cz + frente * 0.6 - 0.45, der - 0.9, cz + frente * 0.6 + 0.45, 0.8, 'bajo');
  o.caja(0.5, 1.6, 1.4, 0x5a4030, izq + 0.05, 0.85, cz + frente * 1.6); solido(izq - 0.2, cz + frente * 1.6 - 0.7, izq + 0.3, cz + frente * 1.6 + 0.7, 1.6, 'bajo');
  contenedor('armario', izq + 0.8, cz + frente * 1.6);
  // la cocina: encimera con fogón y fregadero junto a la nevera (grifo y cocinar mientras haya luz)
  const kx = der - 1.5;
  o.caja(1.4, 0.9, 0.65, 0xd8d4cc, kx, 0.45, fondo); o.caja(0.5, 0.06, 0.4, 0x2a2e36, kx - 0.35, 0.93, fondo); o.caja(0.45, 0.08, 0.35, 0x8ab0c8, kx + 0.35, 0.92, fondo); o.caja(0.06, 0.3, 0.06, 0xb8c0c8, kx + 0.35, 1.05, fondo - frente * 0.15);
  solido(kx - 0.7, fondo - 0.33, kx + 0.7, fondo + 0.33, 0.9, 'bajo');
  contenedor('cocina', kx, fondo + frente * 0.85);
  if (az() < 0.5) o.caja(2.0, 0.6, 0.8, 0x6a3a4a, cx - w * 0.2, 0.4, cz + frente * (d / 2 - 0.9));
}

// cada fotograma: los huecos según su estado (sólido abierto o cerrado, puerta girada, cristal roto, tablas) y el tejado de la casa
// en la que estás, quitado
function pintaBarrio(e) {
  for (const H of BARRIO.huecos) {
    const h = e.huecos[H.id]; if (!h) continue;
    H.sol.abierto = ZOM.pasable(h);
    if (H.puerta) H.puerta.rotation.y = h.roto ? -1.4 : h.abierta ? -1.5 : 0;
    if (H.puerta) H.puerta.visible = !h.roto;
    if (H.cristal) H.cristal.visible = !h.roto;
    H.tablas.forEach((t, k) => (t.visible = k < h.tablas));
  }
  const J = e.jugador;
  for (const C of BARRIO.casas) C.techo.visible = !(J.x > C.x0 && J.x < C.x1 && J.z > C.z0 && J.z < C.z1);
}
function tejadosFuera() { for (const C of BARRIO.casas) C.techo.visible = true; }
// el hueco más cercano a (x, z) dentro de r (para los fans y para ti)
function huecoCercaDe(x, z, r) {
  let mejor = null, dMin = r;
  for (const H of BARRIO.huecos) { const d = Math.hypot(H.x - x, H.z - z); if (d < dMin) { dMin = d; mejor = H; } }
  return mejor;
}

;
// Fans of Zombies · LOS BARRIOS DEL SUR (pantalla y mapa): al sur de la ciudad de Ratkov, una avenida de este a oeste y tres zonas.
// El POLÍGONO (oeste): naves con estanterías, contenedores de barco y camiones. La ZONA COMERCIAL (centro): supermercado con pasillos,
// gasolinera con su tienda, ferretería y farmacia, con aparcamientos llenos de coches con alarma. Las AFUERAS (este): comisaría con
// armería, colegio con aulas y una granja con su granero, campos y bosque. Cada edificio es como una casa del barrio (js/barrio.js):
// paredes de verdad con puertas y ventanas (huecos), tejado plano que se quita al entrar y muebles que se registran.
'use strict';
const SUR = { z0: 64, z1: 186 };

function construyeSur(o, az) {
  callesSur(o);
  poligono(o, az);
  comercial(o, az);
  afueras(o, az);
}
function callesSur(o) {
  const asfalto = 0x3c4048, acera = 0x8a8e96;
  // la avenida de este a oeste y las calles que bajan desde el norte
  o.caja(286, 0.06, 8, asfalto, -62, 0.03, 120); for (const s of [-1, 1]) o.caja(286, 0.14, 1.4, acera, -62, 0.07, 120 + s * 4.7);
  for (let x = -200; x < 80; x += 5) o.caja(2.2, 0.07, 0.22, 0xd8d0a0, x, 0.04, 120);
  for (let x = -196; x < 80; x += 18) for (const s of [-1, 1]) farolaBarrio(o, x, 120 + s * 5.2);
  for (const x of [-146, 0, 40]) { o.caja(7, 0.06, 124, asfalto, x, 0.03, 124); for (const s of [-1, 1]) o.caja(1.4, 0.14, 124, acera, x + s * 4.2, 0.07, 124); }
}

// un edificio genérico: paredes con huecos ({ lado: 'n'|'s'|'e'|'o', en: desplazamiento desde el centro, tipo }), tabiques
// ({ eje, en, desde, hasta, paso }), tejado plano aparte y muebles. Devuelve la caja (para el tejado y el mapa)
function edificio(o, id, cx, cz, w, d, op) {
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, color = op.color || 0xb0aaa0;
  o.caja(w, 0.12, d, op.suelo || 0x8a8a84, cx, 0.06, cz);
  const huecos = (lado) => (op.huecos || []).filter((h) => h.lado === lado).map((h) => ({ en: (lado === 'n' || lado === 's' ? cx : cz) + h.en, ancho: 1.3, tipo: h.tipo }));
  pared(o, 'x', z0, x0, x1, color, huecos('n'), id); pared(o, 'x', z1, x0, x1, color, huecos('s'), id);
  pared(o, 'z', x0, z0 + GROSOR / 2, z1 - GROSOR / 2, color, huecos('o'), id); pared(o, 'z', x1, z0 + GROSOR / 2, z1 - GROSOR / 2, color, huecos('e'), id);
  for (const t of op.tabiques || []) pared(o, t.eje, t.eje === 'x' ? cz + t.en : cx + t.en, (t.eje === 'x' ? cx : cz) + t.desde, (t.eje === 'x' ? cx : cz) + t.hasta, color, [{ en: (t.eje === 'x' ? cx : cz) + t.paso, ancho: 1.6, tipo: null }], id);
  const r = new Obra();
  r.caja(w + 0.5, 0.3, d + 0.5, op.tejado || 0x4a4a52, cx, ALTO_CASA + 0.15, cz); r.caja(w + 0.3, 0.1, d + 0.3, 0xeef2f6, cx, ALTO_CASA + 0.35, cz);
  if (op.rotulo) r.caja(Math.min(w * 0.6, 8), 0.8, 0.2, op.rotulo, cx, ALTO_CASA + 0.7, z1 + 0.1);
  const techo = r.hecha(); MOTOR.escena.add(techo);
  const C = { id, x0, x1, z0, z1, techo, tipo: op.tipo || 'edificio' };
  BARRIO.casas.push(C);
  return C;
}
// una estantería (o un estante del súper) contra la pared o en un pasillo, que se registra
function estante(o, x, z, largo, tipo, color, giro) {
  const enX = !giro;
  o.caja(enX ? largo : 0.6, 1.7, enX ? 0.6 : largo, color, x, 0.85, z);
  for (const y of [0.5, 1.05, 1.6]) o.caja(enX ? largo + 0.02 : 0.62, 0.05, enX ? 0.62 : largo + 0.02, 0x3a3430, x, y, z);
  solido(x - (enX ? largo / 2 : 0.3), z - (enX ? 0.3 : largo / 2), x + (enX ? largo / 2 : 0.3), z + (enX ? 0.3 : largo / 2), 1.7, 'bajo');
  contenedor(tipo, x + (enX ? 0 : 0.8), z + (enX ? 0.8 : 0));
}
const mostrador = (o, x, z, w, tipo) => { o.caja(w, 1.0, 0.7, 0x6a5a4a, x, 0.5, z); solido(x - w / 2, z - 0.35, x + w / 2, z + 0.35, 1.0, 'bajo'); if (tipo) contenedor(tipo, x, z - 0.9); };
function aparcamiento(o, x0, x1, z, az) {
  o.caja(x1 - x0, 0.05, 9, 0x4a4e56, (x0 + x1) / 2, 0.025, z);
  for (let x = x0 + 1.5; x < x1; x += 3) o.caja(0.12, 0.06, 4, 0xd8d0a0, x, 0.04, z - 2);
  for (let x = x0 + 3; x < x1 - 2; x += 3) if (az() < 0.45) coche(o, x, z - 2, [0x2a6ab8, 0xb8282e, 0x3a3a3e, 0xd8d8d0, 0x3a6a3a][Math.floor(az() * 5)], (az() < 0.5 ? 0 : Math.PI) + Math.PI / 2 + (az() - 0.5) * 0.2, true);
}

/* ---------- el polígono ---------- */
function poligono(o, az) {
  const naves = [[-186, 84], [-162, 84], [-120, 84], [-186, 152], [-120, 152]];
  naves.forEach(([cx, cz], i) => {
    const s = i % 2 ? 1 : -1;
    edificio(o, 'nv' + i, cx, cz, 22, 13, { color: 0x8a9098, tejado: 0x5a6068, suelo: 0x7a7a7a, tipo: 'nave',
      huecos: [{ lado: 's', en: -5, tipo: 'puerta' }, { lado: 's', en: 4, tipo: 'ventana' }, { lado: 'n', en: 0, tipo: 'ventana' }, { lado: 'e', en: 0, tipo: 'ventana' }, { lado: 'o', en: 2, tipo: 'puerta' }] });
    for (let k = 0; k < 3; k++) estante(o, cx - 7 + k * 7, cz - 4, 4, 'estanteria', 0x5a6a7a);
    estante(o, cx + 8, cz + 2, 3, 'estanteria', 0x5a6a7a, true);
    cajasCarton(o, cx + s * 3, cz + 3, az);
  });
  // la playa de contenedores y camiones aparcados
  const colores = [0x8a3a2a, 0x2a5a7a, 0x3a6a3a, 0xb07a20];
  for (let i = 0; i < 4; i++) maritimo(o, -168 + i * 9, 174 + (i % 2) * 5, colores[i], 0.05 * (i - 2), 0, i % 2 === 0);
  for (const [x, z] of [[-170, 104], [-134, 104], [-100, 168]]) coche(o, x, z, 0xd8d8d0, Math.PI / 2, true);
  for (let x = -204; x < -96; x += 6) if (az() < 0.5) erizo(o, x, 68 + az() * 3, az() * 3);
}

/* ---------- la zona comercial ---------- */
function comercial(o, az) {
  // el supermercado: pasillos de estantes y las cajas
  edificio(o, 'super', -48, 86, 30, 18, { color: 0xd8d4c8, tejado: 0x3a5a8a, rotulo: 0xc8282e, tipo: 'super',
    huecos: [{ lado: 's', en: -6, tipo: 'puerta' }, { lado: 's', en: 6, tipo: 'puerta' }, { lado: 's', en: -11, tipo: 'ventana' }, { lado: 's', en: 0, tipo: 'ventana' }, { lado: 's', en: 11, tipo: 'ventana' }, { lado: 'n', en: 8, tipo: 'puerta' }] });
  for (let k = 0; k < 5; k++) estante(o, -60 + k * 6, 83, 8, 'super', 0xe8e4dc, true);
  for (const x of [-56, -48, -40]) mostrador(o, x, 92, 2.4, null);
  aparcamiento(o, -64, -32, 104, az);
  // la gasolinera: marquesina con surtidores y su tienda
  o.caja(14, 0.4, 8, 0xd8d4c8, -14, 3.6, 92); o.caja(14.2, 0.5, 8.2, 0xc8282e, -14, 3.2, 92);
  for (const x of [-19, -9]) { o.caja(0.4, 3.4, 0.4, 0xd8d4c8, x, 1.7, 89); o.caja(0.4, 3.4, 0.4, 0xd8d4c8, x, 1.7, 95); }
  for (const x of [-17, -11]) { o.caja(0.8, 1.6, 0.6, 0x3a5a8a, x, 0.8, 92); solido(x - 0.4, 91.7, x + 0.4, 92.3, 1.6, 'bajo'); }
  edificio(o, 'gaso', -14, 80, 10, 7, { color: 0xe8e4dc, tejado: 0xc8282e, tipo: 'gasolinera',
    huecos: [{ lado: 's', en: 0, tipo: 'puerta' }, { lado: 's', en: 3, tipo: 'ventana' }, { lado: 'n', en: 2, tipo: 'ventana' }] });
  estante(o, -17, 79, 3, 'gasolinera', 0xe8e4dc); mostrador(o, -11, 80, 2, null);
  // la ferretería y la farmacia, al sur de la avenida
  edificio(o, 'ferre', -62, 140, 14, 10, { color: 0xb8a888, tejado: 0x6a4a2a, rotulo: 0xe8a020, tipo: 'ferreteria',
    huecos: [{ lado: 'n', en: 0, tipo: 'puerta' }, { lado: 'n', en: 4, tipo: 'ventana' }, { lado: 'e', en: 0, tipo: 'ventana' }] });
  estante(o, -66, 143, 4, 'ferreteria', 0x7a5a3a); estante(o, -58, 143, 4, 'ferreteria', 0x7a5a3a); mostrador(o, -62, 138, 3, null);
  edificio(o, 'farma', -36, 140, 10, 9, { color: 0xe8ece8, tejado: 0x3a8a4a, rotulo: 0x3ac86a, tipo: 'farmacia',
    huecos: [{ lado: 'n', en: 0, tipo: 'puerta' }, { lado: 'n', en: -3, tipo: 'ventana' }, { lado: 'o', en: 0, tipo: 'ventana' }] });
  estante(o, -36, 143, 6, 'farmacia', 0xe8ece8); mostrador(o, -36, 138, 3, null);
  aparcamiento(o, -78, -26, 158, az);
}

/* ---------- las afueras ---------- */
function afueras(o, az) {
  // la comisaría: recepción, despachos y la armería al fondo
  edificio(o, 'comis', 62, 88, 18, 13, { color: 0x9aa8b8, tejado: 0x2a3a5a, rotulo: 0x2a5ab8, tipo: 'comisaria',
    huecos: [{ lado: 's', en: 0, tipo: 'puerta' }, { lado: 's', en: -5, tipo: 'ventana' }, { lado: 's', en: 5, tipo: 'ventana' }, { lado: 'e', en: 0, tipo: 'ventana' }, { lado: 'o', en: -3, tipo: 'ventana' }],
    tabiques: [{ eje: 'x', en: -2, desde: -9, hasta: 9, paso: 4 }] });
  estante(o, 56, 84, 4, 'armeria', 0x3a3e46); estante(o, 66, 84, 4, 'armeria', 0x3a3e46); mostrador(o, 62, 91, 4, 'taquilla');
  for (const x of [52, 72]) coche(o, x, 102, 0x2a2a3a, Math.PI / 2, true);
  // el colegio: un pasillo y tres aulas con pupitres
  edificio(o, 'cole', 22, 152, 28, 15, { color: 0xd8b888, tejado: 0x8a3a2a, tipo: 'colegio',
    huecos: [{ lado: 'n', en: 0, tipo: 'puerta' }, { lado: 'n', en: -9, tipo: 'ventana' }, { lado: 'n', en: 9, tipo: 'ventana' }, { lado: 's', en: -9, tipo: 'ventana' }, { lado: 's', en: 0, tipo: 'ventana' }, { lado: 's', en: 9, tipo: 'ventana' }, { lado: 'e', en: 0, tipo: 'puerta' }],
    tabiques: [{ eje: 'x', en: -2.5, desde: -14, hasta: 14, paso: -9 }, { eje: 'z', en: -4.7, desde: -2.5, hasta: 7.5, paso: 2 }, { eje: 'z', en: 4.7, desde: -2.5, hasta: 7.5, paso: 2 }] });
  for (const ax of [13, 22, 31]) for (const dz of [1, 4]) { o.caja(1.2, 0.7, 0.7, 0x8a6a48, ax, 0.35, 152 + dz); solido(ax - 0.6, 152 + dz - 0.35, ax + 0.6, 152 + dz + 0.35, 0.7, 'bajo'); }
  for (const ax of [13, 22, 31]) contenedor('pupitre', ax, 152 + 2.5);
  // la granja: granero, campos y el bosque
  edificio(o, 'granero', 66, 152, 14, 11, { color: 0x9a3a2a, tejado: 0x5a2a20, tipo: 'granero',
    huecos: [{ lado: 'n', en: 0, tipo: 'puerta' }, { lado: 'o', en: 0, tipo: 'ventana' }, { lado: 's', en: 3, tipo: 'ventana' }] });
  estante(o, 62, 155, 4, 'granero', 0x7a5a3a); estante(o, 70, 155, 4, 'granero', 0x7a5a3a);
  for (let r = 0; r < 6; r++) for (let x = 46; x < 80; x += 2.2) o.caja(1.4, 0.25, 0.6, 0x5a4a2a, x, 0.12, 170 + r * 2.2);
  for (let i = 0; i < 40; i++) { const x = 6 + az() * 74, z = 128 + az() * 12; if (Math.abs(x - 40) > 5) arbolPelado(o, x, z, 1 + az() * 0.5, az); }
}

;
// Fans of Zombies · LAS PLANTAS DE LA TORRE (pantalla y mapa): la Torre de Microblizz por dentro. Cada planta es una zona aparte del
// mundo, lejísimos al norte (z = -20.000, cada 80 m, para que el ruido de una no llegue a otra): un pasillo de punta a punta con la escalera de bajada a
// un lado y la de subida al otro, despachos a los dos lados con su puerta (se pueden atrancar), escritorios y archivadores que se
// registran, la máquina de café, una caja fuerte en el despacho del jefe de planta y, en la planta 5, la armería de Seguridad. La 11
// es la azotea: helipuerto, antenas y el CEO. En la calle, la puerta de la torre (bajo los soportales) lleva a la planta 1.
'use strict';
const TORRE = { sitios: [], plantas: {}, puerta: { x: 1.1, z: -46.8 }, calle: { x: 1.1, z: -44.5 } };
const TORRE_W = 40, TORRE_D = 28;
const origenPlanta = (n) => ({ x: n * 80, z: -20000 });   // muy lejos al norte: el mundo por trozos no llega ahí (ADR 073)
// dónde apareces al llegar a la planta n: desde abajo, junto a su escalera de bajada; desde arriba, junto a la de subida
function llegadaPlanta(n, desdeArriba) {
  if (n === 0) return { ...TORRE.calle };
  const O = origenPlanta(n);
  return desdeArriba ? { x: O.x + TORRE_W / 2 - 4, z: O.z } : { x: O.x - TORRE_W / 2 + 4, z: O.z };
}
function sitioTorre(id, tipo, x, z, extra) { const s = Object.assign({ id, tipo, x, z }, extra); TORRE.sitios.push(s); return s; }

function construyeTorre() {
  const azotea = ZOM.AJ.torre.plantas + 1;
  sitioTorre('torre-puerta', 'torre', TORRE.puerta.x, TORRE.puerta.z, { a: 1 });
  for (let n = 1; n <= azotea; n++) {
    const o = new Obra();
    if (n === azotea) construyeAzotea(o, n); else construyePlanta(o, n);
    MOTOR.escena.add(o.hecha());
  }
}
// las cuatro paredes exteriores (con cristaleras pintadas) y el suelo
function cascaron(o, n, suelo) {
  const O = origenPlanta(n), x0 = O.x - TORRE_W / 2, x1 = O.x + TORRE_W / 2, z0 = O.z - TORRE_D / 2, z1 = O.z + TORRE_D / 2;
  o.caja(TORRE_W, 0.12, TORRE_D, suelo, O.x, 0.06, O.z);
  for (const [a, b, z] of [[x0, x1, z0], [x0, x1, z1]]) { o.caja(b - a, ALTO_CASA, GROSOR, 0x2e3a46, (a + b) / 2, ALTO_CASA / 2, z); solido(a, z - 0.3, b, z + 0.3, 3, 'muro'); for (let x = a + 2; x < b - 1; x += 4) o.caja(2.6, 1.2, GROSOR + 0.04, 0x6a8aa8, x, 1.5, z); }
  for (const x of [x0, x1]) { o.caja(GROSOR, ALTO_CASA, TORRE_D, 0x2e3a46, x, ALTO_CASA / 2, O.z); solido(x - 0.3, z0, x + 0.3, z1, 3, 'muro'); }
  return { O, x0, x1, z0, z1 };
}
function escalera(o, n, x, z, a) {
  for (let k = 0; k < 5; k++) o.caja(2.2, 0.18 * (k + 1), 0.45, 0x8a8e96, x, 0.09 * (k + 1), z - 1 + k * 0.45);
  o.caja(0.1, 1.1, 2.4, 0xc8b040, x - 1.15, 0.55, z); o.caja(0.1, 1.1, 2.4, 0xc8b040, x + 1.15, 0.55, z);
  sitioTorre('esc-' + n + '-' + a, 'escalera', x, z + 1.6, { a, desdeArriba: a < n });
}
function construyePlanta(o, n) {
  const { O, x0, x1, z0, z1 } = cascaron(o, n, n % 2 ? 0x4a5468 : 0x54606a), id = 'torre' + n, color = 0xc8ccd4;
  escalera(o, n, x0 + 2.5, O.z - 0.2, n - 1); escalera(o, n, x1 - 2.5, O.z - 0.2, n + 1);
  // el pasillo: dos paredes a lo largo con una puerta por despacho
  const despachos = [-14, -6, 2, 10];
  for (const s of [-1, 1]) pared(o, 'x', O.z + s * 2, x0 + 5, x1 - 3, color, despachos.map((dx) => ({ en: O.x + dx + 2, ancho: 1.3, tipo: 'puerta' })), id);
  for (const s of [-1, 1]) for (const dx of [-15, -7, 1, 9, 17]) pared(o, 'z', O.x + dx, s < 0 ? z0 : O.z + 2, s < 0 ? O.z - 2 : z1, color, [], id);
  for (const s of [-1, 1]) for (const dx of despachos) {
    const cx = O.x + dx + 2, cz = O.z + s * 8;
    o.caja(1.6, 0.75, 0.8, 0x6a4a2e, cx, 0.4, cz); solido(cx - 0.8, cz - 0.4, cx + 0.8, cz + 0.4, 0.8, 'bajo'); contenedor('escritorio', cx, cz - s * 0.9);
    o.caja(0.5, 0.45, 0.5, 0x2a2e36, cx, 0.25, cz + s * 0.9);
    if ((dx + n * 8) % 16 === 0) archivador(o, cx + 2.6, cz + s * 3.6);
  }
  // el despacho del jefe de planta (la caja fuerte) y, en la 5, la armería de Seguridad
  const jx = O.x + 15, jz = O.z - 9;
  o.caja(0.9, 1.0, 0.8, 0x3a3e46, jx, 0.5, jz); solido(jx - 0.45, jz - 0.4, jx + 0.45, jz + 0.4, 1.0, 'bajo'); contenedor('cajaFuerte', jx, jz + 0.95);
  if (n === 5) { for (const dx of [-12, -4]) { o.caja(1.8, 1.7, 0.6, 0x3a3e46, O.x + dx, 0.85, O.z + 13); solido(O.x + dx - 0.9, O.z + 12.7, O.x + dx + 0.9, O.z + 13.3, 1.7, 'bajo'); contenedor('armeria', O.x + dx, O.z + 12.1); } }
  maquinaCafe(o, O.x - 2, O.z - 1.4);
  // el letrero de la planta en el suelo del pasillo
  o.caja(1.2, 0.02, 1.2, 0x58c8ff, x0 + 6, 0.13, O.z);
  TORRE.plantas[n] = { x0: x0 + 1, x1: x1 - 1, z0: z0 + 1, z1: z1 - 1 };
}
function construyeAzotea(o, n) {
  const O = origenPlanta(n), x0 = O.x - TORRE_W / 2, x1 = O.x + TORRE_W / 2, z0 = O.z - TORRE_D / 2, z1 = O.z + TORRE_D / 2;
  o.caja(TORRE_W, 0.12, TORRE_D, 0x7a7e86, O.x, 0.06, O.z);
  for (const [a, b, z] of [[x0, x1, z0], [x0, x1, z1]]) { o.caja(b - a, 1.0, 0.4, 0x5a5e66, (a + b) / 2, 0.5, z); solido(a, z - 0.3, b, z + 0.3, 1.0, 'bajo'); }
  for (const x of [x0, x1]) { o.caja(0.4, 1.0, TORRE_D, 0x5a5e66, x, 0.5, O.z); solido(x - 0.3, z0, x + 0.3, z1, 1.0, 'bajo'); }
  o.cil(5, 5, 0.05, 24, 0xc8b040, O.x + 4, 0.14, O.z); o.caja(1, 0.06, 5, 0xeef2f6, O.x + 2.5, 0.18, O.z); o.caja(1, 0.06, 5, 0xeef2f6, O.x + 5.5, 0.18, O.z); o.caja(3, 0.06, 1, 0xeef2f6, O.x + 4, 0.18, O.z);
  for (const [dx, dz] of [[-12, -9], [-12, 9], [14, -10]]) { o.caja(2.2, 1.4, 1.6, 0x8a8e96, O.x + dx, 0.7, O.z + dz); solido(O.x + dx - 1.1, O.z + dz - 0.8, O.x + dx + 1.1, O.z + dz + 0.8, 1.4, 'bajo'); }
  for (const dz of [-6, 6]) { o.cil(0.12, 0.12, 6, 5, 0x3a3e46, O.x - 16, 3, O.z + dz); o.caja(0.6, 0.6, 0.6, 0xff4b5c, O.x - 16, 6.1, O.z + dz); }
  escalera(o, n, x0 + 2.5, O.z - 0.2, n - 1);
  contenedor('cajaFuerte', O.x + 16, O.z + 11);
  TORRE.plantas[n] = { x0: x0 + 2, x1: x1 - 2, z0: z0 + 2, z1: z1 - 2 };
}
// un sitio libre de la planta n para un fan (lejos de las escaleras)
function puntoEnPlanta(n, azar) {
  const P = TORRE.plantas[n];
  for (let k = 0; k < 30; k++) {
    const x = P.x0 + 6 + azar() * (P.x1 - P.x0 - 12), z = P.z0 + azar() * (P.z1 - P.z0);
    if (!choca(x, z, 0.6)) return { x, z };
  }
  return libreCerca((P.x0 + P.x1) / 2, (P.z0 + P.z1) / 2, 0.6);
}

;
// Fans of Zombies · LOS TROZOS DEL MUNDO (pantalla y mapa): dibuja los trozos que tienes cerca a partir de su plan (js/trozos.js) con las
// mismas piezas del barrio y los barrios del sur (casas, naves, tiendas, granero, árboles, coches) y quita los que quedan lejos: sus
// mallas, sus choques, sus sitios para registrar, sus puertas y ventanas. Se carga como mucho un trozo por fotograma. Lo que hiciste en
// un trozo (registrar, tablas, puertas) va en la partida por su id, así que al volver está igual. ADR 073.
'use strict';
const TROZOS = { cargados: new Map(), semilla: null, sucio: false, version: 0 };
const COLORES_MARITIMO = [0x8a3a2a, 0x2a5a7a, 0x3a6a3a, 0xb07a20];

// cada fotograma: quita los trozos lejanos y pone el que falte más cerca (en la torre no se toca nada)
function avanzaTrozos(e) {
  if (e.planta) return;
  if (TROZOS.semilla !== e.semilla) { descargaTrozos(null); TROZOS.semilla = e.semilla; }
  const AJ = ZOM.AJ, T = AJ.trozos, { ci, cj } = ZOM.trozoDe(AJ, e.jugador.x, e.jugador.z);
  for (const [k, Tr] of TROZOS.cargados) if (Math.abs(Tr.P.ci - ci) > T.descarga || Math.abs(Tr.P.cj - cj) > T.descarga) quitaTrozo(e, k, Tr);
  let mejor = null, dMin = Infinity;
  for (let di = -T.carga; di <= T.carga; di++) for (let dj = -T.carga; dj <= T.carga; dj++) {
    const a = ci + di, b = cj + dj;
    if (TROZOS.cargados.has(ZOM.claveTrozo(a, b)) || ZOM.todoCentro(AJ, ZOM.rectTrozo(AJ, a, b))) continue;
    if (di * di + dj * dj < dMin) { dMin = di * di + dj * dj; mejor = [a, b]; }
  }
  if (mejor) ponTrozo(e, mejor[0], mejor[1]);
}
function ponTrozo(e, ci, cj) {
  const AJ = ZOM.AJ, P = ZOM.planTrozo(AJ, e.semilla, ci, cj), Tr = construyeTrozo(P);
  TROZOS.cargados.set(P.clave, Tr); TROZOS.sucio = true; TROZOS.version++;
  for (const g of Tr.objetos) tine(g);   // la nieve, del color de la estación
  ZOM.preparaHuecos(AJ, e, Tr.huecos.map((h) => ({ id: h.id, tipo: h.tipo })));
  ZOM.entraTrozo(AJ, e, P, MUNDO, azarJuego);
}
function quitaTrozo(e, k, Tr) {
  if (e) { for (const id of ZOM.saleTrozo(ZOM.AJ, e, Tr.P).valor) quitaVistaZombi(id); if (e.abierto && Tr.sitios.some((s) => s.id === e.abierto)) cierraMochila(); }
  borraCosas(Tr);
  TROZOS.cargados.delete(k); TROZOS.sucio = true; TROZOS.version++;
}
// todos fuera (al acabar una partida o empezar otra con otra semilla)
function descargaTrozos(e) { for (const [k, Tr] of TROZOS.cargados) quitaTrozo(e, k, Tr); }
// los sitios que se pueden registrar en los trozos cargados
function sitiosTrozos() { const out = []; for (const Tr of TROZOS.cargados.values()) out.push(...Tr.sitios); return out; }

// construir un trozo: se apunta lo que había antes para saber qué ha añadido (choques, sitios, huecos, casas y mallas)
function construyeTrozo(P) {
  const ini = { a: MAPA.arboles.length, s: MAPA.solidos.length, c: MAPA.contenedores.length, h: BARRIO.huecos.length, k: BARRIO.casas.length, o: MOTOR.escena.children.length };
  const o = new Obra(), az = ZOM.azarTrozo(TROZOS.semilla, P.ci, P.cj, 3);
  for (const k of P.calles) calleTrozo(o, k);
  for (const c of P.casas) casa(o, c.id, c.cx, c.cz, c.w, c.d, c.frente, COLORES_CASA[c.paleta], az);
  for (const E of P.edificios) EDIFICIO_TROZO[E.tipo](o, E, az);
  for (const c of P.campos) campoTrozo(o, c);
  for (const a of P.arboles) arbolPelado(o, a.x, a.z, a.s, az);
  MOTOR.escena.add(o.hecha());
  const Tr = { P, arboles: MAPA.arboles.slice(ini.a), solidos: MAPA.solidos.slice(ini.s), contenedores: MAPA.contenedores.slice(ini.c), huecos: BARRIO.huecos.slice(ini.h), casas: BARRIO.casas.slice(ini.k), objetos: MOTOR.escena.children.slice(ini.o) };
  Tr.sitios = Tr.contenedores.map((c, i) => ({ id: P.clave + ':' + i, x: c.x, z: c.z, tipo: c.tipo }));
  return Tr;
}
// quitar lo que puso un trozo
function borraCosas(Tr) {
  const fuera = (lista, quitar) => { const S = new Set(quitar); return lista.filter((x) => !S.has(x)); };
  for (const s of Tr.solidos) quitaDeRejilla(s);
  MAPA.solidos = fuera(MAPA.solidos, Tr.solidos);
  MAPA.contenedores = fuera(MAPA.contenedores, Tr.contenedores); MAPA.arboles = fuera(MAPA.arboles, Tr.arboles);
  BARRIO.huecos = fuera(BARRIO.huecos, Tr.huecos); for (const h of Tr.huecos) delete BARRIO.porId[h.id];
  BARRIO.casas = fuera(BARRIO.casas, Tr.casas);
  for (const g of Tr.objetos) { MOTOR.escena.remove(g); g.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.transparent) m.material.dispose(); }); }
}
function quitaDeRejilla(s) {
  const C = MAPA.CEL;
  for (let i = Math.floor(s.x0 / C); i <= Math.floor(s.x1 / C); i++) for (let j = Math.floor(s.z0 / C); j <= Math.floor(s.z1 / C); j++) {
    const k = i + ',' + j, l = MAPA.rejilla.get(k); if (!l) continue;
    const n = l.filter((x) => x !== s); if (n.length) MAPA.rejilla.set(k, n); else MAPA.rejilla.delete(k);
  }
}

/* ---------- las piezas de un trozo ---------- */
// una calle (asfalto con aceras y rayas, o un camino de tierra en el campo)
function calleTrozo(o, k) {
  const L = k.b - k.a, m = (k.a + k.b) / 2, enX = k.eje === 'x';
  const tira = (ancho, alto, color, y, desv) => (enX ? o.caja(L, alto, ancho, color, m, y, k.fijo + desv) : o.caja(ancho, alto, L, color, k.fijo + desv, y, m));
  if (k.tierra) { tira(k.ancho, 0.05, 0x8a7a66, 0.025, 0); return; }
  tira(k.ancho, 0.06, 0x3c4048, 0.03, 0);
  for (const s of [-1, 1]) tira(1.4, 0.14, 0x8a8e96, 0.07, s * (k.ancho / 2 + 0.7));
  for (let p = k.a + 2; p < k.b - 1; p += 5) (enX ? o.caja(2.2, 0.07, 0.22, 0xd8d0a0, p, 0.04, k.fijo) : o.caja(0.22, 0.07, 2.2, 0xd8d0a0, k.fijo, 0.04, p));
  for (let p = k.a + 9; p < k.b - 2; p += 22) (enX ? farolaBarrio(o, p, k.fijo + k.ancho / 2 + 1.2) : farolaBarrio(o, k.fijo + k.ancho / 2 + 1.2, p));
}
// un campo arado (surcos que no chocan) con su huerto, que da según la estación
function campoTrozo(o, c) {
  for (let z = c.z0 + 1; z < c.z1 - 0.5; z += 2.2) o.caja(c.x1 - c.x0 - 1, 0.25, 0.6, 0x5a4a2a, (c.x0 + c.x1) / 2, 0.12, z);
  o.caja(1.2, 0.8, 0.8, 0x7a5a3a, c.x0 + 1.5, 0.4, c.z0 + 1.2); contenedor('huerto', c.x0 + 1.5, c.z0 + 2.2);
}
// la puerta da a la calle (lado n o s) y hay ventanas en los demás lados
const huecosTrozo = (E) => [{ lado: E.lado, en: -E.w / 4, tipo: 'puerta' }, { lado: E.lado, en: E.w / 4, tipo: 'ventana' }, { lado: E.lado === 's' ? 'n' : 's', en: 0, tipo: 'ventana' }, { lado: 'e', en: 0, tipo: 'ventana' }, { lado: 'o', en: 0, tipo: 'ventana' }];
// los estantes en fila por el fondo del edificio (lejos de la puerta)
function estantesTrozo(o, E, tipo, color) {
  const z = E.cz + (E.lado === 's' ? -1 : 1) * (E.d / 2 - 1.6), paso = (E.w - 4) / Math.max(1, E.estantes);
  for (let i = 0; i < E.estantes; i++) estante(o, E.cx - E.w / 2 + 2 + paso * (i + 0.5), z, Math.min(4, paso - 1), tipo, color);
}
const TIENDA = { super: [0xd8d4c8, 0x3a5a8a, 0xc8282e, 'super'], farmacia: [0xe8ece8, 0x3a8a4a, 0x3ac86a, 'farmacia'], ferreteria: [0xb8a888, 0x6a4a2a, 0xe8a020, 'ferreteria'], gasolinera: [0xe8e4dc, 0xc8282e, null, 'gasolinera'] };
const tienda = (k) => (o, E) => {
  const [color, tejado, rotulo, tipo] = TIENDA[k];
  edificio(o, E.id, E.cx, E.cz, E.w, E.d, { color, tejado, rotulo, tipo: k, huecos: huecosTrozo(E) });
  estantesTrozo(o, E, tipo, 0x6a5a4a);
};
const EDIFICIO_TROZO = {
  super: tienda('super'), farmacia: tienda('farmacia'), ferreteria: tienda('ferreteria'), gasolinera: tienda('gasolinera'),
  nave(o, E, az) {
    edificio(o, E.id, E.cx, E.cz, E.w, E.d, { color: 0x8a9098, tejado: 0x5a6068, suelo: 0x7a7a7a, tipo: 'nave', huecos: huecosTrozo(E) });
    estantesTrozo(o, E, 'estanteria', 0x5a6a7a); cajasCarton(o, E.cx + 3, E.cz, az);
  },
  granero(o, E) {
    edificio(o, E.id, E.cx, E.cz, E.w, E.d, { color: 0x9a3a2a, tejado: 0x5a2a20, tipo: 'granero', huecos: huecosTrozo(E) });
    estantesTrozo(o, E, 'granero', 0x7a5a3a);
  },
  // contenedores de barco en fila (los de los extremos se abren)
  contenedores(o, E) {
    E.colores.forEach((c, i) => {
      const z = E.cz - 3.2 + i * 3.2, col = COLORES_MARITIMO[c];
      o.caja(6, 2.6, 2.4, col, E.cx, 1.3, z); o.caja(6.04, 0.12, 2.44, NIEVE_M, E.cx, 2.66, z);
      for (let k = -2.7; k <= 2.7; k += 0.6) o.caja(0.1, 2.4, 2.46, col, E.cx + k, 1.3, z);
      solido(E.cx - 3, z - 1.2, E.cx + 3, z + 1.2, 2.6, 'muro');
      if (i !== 1) contenedor('militar', E.cx + 3.6, z);
    });
  },
};

;
// Fans of Zombies · LOS SUPERVIVIENTES EN PANTALLA (pantalla): el refugio de la partida (la casa donde empiezas, con su despensa), los
// animales atrapados y los del refugio dibujados con los modelos de la serie, el cartel para rescatarlos y lo que se puede abrir. Las
// reglas están en js/rescates.js.
'use strict';
const RESCATES = { vistas: new Map(), despensa: null };
const OFICIO_TXT = { vigia: 'VIGÍA', cocinera: 'COCINERA', carpintera: 'CARPINTERA', medica: 'MÉDICA' };
// el refugio de una casa o edificio: su caja, sus puertas y ventanas y un sitio libre para la despensa
function refugioDe(C) {
  if (!C) return null;
  const d = libreCerca((C.x0 + C.x1) / 2, (C.z0 + C.z1) / 2, 0.6);
  return { x0: C.x0, z0: C.z0, x1: C.x1, z1: C.z1, huecos: BARRIO.huecos.filter((h) => h.casa === C.id).map((h) => h.id), despensa: { x: d.x, z: d.z } };
}
// un sitio libre al azar dentro de una caja (dentro de casas también), o null
function libreDentro(r, azar) {
  for (let k = 0; k < 25; k++) { const x = r.x0 + 0.8 + azar() * (r.x1 - r.x0 - 1.6), z = r.z0 + 0.8 + azar() * (r.z1 - r.z0 - 1.6); if (!choca(x, z, 0.5)) return { x, z }; }
  return null;
}
// lo que se puede abrir o hacer con F: la despensa del refugio y los atrapados que tienes cerca
function sitiosRefugio(e) {
  const out = [], R = e.refugio, J = e.jugador;
  if (R && R.despensa) out.push({ id: 'refugio', tipo: 'despensa', x: R.despensa.x, z: R.despensa.z });
  for (const s of e.rescates || []) if (s.estado === 'atrapado' && ZOM.dist(s.x, s.z, J.x, J.z) < 30) out.push({ id: 'sup:' + s.id, tipo: 'superviviente', x: s.x, z: s.z, s: s.id, animal: s.animal });
  return out;
}
function rescataA(e, sitio) {
  const r = ZOM.rescata(ZOM.AJ, e, sitio.s, MUNDO, azarJuego);
  if (!r.ok) e.eventos.push({ tipo: 'noPuedes', codigo: r.codigo });
}
// cada fotograma: los animales (atrapados, en el refugio o caídos) y la caja de la despensa
function pintaRescates(e, dt) {
  pintaDespensa(e.refugio);
  for (const s of e.rescates || []) {
    let v = RESCATES.vistas.get(s.id);
    if (!v) { v = { mod: montaPersonaje(s.animal, true), fase: Math.random() * 6 }; MOTOR.escena.add(v.mod.grupo); RESCATES.vistas.set(s.id, v); }
    const g = v.mod.grupo, muerto = s.estado === 'muerto';
    v.fase += dt * (s.estado === 'atrapado' ? 5 : 1.5);
    g.position.set(s.x, muerto ? 0.3 : 0, s.z); g.rotation.x = muerto ? -Math.PI / 2 : 0;
    g.rotation.y = s.estado === 'atrapado' ? Math.sin(v.fase) * 0.6 : Math.sin(v.fase * 0.3) * 1.5;   // el atrapado mira a todos lados
    g.scale.setScalar(v.mod.escala);
    animaPersonaje(v.mod, v.fase, false);
  }
}
function pintaDespensa(R) {
  if (!R || !R.despensa) { if (RESCATES.despensa) RESCATES.despensa.visible = false; return; }
  if (!RESCATES.despensa) {
    const o = new Obra(); o.caja(1.1, 0.7, 0.7, 0x6a8a4a, 0, 0.35, 0); o.caja(1.15, 0.1, 0.75, 0x4a6a3a, 0, 0.72, 0); o.caja(0.3, 0.12, 0.05, 0xf9c531, 0, 0.45, 0.36);
    RESCATES.despensa = o.hecha(); MOTOR.escena.add(RESCATES.despensa);
  }
  RESCATES.despensa.visible = true; RESCATES.despensa.position.set(R.despensa.x, 0, R.despensa.z);
}
function limpiaRescates() { for (const v of RESCATES.vistas.values()) MOTOR.escena.remove(v.mod.grupo); RESCATES.vistas.clear(); if (RESCATES.despensa) RESCATES.despensa.visible = false; }
// el panel del refugio en la mochila (quién hay y qué hace)
function htmlRefugio(e) {
  const AJ = ZOM.AJ, en = (e.rescates || []).filter((s) => s.estado !== 'atrapado');
  const llaves = Object.keys(e.llaves || {}).length, llavero = '<p>' + esc(trf('Llavero: %1 llaves de coche', llaves)) + '</p>';
  if (!en.length) return '<div class="vm-ref"><b>' + esc(tr('REFUGIO')) + '</b><p class="vm-ayuda">' + esc(tr('Rescata supervivientes y vivirán en tu refugio.')) + '</p>' + llavero + '</div>';
  return '<div class="vm-ref"><b>' + esc(tr('REFUGIO')) + '</b>' + en.map((s) => '<p class="' + (s.estado === 'muerto' ? 'muerto' : '') + '">' + esc(AJ.animales[s.animal].n) + ' · ' + esc(s.estado === 'muerto' ? tr('CAÍDO') : tr(OFICIO_TXT[ZOM.oficioDe(AJ, s.animal)])) + (s.estado === 'muerto' ? '' : ' · ' + Math.ceil(s.vida)) + '</p>').join('') + llavero + '</div>';
}

;
// Fans of Zombies · LOS COCHES EN PANTALLA (pantalla y mapa): dibuja los coches que se conducen (cada uno con su malla, que se mueve), les
// pone su choque mientras están aparcados, el cartel (subir, registrar la guantera, repostar con G), el maletero (detrás), los faros (L),
// el panel del volante (velocidad, gasolina, motor y batería) y lo que pasa al subir, bajar, chocar y atropellar. Las reglas están en js/coches.js. ADR 075.
'use strict';
const VCOCHES = { vistas: new Map() };
const COLOR_COCHE = [0x2a6ab8, 0xb8282e, 0x3a3a3e, 0xd8d8d0, 0x3a6a3a];
// la malla de un coche (la misma forma que los de Ratkov, js/mapa-piezas-2.js) en su sitio 0,0, mirando a +x
function montaCoche(color) {
  const o = new Obra();
  o.caja(3.4, 0.8, 1.6, color, 0, 0.6, 0); o.caja(1.9, 0.6, 1.4, 0x1a1c20, -0.2, 1.3, 0); o.caja(1.9, 0.12, 1.4, 0xeef2f6, -0.2, 1.66, 0); o.caja(1.4, 0.1, 1.6, 0xeef2f6, 1.1, 1.05, 0);   // la nieve del techo (en verano, chapa)
  o.caja(0.1, 0.25, 1.2, 0xf8f0c0, 1.72, 0.7, 0); o.caja(0.1, 0.2, 1.2, 0xc82838, -1.72, 0.7, 0);
  for (const [a, b] of [[-1.1, 0.8], [1.1, 0.8], [-1.1, -0.8], [1.1, -0.8]]) o.cil(0.3, 0.3, 0.2, 8, 0x111111, a, 0.3, b, Math.PI / 2);
  return o.hecha();
}
// los coches a menos de 140 m: su malla y, si nadie lo conduce, su choque; los lejanos se quitan
function pintaCoches(e) {
  const J = e.jugador;
  if (VISTA.jug) VISTA.jug.grupo.visible = !J.conduce;
  if (VCOCHES.faro) { const c = J.conduce && ZOM.cocheDe(e, J.conduce); VCOCHES.faro.intensity = c && c.faros ? 4 : 0; }
  for (const c of e.coches || []) {
    let v = VCOCHES.vistas.get(c.id);
    const lejos = ZOM.dist(c.x, c.z, J.x, J.z) > 140;
    if (lejos) { if (v) quitaVistaCoche(c.id, v); continue; }
    if (!v) { v = { grupo: montaCoche(COLOR_COCHE[c.color % COLOR_COCHE.length]), sol: null }; tine(v.grupo); MOTOR.escena.add(v.grupo); VCOCHES.vistas.set(c.id, v); }
    v.grupo.position.set(c.x, 0, c.z); v.grupo.rotation.y = c.a - Math.PI / 2;
    if (J.conduce === c.id) ponFaros(v, !!c.faros);
    ponChoqueCoche(c, v, J.conduce === c.id);
  }
}
function ponChoqueCoche(c, v, conducido) {
  const quieto = v.sol && Math.abs(v.sx - c.x) < 0.01 && Math.abs(v.sz - c.z) < 0.01 && Math.abs(v.sa - c.a) < 0.01;
  if (quieto && !conducido) return;
  if (v.sol) { quitaDeRejilla(v.sol); MAPA.solidos = MAPA.solidos.filter((s) => s !== v.sol); v.sol = null; }
  if (conducido) return;
  v.sol = solidoGirado(c.x, c.z, 3.4, 1.6, c.a - Math.PI / 2, 1.1, 'bajo'); v.sx = c.x; v.sz = c.z; v.sa = c.a;
}
// los faros: una sola luz, creada una vez y apagada con intensidad 0 (así no cambia el número de luces ni se recompilan los
// sombreadores), que se pone delante del coche que conduces
function ponFaros(v, on) {
  const P = ZOM.AJ.coches.piezas;
  if (!VCOCHES.faro) {
    VCOCHES.faro = new THREE.SpotLight(0xfff0c0, 0, P.farosAlcance, P.farosCono, 0.5, 1); VCOCHES.blanco = new THREE.Object3D();
    VCOCHES.faro.target = VCOCHES.blanco; MOTOR.escena.add(VCOCHES.faro); MOTOR.escena.add(VCOCHES.blanco);
  }
  if (!on) return;
  const g = v.grupo, a = g.rotation.y;
  VCOCHES.faro.position.set(g.position.x + Math.cos(a) * 1.8, 0.8, g.position.z - Math.sin(a) * 1.8);
  VCOCHES.blanco.position.set(g.position.x + Math.cos(a) * 14, 0, g.position.z - Math.sin(a) * 14);
}
function quitaVistaCoche(id, v) { MOTOR.escena.remove(v.grupo); v.grupo.traverse((m) => m.geometry && m.geometry.dispose()); ponChoqueCoche({}, v, true); VCOCHES.vistas.delete(id); }
function limpiaCoches() { for (const [id, v] of VCOCHES.vistas) quitaVistaCoche(id, v); }
// los coches que tienes cerca, como sitios (subir, o registrar su guantera)
function sitiosCoches(e) {
  const J = e.jugador, out = [];
  for (const c of e.coches || []) {
    if (!VCOCHES.vistas.has(c.id) || ZOM.dist(c.x, c.z, J.x, J.z) >= 30) continue;
    out.push({ id: 'car:' + c.id, tipo: 'coche', x: c.x, z: c.z, coche: c.id });
    if (J.conduce !== c.id) out.push({ id: 'trunk:' + c.id, tipo: 'maletero', x: c.x - Math.sin(c.a) * 2.3, z: c.z - Math.cos(c.a) * 2.3, deCoche: c.id });   // el maletero, detrás
  }
  return out;
}
// F junto a un coche (o al volante): subir, bajar o registrar; G: repostar
function usaCoche(e, ent, cerca) {
  const AJ = ZOM.AJ, J = e.jugador, r = (x) => { if (!x.ok) e.eventos.push({ tipo: 'noPuedes', codigo: x.codigo }); };
  if (J.conduce && pulsa('faros')) r(ZOM.cambiaFaros(AJ, e));   // L: los faros (js/coches-piezas.js)
  if (J.conduce) { if (ent.registrar || ent.nadaCerca) { r(ZOM.bajaCoche(AJ, e, MUNDO)); ent.registrar = null; ent.nadaCerca = false; } return; }
  if (cerca && cerca.coche && pulsa('reposta')) r(ZOM.reposta(AJ, e, cerca.coche));
  if (ent.registrar && cerca && cerca.coche && (e.llaves || {})[cerca.coche]) { r(ZOM.subeCoche(AJ, e, cerca.coche, azarJuego)); ent.registrar = null; }
}
// el cartel sobre un coche
function textoCoche(e, s) {
  const c = ZOM.cocheDe(e, s.coche);
  if (e.jugador.conduce) return tr('F  BAJAR');
  if (!(e.llaves || {})[s.coche]) return tr(e.registrados[s.id] ? 'F  ABRIR (SIN LLAVE)' : 'F  REGISTRAR LA GUANTERA');
  if (!ZOM.cocheVivo(ZOM.AJ, c)) return tr('MOTOR ROTO');
  return tr('F  SUBIR') + (ZOM.cuantosLleva(e.jugador, 'gasolina') && c.gas < 1 ? '   ' + tr('G  REPOSTAR') : '');
}
// lo que va mal en el coche, para el panel del volante
const avisoPiezas = (P) => (P.ruedas.some((r) => !r) ? 'Rueda pinchada: gira mal' : (P.cristales || 0) < ZOM.AJ.coches.piezas.cristalRoto ? 'Cristales rotos: te pueden morder' : (P.frenos || 0) < ZOM.AJ.coches.piezas.frenosAviso ? 'Frenos gastados' : '');
// el panel del volante (en lugar del arma)
function pintaVolante(e) {
  const p = el('h-coche'), c = e.jugador.conduce && ZOM.cocheDe(e, e.jugador.conduce);
  p.hidden = !c; el('h-arma').hidden = !!c; if (!c) return;
  const P = ZOM.piezas(ZOM.AJ, c);
  p.innerHTML = '<span class="lab">' + esc(tr('AL VOLANTE')) + ' · ' + esc(tr('F BAJAR')) + '</span><b>' + Math.round(Math.abs(c.v) * 3.6) + ' km/h</b>' +
    barraHud('GASOLINA', c.gas * 100, '#e8c040', c.gas <= 0 ? 'Sin gasolina' : '') + barraHud('MOTOR', P.motor || 0, '#ff8a3a', avisoPiezas(P)) +
    barraHud('BATERÍA', P.bateria || 0, '#58c8ff', c.faros ? 'Faros encendidos (L)' : 'L: faros');
}

;
// Fans of Zombies · LAS ESTACIONES EN PANTALLA (pantalla): cada estación cambia el color del suelo, la nieve de tejados, coches y montones
// (se tiñe de hierba, de hojas o de pizarra), lo que cae del cielo (nieve, lluvia, nada u hojas), las copas de los árboles (sin hojas en
// invierno, verdes en primavera y verano, naranjas en otoño), la niebla y la luz. Las reglas están en js/estaciones.js. ADR 076.
'use strict';
// lo que pinta cada estación (invierno = como está dibujado)
const ESTACION_VISTA = {
  invierno: { suelo: null, nieve: null, techo: null, cae: { color: 0xffffff, tam: 1.5, caida: 1, deriva: 1 }, hojas: null, niebla: 1, luz: 1 },
  primavera: { suelo: ['#789858', '#6a8a4a', '#8aa868', '#5a7a42', '#9a8a6a'], nieve: 0x7a9a5a, techo: 0x4a4e56, cae: { color: 0xa8c8e8, tam: 1, caida: 5, deriva: 0.3 }, hojas: 0x5a9a3a, niebla: 0.95, luz: 0.95 },
  verano: { suelo: ['#98a858', '#8a9848', '#aab868', '#7a8a40', '#b8a870'], nieve: 0x9aaa5a, techo: 0x4a4e56, cae: null, hojas: 0x4a8a2a, niebla: 1.25, luz: 1.12 },
  otono: { suelo: ['#9a7a42', '#8a6a3a', '#b88a4a', '#7a5a30', '#c89a4a'], nieve: 0x9a7240, techo: 0x5a4a3a, cae: { color: 0xd8782a, tam: 2.2, caida: 0.6, deriva: 0.6 }, hojas: 0xd8782a, niebla: 0.82, luz: 0.9 },
};
const ESTV = { actual: 'invierno', suelos: {}, sueloInvierno: null, hojas: null, nArboles: -1, verHojas: -1 };
// los colores de nieve que hay dibujados en las piezas (el último es la capa de los tejados)
const COLORES_NIEVE = [0xdfe6ee, 0xe6ecf2, 0xd6dee8, 0xeef2f6];
const TECHO_NIEVE = 3;

// cambiar de estación: suelo, nieve de las piezas, lo que cae y las copas
function aplicaEstacion(est) {
  ESTV.actual = est;
  const V = ESTACION_VISTA[est];
  ponSuelo(V);
  const salta = personajesEnEscena();
  for (const g of MOTOR.escena.children) if (!salta.has(g)) tine(g);
  MOTOR.nieveSi = !!V.cae;
  if (V.cae) { MOTOR.nieve.material.color.setHex(V.cae.color); MOTOR.tamCopo = V.cae.tam; MOTOR.caida = V.cae.caida; MOTOR.deriva = V.cae.deriva; }
  ESTV.verHojas = -1;
}
// en cada fotograma: si la partida ha cambiado de estación, se aplica; y las copas siguen a los árboles que haya
function vigilaEstacion(e) {
  const est = e ? ZOM.estacionDe(ZOM.AJ, e.min) : 'invierno';
  if (est !== ESTV.actual) aplicaEstacion(est);
  pintaHojas();
}
function personajesEnEscena() {
  const s = new Set();
  if (VISTA.jug) s.add(VISTA.jug.grupo);
  for (const v of VISTA.zombis.values()) s.add(v.mod.grupo);
  for (const v of RESCATES.vistas.values()) s.add(v.mod.grupo);
  return s;
}
function ponSuelo(V) {
  const m = MAPA.suelo.material;
  if (!ESTV.sueloInvierno) ESTV.sueloInvierno = m.map;
  m.map = V.suelo ? (ESTV.suelos[ESTV.actual] || (ESTV.suelos[ESTV.actual] = texturaSuelo(V.suelo))) : ESTV.sueloInvierno;
  m.needsUpdate = true;
}
function texturaSuelo(p) {
  const t = textura(32, 32, (g) => { g.fillStyle = p[0]; g.fillRect(0, 0, 32, 32); const r = semilla(5); for (let i = 0; i < 120; i++) { g.fillStyle = p[1 + (i % 4)]; g.fillRect(r() * 32 | 0, r() * 32 | 0, 1 + (r() * 2 | 0), 1); } });
  t.repeat.set(150, 150);
  return t;
}
// teñir la nieve de un grupo de piezas (los vértices de nieve se buscan una vez y se guardan en la geometría)
function tine(obj) {
  const V = ESTACION_VISTA[ESTV.actual];
  obj.traverse((m) => {
    const c = m.geometry && m.geometry.attributes && m.geometry.attributes.color;
    if (!c) return;
    const N = m.geometry.userData.nieve || (m.geometry.userData.nieve = buscaNieve(c.array));
    if (!N.idx.length) return;
    for (let k = 0; k < N.idx.length; k++) {
      const i = N.idx[k] * 3, hex = !V.nieve ? COLORES_NIEVE[N.que[k]] : N.que[k] === TECHO_NIEVE ? V.techo : V.nieve;
      c.array[i] = ((hex >> 16) & 255) / 255; c.array[i + 1] = ((hex >> 8) & 255) / 255; c.array[i + 2] = (hex & 255) / 255;
    }
    c.needsUpdate = true;
  });
}
function buscaNieve(a) {
  const rgb = COLORES_NIEVE.map((h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]), idx = [], que = [];
  for (let i = 0; i < a.length; i += 3) {
    for (let q = 0; q < rgb.length; q++) if (Math.abs(a[i] - rgb[q][0]) < 0.003 && Math.abs(a[i + 1] - rgb[q][1]) < 0.003 && Math.abs(a[i + 2] - rgb[q][2]) < 0.003) { idx.push(i / 3); que.push(q); break; }
  }
  return { idx: Int32Array.from(idx), que: Uint8Array.from(que) };
}
// las copas de los árboles: una malla repetida (una copa por árbol de MAPA.arboles); se rehace si cambian los árboles o la estación
function pintaHojas() {
  const V = ESTACION_VISTA[ESTV.actual], A = MAPA.arboles || [];
  if (ESTV.verHojas === TROZOS.version && ESTV.nArboles === A.length) return;
  ESTV.verHojas = TROZOS.version; ESTV.nArboles = A.length;
  if (ESTV.hojas) { MOTOR.escena.remove(ESTV.hojas); ESTV.hojas.geometry.dispose(); ESTV.hojas.material.dispose(); ESTV.hojas = null; }
  if (!V.hojas || !A.length) return;
  const malla = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.3, 0), new THREE.MeshLambertMaterial({ color: V.hojas }), A.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  A.forEach((t, i) => { p.set(t.x, 3.5 * t.s, t.z); s.setScalar(t.s * (1 + (i % 3) * 0.15)); q.setFromAxisAngle(p.clone().set(0, 1, 0), i); m.compose(p, q, s); malla.setMatrixAt(i, m); });
  malla.castShadow = true; ESTV.hojas = malla; MOTOR.escena.add(malla);
}
// la luz y la niebla de la estación (se aplican después de las del día)
function luzEstacion() {
  const V = ESTACION_VISTA[ESTV.actual];
  MOTOR.escena.fog.near *= V.niebla; MOTOR.escena.fog.far *= V.niebla; MOTOR.hemi.intensity *= V.luz;
}

;
// Fans of Zombies · LA ROPA EN EL PERSONAJE (pantalla, ADR 079): encima del modelo de tu animal se ponen cajas del color de cada prenda
// (gorro o casco en la cabeza, la chaqueta sobre el cuerpo, el pantalón y el calzado en cada pierna, que se mueven con ella) y la
// mochila de excursión o de mudanza a la espalda. Se rehace solo cuando cambia lo que llevas puesto.
'use strict';
const ROPA_VISTA = { firma: null, jug: null, piezas: [] };
// cada prenda: dónde va (cuerpo o piernas) y sus cajas [ancho, alto, fondo, x, y, z] (las del cuerpo, sobre el modelo sin escalar)
const CAJAS_ROPA = {
  cabeza: { gorro: [[0.66, 0.2, 0.56, 0, 1.9, 0.02], [0.14, 0.14, 0.14, 0, 2.06, 0.02, 0xe8e0d0]], casco: [[0.7, 0.56, 0.6, 0, 1.62, 0.02], [0.5, 0.16, 0.04, 0, 1.6, 0.33, 0x9ad8ff]] },
  cuerpo: [[0.72, 0.62, 0.54, 0, 0.93, 0.01], [0.24, 0.52, 0.26, -0.42, 0.95, 0.06], [0.24, 0.52, 0.26, 0.42, 0.95, 0.06]],
  piernas: [[0.27, 0.46, 0.29, 0, -0.25, 0]],
  pies: [[0.31, 0.18, 0.37, 0, -0.53, 0.04]],
};
const CAJAS_MOCHILA = { mochilaM: [0.6, 0.75, 0.36, 0, 1.0, -0.42, 0x5a7a3a], mochilaG: [0.74, 1.0, 0.5, 0, 1.2, -0.48, 0x9a4a2a] };

function pintaRopa(J) {
  const v = VISTA.jug;
  if (!v || !J.equipo) return;
  const firma = ['cabeza', 'cuerpo', 'piernas', 'pies'].map((h) => (J.equipo[h] ? J.equipo[h].id : '')).join(',') + '|' + J.equipo.mochila;
  if (firma === ROPA_VISTA.firma && v === ROPA_VISTA.jug) return;
  quitaRopa(); ROPA_VISTA.firma = firma; ROPA_VISTA.jug = v;
  const AJ = ZOM.AJ, E = J.equipo;
  if (E.cabeza) ponRopa(v.cuerpo, CAJAS_ROPA.cabeza[E.cabeza.id], AJ.ropa[E.cabeza.id].color);
  if (E.cuerpo) ponRopa(v.cuerpo, CAJAS_ROPA.cuerpo, AJ.ropa[E.cuerpo.id].color);
  for (const pierna of v.piernas) {
    if (E.piernas) ponRopa(pierna, CAJAS_ROPA.piernas, AJ.ropa[E.piernas.id].color);
    if (E.pies) ponRopa(pierna, CAJAS_ROPA.pies, AJ.ropa[E.pies.id].color);
  }
  const M = CAJAS_MOCHILA[E.mochila];
  if (M) ponRopa(v.cuerpo, [M], M[6]);
}
// unas cajas juntas en una malla, colgada de la pieza que toca (para que se mueva con ella)
function ponRopa(padre, cajas, color) {
  const o = new Obra();
  for (const [w, h, d, x, y, z, c] of cajas) o.caja(w, h, d, c || color, x, y, z);
  const m = o.hecha(); padre.add(m); ROPA_VISTA.piezas.push(m);
}
function quitaRopa() {
  for (const m of ROPA_VISTA.piezas) { if (m.parent) m.parent.remove(m); m.traverse((k) => { if (k.geometry) k.geometry.dispose(); }); }
  ROPA_VISTA.piezas.length = 0; ROPA_VISTA.firma = null;
}

;
// Fans of Zombies (copiado de Fans of Ratkov, ADR 068) · EL MAPA: el Distrito Microblizz, una ciudad nevada en ruinas de 160 x 120. Al norte, los bloques de viviendas, la torre
// de Microblizz con su explanada y el Despacho del Director; en el centro, la estatua derribada; al este, el control militar con el tanque;
// al oeste, el mercadillo; al sur, la carretera, los garajes, la policlínica, el parque y la playa de vías con contenedores de barco.
// Aquí se construye todo y están las preguntas de choque: ¿cabe aquí?, ¿hay algo entre estos dos puntos?
'use strict';
// (las salidas, el tren, las terminales y el tutorial de Ratkov no están: aquí no se sale del distrito)

function construyeMapa() {
  texturasMapa();
  const az = semilla(20261014), o = new Obra(), e = MOTOR.escena;
  MAPA.solidos = []; MAPA.arboles = []; MAPA.rejilla = new Map(); MAPA.contenedores = []; MAPA.fuegos = [];
  // ---- el suelo: nieve, carretera, explanadas pisadas ----
  const nieveTx = textura(32, 32, g => { g.fillStyle = '#cdd6e0'; g.fillRect(0, 0, 32, 32); const r = semilla(5); for (let i = 0; i < 120; i++) { g.fillStyle = ['#bcc6d2', '#dde4ec', '#b0bac6', '#a4aeb8'][i % 4]; g.fillRect(r() * 32 | 0, r() * 32 | 0, 1 + (r() * 2 | 0), 1); } });
    nieveTx.repeat.set(150, 150);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ map: nieveTx })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; e.add(suelo);   // Zombies: el suelo te sigue (el mundo no tiene borde, ADR 073)
  MAPA.suelo = suelo;
  const barroTx = textura(32, 16, g => { g.fillStyle = '#6a6460'; g.fillRect(0, 0, 32, 16); const r = semilla(9); for (let i = 0; i < 70; i++) { g.fillStyle = ['#57524f', '#7c7672', '#8e8a88', '#c8ccd2'][i % 4]; g.fillRect(r() * 32 | 0, r() * 16 | 0, 2, 1); } g.fillStyle = '#4a4542'; g.fillRect(0, 4, 32, 1); g.fillRect(0, 11, 32, 1); });
  const sucioTx = textura(32, 32, g => { g.fillStyle = '#9a968e'; g.fillRect(0, 0, 32, 32); const r = semilla(13); for (let i = 0; i < 110; i++) { g.fillStyle = ['#8a867e', '#b4b4b0', '#c8ced6', '#7a766e'][i % 4]; g.fillRect(r() * 32 | 0, r() * 32 | 0, 2, 1); } g.fillStyle = '#7e7a72'; g.fillRect(0, 0, 32, 1); g.fillRect(0, 0, 1, 32); });
  const suelos = new Obra();
  suelos.plano(170, 8, barroTx, 34, 1, 0, 0.02, 8, 0, true);                         // la carretera
  suelos.plano(8, 44, barroTx, 1, 9, -30, 0.021, -22, 0, true);                      // la avenida del oeste
  suelos.plano(30, 26, sucioTx, 8, 7, 0, 0.022, -38, 0, true);                       // la explanada de la torre
  suelos.plano(36, 26, sucioTx, 9, 7, 0, 0.022, -14, 0, true);                       // la plaza de la estatua
  suelos.plano(26, 18, sucioTx, 7, 5, -45, 0.022, -21, 0, true);                     // el mercadillo
  suelos.plano(28, 24, sucioTx, 7, 6, 48, 0.022, -19, 0, true);                      // el control militar
  suelos.plano(44, 30, sucioTx, 11, 8, 50, 0.022, 37, 0, true);                      // la playa de vías
  suelos.plano(8, 40, barroTx, 1, 8, 0, 0.021, 32, 0, true);                         // el camino del metro
  e.add(suelos.hecha(false));
  // vías del tren
  for (let i = 0; i < 2; i++) { const z = 30 + i * 12; o.caja(44, 0.12, 0.15, 0x5a4a3a, 50, 0.06, z - 0.7); o.caja(44, 0.12, 0.15, 0x5a4a3a, 50, 0.06, z + 0.7); for (let x = 29; x < 72; x += 1.2) o.caja(0.3, 0.06, 2, 0x4a3a2a, x, 0.03, z); }
  // bordillos y marcas
  o.caja(170, 0.3, 0.4, 0x8a8c90, 0, 0.15, 3.8); o.caja(170, 0.3, 0.4, 0x8a8c90, 0, 0.15, 12.2);
  for (let x = -80; x < 80; x += 5) o.caja(2.2, 0.03, 0.18, 0x8a8250, x, 0.03, 8);

  // ---- (Zombies: sin borde; alrededor del distrito el mundo sigue por trozos: js/trozos.js y js/trozos-mapa.js, ADR 073) ----
  for (let i = 0; i < 26; i++) arbolPelado(o, -78 + az() * 156, (az() < 0.5 ? -57 : 57) + (az() - 0.5) * 3, 1 + az() * 0.4, az);

  // ---- el norte: bloques, la torre, el despacho ----
  bloque(-76, -54, [8, 8, 7, 3, 0, 5, 8, 8, 6], 6, 0xb4ada2, az);
  torreMicroblizz(0, -53);
  bloque(36, -54, [9, 9, 9, 6, 2, 9, 9], 6, 0xa8a49c, az);
  bloque(60, -54, [4, 0, 5, 5, 3, 5], 6, 0xb0aaa0, az);
  const verja = despacho(o, 14, -46, 30, -34);
  // la explanada de la torre: sacos, una barricada de Seguridad y un fuego
  sacos(o, -8, -32, 5, 0.1); sacos(o, 8, -32, 5, -0.1); bidonFuego(o, 0, -30);
  cajaMilitar(o, -11, -42, 0.2); maquinaCafe(o, 11, -44); archivador(o, -6, -45.5);
  coche(o, -18, -40, 0x2a2a30, 0.4, true);

  // ---- el centro: la estatua y su plaza ----
  const grieta = estatua(o, -1, -20);
  contenedor('grieta', grieta.x + 1.6, grieta.z + 0.6, { brilla: true });
  for (const [x, z] of [[-13, -8], [13, -8], [-13, -22], [13, -22]]) farola(o, x, z);
  banco(o, -9, -4, 0); banco(o, 9, -4, 0); bidonFuego(o, -14, -14); bidonFuego(o, 14, -16);
  for (let i = 0; i < 26; i++) escombro(o, -16 + az() * 32, -26 + az() * 22, 0.3 + az() * 0.8, az);
  for (const [x, z] of [[-6, -4.5], [6, -5.5], [-20, -10], [20, -6]]) erizo(o, x, z, az() * 3);

  // ---- el oeste: el mercadillo y los bloques de la avenida ----
  bloqueGirado(-72, -46, [6, 6, 0, 5, 6, 6, 4], 6, 0xb8b0a6, az, 1);
  bloqueGirado(-72, -14, [5, 2, 5, 5], 6, 0xaca69c, az, 1);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) kiosco(o, -54 + i * 6, -28 + j * 9, [0x6a8a5a, 0x8a5a4a, 0x4a6a8a, 0x8a7a4a][(i + j) % 4], az);
  bidonFuego(o, -45, -21); cajasCarton(o, -38, -16, az); cajasCarton(o, -56, -14, az);
  alcantarilla(o, -64, -32); coche(o, -60, -24, 0x5a3a30, 1.4, true);
  for (const [x, z] of [[-34, -40], [-34, -30], [-34, -8]]) poste(o, x, z, (az() - 0.5) * 0.4);

  // ---- el este: el control militar ----
  tanque(o, 48, -18, -0.5);
  sacos(o, 38, -12, 6, 0); sacos(o, 58, -12, 5, 0.2); sacos(o, 38, -26, 4, 0.3); sacos(o, 60, -26, 5, -0.2);
  cajaMilitar(o, 44, -24, 0); cajaMilitar(o, 54, -22, 0.4); cajaMilitar(o, 50, -10, -0.2); bidonFuego(o, 44, -14);
  for (const [x, z] of [[34, -18], [36, -20], [62, -18], [64, -16]]) erizo(o, x, z, az() * 3);
  maritimo(o, 66, -36, 0x8a3a2a, 0.1, 0, true); maritimo(o, 66, -36, 0x2a5a7a, 0.15, 1); maritimo(o, 72, -30, 0x3a6a3a, 1.5, 0, true);
  bloqueGirado(78, -46, [3, 4, 0, 4], 5, 0xb0aaa0, az, -1);

  // ---- la carretera: coches, el trolebús y postes ----
  coche(o, -48, 9.4, 0x5a3a30, 0.2); coche(o, -40, 6.4, 0x3a3a3a, 2.6); coche(o, -18, 9.8, 0x6a6a5a, 0.05);
  coche(o, 22, 10, 0x4a5a4a, -0.35); coche(o, 34, 6.2, 0x6a2a2a, 2.9); coche(o, 58, 9.6, 0x3a4a6a, 0.3); coche(o, -64, 6.4, 0x7a7a6a, 3.0);
  trolebus(o, 6, 9.6, 0.12);
  for (let x = -70; x <= 70; x += 16) poste(o, x, 3, (az() - 0.5) * 0.5);

  // ---- el sur ----
  for (let i = 0; i < 6; i++) garaje(o, -74 + i * 5, 22, az);                        // garajes
  bidonFuego(o, -58, 30); cajasCarton(o, -66, 32, az); coche(o, -48, 34, 0x4a4a52, 1.2, true);
  policlinica(o, -24, 22);
  bidonFuego(o, -24, 30);
  for (let i = 0; i < 14; i++) arbolPelado(o, -10 + az() * 20, 20 + az() * 22, 1 + az() * 0.4, az);   // el parque
  banco(o, -6, 34, 0.2); banco(o, 6, 30, -0.3); bidonFuego(o, 5, 38);
  bocaMetro(o, 0, 53);
  // la playa de vías: contenedores de barco, cajas, un vagón
  const colores = [0x8a3a2a, 0x2a5a7a, 0x3a6a3a, 0xb07a20, 0x5a5a62, 0x6a2a5a];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = 32 + i * 8, z = 24 + j * 12 + (az() - 0.5) * 2, c = colores[(i * 2 + j) % colores.length]; maritimo(o, x, z, c, (az() - 0.5) * 0.1, 0, (i + j) % 2 === 0); if (az() < 0.4) maritimo(o, x, z, colores[(i + j + 3) % colores.length], 0.05, 1); }
  cajaMilitar(o, 70, 44, 0.3); cajasCarton(o, 40, 48, az); cajasCarton(o, 60, 50, az); bidonFuego(o, 52, 48);
  maquinaCafe(o, 30, 50);
  puenteRoto(o, 76, 8);
  // escombros sueltos por todas partes (no encima de los caminos)
  for (let i = 0; i < 70; i++) { const x = -76 + az() * 152, z = -56 + az() * 112; if (Math.abs(z - 8) < 5 || (Math.abs(x) < 20 && z > -30 && z < 0)) continue; escombro(o, x, z, 0.3 + az() * 1.0, az); }

  construyeBarrio(o, semilla(20261106));   // el barrio residencial con casas en las que se entra
  construyeSur(o, semilla(20261107));      // el polígono, la zona comercial y las afueras (js/barrios-sur.js)
  MAPA.grupo = o.hecha(); e.add(MAPA.grupo);
  creaFuegos();
  MAPA.verja = verja;
}

/* ---------- preguntas de choque ---------- */
function solidosCerca(x, z) { const C = MAPA.CEL; return MAPA.rejilla.get(Math.floor(x / C) + ',' + Math.floor(z / C)) || []; }
// ¿choca un círculo de radio r en (x, z) con algo sólido?
function choca(x, z, r) {
  const C = MAPA.CEL, vistos = new Set();
  for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) for (let j = Math.floor((z - r) / C); j <= Math.floor((z + r) / C); j++) {
    for (const s of MAPA.rejilla.get(i + ',' + j) || []) {
      if (vistos.has(s) || s.abierto) continue; vistos.add(s);
      const cx = Math.max(s.x0, Math.min(x, s.x1)), cz = Math.max(s.z0, Math.min(z, s.z1));
      if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return s;
    }
  }
  return null;
}
// mueve un círculo por (dx, dz) resbalando por las paredes. Devuelve si ha chocado
function mueve(e, dx, dz, r) {
  let golpe = false;
  if (!choca(e.x + dx, e.z, r)) e.x += dx; else golpe = true;
  if (!choca(e.x, e.z + dz, r)) e.z += dz; else golpe = true;
  return golpe;
}
// el primer sólido que corta el segmento de (x0, z0) a (x1, z1): { t (0 a 1), s, nx, nz } o null. bajo = false: los sacos y coches no cuentan
function corta(x0, z0, x1, z1, bajo = true) {
  const dx = x1 - x0, dz = z1 - z0, largo = Math.hypot(dx, dz) || 0.0001, pasos = Math.ceil(largo / 2) + 1, vistos = new Set();
  let mejor = null;
  for (let k = 0; k <= pasos; k++) {
    const x = x0 + dx * k / pasos, z = z0 + dz * k / pasos;
    for (const s of solidosCerca(x, z)) {
      if (vistos.has(s) || s.abierto || (!bajo && s.h < 1.3) || s.tipo === 'poste' && !bajo) continue; vistos.add(s);
      // corte del segmento con la caja (método de las placas)
      let t0 = 0, t1 = 1, nx = 0, nz = 0;
      const ejes = [[dx, x0, s.x0, s.x1, 'x'], [dz, z0, s.z0, s.z1, 'z']];
      let fuera = false;
      for (const [d, p, a, b, eje] of ejes) {
        if (Math.abs(d) < 1e-9) { if (p < a || p > b) { fuera = true; break; } continue; }
        let ta = (a - p) / d, tb = (b - p) / d, n = -1; if (ta > tb) { [ta, tb] = [tb, ta]; n = 1; }
        if (ta > t0) { t0 = ta; nx = eje === 'x' ? n : 0; nz = eje === 'z' ? n : 0; }
        t1 = Math.min(t1, tb); if (t0 > t1) { fuera = true; break; }
      }
      if (!fuera && (!mejor || t0 < mejor.t)) mejor = { t: t0, s, nx, nz };
    }
    if (mejor && mejor.t <= (k + 1) / pasos) break;
  }
  return mejor;
}
// ¿se ve el punto B desde A? (los sacos y los coches no tapan la vista)
const seVe = (x0, z0, x1, z1) => !corta(x0, z0, x1, z1, false);
// un sitio libre cerca de (x, z)
function libreCerca(x, z, r = 0.6) {
  for (let k = 0; k < 40; k++) { const a = k * 2.4, d = k * 0.35, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!choca(px, pz, r)) return { x: px, z: pz }; }
  return { x, z };
}
// las casillas (de 1 m) a las que se llega andando desde donde empiezas: se calcula al empezar cada incursión. Así ningún enemigo
// aparece ni pasea hacia un hueco cerrado (el despacho con la verja, el espacio entre dos edificios pegados…)
const ALCANCE = { set: null };
function calculaAlcance(x0, z0) {
  const ok = new Set(), cola = [[Math.round(x0), Math.round(z0)]], k = (i, j) => i + ',' + j;
  ok.add(k(cola[0][0], cola[0][1]));
  while (cola.length) {
    const [i, j] = cola.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + a, nj = j + b, kk = k(ni, nj);
      if (ok.has(kk) || ni < -210 || ni > 92 || nj < -64 || nj > 190 || choca(ni, nj, 0.45)) continue;
      ok.add(kk); cola.push([ni, nj]);
    }
  }
  ALCANCE.set = ok;
}
const alcanzable = (x, z) => !ALCANCE.set || ALCANCE.set.has(Math.round(x) + ',' + Math.round(z));
// como libreCerca, pero además en un sitio al que se puede llegar andando
function libreAlcanzable(x, z, r = 0.6) {
  for (let k = 0; k < 120; k++) { const a = k * 2.4, d = k * 0.3, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!choca(px, pz, r) && alcanzable(px, pz)) return { x: px, z: pz }; }
  return libreCerca(x, z, r);
}
// si algo se ha quedado metido en un sólido (el tren que llega y se para encima, por ejemplo), lo saca al sitio libre más cercano
function desatasca(e, r) {
  if (!choca(e.x, e.z, r * 0.8)) return false;
  const p = libreAlcanzable(e.x, e.z, r); e.x = p.x; e.z = p.z; return true;
}
// lo cerca que está el fuego más cercano
function fuegoCerca(x, z) { let d = 99; for (const f of MAPA.fuegos) d = Math.min(d, lejos(x, z, f.x, f.z)); return d; }
// el suelo de nieve te sigue a saltos de 4 m (lo que mide una baldosa de su dibujo): así no hay borde. En la torre no se ve
function sigueSuelo(x, z, visible) { const S = MAPA.suelo; if (!S) return; S.visible = visible; S.position.x = Math.round(x / 4) * 4; S.position.z = Math.round(z / 4) * 4; }

;
// Fans of Zombies · AJUSTES DE LA CASA Y EL CUERPO (dominio): las cifras de las heridas (ADR 082) y de construir (ADR 084). Se carga antes
// que js/ajustes.js, que las mezcla en ZOM.AJ (así ese archivo no pasa de 25 KB).
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
ZOM.AJ_CASA = Object.freeze({
  // LAS HERIDAS (ADR 082, versión «menos dura»): dónde muerden (pesos), qué herida dejan, y de cada herida lo que sangra (vida por hora
  // sin vendar), las horas que tarda en curarse (sin sangrar y sin venda sucia), el riesgo de infección (se mira a la hora) y el dolor.
  // La venda se ensucia a las vendaSucia horas; el corte profundo vendado sangra vendaProfundo (hasta coserlo). Desinfectar en la primera
  // hora multiplica el riesgo por baja (por mordisco, el del mordisco). Ballena: fractura en un brazo o pierna; un choque a más de
  // fracturaChoque m/s rompe una pierna. piernas/brazos: lo que multiplican la velocidad y el golpe con herida, rotos o con tablilla
  cuerpo: {
    dondeMuerden: { brazoI: 3, brazoD: 3, piernaI: 2, piernaD: 2, torso: 2.5, cabeza: 1 }, queHerida: { aranazo: 5, corte: 3, mordisco: 2 }, profundo: 0.25, paraMax: 0.7,
    heridas: {
      aranazo: { n: 'ARAÑAZO', sangra: 1, cura: 6, infecta: 0.07, dolor: 5, paraSolo: 2 },   // deja de sangrar solo a las 2 h
      corte: { n: 'CORTE', sangra: 2.5, cura: 12, infecta: 0.25, dolor: 12 },
      profundo: { n: 'CORTE PROFUNDO', sangra: 5, cura: 24, infecta: 0.25, dolor: 20 },
      mordisco: { n: 'MORDISCO', sangra: 2, cura: 12, infecta: 0.9, dolor: 18 },
      fractura: { n: 'FRACTURA', sangra: 0, cura: 36, infecta: 0, dolor: 30 },
    },
    vendaSucia: 16, vendaProfundo: 0.5, vendaVida: 10, desinfecta: { hora: 1, baja: 0.3, mordisco: 0.85 }, fracturaBallena: 0.25, fracturaChoque: 14, analgesico: 4,
    piernas: { herida: 0.9, rota: 0.6, tablilla: 0.85 }, brazos: { herida: 0.85, rota: 0.5, tablilla: 0.75 }, temblor: 1,
  },
  // CONSTRUIR (ADR 084): cada obra pide un nivel de carpintería, material (con), segundos (tiempo), y si hace falta la mesa de trabajo
  // cerca (mesa) o el martillo (martillo: false = no). muro = los fans la rompen (vida); guarda = casillas que caben; w, d, alto = tamaño.
  // alcance = a cuántos metros de ti se puede poner; camaCerca y mesaCerca, a cuántos metros cuentan; luzAtrae = metros a los que una
  // lámpara encendida de noche atrae a los fans; sueloDuro = lo que recuperas de sueño durmiendo sin cama
  construir: {
    obras: {
      valla: { n: 'VALLA DE MADERA', nivel: 0, con: [['tablas', 1], ['clavos', 2]], tiempo: 2, muro: true, vida: 90, w: 1, d: 0.2, alto: 1.0 },
      caja: { n: 'CAJA', nivel: 0, con: [['tablas', 2], ['clavos', 2]], tiempo: 2.5, guarda: 16, w: 0.9, d: 0.7, alto: 0.7 },
      mesa: { n: 'MESA DE TRABAJO', nivel: 1, con: [['tablas', 4], ['clavos', 4]], tiempo: 3.5, w: 1.4, d: 0.8, alto: 0.9 },
      lampara: { n: 'LÁMPARA', nivel: 0, con: [['lampara', 1]], tiempo: 1, martillo: false, w: 0.4, d: 0.4, alto: 1.5 },
      muro: { n: 'MURO DE MADERA', nivel: 2, con: [['tablas', 3], ['clavos', 4]], tiempo: 4, muro: true, vida: 240, w: 1, d: 0.25, alto: 2.4 },
      cama: { n: 'CAMA', nivel: 2, con: [['tablas', 3], ['clavos', 3], ['tela', 3]], tiempo: 4, mesa: true, w: 1.1, d: 2, alto: 0.6 },
      armario: { n: 'ARMARIO', nivel: 3, con: [['tablas', 4], ['clavos', 4]], tiempo: 4, mesa: true, guarda: 32, w: 1.2, d: 0.6, alto: 1.8 },
    },
    alcance: 2.6, camaCerca: 2.2, mesaCerca: 3, luzAtrae: 22, sueloDuro: 0.7,
  },
});

;
// Fans of Zombies · AJUSTES (dominio): todas las cifras del juego en un sitio. El reloj (1 segundo real = 2 minutos del juego), las
// necesidades, los ruidos, las armas, los animales, los fans zombificados, los parches de Microblizz y las dificultades. Las heridas y
// construir están en js/ajustes-casa.js (se carga antes y se mezcla aquí).
// Nada de pantalla aquí: lo leen las reglas (js/partida.js y compañía) y los tests.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
ZOM.AJ = Object.freeze({
  ...ZOM.AJ_CASA,                                          // las heridas, construir y la casa (js/ajustes-casa.js)
  version: '0.14.2',
  reloj: { minPorSeg: 2, minDormido: 40, empieza: 8 * 60, amanece: 7 * 60, anochece: 20 * 60 },
  // cuánto baja cada necesidad por hora del juego (sobre 100), lo que quita la vida si llega a 0 y los avisos
  necesidades: { hambre: 2.6, sed: 4.0, sueno: 3.2, recuperaSueno: 14, vidaSiVacia: 6, aviso: 35, infeccion: 3, curaSola: 0.6 },
  jugador: { vida: 100, radio: 0.5, vel: 4.2, corre: 6.6, agacha: 2.2, pasoHuella: 0.9, huellas: 60, vidaHuella: 240 },
  // radio del ruido (en metros) de cada cosa que haces
  ruido: { andar: 4, correr: 10, abrirLata: 5, registrar: 4, golpe: 3, escopeta: 30, pistola: 18, grito: 18, alarma: 34, puerta: 2, martillo: 12, dura: 1.2, duraAlarma: 25 },
  // puertas y ventanas: su vida, el ruido al romperse; las barricadas (hasta 3 tablas, cada una con su vida, 2 clavos y 2 s);
  // busca = metros a los que un fan que choca encuentra un hueco; alcance y cadencia de sus golpes al hueco
  huecos: { puerta: { vida: 120, ruidoRotura: 14 }, ventana: { vida: 12, ruidoRotura: 16 }, barricada: { max: 3, vidaTabla: 60, clavos: 2, tiempo: 2 }, busca: 7, alcance: 1.5, cadencia: 1.0 },
  // aguante (sobre 100): lo que cuesta cada cosa y lo que se recupera por segundo; a 0 estás agotado hasta llegar a «salir»
  aguante: { max: 100, correr: 16, recupera: 8, salir: 30, agotado: { dano: 0.6, cadencia: 1.6 } },
  // retroceso = metros que sale despedido el zombi; aturde = segundos sin moverse ni morder
  // dur = cuántos golpes (o disparos) aguanta antes de romperse; uno = solo da al más cercano; espalda = por la espalda de un fan que
  // no te ha visto, lo tumba de un golpe. El orden es el de las teclas 1 a 6
  armas: {
    escopeta: { n: 'ESCOPETA', alcance: 10, cono: 0.5, dano: 70, cadencia: 0.95, ruido: 'escopeta', municion: 'cartuchos', aguante: 0, retroceso: 1.4, aturde: 0.5, dur: 60 },
    pistola: { n: 'PISTOLA', alcance: 12, cono: 0.35, dano: 45, cadencia: 0.4, ruido: 'pistola', municion: 'balas', aguante: 0, retroceso: 0.6, aturde: 0.3, dur: 80, uno: true },
    palanca: { n: 'PALANCA', alcance: 1.9, cono: 1.2, dano: 34, cadencia: 0.55, ruido: 'golpe', municion: null, aguante: 10, retroceso: 0.8, aturde: 0.6, dur: 80 },
    bate: { n: 'BATE', alcance: 2.1, cono: 1.2, dano: 30, cadencia: 0.6, ruido: 'golpe', municion: null, aguante: 9, retroceso: 1.3, aturde: 0.9, dur: 40 },
    hacha: { n: 'HACHA', alcance: 1.9, cono: 0.9, dano: 58, cadencia: 0.85, ruido: 'golpe', municion: null, aguante: 15, retroceso: 0.5, aturde: 0.4, dur: 30 },
    cuchillo: { n: 'CUCHILLO', alcance: 1.3, cono: 0.8, dano: 22, cadencia: 0.35, ruido: 'golpe', municion: null, aguante: 5, retroceso: 0.2, aturde: 0.2, dur: 50, uno: true, espalda: true },
  },
  // el empujón (botón derecho o R): no hace daño ni ruido, aparta y tumba un rato a los que tienes delante
  empujon: { alcance: 1.7, cono: 1.1, retroceso: 1.8, derriba: 1.6, cadencia: 0.6, aguante: 14, ruido: 1.5 },
  // las cosas: su nombre, su forma en la mochila Tetris (X = casilla), cuántas se apilan (max) y lo que hacen al usarlas (usa)
  objetos: {
    verdura: { n: 'VERDURA', forma: ['X'], usa: { hambre: 18, sed: 4 } },
    gasolina: { n: 'BIDÓN DE GASOLINA', forma: ['XX', 'XX'] },
    escopeta: { n: 'ESCOPETA', forma: ['XXXX', '.X..'], arma: true },
    palanca: { n: 'PALANCA', forma: ['XXX'], arma: true },
    pistola: { n: 'PISTOLA', forma: ['XX', 'X.'], arma: true },
    bate: { n: 'BATE', forma: ['XXX'], arma: true },
    hacha: { n: 'HACHA', forma: ['XX', '.X', '.X'], arma: true },
    cuchillo: { n: 'CUCHILLO', forma: ['XX'], arma: true },
    balas: { n: 'BALAS', forma: ['X'], max: 30 },
    judias: { n: 'JUDÍAS', forma: ['X'], usa: { hambre: 35, ruido: 'abrirLata' } },
    chocolatina: { n: 'CHOCOLATINA', forma: ['X'], max: 2, usa: { hambre: 15 } },
    agua: { n: 'AGUA', forma: ['X', 'X'], usa: { sed: 45 }, deja: 'botella' },
    botella: { n: 'BOTELLA VACÍA', forma: ['X', 'X'] },
    refresco: { n: 'REFRESCO', forma: ['X'], usa: { sed: 20, sueno: 10 } },
    venda: { n: 'VENDA', forma: ['X'], max: 3, cura: 'vendar' },   // las curas (cura) se ponen en una herida: js/heridas.js
    desinfectante: { n: 'DESINFECTANTE', forma: ['X', 'X'], max: 3, cura: 'desinfectar' },
    aguja: { n: 'AGUJA E HILO', forma: ['X'], max: 4, cura: 'puntos' },
    tablilla: { n: 'TABLILLA', forma: ['X', 'X', 'X'], cura: 'tablilla' },
    analgesico: { n: 'ANALGÉSICOS', forma: ['X'], max: 6, usa: { analgesico: true } },
    antibiotico: { n: 'ANTIBIÓTICOS', forma: ['X'], max: 3, usa: { infeccion: -40 } },
    // las piezas de coche (pieza = tienen estado, en «dur»; js/coches-piezas.js)
    llaveInglesa: { n: 'LLAVE INGLESA', forma: ['X', 'X'] },
    rueda: { n: 'RUEDA', forma: ['XX', 'XX'], pieza: true },
    bateria: { n: 'BATERÍA', forma: ['XX'], pieza: true },
    frenos: { n: 'PASTILLAS DE FRENO', forma: ['X'], pieza: true },
    parabrisas: { n: 'PARABRISAS', forma: ['XXX', 'XXX'], pieza: true },
    piezasMotor: { n: 'PIEZAS DE MOTOR', forma: ['X'], max: 4 },
    cartuchos: { n: 'CARTUCHOS', forma: ['X'], max: 12 },
    tablas: { n: 'TABLAS', forma: ['XXX'], max: 3 },
    clavos: { n: 'CLAVOS', forma: ['X'], max: 20 },
    martillo: { n: 'MARTILLO', forma: ['XX', 'X.'] },
    lampara: { n: 'LÁMPARA', forma: ['X', 'X'] },          // se pone con CONSTRUIR (js/construir.js)
    tela: { n: 'TELA', forma: ['X'], max: 4 },
    carne: { n: 'CARNE CRUDA', forma: ['X'], usa: { hambre: 20, vida: -10, sed: -15, mal: true } },
    podrida: { n: 'CARNE PODRIDA', forma: ['X'], usa: { hambre: 5, vida: -25, mal: true } },
    filete: { n: 'FILETE', forma: ['X'], usa: { hambre: 50 }, cocinado: true },
    guiso: { n: 'GUISO', forma: ['X'], usa: { hambre: 45, sed: 20 }, cocinado: true },
    // la ropa (AJ.ropa dice qué hace cada prenda) y las mochilas (AJ.mochilas): se ponen con clic derecho
    gorro: { n: 'GORRO DE LANA', forma: ['X'] },
    casco: { n: 'CASCO DE MOTO', forma: ['XX', 'XX'] },
    abrigo: { n: 'ABRIGO', forma: ['XX', 'XX'] },
    cuero: { n: 'CHAQUETA DE CUERO', forma: ['XX', 'XX'] },
    chubasquero: { n: 'CHUBASQUERO', forma: ['XX', 'X.'] },
    vaqueros: { n: 'VAQUEROS', forma: ['X', 'X'] },
    chandal: { n: 'PANTALÓN DE CHÁNDAL', forma: ['X', 'X'] },
    botasNieve: { n: 'BOTAS DE NIEVE', forma: ['XX'] },
    zapatillas: { n: 'ZAPATILLAS', forma: ['XX'] },
    botasGoma: { n: 'BOTAS DE GOMA', forma: ['XX'] },
    mochilaP: { n: 'MOCHILA PEQUEÑA', forma: ['XX', 'XX'] },
    mochilaM: { n: 'MOCHILA DE EXCURSIÓN', forma: ['XX', 'XX', 'XX'] },
    mochilaG: { n: 'MOCHILA DE MUDANZA', forma: ['XXX', 'XXX', 'XXX'] },
  },
  // la ropa (ADR 079): en qué hueco va, cuánto aguanta (cada mordisco le quita «gastaMordisco» a todo lo que llevas puesto) y lo que hace.
  // frio = parte del hambre extra del invierno que te quita (sumado, hasta 1); calor = sed extra en verano; dano = menos daño de los
  // mordiscos en la parte que tapa; para = probabilidad de que un mordisco ahí no deje herida; infeccion = menos riesgo de infección ahí; lluvia = tus ruidos se oyen menos cuando llueve; huellas = menos huellas;
  // pasos = pasos más silenciosos; correr = correr gasta menos aguante; barro = en primavera correr no cansa más
  ropa: {
    gorro: { hueco: 'cabeza', dur: 60, frio: 0.4, para: 0.1, color: 0xc8282e },
    casco: { hueco: 'cabeza', dur: 90, dano: 0.15, para: 0.5, color: 0x2a2e36 },
    abrigo: { hueco: 'cuerpo', dur: 70, frio: 0.7, calor: 0.25, para: 0.3, color: 0x6a5a3a },
    cuero: { hueco: 'cuerpo', dur: 90, infeccion: 0.4, dano: 0.1, para: 0.5, color: 0x3a2418 },
    chubasquero: { hueco: 'cuerpo', dur: 50, lluvia: 0.2, para: 0.1, color: 0xe8c020 },
    vaqueros: { hueco: 'piernas', dur: 70, dano: 0.1, para: 0.3, color: 0x2a4a7a },
    chandal: { hueco: 'piernas', dur: 50, correr: 0.25, para: 0.1, color: 0x3a3e48 },
    botasNieve: { hueco: 'pies', dur: 70, huellas: 0.5, color: 0x5a3a24 },
    zapatillas: { hueco: 'pies', dur: 50, pasos: 0.25, color: 0xe8e8e8 },
    botasGoma: { hueco: 'pies', dur: 80, barro: true, color: 0x2a6a3a },
  },
  vestir: { huecos: ['cabeza', 'cuerpo', 'piernas', 'pies'], gastaMordisco: 6, coser: 30, danoMax: 0.6 },
  // las mochilas (como en Ratkov): su rejilla y si pesa (vel multiplica lo que andas). Además siempre llevas la riñonera (2 x 2) y
  // tres bolsillos (cada uno, una cosa de una casilla). JunkCoon lleva una fila más en la mochila
  mochilas: { mochilaP: { w: 4, h: 4 }, mochilaM: { w: 5, h: 5 }, mochilaG: { w: 6, h: 7, vel: 0.9 } },
  mochilaInicio: 'mochilaP', rinonera: { w: 2, h: 2 }, bolsillos: { w: 3, h: 1 },
  // las estaciones (ADR 076): días que dura cada una, el orden (empieza en invierno) y lo que cambia en cada una: amanecer y anochecer
  // (minutos), hambre y sed (multiplican), huellas en la nieve, ruido (lo tapa la lluvia), pasos (las hojas crujen), lo que ven y corren
  // los fans, la probabilidad de que la carne salga podrida y el barro (correr cansa más sin botas de goma)
  estaciones: { dias: 7, orden: ['invierno', 'primavera', 'verano', 'otono'],
    invierno: { n: 'INVIERNO', amanece: 7 * 60 + 30, anochece: 18 * 60 + 30, hambre: 1.25, sed: 1, huellas: true, ruido: 1, pasos: 1, vistaFans: 1, velFans: 0.9, pudre: 0 },
    primavera: { n: 'PRIMAVERA', amanece: 7 * 60, anochece: 20 * 60, hambre: 1, sed: 1, huellas: false, ruido: 0.75, pasos: 1, vistaFans: 0.9, velFans: 1, pudre: 0.1, barro: 1.15 },
    verano: { n: 'VERANO', amanece: 6 * 60, anochece: 21 * 60 + 30, hambre: 0.9, sed: 1.5, huellas: false, ruido: 1, pasos: 1, vistaFans: 1.1, velFans: 1.15, pudre: 0.4 },
    otono: { n: 'OTOÑO', amanece: 7 * 60 + 30, anochece: 19 * 60, hambre: 1, sed: 1, huellas: false, ruido: 1, pasos: 1.3, vistaFans: 0.7, velFans: 1, pudre: 0.1 } },
  // los coches (ADR 075): velocidades en m/s (máxima ~65 km/h), giro en rad/s, gasolina de 0 a 1 (consumo por metro), daño de 0 a 100,
  // atropello = daño por m/s, la llave (en la guantera o en una casa cercana) y el ruido del motor
  coches: { radio: 1.2, alcance: 3, acelera: 9, frena: 14, roce: 0.5, maxima: 18, atras: 5, giro: 2.2, consumo: 0.0006, bidon: 0.5,
    gasInicial: 0.35, danoChoque: 1.6, atropellaDesde: 3, atropello: 9, ruido: 18, ruidoVel: 1.2,
    llaveGuantera: 0.45, llaveEnCasa: { armario: 0.15, cocina: 0.15, nevera: 0.05, taquilla: 0.3 }, llaveRadio: 90, maletero: 24,
    // las piezas (ADR 083): cuánto salen gastadas, lo que corre con el motor a 0 (motorMin) y con una rueda pinchada, lo que frena con
    // los frenos a 0, lo que gasta arrancar, por debajo de qué motor falla al arrancar (y cuánto), con qué cristales te muerden, a qué
    // velocidad (m/s) se va «despacio», la batería que carga conducir y gastan los faros (por hora), lo que se gasta una pieza al
    // quitarla, cada cuánto motor sale una pieza de motor, lo que arregla una, y el alcance y el ángulo de los faros
    piezas: { desgasteInicial: 60, pinchada: 0.6, motorMin: 0.4, frenosMin: 0.3, arranque: 3, motorFalla: 30, fallaArranque: 0.5, cristalRoto: 30, frenosAviso: 30, despacio: 3, carga: 20, farosGasta: 28,
      gastaQuitar: 15, porPieza: 25, repara: 20, farosAlcance: 22, farosCono: 0.5 } },
  // los supervivientes (ADR 074): la probabilidad de que un trozo tenga a alguien atrapado, los fans de guardia, su oficio por animal y lo
  // de cada oficio (daño y curas por segundo; la cocina, a partir de qué hora y qué deja; el vigía, a qué distancia y cada cuántos minutos)
  rescates: { prob: 0.08, guardia: 4, vida: 100, alcance: 2.2, danoFans: 6,
    oficios: { bunny: 'vigia', fox: 'vigia', squirrel: 'carpintera', junkcoon: 'cocinera', meercat: 'medica' },
    vigia: { radio: 20, cada: 90, dano: 30 }, cocina: { hora: 8 * 60, deja: [['guiso', 1], ['agua', 1]], tope: 4 }, medica: { vida: 1.5, infeccion: 0.6 } },
  // el mundo por trozos (ADR 073): alrededor del distrito hecho a mano (centro) se generan trozos de 64 m. ox/oz alinean las calles de
  // los trozos con la carretera de Ratkov (z = 8) y la calle del barrio (x = -146). tipos: lo que sale (por bloques de 2 x 2 trozos);
  // fans: los que hay en cada trozo la primera vez; carga: cuántos trozos alrededor de ti se dibujan (1 = 3 x 3)
  trozos: { lado: 64, ox: -178, oz: -24, centro: { x0: -208, x1: 82, z0: -62, z1: 188 }, carga: 1, descarga: 2, lejosDeTi: 18,
    tipos: { barrio: 4, bosque: 3, granja: 2, poligono: 2, comercial: 1.5 },
    fans: { barrio: 9, comercial: 8, poligono: 6, granja: 4, bosque: 3 },
    reparto: { poligono: { fan: 6, bot: 5, troll: 1, ballena: 0.5 }, bosque: { fan: 6, speedrunner: 4, streamer: 1 }, granja: { fan: 8, speedrunner: 2, ballena: 1 } } },
  // las habilidades: los umbrales de experiencia de cada nivel (0 a 10), lo que da cada acción y lo que mejora cada nivel
  habilidades: {
    niveles: [0, 10, 25, 45, 70, 100, 140, 190, 250, 320, 400],
    xp: { golpe: 1, disparo: 1, paso: 0.25, despide: 4, tabla: 4, desmonta: 3, fuego: 5, pieza: 3, repara: 4, obra: 6 },
    efecto: { pelea: { dano: 0.05, aguante: 0.04 }, disparo: { dano: 0.05 }, sigilo: { ruido: 0.05, vista: 0.04 }, carpinteria: { tiempo: 0.06 }, cocina: { nutre: 0.08 }, mecanica: { cuida: 0.08, arregla: 0.1 } },
  },
  // lo que sale al registrar (peso de cada cosa), cuántas cosas como mucho y cuántos cartuchos trae cada hallazgo.
  // porTipo: lo que hay en cada clase de sitio (lo demás usa «cosas»). En la nevera, tras el corte de luz, la carne sale podrida
  botin: { cosas: { desinfectante: 0.3, analgesico: 0.4, gorro: 0.3, zapatillas: 0.2, vaqueros: 0.2, botasNieve: 0.2, mochilaM: 0.1, judias: 4, chocolatina: 3, agua: 3, refresco: 2, venda: 2, cartuchos: 3, tablas: 3, clavos: 3, martillo: 0.5, tela: 2, botella: 1, balas: 1.2, pistola: 0.3, bate: 0.6, hacha: 0.3, cuchillo: 0.5, nada: 3 }, maximo: 3, cartuchos: 4, clavos: 4, balas: 8, tiempo: 1.4,
    porTipo: {
      nevera: { carne: 5, agua: 3, refresco: 2, judias: 1, nada: 2 },
      armario: { lampara: 0.3, aguja: 0.5, gorro: 0.6, abrigo: 0.5, vaqueros: 0.6, chandal: 0.5, zapatillas: 0.4, chubasquero: 0.3, cuero: 0.15, mochilaM: 0.15, tela: 5, venda: 1, clavos: 2, tablas: 1, cartuchos: 1, bate: 0.6, balas: 0.5, nada: 2 },
      cocina: { judias: 4, chocolatina: 2, botella: 3, agua: 1, cuchillo: 1.2, nada: 2 },
      basura: { tela: 1, botella: 3, chocolatina: 1, nada: 5 },
      fuego: {},
      estanteria: { piezasMotor: 0.6, bateria: 0.3, mochilaG: 0.2, botasGoma: 0.2, gasolina: 0.6, tablas: 3, clavos: 3, martillo: 1, palanca: 0.6, hacha: 0.5, tela: 1, nada: 2 },
      super: { lampara: 0.5, analgesico: 1, desinfectante: 1, gorro: 0.4, zapatillas: 0.3, judias: 5, chocolatina: 4, agua: 4, refresco: 3, botella: 1, nada: 2 },
      gasolinera: { chubasquero: 0.3, chocolatina: 4, refresco: 4, agua: 2, gasolina: 3, nada: 2 },
      ferreteria: { lampara: 0.6, llaveInglesa: 1.5, frenos: 0.6, piezasMotor: 0.5, botasGoma: 0.6, chubasquero: 0.5, gasolina: 1, tablas: 4, clavos: 4, martillo: 1.5, hacha: 1, palanca: 0.8, cuchillo: 0.5, nada: 1 },
      farmacia: { desinfectante: 3, aguja: 2, analgesico: 3, antibiotico: 0.6, venda: 6, tela: 2, nada: 2 },
      armeria: { balas: 4, cartuchos: 3, pistola: 1.2, escopeta: 0.4, nada: 1 },
      taquilla: { llaveInglesa: 0.2, analgesico: 0.5, chandal: 0.6, zapatillas: 0.6, mochilaM: 0.3, casco: 0.2, balas: 2, venda: 1, chocolatina: 1, cuchillo: 0.5, nada: 3 },
      pupitre: { mochilaP: 0.4, mochilaM: 0.2, gorro: 0.3, chocolatina: 3, refresco: 2, tela: 1, nada: 4 },
      escritorio: { analgesico: 0.5, chocolatina: 2, refresco: 2, balas: 0.6, cuchillo: 0.3, tela: 1, venda: 0.5, nada: 3 },
      cajaFuerte: { antibiotico: 1, mochilaG: 0.4, balas: 4, cartuchos: 4, pistola: 1, venda: 3, escopeta: 0.5, hacha: 0.5, nada: 0.5 },
      maletin: { antibiotico: 1, cuero: 0.5, balas: 3, cartuchos: 3, escopeta: 1, pistola: 1, hacha: 1, venda: 2, chocolatina: 1 },
      maquina: { chocolatina: 3, refresco: 3, nada: 2 },
      maletero: { gasolina: 1.5, rueda: 0.6, llaveInglesa: 0.5, bateria: 0.2, tablas: 1, tela: 1, agua: 1, cartuchos: 0.5, nada: 2 },
      coche: { llaveInglesa: 0.3, casco: 0.2, cuero: 0.15, mochilaM: 0.2, gasolina: 1, chocolatina: 1, refresco: 1, agua: 1, cartuchos: 0.5, nada: 2 },
      huerto_invierno: { nada: 1 }, huerto_primavera: { verdura: 4, nada: 2 }, huerto_verano: { verdura: 5, agua: 1, nada: 1 }, huerto_otono: { verdura: 2, carne: 1.5, nada: 3 },
      granero: { botasGoma: 0.6, botasNieve: 0.4, mochilaG: 0.3, gasolina: 1, tela: 2, hacha: 0.8, tablas: 2, clavos: 2, judias: 2, nada: 2 },
    } },
  // fabricar: con qué y dónde (null = en cualquier sitio; 'fuego' = junto a un bidón con fuego o en la cocina de una casa con luz)
  recetas: [
    { id: 'venda', sale: ['venda', 1], con: [['tela', 2]], donde: null },
    { id: 'gorro', sale: ['gorro', 1], con: [['tela', 2]], donde: null },
    { id: 'tablilla', sale: ['tablilla', 1], con: [['tablas', 2], ['tela', 1]], donde: null },
    { id: 'filete', sale: ['filete', 1], con: [['carne', 1]], donde: 'fuego' },
    { id: 'guiso', sale: ['guiso', 1], con: [['judias', 1], ['agua', 1]], donde: 'fuego', deja: ['botella', 1] },
  ],
  // desmontar muebles con palanca o martillo: tarda, suena y deja tablas y clavos en el sitio
  desmontar: { tipos: { armario: [2, 4], archivador: [1, 6], caja: [1, 2], militar: [1, 2], maquina: [0, 6], estanteria: [2, 4], pupitre: [1, 2], escritorio: [1, 3] }, tiempo: 3, ruido: 10 },
  grifo: { sed: 40 },
  // lo que ya has visto, para el mapa (M): casillas de 8 m sobre todo el distrito; ves lo que hay a «vista» metros
  explorado: { celda: 8, vista: 18 },
  mochilaInicial: [['escopeta', 1], ['palanca', 1], ['judias', 1], ['agua', 1], ['venda', 1], ['cartuchos', 6], ['martillo', 1], ['tablas', 2], ['clavos', 6]],
  // la ventaja de cada animal (ver docs/guia/juegos/zombies/README.md)
  animales: {
    bunny: { n: 'CrazyBunny', ventaja: 'Orejas de radar', vida: 120, oye: 22 },
    squirrel: { n: 'MadSquirrel', ventaja: 'Pies ligeros', vel: 1.15, huellas: 0.5 },
    fox: { n: 'SlyFox', ventaja: 'Sombra', ruido: 0.5 },
    junkcoon: { n: 'JunkCoon', ventaja: 'Saqueador', registra: 0.4, botinExtra: 1, mochilaExtra: 1 },
    meercat: { n: 'MeerCat', ventaja: 'Enfermera', infeccion: 0.5, venda: 1.5 },
  },
  // los fans zombificados: vida, velocidad, cuánto oyen (multiplica el radio del ruido), cuánto ven, el mordisco y lo suyo
  zombis: {
    fan: { vida: 60, vel: 1.3, persigue: 2.6, oido: 1, vista: 9, dano: 12, radio: 0.45 },
    streamer: { vida: 55, vel: 1.2, persigue: 2.4, oido: 1, vista: 11, dano: 10, radio: 0.45, grita: true },
    speedrunner: { vida: 45, vel: 1.6, persigue: 5.4, oido: 1.2, vista: 10, dano: 10, radio: 0.4, sprint: 3.5, descanso: 2.5 },
    ballena: { vida: 260, vel: 0.8, persigue: 1.6, oido: 0.8, vista: 8, dano: 22, radio: 0.85, botin: 3, pesado: true, fractura: true },   // fractura = puede romperte un brazo o una pierna
    bot: { vida: 60, vel: 1.3, persigue: 2.4, oido: 0.7, vista: 8, dano: 12, radio: 0.45, ruta: true },
    troll: { vida: 120, vel: 1.1, persigue: 2.2, oido: 1, vista: 9, dano: 20, radio: 0.6, rompe: 3 },
  // cómo de a menudo sale cada tipo al poblar el distrito (pesos)
  // EL CEO: el jefe de lo alto de la Torre de Microblizz. Llama a sus bots al bajar de vida y embiste de vez en cuando
    ceo: { vida: 1500, vel: 1.2, persigue: 2.3, oido: 1.5, vista: 16, dano: 28, radio: 1.0, pesado: true, jefe: true, rompe: 4 },
  },
  reparto: { fan: 10, streamer: 2, speedrunner: 2, ballena: 1, bot: 2, troll: 1 },
  // la Torre de Microblizz: 10 plantas de oficinas y la azotea (la 11) con el CEO. En cada planta, más fans (base + n * crece) y,
  // cuanto más arriba, más trolls, bots y ballenas (los ejecutivos). El jefe llama a «refuerzos» bots al bajar de cada umbral de vida
  // y embiste cada «cadaEmbiste» segundos durante «dura» a «vel» m/s
  torre: { plantas: 10, base: 4, crece: 1, reparto: { fan: 6, bot: 3, streamer: 1, speedrunner: 1, troll: 1, ballena: 0.6 }, arriba: { troll: 0.4, ballena: 0.25, bot: 0.3 },
    jefe: { escolta: 4, refuerzos: 6, umbrales: [0.7, 0.4, 0.15], cadaEmbiste: 6, dura: 0.7, vel: 9 } },
  ia: { mordisco: 1.1, alcanceMordisco: 1.05, olvida: 8, deambula: 6, duerme: 55, separa: 0.9, huella: 1.6, celda: 4 },
  mundo: { zombis: 120, oleada: 22, maxZombis: 320, poda: 180, podaDesde: 0.7, alarmaPorHora: 0.35, corte: [3, 6], corteAgua: [2, 5], vistaNoche: 0.6, despierta: 12 },
  // los parches de Microblizz: uno nuevo cada mañana desde el día 2
  parches: [
    { id: 'corren', n: 'Esta noche los fans corren.', velNoche: 1.6 },
    { id: 'oido', n: 'Mejora de audio: los fans oyen el doble.', oido: 2 },
    { id: 'hambre', n: 'Nuevo sistema de hambre: el doble de realista.', hambre: 2 },
    { id: 'mas', n: 'Evento de fin de semana: el doble de fans.', oleada: 2 },
    { id: 'lag', n: 'Hemos añadido lag para que sea más justo.', lag: true },
    { id: 'ninguno', n: 'Correcciones menores. No hemos corregido nada.' },
  ],
  dificultades: {
    turista: { n: 'TURISTA', zombis: 0.6, dano: 0.5, necesidades: 0.6 },
    superviviente: { n: 'SUPERVIVIENTE', zombis: 1, dano: 1, necesidades: 1 },
    caiste: { n: 'ASÍ ES COMO CAÍSTE', zombis: 1.4, dano: 1.4, necesidades: 1.25 },
  },
});

;
// Fans of Zombies · BASE (dominio): los resultados con nombre (ZOM.ok / ZOM.error), sortear con pesos usando el azar que te pasan,
// las distancias y la rejilla espacial (los zombis se buscan por casillas, no comparándolos todos con todos).
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  Z.ok = (valor) => Object.freeze({ ok: true, valor });
  Z.error = (codigo, datos) => Object.freeze({ ok: false, codigo, datos: datos || {} });
  Z.dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  Z.limita = (v, a, b) => Math.max(a, Math.min(b, v));
  // elige una clave de { clave: peso } con el azar (una función que da un número de 0 a 1)
  Z.sortea = function (pesos, azar) {
    const claves = Object.keys(pesos), total = claves.reduce((s, k) => s + pesos[k], 0);
    let r = azar() * total;
    for (const k of claves) { r -= pesos[k]; if (r < 0) return k; }
    return claves[claves.length - 1];
  };
  // la rejilla: casillas de tamaño celda con lo que hay en cada una
  Z.rejilla = function (cosas, celda) {
    const m = new Map();
    for (const c of cosas) { const k = Math.floor(c.x / celda) + ',' + Math.floor(c.z / celda); if (!m.has(k)) m.set(k, []); m.get(k).push(c); }
    return { m, celda };
  };
  // lo que hay en la casilla de (x, z) y en las ocho de alrededor
  Z.vecinos = function (rej, x, z) {
    const i0 = Math.floor(x / rej.celda), j0 = Math.floor(z / rej.celda), out = [];
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const l = rej.m.get(i + ',' + j); if (l) out.push(...l); }
    return out;
  };
})(ZOM);

;
// Fans of Zombies · LAS HABILIDADES (dominio): se mejora haciendo las cosas, como en Zomboid. Seis habilidades (pelea, disparo, sigilo,
// carpintería, cocina y mecánica) de nivel 0 a 10; cada acción da experiencia (AJ.habilidades.xp) y cada nivel mejora un poco lo suyo
// (AJ.habilidades.efecto). Se guardan en el jugador (J.hab) y se pierden al morir.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  Z.HABILIDADES = ['pelea', 'disparo', 'sigilo', 'carpinteria', 'cocina', 'mecanica'];
  const xpDe = (J, h) => (J.hab && J.hab[h]) || 0;
  // el nivel con tanta experiencia (el último umbral que se pasa)
  Z.nivelCon = (AJ, xp) => { const N = AJ.habilidades.niveles; let n = 0; while (n + 1 < N.length && xp >= N[n + 1]) n++; return n; };
  Z.nivel = (AJ, J, h) => Z.nivelCon(AJ, xpDe(J, h));
  // cuánto le falta al nivel siguiente (0 a 1), para la barra
  Z.progreso = function (AJ, J, h) {
    const N = AJ.habilidades.niveles, n = Z.nivel(AJ, J, h);
    if (n + 1 >= N.length) return 1;
    return (xpDe(J, h) - N[n]) / (N[n + 1] - N[n]);
  };
  // el multiplicador de un efecto: «más» (daño, lo que alimenta) o «menos» (tiempo, ruido, aguante, lo que te ven)
  Z.mas = (AJ, J, h, campo) => 1 + Z.nivel(AJ, J, h) * AJ.habilidades.efecto[h][campo];
  Z.menos = (AJ, J, h, campo) => 1 - Z.nivel(AJ, J, h) * AJ.habilidades.efecto[h][campo];
  // ganar experiencia por una acción (AJ.habilidades.xp[accion]); al subir de nivel, un evento
  Z.ganaXp = function (AJ, e, h, accion, veces = 1) {
    const J = e.jugador, antes = Z.nivel(AJ, J, h);
    J.hab = J.hab || {};
    J.hab[h] = xpDe(J, h) + AJ.habilidades.xp[accion] * veces;
    const ahora = Z.nivel(AJ, J, h);
    if (ahora > antes) e.eventos.push({ tipo: 'subeNivel', hab: h, nivel: ahora });
    return ahora;
  };
})(ZOM);

;
// Fans of Zombies · RELOJ (dominio): la hora y el día, la noche, el parche de Microblizz de cada mañana, las alarmas de coche que
// saltan solas, las oleadas de fans que llegan al anochecer y el corte de luz. Lo que pasa se apunta en e.eventos para la pantalla.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  Z.diaDe = (min) => Math.floor(min / 1440) + 1;
  Z.horaDe = (min) => ((min % 1440) + 1440) % 1440;
  Z.esNoche = (AJ, min) => { const h = Z.horaDe(min); return h < Z.amanece(AJ, min) || h >= Z.anochece(AJ, min); };   // según la estación (js/estaciones.js)
  Z.textoHora = (min) => { const h = Z.horaDe(Math.floor(min)); return String(Math.floor(h / 60)).padStart(2, '0') + ':' + String(h % 60).padStart(2, '0'); };
  // ¿ha pasado la hora h (en minutos del día) entre antes y ahora?
  const cruza = (antes, ahora, h) => Math.floor((antes - h) / 1440) !== Math.floor((ahora - h) / 1440);
  Z.parcheDe = (AJ, e) => AJ.parches.find((p) => p.id === e.parche) || null;

  // avanza el reloj dt segundos reales (más rápido durmiendo) y lanza lo que toque
  Z.avanzaReloj = function (AJ, e, dt, mundo, azar) {
    const antes = e.min, ritmo = e.jugador.duerme ? AJ.reloj.minDormido : AJ.reloj.minPorSeg;
    e.min += dt * ritmo;
    const amanece = Z.amanece(AJ, e.min), anochece = Z.anochece(AJ, e.min);
    if (cruza(antes, e.min, amanece)) nuevoParche(AJ, e, azar);
    if (cruza(antes, e.min, anochece)) oleada(AJ, e, mundo, azar);
    if (!e.sinLuz && Z.diaDe(e.min) >= e.diaCorte && cruza(antes, e.min, anochece - 60)) { e.sinLuz = true; e.eventos.push({ tipo: 'corte' }); }
    if (!e.sinAgua && Z.diaDe(e.min) >= e.diaCorteAgua && cruza(antes, e.min, 12 * 60)) { e.sinAgua = true; e.eventos.push({ tipo: 'corteAgua' }); }
    const horas = (e.min - antes) / 60;
    if (azar() < AJ.mundo.alarmaPorHora * horas) alarma(AJ, e, mundo, azar);
    return horas;
  };
  function nuevoParche(AJ, e, azar) {
    if (Z.diaDe(e.min) < 2) return;
    const p = AJ.parches[Math.floor(azar() * AJ.parches.length)];
    e.parche = p.id; e.eventos.push({ tipo: 'parche', parche: p, dia: Z.diaDe(e.min) });
  }
  function oleada(AJ, e, mundo, azar) {
    const p = Z.parcheDe(AJ, e), n = Math.round(AJ.mundo.oleada * e.dif.zombis * ((p && p.oleada) || 1));
    let llegan = 0;
    for (let i = 0; i < n && Z.vivos(e).length < AJ.mundo.maxZombis; i++) { const s = mundo.aparicion(azar); Z.nuevoZombi(AJ, e, Z.sortea(AJ.reparto, azar), s.x, s.z, azar); llegan++; }
    if (llegan) e.eventos.push({ tipo: 'oleada', n: llegan });
  }
  function alarma(AJ, e, mundo, azar) {
    const s = mundo.alarma(azar);
    if (!s) return;
    Z.haceRuido(AJ, e, s.x, s.z, AJ.ruido.alarma, 'alarma', AJ.ruido.duraAlarma);
    e.eventos.push({ tipo: 'alarma', x: s.x, z: s.z });
  }
})(ZOM);

;
// Fans of Zombies · EL SUPERVIVIENTE (dominio): el animal que eliges y su ventaja, el hambre, la sed y el sueño que bajan con las
// horas, la infección de los mordiscos, usar lo de la mochila (js/mochila.js), dormir y morir (con su causa). Registrar y coger cosas
// está en js/registrar.js.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  Z.nuevoJugador = function (AJ, animal, x, z) {
    const A = AJ.animales[animal];
    if (!A) return Z.error('animalDesconocido', { animal });
    const vida = A.vida || AJ.jugador.vida;
    const J = { animal, A, x, z, a: 0, vida, max: vida, hambre: 85, sed: 85, sueno: 90, infeccion: 0, agacha: false, corre: false, duerme: false, aguante: AJ.aguante.max, agotado: false,
      arma: 'escopeta', tArma: 0, registra: null, andado: 0, ultimoGolpe: null, heridas: [], analgesico: 0, ...Z.nuevoEquipo(AJ, A) };   // la mochila, la riñonera, los bolsillos y la ropa (js/equipo.js)
    const grandes = AJ.mochilaInicial.slice().sort((a, b) => Z.formaDe(AJ, b[0]).c.length - Z.formaDe(AJ, a[0]).c.length);   // lo grande primero, para que quepa todo
    for (const [id, n] of grandes) Z.meterLleva(AJ, J, id, n);
    return Z.ok(J);
  };

  // las necesidades bajan con las horas; si alguna llega a 0, quita vida (y se apunta la causa por si mueres)
  Z.pasoNecesidades = function (AJ, e, horas) {
    const J = e.jugador, N = AJ.necesidades, p = Z.parcheDe(AJ, e), k = e.dif.necesidades * horas, E = Z.estacion(AJ, e.min);
    J.hambre = Math.max(0, J.hambre - N.hambre * k * ((p && p.hambre) || 1) * Z.hambreRopa(AJ, J, E));   // el frío y el calor, según la ropa (js/equipo.js)
    J.sed = Math.max(0, J.sed - N.sed * k * Z.sedRopa(AJ, J, E));
    J.sueno = J.duerme ? Math.min(100, J.sueno + N.recuperaSueno * horas * (J.enCama ? 1 : AJ.construir.sueloDuro)) : Math.max(0, J.sueno - N.sueno * k);
    for (const n of ['hambre', 'sed', 'sueno']) if (J[n] <= 0) Z.dana(e, N.vidaSiVacia * horas, n);
    if (J.infeccion > 0) { J.infeccion = Math.min(100, J.infeccion + N.infeccion * horas * (J.A.infeccion || 1)); Z.dana(e, J.infeccion / 100 * N.infeccion * horas * 2, 'infeccion'); }
    else if (J.hambre > 30 && J.sed > 30) J.vida = Math.min(J.max, J.vida + N.curaSola * horas);
  };
  // quitar vida; causa = 'mordisco' | 'hambre' | 'sed' | 'sueno' | 'infeccion' | 'sangra' (y quién, si fue un zombi)
  Z.dana = function (e, cuanto, causa, quien) {
    const J = e.jugador;
    if (e.muerto || cuanto <= 0) return;
    J.vida -= cuanto; J.ultimoGolpe = { causa, quien: quien || null };
    if (J.vida <= 0) { J.vida = 0; e.muerto = Z.resumen(e); e.eventos.push({ tipo: 'muerte' }); }
  };
  Z.resumen = (e) => ({ animal: e.jugador.animal, min: e.min - e.inicio, dias: Z.diaDe(e.min), causa: e.jugador.ultimoGolpe, bajas: e.stats.bajas, registros: e.stats.registros, parche: e.parche, ceo: !!e.jefeCaido });

  // usar una cosa de la mochila (la que tenga «usa» en AJ.objetos)
  Z.usar = function (AJ, e, cosa) {
    const J = e.jugador, O = AJ.objetos[cosa], U = O && O.usa;
    if (O && O.cura) return Z.curaSola(AJ, e, O.cura);       // vendas, desinfectante, aguja y tablilla van a una herida (js/heridas.js)
    if (!U) return Z.error('noSeUsa', { cosa });
    if (U.infeccion < 0 && J.infeccion <= 0) return Z.error('noHaceFalta', { cosa });   // los antibióticos, solo si estás infectado
    const r = Z.gastaLleva(J, cosa, 1);
    if (!r.ok) return r;
    aplicaUso(AJ, e, O, U);
    if (U.ruido) Z.haceRuido(AJ, e, J.x, J.z, AJ.ruido[U.ruido] * (J.A.ruido || 1), 'jugador');
    if (O.deja) Z.meterLleva(AJ, J, O.deja, 1);              // el agua deja su botella (si cabe)
    e.eventos.push({ tipo: 'usa', cosa, mal: !!U.mal });
    return Z.ok(cosa);
  };
  // lo que hace al usarla: comer, beber, vida, infección, analgésicos
  function aplicaUso(AJ, e, O, U) {
    const J = e.jugador, nutre = O.cocinado ? Z.mas(AJ, J, 'cocina', 'nutre') : 1;   // lo que cocinas alimenta más cuanto mejor cocinas
    for (const n of ['hambre', 'sed', 'sueno']) if (U[n]) J[n] = Math.max(0, Math.min(100, J[n] + U[n] * (U[n] > 0 ? nutre : 1)));
    if (U.vida > 0) J.vida = Math.min(J.max, J.vida + U.vida * (J.A.venda || 1));
    if (U.vida < 0) Z.dana(e, -U.vida, 'comida');
    if (U.infeccion) J.infeccion = Math.max(0, J.infeccion + U.infeccion);
    if (U.analgesico) Z.tomaAnalgesico(AJ, e);
  }
  // la primera cosa de comer o beber que tengas (para las teclas E y Q)
  Z.primeraQue = (AJ, e, necesidad) => Object.keys(AJ.objetos).find((id) => { const U = AJ.objetos[id].usa; return U && U[necesidad] > 0 && !U.mal && Z.lleva(e.jugador, id); }) || null;   // nunca lo que sienta mal

  // dormir: solo con sueño y sin fans cerca; te despiertas solo, o si alguno se acerca. Sin cama cerca, descansas menos
  Z.dormir = function (AJ, e, mundo) {
    const J = e.jugador;
    if (J.sueno > 70) return Z.error('sinSueno');
    if (Z.zombiCerca(e, AJ.mundo.despierta)) return Z.error('hayZombis');
    if (Z.sangra(AJ, J) > 0) return Z.error('sangras');            // durmiendo te desangrarías sin enterarte (js/heridas.js)
    J.duerme = true; J.agacha = true; J.enCama = Z.camaCerca(AJ, e, mundo);   // en el suelo se descansa menos (js/construir.js)
    return Z.ok(true);
  };
  Z.zombiCerca = (e, r) => e.zombis.some((z) => z.vida > 0 && Z.dist(z.x, z.z, e.jugador.x, e.jugador.z) < r);
  Z.vigilaSueno = function (AJ, e) {
    const J = e.jugador;
    if (!J.duerme) return;
    if (J.sueno >= 100 || Z.zombiCerca(e, AJ.mundo.despierta * 0.6)) { J.duerme = false; e.eventos.push({ tipo: 'despierta', susto: J.sueno < 100 }); }
  };

})(ZOM);

;
// Fans of Zombies · LOS FANS ZOMBIFICADOS (dominio): el ruido (cada cosa que suena tiene un radio y quien lo oye va hacia allí) y lo
// que piensa cada zombi: deambula, sigue huellas en la nieve, va al último ruido, te persigue si te ve y te muerde si te alcanza.
// Cada tipo tiene lo suyo: el streamer grita y avisa a los demás, el speedrunner esprinta y descansa, el bot hace siempre la misma
// ruta. Los lejanos «duermen» (no se calculan). El mundo (choques y vista) llega de fuera: mundo.mueve y mundo.seVe.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  Z.nuevoZombi = function (AJ, e, tipo, x, z, azar) {
    const T = AJ.zombis[tipo];
    if (!T) return Z.error('tipoDesconocido', { tipo });
    const zb = { id: ++e.ultimoId, tipo, T, x, z, a: azar() * 6.28, vida: T.vida, estado: 'vaga', obj: null, tPensar: 0, tMordisco: 0, tSprint: 0, descansa: 0, olvida: 0 };
    if (T.ruta) zb.ruta = [{ x, z }, { x: x + (azar() - 0.5) * 30, z: z + (azar() - 0.5) * 30 }];
    e.zombis.push(zb);
    return Z.ok(zb);
  };

  // un ruido en (x, z) con radio r: los zombis que lo oyen van hacia allí (quien = 'jugador' | 'alarma' | 'zombi')
  Z.haceRuido = function (AJ, e, x, z, r, quien, dura) {
    if (quien === 'jugador') r = Z.ruidoEstacion(AJ, e, r);   // con lluvia se te oye menos
    e.ruidos.push({ x, z, r, quien, t: dura || AJ.ruido.dura, max: dura || AJ.ruido.dura });
    const p = Z.parcheDe(AJ, e), oido = (p && p.oido) || 1;
    for (const zb of e.zombis) {
      if (zb.vida <= 0 || zb.estado === 'persigue') continue;
      if (Z.dist(zb.x, zb.z, x, z) <= r * zb.T.oido * oido) { zb.estado = 'oye'; zb.obj = { x, z }; zb.olvida = AJ.ia.olvida; }
    }
  };
  Z.pasoRuidos = (e, dt) => { e.ruidos = e.ruidos.filter((r) => (r.t -= dt) > 0); };

  // ¿te ve este zombi? (más lejos de día y si vas de pie)
  function teVe(AJ, e, zb, d, mundo) {
    const J = e.jugador, noche = Z.esNoche(AJ, e.min) ? AJ.mundo.vistaNoche : 1;
    const vista = zb.T.vista * noche * Z.estacion(AJ, e.min).vistaFans * (J.agacha ? 0.55 * Z.menos(AJ, J, 'sigilo', 'vista') : 1) * (J.duerme ? 0.4 : 1);
    return d < vista && mundo.seVe(zb.x, zb.z, J.x, J.z);
  }
  // decide el estado y hacia dónde va
  function piensa(AJ, e, zb, d, mundo, azar) {
    const J = e.jugador;
    if (teVe(AJ, e, zb, d, mundo)) {
      if (zb.estado !== 'persigue' && zb.T.grita) { Z.haceRuido(AJ, e, zb.x, zb.z, AJ.ruido.grito, 'zombi'); e.eventos.push({ tipo: 'grito', id: zb.id }); }
      zb.estado = 'persigue'; zb.obj = { x: J.x, z: J.z }; zb.olvida = AJ.ia.olvida; return;
    }
    if (zb.estado === 'persigue') zb.estado = 'oye';            // te ha perdido: va a donde te vio por última vez
    if (zb.estado === 'oye' && zb.olvida > 0) return;
    zb.estado = 'vaga';
    const h = huellaCerca(AJ, e, zb);
    if (h) { zb.estado = 'huella'; zb.obj = h; return; }
    if (zb.ruta) { const r = zb.ruta[0]; if (Z.dist(zb.x, zb.z, r.x, r.z) < 1.5) zb.ruta.push(zb.ruta.shift()); zb.obj = zb.ruta[0]; return; }
    if (!zb.obj || azar() < 0.02) zb.obj = { x: zb.x + (azar() - 0.5) * AJ.ia.deambula * 2, z: zb.z + (azar() - 0.5) * AJ.ia.deambula * 2 };
  }
  // la huella más nueva cerca del zombi (las sigue hacia delante, hacia ti)
  function huellaCerca(AJ, e, zb) {
    let mejor = null;
    for (const h of e.huellas) if (e.min - h.min < AJ.jugador.vidaHuella && Z.dist(zb.x, zb.z, h.x, h.z) < AJ.ia.huella && (!mejor || h.min > mejor.min)) mejor = h;
    if (!mejor) return null;
    const i = e.huellas.indexOf(mejor), sig = e.huellas[i + 1];
    return sig ? { x: sig.x, z: sig.z } : { x: e.jugador.x, z: e.jugador.z };
  }
  // la velocidad de un zombi ahora (el speedrunner esprinta un rato y se para a mirar su tiempo)
  function velDe(AJ, e, zb, dt) {
    const p = Z.parcheDe(AJ, e), T = zb.T;
    let v = zb.estado === 'persigue' ? T.persigue : T.vel;
    if (T.sprint && zb.estado === 'persigue') {
      if (zb.descansa > 0) { zb.descansa -= dt; v = 0; } else if ((zb.tSprint += dt) > T.sprint) { zb.tSprint = 0; zb.descansa = T.descanso; }
    }
    if (p && p.velNoche && Z.esNoche(AJ, e.min)) v *= p.velNoche;
    v *= Z.estacion(AJ, e.min).velFans;
    if (p && p.lag && Math.sin(e.min * 0.7 + zb.id) > 0.6) v = 0;
    return v;
  }

  Z.pasoZombis = function (AJ, e, dt, mundo, azar) {
    const J = e.jugador, rej = Z.rejilla(e.zombis, AJ.ia.celda);
    for (const zb of e.zombis) {
      if (zb.vida <= 0) continue;
      const d = Z.dist(zb.x, zb.z, J.x, J.z);
      if (d > AJ.ia.duerme && zb.estado === 'vaga') continue;
      zb.olvida -= dt; zb.tMordisco -= dt;
      if (zb.aturdido > 0) { zb.aturdido -= dt; if (zb.aturdido <= 0) zb.derribado = false; continue; }   // aturdido o en el suelo: ni anda ni muerde
      if (zb.T.jefe && Z.pasoJefe(AJ, e, zb, dt, mundo, azar)) { if (d < AJ.ia.alcanceMordisco + zb.T.radio) muerde(AJ, e, zb, azar); continue; }
      if ((zb.tPensar -= dt) <= 0) { zb.tPensar = 0.25 + azar() * 0.15; piensa(AJ, e, zb, d, mundo, azar); }
      if (zb.estado === 'persigue') zb.obj = { x: J.x, z: J.z };
      if (zb.hueco && zb.estado !== 'vaga') { if (Z.pasoHuecoZombi(AJ, e, zb, dt, mundo)) continue; const p = zb.hueco && mundo.posHueco(zb.hueco); if (p) zb.obj = { x: p.x, z: p.z }; }
      Z.pasoCruce(zb, dt);
      if (d < AJ.ia.alcanceMordisco + zb.T.radio && zb.estado === 'persigue') { muerde(AJ, e, zb, azar); continue; }
      mueveZombi(AJ, e, zb, rej, velDe(AJ, e, zb, dt) * dt, mundo);
    }
  };
  function mueveZombi(AJ, e, zb, rej, paso, mundo) {
    if (!zb.obj || paso <= 0) return;
    const dx = zb.obj.x - zb.x, dz = zb.obj.z - zb.z, d = Math.hypot(dx, dz);
    if (d < 0.3) { if (zb.estado === 'oye' && !zb.hueco && !zb.cruza) zb.olvida = 0; return; }
    let mx = dx / d, mz = dz / d;
    const f = sigueFlujo(e, zb, mundo);                         // persiguiéndote: rodea casas y vallas por el campo de flujo
    if (f) { mx = f.x; mz = f.z; }
    [mx, mz] = apartaDeVecinos(AJ, zb, rej, mx, mz);
    const m = Math.hypot(mx, mz) || 1;
    zb.a = Math.atan2(mx, mz);
    const [px, pz] = dentroDeLoHecho(AJ, zb, mx / m * paso, mz / m * paso, mundo);
    const choca = mundo.mueve(zb, px, pz, zb.T.radio);
    if (choca && zb.estado !== 'vaga' && !zb.hueco && !zb.cruza) Z.buscaHueco(AJ, e, zb, mundo);   // una pared por medio: a por la puerta o ventana más cercana
  }
  // no se apilan: se apartan un poco de los de al lado
  function apartaDeVecinos(AJ, zb, rej, mx, mz) {
    for (const o of Z.vecinos(rej, zb.x, zb.z)) {
      const od = Z.dist(zb.x, zb.z, o.x, o.z);
      if (o !== zb && o.vida > 0 && od < AJ.ia.separa && od > 0) { mx += (zb.x - o.x) / od * 0.6; mz += (zb.z - o.z) / od * 0.6; }
    }
    return [mx, mz];
  }
  // un fan que está en lo construido no da un paso hacia lo que aún no lo está (allí no hay paredes): ese eje se queda quieto y resbala
  // por el borde. Si ya estaba fuera (de antes de cargarse nada) o está en una planta de la torre, anda libre. Si el paso no cambia de
  // trozo ni entra o sale del distrito hecho a mano, no hace falta mirar nada
  function dentroDeLoHecho(AJ, zb, dx, dz, mundo) {
    if (zb.planta || !mundo.construido || mismaZona(AJ, zb.x, zb.z, zb.x + dx, zb.z + dz) || !mundo.construido(zb.x, zb.z)) return [dx, dz];
    const px = mundo.construido(zb.x + dx, zb.z) ? dx : 0, pz = mundo.construido(zb.x, zb.z + dz) ? dz : 0;
    return px && pz && !mundo.construido(zb.x + dx, zb.z + dz) ? [px, 0] : [px, pz];   // en una esquina, la diagonal tampoco
  }
  const enCentro = (C, x, z) => x > C.x0 && x < C.x1 && z > C.z0 && z < C.z1;
  const mismaZona = (AJ, x0, z0, x1, z1) => {
    const T = AJ.trozos, f = (v, o) => Math.floor((v - o) / T.lado);
    return f(x0, T.ox) === f(x1, T.ox) && f(z0, T.oz) === f(z1, T.oz) && enCentro(T.centro, x0, z0) === enCentro(T.centro, x1, z1);
  };
  // el campo de flujo (si el mundo lo da) cuando te persigue o va a donde estás, sin un hueco entre manos y no pegado a ti
  function sigueFlujo(e, zb, mundo) {
    if (!mundo.flujo || zb.hueco || zb.cruza) return null;
    const J = e.jugador, aTi = zb.estado === 'persigue' || (zb.estado === 'oye' && zb.obj && Z.dist(zb.obj.x, zb.obj.z, J.x, J.z) < 4);
    if (!aTi || Z.dist(zb.x, zb.z, J.x, J.z) < 1.6) return null;
    return mundo.flujo(zb.x, zb.z);
  }
  function muerde(AJ, e, zb, azar) {
    if (!Z.alcanzaVentanilla(AJ, e)) return;                 // al volante, con los cristales bien y deprisa, no llega (js/coches-piezas.js)
    zb.a = Math.atan2(e.jugador.x - zb.x, e.jugador.z - zb.z);
    if (zb.tMordisco > 0) return;
    zb.tMordisco = AJ.ia.mordisco;
    const J = e.jugador;
    if (J.duerme) J.duerme = false;
    const parte = Z.muerdeEn(AJ, e, zb, azar);                 // dónde cae y qué herida deja (js/heridas.js); null = la ropa lo ha parado
    if (parte) Z.dana(e, zb.T.dano * e.dif.dano * Z.mordiscoRopa(AJ, J, parte), 'mordisco', zb.tipo);   // la ropa de esa parte protege y se gasta (js/equipo.js)
    Z.gastaRopa(AJ, e);
    e.eventos.push({ tipo: 'mordisco', id: zb.id });
  }
  // cada hora de juego, si hay muchos fans, se quitan los tranquilos (y los caídos) que están muy lejos de ti: así quedan fans para los
  // sitios nuevos que vas descubriendo (las oleadas vuelven a llenar lo de alrededor)
  Z.podaLejanos = function (AJ, e) {
    if (e.min - (e.podado || 0) < 60) return;
    e.podado = e.min;
    const M = AJ.mundo, J = e.jugador;
    if (Z.vivos(e).length < M.maxZombis * M.podaDesde) return;
    const sobra = (z) => (z.vida <= 0 || z.estado === 'vaga') && !z.T.jefe && !z.planta && Z.dist(z.x, z.z, J.x, J.z) > M.poda;
    const fuera = e.zombis.filter(sobra).map((z) => z.id);
    if (!fuera.length) return;
    e.zombis = e.zombis.filter((z) => !sobra(z));
    e.eventos.push({ tipo: 'poda', ids: fuera });
  };
})(ZOM);

;
// Fans of Zombies · LA MOCHILA TETRIS (dominio): como la de Ratkov, cada cosa ocupa las casillas de su forma (AJ.objetos[id].forma,
// X = casilla llena) y se puede girar. Una mochila es { w, h, piezas: [{ uid, id, n, gx, gy, gr }] }. Lo que se apila (cartuchos,
// clavos…) se junta hasta su máximo. Aquí: formas giradas, ¿cabe?, meter colocando solo, mover, sacar, contar y gastar.
// Los sitios que registras guardan su contenido como lista sin rejilla: e.contenidos[sitio] = [{ id, n }]. Lo que llevas encima son
// tres «bolsas» con la misma forma: la mochila, la riñonera y los bolsillos (que solo admiten cosas de una casilla).
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const CACHE = {};
  // las casillas de la forma de id girada gr veces (90° cada vez), con su ancho y alto
  Z.formaDe = function (AJ, id, gr) {
    const k = id + '|' + ((gr || 0) % 4);
    if (CACHE[k]) return CACHE[k];
    const f = (AJ.objetos[id] && AJ.objetos[id].forma) || ['X'];
    let c = [], w = f[0].length, h = f.length;
    f.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === 'X') c.push([x, y]); }));
    for (let i = 0; i < (gr || 0) % 4; i++) { c = c.map(([x, y]) => [h - 1 - y, x]); [w, h] = [h, w]; }
    return (CACHE[k] = { c, w, h });
  };
  Z.nuevaMochila = (w, h, chica) => (chica ? { w, h, piezas: [], uid: 0, chica: true } : { w, h, piezas: [], uid: 0 });
  // lo que aguanta una cosa nueva que se gasta (armas y ropa), o null
  Z.durDe = (AJ, id) => (AJ.armas[id] && AJ.armas[id].dur) || (AJ.ropa[id] && AJ.ropa[id].dur) || (AJ.objetos[id] && AJ.objetos[id].pieza && 100) || null;   // las piezas de coche, nuevas a 100
  // ¿cabe id girada gr con su esquina en (x, y)? sin = la pieza que se está moviendo (no choca consigo misma)
  Z.cabeEn = function (AJ, m, id, gr, x, y, sin) {
    const f = Z.formaDe(AJ, id, gr);
    if (m.chica && f.c.length > 1) return false;                // en un bolsillo solo cabe lo de una casilla
    if (x < 0 || y < 0 || x + f.w > m.w || y + f.h > m.h) return false;
    const ocupadas = new Set();
    for (const p of m.piezas) if (p !== sin) for (const [cx, cy] of Z.formaDe(AJ, p.id, p.gr).c) ocupadas.add((p.gx + cx) + ',' + (p.gy + cy));
    return f.c.every(([cx, cy]) => !ocupadas.has((x + cx) + ',' + (y + cy)));
  };
  // el primer hueco donde cabe (probando los cuatro giros)
  Z.huecoPara = function (AJ, m, id, sin) {
    for (let gr = 0; gr < 4; gr++) for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (Z.cabeEn(AJ, m, id, gr, x, y, sin)) return { gx: x, gy: y, gr };
    return null;
  };
  // mete n de id: primero llena los montones que ya hay y luego busca hueco. Devuelve lo que no ha cabido (0 = todo dentro).
  // dur = lo que le queda a un arma o una prenda usada (si no se dice, nueva: Z.durDe)
  Z.meter = function (AJ, m, id, n, dur) {
    const O = AJ.objetos[id];
    if (!O) return n;
    const max = O.max || 1;
    for (const p of m.piezas) if (p.id === id && p.n < max && n > 0) { const k = Math.min(n, max - p.n); p.n += k; n -= k; }
    while (n > 0) {
      const h = Z.huecoPara(AJ, m, id);
      if (!h) return n;
      const k = Math.min(n, max), p = { uid: ++m.uid, id, n: k, ...h };
      if (Z.durDe(AJ, id)) p.dur = dur != null ? dur : Z.durDe(AJ, id);
      m.piezas.push(p); n -= k;
    }
    return 0;
  };
  // el arma que se usa: de las de ese tipo, la más gastada (para no ir dejando muchas a medias)
  Z.armaPieza = (m, id) => m.piezas.filter((p) => p.id === id).sort((a, b) => (a.dur ?? 1e9) - (b.dur ?? 1e9))[0] || null;
  Z.cuantos = (m, id) => m.piezas.reduce((s, p) => s + (p.id === id ? p.n : 0), 0);
  Z.tiene = (m, id) => Z.cuantos(m, id) > 0;
  // gasta n de id (de los montones más pequeños primero, para ir vaciando)
  Z.gasta = function (m, id, n) {
    if (Z.cuantos(m, id) < n) return Z.error('noTienes', { cosa: id });
    for (const p of m.piezas.filter((q) => q.id === id).sort((a, b) => a.n - b.n)) { const k = Math.min(n, p.n); p.n -= k; n -= k; if (!n) break; }
    m.piezas = m.piezas.filter((p) => p.n > 0);
    return Z.ok(true);
  };
  Z.pieza = (m, uid) => m.piezas.find((p) => p.uid === uid) || null;
  // mover (o girar) una pieza dentro de la misma mochila
  Z.mover = function (AJ, m, uid, gx, gy, gr) {
    const p = Z.pieza(m, uid);
    if (!p) return Z.error('noEsta', { uid });
    if (!Z.cabeEn(AJ, m, p.id, gr, gx, gy, p)) return Z.error('noCabe', { id: p.id });
    Object.assign(p, { gx, gy, gr: gr % 4 });
    return Z.ok(p);
  };
  // sacar una pieza entera (para dejarla en otro sitio)
  Z.sacar = function (m, uid) {
    const p = Z.pieza(m, uid);
    if (!p) return Z.error('noEsta', { uid });
    m.piezas = m.piezas.filter((q) => q !== p);
    return Z.ok(p.dur != null ? { id: p.id, n: p.n, dur: p.dur } : { id: p.id, n: p.n });
  };
  // poner una cosa en un sitio concreto (desde un contenedor), como mucho un montón entero (AJ.objetos[id].max); devuelve lo que sobra
  Z.ponerEn = function (AJ, m, cosa, gx, gy, gr) {
    if (!Z.cabeEn(AJ, m, cosa.id, gr, gx, gy)) return Z.error('noCabe', { id: cosa.id });
    const n = Math.min(cosa.n, (AJ.objetos[cosa.id] && AJ.objetos[cosa.id].max) || 1);
    m.piezas.push(Object.assign({ uid: ++m.uid, id: cosa.id, n, gx, gy, gr: gr % 4 }, cosa.dur != null ? { dur: cosa.dur } : Z.durDe(AJ, cosa.id) ? { dur: Z.durDe(AJ, cosa.id) } : {}));
    return Z.ok(cosa.n - n);
  };
  // ordenar: vuelve a colocarlo todo, de lo más grande a lo más pequeño
  Z.ordenar = function (AJ, m) {
    const cosas = m.piezas.map((p) => ({ id: p.id, n: p.n, dur: p.dur })).sort((a, b) => Z.formaDe(AJ, b.id).c.length - Z.formaDe(AJ, a.id).c.length);
    const nueva = Z.nuevaMochila(m.w, m.h, m.chica); nueva.uid = m.uid;
    for (const c of cosas) if (Z.meter(AJ, nueva, c.id, c.n, c.dur)) return Z.error('noCabe');
    m.piezas = nueva.piezas; m.uid = Math.max(m.uid, nueva.uid);
    return Z.ok(true);
  };

  // LO QUE LLEVAS ENCIMA: las tres bolsas. Se gasta primero de los bolsillos (lo que llevas a mano) y lo nuevo entra primero en la mochila
  Z.BOLSAS = ['mochila', 'rinonera', 'bolsillos'];
  Z.bolsas = (J) => ['bolsillos', 'rinonera', 'mochila'].map((b) => J[b]).filter(Boolean);
  Z.cuantosLleva = (J, id) => Z.bolsas(J).reduce((s, m) => s + Z.cuantos(m, id), 0);
  Z.lleva = (J, id) => Z.cuantosLleva(J, id) > 0;
  Z.gastaLleva = function (J, id, n) {
    if (Z.cuantosLleva(J, id) < n) return Z.error('noTienes', { cosa: id });
    for (const m of Z.bolsas(J)) { const k = Math.min(n, Z.cuantos(m, id)); if (k) Z.gasta(m, id, k); n -= k; if (!n) break; }
    return Z.ok(true);
  };
  // mete n de id donde quepa (mochila, riñonera, bolsillos); devuelve lo que no ha cabido
  Z.meterLleva = function (AJ, J, id, n, dur) {
    for (const b of Z.BOLSAS) if (J[b] && n > 0) n = Z.meter(AJ, J[b], id, n, dur);
    return n;
  };
  // el arma que se usa: de todas las que llevas de ese tipo, la más gastada, con la bolsa en la que está
  Z.armaLleva = (J, id) => Z.bolsas(J).flatMap((m) => m.piezas.filter((p) => p.id === id).map((p) => ({ m, p })))
    .sort((a, b) => (a.p.dur ?? 1e9) - (b.p.dur ?? 1e9))[0] || null;
  // mover una pieza de una bolsa a otra (o dentro de la misma) a (gx, gy) con el giro gr
  Z.moverA = function (AJ, J, de, uid, a, gx, gy, gr) {
    if (!J[de] || !J[a]) return Z.error('noEsta', { uid });
    if (de === a) return Z.mover(AJ, J[de], uid, gx, gy, gr);
    const p = Z.pieza(J[de], uid);
    if (!p) return Z.error('noEsta', { uid });
    if (!Z.cabeEn(AJ, J[a], p.id, gr, gx, gy)) return Z.error('noCabe', { id: p.id });
    Z.sacar(J[de], uid);
    return Z.ponerEn(AJ, J[a], p, gx, gy, gr);
  };
})(ZOM);

;
// Fans of Zombies · REGISTRAR Y COGER (dominio): registrar un sitio tarda un poco y hace algo de ruido; la primera vez se sortea lo que
// hay dentro (e.contenidos[sitio], una lista sin rejilla) y se abre (e.abierto) para que elijas qué coges. Coger mete la cosa en la
// mochila Tetris (o en la riñonera o los bolsillos) si cabe; dejar la saca al sitio abierto o, si no hay ninguno, a un montón en el suelo que también se puede registrar.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  // tipo = la clase de sitio (nevera, armario, cocina, basura, fuego…), que decide lo que hay dentro
  Z.empiezaRegistro = function (AJ, e, sitio, tipo) {
    const J = e.jugador;
    if (!sitio) return Z.error('nadaCerca');
    if (!e.contenidos[sitio] && tipo === 'fuego') { e.contenidos[sitio] = []; e.registrados[sitio] = true; }   // en un fuego no hay nada: se abre para cocinar
    if (e.contenidos[sitio]) { e.abierto = sitio; e.tipoAbierto = tipo || null; e.eventos.push({ tipo: 'abre', sitio }); return Z.ok(sitio); }   // ya mirado: se abre al momento
    J.registra = { sitio, tipo: tipo || null, t: AJ.botin.tiempo * (J.A.registra || 1) };
    Z.haceRuido(AJ, e, J.x, J.z, AJ.ruido.registrar * (J.A.ruido || 1), 'jugador');
    return Z.ok(sitio);
  };
  Z.pasoRegistro = function (AJ, e, dt, azar) {
    const J = e.jugador, R = J.registra;
    if (!R) return;
    R.t -= dt;
    if (R.t > 0) return;
    J.registra = null; e.registrados[R.sitio] = true; e.stats.registros++;
    const extra = (J.A.botinExtra || 0) + (R.sitio.startsWith('cuerpo-') ? 2 : 0);
    e.contenidos[R.sitio] = Z.botinDe(AJ, AJ.botin.maximo + extra, azar, Z.tipoBotin(AJ, e, R.tipo), Z.carnePodrida(AJ, e, azar));   // el huerto y la carne, según la estación
    e.abierto = R.sitio; e.tipoAbierto = R.tipo;
    e.eventos.push({ tipo: 'abre', sitio: R.sitio, nuevo: true, cosas: e.contenidos[R.sitio].map((c) => c.id) });
    if (Z.buscaLlave) Z.buscaLlave(AJ, e, R.sitio, R.tipo, azar);   // las llaves de los coches (js/coches.js)
  };
  Z.botinDe = function (AJ, n, azar, tipo, sinLuz) {
    const out = [], tabla = AJ.botin.porTipo[tipo] || AJ.botin.cosas;
    if (!Object.keys(tabla).length) return out;
    for (let i = 0; i < n; i++) {
      let c = Z.sortea(tabla, azar);
      if (c === 'nada') continue;
      if (c === 'carne' && sinLuz) c = 'podrida';                // sin luz, la nevera no enfría
      const ya = out.find((o) => o.id === c && (AJ.objetos[c].max || 1) > 1);
      const k = c === 'cartuchos' ? AJ.botin.cartuchos : c === 'clavos' ? AJ.botin.clavos : c === 'balas' ? AJ.botin.balas : 1;
      if (ya) ya.n += k; else out.push({ id: c, n: k });
    }
    return out;
  };
  Z.cierraSitio = (e) => { e.abierto = null; e.tipoAbierto = null; };
  const abierto = (e) => (e.abierto && e.contenidos[e.abierto]) || null;

  // coger la cosa i del sitio abierto: colocada sola donde quepa, o en (gx, gy, gr) de una bolsa si la arrastras a un hueco
  Z.coger = function (AJ, e, i, donde) {
    const lista = abierto(e), c = lista && lista[i], J = e.jugador;
    if (!c) return Z.error('noEsta');
    if (donde) { const m = J[donde.bolsa || 'mochila'], r = m ? Z.ponerEn(AJ, m, c, donde.gx, donde.gy, donde.gr) : Z.error('noEsta'); if (!r.ok) return r; if (r.valor) c.n = r.valor; else lista.splice(i, 1); return Z.ok(r.valor); }
    const queda = Z.meterLleva(AJ, J, c.id, c.n, c.dur);
    if (queda === c.n) return Z.error('noCabe', { id: c.id });
    if (queda) c.n = queda; else lista.splice(i, 1);
    return Z.ok(queda);
  };
  Z.cogerTodo = function (AJ, e) {
    const lista = abierto(e);
    if (!lista) return Z.error('noEsta');
    for (let i = lista.length - 1; i >= 0; i--) Z.coger(AJ, e, i);
    return lista.length ? Z.error('noCabe') : Z.ok(true);
  };
  // dejar una pieza de una de tus bolsas (la mochila si no se dice): en el sitio abierto o en un montón nuevo a tus pies
  Z.dejar = function (AJ, e, uid, bolsa) {
    const m = e.jugador[bolsa || 'mochila'], p = m && Z.pieza(m, uid);
    if (!m) return Z.error('noEsta', { uid });
    if (p && abierto(e) && !Z.cabeEnSitio(AJ, e, p)) return Z.error(Z.esMaletero(e.abierto) ? 'maleteroLleno' : 'sitioLleno');   // el maletero, las cajas y armarios tienen sitio limitado (js/construir.js)
    const r = Z.sacar(m, uid);
    if (!r.ok) return r;
    return Z.ok(Z.dejaEnSitio(e, r.valor));
  };
  // poner una cosa suelta en el sitio abierto o, si no hay ninguno, en un montón nuevo a tus pies (que se abre)
  // (con AJ, si el sitio abierto tiene sitio limitado y no cabe, va a un montón nuevo: el maletero, las cajas)
  Z.dejaEnSitio = function (e, cosa, AJ) {
    if (!abierto(e) || (AJ && !Z.cabeEnSitio(AJ, e, cosa))) {
      const id = 'monton-' + (++e.ultimoId), J = e.jugador;
      e.cuerpos.push({ id, x: J.x, z: J.z, monton: true }); e.contenidos[id] = []; e.registrados[id] = true; e.abierto = id;
    }
    abierto(e).push(cosa);
    return e.abierto;
  };
})(ZOM);

;
// Fans of Zombies · MOVERSE (dominio): andar, correr y agacharse (cada paso hace su ruido y deja huellas en la nieve), el aguante que
// gasta correr y se recupera al ir despacio, y cambiar de arma. Golpear, disparar y empujar están en js/combate.js.
// La entrada llega ya leída: { mx, mz (dirección, -1 a 1), corre, agacha, apunta (ángulo), ataca, empuja, arma }.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  Z.pasoJugador = function (AJ, e, dt, ent, mundo) {
    const J = e.jugador;
    if (J.duerme) return;
    if (ent.agacha) J.agacha = !J.agacha;
    if (ent.arma && AJ.armas[ent.arma]) {
      if (Z.lleva(J, ent.arma)) J.arma = ent.arma; else e.eventos.push({ tipo: 'noPuedes', codigo: 'sinArma' });
    }
    if (ent.apunta != null) J.a = ent.apunta;
    const m = Math.hypot(ent.mx, ent.mz);
    J.corre = !!ent.corre && m > 0 && !J.registra && J.aguante > 0 && !J.agotado;
    if (J.corre) J.agacha = false;
    if (m > 0) anda(AJ, e, dt, ent, m, mundo);
    pasoAguante(AJ, e, dt);
    J.tArma -= dt;
    if (J.registra) return;
    if (ent.empuja && J.tArma <= 0) Z.empuja(AJ, e, mundo);
    else if (ent.ataca && J.tArma <= 0) Z.ataca(AJ, e, mundo);
  };
  // el aguante: correr lo gasta; andando o quieto se recupera. A cero, «agotado» hasta recuperar un poco (no corres y golpeas peor)
  function pasoAguante(AJ, e, dt) {
    const G = AJ.aguante, J = e.jugador, gasta = G.correr * Z.correrRopa(AJ, J, Z.estacion(AJ, e.min));   // el chándal y el barro (js/equipo.js)
    J.aguante = Math.max(0, Math.min(G.max, J.aguante + (J.corre ? -gasta : G.recupera) * dt));
    if (J.aguante <= 0) J.agotado = true;
    else if (J.agotado && J.aguante >= G.salir) J.agotado = false;
  }
  function anda(AJ, e, dt, ent, m, mundo) {
    const J = e.jugador, P = AJ.jugador;
    if (J.registra) J.registra = null;                            // moverte corta el registro (y clavar tablas)
    if (J.clava) J.clava = null;
    if (J.construye) J.construye = null;                 // construir también se corta al moverte (js/construir.js)
    if (J.desmonta) J.desmonta = null;
    const vel = (J.corre ? P.corre : J.agacha ? P.agacha : P.vel) * (J.A.vel || 1) * (J.sueno <= 0 ? 0.7 : 1) * Z.velMochila(AJ, J) * Z.velHeridas(AJ, J);   // la mochila de mudanza pesa; las piernas heridas, también
    const x0 = J.x, z0 = J.z;
    mundo.mueve(J, ent.mx / m * vel * dt, ent.mz / m * vel * dt, P.radio);
    J.andado += Z.dist(x0, z0, J.x, J.z);
    if (J.andado < P.pasoHuella) return;
    J.andado = 0;
    if (!J.agacha) Z.haceRuido(AJ, e, J.x, J.z, (J.corre ? AJ.ruido.correr : AJ.ruido.andar) * (J.A.ruido || 1) * Z.menos(AJ, J, 'sigilo', 'ruido') * Z.pasosEstacion(AJ, e) * Z.pasosRopa(AJ, J), 'jugador');
    else if (hayFanSinVerte(AJ, e)) Z.ganaXp(AJ, e, 'sigilo', 'paso');   // el sigilo se aprende agachado cerca de fans que no te han visto
    e.pasos = (e.pasos || 0) + 1;
    if (e.pasos % Z.cadaHuella(AJ, J)) return;                    // MadSquirrel y las botas de nieve dejan menos huellas
    if (!Z.estacion(AJ, e.min).huellas) return;                   // sin nieve no hay huellas (js/estaciones.js)
    e.huellas.push({ x: J.x, z: J.z, a: J.a, min: e.min });
    if (e.huellas.length > P.huellas) e.huellas.shift();
  }
  // ¿hay algún fan cerca (12 m) que todavía no va a por ti? (para practicar el sigilo)
  function hayFanSinVerte(AJ, e) { const J = e.jugador; return e.zombis.some((z) => z.vida > 0 && z.estado !== 'persigue' && Z.dist(z.x, z.z, J.x, J.z) < 12); }
})(ZOM);

;
// Fans of Zombies · PELEAR (dominio): golpear o disparar hacia donde miras y empujar. Las armas se gastan con cada golpe y se rompen;
// la pistola y el cuchillo dan solo al más cercano, y el cuchillo tumba de un golpe por la espalda a quien no te ha visto. Cada golpe gasta aguante (agotado, pegas más flojo
// y más despacio), echa al zombi hacia atrás y lo deja aturdido un momento; el empujón no hace daño ni ruido, pero lo tumba en el suelo.
// La escopeta tumba lo que tengas delante, pero se oye en medio distrito. Lo que pasa va a e.eventos (ataque, empujon, baja).
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const angulo = (a, b) => { let d = (b - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return d; };
  // los zombis vivos dentro del cono (alcance y ángulo) que se ven desde donde estás
  function enCono(e, alcance, cono, mundo) {
    const J = e.jugador, out = [];
    for (const zb of e.zombis) {
      if (zb.vida <= 0) continue;
      const d = Z.dist(J.x, J.z, zb.x, zb.z), ang = Math.abs(angulo(J.a, Math.atan2(zb.x - J.x, zb.z - J.z)));
      if (d <= alcance + zb.T.radio && ang <= cono && mundo.seVe(J.x, J.z, zb.x, zb.z)) out.push({ zb, d });
    }
    return out;
  }
  // aparta al zombi desde ti y lo deja quieto (aturde segundos; derriba = tumbado en el suelo)
  function aparta(e, zb, metros, aturde, derriba, mundo) {
    const J = e.jugador, d = Z.dist(J.x, J.z, zb.x, zb.z) || 1;
    mundo.mueve(zb, (zb.x - J.x) / d * metros, (zb.z - J.z) / d * metros, zb.T.radio);
    zb.aturdido = Math.max(zb.aturdido || 0, aturde * (zb.T.pesado ? 0.5 : 1));
    if (derriba && !zb.T.pesado) zb.derribado = true;
  }

  // lo que las heridas cambian al arma (js/heridas.js): brazo herido, pegas más flojo; con dolor, la puntería de las de fuego tiembla
  const heridasArma = (AJ, J, W) => (W.municion ? { golpe: 1, cono: Z.temblor(AJ, J) } : { golpe: Z.golpeHeridas(AJ, J), cono: 1 });
  Z.ataca = function (AJ, e, mundo) {
    const J = e.jugador, W = AJ.armas[J.arma], G = AJ.aguante, cansado = J.agotado ? G.agotado : { dano: 1, cadencia: 1 };
    if (!Z.lleva(J, J.arma)) { e.eventos.push({ tipo: 'noPuedes', codigo: 'sinArma' }); J.tArma = 0.4; return Z.error('sinArma'); }
    if (W.municion && !Z.gastaLleva(J, W.municion, 1).ok) { e.eventos.push({ tipo: 'sinMunicion' }); J.tArma = 0.4; return Z.error('sinMunicion'); }
    J.tArma = W.cadencia * cansado.cadencia;
    const hab = W.municion ? 'disparo' : 'pelea', fuerza = W.dano * cansado.dano * Z.mas(AJ, J, hab, 'dano') * heridasArma(AJ, J, W).golpe;
    J.aguante = Math.max(0, J.aguante - W.aguante * Z.menos(AJ, J, 'pelea', 'aguante'));
    if (J.aguante <= 0) J.agotado = true;
    Z.haceRuido(AJ, e, J.x, J.z, AJ.ruido[W.ruido] * (W.municion ? 1 : (J.A.ruido || 1)), 'jugador');
    let tocados = enCono(e, W.alcance, W.cono * heridasArma(AJ, J, W).cono, mundo);
    if (W.uno) tocados = tocados.sort((a, b) => a.d - b.d).slice(0, 1);
    let despide = false;
    for (const { zb, d } of tocados) {
      const espalda = W.espalda && porLaEspalda(J, zb);
      despide = despide || espalda;
      Z.golpeaZombi(AJ, e, zb, espalda ? zb.vida : fuerza * (1 - 0.4 * d / W.alcance));
      if (zb.vida > 0) aparta(e, zb, W.retroceso, W.aturde, false, mundo);
    }
    e.eventos.push({ tipo: 'ataque', arma: J.arma, despide, tocados: tocados.map((t) => ({ id: t.zb.id, x: t.zb.x, z: t.zb.z })) });
    if (W.municion || tocados.length) desgasta(AJ, e);
    aprende(AJ, e, hab, tocados.length, despide);
    return Z.ok(tocados.length);
  };
  // lo que se aprende de un golpe: pelea o disparo por cada fan tocado, y sigilo si lo despides por la espalda
  function aprende(AJ, e, hab, tocados, despide) {
    if (tocados) Z.ganaXp(AJ, e, hab, hab === 'disparo' ? 'disparo' : 'golpe', tocados);
    if (despide) Z.ganaXp(AJ, e, 'sigilo', 'despide');
  }
  // por la espalda: un fan que no te ha visto y te da la espalda
  function porLaEspalda(J, zb) { return zb.estado !== 'persigue' && Math.abs(angulo(zb.a, Math.atan2(J.x - zb.x, J.z - zb.z))) > 1.9; }
  // cada golpe que da (o disparo) gasta el arma; a cero se rompe y coges la siguiente que tengas
  function desgasta(AJ, e) {
    const J = e.jugador, a = Z.armaLleva(J, J.arma), p = a && a.p;
    if (!p || p.dur == null || --p.dur > 0) return;
    a.m.piezas = a.m.piezas.filter((q) => q !== p);
    e.eventos.push({ tipo: 'armaRota', arma: J.arma });
    if (!Z.lleva(J, J.arma)) J.arma = Z.siguienteArma(AJ, J) || J.arma;
  }
  Z.siguienteArma = (AJ, J) => Object.keys(AJ.armas).find((id) => Z.lleva(J, id)) || null;

  Z.empuja = function (AJ, e, mundo) {
    const J = e.jugador, P = AJ.empujon;
    J.tArma = P.cadencia * (J.agotado ? AJ.aguante.agotado.cadencia : 1);
    J.aguante = Math.max(0, J.aguante - P.aguante);
    if (J.aguante <= 0) J.agotado = true;
    Z.haceRuido(AJ, e, J.x, J.z, P.ruido, 'jugador');
    const tocados = enCono(e, P.alcance, P.cono, mundo);
    for (const { zb } of tocados) { aparta(e, zb, P.retroceso, P.derriba, true, mundo); zb.estado = 'persigue'; zb.olvida = AJ.ia.olvida; }
    e.eventos.push({ tipo: 'empujon', tocados: tocados.map((t) => t.zb.id) });
    return Z.ok(tocados.length);
  };

  Z.golpeaZombi = function (AJ, e, zb, dano) {
    zb.vida -= dano; zb.estado = 'persigue'; zb.olvida = AJ.ia.olvida;
    if (zb.vida > 0) return;
    zb.derribado = false;
    e.stats.bajas++;
    if (zb.T.jefe) Z.jefeVencido(e, zb);
    e.eventos.push({ tipo: 'baja', id: zb.id, tipoZombi: zb.tipo, x: zb.x, z: zb.z });
    if (zb.T.botin) e.cuerpos.push({ id: 'cuerpo-' + zb.id, x: zb.x, z: zb.z });     // la ballena deja algo que registrar
  };
  // el apuntado del móvil (ADR 081): el fan vivo más cercano de tu planta a menos de dMax, o null
  Z.blancoCerca = function (e, dMax) {
    const J = e.jugador, planta = e.planta || 0;
    let mejor = null, d = dMax;
    for (const z of e.zombis) {
      const dz = z.vida > 0 && (z.planta || 0) === planta ? Z.dist(z.x, z.z, J.x, J.z) : Infinity;
      if (dz < d) { d = dz; mejor = z; }
    }
    return mejor;
  };
})(ZOM);

;
// Fans of Zombies · PUERTAS, VENTANAS Y BARRICADAS (dominio): cada casa tiene huecos (e.huecos[id] = { tipo, vida, tablas, roto,
// abierta }). Una puerta se abre y se cierra; una ventana tiene cristal. Con martillo, tablas y clavos clavas hasta 3 tablas en un hueco
// (tarda y suena). Los fans que no pueden pasar golpean el hueco: primero caen las tablas, luego el cristal o la puerta. Por un hueco
// abierto o roto (y sin tablas) se pasa. El mundo dice dónde está cada hueco (mundo.huecoCerca) y la pantalla abre o cierra su sólido.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  // añade los huecos que falten (al crear la partida y al cargar una guardada de antes de las casas)
  Z.preparaHuecos = function (AJ, e, lista) {
    e.huecos = e.huecos || {};
    for (const h of lista) if (!e.huecos[h.id]) e.huecos[h.id] = { tipo: h.tipo, vida: AJ.huecos[h.tipo].vida, tablas: 0, roto: false, abierta: false };
  };
  Z.pasable = (h) => !!h && h.tablas === 0 && (h.roto || (h.tipo === 'puerta' && h.abierta));

  Z.usaPuerta = function (AJ, e, id) {
    const h = e.huecos[id];
    if (!h || h.tipo !== 'puerta') return Z.error('noEsPuerta');
    if (h.roto) return Z.error('puertaRota');
    if (h.tablas) return Z.error('conTablas');
    h.abierta = !h.abierta;
    Z.haceRuido(AJ, e, e.jugador.x, e.jugador.z, AJ.ruido.puerta, 'jugador');
    e.eventos.push({ tipo: 'puerta', id, abierta: h.abierta });
    return Z.ok(h.abierta);
  };

  // clavar una tabla: martillo, 1 tabla y clavos en la mochila; tarda un poco y se oye. Cierra la puerta
  Z.empiezaTablas = function (AJ, e, id) {
    const h = e.huecos[id], J = e.jugador, B = AJ.huecos.barricada;
    if (!h) return Z.error('nadaCerca');
    if (h.tablas >= B.max) return Z.error('yaTapado');
    if (!Z.lleva(J, 'martillo')) return Z.error('sinMartillo');
    if (!Z.lleva(J, 'tablas') || Z.cuantosLleva(J, 'clavos') < B.clavos) return Z.error('sinTablas');
    const t = B.tiempo * Z.menos(AJ, J, 'carpinteria', 'tiempo');
    J.clava = { id, t, total: t };
    return Z.ok(id);
  };
  Z.pasoTablas = function (AJ, e, dt) {
    const J = e.jugador, C = J.clava, B = AJ.huecos.barricada;
    if (!C) return;
    if ((C.t -= dt) > 0) return;
    J.clava = null;
    const h = e.huecos[C.id];
    if (Z.cuantosLleva(J, 'clavos') < B.clavos || !Z.gastaLleva(J, 'tablas', 1).ok || !Z.gastaLleva(J, 'clavos', B.clavos).ok) return;
    h.tablas++; h.vida = B.vidaTabla; h.abierta = false;
    Z.haceRuido(AJ, e, J.x, J.z, AJ.ruido.martillo * (J.A.ruido || 1), 'jugador');
    e.eventos.push({ tipo: 'tabla', id: C.id, tablas: h.tablas });
    Z.ganaXp(AJ, e, 'carpinteria', 'tabla');
  };

  // un fan golpea un hueco: primero las tablas (de una en una), luego el cristal o la puerta. pos = dónde está (para el ruido)
  Z.golpeaHueco = function (AJ, e, id, dano, pos) {
    const h = e.huecos[id];
    if (!h || Z.pasable(h)) return;
    h.vida -= dano;
    if (h.vida > 0) return;
    if (h.tablas > 0) {
      h.tablas--; h.vida = h.tablas ? AJ.huecos.barricada.vidaTabla : AJ.huecos[h.tipo].vida;
      e.eventos.push({ tipo: 'tablaRota', id, tablas: h.tablas });
      return;
    }
    h.roto = true; h.abierta = true; h.vida = 0;
    e.eventos.push({ tipo: 'huecoRoto', id, hueco: h.tipo });
    if (pos) Z.haceRuido(AJ, e, pos.x, pos.z, AJ.huecos[h.tipo].ruidoRotura, 'zombi');
  };
  // ¿qué hace un fan que choca al ir a por su objetivo? busca el hueco más cercano de esa pared y va a por él
  Z.buscaHueco = function (AJ, e, zb, mundo) {
    const h = mundo.huecoCerca(zb.x, zb.z, AJ.huecos.busca);
    if (!h) return false;
    zb.meta = zb.obj ? { x: zb.obj.x, z: zb.obj.z } : null;   // a donde iba de verdad (para seguir después de cruzar)
    zb.hueco = h.id; zb.obj = { x: h.x, z: h.z };
    return true;
  };
  // ya en el hueco abierto: un punto al otro lado de la pared, para cruzarlo del todo (pos.eje = 'x' si la pared va a lo largo de x)
  function cruza(zb, pos) {
    const nx = pos.eje === 'x' ? 0 : 1, nz = pos.eje === 'x' ? 1 : 0, lado = nx ? Math.sign(zb.x - pos.x) || 1 : Math.sign(zb.z - pos.z) || 1;
    zb.hueco = null; zb.cruza = { x: pos.x - nx * lado * 1.6, z: pos.z - nz * lado * 1.6 }; zb.tCruza = 2.5; zb.obj = zb.cruza;
  }
  // después de cruzar sigue hacia donde iba
  Z.pasoCruce = function (zb, dt) {
    if (!zb.cruza) return;
    if (Z.dist(zb.x, zb.z, zb.cruza.x, zb.cruza.z) < 0.4 || (zb.tCruza -= dt) <= 0) { zb.cruza = null; if (zb.meta) zb.obj = zb.meta; zb.meta = null; return; }
    zb.obj = zb.cruza;
  };
  // el fan que va a por un hueco: si ya se puede pasar, llega hasta él y sigue; si no, lo golpea
  Z.pasoHuecoZombi = function (AJ, e, zb, dt, mundo) {
    const h = e.huecos[zb.hueco], pos = mundo.posHueco(zb.hueco);
    if (!h || !pos) { zb.hueco = null; return false; }
    const d = Z.dist(zb.x, zb.z, pos.x, pos.z);
    if (Z.pasable(h)) { if (d < 0.6) cruza(zb, pos); return false; }   // abierto: llega hasta él y lo cruza
    if (d > AJ.huecos.alcance) return false;
    zb.a = Math.atan2(pos.x - zb.x, pos.z - zb.z);
    if ((zb.tGolpeHueco = (zb.tGolpeHueco || 0) - dt) > 0) return true;
    zb.tGolpeHueco = AJ.huecos.cadencia;
    Z.golpeaHueco(AJ, e, zb.hueco, zb.T.dano * (zb.T.rompe || 1), pos);
    e.eventos.push({ tipo: 'golpeHueco', id: zb.hueco });
    return true;
  };
})(ZOM);

;
// Fans of Zombies · FABRICAR, COCINAR, EL GRIFO Y DESMONTAR (dominio): las recetas de AJ.recetas (vendas con tela en cualquier sitio;
// filete y guiso «al fuego»: junto a un bidón con fuego o en la cocina de una casa mientras haya luz); el grifo de la cocina, para beber
// o llenar botellas, hasta que cortan el agua; y desmontar muebles con palanca o martillo, que deja tablas y clavos en el sitio.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  // ¿dónde estás para cocinar? 'fuego' si es un bidón, o una cocina con luz
  Z.dondeCocinas = (e, tipoSitio) => (tipoSitio === 'fuego' || (tipoSitio === 'cocina' && !e.sinLuz) ? 'fuego' : null);
  Z.receta = (AJ, id) => AJ.recetas.find((r) => r.id === id) || null;
  Z.faltaPara = (AJ, J, r) => r.con.filter(([id, n]) => Z.cuantosLleva(J, id) < n).map(([id]) => id);

  // fabricar: comprueba en una copia que lo que sale cabe; si cabe, lo hace de verdad
  Z.fabrica = function (AJ, e, id, donde) {
    const r = Z.receta(AJ, id), J = e.jugador;
    if (!r) return Z.error('sinReceta', { id });
    if (r.donde && r.donde !== donde) return Z.error('sinFuego');
    if (Z.faltaPara(AJ, J, r).length) return Z.error('faltaMaterial', { falta: Z.faltaPara(AJ, J, r) });
    const copia = JSON.parse(JSON.stringify({ mochila: J.mochila, rinonera: J.rinonera, bolsillos: J.bolsillos }));   // se prueba en una copia de tus bolsas
    for (const [cid, n] of r.con) Z.gastaLleva(copia, cid, n);
    if (Z.meterLleva(AJ, copia, r.sale[0], r.sale[1])) return Z.error('noCabe', { id: r.sale[0] });
    if (r.deja) Z.meterLleva(AJ, copia, r.deja[0], r.deja[1]);
    for (const b of Z.BOLSAS) if (J[b]) { J[b].piezas = copia[b].piezas; J[b].uid = copia[b].uid; }
    e.eventos.push({ tipo: 'fabrica', id });
    if (r.donde) Z.ganaXp(AJ, e, 'cocina', 'fuego');
    return Z.ok(r.sale[0]);
  };

  // el grifo de la cocina: beber o llenar una botella vacía, hasta el corte de agua
  Z.bebeGrifo = function (AJ, e) {
    if (e.sinAgua) return Z.error('sinAgua');
    const J = e.jugador; J.sed = Math.min(100, J.sed + AJ.grifo.sed);
    e.eventos.push({ tipo: 'usa', cosa: 'grifo' });
    return Z.ok(true);
  };
  Z.llenaBotella = function (AJ, e) {
    if (e.sinAgua) return Z.error('sinAgua');
    const p = Z.bolsas(e.jugador).flatMap((m) => m.piezas).find((q) => q.id === 'botella');
    if (!p) return Z.error('sinBotella');
    p.id = 'agua';                                              // misma forma: se cambia en su sitio
    e.eventos.push({ tipo: 'usa', cosa: 'grifo' });
    return Z.ok(true);
  };

  // desmontar un mueble (tipo en AJ.desmontar.tipos): con palanca o martillo, tarda, suena y deja tablas y clavos dentro
  Z.empiezaDesmontar = function (AJ, e, sitio, tipo) {
    const D = AJ.desmontar.tipos[tipo], J = e.jugador;
    if (!D) return Z.error('noSeDesmonta');
    if (e.desmontados[sitio]) return Z.error('yaDesmontado');
    if (!Z.lleva(J, 'palanca') && !Z.lleva(J, 'martillo')) return Z.error('sinHerramienta');
    const t = AJ.desmontar.tiempo * Z.menos(AJ, e.jugador, 'carpinteria', 'tiempo');
    e.jugador.desmonta = { sitio, tipo, t, total: t };
    return Z.ok(sitio);
  };
  Z.pasoDesmontar = function (AJ, e, dt) {
    const J = e.jugador, D = J.desmonta;
    if (!D || (D.t -= dt) > 0) return;
    J.desmonta = null; e.desmontados[D.sitio] = true; e.registrados[D.sitio] = true;
    const [tablas, clavos] = AJ.desmontar.tipos[D.tipo], lista = e.contenidos[D.sitio] || (e.contenidos[D.sitio] = []);
    if (tablas) lista.push({ id: 'tablas', n: tablas });
    if (clavos) lista.push({ id: 'clavos', n: clavos });
    Z.haceRuido(AJ, e, J.x, J.z, AJ.desmontar.ruido * (J.A.ruido || 1), 'jugador');
    e.abierto = D.sitio; e.tipoAbierto = D.tipo;
    e.eventos.push({ tipo: 'desmontado', sitio: D.sitio, tablas, clavos });
    Z.ganaXp(AJ, e, 'carpinteria', 'desmonta');
  };
})(ZOM);

;
// Fans of Zombies · CAMINOS (dominio): un campo de flujo para que los fans rodeen casas y vallas en vez de ir en línea recta. Sobre una
// rejilla de casillas (0 = no se pasa, 1 = libre, 2 = puerta o ventana: se puede llegar, pero cuesta más porque hay que romperla) se
// calcula con Dijkstra la distancia de cada casilla hasta ti, solo en una ventana alrededor (los lejanos no lo necesitan). Cada fan
// mira sus 8 vecinas y va hacia la más cercana a ti. Un solo cálculo sirve para todos los fans (no uno por fan).
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const VEC = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  // rejilla = { w, h, x0, z0, celda, tipo: Uint8Array }; devuelve { dist: Float32Array, i0, j0, i1, j1 } (ventana calculada)
  Z.campoFlujo = function (rej, tx, tz, radio, costeHueco) {
    const { w, h, celda, tipo } = rej, ci = Math.floor((tx - rej.x0) / celda), cj = Math.floor((tz - rej.z0) / celda), r = Math.ceil(radio / celda);
    const i0 = Math.max(1, ci - r), j0 = Math.max(1, cj - r), i1 = Math.min(w - 2, ci + r), j1 = Math.min(h - 2, cj + r);
    const campo = rej.campo && rej.campo.length === w * h ? rej.campo : (rej.campo = new Float32Array(w * h));
    for (let j = j0; j <= j1; j++) campo.fill(Infinity, j * w + i0, j * w + i1 + 1);
    const res = { dist: campo, i0, j0, i1, j1 };
    if (ci < i0 || ci > i1 || cj < j0 || cj > j1) return res;
    const cola = rej.cola || (rej.cola = new Monton()), off = [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1];
    cola.n = 0; campo[cj * w + ci] = 0; cola.mete(cj * w + ci, 0);
    while (cola.n) {
      const d = cola.d[0], k = cola.saca();
      if (d > campo[k]) continue;
      const i = k % w, j = (k - i) / w;
      for (let v = 0; v < 8; v++) {
        const nk = k + off[v], ni = i + VEC[v][0], nj = j + VEC[v][1];
        if (ni < i0 || ni > i1 || nj < j0 || nj > j1) continue;
        const t = tipo[nk];
        if (!t || (v > 3 && (!tipo[k + VEC[v][0]] || !tipo[k + VEC[v][1] * w]))) continue;   // sin cortar esquinas
        const nd = d + VEC[v][2] * (t === 2 ? costeHueco : 1);
        if (nd < campo[nk]) { campo[nk] = nd; cola.mete(nk, nd); }
      }
    }
    return res;
  };
  // hacia dónde ir desde (x, z): la vecina más cercana al objetivo, como vector unitario (o null si no hay camino)
  Z.direccionFlujo = function (rej, flujo, x, z) {
    const { w, celda } = rej, i = Math.floor((x - rej.x0) / celda), j = Math.floor((z - rej.z0) / celda);
    if (i < flujo.i0 || i > flujo.i1 || j < flujo.j0 || j > flujo.j1) return null;
    let mejor = flujo.dist[j * w + i], bi = 0, bj = 0;
    for (const [di, dj] of VEC) {
      const ni = i + di, nj = j + dj;
      if (ni < flujo.i0 || ni > flujo.i1 || nj < flujo.j0 || nj > flujo.j1) continue;
      const d = flujo.dist[nj * w + ni];
      if (d < mejor) { mejor = d; bi = di; bj = dj; }
    }
    if (!bi && !bj) return null;
    const m = Math.hypot(bi, bj);
    return { x: bi / m, z: bj / m };
  };
  // un montón binario mínimo (para Dijkstra), con arrays que se reutilizan; saca() devuelve la clave (la distancia está en d[0] antes)
  class Monton {
    constructor() { this.k = new Int32Array(1 << 16); this.d = new Float32Array(1 << 16); this.n = 0; }
    crece() { const k = new Int32Array(this.k.length * 2), d = new Float32Array(this.d.length * 2); k.set(this.k); d.set(this.d); this.k = k; this.d = d; }
    mete(k, d) {
      if (this.n >= this.k.length) this.crece();
      let i = this.n++;
      while (i) { const p = (i - 1) >> 1; if (this.d[p] <= d) break; this.k[i] = this.k[p]; this.d[i] = this.d[p]; i = p; }
      this.k[i] = k; this.d[i] = d;
    }
    saca() {
      const k = this.k[0], ek = this.k[--this.n], ed = this.d[this.n];
      let i = 0;
      for (;;) { let c = 2 * i + 1; if (c >= this.n) break; if (c + 1 < this.n && this.d[c + 1] < this.d[c]) c++; if (this.d[c] >= ed) break; this.k[i] = this.k[c]; this.d[i] = this.d[c]; i = c; }
      if (this.n) { this.k[i] = ek; this.d[i] = ed; }
      return k;
    }
  }
})(ZOM);

;
// Fans of Zombies · LO EXPLORADO (dominio): las casillas de 8 m que ya has visto, para pintar el mapa (M). Como el mundo no tiene borde
// (ADR 073), se apuntan sueltas por su clave «i,j» en e.vistos (solo las vistas), y viajan con la partida guardada. Solo se recalcula al
// cambiar de casilla. Las partidas de antes (una lista de 0 y 1 del distrito, e.explorado) se pasan a claves al cargar (Z.pasaExplorado).
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const casilla = (X, v) => Math.floor(v / X.celda);
  Z.marcaExplorado = function (AJ, e, x, z) {
    const X = AJ.explorado, i = casilla(X, x), j = casilla(X, z), k = i + ',' + j;
    e.vistos = e.vistos || {};
    if (k === e.ultimaCasilla) return;
    e.ultimaCasilla = k;
    const r = Math.ceil(X.vista / X.celda);
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) if (Math.hypot(di, dj) * X.celda <= X.vista + X.celda / 2) e.vistos[(i + di) + ',' + (j + dj)] = 1;
  };
  Z.visto = (AJ, e, x, z) => !!(e.vistos && e.vistos[casilla(AJ.explorado, x) + ',' + casilla(AJ.explorado, z)]);
  // la lista vieja (x0 -214, z0 -66, 39 x 33 casillas) a claves sueltas
  Z.pasaExplorado = function (e) {
    if (!Array.isArray(e.explorado)) return;
    e.vistos = e.vistos || {};
    e.explorado.forEach((v, n) => { if (v) e.vistos[Math.floor((-214 + (n % 39) * 8 + 4) / 8) + ',' + Math.floor((-66 + Math.floor(n / 39) * 8 + 4) / 8)] = 1; });   // por el centro de cada casilla vieja
    delete e.explorado; e.ultimaCasilla = null;
  };
})(ZOM);

;
// Fans of Zombies · LA TORRE DE MICROBLIZZ (dominio): subir y bajar de planta por las escaleras (e.planta: 0 = la calle, 1 a 10 las
// oficinas, 11 la azotea). La primera vez que entras en una planta se llena de fans (más y peores cuanto más arriba); en la azotea espera
// EL CEO con su escolta. El CEO llama a sus bots al bajar de vida y embiste. Si cae, deja su maletín (buen botín) y la partida SIGUE
// (decisión de Daniel: se juega hasta morir); queda apuntado en e.jefeCaido y sale en el cartel de muerte.
// El mundo da los sitios libres de cada planta (mundo.puntoPlanta(n, azar)).
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  Z.AZOTEA = (AJ) => AJ.torre.plantas + 1;
  // los pesos de cada tipo en la planta n (más ejecutivos arriba)
  Z.repartoPlanta = function (AJ, n) {
    const R = Object.assign({}, AJ.torre.reparto), A = AJ.torre.arriba;
    for (const k in A) R[k] = (R[k] || 0) + A[k] * n;
    return R;
  };
  // ir a la planta n, a la posición pos (la escalera de llegada)
  Z.cambiaPlanta = function (AJ, e, n, pos, mundo, azar) {
    if (n < 0 || n > Z.AZOTEA(AJ)) return Z.error('sinPlanta', { n });
    const J = e.jugador, T = e.torre || (e.torre = { visitadas: {} });
    J.x = pos.x; J.z = pos.z; J.registra = J.clava = J.desmonta = null; e.planta = n;
    if (n > 0 && !T.visitadas[n]) { T.visitadas[n] = true; pueblaPlanta(AJ, e, n, mundo, azar); }
    e.eventos.push({ tipo: 'planta', n });
    return Z.ok(n);
  };
  function pueblaPlanta(AJ, e, n, mundo, azar) {
    const T = AJ.torre;
    if (n === Z.AZOTEA(AJ)) {
      const p = mundo.puntoPlanta(n, azar), ceo = Z.nuevoZombi(AJ, e, 'ceo', p.x, p.z, azar).valor;
      ceo.planta = n; ceo.umbral = 0; ceo.tEmbiste = T.jefe.cadaEmbiste;
      for (let i = 0; i < T.jefe.escolta; i++) { const q = mundo.puntoPlanta(n, azar); Z.nuevoZombi(AJ, e, 'bot', q.x, q.z, azar).valor.planta = n; }
      return;
    }
    const cuantos = T.base + Math.round(T.crece * n), R = Z.repartoPlanta(AJ, n);
    for (let i = 0; i < cuantos; i++) { const q = mundo.puntoPlanta(n, azar); Z.nuevoZombi(AJ, e, Z.sortea(R, azar), q.x, q.z, azar).valor.planta = n; }
  }
  // lo que hace el jefe cada fotograma (además de lo normal): refuerzos al bajar de cada umbral y embestidas. Devuelve true si embiste
  Z.pasoJefe = function (AJ, e, zb, dt, mundo, azar) {
    const J = AJ.torre.jefe, u = J.umbrales[zb.umbral];
    if (u != null && zb.vida < zb.T.vida * u) {
      zb.umbral++;
      for (let i = 0; i < J.refuerzos; i++) { const q = mundo.puntoPlanta(e.planta, azar); const b = Z.nuevoZombi(AJ, e, 'bot', q.x, q.z, azar).valor; b.planta = e.planta; b.estado = 'persigue'; b.olvida = 99; }
      e.eventos.push({ tipo: 'refuerzos', n: J.refuerzos });
    }
    if (zb.estado !== 'persigue') return false;
    if (zb.embiste > 0) {
      zb.embiste -= dt;
      const a = zb.a; mundo.mueve(zb, Math.sin(a) * J.vel * dt, Math.cos(a) * J.vel * dt, zb.T.radio);
      return true;
    }
    if ((zb.tEmbiste -= dt) <= 0) {
      zb.tEmbiste = J.cadaEmbiste; zb.embiste = J.dura;
      zb.a = Math.atan2(e.jugador.x - zb.x, e.jugador.z - zb.z);
      e.eventos.push({ tipo: 'embiste' });
      return true;
    }
    return false;
  };
  // el CEO ha caído: deja su maletín para registrar y se apunta (la partida sigue)
  Z.jefeVencido = function (e, zb) {
    if (e.jefeCaido) return;
    e.jefeCaido = { min: e.min - e.inicio };
    e.cuerpos.push({ id: 'maletin-' + zb.id, x: zb.x, z: zb.z, tipo: 'maletin' });
    e.eventos.push({ tipo: 'jefeCaido' });
  };
})(ZOM);

;
// Fans of Zombies · EL MUNDO POR TROZOS (dominio): alrededor del distrito hecho a mano (AJ.trozos.centro) el mundo sigue sin fin en
// trozos de 64 m que se generan con la semilla de la partida (e.semilla): siempre salen iguales en la misma partida y distintos en otra.
// Aquí se decide QUÉ hay en cada trozo (su plan: calles, casas, edificios, árboles, coches y campos) y los fans que lo habitan: se
// llenan la primera vez que se carga y, al descargarse, los fans tranquilos se guardan como un número (e.trozos[k].fans) que vuelve a
// salir al cargarlo otra vez. Dibujar y quitar el trozo es cosa de la pantalla (js/trozos-mapa.js). ADR 073.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const T = (AJ) => AJ.trozos;
  Z.claveTrozo = (ci, cj) => ci + ',' + cj;
  Z.trozoDe = (AJ, x, z) => ({ ci: Math.floor((x - T(AJ).ox) / T(AJ).lado), cj: Math.floor((z - T(AJ).oz) / T(AJ).lado) });
  Z.rectTrozo = (AJ, ci, cj) => { const L = T(AJ).lado, x0 = T(AJ).ox + ci * L, z0 = T(AJ).oz + cj * L; return { x0, z0, x1: x0 + L, z1: z0 + L }; };
  const corta = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
  const crece = (r, m) => ({ x0: r.x0 - m, z0: r.z0 - m, x1: r.x1 + m, z1: r.z1 + m });
  Z.dentroDelCentro = (AJ, r) => corta(r, T(AJ).centro);
  Z.todoCentro = (AJ, r) => { const C = T(AJ).centro; return r.x0 >= C.x0 && r.x1 <= C.x1 && r.z0 >= C.z0 && r.z1 <= C.z1; };
  // un azar propio de cada trozo (mulberry32 sobre un hash de la semilla y las coordenadas)
  Z.azarTrozo = function (semilla, ci, cj, sal = 0) {
    let s = (Math.imul(semilla | 0, 2654435761) ^ Math.imul(ci, 374761393) ^ Math.imul(cj, 668265263) ^ Math.imul(sal + 1, 1274126177)) >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  // la clase de un trozo: se decide por bloques de 2 x 2 trozos, para que los barrios no sean de un solo trozo
  Z.tipoTrozo = (AJ, semilla, ci, cj) => Z.sortea(T(AJ).tipos, Z.azarTrozo(semilla, Math.floor(ci / 2), Math.floor(cj / 2), 7));

  // el plan de un trozo: lo que hay dentro (nada que se meta en el distrito hecho a mano)
  Z.planTrozo = function (AJ, semilla, ci, cj) {
    const r = Z.rectTrozo(AJ, ci, cj), tipo = Z.tipoTrozo(AJ, semilla, ci, cj), az = Z.azarTrozo(semilla, ci, cj);
    const P = { clave: Z.claveTrozo(ci, cj), ci, cj, rect: r, tipo, calles: [], casas: [], edificios: [], arboles: [], coches: [], campos: [], fans: T(AJ).fans[tipo] };
    if (Z.todoCentro(AJ, r)) return Object.assign(P, { fans: 0 });
    callesDe(AJ, P);
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], q) => RELLENO[tipo](AJ, P, cuadrante(r, cx, cz, sx, sz), az, q));
    return limpia(AJ, P);
  };
  // las dos calles que cruzan cada trozo por el medio (así se unen con las del trozo de al lado); en el campo son caminos de tierra
  function callesDe(AJ, P) {
    const r = P.rect, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, tierra = P.tipo === 'bosque' || P.tipo === 'granja', ancho = tierra ? 5 : 8;
    for (const [a, b] of tramosFuera(r.x0, r.x1, cz, T(AJ).centro, 'x')) P.calles.push({ eje: 'x', fijo: cz, a, b, ancho, tierra });
    for (const [a, b] of tramosFuera(r.z0, r.z1, cx, T(AJ).centro, 'z')) P.calles.push({ eje: 'z', fijo: cx, a, b, ancho, tierra });
  }
  // el trozo de una línea que queda fuera del centro (0, 1 o 2 tramos)
  function tramosFuera(a, b, fijo, C, eje) {
    const [c0, c1] = eje === 'x' ? [C.x0, C.x1] : [C.z0, C.z1], [f0, f1] = eje === 'x' ? [C.z0, C.z1] : [C.x0, C.x1];
    if (fijo < f0 || fijo > f1 || c1 <= a || c0 >= b) return [[a, b]];
    return [[a, Math.min(b, c0)], [Math.max(a, c1), b]].filter(([p, q]) => q - p > 2);
  }
  // un cuadrante entre las dos calles: su caja y hacia dónde queda la calle de delante (sz: -1 = la calle está al sur)
  function cuadrante(r, cx, cz, sx, sz) {
    const m = 5.5, x0 = sx < 0 ? r.x0 + 1 : cx + m, x1 = sx < 0 ? cx - m : r.x1 - 1, z0 = sz < 0 ? r.z0 + 1 : cz + m, z1 = sz < 0 ? cz - m : r.z1 - 1;
    return { x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, calleZ: sz < 0 ? z1 : z0, frente: sz < 0 ? 1 : -1 };
  }
  const id = (P, n) => 't' + P.ci + '_' + P.cj + '_' + n;
  const pal = (az, n) => Math.floor(az() * n);
  const RELLENO = {
    barrio(AJ, P, Q, az, q) {
      if (az() < 0.18) { for (let i = 0; i < 6; i++) P.arboles.push({ x: Q.x0 + 2 + az() * (Q.x1 - Q.x0 - 4), z: Q.z0 + 2 + az() * (Q.z1 - Q.z0 - 4), s: 1 + az() * 0.4 }); return; }
      for (const dx of [-6.5, 6.5]) {
        const w = 8 + Math.round(az() * 2), d = 7 + Math.round(az()), cz = Q.calleZ - Q.frente * (d / 2 + 3);
        P.casas.push({ id: id(P, q * 2 + (dx > 0)), cx: Q.cx + dx, cz, w, d, frente: Q.frente, paleta: pal(az, 6) });
      }
      for (let i = 0; i < 3; i++) P.arboles.push({ x: Q.x0 + 1.5 + az() * (Q.x1 - Q.x0 - 3), z: Q.calleZ - Q.frente * (13 + az() * 9), s: 0.9 + az() * 0.4 });
      if (az() < 0.5) P.coches.push(cocheEnCalle(P, Q, az));
    },
    comercial(AJ, P, Q, az, q) {
      const k = ['super', 'farmacia', 'ferreteria', 'gasolinera'][pal(az, 4)], [w, d] = { super: [20, 13], farmacia: [10, 9], ferreteria: [14, 10], gasolinera: [10, 7] }[k];
      P.edificios.push({ id: id(P, q), tipo: k, cx: Q.cx, cz: Q.calleZ - Q.frente * (d / 2 + 3), w, d, lado: Q.frente > 0 ? 's' : 'n', estantes: Math.max(1, Math.round(w / 7)) });
      P.coches.push(cocheEnCalle(P, Q, az));
    },
    poligono(AJ, P, Q, az, q) {
      if (az() < 0.25) { P.edificios.push({ id: id(P, q), tipo: 'contenedores', cx: Q.cx, cz: Q.cz, w: 18, d: 10, colores: [pal(az, 4), pal(az, 4), pal(az, 4)] }); return; }
      P.edificios.push({ id: id(P, q), tipo: 'nave', cx: Q.cx, cz: Q.calleZ - Q.frente * 9, w: 20, d: 12, lado: Q.frente > 0 ? 's' : 'n', estantes: 3 });
      if (az() < 0.5) P.coches.push(cocheEnCalle(P, Q, az));
    },
    granja(AJ, P, Q, az, q) {
      const que = (q + pal(az, 4)) % 4;
      if (que === 0) P.edificios.push({ id: id(P, q), tipo: 'granero', cx: Q.cx, cz: Q.calleZ - Q.frente * 8.5, w: 14, d: 11, lado: Q.frente > 0 ? 's' : 'n', estantes: 2 });
      else if (que < 3) P.campos.push({ x0: Q.x0 + 1, x1: Q.x1 - 1, z0: Q.z0 + 1, z1: Q.z1 - 1 });
      else for (let i = 0; i < 10; i++) P.arboles.push({ x: Q.x0 + 1 + az() * (Q.x1 - Q.x0 - 2), z: Q.z0 + 1 + az() * (Q.z1 - Q.z0 - 2), s: 1 + az() * 0.5 });
    },
    bosque(AJ, P, Q, az) {
      for (let i = 0; i < 12; i++) P.arboles.push({ x: Q.x0 + 1 + az() * (Q.x1 - Q.x0 - 2), z: Q.z0 + 1 + az() * (Q.z1 - Q.z0 - 2), s: 1 + az() * 0.6 });
      if (az() < 0.15) P.coches.push({ x: Q.cx, z: Q.cz, color: pal(az, 5), giro: az() * 6 });   // un coche abandonado entre los árboles
    },
  };
  const cocheEnCalle = (P, Q, az) => ({ x: Q.x0 + 3 + az() * (Q.x1 - Q.x0 - 6), z: Q.calleZ + Q.frente * 2.5, color: pal(az, 5), giro: Math.PI / 2 + (az() < 0.5 ? 0 : Math.PI) + (az() - 0.5) * 0.3 });
  // fuera lo que pise el distrito hecho a mano (con margen)
  function limpia(AJ, P) {
    const C = crece(T(AJ).centro, 3), fuera = (x0, z0, x1, z1) => !corta({ x0, z0, x1, z1 }, C);
    P.casas = P.casas.filter((c) => fuera(c.cx - c.w / 2, c.cz - c.d / 2, c.cx + c.w / 2, c.cz + c.d / 2));
    P.edificios = P.edificios.filter((c) => fuera(c.cx - c.w / 2, c.cz - c.d / 2, c.cx + c.w / 2, c.cz + c.d / 2));
    P.arboles = P.arboles.filter((a) => fuera(a.x - 1, a.z - 1, a.x + 1, a.z + 1));
    P.coches = P.coches.filter((a) => fuera(a.x - 3, a.z - 3, a.x + 3, a.z + 3));
    P.campos = P.campos.filter((c) => fuera(c.x0, c.z0, c.x1, c.z1));
    return P;
  }

  // al cargar un trozo: la primera vez se llena con sus fans; las demás vuelven los que se guardaron al descargarlo
  Z.entraTrozo = function (AJ, e, P, mundo, azar) {
    const E = e.trozos || (e.trozos = {}), nuevo = !E[P.clave], t = E[P.clave] || (E[P.clave] = { fans: Math.round(P.fans * e.dif.zombis) });
    if (nuevo && Z.ponRescate) Z.ponRescate(AJ, e, P, mundo, azar);   // a veces, alguien atrapado (js/rescates.js)
    if (nuevo && Z.ponCochesTrozo) Z.ponCochesTrozo(AJ, e, P, azar);   // sus coches aparcados se conducen (js/coches.js)
    sacaDeParedes(e, P.rect, mundo, azar);
    const hueco = Math.max(0, AJ.mundo.maxZombis - Z.vivos(e).length), n = Math.min(t.fans, hueco), J = e.jugador;
    let salen = 0;
    for (let i = 0; i < n * 3 && salen < n; i++) {
      const p = mundo.puntoTrozo(P.rect, azar);
      if (!p || Z.dist(p.x, p.z, J.x, J.z) < T(AJ).lejosDeTi) continue;
      Z.nuevoZombi(AJ, e, Z.sortea(T(AJ).reparto[P.tipo] || AJ.reparto, azar), p.x, p.z, azar); salen++;
    }
    t.fans -= salen;
    return Z.ok(salen);
  };
  // los fans que ya andaban por aquí antes de construirse (los que te perseguían) y se han quedado dentro de una pared salen al sitio
  // libre más cercano de varios que se prueban a menos de 6 m (que no choque con su tamaño); si no hay ninguno, a uno del trozo
  function sacaDeParedes(e, r, mundo, azar) {
    if (!mundo.choca) return;
    const dentro = (z) => z.vida > 0 && z.x >= r.x0 && z.x < r.x1 && z.z >= r.z0 && z.z < r.z1;
    for (const z of e.zombis) {
      if (!dentro(z) || !mundo.choca(z.x, z.z, z.T.radio)) continue;
      const p = libreCerca(z, mundo, azar) || mundo.puntoTrozo(r, azar);
      if (p) { z.x = p.x; z.z = p.z; }
    }
  }
  function libreCerca(z, mundo, azar) {
    let mejor = null, dMin = Infinity;
    for (let k = 0; k < 8; k++) {
      const p = mundo.puntoTrozo({ x0: z.x - 6, x1: z.x + 6, z0: z.z - 6, z1: z.z + 6 }, azar), d = p && Z.dist(p.x, p.z, z.x, z.z);
      if (p && d < dMin && !mundo.choca(p.x, p.z, z.T.radio) && (!mundo.construido || mundo.construido(p.x, p.z))) { mejor = p; dMin = d; }
    }
    return mejor;
  }
  // al descargar un trozo: los fans de dentro (y los caídos) se quitan y los vivos se guardan como número. Solo se queda el que te
  // persigue: el que iba a un ruido o seguía huellas allí lejos andaría por un sitio sin paredes. Los que están en la parte del distrito
  // hecho a mano (que siempre está construido) se quedan
  Z.saleTrozo = function (AJ, e, P) {
    const E = e.trozos || (e.trozos = {}), t = E[P.clave] || (E[P.clave] = { fans: 0 }), r = P.rect, C = T(AJ).centro;
    const enRect = (z) => z.x >= r.x0 && z.x < r.x1 && z.z >= r.z0 && z.z < r.z1 && !(z.x > C.x0 && z.x < C.x1 && z.z > C.z0 && z.z < C.z1);
    const dentro = (z) => enRect(z) && (z.vida <= 0 || z.estado !== 'persigue') && !z.T.jefe;
    const fuera = e.zombis.filter(dentro);
    t.fans += fuera.filter((z) => z.vida > 0).length;
    e.zombis = e.zombis.filter((z) => !dentro(z));
    return Z.ok(fuera.map((z) => z.id));
  };
})(ZOM);

;
// Fans of Zombies · LOS SUPERVIVIENTES Y TU REFUGIO (dominio): en algunos edificios de los trozos del mundo hay un animal de la serie
// atrapado, rodeado de fans. Si llegas hasta él y lo rescatas (F), se va a tu refugio (la casa o el edificio donde empezaste) y hace su
// oficio solo: el vigía avisa por la radio de los fans que se acercan y pega a los que entran; la cocinera deja comida cada mañana en la
// despensa; la carpintera repone tablas en las puertas y ventanas del refugio al anochecer; la médica te cura si estás dentro. Si los fans
// entran en el refugio, les hacen daño y pueden morir. Todo en AJ.rescates. El mundo da los sitios libres (mundo.puntoDentro).
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const dentro = (R, x, z) => x > R.x0 && x < R.x1 && z > R.z0 && z < R.z1;
  Z.dentroRefugio = (e, x, z) => !!e.refugio && dentro(e.refugio, x, z);
  Z.oficioDe = (AJ, animal) => AJ.rescates.oficios[animal];
  // el refugio de la partida: una caja (la casa), sus puertas y ventanas y la despensa (empieza vacía y abierta)
  Z.ponRefugio = function (e, r) {
    if (!r) return;
    e.refugio = { x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1, cx: (r.x0 + r.x1) / 2, cz: (r.z0 + r.z1) / 2, huecos: r.huecos || [], despensa: r.despensa || null, cocina: 0, repara: 0, aviso: -1e9 };
    e.contenidos.refugio = e.contenidos.refugio || []; e.registrados.refugio = true;
  };
  // al llenar un trozo por primera vez: a veces, alguien atrapado en uno de sus edificios (con fans de guardia alrededor)
  Z.ponRescate = function (AJ, e, P, mundo, azar) {
    const R = AJ.rescates, sitios = P.casas.concat(P.edificios.filter((b) => b.tipo !== 'contenedores'));
    e.rescates = e.rescates || [];
    const libres = Object.keys(AJ.animales).filter((a) => a !== e.jugador.animal && !e.rescates.some((s) => s.animal === a && s.estado !== 'muerto'));
    if (!sitios.length || !libres.length || azar() >= R.prob) return null;
    const b = sitios[Math.floor(azar() * sitios.length)], caja = { x0: b.cx - b.w / 2, z0: b.cz - b.d / 2, x1: b.cx + b.w / 2, z1: b.cz + b.d / 2 };
    const p = mundo.puntoDentro(caja, azar); if (!p) return null;
    const s = { id: 's' + (e.rescates.length + 1), animal: libres[Math.floor(azar() * libres.length)], x: p.x, z: p.z, estado: 'atrapado', vida: R.vida };
    e.rescates.push(s);
    const fuera = { x0: caja.x0 - 8, z0: caja.z0 - 8, x1: caja.x1 + 8, z1: caja.z1 + 8 };
    const J = e.jugador;
    for (let i = 0; i < R.guardia; i++) { const q = mundo.puntoTrozo(fuera, azar); if (q && Z.dist(q.x, q.z, J.x, J.z) >= AJ.trozos.lejosDeTi) Z.nuevoZombi(AJ, e, Z.sortea(AJ.reparto, azar), q.x, q.z, azar); }
    e.eventos.push({ tipo: 'hayRescate', animal: s.animal });
    return s;
  };
  // rescatar a quien tienes al lado: se va a tu refugio
  Z.rescata = function (AJ, e, id, mundo, azar) {
    const s = (e.rescates || []).find((q) => q.id === id), J = e.jugador;
    if (!s || s.estado !== 'atrapado') return Z.error('nadaCerca');
    if (Z.dist(s.x, s.z, J.x, J.z) > AJ.rescates.alcance) return Z.error('nadaCerca');
    if (!e.refugio) return Z.error('sinRefugio');
    const p = mundo.puntoDentro(e.refugio, azar) || { x: e.refugio.cx, z: e.refugio.cz };
    s.estado = 'refugio'; s.x = p.x; s.z = p.z;
    e.eventos.push({ tipo: 'rescate', animal: s.animal, oficio: Z.oficioDe(AJ, s.animal) });
    return Z.ok(s);
  };
  // cada fotograma: los del refugio hacen su oficio y sufren si hay fans dentro
  Z.pasoRefugio = function (AJ, e, dt) {
    const R = e.refugio, en = (e.rescates || []).filter((s) => s.estado === 'refugio');
    if (!R || !en.length) return;
    const intrusos = Z.vivos(e).filter((z) => dentro(R, z.x, z.z));
    for (const s of en) { OFICIOS[Z.oficioDe(AJ, s.animal)](AJ, e, R, dt, intrusos); sufre(AJ, e, s, dt, intrusos.length); }
  };
  function sufre(AJ, e, s, dt, n) {
    if (!n) return;
    s.vida -= n * AJ.rescates.danoFans * dt;
    if (s.vida > 0) return;
    s.estado = 'muerto'; s.vida = 0;
    e.eventos.push({ tipo: 'rescateMuere', animal: s.animal });
  }
  const OFICIOS = {
    // avisa de los fans que se acercan (como mucho una vez cada AJ.rescates.avisoCada minutos) y pega a los que entran
    vigia(AJ, e, R, dt, intrusos) {
      const V = AJ.rescates.vigia, cerca = Z.vivos(e).filter((z) => Z.dist(z.x, z.z, R.cx, R.cz) < V.radio).length;
      if (cerca && e.min - R.aviso >= V.cada) { R.aviso = e.min; e.eventos.push({ tipo: 'vigia', n: cerca }); }
      if (intrusos.length) Z.golpeaZombi(AJ, e, intrusos[0], V.dano * dt);
    },
    // cada mañana deja comida en la despensa (sin pasarse del tope)
    cocinera(AJ, e, R) {
      const C = AJ.rescates.cocina, dia = Z.diaDe(e.min), lista = e.contenidos.refugio;
      if (R.cocina === dia || Z.horaDe(e.min) < C.hora) return;
      R.cocina = dia;
      for (const [id, n] of C.deja) if (lista.reduce((t, c) => t + (c.id === id ? c.n : 0), 0) < C.tope) lista.push({ id, n });
      e.eventos.push({ tipo: 'despensa' });
    },
    // al anochecer repone una tabla en cada puerta o ventana del refugio que no esté rota
    carpintera(AJ, e, R) {
      const dia = Z.diaDe(e.min);
      if (R.repara === dia || Z.horaDe(e.min) < Z.anochece(AJ, e.min) - 60) return;
      R.repara = dia;
      let n = 0;
      for (const id of R.huecos) { const h = e.huecos[id]; if (h && !h.roto && h.tablas < AJ.huecos.barricada.max) { h.tablas++; h.vida = AJ.huecos.barricada.vidaTabla; n++; } }
      e.eventos.push({ tipo: 'reparado', n });
    },
    // si estás dentro del refugio, te cura y te baja la infección
    medica(AJ, e, R, dt) {
      const J = e.jugador, M = AJ.rescates.medica;
      if (!dentro(R, J.x, J.z)) return;
      J.vida = Math.min(J.max, J.vida + M.vida * dt); J.infeccion = Math.max(0, J.infeccion - M.infeccion * dt);
    },
  };
})(ZOM);

;
// Fans of Zombies · LOS COCHES (dominio): coches que se conducen. Cada uno tiene su llave (llavero: e.llaves), que se encuentra
// registrando su guantera o, a veces, en una casa (la de un coche cercano); gasolina, que se gasta al andar y se repone con un bidón (G);
// y piezas que se gastan al chocar y al atropellar (js/coches-piezas.js). Al conducir el motor hace mucho ruido y los fans que pillas salen
// despedidos. Si vas despacio (o sin cristales) te pueden morder por la ventanilla; de noche, los faros atraen a los de delante. Cifras en AJ.coches.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const C = (AJ) => AJ.coches;
  Z.cocheDe = (e, id) => (e.coches || []).find((c) => c.id === id) || null;
  Z.nuevoCoche = function (AJ, e, op, azar) {
    const K = C(AJ), c = { id: op.id, x: op.x, z: op.z, a: op.a || 0, color: op.color || 0, v: 0, gas: Math.round(azar() * K.gasInicial * 100) / 100, piezas: Z.nuevasPiezas(AJ, azar), faros: false };   // las piezas: js/coches-piezas.js
    (e.coches || (e.coches = [])).push(c);
    return c;
  };
  // los coches de un trozo nuevo (sus coches aparcados pasan a conducibles)
  Z.ponCochesTrozo = function (AJ, e, P, azar) { P.coches.forEach((k, i) => Z.nuevoCoche(AJ, e, { id: P.clave + 'c' + i, x: k.x, z: k.z, a: k.giro + Math.PI / 2, color: k.color }, azar)); };
  // tras registrar: en la guantera de un coche puede estar su llave; en un armario o una cocina, la de algún coche cercano
  Z.buscaLlave = function (AJ, e, sitio, tipo, azar) {
    const K = C(AJ), ll = e.llaves || (e.llaves = {});
    if (sitio.startsWith('car:')) { const id = sitio.slice(4); if (!ll[id] && azar() < K.llaveGuantera) dalaLlave(e, id, 'guantera'); return; }
    if (!K.llaveEnCasa[tipo] || azar() >= K.llaveEnCasa[tipo]) return;
    const J = e.jugador, sin = (e.coches || []).filter((c) => !ll[c.id] && Z.cocheVivo(AJ, c) && Z.dist(c.x, c.z, J.x, J.z) < K.llaveRadio).sort((a, b) => Z.dist(a.x, a.z, J.x, J.z) - Z.dist(b.x, b.z, J.x, J.z));
    if (sin.length) dalaLlave(e, sin[0].id, 'casa');
  };
  function dalaLlave(e, id, donde) { e.llaves[id] = true; e.eventos.push({ tipo: 'llave', coche: id, donde }); }

  Z.subeCoche = function (AJ, e, id, azar) {
    const c = Z.cocheDe(e, id), J = e.jugador;
    if (!c || Z.dist(c.x, c.z, J.x, J.z) > C(AJ).alcance) return Z.error('nadaCerca');
    if (!(e.llaves || {})[id]) return Z.error('sinLlave');
    const arranca = Z.arranca(AJ, c, azar);              // batería, motor y ruedas (js/coches-piezas.js)
    if (!arranca.ok) return arranca;
    J.conduce = id; J.agacha = false; J.registra = J.clava = J.desmonta = null; c.v = 0;
    e.eventos.push({ tipo: 'subeCoche', gas: c.gas });
    return Z.ok(c);
  };
  // bajar: te pones al lado del coche (a la izquierda; si no cabe, a la derecha o detrás)
  Z.bajaCoche = function (AJ, e, mundo) {
    const J = e.jugador, c = Z.cocheDe(e, J.conduce);
    if (!c) { J.conduce = null; return Z.error('nadaCerca'); }
    J.conduce = null; c.v = 0; c.faros = false;              // al bajar se apagan los faros
    for (const ang of [Math.PI / 2, -Math.PI / 2, Math.PI]) {
      const x = c.x + Math.sin(c.a + ang) * 2, z = c.z + Math.cos(c.a + ang) * 2;
      if (!mundo.choca || !mundo.choca(x, z, AJ.jugador.radio)) { J.x = x; J.z = z; break; }
    }
    e.eventos.push({ tipo: 'bajaCoche' });
    return Z.ok(c);
  };
  Z.reposta = function (AJ, e, id) {
    const c = Z.cocheDe(e, id), J = e.jugador;
    if (!c || Z.dist(c.x, c.z, J.x, J.z) > C(AJ).alcance) return Z.error('nadaCerca');
    if (c.gas >= 1) return Z.error('tanqueLleno');
    if (!Z.gastaLleva(J, 'gasolina', 1).ok) return Z.error('sinGasolina');
    c.gas = Math.min(1, c.gas + C(AJ).bidon);
    e.eventos.push({ tipo: 'reposta', gas: c.gas });
    return Z.ok(c.gas);
  };
  // cada fotograma al volante: acelerar (W), frenar o marcha atrás (S), girar (A/D); choques, atropellos, gasolina y ruido
  Z.pasoCoche = function (AJ, e, dt, ent, mundo, azar, horas) {
    const J = e.jugador, c = Z.cocheDe(e, J.conduce), K = C(AJ);
    if (!c) { J.conduce = null; return; }
    const D = Z.conduccion(AJ, c), gas = c.gas > 0 && Z.cocheVivo(AJ, c) ? -ent.mz : 0;   // lo que dejan las piezas (js/coches-piezas.js)
    c.v += (gas * (gas > 0 ? K.acelera : K.frena * D.frena) - c.v * K.roce) * dt;
    c.v = Math.max(-K.atras, Math.min(K.maxima * D.maxima, c.v));
    if (Math.abs(c.v) > 0.3) c.a -= ent.mx * K.giro * D.giro * dt * Math.sign(c.v) * Math.min(1, Math.abs(c.v) / 4);
    const choca = mundo.mueve(c, Math.sin(c.a) * c.v * dt, Math.cos(c.a) * c.v * dt, K.radio);
    if (choca && Math.abs(c.v) > 2) choque(AJ, e, c, azar);
    c.gas = Math.max(0, c.gas - Math.abs(c.v) * dt * K.consumo);
    Z.pasoBateria(AJ, c, horas || 0);
    atropella(AJ, e, c);
    if (c.faros && (c.tFaros = (c.tFaros || 0) - dt) <= 0) { c.tFaros = 1; farosAtraen(AJ, e, c); }
    J.x = c.x; J.z = c.z; J.a = c.a;
    if ((c.tRuido = (c.tRuido || 0) - dt) <= 0) { c.tRuido = 0.5; Z.haceRuido(AJ, e, c.x, c.z, K.ruido + Math.abs(c.v) * K.ruidoVel, 'jugador'); }
  };
  // un choque: gasta piezas y, si es fuerte, te rompe una pierna (js/heridas.js)
  function choque(AJ, e, c, azar) {
    const v = Math.abs(c.v);
    Z.gastaPiezas(AJ, c, v * C(AJ).danoChoque, azar);
    e.eventos.push({ tipo: 'choque', v });
    if (azar) Z.choqueHiere(AJ, e, v, azar);
    c.v *= -0.25;
  }
  // de noche, los fans tranquilos que quedan delante de los faros los ven y van hacia el coche
  function farosAtraen(AJ, e, c) {
    const P = C(AJ).piezas;
    if (!Z.esNoche(AJ, e.min)) return;
    for (const zb of Z.vivos(e)) {
      const d = Z.dist(zb.x, zb.z, c.x, c.z), ang = Math.abs(((Math.atan2(zb.x - c.x, zb.z - c.z) - c.a) % 6.2832 + 9.4248) % 6.2832 - 3.1416);
      if (zb.estado === 'vaga' && d < P.farosAlcance && ang < P.farosCono) { zb.estado = 'oye'; zb.obj = { x: c.x, z: c.z }; zb.olvida = AJ.ia.olvida; }
    }
  }
  function atropella(AJ, e, c) {
    const K = C(AJ), v = Math.abs(c.v);
    if (v < K.atropellaDesde) return;
    for (const zb of Z.vivos(e)) {
      if (Z.dist(zb.x, zb.z, c.x, c.z) > K.radio + zb.T.radio + 0.3) continue;
      Z.golpeaZombi(AJ, e, zb, v * K.atropello);
      const d = Z.dist(zb.x, zb.z, c.x, c.z) || 1; zb.x += (zb.x - c.x) / d * 1.5; zb.z += (zb.z - c.z) / d * 1.5; zb.derribado = zb.vida > 0; zb.aturdido = 1.2;
      Z.gastaPiezas(AJ, c, zb.T.pesado ? 6 : 1.5, null); c.v *= zb.T.pesado ? 0.4 : 0.85;
      e.eventos.push({ tipo: 'atropello', id: zb.id, x: zb.x, z: zb.z });
    }
  }
})(ZOM);

;
// Fans of Zombies · LAS PIEZAS DE LOS COCHES (dominio, ADR 083): cada coche tiene motor, 4 ruedas, batería, frenos y cristales (de 0 a
// 100, o null si se ha quitado) en c.piezas. El motor manda en lo que corre y en si arranca; una rueda pinchada (a 0 o sin ella) hace
// que gire mal y corra menos; la batería se gasta al arrancar y con los faros y se carga conduciendo; los frenos, lo que frena; con los
// cristales rotos te muerden aunque vayas deprisa. Los choques y atropellos las gastan. Con una llave inglesa se quitan y se ponen
// (son objetos de la mochila, con su estado en «dur»), el motor se desmonta en piezas de motor y con ellas se repara. La habilidad
// de mecánica cuida las piezas al quitarlas y arregla más. Cifras en AJ.coches.piezas.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const P = (AJ) => AJ.coches.piezas;
  // el objeto de cada pieza (el motor no se lleva: se desmonta en piezas de motor)
  const OBJETO = { bateria: 'bateria', frenos: 'frenos', cristales: 'parabrisas', rueda: 'rueda' };
  Z.PIEZAS_COCHE = ['motor', 'rueda', 'bateria', 'frenos', 'cristales'];
  // piezas de un coche abandonado: gastadas al azar
  Z.nuevasPiezas = function (AJ, azar) {
    const K = P(AJ), v = () => Math.round(100 - azar() * K.desgasteInicial);
    return { motor: v(), ruedas: [v(), v(), v(), v()], bateria: Math.round(azar() * 100), frenos: v(), cristales: v() };
  };
  // las piezas de un coche (los de partidas de antes, que solo tenían «daño», se pasan aquí la primera vez)
  Z.piezas = function (AJ, c) {
    if (!c.piezas) { const v = Math.max(0, 100 - (c.dano || 0)); c.piezas = { motor: v, ruedas: [v, v, v, v], bateria: 60, frenos: v, cristales: v }; }
    return c.piezas;
  };
  const val = (x) => x || 0;
  const pinchada = (p) => p.ruedas.some((r) => val(r) <= 0);
  // lo que el estado de las piezas cambia al conducir
  Z.conduccion = function (AJ, c) {
    const p = Z.piezas(AJ, c), K = P(AJ), rueda = pinchada(p) ? K.pinchada : 1;
    return { maxima: (K.motorMin + (1 - K.motorMin) * val(p.motor) / 100) * rueda, giro: rueda, frena: K.frenosMin + (1 - K.frenosMin) * val(p.frenos) / 100 };
  };
  Z.cocheVivo = (AJ, c) => val(Z.piezas(AJ, c).motor) > 0;
  // arrancar al subir: sin batería o con el motor roto no arranca; con el motor muy gastado, a veces no
  Z.arranca = function (AJ, c, azar) {
    const p = Z.piezas(AJ, c), K = P(AJ);
    if (val(p.motor) <= 0) return Z.error('cocheRoto');
    if (val(p.bateria) < K.arranque) return Z.error('sinBateria');
    if (p.ruedas.some((r) => r == null)) return Z.error('sinRueda');
    p.bateria -= K.arranque;
    if (val(p.motor) < K.motorFalla && azar && azar() < K.fallaArranque) return Z.error('noArranca');
    return Z.ok(true);
  };
  // ¿llega el mordisco de un fan al volante? Con los cristales bien, solo si vas despacio
  Z.alcanzaVentanilla = function (AJ, e) {
    const c = e.jugador.conduce && Z.cocheDe(e, e.jugador.conduce);
    if (!c) return true;
    return val(Z.piezas(AJ, c).cristales) < P(AJ).cristalRoto || Math.abs(c.v) < P(AJ).despacio;
  };
  // lo que gasta un choque (motor, una rueda y los cristales) o un atropello (cristales y motor)
  Z.gastaPiezas = function (AJ, c, cuanto, azar) {
    const p = Z.piezas(AJ, c), baja = (x, f) => (x == null ? null : Math.max(0, x - cuanto * f));
    p.motor = baja(p.motor, 1); p.cristales = baja(p.cristales, 0.6);
    if (azar) { const i = Math.floor(azar() * 4); p.ruedas[i] = baja(p.ruedas[i], 0.8); }
  };
  // la batería: los faros la gastan y conducir la carga (por horas de juego)
  Z.pasoBateria = function (AJ, c, horas) {
    const p = Z.piezas(AJ, c), K = P(AJ);
    if (p.bateria == null) { c.faros = false; return; }
    p.bateria = Math.max(0, Math.min(100, p.bateria + (Math.abs(c.v) > 1 ? K.carga : 0) * horas - (c.faros ? K.farosGasta : 0) * horas));
    if (p.bateria <= 0) c.faros = false;
  };
  Z.cambiaFaros = function (AJ, e) {
    const c = e.jugador.conduce && Z.cocheDe(e, e.jugador.conduce);
    if (!c) return Z.error('nadaCerca');
    if (!c.faros && val(Z.piezas(AJ, c).bateria) <= 0) return Z.error('sinBateria');
    c.faros = !c.faros;
    e.eventos.push({ tipo: 'faros', on: c.faros });
    return Z.ok(c.faros);
  };

  /* ---------- quitar, poner y reparar (con llave inglesa, a pie y al lado del coche) ---------- */
  function junto(AJ, e, id) {
    const c = Z.cocheDe(e, id), J = e.jugador;
    if (!c || J.conduce || Z.dist(c.x, c.z, J.x, J.z) > AJ.coches.alcance + 1.5) return Z.error('nadaCerca');
    if (!Z.lleva(J, 'llaveInglesa')) return Z.error('sinLlaveInglesa');
    return Z.ok(c);
  }
  const ruedaMala = (pieza, i) => pieza === 'rueda' && !(Number.isInteger(i) && i >= 0 && i < 4);
  const hueco = (p, pieza, i) => (pieza === 'rueda' ? p.ruedas[i] : p[pieza]);
  const ponHueco = (p, pieza, i, v) => { if (pieza === 'rueda') p.ruedas[i] = v; else p[pieza] = v; };
  // quitar una pieza (i = qué rueda): va a tus bolsas (o al suelo) con su estado, algo gastado al quitarla
  Z.quitaPieza = function (AJ, e, id, pieza, i, azar) {
    const r = junto(AJ, e, id);
    if (!r.ok) return r;
    const p = Z.piezas(AJ, r.valor), v = hueco(p, pieza, i);
    if (!OBJETO[pieza] || ruedaMala(pieza, i) || v == null) return Z.error('noEsta', { pieza });
    const dur = Math.max(0, Math.round(v - azar() * P(AJ).gastaQuitar * Z.menos(AJ, e.jugador, 'mecanica', 'cuida')));
    ponHueco(p, pieza, i, null);
    if (Z.meterLleva(AJ, e.jugador, OBJETO[pieza], 1, dur)) Z.dejaEnSitio(e, { id: OBJETO[pieza], n: 1, dur }, AJ);
    Z.ganaXp(AJ, e, 'mecanica', 'pieza');
    e.eventos.push({ tipo: 'pieza', accion: 'quita', pieza });
    return Z.ok(dur);
  };
  // poner en un hueco vacío la mejor pieza de ese tipo que lleves
  Z.ponPieza = function (AJ, e, id, pieza, i) {
    const r = junto(AJ, e, id);
    if (!r.ok) return r;
    const p = Z.piezas(AJ, r.valor), J = e.jugador;
    if (!OBJETO[pieza] || ruedaMala(pieza, i)) return Z.error('noSePone', { pieza });   // el motor no se pone: se repara
    if (hueco(p, pieza, i) != null) return Z.error('yaPuesta', { pieza });
    const mejor = Z.bolsas(J).flatMap((m) => m.piezas.filter((q) => q.id === OBJETO[pieza]).map((q) => ({ m, q }))).sort((a, b) => b.q.dur - a.q.dur)[0];
    if (!mejor) return Z.error('faltan', { faltan: [[OBJETO[pieza], 1]] });
    Z.sacar(mejor.m, mejor.q.uid);
    ponHueco(p, pieza, i, mejor.q.dur);
    Z.ganaXp(AJ, e, 'mecanica', 'pieza');
    e.eventos.push({ tipo: 'pieza', accion: 'pon', pieza });
    return Z.ok(mejor.q.dur);
  };
  // desmontar el motor: da una pieza de motor por cada tramo de estado que le quedaba, y queda a 0
  Z.desmontaMotor = function (AJ, e, id) {
    const r = junto(AJ, e, id);
    if (!r.ok) return r;
    const p = Z.piezas(AJ, r.valor), n = Math.floor(val(p.motor) / P(AJ).porPieza);
    if (!n) return Z.error('motorRoto');
    p.motor = 0;
    const queda = Z.meterLleva(AJ, e.jugador, 'piezasMotor', n);
    if (queda) Z.dejaEnSitio(e, { id: 'piezasMotor', n: queda }, AJ);
    Z.ganaXp(AJ, e, 'mecanica', 'repara');
    e.eventos.push({ tipo: 'pieza', accion: 'desmonta', pieza: 'motor' });
    return Z.ok(n);
  };
  // reparar el motor con una pieza de motor (más con mecánica)
  Z.reparaMotor = function (AJ, e, id) {
    const r = junto(AJ, e, id);
    if (!r.ok) return r;
    const p = Z.piezas(AJ, r.valor);
    if (val(p.motor) >= 100) return Z.error('noHaceFalta');
    if (!Z.gastaLleva(e.jugador, 'piezasMotor', 1).ok) return Z.error('faltan', { faltan: [['piezasMotor', 1]] });
    p.motor = Math.min(100, val(p.motor) + P(AJ).repara * Z.mas(AJ, e.jugador, 'mecanica', 'arregla'));
    Z.ganaXp(AJ, e, 'mecanica', 'repara');
    e.eventos.push({ tipo: 'pieza', accion: 'repara', pieza: 'motor' });
    return Z.ok(p.motor);
  };

  /* ---------- el maletero ---------- */
  // las casillas que ocupa una lista de cosas (un montón ocupa la forma de su objeto)
  Z.casillasDe = (AJ, lista) => lista.reduce((s, c) => s + Z.formaDe(AJ, c.id).c.length * Math.ceil((c.n || 1) / ((AJ.objetos[c.id] && AJ.objetos[c.id].max) || 1)), 0);
  Z.esMaletero = (id) => typeof id === 'string' && id.startsWith('trunk:');
  Z.cabeEnMaletero = (AJ, lista, cosa) => Z.casillasDe(AJ, lista.concat([cosa])) <= AJ.coches.maletero;
})(ZOM);

;
// Fans of Zombies · LAS ESTACIONES (dominio): el año pasa con los días (AJ.estaciones.dias por estación, empieza en invierno) y cada
// estación cambia el juego: cuándo amanece y anochece, el hambre y la sed, si dejas huellas, cuánto se oye lo que haces (la lluvia tapa,
// las hojas crujen), cuánto ven y corren los fans, si la carne se pudre y qué da el huerto. Al cambiar, un aviso (e.estacion). ADR 076.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const E = (AJ) => AJ.estaciones;
  Z.estacionDe = (AJ, min) => E(AJ).orden[Math.floor((Z.diaDe(min) - 1) / E(AJ).dias) % E(AJ).orden.length];
  Z.estacion = (AJ, min) => E(AJ)[Z.estacionDe(AJ, min)];
  Z.amanece = (AJ, min) => Z.estacion(AJ, min).amanece;
  Z.anochece = (AJ, min) => Z.estacion(AJ, min).anochece;
  // el día del año en que cambia de estación: aviso con su parche de Microblizz
  Z.pasoEstacion = function (AJ, e) {
    const k = Z.estacionDe(AJ, e.min);
    if (e.estacion === k) return;
    const antes = e.estacion; e.estacion = k;
    if (antes) e.eventos.push({ tipo: 'estacion', estacion: k });
  };
  // el ruido que haces según el tiempo (la lluvia lo tapa) y los pasos (las hojas secas crujen)
  Z.ruidoEstacion = (AJ, e, r) => r * Z.estacion(AJ, e.min).ruido * Z.lluviaRopa(AJ, e.jugador, Z.estacion(AJ, e.min));   // el chubasquero (js/equipo.js)
  Z.pasosEstacion = (AJ, e) => Z.estacion(AJ, e.min).pasos;
  // qué tabla de botín usa un sitio: el huerto da según la estación
  Z.tipoBotin = (AJ, e, tipo) => (tipo === 'huerto' ? 'huerto_' + Z.estacionDe(AJ, e.min) : tipo);
  // ¿sale podrida la carne? sin luz siempre; en verano, a veces
  Z.carnePodrida = (AJ, e, azar) => e.sinLuz || azar() < (Z.estacion(AJ, e.min).pudre || 0);
})(ZOM);

;
// Fans of Zombies · LA ROPA Y LA MOCHILA (dominio, ADR 079): lo que llevas puesto (J.equipo: cabeza, cuerpo, piernas, pies y la
// mochila), ponerse y quitarse las cosas, cambiar de mochila (lo que no cabe en la nueva se queda en el sitio o en el suelo), coser
// con tela, lo que gasta cada mordisco y lo que hace la ropa (frío, calor, mordiscos en la parte que tapa, huellas, ruido y aguante).
// Las cifras están en AJ.ropa, AJ.vestir y AJ.mochilas.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  // las bolsas de un superviviente nuevo: la mochila de partida (JunkCoon, una fila más), la riñonera y los bolsillos
  Z.nuevoEquipo = function (AJ, A) {
    const M = AJ.mochilas[AJ.mochilaInicio], filaExtra = A.mochilaExtra || 0;
    return {
      equipo: { cabeza: null, cuerpo: null, piernas: null, pies: null, mochila: AJ.mochilaInicio },
      mochila: Z.nuevaMochila(M.w, M.h + filaExtra), rinonera: Z.nuevaMochila(AJ.rinonera.w, AJ.rinonera.h), bolsillos: Z.nuevaMochila(AJ.bolsillos.w, AJ.bolsillos.h, true), filaExtra,
    };
  };
  // las partidas de antes de la ropa (mochila de 6 x 5): pasan a la de mudanza, que es más grande, así no se pierde nada
  Z.pasaEquipo = function (AJ, J) {
    if (J.equipo) return;
    const M = AJ.mochilas.mochilaG, filaExtra = J.A.mochilaExtra || 0;
    J.equipo = { cabeza: null, cuerpo: null, piernas: null, pies: null, mochila: 'mochilaG' };
    J.mochila.w = Math.max(J.mochila.w, M.w); J.mochila.h = Math.max(J.mochila.h, M.h + filaExtra); J.filaExtra = filaExtra;
    J.rinonera = Z.nuevaMochila(AJ.rinonera.w, AJ.rinonera.h); J.bolsillos = Z.nuevaMochila(AJ.bolsillos.w, AJ.bolsillos.h, true);
  };
  Z.esRopa = (AJ, id) => !!AJ.ropa[id];
  Z.esMochila = (AJ, id) => !!AJ.mochilas[id];
  const AJ_HUECOS = ['cabeza', 'cuerpo', 'piernas', 'pies'];
  Z.puesto = (J) => AJ_HUECOS.map((h) => J.equipo && J.equipo[h]).filter(Boolean);

  // ponerse algo: desde una de tus bolsas ({ bolsa, uid }) o desde el sitio abierto ({ i })
  Z.ponerse = function (AJ, e, desde) {
    const id = idDe(e, desde);
    if (!id) return Z.error('noEsta');
    if (!Z.esRopa(AJ, id) && !Z.esMochila(AJ, id)) return Z.error('noSePone', { id });   // lo demás no se toca
    const cosa = tomar(e, desde);
    return Z.ok(Z.esRopa(AJ, id) ? ponPrenda(AJ, e, cosa) : cambiaMochila(AJ, e, cosa));
  };
  // qué hay en ese sitio (sin cogerlo)
  function idDe(e, desde) {
    if (desde.bolsa) { const m = e.jugador[desde.bolsa], p = m && Z.pieza(m, desde.uid); return p && p.id; }
    const lista = e.abierto && e.contenidos[e.abierto], c = lista && lista[desde.i];
    return c && c.id;
  }
  // coge una (la ropa y las mochilas no se apilan) de donde esté, sin dejarla en ningún sitio todavía
  function tomar(e, desde) {
    if (desde.bolsa) return Z.sacar(e.jugador[desde.bolsa], desde.uid).valor;
    const lista = e.contenidos[e.abierto], c = lista[desde.i];
    if (c.n > 1) c.n--; else lista.splice(desde.i, 1);
    return c.dur != null ? { id: c.id, n: 1, dur: c.dur } : { id: c.id, n: 1 };
  }
  // la prenda va a su hueco; la que llevabas ahí, a tus bolsas (o al sitio o al suelo si no cabe)
  function ponPrenda(AJ, e, cosa) {
    const J = e.jugador, h = AJ.ropa[cosa.id].hueco, antes = J.equipo[h];
    J.equipo[h] = { id: cosa.id, dur: cosa.dur ?? AJ.ropa[cosa.id].dur };
    if (antes) guardaOSuelta(AJ, e, { id: antes.id, n: 1, dur: antes.dur });
    e.eventos.push({ tipo: 'viste', id: cosa.id });
    return h;
  }
  function guardaOSuelta(AJ, e, cosa) { if (Z.meterLleva(AJ, e.jugador, cosa.id, 1, cosa.dur)) Z.dejaEnSitio(e, cosa, AJ); }
  // la mochila nueva: lo de la vieja pasa a la nueva (lo grande primero; si no, a la riñonera o los bolsillos); lo que no cabe y la
  // mochila vieja se quedan en el sitio
  function cambiaMochila(AJ, e, cosa) {
    const J = e.jugador, M = AJ.mochilas[cosa.id], vieja = J.mochila, antes = J.equipo.mochila;
    J.mochila = Z.nuevaMochila(M.w, M.h + (J.filaExtra || 0)); J.equipo.mochila = cosa.id;
    const cosas = vieja.piezas.slice().sort((a, b) => Z.formaDe(AJ, b.id).c.length - Z.formaDe(AJ, a.id).c.length);
    for (const p of cosas) { const queda = Z.meterLleva(AJ, J, p.id, p.n, p.dur); if (queda) Z.dejaEnSitio(e, p.dur != null ? { id: p.id, n: queda, dur: p.dur } : { id: p.id, n: queda }, AJ); }   // la nueva, luego la riñonera y los bolsillos
    if (antes) Z.dejaEnSitio(e, { id: antes, n: 1 }, AJ);
    e.eventos.push({ tipo: 'viste', id: cosa.id });
    return 'mochila';
  }
  // quitarse una prenda: a tus bolsas, o al sitio o al suelo si no cabe. La mochila no se quita (se cambia por otra)
  Z.quitarse = function (AJ, e, hueco) {
    const J = e.jugador, p = AJ_HUECOS.includes(hueco) && J.equipo && J.equipo[hueco];
    if (!p) return Z.error('noEsta', { hueco });
    J.equipo[hueco] = null;
    guardaOSuelta(AJ, e, { id: p.id, n: 1, dur: p.dur });
    return Z.ok(p.id);
  };
  // coser: con una tela, la prenda más gastada que llevas puesta recupera AJ.vestir.coser
  Z.coser = function (AJ, e) {
    const J = e.jugador, p = Z.puesto(J).filter((q) => q && q.dur < AJ.ropa[q.id].dur).sort((a, b) => a.dur / AJ.ropa[a.id].dur - b.dur / AJ.ropa[b.id].dur)[0];
    if (!p) return Z.error('nadaQueCoser');
    if (!Z.gastaLleva(J, 'tela', 1).ok) return Z.error('faltan', { faltan: [['tela', 1]] });
    p.dur = Math.min(AJ.ropa[p.id].dur, p.dur + AJ.vestir.coser);
    e.eventos.push({ tipo: 'cose', id: p.id });
    return Z.ok(p.id);
  };
  // cada mordisco gasta todo lo que llevas puesto; lo que llega a cero se rompe
  Z.gastaRopa = function (AJ, e) {
    const J = e.jugador;
    if (!J.equipo) return;
    for (const h of AJ_HUECOS) {
      const p = J.equipo[h];
      if (!p || (p.dur -= AJ.vestir.gastaMordisco) > 0) continue;
      J.equipo[h] = null; e.eventos.push({ tipo: 'ropaRota', id: p.id });
    }
  };

  /* ---------- lo que hace la ropa ---------- */
  // la suma de un efecto en todo lo que llevas puesto
  Z.ropa = (AJ, J, que) => AJ_HUECOS.reduce((s, h) => s + ((J.equipo && J.equipo[h] && AJ.ropa[J.equipo[h].id][que]) || 0), 0);
  // el hambre de la estación: el frío del invierno (hambre > 1) se quita con ropa de abrigo
  Z.hambreRopa = (AJ, J, E) => (E.hambre > 1 ? 1 + (E.hambre - 1) * (1 - Math.min(1, Z.ropa(AJ, J, 'frio'))) : E.hambre);
  // la sed de la estación: en verano (sed > 1) el abrigo da más
  Z.sedRopa = (AJ, J, E) => (E.sed > 1 ? E.sed * (1 + Z.ropa(AJ, J, 'calor')) : E.sed);
  // lo que queda del daño de un mordisco y de la probabilidad de infección
  // lo que protege la ropa de una parte del cuerpo (js/heridas.js): la cabeza, el gorro o casco; el torso y los brazos, lo del cuerpo;
  // las piernas, el pantalón
  const HUECO_PARTE = { cabeza: 'cabeza', torso: 'cuerpo', brazoI: 'cuerpo', brazoD: 'cuerpo', piernaI: 'piernas', piernaD: 'piernas' };
  Z.ropaEn = (AJ, J, parte, que) => { const p = J.equipo && J.equipo[HUECO_PARTE[parte]]; return (p && AJ.ropa[p.id][que]) || 0; };
  // lo que queda del daño de un mordisco en esa parte
  Z.mordiscoRopa = (AJ, J, parte) => 1 - Math.min(AJ.vestir.danoMax, Z.ropaEn(AJ, J, parte, 'dano'));
  // tus pasos (zapatillas) y tus ruidos con lluvia (chubasquero)
  Z.pasosRopa = (AJ, J) => 1 - Math.min(0.9, Z.ropa(AJ, J, 'pasos'));
  Z.lluviaRopa = (AJ, J, E) => (E.ruido < 1 ? 1 - Math.min(0.9, Z.ropa(AJ, J, 'lluvia')) : 1);
  // cada cuántos pasos dejas una huella (MadSquirrel y las botas de nieve: menos)
  Z.cadaHuella = (AJ, J) => Math.max(1, Math.round(1 / ((J.A.huellas || 1) * (1 - Math.min(0.9, Z.ropa(AJ, J, 'huellas'))))));
  // lo que gasta correr: el chándal ayuda; en el barro de la primavera cansa más, salvo con botas de goma
  Z.correrRopa = (AJ, J, E) => (1 - Math.min(0.9, Z.ropa(AJ, J, 'correr'))) * (E.barro && !Z.ropa(AJ, J, 'barro') ? E.barro : 1);
  // la mochila de mudanza pesa
  Z.velMochila = (AJ, J) => (J.equipo && AJ.mochilas[J.equipo.mochila] && AJ.mochilas[J.equipo.mochila].vel) || 1;
})(ZOM);

;
// Fans of Zombies · LAS HERIDAS (dominio, ADR 082): el cuerpo tiene 6 partes y cada una puede tener heridas (arañazo, corte, corte
// profundo, mordisco y fractura) en J.heridas = [{ id, parte, tipo, t, cura, venda, desinf, puntos, tablilla, tirado, protege }].
// Las heridas sangran hasta vendarlas (el corte profundo, hasta coserlo), se curan solas con el tiempo si la venda no está sucia, duelen
// (el dolor tiembla la puntería; los analgésicos lo quitan) y una hora después de hacerse se sabe si infectan (el desinfectante baja el
// riesgo). Pierna herida: vas más lento; brazo herido: pegas más flojo. Las cifras están en AJ.cuerpo.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const PARTES = ['cabeza', 'torso', 'brazoI', 'brazoD', 'piernaI', 'piernaD'];
  Z.PARTES = PARTES;
  Z.heridasEn = (J, parte) => (J.heridas || []).filter((h) => h.parte === parte);

  // una herida nueva en una parte. protege = lo que la ropa de esa parte quita al riesgo de infección (se mira al hacerla)
  Z.hiere = function (AJ, e, parte, tipo, protege) {
    const J = e.jugador;
    if (!PARTES.includes(parte) || !AJ.cuerpo.heridas[tipo]) return Z.error('noEsHerida', { parte, tipo });
    if (!J.heridas) J.heridas = [];
    const h = { id: ++e.ultimoId, parte, tipo, t: 0, cura: 0, venda: null, desinf: false, puntos: false, tablilla: false, tirado: tipo === 'fractura', protege: protege || 0 };
    J.heridas.push(h);
    e.eventos.push({ tipo: 'herida', parte, herida: tipo });
    return Z.ok(h);
  };
  // un mordisco de un fan: dónde cae, si la ropa de esa parte lo para, qué herida deja y, si es la ballena, si te rompe algo.
  // Devuelve la parte (o null si la ropa lo ha parado del todo) para saber cuánto daño hace
  Z.muerdeEn = function (AJ, e, zb, azar) {
    const C = AJ.cuerpo, J = e.jugador, parte = Z.sortea(C.dondeMuerden, azar);
    if (azar() < Math.min(C.paraMax, Z.ropaEn(AJ, J, parte, 'para'))) { e.eventos.push({ tipo: 'ropaPara', parte }); return null; }
    let tipo = Z.sortea(C.queHerida, azar);
    if (tipo === 'corte' && azar() < C.profundo) tipo = 'profundo';
    Z.hiere(AJ, e, parte, tipo, Z.ropaEn(AJ, J, parte, 'infeccion'));
    if (zb.T.fractura && parte !== 'cabeza' && parte !== 'torso' && azar() < C.fracturaBallena) Z.hiere(AJ, e, parte, 'fractura');
    return parte;
  };
  // un choque fuerte con el coche te rompe una pierna (la del lado que toque)
  Z.choqueHiere = function (AJ, e, v, azar) {
    if (v < AJ.cuerpo.fracturaChoque) return;
    const parte = azar() < 0.5 ? 'piernaI' : 'piernaD';
    if (!Z.heridasEn(e.jugador, parte).some((h) => h.tipo === 'fractura')) Z.hiere(AJ, e, parte, 'fractura');
  };

  /* ---------- con el tiempo ---------- */
  const sucia = (AJ, h) => !!h.venda && h.venda.t >= AJ.cuerpo.vendaSucia;
  // lo que sangra una herida por hora
  Z.sangraDe = function (AJ, h) {
    const T = AJ.cuerpo.heridas[h.tipo];
    if (h.tipo === 'profundo') return h.puntos ? 0 : h.venda ? T.sangra * AJ.cuerpo.vendaProfundo : T.sangra;
    return h.venda || (T.paraSolo && h.t >= T.paraSolo) ? 0 : T.sangra;   // el arañazo deja de sangrar solo
  };
  Z.sangra = (AJ, J) => (J.heridas || []).reduce((s, h) => s + Z.sangraDe(AJ, h), 0);
  Z.pasoHeridas = function (AJ, e, horas, azar) {
    const J = e.jugador;
    J.analgesico = Math.max(0, (J.analgesico || 0) - horas);
    if (!J.heridas || !horas) return;
    for (const h of J.heridas) pasoHerida(AJ, e, h, horas, azar);
    const curadas = J.heridas.filter((h) => h.cura >= AJ.cuerpo.heridas[h.tipo].cura);
    for (const h of curadas) e.eventos.push({ tipo: 'curada', parte: h.parte, herida: h.tipo });
    J.heridas = J.heridas.filter((h) => !curadas.includes(h));
    Z.dana(e, Z.sangra(AJ, J) * horas, 'sangra');
  };
  function pasoHerida(AJ, e, h, horas, azar) {
    h.t += horas;
    if (h.venda) { const antes = sucia(AJ, h); h.venda.t += horas; if (!antes && sucia(AJ, h)) e.eventos.push({ tipo: 'vendaSucia', parte: h.parte }); }
    if (!sucia(AJ, h) && Z.sangraDe(AJ, h) === 0) h.cura += horas;   // se cura sin sangrar y sin venda sucia
    if (!h.tirado && h.t >= AJ.cuerpo.desinfecta.hora) tiraInfeccion(AJ, e, h, azar);
  }
  // una hora después de hacerse: ¿infecta? (mordisco casi siempre, corte a veces, arañazo poco; el desinfectante y la ropa lo bajan)
  function tiraInfeccion(AJ, e, h, azar) {
    const J = e.jugador, C = AJ.cuerpo, D = C.desinfecta;
    h.tirado = true;
    const desinf = h.desinf ? (h.tipo === 'mordisco' ? D.mordisco : D.baja) : 1;
    const p = C.heridas[h.tipo].infecta * desinf * (1 - Math.min(1, h.protege)) * (J.A.infeccion || 1);
    if (J.infeccion > 0 || azar() >= p) return;
    J.infeccion = 1; e.eventos.push({ tipo: 'infectado', parte: h.parte });
  }

  /* ---------- curarse ---------- */
  // lo que se puede hacer a una herida: vendar (o cambiar la venda sucia), desinfectar, coser (corte profundo) y entablillar (fractura)
  const CURAS = {
    vendar: { cosa: 'venda', vale: (AJ, h) => h.tipo !== 'fractura' && !h.puntos && (!h.venda || sucia(AJ, h)), haz: (h) => { h.venda = { t: 0 }; } },
    desinfectar: { cosa: 'desinfectante', vale: (AJ, h) => h.tipo !== 'fractura' && !h.desinf && !h.tirado, haz: (h) => { h.desinf = true; } },   // solo sirve antes de la hora
    puntos: { cosa: 'aguja', vale: (AJ, h) => h.tipo === 'profundo' && !h.puntos, haz: (h) => { h.puntos = true; } },
    tablilla: { cosa: 'tablilla', vale: (AJ, h) => h.tipo === 'fractura' && !h.tablilla, haz: (h) => { h.tablilla = true; } },
  };
  Z.CURAS = Object.keys(CURAS);
  Z.puedeCurar = (AJ, h, accion) => !!CURAS[accion] && CURAS[accion].vale(AJ, h);
  Z.cura = function (AJ, e, id, accion) {
    const J = e.jugador, h = (J.heridas || []).find((q) => q.id === id), C = CURAS[accion];
    if (!h || !C) return Z.error('noEsta', { id });
    if (!C.vale(AJ, h)) return Z.error('noHaceFalta', { accion });
    if (!Z.gastaLleva(J, C.cosa, 1).ok) return Z.error('faltan', { faltan: [[C.cosa, 1]] });
    C.haz(h);
    if (accion === 'vendar') J.vida = Math.min(J.max, J.vida + AJ.cuerpo.vendaVida * (J.A.venda || 1));   // MeerCat venda mejor
    e.eventos.push({ tipo: 'cura', accion, parte: h.parte });
    return Z.ok(h.id);
  };
  // la herida a la que le toca esa cura: la que más sangra (vendar), la más nueva (desinfectar) o la primera que lo necesite
  Z.curaSola = function (AJ, e, accion) {
    const hs = (e.jugador.heridas || []).filter((h) => Z.puedeCurar(AJ, h, accion));
    if (!hs.length && accion === 'vendar' && (e.jugador.heridas || []).some((h) => Z.puedeCurar(AJ, h, 'puntos'))) return Z.error('hayQueCoser');   // V con un corte profundo ya vendado
    if (!hs.length) return Z.error('nadaQueCurar', { accion });
    const orden = accion === 'vendar' ? (a, b) => Z.sangraDe(AJ, b) - Z.sangraDe(AJ, a) : (a, b) => a.t - b.t;
    return Z.cura(AJ, e, hs.sort(orden)[0].id, accion);
  };
  Z.tomaAnalgesico = function (AJ, e) { e.jugador.analgesico = AJ.cuerpo.analgesico; };

  /* ---------- lo que hacen ---------- */
  // el dolor (0 a 100): la suma del de cada herida, salvo con analgésicos
  Z.dolor = (AJ, J) => (J.analgesico > 0 ? 0 : Math.min(100, (J.heridas || []).reduce((s, h) => s + AJ.cuerpo.heridas[h.tipo].dolor, 0)));
  // lo peor de un par de partes: fractura (con o sin tablilla) o herida
  function peor(AJ, J, partes, K) {
    let f = 1;
    for (const h of J.heridas || []) if (partes.includes(h.parte)) f = Math.min(f, h.tipo === 'fractura' ? (h.tablilla ? K.tablilla : K.rota) : K.herida);
    return f;
  }
  Z.velHeridas = (AJ, J) => peor(AJ, J, ['piernaI', 'piernaD'], AJ.cuerpo.piernas);
  Z.golpeHeridas = (AJ, J) => peor(AJ, J, ['brazoI', 'brazoD'], AJ.cuerpo.brazos);
  // la puntería con dolor: el cono de las armas de fuego se abre
  Z.temblor = (AJ, J) => 1 + Z.dolor(AJ, J) / 100 * AJ.cuerpo.temblor;
})(ZOM);

;
// Fans of Zombies · CONSTRUIR (dominio, ADR 084): con martillo, tablas y clavos levantas cosas donde quieras (e.obras = [{ id, tipo, x,
// z, giro, on }]): vallas y muros de madera (son huecos en e.huecos que los fans tienen que romper, y se les pueden clavar tablas
// encima), cajas y armarios que guardan cosas, cama (dormir en el suelo descansa menos), mesa de trabajo (los muebles grandes se hacen
// a su lado) y lámparas (dan luz mientras haya corriente; de noche atraen a los fans). Cada obra pide un nivel de carpintería, tarda,
// hace ruido de martillo y da experiencia; moverte la corta. Desmontar devuelve la mitad del material. Cifras en AJ.construir.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  const O = (AJ, tipo) => AJ.construir.obras[tipo];
  Z.obraDe = (e, id) => (e.obras || []).find((o) => o.id === id) || null;
  Z.esObra = (id) => typeof id === 'string' && id.startsWith('obra-');
  const cerca = (e, tipo, x, z, r) => (e.obras || []).some((o) => o.tipo === tipo && Z.dist(o.x, o.z, x, z) < r);
  // lo que falta para poder hacer una obra (nivel, herramienta, material o la mesa de trabajo); null si se puede
  Z.faltaObra = function (AJ, e, tipo) {
    const Ob = O(AJ, tipo), J = e.jugador;
    if (!Ob) return 'noExiste';
    if (Z.nivel(AJ, J, 'carpinteria') < Ob.nivel) return 'nivel';
    if (Ob.martillo !== false && !Z.lleva(J, 'martillo')) return 'sinMartillo';
    if (Ob.con.some(([id, n]) => Z.cuantosLleva(J, id) < n)) return 'faltaMaterial';
    if (Ob.mesa && !cerca(e, 'mesa', J.x, J.z, AJ.construir.mesaCerca)) return 'sinMesa';
    return null;
  };
  // empezar a levantar una obra en (x, z); giro 0 o 1 (de lado). mundo.choca dice si el sitio está libre
  Z.empiezaObra = function (AJ, e, tipo, x, z, giro, mundo) {
    const falta = Z.faltaObra(AJ, e, tipo), J = e.jugador;
    if (falta) return Z.error(falta, { tipo });
    if (Z.dist(x, z, J.x, J.z) > AJ.construir.alcance) return Z.error('muyLejos');
    if ((mundo && mundo.choca && mundo.choca(x, z, 0.3)) || (e.obras || []).some((o) => Z.dist(o.x, o.z, x, z) < 0.6)) return Z.error('ocupado');
    const t = O(AJ, tipo).tiempo * Z.menos(AJ, J, 'carpinteria', 'tiempo');
    J.construye = { tipo, x, z, giro: giro ? 1 : 0, t, total: t };
    return Z.ok(tipo);
  };
  Z.pasoObra = function (AJ, e, dt) {
    const J = e.jugador, C = J.construye;
    if (!C || (C.t -= dt) > 0) return;
    J.construye = null;
    if (Z.faltaObra(AJ, e, C.tipo)) return;                 // te has quedado sin material por el camino
    const Ob = O(AJ, C.tipo);
    for (const [id, n] of Ob.con) Z.gastaLleva(J, id, n);
    const o = { id: 'obra-' + (++e.ultimoId), tipo: C.tipo, x: C.x, z: C.z, giro: C.giro, on: true };
    (e.obras || (e.obras = [])).push(o);
    if (Ob.muro) e.huecos[o.id] = { tipo: C.tipo, vida: Ob.vida, tablas: 0, roto: false, abierta: false };   // los fans lo rompen como un hueco (js/casas.js)
    e.contenidos[o.id] = []; e.registrados[o.id] = true;    // se abre al momento; lo que guarda, según su sitio (Z.capacidad)
    if (Ob.martillo !== false) Z.haceRuido(AJ, e, J.x, J.z, AJ.ruido.martillo * (J.A.ruido || 1), 'jugador');
    Z.ganaXp(AJ, e, 'carpinteria', 'obra');
    e.eventos.push({ tipo: 'obra', obra: C.tipo, id: o.id });
  };
  // desmontar una obra: con martillo o palanca, al lado; devuelve la mitad del material y lo que guardaba va a un montón a tus pies
  Z.desmontaObra = function (AJ, e, id) {
    const o = Z.obraDe(e, id), J = e.jugador;
    if (!o || Z.dist(o.x, o.z, J.x, J.z) > AJ.construir.alcance + 0.5) return Z.error('nadaCerca');
    if (!Z.lleva(J, 'martillo') && !Z.lleva(J, 'palanca')) return Z.error('sinHerramienta');
    const dentro = e.contenidos[id] || [];
    e.obras = e.obras.filter((q) => q !== o); delete e.huecos[id]; delete e.contenidos[id]; delete e.registrados[id];
    if (e.abierto === id) e.abierto = null;
    const vuelve = O(AJ, o.tipo).con.map(([cid, n]) => [cid, O(AJ, o.tipo).martillo === false ? n : Math.floor(n / 2)]).filter(([, n]) => n > 0);
    for (const c of dentro.concat(vuelve.map(([cid, n]) => ({ id: cid, n })))) { const q = Z.meterLleva(AJ, J, c.id, c.n, c.dur); if (q) Z.dejaEnSitio(e, c.dur != null ? { id: c.id, n: q, dur: c.dur } : { id: c.id, n: q }, AJ); }
    e.eventos.push({ tipo: 'desmontaObra', obra: o.tipo, id });
    return Z.ok(o.tipo);
  };
  // cuántas casillas caben en un sitio: el maletero (js/coches-piezas.js), las cajas y armarios; las demás obras, nada; lo demás, sin límite
  Z.capacidad = function (AJ, e, sitio) {
    if (Z.esMaletero(sitio)) return AJ.coches.maletero;
    const o = Z.esObra(sitio) && Z.obraDe(e, sitio);
    return o ? O(AJ, o.tipo).guarda || 0 : null;
  };
  Z.cabeEnSitio = function (AJ, e, cosa) {
    const cap = Z.capacidad(AJ, e, e.abierto);
    return cap == null || Z.casillasDe(AJ, (e.contenidos[e.abierto] || []).concat([cosa])) <= cap;
  };
  // encender o apagar una lámpara
  Z.cambiaLampara = function (AJ, e, id) {
    const o = Z.obraDe(e, id);
    if (!o || o.tipo !== 'lampara') return Z.error('nadaCerca');
    o.on = !o.on;
    e.eventos.push({ tipo: 'lampara', on: o.on });
    return Z.ok(o.on);
  };
  // ¿da luz? Mientras haya corriente (antes del corte) o con un generador cerca (Z.hayCorriente lo añade el generador)
  Z.luce = (AJ, e, o) => o.tipo === 'lampara' && o.on && (Z.hayCorriente ? Z.hayCorriente(AJ, e, o.x, o.z) : !e.sinLuz);
  // ¿hay una cama cerca? (las tuyas y las de las casas, que da el mundo)
  Z.camaCerca = (AJ, e, mundo) => { const J = e.jugador; return cerca(e, 'cama', J.x, J.z, AJ.construir.camaCerca) || !!(mundo && mundo.camaCerca && mundo.camaCerca(J.x, J.z)); };
  // cada media hora de juego, de noche, las lámparas encendidas atraen a los fans tranquilos de alrededor
  Z.pasoLuces = function (AJ, e, horas) {
    if ((e.tLuces = (e.tLuces || 0) - horas) > 0) return;
    e.tLuces = 0.5;
    if (!Z.esNoche(AJ, e.min)) return;
    for (const o of (e.obras || []).filter((q) => Z.luce(AJ, e, q))) {
      for (const zb of Z.vivos(e)) if (zb.estado === 'vaga' && !zb.planta && Z.dist(zb.x, zb.z, o.x, o.z) < AJ.construir.luzAtrae) { zb.estado = 'oye'; zb.obj = { x: o.x, z: o.z }; zb.olvida = AJ.ia.olvida; }
    }
  };
})(ZOM);

;
// Fans of Zombies · LA PARTIDA (dominio): crea una partida (animal, dificultad, dónde empiezas y dónde hay fans) y la hace avanzar un
// fotograma: reloj, necesidades, tú, los zombis, el ruido y el registro. Lo que pasa queda en e.eventos (la pantalla los lee y los
// borra). Sin reloj, azar ni pantalla propios: el azar y el mundo (choques, vista, sitios) llegan de fuera.
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  // op = { animal, dificultad, x, z, azar, mundo }; el mundo da mundo.aparicion(azar) → { x, z } para poblar el distrito
  Z.nuevaPartida = function (AJ, op) {
    const dif = AJ.dificultades[op.dificultad];
    if (!dif) return Z.error('dificultadDesconocida', { dificultad: op.dificultad });
    const j = Z.nuevoJugador(AJ, op.animal, op.x, op.z);
    if (!j.ok) return j;
    const [c0, c1] = AJ.mundo.corte;
    const e = { min: AJ.reloj.empieza, inicio: AJ.reloj.empieza, dif, dificultad: op.dificultad, jugador: j.valor, zombis: [], ruidos: [], huellas: [], cuerpos: [],
      registrados: {}, contenidos: {}, estacion: Z.estacionDe(AJ, AJ.reloj.empieza), semilla: Math.floor(op.azar() * 2147483647), trozos: {}, rescates: [], refugio: null, coches: [], llaves: {}, planta: 0, torre: { visitadas: {} }, jefeCaido: null, desmontados: {}, abierto: null, sinAgua: false, diaCorteAgua: AJ.mundo.corteAgua[0] + Math.floor(op.azar() * (AJ.mundo.corteAgua[1] - AJ.mundo.corteAgua[0] + 1)), eventos: [], stats: { bajas: 0, registros: 0 }, parche: null, sinLuz: false, diaCorte: c0 + Math.floor(op.azar() * (c1 - c0 + 1)), ultimoId: 0, muerto: null };
    Z.preparaHuecos(AJ, e, op.mundo.huecos ? op.mundo.huecos() : []);
    Z.ponRefugio(e, op.refugio);
    for (const c of op.coches || []) Z.nuevoCoche(AJ, e, c, op.azar);   // los coches del distrito que se conducen
    const n = Math.round(AJ.mundo.zombis * dif.zombis);
    for (let i = 0; i < n; i++) {
      const s = op.mundo.aparicion(op.azar);
      if (Z.dist(s.x, s.z, op.x, op.z) > 16) Z.nuevoZombi(AJ, e, Z.sortea(AJ.reparto, op.azar), s.x, s.z, op.azar);
    }
    return Z.ok(e);
  };
  Z.vivos = (e) => e.zombis.filter((z) => z.vida > 0);

  // un fotograma de dt segundos. ent: la entrada del jugador (ver js/jugador.js) más { usar (id), come, bebe, dormir, registrar (id del sitio) }
  Z.paso = function (AJ, e, dt, ent, mundo, azar) {
    if (e.muerto) return;
    const horas = Z.avanzaReloj(AJ, e, dt, mundo, azar);
    Z.pasoEstacion(AJ, e);
    Z.pasoNecesidades(AJ, e, horas);
    Z.pasoHeridas(AJ, e, horas, azar);                 // sangrar, curarse y la infección de las heridas (js/heridas.js)
    const usar = ent.usar || (ent.come && (Z.primeraQue(AJ, e, 'hambre') || 'judias')) || (ent.bebe && (Z.primeraQue(AJ, e, 'sed') || 'agua'));
    if (usar) avisa(e, Z.usar(AJ, e, usar));
    if (ent.dormir) avisa(e, Z.dormir(AJ, e, mundo));
    if (e.jugador.conduce) Z.pasoCoche(AJ, e, dt, ent, mundo, azar, horas);   // al volante no se registra, ni se pelea, ni se clavan tablas
    else pasoAPie(AJ, e, dt, ent, mundo);
    Z.pasoRegistro(AJ, e, dt, azar);
    Z.pasoTablas(AJ, e, dt);
    Z.pasoObra(AJ, e, dt);                              // construir (js/construir.js)
    Z.pasoLuces(AJ, e, horas);
    Z.pasoDesmontar(AJ, e, dt);
    Z.pasoZombis(AJ, e, dt, mundo, azar);
    Z.pasoRefugio(AJ, e, dt);
    Z.podaLejanos(AJ, e);
    Z.vigilaSueno(AJ, e);
    Z.marcaExplorado(AJ, e, e.jugador.x, e.jugador.z);
    Z.pasoRuidos(e, dt);
  };
  function pasoAPie(AJ, e, dt, ent, mundo) {
    if (ent.registrar) avisa(e, Z.empiezaRegistro(AJ, e, ent.registrar, ent.tipoSitio));
    Z.pasoJugador(AJ, e, dt, ent, mundo);
    if (ent.puerta) avisa(e, Z.usaPuerta(AJ, e, ent.puerta));
    if (ent.tablas) avisa(e, Z.empiezaTablas(AJ, e, ent.tablas));
  }
  // lo que no se ha podido hacer se avisa en pantalla (con el código del error)
  const avisa = (e, r) => { if (!r.ok) e.eventos.push({ tipo: 'noPuedes', codigo: r.codigo }); };
})(ZOM);

;
// Fans of Zombies · GUARDAR LA PARTIDA (dominio): convierte la partida en datos simples (sin las tablas de ajustes que lleva dentro)
// con su número de versión, y la vuelve a montar al cargar. Si el formato cambia, se sube VERSION y las partidas de antes se rechazan
// con un error con nombre (o se pasan al formato nuevo aquí). Dónde se guarda lo decide la pantalla (js/config.js).
'use strict';
var ZOM = globalThis.ZOM || (globalThis.ZOM = {});
(function (Z) {
  Z.VERSION_GUARDADO = 1;
  Z.serializa = function (e) {
    const datos = JSON.parse(JSON.stringify(e, (k, v) => (k === 'T' || k === 'A' || k === 'dif' || k === 'eventos' ? undefined : v)));
    return { v: Z.VERSION_GUARDADO, partida: datos };
  };
  // los coches de antes sacan sus piezas de su daño (js/coches-piezas.js)
  function pasaCoches(AJ, e) {
    e.coches = e.coches || [];
    for (const c of e.coches) { Z.piezas(AJ, c); delete c.dano; }
  }
  Z.restaura = function (AJ, guardado) {
    if (!guardado || typeof guardado !== 'object' || !guardado.partida) return Z.error('sinPartida');
    if (guardado.v !== Z.VERSION_GUARDADO) return Z.error('versionAntigua', { v: guardado.v });
    const e = guardado.partida, dif = AJ.dificultades[e.dificultad], A = e.jugador && AJ.animales[e.jugador.animal];
    if (!dif || !A || e.zombis.some((z) => !AJ.zombis[z.tipo])) return Z.error('partidaRota');
    e.dif = dif; e.jugador.A = A; e.eventos = []; Z.pasaEquipo(AJ, e.jugador);   // las de antes de la ropa (js/equipo.js)
    for (const z of e.zombis) z.T = AJ.zombis[z.tipo];
    e.huecos = e.huecos || {}; e.planta = e.planta || 0; if (e.semilla == null) e.semilla = 20261106; e.trozos = e.trozos || {}; e.rescates = e.rescates || []; pasaCoches(AJ, e); e.obras = e.obras || []; e.llaves = e.llaves || {}; Z.pasaExplorado(e); e.torre = e.torre || { visitadas: {} }; e.desmontados = e.desmontados || {}; if (e.diaCorteAgua == null) e.diaCorteAgua = AJ.mundo.corteAgua[1];   // las partidas de antes de las casas: los huecos se añaden al cargar (Z.preparaHuecos)
    return Z.ok(e);
  };
})(ZOM);

;
// Fans of Zombies · EL MÓVIL (adaptador, ADR 081): solo en pantallas táctiles (en PC no sale nada). Una palanca a la izquierda para
// andar (llevando el dedo más allá del aro, corres) y botones a la derecha: ATACAR (se mantiene y apunta solo al fan más cercano),
// EMPUJAR, ACCIÓN (abrir, registrar, subir al coche…), CORRER y AGACHARSE; arriba MOCHILA, MAPA, DORMIR, TABLAS, GASOLINA, FAROS y PAUSA.
// Tocar el arma la cambia y tocar COMER, BEBER o VENDAS los usa. Los botones hacen lo mismo que su tecla (entran en ENTRADA como si se
// hubiera pulsado), así que el juego no sabe si juegas con teclado o con el dedo. De pie se pide girar el móvil.
'use strict';
const TACTIL = { activo: false, mx: 0, mz: 0, fuerte: 0, corre: false };
const R_PALANCA = 50, CORRE_PALANCA = 1.3;   // radio del aro (px) y cuánto más allá de él se corre
const BOTONES_TACTIL = [
  // [id, texto, tecla, mantener]
  ['t-ataca', 'ATACAR', 'Space', true], ['t-empuja', 'EMPUJAR', 'KeyR'], ['t-accion', 'ACCIÓN', 'KeyF'], ['t-corre', 'CORRER', 'ShiftLeft', 'fija'], ['t-agacha', 'AGACHAR', 'KeyC'],
  ['t-mochila', 'MOCHILA', 'Tab'], ['t-mapa', 'MAPA', 'KeyM'], ['t-duerme', 'DORMIR', 'KeyZ'], ['t-tablas', 'TABLAS', 'KeyB'], ['t-gasolina', 'GASOLINA', 'KeyG'], ['t-faros', 'FAROS', 'KeyL'], ['t-pausa', 'PAUSA', 'Escape'],
];
const TECLA_HOTBAR = { E: 'KeyE', Q: 'KeyQ', V: 'KeyV', TAB: 'Tab' };

function preparaTactil() {
  TACTIL.activo = matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && !matchMedia('(any-pointer: fine)').matches);
  document.body.classList.toggle('tactil', TACTIL.activo);
  if (!TACTIL.activo) return;
  VM.celda = 30;                                          // la mochila, más pequeña para que quepa
  const m = document.createElement('div'); m.id = 'zb-mandos';
  m.innerHTML = '<div class="t-palanca" id="t-palanca"><i></i></div>' +
    BOTONES_TACTIL.map(([id, t]) => '<button type="button" class="t-boton" id="' + id + '">' + esc(tr(t)) + '</button>').join('') +
    '';
  document.body.appendChild(m);
  const g = document.createElement('div'); g.id = 't-gira'; document.body.appendChild(g);   // encima de todo
  const [l1, l2] = HORIZONTAL.lineas(); g.innerHTML = '<b>' + esc(l1) + '</b><small>' + esc(l2) + '</small>';   // las frases de core (ADR 133)
  for (const b of BOTONES_TACTIL) botonTactil(...b);
  palancaTactil(el('t-palanca'));
  el('zb').addEventListener('pointerdown', tocaHud);   // el arma, la hotbar y el cartel de acción también se tocan
  addEventListener('pointerup', pantallaCompleta, true);
}
// un botón: un toque es un pulso de su tecla; los de mantener la tienen pulsada mientras hay dedo; CORRER se queda puesto
function botonTactil(id, txt, tecla, modo) {
  const b = el(id);
  b.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); ev.stopPropagation();
    if (modo === 'fija') { const on = !ENTRADA.abajo.has(tecla); if (on) ENTRADA.abajo.add(tecla); else ENTRADA.abajo.delete(tecla); b.classList.toggle('on', on); return; }
    ENTRADA.pulsos.add(tecla);
    if (modo) { ENTRADA.abajo.add(tecla); b.setPointerCapture(ev.pointerId); b.classList.add('on'); }
  });
  if (modo === true) for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { ENTRADA.abajo.delete(tecla); b.classList.remove('on'); });
}
// la palanca: aparece donde pones el dedo dentro de su zona (la mitad izquierda de la pantalla)
function palancaTactil(zona) {
  const bola = zona.querySelector('i'); let dedo = null, cx = 0, cy = 0;
  const pon = (x, y) => { bola.style.left = x + 'px'; bola.style.top = y + 'px'; };
  zona.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (dedo !== null) return;                            // un segundo dedo no le quita la palanca al primero
    dedo = ev.pointerId; zona.setPointerCapture(dedo);
    cx = ev.clientX; cy = ev.clientY; zona.style.setProperty('--cx', cx + 'px'); zona.style.setProperty('--cy', cy + 'px'); zona.classList.add('activa'); pon(cx, cy);
  });
  zona.addEventListener('pointermove', (ev) => {
    if (ev.pointerId !== dedo) return;
    let dx = (ev.clientX - cx) / R_PALANCA, dy = (ev.clientY - cy) / R_PALANCA;
    const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    TACTIL.mx = m > 0.2 ? dx : 0; TACTIL.mz = m > 0.2 ? dy : 0; TACTIL.corre = m > CORRE_PALANCA;
    zona.classList.toggle('corre', TACTIL.corre); pon(cx + dx * R_PALANCA, cy + dy * R_PALANCA);
  });
  const fin = (ev) => { if (ev.pointerId !== dedo) return; dedo = null; TACTIL.mx = TACTIL.mz = 0; TACTIL.corre = false; zona.classList.remove('activa', 'corre'); };
  zona.addEventListener('pointerup', fin); zona.addEventListener('pointercancel', fin);
}
// tocar el HUD: el arma (la siguiente que llevas), COMER / BEBER / VENDAS / MOCHILA y el cartel de lo que tienes al lado
function tocaHud(ev) {
  const t = ev.target;
  if (t.closest('#h-arma')) return pulsoTactil(ev, siguienteArmaTactil());
  if (t.closest('#h-accion')) return pulsoTactil(ev, 'KeyF');
  const s = t.closest('#h-mochila span'), k = s && s.querySelector('em');
  if (k && TECLA_HOTBAR[k.textContent]) pulsoTactil(ev, TECLA_HOTBAR[k.textContent]);
}
function pulsoTactil(ev, tecla) { if (!tecla) return; ev.preventDefault(); ENTRADA.pulsos.add(tecla); }
// la tecla (1 a 6) de la siguiente arma que llevas
function siguienteArmaTactil() {
  const e = JUEGO.e, ids = Object.keys(ZOM.AJ.armas).slice(0, 6), i = ids.indexOf(e && e.jugador.arma);
  for (let k = 1; k <= ids.length; k++) { const j = (i + k) % ids.length; if (ZOM.lleva(e.jugador, ids[j])) return 'Digit' + (j + 1); }
  return null;
}
// lo que el móvil cambia en la entrada: la palanca anda (y corre), y al atacar o empujar te giras solo hacia el fan más cercano
function entradaTactil(J, ent) {
  el('t-corre').classList.toggle('on', ENTRADA.abajo.has('ShiftLeft'));   // CORRER puesto o no (se quita al volver al menú o al salir de la página)
  if (TACTIL.mx || TACTIL.mz) { ent.mx = TACTIL.mx; ent.mz = TACTIL.mz; ent.apunta = Math.atan2(TACTIL.mx, TACTIL.mz); }
  if (TACTIL.corre) ent.corre = true;
  if (!ent.ataca && !ent.empuja) return ent;
  const W = ZOM.AJ.armas[J.arma], z = ZOM.blancoCerca(JUEGO.e, ent.empuja ? 3 : Math.max(3, W.alcance * 1.1));
  if (z) ent.apunta = Math.atan2(z.x - J.x, z.z - J.z);
  return ent;
}
// en el móvil, al tocar con la partida empezada (o con el móvil de pie, aunque el giro esté bloqueado) se pone a pantalla completa
// y tumbado, con la pieza común de core (HORIZONTAL, ADR 133)
function pantallaCompleta() {
  if (JUEGO.e || HORIZONTAL.deCanto()) HORIZONTAL.fijar({ siempre: true });
}

;
// Fans of Zombies · LOS MENÚS CABEN EN LA PANTALLA (adaptador): la tele, la ficha de evacuación, el cartel, la pausa, la galería y el mapa
// están pensados para PC y miden lo mismo siempre. Si la pantalla es más pequeña (el móvil tumbado), cada uno se encoge lo justo para
// caber entero, sin cambiar su aspecto: se le pone la variable CSS --zb-k (la escala) y el CSS la añade a su transform.
// Se recalcula al girar o cambiar el tamaño y cada vez que se pinta un menú nuevo en #zb, #zb-capa o #zb-mapa.
'use strict';
const ENCAJE_MARGEN = 8;   // px libres alrededor de cada menú
// [selector, de quién copia la escala (la nota amarilla va con la tele)]
const ENCAJE_PANELES = [['.zb-tele'], ['.zb-ficha'], ['.zb-cartel'], ['.zb-pausa'], ['.zb-galeria'], ['.zm-marco'], ['.zb-nota', '.zb-tele']];

// cuánto hay que encoger un panel de w x h para que quepa (1 = no se encoge)
function escalaEncaje(w, h, W, H) {
  if (!w || !h) return 1;
  return Math.min(1, (W - ENCAJE_MARGEN * 2) / w, (H - ENCAJE_MARGEN * 2) / h);
}
function encajaPaneles() {
  const W = window.innerWidth, H = window.innerHeight, k = {};
  for (const [sel, de] of ENCAJE_PANELES) {
    for (const n of document.querySelectorAll(sel)) {
      k[sel] = de ? (k[de] || 1) : escalaEncaje(n.offsetWidth, n.offsetHeight, W, H);   // offsetWidth no cuenta la escala ya puesta
      n.style.setProperty('--zb-k', String(k[sel]));
    }
  }
}
function preparaEncaje() {
  const obs = new MutationObserver(encajaPaneles);
  for (const id of ['zb', 'zb-capa', 'zb-mapa']) obs.observe(el(id), { childList: true });
  window.addEventListener('resize', encajaPaneles);
  encajaPaneles();
}

;
// Fans of Zombies · TECLADO Y RATÓN (adaptador): lee las teclas y el ratón y los deja como la entrada que piden las reglas
// ({ mx, mz, corre, agacha, apunta, ataca, arma, usar, dormir, registrar }). Para PC: WASD o flechas para andar, Mayús para correr,
// C para agacharse, clic o espacio para atacar, clic derecho o R para empujar, 1 a 6 cambian de arma, F registra, Tab abre la mochila,
// B clava tablas en la puerta o ventana de al lado, E come, Q bebe, V venda, Z duerme, Esc pausa. F junto a una puerta la abre o cierra. Con la mochila abierta solo se anda (los clics son para la mochila).
// En el móvil, js/tactil.js pone la palanca y los botones (que pulsan estas mismas teclas) y apunta solo.
'use strict';
const TECLAS_ZOM = {
  arriba: ['KeyW', 'ArrowUp'], abajo: ['KeyS', 'ArrowDown'], izq: ['KeyA', 'ArrowLeft'], der: ['KeyD', 'ArrowRight'], corre: ['ShiftLeft', 'ShiftRight'],
  agacha: ['KeyC', 'ControlLeft'], ataca: ['Space'], empuja: ['KeyR'], arma1: ['Digit1'], arma2: ['Digit2'], arma3: ['Digit3'], arma4: ['Digit4'], arma5: ['Digit5'], arma6: ['Digit6'], registra: ['KeyF'], reposta: ['KeyG'], tablas: ['KeyB'], come: ['KeyE'], bebe: ['KeyQ'], venda: ['KeyV'],
  duerme: ['KeyZ'], pausa: ['Escape', 'KeyP'], mochila: ['Tab', 'KeyI'], mapa: ['KeyM'], faros: ['KeyL'],
};
const ENTRADA = { abajo: new Set(), pulsos: new Set(), raton: { x: 0, y: 0, abajo: false, visto: false, derecho: false } };
function preparaEntrada() {
  addEventListener('keydown', (ev) => { if (!ENTRADA.abajo.has(ev.code)) ENTRADA.pulsos.add(ev.code); ENTRADA.abajo.add(ev.code); if (ev.code === 'Space' || ev.code === 'Tab') ev.preventDefault(); });
  addEventListener('keyup', (ev) => ENTRADA.abajo.delete(ev.code));
  addEventListener('blur', () => ENTRADA.abajo.clear());
  const cv = el('cv');
  cv.addEventListener('mousemove', (ev) => { ENTRADA.raton.x = ev.clientX; ENTRADA.raton.y = ev.clientY; ENTRADA.raton.visto = true; });
  cv.addEventListener('mousedown', (ev) => { if (ev.button === 0) ENTRADA.raton.abajo = true; if (ev.button === 2) ENTRADA.raton.derecho = true; });
  addEventListener('mouseup', () => { ENTRADA.raton.abajo = false; });
  cv.addEventListener('contextmenu', (ev) => ev.preventDefault());
  preparaTactil();                                        // los botones del móvil (js/tactil.js)
  preparaEncaje();                                        // los menús caben en pantallas pequeñas (js/encaje.js)
}
const mantiene = (acc) => TECLAS_ZOM[acc].some((k) => ENTRADA.abajo.has(k));
const pulsa = (acc) => TECLAS_ZOM[acc].some((k) => ENTRADA.pulsos.has(k));
// la entrada de este fotograma (cerca = el sitio que se puede registrar, si lo hay). Gasta los pulsos.
function leeEntrada(J, cerca, hueco) {
  const mx = (mantiene('der') ? 1 : 0) - (mantiene('izq') ? 1 : 0), mz = (mantiene('abajo') ? 1 : 0) - (mantiene('arriba') ? 1 : 0);
  if (VM.abierta || VMAPA.abierto) return entradaQuieta(mx, mz);
  if (TACTIL.activo) ENTRADA.raton.abajo = ENTRADA.raton.visto = false;   // en el móvil, los toques no son el ratón
  const empuja = ENTRADA.raton.derecho || pulsa('empuja'); ENTRADA.raton.derecho = false;
  const ent = { mx, mz, corre: mantiene('corre'), agacha: pulsa('agacha'), apunta: apuntaRaton(J, mx, mz), ataca: ENTRADA.raton.abajo || mantiene('ataca'), empuja,
    arma: armaPulsada(), usar: pulsa('venda') ? 'venda' : null, come: pulsa('come'), bebe: pulsa('bebe'), dormir: pulsa('duerme'), ...sitioPulsado(cerca, hueco) };
  return TACTIL.activo ? entradaTactil(J, ent) : ent;
}
// con la mochila o el mapa abiertos solo se anda
function entradaQuieta(mx, mz) {
  ENTRADA.raton.derecho = false; TACTIL.mx = TACTIL.mz = 0;
  return { mx, mz, corre: mantiene('corre'), agacha: false, apunta: mx || mz ? Math.atan2(mx, mz) : null, ataca: false, empuja: false, arma: null, usar: null, come: false, bebe: false, dormir: false, registrar: null, puerta: null, tablas: null };
}
// hacia el ratón; si no se ha movido nunca, hacia donde andas
function apuntaRaton(J, mx, mz) {
  if (ENTRADA.raton.visto) { const p = pantallaASuelo(ENTRADA.raton.x, ENTRADA.raton.y); return Math.atan2(p.x - J.x, p.z - J.z); }
  return mx || mz ? Math.atan2(mx, mz) : null;
}
// F (registrar, o la puerta de al lado) y B (tablas)
function sitioPulsado(cerca, hueco) {
  const quiere = pulsa('registra'), puerta = !cerca && hueco && hueco.tipo === 'puerta';
  return { registrar: quiere && cerca ? cerca.id : null, tipoSitio: cerca ? cerca.tipo : null, puerta: quiere && puerta ? hueco.id : null,
    tablas: pulsa('tablas') && hueco ? hueco.id : null, nadaCerca: quiere && !cerca && !puerta };
}
// las teclas 1 a 6, en el orden de las armas de js/ajustes.js
function armaPulsada() { const ids = Object.keys(ZOM.AJ.armas); for (let i = 0; i < ids.length && i < 6; i++) if (pulsa('arma' + (i + 1))) return ids[i]; return null; }
const pidePausa = () => pulsa('pausa');
function limpiaPulsos() { ENTRADA.pulsos.clear(); }

;
// Fans of Zombies · EFECTOS DE PELEA (pantalla): que cada golpe se sienta. El barrido del brazo con la palanca y su estela, el retroceso
// de la escopeta con sus perdigones, el empujón (el cuerpo se lanza adelante), la sangre que salta y se queda en la nieve, el zombi
// que da un respingo al recibir y el temblor de la cámara. Todo con piezas que se reutilizan (no se crea nada nuevo en cada golpe).
'use strict';
const EFECTOS = { golpe: null, estela: null, trazas: null, tTrazas: 0, gotas: [], manchas: [], iMancha: 0, temblor: 0 };
const MAX_GOTAS = 90, MAX_MANCHAS = 160;

function preparaEfectos() {
  const e = MOTOR.escena;
  EFECTOS.estela = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.9, 16, 1, -1.15, 2.3), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  EFECTOS.estela.rotation.x = -Math.PI / 2; e.add(EFECTOS.estela);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(7 * 2 * 3), 3));
  EFECTOS.trazas = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0, fog: false }));
  EFECTOS.trazas.frustumCulled = false; e.add(EFECTOS.trazas);
  const geo = new THREE.BoxGeometry(0.12, 0.12, 0.12), mat = new THREE.MeshBasicMaterial({ color: 0x9a1420 });
  for (let i = 0; i < MAX_GOTAS; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; e.add(m); EFECTOS.gotas.push({ m, vx: 0, vy: 0, vz: 0, vivo: false }); }
  const geoM = new THREE.CircleGeometry(0.22, 6), matM = new THREE.MeshLambertMaterial({ color: 0x7a1018 });
  for (let i = 0; i < MAX_MANCHAS; i++) { const m = new THREE.Mesh(geoM, matM); m.rotation.x = -Math.PI / 2; m.visible = false; e.add(m); EFECTOS.manchas.push(m); }
}
function limpiaEfectos() { for (const g of EFECTOS.gotas) { g.vivo = false; g.m.visible = false; } for (const m of EFECTOS.manchas) m.visible = false; EFECTOS.golpe = null; EFECTOS.temblor = 0; }

// lo que pide cada evento
function efectoGolpe(arma) { EFECTOS.golpe = { arma, t: 0, dura: arma === 'escopeta' ? 0.18 : arma === 'empujon' ? 0.28 : 0.26 }; }
function efectoTrazas(J) {
  const p = EFECTOS.trazas.geometry.attributes.position, a = p.array, W = ZOM.AJ.armas.escopeta;
  const bx = J.x + Math.sin(J.a) * 1.1, bz = J.z + Math.cos(J.a) * 1.1;
  for (let i = 0; i < 7; i++) {
    const ang = J.a + (Math.random() - 0.5) * W.cono * 1.6, l = W.alcance * (0.6 + Math.random() * 0.4);
    a.set([bx, 1.15, bz, bx + Math.sin(ang) * l, 1.0, bz + Math.cos(ang) * l], i * 6);
  }
  p.needsUpdate = true; EFECTOS.tTrazas = 0.09; EFECTOS.temblor = Math.max(EFECTOS.temblor, 0.18);
}
function sangre(x, z, n, desdeX, desdeZ) {
  const d = Math.hypot(x - desdeX, z - desdeZ) || 1, dx = (x - desdeX) / d, dz = (z - desdeZ) / d;
  for (let k = 0; k < n; k++) {
    const g = EFECTOS.gotas.find((q) => !q.vivo); if (!g) return;
    g.vivo = true; g.m.visible = true; g.m.position.set(x, 1.1 + Math.random() * 0.4, z);
    g.vx = dx * (2 + Math.random() * 3) + (Math.random() - 0.5) * 2; g.vz = dz * (2 + Math.random() * 3) + (Math.random() - 0.5) * 2; g.vy = 1.5 + Math.random() * 2.5;
  }
}
function zombiRespingo(id) { const v = VISTA.zombis.get(id); if (v) v.respingo = 0.14; }

// cada fotograma
function avanzaEfectos(J, dt) {
  const G = EFECTOS.golpe;
  if (G) { G.t += dt; if (G.t >= G.dura) EFECTOS.golpe = null; }
  const est = EFECTOS.estela, f = G && esMelee(G.arma) ? G.t / G.dura : 1;
  est.visible = f < 1;
  if (est.visible) { est.position.set(J.x, 1.05, J.z); est.rotation.z = J.a - Math.PI / 2 + (0.6 - f * 1.2); est.material.opacity = 0.85 * (1 - f); }
  EFECTOS.tTrazas -= dt; EFECTOS.trazas.material.opacity = Math.max(0, EFECTOS.tTrazas / 0.09);
  for (const g of EFECTOS.gotas) {
    if (!g.vivo) continue;
    g.vy -= 14 * dt; g.m.position.x += g.vx * dt; g.m.position.y += g.vy * dt; g.m.position.z += g.vz * dt;
    if (g.m.position.y > 0.05) continue;
    g.vivo = false; g.m.visible = false;                                   // al caer, se queda como mancha en la nieve
    const m = EFECTOS.manchas[EFECTOS.iMancha++ % MAX_MANCHAS]; m.visible = true; m.position.set(g.m.position.x, 0.025 + Math.random() * 0.01, g.m.position.z); m.scale.setScalar(0.5 + Math.random());
  }
  EFECTOS.temblor = Math.max(0, EFECTOS.temblor - dt);
}
// la postura del jugador mientras golpea: barrido con la palanca, culatazo de la escopeta o el empujón con el cuerpo
function posturaGolpe(v) {
  const G = EFECTOS.golpe;
  v.mano.rotation.set(0, 0, 0); v.cuerpo.rotation.y = 0; v.mano.position.z = 0.22; v.empuje = 0;
  if (!G) return;
  const f = G.t / G.dura, ida = Math.sin(Math.PI * f);
  if (esMelee(G.arma)) { const e2 = 1 - Math.pow(1 - f, 3); v.mano.rotation.y = 1.4 - e2 * 2.8; v.mano.rotation.x = -0.5 * ida; v.cuerpo.rotation.y = 0.5 - e2; }
  else if (G.arma === 'escopeta' || G.arma === 'pistola') { v.mano.position.z = 0.22 - 0.25 * ida; v.mano.rotation.x = -0.35 * ida; }
  else { v.empuje = 0.45 * ida; v.mano.rotation.x = -0.9 * ida; }
}
const esMelee = (a) => a !== 'empujon' && ZOM.AJ.armas[a] && !ZOM.AJ.armas[a].municion;
// el temblor que se suma a la cámara
const tiembla = () => (EFECTOS.temblor > 0 ? (Math.random() - 0.5) * EFECTOS.temblor * 1.6 : 0);

;
// Fans of Zombies · LA VISTA 3D (pantalla): pone en la ciudad de Ratkov lo que dicen las reglas. Tu animal y los fans (un modelo por
// zombi, que se crea al aparecer y se tumba al caer), los anillos del ruido, las huellas en la nieve, la luz del día y de la noche
// (más oscura sin luz en el distrito) y la cámara que te sigue un poco por delante de donde apuntas.
'use strict';
const VISTA = { jug: null, zombis: new Map(), anillos: [], huellas: [], cx: null, cz: null, arma: null, linterna: null };
const MAT_HUELLA = new THREE.MeshLambertMaterial({ color: 0x5a6478 });
const GEO_HUELLA = new THREE.PlaneGeometry(0.24, 0.38);
const GEO_ANILLO = new THREE.RingGeometry(0.93, 1, 48);

function limpiaVista() {
  if (VISTA.jug) MOTOR.escena.remove(VISTA.jug.grupo);
  for (const v of VISTA.zombis.values()) MOTOR.escena.remove(v.mod.grupo);
  for (const h of VISTA.huellas) MOTOR.escena.remove(h);
  VISTA.zombis.clear(); VISTA.huellas.length = 0; VISTA.jug = null; VISTA.cx = VISTA.cz = null; limpiaEfectos();
}
function montaJugador(J) {
  VISTA.jug = montaPersonaje(J.animal, true); VISTA.jug.fase = 0;
  MOTOR.escena.add(VISTA.jug.grupo); VISTA.arma = null;
}
// las armas cuerpo a cuerpo (la escopeta y la pistola son las de Ratkov, js/modelos.js)
const MODELOS_MELEE = {
  palanca: (o) => { o.caja(0.07, 0.07, 0.9, 0xb8282e, 0, 0, 0.35); o.caja(0.07, 0.2, 0.07, 0xb8282e, 0, 0.08, 0.8); },
  bate: (o) => { o.caja(0.08, 0.08, 0.4, 0x3a2a1a, 0, 0, 0.1); o.caja(0.13, 0.13, 0.6, 0xc89a5a, 0, 0, 0.6); },
  hacha: (o) => { o.caja(0.07, 0.07, 0.85, 0x7a5a3a, 0, 0, 0.32); o.caja(0.05, 0.32, 0.24, 0x8a8e96, 0, 0.12, 0.7); o.caja(0.06, 0.06, 0.24, 0xd8dce4, 0, 0.27, 0.7); },
  cuchillo: (o) => { o.caja(0.06, 0.08, 0.16, 0x2a2420, 0, 0, 0.05); o.caja(0.03, 0.07, 0.3, 0xd8dce4, 0, 0.01, 0.27); },
};
function modeloMelee(id) { const o = new Obra(); MODELOS_MELEE[id](o); const m = o.hecha(); m.userData.boca = 0.8; return m; }
function pintaJugador(J, dt) {
  const v = VISTA.jug;
  if (VISTA.arma !== J.arma) { VISTA.arma = J.arma; if (MODELOS_MELEE[J.arma]) { ponArma(v, null); v.arma = modeloMelee(J.arma); v.mano.add(v.arma); } else ponArma(v, J.arma); }
  const anda = Math.hypot(J.x - (v.x ?? J.x), J.z - (v.z ?? J.z)) > 0.001; v.x = J.x; v.z = J.z;
  v.fase += dt * (J.corre ? 14 : 9);
  posturaGolpe(v);
  v.grupo.position.set(J.x + Math.sin(J.a) * v.empuje, 0, J.z + Math.cos(J.a) * v.empuje); v.grupo.rotation.y = J.a;
  const tumbado = J.duerme || J.vida <= 0;
  v.grupo.rotation.x = tumbado ? -Math.PI / 2 : 0; v.grupo.position.y = tumbado ? 0.3 : 0;
  v.grupo.scale.set(v.escala, v.escala * (J.agacha && !J.duerme ? 0.72 : 1), v.escala);
  animaPersonaje(v, v.fase, anda);
}
// un zombi vivo: anda, da un respingo al recibir, se tambalea aturdido o se queda tumbado tras el empujón
function posturaZombi(zb, v, dt) {
  const g = v.mod.grupo, anda = !zb.aturdido && Math.hypot(zb.x - g.position.x, zb.z - g.position.z) > 0.002;
  v.fase += dt * (anda ? 7 : 2); v.respingo = Math.max(0, (v.respingo || 0) - dt);
  v.suelo = zb.derribado ? Math.min(1, (v.suelo || 0) + dt * 6) : Math.max(0, (v.suelo || 0) - dt * 3);
  g.position.set(zb.x, 0.28 * v.suelo, zb.z); g.rotation.y = zb.a + Math.sin(v.fase * 0.5) * 0.12;
  g.rotation.x = -Math.PI / 2 * v.suelo + (zb.aturdido > 0 && !zb.derribado ? 0.35 + Math.sin(v.fase * 6) * 0.08 : 0) + (v.respingo > 0 ? 0.3 : 0);
  g.scale.setScalar(v.mod.escala * (v.respingo > 0 ? 1.08 : 1));
  animaPersonaje(v.mod, v.fase, anda);
}
// quitar el dibujo de un fan que ya no está (su trozo se ha descargado)
function quitaVistaZombi(id) { const v = VISTA.zombis.get(id); if (!v) return; MOTOR.escena.remove(v.mod.grupo); VISTA.zombis.delete(id); }
function pintaZombis(e, dt) {
  for (const zb of e.zombis) {
    let v = VISTA.zombis.get(zb.id);
    if (!v) { v = { mod: montaPersonaje('z_' + zb.tipo, false), fase: Math.random() * 6, cae: 0 }; MOTOR.escena.add(v.mod.grupo); VISTA.zombis.set(zb.id, v); }
    const g = v.mod.grupo;
    if (zb.vida <= 0) { v.cae = Math.min(1, v.cae + dt * 3); g.rotation.x = -Math.PI / 2 * v.cae; g.position.y = 0.3 * v.cae; continue; }
    posturaZombi(zb, v, dt);
  }
}
// los anillos del ruido: uno por ruido vivo (naranja el tuyo, rojo las alarmas, morado los gritos)
function pintaRuidos(e) {
  while (VISTA.anillos.length < e.ruidos.length) {
    const m = new THREE.Mesh(GEO_ANILLO, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.rotation.x = -Math.PI / 2; MOTOR.escena.add(m); VISTA.anillos.push(m);
  }
  VISTA.anillos.forEach((m, i) => {
    const r = e.ruidos[i]; m.visible = !!r;
    if (!r) return;
    const f = 1 - r.t / r.max, ciclo = r.quien === 'alarma' ? (f * 12) % 1 : f, rad = Math.max(0.5, r.r * ciclo);
    m.position.set(r.x, 0.07, r.z); m.scale.set(rad, rad, rad);
    m.material.color.setHex(r.quien === 'alarma' ? 0xff3030 : r.quien === 'zombi' ? 0xc070ff : 0xfff0c0);
    m.material.opacity = 0.85 * (1 - ciclo);
  });
}
function pintaHuellas(e) {
  while (VISTA.huellas.length < e.huellas.length) { const m = new THREE.Mesh(GEO_HUELLA, MAT_HUELLA); m.rotation.x = -Math.PI / 2; MOTOR.escena.add(m); VISTA.huellas.push(m); }
  VISTA.huellas.forEach((m, i) => {
    const h = e.huellas[i]; m.visible = !!h;
    if (!h) return;
    const lado = i % 2 ? 0.15 : -0.15;
    m.position.set(h.x + Math.cos(h.a) * lado, 0.03, h.z - Math.sin(h.a) * lado); m.rotation.z = h.a;
  });
}
// la luz según la hora: día gris, atardecer naranja, noche azul (y más negra sin luz en el distrito)
function pintaLuz(AJ, e) {
  MOTOR.nieve.visible = MOTOR.nieveSi !== false && (!e.planta || e.planta === ZOM.AZOTEA(AJ));   // en verano no cae nada
  if (e.planta && e.planta < ZOM.AZOTEA(AJ)) { luzOficina(e); return; }
  const h = ZOM.horaDe(e.min) / 60, dia = Math.max(0, Math.min(1, Math.min((h - 6) / 2, (21 - h) / 2)));
  const ocaso = h > 17 && h < 21 ? 1 - Math.abs(h - 19.5) / 1.5 : 0, oscuro = e.sinLuz ? 0.75 : 1;
  MOTOR.hemi.intensity = (0.3 + 0.38 * dia) * oscuro;
  MOTOR.hemi.color.setRGB(0.55 + 0.22 * dia, 0.6 + 0.22 * dia, 0.85);
  MOTOR.sol.intensity = 0.1 + 0.45 * dia;
  MOTOR.sol.color.setRGB(1, 0.93 - 0.3 * ocaso, 0.97 - 0.5 * ocaso);
  const fondo = new THREE.Color().setRGB((0.18 + 0.3 * dia) * oscuro, (0.2 + 0.32 * dia) * oscuro, (0.32 + 0.25 * dia) * oscuro);
  MOTOR.escena.background.copy(fondo); MOTOR.escena.fog.color.copy(fondo);
  MOTOR.escena.fog.near = 44 + 6 * dia; MOTOR.escena.fog.far = 76 + 19 * dia;
  // de noche llevas una linterna: un círculo de luz a tu alrededor
  if (!VISTA.linterna) { VISTA.linterna = new THREE.PointLight(0xffe2b0, 0, 11, 1.6); MOTOR.escena.add(VISTA.linterna); }
  const J = e.jugador; VISTA.linterna.position.set(J.x + Math.sin(J.a) * 1.5, 2.2, J.z + Math.cos(J.a) * 1.5);
  VISTA.linterna.intensity = J.duerme ? 0 : (1 - dia) * 1.6;
  luzEstacion();
}
// dentro de una planta de la torre: los fluorescentes (sin hora del día) y el fondo negro, como un edificio sin ventanas a la calle
function luzOficina(e) {
  const tenue = e.sinLuz ? 0.55 : 1;
  MOTOR.hemi.intensity = 0.62 * tenue; MOTOR.hemi.color.setHex(0xdce8f0); MOTOR.sol.intensity = 0.25 * tenue; MOTOR.sol.color.setHex(0xf0f4ff);
  MOTOR.escena.background.setHex(0x0c0e14); MOTOR.escena.fog.color.setHex(0x0c0e14); MOTOR.escena.fog.near = 40; MOTOR.escena.fog.far = 80;
  if (!VISTA.linterna) { VISTA.linterna = new THREE.PointLight(0xffe2b0, 0, 11, 1.6); MOTOR.escena.add(VISTA.linterna); }
  const J = e.jugador; VISTA.linterna.position.set(J.x + Math.sin(J.a) * 1.5, 2.2, J.z + Math.cos(J.a) * 1.5);
  VISTA.linterna.intensity = e.sinLuz && !J.duerme ? 1.2 : 0;
}
// la cámara: sigue al jugador, algo por delante de donde apunta
function pintaCamara(J, dt) {
  const cx = J.x + Math.sin(J.a) * 2.5, cz = J.z + Math.cos(J.a) * 1.8;
  VISTA.cx = VISTA.cx == null ? cx : VISTA.cx + (cx - VISTA.cx) * Math.min(1, dt * 5);
  VISTA.cz = VISTA.cz == null ? cz : VISTA.cz + (cz - VISTA.cz) * Math.min(1, dt * 5);
  camaraEn(VISTA.cx + tiembla(), VISTA.cz + tiembla()); avanzaTapan(J.x, J.z, dt);
}
function pintaMundo(AJ, e, dt) {
  avanzaEfectos(e.jugador, dt); pintaJugador(e.jugador, dt); pintaRopa(e.jugador); pintaZombis(e, dt); pintaRuidos(e); pintaHuellas(e); pintaLuz(AJ, e); pintaCamara(e.jugador, dt);
  const u = MOTOR.postMat.uniforms, J = e.jugador;
  u.dano.value = Math.max(0, u.dano.value - dt * 2); u.frio.value = J.duerme ? 0.8 : 0;
}
// la luz de la ciudad de fondo (menús): la de día de Ratkov, sin linterna
function luzDeFondo() {
  MOTOR.nieve.visible = true;
  MOTOR.hemi.intensity = 0.68; MOTOR.hemi.color.setHex(0xc4d2e4); MOTOR.sol.intensity = 0.55; MOTOR.sol.color.setHex(0xeef0f8);
  MOTOR.escena.background.setHex(0x7a8692); MOTOR.escena.fog.color.setHex(0x8a96a2); MOTOR.escena.fog.near = 50; MOTOR.escena.fog.far = 95;
  if (VISTA.linterna) VISTA.linterna.intensity = 0;
}

;
// Fans of Zombies · EL HUD (pantalla): vida, hambre, sed, sueño e infección; la hora y el día; tu ruido; la nota del parche de
// Microblizz; la radio (los avisos); la mochila con sus teclas; el arma; y la etiqueta «F REGISTRAR» encima de lo que tienes al lado.
'use strict';
const HUD = { avisos: [], parche: null, tParche: 0, ruidoMax: 0 };
function montaHud() {
  el('zb').innerHTML = '<div id="h-ets"></div><div class="panel zb-necesidades" id="h-nec"></div><div class="panel zb-reloj" id="h-reloj"></div>' +
    '<div class="panel zb-ruido" id="h-ruido"></div><div class="zb-parche" id="h-parche" hidden></div><div class="zb-radio" id="h-radio" hidden></div>' +
    '<div class="zb-hotbar" id="h-mochila"></div><div class="panel zb-arma" id="h-arma"></div><div class="zb-ayuda" id="h-ayuda"></div>' +
    '<div class="zb-tuto" id="h-tuto" hidden></div><div class="zb-jefe" id="h-jefe" hidden></div><div class="panel zb-arma zb-coche" id="h-coche" hidden></div><b class="zb-et accion" id="h-accion" hidden></b><div class="zb-registro" id="h-registro" hidden><i></i></div>';
  el('h-ayuda').innerHTML = [['WASD', 'andar'], ['MAYÚS', 'correr'], ['C', 'agacharse'], ['CLIC', 'atacar'], ['CLIC DCHO / R', 'empujar'], ['1-6', 'arma'], ['Z', 'dormir'], ['F', 'registrar / puerta'], ['B', 'tablas'], ['TAB', 'mochila'], ['M', 'mapa'], ['ESC', 'pausa']]
    .map(([k, t]) => '<span><b>' + esc(tr(k)) + '</b>' + esc(tr(t)) + '</span>').join('');
  HUD.avisos.length = 0; HUD.parche = null;
}
function barraHud(nombre, v, color, nota) {
  return '<div class="zb-nec"><div class="fila"><span class="lab">' + esc(tr(nombre)) + '</span><b>' + Math.ceil(v) + '</b></div><i class="barra"><i style="width:' + Math.max(0, Math.min(100, v)) + '%;background:' + color + '"></i></i>' +
    (nota ? '<small>' + esc(tr(nota)) + '</small>' : '') + '</div>';
}
function pintaNecesidades(AJ, J) {
  const bajo = AJ.necesidades.aviso, estados = [];
  if (J.agacha && !J.duerme) estados.push('<span>' + esc(tr('AGACHADO')) + '</span>');
  if (J.duerme) estados.push('<span>' + esc(tr('DURMIENDO')) + '</span>');
  if (J.infeccion > 0) estados.push('<span class="malo">' + esc(tr('INFECTADO')) + ' ' + Math.ceil(J.infeccion) + '%</span>');
  if (ZOM.sangra(ZOM.AJ, J) > 0) estados.push('<span class="malo">' + esc(tr('SANGRAS (V)')) + '</span>');   // las heridas (js/heridas.js)
  if ((J.heridas || []).some((h) => h.tipo === 'fractura' && !h.tablilla)) estados.push('<span class="malo">' + esc(tr('HUESO ROTO')) + '</span>');
  if (ZOM.dolor(ZOM.AJ, J) > 30) estados.push('<span>' + esc(tr('DOLOR')) + '</span>');
  el('h-nec').innerHTML = barraHud('VIDA', J.vida / J.max * 100, 'var(--rk-bien)') + barraHud('AGUANTE', J.aguante, J.agotado ? 'var(--rk-mal)' : '#e8e0a0', J.agotado ? 'Agotado: no corres y pegas flojo' : '') +
    barraHud('HAMBRE', J.hambre, '#ffb03a', J.hambre < bajo ? 'Te suenan las tripas (pulsa E)' : '') + barraHud('SED', J.sed, '#58c8ff', J.sed < bajo ? 'Tienes sed (pulsa Q)' : '') +
    barraHud('SUEÑO', J.sueno, '#c99bff', J.sueno < bajo ? 'Te cuesta seguir despierto (pulsa Z)' : '') + '<div class="estados">' + estados.join('') + '</div>';
}
function pintaReloj(AJ, e) {
  const noche = ZOM.esNoche(AJ, e.min), h = ZOM.horaDe(e.min), falta = ZOM.anochece(AJ, e.min) - h;
  const nota = !noche && falta < 120 ? trf('Anochece en %1 min', Math.ceil(falta)) : noche ? tr('NOCHE: te ven menos, pero no ves nada') : '';
  el('h-reloj').innerHTML = '<span class="lab">' + esc(trf('DÍA %1', ZOM.diaDe(e.min))) + ' · ' + esc(tr(ZOM.estacion(AJ, e.min).n)) + (e.sinLuz ? ' · ' + esc(tr('SIN LUZ')) : '') + '</span>' + (e.planta ? '<span class="lab planta">' + esc(textoPlanta(AJ, e.planta)) + '</span>' : '') + '<b>' + ZOM.textoHora(e.min) + '</b><span class="zb-noche">' + esc(nota) + '</span>';
}
function pintaRuido(AJ, e) {
  const J = e.jugador, mio = e.ruidos.filter((r) => r.quien === 'jugador').reduce((m, r) => Math.max(m, r.r * r.t / r.max), 0);
  HUD.ruidoMax = Math.max(mio, HUD.ruidoMax - 0.4);
  const n = Math.min(5, Math.ceil(HUD.ruidoMax / 6)), txt = J.agacha ? 'Agachado: no haces ruido al andar' : J.corre ? 'Corriendo: te oyen de lejos' : 'Andando: te oyen de cerca';
  let extra = '';
  if (J.A.oye) { const k = ZOM.vivos(e).filter((z) => ZOM.dist(z.x, z.z, J.x, J.z) < J.A.oye).length; extra = '<small class="oye">' + esc(trf('Tus orejas oyen %1 fans cerca', k)) + '</small>'; }
  el('h-ruido').innerHTML = '<span class="lab">' + esc(tr('TU RUIDO')) + '</span><i class="zb-ondas">' + [1, 2, 3, 4, 5].map((i) => '<i' + (i > n ? ' class="off"' : '') + '></i>').join('') + '</i><small>' + esc(tr(txt)) + '</small>' + extra;
}
// lo que le queda al arma (barra verde a roja)
function barraDesgaste(AJ, J) {
  const a = ZOM.armaLleva(J, J.arma), p = a && a.p, W = AJ.armas[J.arma];
  if (!p || p.dur == null) return '';
  const f = p.dur / W.dur;
  return '<i class="barra"><i style="width:' + Math.round(f * 100) + '%;background:' + (f > 0.5 ? 'var(--rk-bien)' : f > 0.2 ? 'var(--rk-oro)' : 'var(--rk-mal)') + '"></i></i>';
}
function pintaHotbar(AJ, J) {
  const suma = (que) => Object.keys(AJ.objetos).reduce((s, id) => s + ((AJ.objetos[id].usa || {})[que] && que !== 'vida' ? ZOM.cuantosLleva(J, id) : 0), 0);
  const cosas = [['COMER', 'E', suma('hambre')], ['BEBER', 'Q', suma('sed')], ['VENDAS', 'V', ZOM.cuantosLleva(J, 'venda')], ['CARTUCHOS', '', ZOM.cuantosLleva(J, 'cartuchos')], ['MOCHILA', 'TAB', null]];
  el('h-mochila').innerHTML = cosas.map(([n, k, c]) => '<span class="' + (c === 0 ? 'vacio' : '') + '"><em>' + k + '</em>' + esc(tr(n)) + (c == null ? '' : '<b>' + c + '</b>') + '</span>').join('');
  const W = AJ.armas[J.arma];
  el('h-arma').innerHTML = '<span class="lab">' + esc(tr(W.n)) + ' · ' + (Object.keys(AJ.armas).indexOf(J.arma) + 1) + '</span>' + barraDesgaste(AJ, J) + '<b>' + (!ZOM.lleva(J, J.arma) ? '✕' : W.municion ? ZOM.cuantosLleva(J, W.municion) : '—') + '</b><span class="lab ' + (W.municion ? 'malo' : '') + '">' +
    esc(tr(W.municion ? 'DISPARAR = MUCHO RUIDO' : 'GOLPEAR = POCO RUIDO')) + '</span>';
}
// la etiqueta encima del sitio que puedes registrar, y la barra mientras registras
function pintaAccion(e, cerca, hueco) {
  const a = el('h-accion'), J = e.jugador, r = el('h-registro'), H = !cerca && hueco && e.huecos[hueco.id];
  a.hidden = (!cerca && !H) || !!J.registra || !!J.clava || !!J.desmonta;
  if (H && !J.registra && !J.clava) { const p = sueloAPantalla(hueco.x, 2.4, hueco.z); a.textContent = textoHueco(hueco, H, J); a.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,-100%)'; }
  if (cerca && !J.registra) { const p = sueloAPantalla(cerca.x, 1.6, cerca.z); a.textContent = textoSitio(e, cerca); a.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,-100%)'; }
  r.hidden = !J.registra && !J.clava && !J.desmonta;
  if (J.desmonta) { const p = sueloAPantalla(J.x, 2.8, J.z); r.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,-100%)'; r.firstChild.style.width = (100 - J.desmonta.t / (J.desmonta.total || ZOM.AJ.desmontar.tiempo) * 100) + '%'; }
  if (J.clava) { const p = sueloAPantalla(J.x, 2.8, J.z); r.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,-100%)'; r.firstChild.style.width = (100 - J.clava.t / (J.clava.total || ZOM.AJ.huecos.barricada.tiempo) * 100) + '%'; }
  if (J.registra) { const p = sueloAPantalla(J.x, 2.8, J.z), tot = ZOM.AJ.botin.tiempo * (J.A.registra || 1); r.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,-100%)'; r.firstChild.style.width = (100 - J.registra.t / tot * 100) + '%'; }
}
// la radio: los avisos de lo que pasa (se van solos)
function avisa(txt, clase) { HUD.avisos.push({ txt, clase: clase || '', t: 6 }); if (HUD.avisos.length > 4) HUD.avisos.shift(); }
function pintaAvisos(dt) {
  HUD.avisos.forEach((a) => (a.t -= dt)); HUD.avisos = HUD.avisos.filter((a) => a.t > 0);
  const r = el('h-radio'); r.hidden = !HUD.avisos.length;
  r.innerHTML = '<b>' + esc(tr('RADIO')) + '</b>' + HUD.avisos.map((a) => '<p class="' + a.clase + '">' + esc(a.txt) + '</p>').join('');
  const p = el('h-parche'); HUD.tParche -= dt; p.hidden = !HUD.parche || HUD.tParche <= 0;
  if (HUD.parche && !p.hidden) p.innerHTML = '<b>' + esc(trf('PARCHE 1.0.%1 DE MICROBLIZZ', HUD.parche.dia)) + '</b><span>' + esc(tr(HUD.parche.parche.n)) + ' ' + esc(tr('«Lo sentimos (no)». — El equipo de Comunidad')) + '</span>';
}
// el cartel sobre un sitio: registrar, abrir o, en las escaleras, subir y bajar
function textoSitio(e, s) {
  if (s.tipo === 'torre') return tr('F  ENTRAR EN LA TORRE');
  if (s.coche) return textoCoche(e, s);
  if (s.tipo === 'maletero') return tr(e.registrados[s.id] ? 'F  ABRIR EL MALETERO' : 'F  REGISTRAR EL MALETERO');
  if (s.tipo === 'superviviente') return trf('F  RESCATAR A %1', ZOM.AJ.animales[s.animal].n);
  if (s.tipo === 'escalera') return s.a === 0 ? tr('F  SALIR A LA CALLE') : s.a === ZOM.AZOTEA(ZOM.AJ) ? tr('F  SUBIR A LA AZOTEA') : trf(s.desdeArriba ? 'F  BAJAR A LA PLANTA %1' : 'F  SUBIR A LA PLANTA %1', s.a);
  return tr(e.registrados[s.id] ? 'F  ABRIR' : 'F  REGISTRAR');
}
const textoPlanta = (AJ, n) => (n === ZOM.AZOTEA(AJ) ? tr('AZOTEA DE LA TORRE') : trf('TORRE · PLANTA %1', n));
// la vida del CEO, arriba en el centro, mientras estás en la azotea
function pintaJefe(AJ, e) {
  const b = el('h-jefe'), ceo = e.planta === ZOM.AZOTEA(AJ) && e.zombis.find((z) => z.T.jefe && z.vida > 0);
  b.hidden = !ceo; if (!ceo) return;
  b.innerHTML = '<b>' + esc(tr('EL CEO DE MICROBLIZZ')) + '</b><span>' + esc(tr('«Esto es una reestructuración»')) + '</span><i><s style="width:' + Math.max(0, ceo.vida / ceo.T.vida * 100).toFixed(1) + '%"></s></i>';
}
// lo que se puede hacer en la puerta o ventana de al lado
function textoHueco(hueco, H, J) {
  const partes = [];
  if (hueco.tipo === 'puerta' && !H.roto && !H.tablas) partes.push(tr(H.abierta ? 'F  CERRAR' : 'F  ABRIR'));
  if (H.tablas < ZOM.AJ.huecos.barricada.max) partes.push(trf('B  TABLAS (%1/3)', H.tablas));
  else partes.push(tr('TAPADA (3/3)'));
  return partes.join('   ');
}
function pintaHud(AJ, e, cerca, dt, hueco) {
  const J = e.jugador;
  pintaJefe(AJ, e); pintaVolante(e);
  pintaNecesidades(AJ, J); pintaReloj(AJ, e); pintaRuido(AJ, e); pintaHotbar(AJ, J); pintaAccion(e, cerca, hueco); pintaAvisos(dt);
}

;
// Fans of Zombies · LA ROPA EN LA VENTANA DE LA MOCHILA (pantalla, ADR 079): la columna «PUESTO» con los huecos de la ropa (cabeza,
// cuerpo, piernas, pies) y la mochila, con lo que le queda a cada prenda, el botón de coser, la riñonera y los bolsillos. Clic en una
// prenda puesta para quitártela; clic derecho en una prenda o una mochila (tuya o del sitio), o arrastrarla a los huecos, para
// ponértela. Los dibujos de la ropa
// y de las mochilas también están aquí (los usa dibujaObjeto de js/ventana-mochila.js).
'use strict';
const HUECOS_ROPA = [['cabeza', 'CABEZA'], ['cuerpo', 'CUERPO'], ['piernas', 'PIERNAS'], ['pies', 'PIES']];
const QUE_HACE_ROPA = { gorro: 'Menos hambre con frío', casco: 'Protege la cabeza de los mordiscos', abrigo: 'Sin hambre de frío; en verano, más sed', cuero: 'Protege torso y brazos; sus heridas infectan menos', chubasquero: 'Con lluvia se te oye aún menos', vaqueros: 'Protege las piernas de los mordiscos', chandal: 'Correr cansa menos', botasNieve: 'Dejas la mitad de huellas', zapatillas: 'Pasos más silenciosos', botasGoma: 'El barro de la primavera no te cansa', mochilaP: '4 × 4 casillas', mochilaM: '5 × 5 casillas', mochilaG: '6 × 7 casillas, pero vas más lento' };
const COLOR_EQUIPO = { gorro: '#5a2a2a', casco: '#2a2e36', abrigo: '#4a3e2a', cuero: '#3a2418', chubasquero: '#5a4a1a', vaqueros: '#24344a', chandal: '#2e3038', botasNieve: '#3a2a1e', zapatillas: '#4a4a4a', botasGoma: '#1e3a24', mochilaP: '#4a3a24', mochilaM: '#3a4a2a', mochilaG: '#4a2a1a' };
// los dibujos (sobre 0..1 del ancho y alto de su caja)
const DIBUJO_EQUIPO = {
  gorro: (P) => { P('#c8282e', 0.2, 0.35, 0.6, 0.4); P('#e8e0d0', 0.2, 0.65, 0.6, 0.12); P('#e8e0d0', 0.44, 0.2, 0.12, 0.14); },
  casco: (P) => { P('#2a2e36', 0.15, 0.2, 0.7, 0.55); P('#9ad8ff', 0.3, 0.4, 0.5, 0.18); P('#c8282e', 0.15, 0.2, 0.7, 0.06); },
  abrigo: (P) => { P('#7a6a4a', 0.15, 0.12, 0.7, 0.8); P('#5a4a32', 0.47, 0.12, 0.06, 0.8); P('#e8e0d0', 0.15, 0.12, 0.7, 0.1); },
  cuero: (P) => { P('#3a2418', 0.15, 0.12, 0.7, 0.8); P('#6a4430', 0.18, 0.14, 0.18, 0.3); P('#c8ccd4', 0.48, 0.2, 0.04, 0.6); },
  chubasquero: (P) => { P('#e8c020', 0.12, 0.12, 0.76, 0.8); P('#b89010', 0.12, 0.12, 0.76, 0.12); },
  vaqueros: (P) => { P('#2a4a7a', 0.25, 0.08, 0.5, 0.86); P('#1a2a4a', 0.48, 0.3, 0.04, 0.64); },
  chandal: (P) => { P('#3a3e48', 0.25, 0.08, 0.5, 0.86); P('#e8e8e8', 0.27, 0.1, 0.05, 0.82); P('#e8e8e8', 0.68, 0.1, 0.05, 0.82); },
  botasNieve: (P) => { P('#5a3a24', 0.1, 0.3, 0.32, 0.5); P('#5a3a24', 0.58, 0.3, 0.32, 0.5); P('#e8e0d0', 0.1, 0.3, 0.32, 0.1); P('#e8e0d0', 0.58, 0.3, 0.32, 0.1); },
  zapatillas: (P) => { P('#e8e8e8', 0.08, 0.45, 0.36, 0.3); P('#e8e8e8', 0.56, 0.45, 0.36, 0.3); P('#c8282e', 0.08, 0.68, 0.36, 0.07); P('#c8282e', 0.56, 0.68, 0.36, 0.07); },
  botasGoma: (P) => { P('#2a6a3a', 0.12, 0.2, 0.3, 0.6); P('#2a6a3a', 0.58, 0.2, 0.3, 0.6); P('#1a4a2a', 0.12, 0.72, 0.3, 0.08); P('#1a4a2a', 0.58, 0.72, 0.3, 0.08); },
  mochilaP: (P) => mochilaDibujo(P, '#8a6a3a'),
  mochilaM: (P) => mochilaDibujo(P, '#5a7a3a'),
  mochilaG: (P) => mochilaDibujo(P, '#9a4a2a'),
};
function mochilaDibujo(P, c) { P(c, 0.18, 0.15, 0.64, 0.75); P('#2a2420', 0.3, 0.06, 0.4, 0.1); P('#2a2420', 0.26, 0.5, 0.48, 0.2); P('#e8c040', 0.46, 0.56, 0.08, 0.08); }

// la columna de lo puesto: huecos de ropa, la mochila, coser, la riñonera y los bolsillos
function htmlEquipo(e) {
  const J = e.jugador, AJ = ZOM.AJ;
  const huecos = HUECOS_ROPA.map(([h, n]) => htmlHuecoRopa(AJ, J.equipo[h], h, n)).join('');
  const M = J.equipo.mochila;
  return '<section class="vm-equipo"><header><b>' + esc(tr('PUESTO')) + '</b></header><div class="vm-huecos">' + huecos +
    '<div class="vm-hueco mochila" title="' + esc(tr(QUE_HACE_ROPA[M] || '')) + '"><span>' + esc(tr('MOCHILA')) + '</span>' + cajaEquipo(M) + '<em>' + esc(tr(AJ.objetos[M].n)) + '</em></div></div>' +
    '<div class="vm-acciones"><button class="vm-accion' + (puedeCoser(AJ, J) ? '' : ' no') + '" id="vm-coser">' + esc(tr('COSER (1 TELA)')) + '</button></div>' +
    '<b class="vm-sub">' + esc(tr('RIÑONERA')) + '</b>' + htmlRejilla(J, 'rinonera') +
    '<b class="vm-sub">' + esc(tr('BOLSILLOS')) + '</b>' + htmlRejilla(J, 'bolsillos') +
    '<p class="vm-ayuda">' + esc(tr('Clic derecho en ropa o en una mochila para ponértela. Clic en lo puesto para quitártelo.')) + '</p></section>';
}
function htmlHuecoRopa(AJ, p, h, n) {
  const f = p ? p.dur / AJ.ropa[p.id].dur : 0;
  return '<div class="vm-hueco' + (p ? ' lleno' : '') + '" data-hueco="' + h + '" title="' + esc(p ? tr(QUE_HACE_ROPA[p.id]) : '') + '"><span>' + esc(tr(n)) + '</span>' +
    (p ? cajaEquipo(p.id) + '<i class="barra"><i style="width:' + Math.round(f * 100) + '%;background:' + (f > 0.5 ? 'var(--rk-bien)' : f > 0.2 ? 'var(--rk-oro)' : 'var(--rk-mal)') + '"></i></i><em>' + esc(tr(AJ.objetos[p.id].n)) + '</em>' : '<div class="vm-vacio"></div><em>—</em>') + '</div>';
}
const cajaEquipo = (id) => '<div class="vm-caja"><canvas width="32" height="32" data-id="' + id + '" data-gr="0"></canvas></div>';
const puedeCoser = (AJ, J) => ZOM.lleva(J, 'tela') && ZOM.puesto(J).some((p) => p.dur < AJ.ropa[p.id].dur);
// una rejilla de una bolsa con sus piezas
function htmlRejilla(J, bolsa) {
  const m = J[bolsa], C = VM.celda, AJ = ZOM.AJ;
  return '<div class="vm-rejilla" data-bolsa="' + bolsa + '" style="width:' + m.w * C + 'px;height:' + m.h * C + 'px">' +
    m.piezas.map((p) => htmlPieza(p.id, p.n, p.gr, 'mia', 'data-bolsa="' + bolsa + '" data-uid="' + p.uid + '" title="' + esc(tr(AJ.objetos[p.id].n)) + '"')).join('') + '</div>';
}
function enganchaEquipo(v) {
  const e = JUEGO.e, AJ = ZOM.AJ;
  v.querySelectorAll('.vm-hueco.lleno').forEach((d) => (d.onclick = () => resultadoEquipo(ZOM.quitarse(AJ, e, d.dataset.hueco))));
  el('vm-coser').onclick = () => resultadoEquipo(ZOM.coser(AJ, e));
}
// clic derecho en una cosa (tuya o del sitio): si se pone, te la pones; si se usa, la usas
// (soltar = se ha arrastrado a los huecos: lo que no se pone se queda donde estaba)
function usaOPon(desde, id, soltar) {
  const e = JUEGO.e, AJ = ZOM.AJ;
  if (ZOM.esRopa(AJ, id) || ZOM.esMochila(AJ, id)) return resultadoEquipo(ZOM.ponerse(AJ, e, desde));
  if (soltar) return resultadoEquipo(ZOM.error('noSePone'));
  if (desde.bolsa && (AJ.objetos[id].usa || AJ.objetos[id].cura)) { const r = ZOM.usar(AJ, e, id); if (!r.ok) avisa(tr('No puedes hacer eso ahora.')); pintaMochila(); }
}
function resultadoEquipo(r) {
  if (!r.ok) avisa(tr({ faltan: 'Te falta tela.', nadaQueCoser: 'No llevas nada roto.', noSePone: 'Eso no se pone.', noEsta: 'Eso ya no está.' }[r.codigo] || 'No puedes hacer eso ahora.'));
  else play('coge');
  pintaMochila();
}

;
// Fans of Zombies · EL CUERPO EN LA MOCHILA (pantalla, ADR 082): el muñeco con las 6 partes de colores (verde sano, amarillo arañazo,
// naranja corte, rojo mordisco o sangrando, blanco vendado, marrón venda sucia, morado roto). Tocar una parte enseña sus heridas y los botones para
// curarlas (VENDAR, DESINFECTAR, COSER, TABLILLA) con cuántos te quedan. Arriba, el dolor y si llevas analgésicos. Aquí también están
// los dibujos de las curas nuevas (los usa dibujaObjeto de js/ventana-mochila.js).
'use strict';
const VCUERPO = { parte: null };
const NOMBRE_PARTE = { cabeza: 'CABEZA', torso: 'TORSO', brazoI: 'BRAZO IZQ.', brazoD: 'BRAZO DCHO.', piernaI: 'PIERNA IZQ.', piernaD: 'PIERNA DCHA.' };
const BOTON_CURA = { vendar: ['VENDAR', 'venda'], desinfectar: ['DESINFECTAR', 'desinfectante'], puntos: ['COSER', 'aguja'], tablilla: ['TABLILLA', 'tablilla'] };
const COLOR_CURAS = { desinfectante: '#3a2a1a', aguja: '#3a3a4a', tablilla: '#4a3a24', analgesico: '#3a4a5a', antibiotico: '#5a2a2a' };
const DIBUJO_CURAS = {
  desinfectante: (P) => { P('#8a5a2a', 0.3, 0.25, 0.4, 0.7); P('#e8e0d0', 0.36, 0.45, 0.28, 0.2); P('#2a2e36', 0.38, 0.1, 0.24, 0.15); },
  aguja: (P) => { P('#c8ccd4', 0.2, 0.47, 0.6, 0.06); P('#c8282e', 0.25, 0.3, 0.5, 0.12); P('#c8282e', 0.3, 0.6, 0.4, 0.1); },
  tablilla: (P) => { P('#9a6a3a', 0.3, 0.05, 0.14, 0.9); P('#9a6a3a', 0.56, 0.05, 0.14, 0.9); P('#e8e0d0', 0.25, 0.35, 0.5, 0.08); P('#e8e0d0', 0.25, 0.6, 0.5, 0.08); },
  analgesico: (P) => { P('#e8e8e8', 0.2, 0.3, 0.6, 0.45); P('#58a8e8', 0.2, 0.3, 0.6, 0.12); P('#58a8e8', 0.42, 0.5, 0.16, 0.14); },
  antibiotico: (P) => { P('#e8e8e8', 0.2, 0.3, 0.6, 0.45); P('#c8282e', 0.2, 0.3, 0.6, 0.12); P('#c8282e', 0.42, 0.5, 0.16, 0.14); },
};

// el color de una parte: lo peor que tiene
function estadoParte(J, parte) {
  const hs = ZOM.heridasEn(J, parte), AJ = ZOM.AJ;
  if (!hs.length) return 'sana';
  if (hs.some((h) => h.tipo === 'fractura' && !h.tablilla)) return 'rota';
  if (hs.some((h) => ZOM.sangraDe(AJ, h) > 0)) return 'sangra';
  if (hs.some((h) => h.venda && h.venda.t >= AJ.cuerpo.vendaSucia)) return 'sucia';
  if (hs.every((h) => h.venda || h.tablilla || h.puntos)) return 'vendada';
  return hs.some((h) => h.tipo === 'mordisco') ? 'mordisco' : hs.some((h) => h.tipo === 'corte' || h.tipo === 'profundo') ? 'corte' : 'aranazo';
}
function htmlCuerpo(e) {
  const J = e.jugador, AJ = ZOM.AJ, dolor = ZOM.dolor(AJ, J);
  const partes = ZOM.PARTES.map((p) => '<button type="button" class="vm-parte p-' + p + ' ' + estadoParte(J, p) + (VCUERPO.parte === p ? ' sel' : '') + '" data-parte="' + p + '" title="' + esc(tr(NOMBRE_PARTE[p])) + '"></button>').join('');
  const nota = J.analgesico > 0 ? trf('Analgésicos: %1 h', Math.ceil(J.analgesico)) : trf('Dolor: %1', Math.round(dolor));
  return '<section class="vm-cuerpo"><header><b>' + esc(tr('CUERPO')) + '</b></header><div class="vm-munyeco">' + partes + '</div>' +
    '<p class="vm-dolor' + (dolor > 30 ? ' malo' : '') + '">' + esc(nota) + (J.infeccion > 0 ? ' · <span class="malo">' + esc(trf('Infección %1%', Math.ceil(J.infeccion))) + '</span>' : '') + '</p>' +
    htmlParte(J) + '</section>';
}
// las heridas de la parte elegida, con sus curas
function htmlParte(J) {
  const p = VCUERPO.parte;
  if (!p) return '<p class="vm-ayuda">' + esc(tr('Toca una parte del cuerpo para ver sus heridas.')) + '</p>';
  const hs = ZOM.heridasEn(J, p);
  return '<div class="vm-heridas"><b>' + esc(tr(NOMBRE_PARTE[p])) + '</b>' + (hs.length ? hs.map((h) => htmlHerida(J, h)).join('') : '<p>' + esc(tr('Sin heridas.')) + '</p>') + '</div>';
}
function htmlHerida(J, h) {
  const AJ = ZOM.AJ, notas = [];
  if (ZOM.sangraDe(AJ, h) > 0) notas.push('<span class="malo">' + esc(tr('SANGRA')) + '</span>');
  if (h.venda) notas.push(esc(tr(h.venda.t >= AJ.cuerpo.vendaSucia ? 'VENDA SUCIA' : 'VENDADA')));
  if (h.desinf) notas.push(esc(tr('DESINFECTADA')));
  if (h.puntos) notas.push(esc(tr('COSIDA')));
  if (h.tablilla) notas.push(esc(tr('CON TABLILLA')));
  const botones = ZOM.CURAS.filter((c) => ZOM.puedeCurar(AJ, h, c)).map((c) => {
    const [n, cosa] = BOTON_CURA[c], hay = ZOM.cuantosLleva(J, cosa);
    return '<button type="button" class="vm-accion' + (hay ? '' : ' no') + '" data-herida="' + h.id + '" data-cura="' + c + '">' + esc(tr(n)) + ' (' + hay + ')</button>';
  }).join('');
  return '<div class="vm-herida"><em>' + esc(tr(AJ.cuerpo.heridas[h.tipo].n)) + '</em> ' + notas.join(' · ') + '<div class="vm-acciones">' + botones + '</div></div>';
}
function enganchaCuerpo(v) {
  v.querySelectorAll('.vm-parte').forEach((b) => (b.onclick = () => { VCUERPO.parte = VCUERPO.parte === b.dataset.parte ? null : b.dataset.parte; pintaMochila(); }));
  v.querySelectorAll('.vm-herida [data-cura]').forEach((b) => (b.onclick = () => {
    const r = ZOM.cura(ZOM.AJ, JUEGO.e, +b.dataset.herida, b.dataset.cura);
    if (!r.ok) avisa(tr({ faltan: 'No te queda de eso.', noHaceFalta: 'No hace falta.' }[r.codigo] || 'No puedes hacer eso ahora.'));
    pintaMochila();
  }));
}

;
// Fans of Zombies · LA FICHA DEL COCHE (pantalla, ADR 083): al abrir el maletero sale, junto a él, cada pieza del coche con su barra y
// sus botones: QUITAR (a tu mochila, con su estado), PONER (la mejor que lleves de ese tipo), y en el motor REPARAR (una pieza de
// motor) y DESMONTAR (lo deja a 0 y te da piezas de motor). Todo pide llave inglesa. También el sitio que queda en el maletero y los
// dibujos de las piezas nuevas (los usa dibujaObjeto de js/ventana-mochila.js).
'use strict';
const NOMBRE_PIEZA = { motor: 'MOTOR', rueda: 'RUEDA', bateria: 'BATERÍA', frenos: 'FRENOS', cristales: 'CRISTALES' };
const NOMBRE_RUEDA = ['DEL. IZQ.', 'DEL. DCHA.', 'TRAS. IZQ.', 'TRAS. DCHA.'];
const COLOR_PIEZAS = { llaveInglesa: '#3a3e46', rueda: '#2a2a2e', bateria: '#2a3a2a', frenos: '#3a3a3a', parabrisas: '#24405a', piezasMotor: '#3a3430' };
const DIBUJO_PIEZAS = {
  llaveInglesa: (P) => { P('#c8ccd4', 0.42, 0.2, 0.16, 0.7); P('#c8ccd4', 0.28, 0.08, 0.44, 0.16); P('#2a2e36', 0.44, 0.08, 0.12, 0.08); },
  rueda: (P) => { P('#111', 0.1, 0.1, 0.8, 0.8); P('#8a8e96', 0.32, 0.32, 0.36, 0.36); P('#111', 0.45, 0.45, 0.1, 0.1); },
  bateria: (P) => { P('#2a2a2e', 0.08, 0.25, 0.84, 0.6); P('#c8282e', 0.18, 0.15, 0.12, 0.12); P('#e8e8e8', 0.7, 0.15, 0.12, 0.12); P('#e8c040', 0.35, 0.45, 0.3, 0.2); },
  frenos: (P) => { P('#6a6e76', 0.15, 0.3, 0.7, 0.4); P('#2a2a2e', 0.2, 0.36, 0.6, 0.12); },
  parabrisas: (P) => { P('#9ad8ff', 0.06, 0.15, 0.88, 0.7); P('#e8f4ff', 0.2, 0.25, 0.15, 0.45); P('#2a2e36', 0.06, 0.15, 0.88, 0.06); },
  piezasMotor: (P) => { P('#6a6e76', 0.2, 0.2, 0.3, 0.3); P('#8a5a2a', 0.5, 0.45, 0.3, 0.3); P('#c8ccd4', 0.25, 0.6, 0.2, 0.2); },
};
function htmlCoche(e) {
  const AJ = ZOM.AJ, id = e.abierto.slice(6), c = ZOM.cocheDe(e, id);
  if (!c) return '';
  const P = ZOM.piezas(AJ, c), J = e.jugador, llave = ZOM.lleva(J, 'llaveInglesa');
  const filas = [filaPieza(J, 'motor', null, P.motor), ...P.ruedas.map((r, i) => filaPieza(J, 'rueda', i, r)), filaPieza(J, 'bateria', null, P.bateria), filaPieza(J, 'frenos', null, P.frenos), filaPieza(J, 'cristales', null, P.cristales)];
  const ocupa = ZOM.casillasDe(AJ, e.contenidos[e.abierto] || []);
  return '<section class="vm-coche"><header><b>' + esc(tr('EL COCHE')) + '</b></header>' + (llave ? '' : '<p class="malo">' + esc(tr('Necesitas una llave inglesa para tocar las piezas.')) + '</p>') +
    filas.join('') + '<p class="vm-ayuda">' + esc(trf('Maletero: %1 de %2 casillas', ocupa, AJ.coches.maletero)) + '</p></section>';
}
// una pieza: nombre, barra y botones
function filaPieza(J, pieza, i, v) {
  const n = tr(NOMBRE_PIEZA[pieza]) + (i != null ? ' ' + tr(NOMBRE_RUEDA[i]) : ''), datos = 'data-pieza="' + pieza + '"' + (i != null ? ' data-i="' + i + '"' : '');
  const barra = v == null ? '<span class="malo">' + esc(tr('NO TIENE')) + '</span>' : '<i class="barra"><i style="width:' + Math.round(v) + '%;background:' + (v > 50 ? 'var(--rk-bien)' : v > 20 ? 'var(--rk-oro)' : 'var(--rk-mal)') + '"></i></i><b>' + Math.round(v) + '</b>';
  return '<div class="vm-pz"><span>' + esc(n) + '</span>' + barra + '<div class="vm-acciones">' + botonesPieza(J, pieza, v).map(([acc, t, ok]) => '<button type="button" class="vm-accion' + (ok && ZOM.lleva(J, 'llaveInglesa') ? '' : ' no') + '" ' + datos + ' data-acc="' + acc + '">' + esc(t) + '</button>').join('') + '</div></div>';
}
function botonesPieza(J, pieza, v) {
  if (pieza === 'motor') return [['repara', tr('REPARAR') + ' (' + ZOM.cuantosLleva(J, 'piezasMotor') + ')', ZOM.lleva(J, 'piezasMotor') && v < 100], ['desmonta', tr('DESMONTAR'), v >= ZOM.AJ.coches.piezas.porPieza]];
  const obj = { rueda: 'rueda', bateria: 'bateria', frenos: 'frenos', cristales: 'parabrisas' }[pieza];
  return v == null ? [['pon', tr('PONER') + ' (' + ZOM.cuantosLleva(J, obj) + ')', ZOM.lleva(J, obj)]] : [['quita', tr('QUITAR'), true]];
}
function enganchaCoche(v) {
  const e = JUEGO.e, AJ = ZOM.AJ;
  v.querySelectorAll('.vm-coche [data-acc]').forEach((b) => (b.onclick = () => {
    const id = e.abierto.slice(6), pieza = b.dataset.pieza, i = b.dataset.i != null ? +b.dataset.i : null;
    const r = { quita: () => ZOM.quitaPieza(AJ, e, id, pieza, i, azarJuego), pon: () => ZOM.ponPieza(AJ, e, id, pieza, i), repara: () => ZOM.reparaMotor(AJ, e, id), desmonta: () => ZOM.desmontaMotor(AJ, e, id) }[b.dataset.acc]();
    if (!r.ok) avisa(tr(NO_PUEDES[r.codigo] || 'No puedes hacer eso ahora.'));
    pintaMochila();
  }));
}

;
// Fans of Zombies · LA VENTANA DE LA MOCHILA (pantalla): la rejilla Tetris de tu mochila y, al lado, lo que hay en el sitio que has
// abierto. Arrastra para mover (rueda del ratón o R para girar mientras arrastras), arrastra fuera de la rejilla para dejar,
// clic en lo del sitio para cogerlo, clic derecho en lo tuyo para usarlo (o ponértelo, si es ropa o una mochila: js/ventana-equipo.js).
// La mochila, la riñonera y los bolsillos son rejillas: se arrastra de una a otra. Tab la abre y la cierra; el mundo sigue mientras miras.
'use strict';
const VM = { abierta: false, arrastra: null, celda: 44 };
const COLOR_OBJ = { escopeta: '#4a3a2c', palanca: '#5a2a2a', judias: '#4a4430', chocolatina: '#4a3020', agua: '#24405a', refresco: '#5a2430', venda: '#4a4a52', cartuchos: '#5a2a1a', tablas: '#4a3a24', clavos: '#3a3e46', martillo: '#3a3430', pistola: '#2a2e36', bate: '#4a3a24', hacha: '#3a3430', cuchillo: '#2a2e36', balas: '#4a4024', botella: '#2a3440', tela: '#3a3a5a', carne: '#5a2a2a', podrida: '#3a4a2a', filete: '#5a3a24', guiso: '#5a4424' };

// el dibujo de una cosa dentro de su caja (w x h casillas): formas sencillas en píxel
function dibujaObjeto(g, id, W, H) {
  const P = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x * W), Math.round(y * H), Math.max(2, Math.round(w * W)), Math.max(2, Math.round(h * H))); };
  const D = {
    escopeta: () => { P('#6e4a2e', 0.04, 0.18, 0.3, 0.3); P('#3a3f47', 0.3, 0.2, 0.66, 0.16); P('#5c6670', 0.3, 0.2, 0.66, 0.05); P('#6e4a2e', 0.26, 0.36, 0.12, 0.4); },
    palanca: () => { P('#b8282e', 0.06, 0.4, 0.84, 0.22); P('#b8282e', 0.84, 0.18, 0.1, 0.3); P('#e85a5a', 0.06, 0.4, 0.84, 0.06); },
    judias: () => { P('#c8c8c0', 0.25, 0.2, 0.5, 0.62); P('#c84a2a', 0.25, 0.36, 0.5, 0.3); P('#f0e0a0', 0.33, 0.45, 0.34, 0.1); },
    chocolatina: () => { P('#6a3a1a', 0.15, 0.32, 0.7, 0.36); P('#e8c040', 0.15, 0.32, 0.25, 0.36); },
    agua: () => { P('#9ad8ff', 0.3, 0.14, 0.4, 0.78); P('#2a6ad0', 0.38, 0.06, 0.24, 0.1); P('#ffffff', 0.34, 0.4, 0.32, 0.12); },
    refresco: () => { P('#d8283a', 0.3, 0.2, 0.4, 0.62); P('#c8c8c0', 0.3, 0.16, 0.4, 0.06); P('#ffffff', 0.36, 0.42, 0.28, 0.1); },
    venda: () => { P('#f4f0e8', 0.2, 0.28, 0.6, 0.44); P('#d8d0c0', 0.2, 0.28, 0.12, 0.44); P('#e0303a', 0.5, 0.42, 0.14, 0.16); },
    tablas: () => { P('#b07a40', 0.04, 0.2, 0.92, 0.26); P('#9a6a34', 0.04, 0.54, 0.92, 0.26); P('#6a4a2a', 0.2, 0.2, 0.03, 0.6); P('#6a4a2a', 0.75, 0.2, 0.03, 0.6); },
    clavos: () => { for (const x of [0.25, 0.45, 0.65]) { P('#c8ccd4', x, 0.25, 0.08, 0.5); P('#e8ecf0', x - 0.05, 0.22, 0.18, 0.07); } },
    martillo: () => { P('#7a5a3a', 0.2, 0.3, 0.12, 0.62); P('#8a8e96', 0.08, 0.16, 0.6, 0.2); P('#5c6670', 0.08, 0.16, 0.6, 0.05); },
    pistola: () => { P('#3a3f47', 0.08, 0.2, 0.84, 0.22); P('#5c6670', 0.08, 0.2, 0.84, 0.06); P('#2a2420', 0.12, 0.42, 0.3, 0.5); },
    bate: () => { P('#3a2a1a', 0.04, 0.42, 0.28, 0.16); P('#c89a5a', 0.3, 0.36, 0.66, 0.28); },
    hacha: () => { P('#7a5a3a', 0.62, 0.1, 0.12, 0.85); P('#8a8e96', 0.08, 0.06, 0.6, 0.24); P('#d8dce4', 0.08, 0.06, 0.08, 0.24); },
    cuchillo: () => { P('#2a2420', 0.06, 0.38, 0.3, 0.24); P('#d8dce4', 0.36, 0.4, 0.58, 0.18); },
    balas: () => { for (const x of [0.2, 0.42, 0.64]) { P('#d8b040', x, 0.3, 0.14, 0.42); P('#a87a30', x, 0.3, 0.14, 0.1); } },
    botella: () => { P('#cfe8f4', 0.3, 0.14, 0.4, 0.78); P('#2a6ad0', 0.38, 0.06, 0.24, 0.1); },
    tela: () => { P('#7a8ac8', 0.15, 0.25, 0.7, 0.5); P('#5a6aa8', 0.15, 0.5, 0.7, 0.08); P('#9aa8e0', 0.15, 0.25, 0.7, 0.06); },
    carne: () => { P('#d8505a', 0.18, 0.28, 0.64, 0.44); P('#f0e0d0', 0.62, 0.36, 0.12, 0.26); },
    podrida: () => { P('#7a8a3a', 0.18, 0.28, 0.64, 0.44); P('#4a5a2a', 0.3, 0.38, 0.12, 0.12); P('#4a5a2a', 0.55, 0.5, 0.1, 0.1); },
    filete: () => { P('#8a4a2a', 0.18, 0.3, 0.64, 0.4); P('#c87a3a', 0.24, 0.36, 0.5, 0.06); },
    guiso: () => { P('#7a7a80', 0.15, 0.4, 0.7, 0.4); P('#c8783a', 0.2, 0.36, 0.6, 0.12); P('#e8e0d0', 0.4, 0.15, 0.06, 0.2); },
    cartuchos: () => { P('#c8282e', 0.18, 0.25, 0.22, 0.5); P('#c8282e', 0.48, 0.25, 0.22, 0.5); P('#e8b840', 0.18, 0.62, 0.22, 0.13); P('#e8b840', 0.48, 0.62, 0.22, 0.13); },
  };
  const otro = DIBUJO_EQUIPO[id] || DIBUJO_CURAS[id] || DIBUJO_PIEZAS[id];   // la ropa y las mochilas (js/ventana-equipo.js) y las curas (js/ventana-cuerpo.js)
  (D[id] || (otro && (() => otro(P))) || (() => P('#888', 0.3, 0.3, 0.4, 0.4)))();
}
// una pieza (o una cosa del sitio): un div con las casillas de su forma y su dibujo
function htmlPieza(id, n, gr, clase, datos) {
  const AJ = ZOM.AJ, f = ZOM.formaDe(AJ, id, gr), C = VM.celda;
  const celdas = f.c.map(([x, y]) => '<i style="left:' + x * C + 'px;top:' + y * C + 'px;width:' + C + 'px;height:' + C + 'px;background:' + (COLOR_OBJ[id] || COLOR_EQUIPO[id] || COLOR_CURAS[id] || COLOR_PIEZAS[id] || '#333') + '"></i>').join('');
  return '<div class="vm-pieza ' + clase + '" ' + datos + ' style="width:' + f.w * C + 'px;height:' + f.h * C + 'px">' + celdas + '<canvas width="' + f.w * 16 + '" height="' + f.h * 16 + '" data-id="' + id + '" data-gr="' + gr + '"></canvas>' +
    ((AJ.objetos[id].max || 1) > 1 || n > 1 ? '<b>' + n + '</b>' : '') + '</div>';
}
function pintaDibujos(raiz) {
  raiz.querySelectorAll('canvas[data-id]').forEach((cv) => {
    const g = cv.getContext('2d'), gr = +cv.dataset.gr, w = cv.width, h = cv.height;
    g.save();
    if (gr % 2) { g.translate(w / 2, h / 2); g.rotate(Math.PI / 2 * gr); g.translate(-h / 2, -w / 2); dibujaObjeto(g, cv.dataset.id, h, w); }
    else { if (gr === 2) { g.translate(w, h); g.rotate(Math.PI); } dibujaObjeto(g, cv.dataset.id, w, h); }
    g.restore();
  });
}

function abreMochila() { VM.abierta = true; pintaMochila(); }
function cierraMochila() { VM.abierta = false; sueltaSinMas(); el('zb-mochila').hidden = true; if (JUEGO.e) ZOM.cierraSitio(JUEGO.e); }
// las habilidades: nivel y barra hacia el siguiente, con lo que mejora cada una
const NOMBRE_HAB = { mecanica: ['MECÁNICA', 'Las piezas se estropean menos al quitarlas y el motor se arregla más'], pelea: ['PELEA', 'Golpeas más fuerte y te cansas menos'], disparo: ['DISPARO', 'Las balas y los cartuchos hacen más daño'], sigilo: ['SIGILO', 'Agachado te ven menos y andando haces menos ruido'], carpinteria: ['CARPINTERÍA', 'Clavas tablas y desmontas más rápido'], cocina: ['COCINA', 'Lo que cocinas alimenta más'] };
function htmlHabilidades(J) {
  const AJ = ZOM.AJ;
  return '<section class="vm-hab"><header><b>' + esc(tr('HABILIDADES')) + '</b></header>' + ZOM.HABILIDADES.map((h) => '<div class="vm-h" title="' + esc(tr(NOMBRE_HAB[h][1])) + '"><span>' + esc(tr(NOMBRE_HAB[h][0])) + '</span><b>' + ZOM.nivel(AJ, J, h) + '</b><i><s style="width:' + Math.round(ZOM.progreso(AJ, J, h) * 100) + '%"></s></i><em>' + esc(tr(NOMBRE_HAB[h][1])) + '</em></div>').join('') + '<p class="vm-ayuda">' + esc(tr('Se mejoran haciendo las cosas. Se pierden al caer.')) + '</p>' + htmlRefugio(JUEGO.e) + '</section>';
}
function pintaMochila() {
  const e = JUEGO.e, AJ = ZOM.AJ, J = e.jugador, C = VM.celda, v = el('zb-mochila');
  const lista = e.abierto && e.contenidos[e.abierto];
  v.hidden = false;
  v.innerHTML = (lista ? '<section class="vm-sitio"><header><b>' + esc(tr(nombreSitio(e.abierto))) + '</b><button id="vm-todo">' + esc(tr('COGER TODO')) + '</button></header><div class="vm-lista" id="vm-lista">' +
      (lista.length ? lista.map((c, i) => htmlPieza(c.id, c.n, 0, 'suelta', 'data-i="' + i + '" title="' + esc(tr(AJ.objetos[c.id].n)) + '"')).join('') : '<p>' + esc(tr('Vacío.')) + '</p>') + '</div>' + htmlAccionesSitio(e) + '<p class="vm-ayuda">' + esc(tr('Clic para coger. Arrastra aquí lo tuyo para dejarlo.')) + '</p></section>' : '') +
    (lista ? '' : htmlHabilidades(J)) +   // con un sitio abierto no caben todas: las habilidades salen con la mochila sola
    htmlEquipo(e) +                        // la ropa, la riñonera y los bolsillos (js/ventana-equipo.js)
    htmlCuerpo(e) +                        // las heridas (js/ventana-cuerpo.js)
    (e.abierto && ZOM.esMaletero(e.abierto) ? htmlCoche(e) : '') +   // las piezas del coche, junto al maletero (js/ventana-coche.js)
    '<section class="vm-mia"><header><b>' + esc(tr(AJ.objetos[J.equipo.mochila].n)) + '</b>' + (TACTIL.activo ? '<button id="vm-girar">' + esc(tr('GIRAR')) + '</button>' : '') + '<button id="vm-ordenar">' + esc(tr('ORDENAR')) + '</button><button id="vm-cerrar">' + esc(tr('CERRAR (TAB)')) + '</button></header>' +
    htmlRejilla(J, 'mochila') + htmlFabricar(e) + '<p class="vm-ayuda">' + esc(tr('Arrastra para mover · rueda o R para girar · clic derecho para usar · fuera de la rejilla para dejar.')) + '</p></section>';
  // la posición de cada pieza en su rejilla
  v.querySelectorAll('.vm-pieza.mia').forEach((d) => { const p = ZOM.pieza(J[d.dataset.bolsa], +d.dataset.uid); d.style.left = p.gx * C + 'px'; d.style.top = p.gy * C + 'px'; });
  pintaDibujos(v);
  enganchaMochila(v); enganchaOficios(v); enganchaEquipo(v); enganchaCuerpo(v); enganchaCoche(v);
}
const NOMBRE_TIPO = { nevera: 'NEVERA', armario: 'ARMARIO', cocina: 'COCINA', basura: 'CUBO DE BASURA', fuego: 'BIDÓN CON FUEGO', coche: 'COCHE', estanteria: 'ESTANTERÍA', super: 'ESTANTE DEL SÚPER', gasolinera: 'TIENDA DE LA GASOLINERA', ferreteria: 'FERRETERÍA', farmacia: 'FARMACIA', armeria: 'ARMERÍA', taquilla: 'TAQUILLA', pupitre: 'PUPITRE', granero: 'GRANERO', escritorio: 'ESCRITORIO', cajaFuerte: 'CAJA FUERTE', archivador: 'ARCHIVADOR', maquina: 'MÁQUINA DE CAFÉ', maletin: 'MALETÍN DEL CEO', despensa: 'DESPENSA DEL REFUGIO', huerto: 'HUERTO' };
const sitioEsCoche = (id) => id.startsWith('car:');
const nombreSitio = (id) => (id.startsWith('cuerpo-') ? 'CUERPO DE LA BALLENA' : id.startsWith('monton-') ? 'MONTÓN EN EL SUELO' : id.startsWith('maletin-') ? 'MALETÍN DEL CEO' : ZOM.esMaletero(id) ? 'MALETERO' : sitioEsCoche(id) ? 'GUANTERA' : NOMBRE_TIPO[JUEGO.e.tipoAbierto] || 'LO QUE HAY AQUÍ');
// lo que no se puede: aviso por la radio
function resultadoMochila(r) { if (!r.ok) avisa(tr({ noCabe: 'No cabe en la mochila.', noEsta: 'Eso ya no está.' }[r.codigo] || NO_PUEDES[r.codigo] || 'No puedes hacer eso ahora.')); else play('coge'); pintaMochila(); }

function enganchaMochila(v) {
  const e = JUEGO.e, AJ = ZOM.AJ;
  if (el('vm-todo')) el('vm-todo').onclick = () => resultadoMochila(ZOM.cogerTodo(AJ, e));
  el('vm-ordenar').onclick = () => resultadoMochila(ZOM.ordenar(AJ, e.jugador.mochila));
  if (el('vm-girar')) el('vm-girar').onpointerdown = (ev) => { ev.preventDefault(); giraArrastre(); };   // en el móvil, con otro dedo mientras arrastras
  el('vm-cerrar').onclick = cierraMochila;
  v.querySelectorAll('.vm-pieza.mia').forEach((d) => {
    const desde = { bolsa: d.dataset.bolsa, uid: +d.dataset.uid };
    d.oncontextmenu = (ev) => { ev.preventDefault(); const p = !TACTIL.activo && ZOM.pieza(e.jugador[desde.bolsa], desde.uid); if (p) usaOPon(desde, p.id); };   // en el móvil lo hace la pulsación larga
    d.onpointerdown = (ev) => empiezaArrastre(ev, d, desde);
  });
  v.querySelectorAll('.vm-pieza.suelta').forEach((d) => {
    d.oncontextmenu = (ev) => { ev.preventDefault(); const c = !TACTIL.activo && e.contenidos[e.abierto][+d.dataset.i]; if (c) usaOPon({ i: +d.dataset.i }, c.id); };
    d.onpointerdown = (ev) => empiezaArrastre(ev, d, { i: +d.dataset.i });
  });
}
// arrastrar: la pieza sigue al ratón; al soltar se decide (mover, coger en ese hueco, dejar, o un clic si casi no se ha movido)
function empiezaArrastre(ev, d, que) {
  if (ev.button !== 0 || VM.arrastra) return;                    // un arrastre cada vez (en el móvil, el segundo dedo no empieza otro)
  ev.preventDefault();
  const r = d.getBoundingClientRect(), p = que.uid != null ? ZOM.pieza(JUEGO.e.jugador[que.bolsa], que.uid) : null;
  const A = VM.arrastra = { ...que, d, pid: ev.pointerId, dx: ev.clientX - r.left, dy: ev.clientY - r.top, x0: ev.clientX, y0: ev.clientY, ux: ev.clientX, uy: ev.clientY, gr: p ? p.gr : 0, id: p ? p.id : JUEGO.e.contenidos[JUEGO.e.abierto][que.i].id };
  if (ev.pointerType === 'touch') A.larga = setTimeout(() => pulsacionLarga(A, que), 450);   // en el móvil, dejar el dedo quieto = clic derecho
  d.classList.add('vuela');
  document.body.appendChild(d);                          // fuera de la ventana (que va con transform), para que «fixed» sea la pantalla
  d.style.position = 'fixed'; d.style.left = r.left + 'px'; d.style.top = r.top + 'px';
}
// el dedo quieto un rato sobre una pieza: se usa o se pone (como el clic derecho)
function pulsacionLarga(A, que) {
  if (VM.arrastra !== A || Math.hypot(A.ux - A.x0, A.uy - A.y0) > 8) return;
  VM.arrastra = null; A.d.remove();
  usaOPon(que.i != null ? { i: que.i } : { bolsa: que.bolsa, uid: que.uid }, A.id);
  if (VM.abierta) pintaMochila();
}
function sigueArrastre(ev) {
  const A = VM.arrastra; if (!A || ev.pointerId !== A.pid) return;
  A.ux = ev.clientX; A.uy = ev.clientY;
  A.d.style.position = 'fixed'; A.d.style.left = ev.clientX - A.dx + 'px'; A.d.style.top = ev.clientY - A.dy + 'px';
}
function giraArrastre() {
  const A = VM.arrastra; if (!A) return;
  clearTimeout(A.larga);
  A.gr = (A.gr + 1) % 4;
  const tmp = document.createElement('div'); tmp.innerHTML = htmlPieza(A.id, 1, A.gr, 'vuela', ''); const nueva = tmp.firstChild;
  nueva.style.position = 'fixed'; nueva.style.left = A.d.style.left; nueva.style.top = A.d.style.top;
  A.d.remove(); document.body.appendChild(nueva); A.d = nueva; pintaDibujos(nueva); A.dx = A.dy = VM.celda / 2;
}
function sueltaArrastre(ev) {
  const A = VM.arrastra; if (!A || ev.pointerId !== A.pid) return;
  VM.arrastra = null; A.d.remove(); clearTimeout(A.larga);
  const e = JUEGO.e, AJ = ZOM.AJ, C = VM.celda;
  const clic = Math.hypot(ev.clientX - A.x0, ev.clientY - A.y0) < 5, sobre = rejillaBajo(ev);
  const donde = sobre && { bolsa: sobre.dataset.bolsa, gx: Math.round((ev.clientX - A.dx - sobre.getBoundingClientRect().left) / C), gy: Math.round((ev.clientY - A.dy - sobre.getBoundingClientRect().top) / C), gr: A.gr };
  if (!clic && !donde && sobreHuecos(ev)) return usaOPon(A.i != null ? { i: A.i } : { bolsa: A.bolsa, uid: A.uid }, A.id, true);   // soltar en lo puesto: ponérselo
  if (A.i != null) return resultadoMochila(clic ? ZOM.coger(AJ, e, A.i) : donde ? ZOM.coger(AJ, e, A.i, donde) : ZOM.ok(0));
  if (clic) return pintaMochila();
  if (donde) return resultadoMochila(ZOM.moverA(AJ, e.jugador, A.bolsa, A.uid, donde.bolsa, donde.gx, donde.gy, donde.gr));
  resultadoMochila(ZOM.dejar(AJ, e, A.uid, A.bolsa));
}
// ¿se suelta sobre los huecos de la ropa?
function sobreHuecos(ev) { const h = document.querySelector('#zb-mochila .vm-huecos'), b = h && h.getBoundingClientRect(); return !!b && ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom; }
// la rejilla (mochila, riñonera o bolsillos) que hay bajo el ratón, o null
function rejillaBajo(ev) {
  for (const r of document.querySelectorAll('#zb-mochila .vm-rejilla')) { const b = r.getBoundingClientRect(); if (ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom) return r; }
  return null;
}
addEventListener('pointermove', sigueArrastre);
addEventListener('pointerup', sueltaArrastre);
// si el móvil corta el toque (una llamada, un gesto del sistema), la pieza vuelve a su sitio
addEventListener('pointercancel', (ev) => { if (VM.arrastra && ev.pointerId === VM.arrastra.pid) { sueltaSinMas(); if (VM.abierta) pintaMochila(); } });
function sueltaSinMas() { const A = VM.arrastra; VM.arrastra = null; if (A) { clearTimeout(A.larga); A.d.remove(); } }
addEventListener('wheel', (ev) => { if (VM.arrastra) { ev.preventDefault(); giraArrastre(); } }, { passive: false });
// cada fotograma: Tab abre o cierra; R gira lo que arrastras; si te alejas del sitio abierto, se cierra
function vigilaMochila(e, cerca) {
  if (pulsa('mochila')) { if (VM.abierta) cierraMochila(); else abreMochila(); }
  if (VM.abierta && pulsa('empuja')) giraArrastre();
  if (e.abierto && !VM.abierta) abreMochila();
  if (VM.abierta && e.abierto && (!cerca || cerca.id !== e.abierto) && !sitioJunto(e, e.abierto)) { ZOM.cierraSitio(e); pintaMochila(); }
}
function sitioJunto(e, id) { const s = sitiosRegistrables(e).find((q) => q.id === id); return s && ZOM.dist(s.x, s.z, e.jugador.x, e.jugador.z) < 2.4; }

;
// Fans of Zombies · FABRICAR, COCINAR Y LO DEL SITIO (pantalla): los botones que salen en la ventana de la mochila. Junto al sitio
// abierto: el grifo de la cocina (beber y llenar botella), desmontar el mueble y las recetas «al fuego» si estás en un bidón o en una
// cocina con luz. Debajo de la mochila: lo que se fabrica en cualquier sitio (vendas con tela).
'use strict';
const NOMBRE_RECETA = { venda: 'VENDA (2 TELAS)', gorro: 'GORRO DE LANA (2 TELAS)', tablilla: 'TABLILLA (2 TABLAS, 1 TELA)', filete: 'FILETE (CARNE)', guiso: 'GUISO (JUDÍAS Y AGUA)' };
const boton = (id, txt, ok, extra) => '<button class="vm-accion' + (ok ? '' : ' no') + '" data-accion="' + id + '"' + (extra || '') + '>' + esc(tr(txt)) + '</button>';
function htmlRecetas(e, donde) {
  const AJ = ZOM.AJ, J = e.jugador;
  return AJ.recetas.filter((r) => (r.donde || null) === donde).map((r) => boton('fabrica', NOMBRE_RECETA[r.id] || r.id, !ZOM.faltaPara(AJ, J, r).length, ' data-receta="' + r.id + '"')).join('');
}
// los botones del sitio abierto (según su tipo)
function htmlAccionesSitio(e) {
  const t = e.tipoAbierto, AJ = ZOM.AJ, J = e.jugador, partes = [];
  if (t === 'cocina') partes.push(boton('grifo', e.sinAgua ? 'GRIFO (SIN AGUA)' : 'BEBER DEL GRIFO', !e.sinAgua), boton('llenar', 'LLENAR BOTELLA', !e.sinAgua && ZOM.lleva(J, 'botella')));
  if (AJ.desmontar.tipos[t] && !e.desmontados[e.abierto]) partes.push(boton('desmonta', 'DESMONTAR (PALANCA O MARTILLO)', ZOM.lleva(J, 'palanca') || ZOM.lleva(J, 'martillo')));
  const donde = ZOM.dondeCocinas(e, t);
  if (donde) partes.push('<b class="vm-sub">' + esc(tr('COCINAR')) + '</b>' + htmlRecetas(e, donde));
  else if (t === 'cocina') partes.push('<b class="vm-sub">' + esc(tr('Sin luz no se cocina aquí: busca un bidón con fuego.')) + '</b>');
  return partes.length ? '<div class="vm-acciones">' + partes.join('') + '</div>' : '';
}
function htmlFabricar(e) { return '<div class="vm-acciones"><b class="vm-sub">' + esc(tr('FABRICAR')) + '</b>' + htmlRecetas(e, null) + '</div>'; }
function enganchaOficios(v) {
  const e = JUEGO.e, AJ = ZOM.AJ;
  v.querySelectorAll('.vm-accion').forEach((b) => (b.onclick = () => {
    const a = b.dataset.accion;
    if (a === 'grifo') return resultadoMochila(ZOM.bebeGrifo(AJ, e));
    if (a === 'llenar') return resultadoMochila(ZOM.llenaBotella(AJ, e));
    if (a === 'desmonta') { const r = ZOM.empiezaDesmontar(AJ, e, e.abierto, e.tipoAbierto); if (!r.ok) return resultadoMochila(r); return cierraMochila(); }
    resultadoMochila(ZOM.fabrica(AJ, e, b.dataset.receta, ZOM.dondeCocinas(e, e.tipoAbierto)));
  }));
}

;
// Fans of Zombies · EL MAPA (pantalla): con la M se abre un plano de lo que tienes alrededor (320 x 210 m, centrado en ti), visto desde arriba. Solo se ve lo que ya has explorado
// (lo demás, en niebla). Paredes y obstáculos, los edificios en los que se entra, los nombres de las zonas, los bidones con fuego, los
// sitios que ya has registrado, las ventanas con tablas y tú (la flecha). Las paredes se pintan una vez; lo demás, al abrirlo.
'use strict';
const VMAPA = { abierto: false, base: null, escala: 3, ancho: 320, alto: 210, planes: new Map(), semilla: null };
const ZONAS_MAPA = [['CIUDAD DE RATKOV', 0, -10], ['BARRIO RESIDENCIAL', -146, -10], ['POLÍGONO', -160, 130], ['ZONA COMERCIAL', -45, 130], ['AFUERAS', 45, 130]];
const NOMBRE_TROZO = { barrio: 'BARRIO', comercial: 'TIENDAS', poligono: 'POLÍGONO', granja: 'GRANJA', bosque: 'BOSQUE' };
const CENTRO_MAPA = { x0: -214, z0: -66, x1: 90, z1: 196 };
// el dibujo fijo del distrito hecho a mano: suelo, paredes y edificios (3 px por metro). Los trozos se pintan de su plan
function baseMapa() {
  const C = CENTRO_MAPA, k = VMAPA.escala, c = document.createElement('canvas'); c.width = (C.x1 - C.x0) * k; c.height = (C.z1 - C.z0) * k;
  const g = c.getContext('2d'), px = (x) => (x - C.x0) * k, pz = (z) => (z - C.z0) * k, dentro = (r) => r.x0 >= C.x0 && r.x1 <= C.x1 && r.z0 >= C.z0 && r.z1 <= C.z1;
  g.fillStyle = '#d8dee6'; g.fillRect(0, 0, c.width, c.height);
  for (const R of BARRIO.casas) if (dentro(R)) { g.fillStyle = R.tipo ? '#c8b8a0' : '#b8c0cc'; g.fillRect(px(R.x0), pz(R.z0), (R.x1 - R.x0) * k, (R.z1 - R.z0) * k); }
  for (const s of MAPA.solidos) {
    if (!dentro(s)) continue;
    g.fillStyle = s.tipo === 'bajo' ? '#8a929c' : s.tipo === 'poste' ? '#6a727c' : '#3a4048';
    g.fillRect(px(s.x0), pz(s.z0), Math.max(1, (s.x1 - s.x0) * k), Math.max(1, (s.z1 - s.z0) * k));
  }
  VMAPA.base = c;
}
// el plan de un trozo (se guarda para no recalcularlo en cada repintado)
function planMapa(ci, cj) {
  const e = JUEGO.e, k = ZOM.claveTrozo(ci, cj);
  if (VMAPA.semilla !== e.semilla) { VMAPA.planes.clear(); VMAPA.semilla = e.semilla; }
  if (!VMAPA.planes.has(k)) VMAPA.planes.set(k, ZOM.planTrozo(ZOM.AJ, e.semilla, ci, cj));
  return VMAPA.planes.get(k);
}
// un trozo en el mapa: calles, campos, edificios y árboles
function pintaTrozoMapa(g, P, px, pz, k) {
  for (const c of P.calles) { g.fillStyle = c.tierra ? '#b8a88e' : '#8a8e96'; if (c.eje === 'x') g.fillRect(px(c.a), pz(c.fijo - c.ancho / 2), (c.b - c.a) * k, c.ancho * k); else g.fillRect(px(c.fijo - c.ancho / 2), pz(c.a), c.ancho * k, (c.b - c.a) * k); }
  g.fillStyle = '#a89878'; for (const c of P.campos) g.fillRect(px(c.x0), pz(c.z0), (c.x1 - c.x0) * k, (c.z1 - c.z0) * k);
  for (const c of [...P.casas, ...P.edificios]) { g.fillStyle = c.tipo ? '#c8b8a0' : '#b8c0cc'; g.fillRect(px(c.cx - c.w / 2), pz(c.cz - c.d / 2), c.w * k, c.d * k); g.strokeStyle = '#3a4048'; g.lineWidth = 2; g.strokeRect(px(c.cx - c.w / 2), pz(c.cz - c.d / 2), c.w * k, c.d * k); }
  g.fillStyle = '#5a6a5a'; for (const a of P.arboles) { g.beginPath(); g.arc(px(a.x), pz(a.z), 2.5, 0, 7); g.fill(); }
}
function abreMapa() {
  if (JUEGO.e.planta) { avisa(tr('Dentro de la torre no hay mapa del distrito: busca las escaleras.')); return; }
  if (!VMAPA.base) baseMapa();
  VMAPA.abierto = true;
  el('zb-mapa').hidden = false;
  el('zb-mapa').innerHTML = '<div class="zm-marco"><header><b>' + esc(tr('MAPA')) + '</b><span>' + esc(tr('Solo lo que ya has visto')) + '</span><button id="zm-cerrar">' + esc(tr('CERRAR (M)')) + '</button></header>' +
    '<canvas id="zm-lienzo"></canvas><footer><i class="t"></i>' + esc(tr('tú')) + '<i class="f"></i>' + esc(tr('fuego')) + '<i class="r"></i>' + esc(tr('registrado')) + '<i class="s"></i>' + esc(tr('sin registrar')) + '<i class="b"></i>' + esc(tr('con tablas')) + '<i class="p"></i>' + esc(tr('atrapado')) + '<i class="h"></i>' + esc(tr('tu refugio')) + '<i class="c"></i>' + esc(tr('coche')) + '</footer></div>';
  el('zm-cerrar').onclick = cierraMapa;
  pintaMapa();
}
function cierraMapa() { VMAPA.abierto = false; el('zb-mapa').hidden = true; }
function pintaMapa() {
  const e = JUEGO.e, AJ = ZOM.AJ, X = AJ.explorado, k = VMAPA.escala, cv = el('zm-lienzo'); if (!cv) return;
  const J = e.jugador, ox = J.x - VMAPA.ancho / 2, oz = J.z - VMAPA.alto / 2;
  cv.width = VMAPA.ancho * k; cv.height = VMAPA.alto * k;
  const g = cv.getContext('2d'), px = (x) => (x - ox) * k, pz = (z) => (z - oz) * k, visto = (x, z) => ZOM.visto(AJ, e, x, z);
  g.fillStyle = '#d8dee6'; g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(VMAPA.base, px(CENTRO_MAPA.x0), pz(CENTRO_MAPA.z0));
  // los trozos del mundo que caen en la ventana
  const a = ZOM.trozoDe(AJ, ox, oz), b = ZOM.trozoDe(AJ, ox + VMAPA.ancho, oz + VMAPA.alto), nombres = [];
  for (let ci = a.ci; ci <= b.ci; ci++) for (let cj = a.cj; cj <= b.cj; cj++) {
    if (ZOM.todoCentro(AJ, ZOM.rectTrozo(AJ, ci, cj))) continue;
    const P = planMapa(ci, cj); pintaTrozoMapa(g, P, px, pz, k);
    const r = P.rect; nombres.push([NOMBRE_TROZO[P.tipo], (r.x0 + r.x1) / 2 + 16, (r.z0 + r.z1) / 2 + 16]);
  }
  g.font = 'bold 26px "Russo One", sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(40,46,56,.55)';
  for (const [n, x, z] of ZONAS_MAPA) if (visto(x, z)) g.fillText(tr(n), px(x), pz(z));
  g.font = 'bold 18px "Russo One", sans-serif';
  for (const [n, x, z] of nombres) if (visto(x, z)) g.fillText(tr(n), px(x), pz(z));
  const punto = (x, z, color, r) => { if (!visto(x, z)) return; g.fillStyle = color; g.beginPath(); g.arc(px(x), pz(z), r, 0, 7); g.fill(); };
  for (const s of sitiosRegistrables(e)) punto(s.x, s.z, s.tipo === 'fuego' ? '#ff8a2a' : e.registrados[s.id] ? '#8a929c' : '#e8c040', s.tipo === 'fuego' ? 5 : 3);
  for (const H of BARRIO.huecos) { const h = e.huecos[H.id]; if (h && h.tablas) punto(H.x, H.z, '#a0602a', 4); }
  for (const s of e.rescates || []) if (s.estado === 'atrapado') punto(s.x, s.z, '#3ac86a', 6);
  for (const c of e.coches || []) punto(c.x, c.z, (e.llaves || {})[c.id] ? '#58c8ff' : '#2a5a8a', 5);
  if (e.refugio) { const R = e.refugio; g.strokeStyle = '#ff7a1a'; g.lineWidth = 3; g.strokeRect(px(R.x0), pz(R.z0), (R.x1 - R.x0) * k, (R.z1 - R.z0) * k); }
  // la niebla en lo que no has visto (casillas de 8 m)
  g.fillStyle = 'rgba(18,22,30,.92)';
  const c0 = Math.floor(ox / X.celda), c1 = Math.floor((ox + VMAPA.ancho) / X.celda), f0 = Math.floor(oz / X.celda), f1 = Math.floor((oz + VMAPA.alto) / X.celda);
  for (let j = f0; j <= f1; j++) for (let i = c0; i <= c1; i++) if (!(e.vistos && e.vistos[i + ',' + j])) { const x = Math.floor(px(i * X.celda)), z = Math.floor(pz(j * X.celda)); g.fillRect(x, z, Math.floor(px((i + 1) * X.celda)) - x, Math.floor(pz((j + 1) * X.celda)) - z); }
  // tú: una flecha en el centro, hacia donde miras
  g.save(); g.translate(px(J.x), pz(J.z)); g.rotate(-J.a + Math.PI);
  g.fillStyle = '#ff7a1a'; g.strokeStyle = '#1a0e04'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -12); g.lineTo(8, 8); g.lineTo(0, 4); g.lineTo(-8, 8); g.closePath(); g.fill(); g.stroke(); g.restore();
}
// cada fotograma: M abre o cierra; mientras está abierto se repinta de vez en cuando (tú te mueves y el mundo sigue)
function vigilaMapa(dt) {
  if (pulsa('mapa')) { if (VMAPA.abierto) cierraMapa(); else abreMapa(); }
  if (VMAPA.abierto && (VMAPA.t = (VMAPA.t || 0) - dt) <= 0) { VMAPA.t = 0.5; pintaMapa(); }
}

;
// Fans of Zombies · EL TUTORIAL DEL PRIMER DÍA (pantalla): en la primera partida, una nota arriba te va pidiendo cosas de una en una
// (andar, la mochila, registrar, clavar una tabla, agacharte, el mapa, comer o beber, pelear y qué hacer de noche). Cada paso se da por
// hecho al hacerlo; se puede saltar. En el móvil cada paso tiene su texto (movil) con los botones en vez de las teclas. Al acabar (o saltarlo) se apunta en SAVE.tutoHecho y no vuelve a salir.
'use strict';
const TUTO = { paso: 0, activo: false, x0: 0, z0: 0, uso: false, pelea: false, t: 0 };
const PASOS_TUTO = [
  { txt: 'Muévete con WASD y apunta con el ratón. Estás en tu casa del barrio.', movil: 'Muévete con la palanca de la izquierda. Estás en tu casa del barrio.', hecho: (e) => ZOM.dist(e.jugador.x, e.jugador.z, TUTO.x0, TUTO.z0) > 3 },
  { txt: 'Abre la mochila con Tab. Cada cosa ocupa su forma: arrastra para moverla y usa la rueda para girarla.', movil: 'Abre la MOCHILA. Cada cosa ocupa su forma: arrástrala con el dedo para moverla y toca GIRAR para girarla.', hecho: () => VM.abierta },
  { txt: 'Registra la nevera, el armario o la cocina de tu casa (F) y elige qué coges.', movil: 'Registra la nevera, el armario o la cocina de tu casa (ACCIÓN) y elige qué coges.', hecho: (e) => e.stats.registros > 0 },
  { txt: 'Clava una tabla en una ventana (B). Llevas martillo, tablas y clavos.', movil: 'Clava una tabla en una ventana (TABLAS). Llevas martillo, tablas y clavos.', hecho: (e) => Object.values(e.huecos || {}).some((h) => h.tablas > 0) },
  { txt: 'Agáchate (C): así no haces ruido al andar y te ven desde más cerca.', movil: 'Agáchate (AGACHAR): así no haces ruido al andar y te ven desde más cerca.', hecho: (e) => e.jugador.agacha },
  { txt: 'Abre el mapa (M): solo enseña lo que ya has visto.', movil: 'Abre el MAPA: solo enseña lo que ya has visto.', hecho: () => VMAPA.abierto },
  { txt: 'Come (E) o bebe (Q) algo. Cuida el hambre, la sed y el sueño.', movil: 'Toca COMER o BEBER abajo. Cuida el hambre, la sed y el sueño.', hecho: () => TUTO.uso },
  { txt: 'Si un fan se acerca, empújalo (clic derecho) o golpéalo (clic). Disparar se oye en medio distrito.', movil: 'Si un fan se acerca, apártalo con EMPUJAR o golpéalo con ATACAR (apunta solo). Disparar se oye en medio distrito.', hecho: () => TUTO.pelea },
  { txt: 'Al anochecer llegan más fans. Quédate en casa con las ventanas tapadas y duerme (Z) cuando tengas sueño. ¡Suerte!', movil: 'Al anochecer llegan más fans. Quédate en casa con las ventanas tapadas y toca DORMIR cuando tengas sueño. ¡Suerte!', hecho: () => TUTO.t > 14 },
];
// en el móvil se nombran los botones de la pantalla en vez de las teclas y el ratón
const textoTutorial = (p) => (TACTIL.activo && p.movil) || p.txt;
function empiezaTutorial(e) {
  TUTO.activo = !SAVE.tutoHecho; TUTO.paso = 0; TUTO.x0 = e.jugador.x; TUTO.z0 = e.jugador.z; TUTO.uso = TUTO.pelea = false; TUTO.t = 0;
  pintaTutorial();
}
function terminaTutorial() { TUTO.activo = false; SAVE.tutoHecho = true; guardaPartida(); pintaTutorial(); }
function pintaTutorial() {
  const n = el('h-tuto'); if (!n) return;
  n.hidden = !TUTO.activo;
  if (!TUTO.activo) return;
  n.innerHTML = '<b>' + esc(trf('TUTORIAL · %1 DE %2', TUTO.paso + 1, PASOS_TUTO.length)) + '</b><span>' + esc(tr(textoTutorial(PASOS_TUTO[TUTO.paso]))) + '</span><button id="h-tuto-saltar">' + esc(tr('SALTAR')) + '</button>';
  el('h-tuto-saltar').onclick = terminaTutorial;
}
// cada fotograma: si el paso de ahora está hecho, al siguiente (con un sonidito)
function avanzaTutorial(e, dt) {
  if (!TUTO.activo) return;
  if (TUTO.paso === PASOS_TUTO.length - 1) TUTO.t += dt;
  if (!PASOS_TUTO[TUTO.paso].hecho(e)) return;
  play('compra');
  if (++TUTO.paso >= PASOS_TUTO.length) terminaTutorial(); else pintaTutorial();
}

;
// Fans of Zombies · LO QUE PASA (pantalla): lee e.eventos de las reglas y los convierte en sonidos, temblores rojos y avisos de la
// radio (el parche de cada mañana, las alarmas, los gritos del streamer, la oleada del anochecer, el corte de luz, el botín…).
'use strict';
const NO_PUEDES = {
  sinSueno: 'No tienes sueño todavía.', hayZombis: 'Con fans tan cerca no hay quien duerma.', noTienes: 'No te queda de eso.',
  nadaCerca: 'No hay nada que registrar aquí.', sinArma: 'No llevas esa arma en la mochila.', sinFuego: 'Para cocinar necesitas un fuego o una cocina con luz.', faltaMaterial: 'Te falta material.', sinAgua: 'Ya no sale agua.', sinBotella: 'No tienes ninguna botella vacía.', noSeDesmonta: 'Esto no se puede desmontar.', yaDesmontado: 'Ya está desmontado.', sinHerramienta: 'Necesitas una palanca o un martillo.', sinMartillo: 'Necesitas un martillo.', sinTablas: 'Necesitas tablas y 2 clavos.', yaTapado: 'Ya tiene 3 tablas.', puertaRota: 'Esa puerta ya no existe.', conTablas: 'Tiene tablas clavadas.', sinRefugio: 'No tienes refugio al que mandarlo.', sinLlave: 'No tienes la llave de este coche. Registra su guantera o busca en las casas de alrededor.', cocheRoto: 'Este coche ya no arranca.', tanqueLleno: 'El depósito está lleno.', sinGasolina: 'No llevas ningún bidón de gasolina.', nadaQueCurar: 'No tienes ninguna herida que necesite eso.', hayQueCoser: 'Ese corte profundo ya está vendado: hay que coserlo con aguja e hilo.', sangras: 'Sangrando no puedes dormir: véndate primero.', sinBateria: 'La batería está muerta: cámbiala por otra.', sinRueda: 'Le falta una rueda.', noArranca: 'El motor tose y no arranca. Prueba otra vez.', sinLlaveInglesa: 'Necesitas una llave inglesa.', yaPuesta: 'Ya tiene esa pieza.', motorRoto: 'Este motor ya no da para piezas.', maleteroLleno: 'El maletero está lleno.', sitioLleno: 'Aquí ya no cabe más.', noSePone: 'Eso no se pone así.', faltan: 'No te queda de eso.', noHaceFalta: 'No hace falta.',
};
// lo que cuenta la radio al cambiar de estación y el parche de Microblizz que la acompaña
const AVISO_ESTACION = { invierno: 'Llega el invierno. Vuelve la nieve: tus huellas te delatan y el frío da hambre.', primavera: 'Llega la primavera. Se funde la nieve: la lluvia tapa tus ruidos y los huertos dan verdura.', verano: 'Llega el verano. Calor: bebe el doble, la carne se pudre y los fans van más rápido.', otono: 'Llega el otoño. Niebla y hojas secas: se ve menos y tus pasos crujen.' };
const TEXTO_ESTACION = { invierno: 'Hemos añadido el invierno. La calefacción es contenido de pago.', primavera: 'Primavera: hemos cambiado la nieve por lluvia. No hace falta que nos lo agradezcáis.', verano: 'Verano: el aire acondicionado llegará en la temporada 2.', otono: 'Otoño: las hojas caídas son un error conocido. No lo arreglaremos.' };
const EVENTOS = {
  parche: (v) => { HUD.parche = v; HUD.tParche = 12; play('alerta'); },
  alarma: () => { avisa(tr('¡Una alarma de coche! Todos los fans de la zona van hacia allí.'), 'malo'); play('alarma'); },
  grito: () => { avisa(tr('Un streamer te ha visto y está avisando a su chat.'), 'malo'); play('alerta'); },
  oleada: (v) => { avisa(trf('Anochece. Llegan %1 fans más al distrito.', v.n), 'malo'); play('bocina'); },
  corte: () => { avisa(tr('Se ha ido la luz en el distrito. Las noches serán más negras.'), 'malo'); play('cuelgue'); },
  abre: (v) => { play(v.nuevo && !v.cosas.length ? 'registra' : 'coge'); if (v.nuevo && !v.cosas.length) avisa(tr('Nada. Alguien pasó antes.')); abreMochila(); },
  usa: (v) => { TUTO.uso = true; play('bebe'); if (v.mal) { avisa(tr('Te ha sentado fatal.'), 'malo'); MOTOR.postMat.uniforms.dano.value = 0.5; } },
  fabrica: () => play('fabrica'),
  desmontado: (v) => { play('puerta'); avisa(trf('Mueble desmontado: %1 tablas y %2 clavos.', v.tablas, v.clavos), 'bien'); },
  corteAgua: () => { avisa(tr('Han cortado el agua. Los grifos ya no echan nada: guarda botellas.'), 'malo'); play('cuelgue'); },
  mordisco: () => { play('dolor'); MOTOR.postMat.uniforms.dano.value = 0.8; },
  infectado: () => avisa(tr('Te han infectado. Busca antibióticos o a la médica del refugio.'), 'malo'),
  herida: (v) => { avisa(trf('%1 en %2.', tr(ZOM.AJ.cuerpo.heridas[v.herida].n), tr(NOMBRE_PARTE[v.parte])), 'malo'); },
  vendaSucia: (v) => avisa(trf('La venda de %1 está sucia: cámbiala.', tr(NOMBRE_PARTE[v.parte])), 'malo'),
  pieza: (v) => { play('metal'); avisa(tr({ quita: 'Pieza quitada.', pon: 'Pieza puesta.', repara: 'Motor reparado un poco.', desmonta: 'Motor desmontado: tienes piezas de motor.' }[v.accion]), 'bien'); },
  faros: (v) => { play('coge'); avisa(tr(v.on ? 'Faros encendidos. De noche te ven de lejos.' : 'Faros apagados.')); },
  ropaPara: () => avisa(tr('La ropa ha parado el mordisco.'), 'bien'),
  curada: (v) => avisa(trf('Se ha curado: %1 en %2.', tr(ZOM.AJ.cuerpo.heridas[v.herida].n), tr(NOMBRE_PARTE[v.parte])), 'bien'),
  cura: () => play('cura'),
  ataque: (v) => {
    TUTO.pelea = true;
    const J = JUEGO.e.jugador, escopeta = v.arma === 'escopeta';
    play(escopeta ? 'escopeta' : v.arma === 'pistola' ? 'pistola' : 'esquiva'); efectoGolpe(v.arma);
    if (v.despide) avisa(tr('Despedido por la espalda. Como en Microblizz.'), 'bien');
    if (escopeta) { destello(J.x + Math.sin(J.a), 1.2, J.z + Math.cos(J.a), 0xffc060, 3, 0.08); efectoTrazas(J); }
    for (const t of v.tocados) { sangre(t.x, t.z, escopeta ? 9 : 5, J.x, J.z); zombiRespingo(t.id); }
    if (v.tocados.length) { play('carne'); EFECTOS.temblor = Math.max(EFECTOS.temblor, 0.07); }
  },
  empujon: (v) => { TUTO.pelea = true; play('esquiva'); efectoGolpe('empujon'); for (const id of v.tocados) zombiRespingo(id); if (v.tocados.length) play('impacto'); },
  baja: () => play('impacto'),
  sinMunicion: () => { play('vacio'); avisa(tr('Sin munición. Cambia de arma (1 a 6).')); },
  armaRota: (v) => { play('metal'); avisa(trf('Se te ha roto: %1.', tr(ZOM.AJ.armas[v.arma].n)), 'malo'); },
  ropaRota: (v) => { play('metal'); avisa(trf('Se te ha roto: %1.', tr(ZOM.AJ.objetos[v.id].n)), 'malo'); },
  viste: (v) => { play('coge'); avisa(trf('Te pones: %1.', tr(ZOM.AJ.objetos[v.id].n))); },
  cose: (v) => { play('fabrica'); avisa(trf('Has cosido: %1.', tr(ZOM.AJ.objetos[v.id].n)), 'bien'); },
  despierta: (v) => avisa(tr(v.susto ? '¡Te despiertas de golpe! Hay fans cerca.' : 'Te despiertas descansado.'), v.susto ? 'malo' : 'bien'),
  noPuedes: (v) => avisa(tr(NO_PUEDES[v.codigo] || 'No puedes hacer eso ahora.')),
  muerte: () => play('dolor'),
  puerta: () => play('puerta'),
  tabla: (v) => { play('fabrica'); avisa(trf('Tabla clavada (%1/3).', v.tablas), 'bien'); },
  tablaRota: () => play('metal'),
  huecoRoto: (v) => { play(v.hueco === 'ventana' ? 'metal' : 'puerta'); avisa(tr(v.hueco === 'ventana' ? '¡Han roto una ventana!' : '¡Han tirado una puerta!'), 'malo'); },
  golpeHueco: () => play('impacto'),
  llave: (v) => { play('coge'); avisa(tr(v.donde === 'guantera' ? '¡La llave estaba en la guantera! Ya puedes subir (F).' : 'Entre las cosas había la llave de un coche de por aquí. La guardas en el llavero.'), 'bien'); },
  subeCoche: (v) => { play('metal'); if (v.gas <= 0) avisa(tr('No le queda gasolina. Busca un bidón (G para repostar).'), 'malo'); },
  bajaCoche: () => play('puerta'),
  reposta: (v) => { play('bebe'); avisa(trf('Depósito al %1 %.', Math.round(v.gas * 100)), 'bien'); },
  choque: (v) => { play('impacto'); EFECTOS.temblor = Math.max(EFECTOS.temblor, Math.min(0.4, v.v * 0.02)); },
  atropello: (v) => { const J = JUEGO.e.jugador; play('carne'); sangre(v.x, v.z, 8, J.x, J.z); zombiRespingo(v.id); },
  estacion: (v) => { play('alerta'); HUD.parche = { dia: ZOM.diaDe(JUEGO.e.min), parche: { n: TEXTO_ESTACION[v.estacion] } }; HUD.tParche = 14; avisa(tr(AVISO_ESTACION[v.estacion]), 'malo'); },
  poda: (v) => { for (const id of v.ids) quitaVistaZombi(id); },
  hayRescate: () => { play('alerta'); avisa(tr('Por la radio: alguien pide ayuda muy cerca. Está atrapado en un edificio y rodeado de fans.'), 'bien'); },
  rescate: (v) => { play('win'); avisa(trf('%1 se va a tu refugio. Hará de %2.', ZOM.AJ.animales[v.animal].n, tr(OFICIO_TXT[v.oficio]).toLowerCase()), 'bien'); },
  vigia: (v) => { play('alerta'); avisa(trf('Desde el refugio: ¡hay %1 fans cerca!', v.n), 'malo'); },
  despensa: () => avisa(tr('Han dejado comida en la despensa del refugio.'), 'bien'),
  reparado: (v) => { if (v.n) avisa(trf('Han reforzado %1 puertas y ventanas del refugio.', v.n), 'bien'); },
  rescateMuere: (v) => { play('dolor'); avisa(trf('Los fans han entrado en el refugio y han matado a %1.', ZOM.AJ.animales[v.animal].n), 'malo'); },
  subeNivel: (v) => { play('fabrica'); avisa(trf('%1 sube a nivel %2.', tr(NOMBRE_HAB[v.hab][0]), v.nivel), 'bien'); },
  planta: (v) => entraPlanta(v.n),
  refuerzos: (v) => { avisa(trf('El CEO llama a %1 bots de atención al cliente.', v.n), 'malo'); play('alerta'); },
  embiste: () => { play('bocina'); EFECTOS.temblor = Math.max(EFECTOS.temblor, 0.12); },
  jefeCaido: () => { play('impacto'); EFECTOS.temblor = 0.4; musica('ciber'); SAVE.ceos = (SAVE.ceos || 0) + 1; guardaPartida(); avisa(tr('¡El CEO ha caído! Registra su maletín. Microblizz sigue sin jefe… y tú sigues vivo. De momento.'), 'bien'); },
};
// al cambiar de planta: el aviso, la música (la del jefe en la azotea) y el tejado de la torre de la calle
function entraPlanta(n) {
  const AJ = ZOM.AJ, e = JUEGO.e;
  play('puerta');
  if (n === ZOM.AZOTEA(AJ)) { musica('boss'); avisa(tr('La azotea. Ahí está EL CEO, rodeado de su escolta. Si cae él, cae Microblizz.'), 'malo'); return; }
  musica('ciber');
  if (!n) { avisa(tr('De vuelta en la calle.')); return; }
  avisa(n === 1 && !e.torre.avisada ? tr('Dentro de la Torre de Microblizz. Diez plantas de oficinas y, arriba del todo, el CEO.') : trf('Planta %1. Cuanto más arriba, más ejecutivos.', n), n > 6 ? 'malo' : '');
  e.torre.avisada = true;
}
function leeEventos(e) {
  for (const v of e.eventos) { const f = EVENTOS[v.tipo]; if (f) f(v); }
  e.eventos.length = 0;
}

;
// Fans of Zombies · LAS PANTALLAS (pantalla): el menú principal (una tele de emergencia con estática y cinta de aviso), la ficha de
// evacuación (eliges animal y dificultad), la pausa (con las teclas) y el cartel de «SE BUSCA» al morir («Así es como cayó…»).
'use strict';
const VENTAJAS_TXT = {
  bunny: 'Más vida, y sus orejas te dicen cuántos fans hay cerca.',
  squirrel: 'Corre más y deja la mitad de huellas en la nieve.',
  fox: 'Hace la mitad de ruido al andar y al golpear.',
  junkcoon: 'Registra mucho más rápido y encuentra una cosa más.',
  meercat: 'La infección le avanza más despacio y venda mejor.',
};
const NOMBRE_ZOMBI = { fan: 'Fan', streamer: 'Streamer', speedrunner: 'Speedrunner', ballena: 'Ballena', bot: 'Bot', troll: 'Troll' };
const ORDEN_ANIMALES = ['bunny', 'squirrel', 'fox', 'junkcoon', 'meercat'];
const RETRATOS = {};
function retrato(tipo) {
  if (RETRATOS[tipo]) return RETRATOS[tipo];
  const N = 96, rt = new THREE.WebGLRenderTarget(N, N), esc3 = new THREE.Scene(), p = montaPersonaje(tipo, true);
  ponArma(p, 'escopeta'); p.grupo.rotation.y = 0.5; esc3.add(p.grupo);
  esc3.add(new THREE.HemisphereLight(0xdfe8f4, 0x50586a, 0.9)); const s = new THREE.DirectionalLight(0xffffff, 0.6); s.position.set(-3, 5, 6); esc3.add(s);
  const cam = new THREE.OrthographicCamera(-1.8, 1.8, 1.8, -1.8, 0.1, 50); cam.position.set(0, 2.4, 10); cam.lookAt(0, 1.7, 0);
  MOTOR.r.setRenderTarget(rt); MOTOR.r.setClearColor(0x000000, 0); MOTOR.r.clear(); MOTOR.r.render(esc3, cam); MOTOR.r.setRenderTarget(null); MOTOR.r.setClearColor(0x000000, 1);
  const px = new Uint8Array(N * N * 4); MOTOR.r.readRenderTargetPixels(rt, 0, 0, N, N, px);
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) img.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);   // WebGL lee del revés
  g.putImageData(img, 0, 0); rt.dispose();
  return (RETRATOS[tipo] = c.toDataURL());
}
const capa = (html) => { el('zb').innerHTML = '<div class="zb-oscuro"></div>' + html; };

/* ---------- el menú: la tele de emergencia ---------- */
function abreMenu() {
  JUEGO.pantalla = 'menu'; musica('olvidados');
  const m = SAVE.mejor, g = leeMundo(), hay = g && g.v === ZOM.VERSION_GUARDADO && g.partida && ZOM.AJ.animales[g.partida.jugador.animal] ? g : null;
  capa('<div class="zb-tele"><div class="zb-pantalla"><canvas id="zb-estatica" width="160" height="100"></canvas>' +
    '<div class="zb-tv-cinta">' + esc(tr('AVISO DE EMERGENCIA · DISTRITO MICROBLIZZ · NO SALGA DE CASA · NO HAGA RUIDO · NO ACTUALICE EL JUEGO') + ' · ').repeat(3) + '</div>' +
    '<p class="zb-tv-pre">' + esc(tr('MICROBLIZZ PRESENTA, AUNQUE NO QUIERA')) + '</p><h1>FANS OF <b>ZOMBIES</b></h1>' +
    '<p class="zb-tv-lema">' + esc(tr('El parche 1.0 salió mal. Los fans ya no juegan: te buscan.')) + '</p>' +
    '<nav class="zb-canales">' + (hay ? '<button id="m-seguir" class="sel"><em>CH 0</em>' + esc(tr('CONTINUAR')) + '<small>' + esc(trf('Día %1 · %2', ZOM.diaDe(hay.partida.min), ZOM.AJ.animales[hay.partida.jugador.animal].n)) + '</small></button>' : '') +
    '<button id="m-nueva"' + (hay ? '' : ' class="sel"') + '><em>CH 1</em>' + esc(tr('NUEVA PARTIDA')) + (m.min ? '<small>' + esc(trf('Tu mejor: %1', tiempoVivo(m.min))) + '</small>' : '') + '</button>' +
    '<button id="m-sonido"><em>CH 2</em>' + esc(tr(AJUSTES.mudo ? 'SONIDO: NO' : 'SONIDO: SÍ')) + '</button><a class="boton-canal" href="../../"><em>CH 3</em>' + esc(tr('BIBLIOTECA')) + '</a></nav>' +
    '<p class="zb-tv-rec">' + esc(tr('EN DIRECTO')) + ' ●</p></div><div class="zb-tele-pie"><i></i><i></i><span>MICROBLIZZ VISION</span></div></div>' +
    '<div class="zb-nota">' + esc(tr('Si ves esto, sigues vivo. No abras la puerta a nadie con sudadera.')) + '<span>— CB</span></div>' +
    '<p class="zb-ver">' + esc(tr('PROTOTIPO')) + ' · v' + ZOM.AJ.version + '</p>');
  el('m-nueva').onclick = () => { play('select'); if (hay) confirmBox(tr('¿EMPEZAR DE NUEVO?'), esc(tr('Se perderá la partida que tienes empezada.')), tr('EMPEZAR'), abreFicha); else abreFicha(); };
  if (hay) el('m-seguir').onclick = () => { play('go'); continuaPartida(); };
  el('m-sonido').onclick = () => { cambiaSonido(); abreMenu(); };
  estatica();
}
function estatica() {
  const cv = el('zb-estatica'); if (!cv) return;
  const g = cv.getContext('2d'), img = g.createImageData(160, 100);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); requestAnimationFrame(estatica);
}

/* ---------- la ficha de evacuación ---------- */
function abreFicha() {
  JUEGO.pantalla = 'ficha';
  const a = SAVE.animal, A = ZOM.AJ.animales[a];
  capa('<div class="zb-ficha"><div class="zb-sello">' + esc(tr('REFUGIADO')) + '</div>' +
    '<header><span>' + esc(tr('MICROBLIZZ · PROTECCIÓN CIVIL (MÁS O MENOS)')) + '</span><h2>' + esc(trf('FICHA DE EVACUACIÓN Nº %1', String(SAVE.partidas + 1).padStart(4, '0'))) + '</h2></header>' +
    '<div class="zb-ficha-cuerpo"><div class="zb-polaroid"><img alt="" src="' + retrato(a) + '"><span>' + esc(A.n) + '</span></div><div class="zb-datos">' +
    '<p class="zb-campo"><span>' + esc(tr('NOMBRE')) + '</span><b>' + esc(A.n) + '</b></p><p class="zb-campo"><span>' + esc(tr('VENTAJA')) + '</span><b>' + esc(tr(A.ventaja)) + '</b></p>' +
    '<p class="zb-desc">' + esc(tr(VENTAJAS_TXT[a])) + '</p><p class="zb-desc">' + esc(tr('Sobrevive todos los días que puedas. Come, bebe, duerme y no hagas ruido.')) + '</p></div></div>' +
    '<p class="zb-sub">' + esc(tr('¿QUIÉN SALE?')) + '</p><div class="zb-animales">' + ORDEN_ANIMALES.map((k) => '<button class="zb-anim' + (k === a ? ' sel' : '') + '" data-a="' + k + '"><img alt="" src="' + retrato(k) + '"><b>' + esc(ZOM.AJ.animales[k].n) + '</b><small>' + esc(tr(ZOM.AJ.animales[k].ventaja)) + '</small></button>').join('') + '</div>' +
    '<p class="zb-sub">' + esc(tr('CÓMO DE MAL QUIERES PASARLO')) + '</p><div class="zb-dif">' + Object.entries(ZOM.AJ.dificultades).map(([k, d]) => '<button data-d="' + k + '"' + (k === SAVE.dificultad ? ' class="sel"' : '') + '>' + esc(tr(d.n)) + '<small>' + esc(tr(DIF_TXT[k])) + '</small></button>').join('') + '</div>' +
    '<div class="zb-firma"><button class="btn" id="f-volver">' + esc(tr('VOLVER')) + '</button><button class="btn-grande" id="f-salir">' + esc(tr('FIRMAR Y SALIR')) + '</button></div></div>');
  document.querySelectorAll('.zb-anim').forEach((b) => (b.onclick = () => { play('select'); SAVE.animal = b.dataset.a; abreFicha(); }));
  document.querySelectorAll('.zb-dif button').forEach((b) => (b.onclick = () => { play('select'); SAVE.dificultad = b.dataset.d; abreFicha(); }));
  el('f-volver').onclick = () => { play('select'); abreMenu(); };
  el('f-salir').onclick = () => { play('go'); guardaPartida(); empiezaPartida(); };
}
const DIF_TXT = { turista: 'Menos fans, muerden flojo y el hambre va despacio', superviviente: 'Lo normal', caiste: 'Más fans, más hambre y muerden fuerte' };

/* ---------- la pausa ---------- */
function abrePausa() {
  JUEGO.pausa = true; guardaAhora();
  const teclas = [['WASD / flechas', 'andar'], ['Mayús', 'correr (mucho ruido)'], ['C', 'agacharse (sin ruido)'], ['Clic / espacio', 'atacar hacia el ratón'], ['Clic derecho / R', 'empujar (tumba sin ruido)'], ['1 a 6', 'escopeta, pistola, palanca, bate, hacha y cuchillo'],
    ['F', 'registrar o abrir y cerrar puertas'], ['B', 'clavar tablas (martillo, tablas y 2 clavos)'], ['Tab', 'abrir y cerrar la mochila'], ['M', 'el mapa de lo que has visto'], ['E / Q / V', 'comer / beber / vendarte'], ['Z', 'dormir (sin fans cerca)']];
  el('zb-capa').innerHTML = '<div class="zb-oscuro"></div><div class="zb-pausa"><h2>' + esc(tr('PAUSA')) + '</h2><ul>' + teclas.map(([k, t]) => '<li><b>' + esc(tr(k)) + '</b>' + esc(tr(t)) + '</li>').join('') + '</ul>' +
    '<p>' + esc(tr('Todo hace ruido y el ruido los atrae: los anillos te dicen hasta dónde llega. Las huellas en la nieve también te delatan.')) + '</p>' +
    '<div class="zb-botones"><button class="btn-grande" id="p-seguir">' + esc(tr('SEGUIR')) + '</button><button class="btn" id="p-menu">' + esc(tr('RENDIRSE')) + '</button></div></div>';
  el('p-seguir').onclick = cierraPausa;
  el('p-menu').onclick = () => { cierraPausa(); ZOM.dana(JUEGO.e, 9999, 'rendirse'); };
}
function cierraPausa() { JUEGO.pausa = false; el('zb-capa').innerHTML = ''; }

/* ---------- al morir: el cartel ---------- */
function tiempoVivo(min) { const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60); return trf('%1 días y %2 horas', d, h); }
function causaTxt(m) {
  const c = m.causa || {};
  if (c.causa === 'mordisco') return trf('Mordido por un fan %1.', tr(NOMBRE_ZOMBI[c.quien] || 'Fan'));
  return tr({ hambre: 'Se le olvidó comer.', sed: 'Se le olvidó beber.', sueno: 'Se quedó dormido de pie para siempre.', infeccion: 'La infección pudo con él.', sangra: 'Se desangró. Las vendas estaban en la mochila.', comida: 'Comió lo que no debía.', rendirse: 'Se rindió. Le entendemos.' }[c.causa] || 'Nadie sabe cómo.');
}
function abreMuerte(m) {
  JUEGO.pantalla = 'muerte'; musica('lose');
  const A = ZOM.AJ.animales[m.animal], record = m.min > SAVE.mejor.min;
  SAVE.partidas++; if (record) SAVE.mejor = { min: m.min, bajas: m.bajas }; guardaPartida();
  el('zb-capa').innerHTML = '<div class="zb-oscuro rojo"></div><div class="zb-cartel"><p class="zb-cinta">' + esc(tr('NO CRUZAR · ZONA INFECTADA · NO CRUZAR · ZONA INFECTADA')) + '</p>' +
    '<h2>' + esc(tr('SE BUSCA')) + '</h2><p class="zb-cartel-sub">' + esc(tr('(aunque ya no hace falta)')) + '</p>' +
    '<div class="zb-polaroid gris"><img alt="" src="' + retrato(m.animal) + '"><span>' + esc(A.n) + '</span></div>' +
    '<h3>' + esc(trf('ASÍ ES COMO CAYÓ %1', A.n.toUpperCase())) + '</h3><p class="zb-causa">' + esc(causaTxt(m)) + '</p>' +
    (m.ceo ? '<p class="zb-causa ceo">' + esc(tr('Antes de caer, despidió al CEO de Microblizz en su propia azotea.')) + '</p>' : '') +
    '<div class="zb-stats"><p><b>' + esc(tiempoVivo(m.min)) + '</b><span>' + esc(tr('SOBREVIVIDO')) + '</span></p><p><b>' + m.bajas + '</b><span>' + esc(tr('FANS DESPEDIDOS')) + '</span></p><p><b>' + m.registros + '</b><span>' + esc(tr('SITIOS REGISTRADOS')) + '</span></p></div>' +
    (record ? '<p class="zb-desbloq">' + esc(tr('¡TU MEJOR PARTIDA!')) + '</p>' : '<p class="zb-desbloq">' + esc(trf('Tu mejor: %1', tiempoVivo(SAVE.mejor.min))) + '</p>') +
    '<div class="zb-botones"><button class="btn-grande" id="d-otro">' + esc(tr('OTRO SUPERVIVIENTE')) + '</button><button class="btn" id="d-menu">' + esc(tr('MENÚ')) + '</button></div></div>';
  el('d-otro').onclick = () => { play('select'); terminaPartida(); abreFicha(); };
  el('d-menu').onclick = () => { play('select'); terminaPartida(); abreMenu(); };
}

;
// Fans of Zombies · PRINCIPAL (composición): arranca el motor y la ciudad, une las reglas (ZOM) con el mundo de Ratkov (choques, vista,
// sitios donde aparecen los fans y coches con alarma), lleva el bucle de cada fotograma y convierte lo que pasa (e.eventos) en sonidos
// y avisos de la radio. En el menú la cámara pasea despacio por la ciudad, de fondo.
'use strict';
const JUEGO = { e: null, pantalla: 'menu', pausa: false, antes: 0, hora: 0, paseo: 0, tHud: 0, sitios: [] };
const azarJuego = Math.random;
// el mundo que piden las reglas: el mapa de Ratkov
const MUNDO = {
  mueve: (o, dx, dz, r) => mueve(o, dx, dz, r),
  seVe: (x0, z0, x1, z1) => seVe(x0, z0, x1, z1),
  aparicion: (azar) => (JUEGO.e && !JUEGO.e.planta ? aparicionCerca(azar) : aparicionDistrito(azar)),   // al empezar, por el distrito; luego, cerca de ti
  puntoTrozo: (r, azar) => libreEn(r, azar),
  puntoDentro: (r, azar) => libreDentro(r, azar),
  choca: (x, z, r) => !!choca(x, z, r),
  construido: (x, z) => construido(x, z),
  huecos: () => BARRIO.huecos.map((h) => ({ id: h.id, tipo: h.tipo })),
  huecoCerca: (x, z, r) => { const h = huecoCercaDe(x, z, r); return h && { id: h.id, x: h.x, z: h.z }; },
  posHueco: (id) => BARRIO.porId[id] || null,
  puntoPlanta: (n, azar) => puntoEnPlanta(n, azar),
  flujo: (x, z) => (CAMINOS.flujo ? ZOM.direccionFlujo(CAMINOS.rej, CAMINOS.flujo, x, z) : null),
  alarma: (azar) => { const c = MAPA.contenedores.filter((k) => k.tipo === 'coche'); return c.length ? c[Math.floor(azar() * c.length)] : null; },
};
// la rejilla de los caminos (casillas de medio metro) en una ventana de 76 m alrededor de ti: libre, pared o hueco (puerta o ventana).
// Se rehace al alejarte 10 m de su centro o al cargar o quitar un trozo del mundo; el campo de flujo hacia ti se recalcula unas dos veces
// por segundo en 32 m alrededor (js/caminos.js). Sirve igual en el distrito, en los trozos y en las plantas de la torre
const CAMINOS = { rej: null, flujo: null, t: 0, cx: 0, cz: 0, lado: 76, celda: 0.5 };
function preparaCaminos(cx, cz) {
  const { lado, celda } = CAMINOS, x0 = cx - lado / 2, z0 = cz - lado / 2, w = Math.round(lado / celda), h = w, tipo = new Uint8Array(w * h);
  const huecos = BARRIO.huecos.filter((H) => H.x > x0 - 2 && H.x < x0 + lado + 2 && H.z > z0 - 2 && H.z < z0 + lado + 2);
  for (const H of huecos) H.sol.abierto = true;           // los huecos cuentan como paso (más caro) al hacer la rejilla
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) tipo[j * w + i] = choca(x0 + (i + 0.5) * celda, z0 + (j + 0.5) * celda, 0.32) ? 0 : 1;
  for (const H of huecos) { H.sol.abierto = false; marcaHueco(tipo, w, h, x0, z0, celda, H.sol); }
  CAMINOS.rej = { w, h, x0, z0, celda, tipo }; CAMINOS.cx = cx; CAMINOS.cz = cz; TROZOS.sucio = false;
}
function marcaHueco(tipo, w, h, x0, z0, celda, s) {
  for (let j = Math.max(0, Math.floor((s.z0 - 0.4 - z0) / celda)); j <= Math.min(h - 1, Math.floor((s.z1 + 0.4 - z0) / celda)); j++)
    for (let i = Math.max(0, Math.floor((s.x0 - 0.4 - x0) / celda)); i <= Math.min(w - 1, Math.floor((s.x1 + 0.4 - x0) / celda)); i++) if (tipo[j * w + i]) tipo[j * w + i] = 2;
}
function avanzaCaminos(e, dt) {
  const J = e.jugador;
  if (!CAMINOS.rej || TROZOS.sucio || Math.abs(J.x - CAMINOS.cx) > 10 || Math.abs(J.z - CAMINOS.cz) > 10) { preparaCaminos(Math.round(J.x), Math.round(J.z)); CAMINOS.t = 0; }
  if ((CAMINOS.t -= dt) > 0) return;
  CAMINOS.t = 0.4;
  CAMINOS.flujo = ZOM.campoFlujo(CAMINOS.rej, J.x, J.z, 32, 25);
}
// ¿está dentro de una casa o un edificio? (los fans no aparecen dentro)
const dentroDeCasa = (x, z) => BARRIO.casas.some((C) => x > C.x0 - 0.5 && x < C.x1 + 0.5 && z > C.z0 - 0.5 && z < C.z1 + 0.5);
// ¿se ha construido ya esto? (el distrito siempre; fuera, solo los trozos cargados)
const construido = (x, z) => { const AJ = ZOM.AJ, C = AJ.trozos.centro; if (x > C.x0 && x < C.x1 && z > C.z0 && z < C.z1) return true; const { ci, cj } = ZOM.trozoDe(AJ, x, z); return TROZOS.cargados.has(ZOM.claveTrozo(ci, cj)); };
// un sitio libre al azar dentro de un rectángulo (fuera de casas), o null
function libreEn(r, azar) {
  for (let k = 0; k < 20; k++) { const x = r.x0 + 1 + azar() * (r.x1 - r.x0 - 2), z = r.z0 + 1 + azar() * (r.z1 - r.z0 - 2); if (!choca(x, z, 0.6) && !dentroDeCasa(x, z)) return { x, z }; }
  return null;
}
// las oleadas llegan a 45-85 m de ti, en lo ya construido (en la torre, a la calle, como antes)
function aparicionCerca(azar) {
  const e = JUEGO.e, J = e.jugador;
  for (let k = 0; k < 12; k++) {
    const a = azar() * Math.PI * 2, d = 45 + azar() * 40, x = J.x + Math.sin(a) * d, z = J.z + Math.cos(a) * d;
    if (construido(x, z) && !choca(x, z, 0.6) && !dentroDeCasa(x, z)) return { x, z };
  }
  return aparicionDistrito(azar);
}
const aparicionDistrito = (azar) => libreAlcanzable(MAPA.x0 + 6 + azar() * (MAPA.x1 - MAPA.x0 - 12), MAPA.z0 + 8 + azar() * (MAPA.z1 - MAPA.z0 - 14), 0.6);
// lo que se puede registrar: los contenedores del mapa (menos la verja del despacho) y los cuerpos que deja la ballena
function sitiosRegistrables(e) { return JUEGO.sitios.concat(TORRE.sitios, sitiosTrozos(), sitiosRefugio(e), sitiosCoches(e), e.cuerpos); }
// la puerta o ventana que tienes al lado (para abrir con F o clavar tablas con B)
function huecoDelJugador(e) { const J = e.jugador; return huecoCercaDe(J.x, J.z, 1.6); }
const SITIOS_SIEMPRE = ['fuego', 'cocina', 'escalera', 'torre', 'despensa', 'superviviente', 'maletero', 'obra'];   // el maletero y lo que construyes, también vacíos   // se vuelven a abrir aunque estén vacíos (cocinar, beber, subir)
const esPaso = (s) => s && (s.tipo === 'escalera' || s.tipo === 'torre');
function sitioCerca(e) {
  const J = e.jugador; let mejor = null, dMin = 1.9;
  for (const s of sitiosRegistrables(e)) { const d = ZOM.dist(J.x, J.z, s.x, s.z); if (d < dMin && (!e.registrados[s.id] || (e.contenidos[s.id] || []).length || SITIOS_SIEMPRE.includes(s.tipo) || s.coche || (ZOM.AJ.desmontar.tipos[s.tipo] && !e.desmontados[s.id]))) { dMin = d; mejor = s; } }
  return mejor;
}

function arranca() {
  iniciaMotor(); construyeMapa(); construyeTorre(); preparaEntrada(); preparaEfectos();
  JUEGO.sitios = MAPA.contenedores.filter((c) => c.tipo !== 'verja').map((c, i) => ({ id: 'c' + i, x: c.x, z: c.z, tipo: c.tipo }))
    .concat(MAPA.fuegos.map((f, i) => ({ id: 'f' + i, x: f.x, z: f.z + 0.9, tipo: 'fuego' })));   // los bidones con fuego: para cocinar
  el('carga').hidden = true;
  abreMenu();
  requestAnimationFrame(fotograma);
}
// a dónde se llega andando desde (x, z), contando las puertas y ventanas como paso (si no, desde dentro de casa no se llega a nada)
function alcanceDesde(x, z) {
  for (const H of BARRIO.huecos) H.sol.abierto = true;
  calculaAlcance(x, z);
  for (const H of BARRIO.huecos) H.sol.abierto = false;
}
// los coches del distrito que se conducen (aparcados en las calles del barrio y en la carretera): [x, z, rumbo]
const COCHES_DISTRITO = [[-110, 6.2, Math.PI / 2], [-170, 9.8, -Math.PI / 2], [-146, 22, 0], [-146, -40, Math.PI], [30, 6.2, Math.PI / 2], [-182, 44, Math.PI / 2], [-30, 120, Math.PI / 2]];
function cochesDelDistrito() { return COCHES_DISTRITO.map(([x, z, a], i) => { const p = libreCerca(x, z, 1.8); return { id: 'd' + i, x: p.x, z: p.z, a, color: i % 5 }; }); }
// dónde empiezas: la primera partida (con tutorial), en tu casa del barrio; las demás, dentro de una casa o edificio al azar de todo el mapa
const LUGAR_INICIO = { casa: 'una casa del barrio residencial', nave: 'una nave del polígono', super: 'el supermercado', gasolinera: 'la gasolinera', ferreteria: 'la ferretería', farmacia: 'la farmacia', comisaria: 'la comisaría', colegio: 'el colegio', granero: 'el granero de la granja' };
function puntoDeInicio(conTutorial) {
  if (conTutorial && BARRIO.inicio) return { ...libreCerca(BARRIO.inicio.x, BARRIO.inicio.z, 0.6), lugar: null, casa: BARRIO.inicio.casa };
  for (let k = 0; k < 20; k++) {
    const C = BARRIO.casas[Math.floor(azarJuego() * BARRIO.casas.length)];
    for (let j = 0; j < 30; j++) {
      const x = C.x0 + 1.2 + azarJuego() * (C.x1 - C.x0 - 2.4), z = C.z0 + 1.2 + azarJuego() * (C.z1 - C.z0 - 2.4);
      if (!choca(x, z, 0.7)) return { x, z, lugar: LUGAR_INICIO[C.tipo || 'casa'] || LUGAR_INICIO.casa, casa: C };
    }
  }
  return { ...libreCerca(BARRIO.inicio.x, BARRIO.inicio.z, 0.6), lugar: null, casa: BARRIO.inicio.casa };
}
function empiezaPartida() {
  const conTutorial = !SAVE.tutoHecho, p = puntoDeInicio(conTutorial);
  alcanceDesde(p.x, p.z);
  const r = ZOM.nuevaPartida(ZOM.AJ, { animal: SAVE.animal, dificultad: SAVE.dificultad, x: p.x, z: p.z, azar: azarJuego, mundo: MUNDO, refugio: refugioDe(p.casa), coches: cochesDelDistrito() });
  if (!r.ok) { avisa(tr('No se ha podido empezar la partida.'), 'malo'); return; }
  juega(r.valor);
  avisa(p.lugar ? trf('Día 1. Te despiertas en %1. Busca comida y agua antes de que anochezca y clava tablas en las ventanas (B).', tr(p.lugar)) : tr('Día 1. Estás en tu casa del barrio. Busca comida y agua antes de que anochezca y clava tablas en las ventanas (B).'), 'bien');
  empiezaTutorial(r.valor);
  guardaMundo(r.valor);
}
// seguir la partida guardada (si se puede cargar; si no, se avisa y se borra)
function continuaPartida() {
  const r = ZOM.restaura(ZOM.AJ, leeMundo());
  if (!r.ok) { borraMundo(); abreMenu(); return; }
  const desde = r.valor.planta ? TORRE.calle : r.valor.jugador;   // en la torre, lo alcanzable se cuenta desde la calle (ahí salen las oleadas)
  alcanceDesde(desde.x, desde.z);
  ZOM.preparaHuecos(ZOM.AJ, r.valor, MUNDO.huecos());
  if (!r.valor.refugio) ZOM.ponRefugio(r.valor, refugioDe(BARRIO.inicio.casa));   // las partidas de antes: el refugio es tu casa del barrio
  juega(r.valor);
  avisa(trf('Sigues en el día %1. Bienvenido de vuelta.', ZOM.diaDe(r.valor.min)), 'bien');
}
function juega(e) {
  CAMINOS.flujo = null; CAMINOS.t = 0;
  JUEGO.e = e; JUEGO.pantalla = 'juego'; JUEGO.pausa = false; JUEGO.tGuardar = 60;
  limpiaVista(); montaJugador(e.jugador); montaHud(); musica('ciber');
}
// se guarda sola cada minuto, al pausar y al cerrar o esconder la página
function guardaSiToca(dt) { if ((JUEGO.tGuardar -= dt) > 0) return; JUEGO.tGuardar = 60; guardaMundo(JUEGO.e); }
function guardaAhora() { if (JUEGO.e && !JUEGO.e.muerto) guardaMundo(JUEGO.e); }
addEventListener('pagehide', guardaAhora);
document.addEventListener('visibilitychange', () => { if (document.hidden) guardaAhora(); });
function terminaPartida() { ENTRADA.abajo.clear(); descargaTrozos(null); limpiaRescates(); limpiaCoches(); TUTO.activo = false; cierraMochila(); cierraMapa(); limpiaVista(); tejadosFuera(); JUEGO.e = null; el('zb-capa').innerHTML = ''; }

function fotograma(ms) {
  requestAnimationFrame(fotograma);
  const dt = Math.min(0.05, (ms - JUEGO.antes) / 1000 || 0.016); JUEGO.antes = ms; JUEGO.hora += dt;
  vigilaMusica();
  if (JUEGO.e) avanzaJuego(dt);
  else paseoDeFondo(dt);
  limpiaPulsos();
  animaFuegos(JUEGO.hora, MOTOR.x, MOTOR.z);
  sigueSuelo(MOTOR.x, MOTOR.z, !(JUEGO.e && JUEGO.e.planta));
  avanzaMotor(dt, JUEGO.hora);
  pintaEscena();
}
function paseoDeFondo(dt) {
  vigilaEstacion(null);   // el menú, siempre en invierno
  JUEGO.paseo += dt * 0.03;
  camaraEn(Math.sin(JUEGO.paseo) * 40, -14 + Math.sin(JUEGO.paseo * 0.7) * 18); avanzaTapan(9999, 9999, dt);
  luzDeFondo();
}
function avanzaJuego(dt) {
  const e = JUEGO.e, AJ = ZOM.AJ;
  const cerca = sitioCerca(e);
  if (pidePausa() && !e.muerto) { if (VMAPA.abierto) cierraMapa(); else if (VM.abierta) cierraMochila(); else if (JUEGO.pausa) cierraPausa(); else abrePausa(); }
  if (!JUEGO.pausa && !e.muerto) { vigilaMochila(e, cerca); vigilaMapa(dt); }
  if (!JUEGO.pausa && !e.muerto) {
    const hueco = huecoDelJugador(e), ent = leeEntrada(e.jugador, cerca, hueco);
    if (ent.nadaCerca) avisa(tr('No hay nada que registrar aquí.'));
    if (ent.registrar && esPaso(cerca)) { ent.registrar = null; subeBaja(e, cerca); }
    if (ent.registrar && cerca.tipo === 'superviviente') { ent.registrar = null; rescataA(e, cerca); }
    usaCoche(e, ent, cerca);
    avanzaTrozos(e);
    vigilaEstacion(e);
    avanzaCaminos(e, dt);
    ZOM.paso(AJ, e, dt, ent, MUNDO, azarJuego);
    leeEventos(e);
    guardaSiToca(dt);
    avanzaTutorial(e, dt);
  }
  pintaMundo(AJ, e, JUEGO.pausa ? 0 : dt); pintaBarrio(e); pintaRescates(e, JUEGO.pausa ? 0 : dt); pintaCoches(e);
  if ((JUEGO.tHud -= dt) <= 0) { JUEGO.tHud = 0.15; pintaHud(AJ, e, cerca, 0.15, huecoDelJugador(e)); }
  else pintaAccion(e, cerca, huecoDelJugador(e));
  if (e.muerto && JUEGO.pantalla === 'juego') { const m = e.muerto; borraMundo(); setTimeout(() => abreMuerte(m), 1200); JUEGO.pantalla = 'cayendo'; }
}
// las escaleras de la torre (y su puerta en la calle): cambiar de planta
function subeBaja(e, s) {
  const r = ZOM.cambiaPlanta(ZOM.AJ, e, s.a, llegadaPlanta(s.a, s.a < e.planta), MUNDO, azarJuego);
  if (!r.ok) return;
  VISTA.cx = VISTA.cz = null;
  if (!e.planta) alcanceDesde(e.jugador.x, e.jugador.z);
  guardaMundo(e);
}
arranca();
