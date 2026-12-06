// Fans Of · web · el DIBUJO del asistente (tarea 659): CrazyBunny en holograma y el dron que lo proyecta.
// CrazyBunny es el rey conejo de Fans of Pop en pixel art, dibujado con código, con su cara por piezas (ojos y boca cambian). Los adornos, la zanahoria y el dron, en SVG con código. El dron copia el aspecto del dron de las mascotas de Rouflage (mascotas-vivas4.js) y lleva debajo
// la lente que enciende el haz. Solo devuelve texto HTML y SVG: la pantalla (asistente.js) lo mete en la página y lo mueve con CSS.
'use strict';
const ASISTENTE_DIBUJO = (() => {
  const OL = '#20102c';   // el contorno de todos los dibujos de Fans Of (core/js/sistema/utiles.js)
  const camino = (d, color, lw = 2.2, extra = '') => `<path d="${d}" fill="${color}"${lw ? ` stroke="${OL}" stroke-width="${lw}" stroke-linejoin="round"` : ''}${extra}/>`;

  const zanahoriaPiezas = () =>
    camino('M-1 -27 Q-8 -39 -3 -41 Q0 -33 1 -28 Z', '#5cc23a', 1.5) + camino('M1 -27 Q7 -37 3 -40 Q-1 -33 -1 -28 Z', '#47a82f', 1.5)
    + camino('M-6.5 -26 Q0 -30 6.5 -26 L1.3 2 Q0 4 -1.3 2 Z', '#ff8a1f')
    + '<path d="M-4.5 -18 L-1 -17.2 M1 -11 L3.4 -11.6 M-3 -5 L-0.6 -4.6" stroke="#c45a12" stroke-width="1.2"/>';

  // CrazyBunny en pixel art: el rey conejo de Fans of Pop (games/pop/img-liso/sl-reyconejo.png) pasado a píxeles en tonos de holograma
  // y puesto de frente: la mitad izquierda repetida en espejo, con la zanahoria del original a la derecha (Daniel, 06-12). Cada letra es un píxel: # línea oscura, m tono medio, c claro, W blanco; el punto es vacío. La cara va aparte, por piezas.
  const COLOR = { '#': '#083a48', m: '#2fa9bf', c: '#6fdcef', W: '#b4fbff' };
  const PIXELES = [
    '............####..............####............',
    '...........######............######...........',
    '..........##cccc##..........##cccc##..........',
    '.........##cWWWWc##........##cWWWWc##.........',
    '........##mWWWWWWm##......##mWWWWWWm##........',
    '........##cWWcccWW##..##..##WWcccWWc##........',
    '........##WWWcccWWm#.####.#mWWcccWWW##........',
    '........##cWWccccm####mm####mccccWWc##........',
    '........##mWWcccc#c########c#ccccWWm##........',
    '.........##WWcccc#m###mm###m#ccccWW##.........',
    '.........##cWccccc#cmmccmmc#cccccWc##.........',
    '.........##mWccccWmccccccccmWccccWm##.........',
    '..........##WWccccmmccccccmmccccWW##..........',
    '..........##cWccccc########cccccWc##..........',
    '...........##cWcWWWccccccccWWWcWc##...........',
    '...........##mWWWWWWWWWWWWWWWWWWm##...........',
    '...........##cWWWWWWWWWWWWWWWWWWc##...........',
    '..........##cWWWWWWWWWWWWWWWWWWWWc##..........',
    '.........##cWWWWWWWWWWWWWWWWWWWWWWc##.........',
    '.........##WWWWWWWWWWWWWWWWWWWWWWWW##.........',
    '........##cWWWWWWWWWWWWWWWWWWWWWWWWc##....#...',
    '........##WWWWWWWWWWWWWWWWWWWWWWWWWW##.#####..',
    '........#mWWWWWWWWWWWWWWWWWWWWWWWWWWm##m#mmm#.',
    '.......##cWWWWWWWWWWWWWWWWWWWWWWWWWWc##mmm###.',
    '.......##cWWWWWWWWWWWWWWWWWWWWWWWWWWc#m##mmm##',
    '.......##cWWWWWWWWWWWWWWWWWWWWWWWWWWc#mmm####.',
    '.......##mWWWWcccWWWWWWWWWWWWcccWWWWm#cccm##..',
    '........##WWWWccccWWWWWWWWWWccccWWWW##mccmm#..',
    '........##cWWWccccWWWWWWWWWWccccWWWc##mcmmm#..',
    '.........##WWWWcccWWWWWWWWWWcccWWWW##.ccmm##..',
    '.........##mWWWWWWWWWWWWWWWWWWWWWWm##.ccmm#...',
    '.........####mccWWWWWWWWWWWWWWccm####.cmmm#...',
    '........#########mccWWWWWWccm#########mm##....',
    '........##############################m##.....',
    '........######m################m#########.....',
    '.......#####cWWWc##mm####mm##cWWWc#####.......',
    '......#####mWWWWW############WWWWWm#####......',
    '.....#######WWWWW##mmmmmmmm##WWWWW#######.....',
    '....######c#mWWWc#cWWWWWWWWc#cWWWm#c######....',
    '..####m###cm##m####mcWWWWcm####m##mc###m####..',
    '.####m####cWcmm##mcm#mWWm#mcm##mmcWc####m####.',
    '###mmm#####WWWm#cWcWc#mm#cWcWc#mWWW#####mmm###',
    '###mm######cWW##cccccm##mccccc##WWc######mm###',
    '.###########WW#mWcccWc##cWcccWm#WW###########.',
    '..###########c#mWcccWm##mWcccWm#c###########..',
    '...##....#######ccccc####ccccc#######....##...',
    '.............####ccc######ccc####.............',
    '...............################...............',
    '.................###......###.................'
  ];
  const ANCHO = PIXELES[0].length, ALTO = PIXELES.length, MARGEN = (ALTO - ANCHO) / 2;   // el cuadro es cuadrado: margen a los lados
  // Las piezas de la cara: [columna, fila, filas de píxeles]. Los ojos van en (17, 22) y (25, 22); la nariz en (22, 25); la boca en (19, 26).
  const espejo = filas => filas.map(f => [...f].reverse().join(''));
  const OJOS = {
    loco: ['.##.', '#W##', '####', '.##.'],
    cerrados: ['....', '....', '#..#', '.##.'],
    cachorrito: ['.###.', '#WW##', '#W###', '####W', '.###.'],
    triste: ['#...', '.##.', '####', '.##.'],
    bostezo: ['....', '....', '####', '....'],
  };
  const BOCAS = {
    risa: ['.######.', '.#mmmm#.', '..####..'],
    masca: ['..####..', '..#mm#..', '...##...'],
    bostezo: ['...##...', '..#mm#..', '..#mm#..', '...##...'],
    triste: ['..####..', '.#....#.'],
    base: ['.#....#.', '..####..'],
  };
  /** Los píxeles de unas filas como un camino SVG por color, juntando los seguidos de cada fila. */
  function caminos(filas, x0 = 0, y0 = 0) {
    const d = {};
    filas.forEach((fila, y) => {
      for (let x = 0; x < fila.length;) {
        const c = fila[x]; let n = 1;
        while (fila[x + n] === c) n++;
        if (COLOR[c]) d[c] = (d[c] || '') + `M${x0 + x} ${y0 + y}h${n}v1h-${n}z`;
        x += n;
      }
    });
    return Object.keys(d).map(c => `<path d="${d[c]}" fill="${COLOR[c]}"/>`).join('');
  }
  const pieza = (zona, nombre, dentro) => `<g class="cb-pieza" data-${zona}="${nombre}">${dentro}</g>`;
  function ojos(nombre) {
    const f = OJOS[nombre], gordo = f[0].length > 4 ? 1 : 0;   // los de cachorrito son un píxel más grandes
    return pieza('ojos', nombre, caminos(f, 17 - gordo, 22 - gordo) + caminos(espejo(f), 25, 22 - gordo));
  }
  /** CrazyBunny: el cuerpo en píxeles y todas las caras posibles (el CSS enseña solo la de data-ojos y data-boca). */
  function conejo() {
    return `<div class="cb-conejo" data-ojos="loco" data-boca="risa"><svg class="cb-cuerpo" viewBox="${-MARGEN} 0 ${ALTO} ${ALTO}" shape-rendering="crispEdges" aria-hidden="true">`
      + caminos(PIXELES) + caminos(['##'], 22, 25)
      + Object.keys(BOCAS).map(n => pieza('boca', n, caminos(BOCAS[n], 19, 26))).join('') + Object.keys(OJOS).map(ojos).join('')
      + `</svg><svg class="cb-extra" viewBox="0 0 640 640" aria-hidden="true">${gorro()}${calabaza()}</svg>`
      + '<div class="cb-zetas"><b>z</b><b>Z</b></div></div>';
  }
  /** Qué parte de CrazyBunny hay en el punto (x, y) del cuadro, en tantos por uno: corona, oreja, zanahoria, barriga o cabeza (null fuera). */
  function parte(x, y) {
    const col = x * ALTO - MARGEN, fila = y * ALTO;
    const entre = (v, a, b) => v >= a && v <= b;
    if (entre(fila, 5, 13) && entre(col, 17, 28)) return 'corona';
    if (entre(fila, 0, 14) && (entre(col, 8, 19) || entre(col, 26, 37))) return 'oreja';
    if (entre(col, 38, 46) && entre(fila, 19, 35)) return 'zanahoria';
    if (entre(col, 12, 33) && entre(fila, 35, 46)) return 'barriga';
    if (entre(col, 7, 38) && entre(fila, 14, 34)) return 'cabeza';
    return null;
  }
  // los adornos de las fiestas, dibujados con código encima de la corona (en el lienzo de 640)
  const gorro = () => `<g class="cb-gorro" transform="translate(5 10)"><path d="M240 150 Q300 20 420 60 Q380 90 372 150 Z" fill="#e8343c" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>`
    + `<rect x="226" y="140" width="164" height="34" rx="17" fill="#fff" stroke="${OL}" stroke-width="8"/><circle cx="426" cy="62" r="22" fill="#fff" stroke="${OL}" stroke-width="8"/></g>`;
  const calabaza = () => `<g class="cb-calabaza" transform="translate(5 10)"><path d="M318 62 q-6 -26 14 -36" fill="none" stroke="#3f8f2a" stroke-width="10" stroke-linecap="round"/>`
    + `<ellipse cx="318" cy="118" rx="78" ry="56" fill="#ff8a1f" stroke="${OL}" stroke-width="8"/><path d="M318 64 V172 M276 70 Q260 118 278 168 M360 70 Q376 118 358 168" fill="none" stroke="#c45a12" stroke-width="6"/>`
    + `<path d="M288 110 l14 -16 l14 16 Z M322 110 l14 -16 l14 16 Z M292 136 q26 18 52 0" fill="${OL}"/></g>`;

  /** El dron (aspecto del dron de mascotas de Rouflage): caja con ojo rojo, dos brazos con hélice, patitas y la lente de abajo. */
  function dron() {
    const helice = x => `<g transform="translate(${x} -5.2)"><ellipse class="cb-helice" cx="0" cy="0" rx="4.2" ry="0.7" fill="rgba(220,226,240,.9)" stroke="${OL}" stroke-width="0.6"/></g>`;
    return `<svg class="cb-dron-svg" viewBox="-11 -8 22 15" aria-hidden="true">`
      + `<path d="M-4 -2.4 L-8.6 -4.4 M4 -2.4 L8.6 -4.4" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`
      + `<path d="M-4 -2.4 L-8.6 -4.4 M4 -2.4 L8.6 -4.4" stroke="#3a4258" stroke-width="1.2" stroke-linecap="round"/>`
      + `<path d="M-3 3 L-4 6 M3 3 L4 6" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/>`
      + `<rect class="cb-dron-cuerpo" x="-5" y="-3" width="10" height="6" rx="2.4" fill="#3a4258" stroke="${OL}" stroke-width="0.9"/>`
      + '<rect class="cb-dron-tapa" x="-4.4" y="-2.6" width="8.8" height="1.4" rx="0.7" fill="#596582"/>'
      + '<ellipse cx="1.6" cy="0.4" rx="2.4" ry="2.2" fill="#1b2030"/>'
      + '<ellipse class="cb-dron-ojo" cx="1.6" cy="0.4" rx="1.2" ry="1.2" fill="#ff3b4f"/><circle cx="2" cy="0" r="0.4" fill="#fff"/>'
      + '<ellipse class="cb-lente" cx="0" cy="3.4" rx="1.8" ry="0.8" fill="#7ff3ff"/>'
      + helice(-8.6) + helice(8.6) + '</svg>';
  }

  /** Un corazón para San Valentín. */
  const corazon = () => `<svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17 C-6 7 2 -4 10 4 C18 -4 26 7 10 17 Z" fill="#ff5c8a" stroke="${OL}" stroke-width="1.2"/></svg>`;
  /** Una zanahoria suelta para la lluvia del secreto «¡CAOS!». */
  const zanahoria = () => `<svg viewBox="-9 -42 18 46" aria-hidden="true">${zanahoriaPiezas()}</svg>`;

  return { conejo, parte, dron, zanahoria, corazon };
})();
if (typeof module !== 'undefined') module.exports = ASISTENTE_DIBUJO;
