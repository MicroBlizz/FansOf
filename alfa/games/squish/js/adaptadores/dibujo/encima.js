// Fans of Squish · adaptador · dibujo plano · ENCIMA: lo que va pintado sobre cada animal (zetas, mareo, lágrimas, la nube de «no cabe») y lo
// que vuela entre ellos. Lo usan el tablero (interfaz/lienzo.js) y la cocina del inicio (inicio/vivos.js).
'use strict';
SQ.dibujo.sobreUno = (g, a, t) => {
  const { dibujo, E } = SQ, [x, y] = a.b.donde();
  if (a.sueno && !a.mimo) dibujo.zetas(g, x, y, t + a.fila);
  if (a.estrellas || a.mareado > 1.3) dibujo.mareo(g, x, y - 0.55, t);
  if (a.chorros) for (const s of [-1, 1]) dibujo.chorro(g, x + s * 0.20, y - 0.02, s, t + a.fila);
  if (a.nube > 0.03) dibujo.nube(g, SQ.entre(x + 0.80, E.x0 + 0.75, E.x1 - 0.75), Math.max(0.8, y - 1.22), a.nube * (1.05 + Math.sin(t * 7) * 0.03), t);
};
SQ.dibujo.vuelan = (g, E) => {
  const { dibujo } = SQ;
  for (const q of E.tiros) if (q.t > 0) { const k = q.t / q.d; dibujo.basura(g, SQ.mezcla(q.x0, q.x1, k), SQ.mezcla(q.y0, q.y1, k) - Math.sin(k * Math.PI) * 1.1, k * 9, q.tipo); }
  for (const q of E.humos) dibujo.humo(g, q.x, q.y, q.t / 0.9);
  for (const q of E.bums) {   // `k`: más pequeña, para la casa
    g.save(); g.translate(q.x, q.y); g.scale(q.k || 1, q.k || 1); dibujo.bum(g, 0, 0, q.t); g.restore();
  }
  for (const p of E.part) if (p.t > 0) dibujo.corazon(g, p.x + Math.sin(p.t * 4 + p.f) * 0.14, p.y - p.t * p.v, p.k * Math.min(1, p.t * 8), Math.max(0, 1 - p.t / 1.3));
};
