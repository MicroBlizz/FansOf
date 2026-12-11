// Fans of Pop · EL ENTORNO: en qué web corre el juego y si hay una prueba automática en marcha. Lo usa el juego publicado para decidir
// lo que solo sale en la alfa y en localhost (ppEsPruebas), si sale el Mundo Píxel (ppRegionPixel), si salen el bote de amigos e Invitar (ppAmigosBote), si salen las ofertas de apoyo (ppOfertasApoyo), si una compra se da sin cobrar (ppCompraDePrueba: el interruptor del panel DEV,
// SAVE.devCompras, que solo vale ahí) y si hay un escenario automático jugando (PP_AUTOMATICO: lo enciende y apaga js/dev/escenarios-juego.js;
// mientras tanto no salen compañeros escondidos) y si la prueba de rendimiento puede correr (ppBancoPuede). Vive en común porque lo lee el juego; los botones que lo cambian están en js/dev/.
'use strict';
const ppEsPruebas = () => typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo);
// ¿sale el Mundo Píxel (región 3)? En la alfa y en localhost, siempre; fuera, con el flag 'pop-mundo-pixel' (abierto solo en la app de Android, SQL 279; ADR 365).
// Lo leen AL CARGAR la región, sus jefes, sus compañeros y el capítulo de la agenda: vale el flag guardado del arranque anterior (en la app, desde la 2.ª apertura).
// Se quita con la tarea 621, que abre la región a todos.
const ppRegionPixel = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-mundo-pixel', 'Pop: el Mundo Píxel (región 3) fuera de la alfa, en la app de pruebas', false));
// ¿salen el bote de corazones de amigos y la pantalla Invitar (tarea 756, ADR 377)? En la alfa y en localhost, siempre; fuera, con el flag
// 'pop-amigos-bote' (abierto en la app de Android de pruebas, SQL 282). Se quita cuando Pepins lo dé por bueno.
const ppAmigosBote = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-amigos-bote', 'Pop: bote de corazones de amigos e invitar con premio (tarea 756)', false));
// ¿salen las ofertas de apoyo (Fundador, Sin anuncios y café; tarea 415, ADR 401)? En la alfa y en localhost, siempre; fuera, el flag `pop-ofertas-apoyo` (SQL 305: cerrado hasta tener los productos en Play)
const ppOfertasApoyo = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-ofertas-apoyo', 'Pop: ofertas Fundador, Sin anuncios y café (tarea 415)', false));
// ¿puede correr la prueba de rendimiento automática (js/dev/banco-juego.js y banco-envio.js)? La alfa y localhost (ppEsPruebas) y la app de Android:
// allí no se puede escribir una dirección, y a ?banco=1 solo se llega desde el botón del panel DEV, que en la app solo sale con el rol «alfa».
// En la web de la release no hace nada.
const ppBancoPuede = () => ppEsPruebas() || (typeof NUCLEO !== 'undefined' && !!NUCLEO.nativa);
const ppCompraDePrueba = () => ppEsPruebas() && !!SAVE.devCompras;
const PP_AUTOMATICO = (() => {
  let enCurso = false;
  return Object.freeze({ pon: si => { enCurso = !!si; }, enCurso: () => enCurso });
})();
// ¿el avance por dificultad (tarea 809, ADR 402) manda al guardar y apuntar victorias? Flag de vida corta, sin `ppEsPruebas()`: está a medias y no se enciende en la alfa todavía (en localhost NUCLEO.flag ya da true).
// Se pregunta en el momento, nunca se guarda en una constante.
const ppAvanceDificultad = () => typeof NUCLEO !== 'undefined' && typeof NUCLEO.flag === 'function'
  && NUCLEO.flag('pop-avance-dificultad', 'Pop: el avance por dificultad (fácil, difícil y pesadilla por mundo) escribe y guarda el avance (tarea 809)', false);
