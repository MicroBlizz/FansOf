// Fans of Armada · adaptador · los ANCLAJES a la vista en el banco (botón ARCOS): para cada torre, un abanico translúcido con su arco de
// tiro desde su sitio; para cada módulo, una bolita (naranja) y para la defensa puntual, una blanca. Salen de la ficha del modelo 3D o,
// sin modelo, de los huecos del casco de piezas. Todo cuelga del grupo de la nave.
'use strict';
AR.tresArcos = (() => {
  const RADIO = 20;
  const MAT = {
    torre: new THREE.MeshBasicMaterial({ color: 0x5ee8ff, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }),
    modulo: new THREE.MeshBasicMaterial({ color: 0xff9a3c }),
    defensa: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  };
  const BOLA = new THREE.SphereGeometry(1.2, 10, 8);
  const abanicos = new Map();   // arco -> geometría
  function abanico(arco) {
    if (!abanicos.has(arco)) abanicos.set(arco, new THREE.CircleGeometry(RADIO, 24, -arco * Math.PI / 180, 2 * arco * Math.PI / 180));
    return abanicos.get(arco);
  }
  // los anclajes de una nave: de la ficha del modelo (si se pinta con él) o de los huecos del casco
  function anclajes(n, ficha) {
    if (ficha) return ficha.anclajes;
    return n.casco.huecos.map(h => (h.tipo === 'torre'
      ? { tipo: 'torre', pos: h.c, montaje: h.mira || 0, arco: h.arco ? (h.arco[1] - h.arco[0]) / 2 : 180 }
      : { tipo: n.eleccion[h.id] === 'defensa' ? 'defensa' : 'modulo', pos: h.c }));
  }
  function grupo(n, ficha) {
    const g = new THREE.Group();
    for (const a of anclajes(n, ficha)) {
      const m = new THREE.Mesh(a.tipo === 'torre' ? abanico(a.arco) : BOLA, MAT[a.tipo]);
      m.position.set(...a.pos);
      if (a.tipo === 'torre') m.rotation.z = a.montaje * Math.PI / 180;
      m.renderOrder = 6;
      g.add(m);
    }
    return g;
  }
  return { grupo, anclajes };
})();
