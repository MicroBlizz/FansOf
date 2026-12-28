// Fans Of Tapas · adaptador · BOQUERÓN: la malla del pez (cuerpo, mandíbula, aletas), sus piezas pegadas (ojos, párpados, aletas del pecho, clavel, castañuelas y
// abanico) y sus pinturas. Solo las formas: quien lo mueve es movimiento.js.
'use strict';
FT.creaBoqueron = (taller, espina, L) => {
  const { PI, cl, lerp } = FT,
    { sc, cv, mesh, M, rnd } = taller,
    { hh, ww, SM } = espina,
    castanuela = FT.creaCastanuela(taller);
  const defs = [];
  const def = (geo, src, mat) => {
    const m = mesh(geo, mat);
    m.frustumCulled = false;
    defs.push([geo, src]);
    return m;
  };
  const skin = cv(2048, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    [
      [0, '#0a2630'],
      [0.07, '#0f3d4b'],
      [0.125, '#1c6670'],
      [0.16, '#3f9190'],
      [0.185, '#b9a765'],
      [0.205, '#f2f6f4'],
      [0.245, '#a9bcc4'],
      [0.33, '#c3ced2'],
      [0.42, '#e2e4e0'],
      [0.5, '#f1ebe0'],
    ].forEach(([a, c]) => {
      gr.addColorStop(a, c);
      gr.addColorStop(1 - a, c);
    });
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * w,
        y = rnd() * h,
        v = Math.min(y / h, 1 - y / h);
      g.fillStyle = v < 0.17 ? `rgba(4,20,28,${rnd() * 0.4})` : rnd() < 0.5 ? `rgba(255,255,255,${rnd() * 0.35})` : `rgba(90,120,150,${rnd() * 0.16})`;
      g.beginPath();
      g.ellipse(x, y, 4 + rnd() * 16, 2 + rnd() * 5, 0, 0, 7);
      g.fill();
    }
    g.lineWidth = 2.2;
    for (let j = 0; j < 43; j++)
      for (let i = 0; i < 76; i++) {
        const x = (i + (j % 2) * 0.5) * 27,
          y = j * 24;
        if (x < w * 0.2 || x > w * 0.97) continue;
        const v = Math.min(y / h, 1 - y / h);
        g.strokeStyle = v < 0.18 ? 'rgba(2,14,20,.6)' : 'rgba(66,92,108,.42)';
        g.beginPath();
        g.arc(x, y + 12, 14, -1.25, 1.25);
        g.stroke();
        g.strokeStyle = v < 0.18 ? 'rgba(120,214,214,.28)' : 'rgba(255,255,255,.75)';
        g.beginPath();
        g.arc(x - 3, y + 12, 14, -1, 1);
        g.stroke();
      }
    for (const f of [0, 1]) {
      const Y = v => (f ? h - v * h : v * h);
      const hd = g.createLinearGradient(0, 0, w * 0.2, 0);
      hd.addColorStop(0, 'rgba(214,178,96,.55)');
      hd.addColorStop(1, 'rgba(214,178,96,0)');
      g.fillStyle = hd;
      g.fillRect(0, Math.min(Y(0.16), Y(0.4)), w * 0.2, h * 0.24);
      g.strokeStyle = 'rgba(52,74,84,.75)';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(w * 0.165, Y(0.15));
      g.quadraticCurveTo(w * 0.222, Y(0.27), w * 0.165, Y(0.43));
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.6)';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(w * 0.171, Y(0.15));
      g.quadraticCurveTo(w * 0.229, Y(0.27), w * 0.171, Y(0.43));
      g.stroke();
      g.fillStyle = 'rgba(30,40,44,.8)';
      g.beginPath();
      g.ellipse(w * 0.03, Y(0.17), 7, 4, 0, 0, 7);
      g.fill();
    }
  });
  {
    const g = skin.c.getContext('2d'),
      q = g.createLinearGradient(2048 * 0.9, 0, 2048, 0);
    q.addColorStop(0, 'rgba(60,104,108,0)');
    q.addColorStop(1, 'rgba(60,104,108,.85)');
    g.fillStyle = q;
    g.fillRect(0, 0, 2048, 1024);
  }
  const bm = cv(1024, 512, (g, w, h) => {
    g.fillStyle = '#888';
    g.fillRect(0, 0, w, h);
    for (let i = 76; i >= 0; i--)
      for (let j = 0; j < 43; j++) {
        const x = (i + (j % 2) * 0.5) * 13.5;
        if (x < w * 0.2 || x > w * 0.97) continue;
        const q = g.createRadialGradient(x - 6, j * 12 + 6, 1, x, j * 12 + 6, 8);
        q.addColorStop(0, '#666');
        q.addColorStop(1, '#c4c4c4');
        g.fillStyle = q;
        g.beginPath();
        g.arc(x, j * 12 + 6, 7.6, 0, 7);
        g.fill();
      }
  });
  const NS = 84,
    NR = 40,
    SH = 0.122,
    ym = x => -hh(x) * 0.16 - 0.02;
  const skinM = new THREE.MeshPhysicalMaterial({
    map: skin,
    bumpMap: bm,
    bumpScale: 0.035,
    roughness: 0.34,
    metalness: 0.42,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    side: 2,
    vertexColors: true,
  });
  function casco(s0, s1, ns, jaw) {
    const src = [],
      uv = [],
      ix = [],
      col = [];
    for (let i = 0; i <= ns; i++)
      for (let j = 0; j <= NR; j++) {
        const s = lerp(s0, s1, Math.pow(i / ns, jaw ? 1 : 1.15)),
          a = (j / NR) * 2 * PI,
          c = Math.cos(a),
          d = Math.sin(a);
        let y = hh(s) * c * (c < 0 ? 1.06 : 0.94),
          z = ww(s) * d * (1 - 0.12 * c),
          q = 0;
        const m = ym(s);
        if (jaw) {
          if (y > m) {
            y = m - 0.05 * (1 - Math.min(1, Math.abs(d) * 1.02));
            q = 1;
          }
        } else if (s < SH && y < m) {
          y = m + 0.07 * (1 - Math.min(1, Math.abs(d) * 1.02));
          q = 1;
        }
        src.push(s, y, z);
        uv.push(s, 1 - j / NR);
        q ? col.push(0.42, 0.07, 0.08) : col.push(1, 1, 1);
      }
    for (let i = 0; i < ns; i++)
      for (let j = 0; j < NR; j++) {
        const a = i * (NR + 1) + j,
          b = a + NR + 1;
        ix.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(src.length), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(ix);
    const o = def(g, src, skinM);
    o.ns = ns;
    o.src = src;
    return o;
  }
  const bodyM = casco(0, 1, NS, 0),
    jawM = casco(0.003, SH + 0.03, 18, 1),
    jaw0 = jawM.src.slice();
  const lengua = mesh(new THREE.SphereGeometry(1, 20, 14), M('#d8686a', 0.35), 0, 0);
  lengua.scale.set(0.3, 0.05, 0.13);
  const finT = cv(256, 256, (g, w) => {
    g.fillStyle = '#9fb9b4';
    g.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 16) {
      g.fillStyle = 'rgba(40,82,88,.6)';
      g.fillRect(0, y, w, 5);
      g.fillStyle = 'rgba(255,255,255,.22)';
      g.fillRect(0, y + 8, w, 3);
    }
  });
  finT.wrapS = finT.wrapT = THREE.RepeatWrapping;
  const finM = M('#fff', 0.4, 0.1, { map: finT, transparent: true, opacity: 0.93, side: 2 });
  // rejilla: (u 0..1, v 0..1) -> [s,y]
  function fin(f, nu = 12, nv = 10, z = 0) {
    const src = [],
      uv = [],
      ix = [];
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nv; j++) {
        const [s, y] = f(i / nu, j / nv);
        src.push(s, y, z);
        uv.push((i / nu) * 0.6, j / nv);
      }
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j,
          b = a + nv + 1;
        ix.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(src.length), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    def(g, src, finM);
  }
  fin(
    (u, v) => {
      const q = (v - 0.5) * 2,
        e = 0.055 + 0.125 * Math.pow(Math.abs(q), 1.25);
      return [0.985 + u * e, q * lerp(0.14, 0.92, Math.pow(u, 0.85))];
    },
    14,
    24,
  );
  fin((u, v) => [0.42 + v * 0.12 + u * 0.06 * (1 - v * 0.3), hh(0.42 + v * 0.12) * 0.92 + u * 0.52 * (1 - v * 0.72)]);
  fin((u, v) => [0.62 + v * 0.16 + u * 0.035, -hh(0.62 + v * 0.16) * 1.02 - u * 0.34 * (1 - v * 0.75)]);
  fin((u, v) => [0.44 + v * 0.05 + u * 0.07, -hh(0.46) * 1.03 - u * 0.3 * (1 - v * 0.6)]);
  // piezas pegadas: ojos, párpados, aletas del pecho, mandíbula, abanico
  const pieza = (s, y, z, lado) => {
    const g = new THREE.Group();
    g.matrixAutoUpdate = false;
    sc.add(g);
    g.u = [s, y, z, lado];
    return g;
  };
  const piezas = [];
  const lids = [],
    pups = [];
  for (const l of [1, -1]) {
    const g = pieza(0.088, 0.09, ww(0.088) * 0.8, l);
    piezas.push(g);
    const w = mesh(new THREE.SphereGeometry(0.17, 28, 20), M('#e9e2c4', 0.12, 0.35), g, 0);
    w.scale.z = 0.6;
    const pu = new THREE.Group();
    g.add(pu);
    const ir = mesh(new THREE.SphereGeometry(0.125, 24, 16), M('#d3a83c', 0.2, 0.5), pu, 0);
    ir.scale.z = 0.4;
    ir.position.z = 0.068;
    const p = mesh(new THREE.SphereGeometry(0.086, 24, 16), M('#07090d', 0.05), pu, 0);
    p.scale.z = 0.4;
    p.position.z = 0.094;
    const hl = mesh(new THREE.SphereGeometry(0.027, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), g, 0);
    hl.position.set(-0.04, 0.055, 0.135);
    pups.push([pu, l]);
    const lid = mesh(new THREE.SphereGeometry(0.178, 28, 14, 0, 2 * PI, 0, PI / 2), M('#3a8a90', 0.35, 0.2, { side: 2 }), g, 0);
    lid.scale.z = 0.68;
    lid.rotation.order = 'ZXY';
    const lo = mesh(new THREE.SphereGeometry(0.176, 28, 14, 0, 2 * PI, PI / 2, PI / 2), M('#dfe0d6', 0.35, 0.2, { side: 2 }), g, 0);
    lo.scale.z = 0.67;
    lo.rotation.order = 'ZXY';
    lids.push([lid, lo]);
  }
  const pecs = [];
  for (const l of [1, -1]) {
    const g = pieza(0.235, -0.16, ww(0.235) * 0.93, l);
    piezas.push(g);
    const s = new THREE.Shape();
    s.moveTo(0, 0.1);
    s.quadraticCurveTo(0.55, 0.16, 0.98, -0.1);
    s.quadraticCurveTo(0.62, -0.26, 0, -0.12);
    const geo = new THREE.ShapeGeometry(s, 16);
    const h = new THREE.Group();
    g.add(h);
    const m = mesh(geo, M('#8fb0ae', 0.4, 0.1, { side: 2, transparent: true, opacity: 0.95 }), h);
    for (let k = 0; k < 5; k++) {
      const r = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.8, 5), M('#3b6a70', 0.5), h, 0);
      r.rotation.z = PI / 2 + (k - 2) * 0.07 - 0.1;
      r.position.set(0.42, -0.02 + (2 - k) * 0.045, 0.004);
    }
    pecs.push([h, l]);
  }
  const cas = pecs.map(([h]) => {
    const c = castanuela(h, 0.95);
    c.position.set(0.95, -0.02, 0.1);
    c.rotation.z = PI / 2;
    return c;
  });
  const cla = pieza(0.175, hh(0.175) * 0.72, ww(0.175) * 0.62, 1);
  piezas.push(cla);
  const cl2 = new THREE.Group();
  cla.add(cl2);
  for (let L0 = 0; L0 < 3; L0++)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI + L0 * 0.4,
        q = mesh(new THREE.SphereGeometry(0.13, 10, 8), M(['#a80f16', '#d01c22', '#e8393a'][L0], 0.6), cl2);
      const R0 = 0.2 - L0 * 0.07;
      q.position.set(Math.cos(a) * R0, Math.sin(a) * R0, 0.03 + L0 * 0.06);
      q.scale.set(1, 0.55, 0.45);
      q.rotation.z = a + PI / 2 + 0.3 * (i % 2);
      q.rotation.x = 0.5;
    }
  for (const a of [0.5, 1.0]) {
    const q = mesh(new THREE.SphereGeometry(0.2, 12, 8), M('#2f7a35', 0.5), cl2);
    q.scale.set(1, 0.3, 0.15);
    q.rotation.z = a;
    q.position.set(0.27 * Math.cos(a), 0.27 * Math.sin(a), -0.04);
  }
  const fan = new THREE.Group();
  {
    const n = 11;
    for (let i = 0; i < n; i++) {
      const g = new THREE.Shape(),
        a = 0.125;
      g.moveTo(-0.02, 0.25);
      g.lineTo(-Math.sin(a) * 0.95, 0.95);
      g.quadraticCurveTo(0, 1.05, Math.sin(a) * 0.95, 0.95);
      g.lineTo(0.02, 0.25);
      const h = new THREE.Group();
      const m = mesh(new THREE.ShapeGeometry(g, 6), M(i % 2 ? '#c8231c' : '#e2382b', 0.55, 0, { side: 2 }), h);
      for (const [y, r] of [
        [0.8, 0.045],
        [0.58, 0.03],
      ]) {
        const d = mesh(new THREE.CircleGeometry(r, 16), M('#fff8ee', 0.6, 0, { side: 2 }), h, 0);
        d.position.set(0, y, 0.008);
      }
      const v = mesh(new THREE.BoxGeometry(0.035, 0.9, 0.014), M('#e0b463', 0.4), h);
      v.position.set(0, 0.45, -0.01);
      h.position.z = i * 0.006;
      fan.add(h);
      h.i = i - (n - 1) / 2;
    }
    pecs[0][0].add(fan);
    fan.position.set(0.82, -0.04, 0.06);
  }
  return { defs, bodyM, jawM, jaw0, lengua, piezas, lids, pups, pecs, cas, clavel: cl2, fan, SH, NR, ym };
};
