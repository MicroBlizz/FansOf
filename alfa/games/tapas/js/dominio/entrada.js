// Fans Of Tapas · dominio · ENTRADA: qué pantalla derecha toca con el móvil de pie, y cuánto se agrandan los menús en una pantalla grande. Puro.
'use strict';
// null: no toca ninguna. tumbar: un toque y el móvil se tumba solo. girar: hay que girarlo a mano (iPhone, o el navegador se ha negado).
// Las de pausa, igual pero a media partida.
FT.queEntrada = ({ dePie, tactil, asi, enPartida, fija }) => {
  if (!dePie || !tactil || asi) return null;
  return (enPartida ? 'pausa-' : '') + (fija ? 'tumbar' : 'girar');
};
// 1 en el móvil; en tableta y ordenador, lo que quepa hasta un poco más del doble
FT.escalaPantalla = (ancho, alto) => FT.cl(Math.min(ancho / 800, alto / 520), 1, 2.2);
