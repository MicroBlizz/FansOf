// Fans of Pop · DIBUJO DE LOS COMPAÑEROS DE PESADILLA DE LA REGIÓN 3 (adaptador; tarea 723): sobre el tablero, las Filas en verde (una banda verde en cada fila
// que ya no necesita toques), la Foto de la solución (aros amarillos en las casillas de la solución, 2 segundos) y la barrita del Caliente o frío (5 rayitas
// de azul a rojo encima del tablero). Sin arte nuevo: solo trazos. Lo llama ppPesPinta (js/comun/mundos/pesadilla-pinta.js); el estado, en
// js/comun/mundos/pesadilla-companeros-r3.js.
'use strict';
const PP_PES_R3_COLOR = Object.freeze({ verde: '#4fc964', foto: '#ffd64a', tinta: '#1a1030', calor: Object.freeze(['#3a8ee6', '#5ab8e8', '#ffd64a', '#ff9a3a', '#ff5a3a']) });
// una fila en verde: banda redondeada de la primera a la última casilla de la forma en esa fila
function ppPesR3PintaFila(c, g, mask, y) {
  const xs = []; for (let x = 0; x < g.n; x++) if (mask[y * g.n + x]) xs.push(x);
  if (!xs.length) return;
  const x0 = xs[0], x1 = xs[xs.length - 1];
  c.save(); c.lineWidth = 5; c.strokeStyle = PP_PES_R3_COLOR.verde; c.fillStyle = 'rgba(79,201,100,0.2)';
  c.beginPath(); c.roundRect(g.x + x0 * g.celda - 4, g.y + y * g.celda + 3, (x1 - x0 + 1) * g.celda + 8, g.celda - 6, g.celda / 2); c.fill(); c.stroke(); c.restore();
}
// una casilla de la Foto: aro amarillo con brillo
function ppPesR3PintaFoto(c, cx, cy, r) {
  c.save(); c.beginPath(); c.arc(cx, cy, r * 1.05, 0, Math.PI * 2); c.fillStyle = 'rgba(255,214,74,0.35)'; c.fill();
  c.lineWidth = 7; c.strokeStyle = PP_PES_R3_COLOR.tinta; c.stroke(); c.lineWidth = 4; c.strokeStyle = PP_PES_R3_COLOR.foto; c.stroke(); c.restore();
}
// la barrita del Caliente o frío: 5 rayitas, encendidas hasta su nivel
function ppPesR3PintaCalor(c, g, nivel) {
  const n = PP_PES_R3.CALOR.tope, ancho = 26, hueco = 5, total = n * ancho + (n - 1) * hueco, x0 = g.x + g.lado / 2 - total / 2, y = g.y - 30;
  c.save();
  for (let k = 0; k < n; k++) {
    c.beginPath(); c.roundRect(x0 + k * (ancho + hueco), y, ancho, 16, 6);
    c.fillStyle = k < nivel ? PP_PES_R3_COLOR.calor[k] : 'rgba(255,255,255,0.35)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = PP_PES_R3_COLOR.tinta; c.stroke();
  }
  c.restore();
}
// lo que se pinta encima del tablero de un nivel de Pesadilla con estos compañeros (nada si no hay ninguno o aún entra el tablero)
function ppPesPintaR3(c, T, t) {
  if (!T.habP || !T.habP.r3 || T.hecho || PP_FX.entrada > 0.02) return;
  const g = ppGeom(T.n), r = g.celda * 0.4;
  for (const y of PP_PES_R3_APP.verdes(T)) ppPesR3PintaFila(c, g, T.mask, y);
  const foto = PP_PES_R3_APP.fotoVista(T, t);
  if (foto) for (const i of foto) { const [cx, cy] = ppCentro(g, i); ppPesR3PintaFoto(c, cx, cy, r); }
  const calor = PP_PES_R3_APP.calor(T);
  if (calor !== null) ppPesR3PintaCalor(c, g, calor);
}
