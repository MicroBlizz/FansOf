// Fans Of · /gestion · TABLERO · adaptador · VISTAESTADO: el selector «Mover a» del detalle de una tarea pintado con el color de su columna (el mismo
// `tono` de la cabecera, TABLERO.COLUMNAS), y cada opción de la lista con el de la suya, para saber de un vistazo en qué columna está. Pepins, 04-12-2026.
// HTML puro (recibe `esc`); se prueba en Node. Va en archivo aparte para no hacer crecer vista.js ni vista-detalle.js.
'use strict';
TABLERO.vistaEstado = (() => {
  const TEXTO = '#10202b';   // la letra oscura de las cabeceras de columna
  const opcion = (c, actual, esc) => `<option value="${esc(c.id)}"${c.id === actual ? ' selected' : ''} style="background:${c.tono};color:${TEXTO}">${esc(c.titulo)}</option>`;
  // Un estado que no es columna (historial viejo) sale sin color, como antes
  const tono = id => (TABLERO.columna(id) || { tono: '' }).tono;
  const selector = (t, esc) => `<select class="tb-estado" data-mover="${esc(t.id)}" aria-label="Mover a"${tono(t.estado) ? ` style="--tono:${tono(t.estado)}"` : ''}>`
    + `${TABLERO.COLUMNAS.map(c => opcion(c, t.estado, esc)).join('')}</select>`;
  const ESTILO = '.tb-estado[style]{background:var(--tono);color:' + TEXTO + ';border:2px solid var(--tono);font-weight:700;width:auto;flex:1 1 200px;min-height:44px;border-radius:10px}';
  return { selector, tono, ESTILO };
})();
