// Fans of Pop · MUNDO DE NIEVE, el CEO Papá Noel en su nivel (tarea 1018): su dibujo asomado sobre el tablero y su barra de vida en la cabecera,
// que baja con cada burbuja. Solo pinta; los tres tableros los llevan evento-juego.js y evento-niveles.js.
'use strict';
// la vida que le queda, de 0 a 1: los tableros que faltan más lo que queda levantado de este
function ppEventoVida(T) {
  const total = T.d.need.reduce((a, b) => a + b, 0), quedan = T.up.reduce((a, b) => a + b, 0);
  return (T.d.fases - T.d.fase - 1 + Math.min(1, quedan / total)) / T.d.fases;
}
function ppEventoPintaVida(c, T, aviso) {
  const w = aviso.ancho, h = 20, x = aviso.x - w / 2, y = aviso.y - h / 2;
  c.save();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
  const v = ppEventoVida(T);
  if (v > 0) { c.fillStyle = '#e8434f'; c.beginPath(); c.roundRect(x + 3, y + 3, Math.max(h - 6, (w - 6) * v), h - 6, (h - 6) / 2); c.fill(); }
  c.restore();
}
// asomado por encima del tablero, sin tapar burbujas; tiembla más cuando le queda poco
function ppEventoPintaJefe(c, T, t) {
  if (!T.d || !(T.d.fases > 1)) return;
  const im = PP_IMG['ev-ceo-navidad']; if (!im) return;
  const g = ppGeom(T.n), alto = 124, ancho = alto * im.width / im.height;
  const tiembla = ppEventoVida(T) < 0.34 ? Math.sin(t * 40) * 2 : Math.sin(t * 2) * 2;
  c.drawImage(im, g.x + (g.lado - ancho) / 2 + tiembla, g.y - alto + 8, ancho, alto);
}
