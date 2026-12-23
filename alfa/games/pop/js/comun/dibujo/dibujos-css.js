// Fans of Pop · los dibujos que pide el CSS: la lista de los que css/*.css usa con `var(--pp-img-<clave>, url(../img-liso/<clave>.png))` y su
// puesta en :root con la MISMA dirección (con su huella, ppDibujoRuta) que usa el JS, para que cada dibujo tenga una sola URL y no se baje dos
// veces. El url() de respaldo del CSS solo sirve si esto no llegó a correr. Lo vigila tests/pop/comun/dibujo/dibujo-ruta.test.mjs.
'use strict';
// clave del dibujo → su extensión (todos viven en img-liso/)
const PP_DIBUJOS_CSS = Object.freeze({
  'ag-tapa': '.png', 'bi-duelo': '.png', 'ca-fondo': '.png', 'candado': '.svg', 'ev-barra-marco': '.png',
  'ev-barra-relleno': '.png', 'ev-borde': '.png', 'ev-fondo': '.png', 'ev-fondo-flocado': '.png', 'ev-nodo-jefe': '.png',
  'ev-nodo-oro': '.png', 'ev-nodo-rojo': '.png', 'ev-nodo-rosa': '.png', 'ev-nodo-verde': '.png', 'ev-plato': '.png',
  'f-nube': '.png', 'fe-fondo': '.png', 'i-estrella': '.png', 'i-mano': '.png', 'i-pase': '.png', 'i-vida': '.png',
});
// pone `--pp-img-<clave>` en `raiz` con la ruta completa (en una variable CSS un url() relativo se lee desde css/, no desde la página)
function ppDibujosCssPon(raiz = document.documentElement, base = document.baseURI) {
  for (const k of Object.keys(PP_DIBUJOS_CSS)) raiz.style.setProperty('--pp-img-' + k, `url("${new URL(ppDibujoRuta(k, PP_DIBUJOS_CSS[k]), base).href}")`);
}
