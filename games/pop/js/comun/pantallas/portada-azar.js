// Fans of Pop · La PORTADA AL AZAR (tarea 850; Pepins 13-12-2026: «que las cositas que flotan sean al azar siempre que abras esa pantalla y
// muchas; y el tablero pop, con skins aleatorias»): cada vez que se abre la portada salen 20 cositas sacadas al azar de todas las que ya
// pintó Yoshi para los mundos, y cada pop-it nuevo de la portada lleva al azar uno de tus pops de la biblioteca (js/comun/pops/), que también
// le pone su sonido y sus chispas. Solo en pruebas; fuera, la portada de siempre. Las reglas, en portada-azar-reglas.js.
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
  // el pop del pop-it nuevo de la portada: uno al azar de los que tienes (Pepins eligió «solo de los que tienes»; el liso se tiene siempre),
  // prestado a la biblioteca para que suene y salpique como él. null fuera de pruebas
  function pop(azar = Math.random) {
    if (!activo() || !PP_POPS_JUEGO.activo()) return null;
    const E = PP_POPS_JUEGO.estado(), id = R.pop(PP_POPS.filter(p => E.tiene[p.id]).map(p => p.id), azar);
    PP_POPS_JUEGO.presta(id);
    return id;
  }

  return Object.freeze({ CUANTAS, todas, abre, flota, pop });
})();
