// Fans Of Tapas · adaptador · EL PEZ SE MUEVE: de la postura (números) a la malla. Cada imagen dobla la espina, abre la mandíbula, coloca
// todos los puntos del cuerpo, los aparta del cuchillo (esquiva.js) y pega encima ojos, aletas, clavel, castañuelas, abanico y lengua.
'use strict';
FT.creaMovimientoPez = ({ pez, espina, esquiva, L }) => {
  const { PI, cl, lerp, sm } = FT, { at, dobla, fr, SM, N } = espina;
  const { defs, bodyM, jawM, jaw0, lengua, piezas, lids, pups, pecs, cas, clavel, fan, SH, NR, ym } = pez;
  const v = new THREE.Vector3(), mt = new THREE.Matrix4(), JX = SH * L, JY = ym(SH);   // JX, JY: la bisagra de la boca

  // el bamboleo de cada pulso, encima de la postura
  function alCompas(P, b) {
    P.ph = b * PI;
    P.z += 0.04 * Math.abs(Math.sin((b * PI) / 2));
    P.len *= 1 + 0.015 * Math.sin(b * PI);
    P.yaw += 0.05 * Math.sin((b * PI) / 2) * P.wave;
    P.y += 0.08 * Math.sin((b * PI) / 2) * P.wave;
    P.hz += P.sh * 2.1 * Math.sin(b * PI);
  }
  function abreBoca(abierta) {
    const q = jawM.src;
    for (let i = 0; i < q.length; i += 3) {
      const a = abierta * sm(cl((SH + 0.03 - jaw0[i]) / 0.06)), c = Math.cos(a), d = Math.sin(a), X = jaw0[i] * L - JX, Y = jaw0[i + 1] - JY;
      q[i] = (JX + X * c - Y * d) / L; q[i + 1] = JY + X * d + Y * c;
    }
  }
  // la sonrisa sube la comisura
  const sonrisa = (s, y, P) => { const q = (s - SH) / 0.045, w = (y - JY) / 0.17; return P.smile * 0.13 * Math.exp(-q * q - w * w); };
  function colocaCuerpo(P) {
    for (const [g, s] of defs) {
      const a = g.attributes.position.array, boca = g === bodyM.geometry || g === jawM.geometry;
      for (let i = 0; i < a.length; i += 3) {
        const y = s[i + 1] + (boca && s[i] < 0.2 ? sonrisa(s[i], s[i + 1], P) : 0);
        at(s[i], y, s[i + 2], v);
        a[i] = v.x; a[i + 1] = v.y; a[i + 2] = Math.max(0.015, v.z);   // nunca por debajo de la tabla
      }
    }
  }
  function apartaCuerpo() {
    for (const [g] of defs) {
      const a = g.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) { esquiva.desvia(v.set(a[i], a[i + 1], a[i + 2])); a[i] = v.x; a[i + 1] = v.y; }
      g.attributes.position.needsUpdate = true;
      g.computeVertexNormals();
    }
  }
  // la costura del lomo: la primera y la última columna son la misma línea y comparten normal
  function alisaCostura(o) {
    const n = o.geometry.attributes.normal.array;
    for (let i = 0; i <= o.ns; i++) for (let k = 0; k < 3; k++) { const a = i * (NR + 1) * 3 + k, c = a + NR * 3; n[a] = n[c] = (n[a] + n[c]) / 2; }
  }
  function pegaPiezas() {
    for (const g of piezas) {
      const [s, y, z, l] = g.u, f = fr[Math.round((s / SM) * N)], e = s < 0.1 ? 1.2 : 1;
      esquiva.desvia(at(s, y, z * l, v));
      mt.makeBasis(f.T.clone().multiplyScalar(e), f.N.clone().multiplyScalar(e), f.B.clone().multiplyScalar(e * l));
      mt.setPosition(v);
      g.matrix.copy(mt); g.matrixWorldNeedsUpdate = true;
    }
  }
  function ojos(P, t) {
    const parpadeo = t % 2.7 > 2.6 ? 1 : 0;
    for (const [a, o] of lids) {
      a.rotation.x = lerp(-1.15, 0.62, Math.max(P.lid, parpadeo, P.wink * 1.35)); a.rotation.z = P.sl * (1 - P.wink);
      o.rotation.x = lerp(1.2, -0.15, Math.max(P.low, P.wink * 1.05)); o.rotation.z = -P.sl * 0.4;
    }
    for (const [p] of pups) { p.position.x = P.look * 0.05; p.position.y = P.ly * 0.05; }
  }
  function aletas(P, b) {
    const f = Math.sin(b * PI);
    pecs.forEach(([h], i) => {
      h.rotation.set(0, -0.35 - 0.22 * f * (P.fan > 0.1 && !i ? 0.4 : 1), 0);
      h.rotation.z = i ? -0.3 : lerp(-0.3, P.ps > 1 ? 0.95 + 0.16 * f : -0.3, cl((P.ps - 0.35) / 1.75));
    });
    fan.visible = P.fan > 0.02; fan.scale.setScalar(0.001 + 1.4 * Math.max(0, P.fan)); fan.rotation.set(-0.15, 0.25 * f, -1.1 + 0.25 * f);
    for (const h of fan.children) h.rotation.z = -h.i * 0.25 * P.fan;
  }
  function adornos(P, b) {
    for (const c of cas) {
      c.visible = P.cas > 0.05; c.scale.setScalar(0.95 * Math.max(0.01, P.cas));
      for (const h of c.v) h.rotation.x = -h.l * 0.3 * Math.abs(Math.sin(b * 2 * PI));
    }
    clavel.visible = P.cla > 0.05; clavel.scale.setScalar(Math.max(0.01, P.cla) * 1.25);
  }
  function sacaLengua(P, t, boca) {
    const X = -0.42 - 0.3 * P.tong, g = boca * 0.72 + 0.12 * P.tong * Math.sin(t * 34), c = Math.cos(g), d = Math.sin(g), f = fr[8];
    lengua.position.copy(esquiva.desvia(at((JX + X * c) / L, JY + X * d, 0, v)));
    mt.makeBasis(f.T.clone().multiplyScalar(c).addScaledVector(f.N, d), f.N.clone().multiplyScalar(c).addScaledVector(f.T, -d), f.B);
    lengua.quaternion.setFromRotationMatrix(mt);
    lengua.scale.set(0.3 + 0.22 * P.tong, 0.05 + 0.05 * P.tong, 0.13);
    lengua.visible = boca > 0.12;
  }
  return {
    // P: la postura de ahora; b: el compás, en pulsos; t: el reloj, en segundos
    paso(dt, P, b, t) {
      alCompas(P, b);
      dobla(P);
      const boca = Math.max(0, P.mouth * (0.62 + 0.3 * Math.cos(b * 2 * PI) * P.beat));
      abreBoca(boca); colocaCuerpo(P);
      esquiva.calcula(dt); apartaCuerpo(); esquiva.asegura();
      alisaCostura(bodyM); alisaCostura(jawM);
      pegaPiezas(); ojos(P, t); aletas(P, b); adornos(P, b); sacaLengua(P, t, boca);
    },
  };
};
