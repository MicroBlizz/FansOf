// Fans of Armada · adaptador · los MODELOS 3D de Yoshi en el banco (técnica «Modelo 3D»): carga con GLTFLoader cada .glb de las fichas
// (AR.fichasModelo) y da una copia ya puesta en los ejes de la nave: el .glb viene con Y arriba y la proa hacia +Z; aquí X a proa, Y a
// estribor y Z arriba, con el largo de su ficha y la quilla en z = 0. Mientras no ha cargado, `de` da null y la vista pinta el casco de
// piezas. Un casco de una facción sin modelo propio usa el de su casco.
'use strict';
AR.tresModelos = fichas => {
  const listos = new Map();   // archivo -> THREE.Object3D ya colocado
  const EJES = new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);
  function coloca(escena, largo) {
    const caja = new THREE.Box3().setFromObject(escena);
    const k = largo / Math.max(0.001, caja.max.z - caja.min.z);
    const centro = caja.getCenter(new THREE.Vector3());
    escena.position.set(-centro.x * k, -caja.min.y * k, -centro.z * k);
    escena.scale.setScalar(k);
    const pieza = new THREE.Group();
    pieza.matrixAutoUpdate = false;
    pieza.matrix.copy(EJES);
    pieza.add(escena);
    return pieza;
  }
  const cargador = new THREE.GLTFLoader();
  for (const f of Object.values(fichas)) {
    cargador.load(f.archivo, g => listos.set(f.archivo, coloca(g.scene, f.largo)), undefined, e => { throw e; });   // un fallo sale sin capturar: a la caja negra
  }
  const ficha = (casco, faccion) => AR.fichasModelo.de(casco, faccion);
  const listo = (casco, faccion) => { const f = ficha(casco, faccion); return Boolean(f) && listos.has(f.archivo); };
  return {
    listo,
    ficha,
    de: (casco, faccion) => (listo(casco, faccion) ? listos.get(ficha(casco, faccion).archivo).clone() : null),
  };
};
