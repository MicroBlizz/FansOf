// Fans of Pop · TIENDA QUE VENDE (tarea #187, Pepins 20-11-2026, de las mejoras de la probadora experta en cobrar): lo que hay
// dentro de cada pestaña de la tienda (ppTienda, js/comun/tienda/tienda.js; la de Perlas, en js/comun/tienda/tienda-perlas.js), el pack de «Sin toques» y
// «comprar solo lo que falta».
// Todo honesto (tarea #177): nada tachado ni «-80 %»; MEJOR VALOR es el pack más barato por perla (js/comun/tienda/precios.js) y RECOMENDADO,
// nuestra opinión (PP_CFG.packs[].recomendado); el «Vale X €» de cada pack sale de PP_PRECIOS.valorOferta, siempre a la baja.
'use strict';
/* ---------- las pestañas ---------- */
// `tarjeta(html, alPulsar, clase)` la pone ppTienda
function ppTiendaOfertas(tarjeta) {
  if (!ppVentaCerrada()) { ppTiendaTarjeta(tarjeta); ppTiendaApoyo(tarjeta); ppTiendaOfertasEuros(tarjeta); }   // un menor no ve nada con euros (tarea #254); arriba, las de apoyo (tarea 415, js/comun/tienda/apoyo-juego.js)
  ppTiendaInfinitas(tarjeta);
}
function ppTiendaOfertasEuros(tarjeta) {
  if (ppBienvenidaVisible()) tarjeta(`${ppValorEtiqueta(PP_CFG.ofertas.bienvenida)}${ppIcono('i-perlas', 60, '#ffd1ec')}<span>${tr('Pack de bienvenida')}</span><b>${PP_CFG.ofertas.bienvenida.precio}</b>`, () => ppVentanaBienvenidaPack(ppTiendaDeNuevo), 'pp-ancho');
  if (ppPackMundo2Visible()) tarjeta(`${ppValorEtiqueta(PP_CFG.ofertas.mundo2)}${ppIcono('i-regalo', 60, '#ffd1ec')}<span>${tr('Pack del mundo 2')}</span><b>${PP_CFG.ofertas.mundo2.precio}</b>`, () => ppVentanaPackMundo2(ppTiendaDeNuevo), 'pp-ancho');
  tarjeta(`${ppIcono('i-martillo', 60, '#ffd1ec')}<span>${tr('Pack para desatascarte')}</span><b>${PP_CFG.ofertas.atasco.precio}</b>`, () => ppVentanaAtasco(ppTiendaDeNuevo), 'pp-ancho');   // siempre, sin reloj (tarea #186)
  tarjeta(`${ppIcono('i-pase', 56, '#ffd64a')}<span>${tr('Pase de Pop')}</span><b>${ppPaseAlDia().premium ? tr('¡Tuyo!') : PP_CFG.pase.precio}</b>`, () => ppVentanaPase(false, ppTiendaDeNuevo));
  tarjeta(`${ppIcono('i-hucha', 56, '#ffd1ec')}<span>${tr('Hucha')}: ${SAVE.hucha || 0}</span><b>${PP_CFG.hucha.precio}</b>`, () => ppVentanaHucha(ppTiendaDeNuevo));
}
function ppTiendaInfinitas(tarjeta) {
  for (const o of PP_CFG.infinitas) {
    const compraYa = () => {   // si faltan perlas, al comprar el pack se vuelve aquí y se compra (comprar solo lo que falta)
      if (!ppPerlas(-o.perlas, 'infinitas')) { ppFaltanPerlas(o.perlas, compraYa, () => ppTienda()); return; }
      ppDaInfinitas(o.min); play('ppPremio'); ppTienda(); ppPintaLateral();
    };
    const compra = () => ppConfirmaPerlas(o.perlas, ppIcono('i-infinito', 70, '#ff4a6a'), compraYa, () => ppTienda());   // tarea 438
    tarjeta(`${ppIcono('i-infinito', 50, '#ff4a6a')}<span>${o.min >= 60 ? tr('{n} h', { n: o.min / 60 }) : tr('{n} min', { n: o.min })}</span>${ppPerlasPrecioHtml(o.perlas, 26)}`, compra);
  }
}
// la etiqueta de la esquina de una tarjeta de ayuda: «Solo raid» en las de la raid (tarea 460, cálida para que llame la atención) o, si no, `otra` (el «-20 %» del x3 o el «-35 %» del x10)
const ppEtiquetaAyuda = (A, otra = '') => (A.raid ? `<i class="pp-solo-raid">${tr('Solo raid')}</i>` : otra ? `<i>${otra}</i>` : '');
// el tope semanal de una ayuda en la raid (superbomba 5, tarea 470; +3 toques 20, bomba y martillo 15, tarea 495), tras su texto; nada si no es de la raid
const ppMaximoRaid = k => { const o = PP_CFG.raid.objetos, n = (o.topes || {})[k] ?? (['toques3', 'bomba', 'martillo'].includes(k) ? o.tope : undefined); return n ? ' ' + tr('Máximo {n} por semana en la raid.', { n }) : ''; };
// en filas de 3, cada ayuda en la suya: suelta, x3 y x10 (Pepins, 29-11-2026, tarea 461); la primera de cada ayuda empieza fila (css/tienda-venta.css)
// el «?» de la tarjeta suelta: la ficha de lo que hace, sin comprar (tarea 1005, js/comun/tienda/ayuda-ficha.js). Va dentro del botón de comprar, así que su toque no sube
function ppBotonFicha(tarjeta, k) {
  const q = document.createElement('span'), abre = e => { e.stopPropagation(); e.preventDefault(); play('select'); PP_TIENDA_BAJADA = ppTiendaBajadaAhora(); ppVentanaFichaAyuda(k, () => ppTienda()); };
  q.className = 'pp-que-hace'; q.textContent = '?'; q.tabIndex = 0; q.setAttribute('role', 'button'); q.setAttribute('aria-label', tr('Qué hace'));
  q.onclick = abre; q.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') abre(e); };
  tarjeta.appendChild(q);
}
function ppTiendaAyudas(tarjeta, caja) {
  if (caja) caja.classList.add('pp-packs-ayudas');
  for (const k in PP_CFG.ayudas) {
    if (!PP_AYUDAS_VENTA.seVende(PP_CFG.ayudas[k], !!PP_MODOS.pide('raid', 'disponible'))) continue;   // la superbomba, solo con la raid abierta (tarea 460)
    const A = PP_CFG.ayudas[k], lotes = PP_PRECIOS.lotes(A.perlas, PP_AYUDAS_VENTA.lotesDe(A, PP_CFG.ayudasLotes));   // x3 y x10 (tarea 461)
    const compraYa = (n, precio) => {
      if (!ppPerlas(-precio, 'ayuda')) { ppFaltanPerlas(precio, () => compraYa(n, precio), () => ppTienda()); return; }
      ppDaAyuda(k, n); play('ppPremio'); ppTienda(); ppBarraAyudas();
    };
    const compra = (n, precio) => ppConfirmaPerlas(precio, '', () => compraYa(n, precio), () => ppTienda(), { titulo: tr(A.nombre) + (n > 1 ? ` x${n}` : ''), explica: ppAyudaExplicaHtml(k) });   // tarea 438; antes de pagar, qué hace y cómo se usa (tarea 1005)
    tarjeta(`${ppEtiquetaAyuda(A)}${ppIconoAyuda(k, 50)}<span>${tr(A.nombre)} · ${tr('tienes {n}', { n: ppTengo(k) })}</span><small>${tr(A.texto)}${ppMaximoRaid(k)}</small>${ppPerlasPrecioHtml(A.perlas, 24)}`, () => compra(1, A.perlas), 'pp-ayuda-fila');
    if (caja) ppBotonFicha(caja.lastElementChild, k);
    for (const L of lotes) tarjeta(`${ppEtiquetaAyuda(A, `-${L.descuento} %`)}${ppMonton(ppIconoAyuda(k, 34), L.n, 34)}<span>${tr(A.nombre)} x${L.n}</span><small>${tr('Ahorras {n} perlas', { n: L.ahorro })}</small>${ppPerlasPrecioHtml(L.precio, 24)}`, () => compra(L.n, L.precio));
  }
}
// la bandeja Fundador sin tenerla: con candado y «Del Pack Fundador» (abre su ventana) mientras el pack sale; si no sale (flag cerrado, menor, ya pasó la fecha), no sale
function ppTarjetaBandejaFundador(tarjeta, B) {
  if (!ppFundadorVisible()) return;
  tarjeta(`${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><small>${tr('Del Pack Fundador')}</small><span class="pp-candado"><i></i></span>`, () => ppVentanaFundador(ppTiendaDeNuevo), 'pp-bloqueada');
}
function ppTarjetaBandeja(tarjeta, B) {
  const tiene = ppTieneBandeja(B.id), puesta = ppBandejaActual().id === B.id;
  if (B.temporada && !tiene) return;   // las de temporada del pase solo salen si ya la tienes (tarea #165)
  if (ppEsBandejaLujo(B) && !tiene && ppVentaCerrada()) return;   // se paga con euros (tarea #254)
  if (ppEsBandejaLujo(B) && !tiene) { tarjeta(ppTarjetaBandejaLujoHtml(B), () => ppCompraBandejaLujo(B, () => ppTienda()), 'pp-pack-destaca'); return; }
  if (B.precio === null && !tiene) { tarjeta(`${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><small>${tr('Solo con el pase')}</small>`, () => ppVentanaPase(false, ppTiendaDeNuevo)); return; }
  tarjeta(`${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><b>${puesta ? tr('Puesta') : tiene ? tr('Ponerla') : ''}</b>${!tiene ? ppMonedasHtml(B.precio, 24) : ''}`, () => {
    if (!tiene) { if (!ppCobra(B.precio)) { ppFlota(tr('Te faltan monedas'), null, 'bajo', '#ff6ec7'); return; } SAVE.bandejas = Object.assign(SAVE.bandejas || {}, { [B.id]: true }); play('ppPremio'); }
    SAVE.bandeja = B.id; ppGuarda(); ppTienda();
  }, puesta ? 'pp-puesta' : '');
}
// la bandeja Fundador sin tenerla tiene su propia tarjeta (tarea 415); el resto, la de siempre
function ppTiendaBandejas(tarjeta) {
  for (const B of PP_BANDEJAS) { if (B.soloFundador && !ppTieneBandeja(B.id)) ppTarjetaBandejaFundador(tarjeta, B); else ppTarjetaBandeja(tarjeta, B); }
}
const PP_TIENDA_PESTANAS = { ofertas: ppTiendaOfertas, perlas: ppTiendaPerlas, ayudas: ppTiendaAyudas, bandejas: ppTiendaBandejas, pops: (tarjeta, caja) => PP_POPS_VISTA.tienda(tarjeta, caja) };   // pops: la biblioteca (js/comun/pops/pops-vista.js, tarea 708)
/* ---------- comprar solo lo que falta ---------- */
// no llegan las perlas para algo concreto: el pack más pequeño que llega y, al comprarlo, se hace lo que pediste (`reintenta`).
// `vuelta`: lo que se abre al decir «Ahora no» (null: solo se cierra). Sin pack que llegue, a la pestaña Perlas.
function ppFaltanPerlas(precio, reintenta, vuelta = null) {
  const faltan = precio - (SAVE.perlas || 0), p = PP_PRECIOS.packQueLlega(faltan, PP_CFG.packs);
  if (ppVentaCerrada()) { ppFaltanPerlasSinPack(faltan, vuelta); return; }   // menor: sin packs (tarea #254)
  if (!p) { ppTienda(vuelta, 'perlas'); return; }
  const t = ppAbre(`<h2>${tr('Te faltan {n} perlas', { n: faltan })}</h2><p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 26)}</p><p class="pp-sub">${tr('Con este pack te llega y se hace al momento:')}</p>`);
  const b = ppBoton('', 'pp-btn pp-pago', () => ppCompraPack(p, () => { if ((SAVE.perlas || 0) >= precio) reintenta(); else ppFaltanPerlas(precio, reintenta, vuelta); }));
  b.innerHTML = `${ppPerlasHtml(p.perlas, 28)} · ${p.precio}`;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('VER TODOS LOS PACKS'), 'pp-btn2 pp-sec', () => ppTienda(vuelta, 'perlas')));
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', () => { ppCierra(); if (vuelta) vuelta(); }));
}
/* ---------- el pack de «Sin toques» ---------- */
// una vez por intento, debajo de +5 toques: el Martillo y la Bomba van a la barra y los 3 toques se suman ya (`sigue`)
function ppBotonPackSinToques(t, T, sigue) {
  const o = PP_CFG.ofertas.sinToques;
  if (!o || T.packSinToques || ppVentaCerrada()) return;
  const v = PP_PRECIOS.valorOferta(o, PP_CFG), resto = Object.assign({}, o.ayudas); delete resto.toques3;
  const b = ppBoton('', 'pp-btn2 pp-pago pp-pack-sin', () => ppCompraEuros(tr('Pack sin atascos'), ppPremioCandyHtml({ ayudas: o.ayudas }, 30) + ppPackExplicaHtml(o.ayudas), o.id, () => {
    T.packSinToques = true; ppDaPremio({ ayudas: resto }); ppBarraAyudas(); sigue(3);   // la ayuda «+3 toques», gastada ya
  }, () => { T.packSinToques = true; ppBarraAyudas(); ppOfreceSeguir(T); }));
  b.innerHTML = `${tr('PACK SIN ATASCOS')}<br>${o.precio}<span class="pp-pack-sin-trae">${ppIcono('i-martillo', 24, '#ffd1ec')}${ppIcono('i-bomba', 24, '#bfe9ff')}${ppIcono('i-toques3', 24, '#ffd1ec')}${v === null ? '' : `<small>${tr('Vale {e}', { e: PP_PRECIOS.formato(v) })}</small>`}</span>`;
  t.appendChild(b);
}
// un menor no puede comprar perlas: se le dice cuántas le faltan y cómo ganarlas jugando
function ppFaltanPerlasSinPack(faltan, vuelta) {
  const t = ppAbre(`<h2>${tr('Te faltan {n} perlas', { n: faltan })}</h2><p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 26)}</p><p class="pp-sub">${tr('Las perlas también se ganan jugando: con el regalo diario y los premios del pase.')}</p>`);
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', () => { ppCierra(); if (vuelta) vuelta(); }));
}
