// Fans of Pop · EL ENCUADRE DEL FONDO, las reglas (tarea 761, Pepins 13-12-2026): en algunos mundos los botones de abajo del camino tapan
// lo importante del dibujo de Yoshi. Sin tocar el dibujo, se sube al pintarlo esa fracción del alto, y la franja de abajo se rellena con
// el propio fondo reflejado (queda bajo los botones), como hizo la región 4 en sus PNG (herramientas/comfyui/pop/preparar_region4.py, SUBE).
// Dominio puro: sin DOM ni lienzo. trozos() dice qué rectángulos de la imagen se pintan y dónde; lo pinta js/comun/camino/fondo-encuadre.js.
'use strict';
const PP_FONDO_ENCUADRE_REGLAS = Object.freeze((() => {
  // elegidos por Pepins con capturas del camino (13-12): la colmena se queda como está; el mirador sube poco para no cortar el globo
  const SUBE = Object.freeze({ 'fondo-mirador': 0.10, 'fondo-cueva': 0.14, 'fondo-volcan': 0.12, 'fondo-aurora': 0.15, 'fondo-tesoro': 0.10 });
  const de = k => SUBE[k] || 0;
  const rect = (sx, sy, sw, sh, dy, espejo) => Object.freeze({ sx, sy, sw, sh, dx: 0, dy, dw: sw, dh: sh, espejo });
  // lo que se pinta, en orden, en un lienzo de w×h con la imagen original de w×h: el dibujo subido y, debajo, su franja de abajo reflejada
  function trozos(sube, w, h) {
    const c = Math.round(h * Math.min(Math.max(sube, 0), 0.5));
    if (!c) return Object.freeze([rect(0, 0, w, h, 0, false)]);
    return Object.freeze([rect(0, c, w, h - c, 0, false), rect(0, h - c, w, c, h - c, true)]);
  }
  return { de, trozos, SUBE };
})());
