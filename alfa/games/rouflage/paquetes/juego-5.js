// Fans Of · paquete games/rouflage/paquetes/juego-5.js (construir, ADR 276): 14 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-5.js.lineas.json
// Fans of Rouflage · CÓMO SE JUEGA EN TARJETAS (pedido por Daniel el 25-10-2026: «que sea fácil, es para niños de 13 años»). En vez del muro de texto,
// dos pestañas (CAMALEÓN y CAZADOR) con 4 pasos cortos cada una (el cuarto: qué pasa cuando te quedas sin jugar, los poderes de fantasma) y su dibujo, hecho con las piezas del propio juego (como las tarjetas del título,
// pintaTarjetas en interfaz.js, y en el mismo trozo de mapa). La explicación larga de siempre sigue debajo, en MÁS DETALLES.
// muestraAyuda(luego, modo) (interfaz.js) abre la pestaña del papel que vas a jugar. Los dibujos se hacen una vez, al arrancar (ayudaDibuja).
'use strict';

const AYUDA = { tab: 'camaleon', detalles: false, hecho: false };
const AYUDA_PASOS = {
  camaleon: [
    ['ESCÓNDETE', 'Tienes 60 segundos para buscar un sitio con dibujo: un suelo, una pared, una planta.'],
    ['PÍNTATE', 'Toca PINTAR y cópiale los colores al suelo que tienes debajo.'],
    ['CONGÉLATE', 'Toca CONGELAR y no te muevas. ¡Si no te encuentran, ganas!'],
    ['SI TE DESPIDEN', 'Te haces fantasma y sigues ayudando con el botón de tu poder. Cada vez que lo usas, cambia a otro.'],
  ],
  cazador: [
    ['BUSCA', 'Hay 5 colados pintados por el mapa. Busca manchas raras con tu linterna.'],
    ['TOCA', 'Toca donde creas que hay uno para despedirlo. Tiene que estar cerca.'],
    ['NO FALLES', 'Tienes 5 cartas. Si fallas, pierdes una; si aciertas, la recuperas.'],
    ['SIN CARTAS', 'Te haces fantasma y ayudas a los tuyos con el botón de tu poder. Cada vez que lo usas, cambia a otro.'],
  ],
};
const AYUDA_TRUCO = {
  camaleon: 'Truco: antes de jugar eliges un TALENTO, un poder especial como la granada de humo.',
  cazador: 'Truco: escucha los silbidos, te dicen por dónde andan los colados.',
};

/* ---------- los 8 dibujos, con las piezas del juego ---------- */
function ayudaDibuja() {
  if (typeof MAPA === 'undefined' || !MAPA.fondo) return;
  AYUDA.cv = {};
  const falsa = (tipo, x, y, clase = 'camaleon') => { const [piel, pctx] = nuevaPiel(clase === 'cazador' ? '#aab4c4' : BLANCO_PIEL); return { clase, tipo, x, y, mira: 1, dir: 0, hielo: 0, piel, pctx, pasos: [], semilla: 3, anda: 0, alerta: 0, ciego: 0, balas: 5 }; };
  const lienzo = (id, x0, y0, z = 2.6) => { const cv = document.createElement('canvas'); cv.width = 220; cv.height = 160; const c = cv.getContext('2d'); c.setTransform(z, 0, 0, z, -x0 * z, -y0 * z); c.drawImage(MAPA.fondo, 0, 0, ANCHO, ALTO); AYUDA.cv[id] = cv; return c; };
  const borde = (c, e) => { c.save(); c.translate(e.x, e.y); c.beginPath(); trazaAlubia(c); c.setLineDash([3, 3]); c.lineWidth = 1.4; c.strokeStyle = '#fff6ea'; c.stroke(); c.restore(); };
  try {
    // CAMALEÓN · 1 escóndete: tu alubia sin pintar, buscando sitio
    let c = lienzo('camaleon0', 935, 296); const a = falsa('bunny', 976, 344); pintaAlubia(c, a, 1); pintaSigno(c, 976, 318, '?', '#e8731a', 0);
    // 2 píntate: a medio pintar
    c = lienzo('camaleon1', 978, 290); const b = falsa('fox', 1020, 336); pintaBot(b, 0.55); pintaAlubia(c, b, 1);
    // 3 congélate: pintada del todo y congelada (la raya de puntos es por dónde está)
    c = lienzo('camaleon2', 978, 290); const d = falsa('fox', 1020, 336); pintaBot(d, 0.95); d.hielo = 1; pintaAlubia(c, d, 1); borde(c, d);
    forma(c, poli(1012, 300, 1028, 300, 1020, 310), '#ffcb3d', 2.4);
    // CAZADOR · 1 busca: a oscuras, con la linterna
    c = lienzo('cazador0', 86, 462); const h = falsa('becario', 106, 510, 'cazador'), p = falsa('squirrel', 158, 500);
    pintaBot(p, 0.4); p.hielo = 1; pintaAlubia(c, p, 1);
    c.fillStyle = 'rgba(10,6,28,0.66)'; c.beginPath(); c.rect(80, 450, 110, 80); c.moveTo(118, 500); c.lineTo(195, 462); c.lineTo(195, 540); c.closePath(); c.fill('evenodd');
    pintaAlubia(c, h, 1);
    // 2 toca: la diana sobre el colado mal pintado
    c = lienzo('cazador1', 120, 462); const q = falsa('squirrel', 162, 506); pintaBot(q, 0.4); q.hielo = 1; pintaAlubia(c, q, 1);
    c.lineWidth = 3; c.strokeStyle = OL; c.beginPath(); c.arc(162, 500, 17, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 2; c.strokeStyle = '#ff7a1a'; c.beginPath(); c.arc(162, 500, 17, 0, Math.PI * 2); c.moveTo(162, 478); c.lineTo(162, 488); c.moveTo(162, 512); c.lineTo(162, 522); c.moveTo(140, 500); c.lineTo(150, 500); c.moveTo(174, 500); c.lineTo(184, 500); c.stroke();
    pintaSigno(c, 162, 476, '!', '#d23b3b', 0);
    // 3 no falles: las 5 cartas de despido, una tachada (dibujadas aquí, sin mapa)
    const cv = document.createElement('canvas'); cv.width = 220; cv.height = 160; AYUDA.cv.cazador2 = cv; c = cv.getContext('2d');
    c.fillStyle = '#1b2540'; c.fillRect(0, 0, 220, 160);
    for (let i = 0; i < 5; i++) {
      const x = 22 + i * 36, y = 46 + (i % 2) * 8, mala = i === 4;
      c.save(); c.translate(x + 16, y + 30); c.rotate((i - 2) * 0.08);
      forma(c, cc => rrPathRF(cc, -16, -30, 32, 60, 6), mala ? '#5c6578' : '#fff6ea', 3);
      forma(c, cc => rrPathRF(cc, -10, -6, 20, 14, 3), mala ? '#7a8294' : '#d23b3b', 2);
      if (mala) { c.lineWidth = 5; c.strokeStyle = OL; c.beginPath(); c.moveTo(-14, -24); c.lineTo(14, 24); c.moveTo(14, -24); c.lineTo(-14, 24); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ff4b5c'; c.stroke(); }
      c.restore();
    }
    // CAMALEÓN · 4 si te despiden: tu fantasma le da un susto a un becario
    c = lienzo('camaleon3', 86, 462); const h2 = falsa('becario', 152, 522, 'cazador'); h2.mira = -1; pintaAlubia(c, h2, 1);
    pintaFantasmaEn(c, 1.2, { x: 108, y: 500, mira: 1, mueve: false }, falsa('fox', 0, 0), 0.85, null);
    rotulo(c, tr('¡BUUU!'), 140, 470, 8, '#cfe9ff', OL, LETRA_UI);
    // CAZADOR · 4 sin cartas: tu fantasma de becario deja un aviso donde hay un colado
    c = lienzo('cazador3', 120, 462); const q2 = falsa('squirrel', 176, 506); pintaBot(q2, 0.6); q2.hielo = 1; pintaAlubia(c, q2, 1);
    pintaFantasmaEn(c, 2.1, { x: 138, y: 500, mira: 1, mueve: false }, falsa('becario', 0, 0, 'cazador'), 0.85, null);
    c.save(); c.translate(176, 506); c.beginPath(); c.moveTo(0, -46); c.lineTo(10, -34); c.lineTo(0, -22); c.lineTo(-10, -34); c.closePath(); c.fillStyle = '#7fe8ff'; c.strokeStyle = OL; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(); c.fill();
    c.fillStyle = OL; c.fillRect(-1.3, -41, 2.6, 6.5); c.fillRect(-1.3, -32, 2.6, 2.6); c.restore();
  } catch (e) { AYUDA.cv = null; }
}

/* ---------- la pantalla ---------- */
function ayudaPrepara() {
  if (AYUDA.hecho) return; AYUDA.hecho = true;
  const caja = E('p-ayuda').querySelector('.caja'), pasos = caja.querySelector('.pasos');
  const d = document.createElement('div'); d.className = 'ay-nueva';
  d.innerHTML = '<div class="ay-pest"><button type="button" class="ay-tab camaleon" data-tab="camaleon"><i data-icono="pincel"></i><b></b></button><button type="button" class="ay-tab cazador" data-tab="cazador"><i data-icono="diana"></i><b></b></button></div>'
    + '<div class="ay-tarjetas" id="ay-tarjetas"></div><p class="ay-truco" id="ay-truco"></p><button type="button" class="boton gris peq ay-mas" id="b-ay-mas"></button>';
  pasos.before(d);
  d.querySelectorAll('[data-icono]').forEach(i => ponIcono(i, i.dataset.icono));
  d.querySelectorAll('.ay-tab').forEach(b => { b.onclick = () => { play('select'); AYUDA.tab = b.dataset.tab; ayudaPinta(); }; });
  E('b-ay-mas').onclick = () => { play('select'); AYUDA.detalles = !AYUDA.detalles; ayudaPinta(); if (AYUDA.detalles) pasos.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
}
function ayudaPinta(modo) {
  ayudaPrepara();
  if (modo === 'camaleon' || modo === 'cazador') AYUDA.tab = modo;
  if (!AYUDA.cv) ayudaDibuja();
  const caja = E('p-ayuda').querySelector('.caja');
  caja.querySelectorAll('.ay-tab').forEach(b => { b.classList.toggle('activa', b.dataset.tab === AYUDA.tab); b.querySelector('b').textContent = tr(b.dataset.tab === 'camaleon' ? 'CAMALEÓN' : 'CAZADOR'); });
  const lista = E('ay-tarjetas'); lista.innerHTML = ''; lista.className = 'ay-tarjetas ' + AYUDA.tab;
  AYUDA_PASOS[AYUDA.tab].forEach(([t, txt], i) => {
    const art = document.createElement('div'); art.className = 'ay-tarjeta';
    const dib = AYUDA.cv && AYUDA.cv[AYUDA.tab + i];
    if (dib) { const cv = document.createElement('canvas'); cv.width = dib.width; cv.height = dib.height; cv.getContext('2d').drawImage(dib, 0, 0); art.appendChild(cv); }
    const tx = document.createElement('div'); tx.innerHTML = `<b class="ol"><em>${i + 1}</em></b><p></p>`;
    tx.querySelector('b').append(tr(t)); tx.querySelector('p').textContent = tr(txt);
    art.appendChild(tx); lista.appendChild(art);
  });
  E('ay-truco').textContent = tr(AYUDA_TRUCO[AYUDA.tab]);
  caja.querySelector('.pasos').hidden = !AYUDA.detalles;
  E('b-ay-mas').textContent = AYUDA.detalles ? tr('MENOS DETALLES') : tr('MÁS DETALLES');
}

;
// Fans of Rouflage · LA PANTALLA DEL FINAL: título y frase del resultado, estrellas, cifras, la clasificación y el mapa con dónde estaba
// cada uno (la arma termina() en partida.js con J.resultado). Antes estaba en interfaz.js.
'use strict';
// el final: título, estrellas, el mapa con dónde estaba cada uno y las cifras
function muestraFin() {
  const r = J.resultado; if (!r) return;
  E('fin-titulo').textContent = r.titulo; E('fin-titulo').classList.toggle('mal', !r.victoria && !r.bando); E('fin-sub').textContent = r.sub;
  E('fin-estrellas').innerHTML = [0, 1, 2].map(i => ESTRELLA.replace('<svg', i < r.estrellas ? '<svg class="si"' : '<svg')).join('');
  E('fin-filas').innerHTML = r.filas.map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join('') + `<div class="total"><span>${tr('PUNTOS')}</span><b>${r.puntos}</b></div>`;
  // la clasificación: todos (personas y bots) por puntos; tú resaltado
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  E('fin-ranking').innerHTML = pintaRankingFin(r.ranking);
  E('b-cambia').textContent = J.modo === 'camaleon' ? tr('Ahora de cazador') : tr('Ahora de camaleón');
  E('b-menu').textContent = fire('rf-texto-volver') || tr('Menú');      // la partida de prueba de Mi escenario dice a dónde se vuelve (modos/editor/escenario-obra2.js)
  E('b-cambia').hidden = J.pvp; E('b-otra').textContent = J.pvp ? tr('OTRA PARTIDA') : tr('OTRA VEZ');      // por internet los papeles los reparte el servidor al azar
  E('b-foto').hidden = !fotoHay();      // compartir la foto de tu escondite (foto.js)
  pintaMapaFinal(); galeriaPinta();
  pantalla('p-fin');
  finPaseMuestra(r);      // el tubo del pase que se llena y las Gotas (fin-pase.js)
  talFinMuestra(r);      // y el del nivel de becario o de colado (talentos-fin.js)
  if (typeof chatFinEmpieza === 'function') chatFinEmpieza();      // el chat del final: pegatinas y frases (chat-fin.js)
}
const pintaRankingFin = ranking => ranking.map((f, i) => `<li class="${f.jugador ? 'yo' : ''}${f.fuera ? ' fuera' : ''}${marcoColor(f.marco) ? ' marco-ar' : ''}"${marcoColor(f.marco) ? ` style="border-color:${marcoColor(f.marco)}"` : ''}><span class="pos">${i + 1}</span><i class="${f.clase}"></i><span class="nom">${esc(f.nombre)}${tituloHtml(f.titulo)}<small>${esc(f.detalle)}</small></span><b>${f.puntos}</b></li>`).join('');      // con el marco y el título del armario (armario-partida.js)
function pintaMapaFinal() {
  const m = E('fin-mapa'), c = m.getContext('2d'), k = m.width / ANCHO;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, m.width, m.height);
  c.drawImage(MAPA.fondo, 0, 0, m.width, m.height);
  c.setTransform(k, 0, 0, k, 0, 0);
  for (const f of MAPA.porY) c.drawImage(f.dibujo.cv, f.dib.x0, f.dib.y0, f.dib.w, f.dib.h);
  c.fillStyle = 'rgba(16,8,30,0.42)'; c.fillRect(0, 0, ANCHO, ALTO);
  const marca = (e, color, texto) => {
    const x = e.x, y = e.y - 22;
    c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fillStyle = OL; c.fill(); c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fillStyle = color; c.fill();
    if (e.fuera) { c.strokeStyle = OL; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 9, y - 9); c.lineTo(x + 9, y + 9); c.moveTo(x + 9, y - 9); c.lineTo(x - 9, y + 9); c.stroke(); }
    if (texto) { c.font = '800 34px ' + LETRA_UI; const w = c.measureText(texto).width / 2 + 8; rotulo(c, texto, limita(x, w, ANCHO - w), y < 90 ? y + 50 : y - 46, 34, '#fff6ea', OL, LETRA_UI); }
  };
  for (const h of J.cazadores) marca(h, '#2e8bff', h.jugador ? tr('TÚ') : '');
  for (const e of J.camaleones) marca(e, e.jugador ? '#ffcb3d' : e.fuera ? '#ff4b5c' : '#7ee04a', e.jugador ? tr('TÚ') : e.nombre);
  E('fin-leyenda').innerHTML = `<span><i class="libre"></i>${tr('No le han pillado')}</span><span><i class="fuera"></i>${tr('Despedido')}</span><span><i class="becario"></i>${tr('Becario')}</span>`;
}

;
// Fans of Rouflage · EL PASE EN EL FINAL: en la pantalla del final (#p-fin), debajo de las estrellas, un tubo de cristal que se llena de pintura de
// colores (franjas que ondulan, burbujas, el frente con su onda) desde la experiencia de antes hasta la de ahora, y las Gotas contando hacia arriba.
// Si sube de nivel: se llena, destello, «¡NIVEL N!» con lo que da el pase en ese nivel y vuelve a empezar desde 0 con lo que sobra.
// finPaseApunta(r) lo llama economiaPartida (economia.js) ANTES de sumar nada: guarda lo de antes en r.eco. finPaseMuestra(r) lo llama muestraFin.
// Con cuenta, el servidor manda los números un poco después (servidor.js los pone en SAVE): se anima hasta lo previsto y, si llega otra cosa, hasta eso.
'use strict';

const FINP = { r: null, raf: 0, ultimo: 0, v: 0, meta: 0, nivel: 1, seg: null, fase: 'espera', t: 0, flash: 0, parts: [], burbujas: [], gotasV: 0, gotaT: 0, w: 0, h: 0, d: 1, espera: 0 };
const FINP_COL = ['#ff4b5c', '#ff7a1a', '#ffcb3d', '#7ee04a', '#39d5e8', '#3a7de0', '#b45cff'];      // los de la gota de pintura (diario.js)
const finNivelDe = xp => Math.min(ECO.niveles, 1 + Math.floor(xp / ECO.xpNivel));

// lo de antes de la partida y lo que se espera ganar (con la misma cuenta que servidor-economia.js; sin servidor, economia.js pone las Gotas de verdad)
function finPaseApunta(r) {
  const p = ecoEstado(), publica = J.pvp && !(RFP.info && RFP.info.privada), e = SAVE.eco || {}, hoy = e.dia === (RFS.activo() ? gachaMadrid().fecha : fechaHoy()) ? e.gotasHoy || 0 : 0;
  const gotas = Math.max(0, Math.min((ECO.gotas + (r.victoria ? ECO.gotasGanar : 0)) * (publica ? ECO.linea : 1), ECO.topeDia - hoy));
  const xp = Math.round((ECO.xp + (r.victoria ? ECO.xpGanar : 0)) * (publica ? ECO.xpLinea : 1));
  r.eco = { xpA: p.xp, xp, gotas, serv: RFS.activo(), premium: !!p.premium };
}
// a dónde llega la barra: sin servidor, lo que ya hay en SAVE; con él, lo previsto hasta que el servidor conteste (y entonces, lo suyo)
function finXpMeta() { const e = FINP.r.eco, x = ecoEstado().xp; return e.serv ? (x !== e.xpA ? x : e.xpA + e.xp) : x; }
// lo que da el pase al llegar al nivel n (lo de la pista gratis y, con premium, lo de la dorada): [{ it } | { texto }]
function finPremiosNivel(n) {
  const premium = FINP.r.eco.premium, out = [];
  for (const c of paseCosas()) if (c.nv === n && (!c.premium || premium)) out.push({ it: c.it });
  const suma = (tabla, f) => { if (tabla && tabla[n]) out.push({ texto: f(tabla[n]) }); };
  suma(ECO.purpGratis, k => '+' + tr('{n} Acciones', { n: k })); suma(ECO.gotasGratis, k => '+' + tr('{n} Gotas', { n: k }));
  if (premium) { suma(ECO.purpPremium, k => '+' + tr('{n} Acciones', { n: k })); suma(ECO.accionesPremium, k => '+' + tr('{n} Acciones', { n: k })); suma(ECO.gotasPremium || {}, k => '+' + tr('{n} Gotas', { n: k })); }
  return out;
}
function finPremiosHtml(lista) {
  const d = document.createElement('div'); d.className = 'fp-lista';
  for (const x of lista) {
    const s = document.createElement('span'); s.className = 'fp-premio';
    if (x.it) { const k = arLienzo(26, 26); arPinta(k, (c, w) => x.it.x(c, w)); s.appendChild(k); s.appendChild(document.createTextNode(tr(x.it.n))); }
    else s.textContent = x.texto;
    d.appendChild(s);
  }
  return d;
}

// la caja: se crea la primera vez debajo de las estrellas
function finPaseCaja() {
  let caja = E('fin-pase'); if (caja) return caja;
  caja = document.createElement('div'); caja.className = 'fin-pase'; caja.id = 'fin-pase';
  caja.innerHTML = `<div class="fp-cab"><span class="fp-tit ol"></span><span class="fp-gotas"><b id="fp-gotas"></b></span></div>`
    + `<div class="fp-tubo"><canvas id="fp-tubo" aria-hidden="true"></canvas><div class="fp-nivel" id="fp-nivel" hidden></div></div>`
    + `<div class="fp-pie"><span id="fp-xp"></span><span id="fp-cuenta"></span></div><div class="fp-premios" id="fp-premios"></div>`;
  caja.querySelector('.fp-gotas').prepend(iconoPeq(pintaGotas, 22));
  E('fin-estrellas').after(caja);
  return caja;
}
function finPaseMuestra(r) {
  const caja = finPaseCaja();
  cancelAnimationFrame(FINP.raf); FINP.raf = 0;
  caja.hidden = !(r && r.eco); if (caja.hidden) return;
  Object.assign(FINP, { r, v: r.eco.xpA, nivel: finNivelDe(r.eco.xpA), seg: null, fase: 'espera', t: 0, flash: 0, parts: [], burbujas: [], gotasV: 0, espera: 0.55 });
  FINP.meta = finXpMeta();
  caja.querySelector('.fp-tit').textContent = tr('PASE DE TEMPORADA');
  E('fp-xp').textContent = '+' + (FINP.meta - r.eco.xpA) + ' XP';
  E('fp-gotas').textContent = r.eco.gotas ? '+0' : tr('tope de hoy');
  E('fp-premios').innerHTML = ''; E('fp-nivel').hidden = true;
  finPaseCuenta();
  FINP.ultimo = performance.now(); FINP.raf = requestAnimationFrame(finPaseFotograma);
}
function finPaseCuenta() {
  const lleno = FINP.nivel >= ECO.niveles;
  E('fp-cuenta').textContent = lleno ? tr('¡Pase completo!') : tr('{a} / {b} XP', { a: Math.floor(FINP.v - (FINP.nivel - 1) * ECO.xpNivel), b: ECO.xpNivel });
}
// el siguiente tramo: hasta el final del nivel o hasta la meta, lo que llegue antes (cada tramo con su tiempo y su frenada)
function finTramo() {
  const tope = FINP.nivel >= ECO.niveles ? FINP.v : Math.min(FINP.meta, FINP.nivel * ECO.xpNivel), d = tope - FINP.v;
  return d > 0.5 ? { de: FINP.v, a: tope, t: 0, dur: 0.75 + d / ECO.xpNivel * 1.3 } : null;
}

/* ---------- el bucle: las fases (espera, llena, fiesta, vacía, fin) y el dibujo ---------- */
// si el servidor contesta otra cosa, la meta cambia: se sigue hasta ahí (y si es menos, se pone directamente)
function finPaseMeta(F) {
  const meta = finXpMeta();
  if (meta === F.meta) return;
  F.meta = meta; E('fp-xp').textContent = '+' + Math.max(0, meta - F.r.eco.xpA) + ' XP';
  if (meta < F.v) { F.v = meta; F.nivel = finNivelDe(meta); F.seg = null; finPaseCuenta(); }
  if (F.fase === 'fin') F.fase = 'llena';
}
// la fase de llenado: un tramo de la barra cada vez, y al acabarlo se sube de nivel si toca
function finPaseLlena(F, dt) {
  if (!F.seg) F.seg = finTramo();
  if (!F.seg) { F.fase = 'fin'; return; }
  const S = F.seg; S.t += dt; const k = Math.min(1, S.t / S.dur), e = 1 - Math.pow(1 - k, 3);
  F.v = S.de + (S.a - S.de) * e; finPaseCuenta();
  if (k < 1) return;
  F.v = S.a; F.seg = null;
  if (F.nivel < ECO.niveles && F.v >= F.nivel * ECO.xpNivel) finSubeNivel();
}
// cada fase tiene su paso: espera → llena → (fiesta → vacia → llena…) → fin
function finPaseFase(F, dt) {
  if (F.fase === 'espera') { F.espera -= dt; if (F.espera <= 0) F.fase = 'llena'; }
  else if (F.fase === 'llena') finPaseLlena(F, dt);
  else if (F.fase === 'fiesta') { F.fiesta -= dt; if (F.fiesta <= 0) { F.fase = 'vacia'; F.vacia = 0.4; } }
  else if (F.fase === 'vacia') {
    F.vacia -= dt;
    if (F.vacia <= 0) { F.nivel = Math.min(ECO.niveles, F.nivel + 1); F.burbujas = []; F.fase = 'llena'; finPaseCuenta(); }
  }
}
// las Gotas, contando hacia arriba a la vez que se llena
function finPaseGotas(F, dt) {
  const g = F.r.eco.gotas;
  if (!(g && F.fase !== 'espera' && F.gotasV < g)) return;
  F.gotasV = Math.min(g, F.gotasV + Math.max(dt * g / 1.1, dt * 12));
  E('fp-gotas').textContent = '+' + Math.floor(F.gotasV);
  F.gotaT -= dt; if (F.gotaT <= 0 || F.gotasV >= g) { F.gotaT = 0.12; play('gota'); }
  if (F.gotasV >= g) E('fp-gotas').parentNode.classList.add('lleno');
}
function finPaseFotograma(now) {
  const F = FINP;
  if (E('p-fin').hidden || !E('fin-pase') || E('fin-pase').hidden) { F.raf = 0; return; }
  const dt = Math.min(0.05, (now - F.ultimo) / 1000); F.ultimo = now; F.t += dt;
  finPaseMeta(F);
  finPaseFase(F, dt);
  finPaseGotas(F, dt);
  finPaseDibuja(dt);
  F.raf = requestAnimationFrame(finPaseFotograma);
}
// sube de nivel: destello, chispas, el cartel con el premio y, al acabar, se vacía y vuelve a llenarse con lo que sobra
function finSubeNivel() {
  const F = FINP, n = F.nivel + 1;
  F.fase = 'fiesta'; F.fiesta = 1.9; F.flash = 1; play('levelup'); setTimeout(() => play('crown'), 180); vibra(30);
  const premios = finPremiosNivel(n), cartel = E('fp-nivel');
  cartel.innerHTML = `<b class="ol">${esc(tr('¡NIVEL {n}!', { n }))}</b>`;
  if (premios.length) cartel.appendChild(finPremiosHtml(premios));
  cartel.hidden = false; cartel.classList.remove('sale'); void cartel.offsetWidth; cartel.classList.add('entra');
  setTimeout(() => {      // el cartel se recoge y queda debajo, como recuerdo del nivel y de lo que ha dado
    cartel.classList.add('sale');
    setTimeout(() => { cartel.hidden = true; cartel.classList.remove('entra', 'sale'); }, 300);
    const fila = document.createElement('div'); fila.className = 'fp-hecho';
    const t = document.createElement('b'); t.className = 'ol'; t.textContent = tr('¡NIVEL {n}!', { n }); fila.appendChild(t);
    if (premios.length) fila.appendChild(finPremiosHtml(premios));
    E('fp-premios').appendChild(fila);
  }, 2300);
  // chispas desde la tapa de la derecha y a lo largo del tubo
  const L = finMedidas();
  for (let i = 0; i < 70; i++) {
    const enTubo = i < 30, x = enTubo ? L.x0 + Math.random() * (L.x1 - L.x0) : L.bx2, y = L.cy, a = enTubo ? -Math.PI / 2 + (Math.random() - 0.5) * 2.2 : Math.random() * TAU, v = 80 + Math.random() * 220;
    F.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, vida: 0.7 + Math.random() * 0.8, max: 1.5, s: 2.5 + Math.random() * 3.5, col: FINP_COL[i % 7], tipo: i % 3 ? 'confeti' : 'estrella', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 });
  }
}

/* ---------- el dibujo del tubo ---------- */
// el lienzo es más grande que su hueco (sobresale por arriba y por abajo) para que las chispas no se corten
function finMedidas(F = FINP) {
  const R = F.R || 22, cy = F.h / 2, th = F.th || 34;
  return { R, cy, th, bx1: R + 3, bx2: F.w - R - 3, x0: 2 * R + 14, x1: F.w - 2 * R - 14 };
}
function finCapsula(c, x0, y0, x1, y1) { const r = (y1 - y0) / 2; c.beginPath(); c.moveTo(x0 + r, y0); c.lineTo(x1 - r, y0); c.arc(x1 - r, y0 + r, r, -Math.PI / 2, Math.PI / 2); c.lineTo(x0 + r, y1); c.arc(x0 + r, y0 + r, r, Math.PI / 2, Math.PI * 1.5); c.closePath(); }
function finInsignia(c, x, y, R, n, oro, brillo) {
  c.save();
  if (brillo > 0) { const g = c.createRadialGradient(x, y, R * 0.5, x, y, R * 2.4); g.addColorStop(0, `rgba(255,224,122,${0.8 * brillo})`); g.addColorStop(1, 'rgba(255,224,122,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 2.4, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(x, y + 3, R, 0, TAU); c.fillStyle = OL; c.fill();
  const g = c.createLinearGradient(0, y - R, 0, y + R);
  if (oro) { g.addColorStop(0, '#ffe98a'); g.addColorStop(0.55, '#ffcb3d'); g.addColorStop(1, '#d98a12'); } else { g.addColorStop(0, '#7d8bb0'); g.addColorStop(1, '#3d4a6e'); }
  c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(x, y, R - 5, Math.PI * 1.1, Math.PI * 1.75); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineCap = 'round'; c.stroke();
  rotulo(c, String(n), x, y + 2 * R / 22, (n > 9 ? 17 : 20) * R / 22, '#fff6ea', OL);
  c.restore();
}
function finPaseDibuja(dt) {
  const F = FINP;
  F.lleno = F.nivel >= ECO.niveles; F.cols = FINP_COL;
  const dentro = F.lleno ? 1 : Math.max(0, Math.min(1, (F.v - (F.nivel - 1) * ECO.xpNivel) / ECO.xpNivel));
  F.frac = F.fase === 'fiesta' ? 1 : F.fase === 'vacia' ? Math.max(0, F.vacia / 0.4) : dentro;
  tuboPinta(E('fp-tubo'), F, dt);
}
// EL TUBO (también lo usan los talentos: talentos-pantalla.js y talentos-fin.js). F: { t, frac, fase, nivel, lleno, cols, burbujas, parts, flash, vacia, R, th }
// la pintura: franjas de colores inclinadas que se mueven y ondulan, recortadas por el frente con su onda, con burbujas y volumen
function tuboPintura(c, F, dt, G) {
  const { ix0, ix1, iy0, iy1, xf, th, frac, t, COL } = G;
  c.save(); finCapsula(c, ix0, iy0, ix1, iy1); c.clip();
  c.beginPath(); c.moveTo(ix0 - 2, iy0 - 2);
  const onda = F.fase === 'llena' ? 3.2 : 2;
  for (let y = iy0 - 2; y <= iy1 + 2; y += 2) c.lineTo(Math.min(ix1 + 4, xf + Math.sin(y * 0.38 + t * 7) * onda * Math.min(1, frac * 8)), y);
  c.lineTo(ix0 - 2, iy1 + 2); c.closePath(); c.save(); c.clip();
  const sw = th * 0.38, paso = sw * COL.length, mueve = (t * 26) % paso;
  for (let k = -2; ix0 - th + k * sw - mueve < xf + th; k++) {
    const bx = ix0 + k * sw + mueve - th;
    c.beginPath();
    for (let y = iy0 - 2; y <= iy1 + 2; y += 3) c.lineTo(bx + (iy1 - y) * 0.6 + Math.sin(y * 0.3 + t * 3 + k) * 2.2, y);
    for (let y = iy1 + 2; y >= iy0 - 2; y -= 3) c.lineTo(bx + sw + 0.6 + (iy1 - y) * 0.6 + Math.sin(y * 0.3 + t * 3 + k + 0.6) * 2.2, y);
    c.closePath(); c.fillStyle = COL[((k % COL.length) + COL.length) % COL.length]; c.fill();
  }
  // volumen: luz arriba y sombra abajo, como un líquido dentro de un tubo
  const vol = c.createLinearGradient(0, iy0, 0, iy1); vol.addColorStop(0, 'rgba(255,255,255,0.42)'); vol.addColorStop(0.35, 'rgba(255,255,255,0.05)'); vol.addColorStop(0.7, 'rgba(32,16,44,0.05)'); vol.addColorStop(1, 'rgba(32,16,44,0.45)');
  c.fillStyle = vol; c.fillRect(ix0, iy0, xf - ix0 + 6, iy1 - iy0);
  // burbujas que suben (más mientras se llena)
  if (Math.random() < (F.fase === 'llena' ? 0.28 : 0.08) && xf - ix0 > 12) F.burbujas.push({ x: ix0 + 6 + Math.random() * (xf - ix0 - 10), y: iy1 + 2, r: 1.2 + Math.random() * 2.4, v: 10 + Math.random() * 16, f: Math.random() * 6 });
  c.lineWidth = 1.2;
  for (const b of F.burbujas) {
    b.y -= b.v * dt; b.f += dt * 5; const bx = b.x + Math.sin(b.f) * 1.2;
    c.beginPath(); c.arc(bx, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.stroke();
    c.beginPath(); c.arc(bx - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, 0, TAU); c.fillStyle = '#fff'; c.fill();
  }
  F.burbujas = F.burbujas.filter(b => b.y > iy0 - 3 && b.x < xf);
  c.restore();
  // el frente: una línea clara con la misma onda
  if (frac < 0.995) {
    c.beginPath(); for (let y = iy0; y <= iy1; y += 2) c.lineTo(xf + Math.sin(y * 0.38 + t * 7) * onda * Math.min(1, frac * 8), y);
    c.lineWidth = 2.2; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.stroke();
  }
  c.restore();
}
// el cristal por encima: rayitas de medida, el brillo de arriba, el reflejo de abajo y un destello que pasa de vez en cuando
function tuboCristal(c, F, G) {
  const { x0, y0, x1, y1, th, t } = G;
  c.save(); finCapsula(c, x0, y0, x1, y1); c.clip();
  c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.5;
  for (let i = 1; i < 10; i++) { const x = x0 + (x1 - x0) * i / 10; c.beginPath(); c.moveTo(x, y1 - 3); c.lineTo(x, y1 - (i === 5 ? 10 : 7)); c.stroke(); }
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0 + th * 0.55, y0 + th * 0.24); c.lineTo(x1 - th * 0.55, y0 + th * 0.24); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.5)'; c.stroke();
  c.beginPath(); c.moveTo(x0 + th * 0.4, y0 + th * 0.24); c.lineTo(x0 + th * 0.4 + 6, y0 + th * 0.24); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke();
  c.beginPath(); c.moveTo(x0 + th, y1 - th * 0.2); c.lineTo(x1 - th, y1 - th * 0.2); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.16)'; c.stroke();
  const pasa = ((t * 0.45) % 1.6) - 0.3, gx = x0 + (x1 - x0) * pasa;
  if (pasa > -0.2 && pasa < 1.2) { const gl = c.createLinearGradient(gx - 30, 0, gx + 30, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.28)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.beginPath(); c.moveTo(gx - 22, y0); c.lineTo(gx + 6, y0); c.lineTo(gx - 6, y1); c.lineTo(gx - 34, y1); c.closePath(); c.fill(); }
  if (F.flash > 0) { c.globalAlpha = F.flash; c.fillStyle = '#fff6ea'; c.fillRect(x0, y0, x1 - x0, th); c.globalAlpha = 1; }
  c.restore();
  finCapsula(c, x0, y0, x1, y1); c.lineWidth = 4; c.strokeStyle = OL; c.stroke();
}
// las tapas: dos anillas de metal en los extremos del tubo
function tuboTapas(c, G) {
  const { x0, y0, x1, y1, th } = G;
  for (const x of [x0 + 5, x1 - 5]) {
    const g = c.createLinearGradient(0, y0 - 5, 0, y1 + 5); g.addColorStop(0, '#d9ccff'); g.addColorStop(0.45, '#8f7fc4'); g.addColorStop(1, '#3b2d63');
    c.beginPath(); rrPathRF(c, x - 6, y0 - 5, 12, th + 10, 5); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
    c.beginPath(); c.moveTo(x - 2.5, y0 - 1); c.lineTo(x - 2.5, y1 - 2); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineCap = 'round'; c.stroke();
  }
}
// las chispas
function tuboChispas(c, F, dt) {
  for (const p of F.parts) {
    p.vida -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 0.98; p.rot += p.vr * dt;
    c.globalAlpha = Math.max(0, Math.min(1, p.vida / p.max * 1.8)); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col;
    if (p.tipo === 'confeti') c.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9);
    else { c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? p.s * 0.4 : p.s * 1.3; c.lineTo(Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r); } c.fill(); }
    c.restore();
  }
  c.globalAlpha = 1; F.parts = F.parts.filter(p => p.vida > 0);
  F.flash = Math.max(0, F.flash - dt * 2.4);}
function tuboPinta(cv, F, dt) {
  const d = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  F.w = w; F.h = h; F.d = d;
  const c = cv.getContext('2d'), L = finMedidas(F), { cy, th, x0, x1 } = L, y0 = cy - th / 2, y1 = cy + th / 2, t = F.t, COL = F.cols || FINP_COL;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineJoin = 'round';
  const lleno = F.lleno, frac = F.frac;
  // la sombra y el fondo del cristal
  finCapsula(c, x0, y0 + 4, x1, y1 + 4); c.fillStyle = OL; c.fill();
  finCapsula(c, x0, y0, x1, y1); const fondo = c.createLinearGradient(0, y0, 0, y1); fondo.addColorStop(0, '#2a2248'); fondo.addColorStop(1, '#120c24'); c.fillStyle = fondo; c.fill();
  const ix0 = x0 + 3, ix1 = x1 - 3, iy0 = y0 + 3, iy1 = y1 - 3, xf = ix0 + (ix1 - ix0) * frac;
  const G = { x0, y0, x1, y1, ix0, ix1, iy0, iy1, xf, th, frac, t, COL };
  if (frac > 0.003) tuboPintura(c, F, dt, G);
  tuboCristal(c, F, G);
  tuboTapas(c, G);
  // las insignias: el nivel en el que estás y el siguiente (se pone de oro al llegar)
  const sube = F.fase === 'fiesta' || F.fase === 'vacia', pulso = sube ? 0.6 + 0.4 * Math.sin(t * 14) : 0;
  finInsignia(c, L.bx1, cy, L.R, F.nivel, true, 0);
  if (!lleno) finInsignia(c, L.bx2, cy, L.R * (sube ? 1.08 : 1), F.nivel + 1, sube, pulso);
  tuboChispas(c, F, dt);
}

/* ---------- la pestaña PASE (#p-pase, pasePinta de economia.js): el mismo tubo, que se llena desde 0 hasta tu experiencia al abrirla ---------- */
const PASEUI = { raf: 0, ultimo: 0, tubo: null };
function paseTuboPon(nv, dentro) {
  const lleno = nv >= ECO.niveles, meta = lleno ? 1 : Math.max(0, Math.min(1, dentro / ECO.xpNivel)), viejo = PASEUI.tubo;
  // si ya estaba abierta (por ejemplo, al comprar el premium) no vuelve a empezar desde 0
  const sigue = viejo && viejo.nivel === nv && !E('p-pase').hidden;
  PASEUI.tubo = { t: sigue ? viejo.t : 0, frac: sigue ? Math.min(viejo.frac, meta) : 0, meta, fase: 'llena', nivel: nv, lleno, cols: FINP_COL, burbujas: sigue ? viejo.burbujas : [], parts: [], flash: 0, R: 22, th: 34 };
  PASEUI.ultimo = performance.now();
  if (!PASEUI.raf) PASEUI.raf = requestAnimationFrame(paseTuboFotograma);
}
function paseTuboFotograma(now) {
  if (E('p-pase').hidden || !PASEUI.tubo) { PASEUI.raf = 0; return; }
  const F = PASEUI.tubo, dt = Math.min(0.05, (now - PASEUI.ultimo) / 1000); PASEUI.ultimo = now;
  F.t += dt;
  if (F.frac < F.meta) { F.frac = Math.min(F.meta, F.frac + dt * Math.max(0.25, (F.meta - F.frac) * 2.6)); if (F.frac >= F.meta) F.fase = 'fin'; }
  tuboPinta(E('pase-tubo'), F, dt);
  PASEUI.raf = requestAnimationFrame(paseTuboFotograma);
}

;
// Fans of Rouflage · EL PANEL DEL TALLER (al pintarte): el medidor de camuflaje, la tinta, la pintura rápida y los botones del taller.
// Antes estaba en interfaz.js; el taller en sí (pincel, cubo, figuras…) está en taller*.js.
'use strict';
function muestraTaller(si) { E('taller').hidden = !si; if (si) refrescaTaller(); refrescaHud(true); }
function pintaMedidor(n) { E('t-camo').textContent = n + ' %'; const b = E('t-barra'); b.style.width = n + '%'; b.style.background = colorCamo(n); }
function refrescaTinta() { const yo = J.yo; if (!yo) return; const n = Math.max(0, Math.ceil(yo.tinta)); ponTexto('tinta', E('t-tinta-n'), String(n)); E('t-tinta-barra').style.width = Math.max(0, yo.tinta / tintaSen(yo) * 100) + '%'; }
// el botón de la pintura rápida: apagado mientras se recarga, con los segundos que faltan en el rótulo (lo llama avanzaTaller cada fotograma)
const RAPIDA = { seg: -1 };
function refrescaRapida() {
  const yo = J.yo, b = E('t-rapida'); if (!yo || !b) return;
  const seg = Math.ceil(yo.rapida); if (seg === RAPIDA.seg) return; RAPIDA.seg = seg;
  b.disabled = seg > 0; b.querySelector('small').textContent = seg > 0 ? seg + ' s' : tr('Rápida');
}
function refrescaTaller() {
  E('taller').classList.toggle('plegado', TALLER.plegado); RAPIDA.seg = -1; refrescaRapida();
  const pl = E('t-plegar'); pl.setAttribute('aria-expanded', String(!TALLER.plegado)); pl.setAttribute('aria-label', TALLER.plegado ? tr('Mostrar las herramientas') : tr('Ocultar las herramientas'));
  E('t-gota').classList.toggle('puesto', TALLER.herr === 'gota');
  for (const b of document.querySelectorAll('.t-radio')) b.classList.toggle('puesto', TALLER.herr === 'pincel' && RADIOS[+b.dataset.radio] === TALLER.radio);
  E('t-calco').classList.toggle('puesto', TALLER.calco); E('t-senuelo').classList.toggle('puesto', TALLER.herr === 'senuelo');
  E('t-ayuda').textContent = TALLER.herr === 'senuelo' ? tr('Señuelo: pinta en el suelo, cerca de ti. Gasta tinta y los becarios pueden picar.') : tr('Toca el suelo para coger su color y pinta tu cuerpo con el dedo.');
  refrescaTinta();
  for (const b of document.querySelectorAll('.t-cabezal')) b.classList.toggle('puesto', TALLER.cabezal === b.dataset.cabezal);
  for (const b of document.querySelectorAll('.t-figura')) b.classList.toggle('puesto', TALLER.herr === b.dataset.figura);
  const post = (J.yo && J.yo.postura) || 'firmes';
  for (const b of document.querySelectorAll('.t-postura')) b.classList.toggle('puesto', b.dataset.postura === post);
  const pal = E('t-paleta');
  if (!pal.children.length) for (const col of paletaDelMapa()) {
    const b = document.createElement('button'); b.type = 'button'; b.style.background = col; b.dataset.color = col; b.setAttribute('aria-label', tr('Color') + ' ' + col);
    b.onclick = () => { ponColor(col); if (TALLER.herr === 'gota') TALLER.herr = 'pincel'; play('select'); refrescaTaller(); };
    pal.appendChild(b);
  }
  for (const b of pal.children) b.classList.toggle('puesto', b.dataset.color === TALLER.color);
  E('t-color').style.background = TALLER.color;
  const caja = E('t-recientes'); caja.textContent = '';
  for (const col of TALLER.recientes) {
    const b = document.createElement('button'); b.type = 'button'; b.style.background = col; b.setAttribute('aria-label', tr('Color') + ' ' + col);
    if (col === TALLER.color) b.className = 'puesto';
    b.onclick = () => { ponColor(col); if (TALLER.herr === 'gota') TALLER.herr = 'pincel'; play('select'); refrescaTaller(); };
    caja.appendChild(b);
  }
  refrescaMenuPintar();
}

;
// Fans of Rouflage · LA FOTO DEL CAMUFLAJE: al acabar una partida de colado, el botón COMPARTIR saca una tarjeta con la foto del sitio
// donde te escondiste («¿ME ENCUENTRAS?») para mandarla por WhatsApp, TikTok… y retar a tus amigos a encontrarte. La foto se hace al
// empezar la caza y otra vez al acabar si seguías escondido (fotoHaz, lo llaman cambiaFase y termina), sin luces ni marcas: solo el
// suelo, los muebles y los personajes de alrededor, como los verían los becarios con la luz encendida.
'use strict';
const FOTO = { lado: 230, px: 720, cv: null, camo: 0 };      // lo que se ve del mundo (unidades) y lo que mide la foto (píxeles)

// la foto del sitio donde está `yo`: el suelo, los muebles y los personajes cercanos, de atrás adelante
function fotoHaz(yo) {
  if (!yo || yo.clase !== 'camaleon' || yo.fuera || !MAPA.fondo) return;
  try {
    const L = FOTO.lado, cx = limita(yo.x, L / 2, ANCHO - L / 2), cy = limita(yo.y - 26, L / 2, ALTO - L / 2), x0 = cx - L / 2, y0 = cy - L / 2;
    const cv2 = FOTO.cv || (FOTO.cv = document.createElement('canvas')); cv2.width = cv2.height = FOTO.px;
    const c = cv2.getContext('2d'), k = FOTO.px / L;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = COLOR_MURO; c.fillRect(0, 0, FOTO.px, FOTO.px);
    c.drawImage(MAPA.fondo, x0 * ESC_FONDO, y0 * ESC_FONDO, L * ESC_FONDO, L * ESC_FONDO, 0, 0, FOTO.px, FOTO.px);
    c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    const t = J.t || 0;
    for (const q of fotoCosasCerca(x0, y0, L)) { if (q.T) c.drawImage(q.dibujo.cv, q.dib.x0, q.dib.y0, q.dib.w, q.dib.h); else { pintaAlubia(c, q, t); c.globalAlpha = 1; } }
    FOTO.camo = yo.camo || 0;
    FOTO.reto = fotoReto(yo);
    if (typeof RETO !== 'undefined') RETO.creando = null;
    fotoOlvida();
  } catch (err) { console.warn('[foto]', err); FOTO.cv = null; }
}
// los muebles y los personajes que caen en el encuadre, de atrás adelante
function fotoCosasCerca(x0, y0, L) {
  const cosas = [];
  for (const m of MAPA.porY) if (m.dib.x0 < x0 + L && m.dib.x0 + m.dib.w > x0 && m.dib.y0 < y0 + L + 60 && m.dib.y0 + m.dib.h > y0) cosas.push(m);
  for (const e of J.camaleones) if (!e.fuera && !(e.invis > 0) && e.x > x0 - 40 && e.x < x0 + L + 40 && e.y > y0 - 10 && e.y < y0 + L + 80) cosas.push(e);
  return cosas.sort((a, b) => a.y - b.y);
}
// lo que hace falta para el reto compartido (reto.js): el sitio, la postura y la pintura de este momento
function fotoReto(yo) {
  let png = ''; try { png = yo.piel.toDataURL('image/png'); png = png.slice(png.indexOf(',') + 1); } catch (_) { png = ''; }
  return png && !MAPA_ACT.esc ? {      // (en un escenario de Mi escenario no hay reto: los demás no tienen ese mapa)
    mapa: MAPA.id, x: Math.round(yo.x), y: Math.round(yo.y), postura: yo.postura || 'firmes', animal: yo.tipo, camo: Math.round(yo.camo || 0), piel: png } : null;
}
const fotoHay = () => !!FOTO.cv && J.modo === 'camaleon';

// la tarjeta para compartir: título, la foto y el pie con el juego y el código del reto (si lo hay)
function fotoTarjeta(codigo) {
  const W = 1080, H = 1350, cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
  const c = cv2.getContext('2d');
  c.fillStyle = '#18223a'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.06)'; c.fillRect(0, i * 75, W, 75); }
  rotulo(c, tr('¿ME ENCUENTRAS?'), W / 2, 120, 96, '#ffcb3d', OL);
  rotulo(c, codigo ? tr('Tienes 20 segundos y 3 disparos') : tr('Estoy escondido en esta foto'), W / 2, 205, 44, '#fff6ea', OL, LETRA_UI);
  const lado = 880, m = (W - lado) / 2, y = 255;
  c.fillStyle = OL; c.fillRect(m - 12, y - 12, lado + 24, lado + 24);
  c.drawImage(FOTO.cv, m, y, lado, lado);
  rotulo(c, tr('Camuflaje: {n} %', { n: FOTO.camo }), W / 2, y + lado + 85, 50, '#7ee04a', OL, LETRA_UI);
  rotulo(c, codigo ? 'Fans of Rouflage · ' + tr('reto {c}', { c: codigo }) : 'Fans of Rouflage', W / 2, H - 55, 40, '#fff6ea', OL, LETRA_UI);
  return cv2;
}
// compartir: primero se guarda el reto (para que la foto lleve su enlace) y luego el menú del móvil con la imagen y el enlace.
// Si el móvil no deja mandar imágenes, el enlace y la imagen por separado; si nada de eso, se copia el enlace y se descarga la imagen.
// El menú de compartir solo se abre poco después de tocar: si el servidor tarda y el móvil lo rechaza, el botón queda listo para un segundo toque al momento
const FOTO_LISTA = { blob: null, url: '', codigo: '' };
async function fotoComparte() {
  if (!fotoHay()) return;
  play('select');
  const b = E('b-foto');
  if (!FOTO_LISTA.blob) {
    b.disabled = true; b.classList.add('cargando');
    const codigo = await retoCrear();
    b.disabled = false; b.classList.remove('cargando');
    FOTO_LISTA.codigo = codigo || ''; FOTO_LISTA.url = codigo ? retoUrl(codigo) : refEnlace(urlJuego());
    FOTO_LISTA.blob = await new Promise(r => fotoTarjeta(codigo).toBlob(r, 'image/png'));
    if (!FOTO_LISTA.blob) return;
  }
  misionEvento('comparte');      // misiones y logros (misiones.js)
  const { blob, url, codigo } = FOTO_LISTA;
  const archivo = new File([blob], 'rouflage-me-encuentras.png', { type: 'image/png' });
  const texto = codigo ? tr('Me he escondido. Tienes 20 segundos y 3 disparos. ¿Me encuentras?') : tr('¿Me encuentras? Juega gratis a Fans of Rouflage');
  if (await appCompartir(texto, url, blob, archivo.name)) return;      // dentro de la app: el menú de Android con la foto (util.js)
  try {
    if (navigator.canShare && navigator.canShare({ files: [archivo], url })) { await navigator.share({ files: [archivo], title: 'Fans of Rouflage', text: texto, url }); return; }
    if (navigator.share) { await navigator.share({ title: 'Fans of Rouflage', text: texto, url }); return; }
  } catch (e) {
    if (e && e.name === 'AbortError') return;      // lo ha cancelado él
    if (e && e.name === 'NotAllowedError') { b.querySelector('b').textContent = tr('TOCA OTRA VEZ PARA ENVIAR'); return; }      // tardó el servidor: el segundo toque ya va al momento
  }
  try { await navigator.clipboard.writeText(texto + ' ' + url); } catch (_) { /* sin portapapeles */ }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = archivo.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  avisa(tr('Enlace copiado e imagen guardada: mándaselos a tus amigos'), 'bueno');
}
// cada partida nueva empieza sin foto preparada (lo llama fotoHaz al hacer una foto nueva)
function fotoOlvida() { FOTO_LISTA.blob = null; FOTO_LISTA.url = ''; FOTO_LISTA.codigo = ''; const b = E('b-foto'); if (b && b.querySelector('b')) b.querySelector('b').textContent = tr('COMPARTIR MI ESCONDITE'); }

;
// Fans of Rouflage · LA GALERÍA DE DISFRACES (extra «galeria», modos.js): al acabar la partida, cada colado aparece en su pedestal (el trozo de
// suelo donde se escondió, con su pintura y su postura) y todos, fantasmas incluidos, votan el MEJOR y el PEOR camuflaje. Se vota durante
// GALERIA.plazo segundos o hasta que ha votado todo el mundo. El mejor se lleva GALERIA.premio puntos en la clasificación; el peor, una frase de
// Microblizz. Los bots votan solos (en el PvP los vota el anfitrión); por internet cada voto viaja en un mensaje `vt` y cada navegador cuenta.
'use strict';

const GALERIA = { plazo: 15, premio: 60, candidatos: [], votos: new Map(), mio: { mejor: null, peor: null }, t: 0, cerrada: false, tic: null };
const FRASES_PEOR = [
  'Microblizz: «Eso no es camuflaje, es una petición de ayuda».',
  'Microblizz: «Hemos visto extintores mejor escondidos».',
  'Microblizz: «La pintura se cobra del sueldo. Y no hay sueldo».',
  'Phony: «Yo lo habría encontrado con los ojos cerrados. Que es como los tengo».',
];
// cada uno se identifica por su plaza (PvP) o por su sitio en la lista (solitario): es igual en todos los navegadores
const galId = e => e.slot >= 0 ? e.slot : J.entes.indexOf(e);
const galEnte = id => J.entes.find(e => galId(e) === id);

// al terminar la partida: ¿hay galería? Solo con el extra puesto y al menos dos colados que se hayan pintado (los contagiados ya van de gris)
function galeriaPrepara() {
  GALERIA.candidatos = extraOn('galeria') ? J.camaleones.filter(e => e.pintado || e.jugador) : [];
  GALERIA.votos = new Map(); GALERIA.mio = { mejor: null, peor: null }; GALERIA.t = 0; GALERIA.cerrada = false; GALERIA.pre = null; GALERIA.mejor = GALERIA.peor = null;
  GALERIA.frase = FRASES_PEOR[Math.floor(Math.random() * FRASES_PEOR.length)];
  const caja = E('fin-galeria'); if (caja) { caja.dataset.lista = ''; caja.innerHTML = ''; caja.hidden = true; }
  if (GALERIA.candidatos.length < 2) { GALERIA.candidatos = []; return; }
  for (const e of J.entes) if (e.galeria) e.galeria = 0;
  // los bots votan a su aire pasados unos segundos (en el PvP solo los del anfitrión)
  for (const b of J.entes) if (b.bot && (!J.pvp || RFP.soyHost)) setTimeout(() => { if (!GALERIA.cerrada && J.fase === 'fin') galeriaVotaBot(b); }, 1500 + Math.random() * 5000);
}
const galeriaActiva = () => GALERIA.candidatos.length > 0;
// un bot vota: el mejor camuflaje suele ser el de más porcentaje, el peor el de menos (con algo de azar para que no sea un cálculo)
function galeriaVotaBot(b) {
  const otros = GALERIA.candidatos.filter(e => e !== b && e !== b.cuerpo); if (otros.length < 2) return;
  const nota = e => e.camo + Math.random() * 30;
  const orden = otros.slice().sort((a, c) => nota(c) - nota(a));
  galeriaVota(b, galId(orden[0]), galId(orden[orden.length - 1]), true);
}
// el voto de alguien (tuyo, de un bot o llegado por la red): mejor y peor, sin votarse a uno mismo
function galeriaVota(quien, mejor, peor, manda) {
  if (GALERIA.cerrada || mejor === peor) return;
  const id = galId(quien), suyo = quien.cuerpo ? galId(quien.cuerpo) : -1; if (mejor === id || peor === id || mejor === suyo || peor === suyo) return;
  if (!galEnte(mejor) || !galEnte(peor)) return;
  GALERIA.votos.set(id, { mejor, peor });
  if (manda && J.pvp) rfpManda({ t: 'vt', s: id, b: mejor, p: peor });
  if (quien.jugador) { GALERIA.mio = { mejor, peor }; play('select'); }
  galeriaPinta();
  if (galeriaTodosVotaron()) galeriaCierra();
}
function rfpVotoRecibido(m) {
  const e = RFP.slots[m.s] && RFP.slots[m.s].ente; if (!e || !galeriaActiva()) return;
  if (!(m.de === m.s || (m.de === RFP.host && e.bot))) return;      // cada uno vota por sí mismo; los bots, el anfitrión
  galeriaVota(e, m.b, m.p, false);
}
const galeriaTodosVotaron = () => J.entes.filter(e => !e.dueno).every(e => GALERIA.votos.has(galId(e)));      // (los cuerpos de Ida y vuelta no votan: vota su becario)
// el recuento: cuántos votos de mejor y de peor tiene cada candidato
function galeriaRecuento() {
  const r = new Map(GALERIA.candidatos.map(e => [galId(e), { mejor: 0, peor: 0 }]));
  for (const v of GALERIA.votos.values()) { if (r.has(v.mejor)) r.get(v.mejor).mejor++; if (r.has(v.peor)) r.get(v.peor).peor++; }
  return r;
}
function galeriaCierra() {
  if (GALERIA.cerrada || !galeriaActiva()) return;
  GALERIA.cerrada = true;
  const r = galeriaRecuento(), lista = GALERIA.candidatos.slice();
  const mejor = lista.sort((a, b) => (r.get(galId(b)).mejor - r.get(galId(a)).mejor) || (b.camo - a.camo))[0];
  const peor = lista.filter(e => e !== mejor).sort((a, b) => (r.get(galId(b)).peor - r.get(galId(a)).peor) || (a.camo - b.camo))[0];
  GALERIA.mejor = mejor; GALERIA.peor = peor;
  if (mejor) mejor.galeria = GALERIA.premio;
  if (J.resultado) J.resultado.ranking = clasificacion();
  play(mejor && mejor.jugador ? 'crown' : 'select');
  galeriaPinta();
  if (!E('p-fin').hidden) E('fin-ranking').innerHTML = pintaRankingFin(J.resultado.ranking);
}
// cada segundo mientras está abierta: el plazo
function galeriaAvanza(dt) {
  if (!galeriaActiva() || GALERIA.cerrada || J.fase !== 'fin') return;
  GALERIA.t += dt;
  const n = E('gal-plazo'); if (n) n.textContent = Math.max(0, Math.ceil(GALERIA.plazo - GALERIA.t)) + ' s';
  if (GALERIA.t >= GALERIA.plazo) galeriaCierra();
}

// ---------- la pantalla: los pedestales en la ventana del final ----------
function galeriaPinta() {
  const caja = E('fin-galeria'); if (!caja) return;
  caja.hidden = !galeriaActiva(); if (caja.hidden) return;
  const r = galeriaRecuento(), yo = J.yo, puedo = !GALERIA.cerrada && yo && !GALERIA.votos.has(galId(yo));
  if (!caja.dataset.lista) { caja.dataset.lista = '1'; galeriaCreaFichas(caja); }
  for (const f of caja.querySelectorAll('.gal-ficha')) galeriaPintaFicha(f, r, yo, puedo);
  galeriaPintaSub(puedo);
  const fr = E('gal-frase'); fr.hidden = !(GALERIA.cerrada && GALERIA.peor);
  if (!fr.hidden) fr.textContent = tr('Peor camuflaje: {a}.', { a: GALERIA.peor.jugador ? tr('Tú') : GALERIA.peor.nombre }) + ' ' + tr(GALERIA.frase);
}
const galEsc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// las fichas de cada candidato, con su pedestal dibujado y sus botones
function galeriaCreaFichas(caja) {
  caja.innerHTML = `<h3 class="ol">${tr('GALERÍA DE DISFRACES')}</h3><p class="gal-sub" id="gal-sub"></p><div class="gal-rejilla">`
    + GALERIA.candidatos.map(e => `<div class="gal-ficha" data-id="${galId(e)}"><canvas width="120" height="120"></canvas><span class="gal-nom">${galEsc(e.jugador ? tr('Tú') : e.nombre)}<small>${e.fuera ? tr('Despedido') : e.camo + ' %'}</small></span>
        <span class="gal-votos"><b class="mejor"></b><b class="peor"></b></span><span class="gal-botones"><button type="button" class="boton peq" data-v="mejor">${tr('MEJOR')}</button><button type="button" class="boton peq gris" data-v="peor">${tr('PEOR')}</button></span></div>`).join('')
    + `</div><p class="gal-frase" id="gal-frase" hidden></p>`;
  for (const e of GALERIA.candidatos) galeriaPedestal(caja.querySelector(`.gal-ficha[data-id="${galId(e)}"] canvas`), e);
  caja.querySelectorAll('.gal-ficha button').forEach(b => { b.onclick = () => galeriaToca(Number(b.closest('.gal-ficha').dataset.id), b.dataset.v); });
}
// los votos de una ficha, si es la mía y si ganó o perdió; y los botones, solo si puedo votar y no es la mía
function galeriaPintaFicha(f, r, yo, puedo) {
  const id = Number(f.dataset.id), v = r.get(id) || { mejor: 0, peor: 0 }, e = galEnte(id);
  f.querySelector('.mejor').textContent = v.mejor ? '+' + v.mejor : ''; f.querySelector('.peor').textContent = v.peor ? '-' + v.peor : '';
  f.classList.toggle('mio-mejor', GALERIA.mio.mejor === id); f.classList.toggle('mio-peor', GALERIA.mio.peor === id);
  f.classList.toggle('gana', GALERIA.cerrada && GALERIA.mejor === e); f.classList.toggle('pierde', GALERIA.cerrada && GALERIA.peor === e);
  f.querySelector('.gal-botones').hidden = !puedo || (yo && (galId(yo) === id || (yo.cuerpo && galId(yo.cuerpo) === id)));
  for (const b of f.querySelectorAll('button')) b.classList.toggle('puesto', GALERIA.pre && GALERIA.pre[b.dataset.v] === id);
}
// la frase de debajo del título: el mejor camuflaje, o lo que falta para votar
function galeriaPintaSub(puedo) {
  const sub = E('gal-sub');
  if (GALERIA.cerrada) sub.textContent = GALERIA.mejor ? tr('Mejor camuflaje: {a} (+{n} puntos)', { a: GALERIA.mejor.jugador ? tr('Tú') : GALERIA.mejor.nombre, n: GALERIA.premio }) : '';
  else if (puedo) sub.innerHTML = `${galEsc(tr('Vota el mejor y el peor camuflaje'))} · <span id="gal-plazo">${Math.max(0, Math.ceil(GALERIA.plazo - GALERIA.t))} s</span>`;
  else sub.innerHTML = `${galEsc(tr('Esperando los demás votos'))} · <span id="gal-plazo">${Math.max(0, Math.ceil(GALERIA.plazo - GALERIA.t))} s</span>`;
}
// tocas MEJOR en uno y PEOR en otro: cuando están los dos, se vota
function galeriaToca(id, v) {
  GALERIA.pre = GALERIA.pre || { mejor: null, peor: null }; GALERIA.pre[v] = GALERIA.pre[v] === id ? null : id; play('select');
  if (GALERIA.pre.mejor != null && GALERIA.pre.peor != null && GALERIA.pre.mejor !== GALERIA.pre.peor) { galeriaVota(J.yo, GALERIA.pre.mejor, GALERIA.pre.peor, true); GALERIA.pre = null; }
  else galeriaPinta();
}
// el pedestal: el trozo de suelo donde se escondió, con los muebles de alrededor y él encima, congelado tal como estaba
function galeriaPedestal(cv, e) {
  const c = cv.getContext('2d'), z = 2, x0 = e.x - cv.width / z / 2, y0 = e.y - 24 - cv.height / z / 2;
  c.setTransform(z, 0, 0, z, -x0 * z, -y0 * z);
  c.drawImage(MAPA.fondo, 0, 0, ANCHO, ALTO);
  for (const f of MAPA.porY) if (f.dibujo) c.drawImage(f.dibujo.cv, f.dib.x0, f.dib.y0, f.dib.w, f.dib.h);
  const falso = Object.assign({}, e, { fuera: false, tFuera: 0, hielo: 1, tiembla: 0, invis: 0, pz: null });
  pintaAlubia(c, falso, 0);
}

;
// Fans of Rouflage · ELEGIR MAPA: los botones de mapa de la pantalla CONTRA BOTS (la estación, el parking…). Al tocar uno, el mapa
// se construye al momento y se ve de fondo con las alubias de paseo. La elección se guarda con la partida (SAVE.mapa) y vale para
// las partidas en solitario; por internet el mapa lo decide la semilla de la sala (mapaDeSemilla), el mismo para todos.
// MAPAS CON CANDADO (decidido por Daniel el 25-10-2026): mientras no acabas el tutorial (una partida de camaleón y otra de cazador, tutorial.js)
// solo se juega en la estación; después, cada partida GANADA (contra bots o en línea, con cualquier papel) abre el siguiente mapa de
// ORDEN_ABRIR, y las Backrooms son el último. Las victorias se cuentan en SAVE.mapasGana. Con amigos, el anfitrión solo elige entre los suyos.
'use strict';

// el orden en que se abren (aparte de ORDEN_MAPAS, que no se toca: de él sale el mapa de la semilla y debe ser igual en todas las versiones)
const ORDEN_ABRIR = ['estacion', 'parking', 'cloacas', 'jardines', 'residencial', 'hotel', 'backrooms'];

// cuántos mapas de ORDEN_ABRIR tienes abiertos (DESBLOQUEAR TODO de las pruebas los abre todos)
function mapasAbiertos() {
  if (typeof armarioEstado === 'function' && armarioEstado().todo && arPruebasVisibles()) return ORDEN_ABRIR.length;
  if (SAVE.mapasDev) return ORDEN_ABRIR.length;     // el código regalo de desarrollo (codigos.js, servidor/95)
  if (tutoFaltan().length) return 1;
  return Math.min(ORDEN_ABRIR.length, 1 + (SAVE.mapasGana | 0));
}
// un mapa que no está en la lista (MI ESCENARIO, uno nuevo sin apuntar) siempre se puede
const mapaAbierto = id => { const i = ORDEN_ABRIR.indexOf(id); return i < 0 || i < mapasAbiertos(); };
const mapasAbiertosLista = () => ORDEN_MAPAS.filter(mapaAbierto);

const mapaElegido = () => (SAVE.mapa && MAPAS[SAVE.mapa] && mapaAbierto(SAVE.mapa) ? SAVE.mapa : ORDEN_ABRIR[0]);
const mapaDeSemilla = semilla => ORDEN_MAPAS[Math.abs(semilla | 0) % ORDEN_MAPAS.length];

// al acabar una partida (sin conexión o en línea): si has ganado, apunta la victoria y devuelve la frase del mapa nuevo (o '')
function mapasFin(victoria) {
  if (!victoria || tutoFaltan().length) return '';      // las del tutorial no cuentan: primero hay que acabarlo
  const antes = mapasAbiertos();
  SAVE.mapasGana = (SAVE.mapasGana | 0) + 1; guardaPartida();
  const ahora = mapasAbiertos(); if (ahora <= antes) return '';
  const id = ORDEN_ABRIR[ahora - 1]; if (!MAPAS[id]) return '';
  return tr('¡Mapa nuevo: {mapa}! Ya puedes elegirlo.', { mapa: tr(MAPAS[id].nombre) });
}

function eligeMapa(id) {
  if (!MAPAS[id]) return;
  if (!mapaAbierto(id)) { play('deny'); avisa(textoCandado(id)); return; }
  if (id === MAPA.id) return;
  SAVE.mapa = id; guardaPartida();
  cargaMapa(id); escenaTitulo(); play('select');
  pintaBotonesMapa();
}
// lo que falta para abrir un mapa (corto: lo que cabe en el botón)
function textoCandado(id, corto) {
  if (tutoFaltan().length) return corto ? tr('Acaba el tutorial') : tr('Acaba el tutorial para abrir más mapas: juega una partida de camaleón y otra de cazador.');
  const faltan = ORDEN_ABRIR.indexOf(id) + 1 - mapasAbiertos();
  if (corto) return faltan === 1 ? tr('Gana 1 partida más') : tr('Gana {n} partidas más', { n: faltan });
  return faltan === 1 ? tr('Gana 1 partida más para abrir este mapa.') : tr('Gana {n} partidas más para abrir este mapa.', { n: faltan });
}
// el candado dibujado (contorno grueso, como los iconos de la serie)
const SVG_CANDADO = '<svg class="candado" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#14192b" stroke-width="4.5" stroke-linecap="round"/><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#c9d3e6" stroke-width="2" stroke-linecap="round"/><rect x="4" y="10.5" width="16" height="12" rx="3" fill="#f2c94c" stroke="#14192b" stroke-width="2.4"/><circle cx="12" cy="16" r="1.8" fill="#14192b"/></svg>';

function pintaBotonesMapa() {
  for (const b of document.querySelectorAll('#mapas .mapa')) {
    const id = b.dataset.mapa, cerrado = !mapaAbierto(id);
    b.classList.toggle('activo', id === MAPA.id && !cerrado);
    b.classList.toggle('cerrado', cerrado);
    b.setAttribute('aria-disabled', String(cerrado));
    b.querySelector('span').textContent = cerrado ? textoCandado(id, true) : tr(MAPAS[id].lema);
  }
}
function preparaEligeMapa() {
  const caja = E('mapas'); if (!caja) return;
  caja.innerHTML = '';
  for (const id of ORDEN_ABRIR.filter(id => MAPAS[id]).concat(ORDEN_MAPAS.filter(id => !ORDEN_ABRIR.includes(id)))) {
    const d = MAPAS[id], b = document.createElement('button');
    b.type = 'button'; b.className = 'mapa'; b.dataset.mapa = id;
    b.innerHTML = '<b class="ol"></b><span></span>' + SVG_CANDADO;
    b.querySelector('b').textContent = tr(d.nombre);
    b.onclick = () => eligeMapa(id);
    caja.appendChild(b);
  }
  pintaBotonesMapa();
}

;
// Fans of Rouflage (prototipo) · PvP, LA RED: la sesión de la cuenta (la de core, o la que dejó otro juego de Fans Of en este navegador), las llamadas al servidor
// (rouflage_pvp_buscar, rouflage_pvp_estado, rouflage_pvp_salir, rouflage_pvp_rendir, rouflage_pvp_cerrar, rouflage_pvp_clasificacion; salas con amigos: rouflage_pvp_privada y rouflage_pvp_empezar) y el canal de la partida por
// Supabase Realtime (difusión en 'rouflage-sala-<id>': cada jugador manda dónde está y lo que hace; pvp.js lo convierte en los personajes de los demás).
// También una red de PRUEBAS entre pestañas del mismo navegador (?pvp=local, solo para desarrollar), sin servidor ni cuenta.
'use strict';

const RFRED = (() => {
  const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // pública: la seguridad la ponen las reglas de la base de datos
  const SESION = 'fansof-cuenta';
  const leer = () => { try { return JSON.parse(localStorage.getItem(SESION) || 'null'); } catch (e) { return null; } };

  // ---------- la sesión: la de core (CUENTA) si está cargado; si no, la que dejó otro juego de Fans Of en este navegador ----------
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
    return /cuenta_no_vinculada|sin_sesion/.test(m) ? 'Para jugar en línea hace falta conexión. Vuelve a abrir el juego.'
      : /could not find|schema cache|PGRST202|HTTP 404/i.test(m) ? 'El PvP de Rouflage todavía no está abierto en el servidor. Pronto.' : /refresh|jwt|token/i.test(m) ? 'Tu sesión ha caducado: vuelve a abrir el juego.'
      : /sala_no_valida/.test(m) ? 'La sala ya no existe.' : /codigo_no_valido/.test(m) ? 'Ese código no existe o la sala ya empezó.' : /sala_llena/.test(m) ? 'La sala está llena.'
      : /voto_en_espera/.test(m) ? 'Aún no se puede volver a votar.' : /faltan_jugadores/.test(m) ? 'Hacen falta al menos dos personas para empezar.' : /no_eres_anfitrion/.test(m) ? 'Solo el anfitrión puede empezar.' : 'Necesitas conexión para jugar PvP.';
  };

  // ---------- el canal de la partida (Realtime, protocolo Phoenix): canal(sala, alMensaje, alEstado) → { enviar(datos), cerrar() } ----------
  function canal(sala, alMensaje, alEstado) {
    const topic = 'realtime:rouflage-sala-' + sala;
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
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'r') alMensaje(m.payload.payload);
      };
      ws.onclose = () => { unido = false; if (!vivo) return; if (alEstado) alEstado('cortado'); if (reintentos++ < 6) setTimeout(abre, 400 * reintentos); else if (alEstado) alEstado('perdido'); };
      ws.onerror = () => { /* onclose se encarga */ };
    };
    abre();
    latido = setInterval(() => manda({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000);
    return {
      enviar(datos) { const d = { topic, event: 'broadcast', payload: { type: 'broadcast', event: 'r', payload: datos } }; if (unido) manda(d); else if (cola.length < 40) cola.push(d); },
      cerrar() { vivo = false; clearInterval(latido); try { if (ws) { manda({ topic, event: 'phx_leave', payload: {} }); ws.close(); } } catch (e) { /* ya cerrado */ } },
      get unido() { return unido; },
    };
  }

  /* Una red tiene buscar(aviso, opc) → { cancelar() }. Sin opc busca partida pública; con opc.crear abre una sala con amigos (código de 4 letras) y con opc.codigo entra en esa.
     empezar() la arranca (solo el anfitrión). Mientras se espera, aviso(sala) cada vez que hay noticias, con sala = { sala, estado: 'espera', n, max, faltan, jugadores };
     cuando arranca, aviso(sala) con estado 'jugando' (y orden, semilla, ncaz y jugadores [{ orden, nombre, animal, rol, yo }]). Si falla: aviso(null, error).
     canal(sala, alMensaje, alEstado) abre el canal de la partida; cerrar(sala, gano) apunta el resultado; rendir() da la partida por abandonada; clasificacion() da la lista. */
  const servidor = {
    nombre: 'Servidor',
    buscar(aviso, opc) {
      let activo = true, tic = null, primera = false, viejo = false;
      const sondeo = async () => {
        if (!activo) return;
        try {
          const cola = opc && opc.talentos && !viejo ? 'rouflage_pvp_buscar_talentos' : 'rouflage_pvp_buscar_modos';      // las dos colas de BUSCAR PARTIDA: con y sin talentos (servidor/62-*)
          const r = await rpc(primera ? 'rouflage_pvp_estado' : opc && (opc.crear || opc.codigo) ? 'rouflage_pvp_privada' : cola, !primera && opc && opc.codigo ? { p_codigo: String(opc.codigo).toUpperCase() } : {});
          primera = true;
          if (!activo) return;
          if (r && r.sala) { aviso(r); if (r.estado !== 'espera') { activo = false; return; } }
          else if (r && r.espera === false) { primera = false; }      // la sala se esfumó: se vuelve a buscar
          tic = setTimeout(sondeo, 1500);
        } catch (e) { if (!viejo && opc && opc.talentos && /Could not find|HTTP 404|PGRST202/i.test(String((e && e.message) || e))) { viejo = true; tic = setTimeout(sondeo, 10); return; } activo = false; aviso(null, e); }      // (servidor sin la cola de talentos: la de siempre)
      };
      sondeo();
      return { cancelar() { if (!activo) return; activo = false; clearTimeout(tic); rpc('rouflage_pvp_salir').catch(() => { /* da igual */ }); } };
    },
    empezar: () => rpc('rouflage_pvp_empezar'),
    modo: m => rpc('rouflage_pvp_modo', { p_modo: m }),
    escenario: d => rpc('rouflage_pvp_escenario', { p_datos: d }),      // el anfitrión sube su escenario a la sala con amigos (sala-escenario.js)
    escenarioVer: v => rpc('rouflage_pvp_escenario_ver', { p_v: v | 0 }),
    voto: v => rpc('rouflage_pvp_voto', { p_voto: v }),      // en la sala pública: 'ya' (empezar ya), 'mas' (sumar 60 s) o null (quitar el voto); devuelve la sala      // el anfitrión de una sala con amigos elige el modo (modos.js); el sondeo lo trae a todos
    canal: (sala, alMensaje, alEstado) => canal(sala, alMensaje, alEstado),
    cerrar: (sala, gano) => rpc('rouflage_pvp_cerrar', { p_sala: sala, p_gano: !!gano }),
    // vivo = true: te vas con tu papel en juego (solo se apunta el abandono); false: espectador (cobras o pierdes con tu bando). Si el servidor aún no tiene la función nueva, la de siempre
    rendir: vivo => rpc('rouflage_pvp_retirar', { p_vivo: vivo !== false }).catch(() => rpc('rouflage_pvp_rendir')),
    pendientes: () => rpc('rouflage_pvp_pendientes').catch(() => []),
    latido: vivo => rpc('rouflage_pvp_latido', { p_vivo: vivo !== false }).catch(() => { /* da igual */ }),
    clasificacion: () => rpc('rouflage_pvp_clasificacion'),
  };

  // ---------- pruebas: varias pestañas del mismo navegador (BroadcastChannel). La de id más bajo hace de servidor: junta hasta 10 en 6 s, reparte los papeles y la sala ----------
  const local = {
    nombre: 'Pruebas (pestañas)',
    espera: 60, total: 10, ncaz: 2,
    arranque: false, modoSala: null, miVoto: null, votar: null,
    buscar(aviso, opc) {
      const codigo = opc && opc.crear ? 'PRUE' : opc && opc.codigo ? String(opc.codigo).toUpperCase() : null;      // en las pruebas la sala con amigos siempre se llama PRUE
      local.arranque = false; local.privada = !!codigo; local.modoSala = codigo ? null : Object.assign(modoAzar(), opc && opc.talentos ? { a: { t: 1 } } : {}); local.miVoto = null;
      const id = (opc && opc.crear ? '0' : '') + Math.random().toString(36).slice(2, 8), bc = new BroadcastChannel('rf-pvp-pruebas' + (codigo ? '-' + codigo : '')), vistos = new Map([[id, { t: Date.now() }]]), t0 = Date.now();
      let activo = true, tic = null;
      const para = () => { activo = false; clearInterval(tic); try { bc.close(); } catch (e) { /* ya cerrado */ } };
      const nombreDe = i => 'Pestaña ' + i.slice(0, 3).toUpperCase();
      let modoVisto = null, hasta = Date.now() + local.espera * 1000, libre = 0, empate = 0, ronda = 0, rondaHost = 0, votoHost = null;
      local.votar = v => { if (v && Date.now() < (votoHost ? votoHost.libre : libre)) return Promise.reject(new Error('voto_en_espera')); local.miVoto = v; paso(); return Promise.resolve(null); };
      const empieza = m => { para(); aviso({ sala: m.sala, estado: 'jugando', orden: m.ids.indexOf(id), semilla: m.semilla, n: m.ids.length, max: m.max || local.total, ncaz: m.ncaz || local.ncaz, faltan: 0, modo: m.modo || null,
        jugadores: m.ids.map((x, i) => ({ orden: i, nombre: nombreDe(x), animal: m.animales[i], rol: m.roles[i], yo: x === id })) }); };
      bc.onmessage = e => {
        const m = e.data; if (!activo || !m) return;
        if (m.t === 'busco') {
          vistos.set(m.id, { t: Date.now(), v: m.v, r: m.r });
          if (m.modo !== undefined && m.id < id) modoVisto = m.modo;
          if (m.host && m.id < id) { votoHost = m.host; if (m.host.ronda !== rondaHost) { rondaHost = m.host.ronda; local.miVoto = null; } }      // el que hace de servidor borra los votos: se vota otra vez
        }
        else if (m.t === 'par' && m.ids.includes(id)) empieza(m);
      };
      const paso = () => {
        if (!activo) return;
        for (const [k, v] of vistos) if (k !== id && Date.now() - v.t > 3000) vistos.delete(k);
        vistos.get(id).v = local.miVoto; vistos.get(id).r = [...vistos.keys()].sort()[0] === id ? ronda : rondaHost;
        const ids = [...vistos.keys()].sort(), n = ids.length, soy = ids[0] === id;
        // la votación (solo en la pública): la cuenta el que hace de servidor, igual que _rf_arranca
        let ya = 0, mas = 0;
        if (!codigo && soy) {
          for (const k of ids) { const v = vistos.get(k); if (v.r === ronda) { if (v.v === 'ya') ya++; else if (v.v === 'mas') mas++; } }
          if (ya * 2 > n) local.arranque = true;
          else if (mas * 2 > n) { hasta = Math.min(hasta + 60000, t0 + 300000); libre = Date.now() + 30000; ronda++; local.miVoto = null; ya = mas = 0; }
          else if (ya + mas === n && n > 0) { empate = Date.now(); ronda++; local.miVoto = null; ya = mas = 0; }
        }
        const h = soy ? { hasta, libre, empate, ronda, ya, mas } : votoHost || { hasta, libre: 0, empate: 0, ronda: 0, ya: 0, mas: 0 };
        bc.postMessage({ t: 'busco', id, modo: local.modoSala, v: local.miVoto, r: soy ? ronda : rondaHost, host: soy ? h : null });
        aviso({ sala: 'pruebas', estado: 'espera', n, max: local.total, ncaz: local.ncaz, faltan: codigo ? null : Math.max(0, Math.ceil((h.hasta - Date.now()) / 1000)), codigo, privada: !!codigo, anfitrion: 0, modo: ids[0] === id ? local.modoSala : modoVisto,
          votos: codigo ? null : { ya: h.ya, mas: h.mas, yo: local.miVoto, libre: Math.max(0, Math.ceil((h.libre - Date.now()) / 1000)), empate: Date.now() - h.empate < 4000 },
          jugadores: ids.map((x, i) => ({ orden: i, nombre: nombreDe(x), animal: 'bunny', rol: null, yo: x === id })) });
        const toca = codigo ? local.arranque && n >= 1 : n >= local.total || local.arranque || Date.now() >= hasta;
        if (ids[0] === id && toca) {
          // los papeles al azar: entre 1 y ncaz cazadores humanos, y al menos 1 camaleón humano
          const ord = ids.slice(0, local.total).map((x, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), nn = ord.length;
          const q = codigo ? salaCuantos(local.modoSala, nn) : { ncaz: local.ncaz, total: local.total };      // con amigos, lo que eligió el anfitrión
          const min = Math.max(1, nn - (q.total - q.ncaz)), max = Math.min(q.ncaz, nn - 1), cazs = nn === 1 ? (Math.random() < 0.5 ? 1 : 0) : min + Math.floor(Math.random() * (max - min + 1));      // solo contra la máquina: a cara o cruz
          const roles = ids.slice(0, local.total).map(() => 'camaleon'); ord.slice(0, cazs).forEach(i => { roles[i] = 'cazador'; });
          const m = { t: 'par', sala: id + Date.now().toString(36), ids: ids.slice(0, local.total), roles, animales: ids.slice(0, local.total).map(() => ['bunny', 'squirrel', 'fox', 'meercat', 'coon'][(Math.random() * 5) | 0]), semilla: (Math.random() * 2147483647) | 0, modo: local.modoSala, ncaz: q.ncaz, max: q.total };
          bc.postMessage(m); empieza(m);
        }
      };
      paso(); tic = setInterval(paso, 800);
      return { cancelar: para };
    },
    empezar: () => { local.arranque = true; return Promise.resolve(); },
    voto: v => local.votar ? local.votar(v) : Promise.resolve(null),
    modo: m => { local.modoSala = m; return Promise.resolve(); },
    // el escenario del anfitrión, entre pestañas del mismo navegador
    escenario: d => { try { localStorage.setItem('rf-pruebas-escenario', JSON.stringify({ v: Date.now() % 1e9, d })); } catch (_) { /* sin guardar */ } return Promise.resolve({}); },
    escenarioVer: v => { let x = null; try { x = JSON.parse(localStorage.getItem('rf-pruebas-escenario') || 'null'); } catch (_) { /* nada */ } return Promise.resolve(!x ? { v: 0 } : x.v === v ? { v } : { v: x.v, datos: x.d }); },
    canal(sala, alMensaje, alEstado) {
      const bc = new BroadcastChannel('rf-pvp-sala-' + sala);
      bc.onmessage = e => alMensaje(e.data);
      setTimeout(() => alEstado && alEstado('unido'), 0);
      return { enviar: d => bc.postMessage(d), cerrar: () => bc.close(), unido: true };
    },
    puntos: 1000,
    // como rouflage_pvp_cerrar (servidor/37-rouflage-amigos.sql): la sala con amigos no da ni quita puntos y lo dice (privada)
    cerrar: (sala, gano) => { const d = local.privada ? 0 : gano ? 12 : -12; local.puntos += d; return Promise.resolve({ estado: 'cerrada', gano: !!gano, puntos: local.puntos, delta: d, energia_premio: 0, privada: !!local.privada }); },
    rendir: () => Promise.resolve(),
    pendientes: () => Promise.resolve([]),
    latido: () => Promise.resolve(),
    clasificacion: () => Promise.resolve({ lista: [{ nombre: 'Pepins', puntos: 1048, jugadas: 9, ganadas: 6 }, { nombre: 'Arkioner', puntos: 1012, jugadas: 4, ganadas: 2, yo: true }, { nombre: 'Fan#A1B2', puntos: 976, jugadas: 3, ganadas: 1 }], yo: { puntos: 1012, jugadas: 4, ganadas: 2, puesto: 2 } }),
  };

  const esLocal = () => { try { return new URLSearchParams(location.search).get('pvp') === 'local'; } catch (e) { return false; } };
  // ¿se puede jugar en línea? Con cualquier sesión, también la de invitado (desde el 23-10-2026: quien llega por un enlace juega sin crear cuenta;
  // la tienda, el ranking y la liga sí piden cuenta). Con core cargado (CUENTA.activa) la sesión de invitado se crea sola en la primera llamada
  const conSesion = () => conCuenta() || !!(leer() && leer().refresh);
  // sin sesión (rol anon): lo que puede hacer cualquiera que llega por un enlace, como abrir un reto (reto.js)
  const rpcAnon = (nombre, cuerpo = {}) => pedir('/rest/v1/rpc/' + nombre, cuerpo);
  return { rpc, rpcAnon, vinculada, conSesion, errorTexto, servidor, local, get red() { return esLocal() ? local : servidor; }, esLocal };
})();

;
// Fans of Rouflage (prototipo) · PvP: partidas por internet de hasta 10 jugadores. El servidor (rouflage_pvp_buscar) junta a los jugadores en una sala (entras en la que esté
// abierta o abres una; arranca con 10 o a los 10 s de ser dos, y solo corre la espera con 2 o más), reparte los PAPELES al azar (al menos un cazador y un camaleón de verdad, y
// como mucho 2 cazadores y 8 camaleones en total: un cazador por cada 4 camaleones o más) y cobra el caos primordial. Los huecos hasta 10 los llena la máquina (becarios y
// camaleones bot) y los mueve el ANFITRIÓN: el humano de menor número de sala que siga conectado; manda cómo van todos, lleva el reloj y las fases, decide los disparos y quién gana.
// Si se cae, el siguiente recoge a la máquina donde estaba. Cada uno lleva su personaje y manda dónde está hasta 8 veces por segundo si se mueve y 1 si está quieto (pvp-sync.js). Gana un BANDO: los camaleones si
// aguantan el tiempo o los becarios se quedan sin cartas; los cazadores si despiden a todos. El servidor apunta el resultado (rouflage_pvp_cerrar) y paga los puntos.
// Este archivo: el estado, el reparto de plazas, el comienzo de la partida, el anfitrión, el final y el abandono. Las pantallas están en pvp-pantallas.js.
// Abierto para todos (sin flags). ?pvp=local: pruebas entre pestañas del mismo navegador, sin servidor ni cuenta.
'use strict';

const RFP = { activo: false, red: null, canal: null, info: null, sala: null, buscando: null, slots: [], yo: -1, host: 0, soyHost: false, mandoListo: false,
  rx: {}, ido: {}, listos: new Set(), n: 0, tEnvio: 0, tIA: 0, cerrado: false, resultado: null, error: '', redEstado: '', mensajes: 0, ultimoFin: null, vuelta: false, sinPiel: false, tHv: 0, nHv: 0 };
const RFP_AJ = { envioHz: 8, quietoHz: 1, avisosSala: 24, iaHz: 10, iaQuietoHz: 2, sinRed: 8, sinAnfitrion: 3.5, gracia: 12, entreMensajes: 0 };      // desde el 23-10-2026 (red más ligera): moviéndote 8 avisos/s, quieto o congelado 1/s; el anfitrión manda los bots a 10/s si alguno se mueve y a 2/s si están todos quietos. Antes 15/s siempre y 10/s siempre: una sala llena gastaba ~50 mensajes/s y el plan de Supabase da 100 en total      // avisos por segundo de cada jugador como mucho (con muchos baja para que toda la sala sume unos 40) · segundos sin noticias de alguien antes de darlo por ido o de pasar el mando · segundos de gracia al empezar (todos están cargando)

// ---------- buscar partida ----------
// opc: nada (partida pública), { crear: true } (sala con amigos nueva) o { codigo } (entrar en la de un amigo). Las salas con amigos no gastan caos primordial
function pvpBuscar(opc) {
  REPORTE.suceso('pvp', { que: 'buscar', amigos: !!(opc && (opc.crear || opc.codigo)), bots: !!(opc && opc.soloBots) });
  const red = RFRED.red;
  RFP.error = ''; RFP.resultado = null; RFP.amigos = !!(opc && (opc.crear || opc.codigo)); RFP.soloBots = !!(opc && opc.soloBots);      // JUGAR CONTRA BOTS (b-pvp-bots): el menú, sin pasear por tu escenario
  if (opc && opc.crear) RFP.modoMandado = false;      // una sala nueva tuya: se le manda el modo (y el mapa) al abrirla
  if (!RFRED.esLocal() && !RFRED.conSesion()) { RFP.error = RFRED.errorTexto(new Error('cuenta_no_vinculada')); pvpMuestra('p-pvp'); return; }
  const guardada = rfpSalaGuardada();      // si estabas en una partida abierta, volver no gasta caos primordial
  if (!guardada && !RFP.amigos && !energiaPermite()) return;      // sin caos primordial: aviso con lo que falta y el anuncio que da +1
  if (RFP.buscando) RFP.buscando.cancelar();
  if (typeof RFS !== 'undefined') RFS.ponerYa();      // lo que llevas puesto llega al servidor antes de entrar: de ahí sale la ropa que ven los demás
  RFP.info = null; pvpMuestra('p-busca');
  RFP.buscando = red.buscar((info, err) => {
    if (!info) { RFP.buscando = null; RFP.error = energiaError(err) ? '' : RFRED.errorTexto(err); pvpMuestra(RFP.amigos ? 'p-amigos' : 'p-pvp'); return; }
    RFP.info = info; pvpPintaBusca();
    if (guardada && guardada !== info.sala) rfpOlvidaSala();      // aquella partida ya se cerró: esta es otra
    if (info.estado !== 'espera') {
      RFP.buscando = null; pvpPintaBusca();
      if (guardada === info.sala) rfpEmpieza(info, red, true);      // vuelves a la tuya
      else setTimeout(() => { if (RFP.info === info) rfpEmpieza(info, red); }, 2200);      // un momento para ver con quién juegas
    }
  }, opc || talColaOpc());      // BUSCAR PARTIDA: con o sin talentos, lo que eligió (talentos-pantalla.js)
}
function pvpCancelar() { REPORTE.suceso('pvp', { que: 'cancelar' }); if (RFP.buscando) { RFP.buscando.cancelar(); RFP.buscando = null; } RFP.info = null; pvpMuestra(RFP.amigos ? 'p-amigos' : 'p-pvp'); }
// el anfitrión de una sala con amigos la arranca (el sondeo de la sala recoge el cambio)
function pvpEmpezar() {
  REPORTE.suceso('pvp', { que: 'empieza' });
  const b = E('b-busca-empezar'); b.disabled = true;
  Promise.resolve(RFRED.red.empezar()).catch(e => { RFP.error = RFRED.errorTexto(e); pvpPintaBusca(); }).finally(() => { b.disabled = false; });
}

// ---------- el reparto de plazas: igual en todos los navegadores (sale de la semilla de la sala) ----------
// mulberry32: azar repetible a partir de un número
const rfpAzar = semilla => { let a = (semilla | 0) + 91; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// plazas: primero los humanos (por su número de sala), luego los becarios de la máquina y luego los camaleones de la máquina. Cada plaza: { s, humano, clase, tipo, nombre, mana, yo }
function rfpReparte(info) {
  const ida = !!(info.modo && info.modo.m === 'ida');      // Ida y vuelta (modos-ida.js): todos empiezan de colado
  const humanos = (info.jugadores || []).slice().sort((a, b) => a.orden - b.orden), azar = rfpAzar(info.semilla), total = info.max || 10, ncaz = ida ? 0 : info.ncaz || 2;
  const slots = humanos.map((j, i) => ({ s: i, humano: true, clase: j.rol === 'cazador' && !ida ? 'cazador' : 'camaleon', tipo: j.rol === 'cazador' && !ida ? 'becario' : (NOMBRES[j.animal] ? j.animal : 'bunny'), nombre: j.nombre || ('Fan#' + (i + 1)), mana: 0, yo: !!j.yo, ropaFiada: 'ropa' in j, ropaSrv: j.ropa || null }));   // ropaFiada: el servidor (SQL 54) dice qué lleva cada uno; si no, vale lo que se manden entre ellos
  const hc = slots.filter(x => x.clase === 'cazador').length, hm = slots.length - hc;
  const iaCaz = Math.max(0, ncaz - hc), iaCam = Math.max(0, total - ncaz - hm), numeros = [7, 12, 3, 9, 5];
  for (let i = 0; i < iaCaz; i++) slots.push({ s: slots.length, humano: false, clase: 'cazador', tipo: 'becario', nombre: tr('Becario {n}', { n: numeros[i % numeros.length] }), mana: 0, yo: false });
  const tipos = Object.keys(NOMBRES), ini = Math.floor(azar() * tipos.length);
  for (let i = 0; i < iaCam; i++) {
    const tipo = tipos[(ini + i) % tipos.length], vuelta = Math.floor((ini + i) / tipos.length);
    slots.push({ s: slots.length, humano: false, clase: 'camaleon', tipo, nombre: NOMBRES[tipo] + (vuelta ? ' ' + (vuelta + 1) : ''), mana: 0.15 + azar() * 0.8, yo: false });
  }
  return slots;
}
// dónde sale cada uno: los camaleones por la cafetería (en filas si son más que puntos) y los becarios por Recursos Humanos
function rfpSalida(sl, i) {
  const base = sl.clase === 'cazador' ? SALIDA_CAZADORES : SALIDA_CAMALEONES, p = base[i % base.length], v = Math.floor(i / base.length);
  return [p[0] + v * 20 * (i % 2 ? 1 : -1), p[1] + v * 18];
}

// ---------- empezar la partida ----------
function rfpEmpieza(info, red, vuelta) {
  limpiaPartida();                    // (si era otra partida por internet, cierra su canal)
  const slots = rfpReparte(info), mio = slots.find(x => x.yo);
  if (!mio) { RFP.error = RFRED.errorTexto(new Error('sala_no_valida')); pvpMuestra('p-pvp'); return; }
  Object.assign(RFP, { activo: true, red, info, sala: info.sala, slots, yo: mio.s, host: 0, soyHost: false, mandoListo: false, rx: {}, ido: {}, listos: new Set(), n: 0, tEnvio: 0, tIA: 0, cerrado: false, resultado: null, error: '', redEstado: '', ultimoFin: null, vuelta: false, sinPiel: false, tHv: 0, nHv: 0, modoMandado: false });
  rfpGuardaSala(info.sala);
  if (info.privada && info.modo && info.modo.mapa === MAPA_ESC.id) mapaDeEscenario(SALA_ESP.datos || SALA_ESP_VACIA);      // ESTE ESCENARIO: el del anfitrión, el que se veía en la sala (mapa-escenario.js)
  cargaMapa(mapaDeSala(info.modo) || mapaDeSemilla(info.semilla));      // el que eligió el anfitrión o, si no, el de la semilla: el mismo en todos los navegadores
  modoPon(info.privada ? info.modo : modoPublico(info.modo, info.semilla));      // el modo de la sala (modos.js): el del anfitrión con amigos; en BUSCAR PARTIDA, todo al azar
  eventosPrepara(info.semilla);                // y los eventos del mapa también
  J.pvp = true; J.modo = mio.clase; J.t = 0;
  let nc = 0, nh = 0;
  for (const sl of slots) {
    let [x, y] = rfpSalida(sl, sl.clase === 'cazador' ? nh++ : nc++);
    [x, y] = sitioLibreCerca(x, y);      // si la salida cae encima de un mueble (pasa con muchos jugadores, o en Mi escenario), al hueco libre más cercano: igual en todos los navegadores
    const e = nuevoEnte(sl.clase, sl.tipo, sl.nombre, x, y);
    e.slot = sl.s; e.humano = sl.humano; sl.ente = e;
    if (sl.yo) { e.jugador = true; J.yo = e; J.cuenta = e.pts; vistePartida(e, ropaPartida()); } else { e.remoto = true; if (sl.ropaFiada) { vistePartida(e, sl.ropaSrv || {}); sl.ropaOk = true; } }      // lo tuyo del armario (armario.js); lo de los demás, del servidor si lo da
    if (sl.clase === 'cazador') { e.dir = -Math.PI / 2 + (nh % 2 ? -0.5 : 0.5); e.mira = nh % 2 ? 1 : -1; }
    if (sl.humano) RFP.rx[sl.s] = RELOJ + RFP_AJ.gracia;      // los humanos están cargando: de margen
  }
  RFP.canal = red.canal(info.sala, rfpRecibe, est => { RFP.redEstado = est; });
  PIDE_ROPA.n = 0; PIDE_ROPA.t = 3;
  rfpMandaRopa(true);      // lo que llevas del armario, y que los demás te cuenten lo suyo
  if (vuelta) RFP.vuelta = true;
  rfpActualizaAnfitrion();
  pantalla(null); cambiaFase('prep'); avanzaCamara(0, true); refrescaHud(true);
  if (vuelta) rfpEmpiezaVuelta();
}
// la partida se acaba (o se sale de ella): se cierra el canal; el servidor ya tiene el resultado
function rfpTermina() {
  if (RFP.canal) { RFP.canal.cerrar(); RFP.canal = null; }
  if (RFP.lobby) salaVivaApaga();      // la sala viva (sala-viva.js)
  RFP.activo = false; RFP.soyHost = false; RFP.mandoListo = false;
}
// salir del final de una partida: el resultado ya está apuntado
function rfpSale() { rfpOlvidaSala(); rfpTermina(); }

// ---------- el anfitrión: el humano de menor plaza que siga conectado ----------
function rfpCalculaAnfitrion() {
  if (RFP.vuelta) { const o = RFP.slots.find(sl => sl.humano && sl.s !== RFP.yo); return o ? o.s : RFP.yo; }      // recién vuelto: manda otro, hasta que me pongan al día
  for (const sl of RFP.slots) {
    if (!sl.humano) continue;
    if (sl.s === RFP.yo) return sl.s;
    if (RFP.ido[sl.s] || RELOJ - (RFP.rx[sl.s] || 0) > RFP_AJ.sinAnfitrion) continue;
    return sl.s;
  }
  return RFP.yo;
}
const rfpSoyAnfitrion = () => RFP.soyHost;
// cada paso: si el anfitrión soy yo, la máquina la mueve mi juego; si no, son copias que siguen lo que manda el anfitrión. Al cambiar, el que la recoge sigue desde donde estaba.
function rfpActualizaAnfitrion() {
  const h = rfpCalculaAnfitrion(), soy = h === RFP.yo;
  RFP.host = h;
  if (RFP.mandoListo && soy === RFP.soyHost) return;
  RFP.soyHost = soy; RFP.mandoListo = true;
  const ocupados = [];
  for (const e of J.entes) {
    if (e.humano) continue;
    if (soy && e.remoto) rfpCogeIA(e, ocupados);
    else if (!soy && !e.remoto) rfpSueltaIA(e);
  }
}
// la máquina pasa a moverla este navegador: cerebro nuevo, desde donde estaba
function rfpCogeIA(e, ocupados) {
  const sl = RFP.slots[e.slot]; e.remoto = false; e.red = null;
  if (e.fuera || e.dueno) return;      // (un cuerpo de Ida y vuelta no se mueve)
  if (e.clase === 'cazador') {
    cerebroCazador(e);
    if (J.fase === 'caza') ronda(e);
  } else {
    if (J.fase === 'prep' && !e.pintado && !e.congelado && !e.postura_ya) { e.postura_ya = true; cambiaPostura(e, posturaBot()); }
    cerebroCamaleon(e, sl.mana);
    if (e.congelado) { e.bot.estado = 'quieto'; e.sitio = [e.x, e.y]; e.pintado = true; }
    else if (J.fase === 'caza') { e.sitio = eligeSitio(e, ocupados); ocupados.push(e.sitio); }
    else { e.sitio = eligeSitio(e, ocupados); ocupados.push(e.sitio); }
  }
}
// la máquina vuelve a ser una copia de lo que manda el anfitrión
function rfpSueltaIA(e) {
  e.bot = null; e.remoto = true; e.vx = e.vy = 0; e.red = { x: e.x, y: e.y, m: false, mi: e.mira, di: e.dir };
}

// ---------- los que se van ----------
// uno se ha ido (se rindió, cerró la pestaña o lleva mucho sin noticias): sale de la partida sin ruido
function rfpSeVa(s) {
  const sl = RFP.slots[s]; if (!sl || RFP.ido[s] || !sl.ente) return;
  RFP.ido[s] = true;
  const e = sl.ente; if (e.fuera && e.balas <= 0) return;
  avisa(tr('{a} ha dejado la partida', { a: e.nombre }), 'aviso');
  rfpApartar(e);
}
// sacar a alguien de la partida sin sello ni sonido (se fue, o el anfitrión dice que ya estaba fuera)
function rfpApartar(e) {
  if (e.fuera && e.balas <= 0) return;
  e.fuera = true; e.congelado = false; e.vx = e.vy = 0; e.tFuera = 9; e.balas = 0;
}
function rfpVigilaSilencios() {
  for (const sl of RFP.slots) {
    if (!sl.humano || sl.s === RFP.yo || RFP.ido[sl.s] || sl.ausente) continue;
    if (RELOJ - (RFP.rx[sl.s] || 0) > RFP_AJ.sinRed) rfpAusente(sl);      // sin noticias: desconectado, no ido (puede volver)
  }
}
// te vas tú (RENDIRSE en la pausa): los demás te dan por ido; no cobras ni pierdes puntos
function rfpRendirse(vivo) {
  if (!RFP.activo || RFP.cerrado) { rfpTermina(); return; }
  RFP.cerrado = true; rfpOlvidaSala();      // irse a propósito es definitivo: la siguiente búsqueda te mete en otra sala
  const sala = RFP.sala;
  rfpManda({ t: 'rd' });
  // el aviso se repite por si se pierde uno (la red no garantiza que llegue); luego se cierra el canal, si no ha empezado ya otra sala
  [200, 400].forEach(ms => setTimeout(() => { if (RFP.sala === sala) rfpManda({ t: 'rd' }); }, ms));
  if (RFP.red) Promise.resolve(RFP.red.rendir(vivo)).catch(() => { /* da igual */ });
  setTimeout(() => { if (RFP.sala === sala) rfpTermina(); }, 650);
}
// cerrar la pestaña o perder la conexión NO es rendirse: la plaza se guarda y puedes volver con BUSCAR PARTIDA mientras la sala siga abierta (pvp-vuelta.js)

// ---------- el final: el anfitrión decide el bando ganador y se lo cuenta a todos; cada uno apunta en el servidor si ganó su bando ----------
function rfpCierra(victoria) {
  if (RFP.cerrado || !RFP.activo) return;
  RFP.cerrado = true; rfpOlvidaSala();
  const sala = RFP.sala, red = RFP.red;
  setTimeout(() => {
    red.cerrar(sala, victoria).then(r => {
      RFP.resultado = r || {}; if (typeof ENERGIA !== 'undefined') ENERGIA.premioVictoria(Object.assign({ sala }, RFP.resultado)); pvpResultadoExtra();
    }).catch(e => { RFP.resultado = { error: RFRED.errorTexto(e) }; pvpResultadoExtra(); });
  }, 2500);      // pasados unos segundos: el servidor no acepta cierres de partidas que no han podido acabar
}

;
// Fans of Rouflage (prototipo) · PvP, LA SINCRONÍA: lo que se manda por el canal de la sala y qué se hace con lo que llega. Cada jugador lleva su personaje y avisa de dónde está (e);
// los demás lo ven como una copia que se mueve suave hacia ese punto. La piel pintada se manda una sola vez, al congelarse (p). El ANFITRIÓN manda cómo van los personajes de la máquina,
// el reloj y la fase (a, fa), decide los disparos (tq → t) y el final (fn). Silbidos (s), «¡listo!» (l) y rendirse (rd) los manda cada uno.
// Todos los avisos llevan `de`: la plaza de quien los manda. Mensajes (t): e estado · a máquina+reloj · fa fase · p piel · s silbido · tq pido disparar · t resultado del disparo · l listo · fn final · rd me voy · rp lo que lleva · fg dónde está un fantasmas del armario · gs un gesto · ch una frase rápida del chat.
'use strict';

const rfpManda = m => { if (RFP.canal && RFP.activo) RFP.canal.enviar(Object.assign({ de: RFP.yo }, m)); };
const r1 = n => Math.round(n * 10) / 10;
const MARCAS = ['', '?', '!'];
const FASES = { prep: 0, cuenta: 1, caza: 2, fin: 3 };

// ---------- cada fotograma ----------
function rfpPaso(dt) {
  if (!RFP.activo) return;
  if (RFP.lobby) { salaVivaAvanza(dt); return; }      // la sala viva con amigos (sala-viva.js): solo lo mío, sin anfitrión ni reloj
  rfpActualizaAnfitrion();
  rfpConfinaBecario();
  if (RFP.vuelta) { rfpPideEstado(dt); return; }      // volviendo: ni mando ni mando yo hasta tener la foto del anfitrión
  rfpVigilaSilencios();
  rfpPideRopa(dt);
  rfpLatido(dt);
  rfpEnvia(dt);
}
// al entrar, cada uno manda su ropa y pide la de los demás; si algún humano aún no ha contestado, se vuelve a pedir cada 3 s (hasta 20 veces)
const PIDE_ROPA = { t: 0, n: 0 };
function rfpPideRopa(dt) {
  if (J.fase === 'caza' || J.fase === 'fin' || PIDE_ROPA.n >= 20 || (PIDE_ROPA.t -= dt) > 0) return;
  PIDE_ROPA.t = 3;
  if (!RFP.slots.some(sl => sl.humano && !sl.yo && !sl.ropaOk)) { PIDE_ROPA.n = 20; return; }
  PIDE_ROPA.n++; rfpMandaRopa(true);
}
// cada 30 s le dice al servidor que sigues aquí (y si juegas o miras): si desapareces vivo más de 3 minutos, cuenta como abandono y resta puntos
const LATIDO = { cada: 30, t: 0 };
function rfpLatido(dt) {
  if ((LATIDO.t -= dt) > 0 || !RFP.red || J.fase === 'fin' || RFP.cerrado) return;
  LATIDO.t = LATIDO.cada; RFP.red.latido(!(J.yo && sinJuego(J.yo)));
}
// un becario espera en su sala (Recursos Humanos, el vestíbulo…) mientras los colados se pintan
function rfpConfinaBecario() {
  const yo = J.yo, z = salaEspera();
  if (!yo || !z || yo.clase !== 'cazador' || (J.fase !== 'prep' && J.fase !== 'cuenta')) return;
  yo.x = limita(yo.x, z.px + 12, z.px + z.pw - 12); yo.y = limita(yo.y, z.py + 22, z.py + z.ph - 6);
}
// lo mío: dónde estoy y qué hago (quieto o congelado, un latido por segundo basta; al moverte, hasta envioHz, menos si la sala está llena de humanos)
function rfpEnviaYo(yo, dt) {
  if (!yo.congelado && yo.listo) { yo.listo = false; RFP.listos.delete(RFP.yo); }      // si rompes el hielo ya no estás listo
  RFP.tEnvio -= dt;
  if (RFP.tEnvio > 0) return;
  const nh = RFP.slots.filter(s => s.humano).length, quieto = yo.congelado || (!yo.moviendo && Math.abs(yo.vx) < 1 && Math.abs(yo.vy) < 1);
  const hz = quieto ? RFP_AJ.quietoHz : Math.min(RFP_AJ.envioHz, Math.max(4, RFP_AJ.avisosSala / Math.max(1, nh)));
  RFP.tEnvio = 1 / hz;
  rfpManda({ t: 'e', x: r1(yo.x), y: r1(yo.y), m: yo.moviendo ? 1 : 0, c: yo.congelado ? 1 : 0, mi: yo.mira, di: Math.round(yo.dir * 100) / 100, ci: yo.ciego > 0 ? 1 : 0, f: yo.fuera ? 1 : 0, iv: Math.ceil(yo.invis) });
}
// lo del anfitrión: dónde están los bots, quién ha caído, las balas y el reloj
function rfpEnviaIA(dt) {
  RFP.tIA -= dt;
  if (RFP.tIA > 0) return;
  // si ningún bot se mueve (todos congelados o quietos), el aviso del anfitrión puede ir mucho más lento: solo lleva el reloj
  const botsQuietos = J.entes.every(e => e.humano || e.remoto || e.fuera || e.congelado || (!e.moviendo && Math.abs(e.vx) < 1 && Math.abs(e.vy) < 1));
  RFP.tIA = 1 / (botsQuietos ? RFP_AJ.iaQuietoHz : RFP_AJ.iaHz);
  const ks = [], fu = [], ba = [];
  for (const e of J.entes) {
    if (e.fuera) fu.push(e.slot);
    if (e.clase === 'cazador') ba.push([e.slot, e.balas]);
    if (e.humano || e.remoto || e.fuera) continue;
    ks.push([e.slot, r1(e.x), r1(e.y), e.moviendo ? 1 : 0, e.mira, Math.round(e.dir * 100) / 100, e.congelado ? 1 : 0, Math.max(0, MARCAS.indexOf(e.marca)), e.alerta >= 1 ? 1 : 0, e.ciego > 0 ? 1 : 0, Math.ceil(e.invis || 0)]);
  }
  rfpManda({ t: 'a', f: J.fase, r: Math.round(J.reloj * 10) / 10, ks, fu, ba, cg: modoEs('contagio') ? contagiados() : undefined, sb: silbatoSlot(), bt: boteEstado() });
}
function rfpEnvia(dt) {
  const yo = J.yo; if (!yo || J.fase === 'fin' || RFP.vuelta) return;
  rfpEnviaYo(yo, dt);
  if (RFP.soyHost) rfpEnviaIA(dt);
}

// ---------- lo que llega ----------
// qué hace cada tipo de mensaje (m.t) al llegar; sl es la plaza de quien lo manda. Lo que manda solo el anfitrión se comprueba dentro
const RFP_RECEPTORES = {
  e: (sl, m) => rfpEstado(sl, m),
  p: (sl, m) => rfpPiel(m),
  s: (sl, m) => { const e = RFP.slots[m.s] && RFP.slots[m.s].ente; if (e && e !== J.yo && (m.de === m.s || m.de === RFP.host)) silba(e, !!m.fz); },
  l: (sl, m) => { RFP.listos.add(m.de); },
  rd: (sl, m) => rfpSeVa(m.de),
  sz: (sl, m) => senueloRecibe(m.l),
  gr: (sl, m) => { if (sl.ente && !sl.ente.fuera) { sl.ente.granada = 0; sl.ente.invis = Math.max(sl.ente.invis, GRANADA.dura); granadaEstalla(m.x, m.y, null, sl.ente.ropa && sl.ente.ropa.humo); } },
  gs: (sl, m) => rfpGestoRecibido(sl, m),
  rp: (sl, m) => { if (m.r && sl.ente && !sl.ropaFiada) { vistePartida(sl.ente, m.r); sl.ropaOk = true; } if (m.q) rfpMandaRopa(false); },
  hv: (sl, m) => { if (RFP.soyHost && !RFP.vuelta) rfpMandaEstado(m.de); },
  sn: (sl, m) => { if (m.de !== RFP.yo) rfpAplicaEstado(m); },
  tq: (sl, m) => { if (RFP.soyHost) rfpTiroPedido(sl, m); },
  cg: (sl, m) => { if (RFP.soyHost) rfpCartasExtra(sl, m); },
  fp: (sl, m) => rfpPoderRecibido(m),
  hb: (sl, m) => talRecibe(sl, m),      // las habilidades (talentos-partida.js)
  tl: (sl, m) => talRecibe(sl, m),
  fg: (sl, m) => fantasmaRecibido(sl, m),
  bz: (sl, m) => balizaRecibida(m, sl),
  ch: (sl, m) => chatRecibido(sl, m),      // una frase rápida del chat (chat-partida.js)
  cf: (sl, m) => { if (typeof chatFinRecibido === 'function') chatFinRecibido(sl, m); },      // el chat del final de la ronda (chat-fin.js)
  vt: (sl, m) => rfpVotoRecibido(m),
  cv: (sl, m) => rfpChivatoRecibido(m, sl),
  rv: (sl, m) => { if (m.de === RFP.host) rfpResucitaRecibido(m); },
  // lo que manda el anfitrión a los demás: la máquina, la fase, los disparos y el final
  a: (sl, m) => { if (m.de === RFP.host && !RFP.soyHost) rfpEstadoIA(m); },
  fa: (sl, m) => { if (m.de === RFP.host && !RFP.soyHost) rfpSigueFase(m.f, m.r); },
  t: (sl, m) => { if (m.de === RFP.host && !RFP.soyHost) rfpAplicaTiro(m); },
  fn: (sl, m) => { if (m.de === RFP.host && !RFP.soyHost) rfpFinRecibido(m); },
};
function rfpRecibe(m) {
  if (!RFP.activo || !m || typeof m.de !== 'number') return;
  const sl = RFP.slots[m.de]; if (!sl || !sl.humano || m.de === RFP.yo) return;
  if (RFP.lobby && (!SV_MSG.has(m.t) || salaVivaRecibe(sl, m))) return;      // en la sala viva solo vale lo de los personajes, y algo es solo de allí (sala-viva.js)
  RFP.rx[m.de] = m.t === 'hv' ? RELOJ - 99 : RELOJ;      // «ponme al día»: perdió la partida, no manda aunque fuera el anfitrión (otro le contesta)
  if (RFP.ido[m.de]) return;
  if (sl.ausente && m.t !== 'hv') rfpVuelve(sl);      // si hablaba, no se había ido
  rfpActualizaAnfitrion();      // si el que escribe es de menor plaza que el anfitrión que tengo, ya es el anfitrión
  if (Object.hasOwn(RFP_RECEPTORES, m.t)) RFP_RECEPTORES[m.t](sl, m);
}
// el estado de otro jugador: dónde está, si se mueve, si está congelado, hacia dónde mira y apunta
function rfpEstado(sl, m) {
  const e = sl.ente; if (!e || e.fuera) return;
  if (modoEs('ida') && J.fase === 'cuenta' && e.clase === 'camaleon' && e.congelado && !m.c) return;      // Ida y vuelta: ya es su becario y yo aún no he salido a la caza
  const r = e.red || (e.red = { x: m.x, y: m.y, m: false, mi: 1, di: 0 });
  rfpFijaRed(r, m.x, m.y); r.m = !!m.m; r.mi = m.mi; r.di = m.di || 0;
  e.ciego = m.ci ? 0.5 : 0; e.invis = m.iv || 0;
  if (e.clase === 'camaleon') {
    if (m.c && !e.congelado) { e.congelado = true; e.x = m.x; e.y = m.y; lienzoBlanco(e); fxCongelar(e); }       // (la piel llega en su propio aviso)
    else if (!m.c && e.congelado) { descongela(e); RFP.listos.delete(sl.s); }
  }
}
// el estado de un personaje de la máquina: k = [plaza, x, y, mueve, mira, dir, congelado, marca, alerta, ciego, invisible]
function rfpEstadoK(k) {
  const e = RFP.slots[k[0]] && RFP.slots[k[0]].ente; if (!e || !e.remoto || e.humano || e.fuera) return;
  const r = e.red || (e.red = {});
  rfpFijaRed(r, k[1], k[2]); r.m = !!k[3]; r.mi = k[4]; r.di = k[5];
  e.invis = k[10] || 0;      // la granada de la máquina: invisible también en los demás navegadores
  if (e.clase === 'camaleon') { if (k[6] && !e.congelado) { e.congelado = true; e.x = k[1]; e.y = k[2]; } else if (!k[6] && e.congelado) descongela(e); }
  else { e.marca = MARCAS[k[7]] || ''; e.alerta = k[8] ? 1 : 0; e.ciego = k[9] ? 0.5 : 0; }
}
// los despedidos que avisa el anfitrión
function rfpAparta(fu) {
  for (const s of fu || []) { const e = RFP.slots[s] && RFP.slots[s].ente; if (e && !e.fuera && !(e.contagio > 0)) rfpApartar(e); }
}
// las cartas de cada becario
function rfpCartas(ba) {
  for (const [s, b] of ba || []) { const e = RFP.slots[s] && RFP.slots[s].ente; if (e && e.clase === 'cazador') e.balas = (e === J.yo && (J.fase === 'prep' || J.fase === 'cuenta')) ? Math.max(e.balas, b) : b; }      // (tus cartas de las prácticas no se pisan con un aviso viejo del anfitrión)
}
// el estado de la máquina que manda el anfitrión, más el reloj, quién está fuera y las cartas de cada becario
function rfpEstadoIA(m) {
  if (m.f && m.f !== J.fase) rfpSigueFase(m.f, m.r);
  if (typeof m.r === 'number' && J.fase !== 'fin') J.reloj = Math.abs(J.reloj - m.r) > 0.4 ? m.r : J.reloj + (m.r - J.reloj) * 0.3;
  for (const k of m.ks || []) rfpEstadoK(k);
  if (m.cg) contagiaSlots(m.cg);      // Contagio: por si a alguien se le perdió el disparo
  silbatoRecibido(m.sb); boteRecibido(m.bt);
  rfpAparta(m.fu);
  rfpCartas(m.ba);
}
// el anfitrión cambia de fase: los demás lo siguen (siempre hacia delante)
function rfpSigueFase(f, reloj) {
  if (!(f in FASES) || f === 'fin' || FASES[f] <= FASES[J.fase]) return;
  while (FASES[J.fase] < FASES[f]) cambiaFase(['prep', 'cuenta', 'caza'][FASES[J.fase] + 1]);
  if (typeof reloj === 'number') J.reloj = reloj;
}
// lo que llevas del armario (armario.js): se manda al entrar (q: que los demás contesten con lo suyo) y al empezar la cuenta atrás. Sin armario, solo se pregunta
function rfpMandaRopa(q) { talMandaHab(); const r = ropaPartida(); if (r) rfpManda(q ? { t: 'rp', r, q: 1 } : { t: 'rp', r }); else if (q) rfpManda({ t: 'rp', q: 1 }); }
// el anfitrión cambia de fase (lo llama cambiaFase): se lo cuenta a todos y, al salir a la caza, repite las pieles por si alguien no las tenía
function rfpFase(f) {
  if (!RFP.activo) return;
  if (f === 'cuenta') rfpMandaRopa(false);      // lo del armario, otra vez, por si alguien no lo tenía
  if (RFP.soyHost) rfpManda({ t: 'fa', f, r: Math.round(J.reloj * 10) / 10 });
  if (f === 'cuenta' || f === 'caza') {
    let n = 0;
    for (const e of J.entes) if (e.clase === 'camaleon' && !e.fuera && e.congelado && (e === J.yo || (e.bot && RFP.soyHost))) setTimeout(() => { if (RFP.activo && e.congelado) rfpMandaPiel(e); }, 120 + 80 * n++ + (f === 'caza' ? 1500 : 0));
  }
}
// uno ha escrito «¡listo!»: si ya lo están todos los camaleones de carne y hueso, se acaba el tiempo de pintarse
function rfpListo() {
  const yo = J.yo; yo.listo = true; RFP.listos.add(RFP.yo); rfpManda({ t: 'l' });
  pista(tr('Esperando a que los demás estén listos…'), 60);
}
function rfpTodosListos() {
  const hum = RFP.slots.filter(sl => sl.humano && sl.clase === 'camaleon' && !RFP.ido[sl.s] && !sl.ausente && sl.ente && !sl.ente.fuera);
  return hum.length > 0 && hum.every(sl => RFP.listos.has(sl.s));
}

// ---------- las copias se mueven suave hacia donde les dicen (lo llama avanzaEnte) ----------
// una posición recién llegada: se anota con su hora y la velocidad que llevaba, para seguirla hacia delante hasta que llegue la siguiente
function rfpFijaRed(r, x, y) {
  const t = performance.now() / 1000;
  if (r.t !== undefined && r.x !== undefined) {
    const d = t - r.t;
    if (d > 0.02 && d < 0.6) { const vx = (x - r.x) / d, vy = (y - r.y) / d; r.vx = (r.vx || 0) * 0.4 + vx * 0.6; r.vy = (r.vy || 0) * 0.4 + vy * 0.6; }
    else { r.vx = 0; r.vy = 0; }
  }
  r.x = x; r.y = y; r.t = t;
}
function avanzaRemoto(e, dt) {
  const r = e.red; if (!r) { e.moviendo = false; return; }
  if (e.congelado) { e.x = r.x; e.y = r.y; }
  else {
    const adelanto = r.m && r.t !== undefined ? Math.min(0.3, performance.now() / 1000 - r.t) : 0;      // avanza con su velocidad hasta la siguiente noticia
    const tx = r.x + (r.vx || 0) * adelanto, ty = r.y + (r.vy || 0) * adelanto, k = Math.min(1, dt * 18);
    e.x += (tx - e.x) * k; e.y += (ty - e.y) * k; if (lejos(e.x, e.y, r.x, r.y) > 140) { e.x = r.x; e.y = r.y; }
  }
  e.vx = e.vy = 0; e.moviendo = !!r.m && !e.congelado; e.mira = r.mi < 0 ? -1 : 1;
  if (e.clase === 'cazador') e.dir += giro(e.dir, r.di) * Math.min(1, dt * 16);
  if (e.moviendo) { e.anda += dt * e.prisa; e.movido = 0.5; }
}

// ---------- la piel: una imagen pequeña al congelarse (la de la máquina la manda el anfitrión) ----------
// la llama congela() para cada personaje que llevo yo (o, siendo anfitrión, la máquina)
function rfpCongela(e) {
  if (!RFP.activo || e.clase !== 'camaleon' || !(e.jugador || (e.bot && RFP.soyHost))) return;
  rfpMandaPiel(e);
}
function rfpMandaPiel(e) {
  if (RFP.sinPiel && e === J.yo) return;      // recién vuelto: mi piel en blanco no debe pisar la buena
  let png; try { png = e.piel.toDataURL('image/png'); } catch (x) { return; }
  rfpManda({ t: 'p', s: e.slot, x: e.x, y: e.y, po: e.postura || 'firmes', pi: e.pintado ? 1 : 0, cm: e.camo, gr: e.grietas || 0, png: png.slice(png.indexOf(',') + 1) });
}
function rfpPiel(m) {
  const e = RFP.slots[m.s] && RFP.slots[m.s].ente; if (!e || (e === J.yo && !RFP.sinPiel) || e.fuera || (!e.remoto && e !== J.yo) || (m.de !== m.s && !(RFP.slots[m.de] && RFP.slots[m.de].humano)) || typeof m.png !== 'string') return;
  const img = new Image();
  img.onload = () => {
    if (!RFP.activo || (!e.remoto && e !== J.yo)) return;
    if ((e.postura || 'firmes') !== m.po && POSTURAS[m.po]) { const [cv, g] = nuevaPiel(BLANCO_PIEL, m.po); e.piel = cv; e.pctx = g; e.postura = m.po; e.pz = null; }
    e.pctx.save(); e.pctx.globalCompositeOperation = 'copy'; e.pctx.drawImage(img, 0, 0); e.pctx.restore();
    e.pintado = !!m.pi; e.x = m.x; e.y = m.y; if (e.red) { e.red.x = m.x; e.red.y = m.y; }
    const g = e.grietas || 0; e.grietas = m.gr || 0; while (e.grietas < g) cuartea(e);      // la piel llega con sus grietas; las que ya le tocaban aquí se vuelven a dibujar (misma semilla)
    e.congelado = true; if (e === J.yo) RFP.sinPiel = false;
    if (RFP.soyHost || e === J.yo) mideCamuflaje(e); else e.camo = m.cm || 0;      // quien manda la mide él mismo (los becarios bot ven con esa cifra)
  };
  img.src = 'data:image/png;base64,' + m.png;
}

// ---------- silbidos: los manda quien silba (o el anfitrión, si es de la máquina); lo llama silba() ----------
function rfpSilbo(e, forzado) {
  if (!RFP.activo || e.remoto || !(e.jugador || (e.bot && RFP.soyHost))) return;
  rfpManda({ t: 's', s: e.slot, fz: forzado ? 1 : 0 });
}

// ---------- disparos: el cazador apunta, el anfitrión decide y se lo cuenta a todos ----------
// el cazador que eres tú ha disparado a (x, y): si eres el anfitrión se decide aquí; si no, se pide
function rfpDispara(x, y, margen) {
  const yo = J.yo; yo.enfria = REGLAS.enfria;
  if (RFP.soyHost) { const r = rfpResuelve(yo, x, y, margen); rfpAplicaTiro(r); rfpManda(Object.assign({ t: 't' }, r)); }
  else rfpManda({ t: 'tq', x: Math.round(x), y: Math.round(y), mg: margen });
}
function rfpTiroPedido(sl, m) {
  const h = sl.ente;
  if (!h || h.clase !== 'cazador' || h.fuera || h.balas <= 0 || J.fase !== 'caza' || lejos(h.x, h.y - 6, m.x, m.y) > REGLAS.alcance * 1.4) return;
  const r = rfpResuelve(h, m.x, m.y, Math.min(6, +m.mg || 4));
  rfpAplicaTiro(r); rfpManda(Object.assign({ t: 't' }, r));
}
// solo el anfitrión: ¿a quién le da? cs: 0 acierta · 1 dispara a alguien que corre (no gasta carta) · 2 despido improcedente (pierde una carta) · 3 contra un señuelo (un extintor…)
function rfpResuelve(h, x, y, margen) {
  const r = { s: h.slot, x, y, k: -1, cs: 2, sn: -1, b: h.balas };
  const k = J.camaleones.find(c => c !== h.cuerpo && !c.fuera && !invisible(c) && dentroDeAlubia(c, x, y, margen));
  if (k) { r.k = k.slot; r.cs = 0; h.balas = Math.min(REGLAS.balas, h.balas + 1); }
  else if (J.camaleones.some(c => !c.fuera && !invisible(c) && c.hielo < 0.85 && (c.moviendo || c.movido > 0) && lejos(c.x, c.y - 24, x, y) < 60)) r.cs = 1;
  else {
    h.balas--; h.pts.fallos++;
    const sd = talSenueloEn(x, y, margen); if (sd) r.sd = sd.id;      // un señuelo pintado (talentos): despido improcedente
    const mi = MUEBLES.findIndex(m => m.T.senuelo && x > m.dib.x0 + 8 && x < m.dib.x0 + m.dib.w - 8 && y > m.dib.y0 && y < m.y + 2);
    if (mi >= 0) { r.cs = 3; r.sn = mi; }
  }
  r.b = h.balas;
  return r;
}
// un disparo de un becario de la máquina (lo llama disparaBot, solo el anfitrión): ya se ha aplicado aquí, se cuenta a los demás
function rfpTiroIA(e, x, y, k, cs) { rfpManda({ t: 't', s: e.slot, x: Math.round(x), y: Math.round(y), k: k ? k.slot : -1, cs, sn: -1, b: e.balas }); }
// en todos los navegadores (menos en el del anfitrión, para los disparos de la máquina): el disparo se ve y se nota
function rfpAplicaTiro(r) {
  const h = RFP.slots[r.s] && RFP.slots[r.s].ente, k = r.k >= 0 && RFP.slots[r.k] ? RFP.slots[r.k].ente : null; if (!h) return;
  const mio = h === J.yo;
  if (!mio) {
    h.dir = Math.atan2(r.y - (h.y - 6), r.x - h.x); h.mira = Math.cos(h.dir) >= 0 ? 1 : -1; h.tApunta = 0.7; if (h.red) { h.red.di = h.dir; h.red.mi = h.mira; }
    fxDisparo(h, r.x, r.y);
  }
  if (k) { if (!k.fuera) despide(k, h); }
  else if (r.sd) { talSenueloRompe(r.sd, h, true); if (mio) { h.ciego = REGLAS.ciego; h.enfria = REGLAS.enfriaFallo; J.cuenta.fallos++; CAM.tiembla = 0.18; play('deny'); } else h.ciego = REGLAS.ciego; h.balas = r.b; refrescaHud(true); return; }
  else { fxMancha(r.x, r.y); play(r.cs === 1 ? 'gun' : 'clank'); }
  if (mio) {
    if (r.cs <= 1) h.enfria = REGLAS.enfria * 0.7;
    else {
      h.ciego = REGLAS.ciego; h.enfria = REGLAS.enfriaFallo; J.cuenta.fallos++; CAM.tiembla = 0.18; play('deny');
      if (r.cs === 3 && MUEBLES[r.sn]) { J.cuenta.senuelos++; avisa(tr('Has despedido a {b}. Despido improcedente.', { b: tr(NOMBRE_SENUELO[MUEBLES[r.sn].t]) }), 'malo'); }
      else avisa(tr('Ahí no había nadie. Despido improcedente: pierdes una carta.'), 'malo');
    }
  } else if (r.cs >= 2) { h.ciego = REGLAS.ciego; avisa(tr('{a} ha fallado. Despido improcedente.', { a: h.nombre }), 'bueno'); }
  h.balas = r.b;
  refrescaHud(true);
}

// ---------- el final: lo decide el anfitrión ----------
// solo el anfitrión, durante la caza: ¿ha ganado algún bando?
function rfpComprueba() {
  if (J.fase !== 'caza') return;
  if (modoEs('ida')) { if (idaAcaba()) rfpFinHost('cazador', 'ida'); return; }
  if (cazaHecha()) rfpFinHost('cazador', escondidos().length ? 'mitad' : 'todos');
  else if (!cazadoresVivos().length) rfpFinHost('camaleon', 'cartas');
  else if (boteLleno()) rfpFinHost('camaleon', 'bote');
  else if (J.reloj <= 0) rfpFinHost('camaleon', 'tiempo');
}
function rfpFinHost(g, mo) {
  const rows = J.entes.map(e => ({ s: e.slot, p: marcadorDe(e), k: e.pts, c: e.camo, f: e.fuera ? 1 : 0 })), fin = { g, mo, rows };
  rfpManda(Object.assign({ t: 'fn' }, fin));
  [400, 1300].forEach(ms => setTimeout(() => rfpManda(Object.assign({ t: 'fn' }, fin)), ms));      // por si se pierde uno
  termina((J.yo.clase === 'camaleon') === (g === 'camaleon'), mo, fin);
}
function rfpFinRecibido(m) { if (J.fase !== 'fin') termina((J.yo.clase === 'camaleon') === (m.g === 'camaleon'), m.mo, m); }
// los puntos y las cifras de cada uno, como las ha contado el anfitrión
function rfpAplicaFin(fin) {
  for (const r of fin.rows || []) {
    const e = RFP.slots[r.s] && RFP.slots[r.s].ente; if (!e) continue;
    e.puntosRed = r.p; Object.assign(e.pts, r.k || {}); e.camo = r.c || 0;
    if (r.f && !e.fuera) rfpApartar(e);
  }
}
// si no queda anfitrión que cierre la partida (y el tiempo ya pasó), se cierra con lo que se sabe
function rfpSinAnfitrion() {
  if (J.fase === 'caza' && J.reloj < -8) { const g = cazaHecha() ? 'cazador' : 'camaleon'; termina((J.yo.clase === 'camaleon') === (g === 'camaleon'), 'tiempo'); }
}

// un cazador dice cuántas cartas extra ha ganado en las prácticas: el anfitrión se las pone (con tope, y solo antes de la caza)
function rfpCartasExtra(sl, m) {
  const h = sl.ente; if (!h || h.clase !== 'cazador' || h.bot || !(['prep', 'cuenta'].includes(J.fase) || (J.fase === 'caza' && J.tFase < 8))) return;      // (los primeros segundos de caza también: el anfitrión puede ir un pelo por delante)
  h.balas = Math.max(h.balas, Math.min(REGLAS.balas, REGLAS.balasIni + Math.max(0, Math.min(REGLAS.balasExtra, m.n | 0))));
}

;
// Fans of Rouflage (prototipo) · PvP: volver a una partida abierta y dejarla del todo. Si se cae la conexión o se cierra la pestaña NO es irse: la plaza queda (los demás te dan por
// «desconectado», y un becario se queda en manos de la máquina) y, mientras la sala siga abierta, BUSCAR PARTIDA te devuelve a ella. Al volver pides el estado al anfitrión (hv) y él te manda
// una foto de cómo va todo (sn) y las pieles de los camaleones congelados; hasta que llega no mandas nada ni mandas tú. Irse a propósito (RENDIRSE) sí es definitivo: el servidor te saca
// de la sala y la siguiente búsqueda te mete en otra. Mensajes (t): hv «ponme al día» · sn la foto del anfitrión para quien volvió (a).
'use strict';

// ---------- la sala en la que estabas (en este navegador): vale unos minutos ----------
const RFP_VUELTA = { clave: 'rouflage-pvp-sala', minutos: 6, esperaFoto: 7 };
function rfpGuardaSala(sala) { try { localStorage.setItem(RFP_VUELTA.clave, JSON.stringify({ sala, t: Date.now() })); } catch (_) { /* da igual */ } }
function rfpOlvidaSala() { try { localStorage.removeItem(RFP_VUELTA.clave); } catch (_) { /* da igual */ } }
function rfpSalaGuardada() {
  try { const g = JSON.parse(localStorage.getItem(RFP_VUELTA.clave) || 'null'); return g && g.sala && Date.now() - g.t < RFP_VUELTA.minutos * 60000 ? g.sala : null; } catch (_) { return null; }
}

// ---------- el que vuelve: pide la foto cada segundo hasta que llega (o se rinde y sigue con lo que oiga) ----------
function rfpEmpiezaVuelta() {
  RFP.vuelta = true; RFP.sinPiel = true; RFP.tHv = 0.4; RFP.nHv = 0;
  cartel(tr('Volviendo a la partida…'), tr('Poniéndote al día con los demás'));
}
function rfpPideEstado(dt) {
  RFP.tHv -= dt; if (RFP.tHv > 0) return;
  RFP.tHv = 1; RFP.nHv++;
  if (RFP.nHv > RFP_VUELTA.esperaFoto) { RFP.vuelta = false; setTimeout(() => { RFP.sinPiel = false; }, 3000); return; }      // nadie contesta: sigue con lo que oiga
  rfpManda({ t: 'hv' });
}
// el anfitrión: la foto de cómo va todo y las pieles de los camaleones que ya están congelados (por si quien vuelve las perdió)
function rfpMandaEstado(a) {
  if (!RFP.soyHost || a === RFP.yo) return;
  const es = J.entes.map(e => [e.slot, r1(e.x), r1(e.y), e.congelado ? 1 : 0, e.fuera ? 1 : 0, e.balas | 0, e.mira, Math.round(e.dir * 100) / 100]);
  rfpManda({ t: 'sn', a, f: J.fase, r: r1(J.reloj), tf: r1(J.tFase), es, md: MODO, cg: contagiados(), ido: Object.keys(RFP.ido).filter(k => RFP.ido[k]).map(Number), ls: Array.from(RFP.listos) });
  let n = 0;
  for (const e of J.camaleones) if (!e.fuera && e.congelado) setTimeout(() => { if (RFP.activo && e.congelado) rfpMandaPiel(e); }, 150 + 90 * n++);
}
// quien volvió recibe la foto: se pone en la fase y el reloj de los demás y cada uno donde estaba
function rfpAplicaEstado(m) {
  if (!RFP.vuelta || m.a !== RFP.yo) return;
  RFP.vuelta = false; setTimeout(() => { RFP.sinPiel = false; }, 4000);      // da tiempo a que llegue mi piel (si no llega, tampoco había que mandar una en blanco)
  if (m.md) modoPon(m.md); contagiaSlots(m.cg);
  for (const [s, x, y, c, fu, ba, mi, di] of m.es || []) {
    const e = RFP.slots[s] && RFP.slots[s].ente; if (!e) continue;
    e.x = x; e.y = y; e.mira = mi; e.dir = di; if (e.clase === 'cazador') e.balas = ba;
    if (c) e.congelado = true;
    if (s !== RFP.yo) { const r = e.red || (e.red = {}); r.vx = 0; r.vy = 0; r.t = undefined; rfpFijaRed(r, x, y); r.m = false; r.mi = mi; r.di = di; }
    if (fu) rfpApartar(e);
  }
  RFP.listos = new Set(m.ls || []);
  if (m.f in FASES && m.f !== 'fin' && m.f !== J.fase) cambiaFase(m.f);
  J.reloj = m.r; J.tFase = m.tf || 0;
  for (const s of m.ido || []) rfpSeVa(s);
  E('cartel').hidden = true; avanzaCamara(0, true); refrescaHud(true);
}

// ---------- los demás: alguien se desconecta o vuelve (no es lo mismo que irse) ----------
function rfpAusente(sl) {
  if (!sl.humano || sl.ausente || RFP.ido[sl.s] || !sl.ente) return;
  sl.ausente = true; const e = sl.ente;
  avisa(tr('{a} se ha desconectado', { a: e.nombre }), 'aviso');
  if (e.fuera) return;
  if (e.clase === 'cazador') { e.humano = false; if (RFP.soyHost) rfpCogeIA(e, []); }      // su becario lo lleva la máquina mientras no está
  else if (!e.congelado) congela(e);      // el camaleón se queda quieto donde estaba
}
function rfpVuelve(sl) {
  if (!sl.ausente) return;
  sl.ausente = false; const e = sl.ente;
  avisa(tr('{a} ha vuelto', { a: e.nombre }), 'aviso');
  if (e.clase === 'cazador' && !e.fuera) { e.humano = true; if (!e.remoto) rfpSueltaIA(e); }
}

;
// Fans of Rouflage · EL MAPA DE LA SALA CON AMIGOS: en las opciones de la sala el anfitrión elige el mapa (o «al azar», que lo decide la
// semilla como siempre) viendo una imagen pequeña de cada uno. La elección viaja dentro del modo de la sala (`modo.mapa`), que el servidor
// ya reparte a todos tal cual; sin ella (salas públicas, versiones antiguas) manda la semilla. Las miniaturas salen del propio fondo del mapa.
'use strict';

const MINIS_MAPA = {};      // id → dataURL de la miniatura (se hace una vez por navegador)
const MINI_ANCHO = 150;

// construye lo que falte (cada mapa se carga un momento) y deja cargado el mapa que había
function miniaturasMapas() {
  const faltan = ORDEN_MAPAS.filter(id => !MINIS_MAPA[id]); if (!faltan.length) return;
  const previo = MAPA.id;
  for (const id of faltan) {
    try {
      cargaMapa(id);
      const f = MAPA.fondo, [cv, c] = lienzo(MINI_ANCHO, Math.round(MINI_ANCHO * f.height / f.width));
      c.imageSmoothingQuality = 'high'; c.drawImage(f, 0, 0, cv.width, cv.height);
      MINIS_MAPA[id] = cv.toDataURL('image/jpeg', 0.75);
    } catch (_) { MINIS_MAPA[id] = ''; }
  }
  if (previo && previo !== MAPA.id) { cargaMapa(previo); if (typeof escenaTitulo === 'function' && !RFP.activo) escenaTitulo(); }
}
// el mapa que manda el anfitrión: uno cerrado no vale, y AL AZAR con mapas cerrados lo sortea él entre los suyos (si no, la semilla podría dar uno cerrado)
function mapaSalaAnf(id) {
  if (id && MAPAS[id] && mapaAbierto(id)) return id;
  const lista = mapasAbiertosLista();
  return lista.length >= ORDEN_MAPAS.length ? '' : lista[(Math.random() * lista.length) | 0];
}
const mapaDeSala = d => (d && d.mapa && MAPAS[d.mapa] ? d.mapa : '');      // '' = al azar (semilla)

// el selector dentro de #busca-modo: una tira de miniaturas, la marcada resaltada; solo el anfitrión puede tocar. Con amigos, la primera es
// MI ESCENARIO (el del anfitrión) en lugar de AL AZAR (decidido por Daniel el 25-10-2026), y es la que sale marcada al abrir la sala
function pvpPintaMapas(d, soyAnf) {
  const caja = E('busca-mapas'); if (!caja) return;
  const conEsc = !!(RFP.info && RFP.info.privada && MAPAS[MAPA_ESC.id]);      // con amigos, también ESTE ESCENARIO: el del anfitrión (mapa-escenario.js)
  if (caja.dataset.anf !== String(soyAnf) || caja.dataset.esc !== String(conEsc) || caja.dataset.bots !== String(!!RFP.soloBots) || caja.dataset.abiertos !== String(mapasAbiertos()) || !caja.children.length) {
    caja.dataset.anf = String(soyAnf); caja.dataset.esc = String(conEsc); caja.dataset.bots = String(!!RFP.soloBots); caja.dataset.abiertos = String(mapasAbiertos()); miniaturasMapas();
    const celda = (id, nombre, img) => { const cerrado = soyAnf && id && !mapaAbierto(id);      // el anfitrión solo elige entre los mapas que tiene abiertos (elige-mapa.js)
      return `<button type="button" class="mapa-mini${cerrado ? ' cerrado' : ''}" data-mapa="${id}" ${soyAnf && !cerrado ? '' : 'disabled'}>${img ? `<img src="${img}" alt="">` : '<i class="azar ol">?</i>'}${cerrado ? SVG_CANDADO : ''}<span>${esc(tr(nombre))}</span></button>`; };
    caja.innerHTML = `<small>${esc(tr('MAPA'))}</small><div class="mapas-mini">${RFP.soloBots ? celda('', 'AL AZAR', '') : ''}${conEsc ? celda(MAPA_ESC.id, soyAnf ? 'MI ESCENARIO' : 'ESTE ESCENARIO', MINIS_MAPA[MAPA_ESC.id] || '') : RFP.soloBots ? '' : celda('', 'AL AZAR', '')}${(soyAnf ? ORDEN_ABRIR.filter(id => MAPAS[id]).concat(ORDEN_MAPAS.filter(id => !ORDEN_ABRIR.includes(id))) : ORDEN_MAPAS).map(id => celda(id, MAPAS[id].nombre, MINIS_MAPA[id])).join('')}</div>`;
    if (soyAnf) for (const b of caja.querySelectorAll('.mapa-mini')) b.onclick = () => { play('select'); MODO_ELEGIDO.mapa = mapaSalaAnf(b.dataset.mapa); pvpMandaModo(); };
  }
  const im = conEsc && caja.querySelector(`.mapa-mini[data-mapa="${MAPA_ESC.id}"] img`); if (im && MINIS_MAPA[MAPA_ESC.id] && im.getAttribute('src') !== MINIS_MAPA[MAPA_ESC.id]) im.src = MINIS_MAPA[MAPA_ESC.id];      // si el anfitrión cambia su escenario
  const sel = mapaDeSala(d);
  for (const b of caja.querySelectorAll('.mapa-mini')) { const si = b.dataset.mapa === sel; b.classList.toggle('puesto', si); b.setAttribute('aria-pressed', String(si)); }
}

// BUSCAR PARTIDA (la sala pública): lo que se enseña es lo que de verdad se jugará. Con la semilla (al arrancar la sala) se sabe todo: modoPublico
// (modos.js), y el mapa, el de la semilla. Antes solo se sabe lo que puso el servidor (el modo, la luz y algún extra): las reglas, la luz si no vino
// el modo y un posible extra más se sortean al empezar, así que no se enseñan. Las filas solo de amigos (BECARIOS, COLADOS, GANAN y TALENTOS) nunca.
function salaPublicaModo(i) {
  const d0 = i && i.modo;
  if (i && i.semilla != null) { const d = modoPublico(d0, i.semilla); d.mapa = mapaDeSala(d0) || mapaDeSemilla(i.semilla); return { d, sabe: true, luz: true }; }
  const fijo = !!(d0 && MODOS[d0.m]);
  return { d: { m: fijo ? d0.m : '', x: Object.assign({}, d0 && d0.x), a: {}, mapa: mapaDeSala(d0) || undefined }, sabe: false, luz: fijo };
}
// esconde en #busca-extras lo que no toca (vp: lo de salaPublicaModo; null en la sala con amigos, que lo enseña todo)
function salaPublicaFiltra(ex, vp) {
  for (const b of ex.querySelectorAll('.luz-b[data-aj]')) b.closest('.luz-sala').hidden = !!vp && (AJUSTES_SALA[b.dataset.aj].amigos || !vp.sabe);
  const luz = E('luz-texto'); if (luz) luz.closest('.luz-sala').hidden = !!vp && !vp.luz;
  for (const l of ex.querySelectorAll('label')) l.hidden = !!vp && !vp.sabe && !l.classList.contains('on');      // los extras apagados aún pueden tocar
}

;
// Fans of Rouflage (prototipo) · PvP, LAS PANTALLAS: el menú del PvP (con el caos primordial y la cuenta), la sala llenándose (quién hay y qué papel te toca), la clasificación, la
// explicación y la ventana de la cuenta. Todo en HTML encima del lienzo (index.html); aquí se rellena y se conecta. La lógica está en pvp.js y pvp-sync.js.
'use strict';

// ---------- la cuenta: la fila de core (guardar con Google o email, entrar, cerrar sesión) en una ventana ----------
const CAJA_CUENTA = document.createElement('section'); CAJA_CUENTA.id = 'rf-cuenta'; CAJA_CUENTA.className = 'screen modal'; CAJA_CUENTA.hidden = true;
document.body.appendChild(CAJA_CUENTA);
function abreCuenta() {
  if (!window.filaCuenta) return;
  CAJA_CUENTA.innerHTML = '<div class="modal-card"><h3 class="ol">' + tr('CUENTA') + '</h3><div class="opt-list"></div><button class="btn-ghost ol" id="rf-cuenta-ok">' + tr('VOLVER') + '</button></div>';
  CAJA_CUENTA.querySelector('.opt-list').appendChild(window.filaCuenta);
  CAJA_CUENTA.hidden = false;
  E('rf-cuenta-ok').onclick = () => { play('select'); CAJA_CUENTA.hidden = true; if (!E('p-pvp').hidden) pvpPintaMenu(); };
}
hook('cuenta', () => { if (!CAJA_CUENTA.hidden) abreCuenta(); });

// ---------- el menú ----------
function pvpMuestra(id) {
  pantalla(id);
  if (id === 'p-pvp') pvpPintaMenu();
  else if (id === 'p-amigos') pvpPintaAmigos();
  else if (id === 'p-busca') pvpPintaBusca();
}
function pvpPintaMenu() {
  const err = E('pvp-error'); err.hidden = !RFP.error; err.textContent = RFP.error ? tr(RFP.error) : '';
  E('b-pvp-buscar-t').textContent = rfpSalaGuardada() ? tr('VOLVER A LA PARTIDA') : tr('BUSCAR PARTIDA');      // si te dejaste una partida abierta, buscar te devuelve a ella
  E('b-pvp-cuenta').hidden = RFRED.esLocal() || RFRED.vinculada();
  pvpPendientes(); tutoConsejoPvp();
}
// partidas de las que te retiraste de espectador: cómo acabaron y qué te tocó (el servidor te las apunta cuando alguien cierra la sala; se cuentan una sola vez)
function pvpPendientes() {
  const caja = E('pvp-pendiente'); if (!RFRED.red.pendientes || !RFRED.vinculada()) return;
  Promise.resolve(RFRED.red.pendientes()).then(lista => {
    if (!Array.isArray(lista) || !lista.length) return;
    caja.hidden = false;
    caja.textContent = lista.map(p => p.abandono ? tr('Abandonaste una partida') + ' · ' + p.delta + ' ' + tr('puntos') : (p.gano ? tr('Tu bando ganó la partida que dejaste') : tr('Tu bando perdió la partida que dejaste')) + ' · ' + (p.delta > 0 ? '+' : '') + p.delta + ' ' + tr('puntos') + (p.energia_premio > 0 ? ' · +' + p.energia_premio + ' ' + tr('de caos primordial') : '')).join('\n');
    setTimeout(() => { caja.hidden = true; }, 12000);
  }).catch(() => { /* sin red: ya saldrá la próxima vez */ });
}
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// jugar con amigos: solo hay que enseñar el error, si lo hay (sin cuenta vinculada, código malo, sala llena…)
function pvpPintaAmigos() {
  const err = E('amigos-error'); err.hidden = !RFP.error; err.textContent = RFP.error ? tr(RFP.error) : '';
  if (!RFRED.esLocal() && !RFRED.conSesion()) { err.hidden = false; err.textContent = tr(RFRED.errorTexto(new Error('cuenta_no_vinculada'))); }
}
// compartir la sala con amigos: el enlace abre el juego con el código puesto (con la hoja de compartir del móvil, o copiado)
async function pvpCompartir() {
  const i = RFP.info; if (!i || !i.codigo) return;
  const url = (typeof refEnlace === 'function' ? refEnlace : x => x)(urlJuego() + '?sala=' + i.codigo), txt = tr('¡Únete a mi sala de Fans of Rouflage! Código: {c}', { c: i.codigo });
  if (await appCompartir(txt, url)) return;      // dentro de la app: el menú de Android (util.js)
  if (navigator.share) { navigator.share({ title: 'Fans of Rouflage', text: txt, url }).catch(() => { /* cancelado */ }); return; }
  const listo = () => { E('busca-sub').textContent = tr('Enlace copiado: pégaselo a tus amigos.'); };
  try { navigator.clipboard.writeText(txt + ' ' + url).then(listo, () => { E('busca-sub').textContent = url; }); } catch (_) { E('busca-sub').textContent = url; }
}
// la sala: quién hay y, cuando arranca, el papel de cada uno
function pvpPintaBusca() {
  const i = RFP.info, lista = E('busca-lista');
  chatSalaPaso(i);      // el chat de la sala de espera (chat-sala.js)
  if (!i) { E('busca-titulo').textContent = tr('BUSCANDO PARTIDA'); E('busca-sub').textContent = ''; lista.innerHTML = ''; return; }
  const jug = i.jugadores || [], jugando = i.estado !== 'espera', mio = jug.find(j => j.yo), priv = !!i.privada, soyAnf = priv && !!mio && mio.orden === i.anfitrion;
  E('busca-titulo').textContent = jugando ? tr('¡EMPIEZA LA PARTIDA!') : tr('SALA: {n} DE {max}', { n: i.n, max: i.max });
  E('busca-sub').textContent = pvpBuscaSub(i, mio, priv, soyAnf);
  // la sala con amigos: el código grande para compartir y el botón EMPEZAR del anfitrión
  salaEspPaso(i, soyAnf);      // con amigos: la sala de espera es el escenario del anfitrión (sala-escenario.js)
  salaVivaPaso(i, soyAnf);      // …y se juega dentro de él a pantalla completa (sala-viva.js)
  pvpBuscaControles(i, soyAnf);
  lista.innerHTML = pvpBuscaLista(i, jug, priv, jugando);
  E('b-busca-cancelar').hidden = jugando;
  E('busca-modo').classList.toggle('publica', !priv);
  pvpPintaModo(priv ? !jugando : !!i.modo, soyAnf);      // en la pública se ve el modo que ha tocado (sin tocarlo) y, al arrancar, todo lo que se juega
  pvpPintaVoto(!priv && !!i.modo && !jugando && i.votos);
  talPintaSala();      // las habilidades que llevas (talentos-pantalla.js)
}
// la frase de debajo del título: el rol que te toca, lo que espera el anfitrión o el invitado, o la cuenta atrás de la pública
function pvpBuscaSub(i, mio, priv, soyAnf) {
  if (i.estado !== 'espera') return mio && mio.rol === 'cazador' ? tr('Te toca de CAZADOR') : tr('Te toca de CAMALEÓN');
  if (priv) return soyAnf ? (i.n >= 2 ? tr('Cuando estéis todos, pulsa EMPEZAR.') : tr('Elige modo y pulsa RELLENAR CON BOTS para jugar ya, o pásales el código a tus amigos.')) : tr('Esperando a que el anfitrión empiece.');
  if (i.modo) return tr('Empieza en {t} s. Si no hay gente suficiente, la máquina rellena con bots.', { t: i.faltan || 0 });
  return i.faltan != null ? tr('Empieza en {t} s, o en cuanto se llene', { t: i.faltan }) : tr('Esperando a otro jugador. Mientras estás solo, el reloj no corre.');
}
// el código para compartir, el botón EMPEZAR del anfitrión (solo en la sala) y el error de la red
function pvpBuscaControles(i, soyAnf) {
  const priv = !!i.privada, jugando = i.estado !== 'espera';
  E('busca-codigo').hidden = !priv || jugando; E('busca-codigo-n').textContent = i.codigo || '----';
  const be = E('b-busca-empezar'); be.hidden = !soyAnf || jugando; be.textContent = i.n < 2 ? tr('RELLENAR CON BOTS') : tr('EMPEZAR');      // solo en la sala: la máquina rellena el resto y se juega ya
  const err = E('busca-error'); err.hidden = !RFP.error; err.textContent = RFP.error ? tr(RFP.error) : '';
}
// quién hay en la sala (con su rol y el anfitrión) y los huecos que rellena la máquina
function pvpBuscaLista(i, jug, priv, jugando) {
  const hueco = Math.max(0, (priv && !jugando ? salaCuantos(i.modo, jug.length).total : i.max || 10) - jug.length);      // con amigos, los que eligió el anfitrión
  return jug.map(j => `<li class="${j.yo ? 'yo' : ''}"><i class="${j.rol === 'cazador' ? 'caz' : j.rol === 'camaleon' ? 'cam' : 'esp'}"></i><span>${esc(j.nombre)}</span>${priv && j.orden === i.anfitrion ? `<em>${tr('ANFITRIÓN')}</em>` : ''}${j.rol ? `<small>${j.rol === 'cazador' ? tr('CAZADOR') : tr('CAMALEÓN')}</small>` : ''}</li>`).join('')
    + (hueco ? `<li class="maquina"><i class="esp"></i><span>${tr('+ {n} de la máquina', { n: hueco })}</span></li>` : '');
}
// la votación de la sala pública: EMPEZAR YA o +60 S. Gana el botón con más de la mitad de los votos; con empate se vota otra vez; tras ganar +60 S, 30 s sin votar
function pvpPintaVoto(ver) {
  const caja = E('busca-voto'); caja.hidden = !ver; if (!ver) return;
  const v = RFP.info.votos, libre = v.libre > 0;
  for (const [k, b] of [['ya', E('b-voto-ya')], ['mas', E('b-voto-mas')]]) {
    b.disabled = libre; b.classList.toggle('puesto', v.yo === k); b.setAttribute('aria-pressed', String(v.yo === k));
    E('voto-' + k).textContent = v[k] || 0;
  }
  E('voto-nota').textContent = RFP.votoError ? tr(RFP.votoError) : libre ? tr('Ha ganado +60 S. Se puede volver a votar en {n} s.', { n: v.libre })
    : v.empate ? tr('¡Empate! Se vota otra vez.') : tr('Gana el botón con más de la mitad de los votos.');
}
// tocar un botón vota; tocar otra vez el tuyo quita el voto
function pvpVota(k) {
  const i = RFP.info; if (!i || !i.votos || i.votos.libre > 0) return;
  play('select');
  const antes = i.votos.yo, nuevo = antes === k ? null : k;
  if (antes) i.votos[antes] = Math.max(0, (i.votos[antes] || 0) - 1);
  if (nuevo) i.votos[nuevo] = (i.votos[nuevo] || 0) + 1;
  i.votos.yo = nuevo; pvpPintaBusca();
  Promise.resolve(RFRED.red.voto && RFRED.red.voto(nuevo)).then(r => {
    if (r && r.sala && RFP.info && RFP.info.sala === r.sala && r.estado === 'espera') { RFP.info.votos = r.votos; RFP.info.faltan = r.faltan; pvpPintaBusca(); }
  }).catch(e => { RFP.votoError = RFRED.errorTexto(e); pvpPintaBusca(); setTimeout(() => { RFP.votoError = ''; if (!E('p-busca').hidden) pvpPintaBusca(); }, 3000); });
}
// recién abierta la sala: el anfitrión manda el modo de la última vez, con o sin talentos según el selector del PvP (talentos-pantalla.js)
function pvpModoInicial() {
  RFP.modoMandado = true; MODO_ELEGIDO.a = MODO_ELEGIDO.a || {}; MODO_ELEGIDO.a.t = talEstado().pvp ? 1 : 0;
  if (RFP.soloBots && MODO_ELEGIDO.mapa === MAPA_ESC.id) MODO_ELEGIDO.mapa = '';
  if (!RFP.soloBots && !MODO_ELEGIDO.mapa && typeof MAPA_ESC !== 'undefined' && MAPAS[MAPA_ESC.id]) MODO_ELEGIDO.mapa = MAPA_ESC.id;      // sin mapa elegido (antes, AL AZAR): MI ESCENARIO
  MODO_ELEGIDO.mapa = mapaSalaAnf(MODO_ELEGIDO.mapa); pvpMandaModo();
}
// el botón de cada luz y de cada regla de la sala, y las casillas de los extras (solo el anfitrión los toca)
function pvpExtrasCrea(ex, soyAnf, otros) {
  ex.dataset.anf = String(soyAnf);
  // la luz: tres botones, siempre uno marcado (día, normal o apagón); debajo, los extras que se encienden aparte
  ex.innerHTML = `<div class="luz-sala"><small>${esc(tr('LUZ'))}</small><div class="luz-botones">${LUCES_SALA.map(l => `<button type="button" class="luz-b" data-luz="${l.k}" ${soyAnf ? '' : 'disabled'}>${esc(tr(l.nombre))}</button>`).join('')}</div><p class="nota-sala modo-texto" id="luz-texto"></p></div>`
    // las reglas de la sala (modos.js: AJUSTES_SALA), con los mismos botones que la luz
    + Object.keys(AJUSTES_SALA).map(k => `<div class="luz-sala"><small>${esc(tr(AJUSTES_SALA[k].nombre))}</small><div class="luz-botones">${AJUSTES_SALA[k].opciones.map(o => `<button type="button" class="luz-b" data-aj="${k}" data-v="${o.v}" ${soyAnf ? '' : 'disabled'}>${esc(tr(o.nombre))}</button>`).join('')}</div><p class="nota-sala modo-texto">${esc(tr(AJUSTES_SALA[k].texto))}</p></div>`).join('')
    + otros.map(k => `<label><input type="checkbox" id="x-${k}" ${soyAnf ? '' : 'disabled'}><span>${esc(tr(EXTRAS[k].nombre))}<small>${esc(tr(EXTRAS[k].texto))}</small></span></label>`).join('');
  if (!soyAnf) return;
  for (const b of ex.querySelectorAll('.luz-b[data-aj]')) b.onclick = () => { play('select'); MODO_ELEGIDO.a = MODO_ELEGIDO.a || {}; MODO_ELEGIDO.a[b.dataset.aj] = +b.dataset.v; if (b.dataset.aj === 't') { talEstado().pvp = b.dataset.v === '1'; guardaPartida(); talPintaCola(); } pvpMandaModo(); };      // TALENTOS es el mismo selector que el de fuera
  for (const b of ex.querySelectorAll('.luz-b[data-luz]')) b.onclick = () => { play('select'); for (const l of LUCES_SALA) if (l.k) delete MODO_ELEGIDO.x[l.k]; if (b.dataset.luz) MODO_ELEGIDO.x[b.dataset.luz] = 1; pvpMandaModo(); };
  for (const k of otros) E('x-' + k).onchange = ev => { play('select'); if (ev.target.checked) MODO_ELEGIDO.x[k] = 1; else delete MODO_ELEGIDO.x[k]; pvpMandaModo(); };
}
// marca lo que está puesto en el modo d
function pvpExtrasMarca(ex, d, otros) {
  const luz = luzDe(d);
  for (const b of ex.querySelectorAll('.luz-b[data-aj]')) { const si = ajusteSala(d.a, b.dataset.aj) === +b.dataset.v; b.classList.toggle('puesto', si); b.setAttribute('aria-pressed', String(si)); }
  for (const b of ex.querySelectorAll('.luz-b[data-luz]')) { const si = b.dataset.luz === luz; b.classList.toggle('puesto', si); b.setAttribute('aria-pressed', String(si)); }
  E('luz-texto').textContent = tr(LUCES_SALA.find(l => l.k === luz).texto);
  for (const k of otros) { const on = !!(d.x && d.x[k]); E('x-' + k).checked = on; E('x-' + k).closest('label').classList.toggle('on', on); }
}
// el modo de la sala con amigos (modos.js): el anfitrión lo cambia con las flechas y los interruptores y el servidor se lo enseña a los demás
function pvpPintaModo(ver, soyAnf) {
  const caja = E('busca-modo'); caja.hidden = !ver; if (!ver) return;
  if (soyAnf && !RFP.modoMandado) pvpModoInicial();
  const vp = RFP.info && !RFP.info.privada ? salaPublicaModo(RFP.info) : null, azar = !!vp && !MODOS[vp.d.m];      // BUSCAR PARTIDA: solo lo que de verdad se jugará (pvp-mapas.js)
  const d = soyAnf ? MODO_ELEGIDO : vp ? vp.d : (RFP.info && RFP.info.modo) || { m: 'normal', x: {} }, m = MODOS[d.m] ? d.m : 'normal';
  caja.classList.toggle('mira', !soyAnf);
  E('busca-modo-n').textContent = azar ? tr('AL AZAR') : tr(MODOS[m].nombre); E('busca-modo-t').textContent = [azar ? '' : tr(MODOS[m].texto), vp && !vp.sabe ? tr('Las reglas de la sala se sortean al empezar la partida.') : ''].filter(Boolean).join(' ');
  pvpPintaMapas(d, soyAnf);
  const ex = E('busca-extras'), otros = Object.keys(EXTRAS).filter(k => !EXTRAS[k].luz);
  if (ex.dataset.anf !== String(soyAnf) || !ex.children.length) pvpExtrasCrea(ex, soyAnf, otros);
  pvpExtrasMarca(ex, d, otros);
  salaPublicaFiltra(ex, vp);
}
function pvpMandaModo() {
  modoElegidoGuarda();
  const i = RFP.info; if (i && i.privada) i.modo = { m: MODO_ELEGIDO.m, x: Object.assign({}, MODO_ELEGIDO.x), a: Object.keys(MODO_ELEGIDO.a || {}).length ? Object.assign({}, MODO_ELEGIDO.a) : undefined, mapa: MODO_ELEGIDO.mapa || undefined };
  if (RFRED.red.modo) Promise.resolve(RFRED.red.modo(RFP.info && RFP.info.modo)).catch(() => { /* se reintenta al cambiarlo otra vez */ });
  if (!E('p-busca').hidden) pvpPintaBusca();
}
function pvpCambiaModo(paso) {
  const lista = Object.keys(MODOS), i = Math.max(0, lista.indexOf(MODO_ELEGIDO.m));
  MODO_ELEGIDO.m = lista[(i + paso + lista.length) % lista.length]; play('select'); pvpMandaModo();
}
// la clasificación (los 20 primeros y tu sitio)
function pvpClasificacion() {
  pantalla('p-clasif'); E('clasif-lista').innerHTML = ''; E('clasif-yo').textContent = tr('Cargando…');
  Promise.resolve(RFRED.red.clasificacion()).then(r => {
    const y = r && r.yo; E('clasif-yo').textContent = y ? tr('Tienes {p} puntos (puesto {n})', { p: y.puntos, n: y.puesto }) : tr('Todavía no has jugado ninguna partida PvP.');
    E('clasif-lista').innerHTML = ((r && r.lista) || []).map((f, k) => `<li class="${f.yo ? 'yo' : ''}"><span class="pos">${k + 1}</span><span class="nom">${esc(f.nombre)}<small>${tr('{g} ganadas de {j}', { g: f.ganadas, j: f.jugadas })}</small></span><b>${f.puntos}</b></li>`).join('');
  }).catch(e => { E('clasif-yo').textContent = tr(RFRED.errorTexto(e)); });
}
// los puntos que ha dado la partida, en la pantalla final (llegan del servidor un poco después)
function pvpResultadoExtra() {
  const p = E('fin-pvp'), r = RFP.resultado; if (!p || !J.pvp || !r) return;
  p.hidden = false; p.classList.toggle('mal', !!r.error);
  p.textContent = r.error ? tr(r.error) : r.privada ? tr('Sala con amigos: no cuenta para la clasificación') : r.delta != null && r.puntos != null ? tr('PvP: {p} puntos ({d})', { p: r.puntos, d: (r.delta >= 0 ? '+' : '') + r.delta }) : '';
}

function preparaPvp() {
  E('b-pvp').onclick = () => { audioInit(); play('select'); RFP.error = ''; pvpMuestra('p-pvp'); };
  E('b-cuenta').onclick = () => { play('select'); abreCuenta(); };
  E('b-pvp-cuenta').onclick = () => { play('select'); abreCuenta(); };
  E('b-pvp-buscar').onclick = () => { if (tutoFaltan().length && !rfpSalaGuardada()) { play('deny'); return; } play('select'); pvpBuscar(); };      // cerrado hasta jugar con los dos bandos (tutorial.js)
  // jugar con amigos: crear una sala o entrar con el código (el enlace ?sala=CODIGO abre esta pantalla con el código puesto)
  const caja = E('amigos-codigo');
  const entrar = () => {
    const c = (caja.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (c.length !== 4) { RFP.error = 'El código tiene 4 letras.'; pvpPintaAmigos(); play('deny'); return; }
    play('select'); caja.blur(); pvpBuscar({ codigo: c });
  };
  caja.oninput = () => { caja.value = caja.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); };
  caja.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); entrar(); } ev.stopPropagation(); };
  caja.onkeyup = ev => ev.stopPropagation();
  E('b-pvp-amigos').onclick = () => { play('select'); RFP.error = ''; pvpMuestra('p-amigos'); };
  E('b-amigos-crear').onclick = () => { play('select'); pvpBuscar({ crear: true }); };
  E('b-amigos-entrar').onclick = entrar;
  E('b-amigos-volver').onclick = () => { play('select'); RFP.error = ''; pvpMuestra('p-pvp'); };
  E('b-busca-empezar').onclick = () => { play('select'); pvpEmpezar(); };
  E('b-voto-ya').onclick = () => pvpVota('ya'); E('b-voto-mas').onclick = () => pvpVota('mas');
  E('b-busca-compartir').onclick = () => { play('select'); pvpCompartir(); };
  E('b-pvp-bots').onclick = () => { play('select'); pvpBuscar({ crear: true, soloBots: true }); };      // jugar contra bots: tu propia sala con el menú de opciones (modo, mapa, reglas) y RELLENAR CON BOTS; sin pasear por tu escenario (eso es de JUGAR CON AMIGOS, decidido por Daniel el 25-10-2026)
  E('b-modo-ant').onclick = () => pvpCambiaModo(-1); E('b-modo-sig').onclick = () => pvpCambiaModo(1);

  E('b-pvp-clasif').onclick = () => { play('select'); pvpClasificacion(); };
  E('b-pvp-info').onclick = () => { play('select'); pantalla('p-pvp-info'); };
  E('b-pvp-volver').onclick = () => { play('select'); irTitulo(); };
  E('b-busca-cancelar').onclick = () => { play('select'); pvpCancelar(); };
  E('b-clasif-volver').onclick = () => { play('select'); pvpMuestra('p-pvp'); };
  E('b-info-ok').onclick = () => { play('select'); pvpMuestra('p-pvp'); };
}
// al arrancar (tras el título): ?pvp=local o ?pvp=abrir entra directo en el menú del PvP (para probar); ?sala=CODIGO, en JUGAR CON AMIGOS con el código puesto
function pvpEntradaDirecta() {
  try {
    const q = new URLSearchParams(location.search), c = q.get('sala');
    if (c) { E('amigos-codigo').value = c.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); pvpMuestra('p-amigos'); }
    else if (q.get('pvp') === 'local' || q.get('pvp') === 'abrir') pvpMuestra('p-pvp');
  } catch (_) { /* da igual */ }
}

;
// Fans of Rouflage · LA SALA DE ESPERA EN TU ESCENARIO: en la sala CON AMIGOS, mientras el anfitrión elige las opciones, todos esperan dentro
// de SU escenario decorado («Mi escenario», escenario*.js), cada uno con su galleta y su nombre. El anfitrión lo sube a la sala al abrirla
// (red.escenario, servidor/59-rouflage-sala-escenario.sql) y los demás lo piden cada pocos segundos (red.escenarioVer), que solo lo manda
// si ha cambiado (y si está oculto por reportes o baneo, sala-votos.js lo deja en la sala de serie). Con desconocidos (BUSCAR PARTIDA) no se enseña: lo pintado a mano solo lo ven los amigos. Lo llama pvpPintaBusca.
'use strict';
const SALA_ESP = { datos: null, v: 0, codigo: '', mandado: '', tManda: 0, tPide: 0, pidiendo: false, raf: 0, t0: 0 };
const SALA_ESP_VACIA = { v: 1, e: 'oficina', m: [] };

function salaEspPaso(i, soyAnf) {
  if (RFP.soloBots) { salaEspBots(i, soyAnf); E('busca-escenario').hidden = true; if (typeof salaVotosPaso === 'function') salaVotosPaso(null); return; }
  const caja = E('busca-escenario'), ver = !!(i && i.privada && i.estado === 'espera' && typeof escenarioPinta === 'function');
  caja.hidden = !ver; if (!ver) { if (typeof salaVotosPaso === 'function') salaVotosPaso(null); return; }
  if (SALA_ESP.codigo !== i.codigo) Object.assign(SALA_ESP, { datos: null, v: 0, codigo: i.codigo, mandado: '', tManda: 0 });
  const red = RFRED.red;
  if (soyAnf) {
    SALA_ESP.datos = escenarioDatos();
    // lo sube al abrir la sala y, por si lo cambia mientras espera (o alguien lo pisó), otra vez cada 15 s
    if ((SALA_ESP.mandado !== i.codigo || Date.now() - SALA_ESP.tManda > 15000) && red.escenario) { SALA_ESP.mandado = i.codigo; SALA_ESP.tManda = Date.now(); Promise.resolve(red.escenario(SALA_ESP.datos)).then(r => { if (typeof salaVotosLee === 'function') salaVotosLee(r, true); })
      .catch(e => { if (!(typeof salaVotosError === 'function' && salaVotosError(e))) SALA_ESP.mandado = ''; }); }      // baneado o dibujo retirado: sala-votos.js lo dice y no se reintenta hasta dentro de 15 s
  } else if (red.escenarioVer && !SALA_ESP.pidiendo && Date.now() - SALA_ESP.tPide > 3500) {
    SALA_ESP.tPide = Date.now(); SALA_ESP.pidiendo = true;
    Promise.resolve(red.escenarioVer(SALA_ESP.v)).then(r => { if (r && r.v != null) { if (r.datos) SALA_ESP.datos = r.datos; SALA_ESP.v = r.v; if (typeof salaVotosLee === 'function') salaVotosLee(r, false); } })
      .catch(() => { /* sin servidor nuevo: el escenario de siempre */ }).finally(() => { SALA_ESP.pidiendo = false; });
  }
  const anf = (i.jugadores || []).find(j => j.orden === i.anfitrion);
  E('busca-escenario-t').textContent = soyAnf ? tr('Tus amigos esperan en tu escenario') : tr('Estáis en el escenario de {n}', { n: anf ? anf.nombre : '' });
  if (typeof salaVotosPaso === 'function') salaVotosPaso(i, soyAnf);      // me gusta, no me gusta y reportar (sala-votos.js)
  if (!SALA_ESP.raf) { SALA_ESP.t0 = performance.now(); SALA_ESP.raf = requestAnimationFrame(salaEspPinta); }
}

// cada fotograma, mientras se vea: el escenario y los de la sala de pie en él, respirando, con su nombre encima
function salaEspPinta(ahora) {
  const cv = E('busca-escenario-cv'), caja = E('busca-escenario');
  if (caja.hidden || E('p-busca').hidden || !RFP.info) { SALA_ESP.raf = 0; return; }
  SALA_ESP.raf = requestAnimationFrame(salaEspPinta);
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'), k = w / SALA.W, alto = h / k, oy = Math.max(0, (SALA.H - alto) * 0.55), t = (ahora - SALA_ESP.t0) / 1000;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#191430'; c.fillRect(0, 0, w, h);
  c.setTransform(k, 0, 0, k, 0, -oy * k);
  const jug = (RFP.info.jugadores || []).slice().sort((a, b) => a.orden - b.orden), n = jug.length, ancho = SALA.X1 - SALA.X0 - 120;
  const personajes = jug.map((j, idx) => {
    const x = SALA.X0 + 60 + (n === 1 ? ancho / 2 : ancho * idx / (n - 1)), y = oy + alto * 0.62 + (idx % 2) * 26;
    const ropa = j.yo && typeof ropaDe === 'function' ? ropaDe() : (j.ropa || {});
    return { x, y, pinta(g) {
      const bote = Math.sin(t * 3 + idx * 1.7) * 1.4;
      g.save(); g.translate(x - 34, y - 70 + bote); ARD.vestida(g, 68, 72, Object.assign({}, ropa, { mascota: null })); g.restore();
      rotulo(g, j.nombre || '', x, y - 82 + bote, 12, j.yo ? '#ffcb3d' : '#fff6ea', OL, LETRA_UI);
    } };
  });
  escenarioPinta(c, SALA_ESP.datos || SALA_ESP_VACIA, { k: Math.max(0.25, Math.round(k * 4) / 4), personajes, t });
}

// JUGAR CONTRA BOTS: no se pasea por el escenario ni se sube a ningún sitio, pero MI ESCENARIO sigue en la lista de mapas (con su foto) por si lo eliges
function salaEspBots(i, soyAnf) {
  if (!i || !i.privada || i.estado !== 'espera' || !soyAnf || SALA_ESP.codigo === i.codigo || typeof escenarioDatos !== 'function') return;
  Object.assign(SALA_ESP, { datos: escenarioDatos(), v: 0, codigo: i.codigo, mandado: '', tManda: 0 });
  try {
    mapaDeEscenario(SALA_ESP.datos);
    const cv = document.createElement('canvas'); cv.width = MINI_ANCHO; cv.height = Math.round(MINI_ANCHO * 0.62);
    const antes = TIT_ESC.clave; TIT_ESC.clave = ''; titEscFoto(cv); TIT_ESC.clave = antes;      // la misma foto que la tarjeta del título (titulo-escenario.js)
    MINIS_MAPA[MAPA_ESC.id] = cv.toDataURL('image/jpeg', 0.75);
  } catch (_) { /* sin escenario: la lista de mapas de siempre */ }
}
