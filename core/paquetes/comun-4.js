// Fans Of · paquete core/paquetes/comun-4.js (construir, ADR 276): 12 archivos; la tabla de líneas va en core/paquetes/comun-4.js.lineas.json
// Fans Of · PANTALLAS: lo que usan todas las pantallas de fuera de la partida.
// Cambiar de pantalla, la cartera (oro y gemas), subir cartas de nivel, el retrato de una carta, la ventana de confirmación,
// el aviso de abajo y los puntos rojos del menú.
//
// Cada juego dice:
//   enPartida()        true mientras se está jugando (el aviso sale entonces en otro sitio)
//   goHome()           volver al menú principal (lo llaman las flechas de volver)
//   isUnlocked(fac)    si el jugador tiene ya esa facción
// y puede enganchar: 'pantalla' (id) al abrir una · 'insignias' al repasar los puntos rojos del menú.
'use strict';
/* ---------- cambiar de pantalla ---------- */
function show(id) { for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; fire('pantalla', id); const h = document.querySelector('#' + id + ' .scr-head .h2'); if (h) fitText(h, 38, 20); }
function hideScreens() { for (const s of document.querySelectorAll('.screen')) s.hidden = true; }
for (const b of document.querySelectorAll('[data-back]')) b.addEventListener('click', () => { play('select'); goHome(); });
/* ---------- el retrato de una carta: cuántas figuras salen y cómo se encuadra cada personaje ---------- */
// encuadre de cada personaje: [desplazamiento a los lados (fracción del ancho), altura]
const ART_FIT = { fox: [0.04, 0.92], junkcoon: [-0.04, 0.92], necrolord: [-0.06, 1], skullknight: [-0.05, 1], stitchbrute: [-0.05, 1], mechavaca: [0, 1], bunny: [0, 1],
  twitchking: [-0.06, 1], hypetrain: [-0.04, 0.86], banhammer: [-0.1, 0.98], viralbot: [-0.03, 0.92], snackmom: [-0.06, 0.94], hypebeast: [-0.03, 0.92],
  epicchampion: [-0.04, 1], minotaur: [-0.06, 1], thundergod: [-0.04, 0.98], shieldmaiden: [-0.05, 0.96], cupidarcher: [-0.04, 0.92], medusa: [0, 0.96],
  cybermarine: [-0.1, 1], siegemech: [-0.08, 1], neonsniper: [-0.12, 0.9], cyberninja: [-0.06, 0.92], techdroid: [0, 0.9], hackerkid: [-0.06, 0.92],
  memelord: [-0.06, 1], chonkcat: [0, 1], trollbot: [-0.06, 0.96], stonks: [-0.08, 0.96], synthcat: [-0.04, 0.92], gifblaster: [-0.06, 0.92],
  progamer: [-0.06, 1], recreativa: [0, 1], ragequitter: [0.03, 0.96], coleccionista: [0.02, 0.94], modder: [-0.04, 0.94], speedrunner: [0.02, 0.92],
  vikingo: [-0.02, 1], titanbeta: [0, 1], rockracer: [0, 0.78], ghostagent: [-0.12, 0.92], retromarine: [-0.07, 0.94],
  directora: [-0.05, 1], kaiju: [0.08, 1], heroe: [0, 0.94], detective: [-0.07, 0.94], spoiler: [-0.06, 0.94], doble: [0, 0.92] };
function drawArt(cv, key, LW, LH) {
  const R2 = 3; cv.width = LW * R2; cv.height = LH * R2; const x = cv.getContext('2d'); x.setTransform(R2, 0, 0, R2, 0, 0); x.clearRect(0, 0, LW, LH);
  x.fillStyle = 'rgba(20,10,30,.25)'; x.beginPath(); x.ellipse(LW / 2, LH - 4, LW * 0.32, Math.max(2, LH * 0.08), 0, 0, Math.PI * 2); x.fill();
  const h = LH - 8, n = Math.min(3, (CFG.cards[key] && CFG.cards[key].count) || 1);
  if (n === 2) { drawVector(x, key, LW / 2 - LW * 0.15, LH - 4, h * 0.74, 1); drawVector(x, key, LW / 2 + LW * 0.15, LH - 2, h * 0.8, -1); }
  else if (n === 3) { const hs = key === 'skeleton' ? 0.82 : 0.66; drawVector(x, key, LW / 2 - LW * 0.24, LH - 5, h * hs, 1); drawVector(x, key, LW / 2 + LW * 0.24, LH - 5, h * hs, -1); drawVector(x, key, LW / 2, LH - 2, h * (hs + 0.1), 1); }
  else { const f = ART_FIT[key] || [0, 0.92]; drawVector(x, key, LW / 2 + f[0] * LW, LH - 3, h * f[1], 1); }
}
/* ---------- cartera ---------- */
const RAR_ORDER = { mythic: -1, legendary: 0, epic: 1, rare: 2, common: 3, basic: 4 };
function updateWallets() {
  for (const w of document.querySelectorAll('[data-wallet]')) w.innerHTML = `<button class="wal" data-wal="gold" aria-label="Oro: ${fmt(SAVE.gold)}. Comprar más">${COIN_SVG}${fmt(SAVE.gold)}<i class="wal-plus ol">+</i></button><button class="wal" data-wal="gems" aria-label="Gemas: ${fmt(SAVE.gems)}. Comprar más">${GEM_SVG}${fmt(SAVE.gems)}<i class="wal-plus ol">+</i></button>${typeof ENERGIA !== 'undefined' ? ENERGIA.botonMonedero() : ''}`;
  updateBadges();
}
document.addEventListener('click', e => { const w = e.target.closest && e.target.closest('[data-wal]'); if (!w) return; play('select'); openShop(w.dataset.wal); });
/* ---------- niveles: cada carta sube con la experiencia que gana jugando y oro ---------- */
const needXp = l => ECON.xpNeed[l] || 0, lvlCost = l => ECON.goldCost[l] || 0;
const canLevel = k => { const us = uSave(k); return us.lvl < ECON.maxLvl && us.xp >= needXp(us.lvl); };
function levelUp(k, alAcabar) {   // alAcabar: se llama cuando ya ha subido (con servidor tarda un momento)
  if (!canLevel(k)) return false;
  const us = uSave(k), cost = lvlCost(us.lvl);
  if (SAVE.gold < cost) { toast(`Te falta oro: ${fmt(cost - SAVE.gold)} más`); play('deny'); return false; }
  const hecho = () => { missionEvent('lvlup', 1); saveGame(); play('levelup'); toast(`¡${CFG.cards[k].name} sube a nivel ${us.lvl}!`); if (alAcabar) alAcabar(); };
  if (!ECO.servidor('economia')) { ECO.gastar('mejorar-carta', { gold: cost }); us.xp -= needXp(us.lvl); us.lvl++; hecho(); return true; }
  ECO.mejorar(k, us.xp).then(r => { us.xp -= r.xp_gastada; us.lvl = r.nivel; hecho(); }).catch(e => { play('deny'); toast(ECO.errorTexto(e)); });
  return true;
}
/* ---------- ventana de confirmación ---------- */
function confirmBox(title, html, okTxt, onOk, noTxt) {
  $('#cf-title').textContent = title; $('#cf-body').innerHTML = html;
  $('#cf-btns').innerHTML = okTxt ? `<button class="btn-ghost ol btn-ok" id="cf-ok">${okTxt}</button><button class="btn-ghost ol" id="cf-no">MEJOR NO</button>` : `<button class="btn-ghost ol" id="cf-no">${noTxt || 'VAYA'}</button>`;
  $('#scr-confirm').hidden = false;
  const close = () => { $('#scr-confirm').hidden = true; };
  $('#cf-no').onclick = () => { play('select'); close(); };
  if (okTxt) $('#cf-ok').onclick = () => { close(); onOk(); };
}
/* ---------- el aviso de abajo ---------- */
let toastTimer = null;
function toast(msg, good) { const t = $('#toast'); t.textContent = msg; t.classList.toggle('good', !!good); t.classList.toggle('menu', !enPartida()); t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400); }
/* ---------- los puntos rojos del menú: hay algo que hacer en esa pantalla ---------- */
function updateBadges() {
  $('#coll-badge').hidden = !FACTION_ORDER.some(f => isUnlocked(f) && [FACTIONS[f].leader, ...FACTIONS[f].units].some(k => canLevel(k) && SAVE.gold >= lvlCost(uSave(k).lvl)));
  $('#shop-badge').hidden = !giftReady();
  const t = SAVE.tickets || 0; $('#gacha-badge').hidden = !t;
  $('#feat-gacha').textContent = t ? `¡${t} ${t > 1 ? 'tiradas gratis' : 'tirada gratis'}!` : 'Tira x1, x10 o x50';
  $('#feat-shop').textContent = giftReady() ? '¡Regalo diario gratis!' : 'Oro, gemas y ofertas';
  retosBadges();   // misiones, logros, pase y el botón del perfil
  fire('insignias');
}

;
// Fans Of · COLECCIÓN: las cartas de cada facción, su nivel y lo que llevan puesto.
// Cualquier carta lleva una habilidad; el líder lleva además arma, cabeza y accesorio (SAVE.equip[facción]), y una misma copia
// la pueden llevar varios líderes a la vez.
//
// Cada juego dice:
//   effStats(k, fac)   los números de la carta con lo que lleva: { boosts: ['+10 % de daño', …], … }
//   cardStats(k, es)   la línea de números que se enseña · cardDesc(k) su descripción · passiveText(fac) qué hace la pasiva
// y puede enganchar: 'coleccion.arriba' (fac) y 'coleccion.abajo' (fac, bloqueada) para añadir filas · 'coleccion.nombre' (k) junto al nombre
//   'coleccion.lista' (lista) cuando ya está pintada · 'coleccion.abrir' al entrar desde el menú · 'equipar' (tipo) al ponerle algo a una carta.
'use strict';
const misFacciones = () => FACTION_ORDER.filter(isUnlocked);   // las facciones que ya tiene el jugador
let collFac = null;
function buildColl() {
  if (!collFac) collFac = facNow();
  const F = FACTIONS[collFac], lock = !isUnlocked(collFac);
  $('#coll-tabs').innerHTML = FACTION_ORDER.map(f => `<button class="fac-tab${isUnlocked(f) ? '' : ' locked'}" data-cf="${f}" aria-pressed="${f === collFac}" style="--fc:${FAC_COLOR[f]}" aria-label="${FACTIONS[f].name}"><canvas></canvas></button>`).join('');
  for (const b of $('#coll-tabs').children) { drawArt(b.querySelector('canvas'), FACTIONS[b.dataset.cf].leader, 48, 36); b.onclick = () => { collFac = b.dataset.cf; play('select'); buildColl(); }; }
  const box = $('#passive-box'); box.className = 'passive-box ' + F.kind;
  box.innerHTML = ICONS[F.icon] + `<div><b class="ol">${F.name.toUpperCase()} · ${F.passive}</b><span>${lock ? (typeof bloqueadaTexto === 'function' ? bloqueadaTexto(collFac) : 'Bloqueada: libera su mundo en la campaña (o activa el modo pruebas en Opciones).') : passiveText(collFac)}</span></div>`;
  const list = $('#coll-list');
  const deckBar = lock ? '' : fire('coleccion.arriba', collFac);
  list.innerHTML = deckBar + (lock ? '' : '<p class="coll-hint">Toca las <b>ranuras</b> de cada carta para equipar: <b>habilidades</b> en todas y <b>objetos</b> (arma, cabeza y accesorio) solo en el líder. Salen en el <b>Gashapón</b>. El número rojo dice cuántas tienes sin usar.</p>') + [F.leader, ...F.units].map(k => collRow(k, lock)).join('') + fire('coleccion.abajo', collFac, lock);
  for (const cv of list.querySelectorAll('canvas[data-k]')) drawArt(cv, cv.dataset.k, 62, 54);
  list.querySelectorAll('[data-up]').forEach(b => { b.onclick = () => { levelUp(b.dataset.up, () => { updateWallets(); buildColl(); }); }; });
  // v0.9.19: si la ranura ya lleva algo, se abre su ficha (volver a tirar, bloquear, cambiar…); si está vacía, la lista para elegir
  list.querySelectorAll('[data-ab]').forEach(b => { b.onclick = () => { const k = b.dataset.ab, u = SAVE.abEquip[k]; if (invGet(u)) openItem(u, { kind: 'ab', key: k }); else openPick('ab', k); }; });
  list.querySelectorAll('[data-eq]').forEach(b => { b.onclick = () => { const k = b.dataset.eq, u = (SAVE.equip[collFac] || {})[k]; if (invGet(u)) openItem(u, { kind: 'eq', key: k }); else openPick('eq', k); }; });
  fire('coleccion.lista', list);
  const ea = list.querySelector('[data-eqall]'); if (ea) ea.onclick = () => { play('select'); equipAll(collFac); };
}
function collRow(k, lock) {
  const c = CFG.cards[k], us = uSave(k), max = us.lvl >= ECON.maxLvl, need = needXp(us.lvl);
  const ready = !max && us.xp >= need, cost = lvlCost(us.lvl), pct = max ? 100 : Math.min(100, (us.xp / need) * 100);
  const es = effStats(k, collFac), bst = es.boosts.length ? `<span class="boost">Con su habilidad${isLeader(k) ? ' y su equipo' : ''}: ${es.boosts.join(', ')}</span>` : '';
  const stats = cardStats(k, es) + bst;   // la línea de números de la carta la escribe cada juego
  const worn = wornSet();
  let slots = slotTile('ab', k, invGet(SAVE.abEquip[k]), lock, 'HABILIDAD', worn);
  if (isLeader(k)) { const E = SAVE.equip[collFac] || {}; for (const sl in SLOTS) slots += slotTile('eq', sl, invGet(E[sl]), lock, SLOTS[sl].toUpperCase(), worn); }
  const btn = max ? '<button class="btn-up max" disabled>NV MÁX</button>' : `<button class="btn-up" data-up="${k}" ${ready && !lock ? '' : 'disabled'}>SUBIR<small>${COIN_SVG}${fmt(cost)}</small></button>`;
  const allBtn = isLeader(k) && !lock && Object.keys(SAVE.equip[collFac] || {}).length && misFacciones().length > 1 ? '<button class="btn-eqall" data-eqall="1">PONER ESTE EQUIPO A TODOS LOS LÍDERES</button>' : '';
  return `<div class="coll-row" data-rarity="${c.rarity}"><canvas data-k="${k}"></canvas><div><div class="coll-name ol">${c.name}<em>Nv ${us.lvl}</em>${fire('coleccion.nombre', k)}</div><div class="deck-desc">${cardDesc(k)}</div><div class="xpbar"><i style="width:${pct}%"></i><span>${max ? 'NIVEL MÁXIMO' : `${fmt(us.xp)} / ${fmt(need)} XP`}</span></div><div class="deck-stats">${stats}</div></div>${btn}<div class="slots${isLeader(k) ? '' : ' one'}">${slots}</div>${allBtn}</div>`;
}
// v0.9.9: ranuras grandes. Vacías con borde punteado y un número rojo si tienes copias sin usar para esa ranura
function wornSet() { const w = new Set(Object.values(SAVE.abEquip)); for (const f in SAVE.equip) for (const sl in SAVE.equip[f]) w.add(SAVE.equip[f][sl]); return w; }
function slotTile(kind, key, it, lock, label, worn) {
  const D = it && defOf(it), attr = kind === 'ab' ? `data-ab="${key}"` : `data-eq="${key}"`, dis = lock ? 'disabled' : '';
  if (!D) {
    const n = kind === 'ab' ? SAVE.inv.filter(x => x.k === 'ab' && !worn.has(x.u)).length : SAVE.inv.filter(x => x.k === 'eq' && ITEMS[x.id] && ITEMS[x.id].slot === key && fitsFac(x.id, collFac)).length;
    const ic = kind === 'ab' ? '<span class="sl-plus">+</span>' : SLOT_SVG[key];
    return `<button class="slot" ${attr} ${dis} aria-label="${label}: vacía. Toca para equipar"><span class="sl-ic">${ic}</span><span class="sl-txt"><span class="sl-lbl ol">${label}</span><span class="sl-name">${n ? 'Toca para equipar' : 'Vacía · sale en el gashapón'}</span></span>${n && !lock ? `<span class="sl-n ol">${n}</span>` : ''}</button>`;
  }
  const R = RARITY[D.rar], T = QTIERS[tierOf(avgQ(it))];
  return `<button class="slot full" ${attr} ${dis} data-rar="${D.rar}" style="--qc:${R[1]};--rc2:${R[2]}" aria-label="${label}: ${D.name}, calidad ${T.name}. Toca para cambiar"><span class="sl-ic"${miniFondo(D.rar)}>${miniIcono(it.k, it.id)}</span><span class="sl-txt"><span class="sl-lbl ol">${label}</span><span class="sl-name">${D.name}</span><span class="sl-q">${qStars(T)}</span></span></button>`;
}
function descOf(it) {
  const D = defOf(it), S = statsOf(it), V = valsOf(it); let t = D.desc + (it.k === 'eq' && D.fac ? ` <i class="wn">Solo para ${CFG.cards[FACTIONS[D.fac].leader].name}.</i>` : '');
  S.forEach((st, i) => { t = t.replace(i === 0 && t.includes('{v}') ? '{v}' : '{' + i + '}', `<b class="sv">${fmtV(V[i])}</b>`); });
  return tr(t);   // entera, con las cifras ya puestas: así encaja con la frase del diccionario y no se traduce a trozos
}
const rangeTxt = it => { const S = statsOf(it); return (S.length > 1 ? 'Rangos: ' : 'Rango: ') + S.map(st => `${fmtV(rnd(st.c * 0.5, st.dec))}–${fmtV(rnd(st.c * 1.5, st.dec))}`).join(' · '); };
const qBadge = (it, big) => { const q = avgQ(it), T = QTIERS[tierOf(q)]; return `<span class="qbadge" style="--qc:${T.col}"><span class="qst">${qStars(T)}</span> ${big ? 'CALIDAD ' + T.name.toUpperCase() : T.name} · ${Math.round(q * 100)} %</span>`; };
const sortInv = (a, b) => RAR_ORDER[defOf(a).rar] - RAR_ORDER[defOf(b).rar] || defOf(a).name.localeCompare(defOf(b).name) || avgQ(b) - avgQ(a);
function wearer(it) {   // nombre de la carta que lo lleva puesto (o null)
  if (it.k === 'ab') { for (const k in SAVE.abEquip) if (SAVE.abEquip[k] === it.u) return CFG.cards[k] ? CFG.cards[k].name : k; return null; }
  const ws = []; for (const f in SAVE.equip) for (const sl in SAVE.equip[f]) if (SAVE.equip[f][sl] === it.u && FACTIONS[f]) ws.push(CFG.cards[FACTIONS[f].leader].name);
  if (!ws.length) return null; if (ws.length > 2 && ws.length >= misFacciones().length) return 'todos tus líderes';   // v0.9.15: un objeto lo pueden llevar varios líderes
  return ws.length === 1 ? ws[0] : ws.length === 2 ? ws.join(' y ') : `${ws[0]} y ${ws.length - 1} más`;
}
function unequip(it) {
  if (it.k === 'ab') { for (const k in SAVE.abEquip) if (SAVE.abEquip[k] === it.u) delete SAVE.abEquip[k]; }
  else for (const f in SAVE.equip) for (const sl in SAVE.equip[f]) if (SAVE.equip[f][sl] === it.u) delete SAVE.equip[f][sl];
}
function pickRowHtml(it, sel) {
  const D = defOf(it), R = RARITY[D.rar], w = wearer(it);
  return `<button class="pick-opt" data-id="${it.u}" data-rar="${D.rar}" aria-pressed="${sel === it.u}" style="--rc:${R[2]}"><span class="ic"${miniFondo(D.rar)}>${miniIcono(it.k, it.id)}</span><span><span class="inv-top"><b class="ol">${D.name}</b>${qBadge(it)}</span><span class="pk-desc">${descOf(it)}${w ? ` <i class="wn">Lo lleva ${w}.</i>` : ''}</span></span></button>`;
}
// ventana con una lista para elegir (sirve para Colección y para el Inventario)
function openList(title, html, onChoose) {
  $('#pick-title').textContent = title; const list = $('#pick-list'); list.innerHTML = html;
  list.querySelectorAll('.pick-opt').forEach(b => { b.onclick = () => { $('#scr-pick').hidden = true; onChoose(b.dataset.id); }; });
  const g = list.querySelector('[data-goto]'); if (g) g.onclick = () => { $('#scr-pick').hidden = true; gachaTab = g.dataset.goto; play('select'); updateWallets(); openGacha(); };
  for (const cv of list.querySelectorAll('canvas[data-art]')) drawArt(cv, cv.dataset.art, 44, 36);
  $('#scr-pick').hidden = false; list.scrollTop = 0;
}
let pickCtx = null;
function openPick(kind, key) {
  let html = '', owned, sel, title;
  if (kind === 'ab') {
    title = 'Habilidad para ' + CFG.cards[key].name; sel = SAVE.abEquip[key];
    owned = SAVE.inv.filter(it => it.k === 'ab' && ABILITIES[it.id]);
  } else {
    title = SLOTS[key] + ' para ' + CFG.cards[FACTIONS[collFac].leader].name; sel = (SAVE.equip[collFac] || {})[key];
    owned = SAVE.inv.filter(it => it.k === 'eq' && ITEMS[it.id] && ITEMS[it.id].slot === key && fitsFac(it.id, collFac));
  }
  if (sel) html += `<button class="pick-opt" data-id="" style="--rc:#3e2363"><span class="ic" style="background:#cdb9ea">✕</span><span><b class="ol">${kind === 'ab' ? 'Quitar habilidad' : 'Quitar objeto'}</b></span></button>`;
  if (!owned.length) html += `<p class="deck-sub">${kind === 'ab' ? 'Aún no tienes habilidades.' : 'Aún no tienes objetos de este tipo.'} Salen en el gashapón${kind === 'ab' ? '' : ' de equipo'}: cada tirada cuesta ${ECON.pull} gemas.</p><button class="btn-ghost ol" data-goto="${kind}">IR AL GASHAPÓN</button>`;
  html += owned.sort(sortInv).map(it => pickRowHtml(it, sel)).join('');
  pickCtx = { kind, key };
  openList(title, html, uid => chooseFor(kind, key, uid));
}
function chooseFor(kind, key, uid) {
  const it = invGet(uid);
  if (it && kind === 'ab') unequip(it);   // v0.9.15: el equipo se comparte entre líderes; las habilidades no
  if (kind === 'ab') { if (it) SAVE.abEquip[key] = uid; else delete SAVE.abEquip[key]; }
  else { SAVE.equip[collFac] = SAVE.equip[collFac] || {}; if (it) SAVE.equip[collFac][key] = uid; else delete SAVE.equip[collFac][key]; }
  if (it) fire('equipar', kind);
  saveGame(); play('select'); buildColl();
}
/* ---------- equipo compartido: lo que lleva un líder, para todos ---------- */
function equipAll(f) {
  const E = SAVE.equip[f] || {}, facs = misFacciones().filter(g => g !== f);
  const names = Object.keys(SLOTS).filter(sl => invGet(E[sl])).map(sl => ITEMS[invGet(E[sl]).id].name);
  confirmBox('EQUIPO PARA TODOS', `¿Poner <b>${names.join(', ')}</b> a tus otros ${facs.length} líderes?<small>El equipo se comparte: una copia la pueden llevar todos a la vez. Los objetos de facción solo se los pone su líder.</small>`, 'PONER A TODOS', () => {
    let n = 0;
    for (const g of facs) for (const sl in SLOTS) { const it = invGet(E[sl]); if (it && fitsFac(it.id, g)) { SAVE.equip[g] = SAVE.equip[g] || {}; SAVE.equip[g][sl] = it.u; n++; } }
    stat('eqall', 1); saveGame(); play('levelup'); buildColl(); toast(`Hecho: ${facs.length} líderes equipados`);
  });
}

;
// Fans Of · BIBLIOTECA: todas las habilidades y objetos que reparte el juego, con los que ya tienes y los que te faltan.
// Lee el catálogo de cada juego (ABILITIES e ITEMS, con su nombre, rareza e icono de la serie) y la partida (SAVE.inv).
// Solo enseña: equipar, despedir o volver a sortear se sigue haciendo en Colección e Inventario.
//
// Cada juego pone en su página la pantalla #scr-bib (con #bib-tabs, #bib-filtros, #bib-sub y #bib-list) y un botón que llama a openBib().
'use strict';
let bibTab = 'ab', bibFiltro = 'todo';   // qué se ve: habilidades u objetos · todo, lo que tienes o lo que te falta
const BIB_FILTROS = { todo: 'Todo', tengo: 'Lo tengo', falta: 'Me falta' };
function openBib() { show('scr-bib'); buildBib(); }
// cuántas copias tienes de cada uno y si alguna la lleva puesta una carta
function bibCopias(kind, id) { return SAVE.inv.filter(it => it.k === kind && it.id === id); }
// el texto de lo que hace, con su valor central (cada copia sale con más o menos según su calidad)
function bibDesc(D) {
  const S = statsOf({ k: D.k, id: D.id }); let t = D.desc;
  S.forEach((st, i) => { t = t.replace(i === 0 && t.includes('{v}') ? '{v}' : '{' + i + '}', `<b class="sv">${fmtV(st.c)}</b>`); });
  return tr(t);   // entera, con las cifras ya puestas: así encaja con la frase del diccionario y no se traduce a trozos
}
function bibLista() {
  const DB = bibTab === 'ab' ? ABILITIES : ITEMS;
  return Object.keys(DB).filter(id => enCatalogo(DB, id)).map(id => Object.assign({ k: bibTab, id }, DB[id], { copias: bibCopias(bibTab, id) }))
    .sort((a, b) => RAR_ORDER[a.rar] - RAR_ORDER[b.rar] || a.name.localeCompare(b.name));
}
function buildBib() {
  const todos = bibLista(), tengo = todos.filter(D => D.copias.length).length;
  $('#bib-tabs').innerHTML = `<button class="tab ol" data-bt="ab" aria-pressed="${bibTab === 'ab'}">Habilidades</button><button class="tab ol" data-bt="eq" aria-pressed="${bibTab === 'eq'}">Objetos</button>`;
  $('#bib-tabs').querySelectorAll('[data-bt]').forEach(b => { b.onclick = () => { bibTab = b.dataset.bt; play('select'); buildBib(); }; });
  $('#bib-filtros').innerHTML = Object.keys(BIB_FILTROS).map(f => `<button class="chip-btn" data-bf="${f}" aria-pressed="${bibFiltro === f}">${BIB_FILTROS[f]}</button>`).join('');
  $('#bib-filtros').querySelectorAll('[data-bf]').forEach(b => { b.onclick = () => { bibFiltro = b.dataset.bf; play('select'); buildBib(); }; });
  $('#bib-sub').textContent = bibTab === 'ab' ? `Tienes ${tengo} de ${todos.length} habilidades. Toca una para ver qué hace.` : `Tienes ${tengo} de ${todos.length} objetos. Toca uno para ver qué hace.`;
  const vista = todos.filter(D => bibFiltro === 'todo' || (bibFiltro === 'tengo') === !!D.copias.length);
  const list = $('#bib-list');
  const miticas = bibFiltro === 'tengo' ? '' : bibMiticas();   // v0.9.63: las míticas aún no existen, pero ya se dejan ver (tapadas)
  list.innerHTML = vista.length || miticas ? `<div class="bib-grid">${miticas}${vista.map(bibCarta).join('')}</div>` : `<p class="deck-sub">${bibFiltro === 'tengo' ? 'Aún no tienes ninguno: salen en el gashapón.' : '¡Lo tienes todo!'}</p>`;
  list.querySelectorAll('[data-bid]').forEach(b => { b.onclick = () => { play('select'); bibFicha(b.dataset.bid); }; });
  list.querySelectorAll('[data-mitica]').forEach(b => { b.onclick = () => { play('select'); bibMitica(); }; });
  list.scrollTop = 0;
}
/* ---------- v0.9.63: MÍTICAS TAPADAS · la rareza roja aún no tiene nada; saldrá en eventos y torneos ---------- */
const BIB_MITICAS = 3;
function bibMiticas() {
  const R = RARITY.mythic; let h = '';
  for (let i = 0; i < BIB_MITICAS; i++) h += `<button class="bib-card mitica" data-mitica="${i}" data-rar="mythic" style="--rc:${R[2]}" aria-label="${R[0]}: próximamente">`
    + `<span class="bib-ic" style="background:${R[1]}">??</span><b class="bib-name ol">???</b><span class="bib-rar">${R[0]}</span><span class="bib-lock">PRÓXIMAMENTE</span></button>`;
  return h;
}
function bibMitica() {
  const R = RARITY.mythic;
  let html = `<div class="bib-ficha" style="--rc:${R[2]}"><span class="bib-ic big" style="background:${R[1]}">??</span><div><b class="ol">???</b><span class="bib-rar">${R[0]} · Próximamente</span></div></div>`;
  html += '<p class="bib-txt">Algo rojo, brillante y carísimo se está cocinando en las oficinas de Microblizz.</p>';
  html += '<p class="bib-txt">Las cosas <b>míticas</b> llegarán como premio de <b>eventos y torneos</b>. No salen en el gashapón… de momento.</p>';
  html += '<p class="bib-rango">El departamento de monetización todavía está decidiendo el precio. Han pedido una sala más grande.</p>';
  openList('MÍTICA', html, () => {});
}
function bibIcono(D) { return miniIcono(D.k, D.id); }
function bibCarta(D) {
  const R = RARITY[D.rar], n = D.copias.length;
  const etiqueta = D.pass ? 'Del pase' : D.fac && D.k === 'eq' ? 'Solo ' + CFG.cards[FACTIONS[D.fac].leader].name : D.k === 'eq' ? SLOTS[D.slot] : '';
  return `<button class="bib-card${n ? '' : ' falta'}" data-bid="${D.id}" data-rar="${D.rar}" style="--rc:${R[2]}" aria-label="${D.name}: ${n ? n + ' copias' : 'te falta'}">`
    + `<span class="bib-ic"${miniFondo(D.rar)}>${bibIcono(D)}</span>`
    + `<b class="bib-name ol">${D.name}</b><span class="bib-rar">${R[0]}${etiqueta ? ' · ' + etiqueta : ''}</span>`
    + (n ? `<span class="bib-n ol">x${n}</span>` : '<span class="bib-lock">TE FALTA</span>') + '</button>';
}
function bibFicha(id) {
  const D = Object.assign({ k: bibTab, id }, (bibTab === 'ab' ? ABILITIES : ITEMS)[id]), R = RARITY[D.rar], copias = bibCopias(bibTab, id);
  const rango = statsOf({ k: D.k, id }).map(st => `${fmtV(rnd(st.c * 0.5, st.dec))}–${fmtV(rnd(st.c * 1.5, st.dec))}`).join(' · ');
  let html = `<div class="bib-ficha" style="--rc:${R[2]}"><span class="bib-ic big"${miniFondo(D.rar)}>${bibIcono(D)}</span><div><b class="ol">${D.name}</b><span class="bib-rar">${R[0]}${D.k === 'eq' ? ' · ' + SLOTS[D.slot] : ''}</span></div></div>`;
  html += `<p class="bib-txt">${bibDesc(D)}${D.k === 'eq' && D.fac ? ` <i class="wn">Solo para ${CFG.cards[FACTIONS[D.fac].leader].name}.</i>` : ''}</p>`;
  html += `<p class="bib-rango">Según la calidad de la copia: <b>${rango}</b></p>`;
  if (copias.length) {
    html += `<p class="bib-txt"><b class="sv">Tienes ${copias.length} ${copias.length > 1 ? 'copias' : 'copia'}.</b></p>`;
    html += copias.sort((a, b) => avgQ(b) - avgQ(a)).map(it => { const w = wearer(it); return `<p class="bib-copia">${qBadge(it)}${w ? ` <i class="wn">Lo lleva ${w}.</i>` : ' <i>Sin usar</i>'}</p>`; }).join('');
  } else if (D.pass) html += '<p class="bib-txt">Te falta. Es un premio del <b>pase</b>: no sale en el gashapón.</p>';
  else html += `<p class="bib-txt">Te falta. Sale en el <b>gashapón</b>.</p><button class="btn-ghost ol" data-goto="${D.k}">IR AL GASHAPÓN</button>`;
  openList(D.k === 'ab' ? 'HABILIDAD' : 'OBJETO', html, () => {});
}

;
// Fans Of · INVENTARIO: todas tus copias de habilidades y objetos, cada una con su calidad.
// Filtros y orden, la ficha de una copia (equipar, bloquear, despedir por oro, volver a sortear sus números) y el despido masivo.
'use strict';
let invTab = 'ab', invFilter = 'all', invSort = 'q', itemCur = null;
const INV_FILTERS = { ab: [['all', 'Todas'], ['basic', 'Comunes'], ['common', 'Poco comunes'], ['rare', 'Raras'], ['epic', 'Épicas'], ['legendary', 'Legendarias']], eq: [['all', 'Todo'], ['weapon', 'Armas'], ['head', 'Cabeza'], ['acc', 'Accesorios']] };
const INV_SORTS = { q: 'calidad', rar: 'rareza', name: 'nombre' };
const scrapValue = it => Math.round(ECON.scrap[defOf(it).rar] * [1, 1.5, 2, 3, 5][tierOf(avgQ(it))]);
const canScrap = it => !it.lock && !wearer(it) && !defOf(it).pass;
// despido masivo: copias Becario y Junior que nadie lleva, sin bloquear, y nunca tu mejor copia de cada una
const massList = () => SAVE.inv.filter(it => it.k === invTab && canScrap(it) && tierOf(avgQ(it)) <= 1 && bestCopy(it.k, it.id) !== it);
function openInv(tab) { if (tab) invTab = tab; invFilter = 'all'; updateWallets(); show('scr-inv'); buildInv(); $('#inv-list').scrollTop = 0; }
function buildInv() {
  for (const b of document.querySelectorAll('[data-it]')) b.setAttribute('aria-pressed', String(b.dataset.it === invTab));
  $('#inv-filters').innerHTML = INV_FILTERS[invTab].map(([v, l]) => `<button class="chip-btn" data-if="${v}" aria-pressed="${invFilter === v}">${l}</button>`).join('');
  for (const b of document.querySelectorAll('[data-if]')) b.onclick = () => { invFilter = b.dataset.if; play('select'); buildInv(); };
  $('#btn-inv-sort').textContent = 'Orden: ' + INV_SORTS[invSort];
  const all = SAVE.inv.filter(it => it.k === invTab && defOf(it));
  const L = all.filter(it => invFilter === 'all' || (invTab === 'ab' ? defOf(it).rar : defOf(it).slot) === invFilter);
  L.sort(invSort === 'q' ? (a, b) => avgQ(b) - avgQ(a) || sortInv(a, b) : invSort === 'name' ? (a, b) => defOf(a).name.localeCompare(defOf(b).name) || avgQ(b) - avgQ(a) : sortInv);
  $('#inv-sub').textContent = all.length ? `${all.length} ${all.length === 1 ? 'copia' : 'copias'}${invFilter !== 'all' ? ` (${L.length} con este filtro)` : ''}. Toca una para ver sus números, equiparla, evaluarla o despedirla.` : '';
  $('#inv-list').innerHTML = L.length ? L.map(invRow).join('') : `<p class="deck-sub">${all.length ? 'Nada con este filtro.' : invTab === 'ab' ? 'Aún no tienes habilidades: salen en el gashapón.' : 'Aún no tienes equipo: sale en el gashapón de equipo y en el pase de batalla.'}</p>${all.length ? '' : '<button class="btn-ghost ol" id="btn-inv-gacha">IR AL GASHAPÓN</button>'}`;
  const g = $('#btn-inv-gacha'); if (g) g.onclick = () => { play('select'); gachaTab = invTab; openGacha(); };
  for (const b of document.querySelectorAll('[data-u]')) b.onclick = () => { play('select'); openItem(b.dataset.u); };
  const n = massList().length, mb = $('#btn-mass'); mb.textContent = n ? `DESPIDO MASIVO (${n})` : 'DESPIDO MASIVO'; mb.disabled = !n;
}
function invRow(it) {
  const D = defOf(it), R = RARITY[D.rar], w = wearer(it);
  const meta = w || it.lock ? `<span class="inv-meta">${it.lock ? LOCK_SVG + 'Contrato indefinido' : ''}${w && it.lock ? ' · ' : ''}${w ? 'Lo lleva ' + w : ''}</span>` : '';
  return `<button class="inv-row" data-u="${it.u}" data-rar="${D.rar}" style="--rc:${R[2]}"><span class="ic"${miniFondo(D.rar)}>${miniIcono(it.k, it.id)}</span><span class="inv-main"><span class="inv-top"><b class="ol">${D.name}</b>${qBadge(it)}</span><span class="inv-desc">${descOf(it)}</span>${meta}</span></button>`;
}
let itemSlot = null;   // v0.9.19: la ranura de la Colección desde la que se abrió la ficha
function openItem(uid, slot) {
  itemSlot = slot === 'keep' ? itemSlot : slot || null;
  const it = invGet(uid); if (!it) { $('#scr-item').hidden = true; itemCur = null; return; } itemCur = uid;
  const D = defOf(it), R = RARITY[D.rar], S = statsOf(it), V = valsOf(it), w = wearer(it), pass = !!D.pass;
  const bars = S.map((st, i) => { const qi = it.q[i], Ti = QTIERS[tierOf(qi)]; return `<div class="qstat">${S.length > 1 ? `Efecto ${i + 1}: ` : 'Valor: '}<b>${fmtV(V[i])}</b> <small>(de ${fmtV(rnd(st.c * 0.5, st.dec))} a ${fmtV(rnd(st.c * 1.5, st.dec))}) · ${Ti.name}</small><div class="qbar" style="--qc:${Ti.col}"><i style="width:${Math.max(2, qi * 100)}%"></i></div></div>`; }).join('');
  const others = SAVE.inv.filter(x => x !== it && x.k === it.k && x.id === it.id).sort((a, b) => avgQ(b) - avgQ(a));
  const oth = others.length ? `${tr('Tus otras copias:')} ${others.slice(0, 5).map(x => `${tr(QTIERS[tierOf(avgQ(x))].name)} ${Math.round(avgQ(x) * 100)} %`).join(' · ')}${others.length > 5 ? ` ${tr('y {n} más', { n: others.length - 5 })}` : ''}.` : 'Es tu única copia.';
  $('#item-body').innerHTML = `<div class="item-head"><span class="ic"${miniFondo(D.rar)}>${miniIcono(it.k, it.id)}</span><div><b class="ol">${D.name}</b><div class="item-note">${R[0]}${it.k === 'eq' ? ' · ' + SLOTS[D.slot] + ' (solo líderes)' : ''}${it.k === 'ab' && D.fac ? ' · de los ' + FACTIONS[D.fac].name : ''}</div></div></div>
    <div>${qBadge(it, true)}</div><div class="inv-desc">${descOf(it)}</div>${bars}
    <div class="item-note">${w ? 'Lo lleva ' + w + '.' : 'No lo lleva nadie.'}${pass ? ' Premio del pase: no se puede despedir ni volver a tirar.' : it.lock ? ' Contrato indefinido: no se puede despedir.' : ''}</div><div class="item-note">${oth}</div>`;
  const rc = rerollCost(it), sv = scrapValue(it), ev = it.ev || 0, adR = rerollAd();
  $('#item-actions').innerHTML = `<button class="btn-ghost ol btn-ok" id="ia-equip">${w ? 'CAMBIAR' : 'EQUIPAR'}</button><button class="btn-ghost ol" id="ia-unequip" ${w ? '' : 'disabled'}>QUITAR</button>
    <button class="btn-ghost ol" id="ia-lock" ${pass ? 'disabled' : ''}>${it.lock ? 'RESCINDIR CONTRATO<small>se puede despedir</small>' : 'CONTRATO INDEFINIDO<small>bloquear: no se despide</small>'}</button><button class="btn-ghost ol danger" id="ia-scrap" ${canScrap(it) ? '' : 'disabled'}>DESPEDIR · +${fmt(sv)} ORO<small>indemnización: desaparece</small></button>
    <button class="btn-ghost ol wide" id="ia-reroll" ${pass ? 'disabled' : ''}>EVALUACIÓN DE DESEMPEÑO · ${fmt(rc)} ORO<small>${ev ? `evaluación nº ${ev + 1} · +${Math.round(ECON.rerollSube * 100)} % por cada una` : 'vuelve a sortear sus números'}</small></button>
    ${ev && adR && !pass ? adBtn('reroll', 'Ver anuncio: precio de salida', `id="ia-reroll-ad" ${canRerollAd() ? '' : 'disabled'}`) : ''}`;
  $('#ia-equip').onclick = () => { if (itemSlot && w) { $('#scr-item').hidden = true; openPick(itemSlot.kind, itemSlot.key); } else equipFromInv(it); };
  $('#ia-unequip').onclick = () => { unequip(it); saveGame(); play('select'); refreshInv(); };
  $('#ia-lock').onclick = () => { it.lock = !it.lock; saveGame(); play('select'); refreshInv(); toast(it.lock ? 'Contrato indefinido: ya no se puede despedir' : 'Contrato rescindido: ya se puede despedir'); };
  $('#ia-scrap').onclick = () => scrapOne(it);
  $('#ia-reroll').onclick = () => rerollOne(it);
  const ra = $('#ia-reroll-ad'); if (ra) ra.onclick = () => rerollReset(it);
  $('#scr-item').hidden = false;
}
function refreshInv() { if (!$('#scr-inv').hidden) buildInv(); if (!$('#scr-coll').hidden) buildColl(); if (itemCur && !$('#scr-item').hidden) openItem(itemCur, 'keep'); }
function equipFromInv(it) {
  const D = defOf(it), facs = FACTION_ORDER.filter(isUnlocked); let html = '';
  if (it.k === 'ab') {
    for (const f of facs) {
      const F = FACTIONS[f];
      html += `<p class="pick-head ol">${F.name}</p>` + [F.leader, ...F.units].map(k => { const cur = invGet(SAVE.abEquip[k]); return `<button class="pick-opt unit" data-id="${k}" aria-pressed="${SAVE.abEquip[k] === it.u}"><canvas data-art="${k}"></canvas><span><b class="ol">${CFG.cards[k].name}</b><span>${cur ? 'Lleva ' + ABILITIES[cur.id].name + ' (' + QTIERS[tierOf(avgQ(cur))].name + ')' : 'Sin habilidad'}</span></span></button>`; }).join('');
    }
    openList(`¿Quién lleva ${D.name}?`, html, k => { unequip(it); SAVE.abEquip[k] = it.u; fire('equipar', 'ab'); saveGame(); play('select'); toast(`${CFG.cards[k].name} lleva ahora ${D.name}`); refreshInv(); });
  } else {
    const fs = facs.filter(f => fitsFac(it.id, f));
    html = (fs.length > 1 ? `<button class="pick-opt unit" data-id="*"><span class="ic" style="background:#ffcb3d">★</span><span><b class="ol">Todos tus líderes</b><span>Lo llevan los ${fs.length} a la vez (el equipo se comparte)</span></span></button>` : '') + fs.map(f => { const L = FACTIONS[f].leader, cur = invGet((SAVE.equip[f] || {})[D.slot]); return `<button class="pick-opt unit" data-id="${f}" aria-pressed="${cur === it}"><canvas data-art="${L}"></canvas><span><b class="ol">${CFG.cards[L].name}</b><span>${FACTIONS[f].name} · ${cur ? 'lleva ' + ITEMS[cur.id].name + ' (' + QTIERS[tierOf(avgQ(cur))].name + ')' : SLOTS[D.slot] + ' libre'}</span></span></button>`; }).join('');
    openList(`¿Qué líder lleva ${D.name}?`, html, f => { for (const g of f === '*' ? fs : [f]) { SAVE.equip[g] = SAVE.equip[g] || {}; SAVE.equip[g][D.slot] = it.u; } saveGame(); play('select'); toast(f === '*' ? `Todos tus líderes llevan ahora ${D.name}` : `${CFG.cards[FACTIONS[f].leader].name} lleva ahora ${D.name}`); refreshInv(); });
  }
}
// despedir copias: con cuenta lo hace el servidor (y dice cuánto oro da); si no, aquí. alAcabar(oro) se llama cuando ya está hecho
function despedirCopias(L, oroLocal, alAcabar) {
  if (!ECO.servidor('economia')) { SAVE.inv = SAVE.inv.filter(x => !L.includes(x)); ECO.ganar('despedir', { gold: oroLocal }); alAcabar(oroLocal); return; }
  ECO.despedir(L.map(x => x.u)).then(r => { const del = new Set(L); SAVE.inv = SAVE.inv.filter(x => !del.has(x)); alAcabar(r.oro_ganado); }).catch(e => { play('deny'); toast(ECO.errorTexto(e)); });
}
function scrapOne(it) {
  if (!canScrap(it)) return;
  const D = defOf(it), sv = scrapValue(it);
  confirmBox('DESPEDIR', `¿Despedir esta copia de <b>${D.name}</b> (${QTIERS[tierOf(avgQ(it))].name})?<span class="big">+${fmt(sv)} ${COIN_SVG}</span><small>La copia desaparece y te da oro. Cuanto mejor es su calidad, más oro.</small>`, 'DESPEDIR', () => {
    despedirCopias([it], sv, oro => { stat('scrap', 1); if (tierOf(avgQ(it)) === 4) stat('scrapperf', 1); saveGame(); play('despido'); updateWallets();
      $('#scr-item').hidden = true; itemCur = null; refreshInv(); toast(`Despedida: +${fmt(oro)} de oro`); });
  });
}
// EVALUACIÓN DE DESEMPEÑO: cada una sube el precio de esa copia un ECON.rerollSube (lineal) hasta ECON.rerollTope veces el de salida; it.ev cuenta las hechas
// (vive con la copia y muere al despedirla). Un anuncio (ADS.slots.reroll, si el juego tiene anuncios) la devuelve al precio de salida; Sin anuncios lo da al momento.
const rerollCost = it => Math.floor(ECON.reroll[defOf(it).rar] * Math.min(ECON.rerollTope || 1, 1 + (ECON.rerollSube || 0) * (it.ev || 0)));
const rerollAd = () => typeof ADS !== 'undefined' && !!ADS.slots.reroll && typeof watchAd === 'function';
const canRerollAd = () => rerollAd() && adLeft('reroll') > 0;
function rerollReset(it) {
  if (!canRerollAd() || !(it.ev || 0)) return;
  const listo = () => { it.ev = 0; saveGame(); play('levelup'); toast('Precio de salida: la evaluación vuelve a costar lo de siempre'); refreshInv(); };
  watchAd('reroll', () => {
    if (!ECO.servidor('economia')) { listo(); return; }
    ECO.reiniciarEvaluacion(it.u).then(listo).catch(e => { play('deny'); toast(ECO.errorTexto(e)); });
  });
}
function rerollOne(it) {
  const D = defOf(it); if (D.pass) return;
  const cost = rerollCost(it), ev = it.ev || 0;
  if (SAVE.gold < cost) { toast(`Te falta oro: ${fmt(cost - SAVE.gold)} más`); play('deny'); return; }
  confirmBox('EVALUACIÓN DE DESEMPEÑO', `Se vuelven a sortear todos los números de tu <b>${D.name}</b>.<span class="big">${fmt(cost)} ${COIN_SVG}</span><small>Puede salir mejor… o peor. Ahora es ${QTIERS[tierOf(avgQ(it))].name} (${Math.round(avgQ(it) * 100)} %). Mismas probabilidades que el gashapón, sin garantía.${ECON.rerollSube ? ` Evaluación nº ${ev + 1} de esta copia: cada una sube el precio un ${Math.round(ECON.rerollSube * 100)} % (hasta el doble).${rerollAd() ? ' Un anuncio lo devuelve al precio de salida.' : ''}` : ''}</small>`, 'TIRAR', () => {
    const before = avgQ(it), listo = () => {
      it.ev = ev + 1; stat('reroll', 1); if (tierOf(avgQ(it)) === 4) stat('perfect', 1); saveGame(); updateWallets();
      const after = avgQ(it), T = QTIERS[tierOf(after)];
      play(after > before ? 'levelup' : 'sad'); toast(after > before ? `¡Ha salido mejor! Ahora es ${T.name} (${Math.round(after * 100)} %)` : `Ha salido peor: ahora es ${T.name} (${Math.round(after * 100)} %). Mala suerte`);
      refreshInv();
    };
    if (!ECO.servidor('economia')) { ECO.gastar('retirar-numeros', { gold: cost }); it.q = it.q.map(() => rollQ(0)); listo(); return; }
    ECO.retirarNumeros(it.u).then(r => { it.q = r.q; listo(); if (typeof r.ev === 'number') { it.ev = r.ev; saveGame(); refreshInv(); } }).catch(e => { play('deny'); toast(ECO.errorTexto(e)); });
  });
}
function massScrap() {
  const L = massList(); if (!L.length) return;
  const gold = L.reduce((a, it) => a + scrapValue(it), 0);
  confirmBox('DESPIDO MASIVO', `Vas a despedir <b>${L.length} ${L.length === 1 ? 'copia' : 'copias'}</b> de ${invTab === 'ab' ? 'habilidades' : 'equipo'} de calidad Becario y Junior que nadie lleva puestas.<span class="big">+${fmt(gold)} ${COIN_SVG}</span><small>Se salvan las bloqueadas y tu mejor copia de cada una. Microblizz estaría orgullosa.</small>`, 'DESPEDIR A TODAS', () => {
    const perfectas = L.filter(x => tierOf(avgQ(x)) === 4).length;
    despedirCopias(L, gold, oro => { stat('scrap', L.length); stat('scrapperf', perfectas); saveGame(); updateWallets(); play('despido'); buildInv(); toast(`${L.length} despedidas: +${fmt(oro)} de oro`); });
  });
}
$('#btn-inv').addEventListener('click', () => { play('select'); openInv(); });
for (const b of document.querySelectorAll('[data-it]')) b.addEventListener('click', () => { invTab = b.dataset.it; invFilter = 'all'; play('select'); buildInv(); $('#inv-list').scrollTop = 0; });
$('#btn-inv-sort').addEventListener('click', () => { invSort = invSort === 'q' ? 'rar' : invSort === 'rar' ? 'name' : 'q'; play('select'); buildInv(); });
$('#btn-mass').addEventListener('click', massScrap);
$('#btn-item-close').addEventListener('click', () => { $('#scr-item').hidden = true; itemCur = null; });
$('#btn-pick-close').addEventListener('click', () => { $('#scr-pick').hidden = true; });
$('#btn-coll').addEventListener('click', () => { play('select'); fire('coleccion.abrir'); collFac = facNow(); updateWallets(); show('scr-coll'); buildColl(); });

;
// Fans Of · GASHAPÓN: la máquina de cápsulas. Dos máquinas comunes (habilidades y equipo), tiradas x1, x10 y x50,
// rarezas con garantía y una calidad distinta para cada copia. Los números están en ECON (odds, pity…).
//
// Un juego puede añadir máquinas propias en MAQUINAS (y su pestaña en el HTML, con data-gt="su-nombre"):
//   (con cuenta, si el servidor la sabe tirar: rpc: 'nombre_de_la_funcion' y deServidor(resultado) -> lo mismo que devuelve tirar)
//   MAQUINAS.cd = { nombre: 'CARTAS', maquina: [tres colores], colores: {rareza: [nombre, claro, oscuro]},
//                   tirar(seguro) -> { rar, … }, ensenar(lista), textos(), verEn() }
// y enganchar: 'gacha.abierto' al entrar · 'gacha.textos' al escribir los textos · 'gacha.tirada' (n) después de tirar.
'use strict';
const MAQUINAS = {};
const rarOfPull = r => (r.it ? defOf(r.it).rar : r.rar);   // la rareza de lo que ha salido, sea una copia o lo que dé otra máquina
let gachaTab = 'ab', gachaAnim = null, gachaRAF = 0, gachaEsperando = false;
// a cuántas tiradas está garantizada la legendaria en habilidades y objetos (un juego puede ponerle otra que a las cartas: pityLegObj)
const pityLegObj = () => ECON.pityLegObj || ECON.pityLeg;
function rollRarity(kind, force) {
  const P = SAVE.pity, pk = kind, pl = kind + 'L'; P[pk] = (P[pk] || 0) + 1; P[pl] = (P[pl] || 0) + 1;
  let r = 'common';
  if (P[pl] >= pityLegObj()) r = 'legendary';
  else if (force || P[pk] >= ECON.pityEpic) r = ECON.legSegura !== false && Math.random() < ECON.odds.legendary / (ECON.odds.legendary + ECON.odds.epic) ? 'legendary' : 'epic';   // legSegura: false = la tirada asegurada da épica, nunca legendaria
  else { let x = Math.random() * 100; for (const k of ['legendary', 'epic', 'rare', 'common', 'basic']) { if (x < (ECON.odds[k] || 0)) { r = k; break; } x -= ECON.odds[k] || 0; } }
  if (r === 'epic' || r === 'legendary') P[pk] = 0;
  if (r === 'legendary') P[pl] = 0;
  return r;
}
// v0.9.10: tiradas x1, x10 y x50. Primero se gastan las tiradas gratis; cada tirada cuenta para las garantías
function onePull(kind, force) {
  const rar = rollRarity(kind, force), DB = kind === 'ab' ? ABILITIES : ITEMS, fp = kind === 'eq' ? Object.keys(DB).filter(k => DB[k].rar === rar && !DB[k].pass && DB[k].fac && isUnlocked(DB[k].fac) && enCatalogo(DB, k)) : [];
  const pool = fp.length && Math.random() < 0.5 ? fp : Object.keys(DB).filter(k => DB[k].rar === rar && !DB[k].pass && (kind === 'ab' || !DB[k].fac) && enCatalogo(DB, k));   // v0.9.15: objetos de facción
  const id = pick(pool), prev = bestCopy(kind, id), nPrev = SAVE.inv.filter(x => x.k === kind && x.id === id).length;
  const P = SAVE.pity, qk = 'q' + kind; P[qk] = (P[qk] || 0) + 1;
  const it = newCopy(kind, id, P[qk] >= ECON.pityQ ? 3 : 0), tq = tierOf(avgQ(it)); if (tq >= 3) P[qk] = 0;
  return resultadoTirada(kind, it, prev, nPrev);
}
// lo que se enseña de una copia recién salida: si es nueva, si mejora a la que había y el texto de la etiqueta
function resultadoTirada(kind, it, prev, nPrev) {
  const tq = tierOf(avgQ(it)), pn = prev && QTIERS[tierOf(avgQ(prev))].name, better = !!prev && avgQ(it) > avgQ(prev);
  const tag = tq === 4 ? '¡CALIDAD PERFECTA!' : !prev ? (kind === 'ab' ? '¡NUEVA!' : '¡NUEVO!') : better ? `¡TU MEJOR COPIA! (la anterior era ${pn})` : `Copia n.º ${nPrev + 1} · tu mejor copia sigue siendo ${pn}`;
  return { it, tag, isNew: !prev, better };
}
// con cuenta, las habilidades y el equipo los tira el servidor (ECO.tirar); aquí se guardan las copias que devuelve
function copiaDeServidor(r) {
  const prev = bestCopy(r.k, r.id), nPrev = SAVE.inv.filter(x => x.k === r.k && x.id === r.id).length, it = { u: r.u, k: r.k, id: r.id, q: r.q };
  SAVE.inv.push(it); if (tierOf(avgQ(it)) === 4) stat('perfect', 1);
  return resultadoTirada(r.k, it, prev, nPrev);
}
// con las dos monedas (PLAN-MONEDAS.md) la tirada se paga en oro: ECON.pull × el ratio de la fila `monedas` (el servidor hace la misma cuenta)
const pullOro = () => ECON.pull * MONEDAS.conf().ratio;
function pullCost(n) { const free = Math.min(SAVE.tickets || 0, n), pago = n - free; return MONEDAS.activo() ? { free, gems: 0, gold: pago * pullOro() } : { free, gems: pago * ECON.pull, gold: 0 }; }
function pull(n) {
  n = n || 1; if (gachaAnim || gachaEsperando) return;
  const c = pullCost(n);
  if (SAVE.gold < c.gold) { play('deny'); confirmBox('FALTA ORO', `Para girar x${n} te falta <b>${fmt(c.gold - SAVE.gold)} de oro</b>.<small>Solo se consigue jugando: partidas, misiones, logros, horas extra y el pase.</small>`, null); return; }
  if (SAVE.gems < c.gems) { play('deny'); confirmBox('FALTAN GEMAS', `Para girar x${n} te faltan <b>${fmt(c.gems - SAVE.gems)} gemas</b>.<small>Las consigues con misiones, la campaña, el pase de batalla o en la tienda.</small>`, 'IR A LA TIENDA', () => openShop('gems')); return; }
  const kind = gachaTab, X = MAQUINAS[kind];
  if (MONEDAS.activo() && !MONEDAS.azar('gachapon', c)) return;   // la guardia: con las dos monedas nada con azar cobra en gemas
  if (ECO.servidor('gachapon') && (!X || X.deServidor)) {   // con cuenta: lo tira el servidor y hace falta conexión
    gachaEsperando = true;
    ECO.tirar(kind, n).then(rs => { gachaEsperando = false; audioInit(); acabarTirada(n, c, kind, X, rs.map(X ? X.deServidor : copiaDeServidor)); })
      .catch(e => { gachaEsperando = false; play('deny'); toast(ECO.errorTexto(e)); });
    return;
  }
  ECO.gastar('gachapon', { tickets: c.free, gems: c.gems, gold: c.gold });
  audioInit();
  // v0.9.11: cada bloque de 10 tiradas trae al menos una épica (o legendaria)
  const res = []; let gotEpic = false;
  for (let i = 0; i < n; i++) {
    if (i % 10 === 0) gotEpic = false;
    const seguro = n >= 10 && i % 10 === 9 && !gotEpic, r = X ? X.tirar(seguro) : onePull(kind, seguro), rr = rarOfPull(r);
    if (rr === 'epic' || rr === 'legendary') gotEpic = true;
    res.push(r);
  }
  acabarTirada(n, c, kind, X, res);
}
function acabarTirada(n, c, kind, X, res) {
  missionEvent('pull', n); if (n >= 50) stat('x50', 1); if (n === 10) stat('x10', 1);
  for (const r of res) { const rr = rarOfPull(r); if (rr === 'legendary') stat('leg', 1); else if (rr === 'epic') stat('epic', 1); }
  if ((c.gems > 0 && SAVE.gems === 0) || (c.gold > 0 && SAVE.gold === 0)) stat('broke', 1);
  saveGame(); updateWallets(); buildGachaText();
  fire('gacha.tirada', n);
  const ensenar = () => { gachaAnim = null; if (X) X.ensenar(res); else if (n === 1) showPull(res[0].it, res[0].tag); else showMulti(res); };
  gachaAnim = { nuevo: true }; GACHA_FX.tirada(res.map(rarOfPull), X, ensenar);   // la animación (gachapon-anim.js)
}
const RAR_PL = { basic: ['común', 'comunes'], common: ['poco común', 'poco comunes'], rare: ['rara', 'raras'], epic: ['épica', 'épicas'], legendary: ['legendaria', 'legendarias'] };
function showMulti(res) {
  const card = $('#gr-card'), top = res.reduce((a, r) => (RAR_ORDER[defOf(r.it).rar] < RAR_ORDER[defOf(a.it).rar] ? r : a)), R = RARITY[defOf(top.it).rar];
  card.classList.add('multi'); card.dataset.rar = defOf(top.it).rar; card.style.setProperty('--rc1', R[1]); card.style.setProperty('--rc2', R[2]);
  const cnt = r => res.filter(x => defOf(x.it).rar === r).length, good = res.filter(x => tierOf(avgQ(x.it)) >= 3).length, news = res.filter(x => x.isNew).length;
  const sum = ['legendary', 'epic', 'rare', 'common', 'basic'].filter(r => cnt(r)).map(r => `${cnt(r)} ${RAR_PL[r][cnt(r) > 1 ? 1 : 0]}`).join(' · ');
  const order = res.slice().sort((a, b) => RAR_ORDER[defOf(a.it).rar] - RAR_ORDER[defOf(b.it).rar] || avgQ(b.it) - avgQ(a.it));
  card.innerHTML = `<div class="gr-rar ol">TIRADA x${res.length}</div><div class="gr-sum">${sum}${good ? ` · <b>${good} Director (excelente) o mejor</b>` : ''}${news ? ` · ${news} ${news > 1 ? 'nuevas' : 'nueva'}` : ''}</div><div class="gr-grid">${order.map(r => {
    const D = defOf(r.it), RR = RARITY[D.rar], T = QTIERS[tierOf(avgQ(r.it))], nw = r.it.k === 'ab' ? 'NUEVA' : 'NUEVO';
    return `<button class="gt" data-gu="${r.it.u}" data-rar="${D.rar}" style="--rc:${RR[1]};--rc2:${RR[2]};--qc:${T.col}" aria-label="${D.name}, ${RR[0]}, calidad ${T.name}"><span class="gt-ic"${miniFondo(D.rar)}>${miniIcono(r.it.k, r.it.id)}</span><span class="gt-name">${D.name}</span><span class="gt-q">${qStars(T)}</span>${r.isNew ? `<span class="gt-new ol">${nw}</span>` : r.better ? '<span class="gt-new best ol">MEJOR</span>' : ''}</button>`;
  }).join('')}</div><small class="gr-hint">Toca una para ver sus números. Las que no quieras, despídelas en el inventario.</small>`;
  for (const b of card.querySelectorAll('[data-gu]')) b.onclick = () => { play('select'); openItem(b.dataset.gu); };
  $('#gacha-result').hidden = false;
  play(res.some(x => tierOf(avgQ(x.it)) >= 3 || defOf(x.it).rar === 'legendary' || defOf(x.it).rar === 'epic') ? 'win' : 'levelup');
}
function addCopy(k, id, q) { const it = { u: 'i' + (++SAVE.invSeq), k, id, q }; SAVE.inv.push(it); return it; }
function newCopy(k, id, minTier) { const n = Math.max(1, statsOf({ k, id }).length), it = addCopy(k, id, Array.from({ length: n }, () => rollQ(minTier))); if (tierOf(avgQ(it)) === 4) stat('perfect', 1); return it; }
function bestCopy(k, id) { let b = null; for (const it of SAVE.inv) if (it.k === k && it.id === id && (!b || avgQ(it) > avgQ(b))) b = it; return b; }
function showPull(it, tag) {
  const D = defOf(it), kind = it.k, R = RARITY[D.rar], T = QTIERS[tierOf(avgQ(it))], card = $('#gr-card');
  card.classList.remove('multi'); card.dataset.rar = D.rar; card.style.setProperty('--rc1', R[1]); card.style.setProperty('--rc2', R[2]);
  card.innerHTML = `<div class="gr-rar ol">${R[0].toUpperCase()}${kind === 'eq' ? ' · ' + SLOTS[D.slot].toUpperCase() : ''}</div><div class="gr-ic"${miniFondo(D.rar)}>${miniIcono(kind, it.id)}</div><div class="gr-name ol">${D.name}</div><div class="gr-q ol" style="--qc:${T.col}"><span class="qst">${qStars(T)}</span> ${T.name.toUpperCase()} · ${Math.round(avgQ(it) * 100)} %</div><div class="gr-desc">${descOf(it)}<br><small class="rg">${rangeTxt(it)}</small>${kind === 'ab' && D.fac ? '<br><small>Viene de los ' + FACTIONS[D.fac].name + '</small>' : ''}</div><span class="gr-tag">${tag}</span>`;
  $('#gacha-result').hidden = false; play(tierOf(avgQ(it)) >= 3 || D.rar === 'legendary' || D.rar === 'epic' ? 'win' : 'levelup');
}
// Las probabilidades salen una por línea (antes era un párrafo seguido): título, líneas «nombre ··· valor» y notas sueltas. Las usa también la máquina de cartas del Rumble.
const oddsHead = t => `<span class="odds-h">${t}</span>`;
const oddsLine = (nombre, valor) => `<span class="odds-l"><span>${nombre}</span><b>${valor}</b></span>`;
// Garantía con barra de progreso: «nombre ··· 4 / 10» y debajo una barra que se llena; cerca de la meta se pone naranja y late, y a una tirada dice ¡LA PRÓXIMA!
function oddsPity(nombre, llevas, meta) {
  const n = Math.min(llevas || 0, meta), falta = meta - n, cerca = falta <= Math.max(1, Math.round(meta * 0.2));
  return `<span class="odds-p${cerca ? ' near' : ''}"><span class="odds-pt"><span>${nombre}</span><b>${falta === 1 ? '¡LA PRÓXIMA!' : n + ' / ' + meta}</b></span><span class="odds-bar"><i style="width:${Math.round(n / meta * 100)}%"></i></span></span>`;
}
const oddsNote = (t, extra) => `<span class="odds-n${extra ? ' extra' : ''}">${t}</span>`;
function buildGachaText() {
  for (const b of document.querySelectorAll('[data-gt]')) b.setAttribute('aria-pressed', String(b.dataset.gt === gachaTab));
  $('#btn-gr-inv').textContent = 'Ver en el inventario';
  $('#gacha-sub').textContent = gachaTab === 'ab' ? 'Habilidades de cualquier facción para tus cartas. Cada copia sale con su propia calidad, de Becario (básica) a CEO (perfecta): búscale la mejor.' : 'Equipo freak solo para los líderes: arma, cabeza y accesorio. Cada objeto sale con su propia calidad y se ve puesto en la partida.';
  const lab = n => { const c = pullCost(n), extra = c.free ? `<i class="fr">+${c.free} gratis</i>` : ''; return c.gold ? `${fmt(c.gold)} ${COIN_SVG}${extra}` : c.gems ? `${fmt(c.gems)} ${GEM_SVG}${extra}` : `${TICKET_SVG} gratis`; };
  for (const b of document.querySelectorAll('[data-pull]')) { const n = +b.dataset.pull; b.innerHTML = `${n === 10 ? '<span class="tag">FAVORITA DEL CEO</span>' : n === 50 ? '<span class="tag">MODO BALLENA</span>' : ''}x${n}<small>${lab(n)}</small>${n >= 10 ? `<span class="sure">${n === 10 ? '1 épica segura' : n / 10 + ' épicas seguras'}</span>` : ''}`; }
  const P = SAVE.pity, O = ECON.odds;
  const rar = [['Común', O.basic], ['Poco común', O.common], ['Rara', O.rare], ['Épica', O.epic], ['Legendaria', O.legendary]].filter(r => r[1]);
  $('#gacha-odds').innerHTML = oddsHead('Probabilidades') + rar.map(([n, v]) => oddsLine(n, v + ' %')).join('')
    + oddsHead('Calidad de cada efecto (del 50 % al 150 % de su valor)') + QTIERS.map(t => oddsLine(t.name, t.p + ' %')).join('')
    + oddsHead('Garantías')
    + oddsPity('Épica o mejor', P[gachaTab], ECON.pityEpic)
    + oddsPity('Legendaria', P[gachaTab + 'L'], pityLegObj())
    + oddsPity('Calidad Director o mejor', P['q' + gachaTab], ECON.pityQ)
    + oddsNote('Las tiradas x10 y x50 traen al menos una épica o legendaria por cada 10.', true)
    + oddsNote(MONEDAS.activo() ? `Cada tirada cuesta ${fmt(pullOro())} de oro. Las gemas nunca entran aquí.` : `Cada tirada cuesta ${ECON.pull} gemas (unos 0,50 € si compras el pack pequeño de gemas).`, true)
    + oddsHead('Tiradas gratis') + oddsNote('Cada 3 horas tienes una tirada x1 gratis (no se acumula: el reloj arranca al reclamarla). Cada domingo (hora de Madrid) tienes una x10 gratis, una vez por domingo: si no la reclamas ese día, caduca. La x50 no tiene bonus de este tipo.', true)
    + oddsNote('Microblizz no se hace responsable de tu afición a las cápsulas.', true);
  if (MAQUINAS[gachaTab]) MAQUINAS[gachaTab].textos();
  fire('gacha.textos');
}
function drawGacha() {
  const cv = $('#gacha-cv'); if (!cv || $('#scr-gacha').hidden) { gachaRAF = 0; return; }
  GACHA_FX.maquina(cv, MAQUINAS[gachaTab], gachaTab); gachaRAF = requestAnimationFrame(drawGacha);   // la máquina animada (gachapon-anim.js)
}
function openGacha() { buildGachaText(); show('scr-gacha'); fire('gacha.abierto'); $('#gacha-result').hidden = true; if (!gachaRAF) gachaRAF = requestAnimationFrame(drawGacha); }
for (const b of document.querySelectorAll('[data-gt]')) b.addEventListener('click', () => { gachaTab = b.dataset.gt; play('select'); buildGachaText(); });
for (const b of document.querySelectorAll('[data-pull]')) b.addEventListener('click', () => pull(+b.dataset.pull));
$('#btn-gacha').addEventListener('click', () => { play('select'); updateWallets(); openGacha(); });
$('#btn-gr-ok').addEventListener('click', () => { $('#gacha-result').hidden = true; });
$('#btn-gr-inv').addEventListener('click', () => { $('#gacha-result').hidden = true; play('select'); const X = MAQUINAS[gachaTab]; if (X) X.verEn(); else openInv(gachaTab); });

;
// Fans Of · TIRADAS GRATIS del gashapón: una x1 cada 3 horas (con cuenta atrás) y una x10 cada domingo (hora de Madrid); la x50 no tiene.
// No se acumulan: el reloj de la x1 arranca al cobrarla y la x10 solo se cobra en domingo, una vez.
// Con cuenta las cobra el servidor (tirada_gratis_cobrar, servidor/29-tirada-gratis.sql) y manda su reloj; sin cuenta se apuntan en SAVE.gratisT y SAVE.gratisD.
// Si el servidor aún no tiene las funciones, los botones no salen. El cobro da las entradas y se gastan enseguida con pull(n).
'use strict';
const GRATIS = (() => {
  const horas = () => ECON.gratisH || 3;
  const est = { ok: false, sin: false, proxima: 0, desfase: 0, x10: false };   // proxima y desfase en ms del servidor (desfase = su reloj menos el de aquí)
  let cobrando = false, reloj = 0, aviso = 0;
  const nube = () => ECO.servidor('gachapon');
  const madrid = () => {   // la fecha y el día de la semana de Madrid (0 = domingo) del reloj de aquí
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return { fecha: `${p.year}-${p.month}-${p.day}`, dom: p.weekday === 'Sun', dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), pasado: ((+p.hour % 24) * 3600 + +p.minute * 60 + +p.second) * 1000 };
  };
  const fija = r => { est.ok = true; est.proxima = r.proxima; est.desfase = r.ahora - Date.now(); est.x10 = !!r.x10_listo; programa(); };
  // ms que faltan para la x1; Infinity si aún no se sabe (con cuenta, hasta que el servidor conteste)
  function falta() {
    if (nube()) return est.ok ? est.proxima - (Date.now() + est.desfase) : Infinity;
    return (SAVE.gratisT || 0) + horas() * 3600000 - Date.now();
  }
  function x10() {   // { listo, falta } de la x10 de los domingos: lista = hasta que acabe el domingo; si no, hasta que empiece el próximo (hora de Madrid)
    const m = madrid(), listo = nube() ? est.ok && est.x10 : m.dom && SAVE.gratisD !== m.fecha;
    return { listo, falta: listo ? 86400000 - m.pasado : ((m.dom ? 7 : 7 - m.dow) * 86400000) - m.pasado };
  }
  const visible = () => !est.sin && (!nube() || est.ok);
  const listo1 = () => visible() && falta() <= 0;
  const listo10 = () => visible() && x10().listo;
  const sinFuncion = e => /Could not find|HTTP 404|PGRST202/i.test(String((e && e.message) || e));
  function programa() {   // cuando llegue la hora, el punto rojo del menú se enciende solo
    clearTimeout(aviso); const f = falta();
    if (f > 0 && f < 2147483647) aviso = setTimeout(() => { updateBadges(); pintar(); }, f + 300);
  }
  async function refrescar() {
    if (!nube() || est.sin) { pintar(); return; }
    try { fija(await CUENTA.rpc('tirada_gratis_estado', { p_juego: AJUSTES.id })); }
    catch (e) { if (sinFuncion(e)) est.sin = true; }
    pintar(); updateBadges();
  }
  const cuenta = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), p = n => String(n).padStart(2, '0'), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24; return `${d ? d + ' d ' : ''}${p(d ? h : Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
  function boton(id, tipo) {
    let b = $('#' + id); if (b) return b;
    const fila = document.querySelector('#scr-gacha .pull-row'); if (!fila) return null;
    fila.insertAdjacentHTML('beforebegin', `<button class="btn-gratis ol" id="${id}" hidden>${TICKET_SVG}<span class="bg-t"></span><b></b></button>`);
    b = $('#' + id); b.onclick = () => cobrar(tipo); return b;
  }
  function pon(b, listo, titulo, espera, cuentaTxt) {
    b.hidden = !visible(); if (b.hidden) return;
    b.classList.toggle('lista', listo); b.disabled = !listo;
    b.querySelector('.bg-t').textContent = tr(listo ? titulo : espera); b.querySelector('b').textContent = listo && !cuentaTxt ? tr('¡LISTA!') : cuentaTxt;
  }
  function pintar() {
    const b1 = boton('btn-gratis-1', 'x1'), b10 = boton('btn-gratis-10', 'x10'); if (!b1 || !b10) return;
    pon(b1, listo1(), 'TIRADA GRATIS x1', 'PRÓXIMA x1 GRATIS EN', listo1() ? '' : cuenta(falta()));
    const x = x10(); pon(b10, listo10(), '¡RECLAMA TU x10 GRATIS! CADUCA EN', 'x10 GRATIS EL DOMINGO EN', cuenta(x.falta));
  }
  async function cobrar(tipo) {
    const n = tipo === 'x10' ? 10 : 1;
    if (cobrando || gachaAnim || gachaEsperando || !(tipo === 'x10' ? listo10() : listo1())) return;
    cobrando = true;
    try {
      if (nube()) fija(await ECO.pedir('tirada_gratis_cobrar', { p_tipo: tipo }));
      else { if (tipo === 'x10') SAVE.gratisD = madrid().fecha; else SAVE.gratisT = Date.now(); ECO.ganar('tirada-gratis', { tickets: n }); }
      saveGame(); updateWallets(); updateBadges(); pintar();
    } catch (e) {
      cobrando = false; if (sinFuncion(e)) { est.sin = true; pintar(); return; }
      play('deny'); if (/todavia_no/.test(String((e && e.message) || e))) { toast(tr('Todavía no toca. Aguanta un poco.')); refrescar(); } else toast(ECO.errorTexto(e));
      return;
    }
    cobrando = false; buildGachaText(); pull(n);
  }
  let avisado = '';   // el aviso de que caduca, una vez por domingo y sesión
  function avisa() { const f = madrid().fecha; if (!listo10() || avisado === f) return; avisado = f; play('crown'); toast(tr('¡Hoy es domingo! Reclama tu x10 gratis en el gashapón antes de que caduque.'), true); }
  hook('gacha.abierto', () => { pintar(); refrescar(); avisa(); clearInterval(reloj); reloj = setInterval(() => { if ($('#scr-gacha').hidden) clearInterval(reloj); else pintar(); }, 1000); });
  hook('insignias', () => {
    if (!listo1() && !listo10()) return;
    $('#gacha-badge').hidden = false;
    if (!(SAVE.tickets || 0)) $('#feat-gacha').textContent = tr(listo10() ? '¡Tirada x10 gratis!' : '¡Tirada gratis lista!');
  });
  // en el menú: el punto rojo y el aviso del domingo; con cuenta, el menú sabe enseguida si hay una esperando. Cuando ya está todo el código (ADR 093): con red lenta, un reloj fijo llegaba antes que el juego
  NUCLEO.alCargar(() => setTimeout(() => { if (nube()) refrescar().then(avisa); else avisa(); }, 3000));
  return { listo1, listo10, falta, refrescar };
})();

;
// Fans Of · Gashapón animado: la revelación a pantalla completa (la cápsula sale de la máquina, vuela al centro, tiembla más
// cuanto mejor es y se abre con rayos) y el marco de las máquinas animadas. Cada máquina es un «estilo»: la clásica (gachapon-clasica.js) la usan todos los juegos;
// un juego puede añadir otro con GACHA_FX.estilo('nombre', {...}) y ponérselo a una máquina suya (MAQUINAS.x.estilo). Ver la clásica como ejemplo.
// gachapon.js la llama: GACHA_FX.maquina(cv, X, tab) dibuja la máquina; GACHA_FX.tirada(rarezas, X, mostrar) hace la animación
// y al abrirse la cápsula llama a mostrar() (la carta o la cuadrícula de siempre). Tocar la pantalla durante la animación la salta.
'use strict';
const GACHA_FX = (() => {
  const TAU = Math.PI * 2;
  // sonidos propios: la manivela, cada temblor (más agudo cuanto más cerca de abrirse), el suspense, la mejora sorpresa y la apertura
  Object.assign(SFX, {
    gcrank: () => { tone(540, 470, 0.05, 'square', 0.045); noise(0.04, 0.05, 2400, 'bandpass'); },
    gwobble: (k = 0) => { tone(260 + k * 120, 320 + k * 150, 0.16, 'triangle', 0.09); noise(0.07, 0.05, 1500, 'bandpass'); },
    gtension: () => { tone(180, 880, 0.55, 'sawtooth', 0.03); tone(90, 440, 0.55, 'sine', 0.06); },
    gupgrade: () => { tone(660, 1320, 0.22, 'square', 0.05); tone(990, 1980, 0.3, 'triangle', 0.08, 0.07); },
    gopen: (big = 0) => { noise(0.22 + big * 0.25, 0.16 + big * 0.1, 1700); tone(480, 1150 + big * 700, 0.22, 'triangle', 0.11); if (big) { tone(240, 120, 0.45, 'sine', 0.18); tone(1046, 1568, 0.4, 'triangle', 0.07, 0.12); } },
  });
  const BOLAS = ['#ff5fa8', '#ffe14d', '#7be04a', '#63cfe0', '#d08cff', '#ffb04f'], CONF = ['#ffcb3d', '#ff5fa8', '#7df3ff', '#7be04a', '#fff6ea'];
  const TIEMBLA = { basic: 1, common: 1, rare: 2, epic: 3, legendary: 3, mythic: 3 };
  const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3)), easeIn = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t);
  const easeIO = t => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const back = t => { t = Math.min(1, Math.max(0, t)) - 1; return t * t * (2.9 * t + 1.9) + 1; };
  const lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
  const top = r => RAR_ORDER[r] <= 1;   // épica o mejor

  /* ---------- dibujo ---------- */
  function fs(c, path, fill, lw = 3) { c.beginPath(); path(c); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); } }
  const cir = (x, y, r) => c => c.arc(x, y, r, 0, TAU), rec = (x, y, w, h, r) => c => rrPath(c, x, y, w, h, r);
  function texto(c, s, x, y, size, fill, lw) { c.font = `${size}px ${FONT_D}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; s = tr(s); if (lw !== 0) { c.lineWidth = lw || Math.max(3, size / 3.2); c.strokeStyle = OL; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y); }
  // una cápsula: arriba de color, abajo blanca. abre (0-1) separa las mitades; grietas (0-1) le van saliendo antes de abrirse
  function capsula(c, x, y, r, col, rot = 0, abre = 0, alfa = 1, grietas = 0) {
    c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(rot); const d = abre * r * 1.7, lw = Math.max(1.6, r / 6);
    c.save(); c.translate(0, d); c.rotate(abre * 0.9); fs(c, c2 => { c2.arc(0, 0, r, 0, Math.PI); c2.closePath(); }, '#fff6ea', lw); c.restore();
    c.save(); c.translate(0, -d); c.rotate(-abre * 0.9); fs(c, c2 => { c2.arc(0, 0, r, Math.PI, TAU); c2.closePath(); }, col, lw);
    c.beginPath(); c.ellipse(-r * 0.36, -r * 0.48, r * 0.24, r * 0.15, -0.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.restore();
    if (grietas > 0 && !abre) { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(1.2, r / 14); c.beginPath();
      const g = [[-0.2, -0.1, 0.05, -0.45, -0.1, -0.7], [0.3, 0.05, 0.5, -0.3, 0.42, -0.6], [-0.55, 0.08, -0.7, -0.2], [0.1, 0.1, 0.25, 0.45, 0.05, 0.7]];
      g.slice(0, Math.ceil(grietas * g.length)).forEach(p => { c.moveTo(p[0] * r, p[1] * r); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] * r, p[i + 1] * r); }); c.stroke(); }
    c.restore();
  }
  function brillo(c, x, y, r, col, a) { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = Math.min(1, a); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1; }
  function rayos(c, x, y, col, a, n, len, giro) {
    c.save(); c.translate(x, y); c.rotate(performance.now() / 1000 * giro); c.globalAlpha = a; c.fillStyle = col;
    for (let i = 0; i < n; i++) { const an = i * TAU / n; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an - 0.09) * len, Math.sin(an - 0.09) * len); c.lineTo(Math.cos(an + 0.09) * len, Math.sin(an + 0.09) * len); c.closePath(); c.fill(); }
    c.restore(); c.globalAlpha = 1;
  }
  function chispas(arr, x, y, n, cols, v, tipo = 'punto') { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(v * 0.35, v); arr.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (tipo === 'confeti' ? 110 : 0), vida: rnd(0.6, 1.2), max: 1.2, col: cols[i % cols.length], s: rnd(2.5, 5.5), tipo, rot: rnd(0, 6), vr: rnd(-10, 10) }); } }
  function pinta(c, arr, dt) {
    for (const p of arr) {
      p.vida -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985;
      if (p.tipo === 'confeti') { p.vy += 380 * dt; p.rot += p.vr * dt; } else if (p.tipo === 'estrella') p.vy -= 20 * dt; else { p.vy += 120 * dt; p.vy *= 0.97; }
      c.globalAlpha = Math.max(0, Math.min(1, p.vida / p.max * 1.6));
      if (p.tipo === 'confeti') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9); c.restore(); }
      else if (p.tipo === 'estrella') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? p.s * 0.35 : p.s; c.lineTo(Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r); } c.fill(); c.restore(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fillStyle = p.col; c.fill(); }
    }
    c.globalAlpha = 1;
    return arr.filter(p => p.vida > 0);
  }

  /* ---------- las máquinas: cada estilo se dibuja en su propio espacio y se encoge a 300 × 350 (vista: escala y desplazamiento) ---------- */
  // Un estilo: { primera: 'fase inicial', vista: { es, dx, dy }, salida: [x, y] (por dónde sale la cápsula), inicia(), actualiza(dt, S), dibuja(c, X, tab, t, S), acaba(S) }.
  // S es la tirada en curso: S.f la fase, S.t el tiempo en ella (lo cuenta este archivo), S.aviso el color de las chispas de aviso (o null), S.col el color de la cápsula;
  // cuando la cápsula llega a la salida, el estilo pone S.f = 'fuera' y llama a S.llega(). acaba(S) deja la máquina como estaba (cuando se cierra el premio).
  const LW = 300, LH = 350, ESTILOS = {};
  const M = { st: null, ultimo: 0, parts: [] };
  const estiloDe = X => (X && X.estilo && ESTILOS[X.estilo]) || ESTILOS.clasica;
  function acabaTirada() { const S = M.st; if (!S) return; S.hecho = true; if (S.estilo.acaba) S.estilo.acaba(S); M.st = null; }
  function maquina(cv, X, tab) {
    const R2 = 2; if (cv.width !== LW * R2 || cv.height !== LH * R2) { cv.width = LW * R2; cv.height = LH * R2; }
    cv.classList.add('nueva');
    const E = estiloDe(X), c = cv.getContext('2d'), now = performance.now(), dt = Math.min(0.05, (now - (M.ultimo || now)) / 1000); M.ultimo = now;
    if (E.inicia) E.inicia();
    let S = M.st && M.st.estilo === E ? M.st : null;
    if (S) { S.t += dt; if (S.salta && S.f !== 'fuera') { S.f = 'fuera'; S.llega(); } }
    E.actualiza(dt, S && S.f !== 'fuera' ? S : null);
    if (S && S.f === 'fuera' && S.hecho) { acabaTirada(); S = null; }
    c.setTransform(R2, 0, 0, R2, 0, 0); c.clearRect(0, 0, LW, LH);
    const V = E.vista; c.setTransform(R2 * V.es, 0, 0, R2 * V.es, R2 * V.dx, R2 * V.dy); c.lineJoin = 'round'; c.lineCap = 'round';
    E.dibuja(c, X, tab, now / 1000, S);
    M.parts = pinta(c, M.parts, dt);
  }

  /* ---------- la revelación (una capa encima de la pantalla del gashapón) ---------- */
  const F = { cv: null, c: null, W: 0, H: 0, d: 1, raf: 0, rev: null, plan: null, parts: [], sacudida: 0, ultimo: 0, salta: false };
  function capa() {
    let cv = $('#gacha-fx'); if (cv) return cv;
    cv = document.createElement('canvas'); cv.id = 'gacha-fx'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true;
    cv.addEventListener('pointerdown', saltar); $('#scr-gacha').appendChild(cv); return cv;
  }
  function colocar() {   // la capa y la carta ocupan lo que se ve de la pantalla (que se puede deslizar)
    const scr = $('#scr-gacha'), cv = capa(), gr = $('#gacha-result'), d = Math.min(2, window.devicePixelRatio || 1);
    F.W = scr.clientWidth; F.H = scr.clientHeight; F.d = d; cv.style.top = scr.scrollTop + 'px'; cv.style.height = F.H + 'px'; cv.style.pointerEvents = 'auto';
    cv.width = Math.round(F.W * d); cv.height = Math.round(F.H * d); F.cv = cv; F.c = cv.getContext('2d'); cv.hidden = false;
    gr.style.top = scr.scrollTop + 'px'; gr.style.bottom = 'auto'; gr.style.height = F.H + 'px';
  }
  function saltar(e) { if (e) e.preventDefault(); if (!F.plan || F.plan.visto) return; F.salta = true; if (M.st) M.st.salta = true; }
  function tirada(rars, X, mostrar) {
    if (REDUCED) { setTimeout(mostrar, 250); return; }   // con «menos animaciones»: directo al premio
    if (F.raf) terminar(false);
    if (M.st) acabaTirada();
    const best = rars.reduce((a, r) => (RAR_ORDER[r] < RAR_ORDER[a] ? r : a)), cols = X ? X.colores : RARITY;
    // el aviso en la cúpula: casi siempre con legendaria (dorado) o épica (morado)… y alguna vez de farol
    const p = Math.random(), aviso = best === 'legendary' || best === 'mythic' ? (p < 0.75 ? '#ffcb3d' : p < 0.9 ? '#d08cff' : null) : best === 'epic' ? (p < 0.6 ? '#d08cff' : null) : p < 0.1 ? '#d08cff' : null;
    F.plan = { rars, best, cols, mostrar, visto: false, carta: -1 }; F.parts = []; F.rev = null; F.salta = false; F.sacudida = 0;
    colocar();
    const E = estiloDe(X); M.st = { estilo: E, f: E.primera, t: 0, clic: -1, aviso, col: BOLAS[Math.floor(rnd(0, 6))], llega: empieza };
    play('roll'); F.ultimo = performance.now(); F.raf = requestAnimationFrame(frame);
  }
  function empieza() {   // la bola sale de la trampilla de la máquina y empieza la revelación
    const P = F.plan, E = M.st ? M.st.estilo : estiloDe(null), V = E.vista, cvm = $('#gacha-cv'), r = cvm.getBoundingClientRect(), s = $('#scr-gacha').getBoundingClientRect(), k = r.width / LW || 1;
    const x0 = r.left - s.left + (V.dx + E.salida[0] * V.es) * k, y0 = r.top - s.top + (V.dy + E.salida[1] * V.es) * (r.height / LH || 1);
    F.rev = { t: 0, x0, y0, r0: 14 * V.es * k, col: M.st ? M.st.col : BOLAS[0], multi: P.rars.length > 1, sube: (P.best === 'legendary' || P.best === 'mythic') && Math.random() < 0.5 };
    if (F.salta) F.rev.t = 99;
  }
  function ensenar() {   // la carta (o la cuadrícula) de siempre, que entra con su animación
    const P = F.plan; if (P.visto) return; P.visto = true;
    const gr = $('#gacha-result'); gr.classList.add('fx'); P.mostrar();
    gr.querySelectorAll('.gt').forEach((b, i) => b.style.setProperty('--i', Math.min(i, 40)));
    const card = $('#gr-card'), s = $('#scr-gacha').getBoundingClientRect(); P.carta = card ? card.getBoundingClientRect().top - s.top : -1;
    if (F.cv) F.cv.style.pointerEvents = 'none';
  }
  function terminar(salida) {
    if (F.raf) cancelAnimationFrame(F.raf); F.raf = 0;
    if (F.plan && !F.plan.visto) ensenar();
    if (M.st) M.st.hecho = true;   // la máquina vuelve a su sitio en el siguiente dibujo (acaba del estilo)
    if (F.cv) F.cv.hidden = true;
    const gr = $('#gacha-result'); if (gr && (gr.hidden || salida)) { gr.classList.remove('fx'); gr.style.top = gr.style.bottom = gr.style.height = ''; }
    F.rev = null; F.plan = null; F.parts = [];
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - F.ultimo) / 1000); F.ultimo = now;
    const scr = $('#scr-gacha'); if (!scr || scr.hidden) { terminar(true); return; }
    const c = F.c; c.setTransform(F.d, 0, 0, F.d, 0, 0); c.clearRect(0, 0, F.W, F.H);
    if (F.sacudida > 0) { c.translate(rnd(-F.sacudida, F.sacudida), rnd(-F.sacudida, F.sacudida)); F.sacudida = Math.max(0, F.sacudida - dt * 40); }
    if (F.rev) (F.rev.multi ? varias : una)(c, dt);
    F.parts = pinta(c, F.parts, dt);
    if (F.plan.visto && $('#gacha-result').hidden) { terminar(false); return; }
    F.raf = requestAnimationFrame(frame);
  }
  const fondo = (c, a) => { c.fillStyle = `rgba(12,6,20,${a})`; c.fillRect(-30, -30, F.W + 60, F.H + 60); };
  function cartel(c, best, to) {   // «¡LEGENDARIA!» encima de la carta, si cabe
    const t = { legendary: '¡LEGENDARIA!', epic: '¡ÉPICA!', mythic: '¡MÍTICA!' }[best]; if (!t || F.plan.carta < 70 || to < 0.25) return;
    const k = back((to - 0.25) / 0.4); c.save(); c.translate(F.W / 2, F.plan.carta - 30); c.scale(k, k); c.rotate(-0.05); texto(c, t, 0, 0, Math.min(38, F.W / 10), best === 'epic' ? '#e9c4ff' : '#ffcb3d', 8); c.restore();
  }
  function abre(x, y, best, C1, C2) {
    const g = top(best), leg = best === 'legendary' || best === 'mythic';
    play('gopen', g ? 1 : 0); F.sacudida = leg ? 14 : g ? 9 : 4;
    chispas(F.parts, x, y, leg ? 70 : g ? 45 : best === 'rare' ? 28 : 16, [C1, '#fff6ea', C2], leg ? 420 : 300);
    if (g) chispas(F.parts, x, y - 20, leg ? 80 : 35, CONF, 340, 'confeti');
  }
  function una(c, dt) {
    const R = F.rev, P = F.plan, W = F.W, H = F.H, cx = W / 2, cy = H * 0.42, rf = Math.min(46, W * 0.12);
    R.t += dt; const t = R.t, C1 = P.cols[P.best][1], C2 = P.cols[P.best][2], leg = P.best === 'legendary' || P.best === 'mythic', g = top(P.best), nW = TIEMBLA[P.best] || 1;
    const tVuela = 0.45, tTiembla = tVuela + nW * 0.5 + (R.sube ? 0.6 : 0), tAbre = tTiembla + (g ? 0.4 : 0.05);
    if (F.salta && !R.abierta && t < tAbre) R.t = tAbre;
    fondo(c, Math.min(0.82, t * 2.2));
    if (t < tAbre) {
      const k = ease(t / tVuela), x = lerp(R.x0, cx, k), r = lerp(R.r0, rf, k); let y = lerp(R.y0, cy, k) - Math.sin(k * Math.PI) * 70;
      let rot = 0, bump = 0, gcol = 'rgba(255,255,255,.9)', ga = 0.3 * k, grietas = 0;
      if (t > tVuela) {
        const w = (t - tVuela) / 0.5, i = Math.floor(w), f = w - i, ultimo = i >= nW - 1;
        grietas = Math.min(1, (t - tVuela) / (nW * 0.5));
        if (i < nW) { rot = Math.sin(f * TAU * 2) * 0.3 * (1 - f) * (1 + i * 0.3); bump = Math.sin(f * Math.PI) * 0.1 * (1 + i * 0.3);
          if (!R['w' + i]) { R['w' + i] = 1; play('gwobble', i + (ultimo && g ? 2 : 0)); chispas(F.parts, x, y, 5 + i * 4, ['#fff6ea', ultimo ? C1 : '#fff6ea'], 150 + i * 40, 'estrella'); F.sacudida = Math.max(F.sacudida, 1.5 + i * 1.5); } }
        if (R.sube) {   // la legendaria disfrazada: brilla morada… y de golpe se vuelve dorada
          const tc = tVuela + nW * 0.5 + 0.3, ep = (P.cols.epic || RARITY.epic)[1];
          gcol = ultimo ? (t > tc ? C1 : ep) : gcol;
          if (t > tc && !R.subida) { R.subida = 1; play('gupgrade'); F.sacudida = 10; R.destello = 1; chispas(F.parts, x, y, 34, [C1, '#fff6ea'], 340, 'estrella'); }
          if (t > tVuela + nW * 0.5 && t < tTiembla) { rot = Math.sin(t * 40) * 0.08; }
        } else if (ultimo) gcol = C1;
        ga = ultimo ? 0.6 + 0.25 * Math.sin(t * 18) : 0.35 + i * 0.1;
        if (t > tTiembla) { y -= ease((t - tTiembla) / Math.max(0.01, tAbre - tTiembla)) * 16; ga = 0.95; if (!R.tension && g) { R.tension = 1; play('gtension'); } }
        if (g && (ultimo || leg)) rayos(c, cx, cy, gcol, Math.min(0.3, (t - tVuela) * 0.25), 14, Math.max(W, H), 0.25);
      }
      brillo(c, x, y, r * 3.4, gcol, ga);
      capsula(c, x, y, r * (1 + bump), R.col, rot, 0, 1, grietas);
      if (R.destello) { c.globalAlpha = R.destello; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; R.destello = Math.max(0, R.destello - dt * 4); }
      if (t > 0.7) { c.globalAlpha = 0.55; texto(c, 'Toca para saltar', cx, H - 26, 13, '#fff6ea', 4); c.globalAlpha = 1; }
      return;
    }
    if (!R.abierta) { R.abierta = true; abre(cx, cy, P.best, C1, C2); }
    const to = t - tAbre;
    rayos(c, cx, cy, C1, leg ? 0.5 : g ? 0.4 : 0.22, leg ? 18 : 14, Math.max(W, H), leg ? 0.45 : 0.25);
    brillo(c, cx, cy, Math.min(W, H) * 0.55, C1, 0.55);
    if (to < 0.22) { c.globalAlpha = (1 - to / 0.22) * (leg ? 1 : 0.75); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (to < 0.6) capsula(c, cx, cy, rf, R.col, 0, ease(to / 0.35), 1 - to / 0.6);
    if (to > 0.1) ensenar();
    if (leg && Math.random() < 0.4) chispas(F.parts, rnd(0, W), -10, 1, CONF, 60, 'confeti');
    cartel(c, P.best, to);
  }
  function varias(c, dt) {
    const R = F.rev, P = F.plan, W = F.W, H = F.H, n = P.rars.length;
    if (!R.rejilla) {   // de la peor a la mejor: la mejor se abre la última
      const cols = n <= 10 ? 5 : 10, filas = Math.ceil(n / cols), cw = Math.min(n <= 10 ? 66 : 34, (W - 32) / cols), x0 = W / 2 - (cols - 1) * cw / 2, y0 = H * 0.42 - (filas - 1) * cw * 1.1 / 2;
      const orden = P.rars.slice().sort((a, b) => RAR_ORDER[b] - RAR_ORDER[a]);
      R.rejilla = orden.map((rar, k) => ({ rar, x: x0 + (k % cols) * cw, y: y0 + Math.floor(k / cols) * cw * 1.1, col: BOLAS[k % 6] }));
      R.r = cw * 0.34; R.paso = n <= 10 ? 0.14 : 0.035; R.vuelo = n <= 10 ? 0.05 : 0.018;
    }
    const mejor = R.rejilla[n - 1], suspense = top(mejor.rar) ? 1.0 : 0.25, tLlegan = 0.45 + n * R.vuelo, tFin = tLlegan + 0.15 + n * R.paso + suspense + 0.45;
    if (F.salta && !R.saltada) { R.saltada = true; R.t = Math.max(R.t, tFin - 0.3); }
    R.t += dt; const t = R.t;
    fondo(c, Math.min(0.82, t * 2.2));
    if (P.visto) { if (top(mejor.rar)) rayos(c, W / 2, H / 2, P.cols[mejor.rar][1], 0.3, 16, Math.max(W, H), 0.3); return; }
    for (let k = 0; k < n; k++) {
      const G = R.rejilla[k], kf = ease((t - k * R.vuelo) / 0.45); if (kf <= 0) continue;
      const x = lerp(R.x0, G.x, kf), y = lerp(R.y0, G.y, kf) - Math.sin(kf * Math.PI) * 50, C1 = P.cols[G.rar][1];
      const tAbre = tLlegan + 0.15 + k * R.paso + (k === n - 1 ? suspense : 0);
      if (t < tAbre) {
        let rot = 0;
        if (k === n - 1 && t > tAbre - suspense) { const f = (t - tAbre + suspense) / suspense; rot = Math.sin(t * 26) * 0.25 * f; brillo(c, x, y, R.r * 3.2, f > 0.6 ? C1 : 'rgba(255,255,255,.9)', 0.4 + f * 0.4); if (!R.ws && top(G.rar)) { R.ws = 1; play('gtension'); } }
        capsula(c, x, y, R.r, G.col, rot); continue;
      }
      if (!G.abierta) { G.abierta = 1; const gg = top(G.rar); chispas(F.parts, G.x, G.y, gg ? 30 : 8, [C1, '#fff6ea'], gg ? 280 : 140); play(gg ? 'gopen' : 'pop', gg ? 1 : 0); if (gg) { F.sacudida = 7; chispas(F.parts, G.x, G.y, 30, CONF, 300, 'confeti'); } }
      const kk = back((t - tAbre) / 0.3);
      brillo(c, G.x, G.y, R.r * 2.6, C1, top(G.rar) ? 0.75 : 0.4);
      fs(c, cir(G.x, G.y, Math.max(0.1, R.r * 0.9 * kk)), C1, 2.5);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(G.x - R.r * 0.3, G.y - R.r * 0.35, R.r * 0.22 * kk, R.r * 0.14 * kk, -0.5, 0, TAU); c.fill();
      if (t - tAbre < 0.4) capsula(c, G.x, G.y, R.r, G.col, 0, ease((t - tAbre) / 0.3), 1 - (t - tAbre) / 0.4);
    }
    if (t > 0.7 && t < tFin) { c.globalAlpha = 0.55; texto(c, 'Toca para saltar', W / 2, H - 26, 13, '#fff6ea', 4); c.globalAlpha = 1; }
    if (t > tFin) ensenar();
  }
  // para los estilos: las ayudas de dibujo y las chispas de la máquina
  const util = { TAU, BOLAS, fs, cir, rec, texto, capsula, brillo, ease, easeIn, easeIO, back, lerp, rnd, chispas: (x, y, n, cols, v, tipo) => chispas(M.parts, x, y, n, cols, v, tipo) };
  return { maquina, tirada, estilo: (nombre, e) => { ESTILOS[nombre] = e; }, util };
})();

;
// Fans Of · Gashapón animado: la máquina clásica (la de todas las máquinas que no traen otro estilo). Cúpula con bolas que se mueven de verdad (física),
// manivela y bombillas; al tirar, las bolas se revuelven y una cae por dentro (se ve por la ventanita) hasta la trampilla. Se dibuja en un espacio de 360 de ancho.
// Es un estilo de GACHA_FX (gachapon-anim.js): fases gira → compuerta → tubo → bandeja → fuera.
'use strict';
(() => {
  const { TAU, BOLAS, fs, cir, rec, texto, capsula, brillo, ease, easeIn, lerp, rnd, chispas } = GACHA_FX.util;
  const GX = 180, GY = 168, GR = 104;
  const COLORES = { ab: ['#e63946', '#b0213a', '#8a1f30'], eq: ['#2e6fd8', '#1d3f8a', '#173d8f'] };   // cuerpo, detalles, base (las máquinas de un juego traen las suyas: X.maquina)
  let bolas = null, manivela = 0;
  const nuevaBola = (x, y) => ({ x, y, vx: rnd(-40, 40), vy: 0, r: 14, col: BOLAS[Math.floor(rnd(0, 6))], rot: rnd(0, 6) });
  function fisica(dt) {
    const n = bolas.length;
    for (const b of bolas) {
      b.vy += 1000 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * dt * 0.05;
      const dx = b.x - GX, dy = b.y - GY, d = Math.hypot(dx, dy), lim = GR - b.r - 4;
      if (d > lim) { const nx = dx / d, ny = dy / d; b.x = GX + nx * lim; b.y = GY + ny * lim; const vn = b.vx * nx + b.vy * ny; if (vn > 0) { b.vx -= 1.45 * vn * nx; b.vy -= 1.45 * vn * ny; } b.vx *= 0.985; }
    }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = bolas[i], b = bolas[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
      if (d < m && d > 0.01) { const nx = dx / d, ny = dy / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const im = -1.25 * rv / 2; a.vx -= im * nx; a.vy -= im * ny; b.vx += im * nx; b.vy += im * ny; } }
    }
  }
  GACHA_FX.estilo('clasica', {
    primera: 'gira', vista: { es: 0.74, dx: 16.8, dy: -28.9 }, salida: [180, 440],
    inicia() { if (!bolas) { bolas = []; for (let i = 0; i < 24; i++) bolas.push(nuevaBola(GX + rnd(-60, 60), 120 + rnd(0, 90))); } },
    acaba(S) { if (S.quitada) { bolas.push(nuevaBola(GX + rnd(-10, 10), 80)); S.quitada = false; } },   // la bola que salió vuelve a caer en la cúpula
    actualiza(dt, S) {
      for (let s = 0; s < 3; s++) fisica(dt / 3);
      if (!S) return;
      if (S.f === 'gira') {
        manivela += dt * 9; if (Math.floor(S.t / 0.2) !== S.clic) { S.clic = Math.floor(S.t / 0.2); play('gcrank'); }
        for (const b of bolas) if (Math.random() < 0.25) { b.vy -= rnd(500, 1100); b.vx += rnd(-420, 420); }
        if (S.aviso && S.t > 0.35 && Math.random() < 0.55) { const a = rnd(0, TAU), r = rnd(0, 80); chispas(GX + Math.cos(a) * r, GY + Math.sin(a) * r, 1, [S.aviso, '#fff6ea'], 40, 'estrella'); }
        if (S.t > 0.9) { let k = 0; bolas.forEach((b, i) => { if (b.y > bolas[k].y) k = i; }); const b = bolas.splice(k, 1)[0]; S.quitada = true; S.bx = b.x; S.by = b.y; S.f = 'compuerta'; S.t = 0; }
      } else if (S.f === 'compuerta') { if (S.t > 0.22) { S.f = 'tubo'; S.t = 0; play('clank'); } }
      else if (S.f === 'tubo') { if (S.t > 0.42) { S.f = 'bandeja'; S.t = 0; play('land'); } }
      else if (S.f === 'bandeja') { if (S.t > 0.32) { S.f = 'fuera'; S.llega(); } }
    },
    dibuja(c, X, tab, t, S) {
      const MC = X ? X.maquina : COLORES[tab] || COLORES.ab, nombre = X ? X.nombre : tab === 'eq' ? 'EQUIPO' : 'HABILIDADES';
      fs(c, cc => cc.ellipse(180, 506, 118, 12, 0, 0, TAU), 'rgba(0,0,0,.35)', 0);
      fs(c, rec(78, 468, 204, 32, 12), MC[2], 4);
      fs(c, rec(84, 276, 192, 200, 24), MC[0], 4); fs(c, rec(92, 286, 14, 180, 7), 'rgba(255,255,255,.16)', 0);
      fs(c, rec(104, 290, 152, 32, 11), OL, 0); texto(c, nombre, 180, 307, nombre.length > 10 ? 14 : 17, '#ffcb3d', 0);
      for (let i = 0; i < 9; i++) {   // bombillas: despacio en reposo, deprisa al tirar; con aviso dorado se encienden todas
        const x = 100 + i * 20, on = S && S.f === 'gira' ? (Math.floor(t * 16) + i) % 3 === 0 : (Math.floor(t * 3) + i) % 3 === 0, oro = S && S.aviso === '#ffcb3d' && S.f === 'gira' && S.t > 0.5;
        fs(c, cir(x, 333, 4.5), oro ? '#ffcb3d' : on ? '#fff6a8' : 'rgba(0,0,0,.28)', 2); if (on || oro) brillo(c, x, 333, 12, oro ? '#ffcb3d' : '#fff6a8', 0.5);
      }
      fs(c, rec(102, 350, 42, 62, 11), MC[1], 3.5); fs(c, rec(118, 360, 10, 30, 4), OL, 0);
      c.save(); c.translate(238, 380); fs(c, cir(0, 0, 25), '#ffcb3d', 4); c.rotate(manivela); fs(c, rec(-21, -6, 42, 12, 6), '#e0a92a', 3.5); fs(c, cir(17, 0, 7), '#fff6ea', 3); c.restore();
      fs(c, rec(158, 338, 44, 74, 14), 'rgba(20,10,34,.85)', 4);
      if (S && S.f === 'tubo') { c.save(); c.beginPath(); rrPath(c, 160, 340, 40, 70, 12); c.clip(); capsula(c, 180, lerp(300, 430, easeIn(S.t / 0.42)), 14, S.col, S.t * 8); c.restore(); }
      c.save(); c.beginPath(); rrPath(c, 160, 340, 40, 70, 12); c.clip(); c.fillStyle = 'rgba(190,230,255,.16)'; c.fillRect(160, 340, 40, 70); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(165, 342, 6, 66); c.restore();
      fs(c, rec(138, 420, 84, 44, 14), OL, 0);
      const flap = S && (S.f === 'bandeja' || (S.f === 'fuera' && !S.hecho)) ? 1 : S && S.f === 'tubo' ? ease((S.t - 0.3) / 0.12) : 0;
      if (S && S.f === 'bandeja') { const k = S.t / 0.32, b = Math.abs(Math.sin(k * Math.PI * 2.2)) * (1 - k) * 14; capsula(c, 180, 440 - b, 14, S.col, k * 3); }
      fs(c, rec(140, 420, 80, 20 * (1 - flap) + 3, 7), MC[1], 3);
      texto(c, 'MICROBLIZZ', 180, 486, 11, 'rgba(255,255,255,.7)', 0);
      fs(c, rec(126, 252, 108, 32, 12), '#c9d2e3', 4); c.fillStyle = '#9ca3af'; c.fillRect(128, 262, 104, 8);
      if (S && S.f === 'compuerta') { const k = easeIn(S.t / 0.22); capsula(c, lerp(S.bx, 180, k), lerp(S.by, 268, k), 14, S.col, S.t * 6); }
      fs(c, cir(GX, GY, GR + 4), 'rgba(160,210,255,.14)', 0);
      c.save(); c.beginPath(); c.arc(GX, GY, GR, 0, TAU); c.clip(); for (const b of bolas) capsula(c, b.x, b.y, b.r, b.col, b.rot); c.restore();
      c.beginPath(); c.arc(GX, GY, GR + 4, 0, TAU); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
      c.beginPath(); c.arc(GX - 4, GY - 4, GR - 14, Math.PI * 1.12, Math.PI * 1.42); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
      fs(c, cir(GX + 52, GY - 58, 6), 'rgba(255,255,255,.6)', 0);
      fs(c, rec(148, 54, 64, 18, 7), MC[0], 4); fs(c, cir(180, 50, 9), '#ffcb3d', 3.5);
    },
  });
})();

;
// Fans Of · LA MÁQUINA DE GANCHO, un estilo del gashapón animado (gachapon-anim.js): la usan las Cartas de Rumble («LA GARRA DEL CEO») y la máquina CASA
// de Rouflage (muebles y escenarios). El cartel de arriba sale de la máquina (X.cartel; sin él, el del Rumble). Se pasó a core el 25-10-2026 desde games/rumble/js/14e-garra.js.
// Una máquina de gancho: la garra va hasta una cápsula, baja, la coge, la sube y la lleva a la salida. Si viene algo bueno (o de farol), por el camino tiembla
// y «¡QUE SE CAE!». Se dibuja en un espacio de 360 de ancho. Fases: mueve → baja → coge → sube1 → (tensa) → sube2 → vuelve → suelta → cae → trampilla → fuera.
'use strict';
(() => {
  const { TAU, BOLAS, fs, cir, rec, texto, capsula, brillo, easeIn, easeIO, back, lerp, rnd, chispas } = GACHA_FX.util;
  const CASA = 263, ARRIBA = 140;   // donde descansa la garra: encima de la salida
  const DUR = { mueve: 0.6, baja: 0.5, coge: 0.2, sube1: 0.35, tensa: 0.85, sube2: 0.3, vuelve: 0.6, suelta: 0.2, cae: 0.35, trampilla: 0.3 };
  const SIG = { mueve: 'baja', baja: 'coge', coge: 'sube1', tensa: 'sube2', sube2: 'vuelve', vuelve: 'suelta', suelta: 'cae', cae: 'trampilla', trampilla: 'fuera' };
  const G = { pila: null, cx: CASA, cy: ARRIBA, a: 0.6 };   // a: lo abiertas que están las pinzas
  function garra(c, x, y, a) {
    fs(c, rec(x - 16, 104, 32, 14, 5), '#c9d2e3', 3);
    c.beginPath(); c.moveTo(x, 118); c.lineTo(x, y - 14); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#9ca3af'; c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 7, y - 2); c.lineTo(x + s * (10 + Math.sin(a) * 18), y + 14); c.lineTo(x + s * (4 + Math.sin(a) * 10), y + 28); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#ffcb3d'; c.stroke(); }
    fs(c, rec(x - 13, y - 18, 26, 18, 6), '#ffcb3d', 3.5); fs(c, cir(x, y - 9, 3), OL, 0);
  }
  GACHA_FX.estilo('garra', {
    primera: 'mueve', vista: { es: 0.7, dx: 24, dy: -9.8 }, salida: [263, 414],
    inicia() { if (G.pila) return; G.pila = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - (r % 2); i++) G.pila.push({ x: 78 + i * 28 + (r % 2) * 14 + rnd(-3, 3), y: 352 - r * 22 + rnd(-2, 2), col: BOLAS[(i + r * 2) % 6], rot: rnd(-0.6, 0.6) }); },
    acaba(S) { if (S.cogida) { G.pila.push(S.p); S.cogida = false; } G.a = 0.6; },   // la cápsula vuelve al montón
    actualiza(dt, S) {
      if (!S) { G.cy = ARRIBA; G.cx = CASA + Math.sin(performance.now() / 700) * 3; return; }   // en reposo se balancea un poco
      if (!S.p) { const arriba = G.pila.filter(p => p.y < 335), de = arriba.length ? arriba : G.pila; S.p = de[Math.floor(rnd(0, de.length))]; S.col = S.p.col; S.x0 = G.cx; }
      const P = S.p, k = Math.min(1, S.t / DUR[S.f]);
      if (S.f === 'mueve') G.cx = lerp(S.x0, P.x, easeIO(k));
      else if (S.f === 'baja') G.cy = lerp(ARRIBA, P.y - 16, easeIO(k));
      else if (S.f === 'coge') G.a = lerp(0.6, 0.1, k);
      else if (S.f === 'sube1') G.cy = lerp(P.y - 16, 220, easeIO(k));
      else if (S.f === 'tensa') {   // se le escurre: las pinzas se abren y cierran, la cápsula baila
        G.a = 0.1 + Math.abs(Math.sin(S.t * 14)) * 0.18; G.cx = P.x + Math.sin(S.t * 40) * 2.5;
        if (Math.floor(S.t / 0.28) !== S.clic) { S.clic = Math.floor(S.t / 0.28); play('gwobble', S.clic); if (S.aviso) chispas(G.cx, G.cy + 20, 2, [S.aviso, '#fff6ea'], 60, 'estrella'); }
      }
      else if (S.f === 'sube2') { G.a = 0.1; G.cx = P.x; G.cy = lerp(220, ARRIBA, easeIO(k)); }
      else if (S.f === 'vuelve') G.cx = lerp(P.x, CASA, easeIO(k));
      else if (S.f === 'suelta') G.a = lerp(0.1, 0.6, k);
      if (['mueve', 'baja', 'vuelve'].includes(S.f) && Math.floor(S.t / 0.15) !== S.clic) { S.clic = Math.floor(S.t / 0.15); play('gcrank'); }   // el motor
      if (['sube1', 'tensa', 'sube2', 'vuelve'].includes(S.f)) { S.hx = G.cx; S.hy = G.cy + 18; }
      if (k < 1) return;
      if (S.f === 'coge') { G.pila.splice(G.pila.indexOf(P), 1); S.cogida = true; S.hx = G.cx; S.hy = G.cy + 18; play('clank'); }
      const sig = S.f === 'sube1' ? (S.aviso ? 'tensa' : 'sube2') : SIG[S.f];
      if (sig === 'tensa') play('gtension');
      if (sig === 'cae') play('pop');
      if (sig === 'trampilla') play('land');
      S.f = sig; S.t = 0; S.clic = -1;
      if (sig === 'fuera') S.llega();
    },
    dibuja(c, X, tab, t, S) {
      const MC = X ? X.maquina : ['#8b3dff', '#5b21b6', '#4c1d95'];
      fs(c, cc => cc.ellipse(180, 514, 140, 12, 0, 0, TAU), 'rgba(0,0,0,.35)', 0);
      fs(c, rec(40, 82, 280, 422, 20), MC[0], 4); fs(c, rec(48, 90, 10, 400, 5), 'rgba(255,255,255,.15)', 0);
      // el cartel, con bombillas que parpadean (deprisa al tirar)
      fs(c, rec(34, 22, 292, 64, 16), MC[2], 4);
      for (let i = 0; i < 16; i++) { const on = (Math.floor(t * (S ? 10 : 3)) + i) % 2 === 0, x = 46 + i * 17.8; fs(c, cir(x, 29, 3.4), on ? '#fff6a8' : 'rgba(0,0,0,.3)', 1.6); fs(c, cir(x, 79, 3.4), on ? 'rgba(0,0,0,.3)' : '#fff6a8', 1.6); }
      c.save(); c.shadowColor = '#ff5fa8'; c.shadowBlur = 14 + 6 * Math.sin(t * 6); texto(c, (X && X.cartel) || 'LA GARRA DEL CEO', 180, 55, 22, '#ffe14d', 6); c.restore();
      // la vitrina: el montón de cápsulas, la salida y la garra
      fs(c, rec(58, 100, 244, 274, 12), '#160b2e', 3.5);
      fs(c, rec(62, 104, 236, 8, 3), '#c9d2e3', 2.5);
      for (const p of G.pila) capsula(c, p.x, p.y, 14, p.col, p.rot);
      fs(c, rec(234, 268, 60, 104, 8), MC[2], 3.5); texto(c, 'SALIDA', 264, 288, 11, '#e9c4ff', 0);
      if (S && S.cogida && S.hx != null && ['sube1', 'tensa', 'sube2', 'vuelve'].includes(S.f)) capsula(c, S.hx + (S.f === 'tensa' ? Math.sin(t * 30) * 2 : 0), S.hy + (S.f === 'tensa' ? Math.abs(Math.sin(t * 14)) * 4 : 0), 14, S.col, S.f === 'tensa' ? Math.sin(t * 22) * 0.3 : 0);
      if (S && S.f === 'suelta') capsula(c, CASA, lerp(G.cy + 18, 250, easeIn(S.t / DUR.suelta)), 14, S.col, 0);
      if (S && S.f === 'cae') { c.save(); c.beginPath(); c.rect(234, 100, 60, 168); c.clip(); capsula(c, CASA, lerp(250, 300, easeIn(S.t / DUR.cae)), 14, S.col, S.t * 6); c.restore(); }
      garra(c, G.cx, G.cy, G.a);
      if (S && S.f === 'tensa') { const k = back(S.t / 0.3); c.save(); c.translate(150, 170); c.scale(k, k); c.rotate(-0.08 + Math.sin(t * 30) * 0.03); texto(c, '¡QUE SE CAE!', 0, 0, 22, '#ff8a8a', 6); c.restore(); if (S.aviso) brillo(c, G.cx, G.cy + 18, 40, S.aviso, 0.35 + 0.2 * Math.sin(t * 20)); }
      c.fillStyle = 'rgba(190,230,255,.08)'; c.fillRect(60, 102, 240, 270); c.beginPath(); c.moveTo(80, 104); c.lineTo(100, 104); c.lineTo(70, 360); c.lineTo(62, 360); c.closePath(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill();
      // el panel: palanca (se inclina hacia donde va la garra), botón (se hunde al bajar) y trampilla
      fs(c, rec(52, 384, 256, 110, 14), MC[1], 3.5);
      const jx = S && S.f === 'mueve' ? -8 : S && S.f === 'vuelve' ? 8 : 0;
      fs(c, cc => cc.ellipse(96, 446, 24, 10, 0, 0, TAU), OL, 0);
      c.beginPath(); c.moveTo(96, 446); c.lineTo(96 + jx, 418); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#c9d2e3'; c.stroke(); fs(c, cir(96 + jx, 414, 11), '#ff3348', 3.5);
      fs(c, cc => cc.ellipse(156, 446, 20, 9, 0, 0, TAU), OL, 0); fs(c, cc => cc.ellipse(156, S && S.f === 'baja' ? 444 : 440, 17, 8, 0, 0, TAU), '#ffcb3d', 3);
      fs(c, rec(232, 392, 62, 50, 12), OL, 0);
      if (S && S.f === 'trampilla') { const k = S.t / DUR.trampilla, b = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 10; capsula(c, CASA, 418 - b, 14, S.col, k * 3); }
      fs(c, rec(234, 392, 58, S && (S.f === 'trampilla' || (S.f === 'fuera' && !S.hecho)) ? 6 : 22, 8), MC[0], 3);
      texto(c, X ? X.nombre : 'CARTAS', 180, 478, 13, 'rgba(255,255,255,.8)', 0);
    },
  });
})();

;
// Fans Of · PROBABILIDADES: la sección de la tienda con las tablas de porcentajes del gashapón (rareza, cada objeto y la calidad).
// Se calcula con las mismas cifras que usan el gashapón y el servidor (ECON.odds, los catálogos y QTIERS), así que no hay números escritos a mano.
// Una máquina propia de un juego sale aquí si en MAQUINAS tiene probs() -> { nombre, rareza: [[rareza, %]], lista: { rareza: [[nombre, %]] }, nota }.
'use strict';
const pct = v => fmtV(String(Math.round(v * 100) / 100)) + ' %';
function probsMaquina(kind) {
  const DB = kind === 'ab' ? ABILITIES : ITEMS, O = ECON.odds, lista = {};
  for (const r of ['legendary', 'epic', 'rare', 'common', 'basic']) {
    const ok = k => DB[k].rar === r && !DB[k].pass && enCatalogo(DB, k), ids = Object.keys(DB);
    const general = ids.filter(k => ok(k) && (kind === 'ab' || !DB[k].fac)), fp = kind === 'eq' ? ids.filter(k => ok(k) && DB[k].fac && isUnlocked(DB[k].fac)) : [];
    const gp = fp.length ? 0.5 : 1;   // en el equipo, la mitad de las veces sale uno de una facción que ya tienes
    lista[r] = general.map(k => [DB[k].name, O[r] * gp / general.length]).concat(fp.map(k => [DB[k].name, O[r] * 0.5 / fp.length]));
  }
  return { nombre: kind === 'ab' ? 'HABILIDADES' : 'OBJETOS DE EQUIPO', rareza: ['legendary', 'epic', 'rare', 'common', 'basic'].filter(r => O[r]).map(r => [r, O[r]]), lista,
    nota: kind === 'eq' ? 'En el equipo, la mitad de las veces sale un objeto de una facción que ya tienes (si tienes alguna) y la otra mitad uno general.' : '' };
}
function probsHtml() {
  const maqs = [probsMaquina('ab'), probsMaquina('eq')].concat(Object.values(MAQUINAS).filter(m => m.probs).map(m => m.probs()));
  const rn = r => RARITY[r] ? RARITY[r][0] : r, tabla = (cab, filas) => `<table class="probs-t"><tr><th>${cab[0]}</th><th>${cab[1]}</th></tr>${filas.map(f => `<tr><td>${f[0]}</td><td>${f[1]}</td></tr>`).join('')}</table>`;
  const una = m => `<h4 class="ol">${m.nombre}</h4>${tabla(['Rareza', 'Probabilidad'], m.rareza.map(([r, p]) => [rn(r), pct(p)]))}`
    + Object.keys(m.lista).filter(r => m.lista[r].length).map(r => `<details class="probs-sub"><summary>${rn(r)}: cada objeto</summary>${tabla(['Objeto', 'Probabilidad'], m.lista[r].map(([n, p]) => [n, pct(p)]))}</details>`).join('')
    + (m.nota ? `<p class="small-print">${m.nota}</p>` : '');
  return `<details class="probs"><summary class="ol">PROBABILIDADES DEL GASHAPÓN</summary><div class="probs-body">`
    + `<p class="small-print">Son las probabilidades reales de cada tirada, sin contar las garantías. Las calcula el servidor con las mismas cifras que se enseñan aquí. Comprar gemas o oro no cambia ninguna.</p>`
    + maqs.map(una).join('')
    + `<h4 class="ol">CALIDAD DE CADA COPIA</h4>${tabla(['Calidad', 'Probabilidad'], QTIERS.map(t => [t.name, pct(t.p)]))}`
    + `<p class="small-print">Garantías: una épica o mejor como mucho cada ${ECON.pityEpic} tiradas, una legendaria a las ${pityLegObj()} y una copia de calidad Director (excelente) o mejor como mucho cada ${ECON.pityQ}. Cada bloque de 10 tiradas trae al menos una épica.</p>`
    + `</div></details>`;
}

;
// Fans Of · TIENDA (de prueba: no se cobra nada). El regalo diario, los packs de oro y de gemas de SHOP y la oferta de broma.
// Un juego puede enganchar 'tienda' para añadir sus propias ofertas a la fila del regalo (#gift-row) cuando se pinta.
// Un sistema puede añadir pestañas propias con TIENDA_SECCIONES.registra(id, { nombre, activa, pinta(caja) }) (la tienda de gemas, core/js/sistema/tienda-fija.js).
'use strict';
const eur = v => v.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(v) ? 0 : 2 });
let shopTab = 'gold', jokeT = 0;
// las pestañas que añaden otros sistemas: salen solo mientras activa() diga que sí, detrás de Oro y Gemas, en el orden en que se registran
const TIENDA_SECCIONES = (() => {
  const lista = new Map();
  const tr = t => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(t) : t);
  function asegura() {
    const base = document.querySelector('#scr-shop .tabs'); if (!base) return;
    // las pestañas de estos sistemas van en su propia fila, debajo de Oro, Gemas y Caos, para que no se corten en pantallas estrechas
    let t = document.querySelector('#scr-shop .tabs-nuevas');
    if (!t) { t = document.createElement('div'); t.className = 'tabs tabs-nuevas'; t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Secciones nuevas'); base.after(t); }
    for (const [id, S] of lista) {
      let b = t.querySelector(`[data-st="${id}"]`); const on = !!S.activa();
      if (on && !b) {
        b = document.createElement('button'); b.className = 'tab ol'; b.dataset.st = id; b.setAttribute('aria-pressed', 'false'); b.textContent = tr(S.nombre);
        b.addEventListener('click', () => { shopTab = id; play('select'); buildShop(); }); t.appendChild(b);
      } else if (!on && b) { b.remove(); if (shopTab === id) shopTab = 'gold'; }
    }
    t.hidden = !t.children.length;
  }
  return {
    registra(id, S) { lista.set(id, S); },
    asegura,
    // pinta la pestaña si es de un sistema; devuelve true si lo era
    pinta(id, caja) { const S = lista.get(id); if (!S || !S.activa()) return false; S.pinta(caja); return true; },
  };
})();
const PILE = (n, gem) => { // dibujo de un montón de monedas o gemas, más alto cuanto más grande el pack
  let o = ''; const k = Math.min(6, n), POS = [[30, 38], [17, 38], [43, 38], [23.5, 28], [36.5, 28], [30, 18]];
  for (let i = 0; i < k; i++) { const [x, y] = POS[i];
    o += gem ? `<path transform="translate(${x - 9} ${y - 9}) scale(.9)" d="M5 3h10l4 5-9 10L1 8z" fill="#ff5fd2" stroke="#20102c" stroke-width="1.6" stroke-linejoin="round"/>` : `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#ffcb3d" stroke="#20102c" stroke-width="1.6"/><ellipse cx="${x}" cy="${y - 1}" rx="5" ry="2.4" fill="none" stroke="#c48a10" stroke-width="1.2"/>`; }
  return `<svg viewBox="0 0 60 48" aria-hidden="true">${o}</svg>`;
};
function bonusPct(list, p) { const base = list[0].amt / list[0].eur, r = p.amt / p.eur; const b = Math.floor((r / base - 1) * 100); return b > 0 ? b : 0; }
function giftReady() { return SAVE.giftDay !== todayStr(); }
function jokeClock() { const now = new Date(), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1); const s = Math.floor((end - now) / 1000); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':'); }
function buildShop() {
  TIENDA_SECCIONES.asegura();
  if (typeof ENERGIA !== 'undefined') { ENERGIA.aseguraTab(); if (!ENERGIA.estado) ENERGIA.cargar(); }   // si aún no se había preguntado, se pregunta ahora y la pestaña sale al llegar la respuesta
  for (const b of document.querySelectorAll('[data-st]')) b.setAttribute('aria-pressed', String(b.dataset.st === shopTab));
  const nota = document.querySelector('#scr-shop .shop-note'); if (nota && MONEDAS.activo()) nota.innerHTML = '<b>Tienda de Microblizz</b> · Las gemas solo se compran con dinero real y nunca entran en el azar. El oro solo se gana jugando.';
  const g = SHOP.gift, ready = giftReady();
  $('#gift-row').innerHTML = `<div class="pack gift"><div class="pk-ic">${PILE(2)}</div><div><div class="pk-name ol">Regalo del becario</div><div class="pk-note">Gratis una vez al día: ${g.gold} de oro y ${g.gems} gemas. Se lo ha «encontrado» en la oficina de Microblizz.</div></div><button class="btn-price ol" id="btn-gift" ${ready ? '' : 'disabled'}>${ready ? 'GRATIS' : 'MAÑANA'}</button></div>`;
  $('#btn-gift').onclick = () => {
    if (!giftReady()) return;
    SAVE.giftDay = todayStr(); ECO.ganar('regalo-diario', g); missionEvent('gift', 1); saveGame(); play('crown'); updateWallets(); buildShop(); toast(`+${g.gold} de oro y +${g.gems} gemas`);
  };
  fire('tienda');
  if (shopTab === 'caos') { const l = $('#shop-list'); clearInterval(jokeT); ENERGIA.seccion(l); return; }
  if (TIENDA_SECCIONES.pinta(shopTab, $('#shop-list'))) { clearInterval(jokeT); return; }   // la sección del caos primordial es común a todos los juegos (core/js/sistema/energia.js)
  const L = SHOP[shopTab], gem = shopTab === 'gems', dos = MONEDAS.activo();   // dos: las dos monedas (PLAN-MONEDAS.md): el oro no se vende, las gemas solo con dinero real (o con mucho oro)
  let h = '';
  if (!gem) { const J = SHOP.joke; h += `<div class="pack joke"><span class="joke-flag">¡OFERTA!</span><div class="pk-ic">${PILE(6)}</div><div><div class="pk-name ol">${J.name}</div><div class="pk-amt ol">${COIN_SVG}${fmt(J.amt)}</div><div class="pk-note">¡Oferta irrepetible! (se repite cada día) · Termina en <span class="countdown" id="joke-clock">${jokeClock()}</span></div></div><button class="btn-price ol" id="btn-joke"><small>${eur(J.was)}</small>${eur(J.eur)}</button></div>`; }
  if (dos && !gem) h += `<div class="pack cambio"><div class="pk-ic">${PILE(3)}</div><div><div class="pk-name ol">El oro no se vende</div><div class="pk-note">Se gana jugando: partidas, misiones, logros, horas extra y el pase. Con él pagas el gashapón y los niveles de tus cartas.</div></div></div>`;
  if (dos && MONEDAS.conf().cambio > 0) h += `<div class="pack cambio"><div class="pk-ic">${PILE(3)}</div><div><div class="pk-name ol">Cambiar oro por gemas</div><div class="pk-amt ol">${COIN_SVG}${fmt(MONEDAS.conf().cambio)} <span class="pk-plus">=</span> ${GEM_SVG}1</div><div class="pk-note">Jugando mucho también se llega: sale caro, pero nunca al revés. El cambio no se deshace.</div></div><button class="btn-price ol" id="btn-cambio">CAMBIAR YA</button></div>`;
  if (!(dos && !gem)) h += L.map(p => { const b = bonusPct(L, p); return `<div class="pack${gem ? ' gem' : ''}"><div class="pk-ic">${PILE(1 + L.indexOf(p) + (L.indexOf(p) > 2 ? 1 : 0), gem)}</div><div><div class="pk-name ol">${p.name}${b ? `<span class="pk-bonus">+${b} % extra</span>` : ''}</div><div class="pk-amt ol">${gem ? GEM_SVG : COIN_SVG}${fmt(p.amt)}</div>${p.note ? `<div class="pk-note">${p.note}</div>` : ''}</div><button class="btn-price ol" data-buy="${p.id}">${eur(p.eur)}</button></div>`; }).join('');
  if (dos) h += `<p class="small-print">${gem ? 'Las gemas solo se compran con dinero real (y caen poco a poco jugando). Nunca entran en el azar ni se cambian por oro: pagan el pase, los cosméticos y las ventajas. Con oro de sobra puedes cambiarlo por gemas, nunca al revés. Los «% extra» se comparan con el pack más pequeño.' : 'Juego limpio: esto no es un pay to win. El oro solo se gana jugando y es lo único que paga el gashapón y los niveles de tus cartas, así que el dinero real nunca compra tiradas del gashapón. Lo que se compra con dinero (las gemas) paga el pase, los cosméticos y las ventajas, y nunca entra en el azar. Con oro de sobra puedes cambiarlo por gemas, nunca al revés. La experiencia tampoco se vende.'}</p>`;
  else h += `<p class="small-print">${gem ? 'Las gemas sirven para el gashapón (50 gemas por tirada: unos 0,50 € con el pack pequeño) y, más adelante, para aspectos.' : 'El oro sirve para subir de nivel tus cartas. La experiencia no se vende: siempre hay que jugar.'} Los «% extra» se comparan con el pack más pequeño. Precios de prueba: en esta versión no se cobra nada.</p>`;
  h += probsHtml();
  const list = $('#shop-list'); list.innerHTML = h;
  list.querySelectorAll('[data-buy]').forEach(b => { b.onclick = () => {
    const p = L.find(x => x.id === b.dataset.buy); play('select');
    if (dos) {   // con la app de Android cobra Google y el servidor entrega (r.real); en desarrollo es de prueba y se da aquí
      MONEDAS.compraReal('¿COMPRAR?', `${p.name}<span class="big">${GEM_SVG} ${fmt(p.amt)}</span>por <b>${eur(p.eur)}</b>`, r => {
        if (!(r && r.real)) { ECO.ganar('compra', { gems: p.amt }); saveGame(); }
        play('win'); updateWallets(); toast(`+${fmt(r && r.real ? r.gemas || p.amt : p.amt)} gemas · Microblizz te da las gracias`);
      }, `${AJUSTES.id}_gemas_${p.amt}`);
      return;
    }
    confirmBox('¿COMPRAR?', `${p.name}<span class="big">${gem ? GEM_SVG : COIN_SVG} ${fmt(p.amt)}</span>por <b>${eur(p.eur)}</b><small>Versión de prueba: no se cobra nada y te lo llevas gratis.</small>`, 'COMPRAR', () => {
      ECO.ganar('compra', gem ? { gems: p.amt } : { gold: p.amt });
      saveGame(); play('win'); updateWallets(); toast(`+${fmt(p.amt)} ${gem ? 'gemas' : 'de oro'} · Microblizz te da las gracias`);
    });
  }; });
  const cb = $('#btn-cambio'); if (cb) cb.onclick = () => { play('select'); MONEDAS.ventanaCambio(() => buildShop()); };
  const jb = $('#btn-joke'); if (jb) jb.onclick = () => { play('deny'); confirmBox('AGOTADO', `Se lo ha quedado el CEO de Microblizz.<small>Además, el precio tachado nunca existió: es un truco para que parezca una ganga. Así lo hacen ellos. Aquí, no.</small>`, null); };
  clearInterval(jokeT); jokeT = setInterval(() => { const c = $('#joke-clock'); if (!c || $('#scr-shop').hidden) { clearInterval(jokeT); return; } c.textContent = jokeClock(); }, 1000);
}
function openShop(tab) { if (tab) shopTab = tab; updateWallets(); show('scr-shop'); buildShop(); }
$('#btn-shop').addEventListener('click', () => { play('select'); openShop(); });
for (const b of document.querySelectorAll('[data-st]')) b.addEventListener('click', () => { shopTab = b.dataset.st; play('select'); buildShop(); });

;
// Fans Of · HORAS EXTRA (1/2): el minijuego del menú. Lo que gana por hora, la ventana para elegir líder y la de cobrar. La escena está en horas-extra-escena.js
// Aquí está todo: lo que gana por hora, la ventana para elegir líder, la de cobrar y la escena animada (cada líder hace su especial).
//
// Cada juego dice:
//   idlePower(fac)    el poder de ese líder (1 = nivel 1 sin nada): de él sale cuánto gana por hora
//   idleFrame(dt)     hay que llamarla en cada fotograma mientras se ve el menú
// y puede enganchar (ver hook en core/js/sistema/utiles.js):
//   'idle.ui'         después de pintar el panel (para añadirle botones)
//   'idle.box'        después de montar la ventana de cobrar (para añadirle otra forma de cobrar)
//   'idle.equipo'     al dibujar al líder, por detrás y por delante, para pintarle lo que lleva puesto: (unidad, tipo, lienzo, capa)
//   'idle.disparo'    el color del disparo de un líder que ataca a distancia: (tipo de disparo) -> color
'use strict';
/* ---------- v0.9.14: HORAS EXTRA, el minijuego del menú: tu líder sigue luchando aunque no juegues ---------- */
// Gana oro, gemas y a veces un objeto por hora según su poder de verdad (nivel, habilidad y equipo). Se llena a las 12 h.
const IDLE = { cap: 12, gold: 60, gExp: 1.6, gems: 1, gemsK: 2.5, item: 0.02, itemK: 0.05 };
const IDLE_MOBS = ['becario', 'starbot', 'cajabotin', 'soportebot', 'descargabot', 'licenciabot', 'plusbot'];
const IDLE_SAY = {
  mob: ['¡Vuelve al trabajo!', 'Esto no cuenta como horas extra', '¡Firma el despido!', '¿Y tu productividad?', '¡Sin pausa para el café!', 'Reunión en 5 minutos', '¡Suscríbete!'],
  hero: ['¡Esto lo cobro yo!', '¡Por los fans!', 'Otra reunión más…', '¡El siguiente!', 'Mi jornada no acaba nunca', '¡Sin pausa!'],
};
const idleFacOk = f => !!(f && FACTIONS[f] && FACTIONS[f].leader && !isCorp(f) && isUnlocked(f));
let idleR = null;   // ritmo por hora del líder que trabaja
function idleState() {
  const I = SAVE.idle || (SAVE.idle = { fac: '', h: 0, gold: 0, gems: 0, items: 0, last: Date.now() });
  if (!idleFacOk(I.fac)) I.fac = idleFacOk(facNow()) ? facNow() : FACTION_ORDER.find(idleFacOk) || 'animales';
  if (!(I.last > 0)) I.last = Date.now();
  for (const k of ['h', 'gold', 'gems', 'items']) if (!(I[k] >= 0)) I[k] = 0;
  return I;
}
function idleRates(fac) { const pw = idlePower(fac); return { pw, gold: IDLE.gold * Math.pow(pw, IDLE.gExp), gems: IDLE.gems + (pw - 1) * IDLE.gemsK, item: IDLE.item + (pw - 1) * IDLE.itemK }; }
// suma lo ganado desde la última vez, hasta el tope de 12 h (si el reloj va hacia atrás no se suma nada)
function idleTick(now) {
  const I = idleState(); now = now || Date.now();
  const dh = Math.min((now - I.last) / 3600000, IDLE.cap - I.h), from = I.last; I.last = now;
  idleR = idleRates(I.fac);
  // v0.9.16: con el turbo (anuncio) gana el doble mientras dura
  const td = dh > 0 && I.turbo > from ? Math.min(dh, (Math.min(now, I.turbo) - from) / 3600000) : 0, x = dh + Math.max(0, td);
  if (dh > 0) { I.h = Math.min(IDLE.cap, I.h + dh); I.gold += idleR.gold * x; I.gems += idleR.gems * x; I.items += idleR.item * x; }
  return I;
}
const idleFull = () => idleState().h >= IDLE.cap - 1e-6;
function idleItem() {   // un objeto o una habilidad al azar con las probabilidades del gashapón (sin tocar sus garantías)
  const kind = Math.random() < 0.5 ? 'ab' : 'eq', DB = kind === 'ab' ? ABILITIES : ITEMS;
  let x = Math.random() * 100, rar = 'common'; for (const k of ['legendary', 'epic', 'rare', 'common', 'basic']) { if (x < (ECON.odds[k] || 0)) { rar = k; break; } x -= ECON.odds[k] || 0; }
  const pool = Object.keys(DB).filter(id => DB[id].rar === rar && !DB[id].pass && (kind === 'ab' || !DB[id].fac || isUnlocked(DB[id].fac)) && enCatalogo(DB, id));
  return newCopy(kind, pick(pool), 0);
}
function idleCollect(x2) {   // v0.9.16: x2 = premio doble por anuncio
  const I = idleTick(), m = x2 ? 2 : 1, g = Math.floor(I.gold), gm = Math.floor(I.gems), ni = Math.floor(I.items), h = I.h, full = h >= IDLE.cap - 1e-6;
  if (g < 1 && gm < 1 && ni < 1) { play('deny'); toast('Todavía no hay nada. ¡Dale un rato a tu líder!'); return; }
  I.gold -= g; I.gems -= gm; I.items -= ni; I.h = 0; ECO.ganar('horas-extra', { gold: g * m, gems: gm * m }, { tipo: 'horas', x2: !!x2, items: ECO.servidor('economia') ? ni * m : 0, facs: FACTION_ORDER.filter(isUnlocked) }); if (ni && ECO.servidor('economia')) ECO.ya();   // con servidor, los objetos los sortea él y llegan después
  const got = []; if (!ECO.servidor('economia')) for (let i = 0; i < ni * m; i++) got.push(idleItem());
  stat('idle', 1, true); stat('idleh', h, true); stat('idleg', g, true); stat('idlem', gm, true); if (ni) stat('idlei', ni, true); if (full) stat('idlefull', 1, true);
  achScan(); saveGame(); updateWallets(); play('crown'); idleBurst(); idleUI(true);
  toast(`Horas extra${x2 ? ' x2' : ''}: +${fmt(g * m)} de oro${gm ? ` y +${fmt(gm * m)} ${gm * m > 1 ? 'gemas' : 'gema'}` : ''}`, true);
  if (got.length) setTimeout(() => confirmBox(got.length > 1 ? `¡${got.length} OBJETOS!` : '¡HA ENCONTRADO ALGO!', got.map(it => { const D = defOf(it); return `<b>${D.name}</b> · ${RARITY[D.rar][0]}, calidad ${QTIERS[tierOf(avgQ(it))].name}`; }).join('<br>') + '<small>Tu líder lo ha encontrado haciendo horas extra. Ya lo tienes en el inventario.</small>', null, null, '¡GENIAL!'), 650);
}
function idleSetHero(f) {
  if (!idleFacOk(f)) return;
  const I = idleTick(); $('#scr-idle').hidden = true; if (I.fac === f) { play('select'); return; }
  I.fac = f; idleR = idleRates(f); stat('idleswap', 1); saveGame(); play('select'); idleSc.mobs.length = 0; idleSc.fx.length = 0; idleUI(true);
  toast(`${CFG.cards[FACTIONS[f].leader].name} empieza su turno de horas extra`, true);
}
function openIdlePick() {
  const I = idleTick(), L = FACTION_ORDER.filter(idleFacOk);
  $('#idle-list').innerHTML = L.map(f => {
    const k = FACTIONS[f].leader, R = idleRates(f), on = f === I.fac;
    return `<button class="idle-opt" data-idf="${f}" aria-pressed="${on}"><canvas aria-hidden="true"></canvas><span><b>${CFG.cards[k].name}</b><small>${FACTIONS[f].name} · nivel ${uSave(k).lvl}${on ? ' · <em>TRABAJANDO</em>' : ''}</small><small>Cada hora: ${fmt(R.gold)} de oro · ${fmtV(rnd(R.gems, 1))} ${rnd(R.gems, 1) === 1 ? 'gema' : 'gemas'}</small></span><span class="pw">${Math.round(R.pw * 100)}<small>PODER</small></span></button>`;
  }).join('');
  for (const b of $('#idle-list').querySelectorAll('[data-idf]')) { drawArt(b.querySelector('canvas'), FACTIONS[b.dataset.idf].leader, 44, 44); b.onclick = () => idleSetHero(b.dataset.idf); }
  const nl = FACTION_ORDER.length - L.length;
  $('#idle-more').textContent = nl ? `Libera más facciones en la campaña para tener más líderes (te ${nl > 1 ? 'faltan ' + nl : 'falta 1'}).` : '';
  $('#scr-idle').hidden = false; play('select');
}
let idleUIKey = '', idleFaceKey = '';
function idleUI(force) {
  if (!$('#idle')) return;
  const I = idleState(), R = idleR || (idleR = idleRates(I.fac)), k = FACTIONS[I.fac].leader, full = I.h >= IDLE.cap - 1e-6;
  const nI = Math.floor(I.items), pc = Math.floor((I.items - nI) * 100), hh = Math.floor(I.h * 10) / 10;
  const key = [I.fac, full, Math.floor(I.gold), Math.floor(I.gems), nI, pc, hh, Math.round(R.gold), Math.round(R.gems * 10), Math.round(R.pw * 100)].join('|');
  if (key === idleUIKey && !force) return; idleUIKey = key;
  $('#idle').classList.toggle('full', full); $('#idle-full').hidden = !full;
  $('#idle-sub').textContent = full ? 'Ya no cabe más: recoge lo que ha ganado' : 'Tu líder sigue luchando aunque no juegues';
  $('#idle-clock').innerHTML = `${full ? '¡LLENO! ' : ''}${fmtV(hh)} h / ${IDLE.cap} h<i style="--p:${Math.min(100, (I.h / IDLE.cap) * 100)}%"></i>`;
  $('#idle-acc').innerHTML = `<div class="ia">${COIN_SVG}<span>${fmt(I.gold)}</span>${GEM_SVG}<span>${fmt(I.gems)}</span>${CHEST_SVG}<span>${nI ? 'x' + nI : pc + ' %'}</span></div><small>Por hora: ${COIN_SVG}${fmt(R.gold)} ${GEM_SVG}${fmtV(rnd(R.gems, 1))}</small>`;
  $('#idle-name').textContent = CFG.cards[k].name; $('#idle-pw').textContent = `Poder ${Math.round(R.pw * 100)}`;
  $('#idle-get').setAttribute('aria-label', `Recoger ${fmt(I.gold)} de oro y ${fmt(I.gems)} gemas`);
  if (idleFaceKey !== k) { idleFaceKey = k; drawArt($('#idle-face'), k, 38, 38); }
  fitText($('#idle-name'), 15, 11);
  fire('idle.ui');
}
// al pulsar RECOGER sale una ventana con lo que vas a cobrar
function idleCollectBox() {
  const I = idleTick(), g = Math.floor(I.gold), gm = Math.floor(I.gems), ni = Math.floor(I.items);
  if (g < 1 && gm < 1 && ni < 1) { play('deny'); toast('Todavía no hay nada. ¡Dale un rato a tu líder!'); return; }
  $('#ib-sub').textContent = `${CFG.cards[FACTIONS[I.fac].leader].name} ha trabajado ${fmtV(Math.floor(I.h * 10) / 10)} h. Esto es lo que ha ganado:`;
  $('#ib-loot').innerHTML = `<span class="rw-chip big ol">${COIN_SVG}${fmt(g)}</span>${gm ? `<span class="rw-chip big ol">${GEM_SVG}${fmt(gm)}</span>` : ''}${ni ? `<span class="rw-chip big ol">${CHEST_SVG}x${ni}</span>` : ''}`;
  $('#ib-row').innerHTML = '<button class="btn-big ol" id="btn-ib-get">RECOGER</button>';
  $('#scr-idlebox').hidden = false; play('select');
  $('#btn-ib-get').onclick = () => { $('#scr-idlebox').hidden = true; idleCollect(); };
  fire('idle.box');
}
$('#btn-ib-close').addEventListener('click', () => { $('#scr-idlebox').hidden = true; play('select'); });
// ---- la escena: scroll lateral con parallax; el líder pega a los bots de Microblizz y Phony que van llegando
const idleSc = { t: 0, off: 0, walk: 0, mobs: [], fx: [], cw: 0, ch: 0, R: 0, L: null, lfac: '', tick: 0, atkT: 0.6, lunge: 0, jump: 0, jumpHit: true, hit: 0, hp: 1, spec: 5, spawn: 0.3, wave: 0, sayT: 6, eu: null, pend: null, pendT: 0, cast: 0, buffT: 0, buffCol: '#ffe06a', wallT: 0, flur: 0, flurT: 0 };
// v0.9.28: cada líder hace SU especial (antes todos saltaban como CrazyBunny). La etiqueta que sale es la de su carta.
const IDLE_SPEC = {
  bunny:        { kind: 'jump' },                                  // Chaos Jump: salta y cae en área
  necrolord:    { kind: 'summon', unit: 'skeleton', n: 2 },        // Invoca: 2 esqueletos corren a pegar
  twitchking:   { kind: 'buff', t: 4, col: '#c084fc' },            // En directo: 4 s atacando al doble de velocidad
  epicchampion: { kind: 'flurry', n: 3 },                          // Team Fight: 3 golpes seguidos
  cybermarine:  { kind: 'drop', unit: 'drone', n: 2 },             // Orbital Drop: caen 2 drones del cielo
  memelord:     { kind: 'card' },                                  // Carta viral: una al azar
  progamer:     { kind: 'flurry', n: 4 },                          // Combo: 4 golpes y el último, triple
  vikingo:      { kind: 'wall', t: 5 },                            // Muro de escudos: aparta a los bots y no recibe daño
  directora:    { kind: 'wave', t: 4, col: '#ff6b9a' },            // ¡Acción!: onda del megáfono que atraviesa a todos, y prisa
};
