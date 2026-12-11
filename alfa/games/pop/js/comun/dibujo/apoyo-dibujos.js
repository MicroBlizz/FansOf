// Fans of Pop · EL DIBUJO DE LAS OFERTAS DE APOYO (tarea 415, ADR 401): la medalla «Fundador», la tele de «Sin anuncios», la taza del café y los churros.
// Son los dibujos de repuesto, por código: se usan hasta que Yoshi entregue sus imágenes (of-fundador, of-sin-anuncios, of-cafe y of-churros en img-liso/;
// PP_IMG_APOYO_HECHAS, en js/comun/dibujo/sprites.js, dice cuáles ya están) y, en cuanto una carga, se pinta ella y no el repuesto.
// · ppApoyoPinta(c, clave, cx, cy, lado): dibuja `clave` ('of-…') centrada en (cx, cy) y cabe en `lado`.
// · ppApoyoIcono(clave, px): lo mismo como imagen en HTML para las tarjetas y las ventanas (la de Yoshi con ppIcono o el repuesto en un PNG pequeño).
// Solo dibuja: sin SAVE ni red. Colores de Fans Of (oro, rosa, cielo); nada lila ni gris.
'use strict';
const PP_APOYO_DIBUJO = Object.freeze((() => {
  const ORO = ['#fff3a0', '#ffc22e', '#c27a00'], ROSA = '#ff6ec7', TINTA = '#7a3a7a';
  const disco = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  const cara = (c, x, y, s) => {   // dos ojitos y una sonrisa, de tamaño s
    disco(c, x - s * 0.5, y, s * 0.16, TINTA); disco(c, x + s * 0.5, y, s * 0.16, TINTA);
    c.strokeStyle = TINTA; c.lineWidth = Math.max(1.5, s * 0.14); c.lineCap = 'round'; c.beginPath(); c.arc(x, y + s * 0.2, s * 0.32, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    disco(c, x - s * 0.95, y + s * 0.3, s * 0.2, 'rgba(255,110,160,0.55)'); disco(c, x + s * 0.95, y + s * 0.3, s * 0.2, 'rgba(255,110,160,0.55)');
  };
  // la medalla dorada con una cinta rosa y una estrella en el centro
  function medalla(c, L) {
    c.fillStyle = ROSA; c.strokeStyle = '#c43a84'; c.lineWidth = L * 0.03;
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * L * 0.06, -L * 0.1); c.lineTo(d * L * 0.3, -L * 0.1 + 0); c.lineTo(d * L * 0.34, L * 0.46); c.lineTo(d * L * 0.17, L * 0.36); c.lineTo(d * L * 0.02, L * 0.46); c.closePath(); c.fill(); c.stroke(); }
    const g = c.createRadialGradient(-L * 0.1, -L * 0.15, L * 0.04, 0, -L * 0.05, L * 0.34);
    g.addColorStop(0, ORO[0]); g.addColorStop(0.6, ORO[1]); g.addColorStop(1, ORO[2]);
    c.fillStyle = g; c.beginPath(); c.arc(0, -L * 0.1, L * 0.32, 0, Math.PI * 2); c.fill(); c.strokeStyle = ORO[2]; c.stroke();
    c.fillStyle = '#fff6c8'; c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? L * 0.07 : L * 0.17; c.lineTo(Math.cos(a) * r, -L * 0.1 + Math.sin(a) * r); }
    c.closePath(); c.fill();
  }
  // la tele de los anuncios, dormida y tachada: sin anuncios
  function tele(c, L) {
    c.fillStyle = '#7ec8ff'; c.strokeStyle = '#2f7fc0'; c.lineWidth = L * 0.04;
    c.beginPath(); c.roundRect(-L * 0.38, -L * 0.28, L * 0.76, L * 0.56, L * 0.1); c.fill(); c.stroke();
    c.fillStyle = '#eaf7ff'; c.beginPath(); c.roundRect(-L * 0.3, -L * 0.2, L * 0.6, L * 0.4, L * 0.06); c.fill();
    c.strokeStyle = TINTA; c.lineWidth = L * 0.03; c.beginPath(); c.arc(-L * 0.1, -L * 0.02, L * 0.05, 0.1 * Math.PI, 0.9 * Math.PI); c.arc(L * 0.1, -L * 0.02, L * 0.05, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
    c.strokeStyle = ROSA; c.lineWidth = L * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(-L * 0.36, L * 0.3); c.lineTo(L * 0.36, -L * 0.3); c.stroke();
  }
  // la taza con su cara, su asa y el vapor
  function taza(c, L) {
    c.strokeStyle = '#ff9ccf'; c.lineWidth = L * 0.04; c.lineCap = 'round';
    for (const x of [-0.12, 0.04, 0.2]) { c.beginPath(); c.moveTo(L * x, -L * 0.22); c.bezierCurveTo(L * (x - 0.06), -L * 0.3, L * (x + 0.06), -L * 0.36, L * x, -L * 0.44); c.stroke(); }
    c.strokeStyle = '#c43a84'; c.lineWidth = L * 0.06; c.beginPath(); c.arc(L * 0.34, L * 0.04, L * 0.12, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.fillStyle = '#ff8cc6'; c.strokeStyle = '#c43a84'; c.lineWidth = L * 0.035;
    c.beginPath(); c.moveTo(-L * 0.36, -L * 0.14); c.lineTo(L * 0.36, -L * 0.14); c.lineTo(L * 0.3, L * 0.3); c.quadraticCurveTo(L * 0.28, L * 0.4, L * 0.16, L * 0.4); c.lineTo(-L * 0.16, L * 0.4); c.quadraticCurveTo(-L * 0.28, L * 0.4, -L * 0.3, L * 0.3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7a3a2a'; c.beginPath(); c.ellipse(0, -L * 0.14, L * 0.36, L * 0.07, 0, 0, Math.PI * 2); c.fill();
    cara(c, 0, L * 0.1, L * 0.1);
  }
  // un cucurucho de papel con churros dorados y un montoncito de azúcar
  function churros(c, L) {
    c.fillStyle = '#ffd64a'; c.strokeStyle = '#c27a00'; c.lineWidth = L * 0.03; c.lineCap = 'round';
    [-0.16, 0, 0.16].forEach((x, k) => { c.save(); c.translate(L * x, -L * 0.06); c.rotate((k - 1) * 0.18); c.beginPath(); c.roundRect(-L * 0.06, -L * 0.34, L * 0.12, L * 0.46, L * 0.05); c.fill(); c.stroke(); c.restore(); });
    c.fillStyle = '#ff8cc6'; c.strokeStyle = '#c43a84';
    c.beginPath(); c.moveTo(-L * 0.3, -L * 0.04); c.lineTo(L * 0.3, -L * 0.04); c.lineTo(L * 0.18, L * 0.42); c.lineTo(-L * 0.18, L * 0.42); c.closePath(); c.fill(); c.stroke();
    cara(c, 0, L * 0.16, L * 0.09);
  }
  const PINTA = { 'of-fundador': medalla, 'of-sin-anuncios': tele, 'of-cafe': taza, 'of-churros': churros };
  const hay = clave => Object.prototype.hasOwnProperty.call(PINTA, clave);
  // `clave` centrada en (cx, cy) dentro de `lado`: la imagen de Yoshi si ya cargó; si no, el repuesto por código
  function pinta(c, clave, cx, cy, lado) {
    if (typeof ppDibujaEn === 'function' && ppDibujaEn(c, clave, cx, cy, lado, true)) return;
    if (!hay(clave)) return;
    c.save(); c.translate(cx, cy); PINTA[clave](c, lado); c.restore();
  }
  const cache = new Map();
  // una imagen en HTML: la de Yoshi (ppIcono) o el repuesto pintado en un lienzo y guardado (uno por clave y tamaño)
  function icono(clave, px) {
    if (typeof PP_IMG !== 'undefined' && PP_IMG[clave]) return ppIcono(clave, px);
    const k = clave + ':' + px;
    if (!cache.has(k)) {
      const cv = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(px * d);
      cv.width = W; cv.height = W;
      const c = cv.getContext('2d'); c.scale(d, d); pinta(c, clave, px / 2, px / 2, px);
      cache.set(k, cv.toDataURL('image/png'));
    }
    return `<img class="pp-ico" data-i="${clave}" src="${cache.get(k)}" alt="" style="width:${px}px;height:${px}px">`;
  }
  return { hay, pinta, icono };
})());
const ppApoyoPinta = PP_APOYO_DIBUJO.pinta, ppApoyoIcono = PP_APOYO_DIBUJO.icono;
