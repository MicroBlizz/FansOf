// Fans of Pop · el TÚNEL de la región 3 «Mundo Píxel» (tarea 614; reglas: docs/pop/region-3/reglas.md, ADR 310). Lo que sale por un borde entra por
// el otro: la primera y la última burbuja de una fila (o columna) con túnel se alcanzan entre sí, aunque la forma no toque el borde del cuadrado.
// El túnel viaja DENTRO de la máscara como bits (mask[i] sigue siendo verdadero si hay burbuja, así que todo el código que solo mira
// «¿hay burbuja?» no cambia): bit 1 = burbuja, bit 2 = «la fila de esta casilla tiene túnel», bit 4 = «su columna tiene túnel».
// Lo usan ppCruz (js/comun/mundos/niveles.js) y ppAspa (js/comun/mundos/regiones/trucos.js). Lógica pura: sin reloj ni guardado; el azar lo pone el nivel.
'use strict';
const PP_TUNEL = Object.freeze({ fila: 2, columna: 4 });
// la primera y la última burbuja de la fila `k` (o de la columna `k`), como índices de casilla; null si no hay ninguna
function ppExtremos(n, mask, k, porFila) {
  let a = -1, b = -1;
  for (let c = 0; c < n; c++) {
    const i = porFila ? k * n + c : c * n + k;
    if (mask[i]) { if (a < 0) a = i; b = i; }
  }
  return a < 0 ? null : [a, b];
}
// ¿son vecinas de las de siempre (pegadas en su línea)?
const ppPegadas = (n, a, b, porFila) => Math.abs(a - b) === (porFila ? 1 : n);
// el otro extremo de la línea de i si i es uno de sus extremos y no son vecinas (si no, -1)
function ppOtroExtremo(n, mask, i, k, porFila) {
  const e = ppExtremos(n, mask, k, porFila);
  if (!e || e[0] === e[1]) return -1;
  const otro = e[0] === i ? e[1] : e[1] === i ? e[0] : -1;
  return otro < 0 || ppPegadas(n, i, otro, porFila) ? -1 : otro;
}
// las casillas EXTRA que alcanza i por túnel (sin duplicados): vacío si su fila y su columna no tienen túnel, si i no es un extremo o si ya son vecinas
function ppVecinasTunel(n, mask, i) {
  const x = i % n, y = (i - x) / n, v = [];
  if (mask[i] & PP_TUNEL.fila) { const o = ppOtroExtremo(n, mask, i, y, true); if (o >= 0) v.push(o); }
  if (mask[i] & PP_TUNEL.columna) { const o = ppOtroExtremo(n, mask, i, x, false); if (o >= 0 && !v.includes(o)) v.push(o); }
  return v;
}
// la esquina (x, y) de un aspa que se sale de la forma, ¿dónde cae por túnel? `dx`, `dy`: hacia dónde iba. Si se sale del tramo de su fila (y la
// fila tiene túnel) cae en el otro extremo de esa fila; si no, igual con su columna. -1 si no cae en ninguna
function ppEsquinaTunel(n, mask, x, y, dx, dy) {
  if (y >= 0 && y < n) {
    const e = ppExtremos(n, mask, y, true);
    if (e && e[0] !== e[1] && (mask[e[0]] & PP_TUNEL.fila) && (x < e[0] % n || x > e[1] % n)) return dx < 0 ? e[1] : e[0];
  }
  if (x >= 0 && x < n) {
    const e = ppExtremos(n, mask, x, false);
    if (e && e[0] !== e[1] && (mask[e[0]] & PP_TUNEL.columna) && (y < (e[0] - x) / n || y > (e[1] - x) / n)) return dy < 0 ? e[1] : e[0];
  }
  return -1;
}
// las líneas (filas o columnas) con 2 o más burbujas no vecinas: sus índices de línea
function ppLineasTunel(n, mask, porFila) {
  const v = [];
  for (let k = 0; k < n; k++) { const e = ppExtremos(n, mask, k, porFila); if (e && !ppPegadas(n, e[0], e[1], porFila) && e[0] !== e[1]) v.push(k); }
  return v;
}
// cuántas filas con túnel lleva el nivel `l` de `niveles` cuando son «algunas»: 1 en el primero, hasta la mitad de las válidas en el último, creciendo
function ppTunelCuantas(validas, l, niveles) {
  const tope = Math.max(1, Math.floor(validas / 2)), prog = niveles > 1 ? (l - 1) / (niveles - 1) : 0;
  return Math.min(validas, Math.round(1 + (tope - 1) * prog));
}
// baraja (Fisher-Yates) una copia de la lista con el azar del nivel
function ppBarajaTunel(lista, az) {
  const v = lista.slice();
  for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
  return v;
}
// pone el bit de túnel en todas las burbujas de la línea k
function ppMarcaLinea(n, mk, k, porFila) {
  for (let c = 0; c < n; c++) { const i = porFila ? k * n + c : c * n + k; if (mk[i]) mk[i] |= porFila ? PP_TUNEL.fila : PP_TUNEL.columna; }
}
// el truco del mundo: `tunel` = { filas: 'algunas'|'todas'|null, columnas: 'todas'|null } (dato del mundo). Pone los bits en `mk` (en el sitio)
function ppPonTunel({ n, mk, tunel, az, l, niveles }) {
  if (!tunel) return;
  const filas = ppLineasTunel(n, mk, true), cols = ppLineasTunel(n, mk, false);   // se miden antes de poner ningún bit
  // «algunas»: las filas más anchas primero (donde el túnel más se nota; a igual ancho, al azar del nivel)
  const ancho = k => { const e = ppExtremos(n, mk, k, true); return e[1] - e[0]; };
  const dellas = tunel.filas === 'algunas' ? ppBarajaTunel(filas, az).sort((a, b) => ancho(b) - ancho(a)).slice(0, ppTunelCuantas(filas.length, l, niveles)) : tunel.filas === 'todas' ? filas : [];
  for (const k of dellas) ppMarcaLinea(n, mk, k, true);
  if (tunel.columnas === 'todas') for (const k of cols) ppMarcaLinea(n, mk, k, false);
}
