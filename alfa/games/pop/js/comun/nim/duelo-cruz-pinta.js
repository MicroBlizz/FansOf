// Fans of Pop · DUELOS NUEVOS (dibujo; tarea 486, ADR 266): la línea en juego (fila, columna o tramo que llevas, la cruz de la primera
// burbuja en 'cruz' y la jugada del rival) y la barra de 3 estrellas de arriba, que se vacía en tu turno. La lógica, en js/comun/nim/duelo-cruz.js.
'use strict';
// una cápsula alrededor de unas celdas que están en la misma fila o columna
function ppDcCapsula(c, g, celdas, color, t) {
  if (ppDcEsDiagonal(g.n, celdas)) { ppDcCapsulaDiagonal(c, g, celdas, color, t); return; }
  const xs = celdas.map(i => i % g.n), ys = celdas.map(i => Math.floor(i / g.n));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  c.save(); c.lineWidth = 6; c.strokeStyle = color; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
  c.beginPath(); c.roundRect(g.x + x0 * g.celda + 2, g.y + y0 * g.celda + 2, (x1 - x0 + 1) * g.celda - 4, (y1 - y0 + 1) * g.celda - 4, g.celda / 2); c.stroke(); c.restore();
}
// ¿van en diagonal? (dos o más celdas sin fila ni columna repetida)
function ppDcEsDiagonal(n, celdas) {
  return celdas.length > 1 && new Set(celdas.map(i => i % n)).size === celdas.length && new Set(celdas.map(i => Math.floor(i / n))).size === celdas.length;
}
// la cápsula girada que va de la primera a la última celda de una diagonal
function ppDcCapsulaDiagonal(c, g, celdas, color, t) {
  const orden = celdas.slice().sort((a, b) => a - b), [x0, y0] = ppCentro(g, orden[0]), [x1, y1] = ppCentro(g, orden[orden.length - 1]);
  const largo = Math.hypot(x1 - x0, y1 - y0), r = g.celda * 0.48;
  c.save(); c.lineWidth = 6; c.strokeStyle = color; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
  c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate(Math.atan2(y1 - y0, x1 - x0));
  c.beginPath(); c.roundRect(-largo / 2 - r, -r, largo + 2 * r, 2 * r, r); c.stroke(); c.restore();
}
// todas las celdas de la forma en la fila y en la columna de i (la cruz de la primera burbuja en 'cruz'), y sus diagonales si el jefe juega en diagonal
function ppDcCruzDe(T, i) {
  const x = i % T.n, y = Math.floor(i / T.n), fila = [], col = [], d1 = [], d2 = [];
  for (let k = 0; k < T.n; k++) { fila.push(y * T.n + k); col.push(k * T.n + x); }
  if (!(T.nim && T.nim.dm && T.nim.dm.diagonal)) return [fila, col];
  for (let k = -T.n; k <= T.n; k++) {
    if (x + k >= 0 && x + k < T.n && y + k >= 0 && y + k < T.n) d1.push((y + k) * T.n + x + k);
    if (x - k >= 0 && x - k < T.n && y + k >= 0 && y + k < T.n) d2.push((y + k) * T.n + x - k);
  }
  return [fila, col, d1, d2].filter(l => l.length > 1);
}
// el tramo que vas deslizando: la cápsula y un velo dorado sobre cada burbuja que se va a reventar al soltar
function ppDcPintaTramo(c, g, celdas, t) {
  c.save(); c.fillStyle = 'rgba(255,214,74,0.45)'; c.strokeStyle = '#ffd64a'; c.lineWidth = 5;
  for (const i of celdas) { const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.42, 0, Math.PI * 2); c.fill(); c.stroke(); }
  c.restore();
  ppDcCapsula(c, g, celdas, '#ffd64a', t);
}
// lo que se marca en el tablero de un duelo nuevo (lo llama ppPintaFilaNim, js/comun/nim/nimnivel.js)
function ppDcPintaLinea(c, T, t) {
  const N = T.nim, g = ppGeom(T.n), oro = '#ffd64a';
  if (N.fin) return;
  if (N.turno !== 'yo') { if (N.rivalEsta && N.rivalEsta.length) ppDcCapsula(c, g, N.rivalEsta, '#8a8aa8', t); return; }
  if (N.arrastre) { ppDcPintaTramo(c, g, N.arrastre.celdas, t); return; }
  if (!N.esta.length) return;
  if (N.esta.length === 1 && N.regla === 'cruz') { for (const l of ppDcCruzDe(T, N.esta[0])) ppDcCapsula(c, g, l, oro, t); return; }
  ppDcCapsula(c, g, N.esta, oro, t);
}
// la barra de estrellas: las 3 estrellas y, debajo, una cápsula que se vacía de derecha a izquierda (la primera estrella no se apaga nunca)
function ppDcPintaBarra(c, barra, x, y) {
  const v = PP_DUELO_ESTRELLAS.valor(barra), w = 112, h = 14, top = y + 18;
  c.save();
  c.fillStyle = 'rgba(110,30,70,0.45)'; c.beginPath(); c.roundRect(x, top, w, h, h / 2); c.fill();
  c.fillStyle = v > 2 ? '#ffd64a' : v > 1 ? '#ff8a2a' : '#ff6eb5';
  c.beginPath(); c.roundRect(x, top, Math.max(h, w * v / 3), h, h / 2); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(x, top, w, h, h / 2); c.stroke();
  c.restore();
  for (let k = 0; k < 3; k++) ppEstrella(c, x + w * (k + 0.5) / 3, y - 4, 30, v > k);
}
// la primera línea de la regla del duelo según su tipo (la segunda, «pierde quien haga pop en la última», es la de siempre: ppReglaDuelo)
const PP_DC_REGLA = Object.freeze({ filas: 'Una sola fila por turno', tramo: 'Burbujas seguidas, en fila o en columna', cruz: 'Las que quieras, de una fila o columna' });
// con los jefes del Valle Arcoíris (manías en diagonal, tarea 152)
const PP_DC_REGLA_DIAG = Object.freeze({ tramo: 'Seguidas, en fila, columna o diagonal', cruz: 'Las que quieras, de una fila, columna o diagonal' });
