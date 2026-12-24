// Fans of Pop · LA FOTO DE VICTORIA, las reglas sin dibujo (tarea 961, Pepins, 24-12-2026: eligió el boceto «Marco del mundo»): las medidas de la
// foto, dónde caen las estrellas, cuánto se encoge un texto que no cabe y qué dibujo de fondo toca. Sin DOM, canvas ni SAVE: todo entra por
// parámetro. La foto se pinta y se comparte en js/comun/victoria/foto-juego.js.
'use strict';
const PP_FOTO_REGLAS = (() => {
  // las medidas en unidades de dibujo; la imagen sale a `escala` veces (1080×1350, la proporción 4:5 de las redes)
  const MEDIDAS = Object.freeze({ ancho: 360, alto: 450, escala: 3 });
  const LADO_ESTRELLA = 74;
  // las tres estrellas, la de en medio un poco más grande y más alta; `on` dice si está ganada
  function estrellas(n) {
    const s = LADO_ESTRELLA, medio = MEDIDAS.ancho / 2;
    return Object.freeze([0, 1, 2].map(k => {
      const lado = k === 1 ? s * 1.1 : s;
      return Object.freeze({ x: medio - s * 1.55 + k * s * 1.05, y: 62 - (k === 1 ? 10 : 0), lado, on: k < n });
    }));
  }
  // el tamaño de letra para que un texto que a `tam` mide `ancho` quepa en `max` (nunca crece)
  const encaja = (ancho, max, tam) => (ancho > max ? Math.floor(tam * max / ancho) : tam);
  // los nombres de los dibujos de fondo, del mejor al de reserva: difícil y pesadilla tienen el suyo
  function fondos(base, dif) {
    const sufijo = dif === 1 ? '-dificil' : dif === 2 ? '-pesadilla' : '';
    return Object.freeze(sufijo ? [base + sufijo, base] : [base]);
  }
  return Object.freeze({ MEDIDAS, estrellas, encaja, fondos });
})();
if (typeof module !== 'undefined') module.exports = PP_FOTO_REGLAS;
