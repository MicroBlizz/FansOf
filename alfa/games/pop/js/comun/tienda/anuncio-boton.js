// Fans of Pop · EL BOTÓN DE ANUNCIO EXTRA (tarea 368 del tablero, Pepins 12-12-2026): el botón verde hoja de «VER ANUNCIO: …» que va DEBAJO del
// de monedas en las ventanas de pago. Nunca lo sustituye. Se apaga al primer toque (un doble toque no abre dos anuncios, ADR 167) y, si el anuncio
// no se ve entero, vuelve a encenderse. Con el derecho «Sin anuncios» el premio llega al momento (ppVerAnuncio, js/comun/tienda/tienda.js).
// · ppBotonAnuncio(texto, sitio, premio, { sub, n, siNo }): el botón; `sub` es una línea pequeña debajo (lo que queda hoy); `n`, cuántos anuncios seguidos (1).
// · ppAnuncioDia(sitio): cuántas veces queda hoy el anuncio de `sitio` y qué hace falta para apuntar una (`apunta()`).
// · ppVerAnuncios(n, sitio, premio, siNo): n anuncios seguidos; el premio, solo si se ven todos.
// Lee de Pop: SAVE, ppGuarda, ppHoy, ppBoton, ppVerAnuncio, PP_CFG, PP_ANUNCIO_DIA.
'use strict';
function ppBotonAnuncio(texto, sitio, premio, op = {}) {
  const b = ppBoton('', 'pp-btn2 pp-anuncio', () => {
    if (b.disabled) return;
    b.disabled = true;
    ppVerAnuncios(op.n || 1, sitio, premio, () => { b.disabled = false; if (op.siNo) op.siNo(); });
  });
  b.innerHTML = op.sub ? `<span class="pp-compra-dos"><span>${texto}</span><small>${op.sub}</small></span>` : texto;
  return b;
}
function ppAnuncioDia(sitio) {
  const tope = PP_CFG.anuncioExtra[sitio].dia, hoy = () => PP_ANUNCIO_DIA.de(SAVE.anuncioExtra, ppHoy());
  return {
    quedan: () => PP_ANUNCIO_DIA.quedan(hoy(), sitio, tope),
    // «Te queda 1 hoy» / «Te quedan 2 hoy», la línea pequeña del botón
    texto: () => { const n = PP_ANUNCIO_DIA.quedan(hoy(), sitio, tope); return n === 1 ? tr('Te queda 1 hoy') : tr('Te quedan {n} hoy', { n }); },
    apunta: () => { SAVE.anuncioExtra = PP_ANUNCIO_DIA.usa(hoy(), sitio); ppGuarda(); },
  };
}
// n anuncios uno tras otro: si uno falla o se cierra, se para y no hay premio
function ppVerAnuncios(n, sitio, premio, siNo) {
  if (n <= 1) { ppVerAnuncio(sitio, premio, siNo); return; }
  ppVerAnuncio(sitio, () => ppVerAnuncios(n - 1, sitio, premio, siNo), siNo);
}
