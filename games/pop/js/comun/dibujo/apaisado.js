// Fans of Pop · LO APAISADO EN EL JUEGO (adaptador, tarea 939): pregunta a la disposición qué forma toca en la pantalla de ahora, viste
// #pp-ui cuando es apaisada (css/apaisado.css) y, al cambiar de forma, limpia lo que guardaba sitios del lienzo de antes. El tamaño del
// lienzo lo sigue poniendo ppAjusta (js/principal.js).
'use strict';
const PP_APAISADO = (() => {
  let vertical = false;   // mientras se graba el vídeo de la jugada, que es vertical (js/comun/victoria/video-graba.js)
  let puestas = [];       // las variables CSS que hay puestas en #pp-ui
  const ahora = () => (vertical ? 'vertical' : PP_DISPOSICION.forma({
    ancho: document.body.clientWidth, alto: document.body.clientHeight, app: typeof NUCLEO !== 'undefined' && !!NUCLEO.nativa,
    pantalla: PP_PANT.actual,
  }));
  // al cambiar de pantalla (ppIrA): el lienzo solo se toca si cambia la forma
  function mira() { if (ahora() !== PP_V.forma) ppAjusta(); }
  // las variables de la forma apaisada. Las ventanas siguen midiendo 960 de alto y se encogen enteras al alto del lienzo
  function variables() {
    const k = PP_V.H / 960;
    return { ...ppSitios(3).css, ...(typeof ppCamino === 'function' ? ppCamino().css : null), ...ppPortadaSitios().css, '--pp-vent': String(k), '--pp-vent-w': PP_V.W / k + 'px' };
  }
  // ppAjusta, tras medir el lienzo: viste o desviste #pp-ui (en vertical y sin nada puesto, no toca nada)
  function viste() {
    const si = PP_V.forma === 'apaisada';
    if (!si && !puestas.length) return;
    for (const v of puestas) PP_UI.style.removeProperty(v);
    const nuevas = si ? variables() : {};
    puestas = Object.keys(nuevas);
    for (const v of puestas) PP_UI.style.setProperty(v, nuevas[v]);
    PP_UI.classList.toggle('pp-horizontal', si);
    PP_ESCENARIO.classList.toggle('pp-horizontal', si);
  }
  // lo que guardaba sitios del lienzo de antes: chispas, textos, vuelos y ondas fuera; el gesto a medias se suelta y el zoom se recoloca.
  // El tablero, los toques y el estado del nivel no se tocan
  function limpia() {
    Object.assign(PP_FX, { parts: [], textos: [], saltos: [], vuelos: [], ondas: [], combo: null, comboCola: [] });
    if (PP_FX.bola) PP_FX.bola = null;   // la Bola de nieve apunta a sitios de antes del giro
    PP_ATAQUE_FX.limpia();
    PP_VISTA.cancela(); PP_ZOOM.cancela(); PP_ZOOM.recoloca();
    if (typeof PP_MAPA !== 'undefined') PP_MAPA.toque = null;   // el arrastre del camino a medias
    ppExplicaCierra();
    const T = PP_P && PP_P.T;
    if (T && T.nim && T.nim.arrastre) ppDcCancela(T);
  }
  // al cambiar el tamaño de la ventana; los botones de encima de «Tu equipo» van en píxeles del lienzo y hay que volver a colocarlos
  function redimensiona() {
    const antes = PP_V.forma;
    ppAjusta();
    if (antes === 'apaisada' || PP_V.forma === 'apaisada') ppBarraAyudas();
  }
  function fijaVertical(si) { vertical = si; mira(); }
  hook('pp-cambia-pantalla', mira);
  return Object.freeze({ ahora, mira, viste, limpia, redimensiona, fijaVertical });
})();
