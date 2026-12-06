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
