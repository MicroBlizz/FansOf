// Fans of Armada · adaptador · el banco en THREE.JS: las técnicas «3D sencillo» (las formas de cada pieza, fundidas en una malla de sombreado
// plano con sus aristas en oscuro, tres-funde.js) y «cubos» (las mismas formas pasadas a vóxeles). Cámara ortográfica a la altura de las lonchas: el suelo se aplasta a 0,72
// y la altura a 0,694, así las tres técnicas encuadran igual. El mundo del banco tiene Y hacia abajo: todo cuelga de una raíz espejada.
// «modelo» pinta con el .glb de Yoshi de AR.tresModelos el casco que lo tenga.
// Los efectos los pinta AR.tresEfectos (tres-efectos.js) en la misma escena.
'use strict';
AR.vistaTres = (lienzo, modo, modelos = null) => {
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
  const ARISTA = new THREE.LineBasicMaterial({ color: COL.CONTORNO });
  const FUNDIDO = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 6, specular: 0x202020 });
  const geometria = AR.tresGeometrias.geometria;

  // las formas de unas instancias fundidas en una malla y unas aristas; la geometría se comparte entre naves con el mismo diseño
  const fundidas = new Map();   // clave de diseño -> { malla, aristas }
  function mallaLisa(clave, instancias) {
    if (!fundidas.has(clave)) fundidas.set(clave, AR.tresFunde.funde(instancias, geometria, c => COL.PIEZAS[c] || '#ff00ff'));
    const f = fundidas.get(clave);
    const malla = new THREE.Mesh(f.malla, FUNDIDO);
    malla.add(new THREE.LineSegments(f.aristas, ARISTA));
    return malla;
  }
  // los vóxeles de unas instancias, en una sola malla instanciada (solo los de fuera)
  const CUBO = new THREE.BoxGeometry(PASO_CUBO, PASO_CUBO, PASO_CUBO);
  const voxelizadas = new Map();   // clave de diseño -> { vox, celdas }
  function mallaCubos(clave, instancias) {
    if (!voxelizadas.has(clave)) {
      const v = AR.voxeles.voxeliza(instancias, PASO_CUBO);
      voxelizadas.set(clave, { vox: v, celdas: AR.voxeles.superficie(v) });
    }
    const { vox, celdas } = voxelizadas.get(clave);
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
  // «modelo»: el casco es el .glb de Yoshi (con sus torres ya puestas: las de piezas.js solo giran, sin verse) mientras exista
  const conModelo = n => modo === 'modelo' && Boolean(modelos) && modelos.listo(n.casco.id, n.faccion);
  let verArcos = false;
  // el modelo, en el centro de la caja del casco de piezas y a la escala que lo deja dentro del escudo que la envuelve (ARMADA.banco.escudo)
  function enEscudo(n, modelo) {
    const { min, max } = AR.formas.caja(n.montada.fijas);
    const margen = ARMADA.banco.escudo.margen;
    const semi = [0, 1].map(k => (max[k] - min[k]) / 2 * margen);
    const k = AR.fichasModelo.encaje(semi, modelos.ficha(n.casco.id, n.faccion).largo, modelo.userData.ancho, ARMADA.aspecto.relleno / ARMADA.escudo.radio);
    const centro = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2];
    const g = new THREE.Group();
    g.position.set(centro[0], centro[1], 0);
    g.scale.setScalar(k);
    g.add(modelo);
    return { grupo: g, anclas: AR.fichasModelo.enNave(modelos.ficha(n.casco.id, n.faccion), centro, k) };
  }
  function construye(n) {
    const grupo = new THREE.Group();
    const clave = `${n.casco.id}|${JSON.stringify(n.eleccion)}`;
    const torres = new Map();
    if (conModelo(n)) {
      const { grupo: modelo, anclas } = enEscudo(n, modelos.de(n.casco.id, n.faccion));
      if (verArcos) modelo.add(AR.tresArcos.grupo(n, modelos.ficha(n.casco.id, n.faccion)));   // los arcos, en sus anclajes del modelo
      grupo.add(modelo);
      for (const tr of n.torres) torres.set(tr.hueco, new THREE.Group());
      return { version: n.version, modelo: true, arcos: verArcos, grupo, torres, anclas };
    }
    if (verArcos) grupo.add(AR.tresArcos.grupo(n, null));
    grupo.add(modo === 'cubos' ? mallaCubos(clave, n.montada.fijas) : mallaLisa(clave, n.montada.fijas));
    for (const tr of n.torres) {
      const sola = [{ ...local(tr.inst), escala: tr.inst.escala }];
      const claveTorre = `${tr.pieza}|${tr.inst.escala}|${tr.inst.orient}`;
      const pieza = modo === 'cubos' ? mallaCubos(claveTorre, sola) : mallaLisa(claveTorre, sola);
      const g = new THREE.Group();
      g.add(pieza);
      g.position.set(...tr.inst.origen);
      grupo.add(g);
      torres.set(tr.hueco, g);
    }
    return { version: n.version, modelo: false, arcos: verArcos, grupo, torres };
  }
  // quita una nave vieja de la escena y suelta lo que solo era suyo (las mallas de cubos y su material); lo compartido se queda
  function libera(grupo) {
    raiz.remove(grupo);
    grupo.traverse(o => { if (o.isInstancedMesh) { o.dispose(); o.material.dispose(); } });
  }
  function nave(n) {
    let v = naves.get(n.id);
    if (v && v.version === n.version && v.modelo === conModelo(n) && v.arcos === verArcos) return v;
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
  // enseña u oculta los anclajes (arcos de las torres y sitios de los módulos); las naves se rehacen en el siguiente fotograma
  const arcos = si => { verArcos = si; };
  // dónde caen, en la nave, las toberas y las torres del modelo con que se pinta `n` (null si va con piezas o aún no se ha pintado)
  const anclas = n => { const v = naves.get(n.id); return (v && v.anclas) || null; };
  return { pinta, arcos, anclas };
};
