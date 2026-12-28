// Fans Of Tapas · adaptador · GUINDILLA TRAMPA: roja, brillante y curvada, con su rabo verde. Mismo formato que los demás ingredientes.
'use strict';
FT.guindilla = ({ liso, dentro, pon, lluvia }) => {
  // un tubo que sigue una curva y cambia de grosor a lo largo (gordo(k), k de 0 a 1)
  function tubo(puntos, gordo, lados = 20, tramos = 36) {
    const curva = new THREE.CatmullRomCurve3(puntos.map(p => new THREE.Vector3(p[0], p[1], 0)));
    const g = new THREE.TubeGeometry(curva, tramos, 1, lados, false), pos = g.attributes.position, o = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i <= tramos; i++) {
      curva.getPointAt(i / tramos, c);
      for (let j = 0; j <= lados; j++) {
        const n = i * (lados + 1) + j;
        o.fromBufferAttribute(pos, n).sub(c).multiplyScalar(gordo(i / tramos)).add(c);
        pos.setXYZ(n, o.x, o.y, o.z);
      }
    }
    g.computeVertexNormals();
    return g;
  }
  const piel = liso('#d40f0a');
  piel.roughness = 0.22; piel.envMapIntensity = 0.9;
  const carne = dentro(q => { pon(q, '#c4160c', 0, 0, 140); pon(q, '#f2945a', 0, 0, 68); lluvia(q, 30, ['#ffe9a8', '#f7d477'], 9, 56); });
  const cuerpo = tubo([[-1.05, 0.28], [-0.5, -0.06], [0.2, -0.14], [0.85, 0.08], [1.3, 0.5]], k => 0.03 + 0.36 * Math.pow(1 - k, 0.55) * Math.min(1, 0.45 + k * 6));
  const rabo = tubo([[-1.02, 0.25], [-1.22, 0.45], [-1.24, 0.7], [-1.1, 0.86]], k => 0.19 - 0.12 * Math.min(1, k * 2.2), 10, 16);
  const verde = liso('#3f7d1c');
  return { c: '#ff3a12', r: 1.1, p: [[cuerpo, piel, carne], [rabo, verde, verde]] };
};
