// Fans Of Tapas · adaptador · GUARNICIÓN: lo que acompaña a los trozos en el plato final, según los jamones: moho y gusanos (1), un limón y
// perejil (2) o corona de limones, tomates, aceitunas y perejil (3). Con 0 no hay nada: ese plato se tapa (platos-capa.js).
'use strict';
FT.creaGuarnicion = ({ mesh, M }) => {
  const { PI } = FT, V = (x, y, z) => new THREE.Vector3(x, y, z), entre = (a, b) => a + (b - a) * Math.random();
  const bola = (g, r, color, x, y, z, brillo = 0.2) => { const m = mesh(new THREE.SphereGeometry(r, 20, 14), M(color, brillo), g); m.position.set(x, y, z); return m; };
  function limon(g, x, y, z = 0.4) {
    const L = new THREE.Group();
    mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 36), M('#f4c81e', 0.4), L).rotation.x = PI / 2;
    mesh(new THREE.CircleGeometry(0.43, 36), M('#fff6c4', 0.4), L, 0).position.z = 0.075;
    for (let i = 0; i < 8; i++) mesh(new THREE.CircleGeometry(0.37, 8, (i * PI) / 4 + 0.06, PI / 4 - 0.12), M('#ffdf4d', 0.25), L, 0).position.z = 0.08;
    L.position.set(x, y, z); L.rotation.set(0.3, 0.2, 0); g.add(L);
  }
  function perejil(g, x, y, giro) { const h = bola(g, 0.16, '#3f8f35', x, y, 0.32, 0.6); h.scale.set(1, 0.5, 0.25); h.rotation.z = giro; }
  function gusano(g) {
    const x = entre(-1.8, 1.8), y = entre(-1.5, 1.3), puntos = [0, 1, 2, 3].map(k => V(x + k * 0.16, y + 0.09 * (k % 2), 0.5 + 0.12 * (k % 2)));
    return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos), 16, 0.06, 8), M('#f3e6bd', 0.4), g);
  }
  const MONTA = {
    1(g) {
      mesh(new THREE.CircleGeometry(1.9, 40), M('#7f9b2a', 0.15, 0, { transparent: true, opacity: 0.75 }), g, 0).position.z = 0.13;
      for (let i = 0; i < 26; i++) bola(g, entre(0.08, 0.3), ['#5f8a2c', '#89a83a', '#3f6b34'][i % 3], entre(-1.7, 1.7), entre(-1.2, 1.2), entre(0.35, 1), 0.95).scale.z = 0.5;
      return Array.from({ length: 7 }, () => gusano(g));
    },
    2(g) { limon(g, 1.7, 1.05); for (let i = 0; i < 5; i++) perejil(g, -1.8 + i * 0.2, 1.1 + 0.12 * (i % 2), i); return []; },
    3(g) {
      for (let i = 0; i < 9; i++) { const a = PI * (0.08 + 0.105 * i); limon(g, Math.cos(a) * 2, Math.sin(a) * 1.75 + 0.05, 0.42 + 0.02 * i); }
      for (let i = 0; i < 8; i++) {
        const a = -PI * (0.1 + 0.115 * i), x = Math.cos(a) * 2, y = Math.sin(a) * 1.75;
        bola(g, 0.27, i % 2 ? '#d9281c' : '#7f9a2c', x, y, 0.45);
        if (i % 2) perejil(g, x, y + 0.12, i); else bola(g, 0.1, '#e0301e', x + 0.05, y - 0.1, 0.68);
      }
      for (let i = 0; i < 24; i++) perejil(g, entre(-1.6, 1.6), entre(-1.25, 0.9), i);
      return [];
    },
  };
  let puesta = null, vivos = [];
  function quita() {
    if (!puesta) return;
    puesta.parent.remove(puesta); puesta.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } });
    puesta = null; vivos = [];
  }
  return {
    pon(plato, premio) { quita(); puesta = new THREE.Group(); vivos = MONTA[premio] ? MONTA[premio](puesta) : []; plato.add(puesta); },
    paso(t) { vivos.forEach((m, i) => { m.position.x = 0.12 * Math.sin(t * 5 + i * 2); }); },   // los gusanos se menean
    quita,
  };
};
