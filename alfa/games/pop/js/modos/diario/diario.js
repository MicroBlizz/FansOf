// Fans of Pop · EL TABLERO DEL DÍA en el juego (tarea 963, ADR 460): un nivel de pop-it del modo Difícil de la región 1, el mismo para
// todos ese día, sin compañeros, ayudas ni toques de racha, y un solo intento. Cada toque se guarda (SAVE.diario): salir a medias y
// volver sigue donde estaba. Al resolverlo paga monedas una vez; se gane o no, se puede compartir. No cuesta corazones.
// Las reglas puras, en js/modos/diario/diario-reglas.js. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
let PP_DIA = null;   // { T, mundo }
const PP_DIA_X = Object.freeze({ x: 490, y: 62, r: 34 });
// los niveles que pueden salir: los de pop-it de la región 1 (sin duelos ni jefes)
function ppDiarioNiveles() {
  const lista = [];
  for (let m = 0; m < PP_MUNDOS_POR_REGION && m < PP_MUNDOS.length; m++) {
    const ini = ppInicioMundo(m);
    for (let g = ini; g < ini + PP_MUNDOS[m].niveles; g++) if (!ppEsNim(g)) lista.push(g);
  }
  return lista;
}
// lo que las reglas miran de un nivel para saber si vale
function ppDiarioFicha(g) {
  const d = ppNivel(g, 1);
  return { lado: d.lado, minimo: d.minimo ?? d.opt.length };
}
const ppDiarioHoy = () => PP_DIARIO_R.delDia(SAVE.diario, ppHoy(), () => PP_DIARIO_R.elige(ppHoy(), ppDiarioNiveles(), ppDiarioFicha));
const ppDiarioHecho = () => !!SAVE.diario && SAVE.diario.dia >= ppHoy() && !!SAVE.diario.fin;
// el tablero de hoy con los toques que ya se dieron
function ppDiarioTablero(e) {
  const d = ppNivel(e.g, 1), T = ppNuevoTablero(d, { pista: 0, equipo: [] });
  T.limite = PP_DIARIO_R.limite(T.minimo);
  for (const i of e.toques) ppToca(T, i);
  return T;
}
function ppNuevoDiario() {
  const e = ppDiarioHoy();
  if (e.fin) { ppDiarioVentana(); return; }
  const mundo = ppNivel(e.g, 1).mundo;
  if (PP_CARGA.espera(PP_CARGA.deMundo(mundo), ppNuevoDiario)) return;
  SAVE.diario = e; ppGuarda();
  PP_DIA = { T: ppDiarioTablero(e), mundo };
  ppCierra(); ppIrA('diario'); ppFxEntraSala(PP_DIA.T);
  ppTutorial('diario');
  // con otra versión del juego el nivel puede haber cambiado y los toques guardados ya lo acaban: se cierra
  const T = PP_DIA.T;
  if (T.hecho || T.toques >= T.limite) ppDiarioAcaba(T.hecho);
}
function ppSalDiario() { PP_DIA = null; ppCierra(); ppIrA('titulo'); }
function ppDiarioPop(i) {
  const T = PP_DIA.T;
  if (i < 0 || !T.mask[i] || T.hecho) return;
  const r = ppToca(T, i); if (!r) return;
  SAVE.diario = PP_DIARIO_R.conToque(SAVE.diario, i);
  ppLolaToque(); ppFxToque(T, i, r);
  if (r.hecho || r.sinToques) ppDiarioAcaba(r.hecho);
  ppGuarda();
}
function ppDiarioAcaba(gana) {
  const T = PP_DIA.T; T.hecho = true;
  SAVE.diario = PP_DIARIO_R.acaba(SAVE.diario, gana, gana ? ppEstrellas(T) : 0, PP_CFG.monedas);
  SAVE.monedas += SAVE.diario.monedas;
  if (gana) ppFxConfeti(T);
  play(gana ? 'ppVictoria' : 'ppDerrota');
  setTimeout(() => { if (PP_DIA && PP_DIA.T === T) ppDiarioVentana(); }, 900);
}
// el resultado de hoy (al acabar y al volver a tocar el botón de la portada)
function ppDiarioVentana() {
  const e = SAVE.diario, gana = e.fin === 'gana';
  const t = ppAbre(`<h2>${tr(gana ? '¡Resuelto!' : '¡Casi!')}</h2>`);
  if (gana) t.insertAdjacentHTML('beforeend', `<p class="pp-diario-est">${[1, 2, 3].map(k => `<span${k > e.estrellas ? ' class="pp-apagada"' : ''}>${ppIcono('i-estrella', 62, '#ffc52e')}</span>`).join('')}</p><p class="pp-sub">+${ppMonedasHtml(e.monedas)}</p>`);
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('¡Mañana hay otro!')}</p>`);
  const comp = ppBoton(tr('COMPARTIR'), 'pp-btn', () => { play('select'); ppCompartirTexto(ppDiarioTexto(e), comp); });
  t.appendChild(comp);
  t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-volver', ppSalDiario));
}
function ppDiarioTexto(e) {
  const fecha = e.dia.slice(8, 10) + '/' + e.dia.slice(5, 7);
  if (e.fin !== 'gana') return tr('Tablero del día {fecha} de Fans of Pop: hoy me ha podido. ¿Tú lo sacas?', { fecha });
  return tr('Tablero del día {fecha} de Fans of Pop: resuelto en {n} toques, {e} de 3 estrellas. ¿Me superas?', { fecha, n: e.toques.length, e: e.estrellas });
}
// un toque en el lienzo (lo llama js/principal.js): la X o una burbuja
function ppDiarioToque(lx, ly) {
  if (Math.hypot(lx - PP_DIA_X.x, ly - PP_DIA_X.y) <= PP_DIA_X.r + 6) { play('select'); ppSalDiario(); return; }
  ppDiarioPop(ppCeldaEn(ppGeom(PP_DIA.T.n), lx, ly));
}
/* ---------- dibujo ---------- */
// qué hace la burbuja especial de ese mundo (la frase de Lola, escrita fija: así no se da por explicada para el camino, quien aún no ha llegado)
const ppDiarioPista = m => (m > 0 && m < 9 ? PP_TUTO['w' + (m + 1) + 'n1'][0].t : '');
function ppPintaDiario(c, t) {
  const { T, mundo } = PP_DIA;
  ppPintaFondo(c, PP_MUNDOS[mundo].fondo, t);
  ppPintaTablero(c, T, t);
  c.save(); c.lineWidth = 5;
  c.fillStyle = '#ffc52e'; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(24, 32, 370, 60, 30); c.fill(); c.stroke();
  ppTexto(c, tr('TABLERO DEL DÍA'), 209, 63, 30, '#fff', 'center', '#8a4b00');
  const { x, y, r } = PP_DIA_X;
  c.fillStyle = '#3f9fe0'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 11, y - 11); c.lineTo(x + 11, y + 11); c.moveTo(x + 11, y - 11); c.lineTo(x - 11, y + 11); c.stroke();
  c.restore();
  ppTexto(c, tr('Quedan {n} toques', { n: Math.max(0, T.limite - T.toques) }), 270, 150, 36, '#fff', 'center', '#7a3a7a');
  const pista = ppDiarioPista(mundo);
  if (pista) ppTexto(c, tr(pista), 270, PP_V.H - 150, 22, '#fff', 'center', '#7a3a7a');
  ppTexto(c, tr('Solo un intento'), 270, PP_V.H - 110, 26, '#fff', 'center', '#7a3a7a');
  ppPintaEfectos(c, t);
}
// el botón de la portada (js/comun/pantallas/portada-barra.js): lo que toca hoy, con un calendario (ic-dia, de Yoshi) o, ya jugado, un visto verde
const PP_DIARIO_VISTO = '<svg class="pp-diario-ico" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22" fill="#4fc964" stroke="#fff" stroke-width="4"/><path d="M14 26l8 8 15-17" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ppDiarioIcono = () => (ppDiarioHecho() ? PP_DIARIO_VISTO : `<img class="pp-diario-ico" src="${ppDibujoRuta('ic-dia')}" alt="">`);
function ppDiarioBoton() {
  const b = $pp('#pp-diario'); if (!b) return;
  b.hidden = !ppEsPruebas();
  b.innerHTML = ppDiarioIcono() + `<span>${tr(ppDiarioHecho() ? 'HOY YA ESTÁ' : 'TABLERO DEL DÍA')}</span>`;
}
// el puerto del modo (js/comun/pantallas/modos.js)
PP_MODOS.apunta('diario', {
  boton: ppDiarioBoton,
  tablero: () => PP_DIA && PP_DIA.T,
  estado: () => ({ fin: null, empezado: true }),
  salir: () => ppSalDiario(),
  textoSalir: () => tr('Salir'),
});
