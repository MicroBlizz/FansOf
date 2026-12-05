// Fans of Pop · PRUEBA DE RENDIMIENTO, la partida de usar y tirar (tarea 404; adaptador): con ?banco=1&nube=0 cambia la clave de la
// partida de AJUSTES por la de usar y tirar (js/dev/banco-url.js) y la borra, antes de que core cargue la partida (va en `antes`, tras
// js/comun/partida/ajustes.js). También ensancha el búfer de recursos del navegador (250 por defecto) para que la prueba cuente todos los archivos del arranque (js/dev/banco-juego.js). Fuera del modo banco no hace nada: la partida real del jugador no se toca nunca.
'use strict';
const PP_BANCO_PARTIDA = (() => {
  const busqueda = location.search;
  AJUSTES.guardado = PP_BANCO_URL.claveGuardado(AJUSTES.guardado, busqueda);
  if (PP_BANCO_URL.parametros(busqueda).activo && performance.setResourceTimingBufferSize) performance.setResourceTimingBufferSize(2000);
  const borrada = PP_BANCO_URL.borraPartida(busqueda, () => localStorage);
  return Object.freeze({ clave: AJUSTES.guardado, borrada });
})();
