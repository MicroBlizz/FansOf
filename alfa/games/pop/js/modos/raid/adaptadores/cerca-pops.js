// Fans of Pop · RAID, el DIBUJO DE CERCA de los pops salpicados de las reglas 3 (adaptador de pantalla, tarea 656, nodo n5; docs/pop/tarea-656/diseno.md):
// encima de la burbuja va el mismo icono que lleva esa burbuja en los niveles (los de Yoshi, i-burbujas, i-petalo, i-cohete e i-concha, con ppIconoEsp),
// y el molinillo es la equis del aspa de la región 2 (ppDibujaAspa, por código). Los códigos son los de PP_RAID_POPS (1 burbujeante, 2 pétalo,
// 3 molinillo, 4 cohete, 5 concha). Lo llama PP_RAID_CERCA_TIPOS.pinta cuando la variante lleva pop. Lee de Pop: PP_IMG, ppIconoEsp y ppDibujaAspa.
'use strict';
const PP_RAID_CERCA_POPS = (() => {
  // código del pop → [icono de Yoshi, color de repuesto si el icono aún no ha cargado]; el 3 (molinillo) va por código
  const ICONO = Object.freeze({ 1: ['i-burbujas', '#bfe9ff'], 2: ['i-petalo', '#ffc4e6'], 4: ['i-cohete', '#ff9ccf'], 5: ['i-concha', '#ffc9a8'] });
  const MOLINILLO = 3;
  // el icono del pop `pop` sobre la burbuja de centro (m, m) y radio r
  function encima(c, m, r, pop) {
    if (pop === MOLINILLO) { ppDibujaAspa(c, m, m, r); return; }
    const ic = ICONO[pop];
    if (ic) ppIconoEsp(c, ic[0], m, m, r * 2, ic[1]);
  }
  // ¿ya se puede guardar en la caché el dibujo de ese pop? (su icono de Yoshi ha cargado; si no, el de repuesto no se guarda y se vuelve a pintar)
  const listo = pop => pop === MOLINILLO || !ICONO[pop] || !!PP_IMG[ICONO[pop][0]];
  return Object.freeze({ encima, listo });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CERCA_POPS;
