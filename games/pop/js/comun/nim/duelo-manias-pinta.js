// Fans of Pop · LAS MANÍAS EN EL DUELO (dibujo; tarea 152, nodo A10b): la línea cerrada del candado (velo rosa y su candado), la burbuja dorada
// que brilla, la nata de las duras que aún aguantan un pop (ppDmUpVisto) y la manía en la cabecera. Todo por código; lo llaman ppPintaFilaNim y ppMarcadorNim
// (js/comun/nim/nimnivel.js). La lógica, js/comun/nim/duelo-manias-juego.js.
'use strict';
// lo que dice la cabecera de cada manía (la tercera línea, bajo la regla)
const PP_DM_TEXTO = Object.freeze({
  tope3: 'Como mucho 3 por turno', minimo2: 'Mínimo 2 por turno, si quedan', candado: 'No repitas su línea: cruzarla sí vale',
  dorada: 'Quien hace pop en la dorada repite', dosfilas: 'Puedes jugar en dos líneas a la vez', alreves: '¡Hoy GANA quien haga pop en la última!',
  duras: 'Las de nata aguantan un pop', rebrote: 'Tras tu turno brota una burbuja (2 veces)',
  planeta: 'Si tocas el planeta, cae su anillo', gemelas: 'Si quitas una gemela, cae su pareja', planetagemelas: 'Planeta y gemelas a la vez',
});
// colores de la región 4: el planeta naranja y las dos parejas de gemelas (rosa y menta; nada de lila ni gris)
const PP_DM_COLOR_PLANETA = '#ffb36b', PP_DM_COLORES_GEMELAS = Object.freeze(['#ff8fc8', '#7fe8d4']);
const PP_DM_AGUJERO_GEMELAS = Object.freeze(['i-agujero-rosa', 'i-agujero-menta']);
// las celdas de una línea por su nombre: f<y> fila, c<x> columna, d<k> diagonal ↘ (k = x - y + n - 1), a<k> diagonal ↙ (k = x + y)
function ppDmCeldasLinea(n, nombre) {
  const k = Number(nombre.slice(1)), t = nombre[0], out = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if ((t === 'f' && y === k) || (t === 'c' && x === k) || (t === 'd' && x - y + n - 1 === k) || (t === 'a' && x + y === k)) out.push(y * n + x);
  }
  return out;
}
// el candado de la línea cerrada: el de peluche del mundo del jefe (img-liso/cd-<mundo>.png, como el camino; Daniel eligió la opción B el
// 02-01-2027, tarea 1092). Mientras no llega, el kawaii de todo Pop (img-liso/candado.svg, tarea 673). Cada uno se pide la primera vez que hace
// falta y se pinta en cuanto llega (el lienzo se repinta cada fotograma); sin navegador (los tests), nada
const PP_DM_CANDADO = { im: null };
function ppDmCandado(c, x, y, s, fondo) {
  const k = s * 1.5, suyo = fondo ? PP_BLOQUEADO.dibujoDeMundo(fondo) : null;
  if (suyo) { c.drawImage(suyo, x - k / 2, y - k / 2, k, k); return; }
  if (!PP_DM_CANDADO.im && typeof Image !== 'undefined') {
    const im = PP_DM_CANDADO.im = new Image();
    im.onerror = () => setTimeout(() => { PP_DM_CANDADO.im = null; }, 1000);   // si falla (la red del móvil), se vuelve a pedir al cabo de 1 s
    im.src = ppDibujoRuta('candado', '.svg');
  }
  const im = PP_DM_CANDADO.im;
  if (im && im.complete && im.naturalWidth) c.drawImage(im, x - k / 2, y - k / 2, k, k);
}
function ppDmPintaCandado(c, T, g) {
  const cand = T.nim.dm.e.cand; if (!cand) return;
  const celdas = ppDmCeldasLinea(T.n, cand).filter(i => T.mask[i]);
  c.save(); c.fillStyle = 'rgba(255,110,181,0.30)';   // velo rosa, nada de lila (tarea 673)
  for (const i of celdas) { const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.46, 0, Math.PI * 2); c.fill(); }
  c.restore();
  const [x, y] = ppCentro(g, celdas[0]); ppDmCandado(c, x - g.celda * 0.36, y - g.celda * 0.32, g.celda * 0.42, T.d ? ppFondoDeNivel(T.d) : null);
}
function ppDmPintaDorada(c, T, g, t) {
  const i = T.nim.dm.e.dorada; if (i === null || i === undefined || !T.up[i]) return;
  const [x, y] = ppCentro(g, i), r = g.celda * 0.4;
  c.save(); c.globalAlpha = 0.55 + Math.sin(t * 5) * 0.2; c.fillStyle = '#ffc22e'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1; c.lineWidth = 5; c.strokeStyle = '#fff3b0'; c.beginPath(); c.arc(x, y, r + 4 + Math.sin(t * 5) * 2, 0, Math.PI * 2); c.stroke();
  c.restore();
}
// la nata: la de nata que aún aguanta un pop se ve como la doble de los niveles (el dibujo de Yoshi con nata, 'b-<color>-doble'):
// el tablero y las caritas la pintan con este `up` (Pepins, 09-12-2026; antes era una nube pintada por código)
const ppDmUpVisto = (T, i) => (T.up[i] === 1 && PP_DM.activo(T.nim) && PP_DM.duraEntera(T.nim, i) ? 2 : T.up[i]);
// ---- planeta y gemelas (tarea 748): todo por código sobre el tablero, con el zoom de ppGeom ----
// la insignia de una esquina de la burbuja: el dibujo de Yoshi si ya ha llegado; si no, un círculo con el color de la manía
function ppDmInsignia(c, k, x, y, lado, col) {
  if (PP_IMG[k]) { ppDibujaEn(c, k, x, y, lado, true); return; }
  c.beginPath(); c.arc(x, y, lado * 0.32, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1a1030'; c.stroke();
}
// la casilla planeta, mientras siga arriba: su dibujo pequeño en la esquina (no tapa el color de la burbuja) y su anillo, con un aro suave
function ppDmPintaPlaneta(c, T, g, t) {
  const d = T.nim.dm, p = d.planeta;
  if (p === null || p === undefined || !T.up[p]) return;
  c.save(); c.lineWidth = 3; c.strokeStyle = PP_DM_COLOR_PLANETA; c.setLineDash([5, 7]); c.globalAlpha = 0.3 + Math.sin(t * 3) * 0.08;
  for (const i of PP_DM_EXPANDE.anillo(T.n, T.mask, p)) {
    if (!T.up[i]) continue;
    const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.46, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
  const [x, y] = ppCentro(g, p); c.save(); c.globalAlpha = 0.95;
  ppIconoEsp(c, 'i-planeta', x + g.celda * 0.2, y - g.celda * 0.2, g.celda * 0.62, PP_DM_COLOR_PLANETA); c.restore();
}
// la línea fina punteada y curva entre dos gemelas
function ppDmPintaUnion(c, g, a, b, col, t) {
  const [ax, ay] = ppCentro(g, a), [bx, by] = ppCentro(g, b), mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay;
  c.save(); c.globalAlpha = 0.6; c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([6, 8]); c.lineDashOffset = -t * 12;
  c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx - dy * 0.18, my + dx * 0.18, bx, by); c.stroke(); c.restore();
}
// una pareja de gemelas: halo y insignia en cada casilla que siga arriba y la línea entre las dos
function ppDmPintaPareja(c, T, g, par, k, t) {
  const col = PP_DM_COLORES_GEMELAS[k % 2], arriba = par.filter(i => T.up[i]);
  if (arriba.length === 2) ppDmPintaUnion(c, g, par[0], par[1], col, t);
  for (const i of arriba) {
    const [x, y] = ppCentro(g, i);
    // solo el aro del color (con relleno la burbuja se veía apagada, casi gris)
    c.save(); c.globalAlpha = 0.8 + Math.sin(t * 3 + k) * 0.12; c.lineWidth = 4; c.strokeStyle = col; c.beginPath(); c.arc(x, y, g.celda * 0.47, 0, Math.PI * 2); c.stroke(); c.restore();
    ppDmInsignia(c, PP_DM_AGUJERO_GEMELAS[k % 2], x + g.celda * 0.2, y - g.celda * 0.2, g.celda * 0.4, col);
  }
}
// VISTA PREVIA: las burbujas que caerían además de las que llevas (aro pulsante del color de la manía). El motor es el que manda; esto solo enseña
function ppDmPintaPrevia(c, T, g, t) {
  const N = T.nim, d = N.dm;
  if (N.turno !== 'yo' || N.fin) return;
  const celdas = [...N.esta, ...(N.arrastre ? N.arrastre.celdas : [])]; if (!celdas.length) return;
  const gem = new Map(); (d.gemelas || []).forEach((par, k) => par.forEach(i => gem.set(i, PP_DM_COLORES_GEMELAS[k % 2])));
  c.save(); c.lineWidth = 6;
  for (const i of PP_DM.extras(N, N.inicio || T.up, celdas)) {
    if (!T.up[i]) continue;
    const [x, y] = ppCentro(g, i);
    c.strokeStyle = gem.get(i) || PP_DM_COLOR_PLANETA; c.globalAlpha = 0.6 + Math.sin(t * 8) * 0.3;
    c.beginPath(); c.arc(x, y, g.celda * (0.46 + Math.sin(t * 8) * 0.03), 0, Math.PI * 2); c.stroke();
  }
  c.restore();
}
// el planeta y las gemelas de la manía (si la lleva)
function ppDmPintaEspacio(c, T, g, t) {
  const d = T.nim.dm; if (!['planeta', 'gemelas', 'planetagemelas'].includes(d.mania)) return;
  ppDmPintaPlaneta(c, T, g, t);
  (d.gemelas || []).forEach((par, k) => ppDmPintaPareja(c, T, g, par, k, t));
  ppDmPintaPrevia(c, T, g, t);
}
// lo que pinta la manía sobre el tablero (lo llama ppPintaFilaNim)
function ppDmPinta(c, T, t) {
  if (!PP_DM.activo(T.nim)) return;
  const g = ppGeom(T.n);
  ppDmPintaDorada(c, T, g, t); ppDmPintaCandado(c, T, g); ppDmPintaEspacio(c, T, g, t);
}
// la manía del jefe en la cabecera, con su color (o nada)
function ppDmFrases(N) {
  const k = N.dm && PP_DM_TEXTO[N.dm.mania];
  return k ? [[tr(k), '#ff8a2a', '#fff']] : [];
}
// la tercera línea de la cabecera
function ppDmCabecera(c, N, R, y) {
  for (const [s, col, borde] of ppDmFrases(N)) ppTextoCabe(c, s, R.x, y, Math.round(R.tam * 0.8), R.ancho, col, borde);
}
