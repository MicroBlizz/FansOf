// Fans Of · paquete games/crush/paquetes/juego.js (construir, ADR 276): 18 archivos; la tabla de líneas va en games/crush/paquetes/juego.js.lineas.json
// Fans Of · Arte (base): las ayudas de dibujo y los objetos vacíos ART y BOX, que rellenan los archivos de cada facción
'use strict';
/* =========================================================
   ART: every character and building is drawn in code
   (origin = ground point under the feet, up is negative y)
   ========================================================= */
function shape(c, build, fill, lw = 2.2) {
  c.beginPath(); build(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); }
}
const el = (x, y, rx, ry, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
const rr = (x, y, w, h, r) => c => rrPath(c, x, y, w, h, r);
const poly = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
function line(c, p, color, lw) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); }
function dot(c, x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill(); }
function heartPath(c, x, y, s) { c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.7, y - s * 0.1, x - s * 0.8, y - s * 1.4, x, y - s * 0.45); c.bezierCurveTo(x + s * 0.8, y - s * 1.4, x + s * 1.7, y - s * 0.1, x, y + s * 0.9); c.closePath(); }
function txt(c, s, x, y, size, color) { c.fillStyle = color; c.font = size + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr(s), x, y); }
function starPath(c, x, y, r1, r2, n = 5) { c.moveTo(x, y - r1); for (let i = 1; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n; const r = i % 2 ? r2 : r1; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }

// v0.9.15: fondo redondo de los iconos de hechizo: naranja (daño), verde (cura) o morado (loco)
function otxt(c, t, x, y, size, color) { c.font = size + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, size * 0.32); c.strokeStyle = OL; c.strokeText(tr(t), x, y); c.fillStyle = color; c.fillText(tr(t), x, y); }
function spBg(c, k) { const C = { d: ['#ffd08a', '#ff7a1a'], h: ['#d6ffc2', '#3fa62a'], c: ['#f0c8ff', '#8b3dff'] }[k]; const g = c.createRadialGradient(-5, -29, 3, 0, -22, 23); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); c.beginPath(); c.arc(0, -22, 21, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.arc(0, -22, 17.5, Math.PI * 1.1, Math.PI * 1.5); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke(); }
const ART = {};
const BOX = {};

;
// Fans Of · Arte: los dibujos de Animales (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  /* ---------- v0.9.15: mata-sanadores del gashapón de cartas (uno por facción) ---------- */
  huron(c) {
    shape(c, c => { c.moveTo(-5, -9); c.bezierCurveTo(-21, -7, -27, -20, -20, -29); c.bezierCurveTo(-17, -24, -12, -18, -3, -15); c.closePath(); }, '#9a6634');
    shape(c, c => { c.moveTo(-20, -29); c.bezierCurveTo(-24, -32, -26, -27, -23, -24); c.quadraticCurveTo(-21, -27, -20, -29); c.closePath(); }, '#2b1622', 1.4);
    line(c, [-9, -4, 10, -41], OL, 4.4); line(c, [-9, -4, 10, -41], '#e5e7eb', 2.2);
    line(c, [6, -33, 11, -44], OL, 4); line(c, [6, -33, 11, -44], '#7b2cbf', 2.2); line(c, [3, -32, 9, -35], OL, 2.2);
    shape(c, el(0, -12, 11, 12), '#9a6634');
    shape(c, el(0, -10, 6.5, 8), '#f3dfc0', 0);
    shape(c, el(-11, -14, 3, 4.4, 0.5), '#9a6634', 1.6); shape(c, el(11, -15, 3, 4.4, -0.5), '#9a6634', 1.6);
    shape(c, el(0, -30, 11.5, 9.5), '#9a6634');
    shape(c, el(-8.5, -38, 3.4, 3.4), '#9a6634', 1.6); shape(c, el(8.5, -38, 3.4, 3.4), '#9a6634', 1.6);
    shape(c, el(-8.5, -38, 1.6, 1.6), '#f3b8c8', 0); shape(c, el(8.5, -38, 1.6, 1.6), '#f3b8c8', 0);
    shape(c, el(0, -26.5, 6.4, 4.2), '#f3dfc0', 0);
    shape(c, rr(-11.6, -33.4, 23.2, 6, 3), '#2b1622', 1.6);
    shape(c, el(-4.6, -30.4, 2.6, 1.4), '#fff', 0); shape(c, el(4.6, -30.4, 2.6, 1.4), '#fff', 0);
    dot(c, -4, -30.3, 1, OL); dot(c, 5.2, -30.3, 1, OL);
    line(c, [-7.6, -32.6, -2, -31.2], OL, 1.2); line(c, [2, -31.2, 7.6, -32.6], OL, 1.2);
    shape(c, el(0, -26.6, 1.7, 1.2), '#2b1622', 0);
    shape(c, rr(-11, -37.4, 22, 3.4, 1.4), '#e63946', 1.4);
    shape(c, c => { c.moveTo(-11, -36.4); c.quadraticCurveTo(-17, -39, -20, -35); c.quadraticCurveTo(-16, -36, -11, -34.4); c.closePath(); }, '#e63946', 1.3);
    shape(c, c => { c.moveTo(-11, -35.4); c.quadraticCurveTo(-16, -33, -18, -29); c.quadraticCurveTo(-14, -32, -11, -34); c.closePath(); }, '#e63946', 1.3);
  },
  /* ---------- v0.9.15: hechizos del gashapón de cartas (icono de cada carta) ---------- */
  sp_bellotas(c) { spBg(c, 'd'); for (const [x, y, r] of [[-6, -32, 6], [2, -35, 7.5], [9, -31, 5.6]]) shape(c, el(x, y, r, r * 0.8), '#f5f3ff', 1.8); shape(c, rr(-11, -33, 25, 6, 3), '#f5f3ff', 0); for (const [x, y] of [[-8, -16], [2, -11], [10, -19]]) { shape(c, el(x, y + 1.5, 3.8, 4.4), '#9a6a33', 1.4); shape(c, el(x, y - 2.2, 4.6, 2.2), '#5b3a1c', 1.4); line(c, [x, y - 4.6, x + 1, y - 6.6], OL, 1.2); } },
  sp_botiquin(c) { spBg(c, 'h'); shape(c, c => { c.moveTo(-5, -33); c.quadraticCurveTo(-5, -38, 0, -38); c.quadraticCurveTo(5, -38, 5, -33); }, null, 2.6); line(c, [-5, -33, -5, -30], OL, 2.6); line(c, [5, -33, 5, -30], OL, 2.6); shape(c, rr(-15, -31, 30, 21, 4), '#fff6ea', 2.2); shape(c, poly(-2.6, -28, 2.6, -28, 2.6, -23, 7.6, -23, 7.6, -18, 2.6, -18, 2.6, -13, -2.6, -13, -2.6, -18, -7.6, -18, -7.6, -23, -2.6, -23), '#2f9e3a', 1.4); shape(c, c => { c.moveTo(9, -31); c.quadraticCurveTo(17, -38, 18, -30); c.quadraticCurveTo(14, -29, 9, -31); c.closePath(); }, '#7be04a', 1.3); },
  sp_pulgas(c) { spBg(c, 'c'); for (const [x, y, s] of [[-5, -20, 1], [8, -30, 0.7]]) { c.save(); c.translate(x, y); c.scale(s, s); for (const a of [-1, 0, 1]) { line(c, [a * 3, 4, a * 7 - 2, 11], OL, 1.6); } shape(c, el(0, 0, 8, 6.4), '#8b5530', 2); shape(c, el(-6, -5, 4.6, 4), '#a86b3c', 1.8); shape(c, el(-7.4, -6, 1.6, 1.8), '#fff', 0.8); dot(c, -7.6, -5.8, 0.8, OL); line(c, [-9, -8, -12, -13], OL, 1.2); line(c, [-7, -9, -8, -14], OL, 1.2); c.restore(); } line(c, [-14, -34, -10, -38], '#fff6ea', 1.6); line(c, [-16, -29, -11, -30], '#fff6ea', 1.6); },
  squirrel(c) {
    shape(c, c => { c.moveTo(3, -8); c.bezierCurveTo(20, -6, 27, -24, 19, -36); c.bezierCurveTo(13, -45, 1, -44, 1, -36); c.bezierCurveTo(1, -30, 8, -29, 11, -31); c.bezierCurveTo(14, -24, 11, -15, 1, -15); c.closePath(); }, '#c45a22');
    c.beginPath(); c.moveTo(8, -12); c.bezierCurveTo(19, -13, 21, -27, 15, -35); c.strokeStyle = '#f0a065'; c.lineWidth = 2.6; c.stroke();
    shape(c, el(0, -9, 9.5, 9), '#b14d1c');
    shape(c, el(0, -7.5, 5.6, 6), '#f6d7a7', 0);
    shape(c, el(0, -10.5, 3.4, 3.6), '#9a6a33', 1.5);
    shape(c, el(0, -13.4, 4, 1.9), '#5b3a1c', 1.5);
    shape(c, el(-4.6, -10.5, 2.4, 2.1), '#b14d1c', 1.4);
    shape(c, el(4.6, -10.5, 2.4, 2.1), '#b14d1c', 1.4);
    shape(c, poly(-8, -25, -9.5, -35.5, -2.5, -29), '#b14d1c', 2);
    shape(c, poly(8, -25, 9.5, -35.5, 2.5, -29), '#b14d1c', 2);
    shape(c, poly(-7.4, -27.2, -8.3, -32.6, -4.4, -28.9), '#ff9bb0', 0);
    shape(c, poly(7.4, -27.2, 8.3, -32.6, 4.4, -28.9), '#ff9bb0', 0);
    shape(c, el(0, -21.5, 10, 9.2), '#b14d1c');
    shape(c, el(0, -17.8, 6.2, 4.3), '#f6d7a7', 0);
    shape(c, el(-3.9, -23, 4.1, 4.3), '#fff', 1.5);
    shape(c, el(4.3, -23.6, 3.1, 3.3), '#fff', 1.5);
    dot(c, -2.6, -22.1, 1.7, OL); dot(c, 5.2, -24.7, 1.15, OL); dot(c, -2.1, -22.7, 0.55, '#fff');
    shape(c, el(0, -19.4, 1.8, 1.25), '#3a1a12', 0);
    shape(c, rr(-1.9, -17.9, 3.8, 3.6, 0.9), '#fff', 1.1);
    line(c, [0, -17.9, 0, -14.4], OL, 0.8);
    shape(c, el(-7.2, -18.6, 2.1, 1.2), 'rgba(255,110,140,.5)', 0);
    shape(c, el(7.2, -18.6, 2.1, 1.2), 'rgba(255,110,140,.5)', 0);
  },
  fox(c) {
    shape(c, c => { c.moveTo(-3, -6); c.bezierCurveTo(-20, -4, -28, -18, -22, -32); c.bezierCurveTo(-18, -40, -9, -38, -10, -30); c.bezierCurveTo(-11, -22, -6, -16, -2, -14); c.closePath(); }, '#e8702a');
    shape(c, c => { c.moveTo(-22, -32); c.bezierCurveTo(-18, -40, -9, -38, -10, -30); c.bezierCurveTo(-14, -28.5, -19, -28.5, -22, -32); c.closePath(); }, '#fff4e6', 1.5);
    shape(c, el(0, -10, 10, 10), '#e8702a');
    shape(c, el(0, -8.5, 6, 7), '#fff4e6', 0);
    shape(c, el(-7, -11.5, 2.6, 3.4, 0.35), '#c9561c', 1.4);
    shape(c, el(7, -11.5, 2.6, 3.4, -0.35), '#c9561c', 1.4);
    shape(c, poly(-10, -29, -12.5, -45, -2, -35), '#e8702a', 2);
    shape(c, poly(10, -29, 12.5, -45, 2, -35), '#e8702a', 2);
    shape(c, poly(-11.4, -40.2, -12.5, -45, -8.4, -41.6), '#2b1622', 0);
    shape(c, poly(11.4, -40.2, 12.5, -45, 8.4, -41.6), '#2b1622', 0);
    shape(c, c => { c.moveTo(-12, -27); c.quadraticCurveTo(-13, -38, 0, -38.5); c.quadraticCurveTo(13, -38, 12, -27); c.lineTo(15.5, -21); c.lineTo(9, -20.5); c.quadraticCurveTo(0, -15, -9, -20.5); c.lineTo(-15.5, -21); c.closePath(); }, '#e8702a');
    shape(c, c => { c.moveTo(-8.5, -21.5); c.quadraticCurveTo(0, -30, 8.5, -21.5); c.quadraticCurveTo(0, -16.2, -8.5, -21.5); c.closePath(); }, '#fff4e6', 0);
    shape(c, poly(11, -29.5, 19.5, -33.5, 18, -27.8), '#6a22a8', 1.4);
    shape(c, poly(11, -27.6, 19, -25, 15.8, -22.8), '#6a22a8', 1.4);
    shape(c, rr(-12.6, -31.6, 25.2, 6.6, 3.2), '#7b2cbf', 1.8);
    shape(c, el(-5, -28.3, 3, 1.7), '#fff', 0); shape(c, el(5, -28.3, 3, 1.7), '#fff', 0);
    dot(c, -4, -28.1, 1.2, OL); dot(c, 6, -28.1, 1.2, OL);
    line(c, [-8, -29.5, -2, -29.7], OL, 1.3); line(c, [2, -29.7, 8, -29.5], OL, 1.3);
    shape(c, el(0, -23.6, 1.9, 1.35), '#2b1622', 0);
    c.beginPath(); c.moveTo(-3, -20.6); c.quadraticCurveTo(1, -18.8, 4.2, -21.8); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
  },
  bunny(c) {
    shape(c, c => { c.moveTo(-12, -30); c.lineTo(12, -30); c.lineTo(20, -3); c.quadraticCurveTo(0, 1.5, -20, -3); c.closePath(); }, '#ff7a1a');
    c.save(); c.translate(15, -19); c.rotate(0.5);
    shape(c, c => { c.moveTo(-1, -27); c.quadraticCurveTo(-8, -39, -3, -41); c.quadraticCurveTo(0, -33, 1, -28); c.closePath(); }, '#5cc23a', 1.5);
    shape(c, c => { c.moveTo(1, -27); c.quadraticCurveTo(7, -37, 3, -40); c.quadraticCurveTo(-1, -33, -1, -28); c.closePath(); }, '#47a82f', 1.5);
    shape(c, c => { c.moveTo(-6.5, -26); c.quadraticCurveTo(0, -30, 6.5, -26); c.lineTo(1.3, 2); c.quadraticCurveTo(0, 4, -1.3, 2); c.closePath(); }, '#ff8a1f');
    line(c, [-4.5, -18, -1, -17.2], '#c45a12', 1.2); line(c, [1, -11, 3.4, -11.6], '#c45a12', 1.2); line(c, [-3, -5, -0.6, -4.6], '#c45a12', 1.2);
    c.restore();
    shape(c, el(0, -14, 13.5, 13), '#f7f3ff');
    shape(c, el(0, -12, 8, 8.5), '#ffe0ee', 0);
    shape(c, el(-12, -16, 3.4, 4.6, 0.5), '#f7f3ff', 1.8);
    shape(c, el(13, -18.5, 3.8, 4.6, -0.5), '#f7f3ff', 1.8);
    shape(c, el(-6.5, -57, 4.8, 13, -0.12), '#f7f3ff');
    shape(c, el(-6.6, -56, 2.2, 9, -0.12), '#ffb3cf', 0);
    shape(c, el(7.2, -51.5, 4.6, 8, 0.25), '#f7f3ff');
    shape(c, el(14.6, -59.5, 4.2, 8, 1.15), '#f7f3ff');
    shape(c, el(14.6, -59.5, 1.8, 5.2, 1.15), '#ffb3cf', 0);
    shape(c, el(7.2, -51.5, 2, 5, 0.25), '#ffb3cf', 0);
    shape(c, el(0, -35, 14.5, 13.5), '#f7f3ff');
    c.save(); c.translate(-2, -48); c.rotate(-0.22);
    shape(c, poly(-7, 1, -7, -5, -3.5, -2, 0, -7, 3.5, -2, 7, -5, 7, 1), '#ffcb3d', 1.6);
    dot(c, 0, -1, 1.1, '#ff4b5c');
    c.restore();
    shape(c, el(-6, -36, 5, 5.2), '#fff', 1.6);
    c.beginPath(); for (let a = 0; a < 4.2 * Math.PI; a += 0.25) { const q = 0.33 * a; c.lineTo(-6 + Math.cos(a) * q, -36 + Math.sin(a) * q); } c.strokeStyle = '#8a2bff'; c.lineWidth = 1.2; c.stroke();
    shape(c, el(6.5, -37, 5.8, 6.2), '#fff', 1.6);
    dot(c, 7.8, -36.2, 1.6, OL);
    shape(c, c => { c.moveTo(-7.5, -29); c.quadraticCurveTo(0, -20.5, 7.5, -29); c.quadraticCurveTo(0, -26.8, -7.5, -29); c.closePath(); }, '#5a1530', 1.5);
    shape(c, rr(-2.7, -28.4, 2.5, 3.2, 0.6), '#fff', 1);
    shape(c, rr(0.2, -28.4, 2.5, 3.2, 0.6), '#fff', 1);
    shape(c, poly(-1.6, -31.6, 1.6, -31.6, 0, -30), '#ff7aa8', 1);
    shape(c, el(-10, -29.5, 2.4, 1.4), 'rgba(255,110,160,.5)', 0);
    shape(c, el(10.5, -30, 2.4, 1.4), 'rgba(255,110,160,.5)', 0);
  },
  beaver(c) {
    shape(c, el(-12, -5, 9, 4.6, -0.35), '#6b4a2e');
    c.save(); c.beginPath(); c.ellipse(-12, -5, 9, 4.6, -0.35, 0, Math.PI * 2); c.clip();
    c.strokeStyle = '#4e3420'; c.lineWidth = 0.8; c.beginPath();
    for (let i = -3; i <= 3; i++) { c.moveTo(-18 + i * 3, -11); c.lineTo(-8 + i * 3, 1); c.moveTo(-18 + i * 3, 1); c.lineTo(-8 + i * 3, -11); }
    c.stroke(); c.restore();
    shape(c, el(0, -10, 10, 10), '#8a5a33');
    shape(c, el(0, -8, 6, 6.5), '#c79a6b', 0);
    for (const dx of [-3.6, 0, 3.6]) shape(c, rr(dx - 1.7, -18, 3.4, 11, 1), '#e2463b', 1.2);
    shape(c, rr(-6, -14, 12, 2.4, 0.8), '#f1e3c6', 1);
    c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(0.5, -21, 3, -22.5); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, el(-8.5, -11.5, 2.6, 2.4), '#8a5a33', 1.4); shape(c, el(8.5, -11.5, 2.6, 2.4), '#8a5a33', 1.4);
    shape(c, el(-7, -31, 2.8, 2.8), '#8a5a33', 1.6); shape(c, el(7, -31, 2.8, 2.8), '#8a5a33', 1.6);
    shape(c, el(0, -25, 9.2, 8.6), '#8a5a33');
    shape(c, el(0, -21.5, 5.8, 3.9), '#c79a6b', 0);
    shape(c, el(-3.6, -26.6, 2.7, 2.9), '#fff', 1.3); shape(c, el(3.6, -26.6, 2.7, 2.9), '#fff', 1.3);
    dot(c, -3.2, -26.2, 1.2, OL); dot(c, 4, -26.2, 1.2, OL);
    shape(c, el(0, -23.4, 2.1, 1.4), '#3a1a12', 0);
    shape(c, rr(-2.7, -21, 5.4, 5.2, 1), '#fff7d6', 1.2); line(c, [0, -21, 0, -15.8], OL, 0.8);
    shape(c, c => { c.moveTo(-8.6, -30.5); c.quadraticCurveTo(-8.6, -38.6, 0, -39); c.quadraticCurveTo(8.6, -38.6, 8.6, -30.5); c.closePath(); }, '#ffcb3d', 1.8);
    line(c, [0, -38.4, 0, -31.6], '#f2a81f', 1.8);
    shape(c, rr(-11, -31.6, 22, 2.8, 1.2), '#f2a81f', 1.4);
  },
  meercat(c) {
    shape(c, c => { c.moveTo(-3, -25); c.quadraticCurveTo(-17, -36, -21, -22); c.quadraticCurveTo(-15, -23, -13, -17); c.quadraticCurveTo(-9, -21, -3, -19); c.closePath(); }, '#ffffff', 1.6);
    shape(c, c => { c.moveTo(3, -25); c.quadraticCurveTo(17, -36, 21, -22); c.quadraticCurveTo(15, -23, 13, -17); c.quadraticCurveTo(9, -21, 3, -19); c.closePath(); }, '#ffffff', 1.6);
    line(c, [-15, -28, -11, -22.5], '#d6def0', 1); line(c, [15, -28, 11, -22.5], '#d6def0', 1);
    c.beginPath(); c.moveTo(4, -3); c.quadraticCurveTo(12, -2, 13, -9); c.strokeStyle = OL; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = '#c99d66'; c.lineWidth = 2.4; c.stroke();
    line(c, [10, -2, 12.5, -34], OL, 3.6); line(c, [10, -2, 12.5, -34], '#ffcb3d', 1.8);
    shape(c, el(12.8, -36.5, 3.4, 3.4), '#7be04a', 1.4);
    line(c, [11.3, -36.5, 14.3, -36.5], '#fff', 1); line(c, [12.8, -38, 12.8, -35], '#fff', 1);
    shape(c, el(0, -11.5, 7.4, 11.5), '#d9b07a');
    shape(c, el(0, -10.5, 4.4, 8.4), '#f3dcb2', 0);
    c.fillStyle = '#ff4b5c'; c.fillRect(-0.9, -14, 1.8, 5.6); c.fillRect(-2.8, -12.1, 5.6, 1.8);
    shape(c, el(-6, -17, 2.2, 4, 0.3), '#d9b07a', 1.3); shape(c, el(9.6, -17, 2.4, 2.6), '#d9b07a', 1.3);
    shape(c, el(-6.8, -30.5, 2, 2.4), '#5b3a26', 1.2); shape(c, el(6.8, -30.5, 2, 2.4), '#5b3a26', 1.2);
    shape(c, el(0, -28.5, 7.6, 7.2), '#d9b07a');
    shape(c, el(0, -24.6, 4.2, 3), '#ecca95', 0);
    shape(c, el(-3.3, -29.2, 2.6, 2.2, -0.35), '#5b3a26', 0); shape(c, el(3.3, -29.2, 2.6, 2.2, 0.35), '#5b3a26', 0);
    dot(c, -3.1, -29.2, 1.25, '#fff'); dot(c, 3.1, -29.2, 1.25, '#fff'); dot(c, -2.9, -29, 0.6, OL); dot(c, 3.3, -29, 0.6, OL);
    shape(c, el(0, -25.2, 1.6, 1.1), '#2b1622', 0);
    c.beginPath(); c.arc(0, -23.4, 1.6, 0.3, Math.PI - 0.3); c.strokeStyle = OL; c.lineWidth = 0.9; c.stroke();
    shape(c, rr(-4.6, -37.6, 9.2, 4.2, 1.2), '#ffffff', 1.4);
    c.fillStyle = '#ff4b5c'; c.fillRect(-0.7, -37, 1.4, 3); c.fillRect(-1.5, -36.2, 3, 1.4);
    c.beginPath(); c.ellipse(0, -42, 6.5, 1.9, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.6; c.stroke();
  },
  junkcoon(c) {
    const tail = c => { c.moveTo(4, -7); c.bezierCurveTo(16, -5, 25, -14, 22, -27); c.bezierCurveTo(20, -32, 14, -31, 14.5, -26); c.bezierCurveTo(16, -19, 11, -13, 3, -13.5); c.closePath(); };
    shape(c, tail, '#8d8f99', 0);
    c.save(); c.beginPath(); tail(c); c.clip(); c.strokeStyle = '#3b3d47'; c.lineWidth = 2.6;
    for (const [a, b, x2, y2] of [[9, -15, 15, -6], [15, -18, 23, -14], [16, -23, 24, -22], [14, -28, 22, -31]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(x2, y2); c.stroke(); }
    c.restore(); shape(c, tail, null, 2.2);
    shape(c, el(0, -10.5, 10.5, 10), '#8d8f99');
    shape(c, el(0, -9, 6.4, 6.8), '#c9cbd3', 0);
    shape(c, c => { c.moveTo(-15, -6); c.quadraticCurveTo(-19, -14, -13, -19); c.lineTo(-11, -21); c.lineTo(-9, -19); c.quadraticCurveTo(-4, -14, -8, -6); c.quadraticCurveTo(-11.5, -4, -15, -6); c.closePath(); }, '#2a2e3a');
    line(c, [-12.8, -20.3, -9.8, -20.3], '#ffcb3d', 1.8);
    c.beginPath(); c.moveTo(-11, -21.5); c.quadraticCurveTo(-12, -25, -9, -26.5); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
    shape(c, el(-12.4, -12.5, 1.6, 2.6, 0.3), 'rgba(255,255,255,.3)', 0);
    shape(c, el(-8.6, -11.5, 2.6, 2.6), '#8d8f99', 1.3); shape(c, el(9.5, -12, 2.6, 2.6), '#8d8f99', 1.3);
    shape(c, poly(-10, -31, -9, -39, -3.5, -34), '#8d8f99', 1.8); shape(c, poly(10, -31, 9, -39, 3.5, -34), '#8d8f99', 1.8);
    shape(c, poly(-8.8, -32.5, -8.4, -36.6, -5.6, -34), '#ff9bb0', 0); shape(c, poly(8.8, -32.5, 8.4, -36.6, 5.6, -34), '#ff9bb0', 0);
    shape(c, el(0, -27, 11, 9.4), '#8d8f99');
    shape(c, el(0, -23.4, 7.2, 5), '#eceef2', 0);
    shape(c, c => { c.moveTo(-11, -29); c.quadraticCurveTo(-6, -33.5, 0, -29.6); c.quadraticCurveTo(6, -33.5, 11, -29); c.quadraticCurveTo(6, -24.6, 0, -27); c.quadraticCurveTo(-6, -24.6, -11, -29); c.closePath(); }, '#2b2d3a', 0);
    shape(c, el(-4.6, -29.2, 2.5, 2.5), '#fff', 1); shape(c, el(4.6, -29.4, 2.9, 3.1), '#fff', 1);
    dot(c, -4, -29, 1.1, OL); dot(c, 5.5, -30, 1.2, OL);
    shape(c, el(0, -24.6, 1.9, 1.3), '#2b1622', 0);
    shape(c, c => { c.moveTo(-5, -21.6); c.quadraticCurveTo(0, -17.4, 5.5, -22.4); c.quadraticCurveTo(0, -20.2, -5, -21.6); c.closePath(); }, '#5a1530', 1.1);
    c.fillStyle = '#fff'; c.fillRect(-1.8, -21.2, 1.6, 1.4); c.fillRect(1.2, -21.4, 1.6, 1.4);
    line(c, [-10.5, -33.6, 10.5, -33.6], '#5b3a26', 1.6);
    shape(c, el(-4, -34, 2.8, 2.6), '#ff9a3c', 1.3); shape(c, el(4, -34, 2.8, 2.6), '#ff9a3c', 1.3);
  },
  mechavaca(c) {
    shape(c, rr(-21, -44, 8, 15, 3), '#b84f86'); shape(c, rr(13, -44, 8, 15, 3), '#b84f86');
    shape(c, poly(-13, -46, -17, -54, -9, -48), '#ff8fc8', 1.6); shape(c, poly(13, -46, 17, -54, 9, -48), '#ff8fc8', 1.6);
    shape(c, rr(-19, -48, 38, 42, 14), '#ff8fc8');
    shape(c, rr(-16, -20, 32, 6, 2), '#ffffff', 1.2);
    shape(c, el(-10, -12, 3.4, 2.4, 0.3), '#2b2d3a', 0); shape(c, el(9, -10, 2.6, 2), '#2b2d3a', 0);
    shape(c, el(-12, -40, 2.2, 3.4, -0.3), 'rgba(255,255,255,.35)', 0);
    shape(c, rr(-28, -36, 10, 17, 4), '#ff8fc8'); shape(c, rr(-27, -21, 8, 5, 1.5), '#3b3d47', 1.4);
    shape(c, rr(18, -36, 10, 17, 4), '#ff8fc8'); shape(c, rr(19, -21, 8, 5, 1.5), '#3b3d47', 1.4);
    shape(c, el(0, -38, 11.5, 8.5), '#9fe3ff', 1.8);
    c.save(); c.beginPath(); c.ellipse(0, -38, 11.5, 8.5, 0, 0, Math.PI * 2); c.clip();
    shape(c, poly(-6, -42, -9.5, -47, -4, -44), '#f3e6cc', 1); shape(c, poly(6, -42, 9.5, -47, 4, -44), '#f3e6cc', 1);
    shape(c, el(0, -37, 7.4, 6.6), '#ffffff', 1.4);
    shape(c, el(-3.8, -39.6, 2.6, 2, 0.4), '#2b2d3a', 0);
    dot(c, -2.6, -37.8, 1.1, OL); dot(c, 2.8, -37.8, 1.1, OL);
    shape(c, el(0, -33.8, 4.6, 2.8), '#ffb3cf', 1.1);
    dot(c, -1.5, -33.8, 0.7, OL); dot(c, 1.5, -33.8, 0.7, OL);
    c.beginPath(); c.arc(0, -37, 8.2, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = '#ff4fa3'; c.lineWidth = 1.6; c.stroke();
    c.restore();
    c.beginPath(); c.ellipse(-5, -41.5, 3, 1.4, -0.4, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill();
  },
  vaca(c) {
    shape(c, el(0, -9, 9, 9), '#ffffff');
    shape(c, el(-4, -11, 3, 2.4, 0.4), '#2b2d3a', 0); shape(c, el(4.5, -6, 2.4, 2), '#2b2d3a', 0);
    shape(c, rr(8, -13.4, 7.4, 3.4, 1), '#ff4fa3', 1.2);
    shape(c, el(8.6, -11, 2.4, 2.4), '#ffffff', 1.3); shape(c, el(-8.6, -11, 2.4, 2.4), '#ffffff', 1.3);
    shape(c, poly(-5, -27, -8, -33, -2.4, -29), '#f3e6cc', 1.3); shape(c, poly(5, -27, 8, -33, 2.4, -29), '#f3e6cc', 1.3);
    shape(c, el(-10, -24, 3.4, 1.8, 0.3), '#ffffff', 1.3); shape(c, el(10, -24, 3.4, 1.8, -0.3), '#ffffff', 1.3);
    shape(c, el(0, -22, 8.6, 8), '#ffffff');
    shape(c, el(-3.4, -25, 2.8, 2.2, 0.4), '#2b2d3a', 0);
    dot(c, -2.8, -23, 1.2, OL); dot(c, 3, -23, 1.2, OL);
    shape(c, el(0, -18.2, 5.6, 3.4), '#ffb3cf', 1.2); dot(c, -1.8, -18.2, 0.8, OL); dot(c, 1.8, -18.2, 0.8, OL);
    c.beginPath(); c.arc(0, -22, 9.6, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ff4fa3'; c.lineWidth = 1.6; c.stroke();
    shape(c, el(-9.2, -21, 1.8, 2.8), '#ff4fa3', 1.2); shape(c, el(9.2, -21, 1.8, 2.8), '#ff4fa3', 1.2);
  },
  p_tower(c) {
    shape(c, c => { c.moveTo(-20, -52); c.lineTo(-20, -2); c.quadraticCurveTo(0, 7, 20, -2); c.lineTo(20, -52); c.closePath(); }, '#8b5530');
    c.strokeStyle = '#6c3f22'; c.lineWidth = 1.6;
    for (const lx of [-13, -6, 1, 8, 15]) { c.beginPath(); c.moveTo(lx, -50); c.quadraticCurveTo(lx + 1.5, -26, lx, -2 + Math.abs(lx) * -0.12); c.stroke(); }
    shape(c, el(-14, -3, 7, 4), '#5aa83a', 1.4); shape(c, el(12, -2, 8, 4), '#5aa83a', 1.4); shape(c, el(-2, 0, 6, 3), '#6cc048', 1.2);
    shape(c, el(0, -52, 22, 8), '#d39a5f');
    c.strokeStyle = '#a8723f'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -52, 15, 5.4, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(0, -52, 8, 2.9, 0, 0, Math.PI * 2); c.stroke();
    c.lineCap = 'round';
    line(c, [0, -54, 0, -64], OL, 5); line(c, [0, -64, -6.5, -72], OL, 5); line(c, [0, -64, 6.5, -72], OL, 5);
    line(c, [0, -54, 0, -64], '#a0683a', 2.8); line(c, [0, -64, -6.5, -72], '#a0683a', 2.8); line(c, [0, -64, 6.5, -72], '#a0683a', 2.8);
    c.beginPath(); c.moveTo(-6.5, -72); c.quadraticCurveTo(0, -65, 6.5, -72); c.strokeStyle = '#ff4b5c'; c.lineWidth = 1.5; c.stroke();
    shape(c, el(0, -67.5, 2.6, 2.6), '#9a6a33', 1.2);
    line(c, [15, -54, 15, -85], OL, 3.4); line(c, [15, -54, 15, -85], '#e8d2b0', 1.6);
    shape(c, poly(15, -85, 29, -80.5, 15, -75), '#ff7a1a', 1.6);
  },
  p_base(c) {
    shape(c, el(-40, -6, 12, 7, 0.3), '#6e4226'); shape(c, el(40, -6, 12, 7, -0.3), '#6e4226');
    shape(c, el(-20, 1, 10, 5), '#6e4226'); shape(c, el(22, 1, 10, 5), '#6e4226');
    shape(c, c => { c.moveTo(-44, -66); c.lineTo(-46, -6); c.quadraticCurveTo(0, 10, 46, -6); c.lineTo(44, -66); c.closePath(); }, '#7d4a28');
    c.strokeStyle = '#5e351c'; c.lineWidth = 1.8;
    for (const lx of [-38, -30, -20, 20, 31, 39]) { c.beginPath(); c.moveTo(lx, -62); c.quadraticCurveTo(lx + 2, -34, lx, -6); c.stroke(); }
    shape(c, el(0, -66, 45, 13), '#d7a066');
    c.strokeStyle = '#a6703c'; c.lineWidth = 1.2; for (const q of [34, 22, 10]) { c.beginPath(); c.ellipse(0, -66, q, q * 0.29, 0, 0, Math.PI * 2); c.stroke(); }
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1); shape(c, el(Math.cos(a) * -42, -66 + Math.sin(a) * 11, 6, 3.6), '#5aa83a', 1.2); }
    shape(c, c => { c.moveTo(-15, -3); c.lineTo(-15, -24); c.arc(0, -24, 15, Math.PI, 0); c.lineTo(15, -3); c.quadraticCurveTo(0, 1, -15, -3); c.closePath(); }, '#d7a066');
    shape(c, c => { c.moveTo(-10.5, -2.5); c.lineTo(-10.5, -24); c.arc(0, -24, 10.5, Math.PI, 0); c.lineTo(10.5, -2.5); c.closePath(); }, '#3a1d10', 1.4);
    dot(c, 6, -13, 1.6, '#ffcb3d');
    for (const wx of [-28, 28]) { shape(c, el(wx, -40, 7.5, 7.5), '#ffd36b'); line(c, [wx - 7, -40, wx + 7, -40], OL, 1.4); line(c, [wx, -47, wx, -33], OL, 1.4); }
    line(c, [30, -66, 30, -106], OL, 3.6); line(c, [30, -66, 30, -106], '#e8d2b0', 1.8);
    shape(c, c => { c.moveTo(30, -106); c.lineTo(54, -100); c.lineTo(47, -93); c.lineTo(54, -86); c.lineTo(30, -84); c.closePath(); }, '#ff7a1a');
    shape(c, el(37.5, -96, 2, 5, -0.2), '#fff', 1.1); shape(c, el(42.5, -96, 2, 5, 0.2), '#fff', 1.1);
  },
  p_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#6e4226');
    shape(c, c => { c.moveTo(-18, -4); c.lineTo(-18, -14); c.lineTo(-12, -18); c.lineTo(-7, -12); c.lineTo(-2, -20); c.lineTo(4, -13); c.lineTo(9, -17); c.lineTo(18, -10); c.lineTo(18, -4); c.quadraticCurveTo(0, 4, -18, -4); c.closePath(); }, '#8b5530');
    shape(c, rr(-26, -8, 16, 6, 3), '#a0683a', 1.6); shape(c, el(-26, -5, 2.4, 3), '#d39a5f', 1.2);
    shape(c, rr(9, -6, 18, 6, 3), '#a0683a', 1.6); shape(c, el(27, -3, 2.4, 3), '#d39a5f', 1.2);
    shape(c, poly(-4, 4, 10, 1, 4, 7), '#ff7a1a', 1.4);
  },
});

;
// Fans Of · Arte: los dibujos de Microblizz (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  // v0.9.15: retratos del CEO de Microblizz y del Presidente de Phony (Modo Jefe)
  ceo(c) {
    shape(c, rr(-9, -19, 7.5, 18, 2.4), '#2b2d3a', 1.6); shape(c, rr(1.5, -19, 7.5, 18, 2.4), '#2b2d3a', 1.6);
    shape(c, el(-5.6, -1.4, 6, 2.6), '#111827', 1.4); shape(c, el(5.6, -1.4, 6, 2.6), '#111827', 1.4);
    shape(c, el(0, -30, 15.5, 15), '#5b6170', 2);
    shape(c, poly(-6, -44, 6, -44, 0, -31), '#fff6ea', 1.4);
    shape(c, poly(-1.8, -42, 1.8, -42, 3, -29, 0, -24, -3, -29), '#e63946', 1.3);
    shape(c, rr(-19, -38, 6.5, 15, 3), '#5b6170', 1.6); shape(c, el(-15.8, -22, 3.4, 3.4), '#f2c7a5', 1.3);
    shape(c, rr(11, -36, 6.5, 13, 3), '#5b6170', 1.6);
    shape(c, rr(9, -24, 17, 13, 2.6), '#7a4d1c', 1.8); line(c, [14, -24, 14, -27, 21, -27, 21, -24], OL, 1.5); otxt(c, '$', 17.5, -17.4, 9, '#9ef07a');
    shape(c, el(0, -52, 10.5, 10.5), '#f2c7a5', 2);
    shape(c, c2 => { c2.moveTo(-10.5, -53); c2.quadraticCurveTo(-9, -65, 2, -63.5); c2.quadraticCurveTo(11, -62, 10.5, -53); c2.quadraticCurveTo(5, -58, -10.5, -53); c2.closePath(); }, '#3b2a1a', 1.6);
    shape(c, rr(-8.6, -55.5, 7.4, 4.6, 1.6), '#111827', 1.1); shape(c, rr(1.2, -55.5, 7.4, 4.6, 1.6), '#111827', 1.1); line(c, [-1.2, -53.6, 1.2, -53.6], '#111827', 1.3);
    line(c, [-4.4, -46.6, 0, -44.6, 4.4, -46.6], OL, 1.5);
  },
  sp_despido(c) { spBg(c, 'd'); for (const [x, y, rot] of [[-6, -16, -0.3], [6, -28, 0.25]]) { c.save(); c.translate(x, y); c.rotate(rot); shape(c, rr(-11, -7, 22, 14, 1.6), '#fff6ea', 1.8); line(c, [-11, -7, 0, 1, 11, -7], OL, 1.4); shape(c, el(0, 1, 3, 3), '#e63946', 1); c.restore(); } otxt(c, 'FUERA', 0, -40, 7.4, '#fff6ea'); },
  becario(c) {
    shape(c, el(-11.5, -11, 2.7, 2.7), '#aab4c4', 1.4);
    shape(c, rr(-10.5, -25, 21, 22, 4), '#aab4c4');
    shape(c, rr(-8.5, -24, 17, 3.2, 1.4), '#d7dee9', 0);
    shape(c, rr(-7.6, -21, 15.2, 9.4, 2.6), '#1b4fc4', 1.6);
    line(c, [-5.2, -16.8, -2, -16.8], '#e8f1ff', 1.5); line(c, [2, -16.8, 5.2, -16.8], '#e8f1ff', 1.5);
    c.beginPath(); c.arc(-3.6, -15.6, 1.6, 0.2, Math.PI - 0.2); c.moveTo(5.2, -15.1); c.arc(3.6, -15.6, 1.6, 0.2, Math.PI - 0.2); c.strokeStyle = 'rgba(232,241,255,.6)'; c.lineWidth = 0.9; c.stroke();
    line(c, [-1.4, -13.4, 1.4, -13.4], '#e8f1ff', 1);
    shape(c, c => { c.moveTo(9.3, -23.5); c.quadraticCurveTo(11.8, -20, 9.3, -19); c.quadraticCurveTo(7, -20, 9.3, -23.5); c.closePath(); }, '#8fd3ff', 1);
    line(c, [0, -25, 0, -31], OL, 1.6); shape(c, el(0, -32.2, 2.3, 2.3), '#ff4b5c', 1.4);
    c.beginPath(); c.moveTo(-5.5, -12); c.lineTo(0, -7.6); c.lineTo(5.5, -12); c.strokeStyle = '#ff4b5c'; c.lineWidth = 1.3; c.stroke();
    shape(c, rr(-3.4, -8.2, 6.8, 5.4, 1), '#fff', 1.1);
    c.fillStyle = '#2e8bff'; c.fillRect(-2.8, -7.6, 5.6, 1.5);
    shape(c, el(11.6, -10.5, 2.7, 2.7), '#aab4c4', 1.4);
    shape(c, rr(10.5, -17.5, 6.4, 7, 1.3), '#fff', 1.4);
    c.beginPath(); c.arc(17.2, -14, 1.9, -1.3, 1.3); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.moveTo(12.6, -19.5); c.quadraticCurveTo(11.2, -21.5, 12.8, -23.2); c.moveTo(15, -19.5); c.quadraticCurveTo(13.6, -21.5, 15.2, -23.2); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1; c.stroke();
  },
  starbot(c) {
    shape(c, rr(-5, -10, 10, 4.5, 1.6), '#2a3858', 1.4);
    shape(c, el(0, -17.5, 10, 9.5), '#34466e');
    shape(c, c => starPath(c, 0, -16, 3.6, 1.6), '#c8b65a', 1);
    shape(c, el(-11, -23.5, 6.6, 4.7, -0.25), '#4d6496');
    shape(c, el(11, -23.5, 6.6, 4.7, 0.25), '#4d6496');
    c.strokeStyle = 'rgba(235,240,250,.8)'; c.lineWidth = 0.6; c.beginPath();
    for (let i = 0; i < 5; i++) { const a = -0.1 + i * 0.32; c.moveTo(-17, -27); c.lineTo(-17 + Math.cos(a) * 9, -27 + Math.sin(a) * 9); }
    for (const rad of [4, 7]) { for (let i = 0; i < 5; i++) { const a = -0.1 + i * 0.32; const px = -17 + Math.cos(a) * rad, py = -27 + Math.sin(a) * rad; i ? c.lineTo(px, py) : c.moveTo(px, py); } }
    c.stroke();
    shape(c, rr(11, -20, 10.5, 6.2, 2), '#2a3858', 1.6);
    shape(c, el(21.3, -16.9, 1.7, 3), '#33e0ff', 1.1);
    shape(c, el(0, -31, 8.6, 8.2), '#4d6496');
    shape(c, el(0, -31, 6.6, 3.5), '#33e0ff', 1.4);
    c.beginPath(); c.ellipse(-2.4, -32.2, 2, 0.9, -0.2, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
    line(c, [4, -38.5, 6.5, -43], OL, 1.4); dot(c, 6.6, -43.6, 1.8, '#ffcb3d');
  },
  fallen(c) {
    shape(c, c => { c.moveTo(1, -50); c.bezierCurveTo(-9, -59, -23, -52, -21, -34); c.bezierCurveTo(-18, -41, -11, -46, -3, -45); c.closePath(); }, '#c94a4a');
    shape(c, poly(15.5, -19, 15.5, -34, 17, -36.5, 18, -33.5, 19.5, -36, 19.5, -19), '#d6dceb', 1.4);
    shape(c, rr(12.5, -20, 10, 3.2, 1.2), '#6b4a2e', 1.4);
    shape(c, el(0, -17, 15, 14.5), '#8d9cc0');
    shape(c, el(-6, -21, 5, 4, -0.3), 'rgba(255,255,255,.25)', 0);
    shape(c, rr(-13, -11, 26, 4.2, 1.6), '#5b6787', 1.4);
    shape(c, el(0, -39, 12.5, 12), '#aeb9d6');
    line(c, [0, -51, 0, -43], OL, 1.4);
    shape(c, rr(-8.2, -41.4, 16.4, 4, 1.6), '#2a1020', 1.4);
    c.fillStyle = '#ff3b3b'; c.fillRect(-6.6, -40.4, 13.2, 2);
    line(c, [4, -30, 5.5, -27.2], OL, 1); line(c, [13, -30, 11.5, -27.2], OL, 1);
    shape(c, rr(2.5, -27.2, 13, 8, 1.2), '#ffcb3d', 0);
    c.save(); c.beginPath(); rrPath(c, 2.5, -27.2, 13, 8, 1.2); c.clip(); c.strokeStyle = OL; c.lineWidth = 1.6;
    for (let i = -2; i < 6; i++) { c.beginPath(); c.moveTo(2.5 + i * 4, -19); c.lineTo(2.5 + i * 4 + 8, -27.5); c.stroke(); }
    c.restore();
    shape(c, rr(2.5, -27.2, 13, 8, 1.2), null, 1.4);
    shape(c, c => { c.moveTo(-19, -29); c.lineTo(-2, -29); c.lineTo(-2, -14.5); c.quadraticCurveTo(-4, -4, -10.5, -1); c.quadraticCurveTo(-17, -4, -19, -14.5); c.closePath(); }, '#c9cfe0');
    shape(c, c => starPath(c, -10.5, -17, 5, 2.2), 'rgba(120,130,160,.55)', 0);
    c.beginPath(); c.moveTo(-6, -29); c.lineTo(-8.5, -23); c.lineTo(-5.5, -19); c.lineTo(-9, -12); c.lineTo(-7, -7); c.strokeStyle = '#3e4459'; c.lineWidth = 1.2; c.stroke();
  },
  e_tower(c) {
    shape(c, c => { c.moveTo(-23, -7); c.lineTo(23, -7); c.lineTo(23, -1); c.quadraticCurveTo(0, 6, -23, -1); c.closePath(); }, '#4b556b');
    shape(c, rr(-18, -66, 36, 62, 3), '#26314d');
    shape(c, poly(-18, -66, -12, -72, 23, -72, 18, -66), '#3c4b72', 1.6);
    shape(c, poly(18, -66, 23, -72, 23, -9, 18, -4), '#1c2440', 1.6);
    const leds = ['#33e0ff', '#7be04a', '#2e8bff'];
    for (let i = 0; i < 6; i++) {
      const y = -61 + i * 9.4;
      shape(c, rr(-14, y, 28, 6.4, 1.2), '#18203a', 1);
      for (let j = 0; j < 3; j++) { c.fillStyle = leds[(i + j) % 3]; c.fillRect(-11.5 + j * 4, y + 2.2, 2.4, 2); }
      c.strokeStyle = 'rgba(160,180,220,.35)'; c.lineWidth = 0.8; c.beginPath(); for (let v = 3; v < 11; v += 2) { c.moveTo(v, y + 1.5); c.lineTo(v, y + 5); } c.stroke();
    }
    shape(c, rr(-8, -15, 16, 6.5, 1.5), '#2e8bff', 1.2);
    line(c, [-4, -11.7, 4, -11.7], '#fff', 1); line(c, [0, -14, 0, -9.4], '#fff', 1);
    line(c, [4, -72, 4, -80], OL, 1.8);
    shape(c, el(4, -84, 9.5, 4.5, -0.4), '#c3cbe0', 1.6);
    shape(c, el(4, -84, 2, 1.2, -0.4), '#7d889e', 0);
    shape(c, el(-8, -75.5, 3.6, 3.6), '#33e0ff', 1.4);
  },
  e_base(c) {
    const g = c.createLinearGradient(0, -80, 0, 0); g.addColorStop(0, '#3a7de0'); g.addColorStop(1, '#1d3f8a');
    shape(c, rr(-52, -80, 104, 80, 4), g);
    shape(c, poly(52, -80, 60, -88, 60, -8, 52, 0), '#16306b', 1.8);
    shape(c, poly(-52, -80, -44, -88, 60, -88, 52, -80), '#5b8fe6', 1.8);
    c.strokeStyle = 'rgba(190,220,255,.35)'; c.lineWidth = 1; c.beginPath();
    for (let x = -39; x <= 40; x += 13) { c.moveTo(x, -77); c.lineTo(x, -38); }
    for (let y = -70; y <= -40; y += 10) { c.moveTo(-50, y); c.lineTo(50, y); }
    c.stroke();
    c.fillStyle = 'rgba(255,240,170,.5)'; for (const [wx, wy] of [[-33, -66], [-7, -56], [19, -66], [32, -46], [-20, -46]]) c.fillRect(wx, wy, 11, 8);
    shape(c, rr(-13, -21, 26, 21, 2), '#0e1a3a', 1.6);
    line(c, [0, -21, 0, 0], '#3a7de0', 1.2);
    shape(c, rr(-43, -36, 86, 13, 3), '#0f1d44', 1.6);
    c.fillStyle = '#e8f1ff'; c.font = '10px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MICROBLIZZ', 0, -29);
    shape(c, rr(-34, -104, 68, 22, 8), '#7d889e');
    shape(c, rr(-7, -100, 14, 10, 2), '#5a6378', 1.2);
    shape(c, rr(-24, -136, 48, 34, 9), '#9aa5ba');
    line(c, [-14, -136, -18, -146], OL, 1.8); dot(c, -18.5, -147, 2.4, '#ff3348');
    line(c, [14, -136, 17, -143], OL, 1.8); dot(c, 17.2, -144, 2, '#c3cbe0');
    shape(c, rr(-14, -111, 28, 7, 2), '#5a6378', 1.4);
    c.strokeStyle = OL; c.lineWidth = 0.9; c.beginPath(); for (let x = -9; x <= 9; x += 4.5) { c.moveTo(x, -110); c.lineTo(x, -105); } c.stroke();
    shape(c, el(-9, -121, 7.5, 7.5), '#2a0d14', 1.6); shape(c, el(-9, -121, 4.5, 4.5), '#ff3348', 0); dot(c, -10.5, -122.5, 1.3, '#ffd0d4');
    shape(c, rr(3, -127, 15, 12, 2), '#f1e3c6', 1.4);
    line(c, [6, -124, 15, -118], '#b89a6e', 1.2); line(c, [15, -124, 6, -118], '#b89a6e', 1.2);
    c.save(); c.translate(0, -93); c.rotate(-0.12);
    c.strokeStyle = '#ff3348'; c.lineWidth = 1.4; c.strokeRect(-21, -5, 42, 10);
    c.fillStyle = '#ff3348'; c.font = '7.5px ' + FONT_D; c.fillText(tr('CANCELADO'), 0, 0.8);
    c.restore();
  },
  e_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#4b556b');
    shape(c, poly(-16, -3, -16, -22, -8, -26, -2, -18, 4, -24, 10, -16, 16, -20, 16, -3), '#26314d');
    shape(c, rr(4, -10, 19, 8, 2), '#3c4b72', 1.6);
    shape(c, el(-18, -4, 8, 3.5, 0.3), '#c3cbe0', 1.4);
    c.fillStyle = '#33e0ff'; c.fillRect(-10, -15, 2.4, 2); c.fillStyle = '#7be04a'; c.fillRect(-5, -12, 2.4, 2);
  },
  /* ---------- bots nuevos de Microblizz ---------- */
  cajabotin(c) {
    shape(c, el(-17.5, -5, 2.6, 2.6), '#ffcb3d', 1.1); shape(c, el(18, -4, 2.6, 2.6), '#ffcb3d', 1.1);
    shape(c, rr(-15, -21, 30, 18, 3), '#2e5bb8');
    c.strokeStyle = '#1d3f8a'; c.lineWidth = 1; c.beginPath(); for (const xx of [-8, 8]) { c.moveTo(xx, -20); c.lineTo(xx, -4); } c.stroke();
    line(c, [-15, -12, 15, -12], '#ffcb3d', 2);
    shape(c, rr(-3.6, -16, 7.2, 8, 1.5), '#ffcb3d', 1.3); txt(c, '?', 0, -11.6, 6.4, '#1d3f8a');
    shape(c, c => { c.moveTo(-14, -21); c.lineTo(14, -21); c.lineTo(13, -26); c.lineTo(-13, -26); c.closePath(); }, '#2a0d14', 0);
    for (let i = -12.5; i < 12; i += 5) { shape(c, poly(i, -21.4, i + 2.5, -24.6, i + 5, -21.4), '#fff', 1); shape(c, poly(i, -26, i + 2.5, -22.8, i + 5, -26), '#fff', 1); }
    shape(c, c => { c.moveTo(-16, -26); c.quadraticCurveTo(-15, -40, 0, -40.5); c.quadraticCurveTo(15, -40, 16, -26); c.closePath(); }, '#3a7de0');
    line(c, [-16, -26.5, 16, -26.5], '#ffcb3d', 2.4);
    shape(c, el(-5.2, -33, 3.2, 3.4), '#fff', 1.2); shape(c, el(5.2, -33, 3.2, 3.4), '#fff', 1.2);
    dot(c, -4.4, -32.6, 1.6, '#ff3348'); dot(c, 6, -32.6, 1.6, '#ff3348');
    line(c, [-8.6, -37.4, -2.6, -35.6], OL, 1.4); line(c, [8.6, -37.4, 2.6, -35.6], OL, 1.4);
  },
  soportebot(c) {
    shape(c, c => { rrPath(c, 10, -46, 17, 10, 3); }, '#fff', 1.4); shape(c, poly(13, -36.5, 12, -33, 16.5, -36.5), '#fff', 1.2);
    txt(c, '¿OFF/ON?', 18.5, -40.8, 3.6, '#1d3f8a');
    line(c, [9, -19, 15, -15], OL, 2.8); line(c, [9, -19, 15, -15], '#aab4c4', 1.4);
    shape(c, c => { c.moveTo(14, -18); c.lineTo(18, -17); c.lineTo(17, -15); c.lineTo(19, -13); c.lineTo(17, -11.4); c.lineTo(15, -14); c.closePath(); }, '#d1d5db', 1.1);
    line(c, [-9, -19, -14, -14], OL, 2.8); line(c, [-9, -19, -14, -14], '#aab4c4', 1.4); shape(c, el(-14.6, -13.4, 2.2, 2.2), '#7be04a', 1.1);
    shape(c, el(0, -18, 11, 10.5), '#4d6496');
    shape(c, el(0, -17.5, 6.2, 6.2), '#33e0ff', 1.3);
    c.beginPath(); c.arc(0, -17, 3.2, -Math.PI / 2 + 0.7, -Math.PI / 2 - 0.7 + Math.PI * 2); c.strokeStyle = '#1d3f8a'; c.lineWidth = 1.5; c.stroke(); line(c, [0, -21.4, 0, -17.6], '#1d3f8a', 1.5);
    shape(c, el(0, -33, 8.6, 7.6), '#aab4c4');
    shape(c, rr(-6.4, -36, 12.8, 6.4, 2), '#1b4fc4', 1.3);
    line(c, [-4.4, -33.4, -1.6, -33.4], '#e8f1ff', 1.3); line(c, [1.6, -33.4, 4.4, -33.4], '#e8f1ff', 1.3);
    c.beginPath(); c.arc(0, -34, 9.6, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 3.2; c.stroke(); c.strokeStyle = '#1f2937'; c.lineWidth = 1.8; c.stroke();
    shape(c, rr(-11.4, -37, 4, 6.4, 1.6), '#1f2937', 1.2); shape(c, rr(7.4, -37, 4, 6.4, 1.6), '#1f2937', 1.2);
    c.beginPath(); c.moveTo(9.4, -31); c.quadraticCurveTo(8, -27, 3.4, -28); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke(); dot(c, 3, -28, 1.2, '#ff3348');
  },
  parchebot(c) {
    shape(c, el(-20, -24, 5.8, 10.5, 0.2), '#5b6578'); shape(c, el(20, -24, 5.8, 10.5, -0.2), '#5b6578');
    shape(c, el(-21.5, -13.6, 4.6, 4.2), '#7d889e', 1.5); shape(c, el(21.5, -13.6, 4.6, 4.2), '#7d889e', 1.5);
    shape(c, rr(-17, -41, 34, 37, 7), '#7d889e');
    shape(c, rr(-11, -34, 22, 13, 3), '#1b4fc4', 1.4); txt(c, '80 GB', 0, -27.4, 6.4, '#e8f1ff');
    c.fillStyle = 'rgba(232,241,255,.35)'; c.fillRect(-9, -22.6, 18 * 0.62, 1.6);
    for (const [bx, by, br] of [[-9, -12, -0.5], [10, -37, 0.6], [9, -9, 0.3]]) {
      c.save(); c.translate(bx, by); c.rotate(br); shape(c, rr(-7, -2.4, 14, 4.8, 2.4), '#f2c9a0', 1.2); shape(c, rr(-2.4, -2.4, 4.8, 4.8, 0.8), '#e3b088', 0); dot(c, -1, -0.8, 0.5, '#c99766'); dot(c, 1, 0.8, 0.5, '#c99766'); c.restore();
    }
    shape(c, rr(-10, -55, 20, 15, 4), '#9aa5ba');
    shape(c, rr(-7, -51, 14, 6, 2), '#2a0d14', 1.2);
    for (let i = 0; i < 3; i++) dot(c, -3.6 + i * 3.6, -48, 1.2, '#ff3348');
    line(c, [4, -55, 6, -62], OL, 1.6); shape(c, el(6.2, -63, 2.4, 2.4), '#ffcb3d', 1.1);
  },
  // 6-11-2026: SurvivalBot, el jefe de Microblizz cuando sale de su sede en el Modo Jefe: robot de oficina enorme con traje, corbata roja y chapa de «empleado del mes»
  survivalbot(c) {
    shape(c, rr(-13, -21, 10, 17, 3), '#3e4659'); shape(c, rr(3, -21, 10, 17, 3), '#3e4659');
    shape(c, rr(-16, -7, 14, 7, 2.5), '#20102c', 1.6); shape(c, rr(2, -7, 15, 7, 2.5), '#20102c', 1.6);
    shape(c, rr(-29, -48, 11, 24, 4), '#3e4659'); shape(c, rr(-31, -28, 14, 12, 4), '#aab4c4');
    shape(c, rr(-21, -54, 42, 35, 8), '#3e4659');
    shape(c, c => { c.moveTo(-8, -54); c.lineTo(0, -39); c.lineTo(8, -54); c.closePath(); }, '#ffffff', 1.4);
    shape(c, c => { c.moveTo(-2.3, -50); c.lineTo(2.3, -50); c.lineTo(3.6, -31); c.lineTo(0, -27); c.lineTo(-3.6, -31); c.closePath(); }, '#ff4b5c', 1.3);
    shape(c, rr(-3, -53, 6, 3.6, 1), '#c22a3a', 1.2);
    line(c, [-8, -54, -12, -41, -5, -37], '#2b3245', 2.2); line(c, [8, -54, 12, -41, 5, -37], '#2b3245', 2.2);
    shape(c, rr(8, -35, 10, 6, 1.2), '#ffcb3d', 1.2); c.fillStyle = '#b8860b'; c.fillRect(10, -32.6, 6, 1.2);
    shape(c, rr(18, -48, 11, 24, 4), '#3e4659'); shape(c, rr(17, -28, 15, 13, 4), '#aab4c4');
    line(c, [21, -22, 29, -22], '#7d889e', 1.2);
    shape(c, rr(-5, -58, 10, 5, 1.5), '#aab4c4', 1.3);
    shape(c, rr(-16, -79, 32, 22, 6), '#aab4c4');
    shape(c, rr(-13, -77, 26, 3.4, 1.4), '#d7dee9', 0);
    shape(c, rr(-13, -73, 26, 11, 3), '#20102c', 1.4);
    c.fillStyle = 'rgba(255,75,92,.35)'; c.fillRect(-11, -70.2, 22, 5.4);
    c.fillStyle = '#ff4b5c'; c.fillRect(-10, -68.8, 20, 2.6);
    line(c, [-8, -79, -9, -87], OL, 1.6); shape(c, el(-9, -88.6, 2.5, 2.5), '#7df3ff', 1.1);
    line(c, [8, -79, 9, -87], OL, 1.6); shape(c, el(9, -88.6, 2.5, 2.5), '#ffcb3d', 1.1);
  },
  x_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#6b7280');
    shape(c, poly(-17, -3, -15, -15, -9, -12, -4, -20, 2, -13, 8, -18, 13, -11, 17, -14, 17, -3), '#9ca3af');
    shape(c, rr(-25, -8, 12, 7, 1.5), '#d1d5db', 1.5); shape(c, rr(11, -7, 14, 6, 1.5), '#d1d5db', 1.5);
    dot(c, -4, -6, 1.6, '#ff3df0'); dot(c, 5, -8, 1.6, '#22e3ff'); dot(c, 0, -3, 1.6, '#ffcb3d');
  },
});

;
// Fans Of · La serie: las canciones. Están escritas como partituras (no hay archivos de sonido): el motor de música las toca nota a nota.
// Una por facción, la del menú, una por jefe y las dos del final de la partida. Un juego puede añadir las suyas con Object.assign(TRACKS, {…}).
'use strict';
const SCALES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], phr: [0, 1, 3, 5, 7, 8, 10], hmin: [0, 2, 3, 5, 7, 8, 11], wt: [0, 2, 4, 6, 8, 10],
  // dórica (cuento antiguo), lidia (sueño, flotar), mixolidia (folk), pentatónica mayor y hirajoshi (Japón): las canciones de los mundos de Pop (ADR 299)
  dor: [0, 2, 3, 5, 7, 9, 10], lid: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9], hira: [0, 2, 3, 7, 8] };
// "4 - . 2" -> [{ s: 0, v: 4, n: 2 }, { s: 3, v: 2, n: 1 }]   (s = step 0-15, n = length in steps; "-" holds, "." rests, "?" = random note)
function mseq(str) {
  const out = [];
  str.trim().split(/\s+/).forEach((t, i) => {
    if (t === '-') { if (out.length) out[out.length - 1].n++; }
    else if (t !== '.') out.push({ s: i, v: t === '?' ? '?' : (isNaN(+t) ? t : +t), n: 1 });
  });
  return out;
}
const TRACKS = (() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  const T = {
    // música de espera de Microblizz: ascensor, jazz suave, nada que ver con el caos de ahí abajo
    menu: mk({
      bpm: 92, tonic: 53, scale: 'maj', prog: [0, 5, 1, 4], seven: true, swing: 0.1, dv: 0.5,
      pad: { wave: 'triangle', vol: 0.34, lp: 1600, att: 0.25 },
      bass: { wave: 'sine', vol: 0.5, seq: 'r . . . . . f . . . r . . . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
      lead: { wave: 'sine', bell: true, vol: 0.36, gate: 0.9, min: 0.9, oct: 7, up: 0, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // Animales Locos: dibujos animados, saltarín
    animales: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'square', vol: 0.16, lp: 1200, att: 0.05 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . o . r . o . r . o . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' },
      lead: { wave: 'square', vol: 0.2, gate: 0.55, lp: 4000, oct: 7, up: 7, seq: [
        '4 . 4 2 . 0 . 2 4 - . . 7 . 4 .',
        '6 . 6 4 . 1 . 4 6 - . . 8 . 6 .',
        '5 . 7 5 . 2 . 5 7 - . . 9 . 7 .',
        '5 . 3 5 . 7 . 5 7 8 9 8 7 5 4 2'] } }),
    // No-Muertos: lento, gótico, campanas de caja de música
    nomuertos: mk({
      bpm: 78, tonic: 45, scale: 'min', prog: [0, 5, 3, 4], dv: 0.8,
      pad: { wave: 'sawtooth', vol: 0.28, lp: 700, att: 0.5 },
      bass: { wave: 'triangle', vol: 0.8, oct: 0, seq: 'r - - - - - - - o . . . r . . .' },
      drums: { k: 'x.......x.x.....', t: '........x.......' },
      lead: { wave: 'sine', bell: true, vol: 0.3, gate: 1.5, min: 1.2, oct: 14, up: 0, seq: [
        '4 . . . 2 . . . 0 . . . 2 . . .',
        '5 . . . 7 . . . 5 . . . 4 . . .',
        '7 . . . 5 . . . 3 . . . 5 . . .',
        '8 . . . 6 . . . 4 . . . 6 . 7 .'] } }),
    // Streamers: pop de directo, bombo a negro y palmas
    streamers: mk({
      bpm: 124, tonic: 50, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 2200, att: 0.05 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 600, seq: '. . r . . . r . . . r . . . r .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 3000, oct: 0, gate: 0.5, seq: '0 1 2 3 2 1 2 3 0 1 2 3 2 1 2 1' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 9, lp: 3500, gate: 0.8, oct: 7, up: 0, seq: [
        '2 . 4 . 7 - - . 4 . 2 . 4 - . .',
        '6 . 4 . 6 . 8 - . . 6 . 4 . 2 .',
        '5 . 7 . 9 - - . 7 . 5 . 7 - . .',
        '5 . 7 . 10 - - . 9 . 7 . 5 . 3 .'] } }),
    // Héroes: fanfarria épica, marcha y trompetas
    heroes: mk({
      bpm: 100, tonic: 48, scale: 'maj', prog: [0, 3, 4, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1400, att: 0.25 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . . r . . r . r . . r . . . .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x.x.', t: '..............x.' },
      lead: { wave: 'sawtooth', vol: 0.22, det: 7, lp: 3000, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - . 0 . 4 - - 7 - - - 4 - . .',
        '3 - . 3 . 7 - - 10 - - - 7 - . .',
        '4 - . 4 . 8 - - 11 - - - 8 - 6 .',
        '7 - - - 4 - 7 - 9 - 8 - 7 - - -'] } }),
    // Ciberpunks: synthwave, bajo pulsante y arpegio
    ciber: mk({
      bpm: 112, tonic: 45, scale: 'min', prog: [0, 0, 6, 5], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.13, lp: 900, att: 0.3 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, oct: 0, seq: 'r r . r r . r . r r . r r . o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 2500, oct: 7, gate: 0.4, seq: '0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 10, lp: 2200, gate: 0.95, oct: 14, up: 0, seq: [
        '4 - - . 2 . 0 . 2 - - - . . . .',
        '4 - - . 7 - 6 - 4 - . . . . . .',
        '6 - - . 4 . 3 . 4 - - - . . 1 .',
        '5 - - . 7 - 9 - 7 - 5 - 4 - . .'] } }),
    // Memes: rápido, raro y con notas al azar (RNG)
    memes: mk({
      bpm: 140, tonic: 55, scale: 'maj', prog: [0, 3, 4, 3], swing: 0.05, dv: 1,
      pad: { wave: 'square', vol: 0.12, lp: 1500, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 900, seq: 'r . r . o . r . r . r . o . f .' },
      drums: { k: 'x..x..x...x.x...', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.19, lp: 3500, gate: 0.6, oct: 7, up: 7, seq: [
        '4 . 4 . ? . 7 - . ? . 4 . ? . 2',
        '3 . 3 . ? . 5 - . ? . 3 . ? . 7',
        '4 . 4 . ? . 6 - . ? . 4 . ? . 8',
        '3 . ? . 5 . ? . 7 . ? . 5 . ? .'] } }),
    // Jefes (y CEO de Microblizz): amenaza corporativa
    boss: mk({
      bpm: 150, tonic: 40, scale: 'phr', prog: [0, 1, 0, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 800, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: 'r r . r r . r r . r r . r . r r' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2800, gate: 0.85, oct: 14, up: 0, seq: [
        '0 . 0 . 1 - 0 . . . 3 - 1 . 0 .',
        '1 . 1 . 2 - 1 . . . 4 - 2 . 1 .',
        '0 . 0 . 1 - 0 . . . 5 - 3 . 1 .',
        '6 . 6 . 5 - 6 . . . 4 - 3 - 2 .'] } }),
    // ---- un tema por jefe de mundo (v0.9.8) ----
    // Mundo 1, SurvivalBot: robot corporativo con tecleo de oficina
    boss0: mk({
      bpm: 128, tonic: 45, scale: 'min', prog: [0, 5, 6, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 900, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      lead: { wave: 'square', vol: 0.17, gate: 0.5, lp: 3000, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 . 4 .',
        '5 . 7 . 9 . 7 . 5 . 9 . 12 . 9 .',
        '6 . 8 . 10 . 8 . 6 . 10 . 13 . 10 .',
        '4 . 6 . 8 . 6 . 4 . 8 . 11 . 7 -'] } }),
    // Mundo 2, NecroLord corrupto: órgano de catedral en menor armónica
    boss1: mk({
      bpm: 96, tonic: 50, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.2, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, seq: 'r - - - r - - - r - - - o - r -' },
      drums: { k: 'x.......x.......', t: '....x.......x.x.' },
      lead: { wave: 'square', vol: 0.16, det: 5, lp: 2200, gate: 0.95, oct: 7, up: 0, seq: [
        '7 - - - 6 - 7 - 9 - - - 7 - 4 -',
        '5 - - - 7 - 9 - 12 - - - 9 - 7 -',
        '3 - - - 5 - 7 - 10 - - - 8 - 7 -',
        '4 - - - 6 - 8 - 11 - - - 10 - 8 -'] } }),
    // Mundo 3, StreamKing corrupto: EDM de directo patrocinado con fallos (notas al azar)
    boss2: mk({
      bpm: 128, tonic: 47, scale: 'min', prog: [0, 5, 2, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: '. . r . . . r . . . r . . . r r' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '......x.......x.', o: '..x.......x.....' },
      arp: { wave: 'square', vol: 0.09, lp: 3200, oct: 7, gate: 0.4, seq: '0 2 1 3 0 2 1 3 0 2 1 3 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.18, det: 14, lp: 3200, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 0 . 2 . 4 . ? . 4 . 2 . 0 .',
        '0 . 0 . 2 . 4 . ? . 5 . 4 . 2 .',
        '2 . 2 . 4 . 6 . ? . 7 . 6 . 4 .',
        '6 . 6 . 8 . 9 . ? ? ? ? 8 . 6 .'] } }),
    // Mundo 4, EpicChampion corrupto: épica de guerra en menor, tambores y metales
    boss3: mk({
      bpm: 112, tonic: 50, scale: 'min', prog: [0, 5, 6, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.22, lp: 1200, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.75, seq: 'r . . r . . r . r . . r . . r .' },
      drums: { k: 'x..x..x.x..x..x.', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 8, lp: 2600, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - - . 0 . 2 - 4 - - - 2 - 0 -',
        '5 - - . 5 . 4 - 2 - - - 4 - 5 -',
        '6 - - . 6 . 8 - 9 - - - 8 - 6 -',
        '7 - - - 4 - 7 - 9 - 7 - 4 - - -'] } }),
    // Mundo 5, CyberMarine corrupto: darksynth industrial
    boss4: mk({
      bpm: 118, tonic: 45, scale: 'phr', prog: [0, 0, 1, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 900, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 600, oct: 0, seq: 'r r r r r r r r r r r r o o r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.08, lp: 2400, oct: 7, gate: 0.35, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 12, lp: 2000, gate: 0.95, oct: 14, up: 0, seq: [
        '0 - - - . . 1 - 0 - - - . . . .',
        '0 - - - . . 3 - 1 - - - . . . .',
        '1 - - - . . 3 - 4 - - - 3 - 1 -',
        '6 - - - 5 - 4 - 3 - 1 - 0 - - -'] } }),
    // Mundo 6, MemeLord corrupto: caos en escala de tonos enteros, con notas al azar
    boss5: mk({
      bpm: 156, tonic: 52, scale: 'wt', prog: [0, 1, 0, 2], swing: 0.12, dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 1400, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . o . r . o . r o . r . o r .' },
      drums: { k: 'x..x..x.x..x.x..', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.18, lp: 3600, gate: 0.6, oct: 6, up: 6, seq: [
        '0 . 2 . 4 . ? . 6 . ? . 4 . 2 .',
        '1 . 3 . 5 . ? . 7 . ? . 5 . 3 .',
        '0 . 2 . 4 . ? ? ? ? 8 . 6 . 4 .',
        '2 . 4 . 6 . 8 - - . ? . ? . ? .'] } }),
    // Mundo 7 y Modo Jefe, el CEO: la música de espera del menú… en versión malvada
    boss6: mk({
      bpm: 138, tonic: 53, scale: 'hmin', prog: [0, 5, 1, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1100, att: 0.08 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, seq: 'r . r r . r r . r . r r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 10, lp: 2600, gate: 0.9, oct: 7, up: 7, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // ---- v0.9.13: facciones nuevas
    // Comunidad Gamer: chiptune con ritmo de torneo
    gamer: mk({
      bpm: 136, tonic: 50, scale: 'min', prog: [0, 5, 2, 6], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 1600, att: 0.03 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . r r . r . r r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '......x.......x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3400, oct: 7, gate: 0.4, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 2' },
      lead: { wave: 'square', vol: 0.17, lp: 3600, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 - . .',
        '5 . 4 . 2 . 0 . 2 . 4 . 5 - . .',
        '2 . 4 . 5 . 4 . 2 . 5 . 9 - . .',
        '6 . 5 . 4 . 2 . 1 . 2 . 4 - 6 .'] } }),
    // Olvidados: 8 bits nostálgicos, como un juego que nunca salió
    olvidados: mk({
      bpm: 112, tonic: 52, scale: 'maj', prog: [0, 4, 5, 3], swing: 0.08, dv: 0.9,
      pad: { wave: 'triangle', vol: 0.16, lp: 1200, att: 0.08 },
      bass: { wave: 'triangle', vol: 0.5, seq: 'r . . r . . r . r . . r . . o .' },
      drums: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2400, oct: 7, gate: 0.5, seq: '0 1 2 1 0 1 2 3 0 1 2 1 0 1 2 3' },
      lead: { wave: 'square', vol: 0.15, lp: 2600, gate: 0.85, oct: 7, up: 7, seq: [
        '4 - - . 2 . 4 . 7 - - . 6 - 4 .',
        '4 - - . 1 . 4 . 6 - - . 4 - 1 .',
        '5 - - . 4 . 2 . 4 - - . 2 - 0 .',
        '3 - - . 4 . 5 . 6 - - - 4 - - .'] } }),
    // Cultura Pop: fanfarria de película taquillera
    pop: mk({
      bpm: 120, tonic: 48, scale: 'maj', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 1400, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.42, lp: 700, seq: 'r . . r r . . . r . . r r . o .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x..x', t: '..............x.', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 8, lp: 3000, gate: 0.9, oct: 7, up: 0, seq: [
        '4 - - 4 7 - - - 9 - 7 - 4 - - -',
        '5 - - 5 7 - - - 9 - 11 - 12 - - -',
        '10 - - 9 7 - - - 5 - 7 - 9 - - -',
        '11 - - - 9 - 7 - 8 - - - 11 - - -'] } }),
    // Mundo 8, VikingoPerdido corrupto: marcha vikinga con tambores de guerra
    boss7: mk({
      bpm: 104, tonic: 45, scale: 'min', prog: [0, 6, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 900, att: 0.1 },
      bass: { wave: 'square', vol: 0.45, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . r r r .' },
      drums: { k: 'x...x...x...x.x.', t: '..x...x...x.xx..', s: '....x.......x...' },
      lead: { wave: 'square', vol: 0.18, det: 6, lp: 2400, gate: 0.85, oct: 7, up: 0, seq: [
        '0 - - 2 3 - 2 - 0 - - - 4 - 3 -',
        '6 - - 5 4 - 3 - 4 - - - 2 - - -',
        '5 - - 4 3 - 2 - 3 - - - 5 - 7 -',
        '6 - - - 4 - - - 6 - 5 - 4 - - -'] } }),
    // Mundo 9, PayStation sin lector: música de tienda de consolas, pero fría y amenazante
    boss8: mk({
      bpm: 132, tonic: 47, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 650, oct: 0, seq: 'r . r . . r . r r . r . . r o .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' },
      arp: { wave: 'triangle', vol: 0.09, lp: 3200, oct: 7, gate: 0.5, seq: '0 2 1 3 0 2 1 3 0 2 1 3 3 2 1 0' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 12, lp: 2800, gate: 0.8, oct: 14, up: 0, seq: [
        '0 . . 0 . . 2 . 4 . . 4 . . 2 .',
        '5 . . 5 . . 4 . 2 . . 2 . . 4 .',
        '3 . . 3 . . 2 . 0 . . 0 . . 2 .',
        '4 . . 6 . . 7 - - . 6 . 4 . 2 .'] } }),
    // Mundo 10, ProGamer corrupto: electrónica de final de torneo
    boss9: mk({
      bpm: 150, tonic: 49, scale: 'min', prog: [0, 0, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 750, oct: 0, seq: '. r . r . r . r . r . r . r r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '.x.x.x.x.x.x.x.x', o: '..............x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3600, oct: 14, gate: 0.35, seq: '0 1 2 3 0 1 2 3 0 1 2 3 3 2 1 0' },
      lead: { wave: 'square', vol: 0.17, det: 8, lp: 3400, gate: 0.6, oct: 14, up: 0, seq: [
        '0 . 0 . 3 . 0 . 4 . 3 . 2 . 0 .',
        '0 . 0 . 3 . 0 . 6 . 5 . 4 . 2 .',
        '5 . 5 . 7 . 5 . 9 . 7 . 5 . 4 .',
        '6 . 6 . 8 . 6 . 10 - - . 9 . 8 .'] } }),
    // Mundo 11, LaDirectora corrupta: tráiler dramático en menor armónica
    boss10: mk({
      bpm: 92, tonic: 41, scale: 'hmin', prog: [0, 5, 3, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1000, att: 0.15 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 520, seq: 'r - - - . . r . r - - - . . o .' },
      drums: { k: 'x.......x.x.....', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 10, lp: 2400, gate: 0.95, oct: 7, up: 7, seq: [
        '4 - - - 3 - 4 - 6 - - - 4 - - -',
        '5 - - - 4 - 2 - 4 - - - 2 - - -',
        '3 - - - 2 - 3 - 5 - - - 3 - - -',
        '4 - - - 6 - 7 - 6 - - - 4 - - -'] } }),
    // Mundo 12, el Presidente de Phony: el sonido de arranque de una consola… en versión malvada
    boss11: mk({
      bpm: 144, tonic: 46, scale: 'phr', prog: [0, 1, 0, 5], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 900, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, oct: 0, seq: 'r r . r r . r . r r . r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'triangle', vol: 0.08, lp: 3000, oct: 14, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2700, gate: 0.85, oct: 7, up: 7, seq: [
        '0 . 1 . 0 . 4 - - . 3 . 1 . 0 .',
        '1 . 2 . 1 . 5 - - . 4 . 2 . 1 .',
        '0 . 1 . 3 . 4 - - . 6 . 7 - - .',
        '5 . 4 . 3 . 1 - - . 0 . 1 . 0 .'] } }),
    // jingles de final de partida (suenan una vez y vuelve el menú)
    win: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 3, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 2500, att: 0.04 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . . . . . . . r . . . . . . .' },
      drums: { k: 'x...x...x...x...', s: '..x...x...x.x.xx' },
      lead: { wave: 'square', vol: 0.22, det: 6, lp: 4000, gate: 0.9, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 7 - - - . . 4 . 7 .',
        '3 . 5 . 7 . 10 - - - . . 7 . 10 .',
        '7 - - - 4 - 7 - 9 - - - 11 - - -'] } }),
    lose: mk({
      bpm: 76, tonic: 45, scale: 'min', prog: [0, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 600, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.6, oct: 0, seq: 'r - - - - - - - - - - - - - - -' },
      drums: { k: 'x...............' },
      lead: { wave: 'sawtooth', vol: 0.2, lp: 1200, gate: 0.95, oct: 7, up: 0, seq: [
        '4 - - - 3 - - - 2 - - - 1 - - -',
        '0 - - - - - - - - - - - - - - -'] } }),
  };
  return T;
})();

;
// Fans of Crush · la partida guardada: niveles superados (estrellas y récord), oro, potenciadores, el maletín de estrellas, el sonido
// y los consejos ya vistos, todo en un solo objeto (SAVE) que core sube a la nube (cuenta.js). Aquí están también los volúmenes que pide sonido.js.
'use strict';
const CR_NUEVA = () => ({ v: 1, niveles: {}, oro: 0, potes: { martillo: 3, cafe: 1, mezcla: 2 }, maletin: 0, muted: false, musica: true, vistos: {} });
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  const n = CR_NUEVA();
  if (!s || typeof s !== 'object') return n;
  for (const k in n) if (s[k] === undefined || s[k] === null) s[k] = n[k];
  for (const k in n.potes) if (typeof s.potes[k] !== 'number') s.potes[k] = n.potes[k];
  return s;
})();
function crGuarda() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: se juega igual */ } if (typeof CUENTA !== 'undefined') CUENTA.cambio(); }
function crBorraTodo() { const n = CR_NUEVA(); for (const k of Object.keys(SAVE)) delete SAVE[k]; Object.assign(SAVE, n); crGuarda(); }
// lo que pide el motor de sonido de core
function sonidoApagado() { return !!SAVE.muted; }
function volGeneral() { return SAVE.muted ? 0 : 1; }
function volMusica() { return SAVE.musica === false ? 0 : 0.15; }
function musicUpdate() { /* la música la elige crMusica (js/sonidos.js) */ }
// lo que se consulta a menudo
const crEstrellasDe = id => (SAVE.niveles[id] && SAVE.niveles[id].e) || 0;
const crEstrellasTotal = () => Object.values(SAVE.niveles).reduce((a, n) => a + (n.e || 0), 0);
const crAbierto = id => id === 1 || crEstrellasDe(id - 1) > 0;
function crSiguienteNivel() { for (const N of CR_NIVELES) if (!crEstrellasDe(N.id)) return N.id; return CR_NIVELES[CR_NIVELES.length - 1].id; }
const CR_MALETIN = 10;   // estrellas para abrir un maletín de bonus

;
// Fans of Crush · FICHAS: las 6 chapas (un líder por facción, con la cabeza asomando por arriba), los especiales, las trabas de Microblizz
// y los iconos del marcador. Todo se dibuja con el arte de core (core/js/serie/arte) y se guarda ya pintado en lienzos pequeños.
'use strict';
const CR_TAU = Math.PI * 2;
// la paleta del juego: tonos suaves y alegres (lavanda, celeste, menta, miel, coral y pistacho) sobre crema; nada de negro ni de gris
const CR_COL = { tinta: '#4a2d6b', crema: '#fff8f0', lavanda: '#b79cff', violeta: '#8f6cf0', lavandaClara: '#ece4ff', celeste: '#7cc8ff', menta: '#6fe0b9', coral: '#ff7a96', miel: '#ffd36b', rosa: '#ffd9e2' };
// las 6 fichas: la familia de los Animales Locos. k: dibujo de core · cara: dónde está la cabeza en ese dibujo [x, y, tamaño]
// forma: su silueta (se distinguen por forma y por color) · col/luz/osc: el color del borde de la ficha
const CR_FICHAS = [
  { k: 'bunny', n: 'CrazyBunny', np: 'CrazyBunnies', forma: 'circulo', col: '#a98bff', luz: '#e9e0ff', osc: '#6b4fd1', cara: [0, -40, 40] },
  { k: 'meercat', n: 'MeerCat', np: 'MeerCats', forma: 'corazon', col: '#ff7a96', luz: '#ffd9e2', osc: '#cc3f63', cara: [0, -32, 38] },
  { k: 'fox', n: 'SlyFox', np: 'SlyFoxes', forma: 'rombo', col: '#5bbcff', luz: '#d6efff', osc: '#2a7fcf', cara: [0, -29, 34] },
  { k: 'squirrel', n: 'MadSquirrel', np: 'MadSquirrels', forma: 'bellota', col: '#ffc94d', luz: '#fff2c4', osc: '#d1931a', cara: [0, -27, 32] },
  { k: 'junkcoon', n: 'JunkCoon', np: 'JunkCoons', forma: 'cojin', col: '#4fd6a8', luz: '#d4f8ea', osc: '#1f9a73', cara: [0, -30, 32] },
  { k: 'vaca', n: 'MechaVaca', np: 'MechaVacas', forma: 'nube', col: '#9ad65a', luz: '#e6f7cf', osc: '#5c9a22', cara: [0, -23, 31] },
];
const CR_CASTOR = { k: 'beaver', cara: [0, -26, 32] };   // la cara que lleva la dinamita
const CR_ARCOIRIS = ['#a98bff', '#5bbcff', '#4fd6a8', '#9ad65a', '#ffc94d', '#ff7a96', '#a98bff'];

function crRR(c, x, y, w, h, r) { c.beginPath(); rrPath(c, x, y, w, h, r); }
// la cabeza de un personaje de core, centrada en 0,0 y escalada para ocupar «mult» radios
function crCara(c, cara, k, r, mult) {
  const [hx, hy, hs] = cara, sc = (r * mult) / hs;
  c.save(); c.translate(-hx * sc, -hy * sc + r * 0.06); c.scale(sc, sc); c.lineJoin = 'round'; c.lineCap = 'round';
  if (ART[k]) ART[k](c); c.restore();
}
// la silueta de cada ficha: círculo, corazón, rombo, bellota, cojín y nube
function crForma(c, forma, r) {
  c.beginPath();
  if (forma === 'circulo') c.arc(0, 0, r * 0.93, 0, CR_TAU);
  else if (forma === 'corazon') {
    c.moveTo(0, r * 0.96); c.bezierCurveTo(-r * 0.55, r * 0.62, -r * 1.06, r * 0.18, -r * 1.0, -r * 0.3);
    c.bezierCurveTo(-r * 0.95, -r * 0.88, -r * 0.24, -r * 1.02, 0, -r * 0.56); c.bezierCurveTo(r * 0.24, -r * 1.02, r * 0.95, -r * 0.88, r * 1.0, -r * 0.3);
    c.bezierCurveTo(r * 1.06, r * 0.18, r * 0.55, r * 0.62, 0, r * 0.96); c.closePath();
  } else if (forma === 'rombo') {
    const q = r * 1.04, k = r * 0.2; c.moveTo(0, -q); c.arcTo(q, 0, 0, q, k); c.arcTo(0, q, -q, 0, k); c.arcTo(-q, 0, 0, -q, k); c.arcTo(0, -q, q, 0, k); c.closePath();
  } else if (forma === 'bellota') {
    c.moveTo(-r * 0.94, -r * 0.26); c.bezierCurveTo(-r * 0.98, -r * 1.0, r * 0.98, -r * 1.0, r * 0.94, -r * 0.26);
    c.bezierCurveTo(r * 0.92, r * 0.46, r * 0.34, r * 0.86, 0, r * 1.0); c.bezierCurveTo(-r * 0.34, r * 0.86, -r * 0.92, r * 0.46, -r * 0.94, -r * 0.26); c.closePath();
  } else if (forma === 'cojin') rrPath(c, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, r * 0.46);
  else {   // nube: varios círculos y una base redondeada (se pinta con el truco de contorno doble para que no se vean las uniones)
    for (const [x, y, rr] of [[-0.5, 0.14, 0.46], [-0.12, -0.36, 0.56], [0.46, -0.2, 0.5], [0.6, 0.24, 0.4]]) { c.moveTo(x * r + rr * r, y * r); c.arc(x * r, y * r, rr * r, 0, CR_TAU); }
    rrPath(c, -r * 0.94, r * 0.02, r * 1.88, r * 0.8, r * 0.38);
  }
}
// rellena una silueta con su contorno (la nube primero pinta el contorno doble y luego el relleno encima)
function crFormaPinta(c, forma, r, relleno, grosor, contorno = OL) {
  crForma(c, forma, r);
  if (forma === 'nube') { if (grosor) { c.lineWidth = grosor * 2; c.strokeStyle = contorno; c.stroke(); } c.fillStyle = relleno; c.fill(); return; }
  c.fillStyle = relleno; c.fill(); if (grosor) { c.lineWidth = grosor; c.strokeStyle = contorno; c.stroke(); }
}
// la ficha: borde del color del animal, panel claro dentro y la cabeza asomando por arriba. otra: otra cara (BoomBeaver en la dinamita)
function crChapa(c, f, r, otra) {
  const F = CR_FICHAS[f], k = F.forma === 'rombo' ? 0.72 : F.forma === 'corazon' ? 0.74 : 0.78;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.save(); c.translate(0, r * 0.12); crFormaPinta(c, F.forma, r, 'rgba(74,45,107,.28)', 0); c.restore();
  const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, F.luz); g.addColorStop(0.45, F.col); g.addColorStop(1, F.osc);
  crFormaPinta(c, F.forma, r, g, r * 0.12);
  if (F.forma === 'bellota') { c.save(); crForma(c, 'bellota', r); c.clip(); c.beginPath(); c.rect(-r, -r, r * 2, r * 0.74); c.fillStyle = 'rgba(160,90,20,.28)'; c.fill(); for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * r * 0.3 - r * 0.2, -r); c.lineTo(i * r * 0.3 + r * 0.2, -r * 0.26); c.lineWidth = r * 0.05; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke(); } c.restore(); }
  const panel = () => { c.save(); c.scale(k, k); if (F.forma === 'bellota') c.translate(0, r * 0.1); crForma(c, F.forma, r); c.restore(); };
  const g2 = c.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.05, 0, 0, r * 0.85); g2.addColorStop(0, '#fffdf8'); g2.addColorStop(1, F.luz);
  panel(); c.fillStyle = g2; c.fill(); c.lineWidth = r * 0.06; c.strokeStyle = F.osc; if (F.forma !== 'nube') c.stroke();
  // la cabeza: dentro del panel y, por encima del centro, también fuera (asoma por arriba)
  c.save(); panel(); c.rect(-r * 0.7, -r * 1.34, r * 1.4, r * 1.34); c.clip();
  if (otra) crCara(c, otra.cara, otra.k, r, 1.82); else crCara(c, F.cara, F.k, r, 1.9);
  c.restore();
  c.save(); crForma(c, F.forma, r); c.clip(); c.beginPath(); c.ellipse(-r * 0.48, -r * 0.48, r * 0.2, r * 0.085, -0.75, 0, CR_TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); c.restore();
  c.restore();
}
// el cohete Chaos Jump: rayas blancas en la dirección en que barre, flechas a los lados y una zanahoria-cohete en la esquina
function crRayas(c, f, r, vertical) {
  c.save(); crForma(c, CR_FICHAS[f].forma, r); c.clip(); if (vertical) c.rotate(Math.PI / 2);
  for (const y of [-0.46, 0.46]) { c.beginPath(); c.rect(-r * 1.2, (y - 0.1) * r, r * 2.4, r * 0.2); c.fillStyle = 'rgba(255,255,255,.82)'; c.fill(); c.lineWidth = r * 0.05; c.strokeStyle = 'rgba(32,16,44,.55)'; c.stroke(); }
  c.restore();
  c.save(); if (vertical) c.rotate(Math.PI / 2);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 1.2, 0); c.lineTo(s * r * 0.88, -r * 0.26); c.lineTo(s * r * 0.88, r * 0.26); c.closePath(); c.fillStyle = '#fff6ea'; c.fill(); c.lineWidth = r * 0.08; c.strokeStyle = OL; c.stroke(); }
  c.restore();
  crZanahoria(c, r * 0.58, r * 0.58, r * 0.36, -0.8);
}
function crZanahoria(c, x, y, z, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, -z); c.quadraticCurveTo(z * 0.55, -z * 0.1, z * 0.32, z * 0.7); c.lineTo(-z * 0.32, z * 0.7); c.quadraticCurveTo(-z * 0.55, -z * 0.1, 0, -z);
  c.fillStyle = '#ff7a1a'; c.fill(); c.lineWidth = Math.max(1, z * 0.17); c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(-z * 0.25, z * 0.72); c.lineTo(0, z * 1.25); c.lineTo(z * 0.25, z * 0.72); c.closePath(); c.fillStyle = '#ffd02e'; c.fill(); c.stroke();
  c.restore();
}
// la dinamita de BoomBeaver: la chapa sigue siendo de su color (cuenta para juntar), con la cara de BoomBeaver y la mecha encendida
function crDinamita(c, f, r) {
  c.save(); c.beginPath(); c.arc(0, 0, r * 1.1, 0, CR_TAU);
  const g = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.12); g.addColorStop(0, 'rgba(255,110,140,.55)'); g.addColorStop(1, 'rgba(255,110,140,0)'); c.fillStyle = g; c.fill(); c.restore();
  crChapa(c, f, r, CR_CASTOR);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(r * 0.5, -r * 0.62); c.quadraticCurveTo(r * 0.9, -r * 0.9, r * 0.82, -r * 1.1); c.lineWidth = r * 0.1; c.strokeStyle = OL; c.stroke(); c.lineWidth = r * 0.05; c.strokeStyle = '#d9b27a'; c.stroke();
  c.restore();
}
function crChispa(c, x, y, r, t) {   // la chispa de la mecha (se pinta en cada fotograma, parpadea)
  const s = r * (0.22 + 0.06 * Math.sin(t * 31));
  c.save(); c.beginPath(); starPath(c, x, y, s, s * 0.4, 7); c.fillStyle = '#fff3a0'; c.fill(); c.lineWidth = r * 0.05; c.strokeStyle = '#ff7a1a'; c.stroke(); c.restore();
}
// el láser IP Burial: una lápida con el arcoíris de todas las facciones (no tiene color: se combina con cualquiera)
function crLapida(c, r, t) {
  c.save(); c.lineJoin = 'round';
  const forma = (k) => { const w = r * 0.82 * k, top = -r * 0.12 * k; c.beginPath(); c.moveTo(-w, r * 0.9 * k); c.lineTo(-w, top); c.arc(0, top, w, Math.PI, 0); c.lineTo(w, r * 0.9 * k); c.closePath(); };
  c.save(); c.translate(0, r * 0.12); forma(1); c.fillStyle = 'rgba(8,3,16,.45)'; c.fill(); c.restore();
  forma(1);
  const g = c.createConicGradient ? c.createConicGradient(t || 0, 0, 0) : c.createLinearGradient(-r, 0, r, 0);
  CR_ARCOIRIS.forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
  c.fillStyle = g; c.fill(); c.lineWidth = r * 0.13; c.strokeStyle = OL; c.stroke();
  forma(0.72);
  const p = c.createLinearGradient(0, -r, 0, r); p.addColorStop(0, '#9c8fc4'); p.addColorStop(1, '#5a4a8a'); c.fillStyle = p; c.fill(); c.lineWidth = r * 0.06; c.strokeStyle = OL; c.stroke();
  c.font = `${Math.round(r * 0.44)}px ${FONT_D}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f4efff'; c.fillText(tr('IP'), 0, r * 0.2);
  c.beginPath(); c.arc(0, -r * 0.3, r * 0.15, 0, CR_TAU); c.fillStyle = '#ff7a96'; c.fill(); c.lineWidth = r * 0.05; c.stroke();
  c.beginPath(); c.arc(-r * 0.04, -r * 0.34, r * 0.05, 0, CR_TAU); c.fillStyle = '#fff'; c.fill();
  c.restore();
}
// el becario: no se junta con nada; hay que bajarlo hasta la SALIDA
function crBecario(c, r) {
  c.save(); c.beginPath(); c.arc(0, 0, r * 0.98, 0, CR_TAU);
  const g = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r); g.addColorStop(0, 'rgba(255,246,234,.6)'); g.addColorStop(1, 'rgba(255,246,234,0)'); c.fillStyle = g; c.fill();
  const sc = (r * 2.05) / 34; c.translate(0, r * 0.98); c.scale(sc, sc); c.lineJoin = 'round'; c.lineCap = 'round'; if (ART.becario) ART.becario(c); c.restore();
}
// StarBot congelado: ocupa la casilla; con una sola capa sale agrietado
function crHielo(c, r, vida) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  crRR(c, -r, -r, r * 2, r * 2, r * 0.24); c.fillStyle = '#9fd3ff'; c.fill();
  c.save(); crRR(c, -r, -r, r * 2, r * 2, r * 0.24); c.clip(); const sc = (r * 1.9) / 40; c.translate(0, r * 0.08); c.scale(sc, sc); c.translate(0, 28); if (ART.starbot) ART.starbot(c); c.restore();
  crRR(c, -r, -r, r * 2, r * 2, r * 0.24);
  const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, 'rgba(240,252,255,.62)'); g.addColorStop(0.45, 'rgba(170,225,255,.22)'); g.addColorStop(1, 'rgba(120,190,250,.5)');
  c.fillStyle = g; c.fill(); c.lineWidth = r * 0.12; c.strokeStyle = '#1d4f86'; c.stroke();
  c.beginPath(); c.moveTo(-r * 0.72, -r * 0.5); c.lineTo(-r * 0.36, -r * 0.8); c.lineWidth = r * 0.11; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke();
  c.beginPath(); c.moveTo(-r * 0.78, -r * 0.18); c.lineTo(-r * 0.66, -r * 0.3); c.lineWidth = r * 0.08; c.stroke();
  if (vida > 1) { crRR(c, -r * 0.82, -r * 0.82, r * 1.64, r * 1.64, r * 0.16); c.lineWidth = r * 0.07; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); }
  else { c.beginPath(); c.moveTo(r * 0.25, -r * 0.98); c.lineTo(r * 0.05, -r * 0.4); c.lineTo(r * 0.4, -r * 0.08); c.lineTo(r * 0.12, r * 0.4); c.moveTo(r * 0.05, -r * 0.4); c.lineTo(-r * 0.3, -r * 0.2); c.lineWidth = r * 0.07; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); }
  c.restore();
}
// CajaBotín: la caja de despidos, aguanta 3 golpes (el número dice cuántos le quedan)
function crCaja(c, r, vida) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  crRR(c, -r, -r, r * 2, r * 2, r * 0.22); c.fillStyle = '#5a4a8a'; c.fill();
  c.save(); crRR(c, -r, -r, r * 2, r * 2, r * 0.22); c.clip(); const sc = (r * 2.0) / 40; c.translate(0, r * 0.95); c.scale(sc, sc); if (ART.cajabotin) ART.cajabotin(c); c.restore();
  crRR(c, -r, -r, r * 2, r * 2, r * 0.22); c.lineWidth = r * 0.12; c.strokeStyle = OL; c.stroke();
  for (let i = 0; i < 3 - vida; i++) { c.beginPath(); const x0 = -r * 0.5 + i * r * 0.5; c.moveTo(x0, -r); c.lineTo(x0 + r * 0.15, -r * 0.5); c.lineTo(x0 - r * 0.05, -r * 0.1); c.lineWidth = r * 0.07; c.strokeStyle = '#fff6ea'; c.stroke(); }
  c.beginPath(); c.arc(r * 0.66, -r * 0.66, r * 0.34, 0, CR_TAU); c.fillStyle = '#ff7a96'; c.fill(); c.lineWidth = r * 0.08; c.strokeStyle = OL; c.stroke();
  c.font = `${Math.round(r * 0.46)}px ${FONT_D}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff6ea'; c.fillText(String(vida), r * 0.66, -r * 0.62);
  c.restore();
}
// la cinta de «CANCELADO»: franjas amarillas y negras en toda la casilla, debajo de la ficha
function crCinta(c, x, y, s, a = 1) {
  c.save(); c.globalAlpha = a; crRR(c, x, y, s, s, s * 0.15); c.clip();
  c.fillStyle = '#ffd36b'; c.fillRect(x, y, s, s);
  c.fillStyle = '#6a4a9a'; const p = s / 4;
  for (let i = -4; i < 8; i++) { c.beginPath(); c.moveTo(x + i * p, y); c.lineTo(x + i * p + p / 2, y); c.lineTo(x + i * p + p / 2 - s, y + s); c.lineTo(x + i * p - s, y + s); c.closePath(); c.fill(); }
  c.restore();
  c.save(); c.globalAlpha = a; crRR(c, x, y, s, s, s * 0.15); c.lineWidth = Math.max(2, s * 0.05); c.strokeStyle = CR_COL.tinta; c.stroke(); c.restore();
}

/* ---------- los lienzos ya pintados: uno por tipo de ficha y tamaño ---------- */
const CR_SPR = {};
// tipo: 'n' normal, 'h'/'v' cohete, 'b' dinamita, 'e' becario, 'hielo1/2', 'caja1/2/3' · px: lado de la casilla en píxeles de pantalla
function crSprite(tipo, f, px) {
  const clave = tipo + ':' + f + ':' + px;
  let s = CR_SPR[clave]; if (s) return s;
  const lado = Math.ceil(px * 1.5), cv = document.createElement('canvas'); cv.width = lado; cv.height = lado;
  const c = cv.getContext('2d'), r = px * 0.43; c.translate(lado / 2, lado / 2);
  if (tipo === 'n') crChapa(c, f, r);
  else if (tipo === 'h' || tipo === 'v') { crChapa(c, f, r); crRayas(c, f, r, tipo === 'v'); }
  else if (tipo === 'b') crDinamita(c, f, r);
  else if (tipo === 'e') crBecario(c, r);
  else if (tipo.startsWith('hielo')) crHielo(c, px * 0.47, +tipo.slice(5));
  else if (tipo.startsWith('caja')) crCaja(c, px * 0.47, +tipo.slice(4));
  else if (tipo === 'cinta') crCinta(c, -px / 2 + 2, -px / 2 + 2, px - 4);
  s = CR_SPR[clave] = { cv, lado };
  return s;
}
// pinta un lienzo ya hecho centrado en x,y con escala sx,sy (el tamaño de casilla es el del lienzo)
function crPonSprite(c, s, x, y, sx = 1, sy = sx, a = 1, rot = 0) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); if (rot) c.rotate(rot); c.scale(sx, sy); c.drawImage(s.cv, -s.lado / 2, -s.lado / 2); c.restore();
}
function crOlvidaSprites() { for (const k in CR_SPR) delete CR_SPR[k]; }

/* ---------- iconos del marcador y de los objetivos ---------- */
// tipo: 'color' (f), 'hielo', 'caja', 'cinta', 'becario', 'puntos', 'jefe'
function crIcono(c, tipo, f, x, y, r) {
  c.save(); c.translate(x, y);
  if (tipo === 'color') crChapa(c, f, r);
  else if (tipo === 'hielo') crHielo(c, r * 0.95, 2);
  else if (tipo === 'caja') crCaja(c, r * 0.95, 3);
  else if (tipo === 'cinta') crCinta(c, -r * 0.95, -r * 0.95, r * 1.9);
  else if (tipo === 'becario') crBecario(c, r);
  else if (tipo === 'jefe') crCaraJefe(c, r);
  else { c.beginPath(); starPath(c, 0, 0, r * 0.95, r * 0.42); c.fillStyle = '#ffd36b'; c.fill(); c.lineWidth = r * 0.14; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); }
  c.restore();
}
// la cara del jefe de RRHH: la cabeza robot de SurvivalBot (la sede de Microblizz), con el sobre de despido en el ojo
function crCaraJefe(c, r) {
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, CR_TAU); c.fillStyle = '#ffd9e2'; c.fill(); c.lineWidth = r * 0.12; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(0, 0, r * 0.92, 0, CR_TAU); c.clip();
  const sc = (r * 2.5) / 40; c.translate(0, r * 0.15); c.scale(sc, sc); c.translate(0, 118); c.lineJoin = 'round'; c.lineCap = 'round'; if (ART.e_base) ART.e_base(c);
  c.restore();
}

;
// Fans of Crush · TABLERO: la lógica del Match-3, sin dibujar nada. Casillas, fichas, buscar combinaciones, crear especiales, activarlos,
// caer, rellenar, barajar y buscar jugadas. Lo que pasa se cuenta con avisos (crEv) que oyen la partida y los efectos.
// El tiempo lo lleva un reloj propio (crReloj) y las secuencias son corrutinas (function*): en el juego avanzan con cada fotograma
// y en el simulador de pruebas (herramientas) van de golpe, con la misma lógica.
'use strict';
const CR_TCAE = 0.055;   // lo que tarda una ficha en bajar una casilla
const CR_TCAMBIO = 0.15; // lo que tarda el intercambio de dos fichas
const CR_TPOP = 0.16;    // lo que tarda en desaparecer una ficha despedida

/* ---------- avisos: la lógica cuenta lo que pasa; la partida y los efectos lo oyen ---------- */
const CR_OYENTES = {};
function crOye(ev, fn) { (CR_OYENTES[ev] = CR_OYENTES[ev] || []).push(fn); }
function crEv(ev, ...a) { const l = CR_OYENTES[ev]; if (l) for (const fn of l) fn(...a); }

/* ---------- el reloj y las corrutinas ---------- */
const CR_RELOJ = { t: 0, cola: [] };
function crProgramar(dt, fn) { CR_RELOJ.cola.push({ t: CR_RELOJ.t + Math.max(0, dt), fn }); }
function crReloj(dt) {   // avanza el reloj y ejecuta, en orden, lo que ya toca (lo que se programe ahora mismo también, si toca)
  const fin = CR_RELOJ.t + dt;
  for (;;) {
    let i = -1, mejor = Infinity;
    for (let k = 0; k < CR_RELOJ.cola.length; k++) if (CR_RELOJ.cola[k].t <= fin && CR_RELOJ.cola[k].t < mejor) { mejor = CR_RELOJ.cola[k].t; i = k; }
    if (i < 0) break;
    const e = CR_RELOJ.cola.splice(i, 1)[0]; CR_RELOJ.t = Math.max(CR_RELOJ.t, e.t); e.fn();
  }
  CR_RELOJ.t = fin;
}
const crPendientes = () => CR_RELOJ.cola.length > 0;
function crRelojVacio() { CR_RELOJ.cola.length = 0; }
const CR_CORR = { gen: null, espera: 0 };
function crArranca(gen) { CR_CORR.gen = gen; CR_CORR.espera = 0; crSigue(0); }
function crSigue(dt) {   // un paso del juego: el reloj y la corrutina en marcha (cada yield dice cuántos segundos esperar)
  crReloj(dt);
  if (!CR_CORR.gen) return;
  CR_CORR.espera -= dt;
  while (CR_CORR.gen && CR_CORR.espera <= 0) {
    const r = CR_CORR.gen.next();
    if (r.done) { CR_CORR.gen = null; break; }
    CR_CORR.espera += r.value || 0;
  }
}
const crOcupado = () => !!CR_CORR.gen;
function crParaTodo() { CR_CORR.gen = null; crRelojVacio(); }
// el simulador: hace avanzar el tiempo a saltos hasta que no queda nada pendiente
function crSimula() {
  let vueltas = 0;
  while ((CR_CORR.gen || crPendientes()) && vueltas++ < 200000) {
    let dt = CR_CORR.gen ? Math.max(0, CR_CORR.espera) : Infinity;
    for (const e of CR_RELOJ.cola) dt = Math.min(dt, Math.max(0, e.t - CR_RELOJ.t));
    crSigue(dt === Infinity ? 0 : dt + 1e-9);
  }
}

/* ---------- el tablero ---------- */
let CR_ID = 1;
// una ficha: c color (0-5; -1 sin color) · t tipo: 'n' normal, 'h'/'v' cohete, 'b' dinamita, 'l' láser, 'e' becario
// x, y: su casilla · ox, oy, mt, dur: de dónde viene y cuánto lleva de camino (para dibujarla) · lo demás es animación
function crNuevaFicha(c, t = 'n') { return { id: CR_ID++, c, t, x: 0, y: 0, ox: 0, oy: 0, mt: 1, dur: CR_TCAE, bote: 0, nace: 0, muere: 0, brillo: 0 }; }
const CR_T = { w: 8, h: 8, ok: [], p: [], cinta: [], traba: [], boca: [], fondo: [], salida: [], gen: null, colores: 5 };
const crDentro = (x, y) => x >= 0 && y >= 0 && x < CR_T.w && y < CR_T.h && CR_T.ok[y][x];
function crPon(p, x, y) { CR_T.p[y][x] = p; if (p) { p.x = x; p.y = y; } }

// arma el tablero a partir del dibujo del nivel: '.' casilla · '#' hueco · 't' casilla con cinta · 'i'/'I' StarBot congelado (1/2 capas)
// 'k' CajaBotín (3 capas) · 'e' becario · '1'-'6' una ficha fija de ese color (para el tutorial)
function crTableroNuevo(N) {
  const T = CR_T, filas = N.mapa; T.h = filas.length; T.w = filas[0].length; T.colores = N.colores || 5;
  T.ok = []; T.p = []; T.cinta = []; T.traba = [];
  for (let y = 0; y < T.h; y++) {
    T.ok.push([]); T.p.push([]); T.cinta.push([]); T.traba.push([]);
    for (let x = 0; x < T.w; x++) {
      const ch = filas[y][x];
      T.ok[y].push(ch !== '#'); T.p[y].push(null); T.cinta[y].push(ch === 't' ? 1 : 0);
      T.traba[y].push(ch === 'i' ? { t: 'hielo', vida: 1 } : ch === 'I' ? { t: 'hielo', vida: 2 } : ch === 'k' ? { t: 'caja', vida: 3 } : null);
    }
  }
  T.boca = []; T.fondo = []; T.salida = [];
  for (let x = 0; x < T.w; x++) {
    let a = -1, b = -1; for (let y = 0; y < T.h; y++) if (T.ok[y][x]) { if (a < 0) a = y; b = y; }
    T.boca.push(a); T.fondo.push(b); T.salida.push(!!(N.salidas && N.salidas.includes(x)));
  }
  crLlena(N);
}
const crColorAzar = () => Math.floor(Math.random() * CR_T.colores);
// llena las casillas vacías sin dejar 3 en raya, y repite hasta que haya al menos una jugada
function crLlena(N) {
  const T = CR_T;
  for (let intento = 0; intento < 80; intento++) {
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) {
      if (!T.ok[y][x] || T.traba[y][x]) { crPon(null, x, y); continue; }
      const ch = N.mapa[y][x];
      if (ch === 'e') { crPon(crNuevaFicha(-1, 'e'), x, y); continue; }
      if (ch >= '1' && ch <= '6') { crPon(crNuevaFicha(+ch - 1), x, y); continue; }
      let c, vueltas = 0;
      do { c = crColorAzar(); vueltas++; } while (vueltas < 30 && ((x > 1 && crColor(x - 1, y) === c && crColor(x - 2, y) === c) || (y > 1 && crColor(x, y - 1) === c && crColor(x, y - 2) === c)));
      crPon(crNuevaFicha(c), x, y);
    }
    if (!crRachas().length && crJugadas(1).length) break;
  }
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) { const p = T.p[y][x]; if (p) { p.ox = x; p.oy = y; p.mt = 1; } }
}

/* ---------- buscar combinaciones ---------- */
function crColor(x, y) {
  if (!crDentro(x, y) || CR_T.traba[y][x]) return -1;
  const p = CR_T.p[y][x];
  return p && !p.muere && p.c >= 0 && p.t !== 'l' && p.t !== 'e' ? p.c : -1;
}
function crRachas() {   // todas las líneas de 3 o más del mismo color: { d: 'h'|'v', c, cel: [[x,y]…] }
  const T = CR_T, R = [];
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w;) {
    const c = crColor(x, y); if (c < 0) { x++; continue; }
    let x2 = x + 1; while (x2 < T.w && crColor(x2, y) === c) x2++;
    if (x2 - x >= 3) R.push({ d: 'h', c, cel: Array.from({ length: x2 - x }, (_, i) => [x + i, y]) });
    x = x2;
  }
  for (let x = 0; x < T.w; x++) for (let y = 0; y < T.h;) {
    const c = crColor(x, y); if (c < 0) { y++; continue; }
    let y2 = y + 1; while (y2 < T.h && crColor(x, y2) === c) y2++;
    if (y2 - y >= 3) R.push({ d: 'v', c, cel: Array.from({ length: y2 - y }, (_, i) => [x, y + i]) });
    y = y2;
  }
  return R;
}
const crK = (x, y) => x + ',' + y;
function crGrupos(R) {   // junta las líneas que comparten casilla (una L o una T son un solo grupo)
  const padre = R.map((_, i) => i), raiz = i => (padre[i] === i ? i : (padre[i] = raiz(padre[i])));
  const dueno = {};
  R.forEach((r, i) => r.cel.forEach(([x, y]) => { const k = crK(x, y); if (dueno[k] !== undefined) padre[raiz(i)] = raiz(dueno[k]); else dueno[k] = i; }));
  const G = {};
  R.forEach((r, i) => { const g = (G[raiz(i)] = G[raiz(i)] || { rachas: [], cel: new Map(), c: r.c }); g.rachas.push(r); r.cel.forEach(([x, y]) => g.cel.set(crK(x, y), [x, y])); });
  return Object.values(G);
}
// qué especial sale de un grupo y dónde: 5 en línea → láser · L o T → dinamita · 4 → cohete
function crEspecialDe(g, mov) {
  const largo = Math.max(...g.rachas.map(r => r.cel.length)), hayH = g.rachas.some(r => r.d === 'h'), hayV = g.rachas.some(r => r.d === 'v');
  const t = largo >= 5 ? 'l' : hayH && hayV ? 'b' : largo === 4 ? '4' : null;
  if (!t) return null;
  const libre = ([x, y]) => { const p = CR_T.p[y][x]; return p && p.t === 'n'; };
  let pos = null;
  if (mov) for (const q of [mov.b, mov.a]) if (g.cel.has(crK(q[0], q[1])) && libre(q)) { pos = q; break; }
  if (!pos && t === 'b') { const h = g.rachas.filter(r => r.d === 'h').flatMap(r => r.cel.map(([x, y]) => crK(x, y))); for (const r of g.rachas) if (r.d === 'v') for (const q of r.cel) if (h.includes(crK(q[0], q[1])) && libre(q)) pos = q; }
  if (!pos) { const r = g.rachas.reduce((a, b) => (b.cel.length > a.cel.length ? b : a)), m = Math.floor((r.cel.length - 1) / 2); pos = [r.cel[m], r.cel[m + 1], ...r.cel].find(q => q && libre(q)) || null; }
  if (!pos) for (const q of g.cel.values()) if (libre(q)) { pos = q; break; }
  if (!pos) return null;
  let tipo = t;
  if (t === '4') { const larga = g.rachas.find(r => r.cel.length === 4); tipo = mov ? (mov.d === 'h' ? 'h' : 'v') : larga && larga.d === 'h' ? 'v' : 'h'; }
  return { t: tipo, pos };
}

/* ---------- despedir fichas, golpear casillas y activar especiales ---------- */
// ola: número de oleada en esta jugada (para los puntos) · causa: 'raya', 'golpe' o 'especial'
const CR_JUGADA = { ola: 1 };
function crDespide(x, y, causa) {
  const T = CR_T, p = T.p[y][x];
  if (!p || p.muere || p.t === 'e') return false;
  p.muere = 1e-6;
  if (T.cinta[y][x]) { T.cinta[y][x] = 0; crEv('cinta', x, y); }
  crEv('despide', p, x, y, causa);
  if (p.t === 'h' || p.t === 'v' || p.t === 'b' || p.t === 'l') crActiva(x, y, p);
  return true;
}
function crDanaTraba(x, y, causa) {
  const tb = CR_T.traba[y][x]; if (!tb) return;
  if (tb.golpe === CR_JUGADA.n && causa === 'vecino') return;   // un vecino solo la golpea una vez por oleada
  tb.golpe = CR_JUGADA.n; tb.vida--;
  crEv('traba', x, y, tb);
  if (tb.vida <= 0) { CR_T.traba[y][x] = null; crEv('rompe', x, y, tb.t); }
}
function crGolpea(x, y, fuente) {   // una explosión, un cohete o un láser llega a esta casilla
  if (!crDentro(x, y)) return;
  if (CR_T.traba[y][x]) { crDanaTraba(x, y, 'golpe'); return; }
  if (CR_T.cinta[y][x] && !CR_T.p[y][x]) { CR_T.cinta[y][x] = 0; crEv('cinta', x, y); }
  crEv('golpe', x, y, fuente);
  crDespide(x, y, 'especial');
}
function crGolpes(lista, fuente) {   // lista de [x, y, retraso]: cada casilla se golpea una sola vez (con el retraso más corto)
  const m = new Map();
  for (const [x, y, d] of lista) { if (!crDentro(x, y)) continue; const k = crK(x, y); if (!m.has(k) || m.get(k)[2] > d) m.set(k, [x, y, d]); }
  for (const [x, y, d] of m.values()) crProgramar(d, () => crGolpea(x, y, fuente));
}
function crMasComun() {
  const n = new Array(6).fill(0); let mejor = 0;
  for (let y = 0; y < CR_T.h; y++) for (let x = 0; x < CR_T.w; x++) { const c = crColor(x, y); if (c >= 0) n[c]++; }
  for (let c = 1; c < 6; c++) if (n[c] > n[mejor]) mejor = c;
  return mejor;
}
function crActiva(x, y, p, color) {
  const T = CR_T;
  if (p.t === 'h' || p.t === 'v') {
    crEv('cohete', x, y, p.t, p.c);
    const largo = Math.max(T.w, T.h), L = [];
    for (let k = 1; k < largo; k++) for (const s of [-1, 1]) L.push(p.t === 'h' ? [x + s * k, y, k * 0.035] : [x, y + s * k, k * 0.035]);
    crGolpes(L, 'cohete');
  } else if (p.t === 'b') {
    crEv('dinamita', x, y, p.c, 2);
    const L = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 2 && (dx || dy)) L.push([x + dx, y + dy, 0.1]);
    crGolpes(L, 'dinamita');
  } else if (p.t === 'l') {
    const c = color === undefined ? crMasComun() : color, blancos = [];
    for (let yy = 0; yy < T.h; yy++) for (let xx = 0; xx < T.w; xx++) if (crColor(xx, yy) === c) blancos.push([xx, yy]);
    crEv('laser', x, y, c, blancos);
    blancos.forEach(([bx, by], i) => crProgramar(0.12 + i * 0.03, () => crGolpea(bx, by, 'laser')));
  }
}
// dos especiales juntos (o el láser con cualquier ficha): el centro es la casilla adonde se arrastró la ficha
function crCombo(a, b, x, y) {
  const T = CR_T, es = t => t === 'h' || t === 'v' || t === 'b';
  const quita = q => { q.muere = 1e-6; if (T.cinta[q.y][q.x]) { T.cinta[q.y][q.x] = 0; crEv('cinta', q.x, q.y); } crEv('despide', q, q.x, q.y, 'combo'); };
  if (a.t === 'l' && b.t === 'l') {
    quita(a); quita(b); crEv('combo', 'll', x, y);
    const L = []; for (let yy = 0; yy < T.h; yy++) for (let xx = 0; xx < T.w; xx++) L.push([xx, yy, 0.25 + Math.hypot(xx - x, yy - y) * 0.06]);
    crGolpes(L, 'todo');
    return true;
  }
  if (a.t === 'l' || b.t === 'l') {
    const L = a.t === 'l' ? a : b, o = a.t === 'l' ? b : a;
    if (o.t === 'e') return false;
    quita(L);
    if (o.t === 'n') { crEv('combo', 'l', L.x, L.y); crActiva(L.x, L.y, { t: 'l' }, o.c); return true; }
    // láser + cohete o dinamita: todas las de ese color se convierten y estallan una detrás de otra
    const lista = [];
    for (let yy = 0; yy < T.h; yy++) for (let xx = 0; xx < T.w; xx++) if (crColor(xx, yy) === o.c) lista.push(T.p[yy][xx]);
    crEv('combo', o.t === 'b' ? 'lb' : 'lh', L.x, L.y, o.c, lista.map(q => [q.x, q.y]));
    lista.forEach((q, i) => { crProgramar(0.15 + i * 0.04, () => { if (q.muere) return; q.t = o.t === 'b' ? 'b' : Math.random() < 0.5 ? 'h' : 'v'; crEv('convierte', q); }); });
    lista.forEach((q, i) => crProgramar(0.15 + lista.length * 0.04 + 0.35 + i * 0.09, () => { if (!q.muere && T.p[q.y][q.x] === q) crDespide(q.x, q.y, 'especial'); }));
    return true;
  }
  if (es(a.t) && es(b.t)) {
    quita(a); quita(b);
    const bombas = (a.t === 'b') + (b.t === 'b');
    const L = [], largo = Math.max(T.w, T.h);
    if (bombas === 2) {
      crEv('combo', 'bb', x, y);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 10) L.push([x + dx, y + dy, 0.12 + Math.hypot(dx, dy) * 0.03]);
      crGolpes(L, 'dinamita');
    } else if (bombas === 1) {
      crEv('combo', 'hb', x, y);
      for (let k = 0; k < largo; k++) for (const s of [-1, 1]) for (let d = -1; d <= 1; d++) L.push([x + s * k, y + d, 0.05 + k * 0.035], [x + d, y + s * k, 0.05 + k * 0.035]);
      crGolpes(L, 'cohete');
    } else {
      crEv('combo', 'hh', x, y);
      for (let k = 0; k < largo; k++) for (const s of [-1, 1]) L.push([x + s * k, y, k * 0.035], [x, y + s * k, k * 0.035]);
      crGolpes(L, 'cohete');
    }
    return true;
  }
  return false;
}

/* ---------- una oleada: despedir las líneas y crear los especiales ---------- */
function crAplicaGrupos(G, mov) {
  const T = CR_T, nuevos = [];
  for (const g of G) {
    const esp = crEspecialDe(g, mov);
    const dano = new Set();
    for (const [x, y] of g.cel.values()) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = crK(x + dx, y + dy); if (!dano.has(k) && crDentro(x + dx, y + dy) && T.traba[y + dy][x + dx]) { dano.add(k); crDanaTraba(x + dx, y + dy, 'vecino'); } }
      if (esp && esp.pos[0] === x && esp.pos[1] === y) continue;
      crDespide(x, y, 'raya');
    }
    crEv('raya', g, esp);
    if (esp) {
      const [x, y] = esp.pos, p = T.p[y][x];
      if (T.cinta[y][x]) { T.cinta[y][x] = 0; crEv('cinta', x, y); }
      nuevos.push({ p, t: esp.t, x, y, cel: [...g.cel.values()] });
    }
  }
  for (const n of nuevos) { n.p.t = n.t; if (n.t === 'l') n.p.c = -1; n.p.nace = 1; crEv('especial', n.p, n.x, n.y, n.cel); }
}
function crRetiraMuertos() {
  const T = CR_T; let n = 0;
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) { const p = T.p[y][x]; if (p && p.muere) { T.p[y][x] = null; n++; } }
  return n;
}

/* ---------- caer y rellenar ---------- */
const crLibre = (x, y) => crDentro(x, y) && !CR_T.p[y][x] && !CR_T.traba[y][x];
function crAlimentada(x, y) {   // ¿le llegará algo a esta casilla vacía desde arriba (una ficha o la boca de la columna)?
  for (let yy = y - 1; ; yy--) {
    if (yy < CR_T.boca[x]) return true;
    if (!CR_T.ok[yy][x] || CR_T.traba[yy][x]) return false;
    if (CR_T.p[yy][x]) return true;
  }
}
function crMueve(p, x0, y0, x1, y1, dur = CR_TCAE) {
  const T = CR_T; T.p[y0][x0] = null; T.p[y1][x1] = p;
  p.ox = crVisX(p); p.oy = crVisY(p); p.x = x1; p.y = y1; p.mt = 0; p.dur = dur;
}
const crSuave = k => k;   // al caer, a velocidad constante
function crVisX(p) { return p.mt >= 1 ? p.x : p.ox + (p.x - p.ox) * crSuave(p.mt); }
function crVisY(p) { return p.mt >= 1 ? p.y : p.oy + (p.y - p.oy) * crSuave(p.mt); }
let CR_LADO = false;
const CR_CAYENDO = new Set();
function crPasoCaida() {
  const T = CR_T, ya = new Set(); let movio = false;
  for (let y = T.h - 2; y >= 0; y--) for (let x = 0; x < T.w; x++) {
    const p = T.p[y][x]; if (!p || T.traba[y][x] || !T.ok[y][x]) continue;
    if (crLibre(x, y + 1)) { crMueve(p, x, y, x, y + 1); ya.add(p); movio = true; }
  }
  CR_LADO = !CR_LADO;
  for (let y = T.h - 1; y >= 1; y--) for (let x = 0; x < T.w; x++) {
    if (!crLibre(x, y) || crAlimentada(x, y)) continue;
    for (const dx of CR_LADO ? [-1, 1] : [1, -1]) {
      const sx = x + dx, sy = y - 1; if (!crDentro(sx, sy)) continue;
      const p = T.p[sy][sx]; if (!p || ya.has(p) || T.traba[sy][sx] || crLibre(sx, sy + 1)) continue;
      crMueve(p, sx, sy, x, y); ya.add(p); movio = true; break;
    }
  }
  for (let x = 0; x < T.w; x++) {
    const y = T.boca[x]; if (y < 0 || !crLibre(x, y)) continue;
    const p = T.gen ? T.gen(x) : crNuevaFicha(crColorAzar());
    T.p[y][x] = p; p.x = x; p.y = y; p.ox = x; p.oy = y - 1; p.mt = 0; p.dur = CR_TCAE; ya.add(p); movio = true;
  }
  for (const p of CR_CAYENDO) if (!ya.has(p)) { CR_CAYENDO.delete(p); p.bote = 1; crEv('aterriza', p); }
  for (const p of ya) CR_CAYENDO.add(p);
  return movio;
}
function* crCaer() {
  while (crPasoCaida()) yield CR_TCAE;
  for (const p of CR_CAYENDO) { p.bote = 1; crEv('aterriza', p); }
  CR_CAYENDO.clear();
}
// becarios que han llegado abajo del todo en una columna con SALIDA
function crRescata() {
  const T = CR_T; let n = 0;
  for (let x = 0; x < T.w; x++) {
    const y = T.fondo[x]; if (y < 0 || !T.salida[x]) continue;
    const p = T.p[y][x]; if (p && p.t === 'e' && !p.muere) { p.muere = 1e-6; crEv('rescate', p, x, y); n++; }
  }
  return n;
}

/* ---------- jugadas posibles, pista y barajar ---------- */
function crHayRachaEn(x, y) {
  const c = crColor(x, y); if (c < 0) return 0;
  let a = x, b = x; while (crColor(a - 1, y) === c) a--; while (crColor(b + 1, y) === c) b++;
  let d = y, e = y; while (crColor(x, d - 1) === c) d--; while (crColor(x, e + 1) === c) e++;
  const h = b - a + 1, v = e - d + 1;
  return (h >= 3 ? h : 0) + (v >= 3 ? v : 0);
}
const crMovible = (x, y) => crDentro(x, y) && !CR_T.traba[y][x] && CR_T.p[y][x] && !CR_T.p[y][x].muere;
// las jugadas que hacen algo: { a, b, valor } (valor: más o menos cuántas fichas se van; sirve para la pista y el simulador)
function crJugadas(max = 999) {
  const T = CR_T, out = [], esp = t => t === 'h' || t === 'v' || t === 'b';
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const x2 = x + dx, y2 = y + dy;
    if (!crMovible(x, y) || !crMovible(x2, y2)) continue;
    const A = T.p[y][x], B = T.p[y2][x2];
    let valor = 0;
    if (A.t === 'l' || B.t === 'l') { if (A.t === 'e' || B.t === 'e') continue; valor = A.t === 'l' && B.t === 'l' ? 60 : 12 + (esp(A.t) || esp(B.t) ? 14 : 0); }
    else if (esp(A.t) && esp(B.t)) valor = 18;
    else {
      T.p[y][x] = B; T.p[y2][x2] = A;
      const v1 = crHayRachaEn(x, y), v2 = crHayRachaEn(x2, y2);
      T.p[y][x] = A; T.p[y2][x2] = B;
      if (!v1 && !v2) continue;
      valor = v1 + v2 + (v1 >= 4 || v2 >= 4 ? 4 : 0) + (v1 >= 5 || v2 >= 5 ? 6 : 0);
    }
    out.push({ a: [x, y], b: [x2, y2], valor });
    if (out.length >= max) return out;
  }
  return out;
}
function crBaraja() {   // «reestructuración de plantilla»: mezcla las fichas (los becarios se quedan) hasta que no haya 3 en raya y sí jugadas
  const T = CR_T, sitios = [], fichas = [];
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) { const p = T.p[y][x]; if (p && !T.traba[y][x] && p.t !== 'e') { sitios.push([x, y]); fichas.push(p); } }
  for (let intento = 0; intento < 120; intento++) {
    shuffle(fichas);
    if (intento > 60) for (const p of fichas) if (p.t === 'n') p.c = crColorAzar();
    sitios.forEach(([x, y], i) => { T.p[y][x] = fichas[i]; });
    if (!crRachas().length && crJugadas(1).length) break;
  }
  sitios.forEach(([x, y], i) => { const p = fichas[i]; p.ox = crVisX(p); p.oy = crVisY(p); p.x = x; p.y = y; p.mt = 0; p.dur = 0.45; });
}

/* ---------- una jugada entera: intercambio, oleadas, caídas y rescates ---------- */
function* crResuelve(mov) {
  let ola = 0;
  for (;;) {
    const G = crGrupos(crRachas());
    if (G.length) {
      ola++; CR_JUGADA.ola = ola; CR_JUGADA.n = (CR_JUGADA.n || 0) + 1;
      crEv('ola', ola);
      crAplicaGrupos(G, ola === 1 ? mov : null);
    } else if (!crPendientes() && !crHayMuertos()) {
      if (crRescata()) { yield CR_TPOP + 0.12; crRetiraMuertos(); yield* crCaer(); continue; }
      return ola;
    }
    while (crPendientes()) yield 0.03;
    yield CR_TPOP;
    crRetiraMuertos();
    yield* crCaer();
    if (crRescata()) { yield CR_TPOP + 0.12; crRetiraMuertos(); yield* crCaer(); }
  }
}
function crHayMuertos() { for (let y = 0; y < CR_T.h; y++) for (let x = 0; x < CR_T.w; x++) { const p = CR_T.p[y][x]; if (p && p.muere) return true; } return false; }
// mueve la ficha de (ax,ay) a (bx,by). Devuelve (en r.vale) si la jugada valía; si no, las fichas vuelven a su sitio
function* crJugada(ax, ay, bx, by, r = {}) {
  const T = CR_T, A = T.p[ay][ax], B = T.p[by][bx];
  r.vale = false;
  if (!A || !B || A.muere || B.muere || T.traba[ay][ax] || T.traba[by][bx]) return;
  crMueve(A, ax, ay, bx, by, CR_TCAMBIO); T.p[ay][ax] = B; B.ox = crVisX(B); B.oy = crVisY(B); B.x = ax; B.y = ay; B.mt = 0; B.dur = CR_TCAMBIO;
  crEv('cambio', A, B);
  yield CR_TCAMBIO;
  CR_JUGADA.ola = 1; CR_JUGADA.n = (CR_JUGADA.n || 0) + 1;
  const esp = t => t === 'h' || t === 'v' || t === 'b';
  if (A.t === 'l' || B.t === 'l' || (esp(A.t) && esp(B.t))) {
    if (crCombo(A, B, bx, by)) { r.vale = true; crEv('vale'); yield* crResuelve(null); return; }
  }
  if (crHayRachaEn(bx, by) || crHayRachaEn(ax, ay)) { r.vale = true; crEv('vale'); yield* crResuelve({ a: [ax, ay], b: [bx, by], d: ay === by ? 'h' : 'v' }); return; }
  crEv('no-vale', A, B);
  crMueve(A, bx, by, ax, ay, CR_TCAMBIO); T.p[by][bx] = B; B.ox = crVisX(B); B.oy = crVisY(B); B.x = bx; B.y = by; B.mt = 0; B.dur = CR_TCAMBIO;
  yield CR_TCAMBIO;
}
// el martillo: despide una ficha (o le quita una capa a una traba) sin gastar movimiento
function* crMartillo(x, y) {
  CR_JUGADA.ola = 1; CR_JUGADA.n = (CR_JUGADA.n || 0) + 1;
  crEv('martillo', x, y);
  yield 0.18;
  if (CR_T.traba[y][x]) crDanaTraba(x, y, 'golpe');
  else { const p = CR_T.p[y][x]; if (p && p.t === 'e') return; crGolpea(x, y, 'martillo'); }
  yield* crResuelve(null);
}

;
// Fans of Crush · NIVELES: la Escalera Corporativa. Cada nivel es un dibujo del tablero, los movimientos, los colores, los objetivos,
// las estrellas (puntos para 1, 2 y 3) y el memorándum satírico de Microblizz que sale antes de jugar.
// Dibujo: '.' casilla · '#' hueco · 't' cinta de CANCELADO · 'i'/'I' StarBot congelado (1/2 capas) · 'k' CajaBotín · 'e' becario
// '1'-'6': una ficha fija de ese animal (el nivel 1 viene entero dibujado para el tutorial)
// Objetivos: { t: 'color', c, n } juntar caras · 'puntos' · 'cinta' · 'hielo' · 'caja' · 'becario' (n) · 'jefe'
'use strict';
const CR_LISO = ['........', '........', '........', '........', '........', '........', '........', '........'];
const CR_PLANTAS = [
  { n: 'PLANTA 1', nombre: 'Cubículos de becarios', desde: 1, hasta: 15 },
  { n: 'PLANTA 2', nombre: 'Contabilidad creativa', desde: 16, hasta: 30, obras: true },
];
const CR_NIVELES = [
  { id: 1, nombre: 'Onboarding', movs: 18, colores: 5, mapa: ['31322323', '13325113', '24215441', '25511442', '35131123', '14432232', '52121221', '11422335'], obj: [{ t: 'color', c: 0, n: 20 }], est: [7500, 11000, 13500], musica: 'animales',
    memo: 'Bienvenido a Microblizz. Tu primera tarea: juntar CrazyBunnies hasta que Recursos Humanos te pierda la pista.',
    lola: 'Arrastra una ficha para juntar 3 caras iguales en línea. Las que se mueven son una buena jugada.' },
  { id: 2, nombre: 'Reunión que pudo ser un email', movs: 18, colores: 5, mapa: CR_LISO, obj: [{ t: 'color', c: 2, n: 22 }, { t: 'color', c: 1, n: 22 }], est: [7000, 11500, 14000], musica: 'streamers',
    memo: 'La reunión dura tres horas y no tiene orden del día. Junta SlyFoxes y MeerCats para escaparte antes del turno de preguntas.',
    lola: 'Junta 4 en línea y sale un cohete Chaos Jump: barre una fila entera. Recursos Humanos odia los cohetes.' },
  { id: 3, nombre: 'Café de máquina', movs: 14, colores: 5, mapa: ['........', '........', '..tttt..', '..tttt..', '..tttt..', '..tttt..', '........', '........'], obj: [{ t: 'cinta' }], est: [7000, 10500, 13000], musica: 'memes',
    memo: 'La máquina del café está precintada con cinta de CANCELADO. Quita toda la cinta: sin café no hay productividad.',
    lola: 'La cinta se quita juntando caras encima de ella. Los especiales también la arrancan.' },
  { id: 4, nombre: 'Team building obligatorio', movs: 18, colores: 5, mapa: ['........', '........', '........', '........', '.i.ii.i.', '........', 'I.i..i.I', '........'], obj: [{ t: 'hielo' }], est: [8500, 13500, 17000], musica: 'animales',
    memo: 'Los StarBots se han quedado congelados en la actividad de confianza. Rompe el hielo (literalmente).',
    lola: 'Un StarBot congelado se rompe juntando caras justo a su lado. Los especiales le dan de lleno.' },
  { id: 5, nombre: 'Evaluación de desempeño', movs: 20, colores: 5, mapa: CR_LISO, obj: [{ t: 'puntos', n: 9000 }], est: [9000, 14500, 16500], musica: 'heroes',
    memo: 'Tu evaluación depende de una cifra que nadie entiende. Consigue los puntos y sonríe a la cámara.',
    lola: 'Junta en forma de L o de T y sale la dinamita de BoomBeaver: explota todo lo que tiene alrededor.' },
  { id: 6, nombre: 'Becarios en la fotocopiadora', movs: 22, colores: 5, mapa: ['..e..e..', '........', '........', '........', '........', '........', '........', '........'], salidas: [0, 1, 2, 3, 4, 5, 6, 7], obj: [{ t: 'becario', n: 2 }], est: [9500, 14500, 17500], musica: 'streamers',
    memo: 'Dos becarios llevan desde marzo atascados en la fotocopiadora. Bájalos hasta la SALIDA antes de que les pidan otro café.',
    lola: 'Los becarios no se juntan con nadie: despide lo que tienen debajo para que bajen hasta la SALIDA.' },
  { id: 7, nombre: 'Reorganización', movs: 15, colores: 5, mapa: ['##....##', '#......#', '..tttt..', '.tt..tt.', '.tt..tt.', '..tttt..', '#......#', '##....##'], obj: [{ t: 'cinta' }], est: [5500, 10000, 12000], musica: 'ciber',
    memo: 'La empresa se reorganiza por quinta vez este mes. El organigrama tiene forma de rombo y cinta por todas partes.' },
  { id: 8, nombre: 'Viernes de despidos', movs: 21, colores: 6, mapa: ['........', '........', '........', '.I....I.', '...II...', '.I....I.', '........', '........'], obj: [{ t: 'color', c: 3, n: 20 }, { t: 'hielo' }], est: [6500, 9500, 11500], musica: 'nomuertos',
    memo: 'Viernes, 17:59. Los StarBots de seguridad están helados y los MadSquirrels, muy nerviosos.',
    lola: 'Estos StarBots llevan doble capa de hielo: hay que darles dos veces.' },
  { id: 9, nombre: 'KPI imposible', movs: 25, colores: 6, mapa: CR_LISO, obj: [{ t: 'puntos', n: 8000 }, { t: 'color', c: 5, n: 20 }], est: [8000, 12000, 13500], musica: 'memes',
    memo: 'El nuevo KPI es «más». Más puntos y más MechaVacas. Nadie sabe cuántos, pero todos.',
    lola: 'Junta 5 en línea y sale la lápida del Láser IP Burial: cámbiala con una cara y entierra a todas las iguales.' },
  { id: 10, nombre: 'Cajas de botín', movs: 16, colores: 5, mapa: ['........', '........', '........', 'k..kk..k', '........', '.k....k.', '........', '........'], obj: [{ t: 'caja' }], est: [6500, 11500, 14000], musica: 'heroes',
    memo: 'Microblizz mete los finiquitos en cajas de botín. Ábrelas a golpes: dentro puede haber cualquier cosa (sobre todo nada).',
    lola: 'Las CajaBotín aguantan tres golpes. El número dice cuántos le quedan.' },
  { id: 11, nombre: 'Reunión de sinergias', movs: 26, colores: 5, mapa: ['...e....', 'e.......', '........', 'tt....tt', 'tt....tt', '..t..t..', '..t..t..', '........'], salidas: [0, 1, 2, 3, 4, 5, 6, 7], becarios: 1, obj: [{ t: 'becario', n: 3 }, { t: 'cinta' }], est: [14000, 21000, 24500], musica: 'streamers',
    memo: 'Tres becarios han entrado en una reunión de sinergias y no encuentran la salida. En realidad, nadie la encuentra.' },
  { id: 12, nombre: 'Auditoría sorpresa', movs: 19, colores: 6, mapa: ['........', '........', '.i....i.', '..I..I..', '...ii...', '..I..I..', '.i....i.', '........'], obj: [{ t: 'hielo' }, { t: 'color', c: 4, n: 20 }], est: [5500, 10000, 11500], musica: 'ciber',
    memo: 'Llegan los auditores. Esconde las pruebas: rompe los StarBots y junta JunkCoons con cara de inocente.' },
  { id: 13, nombre: 'Recorte de presupuesto', movs: 19, colores: 5, mapa: ['..t..t..', '.tt..tt.', '#tt..tt#', '##t..t##', '##t..t##', '#tt..tt#', '.tt..tt.', '..t..t..'], obj: [{ t: 'cinta' }], est: [8000, 11500, 14500], musica: 'nomuertos',
    memo: 'Han recortado el presupuesto y, de paso, la mesa. Quita la cinta de CANCELADO de lo que queda.' },
  { id: 14, nombre: 'Cierre trimestral', movs: 23, colores: 5, mapa: ['..e..e..', '........', 'k......k', '..I..I..', '........', '..I..I..', 'k......k', '........'], salidas: [0, 1, 2, 3, 4, 5, 6, 7], obj: [{ t: 'becario', n: 2 }, { t: 'caja' }, { t: 'hielo' }], est: [13500, 18500, 21500], musica: 'heroes',
    memo: 'Cierre del trimestre: becarios, cajas y StarBots a la vez. Si sobrevives, te regalan una taza con el logo.' },
  { id: 15, nombre: 'Jefe de RRHH: SurvivalBot', movs: 24, colores: 5, mapa: ['........', '........', '........', '..i..i..', '........', '........', '........', '........'], obj: [{ t: 'jefe' }], est: [18500, 24000, 27000], musica: 'boss0', jefe: { vida: 420, cada: 3 },
    memo: 'SurvivalBot, el nuevo jefe de Recursos Humanos, ha sido programado para congelar sueldos. Desconéctalo antes de que se le acabe la batería a tu paciencia.',
    lola: 'Cada cara que despides le quita vida al jefe. Cada pocos movimientos congela fichas: rómpelas o te quedas sin sitio.' },
];
const crNivel = id => CR_NIVELES.find(n => n.id === id);
// nombres de los objetivos (para el memorándum y la ventana de derrota)
function crTextoObjetivo(o) {
  if (o.t === 'color') return tr(`Junta ${o.n} ${tr(CR_FICHAS[o.c].np)}`);
  if (o.t === 'puntos') return tr(`Consigue ${fmt(o.n)} puntos`);
  if (o.t === 'cinta') return tr('Quita toda la cinta de CANCELADO');
  if (o.t === 'hielo') return tr('Rompe todos los StarBots congelados');
  if (o.t === 'caja') return tr('Abre todas las CajaBotín');
  if (o.t === 'becario') return tr(`Rescata ${o.n} becarios`);
  if (o.t === 'jefe') return tr('Despide a SurvivalBot');
  return '';
}

;
// Fans of Crush · PARTIDA: las reglas de un nivel. Movimientos, objetivos, puntos, estrellas, el jefe de RRHH, las HORAS EXTRA,
// los potenciadores y el final (ganar o perder). No dibuja nada: avisa con crEv y los efectos y las pantallas lo cuentan.
'use strict';
const CR_P = { N: null, movs: 0, puntos: 0, obj: [], estado: 'nada', jefe: null, bec: null, horas: 0, mas5: 0, estrellas: 0, quieto: 0, pista: null, premio: null, mejorOla: 0 };
const CR_PUNTOS = { ficha: 30, especial: 60, cinta: 50, capa: 20, traba: 120, becario: 1000, h: 120, v: 120, b: 200, l: 300, hora: 300 };

function crCuenta(fn) { let n = 0; for (let y = 0; y < CR_T.h; y++) for (let x = 0; x < CR_T.w; x++) if (fn(x, y)) n++; return n; }
function crEmpieza(id) {
  const N = crNivel(id); if (!N) return false;
  crParaTodo(); CR_CAYENDO.clear();
  Object.assign(CR_P, { N, movs: N.movs, puntos: 0, estado: 'jugando', horas: 0, mas5: 0, estrellas: 0, quieto: 0, pista: null, premio: null, mejorOla: 0 });
  CR_T.gen = crGenera;
  crTableroNuevo(N);
  CR_P.obj = N.obj.map(o => ({ t: o.t, c: o.c, n: o.n || 0, hecho: 0, total: o.n || 0 }));
  for (const o of CR_P.obj) {
    if (o.t === 'cinta') o.total = crCuenta((x, y) => CR_T.cinta[y][x]);
    if (o.t === 'hielo') o.total = crCuenta((x, y) => CR_T.traba[y][x] && CR_T.traba[y][x].t === 'hielo');
    if (o.t === 'caja') o.total = crCuenta((x, y) => CR_T.traba[y][x] && CR_T.traba[y][x].t === 'caja');
  }
  CR_P.bec = { tablero: crCuenta((x, y) => CR_T.p[y][x] && CR_T.p[y][x].t === 'e'), quedan: N.becarios || 0 };
  CR_P.jefe = N.jefe ? { vida: N.jefe.vida, max: N.jefe.vida, cada: N.jefe.cada, cuenta: N.jefe.cada, golpe: 0 } : null;
  crEv('empieza', N);
  return true;
}
const crObjListo = o => (o.t === 'puntos' ? CR_P.puntos >= o.n : o.t === 'jefe' ? CR_P.jefe && CR_P.jefe.vida <= 0 : o.hecho >= o.total);
const crTodoListo = () => CR_P.obj.every(crObjListo);
// las fichas nuevas que caen por arriba: casi siempre una cara al azar; a veces, un becario (si el nivel tiene más por salir)
function crGenera(x) {
  const B = CR_P.bec;
  if (B && B.quedan > 0 && B.tablero < 2 && CR_P.movs < CR_P.N.movs - 2 && Math.random() < 0.1) { B.quedan--; B.tablero++; return crNuevaFicha(-1, 'e'); }
  return crNuevaFicha(crColorAzar());
}

/* ---------- lo que cuenta: puntos, objetivos y el jefe ---------- */
const crMult = () => 1 + 0.5 * (CR_JUGADA.ola - 1);
function crSuma(n) { CR_P.puntos += Math.round(n); }
function crDanaJefe(n, x, y) {
  const J = CR_P.jefe; if (!J || J.vida <= 0) return;
  J.vida = Math.max(0, J.vida - n); J.golpe = 1;
  crEv('jefe-golpe', n, x, y);
}
crOye('despide', (p, x, y, causa) => {
  const especial = p.t !== 'n';
  crSuma((especial ? CR_PUNTOS.especial : CR_PUNTOS.ficha) * crMult());
  for (const o of CR_P.obj) if (o.t === 'color' && o.c === p.c && o.hecho < o.total) { o.hecho++; crEv('objetivo', o, p, x, y); break; }
  crDanaJefe(especial ? 3 : 1, x, y);
});
crOye('cinta', (x, y) => { crSuma(CR_PUNTOS.cinta); const o = CR_P.obj.find(q => q.t === 'cinta'); if (o && o.hecho < o.total) { o.hecho++; crEv('objetivo', o, null, x, y); } });
crOye('traba', () => crSuma(CR_PUNTOS.capa));
crOye('rompe', (x, y, t) => {
  crSuma(CR_PUNTOS.traba);
  const o = CR_P.obj.find(q => q.t === t); if (o && o.hecho < o.total) { o.hecho++; crEv('objetivo', o, null, x, y); }
  crDanaJefe(3, x, y);
});
crOye('rescate', (p, x, y) => {
  crSuma(CR_PUNTOS.becario); if (CR_P.bec) CR_P.bec.tablero--;
  const o = CR_P.obj.find(q => q.t === 'becario'); if (o && o.hecho < o.total) { o.hecho++; crEv('objetivo', o, p, x, y); }
});
crOye('especial', p => crSuma(CR_PUNTOS[p.t] || 0));
crOye('ola', n => { CR_P.mejorOla = Math.max(CR_P.mejorOla, n); });

/* ---------- el turno ---------- */
function crIntenta(ax, ay, bx, by) {
  if (CR_P.estado !== 'jugando' || crOcupado()) return false;
  if (!crMovible(ax, ay) || !crMovible(bx, by) || Math.abs(ax - bx) + Math.abs(ay - by) !== 1) return false;
  CR_P.quieto = 0; CR_P.pista = null;
  crArranca(crTurno(ax, ay, bx, by));
  return true;
}
function* crTurno(ax, ay, bx, by) {
  const r = {};
  yield* crJugada(ax, ay, bx, by, r);
  if (!r.vale) return;
  CR_P.movs--; crEv('movs', CR_P.movs);
  yield* crTrasJugada(true);
}
function* crTrasJugada(gasta) {
  if (crTodoListo()) { yield* crHorasExtra(); crGana(); return; }
  if (CR_P.movs <= 0) { crPierde(); return; }
  const J = CR_P.jefe;
  if (gasta && J && J.vida > 0 && --J.cuenta <= 0) yield* crJefeAtaca();
  if (!crJugadas(1).length) yield* crReestructura();
}
function* crReestructura() { crEv('baraja'); yield 0.7; crBaraja(); yield 0.6; yield* crResuelve(null); }
// el jefe de RRHH: «congelación salarial». Cambia unas cuantas caras por StarBots congelados
function* crJefeAtaca() {
  const J = CR_P.jefe, mitad = J.vida <= J.max / 2, n = mitad ? 4 : 3, sitios = [];
  for (let y = 0; y < CR_T.h; y++) for (let x = 0; x < CR_T.w; x++) { const p = CR_T.p[y][x]; if (p && p.t === 'n' && !p.muere && !CR_T.traba[y][x] && y > CR_T.boca[x]) sitios.push([x, y]); }   // nunca en la boca de una columna: la dejaría sin fichas nuevas
  shuffle(sitios); const elegidos = sitios.slice(0, n);
  J.cuenta = mitad ? Math.max(2, J.cada - 1) : J.cada;
  crEv('jefe-ataca', elegidos);
  yield 0.75;
  for (const [x, y] of elegidos) { CR_T.p[y][x] = null; CR_T.traba[y][x] = { t: 'hielo', vida: 1 }; crEv('congela', x, y); }
  yield 0.45;
}
// HORAS EXTRA: los movimientos que sobran se convierten en cohetes y después estalla todo lo especial que quede
function* crHorasExtra() {
  if (CR_P.movs > 0) {
    crEv('horas-extra', CR_P.movs);
    yield 1.2;
    while (CR_P.movs > 0) {
      const lista = [];
      for (let y = 0; y < CR_T.h; y++) for (let x = 0; x < CR_T.w; x++) { const p = CR_T.p[y][x]; if (p && p.t === 'n' && !p.muere && !CR_T.traba[y][x]) lista.push(p); }
      if (!lista.length) break;
      const p = lista[Math.floor(Math.random() * lista.length)];
      p.t = Math.random() < 0.5 ? 'h' : 'v'; p.nace = 1;
      CR_P.movs--; CR_P.horas++; crSuma(CR_PUNTOS.hora); crEv('horas-mov', p, CR_P.movs);
      yield 0.12;
    }
    yield 0.4;
  }
  for (let vuelta = 0; vuelta < 40; vuelta++) {
    const esp = [];
    for (let y = 0; y < CR_T.h; y++) for (let x = 0; x < CR_T.w; x++) { const p = CR_T.p[y][x]; if (p && !p.muere && p.t !== 'n' && p.t !== 'e' && !CR_T.traba[y][x]) esp.push(p); }
    if (!esp.length) break;
    CR_JUGADA.ola = 1; CR_JUGADA.n = (CR_JUGADA.n || 0) + 1;
    esp.forEach((p, i) => crProgramar(i * 0.07, () => { if (!p.muere && CR_T.p[p.y][p.x] === p) crDespide(p.x, p.y, 'especial'); }));
    yield* crResuelve(null);
  }
}
function crGana() {
  const N = CR_P.N, est = CR_P.puntos >= N.est[2] ? 3 : CR_P.puntos >= N.est[1] ? 2 : 1;
  CR_P.estado = 'gana'; CR_P.estrellas = est;
  const antes = SAVE.niveles[N.id] || { e: 0, p: 0 }, primera = !antes.e;
  const nuevas = Math.max(0, est - antes.e), oro = 30 + 15 * est + 10 * CR_P.horas + (primera ? 50 : 0);
  SAVE.niveles[N.id] = { e: Math.max(antes.e, est), p: Math.max(antes.p, CR_P.puntos) };
  SAVE.oro += oro; SAVE.maletin += nuevas;
  CR_P.premio = { oro, nuevas, primera, record: CR_P.puntos > antes.p && !primera };
  crGuarda();
  crEv('gana', CR_P);
}
function crPierde() { CR_P.estado = 'pierde'; crEv('pierde', CR_P); }
// la segunda oportunidad: +5 movimientos (con un café o con oro) y se sigue donde estaba
function crMasMovs(n) {
  CR_P.movs += n; CR_P.mas5++; CR_P.estado = 'jugando'; crEv('movs', CR_P.movs); crEv('cafe', n);
  if (!crJugadas(1).length) crArranca(crReestructura());
}

/* ---------- los potenciadores ---------- */
function crPuedePote(tipo) { return CR_P.estado === 'jugando' && !crOcupado() && (SAVE.potes[tipo] || 0) > 0; }
function crUsaPote(tipo, x, y) {
  if (!crPuedePote(tipo)) return false;
  if (tipo === 'martillo') {
    if (!crDentro(x, y)) return false;
    const p = CR_T.p[y][x]; if (!CR_T.traba[y][x] && (!p || p.t === 'e' || p.muere)) return false;
    SAVE.potes.martillo--; crGuarda(); CR_P.quieto = 0; CR_P.pista = null;
    crArranca((function* () { yield* crMartillo(x, y); yield* crTrasJugada(false); })());
  } else if (tipo === 'cafe') {
    SAVE.potes.cafe--; crGuarda(); CR_P.movs += 5; crEv('movs', CR_P.movs); crEv('cafe', 5);
  } else if (tipo === 'mezcla') {
    SAVE.potes.mezcla--; crGuarda(); CR_P.quieto = 0; CR_P.pista = null;
    crArranca(crReestructura());
  }
  crEv('pote', tipo, x, y);
  return true;
}
// la pista: tras unos segundos sin jugar, la mejor jugada (o una de las mejores) se mueve sola para avisar
function crBuscaPista() {
  const J = crJugadas();
  if (!J.length) return null;
  J.sort((a, b) => b.valor - a.valor);
  const top = J.filter(j => j.valor >= J[0].valor - 1);
  return top[Math.floor(Math.random() * top.length)];
}

;
// Fans of Crush · SONIDOS: los efectos propios del juego (hechos con tone y noise del motor de core) y qué música toca en cada pantalla.
// Las canciones son las de la serie (core/js/serie/canciones.js): la de ascensor de Microblizz en el mapa, la de cada facción en los niveles
// y la de SurvivalBot para el jefe de RRHH.
'use strict';
// escala que sube con cada oleada de una misma jugada (cuanto más larga la cadena, más agudo)
const CR_NOTAS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
const crNota = n => 523.25 * Math.pow(2, CR_NOTAS[Math.min(CR_NOTAS.length - 1, n)] / 12);
Object.assign(SFX, {
  crCambio: () => { noise(0.07, 0.05, 2600, 'bandpass'); tone(420, 620, 0.08, 'triangle', 0.05); },
  crNoVale: () => { tone(230, 170, 0.12, 'square', 0.06); tone(170, 150, 0.12, 'square', 0.05, 0.08); },
  crPop: (ola = 1) => { const f = crNota(ola - 1); tone(f, f * 1.5, 0.11, 'triangle', 0.1); tone(f * 2, f * 2, 0.06, 'sine', 0.04, 0.03); noise(0.05, 0.05, 3800, 'highpass'); },
  crCae: () => tone(180, 120, 0.05, 'sine', 0.05),
  crNace: () => { tone(660, 1320, 0.16, 'triangle', 0.08); tone(990, 1980, 0.18, 'sine', 0.05, 0.06); noise(0.12, 0.05, 6000, 'highpass', 0.04); },
  crCohete: () => { noise(0.35, 0.18, 1600, 'bandpass'); tone(260, 1400, 0.28, 'sawtooth', 0.05); tone(700, 2200, 0.22, 'triangle', 0.05, 0.05); },
  crBoom: () => { noise(0.65, 0.42, 520); tone(110, 38, 0.5, 'sine', 0.42); noise(0.2, 0.12, 2400, 'bandpass', 0.05); },
  crLaser: () => { tone(1800, 300, 0.35, 'sawtooth', 0.05); tone(2400, 600, 0.3, 'square', 0.03, 0.05); [0, 0.09, 0.18].forEach((d, i) => tone(660 * (i + 1), 660 * (i + 1), 0.16, 'triangle', 0.05, d)); },
  crRayito: () => tone(1500, 900, 0.06, 'square', 0.025),
  crMega: () => { noise(1.1, 0.4, 700); tone(80, 30, 0.9, 'sine', 0.45); [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.3, 'square', 0.05, 0.15 + i * 0.06)); },
  crHielo: () => { noise(0.14, 0.14, 5200, 'highpass'); tone(1800, 1200, 0.08, 'sine', 0.05); },
  crRompe: () => { noise(0.3, 0.2, 4200, 'highpass'); tone(900, 300, 0.2, 'square', 0.05); tone(1400, 2800, 0.12, 'sine', 0.04, 0.1); },
  crCinta: () => { noise(0.12, 0.1, 2000, 'bandpass'); tone(300, 160, 0.08, 'sawtooth', 0.03); },
  crRescate: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.08, i * 0.07)),
  crEstrella: (n = 0) => { const f = 784 * Math.pow(2, n * 4 / 12); tone(f, f * 2, 0.28, 'triangle', 0.12); noise(0.25, 0.06, 7000, 'highpass'); },
  crCombo: (n = 2) => { const f = crNota(Math.min(10, n + 2)); tone(f, f, 0.12, 'square', 0.06); tone(f * 1.5, f * 1.5, 0.18, 'square', 0.05, 0.08); },
  crHoras: () => { [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.18, 'sawtooth', 0.06, i * 0.09)); noise(0.4, 0.08, 3000, 'bandpass', 0.3); },
  crTic: (n = 0) => tone(880 + n * 30, 1320 + n * 30, 0.06, 'square', 0.04),
  crJefeAy: () => { tone(300, 120, 0.18, 'square', 0.06); noise(0.1, 0.08, 1800, 'bandpass'); },
  crJefeAtaca: () => { tone(500, 500, 0.08, 'square', 0.06); tone(500, 500, 0.08, 'square', 0.06, 0.12); tone(220, 110, 0.5, 'sawtooth', 0.07, 0.25); },
  crCongela: () => { tone(2200, 1400, 0.25, 'sine', 0.05); noise(0.25, 0.08, 6000, 'highpass'); },
  crMartillo: () => { noise(0.2, 0.3, 900); tone(160, 60, 0.2, 'square', 0.12); },
  crCafe: () => { tone(523, 784, 0.12, 'triangle', 0.08); tone(784, 1046, 0.16, 'triangle', 0.08, 0.1); noise(0.3, 0.05, 900, 'lowpass', 0.05); },
  crBaraja: () => { for (let i = 0; i < 8; i++) noise(0.05, 0.08, 2000 + i * 300, 'bandpass', i * 0.05); },
  crBien: () => [659, 784, 988].forEach((f, i) => tone(f, f, 0.1, 'triangle', 0.06, i * 0.05)),
  crMoneda: () => { tone(1318, 1318, 0.06, 'square', 0.04); tone(1760, 1760, 0.12, 'square', 0.04, 0.06); },
  crPocos: () => { tone(880, 880, 0.08, 'square', 0.06); tone(660, 660, 0.12, 'square', 0.06, 0.1); },
});
Object.assign(THROTTLE, { crCae: 60, crPop: 45, crRayito: 35, crHielo: 60, crCinta: 60, crTic: 30, crJefeAy: 90, crMoneda: 50, crCambio: 60 });

// la música que debe sonar: el bucle la pone en cuanto el audio arranca (el navegador espera al primer toque) y no corta las sintonías de final
const CR_MUS = { quiere: 'menu', prisa: false };
function crMusica(nombre) { CR_MUS.quiere = nombre && TRACKS[nombre] ? nombre : 'menu'; }
function crSintonia(nombre) { if (AC && M.bus && TRACKS[nombre]) { musicSet(nombre); } }
function crMusicaBucle() {
  if (!AC || !M.bus) return;
  if (M.trk && M.trk.once) return;   // una sintonía (ganar o perder) suena entera; después core pone la del menú
  if (M.name !== CR_MUS.quiere) musicSet(CR_MUS.quiere);
  M.tmT = CR_MUS.prisa ? 1.12 : 1;
}

;
// Fans of Crush · EFECTOS: partículas, números y gritos que flotan, fichas que vuelan hasta el marcador, rayos del láser, ondas de las
// explosiones, cohetes que cruzan el tablero, destellos y el temblor de la pantalla. Todo en coordenadas lógicas (540 de ancho).
'use strict';
const CR_FX = { parts: [], textos: [], gritos: [], voladores: [], rayos: [], ondas: [], cohetes: [], fantasmas: [], temblor: 0, flash: null, tx: 0, ty: 0 };
const crAzar = (a, b) => a + Math.random() * (b - a);
function crFxLimpia() { for (const k of ['parts', 'textos', 'gritos', 'voladores', 'rayos', 'ondas', 'cohetes', 'fantasmas']) CR_FX[k].length = 0; CR_FX.temblor = 0; CR_FX.flash = null; }
const CR_MAX_PARTS = 320;
function crParte(o) { if (CR_FX.parts.length < CR_MAX_PARTS) CR_FX.parts.push(Object.assign({ vx: 0, vy: 0, g: 0, fr: 0.985, rot: 0, vr: 0, tam: 4, vida: 0.6, t: 0, tipo: 'bola', col: '#fff' }, o)); }
// un estallido de partículas del color de una ficha
function crEstallido(x, y, col, n = 10, fuerza = 1, luz = '#fff6ea') {
  for (let i = 0; i < n; i++) {
    const a = crAzar(0, CR_TAU), v = crAzar(70, 230) * fuerza;
    crParte({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 420, tam: crAzar(3, 6.5) * Math.min(1.4, fuerza), vida: crAzar(0.35, 0.7), col: Math.random() < 0.3 ? luz : col, tipo: Math.random() < 0.35 ? 'estrella' : 'bola', vr: crAzar(-8, 8) });
  }
}
function crTrozos(x, y, cols, n = 8, fuerza = 1) {
  for (let i = 0; i < n; i++) { const a = crAzar(0, CR_TAU), v = crAzar(90, 260) * fuerza; crParte({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 700, tam: crAzar(4, 8), vida: crAzar(0.5, 0.9), col: cols[i % cols.length], tipo: 'trozo', rot: crAzar(0, 3), vr: crAzar(-12, 12) }); }
}
function crHumo(x, y, n = 1, tam = 10) { for (let i = 0; i < n; i++) crParte({ x: x + crAzar(-4, 4), y: y + crAzar(-4, 4), vx: crAzar(-20, 20), vy: crAzar(-30, -5), tam: crAzar(tam * 0.6, tam), vida: crAzar(0.4, 0.7), col: 'rgba(255,255,255,.75)', tipo: 'humo', fr: 0.95 }); }
function crConfeti(n = 80) {
  const cols = ['#a98bff', '#5bbcff', '#4fd6a8', '#9ad65a', '#ffc94d', '#ff7a96', '#ffffff', '#ffd9e2'];
  for (let i = 0; i < n; i++) crParte({ x: crAzar(0, 540), y: crAzar(-60, -10), vx: crAzar(-40, 40), vy: crAzar(60, 180), g: 90, fr: 0.995, tam: crAzar(5, 9), vida: crAzar(2.2, 3.6), col: cols[i % cols.length], tipo: 'trozo', rot: crAzar(0, 3), vr: crAzar(-6, 6) });
}
// un número que sube y se desvanece (puntos)
function crFlota(txt, x, y, col = '#fff6ea', tam = 22, vida = 0.9) { CR_FX.textos.push({ txt, x, y, col, tam, vida, t: 0 }); }
// un grito grande en el centro del tablero («¡SINERGIA!»)
function crGrita(txt, col = '#ffc94d', tam = 46, vida = 1.15, sub = '') {
  if (CR_FX.gritos.length > 2) CR_FX.gritos.shift();
  CR_FX.gritos.push({ txt, sub, col, tam, vida, t: 0, y: CR_V.by + CR_V.cel * CR_T.h * 0.45 - CR_FX.gritos.length * 12 });
}
// algo que vuela hasta el marcador (una cara hacia su objetivo, una chispa hacia el jefe)
function crVuela(x, y, destino, dibuja, alLlegar, dur = 0.55) {
  const [dx, dy] = destino();
  CR_FX.voladores.push({ x0: x, y0: y, cx: x + (dx - x) * 0.2 + crAzar(-60, 60), cy: Math.min(y, dy) - crAzar(40, 120), destino, dibuja, alLlegar, t: 0, dur: dur + crAzar(0, 0.12) });
}
function crRayo(x1, y1, x2, y2, col = '#ffffff', vida = 0.35) { CR_FX.rayos.push({ x1, y1, x2, y2, col, vida, t: 0, s: Math.random() * 1000 }); }
function crOnda(x, y, r1, col = '#fff6ea', vida = 0.45, ancho = 8) { CR_FX.ondas.push({ x, y, r1, col, vida, t: 0, ancho }); }
function crCoheteFx(x, y, dx, dy) { for (const s of [-1, 1]) CR_FX.cohetes.push({ x, y, dx: dx * s, dy: dy * s, v: 900, t: 0, vida: 0.9 }); }
function crFantasma(spr, x0, y0, x1, y1, dur = 0.16) { CR_FX.fantasmas.push({ spr, x0, y0, x1, y1, t: 0, dur }); }
function crTiembla(n) { CR_FX.temblor = Math.max(CR_FX.temblor, REDUCED ? n * 0.3 : n); }
function crDestella(col = '#ffffff', a = 0.5) { CR_FX.flash = { col, a: REDUCED ? a * 0.4 : a }; }

function crFxAvanza(dt) {
  const F = CR_FX;
  for (let i = F.parts.length - 1; i >= 0; i--) {
    const p = F.parts[i]; p.t += dt; if (p.t >= p.vida) { F.parts.splice(i, 1); continue; }
    p.vy += p.g * dt; p.vx *= Math.pow(p.fr, dt * 60); p.vy *= Math.pow(p.fr, dt * 60); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
  }
  for (const k of ['textos', 'gritos', 'rayos', 'ondas', 'fantasmas']) { const L = F[k]; for (let i = L.length - 1; i >= 0; i--) { L[i].t += dt; if (L[i].t >= (L[i].vida || L[i].dur)) L.splice(i, 1); } }
  for (let i = F.voladores.length - 1; i >= 0; i--) { const v = F.voladores[i]; v.t += dt; if (v.t >= v.dur) { F.voladores.splice(i, 1); if (v.alLlegar) v.alLlegar(); } }
  for (let i = F.cohetes.length - 1; i >= 0; i--) {
    const r = F.cohetes[i]; r.t += dt; r.x += r.dx * r.v * dt; r.y += r.dy * r.v * dt;
    if (Math.random() < 0.9) crHumo(r.x - r.dx * 14, r.y - r.dy * 14, 1, 9);
    if (r.t > r.vida || r.x < -60 || r.x > 600 || r.y < -60 || r.y > CR_V.H + 60) F.cohetes.splice(i, 1);
  }
  F.temblor *= Math.pow(0.0025, dt); if (F.temblor < 0.2) F.temblor = 0;
  F.tx = F.temblor ? crAzar(-1, 1) * F.temblor : 0; F.ty = F.temblor ? crAzar(-1, 1) * F.temblor : 0;
  if (F.flash) { F.flash.a -= dt * 2.2; if (F.flash.a <= 0) F.flash = null; }
}
const crBez = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
function crFxPinta(c, t) {
  const F = CR_FX;
  for (const o of F.ondas) {
    const k = o.t / o.vida, r = o.r1 * (0.2 + 0.8 * Math.pow(k, 0.5));
    c.save(); c.globalAlpha = 1 - k; c.beginPath(); c.arc(o.x, o.y, r, 0, CR_TAU); c.lineWidth = o.ancho * (1 - k) + 1; c.strokeStyle = o.col; c.stroke(); c.restore();
  }
  for (const r of F.rayos) {   // un rayo en zigzag que tiembla
    const k = r.t / r.vida, n = 7;
    c.save(); c.globalAlpha = 1 - k * k; c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [w, col] of [[9, r.col], [3.5, '#ffffff']]) {
      c.beginPath(); c.moveTo(r.x1, r.y1);
      for (let i = 1; i < n; i++) { const q = i / n, nx = -(r.y2 - r.y1), ny = r.x2 - r.x1, l = Math.hypot(nx, ny) || 1, d = Math.sin(r.s + i * 2.3 + t * 40) * 9; c.lineTo(r.x1 + (r.x2 - r.x1) * q + (nx / l) * d, r.y1 + (r.y2 - r.y1) * q + (ny / l) * d); }
      c.lineTo(r.x2, r.y2); c.lineWidth = w; c.strokeStyle = col; c.globalAlpha = (1 - k * k) * (w > 5 ? 0.55 : 1); c.stroke();
    }
    c.restore();
  }
  for (const g of F.fantasmas) { const k = Math.min(1, g.t / g.dur); crPonSprite(c, g.spr, lerp(g.x0, g.x1, k), lerp(g.y0, g.y1, k), CR_V.k * (1 - k * 0.5), CR_V.k * (1 - k * 0.5), 1 - k * 0.6); }
  for (const p of F.parts) {   // sin save/restore por partícula: los giros se calculan a mano (va mucho más rápido)
    const k = p.t / p.vida, a = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    c.globalAlpha = p.tipo === 'humo' ? a * 0.6 : a; c.fillStyle = p.col; c.beginPath();
    if (p.tipo === 'bola') c.arc(p.x, p.y, p.tam * (1 - k * 0.6), 0, CR_TAU);
    else if (p.tipo === 'humo') c.arc(p.x, p.y, p.tam * (0.6 + k), 0, CR_TAU);
    else if (p.tipo === 'estrella') { const r1 = p.tam * 1.3 * (1 - k * 0.5), r2 = r1 * 0.4; for (let i = 0; i < 10; i++) { const an = p.rot + (i * Math.PI) / 5, r = i % 2 ? r2 : r1, x = p.x + Math.cos(an) * r, y = p.y + Math.sin(an) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); }
    else { const co = Math.cos(p.rot), si = Math.sin(p.rot), w = p.tam / 2, h = p.tam / 4; for (const [dx, dy] of [[-w, -h], [w, -h], [w, h], [-w, h]]) c.lineTo(p.x + dx * co - dy * si, p.y + dx * si + dy * co); c.closePath(); }
    c.fill();
  }
  c.globalAlpha = 1;
  for (const r of F.cohetes) {   // la zanahoria-cohete que cruza el tablero
    c.save(); c.translate(r.x, r.y); c.rotate(Math.atan2(r.dy, r.dx) + Math.PI / 2);
    crZanahoria(c, 0, 0, CR_V.cel * 0.32, Math.PI); c.restore();
  }
  for (const v of F.voladores) {
    const k = Math.min(1, v.t / v.dur), e = k * k * (3 - 2 * k), [dx, dy] = v.destino();
    const x = crBez(v.x0, v.cx, dx, e), y = crBez(v.y0, v.cy, dy, e);
    v.dibuja(c, x, y, 1 - 0.45 * e, k);
  }
  for (const o of F.textos) {
    const k = o.t / o.vida, y = o.y - 34 * Math.pow(k, 0.6), s = k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, (k - 0.15));
    c.save(); c.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; c.translate(o.x, y); c.scale(s, s);
    crLetras(c, o.txt, 0, 0, o.tam, o.col); c.restore();
  }
  for (const g of F.gritos) {
    const k = g.t / g.vida, s = k < 0.18 ? 0.3 + (k / 0.18) * 0.9 : k < 0.3 ? 1.2 - (k - 0.18) / 0.12 * 0.2 : 1, a = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
    c.save(); c.globalAlpha = a; c.translate(270, g.y - (k > 0.75 ? (k - 0.75) * 60 : 0)); c.scale(s, s); c.rotate(-0.05);
    crLetras(c, g.txt, 0, 0, g.tam, g.col, 0.34, true);
    if (g.sub) crLetras(c, g.sub, 0, g.tam * 0.72, g.tam * 0.36, '#fff6ea', 0.3);
    c.restore();
  }
}
// texto con contorno grueso (como el resto de la serie); grande = con sombra de color debajo
function crLetras(c, txt, x, y, tam, col, grosor = 0.28, grande = false, fuente = FONT_D, alin = 'center', contorno = CR_COL.tinta) {
  const t = tr(String(txt));
  c.font = `${tam}px ${fuente}`; c.textAlign = alin; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (grande) { c.lineWidth = tam * grosor + 6; c.strokeStyle = 'rgba(74,45,107,.35)'; c.strokeText(t, x + 3, y + 5); }
  if (grosor) { c.lineWidth = Math.max(2, tam * grosor); c.strokeStyle = contorno; c.strokeText(t, x, y); }
  if (grande) { const g = c.createLinearGradient(0, y - tam / 2, 0, y + tam / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, col); g.addColorStop(1, col); c.fillStyle = g; } else c.fillStyle = col;
  c.fillText(t, x, y);
}
// texto sin contorno (en los paneles claros)
function crTexto(c, txt, x, y, tam, col = CR_COL.tinta, fuente = FONT_D, alin = 'center') {
  c.font = `${fuente.includes('Baloo') ? '800 ' : ''}${tam}px ${fuente}`; c.textAlign = alin; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(tr(String(txt)), x, y);
}

;
// Fans of Crush · PINTAR: la vista (medidas de todo según la pantalla), el fondo de la oficina de Microblizz y el tablero con sus fichas,
// trabas y cinta. El marcador, Lola y los potenciadores están en js/marcador.js; las partículas, en js/efectos.js.
'use strict';
// W y H lógicos (540 de ancho; el alto crece en los móviles alargados) · sc: píxeles CSS por unidad · k: escala para pintar lienzos ya hechos
const CR_V = { W: 540, H: 960, sc: 1, dpr: 1, k: 1, top: 0, hudY: 10, hudH: 166, abajoY: 728, bx: 30, by: 190, cel: 60, px: 60 };
function crMide() {
  const V = CR_V, jefe = !!(CR_P.jefe), salidas = CR_T.salida && CR_T.salida.some(Boolean);
  const extra = V.H - 960;
  V.top = Math.round(extra * 0.32);
  V.hudY = V.top + 10; V.hudH = jefe ? 214 : 166;
  V.abajoY = V.H - 232 - Math.round(extra * 0.1);
  const arriba = V.hudY + V.hudH + 10, abajo = V.abajoY - 14 - (salidas ? 30 : 0), w = CR_T.w || 8, h = CR_T.h || 8;
  V.cel = Math.max(36, Math.min(64, Math.floor(504 / w), Math.floor((abajo - arriba - 16) / h)));
  V.bx = Math.round((540 - V.cel * w) / 2); V.by = Math.round(arriba + (abajo - arriba - V.cel * h) / 2);
  const px = Math.round(V.cel * V.sc * V.dpr);
  if (px !== V.px) { V.px = px; crOlvidaSprites(); }
  V.k = 1 / (V.sc * V.dpr);
}
const crCx = x => CR_V.bx + (x + 0.5) * CR_V.cel;
const crCy = y => CR_V.by + (y + 0.5) * CR_V.cel;
function crCasillaEn(lx, ly) { const x = Math.floor((lx - CR_V.bx) / CR_V.cel), y = Math.floor((ly - CR_V.by) / CR_V.cel); return crDentro(x, y) ? [x, y] : null; }

/* ---------- el fondo: la planta de oficinas de noche (se pinta una vez por tamaño) ---------- */
const CR_FONDO = { cv: null, clave: '' }, CR_FONDO_PORTADA = { cv: null, clave: '' };
function crFondo(c, F = CR_FONDO, semilla = 7, ventanal = 0.22) {
  const V = CR_V, clave = [V.H, V.sc, V.dpr].join(':');
  if (F.clave !== clave) {
    const cv = F.cv || document.createElement('canvas'); F.cv = cv; F.clave = clave;
    cv.width = Math.round(540 * V.sc * V.dpr); cv.height = Math.round(V.H * V.sc * V.dpr);
    const f = cv.getContext('2d'); f.setTransform(V.sc * V.dpr, 0, 0, V.sc * V.dpr, 0, 0); crPintaOficina(f, V.H, semilla, ventanal);
  }
  c.drawImage(F.cv, 0, 0, 540, V.H);
}
function crRand(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function crPintaOficina(c, H, semilla, ventanal = 0.22) {
  const R = crRand(semilla), alto = Math.round(H * ventanal);
  // el ventanal: cielo de tarde suave, nubes y la ciudad en lavanda
  const cielo = c.createLinearGradient(0, 0, 0, alto); cielo.addColorStop(0, '#bfe6ff'); cielo.addColorStop(0.7, '#e3dcff'); cielo.addColorStop(1, '#ffdbe8');
  c.fillStyle = cielo; c.fillRect(0, 0, 540, alto);
  c.beginPath(); c.arc(440, alto * 0.32, 22, 0, CR_TAU); c.fillStyle = '#fff3c4'; c.fill();
  for (let i = 0; i < 5; i++) { const nx = R() * 540, ny = 14 + R() * alto * 0.35, nr = 12 + R() * 10; c.fillStyle = 'rgba(255,255,255,.85)'; for (const [dx, dy, k] of [[0, 0, 1], [nr, 4, 0.8], [-nr, 5, 0.75], [nr * 0.4, -nr * 0.4, 0.8]]) { c.beginPath(); c.arc(nx + dx, ny + dy, nr * k, 0, CR_TAU); c.fill(); } }
  for (let capa = 0; capa < 2; capa++) {
    let x = -20;
    while (x < 560) {
      const w = 34 + R() * 50, h = (capa ? 0.36 : 0.28) * alto + R() * (capa ? 0.4 : 0.32) * alto, y = alto - h;
      c.fillStyle = capa ? '#b9a6ec' : '#d3c6f5'; crRR(c, x, y, w, h + 10, 6); c.fill();
      if (capa) for (let wy = y + 9; wy < alto - 6; wy += 12) for (let wx = x + 6; wx < x + w - 7; wx += 10) if (R() < 0.45) { c.fillStyle = R() < 0.7 ? 'rgba(255,255,255,.75)' : 'rgba(255,211,107,.8)'; c.fillRect(wx, wy, 4, 5); }
      x += w + 4;
    }
  }
  c.fillStyle = '#fff8f0'; c.fillRect(0, alto - 5, 540, 10);
  for (let x = 0; x <= 540; x += 135) c.fillRect(x - 4, 0, 8, alto);
  c.fillStyle = 'rgba(74,45,107,.25)'; c.fillRect(0, alto + 5, 540, 3);
  // la pared lavanda con rayas suaves
  const pared = c.createLinearGradient(0, alto, 0, H * 0.76); pared.addColorStop(0, '#e9e0ff'); pared.addColorStop(1, '#d9ccff'); c.fillStyle = pared; c.fillRect(0, alto + 8, 540, H * 0.76 - alto - 8);
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 12; x < 540; x += 48) c.fillRect(x, alto + 8, 14, H * 0.76 - alto - 8);
  // plantas a los lados
  for (const [px, s] of [[24, 1], [516, -1]]) {
    const py = H * 0.76;
    for (let i = 0; i < 6; i++) { c.save(); c.translate(px, py - 26); c.rotate(s * (-0.9 + i * 0.32)); c.beginPath(); c.ellipse(0, -22, 8, 22, 0, 0, CR_TAU); c.fillStyle = i % 2 ? '#7ad9b0' : '#5cc89c'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#2f8a6a'; c.stroke(); c.restore(); }
    crRR(c, px - 16, py - 30, 32, 30, 7); c.fillStyle = '#ff9fb4'; c.fill(); c.lineWidth = 3; c.strokeStyle = CR_COL.tinta; c.stroke();
  }
  // la moqueta lila con lunares
  const m = c.createLinearGradient(0, H * 0.76, 0, H); m.addColorStop(0, '#efe8ff'); m.addColorStop(1, '#e2d6ff'); c.fillStyle = m; c.fillRect(0, H * 0.76, 540, H * 0.24);
  c.fillStyle = 'rgba(74,45,107,.12)'; c.fillRect(0, H * 0.76, 540, 4);
  c.fillStyle = 'rgba(255,255,255,.8)'; for (let y = Math.round(H * 0.76) + 14; y < H; y += 22) for (let x = (y / 22) % 2 ? 6 : 17; x < 540; x += 22) { c.beginPath(); c.arc(x, y, 2.6, 0, CR_TAU); c.fill(); }
}

/* ---------- el tablero ---------- */
// el marco del tablero (con sus huecos) se pinta una vez por nivel y tamaño y después solo se copia
const CR_MARCO = { cv: null, clave: '' };
function crPintaMarcoTablero(c) {
  const T = CR_T, V = CR_V, s = V.cel, m = 14, clave = [CR_P.N && CR_P.N.id, V.cel, V.bx, V.by, V.sc, V.dpr, T.w, T.h].join(':');
  if (CR_MARCO.clave !== clave) {
    const cv = CR_MARCO.cv || document.createElement('canvas'); CR_MARCO.cv = cv; CR_MARCO.clave = clave;
    const k = V.sc * V.dpr; cv.width = Math.ceil((T.w * s + m * 2) * k); cv.height = Math.ceil((T.h * s + m * 2) * k);
    const f = cv.getContext('2d'); f.setTransform(k, 0, 0, k, 0, 0); f.translate(m, m);
    const todas = fn => { for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) if (T.ok[y][x]) fn(x, y); };
    todas((x, y) => { crRR(f, x * s - 11, y * s - 7, s + 22, s + 22, 18); f.fillStyle = 'rgba(74,45,107,.22)'; f.fill(); });
    todas((x, y) => { crRR(f, x * s - 11, y * s - 11, s + 22, s + 22, 18); f.fillStyle = CR_COL.tinta; f.fill(); });
    todas((x, y) => { crRR(f, x * s - 7, y * s - 7, s + 14, s + 14, 15); f.fillStyle = '#fff8f0'; f.fill(); });
    todas((x, y) => { f.fillStyle = '#e4d9ff'; f.fillRect(x * s - 1, y * s - 1, s + 2, s + 2); });
    todas((x, y) => { crRR(f, x * s + 2, y * s + 2, s - 4, s - 4, s * 0.18); f.fillStyle = (x + y) % 2 ? '#efe8ff' : '#f8f4ff'; f.fill(); });
  }
  c.drawImage(CR_MARCO.cv, V.bx - m, V.by - m, T.w * s + m * 2, T.h * s + m * 2);
}
function crPintaSalidas(c, t) {
  const T = CR_T, V = CR_V, s = V.cel;
  if (!T.salida.some(Boolean)) return;
  for (let x = 0; x < T.w; x++) {
    if (!T.salida[x] || T.fondo[x] < 0) continue;
    const cx = V.bx + (x + 0.5) * s, y = V.by + (T.fondo[x] + 1) * s + 16 + Math.sin(t * 5 + x) * 2;
    c.beginPath(); c.moveTo(cx - 9, y - 6); c.lineTo(cx + 9, y - 6); c.lineTo(cx, y + 6); c.closePath(); c.fillStyle = '#4fd6a8'; c.fill(); c.lineWidth = 3; c.strokeStyle = CR_COL.tinta; c.lineJoin = 'round'; c.stroke();
  }
  const ys = V.by + T.h * s + 34;
  crRR(c, 270 - 48, ys - 4, 96, 22, 8); c.fillStyle = '#4fd6a8'; c.fill(); c.lineWidth = 3; c.strokeStyle = CR_COL.tinta; c.stroke();
  crLetras(c, 'SALIDA', 270, ys + 8, 15, '#fff6ea', 0.26);
}
function crPintaCintas(c) {
  const T = CR_T, V = CR_V, sp = crSprite('cinta', 0, V.px);
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) if (T.cinta[y][x]) crPonSprite(c, sp, crCx(x), crCy(y), V.k, V.k, 0.92);
}
function crPintaTrabas(c, t) {
  const T = CR_T, V = CR_V;
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) {
    const tb = T.traba[y][x]; if (!tb) continue;
    const sp = crSprite((tb.t === 'caja' ? 'caja' : 'hielo') + Math.max(1, tb.vida), 0, V.px);
    let s = 1; if (tb.sacude) { tb.sacude = Math.max(0, tb.sacude - 0.05); s = 1 + Math.sin(tb.sacude * 30) * 0.06 * tb.sacude * 4; }
    if (tb.nace !== undefined && tb.nace < 1) { tb.nace = Math.min(1, tb.nace + 0.05); s *= crRebote(tb.nace); }
    crPonSprite(c, sp, crCx(x), crCy(y), V.k * s);
  }
}
const crRebote = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function crPintaFichas(c, t, dt) {
  const T = CR_T, V = CR_V;
  c.save(); c.beginPath();
  for (let x = 0; x < T.w; x++) if (T.boca[x] >= 0) c.rect(V.bx + x * V.cel - 30, V.by + T.boca[x] * V.cel - 30, V.cel + 60, (T.fondo[x] - T.boca[x] + 1) * V.cel + 60);
  c.clip();
  const pista = CR_P.pista, sel = CR_IN.sel;
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) {
    const p = T.p[y][x]; if (!p) continue;
    if (p.mt < 1) p.mt = Math.min(1, p.mt + dt / (p.dur || CR_TCAE));
    if (p.bote > 0) p.bote = Math.max(0, p.bote - dt * 4.5);
    if (p.nace > 0) p.nace = Math.max(0, p.nace - dt * 3.2);
    if (p.muere) p.muere = Math.min(1.5, p.muere + dt / CR_TPOP);
    if (p.oculta && p.muere) continue;
    const vx = crVisX(p), vy = crVisY(p);
    if (vy < T.boca[x] - 1.05) continue;
    let px = V.bx + (vx + 0.5) * V.cel, py = V.by + (vy + 0.5) * V.cel, sx = 1, sy = 1, a = 1, rot = 0;
    if (p.bote) { sx = 1 + 0.1 * p.bote; sy = 1 - 0.13 * p.bote; py += V.cel * 0.06 * p.bote; }
    if (p.nace) { const e = crRebote(1 - p.nace); sx *= e; sy *= e; }
    if (p.muere) { const k = Math.min(1, p.muere); const e = k < 0.35 ? 1 + (k / 0.35) * 0.28 : 1.28 * (1 - (k - 0.35) / 0.65); sx *= e; sy *= e; a = k > 0.5 ? 1 - (k - 0.5) / 0.5 : 1; }
    else {
      const resp = 1 + 0.018 * Math.sin(t * 2.2 + p.id * 1.7); sx *= resp; sy *= resp;
      if (sel && sel[0] === x && sel[1] === y) { sx *= 1.13; sy *= 1.13; rot = Math.sin(t * 9) * 0.08; }
      else if (pista && ((pista.a[0] === x && pista.a[1] === y) || (pista.b[0] === x && pista.b[1] === y))) { const w = Math.sin(t * 13) * 0.12 * (0.5 + 0.5 * Math.sin(t * 2.5)); rot = w; sx *= 1.05; sy *= 1.05; }
    }
    if (p.t === 'l') { c.save(); c.globalAlpha = a; c.translate(px, py); c.scale(sx, sy); c.rotate(rot + Math.sin(t * 3 + p.id) * 0.05); crLapida(c, V.cel * 0.43, t * 2.4); c.restore(); }
    else {
      const sp = crSprite(p.t === 'e' ? 'e' : p.t, Math.max(0, p.c), V.px);
      crPonSprite(c, sp, px, py, sx * V.k, sy * V.k, a, rot);
      if (p.t === 'b' && !p.muere) crChispa(c, px + V.cel * 0.43 * 0.8, py - V.cel * 0.43 * 1.12, V.cel * 0.43, t);
      if (p.muere && p.muere < 0.4) { c.save(); c.globalAlpha = (0.4 - p.muere) * 1.6; c.beginPath(); c.arc(px, py, V.cel * 0.45 * sx, 0, CR_TAU); c.fillStyle = '#ffffff'; c.fill(); c.restore(); }
    }
  }
  c.restore();
}
// la escena de la partida entera (el marcador va encima, sin temblar)
function crPintaPartida(c, t, dt) {
  crFondo(c);
  c.save(); c.translate(CR_FX.tx, CR_FX.ty);
  crPintaMarcoTablero(c);
  crPintaCintas(c);
  crPintaSalidas(c, t);
  crPintaTrabas(c, t);
  crPintaFichas(c, t, dt);
  if (CR_IN.martillo) crPintaMira(c, t);
  crFxPinta(c, t);
  c.restore();
  crPintaMarcador(c, t, dt);
  if (CR_FX.flash) { c.save(); c.globalAlpha = Math.max(0, CR_FX.flash.a); c.fillStyle = CR_FX.flash.col; c.fillRect(0, 0, 540, CR_V.H); c.restore(); }
}
// con el martillo elegido, el tablero se oscurece un poco y las casillas que se pueden despedir brillan
function crPintaMira(c, t) {
  const T = CR_T, V = CR_V, a = 0.35 + 0.2 * Math.sin(t * 6);
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) {
    const p = T.p[y][x]; if (!T.traba[y][x] && (!p || p.t === 'e')) continue;
    crRR(c, V.bx + x * V.cel + 3, V.by + y * V.cel + 3, V.cel - 6, V.cel - 6, 10); c.lineWidth = 3.5; c.strokeStyle = `rgba(255,122,150,${a + 0.3})`; c.stroke();
  }
}

;
// Fans of Crush · MARCADOR: lo de arriba (nivel, movimientos, objetivos, barra de puntos con estrellas y el jefe de RRHH) y lo de abajo
// (Lola comentando y los tres potenciadores). También dice dónde está cada cosa para que las fichas vuelen hasta ella y para los toques.
'use strict';
const CR_HUD = { puntos: 0, pulso: 0, vida: 0, golpe: 0, estrellas: 0 };
const CR_LOLA = { txt: '', t: 0, dur: 0, prio: 0, lineas: null, quien: '' };
const CR_POTES = [
  { k: 'martillo', n: 'MARTILLO', col: '#ff7a96' },
  { k: 'cafe', n: 'CAFÉ +5', col: '#c98a5a' },
  { k: 'mezcla', n: 'REESTRUCTURAR', col: '#5bbcff' },
];
// un panel claro con contorno ciruela y un brillo dentro
function crPanel(c, x, y, w, h, r, fondo = CR_COL.crema, borde = CR_COL.tinta) {
  crRR(c, x, y + 4, w, h, r); c.fillStyle = 'rgba(74,45,107,.18)'; c.fill();
  crRR(c, x, y, w, h, r); c.fillStyle = fondo; c.fill(); c.lineWidth = 4; c.strokeStyle = borde; c.stroke();
  crRR(c, x + 5, y + 5, w - 10, h - 10, Math.max(2, r - 4)); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
}
// Lola: lo que dice se queda unos segundos; algo más importante la interrumpe. quien: otra cabecera (cuando habla el jefe)
function crLola(txt, prio = 1, dur = 4.5, quien = '') {
  if (!txt) return;
  if (CR_LOLA.txt && CR_LOLA.t < CR_LOLA.dur && prio < CR_LOLA.prio) return;
  Object.assign(CR_LOLA, { txt, t: 0, dur, prio, lineas: null, quien });
}
function crEnvuelve(c, txt, ancho) {
  const palabras = tr(txt).split(' '), lineas = []; let l = '';
  for (const p of palabras) { const prueba = l ? l + ' ' + p : p; if (c.measureText(prueba).width > ancho && l) { lineas.push(l); l = p; } else l = prueba; }
  if (l) lineas.push(l);
  return lineas;
}
// dónde está cada cosa (las fichas vuelan hasta allí y los toques se miran aquí)
function crPosObjetivo(i) { const n = CR_P.obj.length; return [460 + (i - (n - 1) / 2) * (n > 2 ? 40 : 46), CR_V.hudY + 52]; }
const crPosJefe = () => [50, CR_V.hudY + 181];
const crPosMovs = () => [270, CR_V.hudY + 50];
const crPosPote = i => [112 + i * 158, CR_V.H - 92 - Math.round((CR_V.H - 960) * 0.05)];
const crEnPausa = (lx, ly) => lx < 150 && ly > CR_V.hudY - 6 && ly < CR_V.hudY + 96;
function crPoteEn(lx, ly) { for (let i = 0; i < 3; i++) { const [x, y] = crPosPote(i); if (Math.hypot(lx - x, ly - y) < 44) return i; } return -1; }
const fmtCorto = n => (n >= 10000 ? Math.round(n / 1000) + 'k' : fmt(n));

function crPintaMarcador(c, t, dt) {
  const V = CR_V, P = CR_P, y0 = V.hudY;
  CR_HUD.pulso = Math.max(0, CR_HUD.pulso - dt * 3);
  CR_HUD.puntos += (P.puntos - CR_HUD.puntos) * Math.min(1, dt * 7); if (Math.abs(P.puntos - CR_HUD.puntos) < 1) CR_HUD.puntos = P.puntos;
  // nivel (y botón de pausa)
  crPanel(c, 12, y0, 136, 92, 20);
  crTexto(c, CR_PLANTAS[0].n, 64, y0 + 27, 18, '#9a86c9');
  crTexto(c, `NIVEL ${P.N.id}`, 74, y0 + 62, 28, CR_COL.tinta);
  c.fillStyle = CR_COL.violeta; for (const dx of [0, 8]) { crRR(c, 125 + dx, y0 + 13, 5, 15, 2.5); c.fill(); }
  // movimientos
  const pocos = P.movs <= 5 && P.estado === 'jugando', ps = 1 + CR_HUD.pulso * 0.18 + (pocos ? 0.04 * Math.sin(t * 9) : 0);
  c.save(); c.translate(270, y0 + 50); c.scale(ps, ps);
  c.beginPath(); c.arc(0, 6, 52, 0, CR_TAU); c.fillStyle = 'rgba(74,45,107,.2)'; c.fill();
  c.beginPath(); c.arc(0, 0, 52, 0, CR_TAU);
  const g = c.createRadialGradient(-14, -22, 6, 0, 0, 58);
  if (pocos) { g.addColorStop(0, '#ffe0e8'); g.addColorStop(0.45, '#ff8fa8'); g.addColorStop(1, '#e0507a'); } else { g.addColorStop(0, '#f1ebff'); g.addColorStop(0.45, '#b79cff'); g.addColorStop(1, '#7d5ce6'); }
  c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = CR_COL.tinta; c.stroke();
  c.beginPath(); c.ellipse(-18, -26, 16, 7, -0.5, 0, CR_TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  crLetras(c, String(Math.max(0, P.movs)), 0, -9, 50, '#ffffff');
  crLetras(c, 'MOVIMIENTOS', 0, 27, 14, '#ffffff', 0.32, false, '"Baloo 2", sans-serif');
  c.restore();
  // objetivos
  crPanel(c, 392, y0, 136, 92, 20);
  crTexto(c, 'OBJETIVO', 460, y0 + 17, 16, CR_COL.violeta);
  P.obj.forEach((o, i) => {
    const [x, y] = crPosObjetivo(i), r = P.obj.length > 2 ? 15 : 18;
    const vivo = o.visto === undefined ? o.hecho : o.visto, s = 1 + (o.pulso || 0) * 0.3; o.pulso = Math.max(0, (o.pulso || 0) - dt * 4);
    c.save(); c.translate(x, y); c.scale(s, s);
    if (o.t === 'puntos') crIcono(c, 'puntos', 0, 0, 0, r); else crIcono(c, o.t, o.c, 0, 0, r);
    c.restore();
    if (crObjListo(o)) {
      const cx = x + r * 0.85, cy = y + r * 0.85;
      c.beginPath(); c.arc(cx, cy, 10, 0, CR_TAU); c.fillStyle = '#4fd6a8'; c.fill(); c.lineWidth = 3; c.strokeStyle = CR_COL.tinta; c.stroke();
      c.beginPath(); c.moveTo(cx - 5, cy); c.lineTo(cx - 1, cy + 4); c.lineTo(cx + 5, cy - 4); c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.stroke();
    } else {
      const queda = o.t === 'puntos' ? fmtCorto(Math.max(0, o.n - Math.round(CR_HUD.puntos))) : o.t === 'jefe' ? Math.ceil(P.jefe.vida) : Math.max(0, o.total - vivo);
      crTexto(c, String(queda), x, y + r + 12, 20, CR_COL.tinta);
    }
  });
  // puntos y estrellas
  crPanel(c, 12, y0 + 102, 516, 42, 18);
  const est = P.N.est, max = est[2] * 1.08, k = Math.min(1, CR_HUD.puntos / max), bx = 28, bw = 358;
  crRR(c, bx, y0 + 115, bw, 16, 8); c.fillStyle = '#ece4ff'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(74,45,107,.3)'; c.stroke();
  if (k > 0.01) { crRR(c, bx, y0 + 115, Math.max(16, bw * k), 16, 8); const b = c.createLinearGradient(bx, 0, bx + bw, 0); b.addColorStop(0, '#6fe0b9'); b.addColorStop(1, '#7cc8ff'); c.fillStyle = b; c.fill(); crRR(c, bx + 4, y0 + 117, Math.max(8, bw * k - 8), 4, 2); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); }
  let n = 0;
  est.forEach((e, i) => {
    const sx = bx + bw * (e / max), on = CR_HUD.puntos >= e; if (on) n++;
    c.save(); c.translate(sx, y0 + 123);
    c.beginPath(); starPath(c, 0, 0, 14, 6.5); c.fillStyle = on ? '#ffd36b' : '#ddd2fb'; c.fill(); c.lineWidth = 3; c.strokeStyle = CR_COL.tinta; c.lineJoin = 'round'; c.stroke(); c.restore();
  });
  if (n > CR_HUD.estrellas) { CR_HUD.estrellas = n; play('crEstrella', n - 1); crEstallido(bx + bw * (est[n - 1] / max), y0 + 123, '#ffd36b', 12, 0.8); }
  crTexto(c, fmt(CR_HUD.puntos), 458, y0 + 124, 25, CR_COL.tinta);
  if (P.jefe) crPintaJefe(c, t, dt);
  crPintaAbajo(c, t, dt);
}
// el jefe de RRHH: su cara, su vida y cuánto falta para su próximo ataque
function crPintaJefe(c, t, dt) {
  const V = CR_V, J = CR_P.jefe, y = V.hudY + 152;
  CR_HUD.vida += (J.vida - CR_HUD.vida) * Math.min(1, dt * 6);
  crPanel(c, 12, y, 516, 58, 20, '#ffe6ec', '#c94a6e');
  const [fx, fy] = crPosJefe(), sac = J.golpe ? Math.sin(t * 60) * 3 * J.golpe : 0; J.golpe = Math.max(0, J.golpe - dt * 3);
  c.save(); c.translate(fx + sac, fy); crCaraJefe(c, 24); c.restore();
  crTexto(c, 'SURVIVALBOT · JEFE DE RRHH', 92, y + 16, 17, '#c94a6e', FONT_D, 'left');
  const bw = 330, k = Math.max(0, CR_HUD.vida / J.max);
  crRR(c, 92, y + 30, bw, 16, 8); c.fillStyle = '#ffd0dc'; c.fill();
  if (k > 0.005) { crRR(c, 92, y + 30, Math.max(14, bw * k), 16, 8); const g = c.createLinearGradient(0, y + 30, 0, y + 46); g.addColorStop(0, '#ffb3c4'); g.addColorStop(1, '#ff5f86'); c.fillStyle = g; c.fill(); }
  crLetras(c, `${Math.ceil(J.vida)}/${J.max}`, 92 + bw / 2, y + 38, 15, '#ffffff', 0.32);
  const rojo = J.cuenta <= 1 && J.vida > 0;
  c.save(); c.translate(478, y + 29); if (rojo) c.scale(1 + 0.08 * Math.sin(t * 10), 1 + 0.08 * Math.sin(t * 10));
  crRR(c, -38, -21, 76, 42, 12); c.fillStyle = rojo ? '#ff7a96' : '#b79cff'; c.fill(); c.lineWidth = 3; c.strokeStyle = CR_COL.tinta; c.stroke();
  crLetras(c, 'ATAQUE EN', 0, -9, 12.5, '#ffffff', 0.3); crLetras(c, String(Math.max(0, J.cuenta)), 0, 9, 21, '#ffffff', 0.3);
  c.restore();
}
function crPintaAbajo(c, t, dt) {
  const V = CR_V, y = V.abajoY;
  // Lola (o el jefe, cuando habla él)
  CR_LOLA.t += dt;
  const jefe = CR_LOLA.quien && CR_LOLA.t < CR_LOLA.dur;
  crPanel(c, 14, y - 8, 512, 104, 20, jefe ? '#ffe6ec' : CR_COL.crema, jefe ? '#c94a6e' : CR_COL.tinta);
  crTexto(c, jefe ? CR_LOLA.quien : 'LOLA · DESPEDIDA POR MICROBLIZZ', 30, y + 13, 15, jefe ? '#c94a6e' : CR_COL.violeta, '"Baloo 2", sans-serif', 'left');
  if (CR_LOLA.txt) {
    c.font = '800 20px "Baloo 2", sans-serif';
    if (!CR_LOLA.lineas) CR_LOLA.lineas = crEnvuelve(c, CR_LOLA.txt, 476).slice(0, 3);
    const a = Math.min(1, CR_LOLA.t * 5), L = CR_LOLA.lineas, alto = L.length > 2 ? 22 : 25;
    c.save(); c.globalAlpha = a; c.fillStyle = CR_COL.tinta; c.textAlign = 'left'; c.textBaseline = 'middle';
    L.forEach((l, i) => c.fillText(l, 30, y + 40 + i * alto - (L.length > 2 ? 2 : 0))); c.restore();
  }
  // potenciadores
  CR_POTES.forEach((P, i) => {
    const [x, py] = crPosPote(i), n = SAVE.potes[P.k] || 0, activo = P.k === 'martillo' && CR_IN.martillo;
    c.save(); c.translate(x, py); if (activo) { const s = 1.08 + 0.04 * Math.sin(t * 8); c.scale(s, s); }
    c.beginPath(); c.arc(0, 5, 36, 0, CR_TAU); c.fillStyle = 'rgba(74,45,107,.2)'; c.fill();
    c.beginPath(); c.arc(0, 0, 36, 0, CR_TAU);
    const g = c.createRadialGradient(-10, -14, 4, 0, 0, 40); g.addColorStop(0, '#ffffff'); g.addColorStop(1, activo ? '#ffc2cf' : '#e4d9ff');
    c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = activo ? '#e0507a' : CR_COL.tinta; c.stroke();
    c.globalAlpha = n ? 1 : 0.45; crIconoPote(c, P.k, P.col); c.globalAlpha = 1;
    c.beginPath(); c.arc(27, -26, 13, 0, CR_TAU); c.fillStyle = n ? '#ff7a96' : '#4fd6a8'; c.fill(); c.lineWidth = 3; c.strokeStyle = CR_COL.tinta; c.stroke();
    crLetras(c, n ? String(n) : '+', 27, -25, 18, '#ffffff', 0.25);
    c.restore();
    crTexto(c, P.n, x, py + 54, 17, CR_COL.tinta);
  });
}
function crIconoPote(c, k, col) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  const tinta = CR_COL.tinta;
  if (k === 'martillo') { c.save(); c.rotate(-0.6); crRR(c, -4, -6, 8, 34, 3); c.fillStyle = '#e8b27a'; c.fill(); c.lineWidth = 3; c.strokeStyle = tinta; c.stroke(); crRR(c, -18, -20, 36, 16, 5); c.fillStyle = col; c.fill(); c.stroke(); c.restore(); }
  else if (k === 'cafe') {
    crRR(c, -14, -10, 24, 26, 6); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 3; c.strokeStyle = tinta; c.stroke();
    c.beginPath(); c.arc(12, 2, 7, -1.4, 1.4); c.stroke(); c.fillStyle = col; c.fillRect(-11, -7, 18, 6);
    c.beginPath(); heartPath(c, -2, 6, 3.4); c.fillStyle = '#ff7a96'; c.fill();
    for (const dx of [-6, 2]) { c.beginPath(); c.moveTo(dx, -14); c.quadraticCurveTo(dx + 4, -19, dx, -24); c.lineWidth = 2.5; c.strokeStyle = '#b79cff'; c.stroke(); }
  } else {
    c.lineWidth = 5; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, 15, 0.3, 2.8); c.stroke(); c.beginPath(); c.arc(0, 0, 15, 3.4, 5.9); c.stroke();
    for (const a of [2.8, 5.9]) { const px = Math.cos(a) * 15, py = Math.sin(a) * 15; c.beginPath(); c.moveTo(px - 6, py - 2); c.lineTo(px + 4, py - 6); c.lineTo(px + 2, py + 5); c.closePath(); c.fillStyle = col; c.fill(); }
  }
}

;
// Fans of Crush · REACCIONES: lo que se ve y se oye cuando pasa algo en el tablero (los avisos de js/tablero.js y js/partida.js):
// estallidos, gritos de combo, cohetes, rayos, fichas que vuelan al marcador, el jefe, las HORAS EXTRA y lo que comenta Lola.
'use strict';
const CR_DESPUES = [];
function crDespues(s, fn) { CR_DESPUES.push({ t: s, fn }); }   // tiempo de pantalla (no el de la jugada)
function crDespuesAvanza(dt) { for (let i = CR_DESPUES.length - 1; i >= 0; i--) { const d = CR_DESPUES[i]; d.t -= dt; if (d.t <= 0) { CR_DESPUES.splice(i, 1); d.fn(); } } }
const crElige = a => a[Math.floor(Math.random() * a.length)];
const CR_GRITOS_OLA = ['', '', '¡BIEN!', '¡SINERGIA!', '¡PRODUCTIVIDAD!', '¡DESPIDO MASIVO!', '¡CAOS TOTAL!'];
const CR_COMBOS = {
  hh: ['¡CRUZ DE DESPIDOS!', '¡Cohete con cohete! Una cruz, como la de tu currículum.'],
  hb: ['¡SUPERCOHETE!', '¡Supercohete! Tres filas y tres columnas de una vez.'],
  bb: ['¡MEGADINAMITA!', '¡Megadinamita! Eso se ha oído en la planta de arriba.'],
  l: ['¡IP BURIAL!', 'Enterradas. Como las IP buenas de Microblizz.'],
  lh: ['¡LLUVIA DE COHETES!', '¡Lluvia de cohetes! Microblizz no sabe dónde meterse.'],
  lb: ['¡LLUVIA DE DINAMITA!', '¡Lluvia de dinamita! Esto no lo cubre el seguro.'],
  ll: ['¡REESTRUCTURACIÓN TOTAL!', 'Doble láser: reestructuración total de la plantilla.'],
};
const CR_LOLA_NUEVO = {
  h: '¡Un cohete Chaos Jump! Júntalo con dos de su color y barrerá la fila entera.',
  v: '¡Un cohete Chaos Jump! Este barre la columna entera de arriba abajo.',
  b: '¡Dinamita de BoomBeaver! Júntala con su color y volará todo lo que tiene alrededor.',
  l: '¡Láser IP Burial! Cámbialo con cualquier cara y enterrará a todas las iguales.',
};
const CR_LOLA_COMBO = ['¡Eso no estaba en el plan trimestral!', '¡Sinergia de la buena! Apúntalo en tu evaluación.', 'Recursos Humanos está tomando notas. Con boli rojo.', '¡Así se despide a lo grande!', 'El chat de empresa echa humo.'];
const CR_LOLA_RESCATE = ['¡Becario libre! Ya puede volver a no cobrar.', '¡Otro becario fuera! Se lleva la grapadora, eso sí.'];
const CR_LOLA_ROMPE = ['¡StarBot descongelado y despedido!', 'Ese StarBot ya no vuelve. Ni a por su taza.', 'Un StarBot menos. Microblizz dirá que fue «salida voluntaria».'];
const CR_JEFE_FRASES = ['Te comunico que tu sueldo queda congelado.', 'Esto no es personal. Es un Excel.', 'Hemos detectado felicidad. Corrigiendo.', 'Tu puesto ha sido optimizado.', 'Por favor, valora esta congelación del 1 al 5.'];
let CR_ULTIMO_GRITO = 0;
const crGritoCon = (txt, col, tam, sub) => { if (performance.now() - CR_ULTIMO_GRITO < 260) return; CR_ULTIMO_GRITO = performance.now(); crGrita(txt, col, tam, 1.15, sub); };
const crColorDe = c => (c >= 0 ? CR_FICHAS[c].col : '#ffffff');

crOye('empieza', N => {
  crFxLimpia(); CR_DESPUES.length = 0; crMide();
  Object.assign(CR_HUD, { puntos: 0, pulso: 0, golpe: 0, estrellas: 0, vida: CR_P.jefe ? CR_P.jefe.max : 0 });
  for (const o of CR_P.obj) { o.visto = 0; o.pulso = 0; }
  CR_LOLA.txt = ''; CR_LOLA.prio = 0;
  crLola(N.lola || N.memo, 3, 9);
  crMusica(N.musica); CR_MUS.prisa = false;
});
crOye('cambio', () => play('crCambio'));
crOye('no-vale', (A, B) => { play('crNoVale'); A.bote = 0.8; B.bote = 0.8; });
crOye('ola', n => {
  play('crPop', n);
  if (n >= 2) { crGritoCon(CR_GRITOS_OLA[Math.min(6, n)], ['', '', '#7cc8ff', '#6fe0b9', '#ffc94d', '#ff7a96', '#b79cff'][Math.min(6, n)], 38 + Math.min(4, n) * 4); play('crCombo', n); if (n >= 3) crTiembla(2 + n); }
  if (n >= 4) crLola(crElige(CR_LOLA_COMBO), 1, 3.5);
});
crOye('raya', (g, esp) => {
  const cel = [...g.cel.values()], mx = cel.reduce((a, q) => a + crCx(q[0]), 0) / cel.length, my = cel.reduce((a, q) => a + crCy(q[1]), 0) / cel.length;
  crFlota('+' + Math.round(cel.length * CR_PUNTOS.ficha * crMult()), mx, my - 6, '#ffffff', 20 + Math.min(10, (CR_JUGADA.ola - 1) * 3));
});
crOye('despide', (p, x, y, causa) => {
  const n = causa === 'raya' ? 9 : 5;
  crEstallido(crCx(x), crCy(y), crColorDe(p.c), n, causa === 'raya' ? 1 : 0.8, p.c >= 0 ? CR_FICHAS[p.c].luz : '#ffffff');
});
crOye('especial', (p, x, y, cel) => {
  const tx = crCx(x), ty = crCy(y);
  for (const [cx, cy] of cel) {
    if (cx === x && cy === y) continue;
    const q = CR_T.p[cy][cx]; if (q && q.muere) { q.oculta = true; crFantasma(crSprite(q.t === 'n' ? 'n' : q.t, Math.max(0, q.c), CR_V.px), crCx(cx), crCy(cy), tx, ty, 0.14); }
  }
  crOnda(tx, ty, CR_V.cel * 0.9, '#ffffff', 0.4, 7); crEstallido(tx, ty, '#ffd36b', 10, 0.7);
  play('crNace');
  if (!SAVE.vistos[p.t]) { SAVE.vistos[p.t] = 1; crGuarda(); crLola(CR_LOLA_NUEVO[p.t], 3, 6); }
});
crOye('cohete', (x, y, t) => {
  const cx = crCx(x), cy = crCy(y);
  crCoheteFx(cx, cy, t === 'h' ? 1 : 0, t === 'v' ? 1 : 0);
  play('crCohete'); crTiembla(5);
  if (Math.random() < 0.5) crGritoCon('¡CHAOS JUMP!', '#ff7a96', 34);
});
crOye('dinamita', (x, y) => {
  crProgramar(0.1, () => {
    const cx = crCx(x), cy = crCy(y);
    crOnda(cx, cy, CR_V.cel * 2.6, '#ffc94d', 0.5, 12); crOnda(cx, cy, CR_V.cel * 1.6, '#ffffff', 0.35, 6);
    crTrozos(cx, cy, ['#ff7a96', '#ffd36b', '#ffffff'], 14, 1.2); crHumo(cx, cy, 6, 18);
    play('crBoom'); crTiembla(11); crDestella('#fff6e0', 0.22);
  });
  crGritoCon('¡BOOM!', '#ffc94d', 44);
});
crOye('laser', (x, y, c, blancos) => {
  const ox = crCx(x), oy = crCy(y), col = crColorDe(c);
  play('crLaser'); crDestella(col, 0.18); crTiembla(5);
  blancos.forEach(([bx, by], i) => crProgramar(0.12 + i * 0.03, () => { crRayo(ox, oy, crCx(bx), crCy(by), col, 0.3); play('crRayito'); }));
  if (blancos.length > 4) crGritoCon('¡IP BURIAL!', '#b79cff', 40);
});
crOye('combo', (tipo, x, y) => {
  const C = CR_COMBOS[tipo]; if (!C) return;
  crGrita(C[0], tipo === 'll' ? '#ff7a96' : '#ffc94d', tipo === 'll' ? 38 : 44, 1.4);
  play('crMega'); crTiembla(tipo === 'll' || tipo === 'bb' ? 16 : 10); crDestella(tipo === 'll' ? '#ffe3ef' : '#fff6e0', 0.35);
  crOnda(crCx(x), crCy(y), CR_V.cel * 3.5, '#ffffff', 0.6, 14);
  crLola(C[1], 2, 4);
});
crOye('convierte', q => { crEstallido(crCx(q.x), crCy(q.y), '#ffffff', 5, 0.5); q.nace = 1; play('crTic', 3); });
crOye('golpe', (x, y) => { crParte({ x: crCx(x), y: crCy(y), tam: CR_V.cel * 0.32, vida: 0.18, col: 'rgba(255,250,235,.85)', tipo: 'bola' }); });
crOye('traba', (x, y, tb) => {
  tb.sacude = 0.3;
  crTrozos(crCx(x), crCy(y), tb.t === 'caja' ? ['#5bbcff', '#ffd36b', '#b79cff'] : ['#e4f6ff', '#9fd3ff', '#ffffff'], 7, 0.8);
  play('crHielo');
});
crOye('rompe', (x, y, t) => {
  const cx = crCx(x), cy = crCy(y), k = t === 'caja' ? 'cajabotin' : 'starbot';
  crTrozos(cx, cy, t === 'caja' ? ['#5bbcff', '#ffd36b', '#b79cff'] : ['#e4f6ff', '#9fd3ff', '#ffffff'], 14, 1.2);
  // el despedido sale volando de la oficina
  const ang = crAzar(-0.6, 0.6), dx = cx + Math.sin(ang) * 300;
  crVuela(cx, cy, () => [dx, -80], (c, px, py, s, k2) => { c.save(); c.translate(px, py); c.rotate(k2 * 6); const e = CR_V.cel / 50; c.scale(e * s, e * s); if (ART[k]) ART[k](c); c.restore(); }, null, 0.9);
  crFlota('¡FUERA!', cx, cy - 10, '#ff7a96', 22, 1);
  play('crRompe');
  if (Math.random() < 0.35) crLola(crElige(CR_LOLA_ROMPE), 1, 3);
});
crOye('cinta', (x, y) => {
  const cx = crCx(x), cy = crCy(y);
  for (let i = 0; i < 5; i++) crParte({ x: cx, y: cy, vx: crAzar(-160, 160), vy: crAzar(-220, -60), g: 600, tam: crAzar(9, 14), vida: crAzar(0.5, 0.8), col: i % 2 ? '#ffd36b' : '#6a4a9a', tipo: 'trozo', rot: crAzar(0, 3), vr: crAzar(-10, 10) });
  play('crCinta');
});
crOye('rescate', (p, x, y) => {
  const cx = crCx(x), cy = crCy(y);
  crEstallido(cx, cy, '#6fe0b9', 16, 1.2); crFlota('¡LIBRE!', cx, cy - 14, '#6fe0b9', 26, 1.2);
  play('crRescate'); crLola(crElige(CR_LOLA_RESCATE), 2, 3.5);
});
let CR_CAIDAS = 0;
crOye('aterriza', () => { if (++CR_CAIDAS % 5 === 0) play('crCae'); });
// lo que cuenta para un objetivo vuela hasta su icono del marcador
crOye('objetivo', (o, p, x, y) => {
  const i = CR_P.obj.indexOf(o); if (i < 0 || o.t === 'puntos' || o.t === 'jefe') { if (o.visto !== undefined) o.visto = o.hecho; return; }
  const dib = o.t === 'color' ? (c, px, py, s) => { c.save(); c.translate(px, py); c.scale(s * 0.55, s * 0.55); crChapa(c, o.c, CR_V.cel * 0.43); c.restore(); }
    : (c, px, py, s) => { c.save(); c.translate(px, py); crIcono(c, o.t, 0, 0, 0, 14 * s); c.restore(); };
  crVuela(crCx(x), crCy(y), () => crPosObjetivo(i), dib, () => { o.visto = Math.min(o.hecho, (o.visto || 0) + 1); o.pulso = 1; play('crMoneda'); }, 0.5);
});
let CR_CHISPAS_JEFE = 0;
crOye('jefe-golpe', (n, x, y) => {
  if (++CR_CHISPAS_JEFE % 2) crVuela(crCx(x), crCy(y), crPosJefe, (c, px, py, s) => { c.save(); c.beginPath(); starPath(c, px, py, 9 * s, 4 * s); c.fillStyle = '#ffd36b'; c.fill(); c.lineWidth = 2; c.strokeStyle = CR_COL.tinta; c.stroke(); c.restore(); }, () => { CR_P.jefe.golpe = 1; play('crJefeAy'); }, 0.45);
});
crOye('jefe-ataca', sitios => {
  const [jx, jy] = crPosJefe();
  crGrita('¡CONGELACIÓN SALARIAL!', '#9fd3ff', 30, 1.3);
  crLola(crElige(CR_JEFE_FRASES), 3, 4, 'SURVIVALBOT · JEFE DE RRHH');
  play('crJefeAtaca'); crTiembla(6);
  sitios.forEach(([x, y], i) => crDespues(0.15 + i * 0.1, () => crRayo(jx, jy, crCx(x), crCy(y), '#9fd3ff', 0.45)));
});
crOye('congela', (x, y) => { const tb = CR_T.traba[y][x]; if (tb) tb.nace = 0; crEstallido(crCx(x), crCy(y), '#bfe8ff', 8, 0.6); play('crCongela'); });
crOye('horas-extra', () => {
  crGrita('¡HORAS EXTRA!', '#ffc94d', 50, 1.6, 'Los movimientos que sobran se vuelven cohetes');
  crLola('¡HORAS EXTRA! Los movimientos que te sobran trabajan gratis. Como siempre.', 3, 5);
  play('crHoras'); crDestella('#fff6e0', 0.25);
});
let CR_TICS = 0;
crOye('horas-mov', p => {
  const [mx, my] = crPosMovs(); CR_HUD.pulso = 1;
  crVuela(mx, my, () => [crCx(p.x), crCy(p.y)], (c, px, py, s) => crZanahoria(c, px, py, 12 * s, 0), () => crEstallido(crCx(p.x), crCy(p.y), '#ff7a96', 6, 0.6), 0.35);
  play('crTic', CR_TICS++ % 12);
});
crOye('baraja', () => { crGrita('REESTRUCTURACIÓN', '#9fd3ff', 36, 1.3, 'No quedaban jugadas'); crLola('No quedan jugadas: Microblizz lo llama «reestructuración de plantilla».', 2, 4); play('crBaraja'); });
crOye('movs', n => {
  CR_HUD.pulso = 1;
  if (n === 5 && CR_P.estado === 'jugando') { crLola('Te quedan 5 movimientos. Como a Microblizz de credibilidad.', 2, 4); play('crPocos'); CR_MUS.prisa = true; }
});
crOye('cafe', n => { const [mx, my] = crPosMovs(); crFlota('+' + n, mx + 60, my, '#6fe0b9', 30, 1.2); play('crCafe'); CR_MUS.prisa = CR_P.movs <= 5; });
crOye('martillo', (x, y) => {
  crDespues(0.15, () => { crTiembla(8); crTrozos(crCx(x), crCy(y), ['#ff7a96', '#ffffff', '#e8b27a'], 10); play('crMartillo'); });
  crFlota('¡DESPEDIDO!', crCx(x), crCy(y) - 20, '#ff7a96', 24, 1);
});
crOye('gana', () => {
  CR_MUS.prisa = false; crConfeti(110); crGrita('¡NIVEL SUPERADO!', '#6fe0b9', 44, 1.8);
  crSintonia('win'); crMusica('menu');
  crDespues(1.7, () => crPantallaFin(true));
});
crOye('pierde', () => {
  CR_MUS.prisa = false; crSintonia('lose'); crMusica('menu');
  crDespues(0.7, () => crPantallaFin(false));
});

;
// Fans of Crush · TUTORIAL: el primer nivel guiado (una mano enseña qué mover, Lola lo explica y solo vale esa jugada)
// y los consejos que salen una sola vez: los potenciadores, el martillo y la pista cuando te quedas quieto.
'use strict';
const CR_TUTO = { paso: 0, mov: null, t: 0, hecho: false };
const CR_TUTO_PASOS = [
  { a: [2, 6], b: [2, 7], txt: '¡Hola! Soy Lola. Arrastra a CrazyBunny hacia abajo para juntar 3 iguales.' },
  { a: [6, 4], b: [6, 5], txt: '¡Muy bien! Ahora junta 4 MeerCats en línea y mira lo que pasa.' },
];
function crTutoEmpieza() {
  CR_TUTO.paso = 0; CR_TUTO.hecho = false;
  if (CR_P.N.id === 1 && !SAVE.vistos.tuto) crTutoPaso(1);
}
function crTutoPaso(n) {
  CR_TUTO.paso = n; CR_TUTO.t = 0; CR_TUTO.hecho = false;
  const P = CR_TUTO_PASOS[n - 1];
  if (!P) {
    CR_TUTO.paso = 0; CR_TUTO.mov = null; SAVE.vistos.tuto = 1; crGuarda();
    CR_LOLA.prio = 0; crLola('¡Eso es! Ahora tú: junta 20 CrazyBunnies antes de que se acaben los movimientos.', 3, 7);
    return;
  }
  const igual = j => (j.a[0] === P.a[0] && j.a[1] === P.a[1] && j.b[0] === P.b[0] && j.b[1] === P.b[1]) || (j.a[0] === P.b[0] && j.a[1] === P.b[1] && j.b[0] === P.a[0] && j.b[1] === P.a[1]);
  if (!crJugadas().some(igual)) { crTutoPaso(n + 1); return; }   // si la cascada ha cambiado el tablero, ese paso se salta
  CR_TUTO.mov = P; CR_LOLA.prio = 0; crLola(P.txt, 4, 999);
}
// durante el tutorial solo vale la jugada que se enseña
function crTutoPermite(ax, ay, bx, by) {
  if (!CR_TUTO.paso || !CR_TUTO.mov) return true;
  const P = CR_TUTO.mov, ok = (ax === P.a[0] && ay === P.a[1] && bx === P.b[0] && by === P.b[1]) || (ax === P.b[0] && ay === P.b[1] && bx === P.a[0] && by === P.a[1]);
  if (!ok) { CR_LOLA.prio = 0; crLola(P.txt, 4, 999); CR_TUTO.t = 0; play('crNoVale'); return false; }
  CR_TUTO.hecho = true;
  return true;
}
function crTutoBucle(dt) {
  CR_TUTO.t += dt;
  if (CR_TUTO.paso && CR_TUTO.hecho && !crOcupado() && CR_P.estado === 'jugando') crTutoPaso(CR_TUTO.paso + 1);
  // consejos que salen una vez
  if (CR_P.estado === 'jugando' && !crOcupado() && CR_P.N.id >= 3 && !SAVE.vistos.potes && CR_LOLA.t > 7) {
    SAVE.vistos.potes = 1; crGuarda();
    crLola('Abajo tienes ayudas: el martillo despide una ficha, el café da 5 movimientos y reestructurar mezcla el tablero.', 2, 7);
  }
}
// la mano que enseña la jugada: aparece en la primera casilla, arrastra hasta la segunda y se va
function crTutoPinta(c, t) {
  if (!CR_TUTO.paso || !CR_TUTO.mov || crOcupado() || CR_TUTO.hecho) return;
  const P = CR_TUTO.mov, ax = crCx(P.a[0]), ay = crCy(P.a[1]), bx = crCx(P.b[0]), by = crCy(P.b[1]);
  const T = CR_T, V = CR_V, foco = (x, y) => (x === P.a[0] && y === P.a[1]) || (x === P.b[0] && y === P.b[1]);
  c.save(); c.fillStyle = 'rgba(74,45,107,.28)';
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) if (T.ok[y][x] && !foco(x, y)) c.fillRect(V.bx + x * V.cel, V.by + y * V.cel, V.cel, V.cel);
  c.restore();
  for (const [x, y] of [[ax, ay], [bx, by]]) { crRR(c, x - V.cel / 2 + 2, y - V.cel / 2 + 2, V.cel - 4, V.cel - 4, 12); c.lineWidth = 5; c.strokeStyle = `rgba(255,122,150,${0.65 + 0.35 * Math.sin(t * 6)})`; c.stroke(); }
  const ciclo = (CR_TUTO.t % 1.8) / 1.8, k = ciclo < 0.25 ? 0 : ciclo < 0.75 ? (ciclo - 0.25) / 0.5 : 1, e = k * k * (3 - 2 * k);
  const a = ciclo < 0.12 ? ciclo / 0.12 : ciclo > 0.85 ? 1 - (ciclo - 0.85) / 0.15 : 1;
  crMano(c, lerp(ax, bx, e), lerp(ay, by, e), ciclo > 0.2 && ciclo < 0.8 ? 0.92 : 1, a);
}
function crMano(c, x, y, s = 1, a = 1) {
  c.save(); c.globalAlpha = a; c.translate(x + 10, y + 14); c.scale(s, s); c.rotate(-0.35); c.lineJoin = 'round'; c.lineCap = 'round';
  const tinta = CR_COL.tinta, piel = '#ffffff';
  crRR(c, -6, -26, 12, 30, 6); c.fillStyle = piel; c.fill(); c.lineWidth = 3; c.strokeStyle = tinta; c.stroke();
  crRR(c, -14, -2, 32, 30, 11); c.fill(); c.stroke();
  for (const dx of [7, 13]) { c.beginPath(); c.moveTo(dx, 0); c.lineTo(dx, 9); c.lineWidth = 2; c.stroke(); }
  c.beginPath(); c.ellipse(-15, 10, 6, 9, -0.5, 0, CR_TAU); c.fillStyle = piel; c.fill(); c.lineWidth = 3; c.stroke();
  c.beginPath(); c.arc(0, -24, 3, 0, CR_TAU); c.fillStyle = '#ffd9e2'; c.fill();
  c.restore();
}

;
// Fans of Crush · MAPA: la Escalera Corporativa. Una torre de oficinas en tonos pastel que se sube nivel a nivel (cubículos, sala de
// reuniones y Recursos Humanos, con SurvivalBot arriba) y la Planta 2 en obras. Se arrastra para subir y bajar; tocar un nivel lo abre.
'use strict';
const CR_MAPA = { s: 0, v: 0, abajo: false, y0: 0, s0: 0, movido: 0, ultY: 0, ultT: 0, toque: null };
const CR_ZONAS = [
  { desde: 1, hasta: 5, n: 'CUBÍCULOS', pared: ['#f1ebff', '#e2d6ff'] },
  { desde: 6, hasta: 10, n: 'SALA DE REUNIONES', pared: ['#e6faf2', '#d2f2e5'] },
  { desde: 11, hasta: 15, n: 'RECURSOS HUMANOS', pared: ['#ffeef3', '#ffdbe5'] },
];
const crMy = i => 230 + (i - 1) * 118;                         // altura de cada nivel en el mapa (desde abajo)
const crMx = i => (i === 15 ? 270 : 270 + Math.sin(i * 1.2 + 0.3) * 128);
const CR_MAPA_LARGO = () => crMy(15) + 560;
const crSy = my => CR_V.H - (my - CR_MAPA.s);                  // de altura del mapa a pantalla
function crMapaCentra(id) { CR_MAPA.s = clamp(crMy(id) - CR_V.H * 0.42, 0, CR_MAPA_LARGO() - CR_V.H); CR_MAPA.v = 0; }

function crMapaPinta(c, t, dt) {
  const M = CR_MAPA, V = CR_V, L = CR_MAPA_LARGO();
  if (!M.abajo && M.v) { M.s = clamp(M.s + M.v * dt, 0, L - V.H); M.v *= Math.pow(0.04, dt); if (Math.abs(M.v) < 5) M.v = 0; }
  // las paredes de cada zona (con su color) y la planta 2 arriba
  const g0 = c.createLinearGradient(0, 0, 0, V.H); g0.addColorStop(0, '#d9ccff'); g0.addColorStop(1, '#efe8ff'); c.fillStyle = g0; c.fillRect(0, 0, 540, V.H);
  CR_ZONAS.forEach((Z, zi) => {
    const yA = crSy(crMy(Z.hasta) + 70), yB = crSy(crMy(Z.desde) - (zi ? 48 : 230));
    if (yB < 0 || yA > V.H) return;
    const g = c.createLinearGradient(0, yA, 0, yB); g.addColorStop(0, Z.pared[0]); g.addColorStop(1, Z.pared[1]); c.fillStyle = g; c.fillRect(0, yA, 540, yB - yA);
    c.fillStyle = 'rgba(255,255,255,.4)'; for (let x = 10; x < 540; x += 46) c.fillRect(x, yA, 14, yB - yA);
    crMapaVentanas(c, yA, yB, zi);
    crMapaAdornos(c, zi, t);
    // el suelo que separa las zonas, con su cartel
    crRR(c, -10, yA - 12, 560, 24, 0); c.fillStyle = '#fff8f0'; c.fill(); c.fillStyle = 'rgba(74,45,107,.25)'; c.fillRect(0, yA + 10, 540, 3);
    c.fillStyle = CR_COL.tinta; c.fillRect(0, yA - 13, 540, 3);
    crRR(c, 18, yA + 20, 170, 30, 12); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 3; c.strokeStyle = CR_COL.tinta; c.stroke();
    crTexto(c, Z.n, 103, yA + 36, 17, CR_COL.violeta);
  });
  crMapaPlanta2(c, t);
  crMapaRecepcion(c, t);
  // el camino de puntos entre niveles
  for (let i = 1; i < 15; i++) {
    const hecho = crEstrellasDe(i) > 0;
    for (let k = 1; k < 7; k++) {
      const q = k / 7, x = lerp(crMx(i), crMx(i + 1), q) + Math.sin(q * Math.PI) * 30 * (i % 2 ? 1 : -1), y = crSy(lerp(crMy(i), crMy(i + 1), q));
      if (y < -10 || y > V.H + 10) continue;
      c.beginPath(); c.arc(x, y, 6, 0, CR_TAU); c.fillStyle = hecho ? '#ffd36b' : '#ffffff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = CR_COL.tinta; c.stroke();
    }
  }
  // los niveles
  const actual = crSiguienteNivel();
  for (const N of CR_NIVELES) crMapaNodo(c, N, t, N.id === actual);
  // CrazyBunny salta encima del nivel que toca
  const bx = crMx(actual), by = crSy(crMy(actual)) - (crNivel(actual).jefe ? 104 : 74) - Math.abs(Math.sin(t * 3.2)) * 14;
  if (by > -60 && by < V.H + 60) { const sp = crSprite('n', 0, Math.round(76 * V.sc * V.dpr)); crPonSprite(c, sp, bx, by, V.k); }
}
function crMapaVentanas(c, yA, yB, zi) {
  for (let y = yA + 70; y < yB - 60; y += 236) for (const x of [16, 470]) {
    crRR(c, x, y, 54, 78, 12); const g = c.createLinearGradient(0, y, 0, y + 78); g.addColorStop(0, '#bfe6ff'); g.addColorStop(1, '#ffdbe8'); c.fillStyle = g; c.fill();
    c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.stroke(); c.lineWidth = 2; c.strokeStyle = CR_COL.tinta; c.stroke();
    c.beginPath(); c.arc(x + 18, y + 26, 7, 0, CR_TAU); c.arc(x + 27, y + 22, 9, 0, CR_TAU); c.arc(x + 36, y + 27, 7, 0, CR_TAU); c.fillStyle = '#ffffff'; c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(x + 25, y + 2, 4, 74);
  }
}
// los adornos de cada zona, a los lados del camino: plantas, la fuente de agua, carteles de empresa…
function crMapaAdornos(c, zi, t) {
  const pon = (i, lado, fn) => { const y = crSy(crMy(i)), x = lado < 0 ? 62 : 478; if (y > -120 && y < CR_V.H + 120) { c.save(); c.translate(x, y); fn(c); c.restore(); } };
  const cartel = (txt, col) => c2 => { crRR(c2, -50, -34, 100, 50, 10); c2.fillStyle = '#ffffff'; c2.fill(); c2.lineWidth = 3; c2.strokeStyle = CR_COL.tinta; c2.stroke(); crRR(c2, -44, -28, 88, 38, 7); c2.fillStyle = col; c2.fill(); c2.font = `800 11px "Baloo 2", sans-serif`; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillStyle = CR_COL.tinta; txt.split('\n').forEach((l, k, a) => c2.fillText(tr(l), 0, -9 + (k - (a.length - 1) / 2) * 13)); };
  const planta = c2 => { for (let i = 0; i < 5; i++) { c2.save(); c2.translate(0, -18); c2.rotate(-0.8 + i * 0.4); c2.beginPath(); c2.ellipse(0, -18, 7, 18, 0, 0, CR_TAU); c2.fillStyle = i % 2 ? '#7ad9b0' : '#5cc89c'; c2.fill(); c2.lineWidth = 2.5; c2.strokeStyle = '#2f8a6a'; c2.stroke(); c2.restore(); } crRR(c2, -14, -22, 28, 26, 7); c2.fillStyle = '#ffb3c4'; c2.fill(); c2.lineWidth = 3; c2.strokeStyle = CR_COL.tinta; c2.stroke(); };
  const fuente = c2 => { crRR(c2, -16, -10, 32, 34, 6); c2.fillStyle = '#ffffff'; c2.fill(); c2.lineWidth = 3; c2.strokeStyle = CR_COL.tinta; c2.stroke(); c2.beginPath(); c2.ellipse(0, -26, 15, 18, 0, 0, CR_TAU); c2.fillStyle = 'rgba(124,200,255,.8)'; c2.fill(); c2.stroke(); c2.beginPath(); c2.arc(-4 + Math.sin(t * 2) * 2, -30, 3, 0, CR_TAU); c2.fillStyle = '#ffffff'; c2.fill(); };
  if (zi === 0) { pon(2, 1, planta); pon(3, -1, cartel('SINERGIA\nOBLIGATORIA', '#ffd9e2')); pon(5, 1, fuente); }
  else if (zi === 1) { pon(7, -1, cartel('AQUÍ SOMOS\nUNA FAMILIA', '#d4f8ea')); pon(8, 1, planta); pon(10, -1, planta); }
  else { pon(12, 1, cartel('TU OPINIÓN\nNOS IMPORTA', '#e9e0ff')); pon(13, -1, fuente); pon(14, 1, planta); }
}
function crMapaNodo(c, N, t, actual) {
  const x = crMx(N.id), y = crSy(crMy(N.id)), jefe = !!N.jefe, r = jefe ? 38 : 30;
  if (y < -70 || y > CR_V.H + 70) return;
  const est = crEstrellasDe(N.id), abierto = crAbierto(N.id), pulso = actual ? 1 + 0.06 * Math.sin(t * 5) : 1;
  c.save(); c.translate(x, y); c.scale(pulso, pulso);
  c.beginPath(); c.arc(0, 6, r, 0, CR_TAU); c.fillStyle = 'rgba(74,45,107,.22)'; c.fill();
  if (actual) { c.beginPath(); c.arc(0, 0, r + 9 + 3 * Math.sin(t * 5), 0, CR_TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); }
  c.beginPath(); c.arc(0, 0, r, 0, CR_TAU);
  const g = c.createRadialGradient(-r * 0.3, -r * 0.4, 2, 0, 0, r * 1.1);
  if (!abierto) { g.addColorStop(0, '#f4efff'); g.addColorStop(1, '#cbbcf2'); }
  else if (jefe) { g.addColorStop(0, '#ffe3ea'); g.addColorStop(1, '#ff7a96'); }
  else if (est) { g.addColorStop(0, '#fff5d6'); g.addColorStop(1, '#ffc94d'); }
  else { g.addColorStop(0, '#ffe3ea'); g.addColorStop(1, '#ff8fa8'); }
  c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = CR_COL.tinta; c.stroke();
  c.beginPath(); c.ellipse(-r * 0.35, -r * 0.45, r * 0.3, r * 0.14, -0.6, 0, CR_TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
  if (jefe && abierto) crCaraJefe(c, r * 0.78);
  else if (!abierto) { crRR(c, -9, -3, 18, 15, 4); c.fillStyle = '#9a86c9'; c.fill(); c.beginPath(); c.arc(0, -4, 6.5, Math.PI, 0); c.lineWidth = 3.5; c.strokeStyle = '#9a86c9'; c.stroke(); }
  else crLetras(c, String(N.id), 0, 2, 24, '#ffffff', 0.3);
  c.restore();
  if (est) for (let k = 0; k < 3; k++) { c.save(); c.translate(x + (k - 1) * 20, y + r + 6 - (k === 1 ? 4 : 0)); c.beginPath(); starPath(c, 0, 0, 10, 4.5); c.fillStyle = k < est ? '#ffd36b' : '#e2d6ff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = CR_COL.tinta; c.lineJoin = 'round'; c.stroke(); c.restore(); }
  if (jefe) { crRR(c, x - 34, y - r - 30, 68, 22, 9); c.fillStyle = '#ff7a96'; c.fill(); c.lineWidth = 3; c.strokeStyle = CR_COL.tinta; c.stroke(); crLetras(c, 'JEFE', x, y - r - 18, 18, '#ffffff', 0.28); }
}
// arriba del todo: la planta 2 está en obras
function crMapaPlanta2(c, t) {
  const yA = crSy(CR_MAPA_LARGO()), yB = crSy(crMy(15) + 70);
  if (yB < 0) return;
  const g = c.createLinearGradient(0, yA, 0, yB); g.addColorStop(0, '#e9e0ff'); g.addColorStop(1, '#d9ccff'); c.fillStyle = g; c.fillRect(0, yA, 540, yB - yA);
  const ym = (yA + yB) / 2 + 20;
  for (const [dy, rot] of [[-40, -0.12], [40, 0.1]]) { c.save(); c.translate(270, ym + dy); c.rotate(rot); c.beginPath(); c.rect(-330, -16, 660, 32); c.clip(); c.fillStyle = '#ffd36b'; c.fillRect(-330, -16, 660, 32); c.fillStyle = '#6a4a9a'; for (let x = -340; x < 340; x += 40) { c.beginPath(); c.moveTo(x, -16); c.lineTo(x + 20, -16); c.lineTo(x + 4, 16); c.lineTo(x - 16, 16); c.closePath(); c.fill(); } c.restore(); }
  crRR(c, 110, ym - 70, 320, 140, 22); c.fillStyle = '#fff8f0'; c.fill(); c.lineWidth = 4; c.strokeStyle = CR_COL.tinta; c.stroke();
  crTexto(c, CR_PLANTAS[1].n, 270, ym - 42, 19, '#9a86c9');
  crTexto(c, CR_PLANTAS[1].nombre, 270, ym - 14, 26, CR_COL.tinta);
  crLetras(c, 'EN OBRAS', 270, ym + 20, 30, '#ffc94d', 0.3);
  crTexto(c, 'Están contando los becarios con los dedos.', 270, ym + 52, 17, CR_COL.violeta, '"Baloo 2", sans-serif');
}
// abajo del todo: la recepción de Microblizz, con el logo del juego
function crMapaRecepcion(c, t) {
  const y = crSy(120); if (y > CR_V.H + 140) return;
  crRR(c, 120, y - 10, 300, 70, 18); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 4; c.strokeStyle = CR_COL.tinta; c.stroke();
  crLetras(c, 'FANS OF CRUSH', 270, y + 18, 30, '#ff7a96', 0.3, true);
  crTexto(c, 'RECEPCIÓN', 270, y + 47, 16, CR_COL.violeta);
}
// tocar y arrastrar
function crMapaAbajo(lx, ly) { Object.assign(CR_MAPA, { abajo: true, y0: ly, s0: CR_MAPA.s, movido: 0, ultY: ly, ultT: performance.now(), v: 0 }); }
function crMapaMueve(lx, ly) {
  const M = CR_MAPA; if (!M.abajo) return;
  M.movido = Math.max(M.movido, Math.abs(ly - M.y0));
  M.s = clamp(M.s0 + (ly - M.y0), 0, CR_MAPA_LARGO() - CR_V.H);
  const ahora = performance.now(), dtm = Math.max(1, ahora - M.ultT); M.v = ((ly - M.ultY) / dtm) * 1000 * 0.9; M.ultY = ly; M.ultT = ahora;
}
function crMapaArriba(lx, ly) {
  const M = CR_MAPA; if (!M.abajo) return; M.abajo = false;
  if (M.movido > 10) return;
  M.v = 0;
  for (const N of CR_NIVELES) {
    const x = crMx(N.id), y = crSy(crMy(N.id));
    if (Math.hypot(lx - x, ly - y) < (N.jefe ? 46 : 40)) {
      if (crAbierto(N.id)) { play('select'); crAbreIntro(N.id); }
      else { play('crNoVale'); toast(tr('Primero supera el nivel anterior')); }
      return;
    }
  }
}

;
// Fans of Crush · PANTALLAS: lo que va en HTML encima del lienzo. La portada, la barra del mapa (oro, estrellas, maletín, tienda y opciones)
// y las ventanas: el memorándum antes de cada nivel, el final (ganar o perder), la pausa, las opciones, la máquina de café y el maletín.
'use strict';
const CR_SVG = {
  oro: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd36b" stroke="#4a2d6b" stroke-width="2.4"/><circle cx="12" cy="12" r="6" fill="none" stroke="#e0a21a" stroke-width="2"/></svg>',
  estrella: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" fill="#ffd36b" stroke="#4a2d6b" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  estrellaOff: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" fill="#e2d6ff" stroke="#4a2d6b" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  rueda: '<svg viewBox="0 0 24 24"><path d="M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zm8.6 4.8l1.9 1.5-2 3.4-2.3-.8a8 8 0 01-2.1 1.2l-.4 2.4h-4l-.4-2.4a8 8 0 01-2.1-1.2l-2.3.8-2-3.4 1.9-1.5a8 8 0 010-2.6L1.5 8.7l2-3.4 2.3.8A8 8 0 017.9 4.9l.4-2.4h4l.4 2.4a8 8 0 012.1 1.2l2.3-.8 2 3.4-1.9 1.5a8 8 0 010 2.6z" fill="#ffffff" stroke="#4a2d6b" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  taza: '<svg viewBox="0 0 24 24"><path d="M4 8h12v7a5 5 0 01-5 5H9a5 5 0 01-5-5z" fill="#ffffff" stroke="#4a2d6b" stroke-width="2.2"/><path d="M16 10h1.5a2.5 2.5 0 010 5H16" fill="none" stroke="#4a2d6b" stroke-width="2.2"/><path d="M8 3c1 1.2-1 2 0 3.2M12 3c1 1.2-1 2 0 3.2" fill="none" stroke="#b79cff" stroke-width="1.8" stroke-linecap="round"/></svg>',
  maletin: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="3" fill="#ff8fa8" stroke="#4a2d6b" stroke-width="2.2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" fill="none" stroke="#4a2d6b" stroke-width="2.2"/><rect x="10" y="11" width="4" height="4" rx="1" fill="#ffd36b" stroke="#4a2d6b" stroke-width="1.6"/></svg>',
  cerrar: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#4a2d6b" stroke-width="3.2" stroke-linecap="round"/></svg>',
  movil: '<svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="3" fill="#ffffff" stroke="#4a2d6b" stroke-width="2.2"/><path d="M12 7v7m-3-3l3 3 3-3" fill="none" stroke="#ff7a96" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const crH = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const CR_ICONO_IMG = {};
function crIconoImg(tipo, c) {   // el icono de un objetivo (dibujado en un lienzo) como imagen para el HTML
  const k = tipo + ':' + c; if (CR_ICONO_IMG[k]) return CR_ICONO_IMG[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const x = cv.getContext('2d');
  crIcono(x, tipo, c, 48, 54, 34); return (CR_ICONO_IMG[k] = cv.toDataURL());
}
/* ---------- qué pantalla se ve ---------- */
const CR_PANT = { actual: 'titulo', pausa: false };
function crIrA(p) {
  CR_PANT.actual = p; CR_PANT.pausa = false; crCierraModal();
  $('#cr-titulo').hidden = p !== 'titulo';
  $('#cr-barra').hidden = p !== 'mapa';
  if (p === 'mapa') { crMusica('menu'); crPintaBarra(); crMapaCentra(crSiguienteNivel()); if (!SAVE.vistos.mapa) { SAVE.vistos.mapa = 1; crGuarda(); crDespues(0.5, () => crAviso(tr('LA ESCALERA CORPORATIVA'), tr('Sube nivel a nivel por la torre de Microblizz hasta el despacho de Recursos Humanos. Cada estrella llena tu maletín de bonus.'))); } }
  if (p === 'titulo') crMusica('menu');
}
function crModal(html, clase = '') {
  const m = $('#cr-modal'); m.hidden = false; m.className = 'cr-modal ' + clase;
  $('#cr-tarjeta').innerHTML = html;
  const x = $('#cr-tarjeta .cr-x'); if (x) x.onclick = () => { play('select'); crCierraModal(); };
}
function crCierraModal() { $('#cr-modal').hidden = true; $('#cr-tarjeta').innerHTML = ''; }
function crAviso(titulo, texto) {
  crModal(`<span class="cr-quien">${tr('LOLA · DESPEDIDA POR MICROBLIZZ')}</span><h3>${crH(titulo)}</h3><p class="cr-txt">${crH(texto)}</p><button class="cr-btn" id="cr-ok">${tr('¡VALE!')}</button>`, 'cr-aviso');
  $('#cr-ok').onclick = () => { play('select'); crCierraModal(); };
}
/* ---------- la barra del mapa ---------- */
function crPintaBarra() {
  const total = crEstrellasTotal(), lleno = SAVE.maletin >= CR_MALETIN;
  $('#cr-barra').innerHTML = `
    <span class="cr-pill">${CR_SVG.oro}<b>${fmt(SAVE.oro)}</b></span>
    <span class="cr-pill">${CR_SVG.estrella}<b>${total}</b><i class="cr-mini"><i style="width:${Math.min(100, (SAVE.maletin / CR_MALETIN) * 100)}%"></i></i></span>
    ${lleno ? `<button class="cr-redondo cr-brilla" id="cr-b-maletin" aria-label="${tr('Maletín de bonus')}">${CR_SVG.maletin}</button>` : ''}
    <span class="cr-hueco"></span>
    <button class="cr-redondo" id="cr-b-tienda" aria-label="${tr('Máquina de café')}">${CR_SVG.taza}</button>
    <button class="cr-redondo" id="cr-b-opc" aria-label="${tr('Opciones')}">${CR_SVG.rueda}</button>`;
  $('#cr-b-tienda').onclick = () => { play('select'); crAbreTienda(); };
  $('#cr-b-opc').onclick = () => { play('select'); crAbreOpciones(); };
  if (lleno) $('#cr-b-maletin').onclick = () => { play('select'); crAbreMaletin(); };
}
/* ---------- el memorándum antes de jugar ---------- */
function crAbreIntro(id) {
  const N = crNivel(id), est = crEstrellasDe(id), rec = SAVE.niveles[id] ? SAVE.niveles[id].p : 0;
  const objs = N.obj.map(o => `<li><img src="${crIconoImg(o.t === 'puntos' ? 'puntos' : o.t, o.c || 0)}" alt=""><span>${crH(crTextoObjetivo(o))}</span></li>`).join('');
  crModal(`<button class="cr-x" aria-label="${tr('Cerrar')}">${CR_SVG.cerrar}</button>
    <small class="cr-planta">${tr(CR_PLANTAS[0].n)}</small><h2 class="cr-nivel">${tr('NIVEL ' + id)}</h2><p class="cr-nombre">${crH(tr(N.nombre))}</p>
    <div class="cr-memo"><b>${tr('MEMORÁNDUM INTERNO')}</b><p>${crH(tr(N.memo))}</p></div>
    <ul class="cr-objs">${objs}</ul>
    <p class="cr-movs">${tr(N.movs + ' movimientos')}</p>
    <div class="cr-estr">${[0, 1, 2].map(k => (k < est ? CR_SVG.estrella : CR_SVG.estrellaOff)).join('')}${rec ? `<small>${tr('Récord: ' + fmt(rec))}</small>` : ''}</div>
    <button class="cr-btn" id="cr-ya">${tr('¡A TRABAJAR!')}</button>`, 'cr-intro');
  $('#cr-ya').onclick = () => { play('go'); crJugarNivel(id); };
}
function crJugarNivel(id) {
  crCierraModal(); crIrA('partida'); CR_IN.sel = null; CR_IN.martillo = false; CR_IN.arrastra = false;
  crEmpieza(id); crTutoEmpieza();
}
/* ---------- el final de un nivel ---------- */
const CR_FRASES_GANA = ['Recursos Humanos lo llama «rendimiento aceptable».', 'Te han subido el sueldo un 0 %. ¡Enhorabuena!', 'Microblizz se atribuye tu éxito en una nota de prensa.', 'Tu jefe ha dicho «bien» sin mirarte. Es un récord.'];
const CR_FRASES_PIERDE = ['Recursos Humanos ha tomado nota. Con boli rojo.', 'No pasa nada: aquí nadie mira los resultados. Salvo todos.', 'Microblizz lo llama «oportunidad de crecimiento».'];
const crPrecioMas5 = () => 300 * (CR_P.mas5 + 1);
function crPantallaFin(gana) {
  const P = CR_P, N = P.N;
  if (gana) {
    const R = P.premio, sig = crNivel(N.id + 1);
    crModal(`<h2 class="cr-titulo-fin">${tr('¡NIVEL SUPERADO!')}</h2>
      <div class="cr-estr cr-grande">${[0, 1, 2].map(k => `<span class="cr-e${k < P.estrellas ? ' on' : ''}" style="animation-delay:${0.25 + k * 0.35}s">${k < P.estrellas ? CR_SVG.estrella : CR_SVG.estrellaOff}</span>`).join('')}</div>
      <p class="cr-puntos">${fmt(P.puntos)} <small>${tr('PUNTOS')}</small></p>
      ${R.record ? `<p class="cr-record">${tr('¡NUEVO RÉCORD!')}</p>` : ''}
      <div class="cr-premios"><span class="cr-pill">${CR_SVG.oro}<b>+${R.oro}</b></span>${R.nuevas ? `<span class="cr-pill">${CR_SVG.estrella}<b>+${R.nuevas}</b></span>` : ''}</div>
      <div class="cr-maletin"><span>${tr('Maletín de bonus')}</span><i class="cr-mini cr-ancha"><i style="width:${Math.min(100, (SAVE.maletin / CR_MALETIN) * 100)}%"></i></i><b>${Math.min(SAVE.maletin, CR_MALETIN)}/${CR_MALETIN}</b></div>
      <p class="cr-txt">${crH(tr(crElige(CR_FRASES_GANA)))}</p>
      <div class="cr-fila">${sig ? `<button class="cr-btn" id="cr-sig">${tr('SIGUIENTE')}</button>` : ''}<button class="cr-btn2" id="cr-mapa">${tr('MAPA')}</button></div>`, 'cr-fin');
    [0, 1, 2].forEach(k => { if (k < P.estrellas) crDespues(0.25 + k * 0.35, () => play('crEstrella', k)); });
    if (sig) $('#cr-sig').onclick = () => { play('select'); crAbreIntro(sig.id); };
    $('#cr-mapa').onclick = () => { play('select'); crIrA('mapa'); };
    return;
  }
  const faltan = P.obj.filter(o => !crObjListo(o)).map(o => {
    const n = o.t === 'puntos' ? fmt(o.n - P.puntos) : o.t === 'jefe' ? Math.ceil(P.jefe.vida) : o.total - o.hecho;
    return `<li><img src="${crIconoImg(o.t === 'puntos' ? 'puntos' : o.t, o.c || 0)}" alt=""><b>${n}</b></li>`;
  }).join('');
  const cafe = SAVE.potes.cafe > 0, precio = crPrecioMas5(), puede = P.mas5 < 2 && (cafe || SAVE.oro >= precio);
  crModal(`<h2 class="cr-titulo-fin cr-pierde">${tr('¡SIN MOVIMIENTOS!')}</h2>
    <p class="cr-txt">${tr('Te faltaba muy poco:')}</p><ul class="cr-faltan">${faltan}</ul>
    ${puede ? `<button class="cr-btn cr-oferta" id="cr-mas5"><b>${tr('+5 MOVIMIENTOS')}</b><small>${cafe ? tr('Gasta 1 café') : tr(precio + ' de oro')}</small></button>` : ''}
    <p class="cr-txt">${crH(tr(crElige(CR_FRASES_PIERDE)))}</p>
    <div class="cr-fila"><button class="cr-btn${puede ? '2' : ''}" id="cr-otra">${tr('REINTENTAR')}</button><button class="cr-btn2" id="cr-mapa">${tr('MAPA')}</button></div>`, 'cr-fin');
  if (puede) $('#cr-mas5').onclick = () => { if (cafe) SAVE.potes.cafe--; else SAVE.oro -= precio; crGuarda(); crCierraModal(); crMusica(N.musica); crMasMovs(5); };
  $('#cr-otra').onclick = () => { play('select'); crJugarNivel(N.id); };
  $('#cr-mapa').onclick = () => { play('select'); crIrA('mapa'); };
}
/* ---------- pausa y opciones ---------- */
function crAbrePausa() {
  if (CR_P.estado !== 'jugando') return;
  CR_PANT.pausa = true;
  crModal(`<h2 class="cr-titulo-fin">${tr('PAUSA')}</h2><p class="cr-txt">${tr('Microblizz también para a tomar café. Diez minutos. Sin cobrar.')}</p>
    <button class="cr-btn" id="cr-seguir">${tr('SEGUIR')}</button>
    <div class="cr-fila"><button class="cr-btn2" id="cr-otra">${tr('REINTENTAR')}</button><button class="cr-btn2" id="cr-mapa">${tr('MAPA')}</button></div>
    <button class="cr-enlace" id="cr-opc">${tr('Opciones')}</button>`, 'cr-pausa');
  $('#cr-seguir').onclick = () => { play('select'); crCierraModal(); CR_PANT.pausa = false; };
  $('#cr-otra').onclick = () => { play('select'); crJugarNivel(CR_P.N.id); };
  $('#cr-mapa').onclick = () => { play('select'); crParaTodo(); CR_P.estado = 'nada'; crIrA('mapa'); };
  $('#cr-opc').onclick = () => { play('select'); crAbreOpciones(true); };
}
function crAbreOpciones(desdePausa) {
  crModal(`<button class="cr-x" aria-label="${tr('Cerrar')}">${CR_SVG.cerrar}</button><h2 class="cr-titulo-fin">${tr('OPCIONES')}</h2>
    <div class="opt-list cr-opts">
      <div class="opt-row"><span><b>${tr('Sonido')}</b></span><button class="cr-btn2 cr-peq" id="cr-o-son"></button></div>
      <div class="opt-row"><span><b>${tr('Música')}</b></span><button class="cr-btn2 cr-peq" id="cr-o-mus"></button></div>
      <div class="opt-row"><span><b>${tr('Idioma / Language')}</b><br>${tr('Automático: el del navegador. Al cambiarlo se recarga la página.')}</span><span class="idioma-fl" id="idioma-banderas"></span></div>
      <div class="opt-row" id="cr-o-inst" hidden><span><b>${tr('Instalar como app')}</b><br>${tr('Juega desde la pantalla de inicio, sin barras del navegador.')}</span><button class="cr-btn2 cr-peq" id="cr-o-instb">${CR_SVG.movil}${tr('INSTALAR')}</button></div>
      <div class="opt-row"><span><b>${tr('Empezar de cero')}</b><br>${tr('Borra tus estrellas, tu oro y tus ayudas.')}</span><button class="cr-btn2 cr-peq cr-peligro" id="cr-o-borra">${tr('BORRAR')}</button></div>
    </div>
    <p class="cr-ver">${tr('Fans of Crush · versión ' + VERSION)}</p>`, 'cr-opciones');
  if (window.filaCuenta) $('.cr-opts').insertBefore(window.filaCuenta, $('#cr-o-inst'));
  try { pintarBanderas($('#idioma-banderas'))(); } catch (e) { /* sin banderas */ }
  const pinta = () => { $('#cr-o-son').textContent = SAVE.muted ? tr('APAGADO') : tr('ENCENDIDO'); $('#cr-o-mus').textContent = SAVE.musica === false ? tr('APAGADA') : tr('ENCENDIDA'); };
  pinta();
  $('#cr-o-son').onclick = () => { SAVE.muted = !SAVE.muted; applyVolume(); crGuarda(); play('select'); pinta(); };
  $('#cr-o-mus').onclick = () => { SAVE.musica = SAVE.musica === false; applyVolume(); crGuarda(); play('select'); pinta(); };
  if (crPuedeInstalar()) { $('#cr-o-inst').hidden = false; $('#cr-o-instb').onclick = crInstala; }
  $('#cr-o-borra').onclick = () => confirmBox(tr('¿EMPEZAR DE CERO?'), tr('Se borran tus estrellas, tu oro y tus ayudas. No se puede deshacer.'), tr('BORRAR'), () => { crBorraTodo(); crIrA('mapa'); });
  if (desdePausa) $('#cr-tarjeta .cr-x').onclick = () => { play('select'); crAbrePausa(); };
}
/* ---------- la máquina de café (tienda) y el maletín de bonus ---------- */
const CR_TIENDA = [
  { k: 'martillo', n: 'MARTILLO', d: 'Despide una ficha o rompe una capa, sin gastar movimiento.', p: 250 },
  { k: 'cafe', n: 'CAFÉ +5', d: 'Cinco movimientos más. Recién hecho.', p: 400 },
  { k: 'mezcla', n: 'REESTRUCTURAR', d: 'Mezcla el tablero. Como hace Microblizz cada lunes.', p: 150 },
];
function crIconoPoteImg(k) {
  const clave = 'pote:' + k; if (CR_ICONO_IMG[clave]) return CR_ICONO_IMG[clave];
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const x = cv.getContext('2d'); x.translate(48, 50); x.scale(1.5, 1.5);
  x.beginPath(); x.arc(0, 0, 28, 0, CR_TAU); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 3; x.strokeStyle = CR_COL.tinta; x.stroke();
  crIconoPote(x, k, CR_POTES.find(P => P.k === k).col); return (CR_ICONO_IMG[clave] = cv.toDataURL());
}
function crAbreTienda() {
  const vuelve = CR_PANT.actual === 'partida';
  const filas = CR_TIENDA.map(T => `<li><img src="${crIconoPoteImg(T.k)}" alt=""><span><b>${tr(T.n)}</b><small>${tr(T.d)}</small><em>${tr('Tienes: ' + (SAVE.potes[T.k] || 0))}</em></span><button class="cr-btn cr-peq" data-k="${T.k}"${SAVE.oro < T.p ? ' disabled' : ''}>${CR_SVG.oro}${T.p}</button></li>`).join('');
  crModal(`<button class="cr-x" aria-label="${tr('Cerrar')}">${CR_SVG.cerrar}</button><h2 class="cr-titulo-fin">${tr('MÁQUINA DE CAFÉ')}</h2>
    <p class="cr-txt">${tr('Acepta oro. No devuelve cambio.')}</p><span class="cr-pill cr-centro">${CR_SVG.oro}<b>${fmt(SAVE.oro)}</b></span>
    <ul class="cr-tienda">${filas}</ul>`, 'cr-tienda-m');
  for (const b of document.querySelectorAll('.cr-tienda button')) b.onclick = () => {
    const T = CR_TIENDA.find(q => q.k === b.dataset.k); if (!T || SAVE.oro < T.p) return;
    SAVE.oro -= T.p; SAVE.potes[T.k] = (SAVE.potes[T.k] || 0) + 1; crGuarda(); play('crMoneda'); crAbreTienda(); if (!vuelve) crPintaBarra();
  };
  if (vuelve) { CR_PANT.pausa = true; $('#cr-tarjeta .cr-x').onclick = () => { play('select'); crCierraModal(); CR_PANT.pausa = false; }; }
  else $('#cr-tarjeta .cr-x').onclick = () => { play('select'); crCierraModal(); crPintaBarra(); };
}
function crAbreMaletin() {
  if (SAVE.maletin < CR_MALETIN) return;
  SAVE.maletin -= CR_MALETIN;
  const potes = ['martillo', 'cafe', 'mezcla'], uno = crElige(potes), otro = crElige(potes.filter(k => k !== uno)), oro = 150;
  SAVE.potes[uno] += 2; SAVE.potes[otro] += 1; SAVE.oro += oro; crGuarda();
  const nombre = k => tr(CR_POTES.find(P => P.k === k).n);
  crModal(`<h2 class="cr-titulo-fin">${tr('MALETÍN DE BONUS')}</h2><div class="cr-abre">${CR_SVG.maletin}</div>
    <p class="cr-txt">${tr('Como los de la directiva, pero con cosas útiles dentro.')}</p>
    <ul class="cr-faltan cr-regalos"><li><img src="${crIconoPoteImg(uno)}" alt=""><b>×2</b><small>${nombre(uno)}</small></li><li><img src="${crIconoPoteImg(otro)}" alt=""><b>×1</b><small>${nombre(otro)}</small></li><li>${CR_SVG.oro}<b>+${oro}</b><small>${tr('ORO')}</small></li></ul>
    <button class="cr-btn" id="cr-ok">${tr('¡GENIAL!')}</button>`, 'cr-fin');
  play('crRescate'); crConfeti(90);
  $('#cr-ok').onclick = () => { play('select'); crCierraModal(); crPintaBarra(); };
}

;
// Fans of Crush · PRINCIPAL: el lienzo y su tamaño, la portada, los toques (arrastrar fichas, potenciadores, el mapa), instalar como app,
// el bucle de cada fotograma y el arranque.
'use strict';
const CR_CV = document.getElementById('cv'), CR_CTX = CR_CV.getContext('2d');
const CR_ESCENARIO = document.getElementById('stage'), CR_UI = document.getElementById('cr-ui');
const CR_IN = { sel: null, x0: 0, y0: 0, arrastra: false, martillo: false };

function crAjusta() {
  const bw = document.body.clientWidth, bh = document.body.clientHeight, estrecho = bw < 600, pad = estrecho ? 0 : 24;
  const LH = estrecho ? clamp(Math.round((540 * bh) / Math.max(1, bw)), 960, 1170) : 960;
  let w = bw - pad * 2, h = (w * LH) / 540;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * 540) / LH; }
  w = Math.max(200, Math.floor(w)); h = Math.floor((w * LH) / 540);
  CR_ESCENARIO.style.width = w + 'px'; CR_ESCENARIO.style.height = h + 'px';
  CR_V.H = LH; CR_V.sc = w / 540; CR_V.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  CR_CV.width = Math.round(w * CR_V.dpr); CR_CV.height = Math.round(h * CR_V.dpr);
  CR_UI.style.height = LH + 'px'; CR_UI.style.transform = `scale(${w / 540})`;
  crMide();
  if (CR_PANT.actual === 'mapa') CR_MAPA.s = clamp(CR_MAPA.s, 0, CR_MAPA_LARGO() - CR_V.H);
}
/* ---------- la portada: el logo, chapas que caen y CrazyBunny saludando ---------- */
const CR_LLUVIA = Array.from({ length: 12 }, (_, i) => ({ f: i % 6, x: (i * 97) % 540, y: (i * 173) % 960, v: 34 + (i * 37) % 40, r: (i * 1.7) % 6.28, s: 0.95 + ((i * 13) % 10) / 18 }));
const CR_PORTADA = { clave: '', logo: null, conejo: null };
function crPortadaLienzos() {   // el logo y CrazyBunny se pintan una vez (son lo que más cuesta) y después solo se copian
  const V = CR_V, k = V.sc * V.dpr, clave = [k, VERSION].join(':');
  if (CR_PORTADA.clave === clave) return;
  CR_PORTADA.clave = clave;
  const logo = document.createElement('canvas'); logo.width = Math.ceil(540 * k); logo.height = Math.ceil(260 * k);
  let f = logo.getContext('2d'); f.setTransform(k, 0, 0, k, 0, 0); f.translate(270, 140); f.rotate(-0.04);
  crLetras(f, 'FANS OF', 0, -58, 42, '#ffffff', 0.3, true); crLetras(f, 'CRUSH', 0, 12, 112, '#ff7a96', 0.2, true);
  const conejo = document.createElement('canvas'); conejo.width = Math.ceil(260 * k); conejo.height = Math.ceil(220 * k);
  f = conejo.getContext('2d'); f.setTransform(k, 0, 0, k, 0, 0); f.translate(130, 210); f.scale(2.9, 2.9); f.lineJoin = 'round'; f.lineCap = 'round'; if (ART.bunny) ART.bunny(f);
  Object.assign(CR_PORTADA, { logo, conejo });
}
function crPortadaPinta(c, t, dt) {
  const V = CR_V;
  crFondo(c, CR_FONDO_PORTADA, 11, 0.32);
  crPortadaLienzos();
  for (const L of CR_LLUVIA) {
    L.y += L.v * dt; L.r += dt * 0.6; if (L.y > V.H + 60) { L.y = -60; L.x = Math.random() * 540; }
    const sp = crSprite('n', L.f, V.px); crPonSprite(c, sp, L.x, L.y, V.k * L.s, V.k * L.s, 0.85, Math.sin(L.r) * 0.3);
  }
  const y0 = V.H * 0.22 + Math.sin(t * 1.6) * 4;
  c.drawImage(CR_PORTADA.logo, 0, y0 - 140, 540, 260);
  for (let i = 0; i < 6; i++) { const a = t * 1.3 + i * 1.05, x = 270 + Math.cos(a) * 200, y = y0 - 10 + Math.sin(a) * 70; c.beginPath(); starPath(c, x, y, 7 + 3 * Math.sin(t * 4 + i), 3); c.fillStyle = '#ffffff'; c.fill(); }
  const by = V.H * 0.62, salto = Math.abs(Math.sin(t * 2.4)) * 16;
  c.beginPath(); c.ellipse(270, by + 6, 70 - salto, 14, 0, 0, CR_TAU); c.fillStyle = 'rgba(74,45,107,.18)'; c.fill();
  c.drawImage(CR_PORTADA.conejo, 140, by - salto - 210, 260, 220);
}
/* ---------- los toques ---------- */
function crLogico(e) { const r = CR_CV.getBoundingClientRect(); return [(e.clientX - r.left) / CR_V.sc, (e.clientY - r.top) / CR_V.sc]; }
function crTocaPote(i) {
  const P = CR_POTES[i];
  if ((SAVE.potes[P.k] || 0) <= 0) { play('select'); crAbreTienda(); return; }
  if (CR_P.estado !== 'jugando' || crOcupado()) return;
  if (P.k === 'martillo') {
    CR_IN.martillo = !CR_IN.martillo; CR_IN.sel = null; play('select');
    if (CR_IN.martillo) crLola('Toca la ficha que quieras despedir. Sin preaviso.', 3, 5);
    return;
  }
  crUsaPote(P.k);
}
function crToqueAbajo(lx, ly) {
  if (CR_PANT.actual === 'mapa') { crMapaAbajo(lx, ly); return; }
  if (CR_PANT.actual !== 'partida' || CR_PANT.pausa) return;
  if (crEnPausa(lx, ly)) { play('select'); crAbrePausa(); return; }
  const i = crPoteEn(lx, ly); if (i >= 0) { crTocaPote(i); return; }
  if (CR_P.estado !== 'jugando') return;
  const cas = crCasillaEn(lx - CR_FX.tx, ly - CR_FX.ty);
  if (!cas) { CR_IN.sel = null; return; }
  const [x, y] = cas;
  if (CR_IN.martillo) { if (!crOcupado() && crUsaPote('martillo', x, y)) CR_IN.martillo = false; else play('crNoVale'); return; }
  if (crOcupado()) return;
  const S = CR_IN.sel;
  if (S && Math.abs(S[0] - x) + Math.abs(S[1] - y) === 1) { CR_IN.sel = null; crJuega(S[0], S[1], x, y); return; }
  if (crMovible(x, y)) { CR_IN.sel = [x, y]; CR_IN.x0 = lx; CR_IN.y0 = ly; CR_IN.arrastra = true; }
  else CR_IN.sel = null;
}
function crToqueMueve(lx, ly) {
  if (CR_PANT.actual === 'mapa') { crMapaMueve(lx, ly); return; }
  if (!CR_IN.arrastra || !CR_IN.sel) return;
  const dx = lx - CR_IN.x0, dy = ly - CR_IN.y0, umbral = CR_V.cel * 0.3;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < umbral) return;
  const [x, y] = CR_IN.sel, [nx, ny] = Math.abs(dx) > Math.abs(dy) ? [x + Math.sign(dx), y] : [x, y + Math.sign(dy)];
  CR_IN.arrastra = false; CR_IN.sel = null;
  if (crDentro(nx, ny)) crJuega(x, y, nx, ny);
}
function crToqueArriba(lx, ly) {
  if (CR_PANT.actual === 'mapa') { crMapaArriba(lx, ly); return; }
  CR_IN.arrastra = false;
}
function crJuega(ax, ay, bx, by) { if (!crTutoPermite(ax, ay, bx, by)) return; crIntenta(ax, ay, bx, by); }
CR_CV.addEventListener('pointerdown', e => { e.preventDefault(); try { CR_CV.setPointerCapture(e.pointerId); } catch (er) { /* sin captura */ } crToqueAbajo(...crLogico(e)); });
CR_CV.addEventListener('pointermove', e => { crToqueMueve(...crLogico(e)); });
CR_CV.addEventListener('pointerup', e => crToqueArriba(...crLogico(e)));
CR_CV.addEventListener('pointercancel', e => crToqueArriba(...crLogico(e)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && CR_PANT.actual === 'partida') { if (CR_PANT.pausa) { crCierraModal(); CR_PANT.pausa = false; } else crAbrePausa(); }
});
/* ---------- instalar como app (el manifiesto y el modo sin conexión los pone NUCLEO) ---------- */
const CR_INST = { evento: null, ios: /iPad|iPhone|iPod/.test(navigator.userAgent), ya: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true };
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); CR_INST.evento = e; crBotonInstalar(); });
window.addEventListener('appinstalled', () => { CR_INST.evento = null; CR_INST.ya = true; crBotonInstalar(); });
const crPuedeInstalar = () => !CR_INST.ya && !NUCLEO.nativa && (!!CR_INST.evento || (CR_INST.ios && location.protocol === 'https:'));
function crBotonInstalar() { const b = $('#cr-instalar'); if (b) b.hidden = !crPuedeInstalar(); }
async function crInstala() {
  play('select');
  if (CR_INST.evento) { CR_INST.evento.prompt(); try { await CR_INST.evento.userChoice; } catch (e) { /* cerrado */ } CR_INST.evento = null; crBotonInstalar(); return; }
  crAviso(tr('INSTALAR EN EL IPHONE'), tr('iPhone: Compartir → Añadir a pantalla de inicio'));
}
/* ---------- el bucle ---------- */
let CR_ULT = 0;
function crFotograma(ahora) {
  requestAnimationFrame(crFotograma);
  const dt = Math.min(0.05, (ahora - CR_ULT) / 1000 || 0.016); CR_ULT = ahora;
  const t = ahora / 1000, c = CR_CTX;
  crDespuesAvanza(dt); crMusicaBucle();
  c.setTransform(CR_V.sc * CR_V.dpr, 0, 0, CR_V.sc * CR_V.dpr, 0, 0);
  if (CR_PANT.actual === 'partida') {
    if (!CR_PANT.pausa) {
      crSigue(dt); crTutoBucle(dt);
      if (CR_P.estado === 'jugando' && !crOcupado() && !CR_TUTO.paso) {
        CR_P.quieto += dt;
        if (!CR_P.pista && CR_P.quieto > (CR_P.N.id <= 2 ? 3 : 6)) { CR_P.pista = crBuscaPista(); if (CR_P.pista && CR_P.N.id <= 3) crLola('Mira las que se mueven solas: ahí hay jugada.', 1, 4); }
      }
    }
    crFxAvanza(dt);
    crPintaPartida(c, t, dt);
    crTutoPinta(c, t);
  } else if (CR_PANT.actual === 'mapa') { crMapaPinta(c, t, dt); crFxAvanza(dt); crFxPinta(c, t); }
  else crPortadaPinta(c, t, dt);
}
function crArranque() {
  crAjusta();
  window.addEventListener('resize', crAjusta);
  $('#cr-jugar').onclick = () => { play('go'); crIrA('mapa'); };
  $('#cr-p-opc').onclick = () => { play('select'); crAbreOpciones(); };
  $('#cr-instalar').onclick = crInstala;
  crBotonInstalar();
  crIrA('titulo');
  if (document.fonts) document.fonts.ready.then(() => { crOlvidaSprites(); CR_FONDO.clave = ''; CR_FONDO_PORTADA.clave = ''; CR_MARCO.clave = ''; CR_PORTADA.clave = ''; });
  requestAnimationFrame(crFotograma);
}
crArranque();
