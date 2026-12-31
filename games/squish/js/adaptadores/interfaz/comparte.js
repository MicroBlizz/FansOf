// Fans of Squish · adaptador · COMPARTIR: la ventana de compartir del móvil o, donde no la hay, copiar el texto con su enlace.
'use strict';
// la dirección de esta página, sin lo que lleve detrás: en la alfa apunta a la alfa y en la web de verdad, a la web
SQ.direccion = () => location.origin + location.pathname;
SQ.comparte = async (texto, url) => {
  try {
    if (navigator.share) await navigator.share({ text: texto, url });
    else { await navigator.clipboard.writeText(texto + ' ' + url); SQ.puertos.pantalla.aviso(tr('Copiado. ¡Pégalo donde quieras!')); }
  } catch (e) {
    if (e.name === 'AbortError') return;   // quien juega ha cerrado la ventana de compartir
    console.warn('Squish: no se puede compartir', e); SQ.puertos.pantalla.aviso(tr('No se puede compartir desde aquí'));
  }
};
