// Fans of Pop · ESCENARIOS, el jugador automático (dominio puro, tareas 404 y 400, ADR 247): dado el estado de un tablero o de la memoria,
// qué burbuja toca el bot. Sin azar, reloj ni DOM. Lo mueven las pruebas (js/pruebas/banco-juego.js y las demás).
'use strict';
const PP_ESCENARIOS_BOT = (() => {
  const levantadas = (e, fila) => {
    const r = [];
    for (let i = 0; i < e.up.length; i++) if (e.mask[i] && e.up[i] && (fila === null || Math.floor(i / e.n) === fila)) r.push(i);
    return r;
  };
  // e = { n, mask, up, sol (los toques que lo resuelven), turnos (duelo o nivel por turnos: una sola fila), fila (la del turno, o null), pierde }
  // · normal: el primer toque de la solución, en su orden; `pierde`: uno de fuera, para gastar los toques sin resolver (si no hay, cualquiera).
  // · por turnos: la primera levantada de la fila del turno (o de la primera fila con alguna).
  // Devuelve el índice o -1 si no hay nada que tocar.
  function eligeToque(e) {
    const hay = levantadas(e, e.turnos ? e.fila : null);
    if (!hay.length) return -1;
    if (e.turnos) return hay[0];
    const sol = new Set(e.sol || []);
    if (e.pierde) return hay.find(i => !sol.has(i)) ?? hay[0];
    // el orden de la solución importa (cada toque cambia el tablero; con cohetes hay que tocar una hundida para levantar su fila): la
    // primera de `sol`, en su orden, aunque ya no esté levantada, y no la levantada de menor índice
    const primera = (e.sol || []).find(i => e.mask[i]);
    return primera ?? hay[0];
  }
  // ¿se puede seguir tocando un nivel normal sin resolverlo? Si solo queda el último toque, hay que volver a entrar
  const sinUltimo = sol => (sol ? sol.length : 0) > 1;
  // la memoria (js/modos/memoria/memoria.js, ppMemToque): e = { fase, sec (la melodía), paso (cuántas lleva), mask, fallaEn }. Repite la melodía; si `fallaEn`
  // es la ronda en que falla a propósito (null: nunca), cuando la melodía ya tiene esa longitud toca otra burbuja válida (la primera
  // que no es la que toca). Fuera de la fase 'toca' no hay nada que tocar. -1 si no hay burbuja que tocar
  function toqueMemoria(e) {
    if (e.fase !== 'toca') return -1;
    const bien = e.sec[e.paso];
    if (!e.fallaEn || e.sec.length < e.fallaEn) return bien;
    const i = e.mask.findIndex((v, k) => v && k !== bien);
    return i;
  }
  return Object.freeze({ eligeToque, sinUltimo, toqueMemoria });
})();
if (typeof module !== 'undefined') module.exports = PP_ESCENARIOS_BOT;
