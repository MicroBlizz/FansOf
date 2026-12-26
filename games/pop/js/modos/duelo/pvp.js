// Fans of Pop · DUELOS CONTRA GENTE (31-10-2026, Daniel: «un modo contra la gente, tus amigos, y al azar»). El mismo duelo de
// js/modos/duelo/duelo.js (pop-it por turnos, pierde quien revienta la última), pero contra otra persona, sobre las SALAS de core
// (core/js/sistema/salas.js, servidor/89-salas.sql):
// · RETAR A UN AMIGO: abres una sala y compartes su código de 4 letras o el enlace (?sala=CODIGO); tu amigo entra con él.
// · RIVAL AL AZAR: pop_buscar_rival (servidor/104) te mete en la sala de alguien que espera o abre una tuya. Si en
//   PP_PVP_ESPERA segundos no aparece nadie, juegas contra el CEO y el juego lo dice claro (nunca se hace pasar por una persona).
// El anfitrión reparte el tablero (las filas) y quién empieza; cada jugada viaja por el canal en directo de la sala. Si tu rival se
// va a mitad, ganas. Solo cuentas vinculadas (como las salas de los demás juegos).
// Tarea 694 (ADR 400): las jugadas van con entrega segura (core/js/sistema/salas-entrega.js: se reenvían hasta que el otro dice «visto») y las
// reglas de tiempo y ausencia son de js/modos/duelo/pvp-reglas.js con las cifras de PP_CFG.dueloGente (js/modos/duelo/ajustes-duelos.js): cada turno
// tiene un tope, el rival se da por ido tras un rato sin ninguna señal (latido por el canal) y quien vuelve a la app tras estar fuera demasiado pierde
// él y se lo dice al otro, para que nunca ganen los dos. Quien gana por tiempo o ausencia también se lo dice al otro («perdiste»).
// Cada móvil apunta en sus datos de la sala qué versión del duelo juega (PP_PVP_VERSION): contra uno de antes (sin ese dato, p. ej. la release
// mientras la alfa ya lleva esto) se juega como antes: jugadas sueltas, sin reloj y «se ha ido» con los 20 s de la sala.
'use strict';
const PP_PVP = { red: null, sala: null, buscando: null, espera: null, fueraDesde: null };
const PP_PVP_VERSION = 2;
const PP_PVP_DATOS = () => ({ pvp: PP_PVP_VERSION });   // lo que cada uno pone en sus datos de la sala
const PP_PVP_ESPERA = 25;   // segundos buscando rival antes de jugar contra el CEO
// el perfil del rival para el VS (js/comun/amigos/pvp-perfil.js, tarea #41): lo pide al servidor con la cuenta
const PP_PVP_PERFIL_SRV = PP_PVP_PERFIL.crea({ rpc: (nombre, cuerpo) => CUENTA.rpc(nombre, cuerpo), cat: PP_MI.cat });
// el VS lleva el panel de perfil de cada uno: el tuyo se espera antes de entrar (su fondo) y el del rival, cuando llega su perfil (ppPvpCortinilla)
const ppPvpFondosPide = () => PP_CARGA.deFondos([PP_PERFIL.fondoDe(PP_MI.perfil(), PP_MI.cat)]);
/* ---------- el menú de duelos ---------- */
function ppVentanaDuelos() {
  if (PP_CARGA.espera(ppPvpFondosPide(), ppVentanaDuelos)) return;
  ppPvpMandaPendientes();   // los resultados de duelos que no llegaron al servidor (tarea 697)
  const t = ppAbre(`<h2>${tr('Duelos')}</h2><p class="pp-sub">${tr('Por turnos, pop en una fila. ¡Pierde quien haga la última!')}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('CONTRA EL CEO'), 'pp-btn', () => ppDueloCeoCuando(() => { ppCierra(); ppNuevoDuelo(); })));
  col.appendChild(ppBoton(tr('RIVAL AL AZAR'), 'pp-btn2 pp-rosa', ppPvpBuscar));
  col.appendChild(ppBoton(tr('RETAR A UN AMIGO'), 'pp-btn2 pp-social', ppPvpCrear));
  col.appendChild(ppBoton(tr('TENGO UN CÓDIGO'), 'pp-btn2 pp-azul', ppPvpPideCodigo));
  if (typeof ppVentanaPareja === 'function' && ppEsPruebas()) col.appendChild(ppBoton(tr('EN PAREJA'), 'pp-btn2 pp-social', ppVentanaPareja));
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><small>${tr('Victorias contra gente: {g} · Derrotas: {p}', { g: (SAVE.pvp || {}).gan || 0, p: (SAVE.pvp || {}).per || 0 })}</small></p>`);
  ppBotonVolver(t, ppCierra, { tema: 'duelos' });
}
const ppPvpPuede = () => { if (typeof SALAS !== 'undefined' && SALAS.puede()) return true; ppPvpAviso(tr(typeof SALAS !== 'undefined' ? SALAS.errorTexto('cuenta_no_vinculada') : 'Necesitas conexión para jugar con amigos.')); return false; };
function ppPvpAviso(txt) { const t = ppAbre(`<h2>${tr('Duelos')}</h2><p class="pp-sub">${txt}</p>`); ppBotonVolver(t, ppVentanaDuelos, { tema: 'duelos' }); }
const ppPvpError = e => ppPvpAviso(tr(SALAS.errorTexto(e)));
/* ---------- buscar rival al azar ---------- */
function ppPvpBuscar() {
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const t = ppAbre(`<h2>${tr('Buscando rival…')}</h2><div class="pp-cofre pp-gira">${ppIcono('i-pista', 90, '#bfe9ff')}</div><p class="pp-sub" id="pp-pvp-cuenta"></p>`);
  t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', () => { ppPvpLimpia(); ppVentanaDuelos(); }));
  const red = PP_PVP.red = SALAS.red('pop'), t0 = Date.now();
  PP_PVP.espera = setInterval(() => {
    const el = $pp('#pp-pvp-cuenta'), quedan = Math.max(0, PP_PVP_ESPERA - Math.floor((Date.now() - t0) / 1000));
    if (el) el.textContent = tr('Si nadie aparece en {n} s, te reta el CEO.', { n: quedan });
    if (quedan <= 0) { ppPvpLimpia(); ppDueloCeoCuando(() => { ppCierra(); ppNuevoDuelo(); ppFlota(tr('No hay nadie, ¡te reta el CEO!'), 270, 240, '#ff8a2a'); }); }
  }, 500);
  CUENTA.rpc('pop_buscar_rival', { p_datos: PP_PVP_DATOS() })
    .then(s => { if (PP_PVP.red !== red) return; red.seguir(ppPvpSala); return red.unirse(s.codigo, PP_PVP_DATOS()); })
    .catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
/* ---------- retar a un amigo ---------- */
// abre una sala nueva de 2 y, cuando está creada, llama a alCrear(s); lo usa también el reto desde Amigos (js/modos/duelo/amigos-reto.js)
function ppPvpAbreSala(alCrear) {
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const red = PP_PVP.red = SALAS.red('pop');
  red.seguir(ppPvpSala);
  red.crear(2, PP_PVP_DATOS()).then(s => { if (PP_PVP.red === red) alCrear(s); })
    .catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
// pasa el código o el enlace de la sala por donde el móvil deje (compartir o portapapeles)
function ppPvpComparte(s) {
  const enlace = SALAS.enlace(s.codigo), txt = tr('¡Te reto a un duelo de burbujas en Fans of Pop! Código: {c}', { c: s.codigo });
  if (navigator.share) navigator.share({ title: 'Fans of Pop', text: txt, url: enlace }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(txt + ' ' + enlace).then(() => ppFlota(tr('¡Enlace copiado!'), 270, 300, '#4fc964'));
}
function ppPvpCrear() {
  ppPvpAbreSala(s => {
    const t = ppAbre(`<h2>${tr('Reta a un amigo')}</h2><p class="pp-sub">${tr('Pásale este código o el enlace:')}</p><p class="pp-codigo">${s.codigo}</p>
      <p class="pp-sub" id="pp-pvp-estado">${tr('Esperando a tu amigo…')}</p>`);
    t.appendChild(ppBoton(tr('COMPARTIR ENLACE'), 'pp-btn', () => ppPvpComparte(s)));
    t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', () => { ppPvpLimpia(); ppVentanaDuelos(); }));
  });
}
function ppPvpPideCodigo() {
  const t = ppAbre(`<h2>${tr('Tengo un código')}</h2><p class="pp-sub">${tr('Escribe las 4 letras que te ha pasado tu amigo:')}</p>
    <input id="pp-pvp-codigo" class="pp-entrada" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false">`);
  t.appendChild(ppBoton(tr('ENTRAR'), 'pp-btn', () => { const c = ($pp('#pp-pvp-codigo').value || '').trim().toUpperCase(); if (/^[A-Z]{4}$/.test(c)) ppPvpEntraCodigo(c); }));
  ppBotonVolver(t, ppVentanaDuelos, { tema: 'duelos' });
  setTimeout(() => { const i = $pp('#pp-pvp-codigo'); if (i) i.focus(); }, 50);
}
function ppPvpEntraCodigo(codigo) {
  if (PP_CARGA.espera(ppPvpFondosPide(), () => ppPvpEntraCodigo(codigo))) return;
  if (SALAS.codigoUrl()) SALAS.quitaCodigoUrl();
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const red = PP_PVP.red = SALAS.red('pop');
  red.seguir(ppPvpSala);
  const t = ppAbre(`<h2>${tr('Entrando…')}</h2><p class="pp-codigo">${codigo}</p>`);
  t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', () => { ppPvpLimpia(); ppVentanaDuelos(); }));   // si el servidor no contesta, se puede salir (tarea 973)
  // si al entrar ya habías cancelado, se sale de la sala para no dejar al amigo esperando a nadie
  red.unirse(codigo, PP_PVP_DATOS()).then(() => { if (PP_PVP.red !== red) red.salir(); }).catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
/* ---------- la sala: empezar, jugadas y abandonos ---------- */
// cada vez que cambia la sala
function ppPvpSala(s) {
  if (!s) return;   // la sala ya no existe (se cerró mientras estabas fuera): el duelo lo acaban el latido o el aviso del rival
  PP_PVP.sala = s;
  const vivos = s.jugadores.filter(j => j.vivo), rival = s.jugadores.find(j => !j.yo);
  if (s.estado === 'espera' && s.anfitrion && vivos.length >= 2) {
    // el anfitrión reparte: 6 filas de largos al azar y quién empieza
    const filas = Array.from({ length: 6 }, () => 1 + Math.floor(Math.random() * 6)), ordenes = s.jugadores.map(j => j.orden);
    PP_PVP.red.poner({ filas, empieza: ordenes[Math.floor(Math.random() * ordenes.length)] }, true).catch(() => {});
  }
  if (s.estado === 'jugando' && s.datos && s.datos.filas && !(PP_DUELO && PP_DUELO.pvp)) ppPvpEmpieza(s);
  // tu rival ha salido de la sala a propósito (ya no está en ella): ganas. Si solo calla (sin red, otra app), lo decide el latido (ppPvpMira);
  // contra un móvil de antes, como antes: más de 20 s sin dar señales a la sala
  const D = PP_DUELO;
  if (D && D.pvp && !D.fin && s.estado === 'jugando' && (!rival || (!D.pvp.nuevo && !rival.vivo))) ppPvpGana(tr('Tu rival se ha ido'));
}
function ppPvpEmpieza(s) {
  clearInterval(PP_PVP.espera);
  ppCierra();
  const yo = s.jugadores.find(j => j.yo), rival = s.jugadores.find(j => !j.yo);
  const n = 6, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  s.datos.filas.forEach((largo, y) => { const x0 = Math.floor((n - largo) / 2); for (let x = x0; x < x0 + largo; x++) { mask[y * n + x] = 1; need[y * n + x] = 1; } });
  const T = ppNuevoTablero({ g: 0, lado: n, mask, need, opt: [], limite: 99, amigos: 0, jefe: true }, { equipo: [] });
  const ahora = Date.now();
  PP_DUELO = { T, turno: s.datos.empieza === yo.orden ? 'yo' : 'rival', fila: null, esta: [], fin: null,
    pvp: { nombre: (rival && rival.nombre) || tr('Tu rival'), canal: null, perfil: null, espera: [], desdeTurno: ahora, ultimaSenal: ahora, mirado: ahora, pausado: 0, tic: null,
      nuevo: !!(rival && rival.datos && rival.datos.pvp >= PP_PVP_VERSION) } };
  PP_DUELO.pvp.canal = SALAS_ENTREGA.canal(PP_PVP.red, m => ppPvpMensaje(m));   // los mensajes sueltos de un móvil de antes pasan tal cual
  if (PP_DUELO.pvp.nuevo) {
    PP_DUELO.pvp.tic = setInterval(ppPvpMira, PP_CFG.dueloGente.latido);
    PP_DUELO.pvp.ticLola = setInterval(ppPvpLolaMira, PP_CFG.dueloGente.lolaCada);   // el globo de Lola dura 3 a 8 s: el latido (5 s) no lo vería entero
    document.addEventListener('visibilitychange', ppPvpVisible); }
  ppPvpEmpiezaServidor(s);   // la pareja de este duelo, para el ranking (tarea 697)
  if (typeof ppAmigosConocido === 'function') ppAmigosConocido(s);   // sugeridos de la pestaña Amigos (js/modos/duelo/amigos-reto.js)
  ppIrA('duelo'); ppFxEntraSala(T); ppDueloBoton(); ppAdnEmpieza();
  play('ppRescate');
  ppPvpCortinilla(s, rival);
}
// con el perfil abierto (tarea #41), el duelo contra gente abre con la cortinilla: tu panel contra el de tu rival. Sale enseguida con lo de
// serie y, cuando el servidor contesta, se cambia por lo que lleva puesto de verdad
function ppPvpCortinilla(s, rival) {
  const D = PP_DUELO, panel = { perfil: PP_PERFIL.inicial(PP_MI.cat), cat: PP_MI.cat, nombre: D.pvp.nombre };
  D.pvp.perfil = panel.perfil;
  ppCortEmpieza({ nim: { rival: 'ceo' } }, ppPvpArranca, panel);
  if (rival) PP_PVP_PERFIL_SRV.rival(s.sala, rival.orden).then(p => {
    if (PP_DUELO !== D) return;
    D.pvp.perfil = p;
    // su panel cambia cuando su fondo está, sin aviso ni fallo (pideCallado): en pleno duelo no se tapa la partida ni se recarga la página; si no
    // llega, se queda el de por defecto. Llegue cuando llegue, vale mientras sigas en este duelo, aunque ya haya cambiado la pantalla
    PP_CARGA.pideCallado(PP_CARGA.deFondos([PP_PERFIL.fondoDe(p, PP_MI.cat)]), () => { if (PP_DUELO === D) panel.perfil = p; });
  });
}
// empieza de verdad (tras la cortinilla, si la hay): los tutoriales, quién empieza y las jugadas del rival que llegaron mientras tanto
function ppPvpArranca() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  ppTutorial('duelo'); ppTutorial('trucoNim');
  ppFlota(D.turno === 'yo' ? tr('¡Empiezas tú!') : tr('Empieza {n}', { n: D.pvp.nombre }), 270, 240, '#ffd64a');
  D.pvp.desdeTurno = Date.now();   // el reloj del primer turno empieza al acabar la cortinilla
  D.pvp.espera.splice(0).forEach(ppPvpMensaje);
}
// tu jugada, al pulsar ¡LISTO! (o al reventar la última, que pierdes)
function ppPvpManda(celdas) {
  const D = PP_DUELO; if (!D || !D.pvp || !D.pvp.canal) return;
  const m = { t: 'jugada', celdas };
  if (D.pvp.nuevo) D.pvp.canal.enviarSeguro(m); else D.pvp.canal.enviar(m);   // un móvil de antes no entiende la entrega segura
  D.pvp.desdeTurno = Date.now();
}
// la jugada del rival: sus burbujas se revientan una a una
function ppPvpMensaje(m) {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin || !m) return;
  D.pvp.ultimaSenal = Date.now();   // cualquier cosa que llega (también el latido) dice que tu rival sigue ahí
  if (m.t === 'latido') return;
  if (m.t === 'pegatina') { ppAdnRecibe(m); return; }   // una pegatina que lanza tu rival (js/modos/duelo/duelo-adornos.js)
  if (ppCortActiva()) { D.pvp.espera.push(m); return; }   // mientras tú ves la cortinilla, lo del rival espera (ppPvpArranca)
  const fin = PP_PVP_REGLAS.leeFin(m);
  if (fin === 'perdiste') { ppPvpFin('pierde', tr('¡Se acabó tu tiempo!')); return; }   // tu rival te dio por perdido (tiempo o ausencia)
  if (fin) { ppPvpFin('gana', fin === 'tiempo' ? tr('A tu rival se le acabó el tiempo') : tr('Tu rival se ha ido')); return; }
  if (m.t === 'jugada' && D.turno === 'rival') ppPvpJugadaRival(D, m.celdas);
}
// la jugada del rival, si vale (pvp-reglas.js: celdas vivas de una sola fila): sus burbujas se revientan una a una y luego te toca
function ppPvpJugadaRival(D, celdasMsg) {
  const r = PP_PVP_REGLAS.jugada(D.T, celdasMsg); if (!r.ok) return;
  D.fila = r.fila;
  r.celdas.forEach((i, k) => setTimeout(() => {
    if (PP_DUELO !== D || D.fin) return;
    if (ppDueloRevienta(i, 'rival')) { ppDueloFin('gana'); return; }
    if (k === r.celdas.length - 1) setTimeout(() => { if (PP_DUELO === D && !D.fin) { D.turno = 'yo'; D.fila = null; D.pvp.desdeTurno = Date.now(); ppDueloBoton(); play('ppPista'); } }, 400);
  }, 300 * (k + 1)));
}
/* ---------- el reloj: latido, tope del turno, ausencia y salir de la app (tarea 694) ---------- */
const ppPvpEstadoReloj = D => ({ turno: D.turno === 'yo' ? 'yo' : 'rival', desdeTurno: D.pvp.desdeTurno, ultimaSenal: D.pvp.ultimaSenal });
// cada PP_CFG.dueloGente.latido ms: tu señal al rival y mirar los topes (no corre durante la cortinilla; mientras habla Lola, ppPvpLolaMira)
function ppPvpMira() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  D.pvp.canal.enviar({ t: 'latido' });
  const ahora = Date.now();
  if (ppCortActiva()) { D.pvp.desdeTurno = ahora; return; }
  const que = PP_PVP_REGLAS.reloj(ppPvpEstadoReloj(D), ahora, PP_CFG.dueloGente);
  if (que === 'pierdo_tiempo') ppPvpPierde('tiempo', tr('¡Se acabó tu tiempo!'));
  else if (que === 'rival_ido') ppPvpGana(tr('Tu rival se ha ido'));
  else if (que === 'rival_tiempo') ppPvpGana(tr('A tu rival se le acabó el tiempo'));
}
// cada PP_CFG.dueloGente.lolaCada ms: el globo de Lola que se va solo (el tutorial del primer duelo) no gasta tu turno (pvp-reglas.js pausaLola, con su tope)
function ppPvpLolaMira() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  const ahora = Date.now(), previo = D.pvp.mirado; D.pvp.mirado = ahora;
  if (!ppCortActiva()) ppPvpPausaLola(D, ahora, previo);
}
function ppPvpPausaLola(D, ahora, previo) {
  const f = PP_LOLA.actual, habla = !!f && PP_LOLA_SOLA.seVaSola(f);   // aparcado por la cortinilla, actual es null
  const p = PP_PVP_REGLAS.pausaLola({ turno: D.turno, desdeTurno: D.pvp.desdeTurno, pausado: D.pvp.pausado }, ahora, previo, habla, PP_CFG.dueloGente);
  D.pvp.desdeTurno = p.desdeTurno; D.pvp.pausado = p.pausado;
}
// segundos que le quedan a TU turno, para la cabecera (js/modos/duelo/duelo.js); null si no hay que enseñarlos (aún no, o no es tu turno)
function ppPvpQuedan(D) {
  if (!D || !D.pvp || !D.pvp.nuevo || D.fin || D.turno !== 'yo' || ppCortActiva()) return null;
  const s = PP_PVP_REGLAS.quedan(ppPvpEstadoReloj(D), Date.now(), PP_CFG.dueloGente);
  return s <= PP_CFG.dueloGente.aviso ? s : null;
}
// el final que decide este móvil o que llega del otro
function ppPvpFin(res, txt) { const D = PP_DUELO; if (!D || D.fin) return; ppCortCancela(); ppFlota(txt, 270, 240, res === 'gana' ? '#ff8a2a' : '#ff6ec7'); ppDueloFin(res); }
// ganas por tiempo o ausencia del rival: se lo dices («perdiste») por si sigue ahí, para que no gane él también
function ppPvpGana(txt) {
  const D = PP_DUELO; if (!D || D.fin) return;
  if (D.pvp.nuevo) D.pvp.canal.enviarSeguro(PP_PVP_REGLAS.mensajeFin('perdiste'));
  ppPvpFin('gana', txt);
}
// pierdes tú (tiempo o fuera demasiado): se lo dices al rival con entrega segura para que gane él, y no los dos
function ppPvpPierde(motivo, txt) {
  const D = PP_DUELO; if (!D || D.fin) return;
  D.pvp.canal.enviarSeguro(PP_PVP_REGLAS.mensajeFin(motivo));
  ppPvpFin('pierde', txt);
}
// al volver a la app: si has estado fuera demasiado rato, pierdes tú (tu rival ya te habrá dado por ido o lo hará con tu aviso).
// Solo escucha mientras dura un duelo contra un móvil nuevo (lo pone ppPvpEmpieza y lo quita ppPvpLimpia)
function ppPvpVisible() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) { PP_PVP.fueraDesde = null; return; }
  if (document.hidden) { PP_PVP.fueraDesde = Date.now(); return; }
  const fuera = PP_PVP.fueraDesde === null ? 0 : Date.now() - PP_PVP.fueraDesde; PP_PVP.fueraDesde = null;
  if (PP_PVP_REGLAS.alVolver(fuera, PP_CFG.dueloGente) === 'pierdo_fuera') ppPvpPierde('fuera', tr('Has estado fuera demasiado rato'));
}
/* ---------- el resultado para el ranking (tarea 697, ADR 410) ---------- */
// La pestaña «Contra gente» del ranking cuenta solo las victorias que tu rival no discute (servidor/317-pop-duelos-comprobados.sql): al empezar el duelo
// se apunta la pareja en el servidor (pop_duelo_empieza) y al acabar, si ganaste o perdiste (pop_duelo_resultado). El resultado espera en
// SAVE.pvpPendientes hasta que el servidor contesta: un corte de red no lo pierde y se manda otra vez al abrir los duelos. Con las salas de pruebas
// (?salas=local) no hay nada que apuntar. Un fallo ya lo apunta CUENTA.rpc en errores_juego; un servidor de antes sin la función no es un fallo.
const PP_PVP_PENDIENTES_MAX = 10;
const ppPvpSinFuncion = e => /could not find|PGRST202|HTTP 404/i.test(String((e && e.message) || e));
const ppPvpConServidor = () => typeof CUENTA !== 'undefined' && !SALAS.local();
function ppPvpEmpiezaServidor(s) {
  if (!ppPvpConServidor() || !s || !s.sala) return;
  CUENTA.rpc('pop_duelo_empieza', { p_sala: s.sala }, ppPvpSinFuncion)
    .catch(() => { /* apuntado por CUENTA.rpc: al acabar, pop_duelo_resultado apunta la pareja si aún puede */ });
}
function ppPvpResultado(res) {
  const s = PP_PVP.sala; if (!ppPvpConServidor() || !s || !s.sala) return;
  SAVE.pvpPendientes = (SAVE.pvpPendientes || []).concat([{ sala: s.sala, gana: res === 'gana' }]).slice(-PP_PVP_PENDIENTES_MAX);
  ppGuarda(); ppPvpMandaPendientes();
}
// manda los resultados que esperan; el que el servidor contesta (bien o con su motivo) sale de la lista
function ppPvpMandaPendientes() {
  if (!ppPvpConServidor() || !CUENTA.activa) return;
  for (const p of (SAVE.pvpPendientes || []).slice()) {
    CUENTA.rpc('pop_duelo_resultado', { p_sala: p.sala, p_gana: p.gana }, ppPvpSinFuncion)
      .then(r => {
        SAVE.pvpPendientes = (SAVE.pvpPendientes || []).filter(x => x.sala !== p.sala); ppGuarda();
        if (r && r.ok) PP_RANK.datos = {};   // el ranking se vuelve a pedir con la cifra nueva
      })
      .catch(() => { /* sin red o servidor de antes: se queda en la lista para la próxima vez */ });
  }
}
function ppPvpLimpia() {
  clearInterval(PP_PVP.espera);
  if (PP_DUELO && PP_DUELO.pvp) { clearInterval(PP_DUELO.pvp.tic); clearInterval(PP_DUELO.pvp.ticLola); }
  document.removeEventListener('visibilitychange', ppPvpVisible); PP_PVP.fueraDesde = null;
  if (PP_DUELO && PP_DUELO.pvp && PP_DUELO.pvp.canal) PP_DUELO.pvp.canal.cerrar();
  if (PP_PVP.red) PP_PVP.red.salir();
  PP_PVP.red = null; PP_PVP.sala = null;
}
