// Fans Of · paquete games/karts/paquetes/juego-2.js (construir, ADR 276): 2 archivos; la tabla de líneas va en games/karts/paquetes/juego-2.js.lineas.json
// Fans of Karts (prototipo) · LA CARRERA: la parrilla (Microblizz sale delante, que para eso ha comprado la carrera, y tú el último),
// la cuenta atrás con su salida turbo (o su Error 37 si aprietas demasiado pronto), las vueltas, los puestos, lo que se recoge,
// la goma elástica de los rivales y el final. Va a pasos fijos de 1/60 de segundo, así corre igual en todas las pantallas.
'use strict';

const CARRERA = { estado: 'nada', reloj: 0, tCuenta: 0, luz: 4, karts: [], jugador: null, sueltos: [], orden: [], vueltas: 3, llegados: 0, tMeta: 0, tCierre: -1,
  sal: { desde: 9, antes: false }, tFrase: 8, puestoAntes: 8, resultado: null, def: null };
// frases del comentarista cuando no pasa nada (el resto salen con lo que ocurre en la carrera)
const FRASES_CARRERA = [
  'Microblizz recuerda: correr es gratis. Frenar, 4,99 €.',
  'Esta carrera podría cerrarse en cualquier momento.',
  'El CEO ha comprado la curva siguiente.',
  'Recursos Humanos está viendo la carrera. Sonríe.',
  'Próximamente: carril derecho de pago.',
  'Los rivales no hacen trampas. Es una «función».',
  'El circuito se cierra por mantenimiento todos los martes.',
  'Phony ya prepara el remaster de esta vuelta, a 70 €.',
  'Lola vende café en la meta. Es lo único que funciona aquí.',
];

// la pista se construye una vez; si se repite la misma, solo se reponen las monedas y los regalos
function preparaPista(def) {
  if (!PISTA || PISTA.def !== def || PISTA.idioma !== IDIOMA_K || PISTA.dif !== nivelDif()) { PISTA = creaPista(def); PISTA.idioma = IDIOMA_K; PISTA.dif = nivelDif(); preparaIA(PISTA); }
  else { for (const m of PISTA.monedas) m.t = 0; for (const c of PISTA.regalos) c.t = 0; }
}
function nuevaCarrera(def, idPiloto) {
  const C = CARRERA;
  preparaPista(def);
  const P = PISTA, N = P.N, pvp = typeof KPVP !== 'undefined' && KPVP.activo;    // en PvP corren los humanos (los mueve la red), tú y la máquina en los huecos hasta 8
  const otros = PILOTOS.filter(p => p.id !== idPiloto && p.id !== 'ceo' && p.id !== 'survivalbot').sort(() => Math.random() - 0.5);
  const crono = !pvp && !COPA.activa && def.mundo !== 0 && PANT.modo === 'crono';     // contrarreloj: tú solo (crono.js)
  const parrilla = pvp ? pvpParrilla(idPiloto) : crono ? [PILOTO[idPiloto]] : [PILOTO.ceo, PILOTO.survivalbot, ...otros, PILOTO[idPiloto]], ult = parrilla.length - 1;
  const niveles = [0.965, 0.95, 0.935, 0.92, 0.905].sort(() => Math.random() - 0.5);
  C.karts = parrilla.map((p, i) => {
    const k = creaKart(p, i === ult, P.parrilla[pvp ? pvpCasilla(i) : i]);
    if (i < ult && (!pvp || pvpEsIA(i))) creaIA(k, IA.nivel[p.id] || niveles.pop() || 0.92, i);
    k.idx = avanceEn(P, k.x, k.y); k.avance = k.idx - N; k.puesto = i + 1;
    return k;
  });
  if (PANT.auto) creaIA(C.karts[ult], 0.97, 7);       // ?auto=1: el kart del jugador conduce solo (para probar)
  C.def = def; C.jugador = C.karts[ult]; C.sueltos.length = 0; C.orden = C.karts.slice(); C.pvp = pvp;
  C.estado = 'cuenta'; C.reloj = 0; C.tCuenta = 3.7; C.luz = 4; C.llegados = 0; C.tMeta = 0; C.tCierre = -1; C.vueltas = 3; C.tFrase = 9; C.puestoAntes = C.karts.length; C.resultado = null;
  C.sal.desde = 9; C.sal.antes = false; C.regaloVisto = false;
  if (pvp) pvpPreparaKarts(C);
  modoDeCarrera(C, def, pvp);      // contrarreloj y espejo (crono.js)
  tutoPrepara(C, def);      // en La Madriguera: el tutorial (tutorial.js)
  borraChispas(); VISTA.listo = false; AVISO.t = 0; TICKER.t = 0;
  M.tmT = 1;
  sigueCamara(C.jugador, 1);
  if (def.borde === 'vacio' && dificultad().barandilla) comenta('Nivel becario: Microblizz ha puesto barandillas. Te las descontará del sueldo.');
}

// ---------- la cuenta atrás: devuelve false si en PvP aún no han cargado todos (y el paso se queda ahí) ----------
function pasoCuenta(C, dt) {
  if (C.pvp && !pvpEsperaSalida(C, dt)) return false;      // en PvP la cuenta no empieza hasta que los dos han cargado
  C.tCuenta -= dt;
  const luz = Math.ceil(C.tCuenta);
  if (luz !== C.luz && luz <= 3) { C.luz = luz; if (luz > 0) play('tick'); }
  const pulsa = ENT.salida;
  if (pulsa && !C.sal.antes) C.sal.desde = C.tCuenta;      // cuándo empezó a apretar
  C.sal.antes = pulsa;
  if (C.tCuenta <= 0) { C.estado = 'corre'; play('go'); salidaDeCarrera(C, pulsa); }
  return true;
}
// la salida: turbo si se aprieta justo a tiempo, «Error 37» si demasiado pronto, y algunos rivales salen con turbo
function salidaDeCarrera(C, pulsa) {
  const yo = C.jugador;
  if (pulsa && C.sal.desde <= 0.6) { daTurbo(yo, 1, 1.36, true); aviso('¡SALIDA TURBO!', '', '#ffcb3d'); }
  else if (pulsa && C.sal.desde > 1.7) { yo.estado = 'parado'; yo.tEstado = 0.9; aviso('ERROR 37', 'Los servidores están ocupados.', '#ff3348'); play('deny'); comenta('Demasiados jugadores intentando salir a la vez.'); }
  for (const k of C.karts) if (k.ia && Math.random() < 0.2) { k.ia.tSalida = 0; daTurbo(k, 0.8, 1.3, true); }
}
// la goma elástica (algo más rápidos si el jugador se escapa, algo más lentos si se queda atrás) y el dron que devuelve a la pista a una IA atascada
function gomaYAtasco(k, yo, dt) {
  const gap = (k.avance - yo.avance) * PASO_VIA;
  k.ia.factor = k.ia.nivel * (yo.fin ? 1 : gomaDe(gap));
  if (k.estado === 'normal' && Math.abs(k.v) < 7 && k.ia.tSalida <= 0) { k.tAtasco += dt; if (k.tAtasco > 2.2) rescata(k); } else k.tAtasco = 0;
}
// el jugador que lleva 7 s sin avanzar (encajado contra un muro, dando vueltas…) también recibe al dron
function vigilaQuieto(k, dt) {
  k.tQuieto = (k.tQuieto || 0) + dt;
  if (k.tQuieto > 7) { if (k.avance - (k.avQuieto || 0) < 4) { rescata(k); comenta('Dron de rescate de Microblizz: primer viaje gratis. Los siguientes, ya veremos.'); } k.tQuieto = 0; k.avQuieto = k.avance; }
}
// un kart en un paso: leer mandos o pensar, el objeto, moverse
function pasoDeKart(C, k, dt) {
  const yo = C.jugador;
  if (k.remoto) { if (C.estado !== 'cuenta') pvpPasoRemoto(k, dt, C); return; }     // el rival del PvP: lo mueve lo que llega por la red
  if (k.ia) piensa(k, dt, C); else leeMandos(k);
  if (C.estado === 'cuenta') return;
  giraRuleta(k, dt);
  if (k.c.usa) usaObjeto(k, C);
  mueveKart(k, dt);
  if (k.ia) gomaYAtasco(k, yo, dt);
  else if (k === yo && C.estado === 'corre' && !k.fin && !C.pvp && k.estado === 'normal') vigilaQuieto(k, dt);
}
// el primer kart que toca el punto p (a menos de r2 de distancia al cuadrado, en el suelo y sin caer)
const kartQueToca = (C, p, r2) => C.karts.find(k => { const dx = k.x - p.x, dy = k.y - p.y; return dx * dx + dy * dy < r2 && k.z < 6 && k.estado !== 'cae'; });
function recogeMonedas(C, dt) {
  for (const m of PISTA.monedas) {
    if (m.t > 0) { m.t -= dt; continue; }
    const k = kartQueToca(C, m, 62);
    if (k) { m.t = 9; if (k.monedas < AJ.maxMonedas) k.monedas++; suena(k, 'moneda'); }
  }
}
function recogeRegalos(C, dt) {
  for (const c of PISTA.regalos) {
    if (c.t > 0) { c.t -= dt; continue; }
    const k = kartQueToca(C, c, 70);
    if (!k) continue;
    c.t = 2.4; cogeRegalo(k);
    for (let i = 0; i < 6; i++) chispa(c.x, c.y, 4, azar(-30, 30), azar(-30, 30), azar(30, 80), 0.4, i % 2 ? '#ffffff' : '#ffb3cf', 2);
  }
}
// los puestos, de más a menos adelantado (los que ya han llegado, por orden de llegada)
function actualizaPuestos(C) {
  C.orden.sort(KD.carrera.comparaPuestos);
  C.orden.forEach((k, i) => { k.puesto = i + 1; });
}
// si el kart ha empezado una vuelta nueva: mejor vuelta, avisos del jugador y llegada a meta
function cuentaVuelta(C, k) {
  const yo = C.jugador, v = Math.floor(k.avance / PISTA.N) + 1;
  if (v <= k.vuelta) return;
  if (k.vuelta >= 1) { const t = C.reloj - k.tVuelta; if (!k.mejorVuelta || t < k.mejorVuelta) k.mejorVuelta = t; }
  k.vuelta = v; k.tVuelta = C.reloj;
  if (v > C.vueltas) {
    k.fin = C.reloj; k.puestoFinal = ++C.llegados; k.derrape = 0;
    if (k === yo) llegaJugador();
  } else if (k === yo && v > 1) {
    if (v === C.vueltas) { aviso('¡ÚLTIMA VUELTA!', 'DLC no incluido.', '#ffcb3d'); play('hype'); M.tmT = 1.12; }
    else aviso(trf('VUELTA %1/%2', v, C.vueltas), '', '#ffffff');
  }
}
// las frases por cambio de puesto
function comentaPuesto(C, yo) {
  if (yo.puesto === C.puestoAntes) return;
  if (yo.puesto === 1) comenta('¡Vas en cabeza! Microblizz ya prepara un nerf.');
  else if (yo.puesto === C.karts.length && C.reloj > 6 && !C.pvp) comenta('Hemos escuchado tu feedback. No vamos a cambiar nada.');
  else if (yo.puesto < C.puestoAntes && C.orden[yo.puesto]) comenta(trf('Adelantas a %1.', tr(C.orden[yo.puesto].piloto.nombre)));
  C.puestoAntes = yo.puesto;
}
// corriendo: puestos, frases sueltas y el cierre de los servidores cuando ya han llegado todos los demás
function pasoCorriendo(C, yo, dt) {
  comentaPuesto(C, yo);
  C.tFrase -= dt;
  if (C.tFrase <= 0) { C.tFrase = 13 + Math.random() * 6; if (TICKER.t <= 0) comenta(elige(FRASES_CARRERA)); }
  if (C.llegados + (C.pvp ? pvpIdos() : 0) >= C.karts.length - 1 && C.tCierre < 0 && !C.crono) { C.tCierre = 20; comenta('Microblizz cierra los servidores de esta carrera en 20 segundos.'); }
  if (C.tCierre >= 0) { C.tCierre -= dt; if (C.tCierre <= 0) { yo.fin = C.reloj; yo.puestoFinal = ++C.llegados; yo.cerrado = true; llegaJugador(); } }
}
// el jugador: sentido contrario, y según el estado de la carrera, corriendo o ya en meta
function pasoDelJugador(C, dt) {
  const yo = C.jugador, via = PISTA.via[Math.floor(yo.idx) % PISTA.N];
  yo.tContra = !yo.fin && Math.cos(yo.ang - via.ang) < -0.35 && Math.abs(yo.v) > 10 ? yo.tContra + dt : 0;
  if (C.estado === 'corre') pasoCorriendo(C, yo, dt);
  else if (C.estado === 'meta') { C.tMeta += dt; if (C.tMeta > 3.4) terminaCarrera(); }
}
// lo que cruza la pista (vagonetas, cangrejos, bichos…) y lo que cae del cielo (rocas, témpanos, balones…)
function muevePistaViva(P, C) {
  if (P.moviles) for (const c of P.moviles) mueveMovil(c, C.reloj);
  if (P.caidas) for (const c of P.caidas) mueveCaida(c, C);
}
function pasoCarrera(dt) {
  const C = CARRERA, P = PISTA;
  muevePistaViva(P, C);
  if (TUTO.activo) tutoMira(C, dt);
  if (C.estado === 'cuenta') { if (!pasoCuenta(C, dt)) return; } else C.reloj += dt;
  if (C.pvp) pvpActualizaAnfitrion(C);      // quién mueve la máquina en el PvP
  for (const k of C.karts) pasoDeKart(C, k, dt);
  if (C.pvp) pvpEnvia(C, dt, C.estado === 'cuenta');
  if (C.estado === 'cuenta') return;
  for (let i = 0; i < C.karts.length; i++) for (let j = i + 1; j < C.karts.length; j++) chocanKarts(C.karts[i], C.karts[j]);
  recogeMonedas(C, dt); recogeRegalos(C, dt);
  mueveSueltos(C, dt);
  pasoObjetos2(C, dt);      // escudos, bots, lag, tren, imán (objetos-2.js)
  mueveChispas(dt);
  actualizaPuestos(C);
  for (const k of C.karts) if (!k.fin && !k.remoto) cuentaVuelta(C, k);      // la llegada del rival del PvP la dice él
  if (C.crono) grabaFantasma(C);
  pasoDelJugador(C, dt);
}
function llegaJugador() {
  const C = CARRERA, yo = C.jugador;
  C.estado = 'meta'; C.tMeta = 0; M.tmT = 1;
  if (C.pvp) pvpLlegada(C);
  creaIA(yo, 0.86, 0); yo.ia.tSalida = 0;      // desde la meta conduce solo
  musica(yo.puestoFinal <= 3 ? 'win' : 'lose');
  aviso(yo.cerrado ? 'SERVIDORES CERRADOS' : '¡META!', C.crono ? tiempoTxt(yo.fin) : trf('Has quedado %1', puestoTxt(yo.puestoFinal)), yo.puestoFinal <= 3 ? '#ffcb3d' : '#ffffff');
}
// la clasificación final: los que han llegado, por orden de llegada; el resto, según iban
function terminaCarrera() {
  const C = CARRERA;
  C.orden.sort(KD.carrera.comparaFinal);
  C.resultado = C.orden.map((k, i) => ({ piloto: k.piloto, nombre: k.nombre, ido: !!k.ido, puesto: i + 1, tiempo: k.fin || 0, jugador: k.esJugador, monedas: k.monedas, mejor: k.mejorVuelta }));
  C.estado = 'resultado';
  if (C.pvp) pvpTermina();
  abreResultados();
}
// 1º, 2º… (en inglés: 1st, 2nd…)
function puestoTxt(n) { return IDIOMA_K === 'es' ? n + 'º' : n + (['th', 'st', 'nd', 'rd'][n] || 'th'); }
// 83.456 → 1:23.45
function tiempoTxt(t) { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }

;
// Fans of Karts (prototipo) · PvP, LA RED: la sesión de la cuenta (la misma que guardan los demás juegos en este navegador), las llamadas al
// servidor (karts_pvp8_buscar, karts_pvp8_privada, karts_pvp8_estado, karts_pvp8_votar, karts_pvp8_empezar, karts_pvp8_salir, karts_pvp8_cerrar,
// karts_pvp_clasificacion, karts_temporada) y el canal de la carrera por
// Supabase Realtime (difusión en 'karts-sala-<id>': cada jugador manda dónde va su kart y lo que lanza; pvp.js lo convierte en los karts rivales).
// También una red de PRUEBAS entre pestañas del mismo navegador (?pvp=local, solo para desarrollar), sin servidor ni cuenta.
'use strict';

const KRED = (() => {
  const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // pública: la seguridad la ponen las reglas de la base de datos
  const SESION = 'fansof-cuenta';
  const leer = () => { try { return JSON.parse(localStorage.getItem(SESION) || 'null'); } catch (e) { return null; } };

  // ---------- la sesión: si está cargado core (CUENTA), se usa; si no, la que dejó otro juego de Fans Of en este navegador ----------
  const conCuenta = () => typeof CUENTA !== 'undefined' && CUENTA.activa;
  async function pedir(ruta, cuerpo, token, ms = RED_TOPE.MS) {   // ms: la renovación del token lleva el tope largo de 60 s (ADR 418)
    const cab = { apikey: CLAVE, 'Content-Type': 'application/json' }; if (token) cab.Authorization = 'Bearer ' + token;
    const { r, cuerpo: texto } = await RED_TOPE.pideTexto(SERVIDOR + ruta, { method: 'POST', cache: 'no-store', headers: cab, body: JSON.stringify(cuerpo) }, ms);   // tope de 15 s (ADR 418)
    const datos = texto ? JSON.parse(texto) : null;
    if (!r.ok) throw new Error((datos && (datos.msg || datos.message || datos.error_description)) || ('HTTP ' + r.status));
    return datos;
  }
  let renovando = null;
  async function token() {
    const s = leer();
    if (!s || !s.refresh) throw new Error('sin_sesion');
    if (s.caduca - Date.now() > 60000) return s.access;
    // mismo cerrojo que core/js/sistema/cuenta.js: el token de renovación solo vale una vez y otra pestaña puede haberlo gastado ya
    const renovar = () => { const a = leer(); if (a && a.caduca - Date.now() > 60000) return Promise.resolve(a.access); return pedir('/auth/v1/token?grant_type=refresh_token', { refresh_token: (a || s).refresh }, null, RED_TOPE.MS_LARGO).then(d => {
      const n = { access: d.access_token, refresh: d.refresh_token, caduca: Date.now() + (d.expires_in || 3600) * 1000, usuario: d.user && d.user.id, invitado: !!(d.user && d.user.is_anonymous), email: (d.user && d.user.email) || '' };
      try { localStorage.setItem(SESION, JSON.stringify(n)); } catch (e) { /* sin guardar */ }
      return n.access;
    }); };
    if (!renovando) renovando = (navigator.locks ? navigator.locks.request('fansof-cuenta-renovar', renovar) : renovar()).finally(() => { renovando = null; });
    return renovando;
  }
  const rpc = async (nombre, cuerpo = {}) => (conCuenta() ? CUENTA.rpc(nombre, cuerpo) : pedir('/rest/v1/rpc/' + nombre, cuerpo, await token()));
  // ¿hay una cuenta vinculada (no invitado) con la que jugar?
  const vinculada = () => { if (conCuenta()) return !CUENTA.invitado; const s = leer(); return !!(s && s.refresh && s.invitado === false); };
  const errorTexto = e => {
    const m = String((e && e.message) || e);
    return /cuenta_no_vinculada|sin_sesion/.test(m) ? 'Para jugar PvP necesitas una cuenta vinculada: Opciones → Cuenta.'
      : /pvp_cerrado|could not find|schema cache|PGRST202|HTTP 404/i.test(m) ? 'El PvP de Karts todavía no está abierto en el servidor. Pronto.' : /refresh|jwt|token/i.test(m) ? 'Tu sesión ha caducado: vuelve a abrir el juego.'
      : /sala_no_valida/.test(m) ? 'La sala ya no existe.' : /codigo_no_valido/.test(m) ? 'No hay ninguna sala con ese código.' : /sala_llena/.test(m) ? 'Esa sala ya está llena.'
      : /no_eres_anfitrion/.test(m) ? 'Solo el anfitrión puede empezar.' : 'Necesitas conexión para jugar PvP.';
  };

  // ---------- el canal de la carrera (Realtime, protocolo Phoenix): canal(sala, alMensaje, alEstado) → { enviar(datos), cerrar() } ----------
  function canal(sala, alMensaje, alEstado) {
    const topic = 'realtime:karts-sala-' + sala;
    let ws = null, ref = 0, latido = null, vivo = true, unido = false, reintentos = 0, cola = [];
    const manda = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(Object.assign({ ref: String(++ref) }, o))); };
    const abre = () => {
      if (!vivo) return;
      unido = false;
      ws = new WebSocket(SERVIDOR.replace('https', 'wss') + '/realtime/v1/websocket?apikey=' + CLAVE + '&vsn=1.0.0');
      ws.onopen = () => { reintentos = 0; manda({ topic, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } } }); };
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch (err) { return; }
        if (m.topic !== topic) return;
        if (m.event === 'phx_reply' && !unido) { unido = m.payload && m.payload.status === 'ok'; if (unido) { for (const d of cola) manda(d); cola = []; if (alEstado) alEstado('unido'); } }
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'k') alMensaje(m.payload.payload);
      };
      ws.onclose = () => { unido = false; if (!vivo) return; if (alEstado) alEstado('cortado'); if (reintentos++ < 6) setTimeout(abre, 400 * reintentos); else if (alEstado) alEstado('perdido'); };
      ws.onerror = () => { /* onclose se encarga */ };
    };
    abre();
    latido = setInterval(() => manda({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000);
    return {
      enviar(datos) { const d = { topic, event: 'broadcast', payload: { type: 'broadcast', event: 'k', payload: datos } }; if (unido) manda(d); else if (cola.length < 20) cola.push(d); },
      cerrar() { vivo = false; clearInterval(latido); try { if (ws) { manda({ topic, event: 'phx_leave', payload: {} }); ws.close(); } } catch (e) { /* ya cerrado */ } },
      get unido() { return unido; },
    };
  }

  /* Una red tiene buscar(piloto, aviso) → { cancelar() }. Mientras se espera, aviso(sala) cada vez que hay noticias, con sala = { sala, estado: 'espera', n, max, faltan, jugadores };
     cuando arranca, aviso(sala) con estado 'jugando' (y orden, pista, semilla, jugadores [{ orden, nombre, piloto, yo }]). Si falla: aviso(null, error).
     canal(sala, alMensaje, alEstado) abre el canal de la carrera; cerrar(sala, puesto, tiempo) apunta el resultado; clasificacion() da la lista. */
  const servidor = {
    nombre: 'Servidor',
    // opc: { codigo } entra en la sala de ese código; { crear: true } abre una sala con amigos (karts_pvp8_privada); sin opc, la búsqueda de siempre
    buscar(piloto, aviso, opc = {}) {
      let activo = true, tic = null, primera = false;
      const priv = opc.crear || opc.codigo, pide = priv ? ['karts_pvp8_privada', { p_piloto: piloto, p_codigo: opc.codigo || null }] : ['karts_pvp8_buscar', { p_piloto: piloto }];
      const sondeo = async () => {
        if (!activo) return;
        try {
          const r = await rpc(primera ? 'karts_pvp8_estado' : pide[0], primera ? {} : pide[1]);
          primera = true; servidor.ultimo = JSON.stringify(r).slice(0, 140);
          if (!activo) return;
          if (r && r.sala) { aviso(r); if (r.estado !== 'espera') { activo = false; return; } }
          else if (r && r.espera === false) { primera = false; }      // la sala se esfumó: se vuelve a buscar
          tic = setTimeout(sondeo, 1500);
        } catch (e) { activo = false; aviso(null, e); }
      };
      sondeo();
      return { cancelar() { if (!activo) return; activo = false; clearTimeout(tic); rpc('karts_pvp8_salir').catch(() => { /* da igual */ }); } };
    },
    canal: (sala, alMensaje, alEstado) => canal(sala, alMensaje, alEstado),
    cerrar: (sala, puesto, tiempo) => rpc('karts_pvp8_cerrar', { p_sala: sala, p_puesto: puesto, p_tiempo: tiempo == null ? null : Math.round(tiempo * 100) / 100 }),
    clasificacion: () => rpc('karts_pvp_clasificacion'),
    // irse en plena carrera resta puntos como un último puesto; el latido (cada ~30 s) deja que el servidor note a quien desaparece más de 3 minutos
    retirar: () => rpc('karts_pvp8_retirar').catch(() => { /* servidor antiguo */ }),
    latido: () => rpc('karts_pvp8_latido').catch(() => { /* da igual */ }),
    pendientes: () => rpc('karts_pvp8_pendientes').catch(() => []),
    votar: pista => rpc('karts_pvp8_votar', { p_pista: pista }),
    premium: p => rpc('karts_pvp8_premium', { p_premium: !!p }).catch(() => null),      // tengo el pase premium (servidor antiguo: no hace nada)
    empezar: copa => rpc('karts_pvp8_empezar', { p_copa: !!copa }),
    temporada: () => rpc('karts_temporada'),
  };

  // ---------- pruebas: varias pestañas del mismo navegador (BroadcastChannel). La de id más bajo hace de servidor: junta hasta 8 en 6 s y reparte la sala ----------
  const local = {
    nombre: 'Pruebas (pestañas)',
    espera: 6,
    buscar(piloto, aviso, opc = {}) {
      const codigo = opc.crear ? 'PRUE' : opc.codigo ? String(opc.codigo).toUpperCase() : null;
      const id = (opc.crear ? '0' : '') + Math.random().toString(36).slice(2, 8), bc = new BroadcastChannel('fok-pvp-pruebas' + (codigo ? '-' + codigo : '')), vistos = new Map([[id, { piloto, t: Date.now() }]]), t0 = Date.now();
      local.voto = null; local.arranque = null;
      let activo = true, tic = null;
      const para = () => { activo = false; clearInterval(tic); try { bc.close(); } catch (e) { /* ya cerrado */ } };
      const nombreDe = i => 'Pestaña ' + i.slice(0, 3).toUpperCase();
      const empieza = m => { para(); aviso({ sala: m.sala, estado: 'jugando', orden: m.ids.indexOf(id), pista: m.pista, semilla: m.semilla, n: m.ids.length, max: 8, faltan: 0, copa: !!m.copa, codigo: m.codigo, privada: !!m.codigo, jugadores: m.ids.map((x, i) => ({ orden: i, nombre: nombreDe(x), piloto: m.pilotos[i], yo: x === id })) }); };
      bc.onmessage = e => {
        const m = e.data; if (!activo || !m) return;
        if (m.t === 'busco') vistos.set(m.id, { piloto: m.piloto, t: Date.now(), voto: m.voto, copa: m.copa, prem: !!m.prem });
        else if (m.t === 'par' && m.ids.includes(id)) empieza(m);
      };
      // quién hay (los que llevan más de 3 s callados se quitan) y cuántos votos tiene cada pista
      const resumen = () => {
        for (const [k, v] of vistos) if (k !== id && Date.now() - v.t > 3000) vistos.delete(k);
        const ids = [...vistos.keys()].sort(), votos = {};
        for (const x of ids) { const v = vistos.get(x).voto; if (v) votos[v] = (votos[v] || 0) + 1; }
        return { ids, n: ids.length, votos };
      };
      const anuncia = ({ ids, n, votos }) => aviso({ sala: 'pruebas' + (codigo || ''), estado: 'espera', n, max: 8, orden: ids.indexOf(id), semilla: 777, codigo, privada: !!codigo, anfitrion: 0, votos, premium: ids.some(x => vistos.get(x).prem), faltan: codigo ? null : n >= 2 ? Math.max(0, Math.ceil(local.espera - (Date.now() - t0) / 1000)) : null,
        jugadores: ids.map((x, i) => ({ orden: i, nombre: nombreDe(x), piloto: vistos.get(x).piloto, yo: x === id, voto: vistos.get(x).voto })) });
      // el de id más bajo reparte la sala: la pista más votada (o una al azar) y la semilla
      const reparte = ({ ids, votos }) => {
        const masVotada = Object.entries(votos).sort((a, b) => b[1] - a[1])[0];
        const m = { t: 'par', sala: id + Date.now().toString(36), ids: ids.slice(0, 8), pilotos: ids.slice(0, 8).map(x => vistos.get(x).piloto), pista: masVotada ? masVotada[0] : (q => q[(Math.random() * q.length) | 0].id)(PISTAS.filter(p => p.mundo > 0 && !p.premium)), semilla: (Math.random() * 2147483647) | 0, copa: !!local.arranque, codigo };
        bc.postMessage(m); empieza(m);
      };
      const paso = () => {
        if (!activo) return;
        vistos.get(id).voto = local.voto; vistos.get(id).prem = !!local.premium; vistos.get(id).t = Date.now();
        bc.postMessage({ t: 'busco', id, piloto, voto: local.voto, prem: !!local.premium });
        const r = resumen();
        anuncia(r);
        const toca = codigo ? local.arranque != null : r.n >= 8 || (r.n >= 2 && Date.now() - t0 > local.espera * 1000);
        if (r.ids[0] === id && toca) reparte(r);
      };
      paso(); tic = setInterval(paso, 800);
      return { cancelar: para };
    },
    canal(sala, alMensaje, alEstado) {
      const bc = new BroadcastChannel('fok-pvp-sala-' + sala);
      bc.onmessage = e => alMensaje(e.data);
      setTimeout(() => alEstado && alEstado('unido'), 0);
      return { enviar: d => bc.postMessage(d), cerrar: () => bc.close(), unido: true };
    },
    puntos: 1000,
    retirar: () => Promise.resolve(), latido: () => Promise.resolve(), pendientes: () => Promise.resolve([]),
    votar: pista => { local.voto = pista; return Promise.resolve({}); },
    premium: p => { local.premium = !!p; return Promise.resolve({}); },
    empezar: copa => { local.arranque = !!copa; return Promise.resolve({}); },
    temporada: () => Promise.resolve({ n: 1, nombre: 'Despidos masivos', premio: null }),
    cerrar: (sala, puesto) => { const d = puesto === 1 ? 16 : puesto === 2 ? 4 : -8; local.puntos += d; return Promise.resolve({ estado: 'cerrada', puesto, puntos: local.puntos, delta: d }); },
    clasificacion: () => Promise.resolve({ lista: [{ nombre: 'Pepins', puntos: 1048, jugadas: 9, ganadas: 6 }, { nombre: 'Arkioner', puntos: 1012, jugadas: 4, ganadas: 2, yo: true }, { nombre: 'Fan#A1B2', puntos: 976, jugadas: 3, ganadas: 1 }], yo: { puntos: 1012, jugadas: 4, ganadas: 2, puesto: 2 } }),
  };

  const esLocal = () => { try { return new URLSearchParams(location.search).get('pvp') === 'local'; } catch (e) { return false; } };
  return { rpc, vinculada, errorTexto, servidor, local, get red() { return esLocal() ? local : servidor; }, esLocal };
})();
