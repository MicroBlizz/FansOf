// Fans Of Nova · NV.Pilas: de un PNG a una pila de lonchas (modo 3D, flag nova-3d, ADR 255). Dominio puro: trabaja con arrays RGBA y tamaños, sin DOM, reloj ni azar.
// Silueta desde el alfa, distancia (chaflán) al borde, relieve de cada píxel (bot/top), color medio, apilado de capas (cara de arriba = el color del PNG; lados mezclados
// con el color medio y más oscuros abajo), alturas de los anclajes y silueta para la sombra. Las torretas (base y cañón) se pintan aquí con formas. El adaptador (pilas-nova.js) hace el canvas.
'use strict';
NV.Pilas = (() => {
  const UMBRAL = 110, INF = 1e9, DIAG = 1.41;

  // ---- silueta, distancia, relieve ----
  // 1 donde el alfa pasa del umbral
  function silueta(d, n, umbral = UMBRAL) {
    const s = new Uint8Array(n);
    for (let i = 0; i < n; i++) s[i] = d[i * 4 + 3] > umbral ? 1 : 0;
    return s;
  }
  const valor = (D, w, h, x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : D[y * w + x]);
  function pasada(D, w, h, x, y, sx, sy) {   // un píxel de una pasada del chaflán, mirando hacia (sx, sy)
    const i = y * w + x;
    if (D[i]) D[i] = Math.min(D[i], valor(D, w, h, x + sx, y) + 1, valor(D, w, h, x, y + sy) + 1, valor(D, w, h, x + sx, y + sy) + DIAG, valor(D, w, h, x - sx, y + sy) + DIAG);
  }
  // distancia (chaflán 1 / 1,41) de cada píxel lleno al vacío más cercano; fuera de la imagen cuenta como vacío
  function distancia(lleno, w, h) {
    const D = new Float32Array(w * h);
    for (let i = 0; i < D.length; i++) D[i] = lleno[i] ? INF : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) pasada(D, w, h, x, y, -1, -1);
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) pasada(D, w, h, x, y, 1, 1);
    return D;
  }
  // Cuánto del grosor lleva un píxel a una fracción u (0 a 1) del redondeo: «circulo» (por defecto) sube enseguida y deja el canto casi recto;
  // «lente» sube despacio desde el borde (parábola), así el canto se afina y la pieza no parece una losa
  const PERFILES = { circulo: u => Math.sqrt(1 - (1 - u) * (1 - u)), lente: u => 1 - (1 - u) * (1 - u) };
  // [bot, top] de un píxel a distancia `dist` del borde. op = { z, min, max, redondeo, abajo, perfil } en píxeles de la pila
  function alturaPixel(dist, op) {
    const u = Math.min(1, dist / Math.max(1, op.redondeo)), t = op.min + (op.max - op.min) * (PERFILES[op.perfil] || PERFILES.circulo)(u);
    return [Math.max(0, Math.round(op.z - t * op.abajo)), Math.round(op.z + t)];
  }
  function relieve(lleno, dist, op) {
    const n = lleno.length, bot = new Int16Array(n).fill(-1), top = new Int16Array(n).fill(-1);
    for (let i = 0; i < n; i++) {
      if (!lleno[i]) continue;
      const a = alturaPixel(dist[i], op); bot[i] = a[0]; top[i] = a[1];
    }
    return { bot, top };
  }
  // color medio de los píxeles llenos (0,0,0 si no hay ninguno)
  function colorMedio(d, lleno) {
    let r = 0, g = 0, b = 0, k = 0;
    for (let i = 0; i < lleno.length; i++) if (lleno[i]) { r += d[i * 4]; g += d[i * 4 + 1]; b += d[i * 4 + 2]; k++; }
    return [r / k || 0, g / k || 0, b / k || 0];
  }
  // Una capa lista para apilar: el PNG (ya al tamaño de la pila) con su relieve. op añade x, y = dónde cae su esquina dentro de la pila.
  function capa(d, w, h, op) {
    const lleno = silueta(d, w * h), r = relieve(lleno, distancia(lleno, w, h), op);
    return { w, h, d, bot: r.bot, top: r.top, media: colorMedio(d, lleno), x: op.x || 0, y: op.y || 0 };
  }
  // el parámetro de una pieza (tabla NOVA_PILAS) pasado a píxeles de la pila; f = píxeles por unidad (nave) o tamaño en píxeles (enemigo)
  function escalaOp(p, f) { return { z: p.z * f, min: Math.max(1, p.min * f), max: Math.max(2, p.max * f), redondeo: p.redondeo * f, abajo: p.abajo, ...(p.perfil ? { perfil: p.perfil } : {}) }; }

  // ---- apilar ----
  const altoPila = capas => capas.reduce((a, k) => k.top.reduce((m, t) => Math.max(m, t + 1), a), 1);
  // color del píxel i de la capa k en la loncha z (entre bo y to): el de arriba tal cual; los lados, mezcla con el medio y más oscuros abajo
  function colorLoncha(k, i, z, bo, to) {
    if (z === to) return [k.d[i * 4], k.d[i * 4 + 1], k.d[i * 4 + 2]];
    const s = 0.48 + 0.3 * (z - bo) / Math.max(1, to - bo);
    return [0, 1, 2].map(c => (k.d[i * 4 + c] * 0.45 + k.media[c] * 0.55) * s);
  }
  function pintaColumna(hojas, k, i, j) {
    const bo = k.bot[i], to = k.top[i];
    for (let z = bo; z <= to; z++) {
      const o = hojas[z], col = colorLoncha(k, i, z, bo, to);
      o[j * 4] = col[0]; o[j * 4 + 1] = col[1]; o[j * 4 + 2] = col[2]; o[j * 4 + 3] = 255;
    }
  }
  function pintaCapa(P, k, an, la) {
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) {
      const i = y * k.w + x, gx = x + k.x, gy = y + k.y;
      if (k.top[i] < 0 || gx < 0 || gy < 0 || gx >= an || gy >= la) continue;
      const j = gy * an + gx;
      pintaColumna(P.hojas, k, i, j);
      P.alturas[j] = Math.max(P.alturas[j], k.top[i]); P.sombra[j] = 255;
    }
  }
  // Varias capas en una pila de an × la: { hojas: [RGBA], alturas (Int16, -1 vacío), sombra (alfa 0/255 de la silueta), an, la }
  function apila(capas, an, la) {
    const P = { an, la, hojas: Array.from({ length: altoPila(capas) }, () => new Uint8ClampedArray(an * la * 4)), alturas: new Int16Array(an * la).fill(-1), sombra: new Uint8ClampedArray(an * la) };
    for (const k of capas) pintaCapa(P, k, an, la);
    return P;
  }
  // altura (en lonchas) de la cara de arriba en (x, y) de la pila, o `defecto` si ahí no hay nada o cae fuera
  function alturaAnclaje(alturas, an, la, x, y, defecto) {
    const gx = Math.round(x), gy = Math.round(y);
    if (gx < 0 || gy < 0 || gx >= an || gy >= la) return defecto;
    const a = alturas[gy * an + gx];
    return a >= 0 ? a + 1 : defecto;
  }
  // Dónde cae cada pieza en la pila. piezas = [{ l, t, ancho, alto, param }] en unidades (esquina superior izquierda y medida); f = píxeles por unidad.
  // Da { an, la, ox, oy (el origen de las unidades dentro de la pila), items: [{ w, h, x, y, op }] }
  function disposicion(piezas, f) {
    const x0 = Math.min(...piezas.map(p => p.l)), y0 = Math.min(...piezas.map(p => p.t));
    const x1 = Math.max(...piezas.map(p => p.l + p.ancho)), y1 = Math.max(...piezas.map(p => p.t + p.alto));
    return {
      an: Math.ceil((x1 - x0) * f) + 2, la: Math.ceil((y1 - y0) * f) + 2, ox: -x0 * f + 1, oy: -y0 * f + 1,
      items: piezas.map(p => ({ w: Math.max(2, Math.round(p.ancho * f)), h: Math.max(2, Math.round(p.alto * f)), x: Math.round((p.l - x0) * f) + 1, y: Math.round((p.t - y0) * f) + 1, op: escalaOp(p.param, f) }))
    };
  }
  // tamaño en píxeles redondeado hacia arriba a un escalón (`paso` por octava): reduce el número de tamaños distintos que hay que cocinar
  function escalon(px, paso = 4) { return Math.max(1, Math.round(Math.pow(2, Math.ceil(Math.log2(Math.max(1, px)) * paso) / paso))); }

  // ---- torretas por código: base (disco) y cañón (tubos o bolas) aparte, para que gire ----
  const TUBOS = { railgun: [[0, 0.2, 2.2]], laser: [[0, 0.14, 1.7]], flak: [[-0.45, 0.2, 1.4], [0.45, 0.2, 1.4]] };   // [x, medio ancho, largo] en radios
  const BOLAS = { lanzador: [[-0.5, -0.5, 0.42], [0.5, -0.5, 0.42]] };                                                  // [x, y, radio] en radios
  const enTubo = (dx, dy, R, [x, a, l]) => Math.abs(dx - x * R) <= a * R && dy <= 0 && dy >= -l * R;
  const enBola = (dx, dy, R, [x, y, r]) => Math.hypot(dx - x * R, dy - y * R) <= r * R;
  const enCanon = (tipo, dx, dy, R) => (TUBOS[tipo] || []).some(t => enTubo(dx, dy, R, t)) || (BOLAS[tipo] || []).some(b => enBola(dx, dy, R, b));
  const hexa = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const sombrea = (col, s) => col.map(v => v * s);
  // Medidas de una torreta de radio R (píxeles de la pila): lado del lienzo cuadrado, lonchas de la base (hb) y de todo (alto)
  function medidasTorreta(R) {
    const r = Math.max(2, R), L = Math.ceil(r * 2.3) * 2 + 2, hb = Math.max(2, Math.round(r * 0.7));
    return { R: r, L, hb, alto: hb + Math.max(2, Math.round(r * 0.45)) };
  }
  function hojasTorreta(m, z0, nz, color) {   // nz lonchas desde z0; color(z, dx, dy, r) da [r,g,b] o null; la cara de arriba, entera; los lados, 0,72
    const { L } = m, c = L / 2, hojas = [];
    for (let z = 0; z < nz; z++) {
      const o = new Uint8ClampedArray(L * L * 4);
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
        const dx = x - c + 0.5, dy = y - c + 0.5, col = color(z0 + z, dx, dy);
        if (!col) continue;
        const arriba = z === nz - 1 || !color(z0 + z + 1, dx, dy), p = sombrea(col, arriba ? 1 : 0.72), i = (y * L + x) * 4;
        o[i] = p[0]; o[i + 1] = p[1]; o[i + 2] = p[2]; o[i + 3] = 255;
      }
      hojas.push(o);
    }
    return { hojas, an: L, la: L, sombra: new Uint8ClampedArray(L * L) };   // sin sombra propia: la torreta ya va sobre la sombra de la nave
  }
  // La base: un disco gris azulado de hb lonchas
  function baseTorreta(rr, f, base) {
    const m = medidasTorreta(rr * f), col = (z, dx, dy) => (Math.hypot(dx, dy) <= m.R ? base : null);   // (hojasTorreta solo pide lonchas de 0 a hb - 1)
    return Object.assign(hojasTorreta(m, 0, m.hb, col), { hb: m.hb, R: m.R });
  }
  // El cañón (sin base), de la loncha hb - 1 hacia arriba: el cañón del tipo y, en el centro, la luz del color de la carga. null si el tipo no tiene cañón.
  function canonTorreta(tipo, rr, f, canon, color) {
    if (!TUBOS[tipo] && !BOLAS[tipo]) return null;
    const m = medidasTorreta(rr * f), pip = hexa(color), z0 = m.hb - 1, nz = m.alto - z0;
    const col = (z, dx, dy) => {
      const r = Math.hypot(dx, dy);
      if (z === z0 && r <= m.R) return r <= m.R * 0.45 ? pip : null;   // dentro del disco, a esa altura, solo se ve la luz: lo demás es la base
      return enCanon(tipo, dx, dy, m.R) ? (z === m.alto - 1 ? canon : sombrea(canon, 0.7)) : null;
    };
    return Object.assign(hojasTorreta(m, z0, nz, col), { sube: z0, alto: m.alto, R: m.R });
  }

  return { UMBRAL, silueta, distancia, alturaPixel, relieve, colorMedio, capa, escalaOp, apila, alturaAnclaje, disposicion, escalon, enCanon, medidasTorreta, baseTorreta, canonTorreta };
})();
