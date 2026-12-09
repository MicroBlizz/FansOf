// Fans of Pop · HABILIDADES DE PESADILLA DE LA REGIÓN 3 (dominio; tarea 723): las cuentas del Arranque (los toques buenos de la primera fila), las Filas en verde
// (las que ya no necesitan más toques) y el Caliente o frío (su barrita). La Foto de la solución y Guardar partida no llevan cuentas propias: usan la solución
// mínima de PP_PES (js/comun/coleccion/habilidades-pesadilla.js) y la foto de PP_HAB (js/comun/coleccion/habilidades.js). Funciones puras: sin SAVE, reloj,
// azar, red ni dibujo. `optima` es la lista de casillas de la solución mínima (las que hay que tocar una vez cada una para dejar todo hundido).
'use strict';
const PP_PES_R3 = Object.freeze((() => {
  const CALOR = Object.freeze({ tope: 5, salida: 2 });   // la barrita del Caliente o frío: de 0 a 5 rayitas, empieza en 2
  // la primera fila del tablero con alguna casilla de la forma (-1 si no hay ninguna)
  function primeraFila(n, mask) {
    for (let i = 0; i < mask.length; i++) if (mask[i]) return Math.floor(i / n);
    return -1;
  }
  // Arranque: las casillas de la solución que están en la primera fila (sus toques serán gratis)
  function arranque(n, mask, optima) {
    const y = primeraFila(n, mask);
    return optima.filter(i => mask[i] && Math.floor(i / n) === y).sort((a, b) => a - b);
  }
  // Filas en verde: las filas con forma en las que la solución no tiene ninguna casilla (ya no hay que tocar nada en ellas)
  function filasVerdes(n, mask, optima) {
    const conToque = new Set(optima.map(i => Math.floor(i / n))), filas = [];
    for (let y = 0; y < n; y++) {
      const tieneForma = mask.slice(y * n, y * n + n).some(Boolean);
      if (tieneForma && !conToque.has(y)) filas.push(y);
    }
    return filas;
  }
  // Caliente o frío: tras un toque, con el mínimo de toques que faltaban antes y después; si te acercaste sube una rayita y si no, baja
  function calor(nivel, antes, despues) {
    const sube = despues < antes;
    const siguiente = Math.max(0, Math.min(CALOR.tope, nivel + (sube ? 1 : -1)));
    return Object.freeze({ nivel: siguiente, sube });
  }
  return { CALOR, primeraFila, arranque, filasVerdes, calor };
})());
if (typeof module !== 'undefined') module.exports = PP_PES_R3;
