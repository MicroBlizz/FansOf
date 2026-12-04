// Fans of Pop · SALTOS DE LOS AMIGOS (dominio, tarea 494 del tablero): la barra rosa de los amigos que saltan al tablero
// (`fx.salta`: cada cuántos pops saltan). Se llena con cada burbuja reventada y, al llegar, el amigo salta y la barra baja.
// Cada nivel empieza con la barra vacía (Pepins, 01-12-2026, reporte 108: «no puede ser que esté cargada entre niveles»).
// Funciones puras: sin SAVE, reloj, azar ni dibujo; la partida (js/comun/partida/partida.js) guarda lo que devuelven.
'use strict';
const PP_SALTOS = Object.freeze({
  // la carga al empezar un nivel: todos a 0, también los que venían a medias del nivel anterior
  alEmpezar: () => ({}),
  // suma `pops` burbujas a la barra de un amigo que salta cada `salta`: la carga nueva y si salta ahora (como mucho una vez por toque)
  suma(carga, pops, salta) {
    const llena = (carga || 0) + pops;
    return llena >= salta ? { carga: llena - salta, salta: true } : { carga: llena, salta: false };
  },
});
