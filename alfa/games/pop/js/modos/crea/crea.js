// Fans of Pop · CREA TU NIVEL (tarea 958): pintas un tablero con el dedo, lo pasas y retas a alguien con un enlace a igualar tus toques.
// Sin corazones, sin premios y sin límite de toques. Se entra por Amigos; el último dibujo se guarda en SAVE.crea.
// Las reglas puras, en js/modos/crea/crea-reglas.js; el reto y el enlace, en js/modos/crea/crea-reto.js. De momento solo en la alfa y en localhost.
'use strict';
// { fase: 'pinta' | 'juega', paso: 'pinta' | 'decora', cat, dibujo, deco, herramienta, T, minimo, reto (null si es tuyo), pintando }
// La decoración (fondo, pops, figuras y música), en js/modos/crea/crea-deco.js; lo que se ve del cohete, en crea-cohete.js.
let PP_CREA = null;
const PP_CREA_X = Object.freeze({ x: 490, y: 62, r: 34 });
const PP_CREA_NOMBRES = Object.freeze({ normal: 'NORMAL', hielo: 'HIELO', concha: 'CONCHA', cohete: 'COHETE', vacia: 'BORRAR' });
const PP_CREA_ICONOS = Object.freeze({ hielo: 'i-copo', concha: 'i-concha', cohete: 'i-cohete' });
function ppCreaTablero(dibujo) {
  const { lado, mask, need, esp } = PP_CREA_R.tablero(dibujo);
  return ppNuevoTablero({ g: 0, mundo: 0, lado, mask, need, esp, opt: [], limite: 9999, amigos: 0, jefe: false }, { equipo: [] });
}
function ppCreaAbre() {
  if (PP_CARGA.espera(PP_CARGA.deMundo(0), ppCreaAbre)) return;
  SAVE.crea = PP_CREA_R.estado(SAVE.crea);
  PP_CREA = { fase: 'pinta', paso: 'pinta', cat: 'f', dibujo: PP_CREA_R.dibujoDe(SAVE.crea), herramienta: 'normal', T: null, minimo: null, reto: null, pintando: false };
  PP_POPS_JUEGO.alDia(); ppCierra(); ppIrA('crea'); ppCreaPinta(); ppTutorial('crea');
}
function ppCreaSal() { PP_CREA = null; $pp('#pp-crea').hidden = true; $pp('#pp-crea-huecos').hidden = true; ppCierra(); ppIrA('titulo'); }
// deja de jugar y vuelve a pintar (con lo que haya en el dibujo)
function ppCreaPinta() {
  const C = PP_CREA;
  C.fase = 'pinta'; C.reto = null; PP_FX.celdas = {};
  C.dibujo = PP_CREA_R.dibujoDe(SAVE.crea);   // tras un reto o con el pase del anuncio gastado, lo del hueco
  C.deco = PP_CREA_R.decoDe(SAVE.crea);
  ppCreaRehaz(); ppCreaCuenta();
  if (C.minimo === null) C.paso = 'pinta';   // un hueco vacío no se puede decorar
  ppCreaPanel();
}
function ppCreaRehaz() {
  const T = ppCreaTablero(PP_CREA.dibujo), pop = ppCreaSkin();
  if (pop !== null) T.pop = pop;   // lo lee ppPintaTablero (js/comun/dibujo/pintar.js)
  PP_CREA.T = T;
}
// los toques con los que se puede pasar lo pintado (al soltar el dedo, no en cada casilla)
function ppCreaCuenta() {
  const C = PP_CREA, T = C.T;
  C.minimo = PP_CREA_R.vale(C.dibujo) ? ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp).length : null;
}
function ppCreaJuega(reto = null) {
  const C = PP_CREA;
  C.fase = 'juega'; C.reto = reto; PP_FX.celdas = {}; PP_FX.parts = []; C.vuelos = [];
  ppCreaRehaz(); ppCierra(); ppCreaPanel(); ppFxEntraSala(C.T);
  if (C.T.esp.includes(PP_ESP.cohete)) ppCreaCoheteLola();
}
/* ---------- los toques del lienzo (los llama js/principal.js) ---------- */
function ppCreaAbajo(lx, ly) {
  if (Math.hypot(lx - PP_CREA_X.x, ly - PP_CREA_X.y) <= PP_CREA_X.r + 6) { play('select'); ppCreaSal(); return; }
  if (PP_CREA.fase === 'juega') { ppCreaPop(ppCeldaEn(ppGeom(PP_CREA.T.n), lx, ly)); return; }
  if (PP_CREA.paso !== 'pinta') return;   // decorando, el tablero solo se mira
  PP_CREA.pintando = true; ppCreaMueve(lx, ly);
}
function ppCreaMueve(lx, ly) {
  const C = PP_CREA; if (!C || C.fase !== 'pinta' || !C.pintando) return;
  const d = PP_CREA_R.pinta(C.dibujo, ppCeldaEn(ppGeom(PP_CREA_R.ladoDe(C.dibujo)), lx, ly), C.herramienta);
  if (d === C.dibujo) return;
  C.dibujo = d; PP_FX.celdas = {}; ppCreaRehaz(); play('select');
}
function ppCreaArriba() {
  const C = PP_CREA; if (!C || !C.pintando) return;
  C.pintando = false;
  SAVE.crea = PP_CREA_R.guarda(SAVE.crea, C.dibujo); ppGuarda();
  ppCreaCuenta(); ppCreaPanel();
}
function ppCreaPop(i) {
  const T = PP_CREA.T;
  if (i < 0 || !T.mask[i] || T.hecho) return;
  const r = ppToca(T, i); if (!r) return;
  ppFxToque(T, i, r); ppCreaCoheteToque(T, r); ppCreaPanel();
  if (!r.hecho) return;
  ppFxConfeti(T); play('ppVictoria');
  setTimeout(() => { if (PP_CREA && PP_CREA.T === T) ppCreaFin(); }, 900);
}
/* ---------- los botones de abajo ---------- */
function ppCreaPieza(id) {
  const b = ppBoton('', 'pp-crea-pieza' + (PP_CREA.herramienta === id ? ' pp-puesta' : ''), () => { PP_CREA.herramienta = id; ppCreaPanel(); if (id === 'cohete') ppCreaCoheteLola(); });
  const ico = PP_CREA_ICONOS[id];
  b.innerHTML = `${ico ? ppIcono(ico, 58, '#7fd0ff') : `<i class="pp-crea-${id}"></i>`}<span>${tr(PP_CREA_NOMBRES[id])}</span>`;
  return b;
}
function ppCreaTexto(texto) { const p = document.createElement('p'); p.className = 'pp-crea-texto'; p.textContent = texto; return p; }
function ppCreaPanel() {
  const C = PP_CREA, panel = $pp('#pp-crea'), caja = document.createElement('div');
  panel.hidden = false; caja.className = 'pp-crea-caja'; panel.replaceChildren(caja);
  ppCreaPintaHuecos(C.fase === 'pinta');
  if (C.fase === 'juega') {
    caja.append(ppCreaTexto(C.reto ? tr('Toques: {n} · a igualar: {m}', { n: C.T.toques, m: C.reto.toques }) : tr('Toques: {n}', { n: C.T.toques })));
    caja.append(ppBoton(tr('EMPEZAR DE NUEVO'), 'pp-btn2 pp-azul', () => ppCreaJuega(C.reto)));
    if (!C.reto) caja.append(ppBoton(tr('CAMBIAR EL DIBUJO'), 'pp-btn2 pp-azul', ppCreaPinta));
    return;
  }
  caja.append(ppCreaPasos(), ...(C.paso === 'pinta' ? ppCreaPanelPinta() : ppCreaPanelDeco()));
}
function ppCreaPanelPinta() {
  const C = PP_CREA, fila = document.createElement('div'); fila.className = 'pp-crea-piezas';
  fila.append(...PP_CREA_R.HERRAMIENTAS.map(ppCreaPieza));
  const listo = C.minimo !== null;
  const sigue = ppBoton(tr('DECORAR'), 'pp-btn pp-pago', () => ppCreaPaso('decora'));
  sigue.disabled = !listo;
  return [ppCreaTamanos(), fila, ppCreaTexto(listo ? tr('Se puede pasar en {n} toques', { n: C.minimo }) : tr('Pinta al menos {n} burbujas', { n: PP_CREA_R.MINIMO })), sigue];
}
/* ---------- dibujo ---------- */
// la bandeja rosa: mientras se dibuja se ven los huecos de toda la rejilla
function ppCreaPintaBandeja(c, g, r) {
  c.save();
  c.shadowColor = 'rgba(120,50,110,.3)'; c.shadowBlur = 18; c.shadowOffsetY = 10;
  c.fillStyle = '#ffd6ea'; c.beginPath(); c.roundRect(g.x - 20, g.y - 20, g.lado + 40, g.lado + 40, 52); c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = 8; c.strokeStyle = '#ff77b4'; c.stroke();
  c.lineWidth = 4; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(g.x - 9, g.y - 9, g.lado + 18, g.lado + 18, 42); c.stroke();
  PP_CREA.dibujo.forEach((v, i) => {
    if (v) return;
    const [cx, cy] = ppCentro(g, i);
    c.fillStyle = '#ffc2de'; c.beginPath(); c.arc(cx, cy, r * 0.78, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f7a8cd'; c.beginPath(); c.arc(cx, cy - 2, r * 0.6, 0, Math.PI * 2); c.fill();
  });
  c.restore();
}
function ppCreaPintaBurbujas(c, t) {
  const T = PP_CREA.T, g = ppGeom(T.n), r = g.celda * 0.44, estilo = PP_POPS_JUEGO.estiloCon(ppEstiloDeTablero(T), 0, T.pop);
  ppCreaPintaBandeja(c, g, r);
  for (let i = 0; i < T.up.length; i++) {
    if (!T.mask[i]) continue;
    const [cx, cy] = ppCentro(g, i);
    ppBurbuja(c, cx, cy, r, i, T.n, T.up[i], null, false, false, t, estilo);
    if (estilo && estilo.caritas) ppCaritaEnBurbuja(c, cx, cy, r, i, T, t, estilo.caritas, T.up[i]);
    if (ppEspecialVista(T.up[i], T.esp ? T.esp[i] : 0)) ppEspecial(c, cx, cy, r, i, T, t);
  }
}
// la franja de arriba: rosa, con su festón y la burbuja dorada de cerrar
function ppCreaPintaFranja(c) {
  c.save();
  c.shadowColor = 'rgba(150,40,100,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
  c.fillStyle = '#ff77b4'; c.beginPath(); c.roundRect(14, 20, 512, 84, 34); c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = '#fff';
  for (let x = 40; x < 510; x += 36) { c.beginPath(); c.arc(x, 105, 13, 0, Math.PI); c.fill(); }
  ppTexto(c, tr(PP_CREA.reto ? 'RETO' : 'CREA TU NIVEL'), 236, 63, 36, '#fff', 'center', '#a8326c');
  const { x, y, r } = PP_CREA_X;
  c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(x, y, r - 4, 0, Math.PI * 2); c.fill(); c.lineWidth = 5; c.stroke();
  c.strokeStyle = '#8a4a00'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 10, y - 10); c.lineTo(x + 10, y + 10); c.moveTo(x + 10, y - 10); c.lineTo(x - 10, y + 10); c.stroke();
  c.restore();
}
function ppPintaCrea(c, t) {
  const { fondo, flota } = ppCreaEscena();
  ppPintaFondo(c, fondo, t, false, flota);
  if (PP_CREA.fase === 'pinta') ppCreaPintaBurbujas(c, t); else { ppPintaTablero(c, PP_CREA.T, t); ppCreaCohetePinta(c, t); }
  ppCreaPintaFranja(c);
  ppPintaEfectos(c, t);
}
// el puerto del modo (js/comun/pantallas/modos.js)
PP_MODOS.apunta('crea', {
  tablero: () => PP_CREA && PP_CREA.T,
  estado: () => ({ fin: null, empezado: true }),
  salir: () => ppCreaSal(),
  textoSalir: () => tr('Salir'),
});
