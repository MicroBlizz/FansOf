// Fans of Pop · AJUSTES DE LOS ANUNCIOS EXTRA (tarea 368 del tablero, Pepins 12-12-2026): en las ventanas donde se paga con monedas o perlas, un
// botón de anuncio de más, voluntario, debajo del de monedas (que nunca se quita). Van aparte de js/comun/partida/ajustes.js, que ya no cabe, y se
// cuelgan de PP_CFG. Las reglas están en js/comun/tienda/anuncio-extra-reglas.js y el botón en js/comun/tienda/anuncio-boton.js.
// · infinitas: ver `anuncios` anuncios seguidos da `min` minutos de corazones infinitos, `dia` veces al día.
// · feria: ver un anuncio da `tickets` ticket de la Feria, `dia` veces al día.
// El regalo diario y el cofre de estrellas doblan lo que ya tocaba (una vez por regalo y por cofre): no llevan tope propio.
'use strict';
PP_CFG.anuncioExtra = Object.freeze({
  infinitas: Object.freeze({ anuncios: 2, min: 10, dia: 2 }),
  feria: Object.freeze({ tickets: 1, dia: 1 }),
});
