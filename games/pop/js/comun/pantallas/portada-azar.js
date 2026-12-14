// Fans of Pop · La PORTADA AL AZAR (tarea 850; Pepins 13-12-2026: «que las cositas que flotan sean al azar siempre que abras esa pantalla y
// muchas; y el tablero pop, con skins aleatorias»): cada vez que se abre la portada salen 20 cositas sacadas al azar de todas las que ya
// pintó Yoshi para los mundos. El pop del tablero ya no va al azar (Pepins, 14-12-2026, tarea 871: es una demo del juego). Solo en pruebas; fuera, la portada de siempre. Las reglas, en portada-azar-reglas.js.
'use strict';
const PP_PORTADA_AZAR = (() => {
  const R = PP_PORTADA_AZAR_R, CUANTAS = 20;
  const activo = () => ppEsPruebas();

  // todas las cositas que flotan de todos los mundos, sin repetir (las de siempre, las de la región 1 y las de las regiones nuevas)
  function todas() {
    const fondos = PP_MUNDOS.map(M => M.fondo).filter(Boolean);
    return [...new Set([...PP_FLOTANTES, ...PP_FLOTA_NUEVOS, ...fondos.flatMap(f => PP_YOSHI.flotasDe(f))])];
  }

  let cositas = null;
  // al abrir la portada: otras cositas. No se piden aquí: ya las baja la segunda tanda de la carga (js/comun/partida/carga-dibujos.js), y
  // primero salen las que ya llegaron
  function abre(azar = Math.random) {
    if (!activo()) { cositas = null; return; }
    const lista = todas();
    cositas = R.cositas(lista, lista.filter(k => PP_IMG[k]), CUANTAS, azar);
  }
  // lo que flota en la portada ({ lista, n }) o null (lo de siempre del fondo del Jardín)
  const flota = () => (activo() && cositas ? { lista: cositas, n: CUANTAS } : null);
  return Object.freeze({ CUANTAS, todas, abre, flota });
})();
