// Fans of Pop · la ventanita de comprar una ayuda en plena partida (tarea 437, boceto de Pepins): se abre al tocar una ayuda a 0
// (PP_AYUDA_BOTON, js/comun/tienda/ayuda-boton.js) y para la partida. Trae la ayuda, para qué sirve, tus perlas y un botón por cantidad (1, x3 y x10, tarea 461), con su
// precio en perlas y euros (ppPerlasPrecioHtml: un menor ve solo perlas, tarea 254). Si faltan perlas, «Te faltan N perlas» de
// siempre (ppFaltanPerlas, js/comun/tienda/tienda-venta.js) y, al comprarlas, se hace la compra. Al comprar o con «Ahora no», vuelta a la partida.
// La RAID la usa también al quedarte sin un objeto (tarea 532, Pepins 03-12-2026) con `op`: { titulo (en vez del nombre), arriba (botones que van
// antes de los de comprar: el del anuncio), alComprar(n) (en vez de repintar la barra de ayudas del nivel), pausa: false (la raid no se para) }.
// Sin perlas (tarea 648, ADR 318): VER ANUNCIO: +1 GRATIS (si hay anuncios y la raid no trae ya el suyo en `arriba`) y 1 con monedas, con los
// topes del día de PP_AYUDAS_DIA (js/comun/tienda/ayudas-dia-reglas.js), guardados en SAVE.ayudasDia. Lo de perlas va en tarjetas en fila.
'use strict';
// el montoncito de cada botón (js/comun/dibujo/monton.js): 1 dibujo, 3 juntos en x3 y 5 apilados en x10
const ppMontonAyuda = (k, n) => ppMonton(ppIcono(PP_CFG.ayudas[k].icono || 'i-' + k, 34, '#ffd1ec'), n, 34);
function ppVentanaComprarAyuda(k, op = {}) {
  const A = PP_CFG.ayudas[k], lotes = PP_PRECIOS.lotes(A.perlas, PP_AYUDAS_VENTA.lotesDe(A, PP_CFG.ayudasLotes));   // x3 y x10 (tarea 461)
  const alComprar = op.alComprar || (() => ppBarraAyudas());
  if (op.pausa !== false) PP_PANT.pausa = true;   // la partida espera; ppCierra la suelta
  const da = n => { ppDaAyuda(k, n); play('ppPremio'); ppCierra(); alComprar(n); };
  const sin = ppAyudaSinPerlas(k, !(op.arriba || []).length, da);
  const t = ppAbre(`<h2>${op.titulo || tr(A.nombre)}</h2>${ppIcono(A.icono || 'i-' + k, 90, '#ffd1ec')}<p class="pp-sub">${tr(A.texto)}</p>`
    + `<p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 24)}${sin.monedas ? ' ' + ppMonedasHtml(SAVE.monedas || 0, 24) : ''}</p>`);
  t.classList.add('pp-compra-ayuda');
  const compraYa = (n, precio) => {
    if (!ppPerlas(-precio, 'ayuda')) { ppFaltanPerlas(precio, () => compraYa(n, precio), () => ppVentanaComprarAyuda(k, op)); return; }
    da(n);
  };
  const compra = (n, precio) => ppConfirmaPerlas(precio, ppMontonAyuda(k, n), () => compraYa(n, precio), () => ppVentanaComprarAyuda(k, op));   // tarea 438
  const uno = ppBoton('', 'pp-btn2 pp-azul', () => compra(1, A.perlas));
  uno.innerHTML = `${ppMontonAyuda(k, 1)}<span class="pp-compra-n">1</span>${ppPerlasPrecioHtml(A.perlas, 22)}`;   // apilado: cuántas, el precio y sus euros debajo
  const fila = document.createElement('div'); fila.className = 'pp-compra-ayuda-op'; fila.append(uno);
  for (const L of lotes) {
    const b = ppBoton('', 'pp-btn2 pp-pago' + (L === lotes[lotes.length - 1] ? ' pp-compra-gordo' : ''), () => compra(L.n, L.precio));   // el lote más grande destaca (tarea 648)
    b.innerHTML = `${ppMontonAyuda(k, L.n)}<span class="pp-compra-n">x${L.n}</span>${ppPerlasPrecioHtml(L.precio, 22)}<small>${tr('Ahorras {n} perlas', { n: L.ahorro })}</small>`;
    fila.append(b);
  }
  t.append(...(op.arriba || []), ...sin.botones, fila, ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', ppCierra));
}
// los botones sin perlas de la ayuda `k` que quedan hoy: { botones, monedas (si va el de monedas) }. El anuncio, solo si `conAnuncio`. `da(n)` entrega y cierra.
function ppAyudaSinPerlas(k, conAnuncio, da) {
  const cfg = PP_CFG.ayudasDia, R = PP_AYUDAS_DIA, hoy = () => R.de(SAVE.ayudasDia, ppHoy());
  const apunta = e => { SAVE.ayudasDia = e; ppGuarda(); };
  const dos = (arriba, abajo) => `<span class="pp-compra-dos"><span>${arriba}</span><small>${abajo}</small></span>`;
  const quedan = n => (n === 1 ? tr('Te queda 1 hoy') : tr('Te quedan {n} hoy', { n }));
  const out = [], e = hoy();
  let monedas = false;
  if (conAnuncio && ppHayAnuncios() && R.quedanAnuncios(e, cfg) > 0) {
    const b = ppBoton('', 'pp-btn2 pp-verde pp-compra-anuncio', () => {
      if (b.disabled) return;
      b.disabled = true;   // un doble toque no abre dos anuncios
      ppVerAnuncio('pop-ayuda', () => { apunta(R.conAnuncio(hoy())); da(1); }, () => { b.disabled = false; });
    });
    b.innerHTML = dos(ppTextoAnuncio('VER ANUNCIO: +1 GRATIS', 'GRATIS: +1'), quedan(R.quedanAnuncios(e, cfg)));
    out.push(b);
  }
  const precio = R.precio(PP_CFG.ayudas[k], cfg);
  if (precio && R.quedanMonedas(e, k, cfg) > 0) {
    const falta = precio - (SAVE.monedas || 0);
    const b = ppBoton('', 'pp-btn2 pp-verde pp-compra-monedas', () => {
      if (R.quedanMonedas(hoy(), k, cfg) <= 0 || !ppCobra(precio)) return;
      apunta(R.conMonedas(hoy(), k)); da(1);
    });
    b.innerHTML = dos(`${tr('1 con monedas:')} ${ppMonedasHtml(precio, 24)}`, falta > 0 ? tr('Te faltan {n} monedas', { n: falta }) : quedan(R.quedanMonedas(e, k, cfg)));
    if (falta > 0) b.disabled = true;
    out.push(b); monedas = true;
  }
  return { botones: out, monedas };
}
