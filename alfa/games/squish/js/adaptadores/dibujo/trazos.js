// Fans of Squish · adaptador · dibujo plano por encima de los animales · TRAZOS: el corazón, la mano que enseña, la nube de protesta, la estrella y las zetas.
'use strict';
(() => {
  const { TAU } = SQ,
    LIN = '#35121a';
  function corazon(g, x, y, k, al, c = '#ff5d8a') {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.globalAlpha = al;
    g.beginPath();
    g.moveTo(0, 0.42);
    g.bezierCurveTo(-0.72, -0.05, -0.42, -0.55, 0, -0.2);
    g.bezierCurveTo(0.42, -0.55, 0.72, -0.05, 0, 0.42);
    g.fillStyle = c;
    g.fill();
    g.lineWidth = 0.12;
    g.strokeStyle = '#5b1220';
    g.stroke();
    g.restore();
  }
  function mano(g, x, y, aprieta) {
    g.save();
    g.translate(x, y);
    const k = 0.0165 * (aprieta ? 0.92 : 1);
    g.scale(k, k);
    g.rotate(-0.35);
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-9, 2);
    g.lineTo(-9, -38);
    g.arc(0, -38, 9, Math.PI, 0);
    g.lineTo(9, -8);
    g.lineTo(30, -3);
    g.quadraticCurveTo(42, 2, 40, 16);
    g.lineTo(33, 46);
    g.lineTo(-10, 46);
    g.lineTo(-30, 16);
    g.quadraticCurveTo(-34, 4, -22, 4);
    g.closePath();
    g.shadowColor = 'rgba(60,20,10,.4)';
    g.shadowBlur = 14;
    g.shadowOffsetY = 6;
    g.fillStyle = '#fff6ea';
    g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = '#3a1420';
    g.lineWidth = 5;
    g.stroke();
    g.beginPath();
    g.moveTo(20, -3);
    g.lineTo(18, 12);
    g.moveTo(31, 0);
    g.lineTo(29, 14);
    g.lineWidth = 3.4;
    g.stroke();
    g.restore();
  }
  function nube(g, x, y, k, tau) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.rotate(Math.sin(tau * 9) * 0.05);
    const B = [
      [-0.4, 0.05, 0.21],
      [-0.2, -0.15, 0.23],
      [0.08, -0.2, 0.25],
      [0.34, -0.07, 0.22],
      [0.4, 0.12, 0.17],
      [0.14, 0.19, 0.21],
      [-0.17, 0.19, 0.2],
    ];
    for (const [c, m] of [
      [LIN, 0.045],
      ['#fffaf2', 0],
    ]) {
      g.fillStyle = c;
      for (const [u, v, q] of B) {
        g.beginPath();
        g.arc(u, v, q + m, 0, TAU);
        g.fill();
      }
      for (const [u, v, q] of [
        [-0.34, 0.44, 0.075],
        [-0.44, 0.6, 0.042],
      ]) {
        g.beginPath();
        g.arc(u, v, q + m, 0, TAU);
        g.fill();
      }
      if (!m) g.fillRect(-0.3, -0.12, 0.6, 0.28);
    }
    g.beginPath();
    for (let i = 0; i <= 90; i++) {
      const t = i / 90,
        a = t * TAU * 3.6 + tau * 2.2,
        q = 0.17 + 0.055 * Math.sin(t * 17);
      const u = -0.17 + t * 0.34 + Math.cos(a) * q * 0.62,
        v = Math.sin(a) * q * 0.85;
      g[i ? 'lineTo' : 'moveTo'](u, v);
    }
    g.lineWidth = 0.034;
    g.lineJoin = g.lineCap = 'round';
    g.strokeStyle = '#d9303f';
    g.stroke();
    g.restore();
  }
  function zetas(g, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.5 + i / 3) % 1;
      g.save();
      g.translate(x + 0.25 + q * 0.45 + Math.sin(q * 6 + i) * 0.05, y - 0.2 - q * 0.9);
      g.rotate(-0.15 + Math.sin(q * 5) * 0.15);
      const s = 0.12 + q * 0.16;
      g.globalAlpha = Math.sin(q * Math.PI);
      g.beginPath();
      g.moveTo(-s, -s);
      g.lineTo(s, -s);
      g.lineTo(-s, s);
      g.lineTo(s, s);
      g.lineJoin = g.lineCap = 'round';
      g.lineWidth = 0.13;
      g.strokeStyle = LIN;
      g.stroke();
      g.lineWidth = 0.065;
      g.strokeStyle = '#fff';
      g.stroke();
      g.restore();
    }
  }
  function estrella(g, x, y, r, c, giro = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(giro);
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.5 : r;
      g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
    }
    g.closePath();
    g.lineJoin = 'round';
    g.lineWidth = r * 0.42;
    g.strokeStyle = LIN;
    g.stroke();
    g.fillStyle = c;
    g.fill();
    g.restore();
  }
  function mareo(g, x, y, t) {
    for (let i = 0; i < 4; i++) {
      const a = t * 5 + (i * TAU) / 4;
      estrella(g, x + Math.cos(a) * 0.55, y + Math.sin(a) * 0.18, 0.13, '#ffd93b', a);
    }
  }
  Object.assign((SQ.dibujo = SQ.dibujo || {}), { corazon, mano, nube, zetas, estrella, mareo });
})();
