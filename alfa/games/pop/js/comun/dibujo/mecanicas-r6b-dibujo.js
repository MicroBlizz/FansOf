// Fans of Pop · el DIBUJO de las mecánicas de los mundos 55 y 56 (tarea 744): los charcos de aceite con su flecha, el kart que cruza al
// resbalar (f-circuito-kart, de Yoshi) y el marcador de «subes de nivel» (casilla-horda, de Yoshi) con lo que falta o el poder armado.
// Las reglas, en mundos/mecanicas/charco-horda.js. Lo llaman mecanicas-dibujo.js y pintar.js.
'use strict';
const PP_MEC_R6B_DIBUJO = (() => {
  const CRUCE = 0.35, TINTA = '#4a1f10';
  let cruce = null;   // el último resbalón: { e, de, a, t0 }
  const circulo = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
  const dibujo = (c, nombre, x, y, ancho) => {
    const im = PP_IMG[nombre]; if (!im) return;
    const h = ancho * im.height / im.width;
    c.drawImage(im, x - ancho / 2, y - h / 2, ancho, h);
  };
  // el aceite bajo la burbuja (un charco irregular con su brillo) y la flecha gorda encima, hacia donde resbala
  function charco(c, T, g, i, a, t) {
    const [x, y] = ppCentro(g, i), [bx, by] = ppCentro(g, a), s = g.celda, giro = Math.atan2(by - y, bx - x);
    c.save();
    c.beginPath(); c.ellipse(x, y + s * 0.12, s * 0.56, s * 0.46, (i % 5) * 0.4, 0, Math.PI * 2); c.fillStyle = 'rgba(96,46,14,0.5)'; c.fill();
    c.lineWidth = s * 0.08; c.strokeStyle = TINTA; c.stroke();
    circulo(c, x - s * 0.44, y + s * 0.34, s * 0.14); c.fillStyle = 'rgba(96,46,14,0.75)'; c.fill();
    c.translate(x, y); c.rotate(giro); c.translate(s * (0.1 + 0.06 * Math.sin(t * 5 + i)), 0);
    c.beginPath(); c.moveTo(s * 0.46, 0); c.lineTo(s * 0.04, -s * 0.34); c.lineTo(s * 0.04, -s * 0.13); c.lineTo(-s * 0.34, -s * 0.13);
    c.lineTo(-s * 0.34, s * 0.13); c.lineTo(s * 0.04, s * 0.13); c.lineTo(s * 0.04, s * 0.34); c.closePath();
    c.lineJoin = 'round'; c.lineWidth = s * 0.16; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = '#ffd64a'; c.fill();
    c.restore();
  }
  const resbala = (e, { de, a }) => { cruce = { e, de, a, t0: null }; };
  function kart(c, T, g, t) {
    if (!cruce || cruce.e !== T.mec) return;
    if (cruce.t0 === null) cruce.t0 = t;
    const f = (t - cruce.t0) / CRUCE; if (f >= 1) { cruce = null; return; }
    const [ax, ay] = ppCentro(g, cruce.de), [bx, by] = ppCentro(g, cruce.a);
    dibujo(c, 'f-circuito-kart', ax + (bx - ax) * f, ay + (by - ay) * f, g.celda * 2);
  }
  function charcos(c, T, g, t) {
    for (const [i, a] of Object.entries(T.mec.charcos)) if (T.up[i]) charco(c, T, g, +i, a, t);
    kart(c, T, g, t);
  }
  // el botón redondo junto al tablero (el sitio del de la grúa): lo que falta para subir de nivel, o el poder armado
  function marcador(c, T) {
    const e = T && T.mec;
    if (!e || e.tipo !== 'horda' || T.nim || T.hecho || T.repite) return;
    const { x, y, r } = PP_GRUA.sitio(T), armado = e.poder && PP_HORDA.PODER[e.poder];
    c.save();
    circulo(c, x, y + 5, r + 3); c.fillStyle = 'rgba(160,60,120,0.35)'; c.fill();
    circulo(c, x, y, r); c.fillStyle = armado ? '#ffd64a' : '#fff6e6'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.arc(x, y, r - 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (armado || e.pendientes ? 1 : e.xp / PP_MEC_CH.HORDA_CADA));
    c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#ff5fa8'; c.stroke();
    dibujo(c, armado ? armado.dibujo : 'casilla-horda', x, y - r * 0.08, r * 1.25);
    const bx = x + r * 0.72, by = y + r * 0.66;
    circulo(c, bx, by, r * 0.48); c.fillStyle = '#ff5fa8'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    c.font = `700 ${Math.round(r * 0.58)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.fillText(String(armado ? '!' : e.pendientes ? '!' : PP_MEC_CH.HORDA_CADA - e.xp), bx, by + 2);
    c.restore();
  }
  return Object.freeze({ charcos, resbala, marcador });
})();
