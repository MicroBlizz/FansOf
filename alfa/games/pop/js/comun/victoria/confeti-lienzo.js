// Fans of Pop · EL CONFETI DE LA VICTORIA EN UN LIENZO (tarea 458): antes eran hasta 210 <i> animados con CSS, que daban tirones en
// el móvil; ahora un solo <canvas> con requestAnimationFrame, con las cuentas de js/comun/victoria/confeti-reglas.js. Se ve igual que antes.
'use strict';
const PP_CONFETI_LIENZO = (() => {
  let est = null;   // lo que hay vivo: { capa, lienzo, ctx, piezas, t0 }
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // el lienzo, del tamaño de la capa por la densidad de la pantalla
  function ajusta(e) {
    const dpr = window.devicePixelRatio || 1, w = e.capa.clientWidth, h = e.capa.clientHeight;
    if (e.lienzo.width !== Math.round(w * dpr) || e.lienzo.height !== Math.round(h * dpr)) {
      e.lienzo.width = Math.round(w * dpr); e.lienzo.height = Math.round(h * dpr);
    }
    e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  function trozo(ctx, p, d, w) {
    const alto = p.tam * 0.55;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, d.alfa));
    ctx.translate(p.l / 100 * w + p.tam / 2 + d.dx, -20 + alto / 2 + d.dy);
    ctx.rotate(d.giro);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-p.tam / 2, -alto / 2, p.tam, alto, 3); else ctx.rect(-p.tam / 2, -alto / 2, p.tam, alto);
    ctx.fill();
    ctx.restore();
  }
  function fin(e) {
    if (est === e) est = null;
    e.capa.remove();
  }
  function cuadro(e) {
    if (est !== e) return;
    if (!e.capa.isConnected) { est = null; return; }
    const t = (performance.now() - e.t0) / 1000;
    if (PP_CONFETI_R.acabada(e.piezas, t)) { fin(e); return; }
    const { w, h } = ajusta(e);
    e.ctx.clearRect(0, 0, w, h);
    for (const p of e.piezas) {
      const d = PP_CONFETI_R.en(p, t, window.innerHeight);
      if (d) trozo(e.ctx, p, d, w);
    }
    requestAnimationFrame(() => cuadro(e));
  }
  function crea() {
    const capa = document.createElement('div'); capa.className = 'pp-vic-fiesta';
    const lienzo = document.createElement('canvas'); lienzo.className = 'pp-vic-confeti-lienzo';
    capa.appendChild(lienzo);
    $pp('#pp-modal').appendChild(capa);
    return { capa, lienzo, ctx: lienzo.getContext('2d'), piezas: [], t0: performance.now() };
  }
  // lanza n trocitos de confeti (tras `retraso` s); si ya hay un lienzo vivo, se suman a él
  function lanza(n, colores, retraso = 0) {
    if (!n) return;
    const nuevas = PP_CONFETI_R.piezas(n, colores, retraso, Math.random);   // el azar es solo adorno
    if (!nuevas.length) return;
    const nuevo = !(est && est.capa.isConnected);
    if (nuevo) est = crea();
    const e = est, atraso = (performance.now() - e.t0) / 1000;
    e.piezas = e.piezas.concat(nuevas.map(p => Object.freeze({ ...p, desde: p.desde + atraso })));
    if (nuevo && sinMovimiento()) return;   // el CSS esconde la capa; sin bucle
    if (nuevo) requestAnimationFrame(() => cuadro(e));
  }
  // quita lo que haya (para dejar sitio a otra victoria)
  function para() {
    if (est) fin(est);
  }
  return Object.freeze({ lanza, para });
})();
