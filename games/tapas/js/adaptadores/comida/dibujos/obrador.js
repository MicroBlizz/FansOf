// Fans Of Tapas · adaptador · OBRADOR: las herramientas con las que se dibujan por código la comida y los adornos nuevos: pinturas de lienzo, formas,
// el interior de cada pieza y cómo se despieza un dibujo para poder cortarlo.
'use strict';
FT.dibujos = {};   // cada archivo de esta carpeta añade los suyos: nombre -> (obrador) => { c: color de las gotas, G: grupo, mide: tamaño }
FT.creaObrador = ({ cv, R }) => {
  const { PI } = FT, V3 = THREE.Vector3, LADO = 512, FINO = 0.5;   // se pinta en un cuadro de 512 y se guarda a la mitad: en el móvil no se nota
  let semilla = 7;
  const r = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const lienzo = f => {
    const t = cv(LADO * FINO, LADO * FINO, g => { g.scale(FINO, FINO); f(g); });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    R.initTexture(t);   // ya a la gráfica: que no dé un tirón a mitad de la canción
    return t;
  };
  const mat = (f, roughness = 0.6) => new THREE.MeshStandardMaterial({ map: lienzo(f), color: '#c4b8a4', roughness });
  const plano = (c, roughness) => mat(g => { g.fillStyle = c; g.fillRect(0, 0, LADO, LADO); }, roughness);
  function manchas(g, fondo, n, colores, a, z, alfa = 1) {
    if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, LADO, LADO); }
    g.globalAlpha = alfa;
    for (let i = 0; i < n; i++) { g.fillStyle = colores[i % colores.length]; g.beginPath(); g.ellipse(r() * LADO, r() * LADO, a + r() * z, a * 0.7 + r() * z * 0.6, r() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  const M = (g, m) => new THREE.Mesh(g, m), Gr = (...a) => { const G = new THREE.Group(); a.forEach(o => G.add(o)); return G; };
  // malla con su interior: lo que se ve al cortarla (si no se dice, ella misma)
  const con = (g, m, dentro = m) => { const o = M(g, m); o.userData.dentro = dentro; return o; };
  const lamina = o => { o.userData.lamina = true; return o; };   // hueca o plana: al cortarla no se tapa
  const pon = (o, x = 0, y = 0, z = 0, a = 0, b = 0, c = 0) => { o.position.set(x, y, z); o.rotation.set(a, b, c); return o; };
  const curva = (...p) => new THREE.CatmullRomCurve3(p.map(a => new V3(...a)));
  const torno = (perfil, m, dentro, lados = 64) => con(new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(...p)), lados), m, dentro);
  // cambia de sitio cada punto de una forma: f(punto) lo mueve
  function moldea(g, f) {
    const p = g.attributes.position, o = new V3();
    for (let i = 0; i < p.count; i++) { o.fromBufferAttribute(p, i); f(o); p.setXYZ(i, o.x, o.y, o.z); }
    g.computeVertexNormals();
    return g;
  }
  // barre un círculo o una estrella de 8 puntas por una curva; radio(t) la engorda o la afina, de t = 0 a 1
  function barre(cur, R0, { de = 0, a = 1, tramos = 40, estrella = 0, radio = () => 1, gira = 0, veces = 3 } = {}) {
    const LADOS = estrella ? 64 : 32, P = [], U = [], I = [], marcos = cur.computeFrenetFrames(200, false);
    for (let i = 0; i <= tramos; i++) {
      const t = de + ((a - de) * i) / tramos, c = cur.getPointAt(t), f = Math.min(200, Math.round(t * 200)), n = marcos.normals[f], b = marcos.binormals[f];
      for (let k = 0; k <= LADOS; k++) {
        const q = (k / LADOS) * 2 * PI, w = q + t * gira, rr = R0 * radio(t) * (1 + estrella * Math.cos(q * 8)), x = rr * Math.cos(w), y = rr * Math.sin(w);
        P.push(c.x + x * n.x + y * b.x, c.y + x * n.y + y * b.y, c.z + x * n.z + y * b.z); U.push(k / LADOS, t * veces);
      }
    }
    for (let i = 0; i < tramos; i++) for (let k = 0; k < LADOS; k++) { const q = i * (LADOS + 1) + k, w = q + LADOS + 1; I.push(q, q + 1, w, q + 1, w + 1, w); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    return g;
  }
  // redondea las dos puntas de un barrido; cuanto mayor `n`, más corta la punta
  const puntas = n => t => Math.sqrt(Math.max(0.0004, 1 - Math.abs(t * 2 - 1) ** n));

  // el dibujo, centrado y al tamaño que se pida, en piezas sueltas: [forma ya en su sitio, piel, interior, si es lámina]
  function despieza(G, mide, giro = [0, 0, 0]) {
    const fuera = Gr(G), capas = new Map(), piezas = [], caja = new THREE.Box3();
    fuera.rotation.set(...giro); fuera.updateMatrixWorld(true);
    // un corte de varias piezas metidas una en otra queda en el mismo plano: cada interior se pinta un poco por delante del anterior
    const porDelante = (m, capa) => {
      const clave = `${m.uuid} ${capa}`;
      if (!capas.has(clave)) { const q = m.clone(); q.polygonOffset = true; q.polygonOffsetFactor = q.polygonOffsetUnits = -4 * capa; capas.set(clave, q); }
      return capas.get(clave);
    };
    fuera.traverse(o => {
      if (!o.isMesh) return;
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
      g.clearGroups(); g.addGroup(0, Infinity, 0);
      g.computeBoundingBox(); caja.union(g.boundingBox);
      piezas.push([g, o.material, porDelante(o.userData.dentro || o.material, Math.min(24, piezas.length + 1)), !!o.userData.lamina]);
    });
    const lado = caja.getSize(new V3()), centro = caja.getCenter(new V3()), k = mide / Math.max(lado.x, lado.y);
    for (const [g] of piezas) g.translate(-centro.x, -centro.y, -centro.z).scale(k, k, k);
    return piezas;
  }
  // las piezas de la misma pintura, en una sola malla: para enseñarlo entero sin gastar
  function junta(piezas) {
    const grupos = new Map();
    for (const [g, m] of piezas) grupos.set(m, (grupos.get(m) || []).concat(g));
    return [...grupos].map(([m, formas]) => {
      const g = new THREE.BufferGeometry();
      for (const [nombre, n] of [['position', 3], ['normal', 3], ['uv', 2]]) {
        const todo = new Float32Array(formas.reduce((s, f) => s + f.attributes[nombre].array.length, 0));
        formas.reduce((de, f) => { todo.set(f.attributes[nombre].array, de); return de + f.attributes[nombre].array.length; }, 0);
        g.setAttribute(nombre, new THREE.BufferAttribute(todo, n));
      }
      g.addGroup(0, Infinity, 0);
      return [g, m];
    });
  }
  // un adorno de la mesa: se enseña con pocas mallas y guarda sus piezas sueltas para cuando lo corten (comida/trozos.js)
  function adorno(G, mide, giro) {
    const piezas = despieza(G, mide, giro), entero = new THREE.Group();
    const malla = (g, m) => { const o = M(g, m); o.castShadow = o.receiveShadow = true; return o; };
    entero.add(...junta(piezas).map(([g, m]) => malla(g, m)));
    entero.userData.sueltas = () => Gr(...piezas.map(([g, m, dentro]) => malla(g, [m, dentro])));
    return entero;
  }
  const taller = { PI, V3, r, siembra: n => { semilla = n; }, mat, plano, manchas, M, Gr, con, lamina, pon, curva, torno, moldea, barre, puntas, despieza, junta, adorno };
  taller.aceitunas = FT.creaAceitunas(taller);   // salen en la carta, en el huevo relleno y en la mesa
  return taller;
};
