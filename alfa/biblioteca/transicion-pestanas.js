// Fans Of · TRANSICION_PESTANAS (tarea 517, paso 3): al cambiar de pestaña en Mi cuenta (PERFIL, MIS JUEGOS, AJUSTES) el contenido se desliza desde el lado
// al que se va: hacia la derecha entra por la derecha, hacia la izquierda por la izquierda. Solo con el flag 'transicion-pestanas'; el movimiento lo hace
// biblioteca/transicion-pestanas.css con la clase del panel. Lo llama pintarPestana() de biblioteca/cuenta-web.js; devuelve true si animó.
'use strict';
const TRANSICION_PESTANAS = (() => {
  const activa = () => !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
    && NUCLEO.flag('transicion-pestanas', 'Las pestañas de Mi cuenta se deslizan al cambiar (tarea 517)', false);
  // entra(panel, orden, desde, hasta): `orden` es la lista de pestañas de izquierda a derecha; `desde` y `hasta` son dos de ellas.
  function entra(panel, orden, desde, hasta) {
    const a = orden.indexOf(desde), b = orden.indexOf(hasta);
    if (a < 0 || b < 0 || a === b || !activa()) return false;
    panel.classList.remove('tp-der', 'tp-izq');
    void panel.offsetWidth;   // sin esto, volver a poner la misma clase no repite la animación
    panel.classList.add(b > a ? 'tp-der' : 'tp-izq');
    return true;
  }
  return { entra };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_PESTANAS;
