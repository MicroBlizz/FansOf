// Fans of Pop · LAS MECÁNICAS DE MUNDO dentro de la partida (tarea 1012): lo que une las reglas (mundos/mecanicas/mecanicas.js) con el tablero `T` del
// nivel abierto: el estado, la jugada (ppToca, tablero.js), la solución que se lleva al día, la pista y la tetera al tocarla.
'use strict';
// al armar el tablero: el estado de la mecánica y, si la hay, su copia de `esp` (el carrusel la mueve). La primera jugada de la solución, en `T.mec.sig`
function ppMecNuevo(T, d) {
  if (!d.mec) return;
  T.mec = PP_MEC.nueva(T.n, T.mask, d.mec);
  T.esp = T.esp && T.esp.slice();
  ppMecSolucion(T, d.opt);
}
// `T.sol` solo lleva casillas; `T.mec.sig`, la primera jugada de verdad, que puede ser un chorro de té (< 0)
function ppMecSolucion(T, toques) {
  T.mec.sig = toques.length ? toques[0] : null;
  T.sol = new Set(toques.filter(i => i >= 0));
}
// el estado para mirar en una copia del tablero (el vídeo de la jugada), sin tocar el de verdad
const ppMecCopia = e => (e ? PP_MEC.copia(e) : null);
// la jugada i con la mecánica: cambia T.up, T.esp y el estado; lo que se mueve con el carrusel arrastra a los atrapados y a la miel. null si no vale
function ppMecJuega(T, i, apaga) {
  const e = T.mec, lleno = e.te >= PP_MEC.TE_CHORRO;
  const r = PP_MEC.juega(T.n, T.mask, T.esp, T.up, e, i, apaga);
  if (!r) return null;
  if (r.gira) {
    const sigue = new Map(e.aro.map((c, k) => [c, e.aro[(k + 1) % e.aro.length]])), a = j => (sigue.has(j) ? sigue.get(j) : j);
    const atrapados = {}; for (const [j, id] of Object.entries(T.slimes)) atrapados[a(+j)] = id;
    T.slimes = atrapados; T.miel = new Set([...T.miel].map(a));
    r.pops = r.pops.map(a); r.grietas = r.grietas.map(a); r.subes = r.subes.map(a);
  }
  r.recien = e.tipo === 'tetera' && !lleno && e.te >= PP_MEC.TE_CHORRO;   // acaba de llenarse para un chorro
  return r;
}
// lo que queda por hacer tras una jugada
const ppMecResuelve = T => ppMecSolucion(T, T.hecho ? [] : PP_MEC_MEDIR.plan(T.n, T.mask, T.esp, T.up, T.mec).toques);
// la casilla que se señala: la de la primera jugada; si es un chorro, la tetera y, ya inclinada, la mitad de su fila
function ppMecPista(T) {
  const e = T.mec, s = e.sig;
  if (s === null || s >= 0) return s === null ? [...T.sol][0] ?? null : s;
  if (!e.armada) return e.c;
  const fila = PP_MEC.fila(T.n, T.mask, -1 - s);
  return fila[Math.floor(fila.length / 2)];
}
// un toque del jugador sobre la casilla i: devuelve la jugada que toca hacer, o null si el toque se queda en la tetera o la bola
function ppMecToque(T, i) {
  const e = T.mec;
  if (i === PP_MEC.objeto(e)) {
    if (e.tipo !== 'tetera') return null;
    if (e.te < PP_MEC.TE_CHORRO) { ppFlota(tr('¡Aún le falta té!'), null, 'medio', '#c98a2e'); play('ppUnpop', i); return null; }
    e.armada = !e.armada; play('ppPista');
    if (e.armada) ppFlota(tr('¡Toca una fila!'), null, 'medio', '#c98a2e');
    if (T.pista !== null) T.pista = ppMecPista(T);
    if (T.mano && e.armada && e.sig < 0) T.pista = ppMecPista(T);
    return null;
  }
  return e.armada ? -1 - Math.floor(i / T.n) : i;
}
// lo que explica Lola la primera vez (PP_TUTO.mec_<tipo>); en el primer nivel de su mundo, además, la manita señala el primer toque
function ppTutorialesMecanica(d) { if (d.mec && !d.nim) ppTutorial('mec_' + d.mec.tipo); }
