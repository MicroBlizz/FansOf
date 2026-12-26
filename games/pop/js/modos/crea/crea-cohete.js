// Fans of Pop · CREA TU NIVEL, el cohete que se ve (tarea 992): el cohete hace lo mismo que en los niveles (levanta las hundidas de su
// fila, js/comun/dibujo/cohetes.js). Aquí solo se enseña: al reventar despegan dos cohetes hacia los lados y cada burbuja sube al pasar
// por ella. Lola lo explica la primera vez que se elige o se juega con uno.
'use strict';
const PP_CREA_COHETE = Object.freeze({ paso: 0.11, sale: 0.12, vuelo: 0.8 });   // segundos por casilla, antes de despegar y lo que dura
function ppCreaCoheteLola() {
  // si Lola aún está con el consejo de entrada, se quita: el del cohete se dice ahora y no en el siguiente nivel
  if (!SAVE.tuto.creaCohete && PP_LOLA.actual === PP_TUTO.crea[0]) ppLolaCierra();
  ppTutorial('creaCohete');
}
// tras un toque (lo llama ppCreaPop, después de ppFxToque)
function ppCreaCoheteToque(T, r) {
  const n = T.n, col = i => i % n, fila = i => (i - (i % n)) / n;
  for (const c of r.pops) {
    if (!T.esp || T.esp[c] !== PP_ESP.cohete) continue;
    PP_CREA.vuelos.push({ c, t0: null });
    for (const j of r.subes) if (fila(j) === fila(c) && PP_FX.celdas[j]) PP_FX.celdas[j].demora = PP_CREA_COHETE.sale + Math.abs(col(j) - col(c)) * PP_CREA_COHETE.paso;
  }
}
function ppCreaCohetePinta(c, t) {
  const g = ppGeom(PP_CREA.T.n), s = g.celda;
  PP_CREA.vuelos = PP_CREA.vuelos.filter(v => v.t0 === null || t - v.t0 < PP_CREA_COHETE.vuelo);
  for (const v of PP_CREA.vuelos) {
    if (v.t0 === null) v.t0 = t;
    const k = t - v.t0 - PP_CREA_COHETE.sale;
    if (k < 0) continue;
    const [cx, cy] = ppCentro(g, v.c);
    for (const lado of [-1, 1]) {
      const x = cx + lado * (k / PP_CREA_COHETE.paso) * s;
      if (x < g.x - s / 2 || x > g.x + g.lado + s / 2) continue;
      for (let e = 1; e <= 4; e++) {
        const xx = x - lado * e * s * 0.28;
        if ((xx - cx) * lado < 0) break;
        c.fillStyle = e % 2 ? '#ffffff' : '#ffc4e0'; c.beginPath(); c.arc(xx, cy + (e % 2 ? 4 : -4), s * (0.2 - e * 0.03), 0, Math.PI * 2); c.fill();
      }
      c.save(); c.translate(x, cy); c.scale(lado, 1); c.rotate(Math.PI / 4);   // el dibujo mira arriba a la derecha
      ppIconoEsp(c, 'i-cohete', 0, 0, s * 1.05, '#ff9ccf');
      c.restore();
    }
  }
}
