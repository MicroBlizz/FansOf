// Fans of Squish · aplicación · TÚNEL: el paso de un puzle al siguiente. Se abre un agujero, se cuelan, se atascan apretujados y salen de golpe.
'use strict';
(() => {
  const T1 = 0.62, T2 = 1.35, T3 = 2.05, T4 = 2.5;   // cuándo acaba cada trozo, en segundos
  const LADO = [-0.25, 0.62, -0.72, 0.3, -0.2];

  SQ.alTunel = sig => {   // sig: el puzle que viene, o 'ronda' en el reto
    const { E } = SQ;
    for (const a of E.A) { a.limpio(); a.mal = false; a.contento = 0; a.tx = a.x; a.ty = a.y; }
    E.tun = { t: 0, sig, cx: E.OX + E.puzle.C / 2, cy: E.OY + E.puzle.R / 2, y: 0, fase: 0, pita: 0, agujero: 0 };
    E.suj = null;
    if (E.huerto) { SQ.alEspiral(E, E.tun); SQ.puertos.musica.prisa(true); } else SQ.preparaCava(E, E.tun);
    SQ.muestra('tunel');
    SQ.puertos.voz.tono(420, 90, 0.6, 0.2);
  };
  // se cuelan dando vueltas por el agujero
  function seCuelan(E, u, k) {
    u.agujero = 0.75 + Math.min(0.25, k); E.tab.hueco = Math.min(1, k * 1.3) ** 2;
    E.A.forEach((a, i) => {
      const q = SQ.entre(k * 1.5 - i * 0.5 / E.A.length, 0, 1), d = 1 - q, g = q * 4, dx = a.tx - u.cx, dy = a.ty - u.cy;
      a.x = u.cx + (dx * Math.cos(g) - dy * Math.sin(g)) * d; a.y = u.cy + (dx * Math.sin(g) + dy * Math.cos(g)) * d;
      a.s = 1 - 0.85 * q * q; a.gy = -g * 1.5; a.cara = 'susto';
    });
  }
  function entran(E, u) {
    SQ.sueltaCava(E, u);
    Object.assign(E, { z: 1, x0: 0, x1: SQ.W });
    for (const a of E.A) { a.ang = a.quiereAng = 0; SQ.ponGiro(a, 0); }
    u.fase = 1; u.agujero = 0; E.tab.oculto = true;
    const orden = [...E.A].sort((a, b) => b.c.length - a.c.length), ALTO = [1.35, E.A.length > 3 ? 2.45 : 1.75, 2.75, 3.7, 4.6];
    u.g = orden[0]; u.z = Math.min(1.42, 3.05 / u.g.w);   // el más grande hace de tapón
    E.A.forEach((a, i) => {
      const o = orden.indexOf(a) - 1;
      a.fx = 3 + (o < 0 ? 0 : LADO[o]); a.fy = 9.3 - (o < 0 ? 0 : ALTO[o]);
      a.x = 3 + Math.sin(i * 2.4) * 0.7; a.y = -1.5 - i * 1.5; a.s = 0.92;
      a.b.pon(a.x, a.y, 0);
    });
    SQ.puertos.voz.ruido(1.1, 900, 300, 0.22);
  }
  function bajan(E, u, k, dt) {
    u.y += dt * 17;
    E.A.forEach((a, i) => {
      a.x = a.fx + Math.sin(u.t * 9 + i * 2) * 0.35 * (1 - k); a.y = -1.5 - i * 0.7 + (a.fy + 1.5 + i * 0.7) * k * k;
      a.gy = Math.sin(u.t * 7 + i) * 0.5 * (1 - k); a.cara = i % 2 ? 'susto' : 'mimo';
    });
  }
  function atascan(E, u) {
    const { voz } = SQ.puertos;
    u.fase = 2; u.tapon = true; E.tiembla = 0.25;
    voz.chof(); voz.ruido(0.2, 500, 90, 0.5);
    for (const a of E.A) a.b.golpe(3, 9.5, 3);
  }
  function aprietan(E, u, k, t) {
    E.A.forEach((a, i) => {
      const tapon = a === u.g;
      a.x = a.fx + Math.sin(t * 46 + i * 2) * 0.05 * (0.4 + k); a.y = a.fy + (tapon ? 0 : 0.16 * Math.sin(k * Math.PI));
      a.sy = 1.2; a.s = u.z * (1.02 + Math.sin(t * 30 + i) * 0.025); a.gy = tapon ? 0.07 : (i % 2 ? -0.42 : 0.42) + Math.sin(t * 38 + i) * 0.05; a.cara = 'apre';
    });
    if (!u.pita || t - T2 > u.pita * 0.16) { u.pita++; SQ.puertos.voz.tono(180 + u.pita * 30, 240 + u.pita * 40, 0.09, 0.10, 'triangle'); }
  }
  function taponazo(E, u) {
    const { voz } = SQ.puertos;
    u.fase = 3; u.tapon = false; E.tiembla = 0.4;
    voz.tono(180, 900, 0.12, 0.5); voz.ruido(0.25, 2500, 300, 0.5);
    for (const a of E.A) voz.habla(a.k, 'coge');
  }
  function salen(E, u, k, dt) {
    u.y += dt * 26;
    E.A.forEach((a, i) => { a.y = a.fy + k * (9 + i); a.gy += dt * 9 * (i % 2 ? 1 : -1); a.sy = 1; a.s = 0.92; a.cara = 'susto'; });
  }
  SQ.sigueTunel = dt => {
    const { E } = SQ, u = E.tun;
    if (!u) return;
    u.t += dt;
    if (u.espiral) { if (SQ.sigueEspiral(E, u)) SQ.salTunel(); return; }
    if (u.t < u.dura) { SQ.cava(E, u); return; }
    cuela(E, u, dt);
  };
  // `t`: lo que ha pasado desde que el agujero está hecho
  function cuela(E, u, dt) {
    const t = u.t - u.dura;
    if (t < T1) { seCuelan(E, u, t / T1); return; }
    if (!u.fase) entran(E, u);
    if (t < T2) { bajan(E, u, (t - T1) / (T2 - T1), dt); return; }
    if (t < T3) { if (u.fase < 2) atascan(E, u); aprietan(E, u, (t - T2) / (T3 - T2), t); return; }
    if (t < T4) { if (u.fase < 3) taponazo(E, u); salen(E, u, (t - T3) / (T4 - T3), dt); return; }
    SQ.salTunel();
  }
  // al acabar o al tocar la pantalla
  SQ.salTunel = () => {
    const { E } = SQ, { sig, espiral } = E.tun;
    SQ.sueltaCava(E, E.tun);
    E.tun = null; SQ.puertos.musica.prisa(false);
    for (const a of E.A) a.limpio();
    if (sig === 'ronda') { E.reto.r++; SQ.abreRonda(E.reto.sig); }
    else if (sig < SQ.PUZLES.length && SQ.seAbre(sig)) SQ.abre(sig);
    else { SQ.alInicio(); if (sig < SQ.PUZLES.length && SQ.existe(SQ.habitacionDe(sig))) SQ.puertos.pantalla.puerta(SQ.habitacionDe(sig), E.guarda.estrellas); }
    if (espiral) { E.iris = 0; if (E.topo) E.topo.cae = 0.55; }
  };
})();
