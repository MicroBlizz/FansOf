// Fans of Pop · PERLAS DE REGALO AL GANAR A UN JEFE (dominio puro; tarea 573, diseño en docs/pop/tarea-152/graph.md): cuántas perlas da el jefe
// de un mundo la primera vez que le ganas. Los mundos de siempre dan `cfg.jefe`; en el Valle Arcoíris (mundos 11 a 20) cada jefe da 3 y el
// jefazo, el último, 5. `mundo` cuenta desde 0 (el 11 es el 10). Sin reloj, azar, SAVE ni dibujo; las cifras están en PP_CFG.perlas (js/comun/partida/ajustes.js).
'use strict';
const PP_PERLAS_JEFE = Object.freeze((() => {
  function de(mundo, cfg) {
    const v = cfg.jefeValle;
    if (!v || !Number.isInteger(mundo) || mundo < v.desde || mundo > v.hasta) return cfg.jefe;
    return mundo === v.hasta ? v.jefazo : v.jefe;
  }
  return { de };
})());
if (typeof module !== 'undefined') module.exports = PP_PERLAS_JEFE;
