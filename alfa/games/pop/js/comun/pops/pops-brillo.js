// Fans of Pop · El pop BRILLANTE de la biblioteca (tarea 708, ADR 422): con todas las estrellas del camino de su mundo, el pop puesto lleva
// por código un reflejo que le cruza de vez en cuando y una estrellita que parpadea. Cada burbuja va a su ritmo (desfase por casilla).
// Lo llama ppPintaTablero (js/comun/dibujo/pintar.js) tras pintar la burbuja; sin brillante no pinta nada.
'use strict';
const PP_POPS_BRILLO = (() => {
  const CICLO = 3.2;   // segundos entre dos reflejos de la misma burbuja

  function reflejo(c, r, f) {
    const x = (f * 2.6 - 1.3) * r;
    const g = c.createLinearGradient(x - r * 0.35, -r, x + r * 0.35, r);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
  }

  function estrella(c, x, y, s) {
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, l = k % 2 ? s * 0.28 : s;
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    }
    c.closePath(); c.fillStyle = '#fffbe0'; c.fill();
  }

  function pinta(c, cx, cy, r, i, up, t, id) {
    if (!up || !PP_POPS_JUEGO.brillante(id)) return;
    const fase = ((t + i * 0.37) % CICLO) / CICLO;
    c.save(); c.translate(cx, cy - 4);
    if (fase < 0.35) { c.save(); c.beginPath(); c.arc(0, 0, r * 0.98, 0, Math.PI * 2); c.clip(); reflejo(c, r, fase / 0.35); c.restore(); }
    const p = Math.sin(fase * Math.PI * 2);
    if (p > 0) { c.globalAlpha = p; estrella(c, r * 0.48, -r * 0.5, r * 0.22 * (0.6 + 0.4 * p)); }
    c.restore();
  }

  return Object.freeze({ pinta });
})();
