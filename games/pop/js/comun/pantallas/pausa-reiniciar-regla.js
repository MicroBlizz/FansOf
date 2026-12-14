// Fans of Pop · PAUSA, REINICIAR NIVEL, la regla (tarea 859 del tablero, Pepins 13-12-2026): cuándo la pausa ofrece reiniciar el nivel.
// · ofrece({ d, escondido }): `d` es el nivel que se juega (PP_P.T.d) y `escondido`, si es el duelo por un compañero escondido. Se ofrece en un nivel
//   del camino (con su número global `g`), no en una práctica guiada ni en el duelo del escondido: esos se repiten desde su propia ventana.
// Dominio puro: sin reloj, azar, SAVE ni DOM. Lo conecta js/comun/pantallas/pausa-reiniciar.js.
'use strict';
const PP_PAUSA_REINICIAR_REGLA = (() => {
  const ofrece = ({ d, escondido }) => !!d && Number.isInteger(d.g) && !d.practica && !escondido;
  return Object.freeze({ ofrece });
})();
if (typeof module !== 'undefined') module.exports = PP_PAUSA_REINICIAR_REGLA;
