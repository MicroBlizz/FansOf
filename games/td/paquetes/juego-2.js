// Fans Of · paquete games/td/paquetes/juego-2.js (construir, ADR 276): 2 archivos; la tabla de líneas va en games/td/paquetes/juego-2.js.lineas.json
// Fans of TD · Portada, campaña, pantalla previa, cómo se juega, pausa y final de partida.
// Tienen la misma estructura y las mismas clases que en el original (index.html y js/09-menus.js), para que se vean igual.
'use strict';
const enemyLabel = f => (isCorp(f) ? CORP[f] : FACTIONS[f].corr || FACTIONS[f].name + ' corrompidos');
const ownerOf = L => (L && L.wi >= 8 ? 'phony' : 'microblizz');   // del mundo 9 en adelante manda Phony

/* ---------- portada ---------- */
function setTagline() { const F = FACTIONS[facNow()]; $('#tagline').innerHTML = `<b>${F.name}</b> contra <i>Microblizz${starsOf('7-4') > 0 ? ' y Phony' : ''}</i>`; }
function drawTitleArt() {
  const fac = facNow(), F = FACTIONS[fac], TH = THEMES[fac];
  const c = $('#title-art'), LW = 420, LH = 200, R2 = 3; c.width = LW * R2; c.height = LH * R2;
  const x = c.getContext('2d'); x.setTransform(R2, 0, 0, R2, 0, 0); x.lineJoin = 'round'; x.clearRect(0, 0, LW, LH);
  x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(210, 190, 192, 16, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(210, 180, 178, 24, 0, 0, Math.PI * 2); x.fillStyle = TH.title[0]; x.fill(); x.lineWidth = 3; x.strokeStyle = OL; x.stroke();
  x.beginPath(); x.ellipse(210, 175, 152, 13, 0, 0, Math.PI * 2); x.fillStyle = TH.title[1]; x.fill();
  const [a, lead, b] = F.trio, [ha, hl, hb] = F.trioH;
  // aquí son torres: cada uno va subido a su peana de madera, como en el campo
  const stump = (cx, cy, r) => {
    x.fillStyle = 'rgba(20,10,30,.3)'; x.beginPath(); x.ellipse(cx, cy + 5, r + 5, r * 0.5, 0, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(cx, cy + 3, r, r * 0.44, 0, 0, Math.PI); x.lineTo(cx - r, cy - 7); x.lineTo(cx + r, cy - 7); x.closePath(); x.fillStyle = '#7a4d1c'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = OL; x.stroke();
    x.beginPath(); x.ellipse(cx, cy - 7, r, r * 0.44, 0, 0, Math.PI * 2); x.fillStyle = '#d9a35e'; x.fill(); x.stroke();
    x.beginPath(); x.ellipse(cx, cy - 7, r * 0.55, r * 0.24, 0, 0, Math.PI * 2); x.strokeStyle = 'rgba(122,77,28,.6)'; x.lineWidth = 1.4; x.stroke();
  };
  stump(86, 184, 30); stump(336, 184, 30); stump(206, 190, 38);
  drawVector(x, a, 86, 176, ha * 0.92, 1); drawVector(x, b, 336, 176, hb * 0.92, -1); drawVector(x, lead, 206, 182, hl * 0.92, 1);
}
const baseShowMenu = showMenu;
showMenu = function () { $('#scr-pause').hidden = true; G.paused = false; baseShowMenu(); G.screen = 'title'; setTagline(); try { drawTitleArt(); } catch (e) { /* la portada sale aunque falle el dibujo */ } importFromHash(); };

/* ---------- campaña ---------- */
function buildCamp() {
  const list = $('#world-list'); let cur = 0;
  list.innerHTML = WORLDS_TD.map((w, wi) => {
    const open = SAVE.testAll || wi === 0 || worldDone(wi - 1), stars = w.levels.reduce((a, l) => a + starsOf(l.id), 0); if (open) cur = wi;
    const nodes = w.levels.map(l => { const st = starsOf(l.id), ok = levelOpen(l); return `<button class="node${l.boss ? ' boss' : ''}${ok && !st ? ' next' : ''}" data-lv="${l.id}" ${ok ? '' : 'disabled'}><b class="ol">${l.boss ? 'JEFE' : l.id}</b><small>${l.name}</small><span class="st">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></span></button>`; }).join('');
    const nextTxt = wi === 6 ? 'Premio: abre el sótano y la Campaña 2' : wi === WORLDS_TD.length - 1 ? 'El final de la partida' : 'Premio: abre el mundo ' + (wi + 2);
    const port = w.efac === 'microblizz' ? (wi ? 'parchebot' : 'becario') : w.efac === 'phony' ? (wi === 11 ? 'remasterbot' : 'descargabot') : FACTIONS[w.efac].leader;
    const head = wi === 0 ? '<div class="camp-head ol">CAMPAÑA 1 · LA REBELIÓN DE LOS FANS<small>contra Microblizz</small></div>' : wi === 8 ? '<div class="camp-head c2 ol">CAMPAÑA 2 · LA ERA DIGITAL<small>contra Phony y su PayStation</small></div>' : '';
    return head + `<div class="world${open ? '' : ' locked'}" data-wi="${wi}" style="--wc:${w.efac === 'microblizz' ? '#1d3f8a' : w.efac === 'phony' ? '#8a6a12' : FAC_COLOR[w.efac] + '77'}"><div class="world-head"><canvas data-k="${port}"></canvas><div class="world-name ol">${wi + 1}. ${w.name}<small>${enemyLabel(w.efac)} · ${nextTxt}</small></div><div class="world-stars ol">★ ${stars}/12</div></div><p class="world-story">${open ? w.story + ' ' + ETRAITS[w.efac].txt : 'Bloqueado: gana al jefe del mundo anterior.'}</p><div class="nodes">${nodes}</div></div>`;
  }).join('');
  for (const cv of list.querySelectorAll('canvas[data-k]')) drawArt(cv, cv.dataset.k, 52, 46);
  for (const b of list.querySelectorAll('[data-lv]')) b.onclick = () => { play('select'); const [wi, li] = b.dataset.lv.split('-').map(Number); openPrep('camp', WORLDS_TD[wi - 1].levels[li - 1]); };
  const el = list.querySelector(`[data-wi="${cur}"]`); if (el) list.scrollTop = Math.max(0, el.offsetTop - list.offsetTop - 8);
}
function openCamp() { G.vs = null; $('#scr-pause').hidden = true; G.paused = false; updateWallets(); show('scr-camp'); buildCamp(); }
function showMap() { openCamp(); }   // otras partes del juego la llaman así

/* ---------- antes de jugar: elegir facción (y rival, en el modo VS) ---------- */
const PREP = { mode: 'camp', lvl: null };
const VS_DIFF = [['facil', 'Becario', 'Fácil, para aprender'], ['normal', 'Ejecutivo', 'El rival de verdad'], ['dificil', 'CEO', 'Gana más ingresos que tú']];
$('#fac-grid').innerHTML = FACTION_ORDER.filter(f => TOWERS[f]).map(f => { const F = FACTIONS[f]; return `<button class="diff-opt fac-opt" data-fac="${f}" aria-pressed="false" style="--fc: ${FAC_COLOR[f]}"><canvas></canvas><b class="ol">${F.name}</b><small>${ICONS[F.icon]} ${F.pname}</small></button>`; }).join('');
$('#diff-row').innerHTML = VS_DIFF.map(([d, n, s]) => `<button class="diff-opt" data-vd="${d}" aria-pressed="false"><b class="ol">${n}</b><small>${s}</small></button>`).join('');
function syncPrep() {
  const fac = facNow(), F = FACTIONS[fac], d = SAVE.vsDiff || 'normal';
  for (const b of document.querySelectorAll('[data-fac]')) b.setAttribute('aria-pressed', String(b.dataset.fac === fac));
  for (const b of document.querySelectorAll('[data-vd]')) b.setAttribute('aria-pressed', String(b.dataset.vd === d));
  const box = $('#prep-passive'); box.className = 'passive-box ' + F.kind; box.innerHTML = `${ICONS[F.icon]}<div><b class="ol">${F.passive}</b><span>${PASSIVES[fac].txt}</span></div>`;
}
for (const b of document.querySelectorAll('[data-fac]')) { drawArt(b.querySelector('canvas'), FACTIONS[b.dataset.fac].leader, 56, 44); b.onclick = () => { SAVE.fac = b.dataset.fac; saveGame(); play('select'); syncPrep(); setTagline(); drawTitleArt(); }; }
for (const b of document.querySelectorAll('[data-vd]')) b.onclick = () => { SAVE.vsDiff = b.dataset.vd; saveGame(); play('select'); syncPrep(); };
function openPrep(mode, lvl) {
  PREP.mode = mode; PREP.lvl = lvl || null; const info = $('#prep-info');
  if (mode === 'camp') {
    const W0 = WORLDS_TD[lvl.wi], st = starsOf(lvl.id), fr = lvl.boss ? ECON.camp.boss : ECON.camp.first;
    $('#prep-title').textContent = lvl.boss ? `JEFE DEL MUNDO ${lvl.wi + 1}` : `NIVEL ${lvl.id}`;
    info.innerHTML = `<b class="ol">${lvl.name}</b><br>Mundo ${lvl.wi + 1}: ${W0.name}. Rival: ${enemyLabel(W0.efac)}, ${lvl.waves} oleadas${lvl.boss ? ', con jefe y sus habilidades' : ''}.<br><span class="stars">${'★'.repeat(st)}<span style="color:#4a3866">${'★'.repeat(3 - st)}</span></span> Estrellas: ganar · con media base en pie · con la base casi intacta.<br><span class="rw">${st ? `Recompensa: ${ECON.camp.replay} de oro por repetirlo` : `Primera victoria: ${fr[0]} de oro y ${fr[1]} gemas`}${st < 3 ? ` · 3 estrellas: +${ECON.camp.stars3[0]} de oro y +${ECON.camp.stars3[1]} gemas` : ''}, y experiencia para tus cartas.</span>`;
  } else {
    $('#prep-title').textContent = 'MODO VS';
    info.innerHTML = `Contra un rival que lleva el juego, con una raza al azar. Cada uno defiende su campo y manda unidades al del otro: gana quien tumba la base rival.<br><span class="rw">Recompensa: ${ECON.vs.facil}, ${ECON.vs.normal} o ${ECON.vs.dificil} de oro según el rival si ganas (${ECON.vs.lose} si pierdes), y experiencia para tus cartas.</span>`;
  }
  $('#diff-label').hidden = $('#diff-row').hidden = mode !== 'vs';
  syncPrep(); updateWallets(); show('scr-prep'); fitText($('#prep-title'), 52, 26);
  for (const nb of document.querySelectorAll('#fac-grid .fac-opt b')) fitText(nb, 16, 10);
}
$('#btn-play').onclick = () => { play('select'); if (PREP.mode === 'vs') startVS(SAVE.vsDiff || 'normal'); else startLevel(PREP.lvl); };
$('#btn-prep-back').onclick = () => { play('select'); if (PREP.mode === 'camp') openCamp(); else showMenu(); };
$('#btn-camp').onclick = () => { play('select'); openCamp(); };
$('#btn-vs').onclick = () => { play('select'); openPrep('vs'); };
$('#btn-howto').onclick = () => { play('select'); stat('howto', 1); show('scr-howto'); };
$('#btn-howto-ok').onclick = () => { play('select'); showMenu(); };

/* ---------- pausa ---------- */
const PAUSE_QUOTES = { microblizz: ['Microblizz ya está pensando qué juego cerrar ahora.', 'El CEO aprovecha la pausa para subir los precios.', 'Los becarios no tienen pausa. Tú sí.'], phony: ['Phony te cobra la pausa en la próxima suscripción.', 'La PayStation sigue descargando una actualización.', 'Pausa disponible solo con conexión.'] };
function pauseGame() { if (G.screen !== 'play' || G.over || G.paused) return; G.paused = true; stat('pause', 1); $('#banner').classList.remove('show'); $('#pause-quote').textContent = pick(PAUSE_QUOTES[G.vs ? 'microblizz' : ownerOf(G.level)]); $('#scr-pause').hidden = false; }
$('#btn-pause').onclick = () => { play('select'); pauseGame(); };
$('#btn-resume').onclick = () => { G.paused = false; $('#scr-pause').hidden = true; play('select'); };
$('#btn-restart').onclick = () => { $('#scr-pause').hidden = true; play('select'); if (G.vs) startVS(G.vs.diff); else startLevel(G.level); };
$('#btn-quit').onclick = () => { play('select'); showMenu(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });

/* ---------- final de la partida ---------- */
function endScreen(o) {
  G.screen = 'result'; showScreen('scr-end'); $('#banner').classList.remove('show');
  const t = $('#end-title'); t.textContent = o.title; t.className = 'end-title ol-big ' + (o.win ? 'win' : 'lose'); fitText(t, 74, 34);
  $('#end-crowns').innerHTML = o.stars == null ? '' : [0, 1, 2].map(i => `<span class="${i < o.stars ? 'on' : 'off'}">${STAR_SVG}</span>`).join('');
  $('#end-sub').textContent = o.sub; $('#end-rewards').innerHTML = o.rw; $('#end-quote').textContent = o.quote;
  o.stats.forEach(([v, lab], i) => { $('#st-' + i).textContent = v; $('#st-l' + i).textContent = lab; });
  $('#btn-next').hidden = !o.next; $('#btn-next').onclick = () => { play('select'); o.next(); };
  $('#btn-again').onclick = () => { play('select'); o.again(); };
}
$('#btn-menu').onclick = () => { play('select'); showMenu(); };
function showResult(win, st, first) {
  const L = G.level, W0 = WORLDS_TD[L.wi], next = W0.levels[L.li + 1], nextWorld = WORLDS_TD[L.wi + 1], go = next || (nextWorld && nextWorld.levels[0]), Q = ownerOf(L) === 'phony' ? QUOTES_PH : QUOTES;
  let rw = G.rw; if (win && !next) rw = `<span class="rw-chip big ol">${nextWorld ? '¡MUNDO LIBERADO! SE ABRE ' + nextWorld.name.toUpperCase() : '¡CAMPAÑA TERMINADA!'}</span>` + rw;
  endScreen({ win, stars: win ? st : null, rw, title: win ? '¡VICTORIA!' : 'DERROTA',
    sub: win ? `${L.name}: ${st === 3 ? '¡3 estrellas!' : st + (st === 1 ? ' estrella' : ' estrellas') + ` (${FACTIONS[G.fac].end} acabó con ${Math.ceil(G.lives)} de vida)`}` : `Han tirado ${FACTIONS[G.fac].end} en la oleada ${G.wave} de ${G.waves}.`,
    quote: pick(Q[win ? 'p' : 'e']), stats: [[G.towers.length, 'torres en pie'], [G.kills, 'enemigos despedidos'], [`${G.wave}/${G.waves}`, 'oleadas']],
    next: win && go ? () => openPrep('camp', go) : null, again: () => startLevel(L) });
}
function showVsResult(win) {
  const V = G.vs, m = Math.floor(V.t / 60), s = String(Math.floor(V.t % 60)).padStart(2, '0');
  cierraRetos(win, { vs: true, vida: V.me.lives, camino: G.route.length });   // misiones y logros
  endScreen({ win, stars: null, rw: vsReward(win, V.diff) + passMatch(win), title: win ? '¡VICTORIA!' : 'DERROTA',
    sub: win ? `Has tirado la base de ${FAC_NAME(V.ai.fac)} en ${m}:${s}.` : `${capFirst(FAC_NAME(V.ai.fac))} han tirado ${FACTIONS[V.me.fac].end} en ${m}:${s}.`,
    quote: pick(QUOTES[win ? 'p' : 'e']), stats: [[V.me.sent, 'unidades enviadas'], [V.me.kills || 0, 'enemigos despedidos'], [V.me.income, 'ingresos finales']],
    next: null, again: () => startVS(V.diff) });
}

;
// Fans of TD · Lo que faltaba de las Opciones del original: música del menú, avisos en la caja, chapas, sangre,
// chat en directo y tutorial. Se engancha al motor desde fuera, sin tocar sus funciones.
'use strict';
if (SAVE.tut == null) SAVE.tut = { done: Object.keys(SAVE.stars || {}).length > 0 };   // quien ya ha ganado algún nivel no necesita la partida guiada

/* ---------- opciones ---------- */
const baseOptButtons = optButtons;
optButtons = function () {
  baseOptButtons();
  $('#btn-feed').textContent = SAVE.feed ? 'EN LA CAJA' : 'ENCIMA';
  $('#btn-badges').textContent = SAVE.noBadges ? 'NO' : 'SÍ'; $('#btn-blood').textContent = SAVE.blood ? 'SÍ' : 'NO'; $('#btn-chat').textContent = SAVE.chatOff ? 'NO' : 'SÍ';
};
const flip = (k, after) => () => { SAVE[k] = !SAVE[k]; saveGame(); play('select'); optButtons(); if (after) after(); };
$('#btn-feed').onclick = flip('feed'); $('#btn-badges').onclick = flip('noBadges'); $('#btn-blood').onclick = flip('blood'); $('#btn-chat').onclick = flip('chatOff', () => chatClear());
$('#btn-tut').onclick = () => { play('select'); SAVE.tut = { done: false }; saveGame(); showMenu(); toast('Tutorial reiniciado: entra en Campaña y juega el nivel 1-1', true); };

/* ---------- chat falso en directo (las frases son las del original: core/js/serie/frases.js) ---------- */
const chatSt = { t: 6, recent: [], low: false };
function chatSay(kind, extra) {
  if (SAVE.chatOff || G.screen !== 'play') return;
  const box = $('#chat'), lines = CHAT[kind]; if (!lines) return;
  let txt = pick(lines); for (let i = 0; i < 8 && chatSt.recent.includes(txt); i++) txt = pick(lines);   // sin repetir lo que acaba de salir
  chatSt.recent.push(txt); if (chatSt.recent.length > 10) chatSt.recent.shift();
  txt = txt.replace('{X}', extra || '').replace(/\{yo\}/g, CFG.cards[FACTIONS[G.fac].leader].name);   // aquí no hay nombre de jugador: el chat anima a tu líder
  const [nm, col] = pick(CHAT_USERS), d = document.createElement('div'); d.className = 'cl';
  d.innerHTML = `<b style="color:${col}">${nm}</b>: ${txt}`; box.appendChild(d);
  while (box.children.length > 4) box.removeChild(box.firstChild);
  setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 650); }, 6500);
}
function chatBurst(kind, n) { chatSay(kind); for (let i = 1; i < n; i++) setTimeout(() => chatSay(kind), 500 + i * 650 + Math.random() * 400); }
function chatClear() { $('#chat').innerHTML = ''; chatSt.t = 6; chatSt.low = false; }

/* ---------- avisos en la caja de abajo a la derecha ---------- */
const FEED = { list: [], max: 5, life: 5, h: '' };
function feedAdd(txt, color) {
  const now = performance.now() / 1000, same = FEED.list.find(f => f.txt === txt && now - f.t < 4);
  if (same) { same.n++; same.t = now; } else { FEED.list.push({ txt, color, n: 1, t: now, id: String(Math.random()) }); if (FEED.list.length > FEED.max) FEED.list.shift(); }
  feedDraw();
}
function feedDraw() {   // solo se vuelve a pintar si cambia algo (si no, la animación de entrada se repetiría sin parar)
  const el = $('#feed'), now = performance.now() / 1000, on = !!SAVE.feed && G.screen === 'play';
  if (el.hidden === on) el.hidden = !on;
  if (!on) { if (FEED.h) { FEED.list.length = 0; el.innerHTML = ''; FEED.h = ''; } return; }
  FEED.list = FEED.list.filter(f => now - f.t < FEED.life);
  const html = FEED.list.map(f => `<div class="fl" data-id="${f.id}"><i></i><span style="color:${f.color || '#fff6ea'}">${f.txt}</span>${f.n > 1 ? `<b>x${f.n}</b>` : ''}</div>`).join('');
  if (FEED.h !== html) { const old = new Set([...el.children].map(c => c.dataset.id)); el.innerHTML = html; FEED.h = html; for (const c of el.children) if (old.has(c.dataset.id)) c.style.animation = 'none'; }
  for (const c of el.children) { const f = FEED.list.find(x => x.id === c.dataset.id), out = !!f && now - f.t > FEED.life - 0.6; if (c.classList.contains('out') !== out) c.classList.toggle('out', out); }
}

/* ---------- tutorial: una partida guiada en el nivel 1-1 ---------- */
const TUT = [
  ['<b>Arrastra una carta</b> de abajo a una casilla del campo para poner tu primera torre. También puedes tocar la carta y luego la casilla.', () => G.towers.length >= 1],
  ['Cada torre <b>bloquea el paso</b>. Pon 2 más para que los enemigos den un rodeo: la línea de puntos es el camino que seguirán. Nunca puedes cerrarlo del todo.', () => G.towers.length >= 3],
  ['Pulsa <b>¡OLEADA!</b>, el botón rojo, para que salgan los robots de Microblizz.', () => G.wave >= 1],
  ['Cada baja te da CAOS. <b>Toca una torre</b> para mejorarla, o pon otra igual pegada a ella para fusionarlas.', () => !!G.sel || G.wave >= 3],
  ['¡Eso es todo! Aguanta todas las oleadas sin que caiga tu base. En el menú tienes el equipo, el gashapón y el modo VS.', () => G.wave >= (G.tutW || 99)],
];
function tutShow() {
  const el = $('#tut'), on = G.tut != null && G.screen === 'play' && !G.vs && !G.over;
  if (el.hidden === on) el.hidden = !on;
  if (!on) return;
  if (TUT[G.tut][1]()) { G.tut++; if (G.tut === TUT.length - 1) G.tutW = G.wave + 1; if (G.tut >= TUT.length) { tutEnd(true); return; } sfx('up'); }
  const html = `<span>${G.tut + 1}/${TUT.length}</span>${TUT[G.tut][0]}<button class="btn-link" id="tut-skip">Saltar tutorial</button>`;
  if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; $('#tut-skip').onclick = () => tutEnd(false); }
}
function tutEnd(done) { G.tut = null; $('#tut').hidden = true; SAVE.tut = { done: true }; saveGame(); if (done) toast('¡Tutorial completado! Ya sabes lo básico. ¡A por Microblizz!', true); }

/* ---------- enganches al motor ---------- */
const base = { startLevel, startVS, hud, finish, spawnFoe, build, showScreen };
startLevel = function (L) { base.startLevel(L); G.tut = L.id === '1-1' && !SAVE.tut.done ? 0 : null; chatClear(); chatBurst('start', 2); tutShow(); };
startVS = function (d) { base.startVS(d); G.tut = null; chatClear(); chatBurst('start', 2); };
hud = function () {   // el motor lo llama 10 veces por segundo durante la partida
  base.hud(); feedDraw(); tutShow();
  if (G.paused || G.over) return;
  chatSt.t -= 0.1; if (chatSt.t <= 0) { chatSay('idle'); chatSt.t = rand(5, 10); }
  if (!chatSt.low && G.lives < TD.baseHp * 0.3) { chatSt.low = true; chatSay('baseLowP'); }
};
finish = function (win) { if (!G.over) chatBurst((G.vs ? G.vsCur === 'ai' : win) ? 'win' : 'lose', 2); base.finish(win); };
spawnFoe = function (k, at, hpMul) { const f = base.spawnFoe(k, at, hpMul); if (FOES[k].boss) chatBurst('boss', 2); return f; };
build = function (k, c, r) { const ok = base.build(k, c, r); if (ok && TOWERS[G.fac][k].leader && !(G.vs && G.vsCur === 'ai')) chatSay('leader'); return ok; };
showScreen = function (id) { base.showScreen(id); if (id !== null) { $('#tut').hidden = true; $('#feed').hidden = true; $('#chat').innerHTML = ''; } };

// todo cargado: arranca el juego
boot();
