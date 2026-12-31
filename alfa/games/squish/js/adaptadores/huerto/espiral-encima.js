// Fans of Squish · adaptador · huerto · dibujo plano por encima del túnel: la luz de la bombilla del topo, los terrones que pasan, el barro que
// se estampa en la pantalla y el círculo que se cierra al entrar y al salir.
'use strict';
(() => {
  const { TAU } = SQ, TINTA = '#35121a';
  const MANCHAS = [[1.0, 3.0, 0.62], [4.9, 4.4, 0.72], [2.5, 1.8, 0.42], [5.2, 9.4, 0.55], [0.8, 8.8, 0.7], [3.7, 11.2, 0.6], [1.7, 6.0, 0.34]].map(([x, y, r], i) => ({ x, y, r, sale: 0.15 + i * 0.18 }));
  function luz(g, x, y, r, paradas) {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    paradas.forEach(([k, c]) => q.addColorStop(k, c));
    g.fillStyle = q; g.fillRect(-20, 0, SQ.W + 40, SQ.H + 5);
  }
  function bombilla(g, x, y, v, fuerza, t) {
    if (v.negro) luz(g, x, y + 1, fuerza > 0.5 ? 4.6 : 1.8, [[0, 'rgba(10,4,14,0)'], [0.55, 'rgba(10,4,14,.12)'], [1, 'rgba(10,4,14,.52)']]);
    g.globalCompositeOperation = 'lighter';
    const z = fuerza * (1 + 0.05 * Math.sin(t * 23));
    for (const [r, o] of [[2.4, 0.15], [0.75, 0.55]]) luz(g, x, y, r * z, [[0, `rgba(255,226,130,${o})`], [1, 'rgba(255,180,70,0)']]);
    g.globalCompositeOperation = 'source-over';
  }
  function terrones(g, v, t) {
    const colores = v.disco ? ['#ffe27a', '#ff8a9a', '#a0ecff'] : v.negro ? ['#3a2638', '#3a2638', '#4a3248'] : ['#8f5434', '#c98d5a', '#6b3d26'];
    for (let i = 0; i < 22; i++) {
      const k = (t * 1.5 + i * 0.381) % 1, a = i * 2.4 - t * 2.6, r = 1.9 + k * k * 7, w = 0.03 + 0.13 * k * k;
      g.beginPath(); g.ellipse(3 + Math.cos(a) * r, 6.3 + Math.sin(a) * r, w * 1.2, w, a * 3, 0, TAU);
      g.fillStyle = colores[i % 3]; g.fill(); g.lineWidth = w * 0.28; g.strokeStyle = TINTA; g.stroke();
    }
  }
  // un pegote que se estampa y va chorreando
  function mancha(g, { x, y, r, sale }, reloj) {
    const k = reloj - sale;
    if (k < 0) return;
    const s = Math.min(1, k / 0.10) * (1 + 0.25 * Math.max(0, 1 - k / 0.3) * Math.cos(k * 30)), chorrea = Math.max(0, k - 0.35) * 0.9;
    g.save(); g.translate(x, y); g.beginPath();
    for (let j = 0; j <= 60; j++) {
      const a = j / 60 * TAU, q = r * s * (1 + 0.07 * Math.sin(a * 5 + x * 3) + 0.09 * Math.sin(a * 3 + y)), px = Math.cos(a) * q;
      let py = Math.sin(a) * q;
      if (py > 0) for (const [dx, largo] of [[-0.4, 0.7], [0.12, 1.2], [0.5, 0.5]]) py += Math.exp(-((px / r - dx) ** 2) * 13) * chorrea * largo;
      g[j ? 'lineTo' : 'moveTo'](px, py);
    }
    g.closePath(); g.fillStyle = '#7a4a2e'; g.fill(); g.lineWidth = 0.055; g.lineJoin = 'round'; g.strokeStyle = TINTA; g.stroke();
    g.beginPath(); g.ellipse(-r * 0.3 * s, -r * 0.35 * s, r * 0.24 * s, r * 0.13 * s, -0.6, 0, TAU); g.fillStyle = 'rgba(255,226,196,.65)'; g.fill();
    g.restore();
  }
  SQ.dibujo.espiral = (g, tun, topo, fuerza) => {
    const v = SQ.TUNELES[tun.variante], t = tun.reloj + 0.6;
    bombilla(g, topo.x, topo.y - 0.95 * topo.s, v, fuerza, t); terrones(g, v, t);
    if (v.barro) for (const m of MANCHAS) mancha(g, m, tun.reloj);
  };
  // k: de 0, cerrado, a 1, abierto del todo. W y H, lo que se ve
  SQ.dibujo.iris = (g, k, W, H) => {
    if (k >= 1) return;
    const r = Math.max(0.001, k * Math.hypot(W, H) / 2 * 1.05);
    g.fillStyle = '#1c0a06'; g.beginPath(); g.rect(-20, -1, W + 40, H + 8); g.moveTo(W / 2 + r, H / 2); g.arc(W / 2, H / 2, r, 0, TAU, true); g.fill('evenodd');
  };
})();
