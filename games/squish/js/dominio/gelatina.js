// Fans of Squish · dominio · GELATINA: las letras del título. Cada una cae, rebota, se aplasta y empuja a las de al lado. Puro: el reloj y el
// azar llegan de fuera. Medidas en alturas de letra: x, y, lo que se ha movido; a, cuánto está aplastada (1 sería del todo); g, inclinación.
'use strict';
(() => {
  const TOPE = 0.42, FUERZA = { x: 150, a: 210, g: 130 }, FRENO = { x: 9, a: 8.5, g: 8 }, PESO = 26;
  const muelle = (q, eje, meta, dt) => { const v = 'v' + eje; q[v] += ((meta - q[eje]) * FUERZA[eje] - q[v] * FRENO[eje]) * dt; q[eje] += q[v] * dt; };
  SQ.creaGelatina = (cuantas, cae = true) => Array.from({ length: cuantas }, (_, i) => ({
    x: 0, y: cae ? -3.4 : 0, a: 0, g: 0, vx: 0, vy: 0, va: 0, vg: 0, espera: cae ? 0.15 + i * 0.13 : 0,
  }));
  // al llegar al suelo se aplasta y rebota un poco
  function vuela(q, dt) {
    if (q.y === 0 && q.vy === 0) return false;
    q.vy += PESO * dt; q.y += q.vy * dt;
    if (q.y < 0) return false;
    const golpe = q.vy;
    q.y = 0; q.vy = golpe > 2.4 ? -golpe * 0.3 : 0; q.va += golpe * 0.62;
    return golpe > 2.4;
  }
  // avanza `dt` segundos; devuelve las que acaban de caer
  SQ.pasaGelatina = (L, tau, dt) => {
    const caen = [];
    L.forEach((q, i) => {
      if (q.espera > 0) { q.espera -= dt; return; }
      if (vuela(q, dt)) caen.push(i);
      const gorda = j => (L[j] && L[j].y > -0.3 ? L[j].a : 0);                        // la de al lado, aplastada, ocupa más y empuja
      muelle(q, 'x', (gorda(i - 1) - gorda(i + 1)) * 0.22, dt);
      muelle(q, 'a', 0.022 * Math.sin(tau * 1.9 + i * 0.75), dt);                     // respira
      muelle(q, 'g', q.x * 0.35 + 0.012 * Math.sin(tau * 1.1 + i * 1.7), dt);
      q.a = SQ.entre(q.a, -TOPE, TOPE);
    });
    return caen;
  };
  SQ.aprieta = (L, i, lado) => {
    L[i].va += 5.4; L[i].vg += lado * 1.6;
    for (const [j, s] of [[i - 1, -1], [i + 1, 1]]) if (L[j]) { L[j].vx += s * 1.1; L[j].va -= 1.2; }
  };
  const SORPRESAS = {
    salta(L, i) { L[i].vy = -5; L[i].va -= 3.4; },
    empuja(L, i, lado) { L[i].vx += lado * 2.6; L[i].vg += lado * 2; if (L[i + lado]) { L[i + lado].va += 2.6; L[i + lado].vx += lado * 1.6; } },
    ola(L) { L.forEach((q, i) => { q.espera = 0.001 + i * 0.07; q.vy = -3.6; q.y = Math.min(q.y, -0.001); }); },
  };
  // cada pocos segundos, una da la sorpresa
  SQ.sorprende = (L, azar) => {
    const r = azar(), cual = r < 0.5 ? 'salta' : r < 0.85 ? 'empuja' : 'ola';
    SORPRESAS[cual](L, Math.min(L.length - 1, Math.floor(azar() * L.length)), azar() < 0.5 ? -1 : 1);
    return cual;
  };
})();
