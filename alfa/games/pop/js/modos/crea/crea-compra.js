// Fans of Pop · CREA TU NIVEL, lo que se paga: los tableros grandes (XL de 10x10: tarea 986, 30 perlas para siempre o un anuncio por un
// nivel; XXL, XXXL y Jumbo: tarea 996) y los huecos para guardar niveles (tarea 988: 1 gratis, sin tope, a 10 perlas). Jugar un reto es siempre gratis.
// Precios y lo guardado, en js/modos/crea/crea-reglas.js; las perlas se apuntan con el motivo 'crea'.
'use strict';
const PP_CREA_CANDADO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#fff" stroke-width="3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffd23f" stroke="#fff" stroke-width="2"/></svg>';
function ppCreaGuarda(estado) { SAVE.crea = estado; ppGuarda(); }
// el hueco o el tamaño han cambiado: se carga su dibujo
function ppCreaRecarga() { PP_CREA.herramienta = 'normal'; PP_CREA_ZOOM.empieza(); ppCreaPinta(); }
/* ---------- el tamaño ---------- */
function ppCreaTamanos() {
  const lado = PP_CREA_R.ladoDe(PP_CREA.dibujo), fila = document.createElement('div');
  fila.className = 'pp-crea-tamanos';
  fila.append(...PP_CREA_R.TAMANOS.map(t => {
    const b = ppBoton('', lado === t.lado ? 'pp-puesto' : '', () => ppCreaTamano(t.lado));
    b.innerHTML = `${PP_CREA_R.puede(SAVE.crea, t.lado) ? '' : PP_CREA_CANDADO}<b>${t.nombre || '7x7'}</b>${t.nombre ? `<small>${t.lado}x${t.lado}</small>` : ''}`;
    return b;
  }));
  return fila;
}
function ppCreaTamano(lado) {
  if (lado === PP_CREA_R.ladoDe(PP_CREA.dibujo)) return;
  if (!PP_CREA_R.puede(SAVE.crea, lado)) { ppCreaVentanaTamano(lado); return; }
  ppCreaGuarda(PP_CREA_R.cambiaLado(SAVE.crea, lado)); ppCreaRecarga();
}
/* ---------- tableros grandes ---------- */
function ppCreaAbreTamano(lado) { ppCreaGuarda(PP_CREA_R.cambiaLado(SAVE.crea, lado)); ppCierra(); ppCreaRecarga(); }
function ppCreaVentanaTamano(lado) {
  const { nombre, precio } = PP_CREA_R.tamano(lado), otra = () => ppCreaVentanaTamano(lado);
  const t = ppAbre(`<h2>${tr('Tableros {t}', { t: nombre })}</h2><p class="pp-sub">${tr('De {n}x{n}: caben dibujos mucho más grandes.', { n: lado })}</p>`);
  const compra = ppBoton('', 'pp-btn2 pp-pago', () => ppConfirmaPerlas(precio, tr('Tableros {t} para siempre', { t: nombre }), () => ppCreaCompraTamano(lado), otra));
  compra.innerHTML = `${tr('SIEMPRE')} · ${ppPerlasPrecioHtml(precio, 28)}`;
  t.appendChild(compra);
  if (lado === PP_CREA_R.LADO_XL && ppHayAnuncios()) {   // un nivel con anuncio, solo en el XL
    const ver = ppBoton(ppTextoAnuncio('ANUNCIO: 1 NIVEL', 'GRATIS: 1 NIVEL'), 'pp-btn2 pp-anuncio', () => {
      ver.disabled = true;   // un doble toque no abre dos anuncios
      ppVerAnuncio('pop-crea-xl', ppCreaPremioXL, () => { ver.disabled = false; });
    });
    t.appendChild(ver);
  }
  t.appendChild(ppBoton(tr('AHORA NO'), 'pp-btn2 pp-azul', ppCierra));
}
function ppCreaCompraTamano(lado) {
  const { precio } = PP_CREA_R.tamano(lado);
  if (!PP_CREA_R.puede({ ...SAVE.crea, pase: false }, lado) && !ppPerlas(-precio, 'crea')) {
    ppFaltanPerlas(precio, () => ppCreaCompraTamano(lado), () => ppCreaVentanaTamano(lado)); return;
  }
  SAVE.crea = PP_CREA_R.compraTamano(SAVE.crea, lado);
  if (PP_CREA) ppCreaAbreTamano(lado); else ppGuarda();
}
function ppCreaPremioXL() {
  SAVE.crea = { ...SAVE.crea, pase: true };
  if (PP_CREA) ppCreaAbreTamano(PP_CREA_R.LADO_XL); else ppGuarda();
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
  if (!PP_CREA_R.quedanHuecos(SAVE.crea)) { ppCreaCentraHueco(caja); return; }
  const mas = ppBoton('', 'pp-crea-hueco pp-mas', () => ppConfirmaPerlas(PP_CREA_R.PRECIO_HUECO, tr('Un hueco para guardar otro nivel'), ppCreaCompraHueco));
  mas.innerHTML = `<b>+</b>${ppPerlasHtml(PP_CREA_R.PRECIO_HUECO, 24)}`;
  mas.setAttribute('aria-label', tr('Un hueco para guardar otro nivel'));
  caja.appendChild(mas);
  ppCreaCentraHueco(caja);
}
// con muchos huecos la fila se desliza: el puesto, a la vista
function ppCreaCentraHueco(caja) {
  const b = caja.querySelector('.pp-puesto');
  if (b) caja.scrollLeft = b.offsetLeft - (caja.clientWidth - b.offsetWidth) / 2;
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
