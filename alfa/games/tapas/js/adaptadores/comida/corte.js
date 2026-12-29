// Fans Of Tapas · adaptador · CORTE: parte una malla por un plano y devuelve las dos mitades, cada una con su tapa (el interior, en el grupo de material 1). Una
// mitad se puede volver a partir. `hueca`: sin tapa, para lo que es una lámina. Si el plano no la toca, null.
'use strict';
FT.partir = (() => {
  const { lerp } = FT;
  // Parte una pieza convexa por un plano local; devuelve las dos mitades con su tapa
  function partir(geo, n, d, hueca) {
    const p = geo.attributes.position.array,
      q = geo.attributes.normal.array,
      corte = [];
    const L = [
      { p: [], q: [], c: geo.userData.c || 0 },
      { p: [], q: [] },
    ];
    const tapaDe = geo.userData.tapa === undefined ? p.length / 3 : geo.userData.tapa,
      uv0 = geo.attributes.uv.array;
    const lados = [
        [[], [], []],
        [[], [], []],
      ],
      viejas = [
        [[], [], []],
        [[], [], []],
      ];
    for (let i = 0; i < p.length; i += 9) {
      const V = [0, 1, 2].map(k => ({
        x: p[i + k * 3],
        y: p[i + k * 3 + 1],
        z: p[i + k * 3 + 2],
        a: q[i + k * 3],
        b: q[i + k * 3 + 1],
        c: q[i + k * 3 + 2],
        u: uv0[(i / 3 + k) * 2],
        v: uv0[(i / 3 + k) * 2 + 1],
      }));
      V.forEach(o => (o.s = o.x * n.x + o.y * n.y + o.z * n.z - d));
      const D = i / 3 >= tapaDe ? viejas : lados;
      for (const l of [0, 1]) {
        const sg = l ? -1 : 1,
          pol = [];
        for (let k = 0; k < 3; k++) {
          const A = V[k],
            B = V[(k + 1) % 3];
          if (A.s * sg >= 0) pol.push(A);
          if (A.s * B.s < 0) {
            const r = A.s / (A.s - B.s),
              m = {};
            for (const c of 'xyzabcuv') m[c] = lerp(A[c], B[c], r);
            pol.push(m);
            if (!l) { m.viejo = D === viejas; corte.push(m); }
          }
        }
        for (let k = 1; k < pol.length - 1; k++)
          for (const o of [pol[0], pol[k], pol[k + 1]]) {
            D[l][0].push(o.x, o.y, o.z);
            D[l][1].push(o.a, o.b, o.c);
            D[l][2].push(o.u, o.v);
          }
      }
    }
    if (corte.length < 3) return null;
    const deLaPiel = corte.filter(m => !m.viejo).map(m => m.u).sort((a, b) => a - b);   // por dónde de la pintura de fuera pasa el corte
    if (hueca) corte.length = 1;
    const c = new THREE.Vector3();
    corte.forEach(m => c.add(m));
    c.multiplyScalar(1 / corte.length);
    const e1 = new THREE.Vector3(1, 0, 0);
    if (Math.abs(n.x) > 0.8) e1.set(0, 1, 0);
    e1.cross(n).normalize();
    const e2 = n.clone().cross(e1);
    let rm = 0;
    corte.forEach(m => {
      const dx = m.x - c.x,
        dy = m.y - c.y,
        dz = m.z - c.z;
      m.e = dx * e1.x + dy * e1.y + dz * e1.z;
      m.f = dx * e2.x + dy * e2.y + dz * e2.z;
      m.g = Math.atan2(m.f, m.e);
      rm = Math.max(rm, Math.hypot(m.e, m.f));
    });
    corte.sort((a, b) => a.g - b.g);
    return [0, 1].map(l => {
      const sg = l ? 1 : -1,
        [pp, qq2, uu] = lados[l].map((x, i) => x.concat(viejas[l][i]));
      const nT = lados[l][0].length / 3;
      for (let k = 0; k < (hueca ? 0 : corte.length); k++) {
        const A = corte[k],
          B = corte[(k + 1) % corte.length];
        for (const m of l ? [null, A, B] : [null, B, A]) {
          m ? pp.push(m.x, m.y, m.z) : pp.push(c.x, c.y, c.z);
          qq2.push(n.x * sg, n.y * sg, n.z * sg);
          m ? uu.push(0.5 + (m.e / rm) * 0.46, 0.5 + (m.f / rm) * 0.46) : uu.push(0.5, 0.5);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(qq2, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uu, 2));
      g.addGroup(0, nT, 0);
      g.addGroup(nT, pp.length / 3 - nT, 1);
      g.userData.tapa = nT;
      g.userData.nuevos = hueca ? 0 : corte.length * 3;   // los puntos de la tapa de este corte, que van al final
      g.userData.piel = deLaPiel[deLaPiel.length >> 1];
      return g;
    });
  }

  return partir;
})();
