// Fans of Pop · EMPEZAR: JUGAR y SEGUIR de la portada (y el enlace de corazones): limpia lo pintado, sigue el camino guardado o empieza uno
// nuevo y va al camino; en una partida nueva entra directo en el nivel 1 (tarea #140).
'use strict';
function ppEmpieza(seguir) {
  ppCargaSonidos(); play('select');
  PP_PORTADA.T = null; PP_FX.celdas = {}; PP_FX.parts = []; PP_FX.saltos = []; PP_FX.textos = []; PP_MAPA.m = null;
  if (!(seguir && ppSigueCamino())) ppNuevaRuta();
  if (PP_PRIMEROS.directo(ppPrimeros()) && ppHayCorazon()) { ppEntra(); return; }   // partida nueva: JUGAR entra directo en el nivel 1 (tarea #140)
  ppIrA('mapa');
}
