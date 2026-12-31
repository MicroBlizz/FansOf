// Fans of Squish · adaptador · PRENDAS: los trajes de la tienda, hechos con figuras sencillas y colgados del hueso de la cabeza, así se
// mueven con ella. Se miden en anchos de cara: x a los lados, z hacia abajo de la pantalla (lo de arriba es negativo) e y hacia la cámara.
'use strict';
(() => {
  const pinta = (color, extra) => new THREE.MeshPhongMaterial({ color, shininess: 80, ...extra });
  const pon = (g, geo, color, [x, y, z], giro, extra) => {
    const m = new THREE.Mesh(geo, pinta(color, extra));
    m.position.set(x, y, z); if (giro) m.rotation.set(...giro);
    g.add(m);
    return m;
  };
  const bola = r => new THREE.SphereGeometry(r, 20, 14), cupula = r => new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const tubo = (r1, r2, alto) => new THREE.CylinderGeometry(r1, r2, alto, 20), aro = (r, gordo, arco) => new THREE.TorusGeometry(r, gordo, 10, 32, arco || Math.PI * 2);
  const TUMBADO = [Math.PI / 2, 0, 0], latas = (g, colores) => colores.forEach((c, i) => pon(g, tubo(0.08, 0.08, 0.22), c, [(i - 1) * 0.19, 0.12, -0.5 - (i === 1 ? 0.05 : 0)], [-Math.PI / 2, 0, (i - 1) * 0.25]));
  const flor = (g, x, z, color) => { for (let i = 0; i < 5; i++) pon(g, bola(0.08), color, [x + Math.cos(i * 1.26) * 0.09, 0.14, z + Math.sin(i * 1.26) * 0.09]); pon(g, bola(0.06), 0xffd21f, [x, 0.2, z]); };
  const corona = (g, color) => { pon(g, tubo(0.24, 0.2, 0.1), color, [0, 0.1, -0.46], TUMBADO); [-0.16, 0, 0.16].forEach(x => pon(g, bola(0.07), color, [x, 0.14, -0.62])); pon(g, bola(0.05), 0xe2331f, [0, 0.22, -0.56]); };
  const PRENDAS = {
    astronauta: g => { pon(g, bola(0.66), 0xbfeaff, [0, 0, 0], null, { transparent: true, opacity: 0.3, depthWrite: false }); pon(g, aro(0.55, 0.09), 0xf4f7fb, [0, -0.1, 0.12], TUMBADO); pon(g, bola(0.08), 0xe2331f, [0, 0.05, 0.66]); },
    sevillana: g => { flor(g, -0.3, -0.36, 0xe2331f); pon(g, aro(0.4, 0.07, Math.PI), 0xe2331f, [0, -0.05, 0.3], TUMBADO); [-0.34, -0.14, 0.14, 0.34].forEach(x => pon(g, bola(0.035), 0xffffff, [x, 0.08, 0.3 + Math.sqrt(0.16 - x * x)])); },
    bombero: g => { pon(g, cupula(0.27), 0xe2331f, [0, 0.14, -0.55], [-0.9, 0, 0]); pon(g, aro(0.29, 0.05), 0xe2331f, [0, 0.1, -0.44], [Math.PI / 2 - 0.5, 0, 0]); pon(g, bola(0.08), 0xffd21f, [0, 0.36, -0.62]); },
    ninja: g => { pon(g, aro(0.44, 0.07), 0x2b2d33, [0, -0.02, -0.22], TUMBADO); [-0.3, 0.3].forEach(z => pon(g, tubo(0.04, 0.09, 0.34), 0xe2331f, [0.56, 0.05, -0.22 + z / 2], [0, z, -Math.PI / 2])); },
    rey: g => { pon(g, aro(0.34, 0.06, Math.PI), 0xffc21a, [0, 0.08, -0.12], [-Math.PI / 2, 0, 0]); latas(g, [0xe2331f, 0x37a9f0, 0x73d32c]); },
    super: g => { pon(g, aro(0.2, 0.05), 0xe2331f, [-0.19, 0.16, -0.02], TUMBADO); pon(g, aro(0.2, 0.05), 0xe2331f, [0.19, 0.16, -0.02], TUMBADO); pon(g, tubo(0.62, 0.2, 0.05), 0xe2331f, [0, -0.42, 0.55], [0.1, 0, 0]); },
    bailarina: g => { pon(g, aro(0.62, 0.13), 0xff9ec4, [0, -0.35, 0.78], TUMBADO); [-1, 1].forEach(s => pon(g, bola(0.11), 0xff5c93, [s * 0.13, 0.16, -0.5])); pon(g, bola(0.07), 0xff5c93, [0, 0.2, -0.5]); },
    fundadora: g => { corona(g, 0xffc21a); flor(g, 0.34, -0.36, 0xfff5e2); },
    buzo: g => { pon(g, aro(0.17, 0.05), 0x2fb7d8, [-0.18, 0.18, -0.02], TUMBADO); pon(g, aro(0.17, 0.05), 0x2fb7d8, [0.18, 0.18, -0.02], TUMBADO); pon(g, tubo(0.045, 0.045, 0.7), 0xe2331f, [0.5, 0.1, -0.22], TUMBADO); },
    cocinero: g => { pon(g, tubo(0.2, 0.22, 0.2), 0xffffff, [0, 0.12, -0.5], TUMBADO); [-0.14, 0, 0.14].forEach(x => pon(g, bola(0.16), 0xffffff, [x, 0.14, -0.66 - (x ? 0 : 0.06)])); },
  };
  SQ.Cuerpo.prototype.prenda = function (id) {
    if ((this.lleva || '') === id) return;
    this.lleva = id;
    if (this.ropa) { this.ropa.removeFromParent(); this.ropa.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } }); this.ropa = null; }
    const i = this.modelo.x.findIndex(q => q[4] === 'cabeza');
    if (!PRENDAS[id] || i < 0) return;
    const [, x, y, z] = this.modelo.x[i], [cx, cz, lado] = this.modelo.cara, g = new THREE.Group();
    PRENDAS[id](g);
    g.position.set(cx - x, 0.82 - y, cz - z); g.scale.setScalar(lado);
    this.hu[this.L.length + i].add(g);
    this.ropa = g;
  };
})();
