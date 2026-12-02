// Fans of Pop · RAID, el MAPA PEQUEÑO de cuando se está cerca (adaptador de pantalla). Pepins, 01-12-2026: encima del tablero tapaba las
// burbujas de la esquina. Ahora vive en la CABECERA como una moneda con el tablero en miniatura (el botón lo pone PP_RAID_HUD); al tocarla se
// despliega el mapa grande bajo la cabecera, y al tocar un sitio la cámara va allí y se vuelve a guardar.
// · toca(v, zona, px, py) → null si el toque cae fuera del mapa abierto; si no, el punto del tablero adonde ir { x, y }
// · pinta(c, v, { lienzo, zona, vis }): el mapa abierto · moneda(lienzo de la moneda, { lienzo, zona }): la miniatura del botón
'use strict';
const PP_RAID_MINIMAPA = (() => {
  const LADO = 200;
  // bajo la cabecera, en medio, debajo de la moneda
  const caja = v => ({ x: v.x + v.w / 2 - LADO / 2, y: v.y + 6, w: LADO, h: LADO });
  const dentro = (m, px, py) => px >= m.x && py >= m.y && px < m.x + m.w && py < m.y + m.h;

  function toca(v, zona, px, py) {
    const m = caja(v);
    if (!dentro(m, px, py)) return null;
    const k = zona.lado / LADO;
    return { x: zona.x + (px - m.x) * k, y: zona.y + (py - m.y) * k };
  }

  // abierto: la zona entera y un marco con lo que se ve
  function pinta(c, v, { lienzo, zona, vis }) {
    const { x, y } = caja(v), k = LADO / zona.lado;
    c.fillStyle = 'rgba(196, 58, 132, 0.3)'; c.beginPath(); c.roundRect(x - 9, y - 1, LADO + 18, LADO + 18, 20); c.fill();
    c.fillStyle = '#ff9ccf'; c.beginPath(); c.roundRect(x - 9, y - 9, LADO + 18, LADO + 18, 20); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 4, y - 4, LADO + 8, LADO + 8, 14); c.fill();
    c.fillStyle = '#fff3d6'; c.fillRect(x, y, LADO, LADO);
    c.imageSmoothingEnabled = zona.lado > LADO;
    c.drawImage(lienzo, zona.x, zona.y, zona.lado, zona.lado, x, y, LADO, LADO);
    c.lineWidth = 4; c.strokeStyle = '#ff4f9a';
    c.strokeRect(x + (vis.x0 - zona.x) * k, y + (vis.y0 - zona.y) * k, Math.max(6, (vis.x1 - vis.x0) * k), Math.max(6, (vis.y1 - vis.y0) * k));
  }
  // la moneda: un círculo con filo blanco y el tablero en miniatura dentro
  function moneda(cv, { lienzo, zona }) {
    const c = cv.getContext('2d'), w = cv.width, r = w / 2;
    c.clearRect(0, 0, w, w);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(r, r, r * 0.86, 0, Math.PI * 2); c.fill();
    c.save();
    c.beginPath(); c.arc(r, r, r * 0.74, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#fff3d6'; c.fillRect(0, 0, w, w);
    c.imageSmoothingEnabled = true;
    c.drawImage(lienzo, zona.x, zona.y, zona.lado, zona.lado, r * 0.26, r * 0.26, r * 1.48, r * 1.48);
    c.restore();
  }

  return Object.freeze({ caja, toca, pinta, moneda });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_MINIMAPA;
