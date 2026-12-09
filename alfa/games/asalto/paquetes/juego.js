// Fans Of · paquete games/asalto/paquetes/juego.js (construir, ADR 276): 86 archivos; la tabla de líneas va en games/asalto/paquetes/juego.js.lineas.json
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
// Fans Of · TIENDA DE GEMAS (reglas): lo que se compra con la moneda comprada, a precio fijo y sin azar (ADR 050, docs/core/TIENDA-GEMAS.md).
// Puro: sin reloj, azar, SAVE ni DOM; quien llama pasa el día de hoy, el saldo y lo que ya tiene. El servidor hace las mismas cuentas
// (servidor/112-tienda-gemas.sql) y es quien cobra: esto solo sirve para pintar la tienda y no mandar compras que no pueden salir.
// T es AJUSTES.tiendaFija del juego: { articulos: { id: { tipo, precio, … } }, escaparate: { inicio, n, q, precios: { rar: gemas }, lista: [{ k, id }] } }.
'use strict';
const TIENDA_FIJA = {};
TIENDA_FIJA.reglas = (() => {
  const ok = valor => ({ ok: true, valor }), error = e => ({ ok: false, error: e });
  const SEMANA = 7 * 86400000;
  const dia = s => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(s + 'T00:00:00Z') : NaN);
  // la semana del escaparate: semanas enteras desde el lunes `inicio` hasta `hoy` (los dos 'AAAA-MM-DD', día de Madrid); null si aún no ha empezado
  function semana(inicio, hoy) { const a = dia(inicio), b = dia(hoy); return a >= 0 && b >= a ? Math.floor((b - a) / SEMANA) : null; }
  // lo que hay en el escaparate la semana k: la lista se recorre en orden, n cada semana, y vuelve a empezar
  function escaparate(E, k) {
    const L = (E && Array.isArray(E.lista) && E.lista) || [];
    if (!L.length || !Number.isInteger(k) || k < 0) return [];
    const n = Math.min(E.n || 3, L.length);
    return Array.from({ length: n }, (_, i) => L[(k * n + i) % L.length]);
  }
  // la clave con la que el servidor apunta la compra (tabla reclamos): para siempre, o una vez por semana y objeto en el escaparate
  const clave = (id, k) => (k == null ? 'fijo:' + id : 'esc:' + k + ':' + id);
  const idEsc = x => 'esc:' + x.k + ':' + x.id;   // el id de un hueco del escaparate en la tienda
  // el artículo que se quiere comprar, con su precio y su clave; c.hoy y c.rareza(k, id) solo hacen falta en el escaparate
  function busca(T, id, c) {
    if (!T || typeof id !== 'string') return error('no_existe');
    if (!id.startsWith('esc:')) {
      const a = T.articulos && T.articulos[id];
      return a && a.precio > 0 ? ok({ articulo: a, precio: a.precio, clave: clave(id), semana: null }) : error('no_existe');
    }
    const E = T.escaparate, k = semana(E && E.inicio, c.hoy);
    const a = escaparate(E, k).find(x => idEsc(x) === id);
    if (!a) return error('no_esta');
    const precio = E.precios && E.precios[c.rareza(a.k, a.id)];
    return precio > 0 ? ok({ articulo: a, precio, clave: clave(a.k + ':' + a.id, k), semana: k }) : error('no_existe');
  }
  // ¿se puede comprar? c: { gemas, tiene(clave), hoy, rareza(k, id) }. Errores con nombre: no_existe, no_esta, ya_lo_tienes, agotado, faltan_gemas
  function comprar(T, id, c) {
    const r = busca(T, id, c); if (!r.ok) return r;
    if (c.tiene(r.valor.clave)) return error(r.valor.semana == null ? 'ya_lo_tienes' : 'agotado');
    if (!(c.gemas >= r.valor.precio)) return error('faltan_gemas');
    return r;
  }
  return { semana, escaparate, clave, idEsc, busca, comprar };
})();
if (typeof module !== 'undefined') module.exports = TIENDA_FIJA;

;
// Fans of Asalto · DOMINIO · El azar que se le da al dominio: nunca tira de Math.random por su cuenta. AS.creaAzar(semilla) devuelve una
// función que da números de 0 a 1 (sin llegar a 1), siempre los mismos para la misma semilla, con atajos: entero, entre, elige, baraja
// y pesos (elegir una clave de una tabla { clave: peso }). Con una semilla fija, una partida entera se repite igual en los tests.
'use strict';
AS.creaAzar = semilla => {
  let a = (semilla >>> 0) || 1;
  const azar = () => {   // mulberry32
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  azar.entero = n => Math.floor(azar() * n);
  azar.entre = (min, max) => min + azar() * (max - min);
  azar.elige = lista => lista[azar.entero(lista.length)];
  azar.baraja = lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = azar.entero(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  azar.pesos = tabla => {
    const claves = Object.keys(tabla).filter(k => tabla[k] > 0);
    let r = azar() * claves.reduce((s, k) => s + tabla[k], 0);
    for (const k of claves) { r -= tabla[k]; if (r < 0) return k; }
    return claves[claves.length - 1];
  };
  return azar;
};

;
// Fans of Asalto · DOMINIO · Lo que hacen fuera de las cifras del héroe los objetos de la tienda que llevan `efecto` (ajustes-objetos.js):
// en la partida (oro y esencia al ganar la oleada, invocar más barato, más comodines en el Altar y el gancho de la Brújula para las
// piedras de destino) y la lista de efectos que se lleva la batalla (la usa batalla-objetos.js). Puro: solo cuentas; el azar llega de fuera.
'use strict';
AS.objetos = (() => {
  // los efectos de los objetos comprados ([{ id, nivel }]) a su nivel: { carga: { v: 15, w: 0 }, oro: { v: 2, w: 0 }… }
  function efectos(datos, objetos) {
    const r = {};
    for (const o of (objetos || [])) {
      const d = datos.objetos[o.id];
      if (!d || !d.efecto) continue;
      const i = o.nivel - 1, antes = r[d.efecto] || { v: 0, w: 0 };
      r[d.efecto] = Object.freeze({ v: antes.v + d.v[i], w: antes.w + (d.w ? d.w[i] : 0) });
    }
    return Object.freeze(r);
  }
  const valor = (datos, objetos, k) => (efectos(datos, objetos)[k] || { v: 0 }).v;
  // el oro de más al ganar una oleada (Hucha rota)
  const oroAlGanar = (datos, objetos) => valor(datos, objetos, 'oro');
  // la esencia de más al ganar una oleada (Bolsa del avaro): 1 con su probabilidad. Sin el objeto no tira el dado
  function esenciaAlGanar(datos, objetos, azar) {
    const p = valor(datos, objetos, 'esencia');
    return p > 0 && azar() < p / 100 ? 1 : 0;
  }
  // lo que se rebaja invocar (Bastón del Altar): el Altar se encarga de que nunca cueste menos de 1
  const rebaja = (datos, objetos) => valor(datos, objetos, 'rebaja');
  // cuánto crece el peso de los comodines del Altar (Runa del comodín): 1.05 con un 5 %
  const comodines = (datos, objetos) => 1 + valor(datos, objetos, 'comodines') / 100;
  // el gancho de la Brújula del destino para las piedras: oleadas de plazo de más y la probabilidad (0 a 1) de que la piedra sea mejor
  function brujula(datos, objetos) {
    const e = efectos(datos, objetos).brujula;
    return Object.freeze({ plazo: e ? e.v : 0, mejor: e ? e.w / 100 : 0 });
  }
  return { efectos, oroAlGanar, esenciaAlGanar, rebaja, comodines, brujula };
})();

;
// Fans of Asalto · DOMINIO · El Altar de invocación: 3 columnas de runas. De cada columna se ven 3 runas (las filas 0, 1 y 2) y se
// asoman la de arriba y la de abajo, que son las que entran con un empujón. Tres runas iguales en línea (3 filas, 3 columnas y 2
// diagonales: 8 líneas) invocan a un héroe de esa clase; el comodín vale por cualquiera. Aquí solo se tira, se empuja y se cuentan las
// líneas (y los «casi», el empujón que haría línea, la tirada con línea segura, la red contra la mala suerte, el Estallido de la segunda máquina y el Altar de la partida guiada): qué héroe llega y
// cuánto cuesta lo decide la partida (partida.js). Todo puro: el azar se le pasa.
'use strict';
AS.altar = (() => {
  const COMODIN = 'comodin';
  // cada columna guarda 5 runas: [asoma arriba, fila 0, fila 1, fila 2, asoma abajo]
  const VISIBLE = 1, ALTO = 5;
  const LINEAS = [
    { id: 'f0', celdas: [[0, 0], [1, 0], [2, 0]] }, { id: 'f1', celdas: [[0, 1], [1, 1], [2, 1]] }, { id: 'f2', celdas: [[0, 2], [1, 2], [2, 2]] },
    { id: 'c0', celdas: [[0, 0], [0, 1], [0, 2]] }, { id: 'c1', celdas: [[1, 0], [1, 1], [1, 2]] }, { id: 'c2', celdas: [[2, 0], [2, 1], [2, 2]] },
    { id: 'd0', celdas: [[0, 0], [1, 1], [2, 2]] }, { id: 'd1', celdas: [[0, 2], [1, 1], [2, 0]] },
  ];
  const congela = columnas => Object.freeze(columnas.map(c => Object.freeze(c.slice())));
  const runa = (columnas, col, fila) => columnas[col][VISIBLE + fila];

  // una tirada entera: 3 columnas nuevas
  function tira(pesos, azar) {
    return congela([0, 1, 2].map(() => Array.from({ length: ALTO }, () => azar.pesos(pesos))));
  }
  // un empujón: la columna baja (dir 1: entra la runa que asomaba arriba) o sube (dir -1: entra la de abajo); por el otro lado asoma una nueva
  function empuja(columnas, col, dir, pesos, azar) {
    if (!columnas || col < 0 || col > 2 || (dir !== 1 && dir !== -1)) return AS.error('empujon-invalido');
    const c = columnas[col], nueva = azar.pesos(pesos);
    const movida = dir === 1 ? [nueva, c[0], c[1], c[2], c[3]] : [c[1], c[2], c[3], c[4], nueva];
    return AS.ok(congela(columnas.map((x, i) => (i === col ? movida : x))));
  }
  // la clase que forman 3 runas: la de las que no son comodín si coinciden, 'comodin' si las tres lo son, o null
  function claseDe(runas) {
    const fijas = runas.filter(r => r !== COMODIN);
    if (!fijas.length) return COMODIN;
    return fijas.every(r => r === fijas[0]) ? fijas[0] : null;
  }
  // las líneas hechas ahora mismo: [{ id, celdas, clase }]
  function lineas(columnas) {
    const hechas = [];
    for (const l of LINEAS) {
      const clase = claseDe(l.celdas.map(([c, f]) => runa(columnas, c, f)));
      if (clase) hechas.push({ id: l.id, celdas: l.celdas, clase });
    }
    return hechas;
  }
  // tras un empujón solo pagan las líneas que pasan por la columna empujada (las demás ya pagaron con la tirada)
  const lineasDeColumna = (columnas, col) => lineas(columnas).filter(l => l.celdas.some(([c]) => c === col));
  // el pleno: las 9 runas a la vista forman una sola clase (los comodines valen)
  function pleno(columnas) {
    const todas = [];
    for (let c = 0; c < 3; c++) for (let f = 0; f < 3; f++) todas.push(runa(columnas, c, f));
    return claseDe(todas);
  }
  // el empujón que haría línea con lo que ya se ve (la runa que entra por el otro lado no se sabe): { col, dir } o null
  function empujonConLinea(columnas) {
    for (let col = 0; col < 3; col++) for (const dir of [1, -1]) {
      const c = columnas[col], movida = dir === 1 ? ['?', c[0], c[1], c[2], c[3]] : [c[1], c[2], c[3], c[4], '?'];
      if (lineasDeColumna(columnas.map((x, j) => (j === col ? movida : x)), col).length) return { col, dir };
    }
    return null;
  }
  // los «casi»: líneas a las que solo les falla una runa. [{ id, celdas: las dos que casan, falta: la celda que falla, clase }]
  function casi(columnas) {
    const lista = [];
    for (const l of LINEAS) {
      const runas = l.celdas.map(([c, f]) => runa(columnas, c, f));
      if (claseDe(runas)) continue;
      const k = [0, 1, 2].find(i => claseDe(runas.filter((r, j) => j !== i)));
      if (k !== undefined) lista.push({ id: l.id, celdas: l.celdas.filter((x, j) => j !== k), falta: l.celdas[k], clase: claseDe(runas.filter((r, j) => j !== k)) });
    }
    return lista;
  }
  // la fila `fila` (0 a 2) entera pasa a ser de la runa dada: una línea hecha (la usan la línea segura y las piedras de la clase y del comodín)
  const conFila = (columnas, fila, runa) => congela(columnas.map(c => c.map((r, i) => (i === VISIBLE + fila ? runa : r))));
  // una tirada con línea segura (la primera de cada partida): si no trae ninguna, una fila entera pasa a ser de una clase
  function conLinea(columnas, pesos, azar) {
    if (lineas(columnas).length) return columnas;
    const clases = { ...pesos };
    delete clases[COMODIN];
    const fila = azar.entero(3), clase = azar.pesos(clases);
    return conFila(columnas, fila, clase);
  }
  // la red contra la mala suerte: una tirada sin línea se arregla cambiando UNA runa, la que le falta a un «casi» (si los dos que casan
  // son comodines, la runa nueva es de una clase de verdad). Si no hay ningún «casi», una fila entera, como en la línea segura.
  function rescata(columnas, pesos, azar) {
    if (lineas(columnas).length) return columnas;
    const casis = casi(columnas);
    if (!casis.length) return conLinea(columnas, pesos, azar);
    const k = azar.elige(casis), clases = { ...pesos };
    delete clases[COMODIN];
    const clase = k.clase === COMODIN ? azar.pesos(clases) : k.clase, [col, fila] = k.falta;
    return congela(columnas.map((c, i) => (i === col ? c.map((r, j) => (j === VISIBLE + fila ? clase : r)) : c)));
  }
  // la probabilidad de que la red arregle una tirada sin línea, según las invocaciones seguidas sin línea que se llevan
  function probRed(red, fallos) {
    if (!red || fallos < red.desde) return 0;
    return red.prob[Math.min(fallos - red.desde, red.prob.length - 1)];
  }
  // el Altar de la primera partida guiada: la fila del medio ya es una línea de luchadores y empujar hacia abajo la columna 2
  // (entra el tanque que asoma arriba) completa la fila de arriba. Ninguna otra línea, para que la mano enseñe una cosa cada vez.
  const GUIA = [['mago', 'tanque', 'luchador', 'asesino', 'tirador'], ['brujo', 'tanque', 'luchador', 'tirador', 'mago'], ['tanque', 'asesino', 'luchador', 'mago', 'tirador']];
  const guia = () => congela(GUIA);
  // las runas de una invocación. La primera de la partida trae línea segura (y en la partida guiada, el Altar de la guía); después,
  // con varias invocaciones seguidas sin línea, la red contra la mala suerte puede arreglar la que falle. Con `segura` (las de la Piedra
  // de la suerte), línea segura también. como: { primera, guiada, fallos, segura }
  function invocacion(reglas, pesos, como, azar) {
    if (como.primera) return como.guiada ? guia() : conLinea(tira(pesos, azar), pesos, azar);
    if (como.segura) return conLinea(tira(pesos, azar), pesos, azar);
    const t = tira(pesos, azar), prob = probRed(reglas.red, como.fallos);
    return prob > 0 && !lineas(t).length && azar() < prob ? rescata(t, pesos, azar) : t;
  }
  // la clase que más se repite en unas líneas (para el Animal Dorado)
  function masRepetida(hechas) {
    const n = {};
    for (const l of hechas) n[l.clase] = (n[l.clase] || 0) + 1;
    return Object.keys(n).sort((a, b) => n[b] - n[a])[0];
  }
  // la clase que más se repite entre las 9 runas a la vista (los comodines no cuentan), si sale 2 veces o más. Si empatan, la que
  // sale antes leyendo el Altar por filas, de izquierda a derecha: sin azar, para que se pueda ver de antemano cuál va a romperse
  function claseRepetida(columnas) {
    const n = {}, orden = [];
    for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) { const r = runa(columnas, c, f); if (r !== COMODIN) { if (!n[r]) orden.push(r); n[r] = (n[r] || 0) + 1; } }
    const max = Math.max(0, ...Object.values(n));
    return max < 2 ? null : orden.find(k => n[k] === max);
  }
  // una columna tras el Estallido: las runas de esa clase que se veían se rompen, las de encima caen (la que asomaba arriba entra la
  // primera) y por arriba llegan nuevas. Devuelve { columna, rotas: las filas rotas }
  function caeColumna(c, clase, pesos, azar) {
    const vistas = c.slice(VISIBLE, VISIBLE + 3), quedan = vistas.filter(r => r !== clase), rotas = [0, 1, 2].filter(f => vistas[f] === clase);
    if (!rotas.length) return { columna: c, rotas };
    const nuevas = Array.from({ length: rotas.length }, () => azar.pesos(pesos));
    return { columna: [...nuevas, c[0], ...quedan, c[4]], rotas };
  }
  // el Estallido: rompe TODAS las runas a la vista de la clase que más se repite y caen nuevas. Solo pagan las líneas que pasan por
  // una losa que ha cambiado (de la runa rota más baja de cada columna hacia arriba): las demás ya pagaron.
  // { columnas, clase, rotas: [[col, fila]…], lineas }
  function estalla(columnas, pesos, azar) {
    if (!columnas) return AS.error('sin-tirada');
    const clase = claseRepetida(columnas);
    if (!clase) return AS.error('sin-repetidas');
    const caidas = columnas.map(c => caeColumna(c, clase, pesos, azar)), nuevas = congela(caidas.map(x => x.columna));
    const movida = ([c, f]) => caidas[c].rotas.length > 0 && f <= Math.max(...caidas[c].rotas);
    return AS.ok({ columnas: nuevas, clase, rotas: caidas.flatMap((x, c) => x.rotas.map(f => [c, f])), lineas: lineas(nuevas).filter(l => l.celdas.some(movida)) });
  }
  // lo que cuesta la siguiente invocación de la oleada. mods: { rebaja, gratis } (reliquias)
  function coste(reglas, tiradas, mods) {
    const m = mods || {};
    if (m.gratis && tiradas === 0) return 0;
    return Math.max(1, reglas.coste + reglas.subida * tiradas - (m.rebaja || 0));
  }
  return { COMODIN, LINEAS, tira, empuja, claseDe, lineas, lineasDeColumna, empujonConLinea, casi, conFila, conLinea, rescata, probRed, guia, pleno, coste, runa, invocacion, masRepetida, claseRepetida, estalla };
})();

;
// Fans of Asalto · DOMINIO · Un héroe de la partida: qué Animal Loco es, su nivel, su rareza (0 Común… 4 Mítico; multiplica sus cifras), sus cifras propias
// (con cuánta vida y daño de más o de menos le tocó llegar), sus huecos de impronta, las marcas de los que ha absorbido (de ahí salen
// sus herencias), la rama que eligió al ascender y si es un Animal Dorado. Es un valor congelado: absorber o ascender devuelve otro.
// Las reglas: el que absorbe suma los niveles del absorbido, se queda con la rareza más alta de los dos y gana una marca de su clase principal (más las marcas que ya traía);
// con nivel 5 o más puede ascender a una de sus dos clases, una sola vez.
// Tarea #109: si es legendario (dominio/legendario.js) lleva también sus cartas de Despertar (`cartas`), la marca `legendario` y, si
// salió de unir dos legendarios, `ser` ({ clave, padres }). La carta «hambre» dobla el nivel que suma al absorber y «hueco» da un hueco más.
// Tarea #156: si salió de unir la pareja de legendarios de un dios, `dios` es su id (ajustes-dioses.js); si no, null.
'use strict';
AS.heroe = (() => {
  const congela = h => {
    Object.freeze(h.marcas); Object.freeze(h.cifras); Object.freeze(h.cartas);
    if (h.ser) { Object.freeze(h.ser.padres); Object.freeze(h.ser); }
    return Object.freeze(h);
  };
  // el mismo héroe con estos campos cambiados (otro valor congelado); lo usa también dominio/legendario.js
  const con = (h, cambios) => congela({ ...h, cifras: { ...h.cifras }, marcas: { ...h.marcas }, cartas: h.cartas.slice(), ...cambios });
  const tiene = (h, carta) => h.cartas.includes(carta);
  const juntaCartas = (a, b) => [...a, ...b.filter(c => !a.includes(c))];
  const SIN_CIFRAS = () => ({ vida: 1, dano: 1 });
  // una cifra propia vale si está dentro del margen de los ajustes (con margen 10: de 0,9 a 1,1)
  const cifraVale = (datos, v) => Number.isFinite(v) && Math.abs(v - 1) <= datos.niveles.margen / 100 + 1e-9;

  function crea(datos, id, tipo, nivel = 1, dorado = false, rareza = 0) {
    if (!datos.heroes[tipo]) return AS.error('heroe-desconocido', { tipo });
    if (!(nivel >= 1)) return AS.error('nivel-invalido', { nivel });
    if (!Number.isInteger(rareza) || !datos.rarezas[rareza]) return AS.error('rareza-desconocida', { rareza });
    return AS.ok(congela({ id, tipo, nivel: Math.floor(nivel), rareza, cifras: SIN_CIFRAS(), marcas: {}, rama: null, dorado: !!dorado, cartas: [], legendario: false, ser: null, dios: null }));
  }
  // el mismo héroe con sus cifras propias: { vida, dano }, cada una un multiplicador dentro del margen
  function conCifras(datos, h, cifras) {
    if (!cifras || !cifraVale(datos, cifras.vida) || !cifraVale(datos, cifras.dano)) return AS.error('cifras-fuera-de-margen');
    return AS.ok(con(h, { cifras: { vida: cifras.vida, dano: cifras.dano } }));
  }
  const clases = (datos, h) => datos.heroes[h.tipo].clases;
  // el que queda: suma niveles (el doble con la carta «hambre»), marcas (una de la clase principal del absorbido, más las que este traía)
  // y cartas de Despertar (sin repetir)
  function absorbe(datos, h, otro) {
    if (h.id === otro.id) return AS.error('a-si-mismo');
    const marcas = { ...h.marcas };
    for (const k in otro.marcas) marcas[k] = (marcas[k] || 0) + otro.marcas[k];
    const principal = clases(datos, otro)[0];
    marcas[principal] = (marcas[principal] || 0) + 1;
    const nivel = h.nivel + otro.nivel * (tiene(h, 'hambre') ? 2 : 1);
    return AS.ok(con(h, { nivel, rareza: Math.max(h.rareza, otro.rareza), marcas, dorado: h.dorado || otro.dorado, cartas: juntaCartas(h.cartas, otro.cartas) }));
  }
  // cuántos huecos de impronta tiene abiertos por su nivel (1, 2 al nivel 5 y 3 al nivel 10), más uno con la carta «hueco»
  const huecos = (datos, h) => datos.niveles.huecos.filter(n => h.nivel >= n).length + (tiene(h, 'hueco') ? 1 : 0);
  // el mismo héroe con una carta de Despertar más
  function conCarta(datos, h, carta) {
    if (!datos.legendarios.cartas[carta]) return AS.error('carta-desconocida', { carta });
    if (tiene(h, carta)) return AS.error('carta-repetida', { carta });
    return AS.ok(con(h, { cartas: [...h.cartas, carta] }));
  }
  // sus improntas: las clases grabadas en sus huecos, por orden de llegada (la primera clase que absorbió, la segunda…)
  const improntas = (datos, h) => Object.keys(h.marcas).slice(0, huecos(datos, h));
  // los grados de cada herencia: { clase: grado }. Solo cuentan las clases que tienen hueco
  function herencias(datos, h) {
    const N = datos.niveles, g = {};
    for (const k of improntas(datos, h)) { const grado = Math.min(N.tope, Math.floor(h.marcas[k] / N.marcas)); if (grado > 0) g[k] = grado; }
    return g;
  }
  // el mismo héroe con un nivel mínimo y marcas de más (lo que traen algunas piedras de destino): { nivel, marcas: { clase: n } }
  function mejora(datos, h, con) {
    const nivel = Math.max(h.nivel, Math.floor(con.nivel) || 0), marcas = { ...h.marcas };
    for (const k in (con.marcas || {})) {
      if (!datos.clases[k] || !(con.marcas[k] > 0)) return AS.error('marca-invalida', { clase: k });
      marcas[k] = (marcas[k] || 0) + Math.floor(con.marcas[k]);
    }
    return AS.ok(congela({ ...h, cifras: { ...h.cifras }, nivel, marcas }));
  }
  // su gemelo (Piedra gemela): igual en todo menos en el id
  const gemelo = (h, id) => congela({ ...h, id, cifras: { ...h.cifras }, marcas: { ...h.marcas } });
  const puedeAscender = (datos, h) => !h.rama && h.nivel >= datos.niveles.ascenso;
  function asciende(datos, h, clase) {
    if (h.rama) return AS.error('ya-ascendido');
    if (h.nivel < datos.niveles.ascenso) return AS.error('nivel-bajo', { hace_falta: datos.niveles.ascenso });
    if (!clases(datos, h).includes(clase)) return AS.error('clase-ajena', { clase });
    return AS.ok(con(h, { rama: clase }));
  }
  // los puntos de clase que da en el campo: 1 a cada una de sus dos clases y 2 a la de su rama
  function puntos(datos, h) {
    const p = {};
    for (const k of clases(datos, h)) p[k] = k === h.rama ? 2 : 1;
    return p;
  }
  // de la partida guardada: o un héroe válido o un error (nunca uno a medias). Lo que venga roto se queda en su valor de salida:
  // sin rareza (o con una que no existe), Común; unas cifras fuera de margen, 1; una rama que no es suya, ninguna
  const rarezaGuardada = (datos, j) => (Number.isInteger(j.rareza) && datos.rarezas[j.rareza] ? j.rareza : 0);
  function cifrasGuardadas(datos, j) {
    const c = j.cifras || {};
    return { vida: cifraVale(datos, c.vida) ? c.vida : 1, dano: cifraVale(datos, c.dano) ? c.dano : 1 };
  }
  function marcasGuardadas(datos, j) {
    const marcas = {};
    for (const k in (j.marcas || {})) if (datos.clases[k] && j.marcas[k] > 0) marcas[k] = Math.floor(j.marcas[k]);
    return marcas;
  }
  // las cartas que existen, sin repetir; un ser cuya clave y padres existen (si no, ninguno)
  function cartasGuardadas(datos, j) {
    const cartas = Array.isArray(j.cartas) ? j.cartas : [];
    return cartas.filter((c, i) => typeof c === 'string' && datos.legendarios.cartas[c] && cartas.indexOf(c) === i);
  }
  function serGuardado(datos, j) {
    const L = datos.legendarios, s = j.ser;
    if (!s || typeof s.clave !== 'string' || !L.seres[s.clave] || !Array.isArray(s.padres) || s.padres.length !== 2) return null;
    if (!s.padres.every(p => typeof p === 'string' && L.lista[p])) return null;
    return { clave: s.clave, padres: s.padres.slice() };
  }
  // un dios que existe (si no, ninguno)
  const diosGuardado = (datos, j) => (typeof j.dios === 'string' && datos.dioses && Object.hasOwn(datos.dioses.lista, j.dios) ? j.dios : null);
  // legendario solo si lo es de verdad: un ser o un dios, o ascendido y con el nivel de legendario
  const legendarioGuardado = (datos, j, rama, ser, dios) => !!ser || !!dios || (j.legendario === true && !!rama && j.nivel >= datos.legendarios.nivel);
  function deJSON(datos, j) {
    if (!j) return AS.error('heroe-desconocido', { tipo: undefined });
    const r = crea(datos, j.id, j.tipo, j.nivel, j.dorado, rarezaGuardada(datos, j));
    if (!r.ok) return r;
    const rama = j.rama && clases(datos, r.valor).includes(j.rama) ? j.rama : null, ser = serGuardado(datos, j), dios = diosGuardado(datos, j);
    return AS.ok(con(r.valor, { cifras: cifrasGuardadas(datos, j), marcas: marcasGuardadas(datos, j), rama, cartas: cartasGuardadas(datos, j), ser, dios,
      legendario: legendarioGuardado(datos, j, rama, ser, dios) }));
  }
  return { crea, con, conCifras, conCarta, tiene, mejora, gemelo, clases, absorbe, huecos, improntas, herencias, puedeAscender, asciende, puntos, deJSON };
})();

;
// Fans of Asalto · DOMINIO · Los legendarios, el Despertar y los seres secretos (tarea #109; datos en ajustes-legendarios.js).
// Un héroe ascendido que llega al nivel de legendario se hace legendario (campo `legendario: true`) si cabe en el tope del equipo:
// lo comprueba quien llama con puedeSer y luego lo marca con hazLegendario. Un legendario gana su habilidad (la de su tipo y rama) y,
// en cada Despertar (por nivel, y solo los abiertos con plumas fuera de la partida), elige una carta de Despertar entre 3.
// Dos legendarios de distinto tipo que se unen forman un ser secreto (siempre legendario), que ya no se puede volver a unir así.
// Tarea #156: si la pareja (por tipo y rama, en cualquier orden) es la de un dios (ajustes-dioses.js), nace ese dios en vez del ser:
// un héroe con `dios: '<id>'` y `ser: null`, legendario, que tampoco se puede volver a unir.
'use strict';
AS.legendario = (() => {
  const L = datos => datos.legendarios;
  // es legendario de verdad: marcado como tal, un ser o un dios
  const es = (datos, h) => !!h.ser || !!h.dios || h.legendario === true;
  // cumple lo que pide el nivel: ascendido y con el nivel de legendario
  const alcanza = (datos, h) => !!h.rama && h.nivel >= L(datos).nivel;
  const clave = h => (h.rama ? h.tipo + '-' + h.rama : null);
  const ramaDe = claveLegendario => claveLegendario.slice(claveLegendario.lastIndexOf('-') + 1);

  // lo que es: { nombre, habilidad, txt } del legendario, { nombre, habilidades, cumbres } del ser (las de sus dos padres) o
  // { nombre, txt, dios } del dios (su poder divino, sin los de sus padres); si no, null
  function datosDe(datos, h) {
    const D = L(datos);
    if (h.dios) { const g = datos.dioses.lista[h.dios]; return { nombre: g.nombre, txt: g.txt, dios: h.dios, habilidades: [], cumbres: [] }; }
    if (h.ser) return { nombre: D.seres[h.ser.clave].nombre, habilidades: h.ser.padres.map(p => D.lista[p].habilidad), cumbres: h.ser.padres.map(ramaDe) };
    const k = clave(h);
    return k && D.lista[k] ? D.lista[k] : null;
  }
  // cuántos legendarios caben a la vez en el equipo: uno en la partida normal, dos en la larga (sin fin o dificultad 1 o más)
  const tope = (datos, larga) => (larga ? L(datos).tope.larga : L(datos).tope.normal);
  // si este héroe puede ser legendario ya: cumple el nivel y cabe en el tope (contando a los demás legendarios del equipo, no a él)
  function puedeSer(datos, heroes, h, larga) {
    if (es(datos, h)) return true;
    if (!alcanza(datos, h)) return false;
    return heroes.filter(x => x.id !== h.id && es(datos, x)).length < tope(datos, larga);
  }
  // marca al héroe como legendario (el tope no se mira aquí: lo mira quien llama con puedeSer)
  function hazLegendario(datos, h) {
    if (!h.rama) return AS.error('sin-rama');
    if (h.nivel < L(datos).nivel) return AS.error('nivel-bajo', { hace_falta: L(datos).nivel });
    if (es(datos, h)) return AS.error('ya-legendario');
    return AS.ok(AS.heroe.con(h, { legendario: true }));
  }
  // cuántos Despertares le tocan por su nivel, como mucho los `abiertos` con plumas (0 a 3); 0 si no es legendario
  function despertaresAbiertos(datos, h, abiertos) {
    if (!es(datos, h)) return 0;
    const porNivel = L(datos).despertar.filter(n => h.nivel >= n).length;
    return Math.max(0, Math.min(porNivel, abiertos || 0));
  }
  // los Despertares que le quedan por elegir carta
  const pendientes = (datos, h, abiertos) => Math.max(0, despertaresAbiertos(datos, h, abiertos) - h.cartas.length);
  // 3 cartas distintas al azar entre las que aún no tiene (menos si no quedan). azar: función que da números de 0 a 1 (dominio/azar.js)
  function oferta(datos, h, azar) {
    const libres = Object.keys(L(datos).cartas).filter(c => !h.cartas.includes(c));
    for (let i = libres.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [libres[i], libres[j]] = [libres[j], libres[i]]; }
    return Object.freeze(libres.slice(0, 3));
  }
  // la clave de un ser: los dos tipos ordenados y unidos por '+'
  const claveSer = (tipoA, tipoB) => [tipoA, tipoB].sort().join('+');
  // el dios de la pareja de legendarios con estas dos claves '<tipo>-<rama>', en cualquier orden (o null)
  function diosDe(datos, claveA, claveB) {
    const lista = (datos.dioses && datos.dioses.lista) || {};
    return Object.keys(lista).find(id => { const p = lista[id].padres; return (p[0] === claveA && p[1] === claveB) || (p[0] === claveB && p[1] === claveA); }) || null;
  }
  // si ya salió de una unión: 'ya-es-dios', 'ya-es-ser' o null
  const unido = h => (h.dios ? 'ya-es-dios' : h.ser ? 'ya-es-ser' : null);
  // por qué dos héroes no forman un ser (o null si sí)
  function motivo(datos, a, b) {
    if (!es(datos, a) || !es(datos, b)) return 'no-legendario';
    const ya = unido(a) || unido(b);
    if (ya) return ya;
    if (a.tipo === b.tipo) return 'mismo-tipo';
    if (!clave(a) || !clave(b) || !L(datos).seres[claveSer(a.tipo, b.tipo)]) return 'sin-ser';
    return null;
  }
  // a (el que queda) y b forman un ser (o el dios de su pareja): lo de a, la rareza más alta, los niveles sumados, las marcas como al
  // absorber y las cartas de los dos
  function une(datos, a, b) {
    const m = a.id === b.id ? 'mismo-tipo' : motivo(datos, a, b);
    if (m) return AS.error('no-es-pareja', { motivo: m });
    const base = AS.heroe.absorbe(datos, a, b).valor, dios = diosDe(datos, clave(a), clave(b));
    if (dios) return AS.ok(AS.heroe.con(base, { nivel: a.nivel + b.nivel, legendario: true, ser: null, dios }));
    const ser = { clave: claveSer(a.tipo, b.tipo), padres: [clave(a), clave(b)] };
    return AS.ok(AS.heroe.con(base, { nivel: a.nivel + b.nivel, legendario: true, ser }));
  }
  return { es, alcanza, clave, datosDe, tope, puedeSer, hazLegendario, despertaresAbiertos, pendientes, oferta, claveSer, diosDe, une };
})();

;
// Fans of Asalto · DOMINIO · Cómo se ve un héroe (tarea #85): el que ha ascendido pasa a su versión superior, la de su rama
// (la tira «superior-<tipo>-<rama>»), y lleva flotando a su lado un emblema por cada impronta que tenga grabada (hasta 3, en el orden
// en que se grabaron). El que no ha ascendido se ve como siempre y sin emblemas. Si falta el dibujo superior, el adaptador usa el normal.
// Tarea #109: el legendario se ve con la tira «legendario-<tipo>-<rama>» y el ser secreto con «ser-<tipoA>_<tipoB>»; `respaldo` dice
// la tira superior, por si aún no está su dibujo. Tarea #156: el dios, con «dios-<id>» (el mismo respaldo).
'use strict';
AS.aspecto = (() => {
  const EMBLEMAS = 3;
  // la tira de su grado: dios, ser, legendario o superior
  function tiraDe(tipo, rama, grado) {
    if (grado && grado.dios) return 'dios-' + grado.dios;
    if (grado && grado.ser) return 'ser-' + grado.ser.replace('+', '_');
    return (grado && grado.legendario ? 'legendario-' : 'superior-') + tipo + '-' + rama;
  }
  // tipo y rama del héroe (o de su unidad en la batalla), sus improntas y, si lo es, su grado { legendario, ser: clave del ser,
  // dios: id del dios }: { tira, superior, legendario, ser, dios, respaldo, emblemas }
  function de(tipo, rama, improntas, grado) {
    if (!rama) return Object.freeze({ tira: tipo, superior: false, legendario: false, ser: false, dios: false, respaldo: tipo, emblemas: Object.freeze([]) });
    const g = grado || {}, legendario = !!(g.legendario || g.ser || g.dios);
    return Object.freeze({ tira: tiraDe(tipo, rama, grado), superior: true, legendario, ser: !!g.ser, dios: !!g.dios, respaldo: 'superior-' + tipo + '-' + rama,
      emblemas: Object.freeze((improntas || []).slice(0, EMBLEMAS)) });
  }
  // el grado de un héroe para su aspecto (lo mismo debe llevar su unidad en la batalla)
  const grado = h => ({ legendario: h.legendario === true, ser: h.ser ? h.ser.clave : null, dios: h.dios || null });
  const deHeroe = (datos, h) => de(h.tipo, h.rama, AS.heroe.improntas(datos, h), grado(h));
  return { de, deHeroe, grado };
})();

;
// Fans of Asalto · DOMINIO · El poder de un héroe en la batalla: sus cifras de base (ajustes), por su nivel y su rareza, sus herencias, la rama de
// su ascenso, el equipo puesto (en % para todos), las reliquias de la partida, los objetos de la tienda, las clases activas del campo y, si es legendario,
// lo suyo (conLegendario). Devuelve las cifras ya
// hechas con las que la batalla crea su unidad. Puro: solo cuentas.
'use strict';
AS.poder = (() => {
  // lo que suma cada herencia, por grado, a los multiplicadores
  const HERENCIA = {
    vida: (m, v) => { m.vida *= 1 + v; }, dano: (m, v) => { m.dano *= 1 + v; }, critico: (m, v) => { m.critico += v; }, prisa: (m, v) => { m.prisa *= 1 + v; },
    salpica: (m, v) => { m.salpica += v; }, regenera: (m, v) => { m.regenera += v * 100; }, roba: (m, v) => { m.roba += v; },
  };
  // lo que da cada rama del ascenso (su bonus: la vida, en tanto de más; lo demás se suma)
  const BONO_RAMA = Object.freeze({ tanque: { vida: 0.4 }, luchador: { torbellino: 56 }, asesino: { critico: 0.25, danoCrit: 1 }, tirador: { dobleTiro: 0.6 },
    mago: { estalla: 64 }, sanador: { curaArea: 0.5 }, brujo: { maldice: 4 } });
  function conRama(m, rama) {
    const b = BONO_RAMA[rama];
    for (const k in b) { if (k === 'vida') m.vida *= 1 + b.vida; else m[k] = (m[k] || 0) + b[k]; }
    if (rama === 'tanque') m.provoca = true;
  }
  // tarea #156, el dios «direccion»: el bonus de rama de una unidad de la batalla, ya hecha, otra vez (`veces` = 2: el doble de su bonus).
  // La vida pasa de ×(1 + bono) a ×(1 + veces·bono) y lo que se suma se suma (veces − 1) veces más; el mago, un área `veces` más grande
  function doblaRama(u, veces) {
    const b = BONO_RAMA[u.rama], extra = veces - 1;
    if (!b || extra <= 0) return;
    for (const k in b) {
      if (k === 'vida') { const f = (1 + veces * b.vida) / (1 + b.vida); u.max = Math.round(u.max * f); u.vida = Math.round(u.vida * f); }
      else if (k === 'estalla') u.area = Math.max(u.area, b.estalla * veces);
      else u[k] += b[k] * extra;
    }
  }
  // las reliquias que cambian las cifras de un héroe; cada una mira sus clases
  const RELIQUIA = {
    coraza: m => { m.vida *= 1.25; }, zelote: m => { m.dano *= 1.1; }, botas: m => { m.paso *= 1.35; },
    mortal: m => { m.critico += 0.15; }, reflejo: m => { m.reflejo += 0.1; },
    tenacidad: (m, cl) => { if (cl.includes('luchador')) m.vida *= 1.25; },
    esprint: (m, cl) => { if (cl.includes('asesino')) { m.prisa *= 1.3; m.paso *= 1.3; } },
    espinas: (m, cl) => { if (cl.includes('tanque')) m.reflejo += 0.2; },
    escondite: (m, cl) => { if (cl.includes('sanador')) m.esquiva = 0.3; },
  };
  // lo que suma un objeto de la tienda (v en %; w, la segunda cifra si la tiene), según su stat. Los de `ex` son lo que el héroe hace al
  // pegar, al curar o al recibir (la batalla los lee en batalla-objetos.js). k: { ctx, h } para los que miran la partida o al héroe
  const ex = (clave, div) => (m, v) => { m.ex[clave] = (m.ex[clave] || 0) + v / (div || 100); };
  const vidaYDano = (m, p) => { m.vida *= 1 + p / 100; m.dano *= 1 + p / 100; };
  const OBJETO = {
    vida: (m, v) => { m.vida *= 1 + v / 100; }, dano: (m, v) => { m.dano *= 1 + v / 100; }, prisa: (m, v) => { m.prisa *= 1 + v / 100; },
    critico: (m, v) => { m.critico += v / 100; }, defensa: (m, v) => { m.defensa += v / 100; }, reflejo: (m, v) => { m.reflejo += v / 100; },
    danoCrit: (m, v) => { m.danoCrit += v / 100; }, regenera: (m, v) => { m.regenera += v; }, todo: vidaYDano,
    roba: (m, v) => { m.roba += v; }, esquiva: (m, v) => { m.esquiva += v / 100; }, salpica: (m, v) => { m.salpica += v; },
    tambor: (m, v) => { m.prisa *= 1 + v / 100; m.paso *= 1 + v / 100; }, ojo: (m, v, w) => { m.critico += v / 100; m.danoCrit += w / 100; },
    plomo: (m, v, w, k) => { m.vida *= 1 + v / 100; m.paso *= k.datos.efectosObjetos.plomo; },
    cetro: (m, v, w, k) => { if (k.h.rareza >= 2) vidaYDano(m, v); },
    bandera: (m, v, w, k) => vidaYDano(m, v * (k.ctx.distintas || 0)),
    becario: (m, v, w, k) => { m.dano *= 1 + Math.min(v, (k.ctx.ganadas || 0) * k.datos.efectosObjetos.becario) / 100; },
    primero: ex('primero'), primeroCrit: ex('primeroCrit'), quema: ex('quema'), envenena: ex('envenena'), atonta: ex('atonta'), frena: ex('frena'),
    cadena: ex('cadena', 1), espejo: ex('espejo'), lupa: ex('lupa'), rabia: ex('rabia'), vela: ex('vela'), cura: ex('cura'),
  };
  // los objetos comprados: [{ id, nivel }]; los que piden clase, solo a los héroes que la tienen. Los de `efecto` no tocan las cifras
  function conObjetos(datos, m, cl, k) {
    for (const o of (k.ctx.objetos || [])) {
      const d = datos.objetos[o.id], i = o.nivel - 1;
      if (d && d.stat && (!d.clases || d.clases.some(c => cl.includes(c)))) OBJETO[d.stat](m, d.v[i], d.w ? d.w[i] : 0, k);
    }
  }
  const base = () => ({ vida: 1, dano: 1, prisa: 1, paso: 1, defensa: 0, critico: 0, danoCrit: 0, reflejo: 0, esquiva: 0, salpica: 0, regenera: 0, roba: 0, ex: {} });

  function conEquipo(m, E) {
    if (!E) return;
    m.vida *= 1 + (E.vida || 0) / 100; m.dano *= 1 + (E.ataque || 0) / 100; m.prisa *= 1 + (E.velAtaque || 0) / 100; m.paso *= 1 + (E.velMov || 0) / 100;
    m.defensa += (E.defensa || 0) / 100; m.critico += (E.critico || 0) / 100; m.danoCrit += (E.danoCrit || 0) / 100; m.reflejo += (E.reflejo || 0) / 100;
  }
  function conClases(datos, m, cl, nivel) {
    const v = k => (nivel && nivel[k] ? datos.clases[k].v[nivel[k] - 1] : 0);
    if (cl.includes('luchador')) m.dano *= 1 + v('luchador') / 100;
    if (cl.includes('tirador')) m.prisa *= 1 + v('tirador') / 100;
  }
  // tarea #109: lo que da ser legendario (efectos en batalla-legendarios.js). La cumbre de cada rama que tiene (la suya; un ser, las de
  // sus dos padres), sus habilidades y sus cartas. Un ser es más grande y fuerte; Bastión da reflejo, Gigante vida y escala, Sed robo de vida.
  // Tarea #156: un dios no tiene cumbres ni habilidades (solo su poder divino, `dios`: batalla-dioses.js) y es aún más grande y fuerte
  function grado(datos, h, info) {
    if (h.dios) return { cumbres: [], habilidades: [], escala: datos.dioses.escala, mult: datos.dioses.mult };
    if (h.ser) return { cumbres: info.cumbres, habilidades: info.habilidades, escala: datos.legendarios.ser.escala, mult: datos.legendarios.ser.mult };
    return { cumbres: [h.rama].filter(Boolean), habilidades: info ? [info.habilidad] : [], escala: 1, mult: 1 };
  }
  function conLegendario(datos, h, m) {
    if (!AS.legendario.es(datos, h)) return null;
    const E = datos.legendarios.efectos, gr = grado(datos, h, AS.legendario.datosDe(datos, h));
    let escala = gr.escala;
    m.vida *= gr.mult; m.dano *= gr.mult;
    if (gr.cumbres.includes('tanque')) m.reflejo += E.bastion.reflejo;
    if (h.cartas.includes('gigante')) { m.vida *= E.gigante.vida; escala *= E.gigante.escala; }
    if (h.cartas.includes('sed')) m.roba += E.sed;
    return { legendario: true, serClave: h.ser ? h.ser.clave : null, dios: h.dios || null, cumbres: Object.freeze(gr.cumbres.slice()), habilidades: Object.freeze(gr.habilidades.slice()),
      cartas: Object.freeze(h.cartas.slice()), escala };
  }
  // ctx: { equipo: { vida: 5, ataque: 2… } en %, reliquias: ['zelote'…], objetos: [{ id, nivel }] (los de la tienda), nivel: { tanque: 1… } (las clases activas),
  // ganadas (oleadas ganadas en la partida), distintas (clases distintas en el campo) }
  // lo que solo traen algunos (por reliquias, ramas u objetos de la tienda; `ex`, lo que lee batalla-objetos.js): si no, 0 o vacío
  const extras = m => ({ provoca: !!m.provoca, torbellino: m.torbellino || 0, dobleTiro: m.dobleTiro || 0, curaArea: m.curaArea || 0, maldice: m.maldice || 0,
    ex: Object.freeze({ ...m.ex }) });
  function deHeroe(datos, h, ctx) {
    const d = datos.heroes[h.tipo], cl = d.clases, m = base(), c = ctx || {};
    const sube = 1 + datos.niveles.porNivel * (h.nivel - 1);
    const fuerza = sube * (h.dorado ? 1.25 : 1) * datos.rarezas[h.rareza].mult;
    m.vida *= fuerza; m.dano *= fuerza;
    const g = AS.heroe.herencias(datos, h);
    for (const k in g) { const her = datos.herencias[k]; HERENCIA[her.stat](m, her.v * g[k] / 100); }
    if (h.rama) conRama(m, h.rama);
    conEquipo(m, c.equipo);
    for (const r of (c.reliquias || [])) if (RELIQUIA[r]) RELIQUIA[r](m, cl);
    conObjetos(datos, m, cl, { ctx: c, h, datos });
    conClases(datos, m, cl, c.nivel);
    const leg = conLegendario(datos, h, m);
    return Object.freeze({
      tipo: h.tipo, vida: Math.round(d.vida * m.vida * h.cifras.vida), dano: d.dano * m.dano * h.cifras.dano, cada: d.cada / m.prisa, alcance: d.alcance, vel: d.vel * m.paso,
      area: Math.max(d.area || 0, m.estalla || 0), ataque: d.ataque, salto: !!d.salto, clases: cl, rama: h.rama, improntas: Object.freeze(AS.heroe.improntas(datos, h)), dorado: h.dorado, nivel: h.nivel, rareza: h.rareza,
      defensa: Math.min(0.7, m.defensa), critico: m.critico, danoCrit: m.danoCrit, reflejo: m.reflejo, esquiva: m.esquiva, salpica: m.salpica, regenera: m.regenera, roba: m.roba,
      ...extras(m), ...leg,
    });
  }
  // los stats que entiende un objeto de la tienda (para comprobar los ajustes)
  const STATS = Object.freeze(Object.keys(OBJETO));
  return { deHeroe, doblaRama, STATS };
})();

;
// Fans of Asalto · DOMINIO · El equipo del jugador: el campo (6 huecos: 0-2 el frente de arriba abajo, 3-5 atrás; los que no están
// abiertos no se usan) y el banquillo (los recién llegados que no caben; no pelean). Un sitio es { donde: 'campo' | 'banquillo', i }.
// Es un valor congelado: recibir, mover, cambiar de sitio, absorber o ascender devuelven otro equipo, o un error con nombre.
'use strict';
AS.equipo = (() => {
  const congela = e => Object.freeze({ abiertos: e.abiertos, tope: e.tope, campo: Object.freeze(e.campo.slice()), banquillo: Object.freeze(e.banquillo.slice()) });
  // abiertos: cuántos huecos del campo valen (los primeros del orden ABRE); tope: lo que cabe en el banquillo
  const ABRE = [0, 1, 3, 4, 2, 5];   // el orden en que se abren: con 5, queda cerrado el de atrás abajo
  const abierto = (e, i) => ABRE.indexOf(i) < e.abiertos;

  function vacio(datos, abiertos) {
    const C = datos.campo, n = Math.max(1, Math.min(C.huecos, abiertos || C.abiertos));
    return congela({ abiertos: n, tope: C.banquillo, campo: Array(C.huecos).fill(null), banquillo: [] });
  }
  const leer = (e, s) => (s.donde === 'campo' ? e.campo[s.i] : e.banquillo[s.i]) || null;
  const enCampo = e => e.campo.map((h, i) => (h ? { h, i } : null)).filter(Boolean);
  const todos = e => [...enCampo(e).map(x => ({ h: x.h, sitio: { donde: 'campo', i: x.i } })), ...e.banquillo.map((h, i) => ({ h, sitio: { donde: 'banquillo', i } }))];
  const libres = e => ABRE.slice(0, e.abiertos).filter(i => !e.campo[i]);
  const hayHueco = e => libres(e).length > 0 || e.banquillo.length < e.tope;

  // un héroe nuevo: a un hueco libre de su fila preferida, o a cualquier otro; si no hay, al banquillo
  function recibe(datos, e, h) {
    const fila = datos.heroes[h.tipo].fila === 'atras' ? [3, 4, 5] : [0, 1, 2];
    const l = libres(e), i = l.find(x => fila.includes(x));
    const hueco = i !== undefined ? i : l[0];
    if (hueco !== undefined) { const campo = e.campo.slice(); campo[hueco] = h; return AS.ok(congela({ ...e, campo })); }
    if (e.banquillo.length >= e.tope) return AS.error('sin-sitio');
    return AS.ok(congela({ ...e, banquillo: [...e.banquillo, h] }));
  }
  function quita(e, s) {
    const campo = e.campo.slice(), banquillo = e.banquillo.slice();
    if (s.donde === 'campo') campo[s.i] = null; else banquillo.splice(s.i, 1);
    return { ...e, campo, banquillo };
  }
  // mover a un hueco vacío y abierto del campo, o al banquillo si cabe
  function mueve(e, desde, hasta) {
    const h = leer(e, desde);
    if (!h) return AS.error('nadie-ahi');
    if (hasta.donde === 'campo') {
      if (!abierto(e, hasta.i)) return AS.error('hueco-cerrado');
      if (e.campo[hasta.i]) return AS.error('hueco-ocupado');
      const n = quita(e, desde); n.campo[hasta.i] = h;
      return AS.ok(congela(n));
    }
    if (desde.donde === 'banquillo') return AS.ok(e);
    if (e.banquillo.length >= e.tope) return AS.error('banquillo-lleno');
    const n = quita(e, desde); n.banquillo.push(h);
    return AS.ok(congela(n));
  }
  // dos héroes se cambian el sitio (campo o banquillo); nadie crece ni desaparece
  function cambia(e, a, b) {
    const ha = leer(e, a), hb = leer(e, b);
    if (!ha || !hb) return AS.error('nadie-ahi');
    return AS.ok(pon(pon(e, a, hb), b, ha));
  }
  // el de `hasta` absorbe al de `desde` (que desaparece); si los dos son legendarios de distinto tipo, forman un ser secreto (AS.legendario.une)
  function absorbe(datos, e, desde, hasta) {
    const a = leer(e, desde), b = leer(e, hasta);
    if (!a || !b) return AS.error('nadie-ahi');
    const ser = AS.legendario.une(datos, b, a);
    const r = ser.ok ? ser : AS.heroe.absorbe(datos, b, a);
    if (!r.ok) return r;
    // primero se coloca al que queda y luego se quita al absorbido (si los dos son del banquillo, el índice se corrige)
    const n = { ...e, campo: e.campo.slice(), banquillo: e.banquillo.slice() };
    if (hasta.donde === 'campo') n.campo[hasta.i] = r.valor; else n.banquillo[hasta.i] = r.valor;
    if (desde.donde === 'campo') n.campo[desde.i] = null; else n.banquillo.splice(desde.i, 1);
    return AS.ok({ equipo: congela(n), heroe: r.valor });
  }
  // cambia al héroe de un sitio por otro (el mismo, ya crecido)
  function pon(e, sitio, h) {
    const n = { ...e, campo: e.campo.slice(), banquillo: e.banquillo.slice() };
    if (sitio.donde === 'campo') n.campo[sitio.i] = h; else n.banquillo[sitio.i] = h;
    return congela(n);
  }
  const sitioDe = (e, id) => { const x = todos(e).find(t => t.h.id === id); return x ? x.sitio : null; };
  function asciende(datos, e, sitio, clase) {
    const h = leer(e, sitio);
    if (!h) return AS.error('nadie-ahi');
    const r = AS.heroe.asciende(datos, h, clase);
    if (!r.ok) return r;
    return AS.ok({ equipo: pon(e, sitio, r.valor), heroe: r.valor });
  }
  // los puntos de cada clase con los héroes del campo, y el nivel de cada habilidad de clase (0 = apagada)
  function sinergias(datos, e) {
    const puntos = {}, nivel = {};
    for (const { h } of enCampo(e)) { const p = AS.heroe.puntos(datos, h); for (const k in p) puntos[k] = (puntos[k] || 0) + p[k]; }
    for (const k in datos.clases) nivel[k] = datos.clases[k].umbral.filter(u => (puntos[k] || 0) >= u).length;
    return { puntos, nivel };
  }
  function deJSON(datos, j) {
    const e = vacio(datos, j && j.abiertos);
    const campo = e.campo.slice(), banquillo = [];
    for (let i = 0; i < campo.length; i++) {
      const jh = j && j.campo && j.campo[i];
      if (!jh) continue;
      const r = AS.heroe.deJSON(datos, jh);
      if (!r.ok || !abierto(e, i)) return AS.error('equipo-invalido');
      campo[i] = r.valor;
    }
    for (const jh of ((j && j.banquillo) || []).slice(0, e.tope)) { const r = AS.heroe.deJSON(datos, jh); if (!r.ok) return AS.error('equipo-invalido'); banquillo.push(r.valor); }
    return AS.ok(congela({ ...e, campo, banquillo }));
  }
  // un héroe que llega y no cabe: lo absorbe el de su mismo tipo (o, si no hay, el de más nivel). { equipo, sitio, crecido }
  function funde(datos, eq, h) {
    const lista = todos(eq).sort((a, b) => b.h.nivel - a.h.nivel), destino = lista.find(x => x.h.tipo === h.tipo) || lista[0];
    const crecido = AS.heroe.absorbe(datos, destino.h, h).valor;
    return { equipo: pon(eq, destino.sitio, crecido), sitio: destino.sitio, crecido };
  }
  return { ABRE, vacio, abierto, leer, enCampo, todos, libres, hayHueco, recibe, mueve, cambia, absorbe, pon, funde, sitioDe, asciende, sinergias, deJSON };
})();

;
// Fans of Asalto · DOMINIO · La vista previa de unir dos héroes: qué quedaría si el de `hasta` absorbe al de `desde`, sin cambiar nada.
// Dice cómo es ahora el que se queda y cómo sería después (nivel, vida, daño, rareza, huecos e improntas), qué pasa con la clase del
// que se une (su impronta) y qué clases del campo bajarían al quedar un héroe menos. Las cuentas son las mismas que hace la partida
// al unir de verdad (AS.equipo.absorbe y AS.poder.deHeroe), así que lo que enseña la ventana es lo que luego ocurre. Puro.
'use strict';
AS.union = (() => {
  // cómo se ve un héroe en un equipo dado: sus cifras ya hechas con las clases activas de ese campo
  function foto(datos, equipo, h, ctx) {
    const c = AS.poder.deHeroe(datos, h, { ...ctx, nivel: AS.equipo.sinergias(datos, equipo).nivel });
    return Object.freeze({ nivel: h.nivel, rareza: h.rareza, dorado: h.dorado, vida: c.vida, dano: Math.round(c.dano), huecos: AS.heroe.huecos(datos, h),
      improntas: Object.freeze(AS.heroe.improntas(datos, h)), herencias: Object.freeze(AS.heroe.herencias(datos, h)), puedeAscender: AS.heroe.puedeAscender(datos, h) });
  }
  // qué pasa con la clase del que se une: 'nueva' (se graba en un hueco libre), 'sube' (su efecto crece), 'suma' (una marca más, aún
  // sin efecto nuevo) o 'guardada' (no hay hueco: espera a que se abra otro)
  function impronta(clase, antes, despues) {
    if (!despues.improntas.includes(clase)) return 'guardada';
    if (!antes.improntas.includes(clase)) return 'nueva';
    return (despues.herencias[clase] || 0) > (antes.herencias[clase] || 0) ? 'sube' : 'suma';
  }
  // las clases del campo que perderían nivel con la unión: [{ clase, de, a }]
  function bajan(datos, e0, e1) {
    const a = AS.equipo.sinergias(datos, e0).nivel, b = AS.equipo.sinergias(datos, e1).nivel;
    return Object.keys(a).filter(k => b[k] < a[k]).map(k => ({ clase: k, de: a[k], a: b[k] }));
  }
  // ctx: { equipo: los % del equipo puesto, reliquias: [...], objetos: [...] } (lo mismo que usa la partida al salir a luchar)
  function vista(datos, e, desde, hasta, ctx) {
    const r = AS.equipo.absorbe(datos, e, desde, hasta);
    if (!r.ok) return r;
    const se = AS.equipo.leer(e, desde), queda = AS.equipo.leer(e, hasta), c = ctx || {};
    const antes = foto(datos, e, queda, c), despues = foto(datos, r.valor.equipo, r.valor.heroe, c);
    const clase = AS.heroe.clases(datos, se)[0];
    return AS.ok(Object.freeze({ desde, hasta, seUne: se, queda, antes, despues, clase, impronta: impronta(clase, antes, despues), bajan: Object.freeze(bajan(datos, e, r.valor.equipo)) }));
  }
  return { vista };
})();

;
// Fans of Asalto · DOMINIO · Las oleadas de una zona: de qué tipo es cada una (normal, de élite o la del jefe), qué enemigos trae, con
// cuánta fuerza (según la oleada y la dificultad elegida) y en qué tanda entra cada uno. En el modo sin fin la fuerza sigue subiendo y los jefes vuelven por turnos.
// El campo de batalla mide 540 x 420 (medidas de la batalla, no de la pantalla). Puro: el azar se le pasa.
'use strict';
AS.oleadas = (() => {
  // dónde espera la primera tanda (a la vista, a la derecha) y por dónde entran las siguientes
  const SITIOS = [[400, 120], [470, 180], [520, 110], [420, 250], [495, 300], [395, 360], [460, 395], [525, 240]];

  function tipo(datos, zona, n, sinFin) {
    const P = datos.partida;
    if (sinFin) return n % datos.sinFin.jefeCada === 0 ? 'jefe' : n % P.eliteCada === 0 ? 'elite' : 'normal';
    if (n >= datos.zonas[zona].oleadas) return 'jefe';
    return n % P.eliteCada === 0 ? 'elite' : 'normal';
  }
  // lo que multiplica la dificultad elegida (el modo sin fin va siempre en la primera)
  const dificultad = (datos, dif, sinFin) => (sinFin ? 1 : (datos.dificultades[dif] || datos.dificultades[0]).fuerza);
  function fuerza(datos, zona, n, sinFin, dif) {
    const Z = datos.zonas[zona];
    if (!sinFin) return Z.fuerza(n) * dificultad(datos, dif, sinFin);
    return Z.fuerza(Z.oleadas) * (1 + datos.sinFin.fuerzaPorOleada * n);
  }
  function jefeDe(datos, zona, n, sinFin) {
    if (!sinFin) return datos.zonas[zona].jefe;
    const J = datos.sinFin.jefes;
    return J[(Math.floor(n / datos.sinFin.jefeCada) - 1 + zona) % J.length];
  }
  // qué enemigos de la zona han salido ya a esta altura: uno nuevo cada 2 oleadas
  const conocidos = (Z, n, sinFin) => (sinFin ? Z.enemigos : Z.enemigos.slice(0, 1 + Math.floor((n - 1) / 2)));

  // reparte los tipos: los que corren, como mucho uno de cada cinco
  function reparto(datos, tipos, cuantos, azar) {
    const lista = [], topeCorre = Math.floor(cuantos / 5);
    let corren = 0;
    for (let i = 0; i < cuantos; i++) {
      let t = azar.elige(tipos);
      if (datos.enemigos[t].corre && ++corren > topeCorre) t = tipos[0];
      lista.push(t);
    }
    return lista;
  }
  function coloca(datos, lista, azar) {
    const porTanda = datos.partida.porTanda;
    return lista.map((e, i) => {
      const tanda = Math.floor(i / porTanda), s = SITIOS[(i % porTanda + tanda * 3) % SITIOS.length];
      return { ...e, tanda, x: s[0] + (tanda ? 170 : 0) + Math.round(azar.entre(-10, 10)), y: s[1] + Math.round(azar.entre(-10, 10)) };
    });
  }
  // la oleada n (desde 1) de la zona, en la dificultad dif (0, 1 o 2: multiplica la fuerza de todos, jefe incluido): { n, tipo, fuerza, jefe, enemigos: [{ tipo, fuerza, tanda, x, y, jefe, elite }] }
  function genera(datos, zona, n, azar, sinFin, dif) {
    const Z = datos.zonas[zona], t = tipo(datos, zona, n, sinFin), f = fuerza(datos, zona, n, sinFin, dif);
    const tipos = conocidos(Z, n, sinFin);
    let cuantos = sinFin ? Math.min(18, 8 + Math.floor(n / 3)) : Z.cuantos(n);
    if (t === 'jefe') cuantos = Math.ceil(cuantos / 3);
    if (t === 'elite') cuantos = Math.ceil(cuantos * 0.7);   // en la de élite vienen menos, pero con un campeón
    const lista = reparto(datos, tipos, cuantos, azar).map(tp => ({ tipo: tp, fuerza: f }));
    const jefe = t === 'jefe' ? jefeDe(datos, zona, n, sinFin) : null;
    if (t === 'elite') { const serios = tipos.filter(tp => !datos.enemigos[tp].corre); lista.unshift({ tipo: serios[serios.length - 1], fuerza: f * 2, elite: true }); }
    const enemigos = coloca(datos, lista, azar);
    if (jefe) enemigos.unshift({ tipo: jefe, fuerza: sinFin ? f / Z.fuerza(Z.oleadas) : dificultad(datos, dif, sinFin), jefe: true, tanda: 0, x: 470, y: 250 });
    return { n, tipo: t, fuerza: f, jefe, enemigos };
  }
  return { tipo, fuerza, genera };
})();

;
// Fans of Asalto · DOMINIO · Las cifras del combate: lo que ha hecho cada héroe en la batalla, en cuatro cuentas: el daño hecho a los
// enemigos (`dano`), el daño aguantado (`aguante`: la vida que le quitan y lo que para su escudo), la curación que ha dado (`cura`) y
// los enemigos derrotados (`bajas`). La batalla apunta aquí cada golpe a nombre del héroe que lo da (por su `ref`, el id del héroe en
// la partida) y lleva además el total de la batalla, que se cuenta aparte: si todo está bien apuntado, la suma de los héroes da el
// total. Fuera de la batalla se guardan las del último combate y las de la partida entera. Puro: sin reloj ni azar.
'use strict';
AS.cifras = (() => {
  const CAMPOS = ['dano', 'aguante', 'cura', 'bajas'];
  const fila = tipo => ({ tipo, dano: 0, aguante: 0, cura: 0, bajas: 0 });
  /* ---------- dentro de la batalla ---------- */
  const deBatalla = () => ({ heroes: {}, total: fila('') });
  // un héroe entra en la batalla: sale en las cifras aunque no llegue a hacer nada
  const alta = (C, u) => { if (u.ref) C.heroes[u.ref] = fila(u.tipo); };
  // suma n a la cuenta `campo` de la batalla y, si `u` es un héroe de la batalla, a la suya
  function apunta(B, u, campo, n) {
    if (!(n > 0)) return;
    B.cifras.total[campo] += n;
    const f = u && u.lado === 'heroe' && B.cifras.heroes[u.ref];
    if (f) f[campo] += n;
  }
  /* ---------- fuera: el último combate y la partida entera ---------- */
  const vacio = () => Object.freeze({ ultimo: Object.freeze({}), partida: Object.freeze({}) });
  const copia = f => Object.freeze({ tipo: f.tipo, dano: f.dano, aguante: f.aguante, cura: f.cura, bajas: f.bajas });
  const congela = tabla => { const t = {}; for (const ref in tabla) t[ref] = copia(tabla[ref]); return Object.freeze(t); };
  // al acabar un combate: sus cifras pasan a ser las del último y se suman a las de la partida
  function suma(c, heroes) {
    const partida = {};
    for (const ref in c.partida) partida[ref] = { ...c.partida[ref] };
    for (const ref in heroes) {
      const f = partida[ref] || (partida[ref] = fila(heroes[ref].tipo));
      for (const k of CAMPOS) f[k] += heroes[ref][k];
    }
    return Object.freeze({ ultimo: congela(heroes), partida: congela(partida) });
  }
  const total = (tabla, campo) => Object.values(tabla).reduce((s, f) => s + f[campo], 0);
  // los héroes de una tabla ordenados por una cuenta, de más a menos: [{ ref, tipo, v, parte (de 0 a 1 sobre el mejor) }]
  function lista(tabla, campo) {
    const l = Object.keys(tabla).map(ref => ({ ref, tipo: tabla[ref].tipo, v: tabla[ref][campo] })).sort((a, b) => b.v - a.v);
    const mejor = l.length ? l[0].v : 0;
    return l.map(x => ({ ...x, parte: mejor > 0 ? x.v / mejor : 0 }));
  }
  function tablaGuardada(datos, j) {
    const t = {};
    for (const ref in (j && typeof j === 'object' ? j : {})) {
      const g = j[ref];
      if (!g || !datos.heroes[g.tipo]) continue;
      const f = fila(g.tipo);
      for (const k of CAMPOS) f[k] = Number.isFinite(g[k]) && g[k] > 0 ? g[k] : 0;
      t[ref] = f;
    }
    return congela(t);
  }
  // de la partida guardada: lo que venga roto se queda fuera; sin nada guardado (una partida de antes), vacío
  const deJSON = (datos, j) => (j ? Object.freeze({ ultimo: tablaGuardada(datos, j.ultimo), partida: tablaGuardada(datos, j.partida) }) : vacio());
  return { CAMPOS, deBatalla, alta, apunta, vacio, suma, total, lista, deJSON };
})();

;
// Fans of Asalto · DOMINIO · La batalla de una oleada, automática y en tiempo real. El campo mide 540 x 420 (medidas de la batalla):
// los héroes salen de su hueco (a la izquierda) y los enemigos entran por la derecha, en tandas. Cada uno busca al rival más cercano,
// anda hasta tenerlo a tiro y ataca; los que «corren» van derechos a cruzar la línea de la izquierda, y cruzarla quita una vida.
// Los héroes AGUANTAN en su sitio hasta que el enemigo se acerca (la línea de carga) o pasa un momento: entonces cargan.
// La batalla no dibuja ni suena: apunta lo que pasa en B.eventos (también el aviso de oleada de jefe o de élite, al crearse) y la pantalla lo recoge. El azar se le pasa (B.azar).
// Aquí: crear la batalla y sus unidades, moverlas, elegir objetivo y decidir cuándo acaba. Los golpes están en batalla-golpes.js,
// los jefes en batalla-jefes.js, lo que hacen los legendarios (tarea #109) en batalla-legendarios.js y los dioses (tarea #156) en
// batalla-dioses.js.
'use strict';
AS.batalla = (() => {
  const CAMPO = { w: 540, h: 420, linea: 24, yMin: 72, yMax: 404, carga: 330, espera: 1.0 };
  // los pies de cada hueco del campo: 0-2 el frente, 3-5 atrás
  const HUECOS = [[190, 120], [190, 240], [190, 360], [80, 120], [80, 240], [80, 360]];
  let ID = 0;

  // lo que lleva cada unidad si sus cifras no lo dicen (con || : un 0 o un vacío de las cifras se queda en esto)
  const BASE = () => ({ area: 0, defensa: 0, critico: 0, danoCrit: 0, reflejo: 0, esquiva: 0, salpica: 0, regenera: 0, roba: 0, torbellino: 0, dobleTiro: 0,
    curaArea: 0, maldice: 0, clases: [], escala: 1, nivel: 0, ref: null, rama: null, improntas: [], cumbres: [], habilidades: [], cartas: [], serClave: null, dios: null, ex: {} });
  const MARCAS = ['provoca', 'salto', 'corre', 'jefe', 'elite', 'dorado', 'legendario'];
  // el estado de la unidad en la batalla. Los de los legendarios (batalla-legendarios.js): aturdido, invisible, invul y muralla son
  // segundos que quedan; extra = señuelo o minimapache (no cuenta para perder); leg = lo suyo si es legendario (si no, null).
  // Los de los objetos de la tienda (batalla-objetos.js): quemadura, atontado, freno y si ya ha pegado; ex = lo que traen sus cifras
  const ESTADO = () => ({ cd: 0.4, anim: 'reposo', tAnim: 0, dura: 0.4, golpeYa: false, escudo: 0, veneno: 0, tVeneno: 0, lento: 0, maldito: 0, muerta: false, cruzo: false,
    ob: null, curaA: null, aturdido: 0, invisible: 0, invul: 0, muralla: 0, vence: 0, estandarte: 0, extra: false, leg: null,
    quema: 0, tQuema: 0, atonito: 0, frena: 0, pego: false });
  function unidad(lado, tipo, c, x, y) {
    const u = { id: ++ID, lado, tipo, x, y, max: c.vida, vida: c.vida, dano: c.dano, cada: c.cada, alcance: c.alcance, vel: c.vel, ataque: c.ataque,
      radio: c.jefe ? 40 : c.elite ? 22 : 15, ...ESTADO() };
    const base = BASE();
    for (const k in base) u[k] = c[k] || base[k];
    for (const k of MARCAS) u[k] = !!c[k];
    return u;
  }
  // e.merma: la parte de su vida que le falta al empezar (0 a 1; la del jefe con la Piedra del verdugo: se ve en su barra)
  function enemigo(B, e) {
    const jefe = e.jefe ? B.datos.jefes[e.tipo] : null, d = jefe || B.datos.enemigos[e.tipo];
    const u = unidad('enemigo', e.tipo, { vida: Math.round(d.vida * e.fuerza), dano: d.dano * Math.sqrt(e.fuerza), cada: d.cada, alcance: d.alcance, vel: d.vel, area: d.area,
      ataque: d.ataque, corre: d.corre, jefe: !!jefe, elite: e.elite, escala: e.elite ? 1.5 : 1 }, e.x, e.y);
    u.cd = 0.4 + B.azar() * 0.5;
    if (e.merma > 0) u.vida = Math.max(1, Math.round(u.max * (1 - e.merma)));
    if (jefe) { u.golpes = jefe.golpes.map(g => ({ ...g, t: g.cada * 0.6 })); u.furia = jefe.furia; B.jefe = u; }
    return u;
  }
  // la oleada del jefe o la de élite avisa al empezar, para que la pantalla saque su cartel grande; las normales, no
  function avisaOleada(B, ol) {
    if (ol.tipo === 'jefe' || ol.tipo === 'elite') B.eventos.push({ e: 'oleada', tipo: ol.tipo, jefe: ol.jefe, n: ol.n });
  }
  // cfg: { datos, heroes: [{ hueco, cifras, ref }] (cifras de AS.poder), oleada (AS.oleadas.genera), nivel: clases activas, reliquias,
  // efectos (los de los objetos de la tienda: AS.objetos.efectos), azar }
  function crea(cfg) {
    const B = { datos: cfg.datos, azar: cfg.azar, t: 0, u: [], proy: [], avisos: [], eventos: [], cola: [], fin: null, tFin: 0, cruzados: 0, bajas: 0, oro: 0,
      nivel: cfg.nivel || {}, rel: new Set(cfg.reliquias || []), tHab: {}, jefe: null, oleada: cfg.oleada, tanda: 0, carga: false, cifras: AS.cifras.deBatalla(),
      cosecha: 0, fuegos: [], hayLeg: false, malojo: false, hayDios: false, oroDios: 0 };
    AS.objetosBatalla.prepara(B, cfg.efectos);
    for (const h of cfg.heroes) {
      const p = HUECOS[h.hueco], u = unidad('heroe', h.cifras.tipo, { ...h.cifras, ref: h.ref }, p[0], p[1]);
      u.cd = 0.3 + B.azar() * 0.5;
      AS.objetosBatalla.entra(B, u, h.hueco);
      if (B.rel.has('carton')) u.escudo = Math.round(u.max * 0.2);
      B.u.push(u); AS.cifras.alta(B.cifras, u);
    }
    for (const e of cfg.oleada.enemigos) { if (e.tanda === 0) B.u.push(enemigo(B, e)); else B.cola.push(e); }
    AS.dioses.empieza(B);
    AS.leyendas.empieza(B);
    avisaOleada(B, cfg.oleada);
    return B;
  }

  const vivos = (B, lado) => B.u.filter(u => !u.muerta && u.lado === lado);
  // los héroes que cuentan para ganar o perder (sin señuelos ni minimapaches)
  const cuentan = B => vivos(B, 'heroe').filter(u => !u.extra);
  const rivales = (B, u) => vivos(B, u.lado === 'heroe' ? 'enemigo' : 'heroe');
  const valorClase = (B, k) => (B.nivel[k] ? B.datos.clases[k].v[B.nivel[k] - 1] : 0);
  const dist = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 1.3);
  function masCercano(u, lista) {
    let mejor = null, dm = 1e9;
    for (const r of lista) { const d = dist(u, r); if (d < dm) { dm = d; mejor = r; } }
    return mejor;
  }
  // a quién ataca: el asesino va a por el de más atrás; los enemigos, al guardián que provoca si lo tienen cerca; los tiradores, al que
  // corre hacia la línea; el resto, al más cercano. Los legendarios pueden esconderse (invisible) u obligar a ir a por ellos (muralla)
  function objetivo(B, u) {
    const lista = AS.leyendas.visibles(B, u, rivales(B, u)), forzado = AS.leyendas.forzado(B, u, lista);
    if (forzado) return forzado;
    if (!lista.length) return null;
    if (u.salto) return lista.reduce((a, b) => ((u.lado === 'heroe' ? b.x > a.x : b.x < a.x) ? b : a));
    if (u.lado === 'enemigo') { const g = masCercano(u, lista.filter(r => r.provoca && dist(u, r) < 150)); if (g) return g; }
    // los que disparan de lejos van primero a por los que corren a cruzar la línea, si los tienen a tiro
    if (u.lado === 'heroe' && u.alcance > 100) { const c = masCercano(u, lista.filter(r => r.corre && dist(u, r) < u.alcance * 1.3)); if (c) return c; }
    return masCercano(u, lista);
  }
  function masHerido(B, lado) {
    let mejor = null, pm = 0.98;
    for (const a of vivos(B, lado)) { const p = a.vida / a.max; if (p < pm) { pm = p; mejor = a; } }
    return mejor;
  }

  // un enemigo cruza la línea: quita una vida y se va
  function cruza(B, u) {
    u.muerta = true; u.cruzo = true; u.vida = 0; B.cruzados++;
    B.eventos.push({ e: 'cruza', id: u.id, x: u.x, y: u.y, jefe: u.jefe });
    if (u.jefe) B.fin = 'derrota';
  }
  function anda(u, tx, ty, dt, prisa) {
    const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy) || 0.01, v = u.vel * prisa;
    u.x += dx / d * v * dt; u.y += dy / d * v * dt;
    if (u.anim !== 'andar') { u.anim = 'andar'; u.tAnim = 0; }
  }
  // un enemigo sin nadie a quien pegar (o de los que corren) va derecho a la línea
  function haciaLaLinea(B, u, dt, freno) {
    anda(u, -10, u.y, dt, freno);
    if (u.x <= CAMPO.linea) cruza(B, u);
  }
  // el veneno le quita vida cada segundo mientras dura: devuelve false si lo ha matado
  function envenena(B, u, dt) {
    if (!(u.tVeneno > 0)) return true;
    u.tVeneno -= dt; AS.golpes.quita(B, u, u.veneno * dt, u.venenoDe);
    if (u.vida > 0) return true;
    AS.golpes.muere(B, u, u.venenoDe);
    return false;
  }
  // los estados de cada segundo (los de los objetos: quemadura y atontado, en batalla-objetos.js): devuelve false si no puede actuar
  function estados(B, u, dt) {
    if (!AS.objetosBatalla.estados(B, u, dt) || !envenena(B, u, dt)) return false;
    if (u.lento > 0) u.lento -= dt;
    if (u.maldito > 0) u.maldito -= dt;
    const cura = u.regenera + (u.lado === 'heroe' && B.rel.has('tirita') ? 2 : 0);
    if (cura && u.vida < u.max) AS.golpes.sana(B, u, u.max * cura / 100 * dt, u);
    if (u.aturdido > 0) { u.aturdido -= dt; return false; }   // aturdido: ni anda ni ataca
    return true;
  }
  function eligeObjetivo(B, u) {
    let ob = null;
    if (u.ataque === 'cura') { u.curaA = masHerido(B, u.lado); ob = u.curaA; }
    if (!ob) { u.curaA = null; ob = objetivo(B, u); }
    u.ob = ob;
    return ob;
  }
  const quieto = u => { if (u.anim !== 'reposo') { u.anim = 'reposo'; u.tAnim = 0; } };
  // los héroes cargan cuando un enemigo cruza la línea de carga o cuando ya han esperado bastante
  function miraCarga(B) {
    if (B.carga || (B.t < CAMPO.espera && !vivos(B, 'enemigo').some(e => e.x <= CAMPO.carga))) return;
    B.carga = true; B.eventos.push({ e: 'carga' });
  }
  function atacando(B, u) {
    if (!u.golpeYa && u.tAnim >= u.dura * 0.6) { u.golpeYa = true; AS.golpes.impacto(B, u); }
    if (u.tAnim >= u.dura) { u.anim = 'reposo'; u.tAnim = 0; }
  }
  // lo que frena un enemigo lento: lo de su Flecha de escarcha o, si no, lo del toque helado
  const frenoDe = u => (u.lento > 0 ? 1 - (u.frena || 0.4) : 1);
  // si aún no lo tiene a tiro (su alcance más lo que abultan los dos: a un jefe, grande, se le pega desde más lejos), va hacia él
  // (o, si es un héroe antes de la carga, aguanta): devuelve true si no lo tenía a tiro
  function acercate(B, u, ob, dt, freno) {
    if (Math.hypot(ob.x - u.x, ob.y - u.y) <= u.alcance + u.radio + ob.radio - 30) return false;
    if (u.lado === 'heroe' && !B.carga) quieto(u); else anda(u, ob.x, ob.y, dt, (u.salto ? 2.6 : 1) * freno);
    return true;
  }
  function avanzaUnidad(B, u, dt) {
    u.tAnim += dt;
    if (u.muerta || !estados(B, u, dt) || atontado(u)) return;
    if (u.anim === 'ataque') { atacando(B, u); return; }
    if (parado(u)) return;
    const freno = frenoDe(u) * AS.dioses.freno(B, u);
    u.cd -= dt * freno * AS.leyendas.prisa(B, u) * AS.objetosBatalla.prisa(B, u);
    if (u.corre) { haciaLaLinea(B, u, dt, freno); return; }
    const ob = eligeObjetivo(B, u);
    if (!ob) { if (u.lado === 'enemigo') haciaLaLinea(B, u, dt, freno); else quieto(u); return; }
    if (!acercate(B, u, ob, dt, freno)) aTiro(u);
  }
  // encogido por un golpe que acaba de recibir: ese rato ni anda ni ataca
  const parado = u => u.anim === 'golpe' && u.tAnim < 0.22;
  // atontado (el Martillo de forja): ese rato ni anda ni ataca, y el ataque que ya había empezado se pierde (el aturdido de los
  // legendarios, en estados, solo lo deja en pausa)
  function atontado(u) {
    if (!AS.objetosBatalla.atontado(u)) return false;
    if (u.anim === 'ataque') quieto(u);
    return true;
  }
  // ya lo tiene a tiro: se planta y, si le toca, empieza a atacar
  function aTiro(u) {
    u.salto = false;
    if (u.anim === 'andar') quieto(u);
    if (u.cd <= 0) { u.cd = u.cada; u.anim = 'ataque'; u.tAnim = 0; u.dura = Math.min(0.5, Math.max(0.3, u.cada * 0.5)); u.golpeYa = false; }
  }
  // que no se amontonen, y que nadie se salga del campo
  function separa(B, dt) {
    const v = B.u.filter(u => !u.muerta);
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
      const a = v[i], b = v[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = a.radio + b.radio;
      if (d >= min) continue;
      const p = (min - d) / 2 * Math.min(1, dt * 12), ka = a.jefe ? 0.1 : 1, kb = b.jefe ? 0.1 : 1;
      a.x -= dx / d * p * ka; a.y -= dy / d * p * ka; b.x += dx / d * p * kb; b.y += dy / d * p * kb;
    }
    for (const u of v) { u.y = Math.max(CAMPO.yMin, Math.min(CAMPO.yMax, u.y)); if (u.lado === 'heroe') u.x = Math.max(30, Math.min(CAMPO.w - 20, u.x)); }
  }
  function entraTanda(B) {
    const cada = B.datos.partida.tandaCada, toca = Math.floor(B.t / cada);
    if (!B.cola.length || toca <= B.tanda) return;
    B.tanda++;
    const ahora = B.cola.filter(e => e.tanda <= B.tanda);
    B.cola = B.cola.filter(e => e.tanda > B.tanda);
    for (const e of ahora) B.u.push(enemigo(B, { ...e, x: CAMPO.w + 30 + (e.x - 540) * 0.4 }));
    if (ahora.length) B.eventos.push({ e: 'tanda', n: ahora.length });
  }
  function miraFin(B) {
    if (!B.fin) {
      const quedan = vivos(B, 'enemigo').length + B.cola.length;
      if (!quedan) B.fin = 'victoria';
      else if (!cuentan(B).length || B.t > B.datos.partida.limiteCombate) B.fin = 'derrota';
    }
    if (B.fin) B.eventos.push({ e: 'fin', fin: B.fin });
  }
  function avanza(B, dt) {
    B.t += dt;
    if (B.fin) { B.tFin += dt; for (const u of B.u) u.tAnim += dt; return; }
    entraTanda(B); miraCarga(B);
    for (const u of B.u) avanzaUnidad(B, u, dt);
    AS.golpes.habilidades(B, dt);
    AS.leyendas.avanza(B, dt);
    AS.dioses.avanza(B, dt);
    if (B.jefe) { if (B.jefe.muerta) B.avisos = []; else AS.jefes.avanza(B, B.jefe, dt); }
    separa(B, dt);
    AS.golpes.proyectiles(B, dt);
    miraFin(B);
    if (B.fin) AS.dioses.acaba(B);   // solo una vez: con la batalla acabada, avanza ya no llega aquí
  }
  // lo que deja la batalla al acabar (el oro, con el de más de los dioses: B.oroDios)
  const resultado = B => ({ gano: B.fin === 'victoria', cruzados: B.cruzados, bajas: B.bajas, oro: B.oro + B.oroDios, jefe: !!(B.jefe && B.jefe.muerta && !B.jefe.cruzo), duro: B.t,
    cruzoJefe: !!(B.jefe && B.jefe.cruzo), vivos: cuentan(B).length, cifras: B.cifras.heroes });
  return { CAMPO, HUECOS, crea, avanza, resultado, vivos, rivales, valorClase, masHerido, masCercano, dist, enemigo, unidad };
})();

;
// Fans of Asalto · DOMINIO · Los golpes de la batalla: el daño (con esquiva, los objetos de la tienda (batalla-objetos.js), crítico, defensa, escudo, reflejo, robo de vida, salpicadura
// y las reliquias que lo cambian), las curas, la muerte, el momento del impacto de cada tipo de ataque (cuerpo a cuerpo, flecha, bola
// mágica, bomba o cura), los proyectiles en vuelo y las habilidades de las 7 clases, que saltan cada pocos segundos. Cada vida que se quita o se da pasa por `quita` o `sana`, que la apuntan en las cifras del combate (cifras.js).
// Todo lo que pasa se apunta en B.eventos para que la pantalla lo pinte y lo haga sonar. Los legendarios (tarea #109) se enganchan
// aquí con AS.leyendas (batalla-legendarios.js): al contar el golpe, al repartirlo, después de darlo, al atacar, al revivir y al morir;
// y los dioses (tarea #156) con AS.dioses (batalla-dioses.js): al contar el golpe, después de darlo, al ir a morir y al morir.
// El golpe y la cura dicen quién los da (`de`) para el efecto de su clase (hechizos.js).
'use strict';
AS.golpes = (() => {
  const BT = () => AS.batalla;
  const ev = (B, e) => { B.eventos.push(e); };
  // para que ninguna batalla se eternice: desde el segundo 40 todo pega cada vez más
  const muerteSubita = B => { const m = B.datos.partida.muerteSubita; return B.t > m ? 1 + (B.t - m) / 8 : 1; };

  const CI = () => AS.cifras, OB = () => AS.objetosBatalla;
  // le quita d de vida a `a`, a nombre de `de` (el que pega): es daño hecho si `a` es un enemigo y daño aguantado si es un héroe.
  // Para las cifras solo cuenta la vida que le quedaba
  function quita(B, a, d, de) {
    const real = Math.min(d, Math.max(0, a.vida));
    a.vida -= d;
    if (a.lado === 'enemigo') CI().apunta(B, de, 'dano', real); else CI().apunta(B, a, 'aguante', real);
    if (a.leg) AS.leyendas.bastion(B, a);
  }
  // le sube la vida a `a` (sin pasar de su máximo), a nombre de `de` (el que cura)
  function sana(B, a, cant, de) {
    const real = Math.max(0, Math.min(cant, a.max - a.vida));
    a.vida += real;
    if (a.lado === 'heroe') CI().apunta(B, de, 'cura', real);
  }
  // de = quien lo ha derrotado (para las cifras)
  // (un héroe puede revivir: Segunda vida u Oráculo, o salvarse por un objeto: Contrato o Amuleto). extra = un señuelo o un minimapache.
  // Al caer, los objetos hacen lo suyo (mártir, ira, confeti)
  function muere(B, u, de) {
    if (u.muerta || AS.dioses.aguanta(B, u) || AS.leyendas.revive(B, u) || OB().salva(B, u)) return;
    u.muerta = true; u.vida = 0; u.anim = 'muerte'; u.tAnim = 0;
    if (u.lado === 'enemigo') { B.oro += B.datos.partida.oroPorMuerte; B.bajas++; CI().apunta(B, de, 'bajas', 1); }
    ev(B, { e: 'muere', id: u.id, lado: u.lado, x: u.x, y: u.y, jefe: u.jefe, elite: u.elite, extra: u.extra });
    AS.leyendas.alMorir(B, u, de);
    AS.dioses.alMorir(B, u);
    OB().cae(B, u);
  }
  // de = quien cura (para las cifras)
  function cura(B, a, cant, de) {
    if (!a || a.muerta) return;
    const c = Math.max(1, Math.round(OB().cura(de, cant)));
    OB().sobra(B, a, c, de);
    sana(B, a, c, de);
    ev(B, { e: 'cura', id: a.id, x: a.x, y: a.y, c, de: de ? de.id : null });
  }
  // cuánto quita el golpe antes de la defensa: azar, muerte súbita, objetos (g), crítico, furia y maldición (y lo de los legendarios: L.mult de
  // más o de menos, L.crit = crítico seguro, L.mata = lo mata de golpe)
  function cuenta(B, de, a, dano) {
    const L = AS.leyendas.mods(B, de, a), g = OB().golpe(B, de, a);
    if (L.mata) return { d: Math.ceil(a.vida + a.escudo), crit: true };
    let d = dano * B.azar.entre(0.9, 1.1) * muerteSubita(B) * L.mult * AS.dioses.mult(B, de) * g.k;
    const crit = esCrit(B, de, L, g);
    if (crit) d *= 2 + (de.danoCrit || 0);
    return { d: Math.max(1, Math.round(ajusta(B, de, a, d))), crit };
  }
  // crítico seguro por un legendario (L.crit) o por un objeto (g.crit, la Capa de sombras); si no, según su probabilidad
  const esCrit = (B, de, L, g) => !!(L.crit || g.crit || (de && de.critico && B.azar() < de.critico));
  // lo que cambia el golpe por el que pega y el que recibe: furia (reliquia), maldición y defensa
  function ajusta(B, de, a, d) {
    if (de && de.lado === 'heroe' && B.rel.has('furia') && de.vida < de.max * 0.3) d *= 1.3;
    if (a.maldito > 0) d *= 1.2;
    if (a.defensa) d *= Math.max(0.3, 1 - a.defensa);
    return d;
  }
  // lo que le vuelve o le llega al que pega: reflejo, robo de vida, frenar (toque helado) y maldecir
  function secuelas(B, de, a, d) {
    if (!de || de.muerta) return;
    if (a.reflejo) { quita(B, de, Math.max(1, Math.round(d * a.reflejo)), a); if (de.vida <= 0) { muere(B, de, a); return; } }
    if (de.roba) sana(B, de, d * de.roba / 100, de);
    hiela(B, de, a);
    if (de.maldice) a.maldito = de.maldice;
    OB().secuelas(B, de, a);
  }
  // el toque helado (reliquia): el golpe de un mago a veces frena al que lo recibe
  function hiela(B, de, a) {
    if (de.lado === 'heroe' && B.rel.has('helado') && de.clases.includes('mago') && B.azar() < 0.3) { a.lento = 2; a.frena = Math.max(a.frena || 0, 0.4); }
  }
  // el escudo se come lo que pueda del golpe (cuenta como daño aguantado): devuelve lo que pasa
  function escuda(B, a, d) {
    if (!(a.escudo > 0)) return d;
    const q = Math.min(a.escudo, d);
    a.escudo -= q; CI().apunta(B, a, 'aguante', q);
    return d - q;
  }
  // el que recibe se encoge (menos si ya está atacando, muriendo o es un jefe)
  function encoge(a) { if (a.anim !== 'ataque' && a.anim !== 'muerte' && !a.jefe) { a.anim = 'golpe'; a.tAnim = 0; } }
  function salpica(B, de, a, dano, tipoGolpe) {
    if (!de || !de.salpica) return;
    for (const r of BT().rivales(B, de)) if (r !== a && Math.hypot(r.x - a.x, r.y - a.y) < 60) dana(B, de, r, dano * de.salpica / 100, tipoGolpe, true);
  }
  // el evento del golpe: quién lo recibe, quién lo da (`de`, para el efecto de su clase), cuánto, si fue crítico y si el escudo se comió parte
  const evGolpe = (B, de, a, c, d, tipoGolpe) => ev(B, { e: 'golpe', id: a.id, lado: a.lado, x: a.x, y: a.y, d, crit: c.crit, tipo: tipoGolpe || 'cuerpo', jefe: a.jefe, de: de ? de.id : null, escudo: d < c.d });
  // ¿se libra `a` del golpe? Lo esquiva (su esquiva) o se lo devuelve al que pega (el Espejo de feria, batalla-objetos.js)
  function evita(B, de, a, dano) {
    if (a.esquiva && B.azar() < a.esquiva) { ev(B, { e: 'esquiva', id: a.id, x: a.x, y: a.y }); return true; }
    return OB().espeja(B, de, a, dano);
  }
  // dana: de pega a `a`. tipoGolpe: 'cuerpo', 'flecha', 'magia'… (para el dibujo); eco = es un golpe de rebote (salpicadura, el que
  // atraviesa, un área de habilidad): no vuelve a salpicar ni a atravesar
  function dana(B, de, a, dano, tipoGolpe, eco) {
    if (!a || a.muerta || evita(B, de, a, dano)) return;
    const c = a.invul > 0 ? { d: 0 } : cuenta(B, de, a, dano), d = escuda(B, a, AS.leyendas.reparte(B, a, c.d));
    if (de) de.pego = true;
    if (!d) { ev(B, { e: 'bloqueo', id: a.id, x: a.x, y: a.y }); return; }
    quita(B, a, d, de);
    encoge(a);
    evGolpe(B, de, a, c, d, tipoGolpe);
    secuelas(B, de, a, d);
    if (!eco) { salpica(B, de, a, dano, tipoGolpe); AS.leyendas.trasGolpe(B, de, a, dano, tipoGolpe); AS.dioses.trasGolpe(B, de, a, dano, tipoGolpe); }
    if (a.vida <= 0) muere(B, a, de);
  }
  const enArea = (B, u, x, y, radio) => BT().rivales(B, u).filter(r => Math.hypot(r.x - x, r.y - y) < radio);

  function dispara(B, u, ob, mult, retraso) {
    const t = u.ataque, alto = 34 * u.escala;
    B.proy.push({ x: u.x, y: u.y - alto, x0: u.x + (u.lado === 'heroe' ? 14 : -14), y0: u.y - alto, ob, de: u, tipo: t, dano: u.dano * mult, area: u.area,
      t: -(retraso || 0), dura: t === 'bomba' ? 0.7 : 0.3 + Math.hypot(ob.x - u.x, ob.y - u.y) / 700,
      perfora: t === 'flecha' && u.lado === 'heroe' && B.rel.has('perforar') && u.clases.includes('tirador') });
  }
  // el golpe de un ataque, según su tipo (también lo repite la carta Eco)
  function golpea(B, u, ob) {
    if (u.ataque === 'cuerpo') {
      const radio = Math.max(u.area, u.torbellino);
      if (radio) { for (const r of enArea(B, u, ob.x, ob.y, radio)) dana(B, u, r, u.dano); AS.leyendas.golpeDeArea(B, u, ob.x, ob.y); }
      else dana(B, u, ob, u.dano);
      ev(B, { e: 'ataque', tipo: 'cuerpo', id: u.id, x: ob.x, y: ob.y, radio });
    } else if (u.ataque === 'cura') {
      if (!u.curaA) return;
      cura(B, u.curaA, u.dano * 1.4, u);
      if (u.curaArea) for (const a of BT().vivos(B, u.lado)) if (a !== u.curaA) cura(B, a, u.dano * 1.4 * u.curaArea, u);
      ev(B, { e: 'ataque', tipo: 'cura', id: u.id, x: u.curaA.x, y: u.curaA.y });
    } else {
      dispara(B, u, ob, 1, 0);
      if (u.dobleTiro) dispara(B, u, ob, u.dobleTiro, 0.12);
      ev(B, { e: 'ataque', tipo: u.ataque, id: u.id, x: u.x, y: u.y });
    }
  }
  // el momento del golpe de cada ataque (aquí, una vez por ataque, cuenta el Báculo de rayos: el Eco repite golpea, no el ataque)
  function impacto(B, u) {
    const ob = u.ob; if (!ob) return;
    golpea(B, u, ob);
    OB().ataca(B, u);
    AS.leyendas.alAtacar(B, u, ob);
  }

  function llega(B, p) {
    const ob = p.ob, tx = ob.x, ty = ob.y;
    if (p.tipo === 'dardo') return;
    if (p.area) {
      for (const r of enArea(B, p.de, tx, ty, p.area)) dana(B, p.de, r, p.dano, 'magia');
      ev(B, { e: 'onda', x: tx, y: ty, radio: p.area, tipo: p.tipo });
      AS.leyendas.golpeDeArea(B, p.de, tx, ty);
      return;
    }
    dana(B, p.de, ob, p.dano, p.tipo);
    if (!p.perfora) return;
    const otro = BT().rivales(B, p.de).filter(r => r !== ob).sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))[0];
    if (otro && Math.hypot(otro.x - tx, otro.y - ty) < 80) dana(B, p.de, otro, p.dano * 0.7, 'flecha');
  }
  function proyectiles(B, dt) {
    for (const p of B.proy) {
      p.t += dt; if (p.t < 0) continue;
      const k = Math.min(1, p.t / p.dura), ty = p.ob.y - 34 * p.ob.escala * 0.6;
      p.x = p.x0 + (p.ob.x - p.x0) * k; p.y = p.y0 + (ty - p.y0) * k - (p.tipo === 'bomba' ? Math.sin(k * Math.PI) * 70 : 0);
      if (k >= 1) { p.fin = true; llega(B, p); }
    }
    B.proy = B.proy.filter(p => !p.fin);
  }

  /* ---------- las habilidades de las clases, cada pocos segundos ---------- */
  const HAB = {
    tanque: (B, suyos, v) => { for (const u of suyos) u.escudo = Math.max(u.escudo, Math.round(u.max * v / 100)); },
    asesino: (B, suyos, v, enem) => {
      for (const u of suyos) {
        const r = B.azar.elige(enem), tope = r.jefe ? 0.25 : 1;   // a un jefe el veneno le hace la cuarta parte
        r.veneno = Math.max(r.tVeneno > 0 ? r.veneno : 0, r.max * v / 100 * tope); r.tVeneno = 3; r.venenoDe = u;   // se queda el más fuerte
        B.proy.push({ x: u.x, y: u.y - 30, x0: u.x, y0: u.y - 30, ob: r, de: u, tipo: 'dardo', dano: 0, area: 0, t: 0, dura: 0.3 });
      }
    },
    mago: (B, suyos, v, enem, heroes, fuerza) => {
      for (const u of suyos) {
        let desde = u;
        for (const r of B.azar.baraja(enem).slice(0, 3)) { ev(B, { e: 'rayo', x1: desde.x, y1: desde.y - 40, x2: r.x, y2: r.y - 30 }); dana(B, u, r, u.dano * v / 100 * fuerza, 'magia'); desde = r; }
      }
    },
    sanador: (B, suyos, v, enem, heroes) => { for (let i = 0; i < suyos.length; i++) { const a = BT().masHerido(B, 'heroe') || B.azar.elige(heroes); cura(B, a, a.max * v / 100, suyos[i]); } },
    brujo: (B, suyos, v, enem, heroes, fuerza) => {
      const mas = (B.rel.has('sombra') ? 1.5 : 1) * fuerza;
      for (const u of suyos) for (let i = 0; i < v; i++) {
        const r = B.azar.elige(enem);
        B.proy.push({ x: u.x, y: u.y - 34, x0: u.x, y0: u.y - 34 - i * 6, ob: r, de: u, tipo: 'sombra', dano: u.dano * 0.6 * mas, area: 0, t: -i * 0.08, dura: 0.5 });
      }
    },
  };
  // el hechizo de la clase k; con el Grimorio prohibido, el de magos y brujos sale otra vez más flojo (eco)
  function lanza(B, k, heroes, enem) {
    const suyos = heroes.filter(u => u.clases.includes(k) && !u.muerta), quedan = enem.filter(e => !e.muerta);
    if (!suyos.length || !quedan.length) return;
    HAB[k](B, suyos, BT().valorClase(B, k), quedan, heroes, 1);
    ev(B, { e: 'habilidad', clase: k, ids: suyos.map(u => u.id) });
    const eco = OB().eco(B, k), siguen = enem.filter(e => !e.muerta);
    if (eco && siguen.length) { HAB[k](B, suyos, BT().valorClase(B, k), siguen, heroes, eco); ev(B, { e: 'habilidad', clase: k, ids: suyos.map(u => u.id), eco: true }); }
  }
  function habilidades(B, dt) {
    const heroes = BT().vivos(B, 'heroe'), enem = BT().vivos(B, 'enemigo');
    if (!heroes.length || !enem.length) return;
    for (const k in HAB) {
      if (!B.nivel[k]) continue;
      B.tHab[k] = (B.tHab[k] || 0) + dt * OB().carga(B);
      if (B.tHab[k] < B.datos.clases[k].cada) continue;
      B.tHab[k] = 0;
      lanza(B, k, heroes, enem);
    }
  }
  return { dana, cura, muere, quita, sana, impacto, golpea, dispara, proyectiles, habilidades, enArea };
})();

;
// Fans of Asalto · DOMINIO · Los jefes: además de pegar como cualquiera, cada jefe tiene sus golpes especiales (ajustes: jefes.golpes).
// Cada golpe espera su tiempo, AVISA (un aviso en B.avisos que la pantalla pinta en el suelo: círculo o franja) y, al acabar el aviso,
// cae. Con poca vida el jefe entra en FURIA: pega y anda más rápido. Tipos de golpe: torbellino y maletin (círculo alrededor del jefe
// o sobre un héroe), despido (una franja de lado a lado en la fila de un héroe), mordisco (un golpe enorme a uno) e invoca (trae esbirros).
'use strict';
AS.jefes = (() => {
  const BT = () => AS.batalla;
  // qué aviso pone cada golpe (dónde va a caer)
  const AVISA = {
    torbellino: (B, j, g) => ({ forma: 'circulo', x: j.x, y: j.y, radio: g.radio, sigue: j.id }),
    maletin: (B, j, g, ob) => ({ forma: 'circulo', x: ob.x, y: ob.y, radio: g.radio }),
    despido: (B, j, g, ob) => ({ forma: 'franja', y: ob.y, ancho: g.ancho }),
    mordisco: (B, j, g, ob) => ({ forma: 'circulo', x: ob.x, y: ob.y, radio: 34, sigue: ob.id }),
    invoca: (B, j) => ({ forma: 'circulo', x: j.x - 60, y: j.y, radio: 50 }),
  };
  const dentro = (a, u) => (a.forma === 'franja' ? Math.abs(u.y - a.y) < a.ancho : Math.hypot(u.x - a.x, u.y - a.y) < a.radio);
  // lo que hace cada golpe al caer
  const CAE = {
    area: (B, j, a) => { for (const u of BT().vivos(B, 'heroe')) if (dentro(a, u)) AS.golpes.dana(B, j, u, j.dano * a.g.mult, 'jefe'); },
    invoca: (B, j, a) => {
      const esbirros = BT().vivos(B, 'enemigo').filter(u => !u.jefe).length;
      for (let i = 0; i < a.g.cuantos && esbirros + i < a.g.tope; i++) {
        const u = BT().enemigo(B, { tipo: B.azar.elige(a.g.quien), fuerza: B.oleada.fuerza * 0.7, x: a.x + B.azar.entre(-30, 30), y: a.y + B.azar.entre(-50, 50) });
        B.u.push(u);
      }
    },
  };
  function lanza(B, j, g) {
    const heroes = BT().vivos(B, 'heroe');
    if (!heroes.length) return;
    const ob = B.azar.elige(heroes), a = AVISA[g.tipo](B, j, g, ob);
    B.avisos.push({ ...a, tipo: g.tipo, g, t: 0, dura: g.aviso });
    B.eventos.push({ e: 'aviso', tipo: g.tipo, id: j.id });
  }
  function avisos(B, j, dt) {
    for (const a of B.avisos) {
      a.t += dt;
      if (a.sigue) { const u = B.u.find(x => x.id === a.sigue); if (u && !u.muerta) { a.x = u.x; a.y = u.y; } }
      if (a.t < a.dura) continue;
      a.fin = true;
      (CAE[a.tipo] || CAE.area)(B, j, a);
      B.eventos.push({ e: 'cae', tipo: a.tipo, forma: a.forma, x: a.x, y: a.y, radio: a.radio, ancho: a.ancho });
    }
    B.avisos = B.avisos.filter(a => !a.fin);
  }
  function furia(B, j) {
    if (j.enFuria || j.vida > j.max * j.furia) return;
    j.enFuria = true; j.cada *= 0.7; j.vel *= 1.3;
    for (const g of j.golpes) g.cada *= 0.75;
    B.eventos.push({ e: 'furia', id: j.id });
  }
  function avanza(B, j, dt) {
    furia(B, j);
    for (const g of j.golpes) { g.t += dt; if (g.t >= g.cada) { g.t = 0; lanza(B, j, g); } }
    avisos(B, j, dt);
  }
  return { avanza };
})();

;
// Fans of Asalto · DOMINIO · Lo que hacen en la BATALLA los legendarios y los seres secretos (tarea #109; cifras en
// ajustes-legendarios.js, bloque `efectos`; sus cifras de base, en poder.js): los 7 poderes cumbre (uno por rama), las 16 habilidades
// únicas y las cartas de Despertar que actúan en combate. batalla.js y batalla-golpes.js lo llaman en sus momentos: al empezar
// (empieza), en cada paso (avanza), al elegir objetivo (visibles, forzado), al contar la prisa (prisa), al contar y repartir un golpe
// (mods, reparte), después de darlo (trasGolpe), al perder vida (bastion), al atacar (alAtacar, golpeDeArea) y al morir (revive,
// alMorir). Si no hay ningún legendario en el campo (B.hayLeg falso) nada de esto hace nada ni gasta azar.
// Lo que deja en la batalla: B.cosecha (cuántos enemigos han matado los que llevan la carta Cosecha: la partida lo lee al acabar la
// oleada y da esa esencia), B.fuegos (zonas de fuego en el suelo) y unidades de más del lado de los héroes con `extra: true`
// (señuelos con `senuelo`, minimapaches con `mini`; los dos con `amo` = id del legendario) que no cuentan para perder.
// Eventos que apunta en B.eventos (la pantalla los pinta; todos llevan id, x, y del que lo hace salvo donde se dice):
//   { e: 'cumbre', cual, id, x, y, a? }  cual: tanque|luchador|asesino|tirador|mago|sanador|brujo. Luchador lleva `mas` (su daño
//                                         de más ya sumado); asesino, sanador y brujo, `a` (id del rematado, revivido o nuevo maldito);
//                                         tirador, `a` = lista de ids de los objetivos de más
//   { e: 'habilidad', hab, id, x, y, radio?, a? }  hab: sombra|abanico|salto|muralla|sinaviso|guadana|fortaleza|vidente (sin `clase`:
//                                         no se confunde con el de las habilidades de clase). salto, sinaviso y guadana llevan `a`
//   { e: 'carta', carta, id, x, y, a?, radio? }  carta: eco|segunda|escudo|estandarte|atraviesa|cosecha (escudo: `a` = el protegido)
//   { e: 'revive', id, x, y, por, de }   por: 'segunda'|'oraculo'; de = id de quien le revive
//   { e: 'invulnerable', id, x, y, dura }
//   { e: 'meteorito', id, x, y, radio }   { e: 'cometa', id, x, y, radio }   { e: 'explota', id, x, y, radio }
//   { e: 'bellotas', id, x, y }           { e: 'fuego', id, x, y, radio, dura }   { e: 'embestida', id, x, y, empuje }
//   { e: 'senuelo', id, x, y, amo }       { e: 'minimapache', id, x, y, amo, fin? }  (fin: true cuando se le acaba el tiempo y se va)
'use strict';
AS.leyendas = (() => {
  const BT = () => AS.batalla, G = () => AS.golpes;
  const E = B => B.datos.legendarios.efectos;
  const ev = (B, e) => { B.eventos.push(e); };
  const aqui = (u, mas) => ({ id: u.id, x: u.x, y: u.y, ...mas });
  const lejos = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const tieneCumbre = (u, k) => !!u.leg && u.cumbres.includes(k);
  const tieneHab = (u, k) => !!u.leg && u.habilidades.includes(k);
  const tieneCarta = (u, k) => !!u.leg && u.cartas.includes(k);
  const leyendas = B => BT().vivos(B, 'heroe').filter(u => u.leg);
  const enemigos = B => BT().vivos(B, 'enemigo');
  const media = (lista, k) => lista.reduce((s, u) => s + u[k], 0) / lista.length;

  function aturde(u, t) {
    if (u.muerta) return;
    u.aturdido = Math.max(u.aturdido, t);
    if (u.anim === 'ataque') { u.anim = 'reposo'; u.tAnim = 0; }
  }
  // daña a todos los enemigos de `u` en el círculo (golpe de rebote: no salpica ni atraviesa); devuelve los tocados
  function golpeArea(B, u, x, y, radio, mult, tipo) {
    const tocados = G().enArea(B, u, x, y, radio);
    for (const r of tocados) G().dana(B, u, r, u.dano * mult, tipo, true);
    return tocados;
  }

  /* ---------- al empezar ---------- */
  function senuelos(B, u) {
    const C = E(B).enganos;
    for (let i = 0; i < C.cuantos; i++) {
      const s = BT().unidad('heroe', u.tipo, { vida: Math.max(1, Math.round(u.max * C.vida)), dano: 0, cada: 1e9, alcance: 0, vel: 0, ataque: 'cuerpo', escala: u.escala, ref: u.ref },
        u.x + C.x, u.y + (i % 2 ? C.y : -C.y));
      Object.assign(s, { extra: true, senuelo: true, cd: 1e9, amo: u.id });
      B.u.push(s);
      ev(B, aqui(s, { e: 'senuelo', amo: u.id }));
    }
  }
  function salto(B, u) {
    const lista = enemigos(B);
    if (!lista.length) return;
    const t = lista.reduce((a, b) => (b.max > a.max ? b : a));
    u.x = t.x - (u.radio + t.radio); u.y = t.y;
    aturde(t, E(B).salto.aturde);
    ev(B, aqui(u, { e: 'habilidad', hab: 'salto', a: t.id }));
  }
  function cometa(B, u) {
    const lista = enemigos(B), C = E(B).cometa;
    if (!lista.length) return;
    const x = media(lista, 'x'), y = media(lista, 'y');
    ev(B, { e: 'cometa', id: u.id, x, y, radio: C.radio });
    golpeArea(B, u, x, y, C.radio, C.mult, 'magia');
  }
  function fortaleza(B, u) {
    for (const a of BT().vivos(B, 'heroe')) a.escudo = Math.max(a.escudo, Math.round(a.max * E(B).fortaleza));
    ev(B, aqui(u, { e: 'habilidad', hab: 'fortaleza' }));
  }
  function empuja(B, u) {
    const C = E(B).embestida, tope = BT().CAMPO.w + 30;
    for (const r of enemigos(B)) r.x = Math.min(tope, r.x + C.empuje);
    ev(B, aqui(u, { e: 'embestida', empuje: C.empuje }));
  }
  const INICIO = {
    sombra: (B, u) => { u.invisible = E(B).sombra; ev(B, aqui(u, { e: 'habilidad', hab: 'sombra' })); },
    muralla: (B, u) => { u.muralla = E(B).muralla; ev(B, aqui(u, { e: 'habilidad', hab: 'muralla' })); },
    salto, enganos: senuelos, fortaleza, embestida: empuja, cometa,
  };
  // Estandarte: los aliados cerca hacen más daño (se pone, no se suma: dos estandartes no se acumulan)
  function estandarte(B, u) {
    const C = E(B).estandarte;
    for (const a of BT().vivos(B, 'heroe')) if (lejos(u, a) < C.radio) a.estandarte = C.mas;
    ev(B, aqui(u, { e: 'carta', carta: 'estandarte', radio: C.radio }));
  }
  function prepara(u) {
    const hab = k => u.habilidades.includes(k);
    u.leg = { atq: 0, guerra: 0, t: {}, sombra: hab('sombra'), sinaviso: hab('sinaviso'), bastion: u.cumbres.includes('tanque'),
      oraculo: u.cumbres.includes('sanador'), segunda: u.cartas.includes('segunda') };
  }
  function empieza(B) {
    const leg = BT().vivos(B, 'heroe').filter(u => u.legendario);
    B.hayLeg = leg.length > 0;
    if (!B.hayLeg) return;
    for (const u of leg) prepara(u);
    B.malojo = leg.some(u => u.habilidades.includes('malojo'));
    for (const u of leg) if (u.cartas.includes('estandarte')) estandarte(B, u);
    for (const u of leg) for (const k of u.habilidades) if (INICIO[k]) INICIO[k](B, u);
  }

  /* ---------- en cada paso ---------- */
  function bellotas(B, u) {
    const lista = enemigos(B);
    if (!lista.length) return;
    ev(B, aqui(u, { e: 'bellotas' }));
    for (const r of lista) G().dana(B, u, r, u.dano * E(B).bellotas.mult, 'bellota', true);
  }
  function vidente(B, u) {
    ev(B, aqui(u, { e: 'habilidad', hab: 'vidente' }));
    for (const a of BT().vivos(B, 'heroe')) if (a.vida < a.max) G().cura(B, a, a.max * E(B).vidente.cura, u);
  }
  // las habilidades que saltan cada pocos segundos (su `cada` está en los efectos)
  const PERIODO = { bellotas, embestida: empuja, vidente };
  function periodicas(B, u, dt) {
    for (const k of u.habilidades) {
      if (!PERIODO[k]) continue;
      u.leg.t[k] = (u.leg.t[k] || 0) + dt;
      if (u.leg.t[k] < E(B)[k].cada) continue;
      u.leg.t[k] = 0;
      PERIODO[k](B, u);
    }
  }
  function caduca(B, u) {
    u.muerta = true; u.vida = 0; u.anim = 'muerte'; u.tAnim = 0;
    ev(B, aqui(u, { e: 'minimapache', amo: u.amo, fin: true }));
  }
  const RELOJES = ['invisible', 'invul', 'muralla'];
  function relojes(B, u, dt) {
    for (const k of RELOJES) if (u[k] > 0) u[k] -= dt;
    if (u.vence > 0) { u.vence -= dt; if (u.vence <= 0) caduca(B, u); }
  }
  function fuegos(B, dt) {
    for (const z of B.fuegos) {
      z.t -= dt;
      for (const r of G().enArea(B, z.de, z.x, z.y, z.radio)) { G().quita(B, r, z.dps * dt, z.de); if (r.vida <= 0) G().muere(B, r, z.de); }
    }
    B.fuegos = B.fuegos.filter(z => z.t > 0);
  }
  function avanza(B, dt) {
    if (!B.hayLeg) return;
    for (const u of B.u) if (!u.muerta) relojes(B, u, dt);
    for (const u of leyendas(B)) periodicas(B, u, dt);
    fuegos(B, dt);
  }

  /* ---------- al elegir objetivo y al contar la prisa ---------- */
  // los enemigos no ven a los invisibles (Sombra)
  const visibles = (B, u, lista) => (B.hayLeg && u.lado === 'enemigo' ? lista.filter(r => !(r.invisible > 0)) : lista);
  // mientras dura la Muralla, todos los enemigos van a por él
  const forzado = (B, u, lista) => (B.hayLeg && u.lado === 'enemigo' ? lista.find(r => r.muralla > 0) || null : null);
  // Furia: cuanta menos vida, más deprisa le baja la espera entre ataques
  const prisa = (B, u) => (tieneCarta(u, 'furia') ? 1 + E(B).furia * (1 - Math.max(0, u.vida) / u.max) : 1);

  /* ---------- al pegar ---------- */
  const NADA = Object.freeze({ mult: 1, crit: false, mata: false });
  function mult(B, de, a) {
    let m = 1 + de.estandarte + (de.leg ? de.leg.guerra : 0);
    if (a.jefe && tieneCarta(de, 'matajefes')) m *= 1 + E(B).matajefes;
    if (B.malojo && de.lado === 'enemigo' && de.maldito > 0) m *= 1 - E(B).malojo;
    return m;
  }
  // el primer golpe del combate: crítico seguro con Sombra; con Sin Aviso mata a un enemigo normal (a un jefe o élite, crítico seguro)
  function primerGolpe(B, de, a) {
    const L = de.leg;
    if (!L) return NADA;
    const crit = L.sombra;
    L.sombra = false;
    if (!L.sinaviso) return { crit, mata: false };
    L.sinaviso = false;
    const normal = !a.jefe && !a.elite;
    if (normal) ev(B, aqui(de, { e: 'habilidad', hab: 'sinaviso', a: a.id }));
    return { crit: crit || !normal, mata: normal };
  }
  // lo que cambia un golpe de `de` a `a`: { mult, crit (seguro), mata (de golpe) }
  function mods(B, de, a) {
    if (!B.hayLeg || !de) return NADA;
    const p = primerGolpe(B, de, a);
    return { mult: mult(B, de, a), crit: p.crit, mata: p.mata };
  }
  // Escudo compartido: un aliado con la carta, cerca, se lleva parte del golpe que recibe un héroe; devuelve lo que le queda a `a`
  function reparte(B, a, d) {
    if (!B.hayLeg || a.lado !== 'heroe' || !d) return d;
    const C = E(B).escudo, g = leyendas(B).find(h => h !== a && h.cartas.includes('escudo') && !(h.invul > 0) && lejos(h, a) < C.radio);
    const parte = g ? Math.round(d * C.parte) : 0;
    if (!parte) return d;
    G().quita(B, g, parte, null);
    ev(B, aqui(g, { e: 'carta', carta: 'escudo', a: a.id }));
    if (g.vida <= 0) G().muere(B, g, null);
    return d - parte;
  }
  // Verdugo: el enemigo normal que queda con poca vida tras su golpe, muere
  function verdugo(B, de, a) {
    if (a.vida <= 0 || a.jefe || a.elite || !tieneCumbre(de, 'asesino') || a.vida >= a.max * E(B).verdugo) return;
    G().quita(B, a, a.vida, de);
    ev(B, aqui(de, { e: 'cumbre', cual: 'asesino', a: a.id }));
  }
  // el golpe que atraviesa (carta o Tormenta): también al enemigo más cercano detrás del objetivo (más lejos de los héroes)
  function atraviesa(B, de, a, dano, tipo) {
    const C = E(B).atraviesa;
    const r = BT().masCercano(a, BT().rivales(B, de).filter(o => o !== a && o.x > a.x && lejos(a, o) < C.detras));
    if (!r) return;
    G().dana(B, de, r, dano * C.parte, tipo, true);
    if (tieneCarta(de, 'atraviesa')) ev(B, aqui(r, { e: 'carta', carta: 'atraviesa', de: de.id }));
  }
  // después de un golpe de un legendario (no de rebote) a un enemigo
  function trasGolpe(B, de, a, dano, tipo) {
    if (!B.hayLeg || !de || !de.leg || a.lado === de.lado) return;
    verdugo(B, de, a);
    if (tieneCarta(de, 'atraviesa') || tieneCumbre(de, 'tirador')) atraviesa(B, de, a, dano, tipo);
  }
  // Bastión: al bajar de la mitad de vida, invulnerable unos segundos (una vez por combate)
  function bastion(B, a) {
    const C = E(B).bastion;
    if (!a.leg.bastion || a.vida <= 0 || a.vida >= a.max * C.umbral) return;
    a.leg.bastion = false; a.invul = C.dura;
    ev(B, aqui(a, { e: 'invulnerable', dura: C.dura }));
    ev(B, aqui(a, { e: 'cumbre', cual: 'tanque' }));
  }

  /* ---------- al atacar ---------- */
  // Tormenta: dos objetivos más (los más cercanos al suyo); sus golpes atraviesan (trasGolpe)
  function tormenta(B, u, ob) {
    if (u.ataque === 'cura') return;
    const otros = BT().rivales(B, u).filter(r => r !== ob).sort((a, b) => lejos(a, ob) - lejos(b, ob)).slice(0, E(B).tormenta.extra);
    for (const r of otros) { if (u.ataque === 'cuerpo') G().dana(B, u, r, u.dano); else G().dispara(B, u, r, 1, 0.05); }
    ev(B, aqui(u, { e: 'cumbre', cual: 'tirador', a: otros.map(r => r.id) }));
  }
  // Cataclismo: cada pocos ataques, un meteorito sobre el objetivo que aturde
  function cataclismo(B, u, ob) {
    const C = E(B).cataclismo;
    if (u.leg.atq % C.cada) return;
    ev(B, { e: 'meteorito', id: u.id, x: ob.x, y: ob.y, radio: C.radio });
    ev(B, aqui(u, { e: 'cumbre', cual: 'mago' }));
    for (const r of golpeArea(B, u, ob.x, ob.y, C.radio, C.mult, 'magia')) aturde(r, C.aturde);
  }
  // Abanico: cada pocos ataques, un tajo a todos los enemigos de delante
  function abanico(B, u) {
    const C = E(B).abanico;
    if (u.leg.atq % C.cada) return;
    const delante = BT().rivales(B, u).filter(r => r.x >= u.x && lejos(u, r) < C.radio);
    ev(B, aqui(u, { e: 'habilidad', hab: 'abanico', radio: C.radio }));
    for (const r of delante) G().dana(B, u, r, u.dano, 'cuerpo', true);
  }
  const ATAQUE = { tirador: tormenta, mago: cataclismo, abanico };
  function alAtacar(B, u, ob) {
    if (!u.leg) return;
    u.leg.atq++;
    if (ob.lado !== u.lado) for (const k of [...u.cumbres, ...u.habilidades]) if (ATAQUE[k]) ATAQUE[k](B, u, ob);
    if (u.cartas.includes('eco') && B.azar() < E(B).eco) { ev(B, aqui(u, { e: 'carta', carta: 'eco' })); G().golpea(B, u, ob); }
  }
  // Fuego: sus golpes de área dejan fuego en el suelo
  function golpeDeArea(B, u, x, y) {
    if (!B.hayLeg || !tieneHab(u, 'fuego')) return;
    const C = E(B).fuego;
    B.fuegos.push({ x, y, radio: C.radio, t: C.dura, dps: u.dano * C.dps, de: u });
    ev(B, { e: 'fuego', id: u.id, x, y, radio: C.radio, dura: C.dura });
  }

  /* ---------- al morir ---------- */
  function levanta(B, u, por, de) {
    u.vida = Math.round(u.max * E(B)[por]); u.tVeneno = 0; u.anim = 'reposo'; u.tAnim = 0;
    ev(B, aqui(u, { e: 'revive', por, de: de.id }));
  }
  // Segunda vida (la suya) u Oráculo (el primer aliado que cae): devuelve true si se levanta
  function revive(B, u) {
    if (!B.hayLeg || u.lado !== 'heroe' || u.extra) return false;
    if (u.leg && u.leg.segunda) {
      u.leg.segunda = false; levanta(B, u, 'segunda', u);
      ev(B, aqui(u, { e: 'carta', carta: 'segunda' }));
      return true;
    }
    const o = leyendas(B).find(h => h !== u && h.leg.oraculo);
    if (!o) return false;
    o.leg.oraculo = false; levanta(B, u, 'oraculo', o);
    ev(B, aqui(o, { e: 'cumbre', cual: 'sanador', a: u.id }));
    return true;
  }
  // Señor de la Plaga: la maldición del que muere pasa al enemigo vivo más cercano
  function plaga(B, u) {
    const r = BT().masCercano(u, enemigos(B));
    if (!r) return;
    r.maldito = Math.max(r.maldito, u.maldito);
    ev(B, aqui(u, { e: 'cumbre', cual: 'brujo', a: r.id }));
  }
  // Chatarra: del enemigo que cae sale un minimapache aliado que lucha unos segundos
  function minimapache(B, h, muerto) {
    const C = E(B).chatarra;
    if (B.u.filter(m => m.mini && !m.muerta && m.amo === h.id).length >= C.tope) return;
    const m = BT().unidad('heroe', h.tipo, { vida: Math.max(1, Math.round(h.max * C.parte)), dano: h.dano * C.parte, cada: C.cada, alcance: C.alcance, vel: C.vel,
      ataque: 'cuerpo', escala: C.escala, ref: h.ref }, muerto.x, muerto.y);
    Object.assign(m, { extra: true, mini: true, vence: C.dura, amo: h.id, cd: 0.2 });
    B.u.push(m);
    ev(B, aqui(m, { e: 'minimapache', amo: h.id }));
  }
  // Guadaña: al matar, se pone junto al siguiente enemigo y ataca ya
  function guadana(B, de) {
    const r = BT().masCercano(de, enemigos(B));
    if (!r) return;
    de.x = r.x - (de.radio + r.radio); de.y = r.y; de.cd = 0;
    ev(B, aqui(de, { e: 'habilidad', hab: 'guadana', a: r.id }));
  }
  function delMatador(B, de) {
    if (de.cartas.includes('cosecha')) { B.cosecha++; ev(B, aqui(de, { e: 'carta', carta: 'cosecha' })); }
    if (de.habilidades.includes('guadana') && !de.muerta) guadana(B, de);
  }
  function muereEnemigo(B, u, de) {
    for (const h of leyendas(B).filter(x => x.cumbres.includes('luchador'))) { h.leg.guerra += E(B).guerra; ev(B, aqui(h, { e: 'cumbre', cual: 'luchador', mas: h.leg.guerra })); }
    if (u.maldito > 0 && leyendas(B).some(x => x.cumbres.includes('brujo'))) plaga(B, u);
    for (const h of leyendas(B).filter(x => x.habilidades.includes('chatarra'))) minimapache(B, h, u);
    if (de && de.leg) delMatador(B, de);
  }
  // Juicio: al caer, explota
  function explota(B, u) {
    const C = E(B).juicio;
    ev(B, aqui(u, { e: 'explota', radio: C.radio }));
    golpeArea(B, u, u.x, u.y, C.radio, C.mult, 'magia');
  }
  function alMorir(B, u, de) {
    if (!B.hayLeg) return;
    if (u.lado === 'enemigo') muereEnemigo(B, u, de);
    else if (tieneHab(u, 'juicio')) explota(B, u);
  }

  return { empieza, avanza, visibles, forzado, prisa, mods, reparte, trasGolpe, bastion, alAtacar, golpeDeArea, revive, alMorir, aturde };
})();

;
// Fans of Asalto · DOMINIO · Lo que hacen en la BATALLA los 16 DIOSES (tarea #156; cifras en ajustes-dioses.js, bloque `efecto` de cada
// uno). Un dios es una unidad de los héroes con `dios` = su id (lo pone poder.js); sus poderes valen mientras siga en pie, salvo lo que
// se hace al empezar. batalla.js y batalla-golpes.js lo llaman en sus momentos, junto a los de los legendarios: al empezar (empieza), en
// cada paso (avanza), al andar y atacar los enemigos (freno), al contar un golpe (mult), después de darlo (trasGolpe), al ir a morir
// (aguanta), al morir (alMorir) y al acabar el combate (acaba). La visibilidad y el objetivo forzado reutilizan `invisible` y `muralla`
// de los legendarios (batalla-legendarios.js). Si no hay ningún dios en el campo (B.hayDios falso) nada de esto hace nada ni gasta azar.
// «paga» cambia el ataque del dios a 'moneda' (un proyectil más). Lo que deja en la batalla: B.oroDios (el oro de más de «paga»: la batalla lo suma a su oro en el resultado) y en cada dios, `div`
// (sus relojes y lo que ya ha gastado).
// Eventos que apunta en B.eventos (la pantalla los pinta):
//   { e: 'divino', cual, id, x, y, radio, a? }  cual = id del dios (jefe, nomina, lunes…); id, x, y = el dios; radio = el alcance del
//                                         efecto (0 si es a toda la arena o a uno solo). `a`, la lista de ids tocados cuando importa.
//                                         nomina lleva `todo: true` en la cura entera; dragon, `renace: true` al renacer, y su meteorito
//                                         va con x, y = donde cae; ceo, `aguanta: true` cuando se queda con 1 de vida; actualizando,
//                                         `fin: true` al curar al acabar. Al empezar, uno por dios con `inicio: true`
'use strict';
AS.dioses = (() => {
  const BT = () => AS.batalla, G = () => AS.golpes;
  const EF = (B, id) => B.datos.dioses.lista[id].efecto;
  const ev = (B, e) => { B.eventos.push(e); };
  const divino = (B, u, cual, mas) => ev(B, { e: 'divino', cual, id: u.id, x: u.x, y: u.y, radio: 0, ...mas });
  const heroes = B => BT().vivos(B, 'heroe').filter(u => !u.extra);
  const enemigos = B => BT().vivos(B, 'enemigo');
  const dioses = B => BT().vivos(B, 'heroe').filter(u => u.dios);
  const vivo = (B, id) => dioses(B).find(u => u.dios === id) || null;
  const aturde = (u, t) => AS.leyendas.aturde(u, t);
  const media = (lista, k) => lista.reduce((s, u) => s + u[k], 0) / lista.length;
  const quedan = B => enemigos(B).length + B.cola.length;

  /* ---------- al empezar (cada dios apunta además { e: 'divino', cual, inicio: true }: la pantalla enseña su nombre) ---------- */
  function jefe(B) {
    const C = EF(B, 'jefe');
    for (const a of heroes(B)) { a.dano *= 1 + C.mas; a.max = Math.round(a.max * (1 + C.mas)); a.vida = a.max; }
  }
  const lunes = B => { for (const r of enemigos(B)) aturde(r, EF(B, 'lunes').duerme); };
  // apagón: los enemigos andan, pero no pueden atacar hasta que pase (su espera entre ataques empieza larga)
  const apagon = B => { for (const r of enemigos(B)) r.cd = Math.max(r.cd, EF(B, 'apagon').dura); };
  // cada héroe, +10 % de daño por cada aliado de otra clase principal (la primera de sus dos clases)
  function organigrama(B) {
    const lista = heroes(B), mas = EF(B, 'organigrama').mas;
    for (const a of lista) a.dano *= 1 + mas * lista.filter(o => o !== a && o.clases[0] !== a.clases[0]).length;
  }
  const cafe = B => { for (const a of heroes(B)) a.cada /= 1 + EF(B, 'cafe').prisa; };
  const direccion = B => { for (const a of heroes(B)) AS.poder.doblaRama(a, EF(B, 'direccion').veces); };
  const INICIO = {
    jefe, lunes, apagon, organigrama, cafe, direccion,
    ceo: (B, u) => { u.muralla = 1e9; },
    teletrabajo: (B, u) => { u.invisible = 1e9; },
    // dispara monedas: si su animal cura, en esta batalla dispara en vez de curar (sus monedas son proyectiles: 'moneda')
    paga: (B, u) => { u.ataque = 'moneda'; },
  };
  // va antes que AS.leyendas.empieza: lo que dan los legendarios al empezar (escudos…) ya cuenta con la vida de más de los dioses
  function empieza(B) {
    const lista = dioses(B);
    B.hayDios = lista.length > 0;
    B.oroDios = 0;
    if (!B.hayDios) return;
    for (const u of lista) u.div = { t: {}, curo: false, renacio: false, ultimo: false };
    for (const u of lista) { if (INICIO[u.dios]) INICIO[u.dios](B, u); divino(B, u, u.dios, { inicio: true }); }
  }

  /* ---------- cada pocos segundos ---------- */
  // rayo divino: a todos los enemigos
  function rayo(B, u) {
    const lista = enemigos(B);
    divino(B, u, 'jefe', { a: lista.map(r => r.id) });
    for (const r of lista) G().dana(B, u, r, u.dano * EF(B, 'jefe').mult, 'magia', true);
  }
  // lluvia de luz: cura a los tuyos y quema a los enemigos
  function lluvia(B, u) {
    const C = EF(B, 'nomina');
    divino(B, u, 'nomina');
    for (const a of heroes(B)) if (a.vida < a.max) G().cura(B, a, a.max * C.cura, u);
    for (const r of enemigos(B)) G().dana(B, u, r, u.dano * C.mult, 'magia', true);
  }
  // meteorito enorme en medio de los enemigos
  function meteorito(B, u) {
    const lista = enemigos(B), C = EF(B, 'dragon');
    const x = media(lista, 'x'), y = media(lista, 'y');
    ev(B, { e: 'divino', cual: 'dragon', id: u.id, x, y, radio: C.radio });
    for (const r of G().enArea(B, u, x, y, C.radio)) G().dana(B, u, r, u.dano * C.mult, 'magia', true);
  }
  // el Reorganizador baraja los sitios de los enemigos y los deja confusos
  function baraja(B, u) {
    const lista = enemigos(B), sitios = B.azar.baraja(lista.map(r => ({ x: r.x, y: r.y })));
    lista.forEach((r, i) => { r.x = sitios[i].x; r.y = sitios[i].y; aturde(r, EF(B, 'reorganizador').confunde); });
    divino(B, u, 'reorganizador', { a: lista.map(r => r.id) });
  }
  function reunion(B, u) {
    const lista = enemigos(B);
    for (const r of lista) aturde(r, EF(B, 'reunion').quietos);
    divino(B, u, 'reunion', { a: lista.map(r => r.id) });
  }
  const PERIODO = { jefe: rayo, nomina: lluvia, dragon: meteorito, reorganizador: baraja, reunion };
  function periodico(B, u, dt) {
    const hace = PERIODO[u.dios];
    if (!hace) return;
    u.div.t[u.dios] = (u.div.t[u.dios] || 0) + dt;
    if (u.div.t[u.dios] < EF(B, u.dios).cada) return;
    u.div.t[u.dios] = 0;
    if (enemigos(B).length) hace(B, u);
  }

  /* ---------- lo que vigila en cada paso ---------- */
  // Nómina: la primera vez que un aliado baja del umbral, cura entero al equipo
  function nomina(B, u) {
    if (u.div.curo || !heroes(B).some(a => a.vida < a.max * EF(B, 'nomina').umbral)) return;
    u.div.curo = true;
    for (const a of heroes(B)) if (a.vida < a.max) G().cura(B, a, a.max - a.vida, u);
    divino(B, u, 'nomina', { todo: true });
  }
  // Lunes: los enemigos normales por debajo del umbral, mueren
  function lunesRemata(B, u) {
    const lista = enemigos(B).filter(r => !r.jefe && !r.elite && r.vida < r.max * EF(B, 'lunes').umbral);
    for (const r of lista) { G().quita(B, r, r.vida, u); G().muere(B, r, u); }
    if (lista.length) divino(B, u, 'lunes', { a: lista.map(r => r.id) });
  }
  // Correo de las 23:59: cuando queda un solo enemigo (y nadie más por llegar), un último golpe a todos los que queden (una vez)
  function correo(B, u) {
    const C = EF(B, 'correo'), lista = enemigos(B);
    if (u.div.ultimo || !lista.length || quedan(B) > C.quedan) return;
    u.div.ultimo = true;
    divino(B, u, 'correo', { a: lista.map(r => r.id) });
    for (const r of lista) G().dana(B, u, r, u.dano * C.mult, 'magia', true);
  }
  const VIGILA = { nomina, lunes: lunesRemata, correo };
  function avanza(B, dt) {
    if (!B.hayDios) return;
    for (const u of dioses(B)) {
      periodico(B, u, dt);
      if (VIGILA[u.dios] && !u.muerta) VIGILA[u.dios](B, u);
    }
  }

  /* ---------- al andar, al pegar y al morir ---------- */
  // Actualizando: los enemigos andan y atacan más despacio (multiplica su paso y lo que les baja la espera)
  const freno = (B, u) => (B.hayDios && u.lado === 'enemigo' && vivo(B, 'actualizando') ? 1 - EF(B, 'actualizando').lento : 1);
  // Viernes: con pocos enemigos, los héroes hacen más daño
  function mult(B, de) {
    if (!B.hayDios || !de || de.lado !== 'heroe' || !vivo(B, 'viernes')) return 1;
    const C = EF(B, 'viernes');
    return quedan(B) <= C.quedan ? C.mult : 1;
  }
  // Paga: sus monedas explotan; Teletrabajo: el golpe salta a otros enemigos (los más cercanos al tocado)
  function paga(B, u, a, dano, tipo) {
    const C = EF(B, 'paga');
    for (const r of G().enArea(B, u, a.x, a.y, C.radio)) if (r !== a) G().dana(B, u, r, dano * C.parte, tipo, true);
    ev(B, { e: 'divino', cual: 'paga', id: u.id, x: a.x, y: a.y, radio: C.radio });
  }
  function teletrabajo(B, u, a, dano, tipo) {
    const C = EF(B, 'teletrabajo'), otros = BT().rivales(B, u).filter(r => r !== a).sort((p, q) => BT().dist(a, p) - BT().dist(a, q)).slice(0, C.saltos);
    if (!otros.length) return;
    divino(B, u, 'teletrabajo', { x: a.x, y: a.y, a: otros.map(r => r.id) });
    for (const r of otros) G().dana(B, u, r, dano * C.parte, tipo, true);
  }
  const GOLPE = { paga, teletrabajo };
  function trasGolpe(B, de, a, dano, tipo) {
    if (!B.hayDios || !de || !de.dios || a.lado === de.lado || !GOLPE[de.dios]) return;
    GOLPE[de.dios](B, de, a, dano, tipo);
  }
  // CEO: no muere los primeros segundos (se queda con 1); Dragón: renace una vez con toda su vida. Devuelve true si no muere
  function aguanta(B, u) {
    if (!B.hayDios || !u.dios) return false;
    if (u.dios === 'ceo' && B.t < EF(B, 'ceo').aguanta) { u.vida = 1; divino(B, u, 'ceo', { aguanta: true }); return true; }
    if (u.dios !== 'dragon' || u.div.renacio) return false;
    u.div.renacio = true; u.vida = u.max; u.tVeneno = 0; u.anim = 'reposo'; u.tAnim = 0;
    divino(B, u, 'dragon', { renace: true });
    return true;
  }
  // Paga: cada enemigo que cae da oro de más
  function alMorir(B, u) {
    if (!B.hayDios || u.lado !== 'enemigo') return;
    const d = vivo(B, 'paga');
    if (d) B.oroDios += EF(B, 'paga').oro;
  }
  // Actualizando: al acabar el combate, cura a todo el equipo
  function acaba(B) {
    const d = B.hayDios && vivo(B, 'actualizando');
    if (!d) return;
    for (const a of heroes(B)) if (a.vida < a.max) G().cura(B, a, a.max - a.vida, d);
    divino(B, d, 'actualizando', { fin: true });
  }
  return { empieza, avanza, freno, mult, trasGolpe, aguanta, alMorir, acaba };
})();

;
// Fans of Asalto · DOMINIO · Los objetos de la tienda dentro de la batalla. Dos fuentes: los efectos del equipo entero (B.ef, de
// AS.objetos.efectos: escudo al empezar, vida por filas, carga de hechizos, Reloj, Cuerno, ira, segunda oportunidad, contrato, mártir,
// confeti y eco de hechizos) y lo que cada héroe trae en sus cifras (u.ex, de poder.js: primer golpe, quemar, envenenar, atontar, frenar,
// rayo en cadena, espejo, lupa, rabia, vela y cura). Cada mecánica es una entrada de una tabla; batalla.js y batalla-golpes.js solo
// llaman a estos ganchos. Las cifras fijas están en ASALTO.efectosObjetos. Puro: el azar es B.azar.
'use strict';
AS.objetosBatalla = (() => {
  const K = B => B.datos.efectosObjetos;
  const ef = (B, k) => (B.ef[k] ? B.ef[k].v : 0);
  const exDe = u => u.ex || {};
  const delante = hueco => hueco < 3;

  /* ---------- al crear la batalla ---------- */
  // lo de todo el equipo que se gasta durante el combate
  function prepara(B, efectos) {
    B.ef = efectos || {};
    B.ira = 0; B.contratos = ef(B, 'contrato'); B.segunda = ef(B, 'segunda') > 0;
  }
  // un héroe entra en el campo por su hueco: vida de su fila y el escudo del Pósit
  function entra(B, u, hueco) {
    const fila = ef(B, delante(hueco) ? 'delante' : 'atras');
    if (fila) { u.max = Math.round(u.max * (1 + fila / 100)); u.vida = u.max; }
    const posit = ef(B, 'posit');
    if (posit) u.escudo = Math.max(u.escudo, Math.round(u.max * posit / 100));
  }

  /* ---------- el daño que hace un héroe ---------- */
  // lo que suma cada mecánica al golpe de `de` contra `a` (en tanto por uno)
  const MAS = [
    (B) => (B.t < K(B).cuerno ? ef(B, 'cuerno') / 100 : 0),
    (B) => Math.min(B.ira, B.ef.ira ? B.ef.ira.w : 0) / 100,
    (B, de, a) => (a.elite || a.jefe ? exDe(de).lupa || 0 : 0),
    (B, de) => (de.vida < de.max / 2 ? exDe(de).rabia || 0 : 0),
    (B, de) => (de.pego ? 0 : (exDe(de).primero || 0) + (exDe(de).primeroCrit || 0)),
  ];
  // el multiplicador del golpe y si es crítico seguro (la Capa de sombras en el primer golpe del asesino)
  function golpe(B, de, a) {
    if (!de || de.lado !== 'heroe') return { k: 1, crit: false };
    let k = 1;
    for (const f of MAS) k += f(B, de, a);
    return { k, crit: !de.pego && !!exDe(de).primeroCrit };
  }
  // la prisa de más al cargar el ataque (el Reloj de arena, los primeros segundos)
  const prisa = (B, u) => (u.lado === 'heroe' && B.t < K(B).reloj ? 1 + ef(B, 'reloj') / 100 : 1);

  /* ---------- lo que deja un golpe que entra ---------- */
  const tope = (B, a) => (a.jefe ? K(B).jefe : 1);
  const SECUELA = {
    quema: (B, a, v) => { a.quema = Math.max(a.quema || 0, a.max * v * tope(B, a)); a.tQuema = K(B).quema; },
    envenena: (B, a, v, de) => { a.veneno = Math.max(a.tVeneno > 0 ? a.veneno : 0, a.max * v * tope(B, a)); a.tVeneno = K(B).veneno; a.venenoDe = de; },
    atonta: (B, a, v) => { if (!a.jefe && B.azar() < v) { a.atonito = K(B).atonta; B.eventos.push({ e: 'atonta', id: a.id, x: a.x, y: a.y }); } },
    frena: (B, a, v) => { a.lento = Math.max(a.lento, K(B).frena); a.frena = Math.max(a.frena || 0, v); },
  };
  function secuelas(B, de, a) {
    if (!de || de.lado !== 'heroe' || a.muerta) return;
    const x = exDe(de);
    for (const k in SECUELA) if (x[k]) SECUELA[k](B, a, x[k], de);
  }
  // el Espejo de feria: esquiva el golpe y se lo devuelve al que pega, como daño plano (igual que el reflejo: no es un ataque del
  // héroe, así que ni gasta su primer golpe ni lleva sus efectos). Devuelve si lo ha esquivado
  function espeja(B, de, a, dano) {
    const p = exDe(a).espejo;
    if (!p || !de || de.muerta || B.azar() >= p) return false;
    B.eventos.push({ e: 'esquiva', id: a.id, x: a.x, y: a.y, espejo: true });
    AS.golpes.quita(B, de, Math.max(1, Math.round(dano)), a);
    if (de.vida <= 0) AS.golpes.muere(B, de, a);
    return true;
  }
  // el Báculo de rayos: cada pocos ataques del mago, un rayo salta de enemigo en enemigo. Cuenta ataques (batalla-golpes.js lo llama
  // una vez por ataque, en impacto), no golpes: el golpe que repite la carta Eco no cuenta
  function ataca(B, u) {
    const n = exDe(u).cadena;
    if (!n) return;
    u.ataques = (u.ataques || 0) + 1;
    if (u.ataques % K(B).cadenaCada) return;
    let desde = u;
    for (const r of B.azar.baraja(AS.batalla.rivales(B, u)).slice(0, n)) {
      B.eventos.push({ e: 'rayo', x1: desde.x, y1: desde.y - 40, x2: r.x, y2: r.y - 30 });
      AS.golpes.dana(B, u, r, u.dano * K(B).cadenaDano, 'magia', true);
      desde = r;
    }
  }

  /* ---------- curas ---------- */
  // cuánto más cura un sanador (Incienso de bazar)
  const cura = (de, cant) => cant * (1 + (exDe(de || {}).cura || 0));
  // la Vela de cumpleaños: la cura que sobra se vuelve escudo, hasta su tope; un escudo que ya lo pasaba (el del tanque) no baja
  function sobra(B, a, cant, de) {
    const v = exDe(de || {}).vela, resto = cant - (a.max - a.vida), antes = a.escudo || 0;
    if (!v || resto <= 0) return;
    a.escudo = Math.max(antes, Math.min(Math.round(a.max * v), Math.round(antes + resto)));
  }

  /* ---------- estados por segundo ---------- */
  // la quemadura y el atontado; devuelve si la unidad sigue viva
  function estados(B, u, dt) {
    if (u.atonito > 0) u.atonito -= dt;
    if (u.lento <= 0) u.frena = 0;
    if (!(u.tQuema > 0)) return true;
    u.tQuema -= dt; AS.golpes.quita(B, u, u.quema * dt, null);
    if (u.vida > 0) return true;
    AS.golpes.muere(B, u, null);
    return u.vida > 0;
  }
  const atontado = u => u.atonito > 0;

  /* ---------- caer ---------- */
  // ¿se salva el héroe que iba a caer? El Contrato lo deja con 1 de vida (cada héroe una sola vez, hasta los héroes que dé) y, si no,
  // el Amuleto lo levanta una vez por oleada
  function salva(B, u) {
    if (u.lado !== 'heroe' || u.extra) return false;   // un señuelo o un minimapache de los legendarios no se salva
    if (B.contratos > 0 && !u.contratado) {
      B.contratos--; u.contratado = true; u.vida = 1;
      B.eventos.push({ e: 'salva', id: u.id, x: u.x, y: u.y, como: 'contrato' });
      return true;
    }
    if (!B.segunda) return false;
    B.segunda = false; u.vida = Math.max(1, Math.round(u.max * ef(B, 'segunda') / 100));
    B.eventos.push({ e: 'salva', id: u.id, x: u.x, y: u.y, como: 'segunda' });
    return true;
  }
  const CAE = {
    heroe: (B, u) => {
      const v = u.extra ? 0 : ef(B, 'martir');   // la caída de un señuelo o un minimapache no cuenta
      if (v) for (const a of AS.batalla.vivos(B, 'heroe')) AS.golpes.cura(B, a, a.max * v / 100, null);
    },
    enemigo: (B, u) => {
      if (B.ef.ira) B.ira += B.ef.ira.v;
      const v = ef(B, 'confeti');
      if (!v) return;
      B.eventos.push({ e: 'confeti', x: u.x, y: u.y, radio: K(B).confeti });
      for (const r of AS.batalla.vivos(B, 'enemigo')) if (Math.hypot(r.x - u.x, r.y - u.y) < K(B).confeti) confeti(B, r, v);
    },
  };
  function confeti(B, r, v) {
    AS.golpes.quita(B, r, Math.max(1, Math.round(r.max * v / 100 * tope(B, r))), null);
    if (r.vida <= 0) AS.golpes.muere(B, r, null);
  }
  const cae = (B, u) => CAE[u.lado](B, u);

  /* ---------- hechizos de clase ---------- */
  // la carga de los hechizos (Termo de café) y el eco del Grimorio prohibido para magos y brujos (en tanto por uno, 0 si no hay)
  const carga = B => 1 + ef(B, 'carga') / 100;
  const eco = (B, clase) => (clase === 'mago' || clase === 'brujo' ? ef(B, 'eco') / 100 : 0);

  return { prepara, entra, golpe, prisa, secuelas, espeja, ataca, cura, sobra, estados, atontado, salva, cae, carga, eco };
})();

;
// Fans of Asalto · DOMINIO · Las cuentas sueltas de la partida, sin estado: los pesos de las runas del Altar con las mejoras y las
// reliquias, qué héroe llega con una línea de cada clase y con qué rareza, cuántas vidas cuesta una oleada y qué premios deja. Las usa partida.js.
'use strict';
AS.reglas = (() => {
  // mods de una partida a partir de las mejoras permanentes compradas ({ corazon: 2, bolsa: 1… })
  // y de las rarezas abiertas fuera (rarezas: cuántas hay abiertas por encima de Común, de 0 a 4)
  function mods(datos, mejoras, rarezas) {
    const m = mejoras || {}, n = k => Math.max(0, Math.min((datos.mejoras[k].coste || []).length, m[k] || 0));
    const abiertas = Math.max(0, Math.min(datos.rarezas.length - 1, Math.floor(rarezas) || 0));
    return Object.freeze({ vidas: n('corazon'), abiertos: datos.campo.abiertos + n('hueco'), oro: 3 * n('bolsa'), rarezas: abiertas, runa: n('runa'), empujones: n('palanca'), veterano: n('veterano') });
  }
  // los pesos de las runas: más comodines con la mejora «Runa tallada», el doble con la reliquia «Runa comodín» y un poco más con el
  // objeto «Runa del comodín» (objetos: los de la tienda; sin ellos, como siempre)
  function pesos(datos, m, reliquias, objetos) {
    const p = { ...datos.altar.pesos };
    p.comodin = (p.comodin + (m.runa || 0)) * (reliquias.includes('comodin') ? 2 : 1) * AS.objetos.comodines(datos, objetos);
    return p;
  }
  // el héroe que llega con una línea de esa clase: entre los de la clase, según lo escaso que sea. La línea de comodines trae uno de
  // los muy escasos. Sin clase (el héroe con el que se empieza la partida): uno habitual cualquiera.
  function heroeDe(datos, clase, m, azar) {
    const tabla = {};
    if (!clase) return azar.elige(Object.keys(datos.heroes).filter(t => datos.heroes[t].escasez === 0));
    for (const tipo in datos.heroes) {
      const d = datos.heroes[tipo];
      const vale = clase === AS.altar.COMODIN ? d.escasez === 2 : d.clases.includes(clase);
      if (vale) tabla[tipo] = datos.altar.escasez[d.escasez];
    }
    return azar.pesos(tabla);
  }
  // las cifras propias con las que llega un héroe: vida y daño, cada una a su aire, de 1 % en 1 % dentro del margen
  function cifrasDe(datos, azar) {
    const m = datos.niveles.margen, una = () => 1 + (azar.entero(2 * m + 1) - m) / 100;
    return { vida: una(), dano: una() };
  }
  // la probabilidad de cada rareza con las que hay abiertas: [0.7, 0.2…] (las de candado, 0). Suman 1. La usa también el panel de suerte
  function probRarezas(datos, m) {
    const pesos = datos.rarezas.map((r, i) => (i <= (m.rarezas || 0) ? r.peso : 0)), total = pesos.reduce((a, b) => a + b, 0);
    return pesos.map(p => p / total);
  }
  // la rareza con la que llega un héroe (su número en datos.rarezas). Con todo cerrado, Común sin tirar el dado
  function rarezaDe(datos, m, azar) {
    if (!(m.rarezas > 0)) return 0;
    const tabla = {};
    probRarezas(datos, m).forEach((p, i) => { if (p > 0) tabla[i] = p; });
    return Number(azar.pesos(tabla));
  }
  // los empujones de cada oleada: los del Altar, más o menos los de la máquina elegida, las mejoras y la reliquia
  const empujones = (datos, m, reliquias, maquina) => Math.max(0, datos.altar.empujones + ((datos.maquinas[maquina] || {}).empujones || 0)) + (m.empujones || 0) + (reliquias.includes('palanca') ? 1 : 0);
  const estallidos = (datos, maquina) => (datos.maquinas[maquina] || {}).estallidos || 0;
  // las plumas con la dificultad: las de la oleada y las de los premios (cofre y jefe) se multiplican
  const plumasDe = (datos, dif, n) => Math.round(n * (datos.dificultades[dif] || datos.dificultades[0]).plumas);
  const premiosDe = (datos, dif, lista) => lista.map(p => (p.plumas ? { ...p, plumas: plumasDe(datos, dif, p.plumas) } : p));
  // las vidas que cuesta una oleada. Perder una normal cuesta una vida justa (y se repite); ganarla, una por enemigo que cruza, con un
  // tope. En las de élite y jefe no hay tope (y perderlas acaba la partida)
  function vidasPerdidas(datos, tipo, res) {
    const P = datos.partida, n = res.cruzados + (res.gano ? 0 : P.vidasPorPerder);
    if (tipo === 'normal' && !res.gano) return P.vidasPorPerder;
    return tipo === 'normal' ? Math.min(P.topeVidasOleada, n) : n;
  }
  const entero = (azar, [a, b]) => a + azar.entero(b - a + 1);
  // los premios que deja una oleada GANADA: [{ tipo: 'cofre' | 'reliquia' | 'jefe', … }]
  function premios(datos, oleada, reliquias, azar) {
    const P = datos.partida, lista = [];
    if (oleada.tipo === 'elite') lista.push({ tipo: 'cofre', oro: entero(azar, P.oroCofre), plumas: entero(azar, P.plumasCofre) });
    if (oleada.tipo === 'jefe') lista.push({ tipo: 'jefe', oro: P.oroJefe, plumas: P.plumasJefe, objetos: P.objetosJefe, jefe: oleada.jefe });
    if (oleada.tipo !== 'jefe' && oleada.n % P.reliquiaCada === 0) { const r = tresReliquias(datos, reliquias, azar); if (r.length) lista.push({ tipo: 'reliquia', opciones: r }); }
    return lista;
  }
  const tresReliquias = (datos, reliquias, azar) => azar.baraja(Object.keys(datos.reliquias).filter(k => !reliquias.includes(k))).slice(0, 3);
  // el oro de ganar la oleada (con el de los objetos de la tienda, [{ id, nivel }]: la Hucha rota)
  function oroDeGanar(datos, oleada, reliquias, objetos) {
    const P = datos.partida;
    return P.oroOleada(oleada.n) + (oleada.tipo === 'elite' ? P.oroElite : 0) + (reliquias.includes('hucha') ? 3 : 0) + AS.objetos.oroAlGanar(datos, objetos);
  }
  // lo que cuesta invocar: con la rebaja de la reliquia y la del Bastón del Altar (objetos de la tienda), y gratis con su reliquia
  function coste(datos, tiradas, reliquias, objetos) {
    const rebaja = (reliquias.includes('rebaja') ? 1 : 0) + AS.objetos.rebaja(datos, objetos);
    return AS.altar.coste(datos.altar, tiradas, { rebaja, gratis: reliquias.includes('gratis') });
  }
  // lo que deja ganar la oleada `ol`: { oro, plumas, esencia, premios }. s: { reliquias, objetos (los de la tienda), dif, sinFin }.
  // El azar, en este orden: la esencia de los objetos y después los premios
  function ganancia(datos, ol, s, azar) {
    const oro = oroDeGanar(datos, ol, s.reliquias, s.objetos);
    const plumas = plumasDe(datos, s.dif, s.sinFin ? datos.sinFin.plumasOleada : datos.partida.plumasOleada);
    const esencia = AS.tienda.esenciaDeOleada(datos, ol.n, s.objetos, azar);
    return { oro, plumas, esencia, premios: premiosDe(datos, s.dif, premios(datos, ol, s.reliquias, azar)) };
  }
  // ¿se acaba la partida? Sin vidas, o al perder una oleada de élite o de jefe, 'derrota'; al vencer al jefe (menos en el modo sin
  // fin), 'victoria'; si no, null
  function final(vidas, gano, tipo, sinFin) {
    if (vidas <= 0 || (!gano && tipo !== 'normal')) return 'derrota';
    return gano && tipo === 'jefe' && !sinFin ? 'victoria' : null;
  }
  // el oro de la racha de invocaciones seguidas con línea (la tabla se queda en su último escalón)
  const oroRacha = (datos, racha) => { const R = datos.altar.racha; return R[Math.min(racha, R.length - 1)]; };
  const interes = (reliquias, oro) => (reliquias.includes('interes') ? Math.min(5, Math.floor(oro / 5)) : 0);
  // el héroe que llega del Altar. llegada: { clase (sin clase, el del arranque: Común), nivel, dorado, piedra (sube su rareza) };
  // primero: si es el primero de la partida (le suma la mejora «veterano»); id: lo pone la partida
  function heroeNuevo(datos, m, reliquias, primero, id, llegada, azar) {
    const { clase, dorado, piedra } = llegada;
    let niv = llegada.nivel;
    if (!dorado && primero) niv += m.veterano;
    if (!dorado && reliquias.includes('eco') && azar() < 0.25) niv += 1;
    const tipo = heroeDe(datos, clase, m, azar), base = clase ? rarezaDe(datos, m, azar) : 0;
    const rareza = piedra ? AS.piedras.rareza(datos, m.rarezas, base, piedra) : base;
    return AS.heroe.conCifras(datos, AS.heroe.crea(datos, id, tipo, niv, dorado, rareza).valor, cifrasDe(datos, azar)).valor;
  }
  return { mods, pesos, heroeDe, cifrasDe, heroeNuevo, probRarezas, rarezaDe, empujones, estallidos, plumasDe, premiosDe, vidasPerdidas, premios, tresReliquias, oroDeGanar, ganancia, final, coste, oroRacha, interes };
})();

;
// Fans of Asalto · DOMINIO · Las misiones de la partida: metas cortas que se ven mientras se juega. Cada misión mira un contador de la
// partida (líneas, héroes absorbidos, enemigos derrotados…) y sube por escalones: al llegar a la meta de un escalón se cobra (oro y
// plumas, algo más en cada escalón) y pasa al siguiente. Aquí solo se eligen, se mide por dónde van y se dice cuáles toca cobrar: quien
// guarda los escalones cobrados y paga es la partida (partida.js). Todo puro: el azar se le pasa.
'use strict';
AS.misiones = (() => {
  // las de una partida nueva: al azar, o las de la partida guiada
  function elige(datos, azar, guiada) {
    const M = datos.misiones;
    return (guiada ? M.guia : azar.baraja(Object.keys(M.lista))).slice(0, M.cuantas);
  }
  // las de una partida guardada: las que sigan existiendo y, si faltan (una partida de antes de las misiones), las primeras de la lista
  function valida(datos, ids) {
    const M = datos.misiones, buenas = [...new Set((Array.isArray(ids) ? ids : []).filter(id => M.lista[id]))].slice(0, M.cuantas);
    for (const id of Object.keys(M.lista)) if (buenas.length < M.cuantas && !buenas.includes(id)) buenas.push(id);
    return buenas;
  }
  // el premio del escalón n (0 el primero)
  const premio = (datos, id, n) => ({ oro: datos.misiones.lista[id].oro + n * datos.misiones.porEscalon, plumas: datos.misiones.lista[id].plumas + n * datos.misiones.porEscalon });
  // cómo va una misión: { id, escalon, acabada, va, meta, oro, plumas }. escalones = { id: cuántos se han cobrado }
  function estadoDe(datos, id, escalones, cuenta) {
    const m = datos.misiones.lista[id], n = Math.min(escalones[id] || 0, m.metas.length), acabada = n >= m.metas.length;
    const meta = m.metas[Math.min(n, m.metas.length - 1)];
    return { id, escalon: n, acabada, meta, va: Math.min(meta, cuenta[m.stat] || 0), ...premio(datos, id, Math.min(n, m.metas.length - 1)) };
  }
  const estado = (datos, ids, escalones, cuenta) => ids.map(id => estadoDe(datos, id, escalones, cuenta));
  // la primera que toca cobrar ahora mismo (o null): se cobra de una en una, porque cobrar cambia su escalón
  const porCobrar = (datos, ids, escalones, cuenta) => estado(datos, ids, escalones, cuenta).find(e => !e.acabada && e.va >= e.meta) || null;
  return { elige, valida, premio, estado, porCobrar };
})();

;
// Fans of Asalto · DOMINIO · La tienda de la partida: una oferta de tres objetos que se renueva cada dos oleadas, se paga con esencia
// (nunca con oro) y no vende rarezas ni héroes. Cambiar la oferta cuesta esencia, y cada vez una más hasta la oferta siguiente. Los
// objetos comprados ocupan un hueco (hay 6); comprar otra vez el mismo lo sube de nivel sin gastar hueco; vender devuelve la mitad de
// lo pagado. La tienda es un valor congelado: { oferta: [id o null], cambios, objetos: [{ id, nivel, pagado }] }; comprar, vender o
// cambiar devuelven otra, o un error con nombre. Puro: el azar llega de fuera.
'use strict';
AS.tienda = (() => {
  const congela = t => Object.freeze({ oferta: Object.freeze(t.oferta.slice()), cambios: t.cambios, objetos: Object.freeze(t.objetos.map(o => Object.freeze({ ...o }))) });
  const T = datos => datos.tienda;
  const mio = (t, id) => t.objetos.find(o => o.id === id) || null;
  const EPICO = 2;   // la rareza de los objetos épicos (0 común, 1 raro, 2 épico)
  const alTope = (datos, t, id) => { const o = mio(t, id); return !!o && o.nivel >= T(datos).nivelMax; };

  // tres objetos distintos, por el peso de su rareza; los que ya están al nivel máximo no salen
  function sortea(datos, t, azar) {
    const pesos = {}, oferta = [];
    for (const id in datos.objetos) if (!alTope(datos, t, id)) pesos[id] = T(datos).pesos[datos.objetos[id].rareza];
    while (oferta.length < T(datos).oferta && Object.keys(pesos).length) { const id = azar.pesos(pesos); oferta.push(id); delete pesos[id]; }
    while (oferta.length < T(datos).oferta) oferta.push(null);
    return oferta;
  }
  const nueva = (datos, azar) => ofertaNueva(datos, { oferta: [], cambios: 0, objetos: [] }, azar);
  // la oferta de cada dos oleadas: tres objetos nuevos y el cambio vuelve a su precio de salida
  const ofertaNueva = (datos, t, azar) => congela({ ...t, oferta: sortea(datos, t, azar), cambios: 0 });
  // la oferta nueva con un épico seguro (Piedra del mercader): si no ha salido ninguno, el primer hueco pasa a ser un épico por sorteo
  // (de los que no están al nivel máximo ni ya en la oferta); si no queda ninguno, la oferta se queda como salió
  function ofertaConEpico(datos, t, azar) {
    const nueva = ofertaNueva(datos, t, azar), epico = id => datos.objetos[id].rareza === EPICO;
    if (nueva.oferta.some(id => id && epico(id))) return nueva;
    const quedan = Object.keys(datos.objetos).filter(id => epico(id) && !alTope(datos, t, id) && !nueva.oferta.includes(id));
    if (!quedan.length) return nueva;
    const oferta = nueva.oferta.slice(); oferta[0] = azar.elige(quedan);
    return congela({ ...nueva, oferta });
  }
  // ¿toca oferta nueva al empezar a preparar la oleada n? (la 1, la 3, la 5…)
  const toca = (datos, n) => (n - 1) % T(datos).cada === 0;
  // cuántas oleadas faltan para la oferta siguiente, estando en la n
  const faltan = (datos, n) => T(datos).cada - (n - 1) % T(datos).cada;
  // la esencia que da ganar la oleada n: 1, 3 en las acabadas en 5 y 5 en las acabadas en 0 (y la de la Bolsa del avaro si está entre
  // los objetos comprados, [{ id, nivel }], con el azar que se le pasa)
  function esenciaDeOleada(datos, n, objetos, azar) {
    const E = T(datos).esencia;
    return (n % 10 === 0 ? E.diez : n % 5 === 0 ? E.cinco : E.normal) + AS.objetos.esenciaAlGanar(datos, objetos, azar);
  }
  const precio = (datos, id) => T(datos).precios[datos.objetos[id].rareza];
  const costeCambio = (datos, t) => T(datos).cambio.base + T(datos).cambio.sube * t.cambios;

  function cambia(datos, t, esencia, azar) {
    const coste = costeCambio(datos, t);
    if (esencia < coste) return AS.error('sin-esencia', { coste });
    return AS.ok({ tienda: congela({ ...t, oferta: sortea(datos, t, azar), cambios: t.cambios + 1 }), coste });
  }
  // otra oferta sin pagar (el anuncio): no sube el precio del cambio
  const cambiaGratis = (datos, t, azar) => congela({ ...t, oferta: sortea(datos, t, azar) });
  // compra el objeto i de la oferta: si ya lo tiene, sube de nivel; si no, ocupa un hueco
  function compra(datos, t, i, esencia) {
    const id = t.oferta[i];
    if (!id) return AS.error('nada-ahi');
    const coste = precio(datos, id), tengo = mio(t, id);
    if (tengo && tengo.nivel >= T(datos).nivelMax) return AS.error('nivel-maximo');
    if (!tengo && t.objetos.length >= T(datos).huecos) return AS.error('sin-hueco');
    if (esencia < coste) return AS.error('sin-esencia', { coste });
    const objeto = tengo ? { id, nivel: tengo.nivel + 1, pagado: tengo.pagado + coste } : { id, nivel: 1, pagado: coste };
    const objetos = tengo ? t.objetos.map(o => (o.id === id ? objeto : o)) : [...t.objetos, objeto];
    const oferta = t.oferta.slice(); oferta[i] = null;
    return AS.ok({ tienda: congela({ ...t, oferta, objetos }), coste, objeto });
  }
  const valorVenta = (datos, o) => Math.floor(o.pagado * T(datos).venta);
  function vende(datos, t, id) {
    const o = mio(t, id);
    if (!o) return AS.error('no-lo-tienes');
    return AS.ok({ tienda: congela({ ...t, objetos: t.objetos.filter(x => x.id !== id) }), esencia: valorVenta(datos, o) });
  }
  const objetoGuardado = (M, o) => ({ id: o.id, nivel: Math.max(1, Math.min(M.nivelMax, Math.floor(o.nivel) || 1)), pagado: Math.max(0, Math.floor(o.pagado) || 0) });
  // de la partida guardada: lo que venga roto se queda fuera; sin tienda guardada (una partida de antes), una nueva
  function deJSON(datos, j, azar) {
    if (!j || !Array.isArray(j.oferta) || !Array.isArray(j.objetos)) return nueva(datos, azar);
    const M = T(datos), objetos = [];
    for (const o of j.objetos) {
      const vale = o && datos.objetos[o.id] && !objetos.some(x => x.id === o.id) && objetos.length < M.huecos;
      if (vale) objetos.push(objetoGuardado(M, o));
    }
    const oferta = Array.from({ length: M.oferta }, (_, i) => (datos.objetos[j.oferta[i]] ? j.oferta[i] : null));
    return congela({ oferta, cambios: Math.max(0, Math.floor(j.cambios) || 0), objetos });
  }
  return { nueva, ofertaNueva, ofertaConEpico, toca, faltan, esenciaDeOleada, precio, costeCambio, cambia, cambiaGratis, compra, vende, valorVenta, mio, deJSON };
})();

;
// Fans of Asalto · DOMINIO · Las piedras de destino y sus misiones con plazo. Cada pocas oleadas sale una misión de piedra: pide algo
// (líneas, enemigos, oleadas limpias…) contado desde que sale y da unas oleadas de plazo. Cumplirla a tiempo da su piedra, que va a la
// bolsa; si el plazo pasa, caduca. La Brújula del destino da más plazo y una probabilidad de que la piedra sea de un rango mejor.
// Gastar una piedra es una tirada del Altar aparte (la paga la partida; lo que hace cada piedra está en piedras-efectos.js). Aquí
// también quedan los encargos que algunas piedras dejan para después: invocaciones con línea segura, el épico de la próxima oferta y
// la vida de menos del próximo jefe. El estado es un valor congelado:
// { mision: null o { id, piedra, meta, desde, hasta }, bolsa: [tipo de piedra], suerte, mercader, verdugo }. Puro: el azar llega de fuera.
'use strict';
AS.piedras = (() => {
  const P = datos => datos.piedras;
  const congela = e => Object.freeze({ mision: e.mision ? Object.freeze({ ...e.mision }) : null, bolsa: Object.freeze(e.bolsa.slice()),
    suerte: e.suerte || 0, mercader: !!e.mercader, verdugo: e.verdugo || 0 });
  const vacio = () => congela({ mision: null, bolsa: [] });
  const cabe = (datos, e) => e.bolsa.length < P(datos).bolsa;
  const rango = (datos, piedra) => P(datos).tipos[piedra].rango;
  const extra = (datos, piedra) => P(datos).tipos[piedra].extra || {};
  // ¿sale una misión de piedra al empezar a preparar la oleada n? (la 2, la 5, la 8…, si no hay otra en marcha y cabe otra piedra)
  const toca = (datos, e, n) => !e.mision && cabe(datos, e) && n >= P(datos).primera && (n - P(datos).primera) % P(datos).cada === 0;
  // una piedra por su peso, entre las que cumplan `vale` (todas, si no se dice)
  function sortea(datos, azar, vale) {
    const pesos = {};
    for (const t in P(datos).tipos) if (!vale || vale(t)) pesos[t] = P(datos).tipos[t].peso;
    return azar.pesos(pesos);
  }
  // la piedra mejor (Brújula): una del rango siguiente, por su peso. Las de rango 3 ya son las mejores
  const mejor = (datos, piedra, azar) => (rango(datos, piedra) >= 3 ? piedra : sortea(datos, azar, t => rango(datos, t) === rango(datos, piedra) + 1));
  // la misión nueva: una piedra por su peso y una misión de las que pueden darla; pide según el rango de la piedra, cuenta desde lo que
  // lleve la partida y vale hasta la oleada `hasta`. brujula = AS.objetos.brujula: plazo de más y probabilidad (0 a 1) de piedra mejor
  function propone(datos, e, n, cuenta, azar, brujula) {
    const B = brujula || { plazo: 0, mejor: 0 }, sale = sortea(datos, azar);
    const id = azar.elige(Object.keys(P(datos).misiones).filter(k => P(datos).misiones[k].piedras.includes(sale))), m = P(datos).misiones[id];
    const piedra = B.mejor > 0 && azar() < B.mejor ? mejor(datos, sale, azar) : sale;
    const hasta = n + P(datos).tipos[sale].plazo - 1 + B.plazo;
    return congela({ ...e, mision: { id, piedra, meta: m.meta[rango(datos, sale)], desde: cuenta[m.stat] || 0, hasta } });
  }
  // por dónde va la misión estando en la oleada n: { id, piedra, va, meta, quedan (oleadas, contando esta) }, o null si no hay
  function progreso(datos, e, n, cuenta) {
    const m = e.mision;
    if (!m) return null;
    const va = Math.max(0, (cuenta[P(datos).misiones[m.id].stat] || 0) - m.desde);
    return { id: m.id, piedra: m.piedra, va: Math.min(m.meta, va), meta: m.meta, quedan: Math.max(0, m.hasta - n + 1) };
  }
  // mira la misión: cumplida (su piedra a la bolsa), caducada (la oleada n ya pasa de su plazo) o sigue. Devuelve { estado, evento }
  function revisa(datos, e, n, cuenta) {
    const v = progreso(datos, e, n, cuenta);
    if (!v) return { estado: e, evento: null };
    if (v.va >= v.meta) return { estado: congela({ ...e, mision: null, bolsa: [...e.bolsa, v.piedra] }), evento: { tipo: 'piedra', id: v.id, piedra: v.piedra } };
    if (n > e.mision.hasta) return { estado: congela({ ...e, mision: null }), evento: { tipo: 'piedra-caducada', id: v.id, piedra: v.piedra } };
    return { estado: e, evento: null };
  }
  // gasta la piedra i de la bolsa y apunta los encargos que deja para después (suerte, mercader, verdugo)
  function gasta(datos, e, i) {
    const piedra = e.bolsa[i];
    if (!piedra) return AS.error('sin-piedra');
    const x = extra(datos, piedra);
    const estado = congela({ ...e, bolsa: e.bolsa.filter((_, k) => k !== i), suerte: e.suerte + (x.suerte || 0), mercader: e.mercader || !!x.mercader,
      verdugo: Math.max(e.verdugo, x.verdugo || 0) });
    return AS.ok({ estado, piedra });
  }
  // los encargos se gastan al usarse: cada uno devuelve { estado, ... } con lo que toca ahora
  const usaSuerte = e => (e.suerte > 0 ? { estado: congela({ ...e, suerte: e.suerte - 1 }), segura: true } : { estado: e, segura: false });
  const usaMercader = e => (e.mercader ? { estado: congela({ ...e, mercader: false }), epico: true } : { estado: e, epico: false });
  const usaVerdugo = e => (e.verdugo > 0 ? { estado: congela({ ...e, verdugo: 0 }), merma: e.verdugo / 100 } : { estado: e, merma: 0 });
  // la rareza con la piedra: sube sus niveles, con el tope de las rarezas abiertas (abiertas = cuántas hay por encima de Común); la que
  // trae rareza mínima (la del comodín) la da aunque no esté abierta
  const rareza = (datos, abiertas, base, piedra) => Math.max(extra(datos, piedra).rareza || 0, base, Math.min(abiertas || 0, base + P(datos).tipos[piedra].sube));
  const entero = (v, min) => (Number.isFinite(v) && v >= min ? Math.floor(v) : null);
  function misionGuardada(datos, m) {
    if (!m || !P(datos).misiones[m.id] || !P(datos).tipos[m.piedra]) return null;
    const desde = entero(m.desde, 0), hasta = entero(m.hasta, 1), meta = entero(m.meta, 1) || P(datos).misiones[m.id].meta[rango(datos, m.piedra)];
    return desde === null || hasta === null ? null : { id: m.id, piedra: m.piedra, meta, desde, hasta };
  }
  // de la partida guardada: lo que venga roto se queda fuera; sin nada guardado (una partida de antes), sin misión y con la bolsa vacía.
  // Las de la 0.4.0 no traen encargos: empiezan sin ninguno
  function deJSON(datos, j) {
    if (!j || !Array.isArray(j.bolsa)) return vacio();
    return congela({ mision: misionGuardada(datos, j.mision), bolsa: j.bolsa.filter(t => P(datos).tipos[t]).slice(0, P(datos).bolsa),
      suerte: entero(j.suerte, 0) || 0, mercader: j.mercader === true, verdugo: Math.min(100, entero(j.verdugo, 0) || 0) });
  }
  return { vacio, toca, propone, mejor, progreso, revisa, gasta, usaSuerte, usaMercader, usaVerdugo, rareza, extra, deJSON };
})();

;
// Fans of Asalto · DOMINIO · Lo que hace la tirada de cada piedra de destino (ajustes-piedras.js, `extra`): todas son una tirada gratis
// con línea segura y algunas traen además lo suyo. Aquí: las runas de la tirada (la de la clase pone una fila de la clase elegida y la
// del comodín, una de comodines; tira: gastarla y sacar sus runas), lo que da al usarla (oro, esencia, vidas), cómo llega el héroe (nivel mínimo e improntas de una clase
// al azar), si llega su gemelo y la vida de menos del próximo jefe. Los encargos para después (suerte, mercader, verdugo) los guarda
// piedras.js. Puro: el azar llega de fuera; quien aplica todo es la partida.
'use strict';
AS.piedrasEfectos = (() => {
  const X = (datos, piedra) => AS.piedras.extra(datos, piedra);
  // ¿hay que elegir la clase antes de tirar? (Piedra de la clase)
  const pideClase = (datos, piedra) => !!X(datos, piedra).elige;
  // las runas de la tirada de piedra. eleccion: { clase } (solo para la que la pide). Devuelve AS.ok(columnas) o AS.error('elige-clase')
  function columnas(datos, piedra, pesos, eleccion, azar) {
    const x = X(datos, piedra);
    if (x.elige) {
      const clase = eleccion && eleccion.clase;
      return datos.clases[clase] ? AS.ok(AS.altar.conFila(AS.altar.tira(pesos, azar), azar.entero(3), clase)) : AS.error('elige-clase');
    }
    if (x.comodin) return AS.ok(AS.altar.conFila(AS.altar.tira(pesos, azar), azar.entero(3), AS.altar.COMODIN));
    return AS.ok(AS.altar.conLinea(AS.altar.tira(pesos, azar), pesos, azar));
  }
  // lo que da al usarla: { oro, esencia, vidas }
  function premio(datos, piedra) {
    const x = X(datos, piedra);
    return { oro: x.oro || 0, esencia: x.esencia || 0, vidas: x.vidas || 0 };
  }
  // el héroe que llega con la piedra: con su nivel mínimo y, si la piedra las trae, improntas de una clase al azar
  function heroe(datos, h, piedra, azar) {
    const x = X(datos, piedra), marcas = x.marcas ? { [azar.elige(Object.keys(datos.clases))]: x.marcas } : {};
    return AS.heroe.mejora(datos, h, { nivel: x.nivel || 0, marcas }).valor;
  }
  const gemela = (datos, piedra) => !!X(datos, piedra).gemela;
  // la tirada de la piedra i de la bolsa: AS.ok({ estado (la bolsa sin ella), piedra, columnas, premio }) o el error (sin piedra,
  // elige-clase). pesos: los de las runas del Altar; eleccion: { clase } para la que la pide
  function tira(datos, estado, i, pesos, eleccion, azar) {
    const r = AS.piedras.gasta(datos, estado, i);
    if (!r.ok) return r;
    const { piedra } = r.valor, cols = columnas(datos, piedra, pesos, eleccion, azar);
    return cols.ok ? AS.ok({ estado: r.valor.estado, piedra, columnas: cols.valor, premio: premio(datos, piedra) }) : cols;
  }
  // la oleada con el jefe mermado (Piedra del verdugo): sus enemigos jefe llevan `merma` (0 a 1), la vida de menos con la que empiezan
  const conMerma = (oleada, merma) => ({ ...oleada, enemigos: oleada.enemigos.map(e => (e.jefe ? { ...e, merma } : e)) });
  // la oleada con la que se sale a luchar: si trae jefe y hay verdugo pendiente, el jefe mermado y el encargo gastado. { estado, oleada }
  function aLuchar(estado, oleada) {
    if (!oleada.enemigos.some(e => e.jefe)) return { estado, oleada };
    const v = AS.piedras.usaVerdugo(estado);
    return { estado: v.estado, oleada: v.merma > 0 ? conMerma(oleada, v.merma) : oleada };
  }
  // la oferta nueva de la tienda: con el épico seguro si hay mercader pendiente (y el encargo gastado). { estado, tienda }
  function oferta(datos, estado, tienda, azar) {
    const m = AS.piedras.usaMercader(estado);
    return { estado: m.estado, tienda: (m.epico ? AS.tienda.ofertaConEpico : AS.tienda.ofertaNueva)(datos, tienda, azar) };
  }
  return { pideClase, columnas, premio, heroe, gemela, tira, conMerma, aLuchar, oferta };
})();

;
// Fans of Asalto · DOMINIO · Las cuentas del panel de probabilidades: qué sale en el Altar y con qué suerte, sacadas de los MISMOS
// pesos que usa la tirada (reglas.pesos, con las mejoras, las reliquias y los objetos de la tienda puestos): cada runa, la línea por
// invocación (exacta, sin simular), la red contra la mala suerte, las tiradas seguras de la Piedra de la suerte, las rarezas (las de
// candado, a 0), las piedras de destino y la máquina elegida. Sin estado ni azar: solo cuentas. Lo enseña adaptadores/ventanas-suerte.js.
'use strict';
AS.suerte = (() => {
  // lo que pesa cada runa sobre el total: [{ runa, p }] en el orden de los datos. Suman 1
  function runas(pesos) {
    const total = Object.values(pesos).reduce((a, b) => a + b, 0);
    return Object.keys(pesos).map(runa => ({ runa, p: pesos[runa] / total }));
  }
  // ¿tres runas (sus números) hacen línea? w = el número del comodín, que vale por cualquiera
  const hace = (w, a, b, c) => { const f = a !== w ? a : b !== w ? b : c; return (a === w || a === f) && (b === w || b === f) && (c === w || c === f); };
  // las runas de la tercera columna que harían línea con las dos primeras en esa fila (o diagonal), como máscara de bits
  function prohibidas(w, n, x, y) {
    let m = 0;
    for (let r = 0; r < n; r++) if (hace(w, x, y, r)) m |= 1 << r;
    return m;
  }
  // la probabilidad de que la tercera columna NO haga línea: ni sus runas en las celdas prohibidas ni ella sola en columna
  function sinLineaTercera(w, p, m0, m1, m2) {
    let s = 0;
    for (let a = 0; a < p.length; a++) if (!(m0 >> a & 1)) for (let b = 0; b < p.length; b++) if (!(m1 >> b & 1))
      for (let c = 0; c < p.length; c++) if (!(m2 >> c & 1) && !hace(w, a, b, c)) s += p[a] * p[b] * p[c];
    return s;
  }
  // la probabilidad de que una tirada traiga al menos una línea, exacta: se recorren las dos primeras columnas y, para la tercera, se
  // suma lo que no hace línea (guardando la cuenta de cada caso de celdas prohibidas, que se repiten mucho)
  function linea(pesos) {
    const lista = runas(pesos), p = lista.map(x => x.p), n = p.length, w = lista.findIndex(x => x.runa === AS.altar.COMODIN), memo = new Map(), K = 2 ** n;
    let nada = 0;
    // la primera columna (a0, a1, a2) sin línea, y luego la segunda (b0, b1, b2) sin línea
    for (let a0 = 0; a0 < n; a0++) for (let a1 = 0; a1 < n; a1++) for (let a2 = 0; a2 < n; a2++) {
      if (hace(w, a0, a1, a2)) continue;
      const pa = p[a0] * p[a1] * p[a2];
      for (let b0 = 0; b0 < n; b0++) for (let b1 = 0; b1 < n; b1++) for (let b2 = 0; b2 < n; b2++) {
        if (hace(w, b0, b1, b2)) continue;
        const m0 = prohibidas(w, n, a0, b0) | prohibidas(w, n, a2, b1), m1 = prohibidas(w, n, a1, b1), m2 = prohibidas(w, n, a2, b2) | prohibidas(w, n, a0, b1);
        const clave = (m0 * K + m1) * K + m2;
        if (!memo.has(clave)) memo.set(clave, sinLineaTercera(w, p, m0, m1, m2));
        nada += pa * p[b0] * p[b1] * p[b2] * memo.get(clave);
      }
    }
    return 1 - nada;
  }
  // la línea de la próxima invocación con la red contra la mala suerte: la base más lo que arregla la red de las que fallan
  const conRed = (base, red, fallos) => base + (1 - base) * AS.altar.probRed(red, fallos);
  // las rarezas: [{ id, nombre, p, candado }]; las de candado van a 0. Suman 1
  const rarezas = (datos, m) => AS.reglas.probRarezas(datos, m).map((p, i) => ({ id: datos.rarezas[i].id, nombre: datos.rarezas[i].nombre, p, candado: i > (m.rarezas || 0) }));
  // las piedras de destino: lo a menudo que toca cada una, su rango, cuánto sube, hasta qué rareza llega con las abiertas, la rareza que
  // da segura aunque no esté abierta (minima: la del comodín, Épico; 0 las demás) y lo que trae además (txt con las cifras de extra; las
  // 3 de siempre no traen nada)
  function piedras(datos, m) {
    const T = datos.piedras.tipos, total = Object.values(T).reduce((a, t) => a + t.peso, 0);
    return Object.keys(T).map(tipo => ({ tipo, nombre: T[tipo].nombre, rango: T[tipo].rango, sube: T[tipo].sube, p: T[tipo].peso / total,
      hasta: AS.piedras.rareza(datos, m.rarezas || 0, 0, tipo), minima: AS.piedras.extra(datos, tipo).rareza || 0, txt: T[tipo].txt || null, extra: T[tipo].extra || null }));
  }
  // la línea de la próxima invocación: segura si quedan cargas de la Piedra de la suerte; si no, la de la red
  const proxima = (base, red, s) => (s.seguras > 0 ? 1 : conRed(base, red, s.fallos || 0));
  // todo el panel. s: { mods, reliquias, objetos (los de la tienda), fallos, seguras (cargas de la Piedra de la suerte), maquina }
  function de(datos, s) {
    const pesos = AS.reglas.pesos(datos, s.mods, s.reliquias, s.objetos), base = linea(pesos), red = datos.altar.red;
    const maq = datos.maquinas[s.maquina] || datos.maquinas.altar;
    return {
      runas: runas(pesos), linea: base, ahora: proxima(base, red, s), fallos: s.fallos || 0, seguras: s.seguras || 0, red: { desde: red.desde, prob: red.prob.slice() },
      repite: s.reliquias.includes('repite'), rarezas: rarezas(datos, s.mods), piedras: piedras(datos, s.mods),
      maquina: { id: datos.maquinas[s.maquina] ? s.maquina : 'altar', nombre: maq.nombre, txt: maq.txt, empujones: AS.reglas.empujones(datos, s.mods, s.reliquias, s.maquina), estallidos: AS.reglas.estallidos(datos, s.maquina) },
    };
  }
  return { runas, linea, conRed, rarezas, piedras, de };
})();

;
// Fans of Asalto · DOMINIO · Los anuncios opcionales de la partida y sus topes: otra oferta de la tienda gratis (una por oferta),
// esencia extra (una por oleada), otras 3 cartas de Despertar (una vez por oferta de cartas; la oferta la lleva dominio/despertar.js) y reintentar una oleada perdida sin perder la vida (las veces de sus ajustes, por partida, y solo
// antes de volver a lucharla). Solo dice si se puede y qué da: lo aplica partida.js DESPUÉS de verse el anuncio. El estado es un valor
// congelado: { oferta: la oleada con la que empezó la oferta en la que ya se usó, esencia: la oleada en la que ya se usó, vidas: las
// devueltas en la partida, perdida: la oleada perdida que aún se puede reintentar sin perder la vida (0 si ninguna) }.
// Fuera de la partida: el regalo de plumas de la Tienda del menú (tope por día; estado { dia: 'AAAA-MM-DD', n: los vistos ese día }) y doblar
// las plumas de una partida acabada (una vez por partida). El día lo da quien llama (con la hora del servidor): aquí no hay reloj.
'use strict';
AS.anuncios = (() => {
  const TIPOS = ['oferta', 'esencia', 'vida', 'cartas'];
  const congela = a => Object.freeze({ oferta: a.oferta, esencia: a.esencia, vidas: a.vidas, perdida: a.perdida });
  const vacio = () => congela({ oferta: 0, esencia: 0, vidas: 0, perdida: 0 });
  // la oleada con la que empezó la oferta de la tienda que se ve en la oleada n (la 1, la 3, la 5…)
  const oferta = (datos, n) => n - (n - 1) % datos.tienda.cada;
  // por qué no se puede ver ese anuncio ahora (un error con nombre), o null si se puede. fase y n: los de la partida; cartas: la oferta
  // de cartas de Despertar abierta (o null)
  function motivo(datos, a, tipo, fase, n, cartas) {
    if (!TIPOS.includes(tipo)) return 'anuncio-invalido';
    if (fase !== 'preparar') return 'ahora-no';
    if (tipo === 'cartas' && !cartas) return 'sin-oferta';
    const ya = { oferta: a.oferta === oferta(datos, n), esencia: a.esencia === n, vida: a.perdida !== n || a.vidas >= datos.anuncios.vida.veces, cartas: !!(cartas && cartas.cambiada) };
    return ya[tipo] ? 'ya-visto' : null;
  }
  const puede = (datos, a, tipo, fase, n, cartas) => !motivo(datos, a, tipo, fase, n, cartas);
  // el anuncio ya visto: el estado nuevo y lo que da { anuncios, esencia, vidas, oferta: si toca sortear otra oferta gratis, cartas: si toca
  // sortear otras 3 cartas de Despertar (eso lo apunta la oferta de cartas como `cambiada`, no este estado) }
  function usa(datos, a, tipo, fase, n, cartas) {
    const m = motivo(datos, a, tipo, fase, n, cartas);
    if (m) return AS.error(m);
    const da = { esencia: 0, vidas: 0, oferta: false, cartas: tipo === 'cartas' };
    if (tipo === 'oferta') { da.oferta = true; a = { ...a, oferta: oferta(datos, n) }; }
    if (tipo === 'esencia') { da.esencia = datos.anuncios.esencia.cantidad; a = { ...a, esencia: n }; }
    if (tipo === 'vida') { da.vidas = datos.partida.vidasPorPerder; a = { ...a, vidas: a.vidas + 1, perdida: 0 }; }
    return AS.ok({ anuncios: congela(a), ...da });
  }
  // al perder una oleada normal (se repite) se puede reintentar sin perder la vida; al volver a luchar, ya no
  const pierde = (a, n) => congela({ ...a, perdida: n });
  const lucha = a => (a.perdida ? congela({ ...a, perdida: 0 }) : a);
  const ent = v => Math.max(0, Math.floor(v) || 0);
  const deJSON = j => (j ? congela({ oferta: ent(j.oferta), esencia: ent(j.esencia), vidas: ent(j.vidas), perdida: ent(j.perdida) }) : vacio());

  /* ---------- fuera de la partida ---------- */
  const regaloVacio = () => Object.freeze({ dia: '', n: 0 });
  // los regalos de plumas que quedan hoy
  const regaloQuedan = (datos, r, dia) => (r.dia === dia ? Math.max(0, datos.anuncios.plumas.diarias - r.n) : datos.anuncios.plumas.diarias);
  // otro regalo de plumas, ya visto el anuncio: AS.ok({ regalo: el estado nuevo, plumas }), o el error 'sin-dia' o 'tope-diario'
  function regaloUsa(datos, r, dia) {
    if (!dia) return AS.error('sin-dia');
    if (!regaloQuedan(datos, r, dia)) return AS.error('tope-diario');
    return AS.ok({ regalo: Object.freeze({ dia, n: (r.dia === dia ? r.n : 0) + 1 }), plumas: datos.anuncios.plumas.cantidad });
  }
  const regaloDeJSON = j => (j && typeof j.dia === 'string' ? Object.freeze({ dia: j.dia, n: ent(j.n) }) : regaloVacio());
  // doblar las plumas ganadas en una partida acabada: AS.ok(las plumas que suma), o 'partida-sin-acabar', 'ya-doblada' o 'sin-plumas'
  function dobla({ plumas, final, yaDoblada }) {
    if (!final) return AS.error('partida-sin-acabar');
    if (yaDoblada) return AS.error('ya-doblada');
    return plumas > 0 ? AS.ok(plumas) : AS.error('sin-plumas');
  }
  return { TIPOS, vacio, oferta, puede, usa, pierde, lucha, deJSON, regaloVacio, regaloQuedan, regaloUsa, regaloDeJSON, dobla };
})();

;
// Fans of Asalto · DOMINIO · El regalo diario: un calendario de 7 días (el premio de cada uno está en ajustes-regalo.js). Un cobro por día;
// si un día no se entra, la racha se PAUSA (se sigue por el día en que se iba, no se pierde); tras el séptimo vuelve el primero. Una vez al
// día se puede doblar el premio cobrado (tras ver un anuncio; eso lo pide quien llama). El estado es un valor congelado:
// { siguiente: el día del calendario que toca cobrar (0 a 6), cobrado: el día ('AAAA-MM-DD') del último cobro, doblado: el día en que se dobló }.
// El día lo da quien llama (con la hora del servidor): aquí no hay reloj. Todo puro; los errores llevan nombre.
'use strict';
AS.regalo = (() => {
  const DIA = /^\d{4}-\d{2}-\d{2}$/;
  const congela = r => Object.freeze({ siguiente: r.siguiente, cobrado: r.cobrado, doblado: r.doblado });
  const vacio = () => congela({ siguiente: 0, cobrado: '', doblado: '' });
  const fecha = v => (typeof v === 'string' && DIA.test(v) ? v : '');
  function deJSON(datos, j) {
    if (!j || typeof j !== 'object') return vacio();
    const n = datos.regalo.dias.length, s = Number.isInteger(j.siguiente) && j.siguiente >= 0 ? j.siguiente % n : 0;
    return congela({ siguiente: s, cobrado: fecha(j.cobrado), doblado: fecha(j.doblado) });
  }
  // ¿hay regalo por cobrar ese día? (un día anterior o igual al último cobro, p. ej. con el reloj atrasado, no da otro)
  const pendiente = (r, dia) => !!dia && dia > r.cobrado;
  // el día del calendario que ya se cobró hoy
  const ultimo = (datos, r) => (r.siguiente + datos.regalo.dias.length - 1) % datos.regalo.dias.length;
  // cobrar el de hoy: AS.ok({ regalo: el estado nuevo, n: el día cobrado (0 a 6), premio: { plumas, cofres } }) o 'sin-dia' o 'ya-cobrado'
  function cobra(datos, r, dia) {
    if (!dia) return AS.error('sin-dia');
    if (!pendiente(r, dia)) return AS.error('ya-cobrado');
    const D = datos.regalo.dias, n = r.siguiente;
    return AS.ok({ regalo: congela({ siguiente: (n + 1) % D.length, cobrado: dia, doblado: r.doblado }), n, premio: premioDe(D[n], 1) });
  }
  // doblar el premio cobrado hoy (otra vez el mismo): AS.ok({ regalo, premio }) o 'sin-dia', 'sin-cobrar' (hoy no se ha cobrado) o 'ya-doblado'
  function dobla(datos, r, dia) {
    if (!dia) return AS.error('sin-dia');
    if (r.cobrado !== dia) return AS.error('sin-cobrar');
    if (r.doblado === dia) return AS.error('ya-doblado');
    return AS.ok({ regalo: congela({ ...r, doblado: dia }), premio: premioDe(datos.regalo.dias[ultimo(datos, r)], 1) });
  }
  const premioDe = (p, k) => Object.freeze({ plumas: (p.plumas || 0) * k, cofres: (p.cofres || 0) * k });
  // lo que enseña la ventana: los 7 días, cada uno { n (1 a 7), premio, estado: 'cobrado' | 'hoy' | 'luego', cobradoHoy }, y si se puede doblar
  // sin día (aún no ha llegado la hora del servidor): se enseña por dónde va la racha, sin decir que hoy ya se cobró (sinDia)
  function calendario(datos, r, dia) {
    const D = datos.regalo.dias, pend = pendiente(r, dia), hoy = pend || !dia ? r.siguiente : ultimo(datos, r);
    const dias = D.map((p, k) => ({ n: k + 1, premio: premioDe(p, 1), estado: k < hoy ? 'cobrado' : k === hoy ? 'hoy' : 'luego', cobradoHoy: k === hoy && !pend && !!dia && r.cobrado !== '' }));
    return { dias, pendiente: pend, hoy, sinDia: !dia, puedeDoblar: !pend && !!dia && r.cobrado === dia && r.doblado !== dia };
  }
  return { vacio, deJSON, pendiente, cobra, dobla, calendario, premioDe };
})();

;
// Fans of Asalto · DOMINIO · Leer una partida guardada: repasa lo que viene del almacén (números, Altar, contadores, misiones,
// reliquias, premios por cobrar, equipo, piedras y anuncios) y devuelve los valores ya limpios, o un error; la partida (partida.js) solo
// los coloca. También da los contadores de una partida nueva y arregla la máquina y la dificultad que se le piden. Puro.
'use strict';
AS.guardado = (() => {
  const CUENTA = () => ({ lineas: 0, invocados: 0, ascensos: 0, dorados: 0, nivelMax: 1, bajas: 0, oroGanado: 0, oleadasGanadas: 0, jefes: 0,
    tiradas: 0, dobles: 0, rachaMax: 0, absorbidos: 0, limpias: 0, esencia: 0, piedras: 0, estallidos: 0 });
  const num = (v, min) => Number.isFinite(v) && v >= min;
  const ent = (v, min = 0) => (num(v, min) ? Math.floor(v) : min);
  // el Altar guardado vale si son 3 columnas de 5 runas conocidas; si no, se empieza sin tirada
  function altarValido(datos, a) {
    const vale = Array.isArray(a) && a.length === 3 && a.every(c => Array.isArray(c) && c.length === 5 && c.every(r => r === AS.altar.COMODIN || datos.clases[r]));
    return vale ? Object.freeze(a.map(c => Object.freeze(c.slice()))) : null;
  }
  function cuentaDe(j) {
    const c = CUENTA();
    for (const k in c) if (num(j.cuenta && j.cuenta[k], 0)) c[k] = Math.floor(j.cuenta[k]);
    return c;
  }
  function escalonesDe(misiones, j) {
    const e = {};
    for (const id of misiones) if (num(j.escalones && j.escalones[id], 0)) e[id] = Math.floor(j.escalones[id]);
    return e;
  }
  // la máquina y la dificultad que se piden, o las de siempre si no existen (el modo sin fin va en la primera dificultad)
  const maquina = (datos, id) => (datos.maquinas[id] ? id : 'altar');
  const dificultad = (datos, n, sinFin) => (!sinFin && datos.dificultades[n] ? n : 0);
  // los premios por cobrar de una oleada ganada (tarea #314). Un premio solo vale si es de una forma conocida y dentro de lo que da el juego:
  // la reliquia, con sus opciones que existen y no se tienen ya; el cofre, con oro y plumas dentro de sus topes; el botín del jefe, con sus
  // cifras de siempre. Lo que no vale se DESCARTA (se pierde ese premio, pero nunca se repite la oleada ni se cobra de más). Máximo uno de cada tipo
  const unicos = l => [...new Set(Array.isArray(l) ? l : [])];
  const tope = (v, max) => Math.min(ent(v), max);
  const PREMIO = {
    reliquia: (d, p, c) => { const opciones = unicos(p.opciones).filter(r => d.reliquias[r] && !c.reliquias.includes(r)).slice(0, 3); return opciones.length ? { tipo: 'reliquia', opciones } : null; },
    cofre: (d, p, c) => ({ tipo: 'cofre', oro: tope(p.oro, d.partida.oroCofre[1]), plumas: tope(p.plumas, AS.reglas.plumasDe(d, c.dif, d.partida.plumasCofre[1])) }),
    jefe: (d, p, c) => ({ tipo: 'jefe', oro: d.partida.oroJefe, plumas: AS.reglas.plumasDe(d, c.dif, d.partida.plumasJefe), objetos: d.partida.objetosJefe, jefe: typeof p.jefe === 'string' ? p.jefe : null }),
  };
  function premiosDe(datos, lista, ctx) {
    const hechos = {};
    for (const p of Array.isArray(lista) ? lista : []) {
      const hace = p && Object.keys(PREMIO).includes(p.tipo) && !hechos[p.tipo] && PREMIO[p.tipo];
      const v = hace && hace(datos, p, ctx);
      if (v) hechos[p.tipo] = v;
    }
    return Object.values(hechos);
  }
  // los valores de una partida guardada, limpios: AS.ok({ n, oro, vidas, equipo, piedras, anuncios… }) o un error ('partida-invalida' o
  // el del equipo). abiertos: los huecos del campo abiertos con las mejoras de la partida
  function lee(datos, j, abiertos) {
    if (!num(j.n, 1) || !num(j.oro, 0) || !num(j.vidas, 1) || !num(j.sigId, 1)) return AS.error('partida-invalida');
    const eq = AS.equipo.deJSON(datos, { ...j.equipo, abiertos });
    return eq.ok ? AS.ok({ ...valores(datos, j), equipo: eq.valor, piedras: AS.piedras.deJSON(datos, j.piedras), anuncios: AS.anuncios.deJSON(j.anuncios) }) : eq;
  }
  function valores(datos, j) {
    const misiones = AS.misiones.valida(datos, j.misiones), altar = altarValido(datos, j.altar), tiradas = ent(j.tiradas);
    const reliquias = (j.reliquias || []).filter(r => datos.reliquias[r]);
    return { n: ent(j.n), oro: ent(j.oro), vidas: ent(j.vidas), plumas: ent(j.plumas), sigId: ent(j.sigId), tiradas, gratis: !!j.gratis, empujones: ent(j.empujones),
      estallidos: ent(j.estallidos), altar, vivo: tiradas > 0 || (!!j.vivo && !!altar), cuenta: cuentaDe(j), racha: ent(j.racha), fallos: ent(j.fallos), misiones, escalones: escalonesDe(misiones, j),
      esencia: ent(j.esencia), reliquias, premios: j.fase === 'premio' ? premiosDe(datos, j.premios, { reliquias, dif: dificultad(datos, j.dificultad, j.sinFin) }) : [] };
  }
  return { CUENTA, altarValido, maquina, dificultad, premiosDe, lee };
})();

;
// Fans of Asalto · DOMINIO · Los premios por cobrar al ganar una oleada (los hace reglas.premios): el cofre de la oleada de élite, el
// botín del jefe y la elección de reliquia. Aquí solo se mira el premio que toca y se dice qué da: la partida lo aplica (oro, plumas,
// reliquias) y pasa al siguiente. Puro: el azar llega de fuera.
'use strict';
AS.premios = (() => {
  const esReliquia = p => !!p && p.tipo === 'reliquia';
  // el cofre o el botín del jefe: AS.ok({ oro, plumas, objetos }). doble: con anuncio (solo el cofre)
  function cofre(p, doble) {
    if (!p || (p.tipo !== 'cofre' && p.tipo !== 'jefe')) return AS.error('sin-premio');
    const k = doble && p.tipo === 'cofre' ? 2 : 1;
    return AS.ok({ oro: p.oro * k, plumas: p.plumas * k, objetos: p.objetos || 0 });
  }
  // la reliquia elegida: AS.ok([id]) si está entre las opciones
  function elige(p, id) {
    if (!esReliquia(p)) return AS.error('sin-premio');
    return p.opciones.includes(id) ? AS.ok([id]) : AS.error('no-esta-en-la-oferta');
  }
  // llevarse las tres (con anuncio): AS.ok([id…])
  const todas = p => (esReliquia(p) ? AS.ok(p.opciones.slice()) : AS.error('sin-premio'));
  // otras tres (con anuncio): AS.ok(el premio con las opciones nuevas). reliquias: las que ya tiene, que no vuelven a salir
  const refresca = (datos, p, reliquias, azar) => (esReliquia(p) ? AS.ok({ ...p, opciones: AS.reglas.tresReliquias(datos, reliquias, azar) }) : AS.error('sin-premio'));
  return { cofre, elige, todas, refresca };
})();

;
// Fans of Asalto · DOMINIO · Los legendarios y el Despertar DENTRO de la partida (tarea #109; reglas sueltas en legendario.js).
// Cada vez que el equipo cambia, la partida llama a revisa: el héroe que llega al nivel de legendario se hace legendario si cabe en el
// tope (uno en la partida normal, dos en la larga) y deja un aviso; y si un legendario tiene un Despertar por elegir (solo los abiertos
// con plumas fuera de la partida: el Poder Dormido), se abre UNA oferta de 3 cartas. Mientras hay oferta no se lucha.
// El estado es un valor congelado: { abiertos: Despertares abiertos (0 a 3), oferta: null | { id del héroe, cartas, cambiada } }.
// Avisos para la pantalla: { tipo: 'legendario', id, sitio, clave }, { tipo: 'ser', id, sitio, clave } y (tarea #156)
// { tipo: 'dios', id, sitio, clave: id del dios }. Puro: el azar se pasa.
'use strict';
AS.despertar = (() => {
  const LG = AS.legendario;
  const congelaOferta = o => (o ? Object.freeze({ id: o.id, cartas: Object.freeze(o.cartas.slice()), cambiada: !!o.cambiada }) : null);
  const congela = (abiertos, oferta) => Object.freeze({ abiertos, oferta: congelaOferta(oferta) });
  const tope = datos => datos.legendarios.despertar.length;
  // abiertos: los Despertares abiertos con plumas (0 a 3; lo que no valga, 0)
  const nuevo = (datos, abiertos) => congela(Math.min(tope(datos), Math.max(0, Math.floor(abiertos) || 0)), null);
  // la partida es larga (caben más legendarios) en el modo sin fin o desde la segunda dificultad
  const larga = (sinFin, dificultad) => !!sinFin || dificultad >= 1;
  const heroes = e => AS.equipo.todos(e).map(x => x.h);
  const buscaHeroe = (e, id) => AS.equipo.todos(e).find(x => x.h.id === id) || null;

  // los que ya pueden ser legendarios lo son: { equipo, avisos }
  function nacen(datos, equipo, esLarga) {
    let e = equipo;
    const avisos = [];
    for (const { h, sitio } of AS.equipo.todos(equipo)) {
      if (LG.es(datos, h) || !LG.puedeSer(datos, heroes(e), h, esLarga)) continue;
      const r = LG.hazLegendario(datos, h);
      if (!r.ok) continue;
      e = AS.equipo.pon(e, sitio, r.valor);
      avisos.push({ tipo: 'legendario', id: h.id, sitio, clave: LG.clave(h) });
    }
    return { equipo: e, avisos };
  }
  // el primer legendario con un Despertar por elegir (o null)
  const pendiente = (datos, equipo, abiertos) => AS.equipo.todos(equipo).find(x => LG.pendientes(datos, x.h, abiertos) > 0) || null;
  // abre la oferta si no hay ninguna y alguien la espera (sin azar no se abre: se abrirá en la siguiente acción con azar)
  function abre(datos, equipo, s, azar) {
    if (s.oferta || !azar) return s;
    const x = pendiente(datos, equipo, s.abiertos);
    if (!x) return s;
    const cartas = LG.oferta(datos, x.h, azar);
    return cartas.length ? congela(s.abiertos, { id: x.h.id, cartas, cambiada: false }) : s;
  }
  // lo que la partida hace cada vez que cambia el equipo: { equipo, estado, avisos, cambio (si hay que olvidar el deshacer) }
  function revisa(datos, equipo, s, esLarga, azar) {
    const n = nacen(datos, equipo, esLarga), estado = abre(datos, n.equipo, s, azar);
    return { equipo: n.equipo, estado, avisos: n.avisos, cambio: n.avisos.length > 0 || estado !== s };
  }
  // el aviso de un ser o de un dios recién nacido al unir (antes: el que se quedaba, tal como era; heroe: el que ha quedado)
  function avisoSer(antes, heroe, sitio) {
    if (heroe.dios && !(antes && antes.dios)) return [{ tipo: 'dios', id: heroe.id, sitio, clave: heroe.dios }];
    return heroe.ser && !(antes && antes.ser) ? [{ tipo: 'ser', id: heroe.id, sitio, clave: heroe.ser.clave }] : [];
  }
  // por qué no se puede luchar (o null)
  const bloquea = s => (s.oferta ? 'elige-carta' : null);

  // elegir una de las 3 cartas: el legendario la gana, se cierra la oferta y, si le quedan Despertares (a él o a otro), se abre la siguiente
  function elige(datos, equipo, s, carta, azar) {
    if (!s.oferta) return AS.error('sin-oferta');
    if (!s.oferta.cartas.includes(carta)) return AS.error('no-esta-en-la-oferta');
    const x = buscaHeroe(equipo, s.oferta.id);
    if (!x) return AS.error('nadie-ahi');
    const r = AS.heroe.conCarta(datos, x.h, carta);
    if (!r.ok) return r;
    const e = AS.equipo.pon(equipo, x.sitio, r.valor);
    return AS.ok({ equipo: e, estado: abre(datos, e, congela(s.abiertos, null), azar), heroe: r.valor });
  }
  // otras 3 cartas (el anuncio: AS.anuncios mira que sea una vez por oferta). Si quedan, distintas de las de ahora
  function cambia(datos, equipo, s, azar) {
    const x = s.oferta && buscaHeroe(equipo, s.oferta.id);
    if (!x) return s;
    const otras = LG.oferta(datos, { cartas: [...x.h.cartas, ...s.oferta.cartas] }, azar);
    const cartas = otras.length >= s.oferta.cartas.length ? otras : LG.oferta(datos, x.h, azar);
    return congela(s.abiertos, { id: x.h.id, cartas, cambiada: true });
  }

  // la esencia de la Cosecha que trae el resultado de la batalla (B.cosecha; si no viene, 0)
  const cosecha = res => Math.max(0, Math.floor(res && res.cosecha) || 0);

  // de la partida guardada: la oferta vale si su héroe está, le queda un Despertar y sus cartas existen, son distintas y no las tiene
  function ofertaValida(datos, equipo, abiertos, j) {
    const x = j && typeof j.id === 'string' && buscaHeroe(equipo, j.id);
    if (!x || LG.pendientes(datos, x.h, abiertos) <= 0 || !Array.isArray(j.cartas)) return null;
    const vale = c => typeof c === 'string' && !!datos.legendarios.cartas[c] && !x.h.cartas.includes(c);
    const cartas = j.cartas.filter((c, i) => vale(c) && j.cartas.indexOf(c) === i);
    return cartas.length && cartas.length === j.cartas.length && cartas.length <= 3 ? { id: x.h.id, cartas, cambiada: j.cambiada === true } : null;
  }
  function deJSON(datos, equipo, j, abiertos) {
    const a = nuevo(datos, abiertos).abiertos;
    return congela(a, ofertaValida(datos, equipo, a, j));
  }
  return { nuevo, larga, nacen, abre, revisa, avisoSer, bloquea, elige, cambia, cosecha, deJSON };
})();

;
// Fans of Asalto · DOMINIO · La partida guardada, vista desde fuera: arma el JSON que se guarda a partir de lo que la partida enseña
// (más lo suyo que no enseña, que ella misma pasa) y saca del JSON la configuración con la que se rehace. Leer y validar lo guardado es
// de guardado.js; esto solo da forma. Puro.
'use strict';
AS.partidaGuardado = (() => {
  // p: la partida (por sus getters); c: lo que no enseña { gratis, mejoras, rarezas, sigId, misiones, escalones, piedras, anuncios, premios }
  const aJSON = (p, c) => ({ v: 1, zona: p.zona, sinFin: p.sinFin, n: p.oleada, oro: p.oro, vidas: p.vidas, plumas: p.plumas, altar: p.altar, tiradas: p.tiradas,
    gratis: c.gratis, empujones: p.empujones, equipo: p.equipo, reliquias: p.reliquias, sigId: c.sigId, cuenta: p.cuenta, mejoras: c.mejoras, rarezas: c.rarezas,
    guiada: p.guiada, racha: p.racha, fallos: p.fallos, misiones: c.misiones, escalones: c.escalones, esencia: p.esencia, tienda: p.tienda, piedras: c.piedras, vivo: p.altarVivo, anuncios: c.anuncios,
    maquina: p.maquina, dificultad: p.dificultad, estallidos: p.estallidos, despertar: p.despertar.abiertos, oferta: p.despertar.oferta, fase: p.fase, premios: c.premios });
  // la configuración con la que se crea la partida que va a cargar j; equipo = el equipo puesto de ahora
  const cfgDe = (j, equipo) => ({ zona: j.zona, sinFin: !!j.sinFin, guiada: !!j.guiada, maquina: j.maquina, dificultad: j.dificultad, mejoras: j.mejoras, rarezas: j.rarezas, despertar: j.despertar, equipo });
  return { aJSON, cfgDe };
})();

;
// Fans of Asalto · DOMINIO · La partida: la raíz de una bajada a la mazmorra (zona, oleada, oro, vidas, Altar, equipo, reliquias, racha,
// misiones, premios y Despertar). Solo cambia por sus métodos, que la dejan válida y devuelven AS.ok(...) o AS.error('codigo'). Fases:
// 'preparar' → 'batalla' → ('premio') → 'preparar'… y 'fin'. Pura: el azar se pasa. Cuentas: reglas.js; lo guardado: guardado.js y partida-guardado.js.
'use strict';
AS.Partida = (() => {
  const LLAVE = Symbol('partida');   // solo las fábricas de este archivo pueden crear una partida

  class Partida {
    #d; #m; #E; #zona; #sinFin; #n = 0; #fase = 'preparar'; #oro; #vidas; #plumas = 0; #altar = null; #tiradas = 0; #gratis = false; #empujones = 0;
    #equipo; #reliquias = []; #proxima = null; #sigId = 1; #premios = []; #antes = null; #cuenta = AS.guardado.CUENTA(); #final = null; #mejoras; #rarezas = 0;
    #guiada = false; #racha = 0; #fallos = 0; #misiones = []; #escalones = {}; #avisos = []; #esencia = 0; #tienda = null; #piedras = AS.piedras.vacio(); #vivo = false; #anuncios = AS.anuncios.vacio();
    #maquina; #dif; #estallidos = 0; #leg;

    constructor(llave, datos, cfg) {
      if (llave !== LLAVE) throw new Error('La partida se crea con AS.Partida.nueva o AS.Partida.deJSON');
      this.#d = datos; this.#mejoras = { ...(cfg.mejoras || {}) }; this.#rarezas = Math.floor(cfg.rarezas) || 0; this.#m = AS.reglas.mods(datos, cfg.mejoras, this.#rarezas); this.#E = cfg.equipo || {};
      this.#zona = cfg.zona; this.#sinFin = !!cfg.sinFin; this.#guiada = !!cfg.guiada;
      this.#maquina = AS.guardado.maquina(datos, cfg.maquina); this.#dif = AS.guardado.dificultad(datos, cfg.dificultad, this.#sinFin);
      this.#oro = datos.partida.oro + this.#m.oro; this.#vidas = datos.partida.vidas + this.#m.vidas;
      this.#equipo = AS.equipo.vacio(datos, this.#m.abiertos); this.#leg = AS.despertar.nuevo(datos, cfg.despertar);
    }
    // cfg: { zona, sinFin, guiada, maquina ('altar' o 'estallido'), dificultad (0 a 2), mejoras: { corazon: 1… }, rarezas (abiertas),
    // despertar (0 a 3 abiertos), equipo: { vida: 5… } (el equipo puesto, en %) }
    static nueva(datos, cfg, azar) {
      if (!cfg || !datos.zonas[cfg.zona]) return AS.error('zona-desconocida');
      const p = new Partida(LLAVE, datos, cfg);
      p.#preparaOleada(1, azar);
      p.#misiones = AS.misiones.elige(datos, azar, p.#guiada);
      p.#llega(null, 1, false, azar);   // nadie empieza con las manos vacías: un héroe común ya en el campo
      p.#tienda = AS.tienda.nueva(datos, azar);
      return AS.ok(p);
    }

    /* ---------- lo que la pantalla puede mirar ---------- */
    get zona() { return this.#zona; }
    get sinFin() { return this.#sinFin; }
    get oleada() { return this.#n; }
    get oleadas() { return this.#sinFin ? 0 : this.#d.zonas[this.#zona].oleadas; }
    get fase() { return this.#fase; }
    get oro() { return this.#oro; }
    get vidas() { return this.#vidas; }
    get plumas() { return this.#plumas; }
    get altar() { return this.#altar; }
    get tiradas() { return this.#tiradas; }
    get empujones() { return this.#empujones; }
    get fallos() { return this.#fallos; }
    get mods() { return this.#m; }   // para el panel de suerte
    get maquina() { return this.#maquina; }
    get dificultad() { return this.#dif; }
    get estallidos() { return this.#estallidos; }   // los Estallidos que quedan en esta oleada (solo en su máquina)
    get equipo() { return this.#equipo; }
    get esencia() { return this.#esencia; }
    get tienda() { return this.#tienda; }
    get despertar() { return this.#leg; }   // { abiertos, oferta: null | { id, cartas, cambiada } }
    // piedras: misión (o null), bolsa, rareza tope y tiradas seguras
    get piedras() { return { mision: AS.piedras.progreso(this.#d, this.#piedras, this.#n, this.#cuenta), bolsa: this.#piedras.bolsa, abiertas: this.#m.rarezas, seguras: this.#piedras.suerte }; }
    get altarVivo() { return this.#vivo; }   // ¿hay en el Altar una tirada de esta oleada (se puede empujar)?
    get costeCambio() { return AS.tienda.costeCambio(this.#d, this.#tienda); }
    get contexto() { return { equipo: this.#E, reliquias: this.#reliquias.slice(), objetos: this.#tienda.objetos, ganadas: this.#cuenta.oleadasGanadas, distintas: Object.keys(this.sinergias.puntos).length }; }
    get reliquias() { return this.#reliquias.slice(); }
    get proxima() { return this.#proxima; }
    get premio() { return this.#premios[0] || null; }
    get final() { return this.#final; }
    get cuenta() { return { ...this.#cuenta }; }
    get guiada() { return this.#guiada; }
    get racha() { return this.#racha; }
    get misiones() { return AS.misiones.estado(this.#d, this.#misiones, this.#escalones, this.#cuenta); }
    get puedeDeshacer() { return !!this.#antes && this.#fase === 'preparar'; }
    get sinergias() { return AS.equipo.sinergias(this.#d, this.#equipo); }
    get coste() { return this.#gratis ? 0 : AS.reglas.coste(this.#d, this.#tiradas, this.#reliquias, this.#tienda.objetos); }
    tipoDeOleada(n) { return AS.oleadas.tipo(this.#d, this.#zona, n, this.#sinFin); }

    #preparaOleada(n, azar) {
      this.#n = n; this.#proxima = AS.oleadas.genera(this.#d, this.#zona, n, azar, this.#sinFin, this.#dif);
      this.#aPreparar();
      if (n > 1) this.#oro += AS.reglas.interes(this.#reliquias, this.#oro);
    }
    // vuelta a preparar: Altar de cero (coste de salida, empujones nuevos); también al repetir una oleada perdida (mismos enemigos)
    #aPreparar() {
      this.#tiradas = 0; this.#gratis = false; this.#vivo = false; this.#antes = null; this.#fase = 'preparar';
      this.#empujones = AS.reglas.empujones(this.#d, this.#m, this.#reliquias, this.#maquina); this.#estallidos = AS.reglas.estallidos(this.#d, this.#maquina);
    }
    #pesos() { return AS.reglas.pesos(this.#d, this.#m, this.#reliquias, this.#tienda && this.#tienda.objetos); }
    #apuntaNivel(h) { if (h.nivel > this.#cuenta.nivelMax) this.#cuenta.nivelMax = h.nivel; }
    // tras cambiar el equipo: nacen legendarios y se abre la oferta del Despertar
    #despierta(azar, avisos = []) {
      const r = AS.despertar.revisa(this.#d, this.#equipo, this.#leg, AS.despertar.larga(this.#sinFin, this.#dif), azar);
      this.#equipo = r.equipo; this.#leg = r.estado; this.#avisos.push(...avisos, ...r.avisos);
      if (r.cambio || avisos.length) this.#antes = null;   // ya no se deshace
    }

    /* ---------- el Altar ---------- */
    // un héroe nuevo: a un hueco o al banquillo; si no cabe, lo absorbe el de su tipo (o el de más nivel)
    #llega(clase, nivel, dorado, azar, piedra) {
      const h = AS.reglas.heroeNuevo(this.#d, this.#m, this.#reliquias, this.#cuenta.invocados === 0, 'h' + (this.#sigId++), { clase, nivel, dorado, piedra }, azar);
      return this.#coloca(piedra ? AS.piedrasEfectos.heroe(this.#d, h, piedra, azar) : h, clase);
    }
    // el que llega va a un hueco o al banquillo; si no cabe, se funde
    #coloca(h, clase) {
      this.#cuenta.invocados++;
      const r = AS.equipo.recibe(this.#d, this.#equipo, h);
      if (r.ok) { this.#equipo = r.valor; this.#apuntaNivel(h); return { heroe: h, clase, sitio: AS.equipo.sitioDe(r.valor, h.id) }; }
      const f = AS.equipo.funde(this.#d, this.#equipo, h);
      this.#equipo = f.equipo; this.#apuntaNivel(f.crecido);
      return { heroe: h, clase, sitio: f.sitio, fundido: f.crecido };
    }
    // piedra: la de la tirada de piedra (rareza, nivel e improntas de los que llegan; al Animal Dorado no)
    #paga(lineas, azar, rompe, piedra) {
      const A = this.#d.altar, n = lineas.length, llegados = lineas.map(l => this.#llega(l.clase, 1, false, azar, piedra));
      let oroExtra = A.premioLineas[Math.min(n, A.premioLineas.length - 1)], dorado = null;
      if (n >= A.dorado.lineas) { dorado = this.#llega(AS.altar.masRepetida(lineas), A.dorado.nivel, true, azar); oroExtra += A.dorado.oro; this.#cuenta.dorados++; }
      this.#oro += oroExtra; this.#cuenta.lineas += n; this.#antes = null;
      if (n >= 2) this.#cuenta.dobles++;
      this.#despierta(azar);
      return { lineas, llegados, oroExtra, dorado, ...this.#encadena(n > 0, rompe) };
    }
    // la racha: cada invocación (o empujón) con línea la sube y da oro; una sin línea la corta (rompe = false: empujón)
    #encadena(hubo, rompe) {
      if (hubo) this.#racha++; else if (rompe !== false) this.#racha = 0;
      const oroRacha = hubo ? AS.reglas.oroRacha(this.#d, this.#racha) : 0;
      this.#oro += oroRacha; this.#cuenta.oroGanado += oroRacha;
      if (this.#racha > this.#cuenta.rachaMax) this.#cuenta.rachaMax = this.#racha;
      return { racha: this.#racha, oroRacha };
    }
    // las misiones que se acaban de cumplir se cobran solas y dejan un aviso para la pantalla
    #cobraMisiones() {
      for (let e = this.#pendiente(); e; e = this.#pendiente()) {
        this.#escalones[e.id] = e.escalon + 1;
        this.#oro += e.oro; this.#plumas += e.plumas; this.#cuenta.oroGanado += e.oro;
        this.#avisos.push({ tipo: 'mision', id: e.id, meta: e.meta, oro: e.oro, plumas: e.plumas });
      }
      this.#revisaPiedra();
    }
    // la misión de piedra: cumplida (su piedra a la bolsa) o caducada, con su aviso
    #revisaPiedra() {
      const r = AS.piedras.revisa(this.#d, this.#piedras, this.#n, this.#cuenta);
      this.#piedras = r.estado;
      if (!r.evento) return;
      if (r.evento.tipo === 'piedra') this.#antes = null;   // la unión que ganó la piedra ya no se deshace
      this.#avisos.push(r.evento);
    }
    #pendiente() { return AS.misiones.porCobrar(this.#d, this.#misiones, this.#escalones, this.#cuenta); }
    // los avisos de las acciones (misiones, legendarios…): la pantalla los recoge y se vacían
    recogeAvisos() { return this.#avisos.splice(0); }
    invoca(azar) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      if (!AS.equipo.hayHueco(this.#equipo)) return AS.error('sin-sitio');
      const coste = this.coste;
      if (this.#oro < coste) return AS.error('sin-oro', { coste });
      this.#oro -= coste; this.#gratis = false; this.#vivo = true;
      this.#altar = this.#tirada(azar);
      const primera = this.#tiradas === 0;
      this.#tiradas++; this.#cuenta.tiradas++;
      const res = this.#paga(AS.altar.lineas(this.#altar), azar);
      this.#fallos = res.lineas.length ? 0 : this.#fallos + 1;
      if (primera && !res.lineas.length && this.#reliquias.includes('repite')) { this.#gratis = true; res.repite = true; }
      this.#cobraMisiones();
      return AS.ok({ ...res, columnas: this.#altar, coste });
    }
    // las runas de una invocación (altar.js; con la línea segura de la Piedra de la suerte)
    #tirada(azar) {
      const s = AS.piedras.usaSuerte(this.#piedras);
      this.#piedras = s.estado;
      return AS.altar.invocacion(this.#d.altar, this.#pesos(), { primera: this.#cuenta.tiradas === 0, guiada: this.#guiada, fallos: this.#fallos, segura: s.segura }, azar);
    }
    // tira la piedra i de la bolsa: gratis, con línea segura, rareza subida y lo suyo (piedras-efectos.js). eleccion: { clase }
    tiraPiedra(i, azar, eleccion) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      if (!AS.equipo.hayHueco(this.#equipo)) return AS.error('sin-sitio');
      const t = AS.piedrasEfectos.tira(this.#d, this.#piedras, i, this.#pesos(), eleccion, azar), { piedra, premio } = t.valor || {};
      if (!t.ok) return t;
      this.#piedras = t.valor.estado; this.#vivo = true; this.#cuenta.piedras++; this.#altar = t.valor.columnas; this.#suma(premio);
      const res = this.#paga(AS.altar.lineas(this.#altar), azar, undefined, piedra), ll = res.llegados[0];
      if (AS.piedrasEfectos.gemela(this.#d, piedra)) res.gemela = this.#coloca(AS.heroe.gemelo(ll.heroe, 'h' + (this.#sigId++)), ll.clase);
      this.#fallos = 0;
      this.#cobraMisiones();
      return AS.ok({ ...res, columnas: this.#altar, coste: 0, piedra, premio });
    }
    // dir 1: la columna baja (entra la runa que asoma arriba); -1: sube
    empuja(col, dir, azar) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      if (!this.#altar || !this.#vivo) return AS.error('sin-tirada');
      if (this.#empujones <= 0) return AS.error('sin-empujones');
      const r = AS.altar.empuja(this.#altar, col, dir, this.#pesos(), azar);
      if (!r.ok) return r;
      this.#altar = r.valor; this.#empujones--;
      const res = this.#paga(AS.altar.lineasDeColumna(this.#altar, col), azar, false);
      if (res.lineas.length) this.#fallos = 0;
      this.#cobraMisiones();
      return AS.ok({ ...res, columnas: this.#altar, col, dir });
    }
    // el Estallido (su máquina, uno por oleada): rompe las runas de la clase más repetida y pagan las líneas nuevas
    estalla(azar) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      if (!this.#altar || !this.#vivo) return AS.error('sin-tirada');
      if (this.#estallidos <= 0) return AS.error('sin-estallido');
      const r = AS.altar.estalla(this.#altar, this.#pesos(), azar);
      if (!r.ok) return r;
      this.#altar = r.valor.columnas; this.#estallidos--; this.#cuenta.estallidos++;
      const res = this.#paga(r.valor.lineas, azar, false);
      if (res.lineas.length) this.#fallos = 0;
      this.#cobraMisiones();
      return AS.ok({ ...res, columnas: this.#altar, clase: r.valor.clase, rotas: r.valor.rotas });
    }

    /* ---------- el equipo ---------- */
    mueve(desde, hasta) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      const r = AS.equipo.mueve(this.#equipo, desde, hasta);
      if (!r.ok) return r;
      this.#equipo = r.valor; this.#antes = null;
      return AS.ok(true);
    }
    // dos héroes se cambian el sitio: es lo que pasa al arrastrar uno sobre otro fuera del modo UNIR
    cambia(a, b) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      const r = AS.equipo.cambia(this.#equipo, a, b);
      if (!r.ok) return r;
      this.#equipo = r.valor; this.#antes = null;
      return AS.ok(true);
    }
    // lo que pasaría al unir (`hasta` se queda y crece), sin cambiar nada
    vistaUnion(desde, hasta) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      return AS.union.vista(this.#d, this.#equipo, desde, hasta, this.contexto);
    }
    absorbe(desde, hasta, azar) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      const r = AS.equipo.absorbe(this.#d, this.#equipo, desde, hasta), quedaba = AS.equipo.leer(this.#equipo, hasta);
      if (!r.ok) return r;
      this.#antes = this.#equipo; this.#equipo = r.valor.equipo; this.#apuntaNivel(r.valor.heroe); this.#cuenta.absorbidos++;
      this.#despierta(azar, AS.despertar.avisoSer(quedaba, r.valor.heroe, hasta));
      this.#cobraMisiones();
      return AS.ok(r.valor.heroe);
    }
    deshace() {
      if (!this.puedeDeshacer) return AS.error('nada-que-deshacer');
      this.#equipo = this.#antes; this.#antes = null; this.#cuenta.absorbidos = Math.max(0, this.#cuenta.absorbidos - 1);
      return AS.ok(true);
    }
    asciende(sitio, clase, azar) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      const r = AS.equipo.asciende(this.#d, this.#equipo, sitio, clase);
      if (!r.ok) return r;
      this.#equipo = r.valor.equipo; this.#antes = null; this.#cuenta.ascensos++;
      this.#despierta(azar);
      return AS.ok(AS.equipo.leer(this.#equipo, sitio));
    }
    // la carta de Despertar elegida de la oferta (y se abre la siguiente, si quedan)
    eligeCarta(carta, azar) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      const r = AS.despertar.elige(this.#d, this.#equipo, this.#leg, carta, azar);
      if (!r.ok) return r;
      this.#equipo = r.valor.equipo; this.#leg = r.valor.estado; this.#antes = null;
      return AS.ok(r.valor.heroe);
    }

    /* ---------- la oleada ---------- */
    // sale a luchar: devuelve lo que necesita AS.batalla.crea (menos el azar)
    lucha() {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      const campo = AS.equipo.enCampo(this.#equipo);
      if (!campo.length) return AS.error('sin-heroes');
      if (this.#leg.oferta) return AS.error('elige-carta');
      this.#fase = 'batalla'; this.#antes = null; this.#anuncios = AS.anuncios.lucha(this.#anuncios);
      const nivel = this.sinergias.nivel, ctx = { ...this.contexto, nivel }, sale = AS.piedrasEfectos.aLuchar(this.#piedras, this.#proxima);   // con el verdugo
      this.#piedras = sale.estado;
      return AS.ok({ datos: this.#d, oleada: sale.oleada, nivel, reliquias: this.#reliquias.slice(), efectos: AS.objetos.efectos(this.#d, this.#tienda.objetos),
        heroes: campo.map(({ h, i }) => ({ hueco: i, ref: h.id, cifras: AS.poder.deHeroe(this.#d, h, ctx) })) });
    }
    // suma lo ganado ({ oro, plumas, esencia, vidas }) y lo apunta en la cuenta
    #suma(x) {
      const oro = x.oro || 0, esencia = x.esencia || 0;
      this.#oro += oro; this.#cuenta.oroGanado += oro; this.#plumas += x.plumas || 0; this.#esencia += esencia; this.#cuenta.esencia += esencia; this.#vidas += x.vidas || 0;
    }
    #gana(ol, azar) {
      const g = AS.reglas.ganancia(this.#d, ol, { reliquias: this.#reliquias, objetos: this.#tienda.objetos, dif: this.#dif, sinFin: this.#sinFin }, azar);
      this.#suma(g); this.#cuenta.oleadasGanadas++;
      if (ol.tipo === 'jefe') this.#cuenta.jefes++;
      return g.premios;
    }
    // la oleada siguiente; cada dos, oferta nueva (con el épico del mercader); cada tres, misión de piedra (con la Brújula)
    #siguiente(azar) {
      this.#preparaOleada(this.#n + 1, azar);
      if (AS.tienda.toca(this.#d, this.#n)) ({ estado: this.#piedras, tienda: this.#tienda } = AS.piedrasEfectos.oferta(this.#d, this.#piedras, this.#tienda, azar));
      this.#revisaPiedra();   // la misión de piedra que no llegó a tiempo caduca aquí
      if (!AS.piedras.toca(this.#d, this.#piedras, this.#n)) return;
      this.#piedras = AS.piedras.propone(this.#d, this.#piedras, this.#n, this.#cuenta, azar, AS.objetos.brujula(this.#d, this.#tienda.objetos));
      this.#avisos.push({ tipo: 'piedra-mision', ...this.piedras.mision });
    }
    // ¿se acaba la partida? (reglas.final); la derrota se lleva los premios
    #decideFinal(gano, tipo) { this.#final = AS.reglas.final(this.#vidas, gano, tipo, this.#sinFin); if (this.#final === 'derrota') this.#premios = []; }
    // res: AS.batalla.resultado(B) (más la Cosecha). Aplica oro, esencia y vidas, decide si acaba y prepara la siguiente (o repite la normal perdida)
    terminaOleada(res, azar) {
      if (this.#fase !== 'batalla') return AS.error('ahora-no');
      const ol = this.#proxima, perdidas = AS.reglas.vidasPerdidas(this.#d, ol.tipo, res), tenia = this.#esencia, cosecha = AS.despertar.cosecha(res);
      this.#esencia += cosecha; this.#cuenta.esencia += cosecha; this.#oro += res.oro; this.#cuenta.bajas += res.bajas; this.#cuenta.oroGanado += res.oro;
      this.#vidas = Math.max(0, this.#vidas - perdidas);
      this.#premios = res.gano ? this.#gana(ol, azar) : [];
      if (res.gano && !perdidas) this.#cuenta.limpias++;
      this.#cobraMisiones();
      this.#decideFinal(res.gano, ol.tipo);
      const repite = !this.#final && !res.gano;   // una oleada normal perdida se repite
      if (repite) { this.#aPreparar(); this.#anuncios = AS.anuncios.pierde(this.#anuncios, ol.n); } else if (!this.#final) this.#siguiente(azar);
      if (this.#premios.length) this.#fase = 'premio'; else if (this.#final) this.#fase = 'fin';
      return AS.ok({ gano: res.gano, perdidas, tipo: ol.tipo, oleada: ol.n, repite, esencia: this.#esencia - tenia, final: this.#final, premios: this.#premios.slice() });
    }

    /* ---------- la tienda: se paga con esencia ---------- */
    // hace: la operación de AS.tienda; esencia: lo que suma (o resta) a la esencia; sale: lo que devuelve
    #enTienda(hace, esencia, sale) {
      if (this.#fase !== 'preparar') return AS.error('ahora-no');
      const r = hace(this.#d, this.#tienda);
      if (!r.ok) return r;
      this.#tienda = r.valor.tienda; this.#esencia += esencia(r.valor);
      return AS.ok(sale(r.valor));
    }
    compraObjeto(i) { return this.#enTienda((d, t) => AS.tienda.compra(d, t, i, this.#esencia), v => -v.coste, v => v.objeto); }
    vendeObjeto(id) { return this.#enTienda((d, t) => AS.tienda.vende(d, t, id), v => v.esencia, v => v.esencia); }
    cambiaOferta(azar) { return this.#enTienda((d, t) => AS.tienda.cambia(d, t, this.#esencia, azar), v => -v.coste, v => v.coste); }

    /* ---------- los anuncios opcionales (AS.anuncios): se llaman DESPUÉS de verse ---------- */
    puedeAnuncio(tipo) { return AS.anuncios.puede(this.#d, this.#anuncios, tipo, this.#fase, this.#n, this.#leg.oferta); }
    anuncio(tipo, azar) {
      const r = AS.anuncios.usa(this.#d, this.#anuncios, tipo, this.#fase, this.#n, this.#leg.oferta);
      if (!r.ok) return r;
      const v = r.valor;
      if (v.cartas) { this.#leg = AS.despertar.cambia(this.#d, this.#equipo, this.#leg, azar); return AS.ok({ cartas: this.#leg.oferta.cartas }); }
      this.#anuncios = v.anuncios; this.#esencia += v.esencia; this.#vidas += v.vidas;
      if (v.oferta) this.#tienda = AS.tienda.cambiaGratis(this.#d, this.#tienda, azar);
      return AS.ok({ esencia: v.esencia, vidas: v.vidas, oferta: v.oferta });
    }

    /* ---------- los premios (las reglas, en premios.js) ---------- */
    #sigue() {
      this.#premios = this.#premios.slice(1);
      if (!this.#premios.length) this.#fase = this.#final ? 'fin' : 'preparar';
    }
    // el cofre de la oleada de élite o el botín del jefe. doble: con anuncio (solo el cofre)
    cobraCofre(doble) {
      const r = AS.premios.cofre(this.premio, doble);
      if (r.ok) { this.#suma(r.valor); this.#sigue(); }
      return r;
    }
    // las reliquias elegidas (r: AS.ok([id…]) o un error) pasan a ser suyas; la Palanca da su empujón ya
    #toma(r) {
      if (!r.ok) return r;
      for (const id of r.valor) { this.#reliquias.push(id); if (id === 'palanca' && this.#fase !== 'fin') this.#empujones++; }
      this.#sigue();
      return r;
    }
    eligeReliquia(id) { const r = this.#toma(AS.premios.elige(this.premio, id)); return r.ok ? AS.ok(id) : r; }
    // con anuncio: otras tres, o llevarse las tres
    refrescaReliquias(azar) {
      const r = AS.premios.refresca(this.#d, this.premio, this.#reliquias, azar);
      if (r.ok) this.#premios = [r.valor, ...this.#premios.slice(1)];
      return r.ok ? AS.ok(r.valor.opciones) : r;
    }
    todasLasReliquias() { return this.#toma(AS.premios.todas(this.premio)); }

    /* ---------- guardar y cargar (entre oleadas y con los premios por cobrar) ---------- */
    // en plena batalla y ya acabada (con o sin premios por cobrar) no se guarda: null
    aJSON() {
      if (this.#final || (this.#fase !== 'preparar' && this.#fase !== 'premio')) return null;
      return AS.partidaGuardado.aJSON(this, { gratis: this.#gratis, mejoras: { ...this.#mejoras }, rarezas: this.#rarezas, sigId: this.#sigId, misiones: this.#misiones.slice(),
        escalones: { ...this.#escalones }, piedras: this.#piedras, anuncios: this.#anuncios, premios: this.#premios.slice() });
    }
    #carga(j, azar) {
      const d = this.#d, g = AS.guardado.lee(d, j, this.#m.abiertos), v = g.valor;
      if (!g.ok) return g;
      this.#equipo = v.equipo; this.#reliquias = v.reliquias;
      this.#preparaOleada(v.n, azar);
      this.#oro = v.oro; this.#vidas = v.vidas; this.#plumas = v.plumas; this.#sigId = v.sigId; this.#tiradas = v.tiradas; this.#gratis = v.gratis;
      this.#empujones = Math.min(v.empujones, this.#empujones); this.#estallidos = Math.min(v.estallidos, this.#estallidos);
      this.#altar = v.altar; this.#vivo = v.vivo; this.#cuenta = v.cuenta; this.#racha = v.racha; this.#fallos = v.fallos;
      this.#misiones = v.misiones; this.#escalones = v.escalones; this.#esencia = v.esencia;
      this.#tienda = AS.tienda.deJSON(d, j.tienda, azar); this.#piedras = v.piedras; this.#anuncios = v.anuncios;
      this.#leg = AS.despertar.deJSON(d, this.#equipo, j.oferta, this.#leg.abiertos); this.#despierta(azar);
      if (v.premios.length) { this.#premios = v.premios; this.#fase = 'premio'; }   // se guardó con premios por cobrar: se sigue en ellos
      return AS.ok(this);
    }
    // de la partida guardada: una partida entera y válida, o un error (nunca una a medias). equipo = el equipo puesto de ahora
    static deJSON(datos, j, equipo, azar) {
      if (!j || j.v !== 1 || !datos.zonas[j.zona]) return AS.error('partida-invalida');
      return new Partida(LLAVE, datos, AS.partidaGuardado.cfgDe(j, equipo)).#carga(j, azar);
    }
  }
  return Partida;
})();

;
// Fans of Asalto · DOMINIO · Los aspectos de héroe de la tienda (ADR 200): se compran con Coronas a precio fijo, sin azar, y solo cambian
// cómo se ve el héroe (nunca una cifra del combate: ni la vida, ni el daño, ni el poder). Cada tipo de héroe lleva puesto a lo sumo uno.
// El del que ya tiene dueño se puede poner y quitar; el exclusivo (coronas: null) no se vende: lo da el Pack de inicio. Cada función devuelve
// un progreso nuevo o un error con nombre: aspecto-desconocido, ya-lo-tienes, no-se-vende, sin-coronas, no-lo-tienes, sin-aspecto.
'use strict';
AS.aspectosTienda = (() => {
  const lista = v => (Array.isArray(v) ? v : []);
  // lo guardado, siempre válido: solo aspectos que existen y sin repetir; cada puesto, de un aspecto que tiene y del héroe que es
  function lee(datos, j) {
    const aspectos = lista(j && j.aspectos).filter((id, i, l) => !!datos.aspectos[id] && l.indexOf(id) === i), pieles = {};
    const puestos = (j && j.pieles && typeof j.pieles === 'object') ? j.pieles : {};
    for (const tipo of Object.keys(puestos)) { const id = puestos[tipo]; if (aspectos.includes(id) && datos.aspectos[id].heroe === tipo) pieles[tipo] = id; }
    return { aspectos, pieles };
  }
  // lo que enseña el escaparate: todos, con su precio, si es tuyo, si lo llevas y si se vende con Coronas
  const escaparate = (datos, p) => Object.keys(datos.aspectos).map(id => {
    const a = datos.aspectos[id];
    return Object.freeze({ id, heroe: a.heroe, nombre: a.nombre, coronas: a.coronas, vende: a.coronas > 0, tienes: p.aspectos.includes(id), puesto: p.pieles[a.heroe] === id });
  });
  // el aspecto que lleva puesto un tipo de héroe (su ficha de ASALTO.aspectos con el id), o null
  function puesto(datos, p, tipo) {
    const id = p.pieles[tipo];
    return id && p.aspectos.includes(id) && datos.aspectos[id] ? { id, ...datos.aspectos[id] } : null;
  }
  function compra(datos, p, id) {
    const a = datos.aspectos[id];
    if (!a) return AS.error('aspecto-desconocido');
    if (p.aspectos.includes(id)) return AS.error('ya-lo-tienes');
    if (!(a.coronas > 0)) return AS.error('no-se-vende');
    const g = AS.coronas.gasta(p, a.coronas);
    return g.ok ? AS.ok({ ...g.valor, aspectos: [...p.aspectos, id] }) : g;
  }
  // lo regala un pack: no cobra, y si ya lo tiene se queda igual
  function da(datos, p, id) {
    if (!datos.aspectos[id]) return AS.error('aspecto-desconocido');
    return AS.ok(p.aspectos.includes(id) ? p : { ...p, aspectos: [...p.aspectos, id] });
  }
  function pon(datos, p, id) {
    const a = datos.aspectos[id];
    if (!a) return AS.error('aspecto-desconocido');
    if (!p.aspectos.includes(id)) return AS.error('no-lo-tienes');
    return AS.ok({ ...p, pieles: { ...p.pieles, [a.heroe]: id } });
  }
  function quita(datos, p, tipo) {
    if (!p.pieles[tipo]) return AS.error('sin-aspecto');
    const pieles = { ...p.pieles };
    delete pieles[tipo];
    return AS.ok({ ...p, pieles });
  }
  return { lee, escaparate, puesto, compra, da, pon, quita };
})();

;
// Fans of Asalto · DOMINIO · Las Coronas de la compra de PRUEBA (ADR 200, docs/core/MONEDAS.md). Las Coronas son la moneda comprada de Asalto: solo pagan
// aspectos de héroe, a precio fijo; nunca entran en el azar ni se cambian por plumas. Con cuenta, el saldo y lo comprado son del servidor (monedero 'asalto':
// dominio/monedero.js) y este archivo no interviene. Aquí queda lo LOCAL, que solo existe en el modo desarrollo para probar sin cuenta: el saldo de prueba,
// gastar y lo que entregan, en local, los productos de euros (las bolsas y el Pack de inicio, una sola vez). Las Coronas que daban los logros grandes se
// quitaron: el cliente no puede sumar al monedero del servidor (pendiente: una función de servidor).
// Errores con nombre: sin-coronas, ya-lo-tienes (el Pack de inicio), producto-desconocido.
'use strict';
AS.coronas = (() => {
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  // lo guardado en este móvil (solo pruebas): el saldo y si ya se compró el Pack de inicio
  const lee = j => ({ coronas: entero(j && j.coronas), inicio: !!(j && j.inicio === true) });
  const suma = (p, n) => ({ ...p, coronas: p.coronas + entero(n) });
  function gasta(p, n) {
    const coste = entero(n);
    return p.coronas < coste ? AS.error('sin-coronas', { coste }) : AS.ok({ ...p, coronas: p.coronas - coste });
  }
  const bolsa = (datos, producto) => datos.compras.bolsas.find(b => b.producto === producto) || null;
  function entregaInicio(datos, p) {
    const I = datos.compras.inicio;
    if (p.inicio) return AS.error('ya-lo-tienes');
    const r = AS.aspectosTienda.da(datos, suma(p, I.coronas), I.aspecto);
    return r.ok ? AS.ok({ ...r.valor, inicio: true }) : r;
  }
  // lo que entrega un producto con euros, en local (la compra de prueba del modo desarrollo): AS.ok(progreso) o el error
  function entrega(datos, p, producto) {
    const b = bolsa(datos, producto);
    if (b) return AS.ok(suma(p, b.coronas));
    return producto === datos.compras.inicio.producto ? entregaInicio(datos, p) : AS.error('producto-desconocido');
  }
  // lo comprado con euros no se borra con «Borrar todo el progreso»: lo que hay que conservar de un progreso
  const pagado = p => ({ coronas: p.coronas, inicio: p.inicio, aspectos: p.aspectos, pieles: p.pieles });
  return { lee, suma, gasta, bolsa, entrega, pagado };
})();

;
// Fans of Asalto · DOMINIO · Lo que el servidor sabe de las Coronas (ADR 200, tarea #317; docs/core/TIENDA-GEMAS.md y MONEDAS.md). Con cuenta, el saldo y lo
// comprado NO son del móvil (cualquiera se los escribiría): son del monedero 'asalto' del servidor, donde las Coronas son las «gemas». Una compra con euros la
// entrega el servidor (servidor/90: suma las gemas y apunta el derecho en reclamos) y un aspecto lo cobra comprar_fijo (servidor/112: resta las gemas y
// apunta 'fijo:aspecto:<id>' en reclamos). Aquí, sin red ni pantalla, las reglas de leer eso:
//   · la copia del servidor: { usuario, abierto, coronas, reclamos }; el móvil la guarda para pintar sin red, pero la verdad es el servidor
//   · qué aspectos tiene quien tiene ciertos reclamos ('fijo:aspecto:<id>', y el de Gala si tiene el derecho del Pack de inicio)
//   · la vista del jugador: su progreso con las Coronas, los aspectos y el Pack de inicio de la copia (poner un aspecto sigue siendo local)
//   · lo que se manda a comprar_fijo (juego, artículo y clave) y qué nombre de error de Asalto es cada fallo del servidor
// Errores con nombre: aspecto-desconocido, sin-coronas, ya-lo-tienes, tienda-cerrada, sin-monedero, sin-cuenta, sin-red, servidor.
'use strict';
AS.monedero = (() => {
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const articulo = id => 'aspecto:' + id;   // el id del artículo en AJUSTES.tiendaFija y en tablas_juego.datos.tienda
  const claves = l => Object.freeze([...new Set((Array.isArray(l) ? l : []).filter(c => typeof c === 'string' && c.length <= 80))]);
  const nueva = (usuario, abierto, coronas, reclamos) => Object.freeze({ usuario, abierto, coronas: entero(coronas), reclamos: claves(reclamos) });
  const vacia = (usuario = '') => nueva(usuario, false, 0, []);
  // lo guardado en este móvil, siempre válido
  const lee = j => (j && typeof j === 'object' ? nueva(typeof j.usuario === 'string' ? j.usuario : '', j.abierto === true, j.coronas, j.reclamos) : vacia());
  // lo que contesta `estado` del servidor; null = esa cuenta aún no tiene monedero (nunca ha comprado nada), y entonces no manda nada
  const deEstado = (usuario, estado) => (estado && typeof estado === 'object' ? nueva(usuario, true, estado.gemas, estado.reclamos) : vacia(usuario));
  // ¿tiene este aspecto? Lo compró (reclamo fijo) o es el de Gala y tiene el derecho del Pack de inicio
  const tiene = (datos, reclamos, id) => reclamos.includes(TIENDA_FIJA.reglas.clave(articulo(id), null))
    || (id === datos.compras.inicio.aspecto && reclamos.includes(datos.compras.inicio.derecho));
  const aspectosDe = (datos, reclamos) => Object.keys(datos.aspectos).filter(id => tiene(datos, reclamos, id));
  // lo que ve el jugador con el servidor al mando: su progreso, con lo de la copia en lugar de lo de este móvil (lo puesto se queda si lo tiene)
  function vista(datos, p, copia) {
    const inicio = copia.reclamos.includes(datos.compras.inicio.derecho);
    return { ...p, coronas: copia.coronas, inicio, ...AS.aspectosTienda.lee(datos, { aspectos: aspectosDe(datos, copia.reclamos), pieles: p.pieles }) };
  }
  // lo que se manda a comprar_fijo: artículo y clave (la misma al reintentar, así no se cobra dos veces), y el reclamo y el precio que dice la tienda
  function pedido(tienda, id) {
    const a = articulo(id), r = TIENDA_FIJA.reglas.busca(tienda, a, {});
    return r.ok ? AS.ok({ articulo: a, clave: ('c:' + a).slice(0, 80), reclamo: r.valor.clave, precio: r.valor.precio }) : AS.error('aspecto-desconocido');
  }
  // la copia tras comprar: el saldo que devuelve comprar_fijo y el reclamo nuevo
  const alComprar = (copia, respuesta, reclamo) => nueva(copia.usuario, true, Number.isFinite(respuesta && respuesta.gemas) ? respuesta.gemas : copia.coronas, [...copia.reclamos, reclamo]);
  // un fallo del servidor (CUENTA.rpc lanza con su mensaje y su estado HTTP): los que tienen nombre y, si no, si el servidor contestó o no hubo red
  const FALLOS = [['faltan_gemas', 'sin-coronas'], ['ya_lo_tienes', 'ya-lo-tienes'], ['tienda_cerrada', 'tienda-cerrada'], ['no_existe', 'aspecto-desconocido'], ['sin_monedero', 'sin-monedero'], ['sin_sesion', 'sin-cuenta']];
  function errorServidor(e) {
    const m = String((e && e.message) || e), f = FALLOS.find(([texto]) => m.includes(texto));
    if (f) return f[1];
    const n = e && e.estado;
    return n >= 400 && n < 500 && n !== 401 && n !== 408 && n !== 429 ? 'servidor' : 'sin-red';
  }
  return { articulo, lee, vacia, deEstado, tiene, aspectosDe, vista, pedido, alComprar, errorServidor };
})();

;
// Fans of Asalto · DOMINIO · El progreso de fuera de la partida, lo que se guarda para siempre: las plumas, las mejoras permanentes, el
// equipo puesto y la mochila, las zonas terminadas, los récords del modo sin fin, los contadores de los logros y cuáles se han cobrado,
// el regalo diario y las misiones del día, las rarezas de héroe abiertas, las máquinas de invocar abiertas y la elegida, los Despertares abiertos (el Poder Dormido), las dificultades superadas de cada zona, el sonido y los consejos vistos. Es un objeto de datos plano (el que se guarda tal cual); cada función devuelve otro nuevo y válido,
// o un error con nombre. deJSON arregla lo que venga del almacén: una partida antigua (v2, de cuando el juego era otro) conserva sus
// plumas, su equipo, sus zonas y sus logros; y la mejora «Llamada rara» de la 0.3.1 (que ya no existe) se convierte en rarezas abiertas.
'use strict';
AS.progreso = (() => {
  const STATS = () => ({ oroTotal: 0, enemigos: 0, jefes: 0, lineas: 0, nivelMax: 0, ascensos: 0, dorados: 0, sinFinMax: 0 });
  const nuevo = () => ({ v: 3, plumas: 0, mejor: 0, partidas: 0, equipo: {}, mochila: [], zonas: [], logros: {}, mejoras: {}, rarezas: 0, dormido: 0, maquinas: [], maquina: 'altar', dif: {}, sinFin: {}, stats: STATS(), consejos: {}, coronas: 0, inicio: false, aspectos: [], pieles: {}, regalo: AS.anuncios.regaloVacio(), diario: AS.regalo.vacio(), vol: 1, mus: 0.5 });
  const entero = (v, min = 0) => (Number.isFinite(v) && v >= min ? Math.floor(v) : min);
  const copia = (p, cambios) => ({ ...p, ...cambios });

  function objetoValido(datos, o) {
    const E = datos.equipo;
    if (!o || typeof o.id !== 'string' || !E.huecos.includes(o.hueco) || !E.stats[o.stat] || !E.rarezas[o.rareza]) return null;
    return { id: o.id, hueco: o.hueco, stat: o.stat, valor: entero(o.valor, 1), rareza: o.rareza, nivel: entero(o.nivel) };
  }
  // del almacén: siempre sale un progreso válido (lo que no vale se queda en su valor de nuevo)
  function deJSON(datos, j) {
    const p = nuevo();
    if (!j || typeof j !== 'object') return p;
    p.plumas = entero(j.plumas || j.gemas); p.mejor = entero(j.mejor); p.partidas = entero(j.partidas);
    leeEquipo(datos, j, p); leeZonas(datos, j, p); leeCompras(datos, j, p);
    Object.assign(p, AS.coronas.lee(j), AS.aspectosTienda.lee(datos, j));   // las Coronas y los aspectos (ADR 200): un progreso de antes no los trae
    for (const k in (j.logros || {})) if (j.logros[k]) p.logros[k] = true;
    for (const k in p.stats) p.stats[k] = entero(j.stats && j.stats[k]);
    if (j.v === 3) for (const k in (j.consejos || {})) p.consejos[k] = true;   // los consejos de la versión anterior eran de otro juego
    p.regalo = AS.anuncios.regaloDeJSON(j.regalo);
    p.diario = AS.regalo.deJSON(datos, j.diario);   // el regalo diario: un progreso de antes no lo trae
    if (retosValidos(j.retos)) p.retos = j.retos;     // las misiones del día (las lleva RETOSL de core): se guardan tal cual
    p.vol = volumen(j.vol, 1); p.mus = volumen(j.mus, 0.5);
    return p;
  }
  // lo que guarda RETOSL (core/js/sistema/retos-ligero.js): si no tiene esa forma, se descarta y core empieza las misiones de nuevo
  const retosValidos = r => !!r && typeof r === 'object' && !!r.total && typeof r.total === 'object' && (!r.dia || (typeof r.dia.clave === 'string' && Array.isArray(r.dia.lista)));
  const volumen = (v, sinDato) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : sinDato);
  const lista = v => (Array.isArray(v) ? v : []);
  function leeEquipo(datos, j, p) {
    for (const h of datos.equipo.huecos) { const o = objetoValido(datos, j.equipo && j.equipo[h]); if (o && o.hueco === h) p.equipo[h] = o; }
    p.mochila = lista(j.mochila).map(o => objetoValido(datos, o)).filter(Boolean).slice(0, datos.equipo.mochila);
  }
  // las zonas superadas, hasta qué dificultad (dif: { zona: cuántas dificultades superadas }) y los récords del modo sin fin
  function leeZonas(datos, j, p) {
    p.zonas = lista(j.zonas).filter(z => datos.zonas[z]);
    for (const z in (j.dif || {})) if (p.zonas.includes(Number(z))) p.dif[z] = Math.min(datos.dificultades.length, entero(j.dif[z], 1));
    for (const z in (j.sinFin || {})) if (datos.zonas[z]) p.sinFin[z] = entero(j.sinFin[z]);
  }
  // lo comprado con plumas: las mejoras, las rarezas y las máquinas (con la elegida, si sigue abierta)
  function leeCompras(datos, j, p) {
    for (const k in datos.mejoras) { const n = entero(j.mejoras && j.mejoras[k]); if (n) p.mejoras[k] = Math.min(n, datos.mejoras[k].coste.length); }
    p.rarezas = rarezasGuardadas(datos, j);
    p.dormido = Math.min(datos.legendarios.dormido.length, entero(j.dormido));
    p.maquinas = lista(j.maquinas).filter((id, i, l) => datos.maquinas[id] && datos.maquinas[id].plumas && l.indexOf(id) === i);
    if (maquinaAbierta(datos, p, j.maquina)) p.maquina = j.maquina;
  }

  // cuántas rarezas hay abiertas (0 = solo Común). Un progreso de la 0.3.1 no las trae: cada nivel comprado de su «Llamada rara»
  // (80, 160 y 320 plumas, lo mismo que cuestan ahora Raro, Épico y Legendario) vale por una rareza abierta, sin pedirle la zona
  function rarezasGuardadas(datos, j) {
    const tope = datos.rarezas.length - 1, vieja = entero(j.mejoras && j.mejoras.llamada);
    return Math.min(tope, Math.max(entero(j.rarezas), vieja));
  }

  /* ---------- las rarezas de los héroes ---------- */
  // la siguiente rareza por abrir: { i, plumas, zona, falta: null | 'zona' | 'plumas' }, o null si están todas
  function rarezaSiguiente(datos, p) {
    const i = p.rarezas + 1, r = datos.rarezas[i];
    if (!r) return null;
    return { i, plumas: r.plumas, zona: r.zona, falta: !p.zonas.includes(r.zona) ? 'zona' : p.plumas < r.plumas ? 'plumas' : null };
  }
  // abrir la siguiente: van en orden, cada una pide su zona superada y sus plumas
  function abreRareza(datos, p) {
    const s = rarezaSiguiente(datos, p);
    if (!s) return AS.error('al-maximo');
    if (s.falta === 'zona') return AS.error('zona-sin-superar', { zona: s.zona });
    if (s.falta === 'plumas') return AS.error('sin-plumas', { coste: s.plumas });
    return AS.ok(copia(p, { plumas: p.plumas - s.plumas, rarezas: s.i }));
  }

  /* ---------- el Poder Dormido: abre con plumas los Despertares I, II y III de los legendarios (tarea #109) ---------- */
  // el siguiente por abrir: { i (1 a 3), plumas, falta: null | 'plumas' }, o null si están los 3
  function dormidoSiguiente(datos, p) {
    const plumas = datos.legendarios.dormido[p.dormido];
    if (!plumas) return null;
    return { i: p.dormido + 1, plumas, falta: p.plumas < plumas ? 'plumas' : null };
  }
  // abrir el siguiente: van en orden y cada uno cuesta sus plumas
  function abreDormido(datos, p) {
    const s = dormidoSiguiente(datos, p);
    if (!s) return AS.error('al-maximo');
    if (s.falta) return AS.error('sin-plumas', { coste: s.plumas });
    return AS.ok(copia(p, { plumas: p.plumas - s.plumas, dormido: s.i }));
  }

  /* ---------- las máquinas de invocar ---------- */
  // la de siempre (sin precio) está abierta desde el principio; las demás, cuando se compran
  const maquinaAbierta = (datos, p, id) => !!datos.maquinas[id] && (!datos.maquinas[id].plumas || p.maquinas.includes(id));
  // abrir una máquina: pide su zona superada y sus plumas, y queda elegida
  function abreMaquina(datos, p, id) {
    const m = datos.maquinas[id];
    if (!m) return AS.error('maquina-desconocida');
    if (maquinaAbierta(datos, p, id)) return AS.error('ya-abierta');
    if (!p.zonas.includes(m.zona)) return AS.error('zona-sin-superar', { zona: m.zona });
    if (p.plumas < m.plumas) return AS.error('sin-plumas', { coste: m.plumas });
    return AS.ok(copia(p, { plumas: p.plumas - m.plumas, maquinas: [...p.maquinas, id], maquina: id }));
  }
  // la máquina con la que se juegan las partidas nuevas
  function eligeMaquina(datos, p, id) {
    if (!datos.maquinas[id]) return AS.error('maquina-desconocida');
    if (!maquinaAbierta(datos, p, id)) return AS.error('maquina-cerrada');
    return AS.ok(copia(p, { maquina: id }));
  }

  /* ---------- las dificultades de cada zona ---------- */
  // cuántas dificultades de la zona se han superado (una zona superada antes de que hubiera dificultades cuenta 1)
  const superadas = (p, zona) => Math.max(p.dif[zona] || 0, p.zonas.includes(zona) ? 1 : 0);
  // la dificultad d (0, 1 o 2) de una zona está abierta si se ha superado la anterior en esa zona (la primera, siempre)
  const dificultadAbierta = (datos, p, zona, d) => Number.isInteger(d) && d >= 0 && d < datos.dificultades.length && d <= superadas(p, zona);

  /* ---------- las mejoras permanentes ---------- */
  function costeMejora(datos, p, id) {
    const m = datos.mejoras[id];
    return m ? m.coste[p.mejoras[id] || 0] || null : null;
  }
  function compraMejora(datos, p, id) {
    if (!datos.mejoras[id]) return AS.error('mejora-desconocida');
    const coste = costeMejora(datos, p, id);
    if (!coste) return AS.error('al-maximo');
    if (p.plumas < coste) return AS.error('sin-plumas', { coste });
    return AS.ok(copia(p, { plumas: p.plumas - coste, mejoras: { ...p.mejoras, [id]: (p.mejoras[id] || 0) + 1 } }));
  }

  /* ---------- el equipo ---------- */
  // un objeto nuevo al azar para un hueco (o cualquiera), de una rareza (0 normal, 1 raro, 2 épico). id: lo pone quien llama
  function objetoNuevo(datos, azar, id, rareza, hueco) {
    const E = datos.equipo, h = hueco || azar.elige(E.huecos), v = E.rarezas[rareza].valor;
    return { id, hueco: h, stat: azar.elige(E.porHueco[h]), valor: v[0] + azar.entero(v[1] - v[0] + 1), rareza, nivel: 0 };
  }
  // la suma de lo puesto: { vida: 5, ataque: 2… } en %
  function statsEquipo(datos, p) {
    const s = {};
    for (const k in datos.equipo.stats) s[k] = 0;
    for (const h of datos.equipo.huecos) { const o = p.equipo[h]; if (o) s[o.stat] += o.valor + o.nivel; }
    return s;
  }
  function ponObjeto(datos, p, id) {
    const o = p.mochila.find(x => x.id === id);
    if (!o) return AS.error('no-esta-en-la-mochila');
    const antes = p.equipo[o.hueco], mochila = p.mochila.filter(x => x.id !== id);
    if (antes) mochila.push(antes);
    return AS.ok(copia(p, { mochila, equipo: { ...p.equipo, [o.hueco]: o } }));
  }
  function quitaObjeto(datos, p, hueco) {
    const o = p.equipo[hueco];
    if (!o) return AS.error('hueco-vacio');
    if (p.mochila.length >= datos.equipo.mochila) return AS.error('mochila-llena');
    const equipo = { ...p.equipo };
    delete equipo[hueco];
    return AS.ok(copia(p, { equipo, mochila: [...p.mochila, o] }));
  }
  // deshacer un objeto (de la mochila o puesto) en plumas
  function deshaceObjeto(datos, p, id) {
    const puesto = datos.equipo.huecos.find(h => p.equipo[h] && p.equipo[h].id === id), o = puesto ? p.equipo[puesto] : p.mochila.find(x => x.id === id);
    if (!o) return AS.error('objeto-desconocido');
    const equipo = { ...p.equipo };
    if (puesto) delete equipo[puesto];
    return AS.ok(copia(p, { equipo, mochila: p.mochila.filter(x => x.id !== id), plumas: p.plumas + datos.equipo.desencantar[o.rareza] }));
  }
  const costeHerreria = (datos, o) => datos.equipo.herreria * (o.nivel + 1);
  function mejoraObjeto(datos, p, hueco) {
    const o = p.equipo[hueco];
    if (!o) return AS.error('hueco-vacio');
    const coste = costeHerreria(datos, o);
    if (p.plumas < coste) return AS.error('sin-plumas', { coste });
    return AS.ok(copia(p, { plumas: p.plumas - coste, equipo: { ...p.equipo, [hueco]: { ...o, nivel: o.nivel + 1 } } }));
  }
  // mete objetos en la mochila; los que no caben se deshacen en plumas. Devuelve { p, fuera }
  function guardaObjetos(datos, p, lista) {
    const mochila = p.mochila.slice();
    let plumas = p.plumas, fuera = 0;
    for (const o of lista) { if (mochila.length < datos.equipo.mochila) mochila.push(o); else { plumas += datos.equipo.desencantar[o.rareza]; fuera++; } }
    return { p: copia(p, { mochila, plumas }), fuera };
  }
  // un cofre de equipo (60 % normal, 30 % raro, 10 % épico) metido en la mochila, sin cobrar nada: { p, objeto, fuera }. Lo usan la Tienda y el regalo diario
  function daCofre(datos, p, azar, id) {
    const r = azar(), o = objetoNuevo(datos, azar, id, r < 0.6 ? 0 : r < 0.9 ? 1 : 2);
    const g = guardaObjetos(datos, p, [o]);
    return { p: g.p, objeto: o, fuera: g.fuera };
  }
  // el cofre de la Tienda: cuesta plumas y da un objeto
  function compraCofre(datos, p, azar, id) {
    const coste = datos.equipo.cofreTienda;
    if (p.plumas < coste) return AS.error('sin-plumas', { coste });
    return AS.ok(daCofre(datos, copia(p, { plumas: p.plumas - coste }), azar, id));
  }

  /* ---------- el regalo diario (dominio/regalo.js) ---------- */
  // entrega un premio { plumas, cofres }: las plumas y los cofres de equipo (sin cobrar plumas por ellos). { p, objetos, fuera }
  function entrega(datos, p, premio, azar, nuevoId) {
    let q = copia(p, { plumas: p.plumas + premio.plumas }), fuera = 0;
    const objetos = [];
    for (let i = 0; i < premio.cofres; i++) { const c = daCofre(datos, q, azar, nuevoId()); q = c.p; objetos.push(c.objeto); fuera += c.fuera; }
    return { p: q, objetos, fuera };
  }
  // cobrar el regalo de hoy: AS.ok({ p, n, premio, objetos, fuera }) o el error de AS.regalo.cobra
  function cobraRegalo(datos, p, dia, azar, nuevoId) {
    const r = AS.regalo.cobra(datos, p.diario, dia);
    if (!r.ok) return r;
    const e = entrega(datos, copia(p, { diario: r.valor.regalo }), r.valor.premio, azar, nuevoId);
    return AS.ok({ ...e, n: r.valor.n, premio: r.valor.premio });
  }
  // doblar el regalo ya cobrado hoy (tras el anuncio): AS.ok({ p, premio, objetos, fuera }) o el error de AS.regalo.dobla
  function doblaRegalo(datos, p, dia, azar, nuevoId) {
    const r = AS.regalo.dobla(datos, p.diario, dia);
    if (!r.ok) return r;
    return AS.ok({ ...entrega(datos, copia(p, { diario: r.valor.regalo }), r.valor.premio, azar, nuevoId), premio: r.valor.premio });
  }

  /* ---------- los logros y los contadores ---------- */
  const cumple = (p, l) => (l.zona !== undefined ? p.zonas.includes(l.zona) : (p.stats[l.stat] || 0) >= l.meta);
  const logrosPendientes = (datos, p) => datos.logros.filter(l => !p.logros[l.id] && cumple(p, l));
  function cobraLogro(datos, p, id) {
    const l = logrosPendientes(datos, p).find(x => x.id === id);
    if (!l) return AS.error('logro-no-cobrable');
    return AS.ok(copia(p, { plumas: p.plumas + l.premio, logros: { ...p.logros, [id]: true } }));
  }
  // lo que deja una partida, según va pasando. suma: { plumas, oroTotal, enemigos, jefes, lineas, ascensos, dorados }; maximos: { nivelMax, sinFinMax }
  function apunta(p, suma, maximos) {
    const stats = { ...p.stats };
    let plumas = p.plumas;
    for (const k in (suma || {})) { if (k === 'plumas') plumas += entero(suma[k]); else if (k in stats) stats[k] += entero(suma[k]); }
    for (const k in (maximos || {})) if (k in stats) stats[k] = Math.max(stats[k], entero(maximos[k]));
    return copia(p, { plumas, stats });
  }
  // las plumas de regalo del anuncio de la Tienda (tope por día): AS.ok({ p, plumas }) o el error de AS.anuncios.regaloUsa
  function regalaPlumas(datos, p, dia) {
    const r = AS.anuncios.regaloUsa(datos, p.regalo, dia);
    return r.ok ? AS.ok({ p: copia(p, { regalo: r.valor.regalo, plumas: p.plumas + r.valor.plumas }), plumas: r.valor.plumas }) : r;
  }
  const empiezaPartida = p => copia(p, { partidas: p.partidas + 1 });
  // una zona superada en la dificultad dif (0 si no se dice): cuenta la zona y hasta qué dificultad se ha llegado en ella
  function terminaZona(p, zona, dif) {
    const hechas = Math.max(superadas(p, zona), (dif || 0) + 1);
    if (p.zonas.includes(zona) && hechas === superadas(p, zona) && p.dif[zona] === hechas) return p;
    return copia(p, { zonas: p.zonas.includes(zona) ? p.zonas : [...p.zonas, zona], dif: { ...p.dif, [zona]: hechas } });
  }
  // la mejor oleada: de las zonas normales (mejor) o del modo sin fin de una zona
  function apuntaOleada(p, zona, oleada, sinFin) {
    if (!sinFin) return oleada > p.mejor ? copia(p, { mejor: oleada }) : p;
    const q = apunta(p, null, { sinFinMax: oleada });
    return oleada > (p.sinFin[zona] || 0) ? copia(q, { sinFin: { ...p.sinFin, [zona]: oleada } }) : q;
  }
  // las metas de fuera que quedan más cerca, para tenerlas a la vista: la mejora más barata que aún se puede comprar (con las plumas
  // que hay y lo que cuesta) y el logro sin cumplir al que menos le falta, en proporción. Cada una puede ser null si no queda ninguna.
  function metas(datos, p) {
    const mejoras = Object.keys(datos.mejoras).map(id => ({ id, coste: costeMejora(datos, p, id) })).filter(m => m.coste).sort((a, b) => a.coste - b.coste);
    const logros = datos.logros.filter(l => l.stat && !p.logros[l.id] && !cumple(p, l)).map(l => ({ id: l.id, txt: l.txt, premio: l.premio, va: p.stats[l.stat] || 0, meta: l.meta }))
      .sort((a, b) => b.va / b.meta - a.va / a.meta);
    return { mejora: mejoras.length ? { ...mejoras[0], nombre: datos.mejoras[mejoras[0].id].nombre, plumas: p.plumas } : null, logro: logros[0] || null };
  }
  const olvidaConsejo = (p, id) => { const consejos = { ...p.consejos }; delete consejos[id]; return copia(p, { consejos }); };
  const consejoVisto = (p, id) => (p.consejos[id] ? p : copia(p, { consejos: { ...p.consejos, [id]: true } }));
  return { nuevo, deJSON, rarezaSiguiente, abreRareza, dormidoSiguiente, abreDormido, maquinaAbierta, abreMaquina, eligeMaquina, superadas, dificultadAbierta, costeMejora, compraMejora, objetoNuevo, statsEquipo, ponObjeto, quitaObjeto, deshaceObjeto, costeHerreria, mejoraObjeto, guardaObjetos, daCofre, compraCofre, cobraRegalo, doblaRegalo,
    logrosPendientes, cobraLogro, apunta, regalaPlumas, empiezaPartida, terminaZona, apuntaOleada, metas, consejoVisto, olvidaConsejo };
})();

;
// Fans of Asalto · APLICACIÓN · Las compras (ADR 200, tarea #317): las Coronas, los aspectos de héroe, lo que entregan los productos con euros y
// «Sin anuncios». Se monta dentro de AS.creaCasos (casos.js) con sus puertos y sus casos de uso se mezclan con los de allí:
//   leer() el progreso de ahora · escribe(p) lo guarda · activo() ¿está abierto lo nuevo? (modo desarrollo, preguntado cada vez)
//   pruebas() ¿valen las compras de prueba en local? (modo desarrollo) · sinAnuncios() ¿tiene el derecho «sin-anuncios»? (core: DERECHOS)
//   tienda: AJUSTES.tiendaFija · servidor: el monedero del servidor (adaptadores/monedero-servidor.js: listo, copia, compra, refresca, alCambiar)
// QUIÉN MANDA: con cuenta y monedero abierto, el servidor (saldo, aspectos comprados y Pack de inicio salen de su copia; el progreso del móvil no cuenta);
// sin él, solo en pruebas (modo desarrollo) lo del móvil; si no, nada. Poner y quitar un aspecto es solo qué lleva puesto: siempre local.
// Fuera de lo activo no cambia nada: ni se ven aspectos ni se salta ningún anuncio.
'use strict';
AS.creaCompras = ({ datos, leer, escribe, activo = () => false, pruebas = () => false, sinAnuncios = () => false, tienda = {}, servidor = null }) => {
  const AT = AS.aspectosTienda, AM = AS.monedero;
  const sv = servidor || { listo: () => false, copia: AM.vacia(), compra: async () => AS.error('sin-cuenta'), refresca: async () => AS.error('sin-cuenta'), alCambiar: () => {} };
  const guarda = r => { if (r.ok) escribe(r.valor); return r; };
  const tiene = () => activo() && !!sinAnuncios();
  const fuente = () => (sv.listo() ? 'servidor' : pruebas() ? 'local' : 'nada');
  // el progreso como lo ve el jugador (Coronas, aspectos, Pack de inicio y lo puesto), según quién manda
  function vista() {
    const f = fuente(), p = leer();
    return f === 'local' ? p : AM.vista(datos, p, f === 'servidor' ? sv.copia : AM.vacia());
  }
  const sinFuente = () => AS.error('sin-cuenta');
  // lo que lleva puesto no es del servidor: solo se guarda qué lleva puesto cada tipo de héroe
  const guardaPuesto = r => { if (r.ok) escribe({ ...leer(), pieles: r.valor.pieles }); return r; };
  // un aspecto por el servidor: la misma regla que en local sirve para no mandar lo que no puede salir; quien cobra es el servidor
  async function compraEnServidor(id) {
    const antes = AT.compra(datos, vista(), id);
    if (!antes.ok) return antes;
    const p = AM.pedido(tienda, id);
    return p.ok ? sv.compra(p.valor) : p;
  }
  return {
    comprasActivas: activo,
    // lo que vale cada moneda para MONEDAS (core/js/sistema/monedas.js): 'comprada' = Coronas, 'ganada' = plumas
    saldo: cual => (cual === 'comprada' ? vista().coronas : leer().plumas),
    // MONEDAS.escribir (solo el puente de cambio, que Asalto no tiene): las Coronas con servidor no se escriben aquí
    ponSaldo(cual, n) {
      const v = Math.max(0, Math.floor(Number(n) || 0)), clave = cual === 'comprada' ? 'coronas' : 'plumas';
      if (clave === 'coronas' && fuente() !== 'local') return;
      escribe({ ...leer(), [clave]: v });
    },
    coronas: () => vista().coronas,
    aspectos: () => AT.escaparate(datos, vista()),
    // comprar un aspecto: con servidor, comprar_fijo; en pruebas, en local; si no, sin-cuenta. Siempre una promesa con AS.ok o el error
    async compraAspecto(id) {
      const f = fuente();
      if (f === 'servidor') return compraEnServidor(id);
      return f === 'local' ? guarda(AT.compra(datos, leer(), id)) : sinFuente();
    },
    ponAspecto: id => guardaPuesto(AT.pon(datos, vista(), id)),
    quitaAspecto: tipo => guardaPuesto(AT.quita(datos, vista(), tipo)),
    // el aspecto que lleva puesto un tipo de héroe (para dibujarlo); sin lo nuevo abierto, ninguno
    pielDe: tipo => (activo() ? AT.puesto(datos, vista(), tipo) : null),
    inicioComprado: () => vista().inicio,
    // ¿manda el servidor? (con él, la compra de prueba no vale: su saldo y sus aspectos no son los del móvil)
    conServidor: () => fuente() === 'servidor',
    // la compra de prueba del modo desarrollo: se entrega en local. Una compra real o de probador la entrega el servidor: adoptaDelServidor
    entregaDeProducto: producto => (fuente() === 'local' ? guarda(AS.coronas.entrega(datos, leer(), producto)) : AS.error(fuente() === 'servidor' ? 'prueba-con-servidor' : 'sin-cuenta')),
    // tras una compra con euros (que entrega el servidor): se pide el estado y se adopta lo que diga. AS.ok o el error con nombre
    adoptaDelServidor: () => sv.refresca(),
    alCambiarSaldo: f => sv.alCambiar(f),
    // «Sin anuncios»: ¿el botón de anuncio da el premio al tocarlo? (el derecho se lee de la cuenta)
    sinAnuncios: tiene,
    // el clic que pondría el anuncio: con «Sin anuncios» da el premio directo (visto: true, sin llamar a ver) y con el mismo tope de siempre,
    // porque quien da el premio es el mismo caso de uso de antes; sin él, pone el anuncio (ver(sitio) devuelve { visto }) y no cambia nada
    async verAnuncio(sitio, ver) { return tiene() ? { visto: true, directo: true } : ver(sitio); },
  };
};

;
// Fans of Asalto · APLICACIÓN · Los casos de uso: lo que el jugador puede hacer, uno por función. Cada caso valida, llama al dominio,
// guarda y devuelve AS.ok(...) o AS.error('codigo'). Juntan las dos mitades del juego: el progreso de fuera (plumas, mejoras, equipo,
// logros) y la partida en curso con su batalla. Se montan en principal.js con sus puertos: el almacén (carga/guarda el progreso y la
// partida) y el azar. No tocan la pantalla: la pantalla los llama y pinta lo que devuelven.
'use strict';
AS.creaCasos = ({ datos, almacen, azar, hoy = () => '', compras: puertosCompras = {} }) => {   // hoy: el día como 'AAAA-MM-DD', con la hora del servidor (principal.js)
  const PR = AS.progreso;
  let prog = PR.deJSON(datos, almacen.carga());
  let partida = null, doblada = null, batalla = null, visto = null, nObjeto = 0, cifras = AS.cifras.vacio();   // cifras: las del último combate y las de la partida entera

  const guarda = () => { almacen.guarda(prog); };
  // las misiones del día: las lleva el sistema común de retos de core (RETOSL). Ese guarda lo suyo en el campo `retos` del progreso (el
  // `sobre` es su caja: se rellena con el progreso de ahora cada vez) y cobra con plumas; el día es el del servidor
  const sobre = {};
  const diaComoFecha = () => { const d = hoy().split('-').map(Number); return d.length === 3 ? new Date(d[0], d[1] - 1, d[2], 12) : new Date(); };
  const retos = RETOSL.crear({ save: () => { sobre.retos = prog.retos; return sobre; }, guardar: () => { prog = { ...prog, retos: sobre.retos }; guarda(); },
    pagar: plumas => { prog = PR.apunta(prog, { plumas }); }, diarias: datos.retosDia, semanales: [], logros: [], nDiarias: datos.retosDia.length, nSemanales: 0, hoy: diaComoFecha });
  // un caso de progreso: si sale bien, el progreso nuevo se queda y se guarda
  function conProgreso(r, saca) {
    if (!r.ok) return r;
    prog = saca ? saca(r.valor) : r.valor;
    guarda();
    return r;
  }
  // las compras (Coronas, aspectos, Sin anuncios; ADR 200): sus casos de uso se mezclan con los de aquí
  const compras = AS.creaCompras({ datos, leer: () => prog, escribe: p => { prog = p; guarda(); }, ...puertosCompras });
  const idObjeto = () => 'o' + Math.floor(azar() * 1e9).toString(36) + (++nObjeto).toString(36);

  /* ---------- la partida: lo que va dejando en el progreso ---------- */
  function mira() { visto = { plumas: partida.plumas, cuenta: partida.cuenta, unidos: partida.cuenta.absorbidos }; }
  // lo que la partida ha hecho desde la última vez, para las misiones del día. Los unidos solo cuentan hacia arriba: deshacer una unión y repetirla no suma otra vez
  function apuntaRetos(c) {
    const unidos = Math.max(0, c.absorbidos - visto.unidos);
    for (const [ev, n] of [['oleadas', c.oleadasGanadas - visto.cuenta.oleadasGanadas], ['lineas', c.lineas - visto.cuenta.lineas], ['unidos', unidos]]) if (n > 0) retos.evento(ev, n);
    visto.unidos = Math.max(visto.unidos, c.absorbidos);
  }
  function sincroniza() {
    const c = partida.cuenta, d = k => c[k] - visto.cuenta[k];
    apuntaRetos(c);
    prog = PR.apunta(prog, { plumas: partida.plumas - visto.plumas, oroTotal: d('oroGanado'), enemigos: d('bajas'), jefes: d('jefes'), lineas: d('lineas'), ascensos: d('ascensos'), dorados: d('dorados') },
      { nivelMax: c.nivelMax });
    visto = { plumas: partida.plumas, cuenta: c, unidos: visto.unidos };
    const j = partida.final ? null : partida.aJSON();
    if (j || partida.final) almacen.guardaPartida(j && { ...j, cifras });   // las cifras del combate viajan con la partida guardada
    guarda();
  }
  // un caso de la partida: se ejecuta, y si sale bien se apunta lo que haya dejado
  function conPartida(hace) {
    if (!partida) return AS.error('sin-partida');
    const r = hace(partida);
    if (r.ok) sincroniza();
    return r;
  }
  function cierra() {
    const p = partida;
    prog = PR.apuntaOleada(prog, p.zona, p.oleada - (p.final === 'victoria' ? 0 : 1), p.sinFin);
    if (p.final === 'victoria') prog = PR.terminaZona(prog, p.zona, p.dificultad);
    almacen.guardaPartida(null);
    guarda();
  }
  const zonaAbierta = (zona, sinFin) => !!datos.zonas[zona] && (sinFin ? prog.zonas.includes(zona) : zona === 0 || prog.zonas.includes(zona - 1));
  // la primera partida es guiada: en la primera zona, mientras no se haya hecho (o saltado) la guía
  const cfgPartida = (zona, sinFin, dif) => ({ zona, sinFin: !!sinFin, dificultad: dif || 0, guiada: zona === 0 && !sinFin && !prog.consejos.guia, mejoras: prog.mejoras, rarezas: prog.rarezas, despertar: prog.dormido, equipo: PR.statsEquipo(datos, prog) });
  // los objetos del botín del jefe: 50 % normal, 35 % raro, 15 % épico
  function botin(n) {
    const lista = Array.from({ length: n }, () => { const r = azar(); return PR.objetoNuevo(datos, azar, idObjeto(), r < 0.5 ? 0 : r < 0.85 ? 1 : 2); });
    const g = PR.guardaObjetos(datos, prog, lista);
    prog = g.p;
    return { objetos: lista, fuera: g.fuera };
  }

  // la oferta de cartas del Despertar abierta, con lo que la pantalla enseña (null si no hay)
  function ofertaDeCartas() {
    const o = partida && partida.despertar.oferta;
    if (!o) return null;
    const L = datos.legendarios, x = AS.equipo.todos(partida.equipo).find(t => t.h.id === o.id), info = AS.legendario.datosDe(datos, x.h);
    return { id: o.id, sitio: x.sitio, nombre: info ? info.nombre : '', cambiada: o.cambiada, puedeCambiar: partida.puedeAnuncio('cartas'),
      cartas: o.cartas.map(id => ({ id, nombre: L.cartas[id].nombre, txt: L.cartas[id].txt })) };
  }

  /* ---------- SOLO PARA PRUEBAS (panel DEV): rehacen la partida desde su guardado con unos héroes cambiados ---------- */
  // el héroe guardado, ya legendario: con el nivel de legendario como poco, ascendido a su primera clase si no lo estaba y marcado.
  // tipo (opcional): antes se convierte en ese Animal Loco, para probar las parejas de seres (conejo + vaca…); rama (opcional, tarea
  // #156): asciende a esa clase si es suya, para probar las parejas de los dioses (conejo luchador + vaca luchadora…)
  function legendarioDePrueba(jh, tipo, rama) {
    const t = datos.heroes[tipo] ? tipo : jh.tipo, clases = datos.heroes[t].clases;
    const suya = clases.includes(rama) ? rama : t === jh.tipo && jh.rama ? jh.rama : clases[0];
    return { ...jh, tipo: t, rama: suya, nivel: Math.max(jh.nivel, datos.legendarios.nivel), legendario: true };
  }
  // cambios: [{ sitio, tipo, rama }]. La partida se guarda y se vuelve a cargar con esos héroes hechos legendarios
  function devCambia(cambios) {
    if (!partida) return AS.error('sin-partida');
    const j = partida.aJSON() && JSON.parse(JSON.stringify(partida.aJSON()));
    if (!j) return AS.error('ahora-no');
    for (const { sitio, tipo, rama } of cambios) {
      const lista = sitio.donde === 'campo' ? j.equipo.campo : j.equipo.banquillo;
      if (!lista[sitio.i]) return AS.error('nadie-ahi');
      lista[sitio.i] = legendarioDePrueba(lista[sitio.i], tipo, rama);
    }
    const r = AS.Partida.deJSON(datos, j, PR.statsEquipo(datos, prog), azar);
    if (!r.ok) return r;
    partida = r.valor;
    sincroniza();
    return AS.ok(partida);
  }

  return {
    ...compras,
    get progreso() { return prog; },
    get partida() { return partida; },
    get batalla() { return batalla; },
    // las cifras del combate: { ultimo, partida }, cada una { ref del héroe: { tipo, dano, aguante, cura, bajas } }
    get cifras() { return cifras; },
    statsEquipo: () => PR.statsEquipo(datos, prog),
    logrosPendientes: () => PR.logrosPendientes(datos, prog),
    costeMejora: id => PR.costeMejora(datos, prog, id),
    rarezaSiguiente: () => PR.rarezaSiguiente(datos, prog),
    abreRareza: () => conProgreso(PR.abreRareza(datos, prog)),
    // el Poder Dormido: abre con plumas los Despertares I, II y III de los legendarios (para las partidas nuevas)
    dormidoSiguiente: () => PR.dormidoSiguiente(datos, prog),
    abreDormido: () => conProgreso(PR.abreDormido(datos, prog)),
    // las máquinas de invocar (se elige una para las partidas nuevas) y las dificultades de cada zona
    maquinaAbierta: id => PR.maquinaAbierta(datos, prog, id),
    abreMaquina: id => conProgreso(PR.abreMaquina(datos, prog, id)),
    eligeMaquina: id => conProgreso(PR.eligeMaquina(datos, prog, id)),
    dificultadAbierta: (zona, d) => zonaAbierta(zona, false) && PR.dificultadAbierta(datos, prog, zona, d),
    metas: () => PR.metas(datos, prog),
    // lo que las últimas acciones han dejado para enseñar (misiones cumplidas)
    avisos: () => (partida ? partida.recogeAvisos() : []),
    zonaAbierta,

    /* ---------- fuera de la partida ---------- */
    compraMejora: id => conProgreso(PR.compraMejora(datos, prog, id)),
    ponObjeto: id => conProgreso(PR.ponObjeto(datos, prog, id)),
    quitaObjeto: hueco => conProgreso(PR.quitaObjeto(datos, prog, hueco)),
    deshaceObjeto: id => conProgreso(PR.deshaceObjeto(datos, prog, id)),
    mejoraObjeto: hueco => conProgreso(PR.mejoraObjeto(datos, prog, hueco)),
    compraCofre: () => conProgreso(PR.compraCofre(datos, prog, azar, idObjeto()), v => v.p),
    cobraLogro: id => conProgreso(PR.cobraLogro(datos, prog, id)),
    // plumas de regalo del anuncio de la Tienda (tope por día; llamar solo DESPUÉS de verse el anuncio): AS.ok({ p, plumas }) o 'tope-diario'
    plumasDeRegalo: () => conProgreso(PR.regalaPlumas(datos, prog, hoy()), v => v.p),
    // el regalo diario (calendario de 7 días): lo que enseña la ventana, si hay uno por cobrar y cobrarlo o doblarlo (esto último, solo DESPUÉS de verse el anuncio)
    regalo: () => ({ ...AS.regalo.calendario(datos, prog.diario, hoy()) }),
    dia: () => hoy(),
    hayRegalo: () => AS.regalo.pendiente(prog.diario, hoy()),
    cobraRegalo: () => conProgreso(PR.cobraRegalo(datos, prog, hoy(), azar, idObjeto), v => v.p),
    doblaRegalo: () => conProgreso(PR.doblaRegalo(datos, prog, hoy(), azar, idObjeto), v => v.p),
    // las misiones del día: [{ id, txt, goal, prog, r, listo, cobrada }], cuántas esperan cobro y cobrar una
    misionesDia: () => retos.lista('d').sort((a, b) => datos.retosDia.findIndex(x => x.id === a.id) - datos.retosDia.findIndex(x => x.id === b.id)),   // siempre en el mismo orden
    misionesListas: () => retos.listos('d'),
    cobraMision: id => (retos.cobrar('d', id) ? AS.ok(true) : AS.error('mision-no-cobrable')),
    regalosQuedan: () => AS.anuncios.regaloQuedan(datos, prog.regalo, hoy()),
    // doblar las plumas de la partida acabada con anuncio (una vez por partida; llamar solo DESPUÉS de verse el anuncio): AS.ok(las plumas que suma)
    puedeDoblar: () => !!partida && AS.anuncios.dobla({ plumas: partida.plumas, final: partida.final, yaDoblada: doblada === partida }).ok,
    doblaPlumas() {
      if (!partida) return AS.error('sin-partida');
      const r = AS.anuncios.dobla({ plumas: partida.plumas, final: partida.final, yaDoblada: doblada === partida });
      if (!r.ok) return r;
      doblada = partida; prog = PR.apunta(prog, { plumas: r.valor }); guarda();
      return r;
    },
    // plumas sin anuncio (solo el panel DEV)
    regalaPlumas(n) { prog = PR.apunta(prog, { plumas: n }); guarda(); return AS.ok(prog.plumas); },
    consejoVisto(id) { prog = PR.consejoVisto(prog, id); guarda(); },
    // volver a ver la partida guiada: la próxima partida nueva de la primera zona la trae
    // ver la guía otra vez: vuelve la partida guiada y también los consejos de la primera vez (los que empiezan por «c-»)
    repiteGuia() { for (const id of ['guia', ...Object.keys(prog.consejos).filter(k => k.startsWith('c-'))]) prog = PR.olvidaConsejo(prog, id); guarda(); },
    sonido(vol, mus) { prog = { ...prog, vol, mus }; guarda(); },
    // «Borrar todo»: lo comprado con euros (Coronas, aspectos, Pack de inicio) se queda
    borraTodo() { prog = { ...PR.nuevo(), ...AS.coronas.pagado(prog) }; partida = null; batalla = null; almacen.guardaPartida(null); guarda(); },
    // para la partida en la nube: cambiar el progreso entero por el que llega
    cambiaProgreso(j) { prog = PR.deJSON(datos, j); guarda(); },

    /* ---------- empezar, seguir y dejar una partida ---------- */
    // dif: la dificultad (0, 1 o 2; sin decir nada, la primera). El modo sin fin va siempre en la primera
    nuevaPartida(zona, sinFin, dif) {
      if (!zonaAbierta(zona, sinFin)) return AS.error('zona-cerrada');
      if (!sinFin && dif && !PR.dificultadAbierta(datos, prog, zona, dif)) return AS.error('dificultad-cerrada');
      const cfg = cfgPartida(zona, sinFin, dif), r = AS.Partida.nueva(datos, { ...cfg, maquina: cfg.guiada ? 'altar' : prog.maquina }, azar);   // la partida guiada enseña el Altar de siempre
      if (!r.ok) return r;
      partida = r.valor; batalla = null; cifras = AS.cifras.vacio(); mira();
      prog = PR.empiezaPartida(prog);
      sincroniza();
      return r;
    },
    hayGuardada: () => !!almacen.cargaPartida(),
    // un resumen de la partida guardada, para el menú: por dónde va y quién está en el campo. null si no hay
    guardada() {
      const j = almacen.cargaPartida();
      if (!j || !j.equipo) return null;
      return { zona: j.zona, oleada: j.n, sinFin: !!j.sinFin, dificultad: j.dificultad || 0, heroes: (j.equipo.campo || []).filter(Boolean).map(h => ({ tipo: h.tipo, nivel: h.nivel, dorado: !!h.dorado })) };
    },
    continua() {
      const j = almacen.cargaPartida();
      const r = AS.Partida.deJSON(datos, j, PR.statsEquipo(datos, prog), azar);
      if (!r.ok) { almacen.guardaPartida(null); return r; }
      partida = r.valor; batalla = null; cifras = AS.cifras.deJSON(datos, j.cifras); mira();
      return r;
    },
    // dejar la partida a medias: cuenta hasta donde se llegó
    abandona() {
      if (!partida) return AS.error('sin-partida');
      prog = PR.apuntaOleada(prog, partida.zona, partida.oleada - 1, partida.sinFin);
      partida = null; batalla = null;
      almacen.guardaPartida(null); guarda();
      return AS.ok(true);
    },

    /* ---------- preparar la oleada ---------- */
    invoca: () => conPartida(p => p.invoca(azar)),
    empuja: (col, dir) => conPartida(p => p.empuja(col, dir, azar)),
    // el Estallido de la segunda máquina: uno por oleada
    estalla: () => conPartida(p => p.estalla(azar)),
    // gasta la piedra de destino i de la bolsa: una tirada aparte, gratis y con la rareza subida. eleccion: { clase } (Piedra de la clase)
    tiraPiedra: (i, eleccion) => conPartida(p => p.tiraPiedra(i, azar, eleccion)),
    mueve: (desde, hasta) => conPartida(p => p.mueve(desde, hasta)),
    cambia: (a, b) => conPartida(p => p.cambia(a, b)),
    // qué ganaría el que se queda si se unen: no cambia ni guarda nada
    vistaUnion: (desde, hasta) => (partida ? partida.vistaUnion(desde, hasta) : AS.error('sin-partida')),
    absorbe: (desde, hasta) => conPartida(p => p.absorbe(desde, hasta, azar)),
    deshace: () => conPartida(p => p.deshace()),
    asciende: (sitio, clase) => conPartida(p => p.asciende(sitio, clase, azar)),

    /* ---------- el Despertar de los legendarios: mientras haya oferta de cartas no se lucha ---------- */
    oferta: ofertaDeCartas,
    eligeCarta: carta => conPartida(p => p.eligeCarta(carta, azar)),
    // otras 3 cartas con anuncio (una vez por oferta): llamar solo DESPUÉS de verse el anuncio entero. Es el anuncio 'cartas'
    cambiaCartas: () => conPartida(p => p.anuncio('cartas', azar)),
    // SOLO PARA PRUEBAS (panel DEV): el héroe de ese sitio, legendario al instante; y un ser uniendo dos (tipos: [el de desde, el de
    // hasta], opcional: por defecto se quedan los suyos; para conejo + vaca, ['heroe-bunny', 'heroe-mechavaca']). ramas (opcional, igual
    // que tipos): para un dios, la pareja exacta; para el Gran Jefe Supremo, tipos conejo y vaca y ramas ['luchador', 'luchador']
    devLegendario: (sitio, tipo) => devCambia([{ sitio, tipo }]),
    devSer(desde, hasta, tipos = [], ramas = []) {
      const r = devCambia([{ sitio: desde, tipo: tipos[0], rama: ramas[0] }, { sitio: hasta, tipo: tipos[1], rama: ramas[1] }]);
      return r.ok ? conPartida(p => p.absorbe(desde, hasta, azar)) : r;
    },

    /* ---------- la tienda de la partida ---------- */
    compraObjeto: i => conPartida(p => p.compraObjeto(i)),
    vendeObjeto: id => conPartida(p => p.vendeObjeto(id)),
    cambiaOferta: () => conPartida(p => p.cambiaOferta(azar)),
    // los anuncios opcionales ('oferta', 'esencia' o 'vida'): llamar solo DESPUÉS de verse el anuncio entero
    puedeAnuncio: tipo => !!partida && partida.puedeAnuncio(tipo),
    anuncio: tipo => conPartida(p => p.anuncio(tipo, azar)),

    /* ---------- la batalla ---------- */
    lucha() {
      if (!partida) return AS.error('sin-partida');
      const r = partida.lucha();
      if (!r.ok) return r;
      batalla = AS.batalla.crea({ ...r.valor, azar });
      return AS.ok(batalla);
    },
    // avanza la batalla un paso de dt segundos; devuelve la batalla (con sus eventos nuevos en batalla.eventos)
    tic(dt) { if (batalla) AS.batalla.avanza(batalla, dt); return batalla; },
    terminaOleada() {
      if (!partida || !batalla || !batalla.fin) return AS.error('batalla-sin-acabar');
      const res = { cosecha: batalla.cosecha || 0, ...AS.batalla.resultado(batalla) };   // la esencia de la carta «Cosecha» (B.cosecha)
      const r = partida.terminaOleada(res, azar);
      if (!r.ok) return r;
      batalla = null; cifras = AS.cifras.suma(cifras, res.cifras);
      sincroniza();
      if (partida.fase === 'fin') cierra();
      return AS.ok({ ...r.valor, batalla: res });
    },

    /* ---------- los premios ---------- */
    cobraCofre(doble) {
      if (!partida) return AS.error('sin-partida');
      const r = partida.cobraCofre(doble);
      if (!r.ok) return r;
      const b = r.valor.objetos ? botin(r.valor.objetos) : { objetos: [], fuera: 0 };
      sincroniza();
      if (partida.fase === 'fin') cierra();
      return AS.ok({ ...r.valor, objetos: b.objetos, fuera: b.fuera });
    },
    eligeReliquia: id => conPartida(p => p.eligeReliquia(id)),
    refrescaReliquias: () => conPartida(p => p.refrescaReliquias(azar)),
    todasLasReliquias: () => conPartida(p => p.todasLasReliquias()),
  };
};

;
// Fans of Asalto · ADAPTADORES · El almacén: guarda el progreso (plumas, mejoras, equipo, logros…) en este navegador y avisa a core
// para que lo suba a la nube, y guarda aparte la partida en curso (esa no sube: es de este aparato).
// SAVE es la variable que core espera de todo juego (core/js/sistema/cuenta.js la sube tal cual): aquí es siempre una copia del
// progreso, que solo cambia por los casos de uso. Las cuatro funciones de sonido del final también las pide core (sonido.js).
'use strict';
const SAVE = (() => {
  let j = null;
  try { j = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { j = null; }   // sin almacenamiento o con algo ilegible: se empieza de nuevo
  return AS.progreso.deJSON(ASALTO, j);
})();
AS.almacen = (() => {
  const CLAVE_PARTIDA = SAVE_KEY + '-partida';
  const escribe = (clave, valor) => { try { if (valor === null) localStorage.removeItem(clave); else localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { AS.sinAlmacen = true; /* modo privado o disco lleno: se juega igual, sin guardar */ } };
  return {
    carga: () => JSON.parse(JSON.stringify(SAVE)),
    guarda(p) {
      for (const k of Object.keys(SAVE)) delete SAVE[k];
      Object.assign(SAVE, JSON.parse(JSON.stringify(p)));
      escribe(SAVE_KEY, SAVE);
      if (typeof CUENTA !== 'undefined') CUENTA.cambio();
    },
    cargaPartida() { try { return JSON.parse(localStorage.getItem(CLAVE_PARTIDA)); } catch (e) { return null; } },
    guardaPartida: j => escribe(CLAVE_PARTIDA, j),
  };
})();
// lo que pide el motor de sonido de core
const AS_VOL = VOLUMEN.crear({ musicaBase: 0.3 });
function sonidoApagado() { return AS_VOL.apagado(SAVE); }
function volGeneral() { return AS_VOL.general(SAVE); }
function volMusica() { return AS_VOL.musica(SAVE); }
function musicUpdate() { /* la música la elige AS.suena.bucle (sonidos.js) */ }

;
// Fans of Asalto · ADAPTADORES · Los sonidos: los efectos propios, hechos con tone y noise del motor de core (sin archivos), y qué
// música suena en cada momento (las canciones de la serie, core/js/serie/canciones.js). AS.suena(nombre) toca un efecto.
'use strict';
AS.suena = (() => {
  const sube = (notas, tipo, vol, paso) => notas.forEach((f, i) => tone(f, f, 0.1, tipo || 'triangle', vol || 0.07, i * (paso || 0.05)));
  Object.assign(SFX, {
    asClic: () => { tone(520, 620, 0.05, 'triangle', 0.06); },
    asNoVale: () => { tone(230, 170, 0.12, 'square', 0.05); },
    asGira: () => { noise(0.05, 0.03, 3200, 'bandpass'); },
    asPara: n => { tone(300 + n * 90, 280 + n * 90, 0.07, 'square', 0.06); noise(0.05, 0.05, 1800, 'lowpass'); },
    asLinea: n => sube([523, 659, 784, 1046].map(f => f * (1 + n * 0.12)), 'triangle', 0.08),
    asInvoca: () => { tone(300, 900, 0.22, 'sine', 0.07); noise(0.2, 0.04, 6000, 'highpass', 0.05); tone(1318, 1318, 0.12, 'triangle', 0.06, 0.2); },
    asEmpuja: () => { noise(0.1, 0.07, 900, 'lowpass'); tone(200, 260, 0.08, 'square', 0.05); },
    asAbsorbe: () => { tone(400, 1200, 0.25, 'sine', 0.07); sube([784, 988, 1318], 'triangle', 0.06, 0.07); },
    asAsciende: () => { sube([523, 659, 784, 1046, 1318, 1568], 'triangle', 0.09, 0.07); noise(0.5, 0.05, 7000, 'highpass', 0.1); },
    asPremio: n => { sube([659, 784, 988, 1318], 'square', 0.06, 0.06); tone(1568 + n * 100, 1568 + n * 100, 0.2, 'triangle', 0.08, 0.26); },
    asGordo: () => { for (let i = 0; i < 12; i++) tone(523 * Math.pow(1.122, i), 523 * Math.pow(1.122, i), 0.12, 'triangle', 0.08, i * 0.06); noise(0.9, 0.06, 8000, 'highpass', 0.2); },
    asMoneda: () => { tone(1200, 1700, 0.05, 'square', 0.04); tone(1800, 1800, 0.06, 'triangle', 0.04, 0.04); },
    asEspada: () => { noise(0.06, 0.07, 3800, 'highpass'); tone(260, 140, 0.06, 'square', 0.04); },
    asFlecha: () => { noise(0.08, 0.04, 6000, 'highpass'); tone(900, 1400, 0.05, 'sine', 0.03); },
    asMagia: () => { tone(700, 1200, 0.16, 'sine', 0.05); tone(1400, 900, 0.12, 'triangle', 0.03, 0.05); },
    asBomba: () => { noise(0.35, 0.14, 420); tone(140, 50, 0.3, 'triangle', 0.1); },
    asCura: () => sube([784, 988, 1318], 'sine', 0.04),
    asCritico: () => { noise(0.1, 0.1, 2400, 'bandpass'); tone(880, 440, 0.12, 'square', 0.06); },
    asMuere: () => { tone(330, 110, 0.25, 'square', 0.05); noise(0.15, 0.05, 800); },
    asEscudo: () => { tone(600, 900, 0.12, 'triangle', 0.05); tone(900, 900, 0.1, 'sine', 0.04, 0.08); },
    asCruza: () => { tone(180, 90, 0.4, 'sawtooth', 0.09); noise(0.3, 0.08, 500); },
    asCofre: () => { sube([659, 784, 988, 1318], 'triangle', 0.08, 0.06); noise(0.4, 0.05, 7000, 'highpass', 0.1); },
    asLucha: () => { [392, 392, 523].forEach((f, i) => tone(f, f, 0.1, 'square', 0.06, i * 0.1)); noise(0.3, 0.06, 1800, 'bandpass', 0.2); },
    asCarga: () => { tone(294, 294, 0.12, 'sawtooth', 0.05); tone(392, 392, 0.22, 'sawtooth', 0.06, 0.12); noise(0.15, 0.04, 1200, 'bandpass', 0.1); },
    asAviso: () => { tone(880, 880, 0.08, 'square', 0.05); tone(880, 880, 0.08, 'square', 0.05, 0.14); },
    asCae: () => { noise(0.45, 0.16, 300); tone(110, 40, 0.4, 'triangle', 0.12); },
    asJefe: () => { tone(70, 50, 1.1, 'sawtooth', 0.12); noise(0.9, 0.1, 240); tone(140, 100, 0.8, 'square', 0.05, 0.2); },
    asCasi: () => { tone(523, 523, 0.07, 'triangle', 0.06); tone(659, 659, 0.07, 'triangle', 0.06, 0.07); tone(700, 520, 0.16, 'triangle', 0.06, 0.14); },
    asRacha: n => sube([659, 784, 988, 1175].map(f => f * (1 + Math.min(n, 6) * 0.06)), 'square', 0.05, 0.045),
    asMision: () => { sube([523, 659, 784, 1046, 1318], 'triangle', 0.08, 0.06); tone(1568, 1568, 0.25, 'sine', 0.06, 0.32); },
    asCombo: n => { tone(500 + Math.min(n, 10) * 70, 700 + Math.min(n, 10) * 70, 0.07, 'square', 0.05); },
    asFuria: () => { tone(200, 600, 0.3, 'sawtooth', 0.08); noise(0.3, 0.08, 1400, 'bandpass'); },
  });
  Object.assign(THROTTLE, { asEspada: 45, asFlecha: 45, asMagia: 60, asBomba: 80, asCura: 90, asMuere: 60, asEscudo: 150, asCritico: 80, asMoneda: 40, asGira: 60, asCombo: 50 });

  const MUS = { quiere: 'menu' };
  const suena = (nombre, ...a) => { play('as' + nombre[0].toUpperCase() + nombre.slice(1), ...a); };
  // la música que debe sonar: el bucle la pone en cuanto el audio arranca (el navegador espera al primer toque) y no corta las sintonías
  suena.musica = nombre => { MUS.quiere = nombre && TRACKS[nombre] ? nombre : 'menu'; };
  suena.sintonia = nombre => { if (AC && M.bus && TRACKS[nombre]) musicSet(nombre); };
  suena.bucle = () => {
    if (!AC || !M.bus || (M.trk && M.trk.once)) return;
    if (M.name !== MUS.quiere) musicSet(MUS.quiere);
    M.tmT = 1;
  };
  return suena;
})();

;
// Fans of Asalto · ADAPTADORES · Qué fotogramas tiene cada tira de img/ y qué iconos y fondos hay (lo escribe
// herramientas/comfyui/asalto/sprites.py --todos: no tocar a mano).
'use strict';
AS.DIBUJOS = { tiras: {"heroe-bunny": {"w": 110, "h": 99, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-mechavaca": {"w": 123, "h": 109, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-zorro": {"w": 102, "h": 83, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-ardilla": {"w": 121, "h": 105, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-mapache": {"w": 128, "h": 110, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-suricata": {"w": 106, "h": 98, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-castor": {"w": 112, "h": 101, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "heroe-huron": {"w": 105, "h": 98, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-becario": {"w": 105, "h": 94, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-starbot": {"w": 123, "h": 99, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-fallen": {"w": 107, "h": 100, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-cajabotin": {"w": 133, "h": 101, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-soportebot": {"w": 99, "h": 95, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-parche": {"w": 110, "h": 98, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "jefe-caido": {"w": 225, "h": 211, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "jefe-caja": {"w": 328, "h": 250, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "jefe-ceo": {"w": 247, "h": 248, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-becario-elite": {"w": 157, "h": 140, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-starbot-elite": {"w": 184, "h": 147, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-soportebot-elite": {"w": 148, "h": 142, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-fallen-elite": {"w": 159, "h": 149, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "enemigo-cajabotin-elite": {"w": 198, "h": 151, "f": ["reposo-1", "reposo-2", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "golpe-1", "muerte-1", "muerte-2"]}, "cofre": {"w": 91, "h": 82, "f": ["cofre-1", "cofre-2", "cofre-3"]}},
  iconos: ["clase-tirador", "reliquia-escudo", "reliquia-colmillo", "trofeo", "yunque", "sala-reliquia", "equipo-botas", "clase-luchador", "clase-sanador", "equipo-casco", "sala-combate", "clase-asesino", "equipo-pantalon", "clase-brujo", "reliquia-reloj", "corazon", "clase-tanque", "equipo-guantes", "clase-mago", "equipo-armadura", "gema", "reliquia-tirita", "equipo-arma", "sala-jefe", "moneda", "reliquia-espejo", "reliquia-dado", "pluma", "reliquia-hucha", "reliquia-coraza", "altar", "agujero", "objeto-caliz", "objeto-guantes", "objeto-daga", "objeto-espuelas", "objeto-carcaj", "objeto-grimorio", "objeto-yelmo", "objeto-coraza", "objeto-caldo", "objeto-corona", "objeto-vendas", "objeto-afilar", "objeto-trebol", "objeto-hacha", "objeto-rodela", "objeto-zarza"],
  fondos: [] };

;
// Fans of Asalto · ADAPTADORES · Qué posturas tiene la tira de cada héroe superior de img/ (lo escribe
// herramientas/comfyui/asalto/superiores.py monta: no tocar a mano).
'use strict';
AS.SUPERIORES = { tiras: {"superior-heroe-bunny-luchador": {"w": 128, "h": 119, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-bunny-tanque": {"w": 130, "h": 120, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-mechavaca-tanque": {"w": 146, "h": 133, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-mechavaca-luchador": {"w": 146, "h": 134, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-zorro-asesino": {"w": 131, "h": 100, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-zorro-brujo": {"w": 131, "h": 100, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-ardilla-tirador": {"w": 136, "h": 105, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-ardilla-asesino": {"w": 140, "h": 112, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-castor-tirador": {"w": 111, "h": 101, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-castor-mago": {"w": 104, "h": 100, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-mapache-mago": {"w": 121, "h": 108, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-mapache-brujo": {"w": 153, "h": 130, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-suricata-sanador": {"w": 123, "h": 110, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-suricata-brujo": {"w": 126, "h": 119, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-huron-asesino": {"w": 124, "h": 116, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}, "superior-heroe-huron-luchador": {"w": 131, "h": 130, "f": ["reposo-1", "reposo-2", "reposo-3", "andar-1", "andar-2", "andar-3", "andar-4", "ataque-1", "ataque-2", "ataque-3", "ataque-4", "ataque-5", "ataque-6", "golpe-1", "golpe-2", "muerte-1", "muerte-2"]}} };

;
// Fans of Asalto · ADAPTADORES · Las medidas del lienzo según la pantalla. El juego se pinta en un lienzo pequeño, en vertical (de 480 a
// 600 de ancho y de 900 a 1300 de alto), que se amplía hasta llenar la pantalla. Si se puede, un número ENTERO de veces: cada píxel
// del dibujo es un cuadrado exacto de píxeles de la pantalla, lo más nítido. Si así no la llena (ventanas bajas de ordenador, móviles
// pequeños con la barra del navegador), se elige el lienzo con la forma de la pantalla y se amplía con decimales. Puro: solo números.
'use strict';
AS.medidas = (() => {
  const MIN = { w: 480, h: 900 }, MAX = { w: 600, h: 1300 }, COMODO = 960, LLENA = 0.86;
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));
  // con zoom entero: el mayor con el que cabe el lienzo mínimo, y solo si además llena la pantalla a lo ancho o a lo alto
  function entero(pw, ph) {
    for (let k = 8; k >= 1; k--) {
      const W = Math.floor(pw / k), H = Math.floor(ph / k);
      if (W < MIN.w || H < MIN.h) continue;
      const w = Math.min(W, MAX.w), h = Math.min(H, MAX.h);
      return w * k >= pw * LLENA || h * k >= ph * LLENA ? { k, W: w, H: h, entero: true } : null;
    }
    return null;
  }
  // con decimales: el lienzo con la forma de la pantalla (dentro de sus límites y con un alto cómodo), ampliado hasta tocar un borde
  function ajustado(pw, ph) {
    const forma = ph / pw;
    let W = 540, H = Math.round(W * forma);
    if (H < COMODO) { H = COMODO; W = entre(Math.round(H / forma), MIN.w, MAX.w); }
    H = Math.min(H, MAX.h);
    return { k: Math.min(pw / W, ph / H), W, H, entero: false };
  }
  // en el móvil en vertical (tarea #133): lienzo de 600 de ancho, con la forma de la pantalla, ampliado con decimales hasta llenarla de
  // lado a lado. Con el zoom entero salía un lienzo de 480 (x3) y todo se veía muy junto; así se ve igual en la app y en Chrome
  const VERTICAL = 1.4;
  function movil(pw, ph) {
    const W = MAX.w, H = entre(Math.round(W * ph / pw), MIN.h, MAX.h);
    return { k: Math.min(pw / W, ph / H), W, H, entero: false };
  }
  // pw, ph: los píxeles reales de la pantalla. Devuelve { k: el zoom, W, H: el lienzo pequeño, entero: si el zoom es entero }
  return (pw, ph) => (ph / pw >= VERTICAL ? movil(pw, ph) : entero(pw, ph) || ajustado(pw, ph));
})();

;
// Fans of Asalto · ADAPTADORES · El bote al andar: cuánto se levanta el muñeco en cada momento del paso cuando tiene sus propios
// fotogramas de andar (sin ellos ya se mueve entero por código, en dibujos.js). Va acompasado con los fotogramas: en los de apoyo
// (andar-1 y andar-3, al empezar cada paso) toca el suelo y en los de paso (andar-2 y andar-4) está arriba. En píxeles enteros,
// para que el pixel art no se emborrone. Puro: solo números.
'use strict';
AS.bote = (() => {
  const ALTO = 2;   // píxeles del dibujo que sube en lo más alto del paso (se multiplica por su escala)
  // t: segundos desde que empezó a andar; fotograma: lo que dura cada fotograma de andar; esc: su escala. Devuelve el dy (0 o negativo)
  return (t, fotograma, esc = 1) => {
    if (!(fotograma > 0) || !(t > 0)) return 0;
    const paso = fotograma * 2;   // un paso son dos fotogramas: apoyo y paso
    return -Math.round(Math.abs(Math.sin(Math.PI * t / paso)) * ALTO * esc);
  };
})();

;
// Fans of Asalto · ADAPTADORES · El lienzo: el juego se pinta en un lienzo pequeño (sus medidas las da medidas.js) que se amplía en
// los píxeles reales de la pantalla; si el zoom es entero, sin suavizar nada, para que ningún píxel del dibujo salga borroso.
// Encima va la capa de LUCES, que sí es suave: una penumbra con huecos donde hay luz y destellos de color (antorchas, runas, rayos).
// También convierte un toque de la pantalla en coordenadas del lienzo pequeño.
'use strict';
AS.lienzo = (() => {
  const L = { cv: null, g: null, buf: null, b: null, sombra: null, s: null, medio: null, m: null, W: 540, H: 1170, k: 2, entero: true, cambio: 0 };
  function ajusta() {
    const dpr = window.devicePixelRatio || 1, st = L.cv.parentElement;
    const m = AS.medidas(Math.round(window.innerWidth * dpr), Math.round(window.innerHeight * dpr));
    Object.assign(L, m);
    L.buf.width = m.W; L.buf.height = m.H;
    // con zoom de decimales hace falta un lienzo intermedio, al entero de arriba (ver copia)
    const e = m.entero ? 1 : Math.ceil(m.k);
    L.medio.width = e > 1 ? m.W * e : 1; L.medio.height = e > 1 ? m.H * e : 1;
    L.sombra.width = Math.ceil(m.W / 2); L.sombra.height = Math.ceil(m.H / 2);
    L.cv.width = Math.round(m.W * m.k); L.cv.height = Math.round(m.H * m.k);
    const cssW = L.cv.width / dpr, cssH = L.cv.height / dpr;
    st.style.width = cssW + 'px'; st.style.height = cssH + 'px';
    st.style.setProperty('--as-u', (m.k / dpr) + 'px');   // un píxel del lienzo pequeño, en píxeles de la página: la medida de las ventanas
    st.classList.toggle('as-corto', m.H < 1000);           // pantalla baja: el menú aprieta el título
    L.cambio++;
  }
  function monta(cv) {
    L.cv = cv; L.g = cv.getContext('2d');
    L.buf = document.createElement('canvas'); L.b = L.buf.getContext('2d');
    L.sombra = document.createElement('canvas'); L.s = L.sombra.getContext('2d');
    L.medio = document.createElement('canvas'); L.m = L.medio.getContext('2d');
    ajusta();
    window.addEventListener('resize', ajusta);
    return L;
  }
  // luces: [{ x, y, r, col: [r, g, b], a }] en medidas del lienzo pequeño. penumbra: { y0, y1, a } (la franja de la arena)
  // copia el lienzo pequeño a la pantalla. Con zoom entero, tal cual. Con decimales, primero se amplía sin suavizar al entero de arriba y
  // luego se encoge suavizando: sale nítido y con todos los píxeles del mismo tamaño (ampliar directamente los dejaría desiguales)
  function copia(g) {
    if (L.entero) { g.imageSmoothingEnabled = false; g.drawImage(L.buf, 0, 0, L.cv.width, L.cv.height); return; }
    let origen = L.buf;
    if (L.medio.width > 1) { L.m.imageSmoothingEnabled = false; L.m.drawImage(L.buf, 0, 0, L.medio.width, L.medio.height); origen = L.medio; }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(origen, 0, 0, L.cv.width, L.cv.height);
  }
  function presenta(luces, penumbra) {
    const g = L.g, k = L.k;
    g.globalCompositeOperation = 'source-over';
    copia(g);
    if (penumbra && penumbra.a > 0) {
      const s = L.s;
      s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, L.sombra.width, L.sombra.height);
      s.fillStyle = `rgba(10,8,26,${penumbra.a})`; s.fillRect(0, penumbra.y0 / 2, L.sombra.width, (penumbra.y1 - penumbra.y0) / 2);
      s.globalCompositeOperation = 'destination-out';
      for (const l of luces) {
        const gr = s.createRadialGradient(l.x / 2, l.y / 2, 0, l.x / 2, l.y / 2, l.r / 2);
        gr.addColorStop(0, `rgba(0,0,0,${Math.min(1, l.a * 1.2)})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        s.fillStyle = gr; s.fillRect((l.x - l.r) / 2, (l.y - l.r) / 2, l.r, l.r);
      }
      g.imageSmoothingEnabled = true;
      g.drawImage(L.sombra, 0, 0, L.cv.width, L.cv.height);
    }
    g.globalCompositeOperation = 'lighter';
    for (const l of luces) {
      if (!l.col) continue;
      const x = l.x * k, y = l.y * k, r = l.r * k * 0.8, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${l.col[0]},${l.col[1]},${l.col[2]},${l.a * 0.55})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = 'source-over';
  }
  // de un toque (clientX, clientY) a un punto del lienzo pequeño
  function punto(ev) {
    const r = L.cv.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width * L.W, y: (ev.clientY - r.top) / r.height * L.H };
  }
  return { L, monta, ajusta, presenta, punto };
})();

;
// Fans of Asalto · ADAPTADORES · Las letras: la fuente de píxeles Jersey 10 a su tamaño natural (32, 48, 64 o 96), sin suavizar y con
// un contorno oscuro, para que se lean sobre cualquier fondo. Cada texto se dibuja una vez en un lienzo aparte y se guarda: pintarlo
// después es copiar una imagen. Un texto largo se parte en líneas (parrafo). Los textos pasan por tr() antes de llegar aquí (los
// traduce quien los pide).
'use strict';
AS.texto = (() => {
  const CACHE = new Map(), PARTIDOS = new Map(), TINTA = [34, 20, 14];
  let medidor = null;
  const rgb = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  const fuente = t => `${t}px "Jersey 10", monospace`;

  function mascara(g, W, h) {
    const a = g.getImageData(0, 0, W, h).data, m = new Uint8Array(W * h);
    for (let i = 0; i < W * h; i++) m[i] = a[i * 4 + 3] >= 100 ? 1 : 0;
    return m;
  }
  const cerca = (m, W, h, x, y, b) => {
    for (let dy = -b; dy <= b; dy++) for (let dx = -b; dx <= b; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < h && m[yy * W + xx]) return true; }
    return false;
  };
  // la imagen de un texto: sus letras en `col` y, si lleva borde, un contorno de 2 píxeles en tinta
  function imagen(txt, t, col, borde) {
    const clave = txt + '|' + t + '|' + col + '|' + borde;
    let cv = CACHE.get(clave);
    if (cv) return cv;
    if (CACHE.size > 900) CACHE.clear();
    const b = borde ? 2 : 0, pad = b + 1;
    cv = document.createElement('canvas');
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.font = fuente(t);
    const W = Math.max(1, Math.ceil(g.measureText(txt).width) + pad * 2), h = Math.ceil(t * 1.25) + pad * 2;
    cv.width = W; cv.height = h;
    g.font = fuente(t); g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(txt, pad, Math.round(h / 2));
    const m = mascara(g, W, h), d = g.createImageData(W, h), a = d.data, c1 = rgb(col);
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, c = m[i] ? c1 : (b && cerca(m, W, h, x, y, b) ? TINTA : null);
      if (c) { a[i * 4] = c[0]; a[i * 4 + 1] = c[1]; a[i * 4 + 2] = c[2]; a[i * 4 + 3] = 255; }
    }
    g.putImageData(d, 0, 0);
    CACHE.set(clave, cv);
    return cv;
  }
  // pinta un texto. o: { t: tamaño (32), col: '#ffffff', borde: true, ancla: 'i' | 'c' | 'd' (izquierda, centro, derecha), max: ancho máximo }
  function pinta(g, txt, x, y, o) {
    const op = o || {};
    let t = op.t || 32, im = imagen(String(txt), t, op.col || '#ffffff', op.borde !== false);
    // si no cabe, baja un tamaño (las letras de píxel no se pueden estrechar sin emborronarse)
    while (op.max && im.width > op.max && t > 16) { t = t > 32 ? t - 16 : 16; im = imagen(String(txt), t, op.col || '#ffffff', op.borde !== false); }
    const dx = op.ancla === 'c' ? -im.width / 2 : op.ancla === 'd' ? -im.width : 0;
    g.drawImage(im, Math.round(x + dx), Math.round(y - im.height / 2));
    return im.width;
  }
  const ancho = (txt, t) => imagen(String(txt), t || 32, '#ffffff', true).width;
  function mide(txt, t) {
    if (!medidor) medidor = document.createElement('canvas').getContext('2d');
    medidor.font = fuente(t);
    return Math.ceil(medidor.measureText(txt).width) + 6;
  }
  // parte un texto en las líneas que hagan falta para que quepa en `max` píxeles al tamaño t
  function parte(txt, t, max) {
    const clave = txt + '|' + t + '|' + max;
    let lineas = PARTIDOS.get(clave);
    if (lineas) return lineas;
    if (PARTIDOS.size > 300) PARTIDOS.clear();
    lineas = [];
    let linea = '';
    for (const palabra of String(txt).split(' ')) {
      const prueba = linea ? linea + ' ' + palabra : palabra;
      if (linea && mide(prueba, t) > max) { lineas.push(linea); linea = palabra; } else linea = prueba;
    }
    if (linea) lineas.push(linea);
    PARTIDOS.set(clave, lineas);
    return lineas;
  }
  // pinta un párrafo centrado en (x, y), en las líneas que hagan falta para caber en o.max. Devuelve cuántas líneas ha pintado
  function parrafo(g, txt, x, y, o) {
    const t = o.t || 32, lineas = parte(txt, t, o.max), salto = Math.round(t * 0.82);
    lineas.forEach((l, i) => pinta(g, l, x, y + Math.round((i - (lineas.length - 1) / 2) * salto), { ...o, ancla: 'c', max: 0 }));
    return lineas.length;
  }
  return { pinta, parrafo, parte, ancho, limpia: () => { CACHE.clear(); PARTIDOS.clear(); } };
})();

;
// Fans of Asalto · ADAPTADORES · El tema medieval, pintado por código y en un solo sitio: los colores del juego y las piezas con las que
// se arma la pantalla. Cada material tiene su trabajo: PIEDRA Y HIERRO en los marcos y en las casillas (el Altar, el marcador, los
// carteles de las zonas), PERGAMINO con su sello de lacre en las ventanas, y CINTAS y ESCUDOS en los títulos y en las clases. Los
// botones son gordos, de color y con remaches. Cada pieza se dibuja una vez a su tamaño en un lienzo aparte y se guarda; después solo se
// copia. Todo a píxel entero, sin suavizar. Las ventanas (CSS) reciben las mismas piezas como imágenes: css().
'use strict';
AS.tema = (() => {
  const C = { tinta: '#22140e', perg: '#ecd9a6', perg2: '#d8bf86', perg3: '#b3915a', madera: '#7c4b2a', madera2: '#55301a', madera3: '#a06a3c', oro: '#ffd23a', oro2: '#c8901c',
    piedra: '#dccfa8', piedra2: '#b9a77c', rojo: '#d8402f', naranja: '#f08a2a', verde: '#57b947', azul: '#3f8ae8', celeste: '#8fd0f8', noche: '#141026', crema: '#fff3d6', sangre: '#8a1f24',
    muro: '#786b5a', muro2: '#4c4338', muro3: '#9a8c76', hierro: '#39404f', hierro2: '#1e222c', hierro3: '#7a869e', lacre: '#c22a2a' };
  const CACHE = new Map();
  const rgb = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const tono = (col, k) => hex(rgb(col).map(v => (k < 0 ? v * (1 + k) : v + (255 - v) * k)));   // k < 0 oscurece, k > 0 aclara
  // un número de 0 a 1, siempre el mismo para el mismo punto (para manchas y muescas sin azar de verdad)
  const ruido = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + (s || 0) * 74.7) * 43758.5453; return n - Math.floor(n); };

  function pieza(clave, w, h, pinta) {
    let cv = CACHE.get(clave);
    if (cv) return cv;
    if (CACHE.size > 260) CACHE.clear();
    cv = document.createElement('canvas'); cv.width = Math.max(1, w); cv.height = Math.max(1, h);
    pinta(cv.getContext('2d'), w, h);
    CACHE.set(clave, cv);
    return cv;
  }
  // un rectángulo con las esquinas comidas (n píxeles), relleno
  function chafl(g, x, y, w, h, n, col) {
    g.fillStyle = col;
    g.fillRect(x + n, y, w - n * 2, h); g.fillRect(x, y + n, w, h - n * 2);
  }
  function pintaPergamino(g, w, h) {
    chafl(g, 0, 0, w, h, 4, C.tinta); chafl(g, 2, 2, w - 4, h - 4, 3, C.perg3); chafl(g, 4, 4, w - 8, h - 8, 2, C.perg2); chafl(g, 7, 7, w - 14, h - 14, 2, C.perg);
    for (let y = 8; y < h - 8; y += 2) for (let x = 8; x < w - 8; x += 2) {   // manchas y fibras del papel
      const r = ruido(x >> 3, y >> 3, 1), f = ruido(x, y, 2);
      if (r > 0.86) { g.fillStyle = C.perg2; g.fillRect(x, y, 2, 2); } else if (f > 0.975) { g.fillStyle = C.perg3; g.fillRect(x, y, 2, 1); } else if (f < 0.02) { g.fillStyle = C.crema; g.fillRect(x, y, 2, 1); }
    }
    for (let i = 14; i < w - 14; i += 18) {   // muescas de papel viejo en los bordes
      if (ruido(i, 0, 3) > 0.55) { g.clearRect(i, 0, 4, 2); g.fillStyle = C.tinta; g.fillRect(i, 2, 4, 2); }
      if (ruido(i, 9, 3) > 0.55) { g.clearRect(i, h - 2, 4, 2); g.fillStyle = C.tinta; g.fillRect(i, h - 4, 4, 2); }
    }
  }
  // un remache: de oro en los marcos, de hierro en los botones
  function remache(g, x, y, col) {
    g.fillStyle = C.tinta; g.fillRect(x - 1, y - 1, 8, 8);
    g.fillStyle = col; g.fillRect(x, y, 6, 6);
    g.fillStyle = tono(col, 0.6); g.fillRect(x + 1, y + 1, 2, 2);
    g.fillStyle = tono(col, -0.35); g.fillRect(x + 3, y + 4, 3, 2);
  }
  // los sillares de un muro: hiladas de 16 con las juntas al tresbolillo (cada 36) y la piedra picada; casa consigo mismo cada 72 x 32
  function sillares(g, x0, y0, w, h) {
    for (let y = 0, f = 0; y < h; y += 16, f++) {
      g.fillStyle = C.muro3; g.fillRect(x0, y0 + y, w, 1);
      g.fillStyle = C.muro2; g.fillRect(x0, y0 + y + 14, w, Math.min(2, h - y - 14));
      for (let x = (f % 2 ? 22 : 4); x < w - 2; x += 36) g.fillRect(x0 + x, y0 + y, 2, Math.min(14, h - y));
    }
    for (let y = 2; y < h - 2; y += 3) for (let x = 6; x < w - 6; x += 3) { const r = ruido(x % 72, y % 32, 5); if (r > 0.95) { g.fillStyle = C.muro2; g.fillRect(x0 + x, y0 + y, 3, 1); } else if (r < 0.03) { g.fillStyle = C.muro3; g.fillRect(x0 + x, y0 + y, 2, 1); } }
  }
  // el marco de piedra y hierro: sillares con sus juntas, una pletina de hierro arriba y abajo y una escuadra remachada en cada esquina
  function pintaMarco(g, w, h) {
    chafl(g, 0, 0, w, h, 3, C.tinta); chafl(g, 2, 2, w - 4, h - 4, 2, C.muro);
    sillares(g, 3, 6, w - 6, h - 12);
    for (const y of [2, h - 7]) { g.fillStyle = C.hierro; g.fillRect(3, y, w - 6, 5); g.fillStyle = C.hierro3; g.fillRect(3, y, w - 6, 1); g.fillStyle = C.hierro2; g.fillRect(3, y + 4, w - 6, 1); }
    for (const [x, y, dx, dy] of [[2, 2, 1, 1], [w - 2, 2, -1, 1], [2, h - 2, 1, -1], [w - 2, h - 2, -1, -1]]) {   // las escuadras
      g.fillStyle = C.hierro; g.fillRect(Math.min(x, x + dx * 18), Math.min(y, y + dy * 12), 18, 12); g.fillRect(Math.min(x, x + dx * 12), Math.min(y, y + dy * 18), 12, 18);
      g.fillStyle = C.hierro3; g.fillRect(Math.min(x, x + dx * 18), dy > 0 ? y : y - 12, 18, 1);
      remache(g, dx > 0 ? x + 3 : x - 9, dy > 0 ? y + 3 : y - 9, C.oro);
    }
  }
  function pintaLosa(g, w, h, col) {
    chafl(g, 0, 0, w, h, 3, C.tinta); chafl(g, 2, 2, w - 4, h - 4, 2, col);
    g.fillStyle = tono(col, 0.45); g.fillRect(4, 3, w - 8, 3); g.fillRect(3, 4, 3, h - 8);
    g.fillStyle = tono(col, -0.25); g.fillRect(4, h - 6, w - 8, 3); g.fillRect(w - 6, 4, 3, h - 8);
    for (let y = 8; y < h - 8; y += 3) for (let x = 8; x < w - 8; x += 3) if (ruido(x, y, 7) > 0.93) { g.fillStyle = tono(col, -0.14); g.fillRect(x, y, 3, 2); }
    if (w >= 56 && h >= 56) labra(g, w, h, col);
  }
  // una casilla (las losas grandes): un filete labrado por dentro y un clavo de hierro en cada esquina
  function labra(g, w, h, col) {
    g.fillStyle = tono(col, -0.3); g.fillRect(8, 8, w - 16, 2); g.fillRect(8, 8, 2, h - 16);
    g.fillStyle = tono(col, 0.5); g.fillRect(8, h - 10, w - 16, 2); g.fillRect(w - 10, 8, 2, h - 16);
    for (const [x, y] of [[5, 5], [w - 9, 5], [5, h - 9], [w - 9, h - 9]]) { g.fillStyle = C.hierro2; g.fillRect(x, y, 4, 4); g.fillStyle = C.hierro3; g.fillRect(x, y, 2, 2); }
  }
  // un barrote de hierro (de pie o tumbado, según sus medidas) con un remache cada tanto: la reja del Altar
  function pintaBarrote(g, w, h) {
    const largo = Math.max(w, h), grueso = Math.min(w, h);
    if (h > w) g.transform(0, 1, 1, 0, 0, 0);   // de pie: se pinta tumbado, con los ejes cambiados
    g.fillStyle = C.hierro2; g.fillRect(0, 0, largo, grueso);
    g.fillStyle = C.hierro; g.fillRect(0, 1, largo, grueso - 2);
    g.fillStyle = C.hierro3; g.fillRect(0, 1, largo, 1);
    for (let i = 10; i < largo - 6; i += 30) { g.fillStyle = C.oro2; g.fillRect(i, 1, 4, grueso - 2); g.fillStyle = C.oro; g.fillRect(i, 1, 2, 2); }
  }
  // un escudo de armas: recto arriba y en punta abajo, con la mitad derecha en sombra
  function pintaEscudo(g, w, h, col) {
    const medio = w / 2, recto = Math.round(h * 0.45);
    const ancho = (y, m) => Math.max(0, Math.round((y < recto ? medio : medio * Math.sqrt(Math.max(0, 1 - ((y - recto) / (h - recto)) ** 2))) - m));
    for (let y = 0; y < h; y++) { const a = ancho(y, 0); g.fillStyle = C.tinta; g.fillRect(Math.round(medio) - a, y, a * 2, 1); }
    for (let y = 2; y < h - 3; y++) {
      const a = ancho(y + 2, 3);
      g.fillStyle = col; g.fillRect(Math.round(medio) - a, y, a, 1);
      g.fillStyle = tono(col, -0.25); g.fillRect(Math.round(medio), y, a, 1);
    }
    g.fillStyle = tono(col, 0.5); g.fillRect(4, 3, w - 8, 2);
  }
  // el sello de lacre de las ventanas: una gota de cera roja con su borde, su aro y una espada grabada
  function pintaSello(g, w) {
    const c = w / 2, r = c - 2;
    elipse(g, c, c + 2, r, r, 'rgba(10,6,4,0.45)'); elipse(g, c, c, r, r, C.tinta); elipse(g, c, c, r - 2, r - 2, tono(C.lacre, -0.3)); elipse(g, c, c - 1, r - 4, r - 4, C.lacre);
    for (let i = 0; i < 9; i++) { const a = i * 0.7, x = Math.round(c + Math.cos(a) * (r - 1)) - 3, y = Math.round(c + Math.sin(a) * (r - 1)) - 3; if (ruido(i, 4, 6) > 0.4) { g.fillStyle = C.tinta; g.fillRect(x - 1, y - 1, 8, 8); g.fillStyle = tono(C.lacre, -0.3); g.fillRect(x, y, 6, 6); } }
    elipse(g, c, c - 1, r - 8, r - 8, tono(C.lacre, -0.3)); elipse(g, c, c - 1, r - 10, r - 10, C.lacre);
    g.fillStyle = tono(C.lacre, 0.55); g.fillRect(c - 1, c - 10, 2, 16); g.fillRect(c - 5, c + 1, 10, 2); g.fillRect(c - 2, c + 6, 4, 2);
    g.fillStyle = tono(C.lacre, 0.4); g.fillRect(c - 9, c - 9, 4, 2); g.fillRect(c - 11, c - 7, 2, 3);
  }
  // hundido: false (normal), true (apagado: más bajo y sin sombra) o 'apretado' (como apagado y algo más oscuro: el dedo lo está pulsando)
  function pintaBoton(g, w, h, colBase, hundido) {
    const col = hundido === 'apretado' ? tono(colBase, -0.22) : colBase, y0 = hundido ? 3 : 0, a = h - 5;
    if (!hundido) chafl(g, 1, 5, w - 2, a, 4, 'rgba(10,6,4,0.55)');
    chafl(g, 0, y0, w, a, 4, C.tinta); chafl(g, 2, y0 + 2, w - 4, a - 4, 3, tono(col, -0.3)); chafl(g, 2, y0 + 2, w - 4, a - 9, 3, col);
    g.fillStyle = tono(col, 0.5); g.fillRect(6, y0 + 3, w - 12, 2);
    g.fillStyle = tono(col, 0.75); g.fillRect(7, y0 + 6, 5, 2); g.fillRect(7, y0 + 8, 2, 3);
    if (w >= 90 && h >= 44) for (const [x, y] of [[w - 12, y0 + 6], [6, y0 + a - 14], [w - 12, y0 + a - 14]]) { g.fillStyle = tono(col, -0.55); g.fillRect(x, y, 5, 5); g.fillStyle = tono(col, 0.6); g.fillRect(x, y, 2, 2); }
  }
  function pintaCinta(g, w, h, col) {
    const p = 12;
    g.fillStyle = C.tinta; g.fillRect(0, 6, p + 4, h - 6); g.fillRect(w - p - 4, 6, p + 4, h - 6);
    g.fillStyle = tono(col, -0.4); g.fillRect(2, 8, p, h - 10); g.fillRect(w - p - 2, 8, p, h - 10);
    g.clearRect(0, 6 + Math.floor((h - 6) / 2) - 3, 5, 6); g.clearRect(w - 5, 6 + Math.floor((h - 6) / 2) - 3, 5, 6);
    chafl(g, p - 2, 0, w - p * 2 + 4, h - 6, 2, C.tinta); chafl(g, p, 2, w - p * 2, h - 10, 1, col);
    g.fillStyle = tono(col, 0.4); g.fillRect(p + 2, 3, w - p * 2 - 4, 2);
    g.fillStyle = tono(col, -0.25); g.fillRect(p + 2, h - 12, w - p * 2 - 4, 2);
  }
  // una elipse rellena, a píxel (las losas redondas de los huecos, las sombras)
  function elipse(g, cx, cy, rx, ry, col) {
    g.fillStyle = col;
    for (let dy = -ry; dy < ry; dy += 2) { const m = Math.round(rx * Math.sqrt(1 - ((dy + 1) * (dy + 1)) / (ry * ry))); g.fillRect(Math.round(cx) - m, Math.round(cy) + dy, m * 2, 2); }
  }
  function pintaPapel(g, w, h) {
    g.fillStyle = C.perg; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const f = ruido(x, y, 2); if (f > 0.985) { g.fillStyle = C.perg2; g.fillRect(x, y, 4, 2); } else if (f < 0.008) { g.fillStyle = C.crema; g.fillRect(x, y, 2, 2); } }
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(179,145,90,0.16)'; g.fillRect(Math.round(ruido(i, 1, 9) * (w - 40)), Math.round(ruido(i, 2, 9) * (h - 12)), 28 + Math.round(ruido(i, 3, 9) * 20), 8); }
  }
  const pon = (g, cv, x, y) => { g.drawImage(cv, Math.round(x), Math.round(y)); };
  const R = Math.round;
  return {
    C, tono, ruido, chafl, elipse,
    pergamino: (g, x, y, w, h) => pon(g, pieza(`p${R(w)}x${R(h)}`, R(w), R(h), pintaPergamino), x, y),
    marco: (g, x, y, w, h) => pon(g, pieza(`m${R(w)}x${R(h)}`, R(w), R(h), pintaMarco), x, y),
    barrote: (g, x, y, w, h) => pon(g, pieza(`r${R(w)}x${R(h)}`, R(w), R(h), pintaBarrote), x, y),
    escudo: (g, x, y, w, h, col) => pon(g, pieza(`e${R(w)}x${R(h)}${col}`, R(w), R(h), (c, a, b) => pintaEscudo(c, a, b, col)), x, y),
    losa: (g, x, y, w, h, col) => pon(g, pieza(`l${R(w)}x${R(h)}${col || ''}`, R(w), R(h), (c, a, b) => pintaLosa(c, a, b, col || C.piedra)), x, y),
    boton: (g, x, y, w, h, col, hundido) => pon(g, pieza(`b${R(w)}x${R(h)}${col}${hundido === 'apretado' ? 2 : hundido ? 1 : 0}`, R(w), R(h), (c, a, b) => pintaBoton(c, a, b, col, hundido)), x, y),
    cinta: (g, x, y, w, h, col) => pon(g, pieza(`c${R(w)}x${R(h)}${col}`, R(w), R(h), (c, a, b) => pintaCinta(c, a, b, col)), x, y),
    // una barra (de vida, de progreso): p de 0 a 1
    barra(g, x, y, w, h, p, col, fondo) {
      g.fillStyle = C.tinta; g.fillRect(R(x), R(y), w, h);
      g.fillStyle = fondo || '#4a2a1e'; g.fillRect(R(x) + 2, R(y) + 2, w - 4, h - 4);
      const a = Math.max(0, Math.round((w - 4) * Math.min(1, p)));
      if (a > 0) { g.fillStyle = col; g.fillRect(R(x) + 2, R(y) + 2, a, h - 4); g.fillStyle = tono(col, 0.45); g.fillRect(R(x) + 2, R(y) + 2, a, Math.max(1, Math.floor((h - 4) / 3))); }
    },
    // las piezas como imágenes para las ventanas y el menú (CSS): { '--as-perg': 'url(…)'… }. El pergamino y el marco se estiran por sus
    // bordes; el papel y el muro se repiten de fondo; las cintas son los títulos y las fichas de dificultad; el sello va colgado del título
    css() {
      const url = cv => `url(${cv.toDataURL()})`, cinta = col => url(pieza('c96x46' + col, 96, 46, (g, w, h) => pintaCinta(g, w, h, col)));
      return { '--as-perg': url(pieza('p96x96', 96, 96, pintaPergamino)), '--as-papel': url(pieza('papel', 128, 128, pintaPapel)), '--as-marco': url(pieza('m96x96', 96, 96, pintaMarco)), '--as-muro': url(pieza('muro', 72, 32, (g, w, h) => { g.fillStyle = C.muro; g.fillRect(0, 0, w, h); sillares(g, 0, 0, w, h); })),
        '--as-sello': url(pieza('sello', 44, 46, g => pintaSello(g, 44))), '--as-cinta': cinta(C.sangre), '--as-cinta-d0': cinta(C.verde), '--as-cinta-d1': cinta(C.naranja), '--as-cinta-d2': cinta(C.rojo), '--as-cinta-no': cinta(C.madera) };
    },
    limpia: () => CACHE.clear(),
  };
})();

;
// Fans of Asalto · ADAPTADORES · Los aspectos de héroe de la tienda (ADR 200), con dibujo PROVISIONAL por código hasta que Yoshi dibuje los de
// verdad (tarea #315): el dibujo del héroe recoloreado (giro de matiz, saturación y luz de ASALTO.aspectos[id].tinte) y un adorno de píxeles encima
// de la cabeza (contorno grueso oscuro, como el resto del juego). Solo se pinta: ninguna cifra del combate depende de esto.
// El recoloreado de cada tira se hace una vez y se guarda. AS.pieles.de(tipo) dice qué aspecto lleva un tipo de héroe (lo pone principal.js con los casos).
'use strict';
AS.pieles = (() => {
  const CACHE = {};
  let quien = () => null;
  const contorno = '#2a1a14';
  // los adornos: rectángulos [x, y, ancho, alto, color] en unidades de píxel, con (0, 0) en el centro de lo alto de la cabeza y la y hacia abajo
  const ORO = '#ffd23a', BLANCO = '#fff6ea';
  const ADORNOS = {
    corona: [[-3, -2, 6, 2, ORO], [-3, -4, 1, 2, ORO], [-1, -5, 2, 3, ORO], [2, -4, 1, 2, ORO], [-1, -2, 2, 1, '#e8392c']],
    gorro: [[-3, -2, 6, 2, '#3aa0e8'], [-2, -4, 4, 2, '#3aa0e8'], [-1, -5, 2, 1, '#3aa0e8'], [-3, -1, 6, 1, BLANCO], [-1, -7, 2, 2, BLANCO]],
    lazo: [[-1, -2, 2, 2, '#f06aa0'], [-4, -3, 3, 3, '#f06aa0'], [1, -3, 3, 3, '#f06aa0'], [-1, -2, 2, 1, '#a8243e']],
    casco: [[-3, -3, 6, 3, '#9aa3b2'], [-4, -6, 1, 3, BLANCO], [3, -6, 1, 3, BLANCO], [-1, -4, 2, 1, '#cfd6e2']],
    antifaz: [[-4, 3, 8, 2, '#1c1630'], [-3, 3, 2, 1, BLANCO], [1, 3, 2, 1, BLANCO]],
  };
  const clave = (tipo, piel) => tipo + '|' + piel.id;

  function aHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return [0, 0, l];
    const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  }
  function canal(p, q, t) {
    t = (t + 1) % 1;
    return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
  }
  function deHsl(h, s, l) {
    if (!s) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, k = h / 360;
    return [canal(p, q, k + 1 / 3) * 255, canal(p, q, k) * 255, canal(p, q, k - 1 / 3) * 255];
  }
  // la imagen recoloreada (una copia en un lienzo, del mismo tamaño); si el navegador no deja leer los píxeles, la original
  function imagen(tipo, img, piel) {
    const k = clave(tipo, piel);
    if (CACHE[k]) return CACHE[k];
    const cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true }), t = piel.tinte;
    cv.width = img.width; cv.height = img.height;
    c.drawImage(img, 0, 0);
    try {
      const im = c.getImageData(0, 0, cv.width, cv.height), a = im.data;
      for (let i = 0; i < a.length; i += 4) {
        if (!a[i + 3]) continue;
        const [h, s, l] = aHsl(a[i], a[i + 1], a[i + 2]), v = deHsl((h + t.giro + 360) % 360, Math.min(1, s * t.sat), Math.min(1, l * t.luz));
        a[i] = v[0]; a[i + 1] = v[1]; a[i + 2] = v[2];
      }
      c.putImageData(im, 0, 0);
    } catch (e) { console.warn('aspecto: no se puede recolorear', e); return img; }
    return (CACHE[k] = cv);
  }
  // el adorno, encima de la cabeza. caja: dónde está el dibujo en su primer fotograma ({ x, y, w, h }), d: la tira ({ w, h }), esc: su escala,
  // dy: dónde empieza el fotograma (ya con la escala). Dibuja con el origen en los pies del muñeco
  function adorno(g, piel, caja, d, esc, dy) {
    const hoja = ADORNOS[piel.adorno];
    if (!hoja) return;
    const s = Math.max(2, Math.round(caja.w * esc / 14)), cx = Math.round((caja.x + caja.w / 2 - d.w / 2) * esc), cy = Math.round(dy + caja.y * esc);
    g.save(); g.imageSmoothingEnabled = false;
    for (const [x, y, w, h] of hoja) { g.fillStyle = contorno; g.fillRect(cx + x * s - 2, cy + y * s - 2, w * s + 4, h * s + 4); }
    for (const [x, y, w, h, col] of hoja) { g.fillStyle = col; g.fillRect(cx + x * s, cy + y * s, w * s, h * s); }
    g.restore();
  }
  // para las fichas en HTML: el filtro de CSS que se acerca al recoloreado
  const filtro = piel => `filter:hue-rotate(${piel.tinte.giro}deg) saturate(${piel.tinte.sat}) brightness(${piel.tinte.luz})`;
  return { imagen, adorno, filtro, de: tipo => quien(tipo), pon: f => { quien = f; } };
})();

;
// Fans of Asalto · ADAPTADORES · Los iconos provisionales de los objetos de la tienda que aún no tienen su PNG (los de Yoshi llegarán
// después): un pixel art sencillo dibujado por código, del tamaño de los de verdad. La forma y el color dicen la rareza (común: losa
// de madera clara; raro: rombo azul; épico: escudo naranja), con contorno grueso y la inicial del objeto en grande. En cuanto el PNG
// existe (sprites-datos.js lo lista), dibujos.js usa el de verdad y este deja de salir. La inicial es la del nombre en el idioma de ahora:
// cada idioma guarda sus propios dibujos.
'use strict';
AS.iconosProvisionales = (() => {
  const W = 32, H = 30, TINTA = '#22140e', CREMA = '#fff3d6';
  // por rareza: el relleno y los puntos de su silueta (en una rejilla de 32 x 30)
  const FORMA = [
    { col: '#c8a878', puntos: [[3, 3], [29, 3], [29, 27], [3, 27]] },
    { col: '#3f8ae8', puntos: [[16, 1], [31, 15], [16, 29], [1, 15]] },
    { col: '#f08a2a', puntos: [[3, 2], [29, 2], [29, 16], [16, 29], [3, 16]] },
  ];
  const hechos = {};   // por idioma y nombre
  const objetoDe = nombre => (nombre.startsWith('objeto-') ? ASALTO.objetos[nombre.slice(7)] || null : null);

  function silueta(g, f) {
    g.beginPath();
    f.puntos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = f.col; g.fill();
    g.lineWidth = 3; g.strokeStyle = TINTA; g.stroke();
  }
  function inicial(g, d) {
    const letra = tr(d.nombre).charAt(0).toUpperCase();
    g.font = 'bold 17px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 4; g.strokeStyle = TINTA; g.strokeText(letra, W / 2, H / 2 + 1);
    g.fillStyle = CREMA; g.fillText(letra, W / 2, H / 2 + 1);
  }
  // sin medias tintas: cada píxel se queda entero o se borra, para que parezca pixel art
  function aPixeles(g) {
    const im = g.getImageData(0, 0, W, H), p = im.data;
    for (let i = 3; i < p.length; i += 4) p[i] = p[i] >= 128 ? 255 : 0;
    g.putImageData(im, 0, 0);
  }
  function dibuja(d) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    silueta(g, FORMA[d.rareza] || FORMA[0]);
    inicial(g, d);
    aPixeles(g);
    return c;
  }
  // el lienzo del icono provisional, o null si el nombre no es de un objeto de la tienda
  const idioma = () => (typeof IDIOMA !== 'undefined' && IDIOMA.actual) || 'es';
  const hecho = nombre => hechos[idioma() + '|' + nombre];
  function imagen(nombre) {
    const clave = idioma() + '|' + nombre;
    if (!(clave in hechos)) { const d = objetoDe(nombre); hechos[clave] = d ? { c: dibuja(d), url: null } : null; }
    return hechos[clave] ? hechos[clave].c : null;
  }
  // lo mismo como dirección de imagen, para las ventanas (HTML)
  function url(nombre) {
    if (!imagen(nombre)) return null;
    const h = hecho(nombre);
    if (!h.url) h.url = h.c.toDataURL();
    return h.url;
  }
  return { imagen, url };
})();

;
// Fans of Asalto · ADAPTADORES · Los dibujos: carga las tiras de img/ (pixel art de Yoshi, sacado con herramientas/comfyui/asalto/
// sprites.py) y los iconos, y pinta a cada muñeco en su animación: reposo, andar, ataque, golpe y muerte. Si a un personaje le falta
// algún fotograma, se suple moviendo su dibujo por código. Nunca se voltea un dibujo: los héroes miran a la derecha y los enemigos a
// la izquierda. Todo a su tamaño real (un píxel del dibujo, un píxel del lienzo) o a un múltiplo entero, sin suavizar.
'use strict';
AS.dibujos = (() => {
  const IMG = {}, TINTE = {}, CAJAS = {};
  const conHuella = src => (typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src);   // con su huella o su ?v= (NUCLEO.ruta, ADR 276); en los tests, sin core, tal cual
  const ANIM = {
    reposo: { f: ['reposo-1', 'reposo-2', 'reposo-3'], t: 0.45, bucle: true },
    andar: { f: ['andar-1', 'andar-2', 'andar-3', 'andar-4'], t: 0.12, bucle: true },
    ataque: { f: ['ataque-1', 'ataque-2', 'ataque-3', 'ataque-4', 'ataque-5', 'ataque-6'], t: 0, bucle: false },   // su ritmo lo pone la duración del ataque
    golpe: { f: ['golpe-1', 'golpe-2'], t: 0.22, bucle: false },
    muerte: { f: ['muerte-1', 'muerte-2'], t: 0.22, bucle: false },
  };
  // las tiras de los personajes y las de los héroes superiores (tarea #85), que traen más posturas: cada tira anima con las que tenga
  let TODAS = null;
  const tiras = () => TODAS || (TODAS = { ...AS.DIBUJOS.tiras, ...((AS.SUPERIORES && AS.SUPERIORES.tiras) || {}) });

  function carga(listo) {
    const nombres = [...Object.keys(tiras()), ...AS.DIBUJOS.fondos, ...AS.DIBUJOS.iconos.map(n => 'icono-' + n)];
    let faltan = nombres.length;
    const uno = () => { if (--faltan === 0) listo(); };
    for (const n of nombres) {
      const im = new Image();
      im.onload = () => { IMG[n] = im; uno(); };
      im.onerror = uno;
      im.src = conHuella('img/' + n + '.png');
    }
  }
  const hay = tipo => !!(IMG[tipo] && tiras()[tipo]);
  // la imagen de una tira: la suya o, con un aspecto de la tienda (AS.pieles, ADR 200), su recoloreado
  const fuente = (tipo, piel) => (piel ? AS.pieles.imagen(tipo, IMG[tipo], piel) : IMG[tipo]);
  // la misma tira teñida entera de un color (blanco para el destello del golpe, oro para el Animal Dorado)
  function tenida(tipo, color, fuerza, piel) {
    const clave = tipo + color + (piel ? '|' + piel.id : '');
    if (TINTE[clave]) return TINTE[clave];
    const im = fuente(tipo, piel), cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.width = im.width; cv.height = im.height;
    c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = fuerza; c.fillStyle = color; c.fillRect(0, 0, cv.width, cv.height);
    return (TINTE[clave] = cv);
  }
  // el fotograma de la animación en ese momento, entre las posturas que tiene su tira (sin ninguna, el primero y se mueve por código)
  function cuadro(tipo, anim, tiempo, dura) {
    const d = tiras()[tipo], a = ANIM[anim] || ANIM.reposo, f = a.f.filter(k => d.f.includes(k));
    if (!f.length) return { i: 0, propio: false };
    const paso = a.t || (dura || 0.4) / f.length;
    let i = Math.floor(tiempo / paso);
    i = a.bucle ? i % f.length : Math.min(f.length - 1, i);
    return { i: d.f.indexOf(f[i]), propio: true };
  }
  // el movimiento por código cuando falta el fotograma propio: { dx, dy, giro }
  function suplido(u, hacia) {
    const t = u.tAnim || 0, fase = t + (u.id || 0) * 0.37;
    if (u.anim === 'andar') return { dx: 0, dy: -Math.abs(Math.sin(fase * 11)) * 4, giro: Math.sin(fase * 11) * 0.06 };
    if (u.anim === 'ataque') {
      const p = Math.min(1, t / (u.dura || 0.4)), emb = p < 0.35 ? -p / 0.35 * 0.4 : p < 0.6 ? -0.4 + (p - 0.35) / 0.25 * 1.4 : 1 - (p - 0.6) / 0.4;
      return { dx: emb * 12 * hacia, dy: 0, giro: emb * 0.12 * hacia };
    }
    if (u.anim === 'golpe') return { dx: -4 * hacia, dy: 0, giro: -0.1 * hacia };
    if (u.anim === 'muerte') { const p = Math.min(1, t / 0.5); return { dx: 0, dy: p * 6, giro: -p * 1.4 * hacia }; }
    return { dx: 0, dy: 0, giro: 0 };
  }
  // el movimiento que se suma a sus fotogramas propios: al andar, el bote del paso (AS.bote, acompasado con los fotogramas)
  function propio(u, esc) {
    return { dx: 0, dy: u.anim === 'andar' ? AS.bote(u.tAnim || 0, ANIM.andar.t, esc) : 0, giro: 0 };
  }
  // la tira con la que se pinta a alguien: los campeones de élite tienen la suya, más grande; si faltara, la normal al doble
  function tiraDe(tipo, elite) {
    if (elite && hay(tipo + '-elite')) return { tipo: tipo + '-elite', esc: 1 };
    return { tipo, esc: elite ? 2 : 1 };
  }
  // la tira que se ve de un héroe: la de su aspecto (AS.aspecto: la superior si ha ascendido, la de legendario o la de ser) si está
  // cargada; si no, su respaldo (la superior: mientras no llegue el dibujo del legendario o del ser); y si tampoco, la de su tipo
  function cual(aspecto, tipo) {
    if (!aspecto) return tipo;
    if (hay(aspecto.tira)) return aspecto.tira;
    return aspecto.respaldo && hay(aspecto.respaldo) ? aspecto.respaldo : tipo;
  }
  // los legendarios y los seres (tarea #109), hasta que llegue su dibujo: un aura que late detrás (dorada; la del ser, de dos colores)
  // y unos destellos que giran a su alrededor. En píxeles, sin suavizar
  const AURA = { legendario: ['#ffd23a', '#fff3d6'], ser: ['#ff7a1a', '#5ae0ff'], dios: ['#ffffff', '#ffd23a'] };
  // tarea #156: el dios, hasta que llegue su dibujo (tira «dios-<id>»), lleva detrás rayos de luz blancos y dorados que giran, además
  // del aura (blanca y dorada) y los destellos
  function rayos(g, w, h, t) {
    const cy = -h * 0.42, base = g.globalAlpha, largo = Math.max(w, h) * 0.85;
    for (let i = 0; i < 12; i++) {
      const a = t * 0.6 + i * Math.PI / 6, k = 0.5 + 0.5 * Math.sin(t * 5 + i), ancho = i % 2 ? 4 : 7;
      g.globalAlpha = base * (0.25 + k * 0.35);
      g.fillStyle = i % 2 ? '#ffd23a' : '#ffffff';
      for (let r = w * 0.2; r < largo * (0.75 + k * 0.25); r += 6) g.fillRect(Math.round(Math.cos(a) * r) - ancho / 2, Math.round(cy + Math.sin(a) * r) - ancho / 2, ancho, ancho);
    }
    g.globalAlpha = base;
  }
  function aura(g, aspecto, w, h, t) {
    if (aspecto.dios) rayos(g, w, h, t);
    const col = AURA[aspecto.dios ? 'dios' : aspecto.ser ? 'ser' : 'legendario'], k = 0.5 + Math.sin(t * 4) * 0.5, cy = -h * 0.42, base = g.globalAlpha;
    for (let i = 3; i >= 1; i--) {
      g.globalAlpha = base * (0.3 + k * 0.2) * (4 - i) / 3;
      g.fillStyle = col[i % 2 ? 0 : 1];
      const rx = Math.round(w * (0.26 + i * 0.07) + k * 3), ry = Math.round(h * (0.3 + i * 0.07) + k * 3);
      for (let y = -ry; y <= ry; y += 3) { const a = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); g.fillRect(-a, Math.round(cy + y), a * 2, 3); }
    }
    g.globalAlpha = base;
    for (let i = 0; i < 4; i++) {   // los destellos: cruces de píxeles que giran
      const a = t * 2 + i * Math.PI / 2, x = Math.round(Math.cos(a) * w * 0.42), y = Math.round(cy + Math.sin(a) * h * 0.36), n = (i + Math.floor(t * 6)) % 3 === 0 ? 4 : 2;
      g.fillStyle = col[i % 2]; g.fillRect(x - n, y - 1, n * 2, 2); g.fillRect(x - 1, y - n, 2, n * 2);
    }
  }
  // los emblemas de sus improntas: giran despacio a su alrededor a media altura, pequeños (20 px) y con un halo del color de la clase
  function emblemas(g, lista, x, y, w, h, t) {
    const n = lista.length, L = 20;
    lista.forEach((k, i) => {
      const a = t * 1.6 + i * Math.PI * 2 / n, ex = Math.round(x + Math.cos(a) * w * 0.48), ey = Math.round(y - h * 0.42 + Math.sin(a) * 10);
      const im = IMG['icono-clase-' + k];
      g.fillStyle = ASALTO.clases[k].col; g.globalAlpha *= 0.35;
      g.beginPath(); g.arc(ex, ey, 12, 0, Math.PI * 2); g.fill(); g.globalAlpha /= 0.35;
      if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, ex - L / 2, ey - L / 2, L, L); }
    });
  }
  // la tira con la que se pinta y a qué escala: la de su aspecto o la suya (con la de élite), por la escala propia (seres, Gigante, minimapaches)
  function tiraYEscala(u) {
    const visto = cual(u.aspecto, u.tipo), t = visto === u.tipo ? tiraDe(u.tipo, u.elite) : { tipo: visto, esc: 1 };
    return { tipo: t.tipo, esc: t.esc * (u.escala || 1) };
  }
  // la sombra en el suelo, a píxel
  function sombra(g, w, esc) {
    g.fillStyle = 'rgba(8,4,12,0.4)';
    const rx = Math.round(w * 0.3), ry = Math.max(3, Math.round(4 * esc));
    for (let i = -ry; i <= ry; i++) { const a = Math.round(rx * Math.sqrt(1 - (i * i) / (ry * ry + 0.01))); g.fillRect(-a, i - 1, a * 2, 1); }
  }
  const alfaDe = u => (u.alfa === undefined ? 1 : u.alfa);
  const vivo = u => u.anim !== 'muerte';
  // pinta un muñeco con los pies en (x, y). u: { tipo, aspecto (AS.aspecto, de los héroes), elite, anim, tAnim, dura, lado, alfa, destello (0-1), dorado, id,
  // escala (la de los seres, Gigante y los minimapaches; sin ella, 1) }
  function muneco(g, u, x, y) {
    if (!hay(u.tipo)) return;
    const { tipo, esc } = tiraYEscala(u), d = tiras()[tipo], w = Math.round(d.w * esc), h = Math.round(d.h * esc);
    const f = cuadro(tipo, u.anim, u.tAnim || 0, u.dura), m = f.propio ? propio(u, esc) : suplido(u, u.lado === 'heroe' ? 1 : -1);
    const piel = u.lado === 'heroe' ? AS.pieles.de(u.tipo) : null;   // el aspecto de la tienda que lleva este héroe (solo con lo nuevo abierto)
    const img = u.dorado ? tenida(tipo, '#ffc21a', 0.42, piel) : fuente(tipo, piel), px = Math.round(x + m.dx), py = Math.round(y + m.dy), dy = Math.round(-h + 2 * esc);
    g.save();
    g.globalAlpha = alfaDe(u);
    g.translate(px, py);
    sombra(g, w, esc);
    if (u.aspecto && u.aspecto.legendario && vivo(u)) aura(g, u.aspecto, w, h, performance.now() / 1000 + (u.id || 0) * 0.3);
    if (m.giro) g.rotate(m.giro);
    g.imageSmoothingEnabled = false;
    g.drawImage(img, f.i * d.w, 0, d.w, d.h, Math.round(-w / 2), dy, w, h);
    if (piel && vivo(u)) AS.pieles.adorno(g, piel, caja(tipo), d, esc, dy);
    if (u.destello > 0) { g.globalAlpha *= Math.min(1, u.destello); g.drawImage(tenida(tipo, '#ffffff', 1), f.i * d.w, 0, d.w, d.h, Math.round(-w / 2), dy, w, h); }
    g.restore();
    conEmblemas(g, u, px, py, w, h);
  }
  // los emblemas de sus improntas, si los tiene y no está cayendo
  function conEmblemas(g, u, x, y, w, h) {
    if (!u.aspecto || !u.aspecto.emblemas.length || !vivo(u)) return;
    g.save(); g.globalAlpha = alfaDe(u);
    emblemas(g, u.aspecto.emblemas, x, y, w, h, (u.tAnim || 0) + (u.id || 0));
    g.restore();
  }
  // lo que mide de alto su fotograma (el dibujo deja un poco de aire arriba); escala: la suya, si no es 1
  function alto(tipo, elite, escala) {
    if (!hay(tipo)) return 80;
    const t = tiraDe(tipo, elite);
    return Math.round(tiras()[t.tipo].h * t.esc * (escala || 1));
  }
  const anchoDe = tipo => (hay(tipo) ? tiras()[tipo].w : 60);
  // dónde está de verdad el dibujo dentro de su primer fotograma (la tira deja sitio alrededor para los golpes): { x, y, w, h }
  function caja(tipo) {
    if (CAJAS[tipo]) return CAJAS[tipo];
    const d = tiras()[tipo], cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true });
    cv.width = d.w; cv.height = d.h;
    c.drawImage(IMG[tipo], 0, 0, d.w, d.h, 0, 0, d.w, d.h);
    const a = c.getImageData(0, 0, d.w, d.h).data;
    let x0 = d.w, y0 = d.h, x1 = 0, y1 = 0;
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (a[(y * d.w + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return (CAJAS[tipo] = { x: x0, y: y0, w: Math.max(1, x1 - x0 + 1), h: Math.max(1, y1 - y0 + 1) });
  }
  // el busto de un personaje (su primer fotograma, a su tamaño) dentro de un rectángulo: la cabeza arriba, centrado, y lo que no cabe se corta
  function busto(g, tipo, r, dorado) {
    if (!hay(tipo)) return;
    const d = tiras()[tipo], c = caja(tipo);
    g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
    g.imageSmoothingEnabled = false;
    g.drawImage(dorado ? tenida(tipo, '#ffc21a', 0.42) : IMG[tipo], 0, 0, d.w, d.h, Math.round(r.x + r.w / 2 - c.x - c.w / 2), Math.round(r.y + 2 - c.y + Math.max(0, (r.h - c.h) / 2)), d.w, d.h);
    g.restore();
  }
  // un icono centrado en (x, y), a k veces su tamaño (entero). Devuelve si existe.
  // (un objeto de la tienda sin PNG todavía sale con su icono provisional: iconos-provisionales.js)
  function icono(g, nombre, x, y, k) {
    const im = IMG['icono-' + nombre] || AS.iconosProvisionales.imagen(nombre);
    if (!im) return false;
    const e = Math.max(1, Math.round(k || 1));
    g.imageSmoothingEnabled = false;
    g.drawImage(im, Math.round(x - im.width * e / 2), Math.round(y - im.height * e / 2), im.width * e, im.height * e);
    return true;
  }
  const fondo = nombre => IMG[nombre] || null;
  // para las ventanas (HTML): la ruta del icono, y el estilo CSS que enseña el primer fotograma de un personaje
  const rutaIcono = nombre => (AS.DIBUJOS.iconos.includes(nombre) ? null : AS.iconosProvisionales.url(nombre)) || conHuella('img/icono-' + nombre + '.png');
  function cssRetrato(tipo, k, fotograma) {
    const d = tiras()[tipo];
    if (!d) return '';
    const u = n => `calc(var(--as-u) * ${n * (k || 1)})`;
    return `background-image:url(${conHuella(`img/${tipo}.png`)});width:${u(d.w)};height:${u(d.h)};background-size:${u(d.w * d.f.length)} ${u(d.h)};background-position:${u(-d.w * (fotograma || 0))} 0`;
  }
  return { carga, hay, cual, muneco, alto, anchoDe, caja, busto, icono, fondo, rutaIcono, cssRetrato };
})();

;
// Fans of Asalto · ADAPTADORES · La mazmorra donde se pelea, pintada por código: el suelo de losas con sus grietas y sus huesos, el muro
// del fondo con antorchas, estandartes de Microblizz, cadenas y telarañas, la empalizada de estacas de la izquierda (lo que defienden
// los héroes) y la oscuridad de la derecha, por donde entran los enemigos. Cada zona tiene su tema: 'sotano' (piedra y musgo),
// 'oficina' (parqué, alfombra roja y retratos del CEO) y 'nube' (metal, circuitos encendidos y armarios de servidores).
// El fondo se pinta una vez por tamaño y se guarda; las llamas, los ojos de la oscuridad y las luces se mueven en cada fotograma.
'use strict';
AS.mazmorra = (() => {
  const T = AS.tema, C = T.C, MURO = 96, CACHE = new Map();
  const TEMAS = {
    sotano:  { suelo: '#5d6382', junta: '#3b3f58', muro: '#4a4f6e', muro2: '#2a2d44', brillo: '#7c84a8', detalle: '#4f9a52', tela: '#2a62c8', luz: [255, 170, 70], llama: ['#ffd23a', '#ff8a2a', '#e8402a'] },
    oficina: { suelo: '#8a5a36', junta: '#4d2f1c', muro: '#3d5a4a', muro2: '#24382e', brillo: '#c8901c', detalle: '#c8901c', tela: '#a8242a', luz: [255, 190, 110], llama: ['#fff3a0', '#ffd23a', '#f08a2a'] },
    nube:    { suelo: '#2c4a56', junta: '#18303a', muro: '#243a4a', muro2: '#142530', brillo: '#3f6a78', detalle: '#3fe0d8', tela: '#1c8a9a', luz: [90, 230, 255], llama: ['#e0ffff', '#6ff0ff', '#2aa8e0'] },
  };
  // dónde van las antorchas del muro (parte del ancho): a la izquierda, del lado de los héroes; la derecha se queda a oscuras
  const ANTORCHAS = [0.13, 0.4, 0.67], ESTANDARTES = [0.265, 0.535];
  const px = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  // el suelo de la arena dentro de su rectángulo: dónde empieza (bajo el muro) y cuánto mide de alto
  const suelo = h => ({ y0: MURO + 30, alto: h - MURO - 30 - 14 });

  /* ---------- el suelo ---------- */
  function losas(g, w, h, t) {
    const L = 44;
    px(g, t.junta, 0, MURO, w, h - MURO);
    for (let fy = 0, y = MURO; y < h; y += L, fy++) for (let x = (fy % 2 ? -L / 2 : 0); x < w; x += L) {
      const r = T.ruido(x, y, 11), col = T.tono(t.suelo, (r - 0.5) * 0.26);
      px(g, col, x + 2, y + 2, L - 2, L - 2);
      px(g, T.tono(col, 0.2), x + 2, y + 2, L - 2, 2); px(g, T.tono(col, 0.1), x + 2, y + 2, 2, L - 2);
      px(g, T.tono(col, -0.18), x + 2, y + L - 2, L - 2, 2); px(g, T.tono(col, -0.12), x + L - 2, y + 2, 2, L - 2);
      if (r > 0.8) { px(g, t.junta, x + 10 + r * 14, y + 12, 2, 12); px(g, t.junta, x + 12 + r * 14, y + 22, 8, 2); px(g, t.junta, x + 18 + r * 14, y + 24, 2, 6); }   // una grieta
      if (r < 0.14) { px(g, t.detalle, x + 6, y + L - 8, 8, 4); px(g, t.detalle, x + 10, y + L - 12, 4, 4); px(g, T.tono(t.detalle, 0.3), x + 8, y + L - 8, 2, 2); }   // musgo, oro o un circuito
    }
  }
  // manchas de humedad: unas elipses de sombra, siempre en el mismo sitio
  function manchas(g, w, h) {
    const S = suelo(h);
    for (let i = 0; i < 7; i++) {
      const cx = T.ruido(i, 3, 31) * w, cy = S.y0 + T.ruido(i, 7, 32) * S.alto, rx = 26 + T.ruido(i, 1, 33) * 40, ry = rx * 0.4;
      for (let dy = -ry; dy <= ry; dy += 2) { const m = rx * Math.sqrt(1 - (dy / ry) * (dy / ry)); px(g, 'rgba(10,8,24,0.13)', cx - m, cy + dy, Math.round(m * 2), 2); }
    }
  }
  const HUESOS = [[0.66, 0.06], [0.93, 0.5], [0.5, 0.97]], PIEDRAS = [[0.57, 0.3], [0.84, 0.8], [0.4, 0.62], [0.74, 0.03]];
  function calavera(g, x, y) {
    px(g, C.tinta, x - 2, y - 2, 16, 14); px(g, '#d8cfb4', x, y, 12, 8); px(g, '#d8cfb4', x + 2, y + 8, 8, 2); px(g, '#fff3d6', x + 2, y, 6, 2);
    px(g, C.tinta, x + 2, y + 3, 3, 3); px(g, C.tinta, x + 7, y + 3, 3, 3); px(g, C.tinta, x + 5, y + 8, 2, 2);
    px(g, C.tinta, x + 14, y + 6, 14, 6); px(g, '#d8cfb4', x + 16, y + 8, 10, 2); px(g, '#d8cfb4', x + 24, y + 6, 2, 6);   // un hueso al lado
  }
  function piedra(g, x, y, t) { px(g, C.tinta, x - 2, y - 2, 14, 10); px(g, T.tono(t.suelo, -0.35), x, y, 10, 6); px(g, T.tono(t.suelo, 0.25), x, y, 6, 2); }
  function trastos(g, w, h, t, tema) {
    const S = suelo(h);
    for (const [a, b] of PIEDRAS) piedra(g, w * a, S.y0 + S.alto * b, t);
    if (tema === 'sotano') for (const [a, b] of HUESOS) calavera(g, w * a, S.y0 + S.alto * b);
    if (tema === 'oficina') alfombra(g, w, h);
    if (tema === 'nube') for (let y = MURO + 22; y < h; y += 88) { px(g, t.detalle, 0, y, w, 2); for (let x = 30; x < w; x += 120) { px(g, t.detalle, x, y - 20, 2, 20); px(g, '#e0ffff', x - 2, y - 24, 6, 6); } }
  }
  function alfombra(g, w, h) {
    const S = suelo(h), a = Math.round(S.alto * 0.4), y = S.y0 + Math.round((S.alto - a) / 2);
    px(g, '#5a1418', 0, y, w, a); px(g, '#8a1f24', 0, y + 4, w, a - 8); px(g, '#c8901c', 0, y + 8, w, 2); px(g, '#c8901c', 0, y + a - 10, w, 2);
    for (let x = 12; x < w; x += 36) { px(g, '#a8242a', x, y + 16, 12, 2); px(g, '#a8242a', x + 18, y + a - 18, 12, 2); }
  }

  /* ---------- el muro ---------- */
  function ladrillos(g, w, t) {
    px(g, t.muro2, 0, 0, w, MURO);
    for (let fy = 0, y = 6; y < MURO - 14; y += 20, fy++) for (let x = (fy % 2 ? -22 : 0); x < w; x += 44) {
      const r = T.ruido(x, y, 13), col = r < 0.1 ? T.tono(t.detalle, -0.45) : T.tono(t.muro, (r - 0.5) * 0.26);
      px(g, col, x + 2, y, 40, 18); px(g, T.tono(col, 0.24), x + 2, y, 40, 2); px(g, T.tono(col, -0.25), x + 2, y + 16, 40, 2);
      if (r > 0.86) { px(g, t.muro2, x + 12, y + 4, 2, 8); px(g, t.muro2, x + 14, y + 10, 6, 2); }
    }
    for (let i = 0; i < 4; i++) px(g, `rgba(6,4,14,${0.55 - i * 0.13})`, 0, i * 4, w, 4);              // el techo, en sombra
    px(g, C.tinta, 0, MURO - 12, w, 12); px(g, t.brillo, 0, MURO - 12, w, 2); px(g, T.tono(t.muro, -0.2), 0, MURO - 10, w, 4);   // el zócalo
    for (let i = 0; i < 6; i++) px(g, `rgba(6,4,14,${0.34 - i * 0.055})`, 0, MURO + i * 4, w, 4);     // la sombra del muro en el suelo
  }
  const EME = ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X'];
  // un estandarte de Microblizz colgado del muro, con su M
  function estandarte(g, x, col) {
    const a = 34, y = 12;
    px(g, C.tinta, x - a / 2 - 6, y - 4, a + 12, 8); px(g, C.oro2, x - a / 2 - 4, y - 2, a + 8, 4); px(g, C.oro, x - a / 2 - 4, y - 2, a + 8, 1);
    px(g, C.tinta, x - a / 2 - 2, y + 4, a + 4, 44); px(g, col, x - a / 2, y + 4, a, 42);
    for (let i = 0; i < 6; i++) { px(g, C.tinta, x - a / 2 - 2 + i * 3, y + 48 + i * 3, a + 4 - i * 6, 3); px(g, col, x - a / 2 + i * 3, y + 46 + i * 3, a - i * 6, 3); }   // acaba en punta
    px(g, T.tono(col, 0.3), x - a / 2, y + 4, 4, 42); px(g, T.tono(col, -0.3), x + a / 2 - 6, y + 4, 6, 42);
    px(g, C.oro, x - a / 2, y + 6, a, 2);
    EME.forEach((fila, j) => [...fila].forEach((c, i) => { if (c === 'X') { px(g, C.tinta, x - 9 + i * 4, y + 17 + j * 4, 4, 5); px(g, C.oro, x - 10 + i * 4, y + 16 + j * 4, 4, 4); } }));
  }
  function cadena(g, x, largo) {
    for (let y = 0, i = 0; y < largo; y += 6, i++) { if (i % 2) { px(g, C.tinta, x - 2, y, 4, 7); px(g, '#8f96b4', x - 1, y + 1, 2, 5); } else { px(g, C.tinta, x - 4, y + 1, 8, 5); px(g, '#6b7190', x - 3, y + 2, 6, 3); px(g, C.tinta, x - 1, y + 3, 2, 1); } }
    px(g, C.tinta, x - 6, largo, 12, 12); px(g, '#8f96b4', x - 4, largo + 2, 8, 8); px(g, C.tinta, x - 2, largo + 4, 4, 4);   // el grillete
  }
  function telarana(g, x, y, d) {
    g.fillStyle = 'rgba(255,243,214,0.32)';
    for (let i = 0; i < 9; i++) { g.fillRect(x + d * i * 4, y + i * 4, 3, 3); g.fillRect(x + d * i * 5, y + i, 3, 2); g.fillRect(x + d * i, y + i * 5, 2, 3); }
    for (const r of [16, 30]) for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; g.fillRect(Math.round(x + d * Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 3, 2); }
  }
  function antorcha(g, x) {
    px(g, C.tinta, x - 9, 40, 18, 8); px(g, '#6b7190', x - 7, 42, 14, 4); px(g, '#8f96b4', x - 7, 42, 14, 1);          // el aro de hierro
    px(g, C.tinta, x - 5, 46, 10, 24); px(g, '#8a5a2a', x - 3, 46, 6, 22); px(g, '#b0783a', x - 3, 46, 2, 22);        // el mango
    px(g, C.tinta, x - 7, 36, 14, 6); px(g, C.oro2, x - 5, 38, 10, 2);                                              // el cuenco
  }
  function cuadro(g, x) {   // el retrato del CEO, con su marco de oro
    px(g, C.tinta, x - 22, 12, 44, 52); px(g, C.oro, x - 20, 14, 40, 48); px(g, C.oro2, x - 20, 58, 40, 4); px(g, '#2a4a6a', x - 16, 18, 32, 40);
    px(g, '#f0c8a0', x - 6, 26, 12, 12); px(g, '#22140e', x - 6, 24, 12, 4); px(g, '#22140e', x - 10, 40, 20, 18); px(g, '#fff3d6', x - 2, 40, 4, 8); px(g, '#d8402f', x - 1, 42, 2, 10);
  }
  function armario(g, x) {  // un armario de servidores
    px(g, C.tinta, x, 10, 36, 68); px(g, '#1c2c38', x + 2, 12, 32, 64);
    for (let y = 16; y < 72; y += 8) { px(g, '#0e1820', x + 4, y, 28, 5); px(g, '#2a4656', x + 4, y, 28, 1); }
  }
  function muro(g, w, t, tema) {
    ladrillos(g, w, t);
    if (tema === 'oficina') { px(g, T.tono(t.muro, -0.35), 0, MURO - 34, w, 22); px(g, C.oro2, 0, MURO - 36, w, 2); for (let x = 8; x < w; x += 52) px(g, T.tono(t.muro, -0.5), x, MURO - 30, 40, 14); for (const p of ESTANDARTES) cuadro(g, Math.round(w * p)); }
    else if (tema === 'nube') for (const p of [0.235, 0.3, 0.505, 0.57, 0.78, 0.86]) armario(g, Math.round(w * p) - 18);
    else { for (const p of ESTANDARTES) estandarte(g, Math.round(w * p), t.tela); cadena(g, Math.round(w * 0.8), 34); cadena(g, Math.round(w * 0.9), 20); }
    telarana(g, 22, 2, 1); telarana(g, w - 4, 2, -1);
    for (const p of ANTORCHAS) antorcha(g, Math.round(w * p));
  }

  /* ---------- los bordes ---------- */
  function bordes(g, w, h) {
    // la empalizada de la izquierda: estacas afiladas que apuntan al enemigo, atadas con una cuerda. Es lo que no deben cruzar
    for (let y = MURO - 16, i = 0; y < h; y += 22, i++) {
      const a = 16 + (i % 2) * 4;
      px(g, C.tinta, 0, y, a + 2, 24); px(g, C.madera, 0, y + 2, a, 20); px(g, C.madera3, 0, y + 2, a, 4); px(g, C.madera2, 0, y + 16, a, 6);
      px(g, C.tinta, a + 2, y + 4, 4, 16); px(g, C.madera, a, y + 6, 4, 12); px(g, C.tinta, a + 6, y + 8, 3, 8); px(g, C.madera3, a + 4, y + 10, 3, 4);
      px(g, C.madera2, 4 + (i % 3) * 3, y + 9, 6, 2);
    }
    px(g, C.tinta, 6, MURO - 16, 7, h); px(g, '#c9a66b', 7, MURO - 16, 4, h);
    for (let y = MURO - 8; y < h; y += 22) { px(g, C.tinta, 4, y, 11, 7); px(g, '#e0c48a', 6, y + 2, 7, 3); }
    // la oscuridad de la derecha: de ahí salen
    for (let i = 0; i < 12; i++) px(g, `rgba(4,2,10,${0.7 - i * 0.058})`, w - 8 - i * 8, MURO - 12, 8, h - MURO + 12);
    for (let i = 0; i < 4; i++) px(g, `rgba(4,2,10,${0.4 - i * 0.1})`, 0, h - 4 - i * 4, w, 4);
  }
  function fondo(tema, w, h) {
    const clave = tema + w + 'x' + h;
    let cv = CACHE.get(clave);
    if (cv) return cv;
    if (CACHE.size > 6) CACHE.clear();
    cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), t = TEMAS[tema] || TEMAS.sotano;
    losas(g, w, h, t); manchas(g, w, h); trastos(g, w, h, t, tema); muro(g, w, t, tema); bordes(g, w, h);
    CACHE.set(clave, cv);
    return cv;
  }
  function llamas(g, tema, x, y, w, t) {
    const c = (TEMAS[tema] || TEMAS.sotano).llama;
    for (let i = 0; i < ANTORCHAS.length; i++) {
      const fx = x + Math.round(w * ANTORCHAS[i]), fy = y + 38, k = Math.floor(t * 9 + i * 3) % 3, d = (Math.floor(t * 6 + i) % 3) - 1;
      px(g, c[2], fx - 7, fy - 12 - k, 14, 12 + k); px(g, c[2], fx - 5 + d * 2, fy - 18 - k * 2, 8, 8);
      px(g, c[1], fx - 5, fy - 14 - k, 10, 12 + k); px(g, c[1], fx - 3 + d, fy - 20 - k, 4, 6);
      px(g, c[0], fx - 3, fy - 10 - k, 6, 8); px(g, '#fff3d6', fx - 1, fy - 6, 2, 4);
      if ((Math.floor(t * 5 + i * 2) % 4) === 0) px(g, c[0], fx - 8 + ((i * 7 + Math.floor(t * 5)) % 16), fy - 26 - (Math.floor(t * 20) % 10), 2, 2);   // una chispa que sube
    }
  }
  // en la oscuridad de la derecha, ojos rojos que parpadean mientras esperan (n: cuántos pares, según los que vienen)
  function ojos(g, x, y, w, h, t, n) {
    const S = suelo(h);
    for (let i = 0; i < Math.min(7, n); i++) {
      if (Math.floor(t * 1.3 + T.ruido(i, 2, 41) * 9) % 5 === 0) continue;   // parpadea
      const ex = x + w - 12 - T.ruido(i, 4, 42) * 34, ey = y + S.y0 + T.ruido(i, 9, 43) * (S.alto - 20);
      px(g, '#ff5a3a', ex, ey, 3, 3); px(g, '#ff5a3a', ex + 7, ey, 3, 3); px(g, '#ffd0a0', ex + 1, ey, 1, 1); px(g, '#ffd0a0', ex + 8, ey, 1, 1);
    }
  }
  // pinta la mazmorra en el rectángulo de la arena. t: el reloj (para las llamas); acechan: cuántos esperan en la oscuridad
  function pinta(g, tema, x, y, w, h, t, acechan) {
    g.drawImage(fondo(tema, w, h), x, y);
    llamas(g, tema, x, y, w, t);
    if (acechan) ojos(g, x, y, w, h, t, acechan);
    if (tema === 'nube') for (let i = 0; i < 9; i++) if (Math.floor(t * 4 + i * 1.7) % 3) px(g, i % 2 ? '#6ff0ff' : '#7ad84a', x + Math.round(w * [0.235, 0.3, 0.505, 0.57, 0.78, 0.86][i % 6]) - 12 + (i % 3) * 8, y + 18 + (i % 5) * 8, 3, 2);
  }
  // las luces para la capa de luces: las antorchas (con su parpadeo) y el resplandor rojo de la oscuridad de la derecha
  function luces(tema, x, y, w, h, t) {
    const col = (TEMAS[tema] || TEMAS.sotano).luz, S = suelo(h);
    const lista = ANTORCHAS.map((p, i) => ({ x: x + w * p, y: y + 30, r: 210 + Math.sin(t * 9 + i * 2.1) * 12 + Math.sin(t * 23 + i) * 6, col, a: 0.85 + Math.sin(t * 13 + i * 4) * 0.08 }));
    lista.push({ x: x + w + 30, y: y + S.y0 + S.alto / 2, r: 230 + Math.sin(t * 1.7) * 20, col: [255, 60, 40], a: 0.3 + Math.sin(t * 1.7) * 0.06 });
    return lista;
  }
  return { MURO, suelo, pinta, luces };
})();

;
// Fans of Asalto · ADAPTADORES · Los efectos: lo que hace que cada golpe, cada línea y cada premio se note. Chispas, números que saltan,
// ondas, rayos, columnas de luz al invocar, monedas que vuelan al contador, destellos de pantalla y temblores. Lo que es dibujo de
// píxeles se pinta en el lienzo pequeño (pinta); lo que es luz se le pasa a la capa de luces (luces). No decide nada del juego.
// Los hechizos de las clases (hechizos.js) usan además cortes, nubes, burbujas de escudo, cruces de cura y estelas, y los efectos de los
// objetos en la batalla, confeti de colores y estrellitas que dan vueltas (atontado). Para el móvil hay
// topes (TOPE): pasado el de partículas se va la más vieja, y la capa de luces nunca recibe más de TOPE.luces.
'use strict';
AS.fx = (() => {
  const P = [], N = [], O = [], R = [], M = [], L = [], C = [], K = [], U = [], S = [];
  const TOPE = Object.freeze({ particulas: 240, luces: 56, cortes: 24, nubes: 40, burbujas: 16 });
  let sacudida = 0, destello = { a: 0, col: '#ffffff' }, lento = 0;
  const azar = (a, b) => a + Math.random() * (b - a);   // solo adorno: no cambia la partida
  // mete algo en una lista con tope: si está llena se va lo más viejo
  const pon = (lista, x, tope) => { if (lista.length >= tope) lista.shift(); lista.push(x); };
  const parti = p => pon(P, p, TOPE.particulas);

  function chispas(x, y, n, col, fuerza, luz) {
    const f = fuerza || 120;
    for (let i = 0; i < n; i++) { const a = azar(0, Math.PI * 2), v = azar(f * 0.3, f); parti({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * 0.4, g: 420, t: 0, vida: azar(0.3, 0.7), col, tam: Math.random() < 0.3 ? 4 : 2, luz }); }
  }
  // hacia arriba, lentas: brasas, bolas de luz, purpurina
  function brasas(x, y, n, col, ancho) {
    for (let i = 0; i < n; i++) parti({ x: x + azar(-ancho, ancho), y: y + azar(-6, 6), vx: azar(-14, 14), vy: azar(-90, -30), g: -30, t: 0, vida: azar(0.5, 1.1), col, tam: Math.random() < 0.4 ? 4 : 2, luz: true });
  }
  const numero = (x, y, txt, col, tam) => { N.push({ x: x + azar(-8, 8), y, txt: String(txt), col: col || '#ffffff', tam: tam || 32, t: 0, vida: 0.8 }); if (N.length > 70) N.shift(); };
  const onda = (x, y, r, col) => { O.push({ x, y, r, col: col || '#ffd23a', t: 0, vida: 0.4 }); };
  // un rayo quebrado de (x1, y1) a (x2, y2); grueso: el ancho del trazo (4 de normal, 2 en las ramas)
  function rayo(x1, y1, x2, y2, col, grueso) {
    const pts = [[x1, y1]], n = 5;
    for (let i = 1; i < n; i++) pts.push([x1 + (x2 - x1) * i / n + azar(-12, 12), y1 + (y2 - y1) * i / n + azar(-12, 12)]);
    pts.push([x2, y2]);
    R.push({ pts, t: 0, vida: 0.22, col: col || '#bff4ff', grueso: grueso || 4 });
    if (R.length > 30) R.shift();
    luz(x2, y2, 90, [150, 230, 255], 0.25);
  }
  /* ---------- lo de los hechizos de las clases ---------- */
  // un corte rápido (asesino): una raya que se estira de golpe en el ángulo `ang` y se apaga
  const corte = (x, y, ang, largo, col) => pon(K, { x, y, ang, largo, col: col || '#ffffff', t: 0, vida: 0.22 }, TOPE.cortes);
  // una nube de maldición (brujo): bocanadas que crecen y suben despacio
  function nube(x, y, n, col) {
    for (let i = 0; i < n; i++) pon(U, { x: x + azar(-18, 18), y: y + azar(-10, 10), vx: azar(-10, 10), vy: azar(-22, -8), r: azar(5, 9), col, t: -i * 0.05, vida: azar(0.7, 1.1) }, TOPE.nubes);
  }
  // la burbuja de escudo (tanque): un anillo de cuadritos que brilla y se apaga
  const burbuja = (x, y, r, col) => pon(S, { x, y, r, col: col || '#8fd0f8', t: 0, vida: 0.45 }, TOPE.burbujas);
  // cruces de cura (sanador): suben flotando
  function cruces(x, y, n, col) {
    for (let i = 0; i < n; i++) parti({ x: x + azar(-16, 16), y: y + azar(-8, 8), vx: azar(-8, 8), vy: azar(-70, -40), g: 0, t: -i * 0.06, vida: azar(0.6, 0.9), col, tam: 2, forma: 'cruz', luz: false });
  }
  // confeti de colores (Bomba de confeti): papelitos que saltan y caen despacio
  const COLORES_CONFETI = ['#ff5a5a', '#ffd23a', '#57b947', '#3f8ae8', '#ff7ad9', '#2fd6c6', '#ff8c1a'];
  function confeti(x, y, n, fuerza) {
    for (let i = 0; i < n; i++) {
      const a = azar(-Math.PI, 0), v = azar(fuerza * 0.4, fuerza);
      parti({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, t: 0, vida: azar(0.8, 1.3), col: COLORES_CONFETI[i % COLORES_CONFETI.length], tam: 3, forma: 'confeti', luz: false });
    }
  }
  // estrellitas que dan vueltas sobre un punto (atontado): n en corro, durante `dura` segundos
  function estrellas(x, y, n, col, dura) {
    for (let i = 0; i < n; i++) parti({ x, y, vx: 0, vy: 0, g: 0, t: 0, vida: dura || 1, col, tam: 3, forma: 'estrella', orbita: { cx: x, cy: y, r: 26, a: i * Math.PI * 2 / n, w: 5 } });
  }
  // la estela de un proyectil: un punto quieto que se apaga enseguida
  const estela = (x, y, col, tam) => parti({ x: x + azar(-1, 1), y: y + azar(-1, 1), vx: 0, vy: 0, g: 0, t: 0, vida: 0.22, col, tam: tam || 2 });
  // una columna de luz (al invocar, al ascender): sube desde (x, y)
  const columna = (x, y, col, alto) => { C.push({ x, y, col: col || [255, 220, 120], alto: alto || 260, t: 0, vida: 0.7 }); };
  // monedas que vuelan desde (x, y) hasta (tx, ty); al llegar llaman a `llega`
  function monedas(x, y, n, tx, ty, llega) {
    for (let i = 0; i < Math.min(n, 14); i++) M.push({ x0: x + azar(-14, 14), y0: y + azar(-14, 14), tx, ty, t: -i * 0.04, vida: azar(0.45, 0.7), arco: azar(30, 90), llega: i === 0 ? llega : null });
  }
  // una luz que se apaga sola. col: [r, g, b]
  function luz(x, y, r, col, vida) { L.push({ x, y, r, col, t: 0, vida: vida || 0.4 }); if (L.length > 40) L.shift(); }
  const sacude = m => { sacudida = Math.max(sacudida, m); };
  const fogonazo = (a, col) => { destello = { a: Math.max(destello.a, a), col: col || '#ffffff' }; };
  const frena = s => { lento = Math.max(lento, s); };   // un instante a cámara lenta (el golpe final)

  // una partícula avanza: en corro si da vueltas (estrellas), y si no, con su velocidad y su gravedad
  function mueve(p, dt) {
    const o = p.orbita;
    if (o) { o.a += o.w * dt; p.x = o.cx + Math.cos(o.a) * o.r; p.y = o.cy + Math.sin(o.a) * o.r * 0.35; return; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  }
  const vive = (lista, dt) => { for (let i = lista.length - 1; i >= 0; i--) { lista[i].t += dt; if (lista[i].t >= lista[i].vida) lista.splice(i, 1); } };
  function avanza(dt) {
    for (const p of P) if (p.t >= 0) mueve(p, dt);
    for (const n of N) n.y -= 46 * dt;
    for (const m of M) if (m.t + dt >= m.vida && m.llega) { m.llega(); m.llega = null; }
    for (const u of U) if (u.t >= 0) { u.x += u.vx * dt; u.y += u.vy * dt; }
    for (const l of [P, N, O, R, M, L, C, K, U, S]) vive(l, dt);
    sacudida = Math.max(0, sacudida - dt * 40); destello.a = Math.max(0, destello.a - dt * 2.4); lento = Math.max(0, lento - dt);
  }
  // el desplazamiento del temblor de este fotograma (en píxeles enteros)
  const temblor = () => (sacudida > 0.5 ? { x: Math.round(azar(-sacudida, sacudida)), y: Math.round(azar(-sacudida, sacudida)) } : { x: 0, y: 0 });
  const velocidad = () => (lento > 0 ? 0.25 : 1);

  function pinta(g) {
    // las columnas de luz: un haz de píxeles que se estrecha y se apaga
    for (const c of C) {
      const k = c.t / c.vida, a = Math.sin(Math.min(1, k * 1.2) * Math.PI), w = Math.max(2, Math.round(24 * (1 - k * 0.6)));
      g.globalAlpha = a * 0.45; g.fillStyle = `rgb(${c.col[0]},${c.col[1]},${c.col[2]})`; g.fillRect(Math.round(c.x) - w, Math.round(c.y - c.alto), w * 2, c.alto);
      g.globalAlpha = a * 0.75; g.fillStyle = '#fffbe8'; g.fillRect(Math.round(c.x) - Math.round(w / 3), Math.round(c.y - c.alto), Math.round(w / 3) * 2, c.alto);
    }
    g.globalAlpha = 1;
    for (const o of O) { const k = o.t / o.vida, r = o.r * (0.3 + k * 0.7); g.globalAlpha = 1 - k; g.strokeStyle = o.col; g.lineWidth = 4; g.beginPath(); g.arc(Math.round(o.x), Math.round(o.y), r, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha = 1;
    pintaNubes(g); pintaBurbujas(g); pintaCortes(g);
    for (const r of R) { g.strokeStyle = r.col; g.lineWidth = r.grueso; g.beginPath(); r.pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = r.grueso / 2; g.stroke(); }
    for (const p of P) { if (p.t < 0) continue; g.globalAlpha = Math.min(1, (p.vida - p.t) * 4); g.fillStyle = p.col; cuadro(g, p); }
    g.globalAlpha = 1;
    for (const m of M) {
      if (m.t < 0) continue;
      const k = m.t / m.vida, e = k * k * (3 - 2 * k), x = m.x0 + (m.tx - m.x0) * e, y = m.y0 + (m.ty - m.y0) * e - Math.sin(k * Math.PI) * m.arco;
      g.fillStyle = '#22140e'; g.fillRect(Math.round(x) - 5, Math.round(y) - 5, 10, 10); g.fillStyle = '#ffd23a'; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 6); g.fillStyle = '#fff3d6'; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 2, 2);
    }
    for (const n of N) { const k = n.t / n.vida; g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; AS.texto.pinta(g, n.txt, n.x, n.y, { t: n.tam, col: n.col, ancla: 'c' }); }
    g.globalAlpha = 1;
  }
  // cómo se pinta cada forma de partícula (sin forma: un cuadrado). x, y en píxeles enteros; t, su tamaño
  const FORMAS = {
    cruz: (g, x, y, t) => { g.fillRect(x - t, y - t * 3, t * 2, t * 6); g.fillRect(x - t * 3, y - t, t * 6, t * 2); },
    // una estrellita de 5 puntas en píxeles, con el centro blanco
    estrella: (g, x, y, t) => { g.fillRect(x - t, y - t * 3, t * 2, t * 6); g.fillRect(x - t * 3, y - t, t * 6, t * 2); g.fillRect(x - t * 2, y + t, t, t * 2); g.fillRect(x + t, y + t, t, t * 2); g.fillStyle = '#ffffff'; g.fillRect(x - t / 2, y - t / 2, t, t); },
    // un papelito que gira: a ratos ancho, a ratos estrecho
    confeti: (g, x, y, t, p) => { const ancho = Math.sin(p.t * 14 + p.x) > 0; g.fillRect(x, y, ancho ? t * 2 : t, ancho ? t : t * 2); },
  };
  // una partícula: un cuadrado o la forma que lleve
  function cuadro(g, p) {
    const x = Math.round(p.x), y = Math.round(p.y);
    if (FORMAS[p.forma]) FORMAS[p.forma](g, x, y, p.tam, p); else g.fillRect(x, y, p.tam, p.tam);
  }
  // un disco hecho de tres rectángulos (redondo pero en píxeles)
  function disco(g, x, y, r) {
    const a = Math.round(r), b = Math.round(r * 0.7), c = Math.round(r * 0.4);
    g.fillRect(x - a, y - c, a * 2, c * 2); g.fillRect(x - b, y - b, b * 2, b * 2); g.fillRect(x - c, y - a, c * 2, a * 2);
  }
  function pintaNubes(g) {
    for (const u of U) {
      if (u.t < 0) continue;
      const k = u.t / u.vida, x = Math.round(u.x), y = Math.round(u.y), r = u.r * (1 + k * 0.8);
      g.globalAlpha = 0.75 * (1 - k); g.fillStyle = '#22140e'; disco(g, x, y + 2, r + 2);
      g.fillStyle = u.col; disco(g, x, y, r);
      g.globalAlpha = 0.6 * (1 - k); g.fillStyle = '#e8ffd0'; g.fillRect(x - Math.round(r / 2), y - Math.round(r / 2), 2, 2);
    }
    g.globalAlpha = 1;
  }
  function pintaBurbujas(g) {
    for (const b of S) {
      const k = b.t / b.vida, r = b.r * (0.85 + k * 0.25), n = 16, gira = k * 1.2;
      g.globalAlpha = 0.18 * (1 - k); g.fillStyle = b.col; disco(g, Math.round(b.x), Math.round(b.y), r);
      g.globalAlpha = 1 - k;
      for (let i = 0; i < n; i++) {
        const a = gira + i * Math.PI * 2 / n, x = Math.round(b.x + Math.cos(a) * r), y = Math.round(b.y + Math.sin(a) * r * 0.9);
        g.fillStyle = i % 4 === 0 ? '#ffffff' : b.col; g.fillRect(x - 2, y - 2, 4, 4);
      }
    }
    g.globalAlpha = 1;
  }
  function pintaCortes(g) {
    for (const c of K) {
      const k = c.t / c.vida, largo = c.largo * Math.min(1, k * 4), dx = Math.cos(c.ang), dy = Math.sin(c.ang), pasos = Math.max(2, Math.round(largo / 3));
      g.globalAlpha = k < 0.4 ? 1 : (1 - k) / 0.6;
      for (let i = 0; i <= pasos; i++) {
        const f = i / pasos - 0.5, x = Math.round(c.x + dx * largo * f), y = Math.round(c.y + dy * largo * f), w = Math.abs(f) < 0.3 ? 4 : 2;
        g.fillStyle = c.col; g.fillRect(x - w / 2 - 1, y - w / 2 - 1, w + 2, w + 2); g.fillStyle = '#ffffff'; g.fillRect(x - w / 4, y - w / 4, Math.max(1, w / 2), Math.max(1, w / 2));
      }
    }
    g.globalAlpha = 1;
  }
  // el destello de pantalla entera, encima de todo
  function pintaFogonazo(g, w, h) { if (destello.a > 0.01) { g.globalAlpha = Math.min(0.85, destello.a); g.fillStyle = destello.col; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } }
  // las luces de este fotograma para la capa de luces (nunca más de TOPE.luces: cada una es un degradado y el móvil lo nota)
  function luces() {
    const l = [];
    for (const x of L) l.push({ x: x.x, y: x.y, r: x.r, col: x.col, a: 1 - x.t / x.vida });
    for (const b of S) l.push({ x: b.x, y: b.y, r: b.r * 2.2, col: [120, 200, 255], a: (1 - b.t / b.vida) * 0.8 });
    for (const p of P) if (p.luz && p.t >= 0) l.push({ x: p.x, y: p.y, r: 26, col: [255, 210, 120], a: Math.min(1, (p.vida - p.t) * 3) * 0.7 });
    for (const c of C) { const k = c.t / c.vida, a = Math.sin(Math.min(1, k * 1.2) * Math.PI); for (let i = 0; i < 5; i++) l.push({ x: c.x, y: c.y - i * c.alto / 5, r: 70 - i * 6, col: c.col, a: a * (1 - i * 0.12) }); }
    for (const m of M) if (m.t >= 0) { const k = m.t / m.vida, e = k * k * (3 - 2 * k); l.push({ x: m.x0 + (m.tx - m.x0) * e, y: m.y0 + (m.ty - m.y0) * e - Math.sin(k * Math.PI) * m.arco, r: 22, col: [255, 215, 90], a: 0.8 }); }
    return l.length > TOPE.luces ? l.slice(0, TOPE.luces) : l;
  }
  const limpia = () => { for (const l of [P, N, O, R, M, L, C, K, U, S]) l.length = 0; sacudida = 0; destello.a = 0; lento = 0; };
  // cuántas cosas hay vivas de cada tipo (para los tests y para medir)
  const cuenta = () => ({ particulas: P.length, cortes: K.length, nubes: U.length, burbujas: S.length, luces: luces().length, sacudida });
  return { TOPE, chispas, brasas, numero, onda, rayo, columna, monedas, luz, corte, nube, burbuja, cruces, confeti, estrellas, estela, sacude, fogonazo, frena, avanza, temblor, velocidad, pinta, pintaFogonazo, luces, limpia, cuenta };
})();

;
// Fans of Asalto · ADAPTADORES · Los hechizos de las clases: el efecto propio de cada una de las 7 clases cuando ataca o usa su
// habilidad, para que la batalla se vea espectacular. Tanque: burbuja de escudo que brilla al recibir golpes. Luchador: estallido con
// chispas (más gordo en los golpes fuertes). Asesino: cortes rápidos en cruz. Tirador: estela tras la flecha y chispa al clavarse.
// Mago: chispazo de rayos (y rayos con ramas en la cadena). Sanador: cruces verdes que suben. Brujo: nube verdosa de maldición.
// Un golpe usa la clase PRINCIPAL del que pega (la primera); una habilidad, la suya. Críticos y golpes gordos hacen temblar un poco.
// También los efectos de los objetos en la batalla: la Bomba de confeti (el enemigo que cae revienta en confeti de colores), el atontado
// (estrellitas sobre la cabeza) y el «salvado» del Contrato y del Amuleto (destello dorado al quedarse con 1 de vida).
// No dibuja nada directamente: llama a los efectos (fx, efectos.js) que le pasan, y no decide nada del juego.
'use strict';
AS.hechizos = (() => {
  // qué efecto toca a cada clase
  const RECETA = Object.freeze({ tanque: 'burbuja', luchador: 'estallido', asesino: 'cortes', tirador: 'estela', mago: 'chispazo', sanador: 'cruces', brujo: 'maldicion' });
  // la luz de cada efecto, en [r, g, b]
  const LUZ = Object.freeze({ burbuja: [120, 200, 255], estallido: [255, 150, 60], cortes: [120, 255, 230], estela: [190, 255, 140], chispazo: [150, 230, 255], cruces: [140, 255, 140], maldicion: [150, 230, 90] });
  const GORDO = 1.6;   // un golpe es «gordo» si quita al menos 1,6 veces el daño normal del que pega

  const recetaDe = clase => RECETA[clase] || null;
  // la clase que pinta el golpe de una unidad: la principal de un héroe; los enemigos no tienen
  const claseDe = u => (u && u.lado === 'heroe' && u.clases && u.clases[0]) || null;
  const gordo = (e, de) => !!(e.crit || (de && de.dano > 0 && e.d >= de.dano * GORDO));
  // cuánto tiembla la pantalla con un golpe: algo con los críticos, poco con los gordos, nada con el resto
  const temblorDe = (e, de) => (e.crit ? 4 : gordo(e, de) ? 2 : 0);
  // la receta del golpe: la de la clase del que pega; los misiles de sombra siempre son del brujo
  const recetaGolpe = (e, de) => (e.tipo === 'sombra' ? 'maldicion' : recetaDe(claseDe(de)));

  /* ---------- lo que pinta cada receta en el sitio del golpe (s: punto en pantalla, a la altura del pecho) ---------- */
  const GOLPE = {
    // el tanque que pega: un escudazo azul (su burbuja la enseña al recibir, en brillaEscudo)
    burbuja(fx, s, fuerte) { fx.chispas(s.x, s.y, fuerte ? 10 : 5, '#8fd0f8', 130, fuerte); fx.onda(s.x, s.y, fuerte ? 44 : 30, '#8fd0f8'); },
    estallido(fx, s, fuerte) {
      fx.chispas(s.x, s.y, fuerte ? 16 : 7, '#ff8a2a', fuerte ? 240 : 150, fuerte);
      fx.chispas(s.x, s.y, fuerte ? 6 : 2, '#ffe9a0', 120);
      if (fuerte) fx.onda(s.x, s.y, 50, '#ff8a2a');
    },
    cortes(fx, s, fuerte) {
      fx.corte(s.x, s.y, -0.8, 40, '#2fd6c6'); fx.corte(s.x, s.y, 0.8, fuerte ? 46 : 34, '#2fd6c6');
      fx.chispas(s.x, s.y, 4, '#b8fff4', 90);
    },
    estela(fx, s) { fx.chispas(s.x, s.y, 5, '#c8ff8a', 110); fx.corte(s.x, s.y, 0, 26, '#5fb83a'); },
    chispazo(fx, s) {
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.9; fx.rayo(s.x, s.y, s.x + Math.cos(a) * 26, s.y + Math.sin(a) * 26, '#bff4ff', 2); }
      fx.chispas(s.x, s.y, 4, '#bff4ff', 100);
    },
    cruces(fx, s) { fx.cruces(s.x, s.y, 3, '#8fe07a'); },
    maldicion(fx, s) { fx.nube(s.x, s.y, 3, '#7fbf3a'); fx.chispas(s.x, s.y, 3, '#c6ff7a', 70); },
  };
  // un golpe que hay que pintar. s: dónde (pantalla); e: el evento 'golpe'; de: la unidad que pega (o null); a: la que lo recibe.
  // Devuelve la receta usada (o null)
  function golpe(fx, s, e, de, a) {
    if (a && claseDe(a) === 'tanque' && (e.escudo || a.escudo > 0)) { fx.burbuja(s.x, s.y, 26); fx.luz(s.x, s.y, 80, LUZ.burbuja, 0.2); }
    const r = recetaGolpe(e, de), fuerte = gordo(e, de);
    if (r) { GOLPE[r](fx, s, fuerte); fx.luz(s.x, s.y, fuerte ? 130 : 80, LUZ[r], fuerte ? 0.3 : 0.18); }
    const m = temblorDe(e, de);
    if (m) fx.sacude(m);
    return r;
  }
  // una cura: cruces verdes y un destello verde. de: quien cura (si es sanador, más cruces)
  function cura(fx, s, de) {
    const sanador = claseDe(de) === 'sanador';
    fx.cruces(s.x, s.y, sanador ? 5 : 2, '#8fe07a');
    fx.luz(s.x, s.y, sanador ? 110 : 70, LUZ.cruces, 0.3);
    return sanador ? 'cruces' : null;
  }

  /* ---------- las habilidades: el efecto sobre cada héroe que la lanza (s: su pecho) ---------- */
  const HABILIDAD = {
    burbuja(fx, s) { fx.burbuja(s.x, s.y, 34, '#8fd0f8'); fx.onda(s.x, s.y, 56, '#8fd0f8'); },
    estallido(fx, s) { fx.chispas(s.x, s.y, 10, '#ff8a2a', 180, true); },
    cortes(fx, s) { fx.corte(s.x, s.y, -0.4, 50, '#2fd6c6'); fx.nube(s.x, s.y - 6, 2, '#3f9a3a'); },
    estela(fx, s) { fx.brasas(s.x, s.y, 6, '#c8ff8a', 14); },
    chispazo(fx, s) { fx.columna(s.x, s.y + 40, [150, 220, 255], 120); fx.chispas(s.x, s.y, 8, '#bff4ff', 160, true); },
    cruces(fx, s) { fx.cruces(s.x, s.y, 6, '#8fe07a'); fx.columna(s.x, s.y + 40, [140, 255, 140], 110); },
    maldicion(fx, s) { fx.nube(s.x, s.y, 5, '#6a9a2a'); fx.nube(s.x, s.y - 14, 2, '#8a1f4a'); },
  };
  // una clase usa su habilidad: puntos = dónde está cada héroe que la lanza. Devuelve la receta
  function habilidad(fx, clase, puntos) {
    const r = recetaDe(clase);
    if (!r) return null;
    for (const s of puntos) { HABILIDAD[r](fx, s); fx.luz(s.x, s.y, 120, LUZ[r], 0.4); }
    return r;
  }
  // los rayos en cadena del mago: el rayo, una rama corta que sale de su mitad y el chasquido al llegar
  function rayo(fx, a, b) {
    fx.rayo(a.x, a.y, b.x, b.y);
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    fx.rayo(mx, my, mx + (b.y - a.y) * 0.25, my - (b.x - a.x) * 0.25, '#bff4ff', 2);
    fx.chispas(b.x, b.y, 6, '#bff4ff', 140, true);
    fx.luz(a.x, a.y, 70, LUZ.chispazo, 0.2);
  }

  /* ---------- los efectos de los objetos (s: el punto en pantalla) ---------- */
  // la Bomba de confeti: radio = el alcance de la explosión en pantalla
  function confeti(fx, s, radio) {
    fx.confeti(s.x, s.y, 28, 260); fx.chispas(s.x, s.y, 8, '#fff3d6', 160, true);
    fx.onda(s.x, s.y, radio, '#ff7ad9'); fx.onda(s.x, s.y, radio * 0.6, '#ffd23a');
    fx.luz(s.x, s.y, 150, [255, 200, 140], 0.35); fx.sacude(3);
  }
  // atontado: estrellitas que dan vueltas sobre la cabeza el segundo que dura
  function atonta(fx, s, dura) { fx.estrellas(s.x, s.y, 5, '#ffe14a', dura); fx.luz(s.x, s.y, 50, [255, 225, 74], 0.3); }
  // salvado con 1 de vida (Contrato indefinido o Amuleto de la segunda oportunidad): destello dorado, columna de luz y el aviso
  function salva(fx, s) {
    fx.columna(s.x, s.y + 40, [255, 215, 90], 170); fx.onda(s.x, s.y, 64, '#ffd23a'); fx.brasas(s.x, s.y, 12, '#ffe9a0', 22);
    fx.luz(s.x, s.y, 170, [255, 215, 90], 0.7); fx.numero(s.x, s.y - 70, tr('¡SALVADO!'), '#ffd23a', 40);
  }
  // las estelas de los proyectiles de los héroes en vuelo (una por proyectil y fotograma). aPantalla(p) da su punto en pantalla
  const ESTELA = Object.freeze({ flecha: '#e8ffd0', bomba: '#b9a77c', magia: '#ffd23a', sombra: '#9fd04a', dardo: '#7fff9a' });
  function estelas(fx, proy, aPantalla) {
    let n = 0;
    for (const p of proy) {
      const col = ESTELA[p.tipo];
      if (p.t < 0 || !col || !p.de || p.de.lado !== 'heroe') continue;
      const s = aPantalla(p);
      fx.estela(s.x, s.y, col, p.tipo === 'flecha' ? 2 : 4); n++;
    }
    return n;
  }
  return { RECETA, LUZ, recetaDe, claseDe, gordo, temblorDe, recetaGolpe, golpe, cura, habilidad, rayo, confeti, atonta, salva, estelas };
})();

;
// Fans of Asalto · ADAPTADORES · Lo que se ve en la BATALLA de los legendarios y los seres secretos (tarea #109): convierte sus eventos
// (dominio/batalla-legendarios.js, la lista está en su cabecera) en efectos y sonidos: meteoritos y cometas que caen del cielo, la lluvia
// de bellotas, el fuego en el suelo, la explosión del Juicio, la embestida, el brillo del invulnerable, el que revive, los señuelos y los
// minimapaches, y un cartel corto con el nombre del poder o de la carta que acaba de saltar. Dibujo provisional por código, en píxeles.
// Los eventos 'divino' de los dioses (tarea #156) los pasa a dioses-batalla.js. pantalla-batalla.js le pasa cada evento (trata) y pinta-arena.js le pide lo que va en el suelo, el brillo de cada uno y lo de encima.
'use strict';
AS.leyendasBatalla = (() => {
  const fx = AS.fx, T = AS.tema, C = T.C, L = () => ASALTO.legendarios;
  // el nombre corto de cada habilidad única para su cartel (el largo es el del legendario)
  const HABILIDAD = { sombra: 'Sombra', abanico: 'Abanico', salto: 'Salto real', muralla: 'Muralla', bellotas: 'Mil bellotas', sinaviso: 'Sin aviso',
    guadana: 'Guadaña', enganos: 'Nueve engaños', fuego: 'Fuego', juicio: 'Juicio final', fortaleza: 'Fortaleza', embestida: 'Embestida',
    vidente: 'Visión', malojo: 'Mal de ojo', cometa: 'Cometa', chatarra: 'Chatarra' };
  const COLOR = { cumbre: '#c8901c', habilidad: '#8a1f24', carta: '#3f8ae8', divino: '#a8780a' };
  const S = { B: null, t: 0, carteles: [], caidas: [], ultimo: new Map() };
  const pos = (E, e) => E.P.aPantalla(e.x, e.y);
  const escala = E => E.P.W / 540;

  /* ---------- el cartel corto: el nombre de lo que salta, encima de quien lo hace (como mucho uno cada 2,5 s por héroe y poder) ---------- */
  function cartel(E, e, txt, tipo) {
    const clave = e.id + '|' + txt, antes = S.ultimo.get(clave);
    if (antes !== undefined && E.t - antes < 2.5) return;
    S.ultimo.set(clave, E.t);
    const s = pos(E, e), w = AS.texto.ancho(txt, 32) + 36, arriba = s.y - 120 > E.P.arena.y + 150;   // muy arriba, debajo de sus pies
    S.carteles.push({ x: Math.max(w / 2 + 4, Math.min(E.P.W - w / 2 - 4, s.x)), y: arriba ? s.y - 120 : s.y + 34, w, txt, col: COLOR[tipo], t0: E.t });
    if (S.carteles.length > 6) S.carteles.shift();
  }

  /* ---------- lo que cae del cielo: meteorito, cometa y bellotas ---------- */
  // cae en (x, y) de la pantalla; al llegar, `llega` hace la explosión
  function cae(E, x, y, forma, dura, llega, retraso) {
    S.caidas.push({ x, y, forma, t: -(retraso || 0), dura, llega });
  }
  function revienta(x, y, r, col, fuerza) {
    fx.onda(x, y - 10, r, col); fx.chispas(x, y - 20, 10 + fuerza * 6, col, 160 + fuerza * 40, true);
    fx.luz(x, y - 30, r * 1.6, [255, 170, 70], 0.4); fx.sacude(3 + fuerza * 3);
  }
  function meteorito(E, e) {
    const s = pos(E, e), r = e.radio * escala(E);
    cae(E, s.x, s.y, 'meteorito', 0.25, () => { revienta(s.x, s.y, r, '#ff8a2a', 2); AS.suena('cae'); });
  }
  function cometa(E, e) {
    const s = pos(E, e), r = e.radio * escala(E);
    AS.suena('magia');
    cae(E, s.x, s.y, 'cometa', 0.4, () => { revienta(s.x, s.y, r * 1.2, '#8fd0f8', 3); fx.fogonazo(0.45, '#cfefff'); fx.columna(s.x, s.y, [150, 220, 255], 300); AS.suena('cae'); });
  }
  function bellotas(E) {
    const lista = E.batalla.u.filter(u => u.lado === 'enemigo' && !u.muerta);
    lista.forEach((u, i) => { const s = pos(E, u); cae(E, s.x, s.y - 30, 'bellota', 0.25, () => fx.chispas(s.x, s.y - 40, 5, '#a06a3c', 120), i * 0.05); });
    AS.suena('flecha');
  }

  /* ---------- cada evento, hecho efecto ---------- */
  const EVENTO = {
    cumbre(E, e) { cartel(E, e, tr(L().cumbres[e.cual].nombre), 'cumbre'); },
    habilidad(E, e) { cartel(E, e, tr(HABILIDAD[e.hab] || e.hab), 'habilidad'); if (HAB[e.hab]) HAB[e.hab](E, e); },
    carta(E, e) { cartel(E, e, tr(L().cartas[e.carta].nombre), 'carta'); },
    meteorito, cometa, bellotas,
    // los dioses (tarea #156): los pinta dioses-batalla.js, con el cartel y lo que cae del cielo de aquí
    divino(E, e) { AS.diosesBatalla.trata(E, e, { cartel, cae, revienta }); },
    revive(E, e) {
      const s = pos(E, e);
      fx.columna(s.x, s.y, [150, 255, 150], 260); fx.brasas(s.x, s.y - 30, 16, '#b8ff7a', 26); fx.numero(s.x, s.y - 140, tr('¡REVIVE!'), '#b8ff7a', 48);
      AS.suena('asciende');
    },
    invulnerable(E, e) { const s = pos(E, e); fx.onda(s.x, s.y - 40, 70, '#ffd23a'); fx.fogonazo(0.15, '#ffe9a0'); AS.suena('escudo'); },
    explota(E, e) {
      const s = pos(E, e), r = e.radio * escala(E);
      revienta(s.x, s.y, r, '#ffd23a', 4); fx.onda(s.x, s.y - 10, r * 0.6, '#ff5a3a'); fx.fogonazo(0.5, '#ffe9a0');
      cartel(E, e, tr(HABILIDAD.juicio), 'habilidad'); AS.suena('bomba');
    },
    fuego(E, e) { const s = pos(E, e); fx.chispas(s.x, s.y - 10, 10, '#ff8a2a', 140, true); },
    embestida(E, e) {
      const s = pos(E, e);
      for (let i = 0; i < 5; i++) fx.onda(s.x + 30 + i * 36, s.y - 30 - (i % 2) * 20, 40 + i * 6, '#fff3d6');
      fx.sacude(8); cartel(E, e, tr(HABILIDAD.embestida), 'habilidad'); AS.suena('carga');
    },
    senuelo(E, e) { const s = pos(E, e); fx.chispas(s.x, s.y - 40, 14, '#b9a77c', 90); fx.onda(s.x, s.y - 30, 40, '#ff7ab0'); },
    minimapache(E, e) { const s = pos(E, e); fx.chispas(s.x, s.y - 20, e.fin ? 8 : 12, e.fin ? '#b9a77c' : '#7a869e', 110); if (!e.fin) AS.suena('empuja'); },
  };
  // lo propio de algunas habilidades además de su cartel
  const HAB = {
    sombra(E, e) { const s = pos(E, e); fx.chispas(s.x, s.y - 40, 16, '#8a1f4a', 100); },
    abanico(E, e) { const s = pos(E, e); fx.onda(s.x + 20, s.y - 30, e.radio * escala(E), '#ffb04a'); },
    salto(E, e) { const a = E.batalla.u.find(u => u.id === e.a), s = pos(E, a || e); fx.onda(s.x, s.y - 10, 80, '#ffd23a'); fx.sacude(7); AS.suena('cae'); },
    muralla(E, e) { const s = pos(E, e); fx.onda(s.x, s.y - 40, 90, '#8fd0f8'); AS.suena('escudo'); },
    fortaleza(E) { for (const u of E.batalla.u) if (u.lado === 'heroe' && !u.muerta) { const s = pos(E, u); fx.onda(s.x, s.y - 40, 56, '#8fd0f8'); } AS.suena('escudo'); },
    vidente(E) { for (const u of E.batalla.u) if (u.lado === 'heroe' && !u.muerta) { const s = pos(E, u); fx.brasas(s.x, s.y - 30, 4, '#8fe07a', 16); } },
    sinaviso(E, e) { const a = E.batalla.u.find(u => u.id === e.a); if (a) { const s = pos(E, a); fx.onda(s.x, s.y - 40, 60, '#d8402f'); fx.sacude(5); } },
  };
  // un evento de la batalla: si es de los legendarios, lo hace efecto y devuelve true (la habilidad de clase la lleva pantalla-batalla.js)
  function trata(E, e) {
    if (!EVENTO[e.e] || (e.e === 'habilidad' && !e.hab)) return false;
    nueva(E);
    EVENTO[e.e](E, e);
    return true;
  }

  /* ---------- pintar ---------- */
  // el fuego en el suelo (B.fuegos): un charco naranja con llamas de píxeles que bailan
  function suelo(g, P, B, t) {
    for (const z of B.fuegos) {
      const s = P.aPantalla(z.x, z.y), r = z.radio * P.W / 540, a = Math.min(1, z.t / 0.5);
      g.globalAlpha = 0.35 * a; g.fillStyle = '#d8402f'; g.beginPath(); g.ellipse(s.x, s.y, r, r * 0.5, 0, 0, Math.PI * 2); g.fill();
      g.globalAlpha = a;
      for (let i = 0; i < 9; i++) {
        const k = i / 9 * Math.PI * 2, fx0 = Math.round(s.x + Math.cos(k) * r * 0.65), fy = Math.round(s.y + Math.sin(k) * r * 0.32), h = 8 + Math.round(Math.abs(Math.sin(t * 9 + i * 1.7)) * 12);
        g.fillStyle = '#ff8a2a'; g.fillRect(fx0 - 4, fy - h, 8, h); g.fillStyle = '#ffd23a'; g.fillRect(fx0 - 2, fy - Math.round(h * 0.6), 4, Math.round(h * 0.6));
      }
      g.globalAlpha = 1;
    }
  }
  // cómo de transparente se ve: los señuelos y el que está invisible (Sombra), a medias
  const transparencia = u => (u.senuelo ? 0.55 : u.invisible > 0 ? 0.4 : 1);
  // el brillo del invulnerable (Bastión): un aro de oro que late y cruces de luz alrededor
  function brillo(g, u, s, alto, t) {
    if (!(u.invul > 0)) return;
    const k = Math.abs(Math.sin(t * 10)), rx = 34 + Math.round(k * 4), cy = s.y - Math.round(alto * 0.45);
    g.strokeStyle = '#ffd23a'; g.lineWidth = 4; g.globalAlpha = 0.6 + k * 0.4;
    g.beginPath(); g.ellipse(s.x, cy, rx, Math.round(alto * 0.55), 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff3d6';
    for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1, x = Math.round(s.x + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * alto * 0.5); g.fillRect(x - 5, y - 1, 10, 3); g.fillRect(x - 1, y - 5, 3, 10); }
    g.globalAlpha = 1;
  }
  const FORMA = {
    meteorito: { col: ['#22140e', '#d8402f', '#ffb04a'], r: 14, estela: '#ff8a2a', alto: 360 },
    cometa: { col: ['#22140e', '#3f8ae8', '#cfefff'], r: 18, estela: '#8fd0f8', alto: 460 },
    bellota: { col: ['#22140e', '#7c4b2a', '#a06a3c'], r: 6, estela: null, alto: 260 },
  };
  function pintaCaida(g, c) {
    const F = FORMA[c.forma], k = Math.max(0, c.t / c.dura), x = Math.round(c.x - (1 - k) * F.alto * 0.35), y = Math.round(c.y - (1 - k) * F.alto), r = F.r;
    if (F.estela) for (let i = 1; i <= 4; i++) { g.globalAlpha = 0.7 - i * 0.15; g.fillStyle = F.estela; const e = r - i * 2; g.fillRect(x - i * 9 - e, y - i * 24 - e, e * 2, e * 2); }
    g.globalAlpha = 1;
    g.fillStyle = F.col[0]; g.fillRect(x - r - 2, y - r, r * 2 + 4, r * 2); g.fillRect(x - r, y - r - 2, r * 2, r * 2 + 4);
    g.fillStyle = F.col[1]; g.fillRect(x - r, y - r, r * 2, r * 2);
    g.fillStyle = F.col[2]; g.fillRect(x - r + 3, y - r + 3, Math.round(r * 0.8), Math.round(r * 0.8));
    if (F.estela) fx.luz(x, y, r * 6, c.forma === 'cometa' ? [150, 220, 255] : [255, 150, 60], 0.06);
  }
  function caidas(g, dt) {
    for (let i = S.caidas.length - 1; i >= 0; i--) {
      const c = S.caidas[i];
      c.t += dt;
      if (c.t >= c.dura) { S.caidas.splice(i, 1); c.llega(); continue; }
      if (c.t >= 0) pintaCaida(g, c);
    }
  }
  function carteles(g, t) {
    S.carteles = S.carteles.filter(c => t - c.t0 < 1.6);
    for (const c of S.carteles) {
      const k = t - c.t0, w = c.w, y = Math.round(c.y - k * 20);
      g.globalAlpha = k > 1.3 ? (1.6 - k) / 0.3 : Math.min(1, k / 0.1);
      T.cinta(g, Math.round(c.x - w / 2), y - 22, w, 46, c.col);
      AS.texto.pinta(g, c.txt, c.x, y, { col: C.crema, ancla: 'c' });
    }
    g.globalAlpha = 1;
  }
  // una batalla nueva empieza limpia (lo que quedara de la anterior se olvida)
  function nueva(E) {
    if (S.B === E.batalla) return;
    S.B = E.batalla; S.caidas.length = 0; S.carteles.length = 0; S.ultimo.clear(); S.t = E.t;
  }
  // lo de encima de las unidades: lo que cae del cielo y los carteles
  function encima(g, P, E) {
    nueva(E);
    const dt = Math.max(0, Math.min(0.05, E.t - S.t));
    S.t = E.t;
    caidas(g, dt); carteles(g, E.t);
  }
  return { trata, suelo, transparencia, brillo, encima, HABILIDAD };
})();

;
// Fans of Asalto · ADAPTADORES · Lo que se ve en la BATALLA de los 16 DIOSES (tarea #156): convierte sus eventos 'divino' (la lista
// está en la cabecera de dominio/batalla-dioses.js) en efectos y sonidos, en blanco y oro: el nombre del dios al empezar, el rayo divino,
// la lluvia de luz, el meteorito enorme, el que renace, las monedas que explotan, el golpe final… Dibujo provisional por código, a píxel.
// leyendas-batalla.js le pasa cada evento 'divino' y le presta su cartel corto y lo que cae del cielo (ayudas).
'use strict';
AS.diosesBatalla = (() => {
  const fx = AS.fx, ORO = '#ffd23a', BLANCO = '#ffffff';
  const D = () => ASALTO.dioses.lista;
  const pos = (E, e) => E.P.aPantalla(e.x, e.y);
  const escala = E => E.P.W / 540;
  const unidad = (E, id) => E.batalla.u.find(u => u.id === id) || null;
  // los tocados (ids en e.a) que siguen en la batalla, con su sitio en la pantalla
  const tocados = (E, e) => (e.a || []).map(id => unidad(E, id)).filter(Boolean).map(u => pos(E, u));
  const enemigos = E => E.batalla.u.filter(u => u.lado === 'enemigo' && !u.muerta).map(u => pos(E, u));
  const heroes = E => E.batalla.u.filter(u => u.lado === 'heroe' && !u.muerta).map(u => pos(E, u));

  // un rayo blanco y dorado que baja del cielo sobre (x, y)
  function rayoDelCielo(x, y) {
    fx.rayo(x + 20, y - 420, x, y - 40, BLANCO); fx.rayo(x - 16, y - 380, x, y - 40, ORO);
    fx.columna(x, y, [255, 243, 214], 380); fx.chispas(x, y - 30, 8, ORO, 160, true);
  }
  // al empezar: su nombre en un cartel y una columna de luz sobre él
  function inicio(E, e, A) {
    const s = pos(E, e);
    A.cartel(E, e, tr(D()[e.cual].nombre), 'divino');
    fx.columna(s.x, s.y, [255, 255, 255], 520); fx.columna(s.x, s.y, [255, 215, 90], 420); fx.onda(s.x, s.y - 40, 120, ORO);
    if (INICIO[e.cual]) INICIO[e.cual](E, e);
    AS.suena('asciende');
  }
  const INICIO = {
    lunes(E) { for (const s of enemigos(E)) fx.numero(s.x, s.y - 110, 'Zzz', '#8fd0f8', 36); },
    apagon() { fx.fogonazo(0.6, '#22140e'); fx.sacude(6); },
    jefe(E) { for (const s of heroes(E)) fx.onda(s.x, s.y - 40, 60, ORO); },
    cafe(E) { for (const s of heroes(E)) fx.brasas(s.x, s.y - 30, 6, '#a06a3c', 16); },
    direccion(E) { for (const s of heroes(E)) fx.columna(s.x, s.y, [255, 215, 90], 240); },
    organigrama(E) { for (const s of heroes(E)) fx.onda(s.x, s.y - 40, 50, BLANCO); },
  };
  // lo que hace cada dios durante el combate (el evento sin `inicio`)
  const DURANTE = {
    jefe(E, e, A) { A.cartel(E, e, tr('¡Rayo divino!'), 'divino'); for (const s of tocados(E, e)) rayoDelCielo(s.x, s.y); fx.fogonazo(0.35, BLANCO); fx.sacude(8); AS.suena('magia'); },
    nomina(E, e, A) {
      if (e.todo) { A.cartel(E, e, tr('¡Paga entera!'), 'divino'); for (const s of heroes(E)) { fx.columna(s.x, s.y, [150, 255, 150], 320); fx.brasas(s.x, s.y - 30, 12, '#b8ff7a', 20); } AS.suena('asciende'); return; }
      for (const s of heroes(E)) fx.brasas(s.x, s.y - 120, 8, ORO, 24);
      for (const s of enemigos(E)) fx.chispas(s.x, s.y - 30, 6, BLANCO, 120);
      fx.fogonazo(0.15, '#fff3d6'); AS.suena('cura');
    },
    lunes(E, e) { for (const s of tocados(E, e)) { fx.numero(s.x, s.y - 110, 'Zzz', '#8fd0f8', 32); fx.onda(s.x, s.y - 30, 50, '#8fd0f8'); } },
    dragon(E, e, A) {
      const s = pos(E, e);
      if (e.renace) { A.cartel(E, e, tr('¡RENACE!'), 'divino'); fx.columna(s.x, s.y, [255, 150, 60], 520); fx.brasas(s.x, s.y - 30, 24, '#ff8a2a', 30); fx.fogonazo(0.5, '#ffe9a0'); AS.suena('asciende'); return; }
      const r = e.radio * escala(E);
      AS.suena('magia');
      A.cae(E, s.x, s.y, 'meteorito', 0.45, () => { A.revienta(s.x, s.y, r, '#ff8a2a', 5); fx.onda(s.x, s.y - 10, r * 0.6, ORO); fx.fogonazo(0.5, '#ffe9a0'); AS.suena('bomba'); });
    },
    ceo(E, e) { const s = pos(E, e); fx.onda(s.x, s.y - 40, 70, ORO); fx.numero(s.x, s.y - 140, tr('¡AGUANTA!'), ORO, 40); },
    paga(E, e) { const s = pos(E, e); fx.onda(s.x, s.y - 20, e.radio * escala(E), ORO); fx.chispas(s.x, s.y - 30, 10, ORO, 170, true); },
    reorganizador(E, e, A) { A.cartel(E, e, tr('¡Reorganización!'), 'divino'); for (const s of tocados(E, e)) { fx.chispas(s.x, s.y - 30, 10, BLANCO, 140); fx.numero(s.x, s.y - 110, '?', ORO, 40); } fx.sacude(6); AS.suena('empuja'); },
    reunion(E, e, A) { A.cartel(E, e, tr('¡Reunión!'), 'divino'); for (const s of tocados(E, e)) fx.onda(s.x, s.y - 30, 56, '#8fd0f8'); AS.suena('escudo'); },
    correo(E, e, A) { A.cartel(E, e, tr('¡Último correo!'), 'divino'); for (const s of tocados(E, e)) rayoDelCielo(s.x, s.y); fx.fogonazo(0.5, BLANCO); fx.sacude(10); AS.suena('bomba'); },
    teletrabajo(E, e) { const s = pos(E, e); for (const t of tocados(E, e)) fx.rayo(s.x, s.y - 40, t.x, t.y - 40, ORO); },
    actualizando(E, e, A) { A.cartel(E, e, tr('¡Actualizado!'), 'divino'); for (const s of heroes(E)) fx.columna(s.x, s.y, [150, 255, 150], 300); AS.suena('cura'); },
  };
  // un evento 'divino' de la batalla. A: las ayudas de leyendas-batalla.js { cartel, cae, revienta }
  function trata(E, e, A) {
    if (e.inicio) { inicio(E, e, A); return; }
    if (DURANTE[e.cual]) DURANTE[e.cual](E, e, A);
  }
  return { trata };
})();

;
// Fans of Asalto · ADAPTADORES · El plano de la pantalla de la partida: dónde va cada cosa según el tamaño del lienzo (de 480 a 600 de
// ancho y de 900 a 1300 de alto; por debajo de 960 todo lo de abajo se aprieta un poco para dejarle sitio a la arena). Arriba el marcador, las oleadas y las clases; en medio la arena; debajo, la tira de la tienda con los objetos comprados; abajo el Altar con el botón de
// invocar y el banquillo a su derecha, y la fila del botón UNIR (a la izquierda) y el de luchar. En lo alto de la arena, la tira de misiones y, en la partida guiada, la franja de la guía encima de ella. También pasa del campo de batalla (540 x 420) a la pantalla.
'use strict';
AS.plano = (W, H) => {
  const corto = H < 960, c = H >= 980 ? 88 : corto ? 72 : 76, asoma = corto ? 30 : 34, hueco = 6;   // la losa del Altar, lo que asoman las de arriba y abajo
  const lu = corto ? 68 : 80, pieAlto = corto ? 40 : 46;                 // el botón de luchar y la franja de la pista
  const rejilla = c * 3 + hueco * 2, altarAlto = rejilla + asoma * 2 + 28, altarAncho = rejilla + 28;
  const oh = corto ? 44 : 50;                                            // la tira de la tienda y sus objetos, bajo la arena
  const rh = corto ? 30 : 34;                                            // la tira de las reliquias, entre la arena y la tienda (tarea #158)
  const abajo = 6 + rh + 4 + oh + 6 + altarAlto + 10 + lu + pieAlto, ay = 144, ah = H - ay - abajo, by = ay + ah + 6 + rh + 4 + oh + 6;
  const lx = 10 + altarAncho + 8, lw = W - lx - 10, inv = c >= 88 ? 96 : 84, emp = c >= 88 ? 40 : 34;
  const uw = Math.round(W * 0.3);   // el ancho del botón UNIR
  const bq = Math.floor((altarAlto - inv - emp - 16 - 8) / 3);
  const arena = { x: 0, y: ay, w: W, h: ah };
  const S = AS.mazmorra.suelo(ah), suelo0 = ay + S.y0, sueloAlto = S.alto;
  const C = AS.batalla.CAMPO;
  // del campo de batalla a la pantalla (los pies)
  const aPantalla = (x, y) => ({ x: Math.round(x * W / C.w), y: Math.round(suelo0 + (y - C.yMin) / (C.yMax - C.yMin) * sueloAlto) });
  return {
    W, H, c, asoma, hueco, arena, aPantalla,
    misiones: { x: 6, y: ay + 6, w: W - 12, h: 40 }, guia: { x: 6, y: ay + 6, w: W - 12, h: 100 },
    marcador: { x: 4, y: 4, w: W - 8, h: 50 }, oleadas: { x: 8, y: 58, w: W - 16, h: 32 }, clases: { x: 6, y: 96, w: W - 12, h: 42 },
    reliquias: { x: 10, y: ay + ah + 6, w: W - 20, h: rh },
    objetos: { x: 10, y: ay + ah + 6 + rh + 4, w: W - 20, h: oh },
    altar: { x: 10, y: by, w: altarAncho, h: altarAlto, gx: 10 + 14, gy: by + 14 + asoma },
    invocar: { x: lx, y: by, w: lw, h: inv }, empujon: { x: lx, y: by + inv + 8, w: lw, h: emp },
    // con el Altar del Estallido, la losa del empujón se parte en dos: los empujones que quedan (pequeña, a la izquierda) y el botón del Estallido
    empujonMedio: { x: lx, y: by + inv + 8, w: Math.round(lw * 0.27), h: emp }, estallido: { x: lx + Math.round(lw * 0.27) + 6, y: by + inv + 8, w: lw - Math.round(lw * 0.27) - 6, h: emp },
    banquillo: [0, 1, 2].map(i => ({ x: lx, y: by + inv + emp + 16 + i * (bq + 4), w: lw, h: bq })),
    unir: { x: 10, y: by + altarAlto + 10, w: uw, h: lu }, luchar: { x: 10 + uw + 8, y: by + altarAlto + 10, w: W - 28 - uw, h: lu },
    fila: { x: 10, y: by + altarAlto + 10, w: W - 20, h: lu },   // la fila entera: en plena batalla es el botón de la velocidad
    pie: by + altarAlto + 10 + lu + Math.round(pieAlto / 2),
    // la losa (col, fila) del Altar; fila -1 y 3 son las que asoman
    losa(col, fila) {
      const x = 10 + 14 + col * (c + hueco);
      if (fila < 0) return { x, y: by + 12, w: c, h: asoma - 2 };
      if (fila > 2) return { x, y: by + 14 + asoma + rejilla + 2, w: c, h: asoma - 2 };
      return { x, y: by + 14 + asoma + fila * (c + hueco), w: c, h: c };
    },
    hueco: i => aPantalla(AS.batalla.HUECOS[i][0], AS.batalla.HUECOS[i][1]),
  };
};

;
// Fans of Asalto · ADAPTADORES · Pinta lo de arriba de la pantalla de la partida: el marcador (oleada, vidas, oro, esencia y el botón de pausa),
// la tira de oleadas de la zona (las hechas, la de ahora, las de élite y el jefe) y las clases del equipo con sus puntos.
'use strict';
AS.pinta = AS.pinta || {};
AS.pinta.marcador = (() => {
  const T = AS.tema, C = T.C, tx = AS.texto.pinta;

  function cabecera(g, P, p, E) {
    const m = P.marcador;
    T.marco(g, m.x, m.y, m.w, m.h);
    const titulo = p.sinFin ? tr('OLEADA {n}', { n: p.oleada }) : tr('OLEADA {n}/{de}', { n: p.oleada, de: p.oleadas });
    tx(g, titulo, m.x + 16, m.y + 25, { col: C.crema });
    const vx = m.x + Math.round(m.w * 0.41);
    AS.dibujos.icono(g, 'corazon', vx, m.y + 25, 1);
    tx(g, String(p.vidas), vx + 20, m.y + 25, { col: E.vidasRojo > 0 ? '#ff7a6a' : C.crema });
    const ox = m.x + Math.round(m.w * 0.56);
    AS.dibujos.icono(g, 'moneda', ox, m.y + 25, 1);
    tx(g, String(Math.round(E.oroVisto)), ox + 20, m.y + 25, { col: C.oro });
    E.destinoOro = { x: ox, y: m.y + 25 };
    const ex = m.x + Math.round(m.w * 0.74);   // la esencia: la moneda de la tienda
    AS.dibujos.icono(g, 'gema', ex, m.y + 25, 1);
    tx(g, String(p.esencia), ex + 20, m.y + 25, { col: C.celeste });
    const b = { x: m.x + m.w - 50, y: m.y + 5, w: 44, h: 40 };
    const hunde = E.hunde('pausa'), k = hunde ? 3 : 0;
    T.boton(g, b.x, b.y, b.w, b.h + 5, C.naranja, hunde);
    g.fillStyle = C.crema; g.fillRect(b.x + 13, b.y + k + 10, 6, 20); g.fillRect(b.x + 25, b.y + k + 10, 6, 20);
    E.zona(b, 'pausa');
  }
  // la tira de oleadas: en una zona, todas; en el modo sin fin, las 12 siguientes
  function tira(g, P, p) {
    const o = P.oleadas, total = p.sinFin ? 12 : p.oleadas, desde = p.sinFin ? p.oleada : 1;
    const paso = Math.floor(o.w / total), w = Math.min(34, paso - 3), x0 = o.x + Math.floor((o.w - paso * total) / 2);
    for (let i = 0; i < total; i++) {
      const n = desde + i, tipo = p.tipoDeOleada(n), x = x0 + i * paso;
      const col = n < p.oleada ? C.verde : n === p.oleada ? C.oro : tipo === 'jefe' ? C.noche : tipo === 'elite' ? C.rojo : C.madera3;
      T.losa(g, x, o.y, w, 30, col);
      if (tipo === 'jefe') AS.dibujos.icono(g, 'sala-jefe', x + w / 2, o.y + 15, 1);
      else if (tipo === 'elite' && n >= p.oleada) AS.dibujos.icono(g, 'sala-combate', x + w / 2, o.y + 15, 1);
      else if (n === p.oleada) { g.fillStyle = C.tinta; g.fillRect(x + w / 2 - 4, o.y + 11, 8, 8); }
    }
  }
  function clases(g, P, p, E) {
    const r = P.clases, s = p.sinergias, vivas = Object.keys(ASALTO.clases).filter(k => s.puntos[k]);
    const w = Math.min(86, Math.floor(r.w / Math.max(4, vivas.length)) - 4);
    vivas.forEach((k, i) => {
      const d = ASALTO.clases[k], x = r.x + i * (w + 4), nivel = s.nivel[k], falta = d.umbral[Math.min(nivel, d.umbral.length - 1)];
      // cada clase, con su escudo de armas (a color si está activa) y su cuenta en la placa de al lado
      T.losa(g, x + 14, r.y + 5, w - 14, r.h - 12, nivel ? d.col : C.madera2);
      T.escudo(g, x, r.y, 38, r.h, nivel ? T.tono(d.col, 0.35) : C.madera3);
      AS.dibujos.icono(g, 'clase-' + k, x + 19, r.y + 18, 1);
      tx(g, s.puntos[k] + '/' + falta, x + 36 + (w - 36) / 2, r.y + 20, { col: nivel ? C.crema : '#c8a878', ancla: 'c' });
      E.zona({ x, y: r.y, w, h: r.h }, 'clase', k);
    });
  }
  return (g, P, p, E) => { cabecera(g, P, p, E); tira(g, P, p); clases(g, P, p, E); };
})();

;
// Fans of Asalto · ADAPTADORES · Pinta la arena. Mientras se prepara la oleada: los huecos del campo, los héroes en su sitio (con su
// nivel y la flecha de «puede ascender») y los enemigos que van a venir esperando a la derecha. En la batalla: los avisos de los
// golpes del jefe en el suelo, las unidades de la batalla (por orden de fondo a frente), sus barras de vida, los proyectiles y la
// barra del jefe. Lo de los legendarios (fuego en el suelo, brillos, lo que cae del cielo) lo pinta leyendas-batalla.js. Los héroes miran a la derecha y los enemigos a la izquierda: no se voltea ningún dibujo.
'use strict';
AS.pinta = AS.pinta || {};
AS.pinta.arena = (() => {
  const T = AS.tema, C = T.C, D = AS.dibujos, tx = AS.texto.pinta, elipse = T.elipse, LB = AS.leyendasBatalla;
  const semilla = id => { let n = 0; for (const ch of String(id)) n = (n * 31 + ch.charCodeAt(0)) % 997; return n; };

  function insignia(g, h, x, y) {
    T.losa(g, x, y, 32, 30, h.rama ? C.oro : C.crema);
    tx(g, String(h.nivel), x + 16, y + 15, { col: C.tinta, borde: false, ancla: 'c', max: 26 });
    if (h.rama) D.icono(g, 'clase-' + h.rama, x + 44, y + 15, 1);
  }
  // la flecha que sube y baja sobre el héroe que ya puede ascender
  function flecha(g, x, y, t) {
    const dy = Math.round(Math.sin(t * 6) * 4);
    g.fillStyle = C.tinta; g.fillRect(x - 9, y + dy - 2, 18, 16); g.fillRect(x - 15, y + dy + 4, 30, 8);
    g.fillStyle = C.oro; g.fillRect(x - 5, y + dy + 6, 10, 12); g.fillRect(x - 11, y + dy + 6, 22, 4); g.fillRect(x - 7, y + dy + 2, 14, 4); g.fillRect(x - 3, y + dy - 0, 6, 4);
  }
  function candado(g, x, y) {
    g.fillStyle = C.tinta; g.fillRect(x - 12, y - 8, 24, 20); g.fillRect(x - 9, y - 18, 6, 12); g.fillRect(x + 3, y - 18, 6, 12); g.fillRect(x - 9, y - 20, 18, 6);
    g.fillStyle = C.oro; g.fillRect(x - 10, y - 6, 20, 16); g.fillRect(x - 7, y - 16, 2, 10); g.fillRect(x + 5, y - 16, 2, 10); g.fillRect(x - 7, y - 18, 14, 2);
    g.fillStyle = C.oro2; g.fillRect(x - 10, y + 6, 20, 4); g.fillStyle = C.tinta; g.fillRect(x - 2, y - 2, 4, 8);
  }
  // los huecos del campo: una losa redonda en el suelo con su runa. La de un hueco libre se enciende al arrastrar a un héroe
  function huecos(g, P, p, E) {
    const arrastra = E.arrastre && E.arrastre.movido;
    for (let i = 0; i < p.equipo.campo.length; i++) {
      const s = P.hueco(i), abierto = AS.equipo.abierto(p.equipo, i), h = p.equipo.campo[i], libre = abierto && !h, marca = arrastra && libre;
      const aro = !abierto ? C.madera : marca ? '#b8ff7a' : h ? (h.dorado ? C.oro : C.oro2) : '#8f96b4';
      elipse(g, s.x, s.y + 2, 47, 17, 'rgba(8,4,12,0.55)'); elipse(g, s.x, s.y, 44, 15, aro); elipse(g, s.x, s.y, 39, 12, !abierto ? '#2a1c14' : marca ? '#3f6a3a' : '#33364e');
      if (!abierto) { candado(g, s.x, s.y - 4); E.zona({ x: s.x - 46, y: s.y - 44, w: 92, h: 64 }, 'candado'); continue; }
      if (!libre) continue;
      g.fillStyle = marca ? '#b8ff7a' : '#6b7190';   // la runa de la losa: un rombo
      g.fillRect(s.x - 2, s.y - 7, 4, 14); g.fillRect(s.x - 8, s.y - 2, 16, 4); g.fillRect(s.x - 5, s.y - 5, 10, 10);
      g.fillStyle = marca ? '#3f6a3a' : '#33364e'; g.fillRect(s.x - 2, s.y - 2, 4, 4);
      if (marca) AS.fx.luz(s.x, s.y, 70, [150, 255, 120], 0.05);
      E.zona({ x: s.x - 50, y: s.y - 90, w: 100, h: 110 }, 'hueco', { donde: 'campo', i });
    }
  }
  // lo grande que se ve un héroe fuera de la batalla: el dios (tarea #156), el ser y la carta Gigante lo agrandan (lo mismo que su unidad en la batalla)
  function escalaDe(h) {
    const L = ASALTO.legendarios, grado = h.dios ? ASALTO.dioses.escala : h.ser ? L.ser.escala : 1;
    return grado * (h.cartas && h.cartas.includes('gigante') ? L.efectos.gigante.escala : 1);
  }
  // el legendario que espera a elegir su carta de Despertar lleva también la flecha: tocarlo abre la ventana
  const despierta = (p, h) => !!(p.despertar.oferta && p.despertar.oferta.id === h.id);
  function heroes(g, P, p, E) {
    const lista = AS.equipo.enCampo(p.equipo).sort((a, b) => P.hueco(a.i).y - P.hueco(b.i).y);
    for (const { h, i } of lista) {
      const s = P.hueco(i), sitio = { donde: 'campo', i };
      E.zona({ x: s.x - 50, y: s.y - 100, w: 100, h: 116 }, 'heroe', sitio);
      if (E.ocultos.has(h.id) || (E.arrastre && E.arrastre.h.id === h.id && E.arrastre.movido)) continue;
      const llega = E.apariciones.get(h.id), k = llega === undefined ? 1 : Math.min(1, llega / 0.3);
      const brilla = E.arrastre && E.arrastre.movido && E.arrastre.h.id !== h.id;
      if (brilla) { g.fillStyle = 'rgba(255,210,58,0.35)'; g.fillRect(s.x - 46, s.y - 96, 92, 110); }
      const aspecto = AS.aspecto.deHeroe(ASALTO, h), brillo = E.ascensos.get(h.id) || 0, escala = escalaDe(h);
      D.muneco(g, { tipo: h.tipo, aspecto, anim: 'reposo', tAnim: E.t + semilla(h.id) * 0.1, lado: 'heroe', dorado: h.dorado, alfa: k, destello: brillo, id: semilla(h.id), escala }, s.x, s.y - Math.round((1 - k) * (1 - k) * 60));
      const alto = D.alto(D.cual(aspecto, h.tipo), false, escala);
      insignia(g, h, s.x - 50, s.y - alto - 4);
      if (AS.heroe.puedeAscender(ASALTO, h) || despierta(p, h)) flecha(g, s.x + 26, s.y - alto - 22, E.t);
    }
  }
  function esperando(g, P, p, E) {
    const ol = p.proxima, visibles = ol.enemigos.filter(e => e.tanda === 0).sort((a, b) => a.y - b.y);
    for (const e of visibles) {
      const s = P.aPantalla(e.x, e.y), x = Math.min(s.x, P.W - (e.jefe ? 86 : 36));
      D.muneco(g, { tipo: e.tipo, elite: e.elite, anim: 'reposo', tAnim: E.t + s.y * 0.01, lado: 'enemigo', id: s.y }, x, s.y);
    }
    const A = P.arena, txt = ol.tipo === 'jefe' ? tr('¡JEFE!') : ol.tipo === 'elite' ? tr('AUDITORÍA') : tr('VIENEN {n}', { n: ol.enemigos.length });
    const w = AS.texto.ancho(txt, 32) + 44, x = A.x + A.w - w - 6, y = A.y + 48 + (ol.tipo === 'normal' ? 0 : Math.round(Math.abs(Math.sin(E.t * 5)) * 3));
    T.cinta(g, x, y, w, 46, ol.tipo === 'normal' ? C.sangre : C.rojo);
    tx(g, txt, x + w / 2, y + 20, { col: C.crema, ancla: 'c' });
  }

  /* ---------- la batalla ---------- */
  function avisos(g, P, B, t) {
    const k = 0.3 + Math.abs(Math.sin(t * 10)) * 0.25;
    for (const a of B.avisos) {
      const lleno = a.t / a.dura;
      if (a.forma === 'franja') {
        const s = P.aPantalla(0, a.y), alto = Math.round(a.ancho * 1.1);
        g.fillStyle = `rgba(216,64,47,${k})`; g.fillRect(P.arena.x, s.y - alto, P.arena.w, alto + 10);
        g.fillStyle = 'rgba(255,220,120,0.9)'; g.fillRect(P.arena.x, s.y - alto, Math.round(P.arena.w * lleno), 4); g.fillRect(P.arena.x, s.y + 6, Math.round(P.arena.w * lleno), 4);
        continue;
      }
      const s = P.aPantalla(a.x, a.y), r = a.radio * P.W / 540;
      g.fillStyle = `rgba(216,64,47,${k})`; g.beginPath(); g.ellipse(s.x, s.y, r, r * 0.55, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,220,120,0.95)'; g.lineWidth = 4; g.beginPath(); g.ellipse(s.x, s.y, r * lleno, r * 0.55 * lleno, 0, 0, Math.PI * 2); g.stroke();
    }
  }
  function barra(g, u, s, alto) {
    if (u.jefe) return;
    const w = u.elite ? 70 : 48, x = s.x - w / 2, y = s.y - alto - 8;
    T.barra(g, x, y, w, 8, u.vida / u.max, u.lado === 'heroe' ? C.verde : C.rojo);
    if (u.escudo > 0) { g.fillStyle = C.celeste; g.fillRect(Math.round(x) + 2, y - 3, Math.max(2, Math.round((w - 4) * Math.min(1, u.escudo / u.max))), 3); }
  }
  // la postura con la que se pinta: la suya, o la del jefe rugiendo cuando cae su cartel (cartel-oleada.js)
  function pose(E, u) {
    const I = AS.cartelOleada.foco(E), ruge = I && u.jefe && I.t > I.cae && I.t < I.cae + 0.7;   // ruge cuando cae su cartel
    return ruge ? { anim: 'ataque', tAnim: I.t - I.cae, dura: 0.7 } : u;
  }
  // el veneno y la maldición: dos marcas de color sobre su cabeza
  function marcas(g, u, s, alto) {
    if (u.tVeneno > 0) { g.fillStyle = '#7ad84a'; g.fillRect(s.x + 16, s.y - alto - 20, 6, 6); g.fillRect(s.x + 24, s.y - alto - 14, 4, 4); }
    if (u.maldito > 0) { g.fillStyle = '#b22e54'; g.fillRect(s.x - 24, s.y - alto - 20, 6, 6); }
  }
  // cómo se ve: el aspecto de los héroes (con su grado de legendario o de ser, tarea #109) y su escala
  const vista = u => (u.lado === 'heroe' ? { aspecto: AS.aspecto.de(u.tipo, u.rama, u.improntas, { legendario: u.legendario, ser: u.serClave, dios: u.dios }), escala: u.escala } : { aspecto: null, escala: 1 });
  function unidades(g, P, B, E) {
    const orden = B.u.filter(u => !u.cruzo).sort((a, b) => a.y - b.y);
    for (const u of orden) {
      const alfa = u.muerta ? Math.max(0, 1 - (u.tAnim - 0.45) / 0.4) : 1;
      if (alfa <= 0) continue;
      const s = P.aPantalla(u.x, u.y);
      if (u.jefe && u.enFuria) { g.fillStyle = `rgba(216,64,47,${0.2 + Math.abs(Math.sin(E.t * 8)) * 0.15})`; g.beginPath(); g.ellipse(s.x, s.y, 80, 30, 0, 0, Math.PI * 2); g.fill(); }
      const po = pose(E, u), { aspecto, escala } = vista(u);
      D.muneco(g, { tipo: u.tipo, aspecto, elite: u.elite, anim: po.anim, tAnim: po.tAnim, dura: po.dura, lado: u.lado, alfa: alfa * LB.transparencia(u), destello: (E.destellos.get(u.id) || 0) * 5, dorado: u.dorado, id: u.id, escala }, s.x, s.y);
      if (u.muerta) continue;
      const alto = aspecto ? D.alto(D.cual(aspecto, u.tipo), false, escala) : D.alto(u.tipo, u.elite);
      LB.brillo(g, u, s, alto, E.t);
      barra(g, u, s, alto);
      marcas(g, u, s, alto);
    }
  }
  const PROY = { flecha: ['#7c4b2a', '#fff3d6'], magia: ['#f08a2a', '#ffd23a'], bomba: ['#22140e', '#d8402f'], sombra: ['#8a1f4a', '#ff7ab0'], dardo: ['#3f9a3a', '#b8ff7a'],
    moneda: ['#a8780a', '#ffe14a'] };   // moneda: la del dios «paga» (tarea #156)
  function proyectiles(g, P, B) {
    for (const p of B.proy) {
      if (p.t < 0) continue;
      const s = P.aPantalla(p.x, p.y + 34), x = s.x, y = s.y - 52, c = PROY[p.tipo] || PROY.magia;
      if (p.tipo === 'flecha' || p.tipo === 'dardo') { const d = p.de.lado === 'heroe' ? 1 : -1; g.fillStyle = c[0]; g.fillRect(x - 10 * d, y - 1, 20 * d, 4); g.fillStyle = c[1]; g.fillRect(x + 8 * d, y - 3, 6 * d, 8); continue; }
      const r = p.tipo === 'bomba' ? 10 : 7;
      if (p.tipo !== 'bomba') {   // la estela: tres trozos cada vez más pequeños por donde ha venido
        const a = P.aPantalla(p.x0, p.y0 + 34), dx = x - a.x, dy = y - (a.y - 52), d = Math.hypot(dx, dy) || 1;
        for (let i = 1; i <= 3; i++) { g.globalAlpha = 0.6 - i * 0.15; g.fillStyle = c[1]; g.fillRect(Math.round(x - dx / d * i * 11) - (4 - i), Math.round(y - dy / d * i * 11) - (4 - i), (4 - i) * 2, (4 - i) * 2); }
        g.globalAlpha = 1;
      }
      g.fillStyle = C.tinta; g.fillRect(x - r, y - r - 2, r * 2, r * 2 + 4); g.fillRect(x - r - 2, y - r, r * 2 + 4, r * 2);
      g.fillStyle = c[0]; g.fillRect(x - r + 2, y - r, r * 2 - 4, r * 2); g.fillRect(x - r, y - r + 2, r * 2, r * 2 - 4);
      g.fillStyle = c[1]; g.fillRect(x - r + 3, y - r + 3, r, r); g.fillStyle = C.crema; g.fillRect(x - r + 3, y - r + 3, 3, 3);
      if (p.tipo !== 'bomba') AS.fx.luz(x, y, 46, p.tipo === 'sombra' ? [255, 90, 160] : [255, 190, 90], 0.08);
    }
  }
  function barraJefe(g, P, B) {
    const j = B.jefe;
    if (!j || j.cruzo) return;
    const A = P.arena, w = A.w - 60, x = A.x + 30, y = A.y + 6, d = ASALTO.jefes[j.tipo];
    T.marco(g, x - 14, y - 2, w + 28, 54);
    T.barra(g, x, y + 28, w, 18, Math.max(0, j.vida / j.max), j.enFuria ? C.naranja : C.rojo, '#3a0e12');
    AS.dibujos.icono(g, 'sala-jefe', x + 12, y + 14, 1);
    tx(g, tr(d.nombre), x + w / 2, y + 14, { col: j.enFuria ? '#ffb04a' : C.crema, ancla: 'c', max: w - 60 });
  }
  function batalla(g, P, E) {
    const B = E.batalla;
    avisos(g, P, B, E.t); LB.suelo(g, P, B, E.t); unidades(g, P, B, E); proyectiles(g, P, B); LB.encima(g, P, E); barraJefe(g, P, B);
  }
  return (g, P, p, E) => {
    const A = P.arena, tema = ASALTO.zonas[p.zona].tema;
    AS.mazmorra.pinta(g, tema, A.x, A.y, A.w, A.h, E.t, E.batalla ? E.batalla.cola.length : p.proxima.enemigos.length);
    if (E.batalla) { batalla(g, P, E); return; }
    huecos(g, P, p, E); esperando(g, P, p, E); heroes(g, P, p, E);
  };
})();

;
// Fans of Asalto · ADAPTADORES · Pinta la tira de la tienda, bajo la arena: el botón TIENDA (brilla cuando te llega la esencia para
// algo de la oferta) y los 6 huecos de objeto con lo comprado, cada uno con su icono y su nivel. Tocar la tira abre la ventana de la
// tienda (ventanas-tienda.js). En plena batalla se ve, pero no se toca.
'use strict';
AS.pinta = AS.pinta || {};
AS.pinta.tienda = (() => {
  const T = AS.tema, C = T.C, tx = AS.texto.pinta;
  const COL = [C.piedra, C.celeste, C.oro];   // el fondo del hueco, por la rareza del objeto
  // ¿hay algo en la oferta que se pueda comprar ahora mismo?
  function tienta(p) {
    const t = p.tienda, lleno = t.objetos.length >= ASALTO.tienda.huecos;
    return t.oferta.some(id => id && AS.tienda.precio(ASALTO, id) <= p.esencia && (!lleno || AS.tienda.mio(t, id)));
  }
  function boton(g, b, p, E) {
    const vale = p.fase === 'preparar' && !E.batalla, abajo = E.hunde('tienda', !vale);
    T.boton(g, b.x, b.y, b.w, b.h, vale ? C.oro : C.madera, abajo);
    if (vale && tienta(p) && (E.t % 1.4) < 0.7) { g.fillStyle = C.rojo; g.fillRect(b.x + b.w - 20, b.y + 4, 12, 12); g.fillStyle = C.crema; g.fillRect(b.x + b.w - 16, b.y + 6, 4, 5); g.fillRect(b.x + b.w - 16, b.y + 12, 4, 2); }   // un aviso rojo: ¡hay algo a tu alcance!
    tx(g, tr('TIENDA'), b.x + b.w / 2, b.y + Math.round((b.h - 8) / 2) + (abajo ? 3 : 0), { col: vale ? C.tinta : '#c8a878', borde: !vale, ancla: 'c', max: b.w - 16 });
  }
  function hueco(g, r, o) {
    const d = o && ASALTO.objetos[o.id];
    T.losa(g, r.x, r.y, r.w, r.h, d ? COL[d.rareza] : C.muro2);
    if (!d) return;
    AS.dibujos.icono(g, d.icono, r.x + Math.round(r.w / 2) - 6, r.y + Math.round(r.h / 2) - 2, 1);
    for (let i = 0; i < o.nivel; i++) { g.fillStyle = C.tinta; g.fillRect(r.x + r.w - 14, r.y + r.h - 14 - i * 9, 9, 8); g.fillStyle = C.rojo; g.fillRect(r.x + r.w - 12, r.y + r.h - 12 - i * 9, 5, 4); }   // un punto por nivel
  }
  return (g, P, p, E) => {
    const o = P.objetos, n = ASALTO.tienda.huecos, bw = Math.round(o.w * 0.27), w = Math.floor((o.w - bw - 6 - (n - 1) * 4) / n);
    boton(g, { x: o.x, y: o.y, w: bw, h: o.h }, p, E);
    for (let i = 0; i < n; i++) hueco(g, { x: o.x + bw + 6 + i * (w + 4), y: o.y, w, h: o.h - 4 }, p.tienda.objetos[i]);
    if (!E.batalla) E.zona(o, 'tienda');
  };
})();

;
// Fans of Asalto · ADAPTADORES · Pinta las reliquias que llevas en la partida, en su tira entre la arena y la tienda (P.reliquias, tarea
// #158: antes, tras elegirlas, no se veían en ningún sitio): la etiqueta RELIQUIAS y una casilla con el icono de cada una. Tocar la tira
// abre la ventana con lo que hace cada una (ventanas-reliquias.js). En plena batalla se ven, pero no se tocan, como la tienda.
'use strict';
AS.pinta = AS.pinta || {};
AS.pinta.reliquias = (() => {
  const T = AS.tema, C = T.C, tx = AS.texto.pinta;
  const HUECO = 4;

  function casilla(g, x, y, lado, id) {
    const r = ASALTO.reliquias[id];
    T.losa(g, x, y, lado, lado, C.oro);
    if (r) AS.dibujos.icono(g, AS.pinta.reliquias.icono(id, r), x + lado / 2, y + lado / 2, 1);
  }
  function mas(g, x, y, lado, n) {
    T.losa(g, x, y, lado, lado, C.madera);
    tx(g, '+' + n, x + lado / 2, y + Math.round((lado - 8) / 2), { col: C.crema, borde: true, ancla: 'c' });
  }
  // sin reliquias, la tira lo dice en apagado (y no se toca)
  function vacia(g, r) {
    tx(g, tr('Aún no tienes reliquias'), r.x + r.w / 2, r.y + Math.round((r.h - 8) / 2), { col: '#c8a878', ancla: 'c', max: r.w - 8 });
  }
  return (g, P, p, E) => {
    const r = P.reliquias, lista = p.reliquias;
    if (!lista.length) return vacia(g, r);
    const ew = Math.round(r.w * 0.27), lado = r.h, sitio = Math.floor((r.w - ew - 6 + HUECO) / (lado + HUECO));
    tx(g, tr('RELIQUIAS'), r.x + ew / 2, r.y + Math.round((r.h - 8) / 2), { col: C.oro, borde: true, ancla: 'c', max: ew - 4 });
    const se = lista.length > sitio ? sitio - 1 : lista.length, x0 = r.x + ew + 6;
    for (let i = 0; i < se; i++) casilla(g, x0 + i * (lado + HUECO), r.y, lado, lista[i]);
    if (se < lista.length) mas(g, x0 + se * (lado + HUECO), r.y, lado, lista.length - se);
    if (!E.batalla) E.zona(r, 'reliquias');
  };
})();
// el icono de una reliquia: el suyo, el de su clase o, si no tiene, la gema (como en la carta al elegirla); lo usa también la ventana
AS.pinta.reliquias.icono = (id, r) => r.icono || (r.clase ? 'clase-' + r.clase : 'gema');

;
// Fans of Asalto · ADAPTADORES · Pinta lo de abajo de la pantalla de la partida: el Altar de invocación (sus 3 columnas de runas, las
// que asoman arriba y abajo para el empujón, el giro y las líneas en oro), el botón de invocar con lo que cuesta, los empujones que
// quedan (y, con el Altar del Estallido, su botón y las runas que rompería), el banquillo, el botón UNIR, el de luchar (o el de la velocidad, en plena batalla) y la pista o el botón de deshacer del pie, con el del panel de probabilidades a la izquierda y el de las cifras a la derecha.
'use strict';
AS.pinta = AS.pinta || {};
AS.pinta.altar = (() => {
  const T = AS.tema, C = T.C, D = AS.dibujos, tx = AS.texto.pinta;
  const RUNAS = Object.keys(ASALTO.altar.pesos);

  function runa(g, r, cx, cy, k) {
    if (r === AS.altar.COMODIN) { D.icono(g, 'gema', cx, cy, k); return; }
    D.icono(g, 'clase-' + r, cx, cy, k);
  }
  // la runa que se ve en (col, i) con i de 0 a 4 (0 y 4 asoman): la del Altar, o una cualquiera mientras la columna gira
  function runaVista(p, E, col, i) {
    const G = E.giro;
    if (G && G.tipo === 'tira' && G.t < G.para[col]) return RUNAS[(Math.floor(G.t / 0.06) * 7 + col * 3 + i * 5) % RUNAS.length];
    return p.altar ? p.altar[col][i] : null;
  }
  // si empujar esa columna hacia ese lado haría línea con lo que ya se ve (la runa que entra por el otro lado no se sabe)
  function daLinea(p, col, dir) {
    const c = p.altar[col], movida = dir === 1 ? ['?', c[0], c[1], c[2], c[3]] : [c[1], c[2], c[3], c[4], '?'];
    return AS.altar.lineasDeColumna(p.altar.map((x, j) => (j === col ? movida : x)), col).length > 0;
  }
  // una flecha gorda de píxeles: s = 1 hacia abajo, -1 hacia arriba
  function flecha(g, cx, cy, s) {
    for (const [col, e] of [[C.tinta, 2], [C.crema, 0]]) {
      g.fillStyle = col;
      for (let i = 0; i < 4; i++) { const w = 16 - i * 4, y = s > 0 ? cy - 6 + i * 3 : cy + 3 - i * 3; g.fillRect(cx - w / 2 - e, y - e, w + e * 2, 3 + e * 2); }
    }
  }
  // una franja de luz que cruza un botón de vez en cuando, para que llame
  function brillo(g, b, t, cada) {
    const k = (t % cada) / 0.45;
    if (k > 1) return;
    g.save(); g.beginPath(); g.rect(b.x + 4, b.y + 3, b.w - 8, b.h - 14); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.3)';
    for (let y = 0; y < b.h; y += 4) g.fillRect(Math.round(b.x - 30 + (b.w + 60) * k - y * 0.4), b.y + y, 18, 4);
    g.restore();
  }
  function asoma(g, P, p, E, col, fila) {
    const l = P.losa(col, fila), dir = fila < 0 ? 1 : -1, r = runaVista(p, E, col, fila < 0 ? 0 : 4);
    const puede = p.fase === 'preparar' && !E.giro && p.altar && p.altarVivo && p.empujones > 0;
    const gana = puede && daLinea(p, col, dir);
    T.losa(g, l.x, l.y, l.w, l.h, gana ? (Math.floor(E.t * 5) % 2 ? C.oro : '#fff0a0') : puede ? C.celeste : C.piedra2);
    g.save(); g.beginPath(); g.rect(l.x + 3, l.y + 3, l.w - 6, l.h - 6); g.clip();
    if (r) runa(g, r, l.x + l.w / 2, fila < 0 ? l.y + l.h - 22 : l.y + 22, 2);
    if (!puede) { g.fillStyle = 'rgba(20,12,8,0.45)'; g.fillRect(l.x, l.y, l.w, l.h); }
    g.restore();
    if (!puede) return;
    flecha(g, l.x + l.w - 16, l.y + l.h / 2, dir);   // hacia dónde se mueve la columna
    if (gana) luzDeEmpujon(l);
    E.zona({ x: l.x, y: l.y - 6, w: l.w, h: l.h + 12 }, 'empuja', { col, dir });
  }
  // la luz de la runa que asoma y daría línea; en la partida guiada no, porque ya la marca la guía y la luz la taparía
  function luzDeEmpujon(l) { if (!AS.guia.activa) AS.fx.luz(l.x + l.w / 2, l.y + l.h / 2, 60, [255, 210, 80], 0.1); }
  // una losa del Altar con su runa: en oro si es de una línea, parpadeando si le falta una para serlo, y marcada si el Estallido la rompería
  function losaRuna(g, P, p, E, col, f, bote, rompe) {
    const l = P.losa(col, f), r = runaVista(p, E, col, f + 1), oro = E.celdasOro.has(col + ',' + f), casi = !E.giro && E.casi.has(col + ',' + f) && Math.floor(E.t * 4) % 2;
    T.losa(g, l.x, l.y + bote, l.w, l.h, oro ? C.oro : casi ? '#f0b85a' : r ? C.piedra : C.piedra2);
    if (r) runa(g, r, l.x + l.w / 2, l.y + l.h / 2 + bote, 2);
    else tx(g, '?', l.x + l.w / 2, l.y + l.h / 2, { t: 48, col: '#8a7a58', borde: false, ancla: 'c' });
    if (oro) AS.fx.luz(l.x + l.w / 2, l.y + l.h / 2, 70, [255, 215, 90], 0.08);
    if (rompe && r === rompe) marcaEstallido(g, l, E.t);
  }
  function columnas(g, P, p, E) {
    const G = E.giro, rompe = conEstallido(p) && estallidoListo(p, E) ? AS.altar.claseRepetida(p.altar) : null;
    for (let col = 0; col < 3; col++) {
      const bote = G && G.tipo === 'tira' && G.t >= G.para[col] && G.t < G.para[col] + 0.12 ? 4 : 0;   // el golpe al pararse
      asoma(g, P, p, E, col, -1); asoma(g, P, p, E, col, 3);
      for (let f = 0; f < 3; f++) losaRuna(g, P, p, E, col, f, bote, rompe);
    }
    zonaColumna(P, p, E);
  }
  // tocar las runas de la columna que hace línea con un empujón también la empuja: es lo que brilla, y la losa que asoma es pequeña
  // para el dedo (tarea #317)
  function zonaColumna(P, p, E) {
    if (p.fase !== 'preparar' || E.giro || !p.altar || !p.altarVivo || p.empujones <= 0) return;
    const e = AS.altar.empujonConLinea(p.altar);
    if (!e) return;
    const a = P.losa(e.col, 0), b = P.losa(e.col, 2);
    E.zona({ x: a.x, y: a.y, w: a.w, h: b.y + b.h - a.y }, 'empuja', { col: e.col, dir: e.dir });
  }
  function invocar(g, P, p, E) {
    const b = P.invocar, sitio = AS.equipo.hayHueco(p.equipo), coste = p.coste, llega = p.oro >= coste;
    const vale = p.fase === 'preparar' && !E.giro && sitio && llega, late = vale ? Math.round(Math.abs(Math.sin(E.t * 4)) * 2) : 0;
    const abajo = E.hunde('invoca', !vale);
    T.boton(g, b.x, b.y - late, b.w, b.h, vale ? C.naranja : C.madera, abajo);
    if (vale) brillo(g, { x: b.x, y: b.y - late, w: b.w, h: b.h }, E.t, 2.4);
    const y = b.y - late + (abajo ? 3 : 0);
    tx(g, sitio ? tr('INVOCAR') : tr('SIN SITIO'), b.x + b.w / 2, y + Math.round(b.h * 0.33), { t: 48, col: vale ? C.crema : '#d8b890', ancla: 'c', max: b.w - 14 });
    if (coste === 0) tx(g, tr('GRATIS'), b.x + b.w / 2, y + Math.round(b.h * 0.7), { col: '#b8ff7a', ancla: 'c' });
    else { D.icono(g, 'moneda', b.x + b.w / 2 - 20, y + Math.round(b.h * 0.7), 1); tx(g, String(coste), b.x + b.w / 2, y + Math.round(b.h * 0.7), { col: llega ? C.oro : '#ff7a6a' }); }
    if (p.racha >= 2) {   // la racha de invocaciones seguidas con línea, en la esquina del botón
      const w = 54, x = b.x + b.w - w - 8, yy = y + Math.round(b.h * 0.7) - 18;
      T.losa(g, x, yy, w, 34, C.oro);
      tx(g, 'x' + p.racha, x + w / 2, yy + 15, { col: C.tinta, borde: false, ancla: 'c', max: w - 8 });
    }
    E.zona(b, 'invoca');
  }
  const conEstallido = p => AS.reglas.estallidos(ASALTO, p.maquina) > 0;
  // ¿se puede usar ya el Estallido? (hay uno, hay tirada de esta oleada y hay alguna clase repetida que romper)
  const estallidoListo = (p, E) => p.fase === 'preparar' && !E.giro && p.estallidos > 0 && !!p.altar && p.altarVivo && !!AS.altar.claseRepetida(p.altar);
  function empujon(g, P, p, E) {
    const dos = conEstallido(p), b = dos ? P.empujonMedio : P.empujon, hay = p.empujones > 0;
    T.losa(g, b.x, b.y, b.w, b.h, hay ? C.azul : C.madera2);
    if (dos) { flecha(g, b.x + 17, b.y + b.h / 2 - 1, 1); tx(g, String(p.empujones), b.x + b.w - 17, b.y + b.h / 2, { col: hay ? C.crema : '#c8a878', ancla: 'c' }); }   // en pequeño: la flecha del empujón y cuántos quedan
    else tx(g, tr('EMPUJÓN') + ' ' + p.empujones, b.x + b.w / 2, b.y + b.h / 2, { col: hay ? C.crema : '#c8a878', ancla: 'c', max: b.w - 12 });
    E.zona(b, 'ayuda-empujon');
    if (dos) estallido(g, P, p, E);
  }
  // el botón del Estallido (solo en su máquina): uno por oleada; encendido, late en oro
  function estallido(g, P, p, E) {
    const b = P.estallido, vale = estallidoListo(p, E), queda = p.estallidos > 0;
    T.losa(g, b.x, b.y, b.w, b.h, vale ? (Math.floor(E.t * 3) % 2 ? C.oro : C.naranja) : queda ? C.oro2 : C.madera2);
    tx(g, tr('ESTALLIDO'), b.x + b.w / 2, b.y + b.h / 2, { col: queda ? C.tinta : '#c8a878', borde: false, ancla: 'c', max: b.w - 12 });
    if (vale) AS.fx.luz(b.x + b.w / 2, b.y + b.h / 2, 70, [255, 170, 70], 0.08);
    E.zona(b, 'estalla');
  }
  // las runas que rompería el Estallido, marcadas con cuatro esquinas rojas que laten
  function marcaEstallido(g, l, t) {
    const k = 12 + Math.round(Math.abs(Math.sin(t * 5)) * 4);
    g.fillStyle = C.rojo;
    for (const [x, y] of [[l.x + 3, l.y + 3], [l.x + l.w - 3 - k, l.y + 3], [l.x + 3, l.y + l.h - 9], [l.x + l.w - 3 - k, l.y + l.h - 9]]) g.fillRect(x, y, k, 6);
    for (const [x, y] of [[l.x + 3, l.y + 3], [l.x + l.w - 9, l.y + 3], [l.x + 3, l.y + l.h - 3 - k], [l.x + l.w - 9, l.y + l.h - 3 - k]]) g.fillRect(x, y, 6, k);
  }
  function banquillo(g, P, p, E) {
    P.banquillo.forEach((b, i) => {
      const h = p.equipo.banquillo[i], sitio = { donde: 'banquillo', i };
      T.losa(g, b.x, b.y, b.w, b.h, h ? C.piedra : C.muro2);
      if (!h) { if (i === p.equipo.banquillo.length) tx(g, tr('BANQUILLO'), b.x + b.w / 2, b.y + b.h / 2, { col: '#c8a878', ancla: 'c', max: b.w - 12 }); E.zona(b, 'hueco', sitio); return; }
      E.zona(b, 'heroe', sitio);
      if (E.ocultos.has(h.id) || (E.arrastre && E.arrastre.h.id === h.id && E.arrastre.movido)) return;
      D.busto(g, D.cual(AS.aspecto.deHeroe(ASALTO, h), h.tipo), { x: b.x + 4, y: b.y + 4, w: Math.round(b.w * 0.58), h: b.h - 9 }, h.dorado);
      ASALTO.heroes[h.tipo].clases.forEach((k, j) => D.icono(g, 'clase-' + k, b.x + b.w - 58 + j * 34, b.y + b.h - 22, 1));   // sus dos clases
      T.losa(g, b.x + b.w - 40, b.y + 5, 34, 30, h.rama ? C.oro : C.crema);
      tx(g, String(h.nivel), b.x + b.w - 23, b.y + 20, { col: C.tinta, borde: false, ancla: 'c', max: 28 });
    });
  }
  // el botón UNIR: enciende el modo de unir (se eligen dos héroes y una ventana dice qué gana el que se queda)
  function unir(g, P, p, E) {
    if (E.batalla) return;
    const b = P.unir, hay = AS.equipo.todos(p.equipo).length >= 2 && p.fase === 'preparar', on = !!E.unir;
    const abajo = E.hunde('unir', on || !hay);
    T.boton(g, b.x, b.y, b.w, b.h, on ? C.oro : hay ? C.verde : C.madera, abajo);
    if (on) brillo(g, b, E.t, 1.2);
    tx(g, on ? tr('CANCELAR') : tr('UNIR'), b.x + b.w / 2, b.y + Math.round((b.h - 8) / 2) + (abajo ? 3 : 0), { t: on ? 32 : 48, col: on ? C.tinta : C.crema, borde: !on, ancla: 'c', max: b.w - 16 });
    E.zona(b, 'unir');
  }
  function luchar(g, P, p, E) {
    const b = E.batalla ? P.fila : P.luchar;
    if (E.batalla) {
      const abajo = E.hunde('velocidad');
      T.boton(g, b.x, b.y, b.w, b.h, C.azul, abajo);
      tx(g, tr('VELOCIDAD x{n}', { n: E.vel }), b.x + b.w / 2, b.y + Math.round((b.h - 8) / 2) + (abajo ? 3 : 0), { t: 48, col: C.crema, ancla: 'c' });
      E.zona(b, 'velocidad');
      return;
    }
    const vale = p.fase === 'preparar' && !E.giro;
    const abajo = E.hunde('lucha', !vale);
    T.boton(g, b.x, b.y, b.w, b.h, vale ? C.rojo : C.madera, abajo);
    if (vale && (p.oro < p.coste || !AS.equipo.hayHueco(p.equipo))) brillo(g, b, E.t, 1.6);   // ya no se puede invocar más: toca luchar
    tx(g, tr('¡A LUCHAR!'), b.x + b.w / 2, b.y + Math.round((b.h - 8) / 2) + (abajo ? 3 : 0), { t: 64, col: C.crema, ancla: 'c', max: b.w - 30 });
    E.zona(b, 'lucha');
  }
  // el botón de las cifras del combate, a la derecha del pie, cuando ya ha habido algún combate: devuelve el ancho que ocupa
  function cifras(g, P, E) {
    if (E.batalla || !Object.keys(E.casos.cifras.ultimo).length) return 0;
    const b = { x: P.W - 58, y: P.pie - 21, w: 50, h: 44 };
    const hunde = E.hunde('cifras'), k = hunde ? 3 : 0;
    T.boton(g, b.x, b.y, b.w, b.h, C.azul, hunde);
    for (const [i, h] of [8, 14, 20].entries()) { g.fillStyle = C.tinta; g.fillRect(b.x + 10 + i * 11, b.y + k + 30 - h, 10, h + 2); g.fillStyle = C.crema; g.fillRect(b.x + 12 + i * 11, b.y + k + 32 - h, 6, h - 2); }   // tres barras que suben
    E.zona(b, 'cifras');
    return b.w + 8;
  }
  // el botón del panel de probabilidades, a la izquierda del pie (fuera de la batalla y de la partida guiada): devuelve el ancho que ocupa
  function suerte(g, P, p, E) {
    if (E.batalla || p.guiada) return 0;
    const b = { x: 8, y: P.pie - 21, w: 50, h: 44 };
    const hunde = E.hunde('suerte'), k = hunde ? 3 : 0;
    T.boton(g, b.x, b.y, b.w, b.h, C.naranja, hunde);
    tx(g, '%', b.x + b.w / 2, b.y + k + 18, { t: 48, col: C.crema, ancla: 'c' });
    E.zona(b, 'suerte');
    return b.w + 8;
  }
  function pie(g, P, p, E) {
    const izq = suerte(g, P, p, E), ocupa = Math.max(izq, cifras(g, P, E));
    if (p.puedeDeshacer && !E.batalla) {
      const w = 260, b = { x: Math.round(P.W / 2 - w / 2), y: P.pie - 21, w, h: 44 };
      const hunde = E.hunde('deshace'), k = hunde ? 3 : 0;
      T.boton(g, b.x, b.y, b.w, b.h, C.naranja, hunde);
      tx(g, tr('DESHACER'), P.W / 2, b.y + k + 19, { col: C.crema, ancla: 'c' });
      E.zona(b, 'deshace');
      return;
    }
    if (E.pista) tx(g, E.pista, P.W / 2, P.pie, { col: C.crema, ancla: 'c', max: P.W - 16 - 2 * ocupa });
  }
  // la reja de hierro del Altar: un barrote entre columna y columna, y otro encima y debajo de las nueve losas
  function reja(g, P) {
    const a = P.altar, l0 = P.losa(0, 0), l1 = P.losa(1, 0), l8 = P.losa(2, 2), hueco = l1.x - l0.x - l0.w;
    for (const col of [1, 2]) T.barrote(g, P.losa(col, 0).x - hueco, a.y + 7, hueco, a.h - 14);
    for (const y of [l0.y - hueco, l8.y + l8.h]) T.barrote(g, a.x + 7, y, a.w - 14, hueco);
  }
  return (g, P, p, E) => {
    const a = P.altar, y0 = P.arena.y + P.arena.h;
    g.fillStyle = C.noche; g.fillRect(0, y0, P.W, P.H - y0);
    g.fillStyle = C.tinta; g.fillRect(0, y0, P.W, 4); g.fillStyle = C.oro2; g.fillRect(0, y0 + 4, P.W, 2);
    T.marco(g, a.x, a.y, a.w, a.h);
    reja(g, P);
    AS.pinta.tienda(g, P, p, E); AS.pinta.reliquias(g, P, p, E);
    columnas(g, P, p, E); invocar(g, P, p, E); empujon(g, P, p, E); banquillo(g, P, p, E); unir(g, P, p, E); luchar(g, P, p, E); pie(g, P, p, E);
  };
})();

;
// Fans of Asalto · ADAPTADORES · Las piedras de destino a la vista: su losa al final de la tira de misiones (por dónde va la misión de
// piedra, las oleadas que le quedan y, si hay piedras en la bolsa, el aviso de que se pueden usar; al tocarla se abre su ventana,
// ventanas-piedras.js) lo que dice la cinta cuando sale una misión de piedra, se gana la piedra o caduca, el dibujo de cada piedra (por
// código, con el color de su tipo) y lo que trae además cada una. No decide nada.
'use strict';
AS.pinta = AS.pinta || {};
AS.pinta.piedras = (() => {
  const T = AS.tema, C = T.C, tx = AS.texto.pinta, URLS = {};
  // una piedra de 9 x 8 puntos, del color de su tipo: X el borde, L la luz, C su color, S la sombra
  const FORMA = ['...XXX...', '..XLLCX..', '.XLCCCCX.', 'XLCCCCCSX', 'XCCCCCSSX', '.XCCCSSX.', '..XCSSX..', '...XXX...'];
  // la piedra con su centro en (x, y); k = el tamaño de cada punto
  function dibuja(g, piedra, x, y, k) {
    const col = ASALTO.piedras.tipos[piedra].col, t = { X: C.tinta, L: T.tono(col, 0.55), C: col, S: T.tono(col, -0.35) };
    const x0 = Math.round(x - FORMA[0].length * k / 2), y0 = Math.round(y - FORMA.length * k / 2);
    FORMA.forEach((fila, j) => { for (let i = 0; i < fila.length; i++) if (fila[i] !== '.') { g.fillStyle = t[fila[i]]; g.fillRect(x0 + i * k, y0 + j * k, k, k); } });
  }
  // la misma piedra como imagen, para las ventanas
  function img(piedra) {
    if (!URLS[piedra]) {
      const cv = document.createElement('canvas');
      cv.width = FORMA[0].length; cv.height = FORMA.length;
      dibuja(cv.getContext('2d'), piedra, cv.width / 2, cv.height / 2, 1);
      URLS[piedra] = cv.toDataURL();
    }
    return `<img class="as-pix as-ico2" src="${URLS[piedra]}" alt="">`;
  }
  const nombre = piedra => tr(ASALTO.piedras.tipos[piedra].nombre);
  // lo que trae además (las 12 nuevas), con sus cifras; las 3 de siempre, nada
  const que = piedra => { const t = ASALTO.piedras.tipos[piedra]; return t.txt ? tr(t.txt, t.extra) : ''; };
  const pide = m => tr(ASALTO.piedras.misiones[m.id].txt, { n: m.meta });
  const plazo = n => (n === 1 ? tr('Solo te queda esta oleada') : tr('Te quedan {n} oleadas', { n }));
  // un cuadradito por cada oleada que le queda a la misión, arriba a la derecha
  function oleadas(g, x, y, n) {
    for (let i = 0; i < n; i++) { g.fillStyle = C.tinta; g.fillRect(x - 9 - i * 9, y, 8, 8); g.fillStyle = n === 1 ? C.rojo : C.crema; g.fillRect(x - 7 - i * 9, y + 2, 4, 4); }
  }
  // la barra de la misión y las oleadas que le quedan
  function marcador(g, r, m) {
    g.fillStyle = C.tinta; g.fillRect(r.x + 6, r.y + r.h - 11, r.w - 12, 5);
    g.fillStyle = C.azul; g.fillRect(r.x + 6, r.y + r.h - 11, Math.round((r.w - 12) * m.va / m.meta), 5);
    oleadas(g, r.x + r.w - 3, r.y + 4, m.quedan);
  }
  // qué dice la losa: con piedras en la bolsa, USAR; con misión, por dónde va (con el icono al lado); sin nada, apagada
  function rotulo(s) {
    if (s.bolsa.length) return { txt: tr('USAR') + ' x' + s.bolsa.length, claro: true, icono: false };
    return s.mision ? { txt: s.mision.va + '/' + s.mision.meta, claro: true, icono: true } : { txt: tr('PIEDRAS'), claro: false, icono: false };
  }
  function losa(g, r, p, E) {
    const s = p.piedras, R = rotulo(s), luce = s.bolsa.length && p.fase === 'preparar' && !E.batalla && Math.floor(E.t * 3) % 2;
    T.losa(g, r.x, r.y, r.w, r.h, luce ? C.oro : R.claro ? C.celeste : C.madera2);
    if (R.icono) dibuja(g, s.mision.piedra, r.x + 22, r.y + Math.round(r.h / 2) - 4, 3);
    tx(g, R.txt, R.icono ? r.x + 40 + (r.w - 46) / 2 : r.x + r.w / 2, r.y + Math.round(r.h / 2) - 4, { col: R.claro ? C.tinta : C.crema, borde: !R.claro, ancla: 'c', max: R.icono ? r.w - 50 : r.w - 14 });
    if (s.mision) marcador(g, r, s.mision);
    E.zona(r, 'piedras');
  }
  // lo que dice la cinta de cada aviso de piedra: { titulo, texto, texto2 (segunda línea), col }
  const CINTA = {
    'piedra-mision': a => ({ titulo: tr('MISIÓN DE PIEDRA'), texto: pide(a), texto2: plazo(a.quedan), col: C.azul }),
    piedra: a => ({ titulo: tr('¡PIEDRA DE DESTINO!'), texto: nombre(a.piedra), texto2: que(a.piedra) || tr('Tócala arriba para usarla'), col: C.verde }),
    'piedra-caducada': () => ({ titulo: tr('MISIÓN DE PIEDRA CADUCADA'), texto: tr('Se acabó el plazo'), texto2: tr('Pronto saldrá otra'), col: C.sangre }),
  };
  const cinta = a => (CINTA[a.tipo] ? CINTA[a.tipo](a) : null);
  return { losa, cinta, nombre, que, pide, plazo, dibuja, img };
})();

;
// Fans of Asalto · ADAPTADORES · Las metas a la vista durante la partida: la tira de misiones en lo alto de la arena (el icono de cada
// una, por dónde va y su barra; al tocarla se abre la ventana con el detalle) y la cinta de «¡MISIÓN CUMPLIDA!» con su premio, que sale
// cuando la partida avisa de que una se ha cobrado. No decide nada: pinta lo que dice la partida.
'use strict';
AS.pinta = AS.pinta || {};
AS.pinta.misiones = (() => {
  const T = AS.tema, C = T.C, tx = AS.texto.pinta;

  // cómo se reparte la tira entre n misiones y, al final, la losa de las piedras de destino: { w (de cada misión), misiones, piedras }
  function reparto(P, n) {
    const r = P.misiones, w = Math.floor((r.w - 4 * n) / (n + 1)), fin = r.x + n * (w + 4);
    return { w, misiones: { x: r.x, y: r.y, w: fin - 4 - r.x, h: r.h }, piedras: { x: fin, y: r.y, w: r.x + r.w - fin, h: r.h } };
  }
  function tira(g, P, p, E) {
    if (E.batalla && E.batalla.jefe) return;   // ahí va la barra del jefe
    const r = P.misiones, lista = p.misiones, R = reparto(P, lista.length), w = R.w;
    lista.forEach((m, i) => {
      const d = ASALTO.misiones.lista[m.id], x = r.x + i * (w + 4), brilla = E.misionHecha && E.misionHecha.tipo === 'mision' && E.misionHecha.id === m.id && Math.floor(E.t * 8) % 2;
      T.losa(g, x, r.y, w, r.h, m.acabada ? C.verde : brilla ? C.oro : C.madera2);
      AS.dibujos.icono(g, d.icono, x + 22, r.y + Math.round(r.h / 2) - 3, 1);
      tx(g, m.acabada ? tr('HECHA') : m.va + '/' + m.meta, x + 40 + (w - 46) / 2, r.y + Math.round(r.h / 2) - 4, { col: brilla ? C.tinta : C.crema, borde: !brilla, ancla: 'c', max: w - 50 });
      g.fillStyle = C.tinta; g.fillRect(x + 6, r.y + r.h - 11, w - 12, 5);
      g.fillStyle = m.acabada ? C.crema : C.oro; g.fillRect(x + 6, r.y + r.h - 11, Math.round((w - 12) * (m.acabada ? 1 : m.va / m.meta)), 5);
      E.zona({ x, y: r.y, w, h: r.h }, 'misiones');
    });
    AS.pinta.piedras.losa(g, R.piedras, p, E);
  }
  // lo que queda encima de las cintas: la tira de misiones o, si la tapa, la franja de la guía o de un consejo (van debajo de ella)
  const encima = P => (AS.guia.activa ? P.guia : AS.consejos.tapa || P.misiones);
  // una misión cobrada (o un aviso de las piedras de destino): a la cola de las cintas, con su sonido y, si paga, sus monedas al contador
  const avisa = (E, a) => { E.cumplidas.push(a); };
  function cinta(g, P, E, dt) {
    const a = E.cumplidas[0];
    if (!a) { E.misionHecha = null; return; }
    if (E.misionHecha !== a && AS.ventanas.abierta()) return;   // con una ventana delante no se vería: espera
    const DURA = a.tipo === 'mision' ? 2 : 2.8;   // los avisos de piedra traen más que leer
    if (E.misionHecha !== a) {   // empieza a enseñarse ahora
      E.misionHecha = a; a.t = 0;
      AS.suena(a.tipo === 'piedra-caducada' ? 'noVale' : 'mision');
      if (a.oro) AS.fx.monedas(P.W / 2, P.misiones.y + 70, 3 + a.oro, E.destinoOro.x, E.destinoOro.y, () => AS.suena('moneda'));
      if (a.tipo !== 'piedra-caducada') AS.fx.fogonazo(0.18, '#fff3d6');
    }
    a.t += dt;
    if (a.t >= DURA) { E.cumplidas.shift(); return; }
    const k = Math.min(1, a.t / 0.18), w = Math.min(P.W - 16, 440), x = Math.round(P.W / 2 - w / 2), arriba = encima(P), y = arriba.y + arriba.h + 6 - Math.round((1 - k) * 24);
    g.globalAlpha = a.t > DURA - 0.25 ? Math.max(0, (DURA - a.t) / 0.25) : k;
    const c = AS.pinta.piedras.cinta(a) || { titulo: tr('¡MISIÓN CUMPLIDA!'), texto: tr('+{o} de oro · +{p} plumas', { o: a.oro, p: a.plumas }), col: C.verde };
    T.cinta(g, x, y, w, 50, c.col);
    tx(g, c.titulo, P.W / 2, y + 21, { col: C.crema, ancla: 'c', max: w - 50 });
    const m = c.texto2 ? 6 : 30;   // con dos líneas, el pergamino va más ancho
    T.pergamino(g, x + m, y + 46, w - 2 * m, c.texto2 ? 72 : 44);
    tx(g, c.texto, P.W / 2, y + 67, { col: C.tinta, borde: false, ancla: 'c', max: w - 2 * m - 24 });
    if (c.texto2) tx(g, c.texto2, P.W / 2, y + 95, { col: C.sangre, borde: false, ancla: 'c', max: w - 2 * m - 24 });
    g.globalAlpha = 1;
  }
  const pinta = (g, P, p, E, dt) => { tira(g, P, p, E); cinta(g, P, E, dt); };
  pinta.avisa = avisa; pinta.reparto = reparto;
  return pinta;
})();

;
// Fans of Asalto · ADAPTADORES · Las ventanas de la partida, en pergamino (HTML sobre el lienzo): la ficha de un héroe (con el ascenso
// a una de sus dos clases), la confirmación de unir dos héroes (qué gana el que se queda), la de una clase, los premios (elegir reliquia, abrir el cofre, el botín del jefe), las misiones con lo siguiente por conseguir, el final de la partida,
// la pausa y los anuncios (con la capa común de core). Cada ventana llama a los casos de uso y se cierra; no decide reglas.
'use strict';
AS.ventanas = (() => {
  const D = AS.dibujos, fx = AS.fx;
  const modal = () => $('#as-modal'), tarjeta = () => $('#as-tarjeta');
  const ico = (nombre, clase) => `<img class="as-pix ${clase || 'as-ico'}" src="${D.rutaIcono(nombre)}" alt="">`;
  const iconoDe = (id, r) => r.icono || (r.clase ? 'clase-' + r.clase : 'gema');
  const btn = (id, txt, clase) => `<button class="as-btn ${clase || ''}" id="${id}" type="button">${txt}</button>`;

  function abre(html, clase) {
    tarjeta().className = 'as-perg ' + (clase || '');
    tarjeta().innerHTML = html;
    modal().hidden = false;
    return tarjeta();
  }
  function cierra() { modal().hidden = true; tarjeta().innerHTML = ''; }
  const abierta = () => !modal().hidden || viendo;
  const alPulsar = (id, hace) => { const b = $('#' + id); if (b) b.onclick = () => { AS.suena('clic'); hace(); }; };

  /* ---------- los anuncios: todos pasan por la capa común de core (ANUNCIOS.ver); aquí solo el premio y su aviso ---------- */
  let viendo = false;
  // pone el anuncio del sitio y, solo si se ve entero, llama a alAcabar (que da el premio). Cerrado o fallido: sin premio. Un toque
  // mientras hay uno en marcha no abre otro
  async function anuncio(sitio, alAcabar) {
    if (viendo) return;
    viendo = true;
    let r = null;
    // con «Sin anuncios» (ADR 200) el clic que pondría el anuncio da el premio directo, con los mismos topes: lo decide AS.casos.verAnuncio
    try { r = await AS.casos.verAnuncio(sitio, s => ANUNCIOS.ver(s)); } catch (e) { console.error('anuncio', sitio, e); toast(tr('El anuncio no se ha podido ver')); } finally { viendo = false; }
    if (r && r.visto) alAcabar();
  }
  // el aviso del premio: qué ganas y cuánto (con el sonido del cofre)
  function premio(txt) { AS.suena('cofre'); toast(txt, true); }

  /* ---------- la ficha de un héroe y su ascenso ---------- */
  function htmlHeroe(h, cifras) {
    const d = ASALTO.heroes[h.tipo], her = AS.heroe.herencias(ASALTO, h);
    const titulo = h.rama ? ' · ' + tr(ASALTO.ramas[h.rama].titulo) : '';
    const clases = d.clases.map(k => `<span class="as-chip" style="--c:${ASALTO.clases[k].col}">${ico('clase-' + k)}${tr(ASALTO.clases[k].nombre)}${h.rama === k ? ' x2' : ''}</span>`).join('');
    return `<div class="as-ficha"><i class="as-retrato as-pix${h.dorado ? ' as-dorado' : ''}" style="${D.cssRetrato(D.cual(AS.aspecto.deHeroe(ASALTO, h), h.tipo), 2)}"></i><div><h2>${d.nombre}${titulo}</h2><p class="as-nivel"><b class="as-q${h.rareza}">${tr(ASALTO.rarezas[h.rareza].nombre)}</b> · ${tr('Nivel {n}', { n: h.nivel })}${h.dorado ? ' · ' + tr('Animal Dorado') : ''}</p><p>${clases}</p></div></div>
      <p class="as-cifras">${ico('corazon')}${cifras.vida} &nbsp; ${ico('equipo-arma')}${Math.round(cifras.dano)} &nbsp; ${tr('cada {s} s', { s: cifras.cada.toFixed(2) })}</p>
      <p class="as-nota">${tr('De nacimiento:')} ${propia(h.cifras.vida)} ${tr('de vida')} · ${propia(h.cifras.dano)} ${tr('de daño')}</p>
      <h3>${tr('IMPRONTAS')}</h3><ul class="as-lista">${htmlImprontas(h, her)}</ul><p class="as-nota">${tr('Al unir a un héroe, su clase se graba en un hueco libre. Cada 2 de la misma clase suben su efecto.')}</p>`;
  }
  const propia = v => { const n = Math.round((v - 1) * 100); return `<b class="${n < 0 ? 'as-menos' : 'as-mas'}">${n < 0 ? '−' : '+'}${Math.abs(n)} %</b>`; };
  // los 3 huecos de impronta: con su clase y lo que da, libre, o cerrado hasta su nivel
  function htmlImprontas(h, her) {
    const N = ASALTO.niveles, puestas = AS.heroe.improntas(ASALTO, h), abiertos = AS.heroe.huecos(ASALTO, h);
    return N.huecos.map((nivel, i) => {
      if (i >= abiertos) return `<li class="as-item as-cerrada"><i class="as-hueco"></i><div><span class="as-candado">${tr('Se abre al nivel {n}', { n: nivel })}</span></div></li>`;
      const k = puestas[i];
      if (!k) return `<li class="as-item"><i class="as-hueco"></i><div><span>${tr('Hueco libre')}</span></div></li>`;
      const efecto = her[k] ? tr(ASALTO.herencias[k].txt, { v: ASALTO.herencias[k].v * her[k] }) : tr('Le falta otro {clase} para despertar', { clase: tr(ASALTO.clases[k].nombre) });
      return `<li class="as-item">${ico('clase-' + k, 'as-ico2')}<div><b style="color:${ASALTO.clases[k].col}">${tr(ASALTO.clases[k].nombre)} <small>${h.marcas[k]}</small></b><span>${efecto}</span></div></li>`;
    }).join('');
  }
  function heroe(E, sitio) {
    const p = E.casos.partida, h = AS.equipo.leer(p.equipo, sitio);
    if (!h || AS.ventanas.leyendas.abreSiEspera(E, h)) return;   // el legendario que espera su carta de Despertar abre esa ventana
    const cifras = AS.poder.deHeroe(ASALTO, h, { ...p.contexto, nivel: p.sinergias.nivel });
    const puede = AS.heroe.puedeAscender(ASALTO, h) && p.fase === 'preparar';
    const ramas = puede ? `<h3>${tr('ASCIENDE: ELIGE UNA CLASE')}</h3>` + ASALTO.heroes[h.tipo].clases.map(k => `<button class="as-carta" data-rama="${k}" type="button" style="--c:${ASALTO.clases[k].col}">${ico('clase-' + k, 'as-ico2')}<b>${tr(ASALTO.ramas[k].titulo)}</b><span>${tr(ASALTO.ramas[k].txt)}</span></button>`).join('')
      : h.rama ? `<p class="as-nota">${tr(ASALTO.ramas[h.rama].txt)}</p>` : `<p class="as-nota">${tr('Al nivel {n} podrá ascender a una de sus dos clases.', { n: ASALTO.niveles.ascenso })}</p>`;
    const t = abre(htmlHeroe(h, cifras) + ramas + AS.ventanas.leyendas.camino(h, p.despertar.abiertos) + btn('as-cerrar', tr('CERRAR'), 'as-azul'));
    alPulsar('as-cerrar', cierra);
    for (const b of t.querySelectorAll('[data-rama]')) b.onclick = () => {
      const r = E.casos.asciende(sitio, b.dataset.rama);
      cierra();
      if (!r.ok) return;
      const s = AS.pantalla.puntoDe(sitio);
      AS.pantalla.E.ascensos.set(h.id, 1);   // destello blanco que se apaga y deja ver su dibujo superior
      fx.columna(s.x, s.y, [255, 230, 140], 320); fx.onda(s.x, s.y - 40, 90, '#ffd23a'); fx.brasas(s.x, s.y - 20, 24, '#ffd23a', 40); fx.fogonazo(0.35, '#ffe9a0'); fx.sacude(6);
      AS.pantalla.cartel(tr('¡ASCENSO!'), ASALTO.heroes[h.tipo].nombre + ' · ' + tr(ASALTO.ramas[b.dataset.rama].titulo), '#c8901c', 1.6);
      AS.suena('asciende');
    };
  }
  /* ---------- unir dos héroes: qué gana el que se queda, antes de confirmar ---------- */
  const IMPRONTA = { nueva: 'Graba la impronta de {clase} en un hueco libre', sube: 'Su impronta de {clase} sube: {efecto}',
    suma: 'Una marca más de {clase}: le falta otra para subir', guardada: 'No le queda hueco para {clase}: se guarda hasta que abra otro' };
  function caraUnion(h, pie) {
    return `<div><i class="as-retrato as-pix${h.dorado ? ' as-dorado' : ''}" style="${D.cssRetrato(D.cual(AS.aspecto.deHeroe(ASALTO, h), h.tipo), 2)}"></i><b>${ASALTO.heroes[h.tipo].nombre}</b><span class="as-q${h.rareza}">${tr(ASALTO.rarezas[h.rareza].nombre)} · ${tr('Nivel {n}', { n: h.nivel })}</span><small>${pie}</small></div>`;
  }
  // lo que gana además de nivel, vida y daño: su impronta y, si toca, rareza, hueco nuevo, ascenso o dorado
  function extrasUnion(v) {
    const A = v.antes, Z = v.despues, k = v.clase, her = ASALTO.herencias[k];
    const lista = [tr(IMPRONTA[v.impronta], { clase: tr(ASALTO.clases[k].nombre), efecto: tr(her.txt, { v: her.v * (Z.herencias[k] || 0) }) })];
    if (Z.rareza > A.rareza) lista.push(tr('Sube a {rareza}', { rareza: tr(ASALTO.rarezas[Z.rareza].nombre) }));
    if (Z.huecos > A.huecos) lista.push(tr('Abre otro hueco de impronta'));
    if (Z.dorado && !A.dorado) lista.push(tr('Se vuelve Animal Dorado'));
    if (Z.puedeAscender && !A.puedeAscender) lista.push(tr('¡Ya puede ascender!'));
    return lista.map(t => `<li><span>${t}</span></li>`).join('');
  }
  const avisoUnion = b => (b.a ? tr('Ojo: con un héroe menos en el campo, {clase} baja al nivel {n}', { clase: tr(ASALTO.clases[b.clase].nombre), n: b.a })
    : tr('Ojo: con un héroe menos en el campo, se apaga {clase}', { clase: tr(ASALTO.clases[b.clase].nombre) }));
  // v: la vista previa (AS.union.vista); al: { si, alReves, no }. Nada cambia hasta pulsar UNIR
  function union(E, v, al) {
    const A = v.antes, Z = v.despues, a = ASALTO.heroes[v.seUne.tipo].nombre, b = ASALTO.heroes[v.queda.tipo].nombre;
    const fila = (icono, txt, de, hasta) => `<li><span>${icono}${txt}</span><b>${de} → <em class="as-mas">${hasta}</em></b></li>`;
    abre(`<h2>${tr('UNIR HÉROES')}</h2><div class="as-union">${caraUnion(v.seUne, tr('SE UNE'))}<i class="as-union-mas">+</i>${caraUnion(v.queda, tr('SE QUEDA'))}</div>
      <p class="as-nota">${tr('{a} se une a {b} y desaparece.', { a, b })}</p><h3>${tr('{b} GANA', { b })}</h3>
      <ul class="as-lista as-resumen">${fila('', tr('Nivel'), A.nivel, Z.nivel)}${fila(ico('corazon'), tr('Vida'), A.vida, Z.vida)}${fila(ico('equipo-arma'), tr('Daño'), A.dano, Z.dano)}${extrasUnion(v)}</ul>
      ${v.bajan.map(x => `<p class="as-nota as-menos">${avisoUnion(x)}</p>`).join('')}
      <div class="as-fila">${btn('as-unir-si', tr('UNIR'), 'as-verde')}${btn('as-unir-reves', tr('AL REVÉS'), 'as-naranja')}</div>` + btn('as-unir-no', tr('CANCELAR'), 'as-azul as-chico'));
    alPulsar('as-unir-si', () => { cierra(); al.si(); });
    alPulsar('as-unir-reves', () => { cierra(); al.alReves(); });
    alPulsar('as-unir-no', () => { cierra(); al.no(); });
  }
  function clase(E, k) {
    const d = ASALTO.clases[k], s = E.casos.partida.sinergias, nivel = s.nivel[k];
    const filas = d.umbral.map((u, i) => `<li class="${nivel === i + 1 ? 'as-on' : ''}">${tr('{n} puntos', { n: u })}: ${tr(d.txt, { v: d.v[i] })}</li>`).join('');
    abre(`<h2>${ico('clase-' + k, 'as-ico2')} ${tr(d.nombre)}</h2><p class="as-nivel">${tr('Tienes {n} puntos', { n: s.puntos[k] || 0 })}</p><ul class="as-lista">${filas}</ul>
      <p class="as-nota">${tr('Cada héroe del campo da 1 punto a cada una de sus dos clases, y 2 a la que elige al ascender.')}</p>` + btn('as-cerrar', tr('CERRAR'), 'as-azul'));
    alPulsar('as-cerrar', cierra);
  }

  /* ---------- los premios de la oleada ---------- */
  function reliquia(E, sigue) {
    const p = E.casos.partida, ops = p.premio.opciones;
    const cartas = ops.map(id => { const r = ASALTO.reliquias[id]; return `<button class="as-carta" data-rel="${id}" type="button">${ico(iconoDe(id, r), 'as-ico2')}<b>${tr(r.nombre)}</b><span>${tr(r.txt)}</span></button>`; }).join('');
    const t = abre(`<h2>${tr('ELIGE UNA RELIQUIA')}</h2>${cartas}<div class="as-fila">${btn('as-rel-otras', tr('OTRAS 3 · ANUNCIO'), 'as-oro')}${btn('as-rel-todas', tr('LAS 3 · ANUNCIO'), 'as-oro')}</div>`);
    for (const b of t.querySelectorAll('[data-rel]')) b.onclick = () => { if (E.casos.eligeReliquia(b.dataset.rel).ok) { AS.suena('cofre'); sigue(); } };
    alPulsar('as-rel-otras', () => anuncio('reliquias-otras', () => { E.casos.refrescaReliquias(); premio(tr('Otras 3 reliquias')); reliquia(E, sigue); }));
    alPulsar('as-rel-todas', () => anuncio('reliquias-todas', () => { if (E.casos.todasLasReliquias().ok) { premio(tr('Te llevas las 3 reliquias')); sigue(); } }));
  }
  const htmlObjeto = o => `<li>${ico('equipo-' + o.hueco)}${tr(ASALTO.equipo.nombres[o.hueco])} · ${tr(ASALTO.equipo.rarezas[o.rareza].nombre)} · +${o.valor} % ${tr(ASALTO.equipo.stats[o.stat])}</li>`;
  function cobrado(v, sigue) {
    const objetos = v.objetos.length ? `<h3>${tr('EQUIPO NUEVO')}</h3><ul class="as-lista">${v.objetos.map(htmlObjeto).join('')}</ul>${v.fuera ? `<p class="as-nota">${tr('La mochila está llena: lo que no cabe se ha deshecho en plumas.')}</p>` : ''}` : '';
    abre(`<h2>${tr('¡BOTÍN!')}</h2><i class="as-cofre as-pix" style="${D.cssRetrato('cofre', 2, 2)}"></i><p class="as-botin">${ico('moneda', 'as-ico2')}+${v.oro} &nbsp; ${ico('pluma', 'as-ico2')}+${v.plumas}</p>${objetos}` + btn('as-seguir', tr('SEGUIR'), 'as-verde'));
    AS.suena('cofre');
    alPulsar('as-seguir', sigue);
  }
  function cofre(E, sigue) {
    const pr = E.casos.partida.premio, jefe = pr.tipo === 'jefe';
    const titulo = jefe ? tr('BOTÍN DEL JEFE') : tr('COFRE DE LA AUDITORÍA');
    abre(`<h2>${titulo}</h2><i class="as-cofre as-pix" style="${D.cssRetrato('cofre', 2)}"></i><p class="as-botin">${ico('moneda', 'as-ico2')}${pr.oro} &nbsp; ${ico('pluma', 'as-ico2')}${pr.plumas}${jefe ? ` &nbsp; ${ico('equipo-armadura', 'as-ico2')}x${pr.objetos}` : ''}</p>
      <div class="as-fila">${btn('as-abrir', tr('ABRIR'), 'as-verde')}${jefe ? '' : btn('as-doble', tr('EL DOBLE · ANUNCIO'), 'as-oro')}</div>`);
    const cobra = doble => { const r = E.casos.cobraCofre(doble); if (r.ok) cobrado(r.valor, sigue); else sigue(); };
    alPulsar('as-abrir', () => cobra(false));
    alPulsar('as-doble', () => anuncio('cofre-doble', () => { toast(tr('¡Cofre doble!'), true); cobra(true); }));   // el botín ya suena a cofre
  }
  // enseña uno a uno los premios que queden y, al acabar, llama a alAcabar
  function premios(E, alAcabar) {
    const pr = E.casos.partida && E.casos.partida.premio;
    if (!pr) { cierra(); if (alAcabar) alAcabar(); return; }
    const sigue = () => premios(E, alAcabar);
    if (pr.tipo === 'reliquia') reliquia(E, sigue); else cofre(E, sigue);
  }

  /* ---------- las metas a la vista: las misiones de la partida y lo siguiente de fuera ---------- */
  const barra = (va, meta) => `<div class="as-barra"><i style="width:${Math.min(100, Math.round(va / meta * 100))}%"></i></div>`;
  // la mejora más cercana y el logro al que menos le falta, cada uno con su barra
  function htmlMetas(E) {
    const m = E.casos.metas(), M = m.mejora, G = m.logro;
    const mejora = M ? `<li class="as-item">${ico(ASALTO.mejoras[M.id].icono, 'as-ico2')}<div><b>${tr('Mejora')}: ${tr(M.nombre)}</b><span>${M.plumas >= M.coste ? tr('¡Ya te llegan las plumas!') : tr('Te faltan {n} plumas', { n: M.coste - M.plumas })}</span>${barra(M.plumas, M.coste)}</div></li>` : '';
    const logro = G ? `<li class="as-item">${ico('trofeo', 'as-ico2')}<div><b>${tr('Logro')}: ${tr(G.txt)}</b><span>${G.va}/${G.meta} · ${ico('pluma')}+${G.premio}</span>${barra(G.va, G.meta)}</div></li>` : '';
    return mejora || logro ? `<h3>${tr('LO SIGUIENTE')}</h3><ul class="as-lista as-metas">${mejora}${logro}</ul>` : '';
  }
  function htmlMision(m) {
    const d = ASALTO.misiones.lista[m.id];
    const pie = m.acabada ? `<span>${tr('Hecha del todo')}</span>` : `<span>${m.va}/${m.meta} · ${ico('moneda')}+${m.oro} ${ico('pluma')}+${m.plumas}</span>${barra(m.va, m.meta)}`;
    return `<li class="as-item">${ico(d.icono, 'as-ico2')}<div><b>${tr(d.txt, { n: m.meta })}</b>${pie}</div></li>`;
  }
  function misiones(E) {
    const p = E.casos.partida;
    abre(`<h2>${tr('MISIONES')}</h2><p class="as-nota">${tr('Se cobran solas al cumplirlas. Cada una tiene tres escalones, con más premio.')}</p><ul class="as-lista as-metas">${p.misiones.map(htmlMision).join('')}</ul>
      <p class="as-nota">${tr('Racha: cada invocación seguida con línea da oro extra.')} ${p.racha >= 2 ? tr('Llevas {n}.', { n: p.racha }) : ''}</p>${htmlMetas(E)}` + btn('as-cerrar', tr('CERRAR'), 'as-azul'));
    alPulsar('as-cerrar', cierra);
  }

  /* ---------- el final de la partida y la pausa ---------- */
  function fin(E) {
    const p = E.casos.partida, c = p.cuenta, gano = p.final === 'victoria', zona = ASALTO.zonas[p.zona], hay = ASALTO.zonas[p.zona + 1];
    const fila = (txt, v) => `<li><span>${txt}</span><b>${v}</b></li>`, M = E.casos.metas().mejora, llega = M && M.plumas >= M.coste, pend = E.casos.logrosPendientes().length;
    abre(`<h2 class="${gano ? 'as-gana' : 'as-pierde'}">${gano ? tr('¡ZONA CONQUISTADA!') : tr('DERROTA')}</h2><p class="as-nivel">${tr(zona.nombre)}${p.sinFin ? ' · ' + tr('SIN FIN') : ''}</p>
      <ul class="as-lista as-resumen">${fila(tr('Oleadas superadas'), c.oleadasGanadas)}${fila(tr('Enemigos derrotados'), c.bajas)}${fila(tr('Líneas en el Altar'), c.lineas)}${fila(tr('Nivel más alto'), c.nivelMax)}${fila(tr('Plumas ganadas'), '+' + p.plumas)}</ul>
      ${E.casos.puedeDoblar() ? btn('as-doblar', tr('DOBLAR PLUMAS · ANUNCIO'), 'as-oro') : ''}${htmlMetas(E)}${btn('as-ver-cifras', tr('CIFRAS'), 'as-naranja as-chico')}${llega ? btn('as-mejorar', tr('MEJORAR AHORA'), 'as-oro') : ''}${pend ? `<p class="as-nota">${tr('Tienes {n} logros por cobrar en el menú.', { n: pend })}</p>` : ''}
      <div class="as-fila">${btn('as-otra', gano && hay ? tr('SIGUIENTE ZONA') : tr('OTRA VEZ'), 'as-rojo')}${btn('as-menu-ir', tr('MENÚ'), 'as-azul')}</div>`, gano ? 'as-victoria' : '');
    alPulsar('as-doblar', () => anuncio('doblar-plumas', () => { const r = E.casos.doblaPlumas(); if (r.ok) { premio(tr('+{n} plumas', { n: r.valor })); fin(E); } }));
    alPulsar('as-ver-cifras', () => AS.ventanas.cifras(E, () => fin(E)));
    alPulsar('as-mejorar', () => { cierra(); AS.menu.abre('mejoras'); });
    alPulsar('as-otra', () => { cierra(); AS.menu.entra(gano && hay && !p.sinFin ? p.zona + 1 : p.zona, p.sinFin); });
    alPulsar('as-menu-ir', () => { cierra(); AS.menu.abre(); });
  }
  function ajustes(caja, E, alCerrar) {
    const C = E.casos, o = OPCIONES.lista({
      filas: [OPCIONES.sonido({ efectos: [() => C.progreso.vol, v => { C.sonido(v, C.progreso.mus); applyVolume(); }], musica: [() => C.progreso.mus, v => { C.sonido(C.progreso.vol, v); applyVolume(); }] }), 'idioma', 'cuenta'],
      versionTexto: 'Fans of Asalto · v' + NUCLEO.version, alCerrar,
    });
    caja.append(o.lista);
    if (o.version) caja.append(o.version);
    if (o.cerrar) { o.cerrar.className = 'as-btn as-azul'; caja.append(o.cerrar); }   // el botón de core, vestido como los de Asalto
  }
  // cómo se juega, en cuatro líneas: sale sola la primera vez y se puede volver a ver desde la pausa
  const AYUDA = [['altar', 'INVOCA', 'Tres runas iguales en línea (fila, columna o diagonal) traen a un héroe de esa clase.'],
    ['gema', 'EMPUJA', 'Una vez por oleada, toca una runa de las que asoman: mueve su columna para completar una línea.'],
    ['yunque', 'UNE', 'Pulsa UNIR y toca a dos héroes: el que se queda suma los niveles de los dos. Al nivel 5 asciende.'],
    ['corazon', 'DEFIENDE', 'Pulsa ¡A LUCHAR! y que no crucen la empalizada: cada enemigo que pasa te quita una vida.']];
  function ayuda(E, alCerrar) {
    const filas = AYUDA.map(([icono, titulo, txt]) => `<li class="as-item">${ico(icono, 'as-ico2')}<div><b>${tr(titulo)}</b><span>${tr(txt)}</span></div></li>`).join('');
    abre(`<h2>${tr('CÓMO SE JUEGA')}</h2><ul class="as-lista as-ayuda">${filas}</ul>` + btn('as-entendido', tr('ENTENDIDO'), 'as-verde') + btn('as-otra-guia', tr('VER LA GUÍA OTRA VEZ'), 'as-naranja as-chico'));
    alPulsar('as-entendido', () => { cierra(); if (alCerrar) alCerrar(); });
    alPulsar('as-otra-guia', () => { E.casos.repiteGuia(); toast(tr('Tu próxima partida nueva en la primera zona será guiada')); });
  }
  // en qué zona y dificultad se juega (en la partida no se ve en otro sitio)
  function dondeJuega(p) {
    const extra = p.sinFin ? tr('SIN FIN') : tr(ASALTO.dificultades[p.dificultad].nombre);
    return `<p class="as-nivel">${tr(ASALTO.zonas[p.zona].nombre)} · ${extra}</p>`;
  }
  function pausa(E) {
    const t = abre(`<h2>${tr('PAUSA')}</h2>${dondeJuega(E.casos.partida)}<div class="as-fila">${btn('as-sigue', tr('SEGUIR'), 'as-verde')}${btn('as-salir', tr('SALIR AL MENÚ'), 'as-azul')}</div>${btn('as-como', tr('CÓMO SE JUEGA'), 'as-naranja as-chico')}<p class="as-nota">${tr('La partida se guarda al empezar cada oleada: puedes salir y seguir luego.')}</p>
      <div id="as-opc"></div>${btn('as-dejar', tr('ABANDONAR LA PARTIDA'), 'as-rojo as-chico')}`);
    ajustes(t.querySelector('#as-opc'), E);
    alPulsar('as-como', () => ayuda(E, () => pausa(E)));
    alPulsar('as-sigue', cierra);
    alPulsar('as-salir', () => { cierra(); AS.menu.abre(); });
    alPulsar('as-dejar', () => confirmBox(tr('¿ABANDONAR?'), tr('Perderás la partida de ahora.'), tr('SÍ, SALIR'), () => { E.casos.abandona(); cierra(); AS.menu.abre(); }));
  }
  return { abre, cierra, abierta, anuncio, premio, heroe, union, clase, premios, misiones, fin, pausa, ayuda, ajustes, ico, btn, alPulsar };
})();

;
// Fans of Asalto · ADAPTADORES · La ventana de la tienda de la partida (HTML sobre el lienzo): la esencia que tienes, la oferta de tres
// objetos (comprar, o subir de nivel el que ya tienes), el botón de cambiar la oferta (pagando, o gratis con un anuncio una vez por oferta), el anuncio de esencia extra (uno por oleada) y tus objetos con el botón de vender. Cada
// compra, venta o cambio llama a su caso de uso y vuelve a pintar la ventana. No decide reglas.
'use strict';
AS.ventanas.tienda = (() => {
  const V = AS.ventanas, ico = V.ico, btn = V.btn, TI = AS.tienda;
  const gema = n => `<em class="as-esencia">${ico('gema')}${n}</em>`;
  const efecto = (d, nivel) => tr(d.txt, { v: d.v[nivel - 1], w: d.w ? d.w[nivel - 1] : '' });
  const ERRORES = { 'sin-esencia': 'Te falta esencia', 'sin-hueco': 'Sin hueco: vende un objeto', 'nivel-maximo': 'Ya está al nivel máximo' };
  const avisa = r => { if (!r.ok) { AS.suena('noVale'); toast(tr(ERRORES[r.error] || 'Ahora no se puede')); } return r.ok; };

  // una carta de la oferta: el objeto, lo que da al nivel que tendría y su precio; apagada si no llega la esencia o no hay hueco
  function carta(p, id, i) {
    if (!id) return `<div class="as-carta as-vendido"><span>${tr('Comprado')}</span></div>`;
    const d = ASALTO.objetos[id], mio = TI.mio(p.tienda, id), nivel = mio ? mio.nivel + 1 : 1, precio = TI.precio(ASALTO, id);
    const cabe = !!mio || p.tienda.objetos.length < ASALTO.tienda.huecos, pega = !cabe ? ERRORES['sin-hueco'] : p.esencia < precio ? ERRORES['sin-esencia'] : '';
    const titulo = tr(d.nombre) + (mio ? ' · ' + tr('sube a nivel {n}', { n: nivel }) : '');
    return `<button class="as-carta${pega ? ' as-no' : ''}" data-compra="${i}" type="button">${ico(d.icono, 'as-ico2')}<b class="as-q${d.rareza}">${titulo} ${gema(precio)}</b><span>${efecto(d, nivel)}${pega ? ` <small>${tr(pega)}</small>` : ''}</span></button>`;
  }
  function mio(o) {
    const d = ASALTO.objetos[o.id];
    return `<li class="as-item">${ico(d.icono, 'as-ico2')}<div><b class="as-q${d.rareza}">${tr(d.nombre)} · ${tr('Nivel {n}', { n: o.nivel })}</b><span>${efecto(d, o.nivel)}</span></div>${btn('', tr('VENDER') + ' +' + TI.valorVenta(ASALTO, o), 'as-naranja as-chico').replace('id=""', `data-vende="${o.id}"`)}</li>`;
  }
  function abre(E) {
    const p = E.casos.partida, t = p.tienda, H = ASALTO.tienda.huecos, coste = p.costeCambio, faltan = TI.faltan(ASALTO, p.oleada);
    const tuyos = t.objetos.length ? `<ul class="as-lista">${t.objetos.map(mio).join('')}</ul>` : `<p class="as-nota">${tr('Aún no tienes objetos. Lo que compres vale para toda la partida.')}</p>`;
    const gratis = p.puedeAnuncio('oferta') ? btn('as-anu-oferta', tr('GRATIS · ANUNCIO'), 'as-verde as-chico') : '';
    const extra = p.puedeAnuncio('esencia') ? btn('as-anu-esencia', tr('+{n} ESENCIA · ANUNCIO', { n: ASALTO.anuncios.esencia.cantidad }), 'as-verde as-chico') : '';
    const caja = V.abre(`<h2>${tr('TIENDA')}</h2><p class="as-botin">${tr('Tu esencia:')} ${gema(p.esencia)}</p>${extra}
      <p class="as-nota">${tr('La esencia se gana al superar oleadas. Aquí no se gasta oro.')}</p>
      ${t.oferta.map((id, i) => carta(p, id, i)).join('')}
      <p class="as-nota">${faltan === 1 ? tr('Oferta nueva en la próxima oleada.') : tr('Oferta nueva en {n} oleadas.', { n: faltan })}</p>
      <div class="as-fila as-junta">${btn('as-otra-oferta', tr('OTRA OFERTA') + ' ' + ico('gema') + coste, 'as-oro as-chico')}${gratis}</div>
      <h3>${tr('TUS OBJETOS {n}/{de}', { n: t.objetos.length, de: H })}</h3>${tuyos}` + btn('as-cerrar', tr('CERRAR'), 'as-azul'));
    V.alPulsar('as-cerrar', V.cierra);
    V.alPulsar('as-otra-oferta', () => { if (avisa(E.casos.cambiaOferta())) abre(E); });
    // los anuncios: el premio llega solo al acabar de verse (V.anuncio llama después); cerrarlo antes no da nada
    V.alPulsar('as-anu-oferta', () => V.anuncio('oferta', () => { if (avisa(E.casos.anuncio('oferta'))) { V.premio(tr('Otra oferta gratis')); abre(E); } }));
    V.alPulsar('as-anu-esencia', () => V.anuncio('esencia', () => { if (avisa(E.casos.anuncio('esencia'))) { V.premio(tr('+{n} esencia', { n: ASALTO.anuncios.esencia.cantidad })); abre(E); } }));
    for (const b of caja.querySelectorAll('[data-compra]')) b.onclick = () => { if (avisa(E.casos.compraObjeto(+b.dataset.compra))) { AS.suena('cofre'); abre(E); } };
    for (const b of caja.querySelectorAll('[data-vende]')) b.onclick = () => {
      const d = ASALTO.objetos[b.dataset.vende];
      confirmBox(tr('¿VENDER?'), tr('Vendes {objeto} y recuperas la mitad de su esencia.', { objeto: tr(d.nombre) }), tr('SÍ, VENDER'), () => { if (avisa(E.casos.vendeObjeto(b.dataset.vende))) { AS.suena('moneda'); abre(E); } });
    };
  }
  return abre;
})();

;
// Fans of Asalto · ADAPTADORES · La ventana «TUS RELIQUIAS» (HTML sobre el lienzo): cada reliquia que llevas con su icono, su nombre, la
// clase a la que sirve y lo que hace. Se abre al tocar la fila de reliquias de la arena (pinta-reliquias.js). Solo enseña: no decide reglas.
'use strict';
AS.ventanas.reliquias = (() => {
  const V = AS.ventanas, ico = V.ico, btn = V.btn;
  function fila(id) {
    const r = ASALTO.reliquias[id];
    if (!r) return '';
    const clase = r.clase ? ` · ${tr(ASALTO.clases[r.clase].nombre)}` : '';
    return `<li class="as-item">${ico(AS.pinta.reliquias.icono(id, r), 'as-ico2')}<div><b>${tr(r.nombre)}${clase}</b><span>${tr(r.txt)}</span></div></li>`;
  }
  return E => {
    const lista = E.casos.partida.reliquias;
    V.abre(`<h2>${tr('TUS RELIQUIAS')}</h2><p class="as-nota">${tr('Valen hasta el final de la partida.')}</p>
      <ul class="as-lista">${lista.map(fila).join('')}</ul><div class="as-fila">${btn('as-rel-vale', tr('VALE'), 'as-verde')}</div>`);
    V.alPulsar('as-rel-vale', () => V.cierra());
  };
})();

;
// Fans of Asalto · ADAPTADORES · La ventana de las piedras de destino (HTML sobre el lienzo): la misión de piedra en marcha con lo que
// pide, por dónde va, el plazo que le queda y la piedra que da; y la bolsa, con el botón USAR de cada piedra (y lo que trae además).
// Usar una cierra la ventana y lanza su tirada en el Altar (pantalla.js); la Piedra de la clase abre antes la ventana de elegir clase.
// No decide reglas.
'use strict';
AS.ventanas.piedras = (() => {
  const V = AS.ventanas, btn = V.btn, PP = AS.pinta.piedras;
  const barra = (va, meta) => `<div class="as-barra"><i style="width:${Math.min(100, Math.round(va / meta * 100))}%"></i></div>`;
  const sube = piedra => { const n = ASALTO.piedras.tipos[piedra].sube; return n === 1 ? tr('sube la rareza 1 nivel') : tr('sube la rareza {n} niveles', { n }); };
  // lo que dice una piedra debajo de su nombre: lo que sube y, si trae algo más, eso
  const dice = piedra => (PP.que(piedra) ? sube(piedra) + ' · ' + PP.que(piedra) : sube(piedra));
  function htmlMision(m) {
    if (!m) return `<p class="as-nota">${tr('Ahora no hay misión de piedra. Sale una cada pocas oleadas.')}</p>`;
    return `<ul class="as-lista as-metas"><li class="as-item">${PP.img(m.piedra)}<div><b>${PP.pide(m)}</b><span>${m.va}/${m.meta} · ${PP.plazo(m.quedan)}</span>${barra(m.va, m.meta)}
      <span>${tr('Premio')}: ${PP.nombre(m.piedra)} (${sube(m.piedra)})${PP.que(m.piedra) ? ' · ' + PP.que(m.piedra) : ''}</span></div></li></ul>`;
  }
  const htmlPiedra = (piedra, i) => `<li class="as-item">${PP.img(piedra)}<div><b>${PP.nombre(piedra)}</b><span>${dice(piedra)}</span></div>${btn('', tr('USAR'), 'as-oro as-chico').replace('id=""', `data-usa="${i}"`)}</li>`;
  // el tope de las piedras: la rareza más alta abierta en Mejoras (la del comodín da su Épico aunque no esté abierto)
  function htmlTope(abiertas) {
    if (!abiertas) return `<p class="as-nota">${tr('Aún no tienes rarezas abiertas: la piedra te da la invocación gratis con línea segura, pero los héroes llegan Comunes, salvo con la Piedra del comodín, que da un Épico seguro. Ábrelas en Mejoras.')}</p>`;
    return `<p class="as-nota">${tr('Tu tope ahora: {rareza}. Se abren más en Mejoras.', { rareza: tr(ASALTO.rarezas[abiertas].nombre) })}</p>`;
  }
  function abre(E) {
    const s = E.casos.partida.piedras, n = s.bolsa.length;
    const bolsa = n ? `<ul class="as-lista">${s.bolsa.map(htmlPiedra).join('')}</ul>` : `<p class="as-nota">${tr('No tienes piedras. Cumple la misión de piedra antes de que se acabe su plazo.')}</p>`;
    const caja = V.abre(`<h2>${tr('PIEDRAS DE DESTINO')}</h2>
      <p class="as-nota">${tr('Usar una piedra es una invocación aparte: no cuesta oro, no encarece las siguientes, trae línea segura y sus héroes llegan con más rareza.')}</p>
      <h3>${tr('MISIÓN DE PIEDRA')}</h3>${htmlMision(s.mision)}
      <h3>${tr('TUS PIEDRAS {n}/{de}', { n, de: ASALTO.piedras.bolsa })}</h3>${bolsa}${htmlTope(s.abiertas)}` + btn('as-cerrar', tr('CERRAR'), 'as-azul'));
    V.alPulsar('as-cerrar', V.cierra);
    for (const b of caja.querySelectorAll('[data-usa]')) b.onclick = () => usa(E, +b.dataset.usa, s.bolsa[+b.dataset.usa]);
  }
  // usar la piedra i: la de la clase pregunta antes cuál; las demás tiran ya
  function usa(E, i, piedra) {
    V.cierra();
    if (AS.piedrasEfectos.pideClase(ASALTO, piedra)) eligeClase(E, i, piedra); else AS.pantalla.tiraPiedra(i);
  }
  // la ventana de elegir clase (Piedra de la clase): una losa por clase, con su icono y su color; tocar una lanza la tirada
  function eligeClase(E, i, piedra) {
    const fila = k => `<li class="as-item">${V.ico('clase-' + k, 'as-ico2')}<div><b style="color:${ASALTO.clases[k].col}">${tr(ASALTO.clases[k].nombre)}</b></div>${btn('', tr('ELEGIR'), 'as-oro as-chico').replace('id=""', `data-clase="${k}"`)}</li>`;
    const caja = V.abre(`<h2>${PP.nombre(piedra)}</h2><p class="as-nota">${tr('Elige la clase del héroe que llega. La línea segura sale de esa clase.')}</p>
      <ul class="as-lista">${Object.keys(ASALTO.clases).map(fila).join('')}</ul>` + btn('as-cerrar', tr('CANCELAR'), 'as-azul'), 'as-elige-clase');
    V.alPulsar('as-cerrar', V.cierra);
    for (const b of caja.querySelectorAll('[data-clase]')) b.onclick = () => { V.cierra(); AS.pantalla.tiraPiedra(i, { clase: b.dataset.clase }); };
  }
  return Object.assign(abre, { eligeClase });
})();

;
// Fans of Asalto · ADAPTADORES · La ventana de las cifras del combate (HTML sobre el lienzo): lo que ha hecho cada héroe, en cuatro
// pestañas (daño hecho, daño aguantado, curación y bajas), del último combate o de la partida entera. Cada héroe sale con su retrato,
// su cifra y una barra respecto al mejor. Solo enseña lo que llevan los casos de uso (dominio/cifras.js): no decide nada.
'use strict';
AS.ventanas.cifras = (() => {
  const V = AS.ventanas, btn = V.btn, CI = AS.cifras;
  // las cuatro pestañas: su cuenta, su rótulo, su color y la frase que la explica
  const PESTANAS = [
    { campo: 'dano', nombre: 'DAÑO', clase: 'as-rojo', col: '#d8402f', txt: 'El daño que cada héroe ha hecho a los enemigos.' },
    { campo: 'aguante', nombre: 'AGUANTE', clase: 'as-azul', col: '#3f8ae8', txt: 'El daño que ha recibido cada héroe, con lo que ha parado su escudo.' },
    { campo: 'cura', nombre: 'CURA', clase: 'as-verde', col: '#57b947', txt: 'La vida que cada héroe ha devuelto, a sí mismo o a los demás.' },
    { campo: 'bajas', nombre: 'BAJAS', clase: 'as-naranja', col: '#f08a2a', txt: 'Los enemigos que ha derrotado cada héroe.' },
  ];
  const ver = { campo: 'dano', cual: 'ultimo' };   // lo que se está mirando: se recuerda mientras dure la partida
  const cifra = v => String(Math.round(v));
  function fila(x, P) {
    const d = ASALTO.heroes[x.tipo];
    return `<li class="as-item"><i class="as-retrato as-pix" style="${AS.dibujos.cssRetrato(x.tipo, 0.5)}"></i><div><b>${d.nombre} <em class="as-cifra">${cifra(x.v)}</em></b>
      <div class="as-barra"><i style="width:${Math.round(x.parte * 100)}%;background:${P.col}"></i></div></div></li>`;
  }
  function cuerpo(tabla, P) {
    const l = CI.lista(tabla, P.campo);
    if (!l.length) return `<p class="as-nota">${tr('Aún no has luchado en esta partida.')}</p>`;
    return `<ul class="as-lista as-cifras">${l.map(x => fila(x, P)).join('')}</ul><p class="as-botin">${tr('Total:')} ${cifra(CI.total(tabla, P.campo))}</p>`;
  }
  // alCerrar: adónde se vuelve (la ventana del final de la partida); sin él, a la partida
  function abre(E, alCerrar) {
    const c = E.casos.cifras, P = PESTANAS.find(x => x.campo === ver.campo), cual = (k, txt) => btn('as-cual-' + k, txt, 'as-chico ' + (ver.cual === k ? 'as-oro' : 'as-naranja as-apagado'));
    const pestanas = PESTANAS.map(x => btn('as-pest-' + x.campo, tr(x.nombre), 'as-chico ' + x.clase + (x === P ? '' : ' as-apagado'))).join('');
    V.abre(`<h2>${tr('CIFRAS')}</h2><div class="as-fila as-junta">${cual('ultimo', tr('ÚLTIMO COMBATE'))}${cual('partida', tr('PARTIDA'))}</div>
      <div class="as-fila as-junta">${pestanas}</div><p class="as-nota">${tr(P.txt)}</p>${cuerpo(c[ver.cual], P)}` + btn('as-cerrar', tr('CERRAR'), 'as-azul'));
    V.alPulsar('as-cerrar', () => { V.cierra(); if (alCerrar) alCerrar(); });
    for (const k of ['ultimo', 'partida']) V.alPulsar('as-cual-' + k, () => { ver.cual = k; abre(E, alCerrar); });
    for (const x of PESTANAS) V.alPulsar('as-pest-' + x.campo, () => { ver.campo = x.campo; abre(E, alCerrar); });
  }
  return abre;
})();

;
// Fans of Asalto · ADAPTADORES · El panel de probabilidades (HTML sobre el lienzo): la línea por invocación (y la de la próxima, con la
// red contra la mala suerte), lo que sale de cada runa, la rareza con la que llega cada héroe (las de candado, cerradas), las piedras de
// destino y lo que hace la máquina elegida. Todas las cifras las da dominio/suerte.js con los mismos pesos que la tirada: aquí solo se pintan.
'use strict';
AS.ventanas.suerte = (() => {
  const V = AS.ventanas, btn = V.btn;
  // un porcentaje a la manera del idioma: 29,7 % en español y 29.7 % en inglés; los muy pequeños, con un decimal más
  function pc(p) {
    const v = p * 100, d = v > 0 && v < 1 ? 2 : v === Math.round(v) ? 0 : 1, txt = v.toFixed(d);
    return (typeof IDIOMA !== 'undefined' && IDIOMA.actual === 'en' ? txt : txt.replace('.', ',')) + '\u00a0%';   // sin partir el número del %
  }
  const barra = p => `<div class="as-barra"><i style="width:${Math.round(p * 100)}%"></i></div>`;
  const nombreRuna = r => (r === AS.altar.COMODIN ? tr('Comodín') : tr(ASALTO.clases[r].nombre));
  const icoRuna = r => V.ico(r === AS.altar.COMODIN ? 'gema' : 'clase-' + r);
  const seguras = n => (n === 1 ? tr('Piedra de la suerte: tu próxima invocación trae línea segura.') : tr('Piedra de la suerte: tus {n} invocaciones siguientes traen línea segura.', { n }));
  function htmlLinea(s) {
    const red = tr('Si fallas {n} seguidas, la red contra la mala suerte puede arreglar la siguiente: {lista}.', { n: s.red.desde, lista: s.red.prob.map(pc).join(', ') });
    const ahora = s.seguras ? `<p class="as-nota"><b>${seguras(s.seguras)}</b></p>`
      : s.ahora > s.linea ? `<p class="as-nota"><b>${tr('Tu próxima invocación: {p} (llevas {n} sin línea)', { p: pc(s.ahora), n: s.fallos })}</b></p>` : '';
    return `<h3>${tr('LÍNEA POR INVOCACIÓN')}</h3><p class="as-suerte-gorda">${pc(s.linea)}</p>${ahora}<p class="as-nota">${red}</p>`
      + (s.repite ? `<p class="as-nota">${tr('Segunda oportunidad: si la primera invocación de la oleada no da línea, se repite gratis.')}</p>` : '');
  }
  const htmlRunas = s => `<h3>${tr('CADA RUNA')}</h3><div class="as-suerte-runas">${s.runas.map(x => `<span>${icoRuna(x.runa)}<b>${pc(x.p)}</b><small>${nombreRuna(x.runa)}</small></span>`).join('')}</div>`;
  function htmlRarezas(s) {
    const fila = x => `<li class="as-item${x.candado ? ' as-suerte-cerrada' : ''}"><div><b>${tr(x.nombre)} <em class="as-cifra">${x.candado ? '' : pc(x.p)}</em></b>${x.candado ? `<span>${tr('Con candado: se abre en Mejoras')}</span>` : barra(x.p)}</div></li>`;
    return `<h3>${tr('RAREZA DE CADA HÉROE')}</h3><ul class="as-lista as-cifras">${s.rarezas.map(fila).join('')}</ul>`;
  }
  // hasta dónde sube la rareza una piedra: la que da segura (la del comodín, aunque no esté abierta), su tope o, sin rarezas abiertas, Común
  function tope(x) {
    if (x.minima) return tr('+{n} de rareza · {r} seguro, aunque no esté abierto', { n: x.sube, r: tr(ASALTO.rarezas[x.minima].nombre) });
    return x.hasta > 0 ? tr('+{n} de rareza · como mucho {r}', { n: x.sube, r: tr(ASALTO.rarezas[x.hasta].nombre) }) : tr('+{n} de rareza · sin rarezas abiertas, llegan Comunes', { n: x.sube });
  }
  function htmlPiedras(s) {
    const fila = x => `<li class="as-item">${AS.pinta.piedras.img(x.tipo)}<div><b>${tr(x.nombre)} <em class="as-cifra">${pc(x.p)}</em></b>
      <span>${tope(x)}</span>${x.txt ? `<span>${tr(x.txt, x.extra)}</span>` : ''}</div></li>`;
    return `<h3>${tr('PIEDRAS DE DESTINO')}</h3><p class="as-nota">${tr('Lo a menudo que da cada piedra su misión, y hasta dónde sube la rareza con lo que tienes abierto.')}</p><ul class="as-lista as-cifras">${s.piedras.map(fila).join('')}</ul>`;
  }
  function htmlMaquina(s) {
    const m = s.maquina, cifras = m.estallidos ? tr('Empujones por oleada: {e} · Estallidos: {s}', { e: m.empujones, s: m.estallidos }) : tr('Empujones por oleada: {e}', { e: m.empujones });
    return `<h3>${tr('TU MÁQUINA')}</h3><ul class="as-lista"><li class="as-item"><div><b>${tr(m.nombre)}</b><span>${tr(m.txt)}</span><span>${cifras}</span></div></li></ul>`;
  }
  // el estado del panel sale de la partida en juego (sus mejoras, reliquias, objetos de la tienda, fallos seguidos, cargas de la Piedra
  // de la suerte y máquina): lo mismo que mira la tirada
  function abre(E) {
    const p = E.casos.partida, s = AS.suerte.de(ASALTO, { mods: p.mods, reliquias: p.reliquias, objetos: p.tienda && p.tienda.objetos, fallos: p.fallos, seguras: p.piedras.seguras, maquina: p.maquina });
    V.abre(`<h2>${tr('PROBABILIDADES')}</h2><p class="as-nota">${tr('Cuentas exactas, con tus mejoras, reliquias y objetos de ahora.')}</p>`
      + htmlLinea(s) + htmlRunas(s) + htmlRarezas(s) + htmlPiedras(s) + htmlMaquina(s) + btn('as-cerrar', tr('CERRAR'), 'as-azul'), 'as-suerte');
    V.alPulsar('as-cerrar', V.cierra);
  }
  return Object.assign(abre, { pc });
})();

;
// Fans of Asalto · ADAPTADORES · La ventana de la oleada perdida (HTML sobre el lienzo): sale al perder una oleada normal si aún se
// puede ver el anuncio de reintentarla sin perder la vida (dominio/anuncios.js). Con el anuncio entero, la vida vuelve; cerrándolo o
// con SEGUIR, la vida se queda perdida. En las dos se vuelve a preparar la misma oleada. No decide reglas.
'use strict';
AS.ventanas.perdida = (() => {
  const V = AS.ventanas, btn = V.btn;
  function abre(E) {
    if (!AS.pantalla.activa || V.abierta() || !E.casos.puedeAnuncio('vida')) return;
    const veces = ASALTO.anuncios.vida.veces;
    V.abre(`<h2>${tr('OLEADA PERDIDA')}</h2><p class="as-botin">${V.ico('corazon')} ${tr('-1 vida')}</p>
      <p class="as-nota">${tr('Mira un anuncio y recupera la vida antes de repetir la oleada.')} ${veces === 1 ? tr('Solo una vez por partida.') : tr('{n} veces por partida.', { n: veces })}</p>`
      + btn('as-anu-vida', tr('RECUPERAR LA VIDA · ANUNCIO'), 'as-verde') + btn('as-seguir', tr('SEGUIR'), 'as-azul'));
    V.alPulsar('as-seguir', V.cierra);
    V.alPulsar('as-anu-vida', () => V.anuncio('vida', () => {
      V.cierra();
      if (E.casos.anuncio('vida').ok) { V.premio(tr('+1 vida')); E.vidasRojo = 0; AS.pantalla.cartel(tr('¡VIDA RECUPERADA!'), '', AS.tema.C.verde, 1.2); }
    }));
  }
  return abre;
})();

;
// Fans of Asalto · ADAPTADORES · Lo que se ve de los LEGENDARIOS fuera de la batalla (tarea #109), en las ventanas de pergamino:
// la pantalla «¡NACE UN LEGENDARIO!», la de «¡SER SECRETO!» y la de «¡NACE UN DIOS!» (tarea #156; al aviso de la partida: destello y columna de luz donde está, y luego su
// cartel con su nombre y sus poderes), la ventana del DESPERTAR (3 cartas, se toca una y se confirma; otras 3 con anuncio), el camino del
// héroe en su ficha (Superior, Legendario y los tres Despertares) y las filas del Poder Dormido en las mejoras del menú.
// Llama a los casos de uso y enseña lo que devuelven: no decide reglas.
'use strict';
AS.ventanas.leyendas = (() => {
  const V = AS.ventanas, D = AS.dibujos, fx = AS.fx, LG = AS.legendario, ico = V.ico, btn = V.btn;
  const L = () => ASALTO.legendarios;
  const ROMANO = ['I', 'II', 'III'];
  const S = { cola: [], mostrando: false, espera: false };
  const heroeDe = (E, id) => AS.equipo.todos(E.casos.partida.equipo).find(x => x.h.id === id) || null;
  const retrato = (h, k) => `<i class="as-retrato as-pix${h.dorado ? ' as-dorado' : ''}" style="${D.cssRetrato(D.cual(AS.aspecto.deHeroe(ASALTO, h), h.tipo), k)}"></i>`;
  const poder = (icono, titulo, txt) => `<div class="as-ley-poder">${icono}<div><b>${titulo}</b><span>${txt}</span></div></div>`;
  const cumbre = rama => poder(ico('clase-' + rama, 'as-ico2'), tr(L().cumbres[rama].nombre), tr(L().cumbres[rama].txt));

  /* ---------- nace un legendario, un ser o un dios: primero la luz en el campo, luego su cartel ---------- */
  // los colores de su luz: las columnas, las dos ondas, las brasas, el fogonazo y cuánto tiembla (el dios, más de todo y en blanco y oro)
  const LUZ = {
    legendario: { cols: [[255, 215, 90], [255, 243, 214]], ondas: ['#ffd23a', '#fff3d6'], brasas: '#ffd23a', fogonazo: 0.7, sacude: 12 },
    ser: { cols: [[255, 90, 210], [90, 224, 255]], ondas: ['#ff7a1a', '#5ae0ff'], brasas: '#5ae0ff', fogonazo: 0.9, sacude: 16 },
    dios: { cols: [[255, 255, 255], [255, 215, 90], [255, 243, 214], [255, 255, 255]], ondas: ['#ffffff', '#ffd23a', '#fff3d6', '#ffd23a'], brasas: '#ffffff', fogonazo: 1, sacude: 22 },
  };
  function luz(E, a) {
    const s = AS.pantalla.puntoDe(a.sitio), L = LUZ[a.tipo] || LUZ.legendario, dios = a.tipo === 'dios';
    AS.pantalla.E.ascensos.set(a.id, dios ? 2 : 1.4);
    for (const c of L.cols) fx.columna(s.x, s.y, c, dios ? 1100 : 760);
    L.ondas.forEach((c, i) => fx.onda(s.x, s.y - 40, 130 - i * 40 + (dios ? 120 : 0), c));
    for (let i = 0; i < (dios ? 8 : 4); i++) fx.brasas(s.x, s.y - 20 - i * 30, 12, i % 2 && dios ? '#ffd23a' : L.brasas, 50);
    if (dios) for (let i = 0; i < 6; i++) fx.columna(s.x + (i - 2.5) * 70, s.y, [255, 235, 160], 900);   // los rayos que bajan del cielo
    fx.fogonazo(L.fogonazo, dios ? '#ffffff' : '#fff3d6'); fx.sacude(L.sacude);
    AS.suena('gordo');
  }
  function htmlNace(h) {
    const d = LG.datosDe(ASALTO, h);
    return `<h2>${tr('¡NACE UN LEGENDARIO!')}</h2><div class="as-ley-cara">${retrato(h, 3)}</div><p class="as-ley-nombre">${tr(d.nombre)}</p>
      <p class="as-nota">${ASALTO.heroes[h.tipo].nombre} · ${tr(ASALTO.ramas[h.rama].titulo)}</p>
      <h3>${tr('PODER CUMBRE')}</h3>${cumbre(h.rama)}<h3>${tr('HABILIDAD ÚNICA')}</h3>${poder('', tr('Solo suya'), tr(d.txt))}`;
  }
  function htmlSer(h) {
    const d = LG.datosDe(ASALTO, h), lista = h.ser.padres.map(k => L().lista[k]);
    return `<h2>${tr('¡SER SECRETO!')}</h2><div class="as-ley-cara as-ley-ser">${retrato(h, 3)}</div><p class="as-ley-nombre">${tr(d.nombre)}</p>
      <p class="as-nota">${tr('Dos legendarios unidos en uno: más grande y más fuerte')}</p>
      <h3>${tr('SUS DOS HABILIDADES')}</h3>${lista.map(x => poder('', tr(x.nombre), tr(x.txt))).join('')}
      <h3>${tr('SUS PODERES CUMBRE')}</h3>${d.cumbres.map(cumbre).join('')}`;
  }
  // el dios: su nombre, de qué dos legendarios nace y su poder divino
  function htmlDios(h) {
    const d = LG.datosDe(ASALTO, h), padres = ASALTO.dioses.lista[h.dios].padres.map(k => tr(L().lista[k].nombre));
    return `<h2>${tr('¡NACE UN DIOS!')}</h2><div class="as-ley-cara as-ley-dios">${retrato(h, 3)}</div><p class="as-ley-nombre">${tr(d.nombre)}</p>
      <p class="as-nota">${tr('Nace de {a} y {b}', { a: padres[0], b: padres[1] })}</p>
      <h3>${tr('PODER DIVINO')}</h3>${poder('', tr('Solo suyo'), tr(d.txt))}`;
  }
  const CARTEL = { legendario: { html: htmlNace, clase: '', son: 'premio' }, ser: { html: htmlSer, clase: ' as-ley-de-ser', son: 'asciende' },
    dios: { html: htmlDios, clase: ' as-ley-de-dios', son: 'asciende' } };
  function cartel(E, a) {
    const x = heroeDe(E, a.id);
    if (!x) { S.mostrando = false; sigue(E); return; }
    const c = CARTEL[a.tipo] || CARTEL.legendario, modal = $('#as-modal');
    modal.classList.add('as-modal-luz');
    V.abre(c.html(x.h) + btn('as-ley-seguir', tr('¡VAMOS!'), 'as-oro as-enorme'), 'as-leyenda' + c.clase);
    AS.suena(c.son, 3);
    V.alPulsar('as-ley-seguir', () => { modal.classList.remove('as-modal-luz'); V.cierra(); S.mostrando = false; sigue(E); });
  }
  // enseña el siguiente aviso de la cola cuando no haya otra ventana delante
  function sigue(E) {
    if (S.mostrando || S.espera || !S.cola.length) return;
    if (V.abierta()) { S.espera = true; setTimeout(() => { S.espera = false; sigue(E); }, 400); return; }
    const a = S.cola.shift();
    S.mostrando = true;
    luz(E, a);
    setTimeout(() => cartel(E, a), a.tipo === 'dios' ? 1300 : 900);
  }
  // un aviso de la partida: si es de un legendario, un ser o un dios, a la cola (devuelve true); si no, no es suyo
  function avisa(E, a) {
    if (!CARTEL[a.tipo]) return false;
    S.cola.push(a);
    sigue(E);
    return true;
  }

  /* ---------- el Despertar: elegir una de 3 cartas ---------- */
  const htmlCarta = (c, extra) => `<button class="as-carta as-ley-carta" data-carta="${c.id}" type="button"><b>${tr(c.nombre)}</b><span>${tr(c.txt)}</span>${extra || ''}</button>`;
  const romanoDe = (E, o) => { const x = heroeDe(E, o.id); return ROMANO[Math.min(2, x ? x.h.cartas.length : 0)]; };
  function despertar(E) {
    const o = E.casos.oferta();
    if (!o) return;
    AS.consejos.hecho(E, 'despertar');
    const t = V.abre(`<h2>${tr('DESPERTAR {r}', { r: romanoDe(E, o) })}</h2><p class="as-ley-nombre">${tr(o.nombre)}</p>
      <p class="as-nota">${tr('Elige una carta: la tendrá toda la partida.')}</p>${o.cartas.map(c => htmlCarta(c)).join('')}
      ${o.puedeCambiar ? btn('as-ley-otras', tr('OTRAS 3 CARTAS · ANUNCIO'), 'as-oro') : ''}<br>${btn('as-ley-luego', tr('LUEGO'), 'as-azul as-chico')}
      <p class="as-nota">${tr('Hasta que elijas, no se puede luchar.')}</p>`, 'as-leyenda');
    for (const b of t.querySelectorAll('[data-carta]')) b.onclick = () => { AS.suena('clic'); confirma(E, o, o.cartas.find(c => c.id === b.dataset.carta)); };
    V.alPulsar('as-ley-otras', () => V.anuncio('cartas', () => { if (E.casos.cambiaCartas().ok) V.premio(tr('Otras 3 cartas')); despertar(E); }));
    V.alPulsar('as-ley-luego', V.cierra);
  }
  // como al UNIR: la carta elegida, en grande, y se confirma o se vuelve a las 3
  function confirma(E, o, c) {
    V.abre(`<h2>${tr('¿ESTA CARTA?')}</h2><p class="as-ley-nombre">${tr(o.nombre)}</p>${htmlCarta(c)}<p class="as-nota">${tr('Después no se puede cambiar.')}</p>
      <div class="as-fila">${btn('as-ley-si', tr('ELEGIR'), 'as-verde')}${btn('as-ley-no', tr('OTRA'), 'as-naranja')}</div>`, 'as-leyenda');
    V.alPulsar('as-ley-no', () => despertar(E));
    V.alPulsar('as-ley-si', () => {
      const r = E.casos.eligeCarta(c.id);
      V.cierra();
      if (!r.ok) return;
      const s = AS.pantalla.puntoDe(o.sitio);
      AS.pantalla.E.ascensos.set(o.id, 1);
      fx.columna(s.x, s.y, [255, 215, 90], 420); fx.onda(s.x, s.y - 40, 100, '#ffd23a'); fx.brasas(s.x, s.y - 20, 20, '#ffd23a', 40); fx.fogonazo(0.35, '#ffe9a0'); fx.sacude(6);
      AS.pantalla.cartel(tr('¡DESPERTAR!'), tr(c.nombre), '#c8901c', 1.6);
      AS.suena('asciende');
      if (E.casos.oferta()) setTimeout(() => despertar(E), 1700);   // otro legendario (o él) aún tiene un Despertar por elegir
    });
  }
  // al tocar a un héroe: si es el que espera a elegir su carta, se abre el Despertar en vez de su ficha (devuelve true)
  function abreSiEspera(E, h) {
    const o = E.casos.oferta();
    if (!o || o.id !== h.id) return false;
    despertar(E);
    return true;
  }

  /* ---------- el camino del héroe, en su ficha ---------- */
  function hitos(h, abiertos) {
    const N = ASALTO.niveles.ascenso, es = LG.es(ASALTO, h), d = LG.datosDe(ASALTO, h), nv = n => tr('Nivel {n}', { n });
    const lista = [{ titulo: tr('Superior'), n: N, hecho: !!h.rama, txt: h.rama ? tr(ASALTO.ramas[h.rama].titulo) : nv(N) },
      { titulo: tr('Legendario'), n: L().nivel, hecho: es, txt: es && d ? tr(d.nombre) : nv(L().nivel) }];
    L().despertar.forEach((n, i) => {
      const carta = h.cartas[i], cerrado = i >= abiertos;
      const txt = carta ? tr(L().cartas[carta].nombre) : cerrado ? tr('Se abre con plumas: Poder Dormido') : nv(n);
      lista.push({ titulo: tr('Despertar {r}', { r: ROMANO[i] }), n, hecho: !!carta, cerrado: cerrado && !carta, txt });
    });
    return lista;
  }
  function htmlPoderes(h) {
    if (!LG.es(ASALTO, h)) return '';
    const d = LG.datosDe(ASALTO, h);
    if (h.dios) return poder('', tr('Poder divino'), tr(d.txt));
    if (h.ser) return h.ser.padres.map(k => poder('', tr(L().lista[k].nombre), tr(L().lista[k].txt))).join('') + d.cumbres.map(cumbre).join('');
    return cumbre(h.rama) + poder('', tr('Habilidad única'), tr(d.txt));
  }
  // abiertos: los Despertares abiertos con plumas en esta partida
  function camino(h, abiertos) {
    const filas = hitos(h, abiertos).map(x => `<li class="as-hito ${x.hecho ? 'as-si' : x.cerrado ? 'as-cerrado' : 'as-no'}"><i class="as-pip"></i><div><b>${x.titulo} <small>${tr('Nv {n}', { n: x.n })}</small></b><span>${x.txt}</span></div></li>`).join('');
    return `<h3>${tr('CAMINO DEL HÉROE')}</h3><ol class="as-camino">${filas}</ol>${htmlPoderes(h)}`;
  }

  /* ---------- el Poder Dormido, en las mejoras del menú ---------- */
  function filaDormido(casos, plumas, i) {
    const abiertos = casos.progreso.dormido, sig = casos.dormidoSiguiente();
    let fin = `<span class="as-candado">${tr('CERRADO')}</span>`, nota = tr('Los legendarios eligen carta al nivel {n}', { n: L().despertar[i] }), estado = 'as-cerrado';
    if (i < abiertos) { fin = `<span class="as-hecho">${tr('ABIERTO')}</span>`; estado = 'as-si'; }
    else if (sig && i === sig.i - 1) {
      fin = `<button class="as-btn as-oro as-chico" id="as-abre-dormido" type="button">${ico('pluma')}${plumas}</button>`; estado = 'as-no';
      if (sig.falta) nota += `<em class="as-ley-falta">${tr('Te faltan {n} plumas', { n: plumas - casos.progreso.plumas })}</em>`;
    }
    return `<li class="as-item as-dormido ${estado}"><i class="as-pip"></i><div><b>${tr('Despertar {r}', { r: ROMANO[i] })}</b><span>${nota}</span></div>${fin}</li>`;
  }
  function dormido(casos) {
    return `<h2>${tr('PODER DORMIDO')}</h2><p class="as-nota">${tr('Abre los Despertares de tus legendarios: en cada uno eligen una carta de poder. Vale para las partidas nuevas.')}</p>
      <ul class="as-lista">${L().dormido.map((p, i) => filaDormido(casos, p, i)).join('')}</ul>`;
  }
  // ¿hay un legendario o un ser por enseñar? (mientras tanto no salen los consejos)
  const ocupada = () => S.mostrando || S.cola.length > 0;
  return { avisa, ocupada, despertar, abreSiEspera, camino, dormido };
})();

;
// Fans of Asalto · ADAPTADORES · La ventana del regalo diario y de las misiones del día (tareas #313 y #317): los 7 días del calendario (los
// cobrados, el de hoy destacado y los que vienen, con el premio de mañana a la vista), el botón de cobrar, el de doblar el premio con un
// anuncio (una vez al día) y las tres misiones del día con su barra, que se cobran tocando. Cada toque llama a su caso de uso y repinta.
// No decide reglas (dominio/regalo.js y el sistema de retos de core).
'use strict';
AS.ventanas.regalo = (() => {
  const V = AS.ventanas, ico = V.ico, btn = V.btn;
  const ERRORES = { 'sin-dia': 'No sabemos qué día es: inténtalo en un momento.', 'ya-cobrado': 'Hoy ya has cobrado el regalo. Vuelve mañana.', 'ya-doblado': 'Hoy ya has doblado el premio.' };
  const barra = (va, meta) => `<div class="as-barra"><i style="width:${Math.min(100, Math.round(va / meta * 100))}%"></i></div>`;
  const cofre = k => `<i class="as-cofre as-pix as-cofre-mini" style="${AS.dibujos.cssRetrato('cofre', k)}"></i>`;
  // un premio { plumas, cofres } con sus iconos (para el calendario) y con palabras (para el aviso)
  function htmlPremio(p, k) {
    return `${p.plumas ? `<span>${ico('pluma')}${p.plumas}</span>` : ''}${p.cofres ? `<span>${cofre(k)}${p.cofres > 1 ? '×' + p.cofres : ''}</span>` : ''}`;
  }
  function textoPremio(p) {
    const plumas = p.plumas ? tr('+{n} plumas', { n: p.plumas }) : '', cofres = !p.cofres ? '' : p.cofres === 1 ? tr('Cofre de equipo') : tr('{n} cofres de equipo', { n: p.cofres });
    return plumas && cofres ? tr('{a} y {b}', { a: plumas, b: cofres }) : plumas || cofres;
  }
  const textoObjeto = o => { const E = ASALTO.equipo; return `${tr(E.rarezas[o.rareza].nombre)}: ${tr(E.nombres[o.hueco])} +${o.valor} % ${tr(E.stats[o.stat])}`; };
  function htmlDia(d) {
    const hecho = d.estado === 'cobrado' || d.cobradoHoy;
    return `<div class="as-dia as-${d.estado}${d.n === 7 ? ' as-gordo' : ''}"><small>${d.estado === 'hoy' && !hecho ? tr('HOY') : tr('DÍA {n}', { n: d.n })}</small><div>${htmlPremio(d.premio, d.n === 7 ? 0.7 : 0.55)}</div>${hecho ? `<i>${tr('HECHO')}</i>` : ''}</div>`;
  }
  function htmlMision(m) {
    const d = ASALTO.retosDia.find(x => x.id === m.id);
    const der = m.cobrada ? `<span class="as-hecho">${tr('COBRADA')}</span>` : m.listo ? `<button class="as-btn as-verde as-chico" data-mision="${m.id}" type="button">${ico('pluma')}${m.r}</button>` : '';
    return `<li class="as-item">${ico(d.icono, 'as-ico2')}<div><b>${tr(m.txt, { n: m.goal })}</b><span>${m.prog}/${m.goal} · ${ico('pluma')}+${m.r}</span>${barra(m.prog, m.goal)}</div>${der}</li>`;
  }
  // los botones de abajo: cobrar el de hoy, o doblarlo con un anuncio, o nada (ya doblado)
  function htmlAcciones(c) {
    if (c.pendiente) return btn('as-rg-cobra', tr('COBRAR EL DE HOY'), 'as-verde as-enorme');
    return c.puedeDoblar ? btn('as-rg-dobla', tr('DOBLAR · ANUNCIO'), 'as-oro') : '';
  }
  // casos: los casos de uso; alCerrar: lo que hace el menú al cerrarla (repintarse); recibido: los objetos que ha dado el cofre de hoy (solo mientras sigue abierta)
  function abre(casos, alCerrar, recibido = []) {
    const c = casos.regalo(), D = c.dias, manana = D[(c.hoy + 1) % D.length];
    const nota = c.sinDia ? tr('No sabemos qué día es: inténtalo en un momento.') : c.pendiente ? tr('Día {n} de 7: ¡toca cobrar!', { n: c.hoy + 1 }) : tr('Hoy ya lo has cobrado. Vuelve mañana.');
    const objetos = recibido.length ? `<ul class="as-lista">${recibido.map(o => `<li class="as-item">${ico('equipo-' + o.hueco)}<div><b class="as-r${o.rareza}">${textoObjeto(o)}</b></div></li>`).join('')}</ul>` : '';
    const el = V.abre(`<div class="as-regalo"><h2>${tr('REGALO DIARIO')}</h2><p class="as-nota">${nota}</p><div class="as-cal">${D.map(htmlDia).join('')}</div>
      <p class="as-manana">${tr('Mañana')}: <span>${textoPremio(manana.premio)}</span></p>${objetos}<div class="as-fila">${htmlAcciones(c)}</div>
      <h2>${tr('MISIONES DEL DÍA')}</h2><p class="as-nota">${tr('Se rehacen cada día. Toca el premio para cobrarlo.')}</p><ul class="as-lista as-metas">${casos.misionesDia().map(htmlMision).join('')}</ul>
      ${btn('as-rg-volver', tr('VOLVER'), 'as-azul')}</div>`, 'as-alta');
    V.alPulsar('as-rg-volver', () => { V.cierra(); alCerrar(); });
    V.alPulsar('as-rg-cobra', () => cobra(casos, alCerrar));
    V.alPulsar('as-rg-dobla', () => dobla(casos, alCerrar, recibido));
    for (const b of el.querySelectorAll('[data-mision]')) b.onclick = () => { if (casos.cobraMision(b.dataset.mision).ok) AS.suena('cofre'); abre(casos, alCerrar, recibido); };
  }
  const falla = r => { AS.suena('noVale'); toast(tr(ERRORES[r.error] || 'Ahora no se puede')); };
  function cobra(casos, alCerrar) {
    const r = casos.cobraRegalo();
    if (!r.ok) { falla(r); abre(casos, alCerrar); return; }
    V.premio(textoPremio(r.valor.premio));
    abre(casos, alCerrar, r.valor.objetos);
  }
  // el anuncio ya visto da el premio otra vez (V.anuncio solo llama después de verse entero)
  function dobla(casos, alCerrar, recibido) {
    V.anuncio('regalo-doble', () => {
      const r = casos.doblaRegalo();
      if (!r.ok) { falla(r); abre(casos, alCerrar, recibido); return; }
      V.premio(tr('¡Premio doble!') + ' ' + textoPremio(r.valor.premio));
      abre(casos, alCerrar, [...recibido, ...r.valor.objetos]);
    });
  }
  return abre;
})();

;
// Fans of Asalto · ADAPTADORES · La franja que explica y la mano que señala, para la partida guiada (guia.js) y los consejos que salen
// la primera vez que aparece algo (consejos.js): una franja de pergamino de lado a lado de la arena (arriba o abajo) con la frase en
// letra grande y un botón a la derecha, y una mano de píxeles con un marco de oro fino alrededor de lo que hay que mirar o tocar.
// Sin luces: no deben tapar el botón que señalan. Solo pinta; no decide reglas.
'use strict';
AS.franja = (() => {
  const T = AS.tema, C = T.C;
  /* ---------- la mano y el marco ---------- */
  // una mano de píxeles; (x, y) es la punta del dedo. Señala hacia arriba (está debajo de lo que toca) o hacia abajo (está encima),
  // siempre fuera del botón, para no tapar su texto ni su precio
  const MANO = ['..X.....', '.XWX....', '.XWX....', '.XWX....', '.XWXXX..', '.XWWXWXX', 'XXWWWWWX', 'XWWWWWWX', 'XWWWWWWX', '.XWWWWX.', '..XXXX..'];
  const K = 5, ALTO = MANO.length * K;
  function mano(g, x, y, haciaAbajo, aprieta) {
    const x0 = Math.round(x) - 2 * K - 2, y0 = Math.round(y) + (haciaAbajo ? -ALTO - (aprieta ? 3 : 0) : (aprieta ? 3 : 0));
    MANO.forEach((fila, j0) => {
      const j = haciaAbajo ? MANO.length - 1 - j0 : j0;
      for (let i = 0; i < fila.length; i++) if (fila[i] !== '.') { g.fillStyle = fila[i] === 'X' ? C.tinta : C.crema; g.fillRect(x0 + i * K, y0 + j * K, K, K); }
    });
    g.fillStyle = C.oro; g.fillRect(x0 + 2 * K, y0 + (haciaAbajo ? ALTO - 2 * K : K), K, K);   // la uña, para que se vea dónde apunta
  }
  // un marco de oro fino que late alrededor de lo que hay que tocar
  function marco(g, r, t) {
    const e = 3 + Math.round(Math.abs(Math.sin(t * 4)) * 3);
    g.fillStyle = C.tinta; g.fillRect(r.x - e - 2, r.y - e - 2, r.w + e * 2 + 4, 6); g.fillRect(r.x - e - 2, r.y + r.h + e - 4, r.w + e * 2 + 4, 6); g.fillRect(r.x - e - 2, r.y - e - 2, 6, r.h + e * 2 + 4); g.fillRect(r.x + r.w + e - 4, r.y - e - 2, 6, r.h + e * 2 + 4);
    g.fillStyle = C.oro; g.fillRect(r.x - e, r.y - e, r.w + e * 2, 3); g.fillRect(r.x - e, r.y + r.h + e - 3, r.w + e * 2, 3); g.fillRect(r.x - e, r.y - e, 3, r.h + e * 2); g.fillRect(r.x + r.w + e - 3, r.y - e, 3, r.h + e * 2);
  }
  // o: { r: lo que hay que mirar, lado: 'arriba' | 'abajo' (dónde va la mano), fx: a qué parte del ancho apunta (0 a 1) }
  function senala(g, o, t) {
    const r = o.r, sube = Math.round(Math.abs(Math.sin(t * 5)) * 6), x = r.x + Math.round(r.w * o.fx), arriba = o.lado === 'arriba';
    marco(g, r, t);
    mano(g, x, arriba ? r.y - 8 - sube : r.y + r.h + 8 + sube, arriba, Math.sin(t * 5) > 0.7);
  }
  // el recuadro de un héroe en su hueco del campo, para señalarlo
  const heroe = (P, i) => { const s = P.hueco(i); return { x: s.x - 44, y: s.y - 96, w: 88, h: 104 }; };

  /* ---------- la franja ---------- */
  // el ancho del botón de la derecha: lo que pida su texto (a letra 32), y nunca menos de 110
  const anchoBoton = txt => Math.max(110, AS.texto.ancho(txt, 32) + 28);
  // cuántas líneas ocupa la frase a letra grande (48) en el hueco que le deja el botón
  const lineas = (P, txt, bw) => AS.texto.parte(txt, 48, P.W - 12 - bw - 48).length;
  // el recuadro de la franja: arriba tapa la tira de misiones; abajo queda justo encima de la tira de la tienda
  function sitio(P, txt, lado, bw) {
    const n = lineas(P, txt, bw), h = n <= 2 ? 100 : 64 + n * 36, a = P.arena;   // la letra siempre grande: si hace falta, la franja crece
    return { x: 6, y: lado === 'abajo' ? a.y + a.h - h - 6 : a.y + 6, w: P.W - 12, h, t: n <= 4 ? 48 : 32 };
  }
  // o: { txt (ya traducido), lado: 'arriba' | 'abajo', boton: { txt, col, que }, pasos: { n, total } (opcional) }. Devuelve el recuadro
  function pinta(g, P, E, o) {
    const bw = anchoBoton(o.boton.txt), r = sitio(P, o.txt, o.lado, bw), b = { x: r.x + r.w - bw - 12, y: r.y + 14, w: bw, h: 46 };
    const tw = b.x - r.x - 20, cx = r.x + 12 + Math.round(tw / 2);
    T.pergamino(g, r.x, r.y, r.w, r.h);
    E.zona(r, 'franja');   // tapa lo de debajo: tocar la franja no hace nada
    AS.texto.parrafo(g, o.txt, cx, r.y + Math.round(r.h / 2) + 2, { t: r.t, col: C.tinta, borde: false, max: tw - 8 });
    const abajo = E.hunde(o.boton.que);
    T.boton(g, b.x, b.y, b.w, b.h, o.boton.col, abajo);
    AS.texto.pinta(g, o.boton.txt, b.x + b.w / 2, b.y + Math.round((b.h - 8) / 2) + (abajo ? 3 : 0), { col: C.crema, ancla: 'c', max: b.w - 12 });
    E.zona(b, o.boton.que);
    if (o.pasos) {   // por qué paso va, en puntos bajo el botón
      const N = o.pasos.total, d0 = b.x + Math.round((b.w - (N * 20 - 8)) / 2);
      for (let i = 0; i < N; i++) { g.fillStyle = i <= o.pasos.n ? C.sangre : C.perg3; g.fillRect(d0 + i * 20, b.y + b.h + 12, 12, 8); }
    }
    return r;
  }
  return { pinta, senala, marco, heroe };
})();

;
// Fans of Asalto · ADAPTADORES · La primera partida guiada: una mano señala dónde tocar, paso a paso (invocar, el empujón que completa
// una línea, unir a dos héroes con el botón UNIR y salir a luchar), con una frase en letra grande en una franja de lado a lado en lo alto de la arena y un botón para saltarla. Mientras dura, solo deja
// tocar lo que toca en cada paso. El paso sale del estado de la partida (no se guarda aparte), así que si se sale y se vuelve, sigue
// donde iba. Acaba al terminar la primera oleada, o al saltarla, y lo apunta en los consejos vistos. No decide reglas.
'use strict';
AS.guia = (() => {
  const C = AS.tema.C;
  const G = { activa: false, paso: '', visto: '', t: 0 };
  const TEXTO = {
    invoca: 'Pulsa INVOCAR y llega tu héroe',
    empuja: 'Toca la columna dorada del Altar',
    absorbe: 'Pulsa UNIR y toca dos héroes',
    lucha: '¡Listo! Pulsa ¡A LUCHAR!',
    batalla: 'Luchan solos. ¡Que nadie pase!',
  };
  // lo que se puede tocar en cada paso (la pausa y saltar la guía, siempre)
  const PERMITE = { invoca: ['invoca'], espera: ['invoca'], empuja: ['empuja'], absorbe: ['unir', 'heroe'], lucha: ['lucha', 'invoca', 'heroe', 'unir', 'tienda', 'misiones'], batalla: ['velocidad', 'misiones'] };
  const ORDEN = ['invoca', 'empuja', 'absorbe', 'lucha', 'batalla'];

  function empieza(E) {
    const q = E.casos.partida;
    Object.assign(G, { activa: q.guiada && q.oleada === 1 && !E.casos.progreso.consejos.guia, paso: '', visto: '', t: 0 });
  }
  function acaba(E) {
    G.activa = false;
    E.casos.consejoVisto('guia'); E.casos.consejoVisto('inicio');
  }
  function salta(E) { acaba(E); AS.suena('clic'); }
  function pasoDe(E) {
    const q = E.casos.partida;
    if (E.batalla) return 'batalla';
    if (E.giro) return 'espera';
    if (q.cuenta.tiradas === 0) return 'invoca';
    if (q.empujones > 0 && q.altar && AS.altar.empujonConLinea(q.altar)) return 'empuja';
    if (q.cuenta.absorbidos === 0 && AS.equipo.enCampo(q.equipo).length >= 2) return 'absorbe';
    return 'lucha';
  }
  function avanza(E, dt) {
    if (!G.activa) return;
    const q = E.casos.partida;
    if (q.oleada > 1 || q.final) {   // la primera oleada ha terminado: hasta aquí llega la mano
      acaba(E);
      if (!q.final && q.cuenta.oleadasGanadas) AS.pantalla.cartel(tr('¡OLEADA SUPERADA!'), tr('Así se juega. Ahora sigue tú'), C.verde, 2.2);
      return;
    }
    const paso = pasoDe(E);
    if (paso !== G.paso) { G.paso = paso; G.t = 0; }
    if (TEXTO[paso]) G.visto = paso;   // mientras giran las columnas, la franja sigue con la última frase
    G.t += dt;
  }
  function permite(E, que, dato) {
    if (!G.activa || que === 'pausa' || que === 'salta-guia') return true;
    if (!(PERMITE[G.paso] || []).includes(que)) return false;
    if (G.paso !== 'empuja') return true;
    const e = AS.altar.empujonConLinea(E.casos.partida.altar);
    return !!e && dato.col === e.col && dato.dir === e.dir;
  }
  // mover de hueco, abrir fichas y deshacer: solo cuando la mano ya no lleva al jugador (el último paso)
  const libre = () => !G.activa || G.paso === 'lucha';

  /* ---------- lo que se pinta (la franja y la mano son de franja.js) ---------- */
  const F = AS.franja;
  // el paso de unir: la mano señala el botón UNIR y, con el modo encendido, al héroe que toca elegir (primero uno y luego el otro)
  function une(P, E) {
    if (!E.unir) return { r: P.unir, lado: 'arriba', fx: 0.5 };
    const campo = AS.equipo.enCampo(E.casos.partida.equipo), q = E.unir.queda;
    const toca = campo.find(c => !(q && q.donde === 'campo' && q.i === c.i));
    if (!toca || (E.arrastre && E.arrastre.movido)) return null;
    return { r: F.heroe(P, toca.i), lado: 'abajo', fx: 0.5 };
  }
  // dónde está lo que hay que tocar en cada paso y por qué lado entra la mano: casi siempre por encima (sobre el Altar e INVOCAR está
  // la tira de la tienda, vacía al empezar; sobre UNIR y ¡A LUCHAR!, el borde del Altar y el banquillo), porque por debajo de los
  // botones de abajo no queda sitio en todas las pantallas
  const OBJETIVO = {
    invoca: P => ({ r: P.invocar, lado: 'arriba', fx: 0.8 }),
    lucha: P => ({ r: P.luchar, lado: 'arriba', fx: 0.8 }),
    empuja(P, E) {   // la columna entera (tocar sus runas también empuja; ver pinta-altar.js)
      const e = AS.altar.empujonConLinea(E.casos.partida.altar);
      if (!e) return null;
      const a = P.losa(e.col, 0), b = P.losa(e.col, 2);
      return { r: { x: a.x, y: a.y, w: a.w, h: b.y + b.h - a.y }, lado: 'arriba', fx: 0.5 };
    },
    absorbe: une,
  };
  // la franja va de lado a lado de la arena, con SALTAR y por qué paso va: arriba (tapa la tira de misiones mientras dura), salvo
  // si lo que hay que tocar está en la mitad de arriba de la arena (un héroe al unir): entonces abajo, para no taparlo (tarea #317)
  function lado(P, o) {
    const A = P.arena, c = o && o.r.y + o.r.h / 2;
    return o && c >= A.y && c < A.y + A.h / 2 ? 'abajo' : 'arriba';
  }
  function pinta(g, P, E) {
    if (!G.activa || !G.visto || AS.ventanas.abierta()) return;
    const o = OBJETIVO[G.paso] ? OBJETIVO[G.paso](P, E) : null;
    F.pinta(g, P, E, { txt: tr(TEXTO[G.visto]), lado: lado(P, o), boton: { txt: tr('SALTAR'), col: C.azul, que: 'salta-guia' }, pasos: { n: ORDEN.indexOf(G.visto), total: ORDEN.length } });
    if (o) F.senala(g, o, G.t);
  }
  // la frase va en la franja de arriba (también en plena batalla), así que la pista del pie se queda callada
  const pie = () => '';
  return { empieza, avanza, permite, libre, salta, pinta, pie, get activa() { return G.activa; }, get paso() { return G.paso; } };
})();

;
// Fans of Asalto · ADAPTADORES · Los consejos: la primera vez que algo aparece en la partida (las misiones, las clases, la esencia para
// la tienda, una misión de piedra, una piedra para usar, la racha, el banquillo, mover héroes, las improntas, el ascenso, el primer
// legendario y su primer Despertar), sale la franja con una frase sencilla y la mano señalándolo. Uno cada vez y solo con el equipo en preparación; no corta el juego (se puede
// seguir tocando todo). Se cierra solo al hacer lo que enseña (`hecho`: los toques que lo cumplen) o con ENTENDIDO, y se apunta en los
// consejos vistos para no repetirlo. Después de la partida guiada.
'use strict';
AS.consejos = (() => {
  const C = AS.tema.C, F = AS.franja;
  // el héroe del campo que cumple `pide` (o null), con su hueco
  const heroeQue = (q, pide) => AS.equipo.enCampo(q.equipo).find(({ h }) => pide(h)) || null;
  const enHeroe = (P, x) => (x ? { r: F.heroe(P, x.i), lado: 'abajo', fx: 0.5 } : null);
  // cada consejo: qué toques lo dan por aprendido (`hecho`), cuándo sale (devuelve qué señalar, o null) y su frase. En este orden:
  // si hay dos a la vez, sale antes el primero
  const LISTA = [
    // tarea #109: el primer legendario y el primer Despertar (sale cuando no hay ventana delante: tras su cartel, o tras cerrar con LUEGO)
    { id: 'c-legendario', hecho: [], txt: 'Legendario: más fuerte y con un poder propio',
      donde: (q, P) => enHeroe(P, heroeQue(q, h => AS.legendario.es(ASALTO, h))) },
    { id: 'c-despertar', hecho: ['despertar'], txt: 'Tócalo y elige una carta: le dura toda la partida',
      donde: (q, P) => (q.despertar.oferta ? enHeroe(P, heroeQue(q, h => h.id === q.despertar.oferta.id)) : null) },
    { id: 'c-misiones', hecho: ['misiones'], txt: 'Cumple estas misiones y ganas oro y plumas',
      donde: (q, P) => (q.misiones.length ? { r: AS.pinta.misiones.reparto(P, q.misiones.length).misiones, lado: 'abajo', fx: 0.5 } : null) },
    { id: 'c-clases', hecho: ['clase'], txt: 'Cada héroe suma a sus clases: más puntos, más poder',
      donde: (q, P) => (Object.keys(q.sinergias.puntos).length ? { r: P.clases, lado: 'abajo', fx: 0.2 } : null) },
    { id: 'c-tienda', hecho: ['tienda'], txt: 'La esencia (el diamante) se gasta en la TIENDA',
      donde: (q, P) => (q.esencia > 0 ? { r: P.objetos, lado: 'arriba', fx: 0.13 } : null) },
    { id: 'c-piedra-mision', hecho: ['piedras'], txt: 'Misión de piedra: cúmplela a tiempo y ganas una piedra',
      donde: (q, P) => (q.piedras.mision ? { r: AS.pinta.misiones.reparto(P, q.misiones.length).piedras, lado: 'abajo', fx: 0.5 } : null) },
    { id: 'c-piedra-usar', hecho: ['piedras'], txt: 'Toca tu piedra: invocación gratis y héroes más raros',
      donde: (q, P) => (q.piedras.bolsa.length ? { r: AS.pinta.misiones.reparto(P, q.misiones.length).piedras, lado: 'abajo', fx: 0.5 } : null) },
    { id: 'c-racha', hecho: ['invoca'], txt: '¡Racha! Línea tras línea ganas oro extra',
      donde: (q, P) => (q.racha >= 2 ? { r: P.invocar, lado: 'arriba', fx: 0.8 } : null) },
    { id: 'c-banquillo', hecho: ['mover', 'unir'], txt: 'En el banquillo no luchan: arrástralo a un hueco',
      donde: (q, P) => (q.equipo.banquillo.length ? { r: P.banquillo[0], lado: 'abajo', fx: 0.5 } : null) },
    { id: 'c-mover', hecho: ['mover'], txt: 'Arrastra a un héroe para cambiarlo de sitio',
      donde: (q, P) => (q.oleada >= 3 ? enHeroe(P, heroeQue(q, () => true)) : null) },
    { id: 'c-impronta', hecho: ['unir'], txt: 'Únele dos de la misma clase y gana su poder',
      donde: (q, P) => enHeroe(P, heroeQue(q, h => h.marcas && Object.keys(h.marcas).length)) },
    { id: 'c-ascenso', hecho: ['unir'], txt: 'Al nivel 5, este héroe asciende y gana un poder',
      donde: (q, P) => enHeroe(P, heroeQue(q, h => !h.rama && h.nivel >= 3 && h.nivel < ASALTO.niveles.ascenso)) },
  ];
  const S = { ahora: null, t: 0, tapa: null };   // tapa: el recuadro de la franja si está arriba (las cintas de misión van debajo)
  // ¿se puede enseñar un consejo ahora? Con el equipo en preparación, sin guía, sin ventanas ni carteles y sin nada a medias
  const toca = E => !AS.guia.activa && E.casos.partida.fase === 'preparar' && !E.batalla && !E.giro && !E.intro && !E.cartel && !E.arrastre && !AS.ventanas.abierta() && !AS.ventanas.leyendas.ocupada();
  function busca(E, P) {
    const q = E.casos.partida, vistos = E.casos.progreso.consejos;
    for (const c of LISTA) {
      if (vistos[c.id]) continue;
      const o = c.donde(q, P);
      if (o) return { c, o };
    }
    return null;
  }
  function pinta(g, P, E, dt) {
    const a = toca(E) ? busca(E, P) : null;
    if (!a || !S.ahora || a.c.id !== S.ahora.c.id) S.t = 0;
    S.ahora = a; S.tapa = null;
    if (!a) return;
    S.t += dt;
    const centro = a.o.r.y + a.o.r.h / 2, lado = centro < P.arena.y + P.arena.h / 2 ? 'abajo' : 'arriba';   // la franja, lejos de lo que señala
    const r = F.pinta(g, P, E, { txt: tr(a.c.txt), lado, boton: { txt: tr('ENTENDIDO'), col: C.verde, que: 'vale-consejo' } });
    if (lado === 'arriba') S.tapa = r;
    F.senala(g, a.o, S.t);
  }
  // ENTENDIDO: no vuelve a salir
  function vale(E) {
    if (!S.ahora) return;
    E.casos.consejoVisto(S.ahora.c.id); S.ahora = null; AS.suena('clic');
  }
  // se ha tocado `que` (una zona, o 'mover' al mover un héroe): si es lo que enseña el consejo de ahora, queda aprendido
  function hecho(E, que) {
    if (!S.ahora || !S.ahora.c.hecho.includes(que)) return;
    E.casos.consejoVisto(S.ahora.c.id); S.ahora = null;
  }
  return { pinta, vale, hecho, LISTA, get tapa() { return S.tapa; } };
})();

;
// Fans of Asalto · ADAPTADORES · Lo que la cuenta tiene comprado para siempre (ADR 200): hoy, «Sin anuncios». Lo lleva core (DERECHOS,
// core/js/sistema/derechos.js): la cuenta manda, con una copia en este navegador (clave <partida>-derechos) para jugar sin red; las compras de
// prueba van aparte y solo cuentan en modo desarrollo. Aquí queda lo de Asalto: qué derechos son suyos y a quién avisar al cambiar.
'use strict';
AS.derechos = (() => {
  let avisa = () => {};
  const almacenamiento = (() => { try { return window.localStorage; } catch (e) { console.warn('Asalto: sin almacenamiento para los derechos', e); return null; } })();
  const d = DERECHOS.crea({
    almacenamiento, clave: SAVE_KEY + '-derechos', cuenta: typeof CUENTA !== 'undefined' ? CUENTA : null, juego: AJUSTES.id, desarrollo: !!NUCLEO.desarrollo,
    vale: c => c === MEDIDOR_ANUNCIOS.DERECHO, alCambiar: () => avisa(), enLinea: () => navigator.onLine !== false,
  });
  return { ...d, alCambiar: f => { avisa = f; } };
})();

;
// Fans of Asalto · ADAPTADORES · El monedero de Asalto en el servidor (ADR 200, tarea #317). Habla con el servidor y guarda en este navegador la copia de lo que
// dice (saldo de Coronas y lo comprado, de dominio/monedero.js) para pintar sin red y desde el primer fotograma; quien manda es el servidor.
// · refresca(): pide `estado` y adopta lo que diga (al arrancar, al volver la cuenta y tras una compra con euros, que entrega el servidor).
// · compra(pedido): un aspecto por comprar_fijo(juego, artículo, clave); el servidor cobra y apunta; aquí solo se adopta el saldo y el reclamo que contesta.
// · listo(): ¿manda el servidor? Con cuenta activa y su monedero abierto (se abre en la primera compra con euros: sin él no hay nada comprado).
// Sin globales ni DOM: todo entra por puertos. cuenta (como CUENTA, o null), almacenamiento (como localStorage, o null), clave (la de la copia), juego,
// activo() (¿está abierto lo nuevo?, preguntado cada vez), grifo() (¿abierto el grifo 'tienda-gemas' de la tienda de aspectos?), enLinea().
// Los errores son resultados con nombre (AS.error): sin-cuenta, sin-red, otra-cuenta, tienda-cerrada, sin-coronas, ya-lo-tienes, aspecto-desconocido, servidor.
'use strict';
AS.creaMonederoServidor = ({ cuenta, almacenamiento, clave, juego, activo, grifo = () => true, enLinea = () => true }) => {
  const M = AS.monedero, oyentes = [];
  const lee = () => {
    try { return M.lee(almacenamiento && JSON.parse(almacenamiento.getItem(clave))); } catch (error) { console.warn('Asalto: copia del monedero ilegible', error); return M.vacia(); }
  };
  let copia = lee(), pedida = 0;
  const conectado = () => !!(activo() && cuenta && cuenta.activa && cuenta.usuario);
  const listo = () => conectado() && copia.abierto && copia.usuario === cuenta.usuario;
  // la copia nueva, guardada en este navegador; avisa solo si ha cambiado algo
  function pon(nueva) {
    const cambia = JSON.stringify(nueva) !== JSON.stringify(copia);
    copia = nueva;
    try { if (almacenamiento) almacenamiento.setItem(clave, JSON.stringify(copia)); } catch (error) { console.warn('Asalto: no se guarda la copia del monedero', error); }
    if (cambia) for (const f of oyentes) f();
  }
  // lo último que se preguntó o compró es lo que vale: una respuesta de antes no pisa una compra recién hecha (como DERECHOS.refresca)
  async function refresca() {
    if (!conectado()) return AS.error('sin-cuenta');
    if (!enLinea()) return AS.error('sin-red');
    const u = cuenta.usuario, esta = ++pedida;
    let estado;
    try { estado = await cuenta.rpc('estado', { p_juego: juego }); } catch (error) { return AS.error(M.errorServidor(error)); }
    if (cuenta.usuario !== u) return AS.error('otra-cuenta');
    if (esta === pedida) pon(M.deEstado(u, estado));
    return AS.ok(copia);
  }
  const falla = (nombre, p) => AS.error(nombre, { coste: p.precio });
  // un aspecto: el servidor cobra con la misma clave al reintentar. Si dice que no cuadra (te faltan Coronas, ya era tuyo), se pide el estado para pintar lo cierto
  async function compra(p) {
    if (!listo()) return AS.error('sin-cuenta');
    if (!grifo()) return falla('tienda-cerrada', p);
    if (!enLinea()) return falla('sin-red', p);
    const u = cuenta.usuario;
    pedida++;   // lo que viniera de camino ya es viejo
    try {
      const r = await cuenta.rpc('comprar_fijo', { p_juego: juego, p_articulo: p.articulo, p_clave: p.clave });
      if (cuenta.usuario === u) pon(M.alComprar(copia, r, p.reclamo));
      return AS.ok(copia);
    } catch (error) {
      const nombre = M.errorServidor(error);
      if (nombre === 'sin-coronas' || nombre === 'ya-lo-tienes') await refresca();
      return falla(nombre, p);
    }
  }
  // borra la copia (el reseteo de una cuenta de probador: gancho 'probador-reseteo')
  const olvida = () => pon(M.vacia());
  return { listo, conectado, refresca, compra, olvida, get copia() { return copia; }, alCambiar: f => { oyentes.push(f); } };
};

;
// Fans of Asalto · ADAPTADORES · La tienda del menú: el cofre de equipo y las plumas de regalo (con un anuncio) de siempre y, detrás del modo
// desarrollo (ADR 200, tarea #317), las ofertas con euros (Sin anuncios, el Pack de inicio) en su propio panel destacado, el escaparate de
// aspectos de héroe (con Coronas) y las bolsas de Coronas. Todo lo de pago pasa por MONEDAS.compraReal (puerta de adultos, compra de prueba,
// cuenta de probador, Google Play o Paddle); aquí no se decide ninguna regla: las llevan los casos de uso. Una compra real la entrega el
// servidor (monedero 'asalto') y aquí se pide su estado y se adopta lo que diga; un aspecto lo cobra el servidor (comprar_fijo); solo la compra de
// prueba del modo desarrollo, sin monedero de la cuenta, se entrega en local.
// Puertos: casos, ventana(html) (la ventana del menú), pluma(n), sinPlumas(resultado).
'use strict';
AS.creaTiendaMenu = ({ casos, ventana, pluma, sinPlumas }) => {
  const V = AS.ventanas, E = ASALTO.equipo, A = ASALTO.anuncios.plumas, C = ASALTO.compras, DERECHO = MEDIDOR_ANUNCIOS.DERECHO;
  const nuevo = () => casos.comprasActivas();
  const sePuede = () => MEDIDOR_ANUNCIOS.sePuedeComprar();
  const enTienda = () => !!document.getElementById('as-t-cofre');   // ¿está abierta la ventana de la tienda (y no otra)?
  const euros = v => (NUCLEO.idioma === 'en' ? '€' + v.toFixed(2) : v.toFixed(2).replace('.', ',') + ' €');
  const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NUCLEO.idioma === 'en' ? ',' : '.');
  const corona = n => `${MONEDAS.icono('comprada')}${miles(n)}`;
  const em = txt => `<em>${tr(txt)}</em>`;
  // una oferta con euros: lo que trae, su marca (PARA SIEMPRE, UNA SOLA VEZ) y el botón con su precio real; ya comprada, lo dice
  function oferta({ titulo, marca, texto, id, precio, tuya }) {
    const der = tuya ? em('Ya lo tienes') : `<button type="button" class="med-an-compra" id="${id}">${euros(precio)}</button>`;
    return `<div class="med-an-oferta${tuya ? ' tuya' : ''}"><div><b>${tr(titulo)}</b> <span class="med-an-siempre">${tr(marca)}</span><p>${texto}</p></div>${der}</div>`;
  }
  function htmlSinAnuncios() {
    const tuya = AS.derechos.tiene(DERECHO);
    if (!tuya && !sePuede()) return '';
    return oferta({ titulo: 'Sin anuncios', marca: 'PARA SIEMPRE', id: 'as-t-sin', precio: C.sinAnuncios.precio, tuya,
      texto: tr('Los premios de los anuncios te llegan al tocar su botón, sin ver el anuncio. El tope de cada día sigue igual.') });
  }
  function htmlInicio() {
    const tuya = casos.inicioComprado(), I = C.inicio;
    if (!tuya && !sePuede()) return '';
    return oferta({ titulo: 'Pack de inicio', marca: 'UNA SOLA VEZ', id: 'as-t-inicio', precio: I.precio, tuya,
      texto: tr('{n} Coronas y el aspecto CrazyBunny de Gala, que no se vende de otra forma.', { n: I.coronas }) });
  }
  // las ofertas con euros, en su propio panel y lejos de los botones de plumas
  function htmlEuros() {
    const bloques = htmlSinAnuncios() + htmlInicio();
    return bloques ? `<div class="as-euros"><h3>${tr('CON DINERO REAL')}</h3>${bloques}</div>` : '';
  }
  // las Coronas: dos botones de ir a otra ventana (los aspectos y las bolsas), que no cobran nada
  function htmlCoronas() {
    const bolsas = sePuede() ? V.btn('as-t-bolsas', tr('MÁS CORONAS'), 'as-azul') : '';
    return `<h3 class="as-sep">${tr('CON CORONAS')}</h3><div class="as-nav">${V.btn('as-t-aspectos', tr('ASPECTOS'), 'as-azul')}${bolsas}</div><h3 class="as-sep">${tr('CON PLUMAS')}</h3>`;
  }
  function html() {
    const g = casos.progreso, quedan = casos.regalosQuedan();
    const saldo = nuevo() ? ` ${MONEDAS.icono('comprada')}${miles(casos.coronas())}` : '';
    return `<h2>${tr('TIENDA')}</h2><p class="as-plumas">${pluma(g.plumas)}${saldo}</p>${nuevo() ? htmlEuros() + htmlCoronas() : ''}
      <div class="as-oferta"><i class="as-cofre as-pix" style="${AS.dibujos.cssRetrato('cofre', 1)}"></i><div><b>${tr('COFRE DE EQUIPO')}</b><span>${tr('Un objeto al azar: normal, raro o épico.')}</span></div>${V.btn('as-t-cofre', pluma(E.cofreTienda), 'as-oro')}</div>
      <div class="as-oferta">${V.ico('pluma', 'as-ico2')}<div><b>${tr('PLUMAS DE REGALO')}</b><span>${tr('Mira un anuncio y llévate {n} plumas.', { n: A.cantidad })} ${quedan ? tr('Hoy te quedan {n} de {de}.', { n: quedan, de: A.diarias }) : tr('Hoy ya no quedan: vuelve mañana.')}</span></div>${V.btn('as-t-anuncio', tr('ANUNCIO'), 'as-verde')}</div>`;
  }
  function abre() {
    ventana(html());
    V.alPulsar('as-t-cofre', () => {
      const r = casos.compraCofre();
      if (!sinPlumas(r)) return;
      const o = r.valor.objeto;
      AS.suena('cofre'); toast(tr(E.rarezas[o.rareza].nombre) + ': ' + tr(E.nombres[o.hueco]) + ' +' + o.valor + ' % ' + tr(E.stats[o.stat]), true); abre();
    });
    V.alPulsar('as-t-anuncio', () => {
      if (!casos.regalosQuedan()) { AS.suena('noVale'); toast(tr('Hoy ya no quedan plumas de regalo. Vuelve mañana.')); return; }
      V.anuncio('plumas', () => {
        const r = casos.plumasDeRegalo();
        if (r.ok) V.premio(tr('+{n} plumas', { n: r.valor.plumas }));
        else toast(r.error === 'sin-dia' ? tr('No sabemos qué día es: inténtalo en un momento.') : tr('Hoy ya no quedan plumas de regalo. Vuelve mañana.'));
        abre();
      });
    });
    if (nuevo()) enlazaNuevo();
  }
  function enlazaNuevo() {
    V.alPulsar('as-t-sin', compraSinAnuncios); V.alPulsar('as-t-inicio', compraInicio);
    V.alPulsar('as-t-aspectos', aspectos); V.alPulsar('as-t-bolsas', bolsas);
  }
  // una ventana dentro de la tienda: su VOLVER lleva a la tienda y deja sitio entre el botón y lo que se paga
  function subventana(cuerpo) {
    const el = V.abre(cuerpo + V.btn('as-volver', tr('VOLVER'), 'as-azul as-aparte'), 'as-alta');
    V.alPulsar('as-volver', abre);
    return el;
  }

  /* ---------- lo que se paga con euros ---------- */
  // abre la compra de core con lo que trae y su precio, sin descuentos ni letra pequeña escondida
  function pagar(producto, nombre, cuerpo, llega) {
    MONEDAS.compraReal(tr('¿COMPRAR?'), `<b>${nombre}</b><br>${cuerpo}`, r => llega(r), producto);
  }
  function compraSinAnuncios() {
    if (AS.derechos.tiene(DERECHO) || !sePuede()) return;
    pagar(C.sinAnuncios.producto, tr('Sin anuncios'), `${tr('PARA SIEMPRE')} · <b>${euros(C.sinAnuncios.precio)}</b><br><small>${tr('Los premios de los anuncios te llegan al tocar su botón, sin ver el anuncio. El tope de cada día sigue igual.')}</small>`, r => {
      AS.derechos.llega(r, DERECHO);
      V.premio(tr('¡Sin anuncios! Los premios te llegan al tocar'));
      if (r.real) AS.derechos.refresca().then(() => { if (enTienda()) abre(); });
      abre();
    });
  }
  // lo que llega de un producto con Coronas: la prueba (solo en desarrollo y sin monedero de la cuenta) se entrega aquí; una compra real la dio el
  // servidor: se le pide su estado y se adopta lo que diga
  async function llega(r, producto, nombre, vuelve) {
    if (r.prueba) {
      const e = casos.entregaDeProducto(producto);
      if (!e.ok) { AS.suena('noVale'); toast(e.error === 'ya-lo-tienes' ? tr('Ya lo tienes') : e.error === 'prueba-con-servidor' ? tr('La compra de prueba no vale con el monedero de tu cuenta: usa una cuenta de probador') : tr('No se puede')); return; }
    } else if (!(await casos.adoptaDelServidor()).ok) toast(tr('Comprado. Tu saldo se pondrá al día cuando haya conexión.'));
    V.premio(tr('¡Comprado! {c}', { c: nombre })); vuelve();
  }
  function compraInicio() {
    const I = C.inicio;
    if (casos.inicioComprado() || !sePuede()) return;
    pagar(I.producto, tr('Pack de inicio'), `${tr('UNA SOLA VEZ')} · <b>${euros(I.precio)}</b><br><small>${tr('{n} Coronas y el aspecto CrazyBunny de Gala, que no se vende de otra forma.', { n: I.coronas })}</small>`,
      r => llega(r, I.producto, tr('Pack de inicio'), abre));
  }
  function bolsas() {
    const filas = C.bolsas.map(b => `<li class="as-item"><div><b>${corona(b.coronas)}</b><span>${tr('{n} Coronas', { n: miles(b.coronas) })}</span></div><button class="as-btn as-euro as-chico" data-bolsa="${b.producto}" type="button">${euros(b.precio)}</button></li>`).join('');
    const el = subventana(`<h2>${tr('CORONAS')}</h2><p class="as-plumas">${corona(casos.coronas())}</p><p class="as-nota">${tr('Las Coronas solo compran aspectos de héroe: no dan fuerza ni se usan en nada con azar. Las plumas no se venden.')}</p><ul class="as-lista">${filas}</ul>`);
    for (const b of el.querySelectorAll('[data-bolsa]')) b.onclick = () => { AS.suena('clic'); compraBolsa(C.bolsas.find(x => x.producto === b.dataset.bolsa)); };
  }
  function compraBolsa(b) {
    pagar(b.producto, tr('{n} Coronas', { n: miles(b.coronas) }), `<b>${euros(b.precio)}</b><br><small>${tr('Las Coronas solo compran aspectos de héroe: no dan fuerza ni se usan en nada con azar. Las plumas no se venden.')}</small>`,
      r => llega(r, b.producto, tr('{n} Coronas', { n: miles(b.coronas) }), bolsas));
  }

  /* ---------- el escaparate de aspectos (con Coronas) ---------- */
  function botonAspecto(a) {
    if (a.puesto) return `<button class="as-btn as-azul as-chico" data-quita="${a.heroe}" type="button">${tr('QUITAR')}</button>`;
    if (a.tienes) return `<button class="as-btn as-verde as-chico" data-pon="${a.id}" type="button">${tr('PONER')}</button>`;
    if (a.vende) return `<button class="as-btn as-oro as-chico" data-compra="${a.id}" type="button">${corona(a.coronas)}</button>`;
    return `<span class="as-solo">${tr('Solo en el Pack de inicio')}</span>`;
  }
  function filaAspecto(a) {
    const retrato = AS.dibujos.cssRetrato(a.heroe, 1) + ';' + AS.pieles.filtro(ASALTO.aspectos[a.id]);
    return `<li class="as-item as-aspecto"><i class="as-retrato as-pix" style="${retrato}"></i><div><b>${tr(a.nombre)}</b><span>${a.puesto ? tr('Puesto') : ASALTO.heroes[a.heroe].nombre}</span></div>${botonAspecto(a)}</li>`;
  }
  function aspectos() {
    const el = subventana(`<h2>${tr('ASPECTOS')}</h2><p class="as-plumas">${corona(casos.coronas())}</p><p class="as-nota">${tr('Solo cambian cómo se ve el héroe: no dan fuerza ni se usan en nada con azar. Cuestan siempre lo mismo.')}</p><ul class="as-lista">${casos.aspectos().map(filaAspecto).join('')}</ul>`);
    for (const b of el.querySelectorAll('[data-compra]')) b.onclick = () => { AS.suena('clic'); preguntaCompra(b.dataset.compra); };
    for (const b of el.querySelectorAll('[data-pon]')) b.onclick = () => { casos.ponAspecto(b.dataset.pon); AS.suena('clic'); aspectos(); };
    for (const b of el.querySelectorAll('[data-quita]')) b.onclick = () => { casos.quitaAspecto(b.dataset.quita); AS.suena('clic'); aspectos(); };
  }
  // lo que se le dice a quien no ha podido comprar un aspecto (cada fallo tiene nombre en dominio/monedero.js y aspectos-tienda.js)
  const NO_SE_PUDO = { 'ya-lo-tienes': () => tr('Ya lo tienes'), 'tienda-cerrada': () => tr('La tienda de aspectos está cerrada por ahora'), 'sin-red': () => tr('Necesitas conexión para comprar'),
    'sin-cuenta': () => tr('Entra con tu cuenta para comprar aspectos'), 'servidor': () => tr('No se ha podido comprar. Inténtalo otra vez') };
  const textoNoSePudo = r => (r.error === 'sin-coronas' ? tr('Te faltan {n} Coronas', { n: Math.max(0, r.datos.coste - casos.coronas()) }) : (NO_SE_PUDO[r.error] || (() => tr('No se puede')))());
  function preguntaCompra(id) {
    const a = ASALTO.aspectos[id];
    confirmBox(tr('¿COMPRAR?'), `${tr(a.nombre)} · ${corona(a.coronas)}`, tr('SÍ'), async () => {
      const r = await casos.compraAspecto(id);
      if (r.ok) { AS.suena('cofre'); toast(tr('¡Es tuyo! {c}', { c: tr(a.nombre) }), true); } else { AS.suena('noVale'); toast(textoNoSePudo(r)); }
      aspectos();
    });
  }
  AS.derechos.alCambiar(() => { if (enTienda()) abre(); });
  casos.alCambiarSaldo(() => { if (enTienda()) abre(); });   // el saldo o lo comprado cambia (llegó el estado del servidor)
  return { abre };
};

;
// Fans of Asalto · ADAPTADORES · El menú y las ventanas de fuera de la partida: elegir zona (o seguir la partida guardada, o el modo
// sin fin de una zona terminada), la dificultad de cada zona, la máquina de invocar, las mejoras permanentes, el equipo y la mochila, la herrería, los logros, la tienda y los ajustes.
// Todo lo que cambia algo pasa por los casos de uso. La escena del menú (tu equipo en la mazmorra, a la luz de las antorchas) se pinta
// en el lienzo, justo en el hueco que le deja la página (#as-escena).
'use strict';
AS.menu = (() => {
  const V = AS.ventanas, PR = AS.progreso;
  // quién sale en la escena del menú si no hay partida a medias (si la hay, sale su equipo)
  const REPARTO = ['heroe-mechavaca', 'heroe-zorro', 'heroe-bunny', 'heroe-mapache', 'heroe-ardilla'].map(tipo => ({ tipo, nivel: 1, dorado: false }));
  let casos = null, tiendaMenu = null, t = 0, reparto = REPARTO;
  let avisadoDia = '';   // el día en que la ventana del regalo ya salió sola (una vez al día mientras la página siga abierta)
  const elegida = {};   // la dificultad marcada en cada zona (mientras el menú esté abierto): { zona: 0, 1 o 2 }
  const caja = () => $('#as-menu');
  const pluma = n => `${V.ico('pluma')}${n}`;

  // la dificultad marcada en una zona; si ya no está abierta, la primera
  const difDe = zona => (casos.dificultadAbierta(zona, elegida[zona] || 0) ? elegida[zona] || 0 : 0);
  function entra(zona, sinFin) {
    const r = casos.nuevaPartida(zona, sinFin, sinFin ? 0 : difDe(zona));
    if (!r.ok) { AS.suena('noVale'); toast(tr('Termina antes la zona anterior')); return; }
    caja().hidden = true;
    AS.pantalla.empieza(casos);
  }
  function continua() {
    const r = casos.continua();
    if (!r.ok) { toast(tr('La partida guardada ya no vale')); pinta(); return; }
    caja().hidden = true;
    AS.pantalla.empieza(casos);
  }
  function htmlZona(z, i) {
    const g = casos.progreso, abierta = casos.zonaAbierta(i, false), hecha = g.zonas.includes(i), record = g.sinFin[i];
    const botones = !abierta ? V.btn('as-zc' + i, tr('CERRADA'), 'as-cerrada as-chico')
      : V.btn('as-z' + i, tr('ENTRAR'), 'as-rojo') + (hecha ? V.btn('as-sf' + i, tr('SIN FIN') + (record ? ' · ' + record : ''), 'as-azul') : '');
    return `<div class="as-zona${abierta ? '' : ' as-off'}"><div class="as-zt"><b>${tr(z.nombre)}</b><span>${tr('{n} oleadas', { n: z.oleadas })}${hecha ? ' · ' + tr('CONQUISTADA') : ''}</span></div><div class="as-zb">${botones}</div>${abierta ? htmlDificultades(i) : ''}</div>`;
  }
  // las tres dificultades de una zona: la marcada, las abiertas y las que piden superar antes la anterior (con su candado)
  function htmlDificultades(zona) {
    const marcada = difDe(zona), D = ASALTO.dificultades, d = D[marcada];
    const fichas = D.map((x, i) => `<button class="as-dif as-d${i}${i === marcada ? ' as-on' : ''}${casos.dificultadAbierta(zona, i) ? '' : ' as-no'}" data-z="${zona}" data-d="${i}" type="button">${tr(x.nombre)}</button>`).join('');
    const nota = marcada ? tr('Enemigos +{f} % · plumas x{p}', { f: Math.round((d.fuerza - 1) * 100), p: String(d.plumas).replace('.', ',') }) : tr('La de siempre');
    return `<div class="as-difs">${fichas}<span>${nota}</span></div>`;
  }
  function alPulsarDificultad(b) {
    const zona = Number(b.dataset.z), d = Number(b.dataset.d);
    if (!casos.dificultadAbierta(zona, d)) { AS.suena('noVale'); toast(tr('Supera antes esta zona en {dif}', { dif: tr(ASALTO.dificultades[d - 1].nombre) })); return; }
    elegida[zona] = d; AS.suena('clic'); pinta();
  }
  // la máquina con la que se juegan las partidas nuevas, a la vista, con su botón para cambiarla
  function htmlMaquina() {
    return `<button class="as-btn as-azul as-maquina" id="as-m-maquina" type="button">${V.ico('altar')}${tr(ASALTO.maquinas[casos.progreso.maquina].nombre)}<small>${tr('CAMBIAR')}</small></button>`;
  }
  function htmlSeguir() {
    const s = casos.guardada();
    if (!s) return '';
    const donde = tr(ASALTO.zonas[s.zona] ? ASALTO.zonas[s.zona].nombre : '') + (s.dificultad ? ' · ' + tr(ASALTO.dificultades[s.dificultad].nombre) : '') + ' · ' + tr('oleada {n}', { n: s.oleada });
    return `<button class="as-btn as-verde as-seguir" id="as-seguir-partida" type="button">${tr('SEGUIR LA PARTIDA')}<small>${donde}</small></button>`;
  }
  // la mejora que queda más cerca, a la vista en el menú
  function htmlMeta() {
    const m = casos.metas().mejora;
    if (!m) return '';
    return `<p class="as-meta-menu">${tr(m.nombre)}: ${m.plumas >= m.coste ? tr('¡Ya te llegan las plumas!') : tr('Te faltan {n} plumas', { n: m.coste - m.plumas })}</p>`;
  }
  // el regalo diario y las misiones: el botón (con su punto de aviso si hay algo por cobrar) solo sale cuando la guía ya se ha hecho o saltado,
  // para que no se ponga delante de la primera partida de un jugador nuevo
  const regaloVisible = () => !!casos.progreso.consejos.guia;
  const avisoRegalo = () => regaloVisible() && (casos.hayRegalo() || casos.misionesListas() > 0);
  function htmlRegalo() {
    if (!regaloVisible()) return '';
    const hay = avisoRegalo();
    return V.btn('as-m-regalo', tr('REGALO Y MISIONES') + (hay ? '<i class="as-punto"></i>' : ''), (hay ? 'as-verde' : 'as-azul') + ' as-ancho');
  }
  const regalo = () => V.regalo(casos, pinta);
  // al abrir el menú, la primera vez del día que hay regalo por cobrar, sale sola la ventana del regalo
  function regaloSolo() {
    const dia = casos.hayRegalo() && regaloVisible() ? casos.dia() : '';
    if (!dia || dia === avisadoDia) return;
    avisadoDia = dia; regalo();
  }
  function pinta() {
    const g = casos.progreso, pend = casos.logrosPendientes().length, s = casos.guardada();
    reparto = s && s.heroes.length ? s.heroes : REPARTO;
    caja().innerHTML = `<h1 class="as-logo"><small>FANS OF</small>ASALTO</h1><p class="as-plumas">${pluma(g.plumas)}${casos.comprasActivas() ? ' ' + MONEDAS.icono('comprada') + casos.coronas() : ''}</p>${htmlMeta()}
      <div class="as-escena" id="as-escena"></div>${htmlSeguir()}
      ${htmlMaquina()}<div class="as-zonas">${ASALTO.zonas.map(htmlZona).join('')}</div>
      <div class="as-rejilla">${htmlRegalo()}${V.btn('as-m-mejoras', tr('MEJORAS'), 'as-oro')}${V.btn('as-m-equipo', tr('EQUIPO'), 'as-azul')}${V.btn('as-m-herreria', tr('HERRERÍA'), 'as-azul')}
        ${V.btn('as-m-logros', tr('LOGROS') + (pend ? ' · ' + pend : ''), pend ? 'as-verde' : 'as-azul')}${V.btn('as-m-tienda', tr('TIENDA'), 'as-oro')}${V.btn('as-m-ajustes', tr('AJUSTES'), 'as-azul')}</div>`;
    V.alPulsar('as-seguir-partida', continua); V.alPulsar('as-m-maquina', maquinas);
    for (const b of caja().querySelectorAll('.as-dif')) b.onclick = () => alPulsarDificultad(b);
    ASALTO.zonas.forEach((z, i) => { V.alPulsar('as-z' + i, () => entra(i, false)); V.alPulsar('as-sf' + i, () => entra(i, true)); V.alPulsar('as-zc' + i, () => toast(tr('Termina antes la zona anterior'))); });
    V.alPulsar('as-m-mejoras', mejoras); V.alPulsar('as-m-equipo', equipo); V.alPulsar('as-m-herreria', herreria);
    V.alPulsar('as-m-regalo', regalo); V.alPulsar('as-m-logros', logros); V.alPulsar('as-m-tienda', tienda); V.alPulsar('as-m-ajustes', ajustes);
  }
  // ventana: 'mejoras' para abrirlo ya en esa ventana (desde el final de la partida)
  function abre(ventana) {
    AS.pantalla.sal(); V.cierra();
    caja().hidden = false;
    pinta();
    AS.suena.musica('menu');
    if (ventana === 'mejoras') mejoras(); else regaloSolo();
  }
  // una ventana del menú: su contenido, el botón de volver y repintar el menú al cerrarla
  function ventana(html) {
    const el = V.abre(html + V.btn('as-volver', tr('VOLVER'), 'as-azul'), 'as-alta');
    V.alPulsar('as-volver', () => { V.cierra(); pinta(); });
    return el;
  }
  const sinPlumas = r => { if (!r.ok) { AS.suena('noVale'); toast(r.error === 'sin-plumas' ? tr('Te faltan plumas') : tr('No se puede')); } return r.ok; };

  function mejoras() {
    const g = casos.progreso;
    const filas = Object.keys(ASALTO.mejoras).map(id => {
      const m = ASALTO.mejoras[id], n = g.mejoras[id] || 0, coste = casos.costeMejora(id);
      return `<li class="as-item">${V.ico(m.icono, 'as-ico2')}<div><b>${tr(m.nombre)} <small>${n}/${m.coste.length}</small></b><span>${tr(m.txt)}</span></div>${coste ? `<button class="as-btn as-oro as-chico" data-m="${id}" type="button">${pluma(coste)}</button>` : `<span class="as-hecho">${tr('AL MÁXIMO')}</span>`}</li>`;
    }).join('');
    const el = ventana(`<h2>${tr('MEJORAS')}</h2><p class="as-plumas">${pluma(g.plumas)}</p><p class="as-nota">${tr('Valen para todas las partidas.')}</p><ul class="as-lista">${filas}</ul>
      <h2>${tr('RAREZAS DE LOS HÉROES')}</h2><p class="as-nota">${tr('Los héroes más raros son más fuertes. Se abren en orden, con plumas y con su zona superada.')}</p><ul class="as-lista">${filasRarezas(g)}</ul>${AS.ventanas.leyendas.dormido(casos)}`);
    for (const b of el.querySelectorAll('[data-m]')) b.onclick = () => { if (sinPlumas(casos.compraMejora(b.dataset.m))) AS.suena('absorbe'); mejoras(); };
    V.alPulsar('as-abre-rareza', () => { if (sinPlumas(casos.abreRareza())) AS.suena('cofre'); mejoras(); });
    V.alPulsar('as-abre-dormido', () => { if (sinPlumas(casos.abreDormido())) AS.suena('cofre'); mejoras(); });   // el Poder Dormido (tarea #109)
  }
  // las máquinas de invocar: la elegida, las abiertas (con su botón de elegir) y las cerradas (con sus plumas o la zona que piden)
  function maquinas() {
    const g = casos.progreso;
    const filas = Object.keys(ASALTO.maquinas).map(id => {
      const m = ASALTO.maquinas[id], abierta = casos.maquinaAbierta(id);
      let fin = `<button class="as-btn as-verde as-chico" data-elige="${id}" type="button">${tr('ELEGIR')}</button>`;
      if (id === g.maquina) fin = `<span class="as-hecho">${tr('ELEGIDA')}</span>`;
      else if (!abierta) fin = g.zonas.includes(m.zona) ? `<button class="as-btn as-oro as-chico" data-abre="${id}" type="button">${pluma(m.plumas)}</button>` : `<span class="as-candado">${tr('Supera antes: {zona}', { zona: tr(ASALTO.zonas[m.zona].nombre) })}</span>`;
      return `<li class="as-item${abierta ? '' : ' as-cerrada'}">${V.ico('altar', 'as-ico2')}<div><b>${tr(m.nombre)}</b><span>${tr(m.txt)}</span></div>${fin}</li>`;
    }).join('');
    const el = ventana(`<h2>${tr('MÁQUINAS')}</h2><p class="as-plumas">${pluma(g.plumas)}</p><p class="as-nota">${tr('Elige con cuál invocas. Vale para las partidas nuevas.')}</p><ul class="as-lista">${filas}</ul>`);
    for (const b of el.querySelectorAll('[data-elige]')) b.onclick = () => { casos.eligeMaquina(b.dataset.elige); AS.suena('clic'); maquinas(); };
    for (const b of el.querySelectorAll('[data-abre]')) b.onclick = () => { if (sinPlumas(casos.abreMaquina(b.dataset.abre))) AS.suena('cofre'); maquinas(); };
  }
  // las 5 rarezas: las abiertas, la siguiente (con su botón de plumas, o la zona que pide) y las que siguen con candado
  function filasRarezas(g) {
    const sig = casos.rarezaSiguiente();
    return ASALTO.rarezas.map((r, i) => {
      const mas = r.mult > 1 ? tr('+{n} % de vida y de daño', { n: Math.round((r.mult - 1) * 100) }) : tr('La de siempre');
      let fin = `<span class="as-hecho">${tr('ABIERTA')}</span>`;
      if (sig && i === sig.i) fin = sig.falta === 'zona' ? `<span class="as-candado">${tr('Supera antes: {zona}', { zona: tr(ASALTO.zonas[r.zona].nombre) })}</span>` : `<button class="as-btn as-oro as-chico" id="as-abre-rareza" type="button">${pluma(r.plumas)}</button>`;
      else if (i > g.rarezas) fin = `<span class="as-candado">${tr('CERRADA')}</span>`;
      return `<li class="as-item${i > g.rarezas ? ' as-cerrada' : ''}"><i class="as-rombo as-q${i}"></i><div><b class="as-q${i}">${tr(r.nombre)}</b><span>${mas}</span></div>${fin}</li>`;
    }).join('');
  }
  const htmlObjeto = o => `${V.ico('equipo-' + o.hueco)}<div><b class="as-r${o.rareza}">${tr(ASALTO.equipo.nombres[o.hueco])}${o.nivel ? ' +' + o.nivel : ''}</b><span>+${o.valor + o.nivel} % ${tr(ASALTO.equipo.stats[o.stat])}</span></div>`;
  function equipo() {
    const g = casos.progreso, E = ASALTO.equipo, s = casos.statsEquipo();
    const puestos = E.huecos.map(h => { const o = g.equipo[h]; return `<li class="as-item">${o ? htmlObjeto(o) + `<button class="as-btn as-azul as-chico" data-quita="${h}" type="button">${tr('QUITAR')}</button>` : `${V.ico('equipo-' + h)}<div><b>${tr(E.nombres[h])}</b><span>${tr('Vacío')}</span></div>`}</li>`; }).join('');
    const mochila = g.mochila.map(o => `<li class="as-item">${htmlObjeto(o)}<button class="as-btn as-verde as-chico" data-pon="${o.id}" type="button">${tr('PONER')}</button><button class="as-btn as-rojo as-chico" data-fuera="${o.id}" type="button">${pluma(E.desencantar[o.rareza])}</button></li>`).join('');
    const suma = Object.keys(s).filter(k => s[k]).map(k => `+${s[k]} % ${tr(E.stats[k])}`).join(' · ');
    const el = ventana(`<h2>${tr('EQUIPO')}</h2><p class="as-nota">${suma || tr('Cada objeto sube una cifra de todos tus héroes.')}</p><ul class="as-lista">${puestos}</ul>
      <h3>${tr('MOCHILA')} ${g.mochila.length}/${E.mochila}</h3><ul class="as-lista">${mochila || `<li class="as-nota">${tr('Vacía. Los jefes y la tienda dan equipo.')}</li>`}</ul>`);
    for (const b of el.querySelectorAll('[data-quita]')) b.onclick = () => { if (!casos.quitaObjeto(b.dataset.quita).ok) toast(tr('La mochila está llena')); AS.suena('clic'); equipo(); };
    for (const b of el.querySelectorAll('[data-pon]')) b.onclick = () => { casos.ponObjeto(b.dataset.pon); AS.suena('clic'); equipo(); };
    for (const b of el.querySelectorAll('[data-fuera]')) b.onclick = () => confirmBox(tr('¿DESHACER?'), tr('El objeto se convierte en plumas.'), tr('SÍ'), () => { casos.deshaceObjeto(b.dataset.fuera); AS.suena('moneda'); equipo(); });
  }
  function herreria() {
    const g = casos.progreso, E = ASALTO.equipo;
    const filas = E.huecos.filter(h => g.equipo[h]).map(h => { const o = g.equipo[h]; return `<li class="as-item">${htmlObjeto(o)}<button class="as-btn as-oro as-chico" data-h="${h}" type="button">${pluma(PR.costeHerreria(ASALTO, o))}</button></li>`; }).join('');
    const el = ventana(`<h2>${tr('HERRERÍA')}</h2><p class="as-plumas">${pluma(g.plumas)}</p><p class="as-nota">${tr('Cada golpe de martillo le da +1 % al objeto puesto.')}</p><ul class="as-lista">${filas || `<li class="as-nota">${tr('Ponte algo en el EQUIPO primero.')}</li>`}</ul>`);
    for (const b of el.querySelectorAll('[data-h]')) b.onclick = () => { if (sinPlumas(casos.mejoraObjeto(b.dataset.h))) AS.suena('para', 2); herreria(); };
  }
  function logros() {
    const g = casos.progreso, pend = casos.logrosPendientes().map(l => l.id);
    const filas = ASALTO.logros.map(l => {
      const hecho = g.logros[l.id], va = l.zona !== undefined ? (g.zonas.includes(l.zona) ? 1 : 0) + '/1' : Math.min(g.stats[l.stat] || 0, l.meta) + '/' + l.meta;
      const der = hecho ? `<span class="as-hecho">${tr('COBRADO')}</span>` : pend.includes(l.id) ? `<button class="as-btn as-verde as-chico" data-l="${l.id}" type="button">${pluma(l.premio)}</button>` : `<span class="as-va">${va}</span>`;
      return `<li class="as-item">${V.ico('trofeo')}<div><b>${tr(l.txt)}</b><span>${pluma(l.premio)}</span></div>${der}</li>`;
    }).join('');
    const el = ventana(`<h2>${tr('LOGROS')}</h2><ul class="as-lista">${filas}</ul>`);
    for (const b of el.querySelectorAll('[data-l]')) b.onclick = () => { if (casos.cobraLogro(b.dataset.l).ok) AS.suena('cofre'); logros(); };
  }
  const tienda = () => tiendaMenu.abre();   // la tienda: adaptadores/tienda-menu.js
  function ajustes() {
    const el = V.abre(`<h2>${tr('AJUSTES')}</h2><div id="as-opc"></div>${V.btn('as-borra', tr('BORRAR TODO EL PROGRESO'), 'as-rojo as-chico')}`, 'as-alta');
    V.ajustes(el.querySelector('#as-opc'), { casos }, () => { V.cierra(); pinta(); });
    V.alPulsar('as-borra', () => confirmBox(tr('¿BORRAR TODO?'), tr('Se pierden las plumas, el equipo, las mejoras y los logros.'), tr('SÍ, BORRAR'), () => { casos.borraTodo(); V.cierra(); pinta(); }));
  }
  // dónde cae en el lienzo el hueco que la página deja para la escena (#as-escena); null si no se ve
  function sitioEscena(L) {
    const el = $('#as-escena');
    if (!el) return null;
    const a = el.getBoundingClientRect(), c = L.cv.getBoundingClientRect(), k = L.W / (c.width || 1);
    return a.height > 4 ? { y: Math.round((a.top - c.top) * k), h: Math.round(a.height * k) } : null;
  }
  // la escena: la mazmorra de arriba abajo (el suelo sigue, en penumbra, por detrás de los carteles) y tu equipo en fila bajo las
  // antorchas, cada uno sobre su losa; de vez en cuando uno ensaya un golpe
  function escena(g, L, r) {
    const n = reparto.length, pie = r.y + r.h - 30, luces = AS.mazmorra.luces('sotano', 0, r.y, L.W, r.h, t).slice(0, 3), turno = Math.floor(t / 2.6) % n, fase = t % 2.6;
    AS.mazmorra.pinta(g, 'sotano', 0, r.y, L.W, L.H, t, 0);   // siempre del mismo alto (se guarda pintada una vez); lo que sobra cae fuera
    reparto.forEach((h, i) => {
      const x = n > 1 ? Math.round(62 + i * (L.W - 150) / (n - 1)) : Math.round(L.W / 2 - 14), y = pie - (i % 2) * 14, golpea = i === turno && fase < 0.55;
      AS.tema.elipse(g, x, y + 2, 47, 17, 'rgba(8,4,12,0.55)'); AS.tema.elipse(g, x, y, 44, 15, h.dorado ? AS.tema.C.oro : AS.tema.C.oro2); AS.tema.elipse(g, x, y, 39, 12, '#33364e');
      AS.dibujos.muneco(g, { tipo: h.tipo, anim: golpea ? 'ataque' : 'reposo', tAnim: golpea ? fase : t + i * 0.3, dura: 0.55, lado: 'heroe', dorado: h.dorado, id: i }, x, y);
      luces.push({ x, y: y - 40, r: 100, col: h.dorado ? [255, 215, 90] : null, a: 0.8 });
    });
    return luces;
  }
  function fotograma(dt) {
    const L = AS.lienzo.L, g = L.b, r = sitioEscena(L);
    t += dt;
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    g.fillStyle = AS.tema.C.noche; g.fillRect(0, 0, L.W, L.H);
    const luces = r ? escena(g, L, r) : [];
    luces.push({ x: L.W / 2, y: 80, r: 300 + Math.sin(t * 2) * 16, col: [255, 170, 70], a: 0.28 });   // un resplandor detrás del título
    AS.lienzo.presenta(luces, r ? { y0: r.y, y1: L.H, a: 0.6 } : null);
  }
  return { monta: c => { casos = c; tiendaMenu = AS.creaTiendaMenu({ casos: c, ventana, pluma, sinPlumas }); }, abre, entra, fotograma, get abierto() { return !caja().hidden; } };
})();

;
// Fans of Asalto · ADAPTADORES · El cartel grande de las oleadas especiales, como en el tráiler de Slotbound. En la del JEFE cae desde
// arriba un estandarte con «¡JEFE!», su nombre en una cinta granate entre dos escudos y su lema en un pergamino: al tocar fondo tiembla
// la pantalla, destella en rojo, el jefe ruge y la arena se oscurece un poco. En la de ÉLITE («Auditoría») sale uno más pequeño. Se va
// solo (unos 2 s) y no para la batalla. Lo enciende el aviso 'oleada' que deja la batalla al crearse (B.eventos): empieza(E, aviso).
'use strict';
AS.cartelOleada = (() => {
  const fx = AS.fx, C = AS.tema.C;
  // cuánto dura cada uno, cuándo toca fondo, cuánto oscurece la arena y desde qué altura cae
  const TIPOS = {
    jefe: { dura: 2.2, cae: 0.22, sombra: 0.8, alto: 300 },
    elite: { dura: 1.8, cae: 0.18, sombra: 0.66, alto: 200 },
  };
  const SALE = 0.3;

  // aviso: { e: 'oleada', tipo: 'jefe' | 'elite', jefe, n }
  function empieza(E, aviso) {
    const T = TIPOS[aviso.tipo];
    if (!T) return;
    E.intro = { tipo: aviso.tipo, jefe: aviso.jefe, t: 0, golpe: false, ...T };
    if (aviso.tipo === 'jefe') { AS.suena('jefe'); AS.suena.musica(ASALTO.jefes[aviso.jefe].musica); } else AS.suena('aviso');
  }
  // el golpe al tocar fondo: temblor, destello rojo, una onda y chispas a lo ancho
  function golpe(E, I) {
    const P = E.P, y = centro(P, I), jefe = I.tipo === 'jefe';
    fx.sacude(jefe ? 18 : 9); fx.fogonazo(jefe ? 0.5 : 0.28, '#d8402f');
    fx.onda(P.W / 2, y, jefe ? 260 : 170, '#ff5a3a');
    for (let i = 0; i < (jefe ? 7 : 4); i++) fx.chispas(P.W * (i + 0.5) / (jefe ? 7 : 4), y + 40, 6, '#ff8a2a', 220, true);
    fx.luz(P.W / 2, y, 360, [255, 60, 40], jefe ? 0.9 : 0.5);
    if (jefe) { AS.suena('furia'); const j = E.batalla && E.batalla.jefe; if (j) { const s = E.P.aPantalla(j.x, j.y); fx.onda(s.x, s.y - 10, 190, '#ff5a3a'); } }
    else AS.suena('lucha');
  }
  function avanza(E, dt) {
    const I = E.intro;
    if (!I) return;
    I.t += dt;
    if (!I.golpe && I.t >= I.cae) { I.golpe = true; golpe(E, I); }
    if (I.t >= I.dura) E.intro = null;
  }

  /* ---------- el dibujo ---------- */
  // dónde queda el centro del cartel: en el tercio de arriba de la arena (el jefe espera abajo a la derecha)
  const centro = (P, I) => P.arena.y + Math.round(P.arena.h * (I.tipo === 'jefe' ? 0.4 : 0.34));
  // cuánto le falta para tocar fondo (con un rebote al llegar) y cuánto se ha ido ya al salir
  function caida(I) {
    if (I.t < I.cae) { const k = 1 - I.t / I.cae; return -Math.round(k * k * I.alto); }
    const d = I.t - I.cae;
    return Math.round(Math.sin(d * 28) * Math.exp(-d * 9) * 12);
  }
  const fuera = I => Math.max(0, (I.t - (I.dura - SALE)) / SALE);
  // la sombra roja a lo alto y lo bajo de la arena, a franjas de píxel
  function franjas(g, P, a) {
    const A = P.arena;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = `rgba(138,31,36,${(a * (6 - i) / 10).toFixed(3)})`;
      g.fillRect(0, A.y + i * 8, P.W, 8); g.fillRect(0, A.y + A.h - (i + 1) * 8, P.W, 8);
    }
  }
  // el estandarte del jefe: «¡JEFE!» grande arriba, su nombre en una cinta entre dos escudos y su lema debajo
  function pintaJefe(g, P, I, y) {
    const d = ASALTO.jefes[I.jefe], w = P.W - 24, x = 12, late = I.golpe && I.t - I.cae < 0.6 && Math.floor((I.t - I.cae) / 0.1) % 2 === 0;
    AS.texto.pinta(g, tr('¡JEFE!'), P.W / 2, y - 92, { t: 96, col: late ? C.crema : C.oro, ancla: 'c' });
    AS.tema.cinta(g, x, y - 46, w, 96, C.sangre);
    AS.tema.escudo(g, x - 4, y - 58, 52, 64, C.rojo); AS.tema.escudo(g, x + w - 48, y - 58, 52, 64, C.rojo);
    AS.texto.pinta(g, tr(d.nombre), P.W / 2, y - 2, { t: 64, col: C.oro, ancla: 'c', max: w - 120 });
    AS.tema.pergamino(g, x + 30, y + 46, w - 60, 62);
    AS.texto.parrafo(g, tr(d.lema), P.W / 2, y + 77, { col: C.tinta, borde: false, max: w - 96 });
  }
  // el de élite: una cinta roja más estrecha con «AUDITORÍA» y lo que se juega uno debajo
  function pintaElite(g, P, I, y) {
    const w = Math.min(P.W - 40, 400), x = Math.round((P.W - w) / 2);
    AS.texto.pinta(g, tr('OLEADA DE ÉLITE'), P.W / 2, y - 64, { t: 48, col: C.oro, ancla: 'c' });
    AS.tema.cinta(g, x, y - 38, w, 80, C.rojo);
    AS.texto.pinta(g, tr('AUDITORÍA'), P.W / 2, y - 2, { t: 64, col: C.crema, ancla: 'c', max: w - 60 });
    AS.tema.pergamino(g, x + 24, y + 38, w - 48, 46);
    AS.texto.pinta(g, tr('Si pierdes esta oleada, se acaba'), P.W / 2, y + 61, { col: C.tinta, borde: false, ancla: 'c', max: w - 70 });
  }
  function pinta(g, P, E) {
    const I = E.intro;
    if (!I) return;
    const f = fuera(I), y = centro(P, I) + caida(I) - Math.round(f * f * I.alto);
    franjas(g, P, (1 - f) * (I.tipo === 'jefe' ? 1 : 0.6));
    g.globalAlpha = 1 - f;
    if (I.tipo === 'jefe') pintaJefe(g, P, I, y); else pintaElite(g, P, I, y);
    g.globalAlpha = 1;
  }
  // la penumbra de la arena mientras está el cartel (sube al caer y baja al irse); fuera de él, la de siempre
  function sombra(E, normal) {
    const I = E.intro;
    if (!I) return normal;
    const k = Math.min(1, I.t / I.cae) * (1 - fuera(I));
    return normal + (I.sombra - normal) * k;
  }
  // luces sobre el cartel, para que la penumbra no lo apague
  function luces(P, E) {
    const I = E.intro;
    if (!I || !I.golpe) return [];
    const y = centro(P, I), a = 1 - fuera(I);
    return [0.12, 0.38, 0.62, 0.88].map(k => ({ x: P.W * k, y, r: I.tipo === 'jefe' ? 230 : 180, col: null, a }));
  }
  // el foco de la entrada es para el jefe; en la de élite nadie se queda a oscuras
  const foco = E => (E.intro && E.intro.tipo === 'jefe' ? E.intro : null);
  return { empieza, avanza, pinta, sombra, luces, foco, TIPOS };
})();

;
// Fans of Asalto · ADAPTADORES · La pantalla durante la batalla: sale a luchar (la entrada del jefe y el aviso de la oleada de
// élite son el cartel grande de cartel-oleada.js), hace avanzar la batalla a la velocidad elegida, convierte cada cosa que pasa (B.eventos) en efectos y sonidos (golpes,
// críticos, la carga, muertes con su moneda y su cuenta de bajas seguidas, los que cruzan, curas, rayos, los golpes del jefe) y, al acabar, cierra la oleada: cartel con el
// resultado y las ventanas de los premios o del final de la partida. El efecto propio de cada clase (golpes, curas, habilidades y
// estelas de los proyectiles) lo pone hechizos.js.
'use strict';
AS.pantallaBatalla = (() => {
  const fx = AS.fx, C = AS.tema.C;
  const SON_ATAQUE = { cuerpo: 'espada', flecha: 'flecha', magia: 'magia', bomba: 'flecha', cura: 'cura', moneda: 'moneda' };
  const SON_HABILIDAD = { tanque: 'escudo', mago: 'magia', brujo: 'magia', asesino: 'flecha' };
  const pos = (E, x, y) => E.P.aPantalla(x, y);
  const H = AS.hechizos;
  const unidad = (E, id) => (id == null ? null : E.batalla.u.find(u => u.id === id) || null);
  // dónde va un proyectil en pantalla (el mismo punto en el que lo dibuja pinta-arena.js)
  const enVuelo = E => p => { const s = pos(E, p.x, p.y + 34); return { x: s.x, y: s.y - 52 }; };

  function lucha(E) {
    const r = E.casos.lucha();
    if (!r.ok && r.error === 'elige-carta') { AS.ventanas.leyendas.despertar(E); return; }   // antes, el legendario elige su carta de Despertar
    if (!r.ok) { AS.suena('noVale'); E.pistaFija = { txt: tr('Pon un héroe en el campo'), t: 2 }; return; }
    const ol = E.casos.partida.proxima;
    Object.assign(E, { batalla: r.valor, tFin: 0, cerrando: false, oroBatalla: 0, arrastre: null, intro: null, combo: 0, tCombo: 0 });
    E.celdasOro.clear(); E.casi.clear();
    if (ol.tipo === 'normal') AS.suena('lucha');   // la de élite y la del jefe traen su cartel grande (el aviso 'oleada', cartel-oleada.js)
  }

  /* ---------- lo que pasa en la batalla, hecho efecto ---------- */
  const EVENTO = {
    golpe(E, e) {
      const s = pos(E, e.x, e.y), alto = e.jefe ? 150 : 80;
      E.destellos.set(e.id, 0.2);
      fx.numero(s.x, s.y - alto, e.d, e.crit ? '#ffd23a' : e.lado === 'heroe' ? '#ff8a7a' : '#ffffff', e.crit ? 48 : 32);
      fx.chispas(s.x, s.y - alto / 2, e.crit ? 12 : 5, e.crit ? '#ffd23a' : '#fff3d6', e.crit ? 200 : 110, e.crit);
      if (e.crit) { fx.sacude(5); AS.suena('critico'); fx.luz(s.x, s.y - 40, 110, [255, 220, 120], 0.25); fx.onda(s.x, s.y - alto / 2, 44, '#ffd23a'); }
      else if (e.lado === 'enemigo') fx.luz(s.x, s.y - 40, 60, [255, 240, 200], 0.12);
      H.golpe(fx, { x: s.x, y: s.y - alto / 2 }, e, unidad(E, e.de), unidad(E, e.id));
    },
    ataque(E, e) {
      AS.suena(SON_ATAQUE[e.tipo] || 'espada');
      if (e.radio) { const s = pos(E, e.x, e.y); fx.onda(s.x, s.y - 20, e.radio, '#fff3d6'); }
    },
    muere(E, e) {
      const s = pos(E, e.x, e.y);
      fx.chispas(s.x, s.y - 40, e.jefe ? 60 : 20, e.lado === 'heroe' ? '#8fd0f8' : '#ffd23a', e.jefe ? 320 : 200, true);
      AS.suena('muere');
      if (e.lado === 'enemigo' && !e.jefe) baja(E, s);
      if (e.lado === 'enemigo') fx.monedas(s.x, s.y - 40, e.jefe ? 14 : e.elite ? 5 : 1, E.destinoOro.x, E.destinoOro.y, () => { if (E.batalla) E.oroBatalla += ASALTO.partida.oroPorMuerte; AS.suena('moneda'); });
      if (e.jefe) { fx.fogonazo(0.9, '#fff3d6'); fx.sacude(18); fx.frena(0.9); fx.luz(s.x, s.y - 80, 320, [255, 230, 150], 1.2); AS.suena('gordo'); for (let i = 0; i < 6; i++) fx.brasas(s.x, s.y - 60, 10, '#ffd23a', 70); }
      else if (e.elite) { fx.sacude(8); fx.luz(s.x, s.y - 50, 180, [255, 210, 120], 0.5); }
    },
    cruza(E, e) {
      const s = pos(E, e.x, e.y);
      fx.fogonazo(0.45, '#d8402f'); fx.sacude(9); AS.suena('cruza');
      fx.numero(40, s.y - 60, tr('-1 vida'), '#ff7a6a', 48);
      E.vidasRojo = 1.2;
    },
    cura(E, e) { const s = pos(E, e.x, e.y); fx.numero(s.x, s.y - 90, '+' + e.c, '#8fe07a'); fx.brasas(s.x, s.y - 30, 4, '#8fe07a', 16); H.cura(fx, { x: s.x, y: s.y - 40 }, unidad(E, e.de)); },
    esquiva(E, e) { const s = pos(E, e.x, e.y); fx.numero(s.x, s.y - 90, tr('ESQUIVA'), '#8fd0f8'); },
    bloqueo(E, e) { const s = pos(E, e.x, e.y); fx.numero(s.x, s.y - 90, tr('ESCUDO'), '#8fd0f8'); },
    onda(E, e) { const s = pos(E, e.x, e.y); fx.onda(s.x, s.y - 10, e.radio * 1.2, '#ffb04a'); fx.chispas(s.x, s.y - 20, 12, '#ff8a2a', 190, true); fx.luz(s.x, s.y - 20, 150, [255, 170, 70], 0.3); fx.sacude(3); AS.suena('bomba'); },
    rayo(E, e) { const a = pos(E, e.x1, e.y1 + 40), b = pos(E, e.x2, e.y2 + 30); H.rayo(fx, { x: a.x, y: a.y - 60 }, { x: b.x, y: b.y - 50 }); AS.suena('magia'); },
    // los objetos: la Bomba de confeti, el atontado del Martillo de forja y el «salvado» del Contrato y del Amuleto
    confeti(E, e) { const s = pos(E, e.x, e.y); H.confeti(fx, { x: s.x, y: s.y - 30 }, e.radio * 1.2); AS.suena('bomba'); },
    atonta(E, e) { const s = pos(E, e.x, e.y); H.atonta(fx, { x: s.x, y: s.y - 78 }, ASALTO.efectosObjetos.atonta); },
    salva(E, e) { const s = pos(E, e.x, e.y); H.salva(fx, { x: s.x, y: s.y - 40 }); fx.fogonazo(0.25, '#ffe9a0'); AS.suena('premio', 1); },
    habilidad(E, e) {
      if (SON_HABILIDAD[e.clase]) AS.suena(SON_HABILIDAD[e.clase]);
      const puntos = E.batalla.u.filter(u => e.ids.includes(u.id)).map(u => { const s = pos(E, u.x, u.y); return { x: s.x, y: s.y - 40 }; });
      H.habilidad(fx, e.clase, puntos);
    },
    // la carga: el grito, el suelo que tiembla y el polvo que levantan
    carga(E) {
      AS.suena('carga'); fx.sacude(6); fx.fogonazo(0.15, '#fff3d6');
      AS.pantalla.cartel(tr('¡A LA CARGA!'), '', C.rojo, 0.7);
      for (const u of E.batalla.u) if (u.lado === 'heroe' && !u.muerta) { const s = pos(E, u.x, u.y); fx.brasas(s.x, s.y - 8, 6, '#fff3d6', 16); fx.onda(s.x, s.y - 4, 40, '#fff3d6'); }
    },
    tanda(E) { AS.pantalla.cartel(tr('¡REFUERZOS!'), '', C.sangre, 0.9); AS.suena('aviso'); },
    aviso() { AS.suena('aviso'); },
    oleada(E, e) { AS.cartelOleada.empieza(E, e); },
    cae(E, e) {
      fx.sacude(11); fx.fogonazo(0.25, '#ffb04a'); AS.suena('cae');
      if (e.forma === 'franja') { const s = pos(E, 270, e.y); for (let i = 0; i < 9; i++) fx.chispas(E.P.W * (i + 0.5) / 9, s.y - 20, 6, '#ff8a2a', 200, true); }
      else if (e.tipo !== 'invoca') { const s = pos(E, e.x, e.y); fx.onda(s.x, s.y - 10, (e.radio || 40) * 1.2, '#ff5a3a'); fx.chispas(s.x, s.y - 20, 22, '#ff8a2a', 240, true); fx.luz(s.x, s.y - 30, 220, [255, 120, 60], 0.4); }
      else { const s = pos(E, e.x, e.y); fx.columna(s.x, s.y, [255, 90, 70], 180); }
    },
    furia(E) { AS.pantalla.cartel(tr('¡FURIA!'), tr('El jefe pega más rápido'), C.rojo, 1.4); fx.sacude(10); fx.fogonazo(0.4, '#d8402f'); AS.suena('furia'); },
    fin(E, e) { if (e.fin === 'victoria') { AS.suena('premio', 2); fx.fogonazo(0.45, '#fff3d6'); fx.frena(0.45); fx.sacude(8); } else AS.suena('cruza'); },
  };
  // un enemigo cae: su golpe en pantalla y, si caen seguidos, la cuenta (x2, x3…), cada vez más aguda
  function baja(E, s) {
    E.combo = (E.tCombo > 0 ? E.combo : 0) + 1; E.tCombo = 1.5;
    fx.sacude(3 + Math.min(E.combo, 5)); fx.onda(s.x, s.y - 30, 50, '#ffd23a'); fx.luz(s.x, s.y - 40, 120, [255, 215, 90], 0.25);
    if (E.combo >= 2) { fx.numero(s.x, s.y - 130, 'x' + E.combo, '#ffd23a', E.combo >= 5 ? 64 : 48); AS.suena('combo', E.combo); }
  }
  function eventos(E) {
    for (const e of E.batalla.eventos.splice(0)) if (!AS.leyendasBatalla.trata(E, e) && EVENTO[e.e]) EVENTO[e.e](E, e);   // los de los legendarios, en leyendas-batalla.js
  }

  /* ---------- cerrar la oleada ---------- */
  function cierra(E) {
    const r = E.casos.terminaOleada();
    E.batalla = null; E.cerrando = false; E.oroBatalla = 0; E.intro = null;
    if (!r.ok) return;
    const v = r.valor, p = E.casos.partida;
    if (v.perdidas) E.vidasRojo = 1.6;
    if (v.final === 'derrota') { AS.suena.sintonia('lose'); AS.ventanas.fin(E); return; }
    if (v.gano) {
      AS.pantalla.cartel(v.tipo === 'jefe' ? tr('¡JEFE DERROTADO!') : tr('¡OLEADA SUPERADA!'), v.perdidas ? tr('-{n} vidas', { n: v.perdidas }) : '', v.tipo === 'jefe' ? C.oro2 : C.verde, 1.4);
      fx.monedas(E.P.W / 2, E.P.arena.y + E.P.arena.h / 2, 8, E.destinoOro.x, E.destinoOro.y, () => AS.suena('moneda'));
    } else { AS.pantalla.cartel(tr('OLEADA PERDIDA'), tr('-1 vida · Refuerza y repítela'), C.sangre, 2.2); setTimeout(() => AS.ventanas.perdida(E), 1500); }
    if (v.tipo === 'jefe') AS.suena.musica(ASALTO.zonas[p.zona].musica);
    setTimeout(() => AS.ventanas.premios(E, () => { if (p.final) { AS.suena.sintonia(p.final === 'victoria' ? 'win' : 'lose'); AS.ventanas.fin(E); } }), v.premios.length || p.final ? 1400 : 0);
  }
  function avanza(E, dt) {
    if (AS.ventanas.abierta()) return;
    AS.cartelOleada.avanza(E, dt);
    const B = E.batalla, paso = dt * fx.velocidad();
    for (let i = 0; i < E.vel; i++) { E.casos.tic(paso); eventos(E); }
    H.estelas(fx, B.proy, enVuelo(E));
    if (B.fin && !E.cerrando) { E.tFin += dt; if (E.tFin > 1.0) { E.cerrando = true; cierra(E); } }
  }
  return { lucha, avanza };
})();

;
// Fans of Asalto · ADAPTADORES · La pantalla de la partida mientras se prepara la oleada: lleva el estado de lo que se ve (E), recoge los
// toques (tocar un botón, arrastrar un héroe a un hueco o sobre otro para cambiarle el sitio, y el modo UNIR: se pulsa el botón, se
// eligen dos héroes y una ventana dice qué gana el que se queda antes de confirmar), llama a los casos de uso y anima el Altar: el
// giro de las columnas, las líneas que se encienden una a una, los héroes que llegan en su columna de luz y los premios. En cada
// fotograma pinta todo en el lienzo pequeño y pasa las luces a la capa de luces. La batalla la lleva pantalla-batalla.js; la mano de
// la primera partida guiada, guia.js (que dice qué se puede tocar en cada paso); los consejos de la primera vez, consejos.js; las misiones, pinta-misiones.js.
'use strict';
AS.pantalla = (() => {
  const L = AS.lienzo.L, fx = AS.fx, C = AS.tema.C;
  const E = { casos: null, activa: false, t: 0, P: null, plano: '', zonas: [], oroVisto: 0, vidasRojo: 0, destinoOro: { x: 0, y: 0 }, giro: null, ocultos: new Set(), apariciones: new Map(),
    celdasOro: new Set(), arrastre: null, toque: null, batalla: null, vel: 1, destellos: new Map(), ascensos: new Map(), cartel: null, pista: '', intro: null, tFin: 0, cerrando: false,
    casi: new Set(), cumplidas: [], misionHecha: null, combo: 0, tCombo: 0, unir: null };   // unir: null, o { queda: el sitio del héroe que se queda } con el modo UNIR encendido
  E.zona = (r, que, dato) => { E.zonas.push({ x: r.x, y: r.y, w: r.w, h: r.h, que, dato }); };
  // ¿está hundido el botón de esta zona? Mientras el dedo lo aprieta y un momento después de soltarlo (para que se vea en un toque rápido)
  E.pulsado = que => (!!E.toque && E.toque.que === que) || (!!E.soltado && E.soltado.que === que);
  // cómo se pinta el botón de esa zona: apagado (true), apretado ('apretado') o normal (false); ver AS.tema.boton
  E.hunde = (que, apagado) => (apagado ? true : E.pulsado(que) ? 'apretado' : false);
  const p = () => E.casos.partida;
  const COLOR = { tanque: [90, 160, 255], luchador: [255, 130, 80], asesino: [80, 230, 220], tirador: [140, 240, 110], mago: [255, 200, 90], sanador: [255, 150, 200], brujo: [255, 100, 150], comodin: [255, 240, 200] };
  const ERRORES = { 'sin-oro': 'No te llega el oro', 'sin-sitio': 'Sin sitio: une a dos héroes', 'faltan-heroes': 'Hacen falta dos héroes', 'sin-empujones': 'No te quedan empujones', 'sin-estallido': 'Ya has usado el Estallido de esta oleada', 'sin-repetidas': 'No hay runas repetidas que romper', 'sin-tirada': 'Invoca primero', 'sin-piedra': 'No tienes esa piedra', 'elige-clase': 'Elige antes la clase', 'sin-heroes': 'Pon un héroe en el campo',
    'hueco-cerrado': 'Ese hueco se abre con mejoras', 'banquillo-lleno': 'El banquillo está lleno' };

  function cartel(txt, sub, col, vida) { E.cartel = { txt, sub: sub || '', col: col || C.oro2, t: 0, vida: vida || 1.5 }; }
  function noVale(error) { AS.suena('noVale'); if (ERRORES[error]) E.pistaFija = { txt: tr(ERRORES[error]), t: 2 }; }
  // el punto de la pantalla de un sitio del equipo (los pies en el campo, el centro de su casilla en el banquillo)
  function puntoDe(sitio) {
    if (sitio.donde === 'campo') return E.P.hueco(sitio.i);
    const b = E.P.banquillo[Math.min(2, sitio.i)];
    return { x: b.x + b.w / 2, y: b.y + b.h - 6 };
  }

  /* ---------- el Altar: invocar, empujar y su animación ---------- */
  function lanzaGiro(tipo, res) {
    E.celdasOro.clear(); E.casi.clear();
    for (const l of res.llegados) if (!l.fundido) E.ocultos.add(l.heroe.id);
    if (res.dorado && !res.dorado.fundido) E.ocultos.add(res.dorado.heroe.id);
    if (res.gemela && !res.gemela.fundido) E.ocultos.add(res.gemela.heroe.id);
    E.giro = { tipo, t: 0, res, para: tipo === 'tira' ? [0.45, 0.7, 0.95] : [0, 0, 0], parada: [false, false, false], hechas: 0, t0: tipo === 'tira' ? 1.1 : 0.18 };
    AS.suena(tipo === 'tira' ? 'gira' : 'empuja');
    if (tipo === 'empuja') fx.sacude(3);
  }
  function invoca() {
    if (E.giro) { E.giro.t = 99; return; }   // tocar otra vez salta la animación
    const r = E.casos.invoca();
    if (!r.ok) { noVale(r.error); return; }
    lanzaGiro('tira', r.valor);
  }
  // la tirada de una piedra de destino (la i de la bolsa): gira como una invocación, pero gratis. eleccion: { clase } (Piedra de la clase)
  function tiraPiedra(i, eleccion) {
    if (E.giro || !AS.guia.libre()) return;
    const r = E.casos.tiraPiedra(i, eleccion);
    if (!r.ok) { noVale(r.error); return; }
    E.unir = null;
    lanzaGiro('tira', r.valor);
  }
  function empuja(d) {
    if (E.giro) return;
    const r = E.casos.empuja(d.col, d.dir);
    if (!r.ok) { noVale(r.error); return; }
    lanzaGiro('empuja', r.valor);
  }
  // el Estallido: revientan las runas de la clase que más se repite y caen nuevas, como un empujón de todas las columnas a la vez
  function estalla() {
    if (E.giro || !AS.guia.libre()) return;
    const r = E.casos.estalla();
    if (!r.ok) { noVale(r.error); return; }
    for (const [c, f] of r.valor.rotas) { const l = E.P.losa(c, f), x = l.x + l.w / 2, y = l.y + l.h / 2; fx.chispas(x, y, 12, '#f08a2a', 190, true); fx.onda(x, y, 56, '#ffd23a'); }
    cartel(tr('¡ESTALLIDO!'), tr(ASALTO.clases[r.valor.clase].nombre), C.naranja, 1.1);
    fx.fogonazo(0.3, '#ffb060'); fx.sacude(8); AS.suena('premio', 2);
    lanzaGiro('empuja', r.valor);
  }
  // un héroe llega: su columna de luz donde le toca
  function revela(ll) {
    if (!ll) return;
    E.ocultos.delete(ll.heroe.id);
    const s = puntoDe(ll.sitio), col = ll.heroe.dorado ? [255, 215, 90] : COLOR[ll.clase] || COLOR.comodin;
    fx.columna(s.x, s.y, col); fx.brasas(s.x, s.y - 30, 14, '#ffe9a0', 30); fx.onda(s.x, s.y - 6, 60, '#fff3d6');
    AS.suena('invoca');
    if (ll.fundido) fx.numero(s.x, s.y - 120, '+' + ll.heroe.nivel, '#ffd23a', 48);
    else E.apariciones.set(ll.heroe.id, 0);
  }
  function revelaLinea(G, i) {
    const l = G.res.lineas[i];
    for (const [c, f] of l.celdas) {
      const r = E.P.losa(c, f), x = r.x + r.w / 2, y = r.y + r.h / 2;
      E.celdasOro.add(c + ',' + f);
      fx.chispas(x, y, 9, '#ffd23a', 150, true); fx.luz(x, y, 130, [255, 215, 90], 0.6);
    }
    AS.suena('linea', i);
    revela(G.res.llegados[i]);
  }
  function premioGordo(res) {
    revela(res.dorado);
    cartel(tr('¡PREMIO GORDO!'), tr('¡Un Animal Dorado!'), C.oro2, 2.6);
    fx.fogonazo(0.8, '#ffe9a0'); fx.sacude(12); AS.suena('gordo');
    for (let i = 0; i < 10; i++) fx.brasas(E.P.W * (0.1 + i * 0.09), E.P.arena.y + E.P.arena.h - 10, 8, '#ffd23a', 20);
  }
  const NOMBRE_LINEAS = ['', '', '¡DOBLE!', '¡TRIPLE!', '¡CUÁDRUPLE!', '¡LLUVIA DE LÍNEAS!'];
  function remata(G) {
    const res = G.res, n = res.lineas.length, a = E.P.altar;
    const oro = res.oroExtra + res.oroRacha + (res.premio ? res.premio.oro : 0);
    revela(res.gemela);   // la Piedra gemela: el segundo llega a la vez que el último de las líneas
    if (res.dorado) premioGordo(res);
    else if (n >= 2) { cartel(tr(NOMBRE_LINEAS[Math.min(n, 5)]), tr('+{n} de oro', { n: oro }), C.oro2); AS.suena('premio', n); fx.sacude(4 + n); }
    else if (res.piedra) cartel(AS.pinta.piedras.nombre(res.piedra), AS.pinta.piedras.que(res.piedra) || (res.llegados.some(l => l.heroe.rareza > 0) ? tr('¡Llega con más rareza!') : ''), C.celeste, 1.6);
    else if (res.repite) cartel(tr('¡OTRA GRATIS!'), '', C.verde, 1.1);
    else if (n && res.racha >= 2) rachaSube(res, oro);
    else if (n) fx.sacude(3);
    if (oro) fx.monedas(a.x + a.w / 2, a.y + a.h / 2, 4 + oro, E.destinoOro.x, E.destinoOro.y, () => AS.suena('moneda'));
    if (!n && G.tipo === 'tira') casiLinea(a);
  }
  // otra invocación seguida con línea: la racha sube y paga
  function rachaSube(res, oro) {
    cartel(tr('¡RACHA x{n}!', { n: res.racha }), oro ? tr('+{n} de oro', { n: oro }) : '', C.oro2, 1.1);
    AS.suena('racha', res.racha); fx.sacude(3 + Math.min(res.racha, 5));
    for (let i = 0; i < 3; i++) fx.brasas(E.P.invocar.x + E.P.invocar.w * (0.25 + i * 0.25), E.P.invocar.y + 10, 5, '#ffd23a', 16);
  }
  // una invocación sin línea: se marca la que se ha quedado a una runa y, si un empujón la completa, se dice
  function casiLinea(a) {
    const q = p(), casi = AS.altar.casi(q.altar)[0];
    fx.chispas(a.x + a.w / 2, a.y + a.h / 2, 5, '#b9a77c', 60);
    if (!casi) return;
    for (const [c, f] of casi.celdas) E.casi.add(c + ',' + f);
    if (q.empujones > 0 && AS.altar.empujonConLinea(q.altar)) { cartel(tr('¡CASI!'), tr('Un empujón la completa'), C.naranja, 1.3); AS.suena('casi'); }
  }
  function avanzaGiro(dt) {
    const G = E.giro, n = G.res.lineas.length;
    G.t += dt;
    for (let c = 0; c < 3 && G.tipo === 'tira'; c++) if (!G.parada[c] && G.t >= G.para[c]) { G.parada[c] = true; AS.suena('para', c); fx.sacude(2); }
    if (G.tipo === 'tira' && G.t < G.para[2]) AS.suena('gira');
    while (G.hechas < n && G.t >= G.t0 + G.hechas * 0.36) revelaLinea(G, G.hechas++);
    if (G.t >= G.t0 + n * 0.36 + (n ? 0.2 : 0.05)) { E.giro = null; remata(G); }
  }

  /* ---------- el equipo: tocar y arrastrar ---------- */
  function absorbe(desde, hasta) {
    const r = E.casos.absorbe(desde, hasta);
    if (!r.ok) { noVale(r.error); return; }
    const a = puntoDe(desde), s = puntoDe(hasta);
    for (let i = 0; i < 8; i++) fx.brasas(a.x + (s.x - a.x) * i / 8, a.y - 40 + (s.y - a.y) * i / 8, 2, '#ffe9a0', 8);
    fx.columna(s.x, s.y, [255, 230, 140], 160); fx.onda(s.x, s.y - 40, 70, '#ffd23a');
    fx.numero(s.x, s.y - 124, tr('NIVEL {n}', { n: r.valor.nivel }), '#ffd23a', 48);
    AS.suena('absorbe');
  }
  function cambia(a, b) {
    const r = E.casos.cambia(a, b);
    if (!r.ok) { noVale(r.error); return; }
    AS.suena('clic'); AS.consejos.hecho(E, 'mover');
  }
  // el botón UNIR enciende y apaga el modo de unir (se queda encendido después de cada unión hasta que se vuelve a pulsar)
  function modoUnir() {
    const q = p();
    if (E.giro || q.fase !== 'preparar') return;
    if (E.unir) { E.unir = null; AS.suena('clic'); return; }
    if (AS.equipo.todos(q.equipo).length < 2) { noVale('faltan-heroes'); return; }
    E.unir = { queda: null }; AS.suena('clic');
  }
  // pide confirmar: el de `hasta` se queda y crece, el de `desde` se une a él. Hasta que no se confirma, no cambia nada
  function pideUnion(desde, hasta) {
    const r = E.casos.vistaUnion(desde, hasta);
    if (!r.ok) { noVale(r.error); return; }
    AS.suena('clic');
    AS.ventanas.union(E, r.valor, { si: () => { absorbe(desde, hasta); sigueUniendo(); }, alReves: () => pideUnion(hasta, desde), no: () => { if (E.unir) E.unir.queda = null; } });
  }
  // tras una unión el modo UNIR sigue encendido, para unir todos los que se quiera seguidos; se apaga solo si ya no quedan dos héroes
  function sigueUniendo() { E.unir = AS.equipo.todos(p().equipo).length >= 2 ? { queda: null } : null; }
  // con el modo encendido: el primer héroe que se toca es el que se queda; el segundo, el que se une a él
  function eligeUnir(sitio) {
    const U = E.unir;
    if (!U.queda || mismoSitio(U.queda, sitio)) { U.queda = U.queda ? null : sitio; AS.suena('clic'); return; }
    pideUnion(sitio, U.queda);
  }
  function mueve(desde, hasta) {
    const r = E.casos.mueve(desde, hasta);
    if (!r.ok) { noVale(r.error); return; }
    AS.suena('clic'); AS.consejos.hecho(E, 'mover');
  }
  const mismoSitio = (a, b) => a && b && a.donde === b.donde && a.i === b.i;
  function zonaEn(pt, salta) {
    for (let i = E.zonas.length - 1; i >= 0; i--) {
      const z = E.zonas[i];
      if (pt.x >= z.x && pt.x <= z.x + z.w && pt.y >= z.y && pt.y <= z.y + z.h && !(salta && z.que === 'heroe' && mismoSitio(z.dato, salta))) return z;
    }
    return null;
  }
  function suelta(A, pt) {
    const z = zonaEn(pt, A.desde);
    if (!z) return;
    if (z.que === 'heroe') { if (E.unir) pideUnion(A.desde, z.dato); else if (AS.guia.libre()) cambia(A.desde, z.dato); }   // sin el modo UNIR, solo se cambian el sitio
    else if (z.que === 'hueco' && AS.guia.libre()) mueve(A.desde, z.dato);
  }
  const ACCIONES = {
    invoca, empuja, estalla, unir: modoUnir,
    lucha: () => { if (!E.giro) { E.unir = null; AS.pantallaBatalla.lucha(E); } },
    velocidad: () => { E.vel = E.vel % 3 + 1; AS.suena('clic'); },
    deshace: () => { if (AS.guia.libre() && E.casos.deshace().ok) AS.suena('clic'); },
    misiones: () => { AS.suena('clic'); AS.ventanas.misiones(E); },
    cifras: () => { if (!E.giro) { AS.suena('clic'); AS.ventanas.cifras(E); } },
    piedras: () => { if (!E.giro) { AS.suena('clic'); AS.ventanas.piedras(E); } },
    suerte: () => { if (!E.giro) { AS.suena('clic'); AS.ventanas.suerte(E); } },
    tienda: () => { if (p().fase === 'preparar' && !E.giro) { AS.suena('clic'); AS.ventanas.tienda(E); } },
    reliquias: () => { if (p().fase === 'preparar' && !E.giro) { AS.suena('clic'); AS.ventanas.reliquias(E); } },
    'salta-guia': () => AS.guia.salta(E),
    'vale-consejo': () => AS.consejos.vale(E),
    pausa: () => { AS.suena('clic'); AS.ventanas.pausa(E); },
    clase: k => { AS.suena('clic'); AS.ventanas.clase(E, k); },
    'ayuda-empujon': () => { E.pistaFija = { txt: tr('Toca una runa que asoma: mueve su columna'), t: 3 }; },
    candado: () => { noVale('hueco-cerrado'); },
  };
  function alBajar(ev) {
    if (!E.activa || AS.ventanas.abierta()) return;
    const pt = AS.lienzo.punto(ev), z = zonaEn(pt), libre = p().fase === 'preparar' && !E.giro && !E.batalla;
    if (z && z.que === 'heroe' && libre && AS.guia.permite(E, 'heroe', z.dato)) { const h = AS.equipo.leer(p().equipo, z.dato); if (h) { E.arrastre = { desde: z.dato, h, x: pt.x, y: pt.y, x0: pt.x, y0: pt.y, movido: false }; return; } }
    E.toque = z;
  }
  function alMover(ev) {
    const A = E.arrastre;
    if (!A) return;
    const pt = AS.lienzo.punto(ev);
    A.x = pt.x; A.y = pt.y;
    if (Math.hypot(pt.x - A.x0, pt.y - A.y0) > 12) A.movido = true;
  }
  function alSubir(ev) {
    if (!E.activa) return;
    const pt = AS.lienzo.punto(ev), A = E.arrastre, t = E.toque;
    E.arrastre = null; E.toque = null;
    if (t) E.soltado = { que: t.que, t: 0.12 };
    if (A) { if (A.movido) suelta(A, pt); else if (E.unir) eligeUnir(A.desde); else if (AS.guia.libre()) { AS.suena('clic'); AS.ventanas.heroe(E, A.desde); } return; }
    const z = zonaEn(pt);
    if (!(t && z && z.que === t.que && ACCIONES[z.que] && AS.guia.permite(E, z.que, z.dato))) return;
    AS.consejos.hecho(E, z.que);   // si el consejo de ahora enseñaba esto, ya está aprendido
    ACCIONES[z.que](z.dato);
  }

  /* ---------- la pista del pie ---------- */
  const hayLineaConEmpujon = q => !!q.altar && q.altarVivo && q.empujones > 0 && !!AS.altar.empujonConLinea(q.altar);
  function pista(q) {
    if (E.pistaFija) return E.pistaFija.txt;
    if (AS.guia.activa) return AS.guia.pie();   // en la partida guiada habla el pergamino de la mano
    if (E.batalla) return q.proxima.tipo === 'normal' ? tr('Que no crucen la empalizada') : tr('Si pierdes esta, se acaba la partida');
    if (E.unir) return E.unir.queda ? tr('Ahora toca al que se une a él') : tr('Toca al héroe que se queda y crece');
    if (q.despertar.oferta) return tr('Toca a tu legendario: elige su carta');
    if (AS.equipo.todos(q.equipo).some(x => AS.heroe.puedeAscender(ASALTO, x.h))) return tr('Toca al héroe de la flecha: asciende');
    if (q.equipo.banquillo.length) return tr('Pulsa UNIR y junta a dos héroes');
    if (hayLineaConEmpujon(q)) return tr('Toca la runa dorada: ¡hace línea!');
    if (q.oro < q.coste) return q.estallidos > 0 && q.altarVivo ? tr('Aún te queda el ESTALLIDO') : tr('Sin oro. Pulsa ¡A LUCHAR!');
    return q.cuenta.lineas ? tr('Invoca, ordena tu equipo y a luchar') : tr('Pulsa INVOCAR y busca tres en línea');
  }

  /* ---------- el fotograma ---------- */
  function relojes(dt) {
    for (const [k, v] of E.apariciones) { if (v + dt > 0.3) E.apariciones.delete(k); else E.apariciones.set(k, v + dt); }
    for (const [k, v] of E.destellos) { if (v - dt <= 0) E.destellos.delete(k); else E.destellos.set(k, v - dt); }
    for (const [k, v] of E.ascensos) { if (v - dt <= 0) E.ascensos.delete(k); else E.ascensos.set(k, v - dt); }
    const oro = p().oro + (E.oroBatalla || 0);
    E.oroVisto += (oro - E.oroVisto) * Math.min(1, dt * 10);
    if (Math.abs(oro - E.oroVisto) < 0.5) E.oroVisto = oro;
    E.vidasRojo = Math.max(0, E.vidasRojo - dt); E.tCombo = Math.max(0, E.tCombo - dt);
    if (E.cartel && (E.cartel.t += dt) > E.cartel.vida) E.cartel = null;
    if (E.pistaFija && (E.pistaFija.t -= dt) <= 0) E.pistaFija = null;
    if (E.soltado && (E.soltado.t -= dt) <= 0) E.soltado = null;
  }
  function pintaArrastre(g) {
    const A = E.arrastre;
    if (!A || !A.movido) return;
    AS.dibujos.muneco(g, { tipo: A.h.tipo, aspecto: AS.aspecto.deHeroe(ASALTO, A.h), anim: 'andar', tAnim: E.t, lado: 'heroe', dorado: A.h.dorado, alfa: 0.9 }, A.x, A.y + 40);
    const z = zonaEn(A, A.desde), txt = z && z.que === 'heroe' ? (E.unir ? tr('UNIR') : tr('CAMBIAR')) : z && z.que === 'hueco' ? tr('MOVER') : '';
    if (txt) AS.texto.pinta(g, txt, A.x, A.y - 90, { col: z.que === 'heroe' ? C.oro : '#b8ff7a', ancla: 'c' });
  }
  // con el modo UNIR encendido: unas esquinas de oro en cada héroe que se puede elegir y un marco que late en el que se queda
  function pintaUnir(g) {
    if (!E.unir || E.batalla) return;
    for (const z of E.zonas) {
      if (z.que !== 'heroe') continue;
      if (mismoSitio(z.dato, E.unir.queda)) { AS.franja.marco(g, z, E.t); AS.texto.pinta(g, tr('SE QUEDA'), z.x + z.w / 2, z.y - 12, { col: C.oro, ancla: 'c' }); continue; }
      const n = 18, e = 4;
      for (const [x, y, sx, sy] of [[z.x, z.y, 1, 1], [z.x + z.w, z.y, -1, 1], [z.x, z.y + z.h, 1, -1], [z.x + z.w, z.y + z.h, -1, -1]]) {
        g.fillStyle = C.oro; g.fillRect(Math.min(x, x + sx * n), Math.min(y, y + sy * e), n, e); g.fillRect(Math.min(x, x + sx * e), Math.min(y, y + sy * n), e, n);
      }
    }
  }
  function pintaCartel(g, P) {
    const c = E.cartel;
    if (!c || E.intro) return;   // con el cartel grande de la oleada en pantalla, los pequeños (¡A LA CARGA!) no se pintan encima
    const k = Math.min(1, c.t / 0.15), w = Math.min(P.W - 20, Math.max(AS.texto.ancho(c.txt, 64), AS.texto.ancho(c.sub, 32)) + 80), y = P.arena.y + Math.round(P.arena.h * 0.42) - Math.round((1 - k) * 30);
    const oro = c.col === C.oro2;   // los carteles de premio: cinta granate con letras de oro
    g.globalAlpha = c.t > c.vida - 0.25 ? Math.max(0, (c.vida - c.t) / 0.25) : k;
    AS.tema.cinta(g, P.W / 2 - w / 2, y - 40, w, 86, oro ? C.sangre : c.col);
    AS.texto.pinta(g, c.txt, P.W / 2, y, { t: 64, col: oro ? C.oro : C.crema, ancla: 'c', max: w - 60 });
    if (c.sub) { AS.tema.pergamino(g, P.W / 2 - w / 2 + 30, y + 44, w - 60, 44); AS.texto.pinta(g, c.sub, P.W / 2, y + 66, { col: C.tinta, borde: false, ancla: 'c', max: w - 80 }); }
    g.globalAlpha = 1;
  }
  // la luz que lleva encima cada uno en la batalla; mientras está el cartel del jefe, todo el foco es para él
  function luzDe(P, u, I) {
    const s = P.aPantalla(u.x, u.y);
    if (u.jefe) return { x: s.x, y: s.y - 80, r: I ? 250 : 200, col: I || u.enFuria ? [255, 70, 50] : null, a: I ? 1 : 0.55 };
    return { x: s.x, y: s.y - 40, r: 90, col: u.dorado ? [255, 215, 90] : null, a: (u.lado === 'heroe' ? 0.75 : 0.5) * (I ? 0.3 : 1) };
  }
  function luces(P, q) {
    const A = P.arena, a = P.altar, lista = AS.mazmorra.luces(ASALTO.zonas[q.zona].tema, A.x, A.y, A.w, A.h, E.t), I = AS.cartelOleada.foco(E);
    if (!E.batalla) for (const { h, i } of AS.equipo.enCampo(q.equipo)) { const s = P.hueco(i); lista.push({ x: s.x, y: s.y - 40, r: h.dorado ? 130 : 96, col: h.dorado ? [255, 215, 90] : null, a: 0.75 }); }
    else for (const u of E.batalla.u) if (!u.muerta) lista.push(luzDe(P, u, I));
    lista.push(...AS.cartelOleada.luces(P, E));   // el cartel de la oleada, a plena luz
    lista.push({ x: a.x + a.w / 2, y: a.y + a.h / 2, r: 240, col: [255, 170, 80], a: 0.16 + Math.sin(E.t * 2) * 0.03 });
    return lista.concat(fx.luces());
  }
  function fotograma(dt) {
    if (!E.activa || !p()) return;
    const q = p(), clave = L.W + 'x' + L.H;
    if (E.plano !== clave) { E.plano = clave; E.P = AS.plano(L.W, L.H); }
    E.t += dt; E.zonas.length = 0;
    if (E.giro) avanzaGiro(dt);
    if (E.batalla) AS.pantallaBatalla.avanza(E, dt);
    if (!E.giro) for (const a of E.casos.avisos()) if (!AS.ventanas.leyendas.avisa(E, a)) AS.pinta.misiones.avisa(E, a);   // legendarios y seres; misiones recién cumplidas, con el Altar ya parado
    AS.guia.avanza(E, dt);
    relojes(dt); fx.avanza(dt);
    E.pista = pista(q);
    const g = L.b, P = E.P, tb = fx.temblor();
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    g.fillStyle = C.noche; g.fillRect(0, 0, P.W, P.H);
    g.translate(tb.x, tb.y);
    AS.pinta.arena(g, P, q, E); AS.pinta.marcador(g, P, q, E); AS.pinta.altar(g, P, q, E); AS.pinta.misiones(g, P, q, E, dt);
    pintaUnir(g); AS.guia.pinta(g, P, E); AS.consejos.pinta(g, P, E, dt); pintaArrastre(g); fx.pinta(g);
    AS.cartelOleada.pinta(g, P, E);
    pintaCartel(g, P);
    g.setTransform(1, 0, 0, 1, 0, 0);
    fx.pintaFogonazo(g, P.W, P.H);
    const jefe = E.batalla && E.batalla.jefe && !E.batalla.jefe.muerta;
    AS.lienzo.presenta(luces(P, q), { y0: P.arena.y, y1: P.arena.y + P.arena.h, a: AS.cartelOleada.sombra(E, jefe ? 0.62 : 0.5) });
  }
  function empieza(casos) {
    Object.assign(E, { casos, activa: true, giro: null, arrastre: null, toque: null, batalla: null, cartel: null, intro: null, cerrando: false, unir: null, oroBatalla: 0, pistaFija: null, oroVisto: casos.partida.oro, misionHecha: null, combo: 0, tCombo: 0 });
    E.ocultos.clear(); E.apariciones.clear(); E.celdasOro.clear(); E.destellos.clear(); E.ascensos.clear(); E.casi.clear(); E.cumplidas.length = 0; fx.limpia();
    AS.guia.empieza(E);
    AS.suena.musica(ASALTO.zonas[casos.partida.zona].musica);
    if (casos.partida.fase === 'premio') AS.ventanas.premios(E);   // se cerró con premios por cobrar (tarea #314): vuelven a la vista, y al cobrarlos se sigue
    else if (!AS.guia.activa && !casos.progreso.consejos.inicio) AS.ventanas.ayuda(E, () => casos.consejoVisto('inicio'));   // sin guía, la primera vez: cómo se juega
  }
  function sal() { E.activa = false; E.batalla = null; E.giro = null; fx.limpia(); }
  function monta(cv) {
    cv.addEventListener('pointerdown', ev => { ev.preventDefault(); alBajar(ev); });
    cv.addEventListener('pointermove', alMover);
    cv.addEventListener('pointerup', alSubir);
    cv.addEventListener('pointercancel', () => { E.arrastre = null; E.toque = null; });
  }
  return { E, monta, empieza, sal, fotograma, cartel, puntoDe, tiraPiedra, get activa() { return E.activa; } };
})();

;
// Fans of Asalto · ADAPTADORES · Las utilidades del panel DEV (core/js/sistema/desarrollo.js las enseña detrás de «Este juego», solo en
// el modo desarrollo y en la alfa): probar lo de los legendarios (tarea #109) sin tener que subir a un héroe al nivel 12. Llaman a los
// casos de uso de prueba (devLegendario, devSer; con ramas, también los dioses de la tarea #156) sobre la partida en curso; la pantalla enseña después sus avisos como en el juego.
'use strict';
const UTILIDADES_JUEGO = [{ titulo: 'Fans of Asalto: legendarios', pinta(caja) {
  const estado = Object.assign(document.createElement('p'), { style: 'margin:4px 0;color:#ffe14a' });
  const fila = document.createElement('div');
  fila.className = 'fila';
  caja.append(estado, fila);
  // los sitios del campo con un héroe, en orden
  const enCampo = () => AS.equipo.enCampo(AS.casos.partida.equipo).map(x => ({ donde: 'campo', i: x.i }));
  const dice = (r, bien) => { estado.textContent = r.ok ? bien : 'No se puede: ' + r.error; };
  const boton = (txt, hace) => fila.append(Object.assign(document.createElement('button'), { textContent: txt, onclick: () => {
    if (!AS.casos.partida) { estado.textContent = 'Empieza antes una partida'; return; }
    hace(enCampo());
  } }));
  boton('Hacer legendario', sitios => {
    if (!sitios.length) { estado.textContent = 'Pon antes un héroe en el campo'; return; }
    const r = AS.casos.devLegendario(sitios[0]);
    dice(r, 'Hecho: cierra el panel para verlo nacer');
    // la partida rehecha ya lo trae legendario y no avisa: el aviso se da aquí, para ver su pantalla como en el juego
    const h = r.ok && AS.equipo.leer(AS.casos.partida.equipo, sitios[0]);
    if (h) AS.ventanas.leyendas.avisa(AS.pantalla.E, { tipo: 'legendario', id: h.id, sitio: sitios[0], clave: AS.legendario.clave(h) });
  });
  boton('Ser secreto conejo+vaca', sitios => {
    if (sitios.length < 2) { estado.textContent = 'Hacen falta dos héroes en el campo'; return; }
    dice(AS.casos.devSer(sitios[1], sitios[0], ['heroe-bunny', 'heroe-mechavaca']), 'Hecho: cierra el panel para verlo nacer');
  });
  // tarea #156: el primer dios, uniendo un conejo luchador y una vaca luchadora legendarios
  boton('Dios: Gran Jefe Supremo', sitios => {
    if (sitios.length < 2) { estado.textContent = 'Hacen falta dos héroes en el campo'; return; }
    dice(AS.casos.devSer(sitios[1], sitios[0], ['heroe-mechavaca', 'heroe-bunny'], ['luchador', 'luchador']), 'Hecho: cierra el panel para verlo nacer');
  });
  boton('Poder Dormido al máximo', () => {
    AS.casos.regalaPlumas(2000);
    while (AS.casos.dormidoSiguiente()) AS.casos.abreDormido();
    estado.textContent = 'Despertares I, II y III abiertos (valen para las partidas nuevas)';
  });
} },
{ titulo: 'Fans of Asalto: regalo diario', pinta(caja) {
  // tarea #313: el día del regalo y de las misiones sale de la hora del servidor; aquí se le suman días para probarlos sin esperar
  const estado = Object.assign(document.createElement('p'), { style: 'margin:4px 0;color:#ffe14a' });
  const fila = document.createElement('div');
  fila.className = 'fila';
  caja.append(estado, fila);
  const dice = () => { estado.textContent = 'Día de juego: ' + AS.casos.dia() + (AS.casos.hayRegalo() ? ' · regalo por cobrar' : ' · regalo cobrado'); };
  fila.append(Object.assign(document.createElement('button'), { textContent: 'Pasar al día siguiente', onclick: () => {
    AS.relojDev.dias++; dice();
    if (!AS.pantalla.activa) AS.menu.abre();   // el menú se repinta y, si toca, el regalo sale solo
  } }));
  dice();
} }];

;
// Fans of Asalto · Novedades: lo publicado de esta demo, la versión más nueva primero. La Biblioteca de la raíz lo enseña en su tarjeta
// y en la ventana NOVEDADES. Al publicar un cambio que se note, añade arriba una entrada con su versión (y su inglés en idioma/en-novedades.js).
'use strict';
const NEWS = [
  { v: '0.7.8', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.7.7', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.7.6', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.7.5', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.7.4', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.7.3', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.7.2', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.7.1', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.7.0', real: ["<b>60 objetos</b> en la tienda de la partida (44 nuevos): bombas de confeti, espejos, contratos indefinidos, termos de café… y <b>15 piedras de destino</b> (12 nuevas), con la Brújula y la Piedra del comodín.", "<b>Hechizos que se ven</b>: cada una de las 7 clases tiene su efecto en la batalla, y las oleadas de élite y del jefe llegan con un <b>cartel grande</b>."], joke: ["Microblizz ha ampliado el inventario. El de la tienda: el de la oficina sigue siendo una grapadora."] },
  { v: '0.6.6', real: ["Si cierras el juego en la ventana de premios, al volver <b>sigues en esos mismos premios</b>: ya no se repite la oleada."], joke: ["Microblizz ha dejado de perder los premios entre reunión y reunión. Los ha puesto en un cajón con llave."] },
  { v: '0.6.5', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.6.4', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.6.3', real: ["<b>Regalo diario</b>: un calendario de 7 días con plumas y cofres (el día 7, 100 plumas y 2 cofres). Si un día no entras, no pierdes la racha. Puedes doblar el regalo con un anuncio.", "<b>Misiones del día</b>: tres misiones sencillas que dan plumas y se rehacen cada día."], joke: ["Microblizz da un regalo por fichar cada día. El séptimo día, el CEO descansa y tú te llevas dos cofres."] },
  { v: '0.6.2', real: ["<b>Anuncios que se notan</b>: PLUMAS DE REGALO da 60 plumas (3 al día), la esencia del anuncio da +2 y, al acabar la partida, puedes <b>doblar las plumas</b> ganadas con un anuncio. Cada premio te dice qué has ganado."], joke: ["Microblizz ha triplicado las plumas de regalo. Las ha sacado de la almohada del CEO."] },
  { v: '0.6.1', real: ["La primera partida guiada <b>ya no se atasca</b>: tocar la columna dorada del Altar también la empuja, la franja de la guía ya no tapa al héroe que hay que unir y las frases son más cortas. Los botones del menú son más grandes para el pulgar."], joke: ["Recursos Humanos ha acortado el manual. Ahora solo tiene seis palabras y ninguna es «sinergia»."] },
  { v: '0.6.0', real: ["<b>Dioses</b>: hay 16 parejas secretas de legendarios que, al unirse, no dan un ser: dan un <b>dios</b> con un poder divino. ¿Las encontrarás todas?"], joke: ["Microblizz ha creado un departamento divino. De momento, solo tiene jefes."] },
  { v: '0.5.2', real: ["En el móvil, Asalto <b>llena la pantalla de lado a lado</b>: la arena es más grande y los héroes ya no van apretados. Se ve igual en la app y en Chrome."], joke: ["Microblizz ha ampliado la mazmorra. El alquiler, también."] },
  { v: '0.5.1', real: ["Las <b>reliquias</b> que eliges se ven ahora abajo a la izquierda de la arena. Tócalas para ver qué hace cada una."], joke: ["Microblizz ha puesto una vitrina para las reliquias. La llave la tiene Recursos Humanos."] },
  { v: '0.5.0', real: ["<b>Legendarios</b>: un héroe ascendido que llega al nivel 12 se hace legendario, con el poder cumbre de su rama y una <b>habilidad única</b> solo suya (16 en total).", "<b>Despertar</b>: a los niveles 16, 22 y 30 tu legendario elige 1 carta entre 3 para toda la partida. Se abre en MEJORAS con plumas (Poder Dormido).", "<b>Seres secretos</b>: en las partidas largas, une dos legendarios de distinto animal y nace un ser nuevo con los poderes de los dos. Hay 28 por descubrir."], joke: ["Microblizz lo llama «fusión de departamentos». Al conejo y a la vaca nadie les preguntó."] },
  { v: '0.4.2', real: ["<b>Héroes superiores</b>: al ascender, cada héroe cambia de dibujo a la versión de su rama (16 en total), más grande, con detalles dorados y animaciones nuevas al andar, atacar, recibir y caer.", "Un destello marca el ascenso, y a su lado giran los <b>emblemas</b> de sus improntas (hasta 3)."], joke: ["Microblizz llama a esto «plan de carrera»: mismo sueldo, pero ahora con hombreras doradas."] },
  { v: '0.4.1', real: ["<b>Tutorial más claro</b>: la guía habla en letra grande en una franja de lado a lado, con frases sencillas que dicen qué ganas, y la mano señala sin tapar el botón.", "<b>Consejos de la primera vez</b>: misiones, clases, tienda, piedras, racha, banquillo y ascenso se explican cuando aparecen. Y el botón <b>UNIR</b> se queda encendido para unir seguidos."], joke: ["Recursos Humanos ha cambiado el manual de 300 páginas por una mano que señala. La productividad ha subido un 400 %."] },
  { v: '0.4.0', real: ["<b>Más decisiones en el Altar</b>: el Altar trae línea el 30 % de las veces, con una <b>red contra la mala suerte</b>; cada héroe llega con su <b>rareza</b> (de Común a Mítico, abiertas con plumas) y sus propias cifras, y se <b>unen con el botón UNIR</b>, viendo antes lo que ganan.", "<b>Tienda de la partida</b> con 16 objetos que se pagan con <b>esencia</b>, <b>piedras de destino</b> que se ganan con misiones con plazo y suben la rareza, y perder una oleada normal ya no hunde la partida: cuesta 1 vida y se repite.", "<b>Altar del Estallido</b>, <b>tres dificultades</b> por zona, cifras del combate, panel de probabilidades, anuncios opcionales con tope y un aire medieval de piedra, hierro y lacre."], joke: ["El CEO ha pedido una red contra la mala suerte para el bonus anual. Se la han denegado por falta de mala suerte.", "Unir héroes ahora pide confirmación. Recursos Humanos dice que es la primera fusión de la empresa que la pide."] },
  { v: '0.3.1', real: ["<b>Primera partida guiada</b>: una mano te señala dónde tocar para invocar, hacer un empujón, absorber a un héroe y salir a luchar. Se puede saltar y volver a ver desde la pausa.", "<b>Arranque generoso</b>: la primera invocación de cada partida siempre trae línea, hay más oro al empezar, el Altar avisa cuando te quedas a una runa y las <b>rachas</b> de invocaciones con línea dan oro extra.", "<b>Misiones</b> en cada partida que se cobran solas, con su barra siempre a la vista, y al acabar ves qué te falta para la siguiente mejora y el siguiente logro. Las batallas empiezan antes, con carga, cuenta de bajas seguidas y <b>velocidad x3</b>."], joke: ["El CEO ha contratado una mano para explicar el Altar. Cobra por dedo.", "Las misiones se cobran solas. Los becarios han preguntado si eso se puede aplicar a las nóminas."] },
  { v: '0.3.0', real: ["<b>Juego nuevo por dentro</b>: fuera la tienda de héroes. Ahora se invoca en el <b>Altar</b> de 3x3: tres runas iguales en línea (fila, columna o diagonal) traen a un Animal Loco de esa clase.", "Un <b>empujón</b> por oleada mueve una columna, los héroes que sobran se <b>absorben</b> para subir de nivel a los buenos y al nivel 5 <b>ascienden</b>.", "Oleadas con <b>jefes gigantes</b> que avisan antes de sus golpes, mazmorra a la luz de las antorchas, ventanas en pergamino, <b>mejoras permanentes</b> con plumas y <b>modo sin fin</b>. Los dibujos van al triple de detalle."], joke: ["El CEO ha aprobado el Altar tras tres reuniones. Dos podían haber sido un correo.", "Los héroes absorbidos no han sido despedidos: han sido «integrados en un perfil sénior».", "Las antorchas son de bajo consumo. El jefe, no."] },
  { v: '0.2.0', real: ["<b>Como el juego de referencia</b>: cada compra añade otro héroe a la cuadrícula (4x8, también repetidos), cada héroe tiene su precio, las 7 clases suben hasta con 5 héroes (nueva: <b>brujo</b>) y las reliquias son por clase.", "La mazmorra es una tira de niveles: eliges sala con las <b>flechas de la arena</b>, el grupo anda por el pasillo, los cofres salen del suelo y las reliquias de un altar. Al perder se acaba la partida.", "Fuera de la partida: <b>Equipo</b> con 6 huecos y mochila, <b>Herrería</b>, <b>Logros</b> y <b>Tienda</b> con plumas. Arena de borde a borde, muñecos a la mitad y colores claros."], joke: ["El CEO de Microblizz ha visto 30 animales en fila en su sótano y ha pedido una auditoría. Lo que no sabe es que los animales ya han comprado al auditor."] },
  { v: '0.1.0', real: ["<b>FANS OF ASALTO</b>, prototipo nuevo: compra a los Animales Locos en la tienda, colócalos en la cuadrícula y combina sus <b>clases</b> (luchador, tanque, asesino, tirador, mago y sanador) en batallas automáticas.", "Baja por los tres pisos de los <b>Sótanos de Microblizz</b>: elige sala en el mapa, abre cofres, escoge <b>reliquias</b> para todo el grupo y echa al <b>CEO</b> al final. Todo en pixel art."], joke: ["Microblizz ha puesto un cajero en cada sala de su mazmorra. Los Animales Locos no lo han roto: solo le han dado un poco de amor con un mazo."] },
];

;
// Fans of Asalto · La composición: monta los casos de uso con sus puertos (el almacén de este navegador, un azar con semilla de reloj y el día de hoy con la hora del servidor),
// prepara el lienzo, la pantalla de la partida y el menú, espera a las letras y a los dibujos, y arranca el bucle: en cada fotograma
// pinta la partida o el fondo del menú. Es el único sitio que conoce a todas las piezas.
'use strict';
(() => {
  HORA.sincroniza();   // la hora del servidor: el día del tope de plumas y del regalo diario no se engaña cambiando el reloj del aparato
  AS.relojDev = { dias: 0 };                         // SOLO PARA PRUEBAS (panel DEV, «Pasar al día siguiente»): días que se suman a la hora del servidor
  const hoy = () => MEDIDOR_ANUNCIOS.fechas(new Date(HORA.ahora() + (NUCLEO.desarrollo ? AS.relojDev.dias : 0) * 86400000)).dia;   // fuera del modo desarrollo no cuenta
  // el monedero de Asalto en el servidor (ADR 200): con cuenta, el saldo de Coronas y los aspectos comprados son suyos; este móvil guarda una copia para pintar sin red
  const servidor = AS.creaMonederoServidor({ cuenta: typeof CUENTA !== 'undefined' ? CUENTA : null, almacenamiento: (() => { try { return window.localStorage; } catch (e) { return null; } })(),
    clave: SAVE_KEY + '-monedero', juego: AJUSTES.id, activo: () => !!NUCLEO.desarrollo, enLinea: () => navigator.onLine !== false,
    grifo: () => NUCLEO.grifo('tienda-gemas', 'Asalto: los aspectos se compran con Coronas en la tienda fija del servidor (comprar_fijo; ADR 050 y 200)', false) });
  const casos = AS.creaCasos({ datos: ASALTO, almacen: AS.almacen, azar: AS.creaAzar((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0), hoy,
    compras: { activo: () => !!NUCLEO.desarrollo, pruebas: () => !!NUCLEO.desarrollo, sinAnuncios: () => AS.derechos.tiene(MEDIDOR_ANUNCIOS.DERECHO), tienda: AJUSTES.tiendaFija, servidor } });   // lo nuevo (Coronas, aspectos, Sin anuncios; ADR 200) solo en modo desarrollo, preguntado cada vez
  AS.casos = casos;                                  // a mano para el panel DEV y las pruebas en el navegador
  AS.pieles.pon(tipo => casos.pielDe(tipo));         // qué aspecto de la tienda lleva cada tipo de héroe al dibujarlo
  // lo que diga la cuenta manda sobre las copias de este móvil (derechos y monedero): al arrancar y cuando llega la cuenta (solo con lo nuevo abierto)
  const alDia = () => { if (NUCLEO.desarrollo) { AS.derechos.refresca(); servidor.refresca(); } };
  alDia();
  hook('cuenta', alDia);
  // una cuenta de probador reseteada en el servidor: fuera lo que este móvil recordaba de su monedero y de sus derechos (core los borra al recargar)
  hook('probador-reseteo', (que, lugar) => { if (que !== 'progreso') { lugar.olvida(SAVE_KEY + '-monedero'); lugar.olvida(SAVE_KEY + '-derechos'); } });
  window.enPartida = () => AS.pantalla.activa;       // core lo pregunta (avisos y pantalla de la cuenta)
  let ultimo = 0;
  function fotograma(ahora) {
    requestAnimationFrame(fotograma);
    const dt = Math.min(0.05, (ahora - ultimo) / 1000 || 0.016);
    ultimo = ahora;
    AS.suena.bucle();
    if (AS.pantalla.activa) AS.pantalla.fotograma(dt); else AS.menu.fotograma(dt);
  }
  function arranca() {
    const cv = $('#cv'), raiz = document.documentElement.style;
    AS.lienzo.monta(cv); AS.pantalla.monta(cv); AS.menu.monta(casos);
    for (const [k, v] of Object.entries(AS.tema.css())) raiz.setProperty(k, v);   // las piezas del tema, para las ventanas y el menú
    // las letras de píxeles: cada texto se guarda ya dibujado, así que hay que esperar a que lleguen; si llegan tarde, se borra lo guardado
    if (document.fonts) document.fonts.addEventListener('loadingdone', () => AS.texto.limpia());
    const letras = document.fonts ? Promise.race([Promise.all(['32px "Jersey 10"', '64px "Jersey 10"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
    AS.dibujos.carga(() => letras.then(() => {
      AS.texto.limpia();
      AS.menu.abre();
      const carga = $('#carga');
      if (carga) carga.remove();
      requestAnimationFrame(fotograma);
    }));
  }
  arranca();
})();
