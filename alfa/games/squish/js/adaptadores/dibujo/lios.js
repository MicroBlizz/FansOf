// Fans of Squish · adaptador · dibujo plano por encima de los animales · LÍOS: lágrimas, basura que vuela, humo y la explosión.
'use strict';
(() => {
  const { TAU } = SQ,
    LIN = '#35121a';
  function chorro(g, x, y, lado, t) {
    g.save();
    g.translate(x, y);
    for (const [w, c] of [
      [0.17, '#2a6fae'],
      [0.11, '#8fdcff'],
      [0.04, '#ffffff'],
    ]) {
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(lado * 0.55, -0.75 - Math.sin(t * 20) * 0.05, lado * 0.98, 0.72);
      g.lineWidth = w;
      g.lineCap = 'round';
      g.strokeStyle = c;
      g.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const q = (t * 2.6 + i / 4) % 1,
        a = 1 - q;
      g.beginPath();
      g.arc(lado * (2 * a * q * 0.55 + q * q * 0.98) + Math.sin(i * 9 + t * 8) * 0.07, 2 * a * q * -0.8 + q * q * 0.72, 0.055, 0, TAU);
      g.fillStyle = '#bfeaff';
      g.fill();
      g.lineWidth = 0.02;
      g.strokeStyle = '#2a6fae';
      g.stroke();
    }
    g.restore();
  }
  function basura(g, x, y, a, tipo) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.lineWidth = 0.045;
    g.lineJoin = 'round';
    g.strokeStyle = LIN;
    g.beginPath();
    if (tipo === 0) {
      g.roundRect(-0.13, -0.19, 0.26, 0.38, 0.05);
      g.fillStyle = '#d9e2ec';
      g.fill();
      g.stroke();
      g.fillStyle = '#ee3b36';
      g.fillRect(-0.11, -0.08, 0.22, 0.16);
    } else if (tipo === 1) {
      g.moveTo(0, -0.2);
      for (const [u, v] of [
        [0.24, 0.16],
        [0.08, 0.04],
        [0, 0.24],
        [-0.08, 0.04],
        [-0.24, 0.16],
      ])
        g.lineTo(u, v);
      g.closePath();
      g.fillStyle = '#ffd84a';
      g.fill();
      g.stroke();
    } else {
      g.arc(0, 0.04, 0.18, 0, TAU);
      g.fillStyle = '#3fae5a';
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(-0.1, -0.24);
      g.lineTo(0, -0.12);
      g.lineTo(0.1, -0.24);
      g.stroke();
    }
    g.restore();
  }
  function humo(g, x, y, t) {
    const B = [...Array(9).keys()].map(i => {
      const a = i * 2.4,
        q = (0.2 + (i % 3) * 0.26) * (1 + t * 0.6);
      return [x + Math.cos(a) * q * 1.9, y + Math.sin(a) * q * 0.7 - t * 0.4, (0.46 + (i % 2) * 0.14) * (0.7 + t * 0.5)];
    });
    g.save();
    g.globalAlpha = t < 0.55 ? 1 : Math.max(0, (1 - t) / 0.45);
    for (const [c, m] of [
      [LIN, 0.05],
      ['#f4eef6', 0],
    ]) {
      g.fillStyle = c;
      for (const [u, v, r] of B) {
        g.beginPath();
        g.arc(u, v, r + m, 0, TAU);
        g.fill();
      }
    }
    g.restore();
  }
  function bum(g, x, y, t) {
    const k = t < 0.12 ? t / 0.12 : 1,
      al = t < 0.75 ? 1 : Math.max(0, 1 - (t - 0.75) / 0.35),
      pico = (n, r, q, c, giro) => {
        g.beginPath();
        for (let i = 0; i < n * 2; i++) {
          const a = giro + (i * Math.PI) / n,
            s = (i % 2 ? q : r) * (1 + 0.12 * Math.sin(i * 7.3));
          g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * s, Math.sin(a) * s);
        }
        g.closePath();
        g.fillStyle = c;
        g.fill();
      };
    g.save();
    g.translate(x, y);
    g.globalAlpha = al;
    g.scale(k * (1 + t * 0.25), k * (1 + t * 0.25));
    pico(13, 2.25, 1.45, LIN, 0.1);
    pico(13, 2.12, 1.4, '#ff5a1f', 0.1);
    pico(12, 1.65, 1.12, '#ffb41f', 0.3);
    pico(11, 1.12, 0.8, '#fff3a8', 0.5);
    g.rotate(-0.1);
    g.font = '700 .92px Fredoka, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 0.26;
    g.strokeStyle = LIN;
    g.strokeText(tr('¡BUM!'), 0, 0.04);
    g.fillStyle = '#fff';
    g.fillText(tr('¡BUM!'), 0, 0.04);
    g.restore();
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9 + 0.3,
        d = 0.7 + t * 2.6,
        r = 0.36 * (1 - t * 0.55);
      if (r <= 0) continue;
      g.globalAlpha = Math.max(0, 0.9 - t * 0.85);
      g.beginPath();
      g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, TAU);
      g.fillStyle = i % 2 ? '#5a4a44' : '#8a746a';
      g.fill();
    }
    g.globalAlpha = 1;
  }
  Object.assign((SQ.dibujo = SQ.dibujo || {}), { chorro, basura, humo, bum });
})();
