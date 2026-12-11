// Fans of Pop · LAS OFERTAS DE APOYO EN LA TIENDA (aplicación; tarea 415, ADR 401): lee la partida y dice cuándo sale cada una (las reglas, en
// js/comun/tienda/apoyo-reglas.js) y pone sus tarjetas arriba de la pestaña Ofertas (js/comun/tienda/tienda-venta.js): el Pack Fundador, ancho y dorado;
// debajo, en fila, «Sin anuncios» (azul cielo) e «Invita a un café» (rosa). Sus ventanas y la compra, en js/comun/tienda/apoyo-ventanas.js.
// · ppOfertasApoyo (js/comun/partida/entorno.js): el flag `pop-ofertas-apoyo`. Un menor (ppVentaCerrada) no ve ninguna.
// · ppTieneSinAnuncios(): el derecho 'sin-anuncios' de la cuenta (reclamos de 'pop', js/comun/tienda/perlas-servidor.js); lo lee ppVerAnuncio (js/comun/tienda/tienda.js).
// Los datos están en PP_CFG.apoyo (js/comun/partida/ajustes-apoyo.js).
'use strict';
const ppTieneSinAnuncios = () => PP_SRV.comprados().includes(PP_CFG.apoyo.sinAnuncios.derecho);
// el Pack Fundador ya es tuyo: tienes su bandeja o la compra recogida lo dice (SAVE.compras.fundador)
const ppFundadorComprado = () => ppTieneBandeja(PP_CFG.apoyo.fundador.bandeja) || ppOfertaComprada(PP_CFG.apoyo.fundador.oferta);
const ppApoyoBase = () => ({ abierto: ppOfertasApoyo(), menor: ppVentaCerrada() });
const ppFundadorVisible = () => PP_APOYO_R.fundadorVisible({ ...ppApoyoBase(), tiene: ppFundadorComprado(), hasta: PP_CFG.apoyo.fundadorHasta, hoy: ppHoy() });
const ppSinAnunciosVisible = () => PP_APOYO_R.sinAnunciosVisible({ ...ppApoyoBase(), tiene: ppTieneSinAnuncios(), hayAnuncios: ppAnunciosAbiertos() });
const ppCafeVisible = () => PP_APOYO_R.cafeVisible(ppApoyoBase());
// la fila de lo que trae el Pack Fundador en su tarjeta: icono pequeño y una palabra debajo
function ppFundadorTrae() {
  const F = PP_CFG.apoyo.fundador, c = (ico, txt) => `<span class="pp-apoyo-trae-c">${ico}<small>${txt}</small></span>`;
  return `<span class="pp-apoyo-trae">${c(ppIcono('i-perla', 34, '#ffd1ec'), F.perlas)}${c(ppBandejaMuestra(F.bandeja, 30), tr('única'))}`
    + `${c(ppApoyoIcono('of-fundador', 34), tr('insignia'))}${c(ppIcono('i-infinito', 34, '#ff4a6a'), tr('{n} h', { n: F.infinitas / 60 }))}</span>`;
}
// las tarjetas de arriba de Ofertas; `tarjeta(html, alPulsar, clase)` la pone ppTienda
function ppTiendaApoyo(tarjeta) {
  const A = PP_CFG.apoyo, vuelta = ppTiendaDeNuevo;
  if (ppFundadorVisible()) {
    tarjeta(`<em class="pp-cinta pp-cinta-oro">${tr('SOLO EN EL LANZAMIENTO')}</em>${ppApoyoIcono('of-fundador', 60)}<span>${tr('Pack Fundador')}</span>${ppFundadorTrae()}<b>${A.fundador.precio}</b>`,
      () => ppVentanaFundador(vuelta), 'pp-ancho pp-apoyo-fundador');
  }
  const sin = ppSinAnunciosVisible(), cafe = ppCafeVisible();
  if (sin) {
    tarjeta(`<em class="pp-cinta">${tr('PARA SIEMPRE')}</em>${ppApoyoIcono('of-sin-anuncios', 56)}<span>${tr('Sin anuncios')}</span><small>${tr('Premios al momento')}</small><b>${A.sinAnuncios.precio}</b>`,
      () => ppVentanaSinAnuncios(vuelta), 'pp-apoyo-sin' + (cafe ? '' : ' pp-apoyo-solo'));
  }
  if (cafe) {
    tarjeta(`${ppApoyoIcono('of-cafe', 56)}<span>${tr('Invita a un café')}</span><small>${tr('al equipo de Pop')}</small><b>${A.cafe.precio}</b>`,
      () => ppVentanaCafe(vuelta), 'pp-apoyo-cafe' + (sin ? '' : ' pp-apoyo-solo'));
  }
}
