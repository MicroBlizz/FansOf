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
// la barra de estrellas (tarea 798): de pie a la derecha del tablero, en el hueco entre la bandeja y el borde (Pepins eligió la C del boceto),
// una cápsula que se vacía de arriba abajo, partida en tres trozos con cada estrella sobre el suyo (la de abajo no se apaga nunca). La que
// estás a punto de perder late sus últimos segundos y, cuando no corre, encima sale un redondel de pausa. Los duelos van en tableros de 4 a 6
// (siempre 440 de lado, ppLadoTablero): el hueco es el mismo en todos
function ppDcPintaBarra(c, T, t) {
  const N = T.nim, B = PP_DUELO_ESTRELLAS, v = B.valor(N.barra), g = ppGeomBase(T.n), w = 14, alto = g.lado - 40;
  const x = Math.min(PP_V.W - 14, g.x + g.lado + 36), abajo = g.y + 20 + alto, parada = ppDcParada(N);
  c.save(); c.translate(x, abajo); c.rotate(-Math.PI / 2); ppDcPintaCapsula(c, 0, -w / 2, alto, w, Math.max(w, alto * v / 3)); c.restore();
  c.save(); c.lineWidth = 3; c.strokeStyle = '#5a2a4a';
  for (let k = 1; k < 3; k++) { const y = abajo - alto * k / 3; c.beginPath(); c.moveTo(x - w / 2 + 2, y); c.lineTo(x + w / 2 - 2, y); c.stroke(); }
  c.restore();
  const q = B.queda(N.barra), late = !parada && q !== null && q <= PP_CFG.dueloCruz.avisoSeg, k0 = Math.ceil(v) - 1;
  for (let k = 0; k < 3; k++) ppEstrella(c, x, abajo - alto * (k + 0.5) / 3, k === k0 && late ? 24 * (1.12 + Math.sin(t * 12) * 0.12) : 24, v > k);
  if (parada) ppDcPintaParada(c, x, g.y + 2);
}
// la cápsula, como los medidores de Rouflage pero vaciándose: borde oscuro, fondo hundido y el relleno de color con brillo. Se pinta tumbada
// (de pie, girada); el degradado va fijo (rosa al principio, oro al final): al vaciarse, se van los colores de las estrellas que pierdes
function ppDcPintaCapsula(c, x, top, w, h, lleno) {
  c.save();
  c.fillStyle = 'rgba(60,20,50,0.55)'; c.beginPath(); c.roundRect(x, top, w, h, h / 2); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#ff6eb5'); g.addColorStop(0.5, '#ff8a2a'); g.addColorStop(1, '#ffd64a');
  c.fillStyle = g; c.beginPath(); c.roundRect(x, top, lleno, h, h / 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.roundRect(x + h / 4, top + 3, Math.max(0, lleno - h / 2), h / 4, h / 8); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#5a2a4a'; c.beginPath(); c.roundRect(x, top, w, h, h / 2); c.stroke();
  c.restore();
}
// el redondel azul de pausa encima de la barra: está parada (sin texto: se entiende sin leer)
function ppDcPintaParada(c, cx, cy) {
  c.save();
  c.fillStyle = '#3a8ee6'; c.beginPath(); c.arc(cx, cy, 13, 0, Math.PI * 2); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = '#fff'; c.fillRect(cx - 5, cy - 6, 4, 12); c.fillRect(cx + 1, cy - 6, 4, 12);
  c.restore();
}
// la primera línea de la regla del duelo según su tipo (la segunda, «pierde quien haga pop en la última», es la de siempre: ppReglaDuelo)
const PP_DC_REGLA = Object.freeze({ filas: 'Una sola fila por turno', tramo: 'Burbujas seguidas, en fila o en columna', cruz: 'Las que quieras, de una fila o columna' });
// con los jefes del Valle Arcoíris (manías en diagonal, tarea 152)
const PP_DC_REGLA_DIAG = Object.freeze({ tramo: 'Seguidas, en fila, columna o diagonal', cruz: 'Las que quieras, de una fila, columna o diagonal' });
