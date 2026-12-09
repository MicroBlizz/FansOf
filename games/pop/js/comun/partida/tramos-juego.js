// Fans of Pop · TRAMOS, el enganche (aplicación, tarea 545, ADR 289; grifo `pop-tramos`): manda a TRAMOS (core/js/sistema/tramos.js) cómo acaba cada intento de
// un nivel del camino, para el tablero de monitorización. Las reglas (qué tramo, qué margen, qué medidas) son de js/comun/partida/tramos-reglas.js.
// Lo llaman partida.js (ppEntraEn: empieza; ppSalaHecha: gana; ppTrasToque, ppSinToques y ppSalNivel: pierde y abandona), nimnivel.js (ppNimFin: pierde)
// potenciadores.js (ppNimDeshacer: sigue) y escondidos-duelo.js (el duelo sorpresa: descarta el nivel al ir al duelo; gana y pierde el duelo, su propio tramo). Con el grifo cerrado no hace nada. Un intento se manda UNA sola vez: lo que llega después de su fin se ignora.
// «Seguir» (anuncio o perlas al quedarte sin toques) no cierra el intento: sigue abierto y, si ganas, se manda ganado con `siguio: 1`; perdido solo sale cuando
// de verdad terminas (Rendirse, sin corazones). Excepción: en un duelo por turnos perder es inmediato y DESHACER Y SEGUIR abre un intento nuevo (con `siguio: 1`).
// Si un intento queda abierto y entras en otro nivel por un camino que no avisó (panel DEV, atrás del navegador), el viejo se manda como abandonado.
'use strict';
const PP_TRAMOS_PARTIDA = (() => {
  const FLAG = 'pop-tramos', DESCRIPCION = 'Mandar cómo acaba cada nivel para el tablero de monitorización';
  let configurado = false, abierto = null;   // abierto: el intento de la partida en curso, si aún no ha acabado
  const activo = () => typeof NUCLEO !== 'undefined' && NUCLEO.grifo(FLAG, 'Pop: ' + DESCRIPCION, true);
  function prepara() {
    if (!configurado) { TRAMOS.configurar({ juego: 'pop', grifo: FLAG, abiertoSinFila: true, descripcion: 'Pop: ' + DESCRIPCION }); configurado = true; }
  }
  function abre(T, tramo, siguio, repite) {
    prepara();
    const intento = { tramo, h: TRAMOS.empieza(tramo), fin: false, siguio: siguio ? 1 : 0, repite: repite ? 1 : 0, extra: (T.d && PP_TRAMOS_R.extraDe(T.d)) || {} };
    T.tramo = abierto = intento;
  }
  // el cierre único: manda `resultado` si el intento sigue abierto; devuelve si lo mandó
  function cierra(T, resultado, margen, extra) {
    const i = T && T.tramo;
    if (!i || i.fin) return false;
    i.fin = true; if (abierto === i) abierto = null;
    TRAMOS.fin(i.h, resultado, { margen, medidas: PP_TRAMOS_R.medidas(Object.assign({ siguio: i.siguio, repite: i.repite }, i.extra, extra)) });
    return true;
  }
  // al entrar en un nivel (ppEntraEn, js/comun/partida/partida.js): abre el intento de su tramo (null si no es del camino o el grifo está cerrado)
  function empieza(T) {
    if (abierto && !abierto.fin) cierra({ tramo: abierto }, 'abandonado', null);   // el anterior se dejó sin avisar
    const tramo = activo() ? PP_TRAMOS_R.tramoDe(T.d) : null;
    T.tramo = null;
    if (tramo) abre(T, tramo, false, typeof SAVE !== 'undefined' && PP_TRAMOS_R.yaGanado(T.d, SAVE.mejor));   // repite: el nivel ya estaba ganado, no es un primer intento
  }
  // nivel limpiado (ppSalaHecha): ganado con el margen que sobró; `saltado`: era un jefe pendiente que se había saltado con perlas
  function gana(T, saltado) {
    const i = T.tramo; if (!i || i.fin) return;
    const raro = PP_TRAMOS_R.raroAlGanar(T.limite, T.toques);
    if (raro) TRAMOS.raro(raro, 'tramo ' + i.tramo + ': ' + T.toques + ' de ' + T.limite);
    cierra(T, 'ganado', T.nim ? null : PP_TRAMOS_R.margen(T.limite, T.toques), { estrellas: T.estrellas, saltoJefe: saltado, sobran: T.nim ? null : PP_TRAMOS_R.sobran(T.limite, T.toques) });
  }
  // sin toques de verdad, sin corazones o duelo perdido; con las burbujas que quedaban por reventar (no en un duelo por turnos)
  const pierde = T => cierra(T, 'perdido', null, { quedan: T && !T.nim ? PP_TRAMOS_R.quedan(T.up, T.mask) : null });
  const abandona = T => cierra(T, 'abandonado', null);   // salir a medias
  // el intento se cierra sin mandar nada ni subir el contador (el jugador no llegó a tocar nada)
  function descarta(T) { const i = T && T.tramo; if (i && !i.fin) { i.fin = true; if (abierto === i) abierto = null; TRAMOS.descarta(i.h); } }
  // salir del nivel (ppSalNivel): abandonado solo si el jugador estaba dentro (SAVE.dentro); si no tocó nada, el intento se descarta
  const sal = T => (typeof SAVE !== 'undefined' && SAVE.dentro ? abandona(T) : descarta(T));
  // seguir tras perder en un duelo por turnos (DESHACER Y SEGUIR): un intento nuevo del mismo tramo
  function sigue(T) { if (T && T.tramo && T.tramo.fin) abre(T, T.tramo.tramo, true, T.tramo.repite); }
  // el intento ha pedido seguir con toques de más (anuncio o perlas): sigue abierto y se apunta
  function siguio(T) { if (T && T.tramo && !T.tramo.fin) T.tramo.siguio = 1; }
  return Object.freeze({ empieza, gana, pierde, abandona, descarta, sal, sigue, siguio });
})();
