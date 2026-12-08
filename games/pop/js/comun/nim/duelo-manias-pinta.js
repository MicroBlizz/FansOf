// Fans of Pop · LAS MANÍAS EN EL DUELO (dibujo; tarea 152, nodo A10b): la línea cerrada del candado (velo rosa y su candado), la burbuja dorada
// que brilla, la nata de las duras que aún aguantan un pop y la manía en la cabecera. Todo por código; lo llaman ppPintaFilaNim y ppMarcadorNim
// (js/comun/nim/nimnivel.js). La lógica, js/comun/nim/duelo-manias-juego.js.
'use strict';
// lo que dice la cabecera de cada manía (la tercera línea, bajo la regla)
const PP_DM_TEXTO = Object.freeze({
  tope3: 'Como mucho 3 por turno', minimo2: 'Mínimo 2 por turno, si quedan', candado: 'No vale la línea que acaba de usar el otro',
  dorada: 'Quien hace pop en la dorada repite', dosfilas: 'Puedes jugar en dos líneas a la vez', alreves: '¡Hoy GANA quien haga pop en la última!',
  duras: 'Las de nata aguantan un pop', rebrote: 'Tras tu turno brota una burbuja (2 veces)',
});
// las celdas de una línea por su nombre: f<y> fila, c<x> columna, d<k> diagonal ↘ (k = x - y + n - 1), a<k> diagonal ↙ (k = x + y)
function ppDmCeldasLinea(n, nombre) {
  const k = Number(nombre.slice(1)), t = nombre[0], out = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if ((t === 'f' && y === k) || (t === 'c' && x === k) || (t === 'd' && x - y + n - 1 === k) || (t === 'a' && x + y === k)) out.push(y * n + x);
  }
  return out;
}
// el candado de la línea cerrada: el kawaii de todo Pop (img-liso/candado.svg; Daniel eligió la opción B el 06-12-2026, tarea 673). Se pide
// la primera vez que hace falta y se pinta en cuanto llega (el lienzo se repinta cada fotograma); sin navegador (los tests), nada
const PP_DM_CANDADO = { im: null };
function ppDmCandado(c, x, y, s) {
  if (!PP_DM_CANDADO.im && typeof Image !== 'undefined') {
    const im = PP_DM_CANDADO.im = new Image();
    im.onerror = () => setTimeout(() => { PP_DM_CANDADO.im = null; }, 1000);   // si falla (la red del móvil), se vuelve a pedir al cabo de 1 s
    im.src = ppRuta('img-liso/candado.svg');
  }
  const im = PP_DM_CANDADO.im, k = s * 1.5;
  if (im && im.complete && im.naturalWidth) c.drawImage(im, x - k / 2, y - k / 2, k, k);
}
function ppDmPintaCandado(c, T, g) {
  const cand = T.nim.dm.e.cand; if (!cand) return;
  const celdas = ppDmCeldasLinea(T.n, cand).filter(i => T.mask[i]);
  c.save(); c.fillStyle = 'rgba(255,110,181,0.30)';   // velo rosa, nada de lila (tarea 673)
  for (const i of celdas) { const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.46, 0, Math.PI * 2); c.fill(); }
  c.restore();
  const [x, y] = ppCentro(g, celdas[0]); ppDmCandado(c, x - g.celda * 0.36, y - g.celda * 0.32, g.celda * 0.42);
}
function ppDmPintaDorada(c, T, g, t) {
  const i = T.nim.dm.e.dorada; if (i === null || i === undefined || !T.up[i]) return;
  const [x, y] = ppCentro(g, i), r = g.celda * 0.4;
  c.save(); c.globalAlpha = 0.55 + Math.sin(t * 5) * 0.2; c.fillStyle = '#ffc22e'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1; c.lineWidth = 5; c.strokeStyle = '#fff3b0'; c.beginPath(); c.arc(x, y, r + 4 + Math.sin(t * 5) * 2, 0, Math.PI * 2); c.stroke();
  c.restore();
}
// la nata: una nube blanca encima de la burbuja, como las dobles
function ppDmPintaNata(c, T, g) {
  for (const i of T.nim.dm.duras) {
    if (!T.up[i] || !PP_DM.duraEntera(T.nim, i)) continue;
    const [x, y] = ppCentro(g, i), r = g.celda * 0.16;
    c.save(); c.fillStyle = '#fffaf2'; c.strokeStyle = '#e8c8a8'; c.lineWidth = 2;
    c.beginPath(); for (const dx of [-1.2, 0, 1.2]) c.arc(x + dx * r, y - g.celda * 0.18, r * (dx ? 0.9 : 1.15), 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore();
  }
}
// lo que pinta la manía sobre el tablero (lo llama ppPintaFilaNim)
function ppDmPinta(c, T, t) {
  if (!PP_DM.activo(T.nim)) return;
  const g = ppGeom(T.n);
  ppDmPintaNata(c, T, g); ppDmPintaDorada(c, T, g, t); ppDmPintaCandado(c, T, g);
}
// la tercera línea de la cabecera: la manía del jefe (o nada)
function ppDmCabecera(c, N, y, tam) {
  const k = N.dm && PP_DM_TEXTO[N.dm.mania]; if (!k) return;
  ppTextoCabe(c, tr(k), 270, y, Math.round(tam * 0.8), 480, '#ff8a2a', '#fff');
}
