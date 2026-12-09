// Fans of Pop · RECOGER LO COMPRADO (aplicación; tareas 242 y 244, ADR 362): lo comprado con dinero real que no son perlas (ayudas,
// corazones infinitos, ofertas, bandejas, el pase y la hucha) lo deja el servidor por recoger (servidor/270) y aquí pasa a la partida.
// · ppRecogeCompras(): pide `pop_recoger` (con la hucha de este móvil y las entregas que la partida ya tiene, SAVE.comprasRecogidas) y
//   aplica lo que llega con las reglas de PP_COMPRAS_R (js/comun/tienda/compras-reglas.js). Si la partida se cambia por la de la nube y
//   pierde algo, la siguiente vez se vuelve a recoger. Sin cuenta o sin red no hace nada. Devuelve una promesa; una llamada mientras otra
//   está en marcha espera a esa y pide otra vez (por si llegó una compra nueva entretanto).
// · Se llama al volver de cada compra de verdad (gancho 'compra' de core, también la del probador y la que se entrega al abrir la app)
//   y al arrancar el juego, por si algo quedó a medias.
'use strict';
let ppRecogiendo = null, ppRecogeOtra = null;
function ppRecogeCompras() {
  if (ppRecogiendo) return ppRecogeOtra || (ppRecogeOtra = ppRecogiendo.then(() => { ppRecogeOtra = null; return ppRecogeCompras(); }));
  if (typeof CUENTA === 'undefined' || !CUENTA.activa || !CUENTA.usuario || navigator.onLine === false) return Promise.resolve(false);
  const tengo = Array.isArray(SAVE.comprasRecogidas) ? SAVE.comprasRecogidas : [];
  ppRecogiendo = CUENTA.rpc('pop_recoger', { p_hucha: Math.max(0, Math.floor(SAVE.hucha || 0)), p_tengo: tengo })
    .then(r => { ppAplicaCompras(r); return true; })
    .catch(e => { console.warn('Pop: no se han podido recoger las compras', e); return false; })
    .finally(() => { ppRecogiendo = null; });
  return ppRecogiendo;
}
function ppAplicaCompras(r) {
  const c = PP_COMPRAS_R.junta(r && r.entregas, ppTemporada(), SAVE.comprasRecogidas);
  if (c.n) {
    ppDaPremio(c.premio);   // sin perlas: las suma el servidor y llegan con el saldo
    if (c.ofertas.length) SAVE.compras = Object.assign(SAVE.compras || {}, ...c.ofertas.map(k => ({ [k]: true })));
    if (c.bandejas.length) { SAVE.bandejas = Object.assign(SAVE.bandejas || {}, ...c.bandejas.map(b => ({ [b]: true }))); SAVE.bandeja = c.bandejas[c.bandejas.length - 1]; }
    if (c.pase) ppPaseDaCompra(c.pase === 'plus');
    if (c.hucha) SAVE.hucha = 0;
    ppQuitaDevuelto(c.quita);
    SAVE.comprasRecogidas = [...(Array.isArray(SAVE.comprasRecogidas) ? SAVE.comprasRecogidas : []), ...c.ids];
    ppGuarda();
    if (typeof ppRefrescaTodo === 'function') ppRefrescaTodo();
  }
  PP_SRV.arranca();   // el saldo de perlas al día (las de la compra y, si hubo devolución, la deuda)
}
// lo devuelto a Google que ya se había recogido: el pase de este mes (o solo el +, si el dorado sigue pagado) y las bandejas (ADR 362)
function ppQuitaDevuelto(q) {
  if (q.pase) { const P = ppPaseAlDia(); P.plus = false; if (q.pase === 'todo') P.premium = false; }
  for (const b of q.bandejas) {
    if (SAVE.bandejas) delete SAVE.bandejas[b];
    if (SAVE.bandeja === b) delete SAVE.bandeja;   // vuelve la de serie (ppBandejaActual)
  }
}
if (typeof hook === 'function') hook('compra', () => { ppRecogeCompras(); });
