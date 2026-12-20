// Fans of Pop · QUÉ DICE LA VENTANA DEL JEFE ganado (tarea 902, tras el avance por dificultad de la tarea 809, ADR 402). Solo la cuenta, sin texto ni DOM:
// quien la pinta (ppVentanaMundoAbre, js/comun/pantallas/pantallas.js) pone la frase de cada caso con tr().
// · aviso(abre, mundo, total): 'abre' si este jefe abre un mundo (`abre`, de ppAvanceGana), 'espera' si no abre nada porque el siguiente ya
//   estaba abierto (lo abrió otra dificultad) y 'ultimo' en el último mundo del juego. `m`: el mundo al que lleva ¡VAMOS! (null: al camino).
'use strict';
const PP_MUNDO_ABRE_R = Object.freeze({
  aviso(abre, mundo, total) {
    if (Number.isInteger(abre)) return Object.freeze({ k: 'abre', m: abre });
    if (mundo + 1 >= total) return Object.freeze({ k: 'ultimo', m: null });
    return Object.freeze({ k: 'espera', m: mundo + 1 });
  },
});
