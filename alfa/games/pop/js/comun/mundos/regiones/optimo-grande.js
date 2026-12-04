// Fans of Pop · el CALCULADOR DE TOQUES EXACTO para tableros grandes (tarea 152, nodo A14). ppOptimo (js/comun/mundos/niveles.js) busca
// por profundidad creciente y desde 7x7 lleno se rinde; este es un recubrimiento múltiple (elegir el menor multiconjunto de toques que
// deje cada burbuja j con al menos need[j] golpes) resuelto por ramificación y poda: se parte de la mejor solución conocida (los
// voraces y un voraz propio, sin toques sobrantes) y se baja de ahí. Se ramifica por una burbuja del frente (ppGrandeVivas) probando solo
// los toques no dominados (ppGrandeSinDominadas: es lo que más poda, de 10 a 100 veces menos nodos) y se recuerda el coste mínimo ya
// probado de cada estado (memo). La cota inferior de cada nodo es el mayor de: faltan/maxEfecto y el empaquetado de burbujas cuyos
// toques posibles no se pisan, sumando lo que le falta a cada una.
// Lógica pura (sin azar, reloj ni guardado): si se acaban los nodos, devuelve la mejor encontrada y `exacto: false`.
'use strict';
const PP_GRANDE_NODOS = 400000;
// lo que reviente cada toque y los toques que alcanzan a cada burbuja, a partir de `efecto(t)` (la lista de casillas que revienta t)
function ppGrandeTablas(N, mask, efecto, T = N) {   // T: cuántos toques hay (N casillas y, si hace falta, toques de más con otra cara: el aspa camaleón)
  const E = [], cr = [];
  for (let i = 0; i < T; i++) E[i] = i >= N || mask[i] ? efecto(i) : [];
  for (let i = 0; i < N; i++) cr[i] = [];
  for (let t = 0; t < T; t++) for (const j of E[t]) cr[j].push(t);
  return { E, cr };
}
const ppGrandeCubre = (E, need, toques) => {
  const f = need.slice();
  for (const t of toques) for (const j of E[t]) if (f[j] > 0) f[j]--;
  return f.every(x => x <= 0);
};
// voraz propio: el toque que más golpes baja (`dir` 1: gana el primero en empate, -1: el último)
function ppGrandeVoraz(E, need, dir) {
  const f = need.slice(), toques = [];
  for (;;) {
    let mejor = 0, mt = -1;
    for (let t = 0; t < E.length; t++) {
      let v = 0; for (const j of E[t]) if (f[j] > 0) v++;
      if (v > mejor || (v === mejor && v > 0 && dir < 0)) { mejor = v; mt = t; }
    }
    if (mt < 0) return toques;
    for (const j of E[mt]) if (f[j] > 0) f[j]--;
    toques.push(mt);
  }
}
// quita los toques que sobran (los que, sin ellos, sigue todo cubierto), probando de último a primero
function ppGrandeAfeita(E, need, toques) {
  const l = toques.slice();
  for (let k = l.length - 1; k >= 0; k--) {
    const sin = l.slice(0, k).concat(l.slice(k + 1));
    if (ppGrandeCubre(E, need, sin)) l.splice(k, 1);
  }
  return l;
}
// la mejor solución de salida: la más corta de las que cubren de verdad (las `semillas` de fuera pueden jugar con cohetes y no valer aquí)
function ppGrandeSalida(E, need, semillas) {
  const c = [ppGrandeVoraz(E, need, 1), ppGrandeVoraz(E, need, -1), ...semillas].filter(l => ppGrandeCubre(E, need, l)).map(l => ppGrandeAfeita(E, need, l));
  return c.reduce((a, b) => (b.length < a.length ? b : a));
}
// cota inferior: lo mayor entre faltan/maxE y el empaquetado de burbujas cuyos toques posibles no se pisan, sumando lo que le falta a
// cada una (un toque no alcanza a dos burbujas de esas). Se empaqueta primero por las que tienen menos toques. `vivas`: [casilla, nº de toques]
function ppGrandeCota(est, vivas, total) {
  const { cr, marca, falta } = est;
  const sello = ++est.sello;
  let paq = 0;
  for (let c = 1; c <= 9; c++) {
    for (const [i, k] of vivas) {
      if (k !== c) continue;
      let libre = true;
      for (const t of cr[i]) if (marca[t] === sello) { libre = false; break; }
      if (!libre) continue;
      paq += falta[i];
      for (const t of cr[i]) marca[t] = sello;
    }
  }
  return Math.max(Math.ceil(total / est.maxE), paq);
}
// una pasada por las burbujas vivas: total de golpes que faltan, la burbuja por la que se ramifica (la primera que falta; de las que están
// a una `ventana` de ella, la de menos toques: así la búsqueda avanza por el tablero como un frente y se repiten estados) y la lista para la cota
function ppGrandeVivas(est) {
  const { cr, falta, ventana } = est;
  const vivas = []; let total = 0, peor = -1, op = 99, first = 0;
  for (let i = 0; i < falta.length; i++) {
    if (falta[i] <= 0) continue;
    const k = cr[i].length;
    total += falta[i]; vivas.push([i, k]);
    if (peor < 0) { first = i; op = k; peor = i; } else if (i <= first + ventana && k < op) { op = k; peor = i; }
  }
  return { vivas, total, peor };
}
// de los toques que alcanzan a la burbuja elegida, los que no están dominados (otro revienta, de lo que aún falta, todo lo que revienta
// él y algo más, o lo mismo con menor número) y por el que más baja primero
function ppGrandeSinDominadas(est, toques) {
  const { E, falta } = est;
  const util = toques.map(t => E[t].filter(j => falta[j] > 0));
  const sirve = [];
  for (let a = 0; a < toques.length; a++) {
    let dom = false;
    for (let b = 0; b < toques.length && !dom; b++) {
      if (a === b || util[b].length < util[a].length) continue;
      if (util[b].length === util[a].length && b > a) continue;
      dom = util[a].every(j => util[b].includes(j));
    }
    if (!dom) sirve.push(a);
  }
  return sirve.sort((a, b) => util[b].length - util[a].length).map(a => toques[a]);
}
function ppGrandeRama(est, coste) {
  if (++est.nodos > est.tope) { est.cortado = true; return; }
  const { vivas, total, peor } = ppGrandeVivas(est);
  if (peor < 0) { est.mejor = est.camino.slice(); return; }
  if (coste + 1 >= est.mejor.length) return;   // ni un toque más cabe sin empatar
  if (coste + ppGrandeCota(est, vivas, total) >= est.mejor.length) return;
  const clave = String.fromCharCode(...est.falta), { E, cr, falta, memo } = est;
  const h = memo.get(clave);   // lo que ya se sabe que cuesta como poco acabar desde este estado
  if (h !== undefined && coste + h >= est.mejor.length) return;
  const presupuesto = est.mejor.length - coste;
  for (const t of ppGrandeSinDominadas(est, cr[peor])) {
    const bajo = [];
    for (const j of E[t]) if (falta[j] > 0) { falta[j]--; bajo.push(j); }
    est.camino.push(t);
    ppGrandeRama(est, coste + 1);
    est.camino.pop();
    for (const j of bajo) falta[j]++;
    if (est.cortado) return;
  }
  if (est.mejor.length - coste === presupuesto) memo.set(clave, presupuesto);   // nada mejor por aquí: acabar cuesta al menos eso
}
// El mínimo de toques de un tablero de n lados. `efecto(t)`: casillas que revienta tocar t (ppEfecto); `semillas`: soluciones de fuera
// que probar como cota de salida. Devuelve { toques, exacto }; `toques` nunca es peor que la mejor semilla que cubre.
function ppOptimoGrande(n, mask, need, efecto, semillas = [], tope = PP_GRANDE_NODOS, toques = n * n) {   // `toques`: de N en adelante, toques de más (js/comun/mundos/regiones/camaleon.js)
  const N = n * n, { E, cr } = ppGrandeTablas(N, mask, efecto, toques);
  const falta = need.map((x, i) => (mask[i] ? x : 0));
  const mejor = ppGrandeSalida(E, falta, semillas);
  const est = { E, cr, falta: falta.slice(), memo: new Map(), ventana: n >> 1, marca: new Int32Array(toques), sello: 0, camino: [], mejor, nodos: 0, tope, cortado: false, maxE: Math.max(1, ...E.map(e => e.length)) };
  ppGrandeRama(est, 0);
  return { toques: est.mejor, exacto: !est.cortado };
}
