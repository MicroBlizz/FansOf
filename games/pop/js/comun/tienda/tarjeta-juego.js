// Fans of Pop · LA TARJETA DE 30 DÍAS (aplicación; tarea 971, ADR 458): pide su estado al servidor, pone su tarjeta arriba de la
// pestaña Ofertas, la compra y la ventana diaria para recoger. Las reglas, en js/comun/tienda/tarjeta-reglas.js; css/tarjeta.css.
// · ppTarjetaMira(): pregunta al servidor (al arrancar y tras cada compra). Sin cuenta, sin red o sin respuesta no enseña nada nuevo.
// · ppTarjetaPonAlDia(alSaber): vuelve a preguntar al abrir la tienda o llegar al camino si es otro día, otra cuenta o falló antes.
// · ppTarjetaRecoge(): cobra lo pendiente.
'use strict';
let ppTarjetaSabe = null;   // { usuario, hoy, tarjeta }: la última respuesta, de esa cuenta y ese día
const ppTarjetaUsuario = () => (typeof CUENTA !== 'undefined' && CUENTA.activa && CUENTA.usuario ? CUENTA.usuario : null);   // CUENTA.usuario ya es el id
const ppTarjetaEstado = () => (ppTarjetaSabe && ppTarjetaSabe.usuario === ppTarjetaUsuario() ? ppTarjetaSabe : null);
function ppTarjetaPide(cobrar) {
  const usuario = ppTarjetaUsuario();
  if (!ppTarjetaAbierta() || !usuario || navigator.onLine === false) return Promise.resolve(null);
  return CUENTA.rpc('pop_tarjeta', { p_cobrar: cobrar })
    .then(r => { ppTarjetaSabe = { usuario, hoy: ppHoy(), tarjeta: PP_TARJETA_R.lee(r && r.tarjeta) }; return r; })
    .catch(e => { console.warn('Pop: no se ha podido mirar la tarjeta de 30 días', e); return null; });
}
const ppTarjetaMira = () => ppTarjetaPide(false);
function ppTarjetaPonAlDia(alSaber) {
  if (!PP_TARJETA_R.vieja(ppTarjetaSabe, ppTarjetaUsuario(), ppHoy())) return;
  ppTarjetaPide(false).then(r => { if (r) alSaber(); });
}
function ppTarjetaRecoge() {
  return ppTarjetaPide(true).then(r => {
    if (!r) { ppFlota(tr('Sin conexión'), null, 'bajo', '#e8432f'); return 0; }
    if (r.cobradas > 0) play('ppPremio');
    return PP_SRV.arranca().then(() => r.cobradas);
  });
}
const ppTarjetaEnTienda = () => {
  const s = ppTarjetaEstado();
  return PP_TARJETA_R.enTienda({ abierta: ppTarjetaAbierta(), menor: ppVentaCerrada(), conCuenta: !!ppTarjetaUsuario(), sabido: !!s, tarjeta: s && s.tarjeta });
};
const PP_TARJETA_CLASE = Object.freeze({ cobrado: 'pp-si', perdido: 'pp-no', '': '' });
function ppTarjetaCalendario(t) {
  return `<span class="pp-tarjeta-dias">${Array.from({ length: PP_CFG.tarjeta.dias }, (_, i) => `<var class="${PP_TARJETA_CLASE[PP_TARJETA_R.casilla(t, i + 1)]}">${i + 1}</var>`).join('')}</span>`;
}
// lo que dice la tienda de la tarjeta que ya tienes; acabada y con perlas por recoger, el día en que se quedó
function ppTarjetaTuya(t) {
  const n = PP_TARJETA_R.quedan(t);
  if (!n) return tr('Día {d} de {n}', { d: t.dia, n: t.dias });
  return n === 1 ? tr('Ya la tienes, te queda 1 día') : tr('Ya la tienes, te quedan {n} días', { n });
}
// la tarjeta de la tienda; `tarjeta(html, alPulsar, clase)` la pone ppTienda
function ppTiendaTarjeta(tarjeta) {
  ppTarjetaPonAlDia(() => { if ($pp('#pp-tarjeta.pp-tienda') && !$pp('#pp-modal').hidden) ppTienda(); });
  const modo = ppTarjetaEnTienda();
  if (!modo) return;
  const C = PP_CFG.tarjeta, t = modo === 'activa' ? ppTarjetaEstado().tarjeta : null;
  const perla = ppIcono('i-perla', 40, '#ffd1ec');
  const medio = t
    ? `<span class="pp-tarjeta-da">${ppTarjetaTuya(t)}</span>`
    : `<span class="pp-tarjeta-da"><span>${perla}${tr('{n} hoy', { n: C.perlas })}</span><em>+</em><span>${perla}${tr('{n} al día', { n: C.alDia })}</span></span>`;
  const pie = !t ? C.precio : t.pendientes > 0 ? tr('RECOGER {n}', { n: t.pendientes }) : tr('Mañana más');
  tarjeta(`<em class="pp-cinta">${tr('CADA DÍA, PERLAS')}</em><span>${tr('Tarjeta de 30 días')}</span>${medio}${ppTarjetaCalendario(t)}<b>${pie}</b>`,
    () => (t ? ppVentanaTarjeta(ppTiendaDeNuevo) : ppCompraTarjeta(ppTiendaDeNuevo)), 'pp-ancho pp-tarjeta30');
}
function ppCompraTarjeta(vuelta) {
  const C = PP_CFG.tarjeta, sale = () => { ppCierra(); ppPintaLateral(); if (vuelta) vuelta(); };
  const trasComprar = () => ppTarjetaMira().then(() => { const s = ppTarjetaEstado(); if (s && s.tarjeta && s.tarjeta.pendientes > 0) ppVentanaTarjeta(vuelta); else sale(); });
  ppCompraEuros(tr('Tarjeta de 30 días'), `<p>${tr('{n} perlas al comprar y {d} cada día durante 30 días. En total, {t}. No se renueva sola.', { n: C.perlas, d: C.alDia, t: PP_TARJETA_R.total(C) })}</p>`,
    C.id, () => { ppPerlas(C.perlas); sale(); }, trasComprar);   // el primero: solo la compra de prueba del panel DEV
}
function ppVentanaTarjeta(vuelta = null) {
  const s = ppTarjetaEstado(), t = s && s.tarjeta;
  if (!t) return;
  const sale = () => { ppCierra(); ppPintaLateral(); if (vuelta) vuelta(); };
  const v = ppAbre(`<h2>${tr('Tu tarjeta de hoy')}</h2><p class="pp-sub">${tr('Día {d} de {n}', { d: t.dia, n: t.dias })}</p>
    <div class="pp-cofre"><img class="pp-tarjeta-arte" src="${ppDibujoRuta('ic-tarjeta')}" alt=""></div><p class="pp-tarjeta-gana">${t.pendientes > 0 ? '+' + t.pendientes : tr('Mañana más')}</p>${ppTarjetaCalendario(t)}`);
  if (t.pendientes > 0) {
    const b = ppBoton(tr('RECOGER'), 'pp-btn pp-pago', () => { b.disabled = true; ppTarjetaRecoge().then(sale); });
    v.appendChild(b);
  } else v.appendChild(ppBoton(tr('¡VALE!'), 'pp-btn2 pp-azul', sale));
}
// al llegar al camino, una vez al día (ppAlLlegarAlCamino, js/comun/pase/pase.js)
function ppTarjetaAlLlegar() {
  ppTarjetaPonAlDia(() => { if (PP_PANT.actual === 'mapa' && $pp('#pp-modal').hidden) ppTarjetaAlLlegar(); });   // si la respuesta llega tarde, sale entonces
  const s = ppTarjetaEstado(), hoy = ppHoy();
  if (!s || !PP_TARJETA_R.avisa(s.tarjeta, SAVE.tarjetaVista, hoy)) return false;
  SAVE.tarjetaVista = hoy; ppGuarda();
  ppVentanaTarjeta();
  return true;
}
if (typeof hook === 'function') hook('compra', () => { ppTarjetaMira(); });
