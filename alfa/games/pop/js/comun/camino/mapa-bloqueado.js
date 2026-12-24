// Fans of Pop · los niveles del camino que aún no se pueden jugar (tarea 901, pedido de Pepins el 16-12): ya no son transparentes (se veía la
// punta de la línea del camino por dentro); salen OPACOS, en un pastel más apagado, con un candadito mono. Se siguen sin poder jugar (la regla
// es la de siempre: PP_FICHA_REGLA.toque en mapa.js; esto solo cambia cómo se ven).
'use strict';
const PP_BLOQUEADO = (() => {
  let cv = null;   // un lienzo aparte, el mismo para todos (cada nivel se pinta, se lava y se pega al momento)
  const LAVADO = 'rgba(255,236,244,0.5)';   // el velo pastel: blanco rosado, ni gris ni lila
  // `dibuja(o)` pinta el nivel en `o` como si fuera el lienzo `c`; se lava y se pega en (x, y), opaco
  function pinta(c, x, y, lado, dibuja) {
    const k = c.getTransform().a, W = Math.ceil(lado * k);   // a: la escala total de `c` (pantalla y dpr)
    if (!cv) cv = document.createElement('canvas');
    if (cv.width !== W) { cv.width = W; cv.height = W; }
    const o = cv.getContext('2d');
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, W);
    o.setTransform(k, 0, 0, k, W / 2 - x * k, W / 2 - y * k); o.imageSmoothingEnabled = false;
    dibuja(o);
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.fillStyle = LAVADO; o.fillRect(0, 0, W, W); o.globalCompositeOperation = 'source-over';
    c.save(); c.imageSmoothingEnabled = true; c.drawImage(cv, x - lado / 2, y - lado / 2, lado, lado); c.restore();
  }
  // el candadito: cuerpo ámbar con cara de sueño y el arco blanco; `s` es su ancho
  function candado(c, x, y, s) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.lineWidth = s * 0.16; c.strokeStyle = '#7a4a2a'; c.beginPath(); c.arc(0, -s * 0.12, s * 0.27, Math.PI, 0); c.stroke();   // el arco, con su contorno
    c.lineWidth = s * 0.08; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, -s * 0.12, s * 0.27, Math.PI, 0); c.stroke();
    c.fillStyle = '#ffb347'; c.strokeStyle = '#7a4a2a'; c.lineWidth = s * 0.07;
    c.beginPath(); c.roundRect(-s * 0.42, -s * 0.12, s * 0.84, s * 0.62, s * 0.16); c.fill(); c.stroke();
    c.fillStyle = '#7a4a2a'; c.beginPath(); c.arc(-s * 0.15, s * 0.14, s * 0.05, 0, Math.PI * 2); c.arc(s * 0.15, s * 0.14, s * 0.05, 0, Math.PI * 2); c.fill();   // los ojitos
    c.lineWidth = s * 0.05; c.beginPath(); c.arc(0, s * 0.2, s * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();   // la sonrisa
    c.restore();
  }
  return Object.freeze({ pinta, candado });
})();
