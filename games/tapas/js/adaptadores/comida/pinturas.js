// Fans Of Tapas · adaptador · PINTURAS DE COMIDA: los materiales y las formas con los que se hacen los ingredientes (piel lisa, interior pintado, manchas, dados de
// esquinas redondas y palitos).
'use strict';
FT.creaPinturas = ({ cv, rnd }) => {
  const { PI } = FT;
  const liso = c => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: 0.45, envMapIntensity: 0.5 });
  const dentro = f =>
    new THREE.MeshStandardMaterial({
      map: cv(192, 192, g => {
        g.translate(96, 96);
        f(g);
      }),
      roughness: 0.5,
      envMapIntensity: 0.4,
      side: 2,
    });
  const pon = (g, c, x, y, r, r2 = r) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, r, r2, x, 0, 7);
      g.fill();
    },
    lluvia = (g, n, c, r, R0 = 80) => {
      for (let i = 0; i < n; i++) {
        const a = rnd() * 7,
          d = Math.sqrt(rnd()) * R0;
        pon(g, c[i % c.length], Math.cos(a) * d, Math.sin(a) * d, r * (0.5 + rnd()), r * (0.4 + rnd() * 0.6));
      }
    };
  const elip = (x, y, z) => new THREE.SphereGeometry(1, 22, 16).scale(x, y, z);
  const mapa = (f, r = 0.55, k = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: cv(256, 256, f), roughness: r, envMapIntensity: 0.45 }, k));
  const manchas = (fondo, cols, n, a, b) => (g, w, h) => {
    g.fillStyle = fondo;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      g.fillStyle = cols[i % cols.length];
      g.beginPath();
      g.ellipse(rnd() * w, rnd() * h, a * (0.4 + rnd()), b * (0.4 + rnd()), rnd() * 3, 0, 7);
      g.fill();
    }
  };
  const forma = (g, f) => {
    const p = g.attributes.position,
      o = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      o.fromBufferAttribute(p, i);
      f(o);
      p.setXYZ(i, o.x, o.y, o.z);
    }
    g.computeVertexNormals();
    return g;
  };
  // Dado de esquinas redondas
  const dado = (x, y, z, e = 0.42, n = 18) =>
    forma(new THREE.SphereGeometry(1, n, Math.round(n * 0.75)), o => {
      const c = t => Math.sign(t) * Math.pow(Math.abs(t), e);
      const r = Math.hypot(o.x, o.z) || 1e-6,
        cy = Math.pow(r, e);
      o.set(c(o.x / r) * cy * x, c(o.y) * y, c(o.z / r) * cy * z);
    });
  const palito = (l, r = 0.035, x = 0) => new THREE.CylinderGeometry(r, r, l, 8).rotateZ(PI / 2).translate(x, 0, 0),
    maderaM = liso('#d9b071');
  return { liso, dentro, pon, lluvia, elip, mapa, manchas, forma, dado, palito, maderaM };
};
