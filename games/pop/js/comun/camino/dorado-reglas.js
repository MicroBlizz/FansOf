// Fans of Pop · NIVEL DORADO SORPRESA, las reglas (tarea 966, ADR 459): unos días sale y otros no; cuando sale, uno de tus últimos niveles
// normales ya ganados (fácil, sin jefes ni duelos) se pone dorado y ganarlo ese día da el doble de su premio, una sola vez. Dominio puro:
// el día (AAAA-MM-DD) y los niveles ganados entran por parámetro; lo conecta js/comun/camino/dorado-juego.js.
'use strict';
const PP_DORADO_R = (() => {
  const CADA = 2, ULTIMOS = 5, MINIMO = 3;   // sale un día de cada dos (de media), entre los 5 últimos, con 3 ganados como poco
  // un número repartido a partir de un texto (FNV-1a y una mezcla final, para que dos días seguidos no alternen)
  const mezcla = texto => {
    let h = 2166136261;
    for (let k = 0; k < texto.length; k++) h = Math.imul(h ^ texto.charCodeAt(k), 16777619);
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const sale = dia => mezcla(dia) % CADA === 0;
  // `ganados`: [{ g, jefe, dificil }], del más antiguo al más nuevo
  const candidatos = ganados => ganados.filter(n => !n.jefe && !n.dificil).slice(-ULTIMOS).map(n => n.g);
  // lo de hoy: { dia, g, cobrado } o null. `guardado`: lo de la última vez; `niveles()`: los candidatos (solo se pide si hace falta).
  // Un reloj atrasado (guardado de un día posterior) no saca otro; `forzado` (panel DEV) sale aunque hoy no tocara.
  function delDia(guardado, hoy, niveles, forzado = false) {
    if (guardado && guardado.dia >= hoy) return guardado.dia === hoy ? guardado : null;
    if (!forzado && !sale(hoy)) return null;
    const ids = niveles();
    if (ids.length < MINIMO) return null;
    return { dia: hoy, g: ids[mezcla('nivel ' + hoy) % ids.length], cobrado: false };
  }
  // el doble de lo que daría ese nivel ganado por primera vez con esas estrellas
  const premio = (estrellas, cfg) => (cfg.nivel + estrellas * cfg.estrella) * 2;
  return Object.freeze({ CADA, ULTIMOS, MINIMO, sale, candidatos, delDia, premio });
})();
if (typeof module !== 'undefined') module.exports = PP_DORADO_R;
