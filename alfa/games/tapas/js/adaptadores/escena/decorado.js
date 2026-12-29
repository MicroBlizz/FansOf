// Fans Of Tapas · adaptador · DECORADO: lo que hay alrededor de la tabla (aceitunas, jamón, huevos, servilleta, tortilla, gildas y castañuelas). Devuelve la lista
// de adornos: todos se pueden cortar (corte-decorado.js). `malla.tapa` dice de qué ingrediente es su interior.
'use strict';
FT.creaCastanuela = ({ mesh, M }) => {
  const { PI } = FT;
  return (p, k = 1) => {
    const G = new THREE.Group();
    G.scale.setScalar(k);
    p.add(G);
    G.v = [];
    for (const l of [1, -1]) {
      const h = new THREE.Group();
      G.add(h);
      const m = mesh(new THREE.SphereGeometry(0.34, 28, 14, 0, 2 * PI, 0, PI / 2), M('#4a2413', 0.22), h);
      m.rotation.x = (l * PI) / 2;
      m.scale.set(1, 0.5, 1.1);
      m.position.set(0, -0.3, 0);
      const e = mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 28), M('#8a4a24', 0.35), h);
      e.position.set(0, -0.3, 0);
      e.scale.y = 1.1;
      h.l = l;
      G.v.push(h);
    }
    const c = mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 20), M('#c81e1e', 0.6), G);
    c.position.y = 0.1;
    return G;
  };
};
// las tres lonchas de jamón: están en los dos decorados
FT.creaJamon = ({ cv, mesh, M, rnd }) => {
  const jam = cv(256, 160, (g, w, h) => {
    g.fillStyle = '#a92a2c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(255,214,200,${0.2 + rnd() * 0.5})`;
      g.lineWidth = 1 + rnd() * 3;
      const y = rnd() * h;
      g.beginPath();
      g.moveTo(rnd() * 80, y);
      g.bezierCurveTo(90, y + 20, 150, y - 24, 170 + rnd() * 90, y + 8);
      g.stroke();
    }
    g.fillStyle = '#f6dcc8';
    g.beginPath();
    g.moveTo(0, 0);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, 20 + Math.sin(x * 0.05) * 8);
    g.lineTo(w, 0);
    g.fill();
  });
  [
    [4.35, 2.35, 0.25],
    [5.0, 1.9, -0.35],
    [4.9, 2.75, 0.7],
  ].forEach(([x, y, a], i) => {
    const g = new THREE.PlaneGeometry(1.7, 0.95, 30, 14),
      p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const X = p.getX(k),
        Y = p.getY(k);
      p.setZ(k, 0.09 * Math.sin(X * 7 + i) + 0.06 * Math.sin(Y * 6 + X * 3));
      p.setX(k, X * (1 - 0.18 * Y * Y));
    }
    g.computeVertexNormals();
    const m = mesh(g, M('#fff', 0.35, 0, { map: jam, side: 2 }));
    m.position.set(x, y, 0.18 + i * 0.08);
    m.rotation.z = a;
  });
};
// Todo el decorado se separa hacia los bordes de la tabla grande
FT.separaDecorado = o => { o.position.x *= 1.24; o.position.y *= 1.14; };
FT.creaDecorado = taller => {
  const { PI } = FT,
    { sc, cv, mesh, M, rnd } = taller,
    castanuela = FT.creaCastanuela(taller);
  const antesDeco = sc.children.length;
  // Tapas de adorno
  const oliva = (x, y, z, p, r = 0.2) => {
    const o = new THREE.Group();
    const b = mesh(new THREE.SphereGeometry(r, 24, 18), M('#7f8f2c', 0.22), o);
    b.scale.set(1.25, 1, 1);
    b.tapa = 'aceituna';
    const q = mesh(new THREE.SphereGeometry(r * 0.4, 14, 10), M('#cf3420', 0.35), o, 0);
    q.position.set(r * 1.02, 0, r * 0.35);
    o.position.set(x, y, z);
    o.rotation.z = rnd() * 6;
    (p || sc).add(o);
    return o;
  };
  {
    const c = new THREE.Group();
    c.position.set(-5.35, 2.6, 0);
    sc.add(c);
    const pts = [
      [0, 0.02],
      [0.75, 0.02],
      [1.02, 0.3],
      [1.12, 0.62],
      [1.02, 0.64],
      [0.92, 0.34],
      [0.7, 0.14],
      [0, 0.12],
    ].map(a => new THREE.Vector2(...a));
    const b = mesh(new THREE.LatheGeometry(pts, 48), M('#a9512a', 0.35, 0, { side: 2 }), c);
    b.rotation.x = PI / 2;
    [
      [0, 0],
      [0.42, 0.1],
      [-0.4, 0.18],
      [0.1, 0.45],
      [-0.1, -0.44],
      [0.38, -0.32],
      [-0.42, -0.28],
    ].forEach(p => oliva(p[0], p[1], 0.36 + rnd() * 0.06, c));
  }
  oliva(-3.95, 2.45, 0.2);
  oliva(-4.4, 1.35, 0.2);
  oliva(4.75, 1.0, 0.2);
  FT.creaJamon(taller);
  [
    [-5.2, -2.5, 0.3],
    [-5.45, -1.95, 1.2],
  ].forEach(([x, y, a]) => {
    const g = new THREE.SphereGeometry(0.27, 24, 18);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const Y = p.getY(k);
      const f = Y > 0 ? 1 - Y * 1.6 : 1;
      p.setX(k, p.getX(k) * f);
      p.setZ(k, p.getZ(k) * f);
      p.setY(k, Y * 1.5);
    }
    g.computeVertexNormals();
    const m = mesh(g, M('#f3e6d3', 0.42));
    m.tapa = 'huevo';
    m.position.set(x, y, 0.2);
    m.rotation.z = a;
  });
  {
    const n = cv(512, 512, (g, w) => {
      g.fillStyle = '#fdfdfa';
      g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(120,130,140,.35)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(w / 2, 0);
      g.lineTo(w / 2, w);
      g.moveTo(0, w / 2);
      g.lineTo(w, w / 2);
      g.stroke();
      g.strokeStyle = '#1f5fa8';
      g.lineWidth = 5;
      for (let i = 0; i < w; i += 26) {
        g.beginPath();
        g.arc(i + 13, 16, 13, 0, PI);
        g.stroke();
        g.beginPath();
        g.arc(i + 13, w - 16, 13, PI, 0);
        g.stroke();
      }
      g.fillStyle = '#1f5fa8';
      g.textAlign = 'center';
      g.font = '600 62px "Oleo Script"';
      g.fillText(tr('Gracias'), w / 2, 215);
      g.fillText(tr('por su visita'), w / 2, 290);
      g.font = '500 34px "Oleo Script"';
      g.fillText(tr('Bar El Boquerón'), w / 2, 360);
    });
    const geo = new THREE.PlaneGeometry(1.75, 1.75, 16, 16),
      p = geo.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, 0.03 + 0.025 * Math.sin(p.getX(i) * 5 + p.getY(i) * 3) + 0.05 * Math.pow(Math.abs(p.getX(i) * p.getY(i)), 1.5));
    geo.computeVertexNormals();
    const m = mesh(geo, M('#fff', 0.8, 0, { map: n, side: 2 }));
    m.position.set(-4.35, -2.1, 0.0);
    m.rotation.z = 0.22;
  }
  {
    const T = new THREE.Group();
    T.position.set(5.3, -2.25, 0);
    sc.add(T);
    const top = cv(512, 512, (g, w) => {
      g.fillStyle = '#e9b03a';
      g.fillRect(0, 0, w, w);
      for (let i = 0; i < 420; i++) {
        g.fillStyle = ['rgba(150,80,20,', 'rgba(255,222,120,', 'rgba(190,110,30,'][i % 3] + (0.12 + rnd() * 0.35) + ')';
        g.beginPath();
        g.ellipse(rnd() * w, rnd() * w, 6 + rnd() * 34, 5 + rnd() * 20, rnd() * 3, 0, 7);
        g.fill();
      }
    });
    const pl = mesh(new THREE.CylinderGeometry(1.42, 1.15, 0.12, 56), M('#f4efe4', 0.25), T);
    pl.rotation.x = PI / 2;
    pl.position.z = 0.06;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.absarc(0, 0, 1.1, PI * 0.98, PI * 0.98 + PI * 1.72, false);
    s.lineTo(0, 0);
    top.repeat.set(0.42, 0.42);
    top.offset.set(0.5, 0.5);
    const to = mesh(
      new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 48 }),
      M('#fff', 0.5, 0, { map: top }),
      T,
    );
    to.position.z = 0.17;
    to.tapa = 'tortilla';
    const q = mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.1, 8), M('#e8cf9c', 0.6), T);
    q.position.set(-0.05, -0.1, 0.95);
    q.rotation.x = PI / 2 - 0.55;
    const f = cv(96, 64, g => {
      g.fillStyle = '#c4161c';
      g.fillRect(0, 0, 96, 64);
      g.fillStyle = '#ffc400';
      g.fillRect(0, 16, 96, 32);
    });
    const fl = mesh(new THREE.PlaneGeometry(0.62, 0.42, 10, 1), M('#fff', 0.6, 0, { map: f, side: 2 }), T);
    const fp = fl.geometry.attributes.position;
    for (let i = 0; i < fp.count; i++) fp.setZ(i, 0.05 * Math.sin(fp.getX(i) * 9));
    fl.geometry.computeVertexNormals();
    fl.position.set(-0.36, 0.2, 1.36);
    fl.rotation.x = -0.25;
  }
  {
    const G = new THREE.Group();
    G.position.set(-2.5, 2.62, 0.17);
    G.rotation.z = 0.12;
    sc.add(G);
    for (let k = 0; k < 2; k++) {
      const h = new THREE.Group();
      h.position.y = k * -0.46;
      h.rotation.z = k * 0.1;
      G.add(h);
      const p = mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.9, 8), M('#ead3a4', 0.6), h);
      p.rotation.z = PI / 2;
      for (const x of [-0.5, 0.42]) {
        const o = oliva(x, 0, 0, h, 0.17);
        o.rotation.z = 0;
      }
      for (const x of [-0.12, 0.08]) {
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x - 0.05, -0.24, 0),
          new THREE.Vector3(x + 0.05, 0, 0.03),
          new THREE.Vector3(x - 0.02, 0.26, 0),
        ]);
        mesh(new THREE.TubeGeometry(c, 16, 0.055, 10), M('#a8bf3c', 0.3), h);
      }
    }
  }
  {
    const a = castanuela(sc, 1.25);
    a.position.set(-5.15, -0.15, 0.22);
    a.rotation.set(0.25, 0.3, 0.5);
    const b = castanuela(sc, 1.25);
    b.position.set(-4.75, -0.75, 0.22);
    b.rotation.set(-0.2, 0.35, -1.1);
  }
  const DECO = sc.children.slice(antesDeco);
  DECO.forEach(FT.separaDecorado);
  return DECO;
};
