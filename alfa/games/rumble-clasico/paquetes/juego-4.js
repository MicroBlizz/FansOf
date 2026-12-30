// Fans Of · paquete games/rumble-clasico/paquetes/juego-4.js (construir, ADR 276): 19 archivos; la tabla de líneas va en games/rumble-clasico/paquetes/juego-4.js.lineas.json
// Fans of Rumble · Consejos de Lola: la primera vez que abres cada modo o pantalla, Lola te cuenta en dos frases cómo va
'use strict';
/* v0.9.91 (elegido por Daniel: tutorial más largo + Lola en cada modo).
   · Solo salen con la partida guiada ya terminada, uno cada vez, y con un botón ¡VALE! que lo da por visto.
   · Lo visto se apunta en SAVE.tips (una marca por consejo). «Sin consejos» los apaga todos (SAVE.tips._off).
   · Las partidas de antes de esta versión no los ven (SAVE.tips._antes, en migrateSave); TUTORIAL en Opciones los vuelve a encender.
   · Usa la burbuja de la partida guiada (#coach): tutTick pinta lo que devuelve consejoWant() cuando no hay paso del tutorial. */
const prepEs = m => curScreen() === 'scr-prep' && !!G.prep && G.prep.mode === m;
const CONSEJOS = [
  { k: 'arena', si: () => prepEs('arena'), sel: '#prep-title', text: 'Esto es el <b>ENTRENAMIENTO</b> de la Arena: eliges uno de 3 rivales de la CPU y ganas oro y misiones. Las <b>copas</b> y las ligas, de Becario a CEO, se ganan en <b>CONTRA JUGADORES</b>. Como en una empresa, pero aquí los ascensos existen.' },
  { k: 'quick', si: () => prepEs('quick'), sel: '#diff-row', text: 'En la <b>PARTIDA RÁPIDA</b> juegas cuando quieras, sin campaña. <b>Becario</b> es para practicar, <b>Ejecutivo</b> va en serio y <b>CEO</b> gira la ruleta trucada de Microblizz antes de cada partida… pero paga mucho mejor.' },
  { k: 'boss', si: () => prepEs('boss'), sel: '#prep-title', text: 'En el <b>MODO JEFE</b> te enfrentas una y otra vez a los jefes de la campaña que ya has desbloqueado. Cuanto más daño les haces, más premios. Y no se rinden nunca, como el departamento legal.' },
  { k: 'sala', si: () => prepEs('sandbox'), sel: '#prep-title', text: 'La <b>SALA DE PRUEBAS</b>: CAOS infinito, las torres no se caen y tú eliges qué enemigos salen. No da premios: es para probar mazos, hechizos y habilidades sin miedo a perder.' },
  { k: 'pvp', si: () => curScreen() === 'scr-pvp', sel: '#scr-pvp .h2', text: 'Aquí juegas contra <b>personas de verdad</b>. Microblizz lo llama «contenido generado por los usuarios», y no te paga. Gana para subir en la clasificación.' },
  { k: 'bib', si: () => curScreen() === 'scr-bib', sel: '#scr-bib .h2', text: 'La <b>BIBLIOTECA</b>: todas las cartas, habilidades y objetos del juego, también los que aún no tienes. Mira qué hace cada cosa antes de gastarte las gemas.' },
  { k: 'inv', si: () => curScreen() === 'scr-inv', sel: '#scr-inv .h2', text: 'Tu <b>INVENTARIO</b>: todas tus habilidades y objetos. Cada copia sale con su <b>calidad</b>, de Becario a CEO. Las que no te sirvan, despídelas a cambio de oro. Microblizz lo hace con personas.' },
  // v0.9.92: el pase nuevo, el pase PvP y el armario. nuevo: también los ven las partidas de antes (a ellos es a quien más les cambia)
  { k: 'pass2', nuevo: true, si: () => curScreen() === 'scr-pass' && passTab === 't', sel: '#scr-pass .h2', text: 'Microblizz ha relanzado el <b>PASE</b>: ahora tiene <b>50 niveles</b> y fecha de caducidad, como los yogures. Cada 5 niveles hay un premio con <b>estrella</b>: marcos y títulos para tu <b>armario</b>. Ah, y todos empezamos de cero. «Por justicia», dicen.' },
  { k: 'passpvp', nuevo: true, si: () => curScreen() === 'scr-pass' && passTab === 'p', sel: '#pass-top .pass-tab.pt-p', text: 'El <b>PASE PVP</b> solo sube jugando contra personas: <b>+40</b> por partida y <b>+100</b> si ganas. Sus premios son solo para presumir, porque aquí gana el que mejor juega. Microblizz no soportaba no cobrar nada, así que se inventó el <b>Pase del Pase</b>.' },
  { k: 'armario', nuevo: true, si: () => curScreen() === 'scr-armario', sel: '#scr-armario .h2', text: 'Tu <b>ARMARIO</b>: marcos para tu cara y títulos para debajo de tu nombre. No dan ni un punto de vida, pero hay que tener estilo hasta en el paro. Se ganan en los pases: toca uno para ponértelo.' },
  { k: 'frases', nuevo: true, si: () => curScreen() === 'scr-armario' && typeof armTab !== 'undefined' && armTab === 'frase', sel: '#scr-armario .h2', text: 'Tus <b>FRASES</b>: en la partida, toca el <b>bocadillo</b> de abajo a la derecha para decirle algo al rival (y la CPU te contesta). No se puede escribir, así que nadie insulta… salvo Microblizz, que lo tiene en el contrato. Más frases y emoticonos en los <b>pases</b>.' },
  { k: 'shop', si: () => curScreen() === 'scr-shop', sel: '#scr-shop .h2', text: 'La <b>TIENDA</b>. Aquí tienes un <b>regalo gratis cada día</b>: no te lo dejes. Lo demás te lo explica mejor Microblizz con tu tarjeta de crédito.' },
  { k: 'salon', si: () => curScreen() === 'scr-salon', sel: '#scr-salon .h2', text: 'El <b>SALÓN DE LA FAMA</b>: los mejores fans del mundo en estrellas de campaña, en poder y en copas PvP. Lo cuenta todo el servidor, así que aquí no se sube pagando… de momento.' },
  // v0.9.x: la Mítica semanal (también para las partidas de antes: a ellos es a quien más les cambia)
  { k: 'mitica', nuevo: true, si: () => curScreen() === 'scr-camp' && campDiff === 'm' && !!$('#camp-mod .mit-box') && $('#scr-roulette').hidden, sel: '#camp-mod .mit-box', text: 'La <b>MÍTICA</b> ahora se reinicia <b>cada lunes</b>: tus estrellas vuelven a 0, pero los niveles siguen abiertos. Las que ganes suben tu puesto en el <b>Salón de la Fama</b>, y los 10 primeros se llevan un título. Microblizz lo llama «contenido renovado». Yo lo llamo trabajar gratis cada semana.' },
  { k: 'ruleta', si: () => curScreen() === 'scr-roulette', sel: '#btn-rl', text: 'La <b>RULETA</b> de Microblizz decide antes de jugar un castigo para ti, una ventaja para la CPU o las dos. Trucada, por supuesto. A cambio, el premio es mucho mayor.' },
];
function consejoWant() {
  const T = SAVE.tips; if (!SAVE.tut.done || G.autoplay || !T || T._off) return null;
  const c = CONSEJOS.find(x => !T[x.k] && (!T._antes || x.nuevo) && x.si()); if (!c) return null;
  return { sel: c.sel, text: c.text, ok: '¡VALE!', go: () => { T[c.k] = 1; saveGame(); }, skip: ['Sin consejos', consejosFuera] };
}
function consejosFuera() { play('select'); SAVE.tips._off = 1; saveGame(); coachKey = '-'; tutTick(); toast('Lola ya no dará consejos. Puedes volver a verlos con TUTORIAL, en Opciones', true); }

;
// Fans of Rumble · Botones del menú, opciones de este juego y pantalla de preparación
'use strict';
$('#btn-tut').addEventListener('click', () => { play('select'); SAVE.tut = { done: false, step: 0 }; SAVE.tips = {}; saveGame(); goHome(); toast('Tutorial reiniciado: sigue a Lola', true); });
$('#btn-play').addEventListener('click', startGame);
$('#btn-camp').addEventListener('click', () => { play('select'); openCamp(); });
$('#btn-quick').addEventListener('click', () => { play('select'); openPrep('quick'); });
$('#btn-bossmode').addEventListener('click', () => { play('select'); openPrep('boss'); });
// las barras Efectos y Música son de core (OPCIONES.sonido); aquí SAVE.vol y SAVE.mus van de 0 a 100
const barraSonido = (campo, defecto) => [() => (SAVE[campo] == null ? defecto : SAVE[campo]) / 100, v => { SAVE[campo] = Math.round(v * 100); applyVolume(); saveGame(); }];
const pintaSonido = () => $('#opt-sonido').replaceChildren(OPCIONES.sonido({ efectos: barraSonido('vol', 100), musica: barraSonido('mus', 50) }));
$('#btn-options').addEventListener('click', () => { play('select'); updateWallets(); pintaSonido(); botonPruebas($('#btn-test')); $('#btn-chat').textContent = SAVE.chatOff ? 'NO' : 'SÍ'; show('scr-options'); });
$('#btn-share').addEventListener('click', () => { shareResult(); stat('share', 1); });
$('#btn-share-close').addEventListener('click', () => { $('#scr-share').hidden = true; });
// v0.9.17 probó un modo claro y uno pixel art; Daniel los descartó en la v0.9.18: el juego va siempre oscuro y sin pixelar
function applyLook() { delete SAVE.theme; delete SAVE.pixel; document.documentElement.dataset.theme = 'dark'; document.body.classList.remove('pixel'); fit(); }
// v0.9.19: números de daño y sangre
// v0.9.22: música del menú (cualquier tema del juego) y chapas sobre las unidades
$('#btn-badges').addEventListener('click', () => { SAVE.noBadges = !SAVE.noBadges; saveGame(); play('select'); optLabels(); });
function optLabels() { optComunes(); $('#btn-badges').textContent = SAVE.noBadges ? 'NO' : 'SÍ'; $('#btn-feed').textContent = SAVE.feed ? 'EN LA CAJA' : 'ENCIMA'; $('#btn-nums').textContent = SAVE.noNums ? 'NO' : 'SÍ'; $('#btn-blood').textContent = SAVE.blood ? 'SÍ' : 'NO'; $('#btn-shake').textContent = SAVE.noShake ? 'NO' : 'SÍ'; $('#btn-ahorro').textContent = SAVE.ahorro ? 'SÍ' : 'NO'; $('#btn-fps').textContent = SAVE.fps ? 'SÍ' : 'NO'; }
$('#btn-nums').addEventListener('click', () => { SAVE.noNums = !SAVE.noNums; saveGame(); play('select'); optLabels(); });
$('#btn-feed').addEventListener('click', () => { SAVE.feed = !SAVE.feed; saveGame(); play('select'); optLabels(); });
$('#btn-blood').addEventListener('click', () => { SAVE.blood = !SAVE.blood; saveGame(); play('select'); optLabels(); });
$('#btn-shake').addEventListener('click', () => { SAVE.noShake = !SAVE.noShake; G.shake = 0; saveGame(); play('select'); optLabels(); });   // v0.9.25: Opciones → temblor de pantalla
$('#btn-ahorro').addEventListener('click', () => { SAVE.ahorro = !SAVE.ahorro; saveGame(); play('select'); optLabels(); fit(); });   // v0.9.39: modo ahorro (móviles sencillos)
$('#btn-fps').addEventListener('click', () => { SAVE.fps = !SAVE.fps; saveGame(); play('select'); optLabels(); fpsShow(); });   // v0.9.39: contador de FPS
$('#btn-options').addEventListener('click', optLabels);
$('#btn-chat').addEventListener('click', () => { SAVE.chatOff = !SAVE.chatOff; saveGame(); $('#btn-chat').textContent = SAVE.chatOff ? 'NO' : 'SÍ'; play('select'); });
$('#btn-prep-back').addEventListener('click', () => { if (G.prep && G.prep.mode === 'camp') openCamp(); else goHome(); });
$('#btn-howto').addEventListener('click', () => { show('scr-howto'); stat('howto', 1); });
$('#btn-howto-ok').addEventListener('click', goHome);
$('#btn-pause').addEventListener('click', () => { if (G.state === 'paused') { resumeGame(); return; } if (G.state === 'play') stat('pause', 1); pauseGame(); });
$('#btn-passive').addEventListener('click', () => { const F = FACTIONS[G.faction]; banner(F.passive, F.passiveText, F.kind, true); });
$('#btn-resume').addEventListener('click', resumeGame);
$('#btn-quit').addEventListener('click', toMenu);
$('#btn-again').addEventListener('click', () => { if (G.mode === 'pvp') { pvpFin(); pvpPantalla(); } else startGame(); });
$('#btn-next').addEventListener('click', () => { const nx = nextLevel(G.level); if (nx) { G.prep = { mode: 'camp', lvl: nx, cd: G.cdiff || 'n' }; startGame(); } });
$('#btn-menu').addEventListener('click', toMenu);
$('#btn-bib').addEventListener('click', () => { play('select'); updateWallets(); openBib(); });   // v0.9.31: la Biblioteca
/* opciones */
// v0.9.38: el modo pruebas es común (core/js/sistema/pruebas.js); aquí, lo de este juego: todas las facciones y las 3 campañas (Normal, Difícil y Mítica) con 3 estrellas
hook('pruebas', () => {
  SAVE.unlocked = FACTION_ORDER.slice();
  for (const d of CD_ORDEN) for (const w of WORLDS) for (const l of w.levels) campOf(d)[l.id] = 3;
  SAVE.facItem = SAVE.facItem || {}; for (const f in FAC_ITEM) SAVE.facItem[f] = 1;   // su objeto de facción ya lo tienes perfecto: que no lo vuelva a dar al ganar al jefe
});
$('#btn-test').addEventListener('click', () => pruebasClic(() => { syncMenu(); botonPruebas($('#btn-test')); }));
$('#btn-export').addEventListener('click', () => {
  stat('export', 1); const code = btoa(unescape(encodeURIComponent(JSON.stringify(SAVE)))); const ta = $('#save-code'); ta.value = code; ta.select();
  try { navigator.clipboard.writeText(code).then(() => toast('Código copiado'), () => toast('Copia el código del recuadro')); } catch (e) { toast('Copia el código del recuadro'); }
});
$('#btn-import').addEventListener('click', () => {
  try { const o = JSON.parse(decodeURIComponent(escape(atob($('#save-code').value.trim())))); if (!o || o.v !== 1) throw new Error('bad');
    SAVE = migrateSave(Object.assign(newSave(), o), o); achInit(); achSoon(); saveGame(); if (!isUnlocked(G.faction)) G.faction = SAVE.unlocked[0]; setFaction(G.faction); updateWallets(); toast('Progreso cargado'); play('crown');
  } catch (e) { toast('Ese código no es válido'); play('deny'); }
});
let resetArm = 0;
$('#btn-reset').addEventListener('click', () => {
  if (performance.now() - resetArm > 3000) { resetArm = performance.now(); $('#btn-reset').textContent = '¿SEGURO?'; setTimeout(() => { $('#btn-reset').textContent = 'BORRAR'; }, 3000); return; }
  SAVE = newSave(); achInit(); saveGame(); setFaction('animales'); updateWallets(); $('#btn-reset').textContent = 'BORRAR'; botonPruebas($('#btn-test')); toast('Progreso borrado'); resetArm = 0;
});
for (const b of document.querySelectorAll('[data-diff]')) b.addEventListener('click', () => {
  G.diff = b.dataset.diff; G.diffCfg = CFG.diff[G.diff];
  try { localStorage.setItem('for-diff', G.diff); } catch (e) { /* ignore */ }
  syncMenu(); if (G.prep && G.prep.mode === 'quick') quickInfo();
});
for (const b of document.querySelectorAll('[data-fac]')) b.addEventListener('click', () => {
  const f = b.dataset.fac; if (!isUnlocked(f)) { toast('Bloqueada: libera su mundo en la campaña'); play('deny'); return; }
  if (G.faction !== f) { setFaction(f); play('select'); }
});
function syncMenu() {
  for (const o of document.querySelectorAll('[data-diff]')) o.setAttribute('aria-pressed', String(o.dataset.diff === G.diff));
  for (const o of document.querySelectorAll('[data-fac]')) {
    const f = o.dataset.fac, lk = !isUnlocked(f); o.setAttribute('aria-pressed', String(f === G.faction)); o.classList.toggle('locked', lk);
    let tag = o.querySelector('.lock'); if (lk && !tag) { tag = document.createElement('span'); tag.className = 'lock'; tag.textContent = 'BLOQUEADA'; o.appendChild(tag); } if (!lk && tag) tag.remove();
  }
  buildPrepDeck();
  if (G.prep && G.prep.mode === 'boss' && !$('#scr-prep').hidden) buildBossPrep();
  if (G.prep && G.prep.mode === 'arena') { $('#scr-prep').classList.remove('fac-abierta'); buildArenaPrep(); }
  if (G.prep && G.prep.mode === 'boss') { $('#scr-prep').classList.remove('fac-abierta'); buildBossPrep(); }   // v0.9.71: el nivel del rival depende de tu facción   // v0.9.35: al elegir facción se cierra la lista
}
function buildPrepDeck() {   // v0.9.15: el mazo que vas a llevar, con un botón para cambiarlo
  const el = $('#prep-deck'); if (!el) return;
  const f = G.faction, F = FACTIONS[f]; if (!F || !isUnlocked(f)) { el.hidden = true; return; }
  el.hidden = false; const d = deckOf(f), nsp = d.filter(isSpell).length;
  el.innerHTML = `<span class="pd-lbl ol">TU MAZO<small>${nsp ? nsp + (nsp > 1 ? ' hechizos' : ' hechizo') : 'básico'}</small></span><div class="deck-mini"><span class="ld"><canvas data-pk="${F.leader}"></canvas></span>${d.map(k => `<span class="${isSpell(k) ? 'sp' : ''}"><canvas data-pk="${k}"></canvas></span>`).join('')}</div><button class="btn-ghost ol pd-edit" id="btn-prep-deck">EDITAR</button>`;
  for (const cv of el.querySelectorAll('canvas[data-pk]')) drawArt(cv, cv.dataset.pk, 30, 27);
  $('#btn-prep-deck').onclick = () => { play('select'); openDeck(f, 'scr-prep'); };
}
// cambia de facción: campo, mazo, portada, base y textos
function setFaction(f) {
  G.faction = f; SAVE.lastFac = f; saveGame();
  const F = FACTIONS[f];
  BG = buildBG(f); BG_KEY = f + '|mb'; drawTitleArt(); resetMatch(); hud.update(); syncMenu();
  setTagline();
  const chip = $('#btn-passive'); chip.innerHTML = ICONS[F.icon] + (F.chip || F.passive) + '<em id="pass-n" hidden></em>'; chip.className = 'pass-chip ol ' + F.kind;
  chip.setAttribute('aria-label', `Pasiva de facción: ${F.passive}. Pulsa para ver qué hace`);
}
function setTagline() { const F = FACTIONS[G.faction]; $('#tagline').innerHTML = `<b>${F.name}</b> contra <i>Microblizz${starsD('7-4', 'n') > 0 ? ' y Phony' : ''}</i>`; }
function setSoundIcon() {
  $('#ico-sound').innerHTML = muted
    ? '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
    : '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  $('#btn-sound').setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar sonido');
}
$('#btn-sound').addEventListener('click', () => {
  muted = !muted; audioInit(); applyVolume(); if (muted) stat('mute', 1);
  try { localStorage.setItem('for-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
  setSoundIcon();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseGame();
  if (AC) { try { if (document.hidden) AC.suspend(); else AC.resume(); } catch (e) { /* ignore */ } }
});
window.addEventListener('resize', fit);

function drawTitleArt() {
  const F = FACTIONS[G.faction], TH = THEMES[G.faction];
  const c = $('#title-art'); const LW = 420, LH = 200, R2 = 3; c.width = LW * R2; c.height = LH * R2;
  const x = c.getContext('2d'); x.setTransform(R2, 0, 0, R2, 0, 0); x.lineJoin = 'round'; x.clearRect(0, 0, LW, LH);
  x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(210, 190, 192, 16, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(210, 180, 178, 24, 0, 0, Math.PI * 2); x.fillStyle = TH.title[0]; x.fill(); x.lineWidth = 3; x.strokeStyle = OL; x.stroke();
  x.beginPath(); x.ellipse(210, 175, 152, 13, 0, 0, Math.PI * 2); x.fillStyle = TH.title[1]; x.fill();
  const [a, lead, b] = F.trio, [ha, hl, hb] = F.trioH;
  drawVector(x, a, 86, 182, ha, 1);
  drawVector(x, b, 336, 182, hb, -1);
  drawVector(x, lead, 206, 188, hl, 1);
  // portraits on the faction buttons
  for (const btn of document.querySelectorAll('[data-fac]')) drawArt(btn.querySelector('canvas'), FACTIONS[btn.dataset.fac].leader, 56, 44);
}


;
// Fans of Rumble · Opciones → Colores del juego: la paleta clásica o Taberna, Neón y Pergamino.
// Con el arte pintado encendido (lo avisa con ponArtePintado), la clásica deja de ser morada y pasa a azul marino ('marino', tarea 793).
// Se guarda en SAVE.paleta y se aplica con html[data-paleta]; los colores de cada una están en css/paletas.css.
'use strict';
const PALETAS = { '': '#150b21', taberna: '#0e2626', neon: '#12141c', pergamino: '#f3ead7' };   // el color de la barra del navegador en cada una
function paletaActual() { return SAVE && Object.prototype.hasOwnProperty.call(PALETAS, SAVE.paleta || '') ? SAVE.paleta || '' : ''; }
// lo que enseña la muestra de la paleta clásica: [fondo, botón principal, botones de modo, premios]
const MUESTRA_CLASICA = { morada: ['#26143c', '#ff7a1a', '#8f5ae8', '#ffcb3d'], marino: ['#132650', '#ff7a1a', '#2f7bea', '#ffcb3d'] };
let conArtePintado = false;
function ponArtePintado(encendido) { conArtePintado = encendido; aplicarPaleta(); }
function aplicarPaleta() {
  const p = paletaActual(), raiz = document.documentElement, pintado = conArtePintado;
  const vista = p || (pintado ? 'marino' : '');
  raiz.classList.toggle('pintado', pintado);
  if (vista) raiz.dataset.paleta = vista; else delete raiz.dataset.paleta;
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = p || !pintado ? PALETAS[p] : '#0e1a36';
  const mini = document.querySelector('#pal-opts .pal-opt[data-paleta=""] .pal-mini');
  if (mini) MUESTRA_CLASICA[pintado ? 'marino' : 'morada'].forEach((c, i) => mini.style.setProperty(['--f', '--p', '--m', '--r'][i], c));
  document.querySelectorAll('#pal-opts .pal-opt').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.paleta === p)));
}
document.querySelectorAll('#pal-opts .pal-opt').forEach(b => b.addEventListener('click', () => {
  const p = b.dataset.paleta || '';
  if (p === paletaActual()) return;
  if (p) SAVE.paleta = p; else delete SAVE.paleta;
  saveGame(); play('select'); aplicarPaleta();
}));
// al abrir Opciones, y después de cargar un código o de borrar la partida (el SAVE cambia entero)
['#btn-options', '#btn-import', '#btn-reset'].forEach(s => { const b = $(s); if (b) b.addEventListener('click', aplicarPaleta); });
aplicarPaleta();

;
// Fans of Rumble · HORAS EXTRA de este juego: cuánto vale cada líder y cómo se le dibuja. El sistema es común: core/js/sistema/horas-extra.js.
'use strict';
// poder del líder: 100 = nivel 1 sin nada; sube con el nivel, la habilidad y el equipo (lo que de verdad lleva en la batalla)
function idlePower(fac) {
  const k = FACTIONS[fac].leader, d = CFG.units[k], es = effStats(k, fac), E = SAVE.equip[fac] || {};
  let n = invGet(SAVE.abEquip[k]) ? 1 : 0; for (const sl in SLOTS) { const it = invGet(E[sl]); if (it && it.k === 'eq') n++; }
  return Math.max(1, Math.sqrt((es.hp / d.hp) * (es.dmg / d.dmg) / Math.max(0.4, es.u.mCd)) + 0.05 * n);
}
// en la escena, el líder lleva puesto su equipo y dispara con el color de su proyectil
hook('idle.equipo', (eu, T, c, capa) => { drawEquip(eu, T, c, capa); });
hook('idle.disparo', tipo => (PROJ[tipo] && PROJ[tipo].spark) || '');

;
// Fans of Rumble · Cartas y jefes (1/3): hechizos del gashapón de cartas, mata-sanadores y equipo compartido
'use strict';
/* ---------- v0.9.15: hechizos (gashapón de cartas) y mata-sanadores ---------- */
const isSpell = k => !!(cardDef(k) && cardDef(k).spell);
const cardStars = k => (SAVE.cards && SAVE.cards[k] && SAVE.cards[k].st) || 0;
const starsOf = (team, k) => (G.pvp ? G.pvp[team].stars[k] || 0 : team === 'p' ? cardStars(k) : 0);   // estrellas de una carta para quien la juega
let spells = [];   // hechizos lanzados que aún no han caído (y su efecto al caer)
function spellPow(team, k) {   // nivel (+6 % por nivel) y estrellas (+5 % cada una). La CPU usa el nivel del rival
  const lv = G.pvp ? G.pvp[team].lvl[k] || 1 : team === 'p' ? uSave(k).lvl : G.elvl || 1, st = starsOf(team, k);
  return (1 + (lv - 1) * ECON.lvlStep) * (1 + 0.05 * st);
}
function castSpell(team, k, x, y) {
  const C = cardDef(k), D = C.spell, me = S[team];
  me.chaos -= C.cost; me.spent += C.cost; me.deployed++;
  x = clamp(x, BOUNDS.x0, BOUNDS.x1); y = clamp(y, BOUNDS.y0, BOUNDS.y1);
  spells.push({ team, k, D, x, y, t: 0, delay: D.delay || 0.7, pow: spellPow(team, k), done: false, bits: [], sp: 0 });
  if (team === 'p') { chatSt.lastDep = G.t; chatEv('deploy', C.name, k, 0.3, 5); } else chatEv('enemyBig', C.name, null, 0.6, 8);
  addNum(x, y, 74, C.name.toUpperCase(), team === 'p' ? '#ffe06a' : '#8fc2ff', 14); play('card');
}
function updateSpells(dt) {
  if (!spells.length) return;
  for (const sp of spells) {
    sp.t += dt;
    if (!sp.done) {
      const fx = sp.D.fx;
      if (FX_GORDO.includes(fx)) {   // v0.9.72: uno grande que cae justo cuando hace efecto
        if (!sp.gordo) { sp.gordo = true; const z = 300; sp.bits.push({ x: sp.x, y: sp.y, z, vz: -z / sp.delay, rot: 0, vr: 0, s: 3.4, gordo: true }); }
      } else if (!FX_SOLO.includes(fx) && (sp.sp -= dt) <= 0) {   // lluvia de lo suyo (bellotas, lápidas, monedas, pociones, relojes…)
        sp.sp = 0.04; const a = rand(0, Math.PI * 2), rr = Math.sqrt(Math.random()) * sp.D.r * 0.9;
        sp.bits.push({ x: sp.x + dcos(a) * rr, y: sp.y + dsin(a) * rr, z: rand(200, 260), vz: -rand(420, 520), rot: rand(0, 6), vr: rand(-9, 9), s: rand(1.4, 1.9) });
      }
      for (const b of sp.bits) { b.z = Math.max(0, b.z + b.vz * dt); b.rot += b.vr * dt; if (b.z <= 0 && !b.hit) { b.hit = true; b.t = b.gordo ? 0.35 : 0.25; puff(b.x, b.y, b.gordo ? 14 : 2, '#efe2c4', b.gordo ? 70 : 20, b.gordo ? 8 : 3, true); if (b.gordo) shake(4); } if (b.hit) b.t -= dt; }
      sp.bits = sp.bits.filter(b => !b.hit || b.t > 0);
      if (sp.t >= sp.delay) { applySpell(sp); sp.done = true; sp.tEnd = sp.t + 0.45; }
    } else { for (const b of sp.bits) { b.z = Math.max(0, b.z + b.vz * dt); if (b.z <= 0) b.hit = true; } sp.bits = sp.bits.filter(b => !b.hit); }
  }
  spells = spells.filter(sp => !sp.done || sp.t < sp.tEnd);
}
function applySpell(sp) {
  const D = sp.D, team = sp.team, foe = other(team), P = sp.pow, inR = o => hyp(o.x - sp.x, o.y - sp.y) - o.r * 0.5 <= D.r;
  const foes = units.filter(o => o.alive && o.team === foe && o.deployT <= 0 && !o.jump && !(o.banT > 0) && inR(o));
  const allies = units.filter(o => o.alive && o.team === team && o.deployT <= 0 && !o.jump && inR(o));
  const cc = foes.filter(o => !o.immuneCC), C = D.col || '#ffffff';
  ring(sp.x, sp.y, 8, D.r, C, 0.5, 5, true);
  switch (D.kind) {
    case 'dmg': {
      let hits = 0;
      for (const o of foes) {
        let d = D.amt * P * (o.d.healer ? HEALER_SPELL : 1); if (D.crit && srnd() < D.crit) { d *= 2; addNum(o.x, o.y, topOf(o) + 28, '¡UNO GORDO!', '#ffb04f', 13); }
        hurt(o, d, null, 'aoe'); hits++;
        if (D.stun && o.alive && !o.immuneCC) { o.stunT = Math.max(o.stunT, D.stun); o.stunKind = 'daze'; }
      }
      for (const st of structs) if (st.alive && st.team === foe && !st.hidden && hyp(st.x - sp.x, st.y - sp.y) - st.r <= D.r) hurt(st, D.amt * P * (D.bld || 0.3), null, 'aoe');
      if (D.gain && hits) { const g = Math.min(1.5, D.gain * hits); S[team].chaos = Math.min(CFG.chaosMax, S[team].chaos + g); addNum(sp.x, sp.y, 96, `+${fmtV(rnd(g, 1))} DE CAOS`, '#d9a8ff', 13); }
      if (D.steal) { const n = Math.min(S[foe].chaos, D.steal); S[foe].chaos -= n; S[team].chaos = Math.min(CFG.chaosMax, S[team].chaos + n); }
      if (D.fx === 'bolt') parts.push({ type: 'zap', pts: [[sp.x + 10, sp.y, 320], [sp.x - 6, sp.y, 160], [sp.x, sp.y, 2]], life: 0.3, max: 0.3, seed: Math.random() * 1000 });
      if (D.fx === 'boom' || D.fx === 'sword' || D.fx === 'laser') { puff(sp.x, sp.y, 18, D.fx === 'laser' ? '#7df3ff' : '#ffb04f', 120, 10, false, 10); flashAt(sp.x, sp.y, 20, D.r, D.fx === 'laser' ? '125,243,255' : '255,180,80', 0.45); }
      shake(D.amt >= 200 ? 8 : 5); play(D.fx === 'bolt' ? 'zap' : D.fx === 'laser' ? 'laser' : D.fx === 'letter' ? 'despido' : D.fx === 'acorn' ? 'acorn' : D.fx === 'coin' || D.fx === 'card9' ? 'card' : 'boom');
      break;
    }
    case 'heal': {
      for (const o of allies) {
        const amt = Math.min(D.amt * P, o.maxHp - o.hp); o.hp += amt;
        if (amt >= 1) addNum(o.x + rand(-5, 5), o.y, topOf(o) * 0.75 + 4, '+' + Math.round(amt), '#8cf05a', 16);
        if (D.shield) { o.shield = (o.shield || 0) + D.shield * P; o.shieldMax = Math.max(o.shieldMax || 0, o.shield); }
        if (D.haste) o.hasteT = D.haste;
      }
      for (let i = 0; i < 12; i++) parts.push({ type: 'plus', x: sp.x + rand(-D.r, D.r) * 0.8, y: sp.y + rand(-D.r, D.r) * 0.5, z: rand(4, 30), vx: 0, vy: 0, vz: 30, g: 0, life: 0.9, max: 0.9 });
      play('heal');
      break;
    }
    case 'disarm': for (const o of cc) o.disarmT = D.t; play('pop'); break;
    case 'slow': for (const o of cc) { o.slowT = Math.max(o.slowT || 0, D.t); o.zombT = D.t; } play('wail'); break;
    case 'stun': for (const o of cc) { o.stunT = Math.max(o.stunT, D.t); o.stunKind = D.sk || 'daze'; } play(D.sk === 'stone' ? 'womp' : 'blip'); break;
    case 'shrink': for (const o of cc) { o.shrinkT = D.t; o.shrinkF = D.f; } play('womp'); break;
    case 'confuse': for (const o of cc) { o.confT = D.t; o.target = null; o.retarget = 0; } play('laugh'); break;
    case 'knock': for (const o of cc) { const dir = o.team === 'e' ? -1 : 1; o.y = clamp(o.y + dir * D.d, BOUNDS.y0, BOUNDS.y1); o.x = clamp(o.x + srand(-14, 14), BOUNDS.x0, BOUNDS.x1); o.stunT = Math.max(o.stunT, D.t); o.stunKind = 'lag'; o.target = null; puff(o.x, o.y, 6, '#ff9aa6', 40, 5, true); } play('blink'); break;
    case 'ban': for (const o of cc) { o.banT = D.t; o.target = null; } play('slam'); break;
    case 'crunch': for (const o of allies) { o.crunchT = D.t; o.crunchDrain = D.drain; } play('go'); break;   // v0.9.20
    case 'review': {   // v0.9.20: las torres y la sede del rival en la zona reciben más daño un rato
      let n = 0; for (const st of structs) if (st.alive && st.team === foe && !st.hidden && hyp(st.x - sp.x, st.y - sp.y) - st.r <= D.r) { st.reviewUntil = G.t + D.t; st.reviewAmp = D.amp * P; n++; addNum(st.x, st.y, 90, '★☆☆☆☆', '#ffcb3d', 16); }
      if (!n) addNum(sp.x, sp.y, 80, 'Aquí no hay nada que reseñar', '#cdb9ea', 12);
      play('despido'); break;
    }
    case 'remake': {
      const o = cc.slice().sort((a, b) => b.maxHp - a.maxHp)[0];
      if (o) { o.shrinkT = D.t; o.shrinkF = D.f; const cut = o.hp * D.cut; o.hp = Math.max(1, o.hp - cut); addNum(o.x, o.y, topOf(o) + 30, 'VERSIÓN REMAKE · 70 €', '#ff9ab8', 13); }
      play('card'); break;
    }
  }
  if (D.label) addNum(sp.x, sp.y, 58, D.label, C, 15);
  if (team === 'p' && (D.kind === 'dmg' || D.side === 'foe') && foes.some(o => o.d.healer)) chatEv('heal', null, null, 0.2, 20);
}
// dónde lanzar un hechizo (la CPU y el modo automático): busca el mejor sitio y, con los de daño, sobre todo a los sanadores
function spellAim(team, k, exige = 1) {   // exige: cuánto más valor pide la CPU (paciencia, v3); cerca de sus torres no espera
  const D = cardDef(k).spell, foe = other(team), P = spellPow(team, k), R = D.r;
  const pool = units.filter(o => o.alive && o.deployT <= 0 && !o.jump && !(o.banT > 0) && !o.summon && o.team === (D.side === 'ally' ? team : foe));
  if (!pool.length) return null;
  let best = null, bv = 0;
  for (const c of pool) {
    let v = 0;
    for (const o of pool) {
      if (hyp(o.x - c.x, o.y - c.y) > R) continue;
      if (D.kind === 'dmg') { const dm = D.amt * P * (o.d.healer ? HEALER_SPELL : 1); v += Math.min(o.hp, dm) * (o.d.healer ? 2.4 : 1) + (o.hp <= dm ? (o.d.healer ? 160 : 60) : 0); }
      else if (D.kind === 'heal') v += Math.min(o.maxHp - o.hp, D.amt * P);
      else if (!o.immuneCC) v += o.maxHp * (o.d.healer ? 1.6 : 1);
    }
    if (v > bv) { bv = v; best = { x: c.x, y: c.y, v }; }
  }
  if (!best) return null;
  const urge = exige > 1 && D.side !== 'ally' && structs.some(s => s.alive && s.team === team && hyp(s.x - best.x, s.y - best.y) < 190);
  const need = (D.kind === 'dmg' ? D.amt * P * 1.4 : D.kind === 'heal' ? D.amt * P * 1.3 : 900) * (D.kind === 'heal' || urge ? 1 : exige);
  return best.v >= need ? best : null;
}
// v0.9.72: la CPU tiene todas sus cartas siempre a mano (tú, una mano de 4 que rota), así que entre un hechizo y el siguiente espera
// AI_SPELL_GAP segundos de partida: lo que tardarías tú en volver a tener la carta. Así ya no lanza dos seguidos para rematar a tu sanador.
const AI_SPELL_GAP = 12;
function aiSpell(team, avail, go, exige = 1) {   // devuelve true si ha lanzado uno
  const me = S[team];
  if (me.aiSpellT !== undefined && G.t - me.aiSpellT < AI_SPELL_GAP) return false;
  for (const c of avail) if (isSpell(c.k) && me.chaos >= cardDef(c.k).cost) { const p = spellAim(team, c.k, exige); if (p) { go(c, p.x, p.y); me.aiSpellT = G.t; return true; } }
  return false;
}
// mata-sanadores: salto por encima de la primera línea hasta el sanador (o un tirador o un apoyo) que tenga a tiro
function leapPrey(u) {
  const L = u.d.leap; let best = null, bs = -Infinity;
  for (const o of units) {
    if (o.team === u.team || !targetable(o)) continue;
    const d = dst(o, u); if (d > L.range || d < 50) continue;
    const w = o.d.healer ? 3 : o.d.ranged || ROLES[o.type] === 'support' ? 2 : 0; if (!w) continue;
    const sc = w * 1000 - d; if (sc > bs) { bs = sc; best = o; }
  }
  return best;
}
function leapTick(u, dt) {
  if (u.jump) {
    const j = u.jump; j.t += dt; const k = Math.min(1, j.t / j.dur);
    u.x = lerp(j.x0, j.x1, k); u.y = lerp(j.y0, j.y1, k); u.z = dsin(Math.PI * k) * j.h; u.spin = k * Math.PI * 2 * u.face;
    if (k >= 1) {
      u.jump = null; u.z = 0; u.spin = 0; u.moving = false; puff(u.x, u.y, 8, '#efe2c4', 50, 6, true); play('land', u.team === 'p' ? 1 : 0.5);
      const t = j.prey;
      if (t && t.alive && targetable(t)) {
        u.target = t; u.retarget = 1.2; u.chaseOf = t; u.chaseT = 0; u.atkT = 0;
        if (u.d.flash && !t.immuneCC) { t.stunT = Math.max(t.stunT, u.d.flash); t.stunKind = 'daze'; flashAt(t.x, t.y, topOf(t) * 0.6, 50, '255,250,220', 0.5); addNum(t.x, t.y, topOf(t) + 22, '¡FLASH!', '#ffe14d', 14); }
      }
    }
    return true;
  }
  u.leapT = (u.leapT === undefined ? 0.4 : u.leapT) - dt; if (u.leapT > 0) return false;
  const prey = leapPrey(u); if (!prey) { u.leapT = 0.4; return false; }
  const d = dst(prey, u) || 1, ox = (u.x - prey.x) / d, oy = (u.y - prey.y) / d, gap = prey.r + u.r + 2;
  let x1 = clamp(prey.x + ox * gap, 24, W - 24), y1 = clamp(prey.y + oy * gap, BOUNDS.y0, BOUNDS.y1);
  if (y1 > RIVER.top - 14 && y1 < RIVER.bottom + 14 && Math.abs(x1 - nearestBridge(x1)) > BRIDGE_HALF) { y1 = prey.y; x1 = clamp(prey.x + (u.x < prey.x ? -gap : gap), 24, W - 24); }   // nada de caer al río
  u.jump = { x0: u.x, y0: u.y, x1, y1, t: 0, dur: 0.6, h: 70, prey };
  u.face = prey.x > u.x ? 1 : -1; u.leapT = u.d.leap.cd; u.stealthT = 0;
  addNum(u.x, u.y, topOf(u) + 18, prey.d.healer ? '¡A POR EL SANADOR!' : '¡A POR ÉL!', '#ffcb3d', 13); play('jump');
  return true;
}
function drawSpellsGround() {   // v0.9.72: la zona brilla con su color (como el cono de MeerCat) y crece hasta que el hechizo hace efecto; los de la CPU, con un toque rojo
  for (const sp of spells) {
    const D = sp.D, k = sp.done ? Math.max(0, 1 - (sp.t - sp.delay) / 0.45) : 1, f = Math.min(1, sp.t / sp.delay), col = D.col || '#ffffff';
    const r = D.r * (sp.done ? 1 : 0.45 + 0.55 * f), a = (sp.done ? 1.3 : 0.75 + 0.35 * f) * k;
    glowArea(ctx, sp.x, sp.y, r, col, a, 1);
    if (sp.team !== 'p') glowArea(ctx, sp.x, sp.y, r, '#ff4b5c', 0.45 * k, 1);
  }
}
// drawSpellBit (lo que cae de cada hechizo) está en 14d-hechizos-dibujos.js (v0.9.72)
function drawSpellsAir() {
  for (const sp of spells) {
    for (const b of sp.bits) { if (b.hit) continue; const s = b.s || 1; ctx.globalAlpha = 0.25; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 4 * s, 1.8 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; drawSpellBit(ctx, sp.D.fx, b.x, b.y - b.z, b.rot, sp.D.col, s); }
    if (!sp.done) {   // v0.9.72: ya no baja la carta del hechizo; el láser sigue con su rayo
      const f = Math.min(1, sp.t / sp.delay);
      if (sp.D.fx === 'laser') { ctx.save(); ctx.globalAlpha = 0.25 + 0.5 * f; ctx.strokeStyle = '#7df3ff'; ctx.lineWidth = 2 + f * 8; ctx.beginPath(); ctx.moveTo(sp.x, sp.y - 400); ctx.lineTo(sp.x, sp.y); ctx.stroke(); ctx.restore(); }
    }
  }
}


;
// Fans of Rumble · Lo que cae del cielo en cada hechizo (v0.9.72). Antes bajaba la carta del hechizo como una bola;
// ahora cada hechizo hace llover lo suyo (bellotas, monedas, pociones, relojes…) y los «gordos» (martillo, espada, sello y bomba)
// caen como un solo objeto grande. Los dibuja drawSpellBit; quién llueve y quién cae solo lo decide updateSpells (14a-hechizos.js).
'use strict';
const FX_SOLO = ['bolt', 'laser'];                    // tienen su propio rayo: no llueve nada
const FX_GORDO = ['hammer', 'sword', 'stamp', 'boom'];   // cae uno grande y golpea
// s: tamaño (1 = pequeño, como las bellotas de siempre)
function drawSpellBit(c, fx, x, y, rot, col, s) {
  s = s || 1;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineWidth = s > 2 ? 1.1 : 1.4; c.strokeStyle = OL; c.lineJoin = 'round';
  const fill = (f) => { c.fillStyle = f; c.fill(); c.stroke(); };
  const rect = (x0, y0, w, h, f) => { c.beginPath(); c.rect(x0, y0, w, h); fill(f); };
  const circ = (cx, cy, r, f) => { c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); fill(f); };
  switch (fx) {
    case 'acorn': c.beginPath(); c.ellipse(0, 1.4, 3.8, 4.2, 0, 0, Math.PI * 2); fill('#9a6a33'); c.beginPath(); c.ellipse(0, -2.4, 4.4, 2.1, 0, 0, Math.PI * 2); fill('#5b3a1c'); break;
    case 'tomb': c.beginPath(); c.moveTo(-5, 6); c.lineTo(-5, -2); c.arc(0, -2, 5, Math.PI, 0); c.lineTo(5, 6); c.closePath(); fill('#b9bfcc'); break;
    case 'coin': circ(0, 0, 4.6, '#ffcb3d'); c.fillStyle = '#c47f10'; c.fillRect(-0.8, -2.4, 1.6, 4.8); break;
    case 'cat': c.beginPath(); c.ellipse(0, 1, 5.6, 4.6, 0, 0, Math.PI * 2); c.moveTo(-5, -1); c.lineTo(-4, -6); c.lineTo(-1, -3); c.moveTo(5, -1); c.lineTo(4, -6); c.lineTo(1, -3); fill('#ffb04f'); break;
    case 'cart': rect(-4.5, -5.5, 9, 11, '#9ca3af'); c.fillStyle = '#ffe06a'; c.fillRect(-3, -4, 6, 4.4); break;
    case 'letter': rect(-5.5, -3.6, 11, 7.2, '#fff6ea'); c.beginPath(); c.moveTo(-5.5, -3.6); c.lineTo(0, 0.6); c.lineTo(5.5, -3.6); c.stroke(); break;
    case 'card9': rect(-6, -4, 12, 8, '#334155'); c.fillStyle = '#ffcb3d'; c.fillRect(-4, 0.5, 3.6, 2); break;
    case 'heart': c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(-7, -1, -4, -7, 0, -3); c.bezierCurveTo(4, -7, 7, -1, 0, 4); fill(col || '#ff5fa8'); break;
    case 'leaf': c.beginPath(); c.ellipse(0, 0, 5, 2.4, 0.6, 0, Math.PI * 2); fill('#7be04a'); c.beginPath(); c.moveTo(-3.5, -2.2); c.lineTo(3.5, 2.2); c.stroke(); break;
    case 'flea': c.beginPath(); c.ellipse(0, 0, 2.6, 2, 0, 0, Math.PI * 2); fill('#8b5530'); break;
    case 'potion': rect(-1.3, -6.5, 2.6, 3, '#e8d9b8'); circ(0, 1, 4.4, col || '#7dffb8'); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-2.4, -1, 1.4, 2.2); break;
    case 'clock': circ(0, 0, 5, '#fff6ea'); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -3.4); c.moveTo(0, 0); c.lineTo(2.6, 1); c.stroke(); break;
    case 'sandwich': rect(-6, -3.6, 12, 2.6, '#e8b56a'); rect(-6.4, -1, 12.8, 1.6, '#7be04a'); rect(-6, 0.6, 12, 2.6, '#e8b56a'); break;
    case 'can': rect(-3.2, -5, 6.4, 10, col || '#7be04a'); c.fillStyle = '#fff6ea'; c.fillRect(-3.2, -1, 6.4, 2); break;
    case 'chip': rect(-4, -4, 8, 8, '#334155'); c.beginPath(); for (const p of [-2, 0, 2]) { c.moveTo(-6, p); c.lineTo(-4, p); c.moveTo(4, p); c.lineTo(6, p); } c.stroke(); c.fillStyle = col || '#7df3ff'; c.fillRect(-1.6, -1.6, 3.2, 3.2); break;
    case 'bar': rect(-7, -2.6, 14, 5.2, '#fff6ea'); c.fillStyle = col || '#7be04a'; c.fillRect(-6, -1.6, 7, 3.2); break;
    case 'arrow': c.beginPath(); c.moveTo(0, -6); c.lineTo(0, 2); c.lineWidth *= 1.6; c.stroke(); c.lineWidth /= 1.6; c.beginPath(); c.moveTo(0, 7); c.lineTo(-3.8, 1.5); c.lineTo(3.8, 1.5); c.closePath(); fill(col || '#ff6b6b'); break;
    case 'swirl': c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * 0.42, r = 0.2 + i * 0.14; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.lineWidth *= 1.8; c.strokeStyle = col || '#c084fc'; c.stroke(); break;
    case 'wifi': c.lineCap = 'round'; c.strokeStyle = col || '#7df3ff'; for (const r of [2.5, 5.2, 8]) { c.beginPath(); c.arc(0, 4, r, -Math.PI * 0.78, -Math.PI * 0.22); c.lineWidth = 2; c.stroke(); } c.beginPath(); c.arc(0, 4, 1.2, 0, Math.PI * 2); c.fillStyle = col || '#7df3ff'; c.fill(); break;
    case 'patch': c.beginPath(); rrPath(c, -6.5, -2.6, 13, 5.2, 2.6); fill('#fde68a'); c.fillStyle = '#e0a96a'; c.fillRect(-2, -1.6, 4, 3.2); break;
    case 'brush': c.beginPath(); c.moveTo(-5, 5); c.lineTo(1, -1); c.lineWidth *= 2.2; c.strokeStyle = '#8b5530'; c.stroke(); c.lineWidth /= 2.2; c.strokeStyle = OL; c.beginPath(); c.ellipse(3, -3, 3.2, 2, -0.8, 0, Math.PI * 2); fill(col || '#ff9ab8'); break;
    case 'clap': rect(-6, -1.5, 12, 7, '#2a2333'); c.save(); c.translate(-6, -1.5); c.rotate(-0.35); rect(0, -3, 12, 3, '#fff6ea'); c.fillStyle = '#2a2333'; for (const p of [1.5, 5.5, 9.5]) c.fillRect(p, -3, 2, 3); c.restore(); break;
    case 'goblet': c.beginPath(); c.moveTo(-4.5, -5); c.lineTo(4.5, -5); c.quadraticCurveTo(4.5, 1, 0, 1.5); c.quadraticCurveTo(-4.5, 1, -4.5, -5); fill('#ffd166'); rect(-0.8, 1.5, 1.6, 3, '#ffd166'); c.beginPath(); c.ellipse(0, 5, 3.4, 1.3, 0, 0, Math.PI * 2); fill('#ffd166'); break;
    case 'hammer': rect(-1.1, -2, 2.2, 10, '#8b5530'); c.beginPath(); rrPath(c, -6, -6.5, 12, 5, 1.4); fill(col || '#ff6b6b'); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-4.5, -5.6, 9, 1.2); break;
    case 'sword': c.beginPath(); c.moveTo(0, -9); c.lineTo(1.6, -7); c.lineTo(1.6, 2.4); c.lineTo(-1.6, 2.4); c.lineTo(-1.6, -7); c.closePath(); fill('#dfe7f2'); rect(-4.4, 2.4, 8.8, 1.9, '#ffcb3d'); rect(-1, 4.3, 2, 3.8, '#8b5530'); break;
    case 'stamp': c.beginPath(); c.ellipse(0, -6, 2.6, 1.6, 0, 0, Math.PI * 2); fill('#8b5530'); rect(-1.2, -5, 2.4, 4, '#8b5530'); rect(-5.5, -1, 11, 3, '#5b3a1c'); rect(-6.5, 2, 13, 2.6, col || '#ff4b5c'); break;
    case 'boom': circ(0, 1, 5, '#2a2333'); c.beginPath(); c.moveTo(2.6, -3); c.quadraticCurveTo(5, -6, 3, -8); c.stroke(); circ(3, -8.4, 1.4, '#ffcb3d'); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-1.8, -1, 1.6, 0, Math.PI * 2); c.fill(); break;
    case 'bolt': c.beginPath(); c.moveTo(1.5, -7); c.lineTo(-3, 0.5); c.lineTo(0, 0.5); c.lineTo(-1.5, 7); c.lineTo(3.5, -1); c.lineTo(0.5, -1); c.closePath(); fill('#ffe14d'); break;
    case 'laser': c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.strokeStyle = col || '#7df3ff'; c.lineWidth = 1.8; c.stroke(); c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.moveTo(0, -7); c.lineTo(0, 7); c.stroke(); break;
    default: circ(0, 0, 4, col || '#ffffff');
  }
  c.restore();
}

;
// Fans of Rumble · Cartas y jefes (2/3): gashapón de cartas, estrellas y mazo personalizable
'use strict';

/* ---------- v0.9.15: gashapón de cartas (hechizos y mata-sanadores), estrellas y mazo personalizado ---------- */
const DECK_SPELLS = 2;   // como mucho 2 hechizos por mazo
const ownsCard = k => !!(SAVE.cards && SAVE.cards[k]) || !!SAVE.testAll;
const starsHtml = k => { const n = cardStars(k); return `<span class="stars" aria-label="${n} estrellas">${'★'.repeat(n)}<i>${'★'.repeat(ECON.maxStars - n)}</i></span>`; };
function deckPool(f) { const F = FACTIONS[f]; return F.units.concat((F.gacha || []).filter(ownsCard)); }
function deckOf(f) {   // líder aparte + 6 cartas: las elegidas (si siguen siendo válidas) y, si faltan, las básicas
  const F = FACTIONS[f]; if (!F || !F.units) return [];
  const pool = deckPool(f); let d = (((SAVE.decks || {})[f]) || []).filter((k, i, a) => pool.includes(k) && a.indexOf(k) === i);
  let sp = 0; d = d.filter(k => !isSpell(k) || ++sp <= DECK_SPELLS);
  for (const k of F.units) if (d.length < 6 && !d.includes(k)) d.push(k);
  return d.slice(0, 6);
}
const deckCost = d => d.reduce((a, k) => a + CFG.cards[k].cost, 0) / Math.max(1, d.length);
function deckBarHtml(f) {
  if (deckEdit && deckEdit.f !== f) deckEdit = null;   // al cambiar de facción se cierra el editor (el mazo ya está guardado)
  if (deckEdit) return deckEditorHtml(f);
  const d = deckOf(f), L = FACTIONS[f].leader, nsp = d.filter(isSpell).length;
  return `<div class="deck-bar"><div><b class="ol">TU MAZO</b><small>Líder + 6 cartas · ${nsp} ${nsp === 1 ? 'hechizo' : 'hechizos'} · coste medio ${fmtV(rnd(deckCost(d), 1))}</small><div class="deck-mini"><span><canvas data-dk="${L}"></canvas></span>${d.map(k => `<span class="${isSpell(k) ? 'sp' : ''}"><canvas data-dk="${k}"></canvas></span>`).join('')}</div></div><button class="btn-up" id="btn-deck">EDITAR<small>MAZO</small></button></div>`;
}
// cartas del gashapón de la facción en la Colección (las que no tienes salen en gris)
function gachaRows(f, lock) {
  const G2 = FACTIONS[f].gacha || []; if (!G2.length) return '';
  const own = G2.filter(ownsCard).length;
  return `<p class="gacha-sec ol">CARTAS DEL GASHAPÓN · ${own}/${G2.length}<small>Salen en la máquina de cartas. Las repetidas le dan estrellas: +5 % cada una, hasta 5.</small></p>` + G2.map(k => (!ownsCard(k) ? lockedRow(k) : isSpell(k) ? spellRow(k, lock) : collRow(k, lock))).join('');
}
function lockedRow(k) {
  const c = CFG.cards[k];
  return `<div class="coll-row locked" data-rarity="${c.rarity}"><canvas data-k="${k}"></canvas><div><div class="coll-name ol">${c.name}<em>${c.rar}</em></div><div class="deck-desc">${c.desc}</div><div class="deck-stats">${c.cost} de CAOS · ${c.tag}</div></div><button class="btn-up" data-goc="1">GASHAPÓN<small>DE CARTAS</small></button></div>`;
}
function spellNums(k, team) {   // números del hechizo con su nivel y estrellas
  const D = CFG.cards[k].spell, P = spellPow(team || 'p', k), t = [];
  if (D.amt) t.push(`${D.kind === 'heal' ? 'Cura' : 'Daño'} ${fmt(D.amt * P)}`);
  if (D.t) t.push(`${fmtV(D.t)} s`);
  t.push(`área de ${D.r}`);
  return t.join(' · ');
}
function spellRow(k, lock) {
  const c = CFG.cards[k], us = uSave(k), max = us.lvl >= ECON.maxLvl, need = needXp(us.lvl), ready = !max && us.xp >= need, cost = lvlCost(us.lvl), pct = max ? 100 : Math.min(100, (us.xp / need) * 100);
  const btn = max ? '<button class="btn-up max" disabled>NV MÁX</button>' : `<button class="btn-up" data-up="${k}" ${ready && !lock ? '' : 'disabled'}>SUBIR<small>${COIN_SVG}${fmt(cost)}</small></button>`;
  return `<div class="coll-row" data-rarity="${c.rarity}"><canvas data-k="${k}"></canvas><div><div class="coll-name ol">${c.name}<em>Nv ${us.lvl}</em>${starsHtml(k)}</div><div class="deck-desc">${c.desc}</div><div class="xpbar"><i style="width:${pct}%"></i><span>${max ? 'NIVEL MÁXIMO' : `${fmt(us.xp)} / ${fmt(need)} XP`}</span></div><div class="deck-stats">${c.cost} de CAOS · ${spellNums(k)}</div></div>${btn}</div>`;
}
function showSpellTip(k) {
  const c = CFG.cards[k], tip = $('#card-tip'), lv = uSave(k).lvl;
  tip.innerHTML = `<div class="tip-head"><canvas></canvas><div><b class="ol">${c.name} <small>Nv ${lv}</small></b><span class="tip-tags"><i class="tcost">${c.cost} de CAOS</i>${roleOf(k).map(t => `<i>${t}</i>`).join('')}<i>${c.rar}</i></span></div></div><div class="tip-spell">${c.desc}</div><div class="tip-stats">${spellNums(k)}${cardStars(k) ? ' · ' + cardStars(k) + ' ★' : ''}</div>`;
  drawArt(tip.querySelector('canvas'), k, 64, 52); tip.hidden = false;
}
// ---- la máquina de cartas
function cardPool(rar) { return FACTION_ORDER.filter(isUnlocked).flatMap(f => FACTIONS[f].gacha || []).filter(k => !rar || CFG.cards[k].rarity === rar); }
function rollCardRarity(force) {
  const P = SAVE.pity; P.cd = (P.cd || 0) + 1; P.cdL = (P.cdL || 0) + 1;
  let r = 'rare'; const O = ECON.cardOdds;
  if (P.cdL >= ECON.pityLeg) r = 'legendary';
  else if (force || P.cd >= ECON.pityEpic) r = Math.random() < O.legendary / (O.legendary + O.epic) ? 'legendary' : 'epic';
  else { const x = Math.random() * 100; r = x < O.legendary ? 'legendary' : x < O.legendary + O.epic ? 'epic' : 'rare'; }
  if (r !== 'rare') P.cd = 0;
  if (r === 'legendary') P.cdL = 0;
  return r;
}
function cardStartLevel(k) {   // la carta nueva llega cerca del nivel de su facción, para que sirva desde el principio
  const F = FACTIONS[CFG.cards[k].fac], avg = Math.round(F.units.reduce((a, u) => a + uSave(u).lvl, 0) / F.units.length), us = uSave(k);
  us.lvl = Math.max(us.lvl, avg - 1, 1);
}
function cardPull(force) {
  let pool = cardPool(rollCardRarity(force)); if (!pool.length) pool = cardPool();
  const k = pick(pool), rar = CFG.cards[k].rarity; SAVE.cards = SAVE.cards || {}; const C = SAVE.cards[k];
  if (!C) { SAVE.cards[k] = { n: 1, st: 0 }; cardStartLevel(k); stat('cardnew', 1); return { k, rar, isNew: true, tag: '¡NUEVA!' }; }
  C.n++;
  if (C.st < ECON.maxStars) { C.st++; stat('cardstar', 1); return { k, rar, up: true, tag: `¡SUBE A ${C.st} ★!` }; }
  ECO.ganar('carta-repetida', { gold: ECON.dupGold }); return { k, rar, gems: true, tag: `Ya tenía 5 ★: +${ECON.dupGold} de oro` };
}
// lo que sale de tirar_cartas (servidor): se guarda lo que dice, sin bajar nunca lo que ya había aquí
function cardDeServidor(r) {
  SAVE.cards = SAVE.cards || {}; const rar = r.rar, k = r.k; let C = SAVE.cards[k];
  if (!C) { C = SAVE.cards[k] = { n: 0, st: 0 }; const us = uSave(k); us.lvl = Math.max(us.lvl, r.nivel || 1); if (r.isNew) { C.n = r.n; C.st = r.st; stat('cardnew', 1); return { k, rar, isNew: true, tag: '¡NUEVA!' }; } }
  C.n = Math.max(C.n, r.n); C.st = Math.max(C.st, r.st);
  if (r.gems) return { k, rar, gems: true, tag: `Ya tenía 5 ★: +${ECON.dupGold} de oro` };
  stat('cardstar', 1); return { k, rar, up: true, tag: `¡SUBE A ${C.st} ★!` };
}
let cardsGoFac = null;
function showCardPulls(res) {
  const card = $('#gr-card'), top = res.reduce((a, r) => (RAR_ORDER[r.rar] < RAR_ORDER[a.rar] ? r : a)), R = CARD_RAR[top.rar];
  card.dataset.rar = top.rar; card.style.setProperty('--rc1', R[1]); card.style.setProperty('--rc2', R[2]); cardsGoFac = CFG.cards[top.k].fac;
  if (res.length === 1) {
    const r = res[0], c = CFG.cards[r.k];
    card.classList.remove('multi');
    card.innerHTML = `<div class="gr-rar ol">${R[0].toUpperCase()} · ${FACTIONS[c.fac].name.toUpperCase()}</div><canvas class="gr-art"></canvas><div class="gr-name ol">${c.name}</div><div class="gr-desc">${c.desc}</div><div class="gr-tag">${r.tag}${!r.gems ? ' ' + starsHtml(r.k) : ''}</div>`;
    drawArt(card.querySelector('canvas'), r.k, 120, 104);
  } else {
    card.classList.add('multi');
    const news = res.filter(r => r.isNew).length, ups = res.filter(r => r.up).length, order = res.slice().sort((a, b) => RAR_ORDER[a.rar] - RAR_ORDER[b.rar]);
    card.innerHTML = `<div class="gr-rar ol">TIRADA x${res.length}</div><div class="gr-sum">${news ? `<b>${news} ${news > 1 ? 'nuevas' : 'nueva'}</b> · ` : ''}${ups} ${ups === 1 ? 'estrella' : 'estrellas'} más${res.length - news - ups ? ` · ${(res.length - news - ups) * ECON.dupGold} de oro` : ''}</div><div class="gr-grid">${order.map(r => { const c = CFG.cards[r.k], RR = CARD_RAR[r.rar]; return `<div class="gt" data-rar="${r.rar}" style="--rc:${RR[1]};--rc2:${RR[2]}"><canvas data-gk="${r.k}"></canvas><span class="gt-name">${c.name}</span><span class="gt-st">${r.gems ? '+' + ECON.dupGems + ' 💎' : '★'.repeat(cardStars(r.k))}</span>${r.isNew ? '<span class="gt-new">NUEVA</span>' : ''}</div>`; }).join('')}</div><small class="gr-hint">Ponlas en tu mazo desde la Colección.</small>`;
    for (const cv of card.querySelectorAll('canvas[data-gk]')) drawArt(cv, cv.dataset.gk, 40, 34);
  }
  $('#btn-gr-inv').textContent = 'Ver en la Colección';
  $('#gacha-result').hidden = false; play(res.some(r => r.isNew || r.rar !== 'rare') ? 'win' : 'levelup');
}
function buildCardGachaText() {
  const n = cardPool().length, own = cardPool().filter(k => SAVE.cards && SAVE.cards[k]).length, O = ECON.cardOdds;
  $('#gacha-sub').textContent = `Hechizos y mata-sanadores de las facciones que ya tienes (${own} de ${n}). La primera copia desbloquea la carta; las repetidas le dan estrellas: +5 % cada una, hasta 5.`;
  $('#btn-gr-inv').textContent = 'Ver en la Colección';
  $('#gacha-odds').innerHTML = oddsHead('Probabilidades') + [['Rara', O.rare], ['Épica', O.epic], ['Legendaria', O.legendary]].map(([n, v]) => oddsLine(n, v + ' %')).join('')
    + oddsHead('Garantías')
    + oddsPity('Épica o mejor', SAVE.pity.cd, ECON.pityEpic)
    + oddsPity('Legendaria', SAVE.pity.cdL, ECON.pityLeg)
    + oddsNote(`Con 5 estrellas, una repetida da ${ECON.dupGold} de oro.`, true);
}
// ---- editar el mazo (v0.9.31: se despliega dentro de la Colección; cada cambio se guarda al momento y GUARDAR lo pliega)
let deckEdit = null;   // { f, sel, pick, back } mientras el editor está desplegado
function openDeck(f, back) { deckEdit = { f, sel: deckOf(f).slice(), pick: null, back: back || null }; collFac = f; updateWallets(); show('scr-coll'); buildColl(); const e = $('#deck-ed'); if (e) e.scrollIntoView({ block: 'start' }); }
function deckRefresh() { const sc = $('#scr-coll'), y = sc.scrollTop; buildColl(); sc.scrollTop = y; }
function deckTile(k, o) {   // o: { lead, slot, inDeck, pick, target }
  const c = CFG.cards[k], sp = isSpell(k), st = cardStars(k), lv = uSave(k).lvl;
  const cls = ['dk2c', sp ? 'sp' : '', o.inDeck ? 'in' : '', o.pick ? 'pick' : '', o.target ? 'target' : ''].filter(Boolean).join(' ');
  const data = o.lead ? 'disabled' : o.slot != null ? `data-dks="${o.slot}"` : `data-dkp="${k}"`;
  const tag = o.lead ? c.tag : sp ? 'Hechizo' : c.tag || c.rar;
  return `<button class="${cls}" data-rarity="${c.rarity}" ${data} aria-label="${c.name}, nivel ${lv}, cuesta ${c.cost} de CAOS${o.inDeck ? ', en tu mazo' : ''}">`
    + `<span class="dk2c-art"><canvas data-dka="${k}" data-big="${o.lead ? 1 : 0}"></canvas></span>`
    + `<i class="dk2c-lvl">${lv}</i><i class="dk2c-cost">${c.cost}</i>`
    + (st ? `<span class="dk2c-stars">${'★'.repeat(st)}</span>` : '')
    + (o.lead ? '<span class="dk2c-lead">LÍDER</span>' : '')
    + `<span class="dk2c-name">${c.name}</span><span class="dk2c-tag">${tag}</span>`
    + (o.inDeck ? '<span class="dk2c-in">EN EL MAZO</span>' : '') + '</button>';
}
function deckEditorHtml(f) {
  const D = deckEdit, { sel } = D, F = FACTIONS[f], pool = deckPool(f), nsp = sel.filter(isSpell).length, all = F.units.length + (F.gacha || []).length;
  const pickSp = D.pick && isSpell(D.pick), spFull = pickSp && nsp >= DECK_SPELLS;
  let board = deckTile(F.leader, { lead: true });
  for (let i = 0; i < 6; i++) {
    const k = sel[i];
    if (!k) { board += `<button class="dk2c empty${D.pick ? ' target' : ''}" data-dks="${i}" aria-label="Hueco vacío"><b>+</b>VACÍO</button>`; continue; }
    board += deckTile(k, { slot: i, target: !!D.pick && (!spFull || isSpell(k)) });
  }
  const used = [F.leader].concat(sel), avg = used.reduce((a, k) => a + uSave(k).lvl, 0) / used.length;
  const note = (D.pick ? '' : '<b>Mantén pulsada</b> una carta para ver qué hace. ') + (D.pick ? `Toca la carta de tu mazo que quieres cambiar por <b>${CFG.cards[D.pick].name}</b>${spFull ? ' (tiene que ser un hechizo: como mucho ' + DECK_SPELLS + ')' : ''}. Toca otra vez para cancelar.`
    : sel.length < 6 ? `Te faltan <b>${6 - sel.length}</b> ${6 - sel.length === 1 ? 'carta' : 'cartas'}: toca una de tus tropas para ponerla.`
    : 'Toca una de tus tropas y luego la carta del mazo que quieres cambiar.');
  return `<div class="deck-ed" id="deck-ed"><div class="deck-bar"><div><b class="ol">TU MAZO</b><small>Líder + 6 cartas</small></div><div class="deck-bb"><button class="btn-up" id="btn-deck-reset">POR DEFECTO</button><button class="btn-up save" id="btn-deck-ok">GUARDAR</button></div></div>`
    + `<div class="dk2-frame"><div class="dk2-board" id="deck-board">${board}</div></div>`
    + `<div class="dk2-stats"><span class="dk2-chip">Nivel medio ${fmtV(rnd(avg, 1))}</span><span class="dk2-chip${nsp >= DECK_SPELLS ? ' full' : ''}">Hechizos ${nsp}/${DECK_SPELLS}</span><span class="dk2-chip">Coste medio ${fmtV(rnd(deckCost(sel), 1))}</span></div>`
    + `<p class="dk2-hint">${note}</p>`
    + `<div class="dk2-pool"><div class="dk2-pool-h"><b class="ol">TUS TROPAS</b><small>Tienes ${pool.length} de ${all}</small></div><div class="dk2-grid" id="deck-grid">${pool.map(k => deckTile(k, { inDeck: sel.includes(k), pick: D.pick === k })).join('')}</div></div></div>`;
}
function deckBind(list) {   // con la colección pintada: dibuja las cartas del editor y le da vida
  if (!deckEdit || !$('#deck-ed')) return;
  const { sel, f } = deckEdit;
  for (const cv of list.querySelectorAll('#deck-ed canvas[data-dka]')) { const big = cv.dataset.big === '1'; drawArt(cv, cv.dataset.dka, big ? 104 : 96, big ? 150 : 88); }
  for (const b of list.querySelectorAll('#deck-grid [data-dkp]')) { deckHold(b, b.dataset.dkp); b.onclick = () => { if (!deckHeld()) deckPoolTap(b.dataset.dkp); }; }
  for (const b of list.querySelectorAll('#deck-board [data-dks]')) { const k = sel[+b.dataset.dks]; if (k) deckHold(b, k); b.onclick = () => { if (!deckHeld()) deckSlotTap(+b.dataset.dks); }; }
  for (const b of list.querySelectorAll('#deck-board .dk2c[data-rarity="leader"]')) { b.disabled = false; deckHold(b, FACTIONS[f].leader); }
  $('#btn-deck-ok').onclick = deckDone;
  $('#btn-deck-reset').onclick = () => { deckEdit.sel = FACTIONS[f].units.slice(); deckEdit.pick = null; play('select'); deckSave(); };
}
// v0.9.18: mantener pulsada una carta enseña su ficha (qué hace); al soltar se cierra y no se pone ni se quita
let deckHoldT = null, deckHoldOn = false, deckHoldAt = 0;
const deckHeld = () => { const h = deckHoldOn || performance.now() - deckHoldAt < 350; deckHoldOn = false; return h; };
function deckHold(b, k) {
  b.addEventListener('contextmenu', e => e.preventDefault());
  b.addEventListener('pointerdown', e => {
    clearTimeout(deckHoldT); const x0 = e.clientX, y0 = e.clientY;
    deckHoldT = setTimeout(() => { const keep = G.faction; G.faction = deckEdit.f; showCardTip(k); G.faction = keep; $('#card-tip').classList.add('deck'); deckHoldOn = true; play('select'); }, 420);
    const mv = ev => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) clearTimeout(deckHoldT); };
    const up = () => { clearTimeout(deckHoldT); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if (deckHoldOn) { deckHoldAt = performance.now(); hideCardTip(); $('#card-tip').classList.remove('deck'); } };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
}
function deckSave() { SAVE.decks[deckEdit.f] = deckEdit.sel.slice(); saveGame(); deckRefresh(); }
function deckPoolTap(k) {
  const D = deckEdit, sel = D.sel, i = sel.indexOf(k);
  if (i >= 0) { sel.splice(i, 1); D.pick = null; play('select'); deckSave(); return; }   // ya estaba: se quita
  if (D.pick === k) { D.pick = null; play('select'); deckRefresh(); return; }
  const spOk = !isSpell(k) || sel.filter(isSpell).length < DECK_SPELLS;
  if (sel.length < 6 && spOk) { sel.push(k); D.pick = null; play('select'); deckSave(); return; }
  D.pick = k; play('select'); deckRefresh();   // mazo lleno (o ya hay 2 hechizos): elige qué carta cambiar
}
function deckSlotTap(i) {
  const D = deckEdit, sel = D.sel, k = sel[i];
  if (D.pick) {
    const others = sel.filter((x, j) => j !== i && isSpell(x)).length;
    if (isSpell(D.pick) && others >= DECK_SPELLS) { toast(`Como mucho ${DECK_SPELLS} hechizos: cambia uno de tus hechizos`); play('deny'); return; }
    if (k) sel[i] = D.pick; else sel.push(D.pick);
    D.pick = null; play('levelup'); deckSave(); return;
  }
  if (!k) { toast('Toca una de tus tropas de abajo para ponerla aquí'); return; }
  sel.splice(i, 1); play('select'); deckSave();
}
function deckDone() {   // GUARDAR: completa con las básicas si faltan y pliega el editor
  const { f, sel, back } = deckEdit; if (sel.length < 6) toast('Faltaban cartas: se completa con las básicas');
  SAVE.decks[f] = deckOf(f); saveGame(); deckEdit = null; play('select'); buildPrepDeck(); if (G.state !== 'play') resetMatch();
  if (back) show(back); else deckRefresh();
}


;
// Fans of Rumble · Cartas y jefes (3/3): el Modo Jefe: elegir jefe y dificultad
'use strict';

/* ---------- Modo Jefe: elegir jefe y dificultad (v0.9.15) · v0.9.71: el jefe en grande, con su aura, flechas y puntitos ---------- */
let bossVer = null;   // el jefe que se está mirando (puede estar bloqueado); el que se juega es SAVE.bossSel.wi (siempre uno abierto)
const BOSS_AURA = { microblizz: '#4f8dff', phony: '#ffcb3d', iahorro: '#3fe0d0' };
const BOSS_HP_MAX = Math.max(...BOSS_HP) * BDIFF.m.hp;   // para que la barra de vida crezca con el jefe y la dificultad
function buildBossPrep() {
  const sel = SAVE.bossSel || (SAVE.bossSel = { wi: CEO_WI, d: 'n' }); if (!bossOpen(sel.wi)) sel.wi = CEO_WI; if (!BDIFF[sel.d]) sel.d = 'n';
  if (bossVer === null || !WORLDS[bossVer]) bossVer = sel.wi;
  const wi = bossVer, open = bossOpen(wi), d = sel.d, B = bossOf(wi), BD = BDIFF[d], hp = bossHp(wi, d), key = wi + d, rec = SAVE.bossRec[key] || 0, bits = SAVE.bossPay[key] || 0, lv = Math.min(12, avgLevel(G.faction) + BD.lvl);
  if (open && sel.wi !== wi) { sel.wi = wi; saveGame(); }
  const n = WORLDS.length, kills = ['n', 'h', 'm'].filter(x => (SAVE.bossPay[wi + x] || 0) & 8).length, aura = BOSS_AURA[B.efac] || FAC_COLOR[B.efac] || '#ff6b6b';
  const pick = $('#boss-pick');
  pick.innerHTML = `<div class="bs-stage cd-${d}${open ? '' : ' locked'}" style="--aura:${aura}">
      <button class="bs-arrow ol" data-bs="-1" aria-label="Jefe anterior">◀</button>
      <div class="bs-hero"><div class="bs-rays"></div><div class="bs-aura"></div><canvas class="bs-art" id="bs-art"></canvas>${open ? '' : '<span class="bs-lock ol">BLOQUEADO</span>'}</div>
      <button class="bs-arrow ol" data-bs="1" aria-label="Jefe siguiente">▶</button></div>
    <div class="bs-name ol-big">${open ? B.name.toUpperCase() : '???'}</div>
    <div class="bs-hp cd-${d}"><i style="width:${Math.max(8, Math.round(hp / BOSS_HP_MAX * 100))}%"></i><span class="ol">${open ? fmt(hp) + ' de vida' : 'Gánale en la campaña para retarle'}</span></div>
    <div class="bs-meta">${open ? `<span>Récord: ${fmt(rec)} (${Math.min(100, Math.floor(rec / hp * 100))} %)</span>` : ''}<span>Jefe ${wi + 1} de ${n}</span>${kills ? `<span class="bs-k">derrotado ${'★'.repeat(kills)}</span>` : ''}</div>
    <div class="bs-dots">${WORLDS.map((w, i) => `<button class="bs-dot${i === wi ? ' on' : ''}${bossOpen(i) ? '' : ' off'}" data-bw="${i}" aria-label="Jefe ${i + 1}"></button>`).join('')}</div>`;
  drawArt($('#bs-art'), BOSS_ART[wi], 210, 176);
  const ver = i => { bossVer = (i + n) % n; play('select'); buildBossPrep(); };
  for (const b of pick.querySelectorAll('[data-bs]')) b.onclick = () => ver(wi + +b.dataset.bs);
  for (const b of pick.querySelectorAll('[data-bw]')) b.onclick = () => ver(+b.dataset.bw);
  for (const b of document.querySelectorAll('[data-bd]')) b.setAttribute('aria-pressed', String(b.dataset.bd === d));
  for (const x of ['n', 'h', 'm']) $('#bd-' + x).textContent = `${fmt(bossHp(wi, x))} de vida${x === 'n' ? '' : ' · x' + BDIFF[x].pay}`;
  const tiers = BOSS_TIERS.map((f, i) => { const t = `${Math.round(f * 100)} % → ${BOSS_TGEMS[i] * BD.pay}`; return bits & (1 << i) ? `<s>${t}</s>` : t; }).join(' · '), kt = `derrotarlo → ${BOSS_KGEMS * BD.pay}`;
  $('#prep-info').innerHTML = open
    ? `<span class="cd-badge ${d} ol"${d === 'n' ? ' hidden' : ''}>${BD.name.toUpperCase()}</span> <span>Sede de ${fmt(hp)} de vida y 4 minutos para hacerle todo el daño posible. Rival de nivel ${lv}${BD.gear ? ', con tropas de élite y equipo' : ''}.</span><br><span class="rw">Gemas la primera vez que le quitas el ${tiers} · ${bits & 8 ? `<s>${kt}</s>` : kt}. Y oro según el daño (más si lo derrotas).</span>`
    : `Para retar a este jefe en el Modo Jefe, gánale primero en la campaña (mundo ${wi + 1}: ${WORLDS[wi].name}).`;
  const pb = $('#btn-play'); pb.disabled = !open; pb.textContent = open ? '¡A POR ÉL!' : 'BLOQUEADO';
  bossFacBar();
}
// tu facción, plegada en una línea: al tocarla se abre la rejilla de 5 + 5
function bossFacBar() {
  const F = FACTIONS[G.faction], ab = $('#scr-prep').classList.contains('fac-abierta');
  $('#boss-fac').innerHTML = `<span class="bf-lbl">TU FACCIÓN</span><button class="bf-btn" id="bf-btn" style="--fc:${FAC_COLOR[G.faction]}" aria-expanded="${ab}"><canvas id="bf-art"></canvas><b class="ol">${F.name}</b><small>${ICONS[F.icon] || ''} ${F.pname}</small><i>${ab ? '▲' : '▼'}</i></button>`;
  drawArt($('#bf-art'), F.leader, 40, 32);
  $('#bf-btn').onclick = () => { play('select'); $('#scr-prep').classList.toggle('fac-abierta'); bossFacBar(); };
}
for (const b of document.querySelectorAll('[data-bd]')) b.addEventListener('click', () => { SAVE.bossSel.d = b.dataset.bd; saveGame(); play('select'); buildBossPrep(); });

/* ---------- v0.9.15: equipo compartido y objetos de facción ---------- */
function facItemsRetro() {   // a quien ya ganó a un jefe en Difícil antes de esta versión, se le da su objeto de facción
  SAVE.facItem = SAVE.facItem || {}; const got = [];
  WORLDS.forEach((w, wi) => { const f = worldFac(wi), id = w.levels[3].id; if (f && !SAVE.facItem[f] && (starsD(id, 'h') > 0 || starsD(id, 'x') > 0 || starsD(id, 'm') > 0)) { SAVE.facItem[f] = 1; { const c = newCopy('eq', FAC_ITEM[f], 2), clv = ECO.ganar('objeto', {}, { tipo: 'objeto', regalo: 'facitem', fac: f, id: c.id, q: c.q }); if (clv) c.pend = clv; got.push(ITEMS[c.id].name); } } });
  if (got.length) setTimeout(() => toast(`¡Objetos de facción nuevos en tu inventario: ${got.join(', ')}!`, true), 2500);
}

/* ---------- lo que este juego añade a la colección y al gashapón comunes (core/js/sistema/) ---------- */
hook('coleccion.arriba', fac => deckBarHtml(fac));                       // el mazo de la facción
hook('coleccion.abajo', (fac, lock) => gachaRows(fac, lock));            // sus cartas del gashapón
hook('coleccion.abrir', () => { deckEdit = null; });                  // al entrar en la colección desde el menú, el mazo vuelve plegado
hook('coleccion.nombre', k => (CFG.cards[k].gacha ? starsHtml(k) : ''));   // las estrellas de una carta del gashapón
hook('coleccion.lista', list => {
  for (const cv of list.querySelectorAll('canvas[data-dk]')) drawArt(cv, cv.dataset.dk, 40, 36);
  const db = $('#btn-deck'); if (db) db.onclick = () => { play('select'); openDeck(collFac); };
  deckBind(list);
  list.querySelectorAll('[data-goc]').forEach(b => { b.onclick = () => { play('select'); gachaTab = 'cd'; updateWallets(); openGacha(); }; });
});
// la tercera máquina del gashapón: cartas (hechizos y mata-sanadores)
MAQUINAS.cd = { nombre: 'CARTAS', estilo: 'garra', maquina: ['#8b3dff', '#5b21b6', '#4c1d95'], colores: CARD_RAR, tirar: cardPull, rpc: 'tirar_cartas', deServidor: cardDeServidor, ensenar: showCardPulls, textos: buildCardGachaText,
  probs() { const O = ECON.cardOdds, lista = {};
    for (const r of ['legendary', 'epic', 'rare']) { const ks = cardPool(r); lista[r] = ks.map(k => [CFG.cards[k].name || k, O[r] / ks.length]); }
    return { nombre: 'CARTAS', rareza: ['legendary', 'epic', 'rare'].map(r => [r, O[r]]), lista, nota: 'Solo salen cartas de las facciones que ya tienes.' }; },
  verEn() { deckEdit = null; collFac = cardsGoFac || collFac; updateWallets(); show('scr-coll'); buildColl(); } };

;
// Fans of Rumble · Jefes al campo (reglas): en el Modo Jefe, cuando la sede del jefe baja del 30 % de vida, el jefe sale a luchar.
// Solo datos y decisiones, sin pantalla ni partida (las prueba tests/rumble/jefes-campo.test.mjs). Lo que pasa en el campo: 14f-jefes-campo.js.
'use strict';
const JEFES_CAMPO = (() => {
  const UMBRAL = 0.3;   // fracción de vida de la sede a la que sale el jefe (Daniel, 6-11-2026)
  // por mundo del jefe (índice de WORLDS): qué unidad sale, su frase y qué parte de la vida de la sede le quita a la sede al morir.
  // De momento solo SurvivalBot (mundo 0); los demás jefes llegarán uno a uno, cada uno con su mecánica.
  const DATOS = Object.freeze({
    0: Object.freeze({ unidad: 'survivalbot', nombre: 'SurvivalBot', frase: 'Sobrevivo a todo… menos a las críticas.', golpe: 0.08 }),
  });
  const datos = wi => DATOS[wi] || null;
  // ¿tiene que salir ahora? Solo en el Modo Jefe, una vez por partida, con la sede viva y por debajo del umbral
  function debeSalir({ modo, hp, maxHp, yaSalio, wi }) {
    if (modo !== 'boss' || yaSalio || !datos(wi)) return false;
    return maxHp > 0 && hp > 0 && hp <= maxHp * UMBRAL;
  }
  // daño a la sede cuando cae el jefe (entero, al menos 1)
  function golpeAlCaer(maxHp, wi) {
    const J = datos(wi);
    return J ? Math.max(1, Math.round(maxHp * J.golpe)) : 0;
  }
  return Object.freeze({ UMBRAL, datos, debeSalir, golpeAlCaer });
})();
if (typeof module !== 'undefined') module.exports = JEFES_CAMPO;

;
// Fans of Rumble · Jefes al campo (en la partida): saca al jefe de su sede cuando JEFES_CAMPO lo dice, y al caer le quita vida a la sede.
// Las reglas (cuándo sale, cuánto quita) están en 14e-jefes-campo-reglas.js. Mientras se prueba, solo en modo desarrollo (NUCLEO.desarrollo).
'use strict';
const jefeCampoWi = () => (G.bossWi == null ? CEO_WI : G.bossWi);
// en cada paso de la partida (updateGame): ¿le toca salir al jefe?
function jefeCampoTick() {
  if (!NUCLEO.desarrollo) return;
  const b = bases.e, wi = jefeCampoWi();
  if (!b || !JEFES_CAMPO.debeSalir({ modo: G.mode, hp: b.hp, maxHp: b.maxHp, yaSalio: !!S.e.jefeSalio, wi })) return;
  S.e.jefeSalio = true;
  jefeCampoSale(JEFES_CAMPO.datos(wi), b);
}
function jefeCampoSale(J, b) {
  const u = spawnUnit('e', J.unidad, b.x, b.y + 46);
  u.jefeCampo = true; u.summon = true;   // no renace ni hace secuela: sale una vez
  u.deployT = u.deployMax = 1.1; u.face = 1;
  ring(u.x, u.y, 12, 150, 'rgba(255,51,72,.85)', 0.8, 7); puff(u.x, u.y, 18, '#9fb3d6', 70, 9, true); shake(10);
  banner('¡SALE EL JEFE!', `${J.nombre}: «${tr(J.frase)}»`, 'enemy', true);
  play('womp'); chatSay('boss');
}
// desde kill(): si el que cae es el jefe, la sede se lleva un golpe
function jefeCampoCae(t, src) {
  const b = bases.e; if (!b || !b.alive) return;
  const dmg = JEFES_CAMPO.golpeAlCaer(b.maxHp, jefeCampoWi()); if (!dmg) return;
  hurt(b, dmg, src && src.team === 'p' ? src : null, 'aoe');
  ring(b.x, b.y, 20, 220, 'rgba(255,203,61,.9)', 0.7, 6); shake(8);
  addNum(b.x, b.y, TOPS[b.skin + '_base'] + 30, '¡JEFE ABATIDO!', '#ffcb3d', 17);
  banner('¡JEFE ABATIDO!', 'Su sede se lleva un buen golpe', 'player');
}

;
// Fans of Rumble · Anuncios con premio (de prueba), tope diario y «Sin anuncios» en la tienda
'use strict';
/* ---------- v0.9.16: anuncios con premio ----------
   El jugador decide si ve un anuncio y, a cambio, recibe algo. Nunca hay anuncios obligatorios ni en mitad de la partida.
   El anuncio lo pone la capa común ANUNCIOS de core (core/js/sistema/anuncios.js): de verdad (AdMob, H5 Games Ads) o el nuestro de reserva (5 s, de Microblizz).
   Con «Sin anuncios» (tienda) los premios llegan al momento, sin ver nada, pero con el mismo tope diario. */
const ADS = {
  dayMax: 30,     // anuncios al día en total (entre todos los sitios). v0.9.23: de 12 a 30
  secs: 5,        // lo que dura el anuncio de prueba
  turboH: 2,      // horas que dura el turbo de HORAS EXTRA
  idleH: 4,       // horas de ganancias que da el anuncio de HORAS EXTRA
  noAdsEur: 6.99,
  slots: {        // cuántas veces al día en cada sitio
    idle2: { max: 3, name: 'Recoger x2 en HORAS EXTRA' },
    idle4: { max: 2, name: 'Ganancias de 4 h en HORAS EXTRA' },
    turbo: { max: 2, name: 'Turbo de HORAS EXTRA' },
    end2:  { max: 12, name: 'Premio x2 al acabar una partida' },
    pull_ab: { max: 3, name: 'Tirada gratis: habilidades' },
    pull_eq: { max: 3, name: 'Tirada gratis: equipo' },
    pull_cd: { max: 3, name: 'Tirada gratis: cartas' },
    gift2: { max: 1, name: 'Regalo diario x2' },
    swap:  { max: 2, name: 'Cambiar una misión diaria' },
    reroll: { max: 3, name: 'Evaluación al precio de salida' },   // octubre de 2026: la evaluación de desempeño sube un 10 % por copia; el anuncio la devuelve al precio de salida
    swapw: { max: 6, name: 'Cambiar una misión semanal', semana: true },   // v0.9.71: cupo por semana (se pueden gastar todos el último día)
  },
};
const TV_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="4" width="16" height="11" rx="2.5" fill="#7df3ff" style="stroke: var(--outline)" stroke-width="1.6"/><path d="M8.3 7.3v5.4l4.6-2.7z" fill="#20102c"/><path d="M7 18h6" stroke="#20102c" stroke-width="1.8" stroke-linecap="round"/></svg>';
function adsState() {
  const A = SAVE.ads || (SAVE.ads = { day: '', n: 0, by: {}, noAds: false }), d = todayStr();
  if (A.day !== d) { A.day = d; A.n = 0; A.by = {}; }
  const w = weekStr(); if (A.week !== w) { A.week = w; A.byW = {}; }   // los cupos semanales (semana: true) se cuentan aparte, de lunes a domingo
  return A;
}
const adsFree = () => !!adsState().noAds;
function adLeft(slot) { const A = adsState(), S2 = ADS.slots[slot]; if (S2.semana) return Math.max(0, S2.max - (A.byW[slot] || 0)); return Math.max(0, Math.min(S2.max - (A.by[slot] || 0), ADS.dayMax - A.n)); }
// botón de anuncio: «▶ texto» y cuántos quedan hoy
function adBtn(slot, label, extra) {
  const left = adLeft(slot), free = adsFree(), sem = !!ADS.slots[slot].semana;
  return `<button class="ad-btn ol${free ? ' free' : ''}" data-ad="${slot}" ${left ? '' : 'disabled'} ${extra || ''}>${free ? '' : TV_SVG}<span>${label}</span><small>${left ? (free ? 'Sin anuncios · ' : '') + (sem ? `quedan ${left} esta semana` : `quedan ${left} hoy`) : sem ? 'La semana que viene' : 'Mañana más'}</small></button>`;
}

// ver un anuncio y, al acabar, dar el premio
function watchAd(slot, onReward) {
  const sem = !!ADS.slots[slot].semana;
  if (!adLeft(slot)) { toast(sem ? 'Esta semana ya no quedan más cambios. ¡El lunes más!' : adsState().n >= ADS.dayMax ? `Ya has visto los ${ADS.dayMax} anuncios de hoy. ¡Mañana más!` : 'Por hoy ya no quedan más aquí. ¡Mañana más!'); play('deny'); return; }
  const done = () => { const A = adsState(); if (sem) A.byW[slot] = (A.byW[slot] || 0) + 1; else { A.n++; A.by[slot] = (A.by[slot] || 0) + 1; } stat('ads', 1); onReward(); saveGame(); updateWallets(); };
  if (adsFree()) { play('crown'); done(); return; }
  ANUNCIOS.ver(slot).then(r => { if (r.visto) done(); });   // el anuncio lo pone la capa común de core (de verdad o el nuestro de reserva)
}
// ---- sitios donde se ofrece
function adIdleUI() {   // HORAS EXTRA: turbo y ganancias de 4 h al momento (v0.9.18: el x2 va en la ventana de RECOGER)
  const box = $('#idle-ads'); if (!box) return;
  const I = idleState(), now = Date.now(), on = (I.turbo || 0) > now;
  const key = [on ? Math.ceil((I.turbo - now) / 60000) : 0, adLeft('idle4'), adLeft('turbo'), adsFree()].join('|');
  if (box.dataset.k === key) return; box.dataset.k = key;
  const mins = on ? Math.ceil((I.turbo - now) / 60000) : 0;
  box.innerHTML = (on ? `<span class="ad-turbo ol">TURBO x2 · ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}</span>` : adBtn('turbo', `TURBO ${ADS.turboH} h`))
    + adBtn('idle4', `GANANCIAS DE ${ADS.idleH} h`);
  for (const b of box.querySelectorAll('[data-ad]')) b.onclick = () => {
    if (b.dataset.ad === 'turbo') watchAd('turbo', () => { const J = idleTick(); J.turbo = Math.max(Date.now(), J.turbo || 0) + ADS.turboH * 3600000; ECO.ganar('anuncio', {}, { tipo: 'turbo' }); idleR = idleRates(J.fac); toast(`¡Turbo! ${ADS.turboH} horas ganando el doble`, true); box.dataset.k = ''; adIdleUI(); idleUI(true); });
    else watchAd('idle4', () => { idleGrantHours(ADS.idleH); box.dataset.k = ''; adIdleUI(); });
  };
}
// cobrar al momento lo que el líder gana en N horas (no toca lo que ya lleva acumulado)
function idleGrantHours(h) {
  const I = idleTick(), R = idleRates(I.fac), g = Math.round(R.gold * h), gm = Math.floor(R.gems * h), it = R.item * h, ni = Math.floor(it) + (Math.random() < it % 1 ? 1 : 0);
  const srv = ECO.servidor('economia'); ECO.ganar('idle', { gold: g, gems: gm }, { tipo: 'horas-anuncio', items: srv ? ni : 0, facs: FACTION_ORDER.filter(isUnlocked) }); if (ni && srv) ECO.ya(); const got = []; if (!srv) for (let i = 0; i < ni; i++) got.push(idleItem());
  stat('idleg', g, true); stat('idlem', gm, true); achScan(); saveGame(); updateWallets(); play('crown'); idleBurst();
  toast(`${h} horas de golpe: +${fmt(g)} de oro${gm ? ` y +${fmt(gm)} ${gm > 1 ? 'gemas' : 'gema'}` : ''}${got.length ? ` y ${got.length > 1 ? got.length + ' objetos' : 'un objeto'}` : ''}`, true);
}
// v0.9.18: en la ventana de RECOGER, la opción de doblarlo con un anuncio
hook('idle.box', () => {
  $('#ib-row').insertAdjacentHTML('beforeend', adBtn('idle2', 'RECOGER x2'));
  $('#ib-row [data-ad]').onclick = () => watchAd('idle2', () => { $('#scr-idlebox').hidden = true; idleCollect(true); });
});
hook('idle.ui', adIdleUI);
function adEndOffer(R) {   // pantalla final: premio x2 (oro y gemas; la experiencia no)
  if (!(R.gold > 0 || R.gems > 0)) return;
  const box = $('#end-rewards'); box.insertAdjacentHTML('beforeend', `<div class="ad-end">${adBtn('end2', 'PREMIO x2')}</div>`);
  const b = box.querySelector('[data-ad="end2"]');
  b.onclick = () => watchAd('end2', () => {
    ECO.ganar('anuncio', R, { tipo: 'anuncio', slot: 'end2' });
    b.parentNode.innerHTML = `<span class="rw-chip big ol">¡PREMIO DOBLADO! ${R.gold ? `${COIN_SVG}+${fmt(R.gold)}` : ''} ${R.gems ? `${GEM_SVG}+${fmt(R.gems)}` : ''}</span>`;
    toast('Premio doblado', true);
  });
}
function adGachaOffer() {   // una tirada gratis al día
  const box = $('#gacha-ad'); if (!box) return;
  const slot = 'pull_' + (ADS.slots['pull_' + gachaTab] ? gachaTab : 'ab');   // v0.9.23: cada máquina tiene sus propias tiradas gratis
  box.innerHTML = adBtn(slot, 'TIRADA GRATIS EN ESTA MÁQUINA');
  box.querySelector('[data-ad]').onclick = () => watchAd(slot, () => { ECO.ganar('anuncio', { tickets: 1 }, { tipo: 'anuncio', slot }); pull(1); });
}
function adShopOffer() {   // regalo diario x2 y el pack «Sin anuncios»
  const gift = document.querySelector('#gift-row .pack.gift');
  if (gift && !giftReady() && adsState().gift2day !== todayStr()) {
    gift.insertAdjacentHTML('beforeend', `<div class="ad-gift">${adBtn('gift2', 'REGALO x2')}</div>`);
    gift.querySelector('[data-ad="gift2"]').onclick = () => watchAd('gift2', () => { const g = SHOP.gift; adsState().gift2day = todayStr(); ECO.ganar('anuncio', g, { tipo: 'anuncio', slot: 'gift2' }); buildShop(); toast(`+${g.gold} de oro y +${g.gems} gemas`, true); });
  }
  const A = adsState();
  $('#gift-row').insertAdjacentHTML('beforeend', A.noAds
    ? `<div class="pack noads"><div class="pk-ic">${TV_SVG}</div><div><div class="pk-name ol">Sin anuncios</div><div class="pk-note">Ya lo tienes: los premios de los anuncios llegan al momento. Hoy: ${A.n} de ${ADS.dayMax}.</div></div></div>`
    : `<div class="pack noads"><span class="joke-flag">PARA SIEMPRE</span><div class="pk-ic">${TV_SVG}</div><div><div class="pk-name ol">Sin anuncios</div><div class="pk-note">Los premios de los anuncios (tirada gratis, premio x2, turbo…) te llegan al momento, sin ver nada. Hasta ${ADS.dayMax} al día.</div></div><button class="btn-price ol" id="btn-noads">${eur(ADS.noAdsEur)}</button></div>`);
  const sinAnuncios = () => { adsState().noAds = true; stat('noads', 1); saveGame(); play('win'); buildShop(); toast('Sin anuncios: los premios te llegan al momento'); };
  const b = $('#btn-noads'); if (b) b.onclick = () => {
    play('select');
    if (MONEDAS.activo()) MONEDAS.compraReal('¿COMPRAR?', `Sin anuncios<span class="big">PARA SIEMPRE</span>por <b>${eur(ADS.noAdsEur)}</b>`, sinAnuncios, 'rumble_sin_anuncios');   // solo con dinero real (en la app cobra Google y el servidor lo apunta en reclamos)
    else confirmBox('¿COMPRAR?', `Sin anuncios<span class="big">PARA SIEMPRE</span>por <b>${eur(ADS.noAdsEur)}</b><small>Versión de prueba: no se cobra nada y te lo llevas gratis.</small>`, 'COMPRAR', sinAnuncios);
  };
}
function adMissionOffer(L, W) {   // cambiar una misión diaria o semanal que no te guste (las fijas no se cambian). W: semanales
  const rows = document.querySelectorAll('#mission-list .mission'), slot = W ? 'swapw' : 'swap';   // diarias: 2 al día · semanales: 6 a la semana
  L.forEach((m, i) => {
    if (mFija(m, W) || m.claimed || m.prog >= mDef(m, W).goal || !rows[i]) return;
    rows[i].insertAdjacentHTML('beforeend', adBtn(slot, 'CAMBIAR', `data-mi="${i}"`));
  });
  for (const b of document.querySelectorAll(`#mission-list [data-ad="${slot}"]`)) b.onclick = () => watchAd(slot, () => { ECO.ganar('anuncio', {}, { tipo: 'anuncio', slot });
    const i = +b.dataset.mi, Lst = W ? SAVE.weekly.list : SAVE.daily.list, used = Lst.map(x => x.id);
    const pool = (W ? WEEKLY : MISSIONS).filter(x => !used.includes(x.id) && x.id !== 'gift'), M = pick(pool);
    if (!M) return;
    const facs = FACTION_ORDER.filter(isUnlocked);
    Lst[i] = { id: M.id, prog: 0, claimed: false, fac: M.ev === 'facwin' ? pick(facs) : undefined };
    saveGame(); buildMissions(); toast('Misión cambiada', true);
  });
}
// «Sin anuncios» vive en el servidor (reclamos 'sin-anuncios', servidor/90): al comprarlo en la app o al entrar en otro aparato se aplica aquí
hook('compra', r => { if (r && r.derecho === 'sin-anuncios' && !adsState().noAds) { adsState().noAds = true; saveGame(); } });
hook('derechos', lista => { if (lista.includes('sin-anuncios') && !adsState().noAds) { adsState().noAds = true; saveGame(); } });
hook('gacha.textos', adGachaOffer);   // tirada gratis con anuncio
hook('tienda', adShopOffer);         // regalo x2 y «Sin anuncios»

;
// Fans of Rumble · Cámara: zoom con dos dedos (o la rueda del ratón) durante la partida
'use strict';
/* ---------- v0.9.18: zoom ----------
   · Dos dedos: acercar, alejar y moverte. Con zoom, un dedo también mueve la vista (si no tienes una carta elegida).
   · Un dedo sobre las cartas: se arrastran como siempre.
   · «VISTA NORMAL» o doble toque: vuelve a ver todo el campo al momento.
   · PC: rueda del ratón. Como mucho x2, y la vista nunca se sale del campo. */
const CAM = { z: 1, ox: 0, oy: 0, max: 2 };
const camTouch = new Map();
let camPinch = null, camPan = null, camTap = null, camLastTap = 0;
const camLive = () => ['play', 'paused', 'countdown', 'ending'].includes(G.state);
function camScreen(e) { const r = stage.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * VIEW.LH }; }
function camClamp() {
  CAM.z = clamp(CAM.z, 1, CAM.max);
  if (CAM.z < 1.01) { CAM.z = 1; CAM.ox = 0; CAM.oy = 0; }
  CAM.ox = clamp(CAM.ox, W - W * CAM.z, 0); CAM.oy = clamp(CAM.oy, VIEW.LH - VIEW.LH * CAM.z, 0);
  camBtn();
}
function camReset() { CAM.z = 1; CAM.ox = 0; CAM.oy = 0; camPinch = camPan = null; camBtn(); }
function camZoomAt(sx, sy, z) { const wx = (sx - CAM.ox) / CAM.z, wy = (sy - CAM.oy) / CAM.z; CAM.z = clamp(z, 1, CAM.max); CAM.ox = sx - wx * CAM.z; CAM.oy = sy - wy * CAM.z; camClamp(); }
function camApply() {   // se llama al dibujar el campo
  if (!camLive()) { if (CAM.z !== 1) camReset(); return; }
  if (CAM.z !== 1) { ctx.translate(CAM.ox, CAM.oy); ctx.scale(CAM.z, CAM.z); }
}
function camBtn() {
  let b = document.getElementById('btn-cam');
  if (!b) {
    $('#ui').insertAdjacentHTML('beforeend', '<button class="cam-btn ol" id="btn-cam" hidden aria-label="Volver a la vista normal"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M13 13l4.5 4.5M6 8.5h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>VISTA NORMAL</button>');
    b = document.getElementById('btn-cam'); b.addEventListener('click', () => { camReset(); play('select'); });
  }
  b.hidden = !(CAM.z > 1 && camLive());
}
// ---- dedos
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  const p = camScreen(e); camTouch.set(e.pointerId, p);
  if (camTouch.size === 2) {
    const [a, b] = [...camTouch.values()];
    camPinch = { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, z: CAM.z, ox: CAM.ox, oy: CAM.oy };
    camPan = null; camTap = null; input.ghost = null;
    if (!SAVE.camHint) { SAVE.camHint = 1; saveGame(); }
  } else if (camTouch.size === 1) { camTap = { x: p.x, y: p.y, id: e.pointerId }; camPan = null; }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' || !camTouch.has(e.pointerId)) return;
  const p = camScreen(e); camTouch.set(e.pointerId, p);
  if (camPinch && camTouch.size >= 2) {
    const [a, b] = [...camTouch.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, P = camPinch;
    const z = clamp(P.z * d / P.d, 1, CAM.max), wx = (P.mx - P.ox) / P.z, wy = (P.my - P.oy) / P.z;
    CAM.z = z; CAM.ox = mx - wx * z; CAM.oy = my - wy * z; camClamp(); return;
  }
  if (camTap && camTap.id === e.pointerId && Math.hypot(p.x - camTap.x, p.y - camTap.y) > 12 && CAM.z > 1 && input.selected === null && camLive()) { camPan = { x: p.x, y: p.y }; camTap = null; }
  if (camPan) { CAM.ox += p.x - camPan.x; CAM.oy += p.y - camPan.y; camPan = { x: p.x, y: p.y }; camClamp(); }
});
function camTouchEnd(e, cancelled) {
  if (e.pointerType === 'mouse' || !camTouch.has(e.pointerId)) return;
  camTouch.delete(e.pointerId);
  if (camPinch) { if (camTouch.size < 2) { camPinch = null; camTap = null; } return; }
  if (camPan) { if (!camTouch.size) camPan = null; return; }
  const tap = camTap && camTap.id === e.pointerId; camTap = null;
  if (!tap || cancelled) return;
  const now = performance.now();
  if (input.selected === null && CAM.z > 1 && now - camLastTap < 320) { camReset(); camLastTap = 0; play('select'); return; }   // doble toque: vista normal
  camLastTap = now;
  fieldTap(e);
}
cv.addEventListener('pointerup', e => camTouchEnd(e, false));
cv.addEventListener('pointercancel', e => camTouchEnd(e, true));
// ---- rueda del ratón
cv.addEventListener('wheel', e => {
  if (G.state !== 'play' && G.state !== 'paused') return;
  e.preventDefault(); const p = camScreen(e); camZoomAt(p.x, p.y, CAM.z * Math.exp(-e.deltaY * 0.0016));
}, { passive: false });

/* ---------- v0.9.21: caja de avisos (abajo a la derecha) ----------
   Con Opciones → «Avisos de las unidades: EN LA CAJA», los textos que salían encima de las unidades
   («¡RABIA MÁXIMA!», «¡TROPIEZO!», «EQUIPADO»…) van aquí. Si se repite el mismo, sube un contador (x2, x3…). */
const FEED = { list: [], max: 5, life: 3.2 };
function feedAdd(txt, color, x, y) {
  let team = null, bd = 40;
  for (const u of units) { const d = Math.hypot(u.x - x, u.y - y); if (d < bd) { bd = d; team = u.team; } }
  if (!team) { for (const s of structs) { const d = Math.hypot(s.x - x, s.y - y); if (d < 70 && d < bd + 30) { bd = d; team = s.team; } } }
  const now = G.t, same = FEED.list.find(f => f.txt === txt && f.team === team && now - f.t < 4);
  if (same) { same.n++; same.t = now; } else { FEED.list.push({ txt, color, team, n: 1, t: now, id: Math.random() }); if (FEED.list.length > FEED.max) FEED.list.shift(); }
  feedDraw();
}
function feedDraw() {   // solo se vuelve a pintar si cambia algo (si no, la animación de entrada se repetiría sin parar)
  const el = document.getElementById('feed'); if (!el) return;
  const now = G.t; FEED.list = FEED.list.filter(f => now - f.t < FEED.life);
  const html = FEED.list.map(f => `<div class="fl" data-id="${f.id}"><i style="background:${f.team === 'e' ? '#3d9bff' : f.team === 'p' ? '#ff9a3c' : '#cdb9ea'}"></i><span style="color:${f.color || '#fff6ea'}">${f.txt}</span>${f.n > 1 ? `<b>x${f.n}</b>` : ''}</div>`).join('');
  if (el._h !== html) {
    const old = new Set([...el.children].map(c => c.dataset.id)); el.innerHTML = html; el._h = html;
    for (const c of el.children) if (old.has(c.dataset.id)) c.style.animation = 'none';   // las que ya estaban no vuelven a entrar
  }
  for (const c of el.children) { const f = FEED.list.find(x => String(x.id) === c.dataset.id); c.classList.toggle('out', !!f && now - f.t > FEED.life - 0.6); }
}
setInterval(() => { const el = document.getElementById('feed'); if (!el) return; const on = !!SAVE.feed && ['play', 'ending', 'paused'].includes(G.state); el.hidden = !on; if (!on) { FEED.list.length = 0; el.innerHTML = ''; el._h = ''; } else feedDraw(); }, 250);

;
// Fans of Rumble · Campos (1/2): los terrenos de los campos de jefe y su lógica
'use strict';
/* ---------- v0.9.18-0.9.19: campos de jefe ----------
   Cada jefe de mundo pelea en su propio campo, que sorprende al jugador y afecta a los DOS bandos:
   · un río distinto (lava, café, dulces, arcoíris, discos…), y a veces helado: se cruza por donde sea
   · 1, 2 o 3 puentes (de piedra, metal, galleta, oro…), un túnel donde no se ve la pelea o un peaje
   · zonas en el suelo, en sitios distintos cada partida: queman, pegan, resbalan, hacen tropezar, pinchan, aceleran o curan
   · cosas que caen del cielo con aviso: meteoritos, chicles gigantes, diapositivas del CEO…
   Los que vuelan no pisan las zonas del suelo, pero lo que cae del cielo les da igual.
   Para cambiar un campo: su entrada en TERRAINS. Para cambiar qué jefe lleva cuál: TERRAIN_OF (mundo empezando por 0). */

// ---- tipos de zona: qué hacen
//   burn: quema v (fracción de la vida) por segundo · spike: v de daño cada cuarto de segundo mientras anda
//   slow / fast: multiplica la velocidad por v · slide: más rápido y se va de lado · trip: al entrar, aturdido v segundos
//   heal: cura v (fracción de la vida) por segundo
const TERRAINS = {
  cafe: {
    ground: ['#c49a6a', 0.22],
    name: 'OFICINA INUNDADA', sub: 'Río de café, charcos que resbalan y cartas de despido que caen del techo.',
    tint: ['#e6c9a8', 0], river: { c: ['#3b2412', '#7a4a22', '#a8703f'], float: 'foam' }, bridges: [110, 430], bstyle: 'metal',
    zones: [{ kind: 'slide', art: 'coffee', n: 2, v: 1.45, rx: 34, ry: 18 }],
    fall: { art: 'paper', every: 9, warn: 1.4, r: 36, dmg: 0.03, stun: 1.1, say: '¡DESPEDIDO!' },
  },
  cripta: {
    ground: ['#14241a', 0.32],
    name: 'LA CRIPTA DEL TÚNEL', sub: 'Un túnel cruza por debajo del río: lo que pasa dentro, no se ve. Y las tumbas te agarran.',
    tint: ['#9fb4c8', 0.04], river: { c: ['#123b1f', '#2f9a4b', '#8ef07a'], float: 'slime' }, bridges: [110, 430], bstyle: 'stone',
    tunnel: 270,
    zones: [{ kind: 'slow', art: 'grave', n: 2, v: 0.45, rx: 30, ry: 17, say: '¡AGARRADO!' }],
  },
  plato: {
    ground: ['#2b1446', 0.22], weather: 'confetti',
    name: 'PLATÓ EN DIRECTO', sub: 'Río de chat, tres puentes, cables por el suelo y focos que se descuelgan.',
    tint: ['#e2c8ff', 0.04], river: { c: ['#2b1446', '#6d28c9', '#c084fc'], float: 'emoji' }, bridges: [110, 270, 430], bstyle: 'neon',
    zones: [{ kind: 'trip', art: 'cable', n: 3, v: 0.7, rx: 34, ry: 14, say: '¡TROPIEZO!' }],
    fall: { art: 'spot', every: 11, warn: 1.5, r: 38, dmg: 0.08, stun: 0.5 },
  },
  olimpo: {
    ground: ['#ffffff', 0.55], weather: 'snow',
    name: 'OLIMPO NEVADO', sub: '¡El río está helado! Se cruza por donde quieras, pero resbala. Y ojo con las bolas de nieve.',
    tint: ['#dfeeff', 0.08], river: { c: ['#8fc6e8', '#cfeaff', '#ffffff'], float: 'ice', frozen: true }, bridges: [110, 430], bstyle: 'stone',
    zones: [{ kind: 'slow', art: 'snow', n: 2, v: 0.55, rx: 36, ry: 19 }],
    fall: { art: 'snowball', every: 10, warn: 1.5, r: 34, dmg: 0.06, stun: 1 },
  },
  lava: {
    ground: ['#3a1206', 0.38],
    name: 'RÍO DE LAVA', sub: 'Grietas que queman a los dos bandos, en sitios distintos cada vez. ¡Y caen meteoritos!',
    tint: ['#d98a6a', 0.1], glow: true, river: { c: ['#b3200c', '#ff8a1c', '#ffd23f'], float: 'crust' }, bridges: [110, 430], bstyle: 'metal',
    zones: [{ kind: 'burn', art: 'lava', n: 2, v: 0.04, rx: 30, ry: 17 }],
    fall: { art: 'meteor', every: 8, warn: 1.6, r: 34, dmg: 0.1, leave: { kind: 'burn', art: 'lava', v: 0.06, rx: 26, ry: 15, life: 7 } },
  },
  dulces: {
    ground: ['#ffb6d9', 0.38], weather: 'sprinkles',
    name: 'FÁBRICA DE DULCES', sub: 'Río de chocolate, puentes de galleta y chicle por todas partes: ¡te quedas pegado!',
    tint: ['#ffd6ec', 0.05], river: { c: ['#3b1d0e', '#6b3a1f', '#9a5a32'], float: 'candy' }, bridges: [110, 270, 430], bstyle: 'cookie',
    zones: [{ kind: 'slow', art: 'gum', n: 3, v: 0.42, rx: 30, ry: 16, say: '¡PEGADO!' }],
    fall: { art: 'gumball', every: 9, warn: 1.4, r: 32, dmg: 0.05, leave: { kind: 'slow', art: 'gum', v: 0.4, rx: 26, ry: 14, life: 10 } },
  },
  juntas: {
    ground: ['#f3e3b5', 0.3], weather: 'paper',
    name: 'LA SALA DE JUNTAS', sub: 'Río de monedas, piezas de construcción en el suelo (1 de daño al pisarlas) y… ¡diapositivas del CEO!',
    tint: ['#fff2c8', 0.04], river: { c: ['#7a5310', '#d99a1f', '#ffe06a'], float: 'coin' }, bridges: [110, 430], bstyle: 'gold',
    zones: [{ kind: 'spike', art: 'bricks', n: 3, v: 1, rx: 30, ry: 15 }],
    fall: { art: 'slide', every: 8, warn: 1.5, r: 40, dmg: 0, stun: 1.5, say: () => `DIAPOSITIVA ${Math.floor(rand(12, 300))} DE 300` },
  },
  sotano: {
    ground: ['#141224', 0.4], weather: 'dust',
    name: 'EL SÓTANO', sub: 'Un solo puente en el centro, ratoneras escondidas y cajas que se caen de las estanterías.',
    tint: ['#9a9ab8', 0.12], river: { c: ['#1c2a3a', '#2e4a63', '#5d7f99'], float: 'cart' }, bridges: [270], bstyle: 'box',
    zones: [{ kind: 'trip', art: 'trap', n: 2, v: 1, rx: 24, ry: 14, say: '¡CLAC!' }],
    fall: { art: 'box', every: 10, warn: 1.5, r: 34, dmg: 0.08, stun: 0.4 },
  },
  discos: {
    ground: ['#c8d4ff', 0.25],
    name: 'LA TIENDA SIN DISCOS', sub: 'Un río de discos de verdad (formato físico), cristales rotos en el suelo y una lluvia de CDs.',
    tint: ['#d8e4ff', 0.04], river: { c: ['#1d2b5c', '#3b56a8', '#8fb4ff'], float: 'cd' }, bridges: [110, 430], bstyle: 'box',
    zones: [{ kind: 'spike', art: 'shards', n: 3, v: 1, rx: 30, ry: 15 }],
    fall: { art: 'disc', every: 6, warn: 1.2, r: 26, dmg: 0.05 },
  },
  lan: {
    ground: ['#06140b', 0.4], weather: 'pixels',
    name: 'LA LAN PARTY', sub: 'Río de bebida energética, tres puentes, alfombras RGB que te aceleran, cables… ¡y picos de lag!',
    tint: ['#cfffe0', 0.03], river: { c: ['#0b3b1c', '#1fbf5a', '#b6ff3a'], float: 'drink' }, bridges: [110, 270, 430], bstyle: 'neon',
    zones: [{ kind: 'fast', art: 'boost', n: 2, v: 1.5, rx: 30, ry: 15, say: '¡TURBO!' }, { kind: 'trip', art: 'cable', n: 1, v: 0.7, rx: 34, ry: 14, say: '¡TROPIEZO!' }],
    fall: { art: 'lag', every: 10, warn: 1.3, r: 44, dmg: 0, stun: 1.2, say: 'LAG 999 ms' },
  },
  arcoiris: {
    ground: ['#ffd6f0', 0.3], weather: 'confetti',
    name: 'EL PLATÓ ARCOÍRIS', sub: 'Río de arcoíris, pintura fresca que frena, maquillaje que cura… y focos que caen.',
    tint: ['#fff0fa', 0.03], river: { c: ['#ff5f6d', '#ffcb3d', '#4ade80'], float: 'rainbow', rainbow: true }, bridges: [110, 270, 430], bstyle: 'gold',
    zones: [{ kind: 'slow', art: 'paint', n: 2, v: 0.6, rx: 32, ry: 17 }, { kind: 'heal', art: 'makeup', n: 1, v: 0.025, rx: 28, ry: 15, say: '¡RETOQUE!' }],
    fall: { art: 'spot', every: 9, warn: 1.5, r: 38, dmg: 0.08, stun: 0.5 },
  },
  sede: {
    ground: ['#1c1640', 0.32],
    name: 'LA SEDE DE PAGO', sub: 'Los puentes tienen PEAJE: cada vez que una unidad cruza, su equipo paga 0,3 de CAOS. Suelo de mármol que resbala y facturas que vuelan.',
    tint: ['#e8e0ff', 0.05], river: { c: ['#0f1530', '#24306b', '#5a6ad8'], float: 'card' }, bridges: [110, 430], bstyle: 'gold', toll: 0.3,
    zones: [{ kind: 'slide', art: 'marble', n: 2, v: 1.4, rx: 34, ry: 18 }],
    fall: { art: 'bill', every: 9, warn: 1.4, r: 34, dmg: 0.04, stun: 0.8, say: 'FACTURA: 9,99 €' },
  },
};
// jefe de cada mundo → su campo
const TERRAIN_OF = { 0: 'cafe', 1: 'cripta', 2: 'plato', 3: 'olimpo', 4: 'lava', 5: 'dulces', 6: 'juntas', 7: 'sotano', 8: 'discos', 9: 'lan', 10: 'arcoiris', 11: 'sede' };
const BSTYLES = {
  stone: { deck: '#9a958c', plank: '#6f6a62', rail: '#7d7870', post: '#5d5850' },
  metal: { deck: '#8a98a8', plank: '#5d6b7a', rail: '#4d5866', post: '#3b4450', dots: '#c9d4df' },
  neon: { deck: '#2b1446', plank: '#d43cff', rail: '#3e2363', post: '#7df3ff' },
  cookie: { deck: '#d9a05b', plank: '#a8703f', rail: '#ff9ac8', post: '#ff6fb0', dots: '#7a4a22' },
  gold: { deck: '#e0a92a', plank: '#b07a10', rail: '#ffe06a', post: '#c48a12' },
  box: { deck: '#c99a62', plank: '#9a6f3e', rail: '#8a5f30', post: '#6b4520' },
};
const TR = { on: null, key: null, t: 0, zones: [], falls: [], fallT: 0, built: '' };
function terrainFor(mode, lvl) {
  if (mode === 'camp' && lvl && lvl.boss) return TERRAIN_OF[lvl.wi] || null;
  if (mode === 'boss') return TERRAIN_OF[G.bossWi] || null;
  if (mode === 'pvp') return pvpTerreno();
  return null;
}
// PvP: el campo sale al azar entre todos (el normal y los 12 de jefe), pero con la semilla de la partida: los dos jugadores tienen el mismo. PVP.terreno ('' = el normal, o una clave) lo fija.
function pvpTerreno() {
  if (PVP.terreno !== undefined && PVP.terreno !== null) return PVP.terreno || null;
  const todos = [null].concat(Object.keys(TERRAINS)), r = mulberry32(((G.seedNext == null ? 0 : G.seedNext) ^ 0x5bd1e995) >>> 0)();
  return todos[Math.floor(r * todos.length)];
}
// zonas repartidas al azar: las mismas en cada mitad (para que sea justo), pero en sitios distintos cada partida
function terrainPlace(defs) {
  const out = [];
  for (const d of defs) for (let i = 0; i < d.n; i++) for (let tries = 0; tries < 60; tries++) {   // v0.9.82: se reparten arriba y abajo es su reflejo (y' = 840 - y): exactamente lo mismo para los dos, en PvP y en PvE
    const x = srand(64, W - 64), y = srand(292, 380), y2 = 840 - y;
    if (out.some(z => hyp((z.x - x) / 1.4, z.y - y) < 46 || hyp((z.x - x) / 1.4, z.y - y2) < 46)) continue;
    if (structs.some(s => hyp(s.x - x, (s.y - y) * 1.3) < s.r + (d.rx || 30) + 6 || hyp(s.x - x, (s.y - y2) * 1.3) < s.r + (d.rx || 30) + 6)) continue;
    for (const yy of [y, y2]) out.push(Object.assign({}, d, { x, y: yy, rx: d.rx || 30, ry: d.ry || 16, id: out.length + 1, seed: Math.random() * 1000, life: Infinity }));
    break;
  }
  return out;
}
function terrainStart() {   // al empezar la partida (después de colocar las torres)
  const k = G.terrain || null, T = k ? TERRAINS[k] : null; TR.on = T; TR.key = k; TR.t = 0; TR.zones = []; TR.falls = [];
  const br = T ? (T.tunnel ? [...new Set(T.bridges.concat(T.tunnel))].sort((a, b) => a - b) : T.bridges) : BASE_BRIDGES;
  BRIDGES.length = 0; BRIDGES.push(...br); RIVER_OPEN = !!(T && T.river.frozen); BRIDGE_STYLE = T ? BSTYLES[T.bstyle] || null : null;
  const sig = BRIDGES.join(',') + '|' + (T ? T.bstyle : '');
  if (TR.built !== sig) { BRIDGE_LAYER = buildBridges(); TR.built = sig; }
  if (!T) return;
  TR.zones = terrainPlace(T.zones || []); TR.fallT = T.fall ? T.fall.every * 0.7 : 0;
  setTimeout(() => { if (TR.on === T && (G.state === 'play' || G.state === 'countdown')) banner('¡' + T.name + '!', T.sub, 'boss'); }, 700);
}
const inZone = (u, z, grow = 1) => { const dx = (u.x - z.x) / (z.rx * grow), dy = (u.y - z.y) / (z.ry * grow); return dx * dx + dy * dy < 1; };
const inTunnel = u => TR.on && TR.on.tunnel != null && Math.abs(u.x - TR.on.tunnel) < 40 && u.y > RIVER.top - 44 && u.y < RIVER.bottom + 44;
function tSay(u, txt, col) { if (!u.saidT || G.t - u.saidT > 2.2) { u.saidT = G.t; addNum(u.x, u.y, topOf(u) + 16, typeof txt === 'function' ? txt() : txt, col || '#ffe06a', 13); } }
function terrainUpdate(dt) {
  const T = TR.on; if (!T || G.state !== 'play') return;
  TR.t += dt;
  // cosas que caen del cielo: aviso (sombra que crece) y golpe
  if (T.fall) {
    const F = T.fall;
    if ((TR.fallT -= dt) <= 0) {
      TR.fallT = F.every * srand(0.8, 1.2);
      let x = srand(60, W - 60), y = srand(230, 610);   // simétrico respecto al río
      const crowd = units.filter(u => u.alive && u.deployT <= 0);   // a veces apunta donde hay jaleo
      if (crowd.length && srnd() < 0.55) { const u = spick(crowd); x = clamp(u.x + srand(-40, 40), 40, W - 40); y = clamp(u.y + srand(-30, 30), 200, 640); }
      TR.falls.push({ x, y, t: F.warn, max: F.warn, done: false }); play('deny');
    }
    for (const f of TR.falls) {
      f.t -= dt; if (f.done || f.t > 0) continue;
      f.done = true; f.boom = 0.5; G.shake = Math.max(G.shake, 4); play('boom');
      for (const u of units) {
        if (!u.alive || u.deployT > 0 || hyp(u.x - f.x, (u.y - f.y) * 1.25) > F.r + u.r * 0.5) continue;
        if (F.dmg) hurt(u, Math.max(1, Math.round(u.maxHp * F.dmg)), null, 'aoe');
        if (F.stun && u.alive && !u.immuneCC) { u.stunT = Math.max(u.stunT || 0, F.stun); u.stunKind = 'daze'; }
        if (F.say && u.alive) tSay(u, F.say, '#ffffff');
      }
      if (F.leave) TR.zones.push(Object.assign({}, F.leave, { x: f.x, y: f.y, id: 1000 + Math.floor(srnd() * 1e6), seed: Math.random() * 1000, life: F.leave.life, max: F.leave.life }));
    }
    TR.falls = TR.falls.filter(f => !f.done || (f.boom -= dt) > 0);
  }
  for (const z of TR.zones) if (z.life !== Infinity) z.life -= dt;
  TR.zones = TR.zones.filter(z => z.life > 0);
  // efectos del suelo
  for (const u of units) {
    u.tSpd = 1;
    if (!u.alive || u.deployT > 0 || u.jump) continue;
    const fly = TYPES[u.type] && TYPES[u.type].hover;
    if (T.toll) {   // peaje al cruzar el río
      const side = u.y < RIVER.y;
      if (u.tSide !== undefined && u.tSide !== side && S[u.team]) { S[u.team].chaos = Math.max(0, S[u.team].chaos - T.toll); addNum(u.x, u.y, topOf(u) + 16, `PEAJE -${fmtV(T.toll)} CAOS`, '#d8b4fe', 12); }
      u.tSide = side;
    }
    if (fly) continue;
    if (RIVER_OPEN && u.y > RIVER.top && u.y < RIVER.bottom) { u.tSpd = 1.35; u.x += dsin(TR.t * 2.4 + u.id) * 26 * dt; }   // hielo: resbala
    let trip = 0;
    for (const z of TR.zones) {
      if (!inZone(u, z)) continue;
      switch (z.kind) {
        case 'burn': u.tAcc = (u.tAcc || 0) + u.maxHp * z.v * dt; break;
        case 'spike': if (u.moving) { u.tSpk = (u.tSpk || 0) + dt; if (u.tSpk >= 0.25) { u.tSpk = 0; hurt(u, z.v, null, 'hit'); } } break;
        case 'slow': u.tSpd = Math.min(u.tSpd, z.v); if (z.say) tSay(u, z.say, '#ff9ef0'); break;
        case 'fast': u.tSpd = Math.max(u.tSpd, z.v); if (z.say) tSay(u, z.say, '#7df3ff'); break;
        case 'slide': u.tSpd = Math.max(u.tSpd, z.v); u.x += dsin(TR.t * 3 + u.id) * 30 * dt; break;
        case 'trip': trip = z.id; if (u.tTrip !== z.id && !u.immuneCC) { u.stunT = Math.max(u.stunT || 0, z.v); u.stunKind = 'daze'; if (z.say) tSay(u, z.say, '#ffe06a'); } break;
        case 'heal': if (u.hp < u.maxHp) { u.hp = Math.min(u.maxHp, u.hp + u.maxHp * z.v * dt); if (z.say) tSay(u, z.say, '#8cf05a'); } break;
      }
    }
    u.tTrip = trip;
    if (u.tAcc >= 1) { u.tT = (u.tT || 0) + dt; if (u.tT >= 0.5) { const n = Math.floor(u.tAcc); u.tAcc -= n; u.tT = 0; hurt(u, n, null, 'rage'); if (Math.random() < 0.15) tSay(u, '¡QUEMA!', '#ff8a3d'); } }
    u.x = clamp(u.x, BOUNDS.x0 + u.r * 0.5, BOUNDS.x1 - u.r * 0.5);
  }
}


;
// Fans of Rumble · Campos (2/2): el dibujo del río y de las zonas del suelo
'use strict';

/* ---------- dibujo ---------- */
// el río (sustituye al agua) y las zonas del suelo; va debajo de las unidades. Devuelve true si el campo es especial.
function terrainGround() {
  const T = TR.on && G.state !== 'title' ? TR.on : null; if (!T) return false;
  const c = ctx, t = G.t, top = RIVER.top, bot = RIVER.bottom;
  if (T.ground) { c.save(); c.globalAlpha = T.ground[1]; c.fillStyle = T.ground[0]; c.fillRect(0, 0, W, H); c.restore(); }   // el suelo cambia de color
  if (T.tint) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = T.tint[0]; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; if (T.tint[1]) { c.globalAlpha = T.tint[1]; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); } c.restore(); }
  c.save();
  if (T.river.rainbow) {   // río arcoíris
    const cols = ['#ff5f6d', '#ffb04f', '#ffe06a', '#7be04a', '#3fd0e8', '#8b5cf6'], hh = (bot - top) / cols.length;
    cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, top + i * hh, W, hh + 0.5); });
  } else {
    const [e, m, ctr] = T.river.c, g = c.createLinearGradient(0, top, 0, bot);
    g.addColorStop(0, e); g.addColorStop(0.3, m); g.addColorStop(0.5, ctr); g.addColorStop(0.7, m); g.addColorStop(1, e);
    c.fillStyle = g; c.fillRect(0, top, W, bot - top);
  }
  if (T.glow) for (const [y0, dir] of [[top - 16, 1], [bot, -1]]) { const gg = c.createLinearGradient(0, y0, 0, y0 + 16); gg.addColorStop(dir > 0 ? 0 : 1, 'rgba(255,110,20,0)'); gg.addColorStop(dir > 0 ? 1 : 0, 'rgba(255,110,20,.45)'); c.fillStyle = gg; c.fillRect(0, y0, W, 16); }
  c.beginPath(); c.rect(0, top, W, bot - top); c.clip();
  riverFloats(T.river.float, top, bot, t);
  c.restore();
  // túnel: la boca a cada lado del río (el techo se dibuja encima de las unidades)
  for (const z of TR.zones) drawZone(z, t);
  for (const f of TR.falls) if (!f.done) {   // sombra que avisa de lo que va a caer
    const k = 1 - f.t / f.max, F = T.fall, r = F.r * (0.4 + 0.6 * k);
    c.save(); c.globalAlpha = 0.25 + 0.35 * k; c.fillStyle = '#140a1e'; c.beginPath(); c.ellipse(f.x, f.y, r, r * 0.55, 0, 0, Math.PI * 2); c.fill();
    c.restore(); glowArea(c, f.x, f.y, F.r, '#ffe06a', 1.2 + 0.5 * Math.sin(t * 20), 0.55);   // v0.9.72: el aviso, en brillo amarillo
  }
  return true;
}
function riverFloats(kind, top, bot, t) {
  const c = ctx, mid = (top + bot) / 2;
  const lane = (i, sp) => ((i * 83 + t * sp) % (W + 120)) - 60;
  switch (kind) {
    case 'crust': c.fillStyle = 'rgba(70,14,4,.55)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(lane(i, 7 + (i % 3) * 3), top + 8 + (i % 3) * 11, 16 + (i % 4) * 6, 4 + (i % 2) * 2, 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#fff3b0'; for (let i = 0; i < 10; i++) { const k = (t * 0.7 + i * 0.37) % 1, x = (i * 61 + Math.floor(t * 0.7 + i * 0.37) * 97) % W; c.globalAlpha = Math.sin(k * Math.PI) * 0.9; c.beginPath(); c.arc(x, top + 7 + ((i * 13) % 24), 1.5 + k * 3.5, 0, Math.PI * 2); c.fill(); } break;
    case 'foam': c.fillStyle = 'rgba(255,240,215,.75)'; for (let i = 0; i < 12; i++) { const x = lane(i, 12 + (i % 3) * 4), y = top + 6 + (i % 4) * 8; c.beginPath(); c.ellipse(x, y, 10 + (i % 3) * 4, 3, 0, 0, Math.PI * 2); c.fill(); } break;
    case 'slime': for (let i = 0; i < 12; i++) { const k = (t * 0.5 + i * 0.29) % 1, x = (i * 71 + Math.floor(t * 0.5 + i * 0.29) * 113) % W; c.globalAlpha = Math.sin(k * Math.PI); c.fillStyle = '#c8ffb0'; c.beginPath(); c.arc(x, top + 6 + (i * 7) % 26, 2 + k * 4, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 0.5; c.fillStyle = '#e8fff0'; for (let i = 0; i < 6; i++) { const x = lane(i, 9); c.font = '13px sans-serif'; c.fillText('☠', x, mid + 5); } break;
    case 'emoji': c.font = '15px sans-serif'; c.textAlign = 'center'; for (let i = 0; i < 12; i++) { c.globalAlpha = 0.9; c.fillText(['❤', '😂', '🔥', 'GG', '👍', '💜'][i % 6], lane(i, 22 + (i % 3) * 6), top + 13 + (i % 3) * 10); } break;
    case 'ice': c.strokeStyle = 'rgba(120,170,210,.8)'; c.lineWidth = 1.4; for (let i = 0; i < 14; i++) { const x = (i * 41) % W; c.beginPath(); c.moveTo(x, top + 4); c.lineTo(x + 12, mid); c.lineTo(x + 3, bot - 4); c.moveTo(x + 12, mid); c.lineTo(x + 26, mid - 6); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 8; i++) { const k = (t * 0.4 + i * 0.3) % 1; c.globalAlpha = Math.sin(k * Math.PI); c.beginPath(); c.arc((i * 67 + 20) % W, top + 6 + (i * 11) % 26, 2, 0, Math.PI * 2); c.fill(); } break;
    case 'candy': for (let i = 0; i < 12; i++) { const x = lane(i, 10 + (i % 3) * 3), y = top + 8 + (i % 3) * 10; c.save(); c.translate(x, y); c.rotate(t * (i % 2 ? 1 : -1) + i);
      if (i % 3 === 0) { c.fillStyle = '#ff6fb0'; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 3, 0, Math.PI); c.stroke(); }
      else if (i % 3 === 1) { c.fillStyle = '#7df3ff'; c.fillRect(-6, -2.5, 12, 5); c.fillStyle = '#fff'; c.fillRect(-2, -2.5, 4, 5); }
      else { c.fillStyle = '#ffe06a'; c.beginPath(); c.moveTo(0, -5); c.lineTo(5, 4); c.lineTo(-5, 4); c.closePath(); c.fill(); }
      c.restore(); } break;
    case 'coin': for (let i = 0; i < 16; i++) { const x = lane(i, 14 + (i % 4) * 3), y = top + 6 + (i % 4) * 8, w = Math.abs(Math.cos(t * 3 + i)) * 5 + 1; c.fillStyle = '#ffe06a'; c.strokeStyle = '#7a5310'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, w, 5, 0, 0, Math.PI * 2); c.fill(); c.stroke(); } break;
    case 'cart': for (let i = 0; i < 9; i++) { const x = lane(i, 9 + (i % 3) * 3), y = top + 9 + (i % 3) * 10; c.save(); c.translate(x, y); c.rotate(Math.sin(t + i) * 0.3); c.fillStyle = ['#8a8f9a', '#5d6b7a', '#a8703f'][i % 3]; c.fillRect(-8, -5, 16, 10); c.fillStyle = '#ffe06a'; c.fillRect(-5, -3, 10, 4); c.strokeStyle = '#20102c'; c.lineWidth = 1; c.strokeRect(-8, -5, 16, 10); c.restore(); } break;
    case 'cd': for (let i = 0; i < 11; i++) { const x = lane(i, 11 + (i % 3) * 4), y = top + 9 + (i % 3) * 10, s = 0.6 + 0.4 * Math.abs(Math.sin(t * 1.5 + i));
      c.save(); c.translate(x, y); c.scale(1, s * 0.55); const cg = c.createLinearGradient(-8, -8, 8, 8); cg.addColorStop(0, '#e0e7ff'); cg.addColorStop(0.35, '#ff9ef0'); cg.addColorStop(0.6, '#7df3ff'); cg.addColorStop(1, '#ffe06a');
      c.fillStyle = cg; c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1d2b5c'; c.beginPath(); c.arc(0, 0, 2, 0, Math.PI * 2); c.fill(); c.restore(); } break;
    case 'drink': for (let i = 0; i < 14; i++) { const k = (t * 0.9 + i * 0.21) % 1, x = (i * 53 + Math.floor(t * 0.9 + i * 0.21) * 89) % W; c.globalAlpha = Math.sin(k * Math.PI); c.fillStyle = '#eaffb0'; c.beginPath(); c.arc(x, bot - 4 - k * (bot - top - 8), 1.6 + k * 1.5, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 0.9; for (let i = 0; i < 4; i++) { const x = lane(i * 2, 12); c.fillStyle = '#d43cff'; c.fillRect(x - 4, mid - 7, 8, 14); c.fillStyle = '#b6ff3a'; c.fillRect(x - 4, mid - 2, 8, 4); } break;
    case 'rainbow': c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 10; i++) { const k = (t * 0.6 + i * 0.31) % 1; c.globalAlpha = Math.sin(k * Math.PI); const x = (i * 59 + 13) % W, y = top + 5 + (i * 9) % 28; c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + 1.5, y - 1.5); c.lineTo(x + 4, y); c.lineTo(x + 1.5, y + 1.5); c.lineTo(x, y + 4); c.lineTo(x - 1.5, y + 1.5); c.lineTo(x - 4, y); c.lineTo(x - 1.5, y - 1.5); c.fill(); } break;
    case 'binary': c.font = '11px monospace'; c.textAlign = 'center'; for (let i = 0; i < 26; i++) { const x = lane(i, 16 + (i % 4) * 5), y = top + 9 + (i % 4) * 8; c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 3 + i); c.fillStyle = i % 5 ? '#7df3ff' : '#ffffff'; c.fillText((i * 7 + Math.floor(t * 2)) % 3 ? '1' : '0', x, y); } break;   // v0.9.23: río de datos
    case 'card': for (let i = 0; i < 10; i++) { const x = lane(i, 10 + (i % 3) * 4), y = top + 9 + (i % 3) * 10; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.8 + i) * 0.25); c.fillStyle = i % 2 ? '#ffe06a' : '#c0c8ff'; c.fillRect(-9, -5.5, 18, 11); c.fillStyle = '#20102c'; c.fillRect(-9, -3, 18, 2.5); c.fillStyle = '#d4a017'; c.fillRect(-6, 1, 4, 3); c.restore(); } break;
  }
  c.globalAlpha = 1; c.textAlign = 'left';
}
function drawZone(z, t) {
  const c = ctx, fade = z.life === Infinity ? 1 : Math.min(1, z.life / 1.2, (z.max - z.life) / 0.3 + 0.2), R = mulberry32(Math.floor(z.seed));
  c.save(); c.translate(z.x, z.y); c.globalAlpha = fade;
  const blob = (sx, sy, fill) => { c.fillStyle = fill; c.beginPath(); for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI * 2, rr = 0.82 + R() * 0.3; i ? c.lineTo(Math.cos(a) * sx * rr, Math.sin(a) * sy * rr) : c.moveTo(Math.cos(a) * sx * rr, Math.sin(a) * sy * rr); } c.closePath(); c.fill(); };
  const rx = z.rx, ry = z.ry;
  switch (z.art) {
    case 'lava': { c.fillStyle = 'rgba(40,10,4,.85)'; c.beginPath(); c.ellipse(0, 2, rx * 1.18, ry * 1.25, 0, 0, Math.PI * 2); c.fill();
      const p = 1 + Math.sin(t * 3 + z.seed) * 0.05, rg = c.createRadialGradient(0, 0, 2, 0, 0, rx); rg.addColorStop(0, '#fff3b0'); rg.addColorStop(0.35, '#ffb02e'); rg.addColorStop(0.8, '#e2420f'); rg.addColorStop(1, '#8c1a08');
      c.fillStyle = rg; c.beginPath(); c.ellipse(0, 0, rx * p, ry * p, 0, 0, Math.PI * 2); c.fill(); break; }
    case 'coffee': blob(rx, ry, 'rgba(92,52,22,.85)'); c.fillStyle = 'rgba(255,240,215,.5)'; c.beginPath(); c.ellipse(-rx * 0.3, -ry * 0.25, rx * 0.3, ry * 0.2, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.globalAlpha = fade * (0.5 + 0.5 * Math.sin(t * 4 + z.seed)); c.fillRect(rx * 0.2, -ry * 0.4, 3, 3); break;
    case 'grave': c.fillStyle = 'rgba(40,30,30,.7)'; c.beginPath(); c.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#7be04a'; c.lineWidth = 2.4; c.lineCap = 'round'; for (let i = -1; i <= 1; i++) { const x = i * rx * 0.5, s = Math.sin(t * 3 + i * 2 + z.seed) * 3; c.beginPath(); c.moveTo(x, 4); c.lineTo(x + s, -7); c.moveTo(x + s, -7); c.lineTo(x + s - 3, -11); c.moveTo(x + s, -7); c.lineTo(x + s + 3, -11); c.stroke(); } break;
    case 'cable': c.lineWidth = 3; c.lineCap = 'round'; ['#20102c', '#ff4b5c', '#3fd0e8'].forEach((col, j) => { c.strokeStyle = col; c.beginPath(); for (let i = 0; i <= 10; i++) { const x = -rx + (2 * rx * i) / 10, y = Math.sin(i * 1.3 + j * 2 + z.seed) * ry * 0.6 + (j - 1) * 4; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }); break;
    case 'snow': blob(rx, ry, 'rgba(255,255,255,.95)'); c.fillStyle = 'rgba(180,210,235,.7)'; c.beginPath(); c.ellipse(rx * 0.2, ry * 0.3, rx * 0.5, ry * 0.3, 0, 0, Math.PI * 2); c.fill(); break;
    case 'gum': blob(rx, ry, 'rgba(255,111,176,.88)'); c.strokeStyle = 'rgba(255,200,230,.9)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const b = 3 + ((t * 0.8 + i * 0.33 + z.seed) % 1) * 7; c.beginPath(); c.arc((i - 1) * rx * 0.45, -2, b, 0, Math.PI * 2); c.stroke(); } break;
    case 'bricks': { const cols = ['#ff4b5c', '#3fd0e8', '#ffcb3d', '#7be04a', '#d43cff']; for (let i = 0; i < 9; i++) { const x = (R() * 2 - 1) * rx * 0.85, y = (R() * 2 - 1) * ry * 0.75; c.save(); c.translate(x, y); c.rotate(R() * 3); c.fillStyle = cols[i % 5]; c.fillRect(-5, -3, 10, 6); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-3, -2, 2, 2); c.fillRect(1, -2, 2, 2); c.strokeStyle = '#20102c'; c.lineWidth = 1; c.strokeRect(-5, -3, 10, 6); c.restore(); } break; }
    case 'trap': c.fillStyle = '#c99a62'; c.strokeStyle = '#20102c'; c.lineWidth = 1.6; c.fillRect(-rx * 0.6, -ry * 0.5, rx * 1.2, ry); c.strokeRect(-rx * 0.6, -ry * 0.5, rx * 1.2, ry); c.strokeStyle = '#b4bccb'; c.lineWidth = 2; c.beginPath(); c.rect(-rx * 0.45, -ry * 0.35, rx * 0.9, ry * 0.7); c.stroke(); c.fillStyle = '#ffe06a'; c.beginPath(); c.moveTo(0, -3); c.lineTo(6, 3); c.lineTo(-6, 3); c.closePath(); c.fill(); break;
    case 'shards': for (let i = 0; i < 8; i++) { const x = (R() * 2 - 1) * rx * 0.85, y = (R() * 2 - 1) * ry * 0.7; c.save(); c.translate(x, y); c.rotate(R() * 6); const cg = c.createLinearGradient(-5, 0, 5, 0); cg.addColorStop(0, '#e0e7ff'); cg.addColorStop(0.5, '#ff9ef0'); cg.addColorStop(1, '#7df3ff'); c.fillStyle = cg; c.beginPath(); c.moveTo(0, -6); c.lineTo(5, 4); c.lineTo(-4, 3); c.closePath(); c.fill(); c.restore(); } break;
    case 'boost': c.fillStyle = 'rgba(20,10,34,.8)'; c.fillRect(-rx, -ry * 0.8, rx * 2, ry * 1.6); for (let i = 0; i < 3; i++) { const h = (t * 120 + i * 120) % 360; c.strokeStyle = `hsl(${h},100%,60%)`; c.lineWidth = 3; const x = -rx * 0.5 + i * rx * 0.5; c.beginPath(); c.moveTo(x - 6, -ry * 0.5); c.lineTo(x, 0); c.lineTo(x - 6, ry * 0.5); c.stroke(); } c.strokeStyle = `hsl(${(t * 90) % 360},100%,65%)`; c.lineWidth = 2; c.strokeRect(-rx, -ry * 0.8, rx * 2, ry * 1.6); break;
    case 'paint': blob(rx, ry, ['#ff5f6d', '#3fd0e8', '#ffcb3d'][Math.floor(z.seed) % 3]); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-rx * 0.3, -ry * 0.3, rx * 0.25, ry * 0.2, 0, 0, Math.PI * 2); c.fill(); break;
    case 'makeup': blob(rx, ry, 'rgba(255,190,220,.75)'); c.font = '15px sans-serif'; c.textAlign = 'center'; c.globalAlpha = fade * (0.7 + 0.3 * Math.sin(t * 3)); c.fillText('✨', 0, 5); break;
    case 'marble': { const mg = c.createLinearGradient(-rx, -ry, rx, ry); mg.addColorStop(0, 'rgba(255,255,255,.9)'); mg.addColorStop(0.5, 'rgba(210,215,240,.9)'); mg.addColorStop(1, 'rgba(255,255,255,.9)'); c.fillStyle = mg; c.fillRect(-rx, -ry * 0.75, rx * 2, ry * 1.5); c.strokeStyle = 'rgba(160,160,200,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-rx * 0.8, -ry * 0.3); c.quadraticCurveTo(0, ry * 0.4, rx * 0.8, -ry * 0.1); c.stroke(); const s = (t * 0.7 + z.seed) % 1; c.globalAlpha = fade * Math.sin(s * Math.PI) * 0.9; c.fillStyle = '#fff'; c.fillRect(-rx + s * rx * 2, -ry * 0.75, 4, ry * 1.5); break; }
  }
  c.restore();
}
// encima de las unidades: el techo del túnel, lo que cae y chispas
function terrainAir() {
  const T = TR.on && G.state !== 'title' ? TR.on : null; if (!T) return;
  const c = ctx, t = G.t;
  c.save();
  if (T.glow) for (let i = 0; i < 14; i++) { const k = (t * 0.45 + i * 0.173) % 1, x = (i * 41 + Math.floor(t * 0.45 + i * 0.173) * 131) % W, y = RIVER.y + 10 - k * 70; c.globalAlpha = (1 - k) * 0.8; c.fillStyle = i % 2 ? '#ffd23f' : '#ff6a1a'; c.beginPath(); c.arc(x + Math.sin(t * 3 + i) * 4, y, 1.6, 0, Math.PI * 2); c.fill(); }
  c.globalAlpha = 1;
  if (T.weather) for (let i = 0; i < 40; i++) {   // nieve, confeti, virutas…
    const sp = 18 + (i % 5) * 7, y = ((i * 97 + t * sp) % (H - 60)) + 30, x = ((i * 53 + Math.sin(t * 0.8 + i) * 14) % W + W) % W, w = T.weather;
    if (w === 'snow') { c.globalAlpha = 0.85; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 1.6 + (i % 3) * 0.8, 0, Math.PI * 2); c.fill(); }
    else if (w === 'confetti' || w === 'sprinkles') { c.globalAlpha = 0.8; c.fillStyle = ['#ff5f6d', '#ffcb3d', '#7be04a', '#3fd0e8', '#d43cff', '#ff9ef0'][i % 6]; c.save(); c.translate(x, y); c.rotate(t * 3 + i); w === 'sprinkles' ? c.fillRect(-3, -1, 6, 2) : c.fillRect(-2.5, -1.5, 5, 3); c.restore(); }
    else if (w === 'dust' && i % 2) { c.globalAlpha = 0.35; c.fillStyle = '#d8d0c0'; c.beginPath(); c.arc(x, y, 1.4, 0, Math.PI * 2); c.fill(); }
    else if (w === 'paper' && i % 4 === 0) { c.globalAlpha = 0.7; c.fillStyle = '#fff6ea'; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + i)); c.fillRect(-4, -3, 8, 6); c.restore(); }
    else if (w === 'pixels' && i % 2) { c.globalAlpha = 0.6; c.fillStyle = `hsl(${(i * 40 + t * 60) % 360},100%,60%)`; c.fillRect(Math.round(x), Math.round(y), 3, 3); }
  }
  c.globalAlpha = 1;
  if (T.tunnel != null) {   // techo del túnel: tapa a las unidades que van por dentro
    const x = T.tunnel, y0 = RIVER.top - 46, y1 = RIVER.bottom + 46, w = 46, busy = units.filter(u => u.alive && inTunnel(u));
    c.fillStyle = 'rgba(20,10,30,.35)'; c.beginPath(); c.ellipse(x + 4, y1 - 2, w + 6, 10, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#5d5850'; c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - w, y1); c.lineTo(x - w, y0 + 14); c.quadraticCurveTo(x - w, y0, x - w + 14, y0); c.lineTo(x + w - 14, y0); c.quadraticCurveTo(x + w, y0, x + w, y0 + 14); c.lineTo(x + w, y1); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7d7870'; for (let r2 = 0; r2 < 6; r2++) for (let k = 0; k < 4; k++) { const bx = x - w + 6 + k * 22 + (r2 % 2) * 10, by = y0 + 6 + r2 * 19; if (bx + 18 > x + w) continue; c.fillRect(bx, by, 18, 14); }
    for (const [yy, up] of [[y0 + 12, true], [y1 - 4, false]]) { c.fillStyle = '#140a1e'; c.beginPath(); c.ellipse(x, yy, 22, 12, 0, up ? Math.PI : 0, up ? Math.PI * 2 : Math.PI); c.fill(); }
    c.font = '16px "Luckiest Guy", Impact, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = OL; c.strokeText(tr('TÚNEL'), x, RIVER.y + 6); c.fillStyle = '#ffe06a'; c.fillText(tr('TÚNEL'), x, RIVER.y + 6);
    if (busy.length) {   // pelea dentro: polvo y «?» que se escapan
      for (let i = 0; i < 3; i++) { const k = (t * 1.3 + i * 0.33) % 1; c.globalAlpha = 1 - k; c.fillStyle = '#e8dcc8'; c.beginPath(); c.arc(x + (i - 1) * 18, y0 - k * 18, 4 + k * 6, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 6); c.strokeText(tr(busy.length + ' DENTRO'), x, y0 - 6); c.fillStyle = '#fff'; c.fillText(tr(busy.length + ' DENTRO'), x, y0 - 6);
    }
    c.globalAlpha = 1;
  }
  const F = T.fall;
  if (F) for (const f of TR.falls) {
    if (!f.done) { const k = 1 - f.t / f.max; if (k > 0.45) { const z = (1 - (k - 0.45) / 0.55) * 260; drawFaller(F.art, f.x, f.y - z, t, 1); } }
    else if (f.boom > 0) { c.globalAlpha = f.boom * 2; c.strokeStyle = '#fff6ea'; c.lineWidth = 3; c.beginPath(); c.ellipse(f.x, f.y, F.r * (1.4 - f.boom), F.r * 0.55 * (1.4 - f.boom), 0, 0, Math.PI * 2); c.stroke(); drawFaller(F.art, f.x, f.y, t, f.boom * 2); c.globalAlpha = 1; }
  }
  c.restore(); c.textAlign = 'left';
}
function drawFaller(art, x, y, t, a) {
  const c = ctx; c.save(); c.translate(x, y); c.globalAlpha = Math.min(1, a); c.strokeStyle = OL; c.lineWidth = 2;
  switch (art) {
    case 'meteor': { const g = c.createLinearGradient(0, -40, 0, 0); g.addColorStop(0, 'rgba(255,120,20,0)'); g.addColorStop(1, 'rgba(255,170,40,.9)'); c.fillStyle = g; c.beginPath(); c.moveTo(-8, -6); c.lineTo(0, -46); c.lineTo(8, -6); c.fill(); c.fillStyle = '#5a2010'; c.beginPath(); c.arc(0, -4, 10, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = '#ffb02e'; c.beginPath(); c.arc(-3, -6, 4, 0, Math.PI * 2); c.fill(); break; }
    case 'paper': c.rotate(Math.sin(t * 6) * 0.4); c.fillStyle = '#fff6ea'; c.fillRect(-12, -16, 24, 16); c.strokeRect(-12, -16, 24, 16); c.fillStyle = '#ff4b5c'; c.font = '7px "Luckiest Guy", Impact, sans-serif'; c.textAlign = 'center'; c.fillText('DESPIDO', 0, -6); break;
    case 'spot': c.fillStyle = '#3b4450'; c.beginPath(); c.moveTo(-9, -18); c.lineTo(9, -18); c.lineTo(13, -2); c.lineTo(-13, -2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff3b0'; c.beginPath(); c.ellipse(0, -2, 12, 4, 0, 0, Math.PI * 2); c.fill(); break;
    case 'snowball': c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, -10, 12, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = '#cfe4f5'; c.beginPath(); c.arc(4, -6, 5, 0, Math.PI * 2); c.fill(); break;
    case 'gumball': { c.fillStyle = ['#ff6fb0', '#7df3ff', '#ffe06a'][Math.floor(x) % 3]; c.beginPath(); c.arc(0, -11, 12, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-4, -15, 3.5, 0, Math.PI * 2); c.fill(); break; }
    case 'slide': c.rotate(Math.sin(t * 5) * 0.3); c.fillStyle = '#ffffff'; c.fillRect(-16, -22, 32, 22); c.strokeRect(-16, -22, 32, 22); c.fillStyle = '#3fd0e8'; c.fillRect(-11, -8, 5, 6); c.fillStyle = '#ffcb3d'; c.fillRect(-4, -12, 5, 10); c.fillStyle = '#ff4b5c'; c.fillRect(3, -16, 5, 14); c.fillStyle = '#20102c'; c.fillRect(-12, -19, 18, 2); break;
    case 'box': c.fillStyle = '#c99a62'; c.fillRect(-12, -22, 24, 20); c.strokeRect(-12, -22, 24, 20); c.strokeStyle = '#8a5f30'; c.beginPath(); c.moveTo(-12, -14); c.lineTo(12, -14); c.stroke(); break;
    case 'disc': { c.rotate(t * 8); const g = c.createLinearGradient(-9, -9, 9, 9); g.addColorStop(0, '#e0e7ff'); g.addColorStop(0.4, '#ff9ef0'); g.addColorStop(0.7, '#7df3ff'); g.addColorStop(1, '#ffe06a'); c.fillStyle = g; c.beginPath(); c.arc(0, -8, 10, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = '#20102c'; c.beginPath(); c.arc(0, -8, 2.5, 0, Math.PI * 2); c.fill(); break; }
    case 'lag': c.font = '18px "Luckiest Guy", Impact, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeText('LAG', 0, -6); c.fillStyle = '#ff4b5c'; c.fillText('LAG', 0, -6); c.fillStyle = 'rgba(255,75,92,.5)'; for (let i = 0; i < 4; i++) c.fillRect(-20 + i * 11, -26 + (i % 2) * 4, 8, 3); break;
    case 'bill': c.rotate(Math.sin(t * 7) * 0.35); c.fillStyle = '#fff6ea'; c.fillRect(-10, -24, 20, 24); c.strokeRect(-10, -24, 20, 24); c.fillStyle = '#20102c'; for (let i = 0; i < 4; i++) c.fillRect(-6, -19 + i * 4, 12 - (i % 2) * 4, 1.6); c.fillStyle = '#ff4b5c'; c.fillRect(-6, -5, 12, 3); break;
  }
  c.restore();
}

;
// Fans of Rumble · Sala de pruebas: sin premios, CAOS infinito y tú decides qué enemigos salen
'use strict';
/* ---------- v0.9.20: sala de pruebas ----------
   Para probar mazos, hechizos, habilidades y equipo sin consecuencias.
   · CAOS infinito y el tiempo no corre. Las torres y las sedes no se caen.
   · Panel arriba a la izquierda: rival (facción), sacar enemigos (grupo, tanque, sanador, tiradores, líder),
     IA del rival sí/no, limpiar el campo, cambiar de campo (el normal o el de cualquier jefe) y contador de daño.
   · No da oro, ni experiencia, ni cuenta para misiones o logros. */
const SB = { fac: 'microblizz', ai: false, terrain: null, dmg: 0, win: [], t0: 0 };
const SB_FACS = () => ['microblizz', 'phony'].concat(FACTION_ORDER.filter(f => FACTIONS[f].leader));
const SB_FIELDS = [null].concat(Object.keys(TERRAINS));
function sbPool(f) { const F = FACTIONS[f]; return F.units.slice(); }
function sbPick(kind) {
  const f = SB.fac, F = FACTIONS[f], pool = sbPool(f), U = k => CFG.units[k] || {};
  if (kind === 'leader') return F.leader || pick(pool);
  if (kind === 'tank') return pool.slice().sort((a, b) => U(b).hp * ((cardDef(b) || {}).count || 1) - U(a).hp * ((cardDef(a) || {}).count || 1))[0];
  if (kind === 'healer') return pool.find(k => U(k).healer) || null;
  if (kind === 'ranged') return pool.filter(k => U(k).range >= 60).sort(() => Math.random() - 0.5)[0] || null;
  return pick(pool);
}
function sbSpawn(kind) {
  if (G.state !== 'play') return;
  const list = kind === 'group' ? [sbPick('tank'), sbPick('ranged'), sbPick('any')].filter(Boolean) : [sbPick(kind)];
  if (!list[0]) { toast(kind === 'healer' ? 'Este rival no tiene sanadores' : 'Este rival no tiene de esos'); play('deny'); return; }
  list.forEach((k, i) => { S.e.chaos = 99; doDeploy('e', k, clamp(270 + (i - (list.length - 1) / 2) * 90 + rand(-30, 30), 40, W - 40), rand(300, 360)); });
  play('deploy');
}
function sbDamage(n) { SB.dmg += n; SB.win.push([G.t, n]); }
function sbTick() {
  const p = $('#sb-panel'); if (!p) return;
  const now = G.t; SB.win = SB.win.filter(w => now - w[0] <= 5);
  const dps = SB.win.reduce((a, w) => a + w[1], 0) / 5;
  const el = $('#sb-dmg'); if (el) el.innerHTML = `Daño al rival: <b>${fmt(SB.dmg)}</b> · <b>${fmt(dps)}</b>/s`;
}
function sbPanel() {
  let p = $('#sb-panel');
  if (!p) {
    $('#ui').insertAdjacentHTML('beforeend', `<div class="sb-panel" id="sb-panel" hidden>
      <div class="sb-row"><button class="sb-b ol" id="sb-fac"></button><button class="sb-b ol" id="sb-field"></button></div>
      <div class="sb-row"><button class="sb-b add ol" data-sb="group">+ GRUPO</button><button class="sb-b add ol" data-sb="tank">+ TANQUE</button><button class="sb-b add ol" data-sb="healer">+ SANADOR</button><button class="sb-b add ol" data-sb="ranged">+ TIRADOR</button><button class="sb-b add ol" data-sb="leader">+ LÍDER</button></div>
      <div class="sb-row"><button class="sb-b ol" id="sb-ai"></button><button class="sb-b ol" id="sb-clear">LIMPIAR</button><button class="sb-b ol" id="sb-zero">CONTADOR A 0</button></div>
      <div class="sb-dmg" id="sb-dmg"></div></div>`);
    p = $('#sb-panel');
    for (const b of p.querySelectorAll('[data-sb]')) b.addEventListener('click', () => sbSpawn(b.dataset.sb));
    $('#sb-fac').addEventListener('click', () => { const L = SB_FACS(); SB.fac = L[(L.indexOf(SB.fac) + 1) % L.length]; G.efac = SB.fac; play('select'); sbLabels(); });
    $('#sb-field').addEventListener('click', () => { SB.terrain = SB_FIELDS[(SB_FIELDS.indexOf(SB.terrain) + 1) % SB_FIELDS.length]; G.terrain = SB.terrain; terrainStart(); play('select'); sbLabels(); });
    $('#sb-ai').addEventListener('click', () => { SB.ai = !SB.ai; play('select'); sbLabels(); });
    $('#sb-clear').addEventListener('click', () => { for (const u of units) if (u.team === 'e') u.alive = false; units = units.filter(u => u.alive); spells.length = 0; play('select'); });
    $('#sb-zero').addEventListener('click', () => { SB.dmg = 0; SB.win = []; sbTick(); play('select'); });
  }
  sbLabels(); return p;
}
function sbLabels() {
  const F = FACTIONS[SB.fac];
  $('#sb-fac').textContent = 'RIVAL: ' + (SB.fac === 'microblizz' ? 'MICROBLIZZ' : SB.fac === 'phony' ? 'PHONY' : F.name.toUpperCase()) + ' ▸';
  $('#sb-field').textContent = 'CAMPO: ' + (SB.terrain ? TERRAINS[SB.terrain].name : 'NORMAL') + ' ▸';
  $('#sb-ai').textContent = SB.ai ? 'IA RIVAL: SÍ' : 'IA RIVAL: NO';
}
// enseñar u ocultar el panel según el modo
setInterval(() => { const on = G.mode === 'sandbox' && (G.state === 'play' || G.state === 'paused' || G.state === 'countdown'); const p = on ? sbPanel() : $('#sb-panel'); if (p) p.hidden = !on; }, 300);
$('#btn-sandbox').addEventListener('click', () => { play('select'); SB.dmg = 0; SB.win = []; openPrep('sandbox'); });

;
// Fans of Rumble · Arena: las ligas (copas del PvP) y la pestaña ENTRENAMIENTO (rivales de la CPU, sin copas)
'use strict';
/* ---------- v0.9.20: arena ----------
   v0.9.109: la ARENA tiene una sola puerta y dos pestañas (boceto A, elegido por Daniel el 9-10-2026):
   · CONTRA JUGADORES: el PvP de verdad (19e-pvp-pantallas.js). Las copas son los puntos del PvP que guarda el servidor (empiezan en 1000)
     y de ellas sale la liga: Becario, Junior, Senior, Director y CEO.
   · ENTRENAMIENTO (este archivo): tu mazo contra 3 «jugadores» inventados que maneja la CPU. No mueve copas: da oro y cuenta para las misiones.
   Los rivales salen con el nivel medio de tu facción: un nivel menos, el tuyo y uno más.
   Facción y mazo van en una fila pequeña: FACCIÓN abre la lista compacta y MAZO el editor de la Colección (openDeck con vuelta a esta pantalla). */
const ARENA = {
  leagues: [['Becario', 0], ['Junior', 1050], ['Senior', 1150], ['Director', 1300], ['CEO', 1500]],   // copas del PvP (el servidor empieza en 1000)
  colors: ['#c08a5a', '#cdd3e0', '#ffcb3d', '#b98aff', '#ff7e8a'],   // el escudo de cada liga: bronce, plata, oro, violeta y coral
  oro: 60, oroPerder: 10,   // lo que da el entrenamiento
  names: ['xX_Noob_Xx', 'ElQuePagaTodo', 'BallenaDorada', 'SinSueño_Dev', 'MamáDelStreamer', 'PatataLag', 'ProDeLaTarde', 'CEO_Secreto', 'BecarioFurioso', 'RageQuitter',
    'ElDelParche', 'DiscoFísicoYa', 'TiradaX50', 'NerfConejo', 'ModoBallena', 'JugadorDeLunes', 'LagEnMiCasa', 'MeLoHeComprado', 'SoloÉpicas', 'GatoTeclista',
    'SuscriptorPlus', 'ElDeLasLoot', 'NoTengoPase', 'CrunchMaster', 'AbuelaGamer', 'TryHard3000', 'ElDeMicroblizz', 'PayStationFan', 'ReviewBomber', 'SinDiscos'],
};
const ARENA_TAG = [['FÁCIL', 'fa'], ['IGUALADO', 'ig'], ['DIFÍCIL', 'di']];   // los rivales salen ordenados: un nivel menos, el tuyo y uno más
const ARENA_ROBOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="13" rx="3" fill="#5fd0c5" stroke="#20102c" stroke-width="2"/><circle cx="9.5" cy="12.5" r="1.8" fill="#20102c"/><circle cx="14.5" cy="12.5" r="1.8" fill="#20102c"/><path d="M12 6V3" stroke="#20102c" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="2.5" r="1.5" fill="#ffcb3d" stroke="#20102c" stroke-width="1.5"/></svg>';
const arenaFacs = () => FACTION_ORDER.filter(f => FACTIONS[f].leader);
function arenaState() {
  const A = SAVE.arena || (SAVE.arena = { cups: 0, best: 0, w: 0, l: 0, rivals: null, sel: 0 });   // cups y best: lo que quedó de la arena antigua (ya no cambian)
  if (!A.rivals || A.rivals.length !== 3) { A.rivals = arenaRoll(); A.sel = 0; }
  if (A.streak == null) A.streak = 0;
  return A;
}
function arenaLeague(c) { let L = ARENA.leagues[0]; for (const l of ARENA.leagues) if (c >= l[1]) L = l; return L[0]; }
const arenaLeagueIdx = c => ARENA.leagues.findIndex(l => l[0] === arenaLeague(c));
function arenaRoll() {
  const base = clamp(avgLevel(G.faction), 1, 12), used = new Set();
  return [-1, 0, 1].map(d => {
    let n; do n = pick(ARENA.names); while (used.has(n)); used.add(n);
    const f = pick(arenaFacs()), F = FACTIONS[f], pool = F.units.concat(F.gacha || []);
    let sp = 0; const deck = pool.slice().sort(() => Math.random() - 0.5).filter(k => !isSpell(k) || ++sp <= DECK_SPELLS).slice(0, 6);
    return { name: n + (Math.random() < 0.5 ? Math.floor(rand(1, 99)) : ''), fac: f, lvl: clamp(base + d, 1, 12), deck };
  });
}
// el escudo de la liga: su color y su número (I a V)
function arenaShield(i) {
  const c = ARENA.colors[i] || ARENA.colors[0];
  return `<span class="ar-shield"><svg viewBox="0 0 100 116" aria-hidden="true"><path d="M50 4 L92 18 V58 C92 86 72 104 50 112 C28 104 8 86 8 58 V18 Z" fill="${c}" stroke="#20102c" stroke-width="6"/><path d="M50 14 L82 25 V58 C82 80 67 95 50 101 C33 95 18 80 18 58 V25 Z" fill="rgba(20,8,34,.35)"/><path d="M30 30 L38 22 L50 32 L62 22 L70 30 L66 42 H34 Z" fill="#ffcb3d" stroke="#20102c" stroke-width="3"/></svg><b class="ol">${['I', 'II', 'III', 'IV', 'V'][i] || ''}</b></span>`;
}
// la barra hasta la siguiente liga
function arenaBar(copas, li) {
  const L = ARENA.leagues[li], N = ARENA.leagues[li + 1];
  if (!N) return `<div class="ar-bar"><i style="width:100%"></i><span class="ol">LIGA MÁXIMA</span></div>`;
  const lo = li ? L[1] : Math.min(copas, 1000), hi = N[1], pct = clamp((copas - lo) / Math.max(1, hi - lo), 0, 1) * 100;   // en Becario la barra cuenta desde las 1000 con las que empiezas
  return `<div class="ar-bar"><i style="width:${pct}%"></i><span class="ol">${fmt(copas)} / ${fmt(hi)} → ${N[0].toUpperCase()}</span></div>`;
}
// la fila pequeña de tu facción y tu mazo (la usan las dos pestañas)
function arenaFacFila(f, deck, abierta, pre) {
  const F = FACTIONS[f];
  return `<div class="ar-fac"><canvas data-${pre}l="${F.leader}" data-mini="1"></canvas><span class="ar-fn"><b class="ol">${F.name}</b><small>${F.passive}</small></span>`
    + `<span class="ar-deck">${deck.map(k => `<i class="${isSpell(k) ? 'sp' : ''}"><canvas data-${pre}d="${k}"></canvas></i>`).join('')}</span>`
    + `<span class="ar-btns"><button class="chip-btn ol" data-ar-fac>${abierta ? 'LISTO' : 'FACCIÓN'}</button><button class="chip-btn ol" data-ar-mazo>MAZO</button></span></div>`;
}
function arenaFacArte(caja, pre) {
  for (const cv of caja.querySelectorAll(`canvas[data-${pre}l]`)) drawArt(cv, cv.dataset[pre + 'l'], 44, 38);
  for (const cv of caja.querySelectorAll(`canvas[data-${pre}d]`)) drawArt(cv, cv.dataset[pre + 'd'], 24, 22);
}

/* ---------- las dos pestañas ---------- */
function arenaTabs(cual) {
  const pvpOk = typeof pvpDisponible === 'function' && pvpDisponible();
  const html = `<div class="ar-tabs-in" role="tablist" aria-label="Tipo de rival">`
    + `<button class="ar-tab pvp" role="tab" data-at="pvp" aria-selected="${cual === 'pvp'}"${pvpOk ? '' : ' aria-disabled="true"'}><b class="ol">CONTRA JUGADORES</b><small><i class="ar-vivo"></i>PvP en directo · cuenta para tu liga</small></button>`
    + `<button class="ar-tab cpu" role="tab" data-at="cpu" aria-selected="${cual === 'cpu'}"><b class="ol">ENTRENAMIENTO</b><small>contra la CPU · sin cuenta</small></button></div>`;
  for (const c of document.querySelectorAll(cual === 'pvp' ? '#scr-pvp [data-ar-tabs]' : '#scr-prep [data-ar-tabs]')) {   // cada pantalla pinta las suyas
    c.innerHTML = html;
    for (const b of c.querySelectorAll('[data-at]')) b.onclick = () => arenaIr(b.dataset.at);
  }
}
// abrir la arena en una pestaña (sin decirla: la última que usaste; si el PvP está cerrado, el entrenamiento)
function arenaIr(cual) {
  const pvpOk = typeof pvpDisponible === 'function' && pvpDisponible();
  cual = cual || SAVE.arenaTab || (pvpOk ? 'pvp' : 'cpu');
  if (cual === 'pvp' && !pvpOk) {
    if ($('#scr-title').hidden) { const m = NUCLEO.grifoMensaje('pvp-estandar'); toast(m || 'El PvP está cerrado ahora mismo', true); play('deny'); return; }
    cual = 'cpu';
  }
  const ya = cual === 'pvp' ? !$('#scr-pvp').hidden : !$('#scr-prep').hidden && G.prep && G.prep.mode === 'arena';
  if (ya) return;
  play('select'); SAVE.arenaTab = cual; saveGame();
  if (cual === 'pvp') pvpPantalla(); else { if (typeof pvpPara === 'function') pvpPara(); openPrep('arena'); }
}

/* ---------- ENTRENAMIENTO ---------- */
function buildArenaPrep() {
  const A = arenaState(), F = FACTIONS[G.faction], abierta = $('#scr-prep').classList.contains('fac-abierta');
  arenaTabs('cpu');
  const card = (r, i) => { const R = FACTIONS[r.fac], T = ARENA_TAG[i] || ARENA_TAG[1];
    return `<button class="ar-r${A.sel === i ? ' on' : ''}" data-ar="${i}" aria-pressed="${A.sel === i}"><span class="ar-tag ${T[1]}">${T[0]}</span><span class="ar-cpu">CPU</span><canvas data-arl="${R.leader}"></canvas><b class="ol">${r.name}</b><small>${R.name}</small><small>Nivel ${r.lvl}</small></button>`; };
  const pvpOk = typeof pvpDisponible === 'function' && pvpDisponible();
  $('#prep-info').innerHTML = `<div class="ar-train">${ARENA_ROBOT}<span><b class="ol">PRACTICA SIN PRESIÓN</b><small>Rivales de la CPU. Tus copas no cambian. Ganas oro y avanzas en las misiones. Sin internet y sin cuenta.</small></span></div>`
    + `<div class="ar-lbl ol">ELIGE RIVAL</div><div class="ar-list">${A.rivals.map(card).join('')}</div>`
    + `<div class="ar-mid"><button class="btn-link" id="btn-ar-roll">Otros rivales</button>${A.streak >= 2 ? `<span class="ar-streak">${FLAME_SVG}Racha ${A.streak}</span>` : ''}</div>`
    + `<div class="ar-prize"><span>Si ganas: <b>${ARENA.oro} de oro · cuenta para las misiones</b></span><span class="lose">Si pierdes: ${ARENA.oroPerder} de oro</span></div>`
    + arenaFacFila(G.faction, deckOf(G.faction), abierta, 'ar')
    + (pvpOk ? `<div class="ar-al-pvp">${CROWN_SVG}<span>¿Listo para subir de liga? Las copas solo se ganan en <button class="btn-link" data-at="pvp">Contra jugadores</button>.</span></div>` : '');
  for (const cv of document.querySelectorAll('#prep-info canvas[data-arl]:not([data-mini])')) drawArt(cv, cv.dataset.arl, 74, 64);
  arenaFacArte($('#prep-info'), 'ar');
  for (const b of document.querySelectorAll('[data-ar]')) b.onclick = () => { A.sel = +b.dataset.ar; saveGame(); play('select'); buildArenaPrep(); };
  for (const b of document.querySelectorAll('#prep-info [data-at]')) b.onclick = () => arenaIr(b.dataset.at);
  $('#btn-ar-roll').onclick = () => { A.rivals = arenaRoll(); A.sel = 0; saveGame(); play('select'); buildArenaPrep(); };
  $('#prep-info [data-ar-fac]').onclick = () => { play('select'); $('#scr-prep').classList.toggle('fac-abierta'); buildArenaPrep(); };
  $('#prep-info [data-ar-mazo]').onclick = () => { play('select'); openDeck(G.faction, 'scr-prep'); };   // v0.9.37: el editor de mazo de la Colección; al GUARDAR vuelve aquí
  const r = A.rivals[A.sel] || A.rivals[0];
  $('#btn-play').innerHTML = `ENTRENAR<small>contra ${esc(r.name)}</small>`;
}
function arenaSetup() {
  const A = arenaState(), r = A.rivals[A.sel] || A.rivals[0];
  G.arenaRival = r; G.efac = r.fac; G.elvl = r.lvl; G.bossOn = false; G.bossName = ''; G.ebaseName = r.name.toUpperCase();
  G.diffCfg = Object.assign({}, CFG.diff.normal, { aiIncome: 1, think: [0.6, 1.2] }); G.arenaDeck = r.deck.filter(k => !isSpell(k)); G.arenaSpells = r.deck.filter(isSpell);   // la CPU lanza los hechizos aparte, como en el resto de modos
}
function arenaReward(R, w) {
  const A = arenaState(), win = w === 'p';
  if (win) { A.w++; A.streak++; } else if (w === 'e') { A.l++; A.streak = 0; }
  R.gold = win ? ARENA.oro : ARENA.oroPerder;
  if (win) missionEvent('arenawin', 1); missionEvent('arena', 1);
  A.rivals = arenaRoll(); A.sel = 0;
}
$('#btn-arena').addEventListener('click', () => arenaIr());
hook('pantalla', id => { if (id === 'scr-prep' && G.prep && G.prep.mode === 'arena') buildArenaPrep(); });   // v0.9.37: al volver del mazo

;
// Fans of Rumble · PvP (cliente): equipo del jugador, lockstep por turnos, hash de sincronía y espera/abandono. No sabe nada de la red: habla con un `red` ({enviar, al recibir})
'use strict';
/* Cada jugador simula la partida entera (04b-simulacion.js) con la misma semilla y los mismos equipos; solo viajan las jugadas.
   El tiempo se parte en turnos de PVP_TURNO ticks. Lo que haces durante el turno k se ejecuta en el turno k+PVP_RETARDO en las dos máquinas.
   Al empezar cada turno se manda UN mensaje {t:'t', turno, cmds, tick, h}: tus jugadas para el turno k+PVP_RETARDO-1 (puede ir vacío: es el latido) y la huella de tu estado.
   Un turno no empieza hasta que ha llegado el mensaje del rival para él: así las dos máquinas ejecutan exactamente las mismas jugadas en los mismos ticks.
   El asiento 'p' (abajo) lo ocupa quien creó la sala y el 'e' el otro: la simulación es la misma en las dos máquinas, solo cambia el lado desde el que se juega. */
const PVP = { on: false, seat: 'p', peer: 'e', T: 12, D: 2, red: null, propias: new Map(), ajenas: new Map(), mias: new Map(), huellas: new Map(), estado: 'fuera', espera: 0, avisoMs: 3000, abandonoMs: 18000, alEstado: null, error: '', log: [], hashes: [] };

/* ---------- el equipo de este jugador (lo que se manda al servidor para que lo firme) ---------- */
// modo 'estandar': mazo, niveles y estrellas · modo 'salvaje': además la habilidad del líder y su equipo
function pvpEquipo(modo) {
  const fac = G.faction, F = FACTIONS[fac], deck = deckOf(fac), lvl = {}, stars = {}, ab = {}, equip = {};
  for (const k of deck.concat(F.leader ? [F.leader] : [])) {
    lvl[k] = SAVE.units[k] ? SAVE.units[k].lvl : 1;
    const st = cardStars(k); if (st) stars[k] = st;
    if (modo === 'salvaje') { const it = invGet(SAVE.abEquip[k]); if (it && it.k === 'ab' && ABILITIES[it.id]) ab[k] = { k: 'ab', id: it.id, q: it.q.slice() }; }
  }
  if (modo === 'salvaje') { const E = SAVE.equip[fac] || {}; for (const slot in SLOTS) { const it = invGet(E[slot]); if (it && it.k === 'eq' && ITEMS[it.id] && fitsFac(it.id, fac)) equip[slot] = { k: 'eq', id: it.id, q: it.q.slice() }; } }
  return { fac, deck, lvl, stars, ab, equip, modo: modo || 'estandar' };
}
// ¿Es un equipo posible? (el rival, o el servidor, no se fían de lo que cuente el otro cliente); devuelve el motivo o ''
function pvpEquipoMal(eq) {
  if (!eq || !FACTIONS[eq.fac] || !FACTIONS[eq.fac].units) return 'facción';
  const F = FACTIONS[eq.fac], pool = F.units.concat(F.gacha || []);
  if (!Array.isArray(eq.deck) || eq.deck.length !== 6 || new Set(eq.deck).size !== 6 || !eq.deck.every(k => pool.includes(k))) return 'mazo';
  if (eq.deck.filter(isSpell).length > DECK_SPELLS) return 'hechizos';
  for (const k in eq.lvl) if (!(eq.lvl[k] >= 1 && eq.lvl[k] <= ECON.maxLvl && Number.isInteger(eq.lvl[k]))) return 'nivel';
  for (const k in eq.stars) if (!(eq.stars[k] >= 0 && eq.stars[k] <= ECON.maxStars && Number.isInteger(eq.stars[k]))) return 'estrellas';
  const q01 = it => Array.isArray(it.q) && it.q.every(x => x >= 0 && x <= 1);
  for (const k in eq.ab) { const it = eq.ab[k]; if (!it || it.k !== 'ab' || !ABILITIES[it.id] || !q01(it)) return 'habilidad'; }
  for (const s in eq.equip) { const it = eq.equip[s]; if (!SLOTS[s] || !it || it.k !== 'eq' || !ITEMS[it.id] || ITEMS[it.id].slot !== s || !fitsFac(it.id, eq.fac) || !q01(it)) return 'objeto'; }
  return '';
}

/* ---------- empezar y acabar ---------- */
// o: { seat: 'p'|'e', seed, equipos: { p, e }, red, turno, retardo, tiempo, avisoMs, abandonoMs, alEstado }
function pvpInicio(o) {
  PVP.on = true; PVP.seat = o.seat; PVP.peer = o.seat === 'p' ? 'e' : 'p'; PVP.red = o.red; PVP.T = o.turno || 12; PVP.D = o.retardo || 2;
  PVP.terreno = o.terreno; PVP.avisoMs = o.avisoMs || 3000; PVP.abandonoMs = o.abandonoMs || 18000; PVP.alEstado = o.alEstado || null;
  PVP.propias = new Map(); PVP.stats = { n: 0, ms: 0 }; PVP.rtt = 0; PVP.rttMax = 0; PVP.llamadas = 0; PVP.fps = 60; PVP._en = false; PVP.pasados = new Set(); PVP.fin = null; PVP.mias = new Map(); PVP.huellas = new Map(); PVP.hashes = []; PVP.espera = 0; PVP.error = ''; PVP.log = [];
  if (!PVP.ajenas || !o.conservar) PVP.ajenas = new Map();   // los mensajes del rival pueden llegar antes de empezar: no se borran si `conservar`
  for (const t of ['p', 'e']) { const m = pvpEquipoMal(o.equipos[t]); if (m) { PVP.error = `equipo ${t}: ${m}`; pvpEstado('error'); return false; } }
  PVP.estado = 'jugando'; G.seedNext = o.seed; G.autoplay = false;
  setupMatch('pvp', null, null, o.equipos); startMatch(); if (o.tiempo) G.time = o.tiempo;
  SIM.delay = 0;
  for (let k = 0; k < PVP.D - 1; k++) pvpMandar(k, []);   // los primeros turnos van vacíos: nadie ha podido jugar aún
  return true;
}
function pvpFin() { if (PVP.net && PVP.net.parar) PVP.net.parar(); PVP.net = null; const dbg = document.getElementById('pvp-dbg'); if (dbg) dbg.remove(); PVP.on = false; PVP.red = null; PVP.estado = 'fuera'; }
function pvpEstado(e) { if (PVP.estado === e) return; PVP.estado = e; if (PVP.alEstado) PVP.alEstado(e, PVP); }

/* ---------- jugadas ---------- */
// el jugador echa una carta: sale en el turno actual + PVP_RETARDO, en las dos máquinas
function pvpJugar(slot, key, x, y) {
  const turno = Math.floor(SIM.tick / PVP.T) + PVP.D;
  const lista = PVP.mias.get(turno) || []; if (lista.length >= 4) return -1;   // como mucho 4 jugadas por turno (0,2 s): el mensaje al servidor es corto
  lista.push({ team: PVP.seat, slot, key, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }); PVP.mias.set(turno, lista);
  return turno;
}
function pvpMandar(turno, cmds, tick, h, partes) {
  PVP.propias.set(turno, cmds);
  const f = PVP.frase || null; PVP.frase = null;   // v0.9.104: una frase o un emoticono (22-frases.js) viaja con el turno; no entra en la simulación
  if (PVP.red) PVP.red.enviar(f ? { t: 't', turno, cmds, tick, h, partes, f } : { t: 't', turno, cmds, tick, h, partes });
}
// llega un mensaje del rival (el transporte lo llama)
function pvpRecibir(m) {
  if (m && m.t === 'rendir') { PVP.rendido = true; pvpEstado('abandono'); return; }   // el rival se rinde: ganas
  if (!m || m.t !== 't' || !Number.isInteger(m.turno) || !Array.isArray(m.cmds)) return;
  if (PVP.ajenas.has(m.turno)) return;   // repetido
  if (typeof m.f === 'string' && m.f.length < 40 && typeof frDelRival === 'function') frDelRival(m.f);
  const cmds = [];
  for (const c of m.cmds.slice(0, 8)) {   // pocas por turno y con los datos justos: lo demás se descarta igual en las dos máquinas
    if (c && typeof c.key === 'string' && Number.isFinite(c.x) && Number.isFinite(c.y) && c.team === PVP.peer && Number.isInteger(c.slot) && c.slot >= -1 && c.slot < 8)
      cmds.push({ team: c.team, slot: c.slot, key: c.key, x: clamp(c.x, 0, W), y: clamp(c.y, 0, H) });
  }
  PVP.ajenas.set(m.turno, cmds);
  if (Number.isInteger(m.tick) && typeof m.h === 'string') { const e = PVP.huellas.get(m.tick) || {}; e.ajena = m.h; PVP.huellas.set(m.tick, e); pvpComparar(m.tick); }
}
function pvpComparar(tick) {
  const e = PVP.huellas.get(tick); if (!e || e.mia == null || e.ajena == null || e.visto) return; e.visto = true;
  if (e.mia !== e.ajena) { PVP.error = `huellas distintas en el tick ${tick}`; pvpEstado('desync'); }
}

/* ---------- el paso: simStep pregunta aquí antes de cada tick ---------- */
// true = puede ejecutarse el tick; false = hay que esperar al rival (o la partida ya no sigue)
function pvpAvanza() {
  if (PVP.estado === 'desync' || PVP.estado === 'abandono' || PVP.estado === 'error') return false;
  if (SIM.tick % PVP.T !== 0) return true;
  const turno = SIM.tick / PVP.T;
  if (!PVP.pasados) PVP.pasados = new Set();
  if (PVP.pasados.has(turno)) return true;   // ya se hizo el cambio de turno (se vuelve aquí si un tick anterior se quedó esperando)
  if (!PVP.ajenas.has(turno)) { pvpEspera(); return false; }
  PVP.espera = 0; if (PVP.estado === 'esperando') pvpEstado('jugando');
  PVP.pasados.add(turno);
  // huella de este instante (antes de instalar las jugadas del turno) y las jugadas de este turno, de los dos
  const h = simHash(), partes = simHash.partes; PVP.hashes.push([SIM.tick, h]); const e = PVP.huellas.get(SIM.tick) || {}; e.mia = h; PVP.huellas.set(SIM.tick, e); pvpComparar(SIM.tick);
  for (const c of (PVP.propias.get(turno) || [])) simCmd(Object.assign({ t: SIM.tick }, c));
  for (const c of PVP.ajenas.get(turno)) simCmd(Object.assign({ t: SIM.tick }, c));
  PVP.propias.delete(turno); PVP.ajenas.delete(turno);
  // las jugadas que se han hecho durante el turno anterior salen hacia el turno turno+PVP_RETARDO-1 (siempre se manda algo, aunque sea vacío)
  const destino = turno + PVP.D - 1, mias = PVP.mias.get(destino) || []; PVP.mias.delete(destino);
  pvpMandar(destino, mias, SIM.tick, h, partes);
  return true;
}
function pvpEspera() { /* el reloj de espera lo cuenta pvpTic (por fotograma) */ }
// por fotograma, con el tiempo real: avisa de la espera y, pasado el límite, de que el rival se ha ido
function pvpTic(real) {
  if (!PVP.on || G.state !== 'play') return;
  PVP.fps = PVP.fps * 0.95 + (1 / Math.max(0.001, real)) * 0.05; pvpDebug(real);
  if (PVP.estado !== 'jugando' && PVP.estado !== 'esperando') return;
  const faltaMensaje = SIM.tick % PVP.T === 0 && !(PVP.pasados && PVP.pasados.has(SIM.tick / PVP.T)) && !PVP.ajenas.has(SIM.tick / PVP.T);
  if (!faltaMensaje) { PVP.espera = 0; PVP._en = false; return; }
  if (!PVP._en) { PVP._en = true; PVP.stats.n++; }   // cuántas veces y cuánto rato se ha parado la partida esperando al rival
  PVP.stats.ms += real * 1000; PVP.espera += real * 1000;
  if (PVP.espera >= PVP.abandonoMs) pvpEstado('abandono'); else if (PVP.espera >= PVP.avisoMs) pvpEstado('esperando');
}
// resultado que se manda al servidor al acabar: los dos clientes deben dar lo mismo
function pvpResultado() { return { ganador: G.winner, motivo: G.endReason, tick: SIM.tick, huella: simHash(), seat: PVP.seat, coronas: [S.p.crowns, S.e.crowns] }; }

;
// Fans of Rumble · Vista del PvP: el jugador del asiento 'e' (arriba en la simulación) ve la partida como si fuera de abajo
'use strict';
/* La simulación es la misma en las dos máquinas (el asiento 'p' está abajo y el 'e' arriba). El que juega arriba ve el campo reflejado respecto al río (y' = 840 - y) y con
   los equipos cambiados, de modo que SU lado queda abajo, igual que siempre. Solo es la vista: la simulación nunca ve nada reflejado.
   Para dibujar no se tocan las funciones de dibujo: se les da una copia reflejada de lo que hay en el campo (espejo) y, mientras se pinta o se lee la interfaz, se cambian
   S.p/S.e y G.faction/G.efac (vistaOn). */
const VISTA_YC = 840;
let VISTA_SW = false;   // dentro de vistaOn: S.p y G.faction ya son los míos
const verAbajo = () => PVP.on && PVP.seat === 'e';   // ¿este jugador está en el asiento de arriba?
const verEquipo = () => (PVP.on && !VISTA_SW ? PVP.seat : 'p');   // mi equipo (en la simulación; dentro de vistaOn, ya cambiado: 'p')
const verFac = () => (verAbajo() && !VISTA_SW ? G.efac : G.faction);   // mi facción
const MIR_Y = ['y', 'sy', 'ty'], MIR_NEG = ['lungeY', 'vy'], MIR_REF = ['tgt', 'target', 'cur', 'owner'], MIR_SUB = ['pts', 'bits', 'jump'];
const otroEq = t => (t === 'p' ? 'e' : t === 'e' ? 'p' : t);
function espejo(o, memo) {
  if (o === null || typeof o !== 'object') return o;
  if (memo.has(o)) return memo.get(o);
  if (Array.isArray(o)) { const a = []; memo.set(o, a); for (const v of o) a.push(espejo(v, memo)); return a; }
  const c = Object.assign({}, o); memo.set(o, c);
  for (const k of MIR_Y) if (typeof c[k] === 'number') c[k] = VISTA_YC - c[k];
  for (const k of MIR_NEG) if (typeof c[k] === 'number') c[k] = -c[k];
  if (c.type === 'hitline' && typeof c.a === 'number') c.a = -c.a;
  if (c.type === 'slash' && typeof c.ang === 'number') c.ang = -c.ang;
  if (c.team) c.team = otroEq(c.team);
  for (const k of MIR_REF) if (c[k] && typeof c[k] === 'object') c[k] = espejo(c[k], memo);
  for (const k of MIR_SUB) {
    const v = c[k]; if (!v || typeof v !== 'object') continue;
    if (k === 'pts') c[k] = v.map(p => (Array.isArray(p) ? [p[0], VISTA_YC - p[1], p[2]] : p));
    else if (Array.isArray(v)) c[k] = v.map(b => (b && typeof b === 'object' ? espejo(b, memo) : b));
    else c[k] = espejo(v, memo);
  }
  return c;
}
// cambia el lado de dos cosas dentro de un objeto
const cambia = (o, a, b) => { const t = o[a]; o[a] = o[b]; o[b] = t; };
// ejecuta fn con la interfaz vista desde mi lado (en el asiento de abajo no hace nada)
function vistaOn(fn) {
  if (!verAbajo()) return fn();
  cambia(S, 'p', 'e'); cambia(G, 'faction', 'efac'); VISTA_SW = true;
  try { return fn(); } finally { cambia(S, 'p', 'e'); cambia(G, 'faction', 'efac'); VISTA_SW = false; }
}
// dibuja el campo reflejado: copias de todo lo que se ve, con los lados cambiados
function vistaRender(fn) {
  if (!verAbajo()) return fn();
  const memo = new Map(), real = { units, structs, projs, parts, nums, spells, revives, tp: towers.p, te: towers.e, bp: bases.p, be: bases.e };
  units = espejo(units, memo); structs = espejo(structs, memo); projs = espejo(projs, memo); parts = espejo(parts, memo); nums = espejo(nums, memo); spells = espejo(spells, memo); revives = espejo(revives, memo);
  const trReal = { z: TR.zones, f: TR.falls }; TR.zones = espejo(TR.zones, memo); TR.falls = espejo(TR.falls, memo);   // zonas y cosas que caen del campo
  const n0 = parts.length, tp = espejo(real.tp, memo), te = espejo(real.te, memo), bp = espejo(real.bp, memo), be = espejo(real.be, memo);
  towers.p = te; towers.e = tp; bases.p = be; bases.e = bp;   // mi lado es 'p' en la copia
  try { return vistaOn(() => fn()); } finally {
    const nuevas = parts.slice(n0);   // partículas que ha creado el propio dibujo (polvo, humo…): vuelven al campo de verdad, sin reflejar
    units = real.units; structs = real.structs; projs = real.projs; parts = real.parts; nums = real.nums; spells = real.spells; revives = real.revives;
    towers.p = real.tp; towers.e = real.te; bases.p = real.bp; bases.e = real.be; TR.zones = trReal.z; TR.falls = trReal.f;
    for (const p of nuevas) parts.push(espejo(p, new Map()));
  }
}

;
// Fans of Rumble · PvP: la red. Busca rival y da al motor (19b-pvp.js) un objeto {enviar} y los mensajes que llegan. Hoy solo existe la red de PRUEBAS entre dos pestañas
'use strict';
/* Una red es un objeto con buscar(modo, equipo, aviso) → { cancelar() }. Cuando se encuentra rival llama a aviso({ seat, seed, equipos: {p, e}, red, rival }):
   · seat: 'p' si has creado la sala (juegas abajo en la simulación) o 'e' si te has unido · seed: la semilla de la partida · equipos: los dos equipos (ya validados por el servidor, cuando lo haya)
   · red: { enviar(msg) } para mandar al rival; lo que llegue del rival hay que dárselo a pvpRecibir(msg) · rival: { nombre }
   La red del servidor (el RPC pvp_jugar y la cola) será otra implementación de esta misma interfaz: el motor y las pantallas no cambian. */
const PVPNET = { actual: null, redes: {} };

// pruebas: dos pestañas del mismo navegador (BroadcastChannel). Se emparejan solas, sin cola ni servidor. Solo para desarrollar.
PVPNET.redes.local = {
  nombre: 'Pruebas (dos pestañas de este navegador)',
  buscar(modo, equipo, aviso) {
    const id = Math.random().toString(36).slice(2, 8), canal = new BroadcastChannel('fansof-pvp-pruebas'), yo = { nombre: typeof pname === 'function' ? pname() : 'Jugador' };
    let activo = true, tic = null;
    const cierra = () => { activo = false; clearInterval(tic); };
    const empieza = (seat, sala, seed, equipos, rival) => {
      cierra();
      canal.onmessage = e => { const m = e.data; if (m && m.t === 'jug' && m.sala === sala && m.de !== seat) pvpRecibir(m.m); };   // lo del rival
      aviso({ seat, seed, equipos, rival: { nombre: rival }, red: { enviar: msg => canal.postMessage({ t: 'jug', sala, de: seat, m: msg }) } });
    };
    canal.onmessage = e => {
      const m = e.data; if (!activo || !m) return;
      if (m.t === 'busco' && m.modo === modo && m.id !== id && id < m.id) {   // el de id menor crea la sala
        const sala = id + m.id, seed = Math.floor(Math.random() * 4294967296) >>> 0;
        canal.postMessage({ t: 'par', sala, p: id, e: m.id, seed, equipos: { p: equipo, e: m.equipo }, nombres: { p: yo.nombre, e: m.nombre } });
        empieza('p', sala, seed, { p: equipo, e: m.equipo }, m.nombre);
      } else if (m.t === 'par' && m.e === id) empieza('e', m.sala, m.seed, m.equipos, m.nombres.p);
    };
    const anuncia = () => { if (activo) canal.postMessage({ t: 'busco', id, modo, equipo, nombre: yo.nombre }); };
    anuncia(); tic = setInterval(anuncia, 1000);
    return { cancelar() { cierra(); try { canal.close(); } catch (e) { /* ya cerrado */ } } };
  },
};
PVPNET.actual = 'local';
