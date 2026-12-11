// Fans of Pop · LAS VENTANAS DE LAS OFERTAS DE APOYO (aplicación; tarea 415, ADR 401): el Pack Fundador, «Sin anuncios» e «Invita a un café», y su compra.
// Toda compra va por el camino de siempre: ppCompraEuros (js/comun/tienda/ofertas.js) → MONEDAS.compraReal, y lo que no son perlas lo recoge ppRecogeCompras
// (js/comun/tienda/compras-juego.js) con lo que dice el servidor (servidor/305). Con la compra de prueba del panel DEV se da aquí mismo.
// `vuelta` es la ventana de la que se viene (la tienda): se abre al comprar o al decir «Ahora no»; sin ella solo se cierra.
// Los textos del café y la fecha del Fundador salen de PP_CFG.apoyo y de PP_APOYO_R (js/comun/tienda/apoyo-reglas.js).
'use strict';
const PP_APOYO_MESES = Object.freeze(['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']);
// al acabar: cierra, repinta el lateral y abre la vuelta; si hay `gracias`, Lola las da. `espera`: antes se pide el estado a la cuenta (el derecho o la pegatina recién comprados)
function ppApoyoVuelve(vuelta, gracias = null, espera = false) {
  const f = () => { ppCierra(); ppPintaLateral(); if (vuelta) vuelta(); if (gracias) ppLolaDice(gracias); };
  if (espera) PP_SRV.arranca().then(f); else f();
}
// «Solo mientras dure el lanzamiento» o «Hasta el D de MES»
function ppFundadorAviso() {
  const a = PP_APOYO_R.aviso(PP_CFG.apoyo.fundadorHasta);
  return a.tipo === 'hasta' ? tr('Hasta el {d} de {m}', { d: a.dia, m: tr(PP_APOYO_MESES[a.mes]) }) : tr('Solo mientras dure el lanzamiento');
}
const ppCasilla = (ico, txt, pie = '') => `<span class="pp-apoyo-casilla">${ico}<b>${txt}</b>${pie ? `<small>${pie}</small>` : ''}</span>`;
// lo que se da con una compra de prueba (la de verdad la suma el servidor y la recoge ppRecogeCompras)
function ppFundadorDa() {
  const F = PP_CFG.apoyo.fundador;
  ppDaPremio({ perlas: F.perlas, infinitas: F.infinitas, bandeja: F.bandeja });
  SAVE.compras = Object.assign(SAVE.compras || {}, { [F.oferta]: true }); SAVE.bandeja = F.bandeja; ppGuarda();
}
function ppVentanaFundador(vuelta = null) {
  const F = PP_CFG.apoyo.fundador, sale = () => ppApoyoVuelve(vuelta);
  const t = ppAbre(`<h2>${tr('Pack Fundador')}</h2><div class="pp-cofre">${ppApoyoIcono('of-fundador', 110)}</div>
    <div class="pp-apoyo-casillas">${ppCasilla(ppIcono('i-perla', 40, '#ffd1ec'), tr('{n} perlas', { n: F.perlas }))}
    ${ppCasilla(ppIcono('i-infinito', 40, '#ff4a6a'), tr('{n} h infinitos', { n: F.infinitas / 60 }))}
    ${ppCasilla(ppBandejaMuestra(F.bandeja, 38), tr('Bandeja Fundador'), tr('solo fundadores'))}
    ${ppCasilla(ppApoyoIcono('of-fundador', 40), tr('Insignia «Fundador»'), tr('junto a tu nombre'))}</div>
    <p class="pp-sub">${ppFundadorAviso()}</p>`, true);
  const b = ppBoton('', 'pp-btn pp-pago', () => ppCompraEuros(tr('Pack Fundador'), `<p>${tr('{n} perlas', { n: F.perlas })} · ${tr('{n} h infinitos', { n: F.infinitas / 60 })} · ${tr('Bandeja Fundador')}</p>`, F.id, () => { ppFundadorDa(); sale(); }, sale));
  b.textContent = F.precio;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', sale));
}
function ppVentanaSinAnuncios(vuelta = null) {
  const S = PP_CFG.apoyo.sinAnuncios, sale = () => ppApoyoVuelve(vuelta, null, true);
  const t = ppAbre(`<h2>${tr('Sin anuncios')}</h2><div class="pp-cofre">${ppApoyoIcono('of-sin-anuncios', 110)}</div>
    <p class="pp-sub">${tr('Para siempre: los botones de anuncio te dan el premio al momento, con los mismos límites del día.')}</p>`);
  const b = ppBoton('', 'pp-btn pp-pago', () => ppCompraEuros(tr('Sin anuncios'), `<p>${tr('Para siempre')}</p>`, S.id, () => { PP_SRV.apuntaPrueba(S.derecho); sale(); }, sale));
  b.textContent = S.precio;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', () => ppApoyoVuelve(vuelta)));
}
// los dos cafés: cada uno con su pegatina del perfil, su precio y el texto con que se dan las gracias (PP_CFG.apoyo.gracias)
const ppCafes = () => [
  { k: 'cafe', nombre: 'Café', ico: 'of-cafe', P: PP_CFG.apoyo.cafe },
  { k: 'churros', nombre: 'Café y churros', ico: 'of-churros', P: PP_CFG.apoyo.cafeChurros },
];
function ppVentanaCafe(vuelta = null) {
  const cafes = ppCafes();
  let elegido = cafes[0];
  const t = ppAbre(`<h2>${tr('Invita a un café')}</h2><div class="pp-cofre">${ppApoyoIcono('of-cafe', 96)}</div><div class="pp-apoyo-casillas pp-apoyo-cafes"></div>
    <p class="pp-sub pp-apoyo-gracias"></p>`);
  const fila = t.querySelector('.pp-apoyo-cafes'), texto = t.querySelector('.pp-apoyo-gracias');
  const b = ppBoton('', 'pp-btn pp-pago', () => compra());
  const marca = () => { for (const c of fila.children) c.classList.toggle('pp-on', c.dataset.k === elegido.k); texto.textContent = tr(PP_CFG.apoyo.gracias[elegido.k]); b.textContent = elegido.P.precio; };
  for (const c of cafes) {
    const casilla = document.createElement('button'); casilla.type = 'button'; casilla.className = 'pp-apoyo-casilla'; casilla.dataset.k = c.k;
    casilla.innerHTML = `${ppApoyoIcono(c.ico, 44)}<b>${tr(c.nombre)}</b><small>${c.P.precio}</small>`;
    casilla.onclick = () => { play('select'); elegido = c; marca(); };
    fila.appendChild(casilla);
  }
  function compra() {
    const C = elegido, gracias = tr(PP_CFG.apoyo.gracias[C.k]), sale = () => ppApoyoVuelve(vuelta, gracias, true);
    ppCompraEuros(tr(C.nombre), `<p>${tr(C.nombre)} · ${C.P.precio}</p>`, C.P.id, () => { PP_SRV.apuntaPrueba(PP_PERFIL.reclamo('pegatina', C.P.pegatina)); sale(); }, sale);
  }
  marca();
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', () => ppApoyoVuelve(vuelta)));
}
