// Fans of Pop · EL ENTORNO: en qué web corre el juego y si hay una prueba automática en marcha. Lo usa el juego publicado para decidir
// lo que solo sale en la alfa y en localhost (ppEsPruebas), si salen el bote de amigos e Invitar (ppAmigosBote), si salen las ofertas de apoyo (ppOfertasApoyo), si una compra se da sin cobrar (ppCompraDePrueba: el interruptor del panel DEV,
// SAVE.devCompras, que solo vale ahí) y si hay un escenario automático jugando (PP_AUTOMATICO: lo enciende y apaga js/dev/escenarios-juego.js;
// mientras tanto no salen compañeros escondidos) y si la prueba de rendimiento puede correr (ppBancoPuede). Vive en común porque lo lee el juego; los botones que lo cambian están en js/dev/.
'use strict';
const ppEsPruebas = () => typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo);
// ¿salen el bote de corazones de amigos y la pantalla Invitar (tarea 756, ADR 377)? En la alfa y en localhost, siempre; fuera, con el flag
// 'pop-amigos-bote' (abierto en la app de Android de pruebas, SQL 282). Se quita cuando Pepins lo dé por bueno.
const ppAmigosBote = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-amigos-bote', 'Pop: bote de corazones de amigos e invitar con premio (tarea 756)', false));
// ¿salen las ofertas de apoyo (Fundador, Sin anuncios y café; tarea 415, ADR 401)? En la alfa y en localhost, siempre; fuera, el flag `pop-ofertas-apoyo` (SQL 305: cerrado hasta tener los productos en Play)
const ppOfertasApoyo = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-ofertas-apoyo', 'Pop: ofertas Fundador, Sin anuncios y café (tarea 415)', false));
// ¿sale la tarjeta de 30 días (tarea 971, ADR 458)? En la alfa y en localhost, siempre; fuera, el flag `pop-tarjeta-perlas` (SQL 345: cerrado hasta tenerla en Play)
const ppTarjetaAbierta = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-tarjeta-perlas', 'Pop: tarjeta de 30 días de perlas (tarea 971)', false));
// ¿puede correr la prueba de rendimiento automática (js/dev/banco-juego.js y banco-envio.js)? La alfa y localhost (ppEsPruebas) y la app de Android:
// allí no se puede escribir una dirección, y a ?banco=1 solo se llega desde el botón del panel DEV, que en la app solo sale con el rol «alfa».
// En la web de la release no hace nada.
const ppBancoPuede = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && !!NUCLEO.nativa);
// La tarjeta de 30 días la cuenta el servidor: con cuenta de probador se compra allí (no cobra) aunque estén las compras de prueba, que
// solo darían las perlas del primer día y ninguna tarjeta (tarea 971).
const ppCompraDePrueba = producto => ppEsPruebas() && !!SAVE.devCompras
  && !(producto && PP_CFG.tarjeta && producto === PP_CFG.tarjeta.id && typeof PROBADOR !== 'undefined' && !!PROBADOR.puede && PROBADOR.puede());
const PP_AUTOMATICO = (() => {
  let enCurso = false;
  return Object.freeze({ pon: si => { enCurso = !!si; }, enCurso: () => enCurso });
})();
