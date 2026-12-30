// Fans of Squish · adaptador · huerto · TIERRA: los terrones y las gotas de barro que saltan. Se pintan encima de todo.
'use strict';
SQ.creaTierra = () => {
  let granos = [];
  const TIERRA = ['#9c6b4c', '#c98d5a', '#6b3d26'], BARRO = ['#6b3d26', '#7a4a2e', '#8a5636'];
  function salta(x, y, cuantos, fuerza, colores) {
    for (let i = 0; i < cuantos; i++) {
      const a = i * 2.4 + Math.random(), v = fuerza * (0.5 + Math.random());
      granos.push({ x, y, z: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 3 + Math.random() * 4, r: 0.05 + Math.random() * 0.10, c: colores[i % 3] });
    }
  }
  return {
    terrones: (x, y, cuantos, fuerza) => salta(x, y, cuantos, fuerza, TIERRA),
    salpica: (x, y) => salta(x, y, 5, 2.6, BARRO),
    pinta(g, dt) {
      for (const q of granos) { q.vz -= 16 * dt; q.z += q.vz * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
      granos = granos.filter(q => q.z > -0.2);
      g.strokeStyle = '#35121a';
      for (const q of granos) {
        const r = q.r * (1 + Math.max(0, q.z) * 0.35);
        g.beginPath(); g.ellipse(q.x, q.y - q.z * 0.25, r * 1.15, r, q.x, 0, SQ.TAU); g.fillStyle = q.c; g.fill(); g.lineWidth = r * 0.3; g.stroke();
      }
    },
  };
};
