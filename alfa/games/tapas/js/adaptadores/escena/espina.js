// Fans Of Tapas · adaptador · ESPINA: el esqueleto del boquerón. `dobla(P)` coloca la espina según la postura y `at(s, y, z, o)` dice dónde cae en el mundo un
// punto del cuerpo (s: 0 el morro, 1 la cola). `hh` y `ww` son el alto y el ancho del cuerpo en cada punto.
'use strict';
FT.creaEspina = L => {
  const { PI, cl } = FT;
  const tab = (xs, ys) => s => {
    s = cl(s);
    let i = 0;
    while (i < xs.length - 2 && s > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i],
      k = (s - xs[i]) / h,
      d = j =>
        j <= 0
          ? (ys[1] - ys[0]) / (xs[1] - xs[0])
          : j >= xs.length - 1
            ? (ys[j] - ys[j - 1]) / (xs[j] - xs[j - 1])
            : (ys[j + 1] - ys[j - 1]) / (xs[j + 1] - xs[j - 1]);
    const k2 = k * k,
      k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * ys[i] + (k3 - 2 * k2 + k) * h * d(i) + (3 * k2 - 2 * k3) * ys[i + 1] + (k3 - k2) * h * d(i + 1);
  };
  const hh = tab([0, 0.02, 0.08, 0.18, 0.32, 0.5, 0.68, 0.84, 0.95, 1], [0.05, 0.2, 0.42, 0.6, 0.72, 0.67, 0.47, 0.27, 0.18, 0.17]),
    ww = tab([0, 0.02, 0.08, 0.18, 0.32, 0.5, 0.68, 0.84, 0.95, 1], [0.05, 0.17, 0.32, 0.43, 0.5, 0.46, 0.32, 0.16, 0.07, 0.04]);
  const N = 130,
    SM = 1.25,
    fr = [];
  for (let i = 0; i <= N; i++) fr.push({ p: new THREE.Vector3(), T: new THREE.Vector3(), N: new THREE.Vector3(), B: new THREE.Vector3() });
  const qq = new THREE.Quaternion(),
    q1 = new THREE.Quaternion(),
    Zx = new THREE.Vector3(0, 0, 1),
    Yx = new THREE.Vector3(0, 1, 0),
    Xx = new THREE.Vector3(1, 0, 0),
    tv = new THREE.Vector3();
  // el doblez de una esquiva: un pliegue corto en `en` (la curva suma 1), hacia arriba de la tabla y hacia el lomo (la cabeza, más hacia el lomo: así se le ve la cara)
  const PLIEGUE = 0.12, INCLINA = 0.6, INCLINA_CABEZA = 1.2, pliegue = (s, en) => (Math.abs(s - en) < PLIEGUE ? (1 + Math.cos((PI * (s - en)) / PLIEGUE)) / (2 * PLIEGUE) : 0);
  function spine(P) {
    const ds = SM / N,
      i0 = Math.round(0.42 / ds);
    const kz = s => P.arch + P.wave * Math.sin(s * 7 - P.ph) * (0.35 + s) + P.tz * cl((s - 0.6) / 0.25) + P.hz * cl((0.38 - s) / 0.2) + Math.sin(INCLINA_CABEZA) * P.dh * pliegue(s, P.dhEn) + Math.sin(INCLINA) * P.dc * pliegue(s, P.dcEn),
      ky = s => P.ty * cl((s - 0.6) / 0.22) * (s < 1.1 ? 1 : 0) + P.hy * cl((0.4 - s) / 0.2) + P.wy * Math.sin(s * 7 - P.ph) * s + Math.cos(INCLINA_CABEZA) * P.dh * pliegue(s, P.dhEn) - Math.cos(INCLINA) * P.dc * pliegue(s, P.dcEn);
    const go = dir => {
      qq.setFromAxisAngle(Zx, P.yaw);
      q1.setFromAxisAngle(Yx, P.pitch);
      qq.multiply(q1);
      const p = new THREE.Vector3(P.x, P.y, P.z);
      for (let i = i0; i >= 0 && i <= N; i += dir) {
        const f = fr[i],
          s = i * ds;
        f.p.copy(p);
        const roll = P.roll + P.twist * (s - 0.42);
        const q = qq.clone().multiply(q1.setFromAxisAngle(Xx, roll));
        f.T.copy(Xx).applyQuaternion(q);
        f.N.copy(Yx).applyQuaternion(q);
        f.B.copy(Zx).applyQuaternion(q);
        p.addScaledVector(f.T, ds * L * dir * P.len);
        qq.multiply(q1.setFromAxisAngle(Zx, kz(s) * ds * dir)).multiply(q1.setFromAxisAngle(Yx, ky(s) * ds * dir));
      }
    };
    go(1);
    go(-1);
  }
  function at(s, y, z, o) {
    const f = cl(s / SM, 0, 1) * N,
      i = Math.min(N - 1, Math.floor(f)),
      k = f - i,
      a = fr[i],
      b = fr[i + 1];
    o.set(0, 0, 0);
    o.addScaledVector(a.p, 1 - k)
      .addScaledVector(b.p, k)
      .addScaledVector(a.N, y * (1 - k))
      .addScaledVector(b.N, y * k)
      .addScaledVector(a.B, z * (1 - k))
      .addScaledVector(b.B, z * k);
    if (s < 0) o.addScaledVector(a.T, s * L);
    return o;
  }
  return { hh, ww, at, dobla: spine, SM, N, fr };
};
