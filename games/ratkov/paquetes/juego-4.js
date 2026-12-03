// Fans Of · paquete games/ratkov/paquetes/juego-4.js (construir, ADR 276): 12 archivos; la tabla de líneas va en games/ratkov/paquetes/juego-4.js.lineas.json
// Fans of Ratkov · LOS MINIJUEGOS de la incursión (la ventana v-mini; el juego sigue mientras tanto, así que hay que darse prisa):
// - LA CERRADURA: cajas fuertes y algunos archivadores y cajas militares vienen cerrados. Una aguja gira y hay que tocar cuando pasa por
//   la zona dorada (dos o tres aciertos). Con frío las manos tiemblan: la aguja va a tirones y la zona se encoge. Fallar hace ruido (los
//   enemigos cercanos lo oyen). La palanca fuerza a la primera, pero suena como una alarma; la llave de despacho abre sin ruido y se gasta.
// - REBUSCAR: algunos cuerpos esconden algo (la bota, la capucha…). Se ve el cuerpo de verdad en 3D, de cerca, y hay que frotar con el
//   dedo encima del brillo, adelante y atrás, antes de que lleguen los pasos.
'use strict';
const MINI = { tipo: null, c: null, t: 0, cv: null, g: null };
const PREMIOS_ESCONDITE = [['tarjeta', 1], ['llave-despacho', 3], ['blizzcoin', 4], ['chip', 5], ['documentos', 5], ['inyector', 4], ['an-hielo', 1], ['an-rebote', 1], ['mando', 2]];
const SITIOS_ESCONDITE = { bota: [0.14, 0.12, 0.05], capucha: [0, 1.62, -0.05], bolsillo: [0.1, 1.15, 0.18], cinturon: [0, 0.86, 0.2], manga: [0.42, 1.1, 0] };
const NOMBRE_SITIO = { bota: 'la bota', capucha: 'la capucha', bolsillo: 'el bolsillo de dentro', cinturon: 'el cinturón', manga: 'la manga' };
// ¿esconde algo este cuerpo? (el Auditor, siempre; el resto, a veces)
function ponEscondite(c, tipo, seguro = false) {
  if (!seguro && tipo !== 'auditor' && !azar(0.3)) return;
  c.escondite = { sitio: pick(Object.keys(SITIOS_ESCONDITE)), premio: sorteo(PREMIOS_ESCONDITE.map(p => [p[0], p[1]])), tipo };
}

function abreMini(html) {
  const v = abreVentana('v-mini', cabecera(MINI.titulo, '') + html); enganchaCerrar(v, 'v-mini');
  v.querySelector('[data-cierra]').onclick = () => cierraMini();
  MINI.cv = v.querySelector('canvas.mini-cv'); MINI.g = MINI.cv.getContext('2d'); MINI.g.imageSmoothingEnabled = false;
  return v;
}
function cierraMini() { cierraVentana('v-mini'); MINI.tipo = null; MINI.c = null; }
const miniEstado = (t, clase) => { const e = document.querySelector('#v-mini .mini-estado'); if (e) { e.textContent = t; e.className = 'mini-estado ' + (clase || ''); } };
const miniBarra = (id, f) => { const e = document.getElementById(id); if (e) e.style.width = Math.round(f * 100) + '%'; };

/* ---------- LA CERRADURA ---------- */
function abreCerradura(c) {
  if (MINI.tipo) return;
  const L = { c, ang: 0, vel: 2.1, zona: 0, ancho: 0.7, aciertos: 0, necesita: (c.tipo === 'caja_fuerte' ? 3 : 2) - (SAVE.animal === 'junkcoon' ? 1 : 0),   // JunkCoon: un acierto menos
    temblor: 0, chispa: 0, fallo: 0, ruido: 0 };
  Object.assign(MINI, { tipo: 'cerradura', c, L, t: 0, titulo: tr('CERRADURA') });
  const tiene = id => cuantos(RAID.mochila, id) + cuantos(RAID.bolsillos, id) + cuantos(RAID.rinonera, id) > 0;
  let b = '<button type="button" class="grande" data-m="toca">' + esc(tr('¡AHORA!')) + '</button>';
  b += tiene('palanca') ? '<button type="button" class="mini" data-m="palanca">' + esc(tr('FORZAR CON PALANCA')) + '</button>' : '';
  b += tiene('llave-despacho') ? '<button type="button" class="mini bien" data-m="llave">' + esc(tr('USAR LLAVE')) + '</button>' : '';
  const v = abreMini('<canvas class="mini-cv" width="128" height="128"></canvas><p class="mini-estado"></p><div class="mini-barra">' + esc(tr('RUIDO')) + '<i class="barra"><i id="mini-ruido" style="background:var(--rk-mal)"></i></i></div><div class="mini-botones">' + b + '</div>');
  nuevaZona(L);
  MINI.cv.addEventListener('pointerdown', e => { e.preventDefault(); tocaCerradura(); });
  v.querySelectorAll('[data-m]').forEach(x => x.addEventListener('pointerdown', e => { e.preventDefault(); const m = x.dataset.m; if (m === 'toca') tocaCerradura(); if (m === 'palanca') abreLaCerradura('palanca'); if (m === 'llave') abreLaCerradura('llave'); }));
  miniEstado(JUG.frio > 50 ? tr('Tienes las manos heladas: caliéntate en un bidón.') : trf('Toca cuando la aguja pase por lo dorado (%1 aciertos).', L.necesita), JUG.frio > 50 ? 'mal' : 'oro');
}
function nuevaZona(L) {
  const f = Math.min(1, JUG.frio / 100);
  L.ancho = 0.78 - f * 0.48; L.zona = L.ang + Math.PI * (0.8 + Math.random() * 0.9); L.vel = (2.1 + L.aciertos * 0.5) * (Math.random() < 0.5 ? 1 : -1);
}
function tocaCerradura() {
  const L = MINI.L; if (!L || L.abierta) return;
  const d = Math.atan2(Math.sin(L.ang + L.temblor - L.zona), Math.cos(L.ang + L.temblor - L.zona));
  if (Math.abs(d) <= L.ancho / 2) {
    L.aciertos++; L.chispa = 0.5; play('select'); vibra(25);
    if (L.aciertos >= L.necesita) return abreLaCerradura();
    miniEstado(trf('¡CLIC! %1 DE %2', L.aciertos, L.necesita), 'oro'); nuevaZona(L);
  } else {
    L.fallo = 0.4; L.ruido = Math.min(1, L.ruido + 0.25); if (L.aciertos > 0) L.aciertos--; play('metal'); vibra([60, 40, 60]);
    oyeRuido(L.c.x, L.c.z, 8 + L.ruido * 14); miniEstado(tr('¡CLANK! Has hecho ruido.'), 'mal'); nuevaZona(L);
  }
}
function abreLaCerradura(como) {
  const L = MINI.L, c = L.c; L.abierta = true; c.cerradura = false;
  if (como === 'palanca') { oyeRuido(c.x, c.z, 34); temblor(0.3); avisa(tr('¡CRAAACK! Abierta… y todo el Distrito lo sabe.'), 'malo'); play('metal'); }
  else if (como === 'llave') { const l = [RAID.mochila, RAID.bolsillos, RAID.rinonera].map(li => li.find(o => o && o.id === 'llave-despacho')).find(Boolean); if (l) { l.dur = (l.dur || 1) - 1; if (l.dur <= 0) for (const li of [RAID.mochila, RAID.bolsillos, RAID.rinonera]) { const k = li.indexOf(l); if (k >= 0) li[k] = null; } compacta(RAID.mochila); compacta(RAID.rinonera); } avisa(tr('Abierta con la llave. Ni un ruido.'), 'bien'); play('puerta'); }
  else { avisa(tr('¡Abierta!'), 'bien'); play('puerta'); }
  cierraMini(); RAID.registro = null; RAID.tapReg = c; // y se pone a registrar sola
}
function pintaCerradura() {
  const L = MINI.L, g = MINI.g, f = Math.min(1, JUG.frio / 100), CX = 64, CY = 70, R = 25;
  const p = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  g.clearRect(0, 0, 128, 128);
  for (let a = Math.PI; a <= Math.PI * 2; a += 0.01) for (let r = 22; r <= 28; r++) p(CX + Math.cos(a) * r, 34 + Math.sin(a) * r * 0.9, 1, 1, r === 22 || r === 28 ? '#07090c' : '#9aa5b2');
  for (const x of [CX - 28, CX + 22]) { p(x, 34, 7, 12, '#07090c'); p(x + 1, 34, 5, 12, '#9aa5b2'); }
  const cuerpo = L.c.tipo === 'caja_fuerte' ? ['#5c6670', '#8a97a8', '#3a3f47'] : ['#c99a3a', '#f0c870', '#8a5a08'];
  p(CX - 46, 38, 92, 74, '#07090c'); p(CX - 44, 40, 88, 70, cuerpo[0]); p(CX - 44, 40, 88, 4, cuerpo[1]); p(CX - 44, 104, 88, 6, cuerpo[2]);
  for (let y = -R - 4; y <= R + 4; y++) for (let x = -R - 4; x <= R + 4; x++) {
    const d = Math.hypot(x, y); if (d > R + 4) continue;
    let col = d > R + 2 ? '#07090c' : d > R ? '#5c6670' : '#1a1f27';
    if (d <= R && d >= R - 8 && Math.abs(Math.atan2(Math.sin(Math.atan2(y, x) - L.zona), Math.cos(Math.atan2(y, x) - L.zona))) <= L.ancho / 2) col = '#f9c531';
    p(CX + x, CY + y, 1, 1, col);
  }
  for (let i = 0; i < L.necesita; i++) { const x = CX - 4 - (L.necesita - 1) * 5 + i * 10; p(x - 1, 101, 7, 7, '#07090c'); p(x, 102, 5, 5, i < L.aciertos ? '#5fd068' : '#3a2c18'); }
  const a = L.ang + L.temblor;
  for (let r = 0; r < R - 2; r++) p(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 2, 2, L.fallo > 0 ? '#e0503c' : '#dfe6ee');
  p(CX - 3, CY - 3, 6, 6, '#07090c'); p(CX - 2, CY - 2, 4, 4, '#9aa5b2');
  if (L.chispa > 0) for (let i = 0; i < 8; i++) { const b = L.zona + (i - 4) * 0.12, r = R + 4 + (0.5 - L.chispa) * 30 + (i % 3) * 3; p(CX + Math.cos(b) * r, CY + Math.sin(b) * r, 2, 2, '#ffd27a'); }
  const n = Math.floor(f * 90);
  for (let i = 0; i < n; i++) { const s = (i * 7919) % 997 / 997, t = (i * 104729) % 991 / 991, lado = i % 4; p(lado === 0 ? s * 6 : lado === 1 ? 127 - s * 6 : t * 128, lado < 2 ? t * 128 : lado === 2 ? s * 6 : 127 - s * 6, 1 + (i % 2), 1, i % 3 ? '#cfe9ff' : '#8fd3ff'); }
}
function avanzaCerradura(dt) {
  const L = MINI.L, f = Math.min(1, JUG.frio / 100);
  L.ang += L.vel * (1 + f * 1.2 * Math.sin(MINI.t * 7.3) * Math.sin(MINI.t * 2.1)) * dt;
  L.temblor = f * 0.28 * (Math.sin(MINI.t * 41) * 0.6 + Math.sin(MINI.t * 23.7) * 0.4);
  L.chispa = Math.max(0, L.chispa - dt); L.fallo = Math.max(0, L.fallo - dt); L.ruido = Math.max(0, L.ruido - dt * 0.06);
  miniBarra('mini-ruido', L.ruido); pintaCerradura();
}

/* ---------- REBUSCAR ---------- */
// el cuerpo de verdad en 3D, tumbado y visto desde arriba, con el contorno del juego; y dónde cae cada escondite en la imagen
const VISTA_CUERPO = {};
function vistaCuerpo(tipo) {
  if (VISTA_CUERPO[tipo]) return VISTA_CUERPO[tipo];
  const N = 128, rt = new THREE.WebGLRenderTarget(N, N), esc3 = new THREE.Scene(), p = montaPersonaje(tipo, false);
  ponArma(p, null); const alto = tipo === 'auditor' ? 5.6 : 3.7;
  p.grupo.rotation.x = -Math.PI / 2; p.grupo.rotation.z = 0.35; p.grupo.position.z = alto * 0.3; esc3.add(p.grupo);
  esc3.add(new THREE.HemisphereLight(0xdfe8f4, 0x50586a, 1.0)); const s = new THREE.DirectionalLight(0xffffff, 0.55); s.position.set(-3, 8, 2); esc3.add(s);
  const cam = new THREE.OrthographicCamera(-alto / 2, alto / 2, alto / 2, -alto / 2, 0.1, 50); cam.position.set(0, 10, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
  esc3.updateMatrixWorld(true);
  MOTOR.r.setRenderTarget(rt); MOTOR.r.setClearColor(0x000000, 0); MOTOR.r.clear(); MOTOR.r.render(esc3, cam); MOTOR.r.setRenderTarget(null); MOTOR.r.setClearColor(0x000000, 1);
  const px = new Uint8Array(N * N * 4); MOTOR.r.readRenderTargetPixels(rt, 0, 0, N, N, px); rt.dispose();
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4; for (let i = 0; i < 4; i++) d[b + i] = px[a + i]; }
  const lleno = i => d[i * 4 + 3] > 10, borde = [];
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (!lleno(i) && (lleno(i - 1) || lleno(i + 1) || lleno(i - N) || lleno(i + N))) borde.push(i); }
  for (const i of borde) { d[i * 4] = 18; d[i * 4 + 1] = 14; d[i * 4 + 2] = 24; d[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
  const puntos = {}, k = tipo === 'auditor' ? 1.5 : 1;
  for (const [n, [x, y, z]] of Object.entries(SITIOS_ESCONDITE)) { const v = p.grupo.localToWorld(new THREE.Vector3(x * k, y * k, z * k)).project(cam); puntos[n] = [(v.x + 1) / 2 * N, (1 - v.y) / 2 * N]; }
  return (VISTA_CUERPO[tipo] = { c, puntos });
}
function abreRebuscar(c) {
  if (MINI.tipo || !c.escondite || c.escondite.hecho) return;
  const E = c.escondite, vista = vistaCuerpo(E.tipo || 'carronero');
  Object.assign(MINI, { tipo: 'rebuscar', c, t: 0, titulo: tr('REBUSCAR'), R: { busca: 0, pasos: 0, fin: false, tierra: [], ultimo: null, dir: 0, vista, punto: vista.puntos[E.sitio] } });
  const v = abreMini('<canvas class="mini-cv" width="128" height="128"></canvas><p class="mini-estado"></p><div class="mini-barra">' + esc(tr('REBUSCAR')) + '<i class="barra"><i id="mini-busca" style="background:var(--rk-oro)"></i></i></div><div class="mini-barra">' + esc(tr('PASOS')) + '<i class="barra"><i id="mini-pasos" style="background:var(--rk-mal)"></i></i></div><div class="mini-premio"></div><div class="mini-botones"><button type="button" class="mini" data-m="pasa">' + esc(tr('PASAR DE LARGO')) + '</button></div>');
  miniEstado(trf('Algo abulta en %1. Frota encima, adelante y atrás.', tr(NOMBRE_SITIO[E.sitio])), 'oro');
  const cv = MINI.cv, R = MINI.R, enDibujo = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 128, (e.clientY - r.top) / r.height * 128]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); R.ultimo = enDibujo(e); });
  cv.addEventListener('pointermove', e => {
    if (!R.ultimo || R.fin) return;
    const [x, y] = enDibujo(e), [x0, y0] = R.ultimo; R.ultimo = [x, y];
    if (Math.hypot(x - R.punto[0], y - R.punto[1]) > 18) return;
    const dir = Math.sign(x - x0); let gana = Math.hypot(x - x0, y - y0) * 0.0028; if (dir && dir !== R.dir) { gana += 0.014; R.dir = dir; }
    R.busca = Math.min(1, R.busca + gana * (SAVE.animal === 'junkcoon' ? 1.6 : 1)); if (Math.random() < 0.5) R.tierra.push({ x, y, vx: entre(-30, 30), vy: entre(-60, -20), t: 0.6 });
    if (Math.random() < 0.08) play('registra');
    if (R.busca >= 1) sacaEscondite();
  });
  const suelta = () => { R.ultimo = null; }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  v.querySelector('[data-m="pasa"]').onclick = () => { c.escondite.hecho = true; cierraMini(); pintaBotin(); };
}
function sacaEscondite() {
  const R = MINI.R, c = MINI.c, id = c.escondite.premio, n = 1;
  R.fin = true; c.escondite.hecho = true;
  const o = nuevoObj(id, n); if (!RAID.tuto) o.fir = true;
  if (!c.dim) c.dim = dimContenedor(c);
  while (!sitioPara(c.cosas, c.dim, o.id) && c.dim.h < 40) c.dim.h++;
  Object.assign(o, sitioPara(c.cosas, c.dim, o.id)); c.cosas.splice(c.vistos || 0, 0, o); c.vistos = (c.vistos || 0) + 1;
  miniEstado(tr('¡LO TIENES! Está en el cuerpo: arrástralo a tu mochila.'), 'bien'); play(OBJ[id].r >= 3 ? 'raro' : 'coge');
  const p = document.querySelector('#v-mini .mini-premio'); if (p) p.innerHTML = filaObj(o, '');
  setTimeout(() => { if (MINI.tipo === 'rebuscar') { cierraMini(); pintaBotin(); } }, 1400);
}
function pintaRebuscar() {
  const R = MINI.R, g = MINI.g, p = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  p(0, 0, 128, 128, '#d6dee8'); for (let i = 0; i < 60; i++) p((i * 37) % 128, (i * 53 + 11) % 128, 2, 1, '#e8eef4');
  g.drawImage(R.vista.c, 0, 0);
  if (!R.fin) {
    const [sx, sy] = R.punto, b = 0.5 + Math.sin(MINI.t * 6) * 0.5;
    for (let r = 14; r >= 4; r -= 2) { g.globalAlpha = 0.08 + b * 0.1; p(sx - r, sy - r, r * 2, r * 2, '#ffd27a'); } g.globalAlpha = 1;
    const n = Math.floor(R.busca * 32); for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2 - Math.PI / 2; p(sx + Math.cos(a) * 15, sy + Math.sin(a) * 15, 2, 2, i < n ? '#f9c531' : 'rgba(7,9,12,.35)'); }
    if (Math.floor(MINI.t * 4) % 2) { p(sx - 1, sy - 5, 2, 3, '#fff2b0'); p(sx + 4, sy + 1, 2, 2, '#fff2b0'); }
  }
  for (const q of R.tierra) p(q.x, q.y, 2, 2, '#f4f8fc');
  if (R.pasos > 0.35) { const y = 128 - (R.pasos - 0.35) / 0.65 * 26; p(110, y, 10, 8, '#07090c'); p(111, y + 1, 8, 6, '#2b313a'); p(98, y + 6, 10, 8, '#07090c'); p(99, y + 7, 8, 6, '#2b313a'); }
}
function avanzaRebuscar(dt) {
  const R = MINI.R;
  if (!R.fin && !RAID.tuto) { R.pasos = Math.min(1, R.pasos + dt / 8); if (R.pasos >= 1) { R.fin = true; MINI.c.escondite.hecho = true; oyeRuido(JUG.x, JUG.z, 26); miniEstado(tr('¡Te han oído! El escondite se queda cerrado.'), 'mal'); play('alarma'); setTimeout(() => { if (MINI.tipo === 'rebuscar') cierraMini(); }, 1200); } }
  for (const q of R.tierra) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 120 * dt; } R.tierra = R.tierra.filter(q => q.t > 0);
  miniBarra('mini-busca', R.busca); miniBarra('mini-pasos', R.pasos); pintaRebuscar();
}

// cada fotograma (desde la incursión): si te alejas, se cierra
function avanzaMini(dt) {
  if (!MINI.tipo) return; if (el('v-mini').hidden) { MINI.tipo = null; return; }
  MINI.t += dt;
  if (MINI.c && lejos(JUG.x, JUG.z, MINI.c.x, MINI.c.z) > 2.8) return cierraMini();
  const f = { cerradura: avanzaCerradura, rebuscar: avanzaRebuscar, trampa: avanzaTrampa, puente: avanzaPuente }[MINI.tipo]; if (f) f(dt);   // el terminal no se mueve solo
}
// en el ordenador: la tecla de registrar (E) para la cerradura. Espacio no: esa es esquivar
window.addEventListener('keydown', e => {
  if (MINI.tipo !== 'cerradura' || !teclasDe('accion').includes(e.code)) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) tocaCerradura();
}, true);

;
// Fans of Ratkov · CURARSE CON MINIJUEGO (opcional). Al usar una venda o un botiquín sale un panelito arriba (no tapa los mandos: puedes
// seguir andando). Si no lo tocas, la cura tarda lo de siempre; si lo haces bien, va más rápido y cura más.
// - VENDAR: da vueltas con el dedo (o el ratón) alrededor de la herida: dos vueltas y queda vendada (+5 de vida, «vendaje perfecto»).
// - COSER (botiquín): tres pasos (desinfectar, coser y tapar): toca cuando la marca pase por la zona verde. Cada acierto acorta la cura;
//   los tres, «cura de manual»: un 25 % más de vida.
// Si te dan mientras te curas, se corta (como siempre) y se te escapa la venda.
'use strict';
const CURA = { el: null, cv: null, g: null, u: null, t: 0 };
const PASOS_COSER = ['DESINFECTAR', 'COSER', 'TAPAR'];
function preparaCura() {
  if (CURA.el) return;
  const d = document.createElement('div'); d.id = 'm-cura'; d.hidden = true;
  d.innerHTML = '<canvas width="96" height="96"></canvas><b></b><small></small>';
  el('hud').appendChild(d); CURA.el = d; CURA.cv = d.querySelector('canvas'); CURA.g = CURA.cv.getContext('2d'); CURA.g.imageSmoothingEnabled = false;
  const punto = e => { const r = CURA.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 96, (e.clientY - r.top) / r.height * 96]; };
  CURA.cv.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { CURA.cv.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } const m = CURA.u && CURA.u.mini; if (!m) return;
    if (m.tipo === 'venda') { const [x, y] = punto(e); m.prev = Math.atan2(y - 48, x - 48); m.dedo = true; } else tocaCoser(); });
  CURA.cv.addEventListener('pointermove', e => { const m = CURA.u && CURA.u.mini; if (!m || m.tipo !== 'venda' || !m.dedo) return; e.preventDefault();
    const [x, y] = punto(e); if (Math.hypot(x - 48, y - 48) < 8) return;   // en el mismo centro no cuenta
    const a = Math.atan2(y - 48, x - 48); let d = a - m.prev; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; m.prev = a;
    m.giro += d; if (Math.abs(m.giro) >= m.necesita * 2 * Math.PI && !m.hecho) { m.hecho = true; CURA.u.perfecto = true; CURA.u.t = 0; play('cura'); vibra(30); } });
  for (const ev of ['pointerup', 'pointercancel']) CURA.cv.addEventListener(ev, () => { const m = CURA.u && CURA.u.mini; if (m) m.dedo = false; });
}
// lo llama usaObjeto al empezar a usar algo: solo la venda y el botiquín llevan minijuego
function empiezaCura(u) {
  preparaCura();
  if (u.id === 'venda') u.mini = { tipo: 'venda', giro: 0, prev: 0, necesita: 2, dedo: false };
  else if (u.id === 'botiquin') u.mini = { tipo: 'botiquin', paso: 0, marca: 0, dir: 1, zona: entre(0.25, 0.75), aciertos: 0, flash: 0, ok: false };
}
function tocaCoser() {
  const u = CURA.u, m = u && u.mini; if (!m || m.paso >= 3) return;
  const bien = Math.abs(m.marca - m.zona) <= 0.11;
  if (bien) { m.aciertos++; u.t = Math.max(0, u.t - u.max * 0.22); play('select'); vibra(20); } else { play('metal'); vibra([40, 30, 40]); }
  m.flash = 0.35; m.ok = bien; m.paso++; m.zona = entre(0.2, 0.8); m.dir = -m.dir;
  if (m.paso >= 3) { if (m.aciertos === 3) { u.perfecto = true; u.t = Math.min(u.t, 0.15); } }
}
// cada fotograma: el panel sigue a lo que estés usando
function avanzaCura(dt) {
  const u = JUG && JUG.uso, m = u && u.mini;
  if (!m) {
    if (CURA.u && CURA.u.mini && !CURA.u.terminado && CURA.u.mini.tipo === 'venda' && JUG && JUG.vivo && CURA.u.t > 0) avisa(tr('Se te ha escapado la venda.'), 'malo');
    CURA.u = null; if (CURA.el && !CURA.el.hidden) CURA.el.hidden = true; return;
  }
  if (CURA.u !== u) { CURA.u = u; CURA.el.hidden = false; }
  CURA.t += dt;
  const g = CURA.g; g.clearRect(0, 0, 96, 96);
  if (m.tipo === 'venda') {
    // el brazo con la herida y la venda que se va enrollando
    g.fillStyle = '#c99a70'; g.fillRect(30, 0, 36, 96); g.fillStyle = '#b08058'; g.fillRect(30, 0, 4, 96); g.fillRect(62, 0, 4, 96);
    g.fillStyle = '#8a1a1a'; g.fillRect(40, 40, 16, 14); g.fillStyle = '#d8303a'; g.fillRect(42, 42, 12, 10); if (Math.sin(CURA.t * 8) > 0) { g.fillStyle = '#d8303a'; g.fillRect(46, 54, 3, 6 + (CURA.t * 20) % 10); }
    const f = Math.min(1, Math.abs(m.giro) / (m.necesita * 2 * Math.PI));
    g.fillStyle = '#f0ece4'; for (let i = 0; i < Math.floor(f * 8); i++) { g.fillRect(28, 22 + i * 7, 40, 5); g.fillStyle = i % 2 ? '#f0ece4' : '#e0dcd2'; }
    g.strokeStyle = 'rgba(255,203,61,0.85)'; g.lineWidth = 3; g.beginPath(); g.arc(48, 48, 40, -Math.PI / 2, -Math.PI / 2 + f * 2 * Math.PI); g.stroke();
    CURA.el.querySelector('b').textContent = m.hecho ? tr('¡VENDAJE PERFECTO!') : tr('VENDAR');
    CURA.el.querySelector('small').textContent = m.hecho ? '' : tr('Da vueltas con el dedo o el ratón alrededor de la herida.');
  } else {
    // coser: una barra con la zona verde y la marca que va y viene
    if (m.paso < 3) { m.marca += m.dir * dt * 1.25; if (m.marca > 1) { m.marca = 1; m.dir = -1; } if (m.marca < 0) { m.marca = 0; m.dir = 1; } }
    m.flash = Math.max(0, m.flash - dt);
    g.fillStyle = '#1a2026'; g.fillRect(4, 40, 88, 16); g.fillStyle = '#2f6a2a'; g.fillRect(4 + (m.zona - 0.11) * 88, 40, 0.22 * 88, 16);
    g.fillStyle = m.flash > 0 ? (m.ok ? '#7ee04a' : '#ff4b5c') : '#ffcb3d'; g.fillRect(4 + m.marca * 88 - 2, 34, 4, 28);
    for (let i = 0; i < 3; i++) { g.fillStyle = i < m.paso ? '#7ee04a' : '#3a444c'; g.fillRect(22 + i * 22, 70, 14, 14); }
    g.fillStyle = '#d8303a'; g.fillRect(40, 8, 16, 18); g.fillStyle = '#fff'; g.fillRect(46, 10, 4, 14); g.fillRect(41, 15, 14, 4);
    CURA.el.querySelector('b').textContent = m.paso >= 3 ? (m.aciertos === 3 ? tr('¡CURA DE MANUAL!') : tr('CURANDO…')) : tr(PASOS_COSER[m.paso]);
    CURA.el.querySelector('small').textContent = m.paso >= 3 ? '' : tr('Toca cuando la marca pase por lo verde.');
  }
}

;
// Fans of Ratkov · MINIJUEGOS DEL MAPA (la ventana v-mini, como la cerradura; el juego sigue mientras tanto):
// - TERMINALES DE MICROBLIZZ: cuatro en el Distrito. Adivina la contraseña entre ocho palabras con cuatro intentos (cada intento dice
//   cuántas letras están en su sitio). Si aciertas, se abre su armario de servidores (botín de oficina) y durante un minuto ves a los
//   enemigos en el minimapa. Si fallas los cuatro, salta la alarma y el terminal se bloquea.
// - TRAMPAS DE CABLE: en cada incursión hay unas cuantas cruzando caminos (cuesta verlas; agachado se ven antes). Si tú o un enemigo
//   tocáis el cable, explota. Junto a la caja se pueden DESACTIVAR: hay que cortar el cable que dice la pegatina antes de que acabe la
//   cuenta atrás. Bien hecho, te quedas con la pólvora y los cables; mal hecho, explota.
// - PUENTE A UN COCHE: en el maletero de un coche, «HACER UN PUENTE»: lleva la punta del cable azul al borne y aguántala hasta que salte la
//   chispa (con frío te tiembla). Se abre la guantera (botín) y a los pocos segundos salta la alarma del coche: los enemigos van a mirar.
'use strict';
const TERMINALES = [[-21, 17], [51, -31], [-42, -33], [53, 38]];
const SITIOS_TRAMPA = [[-30, -10], [10, -22], [-10, -32], [32, -12], [-52, -2], [-20, 30], [18, 28], [40, -40], [-60, 36], [62, 20], [-34, -46], [30, 50], [-8, 40], [66, -16]];
TABLAS.terminal = { n: 'Terminal de Microblizz', veces: [1, 2], t: 1, sale: [['chip', 5, 1, 2], ['disco', 5, 1, 1], ['documentos', 4, 1, 1], ['mando', 2, 1, 1], ['blizzcoin', 1, 1, 1], ['tarjeta', 0.4, 1, 1]] };
TABLAS.guantera = { n: 'Guantera', veces: [1, 2], t: 1, sale: [['m9', 5, 10, 20], ['cart', 3, 4, 8], ['venda', 4, 1, 1], ['te', 3, 1, 1], ['chip', 2, 1, 1], ['inyector', 1.5, 1, 1], ['llave-despacho', 1, 1, 1], ['blizzcoin', 0.6, 1, 1]] };
const PALABRAS = {
  es: ['DATOS', 'CLAVE', 'TECLA', 'RATON', 'PLATA', 'CHAPA', 'NIEVE', 'TORRE', 'LAPIZ', 'SILLA', 'MESAS', 'CAJAS', 'BOTAS', 'VENDA', 'BALAS', 'LISTA', 'NOTAS', 'CARTA', 'PAPEL', 'GRAPA', 'SELLO', 'JEFES', 'CUOTA', 'MULTA', 'BECAS'],
  en: ['MOUSE', 'CLOCK', 'PAPER', 'STAMP', 'CHAIR', 'DESKS', 'BOXES', 'BOOTS', 'NOTES', 'LISTS', 'CARDS', 'TOWER', 'FROST', 'BADGE', 'MONEY', 'COINS', 'CLERK', 'AUDIT', 'LOGIN', 'ADMIN', 'PIXEL', 'CABLE', 'MEMOS', 'BOSSY'],
};
const COLOR_CABLE = { rojo: '#d8303a', azul: '#3a6ad8', amarillo: '#f9c531', verde: '#4aa83a', blanco: '#e8eef4' };
const TRAMPAS = [];

/* ---------- al construir el mapa: los terminales ---------- */
function construyeTerminales() {
  const o = new Obra();
  for (const [x, z] of TERMINALES) {
    o.caja(0.9, 1.5, 0.6, 0x2a3038, x, 0.75, z); o.caja(0.95, 0.08, 0.65, NIEVE_M, x, 1.54, z);
    o.caja(0.7, 0.5, 0.05, 0x0a2a14, x, 1.15, z + 0.31); o.caja(0.55, 0.36, 0.06, 0x3cff7a, x, 1.15, z + 0.32);
    o.caja(0.6, 0.1, 0.3, 0x1a1e24, x, 0.85, z + 0.4);   // el teclado
    solido(x - 0.45, z - 0.3, x + 0.45, z + 0.3, 1.5, 'bajo');
    contenedor('terminal', x, z + 0.9, { hackeo: true });
  }
  MOTOR.escena.add(o.hecha());
}
// al empezar cada incursión: terminales como nuevos, trampas nuevas, sin alarmas ni radar
function preparaMinisMapa() {
  RAID.radar = 0; RAID.alarmas = []; RAID.trampaCerca = null;
  for (const c of MAPA.contenedores) if (c.tipo === 'terminal') { c.bloqueado = false; c.hackeo = true; }
  for (const t of TRAMPAS) MOTOR.escena.remove(t.m); TRAMPAS.length = 0;
  if (RAID.tuto) return;
  const sitios = SITIOS_TRAMPA.slice().sort(() => Math.random() - 0.5);
  const libre = (x, z) => !choca(x, z, 0.3) && !MAPA.contenedores.some(c => lejos(c.x, c.z, x, z) < 1.6);
  for (const [x0, z0] of sitios) {
    if (TRAMPAS.length >= 5) break;
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * Math.PI, L = entre(2.4, 3.4), x1 = x0 + Math.cos(a) * L, z1 = z0 + Math.sin(a) * L;
      if (![0, 0.25, 0.5, 0.75, 1].every(f => libre(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f))) continue;
      if (ENTRADAS.some(e => lejos(e.x, e.z, x0, z0) < 10) || SALIDAS.some(s => lejos(s.x, s.z, x0, z0) < 6)) break;
      TRAMPAS.push(creaTrampa(x0, z0, x1, z1)); break;
    }
  }
}
function creaTrampa(x0, z0, x1, z1) {
  const o = new Obra(), L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0);
  o.caja(0.42, 0.3, 0.32, 0x4a5a3a, x0, 0.15, z0, a); o.caja(0.12, 0.06, 0.12, 0xd8303a, x0, 0.33, z0, a);
  o.caja(0.08, 0.4, 0.08, 0x3a3f46, x1, 0.2, z1);
  o.caja(0.025, 0.025, L, 0xc8202c, (x0 + x1) / 2, 0.26, (z0 + z1) / 2, a);
  const m = o.hecha(false); m.visible = false; MOTOR.escena.add(m);
  return { x0, z0, x1, z1, m, viva: true };
}
// la distancia de un punto al cable
function aCable(t, x, z) {
  const dx = t.x1 - t.x0, dz = t.z1 - t.z0, L2 = dx * dx + dz * dz, f = Math.max(0, Math.min(1, ((x - t.x0) * dx + (z - t.z0) * dz) / L2));
  return Math.hypot(x - (t.x0 + dx * f), z - (t.z0 + dz * f));
}
function explotaTrampa(t, x, z, dano = 45) {
  if (!t.viva) return; t.viva = false; MOTOR.escena.remove(t.m);
  if (MINI.tipo === 'trampa' && MINI.T === t) cierraMini();
  explosion(x, z, 3.2, dano, 'trampa'); vibra([80, 40, 120]);
}

/* ---------- cada fotograma ---------- */
// junto a la caja de una trampa (o a un puente roto): el botón de registrar se vuelve DESACTIVAR (antes de que lo gaste frotarse las manos)
function avanzaTrampaCerca() {
  RAID.trampaCerca = null;
  if (RAID.tuto || RAID.cerca || !JUG || !JUG.vivo || MINI.tipo) return;
  for (const t of TRAMPAS) if (t.viva && lejos(JUG.x, JUG.z, t.x0, t.z0) < 1.7) { RAID.trampaCerca = t; break; }
  if (RAID.trampaCerca && (ENT.accion || pulsado('registrar'))) abreTrampa(RAID.trampaCerca);
}
function avanzaMinisMapa(dt) {
  if (!JUG) return;
  RAID.radar = Math.max(0, (RAID.radar || 0) - dt);
  // las trampas: se ven de cerca (agachado, antes) y explotan al tocar el cable
  const ve = JUG.agacha ? 11 : 7;
  for (const t of TRAMPAS) {
    if (!t.viva) continue;
    t.m.visible = lejos(JUG.x, JUG.z, t.x0, t.z0) < ve;
    if (JUG.vivo && JUG.tEsquiva <= 0 && aCable(t, JUG.x, JUG.z) < 0.32) { avisa(tr('¡Has tocado un cable trampa!'), 'malo'); explotaTrampa(t, JUG.x, JUG.z); continue; }
    for (const e of ENEMIGOS) if (e.vivo && aCable(t, e.x, e.z) < 0.4) { explotaTrampa(t, e.x, e.z); break; }
  }
  // las alarmas de coche: suenan un rato y atraen a todos los de alrededor
  for (const a of RAID.alarmas || []) {
    a.t -= dt; if (a.t > 0) continue;
    if (!a.sonando) { a.sonando = true; avisa(tr('¡La alarma del coche aúlla! Los enemigos van a mirar.'), 'info'); oyeRuido(a.x, a.z, 45); }
    a.dura -= dt; a.tic = (a.tic || 0) - dt; if (a.tic <= 0 && a.dura > 0) { a.tic = 0.45; play('alerta'); }
  }
  if (RAID.alarmas) RAID.alarmas = RAID.alarmas.filter(a => a.dura > 0);
}

/* ---------- EL TERMINAL ---------- */
const parecidas = (a, b) => [...a].filter((ch, i) => b[i] === ch).length;
function abreTerminal(c) {
  if (MINI.tipo) return;
  if (c.bloqueado) { avisa(tr('Terminal bloqueado. Microblizz ha cambiado la contraseña.'), 'malo'); return; }
  const lista = (PALABRAS[NUCLEO.idioma] || PALABRAS.en).slice().sort(() => Math.random() - 0.5).slice(0, 8);
  Object.assign(MINI, { tipo: 'terminal', c, t: 0, titulo: tr('TERMINAL DE MICROBLIZZ'), H: { clave: pick(lista), lista, intentos: 4, log: [] } });
  pintaTerminal();
}
function pintaTerminal() {
  const H = MINI.H;
  let h = cabecera(MINI.titulo, '') + '<div class="term"><p class="term-cab">MICROBLIZZ OS 9.9 · ' + esc(tr('ACCESO RESTRINGIDO')) + '</p>';
  h += '<p class="term-ayuda">' + esc(tr('Adivina la contraseña. Cada intento te dice cuántas letras están en su sitio.')) + '</p><div class="term-pal">';
  for (const w of H.lista) { const usada = H.log.find(l => l[0] === w); h += '<button type="button" data-w="' + w + '"' + (usada ? ' disabled' : '') + '>' + w + (usada ? ' <i>' + usada[1] + '/5</i>' : '') + '</button>'; }
  h += '</div><p class="term-int">' + esc(tr('INTENTOS')) + ': ' + '<b>' + '■ '.repeat(H.intentos) + '</b>' + '<span>' + '□ '.repeat(4 - H.intentos) + '</span></p><p class="mini-estado"></p></div>';
  const v = abreVentana('v-mini', h); enganchaCerrar(v, 'v-mini'); v.querySelector('[data-cierra]').onclick = () => cierraMini();
  v.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => pruebaClave(b.dataset.w)));
}
function pruebaClave(w) {
  const H = MINI.H, c = MINI.c; if (!H || H.fin) return;
  if (w === H.clave) {
    H.fin = true; play('raro'); vibra(40);
    c.hackeo = false; c.abierto = true; c.cosas = sorteaBotin(TABLAS.terminal); RAID.radar = 60;
    avisa(tr('Acceso concedido: el armario de servidores se abre y ves a los enemigos en el minimapa durante un minuto.'), 'bien');
    cierraMini(); RAID.registro = null; abreBotin(c, true); return;
  }
  H.intentos--; H.log.push([w, parecidas(w, H.clave)]); play('metal'); vibra(25);
  if (H.intentos <= 0) {
    H.fin = true; c.bloqueado = true; cierraMini(); RAID.registro = null;
    avisa(tr('¡Acceso denegado! Salta la alarma del terminal.'), 'malo'); oyeRuido(c.x, c.z, 35); play('alerta'); return;
  }
  pintaTerminal(); miniEstado(trf('%1: %2 de 5 letras en su sitio.', w, parecidas(w, H.clave)), 'oro');
}

/* ---------- LA TRAMPA ---------- */
const REGLAS_TRAMPA = [
  { t: 'Corte el cable que va solo (el único de su color).', crea: () => { const c = Object.keys(COLOR_CABLE).sort(() => Math.random() - 0.5); const l = [c[0], c[0], c[1], c[1], c[2]].sort(() => Math.random() - 0.5); return [l, l.findIndex(x => l.filter(y => y === x).length === 1)]; } },
  { t: 'Corte el último cable rojo.', crea: () => { const c = Object.keys(COLOR_CABLE); const l = [0, 1, 2, 3, 4].map(() => pick(c)); if (!l.includes('rojo')) l[entero(0, 4)] = 'rojo'; return [l, l.lastIndexOf('rojo')]; } },
  { t: 'Si hay un cable amarillo, corte el primero. Si no, corte el tercero.', crea: () => { const c = Object.keys(COLOR_CABLE); const l = [0, 1, 2, 3, 4].map(() => pick(c)); return [l, l.includes('amarillo') ? 0 : 2]; } },
];
function abreTrampa(t) {
  if (MINI.tipo || !t.viva) return;
  const R = pick(REGLAS_TRAMPA), [cables, bueno] = R.crea();
  Object.assign(MINI, { tipo: 'trampa', c: { x: t.x0, z: t.z0 }, T: t, t: 0, titulo: tr('DESACTIVAR TRAMPA'), D: { cables, bueno, regla: R.t, queda: 8, cortado: -1 } });
  const v = abreMini('<canvas class="mini-cv" width="128" height="128"></canvas><p class="term-regla">' + esc(tr('PEGATINA DE MICROBLIZZ')) + ': <b>«' + esc(tr(R.t)) + '»</b></p><div class="mini-barra">' + esc(tr('TIEMPO')) + '<i class="barra"><i id="mini-tiempo" style="background:var(--rk-mal)"></i></i></div><p class="mini-estado"></p>');
  miniEstado(tr('Toca el cable que hay que cortar.'), 'oro');
  MINI.cv.addEventListener('pointerdown', e => {
    e.preventDefault(); const D = MINI.D; if (!D || D.cortado >= 0) return;
    const r = MINI.cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 128;
    const i = Math.max(0, Math.min(4, Math.floor((x - 14) / 20))); D.cortado = i; play('metal');
    if (i === D.bueno) {
      t.viva = false; MOTOR.escena.remove(t.m); vibra(30); play('select');
      contenedor('cadaver', t.x0 + 0.6, t.z0, { nombre: 'Restos de la trampa', cosas: [nuevoObj('polvora', 1), nuevoObj('cables', 1)], abierto: true });
      miniEstado(tr('Desactivada. La pólvora y los cables son tuyos.'), 'bien'); setTimeout(() => { if (MINI.tipo === 'trampa') cierraMini(); }, 900);
    } else { miniEstado(tr('¡Ese no era!'), 'mal'); setTimeout(() => { if (MINI.T === t) { cierraMini(); explotaTrampa(t, t.x0, t.z0, 30); } }, 350); }
  });
}
function avanzaTrampa(dt) {
  const D = MINI.D; if (!D) return;
  if (D.cortado < 0) { D.queda -= dt; if (Math.random() < dt * 2) play('select'); if (D.queda <= 0) { const t = MINI.T; cierraMini(); avisa(tr('¡Se ha acabado el tiempo!'), 'malo'); explotaTrampa(t, t.x0, t.z0, 30); return; } }
  miniBarra('mini-tiempo', D.queda / 8);
  const g = MINI.g; g.fillStyle = '#10151a'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#4a5a3a'; g.fillRect(6, 6, 116, 30); g.fillStyle = '#3a4a2a'; g.fillRect(6, 30, 116, 6);
  g.fillStyle = Math.sin(MINI.t * 12) > 0 ? '#ff4b5c' : '#5a1a1a'; g.fillRect(56, 12, 16, 10);
  g.fillStyle = '#4a5a3a'; g.fillRect(6, 102, 116, 20);
  D.cables.forEach((col, i) => {
    const x = 18 + i * 20; g.fillStyle = COLOR_CABLE[col];
    if (D.cortado === i) { g.fillRect(x, 36, 6, 28); g.fillRect(x, 74, 6, 28); } else g.fillRect(x, 36, 6, 66);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + 4, 36, 2, 66);
  });
}

/* ---------- EL PUENTE ---------- */
function abrePuente(c) {
  if (MINI.tipo || c.puenteHecho) return;
  Object.assign(MINI, { tipo: 'puente', c, t: 0, titulo: tr('HACER UN PUENTE'), P: { x: 24, y: 104, dedo: false, chispa: 0, bx: 92, by: 44 } });
  abreMini('<canvas class="mini-cv" width="128" height="128"></canvas><p class="mini-estado"></p><div class="mini-barra">' + esc(tr('CHISPA')) + '<i class="barra"><i id="mini-chispa" style="background:var(--rk-oro)"></i></i></div>');
  miniEstado(tr('Arrastra la punta del cable azul hasta el borne y aguanta hasta que salte la chispa.'), 'oro');
  const punto = e => { const r = MINI.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 128, (e.clientY - r.top) / r.height * 128]; };
  MINI.cv.addEventListener('pointerdown', e => { e.preventDefault(); try { MINI.cv.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } const P = MINI.P; if (!P) return; const [x, y] = punto(e); P.dedo = true; P.x = x; P.y = y; });
  MINI.cv.addEventListener('pointermove', e => { const P = MINI.P; if (!P || !P.dedo) return; const [x, y] = punto(e); P.x = x; P.y = y; });
  for (const ev of ['pointerup', 'pointercancel']) MINI.cv.addEventListener(ev, () => { if (MINI.P) MINI.P.dedo = false; });
}
function avanzaPuente(dt) {
  const P = MINI.P, c = MINI.c; if (!P) return;
  // el borne tiembla (más con frío)
  const tiembla = 1.5 + Math.min(1, JUG.frio / 100) * 5;
  const bx = P.bx + Math.sin(MINI.t * 7) * tiembla, by = P.by + Math.cos(MINI.t * 5.3) * tiembla;
  const toca = Math.hypot(P.x - bx, P.y - by) < 9;
  P.chispa = Math.max(0, Math.min(1, P.chispa + (toca ? dt / 1.3 : -dt / 2)));
  if (toca && Math.random() < 0.5) play('select');
  miniBarra('mini-chispa', P.chispa);
  const g = MINI.g; g.fillStyle = '#1a1e24'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#2a3038'; g.fillRect(70, 20, 50, 60); g.fillStyle = '#3a3f46'; g.fillRect(74, 24, 42, 52);
  g.fillStyle = '#d8303a'; g.fillRect(118, 30, 10, 4); g.fillRect(bx, by - 2, 128 - bx, 4); g.fillStyle = '#c99a3a'; g.fillRect(bx - 4, by - 4, 8, 8);
  g.strokeStyle = '#3a6ad8'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 120); g.quadraticCurveTo(20, 80, P.x, P.y); g.stroke();
  g.fillStyle = '#c99a3a'; g.fillRect(P.x - 3, P.y - 3, 6, 6);
  if (toca) { g.fillStyle = '#ffe07a'; for (let i = 0; i < 5; i++) g.fillRect(bx + entre(-8, 8), by + entre(-8, 8), 2, 2); }
  if (P.chispa >= 1) {
    c.puenteHecho = true; play('raro'); vibra([30, 30, 60]);
    const nuevas = sorteaBotin(TABLAS.guantera); c.cosas = (c.cosas || []).concat(nuevas);
    RAID.alarmas.push({ x: c.x, z: c.z, t: 6, dura: 8 });
    avisa(tr('¡Arranca! Se abre la guantera… y en 6 segundos saltará la alarma. Aléjate o úsala para distraer.'), 'bien');
    cierraMini(); RAID.registro = null; abreBotin(c);
  }
}

;
// Fans of Ratkov · EL TUTORIAL: «El Patio del Refugio», un patio pequeño y seguro (fuera del Distrito, al este del mapa) donde un cartel
// te enseña paso a paso: andar, registrar, coger, disparar a un becario de prácticas que casi no pega, curarte, calentarte y salir.
// Se juega con un equipo prestado (lo tuyo no se toca) y al acabar BoomBeaver te da un premio. Sale la primera vez y se repite desde
// la pestaña INCURSIÓN.
'use strict';
const TUTO = { x0: 108, x1: 152, z0: -12, z1: 12, paso: 0, caja: null, becario: null, marca: null, t: 0 };
const TUTO_SALIDA = { id: 'patio', n: 'La puerta del refugio', x: 148, z: 0, r: 2.2, siempre: true };
const PREMIO_TUTO = { chapas: 300, obj: [['venda', 2], ['te', 1], ['m9', 30]] };

// el patio: muros de nieve, una caja, un bidón con fuego, unas dianas y la puerta del refugio
function construyeTutorial() {
  const o = new Obra(), { x0, x1, z0, z1 } = TUTO;
  const muro = (a, b, c, d) => { o.caja(Math.abs(c - a) || 1.2, 1.8, Math.abs(d - b) || 1.2, 0xd6dee8, (a + c) / 2, 0.9, (b + d) / 2); o.caja((Math.abs(c - a) || 1.2) + 0.1, 0.3, (Math.abs(d - b) || 1.2) + 0.1, 0xe8eef4, (a + c) / 2, 1.9, (b + d) / 2); solido(Math.min(a, c) - (a === c ? 0.6 : 0), Math.min(b, d) - (b === d ? 0.6 : 0), Math.max(a, c) + (a === c ? 0.6 : 0), Math.max(b, d) + (b === d ? 0.6 : 0), 1.8, 'muro'); };
  muro(x0, z0, x1, z0); muro(x0, z1, x1, z1); muro(x0, z0, x0, z1); muro(x1, z0, x1, -2.4); muro(x1, 2.4, x1, z1);
  // un suelo pisado
  const suelos = new Obra(); suelos.plano(x1 - x0, z1 - z0, textura(16, 16, g => { g.fillStyle = '#a8a49e'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#bcb8b2'; g.fillRect(0, 0, 8, 8); g.fillRect(8, 8, 8, 8); }), 11, 6, (x0 + x1) / 2, 0.03, 0, 0, true); MOTOR.escena.add(suelos.hecha(false));
  // la caja de las prácticas, el bidón, sacos para cubrirse y la puerta con su luz
  o.caja(1.2, 0.8, 0.8, 0x4a5a3a, 126, 0.4, -5); o.caja(1.22, 0.08, 0.82, 0x3a4a2a, 126, 0.82, -5); solido(125.4, -5.4, 126.6, -4.6, 0.8, 'bajo');
  TUTO.caja = contenedor('caja', 126, -4.1, { tuto: true, fijo: [['tuberia', 1], ['figura', 1], ['venda', 1], ['m9', 16], ['taza', 1]] });
  // la caja fuerte con cerradura (para el minijuego)
  o.caja(1.3, 1.3, 1.1, 0x07090c, 144, 0.65, 8.6); o.caja(1.2, 1.2, 1.0, 0x5c6670, 144, 0.65, 8.6); o.caja(0.5, 0.5, 0.06, 0xc99a3a, 144, 0.8, 8.06); solido(143.4, 8.1, 144.6, 9.1, 1.3, 'bajo');
  TUTO.fuerte = contenedor('caja_fuerte', 144, 7.6, { tuto: true, fijo: [['blizzcoin', 1], ['m9', 20]] });
  bidonFuego(o, 140, -6);
  sacos(o, 131, 4, 4, 0.2);
  for (const s of [-1, 1]) o.caja(0.3, 3, 0.3, 0x8a2a2a, 148.5, 1.5, s * 2.3); o.caja(0.4, 0.5, 5, 0x8a2a2a, 148.5, 3, 0);
  o.caja(1.4, 0.7, 0.1, 0xf9c531, 148.3, 3.1, 0, Math.PI / 2);
  for (let i = 0; i < 8; i++) arbolPelado(o, x0 + 4 + i * 5, z1 + 2 + (i % 2), 1, semilla(i + 3));
  MOTOR.escena.add(o.hecha());
  // el anillo que marca adonde ir
  const anillo = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 20), new THREE.MeshBasicMaterial({ color: 0xffcb3d, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
  anillo.rotation.x = -Math.PI / 2; anillo.position.y = 0.06; anillo.visible = false; MOTOR.escena.add(anillo); TUTO.marca = anillo;
}

// los pasos: qué dice el cartel (en el ordenador y en el móvil), adónde señala y cuándo se cumple
const PASOS_TUTO = [
  { t: 'Bienvenido al patio. Anda hasta el anillo amarillo.', pc: 'Anda con WASD o las flechas.', movil: 'Anda con la palanca de la izquierda.', donde: () => [121, 0], hecho: J => lejos(J.x, J.z, 121, 0) < 1.6 },
  { t: 'Ahora corre hasta el siguiente anillo. Correr gasta AGUANTE (la barra azul) y hace ruido, y corriendo no se puede disparar.', pcT: () => trf('Mantén %1 mientras andas.', nombreTecla(teclasDe('correr')[0])), movil: 'Lleva el dedo de la palanca bien lejos, más allá del aro: el aro se pone dorado.', donde: () => [133, -1], hecho: J => { if (J.corre) TUTO.corrio = true; return TUTO.corrio && lejos(J.x, J.z, 133, -1) < 1.6; } },
  { t: 'Esa caja militar tiene cosas. Regístrala: ponte al lado y espera a que se abra.', pc: 'Mantén E.', movil: () => (modoAuto() ? 'Toca el botón grande: junto a una caja se convierte en REGISTRAR.' : 'Toca REGISTRAR.'), donde: () => [126, -3.6], hecho: () => TUTO.caja.abierto },
  { t: 'Tu mochila es un Tetris: cada cosa tiene su forma. Arrastra cada objeto a tu mochila. Si algo no cabe, gíralo.', pc: 'Arrastra con el ratón. Para girar: R, o haz doble clic.', movil: 'Arrastra con el dedo. Para girar: toca dos veces, o el botón GIRAR mientras arrastras.', donde: () => [126, -3.6], hecho: () => TUTO.caja.cosas && !TUTO.caja.cosas.length },
  { t: 'Ahí viene un becario de prácticas. Casi no pega: dispárale hasta que caiga.', pc: 'Apunta con el ratón y haz clic (la pistola dispara una vez por clic).', movil: () => (modoAuto() ? 'Mantén el botón DISPARAR: apunta solo.' : 'Lleva la palanca derecha hacia él, hasta el borde.'), donde: () => (TUTO.becario ? [TUTO.becario.x, TUTO.becario.z] : null), empieza: () => { cierraTodas(); TUTO.becario = creaEnemigo('practicas', 140, 4); TUTO.becario.estado = 'busca'; TUTO.becario.obj = { x: JUG.x, z: JUG.z }; TUTO.becario.alerta = 0.9; }, hecho: () => TUTO.becario && !TUTO.becario.vivo },
  { t: 'Algunos cuerpos esconden algo. Registra al becario y toca ALGO ABULTA… REBUSCAR. Luego frota encima de lo que brilla, adelante y atrás.', pc: 'Frota arrastrando el ratón.', movil: 'Frota con el dedo.', donde: () => (TUTO.becario ? [TUTO.becario.x, TUTO.becario.z] : null), hecho: () => MAPA.contenedores.some(c => c.tipo === 'cadaver' && c.escondite && c.escondite.hecho) },
  { t: 'Ese becario está de espaldas y no te ha visto. Agáchate, acércate por detrás y despídelo de un golpe, sin hacer ruido. Hace falta un abrecartas: te hemos dejado uno en el bolsillo 2 (se mella con cada despido).', pcT: () => trf('%1 para agacharte y %2 para despedir.', nombreTecla(teclasDe('agacha')[0]), nombreTecla(teclasDe('despide')[0])), movil: 'Toca AGACHARSE, acércate por detrás y toca DESPEDIR.', donde: () => (TUTO.despistado && TUTO.despistado.vivo ? [TUTO.despistado.x, TUTO.despistado.z - 1.6] : null), empieza: () => { cierraTodas(); const e = creaEnemigo('practicas', 128, 9); e.a = 0; e.mod.grupo.rotation.y = 0; e.quieto = true; TUTO.despistado = e; }, hecho: () => TUTO.despistado && !TUTO.despistado.vivo },
  { t: 'Te ha rozado y estás sangrando: la vida baja sola. Ponte una venda.', pc: 'Pulsa 1 (la venda está en el primer bolsillo).', movil: 'Toca el bolsillo 1, el de la venda.', empieza: () => { cierraTodas(); JUG.sangra = true; JUG.vida = Math.min(JUG.vida, 70); if (!cuantos(RAID.bolsillos, 'venda')) RAID.bolsillos[0] = { id: 'venda', n: 1 }; }, hecho: J => !J.sangra },
  { t: 'Hace mucho frío. Mira la barra de FRÍO: si llega al final, pierdes vida. Métete en el círculo naranja del bidón con fuego y frótate las manos.', pcT: () => trf('Pulsa %1 muchas veces seguidas.', nombreTecla(teclasDe('accion')[0])), movil: 'Toca FROTAR MANOS muchas veces seguidas.', donde: () => [140, -4.4], empieza: () => { JUG.frio = Math.max(JUG.frio, 75); }, hecho: J => J.frio < 25 },
  { t: 'Con las manos calientes, abre la caja fuerte. Toca cuando la aguja pase por la zona dorada. Si fallas, haces ruido; con frío, te tiemblan las manos.', pcT: () => trf('%1 para tocar.', nombreTecla(teclasDe('accion')[0])), movil: 'Toca ¡AHORA! o la cerradura.', donde: () => [144, 7.4], hecho: () => TUTO.fuerte.abierto },
  { t: 'Ya sabes lo básico. Sal por la puerta del refugio: quédate dentro unos segundos. En el Distrito habrá que salir antes de la ventisca.', pc: '', movil: '', donde: () => [TUTO_SALIDA.x, TUTO_SALIDA.z], hecho: () => false },
];

function empiezaTutorial() {
  const cf = document.getElementById('scr-confirm'); if (cf) cf.hidden = true;
  // un equipo prestado: lo tuyo se queda en el refugio, sin tocar
  RAID.tuto = true;
  RAID.eq = { arma1: { id: 'pistola', n: 1, mods: {}, bal: 8 }, arma2: null, chaleco: null, casco: null, mochila: { id: 'mochila-p', n: 1 } };
  RAID.mochila = [{ id: 'm9', n: 24 }]; RAID.bolsillos = [{ id: 'venda', n: 1 }, { id: 'abrecartas', n: 1, dur: 4 }, null]; RAID.rinonera = [];
  colocaTodo(RAID.mochila, casillasMochila(RAID.eq));
  RAID.dur = 99999; RAID.t = 0; RAID.ventisca = 0; RAID.dano = 0; RAID.deDonde = null; RAID.registro = null; RAID.salida = null; RAID.abierto = null;
  RAID.cuentas = { bajas: 0, carroneros: 0, auditor: 0, lag: 0 }; RAID.valorEntrada = 0; RAID.salidas = { patio: true };
  MAPA.contenedores = MAPA.contenedores.filter(c => c.tipo !== 'cadaver');
  TUTO.caja.abierto = false; TUTO.caja.cosas = null; TUTO.caja.dim = null;
  TUTO.fuerte.abierto = false; TUTO.fuerte.cosas = null; TUTO.fuerte.dim = null; TUTO.fuerte.cerradura = true;
  limpiaEnemigos(); limpiaBalas(); quitaJugador();
  ALCANCE.set = null;   // en el patio no hay huecos cerrados: sin mapa de alcance
  creaJugador(112, 0, Math.PI / 2);
  el('titulo').hidden = true; el('refugio').hidden = true;
  RAID.activa = true; MOTOR.escena.fog.near = 50; MOTOR.escena.fog.far = 95;
  muestraHud(true); musica('olvidados'); document.body.classList.add('en-tuto');
  TUTO.paso = -1; TUTO.corrio = false; TUTO.despistado = null; siguientePaso();
}
function siguientePaso() {
  TUTO.paso++; const P = PASOS_TUTO[TUTO.paso]; if (!P) return;
  if (P.empieza) P.empieza();
  // el texto de ayuda: en español (se traduce aquí) o ya traducido (pcT/movilT, cuando lleva la tecla que hayas elegido)
  const lado = ENT.tactil ? 'movil' : 'pc', ya = P[lado + 'T'], cr = P[lado];
  const extra = ya ? ya() : tr((typeof cr === 'function' ? cr() : cr) || '');
  el('h-tuto').innerHTML = '<span>' + esc(trf('PASO %1 DE %2', TUTO.paso + 1, PASOS_TUTO.length)) + '</span><b>' + esc(tr(P.t)) + '</b>' + (extra ? '<em>' + esc(extra) + '</em>' : '');
  el('h-tuto').hidden = false; if (TUTO.paso) play('levelup');
}
function avanzaTutorial(dt) {
  const J = JUG, P = PASOS_TUTO[TUTO.paso]; if (!J || !P) return;
  // en el patio no se muere nadie
  if (J.vida < 15) J.vida = 15;
  const d = P.donde && P.donde();
  TUTO.marca.visible = !!d; if (d) { TUTO.marca.position.x = d[0]; TUTO.marca.position.z = d[1]; TUTO.t += dt; TUTO.marca.scale.setScalar(1 + Math.sin(TUTO.t * 5) * 0.12); }
  if (P.hecho(J)) siguientePaso();
}
function terminaTutorial() {
  RAID.activa = false; RAID.tuto = false; cierraTodas(); vientoCalla(); el('h-tuto').hidden = true; TUTO.marca.visible = false; document.body.classList.remove('en-tuto');
  const primera = !SAVE.visto.tuto; SAVE.visto.tuto = true;
  if (primera) { SAVE.chapas += PREMIO_TUTO.chapas; for (const [id, n] of PREMIO_TUTO.obj) meterAlijo(nuevoObj(id, n)); }
  guardaPartida(); musica('win'); muestraHud(false);
  let h = '<div class="fin bien"><p class="fin-pre">' + esc(tr('¡TUTORIAL SUPERADO!')) + '</p><h2>' + esc(tr('Ya sabes registrar, disparar, curarte y salir. Ahora, al Distrito Microblizz.')) + '</h2>';
  if (primera) h += '<h4>' + esc(tr('EL PREMIO DE BOOMBEAVER')) + '</h4><div class="lista corta"><div class="fila-obj r1">' + imgObj('_chapa') + '<div class="fo-t"><b>' + miles(PREMIO_TUTO.chapas) + ' ' + esc(tr('chapas')) + '</b></div></div>' + PREMIO_TUTO.obj.map(([id, n]) => filaObj(nuevoObj(id, n), '')).join('') + '</div>';
  h += '<p class="nota">' + esc(tr('Consejo: empieza en dificultad Becario (Opciones). Cuando te sientas fuerte, pásate a Normal.')) + '</p>';
  h += '<button type="button" class="btn-grande" id="fin-ok">' + esc(tr('VOLVER AL REFUGIO')) + '</button></div>';
  const v = abreVentana('v-fin', h);
  el('fin-ok').onclick = () => { play('select'); v.hidden = true; quitaJugador(); limpiaEnemigos(); limpiaBalas(); abreRefugio('incursion'); };
}

;
// Fans of Ratkov · EL REFUGIO (1): las pestañas, preparar la incursión (lo que llevas, tu animal, el kit gratis si te has quedado sin
// nada), el alijo (equipar, llenar la mochila, los bolsillos y la riñonera) y los retratos del escuadrón (se pintan una vez con el motor).
'use strict';
let PESTANA = 'incursion';
function abreRefugio(p = PESTANA) {
  el('titulo').hidden = true; el('refugio').hidden = false; muestraHud(false); musica(SAVE.menuMus || 'olvidados');
  // la primera vez se ofrece el tutorial
  if (!SAVE.visto.tuto && !SAVE.visto.ofrecido) { SAVE.visto.ofrecido = true; guardaPartida(); setTimeout(() => confirmBox(tr('¿EMPEZAMOS POR EL TUTORIAL?'), esc(tr('Un patio tranquilo donde aprendes a andar, registrar, disparar, curarte y salir. Tarda un par de minutos y BoomBeaver te da un premio.')), tr('IR AL TUTORIAL'), empiezaTutorial), 300); }
  cambiaPestana(p);
}
function cambiaPestana(p) {
  PESTANA = p;
  document.querySelectorAll('#r-pestanas button').forEach(b => b.classList.toggle('activa', b.dataset.p === p));
  pon2('r-chapas', miles(SAVE.chapas));
  const f = { incursion: pintaIncursion, alijo: pintaAlijo, mercader: pintaMercader, banco: pintaBanco, taller: pintaTaller, mejoras: pintaMejoras, escuadron: pintaEscuadron, encargos: pintaEncargos }[p];
  el('r-cuerpo').innerHTML = ''; f(el('r-cuerpo')); el('r-cuerpo').scrollTop = 0;
}
function repinta() { const y = el('r-cuerpo').scrollTop; cambiaPestana(PESTANA); el('r-cuerpo').scrollTop = y; }
const pon2 = (id, t) => { el(id).textContent = t; };
const conClick = (raiz, f) => raiz.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => f(b.dataset.a, b.dataset.i, b)));

/* ---------- retratos: el modelo 3D pintado una vez en pequeño ---------- */
const RETRATOS = {};
function retrato(tipo, esAnimal = true) {
  const k = tipo + (esAnimal ? '' : '-e'); if (RETRATOS[k]) return RETRATOS[k];
  const N = 96, rt = new THREE.WebGLRenderTarget(N, N), esc3 = new THREE.Scene(), p = montaPersonaje(tipo, esAnimal);
  ponArma(p, esAnimal ? 'fusil' : TIPOS_ENEMIGO[tipo].arma); p.grupo.rotation.y = 0.5; esc3.add(p.grupo);
  esc3.add(new THREE.HemisphereLight(0xdfe8f4, 0x50586a, 0.9)); const s = new THREE.DirectionalLight(0xffffff, 0.6); s.position.set(-3, 5, 6); esc3.add(s);
  const alto = (tipo === 'auditor' ? 4.4 : 3.6), cam = new THREE.OrthographicCamera(-alto / 2, alto / 2, alto / 2, -alto / 2, 0.1, 50);
  cam.position.set(0, alto / 2 + 0.6, 10); cam.lookAt(0, alto / 2 - 0.1, 0);
  MOTOR.r.setRenderTarget(rt); MOTOR.r.setClearColor(0x000000, 0); MOTOR.r.clear(); MOTOR.r.render(esc3, cam); MOTOR.r.setRenderTarget(null); MOTOR.r.setClearColor(0x000000, 1);
  const px = new Uint8Array(N * N * 4); MOTOR.r.readRenderTargetPixels(rt, 0, 0, N, N, px);
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4; for (let i = 0; i < 4; i++) img.data[b + i] = px[a + i]; }
  // contorno de un punto, como en el juego
  const d = img.data, solido2 = i => d[i * 4 + 3] > 10, borde = [];
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (!solido2(i) && (solido2(i - 1) || solido2(i + 1) || solido2(i - N) || solido2(i + N))) borde.push(i); }
  for (const i of borde) { d[i * 4] = 18; d[i * 4 + 1] = 14; d[i * 4 + 2] = 24; d[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); rt.dispose();
  return (RETRATOS[k] = c.toDataURL());
}

/* ---------- INCURSIÓN: preparar y entrar ---------- */
function pintaIncursion(raiz) {
  const eq = SAVE.equipo, A = ANIMALES[SAVE.animal], cas = casillasMochila();
  const peso = pesoEncima(eq, SAVE.mochila, SAVE.bolsillos, SAVE.rinonera);
  const sinNada = !eq.arma1 && !eq.arma2 && !SAVE.alijo.some(o => o && ARMAS[o.id]);
  let h = '<section class="tarjeta prepara"><img class="retrato" alt="" src="' + retrato(SAVE.animal) + '"><div><p class="sup">' + esc(tr(A.rol)) + '</p><h2>' + esc(A.n) + '</h2><p>' + esc(tr(A.d)) + '</p>' +
    '<p class="datos">' + esc(tr('VIDA')) + ' <b>' + A.vida + '</b> · ' + esc(tr('MOCHILA')) + ' <b>' + cas.w + '×' + cas.h + '</b> ' + esc(tr('casillas')) + ' · ' + esc(tr('PESO')) + ' <b>' + peso.toFixed(1) + '</b>/' + PESO_LIBRE + ' kg</p></div></section>';
  h += '<section class="tarjeta"><h3>' + esc(tr('LO QUE LLEVAS')) + '</h3><div class="lista">';
  for (const [k, n] of [['arma1', 'ARMA 1'], ['arma2', 'ARMA 2'], ['chaleco', 'CHALECO'], ['casco', 'CASCO'], ['mochila', 'MOCHILA']]) {
    const o = eq[k]; h += o ? filaObj(o, '', '<em>' + esc(tr(n)) + '</em>' + avisoMunicion(o)) : '<div class="fila-obj hueco"><i class="ic"></i><div class="fo-t"><b>' + esc(tr(n)) + '</b><span>' + esc(tr('vacío')) + '</span></div></div>';
  }
  h += '</div><p class="nota">' + esc(trf('En la mochila: %1 de %2 casillas. En los bolsillos: %3.', casillasUsadas(SAVE.mochila), totalCasillas(cas), casillasUsadas(SAVE.bolsillos))) + '</p>';
  h += '<button type="button" class="btn" data-a="alijo">' + esc(tr('CAMBIAR EN EL ALIJO')) + '</button></section>';
  if (sinNada) h += '<section class="tarjeta aviso-t"><h3>' + esc(tr('KIT DE REINSERCIÓN LABORAL')) + '</h3><p>' + esc(tr('Microblizz te regala una pistola, unas balas y una venda para que vuelvas al trabajo. Qué detalle.')) + '</p><button type="button" class="btn" data-a="kit">' + esc(tr('ACEPTAR EL KIT')) + '</button></section>';
  h += '<section class="tarjeta' + (SAVE.visto.tuto ? '' : ' aviso-t') + '"><h3>' + esc(tr('TUTORIAL: EL PATIO DEL REFUGIO')) + (SAVE.visto.tuto ? ' <small class="bien">' + esc(tr('HECHO')) + '</small>' : '') + '</h3><p>' + esc(tr('Aprende lo básico en un sitio seguro: andar, registrar, disparar, curarte, calentarte y salir.')) + '</p><button type="button" class="btn" data-a="tuto">' + esc(tr(SAVE.visto.tuto ? 'REPETIR EL TUTORIAL' : 'EMPEZAR EL TUTORIAL')) + '</button></section>';
  // el seguro de Phony: pagas antes de entrar; si caes, te devuelve lo que llevabas puesto… casi siempre
  const prS = precioSeguro();
  h += '<section class="tarjeta"><h3>' + esc(tr('SEGURO DE PHONY')) + (SAVE.seguro ? ' <small class="bien">' + esc(tr('CONTRATADO')) + '</small>' : '') + '</h3><p>' + esc(tr('Si caes, Phony te devuelve lo que llevas puesto (armas, chaleco, casco y mochila, sin lo de dentro). Casi siempre: a veces pierde el papeleo.')) + '</p>' + (SAVE.seguro ? '<p class="datos">' + esc(tr('Vale para la próxima incursión.')) + '</p>' : (paseVip() ? '<button type="button" class="btn" data-a="seguro"' + (SAVE.chapas < prS ? ' disabled' : '') + '>' + esc(trf('CONTRATAR (%1 chapas)', miles(prS))) + '</button>' : botonVip('CONTRATAR', 'seguro', 'btn'))) + '</section>';
  h += '<section class="tarjeta"><h3>' + esc(tr('EL DISTRITO MICROBLIZZ')) + '</h3><p>' + esc(tr('Entras por un sitio al azar. Tienes 9 minutos antes de que llegue la ventisca. Salidas: el metro (siempre), el puente del este (algunos días) y la alcantarilla (con palanca). Si caes, pierdes lo que llevas; la riñonera se salva.')) + '</p>' +
    '<p class="datos">' + esc(tr('DIFICULTAD')) + ': <b>' + esc(tr(dif().n)) + '</b> ' + boton('CAMBIAR', 'dif', 0) + '</p><button type="button" class="btn-grande" data-a="entra">' + esc(tr('ENTRAR AL DISTRITO')) + '</button></section>';
  const c = SAVE.cuentas;
  h += '<section class="tarjeta"><h3>' + esc(tr('TU HISTORIAL')) + '</h3><div class="fin-datos"><div><b>' + c.incursiones + '</b><span>' + esc(tr('INCURSIONES')) + '</span></div><div><b>' + c.salidas + '</b><span>' + esc(tr('SALIDAS')) + '</span></div><div><b>' + c.bajas + '</b><span>' + esc(tr('BAJAS')) + '</span></div><div><b>' + miles(c.mejor) + '</b><span>' + esc(tr('MEJOR BOTÍN')) + '</span></div></div></section>';
  raiz.innerHTML = h;
  conClick(raiz, a => {
    if (a === 'alijo') cambiaPestana('alijo');
    if (a === 'kit') { SAVE.equipo.arma1 = Object.assign(nuevoObj('pistola'), { bal: 8 }); meter(SAVE.mochila, nuevoObj('m9', 24), casillasMochila()); meter(SAVE.bolsillos, nuevoObj('venda', 1), 3); if (!SAVE.equipo.mochila) SAVE.equipo.mochila = nuevoObj('mochila-p'); guardaPartida(); play('compra'); toast(tr('Microblizz te desea un feliz regreso al trabajo.'), true); repinta(); }
    if (a === 'entra') entraAlDistrito();
    if (a === 'seguro' && !paseVip()) { avisoVip(); return; }
    if (a === 'seguro' && !SAVE.seguro && SAVE.chapas >= prS) { SAVE.chapas -= prS; SAVE.seguro = true; guardaPartida(); play('compra'); toast(tr('Phony: «Firmado. Tu equipo está en buenas manos. Las mías.»'), true); repinta(); }
    if (a === 'tuto') { play('go'); empiezaTutorial(); }
    if (a === 'dif') { AJUSTES.dificultad = AJUSTES.dificultad === 'normal' ? 'becario' : 'normal'; guardaAjustes(); play('select'); repinta(); }
  });
}
const PUESTO = ['arma1', 'arma2', 'chaleco', 'casco', 'mochila'];
const precioSeguro = () => Math.max(60, Math.round(PUESTO.reduce((t, k) => t + valorDe(SAVE.equipo[k]), 0) * 0.2));
function avisoMunicion(o) {
  const st = statsArma(o); if (!st || st.anom === 'crack') return '';
  const n = cuantos(SAVE.mochila, st.cal) + cuantos(SAVE.bolsillos, st.cal);
  return n < st.carg ? '<span class="malo">' + esc(trf('Te quedan pocas %1 en la mochila (%2).', nombreDe(st.cal).toLowerCase(), n)) + '</span>' : '';
}
function entraAlDistrito() {
  const eq = SAVE.equipo;
  const go = () => { play('go'); el('refugio').hidden = true; empiezaIncursion(); };
  if (!eq.arma1 && !eq.arma2) { confirmBox(tr('¿SIN ARMA?'), esc(tr('Vas a entrar sin arma. Puedes registrar y huir, pero no defenderte.')), tr('ENTRAR IGUAL'), go); return; }
  go();
}

/* ---------- ALIJO ---------- */
let FILTRO_ALIJO = 'todo';
const FILTROS = { todo: () => true, armas: o => ['arma', 'mod', 'anom'].includes(OBJ[o.id].t), equipo: o => ['chaleco', 'casco', 'mochila', 'llave'].includes(OBJ[o.id].t), uso: o => ['med', 'granada', 'muni'].includes(OBJ[o.id].t), material: o => OBJ[o.id].t === 'material', botin: o => OBJ[o.id].t === 'botin' };
const NOMBRE_FILTRO = { todo: 'TODO', armas: 'ARMAS', equipo: 'EQUIPO', uso: 'USAR', material: 'MATERIAL', botin: 'BOTÍN' };
function pintaAlijo(raiz) {
  const eq = SAVE.equipo, cas = casillasMochila();
  let h = '<section class="tarjeta"><h3>' + esc(tr('LO QUE LLEVAS')) + ' <small>' + esc(trf('%1 kg', pesoEncima(eq, SAVE.mochila, SAVE.bolsillos, SAVE.rinonera).toFixed(1))) + '</small></h3><div class="lista">';
  for (const [k, n] of [['arma1', 'ARMA 1'], ['arma2', 'ARMA 2'], ['chaleco', 'CHALECO'], ['casco', 'CASCO'], ['mochila', 'MOCHILA']]) {
    const o = eq[k]; h += o ? filaObj(o, boton('AL ALIJO', 'qeq', k), '<em>' + esc(tr(n)) + '</em>') : '<div class="fila-obj hueco"><i class="ic"></i><div class="fo-t"><b>' + esc(tr(n)) + '</b><span>' + esc(tr('vacío')) + '</span></div></div>';
  }
  // la mochila Tetris: aquí, en el refugio, sí hay ORDENAR
  h += '</div><h4>' + esc(trf('MOCHILA (%1 de %2)', casillasUsadas(SAVE.mochila), totalCasillas(cas))) + ' ' + boton('ORDENAR', 'ordena', 0, 'oro') + boton('VACIAR', 'vacia', 0) + '</h4>';
  h += '<div class="rejillas"><div class="bloque-rej"><div data-sitio="moch"></div></div><div class="fila-rej"><div><h5>' + esc(tr('BOLSILLOS')) + '</h5><div class="bols"><div data-sitio="b0"></div><div data-sitio="b1"></div><div data-sitio="b2"></div></div></div>';
  h += '<div><h5>' + esc(tr('RIÑONERA')) + ' <small>' + esc(tr('no se pierde nunca')) + '</small></h5><div data-sitio="rin"></div></div></div></div><div class="rej-info fila-obj"></div></section>';
  // el alijo
  const lista = SAVE.alijo.map((o, i) => [o, i]).filter(([o]) => o && FILTROS[FILTRO_ALIJO](o));
  h += '<section class="tarjeta"><h3>' + esc(tr('ALIJO')) + ' <small>' + esc(trf('%1 de %2 casillas', casillasUsadas(SAVE.alijo), ALIJO_MAX)) + '</small></h3><div class="filtros">' + Object.keys(FILTROS).map(f => '<button type="button" class="mini' + (f === FILTRO_ALIJO ? ' activa' : '') + '" data-a="filtro" data-i="' + f + '">' + esc(tr(NOMBRE_FILTRO[f])) + '</button>').join('') + '</div><div class="lista">';
  if (!lista.length) h += '<p class="vacio">' + esc(tr('Aquí no hay nada.')) + '</p>';
  for (const [o, i] of lista) {
    const D = OBJ[o.id]; let b = '';
    if (D.t === 'arma') b += boton('ARMA 1', 'e1', i, 'bien') + boton('ARMA 2', 'e2', i, 'bien');
    if (['chaleco', 'casco', 'mochila'].includes(D.t)) b += boton('PONER', 'pon', i, 'bien');
    if (['med', 'granada', 'muni'].includes(D.t)) b += boton('BOLSILLO', 'abo', i);
    b += boton('MOCHILA', 'amo', i);
    if (!ARMAS[o.id] && (o.n === 1 || apilable(o))) b += boton('RIÑONERA', 'ari', i);
    h += filaObj(o, b);
  }
  h += '</div></section>';
  raiz.innerHTML = h;
  conClick(raiz, (a, i) => accionAlijo(a, i));
  // las cuadrículas de lo que llevas
  const q = id => raiz.querySelector('[data-sitio="' + id + '"]');
  const sitios = [{ id: 'moch', raiz: q('moch'), lista: SAVE.mochila, dim: cas }, ...[0, 1, 2].map(i => ({ id: 'b' + i, raiz: q('b' + i), lista: SAVE.bolsillos, i })), { id: 'rin', raiz: q('rin'), lista: SAVE.rinonera, dim: DIM_RINONERA, acepta: o => !ARMAS[o.id] }];
  const info = raiz.querySelector('.rej-info'), C = casillaPara(Math.min(raiz.clientWidth - 48, 460), Math.max(cas.w, 5));
  const pintaInfoR = (o, s) => { info.innerHTML = htmlInfo(o, o ? boton('AL ALIJO', 'alalijo', 0) + (s && s.dim ? boton('GIRAR', 'girar', 0) : '') : ''); info.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => { if (b.dataset.a === 'girar') return giraEnSitio(o); if (meterAlijo(o)) return toast(tr('El alijo está lleno.')); quitaDe(s, o); REJ.sel = null; guardaPartida(); repinta(); })); };
  montaRejillas(sitios, { C, alCambiar: () => { guardaPartida(); repinta(); }, alElegir: pintaInfoR });
  pintaInfoR(REJ.sel, REJ.sel && sitioDePieza(REJ.sel));
}
function accionAlijo(a, i) {
  const eq = SAVE.equipo, cas = casillasMochila(), al = SAVE.alijo;
  const alAlijo = o => { if (meterAlijo(o)) { toast(tr('El alijo está lleno.')); return false; } return true; };
  if (a === 'filtro') { FILTRO_ALIJO = i; return repinta(); }
  if (a === 'qeq') { const o = eq[i]; if (o && alAlijo(o)) { eq[i] = null; if (i === 'mochila') sobraMochila(); } }
  if (a === 'vacia') { for (const o of SAVE.mochila.slice()) if (o && alAlijo(o)) SAVE.mochila.splice(SAVE.mochila.indexOf(o), 1); }
  if (a === 'ordena') { if (ordenaRejilla(SAVE.mochila, cas)) toast(tr('Mochila ordenada.'), true); else toast(tr('ORDENAR lo dejaba peor, como el último parche. Te lo dejo como estaba.')); }
  const o = al[+i];
  if (o && (a === 'e1' || a === 'e2' || a === 'pon')) {
    const k = a === 'e1' ? 'arma1' : a === 'e2' ? 'arma2' : OBJ[o.id].t;
    const viejo = eq[k]; eq[k] = o; al[+i] = viejo || null; if (k === 'mochila') sobraMochila(); play('recarga');
  }
  if (o && a === 'amo') { const r = meter(SAVE.mochila, o, cas); if (r === o.n) toast(tr('No cabe en la mochila.')); else if (r) o.n = r; else al[+i] = null; }
  if (o && a === 'abo') { const r = meter(SAVE.bolsillos, o, 3); if (r === o.n) toast(tr(celdasDe(o.id) > 1 ? 'En los bolsillos solo cabe lo de una casilla.' : 'Los bolsillos están llenos.')); else if (r) o.n = r; else al[+i] = null; }
  if (o && a === 'ari') { const r = meter(SAVE.rinonera, o, DIM_RINONERA); if (r === o.n) toast(tr('La riñonera está llena.')); else if (r) o.n = r; else al[+i] = null; }
  compacta(al); compacta(SAVE.mochila); guardaPartida(); play('select'); repinta();
}
// si la mochila nueva es más pequeña, lo que sobra vuelve al alijo
function sobraMochila() {
  for (const o of colocaTodo(SAVE.mochila, casillasMochila())) if (meterAlijo(o)) toast(tr('El alijo está lleno: algo se ha quedado fuera.'));
}

;
// Fans of Ratkov · INSTALAR como app en el móvil y jugar sin conexión (como los demás juegos de la serie). Opciones → «Instalar»: si el
// navegador deja, sale su ventana; si no (iPhone, o el navegador de dentro de otra app), se explica cómo hacerlo a mano. La ventana del
// navegador solo sale si se pide dentro de un toque: por eso instala() se llama desde el propio botón.
'use strict';
const INSTALAR = (() => {
  const web = (location.protocol === 'https:' || location.hostname === 'localhost') && window.self === window.top;
  const yaInstalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const dentroDeOtraApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|Twitter|; wv\)/i.test(navigator.userAgent);
  let evento = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); evento = e; });
  window.addEventListener('appinstalled', () => { evento = null; });
  // devuelve el texto que hay que enseñar (o null si ha salido la ventana del navegador)
  function instala() {
    if (yaInstalada()) return 'Ya lo estás usando como app.';
    if (evento) { const e = evento; evento = null; e.prompt(); return null; }
    if (!web) return 'Ábrelo desde la web del juego para poder instalarlo.';
    if (dentroDeOtraApp) return 'Desde aquí no se puede instalar. Abre el enlace en Chrome o en Safari y vuelve a Opciones.';
    return ios ? 'En iPhone, con Safari: toca Compartir (el cuadrado con la flecha) y luego «Añadir a pantalla de inicio».'
      : 'En Android, con Chrome: toca el menú (los tres puntos, arriba a la derecha) y luego «Instalar aplicación». En el ordenador, el icono de instalar de la barra de direcciones.';
  }
  return { instala, yaInstalada };
})();

;
// Fans of Ratkov · EL REFUGIO (2): BoomBeaver el mercader (comprar y vender), el banco (fabricar con lo que traes), el taller (montar piezas
// y anomalías bugueadas: cuesta chapas y a veces deja un efecto secundario), el escuadrón (elegir y desbloquear animales), los encargos,
// las opciones y el cómo se juega.
'use strict';
/* ---------- MERCADER ---------- */
function pintaMercader(raiz) {
  let h = '<section class="tarjeta prepara"><img class="retrato" alt="" src="' + retratoCastor() + '"><div><p class="sup">' + esc(tr('EL MERCADER')) + '</p><h2>BoomBeaver</h2><p>' + esc(tr('«Compro de todo y vendo lo justo. Si explota, no se devuelve.» Paga la mitad de lo que vale, más o menos.')) + '</p></div></section>';
  h += '<section class="tarjeta"><h3>' + esc(tr('COMPRAR')) + '</h3><div class="lista">';
  for (const id of TIENDA) { const n = lotesTienda[id] || 1, precio = precioCompra(id) * n; h += filaObj(Object.assign(nuevoObj(id, n), ARMAS[id] ? { bal: 0 } : {}), '<button type="button" class="mini bien" data-a="compra" data-i="' + id + '"' + (SAVE.chapas < precio ? ' disabled' : '') + '>' + miles(precio) + '</button>'); }
  h += '</div></section><section class="tarjeta"><h3>' + esc(tr('VENDER')) + ' ' + boton('VENDER TODO EL BOTÍN', 'vbotin', 0, 'bien') + '</h3><div class="lista">';
  const lista = SAVE.alijo.map((o, i) => [o, i]).filter(([o]) => o);
  if (!lista.length) h += '<p class="vacio">' + esc(tr('No tienes nada en el alijo.')) + '</p>';
  for (const [o, i] of lista) h += filaObj(o, '<button type="button" class="mini" data-a="vende" data-i="' + i + '">' + esc(tr('VENDER')) + ' ' + miles(Math.round(valorDe(o) * PAGA)) + '</button>');
  h += '</div></section>';
  raiz.innerHTML = h;
  conClick(raiz, (a, i) => {
    if (a === 'compra') { const n = lotesTienda[i] || 1, precio = precioCompra(i) * n; if (SAVE.chapas < precio) return; const o = nuevoObj(i, n); if (meterAlijo(o)) { toast(tr('El alijo está lleno.')); return; } SAVE.chapas -= precio; play('compra'); }
    if (a === 'vende') { const o = SAVE.alijo[+i]; if (!o) return; SAVE.chapas += Math.round(valorDe(o) * PAGA); SAVE.alijo[+i] = null; compacta(SAVE.alijo); play('compra'); }
    if (a === 'vbotin') { let t = 0; SAVE.alijo = SAVE.alijo.filter(o => { if (o && OBJ[o.id].t === 'botin') { t += Math.round(valorDe(o) * PAGA); return false; } return true; }); if (!t) { toast(tr('No tienes botín para vender.')); return; } SAVE.chapas += t; play('compra'); toast(trf('+%1 chapas', miles(t)), true); }
    guardaPartida(); repinta();
  });
}
// BoomBeaver no está en el escuadrón: su retrato se dibuja aparte con el mismo sistema
function retratoCastor() {
  if (RETRATOS.castor) return RETRATOS.castor;
  ANIMAL_MODELO.castor = o => {
    cuerpoBase(o, { chaqueta: 0x8a5a33, chaleco: 0x6b4a2e, bufanda: 0xe2463b, mochila: { c: 0xd8b030, h: 0.5, w: 0.5 } });
    const c = cabezaBase(o, { pelo: 0x8a5a33, hocico: 0xc79a6b, nariz: 0x4e3420 });
    c(0.2, 0.12, 0.04, 0xf1e3c6, 0, -0.24, 0.36); for (const s of [-1, 1]) c(0.14, 0.12, 0.08, 0x6b4a2e, s * 0.27, 0.24, 0);
    c(0.66, 0.18, 0.56, 0xe2463b, 0, 0.27, 0); c(0.7, 0.05, 0.3, 0xe2463b, 0, 0.2, 0.3);
    const k = en(o, [0, 0, 0]); k(0.5, 0.12, 0.9, 0x4e3420, 0, 0.3, -0.6, -0.3);
    return { pantalon: 0x4e3420 };
  };
  ANIMALES.castor = ANIMALES.castor || { n: 'BoomBeaver' };
  return (RETRATOS.castor = retrato('castor'));
}

/* ---------- BANCO ---------- */
function pintaBanco(raiz) {
  let h = '<section class="tarjeta"><h3>' + esc(tr('EL BANCO DE TRABAJO')) + '</h3><p>' + esc(tr('Fabrica con lo que tengas en el alijo. Lo que sale va al alijo.')) + '</p></section><section class="tarjeta"><div class="lista">';
  RECETAS.forEach((r, i) => {
    const puede = r.con.every(([id, n]) => cuantos(SAVE.alijo, id) >= n);
    const pide = r.con.map(([id, n]) => '<span class="' + (cuantos(SAVE.alijo, id) >= n ? 'si' : 'no') + '">' + imgObj(id) + n + '/' + cuantos(SAVE.alijo, id) + '</span>').join('');
    h += filaObj(nuevoObj(r.sale[0], r.sale[1]), '<button type="button" class="mini bien" data-a="hace" data-i="' + i + '"' + (puede ? '' : ' disabled') + '>' + esc(tr('FABRICAR')) + '</button>', '<div class="pide">' + pide + '</div>');
  });
  h += '</div></section>';
  raiz.innerHTML = h;
  conClick(raiz, (a, i) => {
    const r = RECETAS[+i]; if (!r.con.every(([id, n]) => cuantos(SAVE.alijo, id) >= n)) return;
    const o = nuevoObj(r.sale[0], r.sale[1]); if (!cabe(SAVE.alijo, o, ALIJO_MAX)) { toast(tr('El alijo está lleno.')); return; }
    for (const [id, n] of r.con) quitar(SAVE.alijo, id, n); compacta(SAVE.alijo); o.fir = true; meterAlijo(o); // lo fabricado cuenta como encontrado
    play('fabrica'); toast(trf('Fabricado: %1', nombreDe(o.id)), true); guardaPartida(); repinta();
  });
}

/* ---------- TALLER ---------- */
let TALLER_SEL = 'arma1';
function armaTaller(k) { return k === 'arma1' || k === 'arma2' ? SAVE.equipo[k] : SAVE.alijo[+k]; }
function pintaTaller(raiz) {
  const armas = [['arma1', SAVE.equipo.arma1], ['arma2', SAVE.equipo.arma2], ...SAVE.alijo.map((o, i) => [String(i), o])].filter(([, o]) => o && ARMAS[o.id]);
  if (!armas.find(([k]) => k === TALLER_SEL)) TALLER_SEL = armas.length ? armas[0][0] : null;
  let h = '<section class="tarjeta"><h3>' + esc(tr('EL TALLER')) + '</h3><p>' + esc(tr('Monta piezas en tus armas. Las anomalías bugueadas hacen cosas que no deberían; montarlas cuesta 150 chapas y una de cada tres veces dejan un efecto secundario.')) + '</p><div class="filtros">';
  for (const [k, o] of armas) h += '<button type="button" class="mini' + (k === TALLER_SEL ? ' activa' : '') + '" data-a="sel" data-i="' + k + '">' + esc(tr(OBJ[o.id].n)) + (k.startsWith('arma') ? ' · ' + esc(tr(k === 'arma1' ? 'ARMA 1' : 'ARMA 2')) : '') + '</button>';
  if (!armas.length) h += '<p class="vacio">' + esc(tr('No tienes armas.')) + '</p>';
  h += '</div></section>';
  const o = TALLER_SEL ? armaTaller(TALLER_SEL) : null;
  if (o) {
    const st = statsArma(o);
    h += '<section class="tarjeta taller"><div class="arma-grande">' + imgObj(o.id) + '<div><h2>' + esc(tr(OBJ[o.id].n)) + '</h2><p>' + esc(tr(OBJ[o.id].d)) + '</p></div></div>';
    h += '<div class="stats">' + [['DAÑO', Math.round(st.dano * st.perd)], ['DISPAROS/S', (1 / st.cad).toFixed(1)], ['CARGADOR', st.carg], ['ALCANCE', Math.round(st.alc)], ['PRECISIÓN', Math.round(100 - st.disp * 250)], ['RUIDO', Math.round(st.ruido * 100)], ['PESO', st.peso.toFixed(1)]].map(([n, v]) => '<div><span>' + esc(tr(n)) + '</span><b>' + v + '</b></div>').join('') + '</div>';
    if (o.efecto) h += '<p class="malo efecto">' + esc(tr('EFECTO SECUNDARIO')) + ': <b>' + esc(tr(EFECTOS[o.efecto].n)) + '</b> · ' + esc(tr(EFECTOS[o.efecto].d)) + '</p>';
    h += '<div class="lista">';
    for (const r of [...RANURAS, 'anom']) {
      const puesta = r === 'anom' ? o.anom : (o.mods || {})[r];
      const hay = SAVE.alijo.filter(x => x && (r === 'anom' ? OBJ[x.id].t === 'anom' : OBJ[x.id].t === 'mod' && OBJ[x.id].ranura === r)).map(x => x.id);
      const opciones = [...new Set(hay)].map(id => '<button type="button" class="mini ' + (r === 'anom' ? 'raro' : 'bien') + '" data-a="monta" data-i="' + r + ':' + id + '">' + esc(tr('MONTAR')) + ' ' + esc(tr(OBJ[id].n)) + (r === 'anom' ? ' (' + COSTE_ANOMALIA + ')' : '') + '</button>').join('');
      h += '<div class="fila-obj ranura' + (r === 'anom' ? ' r4' : '') + '">' + (puesta ? imgObj(puesta) : '<i class="ic"></i>') + '<div class="fo-t"><em>' + esc(tr(NOMBRE_RANURA[r])) + '</em><b>' + esc(puesta ? tr(OBJ[puesta].n) : tr('vacío')) + '</b><span>' + esc(puesta ? tr(OBJ[puesta].d) : '') + '</span></div><div class="fo-b">' + (puesta ? boton('QUITAR', 'quita', r) : '') + opciones + '</div></div>';
    }
    h += '</div></section>';
  }
  raiz.innerHTML = h;
  conClick(raiz, (a, i) => {
    if (a === 'sel') { TALLER_SEL = i; return repinta(); }
    const arma = armaTaller(TALLER_SEL); if (!arma) return;
    arma.mods = arma.mods || {};
    if (a === 'quita') {
      const id = i === 'anom' ? arma.anom : arma.mods[i]; if (!id) return;
      if (meterAlijo(nuevoObj(id))) { toast(tr('El alijo está lleno.')); return; }
      if (i === 'anom') { arma.anom = null; arma.efecto = null; } else arma.mods[i] = null;
      ajustaCargador(arma); play('select');
    }
    if (a === 'monta') {
      const [r, id] = i.split(':');
      if (r === 'anom' && SAVE.chapas < COSTE_ANOMALIA) { toast(tr('No tienes chapas para pagar a BoomBeaver.')); return; }
      // lo que hubiera vuelve al alijo y la pieza nueva sale de él
      const vieja = r === 'anom' ? arma.anom : arma.mods[r];
      quitar(SAVE.alijo, id, 1); compacta(SAVE.alijo); if (vieja) meterAlijo(nuevoObj(vieja));
      if (r === 'anom') {
        SAVE.chapas -= COSTE_ANOMALIA; arma.anom = id; arma.efecto = null; SAVE.cuentas.anomalias++;
        if (azar(PROB_EFECTO)) { arma.efecto = pick(Object.keys(EFECTOS)); play('cuelgue'); confirmBox(tr('LA ANOMALÍA SE HA PEGADO MAL'), esc(trf('Tu arma ahora es %1: %2', tr(EFECTOS[arma.efecto].n), tr(EFECTOS[arma.efecto].d))), null, null, tr('VAYA')); }
        else { play('raro'); toast(tr('La anomalía encaja. El arma hace un ruido raro, pero funciona.'), true); }
      } else { arma.mods[r] = id; play('fabrica'); }
      ajustaCargador(arma);
    }
    guardaPartida(); repinta();
  });
}
// si el cargador encoge, las balas que sobran vuelven al alijo
function ajustaCargador(arma) { const st = statsArma(arma); if ((arma.bal || 0) > st.carg) { meterAlijo(nuevoObj(st.cal, arma.bal - st.carg)); arma.bal = st.carg; } }

/* ---------- ESCUADRÓN ---------- */
function pintaEscuadron(raiz) {
  let h = '<section class="tarjeta"><h3>' + esc(tr('EL ESCUADRÓN')) + '</h3><p>' + esc(tr('Elige con quién entras. Cada animal tiene su ventaja. Los que no tienes se contratan con chapas.')) + '</p></section>';
  for (const id of ORDEN_ANIMALES) {
    const A = ANIMALES[id], tiene = SAVE.desbloq.includes(id), elegido = SAVE.animal === id;
    h += '<section class="tarjeta prepara' + (elegido ? ' elegido' : '') + '"><img class="retrato" alt="" src="' + retrato(id) + '"><div><p class="sup">' + esc(tr(A.rol)) + '</p><h2>' + esc(A.n) + '</h2><p>' + esc(tr(A.d)) + '</p><p class="datos">' + esc(tr('VIDA')) + ' <b>' + A.vida + '</b> · ' + esc(tr('VELOCIDAD')) + ' <b>' + Math.round(A.vel * 100) + '%</b></p>' +
      (elegido ? '<p class="bien"><b>' + esc(tr('ELEGIDO')) + '</b></p>' : tiene ? '<button type="button" class="btn" data-a="elige" data-i="' + id + '">' + esc(tr('ELEGIR')) + '</button>' : '<button type="button" class="btn" data-a="compra" data-i="' + id + '"' + (SAVE.chapas < A.precio ? ' disabled' : '') + '>' + esc(trf('CONTRATAR · %1 chapas', miles(A.precio))) + '</button>') + '</div></section>';
  }
  raiz.innerHTML = h;
  conClick(raiz, (a, i) => {
    if (a === 'compra') { const A = ANIMALES[i]; if (SAVE.chapas < A.precio) return; SAVE.chapas -= A.precio; SAVE.desbloq.push(i); SAVE.animal = i; play('crown'); }
    if (a === 'elige') { SAVE.animal = i; play('select'); }
    sobraMochila(); guardaPartida(); repinta();
  });
}

/* ---------- ENCARGOS ---------- */
// las entregas solo aceptan lo ENCONTRADO EN INCURSIÓN (sacado del Distrito, no comprado)
const encargoListo = e => (e.tipo === 'cuenta' ? (SAVE.cuentas[e.cuenta] || 0) >= e.meta : e.pide.every(([id, n]) => cuantosFir(SAVE.alijo, id) >= n));
function revisaEncargos() { /* los encargos se cobran a mano en su pestaña; aquí solo se mira si hay alguno listo (lo dice el resumen) */ }
function pintaEncargos(raiz) {
  let h = '<section class="tarjeta prepara"><img class="retrato" alt="" src="' + retratoCastor() + '"><div><p class="sup">' + esc(tr('ENCARGOS DE BOOMBEAVER')) + '</p><h2>' + esc(tr('Trabajitos')) + '</h2><p>' + esc(tr('«Hazme unos recados y te pago. En chapas, en cosas o en las dos. No hago preguntas.»')) + '</p></div></section>';
  for (const e of ENCARGOS) {
    const hecho = !!SAVE.encargos[e.id], listo = encargoListo(e);
    const premio = [e.premio.chapas ? miles(e.premio.chapas) + ' ' + tr('chapas') : '', e.premio.obj ? tr(OBJ[e.premio.obj[0]].n) : ''].filter(Boolean).join(' + ');
    const prog = e.tipo === 'cuenta' ? Math.min(e.meta, SAVE.cuentas[e.cuenta] || 0) + '/' + e.meta : e.pide.map(([id, n]) => Math.min(n, cuantosFir(SAVE.alijo, id)) + '/' + n + ' ' + tr(OBJ[id].n)).join(' · ') + ' · ' + tr('solo lo encontrado en incursión');
    h += '<section class="tarjeta encargo' + (hecho ? ' hecho' : '') + '"><h3>' + esc(tr(e.n)) + (hecho ? ' <small class="bien">' + esc(tr('HECHO')) + '</small>' : '') + '</h3><p>' + esc(tr(e.d)) + '</p><p class="datos">' + esc(tr('PREMIO')) + ': <b>' + esc(premio) + '</b> · ' + esc(prog) + '</p>' +
      (!hecho ? '<button type="button" class="btn" data-a="cobra" data-i="' + e.id + '"' + (listo ? '' : ' disabled') + '>' + esc(tr(e.tipo === 'entrega' ? 'ENTREGAR' : 'COBRAR')) + '</button>' : '') + '</section>';
  }
  raiz.innerHTML = h;
  conClick(raiz, (a, i) => {
    const e = ENCARGOS.find(x => x.id === i); if (!e || SAVE.encargos[e.id] || !encargoListo(e)) return;
    if (e.tipo === 'entrega') { for (const [id, n] of e.pide) quitar(SAVE.alijo, id, n, true); compacta(SAVE.alijo); }
    if (e.premio.chapas) SAVE.chapas += e.premio.chapas;
    if (e.premio.obj) meterAlijo(nuevoObj(e.premio.obj[0], e.premio.obj[1]));
    SAVE.encargos[e.id] = true; play('win'); toast(trf('Encargo cumplido: %1', tr(e.n)), true); guardaPartida(); repinta();
  });
}

/* ---------- OPCIONES y CÓMO SE JUEGA ---------- */
let OPC_NOTA = '';
function muestraOpciones() {
  const cal = { baja: 'CALIDAD: BAJA', auto: 'CALIDAD: AUTOMÁTICA', alta: 'CALIDAD: ALTA' };
  const h = cabecera(tr('OPCIONES')) + '<div class="botones">' +
    '<button type="button" class="btn" data-a="son">' + esc(tr(AJUSTES.mudo ? 'SONIDO: NO' : 'SONIDO: SÍ')) + '</button>' +
    '<button type="button" class="btn" data-a="mus">' + esc(tr(AJUSTES.sinMusica ? 'MÚSICA: NO' : 'MÚSICA: SÍ')) + '</button>' +
    '<button type="button" class="btn" data-a="cal">' + esc(tr(cal[AJUSTES.calidad] || cal.auto)) + '</button>' +
    '<button type="button" class="btn" data-a="dif">' + esc(tr('DIFICULTAD')) + ': ' + esc(tr(dif().n)) + '</button>' +
    (ENT.tactil ? '<button type="button" class="btn" data-a="vibra">' + esc(tr(AJUSTES.vibra === false ? 'VIBRACIÓN: NO' : 'VIBRACIÓN: SÍ')) + '</button>' : '') +
    '<button type="button" class="btn" data-a="vert">' + esc(tr(AJUSTES.autoApunta === false ? 'APUNTADO AUTOMÁTICO: NO' : 'APUNTADO AUTOMÁTICO: SÍ')) + '</button>' +
    '<p class="nota">' + esc(tr(AJUSTES.autoApunta === false ? 'En el móvil: una palanca para andar y otra para apuntar y disparar.' : 'En el móvil: una palanca para andar y un botón grande de disparar que apunta solo al enemigo más cercano.')) + ' ' + esc(tr('El juego se da cuenta solo de si tienes el móvil de pie o tumbado y coloca los mandos.')) + '</p>' +
    (RAID.activa ? '' : '<button type="button" class="btn" data-a="tuto">' + esc(tr('VER TUTORIAL')) + '</button><p class="nota">' + esc(tr(SAVE.visto.tuto ? 'Ya lo hiciste: esta vez no hay premio.' : 'Al acabarlo, BoomBeaver te da un premio.')) + '</p>') +
    '<button type="button" class="btn" data-a="copias">' + esc(tr('COPIAS DE SEGURIDAD')) + '</button>' +
    (ENT.tactil ? '' : '<button type="button" class="btn" data-a="teclas">' + esc(tr('TECLAS')) + '</button>') +
    '<button type="button" class="btn" data-a="instala">' + esc(tr(INSTALAR.yaInstalada() ? 'YA INSTALADO' : 'INSTALAR')) + '</button>' +
    (OPC_NOTA ? '<p class="nota">' + esc(tr(OPC_NOTA)) + '</p>' : '') +
    '<div class="banderas" id="op-banderas"></div>' +
    '<button type="button" class="btn" data-a="cuenta">' + esc(tr('CUENTA')) + '</button>' +
    '<button type="button" class="btn malo" data-a="borra">' + esc(tr('EMPEZAR DE CERO')) + '</button></div>';
  const v = abreVentana('v-opciones', h); enganchaCerrar(v, 'v-opciones'); v.querySelector('[data-cierra]').addEventListener('click', () => { OPC_NOTA = ''; });
  try { pintarBanderas(el('op-banderas'))(); } catch (e) { /* sin banderas */ }
  v.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'son') cambiaSonido(); if (a === 'mus') cambiaMusica();
    if (a === 'cal') { AJUSTES.calidad = { auto: 'alta', alta: 'baja', baja: 'auto' }[AJUSTES.calidad] || 'auto'; guardaAjustes(); ajustaTamano(); play('select'); }
    if (a === 'dif') { AJUSTES.dificultad = AJUSTES.dificultad === 'normal' ? 'becario' : 'normal'; guardaAjustes(); play('select'); if (!el('refugio').hidden) repinta(); }
    if (a === 'vibra') { AJUSTES.vibra = AJUSTES.vibra === false; guardaAjustes(); vibra(60); play('select'); muestraOpciones(); return; }
    if (a === 'vert') { AJUSTES.autoApunta = AJUSTES.autoApunta === false; guardaAjustes(); ponOrientacion(); play('select'); }
    if (a === 'instala') { OPC_NOTA = INSTALAR.instala() || 'Sigue los pasos de la ventana del navegador.'; play('select'); }
    if (a === 'cuenta') { abreCuentaR(); return; }
    if (a === 'copias') { cierraVentana('v-opciones'); play('select'); abreCopias(); return; }
    if (a === 'teclas') { cierraVentana('v-opciones'); play('select'); abreTeclas(muestraOpciones); return; }
    if (a === 'tuto') { cierraVentana('v-opciones'); play('go'); empiezaTutorial(); return; }
    if (a === 'borra') { confirmBox(tr('¿EMPEZAR DE CERO?'), esc(tr('Se borra tu alijo, tus chapas, tu escuadrón y tus encargos. Queda una copia de seguridad en Opciones, por si acaso.')), tr('BORRAR'), () => { copiaSeguridad(true); Object.keys(SAVE).forEach(k => delete SAVE[k]); Object.assign(SAVE, partidaNueva()); guardaPartida(); location.reload(); }); return; }
    muestraOpciones();
  }));
}
const CAJA_CUENTA = document.createElement('section'); CAJA_CUENTA.id = 'fok-cuenta'; CAJA_CUENTA.className = 'screen modal'; CAJA_CUENTA.hidden = true; document.body.appendChild(CAJA_CUENTA);
function abreCuentaR() {
  if (!window.filaCuenta) { toast(tr('La cuenta no está disponible ahora.')); return; }
  CAJA_CUENTA.innerHTML = '<div class="modal-card"><h3 class="ol">' + tr('CUENTA') + '</h3><div class="opt-list"></div><button class="btn-ghost ol" id="fok-cuenta-ok">' + tr('VOLVER') + '</button></div>';
  CAJA_CUENTA.querySelector('.opt-list').appendChild(window.filaCuenta); CAJA_CUENTA.hidden = false;
  el('fok-cuenta-ok').onclick = () => { play('select'); CAJA_CUENTA.hidden = true; };
}
hook('cuenta', () => { if (!CAJA_CUENTA.hidden) abreCuentaR(); });
function muestraComo() {
  const p = t => '<p>' + t + '</p>';
  const h = cabecera(tr('CÓMO SE JUEGA')) + '<div class="texto">' +
    '<h4>' + esc(tr('EL PLAN')) + '</h4>' + p(esc(tr('Prepara lo que llevas en el refugio, entra en el Distrito Microblizz, registra todo lo que puedas y sal por una salida antes de que llegue la ventisca. Si caes, pierdes todo lo que llevabas encima menos la riñonera.'))) +
    '<h4>' + esc(tr('EN EL ORDENADOR')) + '</h4>' + p(esc(tr('Ratón: apuntar · Clic: disparar · Clic derecho: zanahoria bomba · Esc: pausa. Las teclas se cambian en Opciones > TECLAS.'))) + p(esc(ACCIONES_TECLA.map(a => tr(a.n) + ': ' + teclasDe(a.id).map(nombreTecla).join(' / ')).join(' · '))) +
    '<h4>' + esc(tr('EN EL MÓVIL')) + '</h4>' + p(esc(tr('Palanca izquierda para andar y botón grande de DISPARAR, que apunta solo al enemigo más cercano. Si quitas el apuntado automático en Opciones, la palanca derecha apunta y, llevándola al borde, dispara. Vale de pie o tumbado: el juego coloca los mandos solo. Junto a un contenedor, el botón grande se convierte en REGISTRAR: tócalo una vez.')) + ' ' + esc(tr('Para correr, lleva el dedo de la palanca más allá del aro. AGACHARSE tiene su botón. Agachado y a la espalda de un enemigo despistado, el botón grande dice DESPEDIR.'))) +
    '<h4>' + esc(tr('EL FRÍO')) + '</h4>' + p(esc(tr('Fuera hace frío y la barra sube poco a poco. Junto a un bidón con fuego baja. El té caliente también ayuda. Con el frío al máximo pierdes vida. Cuando llega la ventisca, sube muy deprisa.'))) +
    '<h4>' + esc(tr('EL PESO')) + '</h4>' + p(esc(trf('Hasta %1 kg vas normal; con más, vas más lento. Elige qué te llevas.', PESO_LIBRE))) +
    '<h4>' + esc(tr('LAS ANOMALÍAS')) + '</h4>' + p(esc(tr('En la grieta de la estatua, en El Lag y en las cajas fuertes salen piezas bugueadas. Móntalas en el taller: balas que rebotan, que salen dos veces, que atraviesan… y a veces un efecto secundario.'))) +
    '<h4>' + esc(tr('LOS ENEMIGOS')) + '</h4>' + p(esc(tr('Los becarios carroñeros van por libre. Seguridad Microblizz va en grupo y su escudo para los disparos de frente: rodéalos o usa una zanahoria bomba. El Auditor guarda la torre y lleva la tarjeta roja del Despacho del Director. El Lag... mejor de lejos.'))) +
    '</div>';
  const v = abreVentana('v-como', h); enganchaCerrar(v, 'v-como');
}

;
// Fans of Ratkov · EN QUÉ SE GASTAN LAS CHAPAS: las MEJORAS del refugio (pestaña MEJORAS: estufa, enfermería, gimnasio y estanterías, tres
// niveles cada una, con chapas y materiales del alijo), las REPARACIONES (chaleco, casco y abrecartas vuelven a estar como nuevos) y el
// SOBORNO del puente del este (si hoy está cerrado, el guardia lo abre por unas chapas). Los efectos se leen con nivelMejora('id').
'use strict';
const MEJORAS = [
  { id: 'estufa', n: 'Estufa de leña', d: 'Sales con el cuerpo caliente: en la incursión, el frío sube un 12 % más despacio por nivel.',
    niveles: [{ chapas: 1200, con: [['tela', 2], ['tornillos', 3]] }, { chapas: 3500, con: [['tuberia', 2], ['cables', 2]] }, { chapas: 8000, con: [['placa', 2], ['cinta', 3]] }] },
  { id: 'enfermeria', n: 'Enfermería de campaña', d: 'Un catre y un botiquín grande: +10 de vida máxima por nivel.',
    niveles: [{ chapas: 1500, con: [['tela', 3], ['alcohol', 1]] }, { chapas: 4000, con: [['alcohol', 2], ['chip', 1]] }, { chapas: 9000, con: [['chip', 2], ['cables', 2]] }] },
  { id: 'gimnasio', n: 'Gimnasio (sin cuota)', d: 'Microblizz no paga el gimnasio, así que te lo montas tú: el aguante dura un 15 % más por nivel.',
    niveles: [{ chapas: 1000, con: [['tornillos', 4], ['tuberia', 1]] }, { chapas: 3000, con: [['tuberia', 2], ['cinta', 2]] }, { chapas: 7000, con: [['placa', 1], ['cables', 3]] }] },
  { id: 'estanteria', n: 'Estanterías del alijo', d: 'Más sitio para tus cosas: +30 casillas en el alijo por nivel.',
    niveles: [{ chapas: 800, con: [['tornillos', 4], ['tela', 2]] }, { chapas: 2500, con: [['tuberia', 2], ['tornillos', 6]] }, { chapas: 6000, con: [['placa', 2], ['cinta', 2]] }] },
];
const nivelMejora = id => ((SAVE.mejoras || {})[id] || 0);
// el alijo crece con las estanterías
function ajustaAlijo() { ALIJO_MAX = 120 + 30 * nivelMejora('estanteria'); }
// el precio de dejar algo como nuevo: la mitad de lo que vale, por lo que le falta
const precioReparar = o => Math.max(20, Math.ceil(OBJ[o.id].v * 0.5 * (1 - o.dur / OBJ[o.id].dur)));
const PRECIO_SOBORNO = 800;

/* ---------- la pestaña MEJORAS ---------- */
function pintaMejoras(raiz) {
  if (!SAVE.mejoras) SAVE.mejoras = {};
  let h = '<section class="tarjeta prepara"><img class="retrato" alt="" src="' + retratoCastor() + '"><div><p class="sup">' + esc(tr('OBRAS EN EL REFUGIO')) + '</p><h2>' + esc(tr('Mejoras')) + '</h2><p>' + esc(tr('«Con chapas y chatarra te arreglo el refugio. Sin chapas, te arreglo la cara.» BoomBeaver, maestro de obras.')) + '</p></div></section>';
  for (const m of MEJORAS) {
    const nv = nivelMejora(m.id), sig = m.niveles[nv];
    h += '<section class="tarjeta mejora"><h3>' + esc(tr(m.n)) + ' <small class="' + (nv ? 'bien' : '') + '">' + esc(trf('NIVEL %1 DE %2', nv, m.niveles.length)) + '</small></h3><p>' + esc(tr(m.d)) + '</p>';
    h += '<div class="niveles">' + m.niveles.map((_, i) => '<i class="' + (i < nv ? 'hecho' : '') + '"></i>').join('') + '</div>';
    if (sig) {
      const falta = sig.con.filter(([id, n]) => cuantos(SAVE.alijo, id) < n), puede = SAVE.chapas >= sig.chapas && !falta.length;
      h += '<p class="datos">' + esc(tr('PARA EL SIGUIENTE')) + ': <b>' + miles(sig.chapas) + ' ' + esc(tr('chapas')) + '</b> · ' + sig.con.map(([id, n]) => '<span class="' + (cuantos(SAVE.alijo, id) >= n ? 'bien' : 'malo') + '">' + Math.min(n, cuantos(SAVE.alijo, id)) + '/' + n + ' ' + esc(tr(OBJ[id].n)) + '</span>').join(' · ') + '</p>';
      h += '<button type="button" class="btn" data-a="mejora" data-i="' + m.id + '"' + (puede ? '' : ' disabled') + '>' + esc(tr('CONSTRUIR')) + '</button>';
    } else h += '<p class="datos bien">' + esc(tr('Al máximo. BoomBeaver ya no sabe qué más ponerle.')) + '</p>';
    h += '</section>';
  }
  // las reparaciones
  const rotos = [['chaleco', SAVE.equipo.chaleco], ['casco', SAVE.equipo.casco], ...SAVE.alijo.map((o, i) => [String(i), o])]
    .filter(([, o]) => o && OBJ[o.id] && OBJ[o.id].dur && o.dur != null && o.dur < OBJ[o.id].dur && o.id !== 'llave-despacho');   // la llave de despacho no se arregla: se gasta
  h += '<section class="tarjeta"><h3>' + esc(tr('REPARACIONES')) + '</h3><p>' + esc(tr('El chaleco y el casco se gastan al parar balas; el abrecartas se mella al despedir. Aquí vuelven a estar como nuevos.')) + '</p><div class="lista">';
  if (!rotos.length) h += '<p class="vacio">' + esc(tr('No tienes nada roto. Sospechoso.')) + '</p>';
  for (const [k, o] of rotos) h += filaObj(o, boton(trf('REPARAR (%1)', miles(precioReparar(o))), 'repara', k, SAVE.chapas >= precioReparar(o) ? 'bien' : ''), '<em>' + Math.round(o.dur) + '/' + OBJ[o.id].dur + '</em>');
  h += '</div></section>';
  raiz.innerHTML = h;
  conClick(raiz, (a, i) => {
    if (a === 'mejora') {
      const m = MEJORAS.find(x => x.id === i), nv = nivelMejora(i), sig = m && m.niveles[nv]; if (!sig) return;
      if (SAVE.chapas < sig.chapas || sig.con.some(([id, n]) => cuantos(SAVE.alijo, id) < n)) { play('deny'); return; }
      SAVE.chapas -= sig.chapas; for (const [id, n] of sig.con) quitar(SAVE.alijo, id, n); compacta(SAVE.alijo);
      SAVE.mejoras[i] = nv + 1; ajustaAlijo(); guardaPartida(); play('levelup'); toast(trf('%1: nivel %2', tr(m.n), nv + 1), true); repinta();
    }
    if (a === 'repara') {
      const o = i === 'chaleco' || i === 'casco' ? SAVE.equipo[i] : SAVE.alijo[+i]; if (!o) return;
      const p = precioReparar(o); if (SAVE.chapas < p) { play('deny'); return; }
      SAVE.chapas -= p; o.dur = OBJ[o.id].dur; guardaPartida(); play('compra'); toast(tr('Como nuevo. O casi.'), true); repinta();
    }
  });
}

/* ---------- el soborno del puente (en la incursión) ---------- */
// si estás junto al puente del este y hoy está cerrado, el botón de registrar se vuelve SOBORNAR: pagas del alijo y se abre
function avanzaSoborno() {
  RAID.soborno = null;
  if (RAID.tuto || RAID.cerca) return;
  const s = SALIDAS.find(x => x.id === 'puente'); if (!s || RAID.salidas[s.id] || lejos(JUG.x, JUG.z, s.x, s.z) > s.r + 2.5) return;
  RAID.soborno = s;
  if (!(ENT.accion || pulsado('registrar'))) return;
  if (SAVE.chapas < PRECIO_SOBORNO) { if (!RAID.avisoSoborno) { avisa(trf('El guardia quiere %1 chapas y no las tienes.', miles(PRECIO_SOBORNO)), 'malo'); RAID.avisoSoborno = true; } return; }
  SAVE.chapas -= PRECIO_SOBORNO; RAID.salidas[s.id] = true; RAID.soborno = null; guardaPartida(); play('compra');
  avisa(tr('El guardia mira hacia otro lado. «Yo no he visto nada. Y tú tampoco.»'), 'bien');
}

;
// Fans of Ratkov · COPIAS DE SEGURIDAD de la partida (en este aparato). Cada vez que se guarda: copia nueva si cambió algo importante (armas, chapas,
// incursiones, cosas del alijo) o pasaron 3 minutos; se quedan las 10 últimas. En Opciones > COPIAS DE SEGURIDAD se ven con su hora y un resumen (chapas, incursiones, armas) y se puede volver a
// una. Así, si algo desaparece por un fallo, se recupera. Al recuperar se marca para subir a la nube, para que la nube no la pise.
'use strict';
const COPIAS = { clave: 'forat-copias', max: 10, cada: 3 * 60 * 1000 };
const leeCopias = () => { try { return JSON.parse(localStorage.getItem(COPIAS.clave) || '[]'); } catch (e) { return []; } };
// lo que se enseña de una partida para reconocerla
function resumenCopia(s) {
  const armas = [s.equipo && s.equipo.arma1, s.equipo && s.equipo.arma2, ...(s.alijo || []), ...(s.mochila || [])].filter(o => o && ARMAS[o.id]).map(o => o.id);
  return { chapas: s.chapas || 0, inc: (s.cuentas && s.cuentas.incursiones) || 0, armas, cosas: (s.alijo || []).filter(Boolean).length };
}
function copiaSeguridad(forzar) {
  try {
    const l = leeCopias(), ahora = Date.now();
    // dentro de los 3 minutos se pone al día la última, pero solo si lo importante es igual (mismas armas, chapas, incursiones y cosas en el
    // alijo) y no era una copia fija (antes de entrar, de borrar o de recuperar). Si cambió algo de eso, copia nueva: la de antes se queda
    const igual = l[0] && JSON.stringify(resumenCopia(l[0].d)) === JSON.stringify(resumenCopia(SAVE));
    if (!forzar && l[0] && !l[0].f && igual && ahora - l[0].t < COPIAS.cada) l[0] = { t: l[0].t, d: SAVE };
    else l.unshift(forzar ? { t: ahora, d: SAVE, f: 1 } : { t: ahora, d: SAVE });
    localStorage.setItem(COPIAS.clave, JSON.stringify(l.slice(0, COPIAS.max)));
  } catch (e) { /* sin sitio: no pasa nada, la partida ya está guardada */ }
}
// al empezar cada incursión, una copia aparte (por si lo de dentro sale mal)
function copiaAntesDeEntrar() { copiaSeguridad(true); }

function abreCopias() {
  const l = leeCopias();
  const fila = (c, i) => {
    const r = resumenCopia(c.d), cuando = new Date(c.t).toLocaleString(NUCLEO.idioma, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    return '<div class="fila-obj"><div class="fo-t"><b>' + esc(cuando) + '</b><span>' + esc(trf('%1 chapas · %2 incursiones · %3 cosas en el alijo', miles(r.chapas), r.inc, r.cosas)) + '</span><span>' + esc(r.armas.length ? r.armas.map(id => tr(OBJ[id].n)).join(', ') : tr('sin armas')) + '</span></div><div class="fo-b">' + boton('RECUPERAR', 'recupera', i, 'bien') + '</div></div>';
  };
  const h = cabecera(tr('COPIAS DE SEGURIDAD')) + '<p class="nota">' + esc(tr('El juego guarda solo una copia de tu partida cada pocos minutos y al entrar en cada incursión. Si algo ha desaparecido, vuelve a una de antes.')) + '</p>'
    + '<div class="lista">' + (l.length ? l.map(fila).join('') : '<p class="vacio">' + esc(tr('Todavía no hay copias.')) + '</p>') + '</div>';
  const v = abreVentana('v-teclas', h); enganchaCerrar(v, 'v-teclas');
  v.querySelectorAll('[data-a="recupera"]').forEach(b => (b.onclick = () => {
    const c = l[+b.dataset.i]; if (!c) return;
    confirmBox(tr('¿VOLVER A ESTA COPIA?'), esc(tr('Tu partida de ahora se cambia por esta. Antes se guarda una copia de la de ahora, por si te arrepientes.')), tr('RECUPERAR'), () => {
      copiaSeguridad(true);
      try {
        localStorage.setItem(AJUSTES.guardado, JSON.stringify(c.d));
        // que la nube no la pise al abrir: queda pendiente de subir
        const k = AJUSTES.guardado + '-nube', m = JSON.parse(localStorage.getItem(k) || '{"version":0}'); m.pendiente = true; localStorage.setItem(k, JSON.stringify(m));
      } catch (e) { toast(tr('No se ha podido recuperar.')); return; }
      location.reload();
    });
  }));
}

;
// Fans of Ratkov · CAMBIAR LAS TECLAS (Opciones > TECLAS, solo en el ordenador). Una fila por acción con su tecla: tocas el botón, pulsas
// la tecla nueva y listo (Esc cancela). Si esa tecla ya la usaba otra acción, se cambian entre ellas. Se guarda en AJUSTES.teclas
// (este navegador) y vale al momento. El ratón (apuntar, disparar, clic derecho para la zanahoria) no se cambia.
'use strict';
let TECLAS_VUELTA = null;   // qué abrir al cerrar (las Opciones)
function abreTeclas(alCerrar) {
  if (alCerrar !== undefined) TECLAS_VUELTA = alCerrar; alCerrar = TECLAS_VUELTA;
  CAPTURA_TECLA = null;
  const fila = a => '<div class="tecla-fila"><span>' + esc(tr(a.n)) + '</span><button type="button" class="btn tecla' + (AJUSTES.teclas && AJUSTES.teclas[a.id] ? ' cambiada' : '') + '" data-t="' + a.id + '">' + esc(teclasDe(a.id).map(nombreTecla).join(' / ')) + '</button></div>';
  const h = cabecera(tr('TECLAS')) + '<p class="nota">' + esc(tr('Toca una acción y pulsa la tecla nueva. Esc cancela. El ratón apunta y dispara; el clic derecho lanza la zanahoria bomba. Esc siempre pausa.')) + '</p>'
    + '<div class="teclas">' + ACCIONES_TECLA.map(fila).join('') + '</div>'
    + '<div class="pie"><button type="button" class="btn" data-a="def">' + esc(tr('RESTABLECER')) + '</button><button type="button" class="btn bien" data-a="ok">' + esc(tr('LISTO')) + '</button></div>';
  const v = abreVentana('v-teclas', h);
  const cierra = () => { CAPTURA_TECLA = null; cierraVentana('v-teclas'); if (alCerrar) alCerrar(); };
  enganchaCerrar(v, 'v-teclas'); const x = v.querySelector('[data-cierra]'); if (x) x.addEventListener('click', () => { CAPTURA_TECLA = null; if (alCerrar) alCerrar(); });
  v.querySelector('[data-a="ok"]').onclick = () => { play('select'); cierra(); };
  v.querySelector('[data-a="def"]').onclick = () => { AJUSTES.teclas = null; guardaAjustes(); rehaceTeclas(); play('select'); toast(tr('Teclas como venían de fábrica.'), true); abreTeclas(alCerrar); };
  v.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => {
    v.querySelectorAll('.tecla.espera').forEach(o => { o.classList.remove('espera'); o.textContent = teclasDe(o.dataset.t).map(nombreTecla).join(' / '); });
    CAPTURA_TECLA = b.dataset.t; b.classList.add('espera'); b.textContent = tr('PULSA UNA TECLA…'); play('select');
  }));
}
// la tecla que llega mientras se espera una (va antes que el juego: así no dispara la acción vieja)
window.addEventListener('keydown', e => {
  if (!CAPTURA_TECLA) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const id = CAPTURA_TECLA, c = e.code;
  CAPTURA_TECLA = null;
  if (c === 'Escape' || !c) { abreTeclas(); return; }
  const t = Object.assign({}, AJUSTES.teclas || {}), antes = teclasDe(id);
  // si otra acción usaba esa tecla, se la queda la tecla vieja de esta (se cambian)
  for (const a of ACCIONES_TECLA) {
    if (a.id === id || !teclasDe(a.id).includes(c)) continue;
    const resto = teclasDe(a.id).filter(k => k !== c);
    t[a.id] = resto.length ? resto : [antes.find(k => k !== c) || antes[0]];
  }
  t[id] = [c];
  AJUSTES.teclas = t; guardaAjustes(); rehaceTeclas(); play('compra');
  toast(trf('%1: %2', tr(ACCIONES_TECLA.find(a => a.id === id).n), nombreTecla(c)), true);
  abreTeclas();
}, true);

;
// Fans of Ratkov · Novedades: lo publicado de esta demo, la versión más nueva primero. La Biblioteca de la raíz lo enseña en su tarjeta
// y en la ventana NOVEDADES. Al publicar un cambio que se note, añade arriba una entrada con su versión (y su inglés en idioma/en-novedades.js).
'use strict';
const NEWS = [
  { v: '0.2.57', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.2.56', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.2.55', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.2.54', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.2.53', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.2.52', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.2.51', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.2.50', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.2.49', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.2.48', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.2.47', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.2.46', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.2.45', real: ["<b>MEJORAS POR DENTRO</b>: los prototipos se mudan a su sitio definitivo en la web (las direcciones viejas te siguen llevando) y retoques en los sistemas internos."], joke: ["Microblizz ha mudado todos sus juegos de carpeta. Las cajas siguen en el pasillo y nadie sabe de quién es la grapadora."] },
  { v: '0.2.44', real: ["<b>MEJORAS POR DENTRO</b>: una etiqueta «PROTOTIPO» en el borde que lleva a la ficha del juego para votarlo, mejoras en la pestaña de comentarios y retoques en los sistemas internos."], joke: ["Microblizz ha escondido una etiqueta de PROTOTIPO en el botín y Phony la ha sacado como si fuera un objeto raro."] },
  { v: '0.2.43', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se retira siempre a tiempo y los roles de la cuenta se leen de un solo sitio."], joke: ["Microblizz ha apagado la luz de la pantalla de carga y Phony se ha quedado dentro para ver si volvía a encenderse."] },
  { v: '0.2.42', real: ["<b>MEJORAS POR DENTRO</b>: el panel de pruebas se abre según el rol de tu cuenta y se puede copiar la versión y el idioma del juego."], joke: ["Microblizz ha repartido llaves del taller por rol y Phony ha pedido la del cuarto de las escobas."] },
  { v: '0.2.41', real: ["<b>CARGA MÁS LIMPIA</b>: la pantalla de carga sale al instante, las letras las servimos nosotros (ya no se pide nada a Google) y, si una pieza no llega, el aviso dice cuál."], joke: ["Microblizz ha despedido a Google de las letras y Phony ha preguntado si ahora las escribimos a mano."] },
  { v: '0.2.40', real: ["<b>PANTALLA DE CARGA</b>: el juego se tapa con una pantalla de carga hasta que todo ha cargado, para que no veas nada a medias."], joke: ["Microblizz ha puesto una cortina para que no veas cómo se monta el escenario y Phony ha pedido entrar detrás."] },
  { v: '0.2.39', real: ["<b>MEJORAS POR DENTRO</b>: retoques en los sistemas internos para que todo vaya más fino."], joke: ["Microblizz ha engrasado el motor otra vez y Phony ha preguntado si ahora corre más rápido."] },
  { v: '0.2.38', real: ["<b>MEJORAS POR DENTRO</b>: retoques en los sistemas internos para que todo vaya más fino."], joke: ["Microblizz ha afinado las tuercas del motor y Phony ha preguntado si eso se come."] },
  { v: '0.2.37', real: ["<b>MEJORAS POR DENTRO</b>: el recuento anónimo de jugadores conectados ya no cuenta a los bots de las pruebas internas."], joke: ["Microblizz ha dejado de contar a los bots de pruebas como jugadores y Phony ha pedido que cuenten por lo menos como público."] },
  { v: '0.2.36', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de inicio con el logo del estudio sale siempre al abrir el juego, y arreglos en los sistemas internos."], joke: ["Phony quería saltarse la pantalla de inicio. Microblizz le ha recordado que el logo también ficha."] },
  { v: '0.2.35', real: ["<b>PANTALLA DE INICIO</b>: al abrir el juego sale el logo del estudio, Fans Of Games."], joke: ["Microblizz ha pedido que su logo salga más grande en la pantalla de inicio. Phony ha pedido salir él."] },
  { v: '0.2.34', real: ["<b>MEJORAS POR DENTRO</b>: la web se ve mejor al compartirla y las pruebas internas siguen mejorando."], joke: ["Microblizz ha repasado la tarjeta de visita del juego y Phony ha pedido salir con su mejor perfil."] },
  { v: '0.2.33', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes ya saben la hora del juego (se puede poner a mano en las pruebas) y las pruebas internas siguen mejorando."], joke: ["Microblizz ha dado cuerda al reloj del almacén y las ratas ya cobran por horas."] },
  { v: '0.2.32', real: ["<b>MEJORAS POR DENTRO</b>: la web se ve mejor al compartirla y las pruebas internas siguen mejorando."], joke: ["Microblizz ha repasado la tarjeta de visita del juego y Phony ha pedido que salga con su mejor perfil."] },
  { v: '0.2.31', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes ganan un volumen de efectos y otro de música por separado, y las pruebas internas siguen mejorando."], joke: ["Microblizz ha bajado la música y las ratas han subido el crujir de queso."] },
  { v: '0.2.30', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes guardan lo pendiente cuando no hay red y lo mandan al volver, y la hora ya sale del servidor."], joke: ["Microblizz ha puesto en fila las migas y las ratas han ido por turnos."] },
  { v: '0.2.29', real: ["<b>MEJORAS POR DENTRO</b>: los anuncios tienen una capa común más ordenada (siguen apagados mientras no se abran) y las pruebas internas siguen mejorando."], joke: ["Microblizz ha ordenado la cartelera del almacén y las ratas han cobrado en queso."] },
  { v: '0.2.28', real: ["<b>MEJORAS POR DENTRO</b>: los reportes de fallos de las pruebas llegan mejor al equipo (el botón «!» es solo para administradores) y los sistemas comunes siguen mejorando."], joke: ["Microblizz ha puesto un buzón en la pared del almacén y las ratas ya mandan reportes con migas adjuntas."] },
  { v: '0.2.27', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie se ordenan para que la máquina de gancho del gachapón sirva a más juegos."], joke: ["Phony ha usado la garra para buscar botín. Solo ha sacado ratas."] },
  { v: '0.2.26', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie se preparan para las compras dentro de la app de Android."], joke: ["Microblizz ha montado un mercado en el búnker. Phony ha intentado pagar con queso."] },
  { v: '0.2.25', real: ["<b>SONIDO ARREGLADO</b>: con el volumen de los efectos a cero ya no se rompe el toque de los botones."], joke: ["Microblizz ha callado los chillidos y las ratas han seguido pulsando botones con mucha dignidad."] },
  { v: '0.2.24', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie se preparan para jugar con amigos en salas."], joke: ["Microblizz está construyendo salas para jugar con amigos y Phony ya ha saqueado la primera."] },
  { v: '0.2.23', real: ["<b>MEJORAS POR DENTRO</b>: los avisos de errores y de rendimiento respetan ahora el interruptor de datos anónimos de Opciones."], joke: ["Microblizz ha tapado los agujeros por donde se contaba todo y las ratas han recuperado su privacidad."] },
  { v: '0.2.22', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie ya hablan más idiomas (portugués, francés, alemán e italiano; de momento los estrena Fans of Rouflage)."], joke: ["Microblizz ha traducido el mapa a cuatro idiomas y Phony sigue sin encontrar la salida en ninguno."] },
  { v: '0.2.21', real: ["<b>MEJORAS POR DENTRO</b>: limpieza de traducciones en los sistemas comunes de la serie y ajustes en el botón de jugar de la web."], joke: ["Microblizz ha fregado el almacén de textos y las ratas han protestado por las migas."] },
  { v: '0.2.20', real: ["<b>MEJORAS POR DENTRO</b>: en la app de Android el acceso con Google vuelve ya a la app, y todos los juegos van a pantalla completa."], joke: ["Microblizz ha tirado las barras del almacén y las ratas dicen que ahora hay más sitio para el queso."] },
  { v: '0.2.19', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (la web puede abrir cada juego por fases y tener una beta para probadores)."], joke: ["Microblizz ha cerrado el almacén por reformas y las ratas han puesto un cartel de «volvemos pronto»."] },
  { v: '0.2.18', real: ["<b>MEJORAS POR DENTRO</b>: en Opciones hay un interruptor nuevo, «Datos de partida anónimos», para ayudarnos a mejorar los juegos sin tu nombre, sin email y sin cuenta (lo puedes apagar cuando quieras). Y la promo de otros juegos de la serie dice si es un prototipo o una demo."],
    joke: ["Microblizz quiere datos anónimos de tus incursiones. Phony ya los guarda en su mochila, por si acaso salen caros."] },
  { v: '0.2.17', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (la promo de otros juegos de la serie ocupa ahora toda la pantalla, con el fondo difuminado y el nombre del juego abajo)."], joke: ["Microblizz ha colgado un anuncio gigante en el almacén y las ratas se esconden detrás."] },
  { v: '0.2.16', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (la promo de otros juegos de la serie enseña ahora sus capturas, una tras otra)."], joke: ["Microblizz ha puesto un pase de fotos en el almacén y las ratas se sientan a verlo con palomitas."] },
  { v: '0.2.15', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (los huecos de anuncio enseñan ahora otros juegos de Fans Of)."], joke: ["Microblizz ha empapelado el almacén con carteles de otros juegos y las ratas ya se los han comido."] },
  { v: '0.2.14', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (un aviso más claro antes de comprar como invitado y el guardado en la nube más seguro)."], joke: ["Microblizz ha contado las ratas del almacén dos veces y Phony jura que una le ha guiñado un ojo."] },
  { v: '0.2.13', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (se ajusta la economía compartida y la forma de guardar el inventario)."], joke: ["Microblizz ha puesto orden en el almacén y Phony dice que las ratas lo han desordenado a propósito."] },
  { v: '0.2.12', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (la tienda de dos monedas se afina y los fallos se apuntan mejor)."], joke: ["Microblizz ha engrasado la maquinaria y Phony dice que las ratas han dejado de pedir propina."] },
  { v: '0.2.11', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas comunes de la serie para la tienda de dos monedas. No notarás nada."], joke: ["Microblizz ha repasado la caja de la mochila. Phony dice que las ratas cuentan mejor que él."] },
  { v: '0.2.10', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (nueva base de dos monedas para las tiendas, que de momento no se nota)."], joke: ["Microblizz ha cambiado la caja de la tienda por una con dos monedas. Phony asegura que las ratas ya cobran por pasar."] },
  { v: '0.2.9', real: ["<b>ANÁLISIS ANÓNIMO, SOLO SI TÚ QUIERES</b>: la serie estrena un aviso para medir cuánta gente juega y qué se usa más, y así hacer mejores juegos. Hasta que pulses «Aceptar» no se carga nada de Google ni se guarda ninguna cookie, y puedes decir que no."], joke: ["Microblizz cuenta ahora cuántas ratas entran por la mochila. Phony ya ha pedido que no cuenten las de la nevera."] },
  { v: '0.2.8', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando."], joke: ["Microblizz ha limpiado los raíles del tren. Phony dice que las ratas piden propina."] },
  { v: '0.2.7', real: ["<b>RATKOV, MÁS LIMPIO</b>: ya no hay botón de coger todo (el botín se coloca a mano). Los enemigos ya no se quedan metidos dentro del tren cuando llega, no aparecen ni pasean por huecos cerrados y los de un mismo grupo ya no se amontonan. La mochila y el botín dejan de dejar ver los avisos por debajo, y la ficha del objeto se lee mejor con el móvil tumbado."], joke: ["Microblizz asegura que quitar el botón de coger todo es «para fomentar el ejercicio». Phony se ha comprado una mochila más grande."] },
  { v: '0.2.6', real: ["<b>FEEDBACK CON ESTRELLAS</b>: la pestaña de feedback pide ahora una nota de 1 a 5 y alguna pregunta corta sobre el último cambio. Y por dentro, los sistemas comunes siguen mejorando."], joke: ["Microblizz ha contado tus estrellas dos veces para asegurarse. Phony las cuenta aparte, en su cuenta."] },
  { v: '0.2.5', real: ["<b>UN SOLO NOMBRE PARA TODA LA SERIE</b>: tu cuenta de Fans Of tiene ahora un único nombre público en todos los juegos, y lo cambias desde «Mi cuenta», donde además ves si tienes el pase de caos ilimitado. Y por dentro, los sistemas comunes miden mejor cómo corre cada juego."], joke: ["Microblizz ha apuntado tu nombre en el refugio. Phony dice que el ratkov ya lo sabía."] },
  { v: '0.2.4', real: ["<b>CURARSE CON MAÑA</b>: al usar una venda sale un panelito arriba: da dos vueltas con el dedo (o el ratón) alrededor de la herida y queda vendada al momento, con un poco más de vida. Con el botiquín, tres toques (desinfectar, coser y tapar) cuando la marca pase por lo verde: cada acierto acorta la cura y los tres curan un 25 % más. Si no lo tocas, cura como siempre (la venda y el botiquín tardan ahora algo más).", "<b>TERMINALES DE MICROBLIZZ</b>: hay cuatro ordenadores repartidos por el Distrito. Adivina la contraseña entre ocho palabras (cada intento te dice cuántas letras están en su sitio). Si aciertas, te llevas lo que guarda y durante un minuto ves a los enemigos en el minimapa. Si fallas cuatro veces, se bloquea y pita.", "<b>TRAMPAS</b>: hay cables tensados con una caja de explosivos. Se ven al acercarte (desde más lejos si vas agachado). Si los pisas, explotan, también con los enemigos. Junto a la caja, DESACTIVAR TRAMPA: lee la pegatina de Microblizz y corta el cable correcto antes de que se acabe el tiempo. Bien hecho, te quedas con la pólvora y los cables.", "<b>HACER UN PUENTE</b>: en los coches, junta los dos cables y aguanta hasta que salte la chispa (con frío te tiembla el pulso). Se abre la guantera, con su botín, pero salta la alarma y los enemigos van a mirar.", "<b>ARREGLADO</b>: ya no hay botón de coger todo (el botín se coloca a mano). Los enemigos ya no se quedan metidos dentro del tren cuando llega, no aparecen ni pasean por huecos cerrados (como el despacho con la verja) y los de un mismo grupo ya no se amontonan uno dentro de otro. La mochila y el botín ya no dejan ver los avisos por debajo, la ficha del objeto se lee mejor con el móvil tumbado y «No cabe en la mochila» sale arriba aunque tengas la mochila abierta."], joke: ["Microblizz ha puesto la contraseña de sus terminales en una pegatina. Al lado de la de las trampas. Por seguridad."] },
  { v: '0.2.3', real: ["<b>CORRER EN EL MÓVIL, MÁS FÁCIL</b>: la palanca de andar ya no se coloca pegada a los bordes de la pantalla, así que se puede correr en cualquier dirección (también hacia abajo a la derecha) sin que el dedo se salga o caiga en la franja de gestos del móvil. Y basta con empujar algo menos para correr."], joke: ["Microblizz ha medido cuánto se te sale el pulgar de la pantalla. Lo cobrará como horas extra."] },
  { v: '0.2.2', real: ["<b>PANTALLA COMPLETA EN EL MÓVIL</b>: instalado como app, al primer toque el juego ocupa toda la pantalla y esconde la barra de la hora. Tumbado, la pantalla de título se encoge para que se vean todos los botones.", "<b>PAUSA AL SALIR</b>: si te entra una llamada, miras otra app o bloqueas el móvil en plena incursión, el juego se pone en pausa solo. Y mientras dura una incursión la pantalla ya no se apaga.", "<b>VIBRACIÓN</b>: un toque al recibir un disparo, al despedir a alguien y en la cerradura. Se apaga en Opciones."], joke: ["Microblizz ha quitado la barra de la hora para que no sepas cuántas horas extra llevas."] },
  { v: '0.2.1', real: ["<b>MEJORAS DEL REFUGIO</b>: pestaña nueva. BoomBeaver construye con chapas y materiales del alijo: estufa (el frío sube más despacio), enfermería (más vida), gimnasio (más aguante) y estanterías (alijo más grande). Tres niveles cada una. Por fin sirven las cajas llenas de tornillos y telas.", "<b>REPARACIONES</b>: en MEJORAS, el chaleco, el casco y el abrecartas vuelven a estar como nuevos pagando chapas.", "<b>SOBORNAR AL GUARDIA</b>: si hoy el puente del este está cerrado, acércate y paga 800 chapas: el guardia mira hacia otro lado y la salida se abre.", "<b>MUNICIÓN MÁS CARA</b>: las balas cuestan el doble. Ahora importa cuántas llevas (y venderlas también da más).", "<b>TREN DE MERCANCÍAS</b>: una vez por incursión, a una hora al azar, suena una bocina y llega un tren a la playa de vías. Se queda dos minutos: súbete y sales. El ruido atrae a los enemigos.", "<b>REJILLA DEL COLECTOR</b>: salida nueva en la esquina del control militar, junto al despacho. Es tan estrecha que solo se pasa sin mochila: suéltala (MOCHILA > SOLTAR) y sal con lo que quepa en las manos, los bolsillos y la riñonera. Una mochila del suelo se vuelve a poner con PONÉRSELA.", "<b>COPIAS DE SEGURIDAD</b>: el juego guarda solo copias de tu partida (cada vez que cambian tus armas, chapas o alijo, y al entrar en cada incursión). Si algo desaparece, en Opciones > COPIAS DE SEGURIDAD vuelves a una de antes.", "<b>ARREGLADO EN EL MÓVIL</b>: los bolsillos (las vendas) ya se pueden tocar de pie, la palanca los tapaba; con dos palancas suben un poco para no pisar los botones. Si tenías instalada la app vieja (la de la demo), ahora te explica cómo instalar la nueva y te deja jugar a pantalla completa mientras tanto."], joke: ["Microblizz ha subido el precio de las balas «por la inflación». La inflación es Microblizz."] },
  { v: '0.2.0', real: ["<b>YA ES UN JUEGO</b>: Fans of Ratkov deja de ser prototipo y pasa a la estantería de juegos de la biblioteca. Su dirección nueva es games/ratkov; la vieja te trae aquí sola y tu partida sigue donde la dejaste."], joke: ["Microblizz celebra que Ratkov ya no es un prototipo subiendo el precio del PASE VIP. Que aún no existe."] },
  { v: '0.1.5', real: ["<b>CADA ANIMAL, LO SUYO</b>: CrazyBunny da una patada que aturde el doble; MadSquirrel gasta la mitad de aguante al correr; SlyFox despide por la espalda sin agacharse y su abrecartas se mella la mitad; JunkCoon necesita un acierto menos en las cerraduras y rebusca cuerpos más rápido; MeerCat recupera el aguante el doble de rápido. Lo pone en la ficha de cada uno, en Escuadrón."], joke: ["Microblizz recuerda que todos sus empleados son iguales. Unos más iguales que otros, según el animal."] },
  { v: '0.1.4', real: ["<b>CORRER</b>: mantén Mayús (en el móvil, lleva el dedo de la palanca más allá del aro). Gasta la barra nueva de AGUANTE (más si vas con sobrepeso), hace ruido, calienta un poco y corriendo no se dispara.", "<b>AGACHARSE</b>: tecla C o el botón AGACHARSE. Vas a media velocidad, los enemigos te ven a la mitad de distancia y tus pasos no se oyen. Agachado también apuntas mejor.", "<b>DESPEDIR POR LA ESPALDA</b>: agachado y detrás de alguien que no te ha visto, F (o el botón grande) lo despide de un golpe y sin que se entere nadie. Hace falta un <b>abrecartas de directivo</b> (tienda, archivadores y cajas militares), que se mella: cuatro despidos y a la basura. A los jefes solo les quita mucha vida. Sin abrecartas, F da un culatazo que empuja y aturde.", "<b>TECLAS A TU GUSTO</b>: en el ordenador, Opciones (o Pausa) > TECLAS. Toca una acción y pulsa la tecla nueva; si ya la usaba otra, se cambian entre ellas.", "<b>PASE VIP</b>: COGER TODO y el Seguro de Phony quedan con candado hasta que exista el pase. Aquí se juega al Tetris con el botín.", "<b>ARREGLADO</b>: la cerradura ya no se toca con Espacio (eso era esquivar); se toca con la tecla de registrar. El tutorial enseña a correr y a despedir."], joke: ["Recursos Humanos aclara que «despedir por la espalda» es una metáfora. El abrecartas, no.", "Microblizz anuncia el PASE VIP: por solo 9,99 al mes, el botón COGER TODO. Por 19,99, el botón SOLTAR TODO."] },
  { v: '0.1.3', real: ["<b>MOCHILA TETRIS</b>: cada objeto tiene su forma (el fusil, una L larga; la figura de CrazyBunny, una T; los cables, un zigzag…) y hay que encajarlo todo. Se arrastra con el dedo o el ratón y se gira con dos toques o la tecla R. COGER TODO solo mete lo que quepa. ORDENAR solo existe en el refugio, como en el Tarkov.", "<b>CERRADURAS</b>: las cajas fuertes y algunos archivadores y cajas militares vienen cerrados. Toca cuando la aguja pase por la zona dorada. Con frío te tiemblan las manos, y fallar hace ruido. La palanca fuerza a la primera (y suena como una alarma); la nueva llave de despacho abre sin ruido, pero se gasta.", "<b>REBUSCAR CUERPOS</b>: algunos cuerpos esconden algo en la bota, la capucha o el bolsillo de dentro. Ves el cuerpo de cerca y frotas encima del brillo antes de que lleguen los pasos.", "<b>FRÓTATE LAS MANOS</b>: junto a un bidón con fuego, el botón grande se vuelve FROTAR MANOS (en el ordenador, la E). Cuanto más rápido, más calienta.", "<b>SEGURO DE PHONY</b>: antes de entrar, pagas y, si caes, Phony te devuelve lo que llevabas puesto. Casi siempre: a veces pierde el papeleo.", "<b>ENCONTRADO EN INCURSIÓN</b>: los encargos de BoomBeaver solo aceptan lo sacado del Distrito (o fabricado), no lo comprado. Lo encontrado lleva su marca verde.", "<b>MÁS COSAS</b>: la riñonera ahora es una cuadrícula de 2 × 2; con sobrepeso tardas más en volver a esquivar; el tutorial enseña todo esto y se repite desde Opciones (VER TUTORIAL), con premio solo la primera vez. Arreglado el personaje que seguía andando solo en el ordenador."], joke: ["Microblizz ha patentado frotarse las manos. A partir del próximo parche, cada frote costará una chapa.", "Phony asegura que nunca pierde el papeleo. Lo asegura con un seguro de Phony."] },
  { v: '0.1.2', real: ['<b>REGISTRAR MÁS FÁCIL EN EL MÓVIL</b>: junto a una caja o un cuerpo, si no hay nadie a tiro, el botón grande de disparar se vuelve dorado y pone REGISTRAR. Basta tocarlo una vez: sigue buscando mientras te quedes al lado. Con dos palancas, el botón REGISTRAR está a la derecha, junto al pulgar.', '<b>EL FUEGO SE VE</b>: los bidones tienen llamas y un círculo naranja en el suelo. Dentro del círculo el frío baja, y más rápido que antes.'], joke: ['Microblizz ha arreglado la calefacción de la ciudad: ahora los bidones queman. El presupuesto de leña sale de tu sueldo de becario.'] },
  { v: '0.1.1', real: ["<b>TUTORIAL</b>: «El Patio del Refugio», un patio seguro donde aprendes paso a paso a andar, registrar, disparar, curarte, calentarte y salir. Sale la primera vez y se repite desde INCURSIÓN. Al acabarlo, BoomBeaver te da un premio.", "<b>DIFICULTAD BECARIO</b>: la nueva dificultad para empezar (los enemigos pegan la mitad, tardan más en verte, hay menos y la ventisca tarda 12 minutos). Normal sigue siendo la de antes; se cambia en Opciones o en INCURSIÓN.", "<b>MANDOS EN EL MÓVIL</b>: el juego nota solo si tienes el móvil de pie o tumbado y coloca los mandos. Por defecto, una palanca y un botón grande de disparar que apunta solo; en Opciones se quita el apuntado automático para jugar con dos palancas.", "<b>INSTÁLALO</b>: en Opciones, «Instalar». Se abre como una app, con su icono."], joke: ["Microblizz ha creado la dificultad Becario. Está pagada en prácticas, como los becarios."] },
  { v: '0.1.0', real: ["<b>YA SE PUEDE ENTRAR</b>: un shooter de extracción visto desde arriba en la ciudad nevada y en ruinas de Microblizz, años después de la Guerra del Parche. Entra, registra contenedores (lo de dentro aparece poco a poco), carga con lo que puedas y sal por el metro, el puente o la alcantarilla antes de que llegue la ventisca. Si caes, lo pierdes todo menos la riñonera.", "<b>EL ESCUADRÓN</b>: CrazyBunny de líder, MadSquirrel, SlyFox, JunkCoon y MeerCat, cada uno con su ventaja.", "<b>EL REFUGIO</b>: alijo, BoomBeaver el mercader, banco para fabricar vendas, munición y zanahorias bomba, encargos, y el taller, donde montas piezas y anomalías bugueadas que hacen lo que no deberían.", "<b>LO QUE HAY AHÍ FUERA</b>: becarios carroñeros, Seguridad Microblizz con escudo, El Auditor (el jefe de la torre) y El Lag, que va a saltos."], joke: ["Microblizz ha confirmado que la ventisca es una función, no un fallo. Llega a la vez que el mantenimiento de los servidores."] },
];

;
// Fans of Ratkov · PRINCIPAL: arranca el motor, construye la ciudad una sola vez, prepara los controles y lleva el bucle de cada
// fotograma. En el título y en el refugio la cámara pasea despacio por la ciudad nevada, de fondo.
'use strict';
const RELOJ = { antes: 0, hora: 0, paseo: 0 };
function arranca() {
  iniciaMotor(); construyeMapa(); preparaBalas(); preparaControles(); ajustaMochilas(); ajustaAlijo(); // las partidas de antes pasan a la mochila Tetris
  el('carga').hidden = true; NUCLEO.listo();   // la splash de core (ADR 091) espera a esto para irse
  el('t-ver').textContent = 'v' + (NEWS[0] ? NEWS[0].v : '0.1.0');
  el('t-jugar').onclick = () => { play('select'); abreRefugio('incursion'); };
  el('t-como').onclick = () => { play('select'); muestraComo(); };
  el('t-op').onclick = () => { play('select'); muestraOpciones(); };
  el('r-opciones').onclick = () => { play('select'); muestraOpciones(); };
  document.querySelectorAll('#r-pestanas button').forEach(b => (b.onclick = () => { play('select'); cambiaPestana(b.dataset.p); }));
  el('titulo').hidden = false; musica('olvidados');
  // para probar: ?ir=incursion entra directo
  const q = new URLSearchParams(location.search);
  if (q.get('ir') === 'refugio') abreRefugio(q.get('p') || 'incursion');
  if (q.get('ir') === 'incursion') { el('titulo').hidden = true; empiezaIncursion(); }
  requestAnimationFrame(fotograma);
}
function fotograma(ms) {
  requestAnimationFrame(fotograma);
  const dt = Math.min(0.05, (ms - RELOJ.antes) / 1000 || 0.016); RELOJ.antes = ms; RELOJ.hora += dt;
  vigilaMusica();
  if (RAID.activa) {
    leeControles(JUG.x, JUG.z);
    // las ventanas: Tab abre o cierra la mochila, M el mapa, Esc cierra lo que haya o pausa
    if (pulsado('mochila')) { if (el('v-mochila').hidden) abreMochila(); else cierraVentana('v-mochila'); }
    if (pulsado('mapa') && !RAID.tuto) { if (el('v-mapa').hidden) abreMapa(); else cierraVentana('v-mapa'); }
    if (pulsado('pausa')) { if (!el('v-teclas').hidden) { cierraVentana('v-teclas'); abrePausa(); } else if (!el('v-botin').hidden || !el('v-mochila').hidden || !el('v-mapa').hidden) cierraTodas(); else if (RAID.pausa) cierraVentana('v-pausa'); else abrePausa(); }
    if (!RAID.pausa) { avanzaIncursion(dt); avanzaBotin(dt); }
    if (JUG) {
      const t = TEMBLOR > 0 ? TEMBLOR : 0; TEMBLOR = Math.max(0, TEMBLOR - dt);
      // la cámara va un poco por delante de donde miras, para ver venir las cosas
      const adel = ENT.apunta ? 3.2 : 1.5;
      // de pie, el personaje va algo más arriba en la pantalla para ver lo que viene (los mandos ocupan la parte de abajo)
      const abajo = ORIENTA.vertical && ENT.tactil ? 4.2 : 0;
      const cx = JUG.x + Math.sin(JUG.a) * adel + entre(-t, t), cz = JUG.z + Math.cos(JUG.a) * adel * 0.7 + abajo + entre(-t, t);
      RELOJ.cx = RELOJ.cx == null ? cx : RELOJ.cx + (cx - RELOJ.cx) * Math.min(1, dt * 6); RELOJ.cz = RELOJ.cz == null ? cz : RELOJ.cz + (cz - RELOJ.cz) * Math.min(1, dt * 6);
      camaraEn(RELOJ.cx, RELOJ.cz); avanzaTapan(JUG.x, JUG.z, dt); avanzaHud(dt);
    }
  } else {
    // de fondo: un paseo lento por la ciudad
    PULSO.clear(); RELOJ.paseo += dt * 0.03;
    const x = Math.sin(RELOJ.paseo) * 40, z = -14 + Math.sin(RELOJ.paseo * 0.7) * 18;
    camaraEn(x, z); avanzaTapan(9999, 9999, dt); RELOJ.cx = null; RELOJ.cz = null;
    if (JUG) avanzaParticulas(dt);
    vientoSuena(0.12);
    const u = MOTOR.postMat.uniforms; u.frio.value = 0; u.dano.value = 0; u.lag.value = 0; u.blanco.value = 0;
  }
  animaFuegos(RELOJ.hora, MOTOR.x, MOTOR.z);
  avanzaMotor(dt, RELOJ.hora);
  pintaEscena();
}
arranca();
