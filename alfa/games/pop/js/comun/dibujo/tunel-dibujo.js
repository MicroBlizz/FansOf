// Fans of Pop · el DIBUJO del truco TÚNEL y de la MONEDA PÍXEL de la región 3 (tarea 614), por código y a cuadritos, hasta que llegue el arte
// en píxeles (tarea 615). Tres cosas: la MARQUITA en cada extremo de una fila o columna con túnel, la MONEDA encima de su burbuja y los AVISOS
// de cada toque: el «+1» de la moneda y, con zoom, la
// FLECHITA en el borde de la ventana cuando revienta una burbuja que no se ve. Las reglas del túnel, en js/comun/mundos/regiones/tunel.js.
// Lo llaman ppPintaTablero (js/comun/dibujo/pintar.js), ppEspecial (bandeja.js) y ppFxToque (efectos.js).
'use strict';
const PP_TUNEL_DIBUJO = (() => {
  const est = { avisos: [] };   // avisos: { x, y, dx, dy, t0 } la flechita del borde
  const OSCURO = '#17456b', VIDA = 0.9;
  const cuadro = (c, x, y, s, col) => { c.fillStyle = col; c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.ceil(s), Math.ceil(s)); };
  // una flechita a cuadritos que mira hacia (dx, dy): tres escalones
  function flecha(c, x, y, dx, dy, s, col) {
    for (let k = 0; k < 3; k++) for (let j = -k; j <= k; j++) cuadro(c, x - dx * (k - 1) * s + dy * j * s, y - dy * (k - 1) * s + dx * j * s, s, col);
  }
  // la marquita (Pepins eligió la tubería el 07-12-2026): la boca de una tubería verde a cuadritos, pegada al borde. `luz` (0 a 1): brilla
  // porque algo acaba de pasar por el túnel (tarea 724)
  function tubo(c, x, y, dx, r, luz = 0) {
    const a = r * 1.3, g = r * 0.42, w = dx ? g : a, h = dx ? a : g;
    c.fillStyle = OSCURO; c.fillRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4);
    c.fillStyle = luz > 0 ? '#9dffb8' : '#3fd66b'; c.fillRect(x - w / 2, y - h / 2, w, h);
    c.fillStyle = '#b8ffcf'; c.fillRect(x - w / 2, y - h / 2, dx ? w * 0.3 : w, dx ? h : h * 0.3);
    if (luz > 0) { c.save(); c.globalAlpha = luz * 0.7; c.fillStyle = '#ffffff'; c.fillRect(x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8); c.restore(); }
  }
  // las bocas de la tubería de la fila (o columna) `k`: { i, porFila, lado, x, y, dx, r } por cada extremo que se ve
  function bocasLinea(T, g, r, k, porFila, fuera) {
    const ex = ppExtremos(T.n, T.mask, k, porFila);
    if (!ex || !(T.mask[ex[0]] & (porFila ? PP_TUNEL.fila : PP_TUNEL.columna))) return;
    const d = g.celda * 0.68 - r * 0.15, b = ppGeomBase(T.n), m = g.celda * 0.8;
    ex.forEach((i, lado) => {
      const [cx, cy] = ppCentro(g, i), s = lado ? 1 : -1, x = cx + (porFila ? s * d : 0), y = cy + (porFila ? 0 : s * d);
      if (x < b.x - m || y < b.y - m || x > b.x + b.lado + m || y > b.y + b.lado + m) return;   // con zoom, la marquita de lo que no se ve no se pinta
      fuera.push({ i, porFila, lado, x, y, dx: porFila ? s : 0, r: Math.max(r, 12) });
    });
  }
  // todas las bocas a la vista del tablero T (también para tocarlas, js/comun/dibujo/tablero-vida.js)
  function bocas(T) {
    if (!T || !T.mask || T.nim || !T.mask.some(v => v > 1)) return [];
    const g = ppGeom(T.n), r = g.celda * 0.4, v = [];
    for (let k = 0; k < T.n; k++) { bocasLinea(T, g, r, k, true, v); bocasLinea(T, g, r, k, false, v); }
    return v;
  }
  // las marquitas: una fuera de cada extremo de cada fila (bit PP_TUNEL.fila) o columna (PP_TUNEL.columna) con túnel; las que acaban de
  // usarse brillan y tiemblan (PP_TABLERO_VIDA)
  function marcas(c, T, g, r, t) {
    if (!T.mask || T.nim || !T.mask.some(v => v > 1)) return;
    c.save(); c.imageSmoothingEnabled = false;
    const v = [];
    for (let k = 0; k < T.n; k++) { bocasLinea(T, g, r, k, true, v); bocasLinea(T, g, r, k, false, v); }
    for (const o of v) {
      const e = PP_TABLERO_VIDA.boca(o.i, o.porFila, t), mueve = e.tiembla ? Math.round(Math.sin(t * 60) * 3) : 0;
      tubo(c, o.x + (o.porFila ? 0 : mueve), o.y + (o.porFila ? mueve : 0), o.dx, o.r, e.luz);
    }
    c.restore();
  }
  // la moneda píxel: un disco dorado a cuadritos con su brillo, que late
  const MONEDA = ['.####.', '######', '##oo##', '##oo##', '######', '.####.'];
  function moneda(c, x, y, r, t) {
    const s = r * 0.22 * (1 + Math.sin(t * 4) * 0.05), x0 = x - s * 2.5, y0 = y - s * 2.5;
    c.save(); c.imageSmoothingEnabled = false;
    cuadro(c, x, y, s * 6.9, '#7a4a12');
    MONEDA.forEach((fila, j) => [...fila].forEach((ch, i) => { if (ch !== '.') cuadro(c, x0 + i * s, y0 + j * s, s * 1.04, ch === 'o' ? '#fff3a8' : '#ffc928'); }));
    c.restore();
  }
  // tras un toque: el «+1» de cada moneda y, con zoom, una flechita en el borde por cada pop que queda fuera de la ventana
  function toque(T, i, r) {
    const g = ppGeom(T.n);
    PP_TABLERO_VIDA.tunel(T, i, r);   // la tubería por la que ha pasado el pop brilla (tarea 724)
    for (const j of r.pops) if (T.esp && T.esp[j] === PP_ESP.moneda) { const [x, y] = ppCentro(g, j); ppFlota(tr('+1 toque'), x, y - 20, '#e09a00'); }
    if (!PP_ZOOM.activo(T.n)) return;
    const b = ppGeomBase(T.n), vistos = new Set();
    for (const j of r.pops) {
      const [x, y] = ppCentro(g, j), dx = x < b.x ? -1 : x > b.x + b.lado ? 1 : 0, dy = y < b.y ? -1 : y > b.y + b.lado ? 1 : 0;
      if ((!dx && !dy) || vistos.has(dx + ',' + dy)) continue;
      vistos.add(dx + ',' + dy);
      est.avisos.push({ x: Math.min(b.x + b.lado - 14, Math.max(b.x + 14, x)), y: Math.min(b.y + b.lado - 14, Math.max(b.y + 14, y)), dx, dy, t0: null });
    }
  }
  // las flechitas del borde (fuera del recorte del zoom): salen, laten y se van
  function avisos(c, t) {
    for (const a of est.avisos) if (a.t0 === null) a.t0 = t;
    est.avisos = est.avisos.filter(a => t - a.t0 < VIDA);
    c.save(); c.imageSmoothingEnabled = false;
    for (const a of est.avisos) {
      const k = (t - a.t0) / VIDA, sale = Math.sin(k * Math.PI * 3) * 4;
      c.globalAlpha = k < 0.75 ? 1 : (1 - k) * 4;
      flecha(c, a.x + a.dx * sale, a.y + a.dy * sale, a.dx, a.dy, 7.5, OSCURO);
      flecha(c, a.x + a.dx * sale, a.y + a.dy * sale, a.dx, a.dy, 6, '#ffd400');
    }
    c.restore();
  }
  return Object.freeze({ marcas, bocas, moneda, toque, avisos });
})();
