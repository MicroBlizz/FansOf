// Fans of Pop · EL ENTORNO: en qué web corre el juego y si hay una prueba automática en marcha. Lo usa el juego publicado para decidir
// lo que solo sale en la alfa y en localhost (ppEsPruebas), si una compra se da sin cobrar (ppCompraDePrueba: el interruptor del panel DEV,
// SAVE.devCompras, que solo vale ahí) y si hay un escenario automático jugando (PP_AUTOMATICO: lo enciende y apaga js/dev/escenarios-juego.js;
// mientras tanto no salen compañeros escondidos). Vive en común porque lo lee el juego; los botones que lo cambian están en js/dev/.
'use strict';
const ppEsPruebas = () => typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo);
const ppCompraDePrueba = () => ppEsPruebas() && !!SAVE.devCompras;
const PP_AUTOMATICO = (() => {
  let enCurso = false;
  return Object.freeze({ pon: si => { enCurso = !!si; }, enCurso: () => enCurso });
})();
