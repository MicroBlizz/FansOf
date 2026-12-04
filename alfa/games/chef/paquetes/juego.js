// Fans Of · paquete games/chef/paquetes/juego.js (construir, ADR 276): 21 archivos; la tabla de líneas va en games/chef/paquetes/juego.js.lineas.json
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
// Fans of Chef · Guardado: el oro, el día de la campaña, el récord y los ajustes de sonido, en localStorage (SAVE_KEY, de js/ajustes.js).
'use strict';

const SAVE = {
  oro: 0,          // el oro ganado en la cantina (lo gastarán las mejoras)
  dia: 1,          // la jornada que toca
  recordDia: 0,    // la jornada más lejana a la que se ha llegado
  platos: 0,       // platos servidos en total
  control: '',     // 'tocar' o 'palanca' ('' = según el aparato: tocar en el móvil, palanca/WASD en el PC)
  tutorial: 0,     // 1 cuando ya se ha hecho el tutorial del sótano
  musica: 1,       // 0 o 1
  efectos: 1,      // 0 o 1
};

function cargaGuarda() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    for (const k in SAVE) if (k in d) SAVE[k] = d[k];
  } catch (e) { /* sin guardado: valores de fábrica */ }
}

function guarda() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
  if (typeof CUENTA !== 'undefined' && CUENTA.cambio) CUENTA.cambio();
}

;
// Fans of Chef · DATOS: los ingredientes, la comida viva del sótano (qué bicho suelta qué), las recetas de la cantina y
// qué pide la empresa cada jornada. Las cifras de vida y daño están aquí; los tiempos generales, en ajustes.js.
'use strict';

// ingredientes: nombre, color (para el icono por código si no hay imagen) y qué bicho lo suelta
const INGREDIENTES = {
  tomate:   { nombre: 'Tomate explosivo', color: '#e8342a', luz: '#ff8a7a' },
  cebolla:  { nombre: 'Cebolla monstruosa', color: '#d9962e', luz: '#f7d38a' },
  gelatina: { nombre: 'Esencia de gelatina', color: '#7be04a', luz: '#d8ff9a' },
};

// la comida viva: vida, velocidad, daño, qué suelta y cuánto. El comportamiento está en enemigos.js por su `tipo`.
const BICHOS = {
  tomate:   { nombre: 'Tomate explosivo', vida: 2, vel: 54, dano: 1, suelta: 'tomate', cuantos: [1, 2], ancho: 30, alto: 40, mecha: 0.8, radio: 40 },
  cebollon: { nombre: 'Cebollón monstruoso', vida: 4, vel: 32, dano: 1, suelta: 'cebolla', cuantos: [1, 2], ancho: 40, alto: 64, embiste: 130 },
  gelatina: { nombre: 'Gelatina de slime', vida: 3, vel: 0, dano: 1, suelta: 'gelatina', cuantos: [1, 1], ancho: 40, alto: 44, salto: 85 },
};

// las recetas de la cantina: qué lleva cada plato (ingredientes cortados), en qué fuego se hace (olla o sartén) y los puntos base
const RECETAS = {
  sopa:     { nombre: 'Sopa de gelatina', lleva: { gelatina: 1, cebolla: 1 }, fuego: 'olla', puntos: 20, color: '#7be04a' },
  relleno:  { nombre: 'Tomate relleno de becario', lleva: { tomate: 2 }, fuego: 'sarten', puntos: 20, color: '#e8342a' },
  aros:     { nombre: 'Aros de cebollón', lleva: { cebolla: 2 }, fuego: 'sarten', puntos: 20, color: '#d9962e' },
  gazpacho: { nombre: 'Gazpacho que grita', lleva: { tomate: 1, gelatina: 1 }, fuego: 'olla', puntos: 25, color: '#ff6a4a' },
};

// quién come en la cantina y qué pide: la lista de cada jornada (de la 4 en adelante se repite la última con más clientes)
const CLIENTES = ['Becario', 'Becaria', 'Becario en prácticas', 'Becario eterno', 'Programadora', 'Programador'];
const JORNADAS = [
  ['sopa', 'relleno', 'aros'],
  ['sopa', 'sopa', 'relleno', 'gazpacho'],
  ['sopa', 'gazpacho', 'relleno', 'aros', 'gazpacho'],
];
function pedidosDeJornada(dia) {
  const base = JORNADAS[Math.min(dia, JORNADAS.length) - 1].slice();
  for (let i = JORNADAS.length; i < dia && i < JORNADAS.length + 3; i++) base.push(pick(Object.keys(RECETAS)));
  return base;
}
// lo que hace falta cazar para servir todos los pedidos de la jornada
function objetivosDe(pedidos) {
  const o = {};
  for (const p of pedidos) for (const k in RECETAS[p].lleva) o[k] = (o[k] || 0) + RECETAS[p].lleva[k];
  return o;
}

;
// Fans of Chef · SPRITES: el arte de Yoshi (los PNG de img/, generados en ComfyUI y preparados con herramientas/comfyui/chef_sprites.py)
// y, para lo que aún no tiene imagen, un dibujo por código con la misma paleta. Se pinta con pintaSpr(ctx, nombre, x, y, opciones):
// x, y son los PIES del sprite (el centro abajo). También las cajas y el texto en letra de píxel.
'use strict';

const PALETA = {
  K: '#1a1226', W: '#ffffff', w: '#e4def0',
  B: '#8b5a2b', b: '#5a3a1a', T: '#c89058', u: '#3a2410', U: '#241608',   // maderas y tierra del sótano
  S: '#8c7f74', s: '#5a4f47', t: '#b5a79a',                               // piedra: base, sombra, luz
  R: '#e8342a', r: '#ff8a7a', D: '#8b1e3f',                               // rojo tomate y oscuro
  O: '#ff8a1f', o: '#c75a0a', Y: '#ffd23f', y: '#c7901a', F: '#ff5a1f', f: '#ffd166',   // naranja, oro y fuego
  G: '#7be04a', g: '#3f9a2a', H: '#d8ff9a',                               // verdes de la gelatina
  N: '#2a2a3a', n: '#4a4a5e', Q: '#6ee7ff',
};

const IMG = {};
// Solo lo que tiene archivo en img/ (lo demás —chef_arriba, chef_lado, ing_*, ico_*— se dibuja por código con DIBUJO y no se pide: un 404 por nombre).
// Cuando Yoshi entregue uno de esos, se añade aquí.
const IMG_LISTA = ['chef_abajo', 'tomate', 'cebollon', 'gelatina',
  'chef_abajo_0', 'chef_abajo_1', 'chef_abajo_2', 'chef_arriba_0', 'chef_arriba_1', 'chef_arriba_2', 'chef_lado_0', 'chef_lado_1', 'chef_lado_2', 'chef_ataque', 'chef_bloqueo',
  'tomate_1', 'tomate_2', 'cebollon_1', 'cebollon_2', 'gelatina_1', 'gelatina_2',
  'cofre', 'antorcha', 'columna', 'barril', 'huesos', 'charco', 'escombros', 'verja',
  'sala_1', 'sala_2', 'sala_3', 'sala_4', 'sala_5', 'sala_6', 'sala_7', 'cantina', 'arena'];
function cargaImagenes() {
  return Promise.all(IMG_LISTA.map(n => new Promise(res => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; res(); };
    im.onerror = () => res();   // sin imagen: se dibuja por código
    im.src = NUCLEO.ruta('img/' + n + '.png');   // con su huella o su ?v= (NUCLEO.ruta, ADR 276)
  })));
}

function caja(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function cajaMarco(ctx, x, y, w, h, fondo, borde = PALETA.K) { caja(ctx, x, y, w, h, borde); caja(ctx, x + 1, y + 1, w - 2, h - 2, fondo); }
function circulo(ctx, cx, cy, r, color) {
  ctx.fillStyle = color; cx = Math.round(cx); cy = Math.round(cy);
  for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))); ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1); }
}
function anillo(ctx, cx, cy, r, color) {
  ctx.fillStyle = color; cx = Math.round(cx); cy = Math.round(cy);
  for (let a = 0; a < 64; a++) ctx.fillRect(Math.round(cx + Math.cos(a / 64 * 6.283) * r), Math.round(cy + Math.sin(a / 64 * 6.283) * r), 1, 1);
}

// --- dibujos por código para lo que aún no ha pintado Yoshi (mismo tamaño que tendrá el sprite) ---
const DIBUJO = {
  tomate(ctx, x, y, o) {   // 20 × 24: una bola roja furiosa con hojas
    const sx = x - 10, sy = y - 24, m = o.mecha ? (Math.sin(o.t * 40) > 0 ? 1 : 0) : 0;
    circulo(ctx, x, sy + 15, 9, PALETA.K); circulo(ctx, x, sy + 15, 8, m ? PALETA.O : PALETA.R); circulo(ctx, x - 3, sy + 12, 2, PALETA.r);
    caja(ctx, x - 1, sy + 2, 2, 5, PALETA.g); caja(ctx, x - 5, sy + 5, 4, 2, PALETA.G); caja(ctx, x + 1, sy + 5, 4, 2, PALETA.G);
    caja(ctx, x - 5, sy + 12, 3, 1, PALETA.K); caja(ctx, x + 2, sy + 12, 3, 1, PALETA.K);   // cejas
    caja(ctx, x - 4, sy + 13, 2, 2, PALETA.W); caja(ctx, x + 2, sy + 13, 2, 2, PALETA.W); caja(ctx, x - 3, sy + 14, 1, 1, PALETA.K); caja(ctx, x + 3, sy + 14, 1, 1, PALETA.K);
    caja(ctx, x - 3, sy + 18, 6, 2, PALETA.D); caja(ctx, x - 2, sy + 18, 1, 1, PALETA.W); caja(ctx, x + 1, sy + 18, 1, 1, PALETA.W);
    void sx;
  },
  cebollon(ctx, x, y) {   // 28 × 34
    const sy = y - 34;
    circulo(ctx, x, sy + 20, 13, PALETA.K); circulo(ctx, x, sy + 20, 12, PALETA.y); circulo(ctx, x - 4, sy + 16, 4, PALETA.O);
    caja(ctx, x - 1, sy + 2, 2, 7, PALETA.g); caja(ctx, x - 4, sy + 1, 2, 6, PALETA.G); caja(ctx, x + 2, sy + 1, 2, 6, PALETA.G);
    caja(ctx, x - 7, sy + 16, 4, 1, PALETA.K); caja(ctx, x + 3, sy + 16, 4, 1, PALETA.K); caja(ctx, x - 6, sy + 17, 3, 3, PALETA.W); caja(ctx, x + 3, sy + 17, 3, 3, PALETA.W);
    caja(ctx, x - 5, sy + 18, 1, 1, PALETA.K); caja(ctx, x + 4, sy + 18, 1, 1, PALETA.K);
    caja(ctx, x - 5, sy + 23, 10, 4, PALETA.D); caja(ctx, x - 4, sy + 23, 2, 2, PALETA.W); caja(ctx, x + 2, sy + 23, 2, 2, PALETA.W);
    for (let i = -2; i <= 2; i++) caja(ctx, x + i * 4 - 1, sy + 31, 2, 3, PALETA.b);
  },
  gelatina(ctx, x, y, o) {   // 26 × 22
    const sy = y - 22, b = Math.sin(o.t * 6) * 1.5;
    circulo(ctx, x, sy + 13 - b, 12, PALETA.K); circulo(ctx, x, sy + 13 - b, 11, PALETA.G); circulo(ctx, x, sy + 15 - b, 5, PALETA.O); circulo(ctx, x, sy + 15 - b, 2, PALETA.f);
    circulo(ctx, x - 5, sy + 7 - b, 2, PALETA.H); caja(ctx, x - 12, sy + 20, 24, 2, PALETA.g);
  },
  chef_abajo(ctx, x, y) {   // 38 × 40, por si no carga la imagen
    const sy = y - 40;
    caja(ctx, x - 7, sy + 2, 14, 10, PALETA.W); caja(ctx, x - 5, sy + 12, 10, 8, '#f3c9a0'); caja(ctx, x - 5, sy + 12, 10, 2, PALETA.b);
    caja(ctx, x - 6, sy + 20, 12, 3, PALETA.R); caja(ctx, x - 7, sy + 23, 14, 10, PALETA.W); caja(ctx, x - 6, sy + 33, 5, 6, PALETA.N); caja(ctx, x + 1, sy + 33, 5, 6, PALETA.N);
    caja(ctx, x - 13, sy + 8, 3, 12, PALETA.t); caja(ctx, x + 9, sy + 14, 7, 7, PALETA.N);
  },
  columna(ctx, x, y) {   // 20 × 52: base, fuste y capitel de piedra
    caja(ctx, x - 10, y - 8, 20, 8, PALETA.K); caja(ctx, x - 9, y - 7, 18, 6, PALETA.S); caja(ctx, x - 9, y - 7, 18, 1, PALETA.t);
    caja(ctx, x - 7, y - 46, 14, 38, PALETA.K); caja(ctx, x - 6, y - 45, 12, 37, PALETA.S); caja(ctx, x - 6, y - 45, 3, 37, PALETA.t); caja(ctx, x + 3, y - 45, 3, 37, PALETA.s);
    caja(ctx, x - 10, y - 52, 20, 7, PALETA.K); caja(ctx, x - 9, y - 51, 18, 5, PALETA.S); caja(ctx, x - 9, y - 51, 18, 1, PALETA.t);
    for (let i = 0; i < 3; i++) caja(ctx, x - 4 + i * 4, y - 30 + i * 5, 1, 3, PALETA.s);
  },
  barril(ctx, x, y) {   // 18 × 22
    caja(ctx, x - 9, y - 21, 18, 21, PALETA.K); caja(ctx, x - 8, y - 20, 16, 19, PALETA.B); caja(ctx, x - 8, y - 20, 4, 19, PALETA.T); caja(ctx, x + 4, y - 20, 4, 19, PALETA.b);
    caja(ctx, x - 8, y - 17, 16, 2, PALETA.n); caja(ctx, x - 8, y - 6, 16, 2, PALETA.n); caja(ctx, x - 7, y - 21, 14, 1, PALETA.K);
  },
  huesos(ctx, x, y) { caja(ctx, x - 8, y - 6, 10, 2, PALETA.w); caja(ctx, x - 9, y - 7, 2, 4, PALETA.w); caja(ctx, x, y - 7, 2, 4, PALETA.w); circulo(ctx, x + 5, y - 6, 4, PALETA.K); circulo(ctx, x + 5, y - 6, 3, PALETA.w); caja(ctx, x + 4, y - 7, 1, 2, PALETA.K); caja(ctx, x + 6, y - 7, 1, 2, PALETA.K); caja(ctx, x - 3, y - 3, 6, 1, PALETA.x || '#c3bbd6'); },
  charco(ctx, x, y, o) { ctx.globalAlpha = 0.55; circulo(ctx, x, y - 6, 9, '#0d1a26'); circulo(ctx, x + 2, y - 5, 6, '#163048'); ctx.globalAlpha = 0.5 + Math.sin((o.t || 0) * 2 + x) * 0.15; caja(ctx, x - 3, y - 8, 4, 1, '#ffb866'); ctx.globalAlpha = 1; },
  escombros(ctx, x, y) { caja(ctx, x - 7, y - 4, 14, 3, PALETA.s); caja(ctx, x - 5, y - 6, 5, 3, PALETA.S); caja(ctx, x + 1, y - 7, 4, 4, PALETA.S); caja(ctx, x + 2, y - 7, 2, 1, PALETA.t); caja(ctx, x - 3, y - 6, 2, 1, PALETA.t); caja(ctx, x - 8, y - 2, 3, 1, PALETA.s); },
  verja(ctx, x, y) {   // 22 × 28: el arco de una celda con barrotes, en la cara del muro
    caja(ctx, x - 11, y - 28, 22, 28, PALETA.K); caja(ctx, x - 10, y - 27, 20, 26, '#120d0a');
    for (let i = -8; i <= 8; i += 4) caja(ctx, x + i, y - 26, 2, 25, PALETA.n); caja(ctx, x - 10, y - 18, 20, 2, PALETA.n); caja(ctx, x - 10, y - 8, 20, 2, PALETA.n);
    caja(ctx, x - 11, y - 28, 22, 1, PALETA.t);
  },
  cofre(ctx, x, y) { cajaMarco(ctx, x - 10, y - 16, 20, 16, PALETA.B); caja(ctx, x - 10, y - 10, 20, 1, PALETA.K); caja(ctx, x - 2, y - 11, 4, 4, PALETA.Y); caja(ctx, x - 8, y - 15, 16, 2, PALETA.T); },
  reja(ctx, x, y) { caja(ctx, x - 10, y - 10, 20, 20, PALETA.N); for (let i = 0; i < 4; i++) caja(ctx, x - 8, y - 8 + i * 5, 16, 2, PALETA.K); },
  antorcha(ctx, x, y, o) { caja(ctx, x - 1, y - 10, 3, 10, PALETA.b); const f = Math.sin(o.t * 14 + x) > 0; circulo(ctx, x, y - 12, 3, PALETA.F); circulo(ctx, x, y - 13 - (f ? 1 : 0), 2, PALETA.f); },
  montacargas(ctx, x, y, o) {   // la puerta de servicio del fondo: dos hojas de metal y una luz encima
    cajaMarco(ctx, x - 18, y - 36, 36, 36, PALETA.n); caja(ctx, x - 1, y - 34, 2, 32, PALETA.K);
    caja(ctx, x - 14, y - 30, 10, 2, PALETA.t); caja(ctx, x + 4, y - 30, 10, 2, PALETA.t);
    caja(ctx, x - 6, y - 40, 12, 4, PALETA.K); caja(ctx, x - 4, y - 39, 8, 2, o.listo ? PALETA.G : PALETA.Y);
  },
  ing(ctx, x, y, o) { const c = INGREDIENTES[o.que]; circulo(ctx, x, y - 5, 5, PALETA.K); circulo(ctx, x, y - 5, 4, c.color); caja(ctx, x - 2, y - 8, 2, 2, c.luz); },
  ico_corazon(ctx, x, y, o) { const c = o.vacio ? PALETA.n : PALETA.R; caja(ctx, x - 4, y - 8, 3, 3, c); caja(ctx, x + 1, y - 8, 3, 3, c); caja(ctx, x - 5, y - 6, 10, 3, c); caja(ctx, x - 3, y - 3, 6, 2, c); caja(ctx, x - 1, y - 1, 2, 1, c); if (!o.vacio) caja(ctx, x - 3, y - 7, 1, 1, PALETA.r); },
  ico_cuchillo(ctx, x, y) { caja(ctx, x - 1, y - 13, 3, 9, PALETA.t); caja(ctx, x - 1, y - 14, 2, 1, PALETA.W); caja(ctx, x - 2, y - 4, 5, 1, PALETA.y); caja(ctx, x - 1, y - 3, 3, 4, PALETA.b); },
  ico_sarten(ctx, x, y) { circulo(ctx, x - 2, y - 7, 5, PALETA.K); circulo(ctx, x - 2, y - 7, 4, PALETA.N); circulo(ctx, x - 2, y - 7, 2, PALETA.n); caja(ctx, x + 3, y - 8, 5, 2, PALETA.K); },
};

// pinta el sprite `nombre` con los pies en (x, y). o: { espejo, t, mecha, que, vacio, listo, alto }
function pintaSpr(ctx, nombre, x, y, o = {}) {
  const im = IMG[nombre];
  if (im) {
    const w = im.width, h = im.height;
    x = Math.round(x); y = Math.round(y);
    if (o.espejo) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(im, -Math.round(w / 2), y - h); ctx.restore(); }
    else ctx.drawImage(im, x - Math.round(w / 2), y - h);
    return true;
  }
  const d = DIBUJO[nombre] || (nombre.startsWith('ing_') ? DIBUJO.ing : null);
  if (d) { if (nombre.startsWith('ing_')) o = Object.assign({ que: nombre.slice(4) }, o); d(ctx, Math.round(x), Math.round(y), o); return true; }
  return false;
}
// tamaño (ancho, alto) del sprite, para las cajas de choque y el orden de pintado
function tamSpr(nombre, porDefecto) { const im = IMG[nombre]; return im ? [im.width, im.height] : porDefecto; }

function letra(ctx, txt, x, y, color = PALETA.W, alinea = 'left', tam = 8, borde = true) {
  ctx.font = tam + 'px "Press Start 2P", monospace'; ctx.textAlign = alinea; ctx.textBaseline = 'alphabetic';
  x = Math.round(x); y = Math.round(y);
  if (borde) { ctx.fillStyle = PALETA.K; ctx.fillText(txt, x + 1, y + 1); }
  ctx.fillStyle = color; ctx.fillText(txt, x, y);
}
// un texto que no cabe se encoge (queda algo borroso, pero se lee)
function letraCabe(ctx, txt, x, y, ancho, color, alinea = 'left', tam = 8) {
  ctx.font = tam + 'px "Press Start 2P", monospace';
  const w = ctx.measureText(txt).width;
  if (w <= ancho) { letra(ctx, txt, x, y, color, alinea, tam); return; }
  ctx.save(); const f = ancho / w; ctx.translate(Math.round(x), Math.round(y)); ctx.scale(f, 1); letra(ctx, txt, 0, 0, color, alinea, tam); ctx.restore();
}
// un panel de madera como los de la libreta de Daniel: tinta fuera, madera dentro, una línea de luz arriba
function marcoMadera(ctx, x, y, w, h) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  caja(ctx, x, y, w, h, PALETA.K); caja(ctx, x + 1, y + 1, w - 2, h - 2, PALETA.b); caja(ctx, x + 2, y + 2, w - 4, h - 4, 'rgba(40,24,10,0.92)');
  caja(ctx, x + 2, y + 2, w - 4, 1, PALETA.B);
}

;
// Fans of Chef · EFECTOS: chispas, números que suben, el temblor de la cámara y los avisos del centro de la pantalla.
'use strict';

const FX = { part: [], nums: [], temblor: 0, avisos: [] };

function chispas(x, y, color, n = 6, fuerza = 40) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.283), v = rand(fuerza * 0.4, fuerza);
    FX.part.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: rand(0.3, 0.6), color, tam: rand(1, 2.6) });
  }
}
function numero(x, y, txt, color = PALETA.W) { FX.nums.push({ x, y, txt, color, t: 0.8 }); }
function tiembla(f = 1) { FX.temblor = Math.max(FX.temblor, f); }
function aviso(txt, seg = 2, color = PALETA.Y) { FX.avisos.push({ txt, t: seg, color }); }

function avanzaEfectos(dt) {
  for (const p of FX.part) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.t -= dt; }
  FX.part = FX.part.filter(p => p.t > 0);
  for (const n of FX.nums) { n.y -= 18 * dt; n.t -= dt; }
  FX.nums = FX.nums.filter(n => n.t > 0);
  FX.temblor = Math.max(0, FX.temblor - dt * 3);
  for (const a of FX.avisos) a.t -= dt;
  FX.avisos = FX.avisos.filter(a => a.t > 0);
}
function pintaParticulas(ctx, cam) { for (const p of FX.part) caja(ctx, p.x - cam.x, p.y - cam.y, p.tam, p.tam, p.color); }
function pintaNumeros(ctx, cam) { for (const n of FX.nums) letra(ctx, n.txt, n.x - cam.x, n.y - cam.y, n.color, 'center', 8); }
function pintaAvisos(ctx, W, H) {
  let y = Math.round(H * 0.3);
  for (const a of FX.avisos.slice(-2)) { ctx.globalAlpha = Math.min(1, a.t * 2); letraCabe(ctx, a.txt, W / 2, y, W - 16, a.color, 'center', 8); y += 14; }
  ctx.globalAlpha = 1;
}

;
// Fans of Chef · ENTRADA: dos formas de jugar, que se cambian en la portada (SAVE.control) y valen para el sótano y la cantina.
//  · 'tocar' (por defecto en el móvil): tocas donde quieres ir y el cocinero va solo; tocar un bicho es ir a por él (ataca solo al tenerlo a
//    mano), tocar el montacargas es subir y, en la cantina, tocar una estación es ir y usarla. Un botón SARTÉN (mantener) para bloquear.
//  · 'palanca' (por defecto en el PC): WASD / flechas o la palanca fija visible abajo a la izquierda, y dos botones grandes abajo a la derecha:
//    ATACAR (o COGER en la cantina; J, espacio) y BLOQUEAR (o CORTAR; K, shift). El ataque apunta solo al bicho más cercano.
// El teclado funciona siempre. Resume todo en ENTRADA.dir, ENTRADA.ataquePulsa (un fotograma), ENTRADA.bloqueo y ENTRADA.destino.
// Con una ventana abierta (portada, mañana, cierre) los toques van a ENTRADA.toques para la pantalla.
'use strict';

const ENTRADA = {
  dir: { x: 0, y: 0 }, ataquePulsa: 0, bloqueo: 0, escPulsa: 0,
  teclas: {}, toques: [], tactil: false,
  palanca: { activa: false, id: -1, x0: 0, y0: 0, x: 0, y: 0 },
  dedoBoton: {},                                                   // id del dedo → 'ataque' | 'bloqueo'
  destino: null,                                                   // modo tocar: { x, y } del mundo (o null)
  toqueMundo: null,                                                // modo tocar: el último toque en el mundo, para que el juego decida qué es
  ventana: () => false,                                            // ¿hay una ventana abierta? (lo pone pantalla-2.js)
  botones: { ataque: null, bloqueo: null },                        // las cajas de los botones en pantalla (las pone pintaMandos)
};
const TECLAS = { KeyW: 'arriba', ArrowUp: 'arriba', KeyS: 'abajo', ArrowDown: 'abajo', KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der',
  KeyJ: 'ataque', Space: 'ataque', Enter: 'ataque', KeyK: 'bloqueo', ShiftLeft: 'bloqueo', ShiftRight: 'bloqueo' };
const esMovil = () => (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
const modoControl = () => SAVE.control || (esMovil() ? 'tocar' : 'palanca');

function entradaTecla(ev, abajo) {
  if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
  if (abajo && !ev.repeat && ev.code === 'Escape') { ENTRADA.escPulsa = 1; ev.preventDefault(); return; }
  const k = TECLAS[ev.code]; if (!k) return;
  if (abajo && !ev.repeat && k === 'ataque') { ENTRADA.ataquePulsa = 1; if (ENTRADA.ventana()) ENTRADA.toques.push({ tecla: 'accion' }); }
  if (abajo && !ev.repeat && ENTRADA.ventana() && k !== 'ataque') ENTRADA.toques.push({ tecla: k });
  if (abajo && (k === 'arriba' || k === 'abajo' || k === 'izq' || k === 'der')) ENTRADA.destino = null;   // el teclado manda sobre el toque
  ENTRADA.teclas[k] = abajo ? 1 : 0;
  ev.preventDefault();
}
// cada fotograma: junta teclado y palanca
function resumeEntrada() {
  const t = ENTRADA.teclas, p = ENTRADA.palanca;
  let x = (t.der ? 1 : 0) - (t.izq ? 1 : 0), y = (t.abajo ? 1 : 0) - (t.arriba ? 1 : 0);
  if (p.activa) {
    const dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy);
    if (d > 3) { const f = Math.min(1, d / 22); x = dx / d * f; y = dy / d * f; }
  }
  const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
  ENTRADA.dir.x = x; ENTRADA.dir.y = y;
  ENTRADA.bloqueo = t.bloqueo || Object.values(ENTRADA.dedoBoton).includes('bloqueo') ? 1 : 0;
}
function finEntrada() { ENTRADA.ataquePulsa = 0; ENTRADA.escPulsa = 0; ENTRADA.toqueMundo = null; }

const dentroDe = (q, b) => b && q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
function dedoBaja(id, x, y, W, H) {
  if (ENTRADA.ventana()) { ENTRADA.toques.push({ x, y }); return; }
  ENTRADA.tactil = esMovil();
  const B = ENTRADA.botones;
  if (dentroDe({ x, y }, B.ataque)) { ENTRADA.ataquePulsa = 1; ENTRADA.dedoBoton[id] = 'ataque'; return; }
  if (dentroDe({ x, y }, B.bloqueo)) { ENTRADA.dedoBoton[id] = 'bloqueo'; return; }
  if (modoControl() === 'tocar') { ENTRADA.toqueMundo = { x: x + CAM.x, y: y + CAM.y }; return; }
  // palanca fija: se agarra en la mitad izquierda (si se toca fuera de la base, la base salta bajo el dedo)
  const p = ENTRADA.palanca;
  if (!p.activa && x < W * 0.55) { const b = basePalanca(W, H); p.activa = true; p.id = id; const lejos = Math.hypot(x - b.x, y - b.y) > 34; p.x0 = lejos ? x : b.x; p.y0 = lejos ? y : b.y; p.x = x; p.y = y; }
}
function dedoMueve(id, x, y) { const p = ENTRADA.palanca; if (p.activa && p.id === id) { p.x = x; p.y = y; } }
function dedoSube(id) { const p = ENTRADA.palanca; if (p.activa && p.id === id) p.activa = false; delete ENTRADA.dedoBoton[id]; }
function sueltaTodo() { ENTRADA.teclas = {}; ENTRADA.palanca.activa = false; ENTRADA.dedoBoton = {}; ENTRADA.destino = null; }

function entradaArranca(cv, aPixel) {
  window.addEventListener('keydown', e => entradaTecla(e, true));
  window.addEventListener('keyup', e => entradaTecla(e, false));
  window.addEventListener('blur', sueltaTodo);
  cv.addEventListener('pointerdown', e => { audioInit(); cv.setPointerCapture(e.pointerId); const [x, y, W, H] = aPixel(e); dedoBaja(e.pointerId, x, y, W, H); e.preventDefault(); });
  cv.addEventListener('pointermove', e => { const [x, y] = aPixel(e); dedoMueve(e.pointerId, x, y); });
  cv.addEventListener('pointerup', e => dedoSube(e.pointerId));
  cv.addEventListener('pointercancel', e => dedoSube(e.pointerId));
  cv.addEventListener('contextmenu', e => e.preventDefault());
}

// --- los mandos en pantalla ---
const basePalanca = (W, H) => ({ x: 46, y: H - 64 });
function botonRedondo(ctx, cx, cy, r, color, icono, txt, pulsado) {
  ctx.globalAlpha = 0.85;
  circulo(ctx, cx, cy + 2, r + 1, PALETA.K); circulo(ctx, cx, cy, r + 1, PALETA.K); circulo(ctx, cx, cy, r, pulsado ? PALETA.Y : color); circulo(ctx, cx - r * 0.3, cy - r * 0.35, Math.round(r * 0.25), 'rgba(255,255,255,0.25)');
  ctx.globalAlpha = 1;
  if (icono) pintaSpr(ctx, icono, cx, cy + 8);
  letraCabe(ctx, txt, cx, cy + r + 10, r * 2 + 16, PALETA.W, 'center', 7);
}
function pintaMandos(ctx, W, H) {
  const B = ENTRADA.botones, cantina = JORNADA.fase === 'servicio', modo = modoControl();
  B.ataque = B.bloqueo = null;
  if (!ENTRADA.tactil) return;   // en el PC, con teclado, no hacen falta
  const pulsadoA = Object.values(ENTRADA.dedoBoton).includes('ataque'), pulsadoB = ENTRADA.bloqueo;
  if (modo === 'palanca') {
    const b = basePalanca(W, H), p = ENTRADA.palanca, ox = p.activa ? p.x0 : b.x, oy = p.activa ? p.y0 : b.y;
    ctx.globalAlpha = 0.35; circulo(ctx, ox, oy, 26, PALETA.K); ctx.globalAlpha = 0.55; anillo(ctx, ox, oy, 26, PALETA.W); ctx.globalAlpha = 1;
    const dx = p.activa ? p.x - p.x0 : 0, dy = p.activa ? p.y - p.y0 : 0, d = Math.hypot(dx, dy), f = Math.min(1, d / 22);
    const kx = ox + (d ? dx / d * 22 * f : 0), ky = oy + (d ? dy / d * 22 * f : 0);
    circulo(ctx, kx, ky, 12, PALETA.K); circulo(ctx, kx, ky, 11, PALETA.w); circulo(ctx, kx - 3, ky - 3, 3, PALETA.W);
    const r = 20;
    B.ataque = { x: W - 28 - r - 8, y: H - 56 - r - 8, w: r * 2 + 16, h: r * 2 + 16 };
    B.bloqueo = { x: W - 80 - r - 8, y: H - 34 - r - 8, w: r * 2 + 16, h: r * 2 + 16 };
    botonRedondo(ctx, W - 28, H - 56, r, PALETA.R, cantina ? null : 'ico_cuchillo', cantina ? tr('COGER') : tr('ATACAR'), pulsadoA);
    botonRedondo(ctx, W - 80, H - 34, r - 2, PALETA.B, cantina ? 'ico_cuchillo' : 'ico_sarten', cantina ? tr('CORTAR') : tr('BLOQUEAR'), pulsadoB);
  } else {
    // modo tocar: solo el botón de la sartén (en el sótano); el destino se marca en el suelo
    if (!cantina) { const r = 18; B.bloqueo = { x: W - 30 - r - 8, y: H - 52 - r - 8, w: r * 2 + 16, h: r * 2 + 16 }; botonRedondo(ctx, W - 30, H - 52, r, PALETA.B, 'ico_sarten', tr('SARTÉN'), pulsadoB); }
    if (ENTRADA.destino) { const x = ENTRADA.destino.x - CAM.x, y = ENTRADA.destino.y - CAM.y, a = 0.5 + Math.sin(PAN.t * 10) * 0.3; ctx.globalAlpha = a; anillo(ctx, x, y, 6, PALETA.Y); anillo(ctx, x, y, 3, PALETA.Y); ctx.globalAlpha = 1; }
  }
}

;
// Fans of Chef · SALAS: cada sala del sótano es una ESCENA ENTERA pintada por Yoshi (img/sala_N.png, la referencia gris que eligió
// Daniel y sus variantes), a media escala (688 × 376). Por dónde se anda lo dice un polígono (`suelo`, en píxeles de la imagen) menos los
// `bloqueos` (cajas); `salidas` son los tramos del borde izquierdo y derecho por los que se pasa a la sala de al lado; `antorchas` dan luz.
// Las coordenadas se sacan a mano mirando la imagen con una rejilla; en el juego, con el modo dev y J+K a la vez se ve el suelo pisable.
'use strict';

const SALAS = [
  { img: 'sala_1', w: 688, h: 376,
    suelo: [[0, 235], [180, 142], [505, 142], [688, 255], [688, 376], [390, 376], [390, 335], [300, 335], [300, 376], [0, 376]],
    bloqueos: [[500, 105, 655, 200]],                       // los cofres del rincón
    salidas: { izq: [238, 376], der: [256, 376] },
    antorchas: [[80, 128], [235, 72], [555, 88]],
    arco: [330, 142],                                       // el arco del fondo: ahí va el montacargas en la primera sala
    cofre: [585, 218] },
];
// las variantes que pintó Yoshi a partir de la primera (mismas paredes, otro mobiliario): comparten el polígono del suelo
const SUELO_BASE = SALAS[0].suelo;
[ ['sala_2', [], [585, 218]],                                   // la misma sala sin cofres
  ['sala_3', [], [585, 218]],                                   // charcos y escombros
  ['sala_4', [[500, 105, 655, 200]], [585, 218]],               // los cofres del rincón
  ['sala_5', [[440, 105, 655, 215]], [560, 232]],               // barriles y cajas en el rincón
  ['sala_6', [[80, 170, 120, 220], [320, 250, 360, 300]], [585, 218]],   // columnas rotas y huesos
  ['sala_7', [], [585, 218]],                                   // las celdas del fondo
].forEach(([img, bloqueos, cofre]) => SALAS.push({ img, w: 688, h: 376, suelo: SUELO_BASE, bloqueos, salidas: { izq: [238, 376], der: [256, 376] }, antorchas: [[80, 128], [235, 72], [555, 88]], arco: [330, 142], cofre }));

// ¿se puede pisar el punto (x, y) de la sala `s`? Dentro del polígono del suelo y fuera de los bloqueos.
function pisableEn(s, x, y) {
  if (x < 0 || y < 0 || x > s.w || y > s.h) return false;
  for (const b of s.bloqueos) if (x >= b[0] && y >= b[1] && x <= b[2] && y <= b[3]) return false;
  const p = s.suelo; let dentro = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}
// un punto al azar del suelo de la sala (para colocar bichos), lejos de `lejosDe` si se da
function puntoSuelo(s, rng, lejosDe, dist = 120) {
  for (let i = 0; i < 200; i++) {
    const x = rng() * s.w, y = rng() * s.h;
    if (!pisableEn(s, x, y) || !pisableEn(s, x - 14, y) || !pisableEn(s, x + 14, y) || !pisableEn(s, x, y - 8)) continue;
    if (lejosDe && Math.hypot(x - lejosDe.x, y - lejosDe.y) < dist) continue;
    return { x, y };
  }
  return { x: s.w / 2, y: s.h * 0.8 };
}

;
// Fans of Chef · MAPA: el sótano de la jornada es una fila de salas (escenas de salas.js, elegidas en otro orden cada día) unidas por los
// bordes: salir por la derecha es entrar en la siguiente por la izquierda. La primera sala tiene el montacargas (entrada y salida) y la
// última, el cofre. Cada sala guarda sus bichos y su botín; al cambiar de sala se cambian las listas (ENEMIGOS y BOTIN) por las suyas.
'use strict';

const MAPA = { salas: [], i: 0, sala: null, montacargas: null, cofre: null, antorchas: [] };

// construye el sótano: `n` salas (con las escenas que haya, repetidas si hacen falta) y dónde aparece el cocinero
function construyeMapa(n, rng) {
  const orden = [...SALAS.keys()].sort(() => rng() - 0.5);
  MAPA.salas = [];
  for (let i = 0; i < n; i++) {
    const def = SALAS[i === 0 ? 0 : orden[i % orden.length]];
    MAPA.salas.push({ i, def, enemigos: [], botin: [], visitada: i === 0, cofreAbierto: false });
  }
  MAPA.i = -1;
  entraSala(0);
  const a = MAPA.salas[0].def.arco;
  return { x: a[0], y: a[1] + 36 };
}
// cambiar de sala: se guardan las listas de la que se deja y se cargan las de la nueva
function entraSala(i) {
  if (MAPA.i >= 0) { const v = MAPA.salas[MAPA.i]; v.enemigos = ENEMIGOS.slice(); v.botin = BOTIN.slice(); if (MAPA.cofre) v.cofreAbierto = MAPA.cofre.abierto; }
  MAPA.i = i; const s = MAPA.salas[i]; MAPA.sala = s.def;
  ENEMIGOS.length = 0; ENEMIGOS.push(...s.enemigos); BOTIN.length = 0; BOTIN.push(...s.botin);
  const d = s.def;
  MAPA.antorchas = d.antorchas.map(([x, y]) => ({ x, y }));
  MAPA.montacargas = i === 0 ? { x: d.arco[0], y: d.arco[1] } : null;
  MAPA.cofre = i === MAPA.salas.length - 1 ? { x: d.cofre[0], y: d.cofre[1], abierto: s.cofreAbierto } : null;
  FX.part.length = 0; FX.nums.length = 0;
}
const salaActual = () => MAPA.salas[MAPA.i];
const pisable = (x, y) => pisableEn(MAPA.sala, x, y);
// ¿la caja de los pies (px, py, w, h) se sale del suelo? Se miran sus cuatro esquinas y el centro
function chocaCaja(px, py, w, h) {
  return !(pisable(px, py) && pisable(px + w, py) && pisable(px, py + h) && pisable(px + w, py + h) && pisable(px + w / 2, py + h / 2));
}
// el cocinero toca un borde con salida: pasa a la sala de al lado (si la hay)
function compruebaSalidas() {
  const d = MAPA.sala, s = d.salidas, i = MAPA.i;
  if (J.x >= d.w - 22 && s.der && J.y >= s.der[0] && J.y <= s.der[1] && i < MAPA.salas.length - 1) {
    entraSala(i + 1); const e = MAPA.sala.salidas.izq; J.x = 30; J.y = clamp(J.y, e[0] + 6, e[1] - 6); llegaASala();
  } else if (J.x <= 12 && s.izq && J.y >= s.izq[0] && J.y <= s.izq[1] && i > 0) {
    entraSala(i - 1); const e = MAPA.sala.salidas.der; J.x = MAPA.sala.w - 30; J.y = clamp(J.y, e[0] + 6, e[1] - 6); llegaASala();
  }
}
function llegaASala() {
  const s = salaActual(); CAM.x = J.x - PAN.W / 2; CAM.y = J.y - PAN.H / 2; SONIDO.puerta(); ENTRADA.destino = null; J.presa = null; GUIA.evento('sala');
  if (!s.visitada) { s.visitada = true; for (const e of ENEMIGOS) e.despierto = true; if (ENEMIGOS.length) aviso(tr('¡Comida viva!'), 1.2, PALETA.O); }
}

;
// Fans of Chef · ESCENARIO: pintar la sala (la escena entera de Yoshi, img/sala_N.png), lo que va encima con altura (montacargas, cofre,
// y en el futuro barriles y columnas sueltos) y la luz cálida de las antorchas. Si la imagen de la sala no carga, un suelo de piedra por
// código para que se pueda jugar igual.
'use strict';

function pintaSala(ctx, cam) {
  const d = MAPA.sala, im = IMG[d.img];
  ctx.fillStyle = '#0a0806'; ctx.fillRect(0, 0, cam.w, cam.h);
  if (im) ctx.drawImage(im, -cam.x, -cam.y);
  else {   // sin escena: el polígono del suelo en gris piedra y el resto en oscuro
    ctx.fillStyle = '#3b3430'; ctx.fillRect(-cam.x, -cam.y, d.w, d.h);
    ctx.beginPath(); d.suelo.forEach(([x, y], i) => i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y)); ctx.closePath(); ctx.fillStyle = '#8c7f74'; ctx.fill();
  }
  if (NUCLEO.desarrollo && ENTRADA.teclas.bloqueo && ENTRADA.teclas.ataque) {   // DEV: con J+K a la vez se ve el suelo pisable
    ctx.globalAlpha = 0.35; ctx.beginPath(); d.suelo.forEach(([x, y], i) => i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y)); ctx.closePath(); ctx.fillStyle = PALETA.G; ctx.fill();
    for (const b of d.bloqueos) caja(ctx, b[0] - cam.x, b[1] - cam.y, b[2] - b[0], b[3] - b[1], PALETA.R); ctx.globalAlpha = 1;
  }
}
// lo de la sala que tiene altura (montacargas, cofre): va a la lista que se ordena por los pies
function cosasConAltura(cam) {
  const lista = [], m = MAPA.montacargas, co = MAPA.cofre;
  if (m) lista.push({ y: m.y, pinta: g => pintaSpr(g, 'montacargas', m.x - cam.x, m.y - cam.y, { listo: JORNADA.objetivosHechos() }) });
  if (co && !co.abierto) lista.push({ y: co.y, pinta: g => pintaSpr(g, 'cofre', co.x - cam.x, co.y - cam.y) });
  return lista;
}
// la luz de las antorchas: oscuridad suave con halos cálidos (y uno alrededor del cocinero)
function pintaLuz(ctx, cam, W, H) {
  ctx.fillStyle = 'rgba(8,4,12,0.22)'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  for (const a of MAPA.antorchas) { const x = a.x - cam.x, y = a.y - cam.y; if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue; halo(ctx, x, y, 30 + Math.round(Math.sin(PAN.t * 9 + a.x)) * 2, 0.3); }
  halo(ctx, J.x - cam.x, J.y - cam.y - 14, 40, 0.16);
  ctx.globalCompositeOperation = 'source-over';
}
function halo(ctx, x, y, r, fuerza) { for (let k = 0; k < 4; k++) circulo(ctx, x, y, Math.round(r * (1 - k * 0.22)), 'rgba(150,90,20,' + (fuerza * 0.45).toFixed(2) + ')'); }
// un trozo de la primera sala como fondo (portada y cantina): la pared del fondo con sus antorchas
function pintaFondoSala(ctx, W, H, dy = 0) {
  const im = IMG.cantina || IMG.sala_1;
  if (!im) { caja(ctx, 0, 0, W, H, '#3b3430'); return; }
  const x0 = Math.max(0, Math.round((im.width - W) / 2));
  for (let y = 0; y < H; y += im.height) ctx.drawImage(im, x0, 0, Math.min(W, im.width), im.height, 0, y + dy, Math.min(W, im.width), im.height);
}

;
// Fans of Chef · JUGADOR: el cocinero. Anda con el teclado, la palanca o hacia el punto tocado (ENTRADA.destino, deslizándose por los
// muros), ataca con el cuchillo apuntando solo al bicho más cercano (en modo tocar, ataca solo cuando lo tiene a mano), levanta la sartén
// (anda despacio; lo que llega de frente rebota y aturde) y recoge lo que hay por el suelo. Animación: los fotogramas de Yoshi
// (chef_<dir>_0/1/2, chef_ataque, chef_bloqueo) con estiramiento al andar y al golpear; si falta alguno, el más parecido que haya.
'use strict';

const J = {};   // el jugador (se rellena en jugadorNuevo)
const J_ANCHO = 16, J_ALTO = 10;   // la caja de los pies, para chocar
const ALCANCE_AUTO = 46;           // modo tocar: a esta distancia del bicho, ataca solo

function jugadorNuevo(x, y) {
  Object.assign(J, { x, y, dir: 'abajo', mx: 0, my: 1, ax: 0, ay: 1, vida: CIFRAS.vida, invul: 0, cuchilloT: 0, golpe: null, paso: 0, andando: false,
    bloqueando: false, herido: 0, mano: null, atacaT: 0, presa: null, atasco: 0, anduvo: 0 });
  ENTRADA.destino = null;
}
const vivo = () => J.vida > 0;
// mirar hacia un vector (cambia el dibujo: abajo, arriba o de lado)
function mira(dx, dy) {
  if (Math.abs(dx) > Math.abs(dy)) { J.dir = dx > 0 ? 'der' : 'izq'; J.mx = Math.sign(dx); J.my = 0; }
  else if (dy) { J.dir = dy > 0 ? 'abajo' : 'arriba'; J.mx = 0; J.my = Math.sign(dy); }
}
const bichoMasCerca = (max) => { let m = null, md = max; for (const e of ENEMIGOS) { if (e.muerto) continue; const d = Math.hypot(e.x - J.x, e.y - J.y); if (d < md) { md = d; m = e; } } return m; };

function avanzaJugador(dt) {
  if (!vivo()) return;
  J.invul = Math.max(0, J.invul - dt); J.cuchilloT = Math.max(0, J.cuchilloT - dt); J.herido = Math.max(0, J.herido - dt); J.atacaT = Math.max(0, J.atacaT - dt);
  if (J.golpe) { J.golpe.t -= dt; if (J.golpe.t <= 0) J.golpe = null; }
  const enCantina = JORNADA.fase === 'servicio';
  J.bloqueando = !enCantina && !!ENTRADA.bloqueo && !J.golpe;
  // modo tocar: qué se ha tocado (un bicho, el montacargas o el suelo)
  if (!enCantina && ENTRADA.toqueMundo) {
    const q = ENTRADA.toqueMundo, b = ENEMIGOS.find(e => !e.muerto && Math.abs(q.x - e.x) < e.def.ancho * 0.7 + 6 && q.y < e.y + 10 && q.y > e.y - e.def.alto - 6);
    const m = MAPA.montacargas;
    if (b) { J.presa = b; ENTRADA.destino = { x: b.x, y: b.y }; }
    else if (m && Math.abs(q.x - m.x) < 30 && q.y < m.y + 20 && q.y > m.y - 60) { J.presa = null; ENTRADA.destino = { x: m.x, y: m.y + 30, montacargas: true }; }
    else { J.presa = null; ENTRADA.destino = { x: q.x, y: q.y }; }
    J.atasco = 0;
  }
  if (J.presa && (J.presa.muerto || ENEMIGOS.indexOf(J.presa) < 0)) { J.presa = null; ENTRADA.destino = null; }
  if (J.presa) ENTRADA.destino = { x: J.presa.x, y: J.presa.y };
  // hacia dónde anda: teclado o palanca, y si no, hacia el destino
  let dx = ENTRADA.dir.x, dy = ENTRADA.dir.y;
  const D = ENTRADA.destino;
  if (!dx && !dy && D) {
    const vx = D.x - J.x, vy = D.y - J.y, d = Math.hypot(vx, vy), para = J.presa ? ALCANCE_AUTO - 10 : 4;
    if (d > para) { dx = vx / d; dy = vy / d; }
    else { if (!J.presa) { if (D.montacargas) JORNADA.pideSubir = true; ENTRADA.destino = null; } }
  }
  const vel = J.bloqueando ? CIFRAS.velocidadBloqueo : CIFRAS.velocidad;
  J.andando = Math.abs(dx) + Math.abs(dy) > 0.05;
  if (J.andando) {
    if (!J.bloqueando && J.atacaT <= 0) mira(dx, dy);
    const x0 = J.x, y0 = J.y;
    mueve(J, dx * vel * dt, dy * vel * dt, J_ANCHO, J_ALTO);
    const avance = Math.hypot(J.x - x0, J.y - y0);
    J.anduvo += avance;
    if (D && !ENTRADA.dir.x && !ENTRADA.dir.y) { if (avance < vel * dt * 0.2) { J.atasco += dt; if (J.atasco > 0.35) { if (D.montacargas) JORNADA.pideSubir = true; ENTRADA.destino = null; J.presa = null; } } else J.atasco = 0; }
    J.paso += dt * (J.bloqueando ? 5 : 10);
  }
  if (enCantina) return;
  // atacar: con el botón (apunta al más cercano) o, en modo tocar, solo al tener un bicho a mano
  const cerca = bichoMasCerca(ALCANCE_AUTO);
  const auto = modoControl() === 'tocar' && cerca && !J.bloqueando;
  if ((ENTRADA.ataquePulsa || auto) && !J.bloqueando && J.cuchilloT <= 0 && !(JORNADA.enMontacargas && ENTRADA.ataquePulsa && JORNADA.objetivosHechos())) cuchillada(cerca || bichoMasCerca(80));
  recoge(); compruebaSalidas();
  const m = MAPA.montacargas;
  JORNADA.enMontacargas = !!m && Math.abs(J.x - m.x) < 26 && J.y < m.y + 44 && J.y >= m.y - 2;
  const co = MAPA.cofre;
  if (co && !co.abierto && Math.abs(J.x - co.x) < 24 && Math.abs(J.y - co.y) < 20) abreCofre();
}
// mueve una caja (los pies de `e`) por el mapa, eje a eje, para deslizarse por los muros
function mueve(e, dx, dy, w, h) {
  const hw = w / 2;
  if (dx && !chocaCaja(e.x - hw + dx, e.y - h, w, h)) e.x += dx;
  if (dy && !chocaCaja(e.x - hw, e.y - h + dy, w, h)) e.y += dy;
}

// la cuchillada: hacia el bicho dado (si lo hay) o hacia donde mira; un arco delante que golpea a todo lo que pille
function cuchillada(objetivo) {
  J.cuchilloT = CIFRAS.cuchilloCada; J.atacaT = 0.18;
  let ax = J.mx, ay = J.my;
  if (objetivo) { const vx = objetivo.x - J.x, vy = (objetivo.y - objetivo.def.alto * 0.3) - (J.y - 16), d = Math.hypot(vx, vy) || 1; ax = vx / d; ay = vy / d; mira(ax, ay); }
  J.ax = ax; J.ay = ay;
  const a = CIFRAS.cuchilloAlcance, cx = J.x + ax * a * 0.75, cy = J.y - 16 + ay * a * 0.75;
  J.golpe = { x: cx, y: cy, r: a * 0.75, t: 0.15, ax, ay };
  SONIDO.cuchillo();
  let dio = false;
  for (const e of ENEMIGOS) {
    if (e.muerto) continue;
    const ex = e.x, ey = e.y - e.def.alto * 0.4;
    if (Math.hypot(ex - cx, ey - cy) < a * 0.75 + e.def.ancho * 0.45) { hiereEnemigo(e, 1, ax, ay); dio = true; }
  }
  if (dio) { PAN.pausa = 0.05; tiembla(0.25); }   // un instante de parón al acertar: el golpe se siente
}
function hiereJugador(n, dx, dy) {
  if (J.invul > 0 || !vivo()) return false;
  // con la sartén levantada, lo que viene de frente rebota (de lado también vale si no viene por la espalda)
  if (J.bloqueando && (dx * J.mx + dy * J.my) < 0.2) { SONIDO.sarten(); chispas(J.x + J.mx * 14, J.y - 18 + J.my * 10, PALETA.Y, 10, 60); PAN.pausa = 0.06; return 'bloqueado'; }
  J.vida -= n; J.invul = CIFRAS.invulnerableSeg; J.herido = 0.3; tiembla(0.9); SONIDO.herido(); PAN.pausa = 0.08;
  mueve(J, dx * 14, dy * 14, J_ANCHO, J_ALTO);
  if (J.vida <= 0) { if (JORNADA.fase === 'arena') caidaArena(); else JORNADA.derrota(); }
  return true;
}
function recoge() {
  for (const b of BOTIN) {
    if (b.t < 0.25) continue;   // acaba de caer: que se vea
    if (Math.hypot(b.x - J.x, b.y - (J.y - 6)) < 22) {
      b.cogido = true; JORNADA.coge(b.que); SONIDO.coge();
      numero(J.x, J.y - 66, '+1 ' + tr(INGREDIENTES[b.que].nombre), INGREDIENTES[b.que].luz);
      if (GUIA.evento) GUIA.evento('recoge');
    }
  }
  for (let i = BOTIN.length - 1; i >= 0; i--) if (BOTIN[i].cogido) BOTIN.splice(i, 1);
}
function abreCofre() {
  MAPA.cofre.abierto = true; SONIDO.cofre(); aviso(tr('¡Un cofre con provisiones!'), 1.6);
  const tipos = Object.keys(INGREDIENTES);
  for (let i = 0; i < 3; i++) sueltaBotin(MAPA.cofre.x, MAPA.cofre.y, pick(tipos));
}

// --- dibujar: el fotograma que toca, con estiramiento al andar y al golpear ---
function fotogramaChef() {
  const lado = J.dir === 'izq' || J.dir === 'der', base = lado ? 'lado' : J.dir;
  if (J.atacaT > 0 && IMG.chef_ataque) return { n: 'chef_ataque', espejo: J.mx < 0 || (J.mx === 0 && J.ax < 0) };
  if (J.bloqueando && IMG.chef_bloqueo) return { n: 'chef_bloqueo', espejo: J.mx < 0 };
  const ciclo = [1, 0, 2, 0][Math.floor(J.paso / 1.6) % 4];
  const k = J.andando ? ciclo : 0;
  for (const n of ['chef_' + base + '_' + k, 'chef_' + base + '_0', 'chef_' + base, 'chef_abajo_0', 'chef_abajo']) if (IMG[n]) return { n, espejo: lado && J.dir === 'izq' && n.startsWith('chef_lado') };
  return { n: 'chef_abajo', espejo: false };
}
function pintaJugador(ctx, cam) {
  const x = Math.round(J.x - cam.x), y = Math.round(J.y - cam.y);
  // sombra en el suelo (elipse), siempre, también al parpadear
  ctx.globalAlpha = 0.35; ctx.fillStyle = PALETA.K; ctx.beginPath(); ctx.ellipse(x, y - 1, 13, 4, 0, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
  if (J.invul > 0 && Math.floor(J.invul * 14) % 2) return;
  const f = fotogramaChef();
  const paso = J.andando ? Math.sin(J.paso / 1.6 * Math.PI) : 0;
  let sx = 1, sy = 1, rot = 0;
  if (J.andando && !IMG.chef_abajo_1) { sy = 1 - Math.abs(paso) * 0.06; sx = 1 + Math.abs(paso) * 0.04; rot = paso * 0.06; }   // sin fotogramas de paso: balanceo
  if (J.atacaT > 0) { const t = J.atacaT / 0.18; sx = 1 + t * 0.12; sy = 1 - t * 0.08; }
  const bote = J.andando ? Math.abs(paso) * 2 : Math.sin(PAN.t * 3) * 0.6;   // respirar cuando está quieto
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
  if (J.herido > 0) ctx.filter = 'brightness(2.2) saturate(0.3)';
  pintaSpr(ctx, f.n, 0, -Math.round(bote), { espejo: f.espejo });
  ctx.filter = 'none'; ctx.restore();
  if (J.mano) pintaItem(ctx, J.mano, x, y - 70 - bote, true);
  // la sartén levantada: el escudo delante, con brillo
  if (J.bloqueando && !IMG.chef_bloqueo) { const bx = x + J.mx * 20, by = y - 22 + J.my * 14; circulo(ctx, bx, by, 11, PALETA.K); circulo(ctx, bx, by, 10, PALETA.N); circulo(ctx, bx, by, 5, PALETA.n); circulo(ctx, bx - 3, by - 3, 2, PALETA.w); }
  // el tajo: un arco blanco que se abre y se apaga
  if (J.golpe) {
    const g = J.golpe, t = 1 - g.t / 0.15, a0 = Math.atan2(g.ay, g.ax);
    ctx.save(); ctx.globalAlpha = 1 - t; ctx.strokeStyle = PALETA.W; ctx.lineWidth = 4 - t * 2;
    ctx.beginPath(); ctx.arc(x, y - 16, g.r + t * 6, a0 - 1.1, a0 + 1.1); ctx.stroke();
    ctx.strokeStyle = PALETA.Y; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - 16, g.r + t * 6 - 3, a0 - 0.8, a0 + 0.8); ctx.stroke(); ctx.restore();
  }
}

;
// Fans of Chef · ENEMIGOS: la comida viva del sótano y el botín que suelta. Tres bichos: el TOMATE se acerca y, a tu lado, enciende la
// mecha y explota (si lo cortas antes, suelta el doble); el CEBOLLÓN es lento pero, cuando te tiene alineado, embiste; la GELATINA
// salta hacia ti a brincos. Los bichos de una sala despiertan al entrar en ella (mapa.js). hiereEnemigo lo llama el cuchillo del jugador.
'use strict';

const ENEMIGOS = [];
const BOTIN = [];   // lo que hay por el suelo: { x, y, que, t }

function enemigoNuevo(tipo, x, y) {
  const def = BICHOS[tipo];
  ENEMIGOS.push({ tipo, def, x, y, vida: def.vida, muerto: false, despierto: false, t: rand(0, 6), aturdido: 0, herido: 0, mecha: -1, embiste: null, salto: null, espera: rand(0.4, 1.2), vx: 0, vy: 0 });
}
function sueltaBotin(x, y, que) {
  const a = rand(0, 6.283), v = rand(20, 50);
  BOTIN.push({ x, y, que, t: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 0, vz: rand(50, 90) });
}
function hiereEnemigo(e, n, dx, dy) {
  e.vida -= n; e.herido = 0.15; e.aturdido = Math.max(e.aturdido, 0.25); e.despierto = true;
  chispas(e.x, e.y - e.def.alto / 2, INGREDIENTES[e.def.suelta].color, 6, 50); SONIDO.golpeEnemigo();
  mueve(e, dx * 8, dy * 8, e.def.ancho * 0.6, 8);
  if (e.vida <= 0) muereEnemigo(e, e.tipo === 'tomate' && e.mecha < 0 ? 2 : 1);
}
function muereEnemigo(e, veces) {
  e.muerto = true; SONIDO.muere(); chispas(e.x, e.y - e.def.alto / 2, INGREDIENTES[e.def.suelta].luz, 12, 70);
  const [a, b] = e.def.cuantos;
  for (let v = 0; v < veces; v++) { const n = a + Math.floor(Math.random() * (b - a + 1)); for (let i = 0; i < n; i++) sueltaBotin(e.x, e.y, e.def.suelta); }
  JORNADA.bajas++; if (GUIA.evento) GUIA.evento('baja');
}
function explota(e) {
  e.muerto = true; SONIDO.explota(); tiembla(1); chispas(e.x, e.y - 10, PALETA.O, 18, 110); chispas(e.x, e.y - 10, PALETA.R, 10, 70);
  if (Math.hypot(J.x - e.x, J.y - e.y) < e.def.radio) hiereJugador(e.def.dano, Math.sign(J.x - e.x) || 0, Math.sign(J.y - e.y) || 1);
  for (const o of ENEMIGOS) if (o !== e && !o.muerto && Math.hypot(o.x - e.x, o.y - e.y) < e.def.radio) hiereEnemigo(o, 1, Math.sign(o.x - e.x), Math.sign(o.y - e.y));
  sueltaBotin(e.x, e.y, 'tomate');   // explotado deja solo uno (cortarlo a tiempo da el doble)
  JORNADA.bajas++;
}
function tocaJugador(e) {
  const r = hiereJugador(e.def.dano, Math.sign(J.x - e.x) || 0, Math.sign(J.y - e.y) || 1);
  if (r === 'bloqueado') { e.aturdido = 1.1; e.embiste = null; e.salto = null; mueve(e, Math.sign(e.x - J.x) * 18, Math.sign(e.y - J.y) * 18, e.def.ancho * 0.6, 8); }
  else if (r) e.aturdido = 0.6;
}

function avanzaEnemigos(dt) {
  for (const e of ENEMIGOS) {
    if (e.muerto) continue;
    e.t += dt; e.herido = Math.max(0, e.herido - dt);
    if (e.aturdido > 0) { e.aturdido -= dt; continue; }
    if (!e.despierto) continue;
    const dx = J.x - e.x, dy = (J.y - 4) - e.y, d = Math.hypot(dx, dy) || 1;
    const toca = Math.abs(dx) < (e.def.ancho + J_ANCHO) / 2 - 2 && Math.abs(dy) < 10;
    if (e.tipo === 'tomate') {
      if (e.mecha >= 0) { e.mecha -= dt; if (e.mecha <= 0) explota(e); continue; }
      if (d < 34) { e.mecha = e.def.mecha; SONIDO.mecha(); continue; }
      mueve(e, dx / d * e.def.vel * dt, dy / d * e.def.vel * dt, e.def.ancho * 0.6, 8);
    } else if (e.tipo === 'cebollon') {
      if (e.embiste) {   // la embestida: recto hasta chocar con algo o agotarse
        const ex = e.x, ey = e.y;
        mueve(e, e.embiste.x * e.def.embiste * dt, e.embiste.y * e.def.embiste * dt, e.def.ancho * 0.6, 8);
        e.embiste.t -= dt;
        if (toca) { tocaJugador(e); e.embiste = null; }
        else if (e.embiste.t <= 0 || (Math.abs(e.x - ex) < 0.01 && Math.abs(e.y - ey) < 0.01)) { e.embiste = null; e.aturdido = 0.7; chispas(e.x, e.y - 10, PALETA.S, 5, 40); }
        continue;
      }
      e.espera -= dt;
      const alineado = (Math.abs(dx) < 14 && Math.abs(dy) < 140) || (Math.abs(dy) < 14 && Math.abs(dx) < 140);
      if (alineado && e.espera <= 0 && d > 30) { e.embiste = { x: Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0, y: Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy), t: 0.9 }; e.espera = rand(1.5, 2.5); SONIDO.embiste(); continue; }
      mueve(e, dx / d * e.def.vel * dt, dy / d * e.def.vel * dt, e.def.ancho * 0.6, 8);
      if (toca) tocaJugador(e);
    } else if (e.tipo === 'gelatina') {
      if (e.salto) {
        mueve(e, e.salto.x * e.def.salto * dt, e.salto.y * e.def.salto * dt, e.def.ancho * 0.6, 8);
        e.salto.t -= dt; e.salto.z = Math.sin((1 - e.salto.t / 0.45) * Math.PI) * 10;
        if (e.salto.t <= 0) { e.salto = null; e.espera = rand(0.6, 1.1); if (d < 28) tocaJugador(e); }
        continue;
      }
      e.espera -= dt;
      if (e.espera <= 0 && d < 190) { e.salto = { x: dx / d, y: dy / d, t: 0.45, z: 0 }; SONIDO.salta(); }
      else if (toca) tocaJugador(e);
    }
  }
  // el botín cae, bota y se queda en el suelo
  for (const b of BOTIN) {
    b.t += dt;
    if (b.t < 0.6) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 300 * dt; if (b.z < 0) { b.z = 0; b.vz *= -0.4; b.vx *= 0.5; b.vy *= 0.5; } if (!pisable(b.x, b.y)) { b.x -= b.vx * dt * 2; b.y -= b.vy * dt * 2; b.vx = -b.vx; b.vy = -b.vy; } }
    else b.z = Math.abs(Math.sin(b.t * 4)) * 2;
  }
  for (let i = ENEMIGOS.length - 1; i >= 0; i--) if (ENEMIGOS[i].muerto) ENEMIGOS.splice(i, 1);
}

// el fotograma de cada bicho según lo que hace (los de Yoshi si están: tomate_1 andando, tomate_2 a punto de estallar, cebollon_1/2 andar y
// embestir, gelatina_1/2 agacharse y saltar), con estiramiento: se aplasta antes de saltar, se estira en el aire, tiembla con la mecha
function fotogramaBicho(e) {
  const t = e.tipo, quieto = !e.despierto || e.aturdido > 0;
  let n = t, sx = 1, sy = 1;
  if (t === 'tomate') { if (e.mecha >= 0) { n = 'tomate_2'; const k = 1 + (1 - e.mecha / e.def.mecha) * 0.25; sx = k; sy = k; } else if (!quieto) n = Math.floor(e.t * 6) % 2 ? 'tomate_1' : 'tomate'; }
  else if (t === 'cebollon') { if (e.embiste) n = 'cebollon_2'; else if (!quieto) n = Math.floor(e.t * 4) % 2 ? 'cebollon_1' : 'cebollon'; }
  else if (t === 'gelatina') { if (e.salto) { n = 'gelatina_2'; sx = 0.9; sy = 1.12; } else if (e.espera < 0.25 && e.despierto) { n = 'gelatina_1'; sx = 1.15; sy = 0.85; } else { const b = Math.sin(e.t * 5) * 0.05; sx = 1 + b; sy = 1 - b; } }
  if (!IMG[n]) n = t;
  if (quieto && e.despierto) { sx *= 1; sy *= 1; }
  return { n, sx, sy };
}
function pintaEnemigo(ctx, cam, e) {
  const x = Math.round(e.x - cam.x), y = Math.round(e.y - cam.y), z = e.salto ? e.salto.z : 0;
  const sr = e.def.ancho * 0.42 * (1 - z / 40);
  ctx.globalAlpha = 0.35; ctx.fillStyle = PALETA.K; ctx.beginPath(); ctx.ellipse(x, y - 1, sr, sr * 0.32, 0, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
  const f = fotogramaBicho(e), temblor = e.mecha >= 0 ? (Math.random() - 0.5) * 3 : 0;
  ctx.save(); ctx.translate(x + temblor, y - z); ctx.scale(f.sx, f.sy);
  if (e.herido > 0) ctx.filter = 'brightness(3) saturate(0)';   // destello blanco al recibir el golpe
  pintaSpr(ctx, f.n, 0, 0, { t: e.t, mecha: e.mecha >= 0, espejo: J.x < e.x });
  ctx.filter = 'none'; ctx.restore();
  if (e.mecha >= 0 && Math.floor(e.mecha * 10) % 2) { ctx.globalAlpha = 0.25; circulo(ctx, x, y - 8, e.def.radio, PALETA.O); ctx.globalAlpha = 1; }
  if (e.aturdido > 0.3) for (let k = 0; k < 3; k++) { const a = PAN.t * 6 + k * 2.1; letra(ctx, '*', x + Math.cos(a) * 10, y - e.def.alto - 4 + Math.sin(a) * 3, PALETA.Y, 'center', 7); }
  if (!e.despierto) { if (Math.floor(PAN.t * 1.5 + e.t) % 2) letra(ctx, 'z', x + 10, y - e.def.alto - 2, PALETA.w, 'center', 7); return; }
  // la barra de vida solo si está tocado
  if (e.vida < e.def.vida) { caja(ctx, x - 12, y - e.def.alto - 6, 24, 4, PALETA.K); caja(ctx, x - 11, y - e.def.alto - 5, Math.round(22 * e.vida / e.def.vida), 2, PALETA.R); }
}
function pintaBotin(ctx, cam) {
  for (const b of BOTIN) { ctx.globalAlpha = 0.25; circulo(ctx, b.x - cam.x, b.y - cam.y, 3, PALETA.K); ctx.globalAlpha = 1; pintaSpr(ctx, 'ing_' + b.que, b.x - cam.x, b.y - cam.y - b.z); }
}

;
// Fans of Chef · JORNADA: el estado del día y sus fases. 'portada' → 'manana' (la lista de pedidos) → 'caza' (el sótano, con reloj) →
// 'subiendo' (el montacargas) → 'servicio' (la cantina, en cantina.js) → 'cierre' (el oro del día) → la jornada siguiente.
// Guarda la despensa de la jornada (lo cazado), los objetivos (lo que piden las recetas del día) y las bajas.
'use strict';

const JORNADA = {
  fase: 'portada', t: 0, dia: 1, pedidos: [], objetivos: {}, despensa: {}, bajas: 0, enMontacargas: false, subeT: 0, caida: false, oroDia: 0,
  reloj() { return Math.max(0, CIFRAS.cazaSeg - this.t); },
  objetivosHechos() { for (const k in this.objetivos) if ((this.despensa[k] || 0) < this.objetivos[k]) return false; return true; },
  coge(que) { this.despensa[que] = (this.despensa[que] || 0) + 1; },
  totalDespensa() { let n = 0; for (const k in this.despensa) n += this.despensa[k]; return n; },
};

function empiezaJornada() {
  JORNADA.dia = SAVE.dia; JORNADA.pedidos = pedidosDeJornada(JORNADA.dia); JORNADA.objetivos = objetivosDe(JORNADA.pedidos);
  JORNADA.despensa = {}; JORNADA.bajas = 0; JORNADA.caida = false; JORNADA.oroDia = 0; JORNADA.fase = 'manana'; JORNADA.t = 0;
  abreVentana('manana');
}
// bajar al sótano: se construye el mapa del día y se reparten los bichos por las salas
function bajaAlSotano() {
  ENEMIGOS.length = 0; BOTIN.length = 0; FX.part.length = 0; FX.nums.length = 0;
  const n = CIFRAS.salasPorJornada[Math.min(JORNADA.dia, CIFRAS.salasPorJornada.length) - 1];
  const rng = mulberry32((JORNADA.dia * 1000003 + (Date.now() & 0xfffff)) | 0);
  const inicio = construyeMapa(n, rng);
  jugadorNuevo(inicio.x, inicio.y);
  const tipos = Object.keys(BICHOS), extra = Math.min(3, Math.floor((JORNADA.dia - 1) / 2));
  MAPA.salas.forEach((s, i) => {
    // la primera sala también tiene algo que cazar (dos bichos lentos lejos del montacargas), para que se vea a qué se ha venido
    const cuantos = i === 0 ? 2 : 2 + Math.floor(i / 2) + extra, entrada = { x: 20, y: (s.def.salidas.izq[0] + s.def.salidas.izq[1]) / 2 };
    for (let k = 0; k < cuantos; k++) {
      // el primer día, solo tomates y gelatinas en la primera sala con bichos; el cebollón llega después
      const tipo = i < 2 && JORNADA.dia === 1 ? (k % 2 ? 'tomate' : 'gelatina') : tipos[Math.floor(rng() * tipos.length)];
      const p = puntoSuelo(s.def, rng, i === 0 ? { x: s.def.arco[0], y: s.def.arco[1] + 30 } : entrada, i === 0 ? 170 : 120);
      const def = BICHOS[tipo];
      s.enemigos.push({ tipo, def, x: p.x, y: p.y, vida: def.vida, muerto: false, despierto: false, t: rng() * 6, aturdido: 0, herido: 0, mecha: -1, embiste: null, salto: null, espera: 0.4 + rng(), vx: 0, vy: 0 });
    }
  });
  ENEMIGOS.length = 0; ENEMIGOS.push(...MAPA.salas[0].enemigos);   // los de la primera sala ya están a la vista
  JORNADA.fase = 'caza'; JORNADA.t = 0; JORNADA.salioDelMontacargas = false; JORNADA.pideSubir = false; cierraVentanas(); GUIA.empiezaCaza();
  CAM.x = J.x - PAN.W / 2; CAM.y = J.y - PAN.H / 2;
  aviso(tr('Caza antes de que abra la cantina'), 2.2);
}
function avanzaJornada(dt) {
  if (JORNADA.fase === 'caza') {
    JORNADA.t += dt;
    const r = JORNADA.reloj();
    if (MAPA.i === 0 && !salaActual().despierta && JORNADA.t > 1.5) { salaActual().despierta = true; for (const e of ENEMIGOS) e.despierto = true; }
    if (r <= 0) { aviso(tr('¡Abre la cantina! El montacargas te sube'), 2); subeMontacargas(); return; }
    if (r <= 10.5 && r + dt > 10.5) { aviso(tr('¡10 segundos!'), 1.5, PALETA.R); SONIDO.aviso(); }
    if (!JORNADA.enMontacargas) JORNADA.salioDelMontacargas = true;   // hay que apartarse una vez: si no, el toque de «Bajar» te subiría de vuelta
    if (JORNADA.enMontacargas && JORNADA.salioDelMontacargas && (ENTRADA.ataquePulsa || JORNADA.pideSubir)) subeMontacargas();
    JORNADA.pideSubir = false;
  } else if (JORNADA.fase === 'subiendo') {
    JORNADA.subeT += dt;
    if (JORNADA.subeT >= 1.2) empiezaServicio();
  }
}
function subeMontacargas() { if (JORNADA.fase !== 'caza') return; GUIA.evento('sube'); JORNADA.fase = 'subiendo'; JORNADA.subeT = 0; SONIDO.montacargas(); sueltaTodo(); }
// caer en el sótano: el montacargas te sube igual, pero se pierde la mitad de lo cazado
JORNADA.derrota = function () {
  if (JORNADA.fase !== 'caza') return;
  JORNADA.caida = true; SONIDO.pierde(); tiembla(1.5);
  for (const k in JORNADA.despensa) JORNADA.despensa[k] = Math.floor(JORNADA.despensa[k] * (1 - CIFRAS.perdidaDerrota));
  aviso(tr('Te han cocinado... pierdes la mitad de la cesta'), 2.5, PALETA.R);
  JORNADA.fase = 'subiendo'; JORNADA.subeT = -1.2; sueltaTodo();
};
function cierraJornada() {
  JORNADA.fase = 'cierre'; SAVE.oro += JORNADA.oroDia; SAVE.dia++; SAVE.recordDia = Math.max(SAVE.recordDia, JORNADA.dia); guarda();
  abreVentana('cierre');
}

;
// Fans of Chef · LA ESCENA DE LA CANTINA: la oficina-comedor de Microblizz pintada por Yoshi (img/cantina.png, 642 × 350, la versión 1 de
// `pedidos.py --cantina` recortada sin el marco): los programadores a la izquierda y la cocina a la derecha. El cocinero anda por el pasillo
// de la cocina (`suelo`, polígono): detrás de la isla y entre la isla y los fogones. Cada ESTACIÓN es una caja (r: x0 y0 x1 y1) que se usa
// acercándose: caja de la despensa (que = ingrediente), tabla, fuego (olla o sartén), platos, ventanilla (hacia la oficina), basura y
// encimera. Las coordenadas se sacan a mano con una rejilla sobre la imagen; con el modo dev y J+K a la vez se ve el suelo pisable.
'use strict';

const CANTINA_ESCENA = {
  img: 'cantina', w: 642, h: 350,
  suelo: [[325, 128], [446, 128], [446, 157], [480, 167], [592, 202], [560, 222], [470, 262], [462, 262], [462, 192], [325, 192]],
  bloqueos: [],
  salidas: {},
  antorchas: [],
  estaciones: [
    { id: 'caja_tomate',   tipo: 'caja', que: 'tomate',   r: [484, 146, 512, 166] },
    { id: 'caja_cebolla',  tipo: 'caja', que: 'cebolla',  r: [518, 157, 546, 177] },
    { id: 'caja_gelatina', tipo: 'caja', que: 'gelatina', r: [552, 168, 580, 188] },
    { id: 'tabla_1',    tipo: 'tabla',      r: [372, 192, 416, 214] },
    { id: 'tabla_2',    tipo: 'tabla',      r: [540, 220, 580, 238] },
    { id: 'encimera_1', tipo: 'encimera',   r: [330, 192, 366, 214] },
    { id: 'encimera_2', tipo: 'encimera',   r: [418, 192, 456, 212] },
    { id: 'olla_1',     tipo: 'fuego', clase: 'olla',   r: [450, 258, 482, 282] },
    { id: 'olla_2',     tipo: 'fuego', clase: 'olla',   r: [482, 244, 514, 268] },
    { id: 'sarten',     tipo: 'fuego', clase: 'sarten', r: [512, 230, 544, 252] },
    { id: 'platos',     tipo: 'platos',     r: [378, 106, 412, 126] },
    { id: 'ventanilla', tipo: 'ventanilla', r: [308, 136, 326, 188] },
    { id: 'basura',     tipo: 'basura',     r: [592, 188, 614, 214] },
  ],
};
// las estaciones no se pisan: cuentan como bloqueos de la escena
CANTINA_ESCENA.bloqueos = CANTINA_ESCENA.estaciones.map(e => e.r);

;
// Fans of Chef · CANTINA: el servicio al estilo Overcooked (diseño en docs/chef/CANTINA.md). El cocinero anda por la cocina de la
// escena (cantina-escena.js) con una cosa en las manos (J.mano): coge de las cajas de la despensa, corta en la tabla (manteniendo B),
// mete lo cortado en la olla o la sartén (se cocina sola y luego se quema), emplata y sirve en la ventanilla. Las comandas llegan con su
// barra de paciencia; servir en orden sube el combo de la propina. Los puntos del servicio son el oro del día. Pintar: pantalla-cantina.js.
'use strict';

const CANTINA = { objetivo: null, t: 0, comandas: [], proxima: 0, puntos: 0, combo: 1, servidos: 0, caducadas: 0, estaciones: [], cerca: null, cortando: 0, aviso: null, fin: 0, enJuego: 0 };

function empiezaServicio() {
  JORNADA.fase = 'servicio'; Object.assign(CANTINA, { objetivo: null, t: 0, comandas: [], proxima: CIFRAS.comandaCada, puntos: 0, combo: 1, servidos: 0, caducadas: 0, cerca: null, cortando: 0, aviso: null, fin: 0, enJuego: 0 });
  // la escena: la cantina pasa a ser «la sala» (el cocinero, la cámara y la luz van igual que en el sótano)
  ENEMIGOS.length = 0; BOTIN.length = 0; MAPA.sala = CANTINA_ESCENA; MAPA.antorchas = []; MAPA.montacargas = null; MAPA.cofre = null;
  CANTINA.estaciones = CANTINA_ESCENA.estaciones.map(e => Object.assign({ item: null, contenido: [], estado: 'vacia', tt: 0, receta: null }, e));
  jugadorNuevo(500, 190); J.mano = null; J.dir = 'izq'; J.mx = -1; J.my = 0;
  CAM.x = J.x - PAN.W / 2; CAM.y = J.y - PAN.H / 2;
  for (let i = 0; i < CIFRAS.comandasInicio; i++) nuevaComanda();
  cierraVentanas(); SONIDO.campana(); aviso(tr('¡Servicio! Cocina lo que pide la empresa'), 2.2);
}
const avisoCantina = (txt, color = PALETA.Y) => { CANTINA.aviso = { txt, t: 1.6, color }; };
const lleva = r => Object.keys(RECETAS[r].lleva).reduce((a, k) => a + RECETAS[r].lleva[k], 0);

// --- comandas: solo se pide lo que aún se puede hacer con la despensa (descontando lo que ya piden las comandas abiertas) ---
function despensaLibre() {
  const d = Object.assign({}, JORNADA.despensa);
  for (const c of CANTINA.comandas) for (const k in RECETAS[c.receta].lleva) d[k] = (d[k] || 0) - RECETAS[c.receta].lleva[k];
  return d;
}
function recetasPosibles() {
  const d = despensaLibre();
  return Object.keys(RECETAS).filter(r => Object.keys(RECETAS[r].lleva).every(k => (d[k] || 0) >= RECETAS[r].lleva[k]));
}
// `todas`: en la arena se pide cualquier receta (lo que falte se caza en la misma pantalla); en la cantina, solo lo que permite la despensa
function nuevaComanda(todas) {
  if (CANTINA.comandas.length >= CIFRAS.comandasMax) return false;
  const pos = todas ? Object.keys(RECETAS) : recetasPosibles(); if (!pos.length) return false;
  const receta = pick(pos), dur = lleva(receta) >= 3 ? CIFRAS.comandaSeg[1] : CIFRAS.comandaSeg[0];
  CANTINA.comandas.push({ receta, t: dur, dur, quien: pick(CLIENTES), n: ++CANTINA.enJuego });
  SONIDO.campana(); return true;
}

// el punto del suelo más cercano a una estación (adonde va el cocinero en modo tocar) y la distancia de los pies a ella
function puntoJunto(e) {
  const cx = (e.r[0] + e.r[2]) / 2, cy = (e.r[1] + e.r[3]) / 2; let mejor = null, md = 1e9;
  for (let y = e.r[1] - 60; y <= e.r[3] + 60; y += 2) for (let x = e.r[0] - 60; x <= e.r[2] + 60; x += 2) {
    if (!pisable(x, y) || !pisable(x - 8, y) || !pisable(x + 8, y) || !pisable(x, y - 10)) continue;
    const d = Math.hypot(x - cx, y - cy); if (d < md) { md = d; mejor = [x, y]; }
  }
  return mejor;
}
const distEstacion = e => { const px = J.x, py = J.y - 6; return Math.hypot(Math.max(e.r[0] - px, 0, px - e.r[2]), Math.max(e.r[1] - py, 0, py - e.r[3])); };

// --- la estación que tiene delante: la más cercana al punto al que mira, si está a mano ---
function estacionCerca() {
  const px = J.x + J.mx * 14, py = J.y - 6 + J.my * 12;
  let mejor = null, md = (MAPA.sala.alcance || 30) - 4;
  for (const e of CANTINA.estaciones) {
    const dx = Math.max(e.r[0] - px, 0, px - e.r[2]), dy = Math.max(e.r[1] - py, 0, py - e.r[3]), d = Math.hypot(dx, dy);
    if (d < md) { md = d; mejor = e; }
  }
  return mejor;
}
// qué haría el botón A ahora (para el rótulo) y hacerlo
function accionDe(e) {
  const m = J.mano; if (!e) return null;
  if (e.tipo === 'caja') return !m ? ((JORNADA.despensa[e.que] || 0) > 0 ? { txt: tr('Coger {que}', { que: tr(INGREDIENTES[e.que].nombre) }), hace: () => { JORNADA.despensa[e.que]--; J.mano = { tipo: 'ing', que: e.que, cortado: false }; SONIDO.coge(); } } : { txt: tr('No queda'), no: true }) : null;
  if (e.tipo === 'tabla') {
    if (m && m.tipo === 'ing' && !m.cortado && !e.item) return { txt: tr('Poner en la tabla'), hace: () => { e.item = m; e.item.progreso = 0; J.mano = null; SONIDO.boton(); } };
    if (!m && e.item) return { txt: e.item.cortado ? tr('Coger (cortado)') : tr('Coger'), hace: () => { J.mano = e.item; e.item = null; SONIDO.coge(); } };
    return null;
  }
  if (e.tipo === 'encimera') {
    if (m && !e.item) return { txt: tr('Dejar'), hace: () => { e.item = m; J.mano = null; SONIDO.boton(); } };
    if (!m && e.item) return { txt: tr('Coger'), hace: () => { J.mano = e.item; e.item = null; SONIDO.coge(); } };
    return null;
  }
  if (e.tipo === 'fuego') {
    if (m && m.tipo === 'ing' && (e.estado === 'vacia' || e.estado === 'llena')) {
      if (!m.cortado) return { txt: tr('Hay que cortarlo antes'), no: true };
      const cont = e.contenido.concat(m.que), cabe = Object.keys(RECETAS).filter(r => RECETAS[r].fuego === e.clase && cuentaCabe(cont, RECETAS[r].lleva));
      if (!cabe.length) return { txt: tr('Eso no va ahí'), no: true };
      return { txt: tr('Echar a la {f}', { f: e.clase === 'olla' ? tr('olla') : tr('sartén') }), hace: () => {
        e.contenido = cont; J.mano = null; SONIDO.cocina();
        const lista = cabe.find(r => cuentaIgual(cont, RECETAS[r].lleva));
        if (lista) { e.receta = lista; e.estado = 'cocinando'; e.tt = 0; } else e.estado = 'llena';
      } };
    }
    if (m && m.tipo === 'plato' && !m.receta && e.estado === 'hecha') return { txt: tr('Emplatar'), hace: () => { m.receta = e.receta; e.contenido = []; e.receta = null; e.estado = 'vacia'; SONIDO.servido(); } };
    if (!m && e.estado === 'quemada') return { txt: tr('Sacar lo quemado'), hace: () => { J.mano = { tipo: 'quemado' }; e.contenido = []; e.receta = null; e.estado = 'vacia'; SONIDO.no(); } };
    if (!m && e.estado === 'hecha') return { txt: tr('Trae un plato'), no: true };
    return null;
  }
  if (e.tipo === 'platos') return !m ? { txt: tr('Coger un plato'), hace: () => { J.mano = { tipo: 'plato', receta: null }; SONIDO.coge(); } } : null;
  if (e.tipo === 'ventanilla') {
    if (m && m.tipo === 'plato' && m.receta) { const c = CANTINA.comandas.find(x => x.receta === m.receta); return c ? { txt: tr('Servir'), hace: () => sirve(c) } : { txt: tr('Nadie ha pedido eso'), no: true }; }
    return null;
  }
  if (e.tipo === 'basura') return m ? { txt: tr('Tirar'), hace: () => { J.mano = null; SONIDO.no(); } } : null;
  return null;
}
const cuenta = lista => lista.reduce((a, k) => { a[k] = (a[k] || 0) + 1; return a; }, {});
const cuentaCabe = (lista, lleva) => { const c = cuenta(lista); return Object.keys(c).every(k => (lleva[k] || 0) >= c[k]); };
const cuentaIgual = (lista, lleva) => { const c = cuenta(lista); return Object.keys(lleva).every(k => c[k] === lleva[k]) && Object.keys(c).every(k => lleva[k]); };

function sirve(c) {
  const R = RECETAS[c.receta], frac = c.t / c.dur, propina = Math.round(CIFRAS.propinaMax * frac);
  const enOrden = CANTINA.comandas[0] === c;
  CANTINA.combo = enOrden ? Math.min(CIFRAS.comboMax, CANTINA.combo + 1) : 1;
  const mult = enOrden ? CANTINA.combo : 1, total = R.puntos + propina * mult;
  CANTINA.puntos += total; CANTINA.servidos++; SAVE.platos++;
  CANTINA.comandas.splice(CANTINA.comandas.indexOf(c), 1); J.mano = null;
  SONIDO.servido(); numero(J.x, J.y - 70, '+' + total, PALETA.Y); if (mult > 1) avisoCantina(tr('¡Combo x{n}!', { n: mult }), PALETA.G);
  chispas(J.x, J.y - 40, PALETA.Y, 10, 60);
  if (CANTINA.comandas.length < 2) nuevaComanda(JORNADA.fase === 'arena');
}

// --- piezas del servicio, compartidas con la arena (arena.js) ---
// modo tocar: tocar una estación es ir hasta ella y usarla al llegar. Devuelve true si el toque era una estación (y lo consume).
function toqueEstacion() {
  const q = ENTRADA.toqueMundo; if (!q) return false;
  const est = CANTINA.estaciones.find(e => q.x >= e.r[0] - 6 && q.x <= e.r[2] + 6 && q.y >= e.r[1] - 10 && q.y <= e.r[3] + 6);
  if (!est) return false;
  const p = puntoJunto(est); CANTINA.objetivo = p ? est : null; ENTRADA.destino = p ? { x: p[0], y: p[1] } : null;
  J.atasco = 0; J.presa = null; ENTRADA.toqueMundo = null;
  return true;
}
// usar la estación de delante (botón A o al llegar en modo tocar) y cortar en la tabla (botón B o tocarla). Devuelve si usó algo.
function usaEstaciones(dt) {
  let accion = !!ENTRADA.ataquePulsa, usa = null;
  const obj = CANTINA.objetivo;
  if (obj && !ENTRADA.destino && distEstacion(obj) < (MAPA.sala.alcance || 30)) {
    mira((obj.r[0] + obj.r[2]) / 2 - J.x, (obj.r[1] + obj.r[3]) / 2 - (J.y - 6));
    usa = obj;
    if (!(obj.tipo === 'tabla' && obj.item && !obj.item.cortado && !J.mano)) { accion = true; CANTINA.objetivo = null; }   // en la tabla se queda cortando
  } else if (obj && !ENTRADA.destino) CANTINA.objetivo = null;
  CANTINA.cerca = usa || estacionCerca();
  let usado = false;
  if (accion) { const a = accionDe(CANTINA.cerca); if (a && a.hace) { a.hace(); usado = true; } else if (a && a.no) { avisoCantina(a.txt, PALETA.R); SONIDO.no(); usado = true; } }
  const e = CANTINA.cerca;
  const corta = ENTRADA.bloqueo || (usa && usa.tipo === 'tabla');
  if (corta && e && e.tipo === 'tabla' && e.item && !e.item.cortado && !J.mano) {
    e.item.progreso += dt / CIFRAS.cortarSeg; CANTINA.cortando = 0.1;
    if (e.item.progreso >= 1) { e.item.cortado = true; e.item.progreso = 1; SONIDO.cuchillo(); if (CANTINA.objetivo === e) CANTINA.objetivo = null; chispas(e.r[0] + 20, e.r[1], INGREDIENTES[e.item.que].luz, 6, 40); }
    else if (Math.floor(e.item.progreso * 8) !== Math.floor((e.item.progreso - dt / CIFRAS.cortarSeg) * 8)) SONIDO.golpeEnemigo();
  } else CANTINA.cortando = Math.max(0, CANTINA.cortando - dt);
  return usado;
}
// los fuegos trabajan solos: se cocinan y, si nadie los vacía, se queman
function avanzaFuegos(dt) {
  for (const f of CANTINA.estaciones) {
    if (f.tipo !== 'fuego') continue;
    if (f.estado === 'cocinando') { f.tt += dt; if (f.tt >= CIFRAS.cocinarSeg) { f.estado = 'hecha'; f.tt = 0; SONIDO.campana(); } }
    else if (f.estado === 'hecha') { f.tt += dt; const q = f.tt / CIFRAS.quemarSeg; if (q >= 1) { f.estado = 'quemada'; f.tt = 0; SONIDO.explota(); avisoCantina(tr('¡Se ha quemado!'), PALETA.R); } else if (Math.floor(q * 4) !== Math.floor((q - dt / CIFRAS.quemarSeg) * 4)) SONIDO.aviso(); }
  }
}
// las comandas: caducan (restan puntos y rompen el combo) y llegan nuevas cada cierto tiempo
function avanzaComandas(dt, todas) {
  if (CANTINA.aviso) { CANTINA.aviso.t -= dt; if (CANTINA.aviso.t <= 0) CANTINA.aviso = null; }
  for (const c of CANTINA.comandas) c.t -= dt;
  const caducadas = CANTINA.comandas.filter(c => c.t <= 0);
  for (const c of caducadas) { CANTINA.comandas.splice(CANTINA.comandas.indexOf(c), 1); CANTINA.caducadas++; CANTINA.puntos = Math.max(0, CANTINA.puntos - CIFRAS.caducaPuntos); CANTINA.combo = 1; SONIDO.no(); avisoCantina(tr('{quien} se va sin comer (−{n})', { quien: tr(c.quien), n: CIFRAS.caducaPuntos }), PALETA.R); }
  CANTINA.proxima -= dt;
  if (CANTINA.proxima <= 0) { nuevaComanda(todas); CANTINA.proxima = CIFRAS.comandaCada; }
}
// los avisos de los últimos 30 y 10 segundos de un reloj
function avisaReloj(r, dt) {
  if (r <= 30.5 && r + dt > 30.5) { aviso(tr('¡30 segundos!'), 1.5, PALETA.Y); SONIDO.aviso(); }
  if (r <= 10.5 && r + dt > 10.5) { aviso(tr('¡10 segundos!'), 1.5, PALETA.R); SONIDO.aviso(); }
}

function avanzaServicio(dt) {
  CANTINA.t += dt;
  if (!toqueEstacion() && ENTRADA.toqueMundo) { CANTINA.objetivo = null; ENTRADA.destino = { x: ENTRADA.toqueMundo.x, y: ENTRADA.toqueMundo.y }; J.atasco = 0; }
  avanzaJugador(dt);
  usaEstaciones(dt);
  avanzaFuegos(dt);
  avanzaComandas(dt, false);
  // se acaba: por tiempo, o cuando no queda nada que pedir ni que cocinar
  const r = CIFRAS.servicioSeg - CANTINA.t;
  avisaReloj(r, dt);
  const nadaQueHacer = !CANTINA.comandas.length && !recetasPosibles().length;
  if (nadaQueHacer) CANTINA.fin += dt; else CANTINA.fin = 0;
  if (r <= 0 || CANTINA.fin > 2.5) { JORNADA.oroDia = CANTINA.puntos; cierraJornada(); }
}

;
// Fans of Chef · GUÍA: que nunca haya que adivinar qué hacer. En el sótano, una flecha dorada señala adónde ir (la salida de la derecha
// cuando la sala está limpia, el cofre al final y el montacargas cuando ya tienes lo que piden) y las salidas brillan en el borde. En la
// primera jornada, un tutorial por pasos que avanza con lo que haces. En la cantina, mientras dure la ayuda (jornadas 1 y 2), el siguiente
// paso de la comanda más antigua («Coge un tomate», «Córtalo», «Échalo a la olla»…) con la estación resaltada.
'use strict';

const GUIA = { paso: 0, t: 0, objetivo: null, texto: '', evento: null };
const PASOS_CAZA = [
  { txt: () => modoControl() === 'tocar' ? tr('Toca el suelo para andar') : tr('Muévete con WASD o la palanca'), hecho: e => e === 'anda' },
  { txt: () => modoControl() === 'tocar' ? tr('Toca un bicho: el cocinero va y le pega solo') : tr('Pulsa ATACAR (J) cerca de un bicho'), hecho: e => e === 'baja' },
  { txt: () => tr('Recoge lo que suelta pasando por encima'), hecho: e => e === 'recoge' },
  { txt: () => tr('Sigue la flecha: hay más comida en las otras salas'), hecho: e => e === 'sala' },
  { txt: () => tr('Con la sartén (K) bloqueas y aturdes. Cuando tengas todo, vuelve al montacargas'), hecho: e => e === 'sube' },
];
const ayudaCantina = () => SAVE.dia <= 2;
GUIA.empiezaCaza = function () { GUIA.paso = SAVE.tutorial ? PASOS_CAZA.length : 0; GUIA.t = 0; };
GUIA.evento = function (e) {
  const p = PASOS_CAZA[GUIA.paso];
  if (p && p.hecho(e)) { GUIA.paso++; GUIA.t = 0; SONIDO.boton(); if (GUIA.paso >= PASOS_CAZA.length) { SAVE.tutorial = 1; guarda(); } }
};

// adónde señala la flecha en el sótano
function objetivoCaza() {
  if (JORNADA.objetivosHechos()) {
    if (MAPA.montacargas) return { x: MAPA.montacargas.x, y: MAPA.montacargas.y + 20, txt: tr('¡Al montacargas!') };
    return { x: 6, y: (MAPA.sala.salidas.izq[0] + MAPA.sala.salidas.izq[1]) / 2, txt: tr('Vuelve') };
  }
  if (ENEMIGOS.some(e => !e.muerto)) return null;
  if (MAPA.cofre && !MAPA.cofre.abierto) return { x: MAPA.cofre.x, y: MAPA.cofre.y, txt: tr('El cofre') };
  if (MAPA.i < MAPA.salas.length - 1) return { x: MAPA.sala.w - 6, y: (MAPA.sala.salidas.der[0] + MAPA.sala.salidas.der[1]) / 2, txt: tr('Siguiente sala') };
  if (MAPA.montacargas) return { x: MAPA.montacargas.x, y: MAPA.montacargas.y + 20, txt: tr('Al montacargas') };
  return { x: 6, y: (MAPA.sala.salidas.izq[0] + MAPA.sala.salidas.izq[1]) / 2, txt: tr('Vuelve al montacargas') };
}
// el siguiente paso de la comanda más antigua, en la cantina
function pasoCantina() {
  const c = CANTINA.comandas[0]; if (!c) return null;
  const R = RECETAS[c.receta], est = id => CANTINA.estaciones.find(e => e.id === id), m = J.mano;
  const fuegos = CANTINA.estaciones.filter(e => e.tipo === 'fuego' && e.clase === R.fuego);
  const hecho = fuegos.find(f => f.estado === 'hecha' && f.receta === c.receta);
  if (m && m.tipo === 'plato' && m.receta === c.receta) return { e: est('ventanilla'), txt: tr('Sírvelo en la ventanilla') };
  if (m && m.tipo === 'plato' && !m.receta && hecho) return { e: hecho, txt: tr('Emplata lo que hay en el fuego') };
  if (hecho && !m) return { e: est('platos'), txt: tr('Coge un plato') };
  if (m && m.tipo === 'quemado') return { e: est('basura'), txt: tr('Tíralo a la basura') };
  const quemada = CANTINA.estaciones.find(f => f.tipo === 'fuego' && f.estado === 'quemada');
  if (quemada && !m) return { e: quemada, txt: tr('Saca lo quemado') };
  if (m && m.tipo === 'ing' && m.cortado) { const f = fuegos.find(x => x.estado === 'vacia' || x.estado === 'llena'); return f ? { e: f, txt: tr('Échalo a la {f}', { f: R.fuego === 'olla' ? tr('olla') : tr('sartén') }) } : null; }
  if (m && m.tipo === 'ing') { const t = CANTINA.estaciones.find(x => x.tipo === 'tabla' && !x.item); return t ? { e: t, txt: tr('Déjalo en la tabla') } : null; }
  const enTabla = CANTINA.estaciones.find(x => x.tipo === 'tabla' && x.item && x.item.tipo === 'ing');
  if (enTabla && !m) return { e: enTabla, txt: enTabla.item.cortado ? tr('Coge lo cortado') : (modoControl() === 'tocar' ? tr('Tócala para cortar') : tr('Mantén CORTAR (K) para cortar')) };
  if (fuegos.some(f => f.estado === 'cocinando' && f.receta === c.receta)) return { e: null, txt: tr('Se está cocinando... prepara otra cosa') };
  // qué ingrediente falta en el fuego para esta receta
  const enFuego = fuegos.find(f => f.estado === 'llena') || null, ya = enFuego ? cuenta(enFuego.contenido) : {};
  const falta = Object.keys(R.lleva).find(k => (ya[k] || 0) < R.lleva[k]);
  if (falta && !m && !(JORNADA.despensa[falta] > 0) && JORNADA.fase === 'arena') { const b = Object.keys(BICHOS).find(t => BICHOS[t].suelta === falta); return { e: null, txt: tr('Caza: {bicho}', { bicho: tr(BICHOS[b].nombre) }) }; }
  if (falta && !m) return { e: est('caja_' + falta), txt: tr('Coge: {que}', { que: tr(INGREDIENTES[falta].nombre) }) };
  return null;
}
function avanzaGuia(dt) {
  GUIA.t += dt;
  if (JORNADA.fase === 'caza' && J.anduvo > 30) GUIA.evento('anda');
  if (JORNADA.fase === 'caza') { const o = objetivoCaza(); GUIA.objetivo = o; }
  else if (JORNADA.fase === 'servicio' || JORNADA.fase === 'arena') { const p = ayudaCantina() ? pasoCantina() : null; GUIA.objetivo = p && p.e ? { x: (p.e.r[0] + p.e.r[2]) / 2, y: p.e.r[1], txt: '' } : null; GUIA.texto = p ? p.txt : ''; }
}
// la flecha: rebota encima del objetivo si se ve, o en el borde de la pantalla apuntando hacia él
function pintaFlecha(ctx, cam, W, H, o) {
  const x = o.x - cam.x, y = o.y - cam.y, dentro = x > 10 && x < W - 10 && y > 30 && y < H - 30, b = Math.sin(PAN.t * 6) * 3;
  ctx.save();
  if (dentro) { ctx.translate(Math.round(x), Math.round(y - 30 + b)); ctx.rotate(Math.PI / 2); }
  else { const cx = clamp(x, 18, W - 18), cy = clamp(y, 44, H - 50); ctx.translate(Math.round(cx), Math.round(cy)); ctx.rotate(Math.atan2(y - cy, x - cx)); ctx.translate(b, 0); }
  ctx.fillStyle = PALETA.K; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -9); ctx.lineTo(-3, 0); ctx.lineTo(-7, 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETA.Y; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -6); ctx.lineTo(-2, 0); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (o.txt && dentro) letra(ctx, o.txt, x, y - 44 + b, PALETA.Y, 'center', 7);
}
// las salidas que se pueden usar brillan en el borde de la sala
function pintaSalidas(ctx, cam) {
  const d = MAPA.sala, a = 0.35 + Math.sin(PAN.t * 4) * 0.2;
  const tramo = (x, s, flecha) => { const y0 = s[0] - cam.y, y1 = s[1] - cam.y; ctx.globalAlpha = a; caja(ctx, x - cam.x, y0, 4, y1 - y0, PALETA.Y); ctx.globalAlpha = 1; for (let yy = y0 + 14; yy < y1 - 6; yy += 26) letra(ctx, flecha, x - cam.x + (flecha === '>' ? -8 : 8), yy, PALETA.Y, 'center', 8); };
  if (MAPA.i < MAPA.salas.length - 1 && !ENEMIGOS.some(e => !e.muerto)) tramo(d.w - 4, d.salidas.der, '>');
  if (MAPA.i > 0) tramo(0, d.salidas.izq, '<');
}
// el cartel del tutorial / del paso siguiente, arriba en el centro, debajo del marcador
function pintaGuia(ctx, cam, W, H) {
  if (JORNADA.fase === 'caza') { pintaSalidas(ctx, cam); if (GUIA.objetivo) pintaFlecha(ctx, cam, W, H, GUIA.objetivo); }
  if ((JORNADA.fase === 'servicio' || JORNADA.fase === 'arena') && GUIA.objetivo) pintaFlecha(ctx, cam, W, H, GUIA.objetivo);
  const p = JORNADA.fase === 'caza' ? PASOS_CAZA[GUIA.paso] : null, txt = p ? p.txt() : (JORNADA.fase === 'servicio' || JORNADA.fase === 'arena' ? GUIA.texto : '');
  if (!txt) return;
  const w = Math.min(W - 12, 230), x = (W - w) / 2, y = Math.max(64, Math.round(H * 0.16));
  ctx.globalAlpha = 0.92; marcoMadera(ctx, x, y, w, 18); ctx.globalAlpha = 1;
  letraCabe(ctx, txt, W / 2, y + 12, w - 10, PALETA.W, 'center', 7);
}

;
// Fans of Chef · ARENA (prototipo «último intento», 04-11-2026): caza y cocina A LA VEZ en una sola pantalla isométrica pintada por Yoshi
// (img/arena.png, el boceto 3 vacío). Por las dos puertas de la izquierda salen bichos sin parar (más de los que piden las comandas); lo que
// sueltan va a la despensa (las cajas de la encimera); se corta en la tabla de la isla, se cocina en las ollas o la sartén de la encimera de
// delante y se sirve en la barra del fondo. Ronda de 2:30; los puntos son el oro. Reutiliza el cocinero (jugador.js), los bichos (enemigos.js)
// y la cocina (las piezas de cantina.js). El botón A usa la estación que tengas delante y, si no hay ninguna, ataca.
'use strict';

const ARENA_ESCENA = {
  img: 'arena', w: 688, h: 376, alcance: 46,
  suelo: [[15, 212], [160, 140], [400, 140], [595, 222], [420, 312], [300, 325]],
  bloqueos: [[200, 100, 345, 175], [215, 175, 300, 205], [360, 190, 485, 280]],   // la isla (en dos trozos) y la encimera del centro
  salidas: {},
  antorchas: [[52, 128], [160, 62], [245, 22], [460, 30], [645, 132]],
  puertas: [[90, 200], [192, 178]],                                                 // por donde salen los bichos
  estaciones: [
    { id: 'tabla_1',    tipo: 'tabla',      r: [188, 108, 256, 150] },
    { id: 'platos',     tipo: 'platos',     r: [295, 110, 345, 150] },
    { id: 'encimera_1', tipo: 'encimera',   r: [360, 232, 388, 258] },
    { id: 'caja_tomate',   tipo: 'caja', que: 'tomate',   r: [380, 205, 410, 228] },
    { id: 'caja_cebolla',  tipo: 'caja', que: 'cebolla',  r: [410, 194, 440, 216] },
    { id: 'caja_gelatina', tipo: 'caja', que: 'gelatina', r: [440, 182, 470, 205] },
    { id: 'sarten',     tipo: 'fuego', clase: 'sarten', r: [474, 268, 500, 292] },
    { id: 'olla_1',     tipo: 'fuego', clase: 'olla',   r: [506, 250, 532, 274] },
    { id: 'olla_2',     tipo: 'fuego', clase: 'olla',   r: [540, 234, 566, 258] },
    { id: 'tabla_2',    tipo: 'tabla',      r: [580, 218, 606, 240] },
    { id: 'ventanilla', tipo: 'ventanilla', r: [450, 120, 580, 170] },
    { id: 'basura',     tipo: 'basura',     r: [425, 285, 460, 312] },
  ],
};
// las estaciones tampoco se pisan: se suman a los bloqueos de la escena (como en la cantina)
ARENA_ESCENA.bloqueos = ARENA_ESCENA.bloqueos.concat(ARENA_ESCENA.estaciones.map(e => e.r));
const ARENA = { t: 0, proximo: 0 };
const ARENA_SEG = 150, BICHOS_MAX = 5, BICHO_CADA = 3.2;

function empiezaArena() {
  JORNADA.fase = 'arena'; JORNADA.dia = SAVE.dia; JORNADA.despensa = {}; JORNADA.bajas = 0; JORNADA.caida = false; JORNADA.oroDia = 0; JORNADA.objetivos = {};
  ENEMIGOS.length = 0; BOTIN.length = 0; FX.part.length = 0; FX.nums.length = 0;
  MAPA.sala = ARENA_ESCENA; MAPA.antorchas = ARENA_ESCENA.antorchas.map(([x, y]) => ({ x, y })); MAPA.montacargas = null; MAPA.cofre = null;
  Object.assign(CANTINA, { objetivo: null, t: 0, comandas: [], proxima: CIFRAS.comandaCada, puntos: 0, combo: 1, servidos: 0, caducadas: 0, cerca: null, cortando: 0, aviso: null, fin: 0, enJuego: 0 });
  CANTINA.estaciones = ARENA_ESCENA.estaciones.map(e => Object.assign({ item: null, contenido: [], estado: 'vacia', tt: 0, receta: null }, e));
  jugadorNuevo(300, 260); J.dir = 'izq'; J.mx = -1; J.my = 0;
  ARENA.t = 0; ARENA.proximo = 1;
  for (let i = 0; i < CIFRAS.comandasInicio; i++) nuevaComanda(true);
  CAM.x = J.x - PAN.W / 2; CAM.y = J.y - PAN.H / 2;
  cierraVentanas(); SONIDO.campana(); aviso(tr('¡Caza y cocina a la vez!'), 2.2);
}
// qué bicho sale: casi siempre uno que suelta algo que piden las comandas abiertas y aún no tienes
function bichoQueHaceFalta() {
  const falta = {};
  for (const c of CANTINA.comandas) for (const k in RECETAS[c.receta].lleva) falta[k] = (falta[k] || 0) + RECETAS[c.receta].lleva[k];
  for (const k in falta) falta[k] -= (JORNADA.despensa[k] || 0);
  const utiles = Object.keys(BICHOS).filter(t => (falta[BICHOS[t].suelta] || 0) > 0);
  return utiles.length && Math.random() < 0.75 ? pick(utiles) : pick(Object.keys(BICHOS));
}
function saleBicho() {
  const [x, y] = pick(ARENA_ESCENA.puertas), tipo = bichoQueHaceFalta(), def = BICHOS[tipo];
  ENEMIGOS.push({ tipo, def, x: x + rand(-6, 6), y: y + rand(-4, 4), vida: def.vida, muerto: false, despierto: true, t: rand(0, 6), aturdido: 0.6, herido: 0, mecha: -1, embiste: null, salto: null, espera: rand(0.6, 1.2), vx: 0, vy: 0 });
  chispas(x, y - 20, PALETA.G, 10, 50); SONIDO.puerta();
}

function avanzaArena(dt) {
  ARENA.t += dt; CANTINA.t = ARENA.t;
  // los bichos salen por las puertas, más deprisa según avanza la ronda
  ARENA.proximo -= dt;
  if (ARENA.proximo <= 0) { if (ENEMIGOS.filter(e => !e.muerto).length < BICHOS_MAX) saleBicho(); ARENA.proximo = BICHO_CADA * (1 - 0.35 * ARENA.t / ARENA_SEG); }
  // tocar una estación es ir a usarla (si no, el jugador decide: bicho o suelo); A usa la estación de delante y, si no hay, ataca
  toqueEstacion();
  if (ENTRADA.ataquePulsa) { const e = estacionCerca(), a = e && accionDe(e); if (a) { usaEstaciones(dt); ENTRADA.ataquePulsa = 0; } }
  else usaEstaciones(dt);
  avanzaJugador(dt);
  avanzaEnemigos(dt);
  avanzaFuegos(dt);
  avanzaComandas(dt, true);
  const r = ARENA_SEG - ARENA.t;
  avisaReloj(r, dt);
  if (r <= 0) { JORNADA.oroDia = CANTINA.puntos; cierraJornada(); }
}
// caer en la arena: no se acaba la ronda, pero pierdes la mitad de la despensa y vuelves a tener los corazones
function caidaArena() {
  for (const k in JORNADA.despensa) JORNADA.despensa[k] = Math.floor(JORNADA.despensa[k] / 2);
  J.vida = CIFRAS.vida; J.invul = 2; JORNADA.caida = true;
  aviso(tr('¡Te han cocinado! Pierdes la mitad de la despensa'), 2.2, PALETA.R); SONIDO.pierde(); tiembla(1.4);
}

function pintaArena(ctx, W, H) {
  enfoca();
  const cam = { x: Math.round(CAM.x + (FX.temblor ? rand(-2, 2) * FX.temblor : 0)), y: Math.round(CAM.y + (FX.temblor ? rand(-2, 2) * FX.temblor : 0)), w: W, h: H };
  pintaSala(ctx, cam);
  // las puertas laten en verde cuando va a salir algo
  for (const [x, y] of ARENA_ESCENA.puertas) { const a = ARENA.proximo < 0.6 ? 0.5 : 0.15; ctx.globalAlpha = a + Math.sin(PAN.t * 6) * 0.08; circulo(ctx, x - cam.x, y - 22 - cam.y, 16, PALETA.G); ctx.globalAlpha = 1; }
  pintaBotin(ctx, cam);
  const lista = [{ y: J.y + 1, pinta: c => pintaJugador(c, cam) }];
  for (const e of ENEMIGOS) lista.push({ y: e.y, pinta: c => pintaEnemigo(c, cam, e) });
  lista.sort((a, b) => a.y - b.y); for (const o of lista) o.pinta(ctx);
  pintaEstaciones(ctx, cam);
  pintaParticulas(ctx, cam); pintaNumeros(ctx, cam);
  pintaLuz(ctx, cam, W, H);
  pintaGuia(ctx, cam, W, H);
  const a = accionDe(CANTINA.cerca);
  if (a) { marcoMadera(ctx, W / 2 - 64, H - 36, 128, 13); letraCabe(ctx, (modoControl() === 'tocar' ? '' : ENTRADA.tactil ? 'A: ' : 'J: ') + a.txt, W / 2, H - 26, 120, a.no ? PALETA.r : PALETA.Y, 'center', 7); }
  pintaMarcadorCantina(ctx, W, H, ARENA_SEG - ARENA.t);
  // corazones
  for (let k = 0; k < CIFRAS.vida; k++) pintaSpr(ctx, 'ico_corazon', W - 50 + k * 12, 50, { vacio: k >= J.vida });
  pintaMandos(ctx, W, H);
}

;
// Fans of Chef · Sonido: el altavoz, el motor de música y las canciones son los de la serie (core/js/sistema/sonido.js y
// core/js/serie/canciones.js). Aquí lo que ese motor pide a cada juego (volumen y silencio), los efectos propios (todo chip) y qué
// canción suena: la de espera en la portada, «olvidados» en el sótano, «memes» en la cantina.
'use strict';

function musicUpdate() { /* la canción la elige vigilaMusica (más abajo) */ }
const sonidoApagado = () => !SAVE.efectos && !SAVE.musica;
const volGeneral = () => 1;
const volMusica = () => SAVE.musica;
const v = x => x * SAVE.efectos;

const SONIDO = {
  cuchillo: () => noise(0.06, v(0.07), 3000, 'highpass'),
  sarten: () => { tone(900, 500, 0.12, 'square', v(0.08)); noise(0.08, v(0.06), 2200, 'bandpass'); },
  golpeEnemigo: () => tone(500, 300, 0.04, 'square', v(0.04)),
  muere: () => { tone(400, 100, 0.12, 'square', v(0.04)); noise(0.1, v(0.05), 1200); },
  explota: () => { noise(0.35, v(0.14), 400); tone(120, 40, 0.3, 'sawtooth', v(0.1)); },
  mecha: () => [880, 1100, 1320].forEach((f, i) => tone(f, f, 0.05, 'square', v(0.04), i * 0.2)),
  embiste: () => tone(160, 90, 0.25, 'sawtooth', v(0.06)),
  salta: () => tone(300, 600, 0.1, 'triangle', v(0.04)),
  herido: () => { tone(300, 80, 0.2, 'sawtooth', v(0.1)); noise(0.1, v(0.08), 500); },
  coge: () => tone(1200, 1700, 0.05, 'triangle', v(0.04)),
  cofre: () => [660, 880, 1100, 1320].forEach((f, i) => tone(f, f * 1.01, 0.1, 'triangle', v(0.07), i * 0.07)),
  puerta: () => { tone(140, 110, 0.15, 'square', v(0.04)); noise(0.1, v(0.04), 800); },
  montacargas: () => { tone(90, 140, 0.9, 'sawtooth', v(0.06)); noise(0.9, v(0.03), 300); },
  campana: () => { tone(1568, 1568, 0.25, 'triangle', v(0.07)); tone(2093, 2093, 0.3, 'triangle', v(0.05), 0.12); },
  cocina: () => noise(0.5, v(0.05), 1800, 'bandpass'),
  servido: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.1, 'square', v(0.06), i * 0.07)),
  no: () => tone(200, 150, 0.12, 'square', v(0.06)),
  boton: () => tone(700, 900, 0.05, 'triangle', v(0.06)),
  aviso: () => [880, 880].forEach((f, i) => tone(f, f, 0.1, 'square', v(0.06), i * 0.18)),
  oro: () => [1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.08, 'triangle', v(0.06), i * 0.06)),
  pierde: () => { tone(220, 60, 0.6, 'sawtooth', v(0.12)); noise(0.3, v(0.1), 700); },
};

function vigilaMusica() {
  if (!AC || !M.bus) return;
  if (M.trk && M.trk.once) return;
  const f = JORNADA.fase;
  const quiero = f === 'portada' ? 'menu' : f === 'caza' || f === 'subiendo' ? 'olvidados' : 'memes';
  if (M.name !== quiero) musicSet(quiero);
  M.tmT = 1;
}

;
// Fans of Chef · PANTALLA (1): la cámara, pintar el sótano en orden (suelo, cosas y personajes por los pies, botín, efectos),
// el marcador de la caza (objetivos, corazones, reloj, cesta) y la portada. Las ventanas (mañana, servicio, cierre) están en pantalla-2.js.
'use strict';

const CAM = { x: 0, y: 0, w: 0, h: 0 };
const PAN = { W: 0, H: 0, t: 0 };

function enfoca() {
  CAM.w = PAN.W; CAM.h = PAN.H;
  const d = MAPA.sala;
  // la sala se centra si cabe; si no, la cámara sigue al cocinero sin salirse de la escena
  const tx = d.w <= PAN.W ? (d.w - PAN.W) / 2 : clamp(J.x - PAN.W / 2, 0, d.w - PAN.W), ty = d.h <= PAN.H ? (d.h - PAN.H) / 2 : clamp(J.y - 14 - PAN.H / 2, 0, d.h - PAN.H);
  CAM.x += (tx - CAM.x) * 0.15; CAM.y += (ty - CAM.y) * 0.15;
  if (Math.abs(tx - CAM.x) < 0.3) CAM.x = tx; if (Math.abs(ty - CAM.y) < 0.3) CAM.y = ty;
}

function pintaTodo(ctx) {
  const W = PAN.W, H = PAN.H, t = PAN.t, f = JORNADA.fase;
  if (f === 'portada') { pintaPortada(ctx, W, H); return; }
  if (f === 'caza' || f === 'subiendo') {
    enfoca();
    const cam = { x: Math.round(CAM.x + (FX.temblor ? rand(-2, 2) * FX.temblor : 0)), y: Math.round(CAM.y + (FX.temblor ? rand(-2, 2) * FX.temblor : 0)), w: W, h: H };
    pintaSala(ctx, cam);
    pintaBotin(ctx, cam);
    const lista = cosasConAltura(cam);
    if (vivo()) lista.push({ y: J.y + 1, pinta: c => pintaJugador(c, cam) });
    for (const e of ENEMIGOS) lista.push({ y: e.y, pinta: c => pintaEnemigo(c, cam, e) });
    lista.sort((a, b) => a.y - b.y);
    for (const o of lista) o.pinta(ctx);
    pintaParticulas(ctx, cam); pintaNumeros(ctx, cam);
    pintaLuz(ctx, cam, W, H);
    pintaGuia(ctx, cam, W, H);
    pintaMarcador(ctx, W, H);
    pintaMandos(ctx, W, H);
    if (f === 'subiendo') { const a = clamp(JORNADA.subeT < 0 ? (JORNADA.subeT + 1.2) / 1.2 : JORNADA.subeT / 1.2, 0, 1); ctx.fillStyle = 'rgba(0,0,0,' + a.toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); if (JORNADA.subeT >= 0) letra(ctx, tr('Subiendo a la cantina...'), W / 2, H / 2, PALETA.Y, 'center'); }
  } else if (f === 'arena') {
    pintaArena(ctx, W, H);
  } else if (f === 'servicio') {
    pintaCantina(ctx, W, H);
  } else {
    pintaFondoCantina(ctx, W, H, t);
  }
  pintaVentana(ctx, W, H);
  pintaAvisos(ctx, W, H);
}

function pintaMarcador(ctx, W, H) {
  // arriba a la izquierda: la fase y los objetivos de la jornada
  const obj = Object.keys(JORNADA.objetivos), alto = 16 + obj.length * 11;
  marcoMadera(ctx, 2, 2, Math.min(W - 60, 118), alto);
  letra(ctx, tr('DÍA {n}: CAZA', { n: JORNADA.dia }), 6, 12, PALETA.Y, 'left', 8, false);
  obj.forEach((k, i) => {
    const tengo = JORNADA.despensa[k] || 0, quiero = JORNADA.objetivos[k], hecho = tengo >= quiero;
    pintaSpr(ctx, 'ico_' + k, 10, 24 + i * 11, { que: k });
    letraCabe(ctx, tr(INGREDIENTES[k].nombre), 18, 23 + i * 11, 64, hecho ? PALETA.G : PALETA.w, 'left', 7);
    letra(ctx, Math.min(tengo, quiero) + '/' + quiero, 114, 23 + i * 11, hecho ? PALETA.G : PALETA.W, 'right', 7, false);
  });
  // arriba a la derecha: corazones y reloj
  marcoMadera(ctx, W - 58, 2, 56, 26);
  for (let k = 0; k < CIFRAS.vida; k++) pintaSpr(ctx, 'ico_corazon', W - 48 + k * 12, 14, { vacio: k >= J.vida });
  const seg = Math.ceil(JORNADA.reloj()), m = Math.floor(seg / 60), s = ('0' + seg % 60).slice(-2);
  letra(ctx, m + ':' + s, W - 30, 25, seg <= 10 && Math.floor(PAN.t * 4) % 2 ? PALETA.R : PALETA.Y, 'center', 8, false);
  // abajo a la izquierda: la cesta (lo cazado)
  const tipos = Object.keys(INGREDIENTES);
  marcoMadera(ctx, 2, H - 40, 6 + tipos.length * 26, 18);   // (abajo del todo está el botón DEV)
  tipos.forEach((k, i) => { pintaSpr(ctx, 'ico_' + k, 10 + i * 26, H - 25, { que: k }); letra(ctx, 'x' + (JORNADA.despensa[k] || 0), 16 + i * 26, H - 27, PALETA.W, 'left', 7, false); });
  // el montacargas: qué pasa al pulsar
  if (JORNADA.enMontacargas && JORNADA.fase === 'caza') { const txt = JORNADA.objetivosHechos() ? tr('Subir a la cantina') : tr('Subir (faltan cosas)'); marcoMadera(ctx, W / 2 - 60, H - 36, 120, 13); letraCabe(ctx, (modoControl() === 'tocar' ? tr('Toca el montacargas: ') : ENTRADA.tactil ? tr('ATACAR: ') : tr('J: ')) + txt, W / 2, H - 26, 112, PALETA.Y, 'center', 7); }
}

/* ---------- PORTADA ---------- */
function pintaPortada(ctx, W, H) {
  const t = PAN.t;
  // la sala de referencia de fondo, a oscuras, y el cocinero delante
  pintaFondoSala(ctx, W, H, Math.round(H * 0.08));
  ctx.fillStyle = 'rgba(8,4,12,0.45)'; ctx.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * 0.62;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(2, 2); ctx.translate(-cx, -cy);
  ctx.globalAlpha = 0.3; circulo(ctx, cx, cy, 8, PALETA.K); ctx.globalAlpha = 1;
  pintaSpr(ctx, IMG.chef_abajo_0 ? 'chef_abajo_0' : 'chef_abajo', cx, cy - Math.abs(Math.sin(t * 3)) * 1.5);
  ctx.restore();
  for (let k = 0; k < 2; k++) { const a = t * 0.9 + k * 3.1, x = cx + Math.cos(a) * (W * 0.38), y = cy + 6 + Math.sin(a * 1.7) * 14; pintaSpr(ctx, k ? 'gelatina' : 'cebollon', x, y, { t, espejo: Math.cos(a) < 0 }); }
  marcoMadera(ctx, cx - 60, H * 0.08, 120, 40);
  letra(ctx, 'FANS OF', cx, H * 0.08 + 14, PALETA.O, 'center', 8);
  letra(ctx, 'CHEF', cx, H * 0.08 + 33, PALETA.Y, 'center', 16);
  if (Math.floor(t * 2) % 2) letra(ctx, tr('Toca para empezar'), cx, H * 0.84, PALETA.W, 'center');
  letraCabe(ctx, tr('Caza en el sótano · Cocina para la empresa'), cx, H * 0.91, W - 8, PALETA.w, 'center');
  if (SAVE.recordDia) letra(ctx, tr('Jornada {n} · Oro: {o}', { n: SAVE.dia, o: SAVE.oro }), cx, H * 0.97, PALETA.Y, 'center');
  pintaBotonSonido(ctx, W, H);
}
function pintaBotonSonido(ctx, W, H) {
  PAN.btnMus = { x: 4, y: 4, w: 30, h: 12 }; PAN.btnFx = { x: 38, y: 4, w: 30, h: 12 };
  cajaMarco(ctx, 4, 4, 30, 12, SAVE.musica ? PALETA.g : PALETA.N); letra(ctx, tr('MUS'), 19, 13, PALETA.W, 'center', 8, false);
  cajaMarco(ctx, 38, 4, 30, 12, SAVE.efectos ? PALETA.g : PALETA.N); letra(ctx, tr('FX'), 53, 13, PALETA.W, 'center', 8, false);
  // CONTROLES: tocar para ir (por defecto en el móvil) o palanca y botones (por defecto en el PC, con WASD)
  const txt = tr('CONTROLES') + ': ' + (modoControl() === 'tocar' ? tr('TOCAR PARA IR') : tr('PALANCA Y BOTONES'));
  const w = Math.min(W - 8, 190); PAN.btnCtrl = { x: (W - w) / 2, y: H * 0.74, w, h: 16 };
  cajaMarco(ctx, PAN.btnCtrl.x, PAN.btnCtrl.y, w, 16, PALETA.b, PALETA.Y); letraCabe(ctx, txt, W / 2, PAN.btnCtrl.y + 11, w - 8, PALETA.Y, 'center', 7);
}
// el fondo de la cantina (mañana, servicio y cierre): la barra de madera, el fogón y el cocinero detrás
function pintaFondoCantina(ctx, W, H, t) {
  pintaFondoSala(ctx, W, H, Math.round(H * 0.42) - 150);
  caja(ctx, 0, H * 0.42, W, 3, PALETA.K); caja(ctx, 0, H * 0.42 + 3, W, 10, PALETA.B); caja(ctx, 0, H * 0.42 + 4, W, 1, PALETA.T);   // la barra
  // el fogón: una olla con vapor
  const fx = W * 0.2, fy = H * 0.42 + 2; cajaMarco(ctx, fx - 10, fy - 12, 20, 12, PALETA.N); caja(ctx, fx - 8, fy - 13, 16, 2, PALETA.n);
  for (let k = 0; k < 3; k++) { const p = (t * 0.7 + k * 0.33) % 1; ctx.globalAlpha = 0.5 * (1 - p); circulo(ctx, fx - 4 + k * 4 + Math.sin(t * 2 + k) * 2, fy - 16 - p * 16, 2, PALETA.w); }
  ctx.globalAlpha = 1;
  pintaSpr(ctx, 'barril', W * 0.9, H * 0.42 + 2); pintaSpr(ctx, 'barril', W * 0.9 - 16, H * 0.42 + 4);
  pintaSpr(ctx, IMG.chef_abajo_0 ? 'chef_abajo_0' : 'chef_abajo', W * 0.5, H * 0.42 + 4 - Math.abs(Math.sin(t * 3)));
  ctx.fillStyle = 'rgba(8,4,12,0.25)'; ctx.fillRect(0, 0, W, H);
}

;
// Fans of Chef · PANTALLA (2): las ventanas: la MAÑANA (la lista de pedidos del día y el botón de bajar) y el CIERRE (el oro del día).
// Y los toques de la portada. El servicio ya no es una ventana: se juega en la cantina (pantalla-cantina.js).
// Se manejan con el dedo (tocar una fila o un botón) o con el teclado (arriba/abajo y acción).
'use strict';

const VENTANA = { tipo: null, sel: 0, caja: null, filas: [], boton: null };
ENTRADA.ventana = () => JORNADA.fase === 'portada' || !!VENTANA.tipo;

function abreVentana(tipo) { VENTANA.tipo = tipo; VENTANA.sel = 0; VENTANA.filas = []; VENTANA.boton = null; sueltaTodo(); SONIDO.boton(); }
function cierraVentanas() { VENTANA.tipo = null; }

function cajaVentana(W, H, alto) {
  const w = Math.min(W - 8, 200), x = Math.round((W - w) / 2), y = Math.round(Math.max(4, (H - alto) / 2));
  VENTANA.caja = { x, y, w, h: alto };
  return VENTANA.caja;
}
function botonVentana(ctx, txt, c, color = PALETA.g) {
  const b = { x: c.x + 10, y: c.y + c.h - 18, w: c.w - 20, h: 14 }; VENTANA.boton = b;
  cajaMarco(ctx, b.x, b.y, b.w, b.h, color); letraCabe(ctx, txt, b.x + b.w / 2, b.y + 10, b.w - 6, PALETA.W, 'center', 8);
}
// la fila de una receta: nombre y lo que lleva (iconos con su número)
function filaReceta(ctx, r, x, y, w, color) {
  letraCabe(ctx, tr(RECETAS[r].nombre), x, y, w - 60, color, 'left', 7);
  let ix = x + w - 58;
  for (const k in RECETAS[r].lleva) { pintaSpr(ctx, 'ico_' + k, ix, y + 2, { que: k }); letra(ctx, 'x' + RECETAS[r].lleva[k], ix + 6, y, PALETA.w, 'left', 7, false); ix += 22; }
}

function pintaVentana(ctx, W, H) {
  const t = VENTANA.tipo; if (!t) return;
  VENTANA.filas = [];
  if (t === 'manana') {
    const c = cajaVentana(W, H, 56 + JORNADA.pedidos.length * 12);
    marcoMadera(ctx, c.x, c.y, c.w, c.h);
    letra(ctx, tr('JORNADA {n}', { n: JORNADA.dia }), c.x + c.w / 2, c.y + 12, PALETA.Y, 'center', 8);
    letraCabe(ctx, tr('Hoy pide la empresa:'), c.x + 6, c.y + 24, c.w - 12, PALETA.w, 'left', 7);
    JORNADA.pedidos.forEach((r, i) => filaReceta(ctx, r, c.x + 6, c.y + 36 + i * 12, c.w - 12, PALETA.W));
    botonVentana(ctx, tr('Bajar al sótano'), c);
  } else if (t === 'cierre') {
    const c = cajaVentana(W, H, 92);
    marcoMadera(ctx, c.x, c.y, c.w, c.h);
    letra(ctx, tr('CIERRE DE CAJA'), c.x + c.w / 2, c.y + 12, PALETA.Y, 'center', 8);
    const lineas = [
      [tr('Platos servidos'), String(CANTINA.servidos)], [tr('Clientes sin comer'), String(CANTINA.caducadas)], [tr('Bichos cocinados'), String(JORNADA.bajas)],
      [tr('Oro del día'), '+' + JORNADA.oroDia], [tr('Oro total'), String(SAVE.oro)],
    ];
    lineas.forEach(([a, b], i) => { letraCabe(ctx, a, c.x + 6, c.y + 26 + i * 10, c.w - 50, PALETA.w, 'left', 7); letra(ctx, b, c.x + c.w - 6, c.y + 26 + i * 10, i === 3 ? PALETA.Y : PALETA.W, 'right', 7, false); });
    if (JORNADA.caida) letraCabe(ctx, tr('(te cocinaron en el sótano)'), c.x + c.w / 2, c.y + 76 - 4, c.w - 8, PALETA.R, 'center', 6);
    botonVentana(ctx, tr('Jornada siguiente'), c);
  }
}

// cada fotograma: los toques y teclas que han llegado a la ventana (o a la portada)
function procesaToques() {
  for (const q of ENTRADA.toques) {
    if (JORNADA.fase === 'portada') {
      if (q.x !== undefined && dentroDe(q, PAN.btnMus)) { SAVE.musica = SAVE.musica ? 0 : 1; guarda(); applyVolume(); SONIDO.boton(); continue; }
      if (q.x !== undefined && dentroDe(q, PAN.btnFx)) { SAVE.efectos = SAVE.efectos ? 0 : 1; guarda(); SONIDO.boton(); continue; }
      if (q.x !== undefined && dentroDe(q, PAN.btnCtrl)) { SAVE.control = modoControl() === 'tocar' ? 'palanca' : 'tocar'; guarda(); SONIDO.boton(); continue; }
      if (q.x !== undefined || q.tecla === 'accion') { ENTRADA.tactil = q.x !== undefined && esMovil(); empiezaArena(); }
      continue;
    }
    const t = VENTANA.tipo; if (!t) continue;
    if (t === 'manana') { if (q.tecla === 'accion' || (q.x !== undefined && dentroDe(q, VENTANA.boton))) bajaAlSotano(); continue; }
    if (t === 'cierre') { if (q.tecla === 'accion' || (q.x !== undefined && dentroDe(q, VENTANA.boton))) { SONIDO.oro(); empiezaArena(); } continue; }
  }
  ENTRADA.toques.length = 0;
}

;
// Fans of Chef · PANTALLA DE LA CANTINA: la escena de la oficina-comedor, lo que hay en cada estación (ingredientes, ollas con su
// contenido y su barra, platos), el cocinero con lo que lleva, el rótulo de lo que hará el botón A, y el marcador: las comandas con su
// barra de paciencia, el reloj, los puntos y el combo, y la despensa.
'use strict';

// un ítem (lo que se lleva en las manos o hay en una estación): ingrediente crudo o cortado, plato vacío o con receta, lo quemado
function pintaItem(ctx, it, x, y, flota) {
  x = Math.round(x); y = Math.round(y);
  if (it.tipo === 'ing') {
    pintaSpr(ctx, 'ing_' + it.que, x, y + 6, { que: it.que });
    if (it.cortado) { caja(ctx, x - 6, y - 1, 12, 1, PALETA.W); caja(ctx, x - 1, y - 6, 1, 12, PALETA.W); }   // la cruz del corte
  } else if (it.tipo === 'plato') {
    circulo(ctx, x, y, 8, PALETA.K); circulo(ctx, x, y, 7, PALETA.w); circulo(ctx, x, y, 5, PALETA.W);
    if (it.receta) { const R = RECETAS[it.receta]; circulo(ctx, x, y, 4, R.color); circulo(ctx, x - 1, y - 1, 1, PALETA.W); }
  } else if (it.tipo === 'quemado') { circulo(ctx, x, y, 6, PALETA.K); circulo(ctx, x, y, 5, PALETA.N); caja(ctx, x - 2, y - 9, 1, 3, PALETA.s); caja(ctx, x + 1, y - 10, 1, 4, PALETA.s); }
  void flota;
}
function pintaEstaciones(ctx, cam) {
  const cerca = CANTINA.cerca;
  for (const e of CANTINA.estaciones) {
    const x0 = e.r[0] - cam.x, y0 = e.r[1] - cam.y, w = e.r[2] - e.r[0], h = e.r[3] - e.r[1], cx = x0 + w / 2;
    if (e === cerca) { ctx.globalAlpha = 0.6 + Math.sin(PAN.t * 8) * 0.2; cajaMarco(ctx, x0 - 2, y0 - 2, w + 4, h + 4, 'rgba(0,0,0,0)', PALETA.Y); ctx.globalAlpha = 1; }
    if (e.tipo === 'caja') { const n = JORNADA.despensa[e.que] || 0; pintaSpr(ctx, 'ing_' + e.que, cx, y0 + 14, { que: e.que }); letra(ctx, 'x' + n, cx, y0 + h - 2, n ? PALETA.W : PALETA.R, 'center', 7); }
    else if (e.tipo === 'tabla' || e.tipo === 'encimera') {
      if (e.item) { pintaItem(ctx, e.item, cx, y0 + h / 2 - 4); if (e.tipo === 'tabla' && !e.item.cortado && e.item.progreso > 0) barra(ctx, x0, y0 - 6, w, e.item.progreso, PALETA.G); }
    } else if (e.tipo === 'fuego') {
      // el contenido, en iconos pequeños sobre el fuego; la barra de cocción (naranja) o de quemado (roja)
      e.contenido.forEach((q, i) => pintaSpr(ctx, 'ing_' + q, x0 + 8 + i * 10, y0 - 2, { que: q }));
      if (e.estado === 'cocinando') { barra(ctx, x0, y0 - 14, w, e.tt / CIFRAS.cocinarSeg, PALETA.O); vapor(ctx, cx, y0, PAN.t); }
      else if (e.estado === 'hecha') { const q = e.tt / CIFRAS.quemarSeg; barra(ctx, x0, y0 - 14, w, q, q > 0.5 ? PALETA.R : PALETA.Y); letra(ctx, '!', cx, y0 - 16, q > 0.75 && Math.floor(PAN.t * 6) % 2 ? PALETA.R : PALETA.G, 'center', 8); vapor(ctx, cx, y0, PAN.t); }
      else if (e.estado === 'quemada') { humo(ctx, cx, y0, PAN.t); }
    } else if (e.tipo === 'platos') { for (let i = 0; i < 3; i++) { circulo(ctx, cx, y0 + h / 2 - i * 2, 7, PALETA.K); circulo(ctx, cx, y0 + h / 2 - i * 2, 6, PALETA.w); } }
    else if (e.tipo === 'ventanilla') { letra(ctx, tr('SERVIR'), cx, y0 - 4, PALETA.Y, 'center', 6); }
  }
}
function barra(ctx, x, y, w, f, color) { caja(ctx, x, y, w, 4, PALETA.K); caja(ctx, x + 1, y + 1, Math.round((w - 2) * clamp(f, 0, 1)), 2, color); }
function vapor(ctx, x, y, t) { for (let k = 0; k < 3; k++) { const p = (t * 0.8 + k * 0.33) % 1; ctx.globalAlpha = 0.5 * (1 - p); circulo(ctx, x - 6 + k * 6 + Math.sin(t * 2 + k) * 2, y - 18 - p * 14, 2, PALETA.w); } ctx.globalAlpha = 1; }
function humo(ctx, x, y, t) { for (let k = 0; k < 3; k++) { const p = (t * 0.6 + k * 0.33) % 1; ctx.globalAlpha = 0.6 * (1 - p); circulo(ctx, x - 6 + k * 6 + Math.sin(t * 3 + k) * 3, y - 16 - p * 18, 3, PALETA.N); } ctx.globalAlpha = 1; }

function pintaCantina(ctx, W, H) {
  enfoca();
  const cam = { x: Math.round(CAM.x), y: Math.round(CAM.y), w: W, h: H };
  pintaSala(ctx, cam);
  const lista = cosasConAltura(cam);
  lista.push({ y: J.y + 1, pinta: c => pintaJugador(c, cam) });
  lista.sort((a, b) => a.y - b.y); for (const o of lista) o.pinta(ctx);
  pintaEstaciones(ctx, cam);
  pintaParticulas(ctx, cam); pintaNumeros(ctx, cam);
  pintaGuia(ctx, cam, W, H);
  // el rótulo de la acción
  const a = accionDe(CANTINA.cerca);
  if (a) { marcoMadera(ctx, W / 2 - 64, H - 36, 128, 13); letraCabe(ctx, (modoControl() === 'tocar' ? '' : ENTRADA.tactil ? 'A: ' : 'J: ') + a.txt, W / 2, H - 26, 120, a.no ? PALETA.r : PALETA.Y, 'center', 7); }
  else if (CANTINA.cerca && CANTINA.cerca.tipo === 'tabla' && CANTINA.cerca.item && !CANTINA.cerca.item.cortado && !J.mano) { marcoMadera(ctx, W / 2 - 64, H - 36, 128, 13); letraCabe(ctx, (modoControl() === 'tocar' ? tr('Toca la tabla para cortar') : ENTRADA.tactil ? tr('Mantén CORTAR') : tr('Mantén K: cortar')), W / 2, H - 26, 120, PALETA.Y, 'center', 7); }
  pintaMarcadorCantina(ctx, W, H);
  pintaMandos(ctx, W, H);
}
function pintaMarcadorCantina(ctx, W, H, restante = CIFRAS.servicioSeg - CANTINA.t) {
  // las comandas, arriba a la izquierda: receta, iconos de lo que lleva y la barra de paciencia
  const n = CANTINA.comandas.length, ancho = Math.min(W - 64, 124);
  marcoMadera(ctx, 2, 2, ancho, 14 + Math.max(1, n) * 20);
  letra(ctx, tr('COMANDAS'), 6, 12, PALETA.Y, 'left', 8, false);
  if (!n) letra(ctx, tr('(nadie espera)'), 6, 26, PALETA.s, 'left', 7, false);
  CANTINA.comandas.forEach((c, i) => {
    const y = 16 + i * 20, R = RECETAS[c.receta], f = c.t / c.dur;
    cajaMarco(ctx, 5, y, ancho - 6, 18, i === 0 ? 'rgba(90,60,20,0.9)' : 'rgba(30,18,8,0.9)', i === 0 ? PALETA.Y : PALETA.K);
    letraCabe(ctx, tr(R.nombre), 8, y + 8, ancho - 44, PALETA.W, 'left', 6);
    let ix = ancho - 36; for (const k in R.lleva) for (let j = 0; j < R.lleva[k]; j++) { pintaSpr(ctx, 'ico_' + k, ix, y + 11, { que: k }); ix += 10; }
    caja(ctx, 8, y + 12, ancho - 14, 4, PALETA.K); caja(ctx, 9, y + 13, Math.round((ancho - 16) * f), 2, f > 0.5 ? PALETA.G : f > 0.25 ? PALETA.Y : PALETA.R);
  });
  // arriba a la derecha: reloj, puntos y combo
  marcoMadera(ctx, W - 58, 2, 56, 36);
  const seg = Math.max(0, Math.ceil(restante)), m = Math.floor(seg / 60), s = ('0' + seg % 60).slice(-2);
  letra(ctx, m + ':' + s, W - 30, 13, seg <= 10 && Math.floor(PAN.t * 4) % 2 ? PALETA.R : PALETA.Y, 'center', 8, false);
  letra(ctx, String(CANTINA.puntos), W - 30, 24, PALETA.W, 'center', 8, false);
  letra(ctx, 'x' + CANTINA.combo, W - 30, 34, CANTINA.combo > 1 ? PALETA.G : PALETA.s, 'center', 7, false);
  // abajo a la izquierda: la despensa
  const tipos = Object.keys(INGREDIENTES);
  marcoMadera(ctx, 2, H - 40, 6 + tipos.length * 26, 18);
  tipos.forEach((k, i) => { pintaSpr(ctx, 'ico_' + k, 10 + i * 26, H - 25, { que: k }); letra(ctx, 'x' + (JORNADA.despensa[k] || 0), 16 + i * 26, H - 27, PALETA.W, 'left', 7, false); });
  if (CANTINA.aviso) { ctx.globalAlpha = Math.min(1, CANTINA.aviso.t * 2); letraCabe(ctx, CANTINA.aviso.txt, W / 2, H * 0.22, W - 8, CANTINA.aviso.color, 'center', 7); ctx.globalAlpha = 1; }
}

;
// Fans of Chef · Arranque y bucle: el canvas va a una escala entera (cada píxel del juego son k píxeles de la pantalla) para que el
// píxel art quede nítido, con el lado corto de unas 11 casillas. Cada fotograma: entrada, la fase de la jornada, efectos y pintar.
'use strict';

const CV = document.getElementById('juego');
const G = CV.getContext('2d');
let K_ESCALA = 3, PW = 0, PH = 0;

function ajusta() {
  const dpr = Math.min(3, window.devicePixelRatio || 1), r = document.getElementById('caja').getBoundingClientRect();
  PW = Math.floor(r.width * dpr); PH = Math.floor(r.height * dpr);
  K_ESCALA = Math.max(1, Math.floor(Math.min(PW, PH) / 270));
  CV.width = PW; CV.height = PH;
  CV.style.width = (PW / dpr) + 'px'; CV.style.height = (PH / dpr) + 'px';
  PAN.W = Math.floor(PW / K_ESCALA); PAN.H = Math.floor(PH / K_ESCALA);
}

let ultimo = performance.now();
function fotograma(ahora) {
  const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000)); ultimo = ahora;
  PAN.t += dt;
  resumeEntrada();
  procesaToques();
  const f = JORNADA.fase;
  if (PAN.pausa > 0) { PAN.pausa -= dt; avanzaEfectos(dt * 0.2); }   // el parón de un golpe (hitstop)
  else if (f === 'caza') { avanzaJugador(dt); avanzaEnemigos(dt); avanzaJornada(dt); avanzaEfectos(dt); avanzaGuia(dt); }
  else if (f === 'subiendo') { avanzaJornada(dt); avanzaEfectos(dt); }
  else if (f === 'servicio') { avanzaServicio(dt); avanzaEfectos(dt); avanzaGuia(dt); }
  else if (f === 'arena') { avanzaArena(dt); avanzaEfectos(dt); avanzaGuia(dt); }
  else FX.avisos.length = 0;
  vigilaMusica();
  G.setTransform(K_ESCALA, 0, 0, K_ESCALA, 0, 0);
  G.fillStyle = '#1a1008'; G.fillRect(0, 0, PAN.W + 2, PAN.H + 2);
  G.imageSmoothingEnabled = false;
  pintaTodo(G);
  finEntrada();
  requestAnimationFrame(fotograma);
}

async function arranca() {
  cargaGuarda();
  ajusta();
  await cargaImagenes();
  try { await Promise.race([document.fonts.load('8px "Press Start 2P"'), new Promise(r => setTimeout(r, 2000))]); } catch (e) { /* sin letra propia */ }
  document.getElementById('carga').hidden = true;
  const aPixel = e => { const r = CV.getBoundingClientRect(); return [(e.clientX - r.left) * PAN.W / r.width, (e.clientY - r.top) * PAN.H / r.height]; };
  entradaArranca(CV, aPixel);
  window.addEventListener('resize', ajusta);
  requestAnimationFrame(fotograma);
}
arranca();
