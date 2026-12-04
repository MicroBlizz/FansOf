// Fans of Pop · QUÉ AYUDAS SE VENDEN (dominio puro; tarea 460, Pepins 29-11-2026): en la pestaña Ayudas de la tienda, las que son solo de la raid
// (PP_CFG.ayudas[k].raid, hoy la superbomba) salen únicamente cuando el jugador tiene la raid disponible. Y qué lotes de cada una (tarea 461,
// ADR 250): los de PP_CFG.ayudasLotes (x3 y x10) que no pasen de su `loteMax` (si una lo trae; hoy ninguna: la superbomba también va en x10, Pepins 29-11-2026). Sin DOM, SAVE ni reloj:
// lo pintan js/comun/tienda/tienda-venta.js y js/comun/tienda/ayuda-compra.js, y la condición de «raid disponible» es la del botón del camino (PP_RAID_CAMINO.disponible,
// js/modos/raid/adaptadores/camino.js).
'use strict';
const PP_AYUDAS_VENTA = Object.freeze((() => {
  // ¿sale esta ayuda `A` en la tienda? Las de la raid, solo con la raid disponible; las demás, siempre (sus otros filtros son de la tienda)
  const seVende = (A, raidDisponible) => !A.raid || !!raidDisponible;
  // los lotes `lotes` ({ n, factor }) que se venden de la ayuda `A`, de menor a mayor: los que no pasan de su `loteMax`
  const lotesDe = (A, lotes) => (lotes || []).filter(L => L.n <= (A.loteMax || Infinity)).sort((a, b) => a.n - b.n);
  return { seVende, lotesDe };
})());
if (typeof module !== 'undefined') module.exports = PP_AYUDAS_VENTA;
