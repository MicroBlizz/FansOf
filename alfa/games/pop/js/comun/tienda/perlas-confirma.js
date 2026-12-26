'use strict';
// Fans of Pop · la ventana que pregunta antes de gastar perlas (tarea 438, opción B de Pepins: mínima, sin saldo). Ninguna compra con
// perlas se cobra de un toque: todas pasan por aquí. Si no llegan las perlas no se pregunta: va directo a «Te faltan N perlas»
// (ppFaltanPerlas, js/comun/tienda/tienda-venta.js), que es lo que hace `siSi` al no poder cobrar.
// ppConfirmaPerlas(precio, que, siSi, vuelta): `que` es lo que compras (HTML ya escapado, o un nodo como un canvas); `siSi` cobra y entrega;
// `vuelta` reabre la ventana de la que vienes (sin ella, solo cierra).
function ppConfirmaPerlas(precio, que, siSi, vuelta = null) {
  if ((SAVE.perlas || 0) < precio) { siSi(); return; }
  const t = ppAbre(`<h2>${tr('¿Gastar perlas?')}</h2><p class="pp-premio"></p>`);
  t.querySelector('.pp-premio').append(typeof que === 'string' ? Object.assign(document.createElement('span'), { innerHTML: que }) : que);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  const si = ppBoton('', 'pp-btn2 pp-pago', () => { ppCierra(); siSi(); });
  si.innerHTML = `${tr('SÍ')} · ${ppPerlasPrecioHtml(precio, 28)}`;
  col.appendChild(si);
  col.appendChild(ppBoton(tr('NO'), 'pp-btn2 pp-volver', () => { if (vuelta) vuelta(); else ppCierra(); }));
}
// una ayuda con el botón de comprar a la vista: si ya tienes, se usa sin preguntar; si no, se pregunta antes de pagar con perlas
function ppConfirmaAyuda(k, que, siSi, vuelta = null) {
  if (ppTengo(k) > 0 || ppPrestada(k)) siSi(); else ppConfirmaPerlas(PP_CFG.ayudas[k].perlas, que, siSi, vuelta);
}
