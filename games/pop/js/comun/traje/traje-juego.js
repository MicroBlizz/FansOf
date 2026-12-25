// Fans of Pop · LOS TRAJES en el juego (aplicación; tarea 965, ADR 462): une las reglas de js/comun/traje/traje-reglas.js con la
// partida guardada (SAVE.traje) y los mundos superados. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_TRAJE = (() => {
  const R = PP_TRAJE_R;
  // superado: tiene récord su último nivel (se queda aunque «empieces de nuevo») o lo has pasado en el camino de ahora
  function superado(m) {
    if (m >= PP_MUNDOS.length) return false;
    const n = PP_MUNDOS[m].niveles;
    if ((SAVE.mejor || {})[ppInicioMundo(m) + n - 1] !== undefined) return true;
    const camino = ppAvanceFuente();   // en la portada puede no haber ningún camino cargado
    return !!camino && PP_AVANCE.vaPor(ppAvanceEstado(camino), m, 0) >= n;
  }
  const ganados = () => (ppEsPruebas() ? R.ganados(superado) : []);
  const estado = () => R.lee(SAVE.traje);
  const de = id => R.de(estado(), id, ganados());
  function pon(id, gorro) {
    const r = R.pon(estado(), id, gorro, { tiene: !!ppCole().tiene[id], lista: ganados() });
    if (r.ok) { SAVE.traje = r.estado; ppGuarda(); }
    return r;
  }
  return Object.freeze({ superado, ganados, de, pon });
})();
