// Fans of Armada · adaptador · las GEOMETRÍAS unidad de three.js de cada forma de pieza (caja, elipsoide, cilindro, cuña y el prisma del
// casco), con sus aristas, compartidas por el banco (tres.js) y sus miniaturas (tres-miniaturas.js): se crean una vez por forma.
'use strict';
AR.tresGeometrias = (() => {
  const geometrias = new Map();
  function cunaUnidad(punta) {
    const g = new THREE.BoxGeometry(2, 2, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getX(i) > 0) p.setY(i, p.getY(i) * punta);
    g.computeVertexNormals();
    return g;
  }
  // el prisma de casco (AR.formas._TIPOS.prisma) en unidad: la misma sección de 8 lados en popa (x = -1) y proa (x = 1)
  function prismaUnidad(f) {
    const P = k => AR.formas._p(f, k);
    const b = P('bisel'), q = P('quilla');
    const seccion = [[-(1 - b), 1], [1 - b, 1], [1, 1 - b], [1, 0], [q, -1], [-q, -1], [-1, 0], [-1, 1 - b]];
    const punto = (x, [y, z]) => (x > 0 ? [x, y * P('punta'), z < 0 ? z * P('proa') : z] : [x, y, z]);
    const popa = seccion.map(s => punto(-1, s)), proa = seccion.map(s => punto(1, s));
    const tri = [];
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      tri.push(popa[i], proa[i], proa[j], popa[i], proa[j], popa[j]);
      if (i > 0 && i < 7) tri.push(popa[0], popa[i], popa[j], proa[0], proa[j], proa[i]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(), 3));
    g.computeVertexNormals();
    return g;
  }
  function cilindroUnidad(eje) {
    const g = new THREE.CylinderGeometry(1, 1, 2, 16);
    if (eje === 'z') g.rotateX(Math.PI / 2);
    if (eje === 'x') g.rotateZ(-Math.PI / 2);
    return g;
  }
  const FABRICA = {
    caja: () => new THREE.BoxGeometry(2, 2, 2),
    elipsoide: () => new THREE.SphereGeometry(1, 14, 10),
    cilindro: f => cilindroUnidad(f.eje || 'z'),
    cuna: f => cunaUnidad(f.punta === undefined ? 0.25 : f.punta),
    prisma: prismaUnidad,
  };
  function geometria(f) {
    const clave = [f.forma, f.eje, f.punta, f.proa, f.bisel, f.quilla].map(v => (v === undefined ? '' : v)).join('|');
    if (!geometrias.has(clave)) {
      const g = FABRICA[f.forma](f);
      geometrias.set(clave, { g, aristas: new THREE.EdgesGeometry(g, 28) });
    }
    return geometrias.get(clave);
  }

  return { geometria };
})();
