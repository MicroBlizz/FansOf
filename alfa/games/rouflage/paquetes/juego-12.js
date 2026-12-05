// Fans Of · paquete games/rouflage/paquetes/juego-12.js (construir, ADR 276): 6 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-12.js.lineas.json
// Fans of Rouflage · MI ESCENARIO (el pincel): pintar el suelo y las paredes de tu escenario. Herramientas: pincel, goma, cubo (rellena lo
// del mismo color en ese suelo o esa pared, sin pasar a otro) y cuentagotas; cuatro grosores; deshacer y borrar todo (con ventana de «¿seguro?»).
// Las de Paint (píxel, espray, formas, estampar, espejo, rehacer) están en escenario-pincel2.js; seleccionar y el panel, en escenario-pincel3.js. Colores: los de la
// paleta del juego y cualquier otro con el selector («color libre»), con los últimos usados a mano. La pintura es la rejilla de
// escenario-pinta.js (celdas de SALA.PR unidades sobre todo el mapa, con el índice de su color): se pinta directamente en ella, así lo que ves
// es lo que se guarda; el muro visto desde arriba no se pinta. Solo se rehacen las baldosas de debajo del pincel. Va después de escenario.js.
'use strict';
const PINCEL_ESC = { herr: 'pincel', radio: 1, color: '#ff4b5c', recientes: [], pasos: [], ultimo: null, pintando: false };
const RADIOS_ESC = [5, 10, 20, 38];
const COLORES_ESC = ['#fff6ea', '#cdb9ea', '#9aa3b5', '#5c606b', '#20102c', '#ff4b5c', '#ff6fb5', '#b45cff', '#3a2a5e', '#2e8bff', '#39d5e8', '#7ee04a',
  '#3c8f3d', '#ffcb3d', '#ff7a1a', '#d9a25b', '#8f6540', '#f1e6cc'];
const ESC_HERR = [['pincel', 'Pincel', 'pincel'], ['pixel', 'Píxel', 'pixel'], ['espray', 'Espray', 'espray'], ['goma', 'Goma', 'goma'], ['cubo', 'Rellenar', 'cubo'],
  ['linea', 'Línea', 'linea'], ['rect', 'Rectángulo', 'cuadro'], ['elipse', 'Círculo', 'circulo'], ['patron', 'Estampar', 'patron'], ['sel', 'Seleccionar', 'seleccion'], ['gota', 'Cuentagotas', 'gota']];

// el índice de un color en la paleta de la pintura (si se llena, se quitan los que ya no se usan; si aún así no cabe, el más parecido)
function escIndiceColor(hex) {
  const p = escenarioSala().pint; hex = hex.toLowerCase();
  let i = p.pal.indexOf(hex); if (i >= 0) return i + 1;
  if (p.pal.length >= 63) {
    const usa = new Uint8Array(64); for (const v of p.cel) usa[v] = 1;
    const mapa = new Uint8Array(64), pal = []; for (let v = 1; v <= p.pal.length; v++) if (usa[v]) { pal.push(p.pal[v - 1]); mapa[v] = pal.length; }
    for (let j = 0; j < p.cel.length; j++) p.cel[j] = mapa[p.cel[j]];
    p.pal = pal; p.ver++;
  }
  if (p.pal.length < 63) { p.pal.push(hex); return p.pal.length; }
  const [r, g, b] = hexRgb(hex); let mejor = 1, md = 1e9;
  p.pal.forEach((h, k) => { const [r2, g2, b2] = hexRgb(h), d = difColor(r, g, b, r2, g2, b2); if (d < md) { md = d; mejor = k + 1; } });
  return mejor;
}
const escCelda = q => { const p = escenarioSala().pint; return [Math.floor(q.x / p.r), Math.floor(q.y / p.r)]; };
// de qué es cada celda de la pintura: 0 muro (no se pinta) o 1 + el índice de su zona (suelo) o 300 + él (pared de frente)
function escMascara() {
  const sala = escenarioSala(), M = escMundo(sala.id), p = sala.pint;
  if (sala._masc && sala._mascM === M.id && sala._mascR === p.r) return sala._masc;
  const m = new Uint16Array(p.w * p.h), suelo = M.zonas.map(zo => M.zonas.findIndex(o => o.suelo === zo.suelo)), pared = M.zonas.map(zo => M.zonas.findIndex(o => o.pared === zo.pared));
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) {
    const x = (i + 0.5) * p.r, y = (j + 0.5) * p.r, t = escTipoEn(M, x, y); if (t === VACIO) continue;
    const z = M.zonaDe[((y / CEL) | 0) * M.MW + ((x / CEL) | 0)];
    m[j * p.w + i] = (t === CARA ? 300 + (pared[z] || 0) : 1 + (suelo[z] || 0));      // el mismo suelo (o papel) cuenta como una sola zona
  }
  sala._masc = m; sala._mascM = M.id; sala._mascR = p.r; return m;
}
function escTodoSucio() { const s = escenarioSala(); escTilesSucias(s, -1e4, -1e4, 1e5, 1e5); MIESC.sucio = true; }
function escGuardaPaso() { const p = escenarioSala().pint; PINCEL_ESC.pasos.push(p.cel.slice()); if (PINCEL_ESC.pasos.length > 20) PINCEL_ESC.pasos.shift(); PINCEL2.rehacer.length = 0; }
function escDeshace() {
  const d = PINCEL_ESC.pasos.pop(), p = escenarioSala().pint; if (!d) { play('deny'); return; }
  escSelOlvida(); PINCEL2.rehacer.push(p.cel.slice()); if (PINCEL2.rehacer.length > 20) PINCEL2.rehacer.shift();
  p.cel.set(d); p.ver++; play('tick'); escGuarda(); escTodoSucio(); escPincelRefresca();
}
function escBorraTodo() {
  const p = escenarioSala().pint; if (!p.cel.some(v => v)) { play('deny'); return; }
  escSeguro(tr('¿BORRAR TODA LA PINTURA?'), tr('Se borra toda la pintura de este escenario. Los muebles se quedan.'), tr('BORRAR TODO'), () => {
    escSelOlvida(); escGuardaPaso(); p.cel.fill(0); p.ver++; play('pop'); escGuarda(); escTodoSucio(); escAviso(tr('Pintura borrada (puedes deshacerlo)'));
  });
}
// un toque redondo del pincel (o de la goma) en la rejilla, solo en suelo y paredes
function escSello(q, v) {
  const p = escenarioSala().pint, R = RADIOS_ESC[PINCEL_ESC.radio], rc = R / p.r, ci = q.x / p.r, cj = q.y / p.r, masc = escMascara();
  for (let j = Math.max(0, Math.floor(cj - rc)); j <= Math.min(p.h - 1, Math.ceil(cj + rc)); j++)
    for (let i = Math.max(0, Math.floor(ci - rc)); i <= Math.min(p.w - 1, Math.ceil(ci + rc)); i++)
      if ((i + 0.5 - ci) ** 2 + (j + 0.5 - cj) ** 2 <= rc * rc && masc[j * p.w + i]) p.cel[j * p.w + i] = v;
  p.ver++; escTilesSucias(escenarioSala(), q.x - R - 8, q.y - R - 8, q.x + R + 8, q.y + R + 8);
  if (PINCEL2.espejo && !q.espejo) escSello({ x: 2 * escEspejoX() - q.x, y: q.y, espejo: true }, v);      // el espejo (escenario-pincel2.js)
}
function escTrazo(a, b, v) {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, RADIOS_ESC[PINCEL_ESC.radio] * 0.4)));
  for (let k = 1; k <= n; k++) escSello({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n }, v);
}
// el cubo: rellena lo que toca del mismo color, sin pasar de un suelo a otro distinto ni de la pared al suelo (ni al revés)
function escRellena(q, v) {
  if (PINCEL2.espejo && !q.espejo) escRellena({ x: 2 * escEspejoX() - q.x, y: q.y, espejo: true }, v);      // el espejo (escenario-pincel2.js)
  const p = escenarioSala().pint, [i0, j0] = escCelda(q); if (i0 < 0 || j0 < 0 || i0 >= p.w || j0 >= p.h) return;
  const masc = escMascara(), k0 = j0 * p.w + i0, zona = masc[k0], de = p.cel[k0];
  if (de === v || !zona) return;
  const igual = k => p.cel[k] === de && masc[k] === zona;
  const pila = [k0]; p.cel[k0] = v;
  while (pila.length) {
    const k = pila.pop(), i = k % p.w, j = (k - i) / p.w;
    if (i > 0 && igual(k - 1)) { p.cel[k - 1] = v; pila.push(k - 1); }
    if (i < p.w - 1 && igual(k + 1)) { p.cel[k + 1] = v; pila.push(k + 1); }
    if (j > 0 && igual(k - p.w)) { p.cel[k - p.w] = v; pila.push(k - p.w); }
    if (j < p.h - 1 && igual(k + p.w)) { p.cel[k + p.w] = v; pila.push(k + p.w); }
  }
  p.ver++; escTodoSucio();
}
// el cuentagotas: el color pintado o, si no hay, el de la sala debajo
function escCogeColor(q) {
  const sala = escenarioSala(), p = sala.pint, [i, j] = escCelda(q), v = i >= 0 && j >= 0 && i < p.w && j < p.h ? p.cel[j * p.w + i] : 0;
  if (v) return p.pal[v - 1];
  const [, g] = lienzo(1, 1, true); g.translate(-Math.round(q.x), -Math.round(q.y));      // el color del escenario debajo: un píxel suyo
  escPintaCrudo(g, escMundo(sala.id), { x0: Math.round(q.x) - 1, y0: Math.round(q.y) - 1, x1: Math.round(q.x) + 2, y1: Math.round(q.y) + 2 });
  const d = g.getImageData(0, 0, 1, 1).data;
  return rgbHex(d[0], d[1], d[2]);
}
const escDentro = q => escTipoEn(escMundoAct(), q.x, q.y) !== VACIO;
function escPincelAbajo(q) {
  if (escPincel2Abajo(q)) return;      // píxel, espray, formas, estampar y seleccionar (escenario-pincel2.js y 3)
  if (!escDentro(q)) return;
  const h = PINCEL_ESC.herr;
  if (h === 'gota') { const c = escCogeColor(q); if (c) { escPonColor(c); PINCEL_ESC.herr = 'pincel'; escPincelRefresca(); play('select'); } return; }
  escGuardaPaso();
  if (h === 'cubo') { escRellena(q, escIndiceColor(PINCEL_ESC.color)); play('pop'); escGuarda(); MIESC.sucio = true; return; }
  PINCEL_ESC.pintando = true; PINCEL_ESC.ultimo = q; escSello(q, h === 'goma' ? 0 : escIndiceColor(PINCEL_ESC.color)); MIESC.sucio = true;
}
function escPincelMueve(q) {
  if (escPincel2Mueve(q)) return;
  if (!PINCEL_ESC.pintando) return;
  escTrazo(PINCEL_ESC.ultimo, q, PINCEL_ESC.herr === 'goma' ? 0 : escIndiceColor(PINCEL_ESC.color)); PINCEL_ESC.ultimo = q;
}
function escPincelArriba() { if (escPincel2Arriba()) return; if (!PINCEL_ESC.pintando) return; PINCEL_ESC.pintando = false; escGuarda(); }
// el trazo que se empezaba con un dedo, fuera (al poner el segundo dedo para el zoom)
function escPincelCancela() {
  if (escPincel2Cancela()) return;
  if (!PINCEL_ESC.pintando) return; PINCEL_ESC.pintando = false;
  const d = PINCEL_ESC.pasos.pop(), p = escenarioSala().pint; if (d) { p.cel.set(d); p.ver++; escTodoSucio(); }
}
function escPintaCursor(c, q) {
  escPintaEncima2(c, q);      // la rejilla, la forma que dibujas, el espejo y lo seleccionado (escenario-pincel2.js)
  if (!q || ['pixel', 'sel', 'rect', 'elipse', 'linea'].includes(PINCEL_ESC.herr) || (PINCEL_ESC.herr === 'patron' && PINCEL2.patronCubo)) return;
  if (!escDentro(q) || PINCEL_ESC.herr === 'cubo' || PINCEL_ESC.herr === 'gota') return;
  const r = RADIOS_ESC[PINCEL_ESC.radio];
  c.lineWidth = 2.5; c.strokeStyle = OL; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.stroke();
  c.lineWidth = 1.2; c.strokeStyle = PINCEL_ESC.herr === 'goma' ? '#fff6ea' : PINCEL_ESC.color; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.stroke();
}
function escPonColor(hex) {
  hex = hex.toLowerCase(); PINCEL_ESC.color = hex; if (PINCEL_ESC.herr === 'goma' || PINCEL_ESC.herr === 'gota') PINCEL_ESC.herr = 'pincel';
  if (!COLORES_ESC.includes(hex)) { const r = PINCEL_ESC.recientes; const i = r.indexOf(hex); if (i >= 0) r.splice(i, 1); r.unshift(hex); r.length = Math.min(r.length, 6); }
  escPincelRefresca();
}
// el panel (herramientas, opciones y colores) está en escenario-pincel3.js
function preparaPincelEsc() { /* el panel se rehace al entrar en PINTAR (escPincelRefresca) */ }

;
// Fans of Rouflage · MI ESCENARIO, LAS HERRAMIENTAS DE PAINT (pedidas por Daniel el 27-10-2026): PÍXEL (cuadraditos exactos de 1, 2 o 4 celdas, con
// rejilla al acercar), ESPRAY, LÍNEA, RECTÁNGULO y CÍRCULO (borde o relleno), ESTAMPAR (cuadros, rayas, diagonales y lunares, con pincel o
// rellenando), ESPEJO (lo que pintas sale también al otro lado de una raya) y REHACER. Todo escribe en la rejilla de la pintura de
// escenario-pinta.js, solo en suelo y paredes (escMascara). SELECCIONAR y el panel están en escenario-pincel3.js. Va después de escenario-pincel.js.
'use strict';

const PINCEL2 = { pixel: 0, forma: 'borde', patron: 'cuadros', patronTam: 1, patronCubo: false, rejilla: true, espejo: false, eje: 0, rehacer: [], a: null, b: null, spray: 0, ultCel: null };
const PIXELES_ESC = [1, 2, 4];              // el lado del píxel, en celdas de la pintura (SALA.PR unidades cada una)
const PATRON_TAM = [1, 2, 4];               // el tamaño del estampado, en celdas
const PATRONES_ESC = ['cuadros', 'rayasH', 'rayasV', 'diagonal', 'lunares'];
const FORMAS_PINCEL = ['linea', 'rect', 'elipse'];
Object.assign(ICONOS, {
  pixel: '<path d="M4 4h5v5H4zM9 9h5v5H9zM14 14h5v5h-5zM14 4h5v5h-5z" fill="currentColor" fill-opacity=".85"/><path d="M4 4h15v15H4z" stroke-dasharray="1.6 1.8"/>',
  espray: '<path d="M7 10h7v10.5H7z"/><path d="M8.5 10V7.5h4V10M10.5 7.5V5.5h-3"/><circle cx="17" cy="5" r="1" fill="currentColor"/><circle cx="20" cy="7.5" r="1" fill="currentColor"/><circle cx="17.5" cy="9.5" r="1" fill="currentColor"/><circle cx="20.5" cy="3" r="1" fill="currentColor"/>',
  patron: '<path d="M4 4h16v16H4z"/><path d="M4 4h4v4H4zM12 4h4v4h-4zM8 8h4v4H8zM16 8h4v4h-4zM4 12h4v4H4zM12 12h4v4h-4zM8 16h4v4H8zM16 16h4v4h-4z" fill="currentColor" stroke="none"/>',
  seleccion: '<path d="M4 4h16v16H4z" stroke-dasharray="3 2.4"/><path d="M12 8.5v7M8.5 12h7" stroke-width="2.6"/>',
  rehacer: '<path d="M16 5l4.5 4.5L16 14"/><path d="M20.5 9.5H10a5.5 5.5 0 0 0 0 11h3"/>',
  espejo: '<path d="M12 2.5v19" stroke-dasharray="2 2.2"/><path d="M9.5 7 3.5 12l6 5zM14.5 7l6 5-6 5z" fill="currentColor"/>',
  rejilla: '<path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>',
  copiar: '<path d="M8.5 8.5h11v11h-11z"/><path d="M15.5 8.5v-4h-11v11h4"/>',
  voltearV: '<path d="M3 12h18" stroke-dasharray="2 2.6"/><path d="M7 9 17 3.5V9zM7 15l10 5.5V15z" fill="currentColor"/>',
  borde: '<rect x="4.5" y="5.5" width="15" height="13" rx="1.5" stroke-width="3"/>',
  relleno: '<rect x="4.5" y="5.5" width="15" height="13" rx="1.5" fill="currentColor"/>',
});

/* ---------- escribir celdas (con la máscara, el espejo y las baldosas por rehacer) ---------- */
const _escSuc = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
// la celda espejo de i (la raya del espejo va entre dos celdas: PINCEL2.eje es la celda de su derecha)
const escEspejoI = i => 2 * PINCEL2.eje - 1 - i;
function escPonCel(i, j, v, sinEspejo) {
  const p = escenarioSala().pint, masc = escMascara();
  if (i >= 0 && j >= 0 && i < p.w && j < p.h && masc[j * p.w + i]) {
    p.cel[j * p.w + i] = v;
    if (i < _escSuc.x0) _escSuc.x0 = i; if (i > _escSuc.x1) _escSuc.x1 = i; if (j < _escSuc.y0) _escSuc.y0 = j; if (j > _escSuc.y1) _escSuc.y1 = j;
  }
  if (PINCEL2.espejo && !sinEspejo) { const k = escEspejoI(i); if (k !== i) escPonCel(k, j, v, true); }
}
// las baldosas de lo que se ha tocado se rehacen (y la pintura cambia de versión)
function escSucioFin() {
  if (_escSuc.x1 < 0) return;
  const p = escenarioSala().pint, r = p.r;
  p.ver++; escTilesSucias(escenarioSala(), _escSuc.x0 * r - 8, _escSuc.y0 * r - 8, (_escSuc.x1 + 1) * r + 8, (_escSuc.y1 + 1) * r + 8);
  _escSuc.x0 = _escSuc.y0 = 1e9; _escSuc.x1 = _escSuc.y1 = -1e9; MIESC.sucio = true;
}

/* ---------- REHACER ---------- */
function escRehace() {
  const d = PINCEL2.rehacer.pop(), p = escenarioSala().pint; if (!d) { play('deny'); return; }
  PINCEL_ESC.pasos.push(p.cel.slice()); p.cel.set(d); p.ver++; play('tick'); escGuarda(); escTodoSucio(); escPincelRefresca();
}

/* ---------- PÍXEL: un cuadradito exacto, alineado a su rejilla ---------- */
const escPixelLado = () => PIXELES_ESC[PINCEL2.pixel];
function escPixelEn(q) { const n = escPixelLado(), r = escenarioSala().pint.r; return [Math.floor(q.x / r / n), Math.floor(q.y / r / n)]; }
function escPixelBloque(bi, bj, v) { const n = escPixelLado(); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) escPonCel(bi * n + i, bj * n + j, v); }
// de un bloque al siguiente sin dejar huecos (Bresenham en la rejilla de bloques)
function escPixelLinea(a, b, v) {
  let [x0, y0] = a; const [x1, y1] = b, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (let n = 0; n < 4000; n++) { escPixelBloque(x0, y0, v); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}

/* ---------- ESPRAY: gotitas sueltas dentro del círculo del grosor ---------- */
function escSpray(q, v) {
  const p = escenarioSala().pint, R = RADIOS_ESC[PINCEL_ESC.radio], n = Math.ceil(4 + R * 0.5);
  for (let k = 0; k < n; k++) {
    const a = Math.random() * TAU, d = R * Math.sqrt(Math.random());
    escPonCel(Math.floor((q.x + Math.cos(a) * d) / p.r), Math.floor((q.y + Math.sin(a) * d) / p.r), v);
  }
  escSucioFin();
}

/* ---------- FORMAS: rectángulo y círculo (óvalo), con borde del grosor elegido o rellenos ---------- */
function escForma(a, b, tipo, v) {
  if (tipo === 'linea') { escTrazo(a, b, v); return; }      // la línea es un trazo del pincel de punta a punta (con su espejo: escSello)
  const p = escenarioSala().pint, r = p.r, x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
  if (x1 - x0 < r && y1 - y0 < r) return;
  const t = PINCEL2.forma === 'relleno' ? 1e9 : Math.max(r, RADIOS_ESC[PINCEL_ESC.radio]), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = Math.max(r / 2, (x1 - x0) / 2), ry = Math.max(r / 2, (y1 - y0) / 2);
  for (let j = Math.floor(y0 / r); j <= Math.ceil(y1 / r); j++) for (let i = Math.floor(x0 / r); i <= Math.ceil(x1 / r); i++) {
    const x = (i + 0.5) * r, y = (j + 0.5) * r; let dentro, hueco;
    if (tipo === 'rect') { dentro = x >= x0 && x <= x1 && y >= y0 && y <= y1; hueco = x > x0 + t && x < x1 - t && y > y0 + t && y < y1 - t; }
    else { dentro = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1; hueco = rx > t && ry > t && ((x - cx) / (rx - t)) ** 2 + ((y - cy) / (ry - t)) ** 2 < 1; }
    if (dentro && !hueco) escPonCel(i, j, v);
  }
  escSucioFin();
}

/* ---------- ESTAMPAR: el dibujo del estampado decide qué celdas se pintan (las demás se quedan como estaban) ---------- */
function escPatronSi(i, j, patron = PINCEL2.patron, s = PATRON_TAM[PINCEL2.patronTam]) {
  const a = Math.floor(i / s), b = Math.floor(j / s);
  if (patron === 'cuadros') return ((a + b) & 1) === 0;
  if (patron === 'rayasH') return (b & 1) === 0;
  if (patron === 'rayasV') return (a & 1) === 0;
  if (patron === 'diagonal') return (Math.floor((i + j) / s) & 1) === 0;
  const u = (((i % (2 * s)) + 2 * s) % (2 * s)) - s + 0.5, w = (((j % (2 * s)) + 2 * s) % (2 * s)) - s + 0.5;      // lunares
  return u * u + w * w <= (s * 0.72) ** 2;
}
function escPatronSello(q, v) {
  const p = escenarioSala().pint, R = RADIOS_ESC[PINCEL_ESC.radio], rc = R / p.r, ci = q.x / p.r, cj = q.y / p.r;
  for (let j = Math.floor(cj - rc); j <= Math.ceil(cj + rc); j++) for (let i = Math.floor(ci - rc); i <= Math.ceil(ci + rc); i++)
    if ((i + 0.5 - ci) ** 2 + (j + 0.5 - cj) ** 2 <= rc * rc && escPatronSi(i, j)) escPonCel(i, j, v);
  escSucioFin();
}
function escPatronTrazo(a, b, v) {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, RADIOS_ESC[PINCEL_ESC.radio] * 0.4)));
  for (let k = 1; k <= n; k++) escPatronSello({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n }, v);
}
// el cubo con estampado: la zona que rellenaría el cubo, pero solo las celdas del dibujo
function escPatronRellena(q, v) {
  const p = escenarioSala().pint, [i0, j0] = escCelda(q); if (i0 < 0 || j0 < 0 || i0 >= p.w || j0 >= p.h) return;
  const masc = escMascara(), k0 = j0 * p.w + i0, zona = masc[k0], de = p.cel[k0]; if (!zona) return;
  const visto = new Uint8Array(p.w * p.h), pila = [k0], lista = []; visto[k0] = 1;
  while (pila.length) {
    const k = pila.pop(), i = k % p.w, j = (k - i) / p.w; lista.push(k);
    for (const n of [i > 0 ? k - 1 : -1, i < p.w - 1 ? k + 1 : -1, j > 0 ? k - p.w : -1, j < p.h - 1 ? k + p.w : -1])
      if (n >= 0 && !visto[n] && p.cel[n] === de && masc[n] === zona) { visto[n] = 1; pila.push(n); }
  }
  for (const k of lista) { const i = k % p.w, j = (k - i) / p.w; if (escPatronSi(i, j)) escPonCel(i, j, v); }
  escSucioFin();
}

/* ---------- el ESPEJO: la raya va donde miras al encenderlo ---------- */
function escEspejoCambia() {
  PINCEL2.espejo = !PINCEL2.espejo;
  if (PINCEL2.espejo) { const r = escenarioSala().pint.r; PINCEL2.eje = Math.round(MIESC.cam.x / r); escAviso(tr('Espejo: lo que pintas sale también al otro lado de la raya')); }
  play('select'); MIESC.sucio = true; escPincelRefresca();
}
const escEspejoX = () => PINCEL2.eje * escenarioSala().pint.r;

/* ---------- los dedos: las herramientas nuevas (devuelven true si el toque era suyo) ---------- */
const escHerrNueva = h => ['pixel', 'espray', 'patron'].includes(h) || FORMAS_PINCEL.includes(h);
function escPincel2Abajo(q) {
  const h = PINCEL_ESC.herr; if (h === 'sel') return escSelAbajo(q);
  if (!escHerrNueva(h)) return false;
  const v = escIndiceColor(PINCEL_ESC.color);
  if (FORMAS_PINCEL.includes(h)) { PINCEL2.a = q; PINCEL2.b = q; PINCEL_ESC.pintando = true; return true; }      // la forma se pinta al soltar
  if (!escDentro(q)) return true;
  escGuardaPaso(); PINCEL_ESC.pintando = true; PINCEL_ESC.ultimo = q;
  if (h === 'pixel') { PINCEL2.ultCel = escPixelEn(q); escPixelBloque(...PINCEL2.ultCel, v); escSucioFin(); }
  else if (h === 'espray') { escSpray(q, v); clearInterval(PINCEL2.spray); PINCEL2.spray = setInterval(() => { if (PINCEL_ESC.pintando && PINCEL_ESC.ultimo) escSpray(PINCEL_ESC.ultimo, escIndiceColor(PINCEL_ESC.color)); }, 45); }
  else if (h === 'patron') { if (PINCEL2.patronCubo) { escPatronRellena(q, v); PINCEL_ESC.pintando = false; play('pop'); escGuarda(); } else escPatronSello(q, v); }
  return true;
}
function escPincel2Mueve(q) {
  const h = PINCEL_ESC.herr; if (h === 'sel') return escSelMueve(q);
  if (!escHerrNueva(h)) return false;
  if (!PINCEL_ESC.pintando) return true;
  const v = escIndiceColor(PINCEL_ESC.color);
  if (FORMAS_PINCEL.includes(h)) PINCEL2.b = q;
  else if (h === 'pixel') { const c = escPixelEn(q); if (c[0] !== PINCEL2.ultCel[0] || c[1] !== PINCEL2.ultCel[1]) { escPixelLinea(PINCEL2.ultCel, c, v); escSucioFin(); PINCEL2.ultCel = c; } }
  else if (h === 'espray') escSpray(q, v);
  else if (h === 'patron') escPatronTrazo(PINCEL_ESC.ultimo, q, v);
  PINCEL_ESC.ultimo = q; return true;
}
function escPincel2Arriba() {
  const h = PINCEL_ESC.herr; if (h === 'sel') return escSelArriba();
  if (!escHerrNueva(h)) return false;
  clearInterval(PINCEL2.spray);
  if (!PINCEL_ESC.pintando) return true;
  PINCEL_ESC.pintando = false;
  if (FORMAS_PINCEL.includes(h) && PINCEL2.a) {
    const a = PINCEL2.a, b = PINCEL2.b; PINCEL2.a = PINCEL2.b = null;
    if (Math.hypot(b.x - a.x, b.y - a.y) < 3) { escAviso(tr('Arrastra el dedo para dibujar la forma')); return true; }
    escGuardaPaso(); escForma(a, b, h, escIndiceColor(PINCEL_ESC.color)); play('pop');
  }
  escGuarda(); return true;
}
function escPincel2Cancela() {
  const h = PINCEL_ESC.herr; clearInterval(PINCEL2.spray);
  if (h === 'sel') { escSelCancela(); return true; }
  if (FORMAS_PINCEL.includes(h)) { PINCEL2.a = PINCEL2.b = null; PINCEL_ESC.pintando = false; return true; }
  return false;
}

/* ---------- lo que se ve encima: la forma que dibujas, la rejilla del píxel, el espejo ---------- */
// lo que se ve del mapa ahora mismo (en unidades)
function escVisible() { const a = MIESC.area, v = escVista(); return { x0: (a.x0 - v.ox) / v.k, y0: (a.y0 - v.oy) / v.k, x1: (a.x1 - v.ox) / v.k, y1: (a.y1 - v.oy) / v.k }; }
function escPintaEncima2(c, q) {
  const k = MIESC.vista.k || 1, h = PINCEL_ESC.herr, R = escVisible();
  if (PINCEL2.espejo) {      // la raya del espejo
    const x = escEspejoX(); c.save(); c.setLineDash([8 / k, 6 / k]); c.lineWidth = 3 / k; c.strokeStyle = OL; c.beginPath(); c.moveTo(x, R.y0); c.lineTo(x, R.y1); c.stroke();
    c.lineWidth = 1.5 / k; c.strokeStyle = '#39d5e8'; c.stroke(); c.restore();
  }
  if (h === 'pixel') {
    const r = escenarioSala().pint.r, n = escPixelLado(), L = r * n;
    if (PINCEL2.rejilla && L * k >= 6) {      // la rejilla, solo si los cuadraditos se ven grandes
      c.save(); c.lineWidth = 1 / k; c.strokeStyle = 'rgba(255,246,234,0.28)'; c.beginPath();
      for (let x = Math.floor(R.x0 / L) * L; x <= R.x1; x += L) { c.moveTo(x, R.y0); c.lineTo(x, R.y1); }
      for (let y = Math.floor(R.y0 / L) * L; y <= R.y1; y += L) { c.moveTo(R.x0, y); c.lineTo(R.x1, y); }
      c.stroke(); c.restore();
    }
    if (q && escDentro(q)) { const [bi, bj] = escPixelEn(q); c.lineWidth = 2 / k; c.strokeStyle = OL; c.strokeRect(bi * L, bj * L, L, L); c.lineWidth = 1 / k; c.strokeStyle = PINCEL_ESC.color; c.strokeRect(bi * L, bj * L, L, L); }
  }
  if (FORMAS_PINCEL.includes(h) && PINCEL2.a && PINCEL2.b) {
    const a = PINCEL2.a, b = PINCEL2.b, dibuja = (a, b) => {
      c.beginPath();
      if (h === 'linea') { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); }
      else if (h === 'rect') c.rect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
      else c.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2 + 0.01, Math.abs(b.y - a.y) / 2 + 0.01, 0, 0, TAU);
      if (h !== 'linea' && PINCEL2.forma === 'relleno') { c.fillStyle = PINCEL_ESC.color; c.fill(); } else { c.lineWidth = h === 'linea' ? RADIOS_ESC[PINCEL_ESC.radio] * 2 : Math.max(2, RADIOS_ESC[PINCEL_ESC.radio]); c.strokeStyle = PINCEL_ESC.color; c.lineCap = 'round'; c.stroke(); }
    };
    c.save(); c.globalAlpha = 0.7; dibuja(a, b);
    if (PINCEL2.espejo) { const X = escEspejoX(); dibuja({ x: 2 * X - a.x, y: a.y }, { x: 2 * X - b.x, y: b.y }); }
    c.restore();
  }
  if (h === 'sel') escSelPinta(c);
}

;
// Fans of Rouflage · MI ESCENARIO, SELECCIONAR Y EL PANEL DEL PINCEL (27-10-2026). SELECCIONAR: arrastras para marcar un trozo de la pintura; luego
// lo arrastras para moverlo, y en la fila de abajo salen COPIAR (deja una copia y sigues con otra), VOLTEAR de lado o de arriba abajo, BORRAR y
// LISTO. Lo seleccionado lleva sus colores en hexadecimal (la paleta de la pintura puede cambiar mientras tanto); lo que no tiene pintura es
// transparente. EL PANEL: la fila de herramientas, la de opciones de la herramienta (grosor, tamaño del píxel, borde o relleno, estampado…) con
// ESPEJO, DESHACER, REHACER y BORRAR TODO, y los colores. Va después de escenario-pincel2.js.
'use strict';

const SEL_ESC = { s: null, marca: null, mover: null };      // s: { i0, j0, w, h, dat, pal, dx, dy, alzada, cv }

/* ---------- seleccionar ---------- */
function escSelCaptura(i0, j0, w, h) {
  const p = escenarioSala().pint, dat = new Uint8Array(w * h), pal = [], mapa = new Map();
  let hay = false;
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
    const i = i0 + a, j = j0 + b; if (i < 0 || j < 0 || i >= p.w || j >= p.h) continue;
    const v = p.cel[j * p.w + i]; if (!v) continue;
    if (!mapa.has(v)) { pal.push(p.pal[v - 1]); mapa.set(v, pal.length); }
    dat[b * w + a] = mapa.get(v); hay = true;
  }
  return hay ? { i0, j0, w, h, dat, pal, dx: 0, dy: 0, alzada: false, cv: null } : null;
}
// el dibujo de lo seleccionado (1 píxel por celda), para enseñarlo mientras flota
function escSelLienzo(s) {
  if (s.cv) return s.cv;
  const [cv, g] = lienzo(s.w, s.h, true), img = g.createImageData(s.w, s.h), rgb = s.pal.map(hexRgb);
  for (let k = 0; k < s.dat.length; k++) { const v = s.dat[k]; if (!v) continue; const [r, gg, b] = rgb[v - 1]; img.data.set([r, gg, b, 255], k * 4); }
  g.putImageData(img, 0, 0); s.cv = cv; return cv;
}
// levantar lo seleccionado: lo de debajo se queda sin pintura (salvo al copiar)
function escSelAlza(copia) {
  const s = SEL_ESC.s; if (!s || s.alzada) return;
  escGuardaPaso(); s.alzada = true;
  if (!copia) { for (let b = 0; b < s.h; b++) for (let a = 0; a < s.w; a++) if (s.dat[b * s.w + a]) escPonCel(s.i0 + a, s.j0 + b, 0, true); escSucioFin(); }
}
// dejar lo seleccionado donde está ahora
function escSelEstampa() {
  const s = SEL_ESC.s; if (!s || !s.alzada) return;
  const idx = s.pal.map(h => escIndiceColor(h));
  for (let b = 0; b < s.h; b++) for (let a = 0; a < s.w; a++) { const v = s.dat[b * s.w + a]; if (v) escPonCel(s.i0 + s.dx + a, s.j0 + s.dy + b, idx[v - 1], true); }
  escSucioFin();
}
function escSelSuelta() {
  const s = SEL_ESC.s;
  if (s && s.alzada) { escSelEstampa(); escGuarda(); play('pop'); }
  SEL_ESC.s = null; SEL_ESC.mover = null; SEL_ESC.marca = null;
  MIESC.sucio = true; if (PINCEL_ESC.herr === 'sel') escPincelRefresca();
}
const escSelOlvida = () => { SEL_ESC.s = null; SEL_ESC.mover = null; SEL_ESC.marca = null; };
function escSelDentro(c) { const s = SEL_ESC.s; return s && c[0] >= s.i0 + s.dx && c[0] < s.i0 + s.dx + s.w && c[1] >= s.j0 + s.dy && c[1] < s.j0 + s.dy + s.h; }
function escSelAbajo(q) {
  const c = escCelda(q);
  if (SEL_ESC.s && escSelDentro(c)) { escSelAlza(); SEL_ESC.mover = { c, dx: SEL_ESC.s.dx, dy: SEL_ESC.s.dy }; return true; }
  if (SEL_ESC.s) escSelSuelta();
  SEL_ESC.marca = { a: c, b: c }; return true;
}
function escSelMueve(q) {
  const c = escCelda(q);
  if (SEL_ESC.mover) { const m = SEL_ESC.mover, s = SEL_ESC.s; s.dx = m.dx + c[0] - m.c[0]; s.dy = m.dy + c[1] - m.c[1]; MIESC.sucio = true; }
  else if (SEL_ESC.marca) { SEL_ESC.marca.b = c; MIESC.sucio = true; }
  return true;
}
function escSelArriba() {
  if (SEL_ESC.mover) { SEL_ESC.mover = null; return true; }
  const m = SEL_ESC.marca; SEL_ESC.marca = null; if (!m) return true;
  const i0 = Math.min(m.a[0], m.b[0]), j0 = Math.min(m.a[1], m.b[1]), w = Math.abs(m.b[0] - m.a[0]) + 1, h = Math.abs(m.b[1] - m.a[1]) + 1;
  if (w < 2 && h < 2) return true;
  SEL_ESC.s = escSelCaptura(i0, j0, w, h);
  if (!SEL_ESC.s) { play('deny'); escAviso(tr('Ahí no hay pintura que seleccionar')); }
  else { play('select'); escAviso(tr('Arrastra lo seleccionado para moverlo')); }
  escPincelRefresca(); MIESC.sucio = true; return true;
}
function escSelCancela() { SEL_ESC.marca = null; if (SEL_ESC.mover && SEL_ESC.s) { SEL_ESC.s.dx = SEL_ESC.mover.dx; SEL_ESC.s.dy = SEL_ESC.mover.dy; } SEL_ESC.mover = null; }
// las acciones de la fila de opciones
function escSelAccion(que) {
  const s = SEL_ESC.s; if (!s) return;
  if (que === 'copiar') { if (s.alzada) escSelEstampa(); else escSelAlza(true); s.dx += 6; s.dy += 6; escGuarda(); escAviso(tr('Copia hecha: arrastra para ponerla en otro sitio')); }
  else if (que === 'voltear' || que === 'voltearV') {
    escSelAlza(); const d = new Uint8Array(s.dat.length);
    for (let b = 0; b < s.h; b++) for (let a = 0; a < s.w; a++) d[b * s.w + a] = que === 'voltear' ? s.dat[b * s.w + (s.w - 1 - a)] : s.dat[(s.h - 1 - b) * s.w + a];
    s.dat = d; s.cv = null;
  }
  else if (que === 'borrar') {
    if (!s.alzada) escSelAlza();
    escSelOlvida(); escGuarda(); play('tick'); escPincelRefresca(); MIESC.sucio = true; return;
  }
  else if (que === 'listo') { escSelSuelta(); return; }
  play('pop'); MIESC.sucio = true;
}
function escSelPinta(c) {
  const k = MIESC.vista.k || 1, r = escenarioSala().pint.r, t = MIESC.t || 0, raya = (x, y, w, h) => {
    c.save(); c.lineWidth = 3 / k; c.strokeStyle = OL; c.strokeRect(x, y, w, h);
    c.setLineDash([6 / k, 5 / k]); c.lineDashOffset = -t * 30 / k; c.lineWidth = 1.6 / k; c.strokeStyle = '#ffcb3d'; c.strokeRect(x, y, w, h); c.restore();
  };
  const s = SEL_ESC.s;
  if (s) {
    const x = (s.i0 + s.dx) * r, y = (s.j0 + s.dy) * r;
    if (s.alzada) { c.save(); c.imageSmoothingEnabled = false; c.globalAlpha = 0.95; c.drawImage(escSelLienzo(s), x, y, s.w * r, s.h * r); c.restore(); }
    raya(x, y, s.w * r, s.h * r); MIESC.sucio = true;      // la raya se mueve (hormiguitas)
  }
  const m = SEL_ESC.marca;
  if (m) { const i0 = Math.min(m.a[0], m.b[0]), j0 = Math.min(m.a[1], m.b[1]); raya(i0 * r, j0 * r, (Math.abs(m.b[0] - m.a[0]) + 1) * r, (Math.abs(m.b[1] - m.a[1]) + 1) * r); }
}

/* ---------- el panel ---------- */
// la fila de opciones va justo debajo de la de herramientas (se crea la primera vez)
function escOpcFila() {
  let f = E('esc-opc');
  if (!f) { f = document.createElement('div'); f.id = 'esc-opc'; f.className = 'esc-herr esc-opc'; E('esc-herr').after(f); }
  return f;
}
function escBoton(fila, clase, titulo, dentro, activo, alTocar) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-h ' + clase + (activo ? ' activa' : ''); b.title = titulo; b.setAttribute('aria-label', titulo);
  dentro(b); b.onclick = alTocar; fila.appendChild(b); return b;
}
const escConIcono = (ic, n) => b => { b.innerHTML = '<i></i><small></small>'; ponIcono(b.firstChild, ic); b.lastChild.textContent = n; };
// el dibujito de un estampado en su botón
function escPatronMuestra(b, patron) {
  const [cv, g] = lienzo(24, 24, true); g.fillStyle = '#1d2536'; g.fillRect(0, 0, 24, 24); g.fillStyle = PINCEL_ESC.color;
  for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) if (escPatronSi(i, j, patron, 2)) g.fillRect(i * 2, j * 2, 2, 2);
  cv.className = 'esc-muestra'; b.appendChild(cv);
}
function escPincelHerr(id) {
  if (PINCEL_ESC.herr === 'sel' && id !== 'sel') escSelSuelta();
  PINCEL_ESC.herr = id; play('select'); escPincelRefresca();
  const pista = { pixel: 'Toca o arrastra para pintar cuadraditos. Acércate con dos dedos para ver la rejilla', espray: 'Mantén el dedo para echar más pintura',
    linea: 'Arrastra de un punto a otro', rect: 'Arrastra de una esquina a la otra', elipse: 'Arrastra para dibujar el círculo', patron: 'Elige un estampado y pinta encima',
    sel: 'Arrastra para elegir un trozo de tu pintura' }[id];
  if (pista) escAviso(tr(pista));
}
function escPincelRefresca() {
  const fila = E('esc-herr'); if (!fila) return; fila.innerHTML = '';
  for (const [id, n, ic] of ESC_HERR) escBoton(fila, '', tr(n), escConIcono(ic, tr(n)), PINCEL_ESC.herr === id, () => escPincelHerr(id));
  const h = PINCEL_ESC.herr, opc = escOpcFila(); opc.innerHTML = '';
  const sep = () => { const s = document.createElement('i'); s.className = 'esc-sep'; opc.appendChild(s); };      // una rayita entre grupos
  const grosores = () => RADIOS_ESC.forEach((r, i) => escBoton(opc, 'grosor', tr('Grosor {n}', { n: i + 1 }), b => { const d = document.createElement('span'); d.style.width = d.style.height = (5 + i * 5) + 'px'; b.appendChild(d); }, PINCEL_ESC.radio === i, () => { PINCEL_ESC.radio = i; play('select'); escPincelRefresca(); }));
  if (['pincel', 'goma', 'espray', 'linea'].includes(h)) grosores();
  if (h === 'pixel') {
    PIXELES_ESC.forEach((n, i) => escBoton(opc, 'grosor cuadro', tr('Píxel {n}', { n: i + 1 }), b => { const d = document.createElement('span'); d.style.width = d.style.height = (4 + i * 5) + 'px'; b.appendChild(d); }, PINCEL2.pixel === i, () => { PINCEL2.pixel = i; play('select'); escPincelRefresca(); MIESC.sucio = true; }));
    sep();
    escBoton(opc, '', tr('Rejilla'), escConIcono('rejilla', tr('Rejilla')), PINCEL2.rejilla, () => { PINCEL2.rejilla = !PINCEL2.rejilla; play('select'); escPincelRefresca(); MIESC.sucio = true; });
  }
  if (h === 'rect' || h === 'elipse') {
    for (const [f, n] of [['borde', 'Borde'], ['relleno', 'Relleno']]) escBoton(opc, '', tr(n), escConIcono(f, tr(n)), PINCEL2.forma === f, () => { PINCEL2.forma = f; play('select'); escPincelRefresca(); });
    if (PINCEL2.forma === 'borde') { sep(); grosores(); }
  }
  if (h === 'patron') {
    for (const p of PATRONES_ESC) escBoton(opc, 'muestra', tr({ cuadros: 'Cuadros', rayasH: 'Rayas', rayasV: 'Barras', diagonal: 'Diagonal', lunares: 'Lunares' }[p]), b => escPatronMuestra(b, p), PINCEL2.patron === p, () => { PINCEL2.patron = p; play('select'); escPincelRefresca(); });
    sep();
    PATRON_TAM.forEach((n, i) => escBoton(opc, 'grosor cuadro', tr('Tamaño {n}', { n: i + 1 }), b => { const d = document.createElement('span'); d.style.width = d.style.height = (4 + i * 5) + 'px'; b.appendChild(d); }, PINCEL2.patronTam === i, () => { PINCEL2.patronTam = i; play('select'); escPincelRefresca(); }));
    sep();
    escBoton(opc, '', tr('Rellenar'), escConIcono('cubo', tr('Rellenar')), PINCEL2.patronCubo, () => { PINCEL2.patronCubo = !PINCEL2.patronCubo; play('select'); escPincelRefresca(); });
    if (!PINCEL2.patronCubo) grosores();
  }
  if (h === 'sel' && SEL_ESC.s)
    for (const [q, n, ic] of [['copiar', 'Copiar', 'copiar'], ['voltear', 'Voltear', 'voltear'], ['voltearV', 'Darle la vuelta', 'voltearV'], ['borrar', 'Borrar', 'quitar'], ['listo', 'Listo', 'hecho']])
      escBoton(opc, q === 'borrar' ? 'malo' : q === 'listo' ? 'activa' : '', tr(n), escConIcono(ic, tr(n)), false, () => { escSelAccion(q); escPincelRefresca(); });
  if (opc.children.length) sep();
  escBoton(opc, '', tr('Espejo'), escConIcono('espejo', tr('Espejo')), PINCEL2.espejo, escEspejoCambia);
  escBoton(opc, '', tr('Deshacer'), escConIcono('deshacer', tr('Deshacer')), false, escDeshace);
  escBoton(opc, '', tr('Rehacer'), escConIcono('rehacer', tr('Rehacer')), false, escRehace);
  escBoton(opc, 'malo', tr('Borrar todo'), escConIcono('escoba', tr('Borrar todo')), false, escBorraTodo);
  escPincelColores();
}
function escPincelColores() {
  const cols = E('esc-colores'); cols.innerHTML = '';
  const libre = document.createElement('label'); libre.className = 'esc-libre'; libre.title = tr('Color libre: el que quieras');
  libre.innerHTML = '<input type="color"><i></i><small></small>'; libre.querySelector('input').value = PINCEL_ESC.color; libre.querySelector('i').style.background = PINCEL_ESC.color; libre.querySelector('small').textContent = tr('Color libre');
  libre.querySelector('input').addEventListener('input', e => { PINCEL_ESC.color = e.target.value.toLowerCase(); libre.querySelector('i').style.background = PINCEL_ESC.color; if (PINCEL_ESC.herr === 'goma' || PINCEL_ESC.herr === 'gota') PINCEL_ESC.herr = 'pincel'; });
  libre.querySelector('input').addEventListener('change', e => escPonColor(e.target.value));
  cols.appendChild(libre);
  for (const h of [...PINCEL_ESC.recientes, ...COLORES_ESC]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-col' + (h === PINCEL_ESC.color && PINCEL_ESC.herr !== 'goma' ? ' activa' : ''); b.style.background = h; b.setAttribute('aria-label', h);
    b.onclick = () => { play('tick'); escPonColor(h); }; cols.appendChild(b);
  }
}

;
// Fans of Rouflage · EL LIENZO COMO DATOS: la forma de un escenario «Lienzo en blanco» que dibuja el jugador por casillas de 2 × 2 (40 px),
// cómo se guarda en texto («t|letras|rejilla en tiradas», SAVE.escenario.lz y d.lz de la sala), cómo se lee y el mundo que sale de él
// (escMundo → lzMundo). Lo usan la partida, la sala y el editor; construirlo a dedo está en modos/editor/escenario-obra.js.
'use strict';

const LIENZO = { W: 42, H: 30, TAM: [[12, 10], [18, 14], [28, 20], [38, 26]], NOMBRE: ['PEQUEÑO', 'MEDIANO', 'GRANDE', 'ENORME'], PUERTA: ['umbral', 'marco'], DEF: ['azulejoBlanco', 'rayas'],
  LETRAS: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ' };
const ESC_LZ = {};      // id del mundo → { t, g: [carácter por casilla], L: { letra: [suelo, pared] } }
const escBase = id => (typeof id === 'string' && id.startsWith('lienzo') ? 'lienzo' : id);

// el suelo de azulejos blancos: para pintarlo entero con PINTAR (de todos, desde el principio)
SUELOS.azulejoBlanco = (c, z, R) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(z.px, z.py, z.pw, z.ph);
  c.strokeStyle = 'rgba(120,120,140,0.22)'; c.lineWidth = 2; c.beginPath();
  for (let x = Math.floor(Math.max(z.px, R.x0) / 40) * 40; x <= Math.min(z.px + z.pw, R.x1); x += 40) { c.moveTo(x, z.py); c.lineTo(x, z.py + z.ph); }
  for (let y = Math.floor(Math.max(z.py, R.y0) / 40) * 40; y <= Math.min(z.py + z.ph, R.y1); y += 40) { c.moveTo(z.px, y); c.lineTo(z.px + z.pw, y); }
  c.stroke();
};
ESCENARIOS.lienzo = { suelo: LIENZO.DEF[0], pared: LIENZO.DEF[1], forma: 'lienzo', muro: '#2a2244', canto: '#4b3f78' };

/* ---------- los datos ---------- */
const lzRect = t => { const [w, h] = LIENZO.TAM[t] || LIENZO.TAM[0]; return { x0: 2, y0: 2, x1: 2 + w, y1: 2 + h }; };      // en casillas de 40, desde (2, 2): ESC_ORIGEN
const lzDentro = (lz, i, j) => { const R = lzRect(lz.t); return i >= R.x0 && i < R.x1 && j >= R.y0 && j < R.y1; };
function lzNuevo(t = 0) {
  const R = lzRect(t), g = [];
  for (let j = 0; j < LIENZO.H; j++) for (let i = 0; i < LIENZO.W; i++) g.push(i >= R.x0 && i < R.x1 && j >= R.y0 && j < R.y1 ? 'a' : '#');
  return { t, g, L: { a: LIENZO.DEF.slice() } };
}
const lzCopia = lz => ({ t: lz.t, g: lz.g.slice(), L: JSON.parse(JSON.stringify(lz.L)), b: lz.b, c: lz.c });
const lzCentro = k => [(k % LIENZO.W) * 40 + 20, ((k / LIENZO.W) | 0) * 40 + 20];
// a texto, corto: «t|a:suelo.pared,b:…|rejilla en tiradas (número y carácter)». Las letras que ya no se usan no viajan
function lzCodifica(lz) {
  const usadas = new Set(lz.g), L = Object.keys(lz.L).filter(k => usadas.has(k)).map(k => k + ':' + lz.L[k].join('.')).join(',');
  let r = '', i = 0; while (i < lz.g.length) { const ch = lz.g[i]; let n = 1; while (i + n < lz.g.length && lz.g[i + n] === ch) n++; r += (n > 1 ? n : '') + ch; i += n; }
  return lz.t + '|' + L + '|' + r + (lz.b != null || lz.c != null ? '|' + (lz.b != null ? lz.b : '') : '') + (lz.c != null ? '|' + lz.c : '');      // las marcas de BECARIOS y COLADOS (casillas), si hay
}
// las letras del texto («a:suelo.pared,b:…»): solo las de suelos y papeles que existen
function lzLetras(Ls) {
  const L = {};
  for (const par of Ls ? Ls.split(',') : []) { const [k, v] = par.split(':'), [s, p] = (v || '').split('.'); if (k && k.length === 1 && SUELOS[s] && PAPELES[p]) L[k] = [s, p]; }
  return L;
}
// la rejilla en tiradas («86#12a…»): un carácter por casilla
function lzTiradas(r) {
  const g = []; for (const m of r.matchAll(/(\d*)([^\d])/g)) { const n = Math.min(LIENZO.W * LIENZO.H, +m[1] || 1); for (let k = 0; k < n; k++) g.push(m[2]); }
  return g;
}
// una letra sin definir, o fuera del rectángulo del tamaño, es pared
function lzLimpia(lz) {
  const { g, L } = lz;
  for (let k = 0; k < g.length; k++) { const ch = g[k]; if (ch !== '#' && ch !== '+' && !L[ch]) g[k] = '#'; if (g[k] !== '#' && !lzDentro(lz, k % LIENZO.W, (k / LIENZO.W) | 0)) g[k] = '#'; }
}
// una marca de BECARIOS o COLADOS (casilla): solo si cae en suelo
function lzMarca(txt, g) {
  const n = +txt; return txt !== undefined && txt !== '' && Number.isInteger(n) && n >= 0 && n < g.length && g[n] !== '#' && g[n] !== '+' ? n : undefined;
}
function lzDecodifica(txt) {
  if (typeof txt !== 'string') return null;
  const [t, Ls, r, bs, cs] = txt.split('|'); if (r === undefined) return null;
  const L = lzLetras(Ls), g = lzTiradas(r);
  if (g.length !== LIENZO.W * LIENZO.H) return null;
  const lz = { t: Math.max(0, Math.min(LIENZO.TAM.length - 1, +t || 0)), g, L };
  lzLimpia(lz);
  const b = lzMarca(bs, g), c = lzMarca(cs, g);
  if (b !== undefined) lz.b = b;
  if (c !== undefined) lz.c = c;
  return lz;
}
// el mundo de un lienzo: su plano en letras para escConstruye (escenario-mundo.js); el armario, en la primera casilla de suelo; apareces en la del medio
function lzMundo(id) {
  const lz = ESC_LZ[id] || (ESC_LZ[id] = lzNuevo());
  const filas = []; for (let j = 0; j < LIENZO.H; j++) filas.push(lz.g.slice(j * LIENZO.W, (j + 1) * LIENZO.W).join(''));
  const letras = { '+': { nombre: '', suelo: LIENZO.PUERTA[0], pared: LIENZO.PUERTA[1] } };
  for (const k in lz.L) letras[k] = { nombre: '', suelo: lz.L[k][0], pared: lz.L[k][1] };
  const suelo = []; lz.g.forEach((ch, k) => { if (ch !== '#') suelo.push([k % LIENZO.W, (k / LIENZO.W) | 0]); });
  const R = lzRect(lz.t), cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2;
  const medio = suelo.reduce((a, q) => (!a || Math.hypot(q[0] - cx, q[1] - cy) < Math.hypot(a[0] - cx, a[1] - cy) ? q : a), null) || [R.x0, R.y0];
  const primera = suelo.find(q => lz.g[(q[1]) * LIENZO.W + q[0]] !== '+') || medio;
  let sal = medio;
  if (lz.c != null && lz.g[lz.c] !== '#') sal = [lz.c % LIENZO.W, (lz.c / LIENZO.W) | 0];      // marcada con COLADOS
  else if (lz.b != null) {      // con la sala de los becarios marcada, los colados salen lo más lejos de ella
    const [bx, by] = lzCentro(lz.b); sal = suelo.filter(q => lz.g[q[1] * LIENZO.W + q[0]] !== '+').reduce((a, q) => (!a || Math.hypot(q[0] * 40 + 20 - bx, q[1] * 40 + 20 - by) > Math.hypot(a[0] * 40 + 20 - bx, a[1] * 40 + 20 - by) ? q : a), null) || medio;
  }
  const F = { armario: [primera[0] * 40 + 20, primera[1] * 40 + 36], salida: [sal[0] * 40 + 20, sal[1] * 40 + 30] };
  const M = escConstruye(id, ESCENARIOS.lienzo, F, filas.join('\n'), letras);
  if (lz.b != null) { const [bx, by] = lzCentro(lz.b), zi = M.zonaDe[((by / CEL) | 0) * M.MW + ((bx / CEL) | 0)]; if (zi >= 0) { M.esperaZona = M.zonas[zi]; M.becarios = [bx, by]; } }
  return M;
}
// los datos de alguien (d.lz): su mundo, con un id por su forma (dos salas con el mismo lienzo comparten mundo)
function lzDeDatos(txt) {
  const lz = lzDecodifica(txt) || lzNuevo();
  const id = 'lienzo~' + (typeof txt === 'string' ? hashTexto(txt) : 'nuevo');
  if (!ESC_LZ[id]) ESC_LZ[id] = lz;
  return id;
}
function hashTexto(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
// el tuyo, para editarlo: 'lienzo~mio', hecho de lo guardado
function lzMio() {
  if (!ESC_LZ['lienzo~mio']) ESC_LZ['lienzo~mio'] = lzDecodifica((SAVE.escenario || {}).lz) || lzNuevo();
  return 'lienzo~mio';
}
const lzMioTexto = () => (ESC_LZ['lienzo~mio'] ? lzCodifica(ESC_LZ['lienzo~mio']) : (SAVE.escenario || {}).lz);
// la letra de ese suelo con esa pared (la crea si no está)
function lzLetra(lz, suelo, pared) {
  for (const k in lz.L) if (lz.L[k][0] === suelo && lz.L[k][1] === pared) return k;
  const usadas = new Set(lz.g);
  for (const k of Object.keys(lz.L)) if (!usadas.has(k)) delete lz.L[k];      // las que ya no se ven dejan sitio
  const k = [...LIENZO.LETRAS].find(x => !lz.L[x]); if (!k) return null;
  lz.L[k] = [suelo, pared]; return k;
}

;
// Fans of Rouflage · MI ESCENARIO, EL LIENZO (boceto aprobado por Daniel el 25-10-2026): un escenario más, «Lienzo en blanco», cuya forma la dibuja
// el jugador por casillas de 2 × 2 (40 px), como las letras de los planos de escenario-formas.js. En la pestaña CONSTRUIR del editor: SUELO (pinta
// casillas con un suelo), PARED (levanta muro; la pared de frente que se ve encima del suelo de abajo lleva el papel elegido) y PUERTA (un paso),
// además de DESHACER y COMPROBAR (¿vale para jugar?). Los suelos y papeles que se pueden usar son los de los escenarios que tienes (comprar un
// escenario te da sus suelos y sus paredes), más los azulejos blancos para pintarlos a tu gusto, que son de todos. El tamaño (LIENZO.TAM) se ampliará
// con Acciones; de momento, en la alfa y en localhost se prueban todos. Datos: SAVE.escenario.lz (texto: «t|letras|rejilla en tiradas») y, en los
// datos que viajan a la sala (salaADatos), d.lz. Cada lienzo es un mundo con id 'lienzo~…' (escMundo → lzMundo); el tuyo, mientras lo editas, 'lienzo~mio'.
// Aquí, construir a dedo y COMPROBAR; los datos del lienzo (guardarlo, leerlo, su mundo) están en comun/escenarios/escenario-lienzo.js.
'use strict';

const OBRA = { herr: 'suelo', suelo: 'azulejoBlanco', pared: 'rayas', pasos: [], pintando: false, ultimo: null, uso: {} };      // uso: lo que ya has probado (para el tutorial)

/* ---------- lo que se puede usar: los suelos y papeles de tus escenarios ---------- */
function lzMateriales() {
  const suelos = new Map([[LIENZO.DEF[0], { it: null, tuyo: true }]]), paredes = new Map([[LIENZO.DEF[1], { it: arItem('escenarios', 'oficina'), tuyo: true }]]);
  for (const it of arCat('escenarios').items) {
    const E0 = ESCENARIOS[it.id]; if (!E0 || it.id === 'lienzo') continue;
    const tuyo = arTiene('escenarios', it);
    for (const [s, p] of [[E0.suelo, E0.pared], E0.b || [], E0.c || []]) {
      if (s && SUELOS[s] && (!suelos.has(s) || (tuyo && !suelos.get(s).tuyo))) suelos.set(s, { it, tuyo });
      if (p && PAPELES[p] && (!paredes.has(p) || (tuyo && !paredes.get(p).tuyo))) paredes.set(p, { it, tuyo });
    }
  }
  return { suelos, paredes };      // nombre → { it: el escenario que lo trae, tuyo }
}

/* ---------- construir: el dedo pinta casillas ---------- */
const lzSala = () => escenarioSala();
const lzAct = () => ESC_LZ[lzSala().id];
function obraAbajo(p) {
  const lz = lzAct(); if (!lz) return;
  if (OBRA.herr === 'colados') { obraColados(lz, p); return; }      // un toque: ahí empiezan los colados (escenario-obra3.js)
  if (OBRA.herr === 'becarios') {      // un toque: esa sala es la de los becarios
    const i = Math.floor(p.x / 40), j = Math.floor(p.y / 40), k = j * LIENZO.W + i;
    if (!lzDentro(lz, i, j) || lz.g[k] === '#' || lz.g[k] === '+') { play('deny'); escAviso(tr('Toca el suelo de una sala')); return; }
    OBRA.pasos.push(lzCopia(lz)); lz.b = k; OBRA.uso.becarios = 1; play('pop'); obraRehace(); escGuarda();
    escAviso(tr('Aquí esperan los becarios al empezar (en azul)')); return;
  }
  OBRA.pasos.push(lzCopia(lz)); if (OBRA.pasos.length > 30) OBRA.pasos.shift();
  OBRA.pintando = true; OBRA.ultimo = null; OBRA.cambio = false; OBRA.uso[OBRA.herr] = 1;      // (ya la ha probado: el tutorial sigue)
  obraMueve(p);
}
function obraMueve(p) {
  if (!OBRA.pintando) return;
  const i = Math.floor(p.x / 40), j = Math.floor(p.y / 40), u = OBRA.ultimo || [i, j];
  const n = Math.max(Math.abs(i - u[0]), Math.abs(j - u[1]), 1);
  for (let k = 0; k <= n; k++) obraCasilla(Math.round(u[0] + (i - u[0]) * k / n), Math.round(u[1] + (j - u[1]) * k / n));
  OBRA.ultimo = [i, j];
}
function obraCasilla(i, j) {
  const lz = lzAct(); if (!lz || !lzDentro(lz, i, j)) return;
  const k = j * LIENZO.W + i, antes = lz.g[k]; let ch = antes;
  if (OBRA.herr === 'suelo') { const pared = lz.L[antes] ? lz.L[antes][1] : OBRA.pared; ch = lzLetra(lz, OBRA.suelo, pared) || antes; }
  else if (OBRA.herr === 'pared') {
    ch = '#';
    const kb = k + LIENZO.W, b = lz.g[kb];      // la pared de frente se ve encima del suelo de abajo: ese suelo lleva el papel elegido
    if (b && lz.L[b] && lz.L[b][1] !== OBRA.pared) { const nb = lzLetra(lz, lz.L[b][0], OBRA.pared); if (nb) { lz.g[kb] = nb; OBRA.cambio = true; } }
  } else if (OBRA.herr === 'puerta') ch = '+';
  if (ch === antes) return;
  lz.g[k] = ch; OBRA.cambio = true; OBRA.uso[OBRA.herr] = 1; play('tick');
  if (lz.b === k && (ch === '#' || ch === '+')) delete lz.b;      // la marca de los becarios se va si le pones una pared encima
  if (lz.c === k && (ch === '#' || ch === '+')) delete lz.c;
  obraRehace();
}
// el mundo nuevo: se rehace el plano y se vuelve a pintar el fondo
function obraRehace() {
  const sala = lzSala();
  delete _escMundos[sala.id]; escTilesFuera(sala); sala._libre = null; escCambio();
  const M = escMundo(sala.id), yo = MIESC.yo; if (yo) yo.mundo = M.id;
  MIESC.sucio = true;
}
function obraArriba() {
  if (!OBRA.pintando) return;
  OBRA.pintando = false;
  if (!OBRA.cambio) { OBRA.pasos.pop(); return; }
  obraAjusta(); escGuarda();
}
// tras construir: los muebles que se han quedado dentro de una pared van al hueco más cercano, y tú también
function obraAjusta() {
  const sala = lzSala(), M = escMundo(sala.id), n = escRecoloca(sala); escCambio();
  const yo = MIESC.yo; if (yo && !escLibre(sala, M, yo.x, yo.y)) { [yo.x, yo.y] = M.salida; MIESC.camino = null; }
  if (n) escAviso(tr('{n} muebles no cabían y se han movido al hueco más cercano', { n }));
}
// dos dedos (zoom): lo que había hecho el primero se deshace
function obraCancela() {
  if (!OBRA.pintando) return;
  OBRA.pintando = false; const d = OBRA.pasos.pop(), sala = lzSala();
  if (d && OBRA.cambio && ESC_LZ[sala.id]) { ESC_LZ[sala.id] = d; obraRehace(); }
}
function obraDeshace() {
  const d = OBRA.pasos.pop(), sala = lzSala(); if (!d || !ESC_LZ[sala.id]) { play('deny'); return; }
  ESC_LZ[sala.id] = d; play('select'); obraRehace(); obraAjusta(); escGuarda();
}

/* ---------- COMPROBAR: ¿vale para jugar? Todo unido por puertas y, sin contar las puertas, al menos dos salas (una para los becarios).
   Lo que falla parpadea en rojo unos segundos encima del escenario (obraPintaEncima) ---------- */
function lzGrupos(lz, conPuertas) {
  const id = new Int16Array(lz.g.length).fill(-1), tam = []; let n = 0;
  const ok = q => lz.g[q] !== '#' && (conPuertas || lz.g[q] !== '+');
  for (let k = 0; k < lz.g.length; k++) {
    if (id[k] >= 0 || !ok(k)) continue;
    const pila = [k]; id[k] = n; let t = 0;
    while (pila.length) {
      const q = pila.pop(); t++;
      for (const r of [q - 1, q + 1, q - LIENZO.W, q + LIENZO.W]) {
        if (r < 0 || r >= lz.g.length || id[r] >= 0 || ((r === q - 1 || r === q + 1) && Math.floor(r / LIENZO.W) !== Math.floor(q / LIENZO.W)) || !ok(r)) continue;
        id[r] = n; pila.push(r);
      }
    }
    tam.push(t); n++;
  }
  return { n, id, tam };
}
// la sala de los becarios que se pondría sola: la zona grande más lejos de la salida (como mapa-escenario.js con los escenarios de siempre)
function lzAutoBecarios(lz, M) {
  const [sx, sy] = M.salida, centro = z => [(z.x + z.w / 2) * CEL, (z.y + z.h / 2) * CEL];
  const zonas = M.zonas.filter(z => z.letra !== '+'), grandes = zonas.filter(z => z.w * z.h >= 24);
  const z = (grandes.length ? grandes : zonas).reduce((a, q) => (!a || lejos(...centro(q), sx, sy) > lejos(...centro(a), sx, sy) ? q : a), null); if (!z) return null;
  const [cx, cy] = centro(z), k = Math.floor(cy / 40) * LIENZO.W + Math.floor(cx / 40);
  return lz.g[k] && lz.g[k] !== '#' && lz.g[k] !== '+' ? k : null;
}
// ¿vale para jugar? Devuelve '' o lo que falla (y deja en OBRA.malas las casillas que hay que marcar en rojo)
function lzProblema(lz) {
  const todo = lzGrupos(lz, true); OBRA.malas = null;
  const marca = cond => { OBRA.malas = []; for (let k = 0; k < lz.g.length; k++) if (cond(k)) OBRA.malas.push(k); OBRA.malasHasta = MIESC.t + 4; MIESC.sucio = true; };
  if (!todo.n) return tr('No hay suelo: pinta alguno con SUELO');
  if (todo.n > 1) { const grande = todo.tam.indexOf(Math.max(...todo.tam)); marca(k => todo.id[k] >= 0 && todo.id[k] !== grande); return tr('Hay zonas cerradas: ábreles una PUERTA'); }
  // al menos dos salas de verdad (las zonas que usa la partida, de 24 casillas o más): una para los becarios al empezar y otra para esconderse
  // (Daniel, 25-10-2026: con una sola sala grande, los becarios no tenían adónde ir y la partida se rompía)
  const M = escMundo(lzSala().id), z = M.esperaZona;
  if (M.zonas.filter(q => q.w * q.h >= 24).length < 2) { marca(k => todo.id[k] >= 0); return tr('Solo hay una sala: levanta una PARED con una PUERTA para hacer otra (una es para los becarios)'); }
  if (typeof lzProblemaColados === 'function') { const mal = lzProblemaColados(lz, M, z, marca); if (mal) return mal; }      // (escenario-obra3.js)
  if (z && z.w * z.h < 16) { marca(k => { const [x, y] = lzCentro(k); return x >= z.px && x < z.px + z.pw && y >= z.py && y < z.py + z.ph; }); return tr('La sala de los becarios es muy pequeña: hazla más grande o marca otra'); }
  return '';
}
function obraComprueba() {
  const lz = lzAct(); if (!lz) return false;
  const mal = lzProblema(lz);
  if (mal) { play('deny'); escAviso(mal); return false; }
  if (lz.b == null) {      // sin sala de becarios: se pone sola, y se dice dónde
    const k = lzAutoBecarios(lz, escMundo(lzSala().id));
    if (k != null) { lz.b = k; obraRehace(); escGuarda(); OBRA.azulHasta = MIESC.t + 4; const mal2 = lzProblema(lz); if (mal2) { play('deny'); escAviso(mal2); return false; } play('pop'); escAviso(tr('He marcado en azul la sala de los becarios: cámbiala con BECARIOS si quieres')); return true; }
  }
  play('levelup'); escAviso(tr('¡Listo para jugar! Tus amigos lo verán en MI ESCENARIO')); OBRA.uso.comprobar = 1;
  return true;
}
// encima del escenario, en CONSTRUIR: lo que falla (en rojo, parpadeando) y la casilla que vas a tocar
function obraPintaEncima(c, pt) {
  if (OBRA.malas && MIESC.t < OBRA.malasHasta) {
    c.fillStyle = `rgba(255,75,92,${(0.3 + 0.25 * Math.sin(MIESC.t * 9)).toFixed(3)})`;
    for (const k of OBRA.malas) c.fillRect((k % LIENZO.W) * 40, ((k / LIENZO.W) | 0) * 40, 40, 40);
  } else if (OBRA.malas) { OBRA.malas = null; MIESC.sucio = true; }
  const lz0 = lzAct(), M0 = lz0 && escMundo(lzSala().id), z = M0 && M0.esperaZona;
  if (z && (MIESC.modo === 'obra' || MIESC.t < (OBRA.azulHasta || 0))) {      // la sala de los becarios, en azul
    c.fillStyle = 'rgba(79,149,245,0.28)'; c.fillRect(z.px, z.py, z.pw, z.ph);
    c.strokeStyle = '#4f95f5'; c.lineWidth = 4; c.setLineDash([12, 8]); c.strokeRect(z.px + 2, z.py + 2, z.pw - 4, z.ph - 4); c.setLineDash([]);
    rotulo(c, tr('BECARIOS'), z.px + z.pw / 2, z.py + 22, 15, '#cfe3ff', OL, LETRA_UI);
  }
  if (MIESC.modo === 'obra' && typeof obraPintaColados === 'function') obraPintaColados(c, M0);
  if (pt && MIESC.modo === 'obra') {
    const i = Math.floor(pt.x / 40), j = Math.floor(pt.y / 40), lz = lzAct(); if (!lz || !lzDentro(lz, i, j)) return;
    c.strokeStyle = OBRA.herr === 'pared' ? '#ff9f80' : OBRA.herr === 'puerta' ? '#ffcb3d' : OBRA.herr === 'becarios' ? '#4f95f5' : OBRA.herr === 'colados' ? '#2fd6a0' : '#7ee04a'; c.lineWidth = 3;
    c.strokeRect(i * 40 + 1.5, j * 40 + 1.5, 37, 37);
  }
}

/* ---------- el panel CONSTRUIR (como el de PINTAR) ---------- */
Object.assign(ICONOS, {
  ladrillo: '<path d="M3.5 6h17v12h-17z"/><path d="M3.5 12h17M9 6v6M15 12v6M12 6v0" />',
  puerta: '<path d="M6.5 20.5V4.5h11v16"/><path d="M4 20.5h16"/><circle cx="14.5" cy="12.5" r="1" fill="currentColor"/>',
  baldosa: '<path d="M4 4h16v16H4z"/><path d="M4 12h16M12 4v16"/>',
  comprobar: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3.2"/>',
  ampliar: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  jugar: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
});
const OBRA_HERR = [['suelo', 'Suelo', 'baldosa'], ['pared', 'Pared', 'ladrillo'], ['puerta', 'Puerta', 'puerta'], ['becarios', 'Becarios', 'diana'], ['colados', 'Colados', 'pincel']];
function obraTarjetaSuelo(c, w, s) {
  const z = { px: 0, py: 0, pw: 120, ph: 120, x: 0, y: 0, w: 6, h: 6, suelo: s, pared: 'rayas', id: 'x' }, R = { x0: 0, y0: 0, x1: 120, y1: 120 };
  c.save(); c.scale(w / 120, w / 120); try { SUELOS[s](c, z, R); } catch (_) { c.fillStyle = '#556'; c.fillRect(0, 0, 120, 120); } c.restore();
}
function obraTarjetaPared(c, w, p) {
  const t = { x0: 0, y0: 0, x1: 120, y1: 80, alto: 3, zona: { pared: p, suelo: 'moqueta', px: 0, py: 80, pw: 120, ph: 40 } };
  c.save(); c.scale(w / 120, w / 120); c.fillStyle = '#4d5f93'; c.fillRect(0, 80, 120, 40);
  try { c.beginPath(); c.rect(0, 0, 120, 80); c.clip(); PAPELES[p](c, t); } catch (_) { c.fillStyle = '#887'; c.fillRect(0, 0, 120, 80); } c.restore();
}
function preparaObra() {
  if (E('esc-obra')) return;
  const d = document.createElement('div'); d.id = 'esc-obra'; d.hidden = true;
  d.innerHTML = '<div class="esc-herr" id="obra-herr"></div><div class="esc-cab"><span id="obra-cuenta"></span><span id="obra-pista"></span></div><div class="esc-tira" id="obra-tira"></div>';
  E('esc-pintar').after(d);
}
function obraRefresca() {
  preparaObra();
  const lz = lzAct(), fila = E('obra-herr'); fila.innerHTML = '';
  const boton = (clase, nombre, icono, activo, alTocar) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-h ' + clase + (activo ? ' activa' : ''); b.title = tr(nombre); b.setAttribute('aria-label', tr(nombre));
    b.id = 'obra-b-' + icono; b.innerHTML = '<i></i><small></small>'; ponIcono(b.firstChild, icono); b.lastChild.textContent = tr(nombre); b.onclick = alTocar; fila.appendChild(b); return b;      // (los ids, para el tutorial)
  };
  for (const [id, n, ic] of OBRA_HERR) boton('', n, ic, OBRA.herr === id, () => { OBRA.herr = id; play('select'); obraRefresca(); });
  boton('', 'Deshacer', 'deshacer', false, obraDeshace);
  boton('bien', 'Comprobar', 'comprobar', false, obraComprueba);
  { const b = boton('', 'Mis escenarios', 'casa', false, () => { play('select'); escHuecosAbre(); }); b.lastChild.textContent = escHuecoTexto(); }      // MIS ESCENARIOS (escenario-huecos.js); empezar de nuevo, dentro
  boton('bien', 'Probar', 'jugar', false, () => escProbar('camaleon'));      // una partida contra bots aquí mismo
  if (lz) boton('', 'Ampliar', 'ampliar', false, obraAmplia);      // el siguiente tamaño: el mediano en el pase, los demás en la tienda (escenario-obra2.js)
  // las tarjetas de lo que pinta la herramienta
  const tira = E('obra-tira'); tira.innerHTML = '';
  const { suelos, paredes } = lzMateriales();
  const lista = OBRA.herr === 'suelo' ? suelos : OBRA.herr === 'pared' ? paredes : null;
  E('obra-cuenta').textContent = lz ? tr('Tamaño: {t}', { t: tr(LIENZO.NOMBRE[lz.t]) }) : '';
  E('obra-pista').textContent = OBRA.herr === 'colados' ? tr('Toca la sala donde empiezan los colados') : OBRA.herr === 'becarios' ? tr('Toca la sala donde esperan los becarios al empezar') : OBRA.herr === 'puerta' ? tr('Arrastra el dedo sobre una pared para abrir un paso') : OBRA.herr === 'pared' ? tr('Arrastra el dedo para levantar paredes') : tr('Arrastra el dedo para poner suelo');
  if (!lista) return;
  const elegido = OBRA.herr === 'suelo' ? OBRA.suelo : OBRA.pared;
  for (const [nombre, q] of [...lista].sort((a, b) => (a[1].tuyo ? 0 : 1) - (b[1].tuyo ? 0 : 1))) {
    const falta = q.tuyo ? null : q.it;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-carta r-comun' + (falta ? ' bloq' : '') + (nombre === elegido ? ' activa' : '');
    const k = arLienzo(64, 64); arPinta(k, (c, w) => (OBRA.herr === 'suelo' ? obraTarjetaSuelo : obraTarjetaPared)(c, w, nombre)); b.appendChild(k);
    const s = document.createElement('small'); s.textContent = !q.it ? tr('Azulejo blanco') : tr(q.it.n); b.appendChild(s);      // el nombre del escenario que lo trae
    if (falta) { const cd = arLienzo(22, 22, 'ar-candado'); arPinta(cd, (c, w) => ARD.ICONOS.candado(c, w)); b.appendChild(cd); }
    b.onclick = () => {
      if (falta) { play('tick'); escAviso(tr('Viene con el escenario {e}: {c}', { e: tr(falta.n), c: arTextoDe(falta) })); return; }
      play('select'); if (OBRA.herr === 'suelo') OBRA.suelo = nombre; else OBRA.pared = nombre; obraRefresca();
    };
    tira.appendChild(b);
  }
}

;
// Fans of Rouflage · MI ESCENARIO, EL LIENZO (2 de 2): EMPEZAR UN LIENZO (en blanco, desde una plantilla —los escenarios de siempre que tienes— o
// seguir con el tuyo), PROBAR (una partida contra bots en tu escenario, sin salir del editor) y el lienzo en la lista de escenarios. Lo demás del
// lienzo (CONSTRUIR, COMPROBAR y BECARIOS) está en escenario-obra.js, que va antes; sus datos, en comun/escenarios/escenario-lienzo.js.
'use strict';

/* ---------- EMPEZAR UN LIENZO: en blanco, desde una plantilla (los escenarios de siempre que tienes) o seguir con el tuyo ---------- */
// una plantilla hecha lienzo: su plano (42 × 30, el mismo que el lienzo) y sus suelos y paredes. Ocupa lo mismo que el escenario (tamaño ENORME)
function lzDePlantilla(id) {
  const E0 = ESCENARIOS[id], F = E0 && FORMAS_ESC[E0.forma]; if (!F) return lzNuevo();
  const filas = F.plano.split('\n').filter(f => f.length), b = E0.b || [E0.suelo, E0.pared], c = E0.c || b;
  const lz = { t: LIENZO.TAM.length - 1, g: [], L: { a: [E0.suelo, E0.pared], b: [b[0], b[1]], c: [c[0], c[1]] } };
  for (let j = 0; j < LIENZO.H; j++) for (let i = 0; i < LIENZO.W; i++) { const ch = (filas[j] || '')[i] || '#'; lz.g.push(ch === 'A' ? 'a' : ch === 'B' ? 'b' : ch === 'C' ? 'c' : '#'); }
  for (let k = 0; k < lz.g.length; k++) if (lz.g[k] !== '#' && !lzDentro(lz, k % LIENZO.W, (k / LIENZO.W) | 0)) lz.g[k] = '#';
  for (const k of Object.keys(lz.L)) if (!SUELOS[lz.L[k][0]] || !PAPELES[lz.L[k][1]]) lz.L[k] = LIENZO.DEF.slice();
  return lz;
}
// deja el lienzo propio con lo elegido y lo abre (lo de antes se puede recuperar con DESHACER)
function lzEmpieza(lz) {
  const sala = escenarioSala(), antes = ESC_LZ['lienzo~mio'];
  if (antes && escBase(sala.id) === 'lienzo') { OBRA.pasos.push(lzCopia(antes)); if (OBRA.pasos.length > 30) OBRA.pasos.shift(); }
  ESC_LZ['lienzo~mio'] = lz; delete _escMundos['lienzo~mio'];
  if (escBase(sala.id) === 'lienzo') { obraRehace(); obraAjusta(); escGuarda(); play('pop'); escBandeja(); }
  else escCambiaBase('lienzo');
  if (E('obra-elige')) E('obra-elige').hidden = true;
  if (MIESC.modo !== 'obra') escModo('obra'); else obraRefresca();
}
function obraElige() {
  let v = E('obra-elige');
  if (!v) {
    v = document.createElement('div'); v.id = 'obra-elige'; v.className = 'obra-elige'; v.hidden = true;
    v.innerHTML = '<div class="caja obra-elige-caja"><h3 class="ol"></h3><p class="nota-sala"></p><div class="obra-elige-lista" id="obra-elige-lista"></div><button type="button" class="boton gris peq" id="b-obra-elige-no"></button></div>';
    E('p-escenario').appendChild(v);
    E('b-obra-elige-no').onclick = () => { play('select'); v.hidden = true; };
    v.addEventListener('pointerdown', e => { if (e.target === v) { v.hidden = true; } });
  }
  v.querySelector('h3').textContent = tr('EMPEZAR UN LIENZO');
  v.querySelector('p').textContent = tr('En blanco o desde una plantilla. Luego cambias paredes, suelos y puertas a tu gusto.');
  E('b-obra-elige-no').textContent = tr('CANCELAR');
  const lista = E('obra-elige-lista'); lista.innerHTML = '';
  const carta = (nombre, dibujo, clase, alTocar, candado) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-carta ' + clase + (candado ? ' bloq' : '');
    const k = arLienzo(64, 64); arPinta(k, dibujo); b.appendChild(k);
    const t = document.createElement('small'); t.textContent = nombre; b.appendChild(t);
    if (candado) { const cd = arLienzo(22, 22, 'ar-candado'); arPinta(cd, (c, w) => ARD.ICONOS.candado(c, w)); b.appendChild(cd); }
    b.onclick = alTocar; lista.appendChild(b);
  };
  const guardado = (SAVE.escenario || {}).lz || ESC_LZ['lienzo~mio'];
  if (guardado) { delete _escIconos[lzMio()]; delete _escMundos[lzMio()]; }      // su dibujo, al día
  if (guardado) carta(tr('Seguir con el mío'), (c, w) => escenarioIcono(c, w, lzMio()), 'r-epica obra-mio', () => { play('select'); lzEmpieza(ESC_LZ[lzMio()]); });
  carta(tr('En blanco'), (c, w) => obraTarjetaSuelo(c, w, LIENZO.DEF[0]), 'r-comun', () => { play('select'); obraEmpiezaSeguro(lzNuevo()); });      // con «¿seguro?» (escenario-huecos.js)
  for (const it of arCat('escenarios').items) {
    if (it.id === 'lienzo' || !ESCENARIOS[it.id]) continue;
    const tuyo = arTiene('escenarios', it);
    carta(tr(it.n), (c, w) => it.x(c, w), 'r-' + it.r, () => {
      if (!tuyo) { play('tick'); escAviso(tr('Aún no es tuyo') + ' · ' + tr(it.n) + ': ' + arTextoDe(it)); return; }
      play('select'); obraEmpiezaSeguro(lzDePlantilla(it.id));
    }, !tuyo);
  }
  v.hidden = false;
}

/* ---------- PROBAR: una partida contra bots en tu propio escenario, sin salir del editor. Al acabar (o al salir), vuelves al editor ---------- */
const ESC_PRUEBA = { activa: false };
function escProbar(modo) {
  const sala = escenarioSala();
  if (escBase(sala.id) === 'lienzo' && !obraComprueba()) return;      // un lienzo que no vale para jugar: primero, arreglarlo
  escGuarda(); if (typeof escPublica === 'function') escPublica(); play('select');
  MIESC.abierto = false; cancelAnimationFrame(MIESC.raf); E('esc-burbuja').hidden = true; if (E('obra-elige')) E('obra-elige').hidden = true;
  cargaMapa(mapaDeEscenario(escenarioDatos()));
  ESC_PRUEBA.activa = true;
  empiezaSeguro(modo || 'camaleon');
}
// al salir de la partida de prueba (MENÚ en el final, o SALIR en la pausa): de vuelta al editor
function escPruebaVuelve() {
  if (!ESC_PRUEBA.activa) return false;
  ESC_PRUEBA.activa = false;
  limpiaPartida(); J.fase = 'titulo'; refrescaHud(true);
  abreEscenario(); return true;
}
// la partida (común) no conoce el editor: le pregunta qué pone en el botón de salir y le avisa al salir; el editor contesta solo si es su prueba
hook('rf-texto-volver', () => (ESC_PRUEBA.activa ? tr('VOLVER A MI ESCENARIO') : ''));
hook('rf-vuelve', () => (escPruebaVuelve() ? 'editor' : ''));
function preparaProbar() {
  if (E('b-esc-probar')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'boton esc-probar'; b.id = 'b-esc-probar';
  b.innerHTML = '<i></i><b></b>'; ponIcono(b.firstChild, 'jugar');
  b.onclick = () => escProbar(typeof escClase === 'function' ? escClase() : 'camaleon');      // con el papel que llevas al pasear
  E('p-escenario').appendChild(b);      // al pasear no hay bandeja: PROBAR flota abajo a la derecha
}

// el lienzo, en la pestaña ESCENARIO y en el armario: el primero, gratis desde el principio. Detrás, los TAMAÑOS (lz: el tamaño que da): el
// MEDIANO en el pase gratis y los demás en la tienda, con Acciones (o Gotas, como todo); sg: no salen en el gachapón
(() => {
  const cat = arCat('escenarios'); if (!cat || cat.items.some(it => it.id === 'lienzo')) return;
  const icono = t => (c, w) => lzIconoTam(c, w, t);
  cat.items.unshift({ id: 'lienzo', n: 'Lienzo en blanco', r: 'comun', de: 'base', txt: 'Al empezar', x: (c, w) => escenarioIcono(c, w, 'lienzo') },
    { id: 'lienzo2', n: 'Lienzo mediano', r: 'rara', de: 'gratis', txt: 'Pase gratis · nv 8', lz: 1, sg: true, x: icono(1) },
    { id: 'lienzo3', n: 'Lienzo grande', r: 'epica', de: 'tienda', txt: 600, lz: 2, sg: true, x: icono(2) },
    { id: 'lienzo4', n: 'Lienzo enorme', r: 'legend', de: 'tienda', txt: 1000, lz: 3, sg: true, x: icono(3) });
})();
// el dibujo de un tamaño: el rectángulo a escala, punteado, dentro del más grande
function lzIconoTam(c, w, t) {
  const [W, H] = LIENZO.TAM[LIENZO.TAM.length - 1], [tw, th] = LIENZO.TAM[t], s = (w * 0.8) / W, x = (w - tw * s) / 2, y = (w - th * s) / 2;
  c.fillStyle = '#1d2536'; c.fillRect(w * 0.1, (w - H * s) / 2, W * s, H * s);
  c.fillStyle = t === 3 ? 'rgba(255,203,61,0.3)' : 'rgba(159,208,255,0.25)'; c.fillRect(x, y, tw * s, th * s);
  c.setLineDash([w * 0.05, w * 0.035]); c.lineWidth = Math.max(2, w * 0.035); c.strokeStyle = t === 3 ? '#ffcb3d' : '#9fd0ff'; c.strokeRect(x, y, tw * s, th * s); c.setLineDash([]);
}
const lzTamItem = t => arCat('escenarios').items.find(it => it.lz === t);
// el tamaño más grande que tienes (0: el pequeño, gratis)
function lzTamTuyo() { let m = 0; for (const it of arCat('escenarios').items) if (it.lz && it.lz > m && arTiene('escenarios', it)) m = it.lz; return m; }
// AMPLIAR: si ya tienes el siguiente tamaño, se pone; si no, la ventana de comprarlo (en la alfa y en localhost, gratis para probar)
function obraAmplia() {
  const lz = lzAct(); if (!lz) return;
  if (lz.t >= LIENZO.TAM.length - 1) { play('deny'); escAviso(tr('Ya es el tamaño más grande')); return; }
  const sig = lz.t + 1, it = lzTamItem(sig), pruebas = typeof arPruebasVisibles === 'function' && arPruebasVisibles();
  if (lzTamTuyo() < sig && !pruebas) {
    if (it && it.de === 'gratis') { play('tick'); escAviso(tr(it.n) + ': ' + arTextoDe(it)); return; }
    if (it) { play('select'); escGuarda(); arPideCompra(arCat('escenarios'), it); return; }
  }
  OBRA.pasos.push(lzCopia(lz));
  const R0 = lzRect(lz.t); lz.t = sig; const R = lzRect(lz.t), k0 = lz.g.find(ch => lz.L[ch]) || lzLetra(lz, LIENZO.DEF[0], LIENZO.DEF[1]);
  for (let j = R.y0; j < R.y1; j++) for (let i = R.x0; i < R.x1; i++) if (!(i >= R0.x0 && i < R0.x1 && j >= R0.y0 && j < R0.y1)) lz.g[j * LIENZO.W + i] = k0;
  play('levelup'); obraRehace(); escGuarda(); obraRefresca(); escAviso(tr('Tamaño: {t}', { t: tr(LIENZO.NOMBRE[lz.t]) }));
}
