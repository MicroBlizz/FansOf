// Fans of Pop · EXPANSIÓN DE LAS MANÍAS DEL ESPACIO (dominio puro; tarea 748, nodo N1): qué burbujas caen ADEMÁS de las elegidas en una jugada del
// duelo con manías 'planeta' (el anillo de celdas a distancia de Chebyshev exacta 2 de la celda planeta), 'gemelas' (la pareja de cada gemela) o
// 'planetagemelas' (las dos, hasta punto fijo). Trabaja con bits de la forma (la burbuja b de la forma = bit b), sin reloj, azar, DOM ni SAVE.
// Solo se propaga a través de burbujas que siguen arriba: una pareja ya caída no arrastra su anillo ni su propia pareja.
'use strict';
const PP_DM_EXPANDE = Object.freeze((() => {
  const NUEVAS = Object.freeze(['planeta', 'gemelas', 'planetagemelas']);
  const llevaPlaneta = mania => mania === 'planeta' || mania === 'planetagemelas';
  const llevaGemelas = mania => mania === 'gemelas' || mania === 'planetagemelas';

  // celdas de la forma a distancia de Chebyshev EXACTAMENTE 2 de la celda t (i = y*n + x); mismo criterio que ppEfectoPlaneta
  function anillo(n, mask, t) {
    const x0 = t % n, y0 = (t - x0) / n, out = [];
    for (let y = Math.max(0, y0 - 2); y <= Math.min(n - 1, y0 + 2); y++) {
      for (let x = Math.max(0, x0 - 2); x <= Math.min(n - 1, x0 + 2); x++) {
        if (Math.max(Math.abs(x - x0), Math.abs(y - y0)) === 2 && mask[y * n + x]) out.push(y * n + x);
      }
    }
    return out;
  }

  // ---- validación (falla(txt) lanza el error del motor) ----
  const enForma = (v, pos) => Number.isInteger(v) && v >= 0 && v < pos.length && pos[v] >= 0;
  function validaPlaneta(p, pos, falla) {
    const hay = p.planeta !== undefined && p.planeta !== null;
    if (llevaPlaneta(p.mania) && !hay) falla('falta la celda «planeta» de la manía ' + p.mania);
    if (!llevaPlaneta(p.mania) && hay) falla('«planeta» solo va con la manía planeta o planetagemelas');
    if (hay && !enForma(p.planeta, pos)) falla('«planeta» tiene una celda fuera de la forma (' + p.planeta + ')');
  }
  function validaPareja(par, pos, vistas, falla) {
    if (!Array.isArray(par) || par.length !== 2) falla('cada pareja de «gemelas» lleva dos celdas');
    for (const c of par) {
      if (!enForma(c, pos)) falla('«gemelas» tiene una celda fuera de la forma (' + c + ')');
      if (vistas.has(c)) falla('«gemelas» repite la celda ' + c);
      vistas.add(c);
    }
  }
  function validaGemelas(p, pos, falla) {
    const hay = Array.isArray(p.gemelas) && p.gemelas.length > 0;
    if (llevaGemelas(p.mania) && !hay) falla('faltan las parejas «gemelas» de la manía ' + p.mania);
    if (!llevaGemelas(p.mania) && p.gemelas !== undefined && p.gemelas !== null) falla('«gemelas» solo va con la manía gemelas o planetagemelas');
    const vistas = new Set();
    if (hay) for (const par of p.gemelas) validaPareja(par, pos, vistas, falla);
  }
  const valida = (p, pos, falla) => { validaPlaneta(p, pos, falla); validaGemelas(p, pos, falla); };

  // ---- cálculo: por cada burbuja, las que arrastra al caer (desde la jugada) ----
  const bitDe = (c, pos) => 1 << pos[c];
  function arrastres(p, pos, K) {
    const adj = new Int32Array(K);
    if (llevaPlaneta(p.mania)) adj[pos[p.planeta]] |= anillo(p.n, p.mask, p.planeta).reduce((a, c) => a | bitDe(c, pos), 0);
    if (llevaGemelas(p.mania)) {
      for (const [a, b] of p.gemelas) { adj[pos[a]] |= bitDe(b, pos); adj[pos[b]] |= bitDe(a, pos); }
    }
    return adj;
  }
  // tablas por byte: UNION[k][v] = unión de los arrastres de las burbujas del byte k (8 a 15) cuyo bit está en v
  function tablasPorByte(adj, K) {
    const out = [];
    for (let k = 0; k * 8 < K; k++) {
      const t = new Int32Array(256);
      for (let v = 1; v < 256; v++) {
        const b = 31 - Math.clz32(v & -v), bajo = v & (v - 1);
        t[v] = t[bajo] | (k * 8 + b < K ? adj[k * 8 + b] : 0);
      }
      out.push(t);
    }
    return out;
  }

  // crea la expansión de una forma: `cae(s, bits)` = lo que cae al jugar `bits` con `s` arriba (siempre incluye `bits`, nunca lo que ya estaba caído)
  function crea(p, pos, K) {
    const tabla = tablasPorByte(arrastres(p, pos, K), K);
    const alcanza = r => ((tabla[0][r & 255] | (tabla[1] ? tabla[1][(r >> 8) & 255] : 0)) | r);
    function cae(s, bits) {
      let r = bits, nuevo = alcanza(r) & s | bits;
      while (nuevo !== r) { r = nuevo; nuevo = alcanza(r) & s | bits; }
      return r;
    }
    return Object.freeze({ cae });
  }

  // ---- vista previa (el motor sigue mandando): las celdas que caerían ADEMÁS de las elegidas ----
  // p = { n, mask, mania, planeta, gemelas }; `up` (opcional) = el tablero de antes de jugar (solo arrastra lo que sigue arriba; sin él, toda la forma)
  function vecinas(p, c) {
    const out = [];
    if (llevaPlaneta(p.mania) && c === p.planeta) out.push(...anillo(p.n, p.mask, p.planeta));
    if (llevaGemelas(p.mania)) for (const [a, b] of p.gemelas || []) { if (c === a) out.push(b); else if (c === b) out.push(a); }
    return out;
  }
  function extras(p, celdas, up) {
    const cae = new Set(celdas), cola = Array.from(celdas), out = [];
    while (cola.length) {
      for (const v of vecinas(p, cola.pop())) {
        if (cae.has(v) || (up ? !up[v] : !p.mask[v])) continue;
        cae.add(v); out.push(v); cola.push(v);
      }
    }
    return out.sort((a, b) => a - b);
  }

  return { NUEVAS, anillo, valida, crea, extras };
})());
if (typeof module !== 'undefined') module.exports = PP_DM_EXPANDE;
