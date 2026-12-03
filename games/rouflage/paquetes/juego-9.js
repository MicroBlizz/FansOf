// Fans Of · paquete games/rouflage/paquetes/juego-9.js (construir, ADR 276): 8 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-9.js.lineas.json
// Fans of Rouflage · LA PANTALLA DE TALENTOS (botón TALENTOS de MI PERFIL, #p-talentos de pantallas-html.js): dos pestañas, BECARIO y COLADO, cada una con
// el tubo de cristal con pintura del pase (tuboPinta, fin-pase.js) que enseña su nivel y su experiencia, y las fichas de sus habilidades (desbloqueadas o con
// candado y su nivel) para elegir la que llevas. Además, la fila de habilidades para elegir antes de jugar: en CONTRA BOTS (#p-bots) y en la sala del PvP.
'use strict';

const TAL_UI = { pest: 'becario', raf: 0, ultimo: 0, tubo: null };
const TAL_COL = { becario: ['#2e8bff', '#39d5e8', '#9fd0ff', '#3a7de0', '#7fe9f5', '#5a9cff'], colado: ['#7ee04a', '#2fcf8f', '#c6f58a', '#22a063', '#e6ff7a', '#5fd86a'] };
const talUsos = h => (h.titulo ? tr('Título') : h.pasiva ? tr('Siempre activa') : h.usos === 1 ? tr('1 uso') : tr('{n} usos', { n: h.usos }));
const talTexto = papel => (papel === 'becario' ? tr('BECARIO') : tr('COLADO'));

// el tubo de la cabecera: se llena desde 0 hasta el nivel que tienes cada vez que cambias de pestaña
function talTuboPon(papel) {
  const xp = talXp(papel), nv = talNivel(papel), lleno = nv >= TALENTOS.max, a = TALENTOS.acum[nv], b = TALENTOS.acum[Math.min(TALENTOS.max, nv + 1)];
  const meta = lleno ? 1 : Math.max(0, Math.min(1, (xp - a) / Math.max(1, b - a)));
  TAL_UI.tubo = { t: 0, frac: 0, meta, fase: 'llena', nivel: nv, lleno, cols: TAL_COL[papel], burbujas: [], parts: [], flash: 0, R: 22, th: 34 };
  E('tal-xp').textContent = lleno || (talEstado().todo && arPruebasVisibles()) ? tr('¡Nivel máximo!') : tr('{a} / {b} XP', { a: xp - a, b: b - a });
  const sig = habsDe(papel).find(h => h.nv > nv);
  E('tal-sig').textContent = sig ? tr('Nivel {n}: {h}', { n: sig.nv, h: tr(sig.n) }) : tr('Todo desbloqueado');
}
function talTuboFotograma(now) {
  if (E('p-talentos').hidden) { TAL_UI.raf = 0; return; }
  const F = TAL_UI.tubo, dt = Math.min(0.05, (now - TAL_UI.ultimo) / 1000); TAL_UI.ultimo = now;
  F.t += dt;
  if (F.frac < F.meta) { F.frac = Math.min(F.meta, F.frac + dt * Math.max(0.25, (F.meta - F.frac) * 2.6)); if (F.frac >= F.meta) F.fase = 'fin'; }
  tuboPinta(E('tal-tubo'), F, dt);
  TAL_UI.raf = requestAnimationFrame(talTuboFotograma);
}

// el extra del señuelo pintado: la pintura de señuelos que da tu nivel de colado (y la siguiente subida)
function talExtraSen() {
  const nv = talNivel('colado'), n = Math.round(extraSen(nv) * 100), sig = nv < TALENTOS.max ? (Math.floor(nv / 5) + 1) * 5 : 0;
  const s = elem('span', 'tal-extra'); s.appendChild(elem('b', '', tr('Pintura de señuelos: +{n} %', { n })));
  if (sig) s.appendChild(elem('i', '', ' · ' + tr('nivel {n}: +{p} %', { n: sig, p: Math.round(extraSen(sig) * 100) })));
  return s;
}
// una ficha: la medalla con el dibujo, NV y usos, el nombre, lo que hace y el botón (ELEGIR, ELEGIDA o el candado con su nivel)
function talFila(h) {
  const abierta = habAbierta(h), elegida = abierta && !h.titulo && talElegida(h.papel) === h.id;
  const fila = elem('div', 'tal-fila ' + h.papel + (abierta ? '' : ' bloq') + (elegida ? ' elegida' : '') + (h.titulo ? ' titulo' : ''));
  const k = arLienzo(58, 58, 'mis-ico'); arPinta(k, (c, w) => pintaInsignia(c, w, 'tal_' + h.id, h.titulo ? 'oro' : abierta ? h.papel : 'bloq', abierta ? (elegida ? 'lista' : '') : 'bloqueada')); fila.appendChild(k);
  const txt = elem('div', 'mis-txt'), cab = elem('div', 'mis-cab');
  cab.appendChild(elem('span', 'mis-tag tal-nv', tr('NV {n}', { n: h.nv }))); cab.appendChild(elem('span', 'tal-usos', talUsos(h)));
  txt.appendChild(cab); txt.appendChild(elem('b', '', tr(h.n))); txt.appendChild(elem('small', '', tr(h.d)));
  if (h.id === 'senuelo') txt.appendChild(talExtraSen());
  fila.appendChild(txt);
  const lado = elem('div', 'tal-lado');
  if (!abierta) lado.appendChild(elem('span', 'tal-cerrada', tr('Nivel {n}', { n: h.nv })));
  else if (h.titulo) lado.appendChild(elem('span', 'tal-tuyo', tr('¡En tu armario!')));
  else if (elegida) lado.appendChild(elem('span', 'tal-tuyo', tr('ELEGIDA')));
  else { const bt = elem('button', 'boton tal-elegir', tr('ELEGIR')); bt.type = 'button'; bt.onclick = () => { if (talElige(h.papel, h.id)) { play('select'); play('pop'); talPantallaPinta(); } }; lado.appendChild(bt); }
  fila.appendChild(lado);
  return fila;
}
function talPantallaPinta() {
  const papel = TAL_UI.pest;
  for (const p of ['becario', 'colado']) { E('b-tal-' + p).classList.toggle('activa', p === papel); E('tal-nv-' + p).textContent = tr('NV {n}', { n: talNivel(p) }); }
  E('p-talentos').dataset.papel = papel;
  const lista = E('tal-lista'); lista.innerHTML = '';
  for (const h of habsDe(papel)) lista.appendChild(talFila(h));
  talFantasmas(lista, papel);
  E('tal-nota').textContent = papel === 'becario' ? tr('Sube jugando de becario: cada partida da experiencia, y más si despides a colados sin despidos improcedentes.') : tr('Sube jugando de colado: cada partida da experiencia, y más si aguantas sin que te despidan y con buen camuflaje.');
  talTuboPon(papel);
}
// LOS PODERES DE FANTASMA, al final de cada pestaña: no se desbloquean (los tiene todo el mundo), solo se explican. Los nuevos llevan NUEVO hasta verlos
const FP_NUEVOS = ['retoque', 'vaho', 'charco', 'susto', 'portazo', 'soplo', 'foco'];
function talFantasmas(lista, papel) {
  const cab = elem('div', 'tal-fp-cab');
  cab.appendChild(elem('b', 'ol', tr('PODERES DE FANTASMA')));
  cab.appendChild(elem('small', '', tr('Siempre abiertos. Cuando te quedas sin jugar eres un fantasma: llevas uno y cambia a otro cada vez que lo usas.')));
  lista.appendChild(cab);
  const nuevo = !!TAL_UI.fpNuevo;
  for (const k of Object.keys(PODERES)) {
    const p = PODERES[k]; if (p.papel !== papel) continue;
    const fila = elem('div', 'tal-fila tal-fp');
    const ic = arLienzo(58, 58, 'mis-ico'); arPinta(ic, (c, w) => pintaInsignia(c, w, 'fp_' + k, 'fantasma', '')); fila.appendChild(ic);
    const txt = elem('div', 'mis-txt'), cb = elem('div', 'mis-cab');
    cb.appendChild(elem('span', 'mis-tag tal-fp-tag', tr('FANTASMA')));
    cb.appendChild(elem('span', 'tal-usos', tr('Espera {n} s', { n: p.cada || PODER.cada })));
    if (nuevo && FP_NUEVOS.includes(k)) cb.appendChild(elem('span', 'mis-tag tal-fp-nuevo', tr('NUEVO')));
    txt.appendChild(cb); txt.appendChild(elem('b', '', tr(p.n))); txt.appendChild(elem('small', '', tr(p.d)));
    fila.appendChild(txt); lista.appendChild(fila);
  }
}
function abreTalentos() {
  SAVE.tuto = SAVE.tuto || {}; TAL_UI.fpNuevo = !SAVE.tuto['fp-vistos'];      // el NUEVO de los poderes de fantasma: solo la primera vez que abres TALENTOS
  if (TAL_UI.fpNuevo) { SAVE.tuto['fp-vistos'] = 1; guardaPartida(); }
  play('select'); pantalla('p-talentos'); talPantallaPinta();
  cancelAnimationFrame(TAL_UI.raf); TAL_UI.ultimo = performance.now(); TAL_UI.raf = requestAnimationFrame(talTuboFotograma);
}
// si cambia algo (DESBLOQUEAR TODO, el servidor), se repinta lo que esté a la vista
function talentosRefresca() {
  if (!E('p-talentos').hidden) talPantallaPinta();
  if (!E('p-bots').hidden) talPintaBots();
  talPintaSala();
}

/* ---------- elegir antes de jugar: una fila de fichas redondas y, debajo, la elegida con lo que hace ---------- */
function talFilaElige(caja, papel) {
  caja.innerHTML = '';
  const fila = elem('div', 'tal-chips ' + papel), elegida = talElegida(papel);
  for (const h of habsDe(papel)) {
    if (h.titulo) continue;
    const abierta = habAbierta(h), b = elem('button', 'tal-chip' + (abierta ? '' : ' bloq') + (h.id === elegida ? ' elegida' : '')); b.type = 'button';
    b.setAttribute('aria-label', tr(h.n) + (abierta ? '' : ' · ' + tr('Nivel {n}', { n: h.nv }))); b.setAttribute('aria-pressed', String(h.id === elegida));
    const k = arLienzo(34, 34); arPinta(k, (c, w) => pintaHabIcono(c, w, h.id, !abierta)); b.appendChild(k);
    if (!abierta) b.appendChild(elem('small', '', tr('NV {n}', { n: h.nv })));
    b.onclick = () => {
      if (!abierta) { play('deny'); pista(tr('{h}: se desbloquea en el nivel {n} de {p}', { h: tr(h.n), n: h.nv, p: papel === 'becario' ? tr('becario') : tr('colado') }), 2.4); return; }
      if (talElige(papel, h.id)) { play('select'); talFilaElige(caja, papel); }
    };
    fila.appendChild(b);
  }
  caja.appendChild(fila);
  const h = habDef(elegida), info = elem('p', 'tal-info');
  info.appendChild(elem('b', '', tr(h.n))); info.appendChild(document.createTextNode(' · ' + tr(h.d)));
  if (h.id === 'senuelo') { info.appendChild(document.createTextNode(' ')); info.appendChild(talExtraSen()); }
  caja.appendChild(info);
}
function talPintaBots() {
  const papel = BOTS.modo === 'cazador' ? 'becario' : 'colado';
  E('bots-hab-t').textContent = tr('3 · TU HABILIDAD DE {p}', { p: talTexto(papel) }) + ' · ' + tr('NV {n}', { n: talNivel(papel) });
  talFilaElige(E('bots-hab'), papel);
}
// en la sala del PvP: el rótulo CON TALENTOS o CLÁSICO y, con talentos, las dos filas (aún no sabes qué papel te toca)
function talModoSala() {
  const i = RFP.info; if (!i) return false;
  const mio = (i.jugadores || []).find(j => j.yo), soyAnf = !!i.privada && !!mio && mio.orden === i.anfitrion;
  return ajusteSala((soyAnf ? MODO_ELEGIDO : i.modo || {}).a, 't') === 1;
}
function talPintaSala() {
  const caja = E('busca-hab'), rot = E('busca-tal'); if (!caja || E('p-busca').hidden) return;
  const i = RFP.info, jugando = i && i.estado !== 'espera', on = talModoSala();
  rot.hidden = !i; if (i && rot.dataset.on !== String(on)) { rot.dataset.on = String(on); rot.innerHTML = ''; rot.appendChild(talRotulo(on)); }
  caja.hidden = !!jugando || !on;
  const clave = talEstado().eleg.becario + talEstado().eleg.colado + talNivel('becario') + talNivel('colado');
  if (caja.hidden || caja.dataset.pintado === clave) return;
  caja.dataset.pintado = clave; caja.innerHTML = '';
  caja.appendChild(elem('h3', 'ol', tr('TUS HABILIDADES')));
  for (const papel of ['becario', 'colado']) {
    const g = elem('div', 'tal-sala-papel'); g.appendChild(elem('span', 'tal-sala-t ' + papel, tr('DE {p}', { p: talTexto(papel) })));
    const c = elem('div', 'tal-sala-fila'); g.appendChild(c); caja.appendChild(g);
    talFilaElige(c, papel);
  }
  caja.addEventListener('click', () => { caja.dataset.pintado = talEstado().eleg.becario + talEstado().eleg.colado + talNivel('becario') + talNivel('colado'); });
}
// la medalla del rótulo: azul y verde con su estrella (CON) o gris y tachada (SIN)
function pintaMedallaTal(c, w, on) {
  c.save(); c.scale(w / 40, w / 40); c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.arc(20, 21.5, 16, 0, TAU); c.fillStyle = OL; c.fill();
  c.save(); c.beginPath(); c.arc(20, 20, 16, 0, TAU); c.clip();
  if (on) { c.fillStyle = '#4f95f5'; c.fillRect(0, 0, 20, 40); c.fillStyle = '#3fc47c'; c.fillRect(20, 0, 20, 40); } else { c.fillStyle = '#6d7891'; c.fillRect(0, 0, 40, 40); }
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(15, 9, 13, 6, -0.3, 0, TAU); c.fill(); c.restore();
  c.beginPath(); c.arc(20, 20, 16, 0, TAU); c.lineWidth = 3.2; c.strokeStyle = OL; c.stroke();
  c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.6 : 8.4; c.lineTo(20 + Math.cos(a) * r, 20.5 + Math.sin(a) * r); } c.closePath();
  c.fillStyle = on ? '#ffcb3d' : '#a9b2c6'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke();
  if (!on) { c.beginPath(); c.moveTo(8, 32); c.lineTo(32, 8); c.lineWidth = 6.5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#ff4b5c'; c.stroke(); }
  c.restore();
}
function talRotulo(on, grande) {
  const r = elem('div', 'tal-rotulo ' + (on ? 'con' : 'sin') + (grande ? ' grande' : '')), k = arLienzo(grande ? 46 : 34, grande ? 46 : 34);
  arPinta(k, (c, w) => pintaMedallaTal(c, w, on)); r.appendChild(k);
  const t = elem('div', 'tal-rotulo-t'); t.appendChild(elem('b', 'ol', on ? tr('CON TALENTOS') : tr('CLÁSICO')));
  t.appendChild(elem('small', '', on ? tr('Cada uno lleva su habilidad') : tr('Sin habilidades: solo la granada'))); r.appendChild(t);
  return r;
}
// al empezar una partida del PvP: el rótulo grande unos segundos, debajo del marcador
function talRotuloPartida(on) {
  let r = E('tal-rotulo'); if (!r) { r = elem('div', 'tal-rotulo-partida'); r.id = 'tal-rotulo'; E('hud').appendChild(r); }
  r.innerHTML = ''; r.appendChild(talRotulo(on, true)); r.hidden = false; r.classList.remove('entra'); void r.offsetWidth; r.classList.add('entra');
  clearTimeout(r.tm); r.tm = setTimeout(() => { r.hidden = true; }, 5200);
}
// BUSCAR PARTIDA: dos colas, con y sin talentos (nunca se mezclan); se recuerda la última
function talPintaCola() {
  const on = !!talEstado().pvp;
  for (const b of document.querySelectorAll('.tal-cola button')) { const si = (b.dataset.v === '1') === on; b.classList.toggle('puesto', si); b.setAttribute('aria-pressed', String(si)); }
}

function preparaTalentos() {
  if (!PANTALLAS.includes('p-talentos')) PANTALLAS.push('p-talentos');
  talEstado(); talentosTitulos();
  E('b-talentos').onclick = abreTalentos;
  for (const p of ['becario', 'colado']) E('b-tal-' + p).onclick = () => { if (TAL_UI.pest === p) return; TAL_UI.pest = p; play('select'); talPantallaPinta(); };
  E('b-tal-volver').onclick = () => { play('select'); irTitulo(); };
  // CONTRA BOTS: el grupo «3 · TU HABILIDAD» antes de ¡JUGAR!, que cambia con el papel
  const g = elem('div', 'grupo-titulo tal-bots'); g.innerHTML = '<h3 class="ol" id="bots-hab-t"></h3><div id="bots-hab"></div>';
  E('b-bots-jugar').before(g);
  for (const id of ['b-camaleon', 'b-cazador', 'b-bots-camaleon', 'b-bots-cazador']) { const o = E(id).onclick; E(id).onclick = ev => { o(ev); talPintaBots(); }; }
  // la sala del PvP: las dos filas antes de la lista de jugadores
  const s = elem('div', 'tal-sala'); s.id = 'busca-hab'; s.hidden = true; E('busca-lista').before(s);
  const rot = elem('div', 'tal-sala-modo'); rot.id = 'busca-tal'; rot.hidden = true; E('busca-sub').after(rot);
  const cola = elem('div', 'tal-cola'); cola.setAttribute('role', 'group'); cola.setAttribute('aria-label', tr('TALENTOS'));
  for (const v of ['1', '0']) {
    const b = elem('button'); b.type = 'button'; b.dataset.v = v; const k = arLienzo(26, 26); arPinta(k, (c, w) => pintaMedallaTal(c, w, v === '1')); b.appendChild(k); b.appendChild(elem('b', '', v === '1' ? tr('CON TALENTOS') : tr('CLÁSICO')));
    b.onclick = () => { play('select'); talEstado().pvp = v === '1'; MODO_ELEGIDO.a = MODO_ELEGIDO.a || {}; MODO_ELEGIDO.a.t = +v; modoElegidoGuarda(); guardaPartida(); talPintaCola(); }; cola.appendChild(b);      // vale para las tres: BUSCAR PARTIDA, AMIGOS y BOTS
  }
  E('b-pvp-buscar').before(cola); talPintaCola();
  preparaHab();      // los botones de la partida (talentos-partida.js)
}

;
// Fans of Rouflage · LAS HABILIDADES EN LA PARTIDA (talentos): quién lleva cuál (la elegida, o al azar los bots), el botón y su tecla (E), lo que hace cada
// una y cuándo la usan los bots. En el PvP cada efecto se manda con rfpManda({ t: 'tl', h, s, … }) y cada navegador lo aplica igual (habEfecto); lo que
// lleva cada jugador se avisa con { t: 'hb', b, c } junto a la ropa. Los dibujos y los sonidos están en talentos-efectos.js. Cifras: TALENTOS (talentos-datos.js).
'use strict';

const TALP = { drones: [], senuelos: [], fx: [], pend: [], nsen: 0, boton: '' };

function talentosLimpia() { TALP.drones.length = 0; TALP.senuelos.length = 0; TALP.fx.length = 0; TALP.pend.length = 0; TALP.nsen = 0; TALP.boton = ''; }
function habPon(e, id, nivel) {
  const h = habDef(id); if (!h || h.papel !== papelDe(e.clase)) return;
  e.hab = id; e.habUsos = h.usos || 0; e.habEspera = 0; e.uv = 0; e.cafe = 0; e.gato = 0; e.marcaDron = 0;
  e.habNivel = nivel || 1;
  if (e.clase === 'camaleon') { e.granada = id === 'granada' ? 1 : 0; e.tinta = tintaSen(e); }      // la granada es la habilidad de nivel 1: quien elige otra no la lleva
}
// al empezar (cambiaFase('prep')): la tuya, la que avisó cada persona del PvP, y al azar la de los bots (en el PvP, la misma en todos los navegadores)
function talentosReparte() {
  talentosLimpia();
  if (J.pvp && J.fase !== 'sala') talRotuloPartida(talOn());      // el rótulo CON TALENTOS o CLÁSICO al empezar (talentos-pantalla.js); en la sala con amigos no, que salía en cada cambio
  if (!talOn()) { for (const e of J.entes) { e.hab = null; if (e.clase === 'camaleon') { e.granada = 1; e.tinta = SEN.max; } } return; }      // SIN TALENTOS: como siempre, la granada para todos los colados
  for (const e of J.entes) {
    if (e.dueno) continue;
    const papel = papelDe(e.clase), sl = J.pvp && RFP.slots ? RFP.slots[e.slot] : null;
    if (e.jugador) habPon(e, talElegida(papel), talNivel(papel));
    else if (sl && sl.humano) habPon(e, (sl.habs && sl.habs[papel === 'becario' ? 'b' : 'c']) || habsDe(papel)[0].id);
    else habPon(e, talBot(papel, J.pvp && RFP.info ? (RFP.info.semilla * 31 + e.slot * 7919 + 17) % 2147483646 + 1 : null), TAL.nivelBot);
  }
  TALP.boton = '';
  if (J.yo && J.yo.hab === 'rapida') TALP.pend.push({ t: 10, f: () => { if (J.fase === 'prep') tutoDi('hab-rapida'); } });
}
const habActiva = e => e.uv > 0 || e.cafe > 0 || e.gato > 0;
// ¿se puede usar ahora? Devuelve '' o el motivo
function habPuede(e) {
  const h = habDef(e && e.hab); if (!h || h.pasiva || h.titulo) return 'no';
  if ((J.fase !== 'caza' && J.fase !== 'sala') || e.fuera || (e.clase === 'cazador' && e.balas <= 0)) return tr('Solo durante la caza');
  if (h.id === 'granada') return e.granada > 0 ? '' : tr('Ya la has usado');
  if (e.habUsos <= 0) return tr('Ya la has usado');
  if (e.habEspera > 0) return tr('Espera {n} s', { n: Math.ceil(e.habEspera) });
  if (habActiva(e) || TALP.drones.some(d => d.dueno === e && d.fase !== 'fin')) return tr('Ya está en marcha');
  if (h.id === 'senuelo' && TALLER.abierto && e.jugador) return tr('Cierra el taller primero');
  if (h.id === 'dron' && !talObjetivoDron(e)) return tr('No queda ningún colado a la vista del dron');
  if (h.id === 'cambiazo' && !talOtroColado(e)) return tr('No queda otro colado con quien cambiarte');
  return '';
}
const talObjetivoDron = e => { const v = J.camaleones.filter(k => !k.fuera && k !== e.cuerpo && !invisible(k) && !idaOculto(k)); return v.length ? pick(v) : null; };
const talOtroColado = e => { const v = J.camaleones.filter(k => k !== e && !k.fuera && !invisible(k) && !k.dueno); return v.length ? pick(v) : null; };

// usar la habilidad: comprueba, gasta un uso, la aplica aquí y, en el PvP, se la cuenta a los demás
function habUsa(e) {
  if (habPuede(e)) return false;
  const h = habDef(e.hab);
  REPORTE.suceso('habilidad', { id: h.id, slot: e.slot });
  if (h.id === 'granada') return lanzaGranada(e);
  const d = { t: 'tl', h: h.id, s: e.slot };
  if (h.id === 'dron') { const k = talObjetivoDron(e); d.o = k.slot; d.oi = J.entes.indexOf(k); }
  if (h.id === 'senuelo') { d.id = (Math.max(0, e.slot) * 16 + TALP.nsen++ % 16) + 1; d.x = Math.round(e.x); d.y = Math.round(e.y); }
  if (h.id === 'cambiazo') { const k = talOtroColado(e); d.o = k.slot; d.oi = J.entes.indexOf(k); d.x1 = Math.round(e.x); d.y1 = Math.round(e.y); d.x2 = Math.round(k.x); d.y2 = Math.round(k.y); }
  e.habUsos--; e.habEspera = h.espera || 0;
  habEfecto(e, h.id, d, false);
  if (J.pvp) rfpManda(d);
  misionEvento('habilidad', e, h.id);
  return true;
}
// lo que hace cada una (aquí y en los demás navegadores). d: los datos del mensaje; remoto: viene de otro navegador
const habOtro = d => (J.pvp && RFP.slots && d.o >= 0 && RFP.slots[d.o] ? RFP.slots[d.o].ente : J.entes[d.oi]);
const habMio = x => x && !x.remoto && (!J.pvp || x.jugador || (x.bot && RFP.soyHost));      // lo mueve este navegador
function habContador(e, d, remoto) {
  const z = salaDe(e.x, e.y), n = J.camaleones.filter(k => !k.fuera && k !== e.cuerpo && (z ? salaDe(k.x, k.y) === z : lejos(k.x, k.y, e.x, e.y) < 300)).length;
  talFx({ k: 'contador', e, n: e.jugador ? n : -1, dur: 2.4 }); suenaEn('contador', e.x, e.y, e.jugador ? 1 : 0.7);
  if (e.jugador) avisa(n === 0 ? tr('Aquí no hay ningún colado') : n === 1 ? tr('Aquí hay 1 colado') : tr('Aquí hay {n} colados', { n }), n ? 'bueno' : 'aviso');
  if (e.bot && !remoto) talBotContador(e, n);
  return n;
}
function habDron(e, d, remoto) {
  const k = habOtro(d); if (!k) return;
  TALP.drones.push({ dueno: e, obj: k, x0: e.x, y0: e.y - 30, x: e.x, y: e.y - 30, alto: 0, fase: 'vuela', t: 0, zumbido: 0 });
  if (e.jugador) avisa(tr('Dron en camino…'), 'aviso');
  if (k.jugador) avisa(tr('¡Un dron viene a por ti! Tira la granada o aguanta quieto'), 'malo');
  play('dronSale');
}
function habSilbato(e, d, remoto) {
  talFx({ k: 'silbato', e, dur: 1.4 }); suenaEn('pito', e.x, e.y, 1.2); agachaMusica(1);
  TALP.pend.push({ t: 0.55, f: () => { for (const k of J.camaleones) if (!k.fuera && habMio(k)) { k.tSilbo = 0; silba(k, true); } } });
  if (!e.jugador) avisa(tr('{a} ha pitado: ¡todos los colados silban!', { a: e.nombre }), J.yo && J.yo.clase === 'camaleon' ? 'malo' : 'aviso');
  else avisa(tr('¡Priiiii! Todos los colados silban'), 'bueno');
}
function habUv(e, d, remoto) {
  e.uv = habDef('uv').dura; suenaEn('uv', e.x, e.y); if (e.jugador) avisa(tr('Linterna ultravioleta: la pintura de los colados brilla'), 'bueno');
}
function habCafe(e, d, remoto) {
  e.cafe = habDef('cafe').dura; suenaEn('cafe', e.x, e.y); talFx({ k: 'cafe', e, dur: 1.1 }); if (e.jugador) avisa(tr('¡Café doble! Corres más durante {n} s', { n: e.cafe }), 'bueno');
}
function habGato(e, d, remoto) {
  e.gato = habDef('gato').dura; if (e.jugador) { play('gato'); avisa(tr('Pasos de gato: los becarios bot no notan que andas ({n} s)', { n: e.gato }), 'bueno'); }
}
function habSenuelo(e, d, remoto) {
  talSenueloPon(e, d.id, d.x, d.y);
}
function habCambiazo(e, d, remoto) {
  const k = habOtro(d); if (!k || k.fuera) return;
  const pon = (x, nx, ny) => {
    if (x.jugador && TALLER.abierto) cierraTaller();
    x.x = nx; x.y = ny; x.vx = x.vy = 0; if (x.red) { x.red.x = nx; x.red.y = ny; }
    if (habMio(x)) { if (x.bot) { x.sitio = [nx, ny]; if (x.bot.estado === 'quieto' || x.congelado) { congela(x); x.hielo = 1; } } if (x.congelado || x.bot) mideCamuflaje(x); if (J.pvp && x.bot) rfpMandaPiel(x); }
  };
  talFx({ k: 'poof', x: d.x1, y: d.y1, dur: 0.8 }); talFx({ k: 'poof', x: d.x2, y: d.y2, dur: 0.8 }); talFx({ k: 'cambiazo', x1: d.x1, y1: d.y1, x2: d.x2, y2: d.y2, dur: 0.9 });
  // también os cambiáis la pintura (y la postura, que va con ella): cada uno se queda con la que casaba con su sitio nuevo (BALANCE: sin esto, los dos salían descamuflados)
  for (const c of ['piel', 'pctx', 'postura']) { const v = e[c]; e[c] = k[c]; k[c] = v; }
  const cv = e.camo; e.camo = k.camo; k.camo = cv;
  pon(e, d.x2, d.y2); pon(k, d.x1, d.y1);
  for (const h of J.cazadores) { const b = h.bot; if (!b || h.remoto || !b.sosp) continue; b.sosp.delete(e); b.sosp.delete(k); b.ojo.delete(e); b.ojo.delete(k); if (b.objetivo === e || b.objetivo === k) ronda(h); }      // los becarios de la máquina pierden la pista
  suenaEn('cambiazo', d.x1, d.y1); suenaEn('cambiazo', d.x2, d.y2, 0.6);
  if (e.jugador) { avisa(tr('¡Cambiazo! Ahora estás donde estaba {b}', { b: k.nombre }), 'bueno'); avanzaCamara(0, true); if (J.pvp) rfpMandaPiel(e); }
  if (k.jugador) { avisa(tr('¡{a} te ha hecho el cambiazo! Ahora estás en su sitio y con su pintura', { a: e.nombre }), 'malo'); avanzaCamara(0, true); if (J.pvp) rfpMandaPiel(k); }
}
function habDronx(e, d, remoto) {
  for (const dr of TALP.drones) if (dr.obj === habOtro(d) && (dr.fase === 'vuela' || dr.fase === 'barre')) talDronPierde(dr);
}
function habSenx(e, d, remoto) {
  talSenueloRompe(d.id, e, true);
}
const HAB_EFECTOS = { contador: habContador, dron: habDron, silbato: habSilbato, uv: habUv, cafe: habCafe, gato: habGato, senuelo: habSenuelo, cambiazo: habCambiazo, dronx: habDronx, senx: habSenx };
// lo que hace cada habilidad al usarse (y lo que hace en los demás navegadores cuando les llega por el PvP)
function habEfecto(e, id, d, remoto) {
  const efecto = HAB_EFECTOS[id];
  if (efecto && Object.hasOwn(HAB_EFECTOS, id)) return efecto(e, d, remoto);
}
const talFx = f => { f.t = 0; TALP.fx.push(f); };

/* ---------- cada fotograma ---------- */
function talentosAvanza(dt) {
  if (J.fase === 'titulo') return;
  for (const e of J.entes) {
    if (!e.hab) continue;
    talTemporizadores(e, dt); talRastroDeBecario(e, dt);
    if (J.fase === 'caza' && e.bot && !e.remoto && !e.fuera) talBotPiensa(e, dt);
  }
  talAvanzaTareas(dt);
  for (const dr of TALP.drones) talDronAvanza(dr, dt);
  TALP.drones = TALP.drones.filter(d => d.fase !== 'fin');
  for (const f of TALP.fx) f.t += dt;
  TALP.fx = TALP.fx.filter(f => f.t < f.dur);
  for (const s of TALP.senuelos) { s.t += dt; if (s.rota) s.rota += dt; }
  TALP.senuelos = TALP.senuelos.filter(s => !s.rota || s.rota < 1);
}
// lo que cuenta hacia atrás en cada becario con habilidad
function talTemporizadores(e, dt) {
  e.habEspera = Math.max(0, (e.habEspera || 0) - dt); e.uv = Math.max(0, (e.uv || 0) - dt); e.cafe = Math.max(0, (e.cafe || 0) - dt); e.gato = Math.max(0, (e.gato || 0) - dt); e.marcaDron = Math.max(0, (e.marcaDron || 0) - dt);
}
// el vapor del café y las huellas del gato, solo andando
function talRastroDeBecario(e, dt) {
  if (e.cafe > 0 && e.moviendo && Math.random() < dt * 9) TALP.fx.push({ k: 'vapor', x: e.x - e.mira * 10 + rand(-4, 4), y: e.y - 18 + rand(-6, 6), t: 0, dur: 0.6 });
  if (e.gato > 0 && e.moviendo && (e.tHuella = (e.tHuella || 0) - dt) <= 0) { e.tHuella = 0.32; TALP.fx.push({ k: 'huella', x: e.x + (e.anda % 2 > 1 ? 5 : -5), y: e.y - 2, a: Math.atan2(e.vy, e.vx), t: 0, dur: 1.2 }); }
}
// las tareas que esperaban su momento: se hacen al llegar a cero y se quitan
function talAvanzaTareas(dt) {
  for (let i = TALP.pend.length - 1; i >= 0; i--) { const p = TALP.pend[i]; p.t -= dt; if (p.t <= 0) { TALP.pend.splice(i, 1); p.f(); } }
}
// el dron: vuela (3,6 s) hasta encima del colado, barre (1,1 s) y lo marca. Si el colado se vuelve invisible mientras vuela o barre: señal perdida
function talDronAvanza(dr, dt) {
  const k = dr.obj; dr.t += dt;
  if ((dr.zumbido -= dt) <= 0 && dr.fase !== 'fin') { dr.zumbido = 0.22; suenaEn('dron', dr.x, dr.y, dr.fase === 'perdida' ? 0.5 : 1); }
  if ((dr.fase === 'vuela' || dr.fase === 'barre') && (k.fuera || invisible(k))) { talDronPierde(dr); if (J.pvp && !k.remoto && (k.jugador || RFP.soyHost)) rfpManda({ t: 'tl', h: 'dronx', s: dr.dueno.slot, o: k.slot }); return; }
  if (Object.hasOwn(TAL_DRON_FASE, dr.fase)) TAL_DRON_FASE[dr.fase](dr, k, dt);
}
// qué hace el dron en cada fase de su vuelo
const TAL_DRON_FASE = { vuela: talDronVuela, barre: talDronBarre, marca: talDronMarcado, vuelve: talDronVuelve, perdida: talDronVuelve };
function talDronVuela(dr, k) {
  const p = Math.min(1, dr.t / TALENTOS.dronVuela), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  dr.x = dr.x0 + (k.x - dr.x0) * e; dr.y = dr.y0 + (k.y - 30 - dr.y0) * e; dr.alto = Math.sin(p * Math.PI) * 60 + 34 * Math.min(1, p * 4);
  if (p >= 1) { dr.fase = 'barre'; dr.t = 0; play('dronBip'); }
}
function talDronBarre(dr, k) {
  dr.x = k.x + Math.sin(dr.t * 5) * 6; dr.y = k.y - 30; dr.alto = 34;
  if (dr.t >= TALENTOS.dronBarre) talDronMarca(dr);
}
function talDronMarcado(dr, k) {
  dr.x = k.x + Math.sin(dr.t * 2) * 10; dr.y = k.y - 30; dr.alto = 50 + Math.sin(dr.t * 3) * 3;
  if (dr.t >= habDef('dron').dura || k.fuera) { dr.fase = 'vuelve'; dr.t = 0; dr.x0 = dr.x; dr.y0 = dr.y; }
}
function talDronVuelve(dr, k, dt) {
  dr.alto += dt * (dr.fase === 'perdida' ? -30 : 90); dr.y -= dt * 60; if (dr.fase === 'perdida') dr.x += Math.sin(dr.t * 23) * 2;
  if (dr.t > 1.4) dr.fase = 'fin';
}
function talDronPierde(dr) {
  dr.fase = 'perdida'; dr.t = 0; play('senal');
  fxTexto(dr.x, dr.y - dr.alto - 20, tr('SEÑAL PERDIDA'), '#ff8a8a', 15);
  if (dr.dueno.jugador) avisa(tr('Señal perdida: el colado se ha esfumado'), 'malo');
  if (dr.obj.jugador) avisa(tr('¡Le has dado esquinazo al dron!'), 'bueno');
}
function talDronMarca(dr) {
  const k = dr.obj; dr.fase = 'marca'; dr.t = 0; k.marcaDron = habDef('dron').dura; play('dronMarca');
  if (J.yo && J.yo.clase === 'cazador') avisa(tr('El dron ha marcado a {b}', { b: k.nombre }), 'bueno');
  if (k.jugador) avisa(tr('¡El dron te ha marcado! Los becarios saben dónde estás'), 'malo');
  // los becarios de la máquina (los que lleva este navegador) van a mirar
  // el becario de la máquina más cercano (el dueño, si es un bot) va a mirar por la zona: sabe la sala, no el punto exacto (BALANCE: con todos y al punto, el dron era el doble de fuerte)
  const libres = J.cazadores.filter(h => h.bot && !h.remoto && !h.fuera && h.balas > 0 && !['apunta', 'fuera', 'sospecha'].includes(h.bot.estado));
  const h = libres.includes(dr.dueno) ? dr.dueno : libres.sort((a, c) => lejos(a.x, a.y, k.x, k.y) - lejos(c.x, c.y, k.x, k.y))[0];
  if (h) {
    const b = h.bot, a = rand(0, TAU), d = rand(30, 70), p = casillaCerca(k.x + Math.cos(a) * d, k.y + Math.sin(a) * d * 0.7);
    b.ignora.delete(k); if (p) b.destino = [p[0] * CEL + 10, p[1] * CEL + 14];
    if (p && ponRumbo(h, b.destino[0], b.destino[1])) { b.estado = 'investiga'; b.t = 0; b.atento = 1.4; h.marca = '?'; h.alerta = 0.5; }
  }
}

/* ---------- el señuelo pintado: una galleta falsa con tu pintura, quieta donde estabas ---------- */
function talSenueloPon(e, id, x, y) {
  if (TALP.senuelos.some(s => s.id === id)) return;
  const [piel, pctx] = lienzo(e.piel.width, e.piel.height); pctx.drawImage(e.piel, 0, 0);
  const s = Object.assign({}, e, { piel, pctx, x, y, hielo: 1, congelado: true, moviendo: false, movido: 0, tiembla: 0, fuera: false, invis: 0, bot: null, jugador: false, remoto: false, red: null, senuelo: true, talSen: id, id, t: 0, rota: 0, dueno2: e, nombre: e.nombre });
  delete s.cuerpo; TALP.senuelos.push(s);
  // los becarios de la máquina que ya sospechaban del colado miran al señuelo, que está justo donde él estaba (el colado aprovecha para irse)
  for (const h of J.cazadores) {
    const b = h.bot; if (!b || h.remoto || h.fuera || !b.sosp || !(b.objetivo === e || (b.sosp.get(e) || 0) > 0.3)) continue;
    b.sosp.set(e, 0); b.ignora.set(e, 5); (s.vistoPor = s.vistoPor || new Set()).add(h);
    if (b.estado === 'sospecha' || b.estado === 'apunta') sospecha(h, { senuelo: true, x, y, hielo: 1, nombre: tr('el señuelo de {b}', { b: e.nombre }), talSen: id });
  }
  talFx({ k: 'poof', x, y, dur: 0.7 }); suenaEn('senuelo', x, y);
  if (e.jugador) avisa(tr('Señuelo puesto. ¡Ahora vete a otro sitio!'), 'bueno');
}
// ¿hay un señuelo en ese punto? (para los disparos)
const talSenueloEn = (x, y, margen) => TALP.senuelos.find(s => !s.rota && dentroDeAlubia(s, x, y, margen)) || null;
function talSenueloRompe(id, por, remoto) {
  const s = TALP.senuelos.find(q => q.id === id); if (!s || s.rota) return;
  s.rota = 0.001; fxSalpica(s.x, s.y - 26, '#b45cff', 12); fxTexto(s.x, s.y - 70, tr('¡ERA UN SEÑUELO!'), '#e2b8ff', 16); suenaEn('senuelo', s.x, s.y);
  if (por && por.jugador) avisa(tr('¡Era un señuelo de {b}! Despido improcedente.', { b: s.nombre }), 'malo');
  else if (s.dueno2 && s.dueno2.jugador) avisa(tr('¡{a} ha despedido a tu señuelo!', { a: por ? por.nombre : '?' }), 'bueno');
  if (J.pvp && !remoto && por && por.bot && RFP.soyHost) rfpManda({ t: 'tl', h: 'senx', s: por.slot, id });
}
// un becario de la máquina «ve» un señuelo: pica casi siempre (es una galleta entera); no repite con el mismo
function talSenueloBot(e) {
  for (const s of TALP.senuelos) {
    if (s.rota || (s.vistoPor = s.vistoPor || new Set()).has(e) || lejos(e.x, e.y, s.x, s.y) < 50 || !veCazador(e, s.x, s.y - 8)) continue;
    s.vistoPor.add(e); if (Math.random() < 0.25) return null;
    return { senuelo: true, x: s.x, y: s.y, hielo: 1, nombre: tr('el señuelo de {b}', { b: s.nombre }), talSen: s.id };
  }
  return null;
}

/* ---------- los bots ---------- */
// cuándo un becario bot usa cada habilidad (b: su cerebro; az(p): con suerte, p veces por segundo)
const TAL_BOT_CAZADOR = {
  contador: (e, b) => b.estado === 'ronda' && b.sala && e.habSala !== b.sala && salaDe(e.x, e.y) === b.sala && (e.habSala = b.sala, true),
  dron: (e, b, az) => J.tFase > 18 && (b.estado === 'ronda' || b.estado === 'mira') && az(0.07),
  silbato: (e, b, az) => J.tFase > 22 && (b.estado === 'ronda' || b.estado === 'mira') && az(0.06),
  uv: (e, b, az) => (b.estado === 'sospecha' && b.objetivo && !b.objetivo.senuelo && az(1.2)) || (b.estado === 'mira' && J.tFase > 15 && az(0.12)),
  cafe: (e, b, az) => b.estado === 'investiga' && az(2),
};
function talBotPiensa(e, dt) {
  if (habPuede(e) || e.clase !== 'cazador') return;
  const b = e.bot;
  if (b.estado === 'espera' || b.estado === 'fuera') return;
  const cuando = Object.hasOwn(TAL_BOT_CAZADOR, e.hab) ? TAL_BOT_CAZADOR[e.hab] : null;
  if (cuando && cuando(e, b, p => Math.random() < dt * p)) habUsa(e);
}
// un colado bot con el señuelo pintado llena de garabatos su alrededor (con su tinta y su alcance, como lo haría una persona en el taller)
function talBotGarabatos(e) {
  const al = alcanceSen(e), cols = ['#ff4b5c', '#ffcb3d', '#39d5e8', '#7ee04a', '#b45cff', '#fff6ea'];
  for (let n = 0; n < 12 && e.tinta > 4; n++) {
    const a = rand(0, TAU), d = rand(al * 0.35, al * 0.95); let x = e.x + Math.cos(a) * d, y = e.y - 20 + Math.sin(a) * d * 0.8;
    if (celdaEn(x, y) !== SUELO) continue;
    const r = rand(3, 5.5), col = Math.random() < 0.5 ? tono(cuentagotas(x, y), rand(-0.35, 0.35)) : pick(cols);
    for (let k = 0; k < 7 && e.tinta > 0; k++) {
      const nx = x + rand(-26, 26), ny = y + rand(-18, 18), coste = senueloCoste(Math.hypot(nx - x, ny - y), r);
      if (lejos(e.x, e.y - 20, nx, ny) > al) break;
      e.tinta -= coste; senueloTraza(x, y, nx, ny, r, col, 'redondo');
      SEN.pend.push([Math.round(x), Math.round(y), Math.round(nx), Math.round(ny), r, col, 0]); x = nx; y = ny;
    }
  }
}
// el contador de un bot: si no hay nadie, se salta la sala; si hay alguien, la mira más a fondo y más atento
function talBotContador(e, n) {
  const b = e.bot; if (!b) return;
  if (!n) { b.puntos = []; b.camino = null; }
  else { b.puntos = puntosDe(b.sala, 3); b.camino = null; b.atento = 1.6; }
}
// un colado bot en apuros (lo llama botGranada en vez de tirar la granada, si lleva otra cosa): señuelo y a correr, pasos de gato y a correr, o el cambiazo
function habBotPeligro(e, dt) {
  if (Math.random() > dt * 3 || habPuede(e)) return false;
  const id = e.hab;
  if (id === 'senuelo') { if (!habUsa(e)) return false; huye(e); return true; }
  if (id === 'gato') { if (!habUsa(e)) return false; huye(e); return true; }
  if (id === 'cambiazo') return habUsa(e);
  return false;
}

/* ---------- el botón (y la tecla E) ---------- */
function accionHabilidad() {
  const yo = J.yo; if (!yo || !jugando() || !yo.hab) return;
  if (yo.hab === 'granada') { accionGranada(); return; }
  const no = habPuede(yo);
  if (no) { play('deny'); if (no !== 'no') pista(no, 1.6); return; }
  habUsa(yo); refrescaHab(true);
}
function talBotonCrea(id, dentro) {
  const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'accion hab'; b.hidden = true;
  b.innerHTML = '<canvas width="88" height="88"></canvas><b></b><span class="hab-usos"></span><kbd>E</kbd>';
  botonAccion(b, accionHabilidad); dentro.appendChild(b); return b;
}
// lo pinta refrescaHud: de colado va en la fila de botones, en el hueco de la granada; de becario, abajo a la derecha. Con su carga y sus usos
function habBotonVisible(yo, h) {
  return !!h && !h.pasiva && h.id !== 'granada' && (J.fase === 'caza' || J.fase === 'sala') && !yo.fuera && !TALLER.abierto && !(yo.clase === 'cazador' && (yo.balas <= 0 || espectando()));
}
// qué fracción del botón (0 a 1) queda por recargar: nada mientras la habilidad está en marcha
function habCarga(yo, h, activo) { return activo ? 0 : yo.habEspera > 0 && yo.habUsos > 0 ? yo.habEspera / (h.espera || 1) : 0; }
// lo que dice el botón: los segundos que le quedan a la que está en marcha, nada en la sala viva (no se gasta) o los usos que quedan
function habTextoUsos(yo, activo) {
  const seg = Math.ceil(Math.max(yo.uv, yo.cafe, yo.gato));
  return activo ? (seg > 0 ? seg + ' s' : '•••') : J.fase === 'sala' ? '' : '×' + yo.habUsos;
}
// el icono y el nombre del botón, que solo se repintan al cambiar de habilidad (o con `todo`)
function habBotonPinta(b, h) {
  TALP.boton = h.id; b.dataset.hab = h.id; b.querySelector('b').textContent = tr(TAL_CORTO[h.id] || h.n);
  const c = b.querySelector('canvas').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 88, 88); pintaHabIcono(c, 88, h.id);
  b.setAttribute('aria-label', tr(h.n));
}
function refrescaHab(todo) {
  const yo = J.yo, b1 = E('b-hab'), b2 = E('b-hab-b'); if (!b1) return;
  const h = yo && habDef(yo.hab), ver = !!yo && habBotonVisible(yo, h);
  const b = yo && yo.clase === 'cazador' ? b2 : b1, otro = b === b1 ? b2 : b1;
  if (!otro.hidden) otro.hidden = true;
  if (b.hidden === ver) b.hidden = !ver;
  if (!ver) { TALP.boton = ''; return; }
  if (TALP.boton !== h.id || todo) habBotonPinta(b, h);
  const activo = habActiva(yo) || TALP.drones.some(d => d.dueno === yo && d.fase !== 'fin'), carga = habCarga(yo, h, activo);
  b.style.setProperty('--carga', (carga * 360).toFixed(0) + 'deg');
  b.classList.toggle('gastada', yo.habUsos <= 0 && !activo); b.classList.toggle('activa', activo); b.classList.toggle('cargando', carga > 0);
  const u = b.querySelector('.hab-usos'), txt = habTextoUsos(yo, activo);
  if (u.textContent !== txt) u.textContent = txt;
}
const TAL_CORTO = { contador: 'CONTAR', dron: 'DRON', silbato: 'SILBATO', uv: 'UV', cafe: 'CAFÉ', senuelo: 'SEÑUELO', gato: 'GATO', cambiazo: 'CAMBIAZO' };
function preparaHab() { talBotonCrea('b-hab', E('acciones')); E('acciones').insertBefore(E('b-hab'), E('b-silbar')); talBotonCrea('b-hab-b', E('hud')); E('b-hab-b').classList.add('becario'); }

;
// Fans of Rouflage · LAS HABILIDADES EN EL PvP Y EL TUTORIAL (talentos): lo que lleva cada jugador ({ t: 'hb', b, c }, junto a la ropa), los efectos que llegan de
// los demás ({ t: 'tl', h, s, … }: los aplica habEfecto de talentos-partida.js), el aviso de qué llevan los rivales y el consejo de la primera vez con cada habilidad.
'use strict';

/* ---------- PvP: lo que lleva cada uno ---------- */
function talMandaHab() { if (J.pvp) rfpManda({ t: 'hb', b: talElegida('becario'), c: talElegida('colado') }); }
function talRecibe(sl, m) {
  if (m.t === 'hb') {
    sl.habs = { b: habDef(m.b) ? m.b : 'contador', c: habDef(m.c) ? m.c : 'granada' };
    const e = sl.ente; if (e && (J.fase === 'prep' || J.fase === 'sala') && talOn()) habPon(e, sl.habs[e.clase === 'cazador' ? 'b' : 'c']);
    return;
  }
  if (!talOn()) return;      // en una sala CLÁSICO (sin talentos) no vale ninguna
  const s = RFP.slots[m.s], e = s && s.ente; if (!e || !habDef(m.h) && m.h !== 'dronx' && m.h !== 'senx') return;
  if (!(m.de === m.s || (m.de === RFP.host && !s.humano) || m.h === 'dronx' || m.h === 'senx')) return;
  if (m.h !== 'dronx' && m.h !== 'senx') { e.habUsos = Math.max(0, (e.habUsos || 1) - 1); }
  habEfecto(e, m.h, m, true);
}
// al empezar la caza en el PvP: qué llevan los del otro bando (justo: todos saben a qué se enfrentan)
function talAvisaRivales() {
  if (!J.pvp || !J.yo || !talOn()) return;
  const rivales = J.entes.filter(e => e.clase !== J.yo.clase && e.hab && !e.dueno), n = {};
  for (const e of rivales) { const h = habDef(e.hab); n[tr(h.n)] = (n[tr(h.n)] || 0) + 1; }
  const l = Object.entries(n).map(([k, v]) => v > 1 ? k + ' ×' + v : k).join(', ');
  if (l) avisa((J.yo.clase === 'cazador' ? tr('Los colados llevan: {l}', { l }) : tr('Los becarios llevan: {l}', { l })), 'aviso');
}

/* ---------- el tutorial: la primera vez con cada habilidad, un consejo ---------- */
Object.assign(TUTO_TEXTOS, {
  'hab-contador': ['Tu habilidad: CONTAR. Úsala al entrar en una sala y sabrás cuántos colados hay dentro. Tienes dos.', 8],
  'hab-dron': ['Tu habilidad: DRON. Vuela hasta un colado y lo marca con su nombre. Si tira la granada antes de que llegue, se pierde la señal.', 9],
  'hab-silbato': ['Tu habilidad: SILBATO. Pita y todos los colados silban a la vez: fíjate bien en de dónde salen las ondas.', 8],
  'hab-uv': ['Tu habilidad: UV. Durante 5 segundos brilla la pintura de los colados que alumbres. Guárdala para cuando sospeches de algo.', 9],
  'hab-cafe': ['Tu habilidad: CAFÉ. Corres más durante 8 segundos: perfecto para llegar a un silbido antes de que se escondan.', 8],
  'hab-senuelo': ['Tu habilidad: SEÑUELO. Deja una galleta pintada como tú donde estás y vete a otro sitio: si un becario la despide, falla. Además, en el taller llegas más lejos con los garabatos.', 10],
  'hab-gato': ['Tu habilidad: GATO. Durante 10 segundos los becarios bot no notan que te mueves: para cambiar de escondite.', 8],
  'hab-cambiazo': ['Tu habilidad: CAMBIAZO. Te cambias de sitio con otro colado: úsala si un becario está a punto de pillarte.', 8],
  'hab-rapida': ['Llevas la pintura rápida mejorada: el botón RÁPIDA del taller te camufla mejor y recarga en 30 segundos.', 8],
});
// al empezar la caza: el consejo de tu habilidad (un poco después de los demás) y, en el PvP, qué llevan los rivales
function talentosCaza() {
  for (const e of J.camaleones) if (e.bot && !e.remoto && !e.fuera && e.hab === 'senuelo') talBotGarabatos(e);
  const yo = J.yo; if (!yo || !yo.hab) return;
  if (yo.hab !== 'granada' && yo.hab !== 'rapida') TALP.pend.push({ t: 5, f: () => { if (J.fase === 'caza' && !yo.fuera) tutoDi('hab-' + yo.hab); } });
  talAvisaRivales();
}

;
// Fans of Rouflage · LO QUE SE VE Y SE OYE DE LAS HABILIDADES (talentos-partida.js): el dron (hélices, luz roja, sombra en el suelo, el barrido y la diana con
// el nombre del marcado), el brillo ultravioleta, el contador, el pitido del silbato, el vapor del café, las huellas de gato, el humo del cambiazo y del señuelo.
// dibujo.js llama a talentosCosas (los señuelos van ordenados con los demás personajes), talentosPintaLuz (sobre la oscuridad) y talentosPinta (encima de todo).
'use strict';

Object.assign(SFX, {
  // el contador de mano: clic-clic y una campanita
  contador: (v = 1, out = master) => { ruidoEn(out, 0.03, 0.18 * v, 4200, 'highpass'); ruidoEn(out, 0.03, 0.18 * v, 4200, 'highpass', 0.11); tonoEn(out, 1568, 1568, 0.2, 'sine', 0.08 * v, 0.24); tonoEn(out, 2093, 2093, 0.25, 'sine', 0.06 * v, 0.3); },
  // el dron: el zumbido de las hélices (se repite mientras vuela), el despegue, el bip de que ha llegado y el de marcar
  dron: (v = 1, out = master) => { tonoEn(out, 196, 205, 0.24, 'sawtooth', 0.025 * v); tonoEn(out, 392, 400, 0.24, 'square', 0.012 * v); ruidoEn(out, 0.22, 0.02 * v, 900, 'bandpass'); },
  dronSale: () => { tone(160, 420, 0.5, 'sawtooth', 0.05); noise(0.4, 0.06, 1200, 'bandpass'); },
  dronBip: () => { tone(1320, 1320, 0.07, 'square', 0.05); tone(1320, 1320, 0.07, 'square', 0.05, 0.12); },
  dronMarca: () => { [880, 1175, 1568].forEach((f, i) => tone(f, f, 0.1, 'square', 0.06, i * 0.09)); },
  senal: () => { noise(0.5, 0.12, 2400, 'bandpass'); tone(700, 120, 0.5, 'sawtooth', 0.05); },
  // el silbato del jefe: un pitido de árbitro con su trino
  pito: (v = 1, out = master) => { for (let i = 0; i < 9; i++) tonoEn(out, i % 2 ? 2650 : 2850, i % 2 ? 2600 : 2900, 0.07, 'square', 0.05 * v, i * 0.06); tonoEn(out, 2800, 2750, 0.35, 'sine', 0.1 * v, 0.56); },
  // la linterna ultravioleta: un zumbido que sube
  uv: (v = 1, out = master) => { tonoEn(out, 110, 440, 0.45, 'sawtooth', 0.04 * v); tonoEn(out, 880, 1760, 0.4, 'sine', 0.05 * v, 0.05); },
  // el café: sorbo y arrancada
  cafe: (v = 1, out = master) => { ruidoEn(out, 0.25, 0.1 * v, 700, 'bandpass'); tonoEn(out, 300, 900, 0.3, 'triangle', 0.07 * v, 0.22); },
  gato: () => { tone(700, 1100, 0.12, 'sine', 0.06); tone(1100, 620, 0.22, 'sine', 0.05, 0.12); },
  senuelo: (v = 1, out = master) => { ruidoEn(out, 0.2, 0.14 * v, 1400, 'bandpass'); tonoEn(out, 520, 260, 0.2, 'triangle', 0.07 * v); tonoEn(out, 990, 1320, 0.1, 'sine', 0.05 * v, 0.12); },
  cambiazo: (v = 1, out = master) => { tonoEn(out, 300, 1200, 0.22, 'sine', 0.08 * v); tonoEn(out, 1200, 300, 0.22, 'sine', 0.07 * v, 0.2); ruidoEn(out, 0.3, 0.06 * v, 2000, 'bandpass'); },
});
Object.assign(THROTTLE, { dron: 180 });
const UV_COL = '#c77dff';

function talentosCosas(cosas, x0, y0, vw, vh) { for (const s of TALP.senuelos) if (!s.rota && s.x > x0 - 60 && s.x < x0 + vw + 60 && s.y > y0 - 20 && s.y < y0 + vh + 90) cosas.push(s); }

// sobre la oscuridad: la luz ultravioleta (el haz morado) y el brillo de la pintura de los colados que alumbra
function talentosPintaLuz(c, t) {
  for (const h of J.cazadores) {
    if (!(h.uv > 0) || !conLuz(h)) continue;
    const pts = abanico(h, []), a = Math.min(1, h.uv / 0.4, (habDef('uv').dura - h.uv) / 0.25 + 0.2);
    c.save(); c.globalAlpha = 0.22 * a; c.fillStyle = UV_COL; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) c.lineTo(pts[k], pts[k + 1]); c.closePath(); c.fill();
    c.globalAlpha = 0.6 * a; c.strokeStyle = '#e9c8ff'; c.lineWidth = 2; c.setLineDash([4, 5]); c.lineDashOffset = -t * 30; c.stroke(); c.restore();
    for (const k of J.camaleones) {
      if (k.fuera || invisible(k) || k === h.cuerpo || !veCazador(h, k.x, k.y - 20)) continue;
      const p = postura(k, t), pulso = 0.75 + 0.25 * Math.sin(t * 9 + k.semilla);
      c.save(); c.translate(Math.round(k.x), Math.round(k.y));
      c.globalAlpha = a * pulso; c.shadowColor = UV_COL; c.shadowBlur = 18; c.beginPath(); trazaAlubia(c, p); c.lineWidth = 4; c.strokeStyle = '#d9a6ff'; c.lineJoin = 'round'; c.stroke();
      c.shadowBlur = 0; c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.55 * a * pulso; pielConPostura(c, k, p);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.5 * a; c.beginPath(); trazaAlubia(c, p); c.lineWidth = 1.6; c.strokeStyle = '#fff'; c.stroke();
      c.restore();
    }
  }
}

// el dron, de lado, a cierta altura sobre su sombra
function pintaDron(c, d, t) {
  const x = d.x, y = d.y - d.alto, rota = t * 40, perdido = d.fase === 'perdida', a = d.fase === 'vuelve' || perdido ? Math.max(0, 1 - d.t / 1.4) : 1;
  c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(16,8,30,.35)'; c.beginPath(); c.ellipse(d.x, d.y + 8, 18 - Math.min(8, d.alto / 12), 5, 0, 0, TAU); c.fill();
  if (d.fase === 'barre') {      // el barrido: un cono rojo que va y viene
    const g = c.createLinearGradient(x, y, x, d.y + 10); g.addColorStop(0, 'rgba(255,70,90,.55)'); g.addColorStop(1, 'rgba(255,70,90,.05)');
    const w = 26 + Math.sin(t * 12) * 8; c.fillStyle = g; c.beginPath(); c.moveTo(x - 4, y + 6); c.lineTo(x + 4, y + 6); c.lineTo(x + w, d.y + 12); c.lineTo(x - w, d.y + 12); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,140,150,.9)'; c.lineWidth = 2; const by = y + 6 + ((t * 2.4) % 1) * (d.y + 6 - y); c.beginPath(); c.moveTo(x - 6 - (by - y) * 0.45, by); c.lineTo(x + 6 + (by - y) * 0.45, by); c.stroke();
  }
  c.translate(x, y); if (perdido) c.rotate(Math.sin(d.t * 18) * 0.25); else c.rotate(Math.sin(t * 3) * 0.06);
  c.lineJoin = 'round'; c.lineCap = 'round';
  for (const s of [-1, 1]) {      // brazos y hélices
    c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(s * 6, 0); c.lineTo(s * 17, -6); c.stroke(); c.strokeStyle = '#5d6a8a'; c.lineWidth = 2.6; c.stroke();
    c.fillStyle = OL; c.fillRect(s * 17 - 2, -10, 4, 5);
    const ab = Math.abs(Math.cos(rota + s)) * 11 + 3;
    c.beginPath(); c.ellipse(s * 17, -10, ab, 2.6, 0, 0, TAU); c.fillStyle = 'rgba(225,238,255,.85)'; c.fill(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke();
    c.beginPath(); c.ellipse(s * 17, -10, 13, 3.2, 0, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.stroke();
  }
  c.beginPath(); c.roundRect(-11, -6, 22, 13, 6); c.fillStyle = '#f4f1fa'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(-7, -3); c.lineTo(3, -3); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke();
  c.beginPath(); c.arc(0, 2, 4, 0, TAU); c.fillStyle = OL; c.fill(); c.beginPath(); c.arc(0, 2, 2.2, 0, TAU); c.fillStyle = perdido ? '#555' : d.fase === 'marca' || d.fase === 'barre' ? '#ff4b5c' : '#39d5e8'; c.fill();
  const luz = Math.sin(t * 10) > 0 && !perdido;
  c.beginPath(); c.arc(8, -2, 2, 0, TAU); c.fillStyle = luz ? '#ff4b5c' : '#7a2030'; c.fill();
  if (luz) { c.globalAlpha = a * 0.4; c.beginPath(); c.arc(8, -2, 6, 0, TAU); c.fillStyle = '#ff4b5c'; c.fill(); c.globalAlpha = a; }
  c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-6, 7); c.lineTo(-8, 12); c.moveTo(6, 7); c.lineTo(8, 12); c.stroke();
  if (perdido) for (let i = 0; i < 3; i++) { const ax = Math.sin(t * 31 + i * 2) * 14, ay = -16 - i * 5; c.strokeStyle = '#ffe07a'; c.lineWidth = 2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + 3, ay - 4); c.lineTo(ax - 1, ay - 6); c.stroke(); }
  c.restore();
}
// la diana del dron sobre el colado marcado (la ven los becarios, los fantasmas y el propio marcado), con su nombre
function pintaMarcaDron(c, k, t) {
  const ve = !J.yo || J.yo.clase === 'cazador' || k === J.yo || espectando(); if (!ve) return;
  const a = Math.min(1, k.marcaDron / 0.5), x = k.x, y = k.y - 26, r = 30 + Math.sin(t * 8) * 3;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(t * 1.4);
  c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
  c.strokeStyle = '#ff4b5c'; c.lineWidth = 3; c.setLineDash([10, 7]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.setLineDash([]);
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(r - 8, 0); c.lineTo(r + 8, 0); c.stroke(); c.strokeStyle = '#ff4b5c'; c.lineWidth = 3; c.stroke(); }
  c.restore();
  c.save(); c.globalAlpha = a; rotulo(c, k.nombre, x, y + r + 16, 13, '#ff8a96', OL); c.restore();      // debajo: encima está el dron
}
function talentosPinta(c, t) {
  for (const k of J.camaleones) if (k.marcaDron > 0 && !k.fuera) pintaMarcaDron(c, k, t);
  for (const s of TALP.senuelos) {      // tu señuelo: solo tú ves dónde está (contorno de puntos y su cartelito), como el fantasma de la granada
    if (s.rota || s.dueno2 !== J.yo) continue;
    c.save(); c.translate(s.x, s.y); c.beginPath(); trazaAlubia(c, postura(s, t)); c.setLineDash([4, 4]); c.lineDashOffset = -t * 12; c.lineWidth = 2; c.strokeStyle = 'rgba(226,184,255,.9)'; c.stroke(); c.restore();
    rotulo(c, tr('TU SEÑUELO'), s.x, s.y - 72, 11, '#e2b8ff', OL);
  }
  for (const d of TALP.drones) pintaDron(c, d, t);
  for (const f of TALP.fx) {
    const p = f.t / f.dur, e = f.e;
    c.save();
    if (Object.hasOwn(TAL_FX, f.k) && (e || !TAL_FX_CON_ENTE.has(f.k))) TAL_FX[f.k](c, f, p, e);
    c.restore();
  }
}
// los efectos sueltos de los talentos: cada uno se pinta con su progreso p (0 a 1); los tres primeros cuelgan de un personaje (e) y sin él no se pintan
const TAL_FX_CON_ENTE = new Set(['contador', 'silbato', 'cafe']);
const TAL_FX = { contador: talFxContador, silbato: talFxSilbato, cafe: talFxCafe, vapor: talFxVapor, huella: talFxHuella, poof: talFxPoof, cambiazo: talFxCambiazo };
// el contador de mano sobre la cabeza, con el número (solo lo ve quien lo usa)
function talFxContador(c, f, p, e) {
  const sube = Math.min(1, p * 6), y = e.y - 58 - sube * 8, s = 1.35 * (0.6 + 0.4 * Math.min(1, p * 5) + (p < 0.2 ? Math.sin(p * 30) * 0.08 : 0));
  c.globalAlpha = Math.min(1, (1 - p) * 4); c.translate(e.x + 34, y); c.scale(s, s);
  c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fillStyle = OL; c.fill(); c.beginPath(); c.arc(0, -1.5, 15, 0, TAU); c.fillStyle = '#9fb3d6'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.roundRect(-11, -9, 22, 14, 3); c.fillStyle = '#20283c'; c.fill();
  c.fillStyle = '#7ee04a'; c.font = '400 13px ' + LETRA_GORDA; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.n >= 0 ? String(Math.min(f.n, Math.floor(p * 14))).padStart(2, '0') : '??', 0, -1.5);
  c.beginPath(); c.roundRect(6, -22, 8, 7, 2); c.fillStyle = '#ff4b5c'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = OL; c.stroke();
}
// el pitido: aros amarillos y «¡PRIII!»
function talFxSilbato(c, f, p, e) {
  for (let i = 0; i < 3; i++) { const q = Math.max(0, Math.min(1, p * 1.6 - i * 0.22)); if (!q || q >= 1) continue; c.globalAlpha = 1 - q; c.beginPath(); c.arc(e.x, e.y - 40, 20 + q * 140, 0, TAU); c.lineWidth = 5 * (1 - q) + 1; c.strokeStyle = '#ffcb3d'; c.stroke(); }
  c.globalAlpha = Math.min(1, (1 - p) * 3); rotulo(c, tr('¡PRIII!'), e.x, e.y - 86 - p * 14, 18, '#ffcb3d', OL);
}
function talFxCafe(c, f, p, e) { c.globalAlpha = 1 - p; rotulo(c, tr('¡CAFÉ!'), e.x, e.y - 80 - p * 20, 15, '#ffd9a8', OL); }
function talFxVapor(c, f, p) { c.globalAlpha = (1 - p) * 0.7; c.fillStyle = '#fff6ea'; c.beginPath(); c.arc(f.x, f.y - p * 14, 3 + p * 6, 0, TAU); c.fill(); }
// huellas de gato que se borran
function talFxHuella(c, f, p) {
  c.globalAlpha = Math.min(1, (1 - p) * 1.6) * 0.8; c.translate(f.x, f.y); c.rotate(f.a + Math.PI / 2); c.scale(1.7, 1.7); c.shadowColor = 'rgba(32,16,44,.8)'; c.shadowOffsetY = 1; c.fillStyle = '#ffb3d1';
  c.beginPath(); c.ellipse(0, 2, 3.4, 2.8, 0, 0, TAU); c.fill(); for (const [x, y] of [[-3.6, -2.5], [-1.2, -4.4], [1.2, -4.4], [3.6, -2.5]]) { c.beginPath(); c.arc(x, y, 1.2, 0, TAU); c.fill(); }
}
// la nube de pintura del cambiazo y del señuelo
function talFxPoof(c, f, p) {
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = 10 + p * 30; c.globalAlpha = (1 - p) * 0.85; c.fillStyle = ['#fff6ea', '#e2b8ff', '#bdeeff'][i % 3]; c.beginPath(); c.arc(f.x + Math.cos(a) * d, f.y - 26 + Math.sin(a) * d * 0.7, 9 * (1 - p * 0.5), 0, TAU); c.fill(); }
}
// un arco de chispas de un sitio al otro
function talFxCambiazo(c, f, p) {
  c.globalAlpha = 1 - p; c.strokeStyle = '#ffcb3d'; c.lineWidth = 3; c.setLineDash([6, 6]); c.lineDashOffset = -f.t * 60;
  const mx = (f.x1 + f.x2) / 2, my = Math.min(f.y1, f.y2) - 80; c.beginPath(); c.moveTo(f.x1, f.y1 - 30); c.quadraticCurveTo(mx, my, f.x2, f.y2 - 30); c.stroke();
}

;
// Fans of Rouflage · LOS TALENTOS AL ACABAR: la experiencia de la partida para el papel que jugaste (talPuntos, talentos-datos.js), que se guarda en la partida
// local o, con cuenta, la sube el servidor (rf_talento_xp, servidor/61-rouflage-talentos.sql). En la pantalla del final, debajo del pase, un tubo pequeño
// del color del papel se llena (con el mismo dibujo que el del pase: tuboPinta) y, si sube de nivel, sale «¡Becario nivel 4!» con la habilidad nueva.
'use strict';

const TALF = { r: null, raf: 0, ultimo: 0, F: null, v: 0, meta: 0, espera: 0, nivel: 1 };
const TALF_SIN = /Could not find|HTTP 404|PGRST202/i;

// lo llama termina (partida.js), después de economiaPartida
function talentosFin(r) {
  const yo = J.yo; if (!yo || yo.dueno || !r) return;
  const { papel, xp } = talPuntos(r, yo), xpA = talXp(papel), nvA = talNivelDe(xpA), nvB = talNivelDe(xpA + xp);
  r.tal = { papel, xpA, xp, nvA, nvB, nuevas: habsDe(papel).filter(h => h.nv > nvA && h.nv <= nvB) };
  r.filas.push([papel === 'becario' ? tr('Nivel de becario') : tr('Nivel de colado'), tr('nivel {n}', { n: nvB }) + ' (+' + xp + ' XP)']);
  const local = () => { const t = talEstado(); t.xp[papel] = (+t.xp[papel] || 0) + xp; if (TAL.srv) TAL.srv[papel] += xp; guardaPartida(); talentosTitulos(); };
  if (RFS.activo()) {
    if (TAL.srv) TAL.srv[papel] = xpA + xp;      // lo previsto, hasta que conteste
    RFS.llama('rf_talento_xp', { p_papel: papel, p_puntos: xp }).then(() => talentosTitulos()).catch(e => { if (TAL.srv) TAL.srv[papel] = xpA; local(); if (!TALF_SIN.test(String((e && e.message) || e))) console.warn('[talentos]', e); });
  } else local();
  if (r.tal.nuevas.length) {      // sin el final a la vista (o en el PvP), también como aviso
    const h = r.tal.nuevas[r.tal.nuevas.length - 1];
    setTimeout(() => { if (E('p-fin').hidden) avisa((papel === 'becario' ? tr('¡Becario nivel {n}!', { n: nvB }) : tr('¡Colado nivel {n}!', { n: nvB })) + ' ' + (h.titulo ? tr('Nuevo título: {h}', { h: tr(h.n) }) : tr('Nueva habilidad: {h}', { h: tr(h.n) })), 'bueno'); }, 3600);
  }
}

/* ---------- en la pantalla del final ---------- */
function talFinCaja() {
  let caja = E('fin-tal'); if (caja) return caja;
  caja = document.createElement('div'); caja.className = 'fin-tal'; caja.id = 'fin-tal';
  caja.innerHTML = '<div class="ft-cab"><span class="ft-papel" id="ft-papel"></span><b id="ft-xp"></b></div><div class="ft-tubo"><canvas id="ft-tubo" aria-hidden="true"></canvas></div><div class="ft-nueva" id="ft-nueva" hidden></div>';
  (E('fin-pase') || E('fin-estrellas')).after(caja);
  return caja;
}
function talFinMuestra(r) {
  const caja = talFinCaja(); cancelAnimationFrame(TALF.raf); TALF.raf = 0;
  caja.hidden = !(r && r.tal); if (caja.hidden) return;
  const T = r.tal; caja.dataset.papel = T.papel;
  Object.assign(TALF, { r, v: T.xpA, meta: T.xpA + T.xp, nivel: T.nvA, espera: 1.3 });
  TALF.F = { t: 0, frac: 0, fase: 'espera', nivel: T.nvA, lleno: T.nvA >= TALENTOS.max, cols: TAL_COL[T.papel], burbujas: [], parts: [], flash: 0, R: 15, th: 22, vacia: 0, fiesta: 0 };
  E('ft-xp').textContent = '+' + T.xp + ' XP'; E('ft-nueva').hidden = true; E('ft-nueva').innerHTML = '';
  talFinTexto();
  TALF.ultimo = performance.now(); TALF.raf = requestAnimationFrame(talFinFotograma);
}
function talFinTexto() { E('ft-papel').textContent = (TALF.r.tal.papel === 'becario' ? tr('BECARIO') : tr('COLADO')) + ' · ' + tr('NIVEL {n}', { n: TALF.nivel }); }
const talFrac = v => { const n = TALF.nivel; if (n >= TALENTOS.max) return 1; const a = TALENTOS.acum[n], b = TALENTOS.acum[n + 1]; return Math.max(0, Math.min(1, (v - a) / (b - a))); };
function talFinFotograma(now) {
  const F = TALF.F, caja = E('fin-tal');
  if (E('p-fin').hidden || !caja || caja.hidden) { TALF.raf = 0; return; }
  const dt = Math.min(0.05, (now - TALF.ultimo) / 1000); TALF.ultimo = now; F.t += dt;
  if (F.fase === 'espera') { TALF.espera -= dt; F.frac = talFrac(TALF.v); if (TALF.espera <= 0) F.fase = 'llena'; }
  else if (F.fase === 'llena') {
    const tope = TALF.nivel >= TALENTOS.max ? TALF.v : Math.min(TALF.meta, TALENTOS.acum[TALF.nivel + 1]);
    TALF.v = Math.min(tope, TALF.v + Math.max(dt * 30, (tope - TALF.v) * dt * 3.2)); F.frac = talFrac(TALF.v);
    if (TALF.v >= tope - 0.5) { TALF.v = tope; if (TALF.nivel < TALENTOS.max && TALF.v >= TALENTOS.acum[TALF.nivel + 1]) talFinSube(); else F.fase = 'fin'; }
  } else if (F.fase === 'fiesta') { F.frac = 1; F.fiesta -= dt; if (F.fiesta <= 0) { F.fase = 'vacia'; F.vacia = 0.4; } }
  else if (F.fase === 'vacia') { F.vacia -= dt; F.frac = Math.max(0, F.vacia / 0.4); if (F.vacia <= 0) { TALF.nivel++; F.nivel = TALF.nivel; F.lleno = TALF.nivel >= TALENTOS.max; F.burbujas = []; F.fase = 'llena'; talFinTexto(); } }
  tuboPinta(E('ft-tubo'), F, dt);
  TALF.raf = requestAnimationFrame(talFinFotograma);
}
// sube de nivel: destello y chispas en el tubo pequeño, y la tarjeta de lo nuevo
function talFinSube() {
  const F = TALF.F, T = TALF.r.tal, n = TALF.nivel + 1;
  F.fase = 'fiesta'; F.fiesta = 1.2; F.flash = 1; play('levelup'); vibra(20);
  const L = finMedidas(F);
  for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 60 + Math.random() * 160; F.parts.push({ x: L.x0 + Math.random() * (L.x1 - L.x0), y: L.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, vida: 0.6 + Math.random() * 0.6, max: 1.2, s: 2 + Math.random() * 3, col: F.cols[i % F.cols.length], tipo: i % 3 ? 'confeti' : 'estrella', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 }); }
  const h = T.nuevas.find(x => x.nv === n), caja = E('ft-nueva');
  if (!h) return;
  caja.innerHTML = '';
  const k = arLienzo(40, 40); arPinta(k, (c, w) => pintaInsignia(c, w, 'tal_' + h.id, h.titulo ? 'oro' : T.papel, 'lista')); caja.appendChild(k);
  const tx = elem('div', 'ft-nueva-t');
  tx.appendChild(elem('b', 'ol', T.papel === 'becario' ? tr('¡Becario nivel {n}!', { n }) : tr('¡Colado nivel {n}!', { n })));
  tx.appendChild(elem('span', '', (h.titulo ? tr('Nuevo título: {h}', { h: tr(h.n) }) : tr('Nueva habilidad: {h}', { h: tr(h.n) }))));
  caja.appendChild(tx); caja.hidden = false; caja.classList.remove('entra'); void caja.offsetWidth; caja.classList.add('entra');
  setTimeout(() => play('crown'), 200);
}

;
// Fans of Rouflage · LA ECONOMÍA: lo que se gana jugando y en qué se gasta. Va con el armario: solo en la alfa y en desarrollo (armarioVisible).
// - GOTAS de pintura (gratis): el premio diario (diario.js) y cada partida: 10 (+5 si ganas), el doble en BUSCAR PARTIDA (no en las salas con
//   amigos ni contra bots, que se pueden llenar de bots a voluntad), con un tope al día (300 desde el 24-10-2026, decidido por Daniel; antes 150).
// - PASE DE TEMPORADA: experiencia por partida (100, +50 si ganas, ×1,5 en BUSCAR PARTIDA); cada 1000 es un nivel, hasta el 40 (unas 8 partidas por
//   nivel). Al subir, las cosas del armario marcadas «Pase gratis · nv N» son tuyas; las «Pase premium · nv N», si tienes el premium
//   (se compra con Acciones). El pase gratis da además 50 Acciones en algunos niveles (300 en total) y el premium otras 300 en los suyos
//   (purpPremium): gratis + premium = 600, el precio del siguiente. Quien lo completa tiene el siguiente pagado, como en Rumble (PLAN-MONEDAS.md, el pase en bucle).
// - ACCIONES: la moneda de la tienda del armario (cosméticos y pase premium). Se canjean por Gotas en la TIENDA (tienda.js), se compran por euros (de momento de prueba, sin cobrar) y salen también del pase (la pista gratis y la premium).
//   El flujo: se juega, se ganan Gotas, las Gotas se cambian por Acciones y las Acciones compran cosméticos y el pase premium.
// En el armario, lo que se vende lleva un botón COMPRAR que abre la ventana de confirmar (armario-compra.js): se paga con Gotas o con Acciones, a elegir. Todo se guarda en la partida: SAVE.gotas, SAVE.acciones,
// SAVE.pase = { xp, premium, purp: [niveles cobrados] } y SAVE.eco = { dia, gotasHoy }.
'use strict';

const ECO = { gotas: 10, gotasGanar: 5, linea: 2, topeDia: 300, xp: 100, xpGanar: 50, xpLinea: 1.5, xpNivel: 1000, niveles: 40, premium: 600,
  purpGratis: { 10: 50, 20: 50, 30: 50 },
  purpPremium: { 16: 50, 32: 50, 40: 50 } };   // desde el 23-10-2026: 150 + 150 = 300, la mitad del premium (600). Antes devolvía 830 y quien lo compraba una vez no pagaba nunca más

function ecoEstado() {
  if (typeof SAVE.gotas !== 'number') SAVE.gotas = 0;
  if (typeof SAVE.acciones !== 'number') SAVE.acciones = 0;
  if (!SAVE.pase) SAVE.pase = { xp: 0, premium: false, purp: [] };
  if (!SAVE.eco) SAVE.eco = { dia: '', gotasHoy: 0 };
  return SAVE.pase;
}
const paseNivel = () => Math.min(ECO.niveles, 1 + Math.floor(ecoEstado().xp / ECO.xpNivel));
// las cosas del pase: [{ cat, it, nv, premium }]
function paseCosas() {
  const out = [];
  for (const c of CATALOGO_AR) for (const it of c.items) {
    if (it.de !== 'gratis' && it.de !== 'premium') continue;
    const m = /nv (\d+)/.exec(String(it.txt)); if (m) out.push({ cat: c.id, it, nv: +m[1], premium: it.de === 'premium' });
  }
  return out.sort((a, b) => a.nv - b.nv);
}
// da todo lo que toca hasta el nivel actual (se puede llamar siempre: no repite nada). Devuelve lo nuevo, en texto
// LOS HUECOS DEL PASE: los niveles sin cosmético ni Acciones no se quedan vacíos (como el oro del pase de Rumble): en la pista gratis dan
// Gotas y en la PREMIUM dan Acciones (lo mismo que antes en Gotas, al cambio de la tienda: 100 Gotas = 20 Acciones, y el nivel 1 da algo nada
// más comprarla). Se calcula del catálogo al cargar y queda en ECO (gotasGratis: { nivel: Gotas } y accionesPremium: { nivel: Acciones }), así
// herramientas/rouflage/rouflage_datos.js se lo pasa igual al servidor (servidor/56-*.sql y 65-*.sql). Un hueco premium se cobra una sola vez (SAVE.pase.purpGP):
// quien ya lo cobró en Gotas con la versión de antes no cobra además sus Acciones.
ECO.gotasHueco = { gratis: 50 };      // la pista gratis da Gotas; la premium, NUNCA (lo pagado con dinero no da la moneda del gachapón: 25-10-2026, decidido por Daniel)
ECO.accionesHueco = { premium: 10, premiumNv1: 50 };      // los huecos premium dan 10 Acciones (lo que eran 150 Gotas al canje de 20 = 1, redondeado) y el nivel 1, 50 de bienvenida
(() => {
  const cosas = paseCosas(), hay = (n, premium) => cosas.some(c => c.nv === n && c.premium === premium);
  ECO.gotasGratis = {}; ECO.accionesPremium = {}; ECO.gotasPremium = {};
  for (let n = 1; n <= ECO.niveles; n++) {
    if (!hay(n, false) && !ECO.purpGratis[n]) ECO.gotasGratis[n] = ECO.gotasHueco.gratis;
    if (!hay(n, true) && !ECO.purpPremium[n] && (n === 1 ? ECO.accionesHueco.premiumNv1 : ECO.accionesHueco.premium)) ECO.accionesPremium[n] = n === 1 ? ECO.accionesHueco.premiumNv1 : ECO.accionesHueco.premium;
  }
})();
// lo que da el pase si ya tienes la pieza (no debería pasar: lo del pase no se vende ni sale en el gachapón mientras dura, pero por si acaso):
// las mismas Gotas que una repetida del gachapón de su rareza. SAVE.pase.dadas = las piezas del pase ya resueltas (dadas o pagadas)
const paseRepetida = it => (GACHA.repetida && GACHA.repetida[it.r]) || 0;
// las piezas del pase que ya tocan (hasta el nivel; las premium solo con el premium) y, si ya la tenías, sus Gotas
function paseRepartePiezas(p, a, nv, nuevo) {
  for (const { cat, it, nv: n, premium } of paseCosas()) {
    if (n > nv || (premium && !p.premium)) continue;
    const k = cat + ':' + it.id; if (p.dadas.includes(k)) continue;
    p.dadas.push(k);
    if (!a.tengo.includes(k)) { a.tengo.push(k); nuevo.push(tr(it.n)); }
    else if (paseRepetida(it)) { SAVE.gotas += paseRepetida(it); nuevo.push(tr('{n} Gotas', { n: paseRepetida(it) }) + ' (' + tr(it.n) + ')'); }
  }
}
// los huecos del pase sin pieza: Acciones y Gotas por nivel, gratis y premium, cada uno una sola vez
function paseReparteHuecos(p, nv, nuevo) {
  for (const n in ECO.purpGratis) if (+n <= nv && !p.purp.includes(+n)) { p.purp.push(+n); SAVE.acciones += ECO.purpGratis[n]; nuevo.push(tr('{n} Acciones', { n: ECO.purpGratis[n] })); }
  p.purpG = p.purpG || []; for (const n in ECO.gotasGratis) if (+n <= nv && !p.purpG.includes(+n)) { p.purpG.push(+n); SAVE.gotas += ECO.gotasGratis[n]; nuevo.push(tr('{n} Gotas', { n: ECO.gotasGratis[n] })); }
  if (p.premium) { p.purpGP = p.purpGP || []; for (const n in ECO.accionesPremium) if (+n <= nv && !p.purpGP.includes(+n)) { p.purpGP.push(+n); SAVE.acciones += ECO.accionesPremium[n]; nuevo.push(tr('{n} Acciones (premium)', { n: ECO.accionesPremium[n] })); }
    for (const n in ECO.gotasPremium) if (+n <= nv && !p.purpGP.includes(+n)) { p.purpGP.push(+n); SAVE.gotas += ECO.gotasPremium[n]; nuevo.push(tr('{n} Gotas', { n: ECO.gotasPremium[n] })); } }
  if (p.premium) { p.purpP = p.purpP || []; for (const n in ECO.purpPremium) if (+n <= nv && !p.purpP.includes(+n)) { p.purpP.push(+n); SAVE.acciones += ECO.purpPremium[n]; nuevo.push(tr('{n} Acciones (premium)', { n: ECO.purpPremium[n] })); } }
}
function paseReparte() {
  if (RFS.activo()) return [];      // con servidor lo reparte él (servidor.js)
  const p = ecoEstado(), a = armarioEstado(), nv = paseNivel(), nuevo = [];
  if (!Array.isArray(p.dadas)) p.dadas = paseCosas().map(c => c.cat + ':' + c.it.id).filter(k => a.tengo.includes(k));      // las de antes de apuntarlas: ya estaban dadas
  paseRepartePiezas(p, a, nv, nuevo); paseReparteHuecos(p, nv, nuevo);
  return nuevo;
}

// al acabar una partida (la llama termina): suma Gotas y experiencia y lo añade a las cifras del final
function economiaPartida(r) {
  if (armarioVisible() && J.yo) finPaseApunta(r);      // lo de antes, para que el final anime la barra del pase (fin-pase.js)
  if (RFS.activo()) return economiaPartidaServidor(r);
  if (!armarioVisible() || !J.yo) return;
  ecoEstado();
  const publica = J.pvp && !(RFP.info && RFP.info.privada), hoy = fechaHoy(), e = SAVE.eco, linea = publica ? ECO.linea : 1;      // ×2 solo en BUSCAR PARTIDA
  if (e.dia !== hoy) { e.dia = hoy; e.gotasHoy = 0; }
  const quiere = (ECO.gotas + (r.victoria ? ECO.gotasGanar : 0)) * linea, gotas = Math.max(0, Math.min(quiere, ECO.topeDia - e.gotasHoy));
  e.gotasHoy += gotas; SAVE.gotas += gotas;
  const antes = paseNivel(), xp = Math.round((ECO.xp + (r.victoria ? ECO.xpGanar : 0)) * (publica ? ECO.xpLinea : 1));
  SAVE.pase.xp += xp;
  const despues = paseNivel(), nuevo = paseReparte();
  r.filas.push([tr('Gotas'), gotas ? '+' + gotas : tr('tope de hoy')]);
  r.filas.push([tr('Pase de temporada'), tr('nivel {n}', { n: despues }) + ' (+' + xp + ' XP)']);
  if (r.eco) r.eco.gotas = gotas;      // la subida de nivel y su premio ya se ven en el final, en el tubo del pase (fin-pase.js)
  else if (despues > antes) setTimeout(() => avisa(tr('¡Pase: nivel {n}!', { n: despues }) + (nuevo.length ? ' ' + nuevo.join(', ') : ''), 'bueno'), 3200);
  guardaPartida();
}

/* ---------- comprar en el armario ---------- */
// Lo que se vende se paga con Gotas O con Acciones, a elegir (al cambio de la tienda, ECO.cambio: 5 Gotas = 1 Acción). Se vende lo que tiene
// precio: lo de Gotas («N Gotas»), lo de Acciones (épicas y legendarias de la tienda) y lo que antes salía SOLO en el gachapón (comunes y raras
// de la tienda), esto con el recargo PRECIO_GACHA (armario-precios.js). NO se vende lo del pase, el diario, «Al empezar», los talentos, la
// suscripción ni el Pack de inicio: eso solo se consigue jugando o esperando. Devuelve { gotas, acciones, gacha } o null.
// herramientas/rouflage/rouflage_datos.js lo pasa al servidor (pg y pa de cada pieza), que cobra con eso y no con lo que diga el cliente (rf_comprar_con)
const ecoCambio = () => { const c = typeof TIENDA !== 'undefined' && TIENDA.canje && TIENDA.canje[0]; return c ? c.gotas / c.n : 20; };
function arPrecio(it) {
  if (!it) return null;
  const cambio = ecoCambio();
  if (it.de === 'gotas') { const m = /^(\d+) Gotas$/.exec(String(it.txt)); return m ? { gotas: +m[1], acciones: Math.ceil(+m[1] / 5), gacha: false } : null; }      // lo de Gotas (escenarios y muebles baratos) mantiene su precio en Acciones de siempre (÷5): es lo barato de verdad
  if (it.de !== 'tienda' || typeof it.txt !== 'number' || it.txt <= 0) return null;
  const gacha = it.r !== 'epica' && it.r !== 'legend'; let acciones = gacha ? Math.ceil(it.txt * PRECIO_GACHA / 5) * 5 : it.txt, rebaja = false;
  if (it.conj && typeof it.conj.txt === 'number') { const cj = arItem('conjuntos', it.conj.id); if (cj && arTiene('conjuntos', cj)) { acciones = it.conj.txt; rebaja = true; } }      // las pegatinas de un conjunto del Rumble que ya tienes: más baratas
  return { gotas: acciones * cambio, acciones, gacha, rebaja };
}
// compra con la moneda elegida ('gotas' o 'acciones'): la llama la ventana de confirmar (armario-compra.js), nunca el botón COMPRAR directamente.
// Sin moneda, la de siempre de esa pieza (Gotas lo de Gotas, Acciones lo demás). Devuelve true si se ha comprado (con servidor, una promesa)
function arCompra(cat, it, moneda) {
  if (moneda !== 'gotas' && moneda !== 'acciones') moneda = it && it.de === 'gotas' ? 'gotas' : 'acciones';
  if (!RF.Escaparate.monedas(it).includes(moneda)) moneda = 'acciones';      // lo de la tienda se paga solo con Acciones (ADR 052), pidan lo que pidan
  if (RFS.activo()) return arCompraServidor(cat, it, moneda);
  const otra = muebleOtraMas(cat, it), pr = arPrecio(it); if (!pr || (arTiene(cat.id, it) && !otra) || !(moneda in pr)) return false;
  ecoEstado();
  if (SAVE[moneda] < pr[moneda]) { play('deny'); avisa(moneda === 'gotas' ? tr('Te faltan gotas: juega partidas y recoge el premio diario') : tr('No tienes bastantes Acciones'), 'malo'); return false; }
  SAVE[moneda] -= pr[moneda];
  if (otra) { const n = muebleSumaUnidad(it.id); guardaPartida(); play('crown'); avisa(tr('{n}: ya tienes {u}', { n: tr(it.n), u: n }), 'bueno'); arPintaTodo(); return true; }
  armarioEstado().tengo.push(cat.id + ':' + it.id);
  if (!cat.conjuntos && !arMira(cat)) armarioEstado().puesto[cat.id] = it.id;      // lo compras y te lo pones
  guardaPartida(); play('crown'); avisa(tr('¡{n} es tuyo!', { n: tr(it.n) }), 'bueno');
  arPintaTodo();
  return true;
}
// la cartera de las pantallas de compra (tienda, armario, pase y gachapón): dos chapas con su dibujo (la gota arcoíris y la acción), como las del título
function pintaCartera(id) {
  const el = E(id); if (!el) return;
  el.innerHTML = '';
  const chapa = (clase, dibuja, n, nombre) => {
    const s = document.createElement('span'); s.className = 'cartera-chapa ' + clase;
    const k = arLienzo(24, 24); arPinta(k, dibuja); s.appendChild(k);
    const b = document.createElement('b'); n = Math.floor(Number(n) || 0); b.textContent = n.toLocaleString(LOCALE_RF); if (n < 0) b.className = 'deuda'; s.appendChild(b);
    s.title = nombre; s.setAttribute('aria-label', nombre + ': ' + b.textContent); el.appendChild(s);
  };
  chapa('gotas', pintaGotas, SAVE.gotas, tr('Gotas'));
  chapa('acciones', pintaAcciones, SAVE.acciones, tr('Acciones'));
}
// el botón COMPRAR del armario y la cartera (lo llama arPintaInfo): abre la ventana de confirmar, con los dos precios
function arPintaCompra(cat, it) {
  ecoEstado();
  const b = E('b-ar-comprar'), pr = it ? arPrecio(it) : null;
  pintaCartera('ar-cartera');
  if (!b) return;
  const otra = muebleOtraMas(cat, it);      // un mueble que ya es tuyo: se compra otra unidad (muebles-unidades.js)
  b.hidden = !pr || (arTiene(cat.id, it) && !otra);
  if (b.hidden) return;
  // el armario es para vestirse: lo que no tienes se prueba aquí y se compra en la tienda (ADR 052), que se abre en su pieza
  b.textContent = otra ? tr('OTRA EN LA TIENDA · tienes {n}', { n: muebleUnidades(it.id) }) : tr('VER EN LA TIENDA');
  b.classList.remove('falta');
  b.onclick = () => { abreTienda('armario', { pestana: 'obj', cat: cat.id }); arPideCompra(cat, it); };
}

/* ---------- la pantalla del pase ---------- */
function abrePase() { ecoEstado(); paseReparte(); guardaPartida(); pasePinta(); pantalla('p-pase'); play('select'); }
function pasePinta() {
  const p = ecoEstado(), nv = paseNivel(), dentro = p.xp % ECO.xpNivel, lista = E('pase-lista');
  E('pase-nivel').textContent = tr('Nivel {n} de {t}', { n: nv, t: ECO.niveles });
  paseTuboPon(nv, dentro);      // el tubo de pintura, como el del final de la partida (fin-pase.js)
  E('pase-xp').textContent = nv >= ECO.niveles ? tr('¡Pase completo!') : tr('{a} / {b} XP para el siguiente', { a: dentro, b: ECO.xpNivel });
  pintaCartera('pase-cartera');
  const bp = E('b-pase-premium'); bp.disabled = p.premium;
  bp.textContent = p.premium ? tr('PREMIUM ACTIVO') : tr('PREMIUM · {n} Acciones', { n: ECO.premium });
  lista.innerHTML = '';
  const cosas = paseCosas(), purpP = ECO.purpPremium || {}, sumaP = Object.values(purpP).reduce((a, b) => a + b, 0);
  // arriba, lo que da el premium de un vistazo (antes había que ir bajando la lista para adivinarlo)
  E('pase-oferta').textContent = p.premium ? tr('Premium activo: lo de la columna dorada también es tuyo al llegar a su nivel.')
    : tr('Con PREMIUM consigues además {n} cosas y {a} Acciones: con las del pase gratis, el siguiente te sale a mitad de precio.', { n: cosas.filter(c => c.premium).length, a: sumaP + Object.values(ECO.accionesPremium).reduce((a, b) => a + b, 0) });
  for (let n = 1; n <= ECO.niveles; n++) {
    const g = cosas.filter(c => c.nv === n && !c.premium), pr = cosas.filter(c => c.nv === n && c.premium), purp = ECO.purpGratis[n];
    const gg = ECO.gotasGratis[n], ap = (purpP[n] || 0) + (ECO.accionesPremium[n] || 0);
    const fila = document.createElement('div'); fila.className = 'pase-fila' + (n <= nv ? ' hecho' : '') + (n === nv + 1 ? ' siguiente' : '');
    fila.innerHTML = `<b class="pase-n">${n}</b>`;
    const casilla = (lista2, premium, extra) => {
      const vacio = !lista2.length && !extra;
      const d = document.createElement('div'); d.className = 'pase-premio' + (premium ? ' premium' : '') + (premium && !p.premium && !vacio ? ' bloq' : '') + (vacio ? ' vacio' : '');
      for (const { it } of lista2) { const k = arLienzo(34, 34); arPinta(k, (c, w) => it.x(c, w)); d.appendChild(k); const s = document.createElement('small'); s.textContent = tr(it.n); d.appendChild(s); }
      if (extra) { const s = document.createElement('small'); s.className = 'purp'; s.textContent = extra; d.appendChild(s); }
      if (premium && !p.premium && !vacio) { const s = document.createElement('small'); s.className = 'candado'; s.textContent = tr('CON PREMIUM'); d.appendChild(s); }
      return d;
    };
    const extra = (acc, got) => [acc ? '+' + tr('{n} Acciones', { n: acc }) : '', got ? '+' + tr('{n} Gotas', { n: got }) : ''].filter(Boolean).join(' · ');
    fila.appendChild(casilla(g, false, extra(purp, gg)));
    fila.appendChild(casilla(pr, true, extra(ap, ECO.gotasPremium[n] || 0)));
    lista.appendChild(fila);
  }
}
function pasePremium() {
  if (RFS.activo()) return pasePremiumServidor();
  const p = ecoEstado(); if (p.premium) return;
  if (SAVE.acciones < ECO.premium) { play('deny'); avisa(tr('No tienes bastantes Acciones para el pase premium'), 'malo'); abreTienda('pase'); return; }
  SAVE.acciones -= ECO.premium; p.premium = true; const nuevo = paseReparte(); guardaPartida(); play('crown');
  avisa(tr('¡Pase premium activado!') + (nuevo.length ? ' ' + nuevo.join(', ') : ''), 'bueno'); pasePinta();
}
function preparaEconomia() {
  E('b-pase').onclick = abrePase;
  E('b-pase-premium').onclick = pasePremium;
  E('b-pase-volver').onclick = () => { play('select'); irTitulo(); };
}

;
// Fans of Rouflage · LAS BARRAS DE DESPLAZAMIENTO QUE PINTAN (Daniel, 5-11-2026): cada lista del juego lleva su propia barra, dibujada por
// el juego en un lienzo (no la del navegador: en el móvil daba saltos y no se dejaba dibujar igual en todos). La barra es una brocha que va
// de punta a punta y pinta por donde pasa (nunca por delante de sus cerdas) con un brochazo de bordes irregulares y los colores de las
// Gotas, que se borra a RADIO px de la brocha: la mancha dice dónde estás. Mientras no hayas movido una lista que tiene más, una flecha
// parpadea al final y la brocha se menea: avisa de que se puede bajar. Las cuentas (amplia, recorta, posBrocha, colorEn) son puras.
'use strict';

const BARRAS = (() => {
  const OL = '#0b0f1c', ANCHO = 14, ALTO = 34, RADIO = 150;      // px: grosor de la barra, largo de la brocha, pintura que dura a su lado
  const ARCO = [[255, 75, 92], [255, 154, 61], [255, 210, 61], [126, 224, 74], [57, 213, 232], [74, 125, 255]];
  // las listas que llevan barra (las que tenían barra visible); las de la partida y las que la escondían a propósito, no
  const LISTAS = '.pantalla.con-barra > .caja, .ar-pestanas, .ar-rejilla, .pase-lista, .tienda-lista, .tn-cats, .cs-lista, .fc-lista, .ar-compra, .esc-tira, .esc-herr, .esc-colores, .mis-lista, .obra-elige-caja, .sala, .clasif, #retratos, .tal-lista, .amg-lista, .tem-tabla';

  // un borde irregular que no cambia al repintar: suma de ondas (la semilla separa un borde del otro)
  const ruido = (t, s) => Math.sin(t * 0.06 + s) * 0.55 + Math.sin(t * 0.16 + s * 2.3) * 0.35 + Math.sin(t * 0.37 + s * 4.1) * 0.2;

  // el tramo pintado [a, b] (px) se agranda hasta cubrir [a2, b2]
  const amplia = (r, a2, b2) => [Math.min(r ? r[0] : a2, a2), Math.max(r ? r[1] : b2, b2)];
  // el tramo pintado se queda solo con lo que cae dentro de [lo, hi] (cerca de la brocha); null si no queda nada
  const recorta = (r, lo, hi) => { if (!r) return null; const a = Math.max(r[0], lo), b = Math.min(r[1], hi); return a < b ? [a, b] : null; };
  // dónde está la brocha (px desde el principio de la barra de `pista` px): va de punta a punta según lo movida que está la lista; la punta
  // de las cerdas, 13 px más allá hacia donde se mueve (hasta ahí se pinta)
  const posBrocha = (total, ve, pos, pista, adelante) => {
    const f = Math.min(1, Math.max(0, pos / Math.max(1, total - ve))), centro = f * (pista - ALTO) + ALTO / 2;
    return { centro, punta: Math.max(0, Math.min(pista, centro + (adelante ? 13 : -13))) };
  };
  // el color del arcoíris (mezclado) en un punto 0..1 de la barra
  const colorEn = f => {
    const x = Math.min(1, Math.max(0, f)) * (ARCO.length - 1), i = Math.min(ARCO.length - 2, Math.floor(x)), t = x - i;
    return ARCO[i].map((c, k) => Math.round(c + (ARCO[i + 1][k] - c) * t));
  };

  // ---- dibujo (en el lienzo de cada barra; v = vertical) ----
  const CERDAS = new Path2D('M2.2 19h9.6l.6 9-1.4 4-1.2-2.4-1 3.4-1.2-3-1 3-1.1-3.4-1.1 2.4-1.4-4z');
  function pintaRastro(c, r, centro, pista) {
    for (let y = Math.floor(r[0]); y < r[1]; y += 2) {
      const lejos = Math.abs(y - centro) / RADIO, alfa = lejos < 0.4 ? 1 : Math.max(0, 1 - (lejos - 0.4) / 0.6);
      if (alfa <= 0) continue;
      const iz = 2 + ruido(y, 1) * 1.4, de = ANCHO - 2 - ruido(y, 7) * 1.4, [rr, gg, bb] = colorEn(y / pista);
      c.globalAlpha = alfa;
      c.fillStyle = OL; c.fillRect(iz - 1.4, y, de - iz + 2.8, 2);
      c.fillStyle = `rgb(${rr},${gg},${bb})`; c.fillRect(iz, y, de - iz, 2);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(5 + ruido(y, 3) * 0.6, y, 1, 2); c.fillRect(9 + ruido(y, 9) * 0.6, y, 1, 2);
    }
    c.globalAlpha = 1;
  }
  function pintaBrocha(c, centro, adelante, color) {
    c.save(); c.translate(0, centro - ALTO / 2);
    if (!adelante) { c.translate(ANCHO / 2, ALTO / 2); c.rotate(Math.PI); c.translate(-ANCHO / 2, -ALTO / 2); }
    c.lineWidth = 1.4; c.strokeStyle = OL; c.lineJoin = 'round';
    c.fillStyle = '#c98b4a'; c.beginPath(); c.roundRect(4.5, 1, 5, 13, 2.2); c.fill(); c.stroke();
    c.fillStyle = '#dfe6ef'; c.beginPath(); c.roundRect(2, 13, 10, 6, 1); c.fill(); c.stroke();
    c.fillStyle = `rgb(${color.join(',')})`; c.fill(CERDAS); c.stroke(CERDAS);
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(5, 21); c.lineTo(5, 28); c.moveTo(7, 21); c.lineTo(7, 29); c.moveTo(9, 21); c.lineTo(9, 28); c.stroke();
    c.restore();
  }

  // ---- cada lista: su lienzo, su flecha y su estado ----
  const LISTA = new WeakMap(), VIVAS = new Set(), MENEO_MS = 8000;
  function prepara(el) {
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.classList.add('rf-barra');
    const lienzo = document.createElement('canvas'); lienzo.className = 'rf-barra-lienzo'; lienzo.setAttribute('aria-hidden', 'true');
    const flecha = document.createElement('i'); flecha.className = 'rf-barra-flecha'; flecha.setAttribute('aria-hidden', 'true');
    el.append(lienzo, flecha);
    const est = { el, lienzo, flecha, r: null, pos: el.scrollTop, adelante: true, movido: false, raf: 0, v: true };
    reservaHueco(el, sentido(el));
    agarra(est);
    LISTA.set(el, est); VIVAS.add(est);
    return est;
  }
  // la barra tiene su propio hueco (como la del navegador): no tapa las tarjetas
  function reservaHueco(el, s) {
    const cs = getComputedStyle(el);
    if (s === 'v') el.style.paddingRight = (parseFloat(cs.paddingRight) + ANCHO) + 'px';
    else el.style.paddingBottom = (parseFloat(cs.paddingBottom) + ANCHO) + 'px';
  }
  // la brocha se arrastra con el dedo o el ratón, y tocar la tira lleva la lista a ese punto
  function agarra(est) {
    const { lienzo, el } = est;
    const lleva = e => {
      const r = lienzo.getBoundingClientRect(), v = est.v, pista = v ? r.height : r.width, a = v ? e.clientY - r.top : e.clientX - r.left;
      const f = Math.min(1, Math.max(0, (a - ALTO / 2) / Math.max(1, pista - ALTO)));
      if (v) el.scrollTop = f * (el.scrollHeight - el.clientHeight); else el.scrollLeft = f * (el.scrollWidth - el.clientWidth);
    };
    lienzo.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); lienzo.setPointerCapture(e.pointerId); lleva(e); });
    lienzo.addEventListener('pointermove', e => { if (lienzo.hasPointerCapture(e.pointerId)) { e.stopPropagation(); lleva(e); } });
    lienzo.addEventListener('click', e => e.stopPropagation());
  }
  // vertical si se baja; horizontal si solo se mueve de lado
  const sentido = el => el.scrollHeight > el.clientHeight + 2 ? 'v' : el.scrollWidth > el.clientWidth + 2 ? 'h' : null;
  function dibuja(est) {
    est.raf = 0;
    const { el, lienzo } = est, s = sentido(el), v = s === 'v';
    if (lienzo.parentNode !== el) el.append(lienzo, est.flecha);      // la lista se rehízo por dentro (innerHTML): se vuelven a poner
    lienzo.hidden = !s; est.flecha.hidden = !s || est.movido; if (!s) return;
    est.v = v;
    const pista = v ? el.clientHeight : el.clientWidth, total = v ? el.scrollHeight : el.scrollWidth, pos = v ? el.scrollTop : el.scrollLeft;
    if (pos !== est.pos) { est.adelante = pos > est.pos; est.movido = true; est.flecha.hidden = true; est.pos = pos; }
    colocaLienzo(est, v, pista, pos);
    const { centro, punta } = posBrocha(total, pista, pos, pista, est.adelante), ahora = performance.now(), meneo = est.movido ? 0 : Math.sin(ahora / 160) * 3;
    if (!est.t0) est.t0 = ahora;
    est.r = amplia(recorta(est.r, centro - RADIO, centro + RADIO), Math.min(centro, punta), Math.max(centro, punta));
    const c = lienzo.getContext('2d'), k = (v ? lienzo.width : lienzo.height) / ANCHO;      // la escala de la pantalla (en horizontal, el lado corto es el alto)
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lienzo.width, lienzo.height);
    c.setTransform(v ? k : 0, v ? 0 : k, v ? 0 : k, v ? k : 0, 0, 0);      // en horizontal se dibuja igual, girado
    if (est.movido) pintaRastro(c, est.r, centro, pista);
    pintaBrocha(c, centro + meneo, est.adelante, colorEn(centro / pista));
    if (!est.movido && !lienzo.hidden && ahora - est.t0 < MENEO_MS) est.raf = requestAnimationFrame(() => dibuja(est));      // el meneo, hasta que la muevas (o unos segundos: no se queda pintando para siempre)
  }
  // el lienzo, pegado al borde de lo que se ve (sigue el desplazamiento para no irse con la lista)
  function colocaLienzo(est, v, pista, pos) {
    const { lienzo, flecha, el } = est, k = Math.min(3, window.devicePixelRatio || 1);
    const w = Math.round(ANCHO * k), h = Math.round(pista * k);
    if (lienzo.width !== (v ? w : h) || lienzo.height !== (v ? h : w)) { lienzo.width = v ? w : h; lienzo.height = v ? h : w; }
    lienzo.classList.toggle('h', !v);
    lienzo.style.cssText = v ? `top:${pos}px;right:0;width:${ANCHO}px;height:${pista}px` : `left:${pos}px;top:${el.clientHeight - ANCHO}px;width:${pista}px;height:${ANCHO}px`;
    flecha.classList.toggle('h', !v);
    flecha.style.cssText = v ? `top:${pos + pista - 34}px;left:calc(50% - 14px)` : `left:${pos + pista - 34}px;top:calc(50% - 14px)`;
  }
  const pide = est => { if (!est.raf) est.raf = requestAnimationFrame(() => dibuja(est)); };
  // busca listas nuevas (al cambiar de pantalla) y repinta las que cambian de tamaño
  function repasa() {
    for (const el of document.querySelectorAll(LISTAS)) {
      if (!el.getClientRects().length || !sentido(el)) { const e = LISTA.get(el); if (e) { e.lienzo.hidden = e.flecha.hidden = true; e.t0 = 0; } continue; }      // (al volver a verla, el meneo empieza de nuevo)
      pide(LISTA.get(el) || prepara(el));
    }
    for (const est of VIVAS) if (!est.el.isConnected) VIVAS.delete(est);
  }
  const escucha = () => {
    document.addEventListener('scroll', e => { const est = LISTA.get(e.target); if (est) pide(est); }, { capture: true, passive: true });
    addEventListener('resize', repasa);
    setInterval(() => { if (!document.hidden) repasa(); }, 700);      // con la pestaña en segundo plano no hace falta
    repasa();
  };

  return Object.freeze({ amplia, recorta, posBrocha, colorEn, escucha, RADIO });
})();

;
// Fans of Rouflage · LA PINTURA DE LOS MENÚS (Daniel, 5-11-2026: «más vivaz, más Rouflage», sin damero ni cartulina, «brochazos de verdad»):
// los títulos van sobre un brochazo, las pestañas son brochazos cortos, cada casilla lleva un manchón pintado del color de su rareza y por
// el fondo cruzan brochazos grandes. Nada es una forma lisa: cada brochazo se pinta con pelos de brocha a lo largo de un camino ondulado,
// con el principio y el final desiguales y goterones, y cada manchón son pasadas cortas cruzadas. Se pintan UNA vez al arrancar en lienzos
// pequeños y se dejan en variables CSS (--pm-brocha-naranja, --pm-pest-azul, --pm-manchon-rara…) que usa estilo-pintura.css; así el CSS no
// lleva imágenes y el dibujo es del juego. Las cuentas (pelos, trazosManchon) son puras y con semilla: el mismo brochazo cada vez.
'use strict';

const PINTURA = (() => {
  // colores de bote de pintura (nada de neón): los de la paleta del juego
  const COLORES = { naranja: [255, 122, 26], rojo: [229, 69, 61], amarillo: [242, 197, 61], verde: [91, 184, 72], azul: [59, 125, 221], rosa: [240, 106, 168], violeta: [160, 100, 230], cian: [57, 213, 232], gris: [120, 132, 160] };
  const RAREZA = { comun: 'gris', rara: 'cian', epica: 'violeta', legend: 'amarillo', puesto: 'verde' };
  // azar con semilla (congruencial): el mismo brochazo en cada arranque y en los tests
  const azar = sem => { let s = (sem || 1) * 7919 + 13; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };

  // un brochazo horizontal de w x h: los pelos (cada uno su grosor, su alfa y su largo), el cuerpo sólido del medio y los goterones.
  // o: pelos (cuántos), curva (cuánto ondula, 0..1), gotas, largoGota, margen, sem
  const pelos = (w, h, o = {}) => {
    const r = azar(o.sem), n = o.pelos || 34, cur = o.curva == null ? 0.25 : o.curva, sem = o.sem || 1;
    const m = o.margen == null ? 10 : o.margen, y0 = h / 2, L = w - 2 * m, grosor = (h - 2 * m) * 0.78;
    const onda = q => Math.sin(q * Math.PI * 1.3 + sem) * grosor * cur * 0.5;
    const lista = [];
    for (let i = 0; i < n; i++) {
      const dy = ((i + 0.5) / n - 0.5) * grosor, alfa = 0.55 + r() * 0.45, ancho = 2 + r() * 3.2;
      const ini = m + r() * L * 0.06, fin = w - m - r() * L * 0.08, puntos = [];
      for (let x = ini; x <= fin; x += 4) puntos.push([x, y0 + dy + onda((x - m) / L) + (r() - 0.5) * 1.1]);
      lista.push({ alfa, ancho, puntos });
    }
    const cuerpo = [];
    for (let x = m + L * 0.04; x <= w - m - L * 0.05; x += 4) cuerpo.push([x, y0 + onda((x - m) / L)]);
    const gotas = [], ng = o.gotas == null ? 2 : o.gotas;
    for (let i = 0; i < ng; i++) gotas.push({ x: m + L * (0.2 + r() * 0.6), y: y0 + grosor * 0.35, largo: 8 + r() * (o.largoGota || 18) });
    return { pelos: lista, cuerpo, grosor, gotas };
  };
  // un manchón redondo de d px: tres tandas de pasadas cortas, cada tanda girada
  const trazosManchon = (d, sem) => {
    const r = azar(sem || 3), n = Math.round(d / 4.4), tandas = [];
    for (let k = 0; k < 3; k++) {
      const giro = k * 1.1 + r() * 0.6, trazos = [];
      for (let i = 0; i < n; i++) trazos.push({ y: (i / n - 0.5) * d * 0.62, alfa: 0.55 + r() * 0.45, ancho: (3 + r() * 3) * d / 70, x1: -d * (0.22 + r() * 0.16), x2: d * (0.22 + r() * 0.16), dy: (r() - 0.5) * 3 });
      tandas.push({ giro, trazos });
    }
    return tandas;
  };

  /* ---------- pintar en un lienzo (lo que devuelve es una imagen data: para el CSS) ---------- */
  const rgba = ([R, G, B], a) => `rgba(${R},${G},${B},${a})`;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const brocha = (w, h, color, o) => {
    const [c, x] = lienzo(w, h), b = pelos(w, h, o); x.lineCap = 'round';
    for (const p of b.pelos) { x.beginPath(); x.lineWidth = p.ancho; x.strokeStyle = rgba(color, p.alfa); p.puntos.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); x.stroke(); }
    x.globalAlpha = 0.85; x.strokeStyle = rgba(color, 1); x.lineWidth = b.grosor * 0.55; x.beginPath(); b.cuerpo.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = rgba(color, 1);
    for (const g of b.gotas) { x.beginPath(); x.roundRect(g.x - 3, g.y, 6, g.largo, [0, 0, 4, 4]); x.fill(); x.beginPath(); x.arc(g.x, g.y + g.largo, 4, 0, 7); x.fill(); }
    return c.toDataURL();
  };
  const manchon = (d, color, sem) => {
    const [c, x] = lienzo(d, d); x.lineCap = 'round';
    for (const t of trazosManchon(d, sem)) {
      x.save(); x.translate(d / 2, d / 2); x.rotate(t.giro);
      for (const z of t.trazos) { x.strokeStyle = rgba(color, z.alfa); x.lineWidth = z.ancho; x.beginPath(); x.moveTo(z.x1, z.y); x.lineTo(z.x2, z.y + z.dy); x.stroke(); }
      x.restore();
    }
    return c.toDataURL();
  };
  // el suelo pintado a rodillo: seis brochazos cortos de colores, uno al lado del otro
  const suelo = () => {
    const [c, x] = lienzo(360, 40), cols = ['rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta'], w = 360 / 6;
    cols.forEach((k, i) => {
      const [t, tx] = lienzo(w + 20, 40), b = pelos(w + 20, 40, { sem: 20 + i, gotas: 0, margen: 6, curva: 0.1 }); tx.lineCap = 'round';
      for (const p of b.pelos) { tx.beginPath(); tx.lineWidth = p.ancho; tx.strokeStyle = rgba(COLORES[k], p.alfa); p.puntos.forEach(([px, py], j) => j ? tx.lineTo(px, py) : tx.moveTo(px, py)); tx.stroke(); }
      tx.globalAlpha = 0.85; tx.strokeStyle = rgba(COLORES[k], 1); tx.lineWidth = b.grosor * 0.55; tx.beginPath(); b.cuerpo.forEach(([px, py], j) => j ? tx.lineTo(px, py) : tx.moveTo(px, py)); tx.stroke();
      x.drawImage(t, i * w - 10, 0);
    });
    return c.toDataURL();
  };

  // se llama una vez al arrancar: deja todas las imágenes en variables CSS del documento
  let listo = false;
  const prepara = () => {
    if (listo || typeof document === 'undefined') return; listo = true;
    const st = document.documentElement.style, pon = (n, v) => st.setProperty('--pm-' + n, `url(${v})`);
    let i = 0;
    for (const [k, col] of Object.entries(COLORES)) {
      pon('brocha-' + k, brocha(300, 96, col, { sem: 11 + i, pelos: 40, gotas: 3, largoGota: 22, margen: 14 }));
      pon('pest-' + k, brocha(160, 56, col, { sem: 3 + i, gotas: 0, margen: 6, pelos: 22 }));
      pon('manchon-' + k, manchon(70, col, 5 + i)); i++;
    }
    for (const [r, k] of Object.entries(RAREZA)) pon('manchon-' + r, manchon(r === 'puesto' ? 74 : 70, COLORES[k], 9 + i++));
    pon('pared', manchon(150, COLORES.amarillo, 4)); pon('suelo', suelo());
    [['azul', 2], ['rosa', 5], ['verde', 8]].forEach(([k, s], j) => pon('fondo-' + (j + 1), brocha(420, 110, COLORES[k], { sem: s, gotas: 1 + (j & 1), largoGota: 26 })));
  };
  // un brochazo que barre una lista al cambiar de pestaña (CSS: .pm-barrido en estilo-pintura.css); color: nombre de COLORES
  const barre = (el, color) => {
    if (!el || typeof document === 'undefined' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    el.querySelectorAll(':scope > .pm-barrido').forEach(v => v.remove());
    const d = document.createElement('div'); d.className = 'pm-barrido'; d.style.backgroundImage = `var(--pm-brocha-${COLORES[color] ? color : 'naranja'})`;
    d.addEventListener('animationend', () => d.remove()); el.appendChild(d);
  };
  return { COLORES, RAREZA, azar, pelos, trazosManchon, brocha, manchon, prepara, barre };
})();
