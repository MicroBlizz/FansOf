// Fans of Pop · los EFECTOS DE NAVIDAD del Mundo de Nieve (tarea 857; Pepins, 16-12-2026, «todas, como recomiendas»): la nevada que cae
// despacio sobre el tablero y la forma de copo o estrella de las chispas. Solo en un estilo con `nevada` (js/comun/mundos/estilo-mundo.js).
// Dónde cae cada copo sale del tiempo y de su número (sin azar ni estado), así que se pinta igual en cada fotograma.
'use strict';
const PP_NAVIDAD_FX = (() => {
  const COPOS = 26, ANCHO = 540;   // ANCHO: el del lienzo vertical, si no se dice otro
  // un número de 0 a 1 fijo para el copo k y la sal s
  const fijo = (k, s) => { const x = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  // los copos a los t segundos en una pantalla de `alto` por `ancho`: { x, y, r }
  function copos(t, alto, ancho = ANCHO) {
    const res = [];
    for (let k = 0; k < COPOS; k++) {
      const v = 28 + fijo(k, 1) * 36, largo = alto + 40;
      const y = ((t * v + fijo(k, 2) * largo) % largo) - 20;
      res.push({ x: fijo(k, 3) * ancho + Math.sin(t * 0.7 + k) * 14, y, r: 2.2 + fijo(k, 4) * 3 });
    }
    return res;
  }
  function pinta(c, T, t) {
    if (!ppEstiloDeTablero(T).nevada) return;
    c.save(); c.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const p of copos(t, PP_V.H, PP_V.W)) { c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  // una chispa con forma: 'copo' (seis brazos) o 'estrella' (cinco puntas), del radio r
  function forma(c, p, r) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.t * 4);
    if (p.forma === 'copo') {
      c.strokeStyle = p.col; c.lineWidth = Math.max(1.2, r * 0.45); c.lineCap = 'round'; c.beginPath();
      for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.moveTo(-Math.cos(a) * r * 1.6, -Math.sin(a) * r * 1.6); c.lineTo(Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6); }
      c.stroke();
    } else {
      c.fillStyle = p.col; c.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r * 0.8 : r * 1.9; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
      c.closePath(); c.fill();
    }
    c.restore();
  }
  return Object.freeze({ COPOS, copos, pinta, forma });
})();
