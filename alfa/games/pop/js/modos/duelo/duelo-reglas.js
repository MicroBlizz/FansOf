// Fans of Pop · REGLAS DE LOS DUELOS (dominio puro; tarea 486): Nim «misère» en un tablero n×n (`mask[i]`=1 si hay burbuja en la forma, `up[i]`=1 si
// sigue arriba; i = y*n + x). Pierde quien revienta la última. Tres reglas: 'filas' (las que quieras de UNA fila), 'tramo' (seguidas de una fila o
// de una columna) y 'cruz' (las que quieras de una fila o de una columna). `crea(regla, n, mask)` devuelve el motor: jugadas, legal, encamino,
// gana, distancia, ganadora, ganadoraCon y elige. Sin SAVE, reloj, azar propio, DOM ni localStorage: el azar se inyecta (`azar()` en [0,1)).
// 'tramo' y 'cruz' (forma de 16 burbujas como mucho) se resuelven una vez con todos los subconjuntos en bits; 'filas' con la cuenta de Nim.
'use strict';
const PP_DUELO_REGLAS = Object.freeze((() => {
  const TOPE_BITS = 16;

  // ---- utilidades pequeñas ----
  const pick = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  function extremo(lista, f, mayor) {
    let m = null;
    for (const x of lista) if (m === null || (mayor ? f(x) > f(m) : f(x) < f(m))) m = x;
    return m;
  }
  const filaDe = (n, i) => Math.floor(i / n);
  const colDe = (n, i) => i % n;
  const unica = (n, celdas, f) => celdas.every(i => f(n, i) === f(n, celdas[0]));
  const seguidas = (orden, paso) => orden.every((v, k) => k === 0 || v - orden[k - 1] === paso);
  const ascendente = celdas => celdas.slice().sort((a, b) => a - b);

  // ---- ¿es una selección válida y legal? ----
  function validas(n, mask, up, celdas) {
    if (!Array.isArray(celdas) || !celdas.length || new Set(celdas).size !== celdas.length) return false;
    return celdas.every(i => Number.isInteger(i) && i >= 0 && i < n * n && mask[i] && up[i]);
  }
  function cumple(regla, n, celdas) {
    const fila = unica(n, celdas, filaDe), col = unica(n, celdas, colDe);
    if (regla === 'filas') return fila;
    if (regla === 'cruz') return fila || col;
    const orden = ascendente(celdas);
    return (fila && seguidas(orden, 1)) || (col && seguidas(orden, n));
  }

  // ---- las jugadas posibles sobre la forma entera (tramo y cruz) ----
  function lineas(n, mask) {
    const out = [];
    for (let y = 0; y < n; y++) {
      const l = []; for (let x = 0; x < n; x++) if (mask[y * n + x]) l.push(y * n + x);
      if (l.length) out.push({ celdas: l, paso: 1 });
    }
    for (let x = 0; x < n; x++) {
      const l = []; for (let y = 0; y < n; y++) if (mask[y * n + x]) l.push(y * n + x);
      if (l.length) out.push({ celdas: l, paso: n });
    }
    return out;
  }
  function trozos(celdas, paso) {
    const out = []; let cur = [];
    for (const i of celdas) {
      if (cur.length && i - cur[cur.length - 1] !== paso) { out.push(cur); cur = []; }
      cur.push(i);
    }
    if (cur.length) out.push(cur);
    return out;
  }
  const subconjuntos = celdas => {
    const out = [];
    for (let s = 1; s < (1 << celdas.length); s++) out.push(celdas.filter((_, j) => (s >> j) & 1));
    return out;
  };
  function segmentos(trozo) {
    const out = [];
    for (let a = 0; a < trozo.length; a++) for (let b = a; b < trozo.length; b++) out.push(trozo.slice(a, b + 1));
    return out;
  }
  function candidatas(regla, n, mask) {
    const vistas = new Map();
    for (const l of lineas(n, mask)) {
      const grupos = regla === 'cruz' ? [l.celdas] : trozos(l.celdas, l.paso);
      for (const g of grupos) for (const c of (regla === 'cruz' ? subconjuntos(g) : segmentos(g))) vistas.set(c.join(','), c);
    }
    return [...vistas.values()];
  }

  // ---- motor compacto (tramo y cruz): gana y distancia de cada subconjunto de la forma ----
  function resuelveEstado(s, bits, G, D) {
    let gana = 0, menor = 255, mayor = 0;
    for (let j = 0; j < bits.length; j++) {
      const b = bits[j];
      if ((b & s) !== b) continue;
      const c = s ^ b;
      if (!G[c]) { gana = 1; if (D[c] < menor) menor = D[c]; }
      if (D[c] > mayor) mayor = D[c];
    }
    G[s] = gana; D[s] = 1 + (gana ? menor : mayor);
  }
  function crearCompacto(regla, n, mask) {
    const forma = []; for (let i = 0; i < n * n; i++) if (mask[i]) forma.push(i);
    if (forma.length > TOPE_BITS) throw new Error('duelo-reglas: la forma de «' + regla + '» tiene ' + forma.length + ' burbujas (máximo ' + TOPE_BITS + ')');
    const pos = new Int16Array(n * n).fill(-1); forma.forEach((i, b) => { pos[i] = b; });
    const movs = candidatas(regla, n, mask).map(c => ({ celdas: c, bits: c.reduce((a, i) => a | (1 << pos[i]), 0) }));
    const bits = Int32Array.from(movs.map(m => m.bits));
    let G = null, D = null;
    function resuelve() {
      if (G) return;
      G = new Uint8Array(1 << forma.length); D = new Uint8Array(1 << forma.length); G[0] = 1;
      for (let s = 1; s < G.length; s++) resuelveEstado(s, bits, G, D);
    }
    const estado = up => { let s = 0; for (let b = 0; b < forma.length; b++) if (up[forma[b]]) s |= 1 << b; return s; };
    return {
      gana: up => { resuelve(); return !!G[estado(up)]; },
      distancia: up => { resuelve(); return D[estado(up)]; },
      movs(up) {
        resuelve(); const s = estado(up), out = [];
        for (const m of movs) if ((m.bits & s) === m.bits) { const c = s ^ m.bits; out.push({ celdas: m.celdas, fuente: m.celdas, k: m.celdas.length, g: !!G[c], d: D[c] }); }
        return out;
      },
    };
  }

  // ---- motor de 'filas': Nim misère por las cuentas de cada fila ----
  function ganaCuentas(c) {
    const v = c.filter(h => h > 0);
    if (!v.length) return true;
    if (!v.some(h => h > 1)) return v.length % 2 === 0;
    return v.reduce((a, h) => a ^ h, 0) !== 0;
  }
  function hijosCuentas(c) {
    const out = [], vistos = new Set();
    c.forEach((h, i) => {
      if (!h || vistos.has(h)) return;
      vistos.add(h);
      for (let k = 1; k <= h; k++) { const hijo = c.slice(); hijo[i] -= k; out.push(hijo); }
    });
    return out;
  }
  function crearFilas(n, mask) {
    const memo = new Map();
    function distCuentas(c) {
      const clave = c.filter(h => h > 0).sort((a, b) => a - b).join(',');
      if (memo.has(clave)) return memo.get(clave);
      let d = 0;
      if (clave) {
        const hijos = hijosCuentas(c).map(h => ({ g: ganaCuentas(h), d: distCuentas(h) }));
        const elegibles = ganaCuentas(c) ? hijos.filter(h => !h.g) : hijos;
        d = 1 + Math[ganaCuentas(c) ? 'min' : 'max'](...elegibles.map(h => h.d));
      }
      memo.set(clave, d);
      return d;
    }
    const arriba = (up, y) => { const l = []; for (let x = 0; x < n; x++) if (mask[y * n + x] && up[y * n + x]) l.push(y * n + x); return l; };
    const cuentas = up => Array.from({ length: n }, (_, y) => arriba(up, y).length);
    return {
      gana: up => ganaCuentas(cuentas(up)),
      distancia: up => distCuentas(cuentas(up)),
      movs(up) {
        const c = cuentas(up), out = [];
        for (let y = 0; y < n; y++) {
          const fuente = arriba(up, y);
          for (let k = 1; k <= fuente.length; k++) {
            const hijo = c.slice(); hijo[y] -= k;
            out.push({ celdas: fuente.slice(0, k), fuente, k, g: ganaCuentas(hijo), d: distCuentas(hijo) });
          }
        }
        return out;
      },
    };
  }

  // ---- lo común a todas las reglas, sobre `movs(up)` ----
  function muestra(fuente, k, azar) {
    const a = fuente.slice();
    for (let j = 0; j < k; j++) {
      const r = Math.min(a.length - 1, j + Math.floor(azar() * (a.length - j)));
      [a[j], a[r]] = [a[r], a[j]];
    }
    return ascendente(a.slice(0, k));
  }
  const materializa = (m, azar) => (m.k < m.fuente.length ? muestra(m.fuente, m.k, azar) : m.celdas.slice());
  function ganadoraDe(ms) {
    const m = extremo(ms.filter(x => !x.g), x => x.d, false);
    return m ? m.celdas.slice() : null;
  }
  function ganadoraCon(ms, celdas) {
    if (!Array.isArray(celdas) || new Set(celdas).size !== celdas.length) return null;
    const m = extremo(ms.filter(x => !x.g && celdas.length <= x.k && celdas.every(c => x.fuente.includes(c))), x => x.d, false);
    return m ? m.fuente.filter(c => !celdas.includes(c)).slice(0, m.k - celdas.length) : null;
  }
  function eligeDe(ms, vista, azar) {
    if (!ms.length) return null;
    const ve = m => 1 + m.d <= vista;
    const ganan = ms.filter(m => !m.g && ve(m));
    let m;
    if (ganan.length) {
      const mejor = Math.min(...ganan.map(x => x.d));
      m = pick(ganan.filter(x => x.d === mejor), azar);
    } else {
      const resto = ms.filter(x => !(x.g && ve(x)));
      m = resto.length ? pick(resto, azar) : extremo(ms, x => x.d, true);
    }
    return materializa(m, azar);
  }

  function crea(regla, n, mask) {
    if (regla !== 'filas' && regla !== 'tramo' && regla !== 'cruz') throw new Error('duelo-reglas: regla desconocida «' + regla + '»');
    const core = regla === 'filas' ? crearFilas(n, mask) : crearCompacto(regla, n, mask);
    const legal = (up, celdas) => validas(n, mask, up, celdas) && cumple(regla, n, celdas);
    return Object.freeze({
      jugadas: up => core.movs(up).map(m => m.celdas.slice()),
      legal,
      encamino: (up, celdas) => (Array.isArray(celdas) && !celdas.length) || legal(up, celdas),
      gana: up => core.gana(up),
      distancia: up => core.distancia(up),
      ganadora: up => ganadoraDe(core.movs(up)),
      ganadoraCon: (up, celdas) => ganadoraCon(core.movs(up), celdas),
      elige: (up, vista, azar) => eligeDe(core.movs(up), vista, azar),
    });
  }
  return { crea };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_REGLAS;
