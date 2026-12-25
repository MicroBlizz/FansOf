// Fans of Pop · CREA TU NIVEL, lo que se paga: los tableros XL de 10x10 (tarea 986: 30 perlas para siempre o un anuncio por un nivel) y
// los huecos para guardar niveles (tarea 988: 1 gratis, hasta 5, a 10 perlas). Recibir y jugar un reto es siempre gratis.
// Precios y lo guardado, en js/modos/crea/crea-reglas.js; las perlas se apuntan con el motivo 'crea'.
'use strict';
const PP_CREA_CANDADO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#fff" stroke-width="3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffd23f" stroke="#fff" stroke-width="2"/></svg>';
function ppCreaGuarda(estado) { SAVE.crea = estado; ppGuarda(); }
// el hueco o el tamaño han cambiado: se carga su dibujo
function ppCreaRecarga() { PP_CREA.herramienta = 'normal'; ppCreaPinta(); }
/* ---------- el tamaño ---------- */
function ppCreaTamanos() {
  const lado = PP_CREA_R.ladoDe(PP_CREA.dibujo), fila = document.createElement('div');
  fila.className = 'pp-crea-tamanos';
  const boton = (l, texto, candado) => {
    const b = ppBoton('', lado === l ? 'pp-btn' : 'pp-btn2 pp-azul', () => ppCreaTamano(l));
    b.innerHTML = `${candado ? PP_CREA_CANDADO : ''}<span>${texto}</span>`;
    return b;
  };
  fila.append(boton(PP_CREA_R.LADO, tr('NORMAL'), false), boton(PP_CREA_R.LADO_XL, 'XL 10x10', !PP_CREA_R.puedeXL(SAVE.crea)));
  return fila;
}
function ppCreaTamano(lado) {
  if (lado === PP_CREA_R.ladoDe(PP_CREA.dibujo)) return;
  if (lado === PP_CREA_R.LADO_XL && !PP_CREA_R.puedeXL(SAVE.crea)) { ppCreaVentanaXL(); return; }
  ppCreaGuarda(PP_CREA_R.cambiaLado(SAVE.crea, lado)); ppCreaRecarga();
}
/* ---------- tableros XL ---------- */
function ppCreaAbreXL() { ppCreaGuarda(PP_CREA_R.cambiaLado(SAVE.crea, PP_CREA_R.LADO_XL)); ppCierra(); ppCreaRecarga(); }
function ppCreaVentanaXL() {
  const t = ppAbre(`<h2>${tr('Tableros XL')}</h2><p class="pp-sub">${tr('De 10x10: caben dibujos mucho más grandes.')}</p>`);
  const compra = ppBoton('', 'pp-btn2 pp-pago', () => ppConfirmaPerlas(PP_CREA_R.PRECIO_XL, tr('Tableros XL para siempre'), ppCreaCompraXL, ppCreaVentanaXL));
  compra.innerHTML = `${tr('SIEMPRE')} · ${ppPerlasPrecioHtml(PP_CREA_R.PRECIO_XL, 28)}`;
  t.appendChild(compra);
  if (ppHayAnuncios()) {
    const ver = ppBoton(ppTextoAnuncio('ANUNCIO: 1 NIVEL', 'GRATIS: 1 NIVEL'), 'pp-btn2 pp-anuncio', () => {
      ver.disabled = true;   // un doble toque no abre dos anuncios
      ppVerAnuncio('pop-crea-xl', ppCreaPremioXL, () => { ver.disabled = false; });
    });
    t.appendChild(ver);
  }
  t.appendChild(ppBoton(tr('AHORA NO'), 'pp-btn2 pp-azul', ppCierra));
}
function ppCreaCompraXL() {
  if (!SAVE.crea.xl && !ppPerlas(-PP_CREA_R.PRECIO_XL, 'crea')) { ppFaltanPerlas(PP_CREA_R.PRECIO_XL, ppCreaCompraXL, ppCreaVentanaXL); return; }
  SAVE.crea = { ...SAVE.crea, xl: true };
  if (PP_CREA) ppCreaAbreXL(); else ppGuarda();
}
function ppCreaPremioXL() {
  SAVE.crea = { ...SAVE.crea, pase: true };
  if (PP_CREA) ppCreaAbreXL(); else ppGuarda();
}
// el pase del anuncio vale para un nivel: se gasta al enviarlo
function ppCreaGastaPase() {
  if (!PP_CREA || PP_CREA.reto || PP_CREA_R.ladoDe(PP_CREA.dibujo) !== PP_CREA_R.LADO_XL || SAVE.crea.xl) return;
  ppCreaGuarda({ ...SAVE.crea, pase: false });
}
/* ---------- los huecos ---------- */
function ppCreaPintaHuecos(ver) {
  const caja = $pp('#pp-crea-huecos');
  caja.hidden = !ver; caja.replaceChildren();
  if (!ver) return;
  SAVE.crea.huecos.forEach((h, i) => caja.appendChild(ppBoton(String(i + 1), 'pp-crea-hueco' + (i === SAVE.crea.act ? ' pp-puesto' : ''), () => ppCreaHueco(i))));
  if (!PP_CREA_R.quedanHuecos(SAVE.crea)) return;
  const mas = ppBoton('', 'pp-crea-hueco pp-mas', () => ppConfirmaPerlas(PP_CREA_R.PRECIO_HUECO, tr('Un hueco para guardar otro nivel'), ppCreaCompraHueco));
  mas.innerHTML = `<b>+</b>${ppPerlasHtml(PP_CREA_R.PRECIO_HUECO, 24)}`;
  mas.setAttribute('aria-label', tr('Un hueco para guardar otro nivel'));
  caja.appendChild(mas);
}
function ppCreaHueco(i) {
  if (i === SAVE.crea.act) return;
  ppCreaGuarda(PP_CREA_R.elige(SAVE.crea, i)); ppCreaRecarga();
}
function ppCreaCompraHueco() {
  if (!PP_CREA_R.quedanHuecos(SAVE.crea)) return;
  if (!ppPerlas(-PP_CREA_R.PRECIO_HUECO, 'crea')) { ppFaltanPerlas(PP_CREA_R.PRECIO_HUECO, ppCreaCompraHueco); return; }
  ppCierra(); ppCreaGuarda(PP_CREA_R.compraHueco(SAVE.crea)); play('ppPremio');   // ppCierra: si vienes de «Te faltan perlas», que no quede abierto
  if (PP_CREA) ppCreaRecarga();
}
