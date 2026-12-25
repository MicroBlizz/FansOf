// Fans of Pop · ATRÁS: engancha Pop al botón atrás de core (core/js/sistema/atras.js, hook 'atras'; tarea 446, ADR 242).
// Saca la foto de la pantalla, pregunta a la regla (js/comun/pantallas/atras-regla.js) y hace lo que toca: cerrar, pulsar la X, la pausa, la portada
// o preguntar si salir. Así atrás ya no te saca del juego a mitad de nivel ni cuesta un corazón al volver.
'use strict';
const PP_ATRAS = (() => {
  const CLASE = 'pp-atras-salir';
  const tarjeta = () => $pp('#pp-tarjeta');
  // el aviso «Cargando dibujos…» puesto (no el de fallo, que se quita recargando; js/comun/partida/carga-dibujos.js)
  const ppEsperaVisible = () => { const e = $pp('#pp-espera'); return !!e && !e.hidden && !e.classList.contains('pp-espera-falla'); };
  function foto() {
    const t = tarjeta(), T = PP_P && PP_P.T;
    return {
      pantalla: PP_PANT.actual, ventana: !$pp('#pp-modal').hidden, pausa: PP_PANT.pausa,
      pregunta: !!t && t.classList.contains(CLASE),
      conX: !!(t && t.querySelector(':scope > .pp-cab .pp-cerrar')),
      presenta: ppPresentaAbierta(),
      encima: ppCortActiva(),
      fin: !!(T && (T.hecho || T.parado)),   // nivel ganado (su fiesta) o sin toques: en un momento sale su ventana
    };
  }
  // en la portada: ¿salir de verdad? NO te deja en Pop; SÍ sale (core: a la página de antes o, en la app, la cierra)
  function pregunta() {
    const t = ppAbre(`<h2>${tr('¿Salir de Fans of Pop?')}</h2>`);
    t.classList.add(CLASE);
    const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
    col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppCierra));
    col.appendChild(ppBoton(tr('SÍ, SALIR'), 'pp-btn2 pp-volver', () => { ppCierra(); ATRAS.sal(); }));
  }
  const hace = {
    cierra: () => ppCierra(),
    sigue: () => ppQuitaPausa(),
    x: () => tarjeta().querySelector(':scope > .pp-cab .pp-cerrar').click(),
    pausa: () => ppPausa(),
    presenta: () => $pp('#pp-presenta').click(),
    portada: () => { ppGuardaCamino(); PP_P = null; ppIrA('titulo'); },
    raid: () => { PP_MODOS.pide('raid', 'atras'); },   // como la X de la raid (js/modos/raid/adaptadores/puerto.js)   // como INICIO en la barra del camino (js/comun/camino/camino-barra.js)
    relax: () => { PP_MODOS.pide('relax', 'salir'); },
    crea: () => { PP_MODOS.pide('crea', 'salir'); },
    diario: () => { PP_MODOS.pide('diario', 'salir'); },
    pareja: () => { PP_MODOS.pide('pareja', 'salir'); },
    pregunta,
    nada: () => {},
  };
  // con el aviso de espera puesto, atrás lo quita y cancela lo que se iba a abrir, antes que cualquier otra cosa
  function pulsa() {
    if (ppEsperaVisible()) { PP_CARGA.cancela(); return 'cancela'; }
    if (typeof ppVideoAtras === 'function' && ppVideoAtras()) return 'cierra el vídeo';   // tarea 962
    const que = PP_ATRAS_REGLA.que(foto()); hace[que](); return que;
  }
  return Object.freeze({ foto, pulsa, CLASE });
})();
hook('atras', () => PP_ATRAS.pulsa());   // devuelve lo que hizo: lo oye el chivato del panel DEV en la app (core ATRAS.alPulsar, tarea 682)
