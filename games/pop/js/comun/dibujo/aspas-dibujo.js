// Fans of Pop · el DIBUJO DE REPUESTO de las piezas de aspa de la región 2 (tarea #152, nodo B2), por código, (todas solo sirven de repuesto: la grande, la larga y la normal las dibujó Yoshi, tarea 575; la camaleona y el hielo, tarea 799) hasta que Yoshi dibuje las
// suyas (i-aspa-grande, i-aspa-larga, i-camaleon: B7). Cada una se reconoce de un vistazo: el aspa de hielo lleva escarcha, la grande
// lleva dos puntos por brazo, la larga cruza toda la burbuja con flechas y la camaleón enseña su cara de ahora: una equis verde (aspa) o
// una cruz naranja (cruz) con su ojito. Lo llama ppEspecial (js/comun/dibujo/bandeja.js) con el tipo de burbuja `e` (PP_ESP, de 6 a 11).
'use strict';
// un trazo con borde oscuro y relleno claro desde el centro hasta cada punta `puntas` (pares [dx, dy] en unidades de r)
function ppTrazoAspa(c, x, y, r, puntas, color, ancho) {
  c.lineCap = 'round';
  for (const [w, col] of [[r * (ancho + 0.14), '#4a2b2f'], [r * ancho, color]]) {
    c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    for (const [dx, dy] of puntas) { c.moveTo(x, y); c.lineTo(x + dx * r, y + dy * r); }
    c.stroke();
  }
}
const ppPuntaDe = (k, s) => [[-k, -k], [k, -k], [-k, k], [k, k]].map(([a, b]) => [a * s, b * s]);
function ppPunto(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
// el aspa grande: la equis más larga, con un punto a 1 casilla y otro a 2 de cada esquina
function ppDibujaAspaGrande(c, x, y, r) {
  if (PP_IMG['i-aspa-grande']) { ppDibujaEn(c, 'i-aspa-grande', x, y, r * 2, true); return; }   // el dibujo de Yoshi (tarea 575); si no ha llegado, el de código
  ppTrazoAspa(c, x, y, r, ppPuntaDe(0.58, 1), '#ffffff', 0.18);
  for (const [dx, dy] of ppPuntaDe(1, 1)) { ppPunto(c, x + dx * r * 0.28, y + dy * r * 0.28, r * 0.1, '#f7c531'); ppPunto(c, x + dx * r * 0.58, y + dy * r * 0.58, r * 0.12, '#ff6f91'); }
}
// el aspa larga: dos diagonales de borde a borde con una punta de flecha en cada extremo
function ppDibujaAspaLarga(c, x, y, r) {
  if (PP_IMG['i-aspa-larga']) { ppDibujaEn(c, 'i-aspa-larga', x, y, r * 2.2, true); return; }   // el dibujo de Yoshi (tarea 575); si no ha llegado, el de código
  ppTrazoAspa(c, x, y, r, ppPuntaDe(0.66, 1), '#ffffff', 0.16);
  for (const [dx, dy] of ppPuntaDe(1, 1)) {
    const px = x + dx * r * 0.66, py = y + dy * r * 0.66;
    ppPunto(c, px, py, r * 0.15, '#45a9f0');
    ppPunto(c, x + dx * r * 0.36, y + dy * r * 0.36, r * 0.07, '#3fc79a');
  }
}
// la escarcha del aspa de hielo (la del hielo de la Heladería, más suave) y encima su equis
function ppDibujaAspaHielo(c, x, y, r) {
  if (PP_IMG['i-aspa-hielo']) { ppDibujaEn(c, 'i-aspa-hielo', x, y, r * 2.1, true); return; }   // el dibujo de Yoshi (tarea 799); si no ha llegado, el de código
  c.globalAlpha = 0.5; c.fillStyle = '#d8f4ff'; c.beginPath(); c.arc(x, y, r * 0.98, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1; c.lineWidth = 4; c.strokeStyle = '#8fd8ff'; c.stroke();
  ppDibujaAspa(c, x, y, r);
}
// la camaleona: su cara de ahora (equis verde si es aspa, cruz naranja si es cruz) y un ojito que mira al lado del que va a cambiar
function ppDibujaCamaleon(c, x, y, r, esCruz) {
  if (PP_IMG['i-camaleon']) {   // el dibujo de Yoshi (tarea 799): la camaleona con su equis; la cara de cruz es el mismo dibujo girado 45 grados
    c.save(); c.translate(x, y); if (esCruz) c.rotate(Math.PI / 4); ppDibujaEn(c, 'i-camaleon', 0, 0, r * 2.2, true); c.restore(); return;
  }
  const puntas = esCruz ? [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]] : ppPuntaDe(0.42, 1);
  ppTrazoAspa(c, x, y, r, puntas, esCruz ? '#ff9f43' : '#3fc79a', 0.22);
  ppPunto(c, x, y, r * 0.2, '#ffffff'); ppPunto(c, x + (esCruz ? -1 : 1) * r * 0.05, y, r * 0.09, '#1a1030');
}
// el que llama es ppEspecial: `e` el tipo de la burbuja (PP_ESP); `miel`: la camaleona tiene miel (T.miel)
function ppDibujaAspas(c, x, y, r, e, miel) {
  if (e === PP_ESP.aspaHielo) ppDibujaAspaHielo(c, x, y, r);
  else if (e === PP_ESP.aspaGrande) ppDibujaAspaGrande(c, x, y, r);
  else if (e === PP_ESP.aspaLarga) ppDibujaAspaLarga(c, x, y, r);
  else if (e === PP_ESP.camaleon || e === PP_ESP.camaleonCruz) ppDibujaCamaleon(c, x, y, r, e === PP_ESP.camaleonCruz);
  else ppDibujaAspa(c, x, y, r);
  if (miel) { ppPunto(c, x, y + r * 0.5, r * 0.3, '#e8a317'); ppPunto(c, x - r * 0.08, y + r * 0.42, r * 0.09, '#fff1b0'); }   // la gotita de miel de la Copita de Ambrosía
}
