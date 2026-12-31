// Fans of Squish · aplicación · ESPIRAL: el paso de un puzle a otro en el huerto. El topo se despierta de golpe, se lanza al centro, hace un
// agujero, caen todos y el túnel gira alrededor mientras ellos se quedan en medio. Aquí se decide qué hace cada uno; el túnel, en adaptadores/huerto/.
'use strict';
(() => {
  const T = { salta: 0.42, cava: 0.80, traga: 1.15, tunel: 1.70, sal: 3.30, fin: 3.60 }, VARIANTES = 6;
  const HUECOS = [[-1.35, 0.75], [1.35, 0.60], [-0.75, 2.75], [1.2, 2.55], [0.1, 4.3], [-1.6, 4.5], [1.7, 4.4], [0.2, 6.0], [-1.6, 6.2], [1.7, 6.1]];
  const { entre, mezcla, suave } = SQ, tramo = (t, a, b) => entre((t - a) / (b - a), 0, 1);

  SQ.alEspiral = (E, u) => {
    const { topo } = E, [cx, cy] = SQ.rincon(E);
    Object.assign(u, { espiral: true, variante: (E.guarda.tunel || 0) % VARIANTES, iris: 1, antes: 0, hecho: 0, topo: { x: topo.x, y: topo.y, tam: topo.tam }, rincon: [cx, cy] });
    E.guarda.tunel = u.variante + 1; SQ.salva();
    topo.cambia = 0; topo.risa = 0;
  };
  // una sola vez al llegar a cada momento
  function alLlegar(u, n, haz) { if (u.hecho < n) { u.hecho = n; haz(); } }
  function despierta(E, u, k) {
    const { topo } = E, { voz, escena } = SQ.puertos;
    alLlegar(u, 1, () => { voz.tono(300, 900, 0.16, 0.3); escena.terrones(topo.x, topo.y, 9, 2.4); });
    topo.cara = k < 0.55 ? 'susto' : 'loco'; topo.tiembla = k < 0.55;
    topo.bota = k < 0.55 ? Math.sin(k / 0.55 * Math.PI) * 0.8 : 0; topo.sy = k > 0.6 ? 1 - 0.28 * suave((k - 0.6) / 0.4) : 1; topo.s = topo.tam;
  }
  function seLanza(E, u, k) {
    const { topo } = E;
    alLlegar(u, 2, () => { SQ.puertos.voz.tono(240, 980, 0.4, 0.3); SQ.puertos.escena.terrones(topo.x, topo.y, 14, 3.4); });
    topo.tiembla = false; topo.x = mezcla(u.topo.x, u.cx, k); topo.y = mezcla(u.topo.y, u.cy, k) - Math.sin(k * Math.PI) * 1.6;
    topo.bota = Math.sin(k * Math.PI) * 6; topo.gy = -k * Math.PI * 4; topo.sy = 1.1; topo.s = mezcla(topo.tam, 1.05, k);
  }
  function escarba(E, u, k) {
    const { topo } = E, { voz, escena } = SQ.puertos;
    alLlegar(u, 3, () => { E.tiembla = 0.45; escena.terrones(u.cx, u.cy, 24, 5); voz.chof(); voz.ruido(0.4, 1400, 200, 0.5); });
    Object.assign(topo, { x: u.cx, y: u.cy, bota: 0, sy: 1, gy: -u.t * 26, s: 1.05 - 0.19 * k, cara: 'loco' });
    u.agujero = 1.15 * suave(k);
    if (u.t - u.antes > 0.05) { u.antes = u.t; escena.terrones(u.cx, u.cy, 3, 4.5); voz.ruido(0.06, 1500, 400, 0.2); }
    for (const a of E.A) { a.cara = 'susto'; a.salto = Math.abs(Math.sin(u.t * 24 + a.fila)) * 0.12; }
  }
  function traga(E, u, q) {
    const { topo } = E;
    alLlegar(u, 4, () => SQ.puertos.voz.tono(520, 70, 0.8, 0.28));
    u.agujero = 1.15 + q * q * 9; topo.s = Math.max(0.001, 0.86 * (1 - q * 2.2)); topo.ve = q < 0.45; E.tab.hueco = Math.min(1, q * 1.2) ** 2; topo.casaSeVe = q < 0.6;
    E.A.forEach((a, i) => {
      const z = entre(q * 1.7 - i * 0.09, 0, 1), g = z * 5, d = 1 - z * z, dx = a.tx - u.cx, dy = a.ty - u.cy;
      a.x = u.cx + (dx * Math.cos(g) - dy * Math.sin(g)) * d; a.y = u.cy + (dx * Math.sin(g) + dy * Math.cos(g)) * d;
      a.s = Math.max(0.001, 1 - z); a.gy = -g; a.cara = 'susto'; a.salto = 0;
    });
  }
  function entra(E, u) {
    Object.assign(E, { z: 1, x0: 0, x1: SQ.W }); Object.assign(u, { fase: 1, agujero: 0, iris: 0 });
    E.tab.oculto = true; E.tab.hueco = 0; E.topo.casaSeVe = false;
    E.A.forEach(a => { a.ang = a.quiereAng = 0; SQ.ponGiro(a, 0); });
    u.chico = E.A.length > 7 ? 0.62 : E.A.length > 4 ? 0.74 : 0.86;
    SQ.puertos.voz.ruido(2.2, 900, 260, 0.2);
  }
  // giran las paredes; ellos, apretujados en medio, solo se bambolean
  function cae(E, u, t) {
    if (!u.fase) entra(E, u);
    const { topo } = E, dt = t - T.tunel, crece = suave(entre(dt / 0.35, 0, 1));
    u.reloj = dt; u.iris = t > T.sal ? 1 - suave(tramo(t, T.sal, T.fin)) : crece;
    Object.assign(topo, { ve: true, x: 3 + Math.sin(dt * 5) * 0.08, y: 5 + Math.sin(dt * 6.2) * 0.06, s: 0.95 * Math.max(0.001, crece), sy: 1, bota: 0, tiembla: true, gy: Math.sin(dt * 5) * 0.12, cara: dt < 0.9 ? 'loco' : 'feliz' });
    const filas = Math.ceil(E.A.length / 2), aprieta = filas > 2 ? 2 / filas + 0.12 : 1;
    E.A.forEach((a, j) => {
      const [hx, hy] = HUECOS[j];
      a.x = 3 + hx + Math.sin(dt * 7 + j * 2) * 0.05; a.y = 5.5 + (hy + 0.5) * aprieta + Math.cos(dt * 6 + j) * 0.05; a.s = u.chico * Math.min(1, 2.4 / Math.max(a.w, a.h)) * Math.max(0.001, crece);
      a.gy = Math.sin(dt * 7 + j * 2) * 0.10 + (j % 2 ? -0.14 : 0.16); a.salto = 0; a.cara = Math.floor(dt * 1.4 + j) % 2 ? 'susto' : 'mimo';
    });
    if (dt > u.antes2) { u.antes2 += 0.36; SQ.puertos.voz.tono(260 + (u.antes2 * 137) % 200, 420 + (u.antes2 * 211) % 300, 0.12, 0.10, 'triangle'); }
  }
  // true cuando ha llegado al otro lado
  SQ.sigueEspiral = (E, u) => {
    const { t } = u;
    if (u.antes2 === undefined) u.antes2 = 0.2;
    if (t < T.salta) despierta(E, u, t / T.salta); else if (t < T.cava) seLanza(E, u, tramo(t, T.salta, T.cava));
    else if (t < T.traga) escarba(E, u, tramo(t, T.cava, T.traga)); else if (t < T.tunel) traga(E, u, tramo(t, T.traga, T.tunel));
    else if (t < T.fin) cae(E, u, t); else return true;
    return false;
  };
})();
