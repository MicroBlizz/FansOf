// Fans of Pop · AJUSTES DE LOS DUELOS NUEVOS (tarea 486, ADR 266): las cifras de la escalera de duelos nuevos
// (js/comun/nim/duelo-cruz.js). Van aparte de js/comun/partida/ajustes.js, que ya no cabe, y se cuelgan de PP_CFG como el resto. Se ajustan jugando.
'use strict';
PP_CFG.dueloCruz = Object.freeze({
  tope: 16,   // burbujas como mucho en el tablero de un jefe con 'tramo' o 'cruz' (con más, el cálculo exacto ya no llega a tiempo)
  // cuántas medias jugadas ve cada rival (Infinity: juega perfecto). Bunny solo evita reventar la última; el CEO no falla
  vista: Object.freeze({ bunny: 1, lola: 2, becario: 3, cofre: 4, ceo: Infinity, ceoespacial: Infinity, jefe: Infinity, defecto: 3 }),   // jefe: los disfrazados de la región 2 (PP_JEFES)
  // pero en los primeros mundos ve menos: como mucho topeInicial + topePorMundo × mundo (desde perfectoDesde, ya sin tope)
  topeInicial: 2, topePorMundo: 1, perfectoDesde: 8,
  dificil: 1, pesadilla: 3,   // en los modos Difícil y Pesadilla, el rival ve estas de más
  // la barra de estrellas: segundos de TU turno que cuesta vaciar una estrella (base + porBurbuja × burbujas) y lo que quita un error.
  // Tarea 798 (ADR 397): solo cuenta el tiempo, un minuto por estrella en todos los duelos, y un error ya no quita nada
  barra: Object.freeze({ base: 60, porBurbuja: 0 }),
  trozo: 0,
  avisoSeg: 10,   // los últimos segundos de una estrella: late para avisar de que se va
});
