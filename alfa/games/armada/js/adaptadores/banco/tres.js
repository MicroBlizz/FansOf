// Fans of Armada · adaptador · el banco en THREE.JS: las técnicas «3D sencillo» (cada forma, una malla de sombreado plano con sus aristas
// en oscuro) y «cubos» (las mismas formas pasadas a vóxeles). Cámara ortográfica a la altura de las lonchas: el suelo se aplasta a 0,72
// y la altura a 0,694, así las tres técnicas encuadran igual. El mundo del banco tiene Y hacia abajo: todo cuelga de una raíz espejada.
// Los efectos los pinta AR.tresEfectos (tres-efectos.js) en la misma escena.
'use strict';
AR.vistaTres = (lienzo, modo) => {
  const COL = AR.coloresBanco;
  const ELEVACION = Math.asin(0.72);
  const PASO_CUBO = 1.5;
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
  render.setClearColor(COL.FONDO);
  const escena = new THREE.Scene();
  const raiz = new THREE.Group();
  raiz.scale.set(1, -1, 1);
  escena.add(raiz);
  escena.add(new THREE.HemisphereLight(0xe4ecff, 0x2a3242, 0.6));
  const sol = new THREE.DirectionalLight(0xffffff, 0.75);
  sol.position.set(-0.5, -0.7, 1);
  escena.add(sol);
  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000);
  const efectos = AR.tresEfectos(raiz, escena);
  const escudos = AR.tresEscudos(raiz);
  const naves = new Map();   // id -> { version, grupo, torres: Map(hueco -> grupo) }

  // ---- materiales y geometrías unidad, compartidos
  const materiales = new Map();
  const material = clave => {
    if (!materiales.has(clave)) materiales.set(clave, new THREE.MeshPhongMaterial({ color: COL.PIEZAS[clave] || '#ff00ff', flatShading: true, shininess: 6, specular: 0x202020 }));
    return materiales.get(clave);
  };
  const ARISTA = new THREE.LineBasicMaterial({ color: COL.CONTORNO });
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

  // ---- una instancia (casco, módulo o torre) con la misma colocación que AR.formas.aNave: escala, orientación y giro
  const GIRO_ORIENT = { arriba: 0, estribor: -Math.PI / 2, babor: Math.PI / 2 };
  function coloca(grupo, inst) {
    grupo.position.set(...inst.origen);
    grupo.rotation.order = 'ZYX';
    grupo.rotation.set(GIRO_ORIENT[inst.orient], 0, (inst.giro || 0) * Math.PI / 180);
    grupo.scale.setScalar(inst.escala || 1);
    return grupo;
  }
  function mallasLisas(inst) {
    const grupo = new THREE.Group();
    for (const f of inst.formas) {
      const { g, aristas } = geometria(f);
      const malla = new THREE.Mesh(g, material(f.color));
      malla.position.set(...f.c);
      malla.scale.set(...f.m);
      malla.add(new THREE.LineSegments(aristas, ARISTA));
      grupo.add(malla);
    }
    return grupo;
  }
  // los vóxeles de unas instancias, en una sola malla instanciada (solo los de fuera)
  const CUBO = new THREE.BoxGeometry(PASO_CUBO, PASO_CUBO, PASO_CUBO);
  function mallaCubos(instancias) {
    const vox = AR.voxeles.voxeliza(instancias, PASO_CUBO);
    const celdas = AR.voxeles.superficie(vox);
    const malla = new THREE.InstancedMesh(CUBO, new THREE.MeshLambertMaterial(), Math.max(1, celdas.length));
    const m = new THREE.Matrix4();
    const color = new THREE.Color();
    celdas.forEach((c, i) => {
      m.makeTranslation(...[c.x, c.y, c.z].map((n, k) => vox.origen[k] + (n + 0.5) * PASO_CUBO));
      malla.setMatrixAt(i, m);
      malla.setColorAt(i, color.set(COL.PIEZAS[c.color] || '#ff00ff'));
    });
    malla.count = celdas.length;
    return malla;
  }
  const local = inst => ({ ...inst, origen: [0, 0, 0], giro: 0, orient: 'arriba', escala: 1 });
  function construye(n) {
    const grupo = new THREE.Group();
    if (modo === 'cubos') grupo.add(mallaCubos(n.montada.fijas));
    else for (const inst of n.montada.fijas) grupo.add(coloca(mallasLisas(inst), inst));
    const torres = new Map();
    for (const tr of n.torres) {
      const pieza = modo === 'cubos' ? mallaCubos([{ ...local(tr.inst), escala: tr.inst.escala }]) : mallasLisas(tr.inst);
      const g = new THREE.Group();
      g.add(pieza);
      g.position.set(...tr.inst.origen);
      if (modo !== 'cubos') pieza.scale.setScalar(tr.inst.escala || 1);
      grupo.add(g);
      torres.set(tr.hueco, g);
    }
    return { version: n.version, grupo, torres };
  }
  // quita una nave vieja de la escena y suelta lo que solo era suyo (las mallas de cubos y su material); lo compartido se queda
  function libera(grupo) {
    raiz.remove(grupo);
    grupo.traverse(o => { if (o.isInstancedMesh) { o.dispose(); o.material.dispose(); } });
  }
  function nave(n) {
    let v = naves.get(n.id);
    if (v && v.version === n.version) return v;
    if (v) libera(v.grupo);
    v = construye(n);
    raiz.add(v.grupo);
    naves.set(n.id, v);
    return v;
  }

  // ---- la cámara: centrada en (cx, cy) del suelo y con `ancho` unidades de mundo de lado a lado
  function encuadra(cam, an, al) {
    const d = 500;
    camara.left = -an / 2; camara.right = an / 2; camara.top = al / 2; camara.bottom = -al / 2;
    camara.position.set(cam.cx, -cam.cy - d * Math.cos(ELEVACION), d * Math.sin(ELEVACION));
    camara.up.set(0, 0, 1);
    camara.lookAt(cam.cx, -cam.cy, 0);
    camara.updateProjectionMatrix();
  }
  // cam = { cx, cy, ancho, alto } en unidades de mundo (alto: lo que cabe en vertical en la pantalla)
  function pinta(banco, cam) {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    render.setPixelRatio(window.devicePixelRatio || 1);
    render.setSize(w, h, false);
    for (const n of banco.naves) {
      const v = nave(n);
      v.grupo.position.set(n.pos.x, n.pos.y, 0);
      v.grupo.rotation.z = n.rumbo * Math.PI / 180;
      for (const tr of n.torres) v.torres.get(tr.hueco).rotation.z = (tr.mira + tr.giro) * Math.PI / 180;
    }
    encuadra(cam, cam.ancho, cam.alto);
    efectos.pinta(banco, render.getPixelRatio() * h / cam.alto);
    escudos.pinta(banco);
    render.render(escena, camara);
  }
  return { pinta };
};
