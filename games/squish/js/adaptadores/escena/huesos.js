// Fans of Squish · adaptador · HUESOS: cómo siguen a la espalda la cabeza, las orejas, los brazos, los pies y la cola, y cómo se tapa los ojos.
'use strict';
(() => {
  const vuelta = a => Math.atan2(Math.sin(a), Math.cos(a));   // el ángulo, entre media vuelta y media vuelta
  // el centro de un brazo, medido desde su hombro
  function centro(modelo, hueso, r) {
    const s = [0, 0, 0];
    let n = 0;
    for (const { geo } of modelo.m) {
      const si = geo.attributes.skinIndex, po = geo.attributes.position;
      if (si.getX(0) !== hueso) continue;
      for (let i = 0; i < po.count; i++) { s[0] += po.getX(i); s[1] += po.getY(i); s[2] += po.getZ(i); n++; }
    }
    return s.map((q, i) => (n ? q / n - r[i] : 0));
  }
  // para taparse los ojos: hasta dónde tiene que ir cada patita
  SQ.preparaTapaojos = (cuerpo, modelo, rest) => {
    const [cx, cz, lado] = modelo.cara, cara = modelo.m.find(m => m.cara).geo.attributes.position;
    let alto = 0;
    for (let i = 0; i < cara.count; i++) alto = Math.max(alto, cara.getY(i));
    cuerpo.ex.filter(e => e.t === 'brazo').forEach((e, j) => {
      const ib = cuerpo.hu.indexOf(e.b), r = rest[ib], ip = cuerpo.hu.indexOf(e.b.parent), pa = rest[ip], v = centro(modelo, ib, r), R = Math.hypot(v[0], v[2]), sg = j ? 1 : -1;
      e.r = [r[0] - pa[0], r[1] - pa[1], r[2] - pa[2]];
      e.o = [cx + sg * lado * 0.19 + sg * 0.65 * R - pa[0], alto + 0.05 - v[1] * 0.4 - pa[1], cz - lado * 0.02 + R * 0.76 - pa[2]];
      e.gi = -vuelta(Math.atan2(-1, -sg * 0.85) - Math.atan2(v[2], v[0])); e.pa = pa; e.pi = ip;
    });
    cuerpo.tapa = 0;
  };

  function espalda(cu, o) {
    const p = cu.pp;
    let giro = 0;
    for (let i = 0; i < cu.n; i++) {
      const ax = p[i * 2], ay = p[i * 2 + 1], bx = p[i * 2 + 2], by = p[i * 2 + 3], b = cu.hu[i], d = cu.ang0[i] - Math.atan2(by - ay, bx - ax), respira = Math.sin(o.tau * 2.1 - i * 0.5);
      b.position.set((ax + bx) / 2 + (cu.med[i][0] - (cu.J[i][0] + cu.J[i + 1][0]) / 2), 0, (ay + by) / 2); b.rotation.set(0, d, 0);
      b.scale.set(1 + respira * 0.010, 1 + respira * 0.03, 1 + respira * 0.010);
      if (!i) giro = d;
    }
    return giro;
  }
  function cabeza(e, o) {
    const suave = Math.min(1, o.dt * 9);
    e.wx += (o.mira[1] * 0.30 + o.mimo * 0.10 - e.wx) * suave; e.wz += (-o.mira[0] * 0.36 + o.lado * 0.16 * o.mimo - e.wz) * suave;
    e.a += (-o.lado * 0.20 * o.mimo + Math.sin(o.tau * 0.7 + o.fase) * 0.035 + (o.baila ? Math.sin(o.tau * 13 + o.fase) * 0.20 : 0) - e.a) * suave;
    e.b.rotation.set(e.wx, e.a + (o.tiembla ? Math.sin(o.tau * 58) * 0.055 : 0), e.wz);
  }
  // a dónde quiere ir cada pieza: { ob: giro a los lados, oc: arriba y abajo, K y C: dureza y freno del muelle }. lx, lz: lo que la empuja
  const s = k => (k % 2 ? 1 : -1);
  const QUIERE = {
    oreja: (o, k, lx, lz) => ({
      ob: -SQ.entre(-lx * 0.085, -0.6, 0.6) + o.mimo * 0.22 * s(k) + Math.sin(o.tau * 1.1 + k * 2 + o.fase) * 0.03 + (o.tic === k ? 0.35 : 0),
      oc: o.mimo * 0.25 + SQ.entre(lz * 0.05, -0.5, 0.5) + (o.susto ? 0.4 : 0),
    }),
    brazo: (o, k, lx) => ({
      ob: s(k) * (-0.10 + o.alza * 0.95 + (o.baila ? 0.8 + Math.sin(o.tau * 13 + k) * 0.35 : 0)) - lx * 0.04,
      oc: -o.alza * 0.35 + (o.alza > 0.5 ? Math.sin(o.tau * 11 + k * 3) * 0.14 : 0), K: 170, C: 14,
    }),
    pie: (o, k, lx) => ({
      ob: -lx * 0.05 + (o.alza > 0.5 ? Math.sin(o.tau * 12 + k * 2.6) * 0.22 : 0) + (o.mimo > 0.4 ? Math.sin(o.tau * 4 + k) * 0.07 : 0),
      oc: o.alza > 0.5 ? Math.cos(o.tau * 12 + k * 2.6) * 0.25 : 0,
    }),
    cola: (o, k, lx) => ({ ob: Math.sin(o.tau * 1.8 + k * 0.9 + o.fase) * (0.09 + o.mimo * 0.12) - lx * 0.10, K: 80, C: 7 }),
    ala: (o, k) => ({ ob: s(k) * (Math.sin(o.tau * 2.6) * 0.10 + (o.alza > 0.5 || o.baila ? Math.sin(o.tau * 24) * 0.42 : 0)), K: 400, C: 22 }),
    cuerno: (o, k, lx) => ({ ob: -lx * 0.02, K: 300, C: 14 }),
    rabo: o => ({ ob: o.baila || o.mimo > 0.4 ? Math.sin(o.tau * 22) * 0.3 : 0 }),
  };
  // muelles que se quedan atrás cuando el cuerpo acelera
  function muelle(e, k, o, giro) {
    const { dt } = o, cs = Math.cos(giro), sn = Math.sin(giro);
    e.b.updateWorldMatrix(true, false);
    const m = e.b.matrixWorld.elements, x = m[12], z = m[14];
    if (e.px === null) { e.px = x; e.pz = z; e.ux = e.uz = 0; }
    e.ux = (x - e.px) / dt; e.uz = (z - e.pz) / dt; e.px = x; e.pz = z;
    const { ob = 0, oc = 0, K = 130, C = 9 } = QUIERE[e.t] ? QUIERE[e.t](o, k, e.ux * cs - e.uz * sn, e.ux * sn + e.uz * cs) : {};
    for (let q = 0; q < 3; q++) { const h = dt / 3; e.v += ((ob - e.a) * K - e.v * C) * h; e.a += e.v * h; e.vc += ((oc - e.c) * K - e.vc * C) * h; e.c += e.vc * h; }
    e.a = SQ.entre(e.a, -1.2, 1.2); e.c = SQ.entre(e.c, -0.7, 0.7);
  }
  // las patitas van con la cabeza, aunque cuelguen del pecho
  function tapaOjos(cu, e, tp) {
    const k = 1 - tp, sube = Math.sin(tp * Math.PI) * 0.25, h0 = cu.hu[0], h1 = cu.hu[e.pi], hija = h1.parent === h0;
    const gira = (hija ? 0 : h0.rotation.y) - h1.rotation.y, q = new THREE.Vector3(e.o[0] + e.pa[0] - cu.r0[0], 0, e.o[2] + e.pa[2] - cu.r0[2]);
    if (hija) q.sub(h1.position).setY(0).applyQuaternion(h1.quaternion.clone().invert()); else q.applyEuler(h0.rotation).add(h0.position).sub(h1.position).applyEuler(new THREE.Euler(0, -h1.rotation.y, 0));
    e.b.position.set(e.r[0] * k + q.x * tp, e.r[1] * k + e.o[1] * tp + sube, e.r[2] * k + q.z * tp);
    e.b.rotation.set(e.c * k, e.a * k + (e.gi + vuelta(gira)) * tp, 0);
  }
  // el cuerpo entero sube y se inclina hacia donde va
  function entero(cu, o) {
    const f = Math.min(1, o.dt * 8), tope = q => SQ.entre(q, -0.30, 0.30), S = o.s || 1, { g } = cu;
    cu.inc[0] += (tope(o.vy * 0.035) - cu.inc[0]) * f; cu.inc[1] += (tope(-o.vx * 0.035) - cu.inc[1]) * f;
    g.rotation.set(cu.inc[0], o.gy || 0, cu.inc[1]); g.scale.set(S, S * (o.sy || 1), S);
    const v = new THREE.Vector3(o.cx, 0.35, o.cy).multiplyScalar(S).applyEuler(g.rotation);
    g.position.set(o.cx - v.x + (o.tiembla ? Math.sin(o.tau * 61) * 0.022 : 0), 0.35 - v.y + 0.03 + o.alza * 0.95 + (o.bota || 0), o.cy - v.z);
  }
  // o: { dt, tau, alza, mira, mimo, lado, baila, tiembla, susto, tapa, vx, vy, cx, cy, fase, tic, s, sy, gy, bota }
  SQ.mueveHuesos = (cu, o) => {
    cu.tapa += ((o.tapa ? 1 : 0) - cu.tapa) * Math.min(1, o.dt * 13);
    const giro = espalda(cu, o);
    cu.ex.forEach((e, k) => {
      if (e.t === 'cabeza') { cabeza(e, o); return; }
      muelle(e, k, o, giro);
      if (e.t === 'brazo' && cu.tapa > 0.002) { tapaOjos(cu, e, cu.tapa); return; }
      if (e.r) e.b.position.set(...e.r);
      e.b.rotation.set(e.c, e.a, 0);
    });
    entero(cu, o);
  };
})();
