// Fans Of · paquete games/rumble-clasico/paquetes/juego-3.js (construir, ADR 276): 5 archivos; la tabla de líneas va en games/rumble-clasico/paquetes/juego-3.js.lineas.json
// Fans Of · FRASES Y EMOTICONOS: lo que dices en la partida sin poder escribir (ni insultar). Solo para lucirse.
// Datos de cada juego en RETOS.armario.frases ({ t, rar, serie }) y RETOS.armario.emotes ({ name, k: personaje, ic: icono, rar, serie, anim }).
// Se ganan en los pases ({ frase: id } o { emote: id }) y se guardan en SAVE.look como los marcos (core/js/armario.js).
// Llevas puestas FR_N frases y FR_N emoticonos (SAVE.look.fPuestas y ePuestas), que se eligen en la pestaña FRASES del armario.
// Los dibujos de los emoticonos: core/js/frases-arte.js. Lo que pasa en la partida (el panel, los bocadillos, el rival) es de cada juego: games/rumble/js/22-frases.js.
'use strict';
const FR_N = 4;
const FRD = t => ((ARM() || {})[t === 'frase' ? 'frases' : 'emotes']) || {};
const fraseTipo = r => (r.frase ? ['frase', r.frase] : r.emote ? ['emote', r.emote] : [null, null]);
function fraseDef(r) { const [t, id] = fraseTipo(r); return t ? FRD(t)[id] || null : null; }
const fraseTxt = id => (FRD('frase')[id] ? tr(FRD('frase')[id].t) : '');
function fraseNombre(r) { const D = fraseDef(r); if (!D) return ''; return r.frase ? `la frase «${tr(D.t)}»` : `el emoticono ${tr(D.name)}`; }
// las puestas: siempre FR_N de cada, de las que tienes (si falta alguna, se rellena con las de serie y luego con las demás)
// quien ya cobró un nivel del pase que ahora trae frase o emoticono (antes daba oro o gemas) se lo lleva igualmente
function frasesRetro() {
  if (typeof PASES === 'undefined' || !ARM()) return 0; let n = 0;
  for (const p in PASES) { const S = pSave(p); for (const [tr, k] of [['free', 'free'], ['paid', 'paid']]) for (const i of S[k]) { const r = pReward(p, tr, i), [t, id] = fraseTipo(r); if (t && FRD(t)[id] && darLook(t, id)) n++; } }
  return n;
}
function frasesPuestas() {
  frasesRetro();
  const L = lookDe(), out = {};
  for (const [t, k, lista] of [['frase', 'fPuestas', 'frases'], ['emote', 'ePuestas', 'emotes']]) {
    const D = FRD(t), mias = L[lista].filter(id => D[id]);
    let P = (Array.isArray(L[k]) ? L[k] : []).filter((id, i, a) => mias.includes(id) && a.indexOf(id) === i);
    for (const id of mias) if (P.length < FR_N && !P.includes(id)) P.push(id);
    out[t] = L[k] = P.slice(0, FR_N);
  }
  return out;
}

/* ---------- el dibujo de cada emoticono está en core/js/frases-arte.js (pintaEmote) ---------- */
function pintaEmotes(root) { for (const cv of root.querySelectorAll('canvas[data-em]')) pintaEmote(cv, cv.dataset.em, +(cv.dataset.lw || 46)); }
// la casilla del pase
function fraseCelda(r) {
  const D = fraseDef(r); if (!D) return '';
  return r.frase ? `<span class="pr-lbl pr-fr"><small>FRASE</small><b>«${esc(tr(D.t))}»</b></span>`
    : `<canvas class="pr-mk" data-em="${r.emote}" data-lw="46" aria-hidden="true"></canvas><span class="pr-lbl"><small>EMOTICONO</small><b>${esc(D.name)}</b></span>`;
}

/* ---------- la pestaña FRASES del armario ---------- */
let frSel = null;   // { t, id }: lo que has tocado para ponértelo; ahora eliges por cuál lo cambias
function frasesTab() {
  const b = $('[data-armt="frase"]'); if (!b) return;
  const L = lookDe(), n = L.frases.filter(id => FRD('frase')[id]).length + L.emotes.filter(id => FRD('emote')[id]).length;
  b.innerHTML = `FRASES <small>${n}/${Object.keys(FRD('frase')).length + Object.keys(FRD('emote')).length}</small>`;
}
function frItem(t, id, o) {   // o: { slot, mio, on, nuevo }
  const D = FRD(t)[id], st = `style="--rc:${rarColor(D.rar)};--rd:${rarColor(D.rar, 2)}"`;
  const cls = `fr-${t === 'frase' ? 'f' : 'e'}${o.slot != null ? ' slot' : ''}${o.mio ? '' : ' lock'}${o.on ? ' on' : ''}${frSel && frSel.t === t && o.slot != null ? ' target' : ''}${frSel && frSel.t === t && frSel.id === id && o.slot == null ? ' pick' : ''} rar-${D.rar}`;
  const data = o.slot != null ? `data-frs="${t}:${o.slot}"` : `data-frp="${t}:${id}"`;
  const pie = o.slot != null ? '' : `<small>${o.on ? 'PUESTA' : o.mio ? esc(RARITY[D.rar][0]) : esc(lookOrigen(t, id))}</small>`;
  const lk = o.mio ? '' : `<span class="arm-lk">${CANDADO_SVG}</span>`;
  const nw = o.nuevo ? '<span class="arm-new ol">¡NUEVA!</span>' : '';
  return t === 'frase' ? `<button class="${cls}" ${data} ${st}>${nw}<span class="fr-txt">${esc(D.t)}</span>${pie}${lk}</button>`
    : `<button class="${cls}" ${data} ${st} aria-label="${esc(D.name)}">${nw}<canvas data-em="${id}" data-lw="${o.slot != null ? 58 : 64}" aria-hidden="true"></canvas>${o.slot != null ? '' : `<b>${esc(D.name)}</b>`}${pie}${lk}</button>`;
}
function buildFrasesArm(box) {
  const L = lookDe(), P = frasesPuestas(), nuevo = (t, id) => (L.nuevos || []).includes(t + ':' + id);
  const orden = (t, lista) => { const ks = Object.keys(FRD(t)); return ks.slice().sort((a, b) => (lista.includes(b) - lista.includes(a)) || (ks.indexOf(a) - ks.indexOf(b))); };
  const ayuda = frSel ? `Toca la ${frSel.t === 'frase' ? 'frase' : 'casilla'} de arriba que quieres cambiar. Toca otra vez para cancelar.` : 'Las que llevas puestas salen en la partida. Toca una de abajo para cambiarla por otra.';
  box.className = 'scroll-list fr-arm';
  box.innerHTML = `<div class="fr-puestas"><div class="fr-h ol">LLEVAS PUESTAS</div><div class="fr-row f">${P.frase.map((id, i) => frItem('frase', id, { slot: i, mio: true })).join('')}</div><div class="fr-row e">${P.emote.map((id, i) => frItem('emote', id, { slot: i, mio: true })).join('')}</div><p class="fr-ayuda">${ayuda}</p></div>`
    + `<div class="fr-h ol">FRASES</div><div class="fr-list">${orden('frase', L.frases).map(id => frItem('frase', id, { mio: L.frases.includes(id), on: P.frase.includes(id), nuevo: nuevo('frase', id) })).join('')}</div>`
    + `<div class="fr-h ol">EMOTICONOS</div><div class="fr-grid">${orden('emote', L.emotes).map(id => frItem('emote', id, { mio: L.emotes.includes(id), on: P.emote.includes(id), nuevo: nuevo('emote', id) })).join('')}</div>`;
  pintaEmotes(box);
  for (const b of box.querySelectorAll('[data-frp]')) b.onclick = () => {
    const [t, id] = b.dataset.frp.split(':');
    if (!tieneLook(t, id)) { play('deny'); toast(`${t === 'frase' ? '«' + tr(FRD(t)[id].t) + '»' : tr(FRD(t)[id].name)}: ${lookOrigen(t, id)}`); return; }
    if (frasesPuestas()[t].includes(id)) { play('select'); toast(t === 'frase' ? 'Ya la llevas puesta' : 'Ya lo llevas puesto'); return; }
    frSel = frSel && frSel.t === t && frSel.id === id ? null : { t, id }; play('select'); frasesRepinta();
  };
  for (const b of box.querySelectorAll('[data-frs]')) b.onclick = () => {
    const [t, i] = b.dataset.frs.split(':');
    if (!frSel || frSel.t !== t) { play('select'); toast(t === 'frase' ? 'Toca una frase de abajo para ponerla aquí' : 'Toca un emoticono de abajo para ponerlo aquí'); return; }
    const k = t === 'frase' ? 'fPuestas' : 'ePuestas', Lk = lookDe(); Lk[k] = frasesPuestas()[t].slice(); Lk[k][+i] = frSel.id;
    frSel = null; saveGame(); play('card'); frasesRepinta();
  };
}
function frasesRepinta() { const box = $('#arm-list'), y = box.scrollTop; buildFrasesArm(box); box.scrollTop = y; }
function openFrases(sel) { frSel = sel || null; openArmario('frase'); if (sel) { const b = document.querySelector(`[data-frp="${sel.t}:${sel.id}"]`); if (b) try { b.scrollIntoView({ block: 'center' }); } catch (e) { /* sin scroll */ } } }

/* ---------- al ganar una: enseñarla en grande y ofrecer ponérsela ---------- */
function frasePremioBox(r, n = 1) {
  const [t, id] = fraseTipo(r), D = fraseDef(r); if (!D) return;
  $('#cf-title').textContent = t === 'frase' ? '¡FRASE NUEVA!' : '¡EMOTICONO NUEVO!';
  const rar = `<span class="lp-rar" style="--rc:${rarColor(D.rar)}">${esc(RARITY[D.rar][0])}</span>`;
  const otros = n > 1 ? `<small>Y ${n - 1} ${n - 1 > 1 ? 'cosas más' : 'cosa más'} para tu armario.</small>` : '';
  $('#cf-body').innerHTML = t === 'frase'
    ? `<div class="lp-box fr-lp" style="--rc:${rarColor(D.rar)}"><span class="fr-bub">${esc(D.t)}</span>${rar}</div>${otros}`
    : `<div class="lp-box" style="--rc:${rarColor(D.rar)}"><canvas data-em="${id}" data-lw="132" aria-hidden="true"></canvas><b class="ol">${esc(D.name)}</b>${rar}</div>${otros}`;
  pintaEmotes($('#cf-body'));
  $('#cf-btns').innerHTML = '<button class="btn-ghost ol btn-ok" id="cf-ok">¡PONÉRMELA!</button><button class="btn-ghost ol" id="cf-no">LUEGO</button>';
  $('#scr-confirm').hidden = false; play('levelup');
  const close = () => { $('#scr-confirm').hidden = true; };
  $('#cf-no').onclick = () => { play('select'); close(); };
  $('#cf-ok').onclick = () => { play('select'); close(); openFrases({ t, id }); };
}
if (ARM() && $('[data-armt="frase"]')) $('[data-armt="frase"]').addEventListener('click', () => { frSel = null; });

;
// Fans Of · FRASES Y EMOTICONOS (2/2): los dibujos de los emoticonos. Cada uno es su personaje y un adorno hecho a mano,
// con el contorno grueso y los colores planos del resto del juego (nada de emojis del móvil).
// EMO_FX[id] = { tras(c, t), delante(c, t) }: se dibujan en un lienzo de 100 x 100 (el personaje tiene los pies en y = 97 y el centro en x = 44).
// t: segundos desde que sale (0 en los menús); los que tienen anim: true en sus datos se mueven en la partida.
'use strict';
const EMO_OL = 2.6;
function emoGota(c, x, y, s, col = '#7fd3ff') { shape(c, k => { k.moveTo(x, y - s * 1.5); k.bezierCurveTo(x + s, y - s * 0.3, x + s, y + s, x, y + s); k.bezierCurveTo(x - s, y + s, x - s, y - s * 0.3, x, y - s * 1.5); }, col, EMO_OL * 0.8); dot(c, x - s * 0.3, y, s * 0.28, 'rgba(255,255,255,.75)'); }
function emoChispa(c, x, y, s, col = '#fff6c8') { shape(c, k => { k.moveTo(x, y - s); k.quadraticCurveTo(x, y, x + s, y); k.quadraticCurveTo(x, y, x, y + s); k.quadraticCurveTo(x, y, x - s, y); k.quadraticCurveTo(x, y, x, y - s); }, col, EMO_OL * 0.7); }
function emoTexto(c, t, x, y, size, col, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); otxt(c, t, 0, 0, size, col); c.restore(); }
function emoBillete(c, x, y, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  shape(c, rr(-11, -6, 22, 12, 2.5), '#7be04a', EMO_OL * 0.8); shape(c, rr(-7.5, -3.5, 15, 7, 1.5), '#4fae2f', 0);
  otxt(c, '$', 0, 0.6, 8, '#d6ffc2'); c.restore();
}
const EMO_FX = {
  risa: { delante(c) { emoTexto(c, 'JA', 80, 20, 22, '#ffe14d', -0.22); emoTexto(c, 'JA', 88, 44, 15, '#ffcb3d', 0.15); emoGota(c, 16, 30, 4); emoGota(c, 71, 62, 3.4); } },
  llanto: {
    tras(c) { shape(c, el(44, 95, 38, 6), '#7fd3ff', EMO_OL * 0.8); dot(c, 30, 94, 3, 'rgba(255,255,255,.6)'); },
    delante(c) { emoGota(c, 14, 36, 5); emoGota(c, 78, 32, 5.5); emoGota(c, 9, 62, 3.6); emoGota(c, 86, 58, 3.8); emoTexto(c, 'BUAA', 74, 11, 13, '#bfe6ff', 0.1); },
  },
  guino: { delante(c) { shape(c, k => heartPath(k, 80, 20, 11), '#ff5fa8', EMO_OL); dot(c, 75, 14, 2.6, 'rgba(255,255,255,.7)'); emoChispa(c, 64, 8, 5); emoChispa(c, 93, 40, 4.5); } },
  rezo: {
    tras(c) { c.save(); c.globalAlpha = 0.5; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.32; shape(c, poly(44, 40, 44 + Math.cos(a - 0.08) * 70, 40 + Math.sin(a - 0.08) * 70, 44 + Math.cos(a + 0.08) * 70, 40 + Math.sin(a + 0.08) * 70), '#fff1a8', 0); } c.restore(); },
    delante(c) { c.beginPath(); c.ellipse(44, 7, 17, 4.6, 0, 0, Math.PI * 2); c.lineWidth = 7.5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 3.8; c.strokeStyle = '#ffcb3d'; c.stroke(); emoChispa(c, 14, 18, 4.5); emoChispa(c, 80, 26, 5); },
  },
  boom: {
    tras(c) { shape(c, k => starPath(k, 46, 52, 48, 32, 11), '#ff7a1a', EMO_OL); shape(c, k => starPath(k, 46, 52, 32, 21, 11), '#ffd23d', 0); },
    delante(c) { emoTexto(c, '¡BUM!', 74, 14, 19, '#ff5a4f', -0.15); },
  },
  muu: { delante(c) { shape(c, k => { rrPath(k, 50, 2, 48, 26, 9); k.moveTo(60, 27); k.lineTo(54, 38); k.lineTo(70, 27); }, '#fff6ea', EMO_OL); otxt(c, 'MUUU', 74, 15.5, 14, '#ff8fc7'); } },
  basura: {
    delante(c) {
      shape(c, poly(66, 64, 94, 64, 91, 96, 69, 96), '#9aa3ad', EMO_OL); for (const x of [74, 80, 86]) line(c, [x, 69, x - 0.4, 91], 'rgba(32,16,44,.45)', 1.6);
      c.save(); c.translate(81, 52); c.rotate(-0.45); shape(c, rr(-16, -3, 32, 6, 2), '#c3cad1', EMO_OL); shape(c, rr(-4, -7, 8, 4, 1.5), '#c3cad1', EMO_OL * 0.8); c.restore();
      for (const [x, y] of [[70, 34], [90, 30], [62, 46]]) { dot(c, x, y, 2.4, OL); c.beginPath(); c.ellipse(x - 2, y - 3, 2.6, 1.6, -0.5, 0, Math.PI * 2); c.ellipse(x + 2, y - 3, 2.6, 1.6, 0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); }
    },
  },
  directo: {
    delante(c, t) {
      shape(c, rr(48, 3, 50, 18, 9), '#ff3b4f', EMO_OL);
      dot(c, 58, 12, 4, Math.floor(t * 2) % 2 ? '#ff9aa5' : '#fff'); otxt(c, 'EN VIVO', 79, 12.6, 10.5, '#fff');
    },
  },
  calavera: {
    tras(c) { for (const r of [0.75, -0.75]) { c.save(); c.translate(80, 26); c.rotate(r); shape(c, rr(-17, -3, 34, 6, 3), '#fff6ea', EMO_OL * 0.8); for (const x of [-17, 17]) { shape(c, el(x, -3, 3.4, 3.4), '#fff6ea', EMO_OL * 0.8); shape(c, el(x, 3, 3.4, 3.4), '#fff6ea', EMO_OL * 0.8); } c.restore(); } },
    delante(c) {
      shape(c, k => { k.arc(80, 22, 13, Math.PI * 0.85, Math.PI * 2.15); k.lineTo(88, 38); k.lineTo(72, 38); k.closePath(); }, '#fff6ea', EMO_OL);
      shape(c, el(74.5, 23, 4, 4.6), OL, 0); shape(c, el(85.5, 23, 4, 4.6), OL, 0); shape(c, poly(80, 28, 78, 32, 82, 32), OL, 0);
      for (const x of [76, 80, 84]) line(c, [x, 34, x, 38], OL, 1.6);
    },
  },
  heroe: {
    tras(c) { for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; shape(c, poly(44, 50, 44 + Math.cos(a - 0.12) * 60, 50 + Math.sin(a - 0.12) * 60, 44 + Math.cos(a + 0.12) * 60, 50 + Math.sin(a + 0.12) * 60), i % 2 ? '#ffe680' : '#ffcb3d', 0); } shape(c, el(44, 50, 26, 26), 'rgba(255,246,200,.85)', 0); },
    delante(c) { emoChispa(c, 12, 16, 5.5); emoChispa(c, 84, 22, 6); emoChispa(c, 90, 70, 4); },
  },
  billetes: {
    tras(c) { shape(c, el(44, 94, 30, 5), '#4fae2f', EMO_OL * 0.8); },
    delante(c, t) {
      const B = [[10, 0, 0.4], [30, 30, -0.5], [58, 12, 0.7], [80, 44, -0.3], [92, 4, 0.9], [20, 62, 0.2], [70, 74, -0.8]];
      for (const [x, y0, r] of B) { const y = ((y0 + t * 38) % 110) - 6; emoBillete(c, x + Math.sin(t * 3 + x) * 4, y, r + Math.sin(t * 4 + y0) * 0.4); }
    },
  },
  sofa: {
    tras(c) {
      shape(c, rr(4, 44, 92, 34, 12), '#c2410c', EMO_OL); shape(c, rr(0, 58, 20, 36, 8), '#ea580c', EMO_OL); shape(c, rr(80, 58, 20, 36, 8), '#ea580c', EMO_OL);
      shape(c, rr(14, 72, 72, 20, 6), '#f97316', EMO_OL); line(c, [50, 74, 50, 90], 'rgba(32,16,44,.35)', 1.8);
    },
    delante(c) { emoTexto(c, 'Z', 80, 18, 14, '#bfe6ff', -0.2); emoTexto(c, 'Z', 90, 6, 10, '#bfe6ff', -0.2); },
  },
  trofeo: {
    delante(c) {
      for (const s of [-1, 1]) { c.beginPath(); c.arc(80 + s * 12, 58, 6, s < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, s < 0 ? Math.PI * 1.5 : Math.PI * 0.5, s > 0); c.lineWidth = 6.5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ffcb3d'; c.stroke(); }
      shape(c, k => { k.moveTo(68, 48); k.lineTo(92, 48); k.quadraticCurveTo(92, 72, 80, 74); k.quadraticCurveTo(68, 72, 68, 48); k.closePath(); }, '#ffcb3d', EMO_OL);
      shape(c, rr(77, 73, 6, 10, 1), '#e09a12', EMO_OL * 0.8); shape(c, rr(70, 82, 20, 8, 2), '#8b5a2b', EMO_OL);
      shape(c, k => starPath(k, 80, 58, 6, 2.8), '#fff6c8', 0);
      for (const [x, y, col] of [[64, 30, '#ff5fa8'], [94, 34, '#63cfe0'], [70, 18, '#7be04a']]) shape(c, rr(x, y, 4, 7, 1), col, 1.2);
    },
  },
  robot: {
    tras(c) { for (const [x1, y1, x2, y2] of [[8, 30, 22, 30], [22, 30, 22, 50], [72, 60, 92, 60], [92, 60, 92, 80]]) { line(c, [x1, y1, x2, y2], OL, 4.2); line(c, [x1, y1, x2, y2], '#3fe0d0', 2); } dot(c, 22, 50, 3, '#3fe0d0'); dot(c, 92, 80, 3, '#3fe0d0'); },
    delante(c) { emoTexto(c, 'BIP', 80, 13, 16, '#3fe0d0', -0.12); emoTexto(c, 'BUP', 88, 34, 12, '#ff5fa8', 0.12); },
  },
  hacha: {
    tras(c) { for (const [y, l] of [[30, 26], [46, 34], [62, 24], [78, 30]]) line(c, [2, y, 2 + l, y], 'rgba(255,255,255,.7)', 3.2); },
    delante(c) { emoTexto(c, '¡AAAH!', 72, 14, 15, '#ff5a4f', -0.12); },
  },
  estrella: {
    tras(c, t) { c.save(); c.globalAlpha = 0.42 + Math.sin(t * 5) * 0.1; shape(c, poly(36, -4, 52, -4, 92, 100, -4, 100), '#fff1a8', 0); c.restore(); shape(c, el(44, 95, 36, 5), 'rgba(255,241,168,.85)', 0); },
    delante(c, t) {
      emoTexto(c, '¡ACCIÓN!', 74, 12, 14, '#ffcb3d', -0.1);
      for (const [x, y, s] of [[10, 30, 6], [86, 42, 7], [16, 70, 4.5], [90, 78, 5]]) { const k = 1 + Math.sin(t * 6 + x) * 0.25; shape(c, p => starPath(p, x, y, s * k, s * 0.45 * k), '#ffe14d', EMO_OL * 0.7); }
    },
  },
};
// el dibujo entero en un lienzo de LW x LW (t: para los que se mueven)
function pintaEmote(cv, id, LW, t = 0) {
  const D = FRD('emote')[id]; if (!D) return;
  const R2 = 3; if (cv.width !== LW * R2) { cv.width = LW * R2; cv.height = LW * R2; }
  const c = cv.getContext('2d'); c.setTransform(R2, 0, 0, R2, 0, 0); c.clearRect(0, 0, LW, LW); c.scale(LW / 100, LW / 100); c.lineJoin = 'round'; c.lineCap = 'round';
  const FX = EMO_FX[id] || {};
  if (FX.tras) { c.save(); c.beginPath(); c.arc(50, 50, 50, 0, Math.PI * 2); c.clip(); FX.tras(c, t); c.restore(); }   // lo de detrás, dentro de un círculo: sin esquinas
  const f = (typeof ART_FIT !== 'undefined' && ART_FIT[D.k]) || [0, 0.92];
  c.fillStyle = 'rgba(20,10,30,.22)'; c.beginPath(); c.ellipse(44, 96, 26, 4.5, 0, 0, Math.PI * 2); c.fill();
  try { drawVector(c, D.k, 44 + f[0] * 100, 97, 84 * f[1], 1); } catch (e) { /* sin dibujo */ }
  if (FX.delante) { c.save(); c.lineJoin = 'round'; FX.delante(c, t); c.restore(); }
}

;
// Fans Of · TIENDA DE GEMAS (reglas): lo que se compra con la moneda comprada, a precio fijo y sin azar (ADR 050, docs/core/TIENDA-GEMAS.md).
// Puro: sin reloj, azar, SAVE ni DOM; quien llama pasa el día de hoy, el saldo y lo que ya tiene. El servidor hace las mismas cuentas
// (servidor/112-tienda-gemas.sql) y es quien cobra: esto solo sirve para pintar la tienda y no mandar compras que no pueden salir.
// T es AJUSTES.tiendaFija del juego: { articulos: { id: { tipo, precio, … } }, escaparate: { inicio, n, q, precios: { rar: gemas }, lista: [{ k, id }] } }.
'use strict';
const TIENDA_FIJA = {};
TIENDA_FIJA.reglas = (() => {
  const ok = valor => ({ ok: true, valor }), error = e => ({ ok: false, error: e });
  const SEMANA = 7 * 86400000;
  const dia = s => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(s + 'T00:00:00Z') : NaN);
  // la semana del escaparate: semanas enteras desde el lunes `inicio` hasta `hoy` (los dos 'AAAA-MM-DD', día de Madrid); null si aún no ha empezado
  function semana(inicio, hoy) { const a = dia(inicio), b = dia(hoy); return a >= 0 && b >= a ? Math.floor((b - a) / SEMANA) : null; }
  // lo que hay en el escaparate la semana k: la lista se recorre en orden, n cada semana, y vuelve a empezar
  function escaparate(E, k) {
    const L = (E && Array.isArray(E.lista) && E.lista) || [];
    if (!L.length || !Number.isInteger(k) || k < 0) return [];
    const n = Math.min(E.n || 3, L.length);
    return Array.from({ length: n }, (_, i) => L[(k * n + i) % L.length]);
  }
  // la clave con la que el servidor apunta la compra (tabla reclamos): para siempre, o una vez por semana y objeto en el escaparate
  const clave = (id, k) => (k == null ? 'fijo:' + id : 'esc:' + k + ':' + id);
  const idEsc = x => 'esc:' + x.k + ':' + x.id;   // el id de un hueco del escaparate en la tienda
  // el artículo que se quiere comprar, con su precio y su clave; c.hoy y c.rareza(k, id) solo hacen falta en el escaparate
  function busca(T, id, c) {
    if (!T || typeof id !== 'string') return error('no_existe');
    if (!id.startsWith('esc:')) {
      const a = T.articulos && T.articulos[id];
      return a && a.precio > 0 ? ok({ articulo: a, precio: a.precio, clave: clave(id), semana: null }) : error('no_existe');
    }
    const E = T.escaparate, k = semana(E && E.inicio, c.hoy);
    const a = escaparate(E, k).find(x => idEsc(x) === id);
    if (!a) return error('no_esta');
    const precio = E.precios && E.precios[c.rareza(a.k, a.id)];
    return precio > 0 ? ok({ articulo: a, precio, clave: clave(a.k + ':' + a.id, k), semana: k }) : error('no_existe');
  }
  // ¿se puede comprar? c: { gemas, tiene(clave), hoy, rareza(k, id) }. Errores con nombre: no_existe, no_esta, ya_lo_tienes, agotado, faltan_gemas
  function comprar(T, id, c) {
    const r = busca(T, id, c); if (!r.ok) return r;
    if (c.tiene(r.valor.clave)) return error(r.valor.semana == null ? 'ya_lo_tienes' : 'agotado');
    if (!(c.gemas >= r.valor.precio)) return error('faltan_gemas');
    return r;
  }
  return { semana, escaparate, clave, idEsc, busca, comprar };
})();
if (typeof module !== 'undefined') module.exports = TIENDA_FIJA;

;
// Fans Of · TIENDA DE GEMAS: las pestañas Cosméticos, Ventajas y Escaparate de la tienda, a precio fijo en gemas y sin azar (ADR 050, docs/core/TIENDA-GEMAS.md).
// Las reglas están en tienda-fija-reglas.js. Cobra el servidor (comprar_fijo, servidor/112-tienda-gemas.sql); aquí se pinta y se entrega lo comprado.
// Un juego la usa poniendo AJUSTES.tiendaFija y cargando los dos archivos después de armario.js y frases.js. Tras el grifo 'tienda-gemas' (cerrado sin fila).
// Lo comprado queda en SAVE.fijos (las claves de reclamos del servidor). Lo que da cada tipo de artículo está en TIENDA_FIJA.entregas[tipo]:
// marco, titulo y frases vienen de serie; un juego añade los suyos (un aspecto, una ventaja) con TIENDA_FIJA.entregas.mio = articulo => {…}.
'use strict';
Object.assign(TIENDA_FIJA, (() => {
  const tr = (t, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(t, d) : t.replace(/\{(\w+)\}/g, (m, k) => (d && k in d ? d[k] : m)));
  const T = () => (typeof AJUSTES !== 'undefined' && AJUSTES.tiendaFija) || null;
  const activa = () => !!T() && NUCLEO.grifo('tienda-gemas', 'Tienda de gemas: cosméticos, ventajas y escaparate de objetos fijos (ADR 050)', false);
  const claves = () => (Array.isArray(SAVE.fijos) ? SAVE.fijos : (SAVE.fijos = []));
  const tiene = c => claves().includes(c);
  const hoy = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });   // 'AAAA-MM-DD' en Madrid
  const rareza = (k, id) => ((typeof CATALOGO !== 'undefined' && CATALOGO[k] && CATALOGO[k][id]) || {}).rar;
  const ctx = () => ({ gemas: SAVE.gems || 0, tiene, hoy: hoy(), rareza });
  const GEMA = () => (typeof GEM_SVG !== 'undefined' ? GEM_SVG : '');
  const ERRORES = { ya_lo_tienes: 'Ya es tuyo', agotado: 'Agotado esta semana: vuelve el lunes', no_esta: 'Eso ya no está en el escaparate', no_existe: 'Eso no está a la venta' };
  const errorTexto = e => { const m = String((e && e.message) || e); const k = Object.keys(ERRORES).find(x => m.includes(x)); return k ? tr(ERRORES[k]) : tr(ECO.errorTexto(e)); };

  // lo que da cada tipo; la clave ya está apuntada cuando se llama
  const entregas = {
    marco: a => { if (typeof darLook === 'function') darLook('marco', a.id); },
    titulo: a => { if (typeof darLook === 'function') darLook('titulo', a.id); },
    frases: a => { if (typeof darLook !== 'function') return; for (const f of a.frases || []) darLook('frase', f); for (const e of a.emotes || []) darLook('emote', e); },
  };
  function apunta(clave, a) {
    if (!tiene(clave)) claves().push(clave);
    const f = a && a.tipo && entregas[a.tipo]; if (f) f(a);
  }
  // la copia del escaparate: la crea el servidor (objeto) o, sin cuenta, aquí con la calidad fija de AJUSTES.tiendaFija.escaparate.q
  function meteCopia(a, objeto) {
    if (objeto && objeto.u) { if (!SAVE.inv.some(x => x.u === objeto.u)) SAVE.inv.push({ u: objeto.u, k: objeto.k, id: objeto.id, q: objeto.q }); return; }
    const D = (a.k === 'ab' ? ABILITIES : ITEMS)[a.id], n = Math.max(1, ((D && D.st) || []).length);
    addCopy(a.k, a.id, Array.from({ length: n }, () => T().escaparate.q));
  }
  async function cobra(id, v) {
    let r = null;
    if (ECO.servidor('tienda')) r = await ECO.pedir('comprar_fijo', { p_articulo: id });
    else ECO.gastar('tienda-gemas', { gems: v.precio }, { tipo: 'tienda-gemas', articulo: id });
    if (v.semana != null) meteCopia(v.articulo, r && r.objeto);
    apunta(v.clave, v.articulo);
  }
  function compra(id) {
    const r = TIENDA_FIJA.reglas.comprar(T(), id, ctx());
    if (!r.ok) { play('deny'); toast(r.error === 'faltan_gemas' ? tr('Te faltan gemas') : tr(ERRORES[r.error] || 'Eso no está a la venta')); return; }
    const v = r.valor;
    confirmBox(tr('¿COMPRAR?'), `${esc(nombre(v.articulo))}<span class="big">${GEMA()} ${fmt(v.precio)}</span><small>${tr('Precio fijo y sin azar: te llevas justo esto.')}</small>`, tr('COMPRAR'), async () => {
      try { await cobra(id, v); } catch (e) { play('deny'); toast(errorTexto(e)); return; }
      saveGame(); play('win'); updateWallets(); buildShop(); toast(tr('{n}: ¡ya es tuyo!', { n: nombre(v.articulo) }), true);
    });
  }

  // ---- pintar ----
  function nombre(a) {
    if (a.k) return tr(((CATALOGO[a.k] || {})[a.id] || {}).name || a.id);
    if (a.tipo === 'marco') return tr((marcoDef(a.id) || {}).name || a.id);
    return tr(a.name || a.id);
  }
  const boton = (id, precio, mio, ya = 'TUYO') => (mio ? `<button class="btn-price" disabled>${tr(ya)}</button>`
    : `<button class="btn-price" data-fijo="${esc(id)}">${GEMA()} ${fmt(precio)}</button>`);
  function muestra(a) {
    if (a.tipo === 'marco') return lookCanvas({ marco: a.id }, 64);
    if (a.tipo === 'frases') return `<span class="fija-frases">${(a.frases || []).map(f => `<b>«${esc(tr(((ARM().frases || {})[f] || {}).t || f))}»</b>`).join('')}</span>`;
    return `<span class="fija-ic ol">${esc(a.ic || '?')}</span>`;
  }
  function tarjeta(id, a) {
    const R = RARITY[a.rar] || RARITY.basic;
    return `<div class="fija-card${a.tipo === 'frases' ? ' ancha' : ''}" style="--rc:${R[2]}"><div class="fija-ver">${muestra(a)}</div>`
      + `<span class="fija-rar" style="background:${R[1]}">${tr(R[0])}</span><b class="fija-nm ol">${esc(nombre(a))}</b>`
      + (a.nota ? `<span class="fija-nota">${esc(tr(a.nota))}</span>` : '') + boton(id, a.precio, tiene(TIENDA_FIJA.reglas.clave(id))) + '</div>';
  }
  function seccion(sec) {
    const A = T().articulos || {}, grupos = {};
    for (const id in A) if (A[id].sec === sec && (!A[id].flag || NUCLEO.flag(A[id].flag))) (grupos[A[id].grupo] = grupos[A[id].grupo] || []).push(id);
    return Object.keys(grupos).map(g => `<h3 class="fija-sec ol">${esc(tr(g))}</h3><div class="fija-grid">${grupos[g].map(id => tarjeta(id, A[id])).join('')}</div>`).join('');
  }
  function escaparateHtml() {
    const E = T().escaparate, d = hoy(), k = TIENDA_FIJA.reglas.semana(E.inicio, d), L = TIENDA_FIJA.reglas.escaparate(E, k);
    const fila = x => { const id = TIENDA_FIJA.reglas.idEsc(x), rar = rareza(x.k, x.id), R = RARITY[rar] || RARITY.basic, Q = (typeof QTIERS !== 'undefined' && QTIERS.find(q => E.q >= q.lo && E.q <= q.hi)) || null;
      return `<div class="fija-fila" style="--rc:${R[2]}"><span class="bib-ic"${miniFondo(rar)}>${miniIcono(x.k, x.id)}</span><div><b class="fija-nm ol">${esc(nombre(x))}</b>`
        + `<span class="fija-rar" style="background:${R[1]}">${tr(R[0])}</span>${Q ? ` <span class="fija-q">${esc(tr(Q.name))} · ${'★'.repeat(Q.st)}${'☆'.repeat(5 - Q.st)}</span>` : ''}<span class="fija-nota">${tr('1 por semana')}</span></div>`
        + boton(id, E.precios[rar], tiene(TIENDA_FIJA.reglas.clave(x.k + ':' + x.id, k)), 'AGOTADO') + '</div>'; };
    return `<div class="fija-banner"><div><b class="ol">${tr('EXCEDENTES DEL ALMACÉN')}</b><span>${tr('Lo que sobró de la última reestructuración. Cambia cada lunes.')}</span></div></div>`
      + (L.length ? L.map(fila).join('') : `<p class="small-print">${tr('El escaparate abre pronto.')}</p>`)
      + `<p class="small-print">${tr('La calidad ya viene fijada: te llevas justo la copia que ves, sin tirar dados. Nunca hay legendarias ni copias CEO: esas solo salen jugando.')}</p>`;
  }
  const NOTAS = {
    cosmeticos: 'Precio fijo y sin sorpresas: ves exactamente lo que compras. Solo cambia cómo te ven, no lo fuerte que eres.',
    ventajas: 'Comodidades para tu oficina, no poder: nada de esto te hace ganar más en la Arena. Se compran una vez y son para siempre.',
  };
  function pinta(caja, sec) {
    caja.innerHTML = (NOTAS[sec] ? `<p class="shop-note fija-intro">${tr(NOTAS[sec])}</p>` : '') + (sec === 'escaparate' ? escaparateHtml() : seccion(sec));
    if (typeof pintaLooks === 'function') pintaLooks(caja);
    caja.querySelectorAll('[data-fijo]').forEach(b => { b.onclick = () => { play('select'); compra(b.dataset.fijo); }; });
  }
  for (const [sec, n] of [['cosmeticos', 'Cosméticos'], ['ventajas', 'Ventajas'], ['escaparate', 'Escaparate']])
    TIENDA_SECCIONES.registra(sec, { nombre: n, activa: () => activa() && (sec === 'escaparate' ? !!T().escaparate : Object.values(T().articulos || {}).some(a => a.sec === sec)), pinta: c => pinta(c, sec) });
  // al restaurar desde el servidor (core/js/sistema/pagos.js): lo comprado con gemas que falte en este aparato
  hook('derechos', lista => { const A = (T() && T().articulos) || {}; for (const c of lista) if (/^fijo:/.test(c) && !tiene(c)) apunta(c, A[c.slice(5)]); });
  return { activa, tiene, compra, entregas };
})());

;
// Fans of Rumble · Lo que sale al volver al menú, velocidad x2, pack de bienvenida y partida guiada (los logros y el premio diario son comunes: core/js/retos.js)
'use strict';
/* =========================================================
   v0.9.11: logros, premio diario, novedades, velocidad x2, partida guiada e instalar como app
   ========================================================= */
// ---- logros: el sistema es común (core/js/retos.js) y los de este juego están en js/retos.js. Aquí queda solo lo de las partidas guardadas antiguas
const ACH_OLD = {};   // ids de la 0.9.13 → [familia, nivel]
for (const f of ACHF) for (const g in f.al) ACH_OLD[f.al[g]] = [f, f.goals.indexOf(+g)];
function achInit() {   // los logros de la 0.9.13 (una lista de ids) pasan al formato nuevo sin perder lo cobrado
  SAVE.achC = SAVE.achC || {}; SAVE.achR = SAVE.achR || {}; if (SAVE.achV === 2) return;
  for (const id of SAVE.achDone || []) { const r = ACH_OLD[id]; if (r && r[1] >= 0) { SAVE.achC[r[0].id] = (SAVE.achC[r[0].id] || 0) | (1 << r[1]); SAVE.achR[r[0].id] = (SAVE.achR[r[0].id] || 0) | (1 << r[1]); } }
  for (const id of SAVE.achSeen || []) { const r = ACH_OLD[id]; if (r && r[1] >= 0) SAVE.achR[r[0].id] = (SAVE.achR[r[0].id] || 0) | (1 << r[1]); }
  SAVE.achV = 2;
}
// ---- novedades: la ventana y el aviso de versión nueva son comunes (core/js/novedades.js); la lista de este juego está en js/novedades.js
// al volver al menú principal: primero las novedades y luego el premio diario (nunca durante la partida guiada)
function titlePopups() {
  if (!SAVE.tut.done || G.autoplay || $('#scr-title').hidden || !$('#scr-news').hidden || !$('#scr-login').hidden || !$('#scr-name').hidden) return;
  if (!SAVE.name) { if ($('#scr-name').hidden) openName(true); return; }   // v0.9.26: los que ya jugaban también eligen nombre
  if (novedadesPendientes()) { openNews(); return; }
  if (loginState().ready) openLogin();
}
// ---- velocidad x2 (se guarda; en la partida guiada siempre va a x1)
function applySpeed() {
  const fija = G.tutMatch || PVP.on || G.mode === 'pvp', on = !!SAVE.speed2 && !fija, b = $('#btn-speed'); G.timeScale = on ? 2 : 1;   // en PvP siempre x1: las dos partidas tienen que ir al mismo paso
  b.hidden = !!fija; b.setAttribute('aria-pressed', String(on)); $('#speed-txt').textContent = on ? 'x2' : 'x1';
  b.setAttribute('aria-label', on ? 'Velocidad x2. Pulsa para volver a la normal' : 'Velocidad normal. Pulsa para ir el doble de rápido');
}
$('#btn-speed').addEventListener('click', () => { if (G.tutMatch || PVP.on) return; SAVE.speed2 = !SAVE.speed2; if (SAVE.speed2) stat('speed2', 1); saveGame(); applySpeed(); play('select'); toast(SAVE.speed2 ? 'Velocidad x2: todo va el doble de rápido' : 'Velocidad normal', true); });
// ---- pack de bienvenida. Con las dos monedas (PLAN-MONEDAS.md) es un producto de pago: solo gemas (el oro pasa a gemas al precio del cambio,
// el servidor hace lo mismo) y un objeto épico fijo, sin azar.
const starterPool = () => Object.keys(ITEMS).filter(k => ITEMS[k].rar === 'epic' && !ITEMS[k].pass && enCatalogo(ITEMS, k));
function starterPack() { const P = SHOP.starter; if (!MONEDAS.activo()) return P; const c = MONEDAS.conf(); return { gems: P.gems + Math.floor(P.gold / c.cambio), gold: 0, eur: P.eur }; }
function buyStarter(r) {
  if (SAVE.starter) return;
  const P = starterPack(), pool = starterPool();
  SAVE.starter = true;
  let it;
  if (r && r.real) it = r.objeto && SAVE.inv.find(x => x.u === r.objeto.u);   // la app de Android: Google cobró y el servidor ya dio las gemas y el objeto (servidor/90, rumble_bienvenida)
  else {
    ECO.ganar('bienvenida', { gold: P.gold, gems: P.gems });
    // con las dos monedas nada de azar en un producto de pago: siempre el mismo objeto (el primero de los épicos) y la misma calidad (Excelente); si no, como antes
    it = MONEDAS.activo() ? addCopy('eq', pool[0], Array.from({ length: Math.max(1, ITEMS[pool[0]].st.length) }, () => PASS_Q)) : newCopy('eq', pick(pool), 3);
    const clv = ECO.ganar('objeto', {}, { tipo: 'objeto', regalo: 'starter', id: it.id, q: it.q }); if (clv) it.pend = clv;
  }
  saveGame(); play('win'); updateWallets(); buildShop(); toast('¡Pack de bienvenida! Microblizz te da las gracias', true);
  if (it) setTimeout(() => openItem(it.u), 450);
}
// ---- partida guiada. Pasos: 0 = ganar una partida · 1 = ponerle una habilidad a una carta · 2 = girar el gashapón
// v0.9.91: 3 = girar la máquina de cartas · 4 = meter la carta nueva en el mazo · 5 = misiones · 6 = horas extra · 7 = opciones
const COACH_WHO = 'LOLA · DESPEDIDA POR MICROBLIZZ';
const TUT_FIN = 8;   // el paso que queda apuntado al acabar
function curScreen() { let top = null; for (const sc of document.querySelectorAll('.screen')) if (!sc.hidden && (!top || sc.classList.contains('modal'))) top = sc; return top ? top.id : ''; }
// una carta del gashapón que ya tienes y no está en tu mazo (la que se mete en el paso 4)
function tutCartaNueva() {
  for (const f of FACTION_ORDER.filter(isUnlocked)) { const F = FACTIONS[f], d = deckOf(f); for (const k of (F.gacha || [])) if (ownsCard(k) && !d.includes(k)) return { f, k }; }
  return null;
}
function tutStep(n) {
  const T = SAVE.tut; if (T.done || T.step >= n) return;
  T.step = n;
  if (n === 1) {
    if (!SAVE.tutGift.cafe) { SAVE.tutGift.cafe = 1; { const c = addCopy('ab', 'cafeina', [0.75]), clv = ECO.ganar('objeto', {}, { tipo: 'objeto', regalo: 'cafe' }); if (clv) c.pend = clv; T.cafeU = c.u; } G.tutJust = true; }
    if (!SAVE.inv.some(x => x.k === 'ab')) { tutStep(2); return; }
  }
  if (n === 2 && !SAVE.tutGift.tix) { SAVE.tutGift.tix = 1; ECO.ganar('tutorial', { tickets: 3 }); G.tutJust2 = true; updateWallets(); }
  if (n === 3 && !(SAVE.tickets > 0)) { tutStep(tutCartaNueva() ? 4 : 5); return; }   // sin tiradas gratis no se manda a gastar gemas
  if (n === 4) { const c = tutCartaNueva(); if (!c) { tutStep(5); return; } T.carta = c; }
  saveGame();
}
function tutFinish() {
  const T = SAVE.tut; if (T.done) return;
  T.done = true; T.step = TUT_FIN; delete T.sawG; delete T.carta; if (SAVE.seenVer !== NEWS_VER) SAVE.seenVer = NEWS_VER;
  G.tutMatch = false; saveGame(); tutTick(); setTimeout(titlePopups, 60);
}
function tutSkip() { play('select'); tutFinish(); $('#tut').hidden = true; $('#tut-tip').hidden = true; toast('Tutorial saltado. Puedes repetirlo en Opciones', true); }
function tutDone() { play('levelup'); tutFinish(); toast('¡Tutorial completado! Ya sabes lo básico. ¡A por Microblizz!', true); }
const tutBack = sc => ({ sel: `#${sc} .back`, text: 'Vuelve al menú con la flecha.' });
function tutWant() {
  const T = SAVE.tut; if (!T || T.done || G.autoplay) return null;
  const sc = curScreen();
  if (T.step === 0) {
    if (sc === 'scr-title') return { sel: '#btn-camp', text: `¡Encantada, <b>${esc(pname())}</b>! Microblizz, una empresa millonaria, compró el estudio donde yo trabajaba, nos despidió a todos y ahora quiere cerrar tus juegos favoritos. ¡Vamos a impedirlo! Toca <b>CAMPAÑA</b>.` };
    if (sc === 'scr-camp') return { sel: '[data-lv="1-1"]', text: 'Empieza por el primer nivel: <b>La compra</b>.' };
    if (sc === 'scr-prep') return { sel: '#btn-play', text: 'Aquí eliges con qué facción juegas. Por ahora tienes a los <b>Animales Locos</b>. Toca <b>JUGAR</b>.' };
    if (sc === 'scr-end') return { sel: '#btn-again', text: `¡Casi! Esta vez ha ganado Microblizz. Toca <b>${$('#btn-again').textContent}</b> y vuelve a intentarlo.` };
    return null;
  }
  if (T.step === 1) {
    if (sc === 'scr-end') return { sel: '#btn-menu', text: G.tutJust ? `¡Victoria, ${esc(pname())}!` + ' Te regalo una habilidad: <b>Cafeína</b>, que hace que una carta corra más. Toca <b>MENÚ</b> y vamos a ponérsela.' : 'Toca <b>MENÚ</b> y vamos a ponerle una habilidad a una carta.' };
    if (sc === 'scr-camp') return { sel: '#scr-camp .back', text: 'Vuelve al menú principal con la flecha.' };
    if (sc === 'scr-title') return { sel: '#btn-coll', text: 'Toca <b>COLECCIÓN</b>: ahí están tus cartas y lo que llevan puesto.' };
    if (sc === 'scr-coll') return { sel: '#coll-list [data-ab]', text: 'Cada carta tiene una <b>ranura de HABILIDAD</b>. Toca la de tu líder.' };
    if (sc === 'scr-pick') { const cafe = T.cafeU && invGet(T.cafeU); return { sel: cafe ? `#pick-list .pick-opt[data-id="${T.cafeU}"]` : '#pick-list .pick-opt[data-id]:not([data-id=""])', text: cafe ? 'Elige <b>Cafeína</b>.' : 'Elige una habilidad.' }; }
    return null;
  }
  if (T.step === 2) {
    const done = G.tutJust2 ? '¡Hecho! Tu carta ya lleva su habilidad. Y te regalo <b>3 tiradas gratis</b> del gashapón. ' : '¡Hecho! ';
    if (sc === 'scr-coll') return { sel: '#scr-coll .back', text: done + 'Vuelve al menú con la flecha.' };
    if (sc === 'scr-inv') return { sel: '#scr-inv .back', text: done + 'Vuelve al menú con la flecha.' };
    if (sc === 'scr-title') return { sel: '#btn-gacha', text: 'Toca <b>GASHAPÓN</b>: ahí salen habilidades y equipo para tus cartas.' };
    if (sc === 'scr-gacha') return { sel: '#btn-pull', text: 'Gira <b>x1</b>: es gratis. Lo que te toque, póntelo en Colección como antes.' };
    return null;
  }
  if (T.step === 3) {   // la máquina de cartas
    if (sc === 'scr-gacha') {
      if (gachaAnim) return null;
      if (!$('#gacha-result').hidden) return { sel: '#btn-gr-ok', text: '¡Mira qué te ha tocado! Ya te lo pondrás en Colección. Toca <b>¡VALE!</b>: aún queda otra máquina.' };
      if (gachaTab !== 'cd') return { sel: '#scr-gacha [data-gt="cd"]', text: 'Esta es la máquina de <b>CARTAS</b>: de aquí salen tropas especiales y hechizos para tu mazo. Tócala.' };
      return { sel: '#btn-pull', text: 'Gira <b>x1</b> otra vez: también es gratis.' };
    }
    if (sc === 'scr-inv' || sc === 'scr-coll') return tutBack(sc);
    if (sc === 'scr-title') return { sel: '#btn-gacha', text: 'Vuelve al <b>GASHAPÓN</b>: aún te queda una tirada gratis para la máquina de cartas.' };
    return null;
  }
  if (T.step === 4) {   // la carta nueva, al mazo
    const C = T.carta, nm = C && CFG.cards[C.k] ? CFG.cards[C.k].name : '';
    if (sc === 'scr-gacha') {
      if (gachaAnim) return null;
      if (!$('#gacha-result').hidden) return { sel: '#btn-gr-inv', text: '¡Una carta nueva! Toca <b>Ver en la Colección</b> y la metemos en tu mazo.' };
      return tutBack(sc);
    }
    if (sc === 'scr-inv') return tutBack(sc);
    if (sc === 'scr-title') return { sel: '#btn-coll', text: 'Toca <b>COLECCIÓN</b> para meter tu carta nueva en el mazo.' };
    if (sc === 'scr-coll' && C) {
      if (!deckEdit) return { sel: '#btn-deck', text: 'Este es <b>tu mazo</b>: tu líder y 6 cartas, las que salen en la partida. Toca <b>EDITAR MAZO</b>.' };
      if (deckEdit.sel.includes(C.k)) return { sel: '#btn-deck-ok', text: '¡Perfecto! Toca <b>GUARDAR</b>.' };
      if (deckEdit.pick !== C.k) return { sel: `#deck-grid [data-dkp="${C.k}"]`, text: `Toca tu carta nueva: <b>${nm}</b>.` };
      return { sel: '#deck-board [data-dks="5"]', text: 'Ahora toca la carta de tu mazo que quieres cambiar por ella. Por ejemplo, esta.' };
    }
    return null;
  }
  if (T.step === 5) {   // misiones
    if (sc === 'scr-coll' || sc === 'scr-gacha' || sc === 'scr-inv') return tutBack(sc);
    if (sc === 'scr-title') return { sel: '#btn-missions', text: 'Toca <b>MISIONES</b>: encargos con premio.' };
    if (sc === 'scr-missions') return { sel: '#scr-missions .tabs', text: 'Cada día tienes encargos nuevos, y otros cada semana. Cúmplelos jugando y vuelve aquí a <b>cobrar</b> oro y gemas. En <b>Logros</b> hay más premios… y chistes.', ok: '¡ENTENDIDO!', go: () => tutStep(6) };
    return null;
  }
  if (T.step === 6) {   // horas extra
    if (sc === 'scr-missions') return tutBack(sc);
    if (sc === 'scr-title') return { sel: '#idle', text: 'Y esto son las <b>HORAS EXTRA</b>: tu líder sigue currando aunque cierres el juego. Como en Microblizz, pero sin cobrar. Vuelve de vez en cuando a <b>RECOGER</b> lo que gana. Tocando su cara eliges quién trabaja.', ok: '¡ENTENDIDO!', go: () => tutStep(7) };
    return null;
  }
  if (T.step === 7) {   // opciones
    if (sc === 'scr-title') return { sel: '#btn-options', text: 'Lo último: toca <b>OPCIONES</b>.' };
    if (sc === 'scr-options') return { sel: '#scr-options .opt-row', text: 'Aquí cambias el sonido, el idioma y más cosas. Y si se te olvida algo, abajo del todo puedes repetir este tutorial. ¡Ya sabes lo básico! Cuando abras un modo nuevo, saldré a contarte cómo va.', ok: '¡A JUGAR!', go: tutDone };
    return null;
  }
  return null;
}
let coachKey = '';
function coachPlace(t) {
  const co = $('#coach'), sr = stage.getBoundingClientRect(), k = W / sr.width, r = t.getBoundingClientRect();
  const cx = (r.left + r.width / 2 - sr.left) * k, top = (r.top - sr.top) * k, bot = (r.bottom - sr.top) * k, h = co.offsetHeight;
  let up = bot + 20 + h > VIEW.LH - 6, y = up ? top - h - 20 : bot + 20;
  if (up && y < 6) { up = false; y = bot + 20; }
  co.style.top = Math.round(y) + 'px'; co.classList.toggle('up', up); co.classList.toggle('down', !up);
  co.style.setProperty('--ax', Math.round(clamp(cx - 24 - 12, 18, 492 - 46)) + 'px');
}
function tutTick() {
  const T = SAVE.tut;
  if (!T.done && !SAVE.name && !G.autoplay && curScreen() === 'scr-title' && $('#scr-name').hidden) { $('#coach').hidden = true; coachKey = ''; openName(true); return; }   // v0.9.26: Lola te pregunta el nombre
  if (!T.done && T.step === 2 && T.sawG && curScreen() !== 'scr-gacha') { tutStep(5); return; }   // vio el gashapón y se fue sin girar: a las misiones
  if (!T.done && T.step === 4 && T.carta && typeof deckEdit !== 'undefined' && !deckEdit && deckOf(T.carta.f).includes(T.carta.k)) tutStep(5);   // carta metida y mazo guardado
  const want = tutWant() || (typeof consejoWant === 'function' ? consejoWant() : null), key = want ? want.sel + '|' + want.text : '', co = $('#coach');
  if (key !== coachKey) {
    coachKey = key;
    for (const e of document.querySelectorAll('.coach-glow')) e.classList.remove('coach-glow');
    if (!want) { co.hidden = true; return; }
    const skip = want.skip || ['Saltar tutorial', tutSkip];
    co.innerHTML = `<span class="coach-who">${COACH_WHO}</span>${want.text}<span class="coach-bb">${want.ok ? `<button class="coach-ok ol" id="coach-ok">${want.ok}</button>` : ''}<button class="coach-skip" id="coach-skip">${skip[0]}</button></span>`;
    co.hidden = false; $('#coach-skip').onclick = skip[1];
    if (want.ok) $('#coach-ok').onclick = () => { play('select'); want.go(); coachKey = '-'; tutTick(); };
  }
  if (!want) return;
  const t = document.querySelector(want.sel);
  if (!t || !t.getClientRects().length) { co.style.visibility = 'hidden'; return; }
  co.style.visibility = '';
  if (!t.classList.contains('coach-glow')) { t.classList.add('coach-glow'); try { t.scrollIntoView({ block: 'nearest' }); } catch (e) { /* sin scroll */ } }
  coachPlace(t);
}
// pistas durante la primera partida (no paran el juego)
function tutBattleStart() { G.tutB = 0; G.tutT = 0; G.tutAt = 0; G.tutTipSeen = false; G.tutJust = false; G.tutJust2 = false; $('#tut-tip').hidden = true; }
function tipBattle(html, secs) { const t = $('#tut-tip'); t.innerHTML = html; t.hidden = false; clearTimeout(tipBattle.tm); tipBattle.tm = setTimeout(() => { t.hidden = true; }, secs * 1000); }
function tutBattle(dt) {
  if (!G.tutMatch) return;
  G.tutT += dt;
  if (G.tutB === 1 && G.tutT > G.tutAt + 9) { G.tutB = 2; G.tutAt = G.tutT; if (!G.tutTipSeen) tipBattle('Truco: <b>mantén pulsada</b> una carta para ver qué hace.', 7); }
  else if (G.tutB === 2 && G.tutT > G.tutAt + (G.tutTipSeen ? 1 : 10)) { G.tutB = 3; tipBattle('Tu objetivo: tira sus <b>torres</b> y la <b>sede de Microblizz</b>. ¡Tú puedes!', 7); }
}

/* ---------- lo que este juego añade a las pantallas comunes (core/js/sistema/) ---------- */
// la partida guiada sigue lo que haces en la colección y en el gashapón
hook('equipar', kind => { if (kind === 'ab') tutStep(2); });
hook('gacha.abierto', () => { if (!SAVE.tut.done && SAVE.tut.step === 2) SAVE.tut.sawG = true; });
hook('gacha.tirada', () => {   // v0.9.91: tras la primera tirada, la máquina de cartas; tras la carta, el mazo
  const T = SAVE.tut; if (T.done) return;
  if (T.step === 2) tutStep(3);
  else if (T.step === 3) { if (gachaTab === 'cd') tutStep(4); else if (!(SAVE.tickets > 0)) tutStep(5); }
});
// el pack de bienvenida, en la tienda y en el botón del menú
hook('tienda', () => {
    if (!SAVE.starter) {
  const P = starterPack(), dos = MONEDAS.activo(), fijo = dos ? ITEMS[starterPool()[0]].name : '';
  $('#gift-row').insertAdjacentHTML('beforeend', `<div class="pack starter"><span class="joke-flag">1 VEZ</span><div class="pk-ic">${PILE(5, true)}</div><div><div class="pk-name ol">Pack de bienvenida</div><div class="pk-amt ol">${GEM_SVG}${fmt(P.gems)}${dos ? '' : ` <span class="pk-plus">+</span> ${COIN_SVG}${fmt(P.gold)}`}</div><div class="pk-note">${dos ? `Y ${esc(fijo)}, un objeto épico de equipo con calidad Excelente.` : 'Y un objeto épico de equipo con calidad Director (excelente) o mejor.'} Vale casi el doble que comprarlo por separado. Microblizz lo llama «regalo».</div></div><button class="btn-price ol" id="btn-starter">${eur(P.eur)}</button></div>`);
  $('#btn-starter').onclick = () => { play('select'); if (MONEDAS.activo()) { MONEDAS.compraReal('¿COMPRAR?', `Pack de bienvenida<span class="big">${GEM_SVG} ${fmt(P.gems)}</span>y ${esc(fijo)} (épico, calidad Excelente), por <b>${eur(P.eur)}</b><br>Solo se puede comprar una vez.`, buyStarter, 'rumble_bienvenida'); return; } confirmBox('¿COMPRAR?', `Pack de bienvenida<span class="big">${GEM_SVG} ${fmt(P.gems)} · ${COIN_SVG} ${fmt(P.gold)}</span>y un objeto épico de calidad Director (excelente) o mejor, por <b>${eur(P.eur)}</b><small>Versión de prueba: no se cobra nada y te lo llevas gratis. Solo se puede comprar una vez.</small>`, 'COMPRAR', buyStarter); };
}
});
hook('insignias', () => { if (!giftReady() && !SAVE.starter) $('#feat-shop').textContent = '¡Pack de bienvenida!'; });
hook('copia.renombrada', (viejo, nuevo) => { if (SAVE.tut && SAVE.tut.cafeU === viejo) SAVE.tut.cafeU = nuevo; });   // la copia provisional pasa a ser la del servidor
