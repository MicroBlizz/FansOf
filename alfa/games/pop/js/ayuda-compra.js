// Fans of Pop · la ventanita de comprar una ayuda en plena partida (tarea 437, boceto de Pepins): se abre al tocar una ayuda a 0
// (PP_AYUDA_BOTON, js/ayuda-boton.js) y para la partida. Trae la ayuda, para qué sirve, tus perlas y un botón por cantidad (1, x3 y x10, tarea 461), con su
// precio en perlas y euros (ppPerlasPrecioHtml: un menor ve solo perlas, tarea 254). Si faltan perlas, «Te faltan N perlas» de
// siempre (ppFaltanPerlas, js/tienda-venta.js) y, al comprarlas, se hace la compra. Al comprar o con «Ahora no», vuelta a la partida.
// La RAID la usa también al quedarte sin un objeto (tarea 532, Pepins 03-12-2026) con `op`: { titulo (en vez del nombre), arriba (botones que van
// antes de los de comprar: el del anuncio), alComprar(n) (en vez de repintar la barra de ayudas del nivel), pausa: false (la raid no se para) }.
'use strict';
// el MONTONCITO de cada botón (tarea 532, Pepins 03-12-2026: «x10, ¿de qué?»): el dibujo de la ayuda, uno para 1, tres juntos para x3 y cinco
// apilados para x10 o más, para que se vea de un vistazo qué da cada uno y cuál da más (css/ayudas.css coloca cada dibujo)
function ppMontonAyuda(k, n) {
  const A = PP_CFG.ayudas[k], dibujos = n >= 10 ? 5 : n >= 3 ? 3 : 1;
  const uno = `<i>${ppIcono(A.icono || 'i-' + k, 34, '#ffd1ec')}</i>`;
  return `<span class="pp-compra-monton pp-monton-${dibujos}" aria-hidden="true">${uno.repeat(dibujos)}</span>`;
}
function ppVentanaComprarAyuda(k, op = {}) {
  const A = PP_CFG.ayudas[k], lotes = PP_PRECIOS.lotes(A.perlas, PP_AYUDAS_VENTA.lotesDe(A, PP_CFG.ayudasLotes));   // x3 y x10 (tarea 461)
  const alComprar = op.alComprar || (() => ppBarraAyudas());
  if (op.pausa !== false) PP_PANT.pausa = true;   // la partida espera; ppCierra la suelta
  const t = ppAbre(`<h2>${op.titulo || tr(A.nombre)}</h2>${ppIcono(A.icono || 'i-' + k, 90, '#ffd1ec')}<p class="pp-sub">${tr(A.texto)}</p>`
    + `<p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 24)}</p>`);
  t.classList.add('pp-compra-ayuda');
  const compra = (n, precio) => {
    if (!ppPerlas(-precio, 'ayuda')) { ppFaltanPerlas(precio, () => compra(n, precio), () => ppVentanaComprarAyuda(k, op)); return; }
    ppDaAyuda(k, n); play('ppPremio'); ppCierra(); alComprar(n);
  };
  const uno = ppBoton('', 'pp-btn2 pp-azul', () => compra(1, A.perlas));
  uno.innerHTML = `${ppMontonAyuda(k, 1)}<span class="pp-compra-n">1</span>${ppPerlasPrecioHtml(A.perlas, 22)}`;   // apilado: cuántas, el precio y sus euros debajo
  const fila = document.createElement('div'); fila.className = 'pp-compra-ayuda-op'; fila.append(uno);
  for (const L of lotes) {
    const b = ppBoton('', 'pp-btn2 pp-pago', () => compra(L.n, L.precio));
    b.innerHTML = `${ppMontonAyuda(k, L.n)}<span class="pp-compra-n">x${L.n}</span>${ppPerlasPrecioHtml(L.precio, 22)}<small>${tr('Ahorras {n} perlas', { n: L.ahorro })}</small>`;
    fila.append(b);
  }
  t.append(...(op.arriba || []), fila, ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', ppCierra));
}
