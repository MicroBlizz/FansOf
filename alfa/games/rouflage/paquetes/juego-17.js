// Fans Of · paquete games/rouflage/paquetes/juego-17.js (construir, ADR 276): 6 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-17.js.lineas.json
// Fans of Rouflage · MI ESCENARIO EN EL TÍTULO (pedido por Daniel el 25-10-2026: «Mi escenario es bastante importante ahora»). Una tarjeta ancha
// debajo de EN LÍNEA con una foto pequeña de TU escenario de verdad (el suelo, la pintura, las pegatinas y los muebles, como en el editor) y que
// abre el editor. Antes solo se llegaba desde el PERFIL. La foto se rehace al volver al título solo si el escenario ha cambiado.
// La llama refrescaTitulo (titulo.js). Estilos en estilo-ayuda.css.
'use strict';

const TIT_ESC = { clave: '' };

function titEscPrepara() {
  if (E('b-tit-esc')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'tit-esc'; b.id = 'b-tit-esc';
  b.innerHTML = '<canvas width="208" height="132"></canvas><span class="tit-esc-txt"><b class="ol"></b><span></span></span><i data-icono="flecha"></i>';
  ponIcono(b.querySelector('i'), 'flecha');
  b.onclick = () => { play('select'); fire('rf-abre-escenario'); };
  const pvp = document.querySelector('#p-titulo .tit-pvp-caja'); if (pvp) pvp.after(b);
}
// la foto: el trozo con más muebles (o la entrada, si aún no hay), del tamaño justo para que se vea bien
function titEscFoto(cv) {
  const sala = escenarioSala(), M = escMundo(sala.id), c = cv.getContext('2d');
  const clave = JSON.stringify(escenarioDatos()); if (clave === TIT_ESC.clave) return; TIT_ESC.clave = clave;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0b0f1c'; c.fillRect(0, 0, cv.width, cv.height);
  const ms = sala.muebles || [];
  let cx, cy;
  if (ms.length) {      // el mueble con más muebles cerca: ahí se ve mejor lo que has hecho
    const mejor = ms.map(m => [m, ms.filter(o => Math.hypot(o.x - m.x, o.y - m.y) < 220).length]).sort((a, b) => b[1] - a[1])[0][0];
    cx = mejor.x; cy = mejor.y - 30;
  }
  else { const s = M.salida || [M.origen[0] + 200, M.origen[1] + 200]; cx = s[0]; cy = s[1]; }
  const ancho = 400, s = cv.width / ancho, alto = cv.height / s;
  cx = Math.max(ancho / 2, Math.min(M.W - ancho / 2, cx)); cy = Math.max(alto / 2, Math.min(M.H - alto / 2, cy));
  const R = { x0: cx - ancho / 2, y0: cy - alto / 2, x1: cx + ancho / 2, y1: cy + alto / 2 };
  c.setTransform(s, 0, 0, s, -R.x0 * s, -R.y0 * s);
  try {
    escPintaTrozo(c, M, R, sala.pint, escKs(s));
    pegPintaSala(c, sala, R);
    salaPintaCosas(c, sala, R, { k: escKs(s), personajes: [], sel: null, pops: {} });
  } catch (_) { TIT_ESC.clave = ''; }
  c.setTransform(1, 0, 0, 1, 0, 0);
}
function titEscPinta() {
  titEscPrepara(); const b = E('b-tit-esc'); if (!b) return;
  b.querySelector('b').textContent = tr('MI ESCENARIO');
  b.querySelector('.tit-esc-txt > span').textContent = tr('Decóralo, constrúyelo y juega ahí con tus amigos');
  try { titEscFoto(b.querySelector('canvas')); } catch (_) { /* sin foto: la tarjeta sirve igual */ }
}

;
// Fans of Rouflage · AVISOS AL MÓVIL (solo dentro de la app de Android; boceto 3 aprobado por Daniel el 23-10-2026): notificaciones que el propio móvil
// enseña a su hora, sin servidor. Las mismas normas que en Rumble (games/rumble/js/20d-avisos.js): como mucho 2 al día, nunca entre las 22:00 y las 9:00,
// y solo los próximos 3 días. Se programan al dejar la app en segundo plano y se borran al volver.
// · El permiso se pide con una ventana del juego (no la de Android de golpe) la primera vez que recoges el premio diario estando en racha.
//   SAVE.avisos: undefined (aún no se ha preguntado) · true · false. En OPCIONES hay un interruptor (solo en la app).
// · En la web no programa nada (avisosPlan se puede probar igual).
'use strict';
const AVR = { tarde: 20, tardeMin: 30, manana: 10, silencioDesde: 22, silencioHasta: 9, maxDia: 2, dias: 3, ausencia: 48 };
const AVR_PRIO = { racha: 3, ausencia: 2, manana: 1 };
const avrPlugin = () => (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
const avrDia = t => { const d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
function avrHorario(t) { const d = new Date(t), h = d.getHours(); if (h >= AVR.silencioDesde) { d.setDate(d.getDate() + 1); d.setHours(AVR.silencioHasta, 0, 0, 0); } else if (h < AVR.silencioHasta) d.setHours(AVR.silencioHasta, 0, 0, 0); return d.getTime(); }
const avrA = (dias, h, m, desde) => { const d = new Date(desde); d.setDate(d.getDate() + dias); d.setHours(h, m || 0, 0, 0); return d.getTime(); };

// el plan: [{ id, at, title, body, tipo }]
function avisosPlan(now = Date.now()) {
  const L = [], s = diarioEstado(), rh = rachaHoy(), r = rh.hecha ? rh.r : (rh.perdida ? 0 : rh.r - 1);      // la racha que tienes ahora mismo
  // 1) la racha: por la tarde del día en que aún no has recogido (hoy, si no has recogido; si ya, mañana)
  if (r >= 2) {
    const d = rh.hecha ? 1 : 0, at = avrA(d, AVR.tarde, AVR.tardeMin, now);
    if (at > now + 10 * 60000) L.push({ tipo: 'racha', at, title: tr('¡TU RACHA SE SECA!'), body: tr('Tu racha de {n} días se apaga a medianoche. Phony dice que hoy nadie te encuentra.', { n: r }) });
  }
  // 2) si no vuelves en 2 días
  L.push({ tipo: 'ausencia', at: avrHorario(now + AVR.ausencia * 3600000), title: 'Fans of Rouflage', body: tr('Microblizz ha vuelto a mover los muebles. Los becarios ya no se acuerdan de ti: buen momento para colarse.') });
  // 3) por la mañana: misiones nuevas y premio diario, por turnos
  for (let d = 1; d <= AVR.dias; d++) {
    const at = avrA(d, AVR.manana, 0, now);
    L.push(d % 2 ? { tipo: 'manana', at, title: tr('MISIONES NUEVAS'), body: tr('Misiones nuevas en la oficina. Recursos Humanos ya está afilando las cartas de despido.') }
      : { tipo: 'manana', at, title: tr('PREMIO DIARIO'), body: tr('Tu premio diario te espera. Contabilidad todavía no se ha dado cuenta.') });
  }
  const fin = avrA(AVR.dias + 1, 0, 0, now), porDia = {}, out = [];
  for (const a of L.filter(x => x.at > now && x.at < fin).sort((x, y) => AVR_PRIO[y.tipo] - AVR_PRIO[x.tipo] || x.at - y.at)) {
    const k = avrDia(a.at); if ((porDia[k] || 0) >= AVR.maxDia) continue;
    porDia[k] = (porDia[k] || 0) + 1; out.push(a);
  }
  return out.sort((x, y) => x.at - y.at).map((a, i) => Object.assign(a, { id: 8101 + i }));
}
async function avisosBorra() {
  const P = avrPlugin(); if (!P) return;
  try { const p = await P.getPending(); if (p && p.notifications && p.notifications.length) await P.cancel({ notifications: p.notifications.map(n => ({ id: n.id })) }); } catch (e) { /* sin avisos */ }
}
async function avisosProgramar() {
  const P = avrPlugin(); if (!P) return;
  await avisosBorra();
  if (SAVE.avisos !== true) return;
  try {
    const perm = await P.checkPermissions(); if (perm.display !== 'granted') return;
    const plan = avisosPlan(); if (!plan.length) return;
    await P.schedule({ notifications: plan.map(a => ({ id: a.id, title: a.title, body: a.body, schedule: { at: new Date(a.at) }, smallIcon: 'ic_stat_aviso', iconColor: '#ffcb3d' })) });
  } catch (e) { /* si el móvil no deja, no pasa nada */ }
}
// pedir el permiso con nuestra ventana (la primera vez que recoges estando en racha)
function avisosOfrece() {
  if (!avrPlugin() || SAVE.avisos !== undefined) return;
  setTimeout(() => { if (E('p-titulo').hidden && E('p-diario').hidden) return; pantalla('p-avisos'); }, 1200);
}
async function avisosSi() {
  const P = avrPlugin(); play('select');
  let ok = false; try { const r = await P.requestPermissions(); ok = r && r.display === 'granted'; } catch (e) { ok = false; }
  SAVE.avisos = ok; guardaPartida(); avisa(ok ? tr('Te avisaremos antes de que se seque tu racha') : tr('Sin avisos. Puedes activarlos en OPCIONES.'), ok ? 'bueno' : 'aviso'); irTitulo();
}
function preparaAvisos() {
  if (!PANTALLAS.includes('p-avisos')) PANTALLAS.push('p-avisos');
  E('b-avisos-si').onclick = avisosSi;
  E('b-avisos-no').onclick = () => { play('select'); SAVE.avisos = false; guardaPartida(); irTitulo(); };
  // el interruptor de OPCIONES (solo en la app)
  const fila = E('op-fila-avisos'); if (fila) fila.hidden = !avrPlugin();
  const pinta = () => { for (const b of document.querySelectorAll('#op-avisos button')) b.classList.toggle('activo', (b.dataset.v === '1') === (SAVE.avisos === true)); };
  for (const b of document.querySelectorAll('#op-avisos button')) b.onclick = async () => { if (b.dataset.v === '1') await avisosSi(); else { SAVE.avisos = false; guardaPartida(); avisosBorra(); } pinta(); };
  pinta();
  // al irse se programan; al volver se borran (se recalculan la próxima vez)
  document.addEventListener('visibilitychange', () => { if (document.hidden) avisosProgramar(); else avisosBorra(); });
  avisosBorra();
}

;
// Fans of Rouflage · LA GUÍA DEL TÍTULO (pedida por Daniel el 23-10-2026: «tutoriales que te lleven ahí y te guíen»). Con el título de 6 botones hay cosas que
// viven dentro de otras (MI ESCENARIO en el PERFIL, el GACHAPÓN en la TIENDA…). Cada vez que vuelves al título, si toca algo nuevo según las partidas que
// llevas, un bocadillo (el mismo dorado del tutorial de partida, bocadillos.js) te lleva de la mano paso a paso hasta ahí. Una guía cada vez, nunca en el PvP.
// · GUIAS: id, desde cuántas partidas sale (titJugadas, titulo.js) y sus pasos: en qué pantalla sale (en), a qué apunta (a), el texto (t) y cuándo
//   se da por hecho (hecho → true, o seg: se cierra sola o tocándola). Si te vas a otra pantalla a mitad, la guía vuelve a empezar en el título.
// · Se guarda en SAVE.guia = { hechas: [ids] }. «Saltar» salta solo esa guía. OPCIONES › Repetir tutorial también las repite.
'use strict';

const visible = id => {
  if (id === 'sala') return J.fase === 'sala' && document.body.classList.contains('sala-viva') && !document.body.classList.contains('visita');
  if (id === 'visita') return J.fase === 'sala' && document.body.classList.contains('visita');
  const e = E(id); return !!(e && !e.hidden);
};
const GUIAS = [
  { id: 'jugar', desde: 0, pasos: [
    { en: 'p-titulo', a: '.tit-papeles', t: '<b>¡EMPIEZA AQUÍ!</b> Elige papel y juega contra bots para aprender: de camaleón te escondes, de cazador buscas.', hecho: () => visible('p-bots') },
  ] },
  { id: 'diario', desde: 1, si: () => diarioPuede(), pasos: [
    { en: 'p-titulo', a: '#b-diario', t: '<b>PREMIO DIARIO</b>: cada día que entras hay premio. Si vienes días seguidos, empieza tu <b>RACHA</b> y da más.', hecho: () => visible('p-diario') },
    { en: 'p-diario', a: '#b-diario-recoger', t: 'Toca <b>RECOGER</b>. Mañana, más.', hecho: () => !diarioPuede() },
  ] },
  { id: 'armario', desde: 1, pasos: [
    { en: 'p-titulo', a: '#b-armario', t: 'Tu <b>ARMARIO</b>: ropa, caras, mascotas y colores para tu galleta. Lo que llevas lo ven todos.', hecho: () => visible('p-armario') },
    { en: 'p-armario', a: '#ar-pestanas', t: 'Cada pestaña es una parte de tu galleta. Toca una casilla para probártela.', seg: 9 },
  ] },
  { id: 'misiones', desde: 2, pasos: [
    { en: 'p-titulo', a: '#b-misiones', t: 'Cada día hay 6 <b>MISIONES</b> nuevas y cada lunes, las de la semana. Dan gotas.', hecho: () => visible('p-misiones') },
  ] },
  { id: 'escenario', desde: 3, pasos: [
    { en: 'p-titulo', a: '#b-tit-esc', t: '<b>MI ESCENARIO</b>: tu propia habitación. Decórala, constrúyela a tu gusto y juega ahí con tus amigos.', hecho: () => visible('p-escenario') },
    { en: 'p-escenario', a: null, t: 'Esta es tu habitación. Coloca muebles, pinta el suelo y las paredes y pasea con tu galleta. Tus amigos la verán en vuestras salas.', seg: 10 },
  ] },
  { id: 'amigos', desde: 4, pasos: [
    { en: 'p-titulo', a: '#b-social', t: '<b>AMIGOS</b>: mira quién está en línea e invítale a jugar contigo.', hecho: () => visible('p-amigoslista') },
    { en: 'p-amigoslista', a: '#b-amg-traer', t: 'Aquí está tu código. Si un amigo nuevo juega dos partidas con tu enlace, <b>ganáis los dos</b>.', hecho: () => visible('p-invita') },
    { en: 'p-invita', a: '#b-inv-compartir', t: 'Mándale el enlace por WhatsApp o donde quieras. Trayendo amigos ganas premios que no se venden.', seg: 10 },
  ] },
  // las guías de «que sea fácil para niños de 13 años» (Daniel, 25-10-2026): PvP, pase, gachapón, decorar, visitar y la sala con amigos
  { id: 'pvp', desde: 2, pasos: [
    { en: 'p-titulo', a: '#b-pvp', t: '<b>EN LÍNEA</b>: juega contra otras personas de verdad o con tus amigos.', hecho: () => visible('p-pvp') },
    { en: 'p-pvp', a: '#b-pvp-buscar', t: '<b>BUSCAR PARTIDA</b>: te junta con otros jugadores. Da el doble de premios.', seg: 9 },
    { en: 'p-pvp', a: '#b-pvp-amigos', t: '<b>JUGAR CON AMIGOS</b>: entras en una sala dentro de tu escenario y les mandas el código para que vengan.', seg: 10 },
  ] },
  { id: 'temporada', desde: 2, pasos: [
    { en: 'p-titulo', a: '#b-temporada', t: 'La <b>TEMPORADA</b>: en BUSCAR PARTIDA ganas puntos de liga. Al acabar, premio según tu liga.', hecho: () => visible('p-temporada') },
  ] },
  { id: 'talentos', desde: 5, pasos: [
    { en: 'p-titulo', a: '#b-perfil', t: 'En tu <b>PERFIL</b> están también tus <b>TALENTOS</b>.', hecho: () => visible('p-perfil') },
    { en: 'p-perfil', a: '#b-talentos', t: '<b>TALENTOS</b>: jugando subes de nivel y desbloqueas habilidades para cada papel.', hecho: () => visible('p-talentos') },
  ] },
  { id: 'pase', desde: 6, pasos: [
    { en: 'p-titulo', a: '#b-pase', t: 'El <b>PASE</b>: cada partida te da experiencia y cada nivel, un premio.', hecho: () => visible('p-pase') },
    { en: 'p-pase', a: '.pase-tubo', t: 'Cada partida llena este <b>tubo de pintura</b>. Cuando se llena, subes de nivel y te llevas el premio de la lista.', seg: 10 },
  ] },
  { id: 'tienda', desde: 7, pasos: [
    { en: 'p-titulo', a: '#b-tienda', t: 'En la <b>TIENDA</b> está también el <b>GACHAPÓN</b>, con tiradas gratis cada día.', hecho: () => visible('p-tienda') },
    { en: 'p-tienda', a: '#b-gacha', t: 'Toca aquí para abrir el <b>GACHAPÓN</b>.', hecho: () => visible('p-gacha') },
    { en: 'p-gacha', a: '#b-gacha-1', t: 'Toca para sacar una cápsula con <b>Gotas</b>. Traen ropa y cosas para tu escenario. Cada día hay tiradas gratis.', seg: 10 },
  ] },
  { id: 'visitar', desde: 0, si: () => !!document.querySelector('#vis-semana:not([hidden]), #p-amigoslista .vis-ver'), pasos: [
    { en: 'p-amigoslista', a: '#vis-semana:not([hidden]), #p-amigoslista .vis-ver', t: '<b>VISITA</b> los escenarios de tus amigos: pasea por ellos y dales <b>ME GUSTA</b>.', seg: 10 },
  ] },
  { id: 'sala', desde: 0, pasos: [
    { en: 'sala', a: '#sv-papel', t: 'Mientras esperáis, toca aquí para ser <b>CAZADOR</b> y buscar a tus amigos. Como mucho, dos cazadores.', seg: 10 },
    { en: 'sala', a: '#sv-empezar', t: 'Cuando estéis todos, toca aquí para <b>EMPEZAR</b> la partida en este escenario.', seg: 10 },
  ] },
  { id: 'visita', desde: 0, pasos: [
    { en: 'visita', a: '#vis-si', t: 'Si te gusta este escenario, dale <b>ME GUSTA</b>. Para salir, la flecha de arriba.', seg: 9 },
  ] },
  // al acabar una partida de colado en la que sobrevives: el reto (reto.js)
  { id: 'reto', desde: 0, si: () => typeof fotoHay === 'function' && fotoHay(), pasos: [
    { en: 'p-fin', a: '#b-foto', t: '<b>¡RETA A UN AMIGO!</b> Manda la foto de tu escondite: tendrá 20 segundos para encontrarte, sin descargar nada.', seg: 12 },
  ] },
];
const GUIA = { g: null, i: 0, t: 0, caja: null, foco: null, txt: '' };
const guiaHechas = () => { if (!SAVE.guia || !Array.isArray(SAVE.guia.hechas)) SAVE.guia = { hechas: [] }; return SAVE.guia.hechas; };
function guiaFin(saltada) {
  if (GUIA.g) { const h = guiaHechas(); if (!h.includes(GUIA.g.id)) h.push(GUIA.g.id); guardaPartida(); }
  GUIA.g = null; GUIA.caja.hidden = GUIA.foco.hidden = true;
  if (saltada) play('select');
}
// ¿toca alguna? La primera que no esté hecha, con las partidas que pide y que cumpla su condición, en la pantalla de su primer paso
function guiaBusca() {
  const h = guiaHechas(), n = titJugadas();
  return GUIAS.find(g => !h.includes(g.id) && n >= g.desde && (!g.si || g.si()) && visible(g.pasos[0].en)) || null;
}
const guiaOculta = () => { GUIA.caja.hidden = GUIA.foco.hidden = true; };
// ¿espera la guía? (en PvP, con la carga, un bocadillo o un reto; o con una ventana encima: comprar, empezar un lienzo, reportar)
function guiaEspera() {
  if ((J.pvp && J.fase !== 'sala') || !E('carga').hidden || (typeof bocadilloActivo === 'function' && bocadilloActivo()) || (typeof RETO !== 'undefined' && RETO.activo)) return true;
  return ['ar-compra', 'obra-elige', 'esc-rep'].some(id => visible(id));
}
function guiaPaso(dt) {
  if (!GUIA.caja) return;
  if (guiaEspera()) { guiaOculta(); return; }
  if (!GUIA.g) { GUIA.g = guiaBusca(); GUIA.i = 0; GUIA.t = 0; if (!GUIA.g) { guiaOculta(); return; } }
  const p = GUIA.g.pasos[GUIA.i];
  if (p.hecho && p.hecho()) { play('select'); guiaSigue(); return; }      // primero si ya está hecho (al tocar el botón se cambia de pantalla)
  if (!visible(p.en)) { guiaPantallaAjena(); return; }
  GUIA.t += dt;
  if (p.seg && GUIA.t > p.seg) { guiaSigue(); return; }
  const el = p.a ? document.querySelector(p.a) : null;
  if (p.a && !(el && el.offsetParent)) { guiaOculta(); return; }
  guiaPintaTexto(p);
  GUIA.caja.hidden = false;
  if (el) guiaJuntoA(el); else guiaAlCentro();
}
// te has ido a otra pantalla: al volver al título, la guía empieza otra vez (o la siguiente que toque)
function guiaPantallaAjena() {
  if ((visible('p-titulo') && GUIA.i > 0) || GUIA.i === 0) { GUIA.g = null; }      // (sin empezar: se suelta, y así otra pantalla puede tener la suya, como CONSTRUIR)
  guiaOculta();
}
function guiaPintaTexto(p) {
  const txt = tr(p.t) + `<small><span>${tr('{n} de {t}', { n: GUIA.i + 1, t: GUIA.g.pasos.length })}</span>` + (p.seg ? `<i>${tr('VALE')}</i>` : '') + `<u class="salta">${tr('Saltar')}</u></small>`;
  if (GUIA.txt !== txt) { GUIA.txt = txt; GUIA.caja.innerHTML = txt; }
}
// el foco alrededor del elemento y la caja encima (o debajo si no cabe), con la flecha hacia él y siempre dentro de la pantalla
function guiaJuntoA(el) {
  const vw = innerWidth, vh = innerHeight, r = GUIA.caja.getBoundingClientRect(), b = el.getBoundingClientRect();
  Object.assign(GUIA.foco.style, { left: (b.x - 6) + 'px', top: (b.y - 6) + 'px', width: (b.width + 12) + 'px', height: (b.height + 12) + 'px' }); GUIA.foco.hidden = false;
  const x = limita(b.x + b.width / 2 - r.width / 2, 10, vw - r.width - 10), arriba = b.y - r.height - 26 > 8;
  GUIA.caja.style.left = x + 'px'; GUIA.caja.style.top = limita(arriba ? b.y - r.height - 26 : b.y + b.height + 26, 8, vh - r.height - 8) + 'px';      // nunca fuera de la pantalla
  GUIA.caja.classList.toggle('abajo', !arriba); GUIA.caja.classList.remove('centro'); GUIA.caja.style.setProperty('--flecha', limita(b.x + b.width / 2 - x, 22, r.width - 22) + 'px');
}
// un paso sin elemento: la caja en el centro, sin foco
function guiaAlCentro() {
  const r = GUIA.caja.getBoundingClientRect();
  GUIA.foco.hidden = true; GUIA.caja.classList.remove('abajo'); GUIA.caja.classList.add('centro');
  GUIA.caja.style.left = (innerWidth - r.width) / 2 + 'px'; GUIA.caja.style.top = innerHeight * 0.24 + 'px';
}
function guiaSigue() { GUIA.i++; GUIA.t = 0; if (!GUIA.g || GUIA.i >= GUIA.g.pasos.length) guiaFin(false); }

function preparaGuia() {
  GUIA.foco = document.createElement('div'); GUIA.foco.className = 'foco-tuto'; GUIA.foco.hidden = true;
  GUIA.caja = document.createElement('div'); GUIA.caja.className = 'bocadillo guia'; GUIA.caja.hidden = true;
  GUIA.caja.addEventListener('pointerdown', e => {
    e.stopPropagation();
    if (e.target.closest('.salta')) { guiaFin(true); return; }
    const p = GUIA.g && GUIA.g.pasos[GUIA.i]; if (p && p.seg) { play('select'); guiaSigue(); }
  });
  document.body.append(GUIA.foco, GUIA.caja);
  let antes = performance.now();
  setInterval(() => { const ahora = performance.now(); guiaPaso(Math.min(0.5, (ahora - antes) / 1000)); antes = ahora; }, 150);
  // OPCIONES › Repetir tutorial: también las guías del título
  const repite = E('b-tuto-repite').onclick;
  E('b-tuto-repite').onclick = ev => { SAVE.guia = { hechas: [] }; repite(ev); };
}

;
// Fans of Rouflage · LA GUÍA DEL EDITOR: los pasos de la guía del título (comun/pantallas/guia.js) que enseñan Mi escenario: CONSTRUIR el
// lienzo, la primera vez que tienes uno, y luego pegatinas, pintar y pasear. Son del editor porque miran su estado (MIESC.modo, OBRA.uso);
// se añaden a GUIAS al cargarse, después de guia.js, en el mismo orden en que estaban.
'use strict';

GUIAS.push(
  // EL LIENZO de Mi escenario (escenario-obra.js): la primera vez que tienes uno, paso a paso por CONSTRUIR (pedido por Daniel el 25-10-2026).
  // Cada paso sigue solo al hacerlo, y además lleva VALE (seg) para que nunca te quedes atascado (Daniel, 25-10-2026: «nos quedamos bloqueados»)
  { id: 'construir', desde: 0, si: () => typeof MIESC !== 'undefined' && MIESC.abierto && escBase(escenarioSala().id) === 'lienzo', pasos: [
    { en: 'p-escenario', a: '#esc-pest-obra', t: '<b>CONSTRUIR</b>: aquí haces tu escenario a tu gusto, con suelos, paredes y puertas.', hecho: () => MIESC.modo === 'obra' },
    { en: 'p-escenario', a: '#obra-b-baldosa', t: '<b>SUELO</b>: elige uno en la lista de abajo y luego arrastra el dedo por el escenario, arriba, para ponerlo.', hecho: () => !!OBRA.uso.suelo, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-ladrillo', t: '<b>PARED</b>: arrastra el dedo para levantar paredes y hacer salas.', hecho: () => !!OBRA.uso.pared, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-puerta', t: '<b>PUERTA</b>: pasa el dedo por una pared para abrir un paso entre salas.', hecho: () => !!OBRA.uso.puerta, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-diana', t: '<b>BECARIOS</b>: toca la sala donde esperan los cazadores al empezar la partida. Se pone en azul.', hecho: () => !!OBRA.uso.becarios, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-pincel', t: '<b>COLADOS</b>: toca la sala donde empiezan los colados. La de los becarios se cierra hasta que empieza la caza.', hecho: () => !!OBRA.uso.colados, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-comprobar', t: '<b>COMPROBAR</b> te dice si se puede jugar. Lo que falla sale en rojo.', hecho: () => !!OBRA.uso.comprobar, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-jugar', t: '<b>PROBAR</b>: juega una partida contra bots en tu escenario. Luego, invita a tus amigos.', seg: 12 },
  ] },
  // más cosas de Mi escenario, cuando ya conoces lo básico
  { id: 'decorar', desde: 0, si: () => guiaHechas().includes('escenario') && typeof MIESC !== 'undefined' && MIESC.abierto, pasos: [
    { en: 'p-escenario', a: '#esc-pest-pegar', t: '<b>PEGATINAS</b>: pega tus pegatinas en el suelo y en las paredes.', seg: 8 },
    { en: 'p-escenario', a: '#esc-pest-pintar', t: '<b>PINTAR</b>: pinta el suelo y las paredes con el pincel, como cuando te escondes.', seg: 8 },
    { en: 'p-escenario', a: '#b-esc-pasear', t: '<b>PASEAR</b>: camina por tu escenario. Desde ahí lo puedes <b>PROBAR</b> en una partida contra bots.', seg: 9 },
  ] },
);

;
// Fans of Rouflage · LA LISTA DE AMIGOS (boceto 7, pedida por Daniel el 23-10-2026: «invitarles directamente a jugar si están en línea»). Botón AMIGOS del título.
// · Tu código de amigo es el de TRAE A UN COLADO (referidos.js). AÑADIR con el código de otro os hace amigos a los dos. Quien llega por tu enlace ?inv= queda de amigo solo.
// · El LATIDO (cada 45 s con el juego abierto, rouflage_amigos en servidor/82-rouflage-amigos-lista.sql) dice dónde estás (menú, sala con su código, o jugando)
//   y trae la lista y las invitaciones. En línea = visto hace menos de 90 s.
// · INVITAR: si estás en tu sala con amigos, le manda su código; si no, crea la sala y luego le invita. UNIRME: si tu amigo está en una sala, entras.
// · Te invitan: sale un aviso arriba con UNIRME (no mientras juegas: espera a que acabes).
'use strict';

const AMG = { lista: [], codigo: '', cola: [], latido: null, ultimo: 0, pidiendo: null, aviso: null };

// dónde estás, para tus amigos
function amgEstado() {
  const i = typeof RFP !== 'undefined' && RFP.info;
  if (J.pvp && J.fase !== 'titulo') return { p_estado: 'partida', p_sala: null };
  if (i && i.privada && i.estado === 'espera' && i.codigo) return { p_estado: 'sala', p_sala: i.codigo };
  if (J.fase === 'prep' || J.fase === 'caza' || J.fase === 'cuenta') return { p_estado: 'partida', p_sala: null };
  return { p_estado: 'menu', p_sala: null };
}
function amgLatido() {
  if (AMG.pidiendo || document.hidden || !RFRED.conSesion()) return AMG.pidiendo || Promise.resolve(null);
  AMG.pidiendo = Promise.resolve(RFRED.rpc('rouflage_amigos', amgEstado())).then(d => {
    if (!d) return null;
    AMG.lista = d.amigos || []; AMG.codigo = d.codigo || AMG.codigo; AMG.ultimo = Date.now();
    if (AMG.codigo && typeof REF !== 'undefined' && !REF.codigo) REF.codigo = AMG.codigo;
    for (const inv of d.invitaciones || []) AMG.cola.push(inv);
    titAmigosEnLinea(); amgInvitacion();
    if (visible('p-amigoslista')) amgPinta();
    return d;
  }).catch(e => { console.warn('[amigos]', e); return null; }).finally(() => { AMG.pidiendo = null; });
  return AMG.pidiendo;
}
// cuántos amigos hay en línea, en el botón EN LÍNEA del título
function titAmigosEnLinea() {
  const b = E('tit-pvp-amigos'); if (!b) return;
  const n = AMG.lista.filter(a => a.enLinea).length;
  b.hidden = !n; b.textContent = n === 1 ? tr('1 amigo') : tr('{n} amigos', { n });
}

/* ---------- la pantalla ---------- */
function abreAmigos() { pantalla('p-amigoslista'); amgPinta(); amgLatido(); }
function amgDonde(a) {
  if (!a.enLinea) return a.hace == null ? tr('Nunca') : a.hace < 3600 ? tr('Hace {n} min', { n: Math.max(1, Math.round(a.hace / 60)) }) : a.hace < 86400 ? tr('Hace {n} h', { n: Math.round(a.hace / 3600) }) : tr('Hace {n} días', { n: Math.round(a.hace / 86400) });
  return a.estado === 'partida' ? tr('Jugando una partida') : a.estado === 'sala' ? tr('En su sala, esperando') : tr('En el menú');
}
function amgPinta() {
  E('amg-codigo').textContent = AMG.codigo || (typeof REF !== 'undefined' && REF.codigo) || '…';
  const en = AMG.lista.filter(a => a.enLinea), fuera = AMG.lista.filter(a => !a.enLinea);
  E('amg-en-t').textContent = tr('EN LÍNEA · {n}', { n: en.length }); E('amg-fuera-t').textContent = tr('DESCONECTADOS · {n}', { n: fuera.length });
  const fila = (a, enLinea) => {
    const f = document.createElement('div'); f.className = 'amg-fila' + (enLinea ? '' : ' fuera');
    const k = arLienzo(36, 36); arPinta(k, (c, w, h) => ARD.vestida(c, w, h * 0.94, { esc: h / 96 })); f.appendChild(k);
    const t = document.createElement('span'); t.innerHTML = '<b></b><small></small>'; t.children[0].textContent = a.nombre; t.children[1].textContent = amgDonde(a); f.appendChild(t);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'boton peq';
    if (enLinea && a.estado === 'sala' && a.sala) { b.textContent = tr('UNIRME'); b.classList.add('azul'); b.onclick = () => amgUnirme(a.sala); }
    else if (enLinea && a.estado !== 'partida') { b.textContent = tr('INVITAR'); b.onclick = () => amgInvita(a, b); }
    else if (enLinea) { b.textContent = tr('JUGANDO'); b.disabled = true; }
    else { b.textContent = tr('QUITAR'); b.classList.add('gris'); b.onclick = () => amgQuita(a, b); }
    f.appendChild(b); if (typeof visitaBotonAmigo === 'function') visitaBotonAmigo(f, a); return f;      // VER su escenario (visita.js)
  };
  const le = E('amg-en'); le.innerHTML = ''; for (const a of en) le.appendChild(fila(a, true));
  const lf = E('amg-fuera'); lf.innerHTML = ''; for (const a of fuera) lf.appendChild(fila(a, false));
  E('amg-vacio').hidden = AMG.lista.length > 0;
  E('amg-en-t').hidden = !en.length; E('amg-fuera-t').hidden = !fuera.length;
  // si estás en tu sala con amigos, VOLVER te devuelve a ella
  if (typeof visitaAmigos === 'function') visitaAmigos();      // el ESCENARIO DE LA SEMANA (visita.js)
  const i = RFP.info; E('b-amg-volver').textContent = i && i.privada && i.estado === 'espera' ? tr('VOLVER A LA SALA') : tr('VOLVER');
}
async function amgAnade() {
  const c = (E('amg-nuevo').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (c.length !== 6) { play('deny'); avisa(tr('El código tiene 6 letras y números'), 'malo'); return; }
  play('select');
  try { const r = await RFRED.rpc('rouflage_amigo_anadir', { p_codigo: c }); E('amg-nuevo').value = ''; avisa(tr('{n} ya es tu amigo', { n: (r && r.nombre) || c }), 'bueno'); amgLatido(); }
  catch (e) { const m = String((e && e.message) || e); avisa(/es_tuyo/.test(m) ? tr('Ese es tu código') : /codigo_no_valido/.test(m) ? tr('Ese código no existe') : /demasiados/.test(m) ? tr('Ya tienes 100 amigos') : tr('Necesitas conexión'), 'malo'); }
}
async function amgQuita(a, b) {
  if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = tr('¿SEGURO?'); play('deny'); return; }
  try { await RFRED.rpc('rouflage_amigo_quitar', { p_codigo: a.codigo }); AMG.lista = AMG.lista.filter(x => x !== a); amgPinta(); } catch (_) { /* sin red */ }
}
// invitar: con tu sala abierta, su código; si no, se crea la sala y en cuanto tiene código se manda
async function amgInvita(a, b) {
  play('select'); b.disabled = true; b.textContent = tr('INVITANDO…');
  let i = RFP.info;
  if (!(i && i.privada && i.estado === 'espera' && i.codigo)) {
    pvpBuscar({ crear: true });
    for (let n = 0; n < 40 && !(RFP.info && RFP.info.codigo); n++) await new Promise(r => setTimeout(r, 250));
    i = RFP.info;
  }
  if (!(i && i.codigo)) { avisa(tr('No se ha podido crear la sala'), 'malo'); b.disabled = false; b.textContent = tr('INVITAR'); return; }
  try { await RFRED.rpc('rouflage_amigo_invitar', { p_codigo: a.codigo, p_sala: i.codigo }); avisa(tr('Invitación mandada a {n}: le llegará en unos segundos', { n: a.nombre }), 'bueno'); }
  catch (e) { avisa(/demasiadas/.test(String(e && e.message)) ? tr('Has mandado muchas invitaciones: espera un poco') : tr('No se ha podido invitar'), 'malo'); }
  if (!visible('p-busca')) pvpMuestra('p-busca');
}
function amgUnirme(sala) { play('select'); amgCierraAviso(); RFP.error = ''; pvpBuscar({ codigo: sala }); }

/* ---------- te invitan: aviso arriba con UNIRME ---------- */
function amgInvitacion() {
  if (AMG.aviso || !AMG.cola.length) return;
  const jugando = J.fase === 'prep' || J.fase === 'caza' || J.fase === 'cuenta' || (J.pvp && J.fase !== 'fin');
  if (jugando) return;      // ya saldrá al acabar
  const inv = AMG.cola.shift(), d = document.createElement('div'); d.className = 'amg-aviso';
  d.innerHTML = '<span></span><button type="button" class="boton peq azul"></button><button type="button" class="boton peq gris"></button>';
  d.children[0].textContent = tr('{n} te invita a su sala', { n: inv.nombre });
  d.children[1].textContent = tr('UNIRME'); d.children[1].onclick = () => amgUnirme(inv.sala);
  d.children[2].textContent = tr('NO'); d.children[2].onclick = () => { play('select'); amgCierraAviso(); };
  document.body.appendChild(d); AMG.aviso = d; play('tick');
  setTimeout(() => { if (AMG.aviso === d) amgCierraAviso(); }, 30000);
}
function amgCierraAviso() { if (AMG.aviso) { AMG.aviso.remove(); AMG.aviso = null; } setTimeout(amgInvitacion, 400); }

function preparaAmigos() {
  if (!PANTALLAS.includes('p-amigoslista')) PANTALLAS.push('p-amigoslista');
  E('b-amg-anadir').onclick = amgAnade;
  E('amg-nuevo').onkeydown = ev => { if (ev.key === 'Enter') amgAnade(); };
  E('b-amg-traer').onclick = () => { play('select'); abreInvita(); };
  E('b-amg-volver').onclick = () => { play('select'); const i = RFP.info; if (i && i.privada && i.estado === 'espera') pvpMuestra('p-busca'); else irTitulo(); };
  E('b-busca-amigos').onclick = () => { play('select'); abreAmigos(); };
  // TRAE A UN COLADO vuelve a la lista de amigos
  E('b-inv-volver').onclick = () => { play('select'); abreAmigos(); };
  // el latido: al arrancar, cada 45 s y al volver a la pestaña
  setTimeout(amgLatido, 1500);
  AMG.latido = setInterval(amgLatido, 45000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - AMG.ultimo > 20000) amgLatido(); });
  // al acabar una partida, las invitaciones que esperaban
  setInterval(amgInvitacion, 2000);
}

;
// Fans of Rouflage · TEMPORADA, LIGA, EVENTO SEMANAL Y OFERTAS DEL DÍA (boceto 8 aprobado por Daniel el 23-10-2026). Todo lo cuenta el servidor
// (servidor/83-rouflage-temporada.sql): temporadas de 6 semanas desde el 26-10-2026; cada partida de BUSCAR PARTIDA suma +30 si ganas y −10 si pierdes;
// 5 ligas (Bronce, Plata 300, Oro 1000, Diamante 2000, Junta directiva 3000); tu tabla son los 30 de arriba de tu liga. Evento por semanas: «doble»
// (fin de semana, ganar da el doble) y «remontada» (perder solo quita 5). Al empezar la temporada siguiente, premio según tu liga (rf_liga_cobrar).
// Las OFERTAS DEL DÍA: 3 piezas de la tienda al 70 %, iguales para todos, que cambian a medianoche (rouflage_ofertas, rf_oferta_comprar).
'use strict';

const LIGAS = [
  { id: 'bronce', n: 'BRONCE', min: 0, col: '#b0743a' }, { id: 'plata', n: 'PLATA', min: 300, col: '#cfd8e6' }, { id: 'oro', n: 'ORO', min: 1000, col: '#ffcb3d' },
  { id: 'diamante', n: 'DIAMANTE', min: 2000, col: '#7fe0f0' }, { id: 'junta', n: 'JUNTA DIRECTIVA', min: 3000, col: '#ff6b6b' },
];
const NOMBRES_TEMPORADA = ['BECARIOS EN PRÁCTICAS', 'HORAS EXTRA', 'CIERRE DE TRIMESTRE', 'CENA DE EMPRESA', 'AUDITORÍA SORPRESA', 'TEAM BUILDING'];
const TEMP = { d: null, pidiendo: null, ofertas: null };
const ligaDe = id => LIGAS.find(l => l.id === id) || LIGAS[0];
const nombreTemporada = t => tr(NOMBRES_TEMPORADA[(t - 1) % NOMBRES_TEMPORADA.length]);
// sin servidor: lo que se puede saber con la fecha
function tempLocal() {
  const hoy = new Date(diaHoy() + 'T12:00:00Z'), base = Date.UTC(2026, 9, 26, 12), dias = Math.floor((hoy - base) / 864e5);
  const t = Math.max(1, Math.floor(dias / 42) + 1), fin = base + 42 * t * 864e5;
  return { temporada: t, dias: Math.round((fin - hoy) / 864e5), evento: (Math.floor(dias / 7) % 2 + 2) % 2 === 0 ? 'doble' : 'remontada', puntos: 0, jugadas: 0, liga: 'bronce', lista: [], local: true };
}
function tempPide() {
  if (TEMP.pidiendo) return TEMP.pidiendo;
  if (!RFRED.conSesion()) { TEMP.d = TEMP.d || tempLocal(); return Promise.resolve(TEMP.d); }
  TEMP.pidiendo = Promise.resolve(RFRED.rpc('rouflage_liga', {})).then(d => { TEMP.d = d || tempLocal(); tempTarjeta(); if (TEMP.d.premio) tempPremio(TEMP.d.premio); return TEMP.d; })
    .catch(() => { TEMP.d = TEMP.d || tempLocal(); return TEMP.d; }).finally(() => { TEMP.pidiendo = null; });
  return TEMP.pidiendo;
}
// la tarjeta del título: tu liga, los días que quedan y lo que falta para la siguiente
function tempTarjeta() {
  const d = TEMP.d || tempLocal(), l = ligaDe(d.liga), i = LIGAS.indexOf(l), sig = LIGAS[i + 1];
  E('tit-tem-n').textContent = tr('TEMPORADA {n}', { n: d.temporada });
  E('tit-tem-t').textContent = tr('Liga {l} · {d} días', { l: tr(l.n).toLowerCase().replace(/^./, c => c.toUpperCase()), d: Math.max(0, d.dias) });
  E('tit-tem-b').style.width = (sig ? Math.round(Math.min(1, (d.puntos - l.min) / (sig.min - l.min)) * 100) : 100) + '%';
  E('tit-tem-b').style.background = l.col;
}
const eventoTexto = d => d.evento === 'doble'
  ? { t: tr('FIN DE SEMANA DOBLE'), s: tr('Sábado y domingo, ganar en BUSCAR PARTIDA da el doble de puntos de liga.') }
  : { t: tr('SEMANA DE LA REMONTADA'), s: tr('Toda la semana, perder solo quita 5 puntos de liga.') };

/* ---------- la pantalla ---------- */
async function abreTemporada() { pantalla('p-temporada'); tempPinta(); await tempPide(); tempPinta(); }
function tempPinta() {
  const d = TEMP.d || tempLocal(), l = ligaDe(d.liga), i = LIGAS.indexOf(l), sig = LIGAS[i + 1];
  E('tem-cab').textContent = tr('TEMPORADA {n} · QUEDAN {d} DÍAS', { n: d.temporada, d: Math.max(0, d.dias) });
  E('tem-nombre').textContent = nombreTemporada(d.temporada);
  const fila = E('tem-ligas'); fila.innerHTML = '';
  for (const k of LIGAS) {
    const b = document.createElement('div'); b.className = 'tem-liga' + (k === l ? ' tuya' : LIGAS.indexOf(k) < i ? ' pasada' : '');
    b.style.setProperty('--col', k.col); b.innerHTML = '<b></b><small></small>';
    b.children[0].textContent = tr(k.n); b.children[1].textContent = k === l ? tr('TÚ') : String(k.min); fila.appendChild(b);
  }
  E('tem-puntos').textContent = tr('{n} puntos', { n: d.puntos });
  E('tem-falta').textContent = sig ? tr('{n} para {l}', { n: sig.min - d.puntos, l: tr(sig.n) }) : tr('¡Liga más alta!');
  E('tem-barra').style.width = (sig ? Math.round(Math.min(1, (d.puntos - l.min) / (sig.min - l.min)) * 100) : 100) + '%'; E('tem-barra').style.background = l.col;
  E('tem-tabla-t').textContent = d.local ? tr('JUEGA BUSCAR PARTIDA PARA ENTRAR EN LA LIGA') : tr('TU LIGA · VAS {p}.º', { p: d.puesto || 1 });
  const tabla = E('tem-tabla'); tabla.innerHTML = '';
  (d.lista || []).forEach((x, n) => {
    const f = document.createElement('div'); f.className = 'tem-pos' + (x.yo ? ' yo' : ''); f.innerHTML = '<span></span><b></b><i></i>';
    f.children[0].textContent = n + 1; f.children[1].textContent = x.yo ? tr('{n} (tú)', { n: x.nombre }) : x.nombre; f.children[2].textContent = x.puntos; tabla.appendChild(f);
  });
  if (!(d.lista || []).length) { const p = document.createElement('p'); p.className = 'tem-vacia'; p.textContent = tr('Aún no hay nadie en tu liga esta temporada. ¡Sé el primero!'); tabla.appendChild(p); }
  const ev = eventoTexto(d); E('tem-ev-t').textContent = ev.t; E('tem-ev-s').textContent = ev.s;
  E('tem-premio-s').textContent = tr('{g} gotas{a} si acabas en {l}', { g: [150, 400, 800, 1500, 2500][i], a: [0, 0, 30, 60, 120][i] ? ' + ' + tr('{n} Acciones', { n: [0, 0, 30, 60, 120][i] }) : '', l: tr(l.n) });
}
// el premio de la temporada que acabó: se cobra una vez
function tempPremio(p) {
  if (!p || visible('p-ligapremio')) return;
  const l = ligaDe(p.liga);
  E('lp-titulo').textContent = tr('¡TEMPORADA {n} TERMINADA!', { n: p.temporada });
  E('lp-sub').textContent = tr('Acabaste en la liga {l}. Tu premio:', { l: tr(l.n) });
  E('lp-premio').textContent = tr('{n} Gotas', { n: p.gotas }) + (p.acciones ? ' + ' + tr('{n} Acciones', { n: p.acciones }) : '');
  E('lp-premio').style.color = l.col;
  setTimeout(() => { if (visible('p-titulo')) pantalla('p-ligapremio'); }, 900);
}
async function tempCobra() {
  try { await RFS.llama('rf_liga_cobrar'); play('crown'); avisa(tr('¡Premio de temporada cobrado!'), 'bueno'); TEMP.d && (TEMP.d.premio = null); }
  catch (e) { RFS.error(e); }
  irTitulo();
}

/* ---------- las ofertas del día, en la tienda ---------- */
async function ofertasPinta() {
  const caja = E('tienda-hoy'); if (!caja) return;
  if (!RFS.activo()) { caja.hidden = true; return; }
  if (!TEMP.ofertas || TEMP.ofertas.dia !== diaHoy()) { try { TEMP.ofertas = await RFRED.rpc('rouflage_ofertas', {}); } catch (_) { caja.hidden = true; return; } }
  const o = TEMP.ofertas, lista = E('tienda-hoy-lista'); caja.hidden = !(o && o.lista && o.lista.length);
  if (caja.hidden) return;
  const h = Math.floor(o.quedan / 3600), m = Math.floor((o.quedan % 3600) / 60);
  E('tienda-hoy-t').textContent = tr('Cambian en {h} h {m} min', { h, m });
  lista.innerHTML = '';
  for (const of of o.lista) {
    const [cat, id] = of.pieza.split(':'), it = arItem(cat, id); if (!it) continue;
    const tengo = of.tengo || arTiene(cat, it);
    const d = document.createElement('div'); d.className = 'tn-tarjeta oferta hoy';
    const k = arLienzo(54, 54); arPinta(k, (c, w) => it.x(c, w)); d.appendChild(k);
    const t = document.createElement('div'); t.className = 'tn-texto'; t.innerHTML = '<b></b><small></small>'; t.children[0].textContent = tr(it.n); t.children[1].textContent = tengo ? tr('YA ES TUYO') : tr('solo hoy'); d.appendChild(t);
    if (!tengo) { const rb = document.createElement('i'); rb.className = 'tn-rebaja'; rb.textContent = '−30 %'; d.appendChild(rb); }
    const bs = document.createElement('div'), antes = arPrecio(it) || {}; bs.className = 'tn-dos';
    for (const [mon, n] of [['acciones', of.pa], ['gotas', of.pg]]) bs.appendChild(ofertaBoton(of.pieza, mon, n, antes[mon], tr(it.n), tengo));
    d.appendChild(bs); lista.appendChild(d);
  }
}
// un botón de pago de la oferta: el precio de siempre tachado encima y el rebajado debajo; si no te llega, rojizo y avisa (como el resto de la tienda)
function ofertaBoton(pieza, mon, n, antes, nombre, tengo) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'boton peq tn-boton tn-con-antes'; b.disabled = tengo;
  if (antes && antes > n) { const s = document.createElement('s'); s.className = 'tn-antes'; s.textContent = String(antes); b.appendChild(s); }
  const fila = document.createElement('span'); fila.className = 'tn-ahora'; fila.appendChild(iconoPeq(ICONO_MONEDA[mon], 20));
  const s = document.createElement('span'); s.textContent = String(n); fila.appendChild(s); b.appendChild(fila);
  const falta = !tengo && (SAVE[mon] || 0) < n;
  b.classList.toggle('falta', falta);
  b.onclick = () => { if (falta) { b.classList.remove('sacude'); void b.offsetWidth; b.classList.add('sacude'); } ofertaCompra(pieza, mon, n, nombre); };
  return b;
}
async function ofertaCompra(pieza, moneda, n, nombre) {
  if ((SAVE[moneda] || 0) < n) { play('deny'); if (moneda === 'acciones') avisa(tr('No tienes bastantes Acciones'), 'malo'); else avisa(tr('Te faltan gotas: juega partidas y recoge el premio diario'), 'malo'); return; }
  try { await RFS.llama('rf_oferta_comprar', { p_pieza: pieza, p_moneda: moneda }); play('crown'); avisa(tr('¡Comprado! {c}', { c: nombre }), 'bueno'); TEMP.ofertas = null; tiendaPinta(); }
  catch (e) { RFS.error(e); }
}

function preparaTemporada() {
  for (const id of ['p-temporada', 'p-ligapremio']) if (!PANTALLAS.includes(id)) PANTALLAS.push(id);
  E('b-temporada').onclick = () => { play('select'); abreTemporada(); };
  E('b-tem-volver').onclick = () => { play('select'); irTitulo(); };
  E('b-tem-ofertas').onclick = () => { play('select'); abreTienda('titulo'); };
  E('b-lp-cobrar').onclick = tempCobra;
  const pinta = tiendaPinta; tiendaPinta = () => { pinta(); ofertasPinta(); };
  tempTarjeta(); setTimeout(tempPide, 2500);
}
