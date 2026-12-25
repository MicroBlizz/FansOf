// Fans of Pop · CREA TU NIVEL (tarea 958): pintas un tablero con el dedo, lo pasas y retas a alguien con un enlace a igualar tus toques.
// Sin corazones, sin premios y sin límite de toques. Se entra por Amigos; el último dibujo se guarda en SAVE.crea.
// Las reglas puras, en js/modos/crea/crea-reglas.js; el reto y el enlace, en js/modos/crea/crea-reto.js. De momento solo en la alfa y en localhost.
'use strict';
// { fase: 'pinta' | 'juega', dibujo, herramienta, T, minimo, reto (null si es tuyo), pintando }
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
  PP_CREA = { fase: 'pinta', dibujo: PP_CREA_R.dibujoDe(SAVE.crea), herramienta: 'normal', T: null, minimo: null, reto: null, pintando: false };
  ppCierra(); ppIrA('crea'); ppCreaPinta(); ppTutorial('crea');
}
function ppCreaSal() { PP_CREA = null; $pp('#pp-crea').hidden = true; $pp('#pp-crea-huecos').hidden = true; ppCierra(); ppIrA('titulo'); }
// deja de jugar y vuelve a pintar (con lo que haya en el dibujo)
function ppCreaPinta() {
  const C = PP_CREA;
  C.fase = 'pinta'; C.reto = null; PP_FX.celdas = {};
  C.dibujo = PP_CREA_R.dibujoDe(SAVE.crea);   // tras un reto o con el pase del anuncio gastado, lo del hueco
  ppCreaRehaz(); ppCreaCuenta(); ppCreaPanel();
}
function ppCreaRehaz() { PP_CREA.T = ppCreaTablero(PP_CREA.dibujo); }
// los toques con los que se puede pasar lo pintado (al soltar el dedo, no en cada casilla)
function ppCreaCuenta() {
  const C = PP_CREA, T = C.T;
  C.minimo = PP_CREA_R.vale(C.dibujo) ? ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp).length : null;
}
function ppCreaJuega(reto = null) {
  const C = PP_CREA;
  C.fase = 'juega'; C.reto = reto; PP_FX.celdas = {}; PP_FX.parts = [];
  ppCreaRehaz(); ppCierra(); ppCreaPanel(); ppFxEntraSala(C.T);
}
/* ---------- los toques del lienzo (los llama js/principal.js) ---------- */
function ppCreaAbajo(lx, ly) {
  if (Math.hypot(lx - PP_CREA_X.x, ly - PP_CREA_X.y) <= PP_CREA_X.r + 6) { play('select'); ppCreaSal(); return; }
  if (PP_CREA.fase === 'juega') { ppCreaPop(ppCeldaEn(ppGeom(PP_CREA.T.n), lx, ly)); return; }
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
  ppFxToque(T, i, r); ppCreaPanel();
  if (!r.hecho) return;
  ppFxConfeti(T); play('ppVictoria');
  setTimeout(() => { if (PP_CREA && PP_CREA.T === T) ppCreaFin(); }, 900);
}
/* ---------- los botones de abajo ---------- */
function ppCreaPieza(id) {
  const b = ppBoton('', 'pp-crea-pieza' + (PP_CREA.herramienta === id ? ' pp-puesta' : ''), () => { PP_CREA.herramienta = id; ppCreaPanel(); });
  const ico = PP_CREA_ICONOS[id];
  b.innerHTML = `${ico ? ppIcono(ico, 58, '#7fd0ff') : `<i class="pp-crea-${id}"></i>`}<span>${tr(PP_CREA_NOMBRES[id])}</span>`;
  return b;
}
function ppCreaTexto(texto) { const p = document.createElement('p'); p.className = 'pp-crea-texto'; p.textContent = texto; return p; }
function ppCreaPanel() {
  const C = PP_CREA, panel = $pp('#pp-crea');
  panel.hidden = false; panel.replaceChildren();
  ppCreaPintaHuecos(C.fase === 'pinta');
  if (C.fase === 'juega') {
    panel.append(ppCreaTexto(C.reto ? tr('Toques: {n} · a igualar: {m}', { n: C.T.toques, m: C.reto.toques }) : tr('Toques: {n}', { n: C.T.toques })));
    panel.append(ppBoton(tr('EMPEZAR DE NUEVO'), 'pp-btn2 pp-azul', () => ppCreaJuega(C.reto)));
    if (!C.reto) panel.append(ppBoton(tr('CAMBIAR EL DIBUJO'), 'pp-btn2 pp-azul', ppCreaPinta));
    return;
  }
  const fila = document.createElement('div'); fila.className = 'pp-crea-piezas';
  fila.append(...PP_CREA_R.HERRAMIENTAS.map(ppCreaPieza));
  const listo = C.minimo !== null;
  const jugar = ppBoton(tr('PROBAR Y RETAR'), 'pp-btn', () => ppCreaJuega());
  jugar.disabled = !listo;
  panel.append(ppCreaTamanos(), fila, ppCreaTexto(listo ? tr('Se puede pasar en {n} toques', { n: C.minimo }) : tr('Pinta al menos {n} burbujas', { n: PP_CREA_R.MINIMO })), jugar);
}
/* ---------- dibujo ---------- */
function ppCreaPintaRejilla(c, g) {
  c.save();
  c.fillStyle = 'rgba(255,255,255,0.72)'; c.beginPath(); c.roundRect(g.x - 14, g.y - 14, g.lado + 28, g.lado + 28, 36); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#ff9ac8'; c.setLineDash([8, 8]);
  PP_CREA.dibujo.forEach((v, i) => {
    if (v) return;
    const [cx, cy] = ppCentro(g, i); c.beginPath(); c.arc(cx, cy, g.celda * 0.34, 0, Math.PI * 2); c.stroke();
  });
  c.restore();
}
// las burbujas pintadas, sin bandeja: mientras se dibuja se ve la rejilla entera
function ppCreaPintaBurbujas(c, t) {
  const T = PP_CREA.T, g = ppGeom(T.n), r = g.celda * 0.44, estilo = PP_POPS_JUEGO.estiloCon(ppEstiloDeTablero(T), 0, T.pop);
  ppCreaPintaRejilla(c, g);
  for (let i = 0; i < T.up.length; i++) {
    if (!T.mask[i]) continue;
    const [cx, cy] = ppCentro(g, i);
    ppBurbuja(c, cx, cy, r, i, T.n, T.up[i], null, false, false, t, estilo);
    if (estilo && estilo.caritas) ppCaritaEnBurbuja(c, cx, cy, r, i, T, t, estilo.caritas, T.up[i]);
    if (ppEspecialVista(T.up[i], T.esp ? T.esp[i] : 0)) ppEspecial(c, cx, cy, r, i, T, t);
  }
}
function ppPintaCrea(c, t) {
  ppPintaFondo(c, PP_MUNDOS[0].fondo, t);
  if (PP_CREA.fase === 'pinta') ppCreaPintaBurbujas(c, t); else ppPintaTablero(c, PP_CREA.T, t);
  c.save(); c.lineWidth = 5;
  c.fillStyle = '#ff6fb0'; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(24, 32, 390, 60, 30); c.fill(); c.stroke();
  ppTexto(c, tr(PP_CREA.reto ? 'RETO' : 'CREA TU NIVEL'), 219, 63, 30, '#fff', 'center', '#a8326c');
  const { x, y, r } = PP_CREA_X;
  c.fillStyle = '#3f9fe0'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 11, y - 11); c.lineTo(x + 11, y + 11); c.moveTo(x + 11, y - 11); c.lineTo(x - 11, y + 11); c.stroke();
  c.restore();
  ppPintaEfectos(c, t);
}
// el puerto del modo (js/comun/pantallas/modos.js)
PP_MODOS.apunta('crea', {
  tablero: () => PP_CREA && PP_CREA.T,
  estado: () => ({ fin: null, empezado: true }),
  salir: () => ppCreaSal(),
  textoSalir: () => tr('Salir'),
});
