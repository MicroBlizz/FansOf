// Fans of Pop · la regla de la ventana que cambia (tarea 848, ADR 422): si lo que abre ppAbre es otra ventana o la misma repintada, y qué
// toca en cada caso. Todas las ventanas usan la misma caja (#pp-tarjeta, ppAbre en js/comun/pantallas/pantallas.js) y solo cambian lo de dentro;
// un móvil dejó una vez la caja en blanco al pasar de Amigos a «¡Recogido!». Repetir la entrada obliga al navegador a pintarla entera de nuevo.
// Solo textos, sin DOM: quien la usa le pasa si ya había una ventana abierta y la firma de la vieja y de la nueva.
'use strict';
const PP_VENTANA = Object.freeze({
  // la firma de una ventana: sus clases y su título. Repintar la misma (Amigos cada 45 s, la Feria tras un anuncio, el pase tras comprar)
  // deja la misma firma; otra ventana con las mismas clases («Regalo de Lola» y «¡Toma!») la cambia por el título
  firma(clases, titulo) {
    return `${typeof clases === 'string' ? clases : ''}|${typeof titulo === 'string' ? titulo.trim() : ''}`;
  },
  // otra ventana: abierta desde cerrada o con otra firma. Empieza arriba del todo; la misma repintada se queda donde estaba
  arriba(abierta, antes, ahora) {
    return abierta !== true || antes !== ahora;
  },
  // otra ventana sobre una abierta: repite su entrada. Al abrir desde cerrada no hace falta: ya entra al aparecer
  rehace(abierta, antes, ahora) {
    return abierta === true && typeof antes === 'string' && typeof ahora === 'string' && antes !== ahora;
  },
});
if (typeof module !== 'undefined') module.exports = PP_VENTANA;
