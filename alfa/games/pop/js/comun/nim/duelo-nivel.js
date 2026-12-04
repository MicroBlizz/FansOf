// Fans of Pop · DUELOS NUEVOS EN EL GENERADOR DE NIVELES (tarea 486, ADR 266): con el flag 'duelos-cruz', qué regla lleva cada duelo
// contra la máquina, el tablero de hasta 16 burbujas de los jefes y cuántas jugadas ve el rival. Lo usa ppNivelNim (js/comun/mundos/niveles.js);
// las reglas puras, js/comun/nim/duelo-escalera.js; el juego, js/comun/nim/duelo-cruz.js.
'use strict';
const ppDcActivo = () => NUCLEO.flag('duelos-cruz', 'Pop: duelos nuevos en fila o columna y estrellas con barra (tarea 486)', false);
/* ---------- el nivel (lo llama ppNivelNim, js/comun/mundos/niveles.js) ---------- */
// la regla del duelo del mundo m, o null con el flag cerrado
function ppDcRegla(m, jefe) {
  if (!ppDcActivo()) return null;
  const r = ppRegionDeMundo(m);
  return PP_DUELO_ESCALERA.regla({ jefe, ultimoDeRegion: !!(r && r.ultimo) });
}
// el dibujo del tablero de un jefe con tramo o cruz: hasta 16 burbujas, a ser posible una forma de su mundo
function ppDcForma(m, az, tope = PP_CFG.dueloCruz.tope) {
  const propias = (PP_FORMAS_MUNDO[m] || {})[5] || [];
  const todas = [...PP_FORMAS[5], ...PP_FORMAS[4], ...(PP_FORMAS_EXTRA[5] || []), ...(PP_FORMAS_EXTRA[4] || [])];
  return PP_DUELO_ESCALERA.forma(todas, propias, tope, az);
}
// los jefes disfrazados (PP_JEFES) ven como el CEO: la clave 'jefe' de PP_CFG.dueloCruz.vista
const ppDcVista = (rival, m, dif) => PP_DUELO_ESCALERA.vista({ rival: PP_JEFES.de(rival) ? 'jefe' : rival, mundo: m, dif }, PP_CFG.dueloCruz);
