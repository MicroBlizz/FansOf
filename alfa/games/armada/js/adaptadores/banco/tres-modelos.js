// Fans of Armada · adaptador · los MODELOS 3D de Yoshi en el banco (técnica «Modelo 3D»): carga con GLTFLoader, cuando una nave lo pide, el .glb de su ficha
// (AR.fichasModelo) y da una copia ya puesta en los ejes de la nave: el .glb viene con Y arriba y la proa hacia +Z; aquí X a proa, Y a
// estribor y Z arriba, con el largo de su ficha y la quilla en z = 0. Mientras no ha cargado, `de` da null y la vista pinta el casco de
// piezas. Un casco de una facción sin modelo propio usa el de su casco.
'use strict';
AR.tresModelos = (alCargar = null) => {   // alCargar(archivo): avisa al llegar cada modelo
  const listos = new Map();   // archivo -> THREE.Object3D ya colocado
  const EJES = new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);
  // el material del .glb es PBR con metal y sin mapa de entorno: las partes metálicas salían negras (las facciones oscuras, casi enteras).
  // Se cambia por uno Lambert con la misma textura, más barato en el móvil, y la textura brilla un poco por sí sola (`BRILLO`) para que un
  // casco oscuro se lea sobre el fondo sin luces nuevas
  const BRILLO = new THREE.Color(0.4, 0.4, 0.4);
  function aLambert(glb) {
    glb.traverse(o => {
      if (!o.isMesh) return;
      const cambia = viejo => {
        viejo.dispose();
        return new THREE.MeshLambertMaterial({ map: viejo.map, emissive: BRILLO, emissiveMap: viejo.map });
      };
      o.material = Array.isArray(o.material) ? o.material.map(cambia) : cambia(o.material);
    });
  }
  // gira el .glb `giro` grados sobre su vertical (para dejar su proa en +Z), lo escala a `largo` y lo pasa a los ejes de la nave
  // la caja del modelo ya girado, vértice a vértice: la de three (Box3.setFromObject) gira la caja de cada malla y, con el modelo en
  // diagonal (giro de 45°), sale mucho mayor que el casco, y el modelo quedaba pequeño y con un ancho falso
  function cajaExacta(objeto) {
    const caja = new THREE.Box3(), v = new THREE.Vector3();
    objeto.traverse(o => {
      const pos = o.isMesh && o.geometry.attributes.position;
      if (!pos) return;
      for (let i = 0; i < pos.count; i++) caja.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
    });
    return caja;
  }
  function coloca(glb, largo, giro) {
    aLambert(glb);
    glb.rotation.y = giro * Math.PI / 180;
    const escena = new THREE.Group();
    escena.add(glb);
    escena.updateMatrixWorld(true);
    const caja = cajaExacta(escena);
    const k = largo / Math.max(0.001, caja.max.z - caja.min.z);
    const centro = caja.getCenter(new THREE.Vector3());
    escena.position.set(-centro.x * k, -caja.min.y * k, -centro.z * k);
    escena.scale.setScalar(k);
    const pieza = new THREE.Group();
    pieza.matrixAutoUpdate = false;
    pieza.matrix.copy(EJES);
    pieza.add(escena);
    pieza.userData.ancho = (caja.max.x - caja.min.x) * k;   // de babor a estribor, en las mismas unidades que `largo`
    return pieza;
  }
  // cada .glb se pide la primera vez que una nave lo necesita: el banco sin flota no descarga los de las facciones
  const cargador = new THREE.GLTFLoader();
  const pedidos = new Set();
  function pide(f) {
    if (pedidos.has(f.archivo)) return;
    pedidos.add(f.archivo);
    cargador.load(f.archivo, g => {
      listos.set(f.archivo, coloca(g.scene, f.largo, f.giro || 0));
      if (alCargar) alCargar(f.archivo);
    }, undefined, e => { throw e; });   // un fallo sale sin capturar: a la caja negra
  }
  const ficha = (casco, faccion) => AR.fichasModelo.de(casco, faccion);
  const listo = (casco, faccion) => {
    const f = ficha(casco, faccion);
    if (f) pide(f);
    return Boolean(f) && listos.has(f.archivo);
  };
  return {
    listo,
    ficha,
    de: (casco, faccion) => (listo(casco, faccion) ? listos.get(ficha(casco, faccion).archivo).clone() : null),
  };
};
