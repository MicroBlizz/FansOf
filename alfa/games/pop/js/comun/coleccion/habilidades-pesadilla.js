// Fans of Pop · HABILIDADES DE PESADILLA DE LA REGIÓN 2 (dominio; tarea 152, nodo B3c): las cuentas de la Bola de cristal (el mínimo de toques
// que faltan), el Descarte (burbujas que no hay que tocar), la Tirita (filas hundidas), la Repetición (el mejor intento) y la Vista previa
// (qué casillas cambian). Funciones puras: sin SAVE, reloj, azar, red ni dibujo; `cruz(n, mask, i)` (las casillas que cambian al tocar i)
// llega de fuera. Las usa js/comun/mundos/pesadilla-companeros.js. En Pesadilla tocar da la vuelta a la burbuja y a sus cuatro vecinas
// («Lights Out»): una solución es el conjunto de casillas que, tocadas una vez cada una, dejan todo hundido; si el tablero tiene «huecos
// de solución» (el núcleo), hay varias y la mínima es la de menos casillas de todas.
'use strict';
const PP_PES = Object.freeze((() => {
  const TOPE_NUCLEO = 14;   // hasta 2^14 soluciones se miran todas (en 6x6 como mucho 36 casillas: unos pocos milisegundos); más allá, solo la que ya hay
  const casillas = mask => [...mask.keys()].filter(i => mask[i]);
  // la matriz «tocar la columna c cambia la fila f» de las casillas de la forma (no tiene por qué ser simétrica: el damero de la Pesadilla del mundo 16)
  function matriz(n, mask, cruz, vars) {
    const idx = new Map(vars.map((v, k) => [v, k])), m = vars.map(() => new Uint8Array(vars.length));
    vars.forEach((i, c) => { for (const j of cruz(n, mask, i)) m[idx.get(j)][c] = 1; });
    return m;
  }
  // eliminación de Gauss en GF(2) en el sitio: deja la matriz escalonada y devuelve las columnas pivote
  function escalona(m) {
    const V = m.length, piv = []; let fila = 0;
    for (let c = 0; c < V && fila < V; c++) {
      let p = fila; while (p < V && !m[p][c]) p++;
      if (p === V) continue;
      [m[fila], m[p]] = [m[p], m[fila]];
      for (let r = 0; r < V; r++) if (r !== fila && m[r][c]) for (let k = c; k < V; k++) m[r][k] ^= m[fila][k];
      piv.push(c); fila++;
    }
    return piv;
  }
  // el NÚCLEO del tablero: los conjuntos de casillas que, tocados, no cambian nada (cada solución más uno de ellos es otra solución).
  // Devuelve una lista de Uint8Array (1 = esa casilla va en el conjunto)
  function nucleo(n, mask, cruz) {
    const vars = casillas(mask), m = matriz(n, mask, cruz, vars), piv = escalona(m);
    const libres = [...vars.keys()].filter(c => !piv.includes(c));
    return libres.map(f => { const b = new Uint8Array(n * n); b[vars[f]] = 1; piv.forEach((c, r) => { if (m[r][f]) b[vars[c]] = 1; }); return b; });
  }
  // las soluciones de un estado: dada UNA solución (`sol`, lista de casillas) y el núcleo, todas son sol XOR una combinación del núcleo.
  // Recorre las 2^k combinaciones con el código de Gray (cada paso cambia un solo vector) y devuelve las mínimas (Uint8Array)
  function minimas(N, sol, base) {
    const actual = new Uint8Array(N), cuenta = v => v.reduce((a, x) => a + x, 0);
    for (const i of sol) actual[i] = 1;
    let minimo = cuenta(actual), optimas = [Uint8Array.from(actual)];
    for (let g = 1; g < (1 << base.length); g++) {
      const b = base[31 - Math.clz32(g & -g)];
      for (let i = 0; i < N; i++) actual[i] ^= b[i];
      const c = cuenta(actual);
      if (c < minimo) { minimo = c; optimas = []; }
      if (c === minimo) optimas.push(Uint8Array.from(actual));
    }
    return optimas;
  }
  // { minimo, optima (una de las mínimas, lista), union (casillas que están en alguna mínima, Set) o null, exacto }. Con el núcleo demasiado
  // grande no se miran todas: el mínimo es solo una cota de arriba (`exacto` false)
  function analiza(n, sol, base) {
    if (base.length > TOPE_NUCLEO) return Object.freeze({ minimo: sol.length, optima: [...sol], union: null, exacto: false });
    const o = minimas(n * n, sol, base), lista = v => [...v.keys()].filter(i => v[i]);
    return Object.freeze({ minimo: lista(o[0]).length, optima: lista(o[0]), union: new Set(o.flatMap(lista)), exacto: true });
  }
  // DESCARTE: las casillas que NO hay que tocar. Con todas las mínimas a la vista, las que no están en ninguna; si el núcleo es demasiado grande
  // para mirarlas, solo las que no están en NINGUNA solución (ni la nuestra ni sus variantes: nunca se tacha una que otra solución necesite).
  // Primero las levantadas (las que dan ganas de tocar) y luego por orden; `cuantas` como mucho
  function descartables(n, mask, up, sol, base, a, cuantas) {
    const ocupada = a.exacto ? a.union : new Set([...sol, ...base.flatMap(b => [...b.keys()].filter(i => b[i]))]);
    const libres = casillas(mask).filter(i => !ocupada.has(i));
    libres.sort((x, y) => (up[y] ? 1 : 0) - (up[x] ? 1 : 0) || x - y);
    return libres.slice(0, Math.max(0, cuantas));
  }
  // las marcas del Descarte que siguen valiendo ahora (una burbuja que ya no es de descarte pierde su marca)
  const vigentes = (marcas, ahora) => marcas.filter(i => ahora.includes(i));
  // TIRITA: las filas que este toque ha hundido del todo (antes tenían alguna levantada, ahora ninguna); solo cuentan las que tienen burbujas
  function filasHundidas(n, mask, antes, despues) {
    const filas = [];
    for (let y = 0; y < n; y++) {
      let hay = false, antesAlgo = false, ahoraAlgo = false;
      for (let x = 0; x < n; x++) { const i = y * n + x; if (!mask[i]) continue; hay = true; if (antes[i]) antesAlgo = true; if (despues[i]) ahoraAlgo = true; }
      if (hay && antesAlgo && !ahoraAlgo) filas.push(y);
    }
    return filas;
  }
  // REPETICIÓN: las burbujas que quedan levantadas, el mejor de dos intentos ({ celdas: toques en orden, quedan }) y lo que se enseña de él.
  // El mejor es el que deja MENOS burbujas levantadas; con las mismas, el de menos toques; con lo mismo, el que ya estaba. Uno sin toques no cuenta
  const quedan = (up, mask) => { let q = 0; for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) q++; return q; };
  function mejorIntento(a, b) {
    const vale = x => x && x.celdas && x.celdas.length > 0;
    if (!vale(b)) return vale(a) ? a : null;
    if (!vale(a)) return b;
    if (b.quedan !== a.quedan) return b.quedan < a.quedan ? b : a;
    return b.celdas.length < a.celdas.length ? b : a;
  }
  // los toques de un intento que cuentan de verdad: una casilla tocada dos veces se queda como estaba, así que no se enseña (el orden, el de la primera vez)
  function netas(celdas) {
    const veces = new Map();
    for (const i of celdas) veces.set(i, (veces.get(i) || 0) + 1);
    return [...veces].filter(([, v]) => v % 2).map(([i]) => i);
  }
  // VISTA PREVIA: qué casillas cambiarían al tocar i y cómo: { i, sube } (sube: está hundida y se levantaría)
  const vista = (n, mask, up, i, cruz) => (mask[i] ? cruz(n, mask, i).map(j => Object.freeze({ i: j, sube: !up[j] })) : []);
  return { TOPE_NUCLEO, nucleo, analiza, descartables, vigentes, filasHundidas, quedan, mejorIntento, netas, vista };
})());
