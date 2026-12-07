// Fans of Armada · adaptador · FUNDIR las formas de una pieza en Three.js: todas las formas de unas instancias (casco con sus módulos, o
// una torre) en UNA malla con el color en cada vértice y UNAS aristas, para que una nave cueste dos llamadas de dibujo y no dos por forma.
// Lo usa AR.vistaTres en el «3D sencillo». La colocación es la misma que AR.formas.aNave: escala, orientación y giro de cada instancia.
'use strict';
AR.tresFunde = (() => {
  const GIRO_ORIENT = { arriba: 0, estribor: -Math.PI / 2, babor: Math.PI / 2 };
  // la matriz de una instancia (como coloca() en tres.js) por la de una forma (centro y semiejes)
  function matriz(inst, f) {
    const mi = new THREE.Matrix4().compose(
      new THREE.Vector3(...(inst.origen || [0, 0, 0])),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(GIRO_ORIENT[inst.orient || 'arriba'], 0, (inst.giro || 0) * Math.PI / 180, 'ZYX')),
      new THREE.Vector3().setScalar(inst.escala === undefined ? 1 : inst.escala));
    const mf = new THREE.Matrix4().compose(new THREE.Vector3(...f.c), new THREE.Quaternion(), new THREE.Vector3(...f.m));
    return mi.multiply(mf);
  }
  function anade(destino, geo, m) {
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      destino.push(v.x, v.y, v.z);
    }
    return p.count;
  }
  // instancias -> { malla: BufferGeometry con color, aristas: BufferGeometry de líneas }. geometria(f) da { g, aristas } unidad
  function funde(instancias, geometria, colorDe) {
    const pos = [], col = [], lineas = [], c = new THREE.Color();
    for (const inst of instancias) {
      for (const f of inst.formas) {
        const { g, aristas } = geometria(f);
        const m = matriz(inst, f);
        const plana = g.index ? g.toNonIndexed() : g;
        const n = anade(pos, plana, m);
        c.set(colorDe(f.color));
        for (let i = 0; i < n; i++) col.push(c.r, c.g, c.b);
        anade(lineas, aristas, m);
      }
    }
    const malla = new THREE.BufferGeometry();
    malla.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    malla.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    malla.computeVertexNormals();
    const aristas = new THREE.BufferGeometry();
    aristas.setAttribute('position', new THREE.Float32BufferAttribute(lineas, 3));
    return { malla, aristas };
  }
  return { funde };
})();
