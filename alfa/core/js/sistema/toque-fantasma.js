// Fans Of · TOQUE FANTASMA: un clic solo cuenta si el dedo bajó en ese mismo sitio (tarea 537, ADR 286).
// En el móvil, el navegador manda el «clic» de un toque un instante DESPUÉS de levantar el dedo y lo entrega a lo que haya debajo en ese
// momento. Si el toque abre una ventana al soltar (un nivel del camino de Pop, un botón pintado en el lienzo), ese clic cae en el botón de la
// ventana nueva que quedó bajo el dedo (AHORA NO) y la cierra al instante. Aquí se descarta ese clic: el que cae en algo que no tiene nada que
// ver con donde bajó el dedo (ni es ello, ni está dentro, ni lo contiene). Con ratón no pasa nunca (el navegador ya manda el clic al antepasado
// común), y no se mira el teclado ni los .click() del código (detail 0 o isTrusted falso).
// Se instala solo en la página al cargarse (antes que los juegos) y escucha en captura, así que gana a cualquier onclick.
// esFantasma(abajo, clic) es la regla pura, para los tests (tests/core/toque-fantasma.test.mjs).
'use strict';
const TOQUE_FANTASMA = (() => {
  // el toque que bajó sobre una etiqueta (<label>) activa su casilla, aunque la casilla esté fuera de la etiqueta: eso no es un fantasma
  const deSuEtiqueta = (abajo, t) => {
    const l = typeof abajo.closest === 'function' ? abajo.closest('label') : null;
    return !!(l && l.control === t);
  };
  // abajo: el elemento donde bajó el dedo (o null) · clic: el evento click
  function esFantasma(abajo, clic) {
    if (!clic || !clic.isTrusted || !(clic.detail > 0)) return false;   // teclado o lanzado por código
    if (!abajo || !abajo.isConnected) return false;   // ya no está (se rehízo al tocarlo): no hay con qué comparar y el clic sigue como siempre
    const t = clic.target;
    if (!t || t === abajo || abajo.contains(t) || (typeof t.contains === 'function' && t.contains(abajo))) return false;
    return !deSuEtiqueta(abajo, t);
  }
  function instala(doc) {
    let abajo = null;
    doc.addEventListener('pointerdown', e => { if (e.isPrimary) abajo = e.target; }, true);
    doc.addEventListener('click', e => {
      const a = abajo; abajo = null;
      if (esFantasma(a, e)) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }
  if (typeof document !== 'undefined' && document.addEventListener) instala(document);
  return Object.freeze({ esFantasma, instala });
})();
if (typeof module !== 'undefined') module.exports = TOQUE_FANTASMA;
