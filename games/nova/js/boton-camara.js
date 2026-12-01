// Fans of Nova · BOTÓN CÁMARA de la partida (adaptador, flag nova-3d, ADR 255): un botón redondo arriba a la derecha, bajo el reloj, que pasa de 2D a la cámara fija, a la de cola y vuelve a 2D en plena misión.
// No para la partida ni cocina nada (la carga ya cocinó las dos inclinaciones). Solo sale con el flag y si el aparato da para el 3D (nvGrafPuedeCamara). El ciclo es de NV.Grafico.cicloVista; el cambio, nvCambiaVista.
// Se pinta en el lienzo como el botón de habilidad (nvHabPintaBoton) y se toca igual (nvEntrada lo pregunta antes de mover la nave). Los iconos de las tres vistas, en iconos.js (grupo ui, «cam-…»).
'use strict';
const NV_CAM_ICO = {};   // los dibujos de las tres vistas, hechos una vez
const NV_CAM_COL = '#4ff0ff';
// Dónde está: en unidades del lienzo (u = ancho / 360). Libre del HUD de arriba (barras, rango y reloj), de la barra del jefe, del botón «Ya sé jugar» de la primera misión (guion.js) y del minimapa
function nvCamBoton(W, H, u) { return { x: W - 34 * u, y: 128 * u, r: 22 * u }; }
// El dibujo de una vista
function nvCamIcono(v) { return NV_CAM_ICO[v] || (NV_CAM_ICO[v] = nvIconoCodigo('ui', 'cam-' + v, NV_CAM_COL, 64)); }
function nvCamPintaBoton(c, S, W, H, u) {
  if (!nvGrafPuedeCamara()) return;
  const b = nvCamBoton(W, H, u), v = nvModoVista(S);
  c.save();
  c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.283); c.fillStyle = 'rgba(8,14,40,.85)'; c.fill();
  c.lineWidth = 3 * u; c.strokeStyle = NV_CAM_COL; c.stroke();
  c.lineWidth = 2 * u; c.strokeStyle = '#1a0f2e'; c.beginPath(); c.arc(b.x, b.y, b.r + 1.5 * u, 0, 6.283); c.stroke();
  const k = b.r * 1.45; c.drawImage(nvCamIcono(v), b.x - k / 2, b.y - k / 2, k, k);
  c.textAlign = 'center'; c.font = '800 ' + 9 * u + 'px Baloo 2, sans-serif'; c.fillStyle = '#fff'; c.lineWidth = 3 * u; c.strokeStyle = '#1a0f2e';
  c.strokeText(tr('CÁMARA'), b.x, b.y + b.r + 11 * u); c.fillText(tr('CÁMARA'), b.x, b.y + b.r + 11 * u);
  c.restore();
}
// pointerdown en el lienzo: si cae en el botón, pasa a la vista siguiente y no mueve la nave
function nvCamToque(ev) {
  const S = NVP.S, cv = document.getElementById('nv-canvas');
  if (!S || S.estado !== 'juego' || !nvGrafPuedeCamara()) return false;
  const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * cv.width / r.width, y = (ev.clientY - r.top) * cv.height / r.height;
  const b = nvCamBoton(cv.width, cv.height, cv.width / 360);
  if (Math.hypot(x - b.x, y - b.y) > b.r * 1.3) return false;
  nvCambiaVista(S, NV.Grafico.cicloVista(nvModoVista(S)));
  return true;
}
