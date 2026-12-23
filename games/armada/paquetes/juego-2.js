// Fans Of · paquete games/armada/paquetes/juego-2.js (construir, ADR 276): 21 archivos; la tabla de líneas va en games/armada/paquetes/juego-2.js.lineas.json
// Fans of Armada · dominio · FICHAS DE LOS MODELOS 3D de Yoshi: qué .glb lleva cada casco (y, cuando los haya, cada casco de una facción:
// clave «casco-facción»), con qué largo de proa a popa se pone y sus ANCLAJES: dónde va cada torre, módulo o defensa puntual sobre ese
// modelo y hacia dónde dispara. Las posiciones son de nave (x a proa, y a estribor, z arriba, quilla en z = 0) y salen de mirar el modelo
// desde arriba y de lado con una rejilla. `montaje` (0 = proa, 180 = popa) y `arco` (medio arco, en grados) son los mismos que las torres
// del juguete (ARMADA.cascos[..].torres), para que el juguete pueda leer `pos` sin cambiar nada más.
'use strict';
AR.fichasModelo = (() => {
  // el acorazado base (Yoshi, run 4943: el de antes con una cuarta torre, el lanzador de proa D, ADR 336), rebajado a 2 500 caras y con
  // `giro` 136: sus anclajes son los del acorazado de antes llevados a su cubierta, y D, el lanzador
  const ANCLAJES_ACORAZADO = [
    { id: 'A', tipo: 'torre', pos: [13.5, -2.4, 21.5], montaje: 0, arco: 135 },
    { id: 'B', tipo: 'torre', pos: [12.5, 5.2, 17.5], montaje: 0, arco: 135 },
    { id: 'C', tipo: 'torre', pos: [1.5, 0.1, 18.5], montaje: 180, arco: 150 },
    { id: 'D', tipo: 'torre', pos: [19, 0.6, 23.8], montaje: 180, arco: 180 },
    { id: 'm1e', tipo: 'modulo', pos: [2, 9.2, 6.4], orient: 'estribor' },
    { id: 'm1b', tipo: 'modulo', pos: [2, -9.3, 6.4], orient: 'babor' },
    { id: 'm2e', tipo: 'modulo', pos: [-14, 8.2, 12.9], orient: 'estribor' },
    { id: 'm2b', tipo: 'modulo', pos: [-14, -8.6, 12.9], orient: 'babor' },
    { id: 'n1', tipo: 'modulo', pos: [23, 0.9, 21.6], orient: 'arriba' },
    { id: 'd1', tipo: 'defensa', pos: [7.7, -5.8, 20.2], orient: 'arriba' },
    { id: 'd2', tipo: 'defensa', pos: [6.9, 6.3, 13.4], orient: 'arriba' },
  ];
  // los acorazados de cada facción (Yoshi, runs 4897-4905, rebajados a 2 500 caras): Trellis los deja con la proa hacia donde quiera, así
  // que `giro` (grados sobre el eje vertical del .glb) la vuelve a +Z. `pos`: dónde cae cada anclaje del acorazado base en ese modelo (la
  // misma x; la y a la misma altura relativa de su ancho; la z sobre su cubierta, y los módulos de costado en su borde). Salen de medir
  // cada modelo en Blender y se afinan a ojo con el botón ARCOS
  const FACCIONES = {
    animales: { giro: 180, pos: {
      A: [13.5, -12.6, 17.1], B: [12.5, 19.4, 17.1], C: [1.5, 0.6, 32.7],
      m1e: [2, 32.3, 15.3], m1b: [2, -32.4, 15.3], m2e: [-14, 11.9, 15.1], m2b: [-14, -12.2, 15.1],
      n1: [23, 0.4, 17.1], d1: [7.7, -22.9, 17.5], d2: [6.9, 24, 16.3],
    } },
    nomuertos: { giro: 0, pos: {
      A: [13.5, -4.6, 20.6], B: [12.5, 7.3, 12.1], C: [1.5, 0.3, 31.2],
      m1e: [2, 18.4, 19.7], m1b: [2, -18.7, 19.7], m2e: [-14, 21.6, 15.8], m2b: [-14, -21.6, 15.8],
      n1: [23, 0.5, 20.6], d1: [7.7, -8.7, 14], d2: [6.9, 8.9, 15.6],
    } },
    streamers: { giro: 90, pos: {
      A: [13.5, -4.6, 19.2], B: [12.5, 7.4, 15.7], C: [1.5, 0.5, 27.5],
      m1e: [2, 22.4, 18], m1b: [2, -22.5, 18], m2e: [-14, 19.9, 17.4], m2b: [-14, -19.6, 17.4],
      n1: [23, 0.6, 16.5], d1: [7.7, -14.3, 19.2], d2: [6.9, 15.7, 19.2],
    } },
    heroes: { giro: 0, pos: {
      A: [13.5, -5.7, 26.6], B: [12.5, 14.9, 26.6], C: [1.5, 0.5, 42.5],
      m1e: [2, 25.3, 24.1], m1b: [2, -25.4, 24.1], m2e: [-14, 25.5, 23.6], m2b: [-14, -25.5, 23.6],
      n1: [23, 0.1, 26.6], d1: [7.7, -17, 23.6], d2: [6.9, 18.2, 24.1],
    } },
    ciber: { giro: -47, pos: {
      A: [13.5, -3.3, 15.7], B: [12.5, 9.7, 14.5], C: [1.5, -0.6, 33.1],
      m1e: [2, 12.5, 21.4], m1b: [2, -14.1, 21.4], m2e: [-14, 12.7, 16], m2b: [-14, -11.3, 16],
      n1: [23, -0.4, 14.7], d1: [7.7, -9.7, 15.6], d2: [6.9, 10.7, 22.6],
    } },
    memes: { giro: 180, pos: {
      A: [13.5, -4.8, 19.4], B: [12.5, 7.6, 20.7], C: [1.5, 0.7, 34.2],
      m1e: [2, 29.3, 18.1], m1b: [2, -29, 18.1], m2e: [-14, 23.7, 11], m2b: [-14, -22.9, 11],
      n1: [23, 0.9, 18.6], d1: [7.7, -15.6, 18.6], d2: [6.9, 16.8, 20.8],
    } },
    gamer: { giro: 180, pos: {
      A: [13.5, -13, 13.4], B: [12.5, 20.9, 17], C: [1.5, 0.7, 35.7],
      m1e: [2, 34.8, 15.3], m1b: [2, -34.9, 15.3], m2e: [-14, 12.8, 16.5], m2b: [-14, -13.3, 16.5],
      n1: [23, 0.4, 15.8], d1: [7.7, -24, 16.1], d2: [6.9, 25.7, 17.2],
    } },
    olvidados: { giro: -46, pos: {
      A: [13.5, -4.1, 16.3], B: [12.5, 6.4, 13.9], C: [1.5, 0.3, 27.1],
      m1e: [2, 12, 18.1], m1b: [2, -11.9, 18.1], m2e: [-14, 12.4, 14], m2b: [-14, -12.4, 14],
      n1: [23, 0, 13.2], d1: [7.7, -8.1, 14.9], d2: [6.9, 8.9, 15.4],
    } },
    pop: { giro: 180, pos: {
      A: [13.5, -4.3, 18.5], B: [12.5, 6.8, 16.4], C: [1.5, 0.4, 29.5],
      m1e: [2, 23.1, 19.2], m1b: [2, -23.1, 19.2], m2e: [-14, 21.1, 10.9], m2b: [-14, -21.6, 10.9],
      n1: [23, 0.5, 4.9], d1: [7.7, -14, 18.5], d2: [6.9, 14.7, 18.5],
    } },
  };
  // las fragatas de cada facción (Yoshi, runs 4915-4923, rebajadas a 2 500 caras). Sus anclajes se pensaron sobre la de ciber, que es
  // también la fragata sin facción: A, la torre de proa; B, la de popa; M, el lanzador de costado; m1e/m1b, módulos de borde; d1, la
  // defensa. En las demás, cada anclaje cae a la misma x y a la misma altura relativa de su ancho, sobre su cubierta (como los acorazados)
  const ANCLAJES_FRAGATA = [
    { id: 'A', tipo: 'torre', montaje: 0, arco: 135 },
    { id: 'B', tipo: 'torre', montaje: 180, arco: 135 },
    { id: 'M', tipo: 'torre', montaje: 0, arco: 180 },
    { id: 'm1e', tipo: 'modulo', orient: 'estribor' },
    { id: 'm1b', tipo: 'modulo', orient: 'babor' },
    { id: 'd1', tipo: 'defensa', orient: 'arriba' },
  ];
  const FRAGATAS = {
    animales: { giro: 180, pos: { A: [16, -0.1, 17.3], B: [-14, -0.1, 17.3], M: [2, 13.7, 13.1], m1e: [-4, 30.4, 12.2], m1b: [-4, -30.3, 12.2], d1: [6, -13.7, 13] } },
    nomuertos: { giro: 0, pos: { A: [16, 0.2, 20.6], B: [-14, 0, 17.1], M: [2, 14.7, 17.9], m1e: [-4, 32.7, 17.9], m1b: [-4, -32.7, 17.9], d1: [6, -14.5, 17.9] } },
    streamers: { giro: 0, pos: { A: [16, -0.2, 15.5], B: [-14, 0, 25.2], M: [2, 13.2, 15.2], m1e: [-4, 30.4, 15], m1b: [-4, -30.3, 15], d1: [6, -12.8, 11.3] } },
    heroes: { giro: 0, pos: { A: [16, 0, 24], B: [-14, 0.2, 40.7], M: [2, 14.8, 17.3], m1e: [-4, 34.1, 16.5], m1b: [-4, -34.1, 16.5], d1: [6, -7.6, 21.6] } },
    ciber: { giro: 0, pos: { A: [16, 0.1, 16.2], B: [-14, -0.1, 18.9], M: [2, 14.2, 10.1], m1e: [-4, 29.8, 17.9], m1b: [-4, -29.8, 17.9], d1: [6, -14, 12.9] } },
    memes: { giro: 0, pos: { A: [16, -0.1, 19.5], B: [-14, -0.1, 19.5], M: [2, 14.1, 16.9], m1e: [-4, 32.3, 16.4], m1b: [-4, -32.1, 16.4], d1: [6, -14.7, 16.2] } },
    gamer: { giro: 0, pos: { A: [16, -0.4, 13.5], B: [-14, -0.2, 13.8], M: [2, 12.9, 12.1], m1e: [-4, 28.6, 8], m1b: [-4, -28.6, 8], d1: [6, -12.7, 13.8] } },
    olvidados: { giro: 0, pos: { A: [16, 0, 19.9], B: [-14, 0.2, 19.9], M: [2, 12.6, 16.1], m1e: [-4, 27.9, 21.1], m1b: [-4, -27.8, 21.1], d1: [6, -12.6, 16.2] } },
    pop: { giro: 0, pos: { A: [16, -0.1, 17.3], B: [-14, -0.1, 31.3], M: [2, 11.9, 12.7], m1e: [-4, 26.4, 20], m1b: [-4, -26.5, 20], d1: [6, -11.8, 11.3] } },
  };
  // las corbetas de cada facción (Yoshi, runs 4934-4942), igual que las fragatas: anclajes pensados sobre la de ciber, que es también la
  // corbeta sin facción (A, la torre de proa; G, la de en medio; m1e/m1b, módulos de borde; d1, la defensa)
  const ANCLAJES_CORBETA = [
    { id: 'A', tipo: 'torre', montaje: 0, arco: 135 },
    { id: 'G', tipo: 'torre', montaje: 0, arco: 180 },
    { id: 'm1e', tipo: 'modulo', orient: 'estribor' },
    { id: 'm1b', tipo: 'modulo', orient: 'babor' },
    { id: 'd1', tipo: 'defensa', orient: 'arriba' },
  ];
  const CORBETAS = {
    animales: { giro: -90, pos: { A: [14, 0, 17.2], G: [-4, 0, 20.5], m1e: [-8, 33.2, 14.1], m1b: [-8, -33.2, 14.1], d1: [5, 6.1, 15.7] } },
    nomuertos: { giro: 0, pos: { A: [14, -0.2, 15], G: [-4, -0.2, 17.4], m1e: [-8, 31.1, 8.1], m1b: [-8, -31.1, 8.1], d1: [5, 5.2, 13] } },
    streamers: { giro: 0, pos: { A: [14, 0.3, 17.9], G: [-4, 0, 21.9], m1e: [-8, 34.1, 12.3], m1b: [-8, -34.1, 12.3], d1: [5, 13.5, 13.5] } },
    heroes: { giro: -90, pos: { A: [14, 0.1, 16.5], G: [-4, -0.1, 17.6], m1e: [-8, 29.8, 8.8], m1b: [-8, -29.7, 8.8], d1: [5, 12.3, 16.3] } },
    ciber: { giro: 180, pos: { A: [14, -0.6, 16], G: [-4, 0, 16.3], m1e: [-8, 27.9, 12.1], m1b: [-8, -27.8, 12.1], d1: [5, 11.4, 13.5] } },
    memes: { giro: 0, pos: { A: [14, 0, 21.9], G: [-4, -0.1, 17.7], m1e: [-8, 30.8, 14.1], m1b: [-8, -30.9, 14.1], d1: [5, 12.9, 18.6] } },
    gamer: { giro: 0, pos: { A: [14, 0, 12.1], G: [-4, 0, 16.8], m1e: [-8, 31.4, 9.4], m1b: [-8, -31.4, 9.4], d1: [5, 7.6, 12.3] } },
    olvidados: { giro: 0, pos: { A: [14, -0.3, 16], G: [-4, 0.2, 18.5], m1e: [-8, 26, 10], m1b: [-8, -26, 10], d1: [5, 5.4, 14.3] } },
    pop: { giro: 0, pos: { A: [14, 0.1, 16.9], G: [-4, -0.1, 13.9], m1e: [-8, 26.5, 9.8], m1b: [-8, -26.5, 9.8], d1: [5, 6.9, 15.1] } },
  };
  // las TOBERAS de cada modelo, para que la propulsión salga de su sitio (Arkioner, 7-12-2026: motores y armas como piezas con su sitio).
  // El acorazado base y la corbeta de ciber (la corbeta sin facción), mirados de popa con una rejilla: sus toberas principales y unos
  // impulsores de giro a proa y a popa (`dir`: hacia dónde soplan). Los modelos de facción, de momento, una sola tobera en el centro de
  // su popa (buscarlas una a una no compensa: se rehacen con motores sueltos cuando lleguen los cascos limpios)
  const auxiliares = (proa, popa, z) => [
    { pos: [proa[0], -proa[1], z], dir: [0, -1, 0] }, { pos: [proa[0], proa[1], z], dir: [0, 1, 0] },
    { pos: [popa[0], -popa[1], z], dir: [0, -1, 0] }, { pos: [popa[0], popa[1], z], dir: [0, 1, 0] },
  ];
  const MOTORES_ACORAZADO = {
    principal: [{ pos: [-26, 3.6, 18], r: 2.7 }, { pos: [-26, -3.4, 18], r: 2.7 }],
    auxiliares: auxiliares([24, 4], [-20, 8], 10),
  };
  const MOTORES_CORBETA = {
    principal: [{ pos: [-31, -0.5, 11], r: 4.5 }, { pos: [-28, 21.5, 12], r: 1.5 }, { pos: [-28, -21.5, 12], r: 1.5 }],
    auxiliares: auxiliares([18, 10], [-24, 24], 12),
  };
  const MOTORES_POPA = { principal: [{ pos: [-33, 0, 12], r: 3 }], auxiliares: [] };
  const fichas = { acorazado: { archivo: 'modelos/acorazado.glb', largo: 70, giro: 136, anclajes: ANCLAJES_ACORAZADO, motores: MOTORES_ACORAZADO } };
  // los acorazados de facción aún no tienen la cuarta torre en su modelo: su D cae en el hueco de módulo m2b, donde iba antes el torpedo
  const HUECO = { D: 'm2b' };
  const porFaccion = (casco, base, faccion, f) => {
    const pos = a => [...(f.pos[a.id] || f.pos[HUECO[a.id]])];
    fichas[`${casco}-${faccion}`] = { archivo: `modelos/${casco}-${faccion}.glb`, largo: 70, giro: f.giro, anclajes: base.map(a => ({ ...a, pos: pos(a) })),
      motores: MOTORES_POPA };
  };
  for (const [faccion, f] of Object.entries(FACCIONES)) porFaccion('acorazado', ANCLAJES_ACORAZADO, faccion, f);
  for (const [faccion, f] of Object.entries(FRAGATAS)) porFaccion('fragata', ANCLAJES_FRAGATA, faccion, f);
  for (const [faccion, f] of Object.entries(CORBETAS)) porFaccion('corbeta', ANCLAJES_CORBETA, faccion, f);
  fichas['corbeta-ciber'].motores = MOTORES_CORBETA;
  for (const casco of ['fragata', 'corbeta']) {
    const ciber = fichas[`${casco}-ciber`];
    fichas[casco] = { ...ciber, anclajes: ciber.anclajes.map(a => ({ ...a, pos: [...a.pos] })) };
  }
  return { fichas };
})();
Object.assign(AR.fichasModelo, {
  // la ficha de un casco de una facción, o la del casco si esa facción no tiene la suya; null si no hay modelo
  de(casco, faccion) {
    const f = AR.fichasModelo.fichas;
    return (faccion && f[`${casco}-${faccion}`]) || f[casco] || null;
  },
  // cuánto se escala un modelo (largo y ancho vistos desde arriba) para que, del centro a la esquina, llegue a `relleno` de un escudo
  // elíptico de semiejes `semi` ([a proa, a estribor]): con relleno < 1 el casco queda siempre dentro de su escudo
  encaje: (semi, largo, ancho, relleno) => relleno / Math.hypot(largo / 2 / semi[0], ancho / 2 / semi[1]),
  // las toberas y las torres de una ficha llevadas a la nave de piezas, con el modelo centrado en `centro` ([x, y]) y escalado por `k`:
  // { motores: { principal: [{ c, r }], auxiliares: [{ c, dir }] }, torres: { id: [x, y, z] } }, como los motores de AR.piezas
  enNave(ficha, centro, k) {
    const aNave = p => [centro[0] + p[0] * k, centro[1] + p[1] * k, p[2] * k];
    const m = ficha.motores || { principal: [], auxiliares: [] };
    return {
      motores: { principal: m.principal.map(t => ({ c: aNave(t.pos), r: t.r * k })), auxiliares: m.auxiliares.map(t => ({ c: aNave(t.pos), dir: [...t.dir] })) },
      torres: Object.fromEntries(ficha.anclajes.filter(a => a.tipo === 'torre').map(a => [a.id, aNave(a.pos)])),
    };
  },
  // las torres de una ficha con el formato del juguete: { montaje, arco, pos } (el arma la pone el juguete)
  torresDelJuguete: ficha => ficha.anclajes.filter(a => a.tipo === 'torre').map(a => ({ montaje: a.montaje, arco: a.arco, pos: [...a.pos] })),
  // los errores de una ficha: ids repetidos, arcos fuera de 0..180, anclajes fuera del largo o de lado sin orientación
  errores(ficha) {
    const vistos = new Set(), errores = [];
    for (const a of ficha.anclajes) {
      if (vistos.has(a.id)) errores.push(`${a.id}: repetido`);
      vistos.add(a.id);
      if (a.tipo === 'torre' && !(a.arco > 0 && a.arco <= 180)) errores.push(`${a.id}: arco`);
      if (Math.abs(a.pos[0]) > ficha.largo / 2) errores.push(`${a.id}: fuera del largo`);
      if (a.tipo !== 'torre' && !['arriba', 'estribor', 'babor'].includes(a.orient)) errores.push(`${a.id}: orientación`);
    }
    if (!Number.isFinite(ficha.giro)) errores.push('giro');
    return errores;
  },
});

;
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

;
// Fans of Armada · adaptador · MODELOS EN EL MAPA: pinta en un lienzo WebGL los cascos que tienen modelo 3D de Yoshi (AR.fichasModelo,
// cargados con AR.tresModelos), vistos desde arriba con la misma escala que el mapa. Va en capas, una encima de otra y del mismo tamaño:
// el fondo (2D, se repinta solo cuando se mueve la cámara), los modelos (este lienzo) y el lienzo del juguete, transparente, donde AR.pintar sigue dibujando lo
// demás (escudos, torres, barras, órdenes, proyectiles); el casco plano solo lo salta en las naves que salen aquí. Copiar el lienzo 3D al
// 2D cada cuadro obligaba a leerlo de la GPU (50 ms por cuadro en la CPU de un móvil de gama media). Sin WebGL (o con ?vista=plano) no
// se crea y el juguete se ve como siempre.
'use strict';
AR.modelosMapa = (() => {
  const RAD = Math.PI / 180;
  // la facción de cada nave para elegir su modelo: la que traiga su foto (la de su pieza en el laboratorio; null, la del casco) o, si no,
  // la del bando, y en una lista se reparte por orden entre las naves de ese bando
  function faccion(aspecto, n, indice) {
    if (n.faccion !== undefined) return n.faccion;
    const f = aspecto[n.bando];
    return Array.isArray(f) ? f[indice % f.length] : f || null;
  }
  // dónde y cómo va el modelo de una nave en el mundo 3D: el mapa tiene la y hacia abajo y el mundo hacia arriba, así que la y cambia de
  // signo, el rumbo gira al revés y el modelo se refleja en su eje y (estribor queda a la derecha de la proa, como en el mapa)
  // `ajuste` agranda o encoge el modelo sobre el largo de la nave
  function colocacion(n, largoModelo, ajuste = 1) {
    return { x: n.x, y: -n.y, giro: -n.orientacion * RAD, escala: n.largo / largoModelo * ajuste };
  }
  // cuánto se escala un modelo (largo y ancho en sus unidades) para que su caja vista desde arriba llegue, del centro a la esquina, a
  // `relleno` × el largo de la nave: así el tamaño sale de la clase (un modelo ancho no parece mayor que uno largo de la misma clase) y,
  // con `relleno` menor que el radio del escudo, el casco siempre queda dentro de su escudo
  const ajuste = (largo, ancho, relleno) => 2 * relleno * largo / Math.hypot(largo, ancho);

  // las torres de una ficha en fracción del largo de la nave, por anclaje (como `pos` en ARMADA.cascos: x a proa, y a estribor), con el
  // modelo escalado por `k`
  const anclajes = (ficha, k = 1) => Object.fromEntries(ficha.anclajes.map(a => [a.id, [a.pos[0] / ficha.largo * k, a.pos[1] / ficha.largo * k]]));

  function capa(mapa, delante) {
    const l = document.createElement('canvas');
    l.width = mapa.ancho;
    l.height = mapa.alto;
    l.className = 'ar-capa';
    delante.parentNode.insertBefore(l, delante);
    return l;
  }
  // mapa = { ancho, alto }; aspecto = ARMADA.aspecto; lienzo = el del juguete (las capas van debajo de él, en un contenedor .ar-capas);
  // alCargar: avisa cuando llega un modelo (para volver a pintar). null si no hay WebGL
  function crea(mapa, aspecto, lienzo, alCargar) {
    const prueba = document.createElement('canvas');
    if (!prueba.getContext('webgl')) return null;   // sin WebGL: el juguete sigue con el dibujo plano
    const capas = document.createElement('div');
    capas.className = 'ar-capas';
    lienzo.parentNode.insertBefore(capas, lienzo);
    capas.appendChild(lienzo);
    const fondo = capa(mapa, lienzo).getContext('2d');
    let encuadrado = null;   // la clave del encuadre con que se pintó el fondo: solo se repinta si la cámara se mueve
    const render = new THREE.WebGLRenderer({ canvas: capa(mapa, lienzo), alpha: true, antialias: true });
    render.setClearColor(0x000000, 0);
    const escena = new THREE.Scene();
    escena.add(new THREE.HemisphereLight(0xe4ecff, 0x2a3242, 0.7));
    const sol = new THREE.DirectionalLight(0xffffff, 0.8);
    sol.position.set(-0.4, 0.5, 1);
    escena.add(sol);
    const camara = new THREE.OrthographicCamera(0, mapa.ancho, 0, -mapa.alto, -500, 500);
    camara.position.set(0, 0, 200);
    const modelos = AR.tresModelos(alCargar);
    const puestas = new Map();   // id de nave -> { archivo, grupo }

    function pon(n, ficha) {
      let p = puestas.get(n.id);
      if (!p || p.archivo !== ficha.archivo) {
        if (p) escena.remove(p.grupo);
        const grupo = new THREE.Group();
        const espejo = new THREE.Group();
        espejo.scale.set(1, -1, 1);
        const modelo = modelos.de(n.casco, n.faccion);
        espejo.add(modelo);
        grupo.add(espejo);
        escena.add(grupo);
        p = { archivo: ficha.archivo, grupo, ajuste: ajuste(ficha.largo, modelo.userData.ancho, aspecto.relleno) };
        puestas.set(n.id, p);
      }
      const k = colocacion(n, ficha.largo, p.ajuste);
      p.grupo.position.set(k.x, k.y, 0);
      p.grupo.rotation.z = k.giro;
      p.grupo.scale.setScalar(k.escala);
      p.grupo.visible = true;
      return p.ajuste;
    }
    // el fondo y la cámara ortográfica con el encuadre de AR.camara ({ matriz, ventana }; sin él, el mapa entero)
    function encuadra(encuadre) {
      const clave = encuadre ? encuadre.matriz.join() : '';
      if (clave === encuadrado) return;
      encuadrado = clave;
      fondo.setTransform(...(encuadre ? encuadre.matriz : [1, 0, 0, 1, 0, 0]));
      AR.pintar.fondo(fondo, mapa);
      const w = encuadre ? encuadre.ventana : { izq: 0, der: mapa.ancho, arriba: 0, abajo: mapa.alto };
      Object.assign(camara, { left: w.izq, right: w.der, top: -w.arriba, bottom: -w.abajo });
      camara.updateProjectionMatrix();
    }
    // naves: las fotos de AR.pintar ({ id, bando, casco, x, y, orientacion, largo, viva }); encuadre: el de la cámara. Devuelve las pintadas con modelo: id ->
    // { anclajes, ajuste } (sus torres en el modelo y su escala sobre el largo, para que AR.pintar ponga ahí los puntos y el contorno)
    function dibuja(naves, encuadre) {
      encuadra(encuadre);
      const cuenta = {};
      const pintadas = new Map();
      for (const p of puestas.values()) p.grupo.visible = false;   // la que no salga ahora (hundida) no se ve
      for (const n of naves) {
        const indice = cuenta[n.bando] = (cuenta[n.bando] ?? -1) + 1;
        const conFaccion = { ...n, faccion: faccion(aspecto, n, indice) };
        if (!n.viva || !modelos.listo(n.casco, conFaccion.faccion)) continue;
        const ficha = modelos.ficha(n.casco, conFaccion.faccion);
        const k = pon(conFaccion, ficha);
        pintadas.set(n.id, { anclajes: anclajes(ficha, k), ajuste: k });
      }
      render.render(escena, camara);
      return pintadas;
    }
    return { dibuja };
  }
  return { crea, colocacion, faccion, anclajes, ajuste };
})();

;
// Fans of Armada · adaptadores · ENCAJE: que el juego quepa en la pantalla (ADR 357). El lienzo ya se estira a la caja 16:9 (#stage);
// la capa de la interfaz (#ar-ui) se dibuja a un alto lógico de al menos ALTO píxeles (540) y se encoge entera a la caja, así que en un móvil
// tumbado todo queda dentro, en la misma proporción que en el ordenador. En un móvil de pie sale el aviso de girarlo (la pieza común
// HORIZONTAL de core, ADR 133) y el primer toque pone la pantalla completa fijada en horizontal.
//   AR.encaje.monta({ caja, capa, aviso, tactil })  →  nada; escucha los cambios de tamaño y de giro
//   AR.encaje.escala(ancho, alto)  →  { s, ancho, alto }: la escala de la capa y su tamaño lógico (sin DOM, para las pruebas)
'use strict';
AR.encaje = (() => {
  const ALTO = 540;   // el alto lógico mínimo de la interfaz: por debajo, se encoge entera
  function escala(ancho, alto) {
    const s = Math.min(1, alto / ALTO);
    return { s, ancho: ancho / s, alto: alto / s };
  }
  function ajusta(caja, capa) {
    const r = caja.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const e = escala(r.width, r.height);
    capa.style.setProperty('--ar-s', String(e.s));
    capa.style.setProperty('--ar-w', `${e.ancho}px`);
    capa.style.setProperty('--ar-h', `${e.alto}px`);
  }
  function monta({ caja, capa, aviso, tactil }) {
    const rehaz = () => ajusta(caja, capa);
    rehaz();
    window.addEventListener('resize', rehaz);
    window.addEventListener('orientationchange', () => setTimeout(rehaz, 200));
    if (typeof ResizeObserver === 'function') new ResizeObserver(rehaz).observe(caja);
    // el aviso de girar, con sus frases de ahora (dependen del idioma y de si se puede fijar el giro): al montar y a cada cambio de tamaño
    const avisa = () => {
      if (!aviso) return;
      const [a, b] = HORIZONTAL.lineas();
      aviso.replaceChildren(Object.assign(document.createElement('b'), { textContent: a }), Object.assign(document.createElement('span'), { textContent: b }));
    };
    avisa();
    window.addEventListener('resize', avisa);
    // en el móvil, el primer toque pone la pantalla completa y la fija tumbada (solo se puede dentro de un gesto del jugador); si después
    // el jugador sale de ella, no se le vuelve a meter, salvo con el móvil de pie (el aviso pide tocar para jugar en horizontal)
    let pedida = false;
    if (tactil) {
      window.addEventListener('pointerup', () => {
        if (HORIZONTAL.enCompleta() || (pedida && !HORIZONTAL.deCanto())) return;
        pedida = true;
        HORIZONTAL.fijar({ siempre: true });
      });
    }
  }
  return Object.freeze({ ALTO, escala, monta });
})();

;
// Fans of Armada · adaptador · CÁMARA: qué trozo del mapa se ve y a cuánto aumento (ADR del zoom, tarea 728). Es pura: cuentas con
// números, sin DOM ni reloj. Una vista es { x, y, z }: la esquina de arriba a la izquierda del trozo visto, en unidades del mapa, y el
// aumento (1 = el mapa entero, que es lo que ocupa el lienzo). Los puntos «del lienzo» van en píxeles del lienzo (0..mapa.ancho), ya sin
// el estirado del CSS. `lim` = { minimo, maximo } (ARMADA.camara; sin minimo, 1). Toda vista que sale de aquí está encajada: aumento entre
// minimo y maximo y, acercada, sin enseñar nada fuera del mapa. Alejada por debajo de 1 (tarea 743) se ve un marco alrededor del mapa, y
// el mapa se puede mover dentro de él hasta tocar el borde del lienzo: así lo pegado al borde sale de debajo de la interfaz
'use strict';
AR.camara = (() => {
  const limita = (v, min, max) => Math.min(max, Math.max(min, v));
  const minimo = lim => (lim && lim.minimo) || 1;
  // de dónde a dónde puede ir la esquina en un eje: con el trozo visto más pequeño que el mapa, dentro de él; más grande, el mapa dentro
  // del trozo visto
  function eje(v, largo, z) {
    const sobra = largo - largo / z;
    return limita(v, Math.min(0, sobra), Math.max(0, sobra));
  }
  // la vista dentro de las reglas
  function encaja(v, mapa, lim) {
    const z = limita(v.z, minimo(lim), lim.maximo);
    return { x: eje(v.x, mapa.ancho, z), y: eje(v.y, mapa.alto, z), z };
  }
  // el mapa entero, sin aumento (la de antes de montar la cámara)
  const entera = () => ({ x: 0, y: 0, z: 1 });
  // todo: lo más alejado, con el mapa en medio del marco (VER TODO y el principio de cada combate)
  function todo(mapa, lim) {
    const z = minimo(lim);
    return { x: (mapa.ancho - mapa.ancho / z) / 2, y: (mapa.alto - mapa.alto / z) / 2, z };
  }
  // con aumento z y el punto p del mapa en medio del lienzo (ACERCAR del inspector del laboratorio, tarea 903), encajada
  const centra = (p, z, mapa, lim) => encaja({ x: p.x - mapa.ancho / (2 * z), y: p.y - mapa.alto / (2 * z), z }, mapa, lim);
  // si la vista no es la de todo: acercada o movida (más de un 1 % de aumento o de un píxel del lienzo)
  function acercada(v, mapa, lim) {
    const t = todo(mapa, lim);
    return v.z > t.z * 1.01 || Math.hypot(v.x - t.x, v.y - t.y) * v.z > 1;
  }
  // el punto del mapa que cae en un punto del lienzo
  const aMapa = (v, p) => ({ x: v.x + p.x / v.z, y: v.y + p.y / v.z });
  // acercar (factor > 1) o alejar (< 1) sin que se mueva lo que hay bajo el punto `p` del lienzo (la rueda del ratón, hacia el puntero)
  function acerca(v, factor, p, mapa, lim) {
    return pellizco(v, { centro: p, largo: 1 }, { centro: p, largo: factor }, mapa, lim);
  }
  // arrastrar la vista: lo que había en un punto del lienzo pasa a estar `d` píxeles más allá
  const mueve = (v, d, mapa, lim) => encaja({ x: v.x - d.x / v.z, y: v.y - d.y / v.z, z: v.z }, mapa, lim);
  // dos dedos: { centro, largo } de antes y de ahora (su punto medio en el lienzo y la distancia entre ellos). El aumento cambia lo que
  // cambia la distancia y lo que estaba bajo el centro de antes queda bajo el de ahora (pellizcar y mover a la vez)
  function pellizco(v, antes, ahora, mapa, lim) {
    const m = aMapa(v, antes.centro);
    const z = limita(v.z * (antes.largo > 0 ? ahora.largo / antes.largo : 1), minimo(lim), lim.maximo);
    return encaja({ x: m.x - ahora.centro.x / z, y: m.y - ahora.centro.y / z, z }, mapa, lim);
  }
  // { centro, largo } de dos puntos del lienzo
  const dedos = (a, b) => ({ centro: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, largo: Math.hypot(a.x - b.x, a.y - b.y) });
  // la matriz del lienzo 2D (setTransform) que pinta el mapa con esta vista
  const matriz = v => [v.z, 0, 0, v.z, -v.x * v.z, -v.y * v.z];
  // el trozo de mapa visto: sus bordes en unidades del mapa (para la cámara ortográfica de los modelos 3D); alejada, más allá del mapa
  const ventana = (v, mapa) => ({ izq: v.x, der: v.x + mapa.ancho / v.z, arriba: v.y, abajo: v.y + mapa.alto / v.z });
  return Object.freeze({ entera, todo, encaja, centra, aMapa, acerca, mueve, pellizco, dedos, matriz, ventana, acercada });
})();

;
// Fans of Armada · adaptador · ZOOM: los gestos sobre el mapa (tarea 728). Reparte lo que pasa en el lienzo entre el juego y la cámara
// (AR.camara): la rueda acerca hacia el puntero; dos dedos pellizcan y mueven a la vez; los botones derecho y central del ratón, y
// cualquier arrastre fuera de la planificación, mueven la vista; un dedo o el botón izquierdo, mientras se planifica, juegan (pulsar y
// arrastrar la orden, en puntos del mapa ya con la cámara deshecha). Un dedo no juega hasta que se levanta o se mueve un poco: si antes
// llega el segundo, es un pellizco y no deja ninguna orden. Con la vista acercada o movida sale el botón VER TODO, que vuelve a verlo
// todo: el mapa entero con un marco alrededor (AR.camara.todo, tarea 743).
// Fuera del combate (sin mapa que ver) la cámara no se mueve.
//   AR.zoom.monta({ lienzo, ui, mapa, cfg, mano, alCambiar })  →  { vista(), entera(), centra(punto, aumento) }
//     mano = { combate() (si hay mapa que mirar), planifica() (si un dedo juega), pulsa(p), arrastra(p), suelta() };
//     alCambiar(): la cámara se ha movido, hay que repintar
'use strict';
AR.zoom = (() => {
  const TEMBLOR = 8;    // píxeles del lienzo que puede moverse un dedo sin dejar de esperar al segundo
  const LINEA = 16;     // píxeles por línea, para las ruedas que cuentan en líneas (deltaMode 1); las de páginas (2), el alto del lienzo

  function monta({ lienzo, ui, mapa, cfg, mano, alCambiar }) {
    const C = AR.camara;
    let vista = C.todo(mapa, cfg);
    const punteros = new Map();   // id del puntero -> su punto en el lienzo
    let modo = null;              // 'juego' | 'espera' | 'mueve' | 'dedos' | 'quieto' (queda un dedo de un pellizco) | null
    let espera = null;            // dónde se apoyó el dedo que espera
    let dedos = null;             // { centro, largo } de los dos dedos en el último movimiento

    const verTodo = document.createElement('button');
    verTodo.type = 'button';
    verTodo.className = 'ar-boton ar-secundario ar-vertodo';
    verTodo.textContent = tr(AR.TEXTOS.verTodo);
    verTodo.hidden = true;
    verTodo.addEventListener('click', () => pon(C.todo(mapa, cfg)));
    ui.append(verTodo);

    function pon(v) {
      vista = v;
      verTodo.hidden = !C.acercada(v, mapa, cfg);
      alCambiar();
    }
    // del evento al lienzo: el lienzo se estira con CSS, así que se deshace la escala
    function enLienzo(ev) {
      const r = lienzo.getBoundingClientRect();
      return { x: (ev.clientX - r.left) * lienzo.width / r.width, y: (ev.clientY - r.top) * lienzo.height / r.height };
    }
    const alMapa = p => C.aMapa(vista, p);
    function juega(p) {
      espera = null;
      modo = 'juego';
      mano.pulsa(alMapa(p));
    }
    // dos dedos (el segundo que llega, o los que quedan al levantar un tercero): lo que hacía el primero se olvida y empieza el pellizco
    function empiezaDedos() {
      espera = null;
      if (modo === 'juego') mano.suelta();
      modo = 'dedos';
      dedos = C.dedos(...[...punteros.values()].slice(0, 2));
    }
    function baja(ev) {
      if (ev.button === 1) ev.preventDefault();   // el botón central mueve la vista, no abre el desplazamiento del navegador
      if (lienzo.setPointerCapture) lienzo.setPointerCapture(ev.pointerId);
      const p = enLienzo(ev);
      punteros.set(ev.pointerId, p);
      if (punteros.size === 2) return empiezaDedos();
      if (punteros.size > 2) return undefined;
      if (ev.button === 1 || ev.button === 2 || !mano.planifica()) modo = 'mueve';
      else if (ev.pointerType === 'touch') {
        modo = 'espera';
        espera = p;
      } else juega(p);
      return undefined;
    }
    function mueve(ev) {
      const antes = punteros.get(ev.pointerId);
      if (!antes) return;   // el ratón pasando por encima sin pulsar
      const p = enLienzo(ev);
      punteros.set(ev.pointerId, p);
      if (modo === 'dedos' && punteros.size === 2) {
        const ahora = C.dedos(...punteros.values());
        if (mano.combate()) pon(C.pellizco(vista, dedos, ahora, mapa, cfg));
        dedos = ahora;
      } else if (modo === 'mueve' && mano.combate()) pon(C.mueve(vista, { x: p.x - antes.x, y: p.y - antes.y }, mapa, cfg));
      else if (modo === 'espera' && Math.hypot(p.x - espera.x, p.y - espera.y) > TEMBLOR) {
        juega(espera);
        mano.arrastra(alMapa(p));
      } else if (modo === 'juego') mano.arrastra(alMapa(p));
    }
    function sube(ev) {
      if (!punteros.delete(ev.pointerId)) return;
      if (modo === 'espera' && ev.type === 'pointerup') juega(espera);   // un toque sin segundo dedo: es una pulsación
      if (modo === 'juego') mano.suelta();
      espera = null;
      if (punteros.size === 2) empiezaDedos();
      else modo = punteros.size ? 'quieto' : null;
    }
    function rueda(ev) {
      ev.preventDefault();
      if (!mano.combate()) return;
      const unidad = { 1: LINEA, 2: lienzo.height }[ev.deltaMode] || 1;
      pon(C.acerca(vista, Math.exp(-ev.deltaY * unidad * cfg.rueda), enLienzo(ev), mapa, cfg));
    }
    lienzo.addEventListener('pointerdown', baja);
    lienzo.addEventListener('pointermove', mueve);
    lienzo.addEventListener('pointerup', sube);
    lienzo.addEventListener('pointercancel', sube);
    lienzo.addEventListener('wheel', rueda, { passive: false });
    lienzo.addEventListener('contextmenu', ev => ev.preventDefault());   // el botón derecho mueve la vista
    return { vista: () => vista, entera: () => pon(C.todo(mapa, cfg)), centra: (p, z) => pon(C.centra(p, z, mapa, cfg)) };
  }
  return Object.freeze({ monta });
})();

;
// Fans of Armada · adaptador · PUNTERO: qué se agarra al pulsar en el mapa mientras se planifica. Cada paso de la orden tiene dos asas: la
// punta (para girarlo) y el aro del sitio (para moverlo); junto al último paso salen el «+» (añade un paso) y la «✕» (quita el último);
// un enemigo vivo se pulsa para darle prioridad de fuego; una nave propia viva, para seleccionarla (la ya seleccionada cuenta como mapa);
// lo demás es mapa (una orden nueva). Es pura: recibe el punto y la vista, y no toca el DOM.
'use strict';
AR.puntero = (() => {
  // el asa de giro está a `largo` del sitio; `punta` y `aro` son los radios en los que se agarra cada asa, y `boton` el del «+» y la
  // «✕», que salen a `lejos` del último paso, por detrás de su punta y abiertos `abre` grados a cada lado (en unidades del mapa)
  const ASA = { largo: 46, punta: 18, aro: 26, boton: 16, lejos: 50, abre: 40 };

  // dónde está la punta de un paso
  function punta(paso) {
    return AR.geo.avanza(paso, paso.orientacion, ASA.largo);
  }
  // los pasos de una orden, en orden: el primero es la orden misma
  const pasos = orden => (orden ? [orden, ...(orden.siguientes || [])] : []);
  // dónde van el «+» y la «✕» de una orden: junto a su último paso. Sin `max` (cuántos pasos caben), no hay botones
  function botones(orden, max) {
    const lista = pasos(orden);
    if (!lista.length || !max) return {};
    const ultimo = lista[lista.length - 1];
    const detras = ultimo.orientacion + 180;
    return {
      mas: lista.length < max ? AR.geo.avanza(ultimo, detras - ASA.abre, ASA.lejos) : null,
      quita: lista.length > 1 ? AR.geo.avanza(ultimo, detras + ASA.abre, ASA.lejos) : null,
    };
  }
  function botonEn(p, orden, max) {
    const b = botones(orden, max);
    return ['mas', 'quita'].find(k => b[k] && AR.geo.dist(p, b[k]) <= ASA.boton) || null;
  }
  // el asa de algún paso bajo el punto (los últimos ganan: van encima), o null. En modo blanco solo el primero se gira: los demás
  // enseñan al blanco el mismo lado
  function asaDe(p, orden) {
    const lista = pasos(orden);
    for (let i = lista.length - 1; i >= 0; i--) {
      const giraPaso = i === 0 || !orden.mira;
      if (giraPaso && AR.geo.dist(p, punta(lista[i])) <= ASA.punta) return { tipo: 'giro', indice: i };
      if (AR.geo.dist(p, lista[i]) <= ASA.aro) return { tipo: 'sitio', indice: i };
    }
    return null;
  }
  // { tipo: 'mas' | 'quita' | 'giro' | 'sitio' | 'enemigo' | 'nave' | 'mapa', indice?, id? }. Las asas ganan a lo que tengan debajo,
  // un enemigo a una nave propia, y las naves a los botones. vista.maxPasos: cuántos pasos caben en una orden
  function queAgarra(p, vista) {
    const asa = asaDe(p, vista.orden);
    if (asa) return asa;
    const debajo = bando => vista.naves.find(n => n.viva && !n.escolta && (n.bando === 'jugador') === bando && AR.geo.dist(p, n) <= n.largo * 0.75);
    const enemigo = debajo(false);
    if (enemigo) return { tipo: 'enemigo', id: enemigo.id };
    const propia = debajo(true);   // la seleccionada no: pulsar sobre ella da una orden en su sitio (para girar sin moverse)
    if (propia && propia.id !== vista.seleccionada) return { tipo: 'nave', id: propia.id };
    const boton = botonEn(p, vista.orden, vista.maxPasos);
    return boton ? { tipo: boton } : { tipo: 'mapa' };
  }
  return { ASA, punta, pasos, botones, queAgarra };
})();

;
// Fans of Armada · adaptador · PINTAR: dibuja el mapa en el lienzo con formas planas (el juguete valida reglas, no gráficos): el fondo,
// las naves con sus torres, el escudo por sectores, las barras de blindaje y casco con sus módulos, los arcos de tiro, la orden con sus pasos, su ruta y los
// fantasmas de cada turno, los proyectiles en el aire con su trayectoria y los fines de disparo.
// Recibe una vista ya montada (las fotos de las naves) y no sabe nada de la partida.
'use strict';
AR.pintar = (() => {
  const COLOR = { jugador: '#5cd4f0', enemigo: '#f2b84b', energia: '#7ad7ff', cinetica: '#f4f1e8', explosiva: '#ff8a3c', fondo: '#0e1320', marco: '#06080f', linea: '#1c2644', panel: '#18203a', tinta: '#e6eaf5', blindaje: '#9aa6c8',
    pulso: '#bfe9ff', humo: '#8a93ad', emp: '#b36bff', haz: '#e8fbff', aviso: '#ff5a5a',
    oro: '#ffcf4a', roca: '#4a4f63', escolta: '#8ef0a8', reparacion: '#8ef0a8' };
  // el color de una nave: el de su bando, o el del convoy si es una nave escoltada
  const colorDe = n => (n.escolta ? COLOR.escolta : COLOR[n.bando]);
  const RAD = Math.PI / 180;
  const VUELTA = Math.PI * 2;
  // dónde empieza el arco de cada sector, en grados respecto a la proa
  const SECTOR = { proa: -45, estribor: 45, popa: 135, babor: -135 };

  // el aumento con el que se pinta ahora (el de la cámara, AR.camara): lo que debe medir lo mismo en la pantalla con cualquier zoom
  // (los rótulos, las barras y los puntos de las torres) se divide por él, para no tapar el modelo al acercarse
  function aumento(c) {
    const t = c.getTransform();
    return Math.hypot(t.a, t.b) || 1;
  }
  function circulo(c, x, y, r) {
    c.beginPath();
    c.arc(x, y, r, 0, VUELTA);
  }
  function rejilla(c, mapa) {
    c.beginPath();
    for (let x = 0; x <= mapa.ancho; x += 100) {
      c.moveTo(x, 0);
      c.lineTo(x, mapa.alto);
    }
    for (let y = 0; y <= mapa.alto; y += 100) {
      c.moveTo(0, y);
      c.lineTo(mapa.ancho, y);
    }
    c.stroke();
  }
  // el fondo del mapa; alejada la cámara (tarea 743), alrededor queda el marco, más oscuro, con el borde del mapa marcado
  function fondo(c, mapa) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = COLOR.marco;
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
    c.fillStyle = COLOR.fondo;
    c.fillRect(0, 0, mapa.ancho, mapa.alto);
    c.strokeStyle = COLOR.linea;
    c.lineWidth = 1 / aumento(c);   // la rejilla, fina con cualquier zoom
    rejilla(c, mapa);
    c.fillStyle = COLOR.panel;
    circulo(c, mapa.ancho - 190, 150, 90);
    c.fill();
    circulo(c, mapa.ancho - 60, 270, 20);
    c.fill();
    c.strokeStyle = COLOR.blindaje;
    c.lineWidth = 2 / aumento(c);
    c.strokeRect(0, 0, mapa.ancho, mapa.alto);
  }

  // un punto por torre: en su anclaje del modelo 3D si lo tiene (`pos`) y, si no, delante las de proa y detrás las de popa; más tenue
  // mientras recarga y más pequeño si es un arma secundaria
  function torres(c, n, color, anclajes = null) {
    const cuenta = { proa: 0, popa: 0 };
    const k = 1 / aumento(c);
    c.fillStyle = color;
    for (const t of n.torres) {
      const lado = t.montaje === 180 ? 'popa' : 'proa';
      const pos = (anclajes && t.anclaje && anclajes[t.anclaje]) || t.pos;   // con modelo de facción, su propio anclaje
      const x = pos ? pos[0] * n.largo : (lado === 'proa' ? 1 : -1) * n.largo * (0.12 + 0.14 * cuenta[lado]);
      const y = pos ? pos[1] * n.largo : 0;
      cuenta[lado] += 1;
      c.globalAlpha = t.espera > 0 ? 0.35 : 1;
      circulo(c, x, y, (t.arco >= 180 ? 3 : 5) * k);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  function cuna(c, l) {
    const a = l * 0.32;
    c.beginPath();
    c.moveTo(l / 2, 0);
    c.lineTo(l / 6, -a);
    c.lineTo(-l / 2, -a * 0.8);
    c.lineTo(-l / 2, a * 0.8);
    c.lineTo(l / 6, a);
    c.closePath();
  }
  // el casco: una cuña con la proa a la derecha. El fantasma (dónde acabará el turno) va a trazos y sin torres. `modelo` (de
  // AR.modelosMapa: { anclajes }) si el casco ya lo pinta su modelo 3D: entonces solo un contorno tenue del color del bando y sus torres
  function casco(c, n, color, fantasma, modelo = null) {
    c.save();
    c.translate(n.x, n.y);
    c.rotate(n.orientacion * RAD);
    c.strokeStyle = color;
    cuna(c, n.largo * (modelo ? modelo.ajuste : 1));
    if (modelo) {
      c.globalAlpha = 0.35;
      c.lineWidth = 2;
      c.stroke();
      c.globalAlpha = 1;
      torres(c, n, color, modelo.anclajes);
      c.restore();
      return;
    }
    c.globalAlpha = fantasma ? 0.45 : 1;
    c.setLineDash(fantasma ? [6, 6] : []);
    c.lineWidth = 3;
    c.fillStyle = COLOR.panel;
    c.fill();
    c.stroke();
    if (!fantasma) torres(c, n, color);
    c.restore();
  }

  // el escudo: un arco por sector encendido, más tenue cuanto menos queda y más grueso cuanto más tope tiene (con menos sectores encendidos,
  // cada uno se lleva más reserva); los apagados no se pintan
  function escudo(c, n, color) {
    const max = n.defensas.max.escudo;
    c.strokeStyle = color;
    for (const s of Object.keys(SECTOR)) {
      const tope = n.defensas.tope[s];
      const f = tope ? n.defensas.escudo[s] / tope : 0;
      if (f <= 0.01) continue;
      c.lineWidth = 5 * Math.sqrt(tope / max);
      const inicio = (n.orientacion + SECTOR[s] + 4) * RAD;
      c.globalAlpha = 0.15 + 0.7 * f;
      c.beginPath();
      c.arc(n.x, n.y, AR.animacion.radioEscudo(n), inicio, inicio + 82 * RAD);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  function barra(c, x, y, ancho, fraccion, color) {
    c.fillStyle = COLOR.panel;
    c.fillRect(x, y, ancho, 6);
    c.fillStyle = color;
    c.fillRect(x, y, ancho * Math.max(0, fraccion), 6);
  }
  // encima de la nave: su nombre (en las propias, con su número de la lista de la escuadra: el de su id), el blindaje y el casco
  function barras(c, n, color) {
    const nombre = n.bando === 'jugador' && !n.escolta ? `${n.id.slice(n.id.lastIndexOf('-') + 1)} · ${tr(n.nombre)}` : tr(n.nombre);
    const d = n.defensas;
    const ancho = 90;
    const x = -ancho / 2;
    const y = -40;
    // miden lo mismo en la pantalla con cualquier zoom: se pintan desde el borde de arriba de la nave a escala 1 / aumento
    const k = 1 / aumento(c);
    c.save();
    c.translate(n.x, n.y - n.largo * 0.75);
    c.scale(k, k);
    c.fillStyle = COLOR.tinta;
    c.font = '700 16px sans-serif';
    c.textAlign = 'center';
    c.fillText(nombre, 0, y - 6);
    barra(c, x, y, ancho, d.max.blindaje ? d.blindaje / d.max.blindaje : 0, COLOR.blindaje);
    barra(c, x, y + 9, ancho, d.casco / d.max.casco, color);
    antimisiles(c, n, x + ancho + 8, y);
    huecos(c, n, x, y + 18);
    c.restore();
  }
  // los módulos bajo las barras, un cuadro por hueco: lleno si funciona, morado si un EMP lo ha apagado y tachado si está roto
  function huecos(c, n, x, y) {
    c.lineWidth = 1.5;
    (n.averias || []).forEach((h, i) => {
      const hx = x + i * 12;
      c.strokeStyle = h.roto ? COLOR.aviso : COLOR.blindaje;
      c.fillStyle = h.aturdido > 0 ? COLOR.emp : COLOR.blindaje;
      if (!h.roto) c.fillRect(hx, y, 8 * Math.max(0.25, h.vida / h.max), 8);
      c.strokeRect(hx, y, 8, 8);
      if (h.roto) {
        c.beginPath();
        c.moveTo(hx, y);
        c.lineTo(hx + 8, y + 8);
        c.moveTo(hx + 8, y);
        c.lineTo(hx, y + 8);
        c.stroke();
      }
    });
  }
  // las cargas de la defensa puntual: un punto por carga, lleno si está lista
  function antimisiles(c, n, x, y) {
    const a = n.antimisiles;
    if (!a) return;
    c.strokeStyle = COLOR.tinta;
    c.fillStyle = COLOR.tinta;
    c.lineWidth = 1.5;
    for (let i = 0; i < a.max; i++) {
      circulo(c, x, y + 3 + i * 9, 3);
      if (i < a.cargas) c.fill();
      c.stroke();
    }
  }

  // los arcos de las torres principales de una nave, hasta su alcance
  function arcos(c, n, color) {
    c.fillStyle = color;
    c.globalAlpha = 0.07;
    for (const t of n.torres.filter(x => x.arco < 180)) {
      const medio = (n.orientacion + t.montaje) * RAD;
      c.beginPath();
      c.moveTo(n.x, n.y);
      c.arc(n.x, n.y, t.arma.alcance, medio - t.arco * RAD, medio + t.arco * RAD);
      c.closePath();
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // la ruta prevista, a trazos
  function ruta(c, puntos, color) {
    c.strokeStyle = color;
    c.lineWidth = 2.5;
    c.setLineDash([10, 8]);
    c.beginPath();
    puntos.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.stroke();
    c.setLineDash([]);
  }
  // un paso de la orden con sus dos asas: el aro del sitio (se arrastra para mover) y la punta hacia donde mirará la nave (se arrastra para girar)
  function paso(c, p, color) {
    const punta = AR.puntero.punta(p);
    c.strokeStyle = color;
    c.lineWidth = 3;
    circulo(c, p.x, p.y, 12);
    c.stroke();
    const borde = AR.geo.avanza(p, p.orientacion, 12);   // la línea sale del aro: dentro va el número del paso
    c.beginPath();
    c.moveTo(borde.x, borde.y);
    c.lineTo(punta.x, punta.y);
    c.stroke();
    c.fillStyle = color;
    circulo(c, punta.x, punta.y, 8);
    c.fill();
  }
  // una línea fina de puntos entre dos puntos
  function puntos(c, a, b, color) {
    c.strokeStyle = color;
    c.lineWidth = 1.5;
    c.setLineDash([2, 6]);
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
    c.setLineDash([]);
  }
  // la orden: cada paso con sus asas y, si hay varios, su número dentro del aro y una línea de puntos que los une. Si mira a un blanco, otra línea de
  // puntos del primer paso al blanco enseña desde dónde se mide el lado
  function orden(c, o, color) {
    const lista = AR.puntero.pasos(o);
    if (o.mira) puntos(c, o, o.mira, color);
    lista.slice(1).forEach((p, i) => puntos(c, lista[i], p, color));
    c.save();
    c.font = '800 13px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    lista.forEach((p, i) => {
      paso(c, p, color);
      if (lista.length > 1) c.fillText(String(i + 1), p.x, p.y + 1);   // dentro del aro: los números de fuera son los de los fantasmas
    });
    c.restore();
  }
  // el «+» y la «✕» junto al último paso: un círculo con su signo
  function botones(c, o, max, color) {
    const b = AR.puntero.botones(o, max);
    const r = AR.puntero.ASA.boton;
    c.lineWidth = 3;
    for (const k of ['mas', 'quita']) {
      if (!b[k]) continue;
      c.fillStyle = COLOR.panel;
      c.strokeStyle = color;
      circulo(c, b[k].x, b[k].y, r);
      c.fill();
      c.stroke();
      const a = r * 0.5;
      c.save();
      c.translate(b[k].x, b[k].y);
      if (k === 'quita') c.rotate(Math.PI / 4);
      c.beginPath();
      c.moveTo(-a, 0);
      c.lineTo(a, 0);
      c.moveTo(0, -a);
      c.lineTo(0, a);
      c.stroke();
      c.restore();
    }
  }
  // la prioridad de fuego de la nave seleccionada: una mira sobre el enemigo marcado y una línea fina desde ella
  function mira(c, v, color) {
    const blanco = v.naves.find(n => n.id === v.blanco && n.viva);
    const nave = v.naves.find(n => n.id === v.seleccionada);
    if (!blanco || !nave) return;
    const r = blanco.largo * 0.95;
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.setLineDash([3, 7]);
    c.beginPath();
    c.moveTo(nave.x, nave.y);
    c.lineTo(blanco.x, blanco.y);
    c.stroke();
    c.setLineDash([14, 10]);
    circulo(c, blanco.x, blanco.y, r);
    c.stroke();
    c.setLineDash([]);
  }
  // los fantasmas: cómo estará la nave al final de cada turno, con su número
  function fantasmas(c, nave, lista, color) {
    c.font = '700 15px sans-serif';
    c.textAlign = 'center';
    for (const f of lista) {
      casco(c, { ...nave, x: f.x, y: f.y, orientacion: f.orientacion }, color, true);
      c.fillStyle = color;
      c.fillText(String(f.turno), f.x, f.y - nave.largo * 0.5);
    }
  }
  // las demás naves propias con orden (o a la deriva): su ruta y su orden en tenue, sin fantasmas
  function otras(c, lista, color) {
    c.globalAlpha = 0.35;
    for (const o of lista) {
      ruta(c, o.ruta, color);
      if (o.orden) orden(c, o.orden, color);
    }
    c.globalAlpha = 1;
  }
  // la nave seleccionada: un aro de puntos alrededor
  function seleccion(c, nave, color) {
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.setLineDash([4, 6]);
    circulo(c, nave.x, nave.y, nave.largo * 0.95);
    c.stroke();
    c.setLineDash([]);
  }
  // todo lo de la planificación del jugador: las otras naves en tenue y, de la seleccionada, su aro, la ruta, los fantasmas y la orden
  // con sus botones (a la deriva, solo la ruta y los fantasmas)
  function plan(c, v, color) {
    const nave = v.naves.find(n => n.id === v.seleccionada && n.viva);
    if (!nave) return;
    otras(c, v.otras || [], color);
    seleccion(c, nave, COLOR.tinta);
    if (!v.orden && !v.suelta) return;
    ruta(c, v.prevision.ruta, color);
    fantasmas(c, nave, v.prevision.fantasmas, color);
    if (!v.orden) return;
    orden(c, v.orden, color);
    botones(c, v.orden, v.maxPasos, color);
  }
  // la familia de un proyectil, para su forma: la del arma que lo disparó (`forma`, en ARMADA.armas)
  const familia = p => p.forma;
  // una estela de bolitas detrás de un proyectil que se apagan y se encogen; `paso` es la separación y `n` cuántas
  function estela(c, p, color, n, paso, radio) {
    const rumbo = Math.atan2(p.vy, p.vx);
    c.fillStyle = color;
    for (let k = 1; k <= n; k++) {
      c.globalAlpha = 0.5 * (1 - k / (n + 1));
      circulo(c, p.x - Math.cos(rumbo) * k * paso, p.y - Math.sin(rumbo) * k * paso, radio * (1 - 0.6 * k / n));
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // un trazo corto de largo `l` que acaba en el proyectil, con su grosor y su color
  function trazo(c, p, l, grosor, color) {
    const rumbo = Math.atan2(p.vy, p.vx);
    c.lineCap = 'round';
    c.lineWidth = grosor;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(p.x - Math.cos(rumbo) * l, p.y - Math.sin(rumbo) * l);
    c.lineTo(p.x, p.y);
    c.stroke();
    c.lineCap = 'butt';
  }
  // la punta de un misil o un torpedo: un triángulo apuntando hacia donde va, de largo `l` y ancho `w`
  function punta(c, p, l, w, color) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(Math.atan2(p.vy, p.vx));
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(l, 0);
    c.lineTo(-l * 0.5, -w);
    c.lineTo(-l * 0.5, w);
    c.closePath();
    c.fill();
    c.restore();
  }
  // lo que dibuja cada familia: una forma distinta para reconocerla de un vistazo
  const FORMA = {
    gatling: (c, p) => trazo(c, p, 16, 1.5, COLOR.cinetica),
    canon: (c, p) => {
      trazo(c, p, 9, 2.5, COLOR.cinetica);
      c.fillStyle = COLOR.tinta;
      circulo(c, p.x, p.y, 3.5);
      c.fill();
    },
    artilleria: (c, p) => {
      c.globalAlpha = 0.35;
      c.fillStyle = '#000';
      circulo(c, p.x + 5, p.y + 8, 8);   // la sombra: está alto y va lento
      c.fill();
      c.globalAlpha = 1;
      c.fillStyle = COLOR.blindaje;
      c.strokeStyle = COLOR.tinta;
      c.lineWidth = 2;
      circulo(c, p.x, p.y, 7);
      c.fill();
      c.stroke();
    },
    pulsos: (c, p) => {
      trazo(c, p, 12, 5, COLOR.energia);
      trazo(c, p, 12, 2, COLOR.pulso);
    },
    misil: (c, p) => {
      estela(c, p, COLOR.humo, 6, 8, 5);
      punta(c, p, 9, 4, COLOR.explosiva);
    },
    emp: (c, p) => {
      estela(c, p, COLOR.humo, 6, 8, 5);
      c.strokeStyle = COLOR.emp;
      c.lineWidth = 2;
      c.globalAlpha = 0.8;
      circulo(c, p.x, p.y, 13);
      c.stroke();
      c.globalAlpha = 1;
      punta(c, p, 9, 4, COLOR.emp);
    },
    torpedo: (c, p) => {
      estela(c, p, COLOR.humo, 14, 9, 7);
      punta(c, p, 16, 7, COLOR.explosiva);
      c.fillStyle = COLOR.tinta;
      circulo(c, p.x, p.y, 3);
      c.fill();
    },
  };
  // los proyectiles en el aire, cada uno con la forma de su familia (una forma que no se conoce sale como la bala del cañón)
  function proyectiles(c, lista) {
    for (const p of lista) (FORMA[familia(p)] || FORMA.canon)(c, p);
  }
  // la trayectoria prevista de los proyectiles en el aire: una línea discontinua tenue del color de su daño
  function trayectorias(c, lista) {
    c.lineWidth = 1.5;
    c.setLineDash([5, 7]);
    c.globalAlpha = 0.4;
    for (const p of lista.filter(x => x.prevision)) {
      c.strokeStyle = COLOR[p.tipo];
      c.beginPath();
      p.prevision.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.stroke();
    }
    c.setLineDash([]);
    c.globalAlpha = 1;
  }
  // el aviso sobre una nave propia a la que va un proyectil: un aro rojo alrededor
  function avisos(c, naves, ids) {
    c.strokeStyle = COLOR.aviso;
    c.lineWidth = 3;
    c.setLineDash([8, 6]);
    for (const n of naves.filter(x => ids.includes(x.id) && x.viva)) {
      circulo(c, n.x, n.y, n.largo * 1.1);
      c.stroke();
    }
    c.setLineDash([]);
  }
  // una línea de un disparo instantáneo de un punto a otro
  function linea(c, t, grosor, color) {
    c.lineWidth = grosor;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(t.de.x, t.de.y);
    c.lineTo(t.a.x, t.a.y);
    c.stroke();
  }
  // lo que lleva línea: el haz (gruesa, con brillo), el railgun (fina, con una onda en el blanco) y la trazadora de la defensa puntual
  function lineaDe(c, t) {
    if (t.haz) {
      linea(c, t, 8, COLOR.energia);
      linea(c, t, 3, COLOR.haz);
    } else if (t.railgun) {
      linea(c, t, 2, COLOR[t.tipo]);
    } else if (t.antimisil) {
      linea(c, t, 1.5, COLOR.tinta);
    }
  }
  // el color y el radio del aro donde acaba un disparo: en la nave un aro que crece, en el escudo un destello, un derribo el estallido
  // blanco (más grande), un proyectil perdido un apagado pequeño y el haz sin aro
  function aro(t) {
    if (t.haz) return { color: COLOR.haz, radio: 6 };
    if (t.fin === 'derribado') return { color: COLOR.tinta, radio: 6 + 26 * t.edad };
    if (t.fin === 'perdido') return { color: COLOR.humo, radio: 3 + 8 * t.edad };
    if (t.fin === 'escudo') return { color: COLOR.energia, radio: 4 + 22 * t.edad };
    return { color: COLOR[t.tipo], radio: t.railgun ? 6 + 30 * t.edad : 6 + 14 * t.edad };
  }
  // los fines de disparo recientes: la línea de lo instantáneo (haz, railgun, trazadora antimisil) y, donde acaba, su aro o estallido
  function trazas(c, lista) {
    for (const t of lista) {
      c.globalAlpha = Math.max(0, 1 - t.edad);
      lineaDe(c, t);
      const r = aro(t);
      c.lineWidth = 3;
      c.strokeStyle = r.color;
      circulo(c, t.a.x, t.a.y, r.radio);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  // la misión de un escenario: los asteroides, la zona del fuego de apoyo si la hay y el objetivo: el aro dorado de la zona (con un trozo
  // por cada turno que pide, lleno si ya lo lleva) y el pecio en su centro, o el aro alrededor del jefe que hay que hundir
  function mision(c, m, naves) {
    const o = m.objetivo;
    rocas(c, m.asteroides);
    if (m.apoyo) zona(c, m.apoyo);
    if (o.destruir !== undefined) {
      jefe(c, o, naves);
      return;
    }
    c.strokeStyle = COLOR.oro;
    c.lineWidth = 3;
    c.setLineDash([14, 10]);
    circulo(c, o.x, o.y, o.radio);
    c.stroke();
    c.setLineDash([]);
    for (let i = 0; i < o.turnos; i++) {
      c.fillStyle = i < o.llevados ? COLOR.oro : COLOR.panel;
      c.fillRect(o.x - o.turnos * 9 + i * 18, o.y + o.radio + 10, 14, 8);
    }
    c.save();
    c.translate(o.x, o.y);
    c.rotate(0.5);
    c.fillStyle = COLOR.humo;
    c.fillRect(-34, -10, 54, 20);
    c.fillRect(26, -6, 12, 12);
    c.strokeStyle = COLOR.oro;
    c.lineWidth = 2;
    c.strokeRect(-34, -10, 54, 20);
    c.restore();
  }
  // los asteroides, roca gris
  function rocas(c, asteroides) {
    for (const a of asteroides) {
      c.fillStyle = COLOR.roca;
      c.strokeStyle = COLOR.humo;
      c.lineWidth = 2;
      circulo(c, a.x, a.y, a.r);
      c.fill();
      c.stroke();
      c.fillStyle = COLOR.fondo;
      circulo(c, a.x - a.r * 0.3, a.y - a.r * 0.2, a.r * 0.22);
      c.fill();
    }
  }
  // el objetivo de destruir: un aro dorado a trazos alrededor de cada nave viva del casco que hay que hundir
  function jefe(c, o, naves) {
    c.strokeStyle = COLOR.oro;
    c.lineWidth = 3;
    c.setLineDash([14, 10]);
    for (const n of naves.filter(x => x.viva && x.bando === 'enemigo' && x.casco === o.destruir)) {
      circulo(c, n.x, n.y, n.largo * 0.95);
      c.stroke();
    }
    c.setLineDash([]);
  }
  // la zona que marca el fuego de apoyo para este turno: un círculo rojo a trazos con una cruz en el centro
  function zona(c, z) {
    c.strokeStyle = COLOR.aviso;
    c.fillStyle = COLOR.aviso;
    c.lineWidth = 3;
    c.setLineDash([10, 8]);
    circulo(c, z.x, z.y, z.radio);
    c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 0.12;
    c.fill();
    c.globalAlpha = 1;
    c.beginPath();
    c.moveTo(z.x - 14, z.y);
    c.lineTo(z.x + 14, z.y);
    c.moveTo(z.x, z.y - 14);
    c.lineTo(z.x, z.y + 14);
    c.stroke();
  }
  // los bombardeos del fuego de apoyo mientras se ejecuta el turno: un aro rojo que crece y se apaga
  function bombardeos(c, lista) {
    c.strokeStyle = COLOR.aviso;
    c.lineWidth = 5;
    for (const b of lista) {
      c.globalAlpha = Math.max(0, 1 - b.edad);
      circulo(c, b.punto.x, b.punto.y, b.radio * (0.3 + 0.7 * b.edad));
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  // la ruta que le queda al convoy: a trazos, del color del convoy, de paso en paso
  function rutaConvoy(c, rutas, naves) {
    c.strokeStyle = COLOR.escolta;
    c.lineWidth = 2;
    c.setLineDash([4, 10]);
    for (const r of rutas) {
      const n = naves.find(x => x.id === r.id);
      c.beginPath();
      c.moveTo(n ? n.x : r.pasos[0].x, n ? n.y : r.pasos[0].y);
      for (const p of r.pasos) c.lineTo(p.x, p.y);
      c.stroke();
    }
    c.setLineDash([]);
  }
  // la nave taller reparando: una línea fina verde de la taller a cada nave que repara
  function reparaciones(c, lista) {
    c.globalAlpha = 0.7;
    for (const r of lista) linea(c, r, 2, COLOR.reparacion);
    c.globalAlpha = 1;
  }
  // la chatarra en el mapa: unos trozos grises alrededor de su sitio, más cuanto más vale
  function chatarra(c, piezas) {
    c.fillStyle = COLOR.blindaje;
    c.strokeStyle = COLOR.tinta;
    c.lineWidth = 1.5;
    for (const p of piezas) {
      const n = Math.min(8, 2 + Math.round(p.valor / 10));
      for (let i = 0; i < n; i++) {
        const a = i * 2.4;
        const r = 6 + (i % 3) * 8;
        c.save();
        c.translate(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
        c.rotate(a);
        c.fillRect(-6, -3.5, 12, 7);
        c.strokeRect(-6, -3.5, 12, 7);
        c.restore();
      }
    }
  }
  // el lienzo limpio (con modelos) o con el fondo, y la cámara puesta
  function empieza(c, v) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (v.modelos) c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    if (v.matriz) c.setTransform(...v.matriz);
    if (!v.modelos) fondo(c, v.mapa);
  }
  // pinta una vista entera: { mapa, naves, proyectiles, avisan, arcos, seleccionada, orden, prevision, suelta, maxPasos, otras, blanco, trazas, reparaciones, bombardeos, chatarra, mision } (al planificar, los arcos son
  // solo los de la seleccionada). `modelos` = { puestas } (opcional, de AR.modelosMapa): entonces el fondo y los modelos van en sus propios
  // lienzos, debajo de este, así que aquí no se pinta el fondo, y las naves de `puestas` (id -> { anclajes }) no llevan casco plano.
  // `matriz` (opcional, de AR.camara.matriz): la cámara con la que se pinta el mapa; sin ella, el mapa entero
  function dibuja(c, v) {
    const vivas = v.naves.filter(n => n.viva);
    empieza(c, v);
    if (v.mision) mision(c, v.mision, v.naves);   // debajo del plan: la ruta y sus asas se ven encima de las rocas
    if (v.mision && v.mision.convoy) rutaConvoy(c, v.mision.convoy, v.naves);
    if (v.arcos && !v.limpia) vivas.filter(n => n.id === v.seleccionada).forEach(n => arcos(c, n, colorDe(n)));
    plan(c, v, COLOR.jugador);
    chatarra(c, v.chatarra || []);
    trayectorias(c, v.proyectiles || []);
    avisos(c, v.naves, v.avisan || []);
    mira(c, v, COLOR.cinetica);
    for (const n of vivas) {
      const modelo = v.modelos ? v.modelos.puestas.get(n.id) : null;
      if (v.limpia && modelo) continue;   // la vista limpia del laboratorio: el modelo solo, sin escudo, contorno, torres ni barras
      escudo(c, n, colorDe(n));
      casco(c, n, colorDe(n), false, modelo);
      barras(c, n, colorDe(n));
    }
    reparaciones(c, v.reparaciones || []);
    bombardeos(c, v.bombardeos || []);
    proyectiles(c, v.proyectiles || []);
    trazas(c, v.trazas || []);
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  return { dibuja, fondo, COLOR };
})();

;
// Fans of Armada · adaptador · PANTALLA: lo que va encima del lienzo en HTML: la cabecera con el turno, la chatarra, el objetivo y la fase, el botón de confirmar,
// el del modo de viaje de la orden, la lista de la escuadra (con la marca de orden de cada nave, para seleccionarla), la barra de la nave
// seleccionada (frenar, borrar la orden, no disparar, el escudo con su mini menú de sectores), la leyenda de los
// tres tipos de daño, la elección de la escuadra al empezar, el mapa del sistema de la campaña, el astillero y el cartel del final. No decide nada: avisa por las funciones
// que le pasa principal.js. Los textos salen de AR.TEXTOS y pasan por tr().
'use strict';
AR.pantalla = (() => {
  const T = AR.TEXTOS;
  const piezas = {};

  function el(etiqueta, clase, texto, datos) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = tr(texto, datos);
    return e;
  }
  function boton(texto, alPulsar, datos) {
    const b = el('button', 'ar-boton', texto, datos);
    b.type = 'button';
    b.addEventListener('click', alPulsar);
    return b;
  }
  function leyenda() {
    const p = el('p', 'ar-leyenda');
    for (const tipo of Object.keys(T.leyenda)) {
      const s = el('span', '', T.leyenda[tipo]);
      s.style.color = AR.pintar.COLOR[tipo];
      p.append(s);
    }
    return p;
  }

  // el mini menú del escudo: los cuatro sectores alrededor de la nave (la proa arriba), cada uno un botón que lo enciende o lo apaga
  function menuEscudo(alSector) {
    const menu = el('div', 'ar-menu-escudo');
    menu.hidden = true;
    piezas.sectores = {};
    for (const s of AR.SECTORES) {
      piezas.sectores[s] = boton('', () => alSector(s));
      piezas.sectores[s].classList.add('ar-secundario', `ar-sector-${s}`);
      menu.append(piezas.sectores[s]);
    }
    menu.append(el('span', 'ar-sector-nave', T.barra.sectores.nave));
    return menu;
  }
  // pinta el mini menú: cada sector con su nombre y su carga (en puntos), pulsado si está encendido; el último encendido no se puede apagar
  function pintaMenu(abierto, escudo) {
    piezas.menu.hidden = !abierto;
    if (!abierto) return;
    const encendidos = AR.SECTORES.length - escudo.apagados.length;
    for (const s of AR.SECTORES) {
      const on = !escudo.apagados.includes(s);
      const b = piezas.sectores[s];
      b.textContent = tr(on ? T.barra.sectores.encendido : T.barra.sectores.apagado, { s: tr(T.barra.sectores[s]), n: Math.round(escudo.carga[s]) });
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('ar-pulsado', on);
      b.disabled = on && encendidos === 1;
    }
  }

  // alBarra = { frena, suelta, fuego, escudo, sector, capitan, formacion }: lo que hace cada botón de la barra de la nave (sector(s), el de
  // cada sector del mini menú del escudo)
  function monta(contenedor, alConfirmar, alViajar, alBarra) {
    const cabeza = el('header', 'ar-cabeza');
    piezas.turno = el('span', 'ar-turno');
    piezas.fase = el('span', 'ar-fase');
    piezas.chatarra = el('span', 'ar-chatarra');
    piezas.objetivo = el('span', 'ar-objetivo');
    piezas.confirmar = boton(T.confirmar, alConfirmar);
    piezas.viaje = boton(T.viaje.rapido, alViajar);
    piezas.viaje.classList.add('ar-secundario');
    piezas.progreso = el('i', 'ar-progreso');
    cabeza.append(el('b', 'ar-titulo', T.titulo), piezas.turno, piezas.chatarra, piezas.objetivo, piezas.fase, piezas.viaje, piezas.confirmar, piezas.progreso);
    piezas.escuadra = el('aside', 'ar-escuadra');
    piezas.barra = el('nav', 'ar-barra');
    piezas.frena = boton(T.barra.frena, alBarra.frena);
    piezas.suelta = boton(T.barra.suelta, alBarra.suelta);
    piezas.fuego = boton(T.barra.noDisparar, alBarra.fuego);
    piezas.escudo = boton('', alBarra.escudo);
    piezas.capitan = boton('', alBarra.capitan);
    piezas.formacion = boton(T.barra.formacion, alBarra.formacion);
    piezas.barra.append(piezas.frena, piezas.suelta, piezas.fuego, piezas.escudo, piezas.capitan, piezas.formacion);
    piezas.barra.querySelectorAll('button').forEach(b => b.classList.add('ar-secundario'));
    piezas.barra.hidden = true;
    piezas.panel = el('section', 'ar-panel');
    piezas.panel.hidden = true;
    piezas.menu = menuEscudo(alBarra.sector);
    contenedor.append(cabeza, piezas.escuadra, leyenda(), piezas.menu, piezas.barra, piezas.panel);
  }

  // la lista de la escuadra: una fila por nave propia con su nombre y su marca de orden ('nueva', 'anterior', 'sin'; o caída). La
  // seleccionada va resaltada; pulsar otra viva avisa con su id. Sin lista (null), se vacía
  function escuadra(lista, seleccionada, alSeleccionar) {
    const filas = (lista || []).map(n => {
      const b = boton(`${n.numero} · ${tr(n.nombre)}`, () => alSeleccionar(n.id));
      b.classList.add('ar-nave', n.viva ? `ar-${n.marca}` : 'ar-caida');
      b.classList.toggle('ar-elegida', n.id === seleccionada);
      b.disabled = !n.viva;
      b.append(el('small', '', n.viva ? T.marca[n.marca] : T.caida));
      if (n.viva && !n.fuego) b.append(el('small', 'ar-callada', T.noDispara));
      if (n.viva && n.capitan.pedida) b.append(el('small', 'ar-capitan', T.habilidad));
      if (n.viva && n.formacion) b.append(el('small', 'ar-formacion', T.enFormacion));
      return b;
    });
    piezas.escuadra.replaceChildren(...filas);
  }

  // la barra de la nave seleccionada: nave = { orden, suelta, fuego, escudo, menuEscudo, capitan, formacion } (orden: si tiene orden; suelta:
  // si va a la deriva; fuego: si dispara; escudo: { carga, tope, apagados } por sector; menuEscudo: si su mini menú está abierto; capitan:
  // su estado, como AR.Capitan; formacion: si va en formación), o null para esconderla; «formación» queda pulsado mientras va en formación.
  // Frenar y borrar la orden se apagan si ya no hay nada que quitar; «no disparar» queda pulsado mientras la nave no dispara, el escudo
  // dice cuántos sectores lleva encendidos (pulsado con el menú abierto) y el capitán queda pulsado si usa su habilidad este turno
  // (apagado, con los turnos que le faltan, si recarga)
  function barra(nave) {
    piezas.barra.hidden = !nave;
    pintaMenu(Boolean(nave && nave.menuEscudo), nave && nave.escudo);
    if (!nave) return;
    piezas.frena.disabled = !nave.orden && !nave.suelta;
    piezas.suelta.disabled = !nave.orden;
    piezas.fuego.setAttribute('aria-pressed', String(!nave.fuego));
    piezas.fuego.classList.toggle('ar-pulsado', !nave.fuego);
    piezas.escudo.textContent = tr(T.barra.escudo, { n: AR.SECTORES.length - nave.escudo.apagados.length });
    piezas.escudo.setAttribute('aria-expanded', String(Boolean(nave.menuEscudo)));
    piezas.escudo.classList.toggle('ar-pulsado', Boolean(nave.menuEscudo));
    const c = nave.capitan;
    piezas.capitan.hidden = !c.habilidad;
    piezas.capitan.textContent = tr(c.espera ? T.barra.capitanEspera : T.barra.capitan, { h: tr(c.nombre).toUpperCase(), n: c.espera });
    piezas.capitan.disabled = c.espera > 0;
    piezas.capitan.setAttribute('aria-pressed', String(c.pedida));
    piezas.capitan.classList.toggle('ar-pulsado', c.pedida);
    piezas.formacion.setAttribute('aria-pressed', String(nave.formacion));
    piezas.formacion.classList.toggle('ar-pulsado', nave.formacion);
  }
  // la cabecera: el número de turno, la frase de la fase (con sus datos, si los lleva) y si se puede confirmar
  function estado(n, fase, datos, puedeConfirmar) {
    piezas.turno.textContent = tr(T.turno, { n });
    piezas.fase.textContent = tr(T.fases[fase], datos);
    piezas.confirmar.disabled = !puedeConfirmar;
    progreso(0);
    viaje(null);
    barra(null);
  }
  // el botón del modo de viaje: dice el de la orden que hay ('rapido', 'frente' o 'blanco'), o queda apagado si no hay orden que cambiar (null)
  function viaje(modo) {
    piezas.viaje.textContent = tr(T.viaje[modo || 'rapido']);
    piezas.viaje.disabled = !modo;
  }
  // el objetivo de la misión en la cabecera (los turnos que lleva en él de los que pide), con el nombre del de `escenario` (su id en
  // T.campana) y, si tiene límite, los turnos que quedan (`quedan`); nada en la escaramuza (null)
  function objetivo(o, escenario = null, quedan = null) {
    const texto = (escenario && T.campana[escenario]?.objetivo) || T.objetivo;
    const limite = quedan === null ? '' : ` · ${quedan === 1 ? tr(T.queda) : tr(T.quedan, { n: quedan })}`;
    piezas.objetivo.textContent = o ? tr(texto, { n: o.llevados, t: o.turnos }) + limite : '';
  }
  // la chatarra recogida en el marcador de la cabecera
  function chatarra(n) {
    piezas.chatarra.textContent = tr(T.chatarra, { n: Math.round(n) });
  }
  // la barra que avanza bajo la cabecera mientras se ejecuta el turno (f de 0 a 1)
  function progreso(f) {
    piezas.progreso.style.width = `${Math.round(f * 100)}%`;
  }

  // un cartel con título, texto (con sus datos, si lleva huecos) y botones [{ texto, pulsa }]; se cierra al pulsar uno
  function cartel(titulo, texto, botones, datos) {
    const fila = el('div', 'ar-fila');
    for (const b of botones) {
      fila.append(boton(b.texto, () => {
        piezas.panel.hidden = true;
        b.pulsa();
      }));
    }
    piezas.panel.replaceChildren(el('h2', '', titulo), el('p', '', texto, datos), fila);
    piezas.panel.hidden = false;
  }
  // al empezar, la escaramuza: las dos escuadras, de 1 a `max` naves cada una, que se van añadiendo (y quitando la última). Cada nave sale
  // con el capitán de su casco, y pulsarla en la lista pasa al siguiente de `capitanes` (y a «sin capitán»). Si el enemigo se deja vacío,
  // saca las mismas naves que tú. `segundos` es lo que dura la ejecución de un turno. Al pulsar EMPEZAR avisa con las dos listas de
  // { casco, capitan } (la enemiga vacía si no se eligió)
  function elige(cascos, capitanes, modulos, segundos, max, alEmpezar) {
    const bandos = { propias: [], enemigas: [] };
    const vueltas = [...Object.keys(capitanes), null];
    const piezasDe = [...Object.keys(modulos), null];   // lo que pasa por un hueco al pulsarlo: cada módulo y vacío
    const siguiente = (lista, v) => lista[(lista.indexOf(v) + 1) % lista.length];
    const empezar = boton(T.elige.empezar, () => {
      piezas.panel.hidden = true;
      const pedida = n => ({ casco: n.casco, capitan: n.capitan, modulos: n.huecos.filter(Boolean) });
      alEmpezar(bandos.propias.map(pedida), bandos.enemigas.map(pedida));
    });
    const fila = (...botones) => {
      const f = el('div', 'ar-fila');
      f.append(...botones);
      return f;
    };
    // una escuadra: su título, una fila para añadir cada casco y quitar la última, y la lista con el capitán y los huecos de cada nave
    // una nave nueva de la lista: su casco con el capitán de serie y sus huecos con los módulos de serie (vacíos los que sobran)
    const nueva = id => {
      const serie = cascos[id].modulos ?? [];
      return { casco: id, capitan: cascos[id].capitan ?? null, huecos: Array.from({ length: cascos[id].huecos ?? 0 }, (_, i) => serie[i] ?? null) };
    };
    function escuadraDe(bando, titulo) {
      const lista = el('div', 'ar-fila ar-lista');
      const anadir = Object.keys(cascos).filter(id => cascos[id].escaramuza !== false).map(id => boton(cascos[id].nombre.toUpperCase(), () => cambia(() => bandos[bando].push(nueva(id)))));
      const quitar = boton(T.elige.quitar, () => cambia(() => bandos[bando].pop()));
      quitar.classList.add('ar-secundario');
      function pinta() {
        const naves = bandos[bando];
        const etiqueta = n => `${tr(cascos[n.casco].nombre)} · ${n.capitan ? tr(capitanes[n.capitan].nombre) : tr(T.elige.sinCapitan)}`;
        const filas = naves.map(n => {
          const capitan = boton(etiqueta(n), () => cambia(() => { n.capitan = siguiente(vueltas, n.capitan); }));
          const huecos = n.huecos.map((m, i) => boton(m ? tr(modulos[m].corto) : tr(T.elige.hueco), () => cambia(() => { n.huecos[i] = siguiente(piezasDe, m); })));
          [capitan, ...huecos].forEach(b => b.classList.add('ar-secundario'));
          huecos.forEach(b => b.classList.add('ar-hueco'));
          const f = el('div', 'ar-fila ar-nave-elegida');
          f.append(capitan, ...huecos);
          return f;
        });
        const vacia = bando === 'enemigas' ? T.elige.igual : T.elige.vacia;
        lista.replaceChildren(...(filas.length ? filas : [el('span', '', vacia, { n: max })]));
        anadir.forEach(b => { b.disabled = naves.length >= max; });
        quitar.disabled = !naves.length;
      }
      return { nodos: [el('h3', '', titulo), fila(...anadir, quitar), lista], pinta };
    }
    const propias = escuadraDe('propias', T.elige.tuya);
    const enemigas = escuadraDe('enemigas', T.elige.enemiga);
    function cambia(hacer) {
      hacer();
      propias.pinta();
      enemigas.pinta();
      empezar.disabled = !bandos.propias.length;
    }
    // la ayuda larga, plegada: si no, en una pantalla baja empuja las listas y EMPEZAR fuera de la vista
    const ayuda = el('details', 'ar-ayuda');
    ayuda.append(el('summary', '', T.elige.ayuda), el('p', '', T.elige.texto, { s: segundos, n: max }));
    piezas.panel.replaceChildren(el('h2', '', T.elige.titulo), el('p', '', T.elige.corto, { n: max }), ayuda, ...propias.nodos,
      ...enemigas.nodos, fila(empezar));
    cambia(() => {});
    piezas.panel.hidden = false;
  }
  // el cartel del final: el de la escaramuza o, con `escenario` (su id en T.campana), el suyo, que lleva al astillero; datos = { c: chatarra
  // recogida }
  function fin(ganador, alRepetir, escenario = null, datos = {}) {
    const f = escenario ? T.campana[escenario][ganador] ?? T.final[ganador] : T.final[ganador];
    cartel(f.titulo, f.texto, [{ texto: escenario ? T.astillero.ir : T.repetir, pulsa: alRepetir }], datos);
    if (escenario && ganador === 'enemigo') piezas.panel.insertBefore(el('p', '', T.repite), piezas.panel.lastChild);   // ADR 361
  }
  // el astillero: v = { flota, cascos, modulos, oferta, vendidos, elegido ({ nave, hueco } o null) }; al = { repara(nave, capa),
  // elige(nave, hueco), monta(modulo), amplia(nave), salir() }. Si la flota tiene huecos de más por dar (el premio del jefe), cada nave
  // lleva su botón de AMPLIAR. Se vuelve a pintar entero tras cada acción
  function astillero(v, al) {
    const lista = v.flota.naves.map((n, i) => {
      const f = el('div', 'ar-fila ar-nave-elegida');
      const nombre = el('b', '', `${i + 1} · ${tr(v.cascos[n.casco].nombre)}`);
      const reparar = ['casco', 'blindaje'].filter(k => n.danos[k] > 0)
        .map(k => boton(T.astillero[k], () => al.repara(i, k), { n: n.danos[k] }));
      reparar.forEach(b => { b.disabled = v.flota.chatarra <= 0; });
      const amplia = v.flota.ampliar > 0 ? [boton(T.astillero.amplia, () => al.amplia(i))] : [];
      const huecos = Array.from({ length: AR.astillero.huecosDe(n, v.cascos) }, (_, h) => {
        const m = n.modulos[h];
        const b = boton(m ? v.modulos[m].corto : T.elige.hueco, () => al.elige(i, h));
        b.classList.add('ar-secundario', 'ar-hueco');
        b.classList.toggle('ar-pulsado', Boolean(v.elegido && v.elegido.nave === i && v.elegido.hueco === h));
        return b;
      });
      f.append(nombre, ...(reparar.length ? reparar : [el('span', '', T.astillero.entera)]), ...huecos, ...amplia);
      return f;
    });
    const oferta = v.oferta.modulos.map(m => {
      const vendido = v.vendidos.includes(m);
      const b = boton(vendido ? T.astillero.vendido : T.astillero.modulo, () => al.monta(m), { m: tr(v.modulos[m].corto), p: v.oferta.precio });
      b.disabled = vendido || !v.elegido || v.flota.chatarra < v.oferta.precio;
      return b;
    });
    const fila = (...nodos) => {
      const f = el('div', 'ar-fila');
      f.append(...nodos);
      return f;
    };
    const salir = boton(T.astillero.salir, al.salir);
    const premio = v.flota.ampliar > 0 ? [el('p', '', v.flota.ampliar === 1 ? T.astillero.premioUno : T.astillero.premio, { n: v.flota.ampliar })] : [];
    piezas.panel.replaceChildren(el('h2', '', T.astillero.titulo), el('p', '', T.astillero.texto), ...premio, el('h3', '', T.chatarra, { n: v.flota.chatarra }),
      ...lista, el('h3', '', T.astillero.oferta), fila(...oferta), fila(salir));
    piezas.panel.hidden = false;
  }
  // el mapa del sistema de la campaña: v = { nodos: [{ id, estado ('superado' | 'siguiente' | 'cerrado'), jugable }], naves, chatarra,
  // actual (id del escenario que toca, o null), acabado }; al = { juega(id), nueva(), volver() }
  function mapa(v, al) {
    const S = T.sistema;
    const nodos = v.nodos.map((n, i) => {
      const f = el('div', `ar-fila ar-nodo ar-nodo-${n.estado}`);
      f.append(el('b', '', `${i + 1} · ${tr(S.nodos[n.id])}`), el('span', '', n.jugable || n.estado === 'superado' ? S.estado[n.estado] : S.pronto));
      return f;
    });
    const botones = el('div', 'ar-fila');
    if (v.actual) botones.append(boton(S.jugar, () => al.juega(v.actual)));
    const nueva = boton(S.nueva, al.nueva);
    nueva.classList.add('ar-secundario');
    botones.append(nueva, boton(S.volver, al.volver));
    let texto = S.espera;
    if (v.acabado) texto = S.acabado;
    else if (v.actual) texto = S.texto;
    piezas.panel.replaceChildren(el('h2', '', S.titulo), el('p', '', texto), el('h3', '', S.flota, { n: v.naves, c: v.chatarra }), ...nodos, botones);
    piezas.panel.hidden = false;
  }
  // la pantalla de inicio: ESCARAMUZA o CAMPAÑA
  // con alLaboratorio (solo en modo desarrollo), también la entrada del laboratorio (tarea 903)
  function inicio(alEscaramuza, alCampana, alLaboratorio = null) {
    const botones = [{ texto: T.inicio.escaramuza, pulsa: alEscaramuza }, { texto: T.inicio.campana, pulsa: alCampana }];
    if (alLaboratorio) botones.push({ texto: T.laboratorio.entrada, pulsa: alLaboratorio });
    cartel(T.titulo, T.inicio.texto, botones);
  }
  // el cartel de un escenario de campaña antes de empezar (su id en T.campana; datos = los huecos de su texto)
  function escenario(id, datos, alEmpezar) {
    cartel(T.campana[id].titulo, T.campana[id].texto, [{ texto: T.elige.empezar, pulsa: alEmpezar }], datos);
  }
  // el final del sistema solar: su cartel, VOLVER (la flota sigue guardada) y CAMPAÑA NUEVA
  function finSistema(alVolver, alNueva) {
    cartel(T.sistema.final.titulo, T.sistema.final.texto, [{ texto: T.sistema.volver, pulsa: alVolver }, { texto: T.sistema.nueva, pulsa: alNueva }]);
  }
  // el prototipo cerrado fuera del modo desarrollo: solo el aviso
  function cerrado() {
    piezas.confirmar.disabled = true;
    viaje(null);
    cartel(T.titulo, T.soloDesarrollo, []);
  }
  // quita el cartel que haya (el laboratorio sale del final por su barra, sin pulsar el botón del cartel)
  function cierraCartel() {
    piezas.panel.hidden = true;
  }
  return { cierraCartel, monta, estado, viaje, escuadra, barra, progreso, chatarra, objetivo, elige, inicio, mapa, escenario, fin, astillero, finSistema, cerrado };
})();

;
// Fans of Armada · adaptador · ANIMACIÓN: reproduce en pantalla la ejecución de un turno ya calculado (sus cuadros y sucesos). Es el único
// sitio con reloj de verdad: el dominio no lo necesita. La parte que elige qué pintar en cada instante es pura y recibe el avance.
'use strict';
AR.animacion = (() => {
  const VIDA_TRAZA = 0.5;   // segundos de turno que se ve un disparo
  const VIDA_HAZ = 0.25;    // lo que tarda en apagarse un haz tras su último suceso: mientras llegan sucesos de haz, la línea se sostiene
  const DERRIBO = 0.65;
  // el radio del escudo de una nave en pantalla (los arcos del escudo y donde acaba un disparo que para): el que traiga su foto o, si no,
  // 0,75 de su largo
  const radioEscudo = n => n.radioEscudo || n.largo * 0.75;
  const PARADOS = ['impacto', 'choque', 'derribado', 'perdido'];
  // de dónde sale el disparo de una torre: su anclaje sobre la nave (`pos`, en fracción del largo, girado con la nave) o, sin él, el centro
  function boca(nave, torre) {
    const t = nave && nave.torres && nave.torres[torre];
    if (!t || !t.pos) return nave;
    const r = nave.orientacion * Math.PI / 180;
    const x = t.pos[0] * nave.largo;
    const y = t.pos[1] * nave.largo;
    return { x: nave.x + x * Math.cos(r) - y * Math.sin(r), y: nave.y + x * Math.sin(r) + y * Math.cos(r) };
  }

  // el punto donde acaba un disparo: uno que el escudo para entero, en el borde del escudo (del lado del que dispara); el resto, en la
  // nave. Un misil derribado sin punto en su suceso, a media distancia
  function finDe(s, de, a) {
    if (s.suceso === 'derribado') return s.punto || { x: de.x + (a.x - de.x) * DERRIBO, y: de.y + (a.y - de.y) * DERRIBO };
    const q = s.quitado;
    if (!q || !(q.escudo > 0) || q.blindaje + q.casco > 0) return a;
    const d = Math.hypot(de.x - a.x, de.y - a.y) || 1;
    const r = radioEscudo(a);
    return { x: a.x + (de.x - a.x) * r / d, y: a.y + (de.y - a.y) * r / d };
  }
  // un derribo con su punto y la nave que lo hizo: el estallido en el punto y una trazadora corta desde esa nave; sin ellos, como antes
  function derribo(s, edad, donde) {
    const por = donde(s.por);
    if (s.punto && por) return { de: por, a: s.punto, tipo: s.tipo, edad, fin: 'derribado', antimisil: true };
    const de = donde(s.de);
    return { de, a: finDe(s, de, donde(s.a)), tipo: s.tipo, edad, fin: 'derribado' };
  }
  // una traza de un disparo que acaba: en la nave o en su escudo (la línea solo la lleva el impacto instantáneo: el railgun)
  function golpe(s, edad, donde) {
    const de = s.instantaneo ? boca(donde(s.de), s.torre) : donde(s.de);
    const blanco = donde(s.a);
    const a = finDe(s, de, blanco);
    const t = { de, a, tipo: s.tipo, edad, fin: a === blanco ? 'nave' : 'escudo' };
    if (s.instantaneo) t.railgun = true;
    return t;
  }
  function traza(s, edad, donde) {
    if (s.suceso === 'choque') return { de: s.punto, a: s.punto, tipo: s.escudos && s.escudos.length ? 'energia' : 'explosiva', edad };   // el de escudos, del color de la energía
    if (s.suceso === 'derribado') return derribo(s, edad, donde);
    if (s.suceso === 'perdido') return { de: s.punto, a: s.punto, tipo: s.tipo, edad, fin: 'perdido' };
    return golpe(s, edad, donde);
  }
  // los haces encendidos en el instante t: uno por torre (la que tiene un suceso de haz en los últimos VIDA_HAZ segundos), de su torre al
  // blanco o al borde de su escudo si solo quitó escudo
  function haces(sucesos, donde, t) {
    const vivos = new Map();
    for (const s of sucesos) {
      if (s.suceso === 'haz' && s.t <= t && t - s.t < VIDA_HAZ) vivos.set(`${s.de}:${s.torre}`, s);
    }
    return [...vivos.values()].map(s => {
      const de = boca(donde(s.de), s.torre);
      const blanco = donde(s.a);
      const a = finDe(s, de, blanco);
      return { de, a, tipo: s.tipo, edad: (t - s.t) / VIDA_HAZ, fin: a === blanco ? 'nave' : 'escudo', haz: true };
    });
  }
  // los disparos recientes en el instante t, con los puntos entre los que van en ese cuadro y cómo acaban (`fin`: 'nave', 'escudo',
  // 'derribado' o 'perdido'); `haz` y `railgun` marcan lo que lleva línea; los choques, como un aro en su punto
  function trazas(sucesos, cuadro, t) {
    const donde = id => cuadro.find(n => n.id === id);
    const recientes = sucesos.filter(s => PARADOS.includes(s.suceso) && s.t <= t && t - s.t < VIDA_TRAZA);
    return [...recientes.map(s => traza(s, (t - s.t) / VIDA_TRAZA, donde)), ...haces(sucesos, donde, t)];
  }
  // las reparaciones de la nave taller en el instante t: una línea de la taller a cada nave que repara en los últimos VIDA_HAZ segundos
  function reparaciones(sucesos, cuadro, t) {
    const donde = id => cuadro.find(n => n.id === id);
    const vivas = new Map();
    for (const s of sucesos) {
      if (s.suceso === 'reparacion' && s.t <= t && t - s.t < VIDA_HAZ) vivas.set(`${s.de}:${s.a}`, s);
    }
    return [...vivas.values()].map(s => ({ de: donde(s.de), a: donde(s.a) })).filter(r => r.de && r.a);
  }
  // los bombardeos del fuego de apoyo en el instante t (ADR 351): un aro rojo que crece hasta el radio de su zona en VIDA_TRAZA segundos
  function bombardeos(sucesos, t) {
    return sucesos.filter(s => s.suceso === 'bombardeo' && s.t <= t && t - s.t < VIDA_TRAZA)
      .map(s => ({ punto: s.punto, radio: s.radio, edad: (t - s.t) / VIDA_TRAZA }));
  }
  // la chatarra que lleva el jugador en el instante t: la del final del turno menos la que aún no ha recogido
  function recogidaEn(resultado, t) {
    const falta = (resultado.sucesos || []).filter(s => s.suceso === 'chatarra' && s.t > t).reduce((a, s) => a + s.valor, 0);
    return (resultado.recogida ?? 0) - falta;
  }
  // lo que se pinta cuando el turno va por la fracción f (de 0 a 1), con ese avance para la barra de progreso y los proyectiles que vuelan
  // en ese cuadro
  function vistaEn(resultado, turno, mapa, f) {
    const ultimo = resultado.cuadros.length - 1;
    const i = Math.max(0, Math.min(ultimo, Math.floor(f * resultado.cuadros.length)));
    const cuadro = resultado.cuadros[i];
    const vuelos = resultado.vuelos || [];
    const restos = resultado.restos || [];
    return { mapa, naves: cuadro, proyectiles: vuelos[Math.min(i, vuelos.length - 1)] || [], chatarra: restos[Math.min(i, restos.length - 1)] || [],
      trazas: trazas(resultado.sucesos, cuadro, i * turno.paso), reparaciones: reparaciones(resultado.sucesos, cuadro, i * turno.paso), bombardeos: bombardeos(resultado.sucesos, i * turno.paso), recogida: recogidaEn(resultado, i * turno.paso), avance: f };
  }
  // reproduce el turno durante `duracion` milisegundos pintando con pinta(vista), y avisa al acabar. El reloj empieza en el primer
  // fotograma: la hora que da el navegador a un fotograma puede ser anterior al instante en que se pidió
  function reproduce(resultado, cfg, duracion, pinta, alAcabar) {
    let inicio = null;
    const paso = ahora => {
      if (inicio === null) inicio = ahora;
      const f = Math.min(1, Math.max(0, (ahora - inicio) / duracion));
      pinta(vistaEn(resultado, cfg.turno, cfg.mapa, f));
      if (f < 1) requestAnimationFrame(paso);
      else alAcabar();
    };
    requestAnimationFrame(paso);
  }
  return { reproduce, vistaEn, radioEscudo, boca, reparaciones, bombardeos };
})();

;
// Fans of Armada · adaptador · ALMACÉN: la partida guardada de Armada en este navegador (ADR 346): solo la flota de la campaña, con una
// clave propia (la de AJUSTES.guardado con «-campana», que la cuenta de core no toca), nada compartido con otros juegos y sin datos personales.
'use strict';
AR.almacen = {
  CLAVE: `${AJUSTES.guardado}-campana`,
  // la flota guardada, o null si no hay. Resultado: AR.ok(flota | null), o 'almacen-ilegible' si lo guardado no es JSON
  lee() {
    let texto = null;
    try {
      texto = localStorage.getItem(AR.almacen.CLAVE);
    } catch (e) {
      return AR.error('almacen-ilegible', { motivo: String(e) });
    }
    if (!texto) return AR.ok(null);
    try {
      return AR.ok(JSON.parse(texto));
    } catch (e) {
      return AR.error('almacen-ilegible', { motivo: String(e) });
    }
  },
  // guarda la flota. Resultado: AR.ok(flota), o 'almacen-lleno' si el navegador no deja (se sigue jugando con la de memoria)
  guarda(flota) {
    try {
      localStorage.setItem(AR.almacen.CLAVE, JSON.stringify(flota));
      return AR.ok(flota);
    } catch (e) {
      return AR.error('almacen-lleno', { motivo: String(e) });
    }
  },
};

;
// Fans of Armada · adaptador · el RELOJ del laboratorio (tarea 903): por dónde va la reproducción de un turno ya calculado, con pausa,
// paso a paso y velocidad. Puro: recibe los milisegundos que han pasado (no lee la hora) y devuelve el estado nuevo. Un estado es
// { f, velocidad, pausado, cuadros }: f es la fracción del turno (de 0 a 1, la que pinta AR.animacion.vistaEn) y cuadros, cuántos tiene.
'use strict';
AR.reloj = (() => {
  const VELOCIDADES = Object.freeze([0.25, 1, 4]);
  const limita = f => Math.min(1, Math.max(0, f));
  // el cuadro que pinta AR.animacion.vistaEn con la fracción f
  const cuadro = e => Math.max(0, Math.min(e.cuadros - 1, Math.floor(e.f * e.cuadros)));
  // al principio del turno, a ×1 y en marcha
  const nuevo = cuadros => ({ f: 0, velocidad: 1, pausado: false, cuadros: Math.max(1, cuadros) });
  // pasan `ms` milisegundos de un turno que a ×1 dura `duracion`: avanza si no está en pausa
  const avanza = (e, ms, duracion) => (e.pausado ? e : { ...e, f: limita(e.f + ms / duracion * e.velocidad) });
  // en pausa y un cuadro más allá (o más acá con -1). Pasado el último, el turno acaba (f = 1); el medio cuadro deja f lejos del borde
  function paso(e, sentido = 1) {
    const i = cuadro(e) + sentido;
    const f = i >= e.cuadros ? 1 : limita((i + 0.5) / e.cuadros);
    return { ...e, f, pausado: true };
  }
  const pausa = (e, si) => ({ ...e, pausado: Boolean(si) });
  // una de VELOCIDADES; otra cifra no cambia nada
  const velocidad = (e, v) => (VELOCIDADES.includes(v) ? { ...e, velocidad: v } : e);
  // vuelta al principio del turno, con la misma velocidad y pausa
  const repite = e => ({ ...e, f: 0 });
  const acabado = e => e.f >= 1;
  return Object.freeze({ VELOCIDADES, nuevo, avanza, paso, pausa, velocidad, repite, acabado, cuadro });
})();

;
// Fans of Armada · adaptador · el TIEMPO del laboratorio (tarea 903): reproduce un turno ya calculado como AR.animacion, pero con su barra
// de mandos: pausa, paso a paso (un cuadro del turno), velocidad ×0,25 / ×1 / ×4 y repetir el último turno (el combate no tiene azar: se
// ve exactamente lo mismo). Las cuentas son de AR.reloj; aquí solo van el fotograma del navegador y los botones.
//   AR.labTiempo.monta(ui, { repite, montaje, reinicia, trampas, limpia })  →  { reproduce(resultado, cfg, duracion, pinta, alAcabar), corta(), muestra(si, puedeRepetir, vistaLimpia), pausado() }
//   (corta: suelta el turno que se reproduce sin avisar de que acaba; MONTAJE vuelve al montaje, REINICIAR empieza otra vez el mismo
//   combate, TRAMPAS abre su panel y VISTA LIMPIA deja los modelos solos)
'use strict';
AR.labTiempo = (() => {
  const T = () => AR.TEXTOS.laboratorio.tiempo;
  function boton(texto, pulsa) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ar-boton ar-secundario';
    b.textContent = texto;
    b.addEventListener('click', pulsa);
    return b;
  }
  const rotuloVelocidad = v => `×${String(v).replace('.', ',')}`;

  function monta(ui, al) {
    const R = AR.reloj;
    let estado = R.nuevo(1);
    let turno = null;    // { resultado, cfg, duracion, pinta, alAcabar } del que se reproduce, o null si no hay ninguno en marcha
    let marcha = 0;      // el fotograma pedido (0: ninguno)
    let antes = null;    // la hora del fotograma anterior

    const barra = document.createElement('nav');
    barra.className = 'ar-lab-tiempo';
    barra.hidden = true;
    const pausa = boton(tr(T().pausa), () => (estado.pausado ? sigue() : para()));
    const atras = boton(tr(T().atras), () => mueve(-1));
    const paso = boton(tr(T().paso), () => mueve(1));
    const velocidades = R.VELOCIDADES.map(v => boton(rotuloVelocidad(v), () => {
      estado = R.velocidad(estado, v);
      pinta();
    }));
    const repetir = boton(tr(T().repetir), () => al.repite());
    const montaje = boton(tr(AR.TEXTOS.laboratorio.montaje), () => al.montaje());
    const reiniciar = boton(tr(T().reiniciar), () => al.reinicia());
    const trampas = boton(tr(T().trampas), () => al.trampas());
    const limpia = boton(tr(AR.TEXTOS.laboratorio.limpia), () => marcaLimpia(al.limpia()));
    function marcaLimpia(si) {
      limpia.classList.toggle('ar-pulsado', si);
      limpia.setAttribute('aria-pressed', String(si));
    }
    barra.append(pausa, atras, paso, ...velocidades, repetir, reiniciar, trampas, limpia, montaje);
    ui.append(barra);

    // los botones según el estado: pausa o seguir, la velocidad elegida pulsada, y paso a paso solo con un turno en marcha
    function pinta() {
      pausa.textContent = tr(estado.pausado ? T().sigue : T().pausa);
      pausa.classList.toggle('ar-pulsado', estado.pausado);
      velocidades.forEach((b, i) => b.classList.toggle('ar-pulsado', R.VELOCIDADES[i] === estado.velocidad));
      [pausa, atras, paso].forEach(b => { b.disabled = !turno; });
    }
    function dibuja() {
      turno.pinta(AR.animacion.vistaEn(turno.resultado, turno.cfg.turno, turno.cfg.mapa, estado.f));
    }
    // el turno se acaba: se suelta y se avisa una sola vez
    function acaba() {
      const t = turno;
      turno = null;
      pinta();
      t.alAcabar();
    }
    function fotograma(ahora) {
      marcha = 0;
      if (!turno) return;
      estado = R.avanza(estado, antes === null ? 0 : ahora - antes, turno.duracion);
      antes = ahora;
      dibuja();
      if (R.acabado(estado)) acaba();
      else if (!estado.pausado) marcha = requestAnimationFrame(fotograma);
    }
    function arranca() {
      antes = null;
      if (!marcha) marcha = requestAnimationFrame(fotograma);
    }
    function para() {
      estado = R.pausa(estado, true);
      pinta();
    }
    function sigue() {
      estado = R.pausa(estado, false);
      pinta();
      if (turno) arranca();
    }
    // un cuadro adelante o atrás, en pausa
    function mueve(sentido) {
      if (!turno) return;
      estado = R.paso(estado, sentido);
      pinta();
      dibuja();
      if (R.acabado(estado)) acaba();
    }
    // reproduce el turno desde el principio, con la velocidad y la pausa que haya (en pausa, se ve su primer cuadro)
    function reproduce(resultado, cfg, duracion, pintaVista, alAcabar) {
      turno = { resultado, cfg, duracion, pinta: pintaVista, alAcabar };
      estado = { ...R.nuevo(resultado.cuadros.length), velocidad: estado.velocidad, pausado: estado.pausado };
      pinta();
      dibuja();
      if (!estado.pausado) arranca();
    }
    function muestra(si, puedeRepetir, vistaLimpia = false) {
      barra.hidden = !si;
      marcaLimpia(vistaLimpia);
      repetir.disabled = !puedeRepetir;
      pinta();
    }
    function corta() {
      turno = null;
      pinta();
    }
    return { reproduce, corta, muestra, pausado: () => Boolean(turno) && estado.pausado };
  }
  return Object.freeze({ monta, rotuloVelocidad });
})();

;
// Fans of Armada · adaptador · el INSPECTOR del laboratorio (tarea 903): la pestaña NAVE del panel lateral (AR.labLado), con los números de la nave tocada, sacados de su ficha
// (AR.laboratorio.ficha): la carga de cada sector del escudo, el blindaje, el casco, los módulos (rotos o aturdidos), la recarga de cada
// torre, las cargas de antimisiles y el capitán. ACERCAR lleva la cámara a la nave. No decide nada.
//   AR.labInspector.monta(contenedor, { acerca })  →  { nodo, muestra(ficha | null) }
'use strict';
AR.labInspector = (() => {
  const T = () => AR.TEXTOS.laboratorio.inspector;
  const SECTOR = () => AR.TEXTOS.barra.sectores;
  const entero = v => Math.round(v);
  const decimal = v => (Math.round(v * 10) / 10).toLocaleString(document.documentElement.lang || 'es');
  function el(etiqueta, clase, texto, datos) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = tr(texto, datos);
    return e;
  }
  // una lista con su título y una línea por cosa ([texto, datos, clase])
  function bloque(titulo, lineas) {
    const caja = el('div', 'ar-lab-bloque');
    if (titulo) caja.append(el('h4', '', titulo));
    for (const [texto, datos, clase] of lineas) caja.append(el('div', clase || '', texto, datos));
    return caja;
  }
  const lineaSector = s => (s.apagado ? [T().apagado, { s: tr(SECTOR()[s.sector]) }, 'ar-lab-apagado']
    : [T().sector, { s: tr(SECTOR()[s.sector]), c: entero(s.carga), t: entero(s.tope) }, s.carga < s.tope ? 'ar-lab-gastado' : '']);
  function lineaModulo(m) {
    const datos = { m: tr(m.nombre), s: tr(SECTOR()[m.sector] || m.sector), v: entero(m.vida), t: m.max };
    return m.estado === 'bien' ? [T().modulo, datos] : [`${tr(T().modulo, datos)} · ${tr(T().estados[m.estado])}`, null, 'ar-lab-roto'];
  }
  const lineaTorre = t => (t.espera > 0 ? [T().recarga, { a: tr(t.arma), s: decimal(t.espera) }, 'ar-lab-gastado'] : [T().lista, { a: tr(t.arma) }]);
  function lineaCapitan(c) {
    if (!c.nombre) return [T().sinCapitan];
    if (c.pedida) return [T().capitanPedida, { h: tr(c.nombre) }];
    return c.espera > 0 ? [T().capitanEspera, { h: tr(c.nombre), n: c.espera }] : [T().capitan, { h: tr(c.nombre) }];
  }

  function monta(contenedor, al) {
    const panel = el('div', 'ar-lab-inspector');
    contenedor.append(panel);
    let mostrada = null;
    function muestra(f) {
      mostrada = f;
      if (!f) {
        panel.replaceChildren(el('p', '', T().nada));
        return;
      }
      const cabeza = el('h3', '', T().titulo, { c: tr(f.nombre), id: f.id });
      if (f.diana) cabeza.append(el('small', 'ar-lab-marca', T().diana));
      if (!f.viva) cabeza.append(el('small', 'ar-lab-marca', T().hundida));
      const acerca = el('button', 'ar-boton ar-secundario', T().acerca);
      acerca.type = 'button';
      acerca.addEventListener('click', () => al.acerca(mostrada.id));
      panel.replaceChildren(cabeza,
        bloque(T().escudo, f.escudo.map(lineaSector)),
        bloque('', [[T().blindaje, { v: entero(f.blindaje.v), m: entero(f.blindaje.max) }], [T().casco, { v: entero(f.casco.v), m: entero(f.casco.max) }],
          [T().antimisiles, { c: f.antimisiles.cargas, m: f.antimisiles.max }], lineaCapitan(f.capitan)]),
        bloque(T().modulos, f.modulos.length ? f.modulos.map(lineaModulo) : [[T().sinModulos]]),
        bloque(T().torres, f.torres.map(lineaTorre)),
        acerca);
    }
    return { nodo: panel, muestra };
  }
  return Object.freeze({ monta });
})();

;
// Fans of Armada · adaptador · el REGISTRO DE GOLPES del laboratorio (tarea 903): la pestaña GOLPES del panel lateral (AR.labLado). Pinta
// las filas de AR.registro del turno que se ve: quién dispara a quién, con qué arma, cuántas veces, por qué sector y lo que quitó a cada
// capa (lo que no para el escudo se ve en blindaje y casco); los choques, los derribos de la defensa puntual y el total del turno.
//   AR.labGolpes.monta(contenedor)  →  { nodo, muestra(filas | null) }   (null: aún no se ha jugado ningún turno)
'use strict';
AR.labGolpes = (() => {
  const T = () => AR.TEXTOS.laboratorio.golpes;
  const decimal = v => (Math.round(v * 10) / 10).toLocaleString(document.documentElement.lang || 'es');
  function el(etiqueta, clase, texto, datos) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = tr(texto, datos);
    return e;
  }
  const capas = q => ({ e: decimal(q.escudo), b: decimal(q.blindaje), c: decimal(q.casco) });
  // la fila de un grupo de golpes: su cabecera, lo quitado y sus marcas (EMP, CAE)
  function golpe(f) {
    const caja = el('div', `ar-lab-golpe ar-lab-tipo-${f.tipo}`);
    const sector = AR.TEXTOS.barra.sectores[f.sector];
    caja.append(el('b', '', T().golpe, { t: decimal(f.t), de: f.de, a: f.a, arma: tr(f.arma || T().apoyo), n: f.golpes, s: sector ? tr(sector) : f.sector }));
    const abajo = el('div', '', T().quitado, capas(f.quitado));
    if (f.emp) abajo.append(el('small', 'ar-lab-marca', T().emp));
    if (f.cae) abajo.append(el('small', 'ar-lab-marca', T().cae));
    caja.append(abajo);
    return caja;
  }
  function choque(f) {
    const caja = el('div', 'ar-lab-golpe');
    caja.append(el('b', '', T().choque, { t: decimal(f.t), a: f.naves[0], b: f.naves[1], n: f.golpes }));
    for (const [id, q] of Object.entries(f.quitado)) caja.append(el('div', '', T().deNave, { id, ...capas(q) }));
    if (f.caen.length) caja.append(el('small', 'ar-lab-marca', `${tr(T().cae)}: ${f.caen.join(', ')}`));
    return caja;
  }
  const derribo = f => el('div', 'ar-lab-golpe', T().derribo, { t: decimal(f.t), por: f.por, n: f.golpes, de: f.de, arma: tr(f.arma || T().apoyo) });
  const FILAS = { golpe, choque, derribo };
  // lo quitado entre todos los golpes de las filas, por capa
  function total(filas) {
    const t = { escudo: 0, blindaje: 0, casco: 0 };
    for (const f of filas.filter(x => x.clase === 'golpe')) for (const c of AR.CAPAS) t[c] += f.quitado[c];
    return t;
  }
  function monta(contenedor) {
    const panel = el('div', 'ar-lab-golpes');
    contenedor.append(panel);
    function muestra(filas) {
      if (!filas || !filas.length) {
        panel.replaceChildren(el('p', '', filas ? T().nada : T().sinTurno));
        return;
      }
      panel.replaceChildren(el('p', 'ar-lab-total', T().total, capas(total(filas))), ...filas.map(f => FILAS[f.clase](f)));
    }
    return { nodo: panel, muestra, total };
  }
  return Object.freeze({ monta, total });
})();

;
// Fans of Armada · adaptador · el PANEL LATERAL del laboratorio (tarea 903): a la derecha, con dos pestañas, NAVE (el inspector,
// AR.labInspector) y GOLPES (el registro del turno, AR.labGolpes). Solo se ve la elegida; las dos se mantienen al día.
//   AR.labLado.monta(contenedor, { acerca })  →  { nave(ficha | null), golpes(filas | null), muestra(si) }
'use strict';
AR.labLado = (() => {
  function monta(contenedor, al) {
    const T = AR.TEXTOS.laboratorio.pestanas;
    const panel = document.createElement('section');
    panel.className = 'ar-lab-panel ar-lab-lado';
    panel.hidden = true;
    const pestanas = document.createElement('div');
    pestanas.className = 'ar-lab-pestanas';
    panel.append(pestanas);
    contenedor.append(panel);
    const inspector = AR.labInspector.monta(panel, al);
    const golpes = AR.labGolpes.monta(panel);
    const cuerpos = { nave: inspector.nodo, golpes: golpes.nodo };
    const botones = {};
    function elige(id) {
      for (const [k, nodo] of Object.entries(cuerpos)) {
        nodo.hidden = k !== id;
        botones[k].classList.toggle('ar-pulsado', k === id);
        botones[k].setAttribute('aria-pressed', String(k === id));
      }
    }
    for (const id of Object.keys(cuerpos)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ar-boton ar-secundario';
      b.textContent = tr(T[id]);
      b.addEventListener('click', () => elige(id));
      botones[id] = b;
      pestanas.append(b);
    }
    elige('nave');
    return { nave: inspector.muestra, golpes: golpes.muestra, muestra: si => { panel.hidden = !si; } };
  }
  return Object.freeze({ monta });
})();

;
// Fans of Armada · adaptador · las TRAMPAS del laboratorio (tarea 903): un panel pequeño que abre el botón TRAMPAS de la barra del
// tiempo, con un interruptor por trampa y bando (escudo infinito, invencibles, recarga instantánea) y quién manda cada bando (piloto
// automático en las nuestras, IA en las enemigas). No guarda nada: pinta el estado que le dan y avisa de cada cambio.
//   AR.labTrampas.monta(contenedor, { cambia(bando, clave, si) })  →  { muestra(estado), alterna(), oculta() }
//   estado = { jugador: { escudo, invencible, recarga, ia }, enemigo: { … } }; clave = 'escudo' | 'invencible' | 'recarga' | 'ia'
'use strict';
AR.labTrampas = (() => {
  const CLAVES = ['escudo', 'invencible', 'recarga', 'ia'];
  function monta(contenedor, al) {
    const T = AR.TEXTOS.laboratorio.trampas;
    const panel = document.createElement('section');
    panel.className = 'ar-lab-panel ar-lab-trampas';
    panel.hidden = true;
    contenedor.append(panel);
    const botones = { jugador: {}, enemigo: {} };
    for (const bando of ['jugador', 'enemigo']) {
      const titulo = document.createElement('h4');
      titulo.textContent = tr(T[bando]);
      const fila = document.createElement('div');
      fila.className = 'ar-fila';
      for (const clave of CLAVES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ar-boton ar-secundario';
        b.textContent = tr(clave === 'ia' ? T[bando === 'jugador' ? 'piloto' : 'ia'] : T[clave]);
        b.addEventListener('click', () => al.cambia(bando, clave, b.getAttribute('aria-pressed') !== 'true'));
        botones[bando][clave] = b;
        fila.append(b);
      }
      panel.append(titulo, fila);
    }
    function muestra(estado) {
      for (const bando of ['jugador', 'enemigo']) {
        for (const clave of CLAVES) {
          const si = Boolean(estado[bando][clave]);
          botones[bando][clave].setAttribute('aria-pressed', String(si));
          botones[bando][clave].classList.toggle('ar-pulsado', si);
        }
      }
    }
    return { muestra, alterna: () => { panel.hidden = !panel.hidden; }, oculta: () => { panel.hidden = true; } };
  }
  return Object.freeze({ monta, CLAVES });
})();

;
// Fans of Armada · adaptador · el ALMACÉN del laboratorio (tarea 903): el montaje (sus piezas) guardado en este navegador, para que no
// se pierda al recargar. Clave propia (la de AJUSTES.guardado con «-laboratorio»), nada compartido con otros juegos ni con la campaña
// y sin datos personales. Lo leído no se da por bueno: quien lo usa lo pasa por AR.montajes.validas.
'use strict';
AR.almacenLab = {
  CLAVE: `${AJUSTES.guardado}-laboratorio`,
  // las piezas guardadas, o null si no hay. Resultado: AR.ok(piezas | null), o 'almacen-ilegible'
  lee() {
    try {
      const texto = localStorage.getItem(AR.almacenLab.CLAVE);
      return AR.ok(texto ? JSON.parse(texto) : null);
    } catch (e) {
      return AR.error('almacen-ilegible', { motivo: String(e) });
    }
  },
  // guarda las piezas. Resultado: AR.ok(piezas), o 'almacen-lleno' si el navegador no deja (se sigue con las de memoria)
  guarda(piezas) {
    try {
      localStorage.setItem(AR.almacenLab.CLAVE, JSON.stringify(piezas));
      return AR.ok(piezas);
    } catch (e) {
      return AR.error('almacen-lleno', { motivo: String(e) });
    }
  },
};

;
// Fans of Armada · adaptador · el MONTAJE del laboratorio (tarea 903): el panel con las naves puestas (de los dos bandos) y, de la elegida,
// listas desplegables para su bando, casco, facción, capitán, el módulo de cada hueco, el arma de cada torre y si es diana. No guarda nada:
// pinta las piezas que le dan y avisa de cada cambio por las funciones de `al`.
//   AR.labMontaje.monta(contenedor, cfg, al)  →  { muestra(piezas, elegida, error, vistaLimpia), oculta() }
//   al = { anade(tipo: 'jugador' | 'enemigo' | 'diana'), elige(i), cambia(i, campo, valor), quita(i), duplica(i), vacia(), carga(id de
//   AR.montajes.IDS), limpia() (alterna la vista limpia y devuelve cómo queda), empieza(), salir() }
//   cambia: campo 'bando' | 'casco' | 'faccion' | 'capitan' | 'diana', o ['modulos', hueco] / ['armas', torre]; valor null = de serie o vacío
'use strict';
AR.labMontaje = (() => {
  const T = () => AR.TEXTOS.laboratorio;
  const NADA = '';   // el valor de la opción «de serie», «sin capitán» o «vacío» en las listas
  function el(etiqueta, clase, texto, datos) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = tr(texto, datos);
    return e;
  }
  function boton(texto, pulsa, clase = '') {
    const b = el('button', `ar-boton ${clase}`, texto);
    b.type = 'button';
    b.addEventListener('click', pulsa);
    return b;
  }
  // una lista desplegable con su rótulo: opciones = [[valor, texto]], elegido = el valor que lleva
  function lista(rotulo, datos, opciones, elegido, alCambiar) {
    const caja = el('label', 'ar-lab-campo');
    caja.append(el('span', '', rotulo, datos));
    const s = document.createElement('select');
    for (const [valor, texto] of opciones) s.append(Object.assign(document.createElement('option'), { value: valor, textContent: tr(texto) }));
    s.value = elegido ?? NADA;
    s.addEventListener('change', () => alCambiar(s.value === NADA ? null : s.value));
    caja.append(s);
    return caja;
  }

  function monta(contenedor, cfg, al) {
    const panel = el('section', 'ar-lab-panel ar-lab-montaje');
    panel.hidden = true;
    contenedor.append(panel);
    const nombres = o => Object.entries(o).map(([id, x]) => [id, x.nombre]);
    // los campos de la nave elegida: bando, casco, facción, capitán, diana y, por cada hueco y cada torre de su casco, su módulo y su arma
    function campos(p, i) {
      const casco = cfg.cascos[p.casco];
      const cambia = campo => v => al.cambia(i, campo, v);
      const deSerie = (arma) => `${tr(T().deSerie)} (${tr(cfg.armas[arma].nombre)})`;
      const modulos = [[NADA, T().vacio], ...Object.entries(cfg.modulos).map(([id, m]) => [id, m.corto])];
      const diana = el('label', 'ar-lab-campo ar-lab-diana');
      const marca = Object.assign(document.createElement('input'), { type: 'checkbox', checked: Boolean(p.diana) });
      marca.addEventListener('change', () => al.cambia(i, 'diana', marca.checked));
      diana.append(marca, el('span', '', T().campos.diana));
      return [
        lista(T().campos.bando, null, Object.entries(T().bandos), p.bando, cambia('bando')),
        lista(T().campos.casco, null, nombres(cfg.cascos), p.casco, cambia('casco')),
        lista(T().campos.faccion, null, [[NADA, T().deSerie], ...Object.entries(T().facciones)], p.faccion, cambia('faccion')),
        lista(T().campos.capitan, null, [[NADA, T().sinCapitan], ...nombres(cfg.capitanes)], p.capitan, cambia('capitan')),
        ...(p.bando === 'enemigo' ? [diana] : []),
        ...Array.from({ length: casco.huecos ?? 0 }, (_, h) => lista(T().campos.hueco, { n: h + 1 }, modulos, p.modulos[h], cambia(['modulos', h]))),
        ...casco.torres.map((t, k) => lista(T().campos.torre, { n: k + 1 }, [[NADA, deSerie(t.arma)], ...nombres(cfg.armas)], p.armas[k], cambia(['armas', k]))),
      ];
    }
    // piezas: las del montaje ({ bando, casco, faccion, capitan, modulos, armas, diana, x, y, orientacion }); elegida: su índice o -1;
    // error: el de AR.laboratorio.combate si no se puede empezar, o null
    function muestra(piezas, elegida, error, vistaLimpia = false) {
      const naves = piezas.map((p, i) => {
        const b = boton(p.diana ? T().filaDiana : T().fila, () => al.elige(i), `ar-secundario ar-lab-nave ar-lab-${p.bando}`);
        b.textContent = tr(p.diana ? T().filaDiana : T().fila, { n: i + 1, c: tr(cfg.cascos[p.casco].nombre) });
        b.classList.toggle('ar-elegida', i === elegida);
        return b;
      });
      const anade = el('div', 'ar-fila');
      anade.append(...['jugador', 'enemigo', 'diana'].map(t => boton(T().anade[t], () => al.anade(t), 'ar-secundario')));
      const navesPuestas = el('div', 'ar-lab-naves');
      navesPuestas.append(...naves);
      const p = piezas[elegida];
      const editor = el('div', 'ar-lab-editor');
      if (p) {
        const acciones = el('div', 'ar-fila ar-lab-acciones');
        acciones.append(boton(T().duplicar, () => al.duplica(elegida), 'ar-secundario'), boton(T().quitar, () => al.quita(elegida), 'ar-secundario'));
        editor.append(...campos(p, elegida), acciones);
      }
      const hechos = lista(T().hecho, null, [[NADA, T().elegirHecho], ...AR.montajes.IDS.map(id => [id, T().hechos[id]])], NADA, id => { if (id) al.carga(id); });
      const vaciar = boton(T().vaciar, al.vacia, 'ar-secundario');
      vaciar.disabled = !piezas.length;
      const arriba = el('div', 'ar-lab-hechos');
      const limpia = boton(T().limpia, () => limpia.classList.toggle('ar-pulsado', al.limpia()), 'ar-secundario');
      limpia.classList.toggle('ar-pulsado', vistaLimpia);
      arriba.append(hechos, vaciar, limpia);
      const empezar = boton(T().empezar, al.empieza);
      empezar.disabled = Boolean(error);
      const abajo = el('div', 'ar-fila');
      abajo.append(boton(T().salir, al.salir, 'ar-secundario'), empezar);
      const aviso = error ? el('p', 'ar-lab-error', T().errores[error] || T().errores.otro, { e: error }) : null;
      panel.replaceChildren(...[el('h3', '', T().titulo), el('p', 'ar-lab-ayuda', T().ayuda), arriba, anade, navesPuestas, editor, aviso, abajo].filter(Boolean));
      panel.hidden = false;
    }
    return { muestra, oculta: () => { panel.hidden = true; } };
  }
  return Object.freeze({ monta });
})();

;
// Fans of Armada · PRINCIPAL del LABORATORIO (tarea 903): la composición del modo laboratorio, que principal.js monta al pulsar LABORATORIO
// en el inicio (solo en modo desarrollo). Lleva el montaje (las piezas, la elegida y ponerlas en el mapa pulsando y arrastrando), une el
// tiempo (AR.labTiempo), el panel lateral (AR.labLado: inspector y registro de golpes) y las trampas (AR.labTrampas) con el combate de
// los casos de uso, y da a cada nave la facción elegida para su modelo. El montaje se guarda en el navegador (AR.almacenLab). Las reglas
// del montaje son de AR.laboratorio y AR.montajes; el combate es el de la partida (AR.Combate).
//   AR.creaLaboratorio({ cfg, ui, dibuja, acerca, al })  →  ver lo que devuelve, al final
//   al = { empieza(piezas), salir(), repite(), montaje(), repinta(), trampea(bando, trampas), pilota(bando, si) }: empezar el combate (también
//   REINICIAR), volver al inicio, repetir el último turno, volver al montaje, repintar lo que se ve (al cambiar la vista limpia) y
//   pasar a los casos de uso las trampas y quién manda
'use strict';
AR.creaLaboratorio = ({ cfg, ui, dibuja, acerca, al }) => {
  const L = AR.laboratorio;
  const GIRO = 20;   // unidades de mapa que hay que arrastrar desde donde se pone una nave para girarla
  const guardadas = AR.almacenLab.lee();
  let piezas = AR.montajes.validas(cfg, guardadas.ok ? guardadas.valor : null);   // el montaje de la última vez, si sigue valiendo
  let elegida = piezas.length ? 0 : -1;
  // las trampas de cada bando y si lo manda la IA (de serie, solo al enemigo)
  let trampas = { jugador: { escudo: false, invencible: false, recarga: false, ia: false }, enemigo: { escudo: false, invencible: false, recarga: false, ia: true } };
  let agarre = null;        // { tipo: 'mueve' | 'gira', ancla }: lo que hace el arrastre en el montaje
  let inspeccionada = null; // el id de la nave del inspector
  let ultimo = null;        // el último turno jugado ({ resultado, duracion }), para repetirlo
  let limpia = false;       // la vista limpia: los modelos solos, sin escudos ni barras
  let facciones = {};       // id de nave -> la facción de su pieza (null: la de serie)

  const montaje = AR.labMontaje.monta(ui, cfg, {
    anade(tipo) {
      const bando = tipo === 'jugador' ? 'jugador' : 'enemigo';
      piezas = [...piezas, L.nueva(cfg, tipo, piezas.filter(p => p.bando === bando).length)];
      elegida = piezas.length - 1;
      pintaMontaje();
    },
    elige(i) {
      elegida = i;
      pintaMontaje();
    },
    cambia(i, campo, valor) {
      cambiaPieza(i, campo, valor);
      pintaMontaje();
    },
    quita(i) {
      piezas = piezas.filter((_, k) => k !== i);
      elegida = Math.min(elegida, piezas.length - 1);
      pintaMontaje();
    },
    // otra igual, un poco apartada para que no nazca encima
    duplica(i) {
      const p = piezas[i];
      piezas = [...piezas, L.cambia(cfg, { ...p, modulos: [...p.modulos], armas: [...p.armas] }, 'sitio', { x: p.x + 60, y: p.y + 60 })];
      elegida = piezas.length - 1;
      pintaMontaje();
    },
    vacia() {
      piezas = [];
      elegida = -1;
      pintaMontaje();
    },
    carga(id) {
      const r = AR.montajes.piezas(cfg, id);
      if (!r.ok) return;
      piezas = r.valor;
      elegida = 0;
      pintaMontaje();
    },
    empieza,
    limpia: alternaLimpia,
    salir() {
      montaje.oculta();
      al.salir();
    },
  });
  const lado = AR.labLado.monta(ui, { acerca });
  const panelTrampas = AR.labTrampas.monta(ui, {
    cambia(bando, clave, si) {
      trampas = { ...trampas, [bando]: { ...trampas[bando], [clave]: si } };
      aplicaTrampas();
      al.repinta();   // las barras y el inspector, con el escudo o el casco que acaba de rellenar
    },
  });
  const tiempo = AR.labTiempo.monta(ui, { repite: () => al.repite(), montaje: () => al.montaje(), reinicia: empieza, trampas: () => panelTrampas.alterna(), limpia: alternaLimpia });

  function alternaLimpia() {
    limpia = !limpia;
    al.repinta();
    return limpia;
  }
  // empieza (o reinicia) el combate con las piezas del montaje, con las trampas y los mandos que haya puestos
  function empieza() {
    montaje.oculta();
    tiempo.corta();
    ultimo = null;
    inspeccionada = null;
    al.empieza(piezas);
    aplicaTrampas();
  }
  // lleva a los casos de uso las trampas y quién manda cada bando, y pinta su panel
  function aplicaTrampas() {
    for (const bando of ['jugador', 'enemigo']) {
      al.trampea(bando, trampas[bando]);
      al.pilota(bando, trampas[bando].ia);
    }
    panelTrampas.muestra(trampas);
  }

  function cambiaPieza(i, campo, valor) {
    piezas = piezas.map((p, k) => (k === i ? L.cambia(cfg, p, campo, valor) : p));
  }
  // las fotos de las piezas que se pueden montar (la que no vale, con un módulo que su casco no admite, no se pinta)
  function fotos() {
    const ids = L.ids(piezas);
    return piezas.map((p, i) => L.nave(cfg, p, ids[i])).filter(r => r.ok).map(r => r.valor.foto());
  }
  // el montaje: el panel y el mapa con las naves puestas (la elegida, con su aro y sus arcos)
  function pintaMontaje() {
    const ids = L.ids(piezas);
    facciones = Object.fromEntries(piezas.map((p, i) => [ids[i], p.faccion]));
    AR.almacenLab.guarda(piezas);   // si el navegador no deja, se sigue con las de memoria
    const r = L.combate(cfg, piezas);
    montaje.muestra(piezas, elegida, r.ok ? null : r.error, limpia);
    dibuja({ mapa: cfg.mapa, naves: fotos(), arcos: true, seleccionada: ids[elegida] ?? null });
  }
  // pulsar en el mapa del montaje: sobre una nave, se elige y se agarra para moverla; en otro sitio, la elegida va ahí y el arrastre la gira
  function pulsa(p) {
    const ids = L.ids(piezas);
    const debajo = L.bajo(p, fotos());
    if (debajo) {
      elegida = ids.indexOf(debajo.id);
      agarre = { tipo: 'mueve' };
    } else if (piezas[elegida]) {
      cambiaPieza(elegida, 'sitio', p);
      agarre = { tipo: 'gira', ancla: p };
    }
    pintaMontaje();
  }
  function arrastra(p) {
    if (!agarre || !piezas[elegida]) return;
    if (agarre.tipo === 'mueve') cambiaPieza(elegida, 'sitio', p);
    else if (AR.geo.dist(agarre.ancla, p) > GIRO) cambiaPieza(elegida, 'orientacion', AR.geo.rumbo(agarre.ancla, p));
    pintaMontaje();
  }
  // el panel lateral: la foto de la nave inspeccionada en estas naves (las del plan o las del cuadro que se ve; sin ella, la
  // seleccionada) y los golpes del último turno hasta la fracción `avance` (de 0 a 1; sin ella, el turno entero)
  function inspecciona(naves, seleccionada, avance) {
    const n = naves.find(x => x.id === inspeccionada) || naves.find(x => x.id === seleccionada);
    lado.nave(n ? L.ficha(n, cfg) : null);
    if (!ultimo) return lado.golpes(null);
    const hasta = avance === undefined ? Infinity : Math.floor(avance * ultimo.resultado.cuadros.length) * cfg.turno.paso;
    lado.golpes(AR.registro.de(ultimo.resultado.sucesos, naves, hasta));
  }
  return {
    // entra en el montaje (con las piezas de la vez anterior)
    monta() {
      tiempo.corta();
      tiempo.muestra(false);
      lado.muestra(false);
      panelTrampas.oculta();
      agarre = null;
      pintaMontaje();
    },
    pulsa,
    arrastra,
    suelta() { agarre = null; },
    // tocar una nave en el combate la lleva al inspector. Devuelve 'nueva' si pasa a inspeccionarse, 'misma' si ya lo estaba o null
    toca(p, naves) {
      const n = L.bajo(p, naves);
      if (!n) return null;
      const antes = inspeccionada;
      inspeccionada = n.id;
      return antes === n.id ? 'misma' : 'nueva';
    },
    // cada vez que se pinta el combate: el panel lateral al día y la barra del tiempo (repetir, si ya hay un turno jugado). `avance`:
    // por dónde va el turno que se reproduce (sin él, se planifica y el registro enseña el turno entero)
    enCombate(naves, seleccionada, avance) {
      tiempo.muestra(true, Boolean(ultimo), limpia);
      lado.muestra(true);
      inspecciona(naves, seleccionada, avance);
    },
    // las naves con la facción de su pieza, para su modelo 3D
    viste: naves => naves.map(n => (Object.hasOwn(facciones, n.id) ? { ...n, faccion: facciones[n.id] } : n)),
    // reproduce un turno con los mandos del tiempo (y lo guarda para repetirlo)
    reproduce(resultado, duracion, pinta, alAcabar) {
      ultimo = { resultado, duracion };
      tiempo.reproduce(resultado, cfg, duracion, pinta, alAcabar);
    },
    // vuelve a reproducir el último turno, igual: el combate ya está después de él
    repite(pinta, alAcabar) {
      if (!ultimo) return false;
      tiempo.reproduce(ultimo.resultado, cfg, ultimo.duracion, pinta, alAcabar);
      return true;
    },
    pausado: () => tiempo.pausado(),
    limpia: () => limpia,
    // al salir del laboratorio se esconde todo lo suyo
    oculta() {
      tiempo.corta();
      montaje.oculta();
      lado.muestra(false);
      panelTrampas.oculta();
      tiempo.muestra(false);
    },
  };
};

;
// Fans of Armada · PRINCIPAL: la composición. Crea los casos de uso con las cifras y los une con el lienzo, el puntero, el teclado y la
// pantalla. Lleva las fases del juguete: elegir la escuadra, planificar (seleccionar nave, dar la orden, arrastrar sus pasos por sus asas,
// añadir o quitar pasos, la barra de la nave y marcar el blanco), ver la ejecución animada y vuelta a planificar o final.
'use strict';
NUCLEO.alCargar(() => {
  const lienzo = document.getElementById('cv');
  const c = lienzo.getContext('2d');
  const casos = AR.creaCasos(ARMADA);
  const REPRODUCCION = 4000;   // lo que dura en pantalla la ejecución de un turno, en milisegundos
  const ARRASTRE = 25;         // a partir de cuántas unidades de mapa (con el mapa entero) un arrastre elige el ángulo
  let fase = 'elige';
  let menuEscudo = false;   // si el mini menú del escudo de la nave seleccionada está abierto
  let escenario = null;   // el id del escenario de campaña que se juega (en ARMADA.campana), o null en la escaramuza
  let flota = null;   // la flota de la campaña (AR.astillero), la de la partida guardada o la de partida del escenario
  // los cascos en 3D con su modelo (AR.modelosMapa), salvo con ?vista=plano o sin WebGL. Se crea al pintar la primera vez (fuera del modo
  // desarrollo no se pinta nada) y, al llegar un modelo, se repinta el plan si se está planificando (la ejecución ya pinta a cada cuadro)
  const PLANO = new URLSearchParams(location.search).get('vista') === 'plano';
  let modelos;
  let zoom = null;     // los gestos de la cámara (AR.zoom): acercar, mover y VER TODO; se monta solo en modo desarrollo
  let ultima = null;   // la última vista pintada, para repintarla cuando se mueve la cámara (también fuera de la planificación)
  let lab = null;      // el laboratorio (AR.creaLaboratorio) mientras se está en él; null en la escaramuza y la campaña
  let laboratorioHecho = null;   // el laboratorio, creado la primera vez que se entra (conserva el montaje)
  let seleccionAnimada = null;   // la nave seleccionada mientras se anima el turno (para el inspector del laboratorio)
  function dibuja(vista) {
    if (modelos === undefined) modelos = PLANO ? null : AR.modelosMapa.crea(ARMADA.mapa, ARMADA.aspecto, lienzo, alLlegarModelo);
    ultima = vista;
    const camara = zoom ? zoom.vista() : AR.camara.entera();
    const conCamara = { ...vista, matriz: AR.camara.matriz(camara), limpia: Boolean(lab) && lab.limpia() };
    const encuadre = { matriz: conCamara.matriz, ventana: AR.camara.ventana(camara, ARMADA.mapa) };
    const naves = lab ? lab.viste(vista.naves) : vista.naves;   // en el laboratorio, cada nave con la facción de su pieza
    AR.pintar.dibuja(c, modelos ? { ...conCamara, modelos: { puestas: modelos.dibuja(naves, encuadre) } } : conCamara);
  }
  // al llegar un modelo se repinta lo que se ve si está quieto: el plan o el montaje del laboratorio (la ejecución ya pinta a cada cuadro)
  function alLlegarModelo() {
    if (fase === 'plan') pintaPlan();
    else if (fase === 'monta' && ultima) dibuja(ultima);
  }
  let agarre = null;           // lo que se está arrastrando: { tipo: 'giro' | 'sitio' | 'mapa', indice, ancla } (indice: el paso; ancla: dónde se pulsó)

  function quitaCarga() {
    const carga = document.getElementById('carga');
    if (carga) carga.remove();
    NUCLEO.listo();   // la splash de core espera a esto para irse
  }
  // qué frase toca mientras se planifica, según lo que tarde la orden en cumplirse
  function frasePlan(v) {
    const p = v.prevision;
    if (v.suelta) return { fase: 'deriva' };
    if (!v.orden || p.turnos === 0) return { fase: 'plan' };
    if (p.turnos === null) return { fase: 'muyLejos', datos: { t: ARMADA.movimiento.previstos } };
    if (p.turnos === 1) return { fase: 'ya' };
    return { fase: v.tarda ? 'lejos' : 'cerca', datos: { t: p.turnos } };
  }
  function pintaPlan() {
    const v = casos.vista().valor;
    const frase = frasePlan(v);
    dibuja({ mapa: ARMADA.mapa, naves: v.naves, arcos: true, seleccionada: v.seleccionada, orden: v.orden, prevision: v.prevision,
      otras: v.otras, blanco: v.blanco, suelta: v.suelta, maxPasos: ARMADA.ruta.pasos, proyectiles: v.proyectiles, avisan: v.avisan, chatarra: v.chatarra.piezas,
      mision: v.mision });
    AR.pantalla.estado(v.turno, frase.fase, frase.datos, true);
    AR.pantalla.chatarra(v.chatarra.recogida);
    AR.pantalla.objetivo(v.mision && v.mision.objetivo, escenario, v.mision && v.mision.quedan);
    AR.pantalla.viaje(v.orden ? v.orden.modo : null);
    const nave = v.escuadra.find(n => n.id === v.seleccionada);
    AR.pantalla.barra({ orden: !!v.orden, suelta: v.suelta, fuego: nave.fuego, escudo: nave.escudo, menuEscudo, capitan: nave.capitan, formacion: nave.formacion });
    AR.pantalla.escuadra(v.escuadra, v.seleccionada, selecciona);
    if (lab) lab.enCombate(v.naves, v.seleccionada);
  }
  // elegir la nave que se manda: pulsándola, en la lista o con el tabulador
  function selecciona(id) {
    if (fase === 'plan' && casos.selecciona(id).ok) pintaPlan();
  }
  // el tabulador salta de nave mientras se planifica, salvo con un botón enfocado: así se sigue llegando a ellos con el teclado
  function tecla(ev) {
    if (ev.key !== 'Tab' || fase !== 'plan' || ev.target.closest('button')) return;
    ev.preventDefault();
    if (casos.siguiente().ok) pintaPlan();
  }
  // la barra de la nave seleccionada: frenar, borrar la orden (a la deriva) y no disparar (o volver a disparar)
  function enPlan(hacer) {
    if (fase === 'plan' && hacer().ok) pintaPlan();
  }
  const BARRA = {
    frena: () => enPlan(() => casos.frena()),
    suelta: () => enPlan(() => casos.suelta()),
    fuego: () => enPlan(() => {
      const v = casos.vista().valor;
      return casos.fuego(!v.escuadra.find(n => n.id === v.seleccionada).fuego);
    }),
    // la nave entra en la formación o sale de ella
    formacion: () => enPlan(() => {
      const v = casos.vista().valor;
      return casos.forma(!v.escuadra.find(n => n.id === v.seleccionada).formacion);
    }),
    // la habilidad del capitán se pide o se retira para este turno
    capitan: () => enPlan(() => {
      const v = casos.vista().valor;
      return casos.habilidad(!v.escuadra.find(n => n.id === v.seleccionada).capitan.pedida);
    }),
    // el botón del escudo abre o cierra su mini menú
    escudo: () => enPlan(() => {
      menuEscudo = !menuEscudo;
      return AR.ok(menuEscudo);
    }),
    // cada sector del mini menú se enciende o se apaga (su carga pasa a los demás)
    sector: s => enPlan(() => {
      const v = casos.vista().valor;
      return casos.enciende(s, v.escuadra.find(n => n.id === v.seleccionada).escudo.apagados.includes(s));
    }),
  };
  // el botón de viaje: rápido, mantener frente y, si hay un blanco marcado, mantener el ángulo con él; y vuelta a empezar
  function cambiaViaje() {
    const v = fase === 'plan' ? casos.vista().valor : null;
    if (!v || !v.orden) return;
    const modos = v.blanco ? ['rapido', 'frente', 'blanco'] : ['rapido', 'frente'];
    const siguiente = modos[(modos.indexOf(v.orden.modo) + 1) % modos.length];
    if (casos.viaja(siguiente).ok) pintaPlan();
  }
  function trasElTurno(ganador) {
    if (!ganador) {
      fase = 'plan';
      pintaPlan();
      return;
    }
    fase = 'fin';
    menuEscudo = false;
    zoom.entera();   // el cartel del final y lo que sigue ven el mapa entero
    const v = casos.vista().valor;
    AR.pantalla.estado(v.turno - 1, fase);
    AR.pantalla.objetivo(v.mision && v.mision.objetivo, escenario);
    if (lab) {
      AR.pantalla.fin(ganador, laboratorio, null, { c: v.chatarra.recogida });
      return;
    }
    if (escenario) {
      const e = ARMADA.campana[escenario];
      const propias = v.naves.filter(n => n.bando === 'jugador' && !n.escolta);   // el convoy no es de la flota
      flota = AR.astillero.trasCombate(flota, propias, v.chatarra.recogida, ARMADA, ganador === 'jugador');   // ninguna se pierde (ADR 361)
      if (ganador === 'jugador') flota = AR.astillero.gana(flota, e, ARMADA);
      AR.almacen.guarda(flota);   // si el navegador no deja guardar, se sigue con la flota de memoria
      AR.pantalla.fin(ganador, () => astillero(e.oferta), escenario, { c: v.chatarra.recogida });
      return;
    }
    AR.pantalla.fin(ganador, empieza, null, { c: v.chatarra.recogida });
  }
  let misionEnCurso = null;   // la misión que se pinta mientras se anima el turno
  function pintaEjecucion(vista) {
    dibuja({ ...vista, mision: misionEnCurso });
    AR.pantalla.chatarra(vista.recogida);
    AR.pantalla.progreso(vista.avance);
    if (lab) lab.enCombate(vista.naves, seleccionAnimada, vista.avance);
  }
  function confirma() {
    if (fase !== 'plan') return;
    const conOrden = casos.vista().valor.escuadra.some(n => n.viva && n.marca !== 'sin');
    misionEnCurso = casos.vista().valor.mision;
    const r = casos.confirma();
    if (!r.ok) return;
    fase = 'anima';
    menuEscudo = false;
    AR.pantalla.estado(casos.vista().valor.turno - 1, conOrden ? 'anima' : 'quieta');
    seleccionAnimada = casos.vista().valor.seleccionada;
    if (lab) lab.reproduce(r.valor, REPRODUCCION, pintaEjecucion, () => trasElTurno(r.valor.ganador));
    else AR.animacion.reproduce(r.valor, ARMADA, REPRODUCCION, pintaEjecucion, () => trasElTurno(r.valor.ganador));
  }

  // pulsar en el punto `p` del mapa (AR.zoom ya ha deshecho el estirado del lienzo y la cámara): sobre el «+» o la «✕» se añade o
  // quita un paso; sobre un asa de un paso se agarra; sobre un enemigo, la seleccionada le da prioridad de fuego (o se la quita si ya la
  // tenía); sobre una nave propia, se selecciona; en el mapa, una orden nueva en ese sitio (la nave conserva el ángulo que tiene ahora)
  function pulsa(p) {
    if (fase === 'monta') return lab.pulsa(p);
    if (lab && fase === 'anima' && ultima && lab.toca(p, ultima.naves)) return lab.enCombate(ultima.naves, seleccionAnimada, ultima.avance);   // en pausa
    if (fase !== 'plan') return;
    const v = casos.vista().valor;
    const que = AR.puntero.queAgarra(p, { ...v, maxPasos: ARMADA.ruta.pasos });
    // en el laboratorio, el primer toque a un enemigo solo lo inspecciona; el segundo ya le da prioridad de fuego, como siempre
    if (lab && lab.toca(p, v.naves) === 'nueva' && que.tipo === 'enemigo') return pintaPlan();
    if (que.tipo === 'nave') return selecciona(que.id);
    if (que.tipo === 'mas') return enPlan(() => casos.anadePaso());
    if (que.tipo === 'quita') return enPlan(() => casos.quitaPaso());
    if (que.tipo === 'enemigo') casos.apunta(v.blanco === que.id ? null : que.id);
    else agarre = { tipo: que.tipo, indice: que.indice, ancla: p };
    if (que.tipo === 'mapa') casos.planifica(p);
    pintaPlan();
  }
  // lo que hace cada arrastre con la orden, según lo agarrado (el giro y el sitio, del paso agarrado)
  const ARRASTRES = {
    giro: (p, orden) => casos.gira(agarre.indice, AR.geo.rumbo(AR.puntero.pasos(orden)[agarre.indice], p)),
    sitio: p => casos.mueve(p, agarre.indice),
    // el umbral es de pantalla: con la vista acercada, en unidades de mapa es menor
    mapa: (p, orden) => (AR.geo.dist(agarre.ancla, p) < ARRASTRE / zoom.vista().z ? AR.ok(orden) : casos.planifica(agarre.ancla, AR.geo.rumbo(agarre.ancla, p))),
  };
  function arrastra(p) {
    if (fase === 'monta') return lab.arrastra(p);
    if (fase !== 'plan' || !agarre) return;
    const orden = casos.orden().valor;
    if (orden && ARRASTRES[agarre.tipo](p, orden).ok) pintaPlan();
  }
  function suelta() {
    agarre = null;
    if (lab) lab.suelta();
  }

  // la cabecera sin escuadra, chatarra ni objetivo, para las pantallas fuera del combate
  function cabeceraLimpia() {
    AR.pantalla.estado(1, fase);
    AR.pantalla.escuadra(null);
    AR.pantalla.chatarra(0);
    AR.pantalla.objetivo(null);
  }
  // la pantalla de inicio: escaramuza o campaña
  function inicio() {
    fase = 'elige';
    menuEscudo = false;
    escenario = null;
    if (lab) lab.oculta();
    lab = null;
    cabeceraLimpia();
    AR.pantalla.inicio(empieza, campana, NUCLEO.desarrollo ? laboratorio : null);
  }
  // el laboratorio (tarea 903): el montaje, con las naves de la vez anterior; EMPEZAR juega con ellas y las reglas de la partida
  function laboratorio() {
    lab = laboratorioHecho = laboratorioHecho || AR.creaLaboratorio({ cfg: ARMADA, ui: document.getElementById('ar-ui'), dibuja,
      acerca: id => { const n = ultima && ultima.naves.find(x => x.id === id); if (n) zoom.centra(n, ARMADA.camara.maximo * 0.8); },
      al: {
        empieza(piezas) {
          if (!casos.monta(piezas).ok) return laboratorio();
          AR.pantalla.cierraCartel();   // el del final, si se reinicia desde él
          fase = 'plan';
          zoom.entera();
          pintaPlan();
        },
        salir: inicio,
        montaje: laboratorio,
        // repinta lo que se ve con sus cifras de ahora: el plan entero, o la última vista (el montaje o el turno en pausa)
        repinta: () => { if (fase === 'plan') pintaPlan(); else if (ultima) dibuja(ultima); },
        trampea: (bando, trampas) => casos.trampea(bando, trampas),
        pilota: (bando, si) => casos.pilota(bando, si),
        // el último turno otra vez, desde el plan que le sigue o desde el final
        repite() {
          if (fase !== 'plan' && fase !== 'fin') return;
          const antes = fase;
          fase = 'anima';
          menuEscudo = false;
          AR.pantalla.cierraCartel();   // el del final vuelve a salir al acabar
          if (!lab.repite(pintaEjecucion, () => trasElTurno(antes === 'fin' ? casos.vista().valor.ganador : ''))) fase = antes;
        },
      } });
    fase = 'monta';
    menuEscudo = false;
    escenario = null;
    AR.pantalla.cierraCartel();   // el del final, si se viene de él por MONTAJE
    cabeceraLimpia();
    zoom.entera();
    lab.monta();
  }
  // la flota guardada si vale; si no (no hay, o está mal), la de partida de la campaña
  function flotaGuardada() {
    const leida = AR.almacen.lee();
    const valida = leida.ok && leida.valor ? AR.astillero.valida(leida.valor, ARMADA) : null;
    return valida && valida.ok ? valida.valor : AR.astillero.nueva(ARMADA);
  }
  // el astillero tras el escenario: cada acción rehace la flota (y la guarda al salir); oferta = la del escenario
  function astillero(oferta) {
    let vendidos = [];
    let elegido = null;
    const pinta = () => AR.pantalla.astillero({ flota, cascos: ARMADA.cascos, modulos: ARMADA.modulos, oferta, vendidos, elegido }, acciones);
    const acciones = {
      repara(i, capa) {
        const r = AR.astillero.repara(flota, i, capa);
        if (r.ok) flota = r.valor;
        pinta();
      },
      elige(i, hueco) {
        elegido = { nave: i, hueco };
        pinta();
      },
      monta(modulo) {
        const r = elegido ? AR.astillero.monta(flota, elegido.nave, elegido.hueco, modulo, oferta, vendidos, ARMADA) : null;
        if (r && r.ok) ({ flota, vendidos } = r.valor);
        pinta();
      },
      // da a esa nave uno de los huecos de más del premio del jefe
      amplia(i) {
        const r = AR.astillero.amplia(flota, i);
        if (r.ok) flota = r.valor;
        pinta();
      },
      // al salir se guarda; con el sistema acabado sale su final: VOLVER al mapa con la flota guardada (sus huecos de más, para el
      // siguiente sistema) o CAMPAÑA NUEVA
      salir() {
        AR.almacen.guarda(flota);
        if (AR.sistema.acabado(flota, ARMADA)) AR.pantalla.finSistema(mapa, nueva);
        else mapa();
      },
    };
    pinta();
  }
  // la campaña: el mapa del sistema, con la flota de memoria o, la primera vez, la guardada (si no se pudo guardar, no se pierde lo jugado)
  function campana() {
    flota = flota ?? flotaGuardada();
    mapa();
  }
  // una campaña nueva: la flota de partida, guardada, y al mapa
  function nueva() {
    flota = AR.astillero.nueva(ARMADA);
    AR.almacen.guarda(flota);
    mapa();
  }
  // el mapa del sistema: jugar el nodo que toca, empezar una campaña nueva o volver al inicio
  function mapa() {
    fase = 'elige';
    menuEscudo = false;
    escenario = null;
    cabeceraLimpia();
    AR.pantalla.mapa({ nodos: AR.sistema.nodos(flota, ARMADA), naves: flota.naves.length, chatarra: flota.chatarra, actual: AR.sistema.actual(flota, ARMADA), acabado: AR.sistema.acabado(flota, ARMADA) }, {
      juega,
      nueva,
      volver: inicio,
    });
  }
  // un escenario de la campaña: su cartel y, al pulsar EMPEZAR, su combate con la flota
  function juega(id) {
    const e = ARMADA.campana[id];
    AR.pantalla.escenario(id, { t: e.objetivo.turnos, r: e.refuerzos[0]?.turno, l: e.limite, a: e.apoyo?.cada }, () => {
      if (!casos.empieza(AR.astillero.pedidas(flota, ARMADA), e.enemigas, e).ok) {   // una flota que no sirve: se vuelve a la de partida
        flota = AR.astillero.nueva(ARMADA);
        AR.almacen.guarda(flota);
        mapa();
        return;
      }
      escenario = id;
      fase = 'plan';
      zoom.entera();   // cada combate empieza viendo el mapa entero
      pintaPlan();
    });
  }
  // la escaramuza: elegir las dos escuadras
  function empieza() {
    fase = 'elige';
    menuEscudo = false;
    escenario = null;
    AR.pantalla.estado(1, fase);
    AR.pantalla.escuadra(null);
    AR.pantalla.elige(ARMADA.cascos, ARMADA.capitanes, ARMADA.modulos, ARMADA.turno.duracion, ARMADA.combate.maxNaves, (propias, enemigas) => {
      if (!casos.empieza(propias, enemigas.length ? enemigas : propias).ok) return;
      fase = 'plan';
      zoom.entera();
      pintaPlan();
    });
  }

  AR.encaje.monta({ caja: document.getElementById('stage'), capa: document.getElementById('ar-ui'), aviso: document.getElementById('ar-gira'),
    tactil: !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) });
  AR.pantalla.monta(document.getElementById('ar-ui'), confirma, cambiaViaje, BARRA);
  c.fillStyle = AR.pintar.COLOR.fondo;
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  // prototipo: fuera del modo desarrollo (localhost o ?dev=1) solo sale el aviso
  if (!NUCLEO.desarrollo) {
    AR.pantalla.cerrado();
    quitaCarga();
    return;
  }
  // un dedo o el botón izquierdo juegan mientras se planifica; dos dedos, la rueda o los botones derecho y central mueven la cámara
  zoom = AR.zoom.monta({ lienzo, ui: document.getElementById('ar-ui'), mapa: ARMADA.mapa, cfg: ARMADA.camara,
    mano: { combate: () => ['plan', 'anima', 'monta'].includes(fase), planifica: () => fase === 'plan' || fase === 'monta' || (fase === 'anima' && Boolean(lab) && lab.pausado()), pulsa, arrastra, suelta },
    alCambiar: () => { if (ultima) dibuja(ultima); } });
  document.addEventListener('keydown', tecla);
  inicio();
  quitaCarga();
});
