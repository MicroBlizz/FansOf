// Fans of Pop · La NATA DE GOTEO de la burbuja doble (tarea 864, ADR 422): la dibujó Yoshi (preparar_goteo_pop.py) y aquí baja por la
// burbuja cuando aparece, como un glaseado que cae. Solo en pruebas (ppEsPruebas) mientras se mira: fuera, la doble de siempre.
'use strict';
const PP_GOTEO = (() => {
  const DURA = 0.7, FILA = 0.07;   // segundos que tarda en bajar y retraso de cada fila
  const OLVIDA = 0.3;              // una casilla sin pintarse este rato es otra doble nueva: vuelve a caer
  const casillas = new Map();

  // La doble del liso por el goteo, si toca y ya ha llegado el dibujo (b-rosa-doble -> b-rosa-goteo)
  function nombre(k) {
    if (!ppEsPruebas() || !k.startsWith('b-') || !k.endsWith('-doble')) return k;
    const g = k.slice(0, -'doble'.length) + 'goteo';
    return ppTieneImg(g) ? g : k;
  }
  // ¿ese dibujo es una doble de goteo? (las teñidas por fila acaban en ~N)
  const es = k => k.endsWith('-goteo') || (k.startsWith('pops/') && k.includes('-doble'));

  // Cuánto ha bajado (0 a 1) la nata de la casilla `i` en el momento `t` (segundos)
  function avance(i, fila, t) {
    let c = casillas.get(i);
    if (!c || t < c.visto || t - c.visto > OLVIDA) { c = { desde: t + fila * FILA, visto: t }; casillas.set(i, c); }
    c.visto = t;
    const k = Math.min(1, Math.max(0, (t - c.desde) / DURA));
    return 1 - (1 - k) * (1 - k);   // rápida al salir y suave al llegar
  }

  // Pinta la doble `doble` sobre el pop sin nata `base`, destapada de arriba abajo con el borde en ondas
  function pinta(c, base, doble, y, lado, p) {
    if (p >= 1) { ppDibujaEn(c, doble, 0, y, lado, true); return; }
    ppDibujaEn(c, base, 0, y, lado, true);
    if (p <= 0) return;
    const x0 = -lado / 2, corte = y - lado / 2 + lado * p, onda = lado * 0.07 * (1 - p);
    c.save(); c.beginPath(); c.moveTo(x0, y - lado / 2); c.lineTo(x0 + lado, y - lado / 2);
    for (let n = 12; n >= 0; n--) c.lineTo(x0 + lado * n / 12, corte + onda * Math.sin(n * Math.PI / 2));
    c.closePath(); c.clip();
    ppDibujaEn(c, doble, 0, y, lado, true);
    c.restore();
  }

  return Object.freeze({ nombre, es, avance, pinta });
})();
