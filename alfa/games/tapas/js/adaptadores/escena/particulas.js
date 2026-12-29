// Fans Of Tapas · adaptador · PARTÍCULAS DE LA MESA: las virutas de madera de cada tajo, las burbujas que suelta el boquerón y las marcas
// que el cuchillo va dejando en la tabla (las últimas 220).
'use strict';
// `pompas`: los dibujos de las burbujas nuevas (pompas.js); sin ellos, las de siempre
FT.creaParticulas = ({ sc, cv, mesh, M, rnd }, reloj, pompas = null) => {
  const { cl, sm } = FT, VIRUTAS = 14, MARCAS = 220;
  const virutas = Array.from({ length: VIRUTAS }, () => mesh(new THREE.BoxGeometry(0.13, 0.035, 0.03), M('#e2b878', 0.7)));
  const pompa = cv(128, 128, g => {
    const q = g.createRadialGradient(64, 64, 20, 64, 64, 62);
    [[0, 'rgba(210,240,255,.12)'], [0.8, 'rgba(190,230,255,.4)'], [0.95, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']].forEach(([a, c]) => q.addColorStop(a, c));
    g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(42, 38, 13, 7, -0.7, 0, 7); g.fill();
  });
  const dibujos = pompas || [{ map: pompa }], GRANDE = pompas ? 1.7 : 1;   // la nota tiene que verse
  const burbujas = Array.from({ length: 14 }, (_, i) => {
    const d = dibujos[i % dibujos.length], m = new THREE.Sprite(new THREE.SpriteMaterial({ map: d.map, transparent: true, depthWrite: false, toneMapped: false }));
    m.visible = false; sc.add(m); return { m, d, t: 9 };
  });
  // una muesca fina: el labio de madera levantada, la madera clara de dentro y la rendija; se afila en las puntas
  const muesca = cv(96, 768, (g, w, h) => {
    const PASOS = 70, puntos = Array.from({ length: PASOS + 1 }, (_, i) => {
      const u = i / PASOS;
      return [w / 2 + Math.sin(u * 5) * 1.2 + (rnd() - 0.5) * 1.1, u * h, 2.2 * Math.sin(FT.PI * Math.min(1, u * 0.96 + 0.02)) ** 0.55];
    });
    const tira = (dx, k, color) => {
      g.fillStyle = color; g.beginPath();
      puntos.forEach(([x, y, a]) => g.lineTo(x + dx - a * k, y));
      puntos.slice().reverse().forEach(([x, y, a]) => g.lineTo(x + dx + a * k, y));
      g.fill();
    };
    tira(0, 2.1, 'rgba(238,200,140,.12)'); tira(1.65, 0.75, 'rgba(255,226,172,.54)'); tira(0, 0.95, 'rgba(214,160,96,.6)'); tira(-0.92, 0.42, 'rgba(92,52,22,.38)');
  });
  const tinta = new THREE.MeshBasicMaterial({ map: muesca, transparent: true, depthWrite: false });
  const marcas = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 1), tinta, MARCAS), molde = new THREE.Object3D();
  marcas.count = 0; marcas.position.z = 0.012; marcas.frustumCulled = false; sc.add(marcas);
  let hechas = 0, turno = 0;

  function mueveViruta(c, i, x, y, d) {
    const a = i * 2.4, r = 1.2 + (i % 5) * 0.5;
    c.visible = d < 0.55;
    c.position.set(x + Math.cos(a) * r * d * 1.6, y + (i / VIRUTAS) * 3.4 + Math.sin(a) * r * d, 0.05 + Math.max(0, d * 4 - d * d * 8) * (0.6 + (i % 3) * 0.3));
    c.rotation.set(a + d * 9, a * 2 + d * 7, a);
  }
  function mueveBurbuja(u, dt) {
    u.t += dt; u.m.visible = u.t < 1.3;
    if (!u.m.visible) return;
    u.m.position.set(u.x - u.t * u.a, u.y + u.t * u.b + 0.1 * Math.sin(u.t * 6), u.z + u.t);
    u.m.scale.setScalar(GRANDE * u.s * sm(cl(u.t * 5)) * (u.t > 1.2 ? 1 + (u.t - 1.2) * 6 : 1));
    u.m.material.map = (u.t > 1.2 && u.d.revienta) || u.d.map;
    u.m.material.opacity = u.t > 1.2 ? cl(1 - (u.t - 1.2) * 10) : 1;
  }
  return {
    marca(x, y) {
      molde.position.set(cl(x, -7.2, 7.2), cl(y, -2.3, 2.3), 0);
      molde.rotation.set(0, 0, (Math.random() - 0.5) * 0.09);
      molde.scale.set(0.8 + Math.random() * 0.4, 2.3 + Math.random() * 0.7, 1);
      molde.updateMatrix(); marcas.setMatrixAt(hechas % MARCAS, molde.matrix);
      hechas++; marcas.count = Math.min(MARCAS, hechas); marcas.instanceMatrix.needsUpdate = true;
    },
    limpiaMarcas() { hechas = 0; marcas.count = 0; },
    burbujea(p) {
      for (let k = 0; k < 2; k++) Object.assign(burbujas[turno++ % burbujas.length], { x: p.x - 0.1, y: p.y, z: p.z + 0.3, t: 0, s: 0.2 + Math.random() * 0.35, a: 0.5 + Math.random() * 0.7, b: 0.4 + Math.random() * 1.2 });
    },
    // golpe: { x, y, t } del último tajo
    paso(dt, golpe) {
      virutas.forEach((c, i) => mueveViruta(c, i, golpe.x, golpe.y, reloj.t - golpe.t));
      burbujas.forEach(u => mueveBurbuja(u, dt));
    },
  };
};
