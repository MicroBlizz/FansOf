// Fans of Pop · CUÁNTOS BOTONES CABEN en el lateral derecho del camino (tarea 739, opción B «globo» que eligió Pepins el 09-12-2026).
// Lo puro: cuáles se quedan siempre y, con dónde acaba cada botón (de arriba abajo) y el sitio que hay hasta la barra de corazones, cuántos se quedan en la columna;
// los demás van al globo que abre la flechita (js/comun/tienda/lateral-globo.js). Sin DOM ni SAVE.
'use strict';
const PP_LATERAL_R = Object.freeze({
  // lo que se queda siempre a la vista: raid, regalo, pase y el evento; lo demás va a «Más» (boceto de Pepins, 31-12-2026, tarea 1085).
  // `clases`: las del botón
  fijo: clases => ['raid', 'regalo', 'pase', 'evento'].some(k => String(clases).split(' ').includes('pp-lado-' + k)),
  // finales: el borde de abajo de cada botón, medido desde arriba de la columna; sitio: hasta dónde se puede bajar;
  // flecha: lo que ocupa la flechita con su hueco. Devuelve cuántos botones se quedan (todos si caben; si no, al menos el primero, la raid).
  // `hayMas`: la flechita sale seguro, porque hay botones que van siempre a «Más»
  caben(finales, sitio, flecha, hayMas = false) {
    const n = finales.length;
    if (!n || !(sitio > 0) || finales[n - 1] + (hayMas ? flecha : 0) <= sitio) return n;
    let ver = 0;
    while (ver < n && finales[ver] + flecha <= sitio) ver++;
    return Math.max(1, Math.min(ver, hayMas ? n : n - 1));
  },
});
