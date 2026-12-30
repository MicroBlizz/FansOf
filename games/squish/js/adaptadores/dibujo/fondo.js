// Fans of Squish · adaptador · dibujo plano por encima de los animales · FONDO: el confeti de la fiesta y la pared del túnel.
'use strict';
(() => {
  const { TAU } = SQ,
    LIN = '#35121a';
  function confeti(g, P, dt, H) {
    for (const p of P) {
      p.y += p.v * dt;
      p.f += dt * 5;
      if (p.y > H + 0.3) p.y = -0.3;
      g.save();
      g.translate(p.x + Math.sin(p.f * 0.6) * 0.3, p.y);
      g.rotate(p.f * 0.7);
      g.scale(1, Math.cos(p.f));
      g.fillStyle = p.c;
      g.fillRect(-p.a, -p.a * 0.6, p.a * 2, p.a * 1.2);
      g.restore();
    }
  }
  function tunel(g, W, H, y, tapon) {
    g.fillStyle = '#4a2416';
    g.fillRect(0, 0, W, H);
    const borde = (s, v) => W / 2 + s * (1.98 + 0.22 * Math.sin((v + y) * 1.3 + s) + 0.14 * Math.sin((v + y) * 2.9 + s * 2));
    for (const [m, c] of [
      [0, '#8a4a28'],
      [0.18, '#c47a45'],
      [0.34, '#35180e'],
    ]) {
      g.beginPath();
      for (const s of [-1, 1])
        for (let i = 0; i <= 40; i++) {
          const v = ((s < 0 ? i : 40 - i) / 40) * H;
          let x = borde(s, v) - s * m;
          if (tapon) x -= s * Math.max(0, 1 - Math.abs(v - 10.2) / 1.7) * 0.8;
          g[s < 0 && !i ? 'moveTo' : 'lineTo'](x, v);
        }
      g.closePath();
      g.fillStyle = c;
      g.fill();
    }
    for (let i = 0; i < 16; i++) {
      const v = ((((i * 2.37 - y * 0.9) % 16) + 16) % 16) - 1.5,
        s = i % 2 ? 1 : -1,
        x = borde(s, v) + s * (0.3 + ((i * 7) % 5) * 0.06);
      g.beginPath();
      g.ellipse(x, v, 0.13 + (i % 3) * 0.05, 0.1 + (i % 3) * 0.04, i, 0, TAU);
      g.fillStyle = ['#e3b184', '#ff6a4a', '#f0d2a8'][i % 3];
      g.fill();
      g.lineWidth = 0.035;
      g.strokeStyle = LIN;
      g.stroke();
    }
    g.strokeStyle = 'rgba(255,226,190,.30)';
    g.lineCap = 'round';
    g.lineWidth = 0.05;
    if (!tapon)
      for (let i = 0; i < 12; i++) {
        const x = W / 2 + Math.sin(i * 4.7) * 1.5,
          v = ((((i * 3.1 - y * 1.6) % 15) + 15) % 15) - 1;
        g.beginPath();
        g.moveTo(x, v);
        g.lineTo(x, v + 1.1);
        g.stroke();
      }
  }
  Object.assign((SQ.dibujo = SQ.dibujo || {}), { confeti, tunel });
})();
