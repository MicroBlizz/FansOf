// Fans of Pop · JUGAR EN PAREJA, la pantalla (tarea 967, boceto A elegido por Daniel): dos personas, cada una en su móvil, limpian el mismo
// tablero con un toque cada una. Se entra desde DUELOS, desde la hoja de un amigo o con el enlace ?pareja=CÓDIGO. Sin corazones ni premios, y
// los compañeros y las ayudas descansan. La sala y los turnos, en pareja-sesion.js; las reglas, en pareja-reglas.js. De momento solo en la alfa
// y en localhost (ppEsPruebas).
'use strict';
let PP_PAREJA = null;   // { sesion, codigo, T, pareja (su nombre), fin, frase: { texto, hasta }, ultimaFrase, miTurno, reloj }
const PP_PAREJA_X = Object.freeze({ x: 500, y: 40, r: 26 });
const ppParejaFrase = k => ({ x: 98 + k * 172, y: PP_V.H - 78, w: 160, h: 66 });
const ppParejaJugando = () => !!(PP_PAREJA && PP_PAREJA.T);
function ppParejaDejar() {
  const P = PP_PAREJA; if (!P) return;
  PP_PAREJA = null; clearInterval(P.reloj); P.sesion.cierra();
}
function ppParejaSal() { ppParejaDejar(); ppCierra(); ppIrA('titulo'); }
function ppParejaSalPregunta() {
  if (!ppParejaJugando() || PP_PAREJA.fin) { ppParejaSal(); return; }
  const t = ppAbre(`<h2>${tr('¿Salir?')}</h2><p class="pp-sub">${tr('Tu pareja se quedará sin terminar el tablero.')}</p>`);
  t.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppCierra));
  t.appendChild(ppBoton(tr('SÍ, SALIR'), 'pp-btn2 pp-volver', ppParejaSal));
}
/* ---------- las ventanas de antes de jugar ---------- */
function ppParejaAviso(txt) {
  const t = ppAbre(`<h2>${tr('Jugar en pareja')}</h2><p class="pp-sub"></p>`);
  t.querySelector('.pp-sub').textContent = txt;
  ppBotonVolver(t, ppVentanaPareja, { tema: 'duelos' });
}
function ppParejaError(e) {
  console.warn('[pareja] no se ha podido jugar en pareja', e);
  ppParejaDejar(); ppParejaAviso(tr(SALAS.errorTexto(e)));
  if (PP_PANT.actual === 'pareja') ppIrA('titulo');
}
function ppVentanaPareja() {
  ppParejaDejar();
  const t = ppAbre(`<h2>${tr('Jugar en pareja')}</h2><p class="pp-sub">${tr('El mismo tablero para los dos: un toque cada uno.')}</p><img class="pp-dibujo-ventana" src="${ppDibujoRuta('dib-pareja')}" alt="">`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('INVITAR'), 'pp-btn', ppParejaInvita));
  col.appendChild(ppBoton(tr('TENGO UN CÓDIGO'), 'pp-btn2 pp-azul', ppParejaPideCodigo));
  ppBotonVolver(t, ppCierra, { tema: 'duelos' });
}
function ppParejaNueva() {
  if (!SALAS.puede()) { ppParejaAviso(tr(SALAS.errorTexto('cuenta_no_vinculada'))); return null; }
  ppParejaDejar();
  const P = PP_PAREJA = { sesion: null, codigo: '', T: null, pareja: '', fin: null, frase: null, ultimaFrase: 0, miTurno: false, reloj: 0 };
  const vivo = () => PP_PAREJA === P;
  P.sesion = PP_PAREJA_SESION.crea({
    red: SALAS.red('pop-pareja'), entrega: SALAS_ENTREGA, R: PP_PAREJA_R,
    reloj: { ahora: () => Date.now(), cada: (f, ms) => setInterval(f, ms), para: id => clearInterval(id) },
    tablero: ppParejaTableroMio, valeTablero: t => PP_PAREJA_R.tableroVale(t, PP_MUNDOS.length),
    alEmpezar: (t, pareja) => { if (vivo()) ppParejaEmpieza(t, pareja); },
    alTocar: (i, mio) => (vivo() ? ppParejaRevienta(i, mio) : null),
    alPasar: mio => { if (vivo()) ppFlota(tr(mio ? '¡Se acabó el tiempo!' : 'Se le ha pasado el turno'), 270, 240, '#ff8a2a'); },
    alFrase: k => { if (vivo()) { P.frase = { texto: PP_PAREJA_R.FRASES[k], hasta: Date.now() + 2500 }; play('ppPista'); } },
    alFin: fin => { if (vivo()) ppParejaFin(fin); },
    alError: e => { if (vivo()) ppParejaError(e); },
  });
  return P;
}
// el tablero de quien invita: el de su nivel (si es un duelo, el anterior)
function ppParejaTableroMio() {
  const g = PP_PAREJA_R.nivelPara(ppAvanceFuente() ? ppNivelPortada() - 1 : 0, PP_TOTAL_NIVELES, i => { const d = ppNivel(i, false); return !!(d.nim || d.mec); });   // ni duelos ni niveles con mecánica de mundo (su estado no viaja a la sala)
  return PP_PAREJA_R.tableroDe(Object.assign({ g }, ppNivel(g, false)));
}
// el enlace: en la app la página es local, así que apunta a la web
function ppParejaEnlace(codigo) {
  const u = new URL(appPuedeCompartir() ? PP_VIC_WEB : location.href), local = /[?&]salas=local/.test(location.search);
  u.search = ''; u.hash = ''; u.searchParams.set('pareja', codigo); if (local) u.searchParams.set('salas', 'local');
  return u.toString();
}
function ppParejaComparte(codigo, boton) {
  const url = ppParejaEnlace(codigo), texto = tr('¿Limpiamos un tablero entre los dos en Fans of Pop? Código: {c}', { c: codigo });
  const copia = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(texto + ' ' + url).then(() => { boton.textContent = tr('¡Copiado!'); }, e => console.warn('[pareja] no se ha podido copiar el enlace', e));
  };
  if (appPuedeCompartir()) { appCompartir(texto, url).then(abierto => { if (!abierto) copia(); }); return; }
  if (!navigator.share) { copia(); return; }
  navigator.share({ title: 'Fans of Pop', text: texto, url }).catch(e => { if (!e || e.name !== 'AbortError') copia(); });
}
function ppParejaInvita() {
  const P = ppParejaNueva(); if (!P) return;
  ppAbre(`<h2>${tr('Jugar en pareja')}</h2><p class="pp-sub">${tr('Un momento…')}</p>`);
  P.sesion.crear().then(codigo => {
    if (PP_PAREJA !== P || P.T) return;
    P.codigo = codigo; ppParejaReloj(P);
    const t = ppAbre(`<h2>${tr('Jugar en pareja')}</h2><p class="pp-sub">${tr('Pásale este código o el enlace:')}</p><p class="pp-codigo">${codigo}</p><p class="pp-sub">${tr('Esperando a tu pareja…')}</p>`);
    const enviar = ppBoton(tr('COMPARTIR ENLACE'), 'pp-btn', () => ppParejaComparte(codigo, enviar));
    t.append(enviar);
    ppBotonVolver(t, ppVentanaPareja, { tema: 'duelos' });
  }).catch(e => { if (PP_PAREJA === P) ppParejaError(e); });
}
function ppParejaPideCodigo() {
  const t = ppAbre(`<h2>${tr('Tengo un código')}</h2><p class="pp-sub">${tr('Escribe las 4 letras que te han pasado:')}</p>
    <input id="pp-pareja-codigo" class="pp-entrada" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false">`);
  t.appendChild(ppBoton(tr('ENTRAR'), 'pp-btn', () => { const c = ($pp('#pp-pareja-codigo').value || '').trim().toUpperCase(); if (/^[A-Z]{4}$/.test(c)) ppParejaEntra(c); }));
  ppBotonVolver(t, ppVentanaPareja, { tema: 'duelos' });
}
function ppParejaEntra(codigo) {
  const P = ppParejaNueva(); if (!P) return;
  const t = ppAbre(`<h2>${tr('Entrando…')}</h2><p class="pp-codigo">${codigo}</p>`);
  t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', ppVentanaPareja));
  P.codigo = codigo; ppParejaReloj(P);
  P.sesion.unirse(codigo).catch(e => { if (PP_PAREJA === P) ppParejaError(e); });
}
function ppParejaEnlaceArranca() {
  const m = /[?&]pareja=([A-Za-z]{4})\b/.exec(location.search);
  if (!m || !ppEsPruebas()) return;
  const u = new URL(location.href); u.searchParams.delete('pareja');
  history.replaceState(null, '', u.toString());   // al recargar no se vuelve a entrar
  setTimeout(() => ppParejaEntra(m[1].toUpperCase()), 1500);
}
/* ---------- la partida ---------- */
function ppParejaReloj(P) {
  P.reloj = setInterval(() => {
    P.sesion.tic(!!PP_LOLA.actual);
    const v = P.sesion.vista();
    if (v.miTurno && !P.miTurno && P.T) { play('ppPista'); ppVibra([20]); }
    P.miTurno = v.miTurno;
  }, 400);
}
function ppParejaEmpieza(t, pareja) {
  const P = PP_PAREJA, d = Object.assign({}, t, { amigos: 0, jefe: false });
  PP_CARGA.espera(PP_CARGA.deMundo(t.mundo), () => {});   // sus dibujos; si tardan, mientras salen los de repuesto
  P.pareja = pareja || tr('Tu pareja');
  P.T = ppNuevoTablero(d, { equipo: [] });
  ppCierra(); ppIrA('pareja'); ppFxEntraSala(P.T); play('ppRescate');
  ppTutorial('pareja');
}
function ppParejaRevienta(i, mio) {
  const T = PP_PAREJA.T; if (!T || T.hecho) return null;
  const r = ppToca(T, i); if (!r) return null;
  ppFxToque(T, i, r);
  if (!mio) ppVibra([10]);
  return { hecho: r.hecho, sinToques: r.sinToques };
}
function ppParejaFin(fin) {
  const P = PP_PAREJA; P.fin = fin;
  if (fin === 'ganada') { ppFxConfeti(P.T); play('ppVictoria'); }
  setTimeout(() => {
    if (PP_PAREJA !== P) return;
    const [titulo, sub] = { ganada: ['¡Lo habéis conseguido!', 'Tablero limpio entre los dos.'], perdida: ['¡Casi lo tenéis!', 'Os habéis quedado sin toques.'],
      rota: ['Tu pareja se ha ido', 'No se pierde nada.'] }[fin];
    const t = ppAbre(`<h2>${tr(titulo)}</h2><p class="pp-sub">${tr(sub)}</p>`);
    t.append(ppBoton(tr('OTRA VEZ'), 'pp-btn', () => { ppParejaSal(); ppVentanaPareja(); }));
    ppBotonVolver(t, ppParejaSal, { tema: 'duelos' });
  }, fin === 'ganada' ? 1400 : 900);
}
// un toque en el lienzo (lo llama js/principal.js): la X, una frase o una burbuja
function ppParejaToque(lx, ly) {
  const P = PP_PAREJA; if (!P || !P.T) return;
  if (Math.hypot(lx - PP_PAREJA_X.x, ly - PP_PAREJA_X.y) <= PP_PAREJA_X.r + 8) { play('select'); ppParejaSalPregunta(); return; }
  if (P.fin) return;
  const k = PP_PAREJA_R.FRASES.findIndex((f, j) => { const b = ppParejaFrase(j); return Math.abs(lx - b.x) <= b.w / 2 && Math.abs(ly - b.y) <= b.h / 2; });
  if (k >= 0) { ppParejaDi(k); return; }
  const i = ppCeldaEn(ppGeom(P.T.n), lx, ly);
  if (i >= 0 && P.T.mask[i]) { ppLolaToque(); P.sesion.toca(i); }
}
function ppParejaDi(k) {
  const P = PP_PAREJA; if (Date.now() - P.ultimaFrase < 2000) return;
  P.ultimaFrase = Date.now(); P.sesion.frase(k); play('select'); ppFlota(tr(PP_PAREJA_R.FRASES[k]), 150, 250, '#ff4f9a');
}
/* ---------- dibujo ---------- */
function ppPintaPareja(c, t) {
  const P = PP_PAREJA, v = P.sesion.vista();
  ppPintaFondo(c, ppFondoDeNivel(P.T.d), t, 0);
  ppPintaTablero(c, P.T, t);
  ppParejaPintaCabecera(c, P, v);
  ppParejaPintaPie(c, P);
  ppPintaEfectos(c, t);
}
function ppParejaPintaCara(c, x, y, color, activa, nombre) {
  c.save(); c.globalAlpha = activa ? 1 : 0.55;
  c.fillStyle = color; c.lineWidth = 7; c.strokeStyle = activa ? '#ffc21f' : '#fff';
  c.beginPath(); c.arc(x, y, 34, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#3a1630';
  for (const lado of [-12, 12]) { c.beginPath(); c.ellipse(x + lado, y - 6, 5, 7, 0, 0, Math.PI * 2); c.fill(); }
  c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = '#3a1630'; c.beginPath(); c.arc(x, y + 7, 9, 0.2, Math.PI - 0.2); c.stroke();
  c.restore();
  ppTextoCabe(c, nombre, x, y + 54, 22, 130, '#fff', '#7a3a7a');
}
function ppParejaPintaCabecera(c, P, v) {
  c.save(); c.fillStyle = '#fffaf0'; c.strokeStyle = '#f28ab2'; c.lineWidth = 5;
  c.beginPath(); c.roundRect(14, 14, 512, 142, 26); c.fill(); c.stroke(); c.restore();
  ppParejaPintaCara(c, 90, 62, '#ff6f9f', v.miTurno && !P.fin, tr('Tú'));
  ppParejaPintaCara(c, 420, 76, '#4fc3ea', !v.miTurno && !P.fin, P.frase && Date.now() < P.frase.hasta ? tr(P.frase.texto) : P.pareja);
  ppTexto(c, tr('Quedan'), 255, 52, 24, '#4a2340', 'center', '#fff');
  ppTexto(c, String(Math.max(0, P.T.limite - P.T.toques)), 255, 100, 54, '#d6336c', 'center', '#fff');
  ppParejaPintaX(c);
  if (P.fin) return;
  const y = Math.min(166, ppGeom(P.T.n).y - 58);
  c.save(); c.fillStyle = v.miTurno ? '#ffc21f' : '#bfe9ff'; c.strokeStyle = v.miTurno ? '#c27a00' : '#2380bd'; c.lineWidth = 4;
  c.beginPath(); c.roundRect(54, y, 432, 46, 23); c.fill(); c.stroke(); c.restore();
  ppTextoCabe(c, v.miTurno ? tr('¡TU TURNO! {n} segundos', { n: v.quedan }) : tr('Le toca a tu pareja'), 270, y + 24, 27, 410, '#4a2340', '#fff');
}
function ppParejaPintaX(c) {
  const { x, y, r } = PP_PAREJA_X;
  c.save(); c.fillStyle = '#3f9fe0'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 9, y - 9); c.lineTo(x + 9, y + 9); c.moveTo(x + 9, y - 9); c.lineTo(x - 9, y + 9); c.stroke(); c.restore();
}
// las tres frases rápidas, abajo
function ppParejaPintaPie(c, P) {
  if (P.fin) return;
  PP_PAREJA_R.FRASES.forEach((f, k) => {
    const b = ppParejaFrase(k);
    c.save(); c.fillStyle = '#fff'; c.strokeStyle = '#ff5c8f'; c.lineWidth = 5; c.beginPath(); c.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 26); c.fill(); c.stroke(); c.restore();
    ppTextoCabe(c, tr(f), b.x, b.y + 2, 26, b.w - 20, '#c22a5e', '#fff');
  });
}
hook('pp-ir-a', p => { if (p !== 'pareja' && ppParejaJugando()) ppParejaDejar(); });
// el puerto del modo en pareja (js/comun/pantallas/modos.js)
PP_MODOS.apunta('pareja', {
  tablero: () => PP_PAREJA && PP_PAREJA.T,
  estado: () => ({ fin: PP_PAREJA && PP_PAREJA.fin, empezado: true }),
  salir: () => ppParejaSalPregunta(),
  textoSalir: () => tr('Salir'),
  invitar: () => ppParejaInvita(),
});
