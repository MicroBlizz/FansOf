// Fans of Pop · NIVELES SIN REPETIR: la huella de un tablero, las de los niveles anteriores de su mundo y cómo se busca uno nuevo cuando todos
// los intentos del generador (js/comun/mundos/niveles.js, ppNivel) salen repetidos. Funciones que usa ppNivel al pedir un nivel.
'use strict';
// la huella de un tablero: dos niveles con la misma se ven y se juegan igual
const ppHuella = d => d.lado + '|' + d.mask.join('') + '|' + d.need.join('') + '|' + (d.esp ? d.esp.join('') : '');
// ¿se descarta este tablero si hay otro? Uno que ya ha salido en el mundo, o uno que se gana de UN toque (tarea 684: la cruz del antiguo nivel 1 quedó libre
// al cambiar los niveles de entrada y volvía en el nivel 4)
const ppDescarta = (d, vistas) => vistas.has(ppHuella(d)) || d.opt.length < 2;
// las huellas de los niveles de pop-it anteriores del mismo mundo y modo (los duelos y la pesadilla van aparte)
function ppHuellasAntes(g, dif) {
  const [m] = ppMundoDe(g), vistas = new Set();
  for (let k = ppInicioMundo(m); k < g; k++) if (!ppEsNim(k)) vistas.add(ppHuella(ppNivel(k, dif)));
  return vistas;
}
// De los intentos se queda el que más se acerca a la curva, pero NUNCA un tablero que ya ha salido antes en ese mundo (Daniel,
// 17-11-2026: en el Jardín, sin burbujas especiales, el 1 era igual al 3 y el 2 al 4). Si todos los intentos están repetidos,
// va probando una a una las formas del mundo, las de siempre y las de reserva (PP_FORMAS_EXTRA) hasta dar con una nueva.
function ppNivelNuevo(g, dif, vistas, conEquipo) {
  const [m] = ppMundoDe(g), lado = ppConstruye(g, 0, dif, null, conEquipo).lado;
  const formas = ppFormasNuevo(m, lado);
  for (let k = 0; k < formas.length; k++) { const d = ppConstruye(g, k, dif, formas[k], conEquipo); if (!ppDescarta(d, vistas)) return d; }
  return null;
}
