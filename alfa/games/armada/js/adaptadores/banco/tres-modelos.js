// Fans of Armada · adaptador · los MODELOS 3D de Yoshi en el banco (técnica «Modelo 3D»): carga un .glb por casco con GLTFLoader y da
// una copia ya puesta en los ejes de la nave: el .glb viene con Y arriba y la proa hacia +Z; aquí X a proa, Y a estribor y Z arriba, con
// el largo del casco de piezas.js y la quilla en z = 0. Mientras no ha cargado, `de` da null y la vista pinta el casco de piezas.
'use strict';
AR.tresModelos = (urls, largos) => {
  const listos = new Map();   // casco -> THREE.Object3D ya colocado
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
  for (const [casco, url] of Object.entries(urls)) {
    cargador.load(url, g => listos.set(casco, coloca(g.scene, largos[casco])), undefined, e => { throw e; });   // un fallo de carga sale como error sin capturar: lo recoge la caja negra
  }
  return {
    de: casco => (listos.has(casco) ? listos.get(casco).clone() : null),
    listo: casco => listos.has(casco),
  };
};
