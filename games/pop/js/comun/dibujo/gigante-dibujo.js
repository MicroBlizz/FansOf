// Fans of Pop · el DIBUJO de la burbuja gigante de la región 5 (tarea 948): la Reina de Yoshi (bg-<color>-arriba / -abajo, la eligió Pepins el
// 24-12-2026) ocupando sus 2x2 casillas, con un aro de estallido al reventar (nada enseña cuántos toques le faltan). La regla, en js/comun/mundos/regiones/gigante.js.
// Lo llaman ppPintaTablero (pintar.js: pinta) y ppFxToque (efectos.js: estalla).
'use strict';
const PP_GIGANTE_DIBUJO = (() => {
  const colorDe = (a, n) => PP_COLORES[Math.floor(a / n) % PP_COLORES.length];
  // el centro del cuadrado de 2x2 cuya casilla de arriba a la izquierda es `a`
  const centro = (g, a) => [g.x + (a % g.n + 1) * g.celda, g.y + (Math.floor(a / g.n) + 1) * g.celda];
  // si el dibujo aún no ha llegado: una burbuja grande de su color
  function repuesto(c, a, n, r) {
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = ppColorBurbuja(a, n); c.fill(); c.lineWidth = 5; c.strokeStyle = '#1a1030'; c.stroke();
  }
  function una(c, T, g, a, t) {
    const up = T.up[a], [sx, sy, h] = ppAnim(a, up), arriba = h > 0.05, r = g.celda * 0.95, [x, y] = centro(g, a);
    const im = PP_IMG['bg-' + colorDe(a, g.n) + (arriba ? '-arriba' : '-abajo')];
    const total = Math.max(2, (T.d && T.d.need && T.d.need[a]) || 0), f = up ? Math.max(0, Math.min(1, (total - up) / (total - 1))) : 0;
    const late = arriba ? 1 + Math.sin(t * (2 + 10 * f) + a) * (0.012 + 0.012 * f) : 1, talla = (arriba ? 0.85 + 0.15 * h : 1) * late;
    c.save(); c.translate(x, y); c.scale(sx * talla, (arriba ? sy : 1) * talla);
    if (!im) repuesto(c, a, g.n, arriba ? r : r * 0.8);
    else {
      const w = r * 2, alto = w * im.height / im.width;
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(im, -r, arriba ? r - alto : -alto / 2, w, alto);   // levantada, la coronita sobresale por arriba
    }
    if (arriba) enfado(c, r, f);
    if (ppGiganteCeldas(g.n, T.esp, a).includes(T.pista)) { const p = 0.5 + 0.5 * Math.sin(t * 7); c.beginPath(); c.arc(0, 0, r * (1 + 0.05 * p), 0, Math.PI * 2); c.lineWidth = 7; c.strokeStyle = `rgba(255,214,74,${0.5 + 0.5 * p})`; c.stroke(); }
    c.restore();
  }
  // la cara se va enfadando según los golpes que lleva (0 a 1): coloretes cada vez más rojos, cejas cada vez más fruncidas y al final la marca
  // de enfado. Va por código encima del dibujo (su cara está en -0.29..0.29 de ancho; los ojos, en y = -0.1)
  function enfado(c, r, f) {
    if (f <= 0) return;
    c.save(); c.lineCap = 'round';
    c.fillStyle = `rgba(255,55,90,${0.3 + 0.55 * f})`;
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.4, r * 0.1, r * (0.13 + 0.09 * f), r * (0.09 + 0.06 * f), 0, 0, Math.PI * 2); c.fill(); }
    const ojoY = -r * 0.12, x = r * 0.3;
    c.strokeStyle = '#3a1020'; c.lineWidth = r * 0.075; c.globalAlpha = Math.min(1, f * 2);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * (x + r * 0.13), ojoY - r * (0.25 + 0.03 * f)); c.lineTo(s * (x - r * 0.13), ojoY - r * (0.25 - 0.13 * f)); c.stroke(); }
    if (f > 0.66) {
      c.strokeStyle = '#e8203c'; c.lineWidth = r * 0.07;
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(r * (0.58 + dx * 0.15), r * (-0.5 + dy * 0.04)); c.quadraticCurveTo(r * (0.58 + dx * 0.04), r * (-0.5 + dy * 0.04), r * (0.58 + dx * 0.04), r * (-0.5 + dy * 0.15)); c.stroke(); }
    }
    c.restore();
  }
  // los compañeros atrapados en sus casillas salen encima, cada uno en la suya
  function atrapados(c, T, g, a, t) {
    for (const j of ppGiganteCeldas(g.n, T.esp, a)) {
      if (!T.slimes[j]) continue;
      const [x, y] = ppCentro(g, j);
      ppSlimeRepuestoOImagen(c, T.slimes[j], x, y, g.celda * 0.26, t, T.up[j] ? 1 : 0.6, T.up[j] ? 1 : 0.55);
    }
  }
  function pinta(c, T, g, t) {
    if (!ppHayGigante(T.esp)) return;
    for (const a of ppGigantesEn(g.n, T.esp, [...T.up.keys()])) { una(c, T, g, a, t); atrapados(c, T, g, a, t); }
  }
  // al reventar: un aro grande y una lluvia de gotas desde su centro
  function estalla(T, pops) {
    if (!ppHayGigante(T.esp)) return;
    const g = ppGeom(T.n);
    for (const a of ppGigantesEn(T.n, T.esp, pops)) {
      const [x, y] = centro(g, a), col = ppColorBurbuja(a, T.n);
      PP_FX.ondas.push({ x, y, t: 0, r: g.celda * 3 });
      for (let k = 0; k < 28; k++) { const ang = rand(0, Math.PI * 2), v = rand(180, 420); PP_FX.parts.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 160, r: rand(5, 11), t: 0, vida: rand(0.5, 0.9), col: k % 4 ? col : '#ffffff' }); }
      PP_FX.temblor = Math.max(PP_FX.temblor, 0.9);
    }
  }
  return Object.freeze({ pinta, estalla });
})();
