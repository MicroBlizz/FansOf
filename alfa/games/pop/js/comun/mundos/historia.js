// Fans of Pop · LA HISTORIA DE LA TORRE DEL CEO (dominio puro; tareas 514 y 619): la Torre tiene UN PISO POR REGIÓN (Pepins, 09-12-2026).
// Aquí: qué capítulo de Lola toca en cada mundo, qué pisos se ven y qué final sale al acabar una región. Sin DOM, sin SAVE y sin reloj:
// lo enseña js/comun/mundos/historia-juego.js. Los textos, en js/comun/mundos/historia-datos.js.
'use strict';
const PP_HISTORIA = Object.freeze((() => {
  const POR = 10;   // mundos por región: el mismo PP_MUNDOS_POR_REGION de js/comun/mundos/regiones/regiones.js (lo fija su test)
  const entero = n => Number.isInteger(n) && n >= 0;
  const region = (r, textos) => (entero(r) && textos && textos.regiones[r]) || null;   // r: 0 = la primera región
  // el capítulo del mundo m (0 = el primero) o '' si ese mundo aún no tiene historia
  const capitulo = (m, textos) => { const t = entero(m) ? region(Math.floor(m / POR), textos) : null; return (t && t.capitulos[m % POR]) || ''; };
  // el final de la región r o '' si no tiene
  const final = (r, textos) => { const t = region(r, textos); return (t && t.final) || ''; };
  // los finales ya contados (números de región, 1 = la primera). `fin` es lo que se guardaba antes (solo la región 1) y `fines` lo de ahora
  const vistos = (fin, fines) => { const v = Array.isArray(fines) ? fines.filter(entero) : []; return fin && !v.includes(1) ? [1, ...v] : v; };
  // al vencer por primera vez al jefe del mundo m en el camino normal (no en difícil ni pesadilla): el final pendiente de la región más baja ya
  // acabada que lo tenga. Así quien ya había pasado el mundo 10 sin verlo lo ve al superar su siguiente mundo. -1 si no toca ninguno.
  const finalToca = (m, dif, visto, textos) => {
    if (!entero(m) || dif) return -1;
    for (let r = 0; r < Math.floor((m + 1) / POR); r++) if (final(r, textos) && !visto.includes(r + 1)) return r;
    return -1;
  };
  // los pisos de la Torre, uno por región, de arriba abajo, con su estado según el mundo en el que estás (`actual`) y sus mundos
  const pisos = (regiones, actual) => {
    const a = entero(actual) ? actual : 0, aqui = Math.floor(a / POR);
    return Object.freeze(Array.from({ length: regiones }, (_, k) => regiones - 1 - k).map(r => Object.freeze({
      r, n: r + 1, estado: r < aqui ? 'hecho' : r === aqui ? 'aqui' : 'cerrado',
      desde: r * POR, hasta: r < aqui ? r * POR + POR - 1 : r === aqui ? a : -1 })));   // los mundos con capítulo ya abierto (hasta -1: ninguno)
  };
  return { POR, capitulo, final, vistos, finalToca, pisos };
})());
if (typeof module !== 'undefined') module.exports = PP_HISTORIA;
