// Fans of Pop · LA BARRA DE COMPAÑEROS DEL CAMINO (tarea 737, opción 3 «cartitas» que eligió Pepins el 09-12-2026): bajo la barra de corazones,
// una franja amarilla con una cartita de color por hueco del equipo (el compañero y su nombre) y un + en los huecos libres; tocar cualquiera
// abre tu equipo. La llama ppPintaMapa (js/comun/camino/mapa.js) en cada fotograma, solo con el equipo abierto y algún compañero puesto.
'use strict';
const PP_CAMINO_EQUIPO = Object.freeze({ alto: 66, carta: [54, 56], paso: 70,
  colores: ['#ff6ec7', '#38c6e0', '#ffb02e', '#7ad35a', '#ff8a2a'], fondos: ['#ffd9ee', '#d4f5fb', '#fff0c9', '#e4f8d6', '#ffe1c8'], giros: [-4, 3, -2, 4, -3] });
// la cartita k: torcida un poco, con su marco de color; dentro, el compañero o un +
function ppCaminoCarta(c, k, id, x, y, t) {
  const K = PP_CAMINO_EQUIPO, [w, h] = K.carta, col = K.colores[k % 5];
  c.save(); c.translate(x, y); c.rotate((K.giros[k % 5] * Math.PI) / 180);
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.roundRect(-w / 2 - 4, -h / 2, w + 8, h + 8, 14); c.fill();
  if (id) { const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#fff'); g.addColorStop(1, K.fondos[k % 5]); c.fillStyle = g; }
  else c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 12); c.fill();
  c.lineWidth = id ? 5 : 3; c.strokeStyle = id ? col : '#ffc93a'; c.stroke();
  if (id) { ppSlimeRepuestoOImagen(c, id, 0, -2, 18, t, 1); ppTrajePinta(c, id, 0, -2, 18 * 2.1); }
  else ppTexto(c, '+', 0, 1, 34, '#e09a00', 'center', '#fff');
  c.restore();
  if (!id) return;
  const d = ppSlimeDe(id), nombre = tr((d && d.nombre) || id);
  c.font = `700 ${Math.round(13 * PP_LETRA)}px ${PP_FUENTE}`;
  const ancho = Math.min(K.paso - 2, c.measureText(nombre).width + 12);
  c.fillStyle = col; c.beginPath(); c.roundRect(x - ancho / 2, y + h / 2 - 9, ancho, 19, 9.5); c.fill();
  ppTextoCabe(c, nombre, x, y + h / 2 + 0.5, 13, ancho - 8, '#fff', col);
}
// la franja entera; arriba: donde empieza (bajo la barra de corazones). Devuelve los toques (abren tu equipo)
function ppPintaEquipoCamino(c, eq, huecos, arriba, t) {
  const K = PP_CAMINO_EQUIPO, y = arriba + K.alto / 2, { cx, franja: F } = ppCamino();
  c.fillStyle = 'rgba(194,122,0,0.35)'; c.beginPath(); c.roundRect(F.x, arriba + 4, F.w, K.alto, 22); c.fill();
  const g = c.createLinearGradient(0, arriba, 0, arriba + K.alto); g.addColorStop(0, '#fff8dc'); g.addColorStop(1, '#ffe9a6');
  c.fillStyle = g; c.beginPath(); c.roundRect(F.x, arriba, F.w, K.alto, 22); c.fill();
  c.lineWidth = 4; c.strokeStyle = '#ffc93a'; c.beginPath(); c.roundRect(F.x + 2, arriba + 2, F.w - 4, K.alto - 4, 20); c.stroke();
  const toques = [];
  for (let k = 0; k < huecos; k++) {
    const x = cx + (k - (huecos - 1) / 2) * K.paso;
    ppCaminoCarta(c, k, eq[k], x, y, t);
    toques.push({ x, y, r: 30, f: () => { play('select'); ppVentanaCompaneros('equipo'); } });
  }
  return toques;
}
