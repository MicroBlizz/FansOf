// Fans of Pop · EL ENTORNO: en qué web corre el juego y si hay una prueba automática en marcha. Lo usa el juego publicado para decidir
// lo que solo sale en la alfa y en localhost (ppEsPruebas), si una compra se da sin cobrar (ppCompraDePrueba: el interruptor del panel DEV,
// SAVE.devCompras, que solo vale ahí) y si hay un escenario automático jugando (PP_AUTOMATICO: lo enciende y apaga js/dev/escenarios-juego.js;
// mientras tanto no salen compañeros escondidos) y si la prueba de rendimiento puede correr (ppBancoPuede). Vive en común porque lo lee el juego; los botones que lo cambian están en js/dev/.
'use strict';
const ppEsPruebas = () => typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo);
// ¿puede correr la prueba de rendimiento automática (js/dev/banco-juego.js y banco-envio.js)? La alfa y localhost (ppEsPruebas) y la app de Android:
// allí no se puede escribir una dirección, y a ?banco=1 solo se llega desde el botón del panel DEV, que en la app solo sale con el rol «alfa».
// En la web de la release no hace nada.
const ppBancoPuede = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && !!NUCLEO.nativa);
const ppCompraDePrueba = () => ppEsPruebas() && !!SAVE.devCompras;
const PP_AUTOMATICO = (() => {
  let enCurso = false;
  return Object.freeze({ pon: si => { enCurso = !!si; }, enCurso: () => enCurso });
})();
