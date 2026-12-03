// Fans Of · paquete games/karts/paquetes/juego-3.js (construir, ADR 276): 28 archivos; la tabla de líneas va en games/karts/paquetes/juego-3.js.lineas.json
// Fans of Karts (prototipo) · PvP: carreras por internet de hasta 8 jugadores. El servidor junta a los jugadores en una sala (karts_pvp8_buscar: entras en la
// que esté abierta o abres una; arranca con 8 o al minuto de crearse, aunque sea con uno solo), elige la pista y paga los puntos; la carrera va entre los
// navegadores por el canal de la sala (pvp-red.js): cada uno conduce su kart y manda 12 veces por segundo dónde va; los karts rivales que ves son
// copias que siguen esos avisos (se adelantan con su velocidad y se corrigen suave). Lo que te lanzan te lo aplica tu propio juego (quien recibe
// decide si le han dado) y se lo cuenta al autor para que vea el aviso. El puesto es el orden de llegada; quien se queda sin red más de 8 segundos
// o se rinde deja de contar. Los huecos hasta 8 los ocupan karts de la máquina (los mueve un humano, el «anfitrión»: el de menor número de sala que siga conectado; manda su estado a todos y, si se cae, otro los recoge donde estaban; solo cuentan los puestos entre humanos) y la
// salida es al azar (la semilla de la sala baraja las 8 casillas, igual para todos). Pantallas: pvp-pantallas.js (lienzo) y pvp-sala.js (la sala de espera y la de amigos, en HTML); la copa online, pvp-copa.js.
// Abierto para todos (el juego es una beta: sin flags). ?pvp=local: pruebas entre pestañas del mismo navegador, sin servidor.
'use strict';

const KPVP = { activo: false, sala: null, orden: -1, jugadores: [], cas: [], ias: [], pista: '', red: null, canal: null, remotos: {}, listoYo: false, listos: {}, salida: false,
  tEnvio: 0, tEspera: 0, n: 0, cerrado: false, resultado: null, busca: null, tBusca: 0, info: null, error: '', aviso: '', clasif: null, tClasif: 0, rendido: false, redEstado: '',
  looks: {}, charla: [], salidos: {}, carrera: 0, copa: null, privada: false, canalSala: null };
const KPVP_AJ = { envioHz: 12, avisosSala: 40, enCuenta: 4, sinRed: 8, esperaSalida: 25, sinAnfitrion: 3 };    // avisos por segundo de cada jugador como mucho (en carrera / en la cuenta atrás; con muchos jugadores baja para que toda la sala sume unos 40 avisos por segundo) · segundos sin noticias de un rival antes de darlo por ido · máximo esperando a que todos carguen · segundos sin noticias del anfitrión antes de pasar la máquina a otro

// el PvP está abierto para todos (el juego es una beta y no hace falta abrirlo por fases)
function pvpAbierto() { return true; }

// ---------- buscar carrera ----------
// opc: {} la búsqueda de siempre · { crear: true } sala con amigos nueva · { codigo } entrar en la de un amigo (pvp-sala.js)
function pvpBuscar(opc = {}) {
  const red = KRED.red, piloto = JUGABLES[PANT.piloto].id;
  KPVP.error = ''; KPVP.aviso = ''; KPVP.tBusca = 0; KPVP.resultado = null; KPVP.rendido = false; KPVP.info = null; KPVP.copa = null; KPVP.carrera = 0; KPVP.looks = {}; KPVP.charla = [];
  pvpCierraCanal();
  if (!KRED.esLocal() && !KRED.vinculada()) { KPVP.error = KRED.errorTexto(new Error('cuenta_no_vinculada')); ve(opc.crear || opc.codigo ? 'pvp-amigos' : 'pvp'); return; }
  if (!opc.crear && !opc.codigo && !energiaPermite()) return;      // sin caos primordial: aviso con lo que falta y el anuncio que da +1 (las salas con amigos no gastan)
  ve('pvp-busca');
  KPVP.busca = red.buscar(piloto, (info, err) => {
    if (!info) { KPVP.busca = null; KPVP.error = energiaError(err) ? '' : KRED.errorTexto(err); pvpCierraCanal(); ve(opc.crear || opc.codigo ? 'pvp-amigos' : 'pvp'); return; }
    KPVP.info = info;
    pvpCanalSala(info.sala, red);      // el canal se abre ya en la sala de espera (votos, mensajes y lo que lleva cada uno)
    if (info.estado !== 'espera') { KPVP.busca = null; pvpEmpezar(info, red); }
  }, opc);
}
function pvpCancelar() { if (KPVP.busca) { KPVP.busca.cancelar(); KPVP.busca = null; } if (KPVP.activo) pvpTermina(); pvpCierraCanal(); ve('pvp'); }
// el canal de la sala: uno por sala (si ya está abierto para esa sala, se reutiliza). Todo lo que se manda lleva el número de carrera de la copa.
function pvpCanalSala(sala, red) {
  if (KPVP.canal && KPVP.canalSala === sala) return KPVP.canal;
  pvpCierraCanal();
  const c = red.canal(sala, m => pvpRecibir(m), est => { KPVP.redEstado = est; if (est === 'unido') pvpMandaLook(); });
  const enviar = c.enviar;
  c.enviar = d => enviar(Object.assign({ cr: KPVP.carrera || 0 }, d));
  KPVP.canal = c; KPVP.canalSala = sala;
  return c;
}
function pvpCierraCanal() { if (KPVP.canal) { KPVP.canal.cerrar(); KPVP.canal = null; KPVP.canalSala = null; } }
// la sala arranca: se abre el canal y se carga la carrera en la pista que dijo el servidor
function pvpEmpezar(info, red) {
  KPVP.semilla = info.semilla | 0; KPVP.privada = !!info.privada; KPVP.salidos = {};
  Object.assign(KPVP, { activo: true, sala: info.sala, orden: info.orden, jugadores: (info.jugadores || []).slice(), pista: info.pista, red, remotos: {}, listoYo: false, listos: {}, salida: false, tEnvio: 0, tEspera: 0, n: 0, cerrado: false, resultado: null, redEstado: '' });
  if (info.copa && !KPVP.copa) KPVP.copa = { pistas: pvpPistasCopa(info.pista), puntos: {}, ultimos: {}, i: 0 };
  pvpReparte(info);
  pvpCanalSala(info.sala, red);
  const ip = PISTAS.findIndex(p => p.id === info.pista);
  PANT.pista = ip >= 0 ? ip : 0;
  PANT.encontrado = 2.2;     // la pantalla de buscar enseña a los rivales un momento y luego carga
  if (info.privada) misionSuma('amigos');
}
// la carrera ha terminado (o se ha salido): se cierra el canal; el servidor ya tiene el resultado
// (en una copa online el canal sigue abierto hasta la última carrera, y en los resultados para los mensajes rápidos: lo cierra pvpCierraCanal al salir)
function pvpTermina() {
  pvpApuntaSalidos();
  KPVP.pendChecked = false;
  KPVP.activo = false; KPVP.remotos = {};
  if (!CARRERA || !CARRERA.pvp || KPVP.rendido) pvpCierraCanal();
}
// la parrilla: los rivales por su orden en la sala y tú el último de la lista (cada uno sale de la casilla de su orden)
function pvpParrilla(idPiloto) {
  const rivales = KPVP.jugadores.filter(j => j.orden !== KPVP.orden).map(j => PILOTO[j.piloto] || PILOTO.ceo);
  return rivales.concat(KPVP.ias.map(a => a.piloto), PILOTO[idPiloto]);
}
const pvpNRivales = () => KPVP.jugadores.filter(j => j.orden !== KPVP.orden).length;
// ¿el kart i de la parrilla lo conduce la máquina? (los humanos van primero, luego la máquina, y tú el último)
const pvpEsIA = i => i >= pvpNRivales() && i < pvpNRivales() + KPVP.ias.length;
function pvpCasilla(i) {
  const riv = KPVP.jugadores.filter(j => j.orden !== KPVP.orden), n = riv.length;
  return KPVP.cas[i < n ? riv[i].orden : i < n + KPVP.ias.length ? KPVP.ias[i - n].plaza : KPVP.orden];
}
// el reparto de la sala, igual en todos los navegadores (sale de la semilla): la salida al azar (qué casilla de la parrilla toca a cada plaza)
// y los karts de la máquina que rellenan las plazas libres hasta 8 (pilotos que no estén ya en la sala, si hay)
function pvpReparte(info) {
  const azar = azarDe((info.semilla | 0) + 12345), baraja = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  KPVP.cas = baraja([0, 1, 2, 3, 4, 5, 6, 7]);
  const usados = new Set(KPVP.jugadores.map(j => j.piloto)), libres = baraja(PILOTOS.filter(p => !usados.has(p.id))), otros = baraja(PILOTOS);
  KPVP.ias = [];
  for (let plaza = KPVP.jugadores.length; plaza < 8; plaza++) KPVP.ias.push({ plaza, piloto: libres.length ? libres.pop() : otros[plaza % otros.length] });
}
// al construir la carrera: los karts que no son el tuyo los mueve la red
function pvpPreparaKarts(C) {
  const riv = KPVP.jugadores.filter(j => j.orden !== KPVP.orden);
  KPVP.remotos = {};
  riv.forEach((j, i) => {
    const k = C.karts[i];
    k.remoto = { orden: j.orden, x: k.x, y: k.y, ang: k.ang, dir: k.ang, v: 0, z: 0, t: 0, estado: 'normal', tam: 1, derrape: 0, nivel: 0, turbo: false, angVis: k.ang, ultimoRx: RELOJ, visto: false };
    k.nombre = j.nombre; k.ido = false;
    KPVP.remotos[j.orden] = k;
  });
  // los karts de la máquina van después de los humanos; quién los mueve se decide cada paso (pvpActualizaAnfitrion)
  KPVP.ias.forEach((a, j) => { const i = riv.length + j, k = C.karts[i]; k.plaza = a.plaza; a.kart = k; a.indice = i; a.nivel = k.ia ? k.ia.nivel : 0.92; });
  pvpVisteRivales();
}
// el anfitrión: el humano de menor número de sala que siga conectado (antes de salir basta con que no se haya ido; en carrera, que haya dado noticias hace poco)
function pvpAnfitrion(C) {
  let h = KPVP.orden;
  for (const k of pvpRivales()) {
    if (k.ido || (C.estado !== 'cuenta' && RELOJ - k.remoto.ultimoRx > KPVP_AJ.sinAnfitrion)) continue;
    if (k.remoto.orden < h) h = k.remoto.orden;
  }
  return h;
}
const pvpSoyAnfitrion = C => pvpAnfitrion(C) === KPVP.orden;
// cada paso: si el anfitrión soy yo, la máquina la mueve mi juego; si no, es una copia que sigue lo que manda el anfitrión. Al cambiar, el que la recoge sigue desde donde estaba.
function pvpActualizaAnfitrion(C) {
  const soy = pvpSoyAnfitrion(C);
  for (const a of KPVP.ias) {
    const k = a.kart;
    if (!k) continue;
    if (soy && k.remoto) { delete KPVP.remotos[a.plaza]; k.remoto = null; creaIA(k, a.nivel, a.indice); k.ia.tSalida = 0; }
    else if (!soy && !k.remoto) {
      if (k.ia) a.nivel = k.ia.nivel;
      k.ia = null; k.v = k.v || 0;
      k.remoto = { orden: a.plaza, x: k.x, y: k.y, ang: k.ang, dir: k.dir, v: k.v, z: k.z, t: 0, estado: k.estado, tam: k.tam, derrape: k.derrape, nivel: k.nivel, turbo: false, angVis: k.angVis, ultimoRx: RELOJ, visto: true, n: 0, host: -1 };
      KPVP.remotos[a.plaza] = k;
    }
  }
}
const pvpRivales = () => Object.values(KPVP.remotos).filter(k => k.plaza == null);      // los rivales humanos (los karts de la máquina también están en remotos si los mueve otro)
const pvpIdos = () => pvpRivales().filter(k => k.ido).length;
// la cuenta atrás no empieza hasta que todos han cargado (o pasan 25 s: quien no haya llegado se queda fuera). El de orden 0 da la salida ('ya').
function pvpEsperaSalida(C, dt) {
  if (KPVP.salida) return true;
  KPVP.tEspera += dt;
  KPVP.listoYo = true;
  C.tCuenta = 4.5;      // el marcador enseña «Conectando con los servidores…» (esta vez es verdad)
  const todos = pvpRivales().every(k => KPVP.listos[k.remoto.orden]);
  if ((todos || KPVP.tEspera > KPVP_AJ.esperaSalida) && (KPVP.orden === 0 || KPVP.tEspera > KPVP_AJ.esperaSalida)) pvpArranca(C);
  pvpEnvia(C, dt, true);
  return KPVP.salida;
}
function pvpArranca(C) {
  if (KPVP.salida) return;
  KPVP.salida = true; C.tCuenta = 3.7;
  for (const k of pvpRivales()) if (!KPVP.listos[k.remoto.orden]) pvpSeVa(k, '%1 no ha llegado a la salida.');
}

// ---------- lo que se manda ----------
function pvpEnvia(C, dt, cuenta) {
  if ((KPVP.tLatido = (KPVP.tLatido || 0) - dt) <= 0 && KPVP.red && !KPVP.cerrado) { KPVP.tLatido = 30; KPVP.red.latido(); }      // sigo aquí: si desaparezco más de 3 min cuenta como abandono
  KPVP.tEnvio -= dt;
  if (KPVP.tEnvio > 0) return;
  const hz = Math.min(KPVP_AJ.envioHz, Math.max(5, KPVP_AJ.avisosSala / Math.max(1, KPVP.jugadores.length)));
  KPVP.tEnvio = 1 / (cuenta ? Math.min(KPVP_AJ.enCuenta, hz) : hz);
  const k = C.jugador, r = n => Math.round(n * 100) / 100;
  const estado = q => { const e = { x: r(q.x), y: r(q.y), a: r(q.ang), d: r(q.dir), av: r(q.angVis), v: r(q.v), z: r(q.z), e: q.estado, tm: r(q.tam), dr: q.derrape, nv: q.nivel, tb: q.tTurbo > 0 ? 1 : 0,
    mo: q.monedas, ob: q.objeto || '', vu: q.vuelta, ib: q.tInmune > 0 ? 1 : 0, dn: q.tDron > 0 ? 1 : 0, co: q.tCola > 0 ? 1 : 0 }; if (q.fin) { e.fin = r(q.fin); e.pf = q.puestoFinal; } return e; };
  const m = Object.assign({ de: KPVP.orden, t: 'e', n: ++KPVP.n, l: KPVP.listoYo ? 1 : 0, ya: KPVP.salida ? 1 : 0 }, estado(k));
  if (KPVP.canal) {
    KPVP.canal.enviar(m);
    // el anfitrión manda también dónde van los karts de la máquina (todos en un solo aviso)
    if (!cuenta) { const ks = KPVP.ias.filter(a => a.kart && !a.kart.remoto).map(a => Object.assign({ p: a.plaza }, estado(a.kart))); if (ks.length) KPVP.canal.enviar({ de: KPVP.orden, t: 'ia', n: KPVP.n, ks }); }
  }
}
const pvpManda = m => { if (KPVP.canal) KPVP.canal.enviar(Object.assign({ de: KPVP.orden }, m)); };

// ---------- lo que llega ----------
// lo que llega por el canal: lo de la sala (pvp-sala.js) y las carreras de otras copas se atienden antes; después, cada tipo de mensaje de la carrera por su función
function pvpRecibir(m) {
  if (!m || m.de == null || m.de === KPVP.orden) return;
  if (pvpMensajeDeSala(m)) return;
  if (m.cr != null && m.cr !== (KPVP.carrera || 0)) return;
  if (!KPVP.activo) return;
  const atiende = MENSAJE_DE_CARRERA[m.t];
  if (atiende) atiende(m, KPVP.remotos[m.de], CARRERA);
}
const MENSAJE_DE_CARRERA = { e: pvpMsgEstado, ia: pvpMsgMaquina, obj: pvpMsgObjeto, golpe: pvpMsgGolpe, dado: pvpMsgDado, rendir: pvpMsgRendir };
// quien se ha rendido ya no vuelve: un aviso suyo que llegue tarde no lo resucita
const pvpRendido = k => !!(k && k.rendido);
function pvpMsgEstado(m, k, C) {
  if (pvpRendido(k)) return;
  if (m.l) KPVP.listos[m.de] = true;
  if (m.ya && !KPVP.salida && m.de === 0 && C.estado === 'cuenta') pvpArranca(C);
  if (!k || (m.n || 0) < (k.remoto.n || 0)) return;        // uno viejo que llegó tarde (o de alguien que no está en la parrilla)
  pvpAplica(k, m, m.de);
}
// la máquina que mueve el anfitrión (si el anfitrión soy yo, la mía manda)
function pvpMsgMaquina(m, k, C) {
  if (pvpRendido(k) || pvpSoyAnfitrion(C)) return;
  for (const e of m.ks || []) { const kk = KPVP.remotos[e.p]; if (kk && kk.plaza != null) pvpAplica(kk, Object.assign({ n: m.n }, e), m.de); }
}
// un rival lanza algo: aparece aquí también, con él de autor
function pvpMsgObjeto(m, k, C) {
  if (pvpObjetoNuevo(m, k, C)) return;
  if (pvpRendido(k) || !k) return;
  if (m.tipo === 'nerf') { C.sueltos.push({ tipo: 'nerf', x: m.x, y: m.y, idx: m.idx, lat: m.lat, vel: m.vel, autor: k, vida: 4.5, alto: 3, fase: 0 }); comenta(trf('%1 ha lanzado un Nerf.', k.nombre)); }
  else if (m.tipo === 'parche') C.sueltos.push({ tipo: 'parche', x: m.x, y: m.y, idx: m.idx, lat: m.lat, autor: k, vida: 45, armado: 0.35, alto: 0, fase: Math.random() * 6 });
}
// un rival te aplica el Mantenimiento o la Cola (si no estás inmune); 'a' dice a quién va. Si va a un kart de la máquina que muevo yo, lo decide mi juego y avisa al autor
function pvpMsgGolpe(m, k, C) {
  if (pvpGolpeNuevo(m, k)) return;
  if (pvpRendido(k)) return;
  const ai = k && C.karts.find(x => x.plaza === m.a && !x.remoto && x.ia);
  if (ai) { if (golpea(ai, m.tipo, k)) pvpManda({ t: 'dado', tipo: m.tipo, a: m.de, p: ai.piloto.id }); return; }
  if (!k || m.a !== KPVP.orden) return;
  const yo = C.jugador, quien = m.q && PILOTO[m.q] ? tr(PILOTO[m.q].nombre) : k.nombre;
  if (m.tipo === 'parado' && golpea(yo, 'parado', k)) { aviso('MANTENIMIENTO', 'Volvemos enseguida™', '#ff8a1f'); comenta(trf('%1 ha puesto los servidores en mantenimiento.', quien)); pvpManda({ t: 'dado', tipo: 'parado', a: m.de }); }
  else if (m.tipo === 'cola' && golpea(yo, 'cola', k)) { aviso('EN COLA', 'Posición en la cola: 9.999', '#22e3ff'); comenta(trf('%1 te ha metido en la cola de inicio de sesión.', quien)); pvpManda({ t: 'dado', tipo: 'cola', a: m.de }); }
}
// le has dado tú a alguien: el aviso de siempre
function pvpMsgDado(m, k) {
  if (pvpDadoNuevo(m, k)) return;
  if (m.a === KPVP.orden) misionSuma('tocado');
  if (pvpRendido(k) || !k || m.a !== KPVP.orden) return;
  const nom = m.p && PILOTO[m.p] ? tr(PILOTO[m.p].nombre) : k.nombre;
  if (m.tipo === 'nerf') { aviso('¡NERF!', trf('%1 corre un 26 % menos.', nom), '#5ef27a'); play('laugh'); }
  else if (m.tipo === 'parche') { aviso('¡PARCHE!', trf('%1 se ha roto.', nom), '#5ef27a'); play('laugh'); }
  else if (m.tipo === 'cola') { aviso('¡A LA COLA!', trf('%1: posición 9.999', nom), '#22e3ff'); play('hack'); }
}
function pvpMsgRendir(m, k) {
  if (pvpRendido(k)) return;
  if (k) { k.rendido = true; pvpSeVa(k, '%1 se ha rendido.'); }
}
// ¿vale este aviso de estado? (no, si es uno viejo que llegó tarde o un salto imposible de la máquina)
function pvpAvisoValido(k, m, de) {
  const r = k.remoto, ia = k.plaza != null;
  if (ia && r.host !== de) { r.host = de; r.n = 0; }       // otro anfitrión: su cuenta de avisos empieza de cero
  if ((m.n || 0) < (r.n || 0)) return false;
  // la máquina no puede dar saltos imposibles (un anfitrión que haga cosas raras solo estropea la carrera de la máquina, no da puntos)
  return !(ia && r.visto && RELOJ - r.ultimoRx < 1 && Math.hypot(m.x - r.x, m.y - r.y) > 150);
}
// ha cruzado la meta (lo dice él): se apunta su llegada
function pvpLlegadaRemota(k, m) {
  const C = CARRERA;
  k.fin = m.fin; k.puestoFinal = ++C.llegados;
  if (!C.jugador.fin) aviso(trf('%1 HA LLEGADO', k.nombre || tr(k.piloto.nombre)), trf('Ha quedado %1', puestoTxt(k.puestoFinal)), '#ff5c8a');
}
// un aviso del estado de un kart que no es mío (un humano, o uno de la máquina que mueve el anfitrión)
function pvpAplica(k, m, de) {
  const r = k.remoto;
  if (!pvpAvisoValido(k, m, de)) return;
  r.ultimoRx = RELOJ;
  if (k.ido && !k.fin) { k.ido = false; comenta(trf('%1 ha vuelto.', k.nombre)); }
  Object.assign(r, { n: m.n, x: m.x, y: m.y, ang: m.a, dir: m.d, angVis: m.av, v: m.v, z: m.z, t: 0, estado: m.e, tam: m.tm, derrape: m.dr, nivel: m.nv, turbo: !!m.tb, inmune: !!m.ib, dron: !!m.dn, cola: !!m.co });
  k.monedas = m.mo; k.objeto = m.ob || null; k.vuelta = Math.max(k.vuelta, m.vu || 0);
  if (!r.visto) { r.visto = true; k.x = m.x; k.y = m.y; k.ang = k.dir = k.angVis = m.a; }
  if (m.fin && !k.fin) pvpLlegadaRemota(k, m);
}
// te han dado con algo de un rival (lo decide tu juego): se le cuenta para que vea el aviso
function pvpMeHanDado(tipo, autor) { if (KPVP.activo && autor && autor.remoto) pvpManda({ t: 'dado', tipo, a: autor.remoto.orden }); }
// usas Mantenimiento o Cola contra un rival: se le manda el golpe (él decide si le da, según su inmunidad)
function pvpGolpeaRemoto(k, tipo, autor) { if (k && k.remoto) pvpManda({ t: 'golpe', tipo, a: k.remoto.orden, q: autor && autor.plaza != null ? autor.piloto.id : undefined }); }
// un kart de la máquina que muevo yo ha recibido un Nerf o un Parche de un humano: se lo cuento para que vea el aviso (true si había a quién)
function pvpAvisaAutor(tipo, autor, victima) {
  if (!KPVP.activo || !autor || !autor.remoto || autor.plaza != null || victima.plaza == null) return false;
  pvpManda({ t: 'dado', tipo, a: autor.remoto.orden, p: victima.piloto.id }); return true;
}
// lanzas un Nerf o sueltas un Parche: los rivales lo ven aparecer
function pvpLanza(o, k) { if (KPVP.activo) pvpManda({ t: 'obj', de: k && k.plaza != null ? k.plaza : KPVP.orden, tipo: o.tipo, x: Math.round(o.x * 10) / 10, y: Math.round(o.y * 10) / 10, idx: Math.round(o.idx * 100) / 100, lat: Math.round(o.lat * 10) / 10, vel: o.vel || 0 }); }

// ---------- un kart rival, cada paso: se adelanta con su velocidad desde el último aviso y se acerca suave a donde dice ----------
function pvpPasoRemoto(k, dt, C) {
  const r = k.remoto;
  if (k.ido || k.fin) { if (k.fin && !k.ido) { k.v = acerca(k.v, 0, 60 * dt); k.x += Math.cos(k.dir) * k.v * dt; k.y += Math.sin(k.dir) * k.v * dt; sigueVia(k); } return; }
  r.t += dt;
  const adel = Math.min(r.t, 0.35), px = r.x + Math.cos(r.dir) * r.v * adel, py = r.y + Math.sin(r.dir) * r.v * adel;
  const f = Math.min(1, dt * 9), lejos = Math.hypot(px - k.x, py - k.y) > 40;
  if (lejos) { k.x = px; k.y = py; } else { k.x += (px - k.x) * f; k.y += (py - k.y) * f; }
  k.ang += difAng(k.ang, r.ang) * f; k.dir = r.dir; k.v = r.v; k.z += (r.z - k.z) * Math.min(1, dt * 12);
  k.angVis = k.ang + difAng(r.ang, r.angVis);
  k.estado = r.estado; k.tam = r.tam; k.derrape = r.derrape; k.nivel = r.nivel; k.tTurbo = r.turbo ? 0.1 : 0; k.tInmune = r.inmune ? 0.1 : 0; k.tDron = r.dron ? 0.1 : 0; k.tCola = r.cola ? 0.1 : 0;
  sigueVia(k);
  if (k.z <= 0) humos(k, supEn(PISTA, k.x, k.y), r.turbo);
  // sin noticias: se ha ido (o se ha quedado sin red)
  if (k.plaza == null && C.estado !== 'resultado' && RELOJ - r.ultimoRx > KPVP_AJ.sinRed) pvpSeVa(k, '%1 se ha quedado sin conexión.');      // la máquina no se va: si cae su anfitrión, la recoge otro
}
// un rival deja de contar (sin red, rendido o sin llegar a la salida); si no queda nadie, la carrera es tuya
function pvpSeVa(k, porque) {
  if (k.ido || k.fin) return;
  k.ido = true; k.v = 0; k.estado = 'normal'; k.derrape = 0; k.tTurbo = 0;
  comenta(trf(porque, k.nombre));
  const C = CARRERA;
  if (!C.jugador.fin && !KPVP.ias.length && pvpRivales().every(x => x.ido)) pvpAbandono('Se han ido todos los rivales.');      // con karts de la máquina la carrera sigue
}

// ---------- el final: el puesto es el orden de llegada; el servidor lo apunta y paga al momento ----------
function pvpLlegada(C) {
  if (KPVP.cerrado || !KPVP.activo) return;
  KPVP.cerrado = true;
  // el puesto que apunta el servidor es entre humanos (los karts de la máquina no cuentan): 1 + los humanos que llegaron antes que tú. Se espera un momento
  // por si el aviso de meta de alguien que llegó casi a la vez todavía viene de camino, para que todos cuenten lo mismo.
  const yo = C.jugador, sala = KPVP.sala;
  setTimeout(() => {
    if (KPVP.sala !== sala) return;
    const delante = pvpRivales().filter(k => k.fin && (k.fin < yo.fin || (k.fin === yo.fin && k.remoto.orden < KPVP.orden))).length;
    pvpCierra(1 + delante, yo.fin);
  }, 1500);
}
function pvpAbandono(porque) {
  const C = CARRERA, yo = C.jugador;
  if (KPVP.cerrado || yo.fin) return;
  KPVP.aviso = porque;
  aviso('RIVALES DESCONECTADOS', porque, '#ff5c8a');
  yo.fin = Math.max(0.01, C.reloj); yo.puestoFinal = ++C.llegados; llegaJugador();     // llegaJugador llama a pvpLlegada
}
// te vas tú (RENDIRSE en la pausa): los demás te dan por ido y pierdes puntos como en un último puesto (se apunta un abandono)
function pvpRendirse() {
  if (!KPVP.activo || KPVP.cerrado) { pvpTermina(); return; }
  KPVP.cerrado = true; KPVP.rendido = true;
  if (KPVP.red && KPVP.red.retirar) KPVP.red.retirar();      // irse en plena carrera resta puntos como un último puesto
  const sala = KPVP.sala;
  pvpManda({ t: 'rendir' });
  // el aviso se repite por si se pierde uno (la red no garantiza que llegue); luego se cierra el canal, si no ha empezado ya otra sala
  [200, 400].forEach(ms => setTimeout(() => { if (KPVP.sala === sala) pvpManda({ t: 'rendir' }); }, ms));
  setTimeout(() => { if (KPVP.sala === sala) { pvpTermina(); pvpCierraCanal(); } }, 650);
}
// cerrar la pestaña en plena carrera cuenta como rendirse: los demás no esperan a que pase el silencio
window.addEventListener('pagehide', () => { if (KPVP.activo && !KPVP.cerrado) { pvpManda({ t: 'rendir' }); pvpManda({ t: 'rendir' }); } });
function pvpCierra(puesto, tiempo) {
  const sala = KPVP.sala, red = KPVP.red;
  if (KPVP.carrera > 0) { KPVP.resultado = { puesto, copa: true }; return Promise.resolve(); }      // en la copa online solo la primera carrera va al servidor
  return red.cerrar(sala, puesto, tiempo).then(r => { KPVP.resultado = Object.assign({ puesto }, r || {}); ligaTrasCarrera(KPVP.resultado, KPVP.jugadores.length); if (typeof ENERGIA !== 'undefined') ENERGIA.premioVictoria(Object.assign({ sala }, KPVP.resultado)); }).catch(e => { KPVP.resultado = { puesto, error: KRED.errorTexto(e) }; });
}


;
// Fans of Karts · PvP, LAS PANTALLAS DE LIENZO: elegir piloto (con VOLVER, RANKING, AMIGOS y BUSCAR), cómo funciona, la clasificación y lo que añade el PvP
// a los resultados. La sala de espera y la de amigos van en HTML (pvp-sala.js).
'use strict';

// elegir piloto para la carrera por internet (la de siempre, con otro título y otro botón)
function pantallaPvp() {
  if (!KPVP.pendChecked && !KRED.esLocal() && KRED.vinculada()) { KPVP.pendChecked = true; Promise.resolve(KRED.red.pendientes()).then(l => { if (Array.isArray(l) && l.length) KPVP.aviso = trf('Abandonaste una carrera: %1 puntos', l.reduce((a, p) => a + (p.delta || 0), 0)); }).catch(() => { /* ya saldrá */ }); }
  paseo(18, 34); velo(0.6);
  if (KPVP.verInfo) { pvpInfoVentana(); return; }
  if (UI.tecla === 'izq' || UI.tecla === 'der') { PANT.piloto = (PANT.piloto + (UI.tecla === 'der' ? 1 : 5)) % 6; play('tick'); UI.tecla = null; }
  if (UI.tecla === 'arr' || UI.tecla === 'aba') UI.tecla = null;
  escribeB(lx, tr('PVP: HASTA 8 JUGADORES'), PW / 2, 5, '#ff5c8a', '#1c1028', 'centro');
  JUGABLES.forEach((p, i) => {
    const x = 4 + i * 39, sel = i === PANT.piloto;
    marco(x, 17, 37, 40, sel ? '#4a2f72' : '#2a1840', '#1c1028', sel ? '#ffcb3d' : '#5b3a86');
    figuraDe(p.id).pinta(lx, x + 18, 47, BASE_KART * 0.6, BASE_KART, sel ? RELOJ * 1.6 : Math.PI);
    PANT.acciones.push(() => { PANT.piloto = i; }); PANT.rects.push(x, 17, 37, 40);
  });
  const p = JUGABLES[PANT.piloto];
  marco(4, 60, 232, 80);
  figuraDe(p.id).pinta(lx, 44, 124, BASE_KART, BASE_KART, RELOJ * 1.2);
  escribeB(lx, tr(p.nombre), 84, 65, p.color, '#1c1028', 'izq', 2);
  mini(lx, tr(p.faccion) + ' · ' + tr(p.kart), 84, 82, '#bdb6d6');
  if (KPVP.error) escribeLineas(lx, tr(KPVP.error), 84, 91, 148, '#ff5c8a', null, 'izq', 9);
  else if (KPVP.aviso) escribeLineas(lx, tr(KPVP.aviso), 84, 91, 148, '#ffe9a8', null, 'izq', 9);
  else escribeLineas(lx, tr('¡Hasta 7 rivales y un nerfeo con tu nombre!'), 84, 91, 148, '#ffe9a8', null, 'izq', 9);
  [['VEL', p.vel, '#ff8a1f'], ['ACE', p.ace, '#5ef27a'], ['MAN', p.man, '#22e3ff'], ['PESO', p.peso, '#ff5c8a']].forEach(([n, v, c], j) => {      // sus números, como al elegir en solitario
    const x = 84 + (j % 2) * 80, y = 111 + Math.floor(j / 2) * 8;
    mini(lx, tr(n), x, y, '#ffffff'); barra(x + 20, y, v, c);
  });
  boton('INFO', 188, 126, 44, () => { KPVP.verInfo = true; }, 13);
  { const rg = rangoDe(SAVE.liga); mini(lx, trf('TUS PUNTOS: %1', SAVE.liga) + ' · ', 84, 129, '#ffffff'); mini(lx, tr(rg.nombre), 84 + anchoMini(trf('TUS PUNTOS: %1', SAVE.liga) + ' · ') + 2, 129, rg.color); }
  if (KRED.esLocal()) mini(lx, tr('PRUEBAS: PESTAÑAS'), 84, 134, '#22e3ff');
  const n0 = PANT.acciones.length;
  boton('VOLVER', 4, 143, 50, () => ve('titulo'));
  boton('RANKING', 57, 143, 56, () => { KPVP.clasif = null; KPVP.tClasif = 0; ve('pvp-clasif'); KRED.red.clasificacion().then(c => { KPVP.clasif = c || { lista: [] }; if (c && c.yo && c.yo.puntos != null) { SAVE.liga = c.yo.puntos; guardaPartida(); } }).catch(e => { KPVP.clasif = { lista: [], error: KRED.errorTexto(e) }; }); });
  boton('AMIGOS', 116, 143, 54, () => { KPVP.error = ''; ve('pvp-amigos'); }, 14, '#22e3ff');
  boton('BUSCAR', 173, 143, 63, () => pvpBuscar(), 14, '#ff5c8a');
  if (PANT.foco < n0) PANT.foco = n0 + 3;
  pvpTemporadaAlEntrar();
  PANT.atras = () => ve('titulo');
}
// cómo funciona el PvP, en una ventana aparte (la pantalla solo lleva la primera frase)
function pvpInfoVentana() {
  velo(0.5); marco(8, 10, 224, 142);
  escribeB(lx, tr('CÓMO FUNCIONA'), PW / 2, 15, '#ff5c8a', '#1c1028', 'centro');
  escribeLineas(lx, tr('Pulsa BUSCAR: el servidor te junta con hasta 7 jugadores. En cuanto sois 2, espera un minuto a que lleguen más.'), 16, 23, 208, '#ffe9a8', null, 'izq', 9);
  escribeLineas(lx, tr('Los huecos libres los ocupa la máquina. La pista se vota en la sala y la salida es al azar. Con AMIGOS, sala privada con código.'), 16, 53, 208, '#ffffff', null, 'izq', 9);
  escribeLineas(lx, tr('Cada puesto entre jugadores da o quita puntos; solo contra la máquina no se suma nada.'), 16, 82, 208, '#ffffff', null, 'izq', 9);
  escribeLineas(lx, tr('Microblizz no se hace responsable de los nerfeos.'), 16, 114, 208, '#ff8fb0', null, 'izq', 9);
  boton('CERRAR', 80, 134, 80, () => { KPVP.verInfo = false; }, 14, '#ff5c8a');
  PANT.atras = () => { KPVP.verInfo = false; };
}
// la clasificación (los 20 primeros y tú)
function pantallaPvpClasif(dt) {
  paseo(18, 34); velo(0.7); marco(4, 4, 232, 152);
  escribeB(lx, tr('CLASIFICACIÓN PVP'), 10, 9, '#ff5c8a', '#1c1028');
  const c = KPVP.clasif;
  KPVP.tClasif += dt;
  if (!c) escribe(lx, tr('Cargando…') + '.'.repeat(Math.floor(KPVP.tClasif * 2) % 3), PW / 2, 70, '#bdb6d6', null, 'centro');
  else if (c.error) escribeLineas(lx, tr(c.error), PW / 2, 60, 200, '#ff5c8a', null, 'centro', 9);
  else if (!c.lista.length) escribeLineas(lx, tr('Todavía no hay nadie. Sé el primero: Microblizz ya ha anunciado tu nerf.'), PW / 2, 60, 200, '#ffe9a8', null, 'centro', 9);
  else {
    const col = (x, y, t, color, al) => mini(lx, t, x, y, color, null, al);
    col(12, 22, tr('PUESTO'), '#bdb6d6'); col(44, 22, tr('JUGADOR'), '#bdb6d6'); col(160, 22, tr('CARRERAS'), '#bdb6d6', 'der'); col(228, 22, tr('PUNTOS'), '#bdb6d6', 'der');
    c.lista.slice(0, 13).forEach((f, i) => {
      const y = 31 + i * 8;
      if (f.yo) { lx.fillStyle = '#4a2f72'; lx.fillRect(8, y - 1, 224, 8); }
      col(12, y, puestoTxt(i + 1), COLOR_PUESTO[Math.min(i, 3)]); col(44, y, String(f.nombre || '').slice(0, 14), f.yo ? '#ffffff' : '#d8d2ea');
      col(160, y, f.ganadas + '/' + f.jugadas, '#bdb6d6', 'der'); col(228, y, String(f.puntos), f.yo ? '#ffe9a8' : '#ffffff', 'der');
    });
    if (c.yo) mini(lx, trf('TÚ: %1 · %2 PUNTOS · %3 CARRERAS', puestoTxt(c.yo.puesto), c.yo.puntos, c.yo.jugadas), 10, 140, '#ffe9a8');
    else mini(lx, tr('Todavía no has corrido ninguna carrera.'), 10, 140, '#bdb6d6');
  }
  boton('VOLVER', 172, 6, 60, () => ve('pvp'), 13);
  PANT.atras = () => ve('pvp');
}
// lo que añade el PvP a la pantalla de resultados: los puntos (dentro del cuadro de la izquierda, bajo los pilotos)
function pvpResultadoExtra() {
  const r = KPVP.resultado, yo = CARRERA.resultado.find(x => x.jugador);
  const txt = !r ? tr('Apuntando el resultado…') : r.copa ? trf('COPA ONLINE: CARRERA %1 DE %2', KPVP.carrera + 1, KPVP.copa ? KPVP.copa.pistas.length : 4) : r.privada ? tr('Sala con amigos: no suma puntos de liga') : r.error ? tr(r.error) : KPVP.jugadores.length < 2 ? tr('Sin otros jugadores: no suma puntos') : r.puntos != null ? trf('PUNTOS PVP: %1', r.puntos) + (r.delta != null ? ' (' + (r.delta >= 0 ? '+' : '') + r.delta + ')' : '') + (r.estado === 'discutida' ? ' · ' + tr('EN REVISIÓN') : '') : '';
  if (txt) mini(lx, txt, 71, 109, yo.puesto === 1 ? '#ffe9a8' : '#bdb6d6', null, 'centro');
}

;
// Fans of Karts · CAOS PRIMORDIAL en el PvP: el contador de core, que al tocarlo abre su sección de la tienda (ENERGIA, core/js/sistema/energia.js) en HTML encima del lienzo,
// visibles en el menú principal y en las pantallas del PvP. Lo cobra y lo valida el servidor (karts_pvp8_*): aquí solo se pregunta y se enseña. Estando solo en la sala no se gasta nada.
'use strict';
const CAJA_ENERGIA = document.createElement('div'); CAJA_ENERGIA.id = 'fok-energia'; CAJA_ENERGIA.className = 'wallet'; CAJA_ENERGIA.hidden = true;
document.body.appendChild(CAJA_ENERGIA);
let energiaVisible = false, energiaTic = 0, energiaHtml = '', energiaPant = '', energiaPide = 0;
// el medidor de core (el botón del monedero: icono y n/5) lleva a la sección «Caos primordial» de la tienda común
function energiaPinta() {
  if (typeof ENERGIA === 'undefined') return;
  const h = ENERGIA.botonMonedero();
  if (h === energiaHtml) return;
  energiaHtml = h; CAJA_ENERGIA.innerHTML = h; CAJA_ENERGIA.hidden = !h;
  const b = CAJA_ENERGIA.querySelector('button'); if (b) b.onclick = () => { play('select'); ENERGIA.abrirTienda(); };
}
// cada paso de dibujo: el medidor se enseña en el menú principal y en las pantallas del PvP, y se pide al servidor cada vez que se entra en ellas
function energiaVista() {
  const ver = PANT.id === 'titulo' || PANT.id === 'pvp';
  if (!ver) { if (energiaVisible) { energiaVisible = false; CAJA_ENERGIA.hidden = true; energiaHtml = ''; energiaPant = ''; } return; }
  energiaVisible = true;
  // se pregunta al servidor al entrar en cada pantalla (y mientras no haya respuesta, cada 5 s: la cuenta puede tardar en estar lista)
  if (typeof ENERGIA !== 'undefined' && (PANT.id !== energiaPant || (!ENERGIA.estado && RELOJ - energiaPide > 5))) { energiaPant = PANT.id; energiaPide = RELOJ; ENERGIA.cargar().then(energiaPinta); }
  if (RELOJ - energiaTic > 1) { energiaTic = RELOJ; energiaPinta(); }
  else if (CAJA_ENERGIA.hidden && energiaHtml) CAJA_ENERGIA.hidden = false;
}
// ¿se puede buscar carrera? Sin caos primordial (y sin ilimitado) se enseña el aviso (lo que falta y el anuncio que da +1) y no se entra en la cola
function energiaPermite() {
  if (typeof ENERGIA === 'undefined' || !ENERGIA.sinEnergia()) return true;
  ENERGIA.avisoSin(); return false;
}
// el servidor dijo «sin_energia» (la nuestra estaba pasada): se vuelve a leer y se enseña el aviso
function energiaError(e) {
  if (typeof ENERGIA === 'undefined' || !ENERGIA.esError(e)) return false;
  ENERGIA.cargar().then(() => { energiaPinta(); ENERGIA.avisoSin(); });
  return true;
}

;
// Fans of Karts (prototipo) · GIROSCOPIO: girar el kart inclinando el móvil a los lados, como un volante (Opciones → Giroscopio).
// Se lee del sensor de orientación del móvil. Lo que cuenta es cuánto baja un lado de la pantalla respecto al horizonte, así da igual
// lo levantado que se tenga el móvil y vale de pie y tumbado. Los iPhone solo dan permiso si se pide dentro de un toque: por eso
// inclActiva() se llama desde el propio gesto (controles.js) y no desde el bucle del juego.
'use strict';

const INCL = { estado: 'no', crudo: 0, tPide: 0, escucha: false };     // estado: 'no', 'pide' (esperando datos), 'si', 'denegado' o 'sinsensor'
const INCL_MUERTA = 2.5, INCL_TOPE = 20;      // grados: por debajo de 2,5 no gira; a 20 gira a tope
// cuánto está girada la pantalla respecto al móvil según el sistema (0 = de pie, 90 = tumbado con la parte de arriba a la izquierda…)
function anguloSistema() { const o = screen.orientation; return o && typeof o.angle === 'number' ? o.angle : (((window.orientation || 0) % 360) + 360) % 360; }
function inclEvento(e) {
  if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return;
  const b = e.beta * RAD, g = e.gamma * RAD, ang = (anguloSistema() + GIRADA) % 360;      // la del sistema más el cuarto de vuelta que pone el juego
  // lo que baja el lado derecho del móvil y lo que sube su parte de arriba, en grados
  const deLado = Math.asin(limita(Math.cos(b) * Math.sin(g), -1, 1)) / RAD, deLargo = Math.asin(limita(Math.sin(b), -1, 1)) / RAD;
  const ahora = ang === 90 ? deLargo : ang === 270 ? -deLargo : ang === 180 ? -deLado : deLado;
  INCL.crudo += (ahora - INCL.crudo) * 0.4;      // un poco de suavizado: el sensor tiembla
  if (INCL.estado === 'pide') { INCL.estado = 'si'; INCL.crudo = ahora; }
}
// de -1 (todo a la izquierda) a 1 (todo a la derecha)
function inclValor() { const a = Math.abs(INCL.crudo); return a < INCL_MUERTA ? 0 : Math.sign(INCL.crudo) * Math.min(1, (a - INCL_MUERTA) / (INCL_TOPE - INCL_MUERTA)); }
const inclLista = () => AJUSTES.giro && INCL.estado === 'si';
function inclActiva() {
  if (typeof DeviceOrientationEvent === 'undefined') { INCL.estado = 'sinsensor'; return; }
  const escucha = () => { if (!INCL.escucha) { window.addEventListener('deviceorientation', inclEvento); INCL.escucha = true; } INCL.estado = 'pide'; INCL.tPide = performance.now(); };
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    INCL.estado = 'pide'; INCL.tPide = performance.now() + 120000;      // mientras el móvil pregunta, no se da por perdido
    DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') escucha(); else INCL.estado = 'denegado'; }).catch(() => { INCL.estado = 'denegado'; });
  } else escucha();
}
function inclApaga() { if (INCL.escucha) window.removeEventListener('deviceorientation', inclEvento); INCL.escucha = false; INCL.estado = 'no'; INCL.crudo = 0; }
// cada fotograma: si se ha pedido y en dos segundos no llega ningún dato, es que no hay sensor (un ordenador, por ejemplo)
function inclVigila() { if (INCL.estado === 'pide' && performance.now() - INCL.tPide > 2000) INCL.estado = 'sinsensor'; }
// lo que se dice en Opciones según cómo esté
function inclTexto() {
  return !AJUSTES.giro ? '' : INCL.estado === 'si' ? 'Giroscopio encendido: inclina el móvil a los lados para girar.' : INCL.estado === 'denegado' ? 'El móvil no ha dado permiso para usar el giroscopio. Recarga la página y vuelve a probar.'
    : INCL.estado === 'sinsensor' ? 'Este aparato no tiene giroscopio, o el navegador no deja usarlo.' : 'Buscando el giroscopio…';
}

;
// Fans of Karts (prototipo) · INSTALAR como app en el móvil y jugar sin conexión (igual que los demás juegos de la serie, sin cargar el núcleo).
// Opciones → «Instalar»: si el navegador deja, sale su ventana; si no (iPhone, o el navegador de dentro de otra app), se explica cómo
// hacerlo a mano. La ventana del navegador solo sale si se pide dentro de un toque: por eso instala() se llama desde el propio gesto.
'use strict';
const INSTALAR = (() => {
  const web = (location.protocol === 'https:' || location.hostname === 'localhost') && window.self === window.top;
  const yaInstalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // los navegadores de dentro de otras apps (Instagram, Facebook, TikTok…) no dejan instalar: hay que abrirlo en el navegador de verdad
  const dentroDeOtraApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|Twitter|; wv\)/i.test(navigator.userAgent);
  let evento = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); evento = e; });
  window.addEventListener('appinstalled', () => { evento = null; });
  // el manifiesto y la copia para jugar sin conexión los pone el núcleo (core/js/nucleo.js)
  // devuelve el texto que hay que enseñar (o null si ha salido la ventana del navegador)
  function instala() {
    if (yaInstalada()) return 'Ya lo estás usando como app.';
    if (evento) { const e = evento; evento = null; e.prompt(); return null; }
    if (!web) return 'Ábrelo desde la web del juego para poder instalarlo.';
    if (dentroDeOtraApp) return 'Desde aquí no se puede instalar. Abre el enlace en Chrome o en Safari y vuelve a Opciones.';
    return ios ? 'En iPhone, con Safari: toca Compartir (el cuadrado con la flecha) y luego «Añadir a pantalla de inicio».'
      : 'En Android, con Chrome: toca el menú (los tres puntos, arriba a la derecha) y luego «Instalar aplicación». En el ordenador, el icono de instalar de la barra de direcciones.';
  }
  return { instala, yaInstalada };
})();

;
// Fans of Karts (prototipo) · LOS MANDOS: teclado, dedos y mando de consola, todos a la vez (vale el último que se toque).
//   Teclado: flechas o WASD (girar, acelerar, frenar) · Espacio o Mayús = bote y derrape · X, C o Intro = usar objeto · Esc o P = pausa
//   Dedos: botones en pantalla (◀ ▶ a la izquierda; DERRAPE, OBJETO y FRENO a la derecha). El kart acelera solo. Varios dedos a la vez.
//   Mando: palanca o cruceta · A acelera · B o gatillo derecho derrapa · X o gatillo izquierdo usa el objeto · Start pausa
// En los menús: tocar o hacer clic, o flechas e Intro. ENT es lo que está apretado ahora; PULSOS, lo que se acaba de apretar.
'use strict';

const ENT = { izq: false, der: false, gas: false, freno: false, derrapa: false, ejeX: 0, tactil: false, autoGas: false,
  get salida() { return this.gas || this.derrapa; } };
const PULSOS = { salta: false, usa: false, pausa: false };
const UI = { toque: null, tecla: null };          // para los menús: dónde se ha tocado (en píxeles del juego) y qué tecla de menú se ha pulsado
const TECLAS = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'freno', KeyS: 'freno',
  Space: 'derrapa', ShiftLeft: 'derrapa', ShiftRight: 'derrapa', KeyZ: 'derrapa', KeyX: 'usa', KeyC: 'usa', Enter: 'usa', ControlLeft: 'usa', Escape: 'pausa', KeyP: 'pausa' };
const TECLAS_MENU = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'arr', KeyW: 'arr', ArrowDown: 'aba', KeyS: 'aba', Enter: 'ok', Space: 'ok', KeyX: 'ok', Escape: 'atras', Backspace: 'atras' };
const TEC = { izq: false, der: false, gas: false, freno: false, derrapa: false };     // lo que aprieta el teclado
const DEDO = { izq: false, der: false, freno: false, derrapa: false };                // lo que aprietan los dedos
const MAN = { izq: false, der: false, gas: false, freno: false, derrapa: false, usa: false, pausa: false, ok: false, eje: 0 };   // y el mando

function juntaMandos() {
  ENT.izq = TEC.izq || DEDO.izq || MAN.izq; ENT.der = TEC.der || DEDO.der || MAN.der;
  ENT.gas = TEC.gas || MAN.gas; ENT.freno = TEC.freno || DEDO.freno || MAN.freno; ENT.derrapa = TEC.derrapa || DEDO.derrapa || MAN.derrapa; ENT.ejeX = MAN.eje;
}
// una tecla de juego: usar objeto y pausa son pulsos; las demás se quedan apretadas hasta soltarlas
function teclaDeJuego(t) {
  if (t === 'usa') PULSOS.usa = true; else if (t === 'pausa') PULSOS.pausa = true;
  else { if (t === 'derrapa' && !TEC.derrapa) PULSOS.salta = true; TEC[t] = true; juntaMandos(); }
}
function alPulsarTecla(e) {
  if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Escape') UI.tecla = 'atras'; return; }      // escribiendo (el código de la sala): las teclas son del cuadro
  const t = TECLAS[e.code], m = TECLAS_MENU[e.code];
  if (t || m) e.preventDefault();
  if (e.repeat) return;
  if (m) UI.tecla = m;
  if (!t) return;
  if (ENT.tactil) { ENT.tactil = false; ENT.autoGas = AJUSTES.autoGas === 'si'; ajusta(); }
  teclaDeJuego(t);
}
window.addEventListener('keydown', alPulsarTecla);
window.addEventListener('keyup', e => { const t = TECLAS[e.code]; if (t && t in TEC) { TEC[t] = false; juntaMandos(); } });
window.addEventListener('blur', () => { for (const k in TEC) TEC[k] = false; for (const k in DEDO) DEDO[k] = false; DEDOS.clear(); juntaMandos(); });

// ---------- dedos (y ratón): cada dedo aprieta el botón que tiene debajo, y puede resbalar de uno a otro sin levantarse ----------
const DEDOS = new Map();      // id del dedo → id del botón (o '' si no toca ninguno)
function botonEn(x, y) { for (const b of BOT) if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h && !(inclLista() && (b.id === 'izq' || b.id === 'der'))) return b.id; return ''; }
// de un punto de la ventana a un punto de la pantalla tal como la pinta el juego (que puede estar girada un cuarto de vuelta: Opciones → Jugar en)
function aLogico(cx, cy) {
  const r = cv.getBoundingClientRect(), px = (cx - r.left) * DPR, py = (cy - r.top) * DPR;
  return GIRADA === 90 ? [py, cv.width - px] : GIRADA === 270 ? [cv.height - py, px] : [px, py];
}
function dedosAlDia() {
  for (const k in DEDO) DEDO[k] = false;
  for (const b of DEDOS.values()) if (b in DEDO) DEDO[b] = true;
  juntaMandos();
}
function alTocar(e, abajo) {
  if (abajo) gestoDirecto.pantalla = PANT.id;      // en qué pantalla empezó el toque (ver gestoDirecto)
  if (e.pointerType === 'touch' && !ENT.tactil) { ENT.tactil = true; ENT.autoGas = AJUSTES.autoGas !== 'no'; ajusta(); }
  const [x, y] = aLogico(e.clientX, e.clientY);
  const enCarrera = PANT.id === 'carrera' && !PANT.pausa, b = enCarrera && ENT.tactil ? botonEn(x, y) : '', antes = DEDOS.get(e.pointerId);
  if (abajo || DEDOS.has(e.pointerId)) DEDOS.set(e.pointerId, b);
  if (b !== antes) { if (b === 'derrapa') PULSOS.salta = true; if (b === 'usa' && abajo) PULSOS.usa = true; }
  if (abajo && !b) toqueFueraDeBotones(x, y, enCarrera);
  dedosAlDia();
}
// fuera de los botones: en los menús es un toque; en carrera, usar el objeto (o la pausa, arriba a la derecha)
function toqueFueraDeBotones(x, y, enCarrera) {
  const gx = (x - OX) / ESC, gy = (y - OY) / ESC;
  if (!enCarrera) UI.toque = { x: gx, y: gy };
  else if (gx >= PW - HM - 18 && gx < PW - HM + 6 && gy >= -4 && gy < 18) PULSOS.pausa = true;
  else if (gx >= 0 && gx < PW && gy >= 0 && gy < PH) PULSOS.usa = true;
}
function preparaDedos() {
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* da igual */ } alTocar(e, true); });
  cv.addEventListener('pointermove', e => { if (DEDOS.has(e.pointerId)) alTocar(e, false); });
  const suelta = e => { DEDOS.delete(e.pointerId); dedosAlDia(); };
  cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  // fuera de las pantallas en HTML (tienda, pase, premios, cuenta…) el dedo no hace scroll ni zoom; dentro sí, y sus botones reciben el toque
  const enHtml = e => e.target !== cv && e.target.closest && !!e.target.closest('.kt-scr, .kt-modal, #fok-cuenta, #scr-confirm, #kt-monedero, #fok-energia, #kt-charla, #kt-menu');
  for (const ev of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(ev, e => { if (!enHtml(e) || ev === 'contextmenu') e.preventDefault(); }, { passive: false });
  // en algunos móviles el sonido solo arranca con estos gestos; y lo que el navegador solo deja hacer «dentro de un toque»
  // (pedir permiso para el giroscopio, la ventana de instalar, la pantalla completa) se hace aquí mismo, no en el fotograma siguiente
  for (const ev of ['touchend', 'click']) document.addEventListener(ev, e => { audioInit(); gestoDirecto(e); }, { capture: true });
}
// los botones de menú con «acción directa» (PANT.directas) se atienden dentro del propio gesto del dedo o del ratón
function gestoDirecto(e) {
  if (AJUSTES.giro && INCL.estado === 'no') inclActiva();          // el giroscopio guardado de otra visita: se vuelve a encender al primer toque
  const t = e.changedTouches ? e.changedTouches[0] : e, ahora = performance.now();
  if (!t || (e.type === 'click' && ahora - gestoDirecto.dedo < 700)) return;      // el clic que algunos navegadores mandan después del dedo no cuenta dos veces
  if (e.type === 'touchend') gestoDirecto.dedo = ahora;
  if (gestoDirecto.pantalla !== PANT.id) return;      // el toque abrió otra pantalla: lo que haya ahora debajo del dedo no se pulsa
  const [x, y] = aLogico(t.clientX, t.clientY), gx = (x - OX) / ESC, gy = (y - OY) / ESC;
  for (let i = 0; i < PANT.directas.length; i++) {
    const f = PANT.directas[i]; if (!f) continue;
    const a = PANT.rects[i * 4], b = PANT.rects[i * 4 + 1];
    if (gx >= a - 1 && gx < a + PANT.rects[i * 4 + 2] + 1 && gy >= b - 1 && gy < b + PANT.rects[i * 4 + 3] + 1) { f(); break; }
  }
}

// ---------- mando de consola ----------
function sinMando() {
  if (!(MAN.gas || MAN.izq || MAN.der || MAN.eje)) return;
  for (const k in MAN) MAN[k] = k === 'eje' ? 0 : false;
  juntaMandos();
}
// en los menús: cruceta o palanca para moverse (también arriba y abajo) y B para volver; solo cuenta al apretar, no al mantener
const ORDEN_MENU_MANDO = ['izq', 'der', 'arr', 'aba', 'atras'];
function mandoEnMenus(g, b, x) {
  const y = g.axes[1] || 0;
  const ahora = { izq: MAN.izq || x < -0.6, der: MAN.der || x > 0.6, arr: b(12) || y < -0.6, aba: b(13) || y > 0.6, atras: b(1) && (PANT.id !== 'carrera' || PANT.pausa) };
  for (const t of ORDEN_MENU_MANDO) { if (ahora[t] && !MAN[t + 'Antes']) UI.tecla = t; MAN[t + 'Antes'] = ahora[t]; }
}
// lo que se acaba de apretar (no lo que sigue apretado)
function pulsosDeMando(d, u, p, ok) {
  if (d && !MAN.derrapa) PULSOS.salta = true;
  if (u && !MAN.usa) PULSOS.usa = true;
  if (p && !MAN.pausa) PULSOS.pausa = true;
  if (ok && !MAN.ok) UI.tecla = 'ok';
}
function mando() {
  const g = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
  if (!g) { sinMando(); return; }
  const b = i => !!(g.buttons[i] && g.buttons[i].pressed), x = g.axes[0] || 0;
  MAN.eje = Math.abs(x) > 0.25 ? x : 0; MAN.izq = b(14); MAN.der = b(15); MAN.gas = b(0); MAN.freno = b(6) || b(13);
  const d = b(1) || b(5) || b(7), u = b(2) || b(3) || b(4), p = b(9), ok = b(0);
  pulsosDeMando(d, u, p, ok);
  mandoEnMenus(g, b, x);
  MAN.derrapa = d; MAN.usa = u; MAN.pausa = p; MAN.ok = ok;
  juntaMandos();
}
gestoDirecto.dedo = -9999; gestoDirecto.pantalla = '';
// los mandos del jugador para este paso de la carrera
function leeMandos(k) {
  const c = k.c;
  c.giro = ENT.ejeX || (ENT.der ? 1 : 0) - (ENT.izq ? 1 : 0) || (inclLista() ? inclValor() : 0);
  if (CARRERA.espejo) c.giro = -c.giro;      // en el espejo la pantalla va volteada: el volante, también
  c.freno = ENT.freno; c.gas = ENT.autoGas ? !ENT.freno : ENT.gas; c.derrapa = ENT.derrapa;
  c.salta = PULSOS.salta; c.usa = PULSOS.usa;
  PULSOS.salta = false; PULSOS.usa = false;
}

;
// Fans of Karts · EL LOGO del título: «FANS OF» pequeño y quieto, y «KARTS» (la bandera de meta) ondeando columna a columna: la ola crece
// hacia la derecha, que es el borde libre. Son imágenes sueltas; hasta que cargan las dos no se dibuja nada (LOGO.listo).
'use strict';

const LOGO = {
  listo: false,
  partes: [
    { src: 'img/logo-fansof.png', ancho: 104, y: 7, ola: false, img: null },
    { src: 'img/logo-karts.png', ancho: 168, y: 27, ola: true, img: null },
  ],
};
function cargaLogo() {
  if (LOGO.partes[0].img) return;
  let faltan = LOGO.partes.length;
  for (const p of LOGO.partes) {
    p.img = new Image();
    p.img.onload = () => { if (--faltan === 0) LOGO.listo = true; };
    p.img.src = p.src;
  }
}
// la ola de la columna c de n: más amplia cuanto más a la derecha, y se mueve con el reloj
const olaDelLogo = (c, n) => (0.4 + 1.6 * c / n) * Math.sin(c / n * 9.4 - RELOJ * 4);
// una parte del logo centrada en cx; y es el borde de arriba del logo entero
function pintaParteDelLogo(p, cx, y) {
  const im = p.img, n = p.ancho, h = Math.round(n * im.height / im.width), x0 = Math.round(cx - n / 2), y0 = y + p.y - 7;
  if (!p.ola) { lx.drawImage(im, x0, y0, n, h); return; }
  const sw = im.width / n;
  for (let c = 0; c < n; c++) lx.drawImage(im, c * sw, 0, sw, im.height, x0 + c, y0 + olaDelLogo(c, n), 1.02, h);
}
// dibuja el logo centrado en cx con su borde de arriba en y
function pintaLogo(cx, y) {
  cargaLogo();
  if (!LOGO.listo) return;
  for (const p of LOGO.partes) pintaParteDelLogo(p, cx, y);
}

;
// Fans of Karts (prototipo) · LAS PANTALLAS: título, elegir piloto, elegir pista, la carga (con sus excusas de Microblizz), la pausa,
// los resultados, las opciones y cómo se juega. Todo se pinta en la pantalla de 240 × 160. Los botones se activan tocándolos o con las
// flechas e Intro: cada pantalla los declara al pintarse (boton) y aquí se mira después cuál se ha elegido.
'use strict';

const PANT = { id: 'titulo', pausa: false, foco: 0, t: 0, acciones: [], rects: [], directas: [], atras: null, piloto: 0, pista: 0, mundo: 0, fase: 0, total: 1, frase: 0, nota: '', vuelve: 'titulo' };
function ve(id) { PANT.id = id; PANT.foco = 0; PANT.t = 0; PANT.pausa = false; PANT.nota = ''; UI.toque = null; UI.tecla = null; PULSOS.pausa = PULSOS.usa = PULSOS.salta = false; ajusta(); }

function marco(x, y, w, h, fondo = '#2a1840', borde = '#1c1028', luz = '#5b3a86') {
  lx.fillStyle = borde; lx.fillRect(x + 1, y, w - 2, h); lx.fillRect(x, y + 1, w, h - 2);
  lx.fillStyle = luz; lx.fillRect(x + 1, y + 1, w - 2, h - 2);
  lx.fillStyle = fondo; lx.fillRect(x + 2, y + 2, w - 4, h - 4);
}
// un botón: se pinta, se apunta y se activa al tocarlo, o con Intro si tiene el foco. Con `directa`, lo que hace se ejecuta dentro del
// propio toque (controles.js): es lo que piden los navegadores para la pantalla completa, la ventana de instalar o el permiso del giroscopio.
const NADA = () => {};
function boton(txt, x, y, w, accion, h = 14, color = '#ffcb3d', directa = null) {
  const i = PANT.acciones.length, foco = PANT.foco === i;
  PANT.acciones.push(accion); PANT.rects.push(x, y, w, h); PANT.directas.push(directa);
  lx.fillStyle = '#1c1028'; lx.fillRect(x + 1, y, w - 2, h); lx.fillRect(x, y + 1, w, h - 2);
  lx.fillStyle = foco ? color : '#4a2f72'; lx.fillRect(x + 1, y + 1, w - 2, h - 2);
  lx.fillStyle = foco ? '#fff3a0' : '#6b4a9a'; lx.fillRect(x + 2, y + 1, w - 4, 1);
  escribe(lx, tr(txt), x + (w >> 1), y + ((h - 7) >> 1), foco ? '#1c1028' : '#ffffff', foco ? null : '#1c1028', 'centro');
}
// después de pintar: ¿se ha tocado algún botón o se ha pulsado una tecla de menú?
// un toque: pulsa el botón que haya debajo
function toqueEnBotones(n) {
  const { x, y } = UI.toque;
  for (let i = 0; i < n; i++) {
    const a = PANT.rects[i * 4], b = PANT.rects[i * 4 + 1];
    if (x >= a - 1 && x < a + PANT.rects[i * 4 + 2] + 1 && y >= b - 1 && y < b + PANT.rects[i * 4 + 3] + 1) { PANT.foco = i; play('select'); PANT.acciones[i](); return; }
  }
}
// una tecla de menú: mueve el foco, acepta o vuelve
function teclaEnBotones(n) {
  const t = UI.tecla;
  if (t === 'izq' || t === 'arr') { PANT.foco = (PANT.foco - 1 + n) % n; play('tick'); }
  else if (t === 'der' || t === 'aba') { PANT.foco = (PANT.foco + 1) % n; play('tick'); }
  else if (t === 'ok') { const i = Math.min(PANT.foco, n - 1); play('select'); (PANT.directas[i] || PANT.acciones[i])(); }
  else if (t === 'atras' && PANT.atras) { play('tick'); PANT.atras(); }
}
function atiendeBotones() {
  const n = PANT.acciones.length;
  if (UI.toque) toqueEnBotones(n);
  else if (UI.tecla && n) teclaEnBotones(n);
  UI.toque = null; UI.tecla = null;
}
function velo(a = 0.55) { lx.fillStyle = 'rgba(20,10,34,' + a + ')'; lx.fillRect(0, 0, PW, PH); }

// ---------- el fondo de los menús: la cámara pasea por la pista ----------
function paseo(vel = 26, alto = 30) {
  HZV = HZ;      // en los menús, sin cuestas
  const P = PISTA; if (!P) { lx.fillStyle = '#1c1028'; lx.fillRect(0, 0, PW, PH); return; }
  puenteAntesDePintar(P, null);
  const g = enVia(P, (RELOJ * vel) / P.largo);
  ponCamara(g.x - Math.cos(g.ang) * 30, g.y - Math.sin(g.ang) * 30, g.ang, alto);
  pintaMundo(P, RELOJ);
  for (const c of P.cosas) apunta(c.x, c.y, pintaCosa, c, c.fig ? c.fig.def.medio : 20);
  for (const m of P.monedas) apunta(m.x, m.y, pintaMoneda, m, 4);
  for (const c of P.regalos) apunta(c.x, c.y, pintaRegalo, c, 5);
  apuntaMariposas(P, null);
  pintaVistos();
  modoUI();
}

// ---------- título ----------
function pantallaTitulo() {
  paseo();
  lx.fillStyle = 'rgba(20,10,34,0.35)'; lx.fillRect(0, 0, PW, PH);
  pintaLogo(PW / 2, 7);      // el logo ondeando (logo.js)
  escribeB(lx, tr('Microblizz ha comprado la carrera. Gánasela.'), PW / 2, 77, '#ffffff', '#1c1028', 'centro');
  menuPrincipal();      // los botones, en HTML con el estilo de Fans of Rumble (menu-principal.js)
  mini(lx, 'V' + VERSION, 4, 152, '#bdb6d6', '#1c1028');
  mini(lx, 'ARKIONER Y PEPINS', PW - 4, 152, '#bdb6d6', '#1c1028', 'der');
  PANT.atras = null;
}

// ---------- elegir piloto ----------
function barra(x, y, n, color) { for (let i = 0; i < 5; i++) { lx.fillStyle = '#1c1028'; lx.fillRect(x + i * 9, y, 8, 5); lx.fillStyle = i < n ? color : '#3a2a52'; lx.fillRect(x + i * 9 + 1, y + 1, 6, 3); } }
function pantallaPiloto() {
  paseo(18, 34); velo(0.6);
  if (UI.tecla === 'izq' || UI.tecla === 'der') { PANT.piloto = (PANT.piloto + (UI.tecla === 'der' ? 1 : 5)) % 6; play('tick'); UI.tecla = null; }
  if (UI.tecla === 'arr' || UI.tecla === 'aba') UI.tecla = null;
  escribeB(lx, tr('ELIGE PILOTO'), PW / 2, 5, '#ffcb3d', '#1c1028', 'centro');
  JUGABLES.forEach((p, i) => {
    const x = 4 + i * 39, sel = i === PANT.piloto;
    marco(x, 17, 37, 40, sel ? '#4a2f72' : '#2a1840', '#1c1028', sel ? '#ffcb3d' : '#5b3a86');
    figuraDe(p.id).pinta(lx, x + 18, 47, BASE_KART * 0.6, BASE_KART, sel ? RELOJ * 1.6 : Math.PI);
    PANT.acciones.push(() => { PANT.piloto = i; }); PANT.rects.push(x, 17, 37, 40); PANT.directas.push(null);
  });
  const p = JUGABLES[PANT.piloto];
  marco(4, 60, 232, 80);
  figuraJugador(p.id).pinta(lx, 44, 124, BASE_KART, BASE_KART, RELOJ * 1.2);
  escribeB(lx, tr(p.nombre), 84, 65, p.color, '#1c1028', 'izq', 2);
  mini(lx, tr(p.faccion) + ' · ' + tr(p.kart), 84, 82, '#bdb6d6');
  { const t = llevaCos('titulo'); if (t) mini(lx, tr(t.nombre), 44, 64, '#ffcb3d', '#1c1028', 'centro'); }
  escribeLineas(lx, tr(p.lema), 84, 91, 148, '#ffe9a8', null, 'izq', 9);
  [['VEL', p.vel, '#ff8a1f'], ['ACE', p.ace, '#5ef27a'], ['MAN', p.man, '#22e3ff'], ['PESO', p.peso, '#ff5c8a']].forEach(([n, v, c], j) => {
    const x = 84 + (j & 1) * 76, y = 121 + (j >> 1) * 9;
    mini(lx, tr(n), x, y, '#ffffff'); barra(x + 20, y, v, c);
  });
  const n0 = PANT.acciones.length;
  boton('VOLVER', 4, 143, 60, () => ve('titulo'));
  boton('ELEGIR', 150, 143, 86, () => ve('mundo'));
  if (PANT.foco < n0) PANT.foco = n0 + 1;
  PANT.atras = () => ve('titulo');
}

// ---------- la carga: las fotos de los karts que falten y la pista ----------
const EXCUSAS = [
  'Conectando con los servidores… (no hacen falta, pero queda auténtico)',
  'Comprobando que has aceptado las 148 páginas de condiciones…',
  'Descargando el parche del día uno…',
  'Colocando micropagos en las curvas…',
  'Esta pista saldrá cuando esté terminada. O sea: Soon™.',
  'Despidiendo al becario que montó el circuito…',
  'Subiendo el precio de la gasolina virtual…',
];
function empiezaCarga() { encolaJugador(); ve('carga'); PANT.fase = 0; PANT.total = Math.max(1, COLA_FOTOS.length); PANT.frase = (Math.random() * EXCUSAS.length) | 0; }
function pantallaCarga() {
  lx.fillStyle = '#1c1028'; lx.fillRect(0, 0, PW, PH);
  const d = PISTAS[PANT.pista], p = JUGABLES[PANT.piloto];
  escribeB(lx, tr(d.nombre), PW / 2, 22, '#ffcb3d', '#1c1028', 'centro');
  figuraDe(p.id).pinta(lx, PW / 2, 86, BASE_KART, BASE_KART, RELOJ * 2);
  escribeLineas(lx, tr(EXCUSAS[(PANT.frase + Math.floor(PANT.t / 2.2)) % EXCUSAS.length]), PW / 2, 100, 220, '#ffffff', null, 'centro', 10);
  const quedan = COLA_FOTOS.length, f = PANT.fase >= 2 ? 1 : 0.9 * (1 - quedan / PANT.total);
  lx.fillStyle = '#5b3a86'; lx.fillRect(40, 132, 160, 8); lx.fillStyle = '#1c1028'; lx.fillRect(41, 133, 158, 6); lx.fillStyle = '#ffcb3d'; lx.fillRect(42, 134, Math.round(156 * f), 4);
  mini(lx, Math.round(f * 100) + '%', PW / 2, 144, '#bdb6d6', null, 'centro');
  if (PANT.fase === 0) { if (haceFotos(14) === 0) PANT.fase = 1; }
  else if (PANT.fase === 1) PANT.fase = 2;        // un fotograma con la barra casi llena antes del tirón de construir la pista
  else if (PANT.fase === 2) { nuevaCarrera(d, p.id); precalienta(PISTA); PANT.fase = 3; }
  else { ve('carrera'); musica(d.musica); ACUM = 0; }
}

// ---------- la carrera y su pausa ----------
function pantallaCarrera(dt) {
  const C = CARRERA;
  if (PULSOS.pausa) { PULSOS.pausa = false; if (C.estado === 'corre' || C.estado === 'cuenta') { PANT.pausa = !PANT.pausa; PANT.foco = 0; play('tick'); UI.tecla = null; UI.toque = null; } }
  sigueCamara(C.jugador, PANT.pausa ? 0 : dt);
  pintaCarrera(PISTA, C);
  pintaAmbiente(PISTA, PANT.pausa ? 0 : dt);
  if (C.espejo) volteaPantalla();
  pintaMarcador(C, PANT.pausa ? 0 : dt);
  pintaEfectos(C);      // el spam en tu pantalla (objetos-2.js)
  if (TUTO.activo && !PANT.pausa) pintaTuto();
  if (PANT.pausa) {
    velo(0.5); marco(60, 26, 120, 112);
    escribeB(lx, tr('PAUSA'), PW / 2, 32, '#ffcb3d', '#1c1028', 'centro', 2);
    boton('SEGUIR', 70, 54, 100, () => { PANT.pausa = false; });
    if (C.pvp) mini(lx, tr('LA CARRERA SIGUE'), PW / 2, 77, '#ff5c8a', '#1c1028', 'centro'); else boton('EMPEZAR DE NUEVO', 70, 73, 100, () => empiezaCarga());
    if (C.pvp) boton('SONIDO', 70, 92, 100, abreSonido);      // en PvP la carrera no se para: no se sale a Opciones
    else boton('OPCIONES', 70, 92, 100, () => { ve('opciones'); PANT.vuelve = 'carrera'; });
    boton(C.pvp ? (PANT.seguro ? '¿SEGURO? PIERDES PUNTOS' : 'RENDIRSE') : 'SALIR', 70, 111, 100, () => { if (C.pvp && !C.jugador.fin && !PANT.seguro) { PANT.seguro = true; return; } PANT.seguro = false; copaFin(); if (C.pvp) pvpRendirse(); musica('menu'); ve(C.pvp ? 'pvp' : 'titulo'); }, 14, '#ff5c8a');
    PANT.atras = () => { PANT.pausa = false; PANT.seguro = false; };
  } else { PANT.seguro = false; UI.toque = null; UI.tecla = null; }
}

// ---------- resultados ----------
const FRASES_PUESTO = [
  'Has ganado. Microblizz ya ha anunciado un nerf para ti.',
  'Podio. Microblizz te ofrece un contrato en prácticas.',
  'Podio. Microblizz te ofrece un contrato en prácticas.',
  'Microblizz lo llama «éxito de participación».', 'Microblizz lo llama «éxito de participación».', 'Microblizz lo llama «éxito de participación».', 'Microblizz lo llama «éxito de participación».',
  'Último. La culpa es del lag, claro.',
];
function abreResultados() { pvpAlAbrirResultados(); if (COPA.activa && !CARRERA.pvp) copaSuma(); cierraCrono(); premiosCarrera(); ve('resultado'); PANT.foco = 0; }
// repetir la carrera de la copa desde la salida (gratis): se quitan los puntos que acaba de dar
function repiteDeCopa() { for (const id in COPA.ultimos) COPA.puntos[id] -= COPA.ultimos[id]; COPA.ultimos = {}; COPA.sumada = -1; empiezaCarga(); }
function tituloDeResultado(C, R, yo) { return tr(yo.puesto === 1 ? '¡HAS GANADO!' : yo.puesto <= 3 && (!C.pvp || R.length >= 3) ? '¡PODIO!' : 'RESULTADOS'); }
function filaDeResultado(r, i) {
  const y = 27 + i * 11;
  if (r.jugador) { lx.fillStyle = '#4a2f72'; lx.fillRect(6, y - 2, 130, 11); if (SAVE.vip) { lx.strokeStyle = '#ffcb3d'; lx.strokeRect(6.5, y - 1.5, 129, 10); } }
  escribe(lx, puestoTxt(r.puesto), 9, y, COLOR_PUESTO[i], '#1c1028');
  lx.fillStyle = r.piloto.color; lx.fillRect(31, y + 1, 4, 5);
  escribe(lx, r.nombre || tr(r.piloto.nombre), 38, y, r.jugador ? '#ffffff' : '#d8d2ea', '#1c1028');
  mini(lx, r.ido ? tr('SE FUE') : r.tiempo ? tiempoTxt(r.tiempo) : '--:--', 134, y + 1, r.jugador ? '#ffe9a8' : '#bdb6d6', null, 'der');
}
// la frase de debajo según el puesto (en PvP: ganar, último, podio u otro)
function fraseDeResultado(C, R, yo) { return FRASES_PUESTO[C.pvp ? (yo.puesto === 1 ? 0 : yo.puesto === R.length ? 7 : yo.puesto <= 3 ? 1 : 3) : yo.puesto - 1]; }
function botonesDeResultado(C, yo) {
  if (C.pvp) { pvpBotonesResultado(); return; }      // otra carrera, la copa online o salir (pvp-copa.js)
  if (COPA.activa) {
    boton('ABANDONAR', 4, 144, 72, () => { copaFin(); musica('menu'); ve('mundo'); }, 13, '#ff5c8a');
    boton('REINTENTAR', 80, 144, 72, repiteDeCopa, 13, '#22e3ff');
    boton('CLASIFICACIÓN', 156, 144, 80, () => { musica('menu'); ve('copa'); }, 13, '#5ef27a');
    if (PANT.foco === 0 && yo.puesto > 3 && PANT.t < 0.05) PANT.foco = 1;
    return;
  }
  boton(yo.puesto > 3 ? 'REINTENTAR' : 'OTRA VEZ', 4, 144, 74, () => empiezaCarga(), 13, yo.puesto > 3 ? '#22e3ff' : '#ffcb3d');
  boton('OTRA PISTA', 83, 144, 74, () => { musica('menu'); ve(TUTO.activo ? 'mundo' : 'pista'); }, 13);
  boton('MENÚ', 162, 144, 74, () => { musica('menu'); ve('titulo'); }, 13);
}
function pantallaResultado() {
  const C = CARRERA, R = C.resultado, yo = R.find(r => r.jugador), gana = R[0];
  if (C.crono) { pantallaCrono(); return; }
  paseo(20, 34); velo(0.66);
  escribeB(lx, tituloDeResultado(C, R, yo), PW / 2, 4, '#ffcb3d', '#1c1028', 'centro', 2);
  marco(4, 22, 134, 96);
  R.forEach(filaDeResultado);
  marco(142, 22, 94, 96);
  figuraDe(gana.piloto.id).pinta(lx, 189, 68, BASE_KART * 0.774, BASE_KART, RELOJ * 1.4);
  escribeLineas(lx, '«' + tr(gana.piloto.gana) + '»', 189, 74, 88, '#ffe9a8', null, 'centro', 9);
  const nl = escribeLineas(lx, tr(fraseDeResultado(C, R, yo)), PW / 2, 120, 232, '#ffffff', '#1c1028', 'centro', 9);
  const com = Math.max(0, yo.monedas - 1);
  if (C.pvp) pvpResultadoExtra();
  if (C.gana) mini(lx, trf('+%1 ORO · +%2 XP DE PASE', C.gana.oro, C.gana.xp) + (C.pvp ? '' : ' · ' + trf('COMISIÓN DE MICROBLIZZ: %1', com)), PW / 2, nl < 2 ? 133 : 137, '#bdb6d6', '#1c1028', 'centro');
  botonesDeResultado(C, yo);
  PANT.atras = null;
}

// ---------- opciones y cómo se juega ----------
// de Opciones se vuelve al título o, si se abrió desde la pausa, a la carrera (que sigue en pausa)
function salDeOpciones() { const a = PANT.vuelve; ve(a === 'carrera' ? 'carrera' : 'titulo'); if (a === 'carrera') PANT.pausa = true; PANT.vuelve = 'titulo'; }
function cambiaGiro() { AJUSTES.giro = !AJUSTES.giro; guardaAjustes(); PANT.nota = ''; if (AJUSTES.giro) inclActiva(); else inclApaga(); }
function instalaJuego() { PANT.nota = INSTALAR.instala() || 'Sigue los pasos de la ventana del navegador.'; }
function pantallaCompleta() {
  const d = document, e = d.documentElement;
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else if (e.requestFullscreen) e.requestFullscreen().catch(() => { PANT.nota = 'Este navegador no deja poner la pantalla completa.'; });
    else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen();
    else PANT.nota = 'Este navegador no deja poner la pantalla completa. Prueba a instalar el juego: se abre sin barras.';
  } catch (_) { PANT.nota = 'Este navegador no deja poner la pantalla completa.'; }
}
function cambiaPantalla() {
  AJUSTES.pantalla = AJUSTES.pantalla === 'auto' ? 'horizontal' : AJUSTES.pantalla === 'horizontal' ? 'vertical' : 'auto'; guardaAjustes(); ajusta();
  PANT.nota = !ENT.tactil ? 'Esto solo cambia en el móvil.' : AJUSTES.pantalla === 'horizontal' ? 'Coge el móvil tumbado, con la parte de arriba hacia la izquierda.' : AJUSTES.pantalla === 'vertical' ? 'Coge el móvil de pie.' : 'El juego se coloca según tengas el móvil.';
}
function cambiaEnvoltorio() {
  AJUSTES.envoltorio = envoltorio() === 'regalo' ? 'gashapon' : 'regalo'; guardaAjustes();
  PANT.nota = envoltorio() === 'gashapon' ? 'Los objetos salen de cápsulas de gashapon, con su zanahoria de premio dentro.' : 'Los objetos salen de regalos con lazo.';
}
// la imagen: HD (el mundo al doble de puntos) o clásica (como una consola portátil de 2001, y gasta mucho menos)
function cambiaCalidad() {
  AJUSTES.calidad = AJUSTES.calidad === 'clasica' ? 'hd' : 'clasica'; guardaAjustes(); ponCalidad(AJUSTES.calidad === 'clasica' ? 1 : 2);
  PANT.nota = CAL === 2 ? 'Imagen HD: el doble de puntos. Gasta más batería; si tu móvil no puede, vuelve sola a la clásica.' : 'Imagen clásica: como una consola portátil de 2001. Gasta mucho menos.';
}
function cambiaNivel() { AJUSTES.dificultad = (AJUSTES.dificultad + 1) % 3; guardaAjustes(); }
function cambiaAutoGas() {
  AJUSTES.autoGas = AJUSTES.autoGas === 'auto' ? 'si' : AJUSTES.autoGas === 'si' ? 'no' : 'auto'; guardaAjustes(); ENT.autoGas = AJUSTES.autoGas === 'si' || (AJUSTES.autoGas === 'auto' && ENT.tactil);
}
function textoAutoGas() { return AJUSTES.autoGas === 'si' ? 'ACELERA SOLO: SÍ' : AJUSTES.autoGas === 'no' ? 'ACELERA SOLO: NO' : 'ACELERA SOLO: AUTO'; }
function textoGiroscopio() { return !AJUSTES.giro ? 'GIROSCOPIO: NO' : INCL.estado === 'si' ? 'GIROSCOPIO: SÍ' : INCL.estado === 'pide' || INCL.estado === 'no' ? 'GIROSCOPIO: …' : 'GIROSCOPIO: NO VA'; }
function textoJugarEn() { return trf('JUGAR EN: %1', tr(AJUSTES.pantalla === 'horizontal' ? 'HORIZONTAL' : AJUSTES.pantalla === 'vertical' ? 'VERTICAL' : 'AUTO')); }
function pantallaOpciones() {
  paseo(18, 34); velo(0.66); marco(4, 4, 232, 152);
  escribeB(lx, tr('OPCIONES'), 10, 9, '#ffcb3d', '#1c1028');
  boton('VOLVER', 172, 6, 60, salDeOpciones, 13, '#22e3ff');
  if (CUENTA.activa) boton(CUENTA.invitado ? 'CUENTA: GUARDAR' : 'CUENTA', 74, 6, 94, abreCuenta, 13);   // la cuenta de la serie (js/cuenta.js)
  const A = 8, B = 128, w = 116, w2 = 104;      // dos columnas: la de la izquierda, algo más ancha (lleva los textos largos)
  boton(IDIOMA_K === 'es' ? 'IDIOMA: ESPAÑOL' : 'LANGUAGE: ENGLISH', A, 24, w, () => ponIdioma(IDIOMA_K === 'es' ? 'en' : 'es'));
  boton(trf('NIVEL: %1', tr(dificultad().nombre)), B, 24, w2, cambiaNivel);
  boton('SONIDO Y MÚSICA', A, 41, w + w2 - 4, abreSonido);
  boton(textoAutoGas(), A, 58, w, cambiaAutoGas);
  boton(textoGiroscopio(), B, 58, w2, NADA, 14, '#ffcb3d', cambiaGiro);
  boton('PANTALLA COMPLETA', A, 75, w, NADA, 14, '#ffcb3d', pantallaCompleta);
  boton(INSTALAR.yaInstalada() ? 'YA INSTALADO' : 'INSTALAR', B, 75, w2, NADA, 14, '#ffcb3d', instalaJuego);
  boton(textoJugarEn(), A, 92, w, cambiaPantalla);
  boton(envoltorio() === 'gashapon' ? 'OBJETOS: GASHAPON' : 'OBJETOS: REGALOS', B, 92, w2, cambiaEnvoltorio);
  boton(AJUSTES.calidad === 'clasica' ? 'IMAGEN: CLÁSICA' : 'IMAGEN: HD', A, 109, w, cambiaCalidad);
  // la nota de abajo: lo último que haya que explicar (cómo instalar, qué pasa con el giroscopio…)
  escribeLineas(lx, tr(PANT.nota || inclTexto() || 'Instálalo para abrirlo como una app y jugar sin internet.'), 10, 128, 220, '#ffe9a8', null, 'izq', 9);
  PANT.atras = salDeOpciones;
}
function pantallaAyuda() {
  paseo(18, 34); velo(0.7); marco(4, 4, 232, 152);
  escribeB(lx, tr('CÓMO SE JUEGA'), 10, 9, '#ffcb3d', '#1c1028');
  const f = [
    ['#22e3ff', 'Dedos:', 'botones en pantalla. El kart acelera solo.'],
    ['#22e3ff', 'Teclado:', 'flechas para conducir. Espacio: derrape. X: objeto. Esc: pausa.'],
    ['#ff8a1f', 'Derrape:', 'mantén DERRAPE mientras giras. Cuando salten chispas azules o naranjas, suelta: ¡miniturbo!'],
    ['#ffcb3d', 'Oro:', 'cada moneda te hace más rápido (hasta 10). Si te dan, pierdes tres.'],
    ['#ff5c8a', envoltorio() === 'gashapon' ? 'Gashapon:' : 'Regalos:', 'dan un objeto por ruleta. Cuanto más atrás vas, mejores salen.'],
    ['#5ef27a', 'Salida turbo:', 'aprieta justo antes del ¡YA! Si te adelantas mucho: Error 37.'],
  ];
  let y = 24;
  for (const [c, t, d] of f) {     // el título de cada consejo va en color, en la misma línea que su texto
    const tit = tr(t), ls = lineas(tit + ' ' + tr(d), 220);
    ls.forEach((l, i) => escribe(lx, l, 10, y + i * 9, '#ffffff', null));
    escribe(lx, tit, 10, y, c, null);
    y += ls.length * 9 + 3;
  }
  boton('VOLVER', 172, 6, 60, () => ve('titulo'), 13);
  PANT.atras = () => ve('titulo');
}

// qué dibuja cada pantalla (id → función; con flecha, porque algunas se cargan después de este archivo)
const PINTA_PANTALLA = { carrera: dt => pantallaCarrera(dt), titulo: () => pantallaTitulo(), piloto: () => pantallaPiloto(), mundo: () => pantallaMundo(),
  pista: () => pantallaPista(), copa: () => pantallaCopa(), podio: () => pantallaPodio(), carga: () => pantallaCarga(), resultado: () => pantallaResultado(),
  opciones: () => pantallaOpciones(), ayuda: () => pantallaAyuda(), pvp: () => pantallaPvp(), 'pvp-busca': dt => pantallaPvpSala(dt), 'pvp-amigos': () => pantallaPvpAmigos(),
  'pvp-copa': () => pantallaPvpCopa(), 'pvp-clasif': dt => pantallaPvpClasif(dt), tienda: () => pantallaTienda(), pase: () => pantallaPase() };
function pintaPantalla(dt) {
  energiaVista();
  modoUI();
  htmlKartsVista();      // la tienda y el pase en grande se quitan al salir de ellos (tienda-karts.js)
  pvpSalaVista(dt);      // la sala de espera, la de amigos y los mensajes rápidos (pvp-sala.js)
  menuVista();        // el menú principal se quita al salir del título (menu-principal.js)
  PANT.acciones.length = 0; PANT.rects.length = 0; PANT.directas.length = 0; PANT.t += dt;
  const pinta = PINTA_PANTALLA[PANT.id]; if (pinta) pinta(dt);
  if (PANT.id !== 'carrera' && PANT.id !== 'carga') pintaPremios();      // ¡DESBLOQUEADO!, nivel del pase… (economia.js)
  atiendeBotones();
}

;
// Fans of Karts · MUNDOS, PISTAS Y MODO COPA: la pantalla de elegir mundo (cuatro copas de cuatro pistas), la de elegir pista dentro
// del mundo (con el paisaje de la pista en movimiento) y la copa: las cuatro carreras seguidas con puntos, la clasificación entre
// carrera y carrera y el podio final. El mejor puesto de cada copa se guarda en este navegador.
'use strict';

const MUNDOS = [
  { nombre: 'ACCESO ANTICIPADO', lema: 'Para empezar. Todo funciona a medias, como en cualquier acceso anticipado.', color: '#2fb0d8', oscuro: '#164a66', fig: 'palmera' },
  { nombre: 'PASE DE BATALLA', lema: 'Cuatro pistas para farmear. El nivel 100 se desbloquea pagando.', color: '#e0a050', oscuro: '#6a3a14', fig: 'cactus' },
  { nombre: 'SERVIDORES CAÍDOS', lema: 'Hielo, lag, lava y la Nube. Nada de esto tiene copia de seguridad.', color: '#8a7ae8', oscuro: '#2a2060', fig: 'pino' },
  { nombre: 'REMASTER', lema: 'Las pistas más difíciles. Las de siempre, pero a 69,99 €.', color: '#e63946', oscuro: '#5a1020', fig: 'estatua' },
];
const PUNTOS_COPA = [15, 12, 10, 8, 6, 4, 2, 1];
const COPA = { activa: false, mundo: 0, premium: false, n: 0, puntos: {}, ultimos: {} };
// las cuatro pistas de un mundo: las normales o las de la Edición Premium (la que se está mirando, o la de la copa en juego)
const pistasDe = (m, premium = COPA.activa ? COPA.premium : PANT.premium) => pistasMundo(m, premium);
PANT.premium = false;
const claveCopa = (m, premium) => (premium ? 'p' + m : m);      // dónde se guarda el mejor puesto de cada copa
let RECORDS = {};
try { RECORDS = JSON.parse(localStorage.getItem('fok-copas') || '{}'); } catch (_) { RECORDS = {}; }
function guardaRecord(m, puesto) { if (!RECORDS[m] || puesto < RECORDS[m]) { RECORDS[m] = puesto; try { localStorage.setItem('fok-copas', JSON.stringify(RECORDS)); } catch (_) { /* sin guardar */ } } }

// una copa de premio pintada a cuadraditos (oro, plata o bronce; gris si aún no hay)
function trofeo(x, y, puesto) {
  const c = puesto === 1 ? ['#ffcb3d', '#fff3a0', '#c9841a'] : puesto === 2 ? ['#c3cbe0', '#ffffff', '#6a7390'] : puesto === 3 ? ['#d88a4a', '#ffc08a', '#8a4a20'] : ['#4a3a6a', '#5b4a7a', '#2a1840'];
  lx.fillStyle = '#1c1028'; lx.fillRect(x - 1, y - 1, 11, 13);
  lx.fillStyle = c[0]; lx.fillRect(x + 1, y, 7, 5); lx.fillRect(x, y + 1, 1, 3); lx.fillRect(x + 8, y + 1, 1, 3); lx.fillRect(x + 3, y + 5, 3, 3); lx.fillRect(x + 2, y + 8, 5, 2);
  lx.fillStyle = c[1]; lx.fillRect(x + 2, y + 1, 1, 3); lx.fillStyle = c[2]; lx.fillRect(x + 7, y + 1, 1, 4); lx.fillRect(x + 2, y + 9, 5, 1);
}

// un candado a cuadraditos (las copas de la Edición Premium sin el pase)
function candadoEn(cx, cy) {
  const x = Math.round(cx - 7), y = Math.round(cy - 8), bote = Math.sin(RELOJ * 3) > 0.6 ? 1 : 0;
  lx.fillStyle = '#1c1028'; lx.fillRect(x + 2, y - 1 - bote, 10, 9); lx.fillRect(x - 1, y + 6, 16, 12);
  lx.fillStyle = '#c3cbe0'; lx.fillRect(x + 3, y - bote, 8, 2); lx.fillRect(x + 3, y - bote, 2, 7); lx.fillRect(x + 9, y - bote, 2, 7);
  lx.fillStyle = '#ffcb3d'; lx.fillRect(x, y + 7, 14, 10); lx.fillStyle = '#fff3a0'; lx.fillRect(x + 1, y + 8, 12, 1);
  lx.fillStyle = '#c9841a'; lx.fillRect(x + 1, y + 15, 12, 1); lx.fillStyle = '#1c1028'; lx.fillRect(x + 6, y + 10, 2, 4);
}

// ---------- elegir mundo ----------
function pantallaMundo() {
  paseo(14, 34); velo(0.55);
  const n = MUNDOS.length;
  if (UI.tecla === 'izq' || UI.tecla === 'der') { PANT.mundo = (PANT.mundo + (UI.tecla === 'der' ? 1 : n - 1)) % n; play('tick'); UI.tecla = null; }
  if (UI.tecla === 'arr' || UI.tecla === 'aba') UI.tecla = null;
  const prem = PANT.premium, cerrada = prem && !SAVE.premium;
  escribeB(lx, tr(prem ? 'EDICIÓN PREMIUM' : 'ELIGE MUNDO'), PW / 2, 4, '#ffcb3d', '#1c1028', 'centro');
  MUNDOS.forEach((m, i) => {
    const sel = i === PANT.mundo, x = 5 + i * 58, sube = sel ? Math.round(2 + Math.sin(RELOJ * 4) * 1.5) : 0, y = 17 - sube, w = 54, h = 100;
    marco(x, y, w, h, m.oscuro, '#1c1028', sel ? (Math.sin(RELOJ * 6) > 0 ? '#ffcb3d' : '#fff3a0') : prem ? '#c9841a' : '#5b3a86');
    // rayas que corren en diagonal, del color del mundo
    lx.save(); lx.beginPath(); lx.rect(x + 2, y + 2, w - 4, h - 4); lx.clip();
    lx.fillStyle = m.color; lx.globalAlpha = sel ? 0.45 : 0.22;
    for (let k = -2; k < 8; k++) { const o = ((RELOJ * (sel ? 14 : 5)) % 14) + k * 14; lx.beginPath(); lx.moveTo(x + o, y); lx.lineTo(x + o + 7, y); lx.lineTo(x + o + 7 - h, y + h); lx.lineTo(x + o - h, y + h); lx.fill(); }
    lx.globalAlpha = 1; lx.restore();
    mini(lx, trf('MUNDO %1', i + 1), x + 5, y + 5, '#ffffff', '#1c1028');      // a la izquierda: a la derecha va el trofeo
    trofeo(x + w - 13, y + 4, RECORDS[claveCopa(i, prem)]);
    // la figura del mundo, botando
    figCosa(m.fig).pinta(lx, x + w / 2, y + 50 + Math.round(sel ? Math.sin(RELOJ * 5) * 1.5 : 0), BASE_COSA * 0.62, BASE_COSA, 0);
    lineas(tr(m.nombre), w - 4).slice(0, 2).forEach((l, j) => escribe(lx, l, x + w / 2, y + 55 + j * 10, sel ? '#ffffff' : '#d8d2ea', '#1c1028', 'centro'));
    // las cuatro pistas del mundo, en pequeño
    pistasDe(i).forEach((d, j) => { const mm = miniDePista(d); if (mm) { lx.fillStyle = '#1c1028'; lx.fillRect(x + 4 + j * 12, y + 80, 11, 11); lx.drawImage(mm, x + 4 + j * 12, y + 80, 11, 11); } });
    for (let s = 0; s < 4; s++) { lx.fillStyle = s <= i ? '#ff5c8a' : '#3a2a52'; lx.fillRect(x + 12 + s * 8, y + 93, 6, 3); }
    if (prem) { lx.fillStyle = '#ffcb3d'; lx.fillRect(x + 2, y + h - 3, w - 4, 1); }
    if (cerrada) candadoEn(x + w / 2, y + 30);
    PANT.acciones.push(() => { if (PANT.mundo === i) entraEnMundo(i); else { PANT.mundo = i; play('tick'); } }); PANT.rects.push(x, y, w, h); PANT.directas.push(null);
  });
  const m = MUNDOS[PANT.mundo];
  escribeLineas(lx, tr(cerrada ? 'Trazados nuevos con cruces, saltos y atajos. Vienen con el pase premium.' : prem ? 'Las mismas pistas con trazados nuevos: cruces, rectas largas, saltos y atajos.' : m.lema), PW / 2, 121, 228, prem ? '#ffcb3d' : '#ffe9a8', '#1c1028', 'centro', 9);
  const n0 = PANT.acciones.length;
  boton('VOLVER', 4, 143, 60, () => ve('piloto'));
  boton(prem ? 'EDICIÓN NORMAL' : 'EDICIÓN PREMIUM', 67, 143, 80, () => { PANT.premium = !PANT.premium; play('tick'); }, 14, '#ffcb3d');
  boton(cerrada ? 'VER PASE' : 'ELEGIR', 150, 143, 86, () => entraEnMundo(PANT.mundo));
  if (PANT.foco < n0) PANT.foco = n0 + 1;
  PANT.atras = () => ve('piloto');
}
function entraEnMundo(i) {
  if (PANT.premium && !SAVE.premium) { play('deny'); ve('pase'); return; }      // la Edición Premium viene con el pase premium
  PANT.mundo = i;
  const ps = pistasDe(i);
  if (!ps.includes(PISTAS[PANT.pista])) PANT.pista = PISTAS.indexOf(ps[0]);
  ve('pista');
}

// ---------- elegir pista ----------
// el paisaje de cada pista (su cielo, las dos capas) para la ventana de arriba: se hace una vez y se guarda
const VISTAS = {};
function vistaDe(d) {
  if (!VISTAS[d.id]) { const P = { def: d }; creaCielo(P); const [c, x] = lienzo(232, 46); VISTAS[d.id] = { A: P.cieloA, B: P.cieloB, c, x, img: x.createImageData(232, 46) }; }
  return VISTAS[d.id];
}
function pintaVista(d, X, Y) {
  const v = vistaDe(d), px = new Uint32Array(v.img.data.buffer), oA = Math.floor(RELOJ * 9) & 1023, oB = Math.floor(RELOJ * 16) & 1023, y0 = HZ - 46;
  for (let y = 0; y < 46; y++) { const f = (y + y0) * CIELO_W; for (let x = 0; x < 232; x++) { const b = v.B[f + ((x + oB) & 1023)]; px[y * 232 + x] = b || v.A[f + ((x + oA) & 1023)]; } }
  v.x.putImageData(v.img, 0, 0); lx.drawImage(v.c, X, Y);
}
// con teclado o mando: a los lados se cambia de pista; arriba y abajo se pasa por los botones de abajo (volver, nivel, copa, a correr)
function teclasDePista(ps, d) {
  if (UI.tecla === 'izq' || UI.tecla === 'der') { const j = (ps.indexOf(d) + (UI.tecla === 'der' ? 1 : ps.length - 1)) % ps.length; PANT.pista = PISTAS.indexOf(ps[j]); play('tick'); UI.tecla = null; }
  if (UI.tecla === 'arr' || UI.tecla === 'aba') { const n0 = ps.length; PANT.foco = n0 + ((Math.max(0, PANT.foco - n0) + (UI.tecla === 'aba' ? 1 : 4)) % 5); play('tick'); UI.tecla = null; }
}
// arriba: el mundo y el paisaje de la pista, moviéndose
function cabeceraDePista(m, d) {
  marco(2, 2, 236, 60, '#1c1028', '#1c1028', m.color);
  pintaVista(d, 4, 14);
  lx.fillStyle = m.color; lx.fillRect(4, 4, 232, 10);
  escribe(lx, trf('MUNDO %1', PANT.mundo + 1) + ' · ' + tr(d.premium ? 'EDICIÓN PREMIUM' : m.nombre), 7, 6, d.premium ? '#ffcb3d' : '#ffffff', '#1c1028');
  trofeo(224, 3, RECORDS[claveCopa(PANT.mundo, d.premium)]);
  lx.fillStyle = 'rgba(20,10,34,0.55)'; lx.fillRect(4, 46, 232, 14);
  escribeB(lx, tr(d.nombre), 8, 49, '#ffcb3d', '#1c1028');
  for (let s = 0; s < 3; s++) { lx.fillStyle = '#1c1028'; lx.fillRect(206 + s * 9, 50, 8, 8); lx.fillStyle = s < d.dificultad ? '#ff5c8a' : '#3a2a52'; lx.fillRect(207 + s * 9, 51, 6, 6); }
}
// una de las pistas del mundo (se pulsa para elegirla, y otra vez para correrla)
function casillaDePista(p, i, d) {
  const sel = p === d, x = 4 + i * 58, sube = sel ? Math.round(1.5 + Math.sin(RELOJ * 5) * 1.5) : 0, y = 66 - sube;
  marco(x, y, 56, 52, sel ? '#4a2f72' : '#2a1840', '#1c1028', sel ? '#ffcb3d' : p.premium ? '#c9841a' : '#5b3a86');
  lx.fillStyle = p.color; lx.fillRect(x + 3, y + 3, 50, 28);
  const mm = miniDePista(p); if (mm) lx.drawImage(mm, x + 14, y + 3, 28, 28);
  lineasMini(tr(p.nombre), 52).slice(0, 2).forEach((l, j) => mini(lx, l, x + 28, y + 34 + j * 7, sel ? '#ffffff' : '#bdb6d6', '#1c1028', 'centro'));
  PANT.acciones.push(() => { if (PANT.pista === PISTAS.indexOf(p)) empiezaCarga(); else { PANT.pista = PISTAS.indexOf(p); play('tick'); } }); PANT.rects.push(x, y, 56, 52); PANT.directas.push(null);
}
// el lema de la pista al lado del modo, y el récord (o lo que falta para abrir el espejo)
function lemaYRecord(d) {
  const lema = lineasMini(tr(d.lema), 144);
  lema.slice(0, 3).forEach((l, j) => mini(lx, l, 162, 122 + j * 7 - (lema.length > 2 ? 3 : 0), '#ffe9a8', '#1c1028', 'centro'));
  if (PANT.modo === 'crono' && SAVE.crono[claveCrono(d)]) mini(lx, tr('RÉCORD') + ' ' + tiempoTxt(SAVE.crono[claveCrono(d)]), 44, 136, '#22e3ff', '#1c1028', 'centro');
  else if (!espejoAbierto(d)) mini(lx, tr('ESPEJO: QUEDA 1.º'), 44, 136, '#8a7aa8', null, 'centro');
}
function pantallaPista() {
  const m = MUNDOS[PANT.mundo] || MUNDOS[0], ps = pistasDe(PANT.mundo), d = PISTAS[PANT.pista];
  if (PANT.modo === 'espejo' && !espejoAbierto(d)) PANT.modo = 'normal';      // el espejo se abre pista a pista
  lx.fillStyle = m.oscuro; lx.fillRect(0, 0, PW, PH);
  teclasDePista(ps, d);
  cabeceraDePista(m, d);
  ps.forEach((p, i) => casillaDePista(p, i, d));
  lemaYRecord(d);
  const n0 = PANT.acciones.length;
  boton('VOLVER', 4, 143, 40, () => ve('mundo'));
  boton(trf('NIVEL: %1', tr(dificultad().nombre)), 47, 143, 76, cambiaNivel, 14, '#22e3ff');
  boton('COPA', 126, 143, 44, () => copaEmpieza(PANT.mundo, d.premium), 14, '#5ef27a');
  boton('¡A CORRER!', 173, 143, 63, () => { COPA.activa = false; empiezaCarga(); });
  boton(NOMBRE_MODO[PANT.modo], 4, 121, 80, cambiaModo, 13, PANT.modo === 'crono' ? '#22e3ff' : PANT.modo === 'espejo' ? '#c35cff' : '#ffcb3d');
  if (PANT.foco < n0) PANT.foco = n0 + 3;
  PANT.atras = () => ve('mundo');
}
// partir un texto en líneas que quepan en `ancho` con la letra pequeña
function lineasMini(t, ancho) {
  const sal = []; let l = '';
  for (const p of t.toUpperCase().split(' ')) { const n = l ? l + ' ' + p : p; if (anchoMini(n) > ancho && l) { sal.push(l); l = p; } else l = n; }
  if (l) sal.push(l);
  return sal;
}
// el mapa pequeño de cada pista (se saca de sus puntos, sin construir la pista entera)
const MINIS = {};
function miniDePista(d) {
  if (MINIS[d.id]) return MINIS[d.id];
  const L = 44, [c, x] = lienzo(L, L), pts = curvaCerrada(d.puntos, 6).pts;
  for (const [col, r] of [['#1c1028', 2.6], ['#f4f4f8', 1.4]]) { x.fillStyle = col; for (const p of pts) x.fillRect(Math.round(p[0] / TM * L - r), Math.round(p[1] / TM * L - r), Math.round(r * 2), Math.round(r * 2)); }
  return (MINIS[d.id] = c);
}

// ---------- la copa ----------
function copaEmpieza(m, premium = false) {
  Object.assign(COPA, { activa: true, mundo: m, premium: !!premium, n: 0, puntos: {}, ultimos: {}, sumada: -1 }); PANT.guardado = false;
  PANT.pista = PISTAS.indexOf(pistasDe(m)[0]);
  empiezaCarga();
}
function copaFin() { COPA.activa = false; }
// al acabar cada carrera: los puntos de cada uno según su puesto
function copaSuma() {
  if (COPA.sumada === COPA.n) return;          // una vez por carrera
  COPA.sumada = COPA.n; COPA.ultimos = {};
  for (const r of CARRERA.resultado) { const p = KD.carrera.puntosDeCopa(r.puesto, PUNTOS_COPA), id = r.piloto.id; COPA.puntos[id] = (COPA.puntos[id] || 0) + p; COPA.ultimos[id] = p; }
}
function clasificacionCopa() {
  return CARRERA.resultado.map(r => ({ r, pts: COPA.puntos[r.piloto.id] || 0, mas: COPA.ultimos[r.piloto.id] || 0 })).sort((a, b) => b.pts - a.pts || a.r.puesto - b.r.puesto);
}
function siguienteDeCopa() {
  COPA.n++;
  if (COPA.n >= 4) { ve('podio'); musica('win'); return; }
  PANT.pista = PISTAS.indexOf(pistasDe(COPA.mundo)[COPA.n]);
  empiezaCarga();
}
function pantallaCopa() {
  const m = MUNDOS[COPA.mundo], T = clasificacionCopa();
  paseo(16, 34); velo(0.66);
  escribeB(lx, trf('COPA %1', tr(m.nombre)) + (COPA.premium ? ' · ' + tr('PREMIUM') : ''), PW / 2, 3, COPA.premium ? '#ffcb3d' : m.color, '#1c1028', 'centro');
  mini(lx, trf('CARRERA %1 DE 4', COPA.n + 1), PW / 2, 14, '#ffffff', '#1c1028', 'centro');
  marco(4, 22, 150, 96);
  T.forEach((t, i) => {
    const y = 26 + i * 11;
    if (t.r.jugador) { lx.fillStyle = '#4a2f72'; lx.fillRect(6, y - 2, 146, 11); }
    escribe(lx, puestoTxt(i + 1), 9, y, COLOR_PUESTO[i], '#1c1028');
    lx.fillStyle = t.r.piloto.color; lx.fillRect(31, y + 1, 4, 5);
    escribe(lx, tr(t.r.piloto.nombre), 38, y, t.r.jugador ? '#ffffff' : '#d8d2ea', '#1c1028');
    escribe(lx, String(t.pts), 136, y, '#ffcb3d', '#1c1028', 'der');
    if (t.mas) mini(lx, '+' + t.mas, 150, y + 1, '#5ef27a', null, 'der');
  });
  marco(158, 22, 78, 96);
  const ult = COPA.n >= 3, sig = ult ? null : pistasDe(COPA.mundo)[COPA.n + 1];
  if (sig) {
    mini(lx, tr('SIGUIENTE'), 197, 27, '#bdb6d6', null, 'centro');
    lx.fillStyle = sig.color; lx.fillRect(167, 35, 60, 44); const mm = miniDePista(sig); if (mm) lx.drawImage(mm, 175, 35);
    lineasMini(tr(sig.nombre), 72).slice(0, 2).forEach((l, j) => mini(lx, l, 197, 84 + j * 8, '#ffffff', '#1c1028', 'centro'));
  } else {
    figCosa('copa').pinta(lx, 197, 80, BASE_COSA * 1.1, BASE_COSA, 0);
    escribeLineas(lx, tr('¡Última carrera hecha! Vamos al podio.'), 197, 86, 70, '#ffe9a8', null, 'centro', 9);
  }
  boton('ABANDONAR', 4, 143, 80, () => { copaFin(); musica('menu'); ve('mundo'); }, 13, '#ff5c8a');
  boton(ult ? 'VER PODIO' : 'SIGUIENTE CARRERA', 104, 143, 132, siguienteDeCopa, 13, '#5ef27a');
  PANT.foco = Math.max(PANT.foco, 0);
  PANT.atras = null;
}
const FRASES_PODIO = [
  '¡Copa ganada! Microblizz ya la vende como DLC.',
  'Segundo. Microblizz te da una medalla de chocolate (cobrada aparte).',
  'Tercero. Tu premio llegará en el próximo pase de batalla.',
  'Sin podio. Microblizz te ofrece una copa en forma de micropago.',
];
function pantallaPodio() {
  const m = MUNDOS[COPA.mundo], T = clasificacionCopa(), yo = T.findIndex(t => t.r.jugador) + 1;
  if (!PANT.guardado) { PANT.guardado = true; guardaRecord(claveCopa(COPA.mundo, COPA.premium), yo); premioCopa(COPA.mundo, yo); }
  paseo(10, 34); velo(0.5);
  escribeB(lx, trf('COPA %1', tr(m.nombre)) + (COPA.premium ? ' · ' + tr('PREMIUM') : ''), PW / 2, 4, '#ffcb3d', '#1c1028', 'centro');
  // el podio: 2º a la izquierda, 1º en medio, 3º a la derecha
  for (const [i, x, h] of [[1, 48, 22], [0, 120, 34], [2, 192, 14]]) {
    const t = T[i]; if (!t) continue;
    marco(x - 30, 108 - h, 60, h + 4, ['#c9841a', '#6a7390', '#8a4a20'][i], '#1c1028', ['#fff3a0', '#ffffff', '#ffc08a'][i]);
    escribeB(lx, String(i + 1), x, 112 - h + Math.max(2, h / 2 - 6), '#ffffff', '#1c1028', 'centro');
    figuraDe(t.r.piloto.id).pinta(lx, x, 106 - h, BASE_KART * 0.8, BASE_KART, RELOJ * 1.5 + i);
    mini(lx, tr(t.r.piloto.nombre) + ' · ' + t.pts, x, 116, t.r.jugador ? '#ffcb3d' : '#ffffff', '#1c1028', 'centro');
  }
  if (Math.sin(RELOJ * 3) > -0.3) trofeo(115, 24, yo <= 3 ? yo : 0);
  escribeLineas(lx, tr(FRASES_PODIO[Math.min(3, yo - 1)]), PW / 2, 124, 228, '#ffe9a8', '#1c1028', 'centro', 9);
  boton('MENÚ', 4, 143, 110, () => { copaFin(); PANT.guardado = false; musica('menu'); ve('titulo'); }, 13);
  boton('OTRA COPA', 126, 143, 110, () => { copaFin(); PANT.guardado = false; musica('menu'); ve('mundo'); }, 13, '#5ef27a');
  PANT.atras = null;
}

;
// Fans of Karts · EL TUTORIAL: en el circuito de La Madriguera (pista-tutorial.js) un cartel arriba va diciendo qué hacer, paso a paso,
// y pasa al siguiente cuando lo has hecho (acelerar, girar, turbo, monedas, objeto, derrape, salto). Los rivales van despacito.
// Los textos cambian si juegas con los dedos o con el teclado.
'use strict';

const TUTO = { activo: false, paso: 0, t: 0, bien: 0, giro: 0, tenia: false };
const PASOS_TUTO = [      // lo que hay que hacer en cada paso: una frase corta (cabe en una línea, arriba, sobre el cielo)
  { dedos: 'Acelera solo. FRENO para frenar', teclas: 'Mantén ARRIBA o W para acelerar', ok: k => k.v > 55 },
  { dedos: 'Gira con los botones < y >', teclas: 'Gira con IZQUIERDA y DERECHA', ok: k => Math.abs(k.c.giro) > 0.4 && (TUTO.giro += 1 / 60) > 0.8 },
  { dedos: 'Pisa las flechas naranjas', teclas: 'Pisa las flechas naranjas', ok: k => k.tTurbo > 0 && k.fTurbo === AJ.turbo },
  { dedos: 'Coge 3 monedas de oro', teclas: 'Coge 3 monedas de oro', ok: k => k.monedas >= 3 },
  { dedos: 'Coge un regalo y toca OBJETO', teclas: 'Coge un regalo y pulsa X',
    ok: k => { const usa = TUTO.tenia && !k.objeto && !(k.tRuleta > 0); TUTO.tenia = !!k.objeto; return usa; } },
  { dedos: 'En curva: mantén DERRAPE y suelta', teclas: 'En curva: mantén ESPACIO y suelta', ok: k => k.tTurbo > 0 && k.fTurbo === 1.3 },
  { dedos: 'Salta por la rampa amarilla', teclas: 'Salta por la rampa amarilla', ok: k => k.z > 6 && !k.botado },
];
// al empezar una carrera: el tutorial va solo en su pista; allí los rivales corren mucho menos y son dos vueltas
function tutoPrepara(C, def) {
  TUTO.activo = def.id === 'tutorial' && !C.pvp;
  if (!TUTO.activo) return;
  Object.assign(TUTO, { paso: 0, t: 0, bien: 0, giro: 0, tenia: false });
  C.vueltas = 2;
  for (const k of C.karts) if (k.ia && !k.esJugador) k.ia.nivel *= 0.68;
}
function tutoMira(C, dt) {
  TUTO.t += dt; if (TUTO.bien > 0) TUTO.bien -= dt;
  const k = C.jugador, p = PASOS_TUTO[TUTO.paso];
  if (!p || C.estado !== 'corre' || TUTO.bien > 0.6) return;
  if (p.ok(k)) {
    TUTO.paso++; TUTO.bien = 1.0; TUTO.giro = 0; play('select');
    if (TUTO.paso >= PASOS_TUTO.length) { try { localStorage.setItem('fok-tutorial', '1'); } catch (_) { /* sin guardar */ } }
  }
}
// el aviso: una tira fina arriba, sobre el cielo (no tapa la carretera). Pasos hechos a la izquierda; en verde cuando aciertas.
function pintaTuto() {
  const C = CARRERA, n = PASOS_TUTO.length, x = HM + 4, w = PW - HM - 52 - x, y = 36, bien = TUTO.bien > 0;
  let texto;
  if (C.estado === 'cuenta') texto = tr('Tutorial: haz lo que diga aquí');
  else if (bien) texto = tr('¡Bien hecho!');
  else if (TUTO.paso >= n) texto = tr('¡Ya sabes jugar! Acaba la carrera');
  else { const p = PASOS_TUTO[TUTO.paso]; texto = tr(ENT.tactil ? p.dedos : p.teclas); }
  lx.fillStyle = bien ? 'rgba(20,90,40,0.78)' : 'rgba(28,16,40,0.72)'; lx.fillRect(x, y, w, 12);
  lx.fillStyle = bien ? '#5ef27a' : '#ffcb3d'; lx.fillRect(x, y + 11, w, 1);
  for (let i = 0; i < n; i++) { lx.fillStyle = i < TUTO.paso ? '#5ef27a' : i === TUTO.paso && (RELOJ * 4) % 1 < 0.6 ? '#ffcb3d' : '#4a3a6a'; lx.fillRect(x + 3 + (i % 4) * 4, y + 2 + (i >> 2) * 4, 3, 3); }
  lx.save(); lx.beginPath(); lx.rect(x + 20, y, w - 22, 12); lx.clip();
  // si no cabe (móvil tumbado, con los botones a los lados), con la letra pequeña; y si aún no cabe, va pasando
  if (anchoTexto(texto) <= w - 24) escribe(lx, texto, x + 21, y + 2, bien ? '#ffffff' : '#ffe9a8', '#1c1028');
  else { const m = anchoMini(texto.toUpperCase()), sobra = m - (w - 24), o = sobra > 0 ? Math.round((Math.sin(RELOJ * 0.9) * 0.5 + 0.5) * sobra) : 0; mini(lx, texto.toUpperCase(), x + 21 - o, y + 3, bien ? '#ffffff' : '#ffe9a8', '#1c1028'); }
  lx.restore();
}
function tutoHecho() { try { return localStorage.getItem('fok-tutorial') === '1'; } catch (_) { return false; } }
function empiezaTutorial() {
  copaFin();
  PANT.pista = PISTAS.findIndex(p => p.id === 'tutorial');
  empiezaCarga();
}

;
// Fans of Karts · LA ECONOMÍA: el oro (se gana corriendo), las gemas (la moneda «premium»: en este prototipo se ganan jugando o en la
// tienda de prueba, que no cobra), lo que tienes y lo que llevas puesto, el pase de temporada (XP por carrera), la Licencia VIP de prueba
// y los premios del nivel CEO. Todo va en SAVE (la partida, que core sube a la nube con la cuenta). Nada de esto corre más: solo se ve.
'use strict';

const KECO = {
  oroPuesto: [60, 45, 35, 25, 20, 15, 10, 5], oroMoneda: 4, multNivel: [1, 1.5, 2], vipOro: 1.5,      // oro por puesto, por moneda recogida, por nivel y con VIP
  oroCopa: [300, 200, 100], oroCrono: 25, oroDemas: 5, xpDemas: 25,      // oroDemas y xpDemas: lo que paga un puesto que no está en la tabla
  xpPuesto: [70, 60, 50, 45, 40, 35, 30, 25], xpCrono: 35, xpPvp: 60, xpNivel: 100,                  // XP del pase: por puesto, contrarreloj, PvP y lo que cuesta cada nivel
  premium: 100,                                                                                       // el pase premium, en gemas
  obsequio: { oro: 150, gemas: 10, xp: 40 },                                                          // la caja del CEO al ganar online (siempre lo mismo: no es una caja de botín)
};
const KTEMP = { n: 1, nombre: 'Despidos masivos', fin: '2026-12-31' };

// lo que falte en la partida se pone a cero
for (const [k, v] of Object.entries({ oro: 0, gemas: 0, tengo: {}, lleva: {}, xp: 0, premium: false, cobrado: {}, vip: false, logros: {}, copasCeo: {}, crono: {}, liga: 1000, espejo: {} })) if (SAVE[k] === undefined) SAVE[k] = v;

// ---------- el catálogo de cosméticos ----------
// de: 'tienda' (con oro u gemas), 'ceo' (premio del nivel CEO), 'pase' (pase de temporada), 'vip' (con la licencia), 'logro', 'gratis'
const TIPOS_COS = [['humo', 'HUMO'], ['ruedas', 'RUEDAS'], ['pintura', 'PINTURA'], ['kart', 'KART'], ['skin', 'ASPECTO'], ['titulo', 'TÍTULO']];
const KCOS = [
  { id: 'humo-rosa', tipo: 'humo', nombre: 'Humo rosa chicle', de: 'tienda', oro: 250, c: ['#ff8ac0', '#ffd6ea'] },
  { id: 'humo-verde', tipo: 'humo', nombre: 'Humo radiactivo', de: 'tienda', oro: 250, c: ['#5ef27a', '#d0ffd8'] },
  { id: 'humo-morado', tipo: 'humo', nombre: 'Humo de streamer', de: 'tienda', oro: 400, c: ['#a855f7', '#e2c8ff'] },
  { id: 'humo-arcoiris', tipo: 'humo', nombre: 'Humo arcoíris', de: 'tienda', gemas: 30, c: 'arcoiris' },
  { id: 'humo-caido', tipo: 'humo', nombre: 'Humo de servidor caído', de: 'pase', c: ['#ff3348', '#2b2d3a'] },
  { id: 'humo-billetes', tipo: 'humo', nombre: 'Humo de billetes', de: 'pase', c: ['#5ef27a', '#c8f0a0'] },
  { id: 'humo-oro', tipo: 'humo', nombre: 'Paracaídas dorado', de: 'ceo', como: 'Gana las 4 copas en nivel CEO.', c: ['#ffcb3d', '#fff3a0'] },
  { id: 'ruedas-hielo', tipo: 'ruedas', nombre: 'Llantas azul hielo', de: 'tienda', oro: 300, c: ['#3a3446', '#22e3ff'] },
  { id: 'ruedas-chicle', tipo: 'ruedas', nombre: 'Llantas chicle', de: 'tienda', oro: 300, c: ['#3a3446', '#ff8ac0'] },
  { id: 'ruedas-neon', tipo: 'ruedas', nombre: 'Ruedas de neón', de: 'tienda', gemas: 25, c: ['#22e3ff', '#ff3df0'] },
  { id: 'ruedas-cono', tipo: 'ruedas', nombre: 'Ruedas de obras', de: 'pase', c: ['#ff8a1f', '#ffffff'] },
  { id: 'ruedas-oro', tipo: 'ruedas', nombre: 'Ruedas de oro macizo', de: 'ceo', como: 'Gana las 4 copas en nivel CEO.', c: ['#ffcb3d', '#fff3a0'] },
  { id: 'pintura-negra', tipo: 'pintura', nombre: 'Negro mate ejecutivo', de: 'tienda', oro: 600, c: ['#2b2d3a', '#5b556b'] },
  { id: 'pintura-cromo', tipo: 'pintura', nombre: 'Cromo de lujo', de: 'tienda', gemas: 40, c: ['#c3cbe0', '#ffffff'], brillo: true },
  { id: 'pintura-becario', tipo: 'pintura', nombre: 'Beige de becario', de: 'pase', c: ['#d8c8a0', '#a89870'] },
  { id: 'pintura-oro', tipo: 'pintura', nombre: 'Oro corporativo', de: 'pase', c: ['#ffcb3d', '#fff3a0'], brillo: true },
  { id: 'pintura-vip', tipo: 'pintura', nombre: 'Licencia dorada', de: 'vip', c: ['#1c1028', '#ffcb3d'] },
  { id: 'kart-silla', tipo: 'kart', nombre: 'Silla de oficina dorada', de: 'ceo', como: 'Gana una copa en nivel CEO.' },
  { id: 'kart-carrito', tipo: 'kart', nombre: 'Carrito de micropagos', de: 'pase' },
  { id: 'skin-ceo-bunny', tipo: 'skin', nombre: 'CrazyBunny CEO', de: 'ceo', solo: 'bunny', como: 'Gana dos copas en nivel CEO.' },
  { id: 'titulo-becario', tipo: 'titulo', nombre: 'Becario del mes', de: 'gratis' },
  { id: 'titulo-empleado', tipo: 'titulo', nombre: 'Empleado ejemplar', de: 'logro', como: 'Gana una carrera en nivel Empleado.' },
  { id: 'titulo-ceo', tipo: 'titulo', nombre: 'CEO de Microblizz', de: 'ceo', como: 'Gana una carrera en nivel CEO.' },
  { id: 'titulo-derrape', tipo: 'titulo', nombre: 'Rey del derrape', de: 'tienda', oro: 500 },
  { id: 'titulo-influencer', tipo: 'titulo', nombre: 'Influencer de karts', de: 'tienda', gemas: 20 },
  { id: 'titulo-fantasma', tipo: 'titulo', nombre: 'Fantasma de oficina', de: 'logro', como: 'Gana al fantasma del desarrollador en una contrarreloj.' },
  { id: 'titulo-agresivo', tipo: 'titulo', nombre: 'Ejecutivo agresivo', de: 'pase' },
  { id: 'titulo-farmeo', tipo: 'titulo', nombre: 'Farmeador profesional', de: 'pase' },
  { id: 'titulo-accionista', tipo: 'titulo', nombre: 'Accionista mayoritario', de: 'pase' },
  { id: 'titulo-vip', tipo: 'titulo', nombre: 'Piloto con licencia', de: 'vip' },
];
const COS = {}; for (const c of KCOS) COS[c.id] = c;

// ---------- el pase de temporada: 10 niveles, cada uno con su premio gratis (g) y el premium (p) ----------
const KPASE = [
  { g: { oro: 100 }, p: { gemas: 20 } }, { g: { cos: 'ruedas-cono' }, p: { cos: 'humo-caido' } }, { g: { oro: 150 }, p: { oro: 400 } },
  { g: { gemas: 10 }, p: { cos: 'titulo-agresivo' } }, { g: { cos: 'pintura-becario' }, p: { cos: 'kart-carrito' } }, { g: { oro: 200 }, p: { gemas: 30 } },
  { g: { cos: 'titulo-farmeo' }, p: { cos: 'humo-billetes' } }, { g: { gemas: 15 }, p: { oro: 600 } }, { g: { oro: 300 }, p: { cos: 'pintura-oro' } },
  { g: { gemas: 25 }, p: { cos: 'titulo-accionista' } },
];
for (const [i, n] of KPASE.entries()) for (const r of [n.g, n.p]) if (r.cos) COS[r.cos].nivel = i + 1;
// cómo se consigue lo que aún no tienes (ya traducido)
const comoCos = c => c.nivel ? trf('Pase de temporada: nivel %1.', c.nivel) : c.de === 'vip' ? tr('Viene con la Licencia VIP.') : tr(c.como || '');
const nivelPase = () => KD.premios.nivelDePase(SAVE.xp, KECO.xpNivel, KPASE.length);

// ---------- tener, llevar y comprar ----------
const tieneCos = id => { const c = COS[id]; return !!c && (c.de === 'gratis' || !!SAVE.tengo[id] || (c.de === 'vip' && SAVE.vip)); };
const llevaCos = tipo => { const id = SAVE.lleva[tipo]; return id && tieneCos(id) ? COS[id] : null; };
const sirveA = (c, piloto) => !c.solo || c.solo === piloto;
function ponCos(id) { const c = COS[id]; if (!c || !tieneCos(id)) return; SAVE.lleva[c.tipo] = SAVE.lleva[c.tipo] === id ? null : id; guardaPartida(); }
function compraCos(id) {
  const c = COS[id]; if (!c || tieneCos(id) || c.de !== 'tienda') return false;
  if (c.oro && SAVE.oro < c.oro) return 'Te falta oro. Microblizz recomienda correr más (o comprar gemas).';
  if (c.gemas && SAVE.gemas < c.gemas) return 'Te faltan gemas.';
  if (c.oro) SAVE.oro -= c.oro; if (c.gemas) SAVE.gemas -= c.gemas;
  SAVE.tengo[id] = 1; SAVE.lleva[c.tipo] = id; guardaPartida(); play('levelup');
  return true;
}

// ---------- premios: la cola de ventanas que salen encima (¡DESBLOQUEADO!, nivel del pase…) ----------
const KPREMIOS = [];
function avisaPremio(titulo, lineas, color = '#ffcb3d') { KPREMIOS.push({ titulo, lineas, color }); }
// un premio { oro | gemas | cos } se da y devuelve su línea para la ventana
function daPremio(r) {
  if (r.oro) { SAVE.oro += r.oro; return { ico: 'oro', txt: '+' + r.oro + ' ' + tr('ORO') }; }
  if (r.gemas) { SAVE.gemas += r.gemas; return { ico: 'gema', txt: '+' + r.gemas + ' ' + tr('GEMAS') }; }
  if (r.cos && !tieneCos(r.cos)) { SAVE.tengo[r.cos] = 1; return { ico: 'cos', cos: r.cos, txt: tr(COS[r.cos].nombre) }; }
  return null;
}
function daCos(id, titulo) { if (tieneCos(id)) return false; const l = daPremio({ cos: id }); avisaPremio(titulo || '¡DESBLOQUEADO!', [l]); return true; }
// XP del pase: al subir de nivel se cobra lo de ese nivel (y lo premium, si lo tienes)
function darXp(n) {
  const antes = nivelPase(); SAVE.xp += n;
  for (let i = antes; i < nivelPase(); i++) cobraNivel(i, true);
}
function cobraNivel(i, aviso) {
  const ls = [];
  for (const [fila, r] of [['g', KPASE[i].g], ['p', KPASE[i].p]]) {
    if (SAVE.cobrado[i + fila] || (fila === 'p' && !SAVE.premium)) continue;
    SAVE.cobrado[i + fila] = 1; const l = daPremio(r); if (l) ls.push(l);
  }
  if (aviso && ls.length) avisaPremio(trf('PASE: NIVEL %1', i + 1), ls, '#5ef27a');
  return ls;
}
function compraPremium() {
  if (SAVE.premium) return true;
  if (SAVE.gemas < KECO.premium) return 'Te faltan gemas. Las puedes conseguir en la tienda (en el prototipo, gratis).';
  SAVE.gemas -= KECO.premium; SAVE.premium = true;
  const ls = []; for (let i = 0; i < nivelPase(); i++) ls.push(...cobraNivel(i, false));
  avisaPremio('¡PASE PREMIUM!', ls.length ? ls : [{ ico: 'cos', txt: tr('Los premios premium se cobran al subir de nivel.') }], '#ff5cf0');
  guardaPartida(); play('levelup');
  return true;
}
const diasTemporada = () => Math.max(0, Math.ceil((new Date(KTEMP.fin + 'T23:59:59') - Date.now()) / 864e5));

// ---------- al acabar una carrera (contra la máquina, contrarreloj o PvP): oro, XP y premios del nivel ----------
// quedar 1.º en una pista abre su espejo (si no lo tenías ya por ganar en CEO)
function abreEspejoDePista(C, dif) {
  if (!SAVE.espejo[C.def.id] && !SAVE.logros.espejo && dif < 2) { SAVE.espejo[C.def.id] = 1; avisaPremio('¡ESPEJO DESBLOQUEADO!', [{ ico: 'cos', txt: trf('%1: ya puedes correrla del revés. Elige ESPEJO al escoger pista.', tr(C.def.nombre)) }], '#22e3ff'); }
  SAVE.espejo[C.def.id] = 1;
}
// los premios de ganar en cada nivel (no en el tutorial, ni en la contrarreloj, ni en el PvP)
function premiosDeVictoria(C, dif) {
  abreEspejoDePista(C, dif);
  if (dif === 1) daCos('titulo-empleado');
  if (dif !== 2) return;
  daCos('titulo-ceo', '¡ERES CEO!');
  if (!SAVE.logros.espejo) { SAVE.logros.espejo = 1; avisaPremio('¡MODO ESPEJO!', [{ ico: 'cos', txt: tr('Sede invertida: todas las pistas, del revés. Elígelo al escoger pista.') }], '#22e3ff'); }
}
function premiosCarrera() {
  const C = CARRERA; if (!C.resultado || C.premiada) return; C.premiada = true;
  const yo = C.resultado.find(r => r.jugador); if (!yo) return;
  const dif = C.pvp ? 1 : nivelDif();
  const { oro, xp } = KD.premios.pagoDeCarrera(yo, C, dif, SAVE.vip, KECO);
  SAVE.oro += oro; C.gana = { oro, xp };
  darXp(xp);
  if (!C.pvp && !C.crono && !TUTO.activo && yo.puesto === 1) premiosDeVictoria(C, dif);
  guardaPartida();
}
// al ver el podio de una copa: oro según el puesto y, en nivel CEO, los premios ejecutivos
function premioCopa(m, puesto) {
  const dif = nivelDif();
  const o = KD.premios.oroDeCopa(puesto, dif, SAVE.vip, KECO);
  if (o) { SAVE.oro += o; avisaPremio(trf('COPA: %1', puestoTxt(puesto)), [{ ico: 'oro', txt: '+' + o + ' ' + tr('ORO') }]); }
  if (puesto === 1 && dif === 2) {
    SAVE.copasCeo[m] = 1;
    for (const id of KD.premios.premiosEjecutivos(Object.keys(SAVE.copasCeo).length)) daCos(id, 'PREMIO EJECUTIVO');
  }
  guardaPartida();
}
// la caja del CEO: al ganar una carrera online con más jugadores. Siempre trae lo mismo (y se dice antes de abrirla).
function obsequioCeo() {
  const O = KECO.obsequio;
  SAVE.oro += O.oro; SAVE.gemas += O.gemas;
  const antes = KPREMIOS.length; darXp(O.xp);
  KPREMIOS.splice(antes, 0, { titulo: 'OBSEQUIO DEL CEO', color: '#ffcb3d', lineas: [{ ico: 'oro', txt: '+' + O.oro + ' ' + tr('ORO') }, { ico: 'gema', txt: '+' + O.gemas + ' ' + tr('GEMAS') }, { ico: 'xp', txt: '+' + O.xp + ' XP' }], caja: true });
  guardaPartida(); play('levelup');
}

// ---------- gemas y VIP de prueba (en el prototipo no se cobra nada) ----------
const PACKS_GEMAS = [{ n: 80, precio: '0,99 €', nombre: 'Bolsita' }, { n: 500, precio: '4,99 €', nombre: 'Maletín' }, { n: 1200, precio: '9,99 €', nombre: 'Cámara acorazada' }];
function compraGemas(i) { const p = PACKS_GEMAS[i]; SAVE.gemas += p.n; guardaPartida(); play('levelup'); avisaPremio('GEMAS DE PRUEBA', [{ ico: 'gema', txt: '+' + p.n + ' ' + tr('GEMAS') }, { ico: 'cos', txt: tr('Prototipo: no se ha cobrado nada.') }], '#ff5cf0'); }
function cambiaVip() {
  SAVE.vip = !SAVE.vip; guardaPartida();
  if (SAVE.vip) { play('levelup'); avisaPremio('LICENCIA VIP', [{ ico: 'cos', cos: 'pintura-vip', txt: tr(COS['pintura-vip'].nombre) }, { ico: 'cos', cos: 'titulo-vip', txt: tr(COS['titulo-vip'].nombre) }, { ico: 'oro', txt: tr('+50 % de oro en cada carrera') }], '#ffcb3d'); }
  else { for (const t of ['pintura', 'titulo']) if (SAVE.lleva[t] && COS[SAVE.lleva[t]].de === 'vip') SAVE.lleva[t] = null; guardaPartida(); }
}

;
// Fans of Karts · LOS COSMÉTICOS PUESTOS: el kart del jugador con sus ruedas, su pintura, su chasis (la silla de oficina dorada o el
// carrito de micropagos) y su aspecto (CrazyBunny CEO), el color del humo del derrape, los iconos de oro y gemas, y la ventana de
// premios que sale encima de todo (¡DESBLOQUEADO!, nivel del pase, el obsequio del CEO…).
'use strict';

// ---------- los modelos con lo que llevas ----------
// la silla de oficina dorada: base de cinco patas con ruedecitas, columna, asiento, respaldo y brazos (y un volante, por si acaso)
function chasisSilla() {
  const p = [];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3, x = Math.cos(a) * 4.2, y = Math.sin(a) * 4.2; p.push(BLOQUE([x / 2, y / 2, 1.2], [Math.abs(x) / 2 + 0.4, Math.abs(y) / 2 + 0.4, 0.35], 'sillaPata', { parte: 1 }), ESF([x, y, 0.7], [0.75, 0.75, 0.7], 'rueda', { parte: 1 })); }
  p.push(CONO([0, 0, 2.6], [0.55, 0.55, 1.3], 'sillaPata', { parte: 2 }));
  p.push(BLOQUE([0, -0.4, 4.0], [2.9, 2.9, 0.55], 'sillaOro', { parte: 3 }), BLOQUE([0, -0.4, 4.45], [2.6, 2.6, 0.2], 'sillaCuero', { parte: 3 }));
  p.push(BLOQUE([0, -3.2, 6.4], [2.5, 0.55, 2.0], 'sillaOro', { parte: 5 }), BLOQUE([0, -2.75, 6.5], [2.1, 0.15, 1.6], 'sillaCuero', { parte: 5 }));
  for (const s of [-1, 1]) p.push(BLOQUE([s * 3.0, -0.6, 5.6], [0.35, 1.9, 0.3], 'sillaOro', { parte: 4 }), BLOQUE([s * 3.0, -1.8, 4.9], [0.25, 0.25, 0.8], 'sillaPata', { parte: 4 }));
  p.push(CONO([0, 2.15, 3.75], [0.95, 0.95, 0.16], 'rueda', { g: [0, 62, 0], parte: 6 }), CONO([0, 1.5, 2.9], [0.15, 0.15, 1.0], 'sillaPata', { g: [-35, 0, 0], parte: 6 }));
  return p;
}
// el carrito de la compra de los micropagos: la cesta de rejilla, el asa roja y cuatro ruedecitas
function chasisCarrito() {
  const p = [];
  for (const [x, y] of [[-2.9, -3.9], [2.9, -3.9], [-2.6, 4.2], [2.6, 4.2]]) p.push(ESF([x, y, 0.8], [0.8, 0.8, 0.8], 'rueda', { parte: 1 }), BLOQUE([x, y, 1.6], [0.2, 0.2, 0.6], 'rejilla', { parte: 1 }));
  p.push(BLOQUE([0, 0.2, 2.3], [3.1, 4.6, 0.2], 'rejilla', { parte: 2 }));
  for (const s of [-1, 1]) { p.push(BLOQUE([s * 3.1, 0.2, 4.0], [0.12, 4.6, 1.7], 'cesta', { parte: 3 })); for (let y = -3.5; y <= 4; y += 1.5) p.push(BLOQUE([s * 3.15, y, 4.0], [0.1, 0.12, 1.7], 'rejilla', { parte: 3 })); p.push(BLOQUE([s * 3.15, 0.2, 5.6], [0.14, 4.7, 0.14], 'rejilla', { parte: 3 })); }
  p.push(BLOQUE([0, 4.8, 4.0], [3.1, 0.12, 1.7], 'cesta', { parte: 3 }), BLOQUE([0, 4.85, 5.6], [3.2, 0.14, 0.14], 'rejilla', { parte: 3 }));
  p.push(BLOQUE([0, -4.4, 4.0], [3.1, 0.12, 1.7], 'cesta', { parte: 3 }), BLOQUE([0, -5.4, 6.4], [3.0, 0.35, 0.35], 'asa', { parte: 4 }));
  for (const s of [-1, 1]) p.push(BLOQUE([s * 2.8, -4.9, 5.4], [0.15, 0.6, 1.2], 'rejilla', { g: [30, 0, 0], parte: 4 }));
  p.push(BLOQUE([0, 4.95, 3.6], [1.5, 0.08, 0.6], 'precio', { parte: 3 }));       // la etiqueta del precio, delante
  p.push(CONO([0, 2.15, 3.75], [0.95, 0.95, 0.16], 'rueda', { g: [0, 62, 0], parte: 6 }));
  return p;
}
const MATS_CHASIS = { sillaOro: { c: '#ffcb3d', brillo: true }, sillaCuero: '#c98a1a', sillaPata: { c: '#9aa5ba', brillo: true }, rejilla: { c: '#c3cbe0', brillo: true }, cesta: { c: '#c3cbe0', fuerza: 0.6 }, asa: '#ff3348', precio: { c: '#ffe14d', plano: true } };
// CrazyBunny CEO: traje con corbata, gafas de sol, sin capa y con su maletín de billetes al lado
function aspectoCeo(piezas) {
  const p = piezas.filter(q => q.parte !== 12).map(q => (q.m === 'pelo' && (q.parte === 10 || (q.parte === 11 && q.r[1] > 1)) ? Object.assign({}, q, { m: 'traje' }) : q));
  p.push(BLOQUE([0, 0.38, 5.6], [0.75, 0.2, 1.0], 'camisa', { parte: 10 }), BLOQUE([0, 0.56, 5.4], [0.3, 0.1, 0.95], 'corbata', { parte: 10 }));
  p.push(BLOQUE([-1.28, 2.05, 9.05], [1.0, 0.2, 0.55], 'gafas', { parte: 24 }), BLOQUE([1.32, 2.05, 9.1], [1.0, 0.2, 0.55], 'gafas', { parte: 24 }), BLOQUE([0, 2.05, 9.2], [2.6, 0.16, 0.13], 'gafas', { parte: 24 }));
  p.push(BLOQUE([3.6, -1.2, 4.3], [0.55, 1.5, 1.05], 'maletin', { parte: 14 }), BLOQUE([3.66, -1.2, 4.3], [0.55, 0.5, 0.18], 'dinero', { parte: 14 }), BLOQUE([3.6, -1.2, 5.5], [0.2, 0.6, 0.18], 'gafas', { parte: 14 }));
  return p;
}
const MATS_CEO = { traje: '#2b2d3a', camisa: '#ffffff', corbata: '#ff3348', gafas: { c: '#1c1028', brillo: true }, maletin: '#5b3a26', dinero: '#5ef27a' };

// la figura del jugador (con lo que lleva puesto); sin nada puesto es la de siempre
const llevaPara = id => { const L = {}; for (const [t] of TIPOS_COS) { const c = llevaCos(t); if (c && sirveA(c, id)) L[t] = c; } return L; };
function claveJugador(id) { const L = llevaPara(id); return [id, L.ruedas, L.pintura, L.kart, L.skin].map(c => (c && c.id) || c || '').join('|'); }
function figuraCon(id, L) {
  const m = MODELOS[id](); let piezas = m.piezas; const mats = Object.assign({}, m.mats);
  if (L.ruedas) { mats.rueda = { c: L.ruedas.c[0], s: mezcla(L.ruedas.c[0], '#000000', 0.5), l: mezcla(L.ruedas.c[0], '#ffffff', 0.3) }; mats.llanta = { c: L.ruedas.c[1], brillo: true }; }
  if (L.pintura) { mats.kart = L.pintura.brillo ? { c: L.pintura.c[0], brillo: true } : L.pintura.c[0]; mats.raya = L.pintura.c[1]; }
  if (L.skin && L.skin.id === 'skin-ceo-bunny') { piezas = aspectoCeo(piezas); Object.assign(mats, MATS_CEO); }
  if (L.kart) { piezas = piezas.filter(q => q.parte > 7).concat(L.kart.id === 'kart-silla' ? chasisSilla() : chasisCarrito()); Object.assign(mats, MATS_CHASIS); }
  return new Figura({ ...CAJA_KART, piezas, mats });
}
function figuraJugador(id) {
  const k = claveJugador(id);
  if (k === id + '||||') return figuraDe(id);
  return FIGURAS[k] || (FIGURAS[k] = figuraCon(id, llevaPara(id)));
}
// para enseñar un cosmético en la tienda: el kart del piloto elegido con eso puesto (y lo demás que ya lleve)
function figuraPrueba(id, cos) {
  const L = llevaPara(id); if (cos && sirveA(cos, id) && cos.tipo !== 'humo' && cos.tipo !== 'titulo') L[cos.tipo] = cos;
  const k = [id, L.ruedas, L.pintura, L.kart, L.skin].map(c => (c && c.id) || '').join('|');
  if (k === id + '||||') return figuraDe(id);
  return FIGURAS[k] || (FIGURAS[k] = figuraCon(id, L));
}
// las fotos del kart del jugador, a la cola de la carga (la pantalla de carga espera a que estén)
function encolaJugador() {
  const f = figuraJugador(JUGABLES[PANT.piloto].id);
  if (f !== figuraDe(JUGABLES[PANT.piloto].id)) for (let n = 0; n <= 13; n++) COLA_FOTOS.unshift([f, n]);
  if (CAL === 2) for (const n of [-4, -5, -6]) COLA_FOTOS.unshift([f, n]);      // en HD, las grandes del tuyo (siempre lo tienes delante)
  encolaFotosDeRivales();
}

// ---------- el humo del derrape (sin chispas todavía: las azules y naranjas no cambian, que avisan del miniturbo) ----------
function colorHumo(k) {
  if (k.humoCos) return colorHumoDeRival(k);
  const h = k.esJugador ? llevaCos('humo') : null;
  if (!h) return '#e8e4da';
  if (h.c === 'arcoiris') return ['#ff5c8a', '#ffcb3d', '#5ef27a', '#22e3ff', '#c35cff'][Math.floor(RELOJ * 12) % 5];
  return Math.random() < 0.5 ? h.c[0] : h.c[1];
}

// ---------- fotos para las pantallas en grande (tienda, pase, premios): dibujos a cuadraditos que el HTML amplía sin suavizar ----------
const FOTOS = {};
const aUrl = c => c.toDataURL('image/png');
// un dibujo a partir de filas de letras (cada letra, un color)
function pixelArte(filas, col) {
  const [c, x] = lienzo(filas[0].length, filas.length);
  filas.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (col[f[i]]) { x.fillStyle = col[f[i]]; x.fillRect(i, j, 1, 1); } });
  return c;
}
const ARTE_ORO = ['...oooooo...', '..oAAAAAAo..', '.oAABBBBAAo.', 'oAABAAAABAAo', 'oABAAAAAABAo', 'oABAAAAAABAo', 'oABAAAAAABAo', 'oABAAAAAABAo', 'oAABAAAABAAo', '.oAABBBBAAo.', '..oAAAAAAo..', '...oooooo...'];
const ARTE_GEMA = ['..oooooooo..', '.oBBCBBCBBo.', 'oBBCCBBCCBBo', 'oAAAAAAAAAAo', '.oAAABBAAAo.', '..oAABBAAo..', '...oAAAAo...', '....oAAo....', '.....oo.....'];
const COL_ORO = { o: '#1c1028', A: '#ffcb3d', B: '#fff3a0' }, COL_GEMA = { o: '#1c1028', A: '#c35cff', B: '#ff9af0', C: '#ffffff' };
function fotoIcono(t) { return FOTOS['ico-' + t] || (FOTOS['ico-' + t] = aUrl(t === 'oro' ? pixelArte(ARTE_ORO, COL_ORO) : pixelArte(ARTE_GEMA, COL_GEMA))); }
// un montón de gemas o de oro (para los packs y los premios grandes): n del 1 al 6
function fotoMonton(t, n) {
  const k = 'mon-' + t + n; if (FOTOS[k]) return FOTOS[k];
  const [c, x] = lienzo(40, 30), ic = t === 'oro' ? pixelArte(ARTE_ORO, COL_ORO) : pixelArte(ARTE_GEMA, COL_GEMA);
  const sitio = [[14, 16], [6, 18], [22, 18], [10, 9], [18, 9], [14, 2]];
  for (let i = Math.min(6, n) - 1; i >= 0; i--) x.drawImage(ic, sitio[i][0], sitio[i][1]);
  return (FOTOS[k] = aUrl(c));
}
// la placa de un título, con la letra del juego
function fotoTitulo(c) {
  const k = 'tit-' + c.id + IDIOMA_K; if (FOTOS[k]) return FOTOS[k];
  const [cv2, x] = lienzo(96, 56), ls = conLetraPixel(() => lineas(tr(c.nombre), 80)).slice(0, 2);
  x.fillStyle = '#1c1028'; x.fillRect(4, 10, 88, 36); x.fillStyle = '#b3870a'; x.fillRect(5, 11, 86, 34); x.fillStyle = '#ffcb3d'; x.fillRect(6, 12, 84, 31);
  x.fillStyle = '#fff3a0'; x.fillRect(6, 12, 84, 2); x.fillStyle = '#1c1028'; x.fillRect(10, 16, 2, 2); x.fillRect(84, 16, 2, 2); x.fillRect(10, 38, 2, 2); x.fillRect(84, 38, 2, 2);
  ls.forEach((l, i) => escribePx(x, l, 48, 28 - ls.length * 5 + i * 10, '#3b2410', null, 'centro'));
  return (FOTOS[k] = aUrl(cv2));
}
// un kart con lo que sea puesto, en tres cuartos (o de espaldas, para el humo)
function pintaKartCon(x, fig, cx, cy, esc, ang, humo, t = 0) {
  x.fillStyle = 'rgba(20,10,34,0.35)'; x.beginPath(); x.ellipse(cx, cy, 13 * esc / BASE_KART, 4 * esc / BASE_KART, 0, 0, TAU); x.fill();
  if (humo) for (let i = 0; i < 14; i++) {
    const f = ((i / 14) + t) % 1, s = Math.round((2 + f * 4) * esc / BASE_KART);
    x.fillStyle = humo.c === 'arcoiris' ? ['#ff5c8a', '#ffcb3d', '#5ef27a', '#22e3ff', '#c35cff'][i % 5] : humo.c[i & 1];
    x.globalAlpha = 1 - f * 0.6; x.fillRect(Math.round(cx + (i & 1 ? 1 : -1) * (6 + f * 16) * esc / BASE_KART - s / 2), Math.round(cy - 2 - f * 22 * esc / BASE_KART), s, s); x.globalAlpha = 1;
  }
  fig.pinta(x, Math.round(cx), Math.round(cy), esc, BASE_KART, ang);
}
function fotoCos(c, pil) {
  if (c.tipo === 'titulo') return fotoTitulo(c);
  const id = c.solo || pil, k = 'cos-' + c.id + '-' + id; if (FOTOS[k]) return FOTOS[k];
  const [cv2, x] = lienzo(96, 72), humo = c.tipo === 'humo' ? c : null;
  pintaKartCon(x, figuraPrueba(id, c), 48, 64, BASE_KART * 1.05, humo ? Math.PI * 0.08 : Math.PI - 0.75, humo);
  return (FOTOS[k] = aUrl(cv2));
}
function fotoPiloto(id) { const k = 'pil-' + id + claveJugador(id); if (FOTOS[k]) return FOTOS[k]; const [cv2, x] = lienzo(48, 48); figuraJugador(id).pinta(x, 24, 44, BASE_KART * 0.72, BASE_KART, Math.PI); return (FOTOS[k] = aUrl(cv2)); }
// un premio (de la ventana de premios o del pase) → su foto y su texto
function fotoPremio(l, pil) { return l.cos ? fotoCos(COS[l.cos], pil) : l.ico === 'oro' ? fotoMonton('oro', 3) : l.ico === 'gema' ? fotoMonton('gema', 3) : l.ico === 'xp' ? fotoXp() : null; }
// la estrella verde de la XP del pase
function fotoXp() { return FOTOS.xp || (FOTOS.xp = aUrl(pixelArte(['.....oo.....', '....oAAo....', '....oABo....', 'oooooABooooo', 'oAAAAABBAAAo', '.oAAAAABAAo.', '..oAAAAAAo..', '..oAAooAAo..', '.oAAo..oAAo.', '.ooo....ooo.'], { o: '#1c1028', A: '#5ef27a', B: '#c8ffd0' }))); }

;
// Fans of Karts · LAS PANTALLAS EN GRANDE (HTML encima del juego): lo común a la tienda, el pase y las ventanas de premio. Cómo se
// crean, el monedero, los iconos de candado y hecho, moverse con teclado o mando (flechas, Intro y Esc/B) y la ventana de premios.
'use strict';

// crear un trozo de HTML: el('div.clase', { atributos }, hijos…). Los textos van tal cual (sin traducir: se traduce antes).
function el(tag, at = {}, ...hijos) {
  const [t, ...cl] = tag.split('.'), e = document.createElement(t);
  if (cl.length) e.className = cl.join(' ');
  for (const [k, v] of Object.entries(at)) { if (v == null || v === false) continue; if (k === 'on') e.onclick = ev => { ev.stopPropagation(); play('select'); v(ev); }; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const h of hijos.flat()) if (h != null && h !== false) e.append(h instanceof Node ? h : document.createTextNode(String(h)));
  return e;
}
const img = (src, cl = 'kt-px') => el('img.' + cl, { src, alt: '', draggable: 'false' });
// candado y marca de hecho, dibujados (contorno grueso, como el resto de la serie)
const SVG_CANDADO = '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#20102c" stroke-width="5"/><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#ffcb3d" stroke-width="2.5"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffcb3d" stroke="#20102c" stroke-width="2.5"/><rect x="11" y="14" width="2.4" height="4" fill="#20102c"/></svg>';
const SVG_HECHO = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#5ef27a" stroke="#20102c" stroke-width="2.5"/><path d="M6.5 12.5l3.6 3.6 7.4-7.6" fill="none" stroke="#20102c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const marca = svg => el('span.kt-marca', { html: svg });

// el monedero: oro y gemas (tocarlo lleva a las gemas de la tienda)
function chipsMonedero() {
  return el('div.kt-wallet', {},
    el('button.kt-chip.oro', { 'data-k': 1, 'aria-label': tr('ORO'), on: () => abreTienda('destacado') }, img(fotoIcono('oro')), String(SAVE.oro)),
    el('button.kt-chip.gema', { 'data-k': 1, 'aria-label': tr('GEMAS'), on: () => abreTienda('gemas') }, img(fotoIcono('gema')), String(SAVE.gemas)));
}
// una pantalla entera (tienda o pase): cabecera con VOLVER, el título y el monedero
function cabecera(titulo, volver) {
  return el('header.kt-head', {}, el('button.kt-back', { 'data-k': 1, on: volver }, tr('VOLVER')), el('h2.kt-d.ol', {}, tr(titulo)), chipsMonedero());
}

// ---------- moverse con teclado o mando por lo que haya en pantalla (lo que lleve data-k) ----------
const NAV = { i: 0, raiz: null };
function navega(raiz, atras) {
  if (NAV.raiz !== raiz) { NAV.raiz = raiz; NAV.i = -1; }
  const t = UI.tecla; UI.tecla = null; UI.toque = null;
  if (!t) return;
  const todos = [...raiz.querySelectorAll('[data-k]')].filter(e => e.offsetParent !== null);
  if (t === 'atras') { play('tick'); atras(); return; }
  if (!todos.length) return;
  if (t === 'ok') { const e = todos[NAV.i]; if (e) e.click(); else { NAV.i = 0; marcaFoco(todos); } return; }
  const d = t === 'izq' || t === 'arr' ? -1 : 1;
  NAV.i = NAV.i < 0 ? 0 : (NAV.i + d + todos.length) % todos.length; play('tick');
  marcaFoco(todos);
}
function marcaFoco(todos) {
  todos.forEach((e, i) => e.classList.toggle('kt-foco', i === NAV.i));
  const e = todos[NAV.i]; if (e) e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
// mientras haya una pantalla en grande abierta, el lienzo de debajo no hace nada
function calmaLienzo() { PANT.acciones.length = 0; PANT.rects.length = 0; PANT.directas.length = 0; UI.toque = null; }

// ---------- la ventana de premios: ¡DESBLOQUEADO!, nivel del pase, el obsequio del CEO… (una detrás de otra) ----------
let CAJA_PREMIO = null, PREMIO_VISTO = null;
function pintaPremios() {
  const p = KPREMIOS[0];
  if (!p) { if (CAJA_PREMIO) { CAJA_PREMIO.remove(); CAJA_PREMIO = null; PREMIO_VISTO = null; } return false; }
  if (PREMIO_VISTO !== p) {
    PREMIO_VISTO = p; if (CAJA_PREMIO) CAJA_PREMIO.remove();
    const cierra = () => { KPREMIOS.shift(); };
    const anchos = p.lineas.length > 3 || p.lineas.some(l => !fotoPremio(l, 'bunny'));
    CAJA_PREMIO = el('section.kt-modal', { role: 'dialog' }, el('div.kt-premio', {},
      el('h3.kt-d.ol', { style: 'color:' + p.color }, tr(p.titulo)),
      p.caja ? el('div.kt-sub', {}, tr('Siempre trae lo mismo: cero sorpresas.')) : null,
      el('div.kt-premios', {}, p.lineas.map(l => el('div.kt-pr' + (anchos ? '.ancho' : ''), {}, fotoPremio(l, JUGABLES[PANT.piloto].id) ? img(fotoPremio(l, JUGABLES[PANT.piloto].id)) : null, el('span', {}, l.txt)))),
      el('button.kt-btn.ancho' + (p.color === '#5ef27a' ? '.verde' : p.color === '#ff5cf0' ? '.gema' : '.oro'), { 'data-k': 1, on: cierra }, tr('¡VALE!'))));
    document.body.appendChild(CAJA_PREMIO); play('levelup');
  }
  calmaLienzo();
  navega(CAJA_PREMIO, () => KPREMIOS.shift());
  return true;
}

// ---------- el monedero del menú principal (en HTML, para que se lea bien) ----------
const MONEDERO = el('div', { id: 'kt-monedero', hidden: true }); document.body.appendChild(MONEDERO);
let MONEDERO_VISTO = '';
function monederoVista() {
  const ver = ['titulo', 'piloto', 'mundo', 'pista'].includes(PANT.id) && !KPREMIOS.length;
  MONEDERO.hidden = !ver; if (!ver) return;
  const k = SAVE.oro + '|' + SAVE.gemas;
  if (k !== MONEDERO_VISTO) { MONEDERO_VISTO = k; MONEDERO.replaceChildren(...chipsMonedero().children); }
}

;
// Fans of Karts · LA TIENDA, en grande (HTML encima del juego). Pestañas: Destacado (VIP, pase, gemas, ofertas y premios de CEO),
// Karts, Pilotos, Humo, Ruedas, Pintura, Títulos, Gemas y VIP. Cada cosa es una tarjeta con su foto y una etiqueta que dice para quién
// es («PARA TODOS TUS PILOTOS» o «SOLO CRAZYBUNNY»); al tocarla se abre su ficha: el kart girando con eso puesto, qué es, para quién,
// cómo se consigue y el botón de comprar o ponérselo. Las gemas y la VIP son de prueba: el prototipo no cobra nada.
'use strict';

const TABS_TIENDA = [['destacado', 'DESTACADO'], ['kart', 'KARTS'], ['skin', 'PILOTOS'], ['humo', 'HUMO'], ['ruedas', 'RUEDAS'], ['pintura', 'PINTURA'], ['titulo', 'TÍTULOS'], ['gemas', 'GEMAS'], ['vip', 'VIP']];
const INTRO_TIENDA = {
  kart: 'Cambia el kart entero por otro vehículo. <b>Vale para todos tus pilotos.</b> Solo se ve: corre igual.',
  skin: 'Ropa nueva para un piloto. <b>Cada aspecto es solo de su piloto.</b>',
  humo: 'El humo que sueltan las ruedas al derrapar. <b>Vale para todos tus pilotos.</b> Las chispas azules y naranjas del miniturbo no cambian.',
  ruedas: 'Ruedas y llantas de otro color. <b>Vale para todos tus pilotos.</b>',
  pintura: 'El color de la carrocería. <b>Vale para todos tus pilotos.</b>',
  titulo: 'Una frase de presentación que sale con tu piloto. <b>Es para tu perfil.</b>',
  gemas: 'Las gemas sirven para el pase premium y las cosas más vistosas. <b>Prototipo: no se cobra nada.</b>',
};
const QUE_ES = { kart: 'Otro vehículo en lugar del kart.', skin: 'Ropa nueva para el piloto.', humo: 'El humo de las ruedas al derrapar.', ruedas: 'El color de ruedas y llantas.', pintura: 'El color de la carrocería.', titulo: 'Una frase que sale con tu piloto.' };
const TK = { tab: 'destacado', ficha: null, pil: 0, aviso: '', caja: null, modal: null, lienzo: null, hecho: '' };

function abreTienda(tab) { if (tab) TK.tab = tab; TK.ficha = null; TK.hecho = ''; TK.pil = PANT.piloto; ve('tienda'); }
const paraQuien = c => c.solo ? trf('SOLO %1', tr(PILOTO[c.solo].nombre).toUpperCase()) : c.tipo === 'titulo' ? tr('PARA TU PERFIL') : tr('PARA TODOS TUS PILOTOS');
const origen = c => (c.de === 'ceo' ? 'ceo' : c.de === 'pase' ? 'pase' : c.de === 'vip' ? 'vip' : '');

// ---------- una tarjeta ----------
const CINTA_DE_ORIGEN = { ceo: ['ceo', 'PREMIO CEO'], pase: ['pase', 'PASE'], vip: ['vip', 'VIP'] };
function cintaDeTarjeta(tengo, puesto, o) { return puesto ? ['puesto', 'LO LLEVAS'] : tengo ? ['tuyo', 'ES TUYO'] : CINTA_DE_ORIGEN[o] || null; }
function pieDeTarjeta(c, tengo, puesto) {
  if (tengo) return el('span.kt-btn' + (puesto ? '.hecho' : '.verde'), {}, tr(puesto ? 'PUESTO' : 'PONÉRMELO'));
  if (c.de === 'tienda') return el('span.kt-btn' + (c.gemas ? '.gema' : ''), {}, img(fotoIcono(c.gemas ? 'gema' : 'oro')), String(c.oro || c.gemas));
  return el('span.kt-btn.gris', {}, tr('CÓMO SE CONSIGUE'));
}
function tarjetaCos(c) {
  const tengo = tieneCos(c.id), puesto = tengo && SAVE.lleva[c.tipo] === c.id, o = origen(c);
  const cinta = cintaDeTarjeta(tengo, puesto, o), pie = pieDeTarjeta(c, tengo, puesto);
  return el('button.kt-card' + (o ? '.r-' + o : ''), { 'data-k': 1, on: () => abreFicha(c.id) },
    cinta ? el('span.kt-ribbon.' + cinta[0], {}, tr(cinta[1])) : null,
    el('div.kt-foto', {}, img(fotoCos(c, JUGABLES[TK.pil].id))),
    el('div.kt-info', {}, el('div.kt-name.ol', {}, tr(c.nombre)), el('span.kt-tag' + (c.solo ? '.solo' : ''), {}, paraQuien(c)), pie));
}
function banner(cl, foto, titulo, texto, boton, accion) {
  return el('button.kt-banner.' + cl, { 'data-k': 1, on: accion }, img(foto), el('div', {}, el('h3.ol', {}, tr(titulo)), el('p', {}, tr(texto)), el('span.kt-btn' + (cl === 'vip' ? '.oro' : cl === 'gema' ? '.gema' : cl === 'pase' ? '.verde' : '.oro'), {}, tr(boton))));
}

// ---------- el cuerpo de cada pestaña ----------
function cuerpoTienda() {
  const t = TK.tab, w = el('div.kt-wrap');
  if (t === 'destacado') {
    w.append(el('div.kt-banners', {},
      banner('vip', fotoCos(COS['pintura-vip'], 'bunny'), 'LICENCIA VIP', '+50 % de oro en cada carrera, pintura dorada y título. Para siempre (o hasta que la canceles).', SAVE.vip ? 'YA ERES VIP' : 'VER LA LICENCIA', () => { TK.tab = 'vip'; pintaTiendaHtml(); }),
      banner('pase', fotoCos(COS['kart-carrito'], 'bunny'), 'PASE DE TEMPORADA', trf('Nivel %1 de %2. Sube corriendo y cobra premios en cada nivel.', nivelPase(), KPASE.length), 'IR AL PASE', () => ve('pase')),
      banner('gema', fotoMonton('gema', 6), 'GEMAS', 'Para el pase premium y lo más vistoso. En el prototipo, gratis.', 'VER PACKS', () => { TK.tab = 'gemas'; pintaTiendaHtml(); }),
      banner('ceo', fotoCos(COS['kart-silla'], 'bunny'), 'PREMIOS DE CEO', 'Gana en nivel CEO: título, modo espejo, silla dorada y CrazyBunny con traje.', 'VER PREMIOS', () => { TK.tab = 'kart'; pintaTiendaHtml(); })));
    w.append(el('div.kt-h3.ol', {}, tr('OFERTAS DE HOY')), el('div.kt-grid', {}, ['humo-arcoiris', 'pintura-cromo', 'ruedas-neon', 'humo-rosa', 'pintura-negra', 'titulo-derrape'].map(id => tarjetaCos(COS[id]))));
    w.append(el('div.kt-h3.ol', {}, tr('PREMIOS DE CEO')), el('div.kt-grid', {}, KCOS.filter(c => c.de === 'ceo').map(tarjetaCos)));
  } else if (t === 'gemas') {
    w.append(el('div.kt-intro', { html: tr(INTRO_TIENDA.gemas) }));
    w.append(el('div.kt-grid', {}, PACKS_GEMAS.map((p, i) => el('button.kt-card.r-gema', { 'data-k': 1, on: () => { compraGemas(i); pintaTiendaHtml(); } },
      el('div.kt-foto', {}, img(fotoMonton('gema', [2, 4, 6][i]))),
      el('div.kt-info', {}, el('div.kt-name.ol', {}, tr(p.nombre)), el('span.kt-tag', {}, p.n + ' ' + tr('GEMAS')), el('span.kt-btn.gema', {}, p.precio + ' · ' + tr('GRATIS EN EL PROTOTIPO')))))));
  } else if (t === 'vip') {
    const ventajas = [['oro', '+50 % de oro en cada carrera'], ['kart', 'Pintura Licencia dorada para todos tus karts'], ['titulo', 'Título Piloto con licencia'], ['marco', 'Tu nombre con marco dorado en los resultados'], ['gema', 'En la versión de tienda: PvP sin límite y sin anuncios']];
    w.append(el('div.kt-banners', {}, el('div.kt-banner.vip', {}, img(fotoCos(COS['pintura-vip'], JUGABLES[TK.pil].id)), el('div', {}, el('h3.ol', {}, tr('LICENCIA DE PILOTO VIP')), el('p', {}, tr('4,99 € al mes en la versión de tienda. Aquí, de prueba y gratis.'))))));
    w.append(el('div.kt-datos', {}, ventajas.map(([ic, t2]) => el('div.kt-dato', { style: 'grid-template-columns:44px 1fr;align-items:center' }, img(ic === 'kart' ? fotoCos(COS['pintura-vip'], JUGABLES[TK.pil].id) : ic === 'titulo' ? fotoTitulo(COS['titulo-vip']) : ic === 'marco' ? fotoMonton('oro', 1) : fotoIcono(ic)), tr(t2)))));
    w.append(el('p.kt-intro', {}, tr(SAVE.vip ? 'Tienes la licencia. Cancelar es gratis; encontrar el botón, en la versión de verdad, ya no tanto.' : 'Solo es estética y oro extra: online nadie corre más por pagar.')));
    w.append(el('button.kt-btn.ancho' + (SAVE.vip ? '.rojo' : '.oro'), { 'data-k': 1, on: () => { cambiaVip(); pintaTiendaHtml(); } }, tr(SAVE.vip ? 'CANCELAR LICENCIA' : 'PROBAR GRATIS')));
  } else {
    w.append(el('div.kt-intro', { html: tr(INTRO_TIENDA[t]) }));
    w.append(el('div.kt-grid', {}, KCOS.filter(c => c.tipo === t).map(tarjetaCos)));
  }
  return w;
}

// ---------- la pantalla entera ----------
function pintaTiendaHtml() {
  if (!TK.caja) { TK.caja = el('section.kt-scr', { id: 'kt-tienda' }); document.body.appendChild(TK.caja); }
  const scroll = TK.caja.querySelector('.kt-body'), arriba = scroll && TK.hecho === TK.tab ? scroll.scrollTop : 0;
  TK.caja.replaceChildren(
    cabecera('TIENDA', () => ve('titulo')),
    el('nav.kt-tabs', {}, TABS_TIENDA.map(([id, n]) => el('button.kt-tab' + (id === 'gemas' ? '.gema' : id === 'vip' ? '.vip' : ''), { 'data-k': 1, 'aria-pressed': String(TK.tab === id), on: () => { TK.tab = id; pintaTiendaHtml(); } }, tr(n)))),
    el('main.kt-body', {}, cuerpoTienda()));
  TK.caja.hidden = false; TK.caja.querySelector('.kt-body').scrollTop = arriba; TK.hecho = TK.tab;
  const sel = TK.caja.querySelector('.kt-tab[aria-pressed="true"]'); if (sel) sel.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  NAV.raiz = null;
}

// ---------- la ficha de un cosmético ----------
function abreFicha(id) { TK.ficha = id; TK.aviso = ''; const c = COS[id]; if (c.solo) TK.pil = JUGABLES.findIndex(p => p.id === c.solo); pintaFicha(); }
function cierraFicha() { TK.ficha = null; if (TK.modal) { TK.modal.remove(); TK.modal = null; } if (PANT.id === 'tienda') pintaTiendaHtml(); else if (PANT.id === 'pase') pintaPaseHtml(); }
// el botón de la ficha: ponerlo o quitarlo si es tuyo, comprarlo si está en la tienda, o entender cómo se consigue
function accionDeFicha(c, tengo, puesto) {
  if (tengo) return el('button.kt-btn' + (puesto ? '.rojo' : '.verde'), { 'data-k': 1, on: () => { ponCos(c.id); if (PANT.id === 'tienda') pintaTiendaHtml(); pintaFicha(); } }, tr(puesto ? 'QUITÁRMELO' : 'PONÉRMELO'));
  if (c.de === 'tienda') return el('button.kt-btn' + (c.gemas ? '.gema' : ''), { 'data-k': 1, on: () => compraDesdeFicha(c) }, tr('COMPRAR'), img(fotoIcono(c.gemas ? 'gema' : 'oro')), String(c.oro || c.gemas));
  return el('button.kt-btn.gris', { 'data-k': 1, on: cierraFicha }, tr('ENTENDIDO'));
}
function compraDesdeFicha(c) {
  const r = compraCos(c.id); TK.aviso = r === true ? '' : tr(r || '');
  if (r !== true) play('deny'); else if (PANT.id === 'tienda') pintaTiendaHtml();
  pintaFicha();
}
function datosDeFicha(c, tengo, puesto) {
  const precio = () => (c.oro ? c.oro + ' ' + tr('ORO') : c.gemas + ' ' + tr('GEMAS'));
  const [titulo, valor] = tengo ? ['ES TUYO', tr(puesto ? 'Lo llevas puesto.' : 'Póntelo cuando quieras.')] : c.de === 'tienda' ? ['PRECIO', precio()] : ['CÓMO SE CONSIGUE', comoCos(c)];
  return [['QUÉ ES', tr(QUE_ES[c.tipo])], ['PARA QUIÉN', paraQuien(c)], [titulo, valor], ['¿CORRE MÁS?', tr('No. Solo se ve: online, todos iguales.')]];
}
function selectorDePilotos(c) {
  return c.tipo !== 'titulo' && !c.solo ? el('div.kt-pilotos', {}, JUGABLES.map((p, i) => el('button.kt-pil', { 'data-k': 1, 'aria-pressed': String(i === TK.pil), 'aria-label': tr(p.nombre), on: () => { TK.pil = i; PANT.piloto = i; pintaFicha(); } }, img(fotoPiloto(p.id))))) : null;
}
function pintaFicha() {
  const c = COS[TK.ficha]; if (!c) return;
  const tengo = tieneCos(c.id), puesto = tengo && SAVE.lleva[c.tipo] === c.id, pil = JUGABLES[TK.pil];
  if (TK.modal) TK.modal.remove();
  TK.lienzo = lienzo(160, 110);
  const vale = sirveA(c, pil.id), accion = accionDeFicha(c, tengo, puesto), datos = datosDeFicha(c, tengo, puesto);
  TK.modal = el('section.kt-modal', { role: 'dialog', on: e => { if (e.target === TK.modal) cierraFicha(); } }, el('div.kt-ficha', {},
    el('h3.kt-d.ol', {}, tr(c.nombre)),
    el('div.kt-lado', {},      // con el móvil tumbado, la vista a la izquierda y los datos a la derecha
      el('div.kt-col', {}, el('div.kt-vista', {}, TK.lienzo[0]), selectorDePilotos(c),
        !vale ? el('div.kt-aviso', {}, trf('Solo lo puede llevar %1.', tr(PILOTO[c.solo].nombre))) : null),
      el('div.kt-col', {}, el('div.kt-datos', {}, datos.map(([k, v]) => el('div.kt-dato', {}, el('b', {}, tr(k)), el('span', {}, v)))),
        TK.aviso ? el('div.kt-aviso', {}, TK.aviso) : null,
        el('div.kt-acciones', {}, el('button.kt-btn.gris', { 'data-k': 1, on: cierraFicha }, tr('VOLVER')), accion)))));
  TK.lienzo[0].classList.add('kt-px');
  document.body.appendChild(TK.modal); NAV.raiz = null;
}
// el kart de la ficha, girando (cada fotograma)
function animaFicha() {
  if (!TK.modal || !TK.lienzo) return;
  const c = COS[TK.ficha], [cv2, x] = TK.lienzo; x.clearRect(0, 0, cv2.width, cv2.height);
  if (c.tipo === 'titulo') { const f = figuraJugador(JUGABLES[TK.pil].id); pintaKartCon(x, f, 80, 74, BASE_KART * 1.2, RELOJ * 1.2); escribePx(x, tr(JUGABLES[TK.pil].nombre), 80, 82, '#ffffff', '#1c1028', 'centro'); escribePx(x, tr(c.nombre), 80, 94, '#ffcb3d', '#1c1028', 'centro'); return; }
  const pil = c.solo || JUGABLES[TK.pil].id;
  pintaKartCon(x, figuraPrueba(pil, c), 80, 100, BASE_KART * 1.6, c.tipo === 'humo' ? Math.PI * 0.08 + Math.sin(RELOJ) * 0.4 : RELOJ * 1.1, c.tipo === 'humo' ? c : null, RELOJ * 0.8);
}

// cada fotograma, mientras se está en la tienda
function pantallaTienda() {
  paseo(14, 34); velo(0.4); calmaLienzo();
  if (!TK.caja || TK.caja.hidden || !TK.caja.isConnected) pintaTiendaHtml();
  if (KPREMIOS.length) return;
  animaFicha();
  if (TK.modal) navega(TK.modal, cierraFicha); else navega(TK.caja, () => ve('titulo'));
}
// al salir de la tienda o del pase, sus pantallas se quitan
function htmlKartsVista() {
  if (PANT.id !== 'tienda' && TK.caja && !TK.caja.hidden) TK.caja.hidden = true;
  if (PANT.id !== 'tienda' && PANT.id !== 'pase' && TK.modal) { TK.modal.remove(); TK.modal = null; TK.ficha = null; }
  if (PANT.id !== 'pase' && PK.caja && !PK.caja.hidden) PK.caja.hidden = true;
  monederoVista();
}
// lo que cambie el saldo (comprar, premios) vuelve a pintar la tienda o el pase
hook('cuenta', () => { if (PANT.id === 'tienda') pintaTiendaHtml(); });

;
// Fans of Karts · EL PASE DE TEMPORADA, en grande (HTML encima del juego): diez niveles que se suben con XP (cada carrera da algo; más
// si quedas arriba, en la contrarreloj y en el PvP). Cada nivel tiene su premio básico y su premio premium (el pase premium se compra
// con gemas); se cobran solos al subir. Abajo, los rangos de la liga online y sus premios al acabar la temporada.
'use strict';

const RANGOS = [
  { min: 0, nombre: 'RECLUTA', color: '#bdb6d6', premio: 10 }, { min: 1050, nombre: 'SUPERVISOR', color: '#5ef27a', premio: 25 },
  { min: 1150, nombre: 'DIRECTOR', color: '#22e3ff', premio: 50 }, { min: 1250, nombre: 'VICEPRESIDENTE', color: '#c35cff', premio: 100 },
  { min: 1400, nombre: 'CEO DE LA LIGA', color: '#ffcb3d', premio: 200 },
];
const rangoDe = puntos => { let r = RANGOS[0]; for (const x of RANGOS) if (puntos >= x.min) r = x; return r; };
const PK = { caja: null, aviso: '' };
const icono24 = t => { const i = img(fotoIcono(t)); i.style.cssText = 'width:24px;height:24px'; return i; };

// un premio del pase: su foto y su texto
function casillaPase(r, fila, i) {
  const ya = i < nivelPase(), cobrado = !!SAVE.cobrado[i + fila], bloq = fila === 'p' && !SAVE.premium;
  const txt = r.oro ? '+' + r.oro + ' ' + tr('ORO') : r.gemas ? '+' + r.gemas + ' ' + tr('GEMAS') : tr(COS[r.cos].nombre);
  const foto = r.cos ? fotoCos(COS[r.cos], JUGABLES[PANT.piloto].id) : fotoMonton(r.oro ? 'oro' : 'gema', r.oro ? Math.min(6, Math.ceil(r.oro / 100)) : Math.min(6, Math.ceil(r.gemas / 10)));
  return el((r.cos ? 'button' : 'div') + '.kt-rec' + (fila === 'p' ? '.p' : '') + (!ya || bloq ? '.apagado' : ''), r.cos ? { 'data-k': 1, on: () => abreFicha(r.cos) } : {},
    img(foto), el('span', {}, txt), cobrado ? marca(SVG_HECHO) : bloq ? marca(SVG_CANDADO) : null);
}
function pintaPaseHtml() {
  if (!PK.caja) { PK.caja = el('section.kt-scr', { id: 'kt-pase' }); document.body.appendChild(PK.caja); }
  const scroll = PK.caja.querySelector('.kt-body'), arriba = scroll ? scroll.scrollTop : 0;
  const nv = nivelPase(), N = KPASE.length, lleno = nv >= N, xp = SAVE.xp - nv * KECO.xpNivel;
  const w = el('div.kt-wrap', { style: 'max-width:640px' },
    el('div.kt-pase-top', {},
      el('div.kt-d.ol', { style: 'font-size:24px' }, tr('PASE DE TEMPORADA')),
      el('div.kt-temp', {}, trf('TEMPORADA %1: %2', KTEMP.n, tr(KTEMP.nombre)) + ' · ' + trf('QUEDAN %1 DÍAS', diasTemporada())),
      el('div.kt-nivel', {}, el('div.kt-num.ol', {}, String(nv)), el('div.kt-barra', {}, el('i', { style: 'width:' + (lleno ? 100 : xp / KECO.xpNivel * 100) + '%' }), el('span.ol', {}, lleno ? tr('PASE COMPLETO') : trf('%1 / %2 XP PARA EL NIVEL %3', xp, KECO.xpNivel, nv + 1)))),
      el('div', { style: 'font-weight:700;font-size:15px' }, tr('Cada carrera da XP: más si quedas arriba, en la contrarreloj y online.'))),
    !SAVE.premium ? el('div.kt-banners', {}, el('button.kt-banner.gema', { 'data-k': 1, on: () => { const r = compraPremium(); PK.aviso = r === true ? '' : tr(r); if (r !== true) play('deny'); pintaPaseHtml(); } },
      img(fotoCos(COS['kart-carrito'], JUGABLES[PANT.piloto].id)),
      el('div', {}, el('h3.ol', {}, tr('PASE PREMIUM')), el('p', {}, tr('Desbloquea la fila morada: más gemas y oro, el carrito de micropagos, la pintura de oro y más.')),
        el('span.kt-btn.gema', {}, tr('COMPRAR'), img(fotoIcono('gema')), String(KECO.premium))))) : null,
    PK.aviso ? el('div.kt-aviso', { style: 'margin:-4px 0 10px;text-align:center' }, PK.aviso) : null,
    el('div.kt-cols', {}, el('div', {}, tr('NIV.')), el('div', { style: 'color:#9ef07a' }, tr('BÁSICO')), el('div', { style: 'color:#f3a6ff' }, tr('PREMIUM'))),
    KPASE.map((n, i) => el('div.kt-fila', {}, el('div.kt-lv.ol' + (i < nv ? '.ya' : ''), {}, String(i + 1)), casillaPase(n.g, 'g', i), casillaPase(n.p, 'p', i))),
    el('div.kt-h3.ol', {}, tr('MISIONES ONLINE DE HOY')), misionesHtml(),
    el('div.kt-h3.ol', {}, tr('LIGA ONLINE: PREMIOS AL ACABAR LA TEMPORADA')),
    el('div.kt-liga', {}, [...RANGOS].reverse().map(r => el('div.kt-rango' + (rangoDe(SAVE.liga) === r ? '.yo' : ''), {},
      el('span.ol', { style: 'color:' + r.color }, tr(r.nombre) + (rangoDe(SAVE.liga) === r ? ' · ' + tr('TÚ') : '')), el('span.ol', { style: 'display:flex;align-items:center;gap:6px' }, icono24('gema'), String(r.premio))))),
    el('p', { style: 'font-weight:700;font-size:14px;color:var(--ink-dim);text-align:center' }, tr('Los rangos salen de tus puntos del PvP. Al acabar la temporada, el servidor te da las gemas de tu rango y los puntos se acercan a 1000.')));
  PK.caja.replaceChildren(cabecera('PASE', () => ve('titulo')), el('main.kt-body', {}, w));
  PK.caja.hidden = false; PK.caja.querySelector('.kt-body').scrollTop = arriba; NAV.raiz = null;
}
function pantallaPase() {
  paseo(14, 34); velo(0.4); calmaLienzo();
  if (!PK.caja || PK.caja.hidden) { PK.aviso = ''; pintaPaseHtml(); }
  if (KPREMIOS.length) return;
  animaFicha();
  if (TK.modal) navega(TK.modal, cierraFicha); else navega(PK.caja, () => ve('titulo'));
}

// después de cada carrera online: los puntos de liga (los da el servidor) y, si has ganado con más jugadores, el obsequio del CEO
function ligaTrasCarrera(r, jugadores) {
  if (!r || r.error) return;
  if (r.puntos != null) {
    const antes = rangoDe(SAVE.liga); SAVE.liga = r.puntos; const ahora = rangoDe(SAVE.liga);
    if (ahora.min > antes.min) avisaPremio('¡ASCENSO!', [{ ico: 'cos', txt: trf('Nuevo rango de liga: %1', tr(ahora.nombre)) }], ahora.color);
    guardaPartida();
  }
  if (r.puesto === 1 && jugadores >= 2 && !r.privada) obsequioCeo();      // en las salas con amigos no (se podría farmear con dos cuentas)
}

;
// Fans of Karts · LAS MISIONES ONLINE DE CADA DÍA y EL PREMIO DE LA TEMPORADA. Cada día tocan 3 misiones de la lista (salen de la fecha:
// iguales para todos ese día); se cuentan solas en las carreras online y se cobran al cumplirlas (oro y XP del pase). Se ven en el pase.
// La temporada la lleva el servidor (karts_temporada): al entrar en el PvP se pregunta una vez y, si acabó una con premio, se cobran las gemas.
'use strict';

const MISIONES = [
  { id: 'carreras', txt: 'Corre 3 carreras online', n: 3 },
  { id: 'gana', txt: 'Gana una carrera online', n: 1 },
  { id: 'podio', txt: 'Acaba 2 veces en el podio online', n: 2 },
  { id: 'objetos', txt: 'Usa 6 objetos en carreras online', n: 6 },
  { id: 'tocado', txt: 'Dale 3 veces a otro jugador con un objeto', n: 3 },
  { id: 'chat', txt: 'Manda un mensaje rápido', n: 1 },
  { id: 'amigos', txt: 'Juega una sala con amigos', n: 1 },
];
const PREMIO_MISION = { oro: 60, xp: 40 };
const MISION = {}; for (const m of MISIONES) MISION[m.id] = m;

function misionesHoy() {
  const hoy = new Date().toLocaleDateString('sv');      // AAAA-MM-DD en tu hora
  if (!SAVE.misiones || SAVE.misiones.dia !== hoy) {
    let h = 7; for (const c of hoy) h = (h * 31 + c.charCodeAt(0)) | 0;
    const az = azarDe(h), ids = MISIONES.map(m => m.id), lista = [];
    while (lista.length < 3) lista.push(ids.splice(Math.floor(az() * ids.length), 1)[0]);
    SAVE.misiones = { dia: hoy, lista: lista.map(id => ({ id, n: 0, hecha: false })) };
    guardaPartida();
  }
  return SAVE.misiones;
}
function misionSuma(id, cuanto = 1) {
  const m = misionesHoy().lista.find(x => x.id === id), def = MISION[id];
  if (!m || m.hecha || !def) return;
  m.n = Math.min(def.n, m.n + cuanto);
  if (m.n >= def.n) {
    m.hecha = true;
    const l = daPremio({ oro: PREMIO_MISION.oro }); darXp(PREMIO_MISION.xp);
    avisaPremio('¡MISIÓN CUMPLIDA!', [{ ico: 'cos', txt: tr(def.txt) }, l, { ico: 'xp', txt: '+' + PREMIO_MISION.xp + ' XP' }], '#5ef27a');
  }
  guardaPartida();
}
// usar un objeto en una carrera online cuenta para la misión (usaObjeto, en objetos.js, lo llama con lo que había antes de usarlo)
function misionUsaObjeto(k, C, antes, usos) {
  if (C.pvp && k.esJugador && antes && (k.objeto !== antes || k.usos !== usos)) misionSuma('objetos');
}
// para el pase: las tres de hoy
function misionesHtml() {
  const M = misionesHoy();
  return el('div.kt-misiones', {}, M.lista.map(m => {
    const d = MISION[m.id]; if (!d) return null;
    return el('div.kt-mision' + (m.hecha ? '.hecha' : ''), {},
      el('div', {}, el('b', {}, tr(d.txt)), el('div.kt-barra.mini', {}, el('i', { style: 'width:' + (m.n / d.n * 100) + '%' }), el('span.ol', {}, m.n + ' / ' + d.n))),
      el('div.kt-mision-premio.ol', {}, icono24('oro'), String(PREMIO_MISION.oro), ' · ' + PREMIO_MISION.xp + ' XP'),
      m.hecha ? marca(SVG_HECHO) : null);
  }));
}

// ---------- la temporada del servidor ----------
let TEMPORADA_VISTA = false;
function pvpTemporadaAlEntrar() {
  if (TEMPORADA_VISTA || KRED.esLocal() || !KRED.vinculada()) return;
  TEMPORADA_VISTA = true;
  KRED.red.temporada().then(r => {
    if (!r) return;
    if (r.fin) KTEMP.fin = String(r.fin).slice(0, 10);
    if (r.premio && r.premio.gemas > 0) {
      SAVE.gemas += r.premio.gemas; guardaPartida();
      avisaPremio('FIN DE TEMPORADA', [{ ico: 'gema', txt: '+' + r.premio.gemas + ' ' + tr('GEMAS') }, { ico: 'cos', txt: trf('Temporada %1: acabaste con %2 puntos.', r.premio.temporada, r.premio.puntos) }], '#ff5cf0');
    }
  }).catch(() => { TEMPORADA_VISTA = false; });
}

;
// Fans of Karts · LOS MODOS DE CADA PISTA: carrera normal, CONTRARRELOJ (tú solo, tres Hotfix y tus fantasmas: el de tu mejor tiempo y
// el del desarrollador de Microblizz) y ESPEJO o «Sede invertida» (la pista del revés: se pinta volteada y el volante va al contrario;
// se abre ganando una carrera en nivel CEO). Los fantasmas propios se guardan en este navegador (fok-fantasmas); los tiempos, en la partida.
'use strict';

const MODOS = ['normal', 'crono', 'espejo'];
const NOMBRE_MODO = { normal: 'CARRERA', crono: 'CONTRARRELOJ', espejo: 'ESPEJO' };
PANT.modo = (() => { const m = new URLSearchParams(location.search).get('modo'); return MODOS.includes(m) ? m : 'normal'; })();
// el espejo de una pista se abre quedando 1.º en ella; ganar en nivel CEO los abre todos
const espejoAbierto = d => !!SAVE.logros.espejo || !!(d && SAVE.espejo && SAVE.espejo[d.id]) || new URLSearchParams(location.search).get('modo') === 'espejo';
function cambiaModo() {
  let i = MODOS.indexOf(PANT.modo);
  do i = (i + 1) % MODOS.length; while (MODOS[i] === 'espejo' && !espejoAbierto(PISTAS[PANT.pista]));
  PANT.modo = MODOS[i];
}
// ¿qué toca en esta carrera? (se llama al prepararla)
function modoDeCarrera(C, def, pvp) {
  const tuto = def.mundo === 0;
  C.crono = !pvp && !COPA.activa && !tuto && PANT.modo === 'crono';
  C.espejo = !pvp && !tuto && PANT.modo === 'espejo' && espejoAbierto(def);
  C.fantasmas = []; C.graba = null; C.premiada = false; C.gana = null; C.cronoCerrado = false; C.crono_ = null;
  if (C.crono) {
    const yo = C.karts[C.karts.length - 1]; yo.objeto = 'hotfix'; yo.usos = 3;
    for (const c of PISTA.regalos) c.t = 1e9;        // en la contrarreloj no hay regalos
    C.graba = { pts: [], vueltas: [], ultima: 0, vuelta: 1 };
    const mio = leeFantasmas()[claveCrono(def)], dev = fantasmaDev(claveCrono(def));
    if (dev) C.fantasmas.push(dev);
    if (mio) C.fantasmas.push({ pts: mio.pts, hz: 20, t: mio.t, fig: figuraCon(mio.piloto, Object.fromEntries(Object.entries(mio.lleva || {}).filter(([, v]) => COS[v]).map(([k, v]) => [k, COS[v]]))), nombre: 'TU RÉCORD' });
    comenta(dev ? 'El fantasma del desarrollador lo grabó un becario un viernes a las 18:59.' : 'Contrarreloj: tú, la pista y tres Hotfix.');
  }
  if (C.espejo) comenta('Sede invertida: Microblizz ha montado la pista al revés para ahorrar en planos.');
}

// ---------- los fantasmas ----------
function leeFantasmas() { try { return JSON.parse(localStorage.getItem('fok-fantasmas') || '{}'); } catch (_) { return {}; } }
// cada 1/20 s se apunta dónde va el jugador (x y y por 4, el ángulo por 100), y el tiempo de cada vuelta
function grabaFantasma(C) {
  const g = C.graba, yo = C.jugador; if (!g || C.estado !== 'corre' || yo.fin) return;
  const n = Math.floor(C.reloj * 20);
  while (g.pts.length / 3 <= n) g.pts.push(Math.round(yo.x * 4), Math.round(yo.y * 4), Math.round(yo.angVis * 100));
  if (yo.vuelta > g.vuelta) { g.vueltas.push(C.reloj - g.ultima); g.ultima = C.reloj; g.vuelta = yo.vuelta; }
}
// dónde va un fantasma en el tiempo t (entre dos puntos apuntados)
function posFantasma(f, t) {
  const n = f.pts.length / 3, i = limita(t * f.hz, 0, n - 1), a = Math.floor(i), b = Math.min(n - 1, a + 1), u = i - a, P = f.pts, e = f.hz === 20 ? 4 : 1;
  const x = (P[a * 3] + (P[b * 3] - P[a * 3]) * u) / e, y = (P[a * 3 + 1] + (P[b * 3 + 1] - P[a * 3 + 1]) * u) / e;
  const ang = f.hz === 20 ? (P[a * 3 + 2] + difAng(P[a * 3 + 2] / 100, P[b * 3 + 2] / 100) * 100 * u) / 100 : P[a * 3 + 2] / 100;
  return { x, y, ang, fin: i >= n - 1 };
}
function pintaFantasma(g, sx, sy, e) {
  lx.globalAlpha = g.f.dev ? 0.42 : 0.55;
  const rel = g.ang - Math.atan2(g.y - CAM.y, g.x - CAM.x);
  g.f.fig.pinta(lx, Math.round(sx), Math.round(sy), e, BASE_KART, -rel);
  lx.globalAlpha = 1;
  if (e > 0.7 * CAL && e < 3 * CAL) enUI(f => mini(lx, tr(g.f.nombre), Math.round(sx * f), Math.round((sy - 19 * e) * f), g.f.dev ? '#22e3ff' : '#ffe9a8', '#1c1028', 'centro'));
}
const VISTAS_FANTASMA = [];
function pintaFantasmas(C) {
  if (C.estado === 'cuenta') return;
  C.fantasmas.forEach((f, i) => {
    const p = posFantasma(f, C.reloj); if (p.fin) return;
    const g = VISTAS_FANTASMA[i] || (VISTAS_FANTASMA[i] = {}); Object.assign(g, p, { f });
    apunta(p.x, p.y, pintaFantasma, g, 10);
  });
}

// ---------- al acabar la contrarreloj: el récord (y su fantasma) y el del desarrollador ----------
function cierraCrono() {
  const C = CARRERA, yo = C.jugador, def = C.def; if (!C.crono || C.cronoCerrado) return; C.cronoCerrado = true;
  const t = yo.cerrado ? 0 : yo.fin, previo = SAVE.crono[claveCrono(def)], dev = fantasmaDev(claveCrono(def));
  if (t) C.graba.vueltas.push(t - C.graba.ultima);
  C.crono_ = { t, previo, dev: dev && dev.t, vueltas: C.graba.vueltas.slice(), record: !!t && (!previo || t < previo) };
  if (C.crono_.record) {
    SAVE.crono[claveCrono(def)] = Math.round(t * 1000) / 1000;
    const F = leeFantasmas(), L = llevaPara(yo.piloto.id);
    F[claveCrono(def)] = { t, piloto: yo.piloto.id, lleva: Object.fromEntries(Object.entries(L).map(([k, c]) => [k, c.id])), pts: C.graba.pts };
    try { localStorage.setItem('fok-fantasmas', JSON.stringify(F)); } catch (_) { /* sin sitio: el tiempo sí queda en la partida */ }
  }
  if (t && dev && t < dev.t) daCos('titulo-fantasma', '¡FANTASMA SUPERADO!');
}
function mensajeDeCrono(R) {
  return !R.t ? 'Microblizz ha cerrado los servidores antes de que llegaras.' : R.record && R.previo ? '¡NUEVO RÉCORD! Microblizz lo pondrá en un anuncio sin pedirte permiso.' : R.record ? 'Primer récord. Ya tienes fantasma propio.' : 'Sin récord. El fantasma te ha visto llorar.';
}
function tiemposDeCrono(R) {
  (R.vueltas || []).slice(0, 3).forEach((v, i) => mini(lx, trf('VUELTA %1', i + 1) + ': ' + tiempoTxt(v), 24 + i * 72, 58, '#bdb6d6'));
  const filas = [[tr('TU RÉCORD'), R.record ? tiempoTxt(R.t) : R.previo ? tiempoTxt(R.previo) : '--:--', R.record ? '#5ef27a' : '#ffffff'], [tr('FANTASMA DEL DESARROLLADOR'), R.dev ? tiempoTxt(R.dev) : '--:--', '#22e3ff']];
  filas.forEach(([n, v, c], i) => { mini(lx, n, 14, 72 + i * 11, '#bdb6d6'); escribe(lx, v, 226, 71 + i * 11, c, '#1c1028', 'der'); });
}
function pantallaCrono() {
  const C = CARRERA, R = C.crono_ || {}, d = C.def;
  paseo(20, 34); velo(0.66);
  escribeB(lx, tr('CONTRARRELOJ'), PW / 2, 4, '#22e3ff', '#1c1028', 'centro', 2);
  marco(4, 22, 232, 96);
  escribe(lx, tr(d.nombre), PW / 2, 27, '#ffcb3d', '#1c1028', 'centro');
  escribeB(lx, R.t ? tiempoTxt(R.t) : tr('SIN TIEMPO'), PW / 2, 38, '#ffffff', '#1c1028', 'centro', 2);
  tiemposDeCrono(R);
  escribeLineas(lx, tr(mensajeDeCrono(R)), PW / 2, 96, 220, R.record ? '#5ef27a' : '#ffe9a8', null, 'centro', 9);
  if (R.t && R.dev && R.t < R.dev) mini(lx, tr('¡HAS GANADO AL DESARROLLADOR!'), PW / 2, 121, '#22e3ff', '#1c1028', 'centro');
  if (C.gana) mini(lx, trf('+%1 ORO · +%2 XP DE PASE', C.gana.oro, C.gana.xp), PW / 2, 132, '#ffe9a8', '#1c1028', 'centro');
  boton('OTRA VEZ', 4, 144, 74, () => empiezaCarga(), 13, '#22e3ff');
  boton('OTRA PISTA', 83, 144, 74, () => { musica('menu'); ve('pista'); }, 13);
  boton('MENÚ', 162, 144, 74, () => { musica('menu'); ve('titulo'); }, 13);
  PANT.atras = null;
}

// ---------- el espejo: la pantalla se voltea entera (como en las consolas) y el volante va al revés ----------
// (el volteo lo hace modoUI al copiar el mundo al lienzo de los menús: suelo.js; así las letras no salen al revés)
function volteaPantalla() { /* ya está volteado */ }

;
// Fans of Karts · LOS FANTASMAS DEL DESARROLLADOR: una vuelta grabada de cada pista (la conduce la máquina en nivel CEO) para correr
// contra ella en la contrarreloj. Cada pista: { t (tiempo), p (piloto), d (los puntos, 5 por segundo) }. En `d` cada punto va como el
// paso desde el anterior, un carácter por número (de -45 a 45); un «!» seguido de dos números de dos caracteres es un salto entero.
'use strict';

const FANTASMAS_DEV = {};
const ALFA_F = ' #$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_`abcdefghijklmnopqrstuvwxyz{|}~';
const FANTASMAS_DEC = {};
function fantasmaDev(id) {
  const F = FANTASMAS_DEV[id]; if (!F) return null;
  if (!FANTASMAS_DEC[id]) {
    const pts = [], d = F.d; let x = 0, y = 0, i = 0, n = 0;
    const lee = () => ALFA_F.indexOf(d[i++]);
    while (i < d.length) {
      if (d[i] === '!') { i++; x = lee() * 91 + lee(); y = lee() * 91 + lee(); }
      else { x += lee() - 45; y += lee() - 45; }
      pts.push(x, y, 0); n++;
    }
    // el ángulo, de hacia dónde va
    for (let k = 0; k < n; k++) { const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1); pts[k * 3 + 2] = Math.round(Math.atan2(pts[b * 3 + 1] - pts[a * 3 + 1], pts[b * 3] - pts[a * 3]) * 100); }
    FANTASMAS_DEC[id] = pts;
  }
  // va un 6 % más lento que la máquina que lo grabó (sola y con tres Hotfix es muy rápida): así se le puede ganar
  return { pts: FANTASMAS_DEC[id], hz: 5 / 1.06, t: Math.round(F.t * 106) / 100, fig: figuraDe(F.p), nombre: 'DESARROLLADOR', dev: true };
}

;
// Fans of Karts · LOS DATOS DE LOS FANTASMAS DEL DESARROLLADOR (se leen en fantasmas-dev.js): la máquina en nivel CEO, en contrarreloj,
// con el kart de CrazyBunny. Se regeneran corriendo cada pista con ?auto=1 (la prueba guarda el fantasma y lo codifica).
'use strict';
Object.assign(FANTASMAS_DEV, {
  oficinas: { t: 77.65, p: 'bunny', d: "!(L#fPP]OjSlUlVlUmRoQlNmOlPmUjXf]b^`a^bZdXhWnTnPnLlGjBe?`?^=[>Z=[?_A`DcGeIeLgPgUg[e_bb`b]_[_^Z_VaQbLdGdBa=^<Z:U:S9R:O9O:N:M9M:K:I<E=C?B?AACADAF?K>O=T>Z>]?_A^?[<V;Q:J<F=D>B=C>BB>I;P9T:U:U9U:U:U:W:X;[<^=_@^D^F[GZFWCR@K?D@AAD@I=N:U:Z:]<`?bAcCfFfHgJhMgNhOhOhPgPhPhOhNgMhNgMhOhOhPgPhQhSgTgWfXe[d^b``b]dZfXfUgThQgPhNhKgBc?_=^<[<[<[=^?`BcDdHfJgNhSgYf_d`ba`___^]^Z^ScKdFcBb=^<Y:V9U:T:T7S2R1N2K4F6A:@??A@BACDAF?L=R>Y?_@_A^>Z<U;P;J;F>B>B?B>A@@G;M:P9R9R:T9T:U9V;Y;^=_>bA`E_H^I^IYEVCO@I?E@C@E?H=M;T:X;^=`?cBeDeGgIgKhNhNgPhOhOhOgOhNhOhOgNhOhOhPnPpQoToWm[i_daab^dZeXgWfVgUgShQhNgEe?a>_=]=[<[<]>_@aDdEeHfJgOhWg]daac_a]aZ_Z`Z][WbPdHdAa<[;W9U:T9S:Q9P9P9N:M:K:J:H<E>C?A@@CADADBBF?K>R>X?^AbCbCbB`@[<V:P;I;F>C>B>B>B@@G;N9R:U:T9U:T9U:U:X;]<^>a@aC^F^F[GYFWCQ?K?E?C@E?I<O:U:Z<^=a@cCfGhKgOhQhQhPgPhPhPhOgN" },
  playa: { t: 74.08, p: 'bunny', d: "!(K#FPPPPbPlRlVlUlUoSmSlRlTmUlTjUhVdWc[ba`hZkTmOlIlFiCeDbEbGdLdQfUdTfVeZcYbXdWdUeSfQgOfLfJdIdDiBi>h<e:c9_:Y;V=TBSCQAQ?P=P<M<K<H=G=G<G<J;M7O7N6N8S<[>]=Z;[:T;M<J<H=F>E@BAAC?E>G=I<K;N;Q:U;Y;]=^>^?]=X;R:L:I;G<G;H;L;R9S:P:S:U:Y<]=_>aAdAdEfFfGfIgIgLhLgNhMhMgJgJfIgJgKhLhNgOhOhQgRhRhTgUfWfZd]d^c_aa_c[eYfUgRhNgIgGfEeDeGeNROVNXO]R^TaTbTeWeZeZfWfWgTgRhQhNgLhJfGfEeCdAc@`=^<[;Y:V:U;SAR?Q=Q<O:N:L:J:I:I;IBOMTJQDK7F7E6F8Q@ZC^A^<_9W:L:H<F=D>B?AA?D=F;I:K:O9S:X:[<^>^>^>Y;S7L2G3E4E5J7R8R9P9T:W:Z<]<^>_>a?bAdDfFfIgJhLgMhNhOgOhOhOhOgNhNhOhNmPpSoWmZm[k[h[fZd^b`_cYfUcR^P_OaKbGbDcCbDeHfMhQgThUgUhYfZfXfWfUhRgPhLhKgJgIfFfCc@b=^<Z;X:V:T9T:T9T:S9Q9O:K:J:J:J8M5L5M5M7W:X:Y9U9M;H<F<D>B@@C>F;J>L>M=N;R:X:[=_>_>[=W;R6J2E4B5C7G8Q8R9Q:S9W:Z<^=`@cAcCeDeFfGgIgKgMhMhOhOgQhQhP" },
  parque: { t: 94.67, p: 'bunny', d: "!(,#FXPlSjUkWmUlTlRlSgReTeUgXj[j_h`gadeahZkUlPlJlDjAf@a=`=a=`;Z<J?DCAC@CACFIQJJHHEIBI?L=O>S<T=U=X>Y?^BaEcGdKfMfSfWe[c_ab^c[fZlYmUmQnMlMjLhMfNfQgReUfVdYg]g]h^bbQgIeDcBaBaBaA`?]=Z<X;U;U;S;S;S;S;S;T:S4S3P4N3M5N6O9P;O;O:N;M<K;J<I<H=G<D@BC?E>F=H<I<J<L:K7K7K7W9`@dFcIbH`G]DZCV@Q=K=G=D>C?C?E>H<K;O;P;T6X4^7c9f>gAfFeHfIeKfLfNgNfPfRfSfUfUeUfTgRfPiPmPnRmTmVkYi[e]c]b``b^dYeWgUfVgUgShKfCd>^;Z7Z8[8Z8Q:J<G<DIHRMRMSONPKOHMELCKAJ?L<N<P:T;W<Z=^@aCdFeJgPhUg[e_caad]e[fXgVhShQhOgMhMgMhMhNgPhSgUfXg]j]i^g`XhLhEeCdBcAa?a?`=^<Z:X:U:U9S:Q9P9N:J9H4F3F2J2L2O5P7P9P:O9L:K:J;H:I;I:H=DB?F;I;J9L:M6L6L5Q6_=dEcIYLYMZIZEUAQ?L=F>D?B>B>D=H;K9P:Q9T8X3^5d7h<i@iCiHgLhNhQgRhRhQhQgPhPhPhOgNhNjKoKpMoRoVmYi[f^c^b`aa^d]dXgVfThRhNgKgGfCdAb>`;b<a;b9U:I=D>B?A?A?A=D;G9M:P9U;X=]?`CdFeJgMhSgXg^cbae^k^nZpToPoNlNjPhPhQgShUfWfZh^i^i^bePiHfCc@b@a?`=];[;X:V:U:T9S9Q:R9Q9R5P1N2M1M2N4O6O8P9N:N9L:J;H<E=C>B?B@?B>D=G;I:K9K6K5K6X9a@eFcHaH^FZBT@O=I>D>A?@@@@B=G;L:P9U:W:Y<]<_?a?cBcCeDfFfHgKhMgOhPhPhPgQhP" },
  centro: { t: 88.62, p: 'bunny', d: "!(C#ZmSlViVmUlSmRlPoPmQlSlVjYf_a`]dZjXkWlWlWkUkNhFdC[GRDQBP@Q>Q=R<P<M<L<L<L<N<P<T=W>ZB]D^I_KbObTcYc]ba_c]eWfRfMfJeJfKfMfOfSfVdZa^^bZdWeTfRkOnKnGmAk<c8Z9S:Q9O:O9P:Q9Q:Q9Q:Q9R:S:T9S:S:Q9P:O9M:M:J;H;H<F<F<D>D@@A?B>D=G;J;N9OARATBV:[<a>dDfGfGcDa?Y<S:N6I8F9@;8>:E<H=H@DE@J=P:S9S:T:X;`@eFhNgRhSgRhQhQhPgQhQhRhRgQhQhQhPgOhOhPhOgOhOhPhQgQhRgUfXe]b`^dYfUgRhPgOhLhFeAb>_<Z:V9T:Q9P9R9S:U;W<Z@]C^G`KbQcWc^bb`e[fVhShPgOhOhRgUfXfZc_`b[eWfShOhMgKgJgFfBc>^;X9T:R9Q9P9P:P9P9Q9P9P:P9P9O9P3O0O9P:O9N:M9J;I;G;H:H<F>BC=G<J:K9M:O9PARATAV:Z<`>cCeFfGfFdDa?[=V8Q7L7F9@;;?:E;I;K=J@FCAH<M:N:N9P9X;[D_IbNdPfQgPhPgOhOhPhPgQhQhRhPgPhOhNhOgOhOhOhPjOpPoQpSoVlYh^d``c[dYfUgThSgRhOhKgGfBc?`=];Y:W:S9R9O7N0N7P:V>ZB^G`KbScZb``c^e]fXgPgHfIhKgMhRgVeYd__b[eXgUgRkOpLoGnBl=g:_:Y9S:Q9N9O9P:P9P9Q9P:P9P9P9P:O5O/O8N9O9O9P:O9M:J;H<E=D>A@@B>E<G;J:L:N9R:T9X;[<`?cBeDeGfFeEa@]=V9Q6J7E9><7@:F=I=G@EDAJ<Q:S9V:Y;bAfHgKgLhMhOhOgOhPhPhPgRhQhR" },
  desierto: { t: 100.4, p: 'bunny', d: "!(T#1aPnTkVmXmVnTmRlShSfShTnVmZj`gech^kXjTmPnMoHnCk=h:b9]8[8Z8[8U9L<G=F=E<F=G;G<I;J;K:M:Q<R;U;W=Z=]@_BbDeHfKhNgRhVgZf_cbac^e]eZgXgUhRhNgLgJgHfHaJaJcJdIfJhNhQgTgXeYe^b`_c]eXfUgQfNfHeAb<`8`7a8`6U7K9J9I9K9L8M8O8Q8R8Q8Q8Q9Q8Q8R8R8R8R7P8N8K:H:F<C=A??B=D<G9L9O8P8Q8Q8P8Q8P9Q8R8S8U9Y9Z;Z:[;X9T9N8J9G;F<H=K<S7^3g9k?kEiIiKhMiNiOiNiPiOiOhPiPiOiOiNiNiOjOpPqRqToXn]k_facabb`c`e[eXhUhQiOiKhGhDe@c>`;]7[6]6]5Y6O9I;F<CJJLMKJHHEHBI@H>J;K:M8P9S9V9W:Z;[=`AcDfGgLiNiShWh[f`dcad_f[hYhVhSiPiMhJhHgGdH]K]K_LaMdNePgRhThWgYf[c`ac]fYfVgSfMfFd@a9`8`8`6^6P9J9I9J8K9M8M8N8O8N8O9O8N8N8N8O8P8Q9Q8P8M9J:F<D=@KKMLKJHHFGDEDDD@G=I;L9N8P8P8R8T9V9Y9Z:Z;[;];Z:Y:T8M9H9C<C>D>H=L<Q:W;^<a>dAeDgFdH^L^M`McMdMeNhOhPiShTiVhVhUiShRiPiOiOiOiPiQiShThWgZf[e^e^d_da`c]fWgTiOiMiJhFfCe>a<^:[5[6]6[5S7K:I9G:G:F:G:I8J>MAP?R>T<V<X<[<_>aAcFfJiNhSiYg^eacd_h^o[qToMTOYJ[I^IaHcHdIfIhJhKiNiPhRiThVhXf[e^bb^eXgThQhNfKfFd@a;_7`8`7_6R8K9I9I9K8L8N9N8O8N8P8O8Q8Q8Q7S1S0R0O0K3G6B<@?>A=D<G:I>K=M<M:N9O8P8P8R8T9U9X9Y:[:[;Z;Y9T9P8J9H:F<G=J<P8Z2c6i;j@gFdKfLgMhNiOiOiOiOiPhPiO" },
  cementerio: { t: 94.67, p: 'bunny', d: "!&b#VmRmTiUlUlTlSlSoSmSlSlTlVkYh[d^__YZWY_g[kWkRmOlKlJjGfDaA_?[=W=UCRGPDPBP@N?M>I?EACC@C@CC@C=E<H<K:N;R<X>^BaEcGeKfNfSfVfZd[aYZ]Z`XbXdVfVgThRgQhQgQgRgVgVfWgWfXfWfYd[c`_bZeWfRhNgHeCc>_<Z:W:T:S9R:P9O:N:N9M:L:L:K:J9L:N9O9Q9R:S9R9Q:O7N:L9K<JCLEMBMAKAGBBD?H;J:M:O9P9T:V:Z;^=_?_@]@[?W=P;J;D<A??A@@B>F<I:M9O:S9U:Z;]=a@bAdCeEfGfHgIgKhMgOhPhPhSgRhShRoQoRpRoRoSlTjShTgVgVfYe[c^ab^d[eYfVfThRgNhKgIgFeBc?`<[:W:S9R9Q:M:I<E?A?A?A=D;E;I:L:Q;W=]AbEeIgNgThYf[d`caab`d]fYgVhSgQhQhPhQgSgUgWfZe[d]c_b`aa]dXfTgNhHe@b=[:W9S:R9P9R:R9R9S:T9R:R9P9O9P9P9Q2R2S1S2Q2O5L7K:J;H<E=D?@B>E<H;K:O9R9U:W;Z;]=^=`?_?^@[>V=R<L:G;D=B>B>C=F<G;J:K8N1V3_5e9i?iDhGgIgJgLhMgNhPhOhPhPgNhOhPhPgQhQhRgShRhSgSgUgVgXeZd]d^b``b_c[eYfWgSgQhNhKgIgFeCd@`=^<Z:V>TCQAP?O>M=I=F>C?@?A?@>C<E;H;M:Q;X=_BbEeIgMgRhVf[f^c`bc`c^fZfWhThRnQoQpRoToVkWjXfYe[c^ab[dXgTgPgJfDd@a<];X:U9T:R9Q9O9O:N9M:L9L:L9N9N:P9P9R:R9R9Q9P:O9N9L:L:J:I<G<D?AC=E<J:L:N9P9R:V:X;]<`?`@_@]?X>S;L;G;D=B>B>C=F;J;M9O7U2[4d7h=jCiHhJgMhMhNgPhPhPhP" },
  minas: { t: 104.82, p: 'bunny', d: "!(,#?QPkPkSlTlSmRlPoPmQmRlTlUiUfVeWcYb[___fYjVlUkUjRkKhDaEXFQDMBL@K?M=M;N<O;M=J<J=H=H;H9G;H9H9Q<V=Y>Z?Z?^B_CaGcIcMbPbUbX`]^`]dZeWfUfSgSfRgQfQgPfOgOfNgNfOgPfQgSeVd[a`[bXfTfPfNgKfHeGdCb@`>[<X;U;S:R;O:M?MPQPPLOJPGNDLCJBGAF@F=G;I;N;Q9U;W=Z?_BcGeLeMdMcIbD`@]=Y:U:R9P:M:J;H<E>C@AA?B>E<H;L:O7S2X3Z4_5b8d>cCaG_I^HZEWCRAN@I?E?B?HGIIHFGCGAI?I=I;K:N:Q9V:[<`?bAdDeEfGfHgKhKgMhNhOhPgOhOhOhNgOhNhOlNpOoPpQoTmUjVhVfXfZc^ab]dXeTaSZQTQSQSQUQXQ[Q^OaIaF`@_>[<Y;V:T:R:N;L:J<H;H<H8G7G8G6J9U<Z=]?`BbEdIdNcQbVa]^bZeWgTgRhRgRhQgRhPgPhOoOoOoPoSnXi^cb]eVgQhMhKgJgHfFeCd@a<];Y:U:T9Q9O:K;H<E=C=C<E;J9M9Q:T:V;Y=Z?`CcIfKeNdKcHaC_>[<V9T9P:N9L;I;F=D?A@@B=E=H:K:O8S1W3[3_5b8c<bB_E^F]FZFWCR@M?G>D?B@A?B=D=G;H;K9N:Q9U:[<`>bBcCeCdDeEeEfGgJgLhNgNhPhOhOgOhNhNgNhOhPhSgTgUgVgUgVhUgUgVfWgWe[c__cZfVgRgOhKgFeAc?`=];X:W9S:Q9N:K:I;H;H:G6G7G6G6P:Y=^?`AbEdIdLcQbUa]^cZeVgShRgRhSgTgUhUgShRhPhPgOhQhRgUeZc__cZeUgRhNhKgIgFeDdBc?`=^;Y:V:S9Q9N:K;G<E=C>C=C<F:J9N:R:V;X=]@`EdJfLeNdKbHbC_?];X:U9R:O9M:I;H=D>B@?D=G;J:M:P9S5V2X2Z3]5a8b>_D_F[EZEUBOAJ@E@BAA@A>D>E;H;H;J:L:P9W:Z<^=`?bAcBeEeEfHgJgKhMhNgOhOhOhP" },
  estadio: { t: 75, p: 'bunny', d: "!(L#j`PlUiVlVmTlRmPoOlNmOnQmViZf_f_f_ha[kPnLnJmKnJlJiJfHeIeHeKfLfNfPiPnRmPnMmJkFhEdCbA`?^?Z<Y8Y9Z8Y8S:M;L<J<H=FAECECFCHAK>R@ZA_Bb@`=[;W:R9M;K;I;F=F>C?BA?C>C>D=D=F<H<L:N:Q9R:U:W;[=_?^D[G[HZHXGVERDMBIAEACBC?D>F;K:O9U:]=bAdCeDeFfGfIiIgKgKhKgKgKgLhLhNgNhPhOhOgPhOhOhOgQhSgUfXfZe[d[d^eagbfbdcVjPhNgNhMhMgLhJgIfGfFfGfIfMhPjUoVoToOoHnEiBeAb?`<]<Y8Z6Z7Z6W8M:H=D>B@ADDCDCGBI@M@R?X?[@`?`=^<Z:W:S9P9O:L:K:I;F>C@@B>D=F;H;J:K:M9O:P9R9T:W:[<`?aC_G]I[IZHXGTEQCLAGBDABAC?E<H;L:P9W:]=cBgCmDmEnGoJnLlOiQhRhRgQhQhQhPgOhOhNgLgKkKoMpQoTnYk^g`fbgbfb`fQiLgJhKgLgKgJgHgGeGfHgKgOhQgTlWoVoSoNkNdN]PWOSPTNVJXIZG[E^C]@]>[;Y8[7Z7Z7S:J<F=E>C?ACCCDBGBJ@N@R@YA]A`?`=^<Z:V9S:P9O9L:J;G=D>BA?C>D<D=F;H;J:L:N9P9Q:T9V:Y;]=`@_E^J^K[L[IXGUEQCM@IAE@AA@BA?E<I:O:T9Z<_>b@i?kAmDoGnKmNjPhQhQgRhSgT" },
  nieve: { t: 99.4, p: 'bunny', d: "!(s,x4O5L7K5L5L4N5M3L7K9I<H>H>F?E>B<<B9E6I6N7Q8V<Y>^A`B`E_D]CYAUAQOPKMBJ9E6C8D:G;K;N<R<T<V>W=Z>Z?]@_@`BbCbCeCgBfBgEhNgSkXlYlZk[i`cc_dZdVePgMfKeIeHfIeHdFdCbB_A[BZAXAX@YA]EcMfTf[d``b^dZfWeUgTfSgRfPgQfOgMfLeIbC`@]>X<U;R;P:O;N:O;P:P;P8O;N:P7T6Z8`<bDeIdPcUa[^`[cXeVeUfVfWeXeWfTfSfOgNfKfJfJfJeJgJjIjIjLmMnKmEl@i<b:]<Y<W<X<Y=Z=[=Y<X;U;S:P;N:L<K;J;K;K;M:P;P:Q:Q;O:N;N:M;N:K<J<F?C@AD>E=G<I;K;M;O:S:W<[=_?aB`D`E^CXAT<L<G<C=C=C=F<H;L:M9T9V;Z;[<^>`>a@bAcBdChAgAhAjGhOhTgVfWgWfXfZd]c_`c]dYfUgSgOhLhIfGfEeBc@b>^>Y?W@W@VAWAYC_JdPgUgZf_c`bc_d]fYgWgThSgQhOhNgMhKfIcB`>Z<W:S:Q9P9O:O9O9O9O:N9P9R9T6Y8_:a@dGdKdRcW`^]bYeWfUhTgShRgQhQhOhNgNhNhOgOhOhOlNmOlMkLhIgGfDdAc@a?_=_=[;[<Y:X:V:T9S:Q9O9O9N:N9O9P9Q:R9R4R1Q2O1M3I5H8F;E>C?A@?D=F<H:K:L:P9R9X;^=aA`C`E]CYAT>O<J<E<D=C=E<H;M9S:V:Y;Z<]<^=_>`@b@cCfBhAhAhBjLjSnWnZn[k`hdaf[gVgQhLgJgGfDeCcAb>_?[@Y@XBXCZE^JcOeSfXg[d_d`ac`d]fZgVgShQhPgMhLgJfHcB_>Y<V:S9P9P:N9O9Q9Q:R9Q9Q9R8S6Y7_<aAdGdLdPcVbYa_^cZeXfUgThSgRhQhNhLgJgHfHgIfIgJgIkIlJkKkPiPhNhKgFeCd?`>_>_=]=^<Z:X:V:S9Q9N:L:J:I;J" },
  fosa: { t: 109.12, p: 'bunny', d: "!(a,oPP7N8K6K6L7O6P4Q6O6K:I<G;C;@>>@;C9G7J7M7R8V9a=gGgLdJdKdNdRdUcVdWeTePeMdJcFbE_B^@Y>V=S=Q<M<L<I>H@FACCAF?J<M<P<S<U=U<T<Q<N<J>H>F?D?E?CF?N<Q<S<QBPQTKVB_:c<hAjGlKiOhPeQeQeTeUcXcYcZb[cYdWeSeOdKdGdHeIcF`CaDbG^KVMSOSOROUOYPZT]V_V`UdWcWcZa]_`]aZcWeTeQeLeGdFbDbDbC`?]=Y:T8S9R8X9`@dKfNgMePfVd]aa_b]bZdXdWeTfQdNbNaM`O`R_V^[Z`PXRZR^Q`RaPdNdIeDbCcDcA`>]=Y<V:S;P:N;N:O:N;N:O;N:O:Q;S;T;U;V;U;U:S;Q:N;M;K;I<I<H<G=F=E>E>D?CA@D>F=J;L;P:T;W<]=`BfIfKeGfIfNfTfWdZeXfTgPfKeHcEcCaB^?T:P;N:M;J;I=H?EABE?I=O<T<X<Y<X;V;S:P;L;J<H=F>C@B?BE>O;U;X;Z=^;b9e;i@kDlJjNhPfRgSfUeXdYd[d[dYfWfRgNeIdFeGdEbBbCdFeIgLfOgRfSfVdZa__b]cZdXeWfTfOgKfGdCcBa@_=]<W9T9R8S9Y8`=dGeLgLgLfSgYd_ba`b^c[eYeWgUfQfNbNaL`L_KaP`W]^OSNPOQPSPWPZP]R_QbQcOdJeDcBbCc@_>]=Y;W;U:S;Q:P;O:O:N;N:N;N:O;N:O:P;P:R;R:R6S4R3Q3M4I7F:D>C>C@B@AC?F=H<J;M:P;S:X<]>bEfJgKeIgLfOgRfVeVfVgRfMeIdFbB_@[=W;R;O:K;I=G?EABD@I=M;Q;U;U;V;S:P;N;J<H=F>C?C?AF>P;V;Y<[<_8c:h=kDlHkLiOfQgRfUeWfXdXeZeYeWfSgNfIdGgIfIdEeGfJfMgOfPgSfUeWd[b_^bZdWeTfQgMfHfEcBbA`>]<X;T:R;S;V=Z?^A`CcLfMhKfQfWf[c_ab_c^c[eXfWfSgPdMbM`K`J^J`MaT`ZWYQQQSQWQYR]R_RbQcMdJeBb>`>^?_=[=Z<X;V;T:T;S;T:S;S:Q;O:O;N:N:O;O" },
  volcan: { t: 87.5, p: 'bunny', d: "!(K-&PPPP@O5K5H6H6I3I5J6I6F7E8A<B>?@9E8K8L;O<O;Q<V=[?d?iChHhIeHdA]<U;Q;M<J<G>B@@C>E>F=G?DCBF>J<N;P9T4[6_9d;e?eCeGfKfLgPfQgTfUeVeXdZb^_aZdWfUfSfSgUeYe]ca`c]dYfWfRfMdFbB_@^?]>[=Y<X;W:Y<]=`A`DaIdKdPaVd]ef_iYiUhSgRgPkPlPlMkDf?a>^=]=Z>^@`EbJgPgThS`W_WaXbWdXfXfXfVeVdScQbJcC`?];[4]3Z3X2V3T4R8P9P9O9O:N9O9N9O:P9R9R8R2Q2M2I3F5C9B<A?A@?D=G<J:M9R9V;Y;^>aAeDfHfJfJdEbB_>Z<V:R:O;L<I=D?@A<D<G:H;G>CA?G;M9P8U3]4d8i>lCkIjLhPhPgQhSgUfXe[c`^cYfVgTgThWf[e_cc`d[fYgThPgKfFcBa@`?]=Z;Y;W;X:Z<^>`DbGcLcQcYef]lWlRkQhPiPlQlPmIiBd?`=^?^B_EdKeRhVfVaU]W^W`WbWcWeYfYeXcVcTcPbMcHbDa@`>^<[:W:T9R9P9Q:P9Q9Q9Q:P9O9O9N:M:L9M9M:O9O9O9N:M9L:J;H;G<F=C@EFGDDEBF?F>I;J:N9Q:V:[<`@dCeGfIfIeGbB[<V:Q;N;K<H<C@=C;G:H<F>BC>G;K:O8S2Z3b7h<kBkFiIhMgOhRhSgVfWfXfZd^aa[eWfUgUhVgZe^cb`e]fZgUgOgJeEcB`?_>]<Y<X:W;Y;[<_@`EbHdMcRbYedajZkUjShQgRlQlRmMkGhDc@b?_>^?]A`EcMhTfU`V]X]X`WbXdWeVgUfUdTcRcNbJcDa@_<[7[3Z2W2V2U4S6Q9P9O9O9O:O9O9O" },
  nube: { t: 91.08, p: 'bunny', d: "!)B,yPPJQ7O5K6I5J5J3K5K5L4K5K5J7J9H<G@E@A>;@9D8G6J5N5P7S:T<V=X=[?_A`CbEcGdIeIdIbF`AZ?X=T<R>O<L<J<H>E>@D>I>I>GBCG?M<T<X>_@bCdHeKfNjPmRmTlWlZh^d_a`]bYeSeNfJfIdJfLeOfRfUfWfYe[d_ab`d[fXfUgRgOgKeGbC^>]=[=Z=X;O:G<C>B?B?D>G<L:R:W;[<^@aBdDeJfOfVe[c_`a_cZeWgUgShSlSlSlRkLjGgGeHfJgKgLgKgLgJgIfGfFeDeDdCcCdCcCcCcBcCdCdAb>_<[;V9T9Q:Q9P9Q9P3O1O2N1O2N5L7L9K9L:L;H>BB>E<F<F;G;H;I;K9M:P9R9T:V:Z;^>a?cCdCdDdDcA_?[;V;S9O9K:E<@@>D=E@FACF?J=N:U:[<a@eEfIhLgNkOoQoToWm[k_ebab[eVfQhLhJgJgMgQhVgZe]d_d`ac`e[fVhShNgJeEaA^=[<Y;T:O9J:F<E=E<I<M:U:Z;_?aBcFeJfPfVe]b_ab_c[eYfVgUjUlUlUlQkJiIfIgJgLhLgKgKgGgFeDdBcBcCdBcCcBcBdCcBcBcAc@a?_<[:X:T9R:Q9P9P9Q:P9R9R:R9R9Q9O:M:K9J;I;G=D?A@@A?A>D=D<G<I:K:N9P9R:T9W;Z;]=a@cAdDeEdEdC`?]<W;S9O9L:F<B>?A?D@DACF@J<O:U:[<a@cCfGgKhMkOpQoUnXm^hccc^d[eUgPhMgJgMhOhSgTgWgXf[f^caae]fWhTjQnKkDh<b7Y5S6N9I:F;D=C?D=H<N9T:Y;]=`AaCdGeLgPgUfYd^aa_b]eXfVgShSkSlSlSlPlLiJgKgKgIgHgElCmBlAlAkBhBfCdCeEdGfFfEdCd@b?`<[;X:V:U9T:S" },
  selva: { t: 103.82, p: 'bunny', d: "!(m,xPP6N7K5I6J5K5K3K6I6G7E=D?BC@I=O:S?SGUGUEUBS@N>J>A:=<;?=?@;F5P6T<SCRHQMQNQLSIVHYFZF]E_FaH`J^L^L[JZIXGVESCQAM@K>H@IAHCICJBOAT?Z@^BbDcFdIeKeMfPeSeTeWdXbZ_Z^[Z^W_SaObLbIcGcGaGaJbNbTd[aa^c[cXeWeUePeKdGaD`B^@Z>T<O;K<J=L;O@OFPKPNPMPKRIVH[J^I`HbFbFcGeLjSg[b`^a[bYcWdTeRePfOjOiOiKhCbA_?[>Z?Z?[A_EbJeMeQeSeVdXd[b__]ZXVSRRRRRTRWSZP]O`PaU_[Z`UeQfMfKfGdEcCb@_=Z<W;S;Q:P;P;Q;Q:S;S;Q;R;Q:R;S;T;T<U;U;T;Q:O<L;K<I;I<I;I<G<E>E@CE@J<R<V<UCTFVEUAS?N>I=C??B<E<F=C@@F<K:Q9T:X:Y;]=_>bAdDbIZL]M[L]LZIXFUDOBI@G@FBGCICKBNASAVA]B`CcEfImKoPpSnXm[f]`]^]Y_V`PbOeNdMdHaE_HaNdUd]cb`d^eYgVgR`ObLbIbFcDa@_>Y;T:P9K:J:J:N:T9Z<^>`AbEcIeMfRfXe[b``b^dZfWfVgTgQiRlRmQlHgBa>_=]<]=]>_AbHfNhSfR`SZR]T`W`XZTVRRRRRRSSUUZT]S_U`X^[YbReNgGmBk>i:d8`7Z:V:T:T:S:S:R9Q9P:P9O9O9P:R9R9R:Q8Q2O2N2J2H5E8D>D@BC@F?L<O:T:U;V<T=O<J=C>A??A@@C=I:N:S9U:W:Z<]=b@dDdH`K^L]K[IXGUEQBM@I?HAGAHCJBOARBXA^CaEcFgGmHoKoOpTlZf[_[]^Z^V`RaNcJdGcFaHaJbOcVc[c``d^e[fWhRhNgJeGeEcB_>Y;S9O:M9K:L9P:V:Z<_?aDcGdLgQfXd]b``c]dZfVfThPhPjOmOlMkCg@`=^<]=]>_BcHfNhRgVgZf^cb`c]a[`[^]Z_VdQeLkEm?j:f5`6Z7Y9W;X:U9Q9N9O:P9Q9S:T:T" },
  hype: { t: 106.52, p: 'bunny', d: "!(B#PnSlViVlWlTlSmQoOlNmMjMgNePeTcYaa]jWkTkSjTjNiAb=X<S<Q<R<R<RBRHQMPMPMPKPHPFNCMAN?N>R=T>W?Z@^B`EaHdMeSeYc^`b]cWeUeSfPePeNfMeMfNgNfOfReUd[`_]cXeUfRfPfPgOfOfOfNgMfJeHeDb8f:_;W<T:R;Q;P:O;O;N;M;J=H=E@C@ADBGDKJNMNNNNNLLIJHFHAL@R?WA]BcEcBh?g:b6[5V7Q:N;M;K<K:H9E>BC?G>I<L<N;P;S;V<Z>_BcEgJhJiJfFd?^9W9Q:M<K=H>D@AC=F>JBLHNMPMONOKOGNFMEIEEHAJ>K=M;M;O8N6N7S7ZBXKZL^J_IaGaGcFdGeHfJfLfNfRfSfVeWeWfUfTfRfQfOgOfMfKgJmJmKnMmOlNjNgOfOgReVcZa`]cYdUeTgTkTjTjIgA`=Z<X<V;V<V;U;S;R9P3M4O3T7Y>^A^DbIdOeVg]caae[fVgSgQgNhNgMgMgNgOgQfUd[`a^jWnRoOoMnMlNjMhKfGe:h9b;X:T:R:P9O:M;J;I;G=E=E=D>D@FFHJKNNNNNNLMKJHJCKAP@V@Y@^Aa>d;f8c6^3Y5U6P9M:K;I<E<AA?E=H;K:N:P;T<X=^?cDeHiIhIgGeBb<[8U8P:M;J=G?BA>F;J=NCOHPNPMOLPJPGNELDGEDHAI=L<M;P:P9R6Q6R6]<aBcDdFeFdGeHfIeKgNfPgTfUfUfSgSgRgQfQgPgPgPfPgPmPnPoOnOnLlJiKfMgPfTdZb`]dYfVgTiTkTjRjEf>^<Y:V9U:T9T:R9R7O2N2P2V6^?`DcIdNdR^QVPSQSPSRUUWYX]W_WaWcVeTgQgPgOhPgQgQgSfTeYb__iXmRoNoNoOlOjMhJfEf9g9_;W:T:Q9P9O:N9O9N:M:I<F=B@BCBCCCEAI>N>V?^Bb@e;g6b4[2U3P5N8L:J8G3B>@D=H;M9Q:U;W<Z=^@bBfDhGgFeCc=^7V8P9M;J<G?CA@C<G:K<M<L=H@BE<J:O:Q9S7T5T5U6_;dCeEiGmFoHoJoMnPlSiTgUhSgShQ" },
  castillo: { t: 106.2, p: 'bunny', d: "!(u,nNP6N7K5L4M5O5P2P5M6K8I;H?GFJHKFHFFECC;F7J5N8R:W=[@bDcHdKcJbI`E^BWCUHQLRNQMSJW7N5F8A<@B=C=G<I>K>K?I@EEBH=N;Q:T;Z5]6b9f<i@hDgHfKfMgOfQfTfVeWeYeYc[a__bZdXcWbX`[^_YdTeOeKeHdFcCa>[7T8R=Q?S@VCZE_GcJeNfQgTgVfYd]aa]dWgShQkQlQlNlBe?`;^<[<[;Y;X:W:U:T9U=VAYB[B`BaDcGaIbMaPbTaZ``^c[eYgXfXgUhQhOgLfKdKcMbObT`Z^aYdUgShOgJhGeBd?`=]<Z;X:W:U9S9R:P9P9N9N:M9N:N9N9P9P:Q9R9R3R2R1P2L3I5F9E=C@@B>E<H;J:L9O:Q<T<Y?`AdFeHeJcI`F^BX>U;P9L:H;C=?A<F:J<L<L?J@FCCF?I<L:P:S9V:X;[<_>a?bBdDfEfGfJhKgNhPhSgUgWbW_V_Z^]]_XZTVRRQRRRSUTXT[T^V`V`Y`^[`XcSeNfKeGdEcA`=]7U:R>S@TAXD]FaIcLfOgQgTgWeZc_`b[eYfVhVkVlVkKkBc?`>_<]=[<[;Y:U9T:R9S9S:V<Z=^AaDdGcJbMbOaTbZ``]dZfWgVhTgThRhPgOeMcNcNbRaX_^[cXeUhPgMhGfBc>_=[;Z:W;W:U9T9S:P9P9N:N9N9O9R:R9T:U:T9S:S9S9R9P:O9N:K:J:H<G<E=C@@D=H;K9O:P9Q:S;U=Z?aCeFeIcIaG_C[@V<S;O9K:G;D<@@=D;H=J=J?IAFE@J<N:R9V7[4`5e9i>kBiFiJgMhPhRgUgVfXf[d]a`_c[eXdWbWaZ__ZaWdSfOgKfHeDcB`>]7U7P;O?PATBXC^FbIdMgPgSgUfYe[aa]dWgSgQjQmQlOlEg?a>^<]<Z;Z;Y<W@VFTKRMPNQKRIRESCTBU@WAZ@_A_AaE`G`JaOaSbWa]`a^c[eYfWgVgShQgNhLfKdKcMcOaTZVTSSRRQRRTSUVSZU^U_VaTdQeLfFdCaFXDXAW?W=U<S:S:S:S:Q:Q:O9N9N:N9N9P9R" },
  torre: { t: 106.05, p: 'bunny', d: "!(a-%RRPR:R7L8J9I9J6K9K9J:H:G<E>EAFCECEDCEBF>F9I7M6O6P7U7Z<_@`C`E^F[DXCUAQAM@I?H@FAFAFAHAKAN@O?P?R?R@T?U>W?[@^AaCcEdFeGeGeHfJgLgNhRgSjVmZm^icfgajZhThPhKgFd@d?dAcAbCcGfOhVi[h_fbeebg_i[mXrRoJlBf<_9Y=VBTGSMRORORKPIMFMDLBMAN>N>O<M=L<J<H?F?F@GAHBIBNBQAXA]A`BcEfGgKjRhYf`dc`f]jWqPpKoHoGlIkMiOhRhSkRkSkVkWiUhRiPhNhKhKdM]OWQUPTPUMXJXFWEWCXAY@[@Z>[=Z>Z>Z>[=Z=X<U<U;S<S;Q;Q<Q;O<N;N<N;O<O;O<N;M<M<K=K=I=H>H>F?E@DACCCEAF@I?K?L>N>N=P>Q=S=V=Z>_@aB`D_E[DYCVFSKRORORORNRKNHKGIFHDFCFAG?I>J=M<O<P<R<S=U<X=]?aAdDfEfGhHhJiKiNjPjQjTiUhXg[e`bd^fYhSiNiFf@f?fAeAdCeJhPiViZh_fade`g]hXjUqPpKnEj>d;_:Y;V=S=Q=N=M=K>I=G?E?E>G=G>H@HAJBLAP@U@Z@`AdCeFhKiPhWg^cb`d^gZnSrNrJqHqJoMmPlPkNlOmPmVnVkSkPkNjKiIhEfDeAc@b?_=]<]=Z<]=[<Z;T:Q;P;P:P;Q:Q;Q:P;P;Q;P;P<P;P5M5L6J7H8H:H=G?HAEADCBE@F>H>I<K<M;N;P;R;U<X<]=_@bBaFaH_F[EWBR@M?I?F?E?F?H>K=N=P=S=T=V=W>Z>^?aBdCfFgGgIhKiLiPiQiThViYfZaYZWUTTSTSVTVXU]U`SbRdMeHeAe@eAdBeEeJhRkYi_hcefah_h[jYnUqOnEh>c:]8X9S;O<L<J<I>H=H>G=G>F?F?GAHBKANAQ@T@X?[@_@cCeFhKjRiYg^ecce`h^mWrPsJqGoHnJmMjPiOkNlOlQlSjQiPiOiMiKgLcN]PVPUQTPVOYN]K^H_D^C^@^?[=[=Y<V=U<S=R=R<R=R=Q<P<Q<P<O<O;O" },
});

;
// Fans of Karts · MÁS FANTASMAS DEL DESARROLLADOR (se leen en fantasmas-dev.js): los de las pistas de la Edición Premium y los de las
// pistas que se corren al revés (su clave lleva «-inv»: claveCrono en pista-temas.js). Grabados igual que los otros: la máquina en nivel CEO,
// en contrarreloj, con el kart de CrazyBunny.
'use strict';
Object.assign(FANTASMAS_DEV, {
  "playa-inv": { t: 75.87, p: 'bunny', d: "!(n#cPPIP7P5K5J5K4M3Q7S6W6Y7]8`:a<dAbAgDjFkJkLjRgVfTeSeVdZc[b[bYcVeQfHjCi?g@gDhKiPgUeVdXdXb[b_`a]b[dYdVdVeTeVeVeMdJdIdHdHdIdKgNiNiNjNgTeWdXdVeTeQeNeMeKeKdIdHcFbC`A^?[=[9Z5X4U4S3Q5N7L9J;H:C>D=L:P9W;[<^>^=Z<V;S9O:L:H:F<C>A@>B<D<G;H8J:K:L:M9O:P9P:Q9R:R9R:Q9R:R9Q:Q9R:R:R9T:U;V;X;Z=[=^?_CaH[L]M`MbLdLeKfMgQgUhTgTgXfZfZeWfTgNhHnAk?iAiFkNjUgXfW`W`XbZb_ab_e[fXgVgUhVgPgJfHfGfHgHgLkNlNmNkQg[e]eZgVhShOdM^M^L`KaIcGbEcCa@_>]=[<Z;X;V:S:Q9N9M:K:J:I:H;C<D=J:O9T:Z;]=]=[<W:S:P9L:H:E<A?>C;G:J:M9M9M:L9M:N9M:L7K3J2K1M2O2Q5R8R9R:S9U:U:V;X;Z<[>^>_@_FZIYG[H_G`HcJeKgMgRhUhTgUhXf[d_c_cZeTgKmCl>i?hPUORMTKXM[N_QaSbVdYd[d_caad^e[fYfVhUgVgRhLfHfGfGfIhKiNlMlNmNiVgYfWhUgQhNgKgJfHfEcDb@_>]=Z<X:V:S:Q9M9L:J:I:H;F<C=H;M9Q:R=NQPOSMUJYJ[I^G_F^C]?Y<T:Q9M:J:G;D<A??B;E;H:K:K9K:M9M:M9O9P7P2R1R2S" },
  "centro-inv": { t: 90.3, p: 'bunny', d: "!(a#vPPFP8N5I6F6H5J3L7P:Q6R5U6X7];cAhGhOfSdWc[a`^h^i[i[g^dbagYiSgPfLeJdFcB`A^>Z=X=W=W>ZA^GbKcO^Q^Q^PbQfSeUdYd]a^`a^b]b[cYcYdWeUeTeSeReRfSeTdTfSeSeQePfQeOePfPePeOfPeOeNeOfMdKdHcF`C_A[?Y>V<T;P;N:J6E5@9:=6D6K8Q:S;T;S:Q;N;K=F@DDBGAJ@M=R>V>[>_@dCeGgMgPgUgUfUhSgOgLfIeFbC`?Z<V;T:P9N:L:K;G;E=B>?B=D<G:I:L:N9O:P9R4U2T2S2Q2Q4O7O9N:N9N:N9O:P9Q:R9R:U;W<[?aDdHfNfSfVc[aa_d[fXfYe[b`^cYfRhNhIiEg@e8c7_9Z<Z>_BcGfKgPhRgUhVfZf]d_caad_d]eZfYgWgVgThSgRhQhQhQgQhQhQhPgPhPhPhOgPhOhNhNgNhMgKgHdEb@]>Y;V:U9S:Q7L2E4>78=6C6J7O9R:R9S9R:O:K<F?F@FBFCDI@P=X=^?bBeEgHgKhNgQhQhRgPhNgLgHeEbA_>Y<V:S9O9L:I:G;C>@?=C<F;H:J9L:M9O9O9Q:Q9Q9Q9Q:P9Q9O9O:O9N9P9Q:R9R9R:R9R:T:W<Z>`CcFfJfMeLeNdMdQfW`XX[S[P]O_O`QcTcWb]^bYfShQiLjFh<g8a8[;Z=]AbGeLbPaS`ShUgWgYfZe_d`ac`d]eZfYgVgUhThRgRhQhQhPgQhPhOgMhLgLhLgMhMgNhNhOhPgOhLfIdC`?Y;V:S:Q9M8J2C5<87?4F6L7N9Q9Q9Q:M:J<G@EBDCDHAP>T=Y=]>bBfEfJhMhPgQhRhQhOgLgIeFbA]=V:S9P:P9P9P9P:K9C>>C:J9N9O:P9P9P9P9P2Q2Q1Q2Q2P" },
  "cementerio-inv": { t: 95.05, p: 'bunny', d: "!( #o4P5K7I5K5N4S8V9Z?]@^B_B`C`EcHcIiMmRlVl[k_h`f^b]bYcTeNeFiAh>f>fCiHkMkRhSeUeVdYc[b_`b[bXdW^TYR[R^R`SaVcVdTeSeQeOfNfNlPlRlTmTkTiTgSfReRfQePfOeNeLfLeKeIdFaB^?Y<T;P;M;LBLGHGFFDFBF@F=F=H;I<K;J;L:L;M:N;O:P;P:Q;P:N<I=F?CA@D@IDLBN@O?Q;T;W<Z<^>bBeFgMgRgVfXe]c_a`bab`e[fXhTgPgM`M^L_JaG`D_A]>Y;W:S:R9O9M:I:G;D<B?@?>B=D;G:J:N9O9R9R:R9P9P9N:O9O9O:Q9R9Q9P:O9N9L:N9P9T:V;X<Z=^>_@aDdGfKhOkRpXn_lehcdaa]bXdSeMfHfEeBcAbBcDeIfLgPhShVgWf[e`cc_eZeV]T[S]U_W`XbYdXgUgRhPhMhNoMoNpQoSoTlSjRhOhNgMhLgLgKgJeGdDa@Z<U:O9K:F<B>>B<G:J9K:M9K:L:L9L:K:K8K3I2H4E6@:<?;D;H:N9R:W:Z=_>bBeGhMgRgVfYe]c^b`c_d^fYgUgRhOhLfIfFcC`>[=X:U:R9O:L9I;G;E<D=A>?A=D<F:I:J:L9M9M:N9N9N:N9O9O8P3R1Q2R1R2R5T8U:W;X;Y<[BYCYB^D`FdJfLiPoTpZm`lah_d]bYdTeMfGeBdAb@aCcFfKgOhSgThVgXfZf^cc`d[fXbU[R^R`RbScRfRfSgShShPhPoOoPpQoRoTlTjShRhQhPhNgMgKgJeGdC_?Y;Q:L9G;D=B>>B<F;G:J:J9K:K:J:K:K9M:N9N9L;I;F=D@@A?C=F<J:O9T:X;[=`?cDfHgMhQgVgXd[c_b`bab`e[gVgRhOgLgIeFdB_?]<Y;W;V:S9P9L:I;F;C=A??A>C<D;G:I:K:K:M9M9N:N9N9N9P:R9T3V2U" },
  "estadio-inv": { t: 78.1, p: 'bunny', d: "!(m$*PPGP7N5I6G5H5K2M5R5V7[8`:b;e<e?gDkKmTlZi^c]^ZZYYXZU[S[P^M]G^D[@Y>X>Z@^CaGdLeOfQfQfSfSeUfVfVfWg[k_kdghck^jWhTgQgOfNgKVQPPQORMULWJXGYDZC]D[D]F]G`J`MbRbWa[a_a`c`e[gVgShQhQhOgMhJkIkHlIc?X9U:S9S:R9P9N:M9K:J9K3O2U2Z3[4Y6U7S9Q9O:M9L<MCOJPMOMOLNJJGIFGEDDBD=@<?;@:C8O;U;W;W;U5U3S2R3Q2P5P7N9O:O:O:O:P:R:S;U;W<Y<Z>]:a=gCjKnTnZjPRRSUUWWYYXYYYXYWZU[S[P^L^H^D^B^?]>^BcEeJgMgOhQhSgTgWgXgZf_kcjfgkbmZlSjOhMgLgIfGdC`C_E]E_H_JaNaSbYa]_b_babb_f[gUgRhOhLgJfHgCiCiCf@Y9R9Q:Q9Q9P9M:M9L:O6Q1V3Z3[3[6X6U8R:Q9N9N:K9G;D=A?=C;D8C8C8C7L9R9S:S6T1S2R1Q2Q3O6O8O9O9N:N9P9P:T9U;X;Z=[<`;d@iFmPpXm^h_b[]YZX[V[R]P]K^F^C]A^@^AbDdIfKhNgPhQhTgUfT`RYQSQSQSRUTY^gbjdhgdj_kZiVhTgQgOfKeHdEcC_D^D^F^IaLbTa[_`_b`ad]eXgUgQfNgLgJfJfHiGjFjGc?Z<V;U:T:S9Q9O:L9K:K:L9P:S9W:X;Y;X;W:T:S9Q9O:N9L:I:H;D<B>@@=@;>;?:@9N9T:V:U:T9T2R2R1Q2Q" },
  "fosa-inv": { t: 110.02, p: 'bunny', d: "!(@,S_PkShWiZjXkVjTiRfQfPkPkNkLkIiHhDeD`B^BZ?T=R:X7S6M9K?HAHBFEDG@K>N=S=V=W<T<P<M=H>G?DADBCC@F?J=N;R<[?]@Y>Z>_AaDdIeLeNeNeMdIaD_B]?Z>W=S=O;K=G>G>D?BA@D>G;J;N;O;O;P;P;R;T=YA_A`=Z<V;Q;M<I<G>E=D=F=G;K:L;N:O;P:Q;T;W=Z>]A`BbEcHfKfNfQgWgUhYeb^dZeXeWfVgSfQgOfKeJeJcKcMcRbX__[dXeUfSfOgJfFdCa@`>]<X;U:O;L;J<I:L;Q;T;X>]@aAbBbJcM_OXPTORPSOVPYQ[S^T`WaYb]a`_c[dYdWeWeVeUfTfRfOeNfMfMfMeNfOfOfQfQfQfRfRfReRfQfQfQfPfOfOfMeKdIdFbDaB[?U;S:U<R;O=L?JAICEEAJ>P=S<T;T;R;O=G?E?D@BB@E?G=J<P;X=^?]?[>^@bCdGeLfNfMeKcEaC^@]>Y=V<R;M<J<F=E?C?AA@C=G<I;M;O:P;R;R;S<U<XA_A`>[<V;S;O;M<J<H>F=E=G<I;L;O;Q;S;T<V<W=Z?]BaEcFiJkQlUm[keagZfWeTfTfQfOfLeKdKcLcOcSbX`[`a[cYdVfRfPfKfHeEcAa?^>[<Y<V;P<H=G<G;I;M;O:S;V?^@a@aDcIePgTfXeYe[c]c_ba`b^c[dZeXfWfUfUfTgRiPnOnNnNnPlPkPhOfPgPfQgQgQfPgOfNgLfKeHdGdEbB_@X<U;W;V;R;P=M@KAIBFECG@K=N<Q<S:R:P;K<H=E?D@BA@D>J;Q;[>`?]>_?bDfIfMgNlKkEj@e<b9Z8T8P;L:I<F=F=E=E=D>?C;J;O:Q;S:R;S:R?RERKPMQNPLPIRFTEUF[E^C^?X<T;P<K<H>F?D>D?E=G<J;L;O<Q;R;T<U<V<X>Z?^B`DbFcJeMfPfUeYdWfZca^dXeWeWeUeTfRfOfLdKdJbKcNcRbX`]^a[dWeUeRfNfKfHdDcA`@^>]=Y<X;M<I=H;I<I:M;Q:S<W?`Ab@`FdLbN]NUPSOSPTPVSZT[V^W`Xa[b]a```_c]cZdXfWfUfSgPfPgNlLnMmM" },
  "nube-inv": { t: 89.65, p: 'bunny', d: "!(|,aPPdOjSlUmSlNlGiBc?b:_9]7[6[7^7_8^8_8^8[7X8V:T9T5R4S3Q4Q5Q7Q6Q7Q6Q7K8E<C@AA@B?D=G<K;Q=U=[@`CbGfMfRgWfZe[e[dYfTfPhKfGfCc?_<Y:T9P9M:K;G>BA?E<I;J:M9P9S:V:U9T:P9K:F;C>>B=D<E:I:M9T:S9R9R:P9P9S;Y>_DcJeNeTdYb_`c^e]d]a`^dXgVgSgOhHfDd@d?`>_=]<[<]?_AcFeIgKgKgMhOhSgVgYf[e^c`bbac_d]eZgYfVgWgWfWgWhRhPgNhLiJnHoIoKoLnKkHfDdCcBbAbAbAb@a@`?_>]=]<Z<Y;X;W:V:T:T9S:S9R:Q9O9O9O:O7P5O4P5N5J8F;B>@@=D=H<L;O;T<Z?`BbEdJfOgTgYgZeZeXgUgPhLgHfDeAb=^;X9T3O2I5B;;A5H6K7O9Q9S:V9U:T:P9L:F;C>@?@A?@@A=C9K:Q9S:V:W7Z6]8`;eCgJfPeWd]ab^d]e[c__cZeXgUgRhGeCdAb@a>_=]<]<[<[>_@aCdGeJgNhPhSgUhXfYfZe]e_caabac^e[fYfXgVgUhTgRhPhSgShShRgQhOhOhOgNhLgJfHeFdCcA`@`>_>^=^>[<[<Y;X;X:X;X;X:V;V9T:T:S9S:T9T:S9S:Q8R5R5R5Q4K7E<A>?A@B>D=H<M:T<Z?_BcEdJfNgSgXf[e]eZeWgSgNhIgFeBc>_<[:U6R2M3F7@;9C6I7M8O9R9T:V:U:T9P9K:F<B>?@?A=D<E9M:N9O9O8O2Q4U6[9c@fGeLePeUdYb^ab`d^d]c__cWfRhMhKgJgFeCd@a=^=]<[>`BbEeIgMgOhQhTgWgXfZe^d_c_caba`c_e[gXfWgXfWgWgThPhOgNiOoNoN" },
  "hype-inv": { t: 102.62, p: 'bunny', d: "!(a#mPPPP;O5K6H5H6I2K6N9P;R<T7V6Z8^9`;c>fBfEjIkMmNlNkNkSg]ab[dWeSfPdOePeScY__ZbVeQeLeIdFcE`A^?[=Y=W=X=Y?^BcEiKjPhTfWdZc^``_h^k]eUeRfQePeOeNfLdKdIbEbCc?_A_D_FaKbQcVa]`_`a_aa`c]eYfUfSfPgPfOgMgNgMgJjDk=_>X<U:Q:Q:O9O:O:O:N9L;I;D>@@=F9K9P:S:T:T9T:S9P9N;J;F?BC@F>L<R<X;^>a@eDfHgLhOgRhRhRgNcM^NVOSPROTOWNYK[J_J`H`F^AZ=V;Q:O:L8M8L:I<@B<G;L:O:R:R:S:T:R:R:Q:P:P:P:P:P:Q:R:T;T:T:R:Q:P:O:P9O:Q9S:U:W<Z<]9b:g?jDmInNnMlNlPj]cc]fWhSfScS]RWQSPRQTPVRWWUZT_SaQcOeNfLfFeBb>]<Y<X<W>[@`DiLmTkYg]d^ca`h_k[fTgRgPgNgNgLfJfIdFfAbB_D_E`HbNcRcYb^a``bbac_c^fZfWhMgKgLhNhNgLgJm?g>[<V:R9Q:O9O9O9Q9O:N:J;F=A@<D;I9N9P:S9S:S9S9Q9O;J<E>B@CACBAH>P:Y;a@eGhLgOhQhSgSiSoRoNoJmEiBeB`?]<V;Q9L9H:F9G9H;@A;K9Q:T:V:V9S9R:N9O9N:N5O2P1P2P1O3O6O8O9N:N9O9O9R:T:V;Z=[9c;f?jCmInMnNlNlNjXfa_fWgSgPgPdSdWa]^aYfTgQhMhIfDd?a<Z:X;V<V<Y@^AeFmNmSkVgZf_cc_o^kUhOgMhMgLhMgLhLfIgFhDcEaGaHaLcRbZ`_Z[UWSRQSRRSTUVXX[X_VbUdSeRfQgQgOhOhNgLgJiEl>`=Y;U:R:R9R9S:R9P9N9L;H<D=@B=E:I9M:P9R9S:S9R:R9Q9N;I<E?E?E@DE?L=SDWG[J_LbKbKdHeHfHhMgOiRpRoOoImFiBcA`?Z<V:Q9L:H8I8H:G;?D;K9P9S:U:U9T:R9R9P9P:P5P2P1P" },
  "torre-inv": { t: 105.9, p: 'bunny', d: "!(@,hcSnVlWnWoUoQnNmLgKfJeGiCg?e?d<b<`:Z;X<U<T?RDRIROROQOS8P6P5N6M6K5L4K5M7P:R;S>T=U=U>U=U?S>R>N>L?G:D;@>@B?F?J>L=P=T=W>Z@]C^G`JcOdTfYg]e]fZfYgXgWhWgUhShNhJgFeEaI[MWPTPUPUMWJVGTDRCRBQ@R>Q=P8K9F;C=>@<D<G=J>L<O<S<Y>]<^9];^<`A]?U<N=G<E@CAAC@E>G>I=J9K5L6N6Q5S8W;X=X>Z>Z>[?^@`CcFfJhMhOhRiThXhZf[dZcZbWbSdLdEc@_?^?`CbFfKgOiQhUiVhZh]gafccebg_h^i[jZjXkUjTjRjPjPiOiOiOiOiNiOiNhMiMhKgJgHgGfFeFeDcB`@[=Z=V;T;S;R<R<R<R<Q<Q=O=M;J6K5J5O;Q<S<S=T<T<T;T;T;R;O;K<H=D?BA@C?E=H:N;U=Z@]C_E`IbPeWg]e`f_f^h]h[jZjWkSkOkKjFhDfBd?a>^=Z;V;S;O;M<J=I=F?E@CBAD?G=J<M<Q;S;X=]=_;`9_;`=_?X=R;L=J>F@EACCAEAG?G?J>J9J5L4P4T4V6Y8X;Z<Z=]>_AcDeHgLiOiQjTiViZh[eZcZbUcPcJbG]KXOTPTPUOULVIUGUDVCYB]DbGfKiOjSjUiYi[g^eaccae`e]g[hYhXiViTiSnRqPqQqOpPnPmQiRiPiNiMiLhJgHgHfFeEdDbBaA^?[?W=T<R=Q>QDQIRNQOQOPLOIOFODOBP@O?O=M<J8K6J7K7O:R;S<T<U<U<V<U=T<R<N=L>G8D9C<AA@D>I=M<R;U<X>ZA[C^F`JbNeRfWgZg]g^g]f]g^f^g[gXhSjNiIhEfBd@a?`=]<Y<T<R<N>M>J@GAEDBFAGAF?H?G?I=J=M<Q;W<]<^9^9^:a@^?V;N;H=E?BA@C>E?GEKINNPOPOQMPHN:I6J6N5Q6T8V:W=Z>[>]@_@aBcEfIgMiOjRiTiXi[g[cZcXbUcOcJdDbA`?_?`@bEfJhNiPjPjQjSj]icdg`i^i]j[i[j[iZjZjWjUjRiQjO" },
  "oficinas-p": { t: 79.12, p: 'bunny', d: "!#a*IPPP=U7W6Y:Y<[>a?jEjLgRfSlTlSmQmPlMlLkNlPmPlPmQmPnQkPiQgPgQdPcO`N`L_J]FZDY?U>S;Q:O;O:O=O:O;P:Q:Q<O?O@MANBLAMBFBAG=N<T;X<W;U;Q:O;N<O>P?RASBWEYFZGYFXFXGZG[H_HaKdMeOfPgPgQfQgQfQgRfSfUfUfVfVfSfRgQfQgPfOgPfPdOaO_N^L]H[EWBWAW?Y?Z=Z;Y;V:T:Q:Q9O;O>OANAMCMCIEFFBH?K<N;O9P9Q:Q9P9P9Q9Q8T:W<[?`BeGhLgQhRiRnSpRoQpPoOlPjPhOhOhOgOhOhPhPgPhQhPgQcObOaN_L_J^EZAV=S;Q:O9N:O9O9O9Q:P9P=O@N@MBLBKBGC@I=L<M:M9O9P9P:Q:Q=Q?R@SBVEZG[J]J]I[I[HZJ]KaMbOdOiQoSoToTpQnOlNiOhOgPhPhPhQhPgQhPhOfPbN`L^K]IZGZDYBZB[?]>[;X:V9R9Q:P9O9O>N@OAMCMCIEFHCJ>L=O;O9Q9Q:R9T:T9T:T:U:V=Y>aBeHhOhSgShTgRhQhNgMhOhPgQhQhPhQhPgPhPhQhQgQhQhQgQcObO`N`K^I[FZCX@V=T;Q:P9O9O9O:O9O9N9L<L@L@KBICGECFAG>I;K:M:O9P9P:R<Q?R@SAUCWEYGZFYEWFXGZI]I`KbLeNfPgPhPgQhQhShSgShRgQhQhQhPgRhShUgTgShQhPdPaO_M^L]J[GZD[C[A^?[<Y:T9Q9O:N9O9N:O>O@NANBLEHGCK@M=O<Q:P:Q9P9Q9" },
  "playa-p": { t: 76.88, p: 'bunny', d: "!,V*BU4Y6[9Z7W6T5Q9N3K5I5F6D8D7C8D9C<B<B;?DBSIXKXKZFcCfCfCf?c;]<[;_:d<e>h?h?gAeBcCaBbCbCbDaCbCbCbBbA`@`@_>^>^<Z:V:L:E=E?@D=G<J:K9M:N9N:M9M9L:L:N9P9R9T:W:V:W:]=cBfGgNhSfXe[d^b`b`b`ab`b`b^aY[XZZ]]^]__a_a_c`c_b_c_c_c`c_b`babSXYW[Y]Ya]a[bZdXdTfQdKdGcA`?^>Z;W;U9S:S9S3Q1P2N1M2K5K7J:H6G7H7C;A<A=@==NFXKZL[M_IdHkGjGiKSHQFPCPAR@V?[;d;h>i>j>i?gAeAcBb@b@aAbAbAb@bAa?a>_=]<[=YDVBS@M>K=J>EA?E<G;I;J:L9M:N9O9P:Q9R9R9T:T:V9W;U9X;a?dDfHhNgTfXe]c^b`baaabcehdidhdicibf`d`c_c_c^c]d^d^d`b^_WVXX[Z]Z`]a[bZcYdWeReMeHbBa?^>Z<X:V:U:S:S7S2Q1O2N2L3K5K8J9H6H6H7B=?>@>?>=NFWJYM[L^KaGjGjGkBeAYESCTAVAYB^A`D`HZJYH[F^F_D`Ba@`?`>_>`?`@aAbAbAbAcAa@a>`>^<[:X:O9J;H>BA?D=F;G;I:K:L:N9OBPIPFPDPDQGPFQDQBR@R>S=T;U;V:T8W;`?cBfFgKhOgTgWeZd^c^c`aaaa`b_c^d[eZe[e[e^d_c_c`b_c`b_c_c`b`c`aaabab_d_d[dXeTeMcGbB_?^=[<X;" },
  "parque-p": { t: 82.92, p: 'bunny', d: "!%0,QPP_RiVlXkXlWlSnRjNiOiNjOgNjNlNmOmNlNjLhIdHbEbD`B_@Z>Y6U5P4O4N4O4O7P:Q;P<N;G>@C=H<M<N=O;N<M;M<L<L<K<J=I=G?E@DAACAC?E?G>G=H=I=L<O;R<U<V<Y=[?^@aCbDcHeIeLfNeOfRdVdXc[b[a^a^a`^bYeTfQgLfJfGeEdBa?`?]<[=Y:X5Z5Z4Y4Y5Y7X:V:V;U;U;V;U:T5U3V4V4X5]:a>bCcFeHfJfLfNgNgPgQgRgTgWfYe]d`ab^eYfUgQgPhOgOgPgPgQgQgSfSgUkVkUlVjRhMjLkLlLkLiKfJfHdEcCa@_?[<W;T:R:O:P:O9O:P:P9P:Q:P:K:D>>C:K:O:Q9P:N:M:K;K:J;H<H<E>C@AA?B>D>G<I:L;N9R:S:V;X;[<^>bAdDgHgKhNgPhRgUgWeZd]c`_cZeUgQhMhIgGeCdAb>_=];Z;Y6Z3Y3Z3Z3Y5X7W:V:V:W:W;X:V3S2S2U2X6_;d@eEfHfOaRVMYM]M_ObRcTdTfVgVgXfZf]cabc^fYgUhShQgQhPhQhPhPgQhPjPmPlPlPjPjOlNlOmOjMhKgKfIfFcB`?Y;V:R9P:O9O9O9O:P9O9N:K9B?<F:I:K:L9L:K:K:J:J:J:I<G<E=B?AA?B>C=F<G;J:L:O9Q9T:V:X;[<_>b@dDeFgIgLhMhPgRgUgWfYSSTSWUYV[X]Z_[`]`_]cUgMhHfFfEeCcBc@b?_=^<[;Y;X:W9T:S9R:R9T:U:U:V:V9U:T9S:S:U:V:V:V:W;Y=]@aDeHfLgNhOhOhOgOhPhRhSgWgYf^da`e]fYfXgW" },
  "centro-p": { t: 107.58, p: 'bunny', d: "!#C)IPPPPPhKlIlIlLlNnRlVlZj^f`ba^cZiWlUhSbR]Q[NXKWJVIWBUBP@NALBMAQ?YA_CcGdIeLeLeNfNePeOfQcPeQfPePeO_N^N^NbOfPePePfQeOeMeJcFaE`B]AY>S<N<I=E?BB?D>G=I<L<N<Q<T;S<S<R<Q<Q;Q;P2Q4Q;P:P;P;O:O;N;L=G@CB?F=K<Q:X;_?cDfGgKgMgOgPhPgPgQgQhQgPjPtOiOgOgOhPgPgMgKeGcC`B[?W?R=M<G=B>@A=C<G;J:L:N9O:Q:P:Q9Q:P:O:N:N9O:Q:Q9P:Q:O:P9O:P:O9P:O9P9Q:Q?RBQDRESESEVHXIZJ]KaLbNdNfOgRhShUgUgVgUgShRgQhQhPhPgPhQhPhPhPgPhPhQhPgRhShWf]ea`g_mZmUfTaR[Q[MWIUISGQFMGJEHCICMBPAS@X@]@`BdDeFgHgKgMhNhOhPgPhQhQhRgTbU`V_UfVhTgShQhPgLgHdD`@^?Z?V=Q<L;G<@?>C;F:J:L9N9O:P9Q9Q9P:Q9Q4P/Q9P:P9P9O9O:M:K;G>CB?G<M;T:[<a@eEfHgKhMhNgPhPhQhQgPhQhQoQpQgPhPhQhOgNgJeEbA_@[?W>Q=K<C>?B<F:J9N9P9Q:Q9Q9Q9Q:Q9Q9Q9P:Q9P9P9O:P9O9O9O:O9O9O9P9P:P:Q?RCRCREQDQESEXG_JaMeNePhPgPhQhQhSgUhTgSgRhRhPhQgRhRhTgRhRhQgQhQhSgThXf]dabd]gWgTbP^O[OZPYQYOYLWJUEQBOALANARAY@`DdGfJgKhMgNhOhPhPhQgPhQhQhQgQhPhPhQgOhMgIeGeDaA_@Z?W=Q<L;F;B??A<E:I:K9N:O9P9P9Q:Q9Q9R6S0T7S:Q9P9P9O:M9L;H<E?CC?G<O:U:]=`?dCfGgIgLhNgQhRhTgRhShQgQjQqQlPhPgPhPhPgNhKeFcD`AZ?T=N=H=C?>B<E:I:K9N9O:P8Q3Q1R2P1N3L4K8K9L9N:N9O9O9O:P9P9O9P9Q:Q?QBQCREQDSFUGXIZJ]KaLbNdNfOhOgPhPhPhRgShUgUgWgVgVgTgRh" },
  "desierto-p": { t: 87.55, p: 'bunny', d: "!(3*hg<i@hDjAh@g>f<g;d=a?e=f;f<f=f=d>a@aA`A_@c<c:`:]9W8Q8M9H<E>C@@B>D=E<H<K:N=P@QBQCQDQDTGUGYJ_N`P`P^P_M^J]GZBX@U>RCQGQGQFSCSDVEZIaObRbRfRdRcL`EZBU@Q>P@NANCN@P;P=O>P?XGcO`TZYYZZYZW]T^N_JdIeHiDf@UEMHIIHJGIEFGCIBNCSDZ@e@e@dHcTZWYU^OaI`BbD`D_DZDPCPBVE^GeGiGjGjWd[X[Q[O[O^O`QbR`S^TaVbUdUfRgOfJeFcDbBaAc>f:f:f9f9f;d<b>a?a@f;f9h:g:h9f<h;j<j<j<i;h<e<b>b>`>`>`<]<X:T8O8I9D<@>>A;E9H8L8O:Q?RBQCQCRETEXH^O_S^S^Q_M^J]GZCY@W=U?Q@PAOBPBSDYG_McRbTeSdTdM`G]CV?Q>M@KBLCMAO;O=O=O?VF`N^T]Y[Y[X]W]S^Q_J`HdFhEk?_CPFJHGHFGGDHCLBR=[7_9_;_L`S]Q]M]I[FYEXEXEYHZI_LbPeSfTlUnUm_hg^fWcScSeRgQhOhJgGfDdAb@d=g9f9g8g9f9e<c=b?d?i<j;i;i;g;c?a@b@b?b?c@b?b?b?b?a?b?a?a>_=];Y:S8M8I9D<A>=@<C;F9G:H:K>LBNCPCPDSEUGXH[L_NaQaQ`Q^O_L^I[E[EZSWOQLQHQFPBQDPEPDPBRBTEZH`MbPdOePeOcI^DY?S>OANBLDN>O<O<O>O@ZI`Q[U[Z[Y[X[U^S_O^IbGeEhDk?XDNFIIFIFFFDIBMCT>]9a9a<aN`R]Q]K^H[GYEXFYFYH]KaOdSeWjWmWm^jf^dVaRcPePfPgNhJgFfEdDbFf@j<h9g9f8e:" },
  "cementerio-p": { t: 95.85, p: 'bunny', d: "!&G#SPPOPIT=Z>dEjOjXh[gYfWdSbQaN`K_E_:^5U5L5H6H:J=M>O>T?Z@eFjKlNmQmRlTlUeUdXaZ_^ZZTZR]P`O`NcMdLeKeLbLaO`O_R^U[YY]VaSdOeMfLfLeKfLeLcNcQbWb]_`]^V`TcTdRfQgPgOgNfMdKcJ`G^EYAW=S<P:K:I:H;I;K@N@OARBUCYE^HbJdOeQgSgUgUgUdSdQcOcHbA`6X3R1O3M3L8K<K=H@FBAE>J<N:R9T:U;W=V?U@SAPBMBIEFGBI>M<O;Q9T9S:T:S?QAQBPCMCMGJHFLCNAQ?S>T<T:Q9O>MAMBMCOCQDUFYI_LbPdReSfThUmSlPfNbLaH^DY?V=R;N;L9K:K;L<L=M?P?V>]?gDmJoNoRmSkSgUeVcXa[^`YcVeRgOgMgKhKfLbMaN_P_T]WZ[V`SbOeLfKgKgKgMeOdPcUaYa]_`]^W_VbTdSeRgPhPgNgMdKcJaH^E[BX?T<R;O9M:K9J;J=KALAPBSBWD^GbLdOfRfUgUgUfTeRdQbMcIcCc9[3V2P3N5M7L:K=I>H@DCBF>I<L;O9R:T:V;X?V@T@SAOBKDGGAK?N;Q;S9S:T:T;R@PAPCNCKDJHIJGMCOAS@T>T<S;R9O=MAMBMCNCQCUFYJ`NcRdTfTgUjTnRiOdMbI_G]CY?V<S;O:L:L:K:M<N=P?R@XC^FdKfMgOhQhQgShSfUdWbZ`]ZYT[Q^O`NaMdLeLfLcMbN`P_S]W[YX[V`ScPdMfKfKgKgLfNdPcUbX`]_b[eYfVhShQgNhNhLeLdKaI`G]CY@T<Q;N:L9K:K:L?N@PAQBUBYE^HbLdOfSgTgUgUfTdRcPbMcHa@`6X3T1R3N5M8L;K=I?FBDD?G=K;P:T:W;X:W>U?S@QAOBLCHFDH@K=O;Q:R:T9T:S<RAQBPBNDKEJHHKEOBQAS?U=T;S:P:N@LAMBNCPDSEX" },
  "minas-p": { t: 111.17, p: 'bunny', d: "!,i(3PPPDS7V5X6U5T4R3P5O4M5K5G5C9==<E<L=R>VAYC`DhIlMlPmQlQlQmPlQkPjPfPfPePePfOeNeMeLeMeMeOdNeMeLeJeGcDa@_>X<S<O<J?ECAE?J=L<N;O<O<Q<P;P<Q<P;N<N<O;N<P<P;P<P;Q;Q;P;P:O;M;K;H<F>C??C<H;N;Q;U=ZA`CbHeKgMfNgPgPgPfQgQgQgPfQgQ`PZP]P_PbQcPeQhPgQhOgOhMhJgIfEeBd?`=[;Y>V?U@UBVCZH`NbUb]`cYgRgMhMgLhNhQgShTgUgVgUkUlVlUkSjNlMlLmMjNkOmOlNlOjNdL^K[LYKYKXKXJWHVCTBU?S<S3Q1P2O1P3O4O7P9O9P9P9P:P9P9P9P9Q:Q9R9R3R2P1N2L2G5D:A?=D;J;Q>WBZD_IcKeNgOhPhPhPgPhQhPhPhPgPhOhNhNgMhNgOhPhQhPgOhNhLgJgFfDd@a=]:V9Q:J<E?AC>F;J;L9N9P:P9P9P9N:M9M:N9N9P9O:Q9P9Q9Q:P9O9N9K:H;E<A?=D:K9R;X>_BcGfKgMgOhPhQhQhPgQhQhPhQgOhPhPhNgNhNhNgQhPhOhKgIgEdAb=^;Y:W=U?U@UAVCYG^LbTb[`a[eWfUhTgSiSoQoQpOoMoMnMnMnMnQlTlUlTkRjMmLlLlMjJeK`M]NYNPPSPUOXPZOYMZHXCVAT=S<Q;P9O:O9P9O9P:O9P9O9P:P9O9P9P9P:Q9P9Q9P:Q9P9P9P:O9O9M9K:H;E<B?>B<F=H>I?J@PFUIYK^M`PbQdRfTfShRgQhPhPhPhPgOhPhPhPgQhPhPhPgPhNhMhLgKgJgJgHgGeCd@a<[:U:N;G>BB>F<I:M9N:P9P9Q9P9Q:P9Q9P9Q:P9P9Q9P:Q9P9P9O:M9I:D=D=B>?A;F:L9Q;X=]@bDdHfKgMhOhPgPhQhQhPgQhQhPYPSPWPYP^P_QbPcPePgNgNhMgNhLhJgGfDd?_;Z:V=U?T@TAVDYE]I`MbScY`_]cXfShNgMhMhMgNhOhPhPgQhPkPlQlPlQkRlRlRlSkRkRlRmRlRjNdK^J[LZLZMYMXKWFSCP@O>N8N2M2L1L2N3R6S8R9R9R:P9P9P9" },
  "estadio-p": { t: 73.0, p: 'bunny', d: "!($$74N5H8H6I5K5O5S3W6Y7^8_:a>fHkLmMlNmOlOlPiPgPfPeReTeSfSfRfRfQfRfSeTfVeXd]ca_c[dZeXeWfVeTfRgPfOfOgNfObF]AZ?_AcAaAaBdIbX^`XdUeVfZd``d[eVfSgPfMgLeJfIdHdFcDbB`@]>Y=W<S:Q;Q:P;P5P3P3P4P3P5P8O9P:N9N:M:K:I:F<B>?B<E;I:J=LOPNPKOHOEOBP@Q=Q=Q;Q;R9S:T:R9P:O9N:N9N:O9N:O9O:P9P:R:T:V:V;X<Z?_AbFeIgKgNgNhOmPoOpNoPoOlPkPhQgQhShSgUhWfZe^daac_e]fYfWhVgShQgPgOfOgOdM`CY>W>[?a?`?`@aF_SYXV^TbScTdXe]bb_fYgVhQgNhKfJgHfHeFeDcCb@_>[<X;U:T9R9R:S4U1S2R2Q1O4P6O9O9N:M9K:J:H;E<B=@@>C<D;G:J:K9N:P9R9R:R9Q9R9Q:Q9Q9P9P:O9O9O9O:O6O1P2T3X5_8b=dBdDeGeJgKhNgNiOoPoPpQoPoPmOjOhMgLhKgMgShXf^d`bb`d^d[fZfYfWhSgJgIeJfJfJeJ`D[?]@`BdCbCbD`K[UWZW^UaWbWdZc_ac^gWgThPhNgLgJgIeFeFdBa@^>[<W:U:S9R:Q9Q4P1P2P1P2O4P6O8O:N9L9H;F<C=B??@=C;G;H:L9M9O9P:Q9P9P;N@MGNLOMOMOKOGQEQCQ@P>Q=O" },
  "nieve-p": { t: 97.5, p: 'bunny', d: "!( #HPP9P7K5I6I5M4Q4W7]<^<b>f@gCjEjKlNkRiTfUeWdXd[b_`c^i]kYlVmTlTkTiUgSeTeSeTfUeVeXc]``YdTeUkTjTkGbEVEQFLFLDJAK?M>Q8T6T6T7U9W;W:Y7X7Y8Y:V<U<W=V=V<XDcNeT]XY]V`VbVcVeWeWfVfVfUgTfSgRgRhPgQhPgPhOgPhPhOgPhPgPhPgQhRgSgTgThSgRhOgNgJeGcB`=X;U:Q9N:K:J:K:M:N:O9Q9Q:Q9P:P9N:N9N9O:O9O9P9P:O9P9O9P:P9P9P9O:J:E<>A;H:M9Q:S7T2V2U2S2R2Q5O8O9N9O9O9O:O9N9M8L2K1O2U4[7a<b@dDdEeGfIgLgOhQgThWgZe_cb`d]fYgVgThTgShTgTgVgWfYe[e[e[d[d]c^_cZiZj[jWjIcEWEQELFKGIDHBH@H=K8M5L5L6M;T@XCX=_:a:a:a;[=Y=X>X=W<Y@aKfR`VZYY[Y^Z`[b[dZfWgVhRhQgPhPhOhQgPhQhQhPgPhPhPhPhOgPhOhNgNhNhOhPgPhQhPhOgLgIcC_>W:Q:M9K4K2M2P1R2T4V7U9U:T9R:Q9P9O:N9N9M:N9O9O9O:P9P9Q9P:M9I:D=?A;G:K9N:R9R5T2U2S1Q2O3O6N8N:O9O9O9O:P9O9O9P9R:S:U;X;Z=^?`AbDdHgLgNhPgQhQhSgUhWf[e`be[fYgWgVgVgUgUgVgUgVgUgVgVfWfZc^_bXfUkTlUlPjD^ETENEKGJDIBH@I=K8L5L5L5N<U?X@Z9^8_8_9[;V=U<V=U=V?XG`P]T[X[Z][_]`^a``d^fYgUhRhOgKgKgKhLgNhOhOhQgPhQhQhPgPhPhPhQhQgQhRhRgRhQhNgMgKgGcC^=V:P9M5K2L1N2R2S3U7S8R:R9Q9P9O:P9O9O9N:M9L:M9M:O9P9P9P:N9J:C=>D:J9Q:S9V5V2W2T2S1R4P6O9N9O9O:O9O" },
  "fosa-p": { t: 107.25, p: 'bunny', d: "!,r(mPPR7T8V6S6O6L6J7G<F?CB@D>H=J<O<T>X<a@gDiGjHkJkIkIjJiHkIlIlIlHlFkFhEfEcDbA`?Z<T;K<I<J@FC@F>J<L<L;L<K<H=H=G=H=H=I<J=K<M;N<N;L<K<H<G>C?AB?E<I<N;R=W>[A_B`A`CaGcOfTeVeWdVeUeSfXeVfOfOeOfReSfUeVeXdZc]b_`c[dJcFbD`B^@[<[7Y5W6W5W6V9V:V;U<U<U;T<U<R=LOKPOQQOSLUHTFUCVBW@Y?^AaCdLfPfNfOfSdYa_^cXeUfSfPgPgPfRgSfTfUfVfWfVfVeWfXcW^SWQSRSQRSUTWVZW]X^Y`^_`^cZeVfPeJcE_A[>X=T;R;R<R;R;S;Q;Q;Q;O;N<N;M;K9I4I6F7C8??;F;M;T<Z?_CaEdDiFmFlFlEkFjKiMgNfMgLfLfLfKfJfIfHeEcAa>]<W:N;H;J<GCEHILLNNNNMNLJNFNCOBM@K>J>J<I<K<J<K<J;J<J<J<L=LCKAJ@J?H=G=E>D?@B=G;L;R<X?^CaFdHdJeKfLfLfNfNfOfUfZgXfSfRgSfTgTfVeXfZdZdZd]ca^eVfNdE_@W<R:Q;Q6T4V3X4X5X5W9W:W<W;X<Z=Y<Z=Y<X<Y=Z=^?cEeLfLeIgLfOeW]cZdWfTfQgPfPgOfQgSfTgUfVfVeWfVfVeVfWfYeZd[c]c``c^eXfSgNeGbC_?Z>X;V<T:R;O:O;O:O:P;O:N;N:M;L9I3H5E7@:<A:I;R<X?_CbEeFkGlHmImHmIjJhJfKfJfKfLfKfJfJeFeEcBb@_>[;W;N:J;J=GADFHKKNONNNMLKMGNEOBM@N>O=M<N;L;K<K<J<J<J;I<J;J;I<I;H<G=E=A@?C<G;L;R;V>]BaDcGeIfKfLfLfNgMfOgRfVgSfOgPgRfUfWfXeZd[d_ab^eXgQfKcEaA]>Z<Z5Y5W4U3T4T7T9U:T;U;U;U;U;U;V;W<Y<]>aBdEfNgQgNgPfUdZa_^cYdWfVeUfTgTfUfTfUfVfVfVfUfVeVfWfVfXeXeZd^ca_dZfSfMdFaA_?[>Y<P;O:P;Q:R;Q:Q:" },
  "volcan-p": { t: 82.63, p: 'bunny', d: "!$v&#PPJQ8S9O?M?NAQ@VGXJ^NcVk^jcgbceebdab^b^aZdXjSmRmRmRmMiJbL^M]P]T]WWXUYPZM]L^I`IaHcGdGbHdGeHgKfMgPgSfVfXeYeYeZcZ^W]W]T[T]Q[O[IXET@P>O=M;L:L;M:M:O:Q:U;X;Y>PORMUKVHXFZE]DbBg>d?]CXDUERDODLDGECF?H=J;L:L:M9K:K;I;GBHEGDCA=?;>;A:G;JAKBJDIFFIEKDOBRBVAZB^LVRQQONQNSLVJXIZI^G`GaFbEdDdBc?`<[;W9T:S9S;RBQCRERFRGTGUHWJXMZN]Q_UaXaZb^a[^Z[]^]_^`_b^c[dXgSgQjPlQmPkLfLaM^O^Q]U[WY[W^TbPcMdJdGeFfFeFfGfHgKhNhRgUgWfYeYfZcY^V^U]T[Q]NZIWFTBQ@N>M<M;L:M:M9P9R:W:Z<`>aAcAbBbAb@_BZDWEVERDPDNEKEGFDH@J=L<L;M9M:L:K:J;G<D?A@@?<>;>;C9K<N@MCLDIFGHDLCQBVBYB^CaCcEdEeEeEeCdBc?`<[:W:T9T:R;RAQ?QAR@VEXI[M[O_SdWc]c_c[^ZZ[[]^]`^b]cYfWgRgPiPmPlPlLgM`M_O^S[U[XYZW^U`QcNcKeHeGeEeFfGfGgJgMhOhSgVfXeZfZdZ`W^V]T[S]Q]O[KYGWCT?P=O<M;M9L:M9O:P9S9W;Z;RMRKRGSEVDTGVIWGYFZD]D[DYEXFWGUETENCHCBG>L;O;N9L;J:H;G<F?FEHEFDA><?;?:C:I>KBJCJFGGEKDPDUDZE^EaFbEdEeFeG`I^G`D`Ca?_=[:X:V:T9S" },
  "nube-p": { t: 85.28, p: 'bunny', d: "!(J {kKkRf[cd]jXlWkYhZd]aa]hYlYlXmWmTkOgPeUc]]bTfMeFd@h?gCcEbEcFbFaEbPbXXYT]S^V_X_[^`[bXeTdPfJeDb?^=X8V4S4O7O;P;R=U@]AaDcFeFeEdDc@a>]<Y:R;K<G>BB@D=E=F>G=E>F?F=D<D=?MFTHWGXFYCX?W>T;P;K=H?CC?I<P:U5]5`7_;[?Y?U>P>K=F=D>C=D=F<I;M;R;X<`>dCfIhMgShTfUfSfQfPePfOgP`NWOSOQP!&<$LRLUKXIZHZFZB[@]A`AdDfJgSi[hebi^j[g[d^``^dXfXfWgWgThNgLgPeUc]]cUgMgGfEeEeGdGbGdGcHcGeJfXa^YaWcXcZa`]cWeQfLfGdBb=_<Z:V:S9P9N:N;O=Q=V?]BbDdFfEeCdAb>^<Z9S:K<E@@C=E<F<G<E=E?D?E?C=C>AJIMMPOO!%P+CMPIPGODOAP@O=O=M<H>F?CD?J;Q8Y4_6`9^=Z@W>Q?M=G>C?A?A?C>E<J;M;R;W<^>bBfFgIgNhRgTgUeTfQeRfQgReP^MUOROQP!&=$KRKVJXHYFYDZA]A_AaBdEgLgSj^geci^j[f[d^a`]eXgUgQhOhNhPgReUdZa_ZdTgOhIgFeDeDcEaFbEcFbFbEdTcYW[U^S`UbWaZ``[cWfRfNfHdDc?`<Z9U7Q1N4N9O:Q<S>Y@_BcEdEeEeCd@a=^:W:R9M;H=D@@B>D<F=E>F>E>C;B9@;@JHNLOOP!%H+CLPJQFRDTBR?R>P<M<J<H?DB@G<K:P9U3[3_6^<[?Y?U>M=G=D>C=C=F<I;M;Q;V<[=a@dDfHgKhNhPgQgPfPeOgNlOmOeDUANDLELCOAR>Y?_AdDgM" },
  "selva-p": { t: 109.18, p: 'bunny', d: "!(m,{4K6G8G6H5K5N5P3R8S:Q<Q<P;N=J?EBAG?I<N<P<T6Z6^8b;f?jFjOmTkWiUiRhLgEcB^@Z?X=U<R<O<L<I=G?E?C@BB@C?F=H<L<N;O<Q<P;M=J@DC@G>H=J=L<O<S;W=Z?^@`BaDcFdIdKfMeOeReTdVdYbZb[a^`_`bacad`c]dZcZc[b]b^`^a_``_a]b[dWeTeQeNeKdJdHcFaD`B_B^?Z?X=U=R:N<K<I=F>D?BB?E=H<M<P<R<T<V=W>Z@^BaFdIeJeKfKfKfKeLfLfLfMfMfNfNgPfQfRfTfUfVeWeYcZa^_bXfSfOfOgOfRfUeVdYc[a_^aZdUeOfJfFdBa@_=Y;V:R:P:M5K3K3L2M2M5N6N9M:N:M:N:N9O:Q:Q:Q:R9Q:Q:O:M;G@CGEJDLAM?O=Q<U;X;]=`?bBeFfLhPgSgTgRgNfHcD`?Y<V:Q:P9L:I:F<D=B?@@>B<F:J:N9P9O9N;H>CA>F<J:N9S:W:[<_>a@b@cBdEgHgLhQgShUfXeZe]b`aacecfcfaf^e]d]d_d`ba`d_fYgUhQgNgKgIfGdCbBa?^=Z<X;S9M:H:E<B?@@=C;H9M:S:V;Z=]?`CdEeHfJgKgJgKgKhKgKgJgJgJgJgKgNhPhSgUgWgXfYd[a]_a[dWfRgOhMgMhPhTfWfXeZcZa^]bWfPhJgEe@aA]DVBT@T>R<R;Q9Q4R1Q2O1O2N4M6M9M:M9M9M:O9P9P9P:O9M:L9K;H;F>CDEJFKCLAM>P<S<U:Y;]=`?cCgHgMhRgShThQgLfFbB`>[<X;T:P9L9H;F<C=A??A=D:H:K:N9O9P9O:J=CA?E=G;K:N9S9X;]=`?cAdDeFgIgMhOhRgVfYd]b`aa_c`fagahaf_e`caac_d^d^e[eYgWhRgPeM_MWOTPROTOVOXKZI[H^E_D_C`Aa:Y4O2H4A7><=@=E;I:M:Q;T;W<Z>^AaEdFeIeJgKfLgKfLgKfKgLfLgMgNgPgQgRgSgUfVfXfYd[a_]bXeSgNfLgLgOgSfUfXdYc[a__`Y]UXRSQRRSRTRWN[K]H^E^C^A^?^>Z<W;T:Q:O7M3L3L3L3M5M7N" },
  "hype-p": { t: 72.98, p: 'bunny', d: "!&y%`PPYiVjTlTlVlXk]l]gYaTTRQRSRRSUVWWYX]W_X`XbXdYhZhYhZi[kZk[k_jbhfdg^gYfSgQgNfMfJeGcC^?Z?V;T:Q;O:L:I<E=A@@B>C=E<F8E5C6D3D-A5E:F;H<G<H<G<G<G<G:I:J:K:J:J:I;G;H;F<G;F;F<F<E<E>C>A@@D=H:M:R9U:W:X;Y;^=bAeFgLhPhTgUfXfZd]aa`b]d[fZi]m[m^p[m[k[jZh]m]m]m]mVWRSSVSZT]U_VaWbXdXe[j[k[j^g_c`bab_b`caab`e]eZeX`SZMSNRNRNTMXLZK^L`KaI_C[?W;S9Q:M9K:H;F;B>@@>B<E8C5D4D2C+A4D8F:G;G;G<F<E=D=C=D<D<F;G;G;H:H;H;H;G;G<F;E=E<D>B?A@@@@A?A>F<N;TBYE]F_D`EbCdEfHgLhOhRgUgWfXeZe]c_aa^c]eZfXfXfYfXfYfYfYfYfXfWgUgUgSdR^QVQSPSQTQVSZSURWT[U]U`VaUdVeWhXkYkXj]g]d]d]d^c_c`ab`e[fWhReM_MYOSOSOSPVNXLZK^J_IaHaE_A[=W;S9P:L:I:F<C>?A=D;H;I7H3G4E4D,@4D8E:G;G<G<E=D=D=D<D<F;F;G;H6E4D;H;G;F;G<E<F<D=D?A@@B=F<G;J:M:Q9T:X;^=bAeDfHeL_NXOTPSOSPVPYQ[S_T`UbVcXc[c^``_b]d[dYeYeXfXeXfXe" },
  "castillo-p": { t: 103.1, p: 'bunny', d: "!,c%}PIR5V7X6U7S9M9G:@>9A6G4N4R6R6T:T@SATCUEVGZH`McPaQ^R_Q^O^K^G]BZ?W=T;S<P;P<O>NANBMDMDJFIIDMCOAP@RBRCQBOCKDGEBG@J=L<M;O;P;P;S>S@TAUDVDXH[K`QbSdTdTfSfQfQfPfNiOoNnMoMnLnMnLnJkKiMgNgOgQgRgSgUfUgWfZd`bc]eYgTgPfMgKfJcJ`J_J^J[GXEVCT@Q?OBNCOCPCUCZF`HcMeNgOgQgRdRaR_S^S]U[WW]S`O`N_N_P_T^X[^ZbXcWeVgVgTgShQhMfIdC_>Y<V:S9R9Q3O1M2N2N7O9P9P9P:O9P9Q9R:S9S:R9Q9Q9Q:Q9P:O9K:F<=<8A6H8M:P>QAQ?S@RBSBSDUDVGYH[L`QaT_U^T]S^N^K]H[DZ@Y>V<S:P9M:K<J@JBKCKDJEIHELAPAPCOBLDJDFGBI@K=M<O;O9P9P;R>RATBSCUDYH^KbNdPfPgQhQhPhPgOhOfO`OaObOeNlNlNlOlOhPhRhQhQgQhQhRhSgThWf[eabd]gWgShPgKfHeE`F]G]G[HZEVCRAOAMCOCPCTDVDZF_GbJeMfQgRhSgRdR`R_S^R^T[WX[V`R`P`N_O^Q_U_[[`ZbYdXfXgVhSgQhMfHdC`?[=X:T:S9R6R1Q2Q1P2P3P6P8O9P9O9P:O9P9Q9Q:Q9Q9Q9Q:P9O:J;E<>>:D:I:M9Q9T:V;W@UATCUCTEWH[K`O_P^R^P^N^K]F[CY?V<T;S:P9P:O>NANBMCLEIGFLDP@RASBRCQCNCKDHEDE@H>I<L:M:O9P9Q;R?RATCUDWG[K_P`SbUcUeTfSgRhOhNgMkLpMoNpNoNoMoOoOmPjPhPhPgQhQhShSgWgZe`bc_fYgUhQhNgKeJaJ_J]J]GYFVCSAO@LAKCKDMCQCUDXD]F`HcIfLgNgOhQfRaQ`S_S]T[WZYW[U_T`QaO_O_P_R^W__ZbXeUfVfWhTgShNgIdD_?Z;V:S:S9Q3Q1Q2Q1P3P6P7N9O:N9O9O9O:P9O9P9" },
  "torre-p": { t: 96.12, p: 'bunny', d: "!&;,uOR8R9M7M7M8N9O;P>NALBIFDIBJ:L8N6P8T=T@UBVB[DcFfMlSnViVcTaQ`M[JXFUBQAO?M>L=L>MAODOEQFRGTFWGZI_JcLfPhQhTdSbSaQ_N[KXGUCQAN@M>L=L=M@NCODQERDTFWF[G_IcKeOgQiTdSaS`R_Q_NZJXFSCPBM@MBMCMDNFOEQESDVEYE^DaHcLcPdU`YZYUTSTSTTSUVTYQ]L_IaIbHjJoLqOpNoNoOnOpToVmVjWjVkVkVlZmWkVkSkQjOjNjKiIhFfBc?`=[<X<U;S;O;M=J=I=H<I=J<K<L;L<M;M;N:P;S;T;T<S;S<R<R<R<R<R=R<Q<Q<P>N?L@JCEEBJ>M;P;O;O;O=T?VAYD[DaFfJiOiQgRbQ`Q`P^N]JXFTBPAO@N?N=N?ODPFPGPGRGRGTGVITOSPSPSOSOTMXL]L`OcPdRdTaS`R`Q^N]KYHVCSAP@N>L=L=M@NCQDQETFTGWG[H`IbHcHgKhTdY`Y`W`S^NZIWFTBRAN?K>KBKBLCNDQBTDXD]DaHcLdRcW_^ZcVgQhPjNmNrPrRsQoQoPpTqXpVmUkSlSlSlTnRlRjPjPiOjNiLiHgDe@b=];X;U:R;Q;P:O;O;M;N;L;M;L<L;M<N<N;P<Q<Q<S<S<T=T<R<R<R;Q<Q9P7P;N=L?JAFDBG>K<M;O<O;O=P?R@VBWC[E_GcJeMgQhTgWcWaW`T`R^L[JWFTCRBO@M@L>L>N@NDNEOFPFRESEWF]HbLdOfRhTdTaTaR_Q^N]JZHXEVAR?P>M=M;M?NDODPFPGRFTGZG^G`FbFeHiQgX`Z`X`S^NZIUDQAL@L?KANBOBSCVCYF^GaIcLdPcUb[]cVhPiMiKpKqMqNqLoLoMpTqWoWmUjTlTlTmTnRkQkOjPiNjMiKhIhDe@b<Z;V;S;O:M<L;M;L;M;L;L<M;L;M;M;O;Q<T;U<U<T<R<R" },
});

;
// Fans of Karts · PvP, LOS OBJETOS NUEVOS POR LA RED: como con el Nerf y el Parche, cada navegador decide solo lo que les pasa a SUS karts (el
// tuyo y los de la máquina que mueve si es el anfitrión). Las Bellotas y la MechaVaca se lanzan en todos los navegadores ('obj') y cada uno mira
// si le dan a los suyos; el Martillo, el Spam, el Lag y la Microtransacción se mandan como golpe ('golpe') al dueño del kart, que lo aplica
// (o lo para con su Reembolso o su Bot) y le cuenta al autor que ha dado ('dado').
'use strict';

const GOLPES_NUEVOS = ['trompo', 'spam', 'lag', 'micro'];
// el número con el que se conoce a un kart en la sala: tu orden, la plaza de la máquina o el orden del rival
const pvpIdKart = k => (k.esJugador ? KPVP.orden : k.plaza != null ? k.plaza : k.remoto ? k.remoto.orden : null);
function pvpKartDe(id) {
  const C = CARRERA; if (id === KPVP.orden) return C.jugador;
  return C.karts.find(x => x.plaza === id) || KPVP.remotos[id] || null;
}

// lanzas Bellotas o la MechaVaca: los demás las ven salir
function pvpLanzaNuevo(o, k) {
  if (!KPVP.activo || k.remoto) return;
  const r1 = n => Math.round(n * 10) / 10, de = k.plaza != null ? k.plaza : KPVP.orden;
  if (o.tipo === 'bellota') pvpManda({ t: 'obj', de, tipo: 'bellota', x: r1(o.x), y: r1(o.y), idx: Math.round(o.idx * 100) / 100, lat: r1(o.lat), dlat: o.dlat, vel: Math.round(o.vel), fase: o.fase });
  else if (o.tipo === 'vacaSuelo') pvpManda({ t: 'obj', de, tipo: 'vaca', a: pvpIdKart(o.objetivo) });
}

// lo que llega de los objetos nuevos: cada uno devuelve true si el mensaje era de un objeto nuevo (y lo atiende); si no, sigue la función de pvp.js
function pvpObjetoNuevo(m, k, C) {
  if (m.tipo !== 'bellota' && m.tipo !== 'vaca') return false;
  if (!k || k.rendido) return true;
  if (m.tipo === 'bellota') C.sueltos.push({ tipo: 'bellota', x: m.x, y: m.y, idx: m.idx, lat: m.lat, dlat: m.dlat, vel: m.vel, autor: k, vida: 3.2, alto: 2, fase: m.fase || 0, mueve: mueveBellota });
  else pvpLlegaVaca(m, k, C);
  return true;
}
function pvpLlegaVaca(m, k, C) {
  const obj = pvpKartDe(m.a); if (!obj) return;
  C.sueltos.push({ tipo: 'vacaSuelo', x: obj.x, y: obj.y, objetivo: obj, t: 1.6, z: 90, autor: k, vida: 2.4, alto: 0, fase: 0, mueve: mueveVaca, pinta: pintaVacaCae });
  play('horn');
  if (obj.esJugador) { aviso('¡MECHAVACA!', 'Mira arriba. No, más arriba.', '#ff8fc8'); comenta(trf('%1 ha llamado a la MechaVaca. Va a por ti.', k.nombre)); }
}
// un golpe de los objetos nuevos que va a uno de mis karts
function pvpGolpeNuevo(m, k) {
  if (!GOLPES_NUEVOS.includes(m.tipo)) return false;
  if (k && !k.rendido) pvpAplicaGolpeNuevo(m, k);
  return true;
}
// el aviso de que has dado con un objeto nuevo
const AVISO_DADO_NUEVO = {
  trompo: nom => { aviso('¡BANEADO!', trf('%1 fuera de la partida (un ratito).', nom), '#5ef27a'); play('laugh'); },
  spam: nom => aviso('¡SPAM!', trf('%1 está enterrado en ventanas.', nom), '#3a7de0'),
  lag: nom => aviso('LAG', trf('A %1 le va a tirones.', nom), '#5ef27a'),
  micro: nom => aviso('¡COBRADO!', trf('%1 ha pagado sin rechistar.', nom), '#5ef27a'),
};
function pvpDadoNuevo(m, k) {
  if (!GOLPES_NUEVOS.includes(m.tipo)) return false;
  if (!k || m.a !== KPVP.orden) return true;
  const nom = m.p && PILOTO[m.p] ? tr(PILOTO[m.p].nombre) : k.nombre;
  misionSuma('tocado');
  AVISO_DADO_NUEVO[m.tipo](nom);
  return true;
}

// qué le hace a la víctima cada golpe nuevo; devuelve true si le ha dado (entonces se avisa al autor). yo = la víctima es mi kart
const GOLPE_NUEVO = {
  trompo(v, yo, quien, autor) {
    if (paraBot(v) || !golpea(v, 'trompo', autor)) return false;
    for (let i = 0; i < 12; i++) chispa(v.x, v.y, 8, azar(-50, 50), azar(-50, 50), azar(40, 90), 0.5, i & 1 ? '#e63946' : '#ffffff', 2);
    if (yo) { aviso('¡BANEADO!', 'Motivo: comportamiento sospechoso.', '#e63946'); comenta(trf('%1 te ha baneado. Puedes apelar en 30 días hábiles.', quien)); }
    return true;
  },
  spam(v, yo, quien) {
    if (yo) { SPAM.t = SPAM.dur; play('deny'); comenta(trf('%1 te ha suscrito a 40 boletines.', quien)); }
    else { v.tResbala = 0.9; v.giroRes = Math.random() < 0.5 ? -1 : 1; }
    return true;
  },
  lag(v, yo) {
    if (v.tInmune > 0) return false;
    v.lag = { n: 3, t: 0.15 }; if (yo) aviso('LAG', 'Ping: 999 ms.', '#ff3348');
    return true;
  },
  micro(v, yo, quien) {
    const n = Math.min(3, v.monedas || 0);
    if (!n) return false;
    v.monedas -= n; if (yo) aviso('MICROTRANSACCIÓN', trf('%1 te ha cobrado %2 monedas.', quien, n), '#ffcb3d');
    return true;
  },
};
// un golpe nuevo que va a uno de mis karts (el mío o uno de la máquina que muevo)
function pvpAplicaGolpeNuevo(m, autor) {
  const C = CARRERA, v = m.a === KPVP.orden ? C.jugador : C.karts.find(x => x.plaza === m.a && !x.remoto && x.ia);
  if (!v || v.fin) return;
  const quien = m.q && PILOTO[m.q] ? tr(PILOTO[m.q].nombre) : autor.nombre, yo = v.esJugador, aplica = GOLPE_NUEVO[m.tipo];
  if (aplica && aplica(v, yo, quien, autor)) pvpManda({ t: 'dado', tipo: m.tipo, a: m.de, p: yo ? undefined : v.piloto.id });
}

;
// Fans of Karts · PvP, LA SALA DE ESPERA Y LA DE AMIGOS (en grande, HTML encima del juego):
//   · la sala de espera: los 8 huecos con quién los ocupa (con su kart tuneado y su título), votar la pista entre tres (salen de la semilla de
//     la sala, iguales para todos), mensajes rápidos y, en las salas con amigos, el código para compartir y el botón EMPEZAR del anfitrión
//     (una carrera o una copa de 4).
//   · jugar con amigos: crear una sala (código de 4 letras) o entrar en la de otro. El enlace ?sala=CODIGO abre esta pantalla con el código puesto.
//   · por el canal de la sala también va lo que lleva puesto cada uno ('look') y los mensajes rápidos ('chat'; solo se manda el número de la frase).
'use strict';

const FRASES_RAPIDAS = ['GG', '¡LAG!', 'FUE EL NERF', 'REVANCHA'];
const SALA = { caja: null, clave: '', tLook: 0, copa: false, aviso: '', voto: null, amigos: null, claveAm: '', codigo: '', url: null, tChat: 0 };
SALA.url = (() => { try { const c = new URLSearchParams(location.search).get('sala'); return c ? c.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) : null; } catch (_) { return null; } })();

// ---------- lo que lleva cada uno ----------
function miLook() {
  const L = llevaPara(JUGABLES[PANT.piloto].id), t = llevaCos('titulo');
  return { lleva: Object.fromEntries(Object.entries(L).filter(([k]) => k !== 'titulo').map(([k, c]) => [k, c.id])), titulo: t ? t.id : null };
}
function pvpMandaLook(pide) { if (KPVP.canal) pvpManda(Object.assign({ t: 'look', pide: pide ? 1 : undefined }, miLook())); }
// la figura de un rival con lo que lleva (solo lo que existe y le sirve a ese piloto)
function figuraLook(id, look) {
  const L = {}; for (const [t, c] of Object.entries((look && look.lleva) || {})) if (COS[c] && COS[c].tipo === t && sirveA(COS[c], id) && t !== 'humo') L[t] = COS[c];
  const k = 'red|' + [id, L.ruedas, L.pintura, L.kart, L.skin].map(c => (c && c.id) || '').join('|');
  if (k === 'red|' + id + '||||') return figuraDe(id);
  return FIGURAS[k] || (FIGURAS[k] = figuraCon(id, L));
}
const humoLook = look => { const h = look && look.lleva && COS[look.lleva.humo]; return h && h.tipo === 'humo' ? h : null; };
function fotoLook(id, look) {
  const f = figuraLook(id, look), k = 'look-' + id + '|' + JSON.stringify((look && look.lleva) || {});
  if (FOTOS[k]) return FOTOS[k];
  const [cv2, x] = lienzo(48, 48); f.pinta(x, 24, 44, BASE_KART * 0.72, BASE_KART, Math.PI); return (FOTOS[k] = aUrl(cv2));
}
// en carrera: el kart del rival se viste en cuanto llega lo que lleva
function pvpAplicaLook(o) {
  const k = KPVP.activo && KPVP.remotos[o], look = KPVP.looks[o];
  if (!k || k.plaza != null || !look) return;
  k.fig = figuraLook(k.piloto.id, look); k.humoCos = humoLook(look);
}
// el humo del derrape de un rival: el que lleva puesto (lo pregunta colorHumo, en cosmeticos.js)
function colorHumoDeRival(k) {
  const h = k.humoCos;
  if (h.c === 'arcoiris') return ['#ff5c8a', '#ffcb3d', '#5ef27a', '#22e3ff', '#c35cff'][Math.floor(RELOJ * 12) % 5];
  return Math.random() < 0.5 ? h.c[0] : h.c[1];
}
// las fotos de los karts tuneados de los rivales se hacen en la pantalla de carga, como las del tuyo
function encolaFotosDeRivales() {
  if (!KPVP.activo) return;
  for (const j of KPVP.jugadores) {
    if (j.orden === KPVP.orden || !KPVP.looks[j.orden] || !PILOTO[j.piloto]) continue;
    const f = figuraLook(j.piloto, KPVP.looks[j.orden]); if (f !== figuraDe(j.piloto)) for (let n = 0; n <= 13; n++) COLA_FOTOS.push([f, n]);
  }
}
// al preparar la carrera: cada rival se viste con lo suyo (pvpPreparaKarts, en pvp.js, lo llama al final)
function pvpVisteRivales() {
  for (const [o, k] of Object.entries(KPVP.remotos)) {
    if (k.plaza != null) continue;
    pvpAplicaLook(+o);
    if (KPVP.salidos && KPVP.salidos[o]) { KPVP.listos[o] = true; k.ido = true; }      // en la copa: quien se fue en otra carrera ya no vuelve
  }
}

// ---------- los mensajes rápidos ----------
const nombreOrden = o => { const j = ((KPVP.info && KPVP.info.jugadores) || KPVP.jugadores || []).find(x => x.orden === o); return j ? (j.yo ? tr('TÚ') : String(j.nombre || '')) : '?'; };
function pvpEnviaChat(i) {
  if (!KPVP.canal || RELOJ - SALA.tChat < 1.2) return;
  SALA.tChat = RELOJ; pvpManda({ t: 'chat', f: i });
  KPVP.charla.push({ de: KPVP.orden, f: i, t: RELOJ }); misionSuma('chat');
}
function pvpOyeChat(m) {
  if (!(m.f >= 0 && m.f < FRASES_RAPIDAS.length)) return;
  KPVP.charla.push({ de: m.de, f: m.f, t: RELOJ }); if (KPVP.charla.length > 12) KPVP.charla.shift();
  if (PANT.id === 'carrera') comenta(nombreOrden(m.de) + ': ' + tr(FRASES_RAPIDAS[m.f]));
  else play('tick');
}
const charlaReciente = s => KPVP.charla.filter(c => RELOJ - c.t < s);

// lo que llega por el canal antes de lo de la carrera: lo que lleva cada uno, los mensajes y la copa. Devuelve true si el mensaje era suyo
function pvpMensajeDeSala(m) {
  if (m.t === 'look') { KPVP.looks[m.de] = { lleva: m.lleva || {}, titulo: m.titulo || null }; pvpAplicaLook(m.de); if (m.pide) pvpMandaLook(); return true; }
  if (m.t === 'chat') { pvpOyeChat(m); return true; }
  if (m.t === 'sigue') { pvpCopaSigue(m.i); return true; }
  if (m.t === 'rendir' && !KPVP.activo) { if (KPVP.salidos) KPVP.salidos[m.de] = true; return true; }
  return false;
}

// ---------- la sala de espera ----------
// las tres pistas a votar (salen de la semilla: todos ven las mismas)
// si alguien de la sala tiene el pase premium (info.premium), la tercera es de la Edición Premium
function pvpOpcionesPista(info) {
  const ids = PISTAS.filter(p => p.mundo > 0 && !p.premium).map(p => p.id), az = azarDe(((info && info.semilla) | 0) + 999), out = [];
  const prem = PISTAS.filter(p => p.premium).map(p => p.id), n = info && info.premium ? 2 : 3;
  while (out.length < n && ids.length) out.push(ids.splice(Math.floor(az() * ids.length), 1)[0]);
  if (info && info.premium && prem.length) out.push(prem[Math.floor(az() * prem.length)]);
  return out;
}
// al entrar en una sala, el juego dice si tiene el pase premium (una vez por sala)
function pvpDicePremium(info) {
  if (!info || !info.sala || SALA.premSala === info.sala || !KRED.red.premium) return;
  SALA.premSala = info.sala;
  KRED.red.premium(!!SAVE.premium).then(r => { if (r && r.sala === info.sala && r.estado === 'espera' && KPVP.busca) KPVP.info = r; }).catch(() => { /* servidor antiguo */ });
}
function fotoMapa(d) { const k = 'mapa-' + d.id; if (FOTOS[k]) return FOTOS[k]; const m = miniDePista(d); return m ? (FOTOS[k] = aUrl(m)) : null; }
function votaPista(id) {
  SALA.voto = id;
  KRED.red.votar(id).then(r => { if (r && r.sala && r.estado === 'espera' && KPVP.busca) KPVP.info = r; }).catch(() => { /* el sondeo lo arregla */ });
}
function empiezaSala() {
  SALA.aviso = '';
  KRED.red.empezar(SALA.copa).catch(e => { SALA.aviso = KRED.errorTexto(e); });
}
function compartirSala(codigo) {
  const url = location.origin + location.pathname + '?sala=' + codigo, txt = trf('¡Únete a mi sala de Fans of Karts! Código: %1', codigo);
  if (navigator.share) { navigator.share({ title: 'Fans of Karts', text: txt, url }).catch(() => { /* cancelado */ }); return; }
  try { navigator.clipboard.writeText(txt + ' ' + url).then(() => { SALA.aviso = tr('Enlace copiado: pégaselo a tus amigos.'); }); } catch (_) { SALA.aviso = url; }
}
// la frase de estado de la sala de espera
function estadoDeSala(arranca, info, priv, soyAnf) {
  if (arranca) return tr('¡A CORRER!') + ' · ' + tr(PISTAS[PANT.pista].nombre);
  if (!info) return tr('BUSCANDO CARRERA') + '…';
  if (priv) return soyAnf ? tr('Cuando estéis todos, pulsa EMPEZAR.') : tr('Esperando a que el anfitrión empiece.');
  if (info.faltan != null) return info.faltan > 0 ? trf('Empieza en %1 s (o al llenarse)', info.faltan) : tr('Arrancando…');
  return tr('Esperando a otro jugador…');
}
// una plaza de la sala: quién es, su título y lo último que ha dicho
function plazaHtml(j, info, priv, dicho) {
  if (!j) return el('div.kt-plaza.vacia', {}, el('span', {}, tr('MÁQUINA')));
  const look = j.yo ? miLook() : KPVP.looks[j.orden], tit = look && look.titulo && COS[look.titulo];
  return el('div.kt-plaza' + (j.yo ? '.yo' : ''), {},
    dicho[j.orden] != null ? el('div.kt-bocadillo', {}, tr(FRASES_RAPIDAS[dicho[j.orden]])) : null,
    img(j.yo ? fotoPiloto(j.piloto) : fotoLook(j.piloto, look)),
    el('b', {}, j.yo ? tr('TÚ') : String(j.nombre || '').slice(0, 12)),
    tit ? el('small', {}, tr(tit.nombre)) : null,
    priv && j.orden === info.anfitrion ? el('i', {}, tr('ANFITRIÓN')) : null);
}
function votoHtml(id, mio, votos) {
  const d = PISTAS.find(p => p.id === id), mapa = fotoMapa(d);
  return el('button.kt-voto' + (mio === id ? '.mio' : '') + (d.premium ? '.premium' : ''), { 'data-k': 1, on: () => votaPista(id), style: '--mundo:' + (d.premium ? '#ffcb3d' : MUNDOS[d.mundo - 1].color) },
    mapa ? img(mapa) : null, el('b', {}, tr(d.nombre)), el('small', {}, tr(d.premium ? 'EDICIÓN PREMIUM' : MUNDOS[d.mundo - 1].nombre)), el('span.ol', {}, trf('VOTOS: %1', votos[id] || 0)));
}
// lo que sale cuando ya hay sala: frases rápidas y votación de la pista
function chatYVotosHtml(info, lista) {
  const votos = info.votos || {}, mio = (lista.find(j => j.yo) || {}).voto || SALA.voto;
  return [
    el('div.kt-rapidas', {}, FRASES_RAPIDAS.map((f, i) => el('button.kt-btn.gris', { 'data-k': 1, on: () => pvpEnviaChat(i) }, tr(f)))),
    el('div.kt-h3.ol', {}, tr('VOTA LA PISTA')),
    el('div.kt-votos', {}, pvpOpcionesPista(info).map(id => votoHtml(id, mio, votos))),
    info.premium ? el('p.kt-nota.premium', {}, tr(SAVE.premium ? 'Tienes el pase premium: toda la sala puede votar una pista de la Edición Premium.' : 'Alguien de la sala tiene el pase premium: hoy podéis votar una pista de la Edición Premium.')) : null,
    el('p.kt-nota', {}, tr('Gana la más votada. Si nadie vota, elige el servidor.'))];
}
function codigoDeSalaHtml(info) {
  return el('div.kt-codigo', {}, el('span', {}, tr('CÓDIGO DE LA SALA')), el('b.kt-d.ol', {}, info.codigo || '----'),
    el('button.kt-btn', { 'data-k': 1, on: () => compartirSala(info.codigo) }, tr('COMPARTIR')));
}
function botonesDelAnfitrionHtml() {
  return el('div.kt-anfitrion', {},
    el('button.kt-btn' + (SALA.copa ? '.verde' : '.gris'), { 'data-k': 1, on: () => { SALA.copa = !SALA.copa; } }, tr(SALA.copa ? 'COPA DE 4 CARRERAS' : 'UNA CARRERA')),
    el('button.kt-btn.oro', { 'data-k': 1, on: empiezaSala }, tr('EMPEZAR')));
}
function notaDeBusqueda(info, arranca) {
  if (info || arranca) return null;
  return el('p.kt-nota', {}, tr(KPVP.tBusca > 40 ? 'Microblizz asegura que hay «millones de jugadores activos».' : 'Buscando a otros jugadores. Como mucho un minuto y salimos.'));
}
function cabeceraDeSala(priv, info) {
  return el('header.kt-head', {}, el('button.kt-back', { 'data-k': 1, on: pvpCancelar }, tr('SALIR')),
    el('h2.kt-d.ol', {}, tr(priv ? 'SALA CON AMIGOS' : 'CARRERA ONLINE')), el('div.kt-cuantos.kt-d.ol', {}, (info ? info.n : 1) + '/8'));
}
function pintaSalaHtml(arranca) {
  if (!SALA.caja) { SALA.caja = el('section.kt-scr', { id: 'kt-sala' }); document.body.appendChild(SALA.caja); }
  const info = KPVP.info, lista = info ? info.jugadores || [] : [{ orden: 0, nombre: '', piloto: JUGABLES[PANT.piloto].id, yo: true }];
  const priv = !!(info && info.privada), soyAnf = priv && info.anfitrion === info.orden, dicho = {};
  for (const c of charlaReciente(5)) dicho[c.de] = c.f;
  const w = el('div.kt-wrap', { style: 'max-width:720px' },
    priv ? codigoDeSalaHtml(info) : null,
    el('div.kt-estado.kt-d.ol' + (arranca ? '.ya' : ''), {}, estadoDeSala(arranca, info, priv, soyAnf)),
    notaDeBusqueda(info, arranca),
    soyAnf && !arranca ? botonesDelAnfitrionHtml() : null,
    SALA.aviso ? el('div.kt-aviso', { style: 'text-align:center;margin-top:6px' }, SALA.aviso) : null,
    el('div.kt-plazas', {}, [0, 1, 2, 3, 4, 5, 6, 7].map(i => plazaHtml(lista[i], info, priv, dicho))),
    info && !arranca ? chatYVotosHtml(info, lista) : null);
  SALA.caja.replaceChildren(cabeceraDeSala(priv, info), el('main.kt-body', {}, w));
  SALA.caja.hidden = false; NAV.raiz = null;
}
function pantallaPvpSala(dt) {
  paseo(22, 34); velo(0.4); calmaLienzo();
  KPVP.tBusca += dt;
  const info = KPVP.info;
  if (info && info.estado === 'espera') pvpDicePremium(info);
  if (info && info.orden != null && !KPVP.activo) KPVP.orden = info.orden;
  const arranca = KPVP.activo && PANT.encontrado > 0;
  if (arranca) { PANT.encontrado -= dt; if (PANT.encontrado <= 0) { SALA.caja.hidden = true; musica('menu'); empiezaCarga(); return; } }
  SALA.tLook -= dt; if (SALA.tLook <= 0 && KPVP.canal) { SALA.tLook = 3; pvpMandaLook(); }
  const clave = JSON.stringify([info, KPVP.looks, charlaReciente(5).length, arranca, SALA.copa, SALA.aviso, SALA.voto, Math.floor(KPVP.tBusca / 40)]);
  if (clave !== SALA.clave || !SALA.caja || SALA.caja.hidden) { SALA.clave = clave; pintaSalaHtml(arranca); }
  if (KPREMIOS.length) return;
  navega(SALA.caja, pvpCancelar);
}

// ---------- jugar con amigos: crear sala o entrar con un código ----------
function pintaAmigosHtml() {
  if (!SALA.amigos) { SALA.amigos = el('section.kt-scr', { id: 'kt-amigos' }); document.body.appendChild(SALA.amigos); }
  const caja = el('input.kt-input.kt-d', { 'data-k': 1, maxlength: 4, value: SALA.codigo, placeholder: 'ABCD', autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false', 'aria-label': tr('CÓDIGO DE LA SALA') });
  const entrar = () => {
    const c = (caja.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (c.length !== 4) { KPVP.error = 'El código tiene 4 letras.'; play('deny'); return; }
    SALA.codigo = c; SALA.copa = false; SALA.voto = null; pvpBuscar({ codigo: c });
  };
  caja.oninput = () => { caja.value = caja.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); SALA.codigo = caja.value; };
  caja.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); entrar(); } };
  const p = JUGABLES[PANT.piloto];
  const w = el('div.kt-wrap', { style: 'max-width:560px' },
    el('div.kt-amigo', {}, el('h3.kt-d.ol', {}, tr('CREAR SALA')),
      el('p', {}, tr('Te damos un código de 4 letras para tus amigos. Hasta 8 jugadores; los huecos, la máquina.')),
      el('button.kt-btn.verde.ancho', { 'data-k': 1, on: () => { SALA.copa = false; SALA.voto = null; pvpBuscar({ crear: true }); } }, tr('CREAR SALA'))),
    el('div.kt-amigo', {}, el('h3.kt-d.ol', {}, tr('ENTRAR CON UN CÓDIGO')),
      el('p', {}, tr('Escribe el código que te han pasado.')),
      el('div.kt-fila-cod', {}, caja, el('button.kt-btn.oro', { 'data-k': 1, on: entrar }, tr('ENTRAR')))),
    KPVP.error ? el('div.kt-aviso', {}, tr(KPVP.error)) : null,
    el('div.kt-amigo.kt-quien', {}, img(fotoPiloto(p.id)), el('p', {}, trf('Corres con %1. Para cambiar de piloto, vuelve atrás.', tr(p.nombre)))),
    el('p.kt-nota', {}, tr('Las salas con amigos no gastan caos ni dan puntos de liga. Microblizz las llama «contenido social».')));
  SALA.amigos.replaceChildren(el('header.kt-head', {}, el('button.kt-back', { 'data-k': 1, on: () => ve('pvp') }, tr('VOLVER')), el('h2.kt-d.ol', {}, tr('JUGAR CON AMIGOS')), el('div')), el('main.kt-body', {}, w));
  SALA.amigos.hidden = false; NAV.raiz = null;
}
function pantallaPvpAmigos() {
  paseo(18, 34); velo(0.4); calmaLienzo();
  const clave = KPVP.error + '|' + PANT.piloto;
  if (!SALA.amigos || SALA.amigos.hidden || clave !== SALA.claveAm) { SALA.claveAm = clave; pintaAmigosHtml(); }
  if (KPREMIOS.length) return;
  navega(SALA.amigos, () => ve('pvp'));
}

// ---------- la barra de mensajes rápidos en los resultados (y en la copa) ----------
const CHARLA = el('div', { id: 'kt-charla', hidden: true }); document.body.appendChild(CHARLA);
let CHARLA_VISTA = '';
function charlaVista() {
  const ver = (PANT.id === 'resultado' || PANT.id === 'pvp-copa') && CARRERA && CARRERA.pvp && !!KPVP.canal && !KPREMIOS.length;
  CHARLA.hidden = !ver; if (!ver) return;
  const lista = charlaReciente(8).slice(-3), k = lista.map(c => c.de + ':' + c.f + ':' + c.t).join('|');
  if (k === CHARLA_VISTA && CHARLA.childElementCount) return;
  CHARLA_VISTA = k;
  CHARLA.replaceChildren(el('div.kt-dichos', {}, lista.map(c => el('div', {}, el('b', {}, nombreOrden(c.de) + ': '), tr(FRASES_RAPIDAS[c.f])))),
    el('div.kt-rapidas', {}, FRASES_RAPIDAS.map((f, i) => el('button.kt-btn.gris', { on: () => { pvpEnviaChat(i); CHARLA_VISTA = ''; } }, tr(f)))));
}

// ---------- cada fotograma: quitar lo que no toca, cerrar el canal al salir del PvP y el enlace ?sala= ----------
function pvpSalaVista(dt) {
  if (SALA.caja && PANT.id !== 'pvp-busca' && !SALA.caja.hidden) SALA.caja.hidden = true;
  if (SALA.amigos && PANT.id !== 'pvp-amigos' && !SALA.amigos.hidden) SALA.amigos.hidden = true;
  if (SALA.url && PANT.id === 'titulo') { SALA.codigo = SALA.url; SALA.url = null; KPVP.error = ''; ve('pvp-amigos'); }
  if (KPVP.canal && !KPVP.busca && !KPVP.activo && !['resultado', 'pvp-copa', 'carga', 'carrera', 'pvp-busca'].includes(PANT.id)) pvpCierraCanal();
  charlaVista();
  pvpCopaPaso(dt);
}

;
// Fans of Karts · PvP, LA COPA ONLINE (salas con amigos: el anfitrión elige COPA DE 4 CARRERAS): la pista votada y las otras tres de su
// mundo, en el mismo canal de la sala. Los puntos se cuentan en cada navegador con lo que ha visto (los de la copa de siempre). Al acabar
// una carrera, el anfitrión (el de menor número que siga) pasa a la siguiente: con su botón o solo a los 20 s; si se ha ido, cualquiera a
// los 35 s. Solo la primera carrera va al servidor (las salas con amigos no dan puntos de liga). Ganar la copa da 150 de oro.
'use strict';

const KCOPA = { espera: 20, esperaCualquiera: 35, premio: 150 };
// la pista votada primero y luego las otras de su mundo
function pvpPistasCopa(id) {
  const d = PISTAS.find(p => p.id === id); if (!d) return [id];
  return [id, ...pistasDe(d.mundo - 1, !!d.premium).map(p => p.id).filter(x => x !== id)].slice(0, 4);
}
const pvpSoyAnfitrionCopa = () => KPVP.orden === Math.min(...KPVP.jugadores.filter(j => j.orden === KPVP.orden || !KPVP.salidos[j.orden]).map(j => j.orden));
const pvpCopaFin = () => !!KPVP.copa && KPVP.carrera >= KPVP.copa.pistas.length - 1 && !KPVP.activo;

// al acabar cada carrera online: las misiones y, en la copa, sus puntos
function pvpAlAbrirResultados() {
  const C = CARRERA;
  if (!C.pvp) return;
  const yo = C.orden.indexOf(C.jugador) + 1;
  misionSuma('carreras'); if (yo === 1) misionSuma('gana'); if (yo <= 3) misionSuma('podio');
  if (KPVP.copa) pvpCopaSuma(C);
}
function pvpCopaSuma(C) {
  const Q = KPVP.copa; if (Q.sumada === KPVP.carrera) return;
  Q.sumada = KPVP.carrera; Q.ultimos = {}; Q.tSig = 0; Q.nombres = Q.nombres || {};
  C.orden.forEach((k, i) => {
    const id = pvpIdKart(k); if (id == null) return;
    const p = KD.carrera.puntosDeCopa(i + 1, PUNTOS_COPA);
    Q.puntos[id] = (Q.puntos[id] || 0) + p; Q.ultimos[id] = p;
    Q.nombres[id] = { nombre: k.esJugador ? null : k.nombre || tr(k.piloto.nombre), piloto: k.piloto.id, yo: k.esJugador };
  });
}
// quien se va en plena copa (o se queda sin red) ya no cuenta para elegir anfitrión
function pvpApuntaSalidos() { if (KPVP.salidos) for (const k of pvpRivales()) if (k.ido) KPVP.salidos[k.remoto.orden] = true; }

// ---------- pasar a la siguiente ----------
function pvpCopaSiguiente() {
  if (!KPVP.copa || KPVP.activo || pvpCopaFin()) return;
  const i = KPVP.carrera + 1;
  [0, 250, 500].forEach(ms => setTimeout(() => pvpManda({ t: 'sigue', i }), ms));      // por si se pierde uno
  pvpCopaInicia(i);
}
function pvpCopaSigue(i) {
  if (!KPVP.copa || !(i > KPVP.carrera) || i >= KPVP.copa.pistas.length) return;
  if (PANT.id === 'resultado' || PANT.id === 'pvp-copa') pvpCopaInicia(i); else KPVP.copaPendiente = i;      // aún en la meta: en cuanto veas los resultados
}
function pvpCopaInicia(i) {
  const Q = KPVP.copa; KPVP.copaPendiente = null; Q.tSig = 0;
  KPVP.carrera = i;
  Object.assign(KPVP, { activo: true, listoYo: false, listos: {}, salida: false, tEnvio: 0, tEspera: 0, n: 0, cerrado: false, resultado: null, remotos: {} });
  pvpReparte({ semilla: (KPVP.semilla | 0) + i * 7919 });
  const ip = PISTAS.findIndex(p => p.id === Q.pistas[i]); PANT.pista = ip >= 0 ? ip : 0;
  musica('menu'); empiezaCarga();
}
// cada fotograma (pvp-sala.js): la cuenta para seguir
function pvpCopaPaso(dt) {
  const Q = KPVP.copa;
  if (!Q || KPVP.activo || !KPVP.canal || (PANT.id !== 'resultado' && PANT.id !== 'pvp-copa')) return;
  Q.tSig = (Q.tSig || 0) + dt;
  if (KPVP.copaPendiente != null && Q.tSig > 3) { pvpCopaInicia(KPVP.copaPendiente); return; }
  if (pvpCopaFin()) return;
  if ((pvpSoyAnfitrionCopa() && Q.tSig > KCOPA.espera) || Q.tSig > KCOPA.esperaCualquiera) pvpCopaSiguiente();
}
// salir de la sala (desde los resultados o la copa)
function pvpSalirSala() {
  if (KPVP.copa && !pvpCopaFin()) { pvpManda({ t: 'rendir' }); pvpManda({ t: 'rendir' }); }
  musica('menu'); KPVP.copa = null; pvpCierraCanal(); ve('pvp');
}
function pvpOtraCarrera() {
  musica('menu'); KPVP.copa = null; pvpCierraCanal();
  if (KPVP.privada) { KPVP.error = ''; ve('pvp-amigos'); } else { ve('pvp'); pvpBuscar(); }
}
// los botones de los resultados del PvP
function pvpBotonesResultado() {
  if (KPVP.copa) {
    boton(pvpCopaFin() ? 'COPA: FINAL' : 'VER LA COPA', 4, 144, 114, () => ve('pvp-copa'), 13, '#5ef27a');
    boton('SALIR', 122, 144, 114, pvpSalirSala, 13);
  } else {
    boton(KPVP.privada ? 'OTRA SALA' : 'OTRA CARRERA', 4, 144, 114, pvpOtraCarrera, 13, '#ff5c8a');
    boton('MENÚ', 122, 144, 114, pvpSalirSala, 13);
  }
}

// ---------- la clasificación de la copa ----------
function pantallaPvpCopa() {
  const Q = KPVP.copa; if (!Q) { ve('pvp'); return; }
  paseo(18, 34); velo(0.7); marco(4, 4, 232, 136);
  const fin = pvpCopaFin(), N = Q.pistas.length;
  escribeB(lx, tr(fin ? 'COPA ONLINE: FINAL' : 'COPA ONLINE'), PW / 2, 8, '#5ef27a', '#1c1028', 'centro');
  mini(lx, trf('CARRERA %1 DE %2', KPVP.carrera + 1, N), PW / 2, 20, '#ffffff', '#1c1028', 'centro');
  const T = Object.entries(Q.puntos).map(([id, p]) => ({ id, p, n: Q.nombres[id], mas: Q.ultimos[id] || 0 })).sort((a, b) => b.p - a.p);
  T.slice(0, 8).forEach((t, i) => {
    const y = 30 + i * 11;
    if (t.n.yo) { lx.fillStyle = '#4a2f72'; lx.fillRect(8, y - 2, 224, 11); }
    escribe(lx, puestoTxt(i + 1), 12, y, COLOR_PUESTO[Math.min(i, 3)], '#1c1028');
    lx.fillStyle = (PILOTO[t.n.piloto] || PILOTO.ceo).color; lx.fillRect(36, y + 1, 4, 5);
    escribe(lx, t.n.yo ? tr('TÚ') : String(t.n.nombre || '').slice(0, 14), 44, y, t.n.yo ? '#ffffff' : '#d8d2ea', '#1c1028');
    if (t.mas) mini(lx, '+' + t.mas, 190, y + 1, '#5ef27a', null, 'der');
    escribe(lx, String(t.p), 226, y, '#ffcb3d', '#1c1028', 'der');
  });
  if (fin) {
    const yo = T.findIndex(t => t.n.yo) + 1;
    if (!Q.premiado) { Q.premiado = true; if (yo === 1) { avisaPremio('¡COPA ONLINE!', [daPremio({ oro: KCOPA.premio })], '#5ef27a'); guardaPartida(); } }
    mini(lx, yo === 1 ? tr('¡Copa tuya! Microblizz ya está preparando el nerf.') : trf('Has quedado %1 en la copa.', puestoTxt(yo)), PW / 2, 124, '#ffe9a8', '#1c1028', 'centro');
    boton(KPVP.privada ? 'OTRA SALA' : 'OTRA CARRERA', 4, 144, 114, pvpOtraCarrera, 13, '#ff5c8a');
    boton('MENÚ', 122, 144, 114, pvpSalirSala, 13);
  } else {
    const sig = PISTAS.find(p => p.id === Q.pistas[KPVP.carrera + 1]), anf = pvpSoyAnfitrionCopa();
    mini(lx, trf('SIGUIENTE: %1', sig ? tr(sig.nombre) : '?'), PW / 2, 120, '#ffe9a8', '#1c1028', 'centro');
    mini(lx, anf ? trf('Sigue sola en %1 s', Math.max(0, Math.ceil(KCOPA.espera - (Q.tSig || 0)))) : tr('El anfitrión decide cuándo seguir.'), PW / 2, 129, '#bdb6d6', '#1c1028', 'centro');
    boton('SALIR', 4, 144, 72, pvpSalirSala, 13);
    boton('RESULTADOS', 80, 144, 72, () => ve('resultado'), 13);
    if (anf) boton('SIGUIENTE', 156, 144, 80, pvpCopaSiguiente, 13, '#5ef27a');
  }
  PANT.atras = () => ve('resultado');
}

;
// Fans of Karts · EL MENÚ PRINCIPAL en HTML, con los botones de Fans of Rumble (core/css/menus.css): JUGAR grande y naranja en el
// centro, TUTORIAL y PVP a los lados (violetas, con su dibujo) y abajo la fila de baldosas: TIENDA, PASE, AYUDA y OPCIONES. El título en
// pixel art y el paseo de fondo siguen pintándose en el lienzo (pantallas.js). La capa se coloca y se escala sobre el lienzo.
'use strict';

const SVG_MENU = {
  tutorial: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5l3 3L8 20.5a2.2 2.2 0 0 1-3-3z" fill="#ff8a1f" style="stroke: var(--outline)" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 14l1.6 1.6M12 11.4l1.4 1.4" stroke="#b3360a" stroke-width="1.4" stroke-linecap="round"/><path d="M15 6c-.5-2 .3-3.6 1.6-3.8.2 1.6-.4 2.6-1.6 3.8zM16 7c1.6-1.4 3.4-1.6 4.6-.6-1.2 1.2-2.8 1.4-4.6.6zM15.5 6.5c.6-1.8 2.2-2.8 3.6-2.4-.6 1.6-1.8 2.4-3.6 2.4z" fill="#5ef27a" style="stroke: var(--outline)" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  pvp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4" stroke="#20102c" stroke-width="2" stroke-linecap="round"/><path d="M5 4h8v7H5z" fill="#fff6ea" style="stroke: var(--outline)" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 4h2.7v2.3H5zM10.3 4H13v2.3h-2.7zM7.7 6.3h2.6v2.4H7.7zM5 8.7h2.7V11H5zM10.3 8.7H13V11h-2.7z" fill="#20102c"/><path d="M19 21V7" stroke="#20102c" stroke-width="2" stroke-linecap="round"/><path d="M19 7h-6.5l1.5 3-1.5 3H19z" fill="#ff5c8a" style="stroke: var(--outline)" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  tienda: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8h15l-1.2 12.2a1.6 1.6 0 0 1-1.6 1.4H7.3a1.6 1.6 0 0 1-1.6-1.4z" fill="#ffcb3d" style="stroke: var(--outline)" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" fill="none" stroke="#20102c" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="15" r="2.4" fill="#ff8a1f" style="stroke: var(--outline)" stroke-width="1.2"/></svg>',
  pase: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z" fill="#d08cff" style="stroke: var(--outline)" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 5v14" stroke="#20102c" stroke-width="1.4" stroke-dasharray="2 2"/><path d="M9 9.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#ffe07a" style="stroke: var(--outline)" stroke-width="1"/></svg>',
  ayuda: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z" fill="#63cfe0" style="stroke: var(--outline)" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.6 7.8a2.4 2.4 0 1 1 3.3 2.2c-.6.3-.9.7-.9 1.3v.3" fill="none" stroke="#20102c" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="14" r="1" fill="#20102c"/></svg>',
  opciones: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5" fill="#cdb9ea" style="stroke: var(--outline)" stroke-width="1.8"/><circle cx="12" cy="12" r="2.4" fill="#20102c"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="#20102c" stroke-width="2.4" stroke-linecap="round"/></svg>',
};
const MENU = { caja: null, clave: '' };
// el botón con su dibujo y su texto
const botonMenu = (cl, svg, txt, accion, extra) => el('button.' + cl, { 'data-k': 1, on: accion, html: SVG_MENU[svg] + '<span>' + txt + '</span>' + (extra || '') });

function pintaMenuHtml() {
  if (!MENU.caja) { MENU.caja = el('div', { id: 'kt-menu' }); document.body.appendChild(MENU.caja); }
  const pasePendiente = nivelPase() < KPASE.length && SAVE.xp % KECO.xpNivel >= KECO.xpNivel * 0.8;
  const aviso = '<i class="kt-punto"></i>';
  MENU.caja.replaceChildren(el('div.kt-menu-in', {},
    el('div.kt-menu-fila', {},
      botonMenu('side-mode.ol' + (tutoHecho() ? '' : '.kt-brilla'), 'tutorial', tr('TUTORIAL'), empiezaTutorial),
      el('button.btn-big.ol', { 'data-k': 1, on: () => ve('piloto') }, tr('JUGAR')),
      botonMenu('side-mode.ol.kt-pvp', 'pvp', tr('PVP'), () => { KPVP.error = ''; KPVP.aviso = ''; ve('pvp'); })),
    el('div.kt-menu-baldosas', {},
      botonMenu('home-tile', 'tienda', tr('TIENDA'), () => abreTienda('destacado')),
      botonMenu('home-tile', 'pase', tr('PASE'), () => ve('pase'), pasePendiente ? aviso : ''),
      botonMenu('home-tile', 'ayuda', tr('AYUDA'), () => ve('ayuda')),
      botonMenu('home-tile', 'opciones', tr('OPCIONES'), () => { ve('opciones'); PANT.vuelve = 'titulo'; }))));
  NAV.raiz = MENU.caja; NAV.i = 1;      // Intro (o A en el mando) va directo a JUGAR
}
// encima del lienzo, en su mitad de abajo, del tamaño que toque
function colocaMenu() {
  const r = rectoJuego(), alto = r.h * 0.38, esc = Math.min(r.w / 600, alto / 215);
  Object.assign(MENU.caja.style, { left: r.x + r.w / 2 + 'px', top: r.y + r.h * 0.545 + 'px', transform: 'translateX(-50%) scale(' + esc.toFixed(3) + ')' });
}
// cada fotograma del título (pantallas.js)
function menuPrincipal() {
  calmaLienzo();
  const clave = [IDIOMA_K, tutoHecho(), nivelPase(), SAVE.xp].join('|');
  if (!MENU.caja || MENU.caja.hidden || clave !== MENU.clave) { MENU.clave = clave; pintaMenuHtml(); }
  MENU.caja.hidden = false; colocaMenu();
  if (KPREMIOS.length) return;
  navega(MENU.caja, () => { /* en el título, atrás no hace nada */ });
}
function menuVista() { if (MENU.caja && PANT.id !== 'titulo' && !MENU.caja.hidden) MENU.caja.hidden = true; }

;
// Fans of Karts · LA CAPA QUE GIRA CON EL JUEGO: con «Jugar en: horizontal» y el móvil de pie (o «vertical» con el móvil tumbado) el
// lienzo se pinta girado un cuarto de vuelta (principal.js: GIRADA). Las pantallas en HTML (menú principal, tienda, pase, salas online,
// monedero, caos, mensajes rápidos y la ventana de cuenta) van todas dentro de esta capa, que gira igual; así se ven del mismo lado
// que el juego. Lo que va «fijo» dentro de ella se coloca respecto a la capa (porque está girada), no respecto a la pantalla.
'use strict';

const CAPA = document.createElement('div'); CAPA.id = 'kt-capa'; document.body.appendChild(CAPA);
const EN_CAPA = '.kt-scr, .kt-modal, #kt-menu, #kt-charla, #kt-monedero, #fok-energia, #fok-cuenta, #scr-confirm';
let CAPA_GIRO = '';
function giraCapa() {
  for (const e of document.querySelectorAll('body > :is(' + EN_CAPA + ')')) CAPA.appendChild(e);      // las que se crean después también entran
  const w = window.innerWidth, h = window.innerHeight, k = GIRADA + '|' + w + '|' + h;
  if (k === CAPA_GIRO) return;
  CAPA_GIRO = k;
  const s = CAPA.style; CAPA.classList.toggle('girada', !!GIRADA);
  if (GIRADA === 90) Object.assign(s, { left: w + 'px', top: '0px', width: h + 'px', height: w + 'px', transform: 'rotate(90deg)' });
  else if (GIRADA === 270) Object.assign(s, { left: '0px', top: h + 'px', width: h + 'px', height: w + 'px', transform: 'rotate(-90deg)' });
  else Object.assign(s, { left: '0px', top: '0px', width: w + 'px', height: h + 'px', transform: 'none' });
}
// dónde está el dibujo del juego dentro de la capa (en píxeles de CSS): para colocar encima el menú principal
function rectoJuego() { return { x: OX / DPR, y: OY / DPR, w: PW * ESC / DPR, h: PH * ESC / DPR }; }

// ---------- arrastrar con el dedo cuando está girada: el navegador no sabe desplazar una caja girada, así que se hace a mano ----------
// (el dedo se mueve en la pantalla; se pasa a los ejes de la capa y se mueve lo que tenga barra: la lista hacia arriba y abajo, las pestañas a los lados)
const ARRASTRE = { x: 0, y: 0, movido: false };
const desplazable = (e, eje) => {
  for (let n = e; n && n !== CAPA; n = n.parentElement) {
    const cs = getComputedStyle(n), ov = eje === 'y' ? cs.overflowY : cs.overflowX;
    if ((ov === 'auto' || ov === 'scroll') && (eje === 'y' ? n.scrollHeight > n.clientHeight : n.scrollWidth > n.clientWidth)) return n;
  }
  return null;
};
CAPA.addEventListener('touchstart', e => { const t = e.touches[0]; ARRASTRE.x = t.clientX; ARRASTRE.y = t.clientY; ARRASTRE.movido = false; ARRASTRE.ini = e.target; }, { passive: true });
CAPA.addEventListener('touchmove', e => {
  if (!GIRADA) return;
  const t = e.touches[0], dx = t.clientX - ARRASTRE.x, dy = t.clientY - ARRASTRE.y;
  ARRASTRE.x = t.clientX; ARRASTRE.y = t.clientY;
  // en los ejes de la capa: girada 90° su «abajo» es la izquierda de la pantalla y su «derecha» es abajo (270°: al revés)
  const ly = GIRADA === 90 ? -dx : dx, lx = GIRADA === 90 ? dy : -dy;
  const caja = Math.abs(ly) >= Math.abs(lx) ? desplazable(ARRASTRE.ini, 'y') : desplazable(ARRASTRE.ini, 'x');
  if (caja) { if (Math.abs(ly) >= Math.abs(lx)) caja.scrollTop -= ly; else caja.scrollLeft -= lx; }
  if (Math.abs(dx) + Math.abs(dy) > 1) ARRASTRE.movido = true;
  e.preventDefault();
}, { passive: false });
// un arrastre no cuenta como toque en un botón
CAPA.addEventListener('click', e => { if (GIRADA && ARRASTRE.movido) { e.stopPropagation(); e.preventDefault(); ARRASTRE.movido = false; } }, true);

;
// Fans of Karts (prototipo) · ARRANQUE: el tamaño de la pantalla (la del juego, de 240 × 160, se amplía todo lo que cabe), dónde van los
// botones para el dedo (debajo del juego con el móvil de pie; a los lados con el móvil tumbado), las fotos de los karts que se van
// haciendo mientras estás en los menús, y el bucle: la carrera avanza a pasos fijos de 1/60 s y se pinta una vez por fotograma.
// Con Opciones → «Jugar en» se puede jugar tumbado o de pie aunque el móvil no gire la pantalla: se pinta todo un cuarto de vuelta girado.
// Para probar: ?pista=oficinas|cementerio|nube entra directo a una carrera, &piloto=bunny… elige piloto, &auto=1 hace que conduzca solo,
// &dif=0|1|2 pone el nivel (becario, empleado o CEO) y &dedos=1 enseña los botones del móvil en el ordenador.
'use strict';

const cv = document.getElementById('cv'), mc = cv.getContext('2d');
let DPR = 1, ESC = 3, OX = 0, OY = 0, RELOJ = 0, ACUM = 0, ULTIMO = 0;
let GIRADA = 0, LW = 240, LH = 160;
// la resolución del lienzo: la del móvil, salvo que no le dé para 50 fotogramas por segundo; entonces se baja (en pixel art casi no se nota)
let DPR_TOPE = 3, MEDIDA = { n: 0, t: 0 };      // el cuarto de vuelta que pone el juego (0, 90 o 270 grados) y el tamaño de la pantalla tal como se pinta
const PASO = 1 / 60;
const BOT = [];      // los botones para el dedo: { id, x, y, w, h, txt } en píxeles de la pantalla tal como se pinta

// los bordes que tapa el móvil (la muesca, la barra de abajo): arriba, derecha, abajo, izquierda
function bordesSeguros() {
  const cs = getComputedStyle(document.getElementById('seguro'));
  return [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(v => (parseFloat(v) || 0) * DPR);
}
// «Jugar en: horizontal» con el móvil de pie (o «vertical» con el móvil tumbado): se pinta girado y el móvil se coge del otro modo
function giroDePantalla(dedos) {
  const dePie = cv.height > cv.width * 1.1, tumbado = cv.width > cv.height * 1.1;
  return !dedos ? 0 : AJUSTES.pantalla === 'horizontal' && dePie ? 90 : AJUSTES.pantalla === 'vertical' && tumbado ? (anguloSistema() === 270 ? 90 : 270) : 0;
}
function giraBordes(m) { return GIRADA === 90 ? [m[1], m[2], m[3], m[0]] : GIRADA === 270 ? [m[3], m[0], m[1], m[2]] : m; }
// el juego, lo más grande que quepa; con un número entero de píxeles por punto si así no se pierde mucho sitio
function escalaDelJuego(W, H, vertical, dedos) {
  const e = Math.min(W / PW, (vertical && dedos ? H * 0.6 : H) / PH), entero = Math.floor(e);
  return entero >= 1 && entero / e > 0.86 ? entero : e;
}
function ajusta() {
  DPR = Math.min(DPR_TOPE, window.devicePixelRatio || 1);
  const w = Math.max(160, window.innerWidth), h = Math.max(160, window.innerHeight);
  cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const dedos = ENT.tactil;
  GIRADA = giroDePantalla(dedos);
  const m = giraBordes(bordesSeguros());
  LW = GIRADA ? cv.height : cv.width; LH = GIRADA ? cv.width : cv.height;
  const W = LW - m[1] - m[3], H = LH - m[0] - m[2], vertical = H > W * 1.1, enCarrera = PANT.id === 'carrera' || PANT.id === 'carga';
  const e = escalaDelJuego(W, H, vertical, dedos);
  ESC = e;
  OX = Math.round(m[3] + (W - PW * e) / 2);
  // de pie y en carrera, el juego va arriba para dejar los pulgares abajo; en los menús, centrado
  OY = Math.round(m[0] + (vertical && dedos && enCarrera ? Math.min((H - PH * e) / 2, H * 0.12) : (H - PH * e) / 2));
  BOT.length = 0; HM = 0;
  if (!dedos) return;
  if (vertical) botonesDePie(m, W, H, e); else botonesTumbado(m, W, H, e);
  for (const b of BOT) { b.x = Math.round(b.x); b.y = Math.round(b.y); b.w = Math.round(b.w); b.h = Math.round(b.h); }
}
// de pie: los botones, debajo del juego, en la zona de los pulgares
function botonesDePie(m, W, H, e) {
  const oy = Math.round(m[0] + Math.min((H - PH * e) / 2, H * 0.12)), y0 = oy + PH * e, alto = LH - m[2] - y0, u = Math.min(W * 0.25, alto * 0.36), sep = u * 0.12;
  const yB = Math.min(y0 + alto * 0.58, LH - m[2] - u * 1.15), x0 = m[3] + W * 0.035, x1 = m[3] + W * 0.965;
  BOT.push({ id: 'izq', x: x0, y: yB, w: u, h: u, txt: '<' }, { id: 'der', x: x0 + u + sep, y: yB, w: u, h: u, txt: '>' });
  BOT.push({ id: 'derrapa', x: x1 - u * 1.25, y: yB - u * 0.1, w: u * 1.25, h: u * 1.1, txt: 'DERRAPE' });
  BOT.push({ id: 'usa', x: x1 - u * 1.25, y: yB - u * 0.1 - sep - u * 0.75, w: u * 1.25, h: u * 0.75, txt: 'OBJETO' });
  BOT.push({ id: 'freno', x: x0, y: yB - sep - u * 0.6, w: u * 2 + sep, h: u * 0.6, txt: 'FRENO' });
}
// tumbado: a los lados del juego; si no caben, pisan un poco sus esquinas de abajo (y el marcador se aparta: HM)
function botonesTumbado(m, W, H, e) {
  const hueco = OX - m[3], x0 = m[3] + W * 0.008, x1 = m[3] + W * 0.992;
  const u = Math.max(H * 0.2, Math.min(H * 0.3, (hueco + PW * e * 0.08 - W * 0.008) / 2.12)), sep = u * 0.12, yB = m[0] + H * 0.96 - u;
  BOT.push({ id: 'izq', x: x0, y: yB, w: u, h: u, txt: '<' }, { id: 'der', x: x0 + u + sep, y: yB, w: u, h: u, txt: '>' });
  BOT.push({ id: 'derrapa', x: x1 - u * 1.3, y: yB - u * 0.1, w: u * 1.3, h: u * 1.1, txt: 'DERRAPE' });
  BOT.push({ id: 'usa', x: x1 - u * 1.3, y: yB - u * 0.1 - sep - u * 0.8, w: u * 1.3, h: u * 0.8, txt: 'OBJETO' });
  BOT.push({ id: 'freno', x: x0, y: yB - sep - u * 0.55, w: u * 2 + sep, h: u * 0.55, txt: 'FRENO' });
  HM = limita(Math.ceil((x0 + u * 2 + sep - OX) / e) + 2, 0, 44);
}
function botonApretado(b) { for (const v of DEDOS.values()) if (v === b.id) return true; return false; }
function pintaUnBoton(b, g) {
  const ap = botonApretado(b);
  mc.fillStyle = '#1c1028'; mc.globalAlpha = 0.55; mc.fillRect(b.x + g, b.y, b.w - 2 * g, b.h); mc.fillRect(b.x, b.y + g, b.w, b.h - 2 * g);
  mc.fillStyle = ap ? '#ffcb3d' : b.id === 'derrapa' ? '#ff8a1f' : b.id === 'usa' ? '#7c3aed' : '#4a2f72'; mc.globalAlpha = ap ? 0.85 : 0.5;
  mc.fillRect(b.x + g, b.y + g, b.w - 2 * g, b.h - 2 * g);
  mc.globalAlpha = 0.95;
  const flecha = b.txt.length === 1, es = Math.max(1, Math.floor(flecha ? b.h / 16 : Math.min(b.h / 16, b.w / (anchoTexto(tr(b.txt)) + 8))));
  escribeB(mc, tr(b.txt), Math.round(b.x + b.w / 2), Math.round(b.y + b.h / 2 - 3.5 * es), ap ? '#1c1028' : '#ffffff', ap ? '#fff3a0' : '#1c1028', 'centro', es);
  mc.globalAlpha = 1;
}
function pintaBotones() {
  if (!ENT.tactil || PANT.id !== 'carrera' || PANT.pausa) return;
  const g = Math.max(2, Math.round(ESC * 0.75)), conGiro = inclLista();
  for (const b of BOT) if (!(conGiro && (b.id === 'izq' || b.id === 'der'))) pintaUnBoton(b, g);      // con el giroscopio no hacen falta las flechas
}

// ---------- las fotos de los karts: se van haciendo en los ratos libres (menús), una foto cada vez para que el menú no dé tirones,
// y lo que falte, en la pantalla de carga ----------
const COLA_FOTOS = [];
let FOTO_EN_CURSO = null;
function encolaFotos() { for (let n = 0; n <= 13; n++) for (const p of PILOTOS) COLA_FOTOS.push([figuraDe(p.id), n]); }
function haceFotos(ms) {
  const t0 = performance.now();
  while (performance.now() - t0 < ms) {
    if (!FOTO_EN_CURSO) {
      if (!COLA_FOTOS.length) return 0;
      const [f, n, esc] = COLA_FOTOS.shift();
      if (f.listo(n)) continue;
      FOTO_EN_CURSO = { f, n, t: f.empieza(esc || BASE_KART * Math.pow(RAZON_NIVEL, n)) };
    }
    const q = FOTO_EN_CURSO;
    if (q.f.sigue(q.t)) { if (!q.f.listo(q.n)) q.f.niveles[q.n + EXTRA_FOTO] = q.t; FOTO_EN_CURSO = null; }
  }
  return COLA_FOTOS.length + (FOTO_EN_CURSO ? 1 : 0);
}
// las de los adornos y los objetos de una pista (son pequeñas: se hacen de golpe al cargarla)
function precalienta(P) {
  const figs = new Set(P.cosas.filter(c => c.fig).map(c => c.fig));
  for (const id of ['moneda', 'regalo0', 'regalo1', 'regalo2', 'gashapon0', 'gashapon1', 'gashapon2', 'nerf', 'parche', 'cono', 'reloj', 'dron']) figs.add(figCosa(id));
  for (const f of figs) for (let n = 0; n <= 16; n++) if (!f.listo(n)) f.niveles[n + EXTRA_FOTO] = f.tira(BASE_COSA * Math.pow(RAZON_NIVEL, n));
  for (const id of LISTA_OBJETOS) iconoDe(OBJETOS[id].fig);
}

// vigila que la carrera vaya a 50 fotogramas por segundo; si no, baja la resolución (o la calidad HD)
function vigilaRendimiento(dt) {
  if (!(PANT.id === 'carrera' && !PANT.pausa && (DPR_TOPE > 1 || CAL === 2) && dt > 0)) return;
  MEDIDA.n++; MEDIDA.t += dt;
  if (MEDIDA.n < 90) return;
  if (MEDIDA.t / MEDIDA.n > 1 / 50) {
    if (CAL === 2) { ponCalidad(1); comenta('Tu móvil iba justo: imagen clásica por esta vez. La HD está en Opciones.'); }
    else if (DPR > 1) { DPR_TOPE = Math.max(1, Math.floor(DPR) - 1); ajusta(); }
  }
  MEDIDA.n = 0; MEDIDA.t = 0;
}
// la lógica del fotograma: pasos fijos de la carrera, o las fotos de los karts en los menús
function avanzaLogica(dt) {
  if (PANT.id === 'carrera' && (!PANT.pausa || CARRERA.pvp)) {     // en PvP la pausa no para la carrera (el rival sigue)
    ACUM += dt;
    let n = 0;
    while (ACUM >= PASO) { pasoCarrera(PASO); ACUM -= PASO; if (++n >= 5) { ACUM = 0; break; } }
    if ((COLA_FOTOS.length || FOTO_EN_CURSO) && dt < 1 / 40) haceFotos(2);      // las fotos grandes de la HD que se vayan pidiendo, poco a poco
  } else { PULSOS.salta = false; PULSOS.usa = false; if (PANT.id !== 'carga') haceFotos(5); }
}
// a la pantalla de verdad (girada un cuarto de vuelta si toca)
function volcadoAPantalla() {
  if (GIRADA === 90) mc.setTransform(0, 1, -1, 0, cv.width, 0); else if (GIRADA === 270) mc.setTransform(0, -1, 1, 0, 0, cv.height); else mc.setTransform(1, 0, 0, 1, 0, 0);
  mc.fillStyle = '#150b21'; mc.fillRect(0, 0, LW, LH);
  const w = Math.round(PW * ESC), h = Math.round(PH * ESC), g = Math.max(2, Math.round(ESC));
  mc.fillStyle = '#3a2a52'; mc.fillRect(OX - g, OY - g, w + 2 * g, h + 2 * g);
  if (EN_MUNDO) modoUI();
  mc.imageSmoothingEnabled = false;
  mc.drawImage(LU, OX, OY, w, h);
  pintaBotones();
  giraCapa();      // las pantallas en HTML giran con el juego (capa-girada.js)
}
function fotograma(ahora) {
  const dt = Math.min(0.1, (ahora - ULTIMO) / 1000 || 0); ULTIMO = ahora; RELOJ += dt;
  vigilaRendimiento(dt);
  mando(); inclVigila();
  avanzaLogica(dt);
  pintaPantalla(dt);
  vigilaMusica();
  motorSuena(CARRERA.jugador, PANT.id === 'carrera' && (!PANT.pausa || !!CARRERA.pvp));
  volcadoAPantalla();
  requestAnimationFrame(fotograma);
}

// ---------- arranque ----------
(() => {
  const q = new URLSearchParams(location.search);
  ENT.tactil = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) || q.get('dedos') === '1';
  ENT.autoGas = AJUSTES.autoGas === 'si' || (AJUSTES.autoGas === 'auto' && ENT.tactil);
  preparaDedos(); ajusta();
  window.addEventListener('resize', ajusta);
  window.addEventListener('orientationchange', () => setTimeout(ajusta, 250));
  document.addEventListener('visibilitychange', () => { if (document.hidden && PANT.id === 'carrera' && CARRERA.estado === 'corre') PANT.pausa = true; });
  encolaFotos();
  const ip = PISTAS.findIndex(p => p.id === q.get('pista')), ij = JUGABLES.findIndex(p => p.id === q.get('piloto'));
  if (ij >= 0) PANT.piloto = ij;
  if (q.get('dif')) AJUSTES.dificultad = limita(+q.get('dif') | 0, 0, 2);
  if (q.get('jugar')) AJUSTES.pantalla = q.get('jugar');
  PISTA = creaPista(PISTAS[Math.max(0, ip)]); PISTA.idioma = IDIOMA_K; PISTA.dif = nivelDif(); preparaIA(PISTA);
  musica('menu');
  if (q.get('auto') === '1') PANT.auto = true;
  if (ip >= 0) { PANT.pista = ip; PANT.mundo = PISTAS[ip].mundo - 1; PANT.premium = !!PISTAS[ip].premium; empiezaCarga(); }
  ajusta();
  document.getElementById('carga').hidden = true; NUCLEO.listo();   // la splash de core (ADR 091) espera a esto para irse
  requestAnimationFrame(t => { ULTIMO = t; fotograma(t); });
})();

;
// Fans of Karts (prototipo) · CUENTA: la ventana en HTML (encima del lienzo) con la fila de cuenta de core (guardar con Google o email,
// entrar, cerrar sesión, borrar: core/js/sistema/cuenta-pantalla.js la deja en window.filaCuenta). Se abre desde Opciones (pantallas.js).
'use strict';
const CAJA_CUENTA = document.createElement('section'); CAJA_CUENTA.id = 'fok-cuenta'; CAJA_CUENTA.className = 'screen modal'; CAJA_CUENTA.hidden = true;
document.body.appendChild(CAJA_CUENTA);
function abreCuenta() {
  if (!window.filaCuenta) return;
  CAJA_CUENTA.innerHTML = '<div class="modal-card"><h3 class="ol">' + tr('CUENTA') + '</h3><div class="opt-list"></div><button class="btn-ghost ol" id="fok-cuenta-ok">' + tr('VOLVER') + '</button></div>';
  CAJA_CUENTA.querySelector('.opt-list').appendChild(window.filaCuenta);
  CAJA_CUENTA.hidden = false; UI.toque = null;
  document.getElementById('fok-cuenta-ok').onclick = () => { play('select'); CAJA_CUENTA.hidden = true; };
}
hook('cuenta', () => { if (!CAJA_CUENTA.hidden) abreCuenta(); });

;
// Fans of Karts · VOLUMEN: la ventana en HTML (encima del lienzo) con las dos barras de core, Efectos y Música (OPCIONES.sonido, ADR 037).
// Se abre desde Opciones y desde la pausa del PvP (pantallas.js). Los números viven en AJUSTES (js/ajustes.js).
'use strict';
const CAJA_SONIDO = document.createElement('section'); CAJA_SONIDO.id = 'fok-sonido'; CAJA_SONIDO.className = 'screen modal'; CAJA_SONIDO.hidden = true;
document.body.appendChild(CAJA_SONIDO);
function abreSonido() {
  const barra = campo => [() => AJUSTES[campo], v => { AJUSTES[campo] = v; guardaAjustes(); applyVolume(); }];
  CAJA_SONIDO.innerHTML = '<div class="modal-card"><h3 class="ol">' + tr('SONIDO Y MÚSICA') + '</h3><div class="opt-list"></div><button class="btn-ghost ol" id="fok-sonido-ok">' + tr('VOLVER') + '</button></div>';
  CAJA_SONIDO.querySelector('.opt-list').appendChild(OPCIONES.sonido({ efectos: barra('vol'), musica: barra('mus') }));
  CAJA_SONIDO.hidden = false; UI.toque = null;
  document.getElementById('fok-sonido-ok').onclick = () => { play('select'); CAJA_SONIDO.hidden = true; };
}
