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
  if (r.tc) ppMecTc(T, r);
  if (r.gira) {
    const sigue = new Map(e.aro.map((c, k) => [c, e.aro[(k + 1) % e.aro.length]])), a = j => (sigue.has(j) ? sigue.get(j) : j);
    const atrapados = {}; for (const [j, id] of Object.entries(T.slimes)) atrapados[a(+j)] = id;
    T.slimes = atrapados; T.miel = new Set([...T.miel].map(a));
    r.pops = r.pops.map(a); r.grietas = r.grietas.map(a); r.subes = r.subes.map(a);
  }
  r.recien = e.tipo === 'tetera' && !lleno && e.te >= PP_MEC.TE_CHORRO;   // acaba de llenarse para un chorro
  return r;
}
// torre y cartas (mundos 59 y 60): con el compañero de la torre, dispara nada más colocarla; un regalo da sus toques
function ppMecTc(T, r) {
  const { colocada, carta } = r.tc;
  r.previa = colocada !== undefined || !!carta;   // no es un pop: ni «¡Gratis!» ni decide la burbuja arcoíris
  if (colocada !== undefined && typeof ppEquipoNivel === 'function' && ppEquipoNivel(T.d).some(id => ppFxDe(id).torre)) PP_MEC_TC.dispara(T.n, T.mask, T.esp, T.up, T.mec, r);
  if (carta && carta.que === 'regalo') T.limite += PP_MEC_TC.REGALO;
}
// lo que queda por hacer tras una jugada
// (antes, lo que una ayuda o un místico haya dejado al descubierto: cambian `up` sin pasar por PP_MEC.juega)
function ppMecResuelve(T) {
  const fuera = PP_MEC.revela(T.n, T.mask, T.up, T.mec);
  if (fuera.length) PP_MEC_DIBUJO.destapa(T, fuera);
  ppMecSolucion(T, T.hecho ? [] : PP_MEC_MEDIR.plan(T.n, T.mask, T.esp, T.up, T.mec).toques);
  if (T.mec.tipo === 'horda' && typeof PP_HORDA !== 'undefined') PP_HORDA.mira(T);   // ¿toca elegir poder? (horda.js)
}
// tocar una escondida o una cerrada no vale y no gasta nada: se avisa. true si no se puede tocar
function ppMecAvisa(T, i) {
  const e = T.mec;
  if (!e || i < 0 || !T.mask[i] || !T.up[i] || PP_MEC.tocable(e, T.up, i)) return false;
  const k = e.nums ? e.nums.indexOf(i) : -1;
  const aviso = e.muro ? tr('¡Muralla! Enciende las antorchas.') : k > 0 ? tr('¡Cerrada! Primero la {n}.', { n: k }) : tr('¡Escondida! Haz pop al lado.');
  ppFlota(aviso, null, 'medio', '#8a5ac0');
  play('ppUnpop', i);
  return true;
}
// lo que hace el compañero de cada mecánica: false si no le queda nada que hacer
const PP_MEC_COMPANERO = Object.freeze({
  camuflaje: (T, e) => {
    const fuera = PP_MEC.destaparTodas(e);
    if (!fuera.length) return false;
    PP_MEC_DIBUJO.destapa(T, fuera); ppFlota(tr('¡Linterna encendida!'), null, 'medio', '#e0a800');
    return true;
  },
  orden: (T, e) => {
    const c = PP_MEC.sellar(e, T.up);
    if (c < 0) return false;
    PP_MEC_DIBUJO.destapa(T, [c]); ppFlota(tr('¡Sellada! Ya se puede tocar.'), null, 'medio', '#8a5ac0');
    return true;
  },
  grua: (T, e) => { e.usos++; ppFlota(tr('¡Un cambio más!'), null, 'medio', '#e07a00'); return true; },
  muralla: (T, e) => {
    const c = PP_MEC.enciende(e, T.up);
    if (c < 0) return false;
    ppFlota(tr('¡Antorcha encendida!'), null, 'medio', '#e07a00');
    return true;
  },
  charco: (T, e) => {
    if (PP_MEC_CH.limpia(e, T.up) < 0) return false;
    ppFlota(tr('¡Charco limpio!'), null, 'medio', '#c06a10');
    return true;
  },
  horda: (T, e) => {
    if (!PP_MEC_CH.cuatro(e)) return false;
    ppFlota(tr('¡La próxima eliges entre 4!'), null, 'medio', '#e0458f');
    return true;
  },
  espejo: (T, e) => {
    if (e.suelto) return false;
    e.suelto = true; ppFlota(tr('¡Un toque suelto y gratis!'), null, 'medio', '#3a7ac0');
    return true;
  },
  serpiente: (T, e) => {
    if (!PP_MEC_ES.duerme(e)) return false;
    ppFlota(tr('¡Dulces sueños, serpiente!'), null, 'medio', '#4a9a50');
    return true;
  },
  cartas: (T, e) => {
    if (PP_MEC_TC.mira(e) < 0) return false;
    ppFlota(tr('¡Carta vista!'), null, 'medio', '#c98a12');
    return true;
  },
});
// el compañero de una mecánica (`fx.mecanica`, companeros-region6.js): al saltar en un nivel de la suya, hace lo suyo.
// false si aquí no tiene nada que hacer (salta como cualquiera)
function ppMecAyuda(T, fx) {
  const e = T.mec;
  if (!e || fx.mecanica !== e.tipo || !PP_MEC_COMPANERO[e.tipo](T, e)) return false;
  ppMecResuelve(T); T.pista = null; ppManitaSigue(T); play('ppPista');
  return true;
}
// GRÚA: el jugador arrastra la burbuja a sobre su vecina b. No gasta toque ni toca el combo; el vídeo de la mejor jugada no sabe repetirlo
function ppMecCambia(T, a, b) {
  const e = T.mec;
  if (!e || T.hecho || T.parado || !PP_MEC.cambia(T.n, T.mask, T.up, T.esp, e, a, b)) return false;
  const sa = T.slimes[a], sb = T.slimes[b];
  delete T.slimes[a]; delete T.slimes[b];
  if (sa) T.slimes[b] = sa;
  if (sb) T.slimes[a] = sb;
  T.jugada = null; T.tocado = true; e.demo = false;
  ppMecResuelve(T); T.pista = null; ppManitaSigue(T);
  return true;
}
// primer nivel (`T.mano`): lo que la manita enseña de cada mecánica, o undefined si ya toca seguir la solución
const PP_MEC_ENSENA = Object.freeze({
  charco: (T, e) => (T.toques ? undefined : Object.keys(e.charcos).map(Number).find(i => T.up[i] && T.up[e.charcos[i]])),
  muralla: (T, e) => (e.muro.length ? e.antorchas.find(i => T.up[i]) ?? null : undefined),
  serpiente: (T, e) => (T.toques ? undefined : PP_MEC_ES.cabeza(e)),
  // la carta con regalo, mientras no se haya girado ninguna
  cartas: (T, e) => {
    const al = T.d.mec.cartas;
    if (T.toques || Object.keys(e.cartas).length < Object.keys(al).length) return undefined;
    return Object.keys(e.cartas).map(Number).find(i => e.cartas[i] === 'regalo');
  },
});
// la primera jugada de la solución ya no haría nada (toque suelto del espejo o poder de la horda): mejor cualquiera que siga arriba
function ppMecEnVano(T, e, s) {
  if (s === null) return false;
  if (e.suelto) return !ppEfecto(T.n, T.mask, T.esp, s).some(j => T.up[j]);
  return !!e.poder && !PP_MEC_CH.alcance(T.n, T.mask, T.esp, e.poder, s).some(j => T.up[j]);
}
// la casilla que se señala: la de la primera jugada; si es un chorro, la tetera y, ya inclinada, la mitad de su fila
function ppMecPista(T) {
  const e = T.mec, s = e.sig;
  const ensena = T.mano && PP_MEC_ENSENA[e.tipo] ? PP_MEC_ENSENA[e.tipo](T, e) : undefined;
  if (ensena !== undefined) return ensena;
  if (ppMecEnVano(T, e, s)) return T.up.findIndex(v => v > 0);
  if (s === null || s >= 0) return s === null ? [...T.sol][0] ?? null : s;
  if (!e.armada) return e.c;
  const fila = PP_MEC.fila(T.n, T.mask, -1 - s);
  return fila[Math.floor(fila.length / 2)];
}
// un toque del jugador sobre la casilla i: devuelve la jugada que toca hacer, o null si el toque se queda en la tetera o la bola
function ppMecToque(T, i) {
  const e = T.mec;
  if (ppMecAvisa(T, i)) return null;
  if (e.pendientes && !e.poder && typeof PP_HORDA !== 'undefined') { PP_HORDA.abre(T); return null; }   // primero se elige (horda.js)
  if (i === PP_MEC.objeto(e)) {
    if (e.tipo !== 'tetera') return null;
    if (e.te < PP_MEC.TE_CHORRO) { ppFlota(tr('¡Aún le falta té!'), null, 'medio', '#c98a2e'); play('ppUnpop', i); return null; }
    e.armada = !e.armada; play('ppPista');
    if (e.armada) ppFlota(tr('¡Toca una fila!'), null, 'medio', '#c98a2e');
    if (T.pista !== null) T.pista = ppMecPista(T);
    if (T.mano && e.armada && e.sig < 0) T.pista = ppMecPista(T);
    return null;
  }
  return e.tipo === 'tetera' && e.armada ? -1 - Math.floor(i / T.n) : i;   // (la grúa también se «arma»: ahí el toque es normal)
}
// lo que explica Lola la primera vez (PP_TUTO.mec_<tipo>); en el primer nivel de su mundo, además, la manita señala el primer toque
function ppTutorialesMecanica(d) {
  if (!d.mec || d.nim) return;
  ppTutorial('mec_' + d.mec.tipo);
  const T = PP_P && PP_P.T;
  if (!T || !T.mec || !T.mano) return;
  if (T.mec.tipo === 'grua') { T.mec.demo = true; T.pista = null; }   // primero la manita arrastrando (dibujo/mecanicas-r6-dibujo.js)
  if (['muralla', 'charco', 'serpiente', 'cartas'].includes(T.mec.tipo)) T.pista = ppMecPista(T);
}
