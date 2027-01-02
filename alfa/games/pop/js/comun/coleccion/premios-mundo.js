// Fans of Pop · LOS PREMIOS DE PERFIL DE CADA MUNDO DE LA REGIÓN 6 (dominio puro; tarea 744): qué logros da el avance. Al PASAR un mundo
// (ganar su jefe en cualquier dificultad), 'mundo-<n>' (su fondo y su título); al ganar su jefe en PESADILLA, 'pes-<n>' (su marco). `n` es el
// número del mundo (51 a 60). Qué da cada logro, en perfil-catalogo.js; quién lo guarda, perfil-juego.js. Sin SAVE, DOM, reloj ni azar.
'use strict';
const PP_PREMIOS_MUNDO = (() => {
  const MUNDOS = Object.freeze(Array.from({ length: 10 }, (_, i) => 51 + i));
  // `niveles`: los de cada mundo (índice 0 = mundo 1; el que no esté, no da nada); `vaPor(m, dif)`: niveles ganados (PP_AVANCE.vaPor);
  // `pendientes`: los mundos cuyo jefe fácil se saltó con perlas (no cuentan como pasados en fácil, aunque el avance antiguo los dé por hechos)
  function delAvance(niveles, vaPor, pendientes = []) {
    const out = {};
    for (const n of MUNDOS) {
      const m = n - 1, total = niveles[m];
      if (!(total > 0)) continue;
      const hecho = dif => vaPor(m, dif) >= total && !(dif === 0 && pendientes.includes(m));
      if ([0, 1, 2].some(hecho)) out['mundo-' + n] = true;
      if (hecho(2)) out['pes-' + n] = true;
    }
    return out;
  }
  // lo ya guardado más lo nuevo: nunca se pierde nada (empezar de nuevo el camino no quita un premio)
  const junta = (guardado, nuevo) => ({ ...(guardado && typeof guardado === 'object' ? guardado : {}), ...nuevo });
  return Object.freeze({ MUNDOS, delAvance, junta });
})();
