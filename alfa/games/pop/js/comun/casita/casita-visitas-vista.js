// Fans of Pop · LA CASITA: VISITAS Y REGALITO DIARIO en pantalla (tarea 994, ADR 472): el regalito del día de tus compañeros, mandar tu
// casita al servidor para que la vean tus amigas y la visita a la suya, con su corazón (el mismo de la pestaña Amigos, que da una vida).
'use strict';
const PP_CASITA_VIS = { subida: '', dicho: '', pedido: 0 };
const ppCasitaHayRegalo = () => ppEsPruebas() && PP_CASITA_VIS_R.hay(PP_CASITA_R.lee(SAVE.casita), ppHoy());
function ppCasitaCogeRegalo(quien) {
  const r = PP_CASITA_VIS_R.cobra(PP_CASITA_R.lee(SAVE.casita), ppHoy());
  if (!r.ok) return;
  SAVE.casita = r.estado; SAVE.monedas += r.monedas; ppGuarda();
  play('ppPremio'); ppVibra(20);
  PP_CASITA_VIS.dicho = tr('{n} te ha dejado {m} monedas.', { n: tr(ppSlimeDe(quien).nombre), m: r.monedas });
  ppVentanaCompaneros();
}
function ppCasitaRegalo(t) {
  const quien = PP_CASITA.enCasa()[0] || 'lola';
  if (ppCasitaHayRegalo()) t.appendChild(ppBoton(tr('REGALITO DE HOY'), 'pp-btn2 pp-casa-pon pp-casa-regalito', () => ppCasitaCogeRegalo(quien)));
  else if (PP_CASITA_VIS.dicho) t.appendChild(ppPfEl('p', 'pp-casa-dicho', ppEsc(PP_CASITA_VIS.dicho)));
}
const ppCasitaFiltro = () => ({ huecos: PP_CASITA_R.HUECOS, companeros: PP_COMP.IDS,
  esEstilo: v => typeof v === 'string' && (PP_CASITA_R.ESTILOS.includes(v) || ('mo'.includes(v[0]) && !!PP_CASITA_MUNDOS_R.porId(v.slice(1)))) });
// mi casita al servidor, solo si ha cambiado desde la última vez
function ppCasitaSube() {
  if (typeof PP_AMIGOS_SRV === 'undefined' || typeof CUENTA === 'undefined') return;
  const puesto = Object.fromEntries(PP_CASITA_R.HUECOS.map(h => [h, PP_CASITA.puesto(h)]));
  const casa = PP_CASITA_VIS_R.limpia({ puesto, vecinos: PP_CASITA.enCasa() }, ppCasitaFiltro()), clave = (CUENTA.usuario || '') + JSON.stringify(casa);
  if (clave === PP_CASITA_VIS.subida) return;
  PP_AMIGOS_SRV.guardaCasa(casa).then(r => { if (r.ok) PP_CASITA_VIS.subida = clave; });
}
async function ppCasitaDaCorazon(a, boton) {
  boton.disabled = true;
  const r = await PP_AMIGOS_SRV.corazon([a.codigo]);
  if (r.ok && r.resumen.enviados) ppAmFiesta();
  boton.textContent = !r.ok ? ppAmAviso(r.motivo) : r.resumen.enviados ? tr('¡CORAZÓN ENVIADO!') : tr('Hoy ya no le caben más.');
  boton.disabled = !!r.ok;   // si ha fallado, se puede reintentar
}
function ppCasitaVisitaPinta(t, a, casa) {
  const { puesto, vecinos } = PP_CASITA_VIS_R.limpia(casa, ppCasitaFiltro());
  t.appendChild(ppCasitaCuarto({ puesto: h => puesto[h] || null, vecinos, elige: null }));
  const b = ppBoton(tr('DEJARLE UN CORAZÓN'), 'pp-btn2 pp-casa-pon pp-casa-regalito', () => ppCasitaDaCorazon(a, b));
  t.appendChild(b);
}
// la casita de una amiga, desde su perfil
function ppCasitaVisita(a) {
  const t = ppAbre(`<h2>${ppEsc(tr('La casita de {n}', { n: ppAmNombre(a) }))}</h2>`);
  t.classList.add('pp-am', 'pp-casa-visita');
  const espera = t.appendChild(ppAmEl('p', 'pp-sub', tr('Un momento…')));
  ppBotonVolver(t, () => ppAmFichaAbre(a), { tema: 'amigos' });
  const mio = ++PP_CASITA_VIS.pedido;
  PP_AMIGOS_SRV.casa(a.codigo).then(r => {
    if (mio !== PP_CASITA_VIS.pedido || !espera.isConnected) return;
    // 'servidor': las funciones aún no existen
    if (!r.ok || !r.casa) { espera.textContent = r.ok ? tr('Todavía no ha arreglado su casita.') : r.motivo === 'servidor' ? tr('Las visitas abren muy pronto.') : ppAmAviso(r.motivo); return; }
    espera.remove();
    ppCasitaVisitaPinta(t, a, r.casa);
  });
}
