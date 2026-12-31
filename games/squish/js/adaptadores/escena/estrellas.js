// Fans of Squish · adaptador · ESTRELLAS de gelatina: las que se ganan caen sobre la pantalla, se aplastan, rebotan y se empujan.
'use strict';
SQ.creaEstrellas = (sc, cam, trasto) => {
  const SITIOS = [[-1.5, 0.16, -0.25], [0, -0.14, 0], [1.5, 0.16, 0.25]], ALTO = 3.2;
  let todas = null, lista = [], z = 1;
  const cae = (m, i) => ({ m, i, h: 7, v: 0, sq: 1, vs: 0, bx: 0, vx: 0, a: SITIOS[i][2], va: 0 });
  function choca(e) {
    e.vs -= -e.v * 1.05; e.v = e.v < -1.5 ? -e.v * 0.34 : 0; e.h = 0;
    for (const o of lista) if (o !== e && o.h <= 0.4) { const d = Math.sign(o.i - e.i); o.vx += d * 1.9; o.va += d * 2.4; o.vs += 2.6; }
  }
  function mueve(e, dt) {
    if (e.h > 0 || e.v > 0) { e.v -= 26 * dt; e.h += e.v * dt; if (e.h < 0) choca(e); }
    e.vs += ((1 - e.sq) * 210 - e.vs * 9) * dt; e.sq = SQ.entre(e.sq + e.vs * dt, 0.45, 1.5);
    e.vx += (-e.bx * 60 - e.vx * 5) * dt; e.bx += e.vx * dt;
    e.va += (-(e.a - SITIOS[e.i][2]) * 60 - e.va * 5) * dt; e.a += e.va * dt;
  }
  return {
    sale(i) {
      if (!todas) todas = SITIOS.map(() => { const m = trasto('estrella'); sc.add(m); m.visible = false; return m; });
      if (!lista.some(e => e.i === i)) lista.push(cae(todas[i], i));
    },
    quita() { for (const e of lista) e.m.visible = false; lista = []; },
    // el dedo espachurra la estrella que toca (x, y en casillas del juego): se aplasta, da un botecito y menea. Devuelve si tocó alguna.
    // Vuelan cerca de la cámara, así que se compara con donde SE VEN en la pantalla, no con donde están
    toca(x, y) {
      for (const e of lista) {
        if (e.h > 0.4) continue;
        const v = e.m.position.clone().project(cam), sx = SQ.W / 2 + v.x * SQ.W / 2 * z, sy = (1 - v.y) / 2 * SQ.H * z;
        if (Math.hypot(x - sx, y - sy) >= 0.85 * z) continue;
        e.vs -= 7; e.v = 5; e.va += x < sx ? 4 : -4;
        return true;
      }
      return false;
    },
    // desde: desde dónde se mira; y, a qué altura de la pantalla, en casillas de las de siempre
    pinta(dt, tau, desde, y) {
      z = desde;
      for (const e of lista) {
        for (let q = 0; q < 2; q++) mueve(e, dt / 2);
        const late = 1 + Math.sin(tau * 3 + e.i) * 0.03, w = 1.4 * z / Math.sqrt(e.sq) * late;
        e.m.visible = true; e.m.rotation.y = -e.a - Math.sin(tau * 2 + e.i * 2) * 0.06;
        e.m.position.set(3 + (SITIOS[e.i][0] + e.bx) * z, ALTO + e.h, (y + SITIOS[e.i][1]) * z); e.m.scale.set(w, 1.4 * z * e.sq, w);
      }
    },
  };
};
