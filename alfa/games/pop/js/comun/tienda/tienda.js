// Fans of Pop · TIENDA (fase 3, 30-10-2026: «la monetización de Candy Crush»): las PERLAS, la moneda de pago (como sus lingotes
// de oro), y los ANUNCIOS con premio. Todo voluntario y a precio fijo; nada con azar se paga (ADR 004).
// · Sin toques: ver un anuncio (+3 toques, una vez por intento), +5 toques con perlas (cada vez más caro) o rendirse (−1 corazón).
// · Sin corazones: el reloj, un anuncio (+1 corazón, 3 al día) o llenarlos con perlas; lo demás, plegado en «Más opciones».
// · La tienda de perlas: los paquetes con euros pasan por la ventana de compra de core (MONEDAS.compraReal: Google Play en la app,
//   Paddle en la web cuando se abra; hasta que existan los productos, avisa de que llegarán con la app). Los anuncios los pone la
//   capa común (ANUNCIOS.ver: AdMob, H5 o el nuestro de reserva). Salen en la alfa y en desarrollo (con el de prueba) y, en la app y en la
//   web, cuando se abre el grifo `anuncios` de core en esa plataforma: solo con anuncios de verdad que pagan (ADR 317).
'use strict';
// ¿se ponen anuncios aquí? (la plataforma); los botones de anuncio salen además a quien compró «Sin anuncios» (tarea 415): su clic da el premio
// al momento, también donde no hay anuncios (lo pagó para siempre)
const ppAnunciosAbiertos = () => typeof NUCLEO !== 'undefined' && typeof ANUNCIOS !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo || ANUNCIOS.abierto());
const ppHayAnuncios = () => ppAnunciosAbiertos() || ppTieneSinAnuncios();
const ppHoy = () => new Date().toISOString().slice(0, 10);
function ppAnunciosHoy() { if (SAVE.anuncioDia !== ppHoy()) { SAVE.anuncioDia = ppHoy(); SAVE.anunciosHoy = 0; } return SAVE.anunciosHoy; }
// ver un anuncio y, si se ha visto entero, dar el premio
// Con el derecho «Sin anuncios» (tarea 415, ADR 401; js/comun/tienda/apoyo-juego.js) el premio llega al momento, sin anuncio: los topes del día los lleva quien llama
function ppVerAnuncio(sitio, premio, siNo) {
  if (PP_APOYO_R.directo(ppTieneSinAnuncios())) { premio(); return; }
  ANUNCIOS.ver(sitio, { menor: SAVE.edad === 'menor' }).then(r => { if (r && r.visto) premio(); else if (siNo) siNo(); }).catch(() => { if (siNo) siNo(); });
}
// el texto de un botón de anuncio: «VER ANUNCIO: …» o, con el derecho «Sin anuncios», «GRATIS: …» (cada uno con su inglés en el diccionario)
const ppTextoAnuncio = (conAnuncio, gratis, vars) => tr(PP_APOYO_R.texto(ppTieneSinAnuncios(), conAnuncio, gratis), vars);
const ppPerlasHtml = (n, px = 30) => `<span class="pp-precio">${ppIcono('i-perla', px, '#ffd1ec')}${n}</span>`;
// un PRECIO en perlas con sus euros debajo («≈ 0,89 €», tarea #177: las perlas son dinero de verdad). Solo para lo que se paga; los
// saldos y los premios en perlas van con ppPerlasHtml. Los euros, a lo más caro (js/comun/tienda/precios.js)
function ppPerlasPrecioHtml(n, px = 30) {
  const e = ppVentaCerrada() ? null : PP_PRECIOS.enEuros(n, PP_CFG.packs);   // un menor ve solo perlas, sin euros (tarea #254)
  return e === null ? ppPerlasHtml(n, px) : `<span class="pp-precio-e">${ppPerlasHtml(n, px)}<small class="pp-euros">≈ ${PP_PRECIOS.formato(e)}</small></span>`;
}
// un botón que se paga con perlas (si no llegan, ofrece el pack más pequeño que llega y, al comprarlo, paga; tarea #187,
// js/comun/tienda/tienda-venta.js). `vuelta`: la ventana de la que vienes, que se vuelve a abrir al decir «Ahora no» o VOLVER. Sin ella, un
// nivel parado sin toques se quedaba bloqueado. `motivo`: el del servidor para ese gasto (seguir, vidas, hueco; js/comun/tienda/perlas-libro.js).
function ppBotonPerlas(texto, precio, clase, f, vuelta = null, motivo = null) {
  const pagaYa = () => { if (ppPerlas(-precio, motivo)) f(); else ppFaltanPerlas(precio, pagaYa, vuelta); };
  const b = ppBoton('', clase, () => ppConfirmaPerlas(precio, ppEsc(texto), pagaYa, vuelta));   // antes de cobrar se pregunta (tarea 438)
  b.innerHTML = `${texto} · ${ppPerlasPrecioHtml(precio, 28)}`;
  return b;
}
/* ---------- sin toques: seguir ---------- */
// la pregunta con las burbujas que quedan, en singular si es una (tarea #135)
const ppTextoQuedan = n => (n === 1 ? tr('¡Te queda 1 burbuja! ¿Sigues?') : tr('¡Te quedan {n} burbujas! ¿Sigues?', { n }));
// T.parado ya está puesto (partida.js); el corazón aún no se ha perdido.
function ppOfreceSeguir(T) {
  const quedan = T.up.reduce((a, v, i) => a + (T.mask[i] && v > 0 ? 1 : 0), 0);
  const precio = PP_CFG.perlas.seguir;   // fijo: no sube en el mismo intento (tarea #186)
  // con racha, una línea suave con lo que te da (sin avisar de pérdidas, tarea #186): js/comun/victoria/victoria-panel.js
  const racha = (SAVE.racha || 0) > 0 ? ppVicAvisoRacha() : '';
  const t = ppAbre(`<h2>${tr('¡Sin toques!')}</h2><p class="pp-sub">${ppTextoQuedan(quedan)}</p>${racha}<p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 26)}</p>`);
  PP_RECREATIVA_VISTA.pon(t, T.d && T.d.mundo);   // Mundo Píxel: «¿CONTINUAR?» con cuenta atrás de recreativa (tarea 733)
  const sigue = n => { ppCierra(); PP_TRAMOS_PARTIDA.siguio(T); T.limite += n; T.parado = false; ppFlota(tr('+{n} toques', { n }), 270, 240, '#3a8ee6'); play('ppPremio'); };
  t.appendChild(ppBotonPerlas(tr('+{n} TOQUES', { n: PP_CFG.perlas.toquesSeguir }), precio, 'pp-btn', () => sigue(PP_CFG.perlas.toquesSeguir), () => ppOfreceSeguir(T), 'seguir'));
  ppBotonPackSinToques(t, T, sigue);   // tarea #187: Martillo + Bomba + 3 toques por euros (js/comun/tienda/tienda-venta.js)
  if (ppHayAnuncios() && !T.anuncio) t.appendChild(ppBoton(ppTextoAnuncio('VER ANUNCIO: +{n} TOQUES', 'GRATIS: +{n} TOQUES', { n: PP_CFG.anuncio.toques }), 'pp-btn2 pp-verde', () => { T.anuncio = true; ppVerAnuncio('pop-toques', () => sigue(PP_CFG.anuncio.toques), () => ppOfreceSeguir(T)); }));
  t.appendChild(ppBoton(tr('Rendirse'), 'pp-btn2 pp-azul', () => { ppCierra(); T.hecho = true; ppSinToques(); }));
}
/* ---------- sin corazones (tarea #246, opción B de Pepins: primero lo gratis) ---------- */
// qué va en el botón rosa grande: el anuncio si hay y quedan hoy; si no, llenar con monedas si llegan y aún se puede hoy (`quedan`,
// tarea 699); si tampoco, ninguno (y lo único grande es el dorado de perlas)
const ppSinCorazonesPrincipal = (hayAnuncio, monedas, precio, quedan = 1) => (hayAnuncio ? 'anuncio' : monedas >= precio && quedan > 0 ? 'monedas' : null);
// en `t`: el rosa (lo gratis) y el dorado (llenar con perlas, con sus euros). En `mas` (la caja de «Más opciones»): llenar con
// monedas cuando no es el rosa
function ppBotonesSinCorazones(t, mas, alLlenar, vuelta = null) {
  const quedan = PP_CFG.anuncio.vidasDia - ppAnunciosHoy();
  const llenar = ppLlenarQuedan(), prin = ppSinCorazonesPrincipal(ppHayAnuncios() && quedan > 0, SAVE.monedas, PP_CFG.precioVidas, llenar);
  if (prin === 'anuncio') t.appendChild(ppBoton(ppTextoAnuncio('VER ANUNCIO: +1 CORAZÓN ({n} hoy)', 'GRATIS: +1 CORAZÓN ({n} hoy)', { n: quedan }), 'pp-btn', () => ppVerAnuncio('pop-vida', () => { SAVE.anunciosHoy++; ppSumaCorazonAnuncio(); alLlenar(); })));
  const monedas = ppBotonPrecio(tr('LLENAR'), PP_CFG.precioVidas, prin === 'monedas' ? 'pp-btn' : 'pp-btn2 pp-sec', () => { if (ppLlenaVidas()) alLlenar(); });
  if (prin === 'monedas') t.appendChild(monedas);
  t.appendChild(ppBotonPerlas(tr('LLENAR'), PP_CFG.perlas.vidas, 'pp-btn2 pp-pago', () => { SAVE.vidas = PP_CFG.vida; SAVE.vidaT = Date.now(); ppLlenaAmarillos(); alLlenar(); }, vuelta, 'vidas'));
  if (prin === 'monedas') return;
  if (llenar > 0) { mas.appendChild(monedas); return; }
  // ya se llenaron hoy con monedas (tarea 699): lo dice en «Más opciones» y Lola lo explica la primera vez
  mas.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Con monedas, una vez al día. ¡Mañana otra vez!')}</p>`);
  if (SAVE.monedas >= PP_CFG.precioVidas) ppTutorial('llenarDia');   // solo si lo que frena es el día, no que falten monedas
}
/* ---------- la tienda (con pestañas, como Candy Crush) ---------- */
// OFERTAS (pack de bienvenida, la de atasco, la hucha y el pase) · PERLAS (los paquetes con euros) · AYUDAS (con perlas, sueltas o
// de 3 en 3 más baratas) · BANDEJAS (las bonitas, con monedas). `vuelta`: la ventana a la que vuelve VOLVER (null: solo se cierra).
let PP_TIENDA_VUELTA = null, PP_TIENDA_PESTANA = 'ofertas';
// la `vuelta` de las ventanas que se abren desde la tienda (Hucha, Pase, packs): la tienda otra vez, con su pestaña y su VOLVER de antes
const ppTiendaDeNuevo = () => ppTienda();
function ppTienda(vuelta, pestana) {
  if (ppEdadDecide() === 'pregunta') { const sigue = () => ppTienda(vuelta, pestana); ppEdadPide(sigue, sigue); return; }   // la primera vez, la edad (tarea #254)
  const bajada = PP_TIENDA_BAJADA = ppTiendaBajada(vuelta, pestana, PP_TIENDA_PESTANA, ppTiendaBajadaAhora());   // antes de cambiar nada (reporte 31)
  ppTutorial('tienda');
  if (vuelta !== undefined) { PP_TIENDA_VUELTA = vuelta; ppTiendaOlvida(); }   // sin decir nada (al cambiar de pestaña o al repintar tras comprar) se mantiene
  if (pestana) PP_TIENDA_PESTANA = pestana;
  if (ppVentaCerrada() && PP_TIENDA_PESTANA === 'perlas') PP_TIENDA_PESTANA = 'ayudas';   // un menor no ve los packs con euros
  const t = ppAbre(`<h2>${tr('Tienda')}</h2><div class="pp-tienda-tienes" role="group">${ppTiendaTienesHtml()}</div>`, true);   // a donde vuela lo comprado (js/comun/tienda/tienda-vuelo.js, tarea #270)
  ppMochilaReloj(t);   // el reloj de los corazones infinitos corre mientras se ve (tarea 788)
  const tabs = document.createElement('div'); tabs.className = 'pp-tabs';
  for (const [k, txt] of [['ofertas', tr('Ofertas')], ['perlas', tr('Perlas')], ['ayudas', tr('Ayudas')], ['bandejas', tr('Bandejas')]].filter(([k]) => !(k === 'perlas' && ppVentaCerrada()))) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab' + (PP_TIENDA_PESTANA === k ? ' pp-on' : '') + (k === 'perlas' ? ' pp-tab-perlas' : ''); b.textContent = txt;
    if (k === 'perlas') b.insertAdjacentHTML('afterbegin', ppIcono('i-perla', 20, '#ffd1ec'));   // la que más se compra, en dorado (tarea #187)
    b.onclick = () => { play('select'); ppTienda(undefined, k); }; tabs.appendChild(b);
  }
  t.appendChild(tabs); t.classList.add('pp-tienda');   // el mismo alto en todas las pestañas (css/tienda.css, tarea #185)
  const caja = document.createElement('div'); caja.className = 'pp-packs'; t.appendChild(caja);
  const tarjeta = (html, f, clase = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-pack ' + clase; b.innerHTML = html; b.onclick = () => { play('select'); PP_TIENDA_BAJADA = caja.scrollTop; ppTiendaToque(b); f(); }; caja.appendChild(b); return b; };
  (PP_TIENDA_PESTANAS[PP_TIENDA_PESTANA] || ppTiendaOfertas)(tarjeta, caja);   // lo de cada pestaña: js/comun/tienda/tienda-venta.js (tarea #187) y js/comun/tienda/tienda-perlas.js (#266)
  ppBotonVolver(t, () => { const v = PP_TIENDA_VUELTA; PP_TIENDA_VUELTA = null; ppTiendaOlvida(); ppCierra(); if (v) v(); }, { tema: 'tienda' });
  caja.scrollTop = bajada;   // antes del vuelo, que sale de donde está lo comprado (tarea #268)
  ppTiendaVuela(t);   // si vienes de comprar, lo ganado vuela al «Tienes:» (tarea #270)
}
// hasta dónde se deja bajada la lista al pintar la tienda (reporte 31, tarea #268: al comprar la lupa la lista saltaba arriba). Al
// repintarla tras una compra (sin `vuelta`) sigue donde estaba (`bajada`), aunque entre medias se haya abierto otra ventana: «Te
// faltan perlas» con su pack, la compra con euros… Abierta desde fuera (con `vuelta`, aunque sea null) o en otra pestaña, arriba
const ppTiendaBajada = (vuelta, pestana, actual, bajada) => (vuelta !== undefined || (pestana && pestana !== actual) ? 0 : bajada);
// dónde está la lista: la de la tienda en pantalla si está abierta; si otra ventana ocupa su sitio, la que se apuntó al pulsar la tarjeta
let PP_TIENDA_BAJADA = 0;
function ppTiendaBajadaAhora() {
  const lista = $pp('#pp-modal').hidden ? null : $pp('#pp-tarjeta.pp-tienda .pp-packs');
  return lista ? lista.scrollTop : PP_TIENDA_BAJADA;
}
// `alAcabar`: lo que se hace cuando llegan las perlas (por defecto, repintar la tienda; tarea #187: «comprar solo lo que falta»)
function ppCompraPack(p, alAcabar = () => ppTienda()) {
  if (ppEdadDecide() !== 'vende') { ppAntesDeVender(() => ppCompraPack(p, alAcabar)); return; }   // tarea #254: menores, no
  if (ppCompraDePrueba()) { ppPerlas(p.perlas); play('ppPremio'); alAcabar(); return; }   // panel DEV (js/dev/dev.js): sin cobrar
  if (typeof MONEDAS === 'undefined') return;
  MONEDAS.compraReal(tr('{n} perlas', { n: p.perlas }), `<p>${tr('{n} perlas por {p}.', { n: p.perlas, p: p.precio })}</p>`, r => {
    if (r && r.real) { PP_SRV.arranca().then(alAcabar); return; }   // la de verdad la entrega el servidor: se le pide el saldo
    ppPerlas(p.perlas); play('ppPremio'); alAcabar();   // compra de prueba (desarrollo)
  }, p.id);
}
