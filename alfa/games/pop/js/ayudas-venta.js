// Fans of Pop · QUÉ AYUDAS SE VENDEN (dominio puro; tarea 460, Pepins 29-11-2026): en la pestaña Ayudas de la tienda, las que son solo de la raid
// (PP_CFG.ayudas[k].raid, hoy la superbomba) salen únicamente cuando el jugador tiene la raid disponible. Sin DOM, SAVE ni reloj: lo pinta
// js/tienda-venta.js y la condición de «raid disponible» es la del botón del camino (PP_RAID_CAMINO.disponible, js/raid/adaptadores/camino.js).
'use strict';
const PP_AYUDAS_VENTA = Object.freeze((() => {
  // ¿sale esta ayuda `A` en la tienda? Las de la raid, solo con la raid disponible; las demás, siempre (sus otros filtros son de la tienda)
  const seVende = (A, raidDisponible) => !A.raid || !!raidDisponible;
  return { seVende };
})());
if (typeof module !== 'undefined') module.exports = PP_AYUDAS_VENTA;
