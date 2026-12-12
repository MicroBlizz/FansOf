// Fans of Pop · DUELOS CON MANÍAS (dominio puro; tarea 152, nodo A10b): el motor de los duelos de jefe en un tablero n×n (`mask[i]`=1 si hay burbuja en
// la forma, `up[i]`=1 si sigue arriba; i = y*n + x). Regla base 'tramo' (seguidas de una línea) o 'cruz' (las que quieras de una línea); con
// `diagonal` las diagonales en las dos direcciones también son líneas. Pierde quien revienta la última (misère), salvo la manía 'alreves'.
// Manías: nada, tope3, minimo2, candado, dorada, dosfilas, alreves, duras, rebrote y, del Espacio, planeta, gemelas, planetagemelas (su expansión: duelo-manias-expande.js). Sin SAVE, reloj, azar
// propio, DOM ni localStorage: el azar se inyecta (`azar()` en [0,1)). Lo resuelve una vez (memo exacto) para forma de 16 burbujas como mucho.
// Decisiones: una burbuja suelta cuenta como jugada de su FILA (para el candado); si una manía dejara sin jugadas, valen las de la regla base.
'use strict';
const PP_DUELO_MANIAS = Object.freeze((() => {
  const TOPE_BITS = 16, BROTES = 2, LIMITE_TABLA = 8e6;
  const MANIAS = ['nada', 'tope3', 'minimo2', 'candado', 'dorada', 'dosfilas', 'alreves', 'duras', 'rebrote'];
  const ESPACIO = ['planeta', 'gemelas', 'planetagemelas'], VALIDAS = MANIAS.concat(ESPACIO);
  const POP = new Uint8Array(1 << TOPE_BITS);
  for (let i = 1; i < POP.length; i++) POP[i] = POP[i >> 1] + (i & 1);

  // ---- utilidades pequeñas ----
  const pick = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  const minimoPor = (lista, f) => lista.reduce((m, x) => (m === null || f(x) < f(m) ? x : m), null);
  const maximoPor = (lista, f) => lista.reduce((m, x) => (m === null || f(x) > f(m) ? x : m), null);
  const falla = txt => { throw new Error('duelo-manias: ' + txt); };

  // ---- geometría: líneas y selecciones sobre la forma entera ----
  function lineasDe(n, mask, diagonal) {
    const tipos = [['f', (x, y) => y, 1], ['c', (x, y) => x, n]];
    if (diagonal) tipos.push(['d', (x, y) => x - y + n - 1, n + 1], ['a', (x, y) => x + y, n - 1]);
    const out = [];
    for (const [pref, clave, paso] of tipos) {
      const g = new Map();
      for (let i = 0; i < n * n; i++) {
        if (!mask[i]) continue;
        const k = clave(i % n, Math.floor(i / n));
        if (!g.has(k)) g.set(k, []);
        g.get(k).push(i);
      }
      for (const k of [...g.keys()].sort((a, b) => a - b)) out.push({ nombre: pref + k, celdas: g.get(k), paso });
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
  function segmentos(trozo) {
    const out = [];
    for (let a = 0; a < trozo.length; a++) for (let b = a; b < trozo.length; b++) out.push(trozo.slice(a, b + 1));
    return out;
  }
  function subconjuntos(celdas) {
    const out = [];
    for (let s = 1; s < (1 << celdas.length); s++) out.push(celdas.filter((_, j) => (s >> j) & 1));
    return out;
  }
  const seleccionesDe = (regla, l) => (regla === 'cruz' ? subconjuntos(l.celdas) : trozos(l.celdas, l.paso).flatMap(segmentos));
  const bitsDe = (celdas, pos) => celdas.reduce((a, i) => a | (1 << pos[i]), 0);

  // `unicas`: una selección por conjunto de burbujas (la suelta, en su fila); `todas`: una por (línea, conjunto), para 'dosfilas'
  function construyeSel(regla, lineas, pos) {
    const unicas = new Map(), todas = [];
    lineas.forEach((l, li) => {
      for (const c of seleccionesDe(regla, l)) {
        const e = { bits: bitsDe(c, pos), linea: li, n: c.length, celdas: c, lbs: null };
        if (!unicas.has(e.bits)) unicas.set(e.bits, e);
        // una burbuja suelta puede ir en cualquiera de sus líneas (siempre tiene dos): comodín (-1) y una sola vez
        if (c.length > 1) todas.push({ bits: e.bits, linea: -1, lineaReal: li });
        else if (!todas.some(x => x.bits === e.bits)) todas.push({ bits: e.bits, linea: -1, lineaReal: -1 });
      }
    });
    return { unicas: [...unicas.values()], todas };
  }

  // ---- validación de lo que pide `crea` ----
  function celdaDeForma(v, pos, nombre) {
    if (!Number.isInteger(v) || pos[v] === undefined || pos[v] < 0) falla('«' + nombre + '» tiene una celda fuera de la forma (' + v + ')');
    return v;
  }
  function validaForma(p, forma) {
    if (!p || !['tramo', 'cruz'].includes(p.regla)) falla('regla desconocida «' + (p && p.regla) + '» (solo tramo y cruz)');
    if (!VALIDAS.includes(p.mania)) falla('manía desconocida «' + p.mania + '»');
    if (!Number.isInteger(p.n) || p.n < 1 || !Array.isArray(p.mask) || p.mask.length !== p.n * p.n) falla('n y mask no encajan');
    if (forma.length > TOPE_BITS) falla('la forma tiene ' + forma.length + ' burbujas (máximo ' + TOPE_BITS + ')');
  }
  function validaDuras(p) {
    const hay = Array.isArray(p.duras) && p.duras.length > 0;
    if (p.mania === 'duras' && !hay) falla('faltan las celdas «duras» de la manía duras');
    if (p.mania !== 'duras' && hay) falla('«duras» solo va con la manía duras');
  }
  function validaDorada(p) {
    const hay = p.dorada !== undefined && p.dorada !== null;
    if (p.mania === 'dorada' && !hay) falla('falta la celda «dorada» de la manía dorada');
    if (p.mania !== 'dorada' && hay) falla('«dorada» solo va con la manía dorada');
  }
  const extrasDe = (p, pos) => ({
    duras: (p.duras || []).map(c => celdaDeForma(c, pos, 'duras')),
    dorada: p.mania === 'dorada' ? celdaDeForma(p.dorada, pos, 'dorada') : null,
  });
  const formaDe = mask => (Array.isArray(mask) ? mask.map((m, i) => (m ? i : -1)).filter(i => i >= 0) : []);
  const bitDe = (celda, pos) => (celda === null ? 0 : 1 << pos[celda]);

  // ---- el motor ----
  function crea(p) {
    const forma = formaDe(p && p.mask);
    validaForma(p, forma); validaDuras(p); validaDorada(p);
    const { regla, n, mask, mania } = p, diagonal = !!p.diagonal, K = forma.length;
    const pos = new Int16Array(n * n).fill(-1); forma.forEach((i, b) => { pos[i] = b; });
    const lineas = lineasDe(n, mask, diagonal);
    const lineaBits = lineas.map(l => bitsDe(l.celdas, pos));
    const sel = construyeSel(regla, lineas, pos);
    // (para «Mínimo 2», una suelta vale si está sola en una línea de dos celdas o más: las esquinas de una diagonal de una celda no cuentan)
    for (const m of sel.unicas) if (m.n === 1) m.lbs = lineaBits.filter(lb => (lb & m.bits) !== 0 && POP[lb] >= 2);
    const MISERE = mania !== 'alreves', CANDADO = mania === 'candado', REBROTE = mania === 'rebrote', DOSFILAS = mania === 'dosfilas';
    const { duras, dorada: doradaCelda } = extrasDe(p, pos);
    const ESP = ESPACIO.includes(mania);
    if (ESP && typeof PP_DM_EXPANDE === 'undefined') falla('falta cargar duelo-manias-expande.js');
    if (ESP || p.planeta != null || p.gemelas != null) PP_DM_EXPANDE.valida(p, pos, falla);
    const EXP = ESP ? PP_DM_EXPANDE.crea(p, pos, K) : null; // lo que cae además de lo elegido (null = nada: las manías de siempre)
    const durasBit = duras.map(c => bitDe(c, pos)), DURAS = durasBit.reduce((a, b) => a | b, 0), DORADA = bitDe(doradaCelda, pos);
    const nombresLinea = lineas.map(l => l.nombre);
    const filaBits = Array.from({ length: n }, (_, y) => forma.filter(i => Math.floor(i / n) === y).reduce((a, i) => a | (1 << pos[i]), 0));

    // ---- conversiones entre el estado público y los números del motor ----
    const celdasDe = bits => forma.filter((_, b) => (bits >> b) & 1);
    const upABits = up => forma.reduce((a, i, b) => (up[i] ? a | (1 << b) : a), 0);
    const compacta = gp => durasBit.reduce((a, b, j) => ((gp & b) ? a | (1 << j) : a), 0);
    function construye(s, gp, cand, br, t) {
      const up = new Array(n * n).fill(0);
      forma.forEach((i, b) => { if ((s >> b) & 1) up[i] = 1; });
      return Object.freeze({
        up: Object.freeze(up), golpes: Object.freeze(celdasDe(gp)), cand: cand < 0 ? null : nombresLinea[cand], brotes: br,
        dorada: (s & DORADA) ? doradaCelda : null, turno: t ? 'rival' : 'yo',
      });
    }
    function lineaCerrada(e, s) {
      if (!CANDADO || e.cand == null) return -1;
      const cand = nombresLinea.indexOf(e.cand);
      if (cand < 0) falla('línea cerrada desconocida «' + e.cand + '»');
      return (lineaBits[cand] & s) ? cand : -1;
    }
    const golpesDe = e => bitsDe((e.golpes || []).filter(c => pos[c] >= 0 && (DURAS & (1 << pos[c]))), pos);
    function interno(e) {
      if (!e || !Array.isArray(e.up) || e.up.length !== n * n) falla('estado inválido');
      const s = upABits(e.up);
      return { s, gp: golpesDe(e), cand: lineaCerrada(e, s), br: REBROTE ? e.brotes | 0 : 0, t: e.turno === 'rival' ? 1 : 0 };
    }
    function aBits(s, celdas) {
      if (!Array.isArray(celdas) || !celdas.length || new Set(celdas).size !== celdas.length) return null;
      let b = 0;
      for (const i of celdas) {
        if (!Number.isInteger(i) || i < 0 || i >= n * n || pos[i] < 0 || !((s >> pos[i]) & 1)) return null;
        b |= 1 << pos[i];
      }
      return b;
    }

    // ---- las jugadas legales de un estado (números): `{ bits, linea }` ----
    const cabe = (m, s) => (m.bits & s) === m.bits;
    const sola = (m, s) => m.lbs.some(lb => POP[lb & s] === 1);
    const FILTRO = {
      tope3: m => m.n <= 3,
      minimo2: (m, s) => m.n >= 2 || sola(m, s),
      candado: (m, s, cand) => m.linea !== cand,
    };
    // Las jugadas de un estado se escriben en buffers por nivel de recursión (sin reservar memoria en el cálculo): `BB` bits y `BL` línea
    const unicas = sel.unicas, todasS = sel.todas;
    const NIVELES = K + duras.length + BROTES + 3, NIVEL_PUB = NIVELES - 1;
    const maxJug = unicas.length + (DOSFILAS ? (todasS.length * (todasS.length - 1)) / 2 : 0);
    let BB = null, BL = null, LB = null, LL = null;
    function buffers() {
      if (BB) return;
      BB = Array.from({ length: NIVELES }, () => new Int32Array(maxJug)); BL = Array.from({ length: NIVELES }, () => new Int32Array(DOSFILAS ? 1 : maxJug));
      LB = new Int32Array(todasS.length); LL = new Int32Array(todasS.length);
    }
    function llenaBase(s, cand, niv, f) {
      buffers();
      const bits = BB[niv], lin = BL[niv];
      let c = 0;
      for (let i = 0; i < unicas.length; i++) {
        const m = unicas[i];
        if ((m.bits & s) === m.bits && (!f || f(m, s, cand))) { bits[c] = m.bits; lin[c++] = m.linea; }
      }
      return c;
    }
    function llenaParejas(s, niv) {
      const bits = BB[niv];
      let c = llenaBase(s, -1, niv, null), l = 0;
      for (const m of todasS) if ((m.bits & s) === m.bits) { LB[l] = m.bits; LL[l++] = m.lineaReal; }
      for (let a = 0; a < l; a++) {
        for (let b = a + 1; b < l; b++) if ((LB[a] & LB[b]) === 0 && (LL[a] !== LL[b] || LL[a] < 0)) bits[c++] = LB[a] | LB[b];
      }
      return c;
    }
    function llena(s, cand, niv) {
      buffers();
      if (DOSFILAS) return llenaParejas(s, niv);
      const f = FILTRO[mania], c = llenaBase(s, cand, niv, f);
      return c === 0 && f ? llenaBase(s, cand, niv, null) : c;
    }
    // jugadas de un estado como objetos `{ bits, linea }`, sin repetidas (para la API; el cálculo usa los buffers)
    function genera(s, cand) {
      const c = llena(s, cand, NIVEL_PUB), vistos = new Set(), out = [];
      for (let j = 0; j < c; j++) {
        const bits = BB[NIVEL_PUB][j];
        if (!vistos.has(bits)) { vistos.add(bits); out.push({ bits, linea: DOSFILAS ? -1 : BL[NIVEL_PUB][j] }); }
      }
      return out;
    }

    // ---- una jugada aplicada: el estado siguiente queda en T (se lee en seguida, antes de recursar) ----
    const T = { s: 0, gp: 0, cand: -1, br: 0, t: 0, repite: false, brote: -1 };
    function brota(s) {
      const filas = [];
      for (let y = 0; y < n; y++) { const c = POP[s & filaBits[y]]; if (c > 0) filas.push([c, y]); }
      filas.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (const [, y] of filas) {
        const huecos = filaBits[y] & ~s;
        if (huecos) return 31 - Math.clz32(huecos & -huecos);
      }
      return -1;
    }
    function transita(s, gp, br, t, m) {
      const fresca = m.bits & DURAS & ~gp;
      let s2 = s & ~(EXP ? EXP.cae(s, m.bits) : m.bits & ~fresca);
      const repite = s2 !== 0 && (m.bits & DORADA & s) !== 0;
      let brote = -1, br2 = br;
      if (s2 !== 0 && br > 0 && t === 0) {
        brote = brota(s2);
        if (brote >= 0) { s2 |= 1 << brote; br2 = br - 1; }
      }
      T.s = s2; T.gp = gp | fresca; T.cand = CANDADO && (lineaBits[m.linea] & s2) ? m.linea : -1; T.br = br2; T.t = repite ? t : 1 - t; T.repite = repite; T.brote = brote;
    }

    // ---- resolución exacta con memo: valor = distancia*2 + (gana quien mueve ? 1 : 0) ----
    const G = 1 << duras.length, C = CANDADO ? lineas.length + 1 : 1, BRM = REBROTE ? BROTES + 1 : 1, TM = REBROTE ? 2 : 1;
    const filasTabla = (1 << K) * G * C * BRM * TM;
    const tabla = filasTabla <= LIMITE_TABLA ? null : new Map(); // Map solo si la tabla en memoria sería enorme
    let memo = null;
    const clave = (s, gp, cand, br, t) => (((s * G + (G === 1 ? 0 : compacta(gp))) * C + cand + 1) * BRM + br) * TM + (REBROTE ? t : 0);
    const VALOR_FIN = MISERE ? 1 : 0, m1 = { bits: 0, linea: -1 };
    // Candado: de cada estado se calcula una vez, por línea, la mejor distancia ganadora y la peor; así vale para cualquier línea cerrada
    const NL = lineas.length;
    let aMenor = null, aMayor = null, aHecho = null;
    function agrega(s, niv) {
      if (!aMenor) { aMenor = new Int16Array((1 << K) * NL); aMayor = new Int16Array((1 << K) * NL); aHecho = new Uint8Array(1 << K); }
      if (aHecho[s]) return;
      const o = s * NL;
      for (let li = 0; li < NL; li++) { aMenor[o + li] = 255; aMayor[o + li] = -1; }
      const c = llenaBase(s, -1, niv, null), bits = BB[niv], lin = BL[niv];
      for (let j = 0; j < c; j++) {
        m1.bits = bits[j]; m1.linea = lin[j];
        transita(s, 0, 0, 0, m1);
        const h = valor(T.s, 0, T.cand, 0, 0, niv + 1), d = h >> 1, li = o + lin[j];
        if (!(h & 1) && d < aMenor[li]) aMenor[li] = d;
        if (d > aMayor[li]) aMayor[li] = d;
      }
      aHecho[s] = 1;
    }
    function valorCandado(s, cand, niv) {
      agrega(s, niv);
      const o = s * NL;
      let menor = 255, mayor = -1;
      for (let li = 0; li < NL; li++) {
        if (li === cand) continue;
        if (aMenor[o + li] < menor) menor = aMenor[o + li];
        if (aMayor[o + li] > mayor) mayor = aMayor[o + li];
      }
      if (mayor < 0) for (let li = 0; li < NL; li++) { menor = Math.min(menor, aMenor[o + li]); mayor = Math.max(mayor, aMayor[o + li]); }
      return ((menor < 255 ? 1 + menor : 1 + mayor) << 1) | (menor < 255 ? 1 : 0);
    }
    function valor(s, gp, cand, br, t, niv) {
      if (s === 0) return VALOR_FIN;
      const k = clave(s, gp, cand, br, t), previo = tabla ? tabla.get(k) : memo[k];
      if (previo !== undefined && previo >= 0) return previo;
      const v = CANDADO ? valorCandado(s, cand, niv) : (SIMPLE ? valorSimple(s, niv) : valorGeneral(s, gp, cand, br, t, niv));
      if (tabla) tabla.set(k, v); else memo[k] = v;
      return v;
    }
    // Manías sin estado extra (el estado es solo qué burbujas siguen arriba): camino corto, sin `transita`
    const SIMPLE = !CANDADO && !REBROTE && !DORADA && duras.length === 0;
    function valorSimple(s, niv) {
      const c = llena(s, -1, niv), bits = BB[niv];
      let hayG = false, menor = 255, mayor = 0;
      for (let j = 0; j < c; j++) {
        const s2 = s & ~(EXP ? EXP.cae(s, bits[j]) : bits[j]), h = s2 === 0 ? VALOR_FIN : (memo && memo[s2] >= 0 ? memo[s2] : valor(s2, 0, -1, 0, 0, niv + 1)), d = h >> 1;
        if (!(h & 1)) { hayG = true; if (d < menor) menor = d; }
        if (d > mayor) mayor = d;
      }
      return ((hayG ? 1 + menor : 1 + mayor) << 1) | (hayG ? 1 : 0);
    }
    function valorGeneral(s, gp, cand, br, t, niv) {
      const c = llena(s, cand, niv), bits = BB[niv], lin = BL[niv];
      let hayG = false, menor = 255, mayor = 0;
      for (let j = 0; j < c; j++) {
        m1.bits = bits[j]; m1.linea = DOSFILAS ? -1 : lin[j];
        transita(s, gp, br, t, m1);
        const rep = T.repite, h = valor(T.s, T.gp, T.cand, T.br, T.t, niv + 1), d = h >> 1;
        if (rep ? (h & 1) : !(h & 1)) { hayG = true; if (d < menor) menor = d; }
        if (d > mayor) mayor = d;
      }
      return ((hayG ? 1 + menor : 1 + mayor) << 1) | (hayG ? 1 : 0);
    }
    const resuelve = e => {
      if (!tabla && !memo) memo = new Int16Array(filasTabla).fill(-1);
      const x = interno(e);
      return valor(x.s, x.gp, x.cand, x.br, x.t, 0);
    };

    // ---- jugadas evaluadas ----
    function evalua(e) {
      const x = interno(e), out = [];
      if (!tabla && !memo) memo = new Int16Array(filasTabla).fill(-1);
      if (x.s === 0) return out;
      for (const m of genera(x.s, x.cand)) {
        transita(x.s, x.gp, x.br, x.t, m);
        const rep = T.repite, h = valor(T.s, T.gp, T.cand, T.br, T.t, 0);
        out.push({ bits: m.bits, linea: m.linea, celdas: celdasDe(m.bits), win: rep ? !!(h & 1) : !(h & 1), d: h >> 1 });
      }
      return out;
    }
    const mejorGanadora = ms => minimoPor(ms.filter(m => m.win), m => m.d);

    // ---- API ----
    function aplica(e, celdas) {
      const x = interno(e), bits = aBits(x.s, celdas);
      const m = bits === null ? null : genera(x.s, x.cand).find(j => j.bits === bits);
      if (!m) falla('jugada ilegal (' + JSON.stringify(celdas) + ')');
      transita(x.s, x.gp, x.br, x.t, m);
      const fin = T.s === 0 ? ((MISERE === (x.t === 1)) ? 'yo' : 'rival') : null;
      return Object.freeze({ estado: construye(T.s, T.gp, T.cand, T.br, T.t), repite: T.repite, brote: T.brote >= 0 ? forma[T.brote] : null, fin });
    }
    function legal(e, celdas) {
      const x = interno(e), bits = aBits(x.s, celdas);
      return bits !== null && genera(x.s, x.cand).some(j => j.bits === bits);
    }
    function encamino(e, celdas) {
      if (Array.isArray(celdas) && !celdas.length) return true;
      const x = interno(e), bits = aBits(x.s, celdas);
      return bits !== null && genera(x.s, x.cand).some(j => (j.bits & bits) === bits);
    }
    function ganadoraCon(e, celdas) {
      if (!Array.isArray(celdas) || new Set(celdas).size !== celdas.length) return null;
      const x = interno(e), bits = celdas.length ? aBits(x.s, celdas) : 0;
      if (bits === null) return null;
      const m = mejorGanadora(evalua(e).filter(j => (j.bits & bits) === bits));
      return m ? m.celdas.filter(c => !celdas.includes(c)) : null;
    }
    function elige(e, vista, azar) {
      const ms = evalua(e);
      if (!ms.length) return null;
      const ve = m => 1 + m.d <= vista, ganan = ms.filter(m => m.win && ve(m));
      if (ganan.length) {
        const mejor = Math.min(...ganan.map(m => m.d));
        return pick(ganan.filter(m => m.d === mejor), azar).celdas.slice();
      }
      const resto = ms.filter(m => !(!m.win && ve(m)));
      return (resto.length ? pick(resto, azar) : maximoPor(ms, m => m.d)).celdas.slice();
    }
    return Object.freeze({
      inicio: up => {
        if (!Array.isArray(up) || up.length !== n * n) falla('up no encaja con la forma');
        const s = upABits(up);
        return construye(s, 0, -1, REBROTE ? BROTES : 0, 0);
      },
      jugadas: e => { const x = interno(e); return x.s === 0 ? [] : genera(x.s, x.cand).map(m => celdasDe(m.bits)); },
      legal,
      encamino,
      aplica,
      gana: e => (resuelve(e) & 1) === 1,
      distancia: e => resuelve(e) >> 1,
      ganadora: e => { const m = mejorGanadora(evalua(e)); return m ? m.celdas.slice() : null; },
      ganadoraCon,
      elige,
    });
  }
  return { crea, MANIAS: Object.freeze(MANIAS.slice()), MANIAS_ESPACIO: Object.freeze(ESPACIO.slice()) };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_MANIAS;
