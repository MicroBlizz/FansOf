// Fans of Pop · la cabecera kawaii de los modos que se pintan en el lienzo (crear, tablero del día, relax): una cinta con ondas, el título
// y la X redonda, siempre en el mismo sitio. Y la píldora blanca para las frases sueltas, que así se leen sobre cualquier fondo.
'use strict';
const PP_FRANJA_X = Object.freeze({ x: 490, y: 62, r: 34 });
function ppPintaFranja(c, titulo, color, sombra) {
  c.save();
  c.shadowColor = 'rgba(90,30,70,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
  c.fillStyle = color; c.beginPath(); c.roundRect(14, 20, 512, 84, 34); c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = '#fff';
  for (let x = 40; x < 510; x += 36) { c.beginPath(); c.arc(x, 105, 13, 0, Math.PI); c.fill(); }
  ppTextoCabe(c, titulo, 236, 63, 36, 380, '#fff', sombra);
  const { x, y, r } = PP_FRANJA_X;
  c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(x, y, r - 4, 0, Math.PI * 2); c.fill(); c.lineWidth = 5; c.stroke();
  c.strokeStyle = '#8a4a00'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 10, y - 10); c.lineTo(x + 10, y + 10); c.moveTo(x + 10, y - 10); c.lineTo(x - 10, y + 10); c.stroke();
  c.restore();
}
function ppPintaPildora(c, texto, y, px, color, borde) {
  c.save();
  c.font = `700 ${Math.round(px * PP_LETRA)}px ${PP_FUENTE}`;
  const ancho = Math.min(520, c.measureText(texto).width + px * 1.8), alto = px * 2;
  c.fillStyle = '#fff'; c.strokeStyle = borde; c.lineWidth = 4;
  c.beginPath(); c.roundRect(270 - ancho / 2, y - alto / 2, ancho, alto, alto / 2); c.fill(); c.stroke();
  c.restore();
  ppTextoCabe(c, texto, 270, y, px, ancho - px, color, '#fff');
}
