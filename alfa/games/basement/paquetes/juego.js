// Fans Of · paquete games/basement/paquetes/juego.js (construir, ADR 276): 46 archivos; la tabla de líneas va en games/basement/paquetes/juego.js.lineas.json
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
// Fans of Basement · Progreso (dominio, sin DOM ni reloj ni localStorage): lo que se queda entre bajadas. Las monedas, los
// cursos de formación comprados, el equipo y las mascotas que tienes (y lo que llevas puesto), los paquetes sin abrir, el récord
// de planta y los jefes vencidos. También suma los efectos de todo eso en las estadísticas de la siguiente bajada (statsDe).
// Las reglas devuelven BAS.ok(valor) o BAS.error(codigo): nunca lanzan por una regla incumplida.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  B.ok = (valor) => Object.freeze({ ok: true, valor });
  B.error = (codigo, datos) => Object.freeze({ ok: false, codigo, datos: datos || null });

  const entero = (n, min, max) => Math.max(min, Math.min(max, Math.floor(Number(n) || 0)));
  const esObjeto = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

  B.progresoNuevo = () => ({
    monedas: 0, record: 0, bajadas: 0, cursos: [], equipo: { tiene: {}, puesto: {} }, mascotas: {}, mascota: null,
    paquetes: { normal: 0, jefe: 0 }, jefes: 0, vencidos: [], armas: {}, arma: 'grapadora', catalogo: {}, rango: 0, final: false, materiales: {}, habilidad: 'congelar', terrario: {}, acreditaciones: [], premiados: [], pase: null, companeros: {}, compEquipados: [], accesorios: {}, accComp: {},
  });

  // Copia profunda (el progreso se trata como inmutable: cada regla devuelve uno nuevo).
  B.copiaProgreso = (p) => ({
    ...p, cursos: [...p.cursos], equipo: { tiene: { ...p.equipo.tiene }, puesto: { ...p.equipo.puesto } },
    mascotas: { ...p.mascotas }, paquetes: { ...p.paquetes }, vencidos: [...p.vencidos], armas: { ...p.armas }, catalogo: { ...p.catalogo }, materiales: { ...p.materiales }, terrario: { ...p.terrario }, acreditaciones: [...p.acreditaciones], premiados: [...p.premiados], pase: p.pase ? { ...p.pase, cobrados: [...p.pase.cobrados] } : null,
    companeros: { ...p.companeros }, compEquipados: [...p.compEquipados], accesorios: { ...p.accesorios }, accComp: { ...p.accComp },
  });

  // Lee lo guardado (formatos for-basement-v1 y v2). Lo que falte o no valga vuelve a su valor de partida.
  B.progresoDesde = function (AJ, datos) {
    const p = B.progresoNuevo();
    if (!esObjeto(datos)) return p;
    p.monedas = entero(datos.monedas, 0, 1e9);
    p.record = entero(datos.record, 0, 9999);
    p.bajadas = entero(datos.bajadas, 0, 1e9);
    p.jefes = entero(datos.jefes, 0, 1e6);
    p.vencidos = Array.isArray(datos.vencidos) ? [...new Set(datos.vencidos.map((n) => entero(n, 0, 9999)))].filter((n) => B.jefes.dePlanta(AJ, n)) : [];
    p.cursos = Array.isArray(datos.cursos) ? leeCursos(AJ, datos.cursos) : [];
    p.monedas += devolucionCursos(AJ, datos, p.cursos);
    leeEquipo(AJ, p, datos.equipo);
    leeMascotas(AJ, p, datos);
    for (const t of Object.keys(AJ.paquetes)) p.paquetes[t] = entero(esObjeto(datos.paquetes) ? datos.paquetes[t] : 0, 0, 999);
    leeArmas(AJ, p, datos);
    leeCatalogo(AJ, p, datos.catalogo);
    p.rango = entero(datos.rango, 0, AJ.rangos.length - 1);
    p.final = datos.final === true;
    if (AJ.habilidades[datos.habilidad]) p.habilidad = datos.habilidad;
    p.pase = leePase(datos.pase);
    p.premiados = Array.isArray(datos.premiados) ? datos.premiados.filter((c) => typeof c === 'string' && /^[ds]-\d{4}-\d{2}-\d{2}$/.test(c)).slice(-30) : [];
    p.acreditaciones = Array.isArray(datos.acreditaciones) ? [...new Set(datos.acreditaciones)].filter((z) => AJ.presion.coste[z] != null) : [];
    for (const id of Object.keys(AJ.enemigos)) if (esObjeto(datos.terrario) && datos.terrario[id] > 0) p.terrario[id] = entero(datos.terrario[id], 0, 1e6);
    for (const t of AJ.materiales) if (esObjeto(datos.materiales) && datos.materiales[t] > 0) p.materiales[t] = entero(datos.materiales[t], 0, 1e7);
    leeCompaneros(AJ, p, datos);   // tras el terrario: solo llevas lo que tienes capturado
    return p;
  };

  // El pase de temporada: su clave, la XP y los niveles cobrados (o null si no hay o no vale).
  function leePase(d) {
    if (!esObjeto(d) || typeof d.clave !== 'string') return null;
    const cobrados = Array.isArray(d.cobrados) ? [...new Set(d.cobrados.map((n) => entero(n, 0, 999)))].filter((n) => n >= 1) : [];
    return { clave: d.clave, xp: entero(d.xp, 0, 1e7), cobrados };
  }

  // Los compañeros: niveles de 1 a 5 de especies que existen, los que llevas (con capturas y sin pasar de los huecos) y los accesorios.
  function leeCompaneros(AJ, p, d) {
    const E = AJ.companeros.especies;
    for (const id of Object.keys(E)) if (esObjeto(d.companeros) && d.companeros[id] > 0) p.companeros[id] = entero(d.companeros[id], 1, 5);
    p.compEquipados = Array.isArray(d.compEquipados) ? [...new Set(d.compEquipados)].filter((id) => E[id] && p.terrario[id] > 0).slice(0, AJ.companeros.huecos) : [];
    for (const a of Object.keys(AJ.accesorios)) if (esObjeto(d.accesorios) && d.accesorios[a] > 0) p.accesorios[a] = entero(d.accesorios[a], 0, 99);
    for (const [c, a] of Object.entries(esObjeto(d.accComp) ? d.accComp : {})) if (E[c] && AJ.accesorios[a] && B.accesorioLibre(p, a, c)) p.accComp[c] = a;
  }

  // Solo los talentos que existen y en orden válido (fila a fila, con el de encima y sin dos del mismo grupo).
  function leeCursos(AJ, lista) {
    const quedan = new Set(lista), cursos = [];
    for (const c of [...AJ.formacion].sort((a, b) => a.fila - b.fila)) if (quedan.has(c.id) && B.cursoAbierto(AJ, cursos, c.id)) cursos.push(c.id);
    return cursos;
  }
  // Lo que se devuelve de una partida vieja: los cursos que traía y ya no valen (a su precio de antes) y las mejoras de la 0.1.0.
  function devolucionCursos(AJ, datos, validos) {
    if (!Array.isArray(datos.cursos)) return esObjeto(datos.niveles) ? Object.values(datos.niveles).reduce((s, n) => s + entero(n, 0, 99) * 100, 0) : 0;
    return datos.cursos.filter((id) => !validos.includes(id)).reduce((s, id) => s + (AJ.cursosAntiguos[id] || 0), 0);
  }


  function leeEquipo(AJ, p, eq) {
    if (!esObjeto(eq)) return;
    for (const hueco of Object.keys(AJ.equipo)) for (const r of AJ.rarezas) {
      if (esObjeto(eq.tiene) && eq.tiene[hueco + ':' + r] === true) p.equipo.tiene[hueco + ':' + r] = true;
    }
    for (const hueco of Object.keys(AJ.equipo)) {
      const r = esObjeto(eq.puesto) ? eq.puesto[hueco] : null;
      if (p.equipo.tiene[hueco + ':' + r]) p.equipo.puesto[hueco] = r;
    }
  }

  function leeMascotas(AJ, p, d) {
    if (esObjeto(d.mascotas)) for (const id of Object.keys(AJ.mascotas)) {
      const n = entero(d.mascotas[id], 0, AJ.nivelMascota.max);
      if (n > 0) p.mascotas[id] = n;
    }
    p.mascota = p.mascotas[d.mascota] ? d.mascota : null;
  }

  function leeArmas(AJ, p, d) {
    if (esObjeto(d.armas)) for (const id of Object.keys(AJ.armas)) {
      const n = entero(d.armas[id], 0, AJ.nivelArma.max);
      if (n > 0 && AJ.armas[id].rareza) p.armas[id] = n;
    }
    p.arma = p.armas[d.arma] ? d.arma : 'grapadora';
  }
  function leeCatalogo(AJ, p, c) {
    if (!esObjeto(c)) return;
    for (const x of B.entradasCatalogo(AJ)) { const n = entero(c[x.id], 0, 1e9); if (n > 0) p.catalogo[x.id] = n; }
  }

  // Las entradas del catálogo de bichos: los enemigos y los jefes, con su clase (normal, raro o jefe) para el premio.
  B.entradasCatalogo = (AJ) => [
    ...Object.keys(AJ.enemigos).map((id) => ({ id, clase: AJ.enemigos[id].raro ? 'raro' : 'normal' })),
    ...AJ.jefes.orden.map((id) => ({ id, clase: 'jefe' })),
    ...B.jefes.secretos(AJ).map((id) => ({ id, clase: 'secreto' })),
  ];
  // Los bichos que una bajada añade por primera vez al catálogo, y lo que dan.
  B.catalogoNuevos = function (AJ, p, r) {
    const bajas = (r && r.bajasPorTipo) || {};
    return B.entradasCatalogo(AJ).filter((x) => bajas[x.id] && !p.catalogo[x.id]).map((x) => ({ ...x, monedas: AJ.catalogo.premio[x.clase] }));
  };
  // completo = todos menos los secretos (esos son un extra)
  B.catalogoCompleto = (AJ, p) => B.entradasCatalogo(AJ).every((x) => x.clase === 'secreto' || p.catalogo[x.id] > 0);

  B.progresoAGuardar = (p) => ({ formato: 'for-basement-v2', ...B.copiaProgreso(p) });

  // Al terminar una bajada: se cobran las monedas, los paquetes que traías y los jefes vencidos, y se apuntan el récord y las
  // plantas cuyo jefe ya has vencido (la próxima vez ese jefe suelta un paquete normal, no el del jefe).
  B.cobrar = function (p, resultado, aj) {
    const r = resultado || {}, q = B.copiaProgreso(p), paq = r.paquetes || {};
    q.monedas += Math.max(0, Math.floor(r.monedas || 0));
    q.record = Math.max(q.record, r.planta || 0);
    q.bajadas += 1;
    q.jefes += Math.max(0, r.jefes || 0);
    sumaPaquetes(q, paq);
    for (const [t, n] of Object.entries(r.materiales || {})) if (n > 0) q.materiales[t] = (q.materiales[t] || 0) + Math.floor(n);
    for (const [t, n] of Object.entries(r.capturas || {})) if (n > 0) q.terrario[t] = (q.terrario[t] || 0) + Math.floor(n);
    apuntaJefes(q, r);
    return apuntaCatalogo(aj || B.AJ, q, r);
  };
  // Las plantas cuyo jefe has vencido (a salvo) y, si cayó el CEO, el servidor arreglado.
  function apuntaJefes(q, r) {
    for (const n of r.jefesNuevos || []) if (!q.vencidos.includes(n)) q.vencidos.push(n);
    if (r.final) q.final = true;
  }
  // El catálogo: suma las bajas, paga los bichos nuevos y, la primera vez que se completa, los paquetes del jefe.
  function apuntaCatalogo(AJ, q, r) {
    const antes = B.catalogoCompleto(AJ, q);
    for (const x of B.catalogoNuevos(AJ, q, r)) q.monedas += x.monedas;
    for (const [id, n] of Object.entries((r && r.bajasPorTipo) || {})) if (n > 0) q.catalogo[id] = (q.catalogo[id] || 0) + n;
    if (!antes && B.catalogoCompleto(AJ, q)) q.paquetes.jefe += AJ.catalogo.completo;
    return q;
  }
  function sumaPaquetes(q, paq) { for (const t of Object.keys(q.paquetes)) q.paquetes[t] += Math.max(0, paq[t] || 0); }

  // ---------- estadísticas de la bajada: la base de ajustes + los efectos de los cursos y del equipo puesto ----------
  B.efectosDe = function (AJ, p) {
    const suma = {};
    const anade = (ef) => { for (const k of Object.keys(ef)) suma[k] = (suma[k] || 0) + ef[k]; };
    for (const c of AJ.formacion) if (p.cursos.includes(c.id)) anade(c.ef);
    for (const hueco of Object.keys(p.equipo.puesto)) anade(AJ.equipo[hueco][p.equipo.puesto[hueco]].ef);
    return suma;
  };

  B.statsDe = function (AJ, p) {
    const e = B.efectosDe(AJ, p), v = (k) => e[k] || 0, menos = (k, tope) => 1 - Math.min(tope, v(k)), a = B.armaDe(AJ, p), R = AJ.porRango;
    const comps = p.compEquipados.map((id) => B.companeroDe(AJ, p, id, AJ.arma.dano * (1 + v('dano')))), aura = (k) => comps.reduce((s, c) => s + (c.aura[k] || 0), 0);
    return Object.freeze({
      cafeMax: AJ.cafe.base + v('cafe'),
      caja: AJ.caja.base + v('caja'),
      dano: Math.round(AJ.arma.dano * (1 + v('dano') + R.dano * p.rango) * a.dano * 10) / 10,
      cadencia: AJ.arma.cadencia * menos('cadencia', 0.6) * a.cadencia,
      arma: a,
      alcance: AJ.arma.alcance + v('alcance'),
      multi: 1 + v('multi'),
      iman: AJ.iman + v('iman') + aura('iman'),
      espera: Math.max(1, AJ.ascensor.espera - v('espera')),
      gasto: menos('gasto', 0.6),
      crunch: menos('crunch', 1),
      valor: 1 + v('valor') + R.valor * p.rango + aura('valor'),
      taza: AJ.cafe.taza + v('taza'),
      vel: 1 + v('vel'),
      freno: Math.min(1, v('freno')),
      mascota: B.mascotaDe(AJ, p),
      habilidad: B.habilidadDe(AJ, p),
      redes: AJ.captura.redes + v('redes'),
      critico: v('critico'),
      companeros: comps,
      acreditaciones: Object.freeze([...p.acreditaciones]),
    });
  };

  // El arma puesta, con el daño de su nivel (la grapadora no sube de nivel).
  B.armaDe = function (AJ, p) {
    const id = p.armas[p.arma] > 0 ? p.arma : 'grapadora', nivel = p.armas[id] || 1, d = AJ.armas[id];
    return Object.freeze({ ...d, id, nivel, dano: d.dano * (1 + AJ.nivelArma.dano * (nivel - 1)) });
  };

  // Cómo se ve tu becario: el cargo, el arma puesta, la rareza de cada pieza de equipo y, por cada columna de la formación, cuánto
  // se nota (0 = nada, 1 y 2 = primer y segundo dibujo, según los cursos hechos y AJ.aspecto.formacion).
  B.aspectoDe = function (AJ, p) {
    const formacion = {};
    for (const col of AJ.columnas) {
      const hechos = AJ.formacion.filter((c) => c.col === col && p.cursos.includes(c.id)).length;
      formacion[col] = AJ.aspecto.formacion.filter((n) => hechos >= n).length;
    }
    return Object.freeze({ rango: p.rango, arma: B.armaDe(AJ, p).id, equipo: Object.freeze({ ...p.equipo.puesto }), formacion: Object.freeze(formacion) });
  };

  // Lo fuerte que es un arma contra un solo bicho (daño por segundo relativo, con su nivel): para ponerte sola un arma nueva solo
  // si es mejor que la que llevas. Las de abanico cuentan como mucho dos balas al blanco; las de círculo, una; las de área, algo más.
  B.poderArma = function (AJ, id, nivel) {
    const d = AJ.armas[id], n = nivel || 1, dano = d.dano * (1 + AJ.nivelArma.dano * (n - 1));
    const balas = d.circulo ? 1 : Math.min(2, d.balas || 1), extra = (d.area ? 1.3 : 1) * (1 + 0.25 * ((d.atraviesa || 1) - 1 + (d.rebotes || 0)));
    return dano * balas * (d.rafaga || 1) * extra / d.cadencia;
  };
  // ¿Es mejor el arma `id` (a ese nivel) que la que llevas?
  B.armaMejor = (AJ, p, id, nivel) => B.poderArma(AJ, id, nivel) > B.poderArma(AJ, B.armaDe(AJ, p).id, B.armaDe(AJ, p).nivel);

  // La mascota puesta, con el daño de su nivel (o null).
  B.mascotaDe = function (AJ, p) {
    const id = p.mascota, nivel = p.mascotas[id];
    if (!id || !nivel) return null;
    const m = AJ.mascotas[id];
    return Object.freeze({ id, nivel, dano: Math.round(m.dano * (1 + AJ.nivelMascota.dano * (nivel - 1)) * 10) / 10, cadencia: m.cadencia, alcance: m.alcance, cafeCada: m.cafeCada || 0 });
  };
})(BAS);

;
// Fans of Basement · Formación, equipo, mascotas y paquetes (dominio, sin DOM ni azar propio): comprar talentos del árbol de
// la formación (y reiniciarlo), ponerse una pieza de equipo o una mascota de las que tienes, comprar paquetes de mensajería y abrirlos.
// Abrir un paquete tira el azar que se le pasa con las probabilidades de ajustes.js (las que se enseñan en la tienda):
// primero la rareza y después si es mascota, arma o equipo. Una pieza repetida se cambia por monedas; una mascota o un arma
// repetida sube de nivel. Y el ascenso tras arreglar el servidor.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  // ---------- formación ----------
  const curso = (AJ, id) => AJ.formacion.find((c) => c.id === id);
  B.costeCurso = (AJ, c) => (c.coste != null ? c.coste : AJ.costeFila[c.fila - 1]);
  // ¿Lo deja fuera un talento de su mismo grupo (las filas clave: eliges uno de dos)?
  B.cursoExcluido = (AJ, cursos, c) => !!c.grupo && AJ.formacion.some((q) => q.grupo === c.grupo && q.id !== c.id && cursos.includes(q.id));
  // Un talento se puede comprar si tienes alguno de la fila de encima de su rama (los de la fila 1, siempre) y no lo excluye otro.
  B.cursoAbierto = function (AJ, cursos, id) {
    const c = curso(AJ, id);
    if (!c || B.cursoExcluido(AJ, cursos, c)) return false;
    return c.fila === 1 || AJ.formacion.some((q) => q.col === c.col && q.fila === c.fila - 1 && cursos.includes(q.id));
  };
  // 'hecho' | 'disponible' | 'excluido' (elegiste el otro de su grupo) | 'bloqueado'
  B.estadoCurso = function (AJ, p, id) {
    if (p.cursos.includes(id)) return 'hecho';
    const c = curso(AJ, id);
    if (c && B.cursoExcluido(AJ, p.cursos, c)) return 'excluido';
    return B.cursoAbierto(AJ, p.cursos, id) ? 'disponible' : 'bloqueado';
  };

  B.comprarCurso = function (AJ, p, id) {
    const c = curso(AJ, id);
    if (!c) return B.error('cursoDesconocido', { id });
    if (p.cursos.includes(id)) return B.error('yaHecho', { id });
    if (B.cursoExcluido(AJ, p.cursos, c)) return B.error('excluido', { id });
    if (!B.cursoAbierto(AJ, p.cursos, id)) return B.error('bloqueado', { id });
    const coste = B.costeCurso(AJ, c);
    if (p.monedas < coste) return B.error('faltanMonedas', { id, coste, faltan: coste - p.monedas });
    const q = B.copiaProgreso(p);
    q.monedas -= coste; q.cursos.push(id);
    return B.ok(q);
  };

  // Deshacer el árbol: te devuelve todo lo gastado menos lo que cuesta reiniciar.
  B.gastadoEnFormacion = (AJ, p) => p.cursos.reduce((s, id) => s + B.costeCurso(AJ, curso(AJ, id)), 0);
  B.reiniciarFormacion = function (AJ, p) {
    if (!p.cursos.length) return B.error('nadaQueReiniciar');
    const devuelve = B.gastadoEnFormacion(AJ, p);
    if (p.monedas + devuelve < AJ.reinicio) return B.error('faltanMonedas', { coste: AJ.reinicio });
    const q = B.copiaProgreso(p);
    q.monedas += devuelve - AJ.reinicio; q.cursos = [];
    return B.ok(q);
  };

  // ---------- equipo y mascotas ----------
  B.equipar = function (AJ, p, hueco, rareza) {
    if (!AJ.equipo[hueco]) return B.error('huecoDesconocido', { hueco });
    if (!p.equipo.tiene[hueco + ':' + rareza]) return B.error('noLaTienes', { hueco, rareza });
    const q = B.copiaProgreso(p);
    q.equipo.puesto[hueco] = rareza;
    return B.ok(q);
  };

  B.ponerMascota = function (AJ, p, id) {
    if (!p.mascotas[id]) return B.error('noLaTienes', { id });
    const q = B.copiaProgreso(p);
    q.mascota = id;
    return B.ok(q);
  };

  B.ponerArma = function (AJ, p, id) {
    if (!AJ.armas[id]) return B.error('armaDesconocida', { id });
    if (AJ.armas[id].rareza && !p.armas[id]) return B.error('noLaTienes', { id });
    const q = B.copiaProgreso(p);
    q.arma = id;
    return B.ok(q);
  };

  // ---------- el ascenso ----------
  // Tras arreglar el servidor: un cargo más (más daño y botín para siempre, bichos y jefes más duros) y la campaña otra vez (los
  // jefes vuelven a dar su paquete). Se conserva todo lo demás.
  B.ascender = function (AJ, p) {
    if (!p.final) return B.error('sinFinal');
    if (p.rango >= AJ.rangos.length - 1) return B.error('rangoMaximo');
    const q = B.copiaProgreso(p);
    q.rango += 1; q.final = false; q.vencidos = [];
    return B.ok(q);
  };

  // ---------- paquetes ----------
  B.comprarPaquete = function (AJ, p, tipo) {
    const P = AJ.paquetes[tipo];
    if (!P || P.coste == null) return B.error('noSeVende', { tipo });
    if (p.monedas < P.coste) return B.error('faltanMonedas', { tipo, coste: P.coste, faltan: P.coste - p.monedas });
    const q = B.copiaProgreso(p);
    q.monedas -= P.coste; q.paquetes[tipo] += 1;
    return B.ok(q);
  };

  // Elige una entrada de { clave: peso } con r (0..1).
  function sortea(pesos, r) {
    const claves = Object.keys(pesos).filter((k) => pesos[k] > 0), total = claves.reduce((s, k) => s + pesos[k], 0);
    let x = r * total;
    for (const k of claves) { x -= pesos[k]; if (x < 0) return k; }
    return claves[claves.length - 1];
  }
  B.sortea = sortea;

  // Abre un paquete que tengas: devuelve el progreso nuevo y el premio { tipo: 'equipo'|'mascota', rareza, hueco|id, nuevo, monedas, nivel }.
  B.abrirPaquete = function (AJ, p, tipo, rnd) {
    const P = AJ.paquetes[tipo];
    if (!P) return B.error('paqueteDesconocido', { tipo });
    if (!(p.paquetes[tipo] > 0)) return B.error('noTienesPaquetes', { tipo });
    const q = B.copiaProgreso(p);
    q.paquetes[tipo] -= 1;
    const rareza = sortea(P.rarezas, rnd()), x = rnd() * 100;
    const premio = x < P.mascota ? daMascota(AJ, q, rareza) : (x < P.mascota + (P.arma || 0) && daArma(AJ, q, rareza, rnd())) || daEquipo(AJ, q, rareza, rnd());
    return B.ok({ progreso: q, premio: Object.freeze(premio) });
  };

  function daEquipo(AJ, q, rareza, r) {
    const huecos = Object.keys(AJ.equipo), hueco = huecos[Math.min(huecos.length - 1, Math.floor(r * huecos.length))], k = hueco + ':' + rareza;
    if (q.equipo.tiene[k]) { q.monedas += AJ.repetido[rareza]; return { tipo: 'equipo', hueco, rareza, nuevo: false, monedas: AJ.repetido[rareza] }; }
    q.equipo.tiene[k] = true;
    const puesta = q.equipo.puesto[hueco];
    if (!puesta || AJ.rarezas.indexOf(puesta) < AJ.rarezas.indexOf(rareza)) q.equipo.puesto[hueco] = rareza;   // si es mejor, te la pones
    return { tipo: 'equipo', hueco, rareza, nuevo: true, monedas: 0 };
  }

  // Un arma de esa rareza, al azar entre las que hay (o null si no hay ninguna): nueva, te la pones si llevabas la grapadora;
  // repetida, sube de nivel.
  function daArma(AJ, q, rareza, r) {
    const de = Object.keys(AJ.armas).filter((a) => AJ.armas[a].rareza === rareza), id = de[Math.min(de.length - 1, Math.floor(r * de.length))];
    if (!id) return null;
    const nivel = q.armas[id] || 0;
    if (nivel >= AJ.nivelArma.max) { q.monedas += AJ.repetido[rareza]; return { tipo: 'arma', id, rareza, nuevo: false, nivel, monedas: AJ.repetido[rareza] }; }
    const mejor = nivel === 0 && B.armaMejor(AJ, q, id, 1);
    q.armas[id] = nivel + 1;
    if (mejor) q.arma = id;   // nueva y mejor que la que llevas: te la pones
    return { tipo: 'arma', id, rareza, nuevo: nivel === 0, nivel: nivel + 1, monedas: 0 };
  }

  function daMascota(AJ, q, rareza) {
    const id = Object.keys(AJ.mascotas).find((m) => AJ.mascotas[m].rareza === rareza);
    const nivel = q.mascotas[id] || 0;
    if (nivel >= AJ.nivelMascota.max) { q.monedas += AJ.repetido[rareza]; return { tipo: 'mascota', id, rareza, nuevo: false, nivel, monedas: AJ.repetido[rareza] }; }
    q.mascotas[id] = nivel + 1;
    if (!q.mascota) q.mascota = id;
    return { tipo: 'mascota', id, rareza, nuevo: nivel === 0, nivel: nivel + 1, monedas: 0 };
  }
})(BAS);

;
// Fans of Basement · Bajada (dominio, sin DOM ni reloj ni azar propio): una bajada por el hueco del ascensor de Microblizz.
// El jugador se mueve con el dedo, el café baja cada segundo (según la zona: campana.js), el botín va a la caja del despedido y el
// ascensor de emergencia te sube con lo que lleves. Si el café llega a cero te desmayas y pierdes la caja. Mientras hay un jefe vivo,
// no se puede bajar de su planta; al vencer al CEO el servidor queda arreglado (el final). Al entrar en cada zona se elige 1 de 3
// ventajas (la bajada espera). Los enemigos están en enemigos.js, los jefes en jefes.js, los becarios en becarios.js, el arma (la
// tuya y la de tus ayudantes) en arma.js y la campaña (dificultad, trucos, eventos, ventajas) en campana.js. principal.js llama a
// paso() 60 veces por segundo y convierte e.eventos en efectos y sonidos.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  // opc = { vencidos: plantas cuyo jefe ya venciste (su jefe suelta un paquete normal), inicio: planta donde empiezas (la primera
  // de un departamento), rango: tus ascensos, ventajas: si se ofrecen ventajas al entrar en cada zona }. Vale un array (los vencidos).
  B.nuevaBajada = function (AJ, stats, opc) {
    const o = Array.isArray(opc) ? { vencidos: opc } : opc || {}, inicio = o.inicio || 0, y = inicio * AJ.altoPlanta + AJ.inicio;
    const e = {
      aj: AJ, stats: { ...stats }, t: 0, eventos: [], ids: 1, rango: o.rango || 0, conVentajas: !!o.ventajas,
      jugador: { x: AJ.ancho / 2, y, vx: 0, vy: 0, invulT: 0, frenoT: 0, mira: 1 },
      cafe: stats.cafeMax, cafeMax: stats.cafeMax, cafeBajoAvisado: false,
      caja: { peso: 0, cap: stats.caja, valor: 0, cuenta: 0, paquetes: { normal: 0, jefe: 0 }, materiales: {} }, avisoLlenaT: 0, capturas: {}, capturasValor: 0, redes: stats.redes || 0,
      enemigos: [], muebles: [], balas: [], objetos: [], proyectiles: [], becarios: [], ayudantes: [], armaT: 0,
      generadoHasta: y + AJ.generar.zonaSegura, jefe: null, jefesVistos: {}, jefesVencidos: 0, jefesNuevos: [], vencidos: [...(o.vencidos || [])],
      rescatados: 0, eventosPlanta: {}, ventajas: [], eleccion: null, apagon: false, apagonT: AJ.trucos.apagon.cada * 0.5,
      bajasPorTipo: {}, final: false, inicio, planta: inicio, plantaMax: inicio, zona: B.zonaDe(AJ, inicio), bajas: 0,
      ascensorT: -1, fin: null, finT: 0, resultado: null, empezada: false, combos: [], mueblesRotos: 0, habilidadUsos: 0, secretosVistos: [],
      habilidad: stats.habilidad || null, habilidadT: stats.habilidad ? AJ.habilidades[stats.habilidad].recarga * 0.5 : 0, congeladoT: 0,
    };
    if (stats.mascota) B.arma.nuevoAyudante(e, 'mascota', stats.mascota);
    for (const c of stats.companeros || []) B.arma.nuevoAyudante(e, 'companero', c);   // los bichos capturados que llevas
    return e;
  };

  B.plantaDe = (AJ, y) => Math.max(0, Math.floor(y / AJ.altoPlanta));
  B.zonaDe = (AJ, planta) => { let z = AJ.zonas[0]; for (const q of AJ.zonas) if (planta >= q.desde) z = q; return z; };

  // Un paso. orden = { mx, my (−1..1, el dedo), ascensor, habilidad y red (pulsaciones) }; rnd = azar (0..1). Mientras hay que elegir ventaja, espera.
  B.paso = function (e, dt, orden, rnd) {
    e.eventos = [];
    if (e.fin) { e.finT += dt; return e; }
    if (!e.empezada) { e.empezada = true; if (e.conVentajas) B.campana.ofrece(e, rnd); }
    if (e.eleccion) return e;
    e.t += dt;
    const o = orden || { mx: 0, my: 0, ascensor: false };
    mover(e, dt, o);
    B.habilidad.paso(e, dt, o, rnd);
    B.captura.paso(e, o);
    plantas(e, rnd);
    B.campana.paso(e, dt);
    B.enemigos.paso(e, dt, rnd);
    B.muebles.paso(e, dt);
    B.jefes.paso(e, dt, rnd);
    B.becarios.paso(e);
    B.arma.paso(e, dt, rnd);
    botin(e, dt);
    cafe(e, dt);
    ascensor(e, dt, o);
    return e;
  };

  // Cuánto te frena una reunión: el freno de la reunión, menos lo que te protejan los auriculares.
  const frenoDe = (e) => 1 - (1 - e.aj.enemigos.reunion.frena) * (1 - e.stats.freno);

  function mover(e, dt, o) {
    const AJ = e.aj, j = e.jugador, J = AJ.jugador;
    const m = Math.hypot(o.mx, o.my), k = m > 1 ? 1 / m : 1;
    const vel = J.vel * e.stats.vel * (j.frenoT > 0 ? frenoDe(e) : 1) * B.presionDe(AJ, e.zona.id, e.stats, 'vel');
    j.vx = o.mx * k * vel;
    j.vy = m > 0.05 ? o.my * k * vel : J.deriva;
    if (Math.abs(j.vx) > 1) j.mira = j.vx > 0 ? 1 : -1;
    j.x = Math.max(AJ.pared + J.radio, Math.min(AJ.ancho - AJ.pared - J.radio, j.x + j.vx * dt));
    j.y = Math.max(e.inicio * AJ.altoPlanta + J.radio, j.y + j.vy * dt);
    if (e.jefe) j.y = Math.min(j.y, e.jefe.suelo - J.radio);   // la cinta de PRECAUCIÓN no deja pasar
    j.invulT = Math.max(0, j.invulT - dt);
    j.frenoT = Math.max(0, j.frenoT - dt);
  }

  // Al pasar a una planta nueva avisa (y si cambia de zona, también, y se ofrecen ventajas); y si la planta tiene evento, también.
  function plantas(e, rnd) {
    const p = B.plantaDe(e.aj, e.jugador.y);
    e.planta = p;
    if (p <= e.plantaMax) return;
    e.plantaMax = p;
    const z = B.zonaDe(e.aj, p);
    if (z !== e.zona) {
      e.zona = z; e.eventos.push({ tipo: 'zona', zona: z, presion: B.bajoPresion(e.aj, z.id, e.stats) });
      if (e.conVentajas) B.campana.ofrece(e, rnd);
    } else e.eventos.push({ tipo: 'planta', planta: p });
    B.campana.alEntrar(e, p);
  }

  // Recoge el botín cercano: el imán lo acerca y, si cabe en la caja, entra. La taza de café rellena el café y los paquetes
  // no ocupan sitio.
  function botin(e, dt) {
    const AJ = e.aj, j = e.jugador;
    e.avisoLlenaT = Math.max(0, e.avisoLlenaT - dt);
    for (let i = e.objetos.length - 1; i >= 0; i--) {
      const ob = e.objetos[i], dx = j.x - ob.x, dy = j.y - ob.y, d = Math.hypot(dx, dy);
      const cabe = ob.peso === 0 || e.caja.peso + ob.peso <= e.caja.cap;
      if (cabe && d < e.stats.iman && d > 0) { const v = 220 * dt / d; ob.x += dx * Math.min(1, v); ob.y += dy * Math.min(1, v); }
      if (d < AJ.recoge) recoger(e, i, ob, cabe);
      else if (ob.y < j.y - AJ.generar.detras) e.objetos.splice(i, 1);
    }
  }

  const ESPECIAL = {
    cafe(e, ob) { e.cafe = Math.min(e.cafeMax, e.cafe + e.stats.taza); e.eventos.push({ tipo: 'cafe', x: ob.x, y: ob.y }); },
    paquete(e, ob) { e.caja.paquetes.normal++; e.eventos.push({ tipo: 'paquete', x: ob.x, y: ob.y, paquete: 'normal' }); },
    paqueteJefe(e, ob) { e.caja.paquetes.jefe++; e.eventos.push({ tipo: 'paquete', x: ob.x, y: ob.y, paquete: 'jefe' }); },
  };
  // los materiales del taller tampoco ocupan sitio
  for (const t of ['tornillo', 'cable', 'chip', 'disco']) ESPECIAL[t] = (e, ob) => { e.caja.materiales[t] = (e.caja.materiales[t] || 0) + 1; e.eventos.push({ tipo: 'material', material: t, x: ob.x, y: ob.y }); };

  function recoger(e, i, ob, cabe) {
    if (ESPECIAL[ob.tipo]) { ESPECIAL[ob.tipo](e, ob); e.objetos.splice(i, 1); return; }
    if (!cabe) {
      if (e.avisoLlenaT <= 0) { e.avisoLlenaT = e.aj.avisoLlena; e.eventos.push({ tipo: 'cajaLlena' }); }
      return;
    }
    e.caja.peso += ob.peso; e.caja.valor += ob.valor; e.caja.cuenta++;
    e.objetos.splice(i, 1);
    e.eventos.push({ tipo: 'recoge', objeto: ob.tipo, valor: ob.valor, x: ob.x, y: ob.y, llena: e.caja.peso >= e.caja.cap });
  }

  // El café que se gasta por segundo en una planta (stats: lo que lo rebajan la formación y las ventajas; sin stats, lo de base).
  B.gastoCafe = function (AJ, planta, stats) {
    const s = stats || { gasto: 1, crunch: 1 }, crunch = B.zonaDe(AJ, planta).crunch ? 1 + (AJ.cafe.crunch - 1) * s.crunch : 1;
    return AJ.cafe.gasto * B.difDe(AJ, planta, 0).gasto * crunch * s.gasto * B.presionDe(AJ, B.zonaDe(AJ, planta).id, stats, 'cafe');
  };

  function cafe(e, dt) {
    e.cafe -= B.gastoCafe(e.aj, e.planta, e.stats) * dt;
    if (!e.cafeBajoAvisado && e.cafe < e.cafeMax * 0.25) { e.cafeBajoAvisado = true; e.eventos.push({ tipo: 'cafeBajo' }); }
    if (e.cafe <= 0) { e.cafe = 0; B.terminar(e, 'desmayo'); }
  }

  // Los golpes quitan café (menos con el blindaje de las ventajas); el jugador queda un momento sin poder recibir más.
  B.herirJugador = function (e, cuanto, tipo) {
    const j = e.jugador;
    if (j.invulT > 0 || e.fin) return false;
    j.invulT = e.aj.jugador.invul;
    const quita = Math.round(cuanto * (1 - (e.stats.blindaje || 0)) * 10) / 10;
    e.cafe = Math.max(0, e.cafe - quita);
    e.eventos.push({ tipo: 'golpe', x: j.x, y: j.y, cuanto: quita, por: tipo });
    return true;
  };

  // Llamar al ascensor: en una planta en auditoría no llega.
  function ascensor(e, dt, o) {
    if (e.fin) return;
    if (o.ascensor && e.ascensorT < 0) {
      if (B.campana.eventoAqui(e) === 'auditoria') { e.eventos.push({ tipo: 'auditoriaAscensor' }); return; }
      e.ascensorT = e.stats.espera; e.eventos.push({ tipo: 'ascensorLlamado' }); return;
    }
    if (e.ascensorT < 0) return;
    e.ascensorT = Math.max(0, e.ascensorT - dt);
    if (e.ascensorT === 0) B.terminar(e, 'ascensor');
  }

  // La propina de los becarios rescatados (sube con lo que vale el botín de la planta más honda).
  B.propinas = (e) => Math.round(e.rescatados * e.aj.becarios.propina * B.difDe(e.aj, e.plantaMax, 0).valor);

  // El final: con el ascensor cobras la caja, los paquetes y las propinas; desmayado, lo pierdes todo menos lo aprendido (los bichos
  // vistos para el catálogo, los jefes vencidos y, si lo arreglaste, el servidor).
  B.terminar = function (e, como) {
    if (e.fin) return;
    e.fin = como;
    const salvo = como === 'ascensor', propinas = salvo ? B.propinas(e) : 0;
    e.resultado = Object.freeze({
      como, planta: e.plantaMax, inicio: e.inicio, bajas: e.bajas, objetos: e.caja.cuenta, valorCaja: e.caja.valor, propinas,
      monedas: salvo ? e.caja.valor + propinas + e.capturasValor : 0, rescatados: e.rescatados, jefes: e.jefesVencidos,
      paquetes: salvo ? { ...e.caja.paquetes } : { normal: 0, jefe: 0 }, materiales: salvo ? { ...e.caja.materiales } : {}, jefesNuevos: salvo ? [...e.jefesNuevos] : [],
      bajasPorTipo: { ...e.bajasPorTipo }, final: e.final, segundos: Math.round(e.t),
      muebles: e.mueblesRotos, habilidades: e.habilidadUsos, combos: e.combos.length, capturas: salvo ? { ...e.capturas } : {}, secretos: e.secretosVencidos || 0,
    });
    e.eventos.push({ tipo: 'fin', como, resultado: e.resultado });
  };
})(BAS);

;
// Fans of Basement · Campaña (dominio, sin DOM ni reloj ni azar propio): la dificultad de cada planta (por zona, con la pared
// suave entre departamentos y el Legacy sin fondo), qué departamentos puedes elegir para empezar, los trucos de cada zona
// (tickets que se reabren, bugs que se duplican, apagones, todo urgente), los eventos de planta (apagón, máquina de café,
// auditoría y paquete con guardias) y las ventajas que se eligen, 1 de 3, al entrar en cada zona.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const CA = B.campana = {};

  // Lo duro que es una planta: vida de bichos y jefes, lo que quitan sus golpes, gasto de café y valor del botín. El rango (ascensos) endurece a los bichos.
  B.difDe = function (AJ, planta, rango) {
    const z = B.zonaDe(AJ, planta), k = planta - z.desde, P = AJ.difPorPlanta, S = z.sinFin || { vida: 0, gasto: 0, valor: 0, golpe: 0 };
    const r = 1 + AJ.porRango.vida * (rango || 0);
    return {
      vida: z.dif.vida * (1 + (P.vida + S.vida) * k) * r,
      gasto: z.dif.gasto * (1 + (P.gasto + S.gasto) * k),
      valor: z.dif.valor * (1 + (P.valor + S.valor) * k),
      golpe: z.dif.golpe * (1 + (P.golpe + S.golpe) * k),
    };
  };

  // Los departamentos donde puedes empezar: Marketing siempre; cada uno de los otros, si ya venciste al jefe del anterior.
  B.departamentos = (AJ, p) => AJ.zonas.map((z) => ({ id: z.id, desde: z.desde, abierto: z.desde === 0 || p.vencidos.includes(z.desde - 1) }));
  B.inicioDe = function (AJ, p, id) {
    const d = B.departamentos(AJ, p).find((q) => q.id === id);
    if (!d) return B.error('departamentoDesconocido', { id });
    if (!d.abierto) return B.error('departamentoCerrado', { id });
    return B.ok(d.desde);
  };

  const truco = (e) => (e.zona.truco === 'todo' ? 'todo' : e.zona.truco);
  const tieneTruco = (e, t) => truco(e) === t || truco(e) === 'todo';
  CA.tieneTruco = tieneTruco;
  CA.velBichos = (e) => (tieneTruco(e, 'urgente') ? e.aj.trucos.urgente.vel : 1);

  // ---------- eventos de planta ----------
  // Se decide al generar el primer tramo de cada planta: qué pasa en ella (o nada).
  CA.alGenerar = function (e, planta, rnd) {
    const AJ = e.aj, Q = AJ.eventosPlanta;
    if (planta < Q.desde || B.jefes.dePlanta(AJ, planta) || rnd() >= Q.prob) return;
    const tipo = B.sortea(Q.tipos, rnd());
    e.eventosPlanta[planta] = tipo;
    if (tipo === 'cafe') for (let i = 0; i < Q.tazas; i++) B.enemigos.soltar(e, 'cafe', 120 + i * 60, planta * AJ.altoPlanta + 200);
    if (tipo === 'paquete') guardias(e, planta, rnd);
  };
  function guardias(e, planta, rnd) {
    const AJ = e.aj, y = planta * AJ.altoPlanta + 230, x = AJ.pared + 60 + rnd() * (AJ.ancho - 2 * AJ.pared - 120);
    B.enemigos.soltar(e, 'paquete', x, y);
    for (let i = 0; i < AJ.eventosPlanta.guardias; i++) B.enemigos.crear(e, 'reunion', x + (i - 1) * 50, y - 40);
  }
  CA.eventoAqui = (e) => e.eventosPlanta[e.planta] || null;

  // ---------- apagones (truco de la Sala de Servidores y evento de planta) ----------
  function apagones(e, dt) {
    const A = e.aj.trucos.apagon, hay = tieneTruco(e, 'apagon') || CA.eventoAqui(e) === 'apagon';
    if (!hay) { e.apagon = false; e.apagonT = A.cada * 0.5; return; }
    e.apagonT -= dt;
    if (e.apagonT > 0) return;
    e.apagon = !e.apagon;
    e.apagonT = e.apagon ? A.dura : A.cada;
    if (e.apagon) e.eventos.push({ tipo: 'apagon' });
  }

  // Al entrar en una planta nueva: su evento, si tiene.
  CA.alEntrar = function (e, planta) {
    const ev = e.eventosPlanta[planta];
    if (ev) e.eventos.push({ tipo: 'eventoPlanta', evento: ev, planta });
  };

  CA.paso = function (e, dt) { apagones(e, dt); };

  // ---------- trucos al caer un bicho ----------
  // Devuelve true si el bicho «no se queda caído»: un ticket que se reabre (vuelve con media vida) o un bug que se duplica.
  CA.alCaer = function (e, en, rnd) {
    const T = e.aj.trucos;
    if (en.tipo === 'correo' && !en.reabierto && tieneTruco(e, 'tickets') && rnd() < T.tickets.prob) {
      const c = B.enemigos.crear(e, 'correo', en.x, en.y); c.reabierto = true; c.vida = c.vidaMax = Math.ceil(c.vidaMax / 2);
      e.eventos.push({ tipo: 'reabierto', x: en.x, y: en.y });
    }
    if (en.tipo === 'bug' && !en.copia && tieneTruco(e, 'bugs') && rnd() < T.bugs.prob) {
      for (const s of [-1, 1]) { const c = B.enemigos.crear(e, 'bug', en.x + s * 16, en.y); c.copia = true; c.dir = s; }
      e.eventos.push({ tipo: 'duplicado', x: en.x, y: en.y });
    }
  };

  // ---------- ventajas (1 de 3 al entrar en cada zona) ----------
  CA.ofrece = function (e, rnd) {
    const libres = e.aj.ventajas.filter((v) => !e.ventajas.includes(v.id)).map((v) => v.id), opciones = [];
    while (opciones.length < 3 && libres.length) opciones.push(libres.splice(Math.floor(rnd() * libres.length), 1)[0]);
    if (opciones.length) { e.eleccion = opciones; e.eventos.push({ tipo: 'eleccion', opciones }); }
  };

  const APLICA = {
    cafe: (e, n) => { e.cafeMax += n; e.cafe = Math.min(e.cafeMax, e.cafe + n); },
    dano: (e, n) => { e.stats.dano = Math.round(e.stats.dano * (1 + n) * 10) / 10; },
    cadencia: (e, n) => { e.stats.cadencia *= 1 - n; },
    iman: (e, n) => { e.stats.iman += n; },
    caja: (e, n) => { e.caja.cap += n; },
    blindaje: (e, n) => { e.stats.blindaje = Math.min(0.8, (e.stats.blindaje || 0) + n); },
    valor: (e, n) => { e.stats.valor += n; },
    gasto: (e, n) => { e.stats.gasto *= 1 - n; },
    rebote: (e, n) => { e.stats.rebote = (e.stats.rebote || 0) + n; },
    espera: (e, n) => { e.stats.espera = Math.max(1, e.stats.espera - n); },
  };

  // Elegir una de las ventajas ofrecidas: se aplica al momento y la bajada sigue.
  B.elegirVentaja = function (e, id) {
    if (!e.eleccion) return B.error('nadaQueElegir');
    if (!e.eleccion.includes(id)) return B.error('noOfrecida', { id });
    const v = e.aj.ventajas.find((q) => q.id === id);
    for (const k of Object.keys(v.ef)) APLICA[k](e, v.ef[k]);
    e.ventajas.push(id);
    e.eleccion = null;
    e.eventos.push({ tipo: 'ventaja', id });
    combos(e);
    return B.ok(id);
  };

  // El combo que formaría esta ventaja con las que ya tienes (o null).
  CA.comboCon = (e, id) => e.aj.combos.find((c) => c.de.includes(id) && c.de.every((x) => x === id || e.ventajas.includes(x)) && !e.combos.includes(c.id)) || null;
  // Si ya tienes las dos ventajas de un combo, se juntan: sus efectos se suman.
  function combos(e) {
    for (const c of e.aj.combos) {
      if (e.combos.includes(c.id) || !c.de.every((x) => e.ventajas.includes(x))) continue;
      for (const k of Object.keys(c.ef)) APLICA[k](e, c.ef[k]);
      e.combos.push(c.id);
      e.eventos.push({ tipo: 'combo', id: c.id, nombre: c.nombre });
    }
  }
})(BAS);

;
// Fans of Basement · Enemigos (dominio): los bichos de la oficina. Bugs que corretean y te persiguen si te acercas, correos
// «RE: RE: URGENTE» que te siguen y al romperse se parten en dos, reuniones grandes y lentas que, si te tocan, te frenan, y los
// raros del catálogo (el dorado que huye, el spam de Soporte y el bug crítico de QA). Salen por tramos (ninguno nuevo mientras hay
// un jefe), con la vida de su zona (campana.js), se borran al quedar muy arriba y sueltan botín al caer (las reuniones, a veces,
// un paquete de mensajería). Al caer, los trucos de la zona pueden reabrir un ticket o duplicar un bug.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const E = B.enemigos = {};

  E.crear = function (e, tipo, x, y) {
    const AJ = e.aj, d = AJ.enemigos[tipo], planta = B.plantaDe(AJ, y);
    const vida = Math.round(d.vida * B.difDe(AJ, planta, e.rango).vida);
    const en = { id: e.ids++, tipo, x, y, vida, vidaMax: vida, radio: d.radio, fase: (x * 7 + y) % 6.28, dir: x < AJ.ancho / 2 ? 1 : -1, golpeT: 0 };
    e.enemigos.push(en);
    return en;
  };

  // Elige qué sale en esta planta según los pesos de los enemigos ya abiertos.
  function eligeTipo(AJ, planta, r) {
    const tipos = Object.keys(AJ.enemigos).filter((t) => AJ.enemigos[t].desde <= planta && AJ.enemigos[t].peso > 0);
    const total = tipos.reduce((s, t) => s + AJ.enemigos[t].peso, 0);
    let x = r * total;
    for (const t of tipos) { x -= AJ.enemigos[t].peso; if (x <= 0) return t; }
    return tipos[tipos.length - 1];
  }

  // Un raro, a veces: los que pueden salir en esta planta (y en su zona, si solo salen en una).
  function eligeRaro(e, planta, rnd) {
    const AJ = e.aj, zona = B.zonaDe(AJ, planta).id;
    for (const t of Object.keys(AJ.enemigos)) {
      const d = AJ.enemigos[t];
      if (d.raro && d.desde <= planta && (!d.solo || d.solo === zona || zona === 'legacy') && rnd() < d.raro) return t;
    }
    return null;
  }

  E.raroDe = eligeRaro;
  E.densidad = (AJ, planta) => Math.min(AJ.generar.max, AJ.generar.base + AJ.generar.porPlanta * planta);

  // Va llenando el pozo por debajo del jugador, tramo a tramo.
  function generar(e, rnd) {
    const AJ = e.aj, G = AJ.generar;
    while (e.generadoHasta < e.jugador.y + G.delante) {
      const y = e.generadoHasta, planta = B.plantaDe(AJ, y);
      if (y % AJ.altoPlanta < G.tramo) { B.becarios.alGenerar(e, planta, rnd); B.campana.alGenerar(e, planta, rnd); B.muebles.alGenerar(e, planta, rnd); }   // planta nueva
      if (!e.jefe && e.enemigos.length < G.maxActivos) tramo(e, planta, y, rnd);
      e.generadoHasta += G.tramo;
    }
  }
  function tramo(e, planta, y, rnd) {
    const AJ = e.aj, x = () => AJ.pared + 20 + rnd() * (AJ.ancho - 2 * AJ.pared - 40);
    const raro = eligeRaro(e, planta, rnd);
    if (raro) { E.crear(e, raro, x(), y + rnd() * AJ.generar.tramo); return; }
    if (rnd() < E.densidad(AJ, planta)) E.crear(e, eligeTipo(AJ, planta, rnd()), x(), y + rnd() * AJ.generar.tramo);
  }

  const MOVER = {
    bug(e, en, d, dt, cerca, v) {
      if (cerca) return hacia(e, en, d.vel * 1.3 * v, dt);
      en.x += en.dir * d.vel * v * dt; en.y += Math.sin(e.t * 3 + en.fase) * 12 * dt;
    },
    correo(e, en, d, dt, cerca, v) { if (cerca) hacia(e, en, d.vel * v, dt); else en.y += Math.sin(e.t * 2 + en.fase) * 10 * dt; },
    reunion(e, en, d, dt, cerca, v) { en.x += en.dir * d.vel * v * dt; en.y += Math.sin(e.t + en.fase) * 6 * dt; },
    // el dorado huye de ti si te acercas
    dorado(e, en, d, dt, cerca, v) {
      const dx = en.x - e.jugador.x, dy = en.y - e.jugador.y, m = Math.hypot(dx, dy) || 1;
      if (m < d.huye) { en.x += dx / m * d.vel * v * dt; en.y += dy / m * d.vel * 0.6 * v * dt; } else en.x += en.dir * 30 * dt;
    },
  };
  MOVER.miniCorreo = MOVER.correo;
  MOVER.spam = MOVER.correo;
  MOVER.critico = MOVER.bug;

  function hacia(e, en, vel, dt) {
    const dx = e.jugador.x - en.x, dy = e.jugador.y - en.y, m = Math.hypot(dx, dy) || 1;
    en.x += dx / m * vel * dt; en.y += dy / m * vel * dt;
    if (Math.abs(dx) > 1) en.dir = dx > 0 ? 1 : -1;
  }

  // Rebota en las paredes del pozo.
  function paredes(AJ, en) {
    const min = AJ.pared + en.radio, max = AJ.ancho - AJ.pared - en.radio;
    if (en.x < min) { en.x = min; en.dir = 1; }
    if (en.x > max) { en.x = max; en.dir = -1; }
  }

  function tocar(e, en, d) {
    const j = e.jugador, r = en.radio + e.aj.jugador.radio;
    if (!d.golpe || (j.x - en.x) ** 2 + (j.y - en.y) ** 2 > r * r) return;
    if (d.frena) { if (j.frenoT <= 0) e.eventos.push({ tipo: 'frenado', x: j.x, y: j.y }); j.frenoT = d.frenaT; }
    B.herirJugador(e, d.golpe * B.difDe(e.aj, e.planta, 0).golpe, en.tipo);
  }

  E.paso = function (e, dt, rnd) {
    generar(e, rnd);
    const AJ = e.aj, j = e.jugador, v = B.campana.velBichos(e);
    for (let i = e.enemigos.length - 1; i >= 0; i--) {
      const en = e.enemigos[i], d = AJ.enemigos[en.tipo];
      if (en.y < j.y - AJ.generar.detras) { e.enemigos.splice(i, 1); continue; }
      const cerca = d.persigue > 0 && (j.x - en.x) ** 2 + (j.y - en.y) ** 2 < d.persigue * d.persigue;
      en.golpeT = Math.max(0, en.golpeT - dt);
      if (B.habilidad.congelados(e)) continue;   // la Reunión de emergencia: nadie se mueve ni hace daño
      en.lentoT = Math.max(0, (en.lentoT || 0) - dt);
      MOVER[en.tipo](e, en, d, dt, cerca, en.lentoT > 0 ? v * en.lento : v);
      paredes(AJ, en);
      tocar(e, en, d);
    }
  };

  // Un disparo le da: si se queda sin vida cae, suelta su botín (y a veces una taza de café) y, si es un correo, se parte en dos.
  E.herir = function (e, en, dano, rnd, critico) {
    en.vida -= dano; en.golpeT = 0.12;
    e.eventos.push({ tipo: 'impacto', x: en.x, y: en.y, dano, critico: !!critico });
    if (en.vida > 0) return false;
    const i = e.enemigos.indexOf(en);
    if (i >= 0) e.enemigos.splice(i, 1);
    morir(e, en, rnd);
    return true;
  };

  function morir(e, en, rnd) {
    const AJ = e.aj, d = AJ.enemigos[en.tipo];
    e.bajas++;
    e.bajasPorTipo[en.tipo] = (e.bajasPorTipo[en.tipo] || 0) + 1;
    e.eventos.push({ tipo: 'baja', x: en.x, y: en.y, enemigo: en.tipo, raro: !!d.raro });
    for (let k = 0; k < (d.botinX || 1) && d.botin; k++) soltar(e, d.botin, en.x + (k % 4 - 1.5) * 10, en.y + Math.floor(k / 4) * 10);
    if (rnd() < AJ.probCafe) soltar(e, 'cafe', en.x + 8, en.y);
    if (en.tipo === 'reunion' && rnd() < AJ.probPaquete * (e.stats.paquete || 1)) soltar(e, 'paquete', en.x - 10, en.y);
    if (d.divide) {
      for (const s of [-1, 1]) E.crear(e, d.divide, en.x + s * 10, en.y).dir = s;
      e.eventos.push({ tipo: 'divide', x: en.x, y: en.y });
    }
    B.campana.alCaer(e, en, rnd);
  }

  // Suelta botín: vale lo de su zona, lo de tus mejoras y, en una planta en auditoría, el doble.
  function soltar(e, tipo, x, y) {
    const AJ = e.aj, o = AJ.objetos[tipo], planta = B.plantaDe(AJ, y);
    const auditoria = e.eventosPlanta[planta] === 'auditoria' ? AJ.eventosPlanta.valorAuditoria : 1;
    const valor = Math.round(o.valor * B.difDe(AJ, planta, 0).valor * e.stats.valor * auditoria);
    e.objetos.push({ id: e.ids++, tipo, x, y, valor, peso: o.peso });
  }
  E.soltar = soltar;
})(BAS);

;
// Fans of Basement · Jefes (dominio): uno en la última planta de cada zona y después cada 5 plantas. Al llegar a su planta sale
// por debajo de ti y una cinta de PRECAUCIÓN cierra el paso hasta que cae. Cada uno ataca a su manera: el Jefe de Producto
// dispara diapositivas y se tapa con un escudo de PowerPoint, Recursos Humanos lanza sellos de DESPEDIDO en abanico, el Bug de
// Lanzamiento invoca bugs, el Consejo de Accionistas suelta un anillo de monedas y el CEO (el último, en Dirección) alterna
// sellos y bugs: al vencerlo, el servidor queda arreglado. Al caer suelta tazas y un paquete: el del jefe
// la primera vez que lo vences en esa planta; uno normal si ya lo habías vencido.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const J = B.jefes = {};

  // Qué jefe hay en una planta ({ id, vuelta }) o null.
  J.dePlanta = function (AJ, planta) {
    const Q = AJ.jefes;
    if (planta < Q.primera || (planta - Q.primera) % Q.cada) return null;
    const k = (planta - Q.primera) / Q.cada;
    return { id: Q.orden[k % Q.orden.length], vuelta: Math.floor(k / Q.orden.length) };
  };

  function crear(e, planta, cual) {
    const AJ = e.aj, d = AJ.jefes[cual.id], suelo = (planta + 1) * AJ.altoPlanta;
    const dif = B.difDe(AJ, planta, 0), vida = Math.round(d.vida * dif.vida * (1 + AJ.jefes.vidaPorVuelta * cual.vuelta) * (1 + AJ.jefes.vidaPorRango * e.rango));
    e.jefe = { id: cual.id, planta, suelo, golpe: dif.golpe, x: AJ.ancho / 2, y: Math.min(suelo - 70, e.jugador.y + 160), vida, vidaMax: vida, radio: d.radio,
      dir: 1, ataqueT: 1.5, escudoT: 0, escudoCadaT: d.escudoCada || 0, golpeT: 0, fase: 1 };
    e.jefesVistos[planta] = true;
    e.eventos.push({ tipo: 'jefe', id: cual.id, nombre: d.nombre });
  }

  function aparecer(e) {
    const AJ = e.aj, p = e.planta, cual = J.dePlanta(AJ, p);
    if (e.jefesVistos[p] || e.jefe || e.jugador.y < p * AJ.altoPlanta + 140) return;
    if (cual) { crear(e, p, cual); return; }
    const sec = J.secretoAqui(e, p);
    if (sec) { e.secretosVistos.push(sec); crear(e, p, { id: sec, vuelta: 0 }); }
  }

  // El jefe secreto que sale en esta planta (o null): el de su zona, si se cumple su condición y no ha salido ya en esta bajada.
  J.secretoAqui = function (e, planta) {
    const AJ = e.aj, zona = B.zonaDe(AJ, planta).id;
    return J.secretos(AJ).find((id) => {
      const c = AJ.jefes[id].secreto;
      return c.zona === zona && !e.secretosVistos.includes(id) && (!c.rescatados || e.rescatados >= c.rescatados)
        && (!c.muebles || e.mueblesRotos >= c.muebles) && (!c.apagon || e.apagon);
    }) || null;
  };
  J.secretos = (AJ) => Object.keys(AJ.jefes).filter((id) => AJ.jefes[id] && AJ.jefes[id].secreto);

  function mover(e, jf, d, dt) {
    const AJ = e.aj, min = AJ.pared + jf.radio, max = AJ.ancho - AJ.pared - jf.radio;
    jf.x += jf.dir * d.vel * furia(AJ, jf, 'vel') * dt;
    if (jf.x < min) { jf.x = min; jf.dir = 1; }
    if (jf.x > max) { jf.x = max; jf.dir = -1; }
    const jy = e.jugador.y, debajo = jy + 115 <= jf.suelo - 60;   // se pone por debajo de ti; si no cabe, por encima
    const quiere = Math.max(jf.planta * AJ.altoPlanta + 80, Math.min(jf.suelo - 60, debajo ? jy + 115 : jy - 115));
    jf.y += (quiere - jf.y) * Math.min(1, dt * 1.5);
  }

  function disparar(e, jf, ang, b, tipo) {
    e.proyectiles.push({ x: jf.x, y: jf.y, vx: Math.cos(ang) * b.vel, vy: Math.sin(ang) * b.vel, dano: b.dano * jf.golpe, radio: b.radio, tipo, vida: 4 });
  }
  const angAl = (e, jf) => Math.atan2(e.jugador.y - jf.y, e.jugador.x - jf.x);

  const ATAQUE = {
    producto(e, jf, d) { disparar(e, jf, angAl(e, jf), d.bala, 'diapositiva'); },
    // los secretos usan los ataques de otros jefes (patron); la impresora alterna bugs y folios
    impresora(e, jf, d) { jf.turno = !jf.turno; if (jf.turno) ATAQUE.lanzamiento(e, jf, d); else ATAQUE.producto(e, jf, d); },
    rrhh(e, jf, d) { const a = angAl(e, jf); for (let i = 0; i < d.abanico; i++) disparar(e, jf, a + (i - (d.abanico - 1) / 2) * 0.32, d.bala, 'sello'); },
    lanzamiento(e, jf, d) { for (let i = 0; i < d.invoca; i++) B.enemigos.crear(e, 'bug', jf.x + (i ? 30 : -30), jf.y - 10).dir = i ? 1 : -1; },
    // el CEO alterna: un abanico de sellos y, al siguiente ataque, dos bugs
    // el CEO: alterna sellos y bugs; en la fase 2 añade el anillo de monedas; en la 3 deja los bugs y alterna sellos y anillo
    ceo(e, jf, d) {
      const lista = jf.fase >= 3 ? [ATAQUE.rrhh, ATAQUE.accionistas] : jf.fase === 2 ? [ATAQUE.rrhh, ATAQUE.lanzamiento, ATAQUE.accionistas] : [ATAQUE.rrhh, ATAQUE.lanzamiento];
      jf.turno = ((jf.turno || 0) + 1) % lista.length;
      lista[jf.turno](e, jf, d);
    },
    accionistas(e, jf, d) { const a0 = e.t; for (let i = 0; i < d.anillo; i++) disparar(e, jf, a0 + i * Math.PI * 2 / d.anillo, d.bala, 'moneda'); },
  };

  function escudo(jf, d, dt) {
    if (!d.escudoCada) return;
    jf.escudoT = Math.max(0, jf.escudoT - dt);
    jf.escudoCadaT -= dt;
    if (jf.escudoCadaT <= 0) { jf.escudoCadaT = d.escudoCada; jf.escudoT = d.escudo; }
  }

  function atacar(e, jf, d, dt) {
    jf.ataqueT -= dt;
    if (jf.ataqueT > 0) return;
    jf.ataqueT = d.cada * furia(e.aj, jf, 'cada');
    ATAQUE[d.patron || jf.id](e, jf, d);
    e.eventos.push({ tipo: 'ataqueJefe', id: jf.id, x: jf.x, y: jf.y });
  }

  function tocar(e, jf, d) {
    const j = e.jugador, r = jf.radio + e.aj.jugador.radio;
    if ((j.x - jf.x) ** 2 + (j.y - jf.y) ** 2 <= r * r) B.herirJugador(e, d.golpe * jf.golpe, 'jefe');
  }

  // Los proyectiles de los jefes: vuelan en línea recta y, si te dan, quitan café.
  function proyectiles(e, dt) {
    const j = e.jugador, rj = e.aj.jugador.radio;
    for (let i = e.proyectiles.length - 1; i >= 0; i--) {
      const p = e.proyectiles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt;
      const r = p.radio + rj, da = (p.x - j.x) ** 2 + (p.y - j.y) ** 2 <= r * r;
      if (da) B.herirJugador(e, p.dano, p.tipo);
      if (da || p.vida <= 0) e.proyectiles.splice(i, 1);
    }
  }

  J.paso = function (e, dt, rnd) {
    aparecer(e);
    proyectiles(e, dt);
    derrumbe(e, dt, rnd);
    const jf = e.jefe;
    if (!jf) return;
    const d = e.aj.jefes[jf.id];
    jf.golpeT = Math.max(0, jf.golpeT - dt);
    if (B.habilidad.congelados(e)) return;
    mover(e, jf, d, dt);
    escudo(jf, d, dt);
    atacar(e, jf, d, dt);
    tocar(e, jf, d);
  };

  // Una grapa le da. Con el escudo puesto no le hace nada.
  J.herir = function (e, dano, critico) {
    const jf = e.jefe;
    if (!jf) return false;
    if (jf.escudoT > 0) { e.eventos.push({ tipo: 'bloqueado', x: jf.x, y: jf.y }); return false; }
    jf.vida -= dano; jf.golpeT = 0.12;
    e.eventos.push({ tipo: 'impacto', x: jf.x, y: jf.y, dano, critico: !!critico });
    if (jf.vida <= 0) morir(e, jf); else fase(e, jf);
    return true;
  };

  // Cuánto multiplica la furia de su fase (1 en la primera).
  const furia = (AJ, jf, k) => AJ.jefes.furia[k] ** (jf.fase - 1);
  // Al bajar la vida de cada umbral de sus fases, el jefe pasa a la siguiente y ataca enseguida.
  function fase(e, jf) {
    const um = e.aj.jefes[jf.id].fases || e.aj.jefes.fases, n = 1 + um.filter((u) => jf.vida <= jf.vidaMax * u).length;
    if (n <= jf.fase) return;
    jf.fase = n; jf.ataqueT = Math.min(jf.ataqueT, 0.6);
    e.eventos.push({ tipo: 'fase', id: jf.id, fase: n, x: jf.x, y: jf.y });
  }

  // El derrumbe tras vencer al CEO: caen escombros cerca de ti hasta que llega el ascensor (que viene solo).
  function derrumbe(e, dt, rnd) {
    if (!e.derrumbe || e.fin) return;
    const D = e.aj.jefes.derrumbe, j = e.jugador;
    e.derrumbe.t -= dt;
    if (e.derrumbe.t > 0) return;
    e.derrumbe.t = D.cada;
    e.proyectiles.push({ x: j.x + (rnd() - 0.5) * 220, y: j.y - 330, vx: 0, vy: D.vel, dano: D.dano * B.difDe(e.aj, e.planta, 0).golpe, radio: D.radio, tipo: 'escombro', vida: 3 });
  }

  // El premio de un jefe secreto: paquetes del jefe, discos de oro y monedas (todo a la caja: solo cuenta si subes a salvo).
  function premioSecreto(e, jf) {
    const S = e.aj.jefes.secretoPremio;
    for (let i = 0; i < S.paquetes; i++) B.enemigos.soltar(e, 'paqueteJefe', jf.x + (i - 0.5) * 30, jf.y + 30);
    for (let i = 0; i < S.discos; i++) B.enemigos.soltar(e, 'disco', jf.x + (i - 1) * 16, jf.y + 50);
    e.caja.valor += S.monedas;
    e.secretosVencidos = (e.secretosVencidos || 0) + 1;
    e.eventos.push({ tipo: 'jefeSecreto', id: jf.id, nombre: e.aj.jefes[jf.id].nombre, x: jf.x, y: jf.y });
  }

  function morir(e, jf) {
    const P = e.aj.jefes.premio, d = e.aj.jefes[jf.id];
    e.jefe = null;
    e.jefesVencidos++; e.bajas++;
    e.bajasPorTipo[jf.id] = (e.bajasPorTipo[jf.id] || 0) + 1;
    for (let i = 0; i < P.tazas; i++) B.enemigos.soltar(e, 'taza', jf.x + (i - 1) * 24, jf.y);
    if (d.secreto) premioSecreto(e, jf);   // los secretos no abren departamentos: dan su propio premio
    else {
      const primera = !e.vencidos.includes(jf.planta);
      if (primera) e.jefesNuevos.push(jf.planta);
      B.enemigos.soltar(e, primera ? 'paqueteJefe' : 'paquete', jf.x, jf.y - 26);
    }
    B.muebles.botinJefe(e, jf.x, jf.y);
    e.eventos.push({ tipo: 'jefeVencido', id: jf.id, x: jf.x, y: jf.y, nombre: e.aj.jefes[jf.id].nombre });
    if (jf.planta === e.aj.final && !e.final) {   // el CEO: servidor arreglado, y el edificio se viene abajo
      e.final = true; e.derrumbe = { t: 1 };
      if (e.ascensorT < 0) e.ascensorT = e.aj.jefes.derrumbe.espera;
      e.eventos.push({ tipo: 'final' });
    }
  }
})(BAS);

;
// Fans of Basement · Becarios atrapados (dominio): en algunas plantas hay un becario atrapado (en la fotocopiadora o en una
// reunión eterna) pidiendo ayuda. Si lo tocas, lo rescatas: te sigue y dispara solo durante la bajada (hasta 3 a la vez), y si
// subes a salvo te da una propina. En las plantas con jefe no hay becarios.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const BC = B.becarios = {};

  // Se llama al generar el primer tramo de cada planta.
  BC.alGenerar = function (e, planta, rnd) {
    const AJ = e.aj, Q = AJ.becarios;
    if (planta < Q.desde || B.jefes.dePlanta(AJ, planta) || rnd() >= Q.prob) return;
    const x = AJ.pared + 40 + rnd() * (AJ.ancho - 2 * AJ.pared - 80), y = planta * AJ.altoPlanta + 160 + rnd() * 150;
    e.becarios.push({ id: e.ids++, x, y, trampa: rnd() < 0.5 ? 'fotocopiadora' : 'reunion' });
  };

  BC.paso = function (e) {
    const AJ = e.aj, j = e.jugador, r = AJ.becarios.radio + AJ.jugador.radio;
    for (let i = e.becarios.length - 1; i >= 0; i--) {
      const b = e.becarios[i];
      if ((b.x - j.x) ** 2 + (b.y - j.y) ** 2 <= r * r) { e.becarios.splice(i, 1); rescatar(e, b); }
      else if (b.y < j.y - AJ.generar.detras) e.becarios.splice(i, 1);
    }
  };

  function rescatar(e, b) {
    const Q = e.aj.becarios;
    e.rescatados++;
    const ayuda = e.ayudantes.filter((a) => a.tipo === 'becario').length < Q.max;
    if (ayuda) B.arma.nuevoAyudante(e, 'becario', { dano: e.stats.dano * Q.dano, cadencia: Q.cadencia, alcance: Q.alcance }, b);
    e.eventos.push({ tipo: 'rescate', x: b.x, y: b.y, ayuda });
  }
})(BAS);

;
// Fans of Basement · Arma (dominio): tu arma dispara sola, cada `cadencia` segundos, al enemigo (o jefe) más cercano que esté
// dentro del alcance. Cada arma dispara a su manera (ajustes.js, armas): la grapadora, una grapa (o varias en abanico con la
// Grapadora doble); el lanzaclips, tres clips en abanico; el taladro atraviesa a varios; el extintor explota y daña a todos los de
// alrededor; el ratón inalámbrico rebota de bicho en bicho. Y las de la 0.5.0: la cinta y el proyector frenan al bicho tocado, la
// impresora dispara en ráfaga, la trituradora es de cerca, el router dispara en círculo, el sello cae al momento en el sitio del
// blanco y la taza lanzacafé te devuelve café por cada bicho que tumba. Los ayudantes (tu mascota de oficina y los becarios rescatados) te
// siguen y disparan grapas normales, cada uno con su daño, cadencia y alcance; el Dron de pizza, además, suelta tazas de café.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const A = B.arma = {};
  const SITIOS = [{ x: -28, y: -24 }, { x: 28, y: -22 }, { x: -32, y: 20 }, { x: 32, y: 20 }];

  // El blanco más cercano a (x, y) dentro de `alcance` (distancias al cuadrado, sin raíz). Cuenta el jefe. `menos` = ids a saltar.
  A.objetivo = function (e, x, y, alcance, menos) {
    const px = x == null ? e.jugador.x : x, py = y == null ? e.jugador.y : y;
    let mejor = null, md = (alcance || e.stats.alcance) ** 2;
    const mira = (b, id) => { if (menos && menos.includes(id)) return; const d = (b.x - px) ** 2 + (b.y - py) ** 2; if (d < md) { md = d; mejor = b; } };
    for (const en of e.enemigos) mira(en, en.id);
    if (e.jefe) mira(e.jefe, 'jefe');
    if (!mejor) for (const m of e.muebles) mira(m, 'm' + m.id);   // los muebles, solo si no hay nadie más a tiro
    return mejor;
  };
  const esMueble = (e, b) => e.muebles.includes(b);
  const idDe = (e, b) => (b === e.jefe ? 'jefe' : esMueble(e, b) ? 'm' + b.id : b.id);

  A.nuevoAyudante = function (e, tipo, datos, desde) {
    const j = e.jugador, sitio = SITIOS[e.ayudantes.length % SITIOS.length], o = desde || { x: j.x + sitio.x, y: j.y + sitio.y };
    e.ayudantes.push({ tipo, id: datos.id || tipo, x: o.x, y: o.y, off: sitio, dano: datos.dano, cadencia: datos.cadencia,
      alcance: datos.alcance, t: 0.5, cafeCada: datos.cafeCada || 0, cafeT: datos.cafeCada || 0, bala: datos.bala || null });
  };

  // Una bala: lo que haga al chocar depende de su arma (atraviesa, area, rebotes, lento, cafe). `retraso` = espera pegada al
  // jugador antes de salir (las ráfagas).
  function bala(e, x, y, ang, dano, quien, arma, retraso, critico) {
    const W = e.aj.arma, a = arma || {}, vel = W.velBala * (a.vel || 1);
    e.balas.push({ x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, vida: W.vidaBala / (a.vel || 1), dano, quien, arma: a.id || 'grapadora',
      atraviesa: a.atraviesa || 1, area: a.area || 0, rebotes: (a.rebotes || 0) + (quien === 'jugador' ? e.stats.rebote || 0 : 0), tocados: [],
      lento: a.lento || null, cafe: a.cafe || 0, retraso: retraso || 0, critico: !!critico });
  }

  // Hacia dónde sale cada una de las n balas: en abanico hacia el blanco o, el router, repartidas en círculo.
  A.angulos = function (a, ang, n) {
    if (a.circulo) return Array.from({ length: n }, (_, i) => ang + i * 2 * Math.PI / n);
    const abre = a.abanico || 0.14;
    return Array.from({ length: n }, (_, i) => ang + (i - (n - 1) / 2) * abre / Math.max(1, n / 3));
  };

  function disparaJugador(e, rnd) {
    const j = e.jugador, a = e.stats.arma || {}, en = A.objetivo(e, null, null, e.stats.alcance * (a.alcance || 1));
    if (!en) return false;
    const ang = Math.atan2(en.y - j.y, en.x - j.x), K = e.aj.critico, critico = rnd() < K.prob + (e.stats.critico || 0), dano = e.stats.dano * (critico ? K.mult : 1);
    if (a.directo) explota(e, { x: en.x, y: en.y, area: a.area, dano, critico }, rnd, a.id);
    else {
      const lista = A.angulos(a, ang, (a.balas || 1) * e.stats.multi);
      for (let k = 0; k < (a.rafaga || 1); k++) for (const g of lista) bala(e, j.x, j.y, g, dano, 'jugador', a, k * (a.entre || 0), critico);
    }
    j.mira = en.x >= j.x ? 1 : -1;
    e.eventos.push({ tipo: 'disparo', x: j.x, y: j.y, ang, arma: a.id || 'grapadora' });
    return true;
  }

  // El disparo de un ayudante: una grapa, o lo que digan los talentos de un compañero (varias, que frenan, atraviesan, explotan…).
  function dispara(e, a, ang) {
    if (!a.bala) { bala(e, a.x, a.y, ang, a.dano, a.tipo); return; }
    for (const g of A.angulos(a.bala, ang, a.bala.balas || 1)) bala(e, a.x, a.y, g, a.dano, a.tipo, a.bala);
  }

  // Cada ayudante se va colocando a su sitio junto al jugador y dispara cuando le toca.
  function ayudante(e, a, dt) {
    const j = e.jugador, k = Math.min(1, dt * 5);
    a.x += (j.x + a.off.x - a.x) * k; a.y += (j.y + a.off.y - a.y) * k;
    a.t -= dt;
    if (a.t <= 0) {
      const en = A.objetivo(e, a.x, a.y, a.alcance);
      if (en) { dispara(e, a, Math.atan2(en.y - a.y, en.x - a.x)); a.t = a.cadencia; }
    }
    if (!a.cafeCada) return;
    a.cafeT -= dt;
    if (a.cafeT <= 0) { a.cafeT = a.cafeCada; B.enemigos.soltar(e, 'cafe', a.x, a.y + 10); e.eventos.push({ tipo: 'dronCafe', x: a.x, y: a.y }); }
  }

  const herir = (e, blanco, dano, rnd, critico) => (blanco === e.jefe ? B.jefes.herir(e, dano, critico) : esMueble(e, blanco) ? B.muebles.herir(e, blanco, dano, rnd, critico) : B.enemigos.herir(e, blanco, dano, rnd, critico));

  // El extintor y el sello: daña a todo lo que esté en su área.
  function explota(e, b, rnd, arma) {
    const r2 = b.area * b.area, cerca = (q) => (q.x - b.x) ** 2 + (q.y - b.y) ** 2 <= r2;
    for (const en of e.enemigos.filter(cerca)) B.enemigos.herir(e, en, b.dano, rnd, b.critico);
    for (const m of e.muebles.filter(cerca)) B.muebles.herir(e, m, b.dano, rnd, b.critico);
    if (e.jefe && (e.jefe.x - b.x) ** 2 + (e.jefe.y - b.y) ** 2 <= (b.area + e.jefe.radio) ** 2) B.jefes.herir(e, b.dano, b.critico);
    e.eventos.push({ tipo: 'explosion', x: b.x, y: b.y, radio: b.area, arma: arma || b.arma });
  }

  // El ratón: salta al bicho más cercano que no haya tocado todavía.
  function rebota(e, b) {
    const sig = A.objetivo(e, b.x, b.y, 170, b.tocados);
    if (!sig) return false;
    const vel = Math.hypot(b.vx, b.vy), ang = Math.atan2(sig.y - b.y, sig.x - b.x);
    b.vx = Math.cos(ang) * vel; b.vy = Math.sin(ang) * vel; b.vida = e.aj.arma.vidaBala; b.rebotes--;
    return true;
  }

  // Lo que la bala deja en un bicho (no en el jefe): lo frena un rato y, si lo tumba, te devuelve café.
  function deja(e, b, en, muerto) {
    if (b.lento && !muerto) { en.lento = b.lento[0]; en.lentoT = b.lento[1]; }
    if (b.cafe && muerto) { e.cafe = Math.min(e.cafeMax, e.cafe + b.cafe); e.eventos.push({ tipo: 'cafeArma', x: en.x, y: en.y }); }
  }

  // Qué pasa cuando la bala toca a alguien. Devuelve true si la bala desaparece.
  function golpe(e, b, blanco, rnd) {
    if (b.area) { explota(e, b, rnd); return true; }
    b.tocados.push(idDe(e, blanco));
    const bicho = blanco !== e.jefe && !esMueble(e, blanco), muerto = herir(e, blanco, b.dano, rnd, b.critico);
    if (bicho) deja(e, b, blanco, muerto);
    if (b.rebotes > 0 && rebota(e, b)) return false;
    b.atraviesa--;
    return b.atraviesa <= 0;
  }

  function blancoEn(e, b) {
    const r = e.aj.arma.radioBala, jf = e.jefe;
    if (jf && !b.tocados.includes('jefe') && (jf.x - b.x) ** 2 + (jf.y - b.y) ** 2 <= (jf.radio + r) ** 2) return jf;
    const toca = (q, id) => !b.tocados.includes(id) && (q.x - b.x) ** 2 + (q.y - b.y) ** 2 <= (q.radio + r) ** 2;
    return e.enemigos.find((en) => toca(en, en.id)) || e.muebles.find((m) => toca(m, 'm' + m.id)) || null;
  }

  A.paso = function (e, dt, rnd) {
    e.armaT = Math.max(0, e.armaT - dt);
    if (e.armaT === 0 && disparaJugador(e, rnd)) e.armaT = e.stats.cadencia;
    for (const a of e.ayudantes) ayudante(e, a, dt);
    for (let i = e.balas.length - 1; i >= 0; i--) {
      const b = e.balas[i];
      if (b.retraso > 0) { b.retraso -= dt; b.x = e.jugador.x; b.y = e.jugador.y; continue; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.vida -= dt;
      const blanco = b.vida > 0 ? blancoEn(e, b) : null;
      if (b.vida <= 0 || (blanco && golpe(e, b, blanco, rnd))) e.balas.splice(i, 1);
    }
  };
})(BAS);

;
// Fans of Basement · Muebles (dominio): taquillas, fotocopiadoras, máquinas de café y racks viejos pegados a las paredes de las
// plantas. No atacan ni se mueven: tu arma les dispara cuando no hay bichos cerca y, al romperse, sueltan materiales para el
// taller (tornillos, cables, chips y discos, mejores cuanto más abajo). Los materiales van a la caja sin ocupar sitio y solo
// cuentan si subes a salvo. Los jefes también sueltan algunos al caer. Las cifras están en ajustes.js (muebles, materiales).
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const M = B.muebles = {};

  // Al generar una planta nueva: a veces, un mueble pegado a la pared izquierda o derecha.
  M.alGenerar = function (e, planta, rnd) {
    const AJ = e.aj, D = AJ.muebles;
    if (planta < 1 || rnd() >= D.prob) return;
    const tipos = Object.keys(D.tipos).filter((t) => (D.tipos[t].desde || 0) <= planta), tipo = tipos[Math.min(tipos.length - 1, Math.floor(rnd() * tipos.length))];
    const d = D.tipos[tipo], izq = rnd() < 0.5, vida = Math.round(d.vida * B.difDe(AJ, planta, e.rango).vida);
    const x = izq ? AJ.pared + d.radio + 4 : AJ.ancho - AJ.pared - d.radio - 4, y = (planta + 1) * AJ.altoPlanta - d.radio - 14;
    e.muebles.push({ id: e.ids++, tipo, x, y, vida, vidaMax: vida, radio: d.radio, golpeT: 0 });
  };

  // Un disparo le da; si se rompe, suelta sus materiales. Devuelve true si se ha roto.
  M.herir = function (e, m, dano, rnd, critico) {
    m.vida -= dano; m.golpeT = 0.12;
    e.eventos.push({ tipo: 'impacto', x: m.x, y: m.y, dano, critico: !!critico });
    if (m.vida > 0) return false;
    e.muebles.splice(e.muebles.indexOf(m), 1);
    e.mueblesRotos++;
    e.eventos.push({ tipo: 'mueble', x: m.x, y: m.y, mueble: m.tipo });
    suelta(e, m, rnd);
    return true;
  };

  // Lo que suelta según la planta: cada material, entre su mínimo y su máximo, desde su planta (y con su probabilidad).
  function suelta(e, m, rnd) {
    const AJ = e.aj, planta = B.plantaDe(AJ, m.y), S = AJ.muebles.suelta;
    let k = 0;
    for (const t of AJ.materiales) {
      const s = S[t];
      if (planta < s.desde || (s.prob != null && rnd() >= s.prob)) continue;
      const n = s.n[0] + Math.floor(rnd() * (s.n[1] - s.n[0] + 1));
      for (let i = 0; i < n; i++, k++) B.enemigos.soltar(e, t, m.x + (k % 4 - 1.5) * 10, m.y - 6 - Math.floor(k / 4) * 10);
    }
  }

  // Lo que suelta además un jefe vencido.
  M.botinJefe = function (e, x, y) {
    let k = 0;
    for (const [t, n] of Object.entries(e.aj.muebles.jefe)) for (let i = 0; i < n; i++, k++) B.enemigos.soltar(e, t, x + (k % 4 - 1.5) * 12, y + 20 + Math.floor(k / 4) * 12);
  };

  // Se borran los que quedan muy arriba; el destello del golpe se apaga.
  M.paso = function (e, dt) {
    const lejos = e.jugador.y - e.aj.generar.detras;
    e.muebles = e.muebles.filter((m) => m.y >= lejos);
    for (const m of e.muebles) m.golpeT = Math.max(0, m.golpeT - dt);
  };
})(BAS);

;
// Fans of Basement · Taller (dominio): con los materiales que traes de los muebles rotos fabricas el arma o la pieza de equipo que
// quieras, sin azar, subes de nivel tus armas y fabricas accesorios para tus compañeros. Una receta es { tipo: 'arma', id },
// { tipo: 'equipo', hueco, rareza } o { tipo: 'accesorio', id } (se pueden fabricar varios: cada uno lo lleva un compañero). Lo que
// cuesta depende de la rareza (ajustes.js, taller); mejorar un arma cuesta una parte de fabricarla por el nivel que ya tiene.
// Las reglas devuelven BAS.ok(progreso nuevo) o BAS.error(codigo).
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const escala = (coste, k) => Object.fromEntries(Object.entries(coste).map(([t, n]) => [t, Math.max(1, Math.round(n * k))]));

  // Qué se haría con esa receta (fabricar o mejorar) y cuánto cuesta; o el error si no se puede.
  B.recetaTaller = function (AJ, p, r) {
    if (r && r.tipo === 'arma') return recetaArma(AJ, p, r.id);
    if (r && r.tipo === 'equipo') return recetaEquipo(AJ, p, r.hueco, r.rareza);
    if (r && r.tipo === 'accesorio') return AJ.accesorios[r.id] ? B.ok({ accion: 'fabricar', coste: AJ.accesorios[r.id].coste }) : B.error('accesorioDesconocido', { id: r.id });
    return B.error('recetaDesconocida');
  };
  function recetaArma(AJ, p, id) {
    const d = AJ.armas[id];
    if (!d || !d.rareza) return B.error('armaDesconocida', { id });
    const nivel = p.armas[id] || 0, base = AJ.taller.fabricar[d.rareza];
    if (!nivel) return B.ok({ accion: 'fabricar', coste: base });
    if (nivel >= AJ.nivelArma.max) return B.error('nivelMaximo', { id });
    return B.ok({ accion: 'mejorar', coste: escala(base, AJ.taller.mejora * nivel), nivel });
  }
  function recetaEquipo(AJ, p, hueco, rareza) {
    if (!AJ.equipo[hueco] || !AJ.equipo[hueco][rareza]) return B.error('piezaDesconocida', { hueco, rareza });
    if (p.equipo.tiene[hueco + ':' + rareza]) return B.error('yaLaTienes', { hueco, rareza });
    return B.ok({ accion: 'fabricar', coste: AJ.taller.fabricar[rareza] });
  }

  // Lo que falta de cada material para pagar `coste` (vacío si llega).
  B.faltaMaterial = (p, coste) => Object.fromEntries(Object.entries(coste).filter(([t, n]) => (p.materiales[t] || 0) < n).map(([t, n]) => [t, n - (p.materiales[t] || 0)]));

  // Lo que te llevas de cada tipo de receta (q = el progreso nuevo, ya pagado).
  const ENTREGA = {
    arma(AJ, p, q, r) {
      const mejor = !p.armas[r.id] && B.armaMejor(AJ, q, r.id, 1);
      q.armas[r.id] = (q.armas[r.id] || 0) + 1;
      if (mejor) q.arma = r.id;   // nueva y mejor que la que llevas: te la pones
    },
    equipo(AJ, p, q, r) {
      q.equipo.tiene[r.hueco + ':' + r.rareza] = true;
      const puesta = q.equipo.puesto[r.hueco];
      if (!puesta || AJ.rarezas.indexOf(puesta) < AJ.rarezas.indexOf(r.rareza)) q.equipo.puesto[r.hueco] = r.rareza;
    },
    accesorio(AJ, p, q, r) { q.accesorios[r.id] = (q.accesorios[r.id] || 0) + 1; },
  };

  // Fabrica o mejora: paga los materiales y te da el arma (o el nivel) o la pieza. Lo nuevo te lo pones si es mejor que lo que llevas.
  B.usarTaller = function (AJ, p, r) {
    const rec = B.recetaTaller(AJ, p, r);
    if (!rec.ok) return rec;
    const falta = B.faltaMaterial(p, rec.valor.coste);
    if (Object.keys(falta).length) return B.error('faltanMateriales', falta);
    const q = B.copiaProgreso(p);
    for (const [t, n] of Object.entries(rec.valor.coste)) q.materiales[t] -= n;
    ENTREGA[r.tipo](AJ, p, q, r);
    return B.ok(q);
  };
})(BAS);

;
// Fans of Basement · Habilidad (dominio): el botón especial de la bajada. Llevas una (la eliges en EQUIPO): la Reunión de
// emergencia congela a los bichos y al jefe unos segundos, Ctrl+Z te devuelve café y el Despido masivo daña a todo lo que tengas
// cerca. Después hay que esperar su recarga. Las dos últimas se abren al vencer a los jefes de Soporte y de QA. Cifras en
// ajustes.js (habilidades). Las reglas del progreso (cuáles tienes y cuál llevas) también están aquí.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const H = B.habilidad = {};

  // Las que tienes: las que no piden jefe y las de los jefes que ya has vencido.
  B.habilidadesAbiertas = (AJ, p) => Object.keys(AJ.habilidades).filter((id) => AJ.habilidades[id].abre == null || p.vencidos.includes(AJ.habilidades[id].abre));
  // La que llevas (si la elegida ya no vale, la primera).
  B.habilidadDe = (AJ, p) => (B.habilidadesAbiertas(AJ, p).includes(p.habilidad) ? p.habilidad : Object.keys(AJ.habilidades)[0]);
  B.ponerHabilidad = function (AJ, p, id) {
    if (!AJ.habilidades[id]) return B.error('habilidadDesconocida', { id });
    if (!B.habilidadesAbiertas(AJ, p).includes(id)) return B.error('habilidadCerrada', { id });
    return B.ok({ ...B.copiaProgreso(p), habilidad: id });
  };

  const USA = {
    congelar: (e, d) => { e.congeladoT = d.dura; },
    ctrlz: (e, d) => { e.cafe = Math.min(e.cafeMax, e.cafe + e.cafeMax * d.cafe); },
    despido: (e, d, rnd) => {
      const j = e.jugador, cerca = (q) => (q.x - j.x) ** 2 + (q.y - j.y) ** 2 <= d.alcance * d.alcance, dano = d.dano * e.stats.dano;
      for (const en of e.enemigos.filter(cerca)) B.enemigos.herir(e, en, dano, rnd);
      for (const m of e.muebles.filter(cerca)) B.muebles.herir(e, m, dano, rnd);
      if (e.jefe && cerca(e.jefe)) B.jefes.herir(e, dano);
    },
  };

  // Cada paso: baja la recarga y la congelación y, si has pulsado el botón y está lista, la usa.
  H.paso = function (e, dt, o, rnd) {
    e.habilidadT = Math.max(0, e.habilidadT - dt);
    e.congeladoT = Math.max(0, e.congeladoT - dt);
    if (!o.habilidad || !e.habilidad || e.habilidadT > 0) return;
    const d = e.aj.habilidades[e.habilidad];
    USA[e.habilidad](e, d, rnd);
    e.habilidadT = d.recarga;
    e.habilidadUsos++;
    e.eventos.push({ tipo: 'habilidad', id: e.habilidad, x: e.jugador.x, y: e.jugador.y, alcance: d.alcance || 0 });
  };
  H.congelados = (e) => e.congeladoT > 0;
})(BAS);

;
// Fans of Basement · Captura (dominio): como en Well Diver, no todo se mata. Con el botón RED lanzas una red de cables al bicho
// más cercano; si ya está débil (le queda poca vida), queda atrapado vivo: vale más que su botín, cuenta para el catálogo y, si
// subes a salvo, va al terrario de tu despacho. Si está demasiado entero se escapa y la red se pierde. Los jefes no se capturan.
// Cifras en ajustes.js (captura). Lo que hay en el despacho, en despacho.js.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const C = B.captura = {};

  // El bicho al que va la red: el más cercano a su alcance (o null).
  C.blanco = function (e) {
    const j = e.jugador, r2 = e.aj.captura.alcance ** 2;
    let mejor = null, md = r2;
    for (const en of e.enemigos) { const d = (en.x - j.x) ** 2 + (en.y - j.y) ** 2; if (d < md) { md = d; mejor = en; } }
    return mejor;
  };
  C.puede = (e, en) => en.vida <= en.vidaMax * e.aj.captura.umbral;

  // Si has pulsado RED y te quedan redes: la lanza. Atrapado o escapado, la red se gasta.
  C.paso = function (e, o) {
    if (!o.red || e.redes <= 0) return;
    const en = C.blanco(e);
    if (!en) { e.eventos.push({ tipo: 'sinBlanco' }); return; }
    e.redes--;
    if (!C.puede(e, en)) { e.eventos.push({ tipo: 'escapa', x: en.x, y: en.y }); return; }
    const AJ = e.aj, d = AJ.enemigos[en.tipo];
    e.enemigos.splice(e.enemigos.indexOf(en), 1);
    e.capturas[en.tipo] = (e.capturas[en.tipo] || 0) + 1;
    e.bajasPorTipo[en.tipo] = (e.bajasPorTipo[en.tipo] || 0) + 1;   // cuenta para el catálogo
    const valor = Math.round(AJ.captura.valor[d.raro ? 'raro' : 'normal'] * B.difDe(AJ, B.plantaDe(AJ, en.y), 0).valor * e.stats.valor);
    e.capturasValor += valor;
    e.eventos.push({ tipo: 'captura', enemigo: en.tipo, valor, x: en.x, y: en.y });
  };
})(BAS);

;
// Fans of Basement · Tu despacho (dominio): lo que se ve en él según tu progreso, para que se note todo lo que has conseguido. La
// sala crece con el cargo (cubículo, oficina, despacho con ventanal y la planta entera del CEO); en la estantería, un trofeo por
// cada jefe que has vencido alguna vez; en la pared, tus armas; en el terrario, los bichos que has capturado vivos; la cafetera,
// la mochila y los pósits según tu formación; la mascota que llevas; y el cuadro del catálogo completo. La escena la pinta despacho-ui.js.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  B.despachoDe = function (AJ, p) {
    let sala = AJ.despacho.salas[0][0];
    for (const [id, desde] of AJ.despacho.salas) if (p.rango >= desde) sala = id;
    const a = B.aspectoDe(AJ, p);
    return Object.freeze({
      sala, rango: p.rango,
      trofeos: AJ.jefes.orden.filter((id) => p.catalogo[id] > 0),
      secretos: B.jefes.secretos(AJ).filter((id) => p.catalogo[id] > 0),
      armas: Object.keys(AJ.armas).filter((id) => AJ.armas[id].rareza && p.armas[id] > 0),
      terrario: Object.entries(p.terrario).filter(([, n]) => n > 0).map(([id, n]) => ({ id, n })),
      formacion: a.formacion, mascota: p.mascota && p.mascotas[p.mascota] ? p.mascota : null,
      catalogoCompleto: B.catalogoCompleto(AJ, p), servidorArreglado: p.final || p.rango > 0,
    });
  };
})(BAS);

;
// Fans of Basement · Presión (dominio): como el fondo de Well Diver, que aplasta y frena, cada departamento pide su acreditación.
// Sin ella se puede bajar igual, pero allí te mueves más lento y el café se gasta más. Las acreditaciones se compran una vez, con
// monedas, en la pantalla de elegir departamento. Cifras en ajustes.js (presion).
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  // ¿Te aprieta la presión en esta zona? (stats.acreditaciones = las zonas acreditadas)
  B.bajoPresion = (AJ, zonaId, stats) => AJ.presion.coste[zonaId] != null && !((stats && stats.acreditaciones) || []).includes(zonaId);
  // Cuánto multiplica la presión: k = 'vel' | 'cafe' (1 si estás acreditado).
  B.presionDe = (AJ, zonaId, stats, k) => (B.bajoPresion(AJ, zonaId, stats) ? AJ.presion[k] : 1);

  B.comprarAcreditacion = function (AJ, p, zonaId) {
    const coste = AJ.presion.coste[zonaId];
    if (coste == null) return B.error('sinAcreditacion', { zona: zonaId });
    if (p.acreditaciones.includes(zonaId)) return B.error('yaAcreditado', { zona: zonaId });
    if (p.monedas < coste) return B.error('faltanMonedas', { coste });
    const q = B.copiaProgreso(p);
    q.monedas -= coste; q.acreditaciones.push(zonaId);
    return B.ok(q);
  };
})(BAS);

;
// Fans of Basement · Modos especiales (dominio): el DESAFÍO DEL DÍA y el EVENTO DE LA SEMANA. Los dos empiezan en Marketing y
// tienen su ranking. El desafío es la misma bajada para todos (el azar sale de la semilla de su clave, 'd-2026-11-05'); el evento
// cambia cada semana ('s-2026-11-02', el lunes) y trae sus reglas (ajustes.js, eventos). Cada uno da su premio la primera vez que
// llegas a su planta y subes a salvo. La fecha la pone el adaptador (principal.js): aquí no hay reloj.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  // Un número a partir de un texto, y un azar repetible a partir de él (el mismo para todo el mundo).
  B.semilla = (texto) => { let h = 7; for (const ch of String(texto)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  B.azarDe = function (semilla) {
    let a = semilla >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };

  // El evento de una semana (el mismo para todos).
  B.eventoDe = (AJ, clave) => AJ.eventos[B.semilla(clave) % AJ.eventos.length];

  // Las estadísticas de la bajada con las reglas del evento.
  const MOD = {
    valor: (s, k) => { s.valor *= k; }, gasto: (s, k) => { s.gasto *= k; }, dano: (s, k) => { s.dano = Math.round(s.dano * k * 10) / 10; },
    cadencia: (s, k) => { s.cadencia *= k; }, espera: (s, k) => { s.espera += k; }, paquete: (s, k) => { s.paquete = (s.paquete || 1) * k; },
  };
  B.statsEvento = function (stats, evento) {
    const s = { ...stats };
    for (const [k, v] of Object.entries((evento && evento.mods) || {})) MOD[k](s, v);
    return Object.freeze(s);
  };

  // El premio de un modo: la primera vez de esa clave que llegas a su planta y subes a salvo. Devuelve el progreso nuevo y si lo ha dado.
  B.premioModo = function (AJ, p, modo, clave, r) {
    const M = AJ.modos[modo];
    if (!M || !clave || p.premiados.includes(clave) || r.como !== 'ascensor' || r.planta < M.premio.planta) return { progreso: p, premio: null };
    const q = B.copiaProgreso(p);
    for (const [t, n] of Object.entries(M.premio.paquetes)) q.paquetes[t] += n;
    q.premiados = [...q.premiados, clave].slice(-30);   // solo hacen falta las últimas
    return { progreso: q, premio: M.premio.paquetes };
  };
})(BAS);

;
// Fans of Basement · Pase de temporada (dominio): una barra de niveles que se llena jugando. Cada bajada da XP (por las plantas, los
// bichos, las capturas y los jefes; más si subes a salvo) y cada nivel tiene su premio (monedas, materiales o paquetes), que se
// cobra una vez. Al cambiar de temporada (otra clave, la pone el adaptador), el pase empieza de cero. Solo hay fila gratis: una fila
// de pago está por decidir (ver la guía del juego). Cifras en ajustes.js (pase).
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  // La XP de una bajada terminada.
  B.xpDe = function (AJ, r) {
    const P = AJ.pase.porBajada, cap = Object.values(r.capturas || {}).reduce((s, n) => s + n, 0);
    const xp = (r.planta || 0) * P.planta + (r.bajas || 0) * P.baja + cap * P.captura + (r.jefes || 0) * P.jefe;
    return Math.round(xp * (r.como === 'ascensor' ? AJ.pase.salvo : 1));
  };
  // El premio de un nivel (1..niveles).
  B.premioPase = (AJ, nivel) => AJ.pase.grandes[nivel] || AJ.pase.premios[(nivel - 1) % AJ.pase.premios.length];

  // El pase de esta temporada (si la clave es otra, vacío).
  const paseDe = (p, clave) => (p.pase && p.pase.clave === clave ? p.pase : { clave, xp: 0, cobrados: [] });
  B.estadoPase = function (AJ, p, clave) {
    const s = paseDe(p, clave), nivel = Math.min(AJ.pase.niveles, Math.floor(s.xp / AJ.pase.xp));
    return Object.freeze({ clave, xp: s.xp, nivel, enNivel: s.xp - nivel * AJ.pase.xp, cobrados: [...s.cobrados],
      porCobrar: Array.from({ length: nivel }, (_, i) => i + 1).filter((n) => !s.cobrados.includes(n)) });
  };

  // Suma la XP de una bajada al pase de la temporada `clave`.
  B.sumarXp = function (AJ, p, clave, r) {
    const q = B.copiaProgreso(p), s = paseDe(p, clave);
    q.pase = { clave, xp: Math.min(AJ.pase.niveles * AJ.pase.xp, s.xp + B.xpDe(AJ, r)), cobrados: [...s.cobrados] };
    return q;
  };

  // Cobra el premio de un nivel alcanzado.
  B.cobrarPase = function (AJ, p, clave, nivel) {
    const st = B.estadoPase(AJ, p, clave);
    if (!(nivel >= 1 && nivel <= st.nivel)) return B.error('nivelNoAlcanzado', { nivel });
    if (st.cobrados.includes(nivel)) return B.error('yaCobrado', { nivel });
    const q = B.copiaProgreso(p), pr = B.premioPase(AJ, nivel);
    q.monedas += pr.monedas || 0;
    for (const [t, n] of Object.entries(pr.materiales || {})) q.materiales[t] = (q.materiales[t] || 0) + n;
    for (const [t, n] of Object.entries(pr.paquetes || {})) q.paquetes[t] += n;
    q.pase = { clave, xp: st.xp, cobrados: [...st.cobrados, nivel] };
    return B.ok(q);
  };
})(BAS);

;
// Fans of Basement · Compañeros (dominio): como en Well Diver, lo que capturas puede venir contigo. Llevas hasta dos bichos del
// terrario (además de la mascota) que disparan solos a tu lado. Cada especie sube de nivel 1 a 5 con más capturas suyas en el
// terrario y materiales, y cada nivel le abre un talento (los del 2 y el 4, para todos; los del 3 y el 5, propios de su especie).
// Cada uno lleva un accesorio fabricado en el taller. Cifras en ajustes.js (companeros, accesorios).
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const C = (AJ) => AJ.companeros;
  B.nivelCompanero = (AJ, p, id) => (p.terrario[id] > 0 ? Math.max(1, p.companeros[id] || 1) : 0);

  // Los talentos de una especie, nivel a nivel ([{ nivel, nombre, ef?, bala?, aura? }]).
  B.talentosCompanero = function (AJ, id) {
    const E = C(AJ).especies[id], K = C(AJ).comunes;
    return [{ nivel: 1, nombre: 'Compañero' }, { nivel: 2, ...K[2] }, { nivel: 3, ...E.t3 }, { nivel: 4, ...K[4] }, { nivel: 5, ...E.t5 }];
  };

  // Lo que cuesta subir del nivel n al n + 1: capturas en el terrario y materiales.
  B.costeSubirCompanero = function (AJ, n) {
    const S = C(AJ).subir, mat = { tornillo: S.tornillo * n, cable: S.cable * n };
    if (n >= C(AJ).chipDesde) mat.chip = n;
    return { capturas: C(AJ).capturas[n], materiales: mat };
  };

  B.subirCompanero = function (AJ, p, id) {
    if (!C(AJ).especies[id]) return B.error('companeroDesconocido', { id });
    const n = B.nivelCompanero(AJ, p, id);
    if (!n) return B.error('sinCapturar', { id });
    if (n >= 5) return B.error('nivelMaximo', { id });
    const c = B.costeSubirCompanero(AJ, n);
    if ((p.terrario[id] || 0) < c.capturas) return B.error('faltanCapturas', { faltan: c.capturas - (p.terrario[id] || 0) });
    const falta = B.faltaMaterial(p, c.materiales);
    if (Object.keys(falta).length) return B.error('faltanMateriales', falta);
    const q = B.copiaProgreso(p);
    for (const [t, k] of Object.entries(c.materiales)) q.materiales[t] -= k;
    q.companeros[id] = n + 1;
    return B.ok(q);
  };

  // Llevarlo o dejarlo en el terrario.
  B.llevarCompanero = function (AJ, p, id) {
    if (!B.nivelCompanero(AJ, p, id)) return B.error('sinCapturar', { id });
    const q = B.copiaProgreso(p);
    if (q.compEquipados.includes(id)) { q.compEquipados = q.compEquipados.filter((x) => x !== id); return B.ok(q); }
    if (q.compEquipados.length >= C(AJ).huecos) return B.error('sinHueco');
    q.compEquipados.push(id);
    return B.ok(q);
  };

  // Ponerle un accesorio (se fabrican en el taller, taller.js) a un compañero (null = quitárselo). Cada accesorio fabricado lo lleva uno solo.
  const usados = (p, acc, menos) => Object.entries(p.accComp).filter(([c, a]) => a === acc && c !== menos).length;
  B.accesorioLibre = (p, acc, comp) => (p.accesorios[acc] || 0) > usados(p, acc, comp);
  B.ponerAccesorio = function (AJ, p, comp, acc) {
    if (!B.nivelCompanero(AJ, p, comp)) return B.error('sinCapturar', { id: comp });
    if (acc != null && !AJ.accesorios[acc]) return B.error('accesorioDesconocido', { acc });
    if (acc != null && !B.accesorioLibre(p, acc, comp)) return B.error('noLoTienes', { acc });
    const q = B.copiaProgreso(p);
    if (acc == null) delete q.accComp[comp]; else q.accComp[comp] = acc;
    return B.ok(q);
  };

  // Un compañero listo para la bajada: su ataque con sus talentos y su accesorio (y el aura que te da a ti).
  const suma = (a, b) => { for (const [k, v] of Object.entries(b || {})) a[k] = (a[k] || 0) + v; return a; };
  B.companeroDe = function (AJ, p, id, danoBase) {
    const E = C(AJ).especies[id], n = B.nivelCompanero(AJ, p, id), ef = {}, aura = {}, bala = {};
    for (const t of B.talentosCompanero(AJ, id).filter((x) => x.nivel <= n)) { suma(ef, t.ef); suma(aura, t.aura); Object.assign(bala, t.bala); }
    const acc = AJ.accesorios[p.accComp[id]];
    if (acc) { suma(ef, acc.ef); suma(aura, acc.aura); }
    return Object.freeze({ id, nivel: n, dano: Math.round(danoBase * E.dano * (1 + (ef.dano || 0)) * 10) / 10, cadencia: E.cadencia * (1 - Math.min(0.6, ef.cadencia || 0)),
      alcance: E.alcance + (ef.alcance || 0), bala: Object.freeze(bala), aura: Object.freeze(aura) });
  };
})(BAS);

;
// Fans of Basement · Guardado (adaptador): el progreso (monedas, mejoras, récord) y los ajustes de sonido, en localStorage con la
// clave SAVE_KEY (de js/ajustes.js). Al guardar avisa a la cuenta para que suba la partida a la nube. Si el navegador no deja
// guardar, se juega igual con lo de fábrica. La validación de lo leído está en el dominio (progreso.js: progresoDesde).
'use strict';
const SAVE = { musica: 1, efectos: 1, progreso: null, tuto: {}, retos: null, marca: null, retosModo: {} };

function basCarga() {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch (e) { console.warn('Basement: no se lee lo guardado', e); }
  SAVE.musica = d.musica === 0 ? 0 : 1;
  SAVE.efectos = d.efectos === 0 ? 0 : 1;
  SAVE.progreso = BAS.progresoDesde(BAS.AJ, d.progreso);
  SAVE.tuto = d.tuto && typeof d.tuto === 'object' ? { ...d.tuto } : {};   // lo que Lola ya te ha contado (js/tutorial.js)
  SAVE.retos = d.retos && typeof d.retos === 'object' ? d.retos : null;   // misiones y logros (RETOSL, js/retos.js)
  SAVE.marca = d.marca && d.marca.planta > 0 ? { ...d.marca } : null;
  SAVE.retosModo = d.retosModo && typeof d.retosModo === 'object' ? { ...d.retosModo } : {};   // tus mejores del desafío y del evento (js/ranking.js)   // tu mejor planta del Legacy y si ya está subida (js/ranking.js)
}

function basGuarda() {
  const datos = { musica: SAVE.musica, efectos: SAVE.efectos, progreso: BAS.progresoAGuardar(SAVE.progreso), tuto: SAVE.tuto, retos: SAVE.retos, marca: SAVE.marca, retosModo: SAVE.retosModo };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(datos)); } catch (e) { console.warn('Basement: no se guarda', e); }
  if (typeof CUENTA !== 'undefined' && CUENTA.cambio) try { CUENTA.cambio(); } catch (e) { console.warn('Basement: sin cuenta', e); }
}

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
// Fans of Basement · Retos: misiones diarias y semanales y logros (los DATOS y las firmas). El sistema es común:
// core/js/sistema/retos-ligero.js (RETOSL). Se pagan en monedas y se guardan en SAVE.retos (guardado.js). La pantalla está en
// retos-ui.js y los avisos los da principal.js al terminar cada bajada y en la mesa: bajada, salvo, bajas, jefes, rescatados,
// muebles, materiales, habilidad, combo, final, taller, paquete, y los máximos profundidad y cargo.
'use strict';
const RETOS_BAS = {
  diarias: [
    { id: 'd-b3', txt: 'Baja 3 veces', goal: 3, ev: 'bajada', r: 40 },
    { id: 'd-s2', txt: 'Sube a salvo 2 veces', goal: 2, ev: 'salvo', r: 50 },
    { id: 'd-k60', txt: 'Tumba 60 bichos', goal: 60, ev: 'bajas', r: 50 },
    { id: 'd-k150', txt: 'Tumba 150 bichos', goal: 150, ev: 'bajas', r: 90 },
    { id: 'd-m5', txt: 'Rompe 5 muebles', goal: 5, ev: 'muebles', r: 50 },
    { id: 'd-r2', txt: 'Rescata 2 becarios', goal: 2, ev: 'rescatados', r: 60 },
    { id: 'd-h3', txt: 'Usa tu habilidad 3 veces', goal: 3, ev: 'habilidad', r: 40 },
    { id: 'd-j1', txt: 'Vence a un jefe', goal: 1, ev: 'jefes', r: 80 },
  ],
  semanales: [
    { id: 's-b15', txt: 'Baja 15 veces', goal: 15, ev: 'bajada', r: 250 },
    { id: 's-k800', txt: 'Tumba 800 bichos', goal: 800, ev: 'bajas', r: 300 },
    { id: 's-mat', txt: 'Trae 150 materiales a salvo', goal: 150, ev: 'materiales', r: 300 },
    { id: 's-j5', txt: 'Vence a 5 jefes', goal: 5, ev: 'jefes', r: 350 },
    { id: 's-c3', txt: 'Forma 3 combos', goal: 3, ev: 'combo', r: 250 },
  ],
  logros: [
    { id: 'l-salvo', txt: 'Sube a salvo por primera vez', goal: 1, ev: 'salvo', r: 30 },
    { id: 'l-p10', txt: 'Llega a la planta -10', goal: 10, ev: 'profundidad', r: 100 },
    { id: 'l-p20', txt: 'Llega a la planta -20', goal: 20, ev: 'profundidad', r: 250 },
    { id: 'l-final', txt: 'Arregla el servidor', goal: 1, ev: 'final', r: 500 },
    { id: 'l-p40', txt: 'Llega a la planta -40 del Legacy', goal: 40, ev: 'profundidad', r: 600 },
    { id: 'l-cargo', txt: 'Asciende a Senior', goal: 2, ev: 'cargo', r: 300 },
    { id: 'l-k1000', txt: 'Tumba 1.000 bichos', goal: 1000, ev: 'bajas', r: 150 },
    { id: 'l-j10', txt: 'Vence a 10 jefes', goal: 10, ev: 'jefes', r: 200 },
    { id: 'l-taller', txt: 'Fabrica 5 cosas en el taller', goal: 5, ev: 'taller', r: 150 },
    { id: 'l-r20', txt: 'Rescata 20 becarios', goal: 20, ev: 'rescatados', r: 150 },
    { id: 'l-secreto', txt: 'Vence a un jefe secreto', goal: 1, ev: 'secretos', r: 300 },
    { id: 'l-secretos', txt: 'Vence a 3 jefes secretos', goal: 3, ev: 'secretos', r: 800 },
  ],
};
// Las firmas que pide el sistema común: dónde se guarda (SAVE.retos) y en qué se paga (monedas del progreso).
const BAS_RETOS = RETOSL.crear({
  save: () => SAVE, guardar: () => basGuarda(),
  pagar: (r) => { SAVE.progreso = { ...BAS.copiaProgreso(SAVE.progreso), monedas: SAVE.progreso.monedas + r }; },
  diarias: RETOS_BAS.diarias, semanales: RETOS_BAS.semanales, logros: RETOS_BAS.logros, nDiarias: 3, nSemanales: 2,
});

// Los avisos de una bajada terminada (su resultado, bajada.js: terminar). Los materiales solo cuentan si subes a salvo.
function basRetosBajada(r) {
  const R = BAS_RETOS, n = (v) => Math.max(0, Math.floor(v || 0));
  R.evento('bajada', 1);
  if (r.como === 'ascensor') R.evento('salvo', 1);
  for (const [ev, v] of [['bajas', r.bajas], ['jefes', r.jefes], ['rescatados', r.rescatados], ['muebles', r.muebles], ['habilidad', r.habilidades], ['combo', r.combos], ['secretos', r.secretos],
    ['materiales', Object.values(r.materiales || {}).reduce((s, x) => s + x, 0)], ['final', r.final ? 1 : 0]]) R.evento(ev, n(v));
  R.maximo('profundidad', n(r.planta));
}

;
// Fans of Basement · Rankings (adaptador, servidor/115-basement-ranking.sql y 116-basement-retos.sql): el del Legacy (la planta más
// honda del Código Legacy de 2004 de cada cuenta), el del DESAFÍO DEL DÍA y el del EVENTO DE LA SEMANA (la mejor bajada de cada
// cuenta en esa clave). Las marcas se suben al terminar la bajada, con la cuenta de invitado de core, sin pedir nada; si no hay red,
// al arrancar o al volver la conexión. Aquí también salen las claves del día y de la semana (hora de España), porque llevan reloj.
// La pantalla está en retos-ui.js (pestaña RANKING de la ventana de misiones). En el ranking solo sale tu apodo y tu marca.
'use strict';
const BAS_RANKING = { tab: 'legacy', datos: {}, cargando: false, error: false };
const basHayRanking = () => typeof CUENTA !== 'undefined' && CUENTA.activa;
const LEGACY = 25;

// las claves: 'd-AAAA-MM-DD' (hoy) y 's-AAAA-MM-DD' (el lunes de esta semana), en hora de España
const basDiaEspana = (d) => (d || new Date()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
function basClaveDia() { return 'd-' + basDiaEspana(); }
function basClaveSemana() {
  const [a, m, d] = basDiaEspana().split('-').map(Number), f = new Date(Date.UTC(a, m - 1, d)), atras = (f.getUTCDay() + 6) % 7;
  return 's-' + new Date(Date.UTC(a, m - 1, d - atras)).toISOString().slice(0, 10);
}
// la temporada del pase: bloques de 4 semanas desde el lunes 2 de noviembre de 2026 ('t-' y el lunes en que empieza)
function basClaveTemporada() {
  const [a, m, d] = basDiaEspana().split('-').map(Number), hoy = Date.UTC(a, m - 1, d), base = Date.UTC(2026, 10, 2), dia = 86400000;
  return 't-' + new Date(base + Math.floor((hoy - base) / (28 * dia)) * 28 * dia).toISOString().slice(0, 10);
}
const basClaveDe = (tab) => (tab === 'hoy' ? basClaveDia() : tab === 'semana' ? basClaveSemana() : null);

// ---------- Legacy ----------
// tras una bajada: si llegó al Legacy y es tu mejor marca, se apunta y se sube
function basRankingBajada(r) {
  if (!(r.planta >= LEGACY) || r.planta <= (SAVE.marca && SAVE.marca.planta || 0)) return;
  SAVE.marca = { planta: r.planta, inicio: r.inicio || 0, segundos: Math.max(1, r.segundos || 1), subida: false };
  basGuarda();
  basSubeMarca();
}
function basSubeMarca() {
  const m = SAVE.marca;
  if (!basHayRanking() || !m || m.subida) return;
  CUENTA.rpc('basement_marca', { p_planta: m.planta, p_inicio: m.inicio, p_segundos: m.segundos })
    .then(() => { m.subida = true; basGuarda(); BAS_RANKING.datos.legacy = null; })
    .catch((e) => { if (/marca_imposible/.test(String(e && (e.message || e)))) { m.subida = true; basGuarda(); } else console.warn('Basement: no se sube la marca', e); });
}

// ---------- desafío y evento ----------
// tras una bajada de un modo: la mejor de esa clave se apunta (SAVE.retosModo) y se sube
function basRetoBajada(clave, r) {
  const antes = (SAVE.retosModo || {})[clave];
  if (antes && (antes.planta > r.planta || (antes.planta === r.planta && antes.bajas >= r.bajas))) return;
  const quedan = Object.entries(SAVE.retosModo || {}).filter(([k]) => k === basClaveDia() || k === basClaveSemana());   // solo las de ahora
  SAVE.retosModo = { ...Object.fromEntries(quedan), [clave]: { planta: r.planta, bajas: r.bajas, segundos: Math.max(1, r.segundos || 1), subida: false } };
  basGuarda();
  basSubeReto(clave);
}
function basSubeReto(clave) {
  const m = (SAVE.retosModo || {})[clave];
  if (!basHayRanking() || !m || m.subida) return;
  CUENTA.rpc('basement_reto_marca', { p_clave: clave, p_planta: m.planta, p_bajas: m.bajas, p_segundos: m.segundos })
    .then(() => { m.subida = true; basGuarda(); BAS_RANKING.datos[clave[0] === 'd' ? 'hoy' : 'semana'] = null; })
    .catch((e) => { if (/marca_imposible|clave_no_vale/.test(String(e && (e.message || e)))) { m.subida = true; basGuarda(); } else console.warn('Basement: no se sube el reto', e); });
}

// al arrancar (y al volver la red): lo que quedó sin subir
function basSubePendiente() { basSubeMarca(); for (const k of Object.keys(SAVE.retosModo || {})) basSubeReto(k); }
window.addEventListener('online', () => setTimeout(basSubePendiente, 1500));
NUCLEO.alCargar(() => setTimeout(basSubePendiente, 4000));   // al acabar de cargar la página y su código (ADR 093)

// tab = 'legacy' | 'hoy' | 'semana'
function basCargaRanking(tab) {
  const t = tab || BAS_RANKING.tab;
  if (!basHayRanking() || BAS_RANKING.cargando) return;
  Object.assign(BAS_RANKING, { tab: t, cargando: true, error: false });
  (t === 'legacy' ? CUENTA.rpc('basement_ranking', {}) : CUENTA.rpc('basement_reto_ranking', { p_clave: basClaveDe(t) }))
    .then((d) => { BAS_RANKING.datos[t] = d || { lista: [], yo: null, total: 0 }; })
    .catch((e) => { BAS_RANKING.error = true; console.warn('Basement: no se carga el ranking', e); })
    .finally(() => { BAS_RANKING.cargando = false; });
}

;
// Fans of Basement · Sonido: el altavoz, el motor de música y las canciones son los de la serie (core/js/sistema/sonido.js y
// core/js/serie/canciones.js). Aquí lo que ese motor pide a cada juego (volumen y silencio), los efectos propios (chip de 16 bits)
// y qué canción suena: el jazz de ascensor de Microblizz en la mesa, «ciber» al bajar, la del robot de oficina en la CRUNCH ZONE,
// la de los jefes cuando sale uno
// y la de ganar o perder al acabar.
'use strict';

function musicUpdate() { /* la canción la elige basMusica (más abajo) */ }
const sonidoApagado = () => !SAVE.efectos && !SAVE.musica;
const volGeneral = () => 1;
const volMusica = () => SAVE.musica * 0.7;
const basV = (x) => x * SAVE.efectos;

const BAS_SONIDO = {
  disparo: () => tone(1300, 900, 0.03, 'square', basV(0.025)),
  impacto: () => tone(420, 260, 0.04, 'square', basV(0.03)),
  baja: () => { tone(500, 140, 0.1, 'square', basV(0.05)); noise(0.07, basV(0.04), 1800); },
  divide: () => { tone(800, 1200, 0.06, 'triangle', basV(0.05)); tone(800, 500, 0.06, 'triangle', basV(0.05), 0.05); },
  recoge: () => tone(1200, 1700, 0.05, 'triangle', basV(0.04)),
  cafe: () => [660, 880, 1100].forEach((f, i) => tone(f, f, 0.07, 'triangle', basV(0.06), i * 0.05)),
  golpe: () => { tone(300, 80, 0.18, 'sawtooth', basV(0.09)); noise(0.1, basV(0.07), 500); },
  frenado: () => tone(200, 120, 0.3, 'sine', basV(0.07)),
  cajaLlena: () => [440, 330].forEach((f, i) => tone(f, f, 0.12, 'square', basV(0.06), i * 0.12)),
  planta: () => tone(880, 880, 0.08, 'sine', basV(0.05)),
  zona: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.12, 'square', basV(0.06), i * 0.1)),
  cafeBajo: () => { for (let i = 0; i < 3; i++) tone(660, 500, 0.15, 'square', basV(0.07), i * 0.22); },
  ascensorLlamado: () => [988, 784].forEach((f, i) => tone(f, f, 0.25, 'sine', basV(0.08), i * 0.3)),
  boton: () => tone(700, 900, 0.05, 'triangle', basV(0.06)),
  compra: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.08, 'square', basV(0.06), i * 0.06)),
  no: () => tone(200, 150, 0.12, 'square', basV(0.06)),
  jefe: () => { for (let i = 0; i < 4; i++) { tone(90, 60, 0.25, 'sawtooth', basV(0.1), i * 0.3); noise(0.1, basV(0.08), 300, 'lowpass', i * 0.3); } },
  jefeVencido: () => [1046, 880, 1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.14, 'square', basV(0.07), i * 0.09)),
  ataqueJefe: () => tone(260, 180, 0.12, 'square', basV(0.05)),
  rescate: () => [523, 784, 1046].forEach((f, i) => tone(f, f, 0.1, 'triangle', basV(0.07), i * 0.08)),
  tiembla: () => { for (let i = 0; i < 6; i++) noise(0.05, basV(0.06), 900, 'bandpass', i * 0.13); },
};
// Los efectos de Yoshi que usa Fans of Swipe (snd/, copiados de Swipe) para lo que más se oye; lo demás, sintetizado.
const BAS_MP3 = { recoge: 'moneda', impacto: 'golpe', golpe: 'dano', baja: 'muerte', compra: 'cofre', jefeVencido: 'reliquia', bloqueado: 'escudo' };
const BAS_AUDIO = {}, BAS_ULTIMO = {};
function basCargaSonidos() {
  for (const f of new Set(Object.values(BAS_MP3))) {
    const a = new Audio(); a.preload = 'auto';
    a.addEventListener('canplaythrough', () => { BAS_AUDIO[f] = a; }, { once: true });
    a.addEventListener('error', () => { BAS_AUDIO[f] = null; });
    a.src = 'snd/' + f + '.mp3';
  }
}
function basMp3(n) {
  const a = BAS_AUDIO[BAS_MP3[n]], ahora = performance.now();
  if (!a || !SAVE.efectos || ahora - (BAS_ULTIMO[n] || 0) < 70) return !!a;
  BAS_ULTIMO[n] = ahora;
  const c = a.cloneNode(); c.volume = 0.45; c.play().catch(() => {});
  return true;
}
function basSuena(n) { try { if (!basMp3(n) && BAS_SONIDO[n]) BAS_SONIDO[n](); } catch (e) { console.warn('Basement: sin sonido', e); } }

let basFinSonado = null;
// la canción de cada zona y de cada jefe (de las de la serie, core/js/serie/canciones.js)
const ZONA_MUSICA = { marketing: 'pop', soporte: 'streamers', qa: 'gamer', servidores: 'ciber', direccion: 'heroes', legacy: 'olvidados' };
const JEFE_MUSICA = { producto: 'boss1', rrhh: 'boss2', lanzamiento: 'boss3', accionistas: 'boss4', ceo: 'boss7' };
// modo = 'portada' | 'mesa' | 'bajada' | 'resultado'; e = la bajada en curso (si hay)
function basMusica(modo, e) {
  if (typeof AC === 'undefined' || !AC || !M.bus) return;
  if (modo === 'resultado') {
    if (basFinSonado !== e) { basFinSonado = e; musicSet(e.fin === 'ascensor' ? 'win' : 'lose'); }
    return;
  }
  if (M.trk && M.trk.once) return;
  const quiero = modo !== 'bajada' ? 'menu' : e.jefe ? JEFE_MUSICA[e.jefe.id] || 'boss' : ZONA_MUSICA[e.zona.id] || 'ciber';
  if (M.name !== quiero) musicSet(quiero);
  M.tmT = 1;
}

;
// Fans of Basement · Estilo (solo pantalla): el aspecto de Fans of Swipe, la Torre de Microblizz. Letra pixelada Jersey 10 con
// contorno grueso de esquinas rectas, el título dorado de la serie, paneles y botones de píxel (esquinas cortadas, luz arriba,
// sombra abajo), ventanas de pergamino con marco de madera y los dibujos de Yoshi (img/, copiados de Swipe) pintados sin suavizar.
// La pantalla mide 540 de ancho (como Swipe); el alto depende del móvil.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui = {};
  const LETRA = '"Jersey 10", "Courier New", monospace', TINTA = '#1a0f1f';
  UI.W = 540;
  UI.C = { tinta: TINTA, perg: '#f4e6c8', perg2: '#fff8e6', cafe: '#3a2414', naranja: '#ff8a2a', verde: '#4fc25a', azul: '#3a8ee6', rojo: '#e8413a',
    amarillo: '#ffd23a', oro: '#ffd84a', madera: '#8c2a26', crema: '#fff6d8', gris: '#6b4424' };
  const C = UI.C;
  // los botones: color, luz y sombra (los de Swipe)
  const BOTON = { naranja: ['#ff8a2a', '#ffc07a', '#c85a10'], verde: ['#4fc25a', '#9ee38a', '#2e8a3a'], azul: ['#3a8ee6', '#8ac4ff', '#1f5aa0'],
    rojo: ['#e8413a', '#ff9a8e', '#9a1f1a'], oro: ['#ffd23a', '#fff3a0', '#c8901a'], madera: ['#8c2a26', '#c2432e', '#5a1714'], apagado: ['#6b5a4a', '#8a7a68', '#4a3a2c'] };

  // ---------- letra ----------
  const fuente = (g, tam) => { g.font = Math.round(tam * 1.5) + 'px ' + LETRA; };   // Jersey 10 es estrecha: se agranda para que se lea igual
  UI.fuente = fuente;
  UI.texto = function (g, t, x, y, tam, color, alin, borde) {
    fuente(g, tam); g.textAlign = alin || 'center'; g.textBaseline = 'middle';
    x = Math.round(x); y = Math.round(y);
    const b = borde == null ? Math.max(3, tam / 5) : borde;
    if (b) { g.lineJoin = 'miter'; g.miterLimit = 2.5; g.lineWidth = b; g.strokeStyle = TINTA; g.strokeText(t, x, y + Math.max(2, Math.round(b * 0.45))); g.strokeText(t, x, y); }
    g.fillStyle = color || '#ffffff'; g.fillText(t, x, y);
  };
  // como texto(), pero si no cabe en `ancho` se hace más pequeño
  UI.textoCabe = function (g, t, x, y, tam, ancho, color, alin, borde) {
    let n = tam; fuente(g, n);
    while (n > tam * 0.55 && g.measureText(t).width > ancho) { n -= 0.5; fuente(g, n); }
    UI.texto(g, t, x, y, n, color, alin, borde);
  };
  // un nombre que tiene que leerse bien: si no cabe ni un poco más pequeño, va en dos líneas (nunca se aplasta)
  UI.nombre = function (g, t, x, y, tam, ancho, color, alin, borde) {
    const b = borde == null ? 3 : borde;
    let n = tam; fuente(g, n);
    while (n > tam * 0.85 && g.measureText(t).width > ancho) { n -= 0.5; fuente(g, n); }
    if (g.measureText(t).width <= ancho) { UI.texto(g, t, x, y, n, color, alin, b); return 1; }
    const m = Math.round(tam * 0.8);
    return UI.lineas(g, t, x, y - m * 0.55, m, ancho, color, alin, b, m * 1.1);
  };
  // parte un texto en líneas que quepan en `ancho` y las pinta; devuelve cuántas líneas
  UI.lineas = function (g, t, x, y, tam, ancho, color, alin, borde, interlinea) {
    fuente(g, tam);
    const filas = [];
    for (const parr of String(t).split('\n')) {
      let l = '';
      for (const p of parr.split(' ')) { const q = l ? l + ' ' + p : p; if (g.measureText(q).width > ancho && l) { filas.push(l); l = p; } else l = q; }
      if (l) filas.push(l);
    }
    filas.forEach((f, i) => UI.texto(g, f, x, y + i * (interlinea || tam * 1.25), tam, color, alin, borde));
    return filas.length;
  };
  // el título dorado de la serie
  UI.titulo = function (g, t, x, y, tam) {
    fuente(g, tam); g.textAlign = 'center'; g.textBaseline = 'middle';
    const b = Math.max(2, Math.round(tam * 0.09));
    g.fillStyle = TINTA;
    for (let dy = -b; dy <= b * 2.2; dy += b) for (const dx of [-b, 0, b]) g.fillText(t, x + dx, y + dy);
    const gr = g.createLinearGradient(0, y - tam / 2, 0, y + tam / 2);
    gr.addColorStop(0, '#fff6a0'); gr.addColorStop(0.5, '#ffd23a'); gr.addColorStop(1, '#ff9a1a');
    g.fillStyle = gr; g.fillText(t, x, y);
  };

  // ---------- paneles y botones de píxel ----------
  UI.panel = function (g, x, y, w, h, base, luz, sombra, p) {
    p = p || 4; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    g.fillStyle = TINTA; g.fillRect(x + p, y, w - 2 * p, h); g.fillRect(x, y + p, w, h - 2 * p);
    g.fillStyle = base; g.fillRect(x + p, y + p, w - 2 * p, h - 2 * p);
    if (luz) { g.fillStyle = luz; g.fillRect(x + p, y + p, w - 2 * p, Math.max(p, Math.round(h * 0.12))); }
    if (sombra) { g.fillStyle = sombra; g.fillRect(x + p, y + h - p - Math.max(p, Math.round(h * 0.14)), w - 2 * p, Math.max(p, Math.round(h * 0.14))); }
  };
  // un botón: b = { x, y, w, h }; color: 'naranja' | 'verde' | 'azul' | 'rojo' | 'oro' | 'madera' | 'apagado'
  UI.boton = function (g, b, color, texto, tam, colorTexto) {
    const [base, luz, sombra] = BOTON[color] || BOTON.naranja;
    UI.panel(g, b.x, b.y, b.w, b.h, base, luz, sombra, 5);
    if (texto) UI.textoCabe(g, texto, b.x + b.w / 2, b.y + b.h / 2 - 1, tam || 28, b.w - 20, colorTexto || '#ffffff');
  };
  // la ventana de pergamino con marco de madera
  UI.pergamino = function (g, x, y, w, h) {
    UI.panel(g, x, y, w, h, '#6b4424', null, null, 5);
    UI.panel(g, x + 8, y + 8, w - 16, h - 16, C.perg, C.perg2, '#e2cfa6', 4);
  };
  // la franja oscura de los lemas (como el de la portada de Swipe)
  UI.franja = function (g, t, x, y, tam, ancho) {
    fuente(g, tam);
    const w = Math.min(ancho || 500, g.measureText(t).width + 36);
    g.fillStyle = TINTA; g.fillRect(x - w / 2 - 4, y - tam * 0.9 - 4, w + 8, tam * 1.8 + 8);
    g.fillStyle = 'rgba(26,15,31,0.86)'; g.fillRect(x - w / 2, y - tam * 0.9, w, tam * 1.8);
    UI.textoCabe(g, t, x, y, tam, w - 20, C.crema, 'center', 0);
  };
  UI.barra = function (g, x, y, w, h, v, color) {
    UI.panel(g, x, y, w, h, '#2a1830', '#3a2440', TINTA, 3);
    const f = Math.max(0, Math.min(1, v));
    g.fillStyle = color; g.fillRect(x + 6, y + 6, Math.round((w - 12) * f), h - 12);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 6, y + 6, Math.round((w - 12) * f), 3);
  };
  UI.dentro = (p, b) => p.x >= b.x - 4 && p.x <= b.x + b.w + 4 && p.y >= b.y - 4 && p.y <= b.y + b.h + 4;

  // ---------- los dibujos de Yoshi (img/) ----------
  const IMG = UI.IMG = {};
  UI.LISTA_IMG = ['becario', 'descargabot', 'plusbot', 'ladirectora', 'survivalbot', 'servidorbot', 'presidente', 'cajabotin', 'r-taza', 'r-post',
    'r-grapadora', 'r-silla', 'r-auriculares', 'r-tarjeta', 'r-iman', 'i-oro', 'ev-lola', 'soportebot', 'fondo-vestibulo', 'fondo-estudios',
    'fondo-oficinas', 'fondo-lan', 'fondo-servidores', 'fondo-sede', 'i-flecha', 'ceo'];
  UI.cargaImagenes = () => Promise.all(UI.LISTA_IMG.map((n) => new Promise((ok) => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; ok(); };
    im.onerror = () => { console.warn('Basement: falta la imagen', n); ok(); };
    im.src = 'img/' + n + '.png';
  })));
  // pinta un dibujo centrado en (x, y) a `esc` píxeles de pantalla por píxel del dibujo (entero = nítido)
  UI.dibuja = function (g, n, x, y, esc, opc) {
    const im = IMG[n];
    if (!im) return false;
    const o = opc || {}, w = im.width * esc, h = im.height * esc;
    g.save(); g.imageSmoothingEnabled = false;
    if (o.alfa != null) g.globalAlpha = o.alfa;
    if (o.filtro) g.filter = o.filtro;
    g.translate(Math.round(x), Math.round(y));
    if (o.izq) g.scale(-1, 1);
    g.drawImage(im, Math.round(-w / 2), Math.round(o.pie ? -h : -h / 2), Math.round(w), Math.round(h));
    g.restore();
    return true;
  };
  // un fondo vertical (135×240) que llena el rectángulo, recortado y centrado
  UI.fondo = function (g, n, x, y, w, h, oscuro, filtro) {
    const im = IMG[n];
    g.fillStyle = '#120a1c'; g.fillRect(x, y, w, h);
    if (!im) return;
    const s = Math.ceil(Math.max(w / im.width, h / im.height));
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingEnabled = false;
    if (filtro) g.filter = filtro;
    g.drawImage(im, Math.round(x + (w - im.width * s) / 2), Math.round(y + (h - im.height * s) / 2), im.width * s, im.height * s);
    g.filter = 'none';
    if (oscuro) { g.fillStyle = 'rgba(10,5,20,' + oscuro + ')'; g.fillRect(x, y, w, h); }
    g.restore();
  };
  // el fondo de las pantallas de fuera de la bajada: el vestíbulo de Microblizz, oscurecido arriba y abajo
  UI.fondoMenu = function (g, W, H, n) {
    UI.fondo(g, n || 'fondo-vestibulo', 0, 0, W, H);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, 'rgba(10,5,20,.6)'); gr.addColorStop(0.25, 'rgba(10,5,20,.15)'); gr.addColorStop(0.7, 'rgba(10,5,20,.25)'); gr.addColorStop(1, 'rgba(10,5,20,.75)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };
  UI.moneda = (g, x, y, esc) => UI.dibuja(g, 'i-oro', x, y, esc || 2);
})(BAS);

;
// Fans of Basement · Sprites provisionales en píxel: cada dibujo es una lista de filas de letras (cada letra, un color de su paleta;
// el punto es transparente). Se pintan una vez en un lienzo pequeño, con el contorno oscuro de la serie alrededor, y luego se
// escalan sin suavizar. Son de prueba: cuando el juego esté decidido, Yoshi hace el arte de verdad y estos se cambian por PNG.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const CONTORNO = '#161616';
  const DIBUJOS = {
    jugador: { pal: { H: '#3a2416', S: '#f2c08a', e: '#1a1a1a', k: '#2b3445', O: '#ff8a2a', W: '#ffffff', J: '#3b5bdb', Z: '#1a1a1a' }, filas: [
      '...HHHHH....', '..HHHHHHH...', '..HSSSSSHk..', '..SSeSSeSk..', '..SSSSSSSkk.', '...SSSSS..k.', '..OOOOOOO...',
      '.OOOOWOOOO..', '.SOOOWOOOS..', '.SOOOOOOOS..', '..JJJJJJJ...', '..JJJ.JJJ...', '..JJJ.JJJ...', '..ZZZ.ZZZ...'] },
    bug: { pal: { d: '#1b1b1b', G: '#3fa34d', g: '#8fe07a', R: '#ff3b2d' }, filas: [
      '..d.....d..', '...d...d...', '..GGGGGGG..', '.GRGGGGGRG.', '.GGGgGgGGG.', 'dGGGGGGGGGd', '.GGgGGGgGG.', 'd.d.d.d.d.d'] },
    correo: { pal: { W: '#ffffff', w: '#9fb0c8', R: '#e5322d' }, filas: [
      'WWWWWWWWWWWW', 'WwWWWWWWWWwW', 'WWwWWWWWWwWW', 'WWWwWWWWwWWW', 'WWWWwWWwWWWW', 'WWWWWwwWWWWW', 'WWWWWWWWWWWW', 'WRRWWWWWWWWW', 'WWWWWWWWWWWW'] },
    miniCorreo: { pal: { W: '#ffffff', w: '#9fb0c8', R: '#e5322d' }, filas: [
      'WWWWWWWW', 'WwWWWWwW', 'WWwWWwWW', 'WWWwwWWW', 'WRWWWWWW', 'WWWWWWWW'] },
    reunion: { pal: { K: '#1a1a1a', R: '#e5322d', W: '#ffffff', g: '#9fb0c8', E: '#1a1a1a' }, filas: [
      '.K..........K...', 'RRRRRRRRRRRRRRRR', 'RRRRRRRRRRRRRRRR', 'WWWWWWWWWWWWWWWW', 'WggWggWggWggWggW', 'WWWWWWWWWWWWWWWW',
      'WWKKWWWWWWWWKKWW', 'WWWKKWWWWWWKKWWW', 'WWWWEEWWWWEEWWWW', 'WWWWEEWWWWEEWWWW', 'WWWWWWWWWWWWWWWW', 'WWWWWKKKKKKWWWWW',
      'WWWWKWWWWWWKWWWW', 'WggWggWggWggWggW', 'WWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWW'] },
    codigo: { pal: { k: '#0f3a1c', G: '#2fbf5a', L: '#c8ffd4' }, filas: [
      'kkkkkkkkk', 'kGGGGGGGk', 'kGGLGLLGk', 'kGLGLGGLk', 'kGGLLGLGk', 'kGGGGGGGk', 'kkkkkkkkk'] },
    postit: { pal: { Y: '#ffe14a', y: '#e8b923', b: '#3b5bdb' }, filas: [
      'YYYYYYY', 'YYYYYYY', 'YbbbbYY', 'YYYYYYY', 'YbbbYYY', 'YYYYYYY', 'YYYYYyy'] },
    taza: { pal: { G: '#f2b705', g: '#fff3a0' }, filas: [
      'GGGGGGG..', 'GgGGGGGGG', 'GgGGGGG.G', 'GgGGGGG.G', 'GGGGGGGGG', 'GGGGGGG..', 'GGGGGGG..', '.GGGGG...'] },
    cafe: { pal: { s: '#ffffff', W: '#ffffff', C: '#6b3a1e' }, filas: [
      '.s.s...', '..s.s..', 'WWWWWW.', 'WCCCCWW', 'WWWWW.W', 'WWWWWWW', 'WWWWW..', '.WWW...'] },
    caja: { pal: { C: '#e0a85a', D: '#c98f3d', T: '#8a5a24' }, filas: [
      'CCCCCCCCCC', 'CCCCCCCCCC', 'DDDDDDDDDD', 'DDDDTTDDDD', 'DDDDTTDDDD', 'DDDDDDDDDD', 'DDDDDDDDDD', 'DDDDDDDDDD'] },
    grapadora: { pal: { K: '#1a1a1a', R: '#e5322d', r: '#a8201c', S: '#b8c4d6' }, filas: [
      '.RRRRRRRRR.', 'RRRRRRRRRRr', '.rrrrrrrrr.', '..KKKKKKK..', 'SSSSSSSSSSS', 'SSSSSSSSSSS'] },
    // ---- fase 2: mascotas, jefes, paquetes, equipo y la trampa del becario ----
    pato: { pal: { Y: '#ffd23a', y: '#e8b923', e: '#1a1a1a', O: '#ff8a2a' }, filas: [
      '...YYY....', '..YYYYY...', '..YeYYYOO.', '..YYYYYOO.', '...YYY....', '.YYYYYYYY.', 'YYYYYYYYYY', 'YYyYYYYYY.', '.YYYYYYY..'] },
    gato: { pal: { K: '#2b2b35', G: '#5fe05f', P: '#ff9fb0' }, filas: [
      'K.......K..', 'KK.....KK..', 'KKKKKKKKK..', 'KGKKKKKGK..', 'KKKKPKKKK..', '.KKKKKKK...', '.KKKKKKKK.K', '.KKKKKKKKKK', '.KK.KK.KK..'] },
    roomba: { pal: { S: '#c8d2e0', d: '#5a6478', R: '#ff3b2d' }, filas: [
      '...SSSSSS...', '.SSSSSSSSSS.', 'SSSSRRSSSSSS', 'SSSSSSSSSSSS', 'SSSSSSSSSSSS', '.SddddddddS.', '...dddddd...'] },
    dron: { pal: { K: '#2b2b35', S: '#c8d2e0', R: '#ff3b2d', P: '#d9a066', p: '#b07a3e' }, filas: [
      'KKK......KKK', '.K..SSSS..K.', '.KSSSSSSSSK.', '..SSRSSRSS..', '...SSSSSS...', '....K..K....', '..PPPPPPPP..', '..PpPPPPpP..', '..PPPPPPPP..'] },
    jefe_producto: { pal: { H: '#2b2b35', S: '#f2c08a', K: '#1a1a1a', M: '#a8201c', B: '#26385c', R: '#e5322d', Z: '#1a1a1a' }, filas: [
      '....HHHHHH....', '...HHHHHHHH...', '...HSSSSSSH...', '...SKKSSKKS...', '...SSSSSSSS...', '....SSMMSS....', '.....SSSS.....', '..BBBBRRBBBB..',
      '.BBBBBRRBBBBB.', '.BBBBBRRBBBBB.', '.SBBBBRRBBBBS.', '.SBBBBBBBBBBS.', '..BBBBBBBBBB..', '..BBBB..BBBB..', '..BBBB..BBBB..', '..ZZZZ..ZZZZ..'] },
    jefe_rrhh: { pal: { H: '#7a3b1e', S: '#f2c08a', e: '#1a1a1a', M: '#a8201c', G: '#2f7d4f', W: '#ffffff', R: '#e5322d', K: '#2b2b35', Z: '#1a1a1a' }, filas: [
      '....HHHHHH....', '...HHHHHHHHH..', '..HHSSSSSSHH..', '..HHSeSSeSHH..', '..HHSSSSSSHH..', '..HH.SMMS.HH..', '.....SSSS.....', '..GGGGGGGGGG..',
      '.GGGGWWWWGGGG.', '.GGGGWWWWGGGGR', '.SGGGWWWWGGGRR', '.SGGGGGGGGGG..', '..KKKKKKKKKK..', '..KKKKKKKKKK..', '...SS....SS...', '...ZZ....ZZ...'] },
    jefe_lanzamiento: { pal: { d: '#1b1b1b', R: '#e5322d', r: '#8a1712', Y: '#ffe14a', K: '#1a1a1a' }, filas: [
      '...d........d...', '....d......d....', '....dd....dd....', '...RRRRRRRRRR...', '..RRRRRRRRRRRR..', '.RRYYRRRRRRYYRR.', '.RRYKRRRRRRKYRR.',
      'dRRRRRrRRrRRRRRd', '.RRRrRRRRRRrRRR.', 'dRRRRRRRRRRRRRRd', '.RRrRRRRRRRRrRR.', 'd.d.d.d..d.d.d.d'] },
    jefe_accionistas: { pal: { K: '#2b2b35', R: '#e5322d', G: '#ffe14a', M: '#d9b56b', W: '#ffffff', D: '#2fbf5a' }, filas: [
      '....KKKKKK....', '....KKKKKK....', '....KRRRRK....', '..KKKKKKKKKK..', '.....GGGG.....', '....GGGGGG....', '...MMMMMMMM...', '..MMWMMMMWWM..',
      '.MMMKMMMMWKWM.', '.MMMMMMMMMWMM.', 'MMMMMMKKMMMMMM', 'MMMMDDDDDDMMMM', 'MMMMMDDDDMMMMM', '.MMMMMMMMMMMM.', '..MMMMMMMMMM..', '...MMMMMMMM...'] },
    paquete: { pal: { C: '#e0a85a', D: '#c98f3d', T: '#8a5a24', L: '#ffffff' }, filas: [
      'CCCCTTCCCC', 'CCCCTTCCCC', 'DDDDTTDDDD', 'DDDDTTDDDD', 'DLLLTTDDDD', 'DLLLTTDDDD', 'DDDDTTDDDD', 'DDDDTTDDDD'] },
    paqueteJefe: { pal: { C: '#b0703a', D: '#8a5424', T: '#ffe14a', L: '#e5322d' }, filas: [
      'CCCCTTCCCC', 'CCCCTTCCCC', 'DDDDTTDDDD', 'DDDDTTDDDD', 'DLLLTTDDDD', 'DLLLTTDDDD', 'DDDDTTDDDD', 'DDDDTTDDDD'] },
    teclado: { pal: { K: '#2b3445', W: '#e8eef7' }, filas: ['KKKKKKKKKKKK', 'KWKWKWKWKWKK', 'KKWKWKWKWKWK', 'KWKWWWWWWKWK', 'KKKKKKKKKKKK'] },
    auriculares: { pal: { K: '#2b3445', R: '#e5322d' }, filas: [
      '...KKKKK...', '..K.....K..', '.K.......K.', '.K.......K.', 'K.........K', 'KK.......KK', 'RRK.....KRR', 'RRR.....RRR', 'RRR.....RRR', '.R.......R.'] },
    silla: { pal: { B: '#3b5bdb', K: '#2b2b35' }, filas: [
      '..BBBBBB..', '..BBBBBB..', '..BBBBBB..', '..BBBBBB..', '...BBBB...', '....KK....', '.BBBBBBBB.', '.BBBBBBBB.', '....KK....', '....KK....', '.KKKKKKKK.', '.K..KK..K.'] },
    fotocopiadora: { pal: { S: '#d0d8e4', K: '#2b3445', W: '#ffffff', G: '#5fe05f', D: '#8a97ab' }, filas: [
      'SSSSSSSSSSSSSS', 'SKKKKKKKKKKKKS', 'SSSSSSSSSSSSSS', 'SSWWWWWWWWWWSS', 'SSSSSSSSSSSSSS', 'SSSSSSSSGGSSSS', 'SSSSSSSSSSSSSS', 'SDDDDDDDDDDDDS', 'SDDDDDDDDDDDDS', 'SSSSSSSSSSSSSS'] },
    // ---- 0.6.0: los muebles que se rompen y los materiales del taller ----
    taquilla: { pal: { G: '#7a8aa0', g: '#5a6a80', K: '#2b3445', Y: '#ffd23a' }, filas: [
      'GGGGGGGGGGGG', 'GgggggGgggggG'.slice(0, 12), 'GgKKKgGgKKKg', 'GggggggGgggg'.slice(0, 12), 'GgggYgGgggYg', 'GggggggGgggg'.slice(0, 12), 'GgggggGggggg',
      'GgggggGggggg', 'GgKKKgGgKKKg', 'GgggggGggggg', 'GgggggGggggg', 'GGGGGGGGGGGG', 'K.KK....KK.K'] },
    maquina: { pal: { R: '#e5322d', r: '#a8201c', W: '#ffffff', K: '#2b2b35', C: '#6b3a1e', Y: '#ffd23a' }, filas: [
      'RRRRRRRRRRR', 'RWWWWWWWWWR', 'RWCCCCCCCWR', 'RWWWWWWWWWR', 'RRRRRRRRRRR', 'RKKKKKRYRYR', 'RK...KRRRRR', 'RK.W.KRYRYR', 'RKKKKKRRRRR', 'rrrrrrrrrrr', 'r.r.....r.r'] },
    rack: { pal: { K: '#22242c', S: '#4a4f5f', G: '#5fe05f', R: '#ff3b2d', B: '#3b8de0' }, filas: [
      'KKKKKKKKKK', 'KSSSSSSSSK', 'KSGSBSSSSK', 'KSSSSSSSSK', 'KSRSGSSSSK', 'KSSSSSSSSK', 'KSGSGSSSSK', 'KSSSSSSSSK', 'KSBSRSSSSK', 'KSSSSSSSSK', 'KSGSSSSSSK', 'KSSSSSSSSK', 'KKKKKKKKKK', 'K.K....K.K'] },
    tornillo: { pal: { S: '#c8d2e0', s: '#8a96aa' }, filas: ['.SSSS.', 'SSssSS', '.SSSS.', '..Ss..', '..sS..', '..Ss..', '..sS..', '...s..'] },
    cable: { pal: { R: '#e5322d', Y: '#ffd23a', K: '#2b2b35' }, filas: ['KK......', 'KKRR....', '...RR...', '....RR..', '...RR...', '..RR....', '...RRYY.', '.....YYK'] },
    chip: { pal: { G: '#2f7d4f', g: '#8fe07a', S: '#c8d2e0', K: '#1a1a1a' }, filas: ['.S.S.S.S.', 'GGGGGGGGG', 'GKKKKKKKG', 'SKgKgKgKS', 'GKKKKKKKG', 'SKgKgKgKS', 'GKKKKKKKG', 'GGGGGGGGG', '.S.S.S.S.'] },
    disco: { pal: { Y: '#ffd23a', y: '#c8901a', W: '#fff3a0', K: '#2b2b35' }, filas: ['..YYYYY..', '.YYWWYYY.', 'YYWYYYYYY', 'YYYYKYYYY', 'YYYKKKYYY', 'YYYYKYYYY', 'YYYYYYYyY', '.YYYYYyy.', '..yyyyy..'] },
    // ---- 0.4.0: las armas que no tienen dibujo de Yoshi ----
    lanzaclips: { pal: { S: '#c8d2e0' }, filas: [
      '..SSSSS..', '.S.....S.', '.S.SSS.S.', '.S.S.S.S.', '.S.S.S.S.', '.S.S.S.S.', '.S.S...S.', '.S.SSSSS.', '.S.......'] },
    taladro: { pal: { K: '#2b2b35', O: '#ff8a2a', S: '#c8d2e0' }, filas: [
      '...KKKKKK...', '..KOOOOOOKSS', '..KOOOOOOKSS', '...KKOOKK...', '....KOOK....', '....KOOK....', '....KKKK....'] },
    extintor: { pal: { K: '#2b2b35', R: '#e8413a', W: '#ffffff' }, filas: [
      '..KK..', '.KKKK.', '..KK.K', '.RRRR.', 'RRRRRR', 'RWWWRR', 'RWWWRR', 'RRRRRR', 'RRRRRR', 'RRRRRR', 'RRRRRR', '.RRRR.'] },
    raton: { pal: { B: '#3a8ee6', K: '#1a1a1a' }, filas: [
      '..BBBB..', '.BBKBBB.', 'BBBKBBBB', 'BBBKBBBB', 'BBBBBBBB', 'BBBBBBBB', 'BBBBBBBB', 'BBBBBBBB', '.BBBBBB.', '..BBBB..'] },
    taza_hud: { pal: { W: '#ffffff', C: '#6b3a1e', s: '#ffffff' }, filas: [
      '.s..s....', '..s..s...', 'WWWWWWW..', 'WCCCCCWWW', 'WWWWWWW.W', 'WWWWWWW.W', 'WWWWWWWWW', 'WWWWWWW..', '.WWWWW...'] },
  };

  // El becario es el jugador con la sudadera verde.
  DIBUJOS.becario = { pal: { ...DIBUJOS.jugador.pal, O: '#3fa34d' }, filas: DIBUJOS.jugador.filas };

  // Pinta el dibujo en un lienzo de (ancho+2)×(alto+2) píxeles: el borde de 1 píxel es el contorno.
  function pintar(d, blanco) {
    const h = d.filas.length, w = d.filas[0].length, c = document.createElement('canvas');
    c.width = w + 2; c.height = h + 2;
    const g = c.getContext('2d'), lleno = (x, y) => y >= 0 && y < h && x >= 0 && x < w && d.filas[y][x] !== '.';
    g.fillStyle = CONTORNO;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!lleno(x, y) && vecino(lleno, x, y)) g.fillRect(x + 1, y + 1, 1, 1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = d.filas[y][x];
      if (ch === '.') continue;
      g.fillStyle = blanco ? '#ffffff' : d.pal[ch];
      g.fillRect(x + 1, y + 1, 1, 1);
    }
    return c;
  }
  function vecino(lleno, x, y) { return lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1); }

  const CACHE = {};
  // Añade un dibujo más (lo usan las capas del aspecto del becario, aspecto.js). Si ya existe, no lo cambia.
  B.registraDibujo = function (nombre, d) { if (!DIBUJOS[nombre]) DIBUJOS[nombre] = d; };
  // El lienzo de un dibujo (y su versión toda blanca, para el destello al recibir un golpe).
  B.sprite = function (nombre, blanco) {
    const k = nombre + (blanco ? ':b' : '');
    if (!CACHE[k]) CACHE[k] = pintar(DIBUJOS[nombre], blanco);
    return CACHE[k];
  };

  // Lo dibuja centrado en (x, y) con cada píxel del dibujo de `px` unidades; volteado si mira a la izquierda.
  B.dibujaSprite = function (g, nombre, x, y, px, opc) {
    const o = opc || {}, c = B.sprite(nombre, o.blanco), w = c.width * px, h = c.height * px;
    g.save();
    g.imageSmoothingEnabled = false;
    if (o.alfa != null) g.globalAlpha = o.alfa;
    g.translate(Math.round(x), Math.round(y));
    if (o.izq) g.scale(-1, 1);
    if (o.giro) g.rotate(o.giro);
    g.drawImage(c, -w / 2, -h / 2, w, h);
    g.restore();
  };
})(BAS);

;
// Fans of Basement · Las capas del aspecto del becario (solo pantalla, datos): cada pieza es un dibujo en píxel (filas de letras
// como en sprites.js) colocado sobre la rejilla del dibujo del becario (56×64, img/becario.png). Hay piezas del cargo (corbata,
// gafas, traje, maletín, corona), del equipo (auriculares, teclado a la espalda y silla, del color de su rareza), de la formación
// (termo o cafetera en lugar del vaso, mochila, pósits y medallas) y el arma en la mano libre (MANO, que también sirve de icono
// de las armas nuevas). Son provisionales: cuando Yoshi haga el arte, cada pieza se cambia por su PNG sin tocar el juego.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  // x, y = dónde va su esquina en la rejilla del becario; detras = se pinta antes que él; borra = tapa el vaso de café.
  const P = (x, y, filas, pal, mas) => ({ x, y, filas, pal, ...mas });
  const ancho = (f, n) => (f + '.'.repeat(n)).slice(0, n);
  const traje = ['SSSSSSSSWWWWSSSSSSSSSS', 'SSSSSSSSWWWWSSSSSSSSSS', 'SSSSSSSlWWWWlSSSSSSSSS', 'SSSSSSlSWWWWSlSSSSSSSS',
    'SSSSSSSSWWWWSSSSSSSSSS', 'SSSSSSSSWWWWSSSSSSSSSS', 'SSSSSSSSSWWSSSSSSSSSSS', 'SSSSSSSSSSSSSSSSSSSSSS', 'SSSSSSSSSSSSSSSSSSSSSS',
    'SSSSSSSSSSSBSSSSSSSSSS', 'SSSSSSSSSSSSSSSSSSSSSS', 'SSSSSSSSSSSBSSSSSSSSSS'].concat(Array(8).fill('SSSSSSSSSSSSSSSSSSSSSS'));

  const CAPA = B.capasAspecto = {
    corbata: (c) => P(25, 33, ['.TT.', '.TT.', 'TTTT', '.TT.', '.TT.', 'TTTT', 'TTTT', '.TT.'], { T: c }),
    traje: (c) => P(14, 33, traje, { S: c, l: '#00000055', W: '#ffffff', B: '#ffe14a' }),
    manga: (c) => P(6, 35, ['..SSSSSS', '.SSSSSSS', 'SSSSSSSS', 'SSSSSSSS', 'SSSSSSS.', 'SSSSSS..', 'SSSSS...', 'WWWW....'], { S: c, W: '#ffffff' }),
    mangaD: (c) => P(36, 33, ['SSSSSS..', 'SSSSSSS.', 'SSSSSSSS', '.SSSSSSS', '..SSSSSS', '...SSSWW'], { S: c, W: '#ffffff' }),
    gafas: () => P(14, 14, ['KKKKKKKKKKKKKKKKKKKKKKKK', 'KLLLLLLK........KLLLLLLK', 'KLLLLLLK........KLLLLLLK', '.KKKKKK..........KKKKKK.'], { K: '#161616', L: '#a8e8ff' }),
    gafasSol: () => P(14, 14, ['KKKKKKKKKKKKKKKKKKKKKKKK', 'KWKKKKKK........KWKKKKKK', 'KKKKKKKK........KKKKKKKK', '.KKKKKK..........KKKKKK.'], { K: '#161616', W: '#ffffff' }),
    corona: () => P(16, -9, ['Y.....Y.....Y', 'YY...YYY...YY', 'YYY.YYYYY.YYY', 'YYYYYYYYYYYYY', 'YRYYYBYBYYYRY', 'YYYYYYYYYYYYY'], { Y: '#ffd23a', R: '#e5322d', B: '#3b8de0' }),
    maletin: () => P(43, 44, ['..KKKK..', '..K..K..', 'MMMMMMMM', 'MMMMMMMM', 'MMMYYMMM', 'MMMMMMMM', 'MMMMMMMM'], { K: '#161616', M: '#6b3a1e', Y: '#ffd23a' }),
    // ---- equipo ----
    auriculares: (c) => P(-1, -3, [
      ancho('.....' + 'B'.repeat(33), 46), ancho('...BB' + '.'.repeat(35) + 'BB', 46), ancho('..B' + '.'.repeat(39) + 'B', 46),
      ancho('.B' + '.'.repeat(41) + 'B', 46), ancho('.B' + '.'.repeat(41) + 'B', 46)].concat(Array(6).fill(ancho('B' + '.'.repeat(43) + 'B', 46)), [
      'CCCC.......................................CCC', 'CCCCC......................................CCC', 'CCdCC......................................CdC', 'CCdCC......................................CdC',
      'CCdCC......................................CdC', 'CCdCC......................................CdC', 'CCCCC......................................CCC', 'CCCC.......................................CCC']), { B: '#2b2b35', C: c, d: '#ffffff' }),
    teclado: (c) => P(41, -10, Array(10).fill(['KKKKKKKK', 'KwKwKwKK']).flat().concat(['KKKKKKKK', 'KCCCCCCK', 'KKKKKKKK']), { K: '#3a3f4f', w: '#dfe6f0', C: c }, { detras: true }),
    silla: (c, trono) => {
      const fila = (b) => ancho(b.repeat(48), 48), resp = 'RRCCRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRCCRR';
      const alto = (trono ? Array(16).fill(ancho('..RRRCCRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRCCRRR', 48)) : []).concat(Array(24).fill(resp));
      const base = ['......................KKKK......................', '......................KKKK......................',
        '....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....', '...WWW..............WWWWWW.............WWW.....', '...WWW..............WWWWWW.............WWW.....'];
      return P(1, trono ? 6 : 22, alto.concat(Array(10).fill(fila('.')), base), { R: trono ? '#2b2b35' : '#4a4f5f', C: c, K: '#7a8090', W: '#161616' }, { detras: true });
    },
    // ---- formación ----
    termo: () => P(43, 22, ['..KKKKK..', '.SSSSSSS.', '.SSSSSSS.', '.SWSSSSS.', '.SWSSSSS.', '.SSSSSSS.', '.SSRRRSS.', '.SSSSSSS.', '.SSSSSSS.', '.SSSSSSS.', '.SSSSSSS.', '..SSSSS..'],
      { K: '#161616', S: '#9aa4b4', W: '#ffffff', R: '#e5322d' }, { borra: true }),
    cafetera: () => P(42, 22, ['...KKKKK.....', '..KKKKKKK....', '.GGGGGGGGG...', '.GCCCCCCCGKK.', '.GCCCCCCCG..K', '.GCCCCCCCG..K', '.GCCCCCCCG..K', '.GCCCCCCCGKK.', '.GGGGGGGGG...', '..KKKKKKK....', '.KKKKKKKKK...'],
      { K: '#161616', G: '#bfe9ff', C: '#6b3a1e' }, { borra: true }),
    mochila: (grande) => P(grande ? -2 : 1, grande ? 24 : 30, Array(grande ? 30 : 22).fill(grande ? 'MMMMMMMMMMMM' : 'MMMMMMMMM').map((f, i) => (i === 6 ? f.replace(/M/g, 'm') : f)),
      { M: grande ? '#c98f3d' : '#8a5a24', m: '#5a3a14' }, { detras: true }),
    postits: () => P(8, 1, ['YYY...............PPP...', 'YYY.......GGG......PPP..', 'YYY.......GGG.......PPP.', '..........GGG...........'], { Y: '#ffe14a', P: '#ff9fb0', G: '#8fe07a' }),
    medallas: () => P(16, 46, ['R..B..Y', 'Y..W..R', 'Y..W..R'], { R: '#e5322d', B: '#3b8de0', Y: '#ffd23a', W: '#ffffff' }),
  };

  // El arma en la mano libre (la izquierda del dibujo: la del vaso no se toca), con la punta hacia fuera.
  B.manoArma = {
    grapadora: P(-14, 41, ['..RRRRRRRRRRRRRR.', '.RRRRRRRRRRRRRRRR', 'RRRRRRRRRRRRRRRRr', '.rrrrrrrrrrrrrrrr', '...KKKKKKKKKKKK..', 'SSSSSSSSSSSSSSSSS', 'SSSSSSSSSSSSSSSSS'], { R: '#e5322d', r: '#a8201c', K: '#161616', S: '#b8c4d6' }),
    clips: P(-17, 38, ['.........YYYYYY...', '.........YSSSSY...', '.........YYYYYY...', 'SSSSSSSSSSSSSSSSSS', 'KSSSSSSSSSSSSSSSSS', 'SSSSSSSSSSSSSSSSSS', 'ssssssssssssssssss', '............GGG...', '............GGG...', '............GGG...', '............GGG...'], { S: '#c8d2e0', s: '#8a96aa', K: '#161616', Y: '#ffd23a', G: '#3a3f4f' }),
    taladro: P(-19, 38, ['........YYYYYYYYYY', '........YYYYYYYYYY', 'GGGGGGGGYYYYYYYYYY', 'GgGgGgGGYYYYYYYYYY', 'GGGGGGGGYYYYYYYYYY', '........YYYYYYYYYY', '............KKKK..', '............KKKK..', '............KKKK..', '...........YYYYYY.', '...........YYYYYY.'], { Y: '#ffc21a', G: '#9aa4b4', g: '#5a6478', K: '#161616' }),
    extintor: P(-9, 30, ['...KKKKKK..', '..KK...K...', '.K...RRRR..', 'K...RRRRRR.', 'K..RRRRRRRR', '...RRRRRRRR', '...RWWWWWWR', '...RWKKKKWR', '...RWWWWWWR'].concat(Array(9).fill('...RRRRRRRR'), ['....RRRRRR.']), { K: '#161616', R: '#e5322d', W: '#ffffff' }),
    raton: P(-15, 39, ['.....WWWWWWW.......', '...WWWWKWWWWW......', '..WWWWWKWWWWWW.....', '.WWWWWWKWWWWWWW....', '.WWWWWWWWWWWWWWLLL.', '.WWWWWWWWWWWWWW...L', '.WWWWWWWWWWWWWW...L', '..WWWWWWWWWWWW....L', '...WWWWWWWWWW......', '.....WWWWWW........'], { W: '#eef2f8', K: '#161616', L: '#ff3b2d' }),
    cinta: P(-12, 39, ['....TTTTTT....', '..TTttttttTT..', '.TTt......tTT.', '.Tt........tT.', '.Tt........tT.', '.TTt......tTT.', 'GGTTttttttTTGG', 'GGGGGGGGGGGGGG', 'GGGGGGGGGGGGGG'], { T: '#e8d9a8', t: '#bfa96a', G: '#5a6478' }),
    perforadora: P(-12, 42, ['..KKKKKKKKKKK.', '.KKKKKKKKKKKKK', '...SS.....SS..', 'SSSSSSSSSSSSSS', 'SSsSSSSSSSsSSS', 'SSSSSSSSSSSSSS'], { K: '#3a3f4f', S: '#9aa4b4', s: '#161616' }),
    abrecartas: P(-15, 45, ['.SSSSSSSSSSSSYYYYYY', 'SSSSSSSSSSSSSYyYyYY', '.sssssssssssSYYYYYY'], { S: '#e0e6ee', s: '#9aa4b4', Y: '#ffd23a', y: '#c8901a' }),
    boli: P(-13, 45, ['..BBBBBBCBBBBWWKK', 'SSBBBBBBBBBBBWWKK', '..BBBBBBBBBBBWWKK'], { B: '#3b5bdb', C: '#c8d2e0', W: '#ffffff', K: '#3a3f4f', S: '#c8d2e0' }),
    impresora: P(-15, 40, ['....SSSSSSSSSS', '....SKKKKKKKKS', 'WWWWSSSSSSSSSS', 'WggWSSSSSSGSSS', 'WWWWSSSSSSSSSS', '....SSSSSSSSSS', '....dddddddddd'], { S: '#d0d8e4', K: '#3a3f4f', W: '#ffffff', g: '#9fb0c8', G: '#5fe05f', d: '#8a97ab' }),
    trituradora: P(-15, 40, ['..SSSSSSSSSSSS', '..SKKKKKKKKKKS', 'WWSSSSSSSSSSSS', 'W.SSSSSSRSSSSS', 'WWSSSSSSSSSSSS', '.W.SSSSSSSSSSS', 'W.W.ddddddddd.'], { S: '#6a7080', K: '#22242c', W: '#ffffff', R: '#ff3b2d', d: '#3a3f4f' }),
    router: P(-12, 40, ['.K......K.....', '.K......K.....', '.K......K.....', 'KKKKKKKKKKKKKK', 'KGKGKGKKKKKKKK', 'KKKKKKKKKKKKKK'], { K: '#4a4f5f', G: '#5fe05f' }),
    laser: P(-15, 45, ['......KKKKKKSKKK', 'R.R.RRKKKKKKSKKK', '......KKKKKKSKKK'], { R: '#ff3b2d', K: '#4a4f5f', S: '#c8d2e0' }),
    sello: P(-8, 38, ['....MMMM....', '...MMMMMM...', '....MMMM....', '.....MM.....', '.....MM.....', 'MMMMMMMMMMMM', 'RRRRRRRRRRRR'], { M: '#8a5a24', R: '#e5322d' }),
    proyector: P(-16, 41, ['Y.....SSSSSSSSS', 'YY..LLSSSSSSSSS', 'YYYLLLSSSKKSSSS', 'YY..LLSSSSSSSSS', 'Y.....SSSSSSSSS', '.......d.....d.'], { Y: '#fff3a0', L: '#3b8de0', S: '#d0d8e4', K: '#3a3f4f', d: '#5a6070' }),
    taza: P(-12, 39, ['.CC..........', 'C..C.WWWWWW..', '.C..WCCCCCCW.', '....WWWWWWWWW', '....WWWWWWW.W', '....WWWWWWWWW', '....WWWWWWW..', '.....WWWWW...'], { C: '#6b3a1e', W: '#ffd23a' }),
    industrial: P(-15, 41, ['..KKKKKKKKKKKKKKKK.', '.KKKKYKKYKKYKKKKKKK', 'KKKKKKKKKKKKKKKKKKk', '.kkkkkkkkkkkkkkkkkk', '...RRRRRRRRRRRRRR..', 'SSSSSSSSSSSSSSSSSSS', 'SSSSSSSSSSSSSSSSSSS'], { K: '#4a4f5f', k: '#22242c', Y: '#ffd23a', R: '#e5322d', S: '#9aa4b4' }),
  };

  // Las piezas del cargo, de Becario a CEO (AJ.rangos).
  const GRIS = '#5a6070', NEGRO = '#22242c', BLANCO = '#e8ecf2', ROJA = '#e5322d', AZUL = '#3b5bdb', ORO = '#ffd23a';
  const vestido = (c, corbata) => [CAPA.manga(c), CAPA.mangaD(c), CAPA.traje(c), CAPA.corbata(corbata)];
  B.cargoAspecto = [
    () => [],
    () => [CAPA.corbata(ROJA)],
    () => [CAPA.corbata(AZUL), CAPA.gafas()],
    () => [...vestido(GRIS, ROJA), CAPA.gafas()],
    () => vestido(NEGRO, ORO),
    () => [...vestido(NEGRO, ROJA), CAPA.gafasSol(), CAPA.maletin()],
    () => [...vestido(BLANCO, ORO), CAPA.gafasSol(), CAPA.corona()],
  ];
})(BAS);

;
// Fans of Basement · El aspecto del becario (solo pantalla): junta en un lienzo el dibujo del becario (img/becario.png) con las capas
// de lo que llevas (aspecto-capas.js): detrás, la silla, la mochila y el teclado; delante, el traje del cargo, el arma en la mano,
// el termo o la cafetera en lugar del vaso, los auriculares, las gafas, los pósits y la corona. Qué capas tocan lo dice
// BAS.aspectoDe (progreso.js). Cada combinación se pinta una vez y se guarda; luego se escala sin suavizar.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, CAPA = B.capasAspecto, CONTORNO = '#161616';
  const L = { w: 80, h: 80, ox: 22, oy: 12 };   // el lienzo y dónde va la esquina del becario
  const MEDIO = { x: L.ox + 28, y: L.oy + 32 };   // el centro del becario dentro del lienzo
  const VASO = [44, 24, 12, 18];                    // lo que se borra del dibujo cuando el vaso se cambia por otra cosa

  // Los iconos de las armas que no tienen dibujo propio: el mismo dibujo que llevan en la mano.
  for (const id of Object.keys(B.manoArma)) B.registraDibujo('arma-' + id, { pal: B.manoArma[id].pal, filas: B.manoArma[id].filas });

  // Una pieza, píxel a píxel, con el contorno oscuro de la serie alrededor.
  function pieza(g, c) {
    const lleno = new Map();
    c.filas.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (c.pal[f[i]]) lleno.set((L.ox + c.x + i) + ',' + (L.oy + c.y + j), c.pal[f[i]]); });
    g.fillStyle = CONTORNO;
    for (const k of lleno.keys()) {
      const [x, y] = k.split(',').map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!lleno.has((x + dx) + ',' + (y + dy))) g.fillRect(x + dx, y + dy, 1, 1);
    }
    for (const [k, color] of lleno) { const [x, y] = k.split(',').map(Number); g.fillStyle = color; g.fillRect(x, y, 1, 1); }
  }

  // Las capas que tocan, en el orden en que se pintan.
  function piezas(AJ, a) {
    const eq = a.equipo, f = a.formacion, color = (h) => AJ.colorRareza[eq[h]], lista = [];
    if (eq.silla) lista.push(CAPA.silla(color('silla'), eq.silla === 'legendario'));
    if (f.logistica) lista.push(CAPA.mochila(f.logistica > 1));
    if (eq.teclado) lista.push(CAPA.teclado(color('teclado')));
    lista.push(...(B.cargoAspecto[a.rango] || B.cargoAspecto[0])());
    if (f.productividad > 1) lista.push(CAPA.medallas());
    lista.push(B.manoArma[a.arma] || B.manoArma.grapadora);
    if (f.bienestar) lista.push(f.bienestar > 1 ? CAPA.cafetera() : CAPA.termo());
    if (eq.auriculares) lista.push(CAPA.auriculares(color('auriculares')));
    if (f.productividad) lista.push(CAPA.postits());
    return lista;
  }

  function becario(sinVaso) {
    const im = UI.IMG.becario, c = document.createElement('canvas');
    c.width = im.width; c.height = im.height;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    if (sinVaso) g.clearRect(...VASO);
    return c;
  }

  const HECHOS = new Map();
  function lienzo(AJ, a) {
    const k = JSON.stringify(a);
    if (HECHOS.has(k)) return HECHOS.get(k);
    const c = document.createElement('canvas'), g = c.getContext('2d'), lista = piezas(AJ, a);
    c.width = L.w; c.height = L.h;
    lista.filter((p) => p.detras).forEach((p) => pieza(g, p));
    g.drawImage(becario(lista.some((p) => p.borra)), L.ox, L.oy);
    lista.filter((p) => !p.detras).forEach((p) => pieza(g, p));
    HECHOS.set(k, c);
    return c;
  }

  // Pinta el becario con su aspecto `a` centrado en (x, y), con cada píxel de `esc` (como UI.dibuja('becario', ...)).
  UI.becario = function (g, AJ, a, x, y, esc, opc) {
    if (!UI.IMG.becario) return;
    const o = opc || {}, c = lienzo(AJ, a);
    g.save(); g.imageSmoothingEnabled = false;
    if (o.alfa != null) g.globalAlpha = o.alfa;
    g.drawImage(c, Math.round(x - MEDIO.x * esc), Math.round(y - MEDIO.y * esc), L.w * esc, L.h * esc);
    g.restore();
  };
})(BAS);

;
// Fans of Basement · Efectos (solo pantalla): chispas y confeti de partículas, números de daño que suben y se desvanecen, textos
// flotantes de botín, carteles grandes en el centro y el temblor de pantalla. Todo con listas fijas que se reutilizan (pooling):
// no se crean objetos nuevos en cada fotograma, para que el móvil no dé tirones.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const MAX_PART = 260, MAX_NUM = 50;
  const part = Array.from({ length: MAX_PART }, () => ({ vivo: false, x: 0, y: 0, vx: 0, vy: 0, t: 0, dura: 1, color: '#fff', tam: 2, grav: 0 }));
  const nums = Array.from({ length: MAX_NUM }, () => ({ vivo: false, x: 0, y: 0, t: 0, dura: 0.7, texto: '', color: '#fff', tam: 12 }));
  let iPart = 0, iNum = 0;
  const FX = B.efectos = { temblor: 0, carteles: [] };

  function libre(lista, i) { return lista[i % lista.length]; }

  FX.chispas = function (x, y, n, color, fuerza, grav) {
    for (let k = 0; k < n; k++) {
      const p = libre(part, iPart++), a = Math.random() * Math.PI * 2, v = (0.4 + Math.random()) * (fuerza || 90);
      Object.assign(p, { vivo: true, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, dura: 0.3 + Math.random() * 0.35, color, tam: 2 + Math.floor(Math.random() * 2), grav: grav || 0 });
    }
  };
  FX.confeti = (x, y) => { for (const c of ['#ffe14a', '#ff8a2a', '#5fe05f', '#4fc3ff', '#ffffff']) FX.chispas(x, y, 8, c, 160, 260); };

  FX.numero = function (x, y, texto, color, tam) {
    const n = libre(nums, iNum++);
    Object.assign(n, { vivo: true, x: x + (Math.random() - 0.5) * 10, y, t: 0, dura: 0.75, texto: String(texto), color: color || '#fff', tam: tam || 12 });
  };

  FX.cartel = function (texto, color, dura, sub) {
    FX.carteles = FX.carteles.filter((c) => c.t < c.dura - 0.2);
    FX.carteles.push({ texto, color, dura: dura || 1.6, sub: sub || '', t: 0 });
  };

  FX.limpiar = function () { for (const p of part) p.vivo = false; for (const n of nums) n.vivo = false; FX.carteles = []; FX.temblor = 0; };

  FX.paso = function (dt) {
    for (const p of part) {
      if (!p.vivo) continue;
      p.t += dt; if (p.t >= p.dura) { p.vivo = false; continue; }
      p.vx *= 0.92; p.vy = p.vy * 0.92 + p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (const n of nums) { if (!n.vivo) continue; n.t += dt; n.y -= 34 * dt; if (n.t >= n.dura) n.vivo = false; }
    for (const c of FX.carteles) c.t += dt;
    FX.carteles = FX.carteles.filter((c) => c.t < c.dura);
    FX.temblor = Math.max(0, FX.temblor - dt * 40);
  };

  // Partículas y números van en el mundo (con la cámara puesta); los carteles, en la pantalla.
  FX.dibujarMundo = function (g, texto) {
    for (const p of part) {
      if (!p.vivo) continue;
      g.globalAlpha = 1 - p.t / p.dura; g.fillStyle = p.color;
      g.fillRect(Math.round(p.x), Math.round(p.y), p.tam, p.tam);
    }
    g.globalAlpha = 1;
    for (const n of nums) {
      if (!n.vivo) continue;
      g.globalAlpha = Math.min(1, 2.5 * (1 - n.t / n.dura));
      texto(g, n.texto, n.x, n.y, n.tam, n.color);
    }
    g.globalAlpha = 1;
  };

  FX.dibujarCarteles = function (g, texto, W, H) {
    const UI = B.ui;
    for (const c of FX.carteles) {
      const entra = Math.min(1, c.t / 0.15), sale = Math.min(1, (c.dura - c.t) / 0.3), k = 0.7 + 0.3 * entra;
      g.save(); g.globalAlpha = Math.max(0, sale); g.translate(W / 2, H * 0.3); g.scale(k, k);
      UI.textoCabe(g, c.texto, 0, 0, 46, W - 40, c.color, 'center', 7);
      if (c.sub) UI.franja(g, c.sub, 0, 54, 18, W - 40);
      g.restore();
    }
  };
})(BAS);

;
// Fans of Basement · Sensación de juego (solo pantalla): lo que hace que cada golpe se sienta, sin tocar las reglas. Una pausa
// cortísima al tumbar algo grande o al recibir un golpe, cámara lenta y destello al vencer a un jefe, la racha de bajas («x25»,
// con cartel en 10, 25, 50 y 100), los críticos en grande y los bichos que se aplastan al recibir. principal.js le pasa los
// eventos de la bajada y le pide cuánto avanza el tiempo (velocidad); la vista le pide el destello y la racha para pintarlos.
// Y la entrada de cada jefe, de película: la bajada se para, bandas negras, su nombre y lo que comenta Lola.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const S = B.sensacion = { pausa: 0, lento: 0, flash: 0, racha: 0, rachaT: 0, mejorRacha: 0, intro: null };
  const INTRO = { dura: 2.6 };
  const JEFE = {
    producto: ['Jefa de Marketing y de tu vida', 'Se tapa con su escudo de PowerPoint. Dispárale cuando lo baje.'],
    rrhh: ['Despide antes de preguntar', 'Sus sellos de DESPEDIDO van en abanico: busca el hueco.'],
    lanzamiento: ['Sale hoy, funcione o no', 'Invoca bugs sin parar. Limpia los pequeños y no te quedes quieto.'],
    accionistas: ['Solo le importa el dividendo', 'Lanza anillos de monedas. Muévete entre ellas.'],
    becario2004: ['Lleva atrapado aquí desde 2004', '¡Es el becario que se perdió en el Legacy! Lanza disquetes en abanico. Derrótalo y te dará un premio enorme.'],
    fantasma: ['Solo sale cuando se va la luz', 'El Fantasma del Servidor. Sus anillos atraviesan la oscuridad: no pierdas de vista el centro.'],
    impresora: ['Atascada desde el último lanzamiento', '¡La Impresora Poseída! Escupe folios y bugs. Rompiste demasiados muebles y vino a vengarse.'],
    ceo: ['El que tiró el servidor', 'Tiene tres fases y cada vez se enfada más. Cuando caiga, ¡aguanta hasta el ascensor!'],
  };
  const PAUSA = { baja: 0.035, grande: 0.07, golpe: 0.06 }, RACHA = { dura: 1.6, avisos: [10, 25, 50, 100] };
  const GRANDES = { reunion: 1, dorado: 1, spam: 1, critico: 1 };

  S.reinicia = () => Object.assign(S, { pausa: 0, lento: 0, flash: 0, racha: 0, rachaT: 0, mejorRacha: 0, intro: null });
  S.enIntro = () => !!S.intro;

  // Cuánto avanza la bajada este fotograma: nada durante la pausa, un cuarto en cámara lenta. También gasta los temporizadores.
  S.velocidad = function (dt) {
    S.flash = Math.max(0, S.flash - dt * 2.5);
    S.rachaT = Math.max(0, S.rachaT - dt);
    if (S.rachaT === 0) S.racha = 0;
    if (S.intro) { S.intro.t += dt; if (S.intro.t >= INTRO.dura) S.intro = null; return 0; }
    if (S.pausa > 0) { S.pausa -= dt; return 0; }
    if (S.lento > 0) { S.lento -= dt; return 0.25; }
    return 1;
  };

  // Lo que provoca cada evento. Devuelve el cartel de racha si toca ({ n }) o null.
  const ALEVENTO = {
    baja: (ev) => { S.pausa = Math.max(S.pausa, GRANDES[ev.enemigo] ? PAUSA.grande : PAUSA.baja); return sumaRacha(); },
    golpe: () => { S.pausa = Math.max(S.pausa, PAUSA.golpe); S.racha = 0; return null; },
    jefeVencido: () => { S.lento = 1.3; S.flash = 1; return sumaRacha(); },
    final: () => { S.lento = 2; S.flash = 1; return null; },
    mueble: () => { S.pausa = Math.max(S.pausa, PAUSA.baja); return null; },
    jefe: (ev) => { S.intro = { t: 0, id: ev.id, nombre: ev.nombre }; return null; },
    fase: () => { S.pausa = Math.max(S.pausa, 0.35); S.flash = 0.5; return null; },
  };
  S.alEvento = (ev) => (ALEVENTO[ev.tipo] ? ALEVENTO[ev.tipo](ev) : null);

  function sumaRacha() {
    S.racha++; S.rachaT = RACHA.dura; S.mejorRacha = Math.max(S.mejorRacha, S.racha);
    return RACHA.avisos.includes(S.racha) ? { n: S.racha } : null;
  }

  // la entrada del jefe: bandas negras que entran, su nombre, su apodo y el comentario de Lola
  function intro(g, W, H) {
    const I = S.intro, UI = B.ui, k = Math.min(1, I.t * 4), banda = H * 0.13 * k, j = JEFE[I.id] || ['', ''];
    g.fillStyle = '#000000'; g.fillRect(0, 0, W, banda); g.fillRect(0, H - banda, W, banda);
    if (I.t < 0.25) return;
    const sale = Math.min(1, (I.t - 0.25) * 3);
    g.save(); g.globalAlpha = sale;
    UI.titulo(g, tr(I.nombre).toUpperCase(), W / 2, H * 0.24, 34);
    UI.franja(g, tr(j[0]), W / 2, H * 0.24 + 44, 17, W - 60);
    if (I.t > 0.6) {
      UI.pergamino(g, 20, H - banda - 150, W - 40, 130);
      UI.dibuja(g, 'ev-lola', 76, H - banda - 85, 1.3);
      UI.lineas(g, tr(j[1]), 134, H - banda - 112, 19, W - 180, UI.C.cafe, 'left', 0, 23);
    }
    g.restore();
  }

  // la racha (a la derecha, bajo el marcador), la entrada del jefe y el destello blanco
  S.dibuja = function (g, W, H) {
    if (S.intro) intro(g, W, H);
    if (S.racha >= 5) {
      const k = 1 + Math.min(1, S.racha / 50) * 0.6, a = Math.min(1, S.rachaT / 0.5);
      g.save(); g.globalAlpha = a;
      B.ui.texto(g, 'x' + S.racha, W - 26, 150, Math.round(30 * k), S.racha >= 25 ? B.ui.C.oro : '#ffffff', 'right', 5);
      B.ui.texto(g, tr('RACHA'), W - 26, 150 + 26 * k, 14, B.ui.C.crema, 'right', 3);
      g.restore();
    }
    if (S.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + (S.flash * 0.7).toFixed(2) + ')'; g.fillRect(0, 0, W, H); }
  };
})(BAS);

;
// Fans of Basement · Vista de la bajada (solo pantalla), al estilo de Fans of Swipe: la cámara que sigue al jugador y el hueco del
// ascensor de Microblizz. Cada planta se ve a través del hueco con el fondo de Yoshi de su zona (estudios, oficinas, la LAN de QA o
// los servidores), separada por un forjado con su cartel; a los lados, las paredes del hueco. Encima, el botín, los enemigos (los
// bots de Swipe), las grapas, el jugador (el becario) y la cabina del ascensor de emergencia. El mundo mide 360 de ancho y se
// pinta a 1,5 píxeles de pantalla por unidad (540). Los jefes, los becarios y los ayudantes están en vista-jefes.js.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, V = B.vista = { camY: 0, K: UI.W / B.AJ.ancho };
  const K = V.K, T = UI.texto;
  V.sx = (x) => x * K;
  V.sy = (y) => (y - V.camY) * K;
  // cómo se pinta cada cosa: [dibujo de Yoshi o propio (sprites.js), escala]
  V.DIBUJO = {
    jugador: ['becario', 1.5], bug: ['descargabot', 1.1], correo: ['plusbot', 1.1], miniCorreo: ['plusbot', 0.65], reunion: ['reunion', 5],
    codigo: ['r-tarjeta', 2], postit: ['r-post', 1.6], taza: ['r-taza', 2], cafe: ['cafe', 4], paquete: ['paquete', 4], paqueteJefe: ['cajabotin', 0.8],
    pato: ['pato', 4], gato: ['gato', 4], roomba: ['roomba', 4], dron: ['soportebot', 0.8],
    dorado: ['descargabot', 1.1, 'sepia(1) saturate(5) brightness(1.15)'], spam: ['plusbot', 1.1, 'hue-rotate(150deg) saturate(1.6)'],
    critico: ['descargabot', 1.7, 'hue-rotate(-120deg) saturate(2.2)'],
    grapadora: ['r-grapadora', 2], clips: ['lanzaclips', 4], taladro: ['taladro', 4], extintor: ['extintor', 4], raton: ['raton', 4],
  };
  // los muebles que se rompen y los materiales del taller (0.6.0)
  Object.assign(V.DIBUJO, { taquilla: ['taquilla', 4.5], fotocopiadora: ['fotocopiadora', 4.5], maquina: ['maquina', 4.5], rack: ['rack', 4.5],
    tornillo: ['tornillo', 2.6], cable: ['cable', 2.6], chip: ['chip', 2.4], disco: ['disco', 2.4] });
  // las armas de la 0.5.0: su icono es el mismo dibujo que llevan en la mano (aspecto-capas.js)
  for (const id of ['cinta', 'perforadora', 'abrecartas', 'boli', 'impresora', 'trituradora', 'router', 'laser', 'sello', 'proyector', 'taza', 'industrial']) V.DIBUJO[id] = ['arma-' + id, 3];
  // pinta lo que sea: si hay dibujo de Yoshi (img/), ese; si no, el propio en píxel (sprites.js)
  V.pinta = function (g, n, x, y, esc, opc) {
    const o = opc || {};
    if (UI.IMG[n]) return UI.dibuja(g, n, x, y, esc, { ...o, filtro: o.blanco ? 'brightness(6)' : o.filtro });
    B.dibujaSprite(g, n, x, y, esc, o);
    return true;
  };
  V.pintaCosa = (g, tipo, x, y, opc, extraEsc) => { const d = V.DIBUJO[tipo]; V.pinta(g, d[0], x, y, d[1] * (extraEsc || 1), d[2] ? { ...opc, filtro: (opc && opc.blanco) ? undefined : d[2] } : opc); };

  const LEMAS = ['SINERGIA', 'EL CRUNCH ES PASIÓN', '¿LO HAS REINICIADO?', 'MONETIZA TUS SUEÑOS', 'NO ES UN BUG, ES UNA FEATURE',
    'REUNIÓN A LAS 8:00', 'SOMOS UNA FAMILIA', 'PIENSA EN EL ACCIONISTA'];
  const hash = (n) => { let h = (n * 2654435761) >>> 0; h = (h ^ (h >>> 13)) >>> 0; return (h % 1000) / 1000; };

  V.reiniciar = (e, H) => { V.camY = e.jugador.y - H / K * 0.38; };
  V.camara = function (e, H, dt) {
    const quiero = e.jugador.y - H / K * 0.38;
    V.camY += (quiero - V.camY) * Math.min(1, dt * 6);
  };

  // ---------- el hueco del ascensor ----------
  function planta(g, AJ, n, W) {
    const z = B.zonaDe(AJ, n), y = V.sy(n * AJ.altoPlanta), h = AJ.altoPlanta * K;
    UI.fondo(g, z.img, 0, y, W, h, 0.32, z.filtro);
    if (z.crunch && Math.floor(performance.now() / 600) % 2) { g.fillStyle = 'rgba(232,65,58,0.10)'; g.fillRect(0, y, W, h); }
    if (hash(n) > 0.3) cartel(g, n, y);
    forjado(g, W, y, n, z);
  }

  // la losa entre plantas, con el número de planta y la zona
  function forjado(g, W, y, n, z) {
    UI.panel(g, -6, y - 12, W + 12, 24, '#4a3a4e', '#6a5670', '#2a1830', 3);
    UI.panel(g, W / 2 - 110, y - 22, 220, 44, '#1a0f1f', null, null, 3);
    UI.textoCabe(g, (n ? '-' + n : '0') + ' · ' + tr(z.nombre).toUpperCase(), W / 2, y - 1, 17, 200, '#ffd84a', 'center', 3);
  }

  function cartel(g, n, y0) {
    const izq = hash(n * 3) > 0.5, x = izq ? 110 : 430, y = y0 + 230 + hash(n * 7) * 150;
    g.save(); g.translate(x, y); g.rotate((hash(n * 5) - 0.5) * 0.1);
    UI.panel(g, -72, -30, 144, 60, UI.C.perg, UI.C.perg2, '#e2cfa6', 3);
    g.fillStyle = UI.C.rojo; g.fillRect(-68, -26, 136, 8);
    UI.lineas(g, tr(LEMAS[Math.floor(hash(n * 11) * LEMAS.length)]), 0, 0, 12, 128, UI.C.cafe, 'center', 0, 14);
    g.restore();
  }

  function paredes(g, AJ, W, H) {
    const P = AJ.pared * K;
    for (const x of [0, W - P]) {
      UI.panel(g, x - 4, -10, P + 8, H + 20, '#3a2e48', '#4a3c5a', '#241a30', 3);
      g.fillStyle = '#1a0f1f';
      const ini = Math.floor(V.camY * K / 60) * 60 - V.camY * K;
      for (let y = ini; y < H; y += 60) { g.fillRect(x + P / 2 - 3, y, 6, 6); g.fillRect(x + 2, y + 30, P - 4, 3); }
    }
  }

  function recepcion(g, W) {
    const y = V.sy(0);
    if (y <= 0) return;
    UI.fondo(g, 'fondo-vestibulo', 0, y - 960, W, 960, 0.1);
    UI.franja(g, tr('RECEPCIÓN DE MICROBLIZZ'), W / 2, y - 60, 18);
  }

  // ---------- lo que hay en el hueco ----------
  function objetos(g, e) {
    for (const o of e.objetos) V.pintaCosa(g, o.tipo, V.sx(o.x), V.sy(o.y) + Math.sin(e.t * 4 + o.id) * 3);
  }

  function muebles(g, e) {
    for (const m of e.muebles) {
      const x = V.sx(m.x), y = V.sy(m.y);
      V.pintaCosa(g, m.tipo, x, y, { blanco: m.golpeT > 0.06 });
      if (m.vida < m.vidaMax) UI.barra(g, x - 30, y - m.radio * K - 18, 60, 10, m.vida / m.vidaMax, '#c8d2e0');
    }
  }

  function enemigos(g, e) {
    for (const en of e.enemigos) {
      const x = V.sx(en.x), y = V.sy(en.y) + Math.sin(e.t * 5 + en.id) * 2;
      V.pintaCosa(g, en.tipo, x, y, { blanco: en.golpeT > 0.06 }, 1 + en.golpeT * 1.6);   // sin voltear; al recibir, se hinchan un instante
      if (e.redes > 0 && B.captura.puede(e, en)) T(g, '!', x, y - en.radio * K - 30, 30, UI.C.verde, 'center', 4);   // débil: se puede capturar
      if (en.tipo === 'reunion' && en.vida < en.vidaMax) UI.barra(g, x - 36, y - en.radio * K - 22, 72, 14, en.vida / en.vidaMax, UI.C.rojo);
    }
  }

  const BALA = {
    grapadora(g) { g.fillStyle = '#1a0f1f'; g.fillRect(-8, -3, 16, 6); g.fillStyle = '#e8eef7'; g.fillRect(-6, -1, 12, 3); },
    ayudante(g) { g.fillStyle = '#1a0f1f'; g.fillRect(-8, -3, 16, 6); g.fillStyle = '#ffd84a'; g.fillRect(-6, -1, 12, 3); },
    clips(g) { g.fillStyle = '#1a0f1f'; g.fillRect(-6, -4, 12, 8); g.fillStyle = '#c8d2e0'; g.fillRect(-4, -2, 8, 4); },
    taladro(g) { g.fillStyle = '#1a0f1f'; g.fillRect(-12, -4, 24, 8); g.fillStyle = '#ff8a2a'; g.fillRect(-10, -2, 20, 4); g.fillStyle = '#ffd84a'; g.fillRect(4, -2, 6, 4); },
    extintor(g) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); g.fillStyle = '#c8d2e0'; g.beginPath(); g.arc(-4, -3, 5, 0, 7); g.fill(); },
    raton(g) { g.fillStyle = '#1a0f1f'; g.fillRect(-7, -7, 14, 14); g.fillStyle = '#3a8ee6'; g.fillRect(-5, -5, 10, 10); },
    cinta(g) { caja(g, 18, 8, '#e8d9a8'); },
    perforadora(g) { g.fillStyle = '#1a0f1f'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); },
    abrecartas(g) { caja(g, 26, 6, '#e0e6ee'); },
    boli(g) { caja(g, 12, 5, '#3b5bdb'); },
    impresora(g) { caja(g, 14, 18, '#ffffff'); g.fillStyle = '#9fb0c8'; g.fillRect(-4, -5, 8, 2); g.fillRect(-4, 0, 8, 2); },
    trituradora(g) { for (const dy of [-5, 0, 5]) { g.fillStyle = '#1a0f1f'; g.fillRect(-9, dy - 2, 18, 4); g.fillStyle = '#ffffff'; g.fillRect(-7, dy - 1, 14, 2); } },
    router(g) { g.strokeStyle = '#5fe05f'; g.lineWidth = 4; g.beginPath(); g.arc(-6, 0, 10, -0.9, 0.9); g.stroke(); },
    laser(g) { g.fillStyle = 'rgba(255,59,45,0.45)'; g.fillRect(-26, -4, 52, 8); g.fillStyle = '#ff3b2d'; g.fillRect(-24, -2, 48, 4); },
    proyector(g) { g.fillStyle = 'rgba(255,243,160,0.75)'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); },
    taza(g) { g.fillStyle = '#1a0f1f'; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.fillStyle = '#8a4a22'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); },
    industrial(g) { caja(g, 22, 10, '#5a6070'); g.fillStyle = '#ffd23a'; g.fillRect(-7, -1, 14, 2); },
  };
  // una bala rectangular de w×h con contorno oscuro
  function caja(g, w, h, color) { g.fillStyle = '#1a0f1f'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = color; g.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4); }
  function balas(g, e) {
    for (const b of e.balas) {
      g.save(); g.translate(V.sx(b.x), V.sy(b.y)); g.rotate(Math.atan2(b.vy, b.vx));
      BALA[b.quien === 'jugador' ? b.arma : 'ayudante'](g);
      g.restore();
    }
  }

  // el becario con lo que lleva puesto (aspecto.js)
  function jugador(g, e, aspecto) {
    const j = e.jugador;
    if (j.invulT > 0 && Math.floor(j.invulT * 14) % 2) return;
    const x = V.sx(j.x), y = V.sy(j.y);
    UI.becario(g, e.aj, aspecto, x, y + Math.sin(e.t * 6) * 2, V.DIBUJO.jugador[1]);   // sin voltear: nada cambia de mano
    if (j.frenoT > 0) { g.fillStyle = 'rgba(232,65,58,0.35)'; g.beginPath(); g.arc(x, y, 40, 0, Math.PI * 2); g.fill(); }
  }

  // la cabina del ascensor de emergencia baja desde arriba y se para justo encima del jugador
  function ascensor(g, e, H) {
    if (e.ascensorT < 0 && e.fin !== 'ascensor') return;
    const j = e.jugador, falta = Math.max(0, e.ascensorT) / e.stats.espera, x = V.sx(j.x), y = V.sy(j.y) - 70 - falta * H * 0.55;
    g.fillStyle = '#1a0f1f'; g.fillRect(x - 3, 0, 6, Math.max(0, y - 50));
    UI.panel(g, x - 54, y - 56, 108, 84, UI.C.naranja, '#ffc07a', '#c85a10', 4);
    UI.panel(g, x - 40, y - 40, 80, 56, '#b8c4d6', '#e8eef7', '#8a97ab', 3);
    g.fillStyle = '#1a0f1f'; g.fillRect(x - 1, y - 38, 2, 52);
    T(g, tr('ASCENSOR'), x, y - 48, 11, '#ffffff', 'center', 3);
  }

  V.dibujar = function (g, e, W, H, aspecto) {
    const AJ = e.aj, ini = Math.max(0, Math.floor(V.camY / AJ.altoPlanta)), fin = V.camY + H / K;
    g.fillStyle = '#120a1c'; g.fillRect(0, 0, W, H);
    recepcion(g, W);
    for (let n = ini; n * AJ.altoPlanta < fin; n++) planta(g, AJ, n, W);
    paredes(g, AJ, W, H);
    V.barrera(g, e, W);
    muebles(g, e); objetos(g, e); V.becarios(g, e); enemigos(g, e); V.jefe(g, e);
    balas(g, e); V.proyectiles(g, e); V.ayudantes(g, e); jugador(g, e, aspecto); ascensor(g, e, H);
    g.save(); g.scale(K, K); g.translate(0, -V.camY);
    B.efectos.dibujarMundo(g, (gg, t, x, y, tam, color) => T(gg, t, x, y, tam * 0.75, color, 'center', 2));
    g.restore();
  };
})(BAS);

;
// Fans of Basement · Vista de los jefes, los becarios y los ayudantes (solo pantalla): el jefe (la Directora de Producto,
// SurvivalBot, ServidorBot o el Presidente, dibujos de Yoshi de Swipe) con su destello al recibir golpes y su escudo de PowerPoint,
// la cinta de PRECAUCIÓN que cierra el paso, los proyectiles (diapositivas, sellos de DESPEDIDO y monedas), los becarios atrapados
// en su fotocopiadora o su reunión pidiendo socorro, y la mascota y los becarios que te siguen. Y la barra de vida del jefe.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, V = B.vista, T = UI.texto;
  const JEFE = { producto: ['ladirectora', 2.5], rrhh: ['survivalbot', 2.5], lanzamiento: ['servidorbot', 2.5], accionistas: ['presidente', 2.2], ceo: ['ceo', 2.4],
    becario2004: ['becario', 2.2, 'sepia(1) saturate(1.6) brightness(0.9)'], fantasma: ['servidorbot', 2.5, 'grayscale(1) brightness(1.6) opacity(0.75)'], impresora: ['fotocopiadora', 9, 'hue-rotate(-40deg) saturate(3)'] };
  const VERDE = 'hue-rotate(-90deg) saturate(1.2)';   // los becarios atrapados y rescatados: el becario de Swipe, en verde

  V.jefe = function (g, e) {
    const jf = e.jefe;
    if (!jf) return;
    const x = V.sx(jf.x), y = V.sy(jf.y) + Math.sin(e.t * 3) * 4, d = JEFE[jf.id];
    V.pinta(g, d[0], x, y, d[1], { blanco: jf.golpeT > 0.08, filtro: jf.golpeT > 0.08 ? undefined : d[2] });   // sin voltear; los secretos, con su filtro
    if (jf.escudoT <= 0) return;
    g.save(); g.globalAlpha = 0.85; g.translate(x, y);
    UI.panel(g, -84, -62, 168, 118, '#ffffff', '#ffffff', '#d8dee8', 4);
    g.fillStyle = UI.C.rojo; g.fillRect(-78, -56, 156, 18);
    g.fillStyle = UI.C.azul; g.fillRect(-58, -18, 26, 58); g.fillRect(-20, 2, 26, 38); g.fillRect(18, 18, 26, 22);
    g.restore();
  };

  // la cinta amarilla y negra en el suelo de la planta del jefe, mientras vive
  V.barrera = function (g, e, W) {
    const jf = e.jefe;
    if (!jf) return;
    const y = V.sy(jf.suelo) - 14;
    g.fillStyle = '#1a0f1f'; g.fillRect(0, y - 3, W, 26);
    for (let x = -36 + ((e.t * 60) % 36); x < W; x += 36) {
      g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18, y); g.lineTo(x + 36, y + 20); g.lineTo(x + 18, y + 20); g.fill();
    }
    UI.franja(g, tr('PRECAUCIÓN'), W / 2, y + 10, 14, 220);
  };

  const PROY = {
    diapositiva(g) { UI.panel(g, -13, -10, 26, 20, '#ffffff', null, null, 2); g.fillStyle = UI.C.rojo; g.fillRect(-10, -7, 20, 5); },
    sello(g) { g.fillStyle = '#1a0f1f'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.fillStyle = UI.C.rojo; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-6, -2, 12, 4); },
    moneda(g) { UI.dibuja(g, 'i-oro', 0, 0, 2); },
    escombro(g) { g.fillStyle = '#1a0f1f'; g.fillRect(-13, -11, 26, 22); g.fillStyle = '#8a7a68'; g.fillRect(-10, -8, 20, 16); g.fillStyle = '#b8a48a'; g.fillRect(-10, -8, 8, 6); },
  };
  V.proyectiles = function (g, e) {
    for (const p of e.proyectiles) { g.save(); g.translate(V.sx(p.x), V.sy(p.y)); g.rotate(p.tipo === 'moneda' ? 0 : e.t * 4); PROY[p.tipo](g); g.restore(); }
  };

  V.becarios = function (g, e) {
    for (const b of e.becarios) {
      const x = V.sx(b.x), y = V.sy(b.y), tiembla = Math.sin(e.t * 20 + b.id) * 2;
      V.pinta(g, 'becario', x + tiembla, y - 22, 1.2, { filtro: VERDE });
      V.pinta(g, b.trampa === 'fotocopiadora' ? 'fotocopiadora' : 'reunion', x, y + 30, 5);
      if (Math.floor(e.t * 3 + b.id) % 2) T(g, tr('¡SOCORRO!'), x, y - 90, 18, '#ffd84a', 'center', 4);
    }
  };

  // un compañero: más pequeño que los bichos de verdad y con su chapa verde debajo, para no confundirlo con un enemigo
  const ESC_COMP = { reunion: 0.35, critico: 0.5 };
  function companero(g, a, x, y) {
    g.fillStyle = '#4fc25a'; g.beginPath(); g.ellipse(x, y + 18, 22, 8, 0, 0, 7); g.fill();
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; g.stroke();
    V.pintaCosa(g, a.id, x, y, null, ESC_COMP[a.id] || 0.65);
  }
  V.ayudantes = function (g, e) {
    for (const a of e.ayudantes) {
      const x = V.sx(a.x), y = V.sy(a.y) + Math.sin(e.t * 5 + a.off.x) * 3;
      if (a.tipo === 'becario') V.pinta(g, 'becario', x, y, 0.9, { filtro: VERDE });
      else if (a.tipo === 'companero') companero(g, a, x, y);
      else V.pintaCosa(g, a.id, x, y);
    }
  };

  // la barra de vida del jefe, arriba en el marcador
  V.barraJefe = function (g, e, W, y) {
    const jf = e.jefe;
    if (!jf) return;
    UI.textoCabe(g, tr(e.aj.jefes[jf.id].nombre).toUpperCase(), W / 2, y, 20, W - 60, '#ffffff');
    UI.barra(g, 30, y + 16, W - 60, 22, jf.vida / jf.vidaMax, jf.escudoT > 0 ? UI.C.azul : UI.C.rojo);
  };
})(BAS);

;
// Fans of Basement · Marcador y portada (solo pantalla), al estilo de Fans of Swipe: arriba, la barra de madera con el café (tu
// oxígeno), la planta y la zona, y la caja del despedido; debajo, la barra del jefe si hay uno; abajo, el botón del ascensor de
// emergencia; la palanca que aparece donde pones el dedo. Y la portada con el becario en el vestíbulo de Microblizz.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto;

  UI.botonAscensor = (W, H) => ({ x: W / 2 - 120, y: H - 104, w: 240, h: 80 });
  UI.botonHabilidad = (W, H) => ({ x: 14, y: H - 100, w: 112, h: 72 });
  UI.botonRed = (W, H) => ({ x: W - 126, y: H - 100, w: 112, h: 72 });

  function cafe(g, e) {
    const f = e.cafe / e.cafeMax, bajo = f < 0.25 && Math.floor(e.t * 4) % 2;
    UI.dibuja(g, 'r-taza', 36, 40, 2);
    UI.barra(g, 66, 22, 128, 32, f, bajo ? C.rojo : C.naranja);
    T(g, String(Math.ceil(e.cafe)), 130, 37, 22, bajo ? C.oro : '#ffffff', 'center', 4);
    T(g, tr('CAFÉ'), 66, 70, 14, C.crema, 'left', 3);
  }

  function planta(g, e, W) {
    T(g, tr('PLANTA') + ' ' + (e.planta ? '-' + e.planta : '0'), W / 2, 34, 30, C.oro, 'center', 5);
    T(g, tr(e.zona.nombre).toUpperCase(), W / 2, 68, 15, C.crema, 'center', 3);
  }

  function caja(g, e, W) {
    const llena = e.caja.peso >= e.caja.cap;
    B.dibujaSprite(g, 'caja', W - 168, 40, 4);
    UI.barra(g, W - 140, 22, 116, 32, e.caja.peso / e.caja.cap, llena ? C.rojo : C.verde);
    T(g, e.caja.peso + '/' + e.caja.cap, W - 82, 37, 20, '#ffffff', 'center', 4);
    T(g, tr('CAJA'), W - 24, 70, 14, C.crema, 'right', 3);
  }

  function ascensor(g, e, W, H) {
    const b = UI.botonAscensor(W, H);
    if (e.ascensorT >= 0) { UI.boton(g, b, 'verde', tr('LLEGA EN') + ' ' + Math.ceil(e.ascensorT), 30); return; }
    UI.boton(g, b, 'naranja', tr('ASCENSOR'), 32);
    T(g, tr('subir con la caja'), b.x + b.w / 2, b.y + b.h + 2, 13, C.crema, 'center', 3);
  }

  // la habilidad: su nombre corto y, mientras se recarga, apagada con la barra de lo que falta
  function habilidad(g, e, W, H) {
    if (!e.habilidad) return;
    const b = UI.botonHabilidad(W, H), d = e.aj.habilidades[e.habilidad], lista = e.habilidadT <= 0;
    UI.boton(g, b, lista ? 'azul' : 'apagado', '', 0);
    UI.textoCabe(g, tr(d.corto), b.x + b.w / 2, b.y + b.h / 2 - (lista ? 0 : 8), 20, b.w - 14, '#ffffff', 'center', 4);
    if (!lista) UI.barra(g, b.x + 12, b.y + b.h - 24, b.w - 24, 12, 1 - e.habilidadT / d.recarga, C.azul);
  }

  // la red de captura: cuántas te quedan (apagada sin redes)
  function red(g, e, W, H) {
    const b = UI.botonRed(W, H), hay = e.redes > 0;
    UI.boton(g, b, hay ? 'verde' : 'apagado', '', 0);
    UI.textoCabe(g, tr('RED') + ' x' + e.redes, b.x + b.w / 2, b.y + b.h / 2, 22, b.w - 14, '#ffffff', 'center', 4);
  }

  UI.marcador = function (g, e, W, H) {
    UI.panel(g, -6, -6, W + 12, 96, C.madera, '#c2432e', '#5a1714', 5);
    cafe(g, e); planta(g, e, W); caja(g, e, W);
    let y = 112;
    if (e.zona.crunch) { UI.boton(g, { x: W / 2 - 80, y: 92, w: 160, h: 32 }, 'rojo', tr('CRUNCH ZONE'), 16); y = 146; }
    if (B.bajoPresion(e.aj, e.zona.id, e.stats)) { UI.boton(g, { x: 14, y: 92, w: 120, h: 32 }, 'rojo', tr('PRESIÓN'), 16); y = Math.max(y, 146); }
    B.vista.barraJefe(g, e, W, y);
    if (!e.fin) { ascensor(g, e, W, H); habilidad(g, e, W, H); red(g, e, W, H); }
    if (e.congeladoT > 0) { g.fillStyle = 'rgba(140,200,255,0.16)'; g.fillRect(0, 96, W, H - 96); }
  };

  UI.palanca = function (g, joy) {
    if (!joy.activo) return;
    g.globalAlpha = 0.55;
    g.fillStyle = C.tinta; g.beginPath(); g.arc(joy.ox, joy.oy, 64, 0, 7); g.fill();
    g.fillStyle = C.crema; g.beginPath(); g.arc(joy.ox, joy.oy, 58, 0, 7); g.fill();
    g.globalAlpha = 0.95;
    const x = joy.ox + joy.dx * 56, y = joy.oy + joy.dy * 56;
    g.fillStyle = C.tinta; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill();
    g.fillStyle = C.naranja; g.beginPath(); g.arc(x, y, 25, 0, 7); g.fill();
    g.fillStyle = '#ffc07a'; g.fillRect(x - 12, y - 18, 24, 6);
    g.globalAlpha = 1;
  };

  // ---------- portada ----------
  UI.portada = function (g, W, H, t) {
    UI.fondoMenu(g, W, H);
    UI.titulo(g, 'FANS OF', W / 2, H * 0.11, 54);
    UI.titulo(g, 'BASEMENT', W / 2, H * 0.11 + 74, 88);
    T(g, tr('El sótano de Microblizz'), W / 2, H * 0.11 + 140, 24, C.crema);
    UI.dibuja(g, 'descargabot', W / 2 - 170, H * 0.47 + Math.sin(t * 3) * 8, 1.5);
    UI.dibuja(g, 'plusbot', W / 2 + 170, H * 0.4 + Math.sin(t * 2.4) * 8, 1.5);
    UI.dibuja(g, 'becario', W / 2, H * 0.5 + Math.sin(t * 2) * 6, 3);
    UI.franja(g, tr('Baja al sótano, llena la caja y sube antes de quedarte sin café.'), W / 2, H - 220, 17, 500);
    const b = { x: W / 2 - 150, y: H - 170, w: 300, h: 96, accion: 'portada' }, k = 1 + 0.04 * Math.round(Math.sin(t * 5.6));
    g.save(); g.translate(W / 2, b.y + b.h / 2); g.scale(k, k); g.translate(-W / 2, -(b.y + b.h / 2));
    UI.boton(g, b, 'naranja', tr('JUGAR'), 52);
    g.restore();
    return [{ x: 0, y: 0, w: W, h: H, accion: 'portada' }];
  };
})(BAS);

;
// Fans of Basement · Pantallas de la bajada que paran el juego o lo tapan (solo pantalla, estilo Swipe): elegir 1 de 3 ventajas
// al entrar en cada zona (tres pergaminos con su dibujo y lo que dan) y el apagón (todo a oscuras salvo un círculo alrededor del
// becario). Las reglas de las ventajas están en campana.js.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto;
  const ICONO = { cafe: ['r-taza', 2.5], dano: ['r-grapadora', 2.5], cadencia: ['raton', 6], iman: ['r-iman', 2.5], caja: ['caja', 6],
    blindaje: ['r-auriculares', 2.5], valor: ['i-oro', 4], gasto: ['cafe', 6], rebote: ['raton', 6], espera: ['i-flecha', 4] };

  UI.eleccion = function (g, W, H, e, t) {
    g.fillStyle = 'rgba(10,5,20,0.82)'; g.fillRect(0, 0, W, H);
    UI.titulo(g, tr('ELIGE UNA VENTAJA'), W / 2, H * 0.14, 40);
    UI.franja(g, tr('Solo para esta bajada'), W / 2, H * 0.14 + 52, 18);
    const botones = [], h = Math.min(220, (H * 0.68) / 3 - 14);
    e.eleccion.forEach((id, i) => {
      const v = e.aj.ventajas.find((q) => q.id === id), k = Object.keys(v.ef)[0], y = H * 0.25 + i * (h + 14), b = { x: 30, y, w: W - 60, h, accion: 'ventaja', id };
      const sube = Math.max(0, 1 - (t - i * 0.08) * 5) * 60;
      g.save(); g.translate(0, sube);
      UI.pergamino(g, b.x, b.y, b.w, b.h);
      B.vista.pinta(g, ICONO[k][0], b.x + 80, y + h / 2, ICONO[k][1]);
      UI.textoCabe(g, tr(v.nombre), b.x + 160, y + h * 0.36, 30, b.w - 190, C.oro, 'left', 5);
      UI.lineas(g, UI.describe(v.ef).join(' · '), b.x + 160, y + h * 0.66, 20, b.w - 190, C.cafe, 'left', 0, 24);
      const combo = B.campana.comboCon(e, id);
      if (combo) UI.franja(g, tr('COMBO: {n}', { n: tr(combo.nombre) }), b.x + b.w / 2, y + h - 4, 16, b.w - 40);
      g.restore();
      botones.push(b);
    });
    return botones;
  };

  // El apagón: oscuro, con un círculo de luz alrededor del becario (y la cabina del ascensor y los carteles siguen arriba).
  UI.apagon = function (g, W, H, e) {
    if (!e.apagon) return;
    const x = B.vista.sx(e.jugador.x), y = B.vista.sy(e.jugador.y), r = e.aj.trucos.apagon.radio * B.vista.K;
    const gr = g.createRadialGradient(x, y, r * 0.6, x, y, r * 1.4);
    gr.addColorStop(0, 'rgba(5,3,12,0)'); gr.addColorStop(1, 'rgba(5,3,12,0.94)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };
})(BAS);

;
// Fans of Basement · Tu mesa (solo pantalla), al estilo de Fans of Swipe: la cabecera de madera con las monedas y el récord, las
// pestañas y el botón BAJAR. Aquí está la pestaña de formación: un árbol de talentos con tres ramas de 7 filas (en las filas
// clave se elige uno de dos) y, al tocar uno, su ficha de pergamino con lo que da y el botón de comprar; y el reinicio del árbol. Las pestañas de
// equipo y paquetes están en mesa-equipo.js y el resultado de la bajada en resultado.js. Las reglas, en inventario.js.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto;
  const PESTANAS = [{ id: 'formacion', nombre: 'FORMACIÓN' }, { id: 'equipo', nombre: 'EQUIPO' }, { id: 'paquetes', nombre: 'PAQUETES' }, { id: 'bichos', nombre: 'BICHOS' }, { id: 'taller', nombre: 'TALLER' }];
  const COLUMNA = { bienestar: ['naranja', 'r-taza'], logistica: ['azul', 'r-iman'], productividad: ['rojo', 'r-grapadora'] };
  const POSIT = { hecho: ['#9ee38a', '#c8f5b8', '#5fae5a'], disponible: ['#ffd23a', '#fff3a0', '#c8901a'], bloqueado: ['#d9c8a4', '#e8dcc0', '#b8a47c'] };

  // Lo que hace un efecto, en una frase por cada cosa que da.
  const FRASE = {
    cafe: '+{n} de café máximo', caja: '+{n} de sitio en la caja', dano: '+{n} % de daño', cadencia: 'Dispara un {n} % más rápido',
    alcance: '+{n} de alcance', iman: '+{n} de imán para el botín', espera: 'El ascensor llega {n} s antes', gasto: 'Gastas un {n} % menos de café',
    crunch: 'La CRUNCH ZONE gasta un {n} % menos', valor: 'El botín vale un {n} % más', taza: 'Las tazas rellenan {n} más de café',
    multi: '+{n} grapa por disparo', vel: '+{n} % de velocidad', freno: 'Las reuniones te frenan un {n} % menos',
    blindaje: 'Los golpes quitan un {n} % menos', rebote: 'Tus disparos rebotan {n} vez más',
    critico: '+{n} % de golpes críticos', redes: '+{n} red de captura',
  };
  const PORCIENTO = { dano: 1, cadencia: 1, gasto: 1, crunch: 1, valor: 1, vel: 1, freno: 1, blindaje: 1, critico: 1 };
  UI.describe = (ef) => Object.keys(ef).map((k) => tr(FRASE[k], { n: PORCIENTO[k] ? Math.round(ef[k] * 100) : ef[k] }));

  UI.zonaMesa = (H) => ({ y0: 206, y1: H - 140 });

  // La cabecera: el título, las monedas, tu cargo y el récord; tras arreglar el servidor, el botón de ASCENDER.
  function cabecera(g, W, AJ, p, botones) {
    UI.panel(g, -6, -6, W + 12, 126, C.madera, '#c2432e', '#5a1714', 5);
    UI.titulo(g, tr('TU MESA'), W / 2, 30, 36);
    UI.retosCabecera(g, botones);
    UI.becario(g, AJ, B.aspectoDe(AJ, p), W / 2, 98, 0.9);   // tu becario, con lo que llevas puesto (debajo del título, sin taparlo)
    UI.moneda(g, 34, 92, 3);
    T(g, String(p.monedas), 60, 93, 28, C.oro, 'left', 5);
    const despacho = { x: W - 162, y: 10, w: 150, h: 44, accion: 'despacho' };   // tu despacho, con tu cargo debajo
    UI.boton(g, despacho, 'azul', '', 0);
    UI.textoCabe(g, tr('DESPACHO'), despacho.x + 75, despacho.y + 22, 19, 136, '#ffffff', 'center', 4);
    botones.push(despacho);
    T(g, tr(AJ.rangos[p.rango]), W - 24, 70, 15, C.naranja, 'right', 3);
    if (p.final && p.rango < AJ.rangos.length - 1) {
      const b = { x: W - 186, y: 66, w: 172, h: 50, accion: 'ascender' };
      UI.boton(g, b, 'oro', tr('ASCENDER'), 22);
      botones.push(b);
      return;
    }
    T(g, p.record ? tr('Récord: planta') + ' -' + p.record : tr('Primera bajada'), W - 24, 93, 18, C.crema, 'right', 3);
  }

  function pestanas(g, W, m, botones) {
    const w = (W - 24 - 6 * (PESTANAS.length - 1)) / PESTANAS.length;
    PESTANAS.forEach((q, i) => {
      const b = { x: 12 + i * (w + 6), y: 136, w, h: 58, accion: 'pestana', id: q.id };
      UI.boton(g, b, m.pestana === q.id ? 'naranja' : 'azul', '', 0);
      UI.textoCabe(g, tr(q.nombre), b.x + w / 2, b.y + 27, 19, w - 10, '#ffffff', 'center', 4);
      botones.push(b);
    });
  }

  // ---------- pestaña FORMACIÓN: el árbol de talentos ----------
  const ESTADO = { hecho: POSIT.hecho, disponible: POSIT.disponible, bloqueado: POSIT.bloqueado, excluido: ['#5a5048', '#6a6058', '#3a3430'] };
  function nodo(g, AJ, p, c, b) {
    const estado = B.estadoCurso(AJ, p, c.id), [base, luz, sombra] = ESTADO[estado], coste = B.costeCurso(AJ, c);
    UI.panel(g, b.x, b.y, b.w, b.h, base, luz, sombra, 3);
    if (c.grupo && estado !== 'hecho') { g.strokeStyle = C.naranja; g.lineWidth = 3; g.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4); }   // fila clave
    const apagado = estado === 'bloqueado' || estado === 'excluido';
    UI.lineas(g, tr(c.nombre), b.x + b.w / 2, b.y + 15, 12, b.w - 10, apagado ? '#8a7a68' : C.cafe, 'center', 0, 13);
    const y = b.y + b.h - 12;
    if (estado === 'hecho') T(g, tr('HECHO'), b.x + b.w / 2, y, 13, '#2e6a2a', 'center', 0);
    else if (estado === 'excluido') T(g, '—', b.x + b.w / 2, y, 14, '#8a7a68', 'center', 0);
    else if (estado === 'bloqueado') candado(g, b.x + b.w / 2, y);
    else { UI.moneda(g, b.x + b.w / 2 - 18, y, 1.2); T(g, String(coste), b.x + b.w / 2 - 6, y + 1, 15, p.monedas >= coste ? C.cafe : C.rojo, 'left', 0); }
  }
  function candado(g, x, y) {
    g.fillStyle = '#8a7a5a'; g.fillRect(x - 8, y - 4, 16, 12);
    g.strokeStyle = '#8a7a5a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 4, 5, Math.PI, 0); g.stroke();
  }

  // una rama: su cabecera y sus 7 filas (en las de dos, uno al lado del otro; en las clave, con «o» entre los dos)
  function rama(g, AJ, p, col, x, cw, y0, top, ch, botones) {
    const [color, icono] = COLUMNA[col];
    UI.boton(g, { x, y: y0, w: cw, h: 48 }, color, '', 0);
    UI.dibuja(g, icono, x + 24, y0 + 23, 1);
    UI.textoCabe(g, tr(AJ.nombreColumna[col]), x + cw / 2 + 14, y0 + 23, 16, cw - 52, '#ffffff');
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x + cw / 2 - 2, top, 4, 7 * (ch + 6) - 6);   // el tronco
    for (let f = 1; f <= 7; f++) {
      const fila = AJ.formacion.filter((c) => c.col === col && c.fila === f), y = top + (f - 1) * (ch + 6), w = fila.length > 1 ? (cw - 14) / 2 : cw;
      fila.forEach((c, k) => {
        const b = { x: x + k * (w + 14), y, w, h: ch, accion: 'curso', id: c.id };
        nodo(g, AJ, p, c, b); botones.push(b);
      });
      if (fila.length > 1 && fila[0].grupo) T(g, tr('o'), x + cw / 2, y + ch / 2, 16, C.oro, 'center', 3);
    }
  }

  function formacion(g, W, H, AJ, p, botones) {
    const { y0, y1 } = UI.zonaMesa(H), cw = (W - 24 - 16) / 3, top = y0 + 58, ch = Math.max(44, Math.floor((y1 - 46 - top) / 7) - 6);
    AJ.columnas.forEach((col, i) => rama(g, AJ, p, col, 12 + i * (cw + 8), cw, y0, top, ch, botones));
    const gastado = B.gastadoEnFormacion(AJ, p), b = { x: W - 200, y: y1 - 40, w: 188, h: 38, accion: 'curso', id: 'reiniciar' };
    UI.franja(g, tr('Filas clave (borde naranja): eliges una de dos'), 12 + (W - 236) / 2, y1 - 20, 13, W - 236);
    UI.boton(g, b, gastado ? 'azul' : 'apagado', tr('REINICIAR'), 18);
    if (gastado) botones.push(b);
  }

  // La ficha de un talento: rama, nombre, lo que da y el botón de comprar (o por qué no se puede).
  const POR_QUE = { hecho: 'YA LO TIENES', bloqueado: 'Antes, uno de la fila de arriba', excluido: 'Elegiste el otro de esta fila' };
  function fichaCurso(g, W, H, AJ, p, id) {
    if (id === 'reiniciar') return fichaReinicio(g, W, H, AJ, p);
    const c = AJ.formacion.find((q) => q.id === id), estado = B.estadoCurso(AJ, p, id), coste = B.costeCurso(AJ, c), x = 30, w = W - 60, y = H / 2 - 190;
    const botones = [];
    UI.pergamino(g, x, y, w, 380);
    const [color, icono] = COLUMNA[c.col];
    UI.dibuja(g, icono, W / 2, y + 56, 2.5);
    T(g, tr(AJ.nombreColumna[c.col]) + ' · ' + tr('Fila {n}', { n: c.fila }) + (c.grupo ? ' · ' + tr('ELIGE UNO') : ''), W / 2, y + 102, 18, UI.C[color] || C.naranja, 'center', 3);
    UI.lineas(g, tr(c.nombre), W / 2, y + 140, 30, w - 50, C.oro, 'center', 5, 34);
    UI.describe(c.ef).forEach((f, i) => T(g, f, W / 2, y + 205 + i * 28, 21, '#2e6a2a', 'center', 0));
    const comprar = { x: x + 26, y: y + 278, w: w / 2 - 36, h: 74, accion: 'comprarCurso', id };
    const cerrar = { x: W / 2 + 10, y: y + 278, w: w / 2 - 36, h: 74, accion: 'cerrar' };
    if (estado === 'disponible') {
      UI.boton(g, comprar, p.monedas >= coste ? 'verde' : 'apagado', '', 0);
      UI.moneda(g, comprar.x + 36, comprar.y + 36, 2.5);
      T(g, String(coste), comprar.x + comprar.w / 2 + 18, comprar.y + 36, 30, '#ffffff', 'center', 5);
      botones.push(comprar);
    } else UI.lineas(g, tr(POR_QUE[estado]), comprar.x + comprar.w / 2, comprar.y + 30, 20, comprar.w, estado === 'hecho' ? '#2e6a2a' : C.rojo, 'center', 0);
    UI.boton(g, cerrar, 'azul', tr('CERRAR'), 28);
    botones.push(cerrar, { x: 0, y: 0, w: W, h: H, accion: 'cerrar' });   // tocar fuera también cierra (va el último)
    return botones;
  }

  // Reiniciar el árbol: te devuelve lo gastado menos lo que cuesta.
  function fichaReinicio(g, W, H, AJ, p) {
    const x = 30, w = W - 60, y = H / 2 - 170, devuelve = B.gastadoEnFormacion(AJ, p);
    UI.pergamino(g, x, y, w, 340);
    UI.titulo(g, tr('REINICIAR'), W / 2, y + 56, 40);
    UI.lineas(g, tr('Deshaces todo el árbol y recuperas {d} monedas, menos {c} por reiniciar. Así puedes probar otras combinaciones.', { d: devuelve, c: AJ.reinicio }), W / 2, y + 120, 20, w - 60, C.cafe, 'center', 0, 25);
    const si = { x: x + 26, y: y + 238, w: w / 2 - 36, h: 74, accion: 'reiniciarFormacion' }, no = { x: W / 2 + 10, y: y + 238, w: w / 2 - 36, h: 74, accion: 'cerrar' };
    UI.boton(g, si, 'naranja', tr('REINICIAR'), 24);
    UI.boton(g, no, 'azul', tr('CERRAR'), 28);
    return [si, no, { x: 0, y: 0, w: W, h: H, accion: 'cerrar' }];
  }

  const CONTENIDO = { formacion, equipo: (...a) => UI.pestanaEquipo(...a), paquetes: (...a) => UI.pestanaPaquetes(...a), bichos: (...a) => UI.pestanaBichos(...a), taller: (...a) => UI.pestanaTaller(...a) };

  // m = { pestana, sel (curso abierto), apertura (paquete que se está abriendo), dep (eligiendo departamento: el id del marcado), ascenso (la ventana),
  //       armeria (eligiendo arma), taller (la receta abierta en el taller), bichos (la sub-pestaña de BICHOS), comp (la ficha de un compañero),
  //       retos (la ventana de misiones: 'misiones' | 'logros' | 'ranking'), despacho (viendo tu despacho) }
  UI.mesa = function (g, W, H, t, AJ, p, m) {
    if (m.apertura) return UI.apertura(g, W, H, t, AJ, m.apertura);
    if (m.dep) return UI.departamentos(g, W, H, AJ, p, m.dep, m.depModo);
    if (m.retos) return UI.retos(g, W, H, m.retos);
    if (m.despacho) return UI.despacho(g, W, H, t, AJ, p);
    UI.fondoMenu(g, W, H, 'fondo-oficinas');
    g.fillStyle = 'rgba(10,5,20,0.45)'; g.fillRect(0, 0, W, H);
    const botones = [];
    cabecera(g, W, AJ, p, botones);
    pestanas(g, W, m, botones);
    CONTENIDO[m.pestana](g, W, H, AJ, p, botones, m);
    const bajar = { x: W / 2 - 150, y: H - 122, w: 300, h: 100, accion: 'bajar' }, k = 1 + 0.03 * Math.round(Math.sin(t * 5.6));
    g.save(); g.translate(W / 2, bajar.y + 50); g.scale(k, k); g.translate(-W / 2, -(bajar.y + 50));
    UI.boton(g, bajar, 'naranja', tr('BAJAR'), 52);
    g.restore();
    botones.push(bajar);
    if (m.ascenso) return UI.ascenso(g, W, H, AJ, p);
    if (m.armeria) return UI.armeria(g, W, H, AJ, p);
    if (m.taller) return UI.fichaTaller(g, W, H, AJ, p, m.taller);
    if (m.comp) return UI.fichaCompanero(g, W, H, AJ, p, m.comp);
    if (!m.sel) return botones;
    g.fillStyle = 'rgba(10,5,20,0.8)'; g.fillRect(0, 0, W, H);
    return fichaCurso(g, W, H, AJ, p, m.sel);
  };
})(BAS);

;
// Fans of Basement · Tu mesa: pestañas EQUIPO y PAQUETES, y la apertura de un paquete (solo pantalla, estilo Swipe). En EQUIPO,
// los tres huecos (teclado, auriculares y silla) con la pieza puesta y las cuatro de cada rareza (tócalas para ponértelas si las
// tienes), y las mascotas con su nivel. En PAQUETES, el paquete de mensajería (se compra) y el del jefe (lo sueltan los jefes),
// siempre con sus probabilidades a la vista. Al abrir uno, el paquete tiembla, se abre con rayos del color de la rareza y enseña el premio.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto, V = () => B.vista;
  const HUECO = { teclado: 'TECLADO', auriculares: 'AURICULARES', silla: 'SILLA' };
  const DIBUJO_HUECO = { teclado: ['teclado', 4], auriculares: ['r-auriculares', 2], silla: ['r-silla', 2] };
  const RAREZA = { comun: 'COMÚN', raro: 'RARO', epico: 'ÉPICO', legendario: 'LEGENDARIO' };
  UI.nombreRareza = (r) => tr(RAREZA[r]);
  const pintaHueco = (g, h, x, y, k) => V().pinta(g, DIBUJO_HUECO[h][0], x, y, DIBUJO_HUECO[h][1] * (k || 1));
  UI.cuadroRareza = cuadro;

  // un cuadro de rareza: del color de la rareza si la tienes (con su dibujo), oscuro con «?» si no; el puesto, con marco blanco
  function cuadro(g, b, color, pinta, marcado) {
    if (marcado) { g.fillStyle = '#ffffff'; g.fillRect(b.x - 5, b.y - 5, b.w + 10, b.h + 10); }
    UI.panel(g, b.x, b.y, b.w, b.h, color || '#2a1830', null, null, 3);
    if (pinta) pinta(b.x + b.w / 2, b.y + b.h / 2);
    else T(g, '?', b.x + b.w / 2, b.y + b.h / 2, 24, '#6a5670', 'center', 0);
  }
  const LADO = 46, PASO = 52, ZONA = 4 * PASO + 12;   // los cuadros de rareza y lo que ocupan a la derecha
  const arriba = (y, h) => Math.round(y + h * 0.42 - LADO / 2);   // dónde empiezan los cuadros en una fila de alto h
  const cuadros = (x, y, w) => [0, 1, 2, 3].map((i) => ({ x: x + w - ZONA + 6 + i * PASO, y, w: LADO, h: LADO }));
  // el título pequeño, el nombre (en una o dos líneas, sin aplastarse) y la descripción debajo de todo, a lo ancho
  // (en filas bajas todo se aprieta en proporción; «Nada puesto» y lo apagado van sin contorno)
  function textos(g, x, y, w, h, titulo, nombre, color, desc) {
    const k = Math.min(1, h / 120), apagado = color === '#8a7a5a';
    T(g, titulo, x + 22, y + h * 0.2, 15, C.gris, 'left', 0);
    UI.nombre(g, nombre, x + 22, y + h * 0.48, Math.round(21 * Math.max(0.85, k)), w - ZONA - 30, color, 'left', apagado ? 0 : 3);
    if (desc) UI.textoCabe(g, desc, x + 22, y + h * 0.8, 14, w - 44, '#2e6a2a', 'left', 0);
  }

  function filaHueco(g, AJ, p, hueco, x, y, w, h, botones) {
    const puesta = p.equipo.puesto[hueco], pieza = puesta ? AJ.equipo[hueco][puesta] : null;
    UI.pergamino(g, x, y, w, h);
    textos(g, x, y, w, h, tr(HUECO[hueco]), pieza ? tr(pieza.nombre) : tr('Nada puesto'), pieza ? AJ.colorRareza[puesta] : '#8a7a5a', pieza ? UI.describe(pieza.ef).join(' · ') : '');
    cuadros(x, arriba(y, h), w).forEach((b, i) => {
      const r = AJ.rarezas[i], tiene = p.equipo.tiene[hueco + ':' + r];
      cuadro(g, b, tiene ? AJ.colorRareza[r] : null, tiene ? (cx, cy) => pintaHueco(g, hueco, cx, cy, 0.8) : null, puesta === r);
      if (tiene) botones.push({ ...b, accion: 'equipar', hueco, rareza: r });
    });
  }

  function filaMascotas(g, AJ, p, x, y, w, h, botones) {
    UI.pergamino(g, x, y, w, h);
    const id = p.mascota, m = B.mascotaDe(AJ, p);
    textos(g, x, y, w, h, tr('MASCOTA'), m ? tr(AJ.mascotas[id].nombre) + ' · ' + tr('Nv') + ' ' + m.nivel : tr('Ninguna todavía'), m ? AJ.colorRareza[AJ.mascotas[id].rareza] : '#8a7a5a',
      m ? tr('Dispara sola: {n} de daño', { n: m.dano }) + (m.cafeCada ? ' · ' + tr('trae café') : '') : '');
    cuadros(x, arriba(y, h), w).forEach((b, i) => {
      const k = Object.keys(AJ.mascotas)[i], nivel = p.mascotas[k];
      cuadro(g, b, nivel ? AJ.colorRareza[AJ.mascotas[k].rareza] : null, nivel ? (cx, cy) => V().pintaCosa(g, k, cx, cy, null, k === 'dron' ? 0.9 : 0.8) : null, id === k);
      if (!nivel) return;
      T(g, String(nivel), b.x + b.w - 2, b.y + b.h - 6, 16, '#ffffff', 'right', 3);
      botones.push({ ...b, accion: 'mascota', id: k });
    });
  }

  // El arma: la puesta, con su dibujo, su nivel y lo que hace, cuántas tienes y el botón de CAMBIAR (abre la armería).
  function filaArma(g, AJ, p, x, y, w, h, botones) {
    const a = B.armaDe(AJ, p), color = a.rareza ? AJ.colorRareza[a.rareza] : C.cafe, ids = Object.keys(AJ.armas);
    const tienes = ids.filter((id) => !AJ.armas[id].rareza || p.armas[id] > 0).length, b = { x: x + w - ZONA + 6, y: arriba(y, h), w: ZONA - 18, h: LADO, accion: 'armeria' };
    UI.pergamino(g, x, y, w, h);
    textos(g, x, y, w, h, tr('ARMA') + ' · ' + tr('{a} de {b}', { a: tienes, b: ids.length }), tr(a.nombre) + (a.rareza ? ' · ' + tr('Nv') + ' ' + a.nivel : ''), color, UI.queHaceArma(a.id));
    UI.boton(g, b, 'azul', tr('CAMBIAR'), 22);
    botones.push(b);
  }

  // La habilidad: la que llevas, qué hace y su recarga; los cuadros, las tres (las cerradas, con el jefe que las abre).
  const QUE_HABILIDAD = { congelar: 'Los bichos y el jefe se quedan quietos {n} s', ctrlz: 'Recupera el {n} % del café', despido: 'Daño enorme a todo lo que tengas cerca' };
  function filaHabilidad(g, AJ, p, x, y, w, h, botones) {
    const id = B.habilidadDe(AJ, p), d = AJ.habilidades[id], abiertas = B.habilidadesAbiertas(AJ, p);
    UI.pergamino(g, x, y, w, h);
    textos(g, x, y, w, h, tr('HABILIDAD') + ' · ' + tr('recarga {n} s', { n: d.recarga }), tr(d.nombre), C.azul, tr(QUE_HABILIDAD[id], { n: d.dura || Math.round((d.cafe || 0) * 100) }));
    cuadros(x, arriba(y, h), w).slice(0, 3).forEach((b, i) => {
      const k = Object.keys(AJ.habilidades)[i], abierta = abiertas.includes(k);
      cuadro(g, b, abierta ? C.azul : null, abierta ? (cx, cy) => UI.textoCabe(g, tr(AJ.habilidades[k].corto), cx, cy, 13, b.w - 6, '#ffffff', 'center', 3) : null, id === k);
      if (abierta) botones.push({ ...b, accion: 'habilidad', id: k });
    });
  }

  UI.pestanaEquipo = function (g, W, H, AJ, p, botones) {
    const { y0, y1 } = UI.zonaMesa(H), h = Math.min(150, Math.floor((y1 - y0) / 6) - 8);
    let y = y0;
    filaArma(g, AJ, p, 12, y, W - 24, h, botones); y += h + 8;
    for (const hueco of Object.keys(AJ.equipo)) { filaHueco(g, AJ, p, hueco, 12, y, W - 24, h, botones); y += h + 8; }
    filaMascotas(g, AJ, p, 12, y, W - 24, h, botones); y += h + 8;
    filaHabilidad(g, AJ, p, 12, y, W - 24, h, botones);
  };

  // ---------- PAQUETES ----------
  function probabilidades(g, AJ, P, x, y, w) {
    const ancho = (w - 10) / 4;
    AJ.rarezas.forEach((r, i) => {
      const cx = x + i * ancho + (ancho - 6) / 2;   // el nombre arriba y el % debajo: así no hay que encogerlos
      UI.panel(g, x + i * ancho, y - 24, ancho - 6, 48, AJ.colorRareza[r], null, null, 3);
      UI.textoCabe(g, UI.nombreRareza(r), cx, y - 9, 14, ancho - 14, '#ffffff', 'center', 3);
      T(g, P.rarezas[r] + ' %', cx, y + 11, 17, '#ffffff', 'center', 3);
    });
    T(g, tr('Mascota {m} % · Arma {a} % · Equipo {e} %', { m: P.mascota, a: P.arma || 0, e: 100 - P.mascota - (P.arma || 0) }), x, y + 40, 17, C.cafe, 'left', 0);
  }

  function tarjetaPaquete(g, AJ, p, tipo, x, y, w, h, botones) {
    const P = AJ.paquetes[tipo], n = p.paquetes[tipo];
    UI.pergamino(g, x, y, w, h);
    V().pintaCosa(g, tipo === 'jefe' ? 'paqueteJefe' : 'paquete', x + 70, y + 74, null, tipo === 'jefe' ? 1.3 : 1.6);
    UI.textoCabe(g, tr(P.nombre), x + 130, y + 40, 26, w - 160, C.oro, 'left', 5);
    T(g, tr('Tienes: {n}', { n }), x + 130, y + 76, 20, C.gris, 'left', 0);
    if (P.coste == null) UI.lineas(g, tr('Lo suelta un jefe la primera vez que lo vences'), x + 130, y + 104, 15, w - 160, C.cafe, 'left', 0, 17);
    probabilidades(g, AJ, P, x + 24, y + h - 124, w - 48);
    const by = y + h - 66;
    if (P.coste != null) {
      const comprar = { x: x + 24, y: by, w: w / 2 - 32, h: 50, accion: 'comprarPaquete', id: tipo };
      UI.boton(g, comprar, p.monedas >= P.coste ? 'verde' : 'apagado', '', 0);
      UI.moneda(g, comprar.x + 26, by + 25, 2);
      T(g, tr('COMPRAR') + ' ' + P.coste, comprar.x + comprar.w / 2 + 14, by + 25, 20, '#ffffff', 'center', 4);
      botones.push(comprar);
    }
    const abrir = { x: x + w / 2 + 8, y: by, w: w / 2 - 32, h: 50, accion: 'abrirPaquete', id: tipo };
    UI.boton(g, abrir, n > 0 ? 'naranja' : 'apagado', tr('ABRIR'), 24);
    if (n > 0) botones.push(abrir);
  }

  UI.pestanaPaquetes = function (g, W, H, AJ, p, botones) {
    const { y0, y1 } = UI.zonaMesa(H), h = Math.min(300, Math.floor((y1 - y0) / 2) - 8);
    tarjetaPaquete(g, AJ, p, 'normal', 12, y0, W - 24, h, botones);
    tarjetaPaquete(g, AJ, p, 'jefe', 12, y0 + h + 14, W - 24, h, botones);
  };

  // ---------- abrir un paquete ----------
  const NOMBRE_PREMIO = (AJ, pr) => (pr.tipo === 'equipo' ? AJ.equipo[pr.hueco][pr.rareza].nombre : pr.tipo === 'arma' ? AJ.armas[pr.id].nombre : AJ.mascotas[pr.id].nombre);
  UI.REVELA = 0.9;

  function rayos(g, x, y, color, t) {
    g.save(); g.translate(x, y); g.rotate(t * 0.6); g.globalAlpha = 0.4; g.fillStyle = color;
    for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-30, -420); g.lineTo(30, -420); g.fill(); }
    g.restore();
  }

  function lineaPremio(pr) {
    if (!pr.nuevo) return tr('Repetido: +{n} monedas', { n: pr.monedas });
    if (pr.tipo !== 'equipo' && pr.nivel > 1) return tr('¡Sube a nivel {n}!', { n: pr.nivel });
    return tr('¡NUEVO!');
  }

  UI.apertura = function (g, W, H, t, AJ, a) {
    UI.fondoMenu(g, W, H, 'fondo-sede');
    g.fillStyle = 'rgba(10,5,20,0.82)'; g.fillRect(0, 0, W, H);
    const d = t - a.t0, pr = a.premio, cx = W / 2, cy = H * 0.4;
    if (d < UI.REVELA) {
      const k = d * 14;
      V().pintaCosa(g, a.tipo === 'jefe' ? 'paqueteJefe' : 'paquete', cx + Math.sin(d * 50) * k, cy + Math.cos(d * 43) * k * 0.5, null, a.tipo === 'jefe' ? 3.5 : 4);
      return [];
    }
    const color = AJ.colorRareza[pr.rareza];
    rayos(g, cx, cy, color, t);
    if (pr.tipo === 'equipo') pintaHueco(g, pr.hueco, cx, cy, 2.5); else V().pintaCosa(g, pr.id, cx, cy, null, pr.tipo === 'arma' ? 3 : 2.5);
    UI.titulo(g, UI.nombreRareza(pr.rareza), cx, cy + 160, 50);
    UI.lineas(g, tr(NOMBRE_PREMIO(AJ, pr)), cx, cy + 222, 30, W - 60, '#ffffff', 'center', 5, 34);
    T(g, lineaPremio(pr), cx, cy + 300, 26, pr.nuevo ? C.oro : '#ffffff', 'center', 5);
    if (d > UI.REVELA + 0.6) UI.franja(g, tr('Toca para seguir'), cx, H - 80, 20);
    return d > UI.REVELA + 0.4 ? [{ x: 0, y: 0, w: W, h: H, accion: 'cerrarApertura' }] : [];
  };
})(BAS);

;
// Fans of Basement · Tu mesa: la campaña (solo pantalla, estilo Swipe). Elegir en qué departamento empiezas la bajada (los que ya
// tienen el jefe de antes vencido; el Legacy, al arreglar el servidor), la ventana del ascenso tras el final, y la pestaña
// CATÁLOGO con los bichos tumbados (los que faltan, en sombra). Las reglas están en campana.js, inventario.js y progreso.js.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto, V = () => B.vista;
  const TRUCO = { null: 'Para empezar', tickets: 'Los tickets se reabren', bugs: 'Los bugs se duplican', apagon: 'Apagones', urgente: 'Todo es urgente', todo: 'Un poco de todo, y sin fondo' };
  const NOMBRE = { bug: 'Bug de descarga', correo: 'Correo urgente', miniCorreo: 'RE: RE:', reunion: 'Reunión', dorado: 'Descarga dorada', spam: 'Spam', critico: 'Bug crítico' };
  const JEFE = { producto: ['ladirectora', 0.9], rrhh: ['survivalbot', 0.9], lanzamiento: ['servidorbot', 0.9], accionistas: ['presidente', 0.8], ceo: ['ceo', 0.8],
    becario2004: ['becario', 1.2], fantasma: ['servidorbot', 0.9], impresora: ['fotocopiadora', 4] };
  UI.nombreBicho = (AJ, id) => tr(AJ.jefes[id] ? AJ.jefes[id].nombre : NOMBRE[id]);

  // ---------- ¿dónde bajas? ----------
  function cerrado(AJ, z) {
    if (z.id === 'legacy') return tr('Arregla el servidor para abrirlo');
    const jefe = B.jefes.dePlanta(AJ, z.desde - 1);
    return tr('Vence a: {n}', { n: tr(AJ.jefes[jefe.id].nombre) });
  }

  function filaDep(g, AJ, p, z, d, b, marcado) {
    if (marcado) { g.fillStyle = '#ffffff'; g.fillRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12); }
    UI.panel(g, b.x, b.y, b.w, b.h, marcado ? '#3a2410' : '#1a0f1f', null, null, 4);
    UI.fondo(g, z.img, b.x + 6, b.y + 6, 110, b.h - 12, d.abierto ? 0.1 : 0.6, z.filtro);
    UI.textoCabe(g, tr(z.nombre).toUpperCase(), b.x + 134, b.y + b.h * 0.32, 26, b.w - (AJ.presion.coste[z.id] != null ? 290 : 150), d.abierto ? C.oro : '#8a7a68', 'left', 5);
    const plantas = z.sinFin ? tr('Desde la planta -{n}', { n: z.desde }) : tr('Plantas -{a} a -{b}', { a: z.desde, b: z.desde + 4 });
    UI.textoCabe(g, plantas + ' · ' + tr(TRUCO[z.truco]), b.x + 134, b.y + b.h * 0.62, 16, b.w - 150, C.crema, 'left', 3);
    if (!d.abierto) T(g, cerrado(AJ, z), b.x + 134, b.y + b.h * 0.84, 15, C.rojo, 'left', 3);
    else if (!z.sinFin) UI.textoCabe(g, tr('Jefe: {n}', { n: tr(AJ.jefes[B.jefes.dePlanta(AJ, z.desde + 4).id].nombre) }), b.x + 134, b.y + b.h * 0.84, 15, b.w - 150, '#ff9a8e', 'left', 3);
  }

  // La acreditación de la zona (presion.js), arriba a la derecha de su fila: hecha, o el botón para comprarla.
  function acreditacion(g, AJ, p, z, b, botones) {
    const coste = AJ.presion.coste[z.id];
    if (coste == null) return;
    const c = { x: b.x + b.w - 148, y: b.y + 8, w: 140, h: 38, accion: 'acreditar', id: z.id };
    if (p.acreditaciones.includes(z.id)) { UI.panel(g, c.x, c.y, c.w, c.h, C.verde, null, null, 3); UI.textoCabe(g, tr('ACREDITADO'), c.x + c.w / 2, c.y + 19, 16, c.w - 10, '#ffffff', 'center', 3); return; }
    UI.boton(g, c, p.monedas >= coste ? 'naranja' : 'apagado', '', 0);
    UI.moneda(g, c.x + 20, c.y + 19, 1.4);
    UI.textoCabe(g, tr('ACREDITAR') + ' ' + coste, c.x + c.w / 2 + 12, c.y + 19, 15, c.w - 40, '#ffffff', 'center', 3);
    if (p.monedas >= coste) botones.push(c);
  }

  // sel = el departamento marcado: tocar uno lo marca y BAJAR AQUÍ confirma
  // modo = 'campana' (los departamentos) | 'desafio' | 'evento' (mesa-modos.js)
  const MODOS = [['campana', 'CAMPAÑA'], ['desafio', 'DESAFÍO'], ['evento', 'EVENTO']];
  UI.departamentos = function (g, W, H, AJ, p, sel, modo) {
    UI.fondoMenu(g, W, H, 'fondo-vestibulo');
    g.fillStyle = 'rgba(10,5,20,0.75)'; g.fillRect(0, 0, W, H);
    UI.titulo(g, tr('¿DÓNDE BAJAS?'), W / 2, 50, 42);
    const botones = [], tw = (W - 40 - 16) / 3, m = modo || 'campana';
    MODOS.forEach(([id, txt], i) => {
      const b = { x: 20 + i * (tw + 8), y: 92, w: tw, h: 50, accion: 'modoDep', id };
      UI.boton(g, b, m === id ? 'naranja' : 'azul', '', 0);
      UI.textoCabe(g, tr(txt), b.x + tw / 2, b.y + 24, 20, tw - 12, '#ffffff', 'center', 4);
      botones.push(b);
    });
    if (m !== 'campana') return [...botones, ...UI.tarjetaModo(g, W, H, AJ, p, m)];
    UI.franja(g, tr('Sin acreditación, la presión te frena y gasta más café'), W / 2, 162, 15, W - 30);
    const deps = B.departamentos(AJ, p), h = Math.min(124, Math.floor((H - 370) / deps.length) - 10);
    deps.forEach((d, i) => {
      const z = AJ.zonas.find((q) => q.id === d.id), b = { x: 20, y: 190 + i * (h + 10), w: W - 40, h, accion: 'departamento', id: d.id };
      filaDep(g, AJ, p, z, d, b, d.id === sel);
      acreditacion(g, AJ, p, z, b, botones);   // va antes que la fila: si tocas el botón, compras
      if (d.abierto) botones.push(b);
    });
    const bajar = { x: W / 2 + 8, y: H - 110, w: W / 2 - 28, h: 80, accion: 'bajarAqui' }, cerrar = { x: 20, y: H - 104, w: W / 2 - 40, h: 70, accion: 'cerrarDep' };
    UI.boton(g, bajar, sel ? 'naranja' : 'apagado', tr('BAJAR AQUÍ'), 32);
    UI.boton(g, cerrar, 'azul', tr('VOLVER'), 28);
    return [...botones, ...(sel ? [bajar] : []), cerrar];
  };

  // ---------- el ascenso ----------
  UI.ascenso = function (g, W, H, AJ, p) {
    g.fillStyle = 'rgba(10,5,20,0.85)'; g.fillRect(0, 0, W, H);
    const x = 26, w = W - 52, y = H / 2 - 320, R = AJ.porRango, a = B.aspectoDe(AJ, p);
    UI.pergamino(g, x, y, w, 640);
    UI.titulo(g, tr('ASCENSO'), W / 2, y + 60, 48);
    T(g, tr(AJ.rangos[p.rango]) + '  >  ' + tr(AJ.rangos[p.rango + 1] || AJ.rangos[p.rango]), W / 2, y + 120, 26, C.naranja, 'center', 4);
    UI.becario(g, AJ, a, W / 2 - 110, y + 200, 1.6, { alfa: 0.7 });   // así vas y así irás
    UI.becario(g, AJ, { ...a, rango: Math.min(AJ.rangos.length - 1, p.rango + 1) }, W / 2 + 110, y + 200, 1.6);
    T(g, '>', W / 2, y + 200, 44, C.naranja, 'center', 4);
    const lineas = [tr('Has arreglado el servidor. Microblizz te asciende.'), tr('+{d} % de daño y +{v} % de botín para siempre', { d: R.dano * 100, v: R.valor * 100 }),
      tr('Los bichos y los jefes serán más duros'), tr('La campaña empieza otra vez: los jefes vuelven a dar su paquete'), tr('Te quedas con todo lo demás')];
    lineas.forEach((l, i) => UI.lineas(g, l, W / 2, y + 290 + i * 52, 19, w - 60, i ? C.cafe : '#2e6a2a', 'center', 0, 22));
    const si = { x: x + 26, y: y + 540, w: w / 2 - 36, h: 74, accion: 'confirmarAscenso' }, no = { x: W / 2 + 10, y: y + 540, w: w / 2 - 36, h: 74, accion: 'cerrarAscenso' };
    UI.boton(g, si, 'oro', tr('ASCENDER'), 28);
    UI.boton(g, no, 'azul', tr('AHORA NO'), 26);
    return [si, no];
  };

  // ---------- pestaña CATÁLOGO ----------
  function celda(g, AJ, p, x, b) {
    const n = p.catalogo[x.id] || 0, borde = x.clase === 'raro' ? C.azul : x.clase === 'jefe' ? C.rojo : x.clase === 'secreto' ? C.oro : '#6b4424';
    UI.panel(g, b.x, b.y, b.w, b.h, borde, null, null, 4);
    UI.panel(g, b.x + 6, b.y + 6, b.w - 12, b.h - 12, n ? C.perg : '#3a2e48', null, null, 3);
    const opc = n ? null : { filtro: 'brightness(0)', alfa: 0.55 }, cy = b.y + b.h * 0.42;
    if (JEFE[x.id]) V().pinta(g, JEFE[x.id][0], b.x + b.w / 2, cy, JEFE[x.id][1], opc); else V().pintaCosa(g, x.id, b.x + b.w / 2, cy, opc, 0.8);
    UI.textoCabe(g, n ? UI.nombreBicho(AJ, x.id) : '???', b.x + b.w / 2, b.y + b.h - 34, 15, b.w - 16, n ? C.cafe : '#8a7a68', 'center', 0);
    T(g, n ? 'x' + n : tr(x.clase === 'raro' ? 'RARO' : x.clase === 'jefe' ? 'JEFE' : x.clase === 'secreto' ? 'SECRETO' : ''), b.x + b.w / 2, b.y + b.h - 15, 14, n ? '#8a5a24' : '#8a7a68', 'center', 0);
  }

  UI.pestanaCatalogo = function (g, W, H, AJ, p, botones, baja) {   // baja = lo que se corre hacia abajo (bajo las sub-pestañas de BICHOS)
    const { y0: z0, y1 } = UI.zonaMesa(H), y0 = z0 + (baja || 0), lista = B.entradasCatalogo(AJ), vistos = lista.filter((x) => p.catalogo[x.id]).length;
    UI.franja(g, tr('Descubiertos {a} de {b}', { a: vistos, b: lista.length }) + ' · ' + tr('Complétalo: {n} paquetes del jefe', { n: AJ.catalogo.completo }), W / 2, y0 + 18, 17, W - 30);
    const cols = 4, filas = Math.ceil(lista.length / cols), w = (W - 24 - (cols - 1) * 8) / cols, h = Math.min(200, (y1 - y0 - 50) / filas - 8);
    lista.forEach((x, i) => celda(g, AJ, p, x, { x: 12 + (i % cols) * (w + 8), y: y0 + 46 + Math.floor(i / cols) * (h + 8), w, h }));
  };
})(BAS);

;
// Fans of Basement · Los modos especiales en «¿DÓNDE BAJAS?» (solo pantalla): la tarjeta del DESAFÍO DEL DÍA (la misma bajada para
// todos hoy) y la del EVENTO DE LA SEMANA (con sus reglas), con el premio, tu mejor marca, el botón del ranking y BAJAR AQUÍ.
// Las reglas están en modos.js y los rankings en ranking.js.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto;

  function premio(AJ, M) {
    const [t, n] = Object.entries(M.premio.paquetes)[0];
    return tr('Premio: {n} {p} al llegar a la planta -{x} y subir a salvo', { n, p: tr(AJ.paquetes[t].nombre).toLowerCase(), x: M.premio.planta });
  }

  UI.tarjetaModo = function (g, W, H, AJ, p, modo) {
    const clave = modo === 'desafio' ? basClaveDia() : basClaveSemana(), ev = modo === 'evento' ? B.eventoDe(AJ, clave) : null, M = AJ.modos[modo];
    const x = 24, w = W - 48, y = 170, h = H - 300;
    UI.pergamino(g, x, y, w, h);
    UI.titulo(g, modo === 'desafio' ? tr('DESAFÍO DEL DÍA') : tr(ev.nombre).toUpperCase(), W / 2, y + 56, 30);
    UI.lineas(g, modo === 'desafio' ? tr('La misma bajada para todos hoy, desde Marketing: mismos bichos, muebles y sorpresas. ¿Quién llega más hondo?') : tr(ev.txt) + '. ' + tr('Desde Marketing, toda la semana.'),
      W / 2, y + 110, 19, w - 60, C.cafe, 'center', 0, 23);
    const hecho = p.premiados.includes(clave);
    UI.lineas(g, hecho ? tr('Premio cobrado: vuelve mañana') : premio(AJ, M), W / 2, y + 210, 17, w - 60, hecho ? '#2e6a2a' : '#c8901a', 'center', 0, 21);
    const mia = (SAVE.retosModo || {})[clave];
    T(g, mia ? tr('Tu mejor: planta -{n} · {b} bichos', { n: mia.planta, b: mia.bajas }) : tr('Todavía no lo has jugado'), W / 2, y + 290, 19, C.cafe, 'center', 0);
    const rk = { x: W / 2 - 110, y: y + 320, w: 220, h: 54, accion: 'verRanking', id: modo === 'desafio' ? 'hoy' : 'semana' };
    UI.boton(g, rk, 'azul', tr('VER RANKING'), 20);
    const bajar = { x: W / 2 + 8, y: H - 110, w: W / 2 - 28, h: 80, accion: 'bajarModo', id: modo }, cerrar = { x: 20, y: H - 104, w: W / 2 - 40, h: 70, accion: 'cerrarDep' };
    UI.boton(g, bajar, 'naranja', tr('BAJAR AQUÍ'), 32);
    UI.boton(g, cerrar, 'azul', tr('VOLVER'), 28);
    return [rk, bajar, cerrar];
  };
})(BAS);

;
// Fans of Basement · La armería de tu mesa (solo pantalla): la ventana que se abre con CAMBIAR en la fila del arma (pestaña EQUIPO).
// Enseña todas las armas en una rejilla, del color de su rareza y con su nivel si la tienes, o en negro con «?» si todavía no ha
// salido de ningún paquete; tocar una que tengas te la pone. Debajo, lo que hace el arma puesta. Las reglas, en inventario.js.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto, V = () => B.vista;
  const QUE_HACE = {
    grapadora: 'Una grapa al más cercano', clips: 'Tres clips en abanico', taladro: 'Atraviesa a varios bichos',
    extintor: 'Explota y daña alrededor', raton: 'Rebota de bicho en bicho', cinta: 'Pega y frena a los bichos',
    perforadora: 'Confeti de agujeros en abanico', abrecartas: 'Rápido y atraviesa en línea', boli: 'Clic, clic, clic: muy rápido y flojito',
    impresora: 'Ráfaga de folios', trituradora: 'De cerca, una lluvia de tiras', router: 'Ondas en todas direcciones',
    laser: 'Rayo rapidísimo que atraviesa', sello: 'Cae en el sitio y daña alrededor', proyector: 'Cono de luz que frena',
    taza: 'Cada bicho que tumba te da café', industrial: 'Grapas gordas que atraviesan y rebotan',
  };
  UI.queHaceArma = (id) => tr(QUE_HACE[id] || '');

  UI.armeria = function (g, W, H, AJ, p) {
    g.fillStyle = 'rgba(10,5,20,0.85)'; g.fillRect(0, 0, W, H);
    const ids = Object.keys(AJ.armas), cols = 4, filas = Math.ceil(ids.length / cols), x = 24, w = W - 48, lado = Math.floor(Math.min((w - 40 - (cols - 1) * 12) / cols, (H - 320) / filas - 12));
    const alto = 130 + filas * (lado + 12) + 150, y = Math.max(20, (H - alto) / 2), x0 = x + (w - cols * lado - (cols - 1) * 12) / 2, a = B.armaDe(AJ, p), botones = [];
    UI.pergamino(g, x, y, w, alto);
    UI.titulo(g, tr('TUS ARMAS'), W / 2, y + 52, 40);
    ids.forEach((id, i) => {
      const d = AJ.armas[id], nivel = d.rareza ? p.armas[id] || 0 : 1, b = { x: x0 + (i % cols) * (lado + 12), y: y + 100 + Math.floor(i / cols) * (lado + 12), w: lado, h: lado };
      UI.cuadroRareza(g, b, nivel ? (d.rareza ? AJ.colorRareza[d.rareza] : C.perg2) : null, nivel ? (cx, cy) => V().pintaCosa(g, id, cx, cy, null, 1.05) : null, a.id === id);
      if (!nivel) return;
      if (d.rareza) T(g, String(nivel), b.x + b.w - 6, b.y + b.h - 10, 18, '#ffffff', 'right', 3);
      botones.push({ ...b, accion: 'arma', id });
    });
    const yt = y + 100 + filas * (lado + 12) + 6;
    UI.textoCabe(g, tr(a.nombre), W / 2, yt + 14, 24, w - 40, a.rareza ? AJ.colorRareza[a.rareza] : C.cafe, 'center', a.rareza ? 4 : 0);
    UI.textoCabe(g, UI.queHaceArma(a.id), W / 2, yt + 44, 18, w - 40, '#2e6a2a', 'center', 0);
    const cerrar = { x: W / 2 - 110, y: yt + 66, w: 220, h: 66, accion: 'cerrarArmeria' };
    UI.boton(g, cerrar, 'azul', tr('CERRAR'), 28);
    return [...botones, cerrar, { x: 0, y: 0, w: W, h: H, accion: 'cerrarArmeria' }];   // tocar fuera también cierra (va el último)
  };
})(BAS);

;
// Fans of Basement · El taller de tu mesa (solo pantalla, estilo Swipe): arriba, los materiales que tienes; debajo, las armas
// (tocar una abre su ficha para fabricarla o subirla de nivel) y las piezas de equipo de cada rareza (para fabricar las que te
// faltan) y los accesorios de tus compañeros (se pueden fabricar varios). La ficha enseña lo que cuesta, en verde lo que tienes y en rojo lo que te falta. Las reglas, en taller.js.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto, V = () => B.vista;
  const NOMBRE = { tornillo: 'Tornillos', cable: 'Cables', chip: 'Chips', disco: 'Discos de oro' };
  UI.nombreMaterial = (t) => NOMBRE[t];
  const HUECO = { teclado: ['teclado', 3.2], auriculares: ['r-auriculares', 1.5], silla: ['r-silla', 1.5] };

  // la tira de materiales: icono y cuántos tienes de cada uno
  function materiales(g, AJ, p, x, y, w) {
    UI.pergamino(g, x, y, w, 56);
    const paso = (w - 20) / AJ.materiales.length;
    AJ.materiales.forEach((t, i) => {
      const cx = x + 10 + i * paso;
      V().pintaCosa(g, t, cx + 26, y + 28, null, 1.2);
      T(g, String(p.materiales[t] || 0), cx + 50, y + 29, 22, C.cafe, 'left', 0);
    });
  }

  function celdaArma(g, AJ, p, id, b) {
    const d = AJ.armas[id], nivel = p.armas[id] || 0;
    UI.cuadroRareza(g, b, nivel ? AJ.colorRareza[d.rareza] : '#3a2e48', (cx, cy) => V().pintaCosa(g, id, cx, cy, nivel ? null : { alfa: 0.6 }, 0.95), false);
    T(g, nivel ? String(nivel) : '+', b.x + b.w - 6, b.y + b.h - 10, 16, nivel ? '#ffffff' : C.oro, 'right', 3);
  }

  function celdaPieza(g, AJ, p, hueco, r, b) {
    const tiene = p.equipo.tiene[hueco + ':' + r];
    UI.cuadroRareza(g, b, tiene ? AJ.colorRareza[r] : '#3a2e48', (cx, cy) => V().pinta(g, HUECO[hueco][0], cx, cy, HUECO[hueco][1] * 0.75, tiene ? null : { alfa: 0.6 }), false);
    if (!tiene) T(g, '+', b.x + b.w - 6, b.y + b.h - 10, 16, C.oro, 'right', 3);
  }

  UI.pestanaTaller = function (g, W, H, AJ, p, botones) {
    const { y0, y1 } = UI.zonaMesa(H), x = 12, w = W - 24;
    materiales(g, AJ, p, x, y0, w);
    const armas = Object.keys(AJ.armas).filter((id) => AJ.armas[id].rareza), cols = 6, lado = Math.min(70, Math.floor((w - (cols - 1) * 8) / cols));
    const alto = Math.min(lado, Math.floor((y1 - y0 - 180) / 7) - 8);
    let y = y0 + 80;
    UI.franja(g, tr('ARMAS: fabrica o sube de nivel'), W / 2, y - 6, 16, w);
    armas.forEach((id, i) => {
      const b = { x: x + (i % cols) * (lado + 8) + (w - cols * lado - (cols - 1) * 8) / 2, y: y + 14 + Math.floor(i / cols) * (alto + 8), w: lado, h: alto, accion: 'taller', receta: { tipo: 'arma', id } };
      celdaArma(g, AJ, p, id, b); botones.push(b);
    });
    y += 14 + Math.ceil(armas.length / cols) * (alto + 8) + 20;
    UI.franja(g, tr('EQUIPO: fabrica la pieza que te falte'), W / 2, y - 6, 16, w);
    Object.keys(AJ.equipo).forEach((hueco, j) => AJ.rarezas.forEach((r, i) => {
      const b = { x: x + 60 + i * (lado + 26), y: y + 14 + j * (alto + 8), w: lado, h: alto, accion: 'taller', receta: { tipo: 'equipo', hueco, rareza: r } };
      if (i === 0) V().pinta(g, HUECO[hueco][0], x + 28, b.y + alto / 2, HUECO[hueco][1] * 0.6);
      celdaPieza(g, AJ, p, hueco, r, b); botones.push(b);
    }));
    y += 14 + Object.keys(AJ.equipo).length * (alto + 8) + 20;
    UI.franja(g, tr('ACCESORIOS para tus compañeros'), W / 2, y - 6, 16, w);
    Object.keys(AJ.accesorios).forEach((id, i) => {
      const b = { x: x + 60 + i * (lado + 26), y: y + 14, w: lado, h: alto, accion: 'taller', receta: { tipo: 'accesorio', id } };
      UI.cuadroRareza(g, b, '#d9c8a4', (cx, cy) => UI.pintaAccesorio(g, id, cx, cy, alto / 80), false);
      T(g, String(p.accesorios[id] || 0), b.x + b.w - 6, b.y + b.h - 10, 16, '#ffffff', 'right', 3);
      botones.push(b);
    });
  };

  // cómo se enseña cada tipo de receta: su nombre, su rareza (los accesorios no tienen), lo que hace y su dibujo
  const RECETA = {
    arma: { nombre: (AJ, r) => AJ.armas[r.id].nombre, rareza: (AJ, r) => AJ.armas[r.id].rareza, que: (AJ, r) => UI.queHaceArma(r.id),
      pinta: (g, AJ, r, x, y) => V().pintaCosa(g, r.id, x, y, null, 1.6) },
    equipo: { nombre: (AJ, r) => AJ.equipo[r.hueco][r.rareza].nombre, rareza: (AJ, r) => r.rareza, que: (AJ, r) => UI.describe(AJ.equipo[r.hueco][r.rareza].ef).join(' · '),
      pinta: (g, AJ, r, x, y) => V().pinta(g, HUECO[r.hueco][0], x, y, HUECO[r.hueco][1] * 1.3) },
    accesorio: { nombre: (AJ, r) => AJ.accesorios[r.id].nombre, rareza: () => null, que: (AJ, r) => tr('Para un compañero') + ': ' + UI.frasesCompanero(AJ.accesorios[r.id]).join(' · '),
      pinta: (g, AJ, r, x, y) => UI.pintaAccesorio(g, r.id, x, y, 1.6) },
  };
  const nombreReceta = (AJ, r) => tr(RECETA[r.tipo].nombre(AJ, r));

  // La ficha de una receta: qué es, qué hace, lo que cuesta y el botón de FABRICAR o MEJORAR (o por qué no se puede).
  UI.fichaTaller = function (g, W, H, AJ, p, r) {
    g.fillStyle = 'rgba(10,5,20,0.8)'; g.fillRect(0, 0, W, H);
    const rec = B.recetaTaller(AJ, p, r), x = 30, w = W - 60, y = H / 2 - 230, R = RECETA[r.tipo], rz = R.rareza(AJ, r), botones = [];
    UI.pergamino(g, x, y, w, 460);
    R.pinta(g, AJ, r, W / 2, y + 66);
    UI.nombre(g, nombreReceta(AJ, r) + (r.tipo === 'arma' && p.armas[r.id] ? ' · ' + tr('Nv') + ' ' + p.armas[r.id] : ''), W / 2, y + 132, 28, w - 50, rz ? AJ.colorRareza[rz] : C.cafe, 'center');
    T(g, rz ? UI.nombreRareza(rz) : tr('Tienes {n}', { n: p.accesorios[r.id] || 0 }), W / 2, y + 168, 16, C.gris, 'center', 0);
    const que = R.que(AJ, r);
    UI.lineas(g, que, W / 2, y + 198, 17, w - 60, '#2e6a2a', 'center', 0, 20);
    const cerrar = { x: W / 2 + 10, y: y + 370, w: w / 2 - 36, h: 66, accion: 'cerrarTaller' };
    if (rec.ok) coste(g, AJ, p, rec.valor, x, y + 262, w, botones, { x: x + 26, y: y + 370, w: w / 2 - 36, h: 66, accion: 'usarTaller' });
    else UI.lineas(g, tr(rec.codigo === 'nivelMaximo' ? 'Ya está al nivel máximo' : 'Ya la tienes'), W / 2, y + 300, 22, w - 60, '#2e6a2a', 'center', 0);
    UI.boton(g, cerrar, 'azul', tr('CERRAR'), 26);
    return [...botones, cerrar, { x: 0, y: 0, w: W, h: H, accion: 'cerrarTaller' }];   // tocar fuera también cierra (va el último)
  };

  function coste(g, AJ, p, rec, x, y, w, botones, b) {
    const lista = Object.entries(rec.coste), paso = (w - 40) / lista.length, falta = B.faltaMaterial(p, rec.coste);
    lista.forEach(([t, n], i) => {
      const cx = x + 20 + paso * i + paso / 2;
      V().pintaCosa(g, t, cx, y + 20, null, 1.2);
      T(g, (p.materiales[t] || 0) + '/' + n, cx, y + 60, 19, falta[t] ? C.rojo : '#2e6a2a', 'center', 0);
    });
    const puede = !Object.keys(falta).length;
    UI.boton(g, b, puede ? 'verde' : 'apagado', tr(rec.accion === 'mejorar' ? 'MEJORAR' : 'FABRICAR'), 24);
    if (puede) botones.push(b);
  }
})(BAS);

;
// Fans of Basement · Tus compañeros (solo pantalla, pestaña BICHOS de la mesa): arriba, los dos huecos con los bichos que bajan
// contigo; debajo, cada especie del terrario con su nivel. Tocar una abre su ficha: sus cinco talentos (uno por nivel), lo que cuesta
// subirla, LLEVAR o DEJAR y el accesorio que lleva. La pestaña BICHOS también tiene el CATÁLOGO (mesa-campana.js). Las reglas, en
// companeros.js; los accesorios se fabrican en el taller y aquí se dibujan con código (UI.pintaAccesorio).
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto, V = () => B.vista, VERDE = '#2e6a2a';
  const ESC = { reunion: 0.55, critico: 0.75 };   // los grandes, más pequeños en los cuadros

  // ---------- los accesorios, dibujados con código (contorno grueso) ----------
  const LINEA = '#1a1a1a';
  const ACC = {
    collar(g, s) {
      g.lineWidth = 6 * s; g.strokeStyle = LINEA; g.beginPath(); g.arc(0, 0, 16 * s, 0, 7); g.stroke();
      g.lineWidth = 3.5 * s; g.strokeStyle = '#8a2a1a'; g.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, x = Math.cos(a), y = Math.sin(a);
        g.fillStyle = '#d8d8e0'; g.beginPath(); g.moveTo(x * 17 * s - y * 4 * s, y * 17 * s + x * 4 * s); g.lineTo(x * 27 * s, y * 27 * s); g.lineTo(x * 17 * s + y * 4 * s, y * 17 * s - x * 4 * s); g.closePath();
        g.fill(); g.lineWidth = 2 * s; g.strokeStyle = LINEA; g.stroke();
      }
    },
    pila(g, s) {
      UI.panel(g, -12 * s, -22 * s, 24 * s, 44 * s, '#1f1f24', null, null, 3 * s);
      UI.panel(g, -12 * s, -22 * s, 24 * s, 14 * s, '#c87a2a', null, null, 3 * s);
      UI.panel(g, -5 * s, -28 * s, 10 * s, 7 * s, '#d8d8e0', null, null, 2 * s);
      T(g, '+', 0, 6 * s, 20 * s, C.oro, 'center', 0);
    },
    gafas(g, s) {
      g.fillStyle = '#3a3a48'; g.fillRect(-28 * s, -4 * s, 56 * s, 6 * s);
      UI.panel(g, -22 * s, -14 * s, 44 * s, 26 * s, '#2a2a34', null, null, 3 * s);
      g.fillStyle = '#4fc2e8'; g.fillRect(-17 * s, -9 * s, 15 * s, 13 * s); g.fillRect(2 * s, -9 * s, 15 * s, 13 * s);
    },
    corbata(g, s) {
      g.beginPath(); g.moveTo(-7 * s, -24 * s); g.lineTo(7 * s, -24 * s); g.lineTo(4 * s, -15 * s); g.lineTo(11 * s, 18 * s); g.lineTo(0, 27 * s); g.lineTo(-11 * s, 18 * s); g.lineTo(-4 * s, -15 * s); g.closePath();
      g.fillStyle = '#e8413a'; g.fill(); g.lineWidth = 3.5 * s; g.strokeStyle = LINEA; g.stroke();
      g.fillStyle = C.oro; g.fillRect(-3 * s, -3 * s, 6 * s, 6 * s);
    },
  };
  UI.pintaAccesorio = function (g, id, x, y, s) { g.save(); g.translate(x, y); g.lineJoin = 'round'; ACC[id](g, s || 1); g.restore(); };

  // lo que hace un talento o un accesorio, en frases
  const BALA = {
    lento: () => 'Frena a los bichos que muerde', atraviesa: (n) => 'Atraviesa a {n} bichos', balas: (n) => 'Dispara {n} a la vez',
    area: () => 'Explota al dar', rebotes: (n) => 'Rebota {n} veces', abanico: null,
  };
  function frases(t) {
    const out = UI.describe(t.ef || {});
    for (const [k, v] of Object.entries(t.bala || {})) if (BALA[k]) out.push(tr(BALA[k](v), { n: v }));
    for (const f of UI.describe(t.aura || {})) out.push(tr('A ti: {f}', { f }));
    return out;
  }
  UI.frasesCompanero = frases;

  function pintaBicho(g, id, x, y, k, sombra) {
    const d = V().DIBUJO[id], esc = (ESC[id] || 1) * k;   // en sombra, sin el color propio de la especie (dorado, spam...)
    if (sombra) V().pinta(g, d[0], x, y, d[1] * esc, { filtro: 'brightness(0)', alfa: 0.5 }); else V().pintaCosa(g, id, x, y, null, esc);
  }

  // ---------- la pestaña ----------
  const SUB = [{ id: 'companeros', nombre: 'COMPAÑEROS' }, { id: 'catalogo', nombre: 'CATÁLOGO' }];
  UI.pestanaBichos = function (g, W, H, AJ, p, botones, m) {
    const { y0 } = UI.zonaMesa(H), w = (W - 36) / 2, sub = m.bichos || 'companeros';
    SUB.forEach((s, i) => {
      const b = { x: 12 + i * (w + 12), y: y0, w, h: 46, accion: 'subBichos', id: s.id };
      UI.boton(g, b, sub === s.id ? 'verde' : 'apagado', tr(s.nombre), 20);
      botones.push(b);
    });
    if (sub === 'catalogo') UI.pestanaCatalogo(g, W, H, AJ, p, botones, 56);
    else companeros(g, W, H, AJ, p, botones, y0 + 58);
  };

  // los dos huecos y la rejilla de especies
  function companeros(g, W, H, AJ, p, botones, y) {
    const { y1 } = UI.zonaMesa(H), K = AJ.companeros, wh = (W - 36) / 2;
    for (let i = 0; i < K.huecos; i++) {
      const b = { x: 12 + i * (wh + 12), y, w: wh, h: 112 }, id = p.compEquipados[i];
      UI.panel(g, b.x, b.y, b.w, b.h, id ? '#2f7d4f' : '#2a1830', null, null, 4);
      if (!id) { UI.lineas(g, tr('Hueco libre: toca un bicho para llevarlo'), b.x + b.w / 2, b.y + 40, 16, b.w - 24, '#b8a8c8', 'center', 0, 19); continue; }
      pintaBicho(g, id, b.x + 52, b.y + 56, 1);
      UI.textoCabe(g, UI.nombreBicho(AJ, id), b.x + 96, b.y + 38, 17, b.w - 104, '#ffffff', 'left', 3);
      T(g, tr('Nv') + ' ' + B.nivelCompanero(AJ, p, id), b.x + 96, b.y + 66, 22, C.oro, 'left', 3);
      if (p.accComp[id]) UI.pintaAccesorio(g, p.accComp[id], b.x + b.w - 28, b.y + 82, 0.6);
      botones.push({ ...b, accion: 'companero', id });
    }
    const ids = Object.keys(K.especies), cols = 3, cw = (W - 24 - (cols - 1) * 10) / cols, ya = y + 126;
    const ch = Math.min(190, Math.floor((y1 - ya) / Math.ceil(ids.length / cols)) - 10);
    ids.forEach((id, i) => celda(g, AJ, p, id, { x: 12 + (i % cols) * (cw + 10), y: ya + Math.floor(i / cols) * (ch + 10), w: cw, h: ch }, botones));
  }

  function celda(g, AJ, p, id, b, botones) {
    const n = B.nivelCompanero(AJ, p, id), lleva = p.compEquipados.includes(id);
    UI.cuadroRareza(g, b, n ? C.perg : '#3a2e48', (cx, cy) => pintaBicho(g, id, cx, cy - 22, 0.9, !n), lleva);
    UI.textoCabe(g, n ? UI.nombreBicho(AJ, id) : '???', b.x + b.w / 2, b.y + b.h - 44, 15, b.w - 14, n ? C.cafe : '#8a7a68', 'center', 0);
    if (!n) { UI.textoCabe(g, tr('Captúralo con la RED'), b.x + b.w / 2, b.y + b.h - 20, 13, b.w - 14, '#8a7a68', 'center', 0); return; }
    estrellas(g, n, b.x + b.w / 2, b.y + b.h - 20, 9);
    T(g, 'x' + (p.terrario[id] || 0), b.x + b.w - 8, b.y + 18, 15, '#8a5a24', 'right', 0);
    botones.push({ ...b, accion: 'companero', id });
  }

  // el nivel, en cinco cuadraditos (dorados los que tiene)
  function estrellas(g, n, cx, cy, r) {
    for (let i = 0; i < 5; i++) UI.panel(g, cx + (i - 2) * (r * 2 + 4) - r, cy - r, r * 2, r * 2, i < n ? C.oro : '#6a5a48', null, null, 2);
  }

  // ---------- la ficha de un compañero ----------
  UI.fichaCompanero = function (g, W, H, AJ, p, id) {
    g.fillStyle = 'rgba(10,5,20,0.82)'; g.fillRect(0, 0, W, H);
    const x = 16, w = W - 32, alto = Math.min(H - 40, 860), y = (H - alto) / 2, n = B.nivelCompanero(AJ, p, id), botones = [];
    UI.pergamino(g, x, y, w, alto);
    pintaBicho(g, id, x + 70, y + 70, 1.3);
    UI.textoCabe(g, UI.nombreBicho(AJ, id), x + 130, y + 50, 26, w - 150, C.cafe, 'left', 0);
    estrellas(g, n, x + 190, y + 92, 10);
    T(g, tr('{n} en el terrario', { n: p.terrario[id] || 0 }), x + w - 20, y + 92, 15, '#8a5a24', 'right', 0);
    let yy = y + 140;
    for (const t of B.talentosCompanero(AJ, id)) { talento(g, t, n, x + 16, yy, w - 32); yy += 62; }
    yy += 6;
    yy = subir(g, AJ, p, id, n, x, yy, w, botones);
    yy = accesorios(g, AJ, p, id, x, yy + 10, w, botones);
    const lleva = p.compEquipados.includes(id), bl = { x: x + 20, y: y + alto - 88, w: w / 2 - 30, h: 68, accion: 'llevarComp', id };
    const lleno = !lleva && p.compEquipados.length >= AJ.companeros.huecos;
    UI.boton(g, bl, lleva ? 'rojo' : lleno ? 'apagado' : 'verde', tr(lleva ? 'DEJAR' : 'LLEVAR'), 26);
    if (!lleno) botones.push(bl);
    if (lleno) UI.textoCabe(g, tr('Deja otro antes'), bl.x + bl.w / 2, bl.y - 12, 14, bl.w, C.rojo, 'center', 0);
    const cerrar = { x: W / 2 + 10, y: bl.y, w: w / 2 - 30, h: 68, accion: 'cerrarComp' };
    UI.boton(g, cerrar, 'azul', tr('CERRAR'), 26);
    return [...botones, cerrar, { x: 0, y: 0, w: W, h: H, accion: 'cerrarComp' }];   // tocar fuera también cierra (va el último)
  };

  // un talento: el número de su nivel, su nombre y lo que hace (verde si lo tiene, gris si aún no)
  function talento(g, t, n, x, y, w) {
    const tiene = t.nivel <= n;
    UI.panel(g, x, y, 44, 52, tiene ? C.oro : '#b8a47c', null, null, 3);
    T(g, String(t.nivel), x + 22, y + 26, 24, tiene ? C.cafe : '#6a5a48', 'center', 0);
    UI.textoCabe(g, tr(t.nombre), x + 56, y + 14, 18, w - 60, tiene ? C.cafe : '#8a7a68', 'left', 0);
    const f = t.nivel === 1 ? [tr('Baja contigo y dispara solo')] : frases(t);
    UI.textoCabe(g, f.join(' · '), x + 56, y + 38, 15, w - 60, tiene ? VERDE : '#8a7a68', 'left', 0);
  }

  // lo que cuesta el siguiente nivel y el botón de SUBIR (o «nivel máximo»)
  function subir(g, AJ, p, id, n, x, y, w, botones) {
    if (n >= 5) { UI.franja(g, tr('Nivel máximo'), x + w / 2, y + 26, 18, w - 40); return y + 56; }
    const c = B.costeSubirCompanero(AJ, n), falta = B.faltaMaterial(p, c.materiales), tiene = p.terrario[id] || 0;
    UI.franja(g, tr('SUBIR AL NIVEL {n}', { n: n + 1 }), x + w / 2, y + 8, 16, w - 40);
    const lista = [['cap', c.capturas], ...Object.entries(c.materiales)], paso = (w - 200) / lista.length;
    lista.forEach(([t, k], i) => {
      const cx = x + 20 + paso * i + paso / 2, ok = t === 'cap' ? tiene >= k : !falta[t];
      if (t === 'cap') pintaBicho(g, id, cx, y + 44, 0.45); else V().pintaCosa(g, t, cx, y + 44, null, 1);
      T(g, (t === 'cap' ? tiene : p.materiales[t] || 0) + '/' + k, cx, y + 78, 16, ok ? VERDE : C.rojo, 'center', 0);
    });
    const puede = tiene >= c.capturas && !Object.keys(falta).length, b = { x: x + w - 176, y: y + 26, w: 156, h: 62, accion: 'subirComp', id };
    UI.boton(g, b, puede ? 'naranja' : 'apagado', tr('SUBIR'), 24);
    if (puede) botones.push(b);
    return y + 96;
  }

  // los accesorios: los que tienes fabricados (tocar uno se lo pone; tocar el que lleva, se lo quita)
  function accesorios(g, AJ, p, id, x, y, w, botones) {
    UI.franja(g, tr('ACCESORIO (se fabrican en el TALLER)'), x + w / 2, y + 8, 16, w - 40);
    const ids = Object.keys(AJ.accesorios), lado = 74, hueco = (w - 40 - ids.length * lado) / (ids.length - 1), puesto = p.accComp[id];
    ids.forEach((a, i) => {
      const b = { x: x + 20 + i * (lado + hueco), y: y + 26, w: lado, h: lado }, libre = B.accesorioLibre(p, a, id);
      UI.cuadroRareza(g, b, libre || puesto === a ? '#d9c8a4' : '#3a2e48', (cx, cy) => UI.pintaAccesorio(g, a, cx, cy, 0.9), puesto === a);
      T(g, String(p.accesorios[a] || 0), b.x + b.w - 6, b.y + b.h - 10, 15, '#ffffff', 'right', 3);
      if (libre || puesto === a) botones.push({ ...b, accion: 'accComp', id, acc: puesto === a ? null : a });
    });
    const d = AJ.accesorios[puesto];
    UI.textoCabe(g, d ? tr(d.nombre) + ': ' + frases(d).join(' · ') : tr('No lleva nada'), x + w / 2, y + lado + 44, 15, w - 40, d ? VERDE : '#8a7a68', 'center', 0);
    return y + lado + 60;
  }
})(BAS);

;
// Fans of Basement · Misiones y logros (solo pantalla, estilo Swipe): el botón MISIONES de la cabecera de tu mesa (con un globo si
// hay premios por cobrar) y su ventana, con dos pestañas: MISIONES (las 3 de hoy y las 2 de la semana) y LOGROS. Cada reto enseña
// su barra de progreso, el premio en monedas y, si está hecho, el botón COBRAR. Los datos y el sistema, en retos.js (RETOSL).
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto, V = () => B.vista;
  UI.botonRetos = () => ({ x: 12, y: 10, w: 150, h: 44, accion: 'retos' });

  // el botón de la cabecera, con el globo rojo de los premios que esperan
  UI.retosCabecera = function (g, botones) {
    const b = UI.botonRetos(), n = BAS_RETOS.listosTodos() + B.estadoPase(B.AJ, SAVE.progreso, basClaveTemporada()).porCobrar.length;
    UI.boton(g, b, 'azul', '', 0);
    UI.textoCabe(g, tr('MISIONES'), b.x + b.w / 2, b.y + b.h / 2, 19, b.w - 16, '#ffffff', 'center', 4);
    if (n) { UI.panel(g, b.x + b.w - 20, b.y - 8, 28, 28, C.rojo, null, null, 3); T(g, String(n), b.x + b.w - 6, b.y + 6, 17, '#ffffff', 'center', 3); }
    botones.push(b);
  };

  // un reto: texto, barra, premio y, si está hecho, COBRAR (o «HECHO» si ya se cobró)
  function reto(g, x, y, w, h, m, p, botones) {
    UI.pergamino(g, x, y, w, h);
    UI.textoCabe(g, tr(m.txt), x + 20, y + h * 0.32, 19, w - 190, C.cafe, 'left', 0);
    UI.barra(g, x + 20, y + h * 0.58, w - 200, 16, m.prog / m.goal, m.listo ? C.verde : C.naranja);
    T(g, m.prog + '/' + m.goal, x + 20 + (w - 200) / 2, y + h * 0.58 + 8, 13, '#ffffff', 'center', 3);
    const b = { x: x + w - 162, y: y + h / 2 - 24, w: 146, h: 48, accion: 'cobrarReto', p, id: m.id };
    if (m.cobrada) { T(g, tr('HECHO'), b.x + b.w / 2, b.y + 24, 20, '#2e6a2a', 'center', 0); return; }
    UI.boton(g, b, m.listo ? 'verde' : 'apagado', '', 0);
    UI.moneda(g, b.x + 26, b.y + 24, 1.6);
    T(g, m.listo ? tr('COBRAR') : '+' + m.r, b.x + b.w / 2 + 14, b.y + 24, m.listo ? 18 : 20, '#ffffff', 'center', 4);
    if (m.listo) botones.push(b);
  }

  function misiones(g, W, y, alto, botones) {
    const h = Math.min(92, Math.floor((alto - 80) / 5) - 8);
    UI.franja(g, tr('HOY'), W / 2, y + 12, 17, 200);
    BAS_RETOS.lista('d').forEach((m, i) => reto(g, 20, y + 34 + i * (h + 8), W - 40, h, m, 'd', botones));
    const y2 = y + 34 + 3 * (h + 8) + 16;
    UI.franja(g, tr('ESTA SEMANA'), W / 2, y2 + 12, 17, 200);
    BAS_RETOS.lista('s').forEach((m, i) => reto(g, 20, y2 + 34 + i * (h + 8), W - 40, h, m, 's', botones));
  }

  function logros(g, W, y, alto, botones) {
    const lista = BAS_RETOS.lista('l'), h = Math.min(80, Math.floor(alto / lista.length) - 6);
    lista.forEach((m, i) => reto(g, 20, y + i * (h + 6), W - 40, h, m, 'l', botones));
  }

  // ---------- RANKING del Legacy (ranking.js) ----------
  function filaRanking(g, f, x, y, w, h) {
    UI.panel(g, x, y, w, h, f.yo ? C.naranja : '#2a1830', null, null, 3);
    T(g, '#' + f.puesto, x + 14, y + h / 2, 18, f.yo ? '#ffffff' : C.oro, 'left', 3);
    UI.textoCabe(g, f.nombre, x + 74, y + h / 2, 18, w - 200, '#ffffff', 'left', 3);
    T(g, tr('Planta') + ' -' + f.planta, x + w - 14, y + h / 2, 18, '#ffffff', 'right', 3);
  }
  const TABS = [['legacy', 'LEGACY'], ['hoy', 'DESAFÍO'], ['semana', 'EVENTO']];
  function cabeceraRanking(g, W, y, botones) {
    const R = BAS_RANKING, tw = (W - 40 - 16) / 3;
    TABS.forEach(([id, txt], i) => {
      const b = { x: 20 + i * (tw + 8), y, w: tw, h: 40, accion: 'tabRanking', id };
      UI.boton(g, b, R.tab === id ? 'naranja' : 'apagado', '', 0);
      UI.textoCabe(g, tr(txt), b.x + tw / 2, y + 19, 17, tw - 10, '#ffffff', 'center', 3);
      botones.push(b);
    });
    const mia = R.tab === 'legacy' ? (SAVE.marca ? SAVE.marca.planta : 0) : ((SAVE.retosModo || {})[basClaveDe(R.tab)] || {}).planta;
    const txt = R.tab === 'legacy' ? (mia ? tr('Tu mejor planta del Legacy: -{n}', { n: mia }) : tr('Llega al Código Legacy (planta -25) para entrar'))
      : (mia != null ? tr(R.tab === 'hoy' ? 'Tu mejor de hoy: planta -{n}' : 'Tu mejor de la semana: planta -{n}', { n: mia }) : tr('Juega el modo para entrar'));
    UI.franja(g, txt, W / 2, y + 62, 16, W - 40);
  }
  UI.ranking = function (g, W, y0, alto0, botones) {
    cabeceraRanking(g, W, y0, botones);
    const y = y0 + 54, alto = alto0 - 54, R = BAS_RANKING, d = R.datos[R.tab];
    const msg = (t, c) => UI.lineas(g, t, W / 2, y + 90, 20, W - 80, c || C.crema, 'center', 3);
    if (!basHayRanking()) return msg(tr('El ranking necesita conexión'));
    if (R.error) { msg(tr('No se ha podido cargar'), C.rojo); const b = { x: W / 2 - 100, y: y + 130, w: 200, h: 56, accion: 'reintentarRanking' }; UI.boton(g, b, 'azul', tr('REINTENTAR'), 22); botones.push(b); return; }
    if (!d) return msg(tr('Cargando…'));
    if (!d.lista.length) return msg(tr('Todavía no hay nadie: ¡sé el primero!'));
    const h = Math.min(46, Math.floor((alto - 100) / 12) - 4), n = Math.min(d.lista.length, Math.floor((alto - 100) / (h + 4)));
    d.lista.slice(0, n).forEach((f, i) => filaRanking(g, f, 20, y + 36 + i * (h + 4), W - 40, h));
    if (d.yo && d.yo.puesto > n) filaRanking(g, d.yo, 20, y + 46 + n * (h + 4), W - 40, h);
    T(g, tr('{n} becarios en el ranking', { n: d.total }), W / 2, y + alto - 14, 15, C.crema, 'center', 3);
  };

  // ---------- PASE de temporada (pase.js) ----------
  function textoPremio(AJ, pr) {
    if (pr.monedas) return '+' + pr.monedas;
    if (pr.paquetes) return '+' + Object.values(pr.paquetes).reduce((s, n) => s + n, 0) + ' ' + tr('PAQ.');
    return '+' + Object.values(pr.materiales).reduce((s, n) => s + n, 0) + ' ' + tr('MAT.');
  }
  function celdaPase(g, AJ, st, n, b, botones) {
    const pr = B.premioPase(AJ, n), hecho = st.cobrados.includes(n), listo = n <= st.nivel && !hecho;
    UI.panel(g, b.x, b.y, b.w, b.h, hecho ? '#4a5a3a' : listo ? C.verde : AJ.pase.grandes[n] ? '#8a5a24' : '#2a1830', null, null, 3);
    T(g, String(n), b.x + 8, b.y + 13, 13, C.crema, 'left', 3);
    if (pr.paquetes) V().pintaCosa(g, pr.paquetes.jefe ? 'paqueteJefe' : 'paquete', b.x + b.w / 2, b.y + b.h * 0.45, null, pr.paquetes.jefe ? 0.4 : 0.5);
    else if (pr.materiales) V().pintaCosa(g, Object.keys(pr.materiales).pop(), b.x + b.w / 2, b.y + b.h * 0.45, null, 1);
    else UI.moneda(g, b.x + b.w / 2, b.y + b.h * 0.45, 1.6);
    UI.textoCabe(g, hecho ? tr('HECHO') : textoPremio(AJ, pr), b.x + b.w / 2, b.y + b.h - 11, 13, b.w - 6, '#ffffff', 'center', 3);
    if (listo) botones.push({ ...b, accion: 'cobrarPase', nivel: n });
  }
  UI.pase = function (g, W, y, alto, botones) {
    const AJ = B.AJ, st = B.estadoPase(AJ, SAVE.progreso, basClaveTemporada());
    UI.franja(g, tr('Nivel {n} de {m}', { n: st.nivel, m: AJ.pase.niveles }) + ' · ' + tr('Juega bajadas para subir'), W / 2, y + 10, 16, W - 40);
    UI.barra(g, 30, y + 30, W - 60, 26, st.nivel >= AJ.pase.niveles ? 1 : st.enNivel / AJ.pase.xp, C.oro);
    T(g, st.nivel >= AJ.pase.niveles ? tr('¡PASE COMPLETO!') : st.enNivel + ' / ' + AJ.pase.xp + ' XP', W / 2, y + 43, 14, '#ffffff', 'center', 3);
    const cols = 6, filas = Math.ceil(AJ.pase.niveles / cols), lado = Math.min((W - 40 - (cols - 1) * 6) / cols, (alto - 120) / filas - 6);
    const x0 = (W - cols * lado - (cols - 1) * 6) / 2;
    for (let n = 1; n <= AJ.pase.niveles; n++) {
      const i = n - 1, b = { x: x0 + (i % cols) * (lado + 6), y: y + 68 + Math.floor(i / cols) * (lado + 6), w: lado, h: lado };
      celdaPase(g, AJ, st, n, b, botones);
    }
    UI.lineas(g, tr('Toca un premio en verde para cobrarlo. La temporada dura 4 semanas.'), W / 2, y + 74 + filas * (lado + 6), 14, W - 60, C.crema, 'center', 3, 17);
  };

  // pestana = 'misiones' | 'logros' | 'ranking' | 'pase'
  UI.retos = function (g, W, H, pestana) {
    UI.fondoMenu(g, W, H, 'fondo-oficinas');
    g.fillStyle = 'rgba(10,5,20,0.75)'; g.fillRect(0, 0, W, H);
    UI.titulo(g, tr('MISIONES'), W / 2, 50, 42);
    const botones = [], tabs = [['misiones', 'MISIONES', BAS_RETOS.listos('d') + BAS_RETOS.listos('s')], ['logros', 'LOGROS', BAS_RETOS.listos('l')], ['ranking', 'RANKING', 0], ['pase', 'PASE', B.estadoPase(B.AJ, SAVE.progreso, basClaveTemporada()).porCobrar.length]];
    const tw = (W - 40 - 24) / 4;
    tabs.forEach(([id, txt, n], i) => {
      const b = { x: 20 + i * (tw + 8), y: 92, w: tw, h: 54, accion: 'pestanaRetos', id };
      UI.boton(g, b, pestana === id ? 'naranja' : 'azul', '', 0);
      UI.textoCabe(g, tr(txt) + (n ? ' (' + n + ')' : ''), b.x + tw / 2, b.y + 26, 20, tw - 12, '#ffffff', 'center', 4);
      botones.push(b);
    });
    const y = 166, alto = H - 120 - y;
    if (pestana === 'logros') logros(g, W, y, alto, botones); else if (pestana === 'ranking') UI.ranking(g, W, y, alto, botones);
    else if (pestana === 'pase') UI.pase(g, W, y, alto, botones); else misiones(g, W, y, alto, botones);
    const cerrar = { x: W / 2 - 120, y: H - 104, w: 240, h: 76, accion: 'cerrarRetos' };
    UI.boton(g, cerrar, 'azul', tr('VOLVER'), 30);
    return [...botones, cerrar];
  };
})(BAS);

;
// Fans of Basement · Tu despacho (solo pantalla, estilo Swipe): una escena pintada con código que crece contigo. La sala cambia con
// el cargo (cubículo con mampara, oficina con puerta, despacho con ventanal y la planta del CEO con la ciudad de noche); en la
// estantería, los trofeos de los jefes vencidos (los que faltan, en sombra); en el tablón, tus armas; el terrario con los bichos
// capturados; tu becario en su mesa con lo que lleva puesto, su mascota y el cuadro del catálogo completo. Lo que sale lo
// decide despacho.js (dominio). Se abre con el botón DESPACHO de la cabecera de la mesa.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto, V = () => B.vista;
  const SALA = {   // pared, zócalo, suelo y nombre
    cubiculo: ['#9a9284', '#6e675c', '#4a4038', 'Cubículo compartido'],
    oficina: ['#4f6f95', '#34506f', '#3a2c22', 'Oficina con puerta'],
    despacho: ['#8a5a34', '#5e3a1e', '#2c1e16', 'Despacho con ventanal'],
    planta: ['#2b2b35', '#1a1a20', '#120e0a', 'La planta del CEO'],
  };
  const JEFE = { producto: 'ladirectora', rrhh: 'survivalbot', lanzamiento: 'servidorbot', accionistas: 'presidente', ceo: 'ceo', becario2004: 'becario', fantasma: 'servidorbot', impresora: 'r-tarjeta' };
  const ORO = 'sepia(1) saturate(5) brightness(1.15)';   // las estatuillas doradas de los jefes secretos
  const hash = (n) => ((n * 2654435761) >>> 0) % 1000 / 1000;

  // el ventanal: cielo y edificios (de día en el despacho, de noche con luces en la planta del CEO)
  function ventanal(g, x, y, w, h, noche) {
    g.fillStyle = noche ? '#141a3a' : '#8ac4ff'; g.fillRect(x, y, w, h);
    for (let i = 0; i < 9; i++) {
      const bw = w / 9, bh = h * (0.35 + hash(i + 3) * 0.5), bx = x + i * bw;
      g.fillStyle = noche ? '#232a50' : '#5a7a9a'; g.fillRect(bx + 2, y + h - bh, bw - 4, bh);
      if (noche) for (let k = 0; k < 6; k++) if (hash(i * 7 + k) > 0.4) { g.fillStyle = '#ffd23a'; g.fillRect(bx + 6 + (k % 2) * 12, y + h - bh + 8 + Math.floor(k / 2) * 16, 6, 8); }
    }
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 6; g.strokeRect(x, y, w, h);
    g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke();
  }

  function sala(g, W, d, y0, y1) {
    const [pared, zocalo, suelo] = SALA[d.sala], ys = y1 - 150;
    g.fillStyle = pared; g.fillRect(0, y0, W, ys - y0);
    g.fillStyle = zocalo; g.fillRect(0, ys - 16, W, 16);
    g.fillStyle = suelo; g.fillRect(0, ys, W, y1 - ys);
    if (d.sala === 'cubiculo') { g.fillStyle = '#c8bfae'; g.fillRect(0, ys - 120, 30, 120); g.fillRect(W - 30, ys - 120, 30, 120); }
    if (d.sala === 'oficina') { UI.panel(g, 24, ys - 210, 90, 194, '#6b4424', null, null, 4); g.fillStyle = C.oro; g.fillRect(96, ys - 120, 8, 8); }
    if (d.sala === 'despacho' || d.sala === 'planta') ventanal(g, W / 2 - 150, y0 + 20, 300, 150, d.sala === 'planta');
    return ys;
  }

  // la estantería con los cinco jefes: los vencidos, con su dibujo; los demás, en sombra
  function trofeos(g, AJ, d, x, y, w) {
    g.fillStyle = '#5e3a1e'; g.fillRect(x, y + 52, w, 12);
    AJ.jefes.orden.forEach((id, i) => {
      const cx = x + 30 + i * ((w - 60) / 4), vencido = d.trofeos.includes(id);
      UI.dibuja(g, JEFE[id], cx, y + 14, id === 'ceo' ? 0.62 : 0.75, vencido ? null : { filtro: 'brightness(0)', alfa: 0.4 });
    });
  }

  // el tablón con tus armas
  function armas(g, AJ, d, x, y) {
    UI.panel(g, x, y, 190, 140, '#c8a070', '#e0c090', '#8a6a40', 4);
    d.armas.slice(0, 12).forEach((id, i) => V().pintaCosa(g, id, x + 26 + (i % 4) * 46, y + 28 + Math.floor(i / 4) * 44, null, 0.62));
    if (!d.armas.length) UI.lineas(g, tr('Tus armas irán aquí'), x + 95, y + 60, 15, 160, C.cafe, 'center', 0, 17);
  }

  // el terrario con los bichos capturados, que se mueven un poco
  function terrario(g, d, x, y, t) {
    g.fillStyle = 'rgba(160,220,255,0.25)'; g.fillRect(x, y, 170, 110);
    g.fillStyle = '#4a7a3a'; g.fillRect(x, y + 92, 170, 18);
    d.terrario.slice(0, 6).forEach((b, i) => {
      const bx = x + 30 + (i % 3) * 55 + Math.sin(t * 2 + i) * 6, by = y + 40 + Math.floor(i / 3) * 40;
      V().pintaCosa(g, b.id, bx, by, null, 0.45);
      if (b.n > 1) T(g, 'x' + b.n, bx + 18, by + 14, 13, '#ffffff', 'center', 3);
    });
    if (!d.terrario.length) UI.lineas(g, tr('Captura bichos con la RED'), x + 85, y + 50, 14, 150, '#ffffff', 'center', 3, 16);
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 5; g.strokeRect(x, y, 170, 110);
    T(g, tr('TERRARIO'), x + 85, y - 12, 14, C.crema, 'center', 3);
  }

  // lo que decora: el cartel con el lema de la empresa, el reloj y una planta (más grande cuanto mejor la sala)
  const LEMAS = ['SINERGIA', 'SOMOS UNA FAMILIA', 'EL CRUNCH ES PASIÓN', 'PIENSA EN EL ACCIONISTA'];
  function adornos(g, d, W, ys, t) {
    const n = Object.keys(SALA).indexOf(d.sala);
    UI.panel(g, 30, ys - 250, 150, 70, '#ffffff', null, null, 3);
    UI.lineas(g, tr(LEMAS[n]), 105, ys - 225, 15, 130, C.rojo, 'center', 0, 17);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W - 60, ys - 430, 22, 0, 7); g.fill();
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.moveTo(W - 60, ys - 430); g.lineTo(W - 60 + Math.cos(t) * 14, ys - 430 + Math.sin(t) * 14); g.stroke();
    const alto = 40 + n * 22;
    g.fillStyle = '#2f7d4f'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(46 + (i - 2) * 8, ys - 30 - alto * (0.5 + 0.1 * (i % 2)), 10, alto / 2, (i - 2) * 0.3, 0, 7); g.fill(); }
    UI.panel(g, 30, ys - 34, 34, 34, '#b0703a', null, null, 3);
  }

  // la mesa con tu becario, lo de su formación encima y la mascota al lado
  function mesa(g, AJ, p, d, W, ys) {
    UI.becario(g, AJ, B.aspectoDe(AJ, p), W / 2, ys - 90, 2.2);
    UI.panel(g, W / 2 - 130, ys - 30, 260, 50, '#6b4424', '#8a5a34', '#3a2414', 4);
    if (d.formacion.bienestar) V().pinta(g, 'r-taza', W / 2 + 90, ys - 44, 1.4);
    if (d.mascota) V().pintaCosa(g, d.mascota, W / 2 - 170, ys - 10, null, 0.7);
    d.secretos.forEach((id, i) => UI.dibuja(g, JEFE[id], W / 2 - 100 + i * 36, ys - 50, id === 'becario2004' ? 0.5 : 0.28, { filtro: ORO }));   // estatuillas de oro en la mesa
    if (d.catalogoCompleto) { UI.panel(g, 30, ys - 330, 110, 80, C.oro, '#fff3a0', '#c8901a', 4); UI.lineas(g, tr('CATÁLOGO COMPLETO'), 85, ys - 302, 14, 96, C.cafe, 'center', 0, 16); }
  }

  UI.despacho = function (g, W, H, t, AJ, p) {
    const d = B.despachoDe(AJ, p), y0 = 110, y1 = H - 120;
    g.fillStyle = '#120a1c'; g.fillRect(0, 0, W, H);
    const ys = sala(g, W, d, y0, y1);
    trofeos(g, AJ, d, 40, ys - 380, W - 80);
    armas(g, AJ, d, W - 214, ys - 250);
    adornos(g, d, W, ys, t);
    terrario(g, d, W - 190, ys + 24, t);
    mesa(g, AJ, p, d, W, ys);
    UI.panel(g, -6, -6, W + 12, 110, C.madera, '#c2432e', '#5a1714', 5);
    UI.titulo(g, tr('MI DESPACHO'), W / 2, 34, 38);
    UI.franja(g, tr(AJ.rangos[p.rango]) + ' · ' + tr(SALA[d.sala][3]), W / 2, 80, 17, W - 40);
    const volver = { x: W / 2 - 120, y: H - 100, w: 240, h: 76, accion: 'cerrarDespacho' };
    UI.boton(g, volver, 'azul', tr('VOLVER'), 30);
    return [volver];
  };
})(BAS);

;
// Fans of Basement · Resultado de la bajada (solo pantalla, estilo Swipe): a salvo (cobras la caja, los paquetes y las propinas de
// los becarios) o desmayado (lo pierdes), en una ventana de pergamino con la planta más honda, los bichos, los becarios rescatados,
// los jefes vencidos y las monedas.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto;

  function filas(r, salvo) {
    const f = [[tr('Planta más baja'), '-' + r.planta], [tr('Bichos eliminados'), String(r.bajas)], [tr('Objetos en la caja'), String(r.objetos)]];
    if (r.rescatados) f.push([tr('Becarios rescatados'), String(r.rescatados)]);
    if (r.jefes) f.push([tr('Jefes vencidos'), String(r.jefes)]);
    const paq = (r.paquetes.normal || 0) + (r.paquetes.jefe || 0);
    if (paq) f.push([tr('Paquetes'), '+' + paq, '#c8901a']);
    const cap = Object.values(r.capturas || {}).reduce((s, n) => s + n, 0);
    if (cap) f.push([tr('Capturados'), String(cap), '#2e8a3a']);
    const mat = Object.values(r.materiales || {}).reduce((s, n) => s + n, 0);
    if (mat) f.push([tr('Materiales'), '+' + mat, '#5a6478']);
    if (B.sensacion.mejorRacha >= 5) f.push([tr('Mejor racha'), 'x' + B.sensacion.mejorRacha]);
    f.push([tr('Monedas'), '+' + r.monedas, salvo ? '#c8901a' : C.rojo]);
    return f;
  }

  // nuevos = los bichos que esta bajada añade al catálogo (con lo que pagan); aspecto = cómo iba vestido tu becario; premio = el del desafío o el evento
  UI.resultado = function (g, W, H, t, r, record, nuevos, aspecto, premio) {
    const salvo = r.como === 'ascensor', lista = filas(r, salvo), alto = 70 + lista.length * 46, y0 = H * 0.27;
    UI.fondoMenu(g, W, H, salvo ? 'fondo-vestibulo' : 'fondo-servidores');
    UI.titulo(g, salvo ? tr('¡A SALVO!') : tr('¡DESMAYADO!'), W / 2, H * 0.1, 64);
    UI.becario(g, B.AJ, aspecto, W / 2, H * 0.1 + 96, 1.5, { alfa: salvo ? 1 : 0.6 });
    UI.franja(g, salvo ? tr('El ascensor te ha subido con la caja') : tr('Sin café no hay quien trabaje: pierdes la caja'), W / 2, y0 - 34, 17, 500);
    UI.pergamino(g, 30, y0, W - 60, alto);
    lista.forEach(([a, b, color], i) => {
      const y = y0 + 52 + i * 46;
      T(g, a, 60, y, 22, C.cafe, 'left', 0);
      T(g, b, W - 60, y, 28, color || C.cafe, 'right', 0);
    });
    let y = y0 + alto + 44;
    if (r.final) { UI.titulo(g, tr('¡SERVIDOR ARREGLADO!'), W / 2, y, 36); y += 50; }
    else if (record && Math.floor(t * 3) % 2) { UI.titulo(g, tr('¡NUEVO RÉCORD!'), W / 2, y, 36); y += 50; }
    if (premio) { UI.franja(g, tr('¡Premio del modo!') + ' +' + Object.values(premio).reduce((s, n) => s + n, 0) + ' ' + tr('Paquetes').toLowerCase(), W / 2, y, 17, W - 30); y += 40; }
    if (nuevos && nuevos.length) UI.franja(g, tr('Nuevo en el catálogo: {n}', { n: nuevos.map((x) => UI.nombreBicho(B.AJ, x.id)).join(', ') }) + ' · +' + nuevos.reduce((s, x) => s + x.monedas, 0), W / 2, y, 16, W - 30);
    const b = { x: W / 2 - 150, y: H - 130, w: 300, h: 90, accion: 'mesa' };
    UI.boton(g, b, 'naranja', tr('A MI MESA'), 40);
    return [b];
  };
})(BAS);

;
// Fans of Basement · Tutorial con Lola (solo pantalla y guardado): la pelirroja de Microblizz (su dibujo de Swipe) te explica el
// juego en bocadillos de pergamino la primera vez que pasa cada cosa: al empezar la primera bajada, al ver el primer becario
// atrapado, al llegar al primer jefe, al volver a tu mesa y al abrir la primera vez cada pestaña. Mientras habla, la bajada se para;
// cada toque pasa al siguiente bocadillo. Lo ya visto se guarda en SAVE.tuto y no vuelve a salir.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const UI = B.ui, C = UI.C, T = UI.texto;
  const GUIONES = {
    bajada: [
      '¡Hola! Soy Lola. El servidor de Microblizz se ha caído y alguien tiene que bajar a arreglarlo. Sí: tú, becario.',
      'Pon el dedo en cualquier sitio y arrástralo para moverte. Tu grapadora dispara sola a lo que tengas más cerca.',
      'El café es tu oxígeno: lo tienes arriba a la izquierda. Se gasta solo y con cada golpe. Si llega a cero, te desmayas y pierdes la caja.',
      'Lo que sueltan los bots va a tu caja del despedido. Antes de quedarte sin café, pulsa ASCENSOR: tarda unos segundos, ¡aguanta!',
    ],
    becario: ['¡Un becario atrapado! Tócalo para rescatarlo: te seguirá disparando y, si subes a salvo, te dará propina.'],
    jefe: ['¡Cuidado, un jefe! La cinta de PRECAUCIÓN no te deja bajar hasta vencerlo. Esquiva lo que te lance. Si vas mal de café, siempre puedes llamar al ascensor.'],
    mesa: [
      'Esta es tu mesa. Con las monedas de la caja te formas: cada curso del tablero te hace más fuerte.',
      'Es un árbol de talentos: cada uno pide alguno de la fila de encima. En las filas de borde naranja eliges uno de dos, y si te arrepientes puedes REINICIAR.',
    ],
    equipo: ['Aquí te pones el equipo y eliges mascota. Todo sale de los paquetes: toca el de la rareza que quieras ponerte.'],
    ventaja: ['Al empezar y en cada departamento nuevo eliges una ventaja. Solo vale para esta bajada, así que piensa qué te hace falta.'],
    modos: ['Aquí tienes dos modos más, siempre desde Marketing: el DESAFÍO DEL DÍA, la misma bajada para todos, y el EVENTO DE LA SEMANA, con reglas especiales. Cada uno tiene su premio y su ranking.'],
    presion: [
      'Aquí eliges dónde bajas. Cada departamento, salvo Marketing, pide su acreditación.',
      'Sin ella puedes bajar, pero la presión te frena y el café se gasta mucho más. Cómprala con el botón naranja de su fila.',
    ],
    departamento: ['¡Ya puedes saltarte departamentos! El ascensor te deja en cualquiera cuyo jefe de antes hayas vencido. Abajo pagan más, pero pegan más fuerte.'],
    final: [
      '¡Lo has conseguido! El servidor vuelve a funcionar y Microblizz ni se ha enterado de que estuvo caído.',
      'Ahora puedes ASCENDER en tu mesa: empiezas la campaña otra vez con un cargo mejor. O bajar al Código Legacy de 2004, que no tiene fondo. Nadie sabe qué hay abajo del todo.',
    ],
    bichos: [
      'Estos son tus compañeros: los bichos que capturas con la RED pueden bajar contigo. Llevas dos, además de la mascota, y disparan solos.',
      'Toca uno para subirlo de nivel con capturas y materiales: cada nivel le abre un talento. En el TALLER le fabricas un accesorio.',
    ],
    catalogo: ['Este es el catálogo de bichos. Cada bicho nuevo que tumbas paga una vez; los raros pagan mucho. Complétalo y te llevas tres paquetes del jefe.'],
    habilidad: [
      'Abajo a la izquierda tienes tu habilidad especial: la Reunión de emergencia deja quietos a todos unos segundos.',
      'Úsala cuando te rodeen y espera a que se recargue. Al vencer jefes abrirás más, y en EQUIPO eliges cuál llevas.',
    ],
    red: [
      '¿Ves la exclamación verde? Ese bicho está débil: pulsa RED (abajo a la derecha) y lo atrapas vivo.',
      'Los capturados valen más que su botín y, si subes a salvo, van al terrario de tu despacho. Si está entero, se escapa y pierdes la red.',
    ],
    taller: [
      'Este es el taller. Al bajar, rompe taquillas, fotocopiadoras y máquinas de café: sueltan tornillos, cables y chips.',
      'Aquí los cambias por el arma o la pieza que quieras, sin azar, o subes de nivel tus armas. Ojo: si te desmayas, se pierden con la caja.',
    ],
    paquetes: ['Los paquetes dan equipo, armas o mascotas. Las probabilidades están siempre a la vista. El del jefe es mejor: lo da cada jefe la primera vez que lo vences.'],
  };
  const TU = B.tuto = { activo: null };

  // Empieza un guion si no se ha visto todavía. Devuelve true si va a hablar Lola.
  TU.lanza = function (clave, t) {
    if (TU.activo || (SAVE.tuto && SAVE.tuto[clave]) || !GUIONES[clave]) return false;
    TU.activo = { clave, i: 0, t0: t };
    return true;
  };
  TU.habla = () => !!TU.activo;

  TU.toca = function (t) {
    const a = TU.activo;
    if (!a || t - a.t0 < 0.35) return;
    a.i++; a.t0 = t;
    if (a.i < GUIONES[a.clave].length) return;
    SAVE.tuto = { ...(SAVE.tuto || {}), [a.clave]: true };
    TU.activo = null;
    basGuarda();
  };

  TU.dibuja = function (g, W, H, t) {
    const a = TU.activo;
    if (!a) return [];
    g.fillStyle = 'rgba(10,5,20,0.55)'; g.fillRect(0, 0, W, H);
    const h = 270, y = H - h - 150, x = 18, w = W - 36;
    UI.pergamino(g, x, y, w, h);
    UI.panel(g, x + 14, y - 112, 208, 160, C.rojo, '#ff9a8e', '#9a1f1a', 5);
    UI.dibuja(g, 'ev-lola', x + 118, y - 32, 2.5);
    UI.franja(g, 'LOLA', x + 290, y - 22, 22, 140);
    UI.lineas(g, tr(GUIONES[a.clave][a.i]), x + 34, y + 72, 22, w - 68, C.cafe, 'left', 0, 28);
    if (t - a.t0 > 0.5 && Math.floor(t * 2) % 2) T(g, tr('Toca para seguir'), x + w - 30, y + h - 34, 16, '#8a5a24', 'right', 0);
    return [{ x: 0, y: 0, w: W, h: H, accion: 'tuto' }];
  };
})(BAS);

;
// Fans of Basement · utilidades del panel DEV. El panel DEV de core (core/js/sistema/desarrollo.js) solo existe en la alfa y en
// localhost, nunca en la web publicada: lo que se toca aquí es solo para probar (monedas y paquetes de prueba, abrir toda la
// formación o todo el equipo, abrir departamentos, todas las armas, cambiar de cargo para ver el aspecto y empezar de cero).
'use strict';
const UTILIDADES_JUEGO = [{ titulo: 'Fans of Basement: pruebas', pinta(caja) {
  const estado = Object.assign(document.createElement('p'), { style: 'margin:4px 0;color:#ffe14a' });
  const pinta = () => { const p = SAVE.progreso; estado.textContent = 'Monedas ' + p.monedas + ' · Cursos ' + p.cursos.length + ' · Paquetes ' + p.paquetes.normal + '+' + p.paquetes.jefe + ' · Récord: planta -' + p.record; };
  const fila = () => { const d = document.createElement('div'); d.className = 'fila'; caja.append(d); return d; };
  const cambia = (f) => { const p = BAS.copiaProgreso(SAVE.progreso); f(p); SAVE.progreso = p; };
  const boton = (d, txt, f) => d.append(Object.assign(document.createElement('button'), { textContent: txt, onclick: () => { cambia(f); basGuarda(); pinta(); } }));
  caja.append(estado);
  let d = fila();
  boton(d, '+100 monedas', (p) => { p.monedas += 100; });
  boton(d, '+10000 monedas', (p) => { p.monedas += 10000; });
  boton(d, '+5 paquetes de cada', (p) => { p.paquetes.normal += 5; p.paquetes.jefe += 5; });
  d = fila();
  boton(d, 'Toda la formación', (p) => { const vistos = new Set(); p.cursos = BAS.AJ.formacion.filter((c) => !c.grupo || (!vistos.has(c.grupo) && vistos.add(c.grupo))).map((c) => c.id); });
  boton(d, 'Todo el equipo y mascotas', (p) => {
    for (const h of Object.keys(BAS.AJ.equipo)) { for (const r of BAS.AJ.rarezas) p.equipo.tiene[h + ':' + r] = true; p.equipo.puesto[h] = 'legendario'; }
    for (const m of Object.keys(BAS.AJ.mascotas)) p.mascotas[m] = BAS.AJ.nivelMascota.max;
    p.mascota = 'dron';
  });
  d = fila();
  boton(d, 'Abrir todos los departamentos', (p) => { p.vencidos = [4, 9, 14, 19, 24]; });
  boton(d, 'Servidor arreglado (final)', (p) => { p.final = true; if (!p.vencidos.includes(24)) p.vencidos.push(24); });
  boton(d, 'Todas las armas', (p) => { for (const a of Object.keys(BAS.AJ.armas)) if (BAS.AJ.armas[a].rareza) p.armas[a] = BAS.AJ.nivelArma.max; });
  boton(d, 'Cargo +1 (aspecto)', (p) => { p.rango = (p.rango + 1) % BAS.AJ.rangos.length; });
  boton(d, 'Empezar de cero', (p) => Object.assign(p, BAS.progresoNuevo()));
  pinta();
} }];

;
// Fans of Basement · Principal (composición): arranca el lienzo vertical (540 de ancho, como Swipe), carga la letra y los dibujos,
// lee el dedo (palanca donde lo pones, como en Well Diver; mientras habla Lola, cada toque pasa su bocadillo) y el teclado, mueve la bajada a 60 pasos por segundo, convierte los eventos del dominio en efectos y sonidos, y pasa entre
// pantallas: portada, tu mesa, la bajada y el resultado. Es el único archivo que conoce todas las piezas.
'use strict';
var BAS = globalThis.BAS || (globalThis.BAS = {});
(function (B) {
  const CV = document.getElementById('juego'), G = CV.getContext('2d'), PASO = 1 / 60, W = B.ui.W, FX = B.efectos, UI = B.ui, TU = B.tuto;
  const est = { modo: 'portada', e: null, t: 0, acum: 0, ultimo: 0, H: 960, botones: [], record: false, pulsoAscensor: false, resultadoT: 0,
    mesa: { pestana: 'formacion', sel: null, apertura: null, dep: false, ascenso: false, armeria: false, taller: null, retos: null, despacho: false, depModo: 'campana', bichos: 'companeros', comp: null }, nuevos: [] };
  const joy = { activo: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 }, teclas = {};
  B._est = est;   // para las pruebas automáticas y el panel DEV

  function ajusta() {
    est.H = Math.max(860, Math.min(1200, Math.round(W * innerHeight / innerWidth)));
    const dpr = Math.min(2, window.devicePixelRatio || 1), k = Math.min(innerWidth / W, innerHeight / est.H);
    CV.style.width = Math.floor(W * k) + 'px'; CV.style.height = Math.floor(est.H * k) + 'px';
    CV.width = Math.floor(W * k * dpr); CV.height = Math.floor(est.H * k * dpr);
  }

  // ---------- eventos del dominio -> efectos y sonidos ----------
  const EFECTOS = {
    disparo: () => basSuena('disparo'),
    impacto: (ev) => { if (ev.critico) { FX.numero(ev.x, ev.y - 16, Math.round(ev.dano) + '!', '#ffd23a', 20); FX.chispas(ev.x, ev.y, 10, '#ffd23a', 140); } else FX.numero(ev.x, ev.y - 10, Math.round(ev.dano), '#ffffff', 12); FX.chispas(ev.x, ev.y, 4, '#ffe14a', 70); basSuena('impacto'); },
    baja: (ev) => { FX.chispas(ev.x, ev.y, 14, ev.enemigo === 'bug' ? '#3fa34d' : '#ffffff', 110); FX.temblor = Math.max(FX.temblor, 3); basSuena('baja'); },
    divide: (ev) => { FX.numero(ev.x, ev.y - 18, 'RE: RE:', '#e5322d', 12); basSuena('divide'); },
    recoge: (ev) => { FX.numero(ev.x, ev.y - 12, '+' + ev.valor, '#ffe14a', 14); basSuena('recoge'); },
    cafe: (ev) => { FX.numero(ev.x, ev.y - 12, '+' + tr('CAFÉ'), '#ff8a2a', 14); basSuena('cafe'); },
    golpe: (ev) => { FX.numero(ev.x, ev.y - 20, '-' + ev.cuanto, '#e5322d', 16); FX.temblor = 10; vibrar(40); basSuena('golpe'); },
    frenado: () => { FX.cartel(tr('¡REUNIÓN!'), '#e5322d', 1, tr('Te ha frenado')); basSuena('frenado'); },
    cajaLlena: () => { FX.cartel(tr('¡CAJA LLENA!'), '#ffe14a', 1.4, tr('Llama al ascensor')); basSuena('cajaLlena'); },
    planta: (ev) => { if (ev.planta % 5) basSuena('planta'); },
    zona: (ev) => { FX.cartel(tr(ev.zona.nombre).toUpperCase(), ev.presion ? '#e5322d' : '#ffe14a', 2, ev.presion ? tr('¡PRESIÓN! Sin acreditación: más lento y más café') : ev.zona.crunch ? tr('CRUNCH ZONE: el café se gasta más rápido') : ''); basSuena('zona'); },
    cafeBajo: () => { FX.cartel(tr('¡QUEDA POCO CAFÉ!'), '#e5322d', 1.6, tr('Sube antes de desmayarte')); basSuena('cafeBajo'); },
    ascensorLlamado: () => { FX.cartel(tr('ASCENSOR EN CAMINO'), '#5fe05f', 1.4, tr('Aguanta unos segundos')); basSuena('ascensorLlamado'); },
    jefe: () => { FX.temblor = 14; vibrar(80); basSuena('jefe'); },   // la entrada de película la pinta sensacion.js; Lola explica después
    jefeSecreto: (ev) => { FX.cartel(tr('¡JEFE SECRETO!'), '#ffd23a', 2.4, tr('Premio enorme en la caja')); FX.confeti(ev.x, ev.y); FX.confeti(ev.x, ev.y - 40); basSuena('jefeVencido'); },
    fase: (ev) => { FX.cartel(tr('¡FASE {n}!', { n: ev.fase }), '#e5322d', 1.2, tr('Se ha enfadado')); FX.chispas(ev.x, ev.y, 30, '#e5322d', 220); FX.temblor = 12; vibrar(60); basSuena('jefe'); },
    jefeVencido: (ev) => { FX.confeti(ev.x, ev.y); FX.chispas(ev.x, ev.y, 40, '#ffe14a', 200); FX.temblor = 20; FX.cartel(tr('¡JEFE VENCIDO!'), '#5fe05f', 2, tr('Recoge el paquete')); vibrar(120); basSuena('jefeVencido'); },
    ataqueJefe: () => basSuena('ataqueJefe'),
    bloqueado: (ev) => { FX.numero(ev.x, ev.y - 30, tr('¡ESCUDO!'), '#3b8de0', 12); basSuena('no'); },
    rescate: (ev) => { FX.confeti(ev.x, ev.y); FX.cartel(tr('¡BECARIO RESCATADO!'), '#5fe05f', 1.4, ev.ayuda ? tr('Ahora dispara contigo') : tr('Te dará propina')); basSuena('rescate'); },
    paquete: (ev) => { FX.numero(ev.x, ev.y - 14, '+' + tr('PAQUETE'), '#ffe14a', 16); FX.confeti(ev.x, ev.y); basSuena('compra'); },
    dronCafe: (ev) => FX.numero(ev.x, ev.y - 14, tr('¡PIZZA Y CAFÉ!'), '#ff8a2a', 12),
    eleccion: () => { TU.lanza('ventaja', est.t); basSuena('zona'); },
    ventaja: () => basSuena('compra'),
    reabierto: (ev) => FX.numero(ev.x, ev.y - 20, tr('¡REABIERTO!'), '#e8413a', 14),
    duplicado: (ev) => FX.numero(ev.x, ev.y - 20, tr('¡DUPLICADO!'), '#e8413a', 14),
    explosion: (ev) => { FX.chispas(ev.x, ev.y, 26, ev.arma === 'sello' ? '#e5322d' : '#ffffff', 160); FX.temblor = Math.max(FX.temblor, 6); if (ev.arma === 'sello') FX.numero(ev.x, ev.y - 14, tr('¡APROBADO!'), '#e5322d', 16); },
    mueble: (ev) => { FX.chispas(ev.x, ev.y, 18, '#c8d2e0', 140); FX.temblor = Math.max(FX.temblor, 4); basSuena('baja'); },
    material: (ev) => { FX.numero(ev.x, ev.y - 12, '+1', COLOR_MATERIAL[ev.material], 13); basSuena('recoge'); },
    habilidad: (ev) => { const d = B.AJ.habilidades[ev.id]; FX.cartel(tr(d.nombre).toUpperCase(), '#8ac4ff', 1.2); FX.temblor = Math.max(FX.temblor, ev.id === 'despido' ? 14 : 4); FX.chispas(ev.x, ev.y, 30, ev.id === 'despido' ? '#e5322d' : '#8ac4ff', ev.id === 'despido' ? 320 : 160); basSuena('jefe'); vibrar(60); },
    combo: (ev) => { FX.cartel(tr('¡COMBO!'), '#ffd23a', 1.6, tr(ev.nombre)); basSuena('jefeVencido'); },
    captura: (ev) => { FX.numero(ev.x, ev.y - 20, tr('¡ATRAPADO!') + ' +' + ev.valor, '#5fe05f', 18); FX.confeti(ev.x, ev.y); basSuena('rescate'); vibrar(40); },
    escapa: (ev) => { FX.numero(ev.x, ev.y - 20, tr('¡SE ESCAPA! Debilítalo antes'), '#e5322d', 14); basSuena('no'); },
    sinBlanco: () => basSuena('no'),
    cafeArma: (ev) => FX.numero(ev.x, ev.y - 12, '+' + tr('CAFÉ'), '#ff8a2a', 12),
    apagon: () => { FX.cartel(tr('¡APAGÓN!'), '#8ac4ff', 1); basSuena('cafeBajo'); },
    eventoPlanta: (ev) => { const E = EVENTO[ev.evento]; FX.cartel(tr(E[0]), E[1], 2, tr(E[2])); basSuena('zona'); },
    auditoriaAscensor: () => { FX.cartel(tr('¡AUDITORÍA!'), '#e8413a', 1.2, tr('El ascensor no para en esta planta')); basSuena('no'); },
    final: () => { FX.cartel(tr('¡SERVIDOR ARREGLADO!'), '#4fc25a', 1.6, tr('Microblizz vuelve a funcionar')); FX.cartel(tr('¡EL EDIFICIO SE DERRUMBA!'), '#e5322d', 3, tr('Aguanta hasta que llegue el ascensor')); FX.confeti(est.e.jugador.x, est.e.jugador.y); FX.confeti(est.e.jugador.x, est.e.jugador.y - 60); vibrar(300); TU.lanza('final', est.t); },
    fin: (ev) => { if (ev.como === 'ascensor') FX.confeti(est.e.jugador.x, est.e.jugador.y); else { FX.cartel(tr('¡DESMAYADO!'), '#e5322d', 1.5); vibrar(150); } },
  };
  const COLOR_MATERIAL = { tornillo: '#c8d2e0', cable: '#e5322d', chip: '#5fe05f', disco: '#ffd23a' };
  const EVENTO = {
    apagon: ['¡APAGÓN EN LA PLANTA!', '#8ac4ff', 'Solo ves lo que tienes cerca'],
    cafe: ['¡MÁQUINA DE CAFÉ!', '#ff8a2a', 'Tazas gratis en esta planta'],
    auditoria: ['¡AUDITORÍA!', '#ffd23a', 'Botín doble, pero el ascensor no para aquí'],
    paquete: ['¡PAQUETE PERDIDO!', '#ffd23a', 'Lo vigilan unas reuniones'],
  };
  // los carteles de racha (10, 25, 50 y 100 bajas seguidas)
  function racha(r) { if (!r) return; const j = est.e.jugador; FX.numero(j.x, j.y - 50, tr('¡RACHA x{n}!', { n: r.n }) + ' ' + tr(r.n >= 50 ? '¡Imparable!' : '¡Sigue así!'), r.n >= 50 ? '#ff8a2a' : '#ffd23a', 18); FX.confeti(j.x, j.y - 30); basSuena('jefeVencido'); vibrar(40); }
  function vibrar(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (err) { console.warn('Basement: sin vibración', err); } }

  // ---------- entrada ----------
  function aLogico(ev) { const r = CV.getBoundingClientRect(); return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * est.H / r.height }; }

  function abajo(ev) {
    ev.preventDefault();
    const p = aLogico(ev);
    if (TU.habla()) { TU.toca(est.t); return; }   // mientras habla Lola, cada toque pasa al siguiente bocadillo
    if (est.modo !== 'bajada') { tocarFuera(p); return; }
    if (est.e.eleccion) { const b = est.botones.find((q) => UI.dentro(p, q)); if (b) aplicaVentaja(b.id); return; }
    if (!est.e.fin && UI.dentro(p, UI.botonAscensor(W, est.H))) { est.pulsoAscensor = true; return; }
    if (!est.e.fin && est.e.habilidad && UI.dentro(p, UI.botonHabilidad(W, est.H))) { est.pulsoHabilidad = true; return; }
    if (!est.e.fin && UI.dentro(p, UI.botonRed(W, est.H))) { est.pulsoRed = true; return; }
    if (!joy.activo) Object.assign(joy, { activo: true, id: ev.pointerId, ox: p.x, oy: p.y, dx: 0, dy: 0 });
  }
  function mueve(ev) {
    if (!joy.activo || ev.pointerId !== joy.id) return;
    const p = aLogico(ev), dx = (p.x - joy.ox) / 56, dy = (p.y - joy.oy) / 56, m = Math.hypot(dx, dy);
    joy.dx = m > 1 ? dx / m : dx; joy.dy = m > 1 ? dy / m : dy;
  }
  function arriba(ev) { if (ev.pointerId === joy.id) Object.assign(joy, { activo: false, id: -1, dx: 0, dy: 0 }); }

  // Una regla del dominio que devuelve ok/error: si sale bien, se guarda el progreso nuevo; si no, suena «no».
  function aplica(r, sonido) {
    if (!r.ok) { basSuena('no'); return false; }
    SAVE.progreso = r.valor; basGuarda(); basSuena(sonido || 'compra');
    return true;
  }
  function abrirPaquete(tipo) {
    const r = B.abrirPaquete(B.AJ, SAVE.progreso, tipo, Math.random);
    if (!r.ok) { basSuena('no'); return; }
    SAVE.progreso = r.valor.progreso; basGuarda();
    est.mesa.apertura = { tipo, premio: r.valor.premio, t0: est.t, revelado: false };
    basSuena('tiembla');
  }
  function aplicaVentaja(id) { if (B.elegirVentaja(est.e, id).ok) for (const ev of est.e.eventos) if (EFECTOS[ev.tipo]) EFECTOS[ev.tipo](ev); }
  // BAJAR: siempre se pasa por «¿DÓNDE BAJAS?» (el departamento y las acreditaciones).
  function bajar() {
    const abiertos = B.departamentos(B.AJ, SAVE.progreso).filter((d) => d.abierto);
    est.mesa.dep = abiertos[abiertos.length - 1].id;   // marcado el más hondo; tocar otro lo cambia y BAJAR AQUÍ confirma
    basSuena('boton');
    if (!TU.lanza('presion', est.t) && abiertos.length > 1) TU.lanza('departamento', est.t);   // aquí también se compran las acreditaciones
  }
  const ACCIONES = {
    bajar: () => bajar(),
    departamento: (b) => { est.mesa.dep = b.id; basSuena('boton'); },
    acreditar: (b) => aplica(B.comprarAcreditacion(B.AJ, SAVE.progreso, b.id)),
    modoDep: (b) => { est.mesa.depModo = b.id; basSuena('boton'); if (b.id !== 'campana') TU.lanza('modos', est.t); },
    bajarModo: (b) => { est.mesa.dep = false; empezar(0, { tipo: b.id, clave: b.id === 'desafio' ? basClaveDia() : basClaveSemana() }); },
    verRanking: (b) => { est.mesa.dep = false; est.mesa.retos = 'ranking'; BAS_RANKING.tab = b.id; basCargaRanking(b.id); basSuena('boton'); },
    bajarAqui: () => { const r = B.inicioDe(B.AJ, SAVE.progreso, est.mesa.dep); if (r.ok) { est.mesa.dep = false; empezar(r.valor); } },
    cerrarDep: () => { est.mesa.dep = false; basSuena('boton'); },
    ascender: () => { est.mesa.ascenso = true; basSuena('boton'); },
    cerrarAscenso: () => { est.mesa.ascenso = false; basSuena('boton'); },
    confirmarAscenso: () => { if (aplica(B.ascender(B.AJ, SAVE.progreso), 'jefeVencido')) { est.mesa.ascenso = false; FX.confeti(W / 2, est.H * 0.3); BAS_RETOS.maximo('cargo', SAVE.progreso.rango); } },
    arma: (b) => { if (aplica(B.ponerArma(B.AJ, SAVE.progreso, b.id), 'boton')) est.mesa.armeria = false; },
    armeria: () => { est.mesa.armeria = true; basSuena('boton'); },
    habilidad: (b) => aplica(B.ponerHabilidad(B.AJ, SAVE.progreso, b.id), 'boton'),
    cerrarArmeria: () => { est.mesa.armeria = false; basSuena('boton'); },
    taller: (b) => { est.mesa.taller = b.receta; basSuena('boton'); },
    usarTaller: () => { if (aplica(B.usarTaller(B.AJ, SAVE.progreso, est.mesa.taller), 'jefeVencido')) { FX.confeti(W / 2, est.H * 0.4); BAS_RETOS.evento('taller', 1); } },
    retos: () => { est.mesa.retos = 'misiones'; basSuena('boton'); },
    pestanaRetos: (b) => { est.mesa.retos = b.id; basSuena('boton'); if (b.id === 'ranking') basCargaRanking(); },
    tabRanking: (b) => { BAS_RANKING.tab = b.id; basSuena('boton'); if (!BAS_RANKING.datos[b.id]) basCargaRanking(b.id); },
    reintentarRanking: () => basCargaRanking(),
    cobrarPase: (b) => { if (aplica(B.cobrarPase(B.AJ, SAVE.progreso, basClaveTemporada(), b.nivel), 'compra')) FX.confeti(W / 2, est.H * 0.3); },
    cobrarReto: (b) => { if (BAS_RETOS.cobrar(b.p, b.id)) { basSuena('compra'); FX.confeti(W / 2, est.H * 0.3); } },
    despacho: () => { est.mesa.despacho = true; basSuena('boton'); },
    cerrarDespacho: () => { est.mesa.despacho = false; basSuena('boton'); },
    cerrarRetos: () => { est.mesa.retos = null; basSuena('boton'); },
    cerrarTaller: () => { est.mesa.taller = null; basSuena('boton'); },
    subBichos: (b) => { est.mesa.bichos = b.id; basSuena('boton'); if (b.id === 'catalogo') TU.lanza('catalogo', est.t); },
    companero: (b) => { est.mesa.comp = b.id; basSuena('boton'); },
    cerrarComp: () => { est.mesa.comp = null; basSuena('boton'); },
    subirComp: (b) => { if (aplica(B.subirCompanero(B.AJ, SAVE.progreso, b.id), 'jefeVencido')) FX.confeti(W / 2, est.H * 0.35); },
    llevarComp: (b) => aplica(B.llevarCompanero(B.AJ, SAVE.progreso, b.id), 'boton'),
    accComp: (b) => aplica(B.ponerAccesorio(B.AJ, SAVE.progreso, b.id, b.acc), 'boton'),
    mesa: () => alaMesa(),
    pestana: (b) => { est.mesa.pestana = b.id; basSuena('boton'); TU.lanza(b.id, est.t); },
    curso: (b) => { est.mesa.sel = b.id; basSuena('boton'); },
    cerrar: () => { est.mesa.sel = null; },
    reiniciarFormacion: () => { if (aplica(B.reiniciarFormacion(B.AJ, SAVE.progreso))) est.mesa.sel = null; },
    comprarCurso: (b) => { if (aplica(B.comprarCurso(B.AJ, SAVE.progreso, b.id))) est.mesa.sel = null; },
    equipar: (b) => aplica(B.equipar(B.AJ, SAVE.progreso, b.hueco, b.rareza), 'boton'),
    mascota: (b) => aplica(B.ponerMascota(B.AJ, SAVE.progreso, b.id), 'boton'),
    comprarPaquete: (b) => aplica(B.comprarPaquete(B.AJ, SAVE.progreso, b.id)),
    abrirPaquete: (b) => abrirPaquete(b.id),
    cerrarApertura: () => { est.mesa.apertura = null; basSuena('boton'); },
  };
  function alaMesa() { est.modo = 'mesa'; basSuena('boton'); TU.lanza('mesa', est.t); }
  function tocarFuera(p) {
    if (est.modo === 'portada') { alaMesa(); return; }
    if (est.modo === 'resultado' && est.resultadoT < 0.8) return;
    const b = est.botones.find((q) => UI.dentro(p, q));
    if (b && ACCIONES[b.accion]) ACCIONES[b.accion](b);
  }

  function tecla(ev, baja) {
    const k = ev.key.toLowerCase();
    teclas[k] = baja;
    if (!baja) return;
    if (est.modo === 'bajada' && (k === ' ' || k === 'e')) { est.pulsoAscensor = true; ev.preventDefault(); }
    else if (est.modo === 'bajada' && k === 'q') est.pulsoHabilidad = true;
    else if (est.modo === 'bajada' && k === 'r') est.pulsoRed = true;
    else if (est.modo !== 'bajada' && (k === ' ' || k === 'enter')) teclaMenu();
  }
  function teclaMenu() {
    if (est.modo === 'portada') tocarFuera({ x: -99, y: -99 });
    else if (est.modo === 'resultado' && est.resultadoT >= 0.8) ACCIONES.mesa();
    else if (est.modo === 'mesa' && !est.mesa.sel && !est.mesa.apertura && !est.mesa.dep && !est.mesa.ascenso && !est.mesa.armeria && !est.mesa.taller && !est.mesa.comp && !est.mesa.retos && !est.mesa.despacho) bajar();
  }

  function orden() {
    const T = (a, b) => (teclas[a] || teclas[b] ? 1 : 0);
    const mx = joy.dx + T('arrowright', 'd') - T('arrowleft', 'a'), my = joy.dy + T('arrowdown', 's') - T('arrowup', 'w');
    const ascensor = est.pulsoAscensor, habilidad = est.pulsoHabilidad, red = est.pulsoRed;
    est.pulsoAscensor = false; est.pulsoHabilidad = false; est.pulsoRed = false;
    return { mx: Math.max(-1, Math.min(1, mx)), my: Math.max(-1, Math.min(1, my)), ascensor, habilidad, red };
  }

  // ---------- bajada ----------
  // modo = null (campaña) o { tipo: 'desafio' | 'evento', clave }: el desafío lleva el azar de su clave y el evento, sus reglas
  function empezar(inicio, modo) {
    const p = SAVE.progreso, ev = modo && modo.tipo === 'evento' ? B.eventoDe(B.AJ, modo.clave) : null;
    est.modoBajada = modo || null;
    est.rnd = modo && modo.tipo === 'desafio' ? B.azarDe(B.semilla(modo.clave)) : Math.random;
    est.e = B.nuevaBajada(B.AJ, B.statsEvento(B.statsDe(B.AJ, p), ev), { vencidos: p.vencidos, inicio: inicio || 0, rango: p.rango, ventajas: true });
    est.aspecto = B.aspectoDe(B.AJ, p);
    Object.assign(est, { modo: 'bajada', acum: 0, record: false, pulsoAscensor: false, pulsoHabilidad: false });
    FX.limpiar(); B.sensacion.reinicia(); B.vista.reiniciar(est.e, est.H); basSuena('boton');
    if (ev) FX.cartel(tr(ev.nombre).toUpperCase(), '#ffd23a', 2.2, tr(ev.txt));
    else if (modo) FX.cartel(tr('DESAFÍO DEL DÍA'), '#ffd23a', 2, tr('La misma bajada para todos hoy'));
    else FX.cartel(tr('¡A BAJAR!'), '#ffd23a', 1.8, tr('El servidor se ha caído: baja a arreglarlo'));
    TU.lanza('bajada', est.t);
  }

  function simular(dt) {
    const e = est.e;
    B.paso(e, dt, orden(), est.rnd);
    for (const ev of e.eventos) { if (EFECTOS[ev.tipo]) EFECTOS[ev.tipo](ev); racha(B.sensacion.alEvento(ev)); }
    if (e.becarios.some((b) => Math.abs(b.y - e.jugador.y) < 260)) TU.lanza('becario', est.t);
    if (e.fin && e.finT > 1.1 && est.modo === 'bajada') terminar(e);
  }
  function terminar(e) {
    est.record = e.resultado.planta > SAVE.progreso.record;
    est.nuevos = B.catalogoNuevos(B.AJ, SAVE.progreso, e.resultado);
    SAVE.progreso = B.sumarXp(B.AJ, B.cobrar(SAVE.progreso, e.resultado, B.AJ), basClaveTemporada(), e.resultado);   // y la XP del pase
    const md = est.modoBajada;
    if (md) {   // desafío o evento: su premio (la primera vez) y su ranking
      const r = B.premioModo(B.AJ, SAVE.progreso, md.tipo, md.clave, e.resultado);
      SAVE.progreso = r.progreso; est.premioModo = r.premio;
      basRetoBajada(md.clave, e.resultado);
    } else est.premioModo = null;
    basGuarda();
    basRetosBajada(e.resultado);
    basRankingBajada(e.resultado);
    Object.assign(est, { modo: 'resultado', resultadoT: 0 });
    Object.assign(joy, { activo: false, id: -1, dx: 0, dy: 0 });
  }

  function pintarBajada(dt) {
    const e = est.e;
    if (!TU.habla() && e.habilidad && e.t > 4) TU.lanza('habilidad', est.t);
    if (!TU.habla() && e.redes > 0 && e.enemigos.some((en) => B.captura.puede(e, en))) TU.lanza('red', est.t);   // el primer bicho débil
    if (!TU.habla() && e.jefe && !B.sensacion.enIntro()) TU.lanza('jefe', est.t);   // tras la entrada de película
    if (e.derrumbe && !e.fin) FX.temblor = Math.max(FX.temblor, 4);   // tras el primer guion, el botón especial
    est.acum = TU.habla() ? 0 : est.acum + dt * B.sensacion.velocidad(dt);   // mientras habla Lola, la bajada espera; la pausa y la cámara lenta, sensacion.js
    while (est.acum >= PASO && est.modo === 'bajada') { simular(PASO); est.acum -= PASO; }
    B.vista.camara(e, est.H, dt);
    G.save();
    if (FX.temblor > 0) G.translate((Math.random() - 0.5) * FX.temblor, (Math.random() - 0.5) * FX.temblor);
    B.vista.dibujar(G, e, W, est.H, est.aspecto);
    G.restore();
    UI.apagon(G, W, est.H, e);
    UI.marcador(G, e, W, est.H);
    B.sensacion.dibuja(G, W, est.H);
    FX.dibujarCarteles(G, UI.texto, W, est.H);
    UI.palanca(G, joy);
    if (e.eleccion) est.botones = UI.eleccion(G, W, est.H, e, est.t - (est.eleccionT || (est.eleccionT = est.t)));
    else est.eleccionT = 0;
  }

  // La mesa; al abrir un paquete, cuando se revela el premio, confeti y fanfarria (más cuanto más raro).
  function pintarMesa() {
    est.botones = UI.mesa(G, W, est.H, est.t, B.AJ, SAVE.progreso, est.mesa);
    const a = est.mesa.apertura;
    if (a && !a.revelado && est.t - a.t0 >= UI.REVELA) {
      a.revelado = true;
      const n = B.AJ.rarezas.indexOf(a.premio.rareza) + 1;
      for (let i = 0; i < n; i++) FX.confeti(W / 2, est.H * 0.42);
      basSuena(n >= 3 ? 'jefeVencido' : 'compra'); vibrar(30 * n);
    }
    FX.dibujarMundo(G, UI.texto);
  }

  function fotograma(ahora) {
    const dt = Math.min(0.05, (ahora - (est.ultimo || ahora)) / 1000);
    est.ultimo = ahora; est.t += dt; est.resultadoT += dt;
    const k = CV.width / W;
    G.setTransform(k, 0, 0, k, 0, 0);
    G.imageSmoothingEnabled = false;
    FX.paso(dt);
    if (est.modo === 'bajada') { est.botones = []; pintarBajada(dt); }
    else if (est.modo === 'resultado') est.botones = UI.resultado(G, W, est.H, est.t, est.e.resultado, est.record, est.nuevos, est.aspecto, est.premioModo);
    else if (est.modo === 'mesa') pintarMesa();
    else est.botones = UI.portada(G, W, est.H, est.t);
    if (TU.habla()) est.botones = TU.dibuja(G, W, est.H, est.t);
    basMusica(est.modo, est.e);
    requestAnimationFrame(fotograma);
  }

  async function arranca() {
    basCarga(); ajusta(); basCargaSonidos();
    try { await Promise.race([Promise.all([document.fonts.load('40px "Jersey 10"'), UI.cargaImagenes()]), new Promise((r) => setTimeout(r, 4000))]); }
    catch (err) { console.warn('Basement: sin letra o dibujos', err); }
    document.getElementById('carga').hidden = true;
    CV.addEventListener('pointerdown', abajo); CV.addEventListener('pointermove', mueve);
    addEventListener('pointerup', arriba); addEventListener('pointercancel', arriba);
    addEventListener('keydown', (ev) => tecla(ev, true)); addEventListener('keyup', (ev) => tecla(ev, false));
    addEventListener('resize', ajusta);
    requestAnimationFrame(fotograma);
  }
  B.empezar = empezar;
  arranca();
})(BAS);
