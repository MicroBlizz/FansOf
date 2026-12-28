// Fans of Pop · LOS FONDOS ANCHOS (tarea 939): para jugar en horizontal, cada fondo de mundo tiene otro dibujo con sus lados pintados
// (img-ancho/<fondo>.webp; los hace herramientas/comfyui/pop/pedidos_fondos_anchos.py). Se piden solo al pintar ese fondo en apaisado:
// de pie y en la app no se baja ninguno. Son opcionales: mientras no llega (o si falla), los lados salen difuminados (fondo-apaisado.js).
'use strict';
const PP_FONDO_ANCHO = (() => {
  const pedidos = new Set();
  const clave = fondo => 'ancho-' + fondo;
  // el dibujo ancho de `fondo` ('fondo-jardin-dificil'), o null mientras no está; la primera vez lo pide
  function de(fondo) {
    if (!pedidos.has(fondo)) { pedidos.add(fondo); ppCargaUna(clave(fondo), ppRuta(`img-ancho/${(typeof PP_FONDOS_PRESTADOS === 'object' && PP_FONDOS_PRESTADOS[fondo]) || fondo}.webp`), () => new Image()); }
    return PP_IMG[clave(fondo)] || null;
  }
  return Object.freeze({ de });
})();
