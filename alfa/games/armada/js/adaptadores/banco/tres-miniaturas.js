// Fans of Armada · adaptador · las MINIATURAS de las piezas del banco para sus listas desplegables: cada pieza (AR.piezas.catalogo) sola,
// con las mismas formas y colores que la técnica «3D sencillo», vista en 3/4 en un lienzo pequeño y guardada como imagen la primera vez.
'use strict';
AR.tresMiniaturas = (catalogo, lado = 96) => {
  const COL = AR.coloresBanco;
  let render = null, escena, camara;
  const MATERIAL = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 6, specular: 0x202020 });
  const ARISTA = new THREE.LineBasicMaterial({ color: COL.CONTORNO });
  const hechas = new Map();   // id de pieza -> dataURL
  function prepara() {
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = lado;
    render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
    render.setClearColor(0x000000, 0);
    escena = new THREE.Scene();
    escena.add(new THREE.HemisphereLight(0xe4ecff, 0x2a3242, 0.7));
    const sol = new THREE.DirectionalLight(0xffffff, 0.8);
    sol.position.set(-0.5, -0.7, 1);
    escena.add(sol);
    camara = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
  }
  // la imagen de una pieza; null si no existe en el catálogo
  function de(id) {
    if (!catalogo[id]) return null;
    if (hechas.has(id)) return hechas.get(id);
    if (!render) prepara();
    const f = AR.tresFunde.funde([{ formas: catalogo[id].formas, origen: [0, 0, 0], orient: 'arriba', escala: 1, giro: 0 }],
      AR.tresGeometrias.geometria, c => COL.PIEZAS[c] || '#ff00ff');
    const malla = new THREE.Mesh(f.malla, MATERIAL);
    malla.add(new THREE.LineSegments(f.aristas, ARISTA));
    const caja = new THREE.Box3().setFromObject(malla);
    const centro = caja.getCenter(new THREE.Vector3());
    const r = caja.getSize(new THREE.Vector3()).length() / 2 * 1.05;
    Object.assign(camara, { left: -r, right: r, top: r, bottom: -r });
    camara.position.set(centro.x - 10, centro.y - 10, centro.z + 9);
    camara.up.set(0, 0, 1);
    camara.lookAt(centro);
    camara.updateProjectionMatrix();
    escena.add(malla);
    render.render(escena, camara);
    escena.remove(malla);
    hechas.set(id, render.domElement.toDataURL());
    return hechas.get(id);
  }
  return { de };
};
