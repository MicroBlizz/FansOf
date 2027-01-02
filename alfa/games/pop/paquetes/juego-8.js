// Fans Of · paquete games/pop/paquetes/juego-8.js (construir, ADR 276): 48 archivos; la tabla de líneas va en games/pop/paquetes/juego-8.js.lineas.json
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

;
// Fans of Pop · MEMORIA (fase 4 de la propuesta, 30-10-2026): el «Simón dice» del pop-it. Las burbujas se hunden en orden, cada
// una con su nota, y hay que repetir la melodía tocándolas igual. Cada ronda añade una burbuja más y la melodía va un poco más
// deprisa. Un fallo acaba la partida.
// Tarea #141 (fase 1, ADR 215): antes de jugar se elige el MUNDO (su fondo, su estilo y su instrumento: js/modos/memoria/memoria-elige.js) y la
// DIFICULTAD (Fácil, Normal o Difícil); el tablero CRECE con las rondas (3x3, 4x4 y la forma del mundo). Las reglas puras están en
// js/modos/memoria/memoria-reglas.js (PP_MEM_R) y los instrumentos en js/modos/memoria/memoria-instrumentos.js.
// Se juega gratis (no gasta corazones) y guarda el récord de cada dificultad (Normal en SAVE.memoria.record, el de la clasificación;
// Fácil y Difícil en SAVE.memoria.records). Premio diario en monedas según la ronda a la que llegues (PP_CFG.memoria): cada día se
// cobra solo lo que mejora tu mejor ronda de HOY, así repetir no da monedas sin fin.
// Fase 2 (ADR 216, js/modos/memoria/memoria-ayudas.js): tras fallar se puede SEGUIR una vez (monedas o anuncio; tarea 419) y en tu turno hay «Repetir melodía»
// (monedas, contadas); una partida `limpio` no tiene ninguna de las dos.
// El reloj de la melodía avanza con el bucle (ppMemAvanza), no con setTimeout: así la pausa la congela de verdad.
'use strict';
let PP_MEM = null;   // { T, mundo, aj (ajustes de la dificultad), limpio, reto (el reto del día: { dia, azar, mejor, monedas, nuevo } o null), azar, seguido, pistas, pistaRonda, cobro, sec: [], paso, fase: 'mira' | 'toca' | 'bien' | 'fin', reloj, sigue, espera, luces: {i: segundos}, brillos: {i: 0..1} }
// la nota de la burbuja i del tablero T: de grave (arriba a la izquierda) a aguda (abajo a la derecha), en la pentatónica
const ppMemNota = (T, i) => PP_MEM_R.nota(PP_MEM_R.puesto(T.mask, i), T.mask.reduce((a, v) => a + v, 0));
// el tablero de la ronda r en el mundo m (con su estilo: T.d.mundo)
function ppMemTablero(m, r) {
  const C = PP_CFG.memoria, { lado, mask } = PP_MEM_R.mascara(PP_MEM_R.formaDe(C, PP_FORMAS, PP_FORMAS_MUNDO, m, r));
  return ppNuevoTablero({ g: 0, mundo: m, lado, mask, need: mask.slice(), opt: [], limite: 99, amigos: 0, jefe: false }, { equipo: [] });
}
// `limpio`: sin seguir ni repetir melodía (para un duelo contra gente). `reto`: el reto del día (js/modos/memoria/reto-dia.js), { dia, azar }: la
// melodía sale de su azar con semilla (la misma para todos), siempre limpio, y al acabar cobra el reto y no el Memoria de siempre
function ppNuevaMemoria(mundo = SAVE.memoria.mundo || 0, dif = SAVE.memoria.dif, { limpio = false, reto = null } = {}) {
  if (PP_CARGA.espera(PP_CARGA.deMundo(mundo), () => ppNuevaMemoria(mundo, dif, { limpio, reto }))) return;   // fondo, flotantes y burbujas de su mundo (js/comun/partida/carga-dibujos.js)
  const T = ppMemTablero(mundo, 1);
  PP_MEM = { T, mundo, aj: PP_MEM_R.ajustesDe(PP_CFG.memoria, dif), limpio: limpio || !!reto, reto, azar: reto ? reto.azar : Math.random, seguido: false, ayudaEn: 0, pistas: 0, pistaRonda: 0, cobro: null, sec: [], paso: 0, fase: 'bien', reloj: 0.9, sigue: 0, espera: 0, luces: {}, brillos: {} };
  PP_MEM.cancion = PP_CANCION_R.deMundo(mundo); PP_MEM.cNota = 0;
  ppIrA('memoria'); ppFxEntraSala(T);
  ppTutorial(PP_MEM.aj.luces ? 'memoria' : 'memoriaDificil');   // sin luces (Difícil) no se ve hundirse: Lola lo explica (tarea 423)
  ppMemRonda();
}
// una ronda nueva: si toca, el tablero crece (la melodía pasa a las burbujas del mismo sitio); luego una burbuja más (nunca la
// misma dos veces seguidas, que no se ve) y Lola la enseña
function ppMemRonda() {
  const M = PP_MEM, r = M.sec.length + 1;
  let respiro = M.sec.length ? 0.7 : 1.1;   // un respiro antes de empezar a enseñar
  if (M.reto && M.sec.length) PP_RETO.ronda(M, M.sec.length);   // en el reto, cada ronda superada ya cuenta (js/modos/memoria/reto-dia.js)
  if (M.sec.length && PP_MEM_R.crece(PP_CFG.memoria, r)) { ppMemCrece(r); respiro = 1.6; }
  M.sec.push(PP_MEM_R.elige(M.T.mask, M.sec[M.sec.length - 1], M.azar())); M.paso = 0; M.sigue = 0; M.fase = 'mira';
  M.reloj = respiro;
}
// el tablero crece: uno nuevo, la melodía en su sitio y un aviso
function ppMemCrece(r) {
  const M = PP_MEM, viejo = M.T.n;
  M.T = ppMemTablero(M.mundo, r); M.luces = {}; M.brillos = {};
  M.sec = PP_MEM_R.traduce(M.sec, viejo, M.T.mask, M.T.n);
  ppFxEntraSala(M.T); play('ppSala');
  ppFlota(tr('¡El tablero crece!'), 270, ppGeom(M.T.n).y - 30, '#ffd64a');
}
// una burbuja de la melodía: suena su nota con el instrumento del mundo y, si `ver`, se hunde (pop) y brilla; vuelve a subir sola
function ppMemLuz(i, dur, ver = true, hz = 0) {
  const M = PP_MEM, T = M.T;
  ppInstrumento(PP_MEM_R.instrumento(PP_CFG.memoria, M.mundo), hz || ppMemNota(T, i), 0.13);
  if (!ver) return;   // Difícil: la melodía solo se oye
  ppPlop(PP_PENTA[i % PP_PENTA.length]);
  T.up[i] = 0; M.luces[i] = dur; M.brillos[i] = 1;
  PP_FX.celdas[i] = { t: 0, dir: 'pop', demora: 0 };
  ppVibra(10);
  const [cx, cy] = ppCentro(ppGeom(T.n), i);
  for (let k = 0; k < 6; k++) { const a = rand(0, Math.PI * 2), v = rand(70, 200); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rand(3, 6), t: 0, vida: rand(0.3, 0.5), col: ppColorBurbuja(i, T.n, 10) }); }
}
// las luces y los brillos se apagan con el tiempo
function ppMemApaga(M, dt) {
  for (const k in M.brillos) M.brillos[k] = Math.max(0, M.brillos[k] - dt * 2.2);
  for (const k in M.luces) {
    M.luces[k] -= dt;
    if (M.luces[k] <= 0) { delete M.luces[k]; M.T.up[k] = 1; PP_FX.celdas[k] = { t: 0, dir: 'sube', demora: 0 }; }
  }
}
// el reloj de la melodía (lo llama el bucle si no hay pausa)
function ppMemAvanza(dt) {
  const M = PP_MEM; if (!M) return;
  ppMemApaga(M, dt);
  if (M.fase === 'mira') ppMemEnsena(M, dt);
  else if (M.fase === 'toca') ppMemDuda(M, dt);
  else if (M.fase === 'bien') { M.reloj -= dt; if (M.reloj <= 0 && M.sec.length) ppMemRonda(); }
  ppMemPistaBoton();   // «Repetir melodía» sale y se va con tu turno (js/modos/memoria/memoria-ayudas.js)
}
// Lola enseña la melodía, una burbuja cada paso
function ppMemEnsena(M, dt) {
  M.reloj -= dt; if (M.reloj > 0) return;
  const p = PP_MEM_R.paso(PP_CFG.memoria, M.aj.id, M.sec.length);
  if (M.sigue < M.sec.length) { ppMemLuz(M.sec[M.sigue], p * 0.6, M.aj.luces); M.sigue++; M.reloj = p; }
  else { M.fase = 'toca'; M.paso = 0; M.espera = 0; }
}
// Fácil: si dudas demasiado, la buena brilla un momento; en el reto, cuenta para el combo
function ppMemDuda(M, dt) {
  M.espera += dt;
  if (M.reto) PP_RETO_COMBO.duda(M);   // en el reto, pararte corta el combo (js/modos/memoria/reto-combo.js)
  if (PP_MEM_R.tocaPista(M.aj, M.espera)) { M.brillos[M.sec[M.paso]] = 1; M.espera = 0; }
}
// tu toque: la siguiente de la melodía o se acaba
function ppMemToque(i) {
  const M = PP_MEM; if (!M || M.fase !== 'toca' || i < 0 || !M.T.mask[i]) return;
  ppLolaToque(); M.espera = 0;
  if (i !== M.sec[M.paso]) { ppMemFin(i); return; }
  ppMemLuz(i, 0.22, true, PP_CANCION_R.nota(M.cancion, M.cNota++)); M.paso++;   // lo que aciertas toca la siguiente nota de la canción del mundo
  if (M.paso === M.sec.length) {
    M.fase = 'bien'; M.reloj = 1.0; ppMemPistaBoton();
    const [cx] = ppCentro(ppGeom(M.T.n), i);
    ppFlota(M.sec.length % 5 === 0 ? tr('¡Increíble!') : tr('¡Bien!'), cx > 270 ? 340 : 200, ppGeom(M.T.n).y - 30, '#ffd64a');
    setTimeout(() => { if (PP_MEM === M) play('ppSala'); }, 250);
  }
}
// el récord de la dificultad y las monedas de hoy al acabar con `rondas`. Se cobra en cada fallo (si sales en la ventana de seguir no
// pierdes nada) y M.cobro lleva la suma de la partida: la partida cuenta una vez y las monedas solo pagan lo que mejora
function ppMemCobra(M, rondas) {
  const S = SAVE.memoria, C = PP_CFG.memoria, r = PP_MEM_R.conRecord(S, M.aj.id, rondas);
  Object.assign(S, r.cambios, PP_MEM_R.conMarca(S, M.aj.id, PP_MEM_R.rondasLimpias(M, rondas)));   // al ranking, solo sin ayudas (tarea 439)
  if (!M.cobro) S.partidas++;
  // el premio de hoy: solo lo que mejora tu mejor ronda del día, hasta el tope
  if (S.dia !== ppHoy()) { S.dia = ppHoy(); S.hoy = 0; }
  const cobra = n => Math.min(C.tope, n * C.porRonda);
  const monedas = Math.max(0, cobra(rondas) - cobra(S.hoy));
  if (rondas > S.hoy) S.hoy = rondas;
  SAVE.monedas += monedas;
  ppGuarda(); ppSubeMarcas();
  M.cobro = PP_MEM_R.sumaCobro(M.cobro, { nuevo: r.nuevo, monedas, lleno: cobra(S.hoy) >= C.tope });
  return M.cobro;
}
// un fallo: la burbuja buena parpadea para que veas cuál era, y sale la ventana de seguir (una vez por partida) o el resultado
function ppMemFin(mala) {
  const M = PP_MEM; M.fase = 'fin'; ppMemPistaBoton();
  M.brillos[M.sec[M.paso]] = 1; M.falla = mala;
  PP_FX.temblor = Math.max(PP_FX.temblor, 0.5); ppVibra([30, 40, 30]);
  play('ppDano');
  const rondas = M.sec.length - 1;
  if (M.reto) { setTimeout(() => { if (PP_MEM === M) PP_RETO.fin(M, rondas); }, 1300); return; }   // el reto cobra lo suyo (js/modos/memoria/reto-dia.js)
  const cobro = ppMemCobra(M, rondas);
  setTimeout(() => {
    if (PP_MEM !== M) return;
    if (PP_MEM_R.puedeSeguir(M, PP_CFG.memoria)) ppMemOfreceSeguir(M, rondas); else ppMemResultado(M, rondas, cobro);
  }, 1300);
}
// la ventana del resultado
function ppMemResultado(M, rondas, { nuevo, monedas, lleno }) {
  const S = SAVE.memoria, record = nuevo && rondas > 0;
  if (record) play('ppVictoria');
  const premio = monedas ? `<p class="pp-premio">+${ppMonedasHtml(monedas)}</p>`
    : lleno ? `<p class="pp-sub">${tr('Hoy ya tienes todas las monedas de Memoria. ¡Vuelve mañana!')}</p>`
      : rondas ? `<p class="pp-sub">${tr('Pasa de la ronda {n} y ganas más monedas.', { n: S.hoy })}</p>` : '';
  const t = ppAbre(`<h2>${record ? tr('¡Récord nuevo!') : tr('¡Uy, esa no era!')}</h2>
    <p class="pp-sub">${rondas === 1 ? tr('Has repetido 1 melodía.') : tr('Has repetido {n} melodías.', { n: rondas })}</p>
    ${premio}
    <p class="pp-sub">${tr('Tu récord en {dif}: {n}', { dif: tr(PP_MEM_DIF_NOMBRE[M.aj.id]), n: PP_MEM_R.recordDe(S, M.aj.id) })}</p>${ppMemNotaRanking(M, rondas)}`);
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', () => { ppCierra(); ppNuevaMemoria(M.mundo, M.aj.id); }));
  t.appendChild(ppBoton(tr('Cambiar tablero'), 'pp-btn2 pp-sec', () => { ppCierra(); ppEligeMemoria(); }));
  t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-azul', () => { ppCierra(); ppSalMemoria(); }));
}
// si hubo ayudas en Normal (la que va al ranking), se dice que esas rondas no suben (tarea 439)
const ppMemNotaRanking = (M, rondas) => (PP_MEM_R.dificultad(M.aj.id) === 'normal' && PP_MEM_R.rondasLimpias(M, rondas) < rondas
  ? `<p class="pp-sub"><small>${tr('Las rondas con ayuda no suben al ranking.')}</small></p>` : '');
function ppSalMemoria() { PP_MEM = null; ppIrA('titulo'); }
/* ---------- dibujo ---------- */
function ppPintaMemoria(c, t) {
  const M = PP_MEM, T = M.T, g = ppGeom(T.n), MD = PP_MEDIDOR;   // el medidor por partes del panel DEV (js/comun/dibujo/medidor-partes.js)
  c.save(); if (PP_FX.temblor > 0) c.translate(rand(-1, 1) * PP_FX.temblor * 5, rand(-1, 1) * PP_FX.temblor * 5);
  if (MD.pinta('fondo')) ppPintaFondo(c, PP_MUNDOS[M.mundo].fondo, t);
  MD.marca('fondo');
  if (MD.pinta('marcador')) ppMemPintaCabecera(c, M);
  MD.marca('marcador');
  if (MD.pinta('efectos')) ppMemPintaBrillos(c, M, g);   // los halos de las que suenan, con los efectos
  MD.marca('efectos');
  ppPintaTablero(c, T, t);   // marca él la bandeja, las burbujas y la arcoíris
  if (M.fase === 'fin') {
    const parpa = Math.sin(t * 14) > 0;
    const [bx, by] = ppCentro(g, M.sec[M.paso]);
    c.save(); c.lineWidth = 7; c.strokeStyle = parpa ? '#ffd64a' : '#fff'; c.beginPath(); c.arc(bx, by, g.celda * 0.46, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  if (MD.pinta('marcador')) ppMemPintaPie(c, M, g);
  MD.marca('marcador');
  if (MD.pinta('efectos')) ppPintaEfectos(c, t);
  MD.marca('efectos');
  c.restore();
}
// arriba: la ronda, el récord de esta dificultad y qué toca hacer
function ppMemPintaCabecera(c, M) {
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.roundRect(20, 18, 500, 170, 24); c.fill();
  ppBarraRecursos(c, 'memoria', 270, 54);   // arriba y centrada, la barra de monedas y perlas (tarea #373, js/comun/pantallas/barra-recursos.js); la pausa, a su derecha
  ppTitulo(c, M.reto ? tr('RETO DEL DÍA') : tr('MEMORIA'), 270, 118, 44);
  ppTexto(c, tr('Ronda {n}', { n: M.sec.length }), 140, 164, 28, '#fff', 'center', '#c43a84');
  const marca = M.reto ? tr('Hoy: {n}', { n: M.reto.mejor }) : tr('Récord: {n}', { n: PP_MEM_R.recordDe(SAVE.memoria, M.aj.id) });
  ppTexto(c, marca, 400, 164, 28, '#fff', 'center', '#3a6ab8');
  if (M.reto) PP_RETO_COMBO.pinta(c, M);   // la chapa del combo y su barrita (js/modos/memoria/reto-combo.js)
}
// el halo de cada burbuja que suena (y la buena que parpadea al fallar o como pista)
function ppMemPintaBrillos(c, M, g) {
  for (const k in M.brillos) {
    const b = M.brillos[k]; if (b <= 0.01) continue;
    const [cx, cy] = ppCentro(g, +k);
    c.save(); c.globalAlpha = b * 0.75; c.fillStyle = ppColorBurbuja(+k, M.T.n, 30);
    c.beginPath(); c.arc(cx, cy, g.celda * (0.5 + (1 - b) * 0.25), 0, Math.PI * 2); c.fill(); c.restore();
  }
}
// abajo: qué hacer ahora, y los puntitos de la melodía (cuántas llevas)
function ppMemPintaPie(c, M, g) {
  const txt = { mira: M.aj.luces ? tr('Mira y escucha…') : tr('Escucha bien…'), toca: tr('¡Te toca! Repite la melodía'), bien: tr('¡Muy bien!') }[M.fase] || tr('¡Uy! Era esta');
  ppTexto(c, txt, 270, g.y + g.lado + 56, 30, M.fase === 'toca' ? '#ffd64a' : '#fff', 'center', '#c43a84');
  const n = M.sec.length, paso = Math.min(22, 440 / Math.max(1, n)), x0 = 270 - ((n - 1) * paso) / 2, y = g.y + g.lado + 100;
  for (let k = 0; k < n; k++) {
    const hecho = M.fase === 'toca' ? k < M.paso : M.fase === 'mira' ? k < M.sigue : M.fase === 'bien';
    c.beginPath(); c.arc(x0 + k * paso, y, Math.min(8, paso * 0.38), 0, Math.PI * 2);
    c.fillStyle = hecho ? '#ffd64a' : 'rgba(255,255,255,0.75)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c43a84'; c.stroke();
  }
}
// el puerto del modo Memoria (js/comun/pantallas/modos.js): su tablero y cómo va (no se gana ni se pierde: acaba), su botón de salir de la
// pausa y el ranking del reto del día (js/modos/memoria/reto-dia.js) para la ventana del ranking
PP_MODOS.apunta('memoria', {
  tablero: () => PP_MEM && PP_MEM.T,
  estado: () => ({ fin: PP_MEM.fase === 'fin' ? 'fin' : null, empezado: true }),
  salir: () => ppSalMemoria(),
  textoSalir: () => tr('Salir de Memoria'),
  rankingDelDia: dia => PP_RETO.ranking(dia),
});
hook('pp-pantalla', () => { ppMemPistaBoton(); });   // al cambiar de pantalla, la pista de Memoria sale o se esconde (js/modos/memoria/memoria-ayudas.js)

;
// Fans of Pop · MEMORIA, LAS AYUDAS (tarea #141 fase 2, ADR 216): la ventana «¡Casi!» para SEGUIR tras fallar (una vez por partida,
// con monedas o viendo un anuncio; la misma ronda se enseña otra vez) y el botón «Repetir melodía» de tu turno (#pp-mem-pista, bajo el
// tablero: con monedas, una vez por ronda y PP_CFG.memoria.pista.porPartida por partida; en Difícil se repite solo el sonido, como la
// melodía). Cuándo se puede cada cosa lo dicen las reglas (PP_MEM_R, js/modos/memoria/memoria-reglas.js); una partida `limpio` no tiene ninguna.
// Las dos se pagan con monedas, nunca con perlas (Pepins, tarea 419): se cobran con ppCobra (js/comun/tienda/monedero.js); si no llegan, SEGUIR sale
// apagado con lo que falta (ppBotonPrecio) y «Repetir melodía» lo dice al tocarlo. El anuncio es voluntario (ppVerAnuncio).
'use strict';
/* ---------- seguir tras fallar ---------- */
// el fallo ya está cobrado (ppMemCobra): «Terminar» enseña el resultado con lo que lleva la partida
function ppMemOfreceSeguir(M, rondas) {
  if (PP_MEM !== M) return;
  const t = ppAbre(`<h2>${tr('¡Casi!')}</h2><p class="pp-sub">${tr('Sigue en la ronda {n}: Lola te repite la melodía.', { n: M.sec.length })}</p>
    <p class="pp-sub">${tr('Solo una vez por partida.')}${PP_MEM_R.dificultad(M.aj.id) === 'normal' ? ' ' + tr('Lo que hagas al seguir no sube al ranking.') : ''}</p><p class="pp-sub">${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas || 0, 26)}</p>`);
  t.appendChild(ppBotonPrecio(tr('SEGUIR'), PP_CFG.memoria.seguir.monedas, 'pp-btn', () => ppMemSigueConMonedas(M)));
  if (ppHayAnuncios()) t.appendChild(ppMemBotonAnuncio(M));
  t.appendChild(ppBoton(tr('Terminar'), 'pp-btn2 pp-azul', () => ppMemResultado(M, rondas, M.cobro)));
}
// se apaga al primer toque (un doble toque no abre dos anuncios); si no se ve entero, vuelve a encenderse
function ppMemBotonAnuncio(M) {
  const b = ppBoton(ppTextoAnuncio('VER ANUNCIO: SEGUIR', 'GRATIS: SEGUIR'), 'pp-btn2 pp-pago', () => {
    if (b.disabled) return;
    b.disabled = true;
    ppVerAnuncio('pop-memoria', () => ppMemSigue(M), () => { b.disabled = false; });
  });
  return b;
}
// SEGUIR pagando: se cobra solo si de verdad se puede seguir (si no, no se pierden las monedas)
function ppMemSigueConMonedas(M) {
  if (PP_MEM !== M || !PP_MEM_R.puedeSeguir(M, PP_CFG.memoria) || !ppCobra(PP_CFG.memoria.seguir.monedas)) return;
  ppMemSigue(M);
}
// la partida sigue: la burbuja buena deja de parpadear y Lola enseña otra vez la melodía de esta ronda
function ppMemSigue(M) {
  if (PP_MEM !== M || !PP_MEM_R.puedeSeguir(M, PP_CFG.memoria)) return;
  ppCierra();
  Object.assign(M, PP_MEM_R.trasSeguir(M));
  M.reloj = 1.1; M.espera = 0; M.falla = undefined; M.brillos = {};
  ppFlota(tr('¡Sigues!'), 270, ppGeom(M.T.n).y - 30, '#ffd64a'); play('ppPremio');
}
/* ---------- repetir la melodía ---------- */
// el botón sale y se va con tu turno; se repinta solo cuando cambia lo que enseña (lo llaman ppMemAvanza y ppIrA)
function ppMemPistaBoton() {
  const b = $pp('#pp-mem-pista'); if (!b) return;
  const M = PP_MEM, C = PP_CFG.memoria, ver = PP_PANT.actual === 'memoria' && !!M && PP_MEM_R.hayPista(M, C);
  const quedan = ver ? PP_MEM_R.pistasQuedan(M, C) : 0, marca = ver ? String(quedan) : '';
  b.hidden = !ver;
  if (!ver) { b.dataset.marca = ''; return; }   // al volver a salir se repinta (por si cambió el idioma o el precio en euros)
  if (b.dataset.marca === marca) return;
  b.dataset.marca = marca;
  b.innerHTML = `<span>${tr('Repetir melodía')} · ${ppMonedasHtml(C.pista.monedas, 24)}</span><small>${quedan === 1 ? tr('Te queda 1') : tr('Te quedan {n}', { n: quedan })}</small>`;
  b.onclick = () => { play('select'); ppMemPista(); };
}
// pulsar «Repetir melodía»: si no llegan las monedas, se dice cuántas faltan (las monedas no se compran: ADR 004)
function ppMemPista() {
  const M = PP_MEM, C = PP_CFG.memoria; if (!M || PP_PANT.pausa) return;
  const r = PP_MEM_R.puedePista(M, SAVE.monedas || 0, C);
  if (!r.ok && r.error === 'monedas') { ppMemFaltanMonedas(M, C.pista.monedas); return; }
  if (!r.ok || !ppCobra(C.pista.monedas)) return;
  Object.assign(M, PP_MEM_R.trasPista(M));
  M.reloj = 0.6; M.espera = 0;
  play('ppPremio'); ppMemPistaBoton();
}
// sin monedas para repetir: un aviso flotante encima del tablero con las que faltan
function ppMemFaltanMonedas(M, precio) {
  ppFlota(tr('Te faltan {n} monedas', { n: precio - (SAVE.monedas || 0) }), 270, ppGeom(M.T.n).y - 30, '#ff8fb8');
}

;
// Fans of Pop · MEMORIA, ELEGIR TABLERO Y DIFICULTAD (tarea #141 fase 1, ADR 215): la ventana que sale al tocar MEMORIA en la portada.
// Arriba, los mundos (cada uno con un dibujito de su tablero grande, su nombre y su instrumento; los que aún no has alcanzado en el
// camino, apagados con candado y el nivel en que se abren); abajo, Fácil, Normal y Difícil con su récord; y JUGAR o VOLVER.
// Lo último elegido se recuerda en SAVE.memoria.mundo y SAVE.memoria.dif. Las reglas, en js/modos/memoria/memoria-reglas.js.
'use strict';
const PP_MEM_DIF_NOMBRE = Object.freeze({ facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' });
// el nivel al que ha llegado el camino (desde 0)
const ppMemNivelCamino = () => ppNivelAbierto();   // donde empieza el mundo más alto abierto (tarea 809)
// el dibujito del tablero grande del mundo m: sus burbujas, del color de su fila
function ppMemMiniatura(m) {
  const C = PP_CFG.memoria, forma = PP_MEM_R.formaDe(C, PP_FORMAS, PP_FORMAS_MUNDO, m, C.crece.forma), n = forma.length;
  const celdas = forma.join('').split('').map((ch, i) => (ch === '#' ? `<i style="background:${ppColorBurbuja(i, n)}"></i>` : '<b></b>')).join('');
  return `<span class="pp-mem-mini" style="grid-template-columns:repeat(${n},1fr)">${celdas}</span>`;
}
// la ficha de un mundo (un botón); cerrada, con candado
function ppMemFichaMundo(m, abierto) {
  const M = PP_MUNDOS[m], im = PP_IMG[M.fondo], b = document.createElement('button');
  b.type = 'button'; b.className = 'pp-mem-mundo' + (abierto ? '' : ' pp-cerrado'); b.disabled = !abierto; b.dataset.mundo = m;
  if (im && im.src) b.style.backgroundImage = `url("${im.src}")`;
  const instr = PP_INSTRUMENTOS[PP_MEM_R.instrumento(PP_CFG.memoria, m)];
  b.innerHTML = `${ppMemMiniatura(m)}<span class="pp-mem-nom">${ppEsc(tr(M.nombre))}</span><span class="pp-mem-ins">${ppEsc(tr(instr.nombre))}</span>`
    + (abierto ? '' : `<span class="pp-candado"><i></i>${tr('Nivel {n}', { n: ppInicioMundo(m) + 1 })}</span>`);
  return b;
}
// el botón de una dificultad, con su récord
function ppMemBotonDif(id) {
  const b = ppBoton('', 'pp-btn2 pp-sec pp-mem-dif', () => {});
  b.dataset.dif = id;
  b.innerHTML = `${ppEsc(tr(PP_MEM_DIF_NOMBRE[id]))}<small>${ppEsc(tr('Récord: {n}', { n: PP_MEM_R.recordDe(SAVE.memoria, id) }))}</small>`;
  return b;
}
// marca lo elegido (el borde de la ficha y la dificultad encendida)
function ppMemMarca(t, sel) {
  t.querySelectorAll('.pp-mem-mundo').forEach(b => b.classList.toggle('pp-mem-sel', +b.dataset.mundo === sel.mundo));
  t.querySelectorAll('.pp-mem-dif').forEach(b => b.classList.toggle('pp-mem-sel', b.dataset.dif === sel.dif));
}
function ppEligeMemoria() {
  const abiertos = PP_MEM_R.abiertos(ppMemNivelCamino(), PP_MUNDOS.map(M => M.niveles));
  if (PP_CARGA.espera(PP_CARGA.deFondos(PP_MUNDOS.filter((M, m) => abiertos[m]).map(M => M.fondo)), ppEligeMemoria)) return;   // la muestra de cada mundo abierto es su fondo; los cerrados, con candado, solo si ya está (js/comun/partida/carga-dibujos.js)
  const sel = { mundo: PP_MEM_R.mundoValido(SAVE.memoria.mundo || 0, abiertos), dif: PP_MEM_R.dificultad(SAVE.memoria.dif) };
  const t = ppAbre(`<h2>${tr('MEMORIA')}</h2><p class="pp-sub">${tr('Elige tablero y dificultad')}</p>`, true);
  t.classList.add('pp-mem-pantalla');   // a pantalla completa (Pepins, 25-11-2026: «sale una pantalla muy pequeña»)
  const rejilla = document.createElement('div'); rejilla.className = 'pp-mem-mundos';
  abiertos.forEach((si, m) => {
    const b = ppMemFichaMundo(m, si);
    b.onclick = () => { play('select'); sel.mundo = m; ppMemMarca(t, sel); };
    rejilla.appendChild(b);
  });
  const difs = document.createElement('div'); difs.className = 'pp-fila pp-mem-difs';
  for (const id of PP_MEM_R.DIFICULTADES) {
    const b = ppMemBotonDif(id);
    b.onclick = () => { play('select'); sel.dif = id; ppMemMarca(t, sel); };
    difs.appendChild(b);
  }
  t.appendChild(PP_RETO.tarjeta());   // el reto del día, arriba (js/modos/memoria/reto-dia.js, tarea 367)
  t.append(rejilla, difs);
  t.appendChild(ppBoton(tr('JUGAR'), 'pp-btn', () => {
    Object.assign(SAVE.memoria, { mundo: sel.mundo, dif: sel.dif }); ppGuarda();
    ppCierra(); ppNuevaMemoria(sel.mundo, sel.dif);
  }));
  ppBotonVolver(t, () => { ppCierra(); if (PP_MEM) ppSalMemoria(); }, { tema: 'memoria' });
  ppMemMarca(t, sel);
  const elegida = rejilla.querySelector('.pp-mem-sel'); if (elegida && elegida.scrollIntoView) elegida.scrollIntoView({ block: 'nearest' });
}

;
// Fans of Pop · EL RETO DEL DÍA, LAS REGLAS (dominio; tarea 367, ADR 226): cada día, la misma melodía de Memoria para todos (la semilla
// sale del día), en el mundo del día, en Normal y sin ayudas. 3 intentos al día (PP_CFG.reto): el primero gratis y los otros pagando
// (perlas o un anuncio); al ranking del día solo sube tu mejor ronda en el intento gratis (tarea 439: pagar no da puesto). Monedas por jugar: solo lo que mejora tu mejor de
// hoy, hasta un tope. Funciones puras sobre lo que se les pasa (el día 'AAAA-MM-DD', lo guardado, PP_CFG.reto): sin reloj, azar, SAVE
// ni dibujo. Lo usan js/modos/memoria/reto-dia.js y js/modos/memoria/memoria.js.
// El estado de hoy: { dia, jugados (intentos empezados), mejor (la mejor ronda de hoy), gratis (la mejor del intento gratis, la del
// ranking; en lo guardado antes de la tarea 439, lo ya subido), subido (la que ya tiene el servidor),
// cobradas (las monedas del reto ya pagadas hoy; null en lo guardado antes del combo, tarea 395: entonces salen de `mejor`) }.
'use strict';
const PP_RETO_R = (() => {
  const DIA = /^\d{4}-\d{2}-\d{2}$/;
  const MS_DIA = 86400000;
  const ok = x => Object.freeze({ ok: true, ...x });
  const error = motivo => Object.freeze({ ok: false, error: motivo });
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const diaValido = d => typeof d === 'string' && DIA.test(d) && !Number.isNaN(Date.parse(d));

  // la semilla del día: un número de 32 bits sacado del texto del día (FNV-1a), el mismo en todos los móviles
  function semilla(dia) {
    let h = 0x811c9dc5;
    for (const ch of 'pop-reto:' + dia) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  // el mundo del día (de 0 a n-1): un día tras otro se pasa por todos, también por los que aún no has abierto
  const mundo = (dia, n) => {
    const d = Math.round(Date.parse(dia) / MS_DIA);
    return ((d % n) + n) % n;
  };

  // el estado de hoy: lo guardado si es de hoy; si es de otro día o no vale, uno nuevo
  function deHoy(guardado, dia) {
    const g = guardado && typeof guardado === 'object' && guardado.dia === dia ? guardado : {};
    const mejor = entero(g.mejor);
    const cobradas = Number.isFinite(g.cobradas) ? entero(g.cobradas) : null;
    const gratis = Math.min(mejor, entero(g.gratis ?? g.subido));
    return Object.freeze({ dia, jugados: entero(g.jugados), mejor, gratis, subido: Math.min(gratis, entero(g.subido)), cobradas });
  }
  const quedan = (e, cfg) => Math.max(0, cfg.intentos - e.jugados);
  // cómo es el siguiente intento: 'gratis' o 'pago' (con sus perlas); sin ninguno, el fallo 'agotado'
  function siguiente(e, cfg) {
    if (e.jugados < cfg.gratis) return ok({ como: 'gratis' });
    if (e.jugados < cfg.intentos) return ok({ como: 'pago', perlas: cfg.perlas });
    return error('agotado');
  }
  // empezar un intento pagado con `pago` ('perlas' o 'anuncio'; el gratis no lo mira). Fallos: dia, agotado, pago
  function empieza(e, cfg, pago) {
    if (!diaValido(e.dia)) return error('dia');
    const s = siguiente(e, cfg);
    if (!s.ok) return s;
    if (s.como === 'pago' && pago !== 'perlas' && pago !== 'anuncio') return error('pago');
    return ok({ como: s.como, estado: Object.freeze({ ...e, jugados: e.jugados + 1 }) });
  }
  // acabar (o seguir) un intento con `rondas` superadas que suman `puntos` monedas (con su combo, js/modos/memoria/reto-combo-reglas.js; sin combo, 2 por
  // ronda): la mejor ronda de hoy y las monedas, que solo pagan lo que mejora tu mejor intento de hoy, hasta el tope. `puntua`: si es el
  // intento gratis, el único que cuenta para el ranking
  function acaba(e, cfg, rondas, puntos = entero(rondas) * cfg.porRonda, puntua = true) {
    const r = entero(rondas), mejor = Math.max(e.mejor, r), gratis = puntua ? Math.max(e.gratis, r) : e.gratis;
    const ya = e.cobradas ?? Math.min(cfg.tope, e.mejor * cfg.porRonda), vale = Math.min(cfg.tope, entero(puntos));
    const cobradas = Math.max(ya, vale);
    return ok({ estado: Object.freeze({ ...e, mejor, gratis, cobradas }), nuevo: r > e.mejor, monedas: cobradas - ya, lleno: cobradas >= cfg.tope });
  }
  // ¿falta subir la del ranking (la del intento gratis) al servidor? Y el estado cuando ya la tiene (o cuando no la quiere: no se vuelve
  // a intentar)
  const pendiente = e => e.gratis > e.subido;
  const trasSubir = (e, rondas) => Object.freeze({ ...e, subido: Math.max(e.subido, Math.min(e.gratis, entero(rondas))) });

  return Object.freeze({ semilla, mundo, diaValido, deHoy, quedan, siguiente, empieza, acaba, pendiente, trasSubir });
})();

;
// Fans of Pop · EL RETO DEL DÍA, EL SERVIDOR (tarea 367, ADR 226; servidor/197-pop-reto-del-dia.sql). Por puertos, sin globales ni DOM:
// · sube(dia, rondas): tu mejor ronda de hoy (pop_reto_marca; el servidor se queda con la mayor) → { ok, puesto, total }.
// · ranking(dia): el ranking de ese día (pop_reto_ranking) → { ok, lista: [los 50 primeros], yo, total }.
// Puertos: rpc(nombre, args) (como CUENTA.rpc) y hay() (¿hay cuenta?). Los fallos son resultados con nombre: sin_cuenta, sin_red y
// no_vale (el servidor no la quiere: día fuera de plazo o marca imposible; no se reintenta).
'use strict';
const PP_RETO_SERVIDOR = Object.freeze({
  crea({ rpc, hay }) {
    const error = motivo => Object.freeze({ ok: false, error: motivo });
    const motivo = e => { const m = String(e && (e.message || e)); return /marca_imposible|dia_no_vale/.test(m) ? 'no_vale' : /sin_sesion/.test(m) ? 'sin_cuenta' : 'sin_red'; };
    async function sube(dia, rondas) {
      if (!hay()) return error('sin_cuenta');
      try {
        const d = (await rpc('pop_reto_marca', { p_dia: dia, p_rondas: rondas })) || {};
        return Object.freeze({ ok: true, puesto: d.puesto || 0, total: d.total || 0 });
      } catch (e) { return error(motivo(e)); }
    }
    async function ranking(dia) {
      if (!hay()) return error('sin_cuenta');
      try {
        const d = (await rpc('pop_reto_ranking', { p_dia: dia })) || {};
        return Object.freeze({ ok: true, lista: d.lista || [], yo: d.yo || null, total: d.total || 0 });
      } catch (e) { return error(motivo(e)); }
    }
    return Object.freeze({ sube, ranking });
  },
});

;
// Fans of Pop · las reglas del COMBO y las FASES del reto del día (dominio; tarea 395, ADR 231). El combo empieza en x1 y sube uno (hasta
// `max`) por cada ronda que repites sin quedarte parado más de `duda` segundos entre nota y nota (también antes de la primera); si te
// paras, vuelve a x1 al momento. Cada ronda paga `porRonda` monedas por su combo. Las fases son bloques de `fase` rondas, solo un aviso.
// Funciones puras sobre lo que se les pasa (el combo, los segundos parado, PP_CFG.reto): sin reloj, azar, SAVE ni dibujo. Lo usa js/modos/memoria/reto-dia.js.
'use strict';
const PP_COMBO_R = (() => {
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  // un combo válido: de 1 a max
  const normal = (combo, cfg) => Math.min(cfg.combo.max, Math.max(1, entero(combo)));
  // ¿te has parado demasiado? (`espera`: segundos desde tu último toque o desde que te toca)
  const dudo = (espera, cfg) => Number.isFinite(espera) && espera > cfg.combo.duda;
  // la barrita: lo que queda de 1 (llena, acabas de tocar) a 0 (te has parado demasiado)
  const barra = (espera, cfg) => (Number.isFinite(espera) ? Math.min(1, Math.max(0, 1 - espera / cfg.combo.duda)) : 1);
  // las monedas de una ronda con ese combo
  const paga = (combo, cfg) => cfg.porRonda * normal(combo, cfg);
  // el combo de la ronda siguiente: si dudaste, x1; si no, uno más (hasta max)
  const sigue = (combo, cfg, dudaste) => (dudaste ? 1 : Math.min(cfg.combo.max, normal(combo, cfg) + 1));
  // la fase en la que estás tras `rondas` superadas (la 1 hasta que pasas las primeras `fase`), y si con esa ronda empieza una nueva
  const fase = (rondas, cfg) => Math.floor(entero(rondas) / cfg.fase) + 1;
  const empiezaFase = (rondas, cfg) => entero(rondas) > 0 && entero(rondas) % cfg.fase === 0;

  return Object.freeze({ normal, dudo, barra, paga, sigue, fase, empiezaFase });
})();

;
// Fans of Pop · el COMBO y las FASES del reto del día en la partida (tarea 395, ADR 231; reglas en js/modos/memoria/reto-combo-reglas.js). Todo en PP_RETO_COMBO:
// · nuevo(): lo de una partida del reto (va en M.reto): el combo (x1), si ya dudaste en esta ronda y cuántas rondas se han contado.
// · duda(M): cada fotograma de tu turno (js/modos/memoria/memoria.js): si te paras más de la cuenta, el combo vuelve a x1 al momento.
// · cuenta(M, rondas): al superar una ronda, sus monedas con el combo que llevas y el combo de la siguiente; avisa al empezar una fase.
//   Cuenta cada ronda una sola vez (al fallar, js/modos/memoria/reto-dia.js vuelve a mirar la última).
// · pinta(c, M): arriba, la chapa del combo (x1 a x3) y la barrita que se vacía mientras dudas, con la fase en la que estás (a la derecha del título).
'use strict';
const PP_RETO_COMBO = (() => {
  const C = () => PP_CFG.reto;
  const COLOR = ['#ffb43a', '#ff8a1f', '#ff4d2e'];   // la chapa: naranja claro (x1), naranja (x2) y rojo fuego (x3)
  const nuevo = () => ({ combo: 1, dudo: false, hechas: 0, puntos: 0 });

  function duda(M) {
    const R = M.reto;
    if (R.dudo || !PP_COMBO_R.dudo(M.espera, C())) return;
    R.dudo = true;
    if (R.combo > 1) { R.combo = 1; ppFlota(tr('Combo perdido'), 270, ppGeom(M.T.n).y - 30, '#ffb43a'); }
  }
  function cuenta(M, rondas) {
    const R = M.reto;
    if (rondas <= R.hechas) return;
    R.puntos += PP_COMBO_R.paga(R.combo, C());
    R.combo = PP_COMBO_R.sigue(R.combo, C(), R.dudo);
    R.dudo = false; R.hechas = rondas;
    // en el centro del tablero: arriba de él ya sale «¡El tablero crece!», que suele tocar en la misma ronda (con su sonido)
    if (PP_COMBO_R.empiezaFase(rondas, C())) { const g = ppGeom(M.T.n); ppFlota(tr('¡Fase {n}!', { n: PP_COMBO_R.fase(rondas, C()) }), 270, g.y + g.lado / 2, '#ffd64a'); }
  }
  // la barrita: llena fuera de tu turno; en tu turno se vacía mientras dudas (vacía si ya dudaste en esta ronda)
  const llena = M => (M.fase !== 'toca' ? 1 : M.reto.dudo ? 0 : PP_COMBO_R.barra(M.espera, C()));
  function pinta(c, M) {
    const R = M.reto, k = PP_COMBO_R.normal(R.combo, C()) - 1, b = llena(M);
    c.save();
    // todo dentro del panel de arriba (hasta y 188): el tablero empieza justo debajo en las pantallas bajas
    c.fillStyle = COLOR[Math.min(k, COLOR.length - 1)]; c.beginPath(); c.roundRect(238, 140, 64, 30, 15); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#7a2a00'; c.stroke();
    ppTexto(c, 'x' + (k + 1), 270, 155, 24, '#fff', 'center', '#7a2a00');
    c.fillStyle = 'rgba(40,20,60,0.45)'; c.beginPath(); c.roundRect(214, 174, 112, 10, 5); c.fill();
    if (b > 0) { c.fillStyle = '#ffd64a'; c.beginPath(); c.roundRect(214, 174, Math.max(10, 112 * b), 10, 5); c.fill(); }
    ppTexto(c, tr('Fase {n}', { n: PP_COMBO_R.fase(R.hechas, C()) }), 462, 118, 22, '#ffd64a', 'center', '#c43a84');
    c.restore();
  }
  return Object.freeze({ nuevo, duda, cuenta, pinta });
})();

;
// Fans of Pop · EL RETO DEL DÍA (tarea 367, ADR 226; reglas en js/modos/memoria/reto-dia-reglas.js, servidor en js/modos/memoria/reto-dia-servidor.js): cada día la misma
// melodía de Memoria para todos, en el mundo del día, en Normal y sin ayudas, con su ranking del día. Todo en PP_RETO:
// · tarjeta(): la tarjeta dorada de arriba de la pantalla de elegir Memoria (js/modos/memoria/memoria-elige.js): el mundo de hoy, los intentos y el botón
//   del siguiente (gratis; luego perlas o, donde hay anuncios, un anuncio). Antes de cobrar se mira otra vez que el intento siga siendo ese.
// · ronda(M): cada ronda superada guarda ya tu mejor de hoy y sus monedas, con su combo (js/modos/memoria/reto-combo.js, tarea 395; desde js/modos/memoria/memoria.js): si sales a medias o se cierra el juego, no se pierde.
// · fin(M, rondas): al fallar, la ventana con tus monedas, tu mejor de hoy y tu puesto (el servidor lo dice al subir).
// · sube(): sube tu marca del ranking (la del intento gratis: los de pago dan monedas pero no puntúan, tarea 439) si el servidor aún no
//   la tiene, con su propio día (una partida que pasa de medianoche cuenta para el día en que empezó); sin red, se queda para luego.
//   ranking(dia): el del día, para su ventana (ppVentanaRankingReto, js/comun/amigos/ranking.js; tarea 411: ya no es una pestaña del ranking).
// El día es el de España con el reloj de confianza (HORA). Lo de hoy se guarda en SAVE.reto. Siempre activo (flag retirado el 01-12-2026).
'use strict';
const PP_RETO = (() => {
  const C = () => PP_CFG.reto;
  const srv = PP_RETO_SERVIDOR.crea({ rpc: (n, a) => CUENTA.rpc(n, a), hay: () => ppHayRanking() });
  let subida = null;   // la subida en marcha (una a la vez)
  const dia = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const estado = () => PP_RETO_R.deHoy(SAVE.reto, dia());
  // lo guardado con su propio día (puede ser el de ayer si la partida pasó de medianoche)
  const guardado = () => (SAVE.reto && PP_RETO_R.diaValido(SAVE.reto.dia) ? PP_RETO_R.deHoy(SAVE.reto, SAVE.reto.dia) : null);

  function sube() {
    if (subida) return subida.then(() => sube());   // tras la que está en marcha, por si ya hay otra marca mejor
    const e = guardado();
    if (!e || !PP_RETO_R.pendiente(e)) return Promise.resolve(null);
    subida = srv.sube(e.dia, e.gratis).then(r => {
      const g = guardado();
      if ((r.ok || r.error === 'no_vale') && g && g.dia === e.dia) { SAVE.reto = PP_RETO_R.trasSubir(g, e.gratis); ppGuarda(); }
      if (r.ok) PP_RANK.datos = {};
      return Object.freeze({ ...r, dia: e.dia });
    }).finally(() => { subida = null; });
    return subida;
  }
  const ranking = d => srv.ranking(d);

  // empezar un intento del día `d` (el de la tarjeta); si ya no es ese día o ese intento, se vuelve a pintar la tarjeta y no se cobra nada
  function sigueSiendo(d, como) {
    const e = estado(), s = PP_RETO_R.siguiente(e, C());
    return e.dia === d && s.ok && s.como === como;
  }
  function juega(d, como, pago) {
    const r = PP_RETO_R.empieza(estado(), C(), pago);
    if (!r.ok || r.estado.dia !== d || r.como !== como) { ppEligeMemoria(); return; }
    SAVE.reto = r.estado; ppGuarda();
    ppCierra();
    ppNuevaMemoria(PP_RETO_R.mundo(d, C().mundos), 'normal', { reto: { dia: d, azar: ppAzar(PP_RETO_R.semilla(d)), puntua: r.como === 'gratis', mejor: r.estado.mejor, gratis: r.estado.gratis, monedas: 0, nuevo: false, ...PP_RETO_COMBO.nuevo() } });
  }
  // el botón de pagar con perlas: mira antes de cobrar; si faltan, la tienda y vuelta a la tarjeta
  function botonPerlas(d, perlas) {
    const paga = () => {
      if (!sigueSiendo(d, 'pago')) { ppEligeMemoria(); return; }
      if (ppPerlas(-perlas, 'reto')) juega(d, 'pago', 'perlas'); else ppFaltanPerlas(perlas, paga, () => ppEligeMemoria());
    };
    const b = ppBoton('', 'pp-btn pp-pago', () => ppConfirmaPerlas(perlas, ppEsc(tr('OTRO INTENTO')), paga, () => ppEligeMemoria()));   // tarea 438
    b.innerHTML = `${tr('OTRO INTENTO')} · ${ppPerlasPrecioHtml(perlas, 28)}`;
    return b;
  }
  // el botón del anuncio: se apaga al primer toque (un doble toque no abre dos) y se enciende si no se ve entero
  function botonAnuncio(d) {
    const b = ppBoton(ppTextoAnuncio('OTRO INTENTO: VER ANUNCIO', 'OTRO INTENTO: GRATIS'), 'pp-btn2 pp-pago', () => {
      if (b.disabled) return;
      if (!sigueSiendo(d, 'pago')) { ppEligeMemoria(); return; }
      b.disabled = true;
      ppVerAnuncio('pop-reto', () => juega(d, 'pago', 'anuncio'), () => { b.disabled = false; });
    });
    return b;
  }
  function botones(caja, e) {
    const s = PP_RETO_R.siguiente(e, C());
    if (!s.ok) { caja.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('¡Ya has jugado los {n} de hoy! Vuelve mañana.', { n: C().intentos })}</p>`); return; }
    if (s.como === 'gratis') { caja.appendChild(ppBoton(tr('JUGAR EL RETO'), 'pp-btn pp-pago', () => juega(e.dia, 'gratis'))); return; }
    caja.insertAdjacentHTML('beforeend', `<p class="pp-sub"><small>${tr('Los intentos de pago dan monedas, pero no puntúan en el ranking.')}</small></p>`);
    caja.appendChild(botonPerlas(e.dia, s.perlas));
    if (ppHayAnuncios()) caja.appendChild(botonAnuncio(e.dia));
  }
  const verRanking = () => { ppCierra(); if (PP_MEM) ppSalMemoria(); ppVentanaRankingReto(dia(), () => { ppCierra(); ppEligeMemoria(); }); };
  function tarjeta() {
    const e = estado(), m = PP_RETO_R.mundo(e.dia, C().mundos);
    const caja = document.createElement('div'); caja.className = 'pp-reto';
    const mejor = e.jugados ? ` · ${tr('Tu mejor hoy: {n}', { n: e.mejor })}` : '';
    caja.innerHTML = `<h3>${tr('RETO DEL DÍA')}</h3>
      <p class="pp-sub">${tr('La misma melodía para todos. Mundo de hoy: {m}', { m: tr(PP_MUNDOS[m].nombre) })}</p>
      <p class="pp-sub">${tr('Intentos: {n} de {t}', { n: e.jugados, t: C().intentos })}${mejor}</p>`;
    botones(caja, e);
    caja.appendChild(ppBoton(tr('RANKING DE HOY'), 'pp-btn2 pp-sec', verRanking));
    sube();
    return caja;
  }

  // cada ronda superada (`rondas` hechas): tu mejor de hoy y sus monedas con el combo (js/modos/memoria/reto-combo.js), ya guardadas; M.reto lleva lo
  // de esta partida
  function ronda(M, rondas) {
    PP_RETO_COMBO.cuenta(M, rondas);
    const g = PP_RETO_R.deHoy(SAVE.reto, M.reto.dia), r = PP_RETO_R.acaba(g, C(), rondas, M.reto.puntos, M.reto.puntua);
    SAVE.reto = r.estado; SAVE.monedas += r.monedas; ppGuarda();
    Object.assign(M.reto, { mejor: r.estado.mejor, gratis: r.estado.gratis, monedas: M.reto.monedas + r.monedas, nuevo: M.reto.nuevo || r.nuevo, lleno: r.lleno });
  }
  // al fallar: la ventana del final
  function fin(M, rondas) {
    ronda(M, rondas);
    const R = M.reto, nuevo = R.nuevo && rondas > 0;
    if (nuevo) play('ppVictoria');
    const premio = R.monedas ? `<p class="pp-premio">+${ppMonedasHtml(R.monedas)}</p>`
      : R.lleno ? `<p class="pp-sub">${tr('Hoy ya tienes todas las monedas del reto.')}</p>` : '';
    const t = ppAbre(`<h2>${nuevo ? tr('¡Tu mejor marca de hoy!') : tr('¡Uy, esa no era!')}</h2>
      <p class="pp-sub">${rondas === 1 ? tr('Has repetido 1 melodía.') : tr('Has repetido {n} melodías.', { n: rondas })}</p>
      ${premio}<p class="pp-sub pp-reto-puesto">${tr('Tu mejor hoy: {n}', { n: R.mejor })}</p>
      ${R.puntua ? '' : `<p class="pp-sub"><small>${tr('Este intento no puntúa: en el ranking solo cuenta el gratis.')}</small></p>`}`);
    puesto(t.querySelector('.pp-reto-puesto'), R);
    if (PP_RETO_R.quedan(estado(), C()) > 0) t.appendChild(ppBoton(tr('OTRO INTENTO'), 'pp-btn', () => { ppCierra(); ppEligeMemoria(); }));
    t.appendChild(ppBoton(tr('RANKING DE HOY'), 'pp-btn2 pp-sec', verRanking));
    t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-azul', () => { ppCierra(); ppSalMemoria(); }));
  }
  // el puesto de ese día en la ventana del final: tras subir (si hacía falta), lo que diga el ranking
  function puesto(p, R) {
    const pinta = (n, total) => { if (p.isConnected) p.textContent = tr('En el ranking: {n} · puesto {p} de {t}', { n: R.gratis, p: n, t: total }); };
    sube().then(r => {
      if (r && r.ok && r.dia === R.dia) { pinta(r.puesto, r.total); return; }
      if (r && r.error === 'sin_red') { if (p.isConnected) p.textContent = tr('Tu marca se subirá al ranking cuando haya conexión.'); return; }
      if (R.gratis > 0) ranking(R.dia).then(d => { if (d.ok && d.yo) pinta(d.yo.puesto, d.total); });
    });
  }
  window.addEventListener('online', () => setTimeout(sube, 2000));
  return Object.freeze({ dia, tarjeta, ronda, fin, sube, ranking });
})();

;
// Fans of Pop · TEMAS DE LA FRANJA de arriba de las ventanas (tarea 386, Pepins 26-11-2026): cada ventana lleva el dibujo de lo que
// enseña (la Tienda un toldo, el Ranking banderines, los Compañeros un cielo con su nube...). Aquí solo se dice qué temas hay, de
// qué color es su burbuja de cerrar y si el título va en blanco; el dibujo es de css/cabeceras.css. Dominio puro: sin DOM ni reloj.
'use strict';

const PP_CABECERA = (() => {
  // x: color de la burbuja de cerrar ('' = rosa, el de siempre); claro: el título en blanco con borde, porque el fondo es de color
  const tema = (x, claro) => Object.freeze({ x, claro });
  const temas = Object.freeze({
    tienda: tema('oro', false), ofertas: tema('oro', false), pase: tema('oro', true),
    regalo: tema('coral', true), feria: tema('coral', false), mundos: tema('menta', false),
    ranking: tema('naranja', true), duelos: tema('naranja', true),
    memoria: tema('menta', true), opciones: tema('menta', true),
    companeros: tema('', true), amigos: tema('', true), perfil: tema('', true),
  });
  // las clases de la franja y de su burbuja de cerrar para un tema; uno que no existe (o ninguno) da la franja lisa de siempre
  function clases(nombre) {
    const t = Object.hasOwn(temas, nombre) ? temas[nombre] : null;
    if (!t) return Object.freeze({ cab: 'pp-cab', cerrar: 'pp-cerrar' });
    return Object.freeze({
      cab: 'pp-cab pp-cab-' + nombre + (t.claro ? ' pp-cab-claro' : ''),
      cerrar: 'pp-cerrar' + (t.x ? ' pp-x-' + t.x : ''),
    });
  }
  return Object.freeze({ temas, clases });
})();

;
// Fans of Pop · la regla de la ventana que cambia (tarea 848, ADR 422): si lo que abre ppAbre es otra ventana o la misma repintada, y qué
// toca en cada caso. Todas las ventanas usan la misma caja (#pp-tarjeta, ppAbre en js/comun/pantallas/pantallas.js) y solo cambian lo de dentro;
// un móvil dejó una vez la caja en blanco al pasar de Amigos a «¡Recogido!». Repetir la entrada obliga al navegador a pintarla entera de nuevo.
// Solo textos, sin DOM: quien la usa le pasa si ya había una ventana abierta y la firma de la vieja y de la nueva.
'use strict';
const PP_VENTANA = Object.freeze({
  // la firma de una ventana: sus clases y su título. Repintar la misma (Amigos cada 45 s, la Feria tras un anuncio, el pase tras comprar)
  // deja la misma firma; otra ventana con las mismas clases («Regalo de Lola» y «¡Toma!») la cambia por el título
  firma(clases, titulo) {
    return `${typeof clases === 'string' ? clases : ''}|${typeof titulo === 'string' ? titulo.trim() : ''}`;
  },
  // otra ventana: abierta desde cerrada o con otra firma. Empieza arriba del todo; la misma repintada se queda donde estaba
  arriba(abierta, antes, ahora) {
    return abierta !== true || antes !== ahora;
  },
  // otra ventana sobre una abierta: repite su entrada. Al abrir desde cerrada no hace falta: ya entra al aparecer
  rehace(abierta, antes, ahora) {
    return abierta === true && typeof antes === 'string' && typeof ahora === 'string' && antes !== ahora;
  },
});
if (typeof module !== 'undefined') module.exports = PP_VENTANA;

;
// Fans of Pop · PAUSA, REINICIAR NIVEL, la regla (tarea 859 del tablero, Pepins 13-12-2026): cuándo la pausa ofrece reiniciar el nivel.
// · ofrece({ d, escondido }): `d` es el nivel que se juega (PP_P.T.d) y `escondido`, si es el duelo por un compañero escondido. Se ofrece en un nivel
//   del camino (con su número global `g`), no en una práctica guiada ni en el duelo del escondido: esos se repiten desde su propia ventana.
// Dominio puro: sin reloj, azar, SAVE ni DOM. Lo conecta js/comun/pantallas/pausa-reiniciar.js.
'use strict';
const PP_PAUSA_REINICIAR_REGLA = (() => {
  const ofrece = ({ d, escondido }) => !!d && Number.isInteger(d.g) && !d.practica && !escondido;
  return Object.freeze({ ofrece });
})();
if (typeof module !== 'undefined') module.exports = PP_PAUSA_REINICIAR_REGLA;

;
// Fans of Pop · PAUSA, REINICIAR NIVEL (tarea 859 del tablero, Pepins 13-12-2026): el botón amarillo de la pausa que vuelve a empezar el nivel.
// Cuesta lo mismo que salir y volver a entrar a mano: si ya habías tocado, un corazón (ppSalirCuesta), y entrar gasta lo de siempre (ppEntra).
// · pon(col, T): añade el botón a la columna de la pausa, si el nivel T lo admite (la regla: js/comun/pantallas/pausa-reiniciar-regla.js).
// Lee de Pop: PP_P, ppBoton, ppAbre, ppQuitaPausa, ppSalirCuesta, ppSalNivel, ppEntra, ppEsDueloEscondido, tr.
'use strict';
const PP_PAUSA_REINICIAR = (() => {
  const aviso = T => ppSalirCuesta(T) ? tr('Empiezas el nivel de cero. Si reinicias ahora pierdes un corazón.') : tr('Empiezas el nivel de cero.');
  // vuelve a empezar el mismo nivel y la misma dificultad (como JUGAR OTRA VEZ de la derrota, ppOtraVez)
  function reinicia(T) {
    const d = T.d;
    ppQuitaPausa(); ppSalNivel(); PP_P.T = null;
    ppEntra(d.g, d.dif);
  }
  function pregunta(T) {
    const t = ppAbre(`<h2>${tr('¿Reiniciar el nivel?')}</h2><p class="pp-sub">${aviso(T)}</p>`);
    const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
    col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppQuitaPausa));
    col.appendChild(ppBoton(tr('SÍ, REINICIAR'), 'pp-btn2 pp-pago', () => reinicia(T)));
  }
  function pon(col, T) {
    if (!PP_PAUSA_REINICIAR_REGLA.ofrece({ d: T && T.d, escondido: !!T && !!ppEsDueloEscondido(T) })) return;
    col.appendChild(ppBoton(tr('REINICIAR NIVEL'), 'pp-btn2 pp-pago', () => pregunta(T)));
  }
  return Object.freeze({ pon });
})();

;
// Fans of Pop · La PORTADA AL AZAR, sus reglas (dominio; tarea 850): qué cositas flotan en la portada. Puro: el azar
// entra por parámetro y no lee SAVE, dibujos ni DOM. Lo usa PP_PORTADA_AZAR (js/comun/pantallas/portada-azar.js).
'use strict';
const PP_PORTADA_AZAR_R = (() => {
  // `n` distintas de `lista` al azar (barajado de Fisher-Yates sobre una copia)
  function saca(lista, n, azar) {
    const l = [...lista];
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l.slice(0, n);
  }
  // `n` cositas de `todas`, primero las que ya están `cargadas` (salen al momento) y, si no llegan, de las demás (salen al llegar su dibujo)
  function cositas(todas, cargadas, n, azar) {
    const ya = new Set(cargadas), listas = todas.filter(k => ya.has(k)), faltan = todas.filter(k => !ya.has(k));
    return [...saca(listas, n, azar), ...saca(faltan, n, azar)].slice(0, n);
  }
  return Object.freeze({ saca, cositas });
})();

;
// Fans of Pop · LA PORTADA en el lienzo: el pop-it de muestra que se revienta solo y con el dedo, su hueco sobre los botones y el logo (abajo),
// con las cositas AL AZAR (tarea 850; Pepins 13-12-2026: «que las cositas que flotan sean al azar siempre que abras esa pantalla y
// muchas; y el tablero pop, con skins aleatorias»): cada vez que se abre la portada salen 20 cositas sacadas al azar de todas las que ya
// pintó Yoshi para los mundos. El pop del tablero ya no va al azar (Pepins, 14-12-2026, tarea 871: es una demo del juego). Solo en pruebas; fuera, la portada de siempre. Las reglas, en portada-azar-reglas.js.
'use strict';
const PP_PORTADA_AZAR = (() => {
  const R = PP_PORTADA_AZAR_R, CUANTAS = 20;
  const activo = () => ppEsPruebas();

  // todas las cositas que flotan de todos los mundos, sin repetir (las de siempre, las de la región 1 y las de las regiones nuevas)
  function todas() {
    const fondos = PP_MUNDOS.map(M => M.fondo).filter(Boolean);
    return [...new Set([...PP_FLOTANTES, ...PP_FLOTA_NUEVOS, ...fondos.flatMap(f => PP_YOSHI.flotasDe(f))])];
  }

  let cositas = null;
  // al abrir la portada: otras cositas. No se piden aquí: ya las baja la segunda tanda de la carga (js/comun/partida/carga-dibujos.js), y
  // primero salen las que ya llegaron
  function abre(azar = Math.random) {
    if (!activo()) { cositas = null; return; }
    const lista = todas();
    cositas = R.cositas(lista, lista.filter(k => PP_IMG[k]), CUANTAS, azar);
  }
  // lo que flota en la portada ({ lista, n }) o null (lo de siempre del fondo del Jardín)
  const flota = () => (activo() && cositas ? { lista: cositas, n: CUANTAS } : null);
  return Object.freeze({ CUANTAS, todas, abre, flota });
})();

/* ---------- la portada: un pop-it de muestra que se revienta solo ---------- */
// Daniel (30-10-2026): además de reventarse solo, se puede tocar. Tu dedo hace pop (o vuelve a subir una reventada, como un
// pop-it de verdad) y, mientras juegas con él, el automático descansa un poco. Va al 80 % (Pepins, tarea 868: «se ven muy pequeñitos»).
const PP_PORTADA = { T: null, prox: 0, x: 270, esc: 0.8, cy: 0 };
const PP_PORTADA_CAMBIA = 14;
// dónde empieza lo primero que hay de `cuales` (los botones y pastillas de la portada), sin contar lo que se anima: JUGAR late y su borde
// sube y baja. El pop-it de muestra y, en apaisada, el logo se apoyan en él; 0 si no hay ninguno
function ppTopeQuieto(cuales) {
  const tops = cuales.map(k => $pp('#pp-' + k)).filter(e => e && e.offsetParent).map(e => e.offsetTop);
  return tops.length ? Math.min(...tops) : 0;
}
// un pop-it de muestra, una demo del juego (Pepins, 14-12-2026, tarea 871): una forma sencilla al azar (cuadrados, cojín, flor), con el
// pop normal, sin repetir la anterior
function ppTableroPortada() {
  const todas = [PP_FORMAS[4][0], PP_FORMAS[5][4], PP_FORMAS[5][2], PP_FORMAS[6][0], PP_FORMAS[6][1]];
  let f; do f = todas[Math.floor(Math.random() * todas.length)]; while (todas.length > 1 && f === PP_PORTADA.forma);
  PP_PORTADA.forma = f;
  const n = f.length, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  f.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') { mask[y * n + x] = 1; need[y * n + x] = 1; } }));
  return ppNuevoTablero({ g: 0, lado: n, mask, need, opt: [], limite: 99, amigos: 0, jefe: false }, { equipo: [] });
}
// punto del lienzo a burbuja de la portada; -1 si no hay
function ppPortadaCelda(lx, ly) {
  const T = PP_PORTADA.T; if (!T) return -1;
  const e = PP_PORTADA.esc, bx = (lx - PP_PORTADA.x) / e + ppSitios(T.n).cx, by = (ly - PP_PORTADA.cy) / e + ppGeom(3).y + 220;
  const i = ppCeldaEn(ppGeom(T.n), bx, by);
  return i >= 0 && T.mask[i] ? i : -1;
}
// el centro de la burbuja `i` y su radio, en el lienzo (el realce del ratón, js/comun/entrada/raton-teclado.js)
function ppPortadaCentro(i) {
  const T = PP_PORTADA.T, g = ppGeom(T.n), e = PP_PORTADA.esc, [x, y] = ppCentro(g, i);
  return { x: PP_PORTADA.x + (x - ppSitios(T.n).cx) * e, y: PP_PORTADA.cy + (y - ppGeom(3).y - 220) * e, r: g.celda * 0.48 * e };
}
function ppPortadaToque(lx, ly) {
  const T = PP_PORTADA.T, i = ppPortadaCelda(lx, ly); if (i < 0) return;
  const arriba = T.up[i] > 0;
  T.up[i] = arriba ? 0 : 1;
  ppFxToque(T, i, { pops: arriba ? [i] : [], subes: arriba ? [] : [i], grietas: [], hecho: false });
  PP_PORTADA.prox = 3.5;   // el automático espera mientras juegas
}
function ppPintaPortada(c, t, dt) {
  ppPintaFondo(c, 'fondo-jardin', t, false, PP_PORTADA_AZAR.flota());   // cositas al azar (tarea 850)
  // Daniel (31-10-2026): «que el pop-it del menú no sea siempre el mismo»: cada vez sale una forma al azar (concha, cucurucho, flor…)
  // y cambia al vaciarse o cada PP_PORTADA_CAMBIA segundos
  PP_PORTADA.vida = (PP_PORTADA.vida || 0) + dt;
  if (!PP_PORTADA.T || ppResuelto(PP_PORTADA.T) || PP_PORTADA.vida > PP_PORTADA_CAMBIA) { PP_PORTADA.T = ppTableroPortada(); PP_PORTADA.vida = 0; ppFxEntraSala(PP_PORTADA.T); }
  PP_PORTADA.prox -= dt;
  // con una ventana abierta no hace pop solo: parecía que el toque la atravesaba (Pepins, 04-12-2026)
  if (PP_PORTADA.prox <= 0 && $pp('#pp-modal').hidden) { const T = PP_PORTADA.T, i = Math.floor(Math.random() * T.up.length); const r = ppToca(T, i); if (r) ppFxToque(T, i, r); T.hecho = false; T.toques = 0; PP_PORTADA.prox = rand(0.6, 1.2); }
  ppFxAvanza(dt);
  const S = ppPortadaSitios(), P = S.popit(ppTopeQuieto(S.mira.popit)), medio = ppSitios(3).cx;
  PP_PORTADA.x = P.x; PP_PORTADA.cy = P.cy; PP_PORTADA.esc = P.esc;   // también para los toques (ppPortadaCelda)
  c.save(); c.translate(P.x, P.cy); c.scale(P.esc, P.esc); c.translate(-medio, -(ppGeom(3).y + 220)); ppPintaTablero(c, PP_PORTADA.T, t); ppPintaEfectos(c, t); c.restore();
  ppPintaLogo(c, t, S.logo(ppTopeQuieto(S.mira.logo)));
}
// el logo con su lema, dibujado como de pie (centrado en 270) y llevado a su sitio
function ppPintaLogo(c, t, sitio) {
  const { x, y } = PP_PORTADA_MEDIDAS.LOGO;
  c.save(); c.translate(sitio.x, sitio.y); c.scale(sitio.esc, sitio.esc); c.translate(-x, -y);
  // «POP» es el logo de Yoshi con letras de pop-it (Daniel eligió la semilla 9, 30-10-2026); si aún no ha cargado, en letra
  const logo = PP_IMG['logo-pop'];
  if (logo) {
    const w = 330, h = w * logo.height / logo.width, bota = Math.sin(t * 2.2) * 4;
    ppTitulo(c, 'FANS OF', 270, 84, 56);
    c.save(); c.imageSmoothingEnabled = PP_LISO; c.translate(270, 208 + bota); c.rotate(Math.sin(t * 1.3) * 0.025);
    c.drawImage(logo, -w / 2, -h / 2, w, h); c.restore();
    ppTexto(c, tr('Haz pop, rescata, repite'), 270, 322, 28, '#fff', 'center', '#e0468f');
  } else {
    ppTitulo(c, 'FANS OF', 270, 110, 60);
    ppTitulo(c, 'POP', 270, 190, 110);
    ppTexto(c, tr('Haz pop, rescata, repite'), 270, 258, 28, '#fff', 'center', '#e0468f');
  }
  c.restore();
}

;
// Fans of Pop · QUÉ DICE LA VENTANA DEL JEFE ganado (tarea 902, tras el avance por dificultad de la tarea 809, ADR 402). Solo la cuenta, sin texto ni DOM:
// quien la pinta (ppVentanaMundoAbre, js/comun/pantallas/pantallas.js) pone la frase de cada caso con tr().
// · aviso(abre, mundo, total): 'abre' si este jefe abre un mundo (`abre`, de ppAvanceGana), 'espera' si no abre nada porque el siguiente ya
//   estaba abierto (lo abrió otra dificultad) y 'ultimo' en el último mundo del juego. `m`: el mundo al que lleva ¡VAMOS! (null: al camino).
'use strict';
const PP_MUNDO_ABRE_R = Object.freeze({
  aviso(abre, mundo, total) {
    if (Number.isInteger(abre)) return Object.freeze({ k: 'abre', m: abre });
    if (mundo + 1 >= total) return Object.freeze({ k: 'ultimo', m: null });
    return Object.freeze({ k: 'espera', m: mundo + 1 });
  },
});

;
// Fans of Pop · PANTALLAS: qué se ve ahora (portada, camino o nivel), las ventanas en HTML (amigo rescatado, nivel superado,
// descanso, sin corazones, final, cómo se juega) y el TUTORIAL DE LOLA: su bocadillo abajo, que explica los primeros niveles
// paso a paso (Daniel, 30-10-2026: «no tengo ni idea de jugar»). El lienzo pinta detrás; todo esto va en la capa #pp-ui.
'use strict';
const PP_PANT = { actual: 'titulo', pausa: false };
const $pp = s => document.querySelector(s);
// repinta lo que depende del dinero y de las ayudas (la barra de ayudas, el lateral del camino y la portada), tras un cambio que no pasa por una partida
function ppRefrescaTodo() { ppBarraAyudas(); ppPintaLateral(); if (PP_PANT.actual === 'titulo') ppIrA('titulo'); }
function ppIrA(p) {
  const antes = PP_PANT.actual;
  fire('pp-ir-a', p);   // antes de cambiar: un modo abierto se cierra si te vas a otra pantalla (la raid, js/modos/raid/adaptadores/puerto.js)
  PP_PANT.actual = p; PP_PANT.pausa = false;   // cambiar de pantalla acaba con la pausa (reporte 28: si no, el nivel se quedaba congelado)
  fire('pp-cambia-pantalla', p);   // antes de colocar nada: la forma del lienzo (apaisada o de pie) sigue a la pantalla (js/comun/dibujo/apaisado.js, tarea 939)
  if (p !== 'sala' && p !== 'duelo') ppCortCancela();   // salir del nivel durante la cortinilla de un jefe la apaga
  if (p === 'titulo') ppMusica('menu'); else ppMusicaRuta();
  $pp('#pp-titulo').hidden = p !== 'titulo';
  if (p !== 'sala' && p !== 'duelo' && p !== 'memoria' && p !== 'relax' && p !== 'diario' && p !== 'pareja') ppLolaCierra();
  if (p !== 'crea') { $pp('#pp-crea').hidden = true; $pp('#pp-crea-huecos').hidden = true; }
  if (p !== 'duelo' && p !== 'sala') $pp('#pp-listo').hidden = true;
  if (p !== 'mapa') $pp('#pp-presenta').hidden = true;   // la presentación de un mundo es solo del camino (js/comun/mundos/mundo-presenta-juego.js)
  $pp('#pp-pausa').hidden = p === 'titulo' || p === 'mapa' || p === 'raid' || p === 'relax' || p === 'diario' || p === 'crea' || p === 'pareja';   // Relax y el tablero del día traen su X   // en el camino sobra: abajo ya están INICIO y TIENDA (tarea #272)
  $pp('#pp-pausa').classList.toggle('pp-pausa-baja', ppBarraPausaBaja(p));   // en un nivel, bajo la barra (tarea #373, js/comun/pantallas/barra-recursos.js)
  ppBarraAyudas(); fire('pp-pantalla', p); ppPintaLateral(); ppPintaCamino();   // la barra de ayudas en los niveles (y los botones de cada modo, como la pista de Memoria); en el camino, los botones de los lados y la barra de abajo (js/comun/camino/camino-barra.js)
  if (p === 'mapa') { PP_FICHA.alCamino(); setTimeout(ppAlLlegarAlCamino, 400); }   // el camino vuelve a tu nivel (js/comun/mundos/ficha-nivel.js, tarea 447); luego, regalo diario, pack de bienvenida…
  if (p !== 'titulo') PP_POPS_JUEGO.presta(null);   // fuera de la portada, suena el pop puesto
  if (p === 'titulo') {
    if (antes !== 'titulo' || !PP_PORTADA_AZAR.flota()) PP_PORTADA_AZAR.abre();   // otras cositas cada vez que se abre (tarea 850)
    const hay = ppHayCamino();
    // el lema va bajo el logo (js/comun/dibujo/pintar.js); la cajita solo dice por dónde vas, si ya has jugado (tarea 689)
    const rec = $pp('#pp-record');
    rec.textContent = hay ? tr('Vas por el nivel {n}', { n: ppNivelPortada() }) : SAVE.estrellas ? tr('Récord: {n} estrellas', { n: SAVE.estrellas }) : '';
    rec.hidden = !rec.textContent;
    $pp('#pp-seguir').hidden = !hay;
    $pp('#pp-jugar').hidden = hay;   // con partida empezada solo sale SEGUIR; EMPEZAR DE NUEVO está en Opciones (Daniel, 02-11-2026)
    $pp('#pp-jugar').textContent = tr('JUGAR');
    ppBarraRotulos();   // la barra de iconos y la fila de Memoria y Ranking (js/comun/pantallas/portada-barra.js, tarea #143)
    ppPerfilBoton();   // PERFIL (js/comun/coleccion/pantalla-perfil.js)
    ppPrimerosPortada();   // #140
    ppCompanerosBoton();   // COMPAÑEROS (js/comun/coleccion/pantalla-album.js)
    ppAmigosBoton();   // AMIGOS (js/comun/amigos/pantalla-amigos.js)
    ppRedesPortada();   // ¡VISÍTANOS! (js/comun/redes/redes-juego.js, tarea 953)
  }
}
// abre una ventana en la caja de siempre (#pp-tarjeta). Tarea 848 (ADR 422): si es otra ventana (PP_VENTANA, js/comun/pantallas/ventana-regla.js),
// empieza arriba del todo y, si sustituye a una abierta, repite su entrada para que el móvil la pinte entera. Repintar la misma ventana no
// la mueve ni la hace botar. Se mira al acabar quien la abre (queueMicrotask, antes de pintar): su título y sus clases se ponen después de ppAbre.
function ppAbre(html, ancha = false) {
  const m = $pp('#pp-modal'), t = $pp('#pp-tarjeta'), abierta = !m.hidden, antes = ppVentanaFirma(t);
  t.className = 'pp-tarjeta' + (ancha ? ' pp-ancha' : ''); t.innerHTML = html; m.hidden = false;
  queueMicrotask(() => {
    const ahora = ppVentanaFirma(t);
    if (PP_VENTANA.arriba(abierta, antes, ahora)) t.scrollTop = 0;
    if (PP_VENTANA.rehace(abierta, antes, ahora)) ppVentanaEntra(t);
  });
  return t;
}
// cómo se reconoce una ventana: sus clases y su título (el del texto o el de la franja de arriba, ppBotonVolver)
function ppVentanaFirma(t) { const h = t.querySelector(':scope > .pp-cab h2, :scope > h2'); return PP_VENTANA.firma(t.className, h ? h.textContent : ''); }
// la entrada de la ventana otra vez: se quita la animación, se mide (el navegador lo apunta) y se devuelve la de su CSS
function ppVentanaEntra(t) { t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; }
// la pausa dura lo que su ventana: se cierre por donde se cierre, el juego sigue (reporte 28, Daniel 19-11-2026)
// al volver tras cerrar el juego a medias: el corazón se pierde igual (si no, recargar sería un reintento gratis), pero se dice (tarea #185)
function ppVentanaSalioAMedias() {
  const t = ppAbre(`<h2>${tr('¡Saliste a medias!')}</h2><p class="pp-sub">${tr('Saliste a mitad de nivel: pierdes un corazón.')}</p>`);
  t.appendChild(ppBoton(tr('¡VALE!'), 'pp-btn', ppCierra));
}
function ppCierra() { $pp('#pp-modal').hidden = true; PP_PANT.pausa = false; }
function ppBoton(texto, clase, f) { const b = document.createElement('button'); b.type = 'button'; b.className = clase; b.textContent = texto; b.onclick = () => { play('select'); f(); }; return b; }
const ppAlCamino = () => { ppCierra(); ppIrA('mapa'); };
// cerrar o volver, igual en todas las pantallas (tarea 386; antes la flecha de la 346, que flotaba y pisaba títulos, pestañas y
// listas): una franja fija arriba de la ventana `t`, con su fondo, el título en el centro (el <h2> de la ventana, o `op.titulo`) y una
// burbuja con una X a la derecha, que se hunde y hace pop al pulsarla. Lo demás empieza debajo y, al bajar, se esconde bajo la franja
// (css/pop.css, .pp-cab). En una ventana que viene de otra, `f` vuelve un paso atrás. Las preguntas de sí o no (NO, VOLVER) siguen
// con sus botones: son una respuesta.
// `op`: { titulo, izquierda (algo para la izquierda de la franja en vez del dibujo del tema: en Amigos, tus corazones),
//         tema: el de lo que enseña la ventana (PP_CABECERA.temas, js/comun/pantallas/cabecera-temas.js; su dibujo, en css/cabeceras.css) }
function ppBotonVolver(t, f, op = {}) {
  const clases = PP_CABECERA.clases(op.tema);
  const cab = document.createElement('div'); cab.className = clases.cab;
  let h = t.querySelector(':scope > h2');
  if (!h) h = document.createElement('h2');
  if (!h.textContent) h.textContent = op.titulo || '';
  const b = document.createElement('button'); b.type = 'button';
  b.className = clases.cerrar;
  b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 13 35 35M35 13 13 35"/></svg>';
  b.setAttribute('aria-label', tr('VOLVER'));
  b.onclick = () => { play('ppPop', 0); f(); };   // suena como una burbuja del tablero
  let izq = op.izquierda;
  if (izq) izq.classList.add('pp-cab-izq');
  else { izq = document.createElement('span'); izq.className = 'pp-cab-cara'; }
  cab.append(izq, h, b);
  t.classList.add('pp-con-cab');
  t.prepend(cab);
  return b;
}
// un botón turquesa que despliega y pliega una caja con lo menos usado (tarea #246). Se mete en la caja y luego se ponen los dos
function ppPlegado(texto) {
  const caja = document.createElement('div'); caja.className = 'pp-plegado'; caja.hidden = true;
  const boton = ppBoton(texto, 'pp-btn2 pp-sec pp-mas', () => { caja.hidden = !caja.hidden; boton.classList.toggle('pp-abierto', !caja.hidden); });
  return { boton, caja };
}
// las estrellas del nivel en HTML (dibujo de Yoshi si está; si no, una estrella recortada con CSS)
function ppEstrellasHtml(n, total = 3) {
  let h = '<div class="pp-estrellas">';
  for (let k = 0; k < total; k++) h += `<span class="pp-est${k < n ? ' pp-on' : ''}" style="animation-delay:${0.15 + k * 0.18}s">${PP_IMG['i-estrella'] ? `<img src="${ppDibujoRuta('i-estrella')}" alt=""${PP_LISO ? ' style="image-rendering:auto"' : ''}>` : ''}</span>`;
  return h + '</div>';
}
// un icono de Yoshi en HTML (moneda, cofre…); si aún no está, una bolita de color
function ppIcono(k, px, col = '#ffd64a') {
  return PP_IMG[k] ? `<img class="pp-ico" data-i="${k}" src="${ppDibujoRuta(k)}" alt="" style="width:${px}px;height:${px}px${PP_LISO ? ';image-rendering:auto' : ''}">`
    : `<span class="pp-ico" data-i="${k}" style="width:${px}px;height:${px}px;background:${col}"></span>`;
}
const ppMonedasHtml = (n, px = 30) => `<span class="pp-precio">${ppIcono('i-moneda', px)}${n}</span>`;
// lo ganado en el nivel: monedas y, si toca, un cofre
function ppPremioHtml(p) {
  if (!p || !(p.monedas || p.cofre)) return '';
  let h = p.monedas ? `<p class="pp-premio">+${ppMonedasHtml(p.monedas)}</p>` : '';
  if (p.cofre) h += `<div class="pp-cofre">${ppIcono('i-cofre', 92, '#ff9ccf')}<p class="pp-sub"><b>${tr('¡Cofre!')}</b> +${ppMonedasHtml(p.cofre)}${p.perlas ? ' +' + ppPerlasHtml(p.perlas) : ''}</p></div>`;
  return h;
}
// un botón con precio en monedas: si no llegan, apagado y con lo que falta
function ppBotonPrecio(texto, precio, clase, f) {
  const b = ppBoton('', clase, () => { if (SAVE.monedas >= precio) f(); });
  b.innerHTML = `${texto} · ${ppMonedasHtml(precio, 28)}`;
  if (SAVE.monedas < precio) { b.disabled = true; b.title = tr('Te faltan {n} monedas', { n: precio - SAVE.monedas }); }
  return b;
}
// la tarjeta de un amigo (dibujo + nombre + lo que hace)
function ppFichaSlime(id, nuevo = false) {
  const d = ppSlimeDe(id), el = document.createElement('div'); el.className = 'pp-slime' + (nuevo ? ' pp-nuevo' : '');
  el.appendChild(ppMiniatura('sl-' + id, 84));
  el.insertAdjacentHTML('beforeend', `<b>${tr(d.nombre)}</b><i>${tr(d.pasiva)}</i><span>${tr(d.texto)}</span>`);
  return el;
}
/* ---------- rescate: elige qué amigo se une ---------- */
function ppVentanaRescate(presos) {
  const t = ppAbreVictoria(`<p class="pp-sub">${presos.length > 1 ? tr('Has rescatado a estos amigos. Elige quién viene contigo:') : tr('¡Has rescatado a un amigo! ¿Viene contigo?')}</p>`, true, undefined, { vuelta: () => ppVentanaRescate(presos) });   // js/comun/victoria/pantalla-victoria.js
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  for (const id of presos) { const f = ppFichaSlime(id, true); f.onclick = () => { play('select'); ppEligeRescate(id); }; fila.appendChild(f); }
  t.appendChild(fila);
  if (presos.length === 1) t.appendChild(ppBoton(tr('¡QUE VENGA!'), 'pp-btn', () => ppEligeRescate(presos[0])));
  else t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Toca una ficha para elegir.')}</p>`);
  t.appendChild(ppBoton(tr('Seguir sin nadie'), 'pp-btn2 pp-volver', ppAlCamino));
}
function ppEligeRescate(id) {
  if (PP_P.equipo.length < ppHuecos()) { ppRecluta(id); ppVentanaBienvenida(id); return; }
  // el equipo está lleno: hay que dejar a uno… o comprar un hueco más con monedas (Daniel, 30-10-2026)
  const precio = ppPrecioHueco();
  const t = ppAbre(`<h2>${tr('Equipo lleno')}</h2><p class="pp-sub">${tr('¿Quién se queda descansando para que venga {n}?', { n: tr(ppSlimeDe(id).nombre) })}</p>`, true);
  ppTutorial('equipoLleno');
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  for (const k of PP_P.equipo) { const f = ppFichaSlime(k); f.onclick = () => { play('select'); ppRecluta(id, k); ppVentanaBienvenida(id); }; fila.appendChild(f); }
  t.appendChild(fila);
  if (precio !== null) {
    t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('O hazle sitio: un hueco más en el equipo, para siempre.')} ${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 26)}</p>`);
    t.appendChild(ppBotonPrecio(tr('HUECO MÁS'), precio, 'pp-btn', () => { if (ppCompraHueco()) { play('ppPremio'); ppRecluta(id); ppVentanaBienvenida(id); } }));
    t.appendChild(ppBotonPerlas(tr('HUECO MÁS'), PP_CFG.perlas.hueco[SAVE.huecos || 0], 'pp-btn2 pp-pago', () => { SAVE.huecos = (SAVE.huecos || 0) + 1; ppGuarda(); play('ppPremio'); ppRecluta(id); ppVentanaBienvenida(id); }, () => ppEligeRescate(id), 'hueco'));
  }
  t.appendChild(ppBoton(tr('Mejor no'), 'pp-btn2 pp-volver', ppAlCamino));
}
function ppVentanaBienvenida(id) {
  const d = ppSlimeDe(id);
  const t = ppAbre(`<h2>${tr('¡{n} viene contigo!', { n: tr(d.nombre) })}</h2>`);
  t.appendChild(ppFichaSlime(id, true));
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', ppAlCamino));
}
function ppVentanaSalaHecha() {
  const t = ppAbreVictoria('', false, undefined, { vuelta: ppVentanaSalaHecha, otraVez: true });   // «a por 3 estrellas», dentro del panel   // estrellas, nota, datos del nivel y monedas (js/comun/victoria/pantalla-victoria.js)
  t.appendChild(ppBoton(tr('¡SIGUIENTE!'), 'pp-btn', PP_P.T.d.evento ? ppEventoSiguiente : ppPrimerosSiguiente));   // #140; un nivel del Mundo de Nieve sigue por su camino (js/comun/evento/evento-entrega.js)
}
// sin toques: se ha perdido un corazón (partida.js) y se repite el nivel o se vuelve al camino
function ppVentanaSinToques() {
  const t = ppAbreDerrota(PP_INFINITAS.frase());   // ¡Casi! y cuánto faltaba (js/comun/victoria/pantalla-victoria.js); con infinitos, «no pierdes ninguno» (js/comun/mundos/infinitas.js, tarea 410)
  PP_CONSEJO_VISTA.pon(t);   // Lola aconseja el compañero que mejor va con ese nivel (js/comun/coleccion/consejo-lola.js, tarea 547)
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', ppOtraVez));
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-volver', ppAlCamino));
}
// el avance por dificultad (tarea 809): el jefe que abre un mundo nuevo (`abre`, de ppAvanceGana) lo anuncia en cualquier dificultad; ¡VAMOS! lleva a él
// `abre` null: no abre nada; si el siguiente ya estaba abierto (lo abrió otra dificultad), «ya te esperaba» y ¡VAMOS! lleva a él (tarea 902);
// en el último mundo, «Pronto llegan más». Qué caso es lo dice PP_MUNDO_ABRE_R (js/comun/pantallas/mundo-abre-regla.js)
function ppVentanaMundoAbre(abre, dif) {
  const a = PP_MUNDO_ABRE_R.aviso(abre, PP_P.T.d.mundo, PP_MUNDOS.length), dice = a.m === null ? {} : { n: a.m + 1, nombre: tr(PP_MUNDOS[a.m].nombre) };
  const txt = a.k === 'abre' ? tr('Se abre el mundo {n}: {nombre}.', dice) : a.k === 'espera' ? tr('El mundo {n}, {nombre}, ya te esperaba.', dice) : tr('¡Pronto llegan más mundos!');
  const t = ppAbreVictoria(`<p class="pp-sub">${txt}</p>${ppHistoriaFinal(dif)}`, false, tr('¡Mundo superado!'), { vuelta: () => ppVentanaMundoAbre(abre, dif) });
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', () => { if (a.m !== null) ppMapaVer(a.m, 0); ppAlCamino(); }));
}
// sin corazones: el reloj del siguiente, o llenarlos con monedas o perlas, o un anuncio (js/comun/tienda/tienda.js)
// `vuelta`: adónde se va al llenarlos o al salir (el camino; en el duelo por un compañero escondido, su ventana de reintentar)
function ppVentanaSinCorazones(vuelta = null) {
  const sal = () => { clearInterval(tic); (vuelta || ppAlCamino)(); };
  const t = ppAbre(`<h2>${tr('¡Uy! Sin corazones')}</h2><div class="pp-cofre">${ppIcono('i-vida', 84, '#ff4a6a')}</div><p class="pp-sub" id="pp-reloj"></p><p class="pp-sub">${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 26)}</p>`);
  ppTutorial('sinCorazones');
  const reloj = () => { const el = $pp('#pp-reloj'); if (!el) { clearInterval(tic); return; }
    el.textContent = ppHayCorazon() ? tr('¡Ya puedes jugar!') : tr('El siguiente corazón llega en {t}', { t: ppReloj(ppFaltaVida()) }); };
  const tic = setInterval(reloj, 1000); reloj();
  // tarea #246 y 368: el rosa de monedas, el anuncio, el dorado de perlas y lo demás plegado en «Más opciones»
  const mas = ppPlegado(tr('Más opciones'));
  ppBotonesSinCorazones(t, () => { play('ppPremio'); sal(); }, () => { clearInterval(tic); ppVentanaSinCorazones(vuelta); });
  ppBotonInfinitas(mas.caja, sal);   // corazones infinitos por tiempo (js/comun/tienda/ofertas.js)
  ppBotonPedirCorazones(mas.caja);   // js/comun/amigos/pantalla-corazones.js
  t.append(mas.boton, mas.caja);
  t.appendChild(ppBoton(vuelta ? tr('Volver') : tr('Al camino'), 'pp-btn2 pp-volver', sal));
}
function ppVentanaFin() {
  const P = PP_P;
  const t = ppAbre(`<h2>${tr('¡VICTORIA!')}</h2><p class="pp-sub">${tr('¡Plop! Has ganado todos los mundos. ¡Pronto habrá más!')}</p><p class="pp-sub"><b>${tr('Estrellas: {n}', { n: P.estrellas })}</b>${P.estrellas >= (SAVE.estrellas || 0) && P.estrellas ? ' · ' + tr('¡Nuevo récord!') : ' · ' + tr('Récord: {n}', { n: SAVE.estrellas || 0 })}</p>`, true);
  if (P.rescatados.length) { t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><b>${tr('Rescatados')}</b></p>`); const fila = document.createElement('div'); fila.className = 'pp-fila-slimes pp-mini'; for (const id of P.rescatados) fila.appendChild(ppFichaSlime(id)); t.appendChild(fila); }
  t.appendChild(ppBoton(tr('JUGAR OTRA VEZ'), 'pp-btn', () => { ppCierra(); ppNuevaRuta(); ppIrA('mapa'); }));
  t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-volver', () => { ppCierra(); PP_P = null; ppIrA('titulo'); }));
}
function ppAyuda(alAcabar = ppCierra) {   // alAcabar: adónde se va con ¡ENTENDIDO! (cerrar; desde Opciones vuelve a Opciones)
  const t = ppAbre(`<h2>${tr('Cómo se juega')}</h2>
    <p class="pp-sub">${tr('Toca una burbuja: ella y sus vecinas hacen pop y se hunden.')}</p>
    <p class="pp-sub">${tr('Haz pop en TODAS antes de quedarte sin toques.')}</p>
    <p class="pp-sub">${tr('Las burbujas con nata son dobles: necesitan dos golpes.')}</p>
    <p class="pp-sub">${tr('Más adelante: la cereza pide tres golpes. El hielo, solo si lo tocas. La concha hace pop sin sus vecinas.')}</p>
    <p class="pp-sub">${tr('Y luego: el cohete, al hacer pop, levanta las hundidas de su fila (quítalo pronto). La burbujeante, un cuadrado de 3x3. El pétalo, su columna.')}</p>
    <p class="pp-sub">${tr('Dentro de algunas burbujas hay amigos atrapados: rescátalos y te ayudarán.')}</p>
    <p class="pp-sub">${tr('Fallar cuesta un corazón; vuelve uno cada 30 minutos. Gana al jefe y se abre el difícil.')}</p>${fire('pp-como-se-juega')}`, true);   // lo que añade cada modo (la raid, si ya la tienes)
  t.appendChild(ppBoton(tr('¡ENTENDIDO!'), 'pp-btn', () => { alAcabar(); SAVE.ayuda = true; ppGuarda(); }));
}
// las dos barras de volumen de core (OPCIONES.sonido): efectos y música por separado, en Opciones y en la pausa
const ppParVolumen = campo => [() => SAVE[campo], v => { SAVE[campo] = v; ppGuarda(); applyVolume(); }];   // leer y guardar un volumen de SAVE (vol o mus)
const ppBarrasSonido = () => OPCIONES.sonido({ efectos: ppParVolumen('vol'), musica: ppParVolumen('mus') });   // también en Opciones por bloques (js/comun/pantallas/opciones-pantalla.js)
function ppFilasSonido() {
  const l = document.createElement('div'); l.className = 'opt-list';
  l.append(ppBarrasSonido());
  return l;
}
// OPCIONES (Daniel, 31-10-2026; por bloques desde la tarea 430, ADR 240): ppOpciones está en js/comun/pantallas/opciones-pantalla.js
// empezar de nuevo borra el camino: se pregunta antes (las monedas, perlas, ayudas y récords no se pierden)
function ppConfirmaDeNuevo() {
  const t = ppAbre(`<h2>${tr('¿Empezar de nuevo?')}</h2><p class="pp-sub">${tr('Vuelves al nivel 1, sin camino ni equipo. Guardas monedas, perlas y ayudas.')}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('SÍ, DE NUEVO'), 'pp-btn2 pp-sec', () => { ppCierra(); ppEmpieza(false); }));
  col.appendChild(ppBoton(tr('NO, VOLVER'), 'pp-btn', ppOpciones));
}
/* ---------- la pausa ----------
   En un nivel: seguir, salir del nivel (vuelves al camino; si ya has tocado, cuesta un corazón y el nivel se repite entero) o ir
   al menú principal (el camino queda guardado y la portada ofrece SEGUIR). En el camino: seguir o menú principal. Y el sonido. */
// el aviso de salir a medias (ppSalNivel, js/comun/partida/partida.js): con corazones infinitos no se pierde ninguno, y se dice (Pepins, tarea 250)
function ppPausaAviso(T) {
  const companero = ppEsDueloEscondido(T);
  if (ppInfinitas()) return companero ? tr('Tienes corazones infinitos: si sales, solo pierdes al compañero.') : tr('Tienes corazones infinitos: si sales, no pierdes ninguno.');
  return companero ? tr('Si sales, pierdes un corazón y al compañero.') : tr('Si sales ahora pierdes un corazón.');
}
// ¿salir del nivel T cuesta algo? Ya has tocado (SAVE.dentro: los niveles gratis no lo marcan) y pierdes un corazón o al compañero
const ppSalirCuesta = T => !!T && !!SAVE.dentro && (!ppInfinitas() || !!ppEsDueloEscondido(T));
// doble confirmación al salir (Pepins, tarea 250): si cuesta algo, se pregunta con el aviso; si es gratis, se sale directo
function ppConfirmaSalir(T, salir) {
  if (!ppSalirCuesta(T)) { salir(); return; }
  const t = ppAbre(`<h2>${tr('¿Salir del nivel?')}</h2><p class="pp-sub">${ppPausaAviso(T)}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppQuitaPausa));
  col.appendChild(ppBoton(tr('SÍ, SALIR'), 'pp-btn2 pp-volver', salir));
}
function ppPausa() {
  if (!$pp('#pp-modal').hidden) return;
  const enNivel = PP_PANT.actual === 'sala';
  PP_PANT.pausa = true; fire('pp-pausa');   // lo que corre encima del nivel se corta (la entrada de un místico, js/comun/misticos/misticos-escena.js)
  const t = ppAbre(`<h2>${tr('Pausa')}</h2>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('SEGUIR'), 'pp-btn', ppQuitaPausa));
  const modo = PP_PANT.actual;   // Memoria y el duelo dan su botón de salir (js/comun/pantallas/modos.js)
  if (PP_MODOS.tiene(modo, 'salir')) col.appendChild(ppBoton(PP_MODOS.pide(modo, 'textoSalir'), 'pp-btn2 pp-volver', () => { ppQuitaPausa(); PP_MODOS.pide(modo, 'salir'); }));
  if (!enNivel) col.appendChild(ppBoton(tr('Tienda'), 'pp-btn2 pp-pago', () => { PP_PANT.pausa = false; ppTienda(null, 'ofertas'); }));
  const T = enNivel && PP_P ? PP_P.T : null;   // los dos botones de salir piden confirmación si cuesta (ppConfirmaSalir)
  if (enNivel) PP_PAUSA_REINICIAR.pon(col, T);   // REINICIAR NIVEL, entre SEGUIR y salir (tarea 859)
  // salir a medias, si ya has tocado, cuesta un corazón (como en Candy Crush): se avisa en el texto
  if (enNivel && SAVE.dentro) col.insertAdjacentHTML('beforeend', `<p class="pp-sub">${ppPausaAviso(PP_P.T)}</p>`);
  if (enNivel) col.appendChild(ppBoton(tr('Salir del nivel'), 'pp-btn2 pp-volver', () => ppConfirmaSalir(T, () => { ppQuitaPausa(); ppSalNivel(); PP_P.T = null; ppAlCamino(); })));
  col.appendChild(ppBoton(tr('Menú principal'), 'pp-btn2 pp-volver', () => ppConfirmaSalir(T, () => { ppQuitaPausa(); if (PP_P && PP_P.T) ppSalNivel(); ppGuardaCamino(); PP_P = null; ppIrA('titulo'); })));
  col.appendChild(ppFilasSonido());
}
function ppQuitaPausa() { ppCierra(); }   // cerrar la ventana ya acaba con la pausa (ppCierra)
/* ---------- el tutorial de Lola: en js/comun/pantallas/lola.js ---------- */

;
// Fans of Pop · OPCIONES POR BLOQUES (tarea 430, boceto B de Pepins; «codigo» = CÓDIGO REGALO, tarea 118): qué bloques lleva la ventana de Opciones, con qué filas y en qué orden.
// Solo datos y reglas, sin DOM ni SAVE: la ventana la pinta js/comun/pantallas/opciones-pantalla.js. «empezar» (EMPEZAR DE NUEVO) solo sale con un camino
// empezado, como en la columna de siempre; un bloque que se queda sin filas no sale.
'use strict';
const PP_OPC_BLOQUES = (() => {
  const BLOQUES = Object.freeze([
    { titulo: 'SONIDO', filas: ['sonido', 'vibracion'] },
    { titulo: 'JUEGO', filas: ['idioma', 'ahorro', 'inclinar', 'consejos', 'directo'] },
    { titulo: 'CUENTA', filas: ['cuenta', 'codigo'] },
    { titulo: 'AYUDA Y MÁS', filas: ['ayuda', 'legal', 'empezar'] },
  ]);
  // estado: { caminoEmpezado } → [{ titulo, filas: [id…] }]
  function bloques(estado) {
    const sale = id => id !== 'empezar' || !!(estado && estado.caminoEmpezado);
    return BLOQUES.map(b => ({ titulo: b.titulo, filas: b.filas.filter(sale) })).filter(b => b.filas.length > 0);
  }
  return { bloques };
})();

;
// Fans of Pop · la ventana de OPCIONES por bloques (tarea 430, boceto B de Pepins): Sonido, Juego, Cuenta y «Ayuda y más», con las filas
// comunes de core (OPCIONES de core/js/sistema/opciones-comunes.js, AHORRO y la fila de Cuenta, que trae dentro «Datos de partida anónimos»)
// y el estilo de Pop (css/opciones.css). Qué filas y en qué orden: PP_OPC_BLOQUES (js/comun/pantallas/opciones-bloques.js).
// Es la única ventana de Opciones desde que Pepins la dio por buena (27-11-2026): la columna de botones de antes y su flag «opciones-bloques» ya no están.
// También las dos ventanas que se abren desde aquí: NOVEDADES (la lista NEWS de js/novedades.js) y CRÉDITOS. Las dos vuelven a Opciones.
'use strict';
function ppOpcBotones(...botones) { const d = document.createElement('div'); d.className = 'pp-op-botones'; d.append(...botones); return d; }
const ppOpcBoton = (texto, f, clase = 'pp-sec') => ppBoton(texto, 'pp-btn2 ' + clase, f);
// las páginas legales de la web (privacidad/ y condiciones/), en una pestaña aparte y en el idioma del juego, como las enlaza la fila de Cuenta de core
function ppOpcWeb(pagina) {
  const base = location.pathname.replace(/games\/[^/]*\/.*$/, '');
  window.open(base + pagina + '/?idioma=' + encodeURIComponent(IDIOMA.actual), '_blank', 'noopener');
}
// la fila de Cuenta de core (con «Datos de partida anónimos» dentro); si core no la ha puesto, al menos el interruptor de los datos
function ppOpcCuenta() {
  return OPCIONES.cuenta() || OPCIONES.interruptor(tr('Datos de partida anónimos'), '', () => DATOS.activo(), v => DATOS.poner(v));
}
// «Ayuda y más» es una lista blanca, no botones (tarea 1022): cada fila, un punto de su color y la flecha
function ppOpcFila(texto, punto, f) { const b = ppBoton(texto, 'pp-op-fila', f); b.style.setProperty('--punto', punto); return b; }
function ppOpcLista(cual, ...filas) { const d = document.createElement('div'); d.className = 'pp-op-lista ' + cual; d.append(...filas); return d; }
// las páginas legales y los créditos; en la app, y solo donde la ley lo pide (Europa), también ANUNCIOS para cambiar la respuesta al mensaje de
// consentimiento de Google (ANUNCIOS.privacidadRequerida de core, ADR 409). Se añade cuando Google responde, sin hacer esperar a la ventana.
function ppOpcLegal() {
  const lista = ppOpcLista('pp-op-abajo', ppOpcFila(tr('Privacidad'), '#4fc25a', () => ppOpcWeb('privacidad')), ppOpcFila(tr('Condiciones'), '#22b8b0', () => ppOpcWeb('condiciones')), ppOpcFila(tr('Créditos'), '#ffb800', ppOpcCreditos));
  if (typeof ANUNCIOS !== 'undefined') ANUNCIOS.privacidadRequerida().then(si => { if (si) lista.append(ppOpcFila(tr('Anuncios'), '#3f8ff0', () => ANUNCIOS.abrePrivacidad())); });
  return lista;
}
const PP_OPC_FILAS = {
  sonido: () => ppBarrasSonido(),
  vibracion: () => OPCIONES.interruptor(tr('Vibración'), tr('El móvil tiembla un poco al hacer pop.'), () => !SAVE.sinVibrar, v => { SAVE.sinVibrar = !v; ppGuarda(); }),
  idioma: () => OPCIONES.idioma(),
  ahorro: () => AHORRO.fila(),
  inclinar: () => (typeof INCLINACION !== 'undefined' ? INCLINACION.fila() : null),   // las cositas del fondo como en agua (tarea 655)
  consejos: () => OPCIONES.interruptor(tr('Consejos de Lola'), tr('Lola te explica lo nuevo cuando sale.'), () => !SAVE.sinConsejos, v => { SAVE.sinConsejos = !v; ppGuarda(); }),
  directo: () => (typeof DIRECTO !== 'undefined' ? DIRECTO.fila() : null),   // solo a quien ve cosas de pruebas (core/js/sistema/directo.js)
  cuenta: ppOpcCuenta,
  codigo: () => ppOpcBotones(ppOpcBoton(tr('CÓDIGO REGALO'), ppCodigoAbre, 'pp-cobrar')),   // la ventana de js/comun/tienda/codigos-pantalla.js (tarea 118)
  ayuda: () => ppOpcLista('pp-op-arriba', ppOpcComoSeJuega(), ppOpcFila(tr('Novedades'), '#ff8a2a', ppOpcNovedades)),
  legal: ppOpcLegal,
  empezar: () => ppOpcBotones(ppOpcBoton(tr('EMPEZAR DE NUEVO'), ppConfirmaDeNuevo, 'pp-op-azul')),
};
// la agenda de Lola (tarea 588, Pepins 05-12-2026) ocupa el sitio de «Cómo se juega» y al cerrarla se vuelve aquí
const ppOpcComoSeJuega = () => ppOpcFila(tr('Agenda de Lola'), '#ff5c8f', () => PP_AGENDA_VISTA.abre(null, ppOpciones));
function ppOpciones() {
  const t = ppAbre(`<h2>${tr('Opciones')}</h2>`);
  const caja = document.createElement('div'); caja.className = 'pp-op'; t.appendChild(caja);
  for (const b of PP_OPC_BLOQUES.bloques({ caminoEmpezado: ppHayCamino() })) {
    const h = document.createElement('h3'); h.className = 'pp-op-grupo'; h.textContent = tr(b.titulo);
    const l = document.createElement('div'); l.className = 'opt-list';
    for (const id of b.filas) { const f = PP_OPC_FILAS[id](); if (f) l.append(f); }
    caja.append(h, l);
  }
  caja.append(OPCIONES.versionTexto(tr('Fans of Pop · versión {v}', { v: VERSION }), 'opt-ver pp-op-ver'));
  ppBotonVolver(t, ppCierra, { tema: 'opciones' });
}
// las novedades del juego, la más nueva primero (los mismos textos que la tarjeta de la librería; su inglés, idioma/en-novedades.js).
// Las notas de broma solo de la versión más nueva, con su título; las de antes, solo lo real
function ppOpcNovedades() {
  const lista = l => (l && l.length ? `<ul>${l.map(x => `<li>${tr(x)}</li>`).join('')}</ul>` : '');
  const broma = n => (n.joke && n.joke.length ? '<h4>' + tr('NOTAS DE MICROBLIZZ Y PHONY') + '</h4>' + lista(n.joke) : '');
  const cuerpo = NEWS.map((n, i) => `<h4>${i ? tr('VERSIÓN') + ' ' + n.v : tr('LO NUEVO')}</h4>${lista(n.real)}${i ? '' : broma(n)}`).join('');
  const t = ppAbre(`<h2>${tr('NOVEDADES')}</h2><div class="pp-op-texto">${cuerpo}</div>`);
  ppBotonVolver(t, ppOpciones, { tema: 'opciones' });
}
function ppOpcCreditos() {
  const t = ppAbre(`<h2>${tr('CRÉDITOS')}</h2><div class="pp-op-texto pp-op-creditos">
    <p><b>Fans of Pop</b></p><p>${tr('Un juego de Fans Of, hecho por Arkioner y Pepins.')}</p>
    <p>${tr('Fans of Pop · versión {v}', { v: VERSION })}</p></div>`);
  ppBotonVolver(t, ppOpciones, { tema: 'opciones' });
}

;
// Fans of Pop · las reglas de «hay más abajo» (tarea 436, boceto A de Pepins): si una ventana que se desliza aún tiene algo por debajo
// de lo que se ve, y dónde va la flechita de una lista de dentro. Solo números, sin DOM: el aviso que las usa está en js/comun/pantallas/hay-mas.js.
'use strict';
const PP_HAY_MAS = {
  // arriba: lo ya bajado (scrollTop); alto: lo que se ve; total: lo que mide todo; margen: los píxeles del final que no cuentan
  // (el navegador redondea y una ventana que «sobra» por 2 px no se desliza de verdad)
  queda(arriba, alto, total, margen = 6) {
    return total - alto - arriba > margen;
  },
  // la flechita de una lista: centrada en su fondo, en medidas del juego (escala = pantalla / juego; el escenario va escalado).
  // lista, zona y caja: { left, top, right, bottom } en pantalla. zona = lo visible de la ventana (bajo su franja de título);
  // caja = donde se cuelga la flecha. La flecha ocupa los `alto` px del juego de encima del fondo: si no caben enteros dentro de la
  // zona (la ventana está bajada y el fondo queda bajo el título, o subida y queda debajo), no se ve.
  flecha(lista, zona, caja, escala = 1, alto = 42) {
    const e = escala > 0 ? escala : 1;
    return {
      x: ((lista.left + lista.right) / 2 - caja.left) / e,
      y: (lista.bottom - caja.top) / e,
      ve: lista.bottom <= zona.bottom + 1 && lista.bottom - alto * e >= zona.top,
    };
  },
};

;
// Fans of Pop · el aviso de «hay más abajo» en las ventanas que se deslizan (tarea 436, boceto A de Pepins): sin barras de
// desplazamiento (css/barras.css) no se notaba que una ventana seguía. Abajo sale un difuminado con una flechita tenue que bota:
// - en la ventana (#pp-tarjeta), un aviso pegado al fondo, como la franja del título se pega arriba, con el marco repintado encima;
// - en las listas que se deslizan por dentro (tienda, pase, ranking, perfil…), el difuminado en la propia lista y la flechita suelta
//   encima, en su fondo.
// Se va al llegar al final y no sale en lo que no se desliza. Las cuentas: PP_HAY_MAS (js/comun/pantallas/hay-mas-regla.js). El dibujo: css/hay-mas.css.
'use strict';
const PP_HAY_MAS_VISTA = {
  // las listas con desplazamiento propio dentro de una ventana (las de overflow auto de css/pop.css, tienda.css, pase.css, duelo.css, perfil.css, amigos.css y memoria.css)
  LISTAS: '.pp-packs, .pp-pase, .pp-ranking, .pp-pf-lista, .pp-cz-lista, .pp-mem-mundos',
  // los pies de algunas ventanas (Amigos, pase): si están pegados abajo (sticky), el aviso va justo encima de ellos
  PIES: ['.pp-am-pie', '.pp-pase-pie', '.pp-pase-cajon'].map(s => ':scope > ' + s).join(', '),
  pedido: false,      // ya hay una mirada pedida para el siguiente fotograma
  tamanos: null,      // vigila el tamaño de lo de dentro de la ventana (imágenes que cargan, el cajón del pase que se abre)

  // se desliza de verdad (overflow auto o scroll; Memoria a pantalla completa es hidden) y queda algo debajo
  queda(c) {
    const o = getComputedStyle(c).overflowY;
    return (o === 'auto' || o === 'scroll') && PP_HAY_MAS.queda(c.scrollTop, c.clientHeight, c.scrollHeight);
  },
  flechaNueva() {
    const f = document.createElement('span'); f.className = 'pp-hay-mas-flecha'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
    return f;
  },
  // el aviso de la ventana `t`: se crea la primera vez (encima del pie, si lo hay) y se coloca en el fondo de lo que se ve
  aviso(t) {
    let a = t.querySelector(':scope > .pp-hay-mas');
    const pie = [...t.querySelectorAll(this.PIES)].find(p => getComputedStyle(p).position === 'sticky') || null;
    if (!a) { a = document.createElement('div'); a.className = 'pp-hay-mas'; a.setAttribute('aria-hidden', 'true'); a.append(this.flechaNueva()); }
    // siempre lo último (o justo antes del pie): si una ventana añade algo después, el aviso baja; si no, se quedaría a media lista
    if (a.parentNode !== t || a.nextElementSibling !== (pie || null)) t.insertBefore(a, pie);
    const est = getComputedStyle(t);
    a.style.marginTop = -(a.offsetHeight + (parseFloat(est.rowGap) || 0)) + 'px';   // no ocupa sitio: se pinta sobre lo de abajo
    // el sticky se mide desde dentro del relleno (como la franja del título, css/pop.css): para llegar al borde, el relleno en negativo
    a.style.bottom = (pie ? pie.offsetHeight : -(parseFloat(est.paddingBottom) || 0)) + 'px';
    a.classList.toggle('pp-hay-mas-pie', !!pie);
    return a;
  },
  // la flechita de cada lista de `listas`, suelta en #pp-modal y puesta en el fondo de su lista (PP_HAY_MAS.flecha)
  flechas(m, t, listas) {
    const sueltas = [...m.querySelectorAll(':scope > .pp-hay-mas-suelta')];
    const rm = m.getBoundingClientRect(), rt = t.getBoundingClientRect(), cab = t.querySelector(':scope > .pp-cab');
    const zona = { top: cab ? cab.getBoundingClientRect().bottom : rt.top, bottom: rt.bottom };
    const escala = rm.width / m.offsetWidth;
    listas.forEach((l, i) => {
      let f = sueltas[i];
      if (!f) { f = this.flechaNueva(); f.classList.add('pp-hay-mas-suelta'); m.append(f); }
      const p = PP_HAY_MAS.flecha(l.getBoundingClientRect(), zona, rm, escala);
      f.hidden = !p.ve;
      f.style.left = p.x + 'px'; f.style.top = p.y + 'px';
    });
    for (const f of sueltas.slice(listas.length)) f.remove();
  },
  // lo de dentro de la ventana, vigilado por tamaño. Solo se cambia lo vigilado si cambian las piezas (otra ventana): empezar a vigilar
  // avisa una vez, y hacerlo en cada mirada no pararía nunca
  vigilados: [],
  vigila(t) {
    const hijos = [...t.children].filter(h => !h.classList.contains('pp-hay-mas'));
    if (hijos.length === this.vigilados.length && hijos.every((h, i) => h === this.vigilados[i])) return;
    this.tamanos.disconnect();
    for (const h of hijos) this.tamanos.observe(h);
    this.vigilados = hijos;
  },
  mira() {
    const m = document.querySelector('#pp-modal'), t = document.querySelector('#pp-tarjeta');
    if (!m || !t) return;
    // cerrada, o la victoria y la derrota (caben siempre, ppVicEncaja, y no llevan fondo de ventana): sin avisos
    const nada = m.hidden || t.classList.contains('pp-gana');
    const queda = !nada && this.queda(t);
    if (queda || t.querySelector(':scope > .pp-hay-mas')) this.aviso(t).classList.toggle('pp-hay-mas-si', queda);
    const listas = [];
    for (const l of t.querySelectorAll(this.LISTAS)) {
      const q = !nada && this.queda(l);
      l.classList.toggle('pp-hay-mas-lista', q);
      if (q) listas.push(l);
    }
    this.flechas(m, t, listas);
    if (this.tamanos && !nada) this.vigila(t);
  },
  // se mira al cambiar lo de dentro, su tamaño o la clase de la ventana, al deslizar y al girar el móvil; una vez por fotograma
  pide() {
    if (this.pedido) return;
    this.pedido = true;
    requestAnimationFrame(() => { this.pedido = false; this.mira(); });
  },
  empieza() {
    const m = document.querySelector('#pp-modal'), t = document.querySelector('#pp-tarjeta');
    if (!m || !t) return;
    const pide = () => this.pide();
    new MutationObserver(pide).observe(t, { childList: true, subtree: true });
    new MutationObserver(pide).observe(t, { attributes: true, attributeFilter: ['class'] });   // p. ej. el cajón del pase
    new MutationObserver(pide).observe(m, { attributes: true, attributeFilter: ['hidden'] });
    if (typeof ResizeObserver === 'function') this.tamanos = new ResizeObserver(pide);
    m.addEventListener('scroll', pide, { capture: true, passive: true });   // el scroll no sube: se coge al bajar
    m.addEventListener('animationend', pide);   // la ventana entra con animación: al acabar se vuelve a medir dónde va cada flechita
    addEventListener('resize', pide);
    this.pide();
  },
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => PP_HAY_MAS_VISTA.empieza());
else PP_HAY_MAS_VISTA.empieza();

;
// Fans of Pop · qué clases de estilo lleva la pantalla según lo que hay en ella (tarea 693, ADR 355). Los estilos preguntaban con
// :has() («la ventana que lleva dentro la victoria», «la pantalla con una ventana abierta»), y un navegador anterior a Chrome 105
// tira esas reglas enteras: la victoria salía sin su fondo y Lola tapaba los botones. Ahora la pregunta la contesta el código y el
// estilo solo mira una clase. Aquí van las cuentas, sin DOM; quien mira la pantalla y pone las clases: js/comun/pantallas/clases-pantalla.js.
'use strict';
const PP_CLASES_PANTALLA = {
  // lo que lleva dentro la ventana (#pp-modal) → las clases que se le ponen a ella. pp-m-barra: enseña la barra de monedas de arriba
  DENTRO: {
    'pp-gana': ['pp-m-gana', 'pp-m-barra'],
    'pp-pase-ventana': ['pp-m-barra'],
    'pp-rg-toma': ['pp-m-barra'],
    'pp-tienda': ['pp-m-tienda'],
    'pp-agenda': ['pp-m-agenda'],
    'pp-mem-pantalla': ['pp-m-memoria'],
    'pp-rank-pantalla': ['pp-m-ranking'],
  },
  VENTANA: ['pp-m-gana', 'pp-m-barra', 'pp-m-tienda', 'pp-m-agenda', 'pp-m-memoria', 'pp-m-ranking'],
  // las de la pantalla entera (#pp-ui): hay una ventana abierta, está el cartel de «¡Toques extra!», Lola tapa todo hasta ¡VALE!
  UI: ['pp-con-ventana', 'pp-con-fiesta', 'pp-lola-tapa'],
  BARRA_LLENA: 6,     // botones a la vista con los que la barra de abajo encoge letras y dibujos
  AYUDAS_MUCHAS: 4,   // botones de ayuda con los que la barra de ayudas se aprieta (Pesadilla: hasta 5)
  // marcas: las claves de DENTRO que hay ahora dentro de la ventana
  ventana(marcas) {
    return this.VENTANA.filter(c => marcas.some(m => (this.DENTRO[m] || []).includes(c)));
  },
  // foto: { ventana, fiesta, lolaTapa }, cada uno verdadero o falso
  ui(foto) {
    const si = { 'pp-con-ventana': foto.ventana, 'pp-con-fiesta': foto.fiesta, 'pp-lola-tapa': foto.lolaTapa };
    return this.UI.filter(c => !!si[c]);
  },
  barraLlena(visibles) { return visibles >= this.BARRA_LLENA; },
  ayudasMuchas(botones) { return botones >= this.AYUDAS_MUCHAS; },
  // de las clases `propias`, cuáles hay que poner y cuáles quitar para pasar de `tiene` a `debe` (las demás clases no se tocan)
  cambios(propias, tiene, debe) {
    return {
      pon: propias.filter(c => debe.includes(c) && !tiene.includes(c)),
      quita: propias.filter(c => !debe.includes(c) && tiene.includes(c)),
    };
  },
};

;
// Fans of Pop · pone en la pantalla las clases de estilo que dicen qué hay en ella (tarea 693, ADR 355): ventana abierta, qué
// ventana es, Lola tapando, barra de abajo con seis botones y barra de ayudas con cuatro o más. Mira la pantalla cada vez que
// cambia (como el aviso de «hay más abajo», js/comun/pantallas/hay-mas.js) y antes de que se pinte, así que ninguna pantalla tiene
// que acordarse de avisar. Qué clase toca en cada caso: PP_CLASES_PANTALLA (js/comun/pantallas/clases-pantalla-regla.js).
// Los estilos que las usan: css/victoria.css, victoria-panel.css, lola.css, pop.css, tienda.css, duelo.css, agenda.css, memoria.css, amigos.css, ayudas.css y companeros.css.
'use strict';
const PP_CLASES_PANTALLA_VISTA = {
  // deja en `el`, de las clases `propias`, justo las de `debe`; si ya está bien no escribe nada (escribir despertaría otra vez al vigilante)
  deja(el, propias, debe) {
    const c = PP_CLASES_PANTALLA.cambios(propias, Array.from(el.classList), debe);
    if (c.pon.length) el.classList.add(...c.pon);
    if (c.quita.length) el.classList.remove(...c.quita);
  },
  mira() {
    const R = PP_CLASES_PANTALLA, ui = document.querySelector('#pp-ui'), m = document.querySelector('#pp-modal');
    if (!ui || !m) return;
    this.deja(m, R.VENTANA, R.ventana(Object.keys(R.DENTRO).filter(k => m.querySelector('.' + k))));
    this.deja(ui, R.UI, R.ui({
      ventana: !m.hidden,
      fiesta: !!ui.querySelector('.pp-fiesta-toques'),
      lolaTapa: !!ui.querySelector('#pp-lola.pp-bloquea:not([hidden])'),
    }));
    for (const b of ui.querySelectorAll('.pp-barra')) {
      const visibles = Array.from(b.children).filter(h => !h.hidden).length;
      this.deja(b, ['pp-barra-llena'], R.barraLlena(visibles) ? ['pp-barra-llena'] : []);
    }
    const a = ui.querySelector('#pp-ayudas');
    if (a) this.deja(a, ['pp-ayudas-muchas'], R.ayudasMuchas(a.children.length) ? ['pp-ayudas-muchas'] : []);
  },
  empieza() {
    const ui = document.querySelector('#pp-ui');
    if (!ui) return;
    // lo que entra y sale, lo que se esconde (hidden) y las clases; el aviso llega antes de pintar, con todos los cambios juntos
    new MutationObserver(() => this.mira()).observe(ui, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    this.mira();
  },
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => PP_CLASES_PANTALLA_VISTA.empieza());
else PP_CLASES_PANTALLA_VISTA.empieza();

;
// Fans of Pop · LA BARRA DE LA PORTADA (tarea #143, ADR 176; Pepins, 20-11-2026: «barra abajo con iconos»): cada botón de la barra
// lleva su dibujo (el que pintó Yoshi o, si no carga, uno hecho con código, contorno grueso, sin emojis) y su nombre debajo. Los botones siguen siendo los de index.html
// (#pp-tienda, #pp-amigos, #pp-companeros, #pp-perfil, #pp-duelo, #pp-opciones); aquí solo se les pone el dibujo y el texto en su idioma.
'use strict';
// los dibujos, en un cuadro de 48: relleno blanco y contorno del color del botón (currentColor, que pone css/portada.css)
const PP_BARRA_ICONOS = Object.freeze({
  // AMIGOS (tarea #145): dos caritas sonrientes y un corazón rosa encima
  amigos: '<circle cx="14" cy="31" r="11"/><circle cx="34" cy="31" r="11"/><circle cx="10.5" cy="29" r="1.7" class="pp-ojo"/><circle cx="17.5" cy="29" r="1.7" class="pp-ojo"/><circle cx="30.5" cy="29" r="1.7" class="pp-ojo"/><circle cx="37.5" cy="29" r="1.7" class="pp-ojo"/><path d="M10 34q4 4 8 0M30 34q4 4 8 0" fill="none" stroke-width="2.6" stroke-linecap="round"/><path d="M24 22 16.5 14.5a4.6 4.6 0 0 1 7.5-5.3 4.6 4.6 0 0 1 7.5 5.3z" class="pp-cor"/>',
  companeros: '<circle cx="17" cy="27" r="11"/><circle cx="32" cy="22" r="11"/><circle cx="29" cy="21" r="1.6" class="pp-ojo"/><circle cx="35" cy="21" r="1.6" class="pp-ojo"/><circle cx="14" cy="26" r="1.6" class="pp-ojo"/><circle cx="20" cy="26" r="1.6" class="pp-ojo"/>',
  inicio: '<path d="M24 6 4 23h6v19h11V31h6v11h11V23h6z"/>',   // la casa de INICIO, en la barra del camino (js/comun/camino/camino-barra.js)
  perfil: '<circle cx="24" cy="17" r="10"/><path d="M8 42c1-10 8-14 16-14s15 4 16 14z"/>',
  duelo: '<path d="M27 4 11 27h11l-4 17 19-25H26z"/>',
  opciones: '<circle cx="24" cy="24" r="14" fill="none" stroke-width="9" stroke-dasharray="5.5 5.5" class="pp-dientes"/><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="4.5" class="pp-ojo"/>',
});
// los dibujos pintados por Yoshi (tarea #357, Pepins 25-11-2026): img-liso/bi-<clave>.png
// la tienda no: Pepins prefiere el estuche de perlas de siempre a la bolsa de Yoshi (reporte 57, tarea 632, 05-12-2026)
const PP_BARRA_PINTADOS = Object.freeze(['amigos', 'companeros', 'duelo', 'inicio', 'opciones', 'perfil']);
// el dibujo de código de un botón (el de siempre, y el respaldo del pintado): SVG o, la tienda, la imagen de perlas
function ppBarraRespaldo(clave) {
  if (clave === 'torre') return `<img class="pp-barra-ico" src="${ppDibujoRuta('to-torre')}" alt="" style="image-rendering:auto">`;   // la Torre del CEO de Yoshi (tarea 619)
  if (clave === 'tienda') return `<img class="pp-barra-ico" src="${ppDibujoRuta('i-perlas')}" alt=""${PP_LISO ? ' style="image-rendering:auto"' : ''}>`;
  return `<svg class="pp-barra-ico" viewBox="0 0 48 48" aria-hidden="true">${PP_BARRA_ICONOS[clave] || ''}</svg>`;
}
// el dibujo de un botón: el pintado (marcado con data-respaldo para volver al de código si no carga)
function ppBarraIcono(clave) {
  if (!PP_BARRA_PINTADOS.includes(clave)) return ppBarraRespaldo(clave);
  return `<img class="pp-barra-ico" src="${ppDibujoRuta('bi-' + clave)}" alt="" data-respaldo="${clave}" style="image-rendering:auto">`;
}
// pone dibujo y nombre a un botón de la barra (el candado de primeros pasos se añade después, en ppPrimerosPortada); si el dibujo
// pintado no carga, en su sitio va el de código
// un nombre largo (COMPAÑEROS) no cabe en su botón cuando la barra lleva 6: va con letra más pequeña (css/portada.css, .pp-largo;
// reporte 101, tarea 479)
const PP_BARRA_LARGO = 8;
const ppBarraLargo = texto => [...texto].length > PP_BARRA_LARGO;
function ppBarraBoton(sel, clave, texto) {
  const b = $pp(sel); if (!b) return null;
  b.innerHTML = `${ppBarraIcono(clave)}<b${ppBarraLargo(texto) ? ' class="pp-largo"' : ''}>${texto}</b>`;
  const img = b.querySelector('img[data-respaldo]');
  if (img) img.onerror = () => { img.outerHTML = ppBarraRespaldo(clave); };
  return b;
}
// los nombres de la barra y de la fila de Memoria y Ranking, en el idioma de cada uno (lo llama ppIrA('titulo'))
function ppBarraRotulos() {
  ppBarraBoton('#pp-tienda', 'tienda', tr('TIENDA'));
  ppBarraBoton('#pp-duelo', 'duelo', tr('DUELOS'));
  ppBarraBoton('#pp-opciones', 'opciones', tr('OPCIONES'));
  $pp('#pp-memoria').textContent = tr('MEMORIA');
  $pp('#pp-ranking').textContent = tr('RANKING');
  $pp('#pp-relax').textContent = tr('RELAX');
  PP_MODOS.pide('diario', 'boton');   // el tablero del día (js/modos/diario/diario.js)
  $pp('#pp-relax').hidden = !ppEsPruebas();
  $pp('#pp-relax').parentElement.classList.toggle('pp-fila-tres', ppEsPruebas());   // el modo relax, de momento solo en la alfa (tarea 964)
}

;
// Fans of Pop · VISÍTANOS (dominio; tarea 953, ADR 452): el premio por visitar nuestras redes, una sola vez por cada una. Se premia la VISITA:
// el juego no sabe si luego se les sigue. Puro: sin SAVE, reloj, DOM ni textos.
// Lo guardado: { cobradas: { id: true }, salio: id | '' }. `salio` es la red a la que se ha salido y cuyo premio aún no se ha dado
// (así llega aunque el móvil cierre el juego mientras se mira la red). Los errores son resultados con nombre: no_existe, ya_cobrada, sin_visita.
'use strict';
const PP_REDES = Object.freeze((() => {
  const MINUTOS = 30;   // corazones sin fin por cada red
  const LISTA = Object.freeze([
    Object.freeze({ id: 'tiktok', nombre: 'TikTok', url: 'https://www.tiktok.com/@fansof.games' }),
    Object.freeze({ id: 'instagram', nombre: 'Instagram', url: 'https://www.instagram.com/fansof.pop/' }),
  ]);
  const existe = id => LISTA.some(r => r.id === id);
  const error = e => Object.freeze({ ok: false, error: e });
  // lo guardado, limpio (vale con null o con basura)
  function limpio(g) {
    const c = (g && g.cobradas) || {}, cobradas = {};
    for (const r of LISTA) if (c[r.id]) cobradas[r.id] = true;
    const salio = g && existe(g.salio) && !cobradas[g.salio] ? g.salio : '';
    return { cobradas, salio };
  }
  const pendientes = g => { const c = limpio(g).cobradas; return LISTA.filter(r => !c[r.id]); };
  // qué botones salen: los pendientes de cobrar, y nunca a quien el juego sabe que es menor
  const visibles = ({ edad, guardado }) => (edad !== 'menor' ? pendientes(guardado) : []);
  // el juego se ha ido a la red `id`
  function sale(g, id) {
    if (!existe(id)) return error('no_existe');
    const s = limpio(g);
    if (s.cobradas[id]) return error('ya_cobrada');
    return Object.freeze({ ok: true, guardado: { cobradas: s.cobradas, salio: id } });
  }
  // el juego ha vuelto: el premio de la red a la que se salió
  function vuelve(g) {
    const s = limpio(g), id = s.salio;
    if (!id) return error('sin_visita');
    return Object.freeze({ ok: true, id, minutos: MINUTOS, guardado: { cobradas: { ...s.cobradas, [id]: true }, salio: '' } });
  }
  return { MINUTOS, LISTA, pendientes, visibles, sale, vuelve };
})());
if (typeof module !== 'undefined') module.exports = PP_REDES;

;
// Fans of Pop · VISÍTANOS (adaptador; tarea 953): el botón de la portada, abrir la red y dar el premio al volver. Las reglas, en
// js/comun/redes/redes-reglas.js (PP_REDES). Estilo: css/redes.css. «Volver» es que la página se haya ocultado y se vea otra vez
// (o que, si el móvil cerró el juego, se vuelva a abrir la portada).
'use strict';
const PP_REDES_ICONOS = Object.freeze({
  tiktok: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="14" fill="#111" stroke="#fff" stroke-width="3"/><g fill="none" stroke-width="5" stroke-linecap="round"><path d="M25 11v19a7 7 0 1 1-7-7" stroke="#25f4ee" transform="translate(-1.6 -1)"/><path d="M25 11v19a7 7 0 1 1-7-7" stroke="#fe2c55" transform="translate(1.6 1)"/><path d="M25 11v19a7 7 0 1 1-7-7M25 11q2 9 11 9" stroke="#fff"/></g></svg>',
  instagram: '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="pp-ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffc93c"/><stop offset=".5" stop-color="#ff6a2b"/><stop offset="1" stop-color="#ee2a6b"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="14" fill="url(#pp-ig)" stroke="#fff" stroke-width="3"/><g fill="none" stroke="#fff" stroke-width="3.6"><rect x="11" y="11" width="26" height="26" rx="8"/><circle cx="24" cy="24" r="6.5"/></g><circle cx="32" cy="16" r="2.4" fill="#fff"/></svg>',
});
let ppRedesAbierta = '', ppRedesCaduca = 0;   // la red que se acaba de pulsar: solo cuenta como visita si la página se oculta enseguida
const PP_REDES_ESPERA = 5000;

// en la app se abre fuera del juego (como core/js/sistema/promo-juegos.js); en la web, en otra pestaña
function ppRedesAbre(red) {
  play('select');
  ppRedesAbierta = red.id;
  clearTimeout(ppRedesCaduca);   // si no se abre (bloqueado, sin app), que ocultar el juego más tarde no cuente como visita
  ppRedesCaduca = setTimeout(() => { ppRedesAbierta = ''; }, PP_REDES_ESPERA);
  const C = window.Capacitor, app = !!(C && C.isNativePlatform && C.isNativePlatform()), Br = app && C.Plugins && C.Plugins.Browser;
  if (Br && Br.open) Br.open({ url: red.url }).catch(e => { ppRedesAbierta = ''; console.warn('Pop: no se ha podido abrir ' + red.nombre, e); });
  else window.open(red.url, app ? '_system' : '_blank', 'noopener');
}

// pinta la franja, pequeña y bajo los modos (tarea 1085: JUGAR va primero), con las redes que aún tienen premio; sin ninguna, no hay franja
function ppRedesPinta() {
  const hay = PP_REDES.visibles({ edad: SAVE.edad, guardado: SAVE.redes });
  let caja = $pp('#pp-redes');
  if (!hay.length) { if (caja) caja.remove(); return; }
  if (!caja) {
    caja = document.createElement('div'); caja.id = 'pp-redes';
    $pp('#pp-titulo > .pp-barra').before(caja);
  }
  caja.innerHTML = `<b>${tr('¡VISÍTANOS!')}</b>`;
  for (const red of hay) {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', red.nombre);
    b.innerHTML = PP_REDES_ICONOS[red.id]; b.onclick = () => ppRedesAbre(red);
    caja.appendChild(b);
  }
}

// al volver (o al abrir la portada con una visita sin cobrar): el premio se da ya y la ventana solo lo enseña
function ppRedesCobra() {
  const r = PP_REDES.vuelve(SAVE.redes);
  if (!r.ok) return;
  SAVE.redes = r.guardado;
  ppDaInfinitas(r.minutos);   // guarda la partida
  ppRedesPinta();
  const t = ppAbre(`<h2>${tr('¡Gracias por la visita!')}</h2><div class="pp-redes-red">${PP_REDES_ICONOS[r.id]}</div><div class="pp-redes-premio"><img src="${ppDibujoRuta('i-infinito')}" alt=""></div><p class="pp-sub"><b>${tr('{n} min de corazones sin fin', { n: r.minutos })}</b></p>`);
  t.appendChild(ppBoton(tr('RECOGER'), 'pp-btn', ppCierra));
}

function ppRedesPortada() {
  if (PP_REDES.visibles({ edad: SAVE.edad, guardado: SAVE.redes }).length) ppRedesCobra();
  ppRedesPinta();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    const r = ppRedesAbierta && PP_REDES.sale(SAVE.redes, ppRedesAbierta);
    ppRedesAbierta = '';
    if (r && r.ok) { SAVE.redes = r.guardado; ppGuarda(); }
  } else if (PP_PANT.actual === 'titulo') ppRedesCobra();
});

;
// Fans of Pop · LAS AYUDAS DEL CAMINO (dominio puro; tarea #267, boceto B + C de Pepins, 20-11-2026): qué ayudas se enseñan en la
// columna de la izquierda del camino y qué lleva cada una en su insignia (cuántas tienes o, si no te queda ninguna, su precio en perlas).
// Sin DOM, sin SAVE y sin reloj: lo pinta js/comun/camino/camino-barra.js.
'use strict';
const PP_CAMINO = Object.freeze((() => {
  // el orden del boceto: primero las de los niveles, luego las de los duelos (la lupa de Lola antes que deshacer)
  const DE_NIVELES = Object.freeze(['martillo', 'bomba', 'toques3']), DE_DUELOS = Object.freeze(['pista', 'deshacer']);
  // las que se ven: las de los niveles desde que sale su barra; las de los duelos desde que se abren los duelos
  const ayudas = (verNiveles, verDuelos) => Object.freeze([...(verNiveles ? DE_NIVELES : []), ...(verDuelos ? DE_DUELOS : [])]);
  const cuenta = n => (Number.isInteger(n) && n > 0 ? n : 0);
  // la insignia: { tipo: 'cuantas', n } si te queda alguna; si no, { tipo: 'precio', n: perlas }
  const insignia = (tengo, precio) => Object.freeze(cuenta(tengo) ? { tipo: 'cuantas', n: cuenta(tengo) } : { tipo: 'precio', n: cuenta(precio) });
  return { ayudas, insignia };
})());
if (typeof module !== 'undefined') module.exports = PP_CAMINO;

;
// Fans of Pop · LOS BOTONES HTML DEL CAMINO (tarea #267; Pepins, 20-11-2026: «no sé cuántas herramientas tengo… ni tengo un botón para
// ir al menú principal»; eligió la mezcla B + C de los bocetos):
// · a la izquierda, la columna de AYUDAS (#pp-camino-ayudas) con cuántas tienes de cada una o, si no te queda, su precio en perlas;
//   tocar una abre la tienda en «Ayudas». Qué se enseña lo dice js/comun/camino/camino-ayudas.js.
// · abajo y fija, la barra (#pp-camino-barra) como la de la portada y con sus mismos dibujos (ppBarraIcono, js/comun/pantallas/portada-barra.js,
//   también los de Yoshi): INICIO (azul, a la portada), EQUIPO (turquesa, solo con el flag
//   de compañeros), TORRE (naranja, la Torre del CEO; tarea 619) y TIENDA (dorada). La barra de corazones y monedas del lienzo va justo encima (ppPintaMapa).
// La pinta ppIrA al cambiar de pantalla; la columna se repasa cada segundo con el lateral (js/principal.js) por si cambian tus ayudas.
'use strict';
// el nombre corto de cada ayuda bajo su icono (la pista de Lola es la lupa)
const PP_CAMINO_NOMBRES = Object.freeze({ martillo: 'Martillo', bomba: 'Bomba', toques3: '+3 toques', pista: 'Lupa', deshacer: 'Deshacer' });
let PP_CAMINO_VISTO = '';   // lo último pintado en la columna: si no cambia, no se rehace (se repasa cada segundo)
const ppEnCamino = () => PP_PANT.actual === 'mapa';
// las ayudas que tocan ahora, según los primeros pasos (js/comun/pantallas/primeros-pasos-juego.js)
function ppCaminoListaAyudas() {
  const p = ppPrimeros();
  return PP_CAMINO.ayudas(PP_PRIMEROS.verAyudas(PP_CFG.primeros, p, p.nivel, false), ppPrimerosVe('duelos'));
}
function ppCaminoBotonAyuda(k) {
  const ins = PP_CAMINO.insignia(ppTengo(k), PP_CFG.ayudas[k].perlas), b = document.createElement('button');
  b.type = 'button'; b.className = 'pp-cam-ayuda';
  b.setAttribute('aria-label', tr(PP_CFG.ayudas[k].nombre));
  const marca = ins.tipo === 'cuantas' ? `<i class="pp-cam-n">${ins.n}</i>` : `<i class="pp-cam-n pp-cam-precio">${ppPerlasHtml(ins.n, 18)}</i>`;
  b.innerHTML = `<span class="pp-cam-bola">${ppIcono('i-' + k, 50, '#ffd1ec')}${k === 'toques3' ? '<em>+3</em>' : ''}${marca}</span><b>${tr(PP_CAMINO_NOMBRES[k])}</b>`;
  b.onclick = () => { play('select'); ppTienda(null, 'ayudas'); };
  return b;
}
// la columna de la izquierda (solo se rehace si cambia algo)
function ppPintaCaminoAyudas() {
  const col = $pp('#pp-camino-ayudas'); if (!col) return;
  const lista = ppEnCamino() ? ppCaminoListaAyudas() : [];
  col.hidden = !lista.length;
  const visto = lista.map(k => k + ppTengo(k)).join();
  if (col.hidden || visto === PP_CAMINO_VISTO) return;
  PP_CAMINO_VISTO = visto;
  col.replaceChildren(...lista.map(ppCaminoBotonAyuda));
}
// la barra de abajo: dibujo y nombre de cada botón, y qué hace
function ppPintaCaminoBarra() {
  const nav = $pp('#pp-camino-barra'); if (!nav) return;
  nav.hidden = !ppEnCamino(); if (nav.hidden) return;
  ppBarraBoton('#pp-camino-inicio', 'inicio', tr('INICIO')).onclick = () => { play('select'); ppGuardaCamino(); PP_P = null; ppIrA('titulo'); };
  ppBarraBoton('#pp-camino-torre', 'torre', tr('TORRE')).onclick = () => { play('select'); ppHistoriaTorre(); };   // la Torre del CEO, un piso por región (js/comun/mundos/historia-juego.js; Pepins, 09-12-2026, opción A)
  ppBarraBoton('#pp-camino-tienda', 'tienda', tr('TIENDA')).onclick = () => { play('select'); ppTienda(null, 'ofertas'); };
  const eq = ppBarraBoton('#pp-camino-equipo', 'companeros', tr('EQUIPO'));
  eq.hidden = false;
  eq.onclick = () => ppVentanaCompaneros('equipo');
  ppPrimerosLado(eq, 'equipo');   // en una partida nueva, con candado hasta su nivel
}
function ppPintaCamino() { PP_CAMINO_VISTO = ''; ppPintaCaminoAyudas(); ppPintaCaminoBarra(); }

;
// Fans of Pop · LOS TEXTOS DE LA TORRE DEL CEO: un piso por región (tareas 514 y 619). En cada uno, lo que cuenta Lola al abrir cada mundo
// de la región y el final al vencer a su último jefe. Región 1 (Dulce Hogar): guion aprobado por Pepins el 02-12-2026. Región 2 (Valle
// Arcoíris) y la entrada de la Torre Interdimensional: aprobadas el 09-12-2026. Región 3 (Mundo Píxel): guion aprobado tal cual el 08-12-2026. Solo datos: qué toca y cuándo, en
// js/comun/mundos/historia.js.
// El inglés de cada frase está en idioma/en-historia.js (se busca por la frase en español, como todo el juego).
'use strict';
const PP_HISTORIA_TEXTOS = Object.freeze({
  // lo que cuenta Lola arriba de los pisos: la Torre es interdimensional (ideas 1 y 2 de Pepins, 09-12-2026)
  entrada: "El CEO metió todos los mundos bonitos en una fotocopiadora cuántica para venderlos como DLC. La máquina explotó y rajó el espacio. Ahora cada piso es una puerta a un mundo copiado, y en cada uno manda un CEO distinto. Vamos a cerrar las grietas, piso a piso.",
  regiones: Object.freeze([
  Object.freeze({
    capitulos: Object.freeze([
      "Me llamo Lola y hasta ayer trabajaba en Microblizz. Me despidieron por email, con una diapositiva. Voy a subir a la Torre a pedirle cuentas al CEO, y tú me vas a ayudar a abrirme paso.",
      "Aquí huele a nata y a contrato. Los becarios hornean gratis y el CEO se queda con las tartas.",
      "El CEO congeló la sala de descanso para ahorrar luz. El hielo cuesta dos golpes, como cualquier presupuesto suyo.",
      "La playa de la empresa. Solo se podía venir con tres firmas y un permiso. Las conchas aguantan mucho, pero tú más.",
      "El CEO repartía tickets y jamás había premio. Aquí las cerezas piden tres golpes. Paciencia, que a él le falta.",
      "Dicen que los datos de la empresa están en la nube. Spoiler: están aquí arriba.",
      "Las hadas del departamento de ideas trabajaban de noche y no cobraban las horas extra.",
      "Aquí abajo hunden los informes que no les gustan. Reviéntalas con cariño.",
      "Los pétalos caen como cartas de despido, pero hoy son bonitos. Ya se ve la Torre.",
      "Última parada. El CEO se fue al espacio para no oír quejas. Hoy se acaba la reunión."]),
    final: "El CEO se queda sin diapositivas. Los amigos vuelven a casa y yo recupero mi silla, aunque ya no la quiero. Dicen que la Torre sigue subiendo, más allá del Valle Arcoíris. ¿Vienes?",
  }),
  Object.freeze({
    capitulos: Object.freeze([
      "Subimos un piso y, ¡zas!, otro mundo. Este Valle es una copia: las mariposas parpadean como un vídeo con mala conexión.",
      "Los molinos de la copia giran al revés. Dicen que así hay más \"engagement\".",
      "En el lago de verdad las ranas cantaban. Aquí solo dicen \"descargando\".",
      "Las fresas de la copia vienen en cajas sorpresa. Nunca sabes si te toca fresa o factura.",
      "Estos girasoles miran a la pantalla, no al sol. El CEO dice que es más rentable.",
      "Las abejas trabajan sin vacaciones. Me recuerdan a mi antiguo equipo.",
      "La grieta está justo debajo de este puente. No mires abajo: hay un mundo cargando.",
      "Desde aquí se ven otras copias del Valle, flotando como pestañas abiertas.",
      "Huele tan bien que Microblizz quiso cobrar por respirar. Casi lo consigue.",
      "Aquí espera el CEO arcoíris, otra copia del jefe. Dice que hasta el arcoíris es suyo. Vamos a devolvérselo al cielo."]),
    final: "La grieta del Valle se cierra con un clic. El CEO arcoíris se borra como un píxel suelto. Pero la Torre sigue subiendo... y huele a 8 bits.",
  }),
  Object.freeze({
    capitulos: Object.freeze([
      "Microblizz ha comprado el Mundo Píxel. Quiere \"remasterizarlo\": más brillos, más anuncios y menos alma. Vamos a salvarlo cuadradito a cuadradito.",
      "Los tucanes no quieren gráficos nuevos. Dicen que con ocho colores se vive muy bien.",
      "El CEO quiere poner aquí un oasis de pago. De momento, el agua sigue siendo gratis.",
      "Este volcán echa gominolas, no lava. Microblizz quiere venderlas en sobres sorpresa.",
      "Estas luces del cielo van a 8 bits y son preciosas. No necesitan un parche de 40 gigas.",
      "En este mapa no hay cofres de botín: hay monedas de verdad. Rarísimo, viniendo de esta empresa.",
      "Aquí se hacían juguetes que duraban años. Microblizz los quiere con una pila que no se puede cambiar.",
      "Estos libros mágicos se leen sin suscripción. Por eso Microblizz los quiere \"digitalizar\".",
      "Una moneda, una partida. Sin pases de temporada. Así eran las cosas antes.",
      "El CEO se ha coronado rey del Mundo Píxel. Este castillo es su remaster. Vamos a devolverle los píxeles a todo el mundo."]),
    final: "El rey se queda sin corona y sin remaster. El Mundo Píxel sigue igual de cuadrado y de bonito. ¿Quedan más pisos? Yo diría que sí.",
  }),
]) });

;
// Fans of Pop · LA HISTORIA DE LA TORRE DEL CEO (dominio puro; tareas 514 y 619): la Torre tiene UN PISO POR REGIÓN (Pepins, 09-12-2026).
// Aquí: qué capítulo de Lola toca en cada mundo, qué pisos se ven y qué final sale al acabar una región. Sin DOM, sin SAVE y sin reloj:
// lo enseña js/comun/mundos/historia-juego.js. Los textos, en js/comun/mundos/historia-datos.js.
'use strict';
const PP_HISTORIA = Object.freeze((() => {
  const POR = 10;   // mundos por región: el mismo PP_MUNDOS_POR_REGION de js/comun/mundos/regiones/regiones.js (lo fija su test)
  const entero = n => Number.isInteger(n) && n >= 0;
  const region = (r, textos) => (entero(r) && textos && textos.regiones[r]) || null;   // r: 0 = la primera región
  // el capítulo del mundo m (0 = el primero) o '' si ese mundo aún no tiene historia
  const capitulo = (m, textos) => { const t = entero(m) ? region(Math.floor(m / POR), textos) : null; return (t && t.capitulos[m % POR]) || ''; };
  // el final de la región r o '' si no tiene
  const final = (r, textos) => { const t = region(r, textos); return (t && t.final) || ''; };
  // los finales ya contados (números de región, 1 = la primera). `fin` es lo que se guardaba antes (solo la región 1) y `fines` lo de ahora
  const vistos = (fin, fines) => { const v = Array.isArray(fines) ? fines.filter(entero) : []; return fin && !v.includes(1) ? [1, ...v] : v; };
  // al vencer por primera vez al jefe del mundo m en el camino normal (no en difícil ni pesadilla): el final pendiente de la región más baja ya
  // acabada que lo tenga. Así quien ya había pasado el mundo 10 sin verlo lo ve al superar su siguiente mundo. -1 si no toca ninguno.
  const finalToca = (m, dif, visto, textos) => {
    if (!entero(m) || dif) return -1;
    for (let r = 0; r < Math.floor((m + 1) / POR); r++) if (final(r, textos) && !visto.includes(r + 1)) return r;
    return -1;
  };
  // los pisos de la Torre, uno por región, de arriba abajo, con su estado según el mundo en el que estás (`actual`) y sus mundos
  const pisos = (regiones, actual) => {
    const a = entero(actual) ? actual : 0, aqui = Math.floor(a / POR);
    return Object.freeze(Array.from({ length: regiones }, (_, k) => regiones - 1 - k).map(r => Object.freeze({
      r, n: r + 1, estado: r < aqui ? 'hecho' : r === aqui ? 'aqui' : 'cerrado',
      desde: r * POR, hasta: r < aqui ? r * POR + POR - 1 : r === aqui ? a : -1 })));   // los mundos con capítulo ya abierto (hasta -1: ninguno)
  };
  return { POR, capitulo, final, vistos, finalToca, pisos };
})());
if (typeof module !== 'undefined') module.exports = PP_HISTORIA;

;
// Fans of Pop · LA TORRE DEL CEO en pantalla (tarea 514; Pepins, 02-12-2026; un piso por región desde la tarea 619, 09-12-2026). Va así:
// · la viñeta de Lola con el capítulo del mundo, dentro de la presentación del mundo (js/comun/mundos/mundo-presenta-juego.js);
// · la ventana «La Torre» con un piso por región, dónde estás y los capítulos ya abiertos (se abre desde esa presentación);
// · el final de cada región, una sola vez, al vencer a su último jefe (js/comun/pantallas/pantallas.js, ppVentanaMundoAbre).
// Lo guardado: SAVE.historiaFines (los finales ya contados, por número de región; SAVE.historiaFin es el de antes, solo la región 1).
// Qué toca: js/comun/mundos/historia.js; los textos: js/comun/mundos/historia-datos.js.
'use strict';
// el capítulo del mundo y, si su piso tiene guardián disfrazado con frase (js/comun/mundos/regiones/r01-jefes.js), Lola lo presenta detrás
const ppHistoriaGuardian = m => { const j = typeof PP_JEFES !== 'undefined' && PP_MUNDOS[m] ? PP_JEFES.delFondo(PP_MUNDOS[m].fondo) : null; return j && j.lola ? ' ' + tr(j.lola) : ''; };
const ppHistoriaCapitulo = m => { const c = PP_HISTORIA.capitulo(m, PP_HISTORIA_TEXTOS); return c ? tr(c) + ppHistoriaGuardian(m) : ''; };
// la viñeta de Lola al lado de su dibujo (vacía si no hay capítulo)
function ppHistoriaVineta(m) {
  const c = ppHistoriaCapitulo(m);
  if (!c) return '';
  return `<div class="pp-his-vineta"><b>${tr('LOLA CUENTA')}</b><p>${c}</p><button type="button" class="pp-his-torre">${tr('LA TORRE')}</button></div>`;
}
// los finales ya contados (con el de antes, que solo era de la región 1)
const ppHistoriaVistos = () => PP_HISTORIA.vistos(SAVE.historiaFin, SAVE.historiaFines);
// un piso: el nombre de su región y, si ya has llegado, los capítulos abiertos con el nombre de su mundo y el final si ya salió
function ppHistoriaPiso(p, arriba, vistos) {
  const caps = [];
  for (let m = p.desde; m <= p.hasta && m < PP_MUNDOS.length; m++) { const c = ppHistoriaCapitulo(m); if (c) caps.push(`<span><u>${tr(PP_MUNDOS[m].nombre)}</u> ${c}</span>`); }
  const fin = vistos.includes(p.n) ? PP_HISTORIA.final(p.r, PP_HISTORIA_TEXTOS) : '';
  if (fin) caps.push(`<span class="pp-his-fin">${tr(fin)}</span>`);
  const marca = p.estado === 'aqui' ? tr('Aquí estás') : p.estado === 'cerrado' ? tr('Todavía cerrado') : '';
  const jefe = arriba ? ppIcono('sl-ceo', 44, '#8a8aa8') : '';   // arriba del todo espera el CEO
  return `<li class="pp-his-piso pp-his-${p.estado}"><i>${p.n}</i>${jefe}<div><b>${tr(PP_REGIONES[p.r].nombre)}</b>${marca ? `<em>${marca}</em>` : ''}${caps.join('')}</div></li>`;
}
// la ventana con los pisos, uno por región abierta: arriba el último
function ppHistoriaTorre(alCerrar = () => {}) {
  const regiones = Math.ceil(PP_MUNDOS.length / PP_HISTORIA.POR), vistos = ppHistoriaVistos();
  const filas = PP_HISTORIA.pisos(regiones, ppMundoActual()).map(p => ppHistoriaPiso(p, p.r === regiones - 1, vistos)).join('');
  const dibujo = ppTieneImg('to-torre') ? `<img class="pp-his-dibujo" src="${PP_IMG['to-torre'].src}" alt="">` : '';   // el de Yoshi (preparar_liso.py)
  const t = ppAbre(`<div class="pp-his-cab">${dibujo}<h2>${tr('La Torre Interdimensional')}</h2></div><p class="pp-his-entrada">${tr(PP_HISTORIA_TEXTOS.entrada)}</p><ul class="pp-his-lista">${filas}</ul>`, true);
  t.appendChild(ppBoton(tr('Seguir'), 'pp-btn', () => { ppCierra(); alCerrar(); }));
  const aqui = t.querySelector('.pp-his-aqui'); if (aqui) aqui.scrollIntoView({ block: 'center' });   // la lista se abre donde estás
}
// el enlace a La Torre de la viñeta: aparta la presentación, abre la ventana y al seguir vuelve a ella (un toque en el resto de la viñeta la cierra, tarea 973)
function ppHistoriaEnlaza(el) {
  const b = el.querySelector('.pp-his-torre');
  if (b) b.onclick = e => { e.stopPropagation(); play('select'); el.hidden = true; ppHistoriaTorre(() => { el.hidden = false; }); };
  ppHistoriaCabeYa(el);
}
// la viñeta no puede pisar las tarjetas de debajo (LO NUEVO, AL FINAL): las tarjetas van justo debajo de ella (Pepins, 05-12-2026, reporte 117:
// boceto B, letra grande como la de las tarjetas). Solo si así taparan el botón ¡JUGAR!, su letra baja de punto en punto hasta que quepa,
// sin pasar de PP_HIS_LETRA_MIN. Medidas en la capa de 540 x 960 (offsetTop/offsetHeight: no les afecta la escala de la pantalla)
const PP_HIS_LETRA_MIN = 15, PP_HIS_HUECO = 16;
function ppHistoriaCabe(el) {
  const p = el.querySelector('.pp-his-vineta p'), lola = el.querySelector('.pp-pre-lola'), tarjetas = el.querySelector('.pp-pre-tarjetas');
  if (!p || !lola || !tarjetas || !lola.offsetHeight) return;   // sin pintar (oculta) no se mide: se queda el sitio del CSS
  const toca = el.querySelector('.pp-pre-toca');
  const coloca = () => { tarjetas.style.top = (lola.offsetTop + lola.offsetHeight + PP_HIS_HUECO) + 'px'; };
  const tapa = () => !!toca && tarjetas.offsetTop + tarjetas.offsetHeight > toca.offsetTop;
  coloca();
  for (let px = parseFloat(getComputedStyle(p).fontSize); tapa() && px > PP_HIS_LETRA_MIN; px--) { p.style.fontSize = (px - 1) + 'px'; coloca(); }
  if (tapa()) tarjetas.style.top = (toca.offsetTop - tarjetas.offsetHeight - PP_HIS_HUECO) + 'px';   // ni a 15 cabe: las tarjetas, siempre enteras
}
// al abrir la presentación y otra vez cuando acaba de cargar la letra (con otra letra la viñeta mide distinto)
function ppHistoriaCabeYa(el) {
  ppHistoriaCabe(el);
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!el.hidden) ppHistoriaCabe(el); });
}
// el final de una región, una sola vez: lo que se añade a la ventana de «¡Mundo superado!». Devuelve el HTML (o '' si no toca).
function ppHistoriaFinal(dif) {
  const T = PP_P.T;
  if (T.hisFinal === undefined) {   // se decide una vez por partida: al volver de la tienda la ventana se rehace y el final tiene que seguir ahí
    const vistos = ppHistoriaVistos(), r = PP_HISTORIA.finalToca(T.d.mundo, dif, vistos, PP_HISTORIA_TEXTOS);
    T.hisFinal = r < 0 ? '' : `<div class="pp-his-final"><b>${tr('Fin del piso {n}: {nombre}', { n: r + 1, nombre: tr(PP_REGIONES[r].nombre) })}</b><p>${tr(PP_HISTORIA.final(r, PP_HISTORIA_TEXTOS))}</p></div>`;
    if (r >= 0) { SAVE.historiaFines = [...vistos, r + 1]; ppGuarda(); }
  }
  return T.hisFinal;
}

;
// Fans of Pop · LA PRESENTACIÓN DE UN MUNDO NUEVO (dominio puro; tarea #272, boceto A de Pepins, 20-11-2026: «He pasado de mundo, falta
// una introducción o explicación de por dónde vamos»): qué mundos ya se han presentado, si toca presentar uno y la fila de bolitas
// de mundos («vas por el 3 de 10»). Sin DOM, sin SAVE y sin reloj: lo pinta js/comun/mundos/mundo-presenta-juego.js.
'use strict';
const PP_PRESENTA = Object.freeze((() => {
  const entero = n => Number.isInteger(n) && n >= 0;
  // los mundos ya presentados. Una partida de antes de la tarea (sin lista, `null`) da por vistos los que ya ha dejado atrás: solo se le
  // presenta el mundo en el que está. El mundo 1 nunca se presenta (lo abren los primeros pasos de Lola).
  const vistos = (guardados, actual) => Object.freeze(Array.isArray(guardados) ? guardados.filter(entero)
    : Array.from({ length: entero(actual) ? actual : 0 }, (_, k) => k));
  // ¿toca presentar el mundo m al llegar al camino? Solo si ya está abierto (m <= actual), no es el primero y no se ha presentado
  const toca = (m, actual, lista) => entero(m) && entero(actual) && m > 0 && m <= actual && !lista.includes(m);
  // la lista después de presentar m (sin repetir)
  const marca = (lista, m) => Object.freeze(lista.includes(m) ? [...lista] : [...lista, m]);
  // la fila de bolitas: 'hecho' los mundos de antes (salvo un jefe pendiente, tarea #95), 'aqui' el que se presenta y 'falta' el resto
  const tira = (m, total, pendientes = []) => Object.freeze(Array.from({ length: total },
    (_, k) => (k === m ? 'aqui' : k < m && !pendientes.includes(k) ? 'hecho' : 'falta')));
  return { vistos, toca, marca, tira };
})());
if (typeof module !== 'undefined') module.exports = PP_PRESENTA;

;
// Fans of Pop · LA PRESENTACIÓN DE UN MUNDO NUEVO en pantalla (tarea #272, boceto A de Pepins, 20-11-2026): la primera vez que llegas
// al camino de un mundo, un cartel a pantalla completa con su fondo, «MUNDO 3», su nombre grande, la fila de bolitas de los 10 mundos
// («Vas por el mundo 3 de 10»), Lola y dos tarjetas: LO NUEVO (la frase de Lola de su nivel 1) y AL FINAL (su jefe). Abajo, el botón
// grande ¡JUGAR! (tarea 973: la gente no leía «Toca para empezar» y pulsaba LA TORRE, que volvía aquí). Un toque en cualquier sitio la cierra y el camino sigue con lo suyo (regalo diario, packs…: ppAlLlegarAlCamino, js/comun/pase/pase.js).
// · ppMiraPresentacion(): al llegar al camino, la saca si toca (y entonces devuelve true).
// · ppPresentaMundo(m, alCerrar): la saca siempre; también al tocar el título del mundo en el camino (js/comun/camino/mapa.js).
// Qué toca y la fila de bolitas: js/comun/mundos/mundo-presenta.js (dominio puro). El dibujo de LO NUEVO: `icono` de PP_MUNDOS (datos en js/regiones/).
// Lo guardado: SAVE.mundos (los ya presentados).
'use strict';
const ppPresentaVistos = () => PP_PRESENTA.vistos(SAVE.mundos, ppMundoActual());
// «Vas por el mundo 3 de 10». Con el selector de regiones: «Región 2 · mundo 3 de 10» y, en el primer mundo de una región con truco, el truco
function ppPresentaVa(m) {
  const k = PP_SELECTOR.cartel(PP_REGIONES, m);
  if (!k) return tr('Vas por el mundo {n} de {total}', { n: m + 1, total: PP_MUNDOS.length });
  const truco = k.truco && PP_TRUCOS[k.truco] ? `<br><span class="pp-pre-truco">${tr('Truco de la región: {truco}', { truco: tr(PP_TRUCOS[k.truco].nombre) })}</span>` : '';
  return tr('Región {r} · mundo {n} de {total}', { r: k.region, n: k.indice, total: k.de }) + truco;
}
// la frase de Lola del nivel 1 del mundo (la misma que dirá al empezarlo)
function ppPresentaNuevo(m) {
  const tuto = PP_TUTO['w' + (m + 1) + 'n1'];
  return tuto ? tr(tuto[0].t) : '';
}
// el jefe del último nivel del mundo: su dibujo y su nombre
function ppPresentaJefe(m) {
  const M = PP_MUNDOS[m], d = ppNivel(ppInicioMundo(m) + M.niveles - 1, false), id = d.nim ? d.nim.rival : 'ceo', s = ppSlimeDe(id);
  return `<div class="pp-pre-tarjeta pp-pre-jefe">${ppIcono('sl-' + id, 52, '#8a8aa8')}<div><b>${tr('AL FINAL')}</b><span>${tr('{quien} te espera en el nivel {n}.', { n: M.niveles, quien: tr(s ? s.nombre : 'El CEO') })}</span></div></div>`;
}
function ppPresentaTira(m) {
  const pend = (PP_P && PP_P.pendientes) || [];
  const fila = PP_PRESENTA.tira(m, PP_MUNDOS.length, pend);
  return PP_SELECTOR.deRegion(fila, m).map(e => `<span class="pp-pre-${e}"></span>`).join('');
}
function ppPresentaHtml(m) {
  const M = PP_MUNDOS[m], nuevo = ppPresentaNuevo(m), fondo = PP_IMG[M.fondo], vineta = ppHistoriaVineta(m);
  const nombre = tr({ la: 'La {mundo}', los: 'Los {mundo}' }[M.art] || 'El {mundo}', { mundo: tr(M.nombre) });
  return `${fondo ? `<div class="pp-pre-fondo" style="background-image:url('${fondo.src}')"></div>` : ''}
    <div class="pp-pre-cab${vineta ? ' pp-cab-historia' : ''}"><p class="pp-pre-n">${tr('MUNDO {n}', { n: m + 1 })}</p><h2>${nombre}</h2>
    <div class="pp-pre-tira">${ppPresentaTira(m)}</div><p class="pp-pre-va">${ppPresentaVa(m)}</p></div>
    <div class="pp-pre-lola${vineta ? ' pp-con-historia' : ''}">${ppIcono('sl-lola', 120, '#ff9ad0')}${vineta}</div>
    <div class="pp-pre-tarjetas">${nuevo ? `<div class="pp-pre-tarjeta">${ppIcono(M.icono || 'i-estrella', 60)}<div><b>${tr('LO NUEVO')}</b><span>${nuevo}</span></div></div>` : ''}${ppPresentaJefe(m)}</div>
    <button type="button" class="pp-pre-toca">${tr('¡JUGAR!')}</button>`;
}
// saca el cartel del mundo m; al tocarlo se cierra y llama a `alCerrar`
function ppPresentaMundo(m, alCerrar = () => {}) {
  const el = $pp('#pp-presenta'); if (!el) { alCerrar(); return; }
  if (PP_CARGA.espera(PP_CARGA.deMundo(m), () => ppPresentaMundo(m, alCerrar), alCerrar)) return;   // el cartel lleva el fondo del mundo (js/comun/partida/carga-dibujos.js)
  el.innerHTML = ppPresentaHtml(m); el.setAttribute('aria-label', tr('Mundo nuevo'));
  el.hidden = false; el.classList.remove('pp-entra'); void el.offsetWidth; el.classList.add('pp-entra');
  el.onclick = () => { play('select'); el.hidden = true; el.onclick = null; alCerrar(); };
  ppHistoriaEnlaza(el);   // el botón de La Torre (js/comun/mundos/historia-juego.js, tarea 514)
}
const ppPresentaAbierta = () => { const el = $pp('#pp-presenta'); return !!el && !el.hidden; };
// al llegar al camino: el mundo que se ve, si es nuevo para ti. Se apunta como visto al sacarlo (no al cerrarlo: así no vuelve a salir
// aunque cierres el juego con el cartel delante)
function ppMiraPresentacion() {
  if (ppPresentaAbierta()) return true;
  const m = PP_MAPA.m === null ? ppMundoActual() : PP_MAPA.m, lista = ppPresentaVistos();
  if (!PP_PRESENTA.toca(m, ppMundoActual(), lista)) return false;
  SAVE.mundos = [...PP_PRESENTA.marca(lista, m)]; ppGuarda();
  ppPresentaMundo(m, ppAlLlegarAlCamino);
  return true;
}

;
// Fans of Pop · LOLA SE VA SOLA, las reglas (tarea 813, idea de Pepins del 11-12-2026): qué globos de Lola se quitan solos, sin ¡VALE!, y
// cuánto tiempo se quedan. El tiempo sale de lo largo de la frase: 8,5 letras por segundo más dos segundos para verla aparecer, entre 6 y 16
// segundos (una frase normal, unos 7). Es el doble que antes (tarea 957, Pepins 24-12-2026: no daba tiempo a leerla; ADR 404).
// Sin reloj ni página: el reloj y la barrita, en lola-sola.js.
'use strict';
const PP_LOLA_SOLA = (() => {
  const LETRAS_POR_SEGUNDO = 8.5, VER_MS = 2000, MINIMO_MS = 6000, MAXIMO_MS = 16000;
  // milisegundos que se queda en pantalla una frase
  const ms = texto => Math.min(MAXIMO_MS, Math.max(MINIMO_MS, Math.round(VER_MS + (String(texto || '').length / LETRAS_POR_SEGUNDO) * 1000)));
  // ¿se va sola? No: la manita (`toque`, espera a que toques la burbuja), lo que se lee antes de tocar (`bloquea`: la tienda, la versión
  // importante), lo que trae su propio botón (`vale`: ¡Estrenar!) y los avisos que piden respuesta (`boton`: sin espacio para guardar).
  const seVaSola = f => !!f && !f.toque && !f.bloquea && !f.vale && !f.boton;
  // ¿se va ya porque se acabó el nivel en el que salió? Sí el consejo del nivel; no lo que explica una ventana (`encima`: victoria, mapa,
  // tienda, pase…), que sigue su tiempo (Pepins 11-12-2026). nivel: el nivel que se jugaba al salir el globo (null si no había ninguno).
  const acabaConElNivel = (f, nivel) => seVaSola(f) && !f.encima && !!nivel && !!nivel.hecho;
  return Object.freeze({ ms, seVaSola, acabaConElNivel, LETRAS_POR_SEGUNDO, MINIMO_MS, MAXIMO_MS });
})();
if (typeof module !== 'undefined') module.exports = PP_LOLA_SOLA;

;
// Fans of Pop · LOLA, la que explica el juego: sus consejos (PP_TUTO), su bocadillo abajo y cuándo habla. Reglas (Pepins, 19-11-2026, tras
// el informe de 5 probadores, tarea #140):
// · Un globo corto por momento (unas 8 palabras, sin palabras difíciles): cada consejo es UNA frase.
// · Nunca habla mientras juegas, y un globo por momento: lo que sale a mitad de un nivel (un combo…) o con Lola ocupada espera al
//   principio del nivel siguiente, antes del primer toque (así cada consejo sale donde tiene sentido).
// · Se va sola (tarea 813, Pepins 11-12-2026): sin ¡VALE! ni «Saltar», se queda unos segundos según lo larga que sea y se quita (reglas
//   en lola-sola-reglas.js, reloj en lola-sola.js); se puede seguir jugando y tocarla la quita antes. Los consejos se apagan en Opciones
//   y se repasan en la agenda. Las frases `toque` (la manita del nivel 1) esperan a que toques la burbuja. Solo lo que pide respuesta
//   (tienda, versión nueva, sin espacio) lleva botón: no se puede tocar nada más hasta pulsarlo (lo de detrás se oscurece, css/lola.css).
// · Los estrenos de los primeros pasos (ppLolaDice, js/comun/pantallas/primeros-pasos-juego.js) salen igual: traen un regalo.
// Los `encima` salen aunque haya una ventana abierta (tienda, pase…); con una ventana abierta, el globo va arriba para no tapar sus botones.
'use strict';
const PP_TUTO = {
  w1n1: [{ t: '¡Hola, soy Lola! Toca donde señala la manita.', toque: true }],
  w1n2: [{ t: '¡Haz pop! Caen también las de al lado.', toque: true }],   // por qué se hunden las demás (tarea #182)
  w1n3: [{ t: 'Arriba ves los toques que te quedan.' }],
  amigo: [{ t: '¡Un compañero! Te ayuda al llenar su barrita.' }],
  combo: [{ t: '¡Combo! Haz pop en 3 o más de golpe.' }],
  // la explicación entera (tarea 396), al empezar un nivel desde el 4 del Jardín (antes del primer combo); antes, la corta de arriba
  combos: [{ t: '¡Combos seguidos! Desde el x3, ganas monedas.' }],
  jefe: [{ t: '¡Nivel jefe! El CEO casi nunca falla.' }],
  nimNivel: [{ t: 'Por turnos en una fila. ¡La última pierde!' }],
  monedas: [{ t: '¡Monedas! Las ganas al pasar niveles nuevos.' }],
  diario: [{ t: 'Uno al día, igual para todos. ¡Solo un intento!' }],
  dorado: [{ t: '¡Un nivel dorado! Gánalo hoy y te doy el doble.', camino: true }],
  excursion: [{ t: '¡Manda a un amigo de paseo! Vuelve con un regalo.', encima: true }],
  casita: [{ t: '¡Esta es la casita de tus amigos! Con estrellas ganas muebles.', encima: true }],
  traje: [{ t: '¡Has ganado gorros! Toca un amigo y pónselo.', encima: true, abajo: true }],
  zoom: [{ t: 'Tablero grande: pellizca para hacer zoom.' }],   // tarea 571: tableros de 7x7 o más
  modoPesadilla: [{ t: '¡Pesadilla! Tocar hunde, pero también levanta.' }],
  modoDificil: [{ t: 'Difícil: menos toques, doble de monedas.' }],
  duelo: [{ t: 'Por turnos en una fila. ¡La última pierde!' }],
  // los duelos nuevos (tarea 486, js/comun/nim/duelo-cruz.js): la regla de cada jefe y la barra de estrellas, la primera vez
  dueloTramo: [{ t: '¡Jefe! Desliza por burbujas seguidas, en fila o columna.' }],
  dueloCruz: [{ t: '¡Jefe final! Pop en las que quieras de una fila o columna.' }],
  dueloBarra: [{ t: 'Tus estrellas bajan mientras piensas. ¡No tardes!' }],
  // los jefes del Valle Arcoíris (tarea 152, Pepins 04-12-2026): la diagonal la primera vez y la manía de cada jefe (js/comun/nim/duelo-manias.js)
  diagonal: [{ t: '¡En el Valle también vale en diagonal!' }],
  mania_tope3: [{ t: 'Manía del jefe: como mucho 3 por turno.' }],
  mania_minimo2: [{ t: 'Manía del jefe: 2 o más por turno, si quedan.' }],
  mania_candado: [{ t: 'Manía del jefe: no repitas su línea. ¡Cruzarla sí vale!' }],
  mania_dorada: [{ t: 'Quien haga pop en la dorada repite turno.' }],
  mania_dosfilas: [{ t: 'Manía del jefe: puedes jugar en dos líneas.' }],
  mania_duras: [{ t: 'Las de nata del jefe aguantan un pop.' }],
  mania_rebrote: [{ t: 'Ojo: tras tu turno brota una burbuja.' }],
  mania_alreves: [{ t: '¡Al revés! Hoy gana quien haga la última.' }],
  // las manías del Espacio Profundo (tarea 748; js/comun/nim/duelo-manias-expande.js)
  mania_planeta: [{ t: 'Si haces pop en el planeta, cae también su anillo.' }],
  mania_gemelas: [{ t: 'Las gemelas caen juntas: quita una y cae su pareja.' }],
  mania_planetagemelas: [{ t: 'Planeta y gemelas a la vez. ¡Mira qué cae contigo!' }],
  // los retos del mundo y el pasaporte (tarea 152, A12; Pepins, 04-12-2026: «que Lola explique todo fácil siempre»; js/comun/retos/retos-vista.js)
  retosMapa: [{ t: '¡Mira arriba! Cada mundo tiene 3 retos.', camino: true }],
  retos: [{ t: 'Cada reto da monedas. ¡Con los 3, un sello!', encima: true }],
  logros: [{ t: 'Cada medalla da monedas. ¡Cóbralas!', encima: true }],
  pasaporte: [{ t: 'Un sello por mundo. ¡Con los 10, un premio!', encima: true }],
  retosTunel: [{ t: '¡Reto nuevo! Cuenta los pops que cruzan el túnel.', encima: true }],   // Mundo Píxel (tarea 717)
  retosAgujero: [{ t: '¡Reto nuevo! Cuenta los pops que salen por un agujero.', encima: true }],   // Espacio Profundo (tarea 753)
  memoria: [{ t: 'Mira en qué orden se hunden y repítelo.' }],
  relax: [{ t: 'Aquí no se pierde. Haz pop a tu aire.' }],
  pareja: [{ t: 'Un toque cada uno: ¡los toques se comparten!' }],
  crea: [{ t: 'Pinta burbujas con el dedo. ¡Luego pásalo tú!' }],
  creaCohete: [{ t: 'El cohete sube otra vez las hundidas de su fila. ¡Ojo!' }],
  memoriaDificil: [{ t: 'Difícil: no se hunden. ¡Repite la melodía!' }],   // tarea 423: solo se oye, a propósito
  w2n1: [{ t: 'Las de nata necesitan dos golpes.' }],
  w3n1: [{ t: 'Las heladas solo hacen pop si las tocas.' }],
  w4n1: [{ t: 'Si tocas una concha, solo hace pop ella.' }],
  w5n1: [{ t: 'Las de cereza necesitan tres golpes.' }],
  w6n1: [{ t: '¡Aquí está todo mezclado! Piensa cada toque.' }],
  w7n1: [{ t: 'El cohete levanta su fila. ¡Quítalo pronto!' }],
  w8n1: [{ t: 'Las burbujeantes hacen pop en todo su alrededor.' }],
  w9n1: [{ t: 'Un pétalo hace pop en toda su columna.' }],
  w10n1: [{ t: '¡El Espacio! Al final te espera el CEO espacial.' }],
  // el Valle Arcoíris (región 2, tarea 902): las aspas nuevas, la primera vez de su mundo (y su página de la agenda)
  w13n1: [{ t: 'El aspa de hielo solo se rompe si la tocas.' }],
  w15n1: [{ t: 'El aspa larga llega hasta el final de sus diagonales.' }],
  w16n1: [{ t: 'El camaleón cambia: de aspa a cruz y vuelta.' }],
  // el Mundo Píxel (región 3, tarea 614; frases de docs/pop/region-3/reglas.md): el túnel y la moneda, la primera vez de cada mundo
  w21n1: [{ t: 'Esta fila da la vuelta por los lados.' }],
  w22n1: [{ t: 'Ahora todas las filas dan la vuelta.' }],
  w23n1: [{ t: 'Lo de arriba sale por abajo.' }],
  w24n1: [{ t: '¡Ningún borde! Todo da la vuelta.' }],
  w25n1: [{ t: '¡Moneda! Te regala un toque.' }],
  w26n1: [{ t: 'El tesoro sale al segundo golpe.' }],
  w27n1: [{ t: 'El aspa también cruza el borde.' }],
  w28n1: [{ t: '¡Más cohetes y pétalos que nunca!' }],
  // las piezas de los compañeros antes de su mundo (tarea 730, `pocas` de mundos/regiones/r03-mundo-pixel.js), la primera vez que salen
  pocas_aspa: [{ t: '¡Aspas! Hacen pop en las esquinas.' }],
  pocas_petalo: [{ t: '¡Vuelven los pétalos! Hacen pop en su columna.' }],
  pocas_cohete: [{ t: '¡Vuelven los cohetes! Levantan su fila.' }],
  pocas_aspaGrande: [{ t: '¡Aspa grande! Llega más lejos.' }],
  w29n1: [{ t: '¡Todo a la vez! Piensa cada toque.' }],
  w30n1: [{ t: '¡El rey te espera al final!' }],
  // el Espacio Profundo (región 4, tarea 745; js/comun/mundos/regiones/espacio.js): el planeta y los agujeros gemelos, la primera vez de cada mundo
  w31n1: [{ t: '¡Planeta! Tócalo, o su hueco: su anillo hace pop.' }],   // «su hueco»: el planeta fantasma (tarea 804)
  w32n1: [{ t: 'Más planetas. Busca dónde pillan más burbujas.' }],
  w33n1: [{ t: 'Ojo: algunas aguantan tres golpes.' }],
  w34n1: [{ t: '¡Agujeros gemelos! Entras por uno, sales por otro.' }],
  w35n1: [{ t: 'El hielo solo se rompe si lo tocas a él.' }],
  w36n1: [{ t: 'Gominolas duras: tres golpes cada una.' }],
  w37n1: [{ t: 'Solo agujeros. Piensa por dónde sale la cruz.' }],
  w38n1: [{ t: '¡Todo mezclado! Planetas, agujeros, cohetes y pétalos.' }],
  w39n1: [{ t: 'Cada toque cuenta. Busca los planetas primero.' }],
  r4_planeta: [{ t: '¡Tu compañero salta a los planetas!' }],   // la primera vez que llevas a uno de los de planetas (ppTutorialesCompanerosR4, js/comun/mundos/habilidades-niveles.js; tarea 747)
  r4_agujero: [{ t: '¡Tu compañero salta junto a un agujero!' }],
  w40n1: [{ t: '¡El CEO de esta dimensión te espera al final!' }],
  // el Pueblo de las Estaciones (región 5, tarea 951): la burbuja gigante y el resto, la primera vez de cada mundo
  w41n1: [{ t: '¡Cuánta nieve! Mira esa bola.' }],
  w42n1: [{ t: '¡Una reina grande! Dale muchas veces.' }],
  w43n1: [{ t: 'Cuando hace pop, salpica alrededor. ¡Úsalo!' }],
  w44n1: [{ t: '¡Todos al carrusel!' }],
  w45n1: [{ t: '¡La hora del té!' }],
  w46n1: [{ t: 'Las conchas solo caen si las tocas.' }],
  w47n1: [{ t: 'Mira bien dónde salpica la gigante.' }],
  w48n1: [{ t: '¡Todo mezclado! Piensa cada toque.' }],
  w49n1: [{ t: 'Empieza por las gigantes.' }],
  w50n1: [{ t: '¡El CEO de las estaciones te espera al final!' }],
  mec_bola: [{ t: '¡Empuja la bola! Toca una flecha.' }],   // tarea 1012: las mecánicas de la región 5
  mec_carrusel: [{ t: '¡El carrusel gira con cada toque!' }],
  mec_tetera: [{ t: 'Haz pop cerca: la tetera se llena.' }],
  r5_gigante: [{ t: '¡Tu compañero salta a la gigante!' }],
  mec_camuflaje: [{ t: '¡Se han colado! Haz pop al lado y salen.' }],   // tarea 744: las mecánicas de la región 6
  mec_orden: [{ t: 'Primero la 1, luego la 2 y luego la 3.' }],
  mec_grua: [{ t: 'Arrastra y cambia. ¡Colócalas a tu gusto!' }],
  mec_muralla: [{ t: 'Enciende las tres antorchas y entra.' }],
  mec_charco: [{ t: '¡Cuidado, resbala! Mira la flecha.' }],
  mec_horda: [{ t: '¡Subes de nivel! Elige tu poder.' }],
  mec_espejo: [{ t: 'Mira las dos islas antes de tocar.' }],
  mec_serpiente: [{ t: '¡Que no te deshaga el trabajo! Dale en la cabeza.' }],
  mec_torre: [{ t: 'Elige bien el sitio de tu torre.' }],
  mec_cartas: [{ t: '¿Regalo o trampa? ¡Gírala!' }],
  // la regla de la Pesadilla del Valle Arcoíris (tarea 574, js/comun/mundos/pesadilla-lola.js): la primera vez de cada una; la manita señala una burbuja y brillan las que cambian
  pes_aspa: [{ t: '¡Aspa! Cambian las esquinas, no los lados.', toque: true }],
  pes_grande: [{ t: '¡Aspa grande! Llega a 2 casillas.', toque: true }],
  pes_larga: [{ t: '¡Aspa larga! Cambia toda la diagonal.', toque: true }],
  pes_damero: [{ t: 'Cada una es distinta: X es aspa, + es cruz.', toque: true }],
  pes_ocho: [{ t: '¡Aspa y cruz! Cambian las 8 de alrededor.', toque: true }],
  // alrededor del tablero (tarea 724, js/comun/dibujo/tablero-vida.js): las cositas y el compañero en todos los mundos; la tubería, en los píxel
  cositas: [{ t: '¡Toca las cositas del fondo! A veces dan monedas.' }],
  pixelTubo: [{ t: 'Tuberías: entra por una, sale por la otra.' }],
  // los escondidos de Duelos y Pesadilla del Mundo Píxel (tarea 723): la primera vez que entras con uno en el equipo (ppTutorialesEquipoR3, js/comun/mundos/habilidades-niveles.js)
  r3_teletransporte: [{ t: 'Con su botón, pasas una burbuja a otra fila.' }],
  r3_lag: [{ t: 'Su botón: el rival debe hacer 2 o más.' }],
  r3_encoger: [{ t: 'Su botón quita una burbuja a las filas largas.' }],
  r3_doblefila: [{ t: 'Su botón: este turno juegas en dos filas.' }],
  r3_pausa: [{ t: 'Su botón para la barra de estrellas un turno.' }],
  r3_fotosol: [{ t: 'Con su botón, ves la solución dos segundos.' }],
  r3_arranque: [{ t: 'Los toques buenos de la primera fila te salen gratis.' }],
  r3_guardar: [{ t: 'Su botón guarda. Púlsalo otra vez para volver.' }],
  r3_filasverdes: [{ t: 'Las filas verdes ya están bien.' }],
  r3_calorfrio: [{ t: 'Su barrita sube si vas bien y baja si no.' }],
  companeroAnima: [{ t: 'Tu compañero te da pistas. ¡Tócalo!' }],
  // el camino con vida del Mundo Píxel (tareas 718 a 721, js/comun/camino/camino-vida.js): al abrir un camino píxel la primera vez, al ver la moneda escondida o el compañero, y el premio de las 10 monedas
  caminoPixel: [{ t: '¡Este camino tiene secretos! Toca lo que flota.', camino: true }],
  caminoMoneda: [{ t: 'Cada mundo esconde una moneda. ¡Busca las 10!', camino: true }],
  caminoComp: [{ t: 'Tu compañero te espera junto al nivel 7.', camino: true }],
  monedasPixel: [{ t: '¡Las 10 monedas escondidas! Toma 100 monedas.' }],
  ayudas: [{ t: 'Abajo tienes ayudas. ¡No gastan toques!' }],
  ayudasDuelo: [{ t: 'Deshacer: vuelve atrás. Lupa: la jugada buena.' }],
  arcoiris: [{ t: '¡Un compañero en la burbuja arcoíris! Tócala primero.' }],   // tarea #354: dice que lleva un compañero dentro; tarea 420: «antes que las demás»
  escondidos: [{ t: 'Hay más compañeros escondidos en burbujas arcoíris.', encima: true, tira: true }],   // el primer rescate (Jardín 3), tarea #354
  trucoNim: [{ t: 'Truco: deja al rival filas iguales, por parejas.' }],
  despedidos: [{ t: 'En pesadilla tus compañeros no ayudan. ¡Solo tú!' }],
  popNuevo: [{ t: '¡Cada mundo que ganas te da su pop!', encima: true }],   // la biblioteca de pops (tarea 708, js/comun/pops/pops-ventanas.js)
  popsBiblioteca: [{ t: 'Haz pop con uno puesto: gana estrellas.', encima: true }],
  tienda: [{ t: 'Las perlas cuestan dinero de verdad. Si eres menor, pide permiso.', encima: true, abajo: true, bloquea: true }],   // precios honestos (tarea #177): este sí se lee antes de tocar
  sinCorazones: [{ t: 'Vuelve un corazón cada 30 minutos. ¡O llénalos aquí!', encima: true, abajo: true }],
  bote: [{ t: 'Los corazones de amigos esperan en el bote.', encima: true }],   // tarea 756
  invitar: [{ t: '¡Trae amigos! Nivel 10: premio para los dos.', encima: true }],   // tarea 756
  saltosGrande: [{ t: 'Tablero grande: tus compañeros tardan más en saltar.' }],   // tarea 699
  llenarDia: [{ t: 'Con monedas, solo una vez al día.', encima: true }],   // tarea 699
  regalo: [{ t: '¡Un regalo cada día! El del domingo es el mejor.', encima: true }],
  regaloSeguidos: [{ t: '¡Ven cada día! El día 7, regalo gordo.', encima: true }],   // días seguidos (tarea #383); el de arriba se va al quitar el regalo por día de la semana
  pase: [{ t: 'Pasa niveles nuevos y sube escalones con premio.', encima: true }],
  hucha: [{ t: 'La hucha se llena al pasar niveles. ¡Rómpela!', encima: true }],
  racha: [{ t: 'Gana sin fallar y empiezas con más toques.', encima: true }],
  equipoLleno: [{ t: 'Equipo lleno: elige quién descansa o compra un hueco.', encima: true }],
  // la raid entre todos (tarea 448; Pepins 28-11-2026: «Lola tendrá que hacer un tutorial»): un globo en cada momento, la primera vez
  raid: [{ t: '¡La RAID! Un tablero gigante que vaciamos entre todos.' }],   // al entrar (js/modos/raid/adaptadores/pantalla.js)
  raidCerca: [{ t: 'Haz pop aquí. Tus toques vuelven solos.' }],                 // al acercarte
  raidSinToques: [{ t: '¡Sin toques! Espera o pide ayuda a tus amigos.' }],      // al quedarte sin toques (js/modos/raid/adaptadores/sucesos.js)
  raidJefe: [{ t: '¡Baja el jefe CEO! Tócale para pegarle.' }],                  // cuando el CEO baja a pelear
  // las reglas 2 de la raid (tarea 626): cada cosa nueva la primera vez (js/modos/raid/aplicacion/consejos.js y adaptadores/sorpresa-vista.js)
  raidDeposito: [{ t: 'Caben 100 toques. Se llenan en una hora.' }],
  raidCaramelo: [{ t: 'El caramelo es duro: necesita 3 pops.' }],
  raidPinchos: [{ t: 'Pinchos: 2 toques con el dedo, gratis con ayuda.' }],
  raidCristal: [{ t: 'El cristal solo se rompe con tu dedo.' }],
  raidSorpresa: [{ t: '¡Una burbuja sorpresa! Siempre trae un regalito.' }],     // al cerrar la ventana de su premio
  raidHielo: [{ t: 'El hielo solo se rompe si lo tocas a él.' }],                // reglas 3 (tarea 656): la primera vez que se ve cada cosa
  raidBurbujeante: [{ t: '¡Perlas del mar! Hacen pop en todo su alrededor.' }],
  raidPetalo: [{ t: '¡Un pétalo! Hace pop hacia arriba y hacia abajo.' }],
  raidMolinillo: [{ t: '¡Un molinillo! Hace pop en diagonal.' }],
  raidCohete: [{ t: '¡Un cohete! Despega hacia los lados.' }],
  raidConcha: [{ t: '¡Una concha! Tiene una perlita: te da 1 toque.' }],
  // la carrera de globos (tarea 125; Pepins: «Lola lo explica todo»), al abrir su ventana la primera vez (js/comun/carrera/carrera-vista.js); lo demás lo narra dentro (carrera-narra.js)
  carrera: [{ t: '¡Carrera de globos! Los 5 primeros ganan premio.', encima: true }],
};
// ¿este globo deja la pantalla oscura y sin responder hasta pulsar su botón? (tarea #248). Desde la tarea 813 solo lo que pide respuesta
// (la tienda, que habla de dinero; la versión nueva; sin espacio): lo que se va solo deja jugar, y la manita espera el toque sin oscurecer.
const ppLolaBloquea = f => !f.toque && !PP_LOLA_SOLA.seVaSola(f);
// un toque en lo oscuro (no responde nada): el ¡VALE! salta para que se vea qué hay que pulsar (tarea #248)
function ppLolaSacude() {
  const caja = $pp('#pp-lola'), vale = $pp('#pp-lola-vale');
  if (!PP_LOLA.actual || caja.hidden || !ppLolaBloquea(PP_LOLA.actual)) return false;
  vale.classList.remove('pp-sacude'); void vale.offsetWidth; vale.classList.add('pp-sacude');
  return true;
}
// cola: lo que dice ahora y después; espera: consejos que salieron a mitad de un nivel o con Lola ocupada (se dicen en el siguiente momento libre)
const PP_LOLA = { cola: [], actual: null, espera: [] };
// ¿se está jugando un nivel ya empezado? (desde el primer toque hasta que acaba)
const ppLolaEnJuego = () => !!(PP_P && PP_P.T && !PP_P.T.hecho && PP_P.T.tocado && (PP_PANT.actual === 'sala' || PP_PANT.actual === 'duelo'));
function ppTutorial(k) {
  // ppPrimerosEspera: tarea #140. ppPrimerosDespues (tarea 684): en los niveles 1 a 3 de una partida nueva, un globo por nivel; lo demás no
  // se dice ni se guarda: lo vuelve a pedir su motivo más adelante (cada victoria, cada nivel, cada vez que se abre el camino)
  if (!PP_TUTO[k] || SAVE.tuto[k] || ppPrimerosEspera(k) || ppPrimerosDespues(k)) return;
  if (SAVE.sinConsejos) { fire('pp-lola-callada', k); return; }   // con los consejos apagados, la agenda de Lola lo apunta como página nueva (js/comun/agenda/agenda-juego.js, tarea 588)
  // un globo por momento. Los `encima` explican la ventana que se acaba de abrir: si Lola está ocupada, salen la próxima vez que se abra
  const ventana = !!PP_TUTO[k][0].encima, ocupada = !!PP_LOLA.actual || PP_LOLA.cola.length > 0;
  if (ventana ? ocupada : ocupada || ppLolaEnJuego()) { if (!ventana && !PP_LOLA.espera.includes(k)) PP_LOLA.espera.push(k); return; }
  SAVE.tuto[k] = true; ppGuarda();
  PP_LOLA.cola.push(...PP_TUTO[k]);
  if (!ppCortActiva()) ppLolaSiguiente();   // con la cortinilla del jefe puesta, Lola espera a que acabe (ppEmpiezaNivel)
}
// el principio de un nivel (lo llama ppEmpiezaNivel): Lola dice el ÚLTIMO consejo que esperaba, si no está hablando, y olvida los demás.
// Un consejo espera como mucho hasta el principio del nivel siguiente (tarea 813, Pepins 11-12-2026: jugando rápido se acumulaban y
// llegaban mundos después): el olvidado no se apunta como visto, así que vuelve cuando vuelva a pasar lo que explica, y la agenda lo
// apunta como página nueva (el aviso 'pp-lola-callada', js/comun/agenda/agenda-juego.js).
function ppLolaMomento() {
  const olvida = PP_LOLA.espera, k = olvida.pop(); PP_LOLA.espera = [];
  const libre = !ppLolaEnJuego() && !PP_LOLA.actual && !PP_LOLA.cola.length;
  if (k && !libre) olvida.push(k);
  for (const o of olvida) fire('pp-lola-callada', o);
  if (k && libre) ppTutorial(k);
}
// al entrar en un nivel (ppEntraEn) o en su práctica guiada, lo que Lola cuenta del camino (`camino`) se calla, para que el tablero se
// explique desde el principio (tarea 1085). Queda como no visto: vuelve otro día en el camino.
function ppLolaDejaCamino() {
  const sobra = f => !!f && !!f.camino, delCamino = k => PP_TUTO[k].some(sobra);
  PP_LOLA.espera = PP_LOLA.espera.filter(k => !delCamino(k));
  const fuera = [PP_LOLA.actual, ...PP_LOLA.cola].filter(sobra);
  if (!fuera.length) return;
  for (const k in PP_TUTO) if (PP_TUTO[k].some(f => fuera.includes(f))) delete SAVE.tuto[k];
  ppGuarda();
  PP_LOLA.cola = PP_LOLA.cola.filter(f => !sobra(f));
  if (sobra(PP_LOLA.actual)) ppLolaSiguiente();
}
// la cortinilla de duelo tapa la pantalla: lo que Lola estuviera diciendo se guarda para después (Pepins, 16-11-2026, tarea #71)
function ppLolaAparca() {
  if (!PP_LOLA.actual) return;
  PP_LOLA.cola.unshift(PP_LOLA.actual); PP_LOLA.actual = null; $pp('#pp-lola').hidden = true; PP_LOLA_RELOJ.para();
}
function ppLolaSiguiente() {
  const caja = $pp('#pp-lola'), f = PP_LOLA.cola.shift();
  PP_LOLA.actual = f || null;
  if (!f) { caja.hidden = true; PP_LOLA_RELOJ.para(); return; }
  const sola = PP_LOLA_SOLA.seVaSola(f);   // se quita sola: sin ¡VALE! ni «Saltar» (tarea 813)
  const cara = $pp('#pp-lola-cara'); cara.innerHTML = ''; cara.appendChild(ppMiniatura('sl-lola', f.centro ? 140 : 92));
  ppEventoGorroLola(cara);   // en Navidad, con gorro (js/comun/evento/evento-pantalla.js)
  $pp('#pp-lola-texto').textContent = f.ya ? f.t : tr(f.t);   // ya: llega traducido (ppLolaDice)
  $pp('#pp-lola-vale').textContent = tr(f.vale || '¡VALE!'); $pp('#pp-lola-vale').hidden = !!f.toque || sola;   // vale: otro botón (¡Estrenar!, tarea 729)
  $pp('#pp-lola-vale').classList.toggle('pp-lola-rosa', !!f.vale);   // ese otro botón, rosa (Pepins 09-12-2026)
  // los estrenos traen regalo: no se saltan. luego: en vez de «Saltar», un botón que solo cierra este globo (tarea 729)
  const saltar = $pp('#pp-lola-saltar'); saltar.textContent = tr(f.luego || 'Saltar'); saltar.hidden = sola || (!!f.ya && !f.luego);
  // con botón no se puede tocar nada más hasta pulsarlo (Pepins, 19-11-2026: así sabes que lo has leído); sale encima de las ventanas
  caja.classList.toggle('pp-encima', !!f.encima || !f.toque); caja.classList.toggle('pp-bloquea', ppLolaBloquea(f)); caja.classList.toggle('pp-sola', sola);
  // centro: ventana grande en el medio con título en vez de «Lola» (la versión importante, tarea 777: Pepins 14-12-2026, opción A)
  caja.classList.toggle('pp-centro', !!f.centro); $pp('#pp-lola-nombre').textContent = f.titulo || tr('Lola');
  caja.classList.toggle('pp-abajo', !!f.abajo); caja.classList.toggle('pp-tira', !!f.tira);   // dónde va sobre una ventana: abajo (la tienda) o en una tira fina arriba (la victoria); tarea 477: que no tape títulos ni la X
  caja.hidden = false; caja.classList.remove('pp-entra'); void caja.offsetWidth; caja.classList.add('pp-entra');
  play('ppPista');
  caja.onclick = PP_LOLA_RELOJ.toca; PP_LOLA_RELOJ.empieza(sola ? f : null);   // tocar el globo lo quita antes
}
// la frase que espera a que toques una burbuja
function ppLolaToque() { if (PP_LOLA.actual && PP_LOLA.actual.toque) ppLolaSiguiente(); }
function ppLolaCierra() { PP_LOLA.cola = []; PP_LOLA.actual = null; PP_LOLA_RELOJ.para(); const c = $pp('#pp-lola'); if (c) c.hidden = true; }
// «Saltar»: Lola se calla y no da más consejos (se encienden otra vez en Opciones). Lo que quedaba por decir se olvida.
function ppLolaSalta() {
  SAVE.sinConsejos = true; ppGuarda();
  PP_LOLA.espera = []; PP_LOLA.cola = PP_LOLA.cola.filter(f => f.ya);   // los estrenos que esperaban, sí
  ppLolaSiguiente();
}

;
// Fans of Pop · LOLA SE VA SOLA, el reloj (tarea 813; reglas en lola-sola-reglas.js): el globo que no pide respuesta se queda su tiempo
// y se va solo, sin que se vea cuánto le queda (Pepins 11-12-2026: el tiempo es secreto, sin barrita). Tocarlo lo quita antes, y el consejo de un nivel se va en cuanto el nivel se acaba.
// El tiempo solo corre mientras se ve: con una ventana encima (Lola espera escondida, css/lola.css) o con la app en segundo plano, se para.
'use strict';
const PP_LOLA_RELOJ = (() => {
  const PASO_MS = 100, SALIDA_MS = 250;
  let f = null, nivel = null, queda = 0, id = 0, antes = 0;
  const caja = () => $pp('#pp-lola');
  const jugando = () => (PP_P && PP_P.T && !PP_P.T.hecho ? PP_P.T : null);   // el nivel que se está jugando, si hay uno
  const seVe = c => !c.hidden && !document.hidden && getComputedStyle(c).visibility === 'visible';
  function para() { clearInterval(id); id = 0; f = null; }
  // se va: baja con su animación y entra lo siguiente que tenga que decir Lola
  function vete() {
    const era = f, c = caja(); para();
    if (!era || PP_LOLA.actual !== era) return;
    c.classList.add('pp-lola-sale');
    setTimeout(() => { c.classList.remove('pp-lola-sale'); if (PP_LOLA.actual === era) ppLolaSiguiente(); }, SALIDA_MS);
  }
  function tic() {
    const ahora = performance.now(), paso = ahora - antes; antes = ahora;
    if (PP_LOLA.actual !== f) { para(); return; }
    nivel = nivel || jugando();   // el nivel puede empezar con el globo ya fuera (el de los corazones amarillos sale antes)
    if (PP_LOLA_SOLA.acabaConElNivel(f, nivel)) { vete(); return; }
    if (!seVe(caja())) return;
    queda -= paso;
    if (queda <= 0) vete();
  }
  // frase: el globo que acaba de salir; null si no se va solo (para el reloj)
  function empieza(frase) {
    para();
    if (!frase) return;
    f = frase; nivel = jugando(); queda = PP_LOLA_SOLA.ms($pp('#pp-lola-texto').textContent); antes = performance.now();
    id = setInterval(tic, PASO_MS);
  }
  // tocar el globo lo quita antes (solo los que se van solos)
  function toca() { if (f && PP_LOLA.actual === f) vete(); }
  return Object.freeze({ empieza, para, toca });
})();

;
// Fans of Pop · Lola cuenta que la versión nueva de la app ya está bajada (tarea 729, ADR 372, opción C que eligió Pepins el 09-12-2026):
// «¡Ya tengo la versión nueva! Toca para estrenarla.» con ¡Estrenar! (reinicia en la nueva, ACTUALIZAR.instalar de core) y Luego (lo vuelve a
// contar la próxima vez que se abra la app). Lo avisa core (core/js/sistema/actualizar.js) con el hook 'actualizacion-lista'.
// VERSIÓN IMPORTANTE (tarea 777, ADR 391): hook 'actualizacion-obligatoria'. Lola dice que hay que actualizar, sin «Luego» y con un solo botón, ¡Actualizar ya!, que
// abre la pantalla de Google (ACTUALIZAR.actualizarYa). Mientras sea obligatoria no se da nunca por dicha: si el globo se cierra (atrás, otra pantalla) o el
// jugador cierra la pantalla de Google, Lola lo vuelve a pedir en la portada o el camino. Si Google no puede, se suelta y se juega.
// Solo en la portada o en el camino, nunca jugando (sala, duelo, memoria, raid): espera hasta que se vuelva a uno de los dos. Si otra pantalla
// vacía la cola de Lola antes de que lo diga (ppLolaCierra), lo vuelve a poner.
'use strict';
const PP_ACTUALIZA = {
  CALMA: ['titulo', 'mapa'],
  espera: null, frase: null, dicha: false, obligar: false, abriendo: false,
  // ¿qué toca ahora? 'dicha' (ya se enseñó), 'esperar' (Lola en cola, o jugando) o 'decir'
  paso: (pantalla, frase, actual, cola) => {
    if (frase && actual === frase) return 'dicha';
    if (frase && cola.includes(frase)) return 'esperar';
    return PP_ACTUALIZA.CALMA.includes(pantalla) ? 'decir' : 'esperar';
  },
};
// sin «luego»: no se puede saltar. Mientras se abre la pantalla de Google no se vuelve a poner el globo.
// En una ventana grande en el centro con título (centro, Pepins 14-12-2026: el globo de abajo se quedaba pequeño para algo que bloquea).
PP_ACTUALIZA.fraseObligar = () => ({ titulo: tr('¡Versión nueva importante!'), t: tr('Actualiza para seguir jugando.'), centro: true, ya: true, encima: true, bloquea: true,
  vale: '¡Actualizar ya!', alVale: () => { PP_ACTUALIZA.abriendo = true; return ACTUALIZAR.actualizarYa().then(PP_ACTUALIZA.tras); } });
// lo que dijo Google: 'aceptada' (se reinicia sola: no se vuelve a pedir), 'cerrada' (se vuelve a pedir) o 'fallo' (se suelta y se juega)
PP_ACTUALIZA.tras = res => {
  if (res === 'aceptada') return;
  PP_ACTUALIZA.abriendo = false; PP_ACTUALIZA.frase = null;
  if (res === 'fallo') { PP_ACTUALIZA.obligar = false; PP_ACTUALIZA.dicha = true; clearInterval(PP_ACTUALIZA.espera); PP_ACTUALIZA.espera = null; }
};
function ppLolaActualizaMira() {
  if (PP_ACTUALIZA.abriendo) return;
  const paso = PP_ACTUALIZA.paso(PP_PANT.actual, PP_ACTUALIZA.frase, PP_LOLA.actual, PP_LOLA.cola);
  if (paso === 'dicha') {   // la obligatoria nunca se da por dicha: sigue mirando por si se cierra el globo
    if (!PP_ACTUALIZA.obligar) { clearInterval(PP_ACTUALIZA.espera); PP_ACTUALIZA.espera = null; PP_ACTUALIZA.dicha = true; }
    return;
  }
  if (paso !== 'decir') return;
  PP_ACTUALIZA.frase = PP_ACTUALIZA.obligar ? PP_ACTUALIZA.fraseObligar() : { t: tr('¡Ya tengo la versión nueva! Toca para estrenarla.'), ya: true, encima: true,
    bloquea: true, vale: '¡Estrenar!', luego: 'Luego', alVale: () => ACTUALIZAR.instalar() };
  PP_LOLA.cola.push(PP_ACTUALIZA.frase);
  if (!PP_LOLA.actual) ppLolaSiguiente();
}
function ppLolaActualiza() {
  if (PP_ACTUALIZA.espera || PP_ACTUALIZA.dicha) return;
  ppLolaActualizaMira();
  PP_ACTUALIZA.espera = setInterval(ppLolaActualizaMira, 1000);
}
if (typeof hook === 'function') hook('actualizacion-obligatoria', () => { PP_ACTUALIZA.obligar = true; PP_ACTUALIZA.dicha = false; ppLolaActualiza(); return 'lola'; });
if (typeof hook === 'function') hook('actualizacion-lista', () => { ppLolaActualiza(); return 'lola'; });   // devolver texto le dice a core que el juego lo cuenta (sin hook: los tests)
if (typeof module !== 'undefined') module.exports = PP_ACTUALIZA;

;
// Fans of Pop · QUÉ HACE CADA COMPAÑERO DE «TU EQUIPO» (tarea #142, ADR 157; Pepins, 19-11-2026, opción A del boceto
// https://claude.ai/artifact/APbjnsgcVXYWqkoNjWjFmD): en un nivel, tocar un hueco del panel de abajo abre un bocadillo encima con su
// nombre, sus estrellas, su habilidad, qué hace y cuándo actúa (qué llena su barra). No para el nivel: se quita al tocarlo otra vez, al
// tocar el tablero (ese toque cuenta) o solo a los 5 segundos. La primera vez que se ve el equipo, Lola avisa de que se puede tocar.
// PP_EXPLICA (la frase de «cuándo actúa») es pura; lo demás, la pantalla.
'use strict';
const PP_EXPLICA = Object.freeze({
  // `fx`: lo que hace (ppFxDe); `c`: { lo (pesadilla), usado (ya no le quedan ayudas en esta pesadilla), veces (las que ayuda en cada
  // nivel: 2 con Linterna, Marcha atrás o Volteo a 5 estrellas), carga (pops acumulados) }.
  // Devuelve { texto (clave de tr), datos (para tr), barra: 'rosa' | 'azul' | null }
  cuando(fx, c) {
    if (c.lo && c.usado) return { texto: 'Ya te ha ayudado en este nivel.', datos: {}, barra: null };
    if (c.lo) return { texto: c.veces > 1 ? 'Te ayuda {n} veces en cada nivel de Pesadilla.' : 'Te ayuda una vez en cada nivel de Pesadilla.', datos: { n: c.veces }, barra: null };
    if (fx.salta) return { texto: 'La barra rosa se llena con cada pop. Faltan {n} para saltar.', datos: { n: Math.max(1, fx.salta - (c.carga || 0)) }, barra: 'rosa' };
    if (fx.combo) return { texto: 'La barra azul sube con 3 pops o más. Actúa con COMBO x{n}.', datos: { n: fx.combo }, barra: 'azul' };
    return { texto: 'Sin barra: actúa solo cuando le toca.', datos: {}, barra: null };
  },
});
const PP_EXP = { k: -1, reloj: null };
// ¿se puede tocar el panel ahora? En un nivel, en pesadilla o en un duelo del camino (tarea 343), con el panel a la vista y sin ganar aún:
// ganado, el cartel de «¡Toques extra!» tapa los toques y el bocadillo no se podría cerrar (reporte de Pepins, 05-12-2026)
const ppExplicaVale = () => PP_PANT.actual === 'sala' && !!PP_P && !!PP_P.T && !PP_P.T.hecho;
// el hueco del equipo que hay en (lx, ly) del lienzo lógico, o -1
function ppExplicaHuecoEn(lx, ly) {
  const T = PP_P.T, eq = ppEquipoNivel(T.d), m = 48 * ppEscalaEquipo();
  for (let k = 0; k < eq.length; k++) {
    const [x, y] = ppHuecoEquipo(k, T.n);
    if (Math.abs(lx - x) <= m && Math.abs(ly - y) <= m + 20) return k;   // +20: el nombre de debajo también cuenta
  }
  return -1;
}
// lo llama el toque del lienzo (js/principal.js). true si el toque era para el panel; si no, cierra el bocadillo y sigue el juego
function ppExplicaToque(lx, ly) {
  if (!ppExplicaVale()) { ppExplicaCierra(); return false; }
  const k = ppExplicaHuecoEn(lx, ly);
  if (k < 0) { ppExplicaCierra(); return false; }
  if (ppPulsarToca(ppEquipoNivel(PP_P.T.d)[k], k)) { ppExplicaCierra(); play('select'); return true; }   // nueva dificultad: uno listo se activa
  if (k === PP_EXP.k) ppExplicaCierra(); else ppExplicaAbre(k);
  play('select');
  return true;
}
function ppExplicaCierra() {
  clearTimeout(PP_EXP.reloj); PP_EXP.k = -1;
  const b = $pp('#pp-explica'); if (b) b.remove();
}
function ppExplicaAbre(k) {
  ppExplicaCierra();
  const T = PP_P.T, id = ppEquipoNivel(T.d)[k], d = ppSlimeDe(id), [x, y] = ppHuecoEquipo(k, T.n);
  const est = (ppCole().tiene[id] || { est: 1 }).est;
  const c = ppPulsarAyuda(id, T) || PP_EXPLICA.cuando(ppFxNivel(id), { lo: T.lo, usado: !!T.habP && !ppHabLeQueda(T, id), veces: PP_HAB.usosDe(ppFxDe(id), PP_HAB_USOS_LO), carga: PP_P.carga[id] });
  const b = document.createElement('div');
  const top = Math.round(y - 50 * ppEscalaEquipo()), E = ppSitios(T.n).equipo;
  b.id = 'pp-explica'; b.style.top = top + 'px'; b.style.setProperty('--pp-flecha', Math.round(x) + 'px');
  if (E.globo) b.style.setProperty('--pp-parte', E.globo(top));   // en columna sale a la izquierda del hueco (css/apaisado.css)
  b.innerHTML = `<h3>${tr(d.pasiva)} <span class="pp-explica-modo">${tr(T.lo ? 'Pesadilla' : T.nim ? 'Duelos' : 'Niveles')}</span></h3>
    <p><b>${tr(d.nombre)}</b> <span class="pp-explica-est">${'★'.repeat(est)}<i>${'★'.repeat(5 - est)}</i></span></p>
    <p>${c.hace ? tr(c.hace.texto, c.hace.datos) : tr(d.texto)}</p>
    <p class="pp-explica-cuando">${c.barra ? `<span class="pp-explica-barra pp-${c.barra}"></span>` : ''}${tr(c.texto, c.datos)}</p>
    <small>${tr('Toca otra vez para cerrar')}</small>`;
  $pp('#pp-ui').appendChild(b);
  PP_EXP.k = k; PP_EXP.reloj = setTimeout(ppExplicaCierra, 5000);
}
// el aviso de Lola, la primera vez que se ve el equipo en un nivel (lo pide ppTutorialesNivel, js/comun/partida/partida.js)
PP_TUTO.equipoToca = [{ t: '¡Toca a tus compañeros para ver qué hacen!' }];
function ppExplicaTutorial(d) { if (!d.nim && ppEquipoNivel(d).length) ppTutorial('equipoToca'); }

;
// Fans of Pop · PANTALLA DE VICTORIA, las reglas sin dibujo (Pepins, 19-11-2026: «he visto esta y es mucho mejor que la nuestra»):
// la nota según las estrellas, las casillas de datos del nivel (toques, mínimo, tiempo, intento), la frase de debajo y la cuenta de
// las monedas que suben. Sin reloj, azar, SAVE ni DOM: todo entra por parámetro. La pantalla está en js/comun/victoria/pantalla-victoria.js.
'use strict';
// Los fondos de cada nota: arriba (c1), abajo (c2), el panel y si va en degradado de arriba abajo (lineal) o en círculo
const pvFondo = (nombre, c1, c2, panel, lineal = false, tinta = null) => Object.freeze({ nombre, c1, c2, panel, lineal, tinta });
const PP_VIC_FONDOS = Object.freeze([
  // sin toques: tonos fríos (Pepins, 19-11-2026, boceto de la 2.ª vuelta: «derrota en tonos fríos»; antes melocotón, casi naranja)
  Object.freeze([pvFondo('hielo', '#e3f3ff', '#6fa6dc', 'rgba(30, 80, 150, 0.36)'), pvFondo('turquesa-frio', '#dcfaf6', '#5fb8c8', 'rgba(15, 90, 110, 0.36)')]),
  Object.freeze([pvFondo('cielo-suave', '#d6f0ff', '#7cbdf0', 'rgba(20, 80, 160, 0.34)'), pvFondo('menta-suave', '#d9fbe9', '#7fd6b4', 'rgba(10, 110, 90, 0.34)'),
    pvFondo('crema-rosa', '#fff4dc', '#ffb8d8', 'rgba(180, 60, 110, 0.32)', true)]),
  Object.freeze([pvFondo('rosa-pop', '#ffd7ec', '#ff7cbc', 'rgba(196, 40, 120, 0.38)'), pvFondo('cielo', '#b8e6ff', '#4b9fe6', 'rgba(15, 70, 160, 0.38)'),
    pvFondo('menta', '#c8fae1', '#3dbf98', 'rgba(10, 110, 90, 0.38)')]),
  Object.freeze([pvFondo('rosa-pop', '#ffd7ec', '#ff6eb5', 'rgba(196, 40, 120, 0.38)'), pvFondo('azul-cielo', '#8cd7ff', '#1e64c8', 'rgba(10, 60, 150, 0.40)'),
    pvFondo('rosa-azul', '#ffbee1', '#78beff', 'rgba(255, 255, 255, 0.36)', true), pvFondo('menta', '#c8fae1', '#28b48c', 'rgba(10, 110, 90, 0.38)')]),
]);
// El fondo propio de un mundo (por su PP_MUNDOS[m].fondo), que manda sobre el del azar al ganar: el Espacio, un cielo de noche a juego
// con su marco azul oscuro (tarea 467, Pepins 30-11-2026: «el marquito espacial no concuerda con nada y todo rosa el fondo»)
// Los demás mundos (tarea 475, Pepins 30-11-2026: los marcos «no combinan con nada»): un fondo claro que acaba en el color de su marco
// (PP_VIC_MARCOS, js/comun/victoria/victoria-marco.js), el panel blanco translúcido y, como sobre él no se lee el blanco, la `tinta` oscura del mundo
// para la frase y las monedas. Ni naranja ni lila.
const PP_VIC_PANEL_CLARO = 'rgba(255, 255, 255, 0.55)';
const pvFondoMundo = (nombre, c1, c2, tinta) => pvFondo(nombre, c1, c2, PP_VIC_PANEL_CLARO, false, tinta);
const PP_VIC_FONDO_MUNDO = Object.freeze({
  'fondo-jardin': pvFondoMundo('jardin', '#f1ffe6', '#7bd88f', '#2f7a43'),
  'fondo-pasteleria': pvFondoMundo('pasteleria', '#fff3f8', '#ff8fc0', '#b03a78'),
  'fondo-heladeria': pvFondoMundo('heladeria', '#f0fffc', '#8fe3d8', '#23796e'),
  'fondo-playa': pvFondoMundo('playa', '#f0fdff', '#4fd1e8', '#14708a'),
  'fondo-feria': pvFondoMundo('feria', '#fffbe6', '#ffd04d', '#8a5f00'),
  'fondo-nubes': pvFondoMundo('nubes', '#f5fbff', '#9fd4ff', '#2c6aa8'),
  'fondo-bosque': pvFondoMundo('bosque', '#f3ffe6', '#8ccf6a', '#3a6e22'),
  'fondo-mar': pvFondoMundo('mar', '#eef9ff', '#4fb8f0', '#17558f'),
  'fondo-sakura': pvFondoMundo('sakura', '#fff3f8', '#ffb0cf', '#a8436e'),
  'fondo-espacio': pvFondo('noche', '#6f9bff', '#16236e', 'rgba(15, 25, 90, 0.42)'),
});
const PP_VICTORIA = Object.freeze({
  // la palabra grande de arriba: 3 estrellas, perfecto; 2, genial; 1, superado
  nota(estrellas) { return estrellas >= 3 ? 'perfecto' : estrellas === 2 ? 'genial' : 'superado'; },
  // segundos como 0:08 o 12:40 (nunca negativo ni con decimales)
  reloj(seg) {
    const s = Math.max(0, Math.floor(Number(seg) || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  },
  // Las casillas de datos. `r` = { duelo, toques, minimo, piensa, porEstrella, seg, intento }. En un duelo no hay toques ni mínimo: sale lo que has
  // pensado en tus turnos (`piensa`, lo que ha bajado la barra de estrellas; tarea 798).
  datos(r) {
    const propias = r.duelo ? [['piensa', PP_VICTORIA.reloj(r.piensa)]] : [['toques', String(r.toques)], ['minimo', String(r.minimo)]];
    const todas = propias.concat([['tiempo', PP_VICTORIA.reloj(r.seg)], ['intento', String(Math.max(1, r.intento || 1))]]);
    return Object.freeze(todas.map(([clave, valor]) => Object.freeze({ clave, valor })));
  },
  // La frase de debajo de las casillas: el piropo si lo has bordado, o qué hace falta para las 3 estrellas
  frase(r) {
    if (r.duelo) return Object.freeze((r.piensa || 0) < r.porEstrella ? { clave: 'rapido' } : { clave: 'enMenos', t: PP_VICTORIA.reloj(r.porEstrella) });
    return Object.freeze(r.toques <= r.minimo ? { clave: 'minimo' } : { clave: 'faltan', n: r.minimo });
  },
  // Cuánta fiesta lleva cada nota: trocitos de confeti y destellos alrededor de las estrellas (Pepins, 19-11-2026: «que sea una
  // fiesta conseguir 3 estrellas»; «más fiesta», 19-11). `oleadas`: cuántas tandas de confeti caen. Con 0 estrellas (sin toques) no hay fiesta: solo unas burbujitas tranquilas.
  fiesta(estrellas) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0)));
    return Object.freeze([{ confeti: 0, oleadas: 0, brillos: 0, burbujas: 6 }, { confeti: 0, oleadas: 0, brillos: 3, burbujas: 6 }, { confeti: 24, oleadas: 1, brillos: 6, burbujas: 0 },
      { confeti: 70, oleadas: 3, brillos: 16, burbujas: 0 }][n]);
  },
  // Lo que llevas hecho al quedarte sin toques: burbujas explotadas de las que había (para la barra de «¡Casi!»)
  progreso(quedan, total) {
    const t = Math.max(0, Math.floor(total || 0)), q = Math.min(t, Math.max(0, Math.floor(quedan || 0)));
    return Object.freeze({ hechas: t - q, total: t, pct: t ? Math.round((t - q) * 100 / t) : 0 });
  },
  // Las estrellas en texto para compartir el resultado: ★ ganadas y ☆ las que faltan
  estrellasTexto(estrellas) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0)));
    return '★'.repeat(n) + '☆'.repeat(3 - n);
  },
  // El fondo de la pantalla: al azar entre los colores de su nota (Pepins, 19-11-2026: «al azar, pero distinto por nota»; nada de
  // naranja ni lila). `azar` es un número de 0 a 1 que pone la pantalla; aquí no se tira ningún dado. `mundo`: el fondo del mundo del
  // nivel (PP_MUNDOS[m].fondo); si tiene fondo propio (PP_VIC_FONDO_MUNDO) y se ha ganado, ese. Sin toques, siempre los fríos.
  // `pintados`: si se ven los marcos pintados (siempre en el juego); los fondos claros (con tinta) se hicieron para ellos y sin ellos no salen.
  fondo(estrellas, azar, mundo, pintados = true) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0))), lista = PP_VIC_FONDOS[n];
    const propio = n > 0 && Object.hasOwn(PP_VIC_FONDO_MUNDO, mundo) ? PP_VIC_FONDO_MUNDO[mundo] : null;
    if (propio && (pintados || !propio.tinta)) return propio;
    const k = Math.min(lista.length - 1, Math.max(0, Math.floor((Number(azar) || 0) * lista.length)));
    return lista[k];
  },
  // La fiesta de toques sobrantes (Pepins, 19-11-2026, como el «Sugar Crush»): cuántos toques te sobran y cuántas monedas dan.
  // `cfg` = { porToque, tope } (PP_CFG.sobrantes, js/comun/partida/ajustes.js). Las monedas no pasan del tope, pero la fiesta hace pop con todos.
  sobrantes(limite, toques, cfg) {
    const n = Math.max(0, Math.floor(Number(limite) || 0) - Math.max(0, Math.floor(Number(toques) || 0)));
    const por = Math.max(0, Math.floor(Number(cfg && cfg.porToque) || 0)), tope = Math.max(0, Math.floor(Number(cfg && cfg.tope) || 0));
    return Object.freeze({ toques: n, monedas: Math.min(tope, n * por) });
  },
  // Las monedas que suben de 0 a `total`: lo que se ve con `k` de 0 (empieza) a 1 (acaba); frena al final y siempre acaba en el total
  cuenta(total, k) {
    const f = Math.min(1, Math.max(0, k));
    return Math.round(total * (1 - (1 - f) * (1 - f) * (1 - f)));
  },
});

;
// Fans of Pop · PANTALLA DE VICTORIA, el dibujo (Pepins, 19-11-2026: «más grande, más cozy, más destellos, que sea una fiesta
// conseguir 3 estrellas, y para 1, 2 o 0 también hay que hacer algo»). La cabecera que comparten «nivel superado», el rescate y
// «mundo superado» (js/comun/pantallas/pantallas.js): rayos, destellos, las tres estrellas que caen con su campanita, la nota (¡Perfecto!, ¡Genial!,
// ¡Superado!) sobre el fondo y, debajo, un panel con las casillas de datos, la frase y las monedas que suben contando (Pepins,
// 19-11-2026: «lo quiero como la captura»). Los botones grandes van fuera del panel. Con 0 estrellas (sin
// toques), la misma pantalla en tranquilo: «¡Casi!» y cuánto te faltaba. Los botones y la fiesta, en js/comun/victoria/victoria-botones.js.
// Las reglas, en js/comun/victoria/victoria.js.
'use strict';
const PP_VIC_NOTA = { perfecto: '¡Perfecto!', genial: '¡Genial!', superado: '¡Superado!' };
const PP_VIC_ROTULO = { toques: 'Toques', minimo: 'Mejor marca', piensa: 'Tu tiempo', tiempo: 'Tiempo', intento: 'Vez' };
const PP_VIC_CUENTA = 0.8;   // segundos que tardan las monedas en subir
// el reloj del nivel: solo corre mientras se puede jugar (ni con la cortinilla, ni con Lola hablando, ni con una ventana, ni en pausa)
function ppVictoriaReloj(T, dt) {
  if (T.hecho || T.parado || ppCortActiva() || PP_LOLA.actual || !$pp('#pp-modal').hidden) return;
  T.seg = (T.seg || 0) + dt;
}
// ¿tapa el tablero la ventana de victoria o de «sin toques»? Su velo es opaco y lo cubre todo (css/victoria.css), así que el bucle
// (ppFotograma, js/principal.js) no pinta el tablero mientras tanto (tarea 473). Con otra ventana encima (la Tienda), se vuelve a ver
function ppVictoriaTapa() {
  return !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-gana');
}
// lo que la pantalla necesita saber del nivel recién ganado
function ppVictoriaResumen(T) {
  const b = T.nim && T.nim.barra;   // la barra de estrellas del duelo (js/comun/nim/duelo-estrellas.js)
  return { duelo: !!T.nim, toques: T.toques, minimo: T.minimo, piensa: b ? b.gastado : 0, porEstrella: b ? b.seg : 60, seg: T.seg || 0, intento: T.intento || 1 };
}
function ppVictoriaFrase(r) {
  const f = PP_VICTORIA.frase(r);
  if (f.clave === 'minimo') return tr('¡Con los toques justos!');
  if (f.clave === 'rapido') return tr('¡Rapidísimo!');
  if (f.clave === 'enMenos') return tr('Las 3 estrellas: en menos de {t}', { t: f.t });
  return f.n === 1 ? tr('Las 3 estrellas: en 1 toque') : tr('Las 3 estrellas: en {n} toques', { n: f.n });
}
function ppVictoriaDatos(r) {
  return '<div class="pp-vic-datos">' + PP_VICTORIA.datos(r).map(d => `<div class="pp-vic-dato"><small>${tr(PP_VIC_ROTULO[d.clave])}</small><b>${d.valor}</b></div>`).join('') + '</div>';
}
// las monedas del nivel (suben contando) con el compañero celebrando al lado y el hueco del botón de doblarlas; debajo, de dónde
// salen (nivel y toques de sobra); y, si toca, el cofre de siempre (2.ª vuelta, tarea #157)
// `corta`: sin el desglose (tarea 684)
function ppVictoriaPremio(T, corta = false) {
  const p = T.premio;
  if (!p) return '';
  const monedas = p.monedas ? `<div class="pp-vic-premio-fila">${ppVicSlimeHtml(T, true)}<p class="pp-premio pp-vic-premio">+<span class="pp-precio">${ppIcono('i-moneda', 40)}<span class="pp-vic-cuenta" data-total="${p.monedas}">0</span></span></p><span class="pp-vic-doble-hueco"></span></div>`
    + (corta ? '' : `<div class="pp-vic-premio-fila pp-vic-fila-baja">${ppVicDesglose(p)}</div>`) : '';
  return monedas + ppPremioHtml({ monedas: 0, cofre: p.cofre, perlas: p.perlas });
}
// la parte de arriba: rayos, destellos, estrellas, el nivel y la palabra grande
function ppVictoriaCabeza(clase, estrellas, nivel, palabra) {
  return `<div class="pp-vic pp-vic-${clase}"><div class="pp-vic-rayos"></div><div class="pp-vic-brillos"></div>${ppEstrellasHtml(estrellas)}`
    + `<p class="pp-vic-nivel">${nivel || ''}</p><h2>${palabra}</h2></div>`;
}
// La ventana entera de victoria. `titulo`: si no se pasa, la nota según las estrellas.
// En los niveles 1 y 2 de una partida nueva, la CORTA (tarea 684): estrellas, datos y monedas, sin vídeo, racha, pase, compartir ni tienda.
function ppVictoriaHtml(T, titulo) {
  const r = ppVictoriaResumen(T), nota = PP_VICTORIA.nota(T.estrellas), cabeza = ppVictoriaCabeza(nota, T.estrellas, T.titulo, titulo || tr(PP_VIC_NOTA[nota]));
  if (ppVictoriaEsCorta(T)) return cabeza + `<div class="pp-vic-panel">${ppVictoriaDatos(r)}${ppVictoriaPremio(T, true)}</div>`;
  return cabeza
    + `<div class="pp-vic-panel">${ppVictoriaDatos(r)}<p class="pp-vic-frase">${ppVictoriaFrase(r)}</p>${ppVictoriaPremio(T)}${ppVicExtras(T)}${ppFeriaLinea(T)}${ppEventoLinea(T)}${PP_CARRERA_JUEGO.linea(T)}${ppPaseLinea(T)}${ppComboLinea(T)}</div>`;
}
// ¿victoria corta? (ppPrimerosCorta, js/comun/pantallas/primeros-pasos-juego.js; las reglas, en primeros-pasos.js)
const ppVictoriaEsCorta = T => ppPrimerosCorta(T);
// un número que sube de `desde` a `hasta` en `seg` segundos, esperando `retraso` ms; frena al final
function ppVicCuenta(el, desde, hasta, seg = PP_VIC_CUENTA, retraso = 500) {
  if (!el) return;
  const t0 = performance.now() + retraso;
  const paso = ahora => {
    if (!el.isConnected) return;
    const k = (ahora - t0) / (seg * 1000);
    el.textContent = PP_BARRA_REGLAS.cifra(desde + PP_VICTORIA.cuenta(hasta - desde, k));   // con los puntos de los miles, como la barra (tarea #373)
    if (k < 1) requestAnimationFrame(paso);
  };
  el.textContent = PP_BARRA_REGLAS.cifra(desde); requestAnimationFrame(paso);
}
// Al volver de la Tienda (u Opciones o pausa) la ventana se dibuja otra vez: lo de entrada se salta hasta el final y lo que se repite (el
// compañero que brinca, el botón que late, los destellos) sigue a su ritmo de siempre, sin esperar su retraso (tarea #261: acortar la
// duración con CSS lo aceleraba 100 veces)
function ppVictoriaQuieta(t) {
  void t.offsetWidth;   // que las animaciones ya existan
  for (const a of t.getAnimations({ subtree: true })) {
    const c = a.effect.getComputedTiming();
    if (c.iterations === Infinity) a.currentTime = c.delay; else a.finish();
  }
}
// Lo que se mueve al abrir la ventana `t`: una campanita por estrella, la fiesta y las monedas subiendo.
// Al volver de la tienda (`T.vicVista`) ya no se repite: se ve todo como quedó.
function ppVictoriaAnima(t, T) {
  t.classList.add('pp-gana', 'pp-gana-' + Math.max(0, Math.min(3, T.estrellas || 0)));
  const palabra = t.querySelector('.pp-vic h2');
  if (palabra) palabra.dataset.brillo = palabra.textContent;   // la copia que hace de resplandor con 3 estrellas (css/victoria.css, tarea 473)
  const cuenta = t.querySelector('.pp-vic-cuenta');
  const ganado = T.premio ? (T.premio.monedas || 0) * (T.doblado ? 2 : 1) : 0;
  if (T.vicVista) { ppVictoriaQuieta(t); if (cuenta) cuenta.textContent = ganado; return; }
  T.vicVista = true;
  play('ppEstrellas', T.estrellas);
  if (T.estrellas >= 3) setTimeout(() => play('ppVictoria'), 1250);
  ppVictoriaFiesta(t, T.estrellas);
  ppVicCuenta(cuenta, 0, ganado);
  ppVicVuela(t, SAVE.monedas - ganado, ganado);   // y vuelan a la barra de arriba (js/comun/victoria/victoria-panel.js)
}
// abre una ventana de victoria con la cabecera y `extra` debajo (el texto del rescate o del mundo nuevo).
// `opc.vuelta`: la función que vuelve a abrir esta ventana al salir de la tienda; `opc.mapa`: si lleva el botón de ir al mapa.
function ppAbreVictoria(extra = '', ancha = false, titulo, opc = {}) {
  const T = PP_P.T, t = ppAbre(ppVictoriaHtml(T, titulo) + extra, ancha);
  const ganado = T.premio ? (T.premio.monedas || 0) * (T.doblado ? 2 : 1) : 0;
  if (!T.vicVista) T.vicFondo = ppVicFondo(T.estrellas, ppVicMundoFondo(T));   // el mismo fondo al volver de la tienda
  else ppVicFondoPon(T.vicFondo);
  ppVicBarra(T.vicVista ? SAVE.monedas : SAVE.monedas - ganado);   // la barra de arriba, nítida (js/comun/victoria/victoria-panel.js)
  ppVicMarcoPon(t.querySelector('.pp-vic-panel'), T);   // el marco del mundo (js/comun/victoria/victoria-marco.js)
  ppVictoriaAnima(t, T);
  ppVictoriaBotones(t, T, opc);
  ppVicEncaja(t);   // que quepa sin la barra de desplazamiento (js/comun/victoria/victoria-panel.js)
  return t;
}
/* ---------- 0 estrellas: sin toques ---------- */
// cuántas burbujas quedaban y cuántas había en el tablero del nivel
function ppVictoriaQuedan(T) {
  if (!T || !T.up || !T.mask) return { quedan: 0, total: 0 };
  let quedan = 0, total = 0;
  T.up.forEach((v, i) => { if (T.mask[i]) { total++; if (v > 0) quedan++; } });
  return { quedan, total };
}
function ppDerrotaBarra(T) {
  const { quedan, total } = ppVictoriaQuedan(T), p = PP_VICTORIA.progreso(quedan, total);
  if (!p.total) return '';
  return `<div class="pp-vic-barra"><span style="width:${p.pct}%"></span></div>`
    + `<p class="pp-vic-frase">${tr('Has explotado {a} de {b} burbujas', { a: p.hechas, b: p.total })}</p>`;
}
// La ventana de «sin toques» con el mismo aire que la de victoria, pero en tranquilo. `texto`: lo de los corazones.
function ppAbreDerrota(texto) {
  const T = PP_P.T, { quedan, total } = ppVictoriaQuedan(T), p = PP_VICTORIA.progreso(quedan, total);
  const palabra = p.pct >= 70 ? tr('¡Casi!') : tr('¡Sin toques!');
  const frase = p.pct >= 70 ? tr('¡Te faltaba poquito! A la próxima sale.') : tr('¡Ánimo! Prueba a empezar por otra burbuja.');
  const t = ppAbre(ppVictoriaCabeza('casi', 0, T && T.titulo, palabra)
    + `<div class="pp-vic-panel"><p class="pp-vic-frase">${frase}</p>${ppDerrotaBarra(T)}`
    + `<div class="pp-vic-premio-fila">${ppVicSlimeHtml(T, false)}<p class="pp-sub">${texto}</p></div>${ppVicRachaPerdida(T)}</div>`);
  ppVicFondo(0); ppVicBarra(SAVE.monedas);   // tonos fríos y la barra de arriba (js/comun/victoria/victoria-panel.js)
  ppVicMarcoPon(t.querySelector('.pp-vic-panel'), T);
  t.classList.add('pp-gana', 'pp-gana-0');
  ppVictoriaFiesta(t, 0);
  ppVicEncaja(t);
  return t;
}

;
// Fans of Pop · REGLAS DEL CONFETI de la victoria (tarea 458): dominio puro, sin pantalla, sin azar propio y sin reloj. Dice cómo
// cae cada trocito (la curva cubic-bezier(.25,.6,.5,1) de antes, en código) y dónde está cuando han pasado t segundos.
// Lo pinta en un solo lienzo js/comun/victoria/confeti-lienzo.js.
'use strict';
const PP_CONFETI_R = (() => {
  const X1 = 0.25, Y1 = 0.6, X2 = 0.5, Y2 = 1;   // la curva de la caída
  const CAIDA = 1.05;       // cae 105 % del alto de la pantalla
  const DESVANECE = 0.85;   // desde aquí del tiempo se va apagando
  const bez = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  const dbez = (t, a, b) => 3 * a * (1 - t) * (1 - t) + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  // t de la curva cuya x vale p: Newton y, si se atasca, bisección
  function resuelve(p) {
    let t = p;
    for (let i = 0; i < 8; i++) {
      const e = bez(t, X1, X2) - p, d = dbez(t, X1, X2);
      if (Math.abs(e) < 1e-7) return t;
      if (d < 1e-6) break;
      t -= e / d;
    }
    let a = 0, b = 1; t = p;
    for (let i = 0; i < 40; i++) {
      t = (a + b) / 2;
      if (bez(t, X1, X2) < p) a = t; else b = t;
    }
    return t;
  }
  // la curva evaluada en p (0 a 1)
  const curva = p => {
    if (!(p > 0)) return 0;
    if (p >= 1) return 1;
    return bez(resuelve(p), Y1, Y2);
  };
  const num = (v, d) => (Number.isFinite(v) ? v : d);
  const mezcla = (a, b, u) => a + u * (b - a);
  // n piezas con su sitio, tamaño, color, recorrido, giro, cuándo salen (desde, en s) y cuánto duran (dura, en s)
  function piezas(n, colores, retraso, azar) {
    if (!Number.isInteger(n) || n <= 0 || !Array.isArray(colores) || !colores.length || typeof azar !== 'function') return Object.freeze([]);
    const r = num(retraso, 0), lista = [];
    for (let k = 0; k < n; k++) {
      const l = mezcla(0, 100, azar()), giro = mezcla(-540, 540, azar()), dx = mezcla(-60, 60, azar());
      const desde = r + mezcla(0.8, 1.8, azar()), dura = mezcla(2.2, 3.6, azar()), tam = mezcla(8, 16, azar());
      lista.push(Object.freeze({ l, tam, color: colores[k % colores.length], dx, giro, desde, dura }));
    }
    return Object.freeze(lista);
  }
  // dónde está la pieza a los t segundos de lanzar la tanda; null si aún no sale o ya acabó. giro en radianes
  function en(pieza, t, alto) {
    const local = t - pieza.desde;
    if (!(local >= 0) || local >= pieza.dura) return null;
    const p = local / pieza.dura, c = curva(p);
    const alfa = p <= DESVANECE ? 1 : 1 - curva((p - DESVANECE) / (1 - DESVANECE));
    return { dx: c * pieza.dx, dy: c * CAIDA * num(alto, 0), giro: c * pieza.giro * Math.PI / 180, alfa };
  }
  const acabada = (lista, t) => lista.every(p => t - p.desde >= p.dura);
  return Object.freeze({ curva, piezas, en, acabada });
})();

;
// Fans of Pop · EL CONFETI DE LA VICTORIA EN UN LIENZO (tarea 458): antes eran hasta 210 <i> animados con CSS, que daban tirones en
// el móvil; ahora un solo <canvas> con requestAnimationFrame, con las cuentas de js/comun/victoria/confeti-reglas.js. Se ve igual que antes.
'use strict';
const PP_CONFETI_LIENZO = (() => {
  let est = null;   // lo que hay vivo: { capa, lienzo, ctx, piezas, t0 }
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // el lienzo, del tamaño de la capa por la densidad de la pantalla
  function ajusta(e) {
    const dpr = window.devicePixelRatio || 1, w = e.capa.clientWidth, h = e.capa.clientHeight;
    if (e.lienzo.width !== Math.round(w * dpr) || e.lienzo.height !== Math.round(h * dpr)) {
      e.lienzo.width = Math.round(w * dpr); e.lienzo.height = Math.round(h * dpr);
    }
    e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  function trozo(ctx, p, d, w) {
    const alto = p.tam * 0.55;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, d.alfa));
    ctx.translate(p.l / 100 * w + p.tam / 2 + d.dx, -20 + alto / 2 + d.dy);
    ctx.rotate(d.giro);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-p.tam / 2, -alto / 2, p.tam, alto, 3); else ctx.rect(-p.tam / 2, -alto / 2, p.tam, alto);
    ctx.fill();
    ctx.restore();
  }
  function fin(e) {
    if (est === e) est = null;
    e.capa.remove();
  }
  function cuadro(e) {
    if (est !== e) return;
    if (!e.capa.isConnected) { est = null; return; }
    const t = (performance.now() - e.t0) / 1000;
    if (PP_CONFETI_R.acabada(e.piezas, t)) { fin(e); return; }
    const { w, h } = ajusta(e);
    e.ctx.clearRect(0, 0, w, h);
    for (const p of e.piezas) {
      const d = PP_CONFETI_R.en(p, t, window.innerHeight);
      if (d) trozo(e.ctx, p, d, w);
    }
    requestAnimationFrame(() => cuadro(e));
  }
  function crea() {
    const capa = document.createElement('div'); capa.className = 'pp-vic-fiesta';
    const lienzo = document.createElement('canvas'); lienzo.className = 'pp-vic-confeti-lienzo';
    capa.appendChild(lienzo);
    $pp('#pp-modal').appendChild(capa);
    return { capa, lienzo, ctx: lienzo.getContext('2d'), piezas: [], t0: performance.now() };
  }
  // lanza n trocitos de confeti (tras `retraso` s); si ya hay un lienzo vivo, se suman a él
  function lanza(n, colores, retraso = 0) {
    if (!n) return;
    const nuevas = PP_CONFETI_R.piezas(n, colores, retraso, Math.random);   // el azar es solo adorno
    if (!nuevas.length) return;
    const nuevo = !(est && est.capa.isConnected);
    if (nuevo) est = crea();
    const e = est, atraso = (performance.now() - e.t0) / 1000;
    e.piezas = e.piezas.concat(nuevas.map(p => Object.freeze({ ...p, desde: p.desde + atraso })));
    if (nuevo && sinMovimiento()) return;   // el CSS esconde la capa; sin bucle
    if (nuevo) requestAnimationFrame(() => cuadro(e));
  }
  // quita lo que haya (para dejar sitio a otra victoria)
  function para() {
    if (est) fin(est);
  }
  return Object.freeze({ lanza, para });
})();

;
// Fans of Pop · LA FOTO DE VICTORIA, las reglas sin dibujo (tarea 961, Pepins, 24-12-2026: eligió el boceto «Marco del mundo»): las medidas de la
// foto, dónde caen las estrellas, cuánto se encoge un texto que no cabe y qué dibujo de fondo toca. Sin DOM, canvas ni SAVE: todo entra por
// parámetro. La foto se pinta y se comparte en js/comun/victoria/foto-juego.js.
'use strict';
const PP_FOTO_REGLAS = (() => {
  // las medidas en unidades de dibujo; la imagen sale a `escala` veces (1080×1350, la proporción 4:5 de las redes)
  const MEDIDAS = Object.freeze({ ancho: 360, alto: 450, escala: 3 });
  const LADO_ESTRELLA = 74;
  // las tres estrellas, la de en medio un poco más grande y más alta; `on` dice si está ganada
  function estrellas(n) {
    const s = LADO_ESTRELLA, medio = MEDIDAS.ancho / 2;
    return Object.freeze([0, 1, 2].map(k => {
      const lado = k === 1 ? s * 1.1 : s;
      return Object.freeze({ x: medio - s * 1.55 + k * s * 1.05, y: 62 - (k === 1 ? 10 : 0), lado, on: k < n });
    }));
  }
  // el tamaño de letra para que un texto que a `tam` mide `ancho` quepa en `max` (nunca crece)
  const encaja = (ancho, max, tam) => (ancho > max ? Math.floor(tam * max / ancho) : tam);
  // los nombres de los dibujos de fondo, del mejor al de reserva: difícil y pesadilla tienen el suyo
  function fondos(base, dif) {
    const sufijo = dif === 1 ? '-dificil' : dif === 2 ? '-pesadilla' : '';
    return Object.freeze(sufijo ? [base + sufijo, base] : [base]);
  }
  return Object.freeze({ MEDIDAS, estrellas, encaja, fondos });
})();
if (typeof module !== 'undefined') module.exports = PP_FOTO_REGLAS;

;
// Fans of Pop · LA FOTO DE VICTORIA (tarea 961, ADR 454): al abrirse la victoria de un nivel de un mundo se pinta una imagen con el fondo y el
// marco de ese mundo, las estrellas, el nivel y el compañero equipado, y COMPARTIR la manda por el móvil. Se prepara antes del toque porque el
// navegador solo deja compartir justo después de tocar. Las medidas, en js/comun/victoria/foto-reglas.js.
// En la web va por navigator.share y en la app de Android por su plugin Compartir (core/js/sistema/compartir.js).
'use strict';
const ppFotoCarga = src => new Promise((ok, mal) => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = () => mal(new Error('no carga ' + src));
  im.src = src;
});
// la primera imagen de la lista que cargue
const ppFotoPrimera = ([nombre, ...resto]) => ppFotoCarga(ppDibujoRuta(nombre)).catch(e => (resto.length ? ppFotoPrimera(resto) : Promise.reject(e)));
// el compañero: su dibujo pintado o, si es de los dibujados por código, su SVG como imagen
function ppFotoCompanero(id) {
  if (ppTieneImg('sl-' + id) || !PP_COMP.NUEVOS[id]) return ppFotoCarga(ppDibujoRuta('sl-' + id));
  const svg = ppCompSvg(id).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="440" ');
  return ppFotoCarga('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}
// un texto centrado en `y`, encogido si no cabe, con borde blanco si se pide
function ppFotoTexto(c, texto, y, tam, color, borde = 0) {
  const pon = t => { c.font = `700 ${t}px ${PP_FUENTE}`; };
  pon(tam); pon(PP_FOTO_REGLAS.encaja(c.measureText(texto).width, 270, tam));
  const x = PP_FOTO_REGLAS.MEDIDAS.ancho / 2;
  if (borde) { c.lineJoin = 'round'; c.lineWidth = borde; c.strokeStyle = '#fff'; c.strokeText(texto, x, y); }
  c.fillStyle = color; c.fillText(texto, x, y);
}
// el fondo del mundo, cubriendo la foto, y encima la tarjeta clara donde va todo
function ppFotoFondo(c, im, pixel) {
  const { ancho, alto } = PP_FOTO_REGLAS.MEDIDAS, k = Math.max(ancho / im.naturalWidth, alto / im.naturalHeight);
  const w = im.naturalWidth * k, h = im.naturalHeight * k;
  c.imageSmoothingEnabled = !pixel;   // los fondos del Mundo Píxel, sin suavizar, como en el juego
  c.drawImage(im, (ancho - w) / 2, (alto - h) / 2, w, h);
  c.imageSmoothingEnabled = true;
  c.fillStyle = 'rgba(255, 255, 255, 0.66)';
  c.beginPath(); c.roundRect(26, 26, ancho - 52, alto - 52, 30); c.fill();
}
function ppFotoEstrellas(c, im, n) {
  for (const e of PP_FOTO_REGLAS.estrellas(n)) {
    c.globalAlpha = e.on ? 1 : 0.28;
    c.drawImage(im, e.x, e.y, e.lado, e.lado * im.naturalHeight / im.naturalWidth);
  }
  c.globalAlpha = 1;
}
// el marco pintado del mundo, montado como el del panel de victoria (js/comun/victoria/victoria-marco.js)
function ppFotoMarco(c, im, nombre) {
  const { ancho, alto, escala } = PP_FOTO_REGLAS.MEDIDAS, marco = document.createElement('canvas');
  ppVicMarcoDibuja(marco, im, nombre, ancho, alto, escala);
  c.drawImage(marco, 0, 0, ancho, alto);
}
// la imagen entera del nivel `T`, como fichero PNG
async function ppFotoPinta(T) {
  const { ancho, alto, escala } = PP_FOTO_REGLAS.MEDIDAS, mundo = ppVicMundoFondo(T), marco = ppVicMarcoImg(T);
  const [fondo, estrella, compa, borde] = await Promise.all([ppFotoPrimera(PP_FOTO_REGLAS.fondos(mundo, T.d.dif)),
    ppFotoCarga(ppDibujoRuta('i-estrella')), ppFotoCompanero(ppVicCompanero(T)), ppFotoCarga(marco), document.fonts.ready]);
  const lienzo = document.createElement('canvas'); lienzo.width = ancho * escala; lienzo.height = alto * escala;
  const c = lienzo.getContext('2d'); c.scale(escala, escala); c.textAlign = 'center';
  const tinta = (PP_VIC_FONDO_MUNDO[mundo] || {}).tinta || '#7a2f52';
  ppFotoFondo(c, fondo, PP_YOSHI.esPixel(mundo));
  ppFotoEstrellas(c, estrella, T.estrellas);
  ppFotoTexto(c, T.titulo || 'Fans of Pop', 164, 20, tinta);
  ppFotoTexto(c, tr(PP_VIC_NOTA[PP_VICTORIA.nota(T.estrellas)]), 208, 46, '#ff4f9e', 8);
  const w = 120, h = Math.min(122, w * compa.naturalHeight / compa.naturalWidth);
  c.drawImage(compa, (ancho - h * compa.naturalWidth / compa.naturalHeight) / 2, 220, h * compa.naturalWidth / compa.naturalHeight, h);
  ppFotoTexto(c, 'Fans of Pop', 364, 23, '#b03a78', 5);
  ppFotoTexto(c, 'fansof.games', 384, 14, tinta, 4);
  ppFotoMarco(c, borde, ppVicMarcoNombre(marco));
  const png = await new Promise(ok => lienzo.toBlob(ok, 'image/png'));
  if (!png) throw new Error('el lienzo no da imagen');
  return new File([png], 'fans-of-pop.png', { type: 'image/png' });
}
// ¿este móvil sabe mandar una imagen? (la app, con su plugin; el navegador, con canShare)
const ppFotoSeManda = () => appPuedeCompartir() || !!navigator.canShare;
// se llama al pintar el botón COMPARTIR: deja la foto lista en T.foto (nada si no toca o el móvil no comparte ficheros)
function ppFotoPrepara(T) {
  if (T.fotoPedida || !ppFotoSeManda() || !ppVicMarcoImg(T)) return;
  T.fotoPedida = true;
  ppFotoPinta(T).then(f => { T.foto = f; }, e => console.warn('foto de victoria: no sale, se comparte el texto', e));
}
// comparte la foto con el texto; devuelve false si no hay foto que mandar. `siFalla`: qué hacer si el móvil la rechaza
function ppFotoComparte(T, texto, siFalla) {
  if (!T.foto) return false;
  if (appPuedeCompartir()) {
    appCompartir(texto, '', T.foto, T.foto.name).then(abierto => { if (!abierto) siFalla(); });
    return true;
  }
  if (!navigator.canShare || !navigator.canShare({ files: [T.foto] })) return false;
  navigator.share({ files: [T.foto], title: 'Fans of Pop', text: texto }).catch(e => {
    if (e && e.name === 'AbortError') return;   // la persona ha cerrado el menú de compartir
    console.warn('foto de victoria: el móvil no la deja compartir', e);
    siFalla();
  });
  return true;
}

;
// Fans of Pop · PANTALLA DE VICTORIA, los botones y la fiesta (Pepins, 19-11-2026: «más opciones, lo de compartir y tal, más
// destellos, que sea una fiesta»). La tienda, doblar las monedas viendo un anuncio,
// compartir el resultado e ir al mapa; y el confeti, los destellos y las burbujitas, que salen según las estrellas
// (PP_VICTORIA.fiesta, js/comun/victoria/victoria.js). La ventana, en js/comun/victoria/pantalla-victoria.js.
'use strict';
const PP_VIC_WEB = 'https://fansof.games/games/pop/';
const PP_VIC_CONFETI = ['#ffd64a', '#ff6eb5', '#6ad1ff', '#7be08a', '#ffa64d', '#fff3a8'];
// lo que pone «Doblar» (tarea #187): x2, la palabra y lo que ganas de más con su moneda, más la luz que lo cruza (css/victoria.css)
const ppVictoriaDobleHtml = m => `<i class="pp-vic-doble-halo" aria-hidden="true"></i><i class="pp-vic-doble-luz" aria-hidden="true"></i><span class="pp-vic-x2">x2</span>`
  + `<span class="pp-vic-doble-txt">${tr('Doble con vídeo')}</span><span class="pp-vic-doble-mas">+${ppMonedasHtml(m, 26)}</span>`;
// lo que dobla el anuncio: las monedas del nivel y, si toca, las del cofre de estrellas (tarea 368, Pepins 12-12-2026)
const ppVictoriaDoblable = T => (T.premio ? (T.premio.monedas || 0) + (T.premio.cofre || 0) : 0);
// doblar las monedas del nivel viendo un anuncio (una vez por nivel ganado); grande y a lo ancho del panel
function ppVictoriaDoble(t, T) {
  const hueco = t.querySelector('.pp-vic-doble-hueco'), m = ppVictoriaDoblable(T);
  if (!hueco || !m || !ppHayAnuncios()) return;
  if (T.doblado) { hueco.innerHTML = `<span class="pp-vic-doblado">${tr('¡Doblado!')}</span>`; return; }
  // se apaga al primer toque: un doble toque no abre dos anuncios (tarea #180); si no se ve entero, vuelve a encenderse
  const b = ppBoton('', 'pp-btn2 pp-pago pp-vic-doble', () => {   // dorado: es un premio de más (tarea #143)
    if (b.disabled) return;
    b.disabled = true;
    ppVerAnuncio('pop-doblar', () => ppVictoriaDobla(t, T), () => { b.disabled = false; });
  });
  b.innerHTML = ppVictoriaDobleHtml(m);
  hueco.appendChild(b);
}
function ppVictoriaDobla(t, T) {
  if (T.doblado) return;
  const m = ppVictoriaDoblable(T), n = T.premio.monedas || 0, cofre = T.premio.cofre || 0;
  T.doblado = true; SAVE.monedas += m; ppGuarda(); play('ppPremio');
  ppVicCuenta(t.querySelector('.pp-vic-cuenta'), n, n * 2, 0.6, 0);
  const lineaCofre = t.querySelector('.pp-cofre .pp-sub');   // el cofre, también doblado
  if (cofre && lineaCofre) lineaCofre.innerHTML = `<b>${tr('¡Cofre!')}</b> +${ppMonedasHtml(cofre * 2)}${T.premio.perlas ? ' +' + ppPerlasHtml(T.premio.perlas) : ''}`;
  ppVicVuela(t, SAVE.monedas - m, m, 300);   // las del anuncio también vuelan a la barra (js/comun/victoria/victoria-panel.js)
  ppVictoriaDoble(t, T);   // el botón deja sitio a «¡Doblado!»
  ppVictoriaFiesta(t, 2);   // al doblar, otra tanda de confeti
}
// el texto para compartir: el nivel, las estrellas y cómo lo hiciste
function ppVictoriaTextoCompartir(T) {
  const r = ppVictoriaResumen(T), est = PP_VICTORIA.estrellasTexto(T.estrellas), t = PP_VICTORIA.reloj(r.seg), nivel = T.titulo || 'Fans of Pop';
  if (r.duelo) return tr('{nivel} de Fans of Pop: {est} con {e} errores en {t}. ¿Me superas?', { nivel, est, e: r.errores, t });
  return tr('{nivel} de Fans of Pop: {est} en {n} toques ({t}). ¿Me superas?', { nivel, est, n: r.toques, t });
}
// compartir la foto del mundo (js/comun/victoria/foto-juego.js) y, si no hay, solo el texto. Si el móvil rechaza la foto se copia: el toque ya
// está gastado y el navegador no dejaría abrir otra vez el menú de compartir
function ppVictoriaCompartir(T, b) {
  const texto = ppVictoriaTextoCompartir(T);
  play('select');
  if (ppFotoComparte(T, texto + ' ' + PP_VIC_WEB, () => ppVictoriaCopia(texto, b))) return;
  ppCompartirTexto(texto, b);
}
// compartir un texto (sin foto) con el enlace del juego; si no se puede, se copia
function ppCompartirTexto(texto, b) {
  if (appPuedeCompartir()) {   // en la app, sin foto: el texto, con el menú de Android
    appCompartir(texto, PP_VIC_WEB).then(abierto => { if (!abierto) ppVictoriaCopia(texto, b); });
    return;
  }
  if (!navigator.share) { ppVictoriaCopia(texto, b); return; }
  navigator.share({ title: 'Fans of Pop', text: texto, url: PP_VIC_WEB }).catch(e => {
    if (!e || e.name !== 'AbortError') ppVictoriaCopia(texto, b);   // AbortError: la persona ha cerrado el menú
  });
}
// se copia y se avisa en el mismo botón
function ppVictoriaCopia(texto, b) {
  const avisa = msg => { const antes = b.innerHTML; b.textContent = msg; setTimeout(() => { if (b.isConnected) b.innerHTML = antes; }, 1800); };
  if (navigator.clipboard) navigator.clipboard.writeText(texto + ' ' + PP_VIC_WEB).then(() => avisa(tr('¡Copiado!')), () => avisa(PP_VIC_WEB));
  else avisa(PP_VIC_WEB);
}
// el pie, debajo de ¡SIGUIENTE! y separado de él (tarea #143, Pepins 20-11-2026): una fila con COMPARTIR (secundario, con su
// dibujito) y TIENDA (pago, dorado; abre las bandejas, lo que se compra con monedas). ¡SIGUIENTE! queda solo y es el que manda
const PP_VIC_ICONO_COMPARTIR = '<svg class="pp-vic-comp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">'
  + '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
function ppVictoriaPie(t, T, opc) {
  const fila = document.createElement('div'); fila.className = 'pp-vic-pie';
  const comp = ppBoton('', 'pp-btn2 pp-sec pp-vic-compartir', () => ppVictoriaCompartir(T, comp));
  comp.innerHTML = PP_VIC_ICONO_COMPARTIR + `<span>${tr('COMPARTIR')}</span>`;
  ppFotoPrepara(T);
  fila.append(comp, ppBoton(tr('TIENDA'), 'pp-btn2 pp-pago', () => ppTienda(opc.vuelta || null, 'bandejas')));
  t.appendChild(fila);
}
// «A por 3 estrellas»: un botoncito junto a la frase, dentro del panel, si te ha faltado alguna
function ppVictoriaOtraVez(t, T, opc) {
  const frase = t.querySelector('.pp-vic-panel .pp-vic-frase');
  if (!opc.otraVez || !frase || T.estrellas >= 3) return;
  frase.insertAdjacentElement('afterend', ppBoton(tr('A por 3 estrellas') + ' ›', 'pp-vic-otra', ppOtraVez));
}
function ppVictoriaBotones(t, T, opc) {
  if (ppVictoriaEsCorta(T)) return;   // la corta, solo con SIGUIENTE (tarea 684)
  ppVictoriaDoble(t, T);
  ppVictoriaOtraVez(t, T, opc);
  if (typeof ppCasitaVictoria === 'function') ppCasitaVictoria(t);   // mueble nuevo de un mundo (js/comun/casita/casita-mundos-vista.js, tarea 987)
  if (typeof ppVideoBoton === 'function') ppVideoBoton(t, T);   // el vídeo de la mejor jugada (js/comun/victoria/video-vista.js, tarea 962)
  ppVictoriaPie(t, T, opc);
}
/* ---------- la fiesta ---------- */
const ppVicAzar = (a, b) => a + Math.random() * (b - a);   // solo para el adorno: dónde cae cada trocito
// los destellos que parpadean alrededor de las estrellas
function ppVictoriaBrillos(t, n) {
  const caja = t.querySelector('.pp-vic-brillos'); if (!caja) return;
  for (let k = 0; k < n; k++) {
    const s = document.createElement('i');
    s.style.cssText = `left:${ppVicAzar(4, 92)}%;top:${ppVicAzar(0, 70)}%;--tam:${ppVicAzar(12, 26)}px;animation-delay:${ppVicAzar(0.9, 2.6)}s,${ppVicAzar(0.9, 2.6)}s`;
    caja.appendChild(s);
  }
}
// burbujitas que suben (0 o 1 estrella); se quitan solas. El confeti va en un lienzo: js/comun/victoria/confeti-lienzo.js
function ppVictoriaLluvia(n, clase, colores, retraso = 0) {
  if (!n) return;
  const capa = document.createElement('div'); capa.className = 'pp-vic-fiesta';
  for (let k = 0; k < n; k++) {
    const p = document.createElement('i'); p.className = clase;
    p.style.cssText = `left:${ppVicAzar(0, 100)}%;background:${colores[k % colores.length]};--giro:${ppVicAzar(-540, 540)}deg;--dx:${ppVicAzar(-60, 60)}px;`
      + `animation-delay:${retraso + ppVicAzar(0.8, 1.8)}s;animation-duration:${ppVicAzar(2.2, 3.6)}s;--tam:${ppVicAzar(8, 16)}px`;
    capa.appendChild(p);
  }
  $pp('#pp-modal').appendChild(capa);
  setTimeout(() => capa.remove(), 6500 + retraso * 1000);
}
function ppVictoriaFiesta(t, estrellas) {
  PP_CONFETI_LIENZO.para();
  $pp('#pp-modal').querySelectorAll('.pp-vic-fiesta').forEach(c => c.remove());
  if (estrellas >= 3) setTimeout(() => ppVibra([20, 40, 20, 40, 60]), 950);   // el móvil vibra al caer la tercera (y la ventana tiembla, CSS)
  const f = PP_VICTORIA.fiesta(estrellas);
  ppVictoriaBrillos(t, f.brillos);
  for (let k = 0; k < (f.oleadas || 0); k++) PP_CONFETI_LIENZO.lanza(f.confeti, PP_VIC_CONFETI, k * 1.3);   // una tanda tras otra
  ppVictoriaLluvia(f.burbujas, 'pp-vic-burbuja', ['rgba(255,255,255,0.55)']);
}

;
// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), las reglas: qué jugada del nivel merece vídeo y cuándo pasa cada cosa al
// repetirla. Una jugada es un toque tuyo y los saltos de amigos que le siguen. Dominio puro: sin reloj, DOM ni partida guardada.
'use strict';
const PP_VIDEO_REGLAS = (() => {
  // burbujas reventadas o resquebrajadas a partir de las cuales hay vídeo; y los tiempos del clip (ms)
  const MINIMO = 5, ANTES = 1500, DESPUES = 2500;
  // la jugada que empieza con tu toque en la burbuja `i`; `tablero`: copia de cómo estaba justo antes
  const empieza = (tablero, i, golpes, ms) => ({ tablero, inicio: ms, puntos: golpes, eventos: [{ ms: 0, i, salto: null }] });
  // un amigo cae en la burbuja `i`: `salto` = { id, hueco, dur } (dur: segundos de vuelo)
  function salto(jugada, i, golpes, ms, datos) {
    jugada.puntos += golpes;
    jugada.eventos.push({ ms: ms - jugada.inicio, i, salto: datos });
    return jugada;
  }
  // ¿el tablero (`arriba`: sus burbujas) sigue como lo dejó la jugada? Si no, lo ha cambiado algo que no se repite (martillo, bomba, místico…)
  const sigue = (jugada, arriba) => !!jugada && jugada.arriba === String(arriba);
  const mejor = (actual, nueva) => (nueva && nueva.puntos >= MINIMO && (!actual || nueva.puntos > actual.puntos) ? nueva : actual);
  // cuándo pasa cada cosa dentro del clip: el vuelo de un amigo sale `dur` antes de caer (nunca antes del primer toque)
  function guion(jugada) {
    const pasos = [];
    for (const e of jugada.eventos) {
      const cae = ANTES + e.ms;
      if (e.salto) pasos.push({ ms: Math.max(ANTES, cae - e.salto.dur * 1000), tipo: 'vuelo', evento: e });
      pasos.push({ ms: cae, tipo: 'toque', evento: e });
    }
    pasos.sort((a, b) => a.ms - b.ms);
    return { pasos, dura: pasos[pasos.length - 1].ms + DESPUES };
  }
  // de los formatos que se comparten mejor a los que peor; `admite` es MediaRecorder.isTypeSupported
  const FORMATOS = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const formato = admite => FORMATOS.find(f => admite(f)) || '';
  const nombre = tipo => 'fans-of-pop.' + (tipo.startsWith('video/mp4') ? 'mp4' : 'webm');
  return { MINIMO, ANTES, DESPUES, empieza, salto, sigue, mejor, guion, formato, nombre };
})();
if (typeof module !== 'undefined') module.exports = PP_VIDEO_REGLAS;

;
// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), la parte del juego: apunta cada jugada mientras se juega (solo datos, no se
// graba nada) y luego la repite en el mismo lienzo para grabarla (js/comun/victoria/video-graba.js). La repetición usa ppToca y los efectos,
// nunca ppToque ni ppTrasToque: no toca la partida guardada, los retos ni los corazones. De momento solo en la alfa y en localhost.
'use strict';
const PP_VIDEO = (() => {
  const R = PP_VIDEO_REGLAS;
  let enRepeticion = null;   // { jugada, desde } mientras se repite
  const activo = () => ppEsPruebas() && !appPuedeCompartir();   // en la app falta que su plugin sepa mandar vídeo
  const copia = T => ({ ...T, mec: ppMecCopia(T.mec), jugada: null, mejorJugada: null, up: T.up.slice(), esp: PP_CAMALEON.copia(T.esp), slimes: { ...T.slimes }, sol: new Set(T.sol), miel: new Set(T.miel), trampas: new Set(T.trampas) });
  const golpes = r => r.pops.length + r.grietas.length;
  // el tablero justo antes de un toque tuyo (null si no hay vídeo)
  const antes = T => (activo() ? copia(T) : null);
  function toque(T, foto, i, r) {
    if (!foto) return;
    T.jugada = R.empieza(foto, i, golpes(r), performance.now());
    T.jugada.arriba = String(T.up);
    T.mejorJugada = R.mejor(T.mejorJugada, T.jugada);
  }
  // antes de que caiga un amigo: si entretanto otra cosa ha cambiado el tablero, la jugada se cierra como estaba
  function mira(T) { if (!R.sigue(T.jugada, T.up)) T.jugada = null; }
  function salto(T, i, r, datos) {
    if (!T.jugada) return;
    R.salto(T.jugada, i, golpes(r), performance.now(), datos);
    T.jugada.arriba = String(T.up);
    T.mejorJugada = R.mejor(T.mejorJugada, T.jugada);
  }
  function limpiaFx() {
    Object.assign(PP_FX, { celdas: {}, pulsada: -1, parts: [], temblor: 0, dano: 0, saltos: [], textos: [], vuelos: [], bola: null, brilla: {}, combo: null, comboCola: [], ondas: [], pista: 0, bote: Infinity });
  }
  function paso(T, p) {
    const e = p.evento, s = e.salto;
    if (s && s.celdas) {   // una Bola de nieve: cae sobre sus casillas (js/comun/evento/bola-nieve.js)
      if (p.tipo === 'vuelo') { PP_BOLA_NIEVE.lanza(s.id, s.hueco, s.celdas, T.n); return; }
      ppFxToque(T, e.i, PP_BOLA_NIEVE.golpea(T, s.celdas)); PP_ATAQUE_FX.golpe(T, e.i, s.id); return;
    }
    if (p.tipo === 'vuelo') { PP_FX.brilla[s.id] = 1; PP_ATAQUE_FX.suena(s.id); ppFxVuelo(s.id, s.hueco, e.i, T.n, s.dur); return; }
    const r = ppToca(T, e.i, !!s); if (!r) return;
    ppFxToque(T, e.i, r);
    if (s) PP_ATAQUE_FX.golpe(T, e.i, s.id);
    if (golpes(r) >= 3 && T.combo >= 2) ppFxCombo(T.combo, e.i);
  }
  // repite la jugada en el lienzo; resuelve al acabar. `cancela` (una promesa) la corta antes. Deja la pantalla como estaba
  async function repite(T, jugada, cancela) {
    const partida = PP_P, original = partida.T, escena = copia(jugada.tablero), guion = R.guion(jugada), relojes = [];
    partida.T = escena; escena.pista = null; escena.mano = false; escena.repite = true; PP_ZOOM.empieza(escena); limpiaFx();
    enRepeticion = { jugada, escena, desde: performance.now() };
    try {
      await Promise.race([cancela, new Promise(ok => {
        guion.pasos.forEach(p => relojes.push(setTimeout(() => paso(escena, p), p.ms)));
        relojes.push(setTimeout(ok, guion.dura));
      })]);
    } finally {
      relojes.forEach(clearTimeout); enRepeticion = null; limpiaFx();
      if (partida.T === escena) partida.T = original;   // si mientras se ha abierto otro nivel, se queda el nuevo
    }
  }
  // lo que se pinta encima del tablero mientras se repite: el título, el dedo antes del toque y de dónde es el vídeo
  function pinta(c) {
    if (!enRepeticion) return;
    const { jugada, escena, desde } = enRepeticion, ms = performance.now() - desde;
    // tarjetas lisas: la de arriba tapa el marcador, que en un vídeo no pinta nada
    const tarjeta = (y, alto, lineas) => {
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(14, y, 512, alto, 36); c.fill();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      lineas.forEach(([texto, dy, tam, color]) => { c.fillStyle = color; c.font = `700 ${tam}px ${PP_FUENTE}`; c.fillText(texto, 270, y + dy, 490); });
    };
    tarjeta(10, 192, [[tr('¡{n} burbujas!', { n: jugada.puntos }), 72, 64, '#e0357f'], [tr('de una sola jugada'), 138, 32, '#7a2f52']]);
    tarjeta(PP_V.H - 76, 62, [['Fans of Pop · fansof.games', 32, 26, '#c2560a']]);
    if (ms >= R.ANTES) return;
    const [x, y] = ppCentro(ppGeom(escena.n), jugada.eventos[0].i), k = 1 - ms / R.ANTES;
    c.lineWidth = 7; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, 24 + 46 * k, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(255, 79, 154, 0.55)'; c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2); c.fill();
  }
  return { activo, antes, toque, mira, salto, repite, pinta, hay: T => activo() && !!T.mejorJugada };
})();

;
// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), la grabación: el lienzo y el sonido del juego a un fichero con MediaRecorder.
'use strict';
const PP_VIDEO_GRABA = (() => {
  const ANCHO = 720;   // de sobra para TikTok y ligero de grabar
  const tipo = () => (window.MediaRecorder && PP_CV.captureStream ? PP_VIDEO_REGLAS.formato(f => MediaRecorder.isTypeSupported(f)) : '');
  // el lienzo, más pequeño mientras se graba; ppAjusta lo devuelve a su tamaño
  function encoge() {
    const w = parseFloat(PP_ESCENARIO.style.width), h = parseFloat(PP_ESCENARIO.style.height);
    PP_V.dpr = Math.min(PP_V.dpr, ANCHO / w);
    PP_CV.width = Math.round(w * PP_V.dpr / 2) * 2; PP_CV.height = Math.round(h * PP_V.dpr / 2) * 2;
  }
  // la pista de sonido del juego (null si no hay audio: el vídeo sale mudo)
  function sonido() {
    audioInit();
    if (!AC || !master || !AC.createMediaStreamDestination) return null;
    const destino = AC.createMediaStreamDestination(); master.connect(destino);
    return destino;
  }
  // graba lo que pase mientras dura `escena()` y devuelve el fichero
  async function graba(escena) {
    const formato = tipo(); if (!formato) throw new Error('este móvil no graba vídeo del juego');
    let video = null, destino = null;
    try {
      PP_APAISADO.fijaVertical(true);   // el vídeo es siempre vertical, también en PC (tarea 939)
      encoge();
      video = PP_CV.captureStream(30); destino = sonido();
      if (destino) destino.stream.getAudioTracks().forEach(p => video.addTrack(p));
      const grabadora = new MediaRecorder(video, { mimeType: formato, videoBitsPerSecond: 5e6 }), trozos = [];
      grabadora.ondataavailable = e => { if (e.data.size) trozos.push(e.data); };
      const fin = new Promise((ok, mal) => { grabadora.onstop = ok; grabadora.onerror = e => mal(e.error || new Error('falla la grabación')); });
      grabadora.start(500);
      try { await escena(); } finally { if (grabadora.state !== 'inactive') grabadora.stop(); }
      await fin;
      if (!trozos.length) throw new Error('la grabación ha salido vacía');
      const limpio = formato.split(';')[0];
      return new File(trozos, PP_VIDEO_REGLAS.nombre(limpio), { type: limpio });
    } finally {
      if (destino) master.disconnect(destino);
      if (video) video.getVideoTracks().forEach(p => p.stop());
      PP_APAISADO.fijaVertical(false);
      ppAjusta();
    }
  }
  return { puede: () => !!tipo(), graba };
})();
