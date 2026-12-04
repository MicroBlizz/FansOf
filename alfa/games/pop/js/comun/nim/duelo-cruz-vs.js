// Fans of Pop · «ASÍ SE GANA» DE LOS DUELOS NUEVOS (dibujo; tarea 486, Pepins 02-12-2026: «el más visual, con los dibujos de los pops»):
// en la cortinilla de un duelo con regla (js/comun/dibujo/pintar-cortinilla.js) la tarjeta lleva tres mini tableros que enseñan la jugada de esa regla
// (filas, tramo o cruz), el turno del rival y la última burbuja, y debajo la barra de estrellas. Solo dibuja; la regla viene de PP_CORT.regla.
'use strict';
// los tres pasos de cada regla: el texto de la jugada y el dibujo (celdas del 3x3 que se marcan, cuáles se hunden y cómo se mueve el dedo)
const PP_DC_VS = Object.freeze({
  filas: { texto: 'Haz pop en las que quieras de una fila', marca: [3, 4], linea: null, resto: 'Pulsa ¡LISTO! y le toca a tu rival', hundidas: [3, 4, 5] },
  tramo: { texto: 'Desliza por burbujas seguidas', marca: [3, 4, 5], linea: [3, 5], resto: 'Suelta y juega el rival', hundidas: [3, 4, 5] },
  cruz: { texto: 'Haz pop en las que quieras de una fila o columna', marca: [1, 7], linea: null, resto: 'Pulsa ¡LISTO! y le toca a tu rival', hundidas: [1, 4, 7] },
});
const PP_DC_COLS = Object.freeze(['#ff8a2a', '#4aa8f0', '#ff6eb5']);
const PP_DC_TABLERO = 100;   // lado del mini tablero, en píxeles lógicos
// un mini tablero 3x3 con su marco de color; `celdas` dice cómo se pinta cada una: 'arriba', 'marca', 'hundida' o 'ultima'
function ppDcMini(c, x, y, borde, celdas, t, linea) {
  const L = PP_DC_TABLERO, s = L / 3;
  c.save(); c.translate(x - L / 2, y);
  c.fillStyle = '#fff'; c.strokeStyle = borde; c.lineWidth = 4; c.beginPath(); c.roundRect(0, 0, L, L, 14); c.fill(); c.stroke();
  celdas.forEach((k, i) => {
    const cx = (i % 3 + 0.5) * s, cy = (Math.floor(i / 3) + 0.5) * s, pulso = 1 + Math.sin(t * 6) * 0.06;
    c.beginPath(); c.arc(cx, cy, s * 0.36 * (k === 'marca' || k === 'ultima' ? pulso : 1), 0, Math.PI * 2);
    c.fillStyle = k === 'hundida' ? '#dcd3da' : k === 'marca' ? '#ffd64a' : k === 'ultima' ? '#ff6eb5' : borde; c.fill();
    if (k === 'marca' || k === 'ultima') { c.lineWidth = 3; c.strokeStyle = k === 'marca' ? '#ff8a2a' : '#c43a84'; c.stroke(); }
  });
  if (linea) ppDcDedo(c, linea, s, t);
  c.restore();
}
// el dedo que desliza de la primera a la última celda de la línea, una y otra vez
function ppDcDedo(c, [a, b], s, t) {
  const k = (t * 0.8) % 1, x0 = (a % 3 + 0.5) * s, x1 = (b % 3 + 0.5) * s, y = (Math.floor(a / 3) + 0.5) * s, x = x0 + (x1 - x0) * k;
  c.strokeStyle = 'rgba(42,26,58,0.6)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x, y); c.stroke();
  c.fillStyle = 'rgba(42,26,58,0.75)'; c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.fill();
}
// las celdas de cada mini tablero de la regla
function ppDcCeldas(v, paso) {
  const base = Array(9).fill('arriba');
  if (paso === 0) v.marca.forEach(i => { base[i] = 'marca'; });
  else if (paso === 1) v.hundidas.forEach(i => { base[i] = 'hundida'; });
  else { base.fill('hundida'); base[4] = 'ultima'; }
  return base;
}
// un paso: su mini tablero, su número y su frase
function ppDcPaso(c, v, paso, cx, y, a, t) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 30);
  ppDcMini(c, cx, y, PP_DC_COLS[paso], ppDcCeldas(v, paso), t, paso === 0 ? v.linea : null);
  c.fillStyle = PP_DC_COLS[paso]; c.beginPath(); c.arc(cx, y + PP_DC_TABLERO + 18, 15, 0, Math.PI * 2); c.fill();
  ppTexto(c, String(paso + 1), cx, y + PP_DC_TABLERO + 19, 24, '#fff', 'center', PP_DC_COLS[paso]);
  c.font = `600 ${Math.round(21 * PP_LETRA)}px ${PP_FUENTE}`;
  const texto = [v.texto, v.resto, 'Quien haga pop en la última, pierde'][paso], lineas = ppEnvuelve(c, tr(texto), 138);
  lineas.forEach((l, i) => ppTexto(c, l, cx, y + PP_DC_TABLERO + 46 + i * 21, 21, '#2a1a3a', 'center', '#fff8fc'));
  c.restore();
}
// la franja de abajo: las tres estrellas, la barra y lo que significa
function ppDcFranja(c, y, a) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a;
  c.fillStyle = '#ffe3a8'; c.beginPath(); c.roundRect(50, y, 440, 46, 16); c.fill();
  for (let k = 0; k < 3; k++) ppEstrella(c, 78 + k * 30, y + 17, 26, true);
  c.fillStyle = 'rgba(110,30,70,0.45)'; c.beginPath(); c.roundRect(62, y + 33, 88, 8, 4); c.fill();
  c.fillStyle = '#ffd64a'; c.beginPath(); c.roundRect(62, y + 33, 56, 8, 4); c.fill();
  c.font = `600 ${Math.round(18 * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppEnvuelve(c, tr('La barra baja solo en tu turno. ¡Piensa rápido, pero no falles!'), 320);
  lineas.forEach((l, i) => ppTexto(c, l, 168, y + 23 + (i - (lineas.length - 1) / 2) * 19, 18, '#7a4a1a', 'left', '#fff8fc'));
  c.restore();
}
// la tarjeta entera, con los pasos entrando uno a uno (f: el fotograma de js/comun/dibujo/cortinilla.js)
function ppDcPintaTarjeta(c, y, f, t) {
  const v = PP_DC_VS[PP_CORT.regla] || PP_DC_VS.filas;
  [118, 270, 422].forEach((cx, i) => ppDcPaso(c, v, i, cx, y + 66, f.pasos[i] * f.figuras, t));
  ppDcFranja(c, y + 284, f.pasos[2] * f.figuras);
}
