// Fans of Pop · DIBUJO DE LOS COMPAÑEROS DE PESADILLA DE LA REGIÓN 2 (adaptador; tarea 152, nodo B3c): sobre el tablero, la cuenta de la Bola de
// cristal («Mínimo: N»), las X del Descarte, los números de tu mejor intento (Repetición) y las casillas de la Vista previa (naranja: se
// levantaría; azul: se hundiría). Sin arte nuevo: solo trazos. Lo llama ppPintaSala (js/comun/dibujo/pintar.js) tras el tablero; el estado, en
// js/comun/mundos/pesadilla-companeros.js y el dedo, en js/comun/mundos/pesadilla-vista.js.
'use strict';
const PP_PES_COLOR = Object.freeze({ sube: '#ff8a2a', baja: '#3a8ee6', tacha: '#e0344a', intento: '#1f9ea0', tinta: '#1a1030' });
// la X roja del Descarte sobre una burbuja
function ppPesPintaTacha(c, cx, cy, r) {
  c.save(); c.beginPath(); c.arc(cx, cy, r * 0.95, 0, Math.PI * 2); c.fillStyle = 'rgba(26,16,48,0.35)'; c.fill();
  c.lineCap = 'round'; const k = r * 0.5;
  for (const [color, ancho] of [[PP_PES_COLOR.tinta, 11], [PP_PES_COLOR.tacha, 6]]) {
    c.lineWidth = ancho; c.strokeStyle = color; c.beginPath(); c.moveTo(cx - k, cy - k); c.lineTo(cx + k, cy + k); c.moveTo(cx + k, cy - k); c.lineTo(cx - k, cy + k); c.stroke();
  }
  c.restore();
}
// el número de tu mejor intento, en un aro
function ppPesPintaNumero(c, cx, cy, r, n) {
  c.save(); c.beginPath(); c.arc(cx, cy, r * 0.62, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill();
  c.lineWidth = 5; c.strokeStyle = PP_PES_COLOR.intento; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
  ppTexto(c, String(n), cx, cy + 1, 26, PP_PES_COLOR.tinta, 'center', '#ffffff'); c.restore();
}
// una casilla de la vista previa: aro del color de lo que le pasaría y una flecha (arriba: se levanta; abajo: se hunde)
function ppPesPintaVista(c, cx, cy, r, sube) {
  const col = sube ? PP_PES_COLOR.sube : PP_PES_COLOR.baja, s = sube ? -1 : 1;
  c.save(); c.beginPath(); c.arc(cx, cy, r * 1.05, 0, Math.PI * 2); c.fillStyle = col + '55'; c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
  c.beginPath(); c.moveTo(cx - r * 0.3, cy - s * r * 0.15); c.lineTo(cx + r * 0.3, cy - s * r * 0.15); c.lineTo(cx, cy + s * r * 0.3); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = PP_PES_COLOR.tinta; c.stroke(); c.restore();
}
// el rótulo de la cuenta: «Mínimo: N» (con el núcleo demasiado grande, «Mínimo: N o menos»: solo se sabe una cota)
function ppPesPintaBola(c, T, g) {
  const a = PP_PES_APP.analisis(T); if (!T.sol.size) return;
  ppTexto(c, a.exacto ? tr('Mínimo: {n}', { n: a.minimo }) : tr('Mínimo: {n} o menos', { n: a.minimo }), g.x + g.lado, g.y - 16, 24, '#fff', 'right', PP_PES_COLOR.tinta);
}
// lo que se pinta encima del tablero de un nivel de Pesadilla con estos compañeros (nada si no hay ninguno o aún entra el tablero)
function ppPesPinta(c, T, t) {
  PP_PES_LOLA.pinta(c, T, t);   // la regla de la Pesadilla del Valle: la demostración de Lola y las marcas del damero (pesadilla-lola.js, tarea 574)
  ppPesPintaR3(c, T, t);   // los de la región 3: filas en verde, la Foto de la solución y la barrita del Caliente o frío (js/comun/mundos/pesadilla-pinta-r3.js)
  if (!T.habP || !T.habP.r2 || T.hecho || PP_FX.entrada > 0.02) return;
  const E = T.habP.r2, g = ppGeom(T.n), r = g.celda * 0.4;
  if (PP_PES_APP.quien(T, 'pBola')) ppPesPintaBola(c, T, g);
  if (PP_PES_APP.quien(T, 'pDescarte')) { PP_PES_APP.analisis(T); for (const i of E.marcas) { const [cx, cy] = ppCentro(g, i); ppPesPintaTacha(c, cx, cy, r); } }
  if (E.repite.length) {
    E.repite.forEach((i, k) => { const [cx, cy] = ppCentro(g, i); ppPesPintaNumero(c, cx, cy, r, k + 1); });
    ppTexto(c, tr('Tu mejor intento'), g.x, g.y - 16, 22, '#fff', 'left', PP_PES_COLOR.tinta);
  }
  for (const v of PP_VISTA.celdas(T)) { const [cx, cy] = ppCentro(g, v.i); ppPesPintaVista(c, cx, cy, r, v.sube); }
}
