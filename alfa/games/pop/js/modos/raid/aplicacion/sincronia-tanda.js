// Fans of Pop · RAID, cómo viaja una TANDA de la sincronía (aplicación, tarea 626: sale de sincronia.js para que no crezca). Piezas puras: la tanda en la forma
// de la red (aRed), cuántos objetos lleva (objetosDe) y qué objetos sueltos caben en una tanda (tomaSueltos). Sin reloj, azar, SAVE ni DOM.
// Una tanda = { acciones: [{ k, x, y, ... }], sueltos: { toques3, martillo, superbomba } }. Depende de PP_RAID_OBJETOS (se carga antes).
'use strict';
const PP_RAID_SINCRONIA_TANDA = (() => {
  const O = PP_RAID_OBJETOS;
  const repite = (o, n) => Array.from({ length: n }, () => o);

  // una tanda tal y como viaja: los toques [[x, y], ...] y los objetos (los del tablero y los sueltos)
  function aRed(t) {
    return {
      toques: t.acciones.filter(q => q.k === 'toque').map(q => [q.x, q.y]),
      objetos: [...t.acciones.filter(q => q.k !== 'toque').map(q => [q.k, q.x, q.y]), ...repite(['toques3'], t.sueltos.toques3), ...repite(['martillo'], t.sueltos.martillo), ...repite(['superbomba'], t.sueltos.superbomba)],
    };
  }
  // cuántos objetos de cada tipo lleva una tanda
  const objetosDe = t => O.suma(O.cuenta(t.acciones.map(q => q.k)), t.sueltos);
  // los objetos sueltos que caben en una tanda de `cupo` (el servidor no admite más objetos que la capacidad): { tomados, resto }
  function tomaSueltos(sueltos, cupo) {
    const toques3 = Math.min(sueltos.toques3, cupo), martillo = Math.min(sueltos.martillo, cupo - toques3);
    const superbomba = Math.min(sueltos.superbomba, cupo - toques3 - martillo);
    return {
      tomados: { ...O.cero(), toques3, martillo, superbomba },
      resto: { ...sueltos, toques3: sueltos.toques3 - toques3, martillo: sueltos.martillo - martillo, superbomba: sueltos.superbomba - superbomba },
    };
  }
  return Object.freeze({ aRed, objetosDe, tomaSueltos });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_TANDA;
