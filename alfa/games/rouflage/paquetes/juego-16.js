// Fans Of · paquete games/rouflage/paquetes/juego-16.js (construir, ADR 276): 5 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-16.js.lineas.json
// Fans of Rouflage · EL CHAT (3 de 5): LOS BOTS TAMBIÉN HABLAN. Contra bots, los de tu bando mandan de vez en cuando una frase rápida que encaje con lo que
// pasa (chat-partida.js): un becario que se queda con una carta, otro que ve algo raro, un colado al que han visto, la risa cuando un becario falla… Poco
// (una cada 8 s como mucho, y no siempre), para que se note vivo sin molestar. En el PvP con huecos de la máquina, los bots los lleva el anfitrión: él decide
// qué dicen y lo manda como un `ch` con la plaza del bot (b); los demás solo se lo creen si viene del anfitrión y la plaza es de la máquina (chatRecibido).
'use strict';

const CHATB = { t: 0, mira: 0, foto: null, cola: [], cada: 8 };

function chatBotsEmpieza() { CHATB.t = 3; CHATB.mira = 0; CHATB.foto = null; CHATB.cola.length = 0; }
// cómo está todo ahora (para ver qué ha cambiado desde la última mirada)
function chatBotsFoto() {
  const f = { fase: J.fase, fuera: 0, balas: new Map(), estado: new Map(), peligro: J.peligro || 0, aciertos: new Map() };
  for (const k of J.camaleones) { if (k.fuera) f.fuera++; if (k.bot) f.estado.set(k, k.bot.estado); }
  for (const e of J.cazadores) { f.balas.set(e, e.balas); f.aciertos.set(e, e.pts ? e.pts.aciertos : 0); if (e.bot) f.estado.set(e, e.bot.estado); }
  return f;
}
// apunta una frase de un bot (con un pequeño retraso, como si escribiera), si toca y si nadie ha hablado hace poco
function chatBotDi(e, canal, i, prob, retraso = 0.6 + Math.random() * 1.2) {
  if (!e || CHATB.t > 0 || CHATB.cola.length || Math.random() > prob) return;
  CHATB.cola.push({ e, canal, i, en: retraso }); CHATB.t = CHATB.cada + Math.random() * 6;
}
const chatAzar = l => l.length ? l[Math.floor(Math.random() * l.length)] : null;

function chatBotsAvanza(dt) {
  if (!chatOn() || !J.yo || !['prep', 'cuenta', 'caza'].includes(J.fase) || J.pausa) return;
  CHATB.t -= dt;
  for (let k = CHATB.cola.length - 1; k >= 0; k--) {
    const q = CHATB.cola[k]; if ((q.en -= dt) > 0) continue;
    CHATB.cola.splice(k, 1);
    if (q.canal === 'f' ? !q.e.fuera : q.e.fuera) continue;
    if (J.pvp) rfpManda({ t: 'ch', f: q.i, x: Math.round(q.e.x), y: Math.round(q.e.y), b: q.e.slot });
    if (chatMeLlega(q.canal)) chatMuestra(q.e, q.canal, q.i, q.e.x, q.e.y, false);
  }
  if ((CHATB.mira -= dt) > 0) return;
  CHATB.mira = 0.25;
  const antes = CHATB.foto, ahora = CHATB.foto = chatBotsFoto(); if (!antes) return;
  const mio = chatCanalDe(J.yo);
  if (J.pvp) {      // el anfitrión, por los dos bandos (si en ese bando hay alguna persona que lo lea)
    const hay = c => RFP.slots.some(sl => sl.humano && sl.ente && !RFP.ido[sl.s] && chatCanalDe(sl.ente) === c);
    if (hay('b')) chatBotsBecarios(antes, ahora);
    if (hay('c') || hay('f')) chatBotsColados(antes, ahora);
    return;
  }
  if (mio === 'b') chatBotsBecarios(antes, ahora); else if (mio === 'c') chatBotsColados(antes, ahora); else chatBotsFantasmas(antes, ahora);
}

// los becarios de la máquina, cuando tú eres becario
function chatBotsBecarios(a, b) {
  const mios = J.cazadores.filter(e => e.bot && !e.fuera && e !== J.yo && !e.humano && !e.remoto); if (!mios.length) return;
  if (a.fase !== 'caza' && b.fase === 'caza') return chatBotDi(chatAzar(mios), 'b', 5, 0.45, 2 + Math.random() * 2);      // Vamos juntos
  if (b.fase !== 'caza') return;
  for (const e of mios) {
    const ba = a.balas.get(e), bb = e.balas, acierto = (e.pts ? e.pts.aciertos : 0) > (a.aciertos.get(e) || 0);
    if (bb === 1 && ba > 1) return chatBotDi(e, 'b', 3, 0.75);      // Me quedo sin cartas
    if (bb < ba && !acierto) return chatBotDi(e, 'b', 7, 0.35);      // Ups, era una planta
    const ea = a.estado.get(e), eb = e.bot.estado;
    if (eb === 'apunta' && ea !== 'apunta') return chatBotDi(e, 'b', 0, 0.3, 0.2);      // ¡Aquí hay uno! (deja la marca donde está)
    if (eb === 'investiga' && ea !== 'investiga' && ea !== 'apunta') return chatBotDi(e, 'b', 4, 0.22);      // ¡Ha silbado!
  }
  if (b.fuera > a.fuera) return chatBotDi(chatAzar(mios), 'b', 6, 0.5);      // ¡Bien hecho!
  if (Math.random() < 0.004) chatBotDi(chatAzar(mios), 'b', 2, 0.5);      // de vez en cuando: Esta sala, limpia
}
// los colados de la máquina, cuando tú eres colado (y sigues vivo)
function chatBotsColados(a, b) {
  const mios = J.camaleones.filter(k => k.bot && !k.fuera && k !== J.yo && !k.humano && !k.remoto); if (!mios.length) return;
  if (a.fase !== 'caza' && b.fase === 'caza') return chatBotDi(chatAzar(mios), 'c', 3, 0.35, 3 + Math.random() * 3);      // Aquí estoy bien
  if (b.fase !== 'caza') return;
  for (const k of mios) {
    if (k.bot.estado === 'huir' && a.estado.get(k) !== 'huir') return chatBotDi(k, 'c', Math.random() < 0.6 ? 4 : 5, 0.55, 0.3);      // Me han visto / Voy a moverme
  }
  if (b.fuera > a.fuera) return chatBotDi(chatAzar(mios), 'c', 0, 0.45);      // ¡Cuidado, viene uno!
  if (!J.pvp && b.peligro > 0.75 && a.peligro <= 0.75) return chatBotDi(chatAzar(mios), 'c', 2, 0.3, 0.3);      // ¡Corre! (te están viendo a ti)
  for (const e of J.cazadores) {
    if (e.balas < (a.balas.get(e) || 0) && (e.pts ? e.pts.aciertos : 0) === (a.aciertos.get(e) || 0)) return chatBotDi(chatAzar(mios), 'c', 7, 0.35);      // un becario falla: Jajaja
  }
}
// despedido: los colados de la máquina que también han caído se quejan contigo
function chatBotsFantasmas(a, b) {
  if (b.fuera <= a.fuera) return;
  const caido = J.camaleones.filter(k => k.bot && k.fuera && k !== J.yo).sort((x, y) => (y.tDespido || 0) - (x.tDespido || 0))[0];
  chatBotDi(caido, 'f', chatAzar([0, 2, 7, 3]), 0.6, 1.2);
}
// cuando tú hablas, a veces un bot te contesta (solo a algunas frases, y no siempre)
function chatBotsOyen(canal, i) {
  if (J.pvp) return;
  const mios = canal === 'b' ? J.cazadores.filter(e => e.bot && !e.fuera) : canal === 'c' ? J.camaleones.filter(k => k.bot && !k.fuera) : [];
  const resp = { b: { 5: 5, 7: 6 }, c: { 1: 3, 7: 7, 0: 5 } }[canal];      // Vamos juntos → Vamos juntos · Ups, era una planta → ¡Bien hecho! (con retintín) · Escóndete → Aquí estoy bien…
  if (resp && resp[i] != null) { CHATB.t = 0; CHATB.cola.length = 0; chatBotDi(chatAzar(mios), canal, resp[i], 0.4, 1.4 + Math.random()); }
}

;
// Fans of Rouflage · EL CHAT (4 de 5): LA RED DEL CHAT DE LA SALA DE ESPERA. Con servidor: rouflage_pvp_chat_mandar, rouflage_pvp_chat_leer y
// rouflage_pvp_chat_reportar (servidor/66-rouflage-chat.sql y 76-rouflage-chat-sin-texto.sql: solo habla quien está en la sala, con pausa y tope, y SOLO
// con frases rápidas: el texto escrito se quitó). En ?pvp=local (pestañas del mismo navegador) va por un BroadcastChannel, sin servidor, con los mismos
// límites copiados aquí, para poder probarlo. Cada red: mandar(null, frase) → { id, frase } · leer(desde) → { sala, mensajes } · reportar(id, texto).
'use strict';

const CHATRED = (() => {
  // ---------- con servidor ----------
  const servidor = {
    mandar: (_texto, frase) => RFRED.rpc('rouflage_pvp_chat_mandar', { p_frase: frase }),
    leer: desde => RFRED.rpc('rouflage_pvp_chat_leer', { p_desde: desde || 0 }),
    reportar: (id, texto) => RFRED.rpc('rouflage_pvp_chat_reportar', { p_id: id, p_texto: texto || null }),
    cerrar() { /* nada que cerrar */ },
  };
  // ---------- pruebas entre pestañas: cada una guarda lo que oye; los límites, como el servidor ----------
  const L = { bc: null, clave: '', lista: [], mios: [] };
  const yoDe = () => { const i = RFP.info, j = i && (i.jugadores || []).find(x => x.yo); return j || { orden: 0, nombre: 'Pestaña' }; };
  const abre = () => {
    const i = RFP.info, clave = i ? (i.codigo || 'publica') : '';
    if (L.clave === clave && L.bc) return;
    if (L.bc) try { L.bc.close(); } catch (_) { /* ya cerrado */ }
    L.clave = clave; L.lista = []; L.bc = new BroadcastChannel('rf-pvp-chat-' + clave);
    L.bc.onmessage = e => { const m = e.data; if (m && m.id && !L.lista.some(x => x.id === m.id)) L.lista.push(Object.assign({}, m, { yo: false })); };
  };
  const local = {
    mandar(_texto, frase) {
      abre();
      const ahora = Date.now(); L.mios = L.mios.filter(t => ahora - t < 60000);
      if (L.mios.length && ahora - L.mios[L.mios.length - 1] < 1500) return Promise.reject(new Error('chat_espera'));
      if (L.mios.length >= 20) return Promise.reject(new Error('chat_tope'));
      if (!((frase >= 0 && frase <= 15) || (frase >= 100 && typeof PEG_CHAT !== 'undefined' && PEG_CHAT[frase]))) return Promise.reject(new Error('chat_no_valido'));
      L.mios.push(ahora);
      const yo = yoDe(), m = { id: ahora * 100 + Math.floor(Math.random() * 100), orden: yo.orden, nombre: yo.nombre, q: yo.nombre, frase };
      L.lista.push(Object.assign({ yo: true }, m)); L.bc.postMessage(m);
      return Promise.resolve({ id: m.id, frase: m.frase });
    },
    leer(desde) { abre(); return Promise.resolve({ sala: L.clave, mensajes: L.lista.filter(m => m.id > (desde || 0)).slice(-40) }); },
    reportar(id, texto) {
      const m = L.lista.find(x => x.id === id); if (!m || m.yo) return Promise.reject(new Error('mensaje_no_valido'));
      try { const r = JSON.parse(localStorage.getItem('rf-pruebas-chat-reportes') || '[]'); r.push({ id, texto: texto || null, mensaje: m, cuando: new Date().toISOString() }); localStorage.setItem('rf-pruebas-chat-reportes', JSON.stringify(r.slice(-50))); } catch (_) { /* sin guardar */ }
      return Promise.resolve({ ok: true });
    },
    cerrar() { if (L.bc) try { L.bc.close(); } catch (_) { /* ya cerrado */ } L.bc = null; L.clave = ''; L.lista = []; },
  };
  return { get red() { return RFRED.esLocal() ? local : servidor; } };
})();

;
// Fans of Rouflage · EL CHAT (5 de 5): EL CHAT DE LA SALA DE ESPERA del PvP (p-busca: sala con amigos y BUSCAR PARTIDA mientras se espera). Un panel abajo,
// «CHAT DE LA SALA», que se pliega para ver la sala: los mensajes y las frases rápidas de sala (van como número: cada uno las lee en su idioma).
// SIN TEXTO ESCRITO (decisión de Arkioner, 23-10-2026, para evitar problemas): solo frases rápidas; el servidor ya no admite texto (76-rouflage-chat-sin-texto.sql)
// y los mensajes viejos con texto no se enseñan. Los mensajes del sistema van en cursiva («X ha entrado en la sala»: salen de comparar quién hay en la sala).
// Abajo, dos pestañas: PEGATINAS (las de tus paquetes: pegatinas-datos.js; si tienes varios, una fila para elegir paquete) y FRASES (las de texto de siempre).
// Las pegatinas viajan como las frases, con su número (100 o más). Tocando un nombre: SILENCIAR (solo para ti, en este navegador, por cuenta o por nombre) o REPORTAR (queda en el servidor con el mensaje, para revisarlo en
// /gestion). Lee lo nuevo cada 3 s (5 s plegado), al ritmo de la sala; lo llama pvpPintaBusca. Con el chat apagado (interruptor «Chat», chat-frases.js) no se lee nada.
'use strict';

const CHATS = { dock: null, menu: null, clave: '', desde: 0, msgs: [], gente: null, leyendo: false, tLee: 0, nuevos: 0, sinServidor: false, mandando: false,
  plegado: false, silencio: [], aviso: '', tAviso: 0, colores: ['#9fd0ff', '#c9a7ff', '#a4f070', '#ffb0c8', '#7fe9f5', '#ffd27a', '#ff9f80', '#d6f58a', '#b6c8ff', '#f5a8ff'] };
const CHATS_MAX = 60;

function chatSalaPrepara() {
  if (CHATS.dock) return;
  try { CHATS.silencio = JSON.parse(localStorage.getItem('rouflage-chat-silencio') || '[]'); } catch (_) { CHATS.silencio = []; }
  CHATS.plegado = opLee('chat-sala-plegado', '0') === '1';
  const d = CHATS.dock = document.createElement('div');
  d.id = 'chat-sala'; d.className = 'chat-sala'; d.hidden = true;
  d.innerHTML = `<div class="cs-cab"><button type="button" class="cs-plegar" aria-expanded="true"><i class="cs-tira"></i>${chatIcono('#ffcb3d', false, 22)}<b></b><i class="chat-n" hidden></i><i class="cs-flecha"></i></button><span class="cs-tog"></span></div>
    <div class="cs-cuerpo"><div class="cs-lista" role="log" aria-live="polite"></div><p class="cs-apagado" hidden></p><div class="cs-pest" role="tablist"></div><div class="cs-paqs"></div><div class="cs-rapidas"></div>
    <p class="cs-aviso" hidden></p></div>`;
  E('p-busca').appendChild(d);
  const m = CHATS.menu = document.createElement('div');
  m.className = 'cs-menu'; m.hidden = true; m.setAttribute('role', 'menu');
  d.appendChild(m);
  d.querySelector('.cs-plegar').onclick = () => { play('select'); chatSalaPliega(!CHATS.plegado); };
  d.querySelector('.cs-rapidas').onclick = ev => { const b = ev.target.closest('button[data-f]'); if (b) chatSalaManda(+b.dataset.f); };
  d.querySelector('.cs-pest').onclick = ev => { const b = ev.target.closest('button[data-tab]'); if (!b || b.dataset.tab === CHATS.tab) return; play('select'); CHATS.tab = b.dataset.tab; opGuarda('chat-sala-tab', CHATS.tab); chatSalaRapidas(); };
  d.querySelector('.cs-paqs').onclick = ev => { const b = ev.target.closest('button[data-paq]'); if (!b || b.dataset.paq === CHATS.paq) return; play('select'); CHATS.paq = b.dataset.paq; chatSalaRapidas(); };
  d.querySelector('.cs-lista').onclick = ev => {
    const q = ev.target.closest('.cs-q[data-id]'); if (q) { chatSalaMenu(q); return; }
    const u = ev.target.closest('[data-deshace]'); if (u) { chatSalaSilencia(u.dataset.deshace, u.dataset.n, false); }
  };
  m.onclick = ev => { const b = ev.target.closest('button[data-a]'); if (b) chatSalaAccion(b.dataset.a); };
  document.addEventListener('pointerdown', ev => { if (!m.hidden && !ev.target.closest('.cs-menu, .cs-q')) m.hidden = true; }, true);
  if (window.ResizeObserver) new ResizeObserver(() => chatSalaHueco()).observe(d);
  chatSalaTextos();
}
// los textos (y las frases rápidas), en el idioma de cada uno
function chatSalaTextos() {
  const d = CHATS.dock;
  d.querySelector('.cs-plegar b').textContent = tr('CHAT DE LA SALA');
  d.querySelector('.cs-plegar').setAttribute('aria-label', tr('Plegar o desplegar el chat'));
  d.querySelector('.cs-tog').innerHTML = chatTogHtml();
  chatSalaRapidas();
  d.querySelector('.cs-apagado').textContent = tr('Chat apagado: ni lees ni te leen. Enciéndelo para hablar con la sala.');
}
// las pestañas PEGATINAS / FRASES, la fila de paquetes y los botones de lo que se manda
function chatSalaRapidas() {
  const d = CHATS.dock; if (!d) return;
  if (!CHATS.tab) CHATS.tab = opLee('chat-sala-tab', 'peg') === 'fra' ? 'fra' : 'peg';
  const mias = typeof pegMias === 'function' ? pegMias() : [], peg = CHATS.tab === 'peg' && mias.length > 0;
  d.querySelector('.cs-pest').innerHTML = [['peg', 'PEGATINAS'], ['fra', 'FRASES']].map(([k, t]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${(k === 'peg') === peg}" class="${(k === 'peg') === peg ? 'on' : ''}">${tr(t)}</button>`).join('');
  const paqs = d.querySelector('.cs-paqs'), r = d.querySelector('.cs-rapidas');
  r.classList.toggle('peg', peg);
  if (!peg) { paqs.hidden = true; r.innerHTML = CHAT_FRASES.s.map((x, i) => `<button type="button" data-f="${i}">${esc(tr(x))}</button>`).join(''); return; }
  if (!mias.some(p => p.id === CHATS.paq)) CHATS.paq = mias[0].id;
  paqs.hidden = mias.length < 2;
  paqs.innerHTML = mias.map(p => `<button type="button" data-paq="${p.id}" class="${p.id === CHATS.paq ? 'on' : ''}" aria-label="${esc(tr(p.n))}"><img src="${pegImagen(p.peg[0].n, 96)}" alt=""></button>`).join('');
  const pq = mias.find(p => p.id === CHATS.paq);
  r.innerHTML = pq.peg.map(p => `<button type="button" data-f="${p.n}" aria-label="${esc(tr(p.tag))}"><img src="${pegImagen(p.n, 160)}" alt=""></button>`).join('');
  if (!chatOn()) for (const el of r.querySelectorAll('button')) el.disabled = true;
}
// deja sitio abajo en la pantalla de la sala para que el panel no tape nada (con scroll)
function chatSalaHueco() { const p = E('p-busca'); if (!p || !CHATS.dock) return; p.style.paddingBottom = CHATS.dock.hidden ? '' : (CHATS.dock.offsetHeight + 14) + 'px'; }
function chatSalaPliega(si) {
  CHATS.plegado = !!si; opGuarda('chat-sala-plegado', si ? '1' : '0');
  if (!si) CHATS.nuevos = 0;
  CHATS.menu.hidden = true; chatSalaPinta();
  if (!si) chatSalaLee(true);
}

// ---------- cada vez que se repinta la sala (pvpPintaBusca) ----------
function chatSalaPaso(i) {
  const ver = !!(i && i.estado === 'espera' && i.sala) && !CHATS.sinServidor;
  if (!ver) { if (CHATS.dock && !CHATS.dock.hidden) { CHATS.dock.hidden = true; CHATS.menu.hidden = true; chatSalaHueco(); } if (!i || i.estado !== 'espera') chatSalaOlvida(); return; }
  chatSalaPrepara();
  const clave = (i.codigo || '') + ':' + i.sala;
  if (CHATS.clave !== clave) { chatSalaOlvida(); CHATS.clave = clave; chatSalaSistema(tr('Estás en la sala. Sé majo: al otro lado hay personas de verdad.')); }
  chatSalaGente(i.jugadores || []);
  if (CHATS.dock.hidden) { CHATS.dock.hidden = false; chatSalaPinta(); chatConsejo(CHATS.dock.querySelector('.cs-plegar'), tr('Habla con la sala mientras esperáis. Toca un nombre para silenciarlo o reportarlo.'), 'chat-consejo-sala'); }
  chatSalaLee(false);
}
function chatSalaOlvida() {
  Object.assign(CHATS, { clave: '', desde: 0, msgs: [], gente: null, nuevos: 0, tLee: 0 });
  if (RFRED.esLocal()) CHATSRED_CIERRA();
  if (CHATS.dock) chatSalaPintaLista();
}
const CHATSRED_CIERRA = () => { try { CHATRED.red.cerrar(); } catch (_) { /* nada */ } };
// quién entra y quién se va (comparando la lista de la sala). Se va quien lleva 6 s sin salir en la lista: así un corte de un momento no llena el chat
function chatSalaGente(jug) {
  const ahora = Date.now(), primera = !CHATS.gente;
  if (primera) CHATS.gente = new Map();
  for (const j of jug) {
    const k = j.nombre + (j.yo ? ':yo' : ''), v = CHATS.gente.get(k);      // por nombre: el número de sala puede cambiar al entrar alguien (en las pruebas)
    if (!v && !primera && !j.yo) chatSalaSistema(tr('{n} ha entrado en la sala', { n: j.nombre }));
    CHATS.gente.set(k, { j, visto: ahora });
  }
  for (const [k, v] of CHATS.gente) if (ahora - v.visto > 6000) { CHATS.gente.delete(k); if (!v.j.yo) chatSalaSistema(tr('{n} se ha ido', { n: v.j.nombre })); }
}
function chatSalaSistema(texto, extra) { CHATS.msgs.push({ sis: true, texto, extra }); chatSalaRecorta(); if (CHATS.dock && !CHATS.dock.hidden) chatSalaPintaLista(); }
const chatSalaRecorta = () => { if (CHATS.msgs.length > CHATS_MAX) CHATS.msgs.splice(0, CHATS.msgs.length - CHATS_MAX); };

// leer lo nuevo (cada 3 s, o 5 s plegado; o ya)
function chatSalaLee(ya) {
  if (!chatOn() || CHATS.leyendo || CHATS.sinServidor || !CHATS.clave) return;
  if (!ya && Date.now() - CHATS.tLee < (CHATS.plegado ? 5000 : 3000)) return;
  CHATS.leyendo = true; CHATS.tLee = Date.now();
  const clave = CHATS.clave;
  Promise.resolve(CHATRED.red.leer(CHATS.desde)).then(r => {
    if (clave !== CHATS.clave || !r || !Array.isArray(r.mensajes)) return;
    let nuevos = 0;
    for (const m of r.mensajes) {
      if (!(m.id > CHATS.desde)) continue;
      CHATS.desde = m.id;
      if (CHATS.msgs.some(x => x.id === m.id)) continue;
      if (m.frase == null) continue;      // un mensaje viejo con texto escrito: ya no se enseña
      CHATS.msgs.push(m); if (!m.yo && !chatSalaCallado(m)) nuevos++;
    }
    if (nuevos) { chatSalaRecorta(); if (CHATS.plegado) CHATS.nuevos += nuevos; play('pop', 0.4); chatSalaPinta(); }
  }).catch(e => { if (/could not find|PGRST202|HTTP 404|schema cache/i.test(String((e && e.message) || e))) { CHATS.sinServidor = true; CHATS.dock.hidden = true; chatSalaHueco(); } })      // servidor sin el chat (66): no se enseña
    .finally(() => { CHATS.leyendo = false; });
}
// mandar una frase rápida de sala (solo frases: el texto escrito se quitó)
function chatSalaManda(frase) {
  if (!chatOn() || CHATS.mandando || !(frase >= 0) || (frase >= 100 && !(typeof pegTengo === 'function' && pegTengo(frase)))) return;
  CHATS.mandando = true;
  Promise.resolve(CHATRED.red.mandar(null, frase)).then(r => {
    play('pop'); if (frase >= 100) misionEvento('pegatina');      // misiones semanales y logros (misiones.js)
    if (r && r.id && !CHATS.msgs.some(x => x.id === r.id)) {
      const v = CHATS.gente && [...CHATS.gente.values()].find(x => x.j.yo), yo = v && v.j;
      CHATS.msgs.push({ id: r.id, yo: true, nombre: yo ? yo.nombre : '', frase: r.frase }); chatSalaRecorta(); chatSalaPintaLista();
    }
    chatSalaLee(true);
  }).catch(e => {
    const s = String((e && e.message) || e); play('deny');
    chatSalaAviso(/chat_espera/.test(s) ? tr('Espera un momento para volver a hablar') : /chat_tope/.test(s) ? tr('Vas muy rápido: espera un poco') : /baneado/.test(s) ? tr('No puedes escribir en el chat ahora mismo')
      : /pegatina_no_tuya/.test(s) ? tr('Esa pegatina aún no es tuya') : /sala_no_valida/.test(s) ? tr('Ya no estás en la sala') : tr('No se ha podido mandar. ¿Tienes conexión?'));
  }).finally(() => { CHATS.mandando = false; });
}
function chatSalaAviso(t) {
  const p = CHATS.dock.querySelector('.cs-aviso'); p.textContent = t; p.hidden = false;
  clearTimeout(CHATS.tAviso); CHATS.tAviso = setTimeout(() => { p.hidden = true; }, 3200);
}
// al encender o apagar (chat-frases.js)
function chatSalaCambia() { if (!CHATS.dock || CHATS.dock.hidden) return; CHATS.nuevos = 0; chatSalaPinta(); if (chatOn()) chatSalaLee(true); }

// ---------- pintar ----------
function chatSalaPinta() {
  const d = CHATS.dock; if (!d) return;
  const on = chatOn();
  d.classList.toggle('plegado', CHATS.plegado); d.classList.toggle('apagado', !on);
  d.querySelector('.cs-plegar').setAttribute('aria-expanded', String(!CHATS.plegado));
  const n = d.querySelector('.chat-n'), ver = on && CHATS.plegado && CHATS.nuevos > 0;
  n.hidden = !ver; if (ver) n.textContent = CHATS.nuevos > 9 ? '9+' : String(CHATS.nuevos);
  d.querySelector('.cs-apagado').hidden = on;
  for (const el of d.querySelectorAll('.cs-rapidas button, .cs-pest button, .cs-paqs button')) el.disabled = !on;
  chatTogPinta(); chatSalaPintaLista(); chatSalaHueco();
}
const chatSalaCallado = m => !m.sis && !m.yo && CHATS.silencio.some(s => (m.q && s.q === m.q) || (m.nombre && s.n === m.nombre));
function chatSalaPintaLista() {
  const l = CHATS.dock && CHATS.dock.querySelector('.cs-lista'); if (!l) return;
  const abajo = l.scrollHeight - l.scrollTop - l.clientHeight < 30;
  l.innerHTML = !chatOn() ? '' : CHATS.msgs.filter(m => (m.sis || (m.frase != null && (m.frase < 100 || (typeof PEG_CHAT !== 'undefined' && PEG_CHAT[m.frase])))) && !chatSalaCallado(m)).map(m => {
    if (m.sis) return `<div class="cs-m sis">${esc(m.texto)}${m.extra ? ` <button type="button" class="cs-deshace" data-deshace="${esc(m.extra.q)}" data-n="${esc(m.extra.n)}">${tr('Deshacer')}</button>` : ''}</div>`;
    const pg = m.frase >= 100 && typeof PEG_CHAT !== 'undefined' && PEG_CHAT[m.frase], txt = pg ? '' : tr(CHAT_FRASES.s[m.frase] || '');
    const color = CHATS.colores[(m.orden | 0) % CHATS.colores.length];
    const nombre = m.yo ? `<span class="cs-q yo">${tr('Tú')}:</span>` : `<button type="button" class="cs-q" data-id="${m.id}" style="color:${color}">${esc(m.nombre || '?')}:</button>`;
    return `<div class="cs-m ${pg ? 'peg' : 'rapida'}">${nombre}${pg ? `<img class="cs-img" src="${pegImagen(m.frase, 160)}" alt="${esc(tr(pg.tag))}">` : `<span>${esc(txt)}</span>`}</div>`;
  }).join('');
  if (abajo) l.scrollTop = l.scrollHeight;
}

// ---------- el menú de un nombre: SILENCIAR o REPORTAR ----------
function chatSalaMenu(btn) {
  const m = CHATS.menu, msg = CHATS.msgs.find(x => String(x.id) === btn.dataset.id); if (!msg) return;
  CHATS.menuDe = msg; play('select');
  m.innerHTML = `<small>${esc(msg.nombre || '?')}</small><button type="button" data-a="silencia">${tr('SILENCIAR')}</button><button type="button" class="rojo" data-a="reporta">${tr('REPORTAR')}</button>`;
  m.hidden = false;
  for (const q of CHATS.dock.querySelectorAll('.cs-q.elegido')) q.classList.remove('elegido');
  btn.classList.add('elegido');
  const d = CHATS.dock.getBoundingClientRect(), r = btn.getBoundingClientRect();
  m.style.left = Math.round(Math.min(d.width - m.offsetWidth - 8, Math.max(8, r.left - d.left))) + 'px';
  m.style.bottom = Math.round(d.bottom - r.top + 6) + 'px';
}
function chatSalaAccion(a) {
  const msg = CHATS.menuDe, m = CHATS.menu; if (!msg) return;
  if (a === 'silencia') { m.hidden = true; chatSalaSilencia(msg.q || '', msg.nombre || '', true); return; }
  if (a === 'reporta') {      // un paso más para no reportar sin querer
    m.innerHTML = `<small>${tr('¿Reportar este mensaje?')}</small><button type="button" class="rojo" data-a="reporta-si">${tr('SÍ, REPORTAR')}</button><button type="button" data-a="cancela">${tr('CANCELAR')}</button>`;
    return;
  }
  if (a === 'cancela') { m.hidden = true; return; }
  if (a === 'reporta-si') {
    m.hidden = true;
    Promise.resolve(CHATRED.red.reportar(msg.id, null)).then(() => chatSalaSistema(tr('Reporte enviado. Gracias: lo revisaremos.')))
      .catch(e => chatSalaSistema(/tope_reportes/.test(String(e && e.message)) ? tr('Ya has reportado bastante por hoy. Si te molesta, silénciale.') : tr('No se ha podido reportar. ¿Tienes conexión?')));
  }
}
// silenciar (o deshacerlo): solo para ti, guardado en este navegador; sirve la cuenta (q) o, sin ella, el nombre
function chatSalaSilencia(q, n, si) {
  CHATS.silencio = CHATS.silencio.filter(s => !((q && s.q === q) || (n && s.n === n)));
  if (si) CHATS.silencio.push({ q, n });
  CHATS.silencio = CHATS.silencio.slice(-100);
  try { localStorage.setItem('rouflage-chat-silencio', JSON.stringify(CHATS.silencio)); } catch (_) { /* sin guardar: vale para esta visita */ }
  play('select');
  if (si) chatSalaSistema(tr('Has silenciado a {n}. Solo para ti.', { n }), { q, n }); else { for (const m of CHATS.msgs) if (m.extra && m.extra.n === n) m.extra = null; chatSalaSistema(tr('{n} ya no está silenciado', { n })); }
}

;
// Fans of Rouflage · OPCIONES DEL MÓVIL (pantalla OPCIONES): gráficos (AUTO, ALTA, NORMAL, BAJA), ahorro de batería (30 FPS),
// vibración, tamaño de los botones de la partida, el chat (chat-frases.js), salir en el escenario de la semana (en SAVE) y mano izquierda. Se guardan en el navegador (claves 'rouflage-op-…') y se aplican
// al momento. Los gráficos solo cambian la nitidez (DPR del lienzo, principal.js) y unos pocos adornos (graficosAdornos): la
// pintura de los personajes, el suelo, la luz y todo lo que cuenta para jugar se ven igual en todas las calidades.
'use strict';

const OPC_CALIDADES = ['alta', 'normal', 'baja'];
const opLee = (k, def, vale) => { try { const v = localStorage.getItem('rouflage-op-' + k); return v !== null && (!vale || vale.includes(v)) ? v : def; } catch (_) { return def; } };
const opGuarda = (k, v) => { try { localStorage.setItem('rouflage-op-' + k, String(v)); } catch (_) { /* sin guardar: vale para esta visita */ } };
const OPC = {
  graficos: opLee('graficos', 'auto', ['auto', ...OPC_CALIDADES]),
  auto: opLee('graficos-auto', '', OPC_CALIDADES),      // lo que eligió AUTO la última vez que midió
  bateria: opLee('bateria', '0') === '1', vibra: opLee('vibracion', '1') === '1',
  botones: opLee('botones', 'normal', ['normal', 'grande']), zurdo: opLee('zurdo', '0') === '1',
  chat: opLee('chat', '1') === '1',      // el chat (chat-*.js): frases rápidas en partida y el de la sala de espera
};
const opMovil = () => matchMedia('(pointer: coarse)').matches;
const opPorDefecto = () => (opMovil() ? 'normal' : 'alta');      // AUTO, antes de medir: Normal en el móvil, Alta en el ordenador
function calidadGraficos() { return OPC.graficos !== 'auto' ? OPC.graficos : OPC.auto || opPorDefecto(); }
// la nitidez del lienzo: Alta como siempre (hasta 2), Normal hasta 1,5 y Baja 1 (cuatro veces menos píxeles que pintar que Alta en un móvil normal).
// La llama ajusta() (principal.js) cada vez que cambia algo, y de paso apunta el nivel de adornos para no calcularlo en cada fotograma.
let _opNivel = 0;
function dprGraficos() { const d = window.devicePixelRatio || 1, q = calidadGraficos(); _opNivel = OPC_CALIDADES.indexOf(q); return Math.min(d, q === 'baja' ? 1 : q === 'normal' ? 1.5 : 2); }
// los adornos que se quitan: 0 = todos (Alta), 1 = algunos menos (Normal), 2 = solo lo imprescindible (Baja). Nunca la pintura, el suelo, la luz ni las pistas
const graficosAdornos = () => _opNivel;

// AUTO: en los primeros segundos de cada partida mide los FPS de verdad; si va lento baja un escalón (o dos si va muy lento),
// y si va sobrado sube uno, como mucho hasta lo de por defecto. Se apunta para la próxima vez.
const OPC_MIDE = { fase: '', t: 0, medido: 0, n: 0, hecho: false };
function opMide(dtReal) {
  const m = OPC_MIDE, juega = (J.fase === 'prep' || J.fase === 'caza') && !J.pausa && !document.hidden;
  if (J.fase !== m.fase) { if (J.fase === 'prep' || J.fase === 'titulo' || J.fase === 'paseo') m.hecho = false; m.fase = J.fase; m.t = m.medido = m.n = 0; }
  if (OPC.graficos !== 'auto' || m.hecho || !juega || dtReal <= 0 || dtReal > 0.5) return;
  m.t += dtReal; if (m.t < 1.5) return;      // el primer segundo y medio no cuenta (se está montando todo)
  m.medido += dtReal; m.n++; if (m.medido < 5) return;
  m.hecho = true;
  const fps = m.n / m.medido, q = calidadGraficos(), i = OPC_CALIDADES.indexOf(q), tope = OPC_CALIDADES.indexOf(opPorDefecto());
  let n = i;
  if (fps < (OPC.bateria ? 22 : 26)) n = 2; else if (fps < (OPC.bateria ? 26 : 42)) n = Math.min(2, i + 1);
  else if (!OPC.bateria && fps >= 56 && i > tope) n = i - 1;
  if (n !== i) { OPC.auto = OPC_CALIDADES[n]; opGuarda('graficos-auto', OPC.auto); ajusta(); opPinta(); }
}

// la vibración en los momentos clave: se mira qué ha cambiado de un fotograma a otro (vale igual contra bots y por internet)
const OPC_VIB = { yo: null };
const vibra = patron => { if (OPC.vibra && navigator.vibrate) try { navigator.vibrate(patron); } catch (_) { /* sin vibración */ } };
function opVibra() {
  const yo = J.yo, v = OPC_VIB;
  if (!yo || !(J.fase === 'prep' || J.fase === 'caza')) { v.yo = null; return; }
  const ahora = { fuera: !!yo.fuera, balas: yo.balas, aciertos: yo.pts ? yo.pts.aciertos : 0, apunta: yo.tApunta || 0 };
  if (v.yo === yo) {
    if (ahora.fuera && !v.fuera) vibra([90, 60, 200]);      // te despiden
    else if (yo.clase === 'cazador') {
      if (ahora.apunta > v.apunta + 0.3) vibra(15);      // disparas
      if (ahora.aciertos > v.aciertos) vibra([40, 40, 70]);      // aciertas
      else if (ahora.balas < v.balas) vibra(130);      // fallas: carta perdida
    }
    if (yo.clase === 'camaleon' && J.fase === 'caza' && !ahora.fuera) {      // te ven: el peligro se dispara
      if (!v.visto && J.peligro > 0.75) { v.visto = true; vibra([30, 50, 30]); } else if (J.peligro < 0.45) v.visto = false;
    }
  } else v.visto = false;
  Object.assign(v, ahora); v.yo = yo;
}

// se llama en cada fotograma (principal.js); con el ahorro de batería dice si este toca saltárselo (máximo 30 FPS)
let _opUltimo = 0;
function opcionesFotograma(ahora) {
  if (OPC.bateria && _opUltimo && ahora - _opUltimo < 1000 / 30 - 3) return false;
  const dt = _opUltimo ? (ahora - _opUltimo) / 1000 : 0; _opUltimo = ahora;
  opMide(dt); opVibra();
  return true;
}

// la pantalla
const OPC_NOTA = {
  alta: () => tr('Máxima nitidez. Para móviles potentes y ordenadores.'),
  normal: () => tr('Un poco menos nítido y con menos adornos: va más suelto.'),
  baja: () => tr('Menos nítido y sin adornos, para móviles sencillos. Lo que importa para jugar se ve igual.'),
};
const OPC_NOMBRE = { alta: () => tr('ALTA'), normal: () => tr('NORMAL'), baja: () => tr('BAJA') };
function opPinta() {
  const marca = (id, v) => { for (const b of document.querySelectorAll('#' + id + ' button')) { const si = b.dataset.v === String(v); b.classList.toggle('activo', si); b.setAttribute('aria-pressed', si ? 'true' : 'false'); } };
  marca('op-graficos', OPC.graficos); marca('op-bateria', OPC.bateria ? 1 : 0); marca('op-vibracion', OPC.vibra ? 1 : 0);
  marca('op-botones', OPC.botones); marca('op-zurdo', OPC.zurdo ? 1 : 0); marca('op-chat', OPC.chat ? 1 : 0);
  marca('op-semana', SAVE.escNoSemana ? 0 : 1);      // salir o no en el ESCENARIO DE LA SEMANA (visita.js): va en la partida guardada
  const q = calidadGraficos();
  E('op-graficos-nota').textContent = OPC.graficos === 'auto' ? tr('Elige sola según lo rápido que vaya la partida. Ahora: {q}.', { q: OPC_NOMBRE[q]() }) : OPC_NOTA[q]();
  document.body.classList.toggle('op-grandes', OPC.botones === 'grande');
  document.body.classList.toggle('op-zurdo', OPC.zurdo);
}
function preparaOpciones() {
  const elige = (id, fn) => { for (const b of document.querySelectorAll('#' + id + ' button')) b.onclick = () => { play('select'); fn(b.dataset.v); opPinta(); }; };
  elige('op-graficos', v => { OPC.graficos = v; opGuarda('graficos', v); OPC_MIDE.hecho = false; ajusta(); });
  elige('op-bateria', v => { OPC.bateria = v === '1'; opGuarda('bateria', v); });
  elige('op-vibracion', v => { OPC.vibra = v === '1'; opGuarda('vibracion', v); if (OPC.vibra) vibra(40); });
  elige('op-botones', v => { OPC.botones = v; opGuarda('botones', v); });
  elige('op-zurdo', v => { OPC.zurdo = v === '1'; opGuarda('zurdo', v); });
  elige('op-semana', v => { SAVE.escNoSemana = v === '0'; guardaPartida(); if (typeof escPublica === 'function') escPublica(); });      // se vuelve a publicar con la marca (ns)
  for (const b of document.querySelectorAll('#op-chat button')) b.onclick = () => { if ((b.dataset.v === '1') !== OPC.chat) chatPon(b.dataset.v === '1'); };      // chat-frases.js: lo guarda y repinta los paneles
  E('op-fila-vibracion').hidden = !navigator.vibrate;      // en el iPhone el navegador no deja vibrar: mejor no enseñarlo
  opPinta();
}

;
// Fans of Rouflage · EL TÍTULO (el de 6 botones, boceto aprobado por Daniel el 23-10-2026): arriba tu galleta con tu nombre (abre el PERFIL) y tus
// monedas; la tira del premio diario; JUGAR (contra bots: abre la pantalla de papel y mapa con el último papel que elegiste); EN LÍNEA · PvP;
// dos tarjetas (misiones de hoy y talentos) y abajo ARMARIO, PASE, TIENDA y AMIGOS. Lo que antes eran botones sueltos del título vive ahora en otro
// sitio: el GACHAPÓN dentro de la TIENDA y MI ESCENARIO, PREMIO DIARIO, CÓMO SE JUEGA y OPCIONES dentro del PERFIL (pantallas-html.js).
// Todo se refresca al volver al título (irTitulo llama a refrescaTitulo).
'use strict';

const TIT = { nombre: '', pedido: false };

// las dos monedas en el título: la gota arcoíris (pintaGotas, diario.js) y la acción (el icono de la tienda)
function titMoneda(id, n, dibuja) {
  const el = E(id); if (!el) return;
  el.innerHTML = '';
  const k = arLienzo(22, 22); arPinta(k, (c, w) => dibuja(c, w)); el.appendChild(k);
  const b = document.createElement('b'); b.textContent = titCorto(n); el.appendChild(b);
  el.title = Number(n || 0).toLocaleString(LOCALE_RF);      // el número entero, al dejar el dedo o el ratón encima
}
// los números grandes, cortos para que quepan en móviles estrechos: 50.000 → 50K, 1.250.000 → 1,2M
function titCorto(n) {
  n = Math.floor(Number(n) || 0);
  if (n >= 1e6) return (Math.floor(n / 1e5) / 10).toLocaleString(LOCALE_RF) + 'M';
  if (n >= 1e4) return Math.floor(n / 1e3).toLocaleString(LOCALE_RF) + 'K';
  return n.toLocaleString(LOCALE_RF);
}
// en el título, el caos primordial va como etiqueta en la esquina del botón EN LÍNEA (fijo en la esquina de la pantalla tapaba las monedas); en las pantallas del PvP, en su esquina
function titEnergiaSitio() {
  if (typeof CAJA_ENERGIA === 'undefined') return;
  const enTitulo = !E('p-titulo').hidden, sitio = enTitulo ? E('tit-pvp-caos') : document.body;
  if (sitio && CAJA_ENERGIA.parentNode !== sitio) sitio.appendChild(CAJA_ENERGIA);
}

function refrescaTitulo() {
  ecoEstado();
  titMoneda('tit-gotas', SAVE.gotas, pintaGotas);
  titMoneda('tit-acciones', SAVE.acciones, pintaAcciones);
  // tu galleta vestida, tu nombre y el nivel del pase
  arPinta(E('tit-yo-dib'), (c, w, h) => ARD.vestida(c, w, h * 0.94, Object.assign({ esc: h / 96 }, ropaDe(null))));
  E('tit-nombre').textContent = TIT.nombre || tr('Fan sin nombre');
  E('tit-nivel').textContent = tr('Nivel {n}', { n: paseNivel() });
  // MI PERFIL brilla y lleva su punto hasta que lo abres por primera vez (dentro están MI ESCENARIO, OPCIONES…)
  let visto = false; try { visto = localStorage.getItem('rouflage-perfil-visto') === '1'; } catch (_) { /* sin guardar */ }
  E('b-perfil').classList.toggle('nuevo', !visto);
  if (!TIT.pedido && typeof CUENTA !== 'undefined' && CUENTA.perfil) {
    TIT.pedido = true;
    Promise.resolve(CUENTA.perfil()).then(p => { if (p && p.nombre) { TIT.nombre = p.nombre; E('tit-nombre').textContent = p.nombre; } }).catch(() => {});
  }
  // la tira del premio diario
  const d = diarioTira();
  E('tit-racha-t').textContent = d.t; E('tit-racha-s').textContent = d.s;
  E('tit-racha-b').textContent = d.b; E('tit-racha-b').hidden = !d.b;
  E('b-diario').classList.toggle('hecho', !d.b);
  // misiones de hoy
  const mis = misionesDeHoy(), hechas = mis.filter(m => misionHecha(m) || misionCobrada(m)).length, cobrar = mis.some(m => misionHecha(m) && !misionCobrada(m));
  E('tit-mis-t').textContent = cobrar ? tr('¡Premio por cobrar!') : tr('{n} de {t} hechas', { n: hechas, t: mis.length });
  E('tit-mis-b').style.width = Math.round(hechas / Math.max(1, mis.length) * 100) + '%';
  E('b-misiones').classList.toggle('premio', cobrar); E('tit-mis-premio').hidden = !cobrar;      // con premio por cobrar, la tarjeta brilla y lo dice (estilo-tarjetas.css)
  // la temporada y tu liga (temporada.js)
  if (typeof tempTarjeta === 'function') tempTarjeta();
  // la TIENDA lleva su cartel de OFERTA mientras no hayas cogido el Pack de inicio
  E('tit-oferta').hidden = !!(SAVE.tienda && SAVE.tienda.inicio);
  if (typeof titAmigosEnLinea === 'function') titAmigosEnLinea();
  if (typeof titEscPinta === 'function') titEscPinta();      // la tarjeta MI ESCENARIO (titulo-escenario.js)
  titGuarda();
}

// GUARDA LO QUE HAS GANADO: a quien juega como invitado (sin cuenta), desde su tercera partida y como mucho una vez al día, se le recuerda que si
// borra el navegador o cambia de móvil lo pierde. GUARDAR abre la ventana de la cuenta (la de core: Google o email); es la misma cuenta, no se pierde nada
const titJugadas = () => { try { return +localStorage.getItem('rouflage-jugadas') || 0; } catch (_) { return 0; } };
function titGuarda() {
  const caja = E('tit-guarda'); if (!caja) return;
  let hoy = ''; try { hoy = localStorage.getItem('rouflage-guarda-visto') || ''; } catch (_) { /* sin guardar */ }
  const invitado = typeof CUENTA !== 'undefined' && CUENTA.activa && CUENTA.invitado;
  caja.hidden = !(invitado && titJugadas() >= 3 && hoy !== fechaHoy() && window.filaCuenta);
  if (!caja.hidden) {
    const [t] = arCuenta();
    E('tit-guarda-t').textContent = tr('Llevas {g} gotas y {c} cosas del armario. Si cambias de móvil o borras el navegador, se pierden.', { g: SAVE.gotas || 0, c: t });
  }
}

function preparaTitulo() {
  if (typeof energiaMenu === 'function') { const em = energiaMenu; energiaMenu = hay => { em(hay); titEnergiaSitio(); }; }
  // JUGAR: la pantalla de papel y mapa, con el último papel que elegiste marcado
  let papel = 'camaleon'; try { papel = localStorage.getItem('rouflage-papel') === 'cazador' ? 'cazador' : 'camaleon'; } catch (_) { /* sin guardar */ }
  E('b-jugar').onclick = () => abreBots(papel);
  const jugar = E('b-bots-jugar').onclick;
  E('b-bots-jugar').onclick = ev => { papel = BOTS.modo; try { localStorage.setItem('rouflage-papel', papel); } catch (_) { /* sin guardar */ } jugar(ev); };
  // AMIGOS (amigos.js; mientras no esté, invitar a un amigo: referidos.js)
  E('b-social').onclick = () => { play('select'); if (typeof abreAmigos === 'function') abreAmigos(); else if (typeof abreInvita === 'function') abreInvita(); };
  E('b-perfil').addEventListener('click', () => { try { localStorage.setItem('rouflage-perfil-visto', '1'); } catch (_) { /* sin guardar */ } E('b-perfil').classList.remove('nuevo'); });
  // lo que ahora está dentro del PERFIL vuelve al PERFIL, no al título
  E('b-pf-diario').onclick = abreDiario;
  E('b-pf-misiones').onclick = () => E('b-misiones').click();
  E('b-ayuda').onclick = () => { play('select'); muestraAyuda(abrePerfil); };
  E('b-opciones-ok').onclick = () => { play('select'); abrePerfil(); };
  // cuántas partidas llevas en este navegador (para el aviso de guardar el progreso): se cuenta al acabar cada una
  const fin = economiaPartida;
  economiaPartida = r => { try { localStorage.setItem('rouflage-jugadas', String(titJugadas() + 1)); } catch (_) { /* sin guardar */ } return fin(r); };
  const luego = () => { try { localStorage.setItem('rouflage-guarda-visto', fechaHoy()); } catch (_) { /* sin guardar */ } E('tit-guarda').hidden = true; };
  E('b-guarda-si').onclick = () => { play('select'); luego(); abreCuenta(); };
  E('b-guarda-no').onclick = () => { play('select'); luego(); };
  // el gachapón está dentro de la tienda: al salir vuelve a la tienda
  E('b-gacha-volver').onclick = () => { if (GACHA_UI.ocupado) return; clearInterval(_gachaReloj); abreTienda('titulo'); };
}
