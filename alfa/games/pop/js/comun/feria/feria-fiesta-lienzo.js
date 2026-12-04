// Fans of Pop · EL CONFETI DE LA VENTANA DE LA FERIA EN UN LIENZO (tarea 485): un <canvas> encima del camino que, al tocar en
// cualquier sitio, suelta un estallido de confeti desde el dedo (más grande al recoger una parada). Las cuentas están en
// js/comun/feria/feria-fiesta.js; el bucle solo corre mientras hay confeti vivo y se para solo al cerrar la ventana.
'use strict';
const PP_FERIA_LIENZO = (() => {
  let est = null;   // { caja, lienzo, ctx, vivos, t0, corre }
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ajusta(e) {
    const dpr = window.devicePixelRatio || 1, w = e.caja.clientWidth, h = e.caja.clientHeight;
    if (e.lienzo.width !== Math.round(w * dpr) || e.lienzo.height !== Math.round(h * dpr)) {
      e.lienzo.width = Math.round(w * dpr); e.lienzo.height = Math.round(h * dpr);
    }
    e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  function trozo(ctx, p, d) {
    ctx.save();
    ctx.globalAlpha = d.alfa;
    ctx.translate(d.x, d.y); ctx.rotate(d.giro);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.tam / 2, -p.tam * 0.3, p.tam, p.tam * 0.6);
    ctx.restore();
  }
  function cuadro(e) {
    if (est !== e || !e.caja.isConnected) { if (est === e) est = null; return; }
    const ahora = (performance.now() - e.t0) / 1000, { w, h } = ajusta(e);
    e.ctx.clearRect(0, 0, w, h);
    e.vivos = e.vivos.filter(v => {
      const d = PP_FERIA_FIESTA.en(v.p, ahora - v.desde);
      if (d) trozo(e.ctx, v.p, d);
      return !!d;
    });
    e.corre = e.vivos.length > 0;
    if (e.corre) requestAnimationFrame(() => cuadro(e));
  }
  // suelta n trocitos desde (x, y), en px dentro de la caja
  function estalla(x, y, n = 14) {
    const e = est;
    if (!e || !e.caja.isConnected || sinMovimiento()) return;
    const desde = (performance.now() - e.t0) / 1000;
    e.vivos = PP_FERIA_FIESTA.suma(e.vivos, PP_FERIA_FIESTA.estallido(n, x, y, Math.random).map(p => ({ p, desde })));   // el azar es solo adorno
    if (!e.corre) { e.corre = true; requestAnimationFrame(() => cuadro(e)); }
  }
  // estalla desde el centro de un elemento de dentro de la caja (la parada que se recoge)
  function estallaEn(el, n) {
    if (!est || !el) return;
    const c = est.caja.getBoundingClientRect(), r = el.getBoundingClientRect();
    estalla(r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top, n);
  }
  // pone el lienzo en la caja del camino: cada toque, un estallido
  function pon(caja) {
    const lienzo = document.createElement('canvas'); lienzo.className = 'pp-feria-confeti';
    caja.appendChild(lienzo);
    est = { caja, lienzo, ctx: lienzo.getContext('2d'), vivos: [], t0: performance.now(), corre: false };
    caja.addEventListener('pointerdown', ev => {
      const c = caja.getBoundingClientRect();
      estalla(ev.clientX - c.left, ev.clientY - c.top);
    });
  }
  return Object.freeze({ pon, estalla, estallaEn });
})();
