// Fans of Pop · COMPAÑEROS DE PESADILLA DE LA REGIÓN 3 (aplicación; tarea 723): lo que hacen en el nivel de Pesadilla (Lights Out) los cinco escondidos de noche
// del Mundo Píxel. Al empezar: Arranque (pArranque: los toques de la primera fila que son de la solución no gastan toque), Filas en verde (pVerde) y Caliente o
// frío (pCalor: tras cada toque su barrita sube si te acercaste y baja si no). Con botón en la barra de ayudas: Foto de la solución (pFoto: la solución mínima,
// 2 segundos) y Guardar partida (pGuarda: la primera pulsación guarda el tablero y la segunda vuelve a él). Las cuentas, en js/comun/coleccion/habilidades-pesadilla-r3.js;
// el dibujo, en js/comun/mundos/pesadilla-pinta-r3.js. Su estado vive en T.habP.r3 y los ganchos son los de la región 2 (js/comun/mundos/habilidades-pesadilla.js).
'use strict';
const PP_PES_R3_APP = (() => {
  const FOTO_SEG = 2;
  // el estado: casillas del Arranque aún gratis, la barrita y el mínimo antes del toque, la partida guardada y la Foto (pedida y hasta cuándo se ve)
  // (y su propia cuenta del tablero: la de la región 2 se usa solo si ya existe, para no encender sus ganchos sin un compañero suyo en el equipo)
  const estado = T => T.habP.r3 || (T.habP.r3 = { arranque: new Set(), calor: PP_PES_R3.CALOR.salida, antes: null, guardada: null, fotoPide: false, fotoHasta: -1, base: null, ana: null, firma: '' });
  function analisis(T) {
    if (T.habP.r2) return PP_PES_APP.analisis(T);
    const E = estado(T), firma = T.up.join('');
    if (E.ana && E.firma === firma) return E.ana;
    if (!E.base) E.base = PP_PES.nucleo(T.n, T.mask, (n, m, i) => ppAfectaLO(T.reg, n, m, i));
    E.ana = PP_PES.analiza(T.n, [...T.sol], E.base); E.firma = firma;
    return E.ana;
  }
  const optima = T => [...analisis(T).optima];
  const quien = (T, k) => (T && T.habP && T.habP.r3 ? ppHabQuien(T.d, k) : null);
  /* ---------- al empezar el nivel ---------- */
  function arranque(T) {
    const E = estado(T);
    E.arranque = new Set(PP_PES_R3.arranque(T.n, T.mask, optima(T)));
    return E.arranque.size ? tr('Los toques buenos de la primera fila, gratis') : null;
  }
  const EMPIEZA = Object.freeze({
    pArranque: T => arranque(T),
    pVerde: T => { estado(T); return tr('Las filas que ya no hacen falta, en verde'); },
    pCalor: T => { estado(T); return tr('Tras cada toque te digo si te acercas'); },
  });
  // lo llama ppHabAlEmpezarLO: el texto, o null si este compañero no es de estos (los de botón solo preparan su estado)
  function alEmpezar(T, fx) {
    if (fx.pFoto || fx.pGuarda) estado(T);
    const k = Object.keys(EMPIEZA).find(c => fx[c]);
    return k ? EMPIEZA[k](T) : null;
  }
  /* ---------- en cada toque ---------- */
  // antes de un toque normal (no martillo ni bomba; ya con la foto de Marcha atrás hecha): el Arranque lo hace gratis y el Caliente o frío mira dónde estabas
  function antes(T, i) {
    const E = T.habP.r3; if (!E || PP_AYUDA.modo || !T.mask[i]) return;
    if (E.arranque.delete(i)) { T.gratis++; ppFxHabilidad(quien(T, 'pArranque')); ppFlota(tr('¡Toque gratis!'), null, 'abajo', '#3a8ee6'); }
    E.antes = quien(T, 'pCalor') ? analisis(T).minimo : null;
  }
  // después de cada toque tuyo: la barrita del Caliente o frío
  function trasToque(T) {
    const E = T.habP.r3; if (!E || E.antes === null || T.hecho) return;
    const r = PP_PES_R3.calor(E.calor, E.antes, analisis(T).minimo);
    E.calor = r.nivel; E.antes = null;
    ppFlota(r.sube ? tr('¡Caliente!') : tr('Frío…'), null, 'abajo', r.sube ? '#ff6a3a' : '#3a8ee6');
  }
  // lo que la foto de Marcha atrás guarda de estas (se mezcla con PP_HAB.foto): las casillas del Arranque y la barrita
  function foto(T) {
    const E = T.habP.r3; if (!E) return {};
    return { r3arranque: [...E.arranque], r3calor: E.calor };
  }
  function deshace(T, f) {
    const E = T.habP.r3; if (!E || !f || !f.r3arranque) return;
    E.arranque = new Set(f.r3arranque); E.calor = f.r3calor; E.antes = null;
  }
  /* ---------- los botones ---------- */
  // Foto de la solución: la solución mínima se ve 2 segundos (la cuenta del tiempo, al pintar)
  function fotoSol(id) {
    const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
    estado(T).fotoPide = true; T.habP.usados[id] = (T.habP.usados[id] || 0) + 1;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Mira bien! 2 segundos'), null, 'medio', '#ff8a2a'); play('ppPista');
    ppBarraAyudas();
  }
  // ¿se está viendo la Foto ahora? (la primera vez que se pinta tras pedirla, arranca su tiempo). Devuelve las casillas o null
  function fotoVista(T, t) {
    const E = T.habP && T.habP.r3; if (!E) return null;
    if (E.fotoPide) { E.fotoPide = false; E.fotoHasta = t + FOTO_SEG; }
    return t < E.fotoHasta ? optima(T) : null;
  }
  // Guardar partida: la primera pulsación guarda; la segunda vuelve a lo guardado (y ahí se gasta)
  function guarda(id) {
    const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
    const E = estado(T);
    if (!E.guardada) {
      E.guardada = Object.freeze({ ...PP_HAB.foto(T), ...PP_PES_APP.foto(T), ...foto(T) });
      ppFxHabilidad(id); ppFlota(tr('¡Partida guardada! Pulsa otra vez para volver'), null, 'medio', '#4fc964'); play('ppPista');
      ppBarraAyudas(); return;
    }
    vuelve(T, id);
  }
  // vuelve a la partida guardada y gasta el Guardar partida. true si ha vuelto
  function vuelve(T, id) {
    const E = estado(T), f = E.guardada, r = f ? PP_HAB.vuelve(f) : { ok: false };
    if (!r.ok) return false;
    Object.assign(T, r.tablero, { habModo: null }); PP_PES_APP.deshace(T, f); deshace(T, f);
    E.guardada = null; T.habP.usados[id] = (T.habP.usados[id] || 0) + 1; T.habP.foto = null;
    PP_FX.celdas = {}; for (let i = 0; i < T.up.length; i++) if (T.mask[i]) PP_FX.celdas[i] = { t: 0, dir: T.up[i] ? 'sube' : 'pop', demora: 0 };
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡De vuelta a tu partida guardada!'), null, 'medio', '#4fc964'); play('ppCura');
    ppBarraAyudas();
    return true;
  }
  // al quedarte sin toques con una partida guardada, vuelves a ella sola (con el botón ya no se puede: el nivel está parado). Lo llama ppHabRescata
  function alSinToques(T) {
    const id = guardada(T) && ppHabQuien(T.d, 'pGuarda');
    return id ? vuelve(T, id) : false;
  }
  // ¿hay partida guardada? (su botón se ve encendido)
  const guardada = T => !!(T && T.habP && T.habP.r3 && T.habP.r3.guardada);
  // Filas en verde: las filas que ya no necesitan toques (vacío si no está en el equipo)
  const verdes = T => (quien(T, 'pVerde') ? PP_PES_R3.filasVerdes(T.n, T.mask, optima(T)) : []);
  // la barrita del Caliente o frío (null si no está en el equipo)
  const calor = T => (quien(T, 'pCalor') ? T.habP.r3.calor : null);
  return Object.freeze({ alEmpezar, antes, trasToque, foto, deshace, fotoSol, fotoVista, guarda, guardada, alSinToques, verdes, calor });
})();
