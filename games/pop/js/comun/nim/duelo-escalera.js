// Fans of Pop · ESCALERA DE LOS DUELOS (dominio puro; tarea 486): qué regla y qué tablero lleva cada duelo y cuántas medias jugadas ve el rival.
// Un dibujo de tablero es un array de strings con '#' (burbuja) y '.' (hueco). El azar se inyecta (`azar()` en [0,1)); sin SAVE ni reloj.
'use strict';
const PP_DUELO_ESCALERA = Object.freeze((() => {
  const MIN_BURBUJAS = 12;
  const POR_DEFECTO = ['####', '####', '####', '####'];
  const regla = ({ jefe, ultimoDeRegion }) => (!jefe ? 'filas' : ultimoDeRegion ? 'cruz' : 'tramo');
  const burbujas = dibujo => dibujo.reduce((a, fila) => a + (fila.match(/#/g) || []).length, 0);
  function forma(candidatas, preferidas, tope, azar) {
    const vale = d => { const b = burbujas(d); return b >= MIN_BURBUJAS && b <= tope; };
    const pref = (preferidas || []).find(vale);
    if (pref) return pref;
    const cand = (candidatas || []).filter(vale);
    if (cand.length) return cand[Math.min(cand.length - 1, Math.floor(azar() * cand.length))];
    return POR_DEFECTO.slice();
  }
  function vista({ rival, mundo, dif }, cfg) {
    const base = cfg.vista[rival] === undefined ? cfg.vista.defecto : cfg.vista[rival];
    const tope = cfg.topeInicial + cfg.topePorMundo * mundo;
    if (base === Infinity && tope >= cfg.perfectoDesde) return Infinity;
    const extra = dif === 2 ? cfg.pesadilla : dif ? cfg.dificil : 0;
    return Math.max(1, Math.min(base, tope) + extra);
  }
  return { regla, forma, burbujas, vista };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_ESCALERA;
