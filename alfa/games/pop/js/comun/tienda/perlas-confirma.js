'use strict';
// Fans of Pop · la ventana que pregunta antes de gastar perlas (tarea 438, opción B de Pepins: mínima, sin saldo). Ninguna compra con
// perlas se cobra de un toque: todas pasan por aquí. Si no llegan las perlas no se pregunta: va directo a «Te faltan N perlas»
// (ppFaltanPerlas, js/comun/tienda/tienda-venta.js), que es lo que hace `siSi` al no poder cobrar.
// ppConfirmaPerlas(precio, que, siSi, vuelta): `que` es lo que compras (HTML ya escapado, o un nodo como un canvas); `siSi` cobra y entrega;
// `vuelta` reabre la ventana de la que vienes (sin ella, solo cierra). `op`: { titulo, explica } para lo que hay que explicar antes de comprarlo (las ayudas de
// la tienda, tarea 1005): `titulo` es lo que compras y `explica`, su HTML en vez de `que`; sale aunque falten perlas, para que siempre se sepa qué es.
function ppConfirmaPerlas(precio, que, siSi, vuelta = null, op = {}) {
  const faltan = precio - (SAVE.perlas || 0);
  if (!op.explica && faltan > 0) { siSi(); return; }
  const pregunta = tr('¿Gastar perlas?');
  const t = ppAbre(op.explica ? `<h2>${op.titulo}</h2>${op.explica}${faltan > 0 ? '' : `<p class="pp-sub">${pregunta}</p>`}` : `<h2>${pregunta}</h2><p class="pp-premio"></p>`);
  if (!op.explica) t.querySelector('.pp-premio').append(typeof que === 'string' ? Object.assign(document.createElement('span'), { innerHTML: que }) : que);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  const si = ppBoton('', 'pp-btn2 pp-pago', () => { ppCierra(); siSi(); });
  si.innerHTML = faltan > 0 ? tr('Te faltan {n} perlas', { n: faltan }) : `${tr('SÍ')} · ${ppPerlasPrecioHtml(precio, 28)}`;   // sin perlas, el botón lleva a conseguirlas
  col.appendChild(si);
  col.appendChild(ppBoton(tr(faltan > 0 ? 'Ahora no' : 'NO'), 'pp-btn2 pp-volver', () => { if (vuelta) vuelta(); else ppCierra(); }));
}
// una ayuda con el botón de comprar a la vista: si ya tienes, se usa sin preguntar; si no, se pregunta antes de pagar con perlas
// `op`: { titulo, texto }, si ahí la ayuda hace algo más de lo suyo (deshacer tras perder el duelo)
function ppConfirmaAyuda(k, que, siSi, vuelta = null, op = {}) {
  if (ppTengo(k) > 0 || ppPrestada(k)) siSi(); else ppConfirmaPerlas(PP_CFG.ayudas[k].perlas, que, siSi, vuelta, { titulo: tr(op.titulo || PP_CFG.ayudas[k].nombre), explica: ppAyudaExplicaHtml(k, { yaSeUsa: true, texto: op.texto }) });
}
