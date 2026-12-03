// Fans Of · paquete games/rouflage/paquetes/juego-2.js (construir, ADR 276): 3 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-2.js.lineas.json
// Fans of Rouflage · MÚSICA PROPIA: las canciones del juego, escritas como partituras para el motor de la serie (core/js/serie/canciones.js
// explica el formato: 16 pasos por compás, grados de la escala, «-» alarga, «.» calla). Estilo de dibujos animados: un escondite de
// puntillas, cómico, nada de terror. Todo se crea con código, sin archivos de sonido.
'use strict';
(() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  Object.assign(TRACKS, {
    // TÍTULO: vibráfono con swing, el cartel de un dibujo animado de detectives torpes
    rfTitulo: mk({
      bpm: 104, tonic: 50, scale: 'maj', prog: [0, 5, 3, 4], swing: 0.18, dv: 0.6,
      pad: { wave: 'triangle', vol: 0.26, lp: 1400, att: 0.2 },
      bass: { wave: 'sine', vol: 0.55, seq: 'r . . . f . . . r . . . o . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.', o: '..............x.' },
      lead: { wave: 'sine', bell: true, vol: 0.34, gate: 0.8, min: 0.5, oct: 7, up: 0, seq: [
        '4 . . 2 . 4 . . 5 . 4 . 2 . . .',
        '2 . . 0 . 2 . . 4 . 2 . 0 . . .',
        '3 . . 1 . 3 . . 5 - - . 3 . . .',
        '4 . 5 . 6 . 5 . 4 - - . . . . .'] } }),
    // TALLER (pintarse): ukelele alegre, pinceladas rápidas y despreocupadas
    rfTaller: mk({
      bpm: 118, tonic: 52, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.7,
      pad: { wave: 'triangle', vol: 0.18, lp: 1800, att: 0.05 },
      bass: { wave: 'triangle', vol: 0.5, seq: 'r . . . r . o . f . . . f . o .' },
      drums: { k: 'x.......x.......', h: 'x.x.x.x.x.x.x.x.', o: '......x.......x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2600, oct: 7, gate: 0.35, seq: '0 . 1 2 . 1 2 3 0 . 1 2 . 3 2 1' },
      lead: { wave: 'triangle', vol: 0.24, gate: 0.55, lp: 3200, oct: 7, up: 0, seq: [
        '4 . 4 . 5 . 4 . 2 - - . 0 . 2 .',
        '3 . 3 . 4 . 3 . 1 - - . 0 . . .',
        '4 . 5 . 7 - - . 5 . 4 . 2 . 4 .',
        '2 . 1 . 0 - - . . . 2 . 4 . . .'] } }),
    // CAZA: de puntillas tras el cazador (pizzicato, bajo que anda, escobillas), con cara de no haber roto un plato
    rfCaza: mk({
      bpm: 96, tonic: 45, scale: 'min', prog: [0, 0, 3, 4], swing: 0.26, dv: 0.55,
      pad: { wave: 'triangle', vol: 0.14, lp: 900, att: 0.3 },
      bass: { wave: 'triangle', vol: 0.62, lp: 700, seq: 'r . . r . . f . o . . o . . f .' },
      drums: { h: 'x.x.x.x.x.x.x.x.', s: '............x...', o: '......x.........' },
      lead: { wave: 'sine', vol: 0.26, gate: 0.45, oct: 7, up: 0, att: 0.004, seq: [
        '4 5 - . . . 4 5 - . . . 0 . 1 .',
        '2 3 - . . . 2 3 - . . . 4 - - .',
        '5 - . 4 . 3 . 2 . 3 . 4 . . . .',
        '0 . . . 1 2 . . 3 - - . 2 . 0 .'] } }),
    // RECTA FINAL: la misma persecución, pero ya corriendo (bombo, bajo cuadrado y más prisa)
    rfRecta: mk({
      bpm: 122, tonic: 45, scale: 'min', prog: [0, 0, 3, 4], swing: 0.16, dv: 0.85,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 900, att: 0.08 },
      bass: { wave: 'square', vol: 0.4, lp: 650, seq: 'r . r . r . f . o . o . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2800, oct: 7, gate: 0.3, seq: '0 . 2 . 0 . 2 . 1 . 2 . 3 . 2 .' },
      lead: { wave: 'square', vol: 0.17, gate: 0.5, lp: 2600, oct: 7, up: 0, seq: [
        '4 5 - . . . 4 5 - . . . 0 . 1 .',
        '2 3 - . . . 2 3 - . . . 4 - - .',
        '5 - . 4 . 3 . 2 . 3 . 4 . . . .',
        '0 . . . 1 2 . . 3 - - . 2 . 0 .'] } }),
    // VICTORIA: fanfarria corta de dibujos animados; luego vuelve el título
    rfWin: mk({
      bpm: 132, tonic: 50, scale: 'maj', prog: [0, 3, 0], dv: 0.9, once: true, next: 'rfTitulo',
      pad: { wave: 'triangle', vol: 0.3, lp: 1800, att: 0.03 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . . . r . . . f . . . r . . .' },
      drums: { k: 'x...x...x...x...', c: 'x.......x.......', h: '..x...x...x...x.' },
      lead: { wave: 'sine', bell: true, vol: 0.36, gate: 0.9, min: 0.3, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 7 - - . 4 . 7 - - .',
        '5 . 4 . 2 . 5 - - . 4 . 2 . . .',
        '0 . 4 . 7 - - - - - - - - - - -'] } }),
    // LAS BACKROOMS · TALLER: escala de tonos enteros (la de los sueños en los dibujos animados), un piano de juguete que gotea en pasillos vacíos
    rfBkTaller: mk({
      bpm: 86, tonic: 52, scale: 'wt', prog: [0, 0, 1, 0], dv: 0.5,
      pad: { wave: 'triangle', vol: 0.3, lp: 900, att: 0.8 },
      bass: { wave: 'sine', vol: 0.5, seq: 'r . . . . . . . r . . . . . f .' },
      drums: { h: 'x.......x.......', o: '............x...' },
      lead: { wave: 'sine', bell: true, vol: 0.3, gate: 1.2, min: 0.7, oct: 6, up: 0, seq: [
        '0 . . . 2 . . . 4 . . . 2 . . .',
        '3 . . . 1 . . . . . . . 5 . . .',
        '4 . . 2 . . 0 . . . 3 . . . . .',
        '1 . . . . . 2 . . . . . 0 . . .'] } }),
    // LAS BACKROOMS · CAZA: un órgano desafinado que anda de puntillas por pasillos que se repiten; inquietante pero de dibujos animados
    rfBkCaza: mk({
      bpm: 100, tonic: 43, scale: 'hmin', prog: [0, 0, 3, 5], swing: 0.22, dv: 0.5,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 600, att: 0.5 },
      bass: { wave: 'square', vol: 0.4, lp: 480, seq: 'r . . r . . o . r . . r . . f .' },
      drums: { h: 'x.x.x.x.x.x.x.x.', t: '......x.........', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.15, det: 18, lp: 1500, gate: 0.5, oct: 7, up: 0, att: 0.02, seq: [
        '0 . 1 . 0 . -1 . 0 - - . . . 3 2',
        '1 . 2 . 1 . 0 . -1 - - . . . . .',
        '3 . 4 . 3 . 2 . 1 . 0 . -1 . 0 .',
        '0 . . . 7 - - . 6 . 5 . 4 . 3 .'] } }),
    // LAS BACKROOMS · RECTA FINAL: el mismo órgano, pero corriendo por los pasillos
    rfBkRecta: mk({
      bpm: 126, tonic: 43, scale: 'hmin', prog: [0, 0, 3, 5], swing: 0.14, dv: 0.85,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 800, att: 0.08 },
      bass: { wave: 'square', vol: 0.42, lp: 600, seq: 'r . r . r . o . r . r . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2600, oct: 7, gate: 0.3, seq: '0 . 1 . 2 . 1 . 0 . 1 . 3 . 1 .' },
      lead: { wave: 'sawtooth', vol: 0.16, det: 12, lp: 2200, gate: 0.5, oct: 7, up: 0, seq: [
        '0 . 1 . 0 . -1 . 0 - - . . . 3 2',
        '1 . 2 . 1 . 0 . -1 - - . . . . .',
        '3 . 4 . 3 . 2 . 1 . 0 . -1 . 0 .',
        '0 . . . 7 - - . 6 . 5 . 4 . 3 .'] } }),
    // DERROTA: el trombón del «uah uah uaaah»; luego vuelve el título
    rfLose: mk({
      bpm: 84, tonic: 45, scale: 'min', prog: [0, 0], dv: 0.8, once: true, next: 'rfTitulo',
      pad: { wave: 'triangle', vol: 0.2, lp: 900, att: 0.3 },
      drums: { t: '........x.......' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 14, lp: 1100, gate: 0.95, oct: 0, up: 0, att: 0.08, seq: [
        '4 - - - 3 - - - 2 - - - 1 - - -',
        '0 - - - - - - - - - - - . . . .'] } }),
  });
})();

// la canción que debe sonar ahora; las cortas (victoria, derrota) suenan una vez y luego sigue la del título
// PARA COMPARAR (temporal): con el sonido viejo, cada canción nueva se cambia por la que sonaba antes (las del Rumble)
const MUSICA_VIEJA = { rfTitulo: 'menu', rfTaller: 'menu', rfCaza: 'boss0', rfRecta: 'boss0', rfWin: 'win', rfLose: 'lose', rfBkTaller: 'menu', rfBkCaza: 'boss0', rfBkRecta: 'boss0' };
// el tema de cada fase según el mapa: cada mapa trae su `musica: { taller, caza, recta }` (mapa-*.js); si no, los de la estación
const MUSICA_BASE = { taller: 'rfTaller', caza: 'rfCaza', recta: 'rfRecta' };
const temaDe = fase => (typeof MAPA_ACT !== 'undefined' && MAPA_ACT && MAPA_ACT.musica && MAPA_ACT.musica[fase]) || MUSICA_BASE[fase];
let MUSICA = null, MUSICA_PEDIDA = null;
function musica(pedida) {
  MUSICA_PEDIDA = pedida;
  const n = AUDIO.viejo ? MUSICA_VIEJA[pedida] || pedida : pedida, T = TRACKS[n];
  if (typeof J !== 'undefined' && J.fase === 'caza') M.tmT = AUDIO.viejo && J.recta ? 1.2 : 1;      // antes la recta final solo aceleraba la canción del jefe
  MUSICA = T && T.once ? T.next || null : n;
  if (AC && M.bus && M.name !== n) musicSet(n);
}
// cada fotograma: si el audio ya está en marcha (hace falta un primer toque) y no suena lo que toca, se pone
function vigilaMusica() {
  if (!AC || !M.bus || (M.trk && M.trk.once)) return;
  if (M.name !== MUSICA) musicSet(MUSICA);
}

;
// Fans of Rouflage · MÚSICA DE LOS MAPAS: los temas de taller, caza y recta final de cada mapa (el parking, las cloacas, los jardines,
// la urbanización y el hotel; los de la estación y las Backrooms están en musica.js). Mismo formato que core/js/serie/canciones.js y el
// mismo espíritu de dibujos animados: cada mapa con su instrumento y su chiste. Cada mapa los pide en su `musica: { taller, caza, recta }`.
'use strict';
(() => {
  // dos escalas más, solo para estos temas: dórica (la de las comedias de vecinos) y mixolidia (la del country)
  Object.assign(SCALES, { dor: [0, 2, 3, 5, 7, 9, 10], mix: [0, 2, 4, 5, 7, 9, 10] });
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  Object.assign(TRACKS, {
    /* ---------- EL PARKING: serie de policías de los setenta, bajo con wah y teclado funky ---------- */
    rfPkTaller: mk({
      bpm: 96, tonic: 45, scale: 'dor', prog: [0, 3, 0, 3], swing: 0.12, dv: 0.6,
      pad: { wave: 'triangle', vol: 0.18, lp: 900, att: 0.3 },
      bass: { wave: 'sawtooth', vol: 0.36, lp: 500, seq: 'r . . r . . . . r . o . . . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
      lead: { wave: 'sine', bell: true, vol: 0.28, gate: 1, min: 0.5, oct: 7, up: 0, seq: [
        '4 . . . . . 2 . . . 4 . . . . .',
        '5 . . . . . 4 . . . 2 . . . . .',
        '4 . . . . . 6 . . . 5 . . . 4 .',
        '2 . . . . . . . 0 . . . . . . .'] } }),
    rfPkCaza: mk({
      bpm: 104, tonic: 43, scale: 'dor', prog: [0, 0, 3, 4], swing: 0.16, dv: 0.75,
      pad: { wave: 'sawtooth', vol: 0.1, lp: 700, att: 0.2 },
      bass: { wave: 'sawtooth', vol: 0.42, lp: 600, seq: 'r . . r . r . . r . . o . r f .' },
      drums: { k: 'x.....x...x.....', s: '....x.......x...', h: 'x.xxx.x.x.xxx.x.' },
      arp: { wave: 'square', vol: 0.05, lp: 2200, oct: 7, gate: 0.25, seq: '. . 0 . . 1 . . . . 2 . . 1 . .' },
      lead: { wave: 'square', vol: 0.15, gate: 0.4, lp: 1800, oct: 7, up: 0, seq: [
        '0 . . 2 . . 3 . 4 . . . 3 2 . .',
        '0 . . 2 . . 3 . 6 . 5 . 4 . . .',
        '7 . . 6 . . 4 . 3 . . . 2 . 0 .',
        '4 . 4 . 3 . 2 . 0 - - . . . . .'] } }),
    rfPkRecta: mk({
      bpm: 132, tonic: 43, scale: 'dor', prog: [0, 0, 3, 4], swing: 0.08, dv: 0.9, crash: true,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 900, att: 0.05 },
      bass: { wave: 'sawtooth', vol: 0.44, lp: 700, seq: 'r . r r . r . r r . o . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x.xx', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2600, oct: 7, gate: 0.25, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 3 .' },
      lead: { wave: 'square', vol: 0.16, gate: 0.4, lp: 2400, oct: 7, up: 0, seq: [
        '0 . . 2 . . 3 . 4 . . . 3 2 . .',
        '0 . . 2 . . 3 . 6 . 5 . 4 . . .',
        '7 . . 6 . . 4 . 3 . . . 2 . 0 .',
        '4 . 4 . 3 . 2 . 0 - - . . . . .'] } }),

    /* ---------- LAS CLOACAS: una tuba que chapotea, gotas y un poco de niebla ---------- */
    rfClTaller: mk({
      bpm: 80, tonic: 43, scale: 'phr', prog: [0, 0, 1, 0], dv: 0.5,
      pad: { wave: 'triangle', vol: 0.26, lp: 600, att: 0.8 },
      bass: { wave: 'sine', vol: 0.55, seq: 'r . . . . . . . r . . . . . . .' },
      drums: { o: '......x.........', h: '..........x.....' },
      lead: { wave: 'sine', bell: true, vol: 0.26, gate: 0.6, min: 0.4, oct: 14, up: 0, seq: [
        '4 . . . . . . . . . 2 . . . . .',
        '. . . . 3 . . . . . . . 1 . . .',
        '4 . . . . . 5 . . . . . . . . .',
        '. . 2 . . . . . 0 . . . . . . .'] } }),
    rfClCaza: mk({
      bpm: 92, tonic: 43, scale: 'phr', prog: [0, 0, 1, 5], swing: 0.24, dv: 0.6,
      pad: { wave: 'triangle', vol: 0.14, lp: 600, att: 0.4 },
      bass: { wave: 'triangle', vol: 0.56, lp: 600, seq: 'r . . . f . . . r . . . o . . .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.', t: '..............x.' },
      lead: { wave: 'square', vol: 0.18, gate: 0.6, lp: 700, oct: 0, up: 0, att: 0.03, seq: [
        '7 . . 8 7 . . . 4 . . . 5 . 4 .',
        '7 . . 8 7 . . . 9 - - . 8 . 7 .',
        '4 . 5 . 4 . 3 . 1 . . . 0 . 1 .',
        '0 . . . 4 . . . 7 - - - . . . .'] } }),
    rfClRecta: mk({
      bpm: 120, tonic: 43, scale: 'phr', prog: [0, 0, 1, 5], swing: 0.14, dv: 0.85,
      pad: { wave: 'sawtooth', vol: 0.1, lp: 700, att: 0.08 },
      bass: { wave: 'square', vol: 0.4, lp: 500, seq: 'r . r . f . r . r . r . o . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.18, gate: 0.5, lp: 900, oct: 0, up: 7, att: 0.02, seq: [
        '7 . . 8 7 . . . 4 . . . 5 . 4 .',
        '7 . . 8 7 . . . 9 - - . 8 . 7 .',
        '4 . 5 . 4 . 3 . 1 . . . 0 . 1 .',
        '0 . . . 4 . . . 7 - - - . . . .'] } }),

    /* ---------- LOS JARDINES: flauta y pájaros de noche; la caza, un gnomo de jardín de puntillas ---------- */
    rfJdTaller: mk({
      bpm: 100, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], swing: 0.1, dv: 0.5,
      pad: { wave: 'triangle', vol: 0.22, lp: 1600, att: 0.4 },
      bass: { wave: 'triangle', vol: 0.45, seq: 'r . . . . . f . r . . . . . f .' },
      drums: { h: '..x.......x.....' },
      arp: { wave: 'sine', vol: 0.08, oct: 7, gate: 0.4, seq: '0 . 2 . 1 . 2 . 0 . 2 . 1 . 3 .' },
      lead: { wave: 'triangle', vol: 0.24, gate: 0.85, lp: 3600, oct: 7, up: 0, att: 0.04, seq: [
        '4 . . 5 4 . 2 . 4 - - . . . . .',
        '3 . . 4 3 . 1 . 3 - - . . . . .',
        '4 . 5 . 7 . 8 . 7 - - . 5 . 4 .',
        '2 . 4 . 0 - - . 9 8 9 . . . . .'] } }),
    rfJdCaza: mk({
      bpm: 108, tonic: 50, scale: 'maj', prog: [0, 4, 3, 4], swing: 0.22, dv: 0.6,
      pad: { wave: 'triangle', vol: 0.12, lp: 1200, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.55, seq: 'r . . . f . . . r . . . f . o .' },
      drums: { h: 'x...x...x...x...', s: '............x...', o: '..............x.' },
      lead: { wave: 'sine', vol: 0.24, gate: 0.4, oct: 7, up: 0, att: 0.004, seq: [
        '0 . 4 . 7 . . . 6 . 4 . . . . .',
        '1 . 4 . 6 . . . 5 . 4 . . . . .',
        '7 . 6 . 5 . 4 . 3 . 2 . . . . .',
        '4 . . 3 . . 2 . . 1 . . 0 . . .'] } }),
    rfJdRecta: mk({
      bpm: 138, tonic: 50, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.9,
      pad: { wave: 'triangle', vol: 0.12, lp: 1600, att: 0.04 },
      bass: { wave: 'triangle', vol: 0.55, seq: 'r . f . r . f . r . f . r . o .' },
      drums: { k: 'x...x...x...x...', s: '..x...x...x...x.', h: 'xxxxxxxxxxxxxxxx' },
      arp: { wave: 'square', vol: 0.05, lp: 2800, oct: 7, gate: 0.25, seq: '0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 3' },
      lead: { wave: 'triangle', vol: 0.24, gate: 0.6, lp: 3800, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 2 . 4 . 5 . 4 . 2 .',
        '6 . 5 . 4 . 2 . 0 . 2 . 4 - - .',
        '3 . 4 . 5 . 6 . 7 . 6 . 5 . 4 .',
        '4 . 2 . 0 . 2 . 0 - - . . . . .'] } }),

    /* ---------- LA URBANIZACIÓN: sintonía de comedia de vecinos; la caza, el vecino cotilla espiando tras la cortina ---------- */
    rfRsTaller: mk({
      bpm: 112, tonic: 53, scale: 'maj', prog: [0, 5, 1, 4], seven: true, swing: 0.14, dv: 0.6,
      pad: { wave: 'triangle', vol: 0.24, lp: 1600, att: 0.1 },
      bass: { wave: 'sine', vol: 0.55, seq: 'r . . . f . . . r . . . f . o .' },
      drums: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' },
      lead: { wave: 'sine', vol: 0.26, gate: 0.6, oct: 7, up: 0, att: 0.02, seq: [
        '4 . 5 . 6 - - . 4 . . . 2 . . .',
        '5 . 4 . 2 - - . 0 . . . 2 . . .',
        '3 . 4 . 5 - - . 3 . 1 . 3 . . .',
        '4 . . . 2 . . . 4 . 5 . 7 - - .'] } }),
    rfRsCaza: mk({
      bpm: 98, tonic: 50, scale: 'dor', prog: [0, 3, 0, 4], swing: 0.24, dv: 0.55,
      pad: { wave: 'triangle', vol: 0.14, lp: 900, att: 0.3 },
      bass: { wave: 'triangle', vol: 0.6, lp: 700, seq: 'r . o . r . o . r . o . f . o .' },
      drums: { h: 'x.x.x.x.x.x.x.x.', s: '....x.......x...' },
      lead: { wave: 'sine', bell: true, vol: 0.26, gate: 0.5, min: 0.25, oct: 7, up: 0, seq: [
        '0 . . . 2 . . 3 . . 2 . . . . .',
        '0 . . . 2 . . 3 . . 4 . . . . .',
        '5 . . 4 . . 3 . . 2 . . 1 . . .',
        '2 . 2 . . . 0 . . . . . . . . .'] } }),
    rfRsRecta: mk({
      bpm: 128, tonic: 50, scale: 'dor', prog: [0, 3, 0, 4], swing: 0.12, dv: 0.85,
      pad: { wave: 'square', vol: 0.1, lp: 1200, att: 0.05 },
      bass: { wave: 'square', vol: 0.38, lp: 650, seq: 'r . o . r . o . r . o . f . o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.16, gate: 0.5, lp: 2600, oct: 7, up: 0, seq: [
        '0 . . . 2 . . 3 . . 2 . . . . .',
        '0 . . . 2 . . 3 . . 4 . . . . .',
        '5 . . 4 . . 3 . . 2 . . 1 . . .',
        '2 . 2 . . . 0 . . . . . . . . .'] } }),

    /* ---------- EL HOTEL: música de ascensor de lujo; la caza, un jazz de puntillas por el pasillo con el carrito de la limpieza ---------- */
    rfHtTaller: mk({
      bpm: 88, tonic: 51, scale: 'maj', prog: [0, 5, 1, 4], seven: true, swing: 0.16, dv: 0.45,
      pad: { wave: 'sine', vol: 0.3, lp: 1400, att: 0.5 },
      bass: { wave: 'sine', vol: 0.5, seq: 'r . . . . . f . r . . . o . . .' },
      drums: { h: '..x...x...x...x.', o: '..............x.' },
      arp: { wave: 'sine', vol: 0.07, oct: 7, gate: 0.6, seq: '0 . 1 . 2 . 3 . 2 . 1 . 0 . . .' },
      lead: { wave: 'sine', bell: true, vol: 0.3, gate: 1, min: 0.8, oct: 7, up: 0, seq: [
        '6 . . . 4 . . . 2 . . . 4 . . .',
        '5 . . . 3 . . . 1 . . . . . . .',
        '3 . . . 5 . . . 7 . . . 6 . . .',
        '4 . . . 6 . 5 . 4 - - . . . . .'] } }),
    rfHtCaza: mk({
      bpm: 100, tonic: 46, scale: 'dor', prog: [0, 3, 1, 4], seven: true, swing: 0.3, dv: 0.5,
      pad: { wave: 'triangle', vol: 0.2, lp: 1100, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . f . o . f . r . f . o . r .' },
      drums: { h: 'x.x.x.x.x.x.x.x.', o: '......x.......x.' },
      lead: { wave: 'sine', bell: true, vol: 0.27, gate: 0.6, min: 0.3, oct: 7, up: 0, seq: [
        '4 . . 3 . . 2 . . . 0 . . . . .',
        '3 . . 2 . . 1 . . . 3 - - . . .',
        '4 . 5 . 6 . 7 . 6 . 4 . . . . .',
        '2 . . 1 . . 0 . . . . . . . . .'] } }),
    rfHtRecta: mk({
      bpm: 132, tonic: 46, scale: 'dor', prog: [0, 3, 1, 4], seven: true, swing: 0.2, dv: 0.85,
      pad: { wave: 'triangle', vol: 0.16, lp: 1400, att: 0.05 },
      bass: { wave: 'triangle', vol: 0.62, seq: 'r . f . o . f . r . f . o . r .' },
      drums: { k: 'x.......x.......', s: '....x.......x.xx', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.15, gate: 0.5, lp: 2600, oct: 7, up: 0, seq: [
        '4 . . 3 . . 2 . . . 0 . . . . .',
        '3 . . 2 . . 1 . . . 3 - - . . .',
        '4 . 5 . 6 . 7 . 6 . 4 . . . . .',
        '2 . . 1 . . 0 . . . . . . . . .'] } }),
  });
  // PARA COMPARAR (temporal): con el sonido antiguo, estos temas también se cambian por los de antes
  for (const k of ['Pk', 'Cl', 'Jd', 'Rs', 'Ht']) Object.assign(MUSICA_VIEJA, { ['rf' + k + 'Taller']: 'menu', ['rf' + k + 'Caza']: 'boss0', ['rf' + k + 'Recta']: 'boss0' });
})();

;
// Fans of Rouflage · LOS EVENTOS DE CADA MAPA: la «gracia» propia de cada escenario durante la caza (los faros de un coche en el
// parking, la niebla de las cloacas, los aspersores del jardín, el vecino que se asoma, el carrito del hotel). Cada mapa dice cuál
// lleva (`evento` en defineMapa, con su configuración); el evento en sí está en EVENTOS, definido en el archivo de dibujo del mapa.
// El reloj es repetible: en el PvP sale de la semilla de la sala y en todos los navegadores pasa lo mismo a la misma hora de la caza.
// Un evento: { primero, cada, dura (segundos), nuevo(cfg, azar) → estado, empieza(est, azar, k), avanza(est, dt, t), termina(est),
//   focos(est, t) → [{ x, y, dir, ang, largo }] (luces que delatan), visibilidad(est, t) → 0..1 (lo lejos que ven las linternas),
//   pintaSuelo(c, est, t), pintaEncima(c, est, t) (bajo la oscuridad), pintaVelo(c, est, t) (por encima de todo) }
'use strict';

const EVENTOS = {};
const EV = { sie: [], def: null, cfg: null, est: null, t: 0, en: false, tEn: 0, prox: 0, k: 0, azar: Math.random };

// mulberry32: azar repetible a partir de un número (el mismo que usa el PvP para repartir plazas)
const azarDe = semilla => { let a = (semilla | 0) + 91; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// al empezar una partida (semilla: la de la sala en el PvP; al azar en solitario)
function eventosPrepara(semilla) {
  EV.sie = []; EV.def = null; EV.est = null; EV.en = false; EV.t = 0; EV.tEn = 0; EV.k = 0;
  EV.azar = azarDe(semilla === undefined ? (Math.random() * 2147483647) | 0 : semilla + 7);
  // `siempre`: eventos que vigilan toda la caza además del principal (los faros de los coches de un mapa que tiene otra gracia)
  for (const tipo of (MAPA_ACT && MAPA_ACT.siempre) || []) if (EVENTOS[tipo]) EV.sie.push({ def: EVENTOS[tipo], est: EVENTOS[tipo].nuevo({}, EV.azar) });
  const cfg = MAPA_ACT && MAPA_ACT.evento; if (!cfg || !EVENTOS[cfg.tipo]) return;
  EV.def = EVENTOS[cfg.tipo]; EV.cfg = cfg; EV.est = EV.def.nuevo(cfg, EV.azar); EV.prox = EV.def.primero;
}
// cada paso de la caza: arranca el evento cuando toca y lo hace avanzar mientras dura
function eventosAvanza(dt) {
  if (J.fase !== 'caza') return;
  for (const x of EV.sie) x.def.avanza(x.est, dt, 0);
  if (!EV.def) return;
  EV.t += dt;
  if (!EV.en && EV.t >= EV.prox) { EV.en = true; EV.tEn = 0; EV.def.empieza(EV.est, EV.azar, EV.k++); }
  if (EV.en) {
    EV.tEn += dt; EV.def.avanza(EV.est, dt, EV.tEn);
    if (EV.tEn >= EV.def.dura) { EV.en = false; if (EV.def.termina) EV.def.termina(EV.est); EV.prox = EV.t + EV.def.cada; }
  }
}
const eventoFocos = () => [].concat(...EV.sie.map(x => x.def.focos(x.est, 0)), EV.def && EV.en && EV.def.focos ? EV.def.focos(EV.est, EV.tEn) : [], fpFocos());      // (y el FOCO del becario fantasma: fantasma-efectos.js)
const eventoVisibilidad = () => (EV.def && EV.en && EV.def.visibilidad ? EV.def.visibilidad(EV.est, EV.tEn) : 1);
function eventosPintaSuelo(c, t) { if (EV.def && EV.def.pintaSuelo) EV.def.pintaSuelo(c, EV.est, EV.en ? EV.tEn : -1, t); }
function eventosPintaEncima(c, t) { for (const x of EV.sie) x.def.pintaEncima(c, x.est, 0, t); if (EV.def && EV.def.pintaEncima) EV.def.pintaEncima(c, EV.est, EV.en ? EV.tEn : -1, t); }
function eventosPintaVelo(c, t) { if (EV.def && EV.def.pintaVelo) EV.def.pintaVelo(c, EV.est, EV.en ? EV.tEn : -1, t); }      // por encima de la oscuridad (la niebla)

// ¿alumbra algún foco de evento el punto (x, y)? (dentro del cono y sin muro en medio)
function focoAlumbra(x, y) {
  for (const f of eventoFocos()) {
    const d = lejos(f.x, f.y, x, y); if (d > f.largo) continue;
    if (Math.abs(giro(f.dir, Math.atan2(y - f.y, x - f.x))) > f.ang) continue;
    if (seVen(f.x, f.y, x, y)) return true;
  }
  return false;
}
// el abanico de un foco, para recortarlo de la oscuridad (como el de una linterna)
function abanicoFoco(f, pts) {
  pts.length = 0; pts.push(f.x, f.y);
  const n = 24;
  for (let k = 0; k <= n; k++) {
    const a = f.dir - f.ang + (2 * f.ang * k) / n, dx = Math.cos(a), dy = Math.sin(a);
    let d = rayo(f.x, f.y, dx, dy, f.largo);
    if (RAYO.cara && dy < -0.08) d = Math.min(f.largo, d + Math.min(76, 62 / -dy));
    pts.push(f.x + dx * d, f.y + dy * d);
  }
  return pts;
}

/* ---------- lo que un evento le puede hacer a alguien ---------- */
// ¿hay algún infiltrado (un colado que sigue en juego, quieto o no) a menos de `r` píxeles de (x, y)? Los eventos que «se quedan encendidos» lo usan de pista
const infiltradoCerca = (x, y, r) => J.camaleones.some(k => !k.fuera && lejos(x, y, k.x, k.y) < r);
// ¿pasa alguien (el que sea) andando a menos de `r` píxeles de la caja `p` ({ x0, y0, x1, y1 })? Es lo que enciende una alarma
const alguienPasa = (p, r) => J.entes.find(e => !e.fuera && !e.congelado && (e.moviendo || Math.hypot(e.vx, e.vy) > 0.1) && e.x > p.x0 - r && e.x < p.x1 + r && e.y > p.y0 - r && e.y < p.y1 + r);

// ¿le toca a este personaje lo que pasa aquí? Solo a los que lleva este navegador: yo y, si soy el anfitrión (o juego solo), la máquina
const eventoLeToca = e => !e.fuera && !e.remoto && (e.jugador || (e.bot && (!J.pvp || rfpSoyAnfitrion())));
// el agua estropea la pintura de alguien (de 0 a 1), sin quitársela de golpe: los tonos se le corren y, de vez en cuando, un churrete baja arrastrado
function lavaPiel(e, cuanto) {
  if (!e.pctx) return;
  const sem = Math.random() * 1e6, az = k => hash2(sem, k, 3);
  for (let p = 0; p < 3; p++) desgasta(e, k => az(k + p * 997), 6, 7, 22 * cuanto + 8);
  arrastraAbajo(e, Math.round(3 + cuanto * 6), az);
  e.pz = null;
}
// un colado al que le ha pasado algo (lavado, empujado): se descongela y tiene que volver a pintarse; los bots lo hacen solos
function eventoMolesta(e, texto) {
  if (!e.congelado) return;
  descongela(e);
  if (e.jugador) { avisa(texto, 'malo'); play('pop'); fxTexto(e.x, e.y - 70, tr('¡Ay!'), '#fff6ea'); }
  else if (e.bot) { e.bot.estado = 'pintar'; e.bot.t = 0; e.bot.tPinta = rand(1.5, 3.5); e.pintado = false; }
}
