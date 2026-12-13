// Fans of Pop · LOS MÍSTICOS EN LA PARTIDA GUARDADA (aplicación; tarea 835 del tablero): une las reglas de js/comun/misticos/misticos-reglas.js con SAVE.misticos
// ({ carga: { <id>: victorias desde el último uso } }). La carga vive en SAVE (no se pierde al empezar de nuevo el camino, como la colección). Una victoria en CUALQUIER nivel del
// camino (ppViasAlGanar, js/comun/coleccion/companeros-vias.js) suma 1 a cada místico que tienes y no está lleno, estén o no en el equipo. Los botones y las explosiones, en misticos-juego.js.
// · estado() · tengo() · gana(ids) · alGanar() · gasta(id)
'use strict';
const PP_MIS = (() => {
  const R = PP_MIS_R;
  const estado = () => R.normaliza(SAVE.misticos);
  function guarda(e) { SAVE.misticos = e; ppGuarda(); }
  // los místicos que tienes (los de la colección; ninguno fuera de pruebas)
  const tengo = () => (PP_COMP.MIS || []).filter(id => ppCole().tiene[id]);
  // recién ganados (al cobrar una página): empiezan llenos
  function gana(ids) {
    if (ids.length) guarda(ids.reduce((e, id) => R.gana(e, id), estado()));
  }
  // una victoria: +1 a los que no están llenos (solo se guarda si cambia algo)
  function alGanar() {
    const e = estado(), n = R.victoria(e, tengo());
    if (n !== e) guarda(n);
  }
  // gastarlo: la carga a 0 y guardado. Devuelve el resultado de la regla
  function gasta(id) {
    const r = R.gasta(estado(), id);
    if (r.ok) guarda(r.estado);
    return r;
  }
  return Object.freeze({ estado, tengo, gana, alGanar, gasta });
})();
