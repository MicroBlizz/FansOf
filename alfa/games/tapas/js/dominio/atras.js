// Fans Of Tapas · dominio · ATRÁS: qué toca hacer al pulsar el botón atrás del móvil según lo que haya delante. Puro: se le dice qué se ve.
'use strict';
FT.queHaceAtras = ({ entrada, parado, guia, opciones, resenas, pausa, jugando, fase, fin, niveles }) => {
  if (entrada) return pausa || jugando ? 'titulo' : 'salir';   // la pantalla derecha del móvil de pie lo tapa todo
  if (parado) return 'nada';            // el cartel de «toca para seguir» pide un toque de verdad
  if (guia) return 'cerrarGuia';
  if (opciones) return 'cerrarOpciones';
  if (resenas) return 'cerrarResenas';
  if (pausa) return 'seguir';
  if (jugando) return 'pausar';
  if (fase === 'fin') return fin ? 'titulo' : 'nada';   // entre el plato y la cuenta no se corta
  return niveles ? 'titulo' : 'salir';
};
