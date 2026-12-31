// Fans Of Tapas · adaptador · PAUSA Y ATRÁS: el botón de pausa de la partida, su pizarra (seguir o salir al título) y el atrás del móvil,
// que core pregunta con el gancho 'atras' (core/js/sistema/atras.js). Qué hacer lo decide FT.queHaceAtras; el juego pone las acciones.
'use strict';
FT.creaPausa = (raiz, { sonido, estado, alTitulo, entrada = () => false }) => {
  const $ = id => raiz.querySelector('#ft-' + id);
  let pausado = false;
  function pon(si) { pausado = si; $('pausa').hidden = !si; sonido.pausa(si); }
  function sal() { pon(false); alTitulo(); }
  $('pausar').onclick = () => pon(true);
  $('seguir').onclick = () => pon(false);
  $('salir').onclick = sal;
  $('inicio').hidden = false;
  $('inicio').onclick = sal;
  const HAZ = {
    cerrarGuia: () => $('guia-salir').click(),
    cerrarOpciones: () => $('opciones-cerrar').click(),
    cerrarResenas: () => $('cerrar').click(),
    seguir: () => pon(false),
    pausar: () => pon(true),
    titulo: sal,
    salir: () => ATRAS.sal(),
    nada: () => {},
  };
  hook('atras', () => {
    const { fase, activo } = estado();
    const que = FT.queHaceAtras({ entrada: entrada(), parado: sonido.parado && !$('sigue').hidden, guia: !$('guia').hidden, opciones: !$('opciones').hidden, resenas: !$('resenas').hidden, pausa: pausado, jugando: activo, fase, fin: !$('fin').hidden, niveles: !$('niveles').hidden });
    HAZ[que]();
    return que;
  });
  return {
    pon, sal,
    get pausado() { return pausado; },
    boton(si) { $('pausar').hidden = !si; },
  };
};
