// Fans of Pop · RAID, el MAPA PEQUEÑO de cuando se está cerca (adaptador de pantalla). Pepins, 01-12-2026: abierto tapaba las burbujas de la
// esquina de arriba a la izquierda y no dejaba tocarlas. Ahora va PLEGADO en un botón redondo con el tablero en miniatura; al tocarlo se abre,
// y al tocar un sitio del mapa abierto la cámara va allí y se vuelve a plegar.
// · toca(abierto, v, zona, px, py) → null si el toque no es suyo; si no, { abierto, destino } (destino: el punto del tablero adonde ir, o null)
// · pinta(c, abierto, v, { lienzo, zona, vis }) · caja(v): lo que ocupa abierto (también sirve para colocar el letrero de la racha)
'use strict';
const PP_RAID_MINIMAPA = (() => {
  const LADO = 104, BOTON = 58, MARGEN = 12;
  const caja = v => ({ x: v.x + MARGEN, y: v.y + MARGEN, w: LADO, h: LADO });
  const boton = v => ({ x: v.x + MARGEN, y: v.y + MARGEN, w: BOTON, h: BOTON });
  const ocupa = (abierto, v) => (abierto ? caja(v) : boton(v));
  const dentro = (m, px, py) => px >= m.x && py >= m.y && px < m.x + m.w && py < m.y + m.h;

  function toca(abierto, v, zona, px, py) {
    const m = ocupa(abierto, v);
    if (!dentro(m, px, py)) return null;
    if (!abierto) return { abierto: true, destino: null };
    const k = zona.lado / LADO;
    return { abierto: false, destino: { x: zona.x + (px - m.x) * k, y: zona.y + (py - m.y) * k } };
  }

  // abierto: la zona entera y un marco con lo que se ve
  function mapa(c, v, { lienzo, zona, vis }) {
    const { x, y } = caja(v), k = LADO / zona.lado;
    c.fillStyle = '#ff9ccf'; c.beginPath(); c.roundRect(x - 7, y - 7, LADO + 14, LADO + 14, 16); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 3, y - 3, LADO + 6, LADO + 6, 12); c.fill();
    c.fillStyle = '#fff3d6'; c.fillRect(x, y, LADO, LADO);
    c.imageSmoothingEnabled = zona.lado > LADO;
    c.drawImage(lienzo, zona.x, zona.y, zona.lado, zona.lado, x, y, LADO, LADO);
    c.lineWidth = 4; c.strokeStyle = '#ff4f9a';
    c.strokeRect(x + (vis.x0 - zona.x) * k, y + (vis.y0 - zona.y) * k, Math.max(6, (vis.x1 - vis.x0) * k), Math.max(6, (vis.y1 - vis.y0) * k));
  }
  // plegado: una moneda rosa con el tablero en miniatura dentro
  function plegado(c, v, { lienzo, zona }) {
    const { x, y } = boton(v), r = BOTON / 2, cx = x + r, cy = y + r;
    const circulo = (rad, col) => { c.fillStyle = col; c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.fill(); };
    circulo(r + 6, 'rgba(196, 58, 132, 0.3)');
    circulo(r + 4, '#ff9ccf');
    circulo(r, '#fff');
    c.save();
    c.beginPath(); c.arc(cx, cy, r - 4, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#fff3d6'; c.fillRect(x, y, BOTON, BOTON);
    c.imageSmoothingEnabled = true;
    c.drawImage(lienzo, zona.x, zona.y, zona.lado, zona.lado, x + 4, y + 4, BOTON - 8, BOTON - 8);
    c.restore();
  }
  const pinta = (c, abierto, v, d) => (abierto ? mapa(c, v, d) : plegado(c, v, d));

  return Object.freeze({ caja, toca, pinta });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_MINIMAPA;
