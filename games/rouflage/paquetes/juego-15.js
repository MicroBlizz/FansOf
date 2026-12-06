// Fans Of · paquete games/rouflage/paquetes/juego-15.js (construir, ADR 276): 3 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-15.js.lineas.json
// Fans of Rouflage · EL CHAT (2 de 5): FRASES RÁPIDAS EN PARTIDA, sin teclado. Un botón pequeño abajo a la izquierda (azul de becario, naranja de colado,
// morado de fantasma; gris y tachado si el chat está apagado) abre un panel con las 8 frases de tu canal (chat-frases.js). Al mandar una sale una fila arriba a
// la izquierda («Nombre: frase», con el color del bando, se va a los 5 s, 3 como mucho) y un bocadillo sobre quien la manda; «¡Aquí hay uno!» y «Mirad aquí»
// dejan además una marca en su sitio unos segundos. Con el panel cerrado, un número rojo cuenta los mensajes nuevos. Entre frase y frase, 2 s.
// En el ordenador: T abre y cierra el panel y 1-8 mandan una frase (con el panel abierto; cerrado, 1 y 2 siguen siendo silbar y la habilidad).
// En el PvP la frase viaja por el canal de la partida como un aviso `ch` con su número (rfpManda, pvp-sync.js; también en ?pvp=local) y quien la recibe
// mira el bando del que la manda: nunca ve el canal del otro bando, y lo de los fantasmas solo lo ven otros fantasmas. Los bots hablan en chat-bots.js
// (contra bots, y en el PvP los de la máquina, desde el anfitrión).
'use strict';

const CHAT = { pausa: 2, dura: 5, max: 3, durMarca: 6, durDicho: 3.2,
  abierto: false, nuevos: 0, espera: 0, yo: null, canal: '', btn: null, panel: null, feed: null, dichos: [], marcas: [], tFeed: 0 };

// mi canal y el de cualquiera: becarios, colados vivos o fantasmas (colados despedidos)
const chatCanalDe = e => !e ? '' : e.clase === 'cazador' ? 'b' : e.fuera ? 'f' : 'c';
// ¿lo que se dice en ese canal me llega? Los fantasmas también leen a sus colados vivos
const chatMeLlega = canal => { const m = chatCanalDe(J.yo); return !!m && (canal === m || (m === 'f' && canal === 'c')); };
const chatPuede = () => !!J.yo && !(typeof RETO !== 'undefined' && RETO.activo) && ['prep', 'cuenta', 'caza'].includes(J.fase) && !TALLER.abierto && !E('hud').hidden && !(J.yo.fuera && !espectando());

// ---------- el botón, el panel y la columna de mensajes (se crean la primera vez que hacen falta) ----------
function chatPrepara() {
  if (CHAT.btn) return;
  const hud = E('hud');
  const b = CHAT.btn = document.createElement('button');
  b.type = 'button'; b.id = 'b-chat'; b.className = 'chat-boton'; b.hidden = true;
  b.innerHTML = `<span class="chat-ico"></span><i class="chat-n" hidden></i><kbd>T</kbd>`;
  botonAccion(b, () => { play('select'); chatAbre(!CHAT.abierto); });      // al tocar, no al soltar: se puede abrir mientras corres con el otro dedo
  const p = CHAT.panel = document.createElement('div');
  p.id = 'chat-panel'; p.className = 'chat-panel'; p.hidden = true; p.setAttribute('role', 'dialog');
  p.addEventListener('click', ev => {
    const f = ev.target.closest('.chat-fr'); if (f && !f.disabled) { chatManda(+f.dataset.i); return; }
    const g = ev.target.closest('.chat-pg'); if (g && !g.disabled) chatPegManda(+g.dataset.n);      // una pegatina (chat-pegatinas.js)
  });
  const f = CHAT.feed = document.createElement('div');
  f.id = 'chat-filas'; f.className = 'chat-filas'; f.setAttribute('aria-live', 'polite');
  hud.append(f, p, b);
}
// el panel con las frases de mi canal (se rehace al cambiar de canal o de idioma)
function chatPintaPanel() {
  const canal = chatCanalDe(J.yo), on = chatOn(), d = CHAT_CANAL[canal]; if (!d) return;
  const clase = { b: 'bec', c: 'col', f: 'fan' }[canal];
  CHAT.panel.className = 'chat-panel ' + clase + (on ? '' : ' apagado');
  CHAT.panel.setAttribute('aria-label', tr(d.titulo));
  CHAT.panel.innerHTML = `<h4>${chatIcono({ b: '#8fbfff', c: '#ffb070', f: '#cbb6ff' }[canal], false, 22)}<span>${tr(d.titulo)}</span><em>${tr(d.solo)}</em></h4>
    <div class="chat-frases">${CHAT_FRASES[canal].map((x, i) => `<button type="button" class="chat-fr${CHAT_MARCA[canal] && CHAT_MARCA[canal][i] ? ' marca m' + i : ''}" data-i="${i}"${on ? '' : ' disabled'}>`
      + (CHAT_MARCA[canal] && CHAT_MARCA[canal][i] ? '<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="#0b0f1c" stroke-width="3"/><circle cx="8" cy="8" r="2" fill="#0b0f1c"/></svg>' : '')
      + `<span>${esc(tr(x))}</span><kbd>${i + 1}</kbd></button>`).join('')}</div>
    ${chatPegHtml(on)}
    <div class="chat-pie"><span>${on ? tr(d.pie) : tr('Chat apagado: no llega nada')}</span>${chatTogHtml()}</div>`;
  CHAT.panelDe = chatPanelClave();
}
// cuándo hay que rehacer el panel: otro canal, chat encendido o apagado, o se abren o cierran las pegatinas
const chatPanelClave = () => chatCanalDe(J.yo) + (chatOn() ? 1 : 0) + (chatPegPuede() ? 'p' : '');
function chatPintaBoton() {
  const canal = chatCanalDe(J.yo), on = chatOn(), b = CHAT.btn;
  const k = 'chat-boton ' + ({ b: 'bec', c: 'col', f: 'fan' }[canal] || '') + (on ? '' : ' off') + (CHAT.abierto ? ' abierto' : '');
  if (b.className !== k) b.className = k;
  const ico = (on ? 'si' : 'no') + canal;
  if (b.dataset.ico !== ico) { b.dataset.ico = ico; b.querySelector('.chat-ico').innerHTML = on ? chatIcono('#fff6ea') : chatIcono('#b9c6dc', false); }
  b.setAttribute('aria-label', on ? tr('Chat rápido') : tr('Chat apagado'));
  const n = b.querySelector('.chat-n'), ver = on && CHAT.nuevos > 0 && !CHAT.abierto;
  if (n.hidden === ver) n.hidden = !ver;
  if (ver && n.textContent !== String(Math.min(9, CHAT.nuevos))) n.textContent = CHAT.nuevos > 9 ? '9+' : String(CHAT.nuevos);
}
function chatAbre(si) {
  if (!CHAT.panel) return;
  CHAT.abierto = !!si && chatPuede();
  if (CHAT.abierto) { CHAT.nuevos = 0; chatPintaPanel(); chatConsejoCierra(); }
  CHAT.panel.hidden = !CHAT.abierto;
  chatPintaBoton();
}
// al encender o apagar desde el interruptor (chat-frases.js)
function chatPartidaCambia() {
  if (!CHAT.panel) return;
  if (!chatOn()) { CHAT.nuevos = 0; CHAT.feed.textContent = ''; CHAT.dichos.length = 0; CHAT.marcas.length = 0; }
  if (CHAT.abierto) chatPintaPanel();
  chatPintaBoton();
}

// ---------- mandar y recibir ----------
// dónde está quien habla: su personaje o, si mira de fantasma, su fantasma
const chatSitio = () => (espectando() && J.fantasma ? J.fantasma : J.yo);
function chatManda(i) {
  const canal = chatCanalDe(J.yo);
  if (!chatOn() || !chatPuede() || !CHAT_FRASES[canal] || !(i >= 0 && i < 8)) return;
  if (RELOJ < CHAT.espera) { play('deny'); pista(tr('Espera un momento para volver a hablar'), 1.4); return; }
  CHAT.espera = RELOJ + CHAT.pausa;
  const s = chatSitio();
  chatMuestra(J.yo, canal, i, s.x, s.y, true);
  if (J.pvp) rfpManda({ t: 'ch', f: i, x: Math.round(s.x), y: Math.round(s.y) });
  chatAbre(false); play('pop');
  if (typeof chatBotsOyen === 'function') chatBotsOyen(canal, i);
}
// llega un `ch` por la red: el canal lo dice el bando de quien lo manda (no lo que diga el mensaje)
function chatRecibido(sl, m) {
  if (m.b != null) {      // un bot: solo si lo dice el anfitrión y la plaza es de la máquina (chat-bots.js)
    const bs = RFP.slots[m.b | 0]; if (m.de !== RFP.host || !bs || bs.humano) return;
    sl = bs;
  }
  const e = sl && sl.ente, i = m.f | 0;
  if (e && i >= 100 && m.b == null) { chatPegRecibido(sl, e, i, m); return; }      // una pegatina (chat-pegatinas.js)
  if (!e || !(i >= 0 && i < 8)) return;
  const canal = chatCanalDe(e);
  if (!chatOn() || !chatMeLlega(canal)) return;
  chatMuestra(e, canal, i, +m.x || e.x, +m.y || e.y, false, sl.s);
}
// lo que se ve: la fila, el bocadillo y, si toca, la marca. Lo usan también los bots (chat-bots.js)
function chatMuestra(e, canal, i, x, y, mio, slot) {
  if (!chatOn() || !CHAT.feed) return;
  const txt = chatFrase(canal, i); if (!txt) return;
  const p = document.createElement('p');
  p.className = 'chat-fila ' + canal + (mio ? ' yo' : '');
  p.innerHTML = `<b>${esc(mio ? tr('Tú') : e.nombre)}:</b> ${esc(txt)}`;
  CHAT.feed.appendChild(p);
  for (const v of CHAT.feed.children) if (v !== p) v.classList.add('viejo');
  while (CHAT.feed.children.length > CHAT.max) CHAT.feed.firstChild.remove();
  setTimeout(() => p.classList.add('adios'), (CHAT.dura - 0.5) * 1000); setTimeout(() => p.remove(), CHAT.dura * 1000);
  chatColocaFeed();
  for (let k = CHAT.dichos.length - 1; k >= 0; k--) if (CHAT.dichos[k].e === e) CHAT.dichos.splice(k, 1);
  CHAT.dichos.push({ e, slot, canal, txt: txt.toUpperCase(), t: RELOJ, x, y });
  const col = CHAT_MARCA[canal] && CHAT_MARCA[canal][i];
  if (col && J.fase === 'caza') { CHAT.marcas.push({ x, y, col, t: RELOJ, de: mio ? tr('Tú') : e.nombre }); while (CHAT.marcas.length > 4) CHAT.marcas.shift(); }
  if (!mio) { if (!CHAT.abierto) CHAT.nuevos++; play('pop', 0.5); chatPintaBoton(); }
}
// la columna de mensajes va justo debajo de los avisos (o del marcador, si no hay avisos)
function chatColocaFeed() {
  const f = CHAT.feed; if (!f || !f.children.length) return;
  const av = E('avisos'), r = av.children.length ? av.getBoundingClientRect() : null;
  const top = r && r.height ? r.bottom + 6 : finMarcador() + 8;
  f.style.top = Math.round(top) + 'px';
}

// ---------- cada fotograma (comun/partida/bucle.js) ----------
function chatAvanza(dt) {
  if (!J.yo) { if (CHAT.btn && !CHAT.btn.hidden) { CHAT.btn.hidden = true; chatAbre(false); } CHAT.yo = null; return; }
  chatPrepara();
  if (CHAT.yo !== J.yo) chatPartidaNueva();
  const ver = chatPuede();
  if (CHAT.btn.hidden === ver) { CHAT.btn.hidden = !ver; if (!ver) chatAbre(false); }
  chatRepintaSiCambia();
  if (ver) chatBotonVivo();
  if ((CHAT.tFeed -= dt) <= 0) { CHAT.tFeed = 0.2; chatColocaFeed(); }
  chatCaduca();
  if ((!J.pvp || RFP.soyHost) && typeof chatBotsAvanza === 'function') chatBotsAvanza(dt);      // contra bots, o el anfitrión por los bots del PvP
}
// si cambia el canal se repinta el botón (y el panel abierto); si cambia lo que muestra el panel abierto, el panel
function chatRepintaSiCambia() {
  const canal = chatCanalDe(J.yo);
  if (canal !== CHAT.canal) { CHAT.canal = canal; chatPintaBoton(); if (CHAT.abierto) chatPintaPanel(); }
  if (CHAT.abierto && CHAT.panelDe !== chatPanelClave()) chatPintaPanel();
}
// partida nueva: se olvida lo de la anterior
function chatPartidaNueva() {
  CHAT.yo = J.yo; CHAT.nuevos = 0; CHAT.espera = 0; CHAT.dichos.length = 0; CHAT.marcas.length = 0; CHAT.feed.textContent = ''; CHAT.canal = '';
  if (typeof chatBotsEmpieza === 'function') chatBotsEmpieza();
}
// el botón a la vista: cargando mientras dura la espera, y el consejo la primera vez
function chatBotonVivo() {
  CHAT.btn.classList.toggle('cargando', RELOJ < CHAT.espera);
  if (!CHAT.consejoVisto && !(typeof bocadilloActivo === 'function' && bocadilloActivo()) && !J.pausa) {
    CHAT.consejoVisto = true;
    chatConsejo(CHAT.btn, matchMedia('(hover: hover) and (pointer: fine)').matches ? tr('Avisa a tu bando con una frase rápida (tecla T). Solo lo ven los tuyos.') : tr('Avisa a tu bando con una frase rápida. Solo lo ven los tuyos.'), 'chat-consejo');
  }
  chatConsejoColoca();
}
// los dichos y las marcas que ya han durado lo suyo se van; fuera de la caza no quedan marcas
function chatCaduca() {
  while (CHAT.dichos.length && RELOJ - CHAT.dichos[0].t > CHAT.durDicho) CHAT.dichos.shift();
  while (CHAT.marcas.length && RELOJ - CHAT.marcas[0].t > CHAT.durMarca) CHAT.marcas.shift();
  if (J.fase !== 'caza' && CHAT.marcas.length) CHAT.marcas.length = 0;
}

// ---------- en el mapa (dibujo.js, encima de la oscuridad): las marcas y los bocadillos, siempre del mismo tamaño en pantalla ----------
function pintaChat(c, t) {
  if (!J.yo || (!CHAT.dichos.length && !CHAT.marcas.length)) return;
  const s = 1 / CAM.z, mw = VW / CAM.z / 2 - 30 / CAM.z, mh = VH / CAM.z / 2 - 70 / CAM.z;
  for (const m of CHAT.marcas) {
    const vida = (RELOJ - m.t) / CHAT.durMarca, al = Math.min(1, (1 - vida) * 4), dx = m.x - CAM.x, dy = m.y - CAM.y;
    c.save(); c.globalAlpha = al;
    if (Math.abs(dx) > mw || Math.abs(dy) > mh) {      // fuera de la pantalla: una flecha en el borde
      const k = Math.min(mw / Math.abs(dx || 1e-6), mh / Math.abs(dy || 1e-6));
      c.translate(CAM.x + dx * k, CAM.y + dy * k); c.rotate(Math.atan2(dy, dx)); c.scale(s, s);
      c.beginPath(); c.moveTo(16, 0); c.lineTo(-8, -12); c.lineTo(-8, 12); c.closePath();
      c.fillStyle = m.col; c.strokeStyle = OL; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.fill();
    } else {
      const pulso = (t * 1.4) % 1;
      c.translate(m.x, m.y - 10); c.scale(s, s);
      c.beginPath(); c.arc(0, 0, 22 + pulso * 26, 0, TAU); c.globalAlpha = al * (1 - pulso); c.lineWidth = 3; c.strokeStyle = m.col; c.stroke(); c.globalAlpha = al;
      c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); c.lineWidth = 5; c.strokeStyle = m.col; c.stroke();
      c.save(); c.rotate(t * 1.5); c.setLineDash([5, 4]); c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.lineWidth = 3; c.stroke(); c.restore();
      c.beginPath(); c.arc(0, 0, 3.5, 0, TAU); c.fillStyle = m.col; c.fill();
    }
    c.restore();
  }
  for (const d of CHAT.dichos) {
    const p = chatSitioDe(d); if (!p) continue;
    if (d.peg) { pintaPegDicho(c, d, p, s); continue; }      // una pegatina en vez de bocadillo (chat-pegatinas.js)
    const edad = RELOJ - d.t, al = Math.min(1, (CHAT.durDicho - edad) * 3), pop = 1 + Math.max(0, 1 - edad * 7) * 0.22;
    const alto = d.e && d.e.gesto && d.e.gesto.hasta > RELOJ ? 180 : p.fan ? 58 : 122;      // por encima del rótulo «TÚ» (y del gesto, si hace uno)
    const sx = (p.x - CAM.x) * CAM.z, sy = (p.y - CAM.y) * CAM.z - alto * CAM.z;      // en píxeles de pantalla, desde el centro
    if (Math.abs(sx) > VW / 2 + 20 || sy < -VH / 2 - 10 || sy > VH / 2 + 40) continue;      // quien habla está fuera de la pantalla: basta con la fila
    c.font = '400 14px ' + LETRA_GORDA;
    const w = Math.min(230, c.measureText(d.txt).width) + 20, mueve = limita(sx, -VW / 2 + w / 2 + 8, VW / 2 - w / 2 - 8) - sx;      // que no se salga por los lados
    c.save(); c.globalAlpha = al; c.translate(p.x, p.y); c.scale(s, s); c.translate(0, -alto * CAM.z); c.scale(pop, pop);
    chatBocadillo(c, d.txt, { b: '#cfe6ff', c: '#ffe0b8', f: '#e4daff' }[d.canal] || '#fff6ea', mueve / pop);
    c.restore();
  }
}
// dónde va el bocadillo: encima del personaje, o del fantasma (el mío o el de otro jugador en el PvP)
function chatSitioDe(d) {
  const e = d.e;
  if (e === J.yo && espectando() && J.fantasma) return { x: J.fantasma.x, y: J.fantasma.y, fan: true };
  if (e && e.fuera) { const g = d.slot != null && typeof FANTASMAS_RED !== 'undefined' && FANTASMAS_RED[d.slot]; return g ? { x: g.x, y: g.y, fan: true } : null; }
  if (e && !e.fuera) return { x: e.x, y: e.y };
  return null;
}
// el bocadillo de texto: letras de la serie, contorno grueso y el pico hacia abajo
// (mueve: cuánto se corre la caja hacia un lado para no salirse de la pantalla; el pico sigue señalando a quien habla)
function chatBocadillo(c, txt, fondo, mueve = 0) {
  c.font = '400 14px ' + LETRA_GORDA;
  const w = Math.min(230, c.measureText(txt).width) + 20, h = 26, pico = limita(-mueve, -w / 2 + 16, w / 2 - 16);
  c.translate(mueve, 0);
  c.beginPath(); rrPathRF(c, -w / 2, -h - 9, w, h, 11); c.moveTo(pico - 7, -9.5); c.lineTo(pico, 0); c.lineTo(pico + 7, -9.5);
  c.fillStyle = OL; c.save(); c.translate(0, 3); c.fill(); c.restore();
  c.fillStyle = fondo; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = OL; c.stroke();
  c.fillStyle = OL; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, -h / 2 - 7.5, 230); c.textAlign = 'start'; c.textBaseline = 'alphabetic';
}

// ---------- teclado (antes que controles.js) y tocar fuera del panel para cerrarlo (sin disparar ni andar) ----------
window.addEventListener('keydown', ev => {
  if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.target && ev.target.closest && ev.target.closest('input, textarea, select'))) return;
  if (!CHAT.btn || !chatPuede()) return;
  let usado = false;
  if (ev.code === 'KeyT') { chatAbre(!CHAT.abierto); play('select'); usado = true; }
  else if (CHAT.abierto && /^(Digit|Numpad)[1-8]$/.test(ev.code)) { chatManda(+ev.code.slice(-1) - 1); usado = true; }
  else if (CHAT.abierto && ev.code === 'Escape') { chatAbre(false); usado = true; }
  if (usado) { ev.preventDefault(); ev.stopImmediatePropagation(); }
}, true);
window.addEventListener('pointerdown', ev => {
  if (!CHAT.abierto || !CHAT.panel || ev.target.closest('#chat-panel, #b-chat')) return;
  chatAbre(false);
  if (ev.target === cv) { ev.preventDefault(); ev.stopImmediatePropagation(); }      // ese toque solo cierra el panel
}, true);

;
// Fans of Rouflage · PEGATINAS EN LA PARTIDA: de fantasma (despedido) y de becario mientras los colados se esconden, el panel del chat rápido (chat-partida.js)
// enseña además tus pegatinas (las de tus paquetes: pegatinas-datos.js). Se mandan como una frase (aviso `ch` con su número, 100 o más) y salen encima de
// quien la manda, en vez del bocadillo de texto, y en la fila de arriba. Mismas reglas de canal que las frases: los fantasmas solo las ven otros fantasmas,
// los becarios solo otros becarios. Nunca dan información: las frases de bando (que dejan marca) siguen siendo gratis para todos.
'use strict';

// ¿puedo mandar pegatinas ahora? De fantasma, o de becario antes de la caza (la sala de espera de los becarios)
const chatPegPuede = () => !!J.yo && typeof pegMias === 'function' && (espectando() || (J.yo.clase === 'cazador' && !J.yo.fuera && (J.fase === 'prep' || J.fase === 'cuenta')));
// quien manda una: lo mismo, mirado desde fuera (para no dibujar una que no tocaba)
const chatPegPuedeEl = e => !!e && (e.fuera || (e.clase === 'cazador' && (J.fase === 'prep' || J.fase === 'cuenta')));

function chatPegHtml(on) {
  if (!chatPegPuede()) return '';
  const ns = []; for (const pq of pegMias()) for (const p of pq.peg) ns.push(p);
  return `<div class="chat-pegs" role="group" aria-label="${esc(tr('PEGATINAS'))}">${ns.map(p => `<button type="button" class="chat-pg" data-n="${p.n}" aria-label="${esc(tr(p.tag))}"${on ? '' : ' disabled'}><img src="${pegImagen(p.n, 120)}" alt=""></button>`).join('')}</div>`;
}
function chatPegManda(n) {
  if (!chatOn() || !chatPuede() || !chatPegPuede() || !pegTengo(n)) return;
  if (RELOJ < CHAT.espera) { play('deny'); pista(tr('Espera un momento para volver a hablar'), 1.4); return; }
  CHAT.espera = RELOJ + CHAT.pausa;
  const s = chatSitio(), canal = chatCanalDe(J.yo);
  chatPegMuestra(J.yo, canal, n, s.x, s.y, true);
  if (J.pvp) rfpManda({ t: 'ch', f: n, x: Math.round(s.x), y: Math.round(s.y) });
  chatAbre(false); play('pop');
  misionEvento('pegatina');      // misiones semanales y logros (misiones.js)
}
function chatPegRecibido(sl, e, n, m) {
  if (!PEG_CHAT[n] || !chatPegPuedeEl(e)) return;
  const canal = chatCanalDe(e);
  if (!chatOn() || !chatMeLlega(canal)) return;
  chatPegMuestra(e, canal, n, +m.x || e.x, +m.y || e.y, false, sl.s);
}
// la fila de arriba (con la pegatina pequeña) y la pegatina encima de quien la manda
function chatPegMuestra(e, canal, n, x, y, mio, slot) {
  if (!chatOn() || !CHAT.feed || !PEG_CHAT[n]) return;
  const p = document.createElement('p');
  p.className = 'chat-fila peg ' + canal + (mio ? ' yo' : '');
  p.innerHTML = `<b>${esc(mio ? tr('Tú') : e.nombre)}:</b> <img src="${pegImagen(n, 96)}" alt="${esc(tr(PEG_CHAT[n].tag))}">`;
  CHAT.feed.appendChild(p);
  for (const v of CHAT.feed.children) if (v !== p) v.classList.add('viejo');
  while (CHAT.feed.children.length > CHAT.max) CHAT.feed.firstChild.remove();
  setTimeout(() => p.classList.add('adios'), (CHAT.dura - 0.5) * 1000); setTimeout(() => p.remove(), CHAT.dura * 1000);
  chatColocaFeed();
  for (let k = CHAT.dichos.length - 1; k >= 0; k--) if (CHAT.dichos[k].e === e) CHAT.dichos.splice(k, 1);
  CHAT.dichos.push({ e, slot, canal, peg: n, t: RELOJ, x, y });
  if (!mio) { if (!CHAT.abierto) CHAT.nuevos++; play('pop', 0.5); chatPintaBoton(); }
}
// pintaChat (chat-partida.js): la pegatina encima de quien la manda, del mismo tamaño en pantalla, con un saltito al salir
function pintaPegDicho(c, d, p, s) {
  const cv = pegLienzo(d.peg, 160); if (!cv) return;
  const edad = RELOJ - d.t, al = Math.min(1, (CHAT.durDicho - edad) * 3), pop = 1 + Math.max(0, 1 - edad * 7) * 0.25, L = 84;
  const alto = p.fan ? 60 : 124, sx = (p.x - CAM.x) * CAM.z, sy = (p.y - CAM.y) * CAM.z - alto * CAM.z;
  if (Math.abs(sx) > VW / 2 + 40 || sy < -VH / 2 - 40 || sy > VH / 2 + 60) return;
  const mueve = limita(sx, -VW / 2 + L / 2 + 6, VW / 2 - L / 2 - 6) - sx;
  c.save(); c.globalAlpha = al; c.translate(p.x, p.y); c.scale(s, s); c.translate(mueve, -alto * CAM.z); c.scale(pop, pop);
  c.drawImage(cv, -L / 2, -L + 6, L, L);
  c.restore();
}

;
// Fans of Rouflage · EL CHAT DEL FINAL DE LA RONDA: en la pantalla del final (#p-fin), un panel «CHAT» con los mensajes de todos (al acabar ya no hay
// secretos: los dos bandos se leen) y abajo las pestañas PEGATINAS (las de tus paquetes: pegatinas-datos.js) y FRASES (las de la sala: CHAT_FRASES.s).
// En el PvP viaja por el canal de la partida, que sigue abierto hasta que alguien se va (aviso `cf` con el número: pvp-sync.js); contra bots, los bots
// contestan alguna frase o pegatina del Básico. Con el chat apagado (interruptor «Chat», chat-frases.js) no sale. Lo llama muestraFin (interfaz-fin.js).
'use strict';
const CHATF = { caja: null, msgs: [], tab: '', paq: '', espera: 0, id: 0 };
const CHATF_BOT = [5, 6, 0, 4, 105, 102, 100];      // lo que dicen los bots al final: frases (0-15) o pegatinas del Básico (100+)

function chatFinPrepara() {
  if (CHATF.caja) return CHATF.caja;
  const d = CHATF.caja = document.createElement('div');
  d.className = 'fin-chat'; d.hidden = true;
  d.innerHTML = `<h3 class="ol"></h3><div class="fc-lista" role="log" aria-live="polite"></div><div class="cs-pest" role="tablist"></div><div class="cs-paqs"></div><div class="cs-rapidas"></div>`;
  const filas = E('fin-filas'); filas.parentNode.insertBefore(d, filas);
  d.querySelector('.cs-rapidas').onclick = ev => { const b = ev.target.closest('button[data-f]'); if (b) chatFinManda(+b.dataset.f); };
  d.querySelector('.cs-pest').onclick = ev => { const b = ev.target.closest('button[data-tab]'); if (!b || b.dataset.tab === CHATF.tab) return; play('select'); CHATF.tab = b.dataset.tab; opGuarda('chat-sala-tab', CHATF.tab); chatFinBotones(); };
  d.querySelector('.cs-paqs').onclick = ev => { const b = ev.target.closest('button[data-paq]'); if (!b || b.dataset.paq === CHATF.paq) return; play('select'); CHATF.paq = b.dataset.paq; chatFinBotones(); };
  return d;
}
// al salir la pantalla del final: chat nuevo para esta ronda
function chatFinEmpieza() {
  const d = chatFinPrepara();
  CHATF.msgs = []; CHATF.espera = 0;
  d.hidden = !chatOn() || !J.yo;
  if (d.hidden) return;
  d.querySelector('h3').textContent = tr('CHAT');
  chatFinBotones(); chatFinPinta();
  if (!J.pvp) chatFinBots();
}
// los botones de abajo: como en el chat de la sala (chat-sala.js), con las mismas clases
function chatFinBotones() {
  const d = CHATF.caja; if (!d) return;
  if (!CHATF.tab) CHATF.tab = opLee('chat-sala-tab', 'peg') === 'fra' ? 'fra' : 'peg';
  const mias = typeof pegMias === 'function' ? pegMias() : [], peg = CHATF.tab === 'peg' && mias.length > 0;
  d.querySelector('.cs-pest').innerHTML = [['peg', 'PEGATINAS'], ['fra', 'FRASES']].map(([k, t]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${(k === 'peg') === peg}" class="${(k === 'peg') === peg ? 'on' : ''}">${tr(t)}</button>`).join('');
  const paqs = d.querySelector('.cs-paqs'), r = d.querySelector('.cs-rapidas');
  r.classList.toggle('peg', peg);
  if (!peg) { paqs.hidden = true; r.innerHTML = CHAT_FRASES.s.map((x, i) => `<button type="button" data-f="${i}">${esc(tr(x))}</button>`).join(''); return; }
  if (!mias.some(p => p.id === CHATF.paq)) CHATF.paq = mias[0].id;
  paqs.hidden = mias.length < 2;
  paqs.innerHTML = mias.map(p => `<button type="button" data-paq="${p.id}" class="${p.id === CHATF.paq ? 'on' : ''}" aria-label="${esc(tr(p.n))}"><img src="${pegImagen(p.peg[0].n, 96)}" alt=""></button>`).join('');
  r.innerHTML = mias.find(p => p.id === CHATF.paq).peg.map(p => `<button type="button" data-f="${p.n}" aria-label="${esc(tr(p.tag))}"><img src="${pegImagen(p.n, 160)}" alt=""></button>`).join('');
}
const chatFinValido = f => (f >= 0 && f < CHAT_FRASES.s.length) || (f >= 100 && typeof PEG_CHAT !== 'undefined' && !!PEG_CHAT[f]);
function chatFinManda(f) {
  if (!chatOn() || !chatFinValido(f) || (f >= 100 && !pegTengo(f))) return;
  const ahora = performance.now();
  if (ahora < CHATF.espera) { play('deny'); return; }
  CHATF.espera = ahora + 1500;
  chatFinPon(tr('Tú'), f, true);
  if (J.pvp) rfpManda({ t: 'cf', f });
  play('pop'); if (f >= 100) misionEvento('pegatina');      // misiones semanales y logros (misiones.js)
}
// llega un `cf` por la red (pvp-sync.js): lo dice un jugador humano de la partida
function chatFinRecibido(sl, m) {
  const f = m.f | 0; if (!chatOn() || !chatFinValido(f) || !CHATF.caja || CHATF.caja.hidden || E('p-fin').hidden) return;
  chatFinPon((sl.ente && sl.ente.nombre) || sl.nombre || '?', f, false);
  play('pop', 0.5);
}
function chatFinPon(nombre, f, yo) {
  CHATF.msgs.push({ id: ++CHATF.id, nombre, f, yo });
  if (CHATF.msgs.length > 30) CHATF.msgs.shift();
  chatFinPinta();
}
function chatFinPinta() {
  const l = CHATF.caja && CHATF.caja.querySelector('.fc-lista'); if (!l) return;
  l.innerHTML = !CHATF.msgs.length ? `<p class="fc-vacio">${tr('Despedíos con una pegatina o una frase.')}</p>` : CHATF.msgs.map(m => {
    const pg = m.f >= 100 && PEG_CHAT[m.f], txt = pg ? '' : tr(CHAT_FRASES.s[m.f] || '');
    return `<div class="cs-m ${pg ? 'peg' : 'rapida'}"><span class="cs-q${m.yo ? ' yo' : ''}">${esc(m.nombre)}:</span>${pg ? `<img class="cs-img" src="${pegImagen(m.f, 160)}" alt="${esc(tr(pg.tag))}">` : `<span>${esc(txt)}</span>`}</div>`;
  }).join('');
  l.scrollTop = l.scrollHeight;
}
// contra bots: uno o dos bots dicen algo al rato, para que el final no esté mudo
function chatFinBots() {
  const bots = J.entes.filter(e => e !== J.yo && e.nombre).sort(() => Math.random() - 0.5).slice(0, 1 + (Math.random() < 0.5 ? 1 : 0));
  bots.forEach((e, i) => setTimeout(() => {
    if (E('p-fin').hidden || !CHATF.caja || CHATF.caja.hidden) return;
    chatFinPon(e.nombre, CHATF_BOT[Math.floor(Math.random() * CHATF_BOT.length)], false); play('pop', 0.4);
  }, 1400 + i * 1700 + Math.random() * 900));
}
