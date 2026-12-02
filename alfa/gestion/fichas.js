// Fans Of · /gestion: FICHAS con número (como las del Tablero): lo pendiente de un vistazo, y tocar una filtra. Solo pinta y avisa; no sabe de datos.
// GESTION_FICHAS.html([{ valor, n, texto }], actual, esc) → el HTML de las fichas, la de `actual` marcada.
// GESTION_FICHAS.enlaza(contenedor, alElegir) → al tocar una ficha llama a alElegir(valor). Estilos: .fichas y .ficha en gestion.css.
'use strict';
const GESTION_FICHAS = (() => {
  const html = (items, actual, esc) => '<div class="fichas" role="group">' + items.map(f =>
    `<button type="button" class="ficha${f.valor === actual ? ' activa' : ''}" data-ficha="${esc(f.valor)}" aria-pressed="${f.valor === actual}"><b>${f.n}</b><small>${esc(f.texto)}</small></button>`).join('') + '</div>';
  const enlaza = (contenedor, alElegir) => {
    contenedor.addEventListener('click', ev => { const b = ev.target.closest('button[data-ficha]'); if (b) alElegir(b.dataset.ficha); });
  };
  return { html, enlaza };
})();
if (typeof module !== 'undefined') module.exports = GESTION_FICHAS;
