// Fans Of · paquete games/rouflage/paquetes/juego-14.js (construir, ADR 276): 5 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-14.js.lineas.json
// Fans of Rouflage · LA BARRERA DE LOS BECARIOS EN MI ESCENARIO (pedido por Daniel el 25-10-2026: «he podido ir a la sala de los cazadores y
// esconderme ahí; se tiene que cerrar su puerta como en el juego normal»). En los mapas de siempre, la sala de espera tiene UNA puerta (PUERTA,
// mapa-datos.js) que se cierra al empezar y se abre cuando empieza la caza. En un escenario hecho por el jugador la sala puede tener varias
// salidas, así que aquí se cierran TODAS: cada casilla de suelo pegada por fuera a la sala de espera es barrera mientras PUERTA.cerrada (el mismo
// estado que la puerta de siempre, partida.js). Se juntan en tramos para dibujarlas como la barrera de Recursos Humanos (dos postes y el haz rojo).
// En la sala con amigos (fase 'sala') y en las visitas no hay barrera: ahí se pasea libre.
// · barrerasDe(M, z): los tramos alrededor de la zona z del mundo M (mapaDeEscenario las guarda en el mapa como `barreras`).
// · cargaDatosMapa (mapa-datos.js) las deja en BARRERAS; chocaCaja, rayo y celdaLibre (mapa.js) las miran; pintaEscena (dibujo.js) las pinta.
'use strict';

function barrerasDe(M, z) {
  if (!z) return [];
  const suelo = (i, j) => i >= 0 && j >= 0 && i < M.MW && j < M.MH && M.grid[j * M.MW + i] === SUELO, out = [];
  // arriba y abajo: tramos en horizontal (se pasa en vertical); izquierda y derecha: tramos en vertical
  for (const j of [z.y - 1, z.y + z.h]) {
    let i0 = null;
    for (let i = z.x; i <= z.x + z.w; i++) {
      const s = i < z.x + z.w && suelo(i, j);
      if (s && i0 === null) i0 = i;
      if (!s && i0 !== null) { out.push({ x: i0 * CEL, y: j * CEL, w: (i - i0) * CEL, h: CEL, hor: true }); i0 = null; }
    }
  }
  for (const i of [z.x - 1, z.x + z.w]) {
    let j0 = null;
    for (let j = z.y; j <= z.y + z.h; j++) {
      const s = j < z.y + z.h && suelo(i, j);
      if (s && j0 === null) j0 = j;
      if (!s && j0 !== null) { out.push({ x: i * CEL, y: j0 * CEL, w: CEL, h: (j - j0) * CEL, hor: false }); j0 = null; }
    }
  }
  return out;
}
// ¿está cerrada ahora? Como la puerta de siempre, salvo en la sala con amigos y en las visitas
const barreraCerrada = () => BARRERAS.length > 0 && PUERTA.cerrada && J.fase !== 'sala';
const enBarreraCaja = (x0, y0, x1, y1) => { for (const b of BARRERAS) if (x0 < b.x + b.w && x1 > b.x && y0 < b.y + b.h && y1 > b.y) return true; return false; };
const enBarreraCelda = (i, j) => { const x = i * CEL + CEL / 2, y = j * CEL + CEL / 2; for (const b of BARRERAS) if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return true; return false; };

// el dibujo: dos postes en los extremos del tramo y el haz rojo entre ellos, que se apaga al abrirse
function pintaBarrera(c, t, b) {
  const a = 1 - PUERTA.abierta;
  if (J.fase === 'sala' || a <= 0.02) return;
  const p0 = b.hor ? [b.x + 5, b.y + b.h / 2] : [b.x + b.w / 2, b.y + 6], p1 = b.hor ? [b.x + b.w - 5, b.y + b.h / 2] : [b.x + b.w / 2, b.y + b.h - 4];
  c.globalAlpha = a * (0.75 + Math.sin(t * 9) * 0.1);
  for (const d of [-6, 0, 6]) {
    const q = b.hor ? [p0[0], p0[1] + d, p1[0], p1[1] + d] : [p0[0] + d, p0[1], p1[0] + d, p1[1]];
    raya(c, q, '#ff4b5c', 4.5); raya(c, q, '#ffd0d4', 1.4);
  }
  c.globalAlpha = 1;
  for (const [x, y] of [p0, p1]) { forma(c, caja(x - 9, y - 9, 18, 14, 3), '#3d4063', 3); punto(c, x, y - 3, 2.4, a > 0.5 ? '#ff4b5c' : '#7ee04a'); }
}

;
// Fans of Rouflage · LA SALA VIVA (opción A del boceto, elegida por Daniel el 25-10-2026): en la sala CON AMIGOS, mientras se espera, todos
// están DENTRO del escenario del anfitrión a pantalla completa, cada uno con su colado: se mueven, se congelan, se pintan (el taller de
// siempre) y usan su habilidad o la granada SIN LÍMITE (se recargan solas). Es el juego de verdad en una fase propia, 'sala': sin reloj, sin
// becarios, sin bots y sin misiones ni logros (misionEvento no cuenta nada aquí). El escenario se hace mapa con mapa-escenario.js.
// La red es la del PvP (pvp-sync.js: estado e, piel p, granada gr, ropa rp, habilidades hb/tl…) por un canal aparte de la sala, 'esp-' + sala,
// para no mezclarse con el de la partida. Cada plaza es el número de sala de cada uno (orden): igual en todos los navegadores. Arriba, el código,
// cuántos sois e INVITAR; abajo, OPCIONES (la caja de siempre de la sala, como un cajón), el chat y EMPEZAR. Lo llama pvpPintaBusca.
'use strict';

const SV = { activo: false, codigo: '', datosTxt: '', modoTxt: '', jugTxt: '', tGr: 0, ui: null, n: 0, vuelve: 0 };
const SV_MSG = new Set(['e', 'p', 'gr', 'gs', 'rp', 'hb', 'tl', 'sz', 'sc', 'st']);      // lo que se escucha en la sala (el resto es de la partida); sc y st son solo de aquí: cambio de papel y disparo
const SV_ESPERA = 3;      // segundos, como mucho, entre usos de la habilidad
const SV_MAX_CAZ = 2;      // cazadores a la vez en la sala (con más, no queda a quién buscar)
const enSalaViva = () => J.fase === 'sala';

// ¿toca sala viva? Sala con amigos esperando a empezar
const salaVivaVale = i => !!(i && i.privada && i.estado === 'espera' && i.sala && !RFP.soloBots);      // JUGAR CONTRA BOTS no pasea: es el menú de siempre (pvp-pantallas.js)

function salaVivaPaso(i, soyAnf) {
  const p = E('p-busca');
  if (!salaVivaVale(i)) { p.classList.remove('viva', 'cajon', 'charla', 'taller'); return; }      // al empezar la partida se ve la caja de siempre (rfpEmpieza lo limpia todo)
  const datos = SALA_ESP.datos || SALA_ESP_VACIA;
  if (!SV.activo || SV.codigo !== i.codigo || J.fase !== 'sala') salaVivaEntra(i, datos);
  else {
    if (JSON.stringify(datos) !== SV.datosTxt) salaVivaMapa(datos, false);
    salaVivaGente(i);
  }
  const modo = soyAnf ? MODO_ELEGIDO : (i.modo || {}), mt = JSON.stringify(modo);
  if (mt !== SV.modoTxt) { const antes = SV.modoTxt; SV.modoTxt = mt; modoPon(modo); if (antes) { talentosReparte(); salaVivaInfinito(); } }      // el anfitrión ha cambiado algo (CON TALENTOS o CLÁSICO, sobre todo)
  p.classList.add('viva');
  salaVivaPintaUI(i, soyAnf);
}

// entrar: el escenario como mapa, mi colado, los de la sala y el canal
function salaVivaEntra(i, datos) {
  limpiaPartida();
  Object.assign(SV, { activo: true, codigo: i.codigo, jugTxt: '', modoTxt: '', tGr: 0, n: 0, vuelve: 0 });
  salaVivaMapa(datos, true);
  J.pvp = true; J.fase = 'sala'; J.tFase = 0; J.modo = 'camaleon'; J.t = 0; J.reloj = 0;
  const red = RFRED.red;
  Object.assign(RFP, { activo: true, lobby: true, red, sala: i.sala, slots: [], yo: -1, host: 0, soyHost: false, mandoListo: false, rx: {}, ido: {}, listos: new Set(), n: 0, tEnvio: 0, tIA: 0,
    cerrado: false, resultado: null, redEstado: '', vuelta: false, sinPiel: false, modoMandado: RFP.modoMandado });
  RFP.canal = red.canal('esp-' + i.sala, rfpRecibe, est => { RFP.redEstado = est; });
  salaVivaGente(i);
  const mio = (i.jugadores || []).find(j => j.yo), soyAnf = !!mio && mio.orden === i.anfitrion, modo = soyAnf ? MODO_ELEGIDO : (i.modo || {});
  SV.modoTxt = JSON.stringify(modo); modoPon(modo);
  talentosReparte(); salaVivaInfinito();
  PIDE_ROPA.n = 0; PIDE_ROPA.t = 0.5; rfpMandaRopa(true);
  if (typeof chatSalaPliega === 'function' && !CHATS.plegado) chatSalaPliega(true);      // el chat empieza recogido: se abre con su botón
  document.body.classList.add('sala-viva');
  avanzaCamara(0, true); refrescaHud(true);
}
// el escenario hecho mapa; si cambia mientras se espera (el anfitrión ha movido algo), los que estaban se quedan donde estaban (o al lado, si ahora hay un mueble)
function salaVivaMapa(datos, inicial) {
  SV.datosTxt = JSON.stringify(datos);
  cargaMapa(mapaDeEscenario(datos));
  try { const f = MAPA.fondo, [cv, c] = lienzo(MINI_ANCHO, Math.round(MINI_ANCHO * f.height / f.width)); c.imageSmoothingQuality = 'high'; c.drawImage(f, 0, 0, cv.width, cv.height); MINIS_MAPA[MAPA_ESC.id] = cv.toDataURL('image/jpeg', 0.75); } catch (_) { /* sin miniatura */ }      // para el selector de mapas (pvp-mapas.js)
  if (inicial) return;
  for (const e of J.entes) { const [x, y] = sitioLibreCerca(e.x, e.y); e.x = x; e.y = y; }
}
// una persona de la lista en su plaza; devuelve true si es un remoto que acaba de llegar
function salaVivaEntra(j) {
  const s = j.orden | 0; if (s < 0 || s > 40) return false;
  while (RFP.slots.length <= s) RFP.slots.push({ s: RFP.slots.length, humano: false, vacio: true });      // huecos: plazas de gente que ya se fue
  const nombre = j.nombre || ('Fan#' + (s + 1)), viejo = RFP.slots[s];
  if (viejo && viejo.humano && viejo.nombre === nombre && viejo.yo === !!j.yo) return false;
  if (viejo && viejo.humano) salaVivaQuita(viejo);      // en esa plaza hay ahora otra persona (en la red de pruebas los números se reparten de nuevo)
  const tipo = NOMBRES[j.animal] ? j.animal : 'bunny', sl = { s, humano: true, clase: 'camaleon', tipo, nombre, mana: 0, yo: !!j.yo, ropaFiada: 'ropa' in j, ropaSrv: j.ropa };
  RFP.slots[s] = sl; delete RFP.ido[s];
  if (sl.yo && J.yo) { sl.ente = J.yo; J.yo.slot = s; RFP.yo = s; return false; }      // yo sigo siendo yo, aunque cambie de plaza
  const [x, y] = sitioLibreCerca(...SALIDA_CAMALEONES[s % SALIDA_CAMALEONES.length]);      // cada plaza en su sitio del corro
  const e = nuevoEnte('camaleon', tipo, sl.nombre, x, y); e.slot = s; e.humano = true; sl.ente = e;
  if (sl.yo) { e.jugador = true; J.yo = e; RFP.yo = s; J.cuenta = e.pts; vistePartida(e, ropaPartida()); return false; }
  e.remoto = true; RFP.rx[s] = RELOJ; if (sl.ropaFiada) { vistePartida(e, sl.ropaSrv || {}); sl.ropaOk = true; }
  return true;
}
// quién hay: los nuevos entran (cada uno en su plaza, la de su número de sala) y los que se van desaparecen
function salaVivaGente(i) {
  const jug = (i.jugadores || []).slice().sort((a, b) => a.orden - b.orden), txt = jug.map(j => j.orden + ':' + j.nombre).join('|');
  if (txt === SV.jugTxt) return;
  SV.jugTxt = txt;
  const vivos = new Set(jug.map(j => j.orden));
  for (const sl of RFP.slots) if (sl && sl.humano && !vivos.has(sl.s)) salaVivaQuita(sl);
  if (J.yo && !jug.some(j => j.yo)) return;      // (no debería pasar: la lista siempre me trae a mí)
  let nuevo = false;
  for (const j of jug) if (salaVivaEntra(j)) nuevo = true;
  // al que llega le cuento lo mío: la ropa y la habilidad, y mi piel si estoy congelado
  if (nuevo && J.yo && J.fase === 'sala') { PIDE_ROPA.n = 0; rfpMandaRopa(true); if (J.yo.congelado) rfpMandaPiel(J.yo); }
}
function salaVivaQuita(sl) {
  const e = sl.ente;
  if (e && e !== J.yo) { for (const L of [J.entes, J.camaleones, J.cazadores]) { const k = L.indexOf(e); if (k >= 0) L.splice(k, 1); } }
  RFP.slots[sl.s] = { s: sl.s, humano: false, vacio: true };
}
// la habilidad y la granada no se gastan: siempre quedan usos y la espera es corta
function salaVivaInfinito() {
  const yo = J.yo; if (!yo) return;
  if (yo.hab) { yo.habUsos = 99; yo.habEspera = Math.min(yo.habEspera || 0, SV_ESPERA); }
  if (!yo.hab || yo.hab === 'granada') yo.granada = Math.max(yo.granada || 0, yo.invis > 0 ? 0 : 1);
}

// cada fotograma (desde rfpPaso): mando dónde estoy, pido la ropa que falte y recargo la habilidad
// lo tuyo, a los demás: dónde estás y cómo (con más calma si estás quieto)
function salaVivaEnvia(yo, dt) {
  RFP.tEnvio -= dt;
  if (RFP.tEnvio <= 0) {
    const quieto = yo.congelado || (!yo.moviendo && Math.abs(yo.vx) < 1 && Math.abs(yo.vy) < 1);
    RFP.tEnvio = quieto ? 1 / RFP_AJ.quietoHz : 1 / RFP_AJ.envioHz;
    rfpManda({ t: 'e', x: r1(yo.x), y: r1(yo.y), m: yo.moviendo ? 1 : 0, c: yo.congelado ? 1 : 0, mi: yo.mira, di: Math.round(yo.dir * 100) / 100, ci: 0, f: 0, iv: Math.ceil(yo.invis || 0), k: yo.clase === 'cazador' ? 1 : 0 });      // k: soy becario (para quien acaba de llegar)
  }
}
// en la sala viva nada se gasta: ni las cartas, ni la habilidad, y la granada vuelve sola
function salaVivaReglas(yo, dt) {
  if (yo.clase === 'cazador') yo.balas = REGLAS.balas;      // las cartas de despido tampoco se gastan
  if (SV.vuelve > 0 && (SV.vuelve -= dt) <= 0) salaVivaVuelve();
  if (yo.hab) { if (yo.habUsos < 50) yo.habUsos = 99; if (yo.habEspera > SV_ESPERA) yo.habEspera = SV_ESPERA; }
  if ((!yo.hab || yo.hab === 'granada') && !(yo.granada > 0) && !(yo.invis > 0)) { SV.tGr += dt; if (SV.tGr > 1.5) { yo.granada = 1; SV.tGr = 0; } } else SV.tGr = 0;
}
// lo de encima: el chat, el taller y el aviso de mensajes nuevos
function salaVivaPantalla() {
  // el chat: si se ha recogido con su propia barra, el botón de abajo vuelve a mandar
  const p = E('p-busca'); if (p.classList.contains('charla') && CHATS.plegado) p.classList.remove('charla');
  if (p.classList.contains('taller') !== !!TALLER.abierto) p.classList.toggle('taller', !!TALLER.abierto);
  if (!p.classList.contains('charla') && typeof chatConsejoCierra === 'function' && CHAT_CONSEJO.el && CHAT_CONSEJO.el.closest('.chat-sala')) chatConsejoCierra();      // el consejo del chat señalaba su barra, que aquí está recogida
  if (SV.ui) { const n = CHATS.nuevos || 0, b = SV.ui.chatN; if (b.textContent !== (n ? String(n) : '')) { b.textContent = n ? String(n) : ''; b.hidden = !n; } }
}
function salaVivaAvanza(dt) {
  if (!RFP.buscando || !salaVivaVale(RFP.info)) { if (!RFP.info || RFP.info.estado === 'espera') salaVivaSale(); return; }      // te has ido de la sala (o se ha cerrado)
  const yo = J.yo; if (!yo) return;
  salaVivaEnvia(yo, dt);
  rfpPideRopa(dt);
  salaVivaReglas(yo, dt);
  salaVivaPantalla();
}
// salir de la sala (CANCELAR, o la sala se cierra): al mapa del título
function salaVivaSale() {
  if (!SV.activo) return;
  const enSala = J.fase === 'sala';
  salaVivaApaga();
  if (enSala) { limpiaPartida(); escenaTitulo(); refrescaHud(true); }
}
// lo llama rfpTermina: el canal ya se ha cerrado (sale de la sala, o empieza la partida)
function salaVivaApaga() {
  SV.activo = false; SV.codigo = ''; RFP.lobby = false;
  document.body.classList.remove('sala-viva');
  const p = E('p-busca'); if (p) p.classList.remove('viva', 'cajon', 'charla', 'taller');
}

/* ---------- lo de encima: la barra de arriba, las etiquetas de lo que se juega y la barra de abajo ---------- */
const SV_ICO = {
  atras: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  opciones: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="#20102c" stroke-width="5" stroke-linecap="round"/><path d="M4 7h16M4 12h16M4 17h16" stroke="#fff6ea" stroke-width="2.4" stroke-linecap="round"/><circle cx="9" cy="7" r="2.6" fill="#ffcb3d" stroke="#20102c" stroke-width="2"/><circle cx="15" cy="12" r="2.6" fill="#ffcb3d" stroke="#20102c" stroke-width="2"/><circle cx="8" cy="17" r="2.6" fill="#ffcb3d" stroke="#20102c" stroke-width="2"/></svg>',
  cerrar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>',
};
function salaVivaUI() {
  if (SV.ui) return SV.ui;
  const d = document.createElement('div'); d.className = 'sv-ui'; d.id = 'sv-ui';
  d.innerHTML = `<div class="sv-arriba"><button type="button" class="sv-atras" id="sv-atras">${SV_ICO.atras}</button><div class="sv-chip sv-cod"><span></span><b class="ol" id="sv-codigo"></b></div>`
    + `<span class="sv-hueco"></span><div class="sv-chip" id="sv-n"></div><button type="button" class="sv-chip sv-invitar" id="sv-invitar"></button></div>`
    + `<div class="sv-fila2"><div class="sv-etq" id="sv-etq"></div><button type="button" class="sv-papel" id="sv-papel"><i></i><b></b></button></div>`
    + `<div class="sv-abajo"><button type="button" class="sv-b sv-opc" id="sv-opciones">${SV_ICO.opciones}<span></span></button>`
    + `<button type="button" class="sv-b sv-chat" id="sv-chat"></button><button type="button" class="sv-b sv-emp" id="sv-empezar"><b class="ol"></b><small></small></button></div>`;
  E('p-busca').appendChild(d);
  E('sv-chat').innerHTML = (typeof chatIcono === 'function' ? chatIcono('#ffcb3d', false, 30) : '') + '<i class="sv-chat-n" hidden></i>';
  // el cajón de OPCIONES: la caja de siempre de la sala, con su cruz para cerrarla
  const caja = E('p-busca').querySelector(':scope > .caja'), x = document.createElement('button');
  x.type = 'button'; x.className = 'sv-cerrar'; x.id = 'sv-cerrar'; x.innerHTML = SV_ICO.cerrar; caja.prepend(x);
  // invita: abierto desde INVITAR (solo el código y los botones de invitar); si no, CONFIGURAR PARTIDA (modo, mapa y reglas, sin repetir lo de arriba)
  const cajon = (si, invita) => { play('select'); const p = E('p-busca'); p.classList.toggle('cajon', si); p.classList.toggle('invita', !!(si && invita)); if (si) { p.classList.remove('charla'); p.classList.remove('reglas'); svReglasTexto(); } };
  // las reglas especiales (El bufón, Silbato caliente…), plegadas en MÁS REGLAS para que el panel quepa en media pantalla (Daniel, 25-10-2026)
  const mas = document.createElement('button'); mas.type = 'button'; mas.className = 'boton gris peq sv-mas-reglas'; mas.id = 'sv-mas-reglas';
  mas.onclick = () => { play('select'); E('p-busca').classList.toggle('reglas'); svReglasTexto(); };
  E('busca-extras').after(mas); E('busca-extras').addEventListener('change', svReglasTexto);
  E('sv-atras').onclick = () => E('b-busca-cancelar').click();
  E('sv-invitar').onclick = () => cajon(true, true);      // dentro están COMPARTIR ENLACE e INVITAR AMIGOS
  E('sv-opciones').onclick = () => cajon(!E('p-busca').classList.contains('cajon'));
  x.onclick = () => cajon(false);
  E('sv-chat').onclick = () => { play('select'); const p = E('p-busca'), abre = !p.classList.contains('charla'); p.classList.toggle('charla', abre); p.classList.remove('cajon'); if (typeof chatSalaPliega === 'function') chatSalaPliega(!abre); };
  E('sv-papel').onclick = salaVivaCambia;
  E('sv-empezar').onclick = () => { const b = E('b-busca-empezar'); if (!b.hidden && !b.disabled) b.click(); };
  SV.ui = { chatN: d.querySelector('.sv-chat-n') };
  return SV.ui;
}
function svReglasTexto() {
  const b = E('sv-mas-reglas'); if (!b) return;
  const n = E('busca-extras').querySelectorAll('label input:checked').length, abiertas = E('p-busca').classList.contains('reglas');
  b.textContent = abiertas ? tr('MENOS REGLAS') : n ? tr('MÁS REGLAS ({n} puestas)', { n }) : tr('MÁS REGLAS');
}
function salaVivaPintaUI(i, soyAnf) {
  salaVivaUI();
  E('sv-codigo').textContent = i.codigo || '----';
  E('p-busca').querySelector('.sv-cod span').textContent = tr('SALA');
  E('sv-n').textContent = (i.n || 0) + ' / ' + (i.max || 10);
  E('sv-invitar').textContent = tr('INVITAR');
  E('sv-opciones').querySelector('span').textContent = tr('CONFIGURAR PARTIDA');
  E('sv-opciones').setAttribute('aria-label', tr('CONFIGURAR PARTIDA')); E('sv-chat').setAttribute('aria-label', tr('Chat')); E('sv-atras').setAttribute('aria-label', tr('Salir de la sala')); E('sv-cerrar').setAttribute('aria-label', tr('Cerrar'));
  const html = svEtiquetas(soyAnf ? MODO_ELEGIDO : (i.modo || {}), soyAnf);
  svBotonPapel();
  const caja = E('sv-etq'); if (caja.innerHTML !== html) caja.innerHTML = html;
  svBotonEmpezar(i, soyAnf);
}
// lo que se va a jugar, en pequeño: el modo, el mapa y con o sin talentos
function svEtiquetas(d, soyAnf) {
  const etq = [], m = MODOS[d.m] ? d.m : 'normal';
  etq.push(['', tr(MODOS[m].nombre)]);
  const mapa = typeof mapaDeSala === 'function' && mapaDeSala(d), def = mapa && MAPAS[mapa];
  if (def) etq.push(['', mapa === MAPA_ESC.id ? tr(soyAnf ? 'MI ESCENARIO' : 'ESTE ESCENARIO') : tr(def.nombre)]);
  etq.push([ajusteSala(d.a, 't') === 1 ? 'tal' : '', ajusteSala(d.a, 't') === 1 ? tr('CON TALENTOS') : tr('CLÁSICO')]);
  return etq.map(([c, t]) => `<span class="sv-e ${c}">${esc(t)}</span>`).join('');
}
// el botón de cambiar de papel: dice a cuál pasas
function svBotonPapel() {
  const caz = !!(J.yo && J.yo.clase === 'cazador'), bp = E('sv-papel');
  if (bp.dataset.caz !== String(caz)) { bp.dataset.caz = String(caz); bp.classList.toggle('caz', !caz); ponIcono(bp.querySelector('i'), caz ? 'pincel' : 'diana'); }
  bp.querySelector('b').textContent = caz ? tr('SER CAMALEÓN') : tr('SER CAZADOR');
  bp.classList.toggle('lleno', !caz && J.cazadores.length >= SV_MAX_CAZ);      // ya hay bastantes cazadores
}
// EMPEZAR: el anfitrión lo pulsa; los demás ven a quién esperan
function svBotonEmpezar(i, soyAnf) {
  const jugadores = i.jugadores || [], b = E('sv-empezar'), faltan = Math.max(0, salaCuantos(i.modo, jugadores.length).total - jugadores.length);
  b.classList.toggle('espera', !soyAnf); b.disabled = !soyAnf;
  const solo = soyAnf && (i.n || 0) < 2; b.classList.toggle('largo', solo);
  b.querySelector('b').textContent = soyAnf ? (solo ? tr('RELLENAR CON BOTS') : tr('EMPEZAR')) : tr('ESPERANDO');      // como siempre: solo, se juega ya con la máquina
  const anf = jugadores.find(j => j.orden === i.anfitrion);
  b.querySelector('small').textContent = soyAnf ? (faltan ? tr('El resto, bots: {n}', { n: faltan }) : '') : tr('Lo empieza {n}', { n: anf ? anf.nombre : '' });
}
// los nombres encima de cada colado de la sala (el del anfitrión, en amarillo): lo llama el dibujo (dibujo.js) tras los personajes
function salaVivaNombres(c) {
  if (!enSalaViva() || !RFP.info || TALLER.abierto) return;
  const anf = RFP.info.anfitrion;
  for (const sl of RFP.slots) {
    const e = sl && sl.humano && sl.ente; if (!e || e.clase === 'cazador' || (e !== J.yo && (e.invis > 0 || e.congelado))) continue;      // (el becario ya lleva su nombre)
    rotulo(c, e.nombre || '', e.x, e.y - 74, 12, sl.s === anf ? '#ffcb3d' : e === J.yo ? '#9fd0ff' : '#fff6ea', OL, LETRA_UI);
  }
}

/* ---------- ser becario en la sala: un botón para cambiar de papel; los disparos despiden y el colado vuelve a salir enseguida ---------- */
// cambia el personaje de una plaza (el mío o el de otro) por uno del otro papel, en el mismo sitio y con su ropa
function salaVivaPapel(e, clase) {
  const sl = e && RFP.slots[e.slot]; if (!sl || e.clase === clase) return e;
  for (const L of [J.entes, J.camaleones, J.cazadores]) { const k = L.indexOf(e); if (k >= 0) L.splice(k, 1); }
  const n = nuevoEnte(clase, clase === 'cazador' ? 'becario' : sl.tipo, e.nombre, e.x, e.y);
  Object.assign(n, { slot: e.slot, humano: true, jugador: e.jugador, remoto: e.remoto, red: e.red, mira: e.mira });
  if (clase === 'cazador') { n.balas = REGLAS.balas; n.dir = e.mira < 0 ? Math.PI : 0; }
  sl.ente = n; sl.clase = clase;
  if (n.jugador) { J.yo = n; J.cuenta = n.pts; J.modo = clase; if (TALLER.abierto) cierraTaller(); }
  vistePartida(n, n.jugador ? ropaPartida() : (sl.ropaIds || sl.ropaSrv || {}));
  const papel = papelDe(clase);
  if (talOn()) habPon(n, n.jugador ? talElegida(papel) : ((sl.habs && sl.habs[clase === 'cazador' ? 'b' : 'c']) || habsDe(papel)[0].id), n.jugador ? talNivel(papel) : 1);
  if (n.jugador) { salaVivaInfinito(); refrescaHud(true); }
  return n;
}
function salaVivaCambia() {
  const yo = J.yo; if (!yo || !enSalaViva()) return;
  if (yo.clase !== 'cazador' && J.cazadores.length >= SV_MAX_CAZ) { play('deny'); pista(tr('Ya hay {n} cazadores: espera a que uno vuelva a ser camaleón', { n: SV_MAX_CAZ }), 2.5); return; }
  play('select');
  const n = salaVivaPapel(yo, yo.clase === 'cazador' ? 'camaleon' : 'cazador');
  rfpManda({ t: 'sc', c: n.clase });
  RFP.tEnvio = 0;
  pista(n.clase === 'cazador' ? tr('Toca a un colado para despedirlo. Aquí no se gastan las cartas.') : tr('Vuelves a ser colado: píntate y congélate'), 3);
}
// lo de la sala que llega de los demás (antes que lo de siempre, pvp-sync.js). Devuelve true si ya está hecho
function salaVivaRecibe(sl, m) {
  if (m.t === 'rp' && m.r) sl.ropaIds = m.r;      // (para vestirle igual si cambia de papel)
  if (m.t === 'e' && m.k !== undefined && sl.ente && (sl.ente.clase === 'cazador') !== !!m.k) salaVivaPapel(sl.ente, m.k ? 'cazador' : 'camaleon');
  if (m.t === 'sc') { if (sl.ente && (m.c === 'cazador' || m.c === 'camaleon') && sl.ente.clase !== m.c) { salaVivaPapel(sl.ente, m.c); avisa(m.c === 'cazador' ? tr('{n} ahora es cazador', { n: sl.nombre }) : tr('{n} vuelve a ser camaleón', { n: sl.nombre }), m.c === 'cazador' ? 'aviso' : 'bueno'); } return true; }
  if (m.t === 'st') {
    const h = sl.ente; if (!h || h.clase !== 'cazador') return true;
    const x = +m.x || 0, y = +m.y || 0; h.dir = Math.atan2(y - h.y + 6, x - h.x); h.mira = Math.cos(h.dir) >= 0 ? 1 : -1; h.tApunta = 0.7;
    fxDisparo(h, x, y);
    const v = m.k >= 0 && RFP.slots[m.k] && RFP.slots[m.k].ente;
    if (v && v.clase === 'camaleon') salaVivaDespedido(v, h); else fxMancha(x, y);
    return true;
  }
  return false;
}
// el disparo del becario en la sala: lo decide quien dispara (aquí no hay anfitrión) y se lo cuenta a todos
function salaVivaDispara(x, y, margen) {
  const yo = J.yo; if (!yo || yo.clase !== 'cazador' || TALLER.abierto) return;
  if (yo.enfria > 0) { play('deny'); return; }
  const ox = yo.x, oy = yo.y - 6;
  if (lejos(ox, oy, x, y) > REGLAS.alcance) { pista(tr('Demasiado lejos: acércate más'), 1.6); play('deny'); return; }
  let sy = y; while (celdaEn(x, sy) === CARA) sy += CEL;
  if (celdaEn(x, sy) !== SUELO || !seVen(ox, oy, x, Math.min(sy, Math.max(y, Math.floor(sy / CEL) * CEL + 3)))) { pista(tr('Ahí no llegas: hay un muro en medio'), 1.6); play('deny'); return; }
  yo.dir = Math.atan2(y - oy, x - ox); yo.mira = Math.cos(yo.dir) >= 0 ? 1 : -1; yo.tApunta = 0.7; yo.enfria = REGLAS.enfria * 0.7;
  fxDisparo(yo, x, y);
  const k = J.camaleones.find(c => !c.fuera && !invisible(c) && dentroDeAlubia(c, x, y, margen));
  rfpManda({ t: 'st', x: Math.round(x), y: Math.round(y), k: k ? k.slot : -1 });
  if (k) salaVivaDespedido(k, yo); else { fxMancha(x, y); play('clank'); }
}
// el sello de despedido (como en la partida), pero nadie queda fuera: el despedido vuelve a salir enseguida en blanco
function salaVivaDespedido(k, por) {
  fxSello(k.x, k.y - 26, por && por.ropa && por.ropa.sello); fxSalpica(k.x, k.y - 26, '#ff4b5c', [14, 10, 6][graficosAdornos()]);
  suenaEn('sello', k.x, k.y, k.jugador || (por && por.jugador) ? 1.3 : 1);
  if (por && por.jugador) avisa(tr('Has despedido a {b}').replace('{b}', k.nombre), 'bueno');
  else if (k.jugador) { avisa(tr('{a} te ha despedido').replace('{a}', por ? por.nombre : ''), 'malo'); CAM.tiembla = 0.35; }
  if (k.jugador && !SV.vuelve) { if (TALLER.abierto) cierraTaller(); if (k.congelado) descongela(k); k.vx = k.vy = 0; SV.vuelve = 1.2; }
}
// el despedido sale otra vez, en blanco y en otro sitio del corro
function salaVivaVuelve() {
  const yo = J.yo; if (!yo || yo.clase !== 'camaleon') return;
  [yo.piel, yo.pctx] = nuevaPiel(BLANCO_PIEL, yo.postura || 'firmes'); yo.pintado = false; yo.camo = 0; if (yo.pasos) yo.pasos.length = 0;
  const p = SALIDA_CAMALEONES[Math.floor(Math.random() * SALIDA_CAMALEONES.length)], [x, y] = sitioLibreCerca(p[0] + rand(-20, 20), p[1] + rand(-20, 20));
  yo.x = x; yo.y = y; vistePartida(yo, ropaPartida()); fxAro(x, y - 20, '#7ee04a'); play('select'); RFP.tEnvio = 0;
}

;
// Fans of Rouflage · VISITAR ESCENARIOS (25-10-2026, «sí con todo» de Daniel): el escenario de un AMIGO (botón VER de la lista de amigos) y EL
// ESCENARIO DE LA SEMANA (arriba de la lista de amigos). Entras con tu colado y paseas, te congelas, te pintas y usas tu habilidad sin límite (la
// fase 'sala' de sala-viva.js, pero tú solo y sin red), y le dejas un ME GUSTA o lo REPORTAS (el cuadro de siempre, sala-votos.js).
// Tu escenario se publica al salir del editor (escPublica: solo si ha cambiado). Servidor: servidor/92-rouflage-escenario-visitas.sql
// (rouflage_escenario_publicar, _visitar, _destacado; votar y reportar son los de 60-rouflage-votos.sql). En ?pvp=local va simulado en este navegador.
'use strict';

const VISITA = { activa: false, nombre: '', megusta: 0, mivoto: 0, vuelve: null, ui: null, enviando: false, destacado: null, tDest: 0 };

/* ---------- la red ---------- */
(() => {
  const S = RFRED.servidor, L = RFRED.local, CLAVE = 'rf-pruebas-pub';
  S.escPublicar = d => RFRED.rpc('rouflage_escenario_publicar', { p_datos: d });
  S.escVisitar = c => RFRED.rpc('rouflage_escenario_visitar', { p_codigo: c });
  S.escDestacado = () => RFRED.rpc('rouflage_escenario_destacado', {});
  const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (_) { return null; } };
  L.escPublicar = d => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (_) { /* sin guardar */ } return Promise.resolve({ ok: true }); };
  const ver = () => { const d = lee(); return d ? Promise.resolve({ datos: d, nombre: 'Pruebas', megusta: 3, mivoto: 0, oculto: false }) : Promise.reject(new Error('sin_escenario')); };
  L.escVisitar = () => ver();
  L.escDestacado = () => ver().then(r => Object.assign(r, { semana: 3 })).catch(() => ({ nada: true }));
})();

/* ---------- publicar el mío: al salir del editor, si ha cambiado ---------- */
function escPublica() {
  const red = RFRED.red; if (!red.escPublicar || (!RFRED.esLocal() && !RFRED.conSesion())) return;
  let d; try { d = escenarioDatos(); } catch (_) { return; }
  if (SAVE.escNoSemana) d.ns = 1;      // no quiere salir en el ESCENARIO DE LA SEMANA (OPCIONES; servidor/101-rouflage-semana-privada.sql)
  const txt = JSON.stringify(d), h = hashTexto(txt);
  let antes = ''; try { antes = localStorage.getItem('rouflage-esc-publicado') || ''; } catch (_) { /* nada */ }
  if (antes === h) return;
  Promise.resolve(red.escPublicar(d)).then(() => { try { localStorage.setItem('rouflage-esc-publicado', h); } catch (_) { /* nada */ } })
    .catch(e => { if (/retirado/.test(String((e && e.message) || e))) avisa(tr('Microblizz ha retirado tu escenario por un reporte: cámbialo para que tus amigos lo vean'), 'malo'); });
}

/* ---------- entrar y salir ---------- */
function visitaAbre(pide, vuelve) {
  play('select');
  Promise.resolve(pide()).then(r => {
    if (!r || r.nada) { avisa(tr('Aún no hay escenario de la semana: ¡dale me gusta a los de tus amigos!'), 'aviso'); return; }
    if (r.oculto || !r.datos) { avisa(tr('Este escenario no se puede ver ahora'), 'malo'); return; }
    visitaEntra(r, vuelve);
  }).catch(e => {
    const m = String((e && e.message) || e);
    avisa(/sin_escenario/.test(m) ? tr('Tu amigo aún no ha decorado su escenario') : /no_es_amigo/.test(m) ? tr('Solo puedes visitar a tus amigos') : tr('Necesitas conexión'), 'malo');
  });
}
function visitaEntra(r, vuelve) {
  limpiaPartida();
  cargaMapa(mapaDeEscenario(r.datos));
  Object.assign(VISITA, { activa: true, nombre: r.nombre || '', megusta: r.megusta | 0, mivoto: r.mivoto | 0, mio: !!r.mio, vuelve: vuelve || null });
  J.pvp = false; J.fase = 'sala'; J.tFase = 0; J.modo = 'camaleon'; J.t = 0; J.reloj = 0;
  const [x, y] = sitioLibreCerca(...SALIDA_CAMALEONES[0]), yo = nuevoEnte('camaleon', 'bunny', tr('Tú'), x, y);
  yo.jugador = true; yo.slot = 0; J.yo = yo; J.cuenta = yo.pts; vistePartida(yo, ropaPartida());
  talentosReparte(); salaVivaInfinito();
  visitaUI(); pantalla(null); document.body.classList.add('sala-viva', 'visita');
  avanzaCamara(0, true); refrescaHud(true);
}
function visitaSale() {
  if (!VISITA.activa) return;
  VISITA.activa = false; play('select');
  if (TALLER.abierto) cierraTaller();
  document.body.classList.remove('sala-viva', 'visita'); if (VISITA.ui) VISITA.ui.hidden = true;
  visitaReporteDevuelve();
  limpiaPartida(); const f = VISITA.vuelve; VISITA.vuelve = null;
  irTitulo(); if (f) f();
}
// cada fotograma (avanzaPartida): la habilidad y la granada se recargan solas, como en la sala con amigos
function visitaAvanza(dt) {
  const yo = J.yo; if (!yo) return;
  if (VISITA.ui) { const ab = VISITA.ui.querySelector('.vis-abajo'), oculto = VISITA.mio || TALLER.abierto; if (ab.hidden !== oculto) ab.hidden = oculto; }      // ME GUSTA no tapa el taller
  if (yo.hab) { if (yo.habUsos < 50) yo.habUsos = 99; if (yo.habEspera > SV_ESPERA) yo.habEspera = SV_ESPERA; }
  if ((!yo.hab || yo.hab === 'granada') && !(yo.granada > 0) && !(yo.invis > 0)) { SV.tGr += dt; if (SV.tGr > 1.5) { yo.granada = 1; SV.tGr = 0; } } else SV.tGr = 0;
}

/* ---------- lo de encima: volver, de quién es, ME GUSTA y REPORTAR ---------- */
function visitaUI() {
  let d = VISITA.ui;
  if (!d) {
    d = VISITA.ui = document.createElement('div'); d.className = 'visita-ui'; d.id = 'visita-ui';
    // arriba a la izquierda, el MENÚ (como la pausa de una partida: seguir, reportar y salir, con «¿seguro?»); abajo, solo ME GUSTA (27-10-2026, Daniel)
    d.innerHTML = `<div class="sv-arriba"><button type="button" class="sv-atras" id="vis-atras"><i></i></button><div class="sv-chip vis-de"><b id="vis-nombre"></b></div><span class="sv-hueco"></span></div>`
      + `<div class="vis-abajo"><button type="button" class="ev-b ev-si" id="vis-si"><i data-ico="si"></i><span></span><b id="vis-n">0</b></button></div>`
      + `<div class="vis-menu" id="vis-menu" hidden><div class="caja"><h2 class="ol" id="vis-menu-t"></h2><p class="nota-sala" id="vis-menu-p"></p><div class="columna" id="vis-menu-b"></div></div></div>`;
    document.body.appendChild(d);
    ponIcono(E('vis-atras').firstChild, 'pausa');
    E('vis-atras').onclick = () => { play('select'); visitaMenu(); };
    E('vis-si').onclick = visitaVota;
    E('vis-menu').addEventListener('pointerdown', e => { if (e.target === E('vis-menu')) visitaMenuCierra(); });
  }
  E('vis-nombre').textContent = VISITA.mio ? tr('Tu escenario') : tr('El escenario de {n}', { n: VISITA.nombre });
  E('vis-si').querySelector('span').textContent = tr('ME GUSTA');
  E('vis-atras').setAttribute('aria-label', tr('Menú')); E('vis-menu').hidden = true;
  d.querySelector('.vis-abajo').hidden = VISITA.mio;      // a tu propio escenario no se le vota
  if (typeof salaVotosIconos === 'function') salaVotosIconos(d);
  visitaPinta(); d.hidden = false;
}
function visitaPinta() { E('vis-n').textContent = VISITA.megusta; E('vis-si').classList.toggle('activo', VISITA.mivoto === 1); E('vis-si').setAttribute('aria-pressed', String(VISITA.mivoto === 1)); }
function visitaVota() {
  const red = RFRED.red; if (!red.escVotar || VISITA.enviando) return;
  const nuevo = VISITA.mivoto === 1 ? 0 : 1, antes = { mivoto: VISITA.mivoto, megusta: VISITA.megusta };
  VISITA.megusta += nuevo === 1 ? 1 : -1; VISITA.mivoto = nuevo; VISITA.enviando = true; play(nuevo ? 'crown' : 'select'); visitaPinta();
  Promise.resolve(red.escVotar(nuevo)).then(r => { if (r && r.megusta != null) VISITA.megusta = r.megusta | 0; })
    .catch(() => { Object.assign(VISITA, antes); avisa(tr('No se ha podido votar. Prueba otra vez.'), 'malo'); })
    .finally(() => { VISITA.enviando = false; visitaPinta(); });
}
// el MENÚ de la visita (el botón de arriba a la izquierda y el botón de atrás del móvil): SEGUIR, REPORTAR (si no es tuyo) y SALIR, que pregunta antes
const visitaMenuAbierto = () => !!(VISITA.ui && !E('vis-menu').hidden);
function visitaMenuCierra() { if (VISITA.ui) E('vis-menu').hidden = true; }
function visitaMenu(salir) {
  if (!VISITA.ui) return;
  if (TALLER.abierto) cierraTaller();
  const b = E('vis-menu-b'); b.innerHTML = '';
  const boton = (txt, clase, fn) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'boton ' + clase; x.textContent = txt; x.onclick = () => { play('select'); fn(); }; b.appendChild(x); };
  if (salir) {
    E('vis-menu-t').textContent = tr('¿QUIERES SALIR?'); E('vis-menu-p').textContent = tr('Vuelves a donde estabas.'); E('vis-menu-p').hidden = false;
    boton(tr('SALIR'), 'rojo', () => { visitaMenuCierra(); visitaSale(); });
    boton(tr('CANCELAR'), 'gris', () => visitaMenu());
  } else {
    E('vis-menu-t').textContent = tr('MENÚ'); E('vis-menu-p').hidden = true;
    boton(tr('SEGUIR'), '', visitaMenuCierra);
    if (!VISITA.mio) boton(tr('REPORTAR'), 'gris', () => { visitaMenuCierra(); visitaReporta(); });
    boton(tr('SALIR'), 'peq', () => visitaMenu(true));
  }
  E('vis-menu').hidden = false;
}
// REPORTAR: el cuadro de siempre (sala-votos.js), que vive en la sala; se trae aquí mientras dura la visita
function visitaReporta() {
  const rep = E('esc-rep'); if (!rep) return;
  if (!VISITA.repSitio) VISITA.repSitio = { padre: rep.parentNode, sig: rep.nextSibling };
  VISITA.ui.appendChild(rep); salaVotosAbre();
}
function visitaReporteDevuelve() {
  const s = VISITA.repSitio, rep = E('esc-rep'); if (!s || !rep) return;
  rep.hidden = true; s.padre.insertBefore(rep, s.sig); VISITA.repSitio = null;
}

/* ---------- en la lista de amigos: VER su escenario, y arriba el ESCENARIO DE LA SEMANA ---------- */
function visitaAmigos() {
  const caja = E('p-amigoslista').querySelector('.caja'); if (!caja) return;
  let dest = E('vis-semana');
  if (!dest) {
    dest = document.createElement('div'); dest.className = 'vis-semana'; dest.id = 'vis-semana'; dest.hidden = true;
    dest.innerHTML = '<span><small></small><b></b></span><button type="button" class="boton peq azul" id="b-vis-semana"></button>';
    caja.querySelector('.amg-cod').after(dest);
    E('b-vis-semana').onclick = () => visitaAbre(() => RFRED.red.escDestacado(), abreAmigos);
  }
  dest.querySelector('small').textContent = tr('ESCENARIO DE LA SEMANA'); E('b-vis-semana').textContent = tr('VISITAR');
  // se pregunta como mucho cada 5 minutos
  if (Date.now() - VISITA.tDest > 300000 && RFRED.red.escDestacado && (RFRED.esLocal() || RFRED.conSesion())) {
    VISITA.tDest = Date.now();
    Promise.resolve(RFRED.red.escDestacado()).then(r => { VISITA.destacado = r && !r.nada && !r.oculto && r.datos ? r : null; visitaAmigos(); }).catch(() => { /* sin conexión */ });
  }
  const r = VISITA.destacado; dest.hidden = !r;
  if (r) dest.querySelector('b').textContent = tr('De {n} · {m} me gusta esta semana', { n: r.nombre || '', m: r.semana | 0 });
}
// el botón VER en cada fila (lo llama amgPinta)
function visitaBotonAmigo(fila, a) {
  if (!a || !a.codigo) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'boton peq vis-ver'; b.textContent = tr('VER');
  b.title = tr('Visitar su escenario'); b.onclick = () => visitaAbre(() => RFRED.red.escVisitar(a.codigo), abreAmigos);
  fila.insertBefore(b, fila.lastChild);
}

;
// Fans of Rouflage · EL ARMARIO EN LA PARTIDA (tanda 2; la 1 está en armario.js: cuerpo, humo y fantasma). Lo que llevas puesto (ropaPartida/vistePartida)
// se ve también en: el rastro del silbido, el efecto al congelarte (1 s; los becarios no lo ven, para no delatar a nadie), el sello que deja el becario al
// despedir, el borde y el tono de la linterna, el marco y el título en la clasificación y los GESTOS (botón GESTO o tecla G: en la sala de espera de los
// becarios o de fantasma). En el PvP todo sale de lo que cada uno manda en su aviso `rp`; el gesto viaja en un aviso `gs`. De momento solo en la alfa.
'use strict';

const GESTO = { dura: 2.6, espera: 4, t: 0 };

// ---------- el rastro del silbido: unos cuantos dibujos del armario que suben desde donde se silba ----------
function fxRastro(x, y, e) {
  const tipo = e && e.ropa && e.ropa.silbido; if (!tipo || tipo === 'ondas') return;
  FX.lista.push({ k: 'rastro', x, y, tipo, t: 0, dur: 1.6 });
}
function pintaRastroFx(c, f, p) {
  if (extraOn('apagon')) return;      // Apagón total: solo se oye
  for (let k = 0; k < 3; k++) {
    const q = p * 1.4 - k * 0.2; if (q <= 0 || q >= 1) continue;
    const a = k * 2.1 + 0.6, d = 18 + q * 40, w = 30;
    c.save(); c.globalAlpha = (1 - q) * 0.95; c.translate(f.x + Math.cos(a) * d - w / 2, f.y - q * 46 + Math.sin(a) * d * 0.4 - w / 2);
    ARD.rastro(c, w, f.tipo); c.restore();
  }
}

// ---------- el efecto al congelarte: un segundo y nada más. Lo ven tú y los tuyos; los becarios, no ----------
function fxCongelar(e) {
  const tipo = e && e.ropa && e.ropa.congelar; if (!tipo || tipo === 'nada' || e.clase !== 'camaleon') return;
  if (J.yo && J.yo.clase === 'cazador' && e !== J.yo) return;
  FX.lista.push({ k: 'congela', x: e.x, y: e.y - 30, tipo, t: 0, dur: 1 });
}
function pintaCongelarFx(c, f, p) {
  const x = f.x, y = f.y, a = 1 - p;
  c.save(); c.globalAlpha = a;
  if (f.tipo === 'destello') for (let k = 0; k < 8; k++) { const g = k / 8 * TAU, r0 = 18 + p * 10, r1 = 34 + p * 26; raya(c, [x + Math.cos(g) * r0, y + Math.sin(g) * r0, x + Math.cos(g) * r1, y + Math.sin(g) * r1], '#ffffff', 2.6); }
  else if (f.tipo === 'escarcha') for (const [dx, dy] of [[-14, -14], [16, -2], [-6, 20]]) for (let k = 0; k < 3; k++) { const g = k * Math.PI / 3, r = 6 + p * 3; raya(c, [x + dx - Math.cos(g) * r, y + dy - Math.sin(g) * r, x + dx + Math.cos(g) * r, y + dy + Math.sin(g) * r], '#8fe3ff', 2.2); }
  else if (f.tipo === 'pegatina') { c.beginPath(); c.moveTo(x + 8, y - 22); c.lineTo(x + 22, y - 22); c.lineTo(x + 8, y - 8); c.closePath(); c.fillStyle = '#e0dbe8'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = OL; c.stroke(); }
  else if (f.tipo === 'confeti') for (let k = 0; k < 18; k++) { c.save(); c.translate(x - 28 + (k * 37) % 56, y - 34 + (k * 53) % 50 + p * 26); c.rotate(k + p * 4); c.fillStyle = ['#ff4b5c', '#ffcb3d', '#7ee04a', '#39d5e8'][k % 4]; c.fillRect(-3, -1.5, 6, 3); c.restore(); }
  else if (f.tipo === 'flash') { c.globalAlpha = a * 0.6; punto(c, x, y, 30 + p * 14, '#ffffff'); }
  else if (f.tipo === 'tinta') for (let k = 0; k < 7; k++) punto(c, x - 20 + (k * 41) % 40, y - 26 + (k * 29) % 52, 3 + (k % 3) * 2, 'rgba(57,40,94,0.75)');
  c.restore();
}

// ---------- el sello del becario: el del armario en el suelo, en vez del tampón rojo de siempre ----------
function pintaSelloArmario(c, s) {
  const e = s.t < 0.16 ? 2.3 - (s.t / 0.16) * 1.3 : 1, w = 84;
  c.save(); c.translate(s.x, s.y); c.rotate(s.rot + 0.18); c.scale(e, e); c.globalAlpha = Math.min(1, s.t / 0.06) * 0.92; c.translate(-w / 2, -w / 2);
  ARD.sello(c, w, s.tipo); c.restore();
}

// ---------- la clasificación: marco (un borde de su color) y título bajo el nombre ----------
const marcoColor = id => (id && ARD.COLOR_MARCO[id]) || '';
function tituloHtml(t) { return t ? `<small class="titulo-ar" style="color:${t.color}">${esc(tr(t.texto))}</small>` : ''; }

// ---------- los gestos: un bocadillo con tu galleta haciendo el gesto, encima de ti ----------
const gestoPuede = () => { const yo = J.yo; return !!(yo && yo.ropa && yo.ropa.gesto) && !J.pausa && yo.clase === 'cazador' && (J.fase === 'prep' || J.fase === 'cuenta'); };
function accionGesto() {
  if (!gestoPuede() || RELOJ < GESTO.t) return;
  const yo = J.yo; GESTO.t = RELOJ + GESTO.espera;
  yo.gesto = { tipo: yo.ropa.gesto, hasta: RELOJ + GESTO.dura }; play('pop');
  if (J.pvp) rfpManda({ t: 'gs', g: yo.ropa.gesto });
}
function rfpGestoRecibido(sl, m) {
  const e = sl.ente; if (!e || e.fuera || typeof m.g !== 'string' || !arItem('gestos', m.g)) return;
  e.gesto = { tipo: m.g, hasta: RELOJ + GESTO.dura };
}
function pintaBocadillo(c, x, y, tipo, t) {
  const w = 58, s = 1 + Math.max(0, 1 - t * 6) * 0.25;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); rrPathRF(c, -w / 2 - 4, -w - 8, w + 8, w + 8, 12); c.moveTo(-6, 0); c.lineTo(0, 9); c.lineTo(6, 0);
  c.fillStyle = '#fff6ea'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
  c.translate(-w / 2, -w - 4); ARD.gesto(c, w, tipo); c.restore();
}
function pintaGestos(c) {
  for (const e of J.entes) {
    if (!e.gesto) continue;
    if (e.gesto.hasta < RELOJ || e.fuera) { e.gesto = null; continue; }
    pintaBocadillo(c, e.x, e.y - 104, e.gesto.tipo, GESTO.dura - (e.gesto.hasta - RELOJ));
  }
}

;
// Fans of Rouflage · MASCOTAS EN LA PARTIDA: el bichito que llevas puesto (armario: categoría Mascotas; su dibujo está en armario-mascotas.js).
// Te sigue mientras te preparas (y en la habitación). Cuando empieza la cuenta atrás sale corriendo por el mapa por su cuenta y, ya en la
// caza, huye de los becarios que se le acercan. Es solo adorno: no cuenta para la vista, los silbidos ni los puntos, y los becarios bot
// no le hacen caso. En el PvP solo viaja el aspecto (la ropa `mascota`, con el aviso `rp` de siempre): cada pantalla mueve las mascotas
// a su manera, así que no hay nada que sincronizar. Hay una por personaje con mascota puesta; se crea y se quita sola al cambiarse de ropa.
'use strict';
const MASC = { escViva: 1,      // tamaño en la partida: 1 = «pequeña y mona», un peluche a los pies (Daniel, 5-11-2026; a 2 era casi como el colado)
   lista: [], sigue: 34, vel: 185, velPaseo: 112, velSalida: 165, velHuida: 232, miedo: 175, salida: 3.5, tele: 340, esc: 1.5 };

function nuevaMascota(e) { return { mascota: e.ropa.mascota, dueno: e, x: e.x - 20 * e.mira, y: e.y, ordenY: e.y, dir: e.mira || 1, t: Math.random() * 10, mov: false, susto: 0, ang: rand(0, TAU), tAng: 0, atasco: 0, suelta: 0, sem: Math.random() * 9, acc: '', tAcc: 0, espera: rand(2, 4), polvo: [], tPolvo: 0 }; }

function mascotasAvanza(dt) {
  const L = MASC.lista;
  for (let i = L.length - 1; i >= 0; i--) { const d = L[i].dueno; if (!J.entes.includes(d) || !(d.ropa && d.ropa.mascota)) L.splice(i, 1); }
  for (const e of J.entes) {
    if (e.dueno || !e.ropa || !e.ropa.mascota) continue;
    let m = L.find(k => k.dueno === e); if (!m) { m = nuevaMascota(e); L.push(m); }
    m.mascota = e.ropa.mascota;
  }
  for (const m of L) avanzaMascota(m, dt);
}

// intenta dar un paso hacia un ángulo; devuelve si se ha movido
function pasoMascota(m, ang, vel, dt) {
  const ax = m.x, ay = m.y; mueve(m, Math.cos(ang) * vel * dt, Math.sin(ang) * vel * dt);
  const hecho = lejos(ax, ay, m.x, m.y) > vel * dt * 0.3;
  if (hecho && Math.abs(m.x - ax) > 0.05) m.dir = m.x > ax ? 1 : -1;
  return hecho;
}
// siguiendo a su dueño: se queda un poco detrás de él, del lado contrario al que mira. Devuelve si se movió
function mascotaSigue(m, e, dt) {
  let movio = false;
  const gx = e.x - (e.mira || 1) * MASC.sigue, gy = e.y + 1, d = lejos(m.x, m.y, gx, gy), dDueno = lejos(m.x, m.y, e.x, e.y);
  if (dDueno > MASC.tele || m.atasco > 1.2) { m.atasco = 0; for (const [ox, oy] of [[-10, 0], [10, 0], [0, 8], [0, -8], [0, 0]]) if (cabe(e.x + ox, e.y + oy)) { m.x = e.x + ox; m.y = e.y + oy; break; } }
  else if (d > 7) {
    const vel = Math.min(MASC.vel, 60 + d * 4.5);
    movio = pasoMascota(m, Math.atan2(gy - m.y, gx - m.x), vel, dt) || pasoMascota(m, Math.atan2(gy - m.y, 0), vel, dt) || pasoMascota(m, Math.atan2(0, gx - m.x), vel, dt);
    m.atasco = movio ? 0 : m.atasco + dt;
  } else m.atasco = 0;
  return movio;
}
// suelta (en la cuenta atrás, la caza y el final): huye de los becarios o va a lo suyo por el mapa. Devuelve si se movió
function mascotaLibre(m, e, dt) {
  let movio = false;
  // los becarios cerca (menos su dueño, si lo es): huir en dirección contraria
  let h = null, md = MASC.miedo; if (J.fase === 'caza') for (const k of J.cazadores) { if (k.fuera || k === e) continue; const d = lejos(m.x, m.y, k.x, k.y); if (d < md) { md = d; h = k; } }
  if (h) {
    m.susto = 0.5; const base = Math.atan2(m.y - h.y, m.x - h.x);
    for (const giro of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, Math.PI]) if (cabe(m.x + Math.cos(base + giro) * 14, m.y + Math.sin(base + giro) * 14)) { m.ang = base + giro; break; }
    movio = pasoMascota(m, m.ang, MASC.velHuida, dt); m.tAng = 0.4;
  } else {      // a lo suyo por el mapa: un rumbo cada rato y otro si se topa con algo. Al soltarse, sale disparada lejos de su dueño
    if (m.suelta < dt * 1.5) { m.ang = Math.atan2(m.y - e.y, m.x - e.x) + rand(-0.9, 0.9); if (lejos(m.x, m.y, e.x, e.y) < 4) m.ang = rand(0, TAU); m.tAng = rand(1.5, 3); }
    m.tAng -= dt; if (m.tAng <= 0) { m.ang += rand(-1.6, 1.6); m.tAng = rand(1.2, 3.2); }
    movio = pasoMascota(m, m.ang, m.suelta < MASC.salida ? MASC.velSalida : MASC.velPaseo, dt);
    if (!movio) { m.ang = rand(0, TAU); m.tAng = rand(0.8, 2); }
  }
  return movio;
}
function avanzaMascota(m, dt) {
  const e = m.dueno; m.t += dt; m.susto = Math.max(0, m.susto - dt);
  const libre = J.fase === 'cuenta' || J.fase === 'caza' || J.fase === 'fin';
  let movio;
  if (!libre) { m.suelta = 0; movio = mascotaSigue(m, e, dt); }
  else { m.suelta += dt; movio = mascotaLibre(m, e, dt); }
  m.mov = movio; m.ordenY = m.y;
  // quieto un rato: hace algo por su cuenta (un saltito de alegría, mirar a los lados o menearse); corriendo, levanta polvo
  const acciones = MASCOTAS_VIVAS_ACC[m.mascota] || ACCIONES_MASC;
  if (m.acc) { m.tAcc += dt; if (m.tAcc >= acciones[m.acc]) { m.acc = ''; m.espera = rand(2.5, 5.5); } }
  else if (!movio && !m.susto) { m.espera -= dt; if (m.espera <= 0) { m.acc = eligeAccionMasc(m, acciones); m.tAcc = 0; } }
  if (movio) { m.acc = ''; m.tPolvo -= dt; if (m.tPolvo <= 0) { m.tPolvo = m.susto ? 0.07 : 0.13; m.polvo.push({ x: m.x - m.dir * 6, y: m.y, t: 0 }); } }
  for (let i = m.polvo.length - 1; i >= 0; i--) if ((m.polvo[i].t += dt) > 0.45) m.polvo.splice(i, 1);
}
// qué hace estando quieta: si su dueño está quieto (congelado o pintándose), se sienta a su lado si sabe; si no, una al azar
function eligeAccionMasc(m, acciones) {
  const d = m.dueno, tranquilo = d.congelado || (d === J.yo && typeof TALLER !== 'undefined' && TALLER.abierto);
  if (tranquilo && acciones.sienta && Math.random() < 0.6) return 'sienta';
  const k = Object.keys(acciones); return k[Math.floor(Math.random() * k.length)];
}

const ACCIONES_MASC = { salta: 0.55, mira: 1.4, menea: 0.9 };      // lo que hacen quietas las clásicas (las vivas: MASCOTAS_VIVAS_ACC)
// dibujada en el mundo con los pies en x,y (dibujo.js la mezcla con los personajes por su y): las vivas (mascotas-vivas*.js) o las clásicas
function pintaMascota(c, m) { if (MASCOTAS_VIVAS[m.mascota]) pintaMascotaViva(c, m); else if (ARD.MASCOTAS[m.mascota]) pintaMascotaClasica(c, m); }
// las clásicas (mascotas-clasicas.js), como se movían antes: se inclinan al correr, tiemblan y sudan con el susto, levantan polvo y, quietas,
// saltan, miran a los lados o se menean (ACCIONES_MASC); van a MASC.esc, su tamaño de siempre
function pintaMascotaClasica(c, m) {
  const f = ARD.MASCOTAS[m.mascota], k = m.tAcc / (ACCIONES_MASC[m.acc] || 1);
  let alto = 0, giro = m.mov ? 0.12 : 0, dir = m.dir, sx = 1, sy = 1;
  if (m.acc === 'salta') { alto = Math.sin(Math.PI * k) * 9; const e = 1 + Math.sin(Math.PI * k) * 0.12; sy = k < 0.12 || k > 0.88 ? 0.86 : e; sx = 1 / Math.sqrt(sy); }
  else if (m.acc === 'mira') dir = k > 0.3 && k < 0.7 ? -m.dir : m.dir;
  else if (m.acc === 'menea') giro = Math.sin(k * Math.PI * 6) * 0.16 * (1 - k);
  c.save(); c.translate(m.x + (m.susto > 0 ? (Math.random() - 0.5) * 1.2 : 0), m.y);
  for (const p of m.polvo) { const q = p.t / 0.45; c.globalAlpha = 0.45 * (1 - q); ARD.shape(c, ARD.el(p.x - m.x - m.dir * q * 4, -2 - q * 5, 2.4 + q * 3.4, 1.8 + q * 2.4), '#e8e1d4', 0); }
  c.globalAlpha = 1;
  ARD.shape(c, ARD.el(0, 1, 11.5 * (1 - alto / 30), 3.4 * (1 - alto / 30)), 'rgba(20,10,40,.3)', 0);
  c.translate(0, -alto); c.rotate(giro * dir); c.scale(dir * MASC.esc * sx, MASC.esc * sy);
  f(c, { t: m.t, mov: m.mov ? 1 : 0, susto: m.susto > 0, sem: m.sem });
  c.restore();
  if (m.susto > 0) for (let i = 0; i < 2; i++) {      // gotas de sudor saltando de la cabeza
    const q = ((m.t * 2.4 + i * 0.5) % 1); c.save(); c.globalAlpha = 1 - q; ARD.shape(c, ARD.el(m.x - m.dir * (8 + q * 8) + i * 14 * m.dir, m.y - 30 - q * 6 + q * q * 14, 1.6, 2.4), '#8fd3ff', 0.9); c.restore();
  }
}

// las mascotas vivas (mascotas-vivas.js) llevan su propio cuerpo con inercia: aquí solo la sombra, el polvo, el sudor del susto y hacia dónde
// mira (a su dueño, y contenta si está cerca)
function pintaMascotaViva(c, m) {
  const d = m.dueno, cerca = lejos(m.x, m.y, d.x, d.y) < 48, mira = limita((d.y - m.y) / 40, -1, 1) * 0.6 + (Math.sign(d.x - m.x) === m.dir ? 0.4 : -0.2);
  const tiembla = m.susto > 0 ? (Math.random() - 0.5) * 1.2 : 0;
  c.save(); c.translate(m.x + tiembla, m.y);
  for (const p of m.polvo) { const q = p.t / 0.45; c.globalAlpha = 0.45 * (1 - q); ARD.shape(c, ARD.el(p.x - m.x - m.dir * q * 4, -2 - q * 5, 2.4 + q * 3.4, 1.8 + q * 2.4), '#e8e1d4', 0); }
  c.globalAlpha = 1;
  ARD.shape(c, ARD.el(0, 1, 15, 4.4), 'rgba(20,10,40,.3)', 0);      // el tamaño en la partida (MASC.escViva)
  c.scale(m.dir * MASC.escViva, MASC.escViva);
  const k = m.acc ? m.tAcc / ((MASCOTAS_VIVAS_ACC[m.mascota] || {})[m.acc] || 1) : 0;
  try { MASCOTAS_VIVAS[m.mascota](c, { t: m.t, mov: m.mov ? 1 : 0, susto: m.susto > 0, acc: m.acc, k, m, mira, contento: cerca && !m.susto }); } catch (err) { console.warn('[mascota]', err); }
  c.restore();
  if (m.susto > 0) for (let i = 0; i < 2; i++) { const q = ((m.t * 2.4 + i * 0.5) % 1); c.save(); c.globalAlpha = 1 - q; ARD.shape(c, ARD.el(m.x - m.dir * (8 + q * 8) + i * 14 * m.dir, m.y - 30 - q * 6 + q * q * 14, 1.6, 2.4), '#8fd3ff', 0.9); c.restore(); }
}
