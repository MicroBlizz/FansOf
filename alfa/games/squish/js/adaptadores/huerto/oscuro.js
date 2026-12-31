// Fans of Squish · adaptador · huerto · A OSCURAS: una manta negra sobre el tablero con un círculo de luz por cada animal contento y otro por el
// que se lleva en la mano. El suelo donde esperan queda en penumbra, para poder verlos.
'use strict';
// lo que alumbra un animal, en casillas
SQ.dibujo.alcance = (E, a) => {
  if (a.puesto && a.bien) return 1.05 + Math.max(a.w, a.h) * 0.62;
  if (E.suj && E.suj.a === a) return 1.15;
  return a.puesto ? 0.7 : 0;
};
// los círculos de luz de ahora, [x, y, radio]; `memoria` los hace crecer y apagarse poco a poco
SQ.dibujo.luces = (E, memoria) => {
  const luces = [], { alcance } = SQ.dibujo;
  for (const a of E.A) {
    memoria[a.k] = (memoria[a.k] || 0) + (alcance(E, a) - (memoria[a.k] || 0)) * 0.12;
    if (memoria[a.k] > 0.05) luces.push([a.x, a.y, memoria[a.k] * (1 + 0.02 * Math.sin(E.tau * 9 + a.x))]);
  }
  return luces;
};
SQ.dibujo.oscuro = (g, E, memoria) => {
  const { puzle: l, OX, OY } = E, luces = SQ.dibujo.luces(E, memoria);
  const manto = E.escena === 'fiesta' ? 0 : 1;
  memoria.manto = (memoria.manto || 0) + (manto - (memoria.manto || 0)) * 0.08;
  if (memoria.manto < 0.02) return;
  const luz = (paradas, [x, y, r]) => { const q = g.createRadialGradient(x, y, 0, x, y, r); paradas.forEach(([k, c]) => q.addColorStop(k, c)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, SQ.TAU); g.fill(); };
  g.save(); g.globalAlpha = memoria.manto;
  g.fillStyle = 'rgba(16,8,20,.42)'; g.fillRect(E.x0 - 2, 0, E.x1 - E.x0 + 4, 30);
  g.fillStyle = 'rgba(16,8,20,.90)'; g.beginPath(); g.roundRect(OX - 0.36, OY - 0.36, l.C + 0.72, l.R + 0.72, 0.3); g.fill();
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out';
  for (const q of luces) luz([[0, 'rgba(0,0,0,1)'], [0.62, 'rgba(0,0,0,.94)'], [1, 'rgba(0,0,0,0)']], q);
  g.globalCompositeOperation = 'source-over';
  for (const q of luces) luz([[0, 'rgba(255,214,120,.20)'], [1, 'rgba(255,190,90,0)']], q);
  g.restore();
};
