// Fans of Squish · adaptador · huerto · BOCADILLOS: lo que quieren las variantes, el sol, la sombra, el barro y «gírame». Sigue a dibujo/bocadillo.js.
'use strict';
(() => {
  const { pon, celda, aspa, aSuAire, LUZ, MENTA } = SQ.dibujo.piezas, corazon = SQ.dibujo.corazon, TINTA = '#35121a';
  function sol(g, x, y, r) {
    g.strokeStyle = TINTA; g.lineCap = 'round';
    for (const [ancho, color] of [[0.10, TINTA], [0.055, '#ffb41f']]) {
      g.lineWidth = ancho; g.strokeStyle = color; g.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); g.lineTo(x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75); }
      g.stroke();
    }
    g.beginPath(); g.arc(x, y, r, 0, SQ.TAU); g.fillStyle = '#ffd23c'; g.fill(); g.lineWidth = 0.03; g.strokeStyle = TINTA; g.stroke();
  }
  function nube(g, x, y, r) {
    const bolas = [[-0.9, 0.15, 0.6], [0, -0.2, 0.85], [0.9, 0.15, 0.6], [0, 0.3, 0.6]];
    for (const [extra, color] of [[0.03, TINTA], [0, '#ffffff']]) { g.fillStyle = color; g.beginPath(); for (const [a, b, c] of bolas) { g.moveTo(x + a * r + c * r + extra, y + b * r); g.arc(x + a * r, y + b * r, c * r + extra, 0, SQ.TAU); } g.fill(); }
  }
  function charco(g, x, y, r) {
    g.beginPath(); g.ellipse(x, y, r, r * 0.62, 0, 0, SQ.TAU); g.ellipse(x + r * 0.75, y + r * 0.42, r * 0.36, r * 0.26, 0, 0, SQ.TAU);
    g.lineWidth = 0.05; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = '#7a4a2e'; g.fill();
    g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.2, r * 0.3, r * 0.12, -0.3, 0, SQ.TAU); g.fillStyle = '#a8704c'; g.fill();
  }
  // la flecha redonda: «gírame»
  SQ.dibujo.flechaGiro = (g, x, y, r) => {
    const fin = 4.35, [px, py] = [x + Math.cos(fin) * r, y + Math.sin(fin) * r], a = fin + Math.PI / 2 + 0.2, l = r * 0.62;
    const punta = () => { g.beginPath(); g.moveTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.lineTo(px + Math.cos(a + 2.2) * l * 0.95, py + Math.sin(a + 2.2) * l * 0.95); g.lineTo(px + Math.cos(a - 2.2) * l * 0.95, py + Math.sin(a - 2.2) * l * 0.95); g.closePath(); };
    g.lineJoin = g.lineCap = 'round';
    for (const [ancho, color] of [[r * 0.52, TINTA], [r * 0.30, '#2fa8ff']]) {
      g.lineWidth = ancho; g.strokeStyle = g.fillStyle = color; g.beginPath(); g.arc(x, y, r, -0.55, fin); g.stroke();
      punta(); if (color === TINTA) { g.lineWidth = r * 0.22; g.stroke(); } g.fill();
    }
  };
  Object.assign(SQ.dibujo.quiere, {
    conejoN(g, R) { pon(g, R.zana, -0.34, -0.04, 0.86); aspa(g, -0.34, -0.02, 0.24, 0.10); pon(g, R.conejoN, 0.42, -0.04, 1.02); },
    sqA(g, R) { aSuAire(g, R, 'sqA', { lados: [[-0.42, 0], [0.42, 0]], l: 0.32, q: 0.08, grosor: 0.055, h: 0.96 }); },
    zorroB(g, R) {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const borde = i !== 1 || j % 4 === 0, x = (j - 2) * 0.31, y = (i - 1) * 0.33; celda(g, x, y - 0.04, 0.28, borde ? MENTA : LUZ); if (borde && (i + j) % 2 === 0) aspa(g, x, y, 0.06, 0.045); }
      pon(g, R.zorroB, 0, -0.05, 0.56);
    },
    castorV(g, R) { for (const s of [-1, 1]) { celda(g, s * 0.52, -0.04, 0.36, LUZ); corazon(g, s * 0.52, -0.06, 0.20, 1); } pon(g, R.castorV, 0, -0.04, 0.72); },
    mapacheD(g, R) { charco(g, -0.50, -0.26, 0.17); aspa(g, -0.48, -0.20, 0.13, 0.07); pon(g, R.caja, -0.48, 0.22, 0.34); aspa(g, -0.48, 0.26, 0.13, 0.07); pon(g, R.mapacheD, 0.26, -0.04, 0.98); },
    huronR(g, R) {
      for (let i = 0; i < 3; i++) celda(g, -0.36, (i - 1) * 0.33 - 0.04, 0.30, LUZ);
      g.save(); g.translate(0.22, -0.04); g.rotate(Math.PI / 2); pon(g, R.huronR, 0, 0, 0.24); g.restore();
    },
    meer(g, R) { sol(g, -0.36, -0.04, 0.19); pon(g, R.meer, 0.36, -0.04, 0.96); },
    cow(g, R) { nube(g, -0.40, -0.22, 0.20); g.fillStyle = '#3b6b5a88'; g.beginPath(); g.ellipse(-0.40, 0.24, 0.30, 0.10, 0, 0, SQ.TAU); g.fill(); pon(g, R.cow, 0.32, -0.02, 0.62); },
    barroSi(g, R) { charco(g, -0.38, 0, 0.30); corazon(g, -0.38, -0.26, 0.22, 1); pon(g, R.coon, 0.38, -0.04, 0.96); },
    barroNo(g) { charco(g, -0.04, -0.04, 0.38); aspa(g, 0, 0, 0.30, 0.11); },
    gira(g) { SQ.dibujo.flechaGiro(g, 0, -0.04, 0.32); },
  });
})();
