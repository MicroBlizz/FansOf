// Fans of Pop · CUÁNTOS BOTONES CABEN en el lateral derecho del camino (tarea 739, opción B «globo» que eligió Pepins el 09-12-2026).
// Lo puro: con dónde acaba cada botón (de arriba abajo) y el sitio que hay hasta la barra de corazones, cuántos se quedan en la columna;
// los demás van al globo que abre la flechita (js/comun/tienda/lateral-globo.js). Sin DOM ni SAVE.
'use strict';
const PP_LATERAL_R = Object.freeze({
  // finales: el borde de abajo de cada botón, medido desde arriba de la columna; sitio: hasta dónde se puede bajar;
  // flecha: lo que ocupa la flechita con su hueco. Devuelve cuántos botones se quedan (todos si caben; si no, al menos el primero, la raid).
  caben(finales, sitio, flecha) {
    const n = finales.length;
    if (!n || !(sitio > 0) || finales[n - 1] <= sitio) return n;
    let ver = 0;
    while (ver < n && finales[ver] + flecha <= sitio) ver++;
    return Math.max(1, Math.min(ver, n - 1));
  },
});
