// Fans Of · paquete games/squish/paquetes/juego-2.js (construir, ADR 276): 47 archivos; la tabla de líneas va en games/squish/paquetes/juego-2.js.lineas.json
// Fans of Squish · adaptador · MODELOS: trae y abre las mallas de modelos/<nombre>.bin (comprimidas con gzip). Dentro: 4 bytes con lo que ocupa
// la ficha, la ficha en JSON (j: articulaciones, x: piezas que cuelgan, cara, m: mallas con el [inicio, bytes] de cada lista) y las listas.
'use strict';
SQ.creaModelos = ruta => {
  const abiertos = {};
  async function trae(k) {
    if (typeof DecompressionStream === 'undefined') throw new Error('sin_gzip');
    const r = await fetch(ruta(k));
    if (!r.ok) throw new Error(`modelo ${k}: ${r.status}`);
    return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const lineal = v => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));   // de color de pantalla a color de luz
  function malla(datos, desde, m) {
    const lista = (campo, Tipo) => new Tipo(datos, desde + m[campo][0], m[campo][1] / Tipo.BYTES_PER_ELEMENT);
    const g = new THREE.BufferGeometry(), pon = (nombre, valores, n, normal) => g.setAttribute(nombre, new THREE.BufferAttribute(valores, n, normal));
    pon('position', Float32Array.from(lista('p', Int16Array), v => v / 4000), 3);
    pon('normal', lista('q', Int8Array), 3, true);
    pon('color', Float32Array.from(lista('c', Uint8Array), v => lineal(v / 255)), 3);
    if (m.si) { pon('skinIndex', lista('si', Uint8Array), 4); pon('skinWeight', lista('sw', Uint8Array), 4, true); }
    g.setIndex(new THREE.BufferAttribute(lista('i', Uint16Array), 1));
    return { geo: g, pulido: !!m.mat, cara: !!m.cara };
  }
  function abre(datos) {
    const largo = new DataView(datos).getUint32(0, true), ficha = JSON.parse(new TextDecoder().decode(new Uint8Array(datos, 4, largo)));
    return { ...ficha, m: ficha.m.map(m => malla(datos, 4 + largo, m)) };
  }
  return {
    de: k => abiertos[k],
    async carga(k) { abiertos[k] = abiertos[k] || abre(await trae(k)); return abiertos[k]; },
  };
};

;
// Fans of Squish · adaptador · TALLER: el 3D (three.js): la cámara mirando al suelo desde el techo, las luces y las pinturas. Una unidad es una casilla.
'use strict';
SQ.creaTaller = lienzo => {
  const { W, H } = SQ, ALTO = 26, TINTA = '#35121a', sol = new THREE.DirectionalLight('#fff0d2', 2.15);
  let lejos = 1;
  const ren = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' });
  ren.setClearColor(0, 0); ren.toneMapping = THREE.NoToneMapping;
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(2 * Math.atan(H / 2 / ALTO) * 180 / Math.PI, W / H, 1, 60);
  cam.up.set(0, 0, -1); cam.position.set(W / 2, ALTO, H / 2); cam.lookAt(W / 2, 0, H / 2);

  function luces() {
    const rosa = new THREE.DirectionalLight('#ffc9d8', 0.55);
    sc.add(new THREE.HemisphereLight('#fff8f2', '#f0a58c', 1.15));
    sol.position.set(W / 2 - 4.2, 9, H / 2 - 4.6); sol.target.position.set(W / 2, 0, H / 2); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 2048); Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 8.5, bottom: -8.5, near: 1, far: 26 });
    sol.shadow.bias = -0.0015; sol.shadow.normalBias = 0.03; sol.shadow.radius = 4;
    rosa.position.set(W / 2 + 5, 4, H / 2 + 6); rosa.target = sol.target;
    sc.add(sol, sol.target, rosa);
  }
  function suelo() {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(W * 2.2, H * 1.7), new THREE.ShadowMaterial({ color: '#4a1c0a', opacity: 0.34 }));
    p.rotation.x = -Math.PI / 2; p.position.set(W / 2, 0, H / 2); p.receiveShadow = true;
    sc.add(p);
  }
  // una habitación con dos ventanas que solo existe para reflejarse en los animales
  function reflejos() {
    const q = new THREE.Scene(), pm = new THREE.PMREMGenerator(ren);
    const ventana = (color, fuerza, [x, y, z], ancho, alto) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); q.add(m);
    };
    q.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: '#8a6a5c', side: THREE.BackSide })));
    ventana('#fff4e0', 9, [-5, 8, -5], 4.2, 3); ventana('#ffe3ea', 4, [6, 7, 4], 2.5, 4);
    sc.environment = pm.fromScene(q, 0.03).texture;
    pm.dispose();
  }
  luces(); suelo(); reflejos();

  const piel = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, envMapIntensity: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.20 });
  const pulido = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, envMapIntensity: 0.5, clearcoat: 1, clearcoatRoughness: 0.10 });
  // el contorno es la misma malla, un poco más gorda y vista por dentro
  function linea() {
    const m = new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide });
    m.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normal*.024;'); };
    return m;
  }
  return {
    ren, sc, cam, pulido, linea,
    pinturas: () => ({ piel: piel.clone(), pulido: pulido.clone(), linea: linea() }),
    mide(ancho, alto, nitidez) { ren.setPixelRatio(nitidez); ren.setSize(ancho, alto, false); },
    pinta: () => ren.render(sc, cam),
    // z: cuántas veces más mundo se ve (dominio/encuadre.js); el borde de arriba no se mueve
    aleja(z) {
      if (z === lejos) return z;
      const antes = lejos, medio = H / 2 * z;
      lejos = z;
      cam.position.set(W / 2, ALTO * z, medio);
      sol.position.set(W / 2 - 4.2, 9, medio - 4.6); sol.target.position.set(W / 2, 0, medio);
      Object.assign(sol.shadow.camera, { left: -5 * z, right: 5 * z, top: 8.5 * z, bottom: -8.5 * z }); sol.shadow.camera.updateProjectionMatrix();
      return antes;
    },
    tiembla(k) { cam.position.x = W / 2 + (Math.random() - 0.5) * k; cam.position.z = H / 2 * lejos + (Math.random() - 0.5) * k; },
  };
};

;
// Fans of Squish · adaptador · HUESOS: cómo siguen a la espalda la cabeza, las orejas, los brazos, los pies y la cola, y cómo se tapa los ojos.
'use strict';
(() => {
  const vuelta = a => Math.atan2(Math.sin(a), Math.cos(a));   // el ángulo, entre media vuelta y media vuelta
  // el centro de un brazo, medido desde su hombro
  function centro(modelo, hueso, r) {
    const s = [0, 0, 0];
    let n = 0;
    for (const { geo } of modelo.m) {
      const si = geo.attributes.skinIndex, po = geo.attributes.position;
      if (si.getX(0) !== hueso) continue;
      for (let i = 0; i < po.count; i++) { s[0] += po.getX(i); s[1] += po.getY(i); s[2] += po.getZ(i); n++; }
    }
    return s.map((q, i) => (n ? q / n - r[i] : 0));
  }
  // para taparse los ojos: hasta dónde tiene que ir cada patita
  SQ.preparaTapaojos = (cuerpo, modelo, rest) => {
    const [cx, cz, lado] = modelo.cara, cara = modelo.m.find(m => m.cara).geo.attributes.position;
    let alto = 0;
    for (let i = 0; i < cara.count; i++) alto = Math.max(alto, cara.getY(i));
    cuerpo.ex.filter(e => e.t === 'brazo').forEach((e, j) => {
      const ib = cuerpo.hu.indexOf(e.b), r = rest[ib], ip = cuerpo.hu.indexOf(e.b.parent), pa = rest[ip], v = centro(modelo, ib, r), R = Math.hypot(v[0], v[2]), sg = j ? 1 : -1;
      e.r = [r[0] - pa[0], r[1] - pa[1], r[2] - pa[2]];
      e.o = [cx + sg * lado * 0.19 + sg * 0.65 * R - pa[0], alto + 0.05 - v[1] * 0.4 - pa[1], cz - lado * 0.02 + R * 0.76 - pa[2]];
      e.gi = -vuelta(Math.atan2(-1, -sg * 0.85) - Math.atan2(v[2], v[0])); e.pa = pa; e.pi = ip;
    });
    cuerpo.tapa = 0;
  };

  function espalda(cu, o) {
    const p = cu.pp;
    let giro = 0;
    for (let i = 0; i < cu.n; i++) {
      const ax = p[i * 2], ay = p[i * 2 + 1], bx = p[i * 2 + 2], by = p[i * 2 + 3], b = cu.hu[i], d = cu.ang0[i] - Math.atan2(by - ay, bx - ax), respira = Math.sin(o.tau * 2.1 - i * 0.5);
      b.position.set((ax + bx) / 2 + (cu.med[i][0] - (cu.J[i][0] + cu.J[i + 1][0]) / 2), 0, (ay + by) / 2); b.rotation.set(0, d, 0);
      b.scale.set(1 + respira * 0.010, 1 + respira * 0.03, 1 + respira * 0.010);
      if (!i) giro = d;
    }
    return giro;
  }
  function cabeza(e, o) {
    const suave = Math.min(1, o.dt * 9);
    e.wx += (o.mira[1] * 0.30 + o.mimo * 0.10 - e.wx) * suave; e.wz += (-o.mira[0] * 0.36 + o.lado * 0.16 * o.mimo - e.wz) * suave;
    e.a += (-o.lado * 0.20 * o.mimo + Math.sin(o.tau * 0.7 + o.fase) * 0.035 + (o.baila ? Math.sin(o.tau * 13 + o.fase) * 0.20 : 0) - e.a) * suave;
    e.b.rotation.set(e.wx, e.a + (o.tiembla ? Math.sin(o.tau * 58) * 0.055 : 0), e.wz);
  }
  // a dónde quiere ir cada pieza: { ob: giro a los lados, oc: arriba y abajo, K y C: dureza y freno del muelle }. lx, lz: lo que la empuja
  const s = k => (k % 2 ? 1 : -1);
  const QUIERE = {
    oreja: (o, k, lx, lz) => ({
      ob: -SQ.entre(-lx * 0.085, -0.6, 0.6) + o.mimo * 0.22 * s(k) + Math.sin(o.tau * 1.1 + k * 2 + o.fase) * 0.03 + (o.tic === k ? 0.35 : 0),
      oc: o.mimo * 0.25 + SQ.entre(lz * 0.05, -0.5, 0.5) + (o.susto ? 0.4 : 0),
    }),
    brazo: (o, k, lx) => ({
      ob: s(k) * (-0.10 + o.alza * 0.95 + (o.baila ? 0.8 + Math.sin(o.tau * 13 + k) * 0.35 : 0)) - lx * 0.04,
      oc: -o.alza * 0.35 + (o.alza > 0.5 ? Math.sin(o.tau * 11 + k * 3) * 0.14 : 0), K: 170, C: 14,
    }),
    pie: (o, k, lx) => ({
      ob: -lx * 0.05 + (o.alza > 0.5 ? Math.sin(o.tau * 12 + k * 2.6) * 0.22 : 0) + (o.mimo > 0.4 ? Math.sin(o.tau * 4 + k) * 0.07 : 0),
      oc: o.alza > 0.5 ? Math.cos(o.tau * 12 + k * 2.6) * 0.25 : 0,
    }),
    cola: (o, k, lx) => ({ ob: Math.sin(o.tau * 1.8 + k * 0.9 + o.fase) * (0.09 + o.mimo * 0.12) - lx * 0.10, K: 80, C: 7 }),
    ala: (o, k) => ({ ob: s(k) * (Math.sin(o.tau * 2.6) * 0.10 + (o.alza > 0.5 || o.baila ? Math.sin(o.tau * 24) * 0.42 : 0)), K: 400, C: 22 }),
    cuerno: (o, k, lx) => ({ ob: -lx * 0.02, K: 300, C: 14 }),
    rabo: o => ({ ob: o.baila || o.mimo > 0.4 ? Math.sin(o.tau * 22) * 0.3 : 0 }),
  };
  // muelles que se quedan atrás cuando el cuerpo acelera
  function muelle(e, k, o, giro) {
    const { dt } = o, cs = Math.cos(giro), sn = Math.sin(giro);
    e.b.updateWorldMatrix(true, false);
    const m = e.b.matrixWorld.elements, x = m[12], z = m[14];
    if (e.px === null) { e.px = x; e.pz = z; e.ux = e.uz = 0; }
    e.ux = (x - e.px) / dt; e.uz = (z - e.pz) / dt; e.px = x; e.pz = z;
    const { ob = 0, oc = 0, K = 130, C = 9 } = QUIERE[e.t] ? QUIERE[e.t](o, k, e.ux * cs - e.uz * sn, e.ux * sn + e.uz * cs) : {};
    for (let q = 0; q < 3; q++) { const h = dt / 3; e.v += ((ob - e.a) * K - e.v * C) * h; e.a += e.v * h; e.vc += ((oc - e.c) * K - e.vc * C) * h; e.c += e.vc * h; }
    e.a = SQ.entre(e.a, -1.2, 1.2); e.c = SQ.entre(e.c, -0.7, 0.7);
  }
  // las patitas van con la cabeza, aunque cuelguen del pecho
  function tapaOjos(cu, e, tp) {
    const k = 1 - tp, sube = Math.sin(tp * Math.PI) * 0.25, h0 = cu.hu[0], h1 = cu.hu[e.pi], hija = h1.parent === h0;
    const gira = (hija ? 0 : h0.rotation.y) - h1.rotation.y, q = new THREE.Vector3(e.o[0] + e.pa[0] - cu.r0[0], 0, e.o[2] + e.pa[2] - cu.r0[2]);
    if (hija) q.sub(h1.position).setY(0).applyQuaternion(h1.quaternion.clone().invert()); else q.applyEuler(h0.rotation).add(h0.position).sub(h1.position).applyEuler(new THREE.Euler(0, -h1.rotation.y, 0));
    e.b.position.set(e.r[0] * k + q.x * tp, e.r[1] * k + e.o[1] * tp + sube, e.r[2] * k + q.z * tp);
    e.b.rotation.set(e.c * k, e.a * k + (e.gi + vuelta(gira)) * tp, 0);
  }
  // el cuerpo entero sube y se inclina hacia donde va
  function entero(cu, o) {
    const f = Math.min(1, o.dt * 8), tope = q => SQ.entre(q, -0.30, 0.30), S = o.s || 1, { g } = cu;
    cu.inc[0] += (tope(o.vy * 0.035) - cu.inc[0]) * f; cu.inc[1] += (tope(-o.vx * 0.035) - cu.inc[1]) * f;
    g.rotation.set(cu.inc[0], o.gy || 0, cu.inc[1]); g.scale.set(S, S * (o.sy || 1), S);
    const v = new THREE.Vector3(o.cx, 0.35, o.cy).multiplyScalar(S).applyEuler(g.rotation);
    g.position.set(o.cx - v.x + (o.tiembla ? Math.sin(o.tau * 61) * 0.022 : 0), 0.35 - v.y + 0.03 + o.alza * 0.95 + (o.bota || 0), o.cy - v.z);
  }
  // o: { dt, tau, alza, mira, mimo, lado, baila, tiembla, susto, tapa, vx, vy, cx, cy, fase, tic, s, sy, gy, bota }
  SQ.mueveHuesos = (cu, o) => {
    cu.tapa += ((o.tapa ? 1 : 0) - cu.tapa) * Math.min(1, o.dt * 13);
    const giro = espalda(cu, o);
    cu.ex.forEach((e, k) => {
      if (e.t === 'cabeza') { cabeza(e, o); return; }
      muelle(e, k, o, giro);
      if (e.t === 'brazo' && cu.tapa > 0.002) { tapaOjos(cu, e, cu.tapa); return; }
      if (e.r) e.b.position.set(...e.r);
      e.b.rotation.set(e.c, e.a, 0);
    });
    entero(cu, o);
  };
})();

;
// Fans of Squish · adaptador · CUERPO: un animal en 3D con una espalda de huesos de largo fijo: se dobla, pero nunca se estira. Aquí se monta
// y se mueve la espalda; cómo la siguen la cabeza, las patas y las orejas, en huesos.js.
'use strict';
SQ.Cuerpo = class {
  constructor(taller, modelo, w, h) {
    this.modelo = modelo; this.w = w; this.h = h; this.J = modelo.j; this.n = modelo.j.length - 1;
    this.g = new THREE.Group(); this.som = [];
    taller.sc.add(this.g);
    this.rx = modelo.j.map(j => [j[0] - w / 2, j[1] - h / 2]);            // las articulaciones, desde el centro
    this.pp = new Float64Array((this.n + 1) * 2); this.vv = new Float64Array((this.n + 1) * 2);   // dónde están y a qué velocidad van
    this.fc = [modelo.cara[0] - w / 2, modelo.cara[1] - h / 2]; this.inc = [0, 0];
    this.largos(modelo.j);
    const rest = this.esqueleto(modelo);
    this.r0 = rest[0];
    this.lienzo();
    this.mt = taller.pinturas();
    for (const m of modelo.m) this.viste(m, modelo.cara);
    SQ.preparaTapaojos(this, modelo, rest);
  }
  largos(J) {
    const lado = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    this.L = J.slice(1).map((b, i) => lado(J[i], b));
    this.L2 = J.slice(2).map((b, i) => lado(J[i], b));
    this.ang0 = J.slice(1).map((b, i) => Math.atan2(b[1] - J[i][1], b[0] - J[i][0]));
  }
  // un hueso por tramo de espalda y otro por cada pieza que cuelga (cabeza, orejas, brazos...). Devuelve dónde está cada uno en reposo
  esqueleto(modelo) {
    const nuevo = (x, y, z, padre) => { const b = new THREE.Bone(); b.position.set(x, y, z); padre.add(b); this.hu.push(b); return b; };
    this.hu = [];
    this.med = this.L.map((_, i) => [(this.J[i][0] + this.J[i + 1][0]) / 2, 0, (this.J[i][1] + this.J[i + 1][1]) / 2]);
    for (const [x, , z] of this.med) nuevo(x, 0, z, this.g);
    const rest = this.med.map(m => [...m]);
    this.ex = modelo.x.map(([p, x, y, z, t]) => {
      const r = rest[p], b = nuevo(x - r[0], y - r[1], z - r[2], this.hu[p]);
      rest.push([x, y, z]);
      return { b, t, a: 0, v: 0, c: 0, vc: 0, wx: 0, wz: 0, px: null, pz: null };
    });
    this.sk = new THREE.Skeleton(this.hu, rest.map(r => new THREE.Matrix4().makeTranslation(-r[0], -r[1], -r[2])));
    return rest;
  }
  // la cara se pinta en un lienzo y se pega sobre la cabeza
  lienzo() {
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 384;
    this.tx = new THREE.CanvasTexture(this.cv); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.anisotropy = 4;
  }
  malla(geo, material, sombra) {
    const s = new THREE.SkinnedMesh(geo, material);
    s.frustumCulled = false; s.bind(this.sk, new THREE.Matrix4()); s.castShadow = s.receiveShadow = sombra;
    if (sombra) this.som.push(s);
    this.g.add(s);
    return s;
  }
  viste(m, cara) {
    this.malla(m.geo, m.pulido ? this.mt.pulido : this.mt.piel, true);
    this.malla(m.geo, this.mt.linea, false);
    if (!m.cara) return;
    const pegada = new THREE.MeshBasicMaterial({ map: this.tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
    this.malla(SQ.trozoDeCara(m.geo, cara), pegada, false).renderOrder = 3;
  }
  // rojo y hollín de 0 a 1; nitidez 1 se ve, 0 solo queda la cara
  pinta({ rojo = 0, hollin = 0, nitidez = 1 } = {}) {
    const sello = rojo + '|' + hollin + '|' + nitidez;
    if (sello === this.pk) return;
    this.pk = sello;
    for (const m of [this.mt.piel, this.mt.pulido]) {
      m.color.setRGB(1 - hollin * 0.80, (1 - rojo * 0.72) * (1 - hollin * 0.83), (1 - rojo * 0.78) * (1 - hollin * 0.83));
      m.emissive.setRGB(rojo * 0.42, 0, 0);
    }
    const seVeAtraves = nitidez < 0.995;
    for (const m of Object.values(this.mt)) {
      if (m.transparent !== seVeAtraves) { m.transparent = seVeAtraves; m.needsUpdate = true; }
      m.opacity = nitidez; m.visible = nitidez > 0.03;
    }
    for (const q of this.som) q.castShadow = nitidez > 0.5;
  }
  ve(si) { this.g.visible = si; }
  // lo deja quieto en un sitio, sin inercia
  pon(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    this.rx.forEach((r, j) => { this.pp[j * 2] = x + r[0] * c - r[1] * s; this.pp[j * 2 + 1] = y + r[0] * s + r[1] * c; });
    this.vv.fill(0);
  }
  // un paso de la espalda hacia (x, y); `coge`: por dónde lo tiene el dedo, en medidas del cuerpo en reposo
  paso(dt, x, y, a, coge) {
    const c = Math.cos(a), s = Math.sin(a), { pp: p, vv: v, n } = this, antes = p.slice();
    for (let j = 0; j <= n; j++) {
      const r = this.rx[j], gx = x + r[0] * c - r[1] * s, gy = y + r[0] * s + r[1] * c;
      let K = 300, C = 24;
      if (coge) { const q = Math.exp(-((r[0] - coge.x) ** 2 + (r[1] - coge.y) ** 2) / 0.75); K = 38 + 1100 * q; C = 7.5 + 48 * q; }
      v[j * 2] += ((gx - p[j * 2]) * K - v[j * 2] * C) * dt; v[j * 2 + 1] += ((gy - p[j * 2 + 1]) * K - v[j * 2 + 1] * C) * dt;
      p[j * 2] += v[j * 2] * dt; p[j * 2 + 1] += v[j * 2 + 1] * dt;
    }
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i + 2 <= n; i++) this.une(i, i + 2, this.L2[i], i ? 0.80 : 0.945, 1.17);
      for (let i = 0; i < n; i++) this.une(i, i + 1, this.L[i], 1, 1);
    }
    for (let j = 0; j < p.length; j++) v[j] = (p[j] - antes[j]) / dt;
  }
  // la cuerda: entre dos articulaciones siempre hay la misma distancia, con un poco de manga
  une(i, j, L, minimo, maximo) {
    const p = this.pp, dx = p[j * 2] - p[i * 2], dy = p[j * 2 + 1] - p[i * 2 + 1], d = Math.hypot(dx, dy) || 1e-6;
    const e = (d - Math.max(L * minimo, Math.min(L * maximo, d))) / d / 2;
    p[i * 2] += dx * e; p[i * 2 + 1] += dy * e; p[j * 2] -= dx * e; p[j * 2 + 1] -= dy * e;
  }
  golpe(cx, cy, fuerza) {
    for (let j = 0; j <= this.n; j++) {
      const dx = this.pp[j * 2] - cx, dy = this.pp[j * 2 + 1] - cy, l = Math.hypot(dx, dy) + 0.25, q = fuerza / (1 + l * l);
      this.vv[j * 2] += dx / l * q; this.vv[j * 2 + 1] += dy / l * q;
    }
    for (const e of this.ex) { e.v += (Math.random() - 0.5) * fuerza * 1.6; e.vc += fuerza * 0.5; }
  }
  huesos(o) { SQ.mueveHuesos(this, o); }
  // dónde queda la cara ahora
  donde() {
    const p = this.pp, d = Math.atan2(p[3] - p[1], p[2] - p[0]) - this.ang0[0];
    const x = this.fc[0] - (this.rx[0][0] + this.rx[1][0]) / 2, y = this.fc[1] - (this.rx[0][1] + this.rx[1][1]) / 2;
    return [(p[0] + p[2]) / 2 + x * Math.cos(d) - y * Math.sin(d), (p[1] + p[3]) / 2 + x * Math.sin(d) + y * Math.cos(d)];
  }
};
// el trozo de cabeza que mira arriba y cae dentro del cuadro de la cara, con el dibujo plano encima
SQ.trozoDeCara = (geo, [cx, cz, lado]) => {
  const q = geo.clone(), p = q.attributes.position, no = q.attributes.normal, u = new Float32Array(p.count * 2), ix = geo.index.array, li = [];
  for (let i = 0; i < p.count; i++) { u[i * 2] = (p.getX(i) - cx) / lado + 0.5; u[i * 2 + 1] = 1 - ((p.getZ(i) - cz) / lado + 0.5); }
  const dentro = k => k >= 0 && k <= 1, vale = v => no.getY(v) >= 0.02 && p.getY(v) >= 0.5 && dentro(u[v * 2]) && dentro(u[v * 2 + 1]);
  for (let i = 0; i < ix.length; i += 3) if (vale(ix[i]) && vale(ix[i + 1]) && vale(ix[i + 2])) li.push(ix[i], ix[i + 1], ix[i + 2]);
  q.setAttribute('uv', new THREE.BufferAttribute(u, 2)); q.setIndex(li);
  return q;
};

;
// Fans of Squish · adaptador · PRENDAS: los trajes de la tienda, hechos con figuras sencillas y colgados del hueso de la cabeza, así se
// mueven con ella. Se miden en anchos de cara: x a los lados, z hacia abajo de la pantalla (lo de arriba es negativo) e y hacia la cámara.
'use strict';
(() => {
  const pinta = (color, extra) => new THREE.MeshPhongMaterial({ color, shininess: 80, ...extra });
  const pon = (g, geo, color, [x, y, z], giro, extra) => {
    const m = new THREE.Mesh(geo, pinta(color, extra));
    m.position.set(x, y, z); if (giro) m.rotation.set(...giro);
    g.add(m);
    return m;
  };
  const bola = r => new THREE.SphereGeometry(r, 20, 14), cupula = r => new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const tubo = (r1, r2, alto) => new THREE.CylinderGeometry(r1, r2, alto, 20), aro = (r, gordo, arco) => new THREE.TorusGeometry(r, gordo, 10, 32, arco || Math.PI * 2);
  const TUMBADO = [Math.PI / 2, 0, 0], latas = (g, colores) => colores.forEach((c, i) => pon(g, tubo(0.08, 0.08, 0.22), c, [(i - 1) * 0.19, 0.12, -0.5 - (i === 1 ? 0.05 : 0)], [-Math.PI / 2, 0, (i - 1) * 0.25]));
  const flor = (g, x, z, color) => { for (let i = 0; i < 5; i++) pon(g, bola(0.08), color, [x + Math.cos(i * 1.26) * 0.09, 0.14, z + Math.sin(i * 1.26) * 0.09]); pon(g, bola(0.06), 0xffd21f, [x, 0.2, z]); };
  const corona = (g, color) => { pon(g, tubo(0.24, 0.2, 0.1), color, [0, 0.1, -0.46], TUMBADO); [-0.16, 0, 0.16].forEach(x => pon(g, bola(0.07), color, [x, 0.14, -0.62])); pon(g, bola(0.05), 0xe2331f, [0, 0.22, -0.56]); };
  const PRENDAS = {
    astronauta: g => { pon(g, bola(0.66), 0xbfeaff, [0, 0, 0], null, { transparent: true, opacity: 0.3, depthWrite: false }); pon(g, aro(0.55, 0.09), 0xf4f7fb, [0, -0.1, 0.12], TUMBADO); pon(g, bola(0.08), 0xe2331f, [0, 0.05, 0.66]); },
    sevillana: g => { flor(g, -0.3, -0.36, 0xe2331f); pon(g, aro(0.4, 0.07, Math.PI), 0xe2331f, [0, -0.05, 0.3], TUMBADO); [-0.34, -0.14, 0.14, 0.34].forEach(x => pon(g, bola(0.035), 0xffffff, [x, 0.08, 0.3 + Math.sqrt(0.16 - x * x)])); },
    bombero: g => { pon(g, cupula(0.27), 0xe2331f, [0, 0.14, -0.55], [-0.9, 0, 0]); pon(g, aro(0.29, 0.05), 0xe2331f, [0, 0.1, -0.44], [Math.PI / 2 - 0.5, 0, 0]); pon(g, bola(0.08), 0xffd21f, [0, 0.36, -0.62]); },
    ninja: g => { pon(g, aro(0.44, 0.07), 0x2b2d33, [0, -0.02, -0.22], TUMBADO); [-0.3, 0.3].forEach(z => pon(g, tubo(0.04, 0.09, 0.34), 0xe2331f, [0.56, 0.05, -0.22 + z / 2], [0, z, -Math.PI / 2])); },
    rey: g => { pon(g, aro(0.34, 0.06, Math.PI), 0xffc21a, [0, 0.08, -0.12], [-Math.PI / 2, 0, 0]); latas(g, [0xe2331f, 0x37a9f0, 0x73d32c]); },
    super: g => { pon(g, aro(0.2, 0.05), 0xe2331f, [-0.19, 0.16, -0.02], TUMBADO); pon(g, aro(0.2, 0.05), 0xe2331f, [0.19, 0.16, -0.02], TUMBADO); pon(g, tubo(0.62, 0.2, 0.05), 0xe2331f, [0, -0.42, 0.55], [0.1, 0, 0]); },
    bailarina: g => { pon(g, aro(0.62, 0.13), 0xff9ec4, [0, -0.35, 0.78], TUMBADO); [-1, 1].forEach(s => pon(g, bola(0.11), 0xff5c93, [s * 0.13, 0.16, -0.5])); pon(g, bola(0.07), 0xff5c93, [0, 0.2, -0.5]); },
    fundadora: g => { corona(g, 0xffc21a); flor(g, 0.34, -0.36, 0xfff5e2); },
    buzo: g => { pon(g, aro(0.17, 0.05), 0x2fb7d8, [-0.18, 0.18, -0.02], TUMBADO); pon(g, aro(0.17, 0.05), 0x2fb7d8, [0.18, 0.18, -0.02], TUMBADO); pon(g, tubo(0.045, 0.045, 0.7), 0xe2331f, [0.5, 0.1, -0.22], TUMBADO); },
    cocinero: g => { pon(g, tubo(0.2, 0.22, 0.2), 0xffffff, [0, 0.12, -0.5], TUMBADO); [-0.14, 0, 0.14].forEach(x => pon(g, bola(0.16), 0xffffff, [x, 0.14, -0.66 - (x ? 0 : 0.06)])); },
  };
  SQ.Cuerpo.prototype.prenda = function (id) {
    if ((this.lleva || '') === id) return;
    this.lleva = id;
    if (this.ropa) { this.ropa.removeFromParent(); this.ropa.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } }); this.ropa = null; }
    const i = this.modelo.x.findIndex(q => q[4] === 'cabeza');
    if (!PRENDAS[id] || i < 0) return;
    const [, x, y, z] = this.modelo.x[i], [cx, cz, lado] = this.modelo.cara, g = new THREE.Group();
    PRENDAS[id](g);
    g.position.set(cx - x, 0.82 - y, cz - z); g.scale.setScalar(lado);
    this.hu[this.L.length + i].add(g);
    this.ropa = g;
  };
})();

;
// Fans of Squish · adaptador · huerto · COSAS: lo que hay en el tablero del huerto (agujeros, zanahorias enterradas, barro, setas, vallas, la
// calabaza) y lo que cambia al jugar: la sombra que avanza, la calabaza que crece y las zanahorias que saltan.
'use strict';
SQ.creaCosasHuerto = taller => {
  let l = null, g = null, sombras = [], nube = null, calabaza = null, brotes = [], setas = [], saltan = [], trasto = null;
  const GIRO = (dr, dc) => (dc ? (dc > 0 ? 0 : Math.PI) : (dr > 0 ? -Math.PI / 2 : Math.PI / 2));   // la seta del modelo mira a la derecha

  // una columna de sombra con el borde ondulado
  function columna(c) {
    const cv = document.createElement('canvas'), q = cv.getContext('2d'), w = 128, h = l.R * 128;
    cv.width = w; cv.height = h; q.fillStyle = '#142c30'; q.beginPath(); q.moveTo(4, 0);
    for (let y = 0; y <= h; y += 16) q.lineTo(3 + 4 * Math.sin(y / 24 + c), y);
    for (let y = h; y >= 0; y -= 16) q.lineTo(w - 3 + 4 * Math.sin(y / 19 + c), y);
    q.fill();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, l.R), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(c + 0.5 - l.C / 2, 0.02, 0); m.renderOrder = 9;
    g.add(m);
    return m;
  }
  function limpia() {
    for (const m of sombras) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); }
    for (const q of saltan) taller.sc.remove(q.m);
    sombras = []; brotes = []; setas = []; saltan = []; nube = calabaza = null;
  }
  // `mete(modelo, [fila, columna])` lo pone el tablero, que también se los lleva por el agujero al acabar
  function monta(puzle, grupo, mete, hazTrasto) {
    limpia();
    l = puzle; g = grupo; trasto = hazTrasto;
    for (const q of l.barro || []) mete('barro', q).scale.setScalar(1.25);
    for (const q of l.agujeros || []) mete('monton', q);
    for (const q of l.cerca || []) mete('valla', q);
    brotes = (l.brotes || []).map(q => ({ q: String(q), m: mete('brote', q) }));
    setas = (l.setas || []).map(([r, c, dr, dc]) => { const m = mete('seta', [r, c]); m.rotation.y = GIRO(dr, dc); m.userData.giro = m.rotation.y; return { q: r + ',' + c, m, bota: 0 }; });
    if (l.calabaza) { calabaza = mete('calabaza', l.calabaza); Object.assign(calabaza.userData, { x: calabaza.position.x, z: calabaza.position.z, k: 0 }); }
    if (!l.sombra) return;
    sombras = Array.from({ length: l.C }, (_, c) => columna(c));
    nube = trasto('nube'); nube.scale.setScalar(1.5); nube.position.set(0, 0.6, -l.R / 2 - 0.35); g.add(nube);
  }
  function sombrea(quienes, dt) {
    const f = Math.min(1, dt * 7), cuales = [...quienes], centro = cuales.length ? cuales.reduce((s, c) => s + c, 0) / cuales.length + 0.5 - l.C / 2 : l.C;   // sin sombra, la nube se aparta
    sombras.forEach((m, c) => { m.material.opacity += ((quienes.has(c) ? 0.42 : 0) - m.material.opacity) * f; });
    nube.position.x += (centro + Math.sin(performance.now() / 700) * 0.08 - nube.position.x) * f;
  }
  function engorda(grande, dt) {
    const u = calabaza.userData, antes = u.k;
    u.k += ((grande ? 1 : 0) - u.k) * Math.min(1, dt * 6);
    const gordo = 1 + u.k * 1.05 + Math.sin(Math.min(1, Math.abs(u.k - antes) * 40) * 3) * 0.06;
    calabaza.scale.setScalar(gordo); calabaza.position.x = u.x + u.k * 0.5; calabaza.position.z = u.z + u.k * 0.5;
  }
  // la zanahoria sale disparada, da vueltas y desaparece
  function salta(dt) {
    for (const s of saltan) {
      s.t += dt;
      const k = SQ.entre(s.t / 0.8, 0, 1);
      s.m.visible = s.t > 0;
      s.m.position.set(s.x + s.lado * k * 1.3, 0.3 + Math.sin(k * Math.PI) * 3.2, s.z - k * 0.8); s.m.rotation.y = k * 9 * s.lado; s.m.scale.setScalar(Math.max(0.001, k < 0.7 ? 0.7 + k * 0.6 : (1 - k) * 3.7));
      if (s.t > 0 && s.brote) { s.brote.visible = false; s.brote = null; s.alSalir(); }
    }
    for (const s of saltan.filter(q => q.t >= 0.8)) taller.sc.remove(s.m);
    saltan = saltan.filter(q => q.t < 0.8);
  }
  return {
    monta, limpia,
    vivo({ sombra, grande }, dt = 1) {
      if (sombra && nube) sombrea(sombra, dt);
      if (calabaza) engorda(grande, dt);
      salta(dt);
      for (const s of setas) { s.bota = Math.max(0, s.bota - dt * 1.8); const q = Math.sin(s.bota * 22) * 0.35 * s.bota; s.m.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5); }
    },
    saca([r, c], retraso, alSalir) {
      const b = brotes.find(q => q.q === r + ',' + c);
      if (!b) return;
      const m = trasto('zana');
      taller.sc.add(m); m.visible = false;
      saltan.push({ m, brote: b.m, alSalir, t: -retraso, x: g.position.x + c + 0.5 - l.C / 2, z: g.position.z + r + 0.5 - l.R / 2, lado: c % 2 ? 1 : -1 });
    },
    botaSeta(celdas) { for (const s of setas) if (celdas.some(q => String(q) === s.q)) s.bota = 1; },
  };
};

;
// Fans of Squish · adaptador · huerto · TIERRA: los terrones y las gotas de barro que saltan. Se pintan encima de todo.
'use strict';
SQ.creaTierra = () => {
  let granos = [];
  const TIERRA = ['#9c6b4c', '#c98d5a', '#6b3d26'], BARRO = ['#6b3d26', '#7a4a2e', '#8a5636'];
  function salta(x, y, cuantos, fuerza, colores) {
    for (let i = 0; i < cuantos; i++) {
      const a = i * 2.4 + Math.random(), v = fuerza * (0.5 + Math.random());
      granos.push({ x, y, z: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 3 + Math.random() * 4, r: 0.05 + Math.random() * 0.10, c: colores[i % 3] });
    }
  }
  return {
    terrones: (x, y, cuantos, fuerza) => salta(x, y, cuantos, fuerza, TIERRA),
    salpica: (x, y) => salta(x, y, 5, 2.6, BARRO),
    pinta(g, dt) {
      for (const q of granos) { q.vz -= 16 * dt; q.z += q.vz * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
      granos = granos.filter(q => q.z > -0.2);
      g.strokeStyle = '#35121a';
      for (const q of granos) {
        const r = q.r * (1 + Math.max(0, q.z) * 0.35);
        g.beginPath(); g.ellipse(q.x, q.y - q.z * 0.25, r * 1.15, r, q.x, 0, SQ.TAU); g.fillStyle = q.c; g.fill(); g.lineWidth = r * 0.3; g.stroke();
      }
    },
  };
};

;
// Fans of Squish · adaptador · huerto · TOPO en 3D: su cuerpo, sus seis caras (img/topo.webp) y el montón donde duerme. Lo mueve aplicacion/topo.js.
'use strict';
SQ.creaTopo3d = (escena, caras) => {
  const CARAS = ['dormido', 'susto', 'loco', 'base', 'feliz', 'apre'], b = escena.cuerpo('topo', 1.4, 2), g = b.cv.getContext('2d'), monton = escena.trasto('topera');
  let puesta = '';
  function cara(c) {
    if (c === puesta) return;
    puesta = c;
    g.clearRect(0, 0, 384, 384); g.drawImage(caras, CARAS.indexOf(c) * 320, 0, 320, 320, 0, 0, 384, 384);
    b.tx.needsUpdate = true;
  }
  b.ve(false); monton.visible = false;
  return {
    grupo: b.g,
    pinta(u, dt, tau) {
      const ve = !!u && u.ve;
      b.ve(ve); monton.visible = !!u && !!u.casa && u.casaSeVe !== false;
      if (monton.visible) { const [x, y, s] = u.casa; monton.position.set(x, 0, y + 0.05 * s); monton.scale.setScalar(s); }
      if (!ve) return;
      cara(u.cara);
      b.pon(u.x, u.y, 0);
      b.huesos({ dt, tau, alza: 0, mira: [0, 0], mimo: 0, lado: 0, vx: 0, vy: 0, cx: u.x, cy: u.y, fase: 1, s: Math.max(0.001, u.s), sy: u.sy, gy: u.gy, bota: u.bota, tiembla: u.tiembla, baila: u.risa > 0 });
    },
  };
};

;
// Fans of Squish · adaptador · huerto · TUBO: la pared del túnel en espiral, visto desde dentro. Un tubo que baja hacia el fondo, con tres
// surcos que giran; el color, la luz y el dibujo los pone la tarjeta gráfica (shader). `radio(s)`: lo ancho que es a `s` de la boca.
'use strict';
SQ.TUBO = SQ.congela({ largo: 44, boca: 14 });
SQ.radioTubo = s => { const { largo, boca } = SQ.TUBO, y = boca - s; return y > 0 ? 3.25 + y * 0.05 : 0.42 + 2.83 * Math.pow(Math.max(0, 1 + y / (largo - boca)), 1.35); };
SQ.creaTubo = () => {
  const { largo, boca } = SQ.TUBO, VUELTA = 72, HONDO = 150, puntos = [], caras = [];
  for (let j = 0; j <= HONDO; j++) for (let i = 0; i <= VUELTA; i++) puntos.push(i / VUELTA * SQ.TAU, j / HONDO * largo, 0);
  for (let j = 0; j < HONDO; j++) for (let i = 0; i < VUELTA; i++) { const a = j * (VUELTA + 1) + i, c = a + VUELTA + 1; caras.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(puntos, 3)); g.setIndex(caras);
  const u = { t: { value: 0 }, av: { value: 0 }, disco: { value: 0 }, brillo: { value: 1 }, liso: { value: 0 } };
  for (const c of ['c0', 'c1', 'c2', 'luz']) u[c] = { value: new THREE.Color() };
  const vertexShader = `uniform float t, av; varying float vS, vA, vF, vH;
    float rad(float s) { float y = ${boca}. - s; return y > 0. ? 3.25 + y * .05 : .42 + 2.83 * pow(max(0., 1. + y / ${largo - boca}.), 1.35); }
    void main() {
      float a = position.x, s = position.y, f = a * 3. + (s + av) * .62, h = 1. - pow(1. - (sin(f) * .5 + .5), 1.6);
      float r = rad(s) * (1.06 - .17 * h), hon = max(0., s - ${boca}.) / ${largo - boca}.;
      vec2 cen = vec2(sin(t * 1.3 + s * .11), cos(t * 1.05 + s * .13)) * 1.5 * hon * hon;
      vS = s; vA = a; vF = f; vH = h;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(cos(a) * r + cen.x, ${boca}. - s, sin(a) * r + cen.y, 1.);
    }`;
  const fragmentShader = `uniform vec3 c0, c1, c2, luz; uniform float av, liso, disco, brillo; varying float vS, vA, vF, vH;
    void main() {
      float k = vF / 6.28318, b = fract(k), id = mod(floor(k), 3.), hon = max(0., vS - ${boca}.) / ${largo - boca}.;
      vec3 c = mix(c0, c1, smoothstep(.0, .55, vH));
      if (disco > .5) { c = id < .5 ? c0 : id < 1.5 ? c1 : c2; c *= .62 + .38 * vH; }
      float canto = smoothstep(.30, .36, b) * (1. - smoothstep(.40, .47, b));
      c = mix(c, c2, canto * (disco > .5 ? .0 : .55)); c += canto * .16;
      float an = fwidth(k) * 1.1 + .018;
      c = mix(vec3(.10, .035, .04), c, smoothstep(an * .55, an * 1.5, abs(b - .75)));   // la tinta del surco
      float lunar = smoothstep(.30, .24, length(vec2(fract(vA * 3.82 + floor((vS + av) * .8) * .37) - .5, (fract((vS + av) * .8) - .5) * .8))) * step(.16, b) * step(b, .6);
      c = mix(c, c2, lunar * .28 * (1. - disco) * (1. - liso));
      float l = mix(1.12, .10, smoothstep(.0, .92, hon)) * mix(1., .55, smoothstep(8., 0., vS));
      c = c * l + luz * .20 * (1. - smoothstep(.0, .35, abs(vS - ${boca}.) / 16.)) * vH;
      gl_FragColor = vec4(c * brillo, 1.);
      #include <colorspace_fragment>
    }`;
  const malla = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, depthTest: false, depthWrite: false, vertexShader, fragmentShader }));
  malla.frustumCulled = false; malla.renderOrder = -5; malla.visible = false;
  return { malla, u };
};

;
// Fans of Squish · adaptador · huerto · ESPIRAL en 3D: los seis túneles del topo. Cada uno tiene sus colores y lo que cuelga de la pared; todo
// gira y viene hacia aquí, y los animales (aplicacion/espiral.js) se quedan en medio.
'use strict';
// c: colores de la pared; o: lo que cuelga; n: cuántos; k: tamaño; luz: la de la bombilla
SQ.TUNELES = SQ.congela([
  { c: ['#7d4a2e', '#b87848', '#e0a56c'], o: ['raiz', 'gusano', 'raiz', 'hueso', 'gusano'], n: 15, luz: '#ffd890' },
  { c: ['#e8364f', '#ffb52e', '#2fc4e0'], o: ['bombR', 'bombA', 'bombV', 'bombC'], n: 26, luz: '#fff2c0', disco: 1 },
  { c: ['#22708a', '#3fa6b8', '#ffd060'], o: ['moneda', 'gema', 'hueso', 'cofre', 'moneda', 'moneda'], n: 22, luz: '#fff0b0' },
  { c: ['#3f9a3a', '#7fd04c', '#ffd9a0'], o: ['zana'], n: 17, k: 2.3, luz: '#fff0c0' },
  { c: ['#140c18', '#251826', '#3a2638'], o: ['ojos'], n: 22, luz: '#ffb850', negro: 1 },
  { c: ['#50301f', '#74452b', '#9a6040'], o: ['barro', 'barro', 'gusano'], n: 16, k: 1.3, luz: '#ffd890', barro: 1 },
]);
SQ.creaEspiral3d = (sc, trasto) => {
  const { largo, boca } = SQ.TUBO, { malla, u } = SQ.creaTubo(), g = new THREE.Group();
  let v = null, cosas = [], cual = -1;
  g.add(malla); sc.add(g); g.visible = false;
  function viste(i) {
    cual = i; v = SQ.TUNELES[i];
    for (const q of cosas) g.remove(q.m);
    ['c0', 'c1', 'c2'].forEach((c, j) => u[c].value.set(v.c[j])); u.luz.value.set(v.luz);
    u.liso.value = v.negro || 0; u.disco.value = v.disco || 0;
    cosas = Array.from({ length: v.n }, (_, k) => {
      const m = trasto(v.o[k % v.o.length]);
      m.traverse(q => { q.castShadow = q.receiveShadow = false; });
      g.add(m);
      return { m, s: (k + 0.5) / v.n * largo, a: k * 2.399, k: (v.k || 1.75) * (0.85 + 0.3 * ((k * 7) % 5) / 5), g: k * 1.7 };
    });
  }
  function cuelga(q, t, av) {
    const s = ((q.s - av) % largo + largo) % largo, y = boca - s, r = SQ.radioTubo(s) * 0.86, h = Math.max(0, s - boca) / (largo - boca);
    q.m.visible = y < 9;
    q.m.position.set(Math.cos(q.a) * r + Math.sin(t * 1.3 + s * 0.11) * 1.5 * h * h, y, Math.sin(q.a) * r + Math.cos(t * 1.05 + s * 0.13) * 1.5 * h * h);
    q.m.scale.setScalar(Math.max(0.001, q.k * Math.min(1, 0.30 + SQ.radioTubo(s) / 3.25 * 0.7) * (s < boca ? 1 : 1 - h * 0.6)));
    q.m.rotation.y = v.negro ? -g.rotation.y : -q.a + q.g * 0.2 + Math.sin(t * 3 + q.g) * 0.25;   // los ojos siempre del derecho
  }
  return {
    // tun: el de la partida, o null. Devuelve la fuerza de la bombilla (en el oscuro, parpadea)
    pinta(tun) {
      const va = !!tun && !!tun.espiral && !!tun.fase;
      g.visible = malla.visible = va;
      if (!va) return 1;
      if (cual !== tun.variante) viste(tun.variante);
      const t = tun.reloj + 0.6, av = t * 15, luz = v.negro && Math.sin(t * 31) * Math.sin(t * 13 + 1) > 0.45 ? 0.35 : 1;
      u.t.value = t; u.av.value = av; u.brillo.value = luz * (v.negro ? 1.5 : 1);
      g.position.set(3, 0, 6.3); g.rotation.y = -t * 2.3;
      for (const q of cosas) cuelga(q, t, av);
      return luz;
    },
  };
};

;
// Fans of Squish · adaptador · ESTRELLAS de gelatina: las que se ganan caen sobre la pantalla, se aplastan, rebotan y se empujan.
'use strict';
SQ.creaEstrellas = (sc, cam, trasto) => {
  const SITIOS = [[-1.5, 0.16, -0.25], [0, -0.14, 0], [1.5, 0.16, 0.25]], ALTO = 3.2;
  let todas = null, lista = [], z = 1;
  const cae = (m, i) => ({ m, i, h: 7, v: 0, sq: 1, vs: 0, bx: 0, vx: 0, a: SITIOS[i][2], va: 0 });
  function choca(e) {
    e.vs -= -e.v * 1.05; e.v = e.v < -1.5 ? -e.v * 0.34 : 0; e.h = 0;
    for (const o of lista) if (o !== e && o.h <= 0.4) { const d = Math.sign(o.i - e.i); o.vx += d * 1.9; o.va += d * 2.4; o.vs += 2.6; }
  }
  function mueve(e, dt) {
    if (e.h > 0 || e.v > 0) { e.v -= 26 * dt; e.h += e.v * dt; if (e.h < 0) choca(e); }
    e.vs += ((1 - e.sq) * 210 - e.vs * 9) * dt; e.sq = SQ.entre(e.sq + e.vs * dt, 0.45, 1.5);
    e.vx += (-e.bx * 60 - e.vx * 5) * dt; e.bx += e.vx * dt;
    e.va += (-(e.a - SITIOS[e.i][2]) * 60 - e.va * 5) * dt; e.a += e.va * dt;
  }
  return {
    sale(i) {
      if (!todas) todas = SITIOS.map(() => { const m = trasto('estrella'); sc.add(m); m.visible = false; return m; });
      if (!lista.some(e => e.i === i)) lista.push(cae(todas[i], i));
    },
    quita() { for (const e of lista) e.m.visible = false; lista = []; },
    // el dedo espachurra la estrella que toca (x, y en casillas del juego): se aplasta, da un botecito y menea. Devuelve si tocó alguna.
    // Vuelan cerca de la cámara, así que se compara con donde SE VEN en la pantalla, no con donde están
    toca(x, y) {
      for (const e of lista) {
        if (e.h > 0.4) continue;
        const v = e.m.position.clone().project(cam), sx = SQ.W / 2 + v.x * SQ.W / 2 * z, sy = (1 - v.y) / 2 * SQ.H * z;
        if (Math.hypot(x - sx, y - sy) >= 0.85 * z) continue;
        e.vs -= 7; e.v = 5; e.va += x < sx ? 4 : -4;
        return true;
      }
      return false;
    },
    // desde: desde dónde se mira; y, a qué altura de la pantalla, en casillas de las de siempre
    pinta(dt, tau, desde, y) {
      z = desde;
      for (const e of lista) {
        for (let q = 0; q < 2; q++) mueve(e, dt / 2);
        const late = 1 + Math.sin(tau * 3 + e.i) * 0.03, w = 1.4 * z / Math.sqrt(e.sq) * late;
        e.m.visible = true; e.m.rotation.y = -e.a - Math.sin(tau * 2 + e.i * 2) * 0.06;
        e.m.position.set(3 + (SITIOS[e.i][0] + e.bx) * z, ALTO + e.h, (y + SITIOS[e.i][1]) * z); e.m.scale.set(w, 1.4 * z * e.sq, w);
      }
    },
  };
};

;
// Fans of Squish · adaptador · TABLERO: la alfombra, las casillas que se encienden, los trastos, los charcos y el agujero del túnel.
'use strict';
SQ.creaTablero = (taller, modelos) => {
  const { sc } = taller, casillas = new Map(), LUZ = new THREE.Color('#ffe066');
  const cosas = SQ.creaCosasHuerto(taller);
  // los colores de la alfombra (de fuera a dentro) y de las casillas, y los trastos que estorban
  const TEMAS = {
    cocina: { alfombra: ['#0b8c86', '#ffe9c2', '#12998c'], casillas: ['#45c9ad', '#5fd9bd'], trastos: ['caja', 'maceta', 'olla'] },
    huerto: { alfombra: ['#7a4526', '#e2a867', '#4f9a3a'], casillas: ['#7fd450', '#94e05f'], trastos: ['lechuga', 'regadera', 'caja'] },
  };
  let g = null, trastos = [], ancho = 0, alto = 0;
  function losa(w, h, r, color, y, aspero = 0.7) {
    const s = new THREE.Shape(), a = -w / 2, b = -h / 2;
    s.moveTo(a + r, b); s.lineTo(-a - r, b); s.quadraticCurveTo(-a, b, -a, b + r); s.lineTo(-a, -b - r); s.quadraticCurveTo(-a, -b, -a - r, -b);
    s.lineTo(a + r, -b); s.quadraticCurveTo(a, -b, a, -b - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b);
    const f = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelOffset: -0.02, bevelSegments: 2, curveSegments: 6 });
    f.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(f, new THREE.MeshStandardMaterial({ color, roughness: aspero, envMapIntensity: 0.35 }));
    m.position.y = y; m.receiveShadow = true;
    return m;
  }
  function trasto(k) {
    const t = new THREE.Group();
    for (const { geo } of modelos.de(k).m) {
      const m = new THREE.Mesh(geo, taller.pulido);
      m.castShadow = m.receiveShadow = true;
      t.add(m, new THREE.Mesh(geo, taller.linea()));
    }
    return t;
  }
  function limpia() {
    if (!g) return;
    cosas.limpia();
    sc.remove(g);
    g.traverse(m => { if (m.isMesh && m.geometry.type === 'ExtrudeGeometry') { m.geometry.dispose(); m.material.dispose(); } });
    casillas.clear(); trastos = [];
  }
  // tres capas. En un tablero con huecos, cada casilla lleva las suyas y así dibujan su forma
  const CAPAS = [[0.72, 0.20, -0.06], [0.54, 0.16, -0.045], [0.34, 0.12, -0.03]];
  function alfombra(l, colores, fuera, pon) {
    CAPAS.forEach(([mas, r, y], i) => {
      if (!fuera.size) { g.add(losa(l.C + mas, l.R + mas, r, colores[i], y)); return; }
      for (let f = 0; f < l.R; f++) for (let c = 0; c < l.C; c++) if (!fuera.has(f + ',' + c)) pon(losa(1 + mas, 1 + mas, r, colores[i], y), f, c);
    });
  }
  function monta(l, ox, oy) {
    limpia();
    ancho = l.C; alto = l.R;
    g = new THREE.Group(); g.position.set(ox + l.C / 2, 0, oy + l.R / 2);
    sc.add(g);
    const pon = (m, r, c) => { m.position.x = c + 0.5 - l.C / 2; m.position.z = r + 0.5 - l.R / 2; g.add(m); };
    const tema = TEMAS[l.tema || 'cocina'], fuera = new Set((l.vacio || []).map(String));
    alfombra(l, tema.alfombra, fuera, pon);
    for (let r = 0; r < l.R; r++) for (let c = 0; c < l.C; c++) {
      if (fuera.has(r + ',' + c)) continue;
      const m = losa(0.95, 0.95, 0.10, tema.casillas[(r + c) % 2], -0.015, 0.55);
      m.userData = { base: m.material.color.clone(), k: 0, quiere: 0 };
      pon(m, r, c); casillas.set(r + ',' + c, m);
    }
    const mete = (k, [r, c]) => { const t = trasto(k); t.userData = { r, c, salta: 0 }; pon(t, r, c); trastos.push(t); return t; };
    l.tapa.forEach((p, i) => mete(tema.trastos[(i + l.tapa.length + l.R + (l.zana ? 0 : 1)) % 3], p));
    if (l.zana) mete('zana', l.zana);
    if (l.tema) cosas.monta(l, g, mete, trasto);
  }
  // t: { s: tamaño, oculto, hueco: de 0 a 1, cuánto se ha tragado ya el agujero }
  function anima(dt, t) {
    if (!g) return;
    g.visible = !t.oculto; g.scale.setScalar(Math.max(0.001, t.s));
    for (const m of casillas.values()) {
      const u = m.userData;
      u.k += (u.quiere - u.k) * Math.min(1, dt * 16); u.quiere = 0;
      m.material.color.copy(u.base).lerp(LUZ, u.k);
    }
    const hueco = t.hueco || 0;
    for (const q of trastos) {
      const u = q.userData;
      u.salta = Math.max(0, u.salta - dt * 2.2);
      q.position.y = Math.abs(Math.sin(u.salta * 9)) * 0.22 * u.salta; q.rotation.z = Math.sin(u.salta * 22) * 0.13 * u.salta;
      if (hueco) {
        q.scale.setScalar(Math.max(0.001, 1 - hueco)); q.rotation.y = hueco * 6; q.position.x *= 1 - hueco * 0.1; q.position.z *= 1 - hueco * 0.1;
      }
    }
  }
  // manchas planas sobre el suelo
  function mancha(color, opacidad, y, orden) {
    const s = new THREE.Shape();
    for (let i = 0; i <= 48; i++) { const a = i / 48 * SQ.TAU, q = 1 + 0.10 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacidad, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = orden; m.visible = false;
    sc.add(m);
    return m;
  }
  const charcos = [0, 1].map(() => mancha('#5cc4ff', 0.75, 0.035, 1)), agujero = [mancha('#35180e', 1, 0.06, 1), mancha('#1c0a06', 1, 0.08, 2)];
  return {
    monta, anima, trasto, donde: ([r, c]) => [g.position.x + c + 0.5 - ancho / 2, g.position.z + r + 0.5 - alto / 2], vivo: cosas.vivo, saca: cosas.saca, botaSeta: cosas.botaSeta,
    get grupo() { return g; },
    enciende(r, c, k = 0.85) { const m = casillas.get(r + ',' + c); if (m) m.userData.quiere = k; },
    saltaTrasto(r, c) { for (const t of trastos) if (t.userData.r === r && t.userData.c === c) t.userData.salta = 1; },
    charcos(lista) {
      lista.forEach((q, i) => {
        const m = charcos[i];
        m.visible = q.t < 7 && !!q.a;
        if (!m.visible) return;
        m.position.x = q.a.x + (q.a.k === 'sq1' ? -0.05 : 0.05); m.position.z = q.a.y + 0.25;
        m.scale.setScalar(0.25 + 0.62 * Math.min(1, q.t / 1.6)); m.material.opacity = 0.75 * Math.min(1, (7 - q.t) / 1.5);
      });
    },
    agujero(u) {
      agujero.forEach((m, i) => {
        m.visible = !!u && u.agujero > 0;
        if (m.visible) { m.position.x = u.cx; m.position.z = u.cy; m.scale.setScalar((i ? 1.25 : 1.5) * u.agujero); }
      });
    },
  };
};

;
// Fans of Squish · adaptador · ESCENA: junta el taller, los modelos y el tablero en lo que usa la partida (puerto `escena`), y hace retratos.
'use strict';
SQ.creaEscena = (lienzo, ruta) => {
  const taller = SQ.creaTaller(lienzo), modelos = SQ.creaModelos(ruta), tablero = SQ.creaTablero(taller, modelos), { sc, cam, ren } = taller;
  // pinta solo a unos cuantos y devuelve un lienzo con ese trozo del mundo; `fondo(g, c)` pinta antes lo de detrás
  function retrato(ver, [x, y, w, h], px, fondo) {
    const cosas = sc.children.filter(q => q.isGroup || q.isMesh), seVeian = cosas.map(q => q.visible), nitidez = ren.getPixelRatio(), antes = ren.getSize(new THREE.Vector2()), lejos = taller.aleja(1), vista = cam.view && cam.view.enabled ? { ...cam.view } : null;
    cosas.forEach(q => { q.visible = ver.includes(q); });
    cam.setViewOffset(SQ.W * 100, SQ.H * 100, x * 100, y * 100, w * 100, h * 100);
    taller.mide(px, Math.round(px * h / w), 1); taller.pinta();
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = px; c.height = Math.round(px * h / w);
    if (fondo) fondo(g, c);
    g.drawImage(ren.domElement, 0, 0);
    if (vista) cam.setViewOffset(vista.fullWidth, vista.fullHeight, vista.offsetX, vista.offsetY, vista.width, vista.height); else cam.clearViewOffset();
    taller.mide(antes.x, antes.y, nitidez); taller.aleja(lejos);
    cosas.forEach((q, i) => { q.visible = seVeian[i]; });
    return c;
  }
  const tierra = SQ.creaTierra(), estrellas = SQ.creaEstrellas(sc, cam, tablero.trasto);
  let topo = null, espiral = null;   // del huerto: llegan con sus modelos
  return {
    retrato, modelos, tierra, estrellas,
    cuerpo: (k, w, h) => new SQ.Cuerpo(taller, modelos.de(k), w, h),
    trasto(k) { const t = tablero.trasto(k); sc.add(t); return t; },
    tablero: tablero.monta, anima: tablero.anima, enciende: tablero.enciende, saltaTrasto: tablero.saltaTrasto, charcos: tablero.charcos, agujero: tablero.agujero,
    vivo: tablero.vivo, botaSeta: tablero.botaSeta, saca: (q, retraso) => tablero.saca(q, retraso, () => tierra.terrones(...tablero.donde(q), 7, 2.6)),
    terrones: tierra.terrones, salpica: tierra.salpica, aleja: taller.aleja,
    abreHuerto(caras) { topo = SQ.creaTopo3d({ cuerpo: this.cuerpo, trasto: this.trasto }, caras); espiral = SQ.creaEspiral3d(sc, tablero.trasto); },
    // el topo y su túnel; devuelve la fuerza de la bombilla
    pintaHuerto(E, dt) { if (!topo) return 1; topo.pinta(E.topo, dt, E.tau); return espiral.pinta(E.tun); },
    lienzo,
    mide(ancho, alto, nitidez) { cam.clearViewOffset(); taller.mide(ancho, alto, nitidez); },
    // mira solo a un trozo del mundo, [x, y, ancho, alto], y lo pinta de `ancho` por `alto` píxeles
    enfoca([x, y, w, h], ancho, alto) { cam.setViewOffset(SQ.W * 100, SQ.H * 100, x * 100, y * 100, w * 100, h * 100); taller.mide(ancho, alto, 1); },
    pinta: taller.pinta, tiembla: taller.tiembla,
  };
};

;
// Fans of Squish · adaptador · dibujo plano por encima de los animales · TRAZOS: el corazón, la mano que enseña, la nube de protesta, la estrella y las zetas.
'use strict';
(() => {
  const { TAU } = SQ,
    LIN = '#35121a';
  function corazon(g, x, y, k, al, c = '#ff5d8a') {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.globalAlpha = al;
    g.beginPath();
    g.moveTo(0, 0.42);
    g.bezierCurveTo(-0.72, -0.05, -0.42, -0.55, 0, -0.2);
    g.bezierCurveTo(0.42, -0.55, 0.72, -0.05, 0, 0.42);
    g.fillStyle = c;
    g.fill();
    g.lineWidth = 0.12;
    g.strokeStyle = '#5b1220';
    g.stroke();
    g.restore();
  }
  function mano(g, x, y, aprieta) {
    g.save();
    g.translate(x, y);
    const k = 0.0165 * (aprieta ? 0.92 : 1);
    g.scale(k, k);
    g.rotate(-0.35);
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-9, 2);
    g.lineTo(-9, -38);
    g.arc(0, -38, 9, Math.PI, 0);
    g.lineTo(9, -8);
    g.lineTo(30, -3);
    g.quadraticCurveTo(42, 2, 40, 16);
    g.lineTo(33, 46);
    g.lineTo(-10, 46);
    g.lineTo(-30, 16);
    g.quadraticCurveTo(-34, 4, -22, 4);
    g.closePath();
    g.shadowColor = 'rgba(60,20,10,.4)';
    g.shadowBlur = 14;
    g.shadowOffsetY = 6;
    g.fillStyle = '#fff6ea';
    g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = '#3a1420';
    g.lineWidth = 5;
    g.stroke();
    g.beginPath();
    g.moveTo(20, -3);
    g.lineTo(18, 12);
    g.moveTo(31, 0);
    g.lineTo(29, 14);
    g.lineWidth = 3.4;
    g.stroke();
    g.restore();
  }
  function nube(g, x, y, k, tau) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.rotate(Math.sin(tau * 9) * 0.05);
    const B = [
      [-0.4, 0.05, 0.21],
      [-0.2, -0.15, 0.23],
      [0.08, -0.2, 0.25],
      [0.34, -0.07, 0.22],
      [0.4, 0.12, 0.17],
      [0.14, 0.19, 0.21],
      [-0.17, 0.19, 0.2],
    ];
    for (const [c, m] of [
      [LIN, 0.045],
      ['#fffaf2', 0],
    ]) {
      g.fillStyle = c;
      for (const [u, v, q] of B) {
        g.beginPath();
        g.arc(u, v, q + m, 0, TAU);
        g.fill();
      }
      for (const [u, v, q] of [
        [-0.34, 0.44, 0.075],
        [-0.44, 0.6, 0.042],
      ]) {
        g.beginPath();
        g.arc(u, v, q + m, 0, TAU);
        g.fill();
      }
      if (!m) g.fillRect(-0.3, -0.12, 0.6, 0.28);
    }
    g.beginPath();
    for (let i = 0; i <= 90; i++) {
      const t = i / 90,
        a = t * TAU * 3.6 + tau * 2.2,
        q = 0.17 + 0.055 * Math.sin(t * 17);
      const u = -0.17 + t * 0.34 + Math.cos(a) * q * 0.62,
        v = Math.sin(a) * q * 0.85;
      g[i ? 'lineTo' : 'moveTo'](u, v);
    }
    g.lineWidth = 0.034;
    g.lineJoin = g.lineCap = 'round';
    g.strokeStyle = '#d9303f';
    g.stroke();
    g.restore();
  }
  function zetas(g, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.5 + i / 3) % 1;
      g.save();
      g.translate(x + 0.25 + q * 0.45 + Math.sin(q * 6 + i) * 0.05, y - 0.2 - q * 0.9);
      g.rotate(-0.15 + Math.sin(q * 5) * 0.15);
      const s = 0.12 + q * 0.16;
      g.globalAlpha = Math.sin(q * Math.PI);
      g.beginPath();
      g.moveTo(-s, -s);
      g.lineTo(s, -s);
      g.lineTo(-s, s);
      g.lineTo(s, s);
      g.lineJoin = g.lineCap = 'round';
      g.lineWidth = 0.13;
      g.strokeStyle = LIN;
      g.stroke();
      g.lineWidth = 0.065;
      g.strokeStyle = '#fff';
      g.stroke();
      g.restore();
    }
  }
  function estrella(g, x, y, r, c, giro = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(giro);
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.5 : r;
      g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
    }
    g.closePath();
    g.lineJoin = 'round';
    g.lineWidth = r * 0.42;
    g.strokeStyle = LIN;
    g.stroke();
    g.fillStyle = c;
    g.fill();
    g.restore();
  }
  function mareo(g, x, y, t) {
    for (let i = 0; i < 4; i++) {
      const a = t * 5 + (i * TAU) / 4;
      estrella(g, x + Math.cos(a) * 0.55, y + Math.sin(a) * 0.18, 0.13, '#ffd93b', a);
    }
  }
  Object.assign((SQ.dibujo = SQ.dibujo || {}), { corazon, mano, nube, zetas, estrella, mareo });
})();

;
// Fans of Squish · adaptador · dibujo plano por encima de los animales · LÍOS: lágrimas, basura que vuela, humo y la explosión.
'use strict';
(() => {
  const { TAU } = SQ,
    LIN = '#35121a';
  function chorro(g, x, y, lado, t) {
    g.save();
    g.translate(x, y);
    for (const [w, c] of [
      [0.17, '#2a6fae'],
      [0.11, '#8fdcff'],
      [0.04, '#ffffff'],
    ]) {
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(lado * 0.55, -0.75 - Math.sin(t * 20) * 0.05, lado * 0.98, 0.72);
      g.lineWidth = w;
      g.lineCap = 'round';
      g.strokeStyle = c;
      g.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const q = (t * 2.6 + i / 4) % 1,
        a = 1 - q;
      g.beginPath();
      g.arc(lado * (2 * a * q * 0.55 + q * q * 0.98) + Math.sin(i * 9 + t * 8) * 0.07, 2 * a * q * -0.8 + q * q * 0.72, 0.055, 0, TAU);
      g.fillStyle = '#bfeaff';
      g.fill();
      g.lineWidth = 0.02;
      g.strokeStyle = '#2a6fae';
      g.stroke();
    }
    g.restore();
  }
  function basura(g, x, y, a, tipo) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.lineWidth = 0.045;
    g.lineJoin = 'round';
    g.strokeStyle = LIN;
    g.beginPath();
    if (tipo === 0) {
      g.roundRect(-0.13, -0.19, 0.26, 0.38, 0.05);
      g.fillStyle = '#d9e2ec';
      g.fill();
      g.stroke();
      g.fillStyle = '#ee3b36';
      g.fillRect(-0.11, -0.08, 0.22, 0.16);
    } else if (tipo === 1) {
      g.moveTo(0, -0.2);
      for (const [u, v] of [
        [0.24, 0.16],
        [0.08, 0.04],
        [0, 0.24],
        [-0.08, 0.04],
        [-0.24, 0.16],
      ])
        g.lineTo(u, v);
      g.closePath();
      g.fillStyle = '#ffd84a';
      g.fill();
      g.stroke();
    } else {
      g.arc(0, 0.04, 0.18, 0, TAU);
      g.fillStyle = '#3fae5a';
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(-0.1, -0.24);
      g.lineTo(0, -0.12);
      g.lineTo(0.1, -0.24);
      g.stroke();
    }
    g.restore();
  }
  function humo(g, x, y, t) {
    const B = [...Array(9).keys()].map(i => {
      const a = i * 2.4,
        q = (0.2 + (i % 3) * 0.26) * (1 + t * 0.6);
      return [x + Math.cos(a) * q * 1.9, y + Math.sin(a) * q * 0.7 - t * 0.4, (0.46 + (i % 2) * 0.14) * (0.7 + t * 0.5)];
    });
    g.save();
    g.globalAlpha = t < 0.55 ? 1 : Math.max(0, (1 - t) / 0.45);
    for (const [c, m] of [
      [LIN, 0.05],
      ['#f4eef6', 0],
    ]) {
      g.fillStyle = c;
      for (const [u, v, r] of B) {
        g.beginPath();
        g.arc(u, v, r + m, 0, TAU);
        g.fill();
      }
    }
    g.restore();
  }
  function bum(g, x, y, t) {
    const k = t < 0.12 ? t / 0.12 : 1,
      al = t < 0.75 ? 1 : Math.max(0, 1 - (t - 0.75) / 0.35),
      pico = (n, r, q, c, giro) => {
        g.beginPath();
        for (let i = 0; i < n * 2; i++) {
          const a = giro + (i * Math.PI) / n,
            s = (i % 2 ? q : r) * (1 + 0.12 * Math.sin(i * 7.3));
          g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * s, Math.sin(a) * s);
        }
        g.closePath();
        g.fillStyle = c;
        g.fill();
      };
    g.save();
    g.translate(x, y);
    g.globalAlpha = al;
    g.scale(k * (1 + t * 0.25), k * (1 + t * 0.25));
    pico(13, 2.25, 1.45, LIN, 0.1);
    pico(13, 2.12, 1.4, '#ff5a1f', 0.1);
    pico(12, 1.65, 1.12, '#ffb41f', 0.3);
    pico(11, 1.12, 0.8, '#fff3a8', 0.5);
    g.rotate(-0.1);
    g.font = '700 .92px Fredoka, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 0.26;
    g.strokeStyle = LIN;
    g.strokeText(tr('¡BUM!'), 0, 0.04);
    g.fillStyle = '#fff';
    g.fillText(tr('¡BUM!'), 0, 0.04);
    g.restore();
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9 + 0.3,
        d = 0.7 + t * 2.6,
        r = 0.36 * (1 - t * 0.55);
      if (r <= 0) continue;
      g.globalAlpha = Math.max(0, 0.9 - t * 0.85);
      g.beginPath();
      g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, TAU);
      g.fillStyle = i % 2 ? '#5a4a44' : '#8a746a';
      g.fill();
    }
    g.globalAlpha = 1;
  }
  Object.assign((SQ.dibujo = SQ.dibujo || {}), { chorro, basura, humo, bum });
})();

;
// Fans of Squish · adaptador · dibujo plano por encima de los animales · FONDO: el confeti de la fiesta y la pared del túnel.
'use strict';
(() => {
  const { TAU } = SQ,
    LIN = '#35121a';
  function confeti(g, P, dt, H) {
    for (const p of P) {
      p.y += p.v * dt;
      p.f += dt * 5;
      if (p.y > H + 0.3) p.y = -0.3;
      g.save();
      g.translate(p.x + Math.sin(p.f * 0.6) * 0.3, p.y);
      g.rotate(p.f * 0.7);
      g.scale(1, Math.cos(p.f));
      g.fillStyle = p.c;
      g.fillRect(-p.a, -p.a * 0.6, p.a * 2, p.a * 1.2);
      g.restore();
    }
  }
  function tunel(g, W, H, y, tapon) {
    g.fillStyle = '#4a2416';
    g.fillRect(0, 0, W, H);
    const borde = (s, v) => W / 2 + s * (1.98 + 0.22 * Math.sin((v + y) * 1.3 + s) + 0.14 * Math.sin((v + y) * 2.9 + s * 2));
    for (const [m, c] of [
      [0, '#8a4a28'],
      [0.18, '#c47a45'],
      [0.34, '#35180e'],
    ]) {
      g.beginPath();
      for (const s of [-1, 1])
        for (let i = 0; i <= 40; i++) {
          const v = ((s < 0 ? i : 40 - i) / 40) * H;
          let x = borde(s, v) - s * m;
          if (tapon) x -= s * Math.max(0, 1 - Math.abs(v - 10.2) / 1.7) * 0.8;
          g[s < 0 && !i ? 'moveTo' : 'lineTo'](x, v);
        }
      g.closePath();
      g.fillStyle = c;
      g.fill();
    }
    for (let i = 0; i < 16; i++) {
      const v = ((((i * 2.37 - y * 0.9) % 16) + 16) % 16) - 1.5,
        s = i % 2 ? 1 : -1,
        x = borde(s, v) + s * (0.3 + ((i * 7) % 5) * 0.06);
      g.beginPath();
      g.ellipse(x, v, 0.13 + (i % 3) * 0.05, 0.1 + (i % 3) * 0.04, i, 0, TAU);
      g.fillStyle = ['#e3b184', '#ff6a4a', '#f0d2a8'][i % 3];
      g.fill();
      g.lineWidth = 0.035;
      g.strokeStyle = LIN;
      g.stroke();
    }
    g.strokeStyle = 'rgba(255,226,190,.30)';
    g.lineCap = 'round';
    g.lineWidth = 0.05;
    if (!tapon)
      for (let i = 0; i < 12; i++) {
        const x = W / 2 + Math.sin(i * 4.7) * 1.5,
          v = ((((i * 3.1 - y * 1.6) % 15) + 15) % 15) - 1;
        g.beginPath();
        g.moveTo(x, v);
        g.lineTo(x, v + 1.1);
        g.stroke();
      }
  }
  Object.assign((SQ.dibujo = SQ.dibujo || {}), { confeti, tunel });
})();

;
// Fans of Squish · adaptador · dibujo plano · BOCADILLO: lo que quiere cada especie, sin una palabra (las del huerto, en huerto/bocadillos.js). R: los retratos ya pintados de cada animal.
'use strict';
(() => {
  const LUZ = '#ffe066', MENTA = '#bfeee0', CLARO = '#e8fbf5', ROJO = '#e8403a';
  const pon = (g, c, x, y, h) => { if (c) g.drawImage(c, x - h * c.width / c.height / 2, y - h / 2, h * c.width / c.height, h); };
  function celda(g, x, y, l, color) {
    g.beginPath(); g.roundRect(x - l / 2, y - l / 2, l, l, l * 0.16); g.fillStyle = color; g.fill();
    g.lineWidth = 0.022; g.strokeStyle = '#0b8c86'; g.stroke();
  }
  function aspa(g, u, v, q, grosor) {
    g.beginPath(); g.moveTo(u - q, v - 0.04 - q); g.lineTo(u + q, v - 0.04 + q); g.moveTo(u + q, v - 0.04 - q); g.lineTo(u - q, v - 0.04 + q);
    g.lineWidth = grosor; g.lineCap = 'round'; g.strokeStyle = ROJO; g.stroke();
  }
  // «que no me toque nadie»: una casilla tachada a cada lado
  function aSuAire(g, R, k, { lados, l, q, grosor, h }) {
    for (const [u, v] of lados) { celda(g, u, v - 0.04, l, CLARO); aspa(g, u, v, q, grosor); }
    pon(g, R[k], 0, -0.04, h);
  }
  function rejilla(g, filas, columnas, [ancho, alto], l, pinta) {
    for (let i = 0; i < filas; i++) for (let j = 0; j < columnas; j++) celda(g, (j - (columnas - 1) / 2) * ancho, (i - 1) * alto - 0.04, l, pinta(i, j) ? LUZ : MENTA);
  }
  const QUIERE = SQ.dibujo.quiere = {
    bunny(g, R) { pon(g, R.zana, -0.36, -0.04, 0.92); SQ.dibujo.corazon(g, 0.12, -0.02, 0.30, 1); pon(g, R.bunny, 0.50, -0.04, 0.62); },
    sq(g, R) { pon(g, R.sq1, -0.40, -0.02, 0.74); pon(g, R.sq2, 0.40, -0.02, 0.74); SQ.dibujo.corazon(g, 0, -0.26, 0.28, 1); },
    fox(g, R) { rejilla(g, 3, 3, [0.33, 0.33], 0.30, (i, j) => i !== 1 && j !== 1); pon(g, R.fox, -0.33, -0.37, 0.46); },
    beaver(g, R) { aSuAire(g, R, 'beaver', { lados: [[-0.44, 0], [0.44, 0], [0, -0.38], [0, 0.38]], l: 0.32, q: 0.08, grosor: 0.055, h: 0.50 }); },
    coon(g, R) { aSuAire(g, R, 'coon', { lados: [[-0.50, 0], [0.50, 0], [0, -0.40], [0, 0.38]], l: 0.28, q: 0.07, grosor: 0.05, h: 0.72 }); },
    vaca(g, R) { pon(g, R.vaca, -0.46, -0.04, 0.94); SQ.dibujo.corazon(g, -0.12, -0.06, 0.26, 1); pon(g, R.cow, 0.38, -0.04, 0.72); },
    huron(g, R) { rejilla(g, 3, 5, [0.30, 0.32], 0.28, i => i !== 1); pon(g, R.huron, -0.15, -0.36, 0.44); },
    perro(g, R) {
      pon(g, R.perro1, -0.46, -0.04, 0.66); pon(g, R.perro2, 0.46, -0.04, 0.66);
      g.setLineDash([0.07, 0.06]); g.beginPath(); g.moveTo(-0.16, -0.10); g.lineTo(0.16, -0.10); g.lineWidth = 0.05; g.lineCap = 'butt'; g.strokeStyle = ROJO; g.stroke(); g.setLineDash([]);
    },
  };
  SQ.dibujo.piezas = { pon, celda, aspa, aSuAire, rejilla, LUZ, MENTA };
  function globo(g) {
    const caja = new Path2D();
    caja.roundRect(-0.82, -0.62, 1.64, 1.16, 0.40);
    g.beginPath(); g.moveTo(-0.28, 0.44); g.quadraticCurveTo(-0.42, 0.70, -0.70, 0.80); g.quadraticCurveTo(-0.34, 0.82, -0.02, 0.50); g.closePath();
    g.lineJoin = 'round'; g.lineWidth = 0.10; g.strokeStyle = '#35121a'; g.stroke(); g.stroke(caja);
    g.fillStyle = '#fffaf2'; g.fill(); g.fill(caja);
  }
  // k: tamaño; izq: el rabito del globo, hacia la derecha
  SQ.dibujo.bocadillo = (g, x, y, k, especie, R, izq) => {
    if (k < 0.02) return;
    g.save(); g.translate(x, y); g.scale(k * (izq ? -1 : 1), k);
    globo(g);
    if (izq) g.scale(-1, 1);
    if (QUIERE[especie]) QUIERE[especie](g, R);
    g.restore();
  };
})();

;
// Fans of Squish · adaptador · dibujo plano · ENCIMA: lo que va pintado sobre cada animal (zetas, mareo, lágrimas, la nube de «no cabe») y lo
// que vuela entre ellos. Lo usan el tablero (interfaz/lienzo.js) y la cocina del inicio (inicio/vivos.js).
'use strict';
SQ.dibujo.sobreUno = (g, a, t) => {
  const { dibujo, E } = SQ, [x, y] = a.b.donde();
  if (a.sueno && !a.mimo) dibujo.zetas(g, x, y, t + a.fila);
  if (a.estrellas || a.mareado > 1.3) dibujo.mareo(g, x, y - 0.55, t);
  if (a.chorros) for (const s of [-1, 1]) dibujo.chorro(g, x + s * 0.20, y - 0.02, s, t + a.fila);
  if (a.nube > 0.03) dibujo.nube(g, SQ.entre(x + 0.80, E.x0 + 0.75, E.x1 - 0.75), Math.max(0.8, y - 1.22), a.nube * (1.05 + Math.sin(t * 7) * 0.03), t);
};
SQ.dibujo.vuelan = (g, E) => {
  const { dibujo } = SQ;
  for (const q of E.tiros) if (q.t > 0) { const k = q.t / q.d; dibujo.basura(g, SQ.mezcla(q.x0, q.x1, k), SQ.mezcla(q.y0, q.y1, k) - Math.sin(k * Math.PI) * 1.1, k * 9, q.tipo); }
  for (const q of E.humos) dibujo.humo(g, q.x, q.y, q.t / 0.9);
  for (const q of E.bums) {   // `k`: más pequeña, para la casa
    g.save(); g.translate(q.x, q.y); g.scale(q.k || 1, q.k || 1); dibujo.bum(g, 0, 0, q.t); g.restore();
  }
  for (const p of E.part) if (p.t > 0) dibujo.corazon(g, p.x + Math.sin(p.t * 4 + p.f) * 0.14, p.y - p.t * p.v, p.k * Math.min(1, p.t * 8), Math.max(0, 1 - p.t / 1.3));
};

;
// Fans of Squish · adaptador · huerto · BOCADILLOS: lo que quieren las variantes, el sol, la sombra, el barro y «gírame». Sigue a dibujo/bocadillo.js.
'use strict';
(() => {
  const { pon, celda, aspa, aSuAire, LUZ, MENTA } = SQ.dibujo.piezas, corazon = SQ.dibujo.corazon, TINTA = '#35121a';
  function sol(g, x, y, r) {
    g.strokeStyle = TINTA; g.lineCap = 'round';
    for (const [ancho, color] of [[0.10, TINTA], [0.055, '#ffb41f']]) {
      g.lineWidth = ancho; g.strokeStyle = color; g.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); g.lineTo(x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75); }
      g.stroke();
    }
    g.beginPath(); g.arc(x, y, r, 0, SQ.TAU); g.fillStyle = '#ffd23c'; g.fill(); g.lineWidth = 0.03; g.strokeStyle = TINTA; g.stroke();
  }
  function nube(g, x, y, r) {
    const bolas = [[-0.9, 0.15, 0.6], [0, -0.2, 0.85], [0.9, 0.15, 0.6], [0, 0.3, 0.6]];
    for (const [extra, color] of [[0.03, TINTA], [0, '#ffffff']]) { g.fillStyle = color; g.beginPath(); for (const [a, b, c] of bolas) { g.moveTo(x + a * r + c * r + extra, y + b * r); g.arc(x + a * r, y + b * r, c * r + extra, 0, SQ.TAU); } g.fill(); }
  }
  function charco(g, x, y, r) {
    g.beginPath(); g.ellipse(x, y, r, r * 0.62, 0, 0, SQ.TAU); g.ellipse(x + r * 0.75, y + r * 0.42, r * 0.36, r * 0.26, 0, 0, SQ.TAU);
    g.lineWidth = 0.05; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = '#7a4a2e'; g.fill();
    g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.2, r * 0.3, r * 0.12, -0.3, 0, SQ.TAU); g.fillStyle = '#a8704c'; g.fill();
  }
  // la flecha redonda: «gírame»
  SQ.dibujo.flechaGiro = (g, x, y, r) => {
    const fin = 4.35, [px, py] = [x + Math.cos(fin) * r, y + Math.sin(fin) * r], a = fin + Math.PI / 2 + 0.2, l = r * 0.62;
    const punta = () => { g.beginPath(); g.moveTo(px + Math.cos(a) * l, py + Math.sin(a) * l); g.lineTo(px + Math.cos(a + 2.2) * l * 0.95, py + Math.sin(a + 2.2) * l * 0.95); g.lineTo(px + Math.cos(a - 2.2) * l * 0.95, py + Math.sin(a - 2.2) * l * 0.95); g.closePath(); };
    g.lineJoin = g.lineCap = 'round';
    for (const [ancho, color] of [[r * 0.52, TINTA], [r * 0.30, '#2fa8ff']]) {
      g.lineWidth = ancho; g.strokeStyle = g.fillStyle = color; g.beginPath(); g.arc(x, y, r, -0.55, fin); g.stroke();
      punta(); if (color === TINTA) { g.lineWidth = r * 0.22; g.stroke(); } g.fill();
    }
  };
  Object.assign(SQ.dibujo.quiere, {
    conejoN(g, R) { pon(g, R.zana, -0.34, -0.04, 0.86); aspa(g, -0.34, -0.02, 0.24, 0.10); pon(g, R.conejoN, 0.42, -0.04, 1.02); },
    sqA(g, R) { aSuAire(g, R, 'sqA', { lados: [[-0.42, 0], [0.42, 0]], l: 0.32, q: 0.08, grosor: 0.055, h: 0.96 }); },
    zorroB(g, R) {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const borde = i !== 1 || j % 4 === 0, x = (j - 2) * 0.31, y = (i - 1) * 0.33; celda(g, x, y - 0.04, 0.28, borde ? MENTA : LUZ); if (borde && (i + j) % 2 === 0) aspa(g, x, y, 0.06, 0.045); }
      pon(g, R.zorroB, 0, -0.05, 0.56);
    },
    castorV(g, R) { for (const s of [-1, 1]) { celda(g, s * 0.52, -0.04, 0.36, LUZ); corazon(g, s * 0.52, -0.06, 0.20, 1); } pon(g, R.castorV, 0, -0.04, 0.72); },
    mapacheD(g, R) { charco(g, -0.50, -0.26, 0.17); aspa(g, -0.48, -0.20, 0.13, 0.07); pon(g, R.caja, -0.48, 0.22, 0.34); aspa(g, -0.48, 0.26, 0.13, 0.07); pon(g, R.mapacheD, 0.26, -0.04, 0.98); },
    huronR(g, R) {
      for (let i = 0; i < 3; i++) celda(g, -0.36, (i - 1) * 0.33 - 0.04, 0.30, LUZ);
      g.save(); g.translate(0.22, -0.04); g.rotate(Math.PI / 2); pon(g, R.huronR, 0, 0, 0.24); g.restore();
    },
    meer(g, R) { sol(g, -0.36, -0.04, 0.19); pon(g, R.meer, 0.36, -0.04, 0.96); },
    cow(g, R) { nube(g, -0.40, -0.22, 0.20); g.fillStyle = '#3b6b5a88'; g.beginPath(); g.ellipse(-0.40, 0.24, 0.30, 0.10, 0, 0, SQ.TAU); g.fill(); pon(g, R.cow, 0.32, -0.02, 0.62); },
    barroSi(g, R) { charco(g, -0.38, 0, 0.30); corazon(g, -0.38, -0.26, 0.22, 1); pon(g, R.coon, 0.38, -0.04, 0.96); },
    barroNo(g) { charco(g, -0.04, -0.04, 0.38); aspa(g, 0, 0, 0.30, 0.11); },
    gira(g) { SQ.dibujo.flechaGiro(g, 0, -0.04, 0.32); },
  });
})();

;
// Fans of Squish · adaptador · huerto · A OSCURAS: una manta negra sobre el tablero con un círculo de luz por cada animal contento y otro por el
// que se lleva en la mano. El suelo donde esperan queda en penumbra, para poder verlos.
'use strict';
// lo que alumbra un animal, en casillas
SQ.dibujo.alcance = (E, a) => {
  if (a.puesto && a.bien) return 1.05 + Math.max(a.w, a.h) * 0.62;
  if (E.suj && E.suj.a === a) return 1.15;
  return a.puesto ? 0.7 : 0;
};
// los círculos de luz de ahora, [x, y, radio]; `memoria` los hace crecer y apagarse poco a poco
SQ.dibujo.luces = (E, memoria) => {
  const luces = [], { alcance } = SQ.dibujo;
  for (const a of E.A) {
    memoria[a.k] = (memoria[a.k] || 0) + (alcance(E, a) - (memoria[a.k] || 0)) * 0.12;
    if (memoria[a.k] > 0.05) luces.push([a.x, a.y, memoria[a.k] * (1 + 0.02 * Math.sin(E.tau * 9 + a.x))]);
  }
  return luces;
};
SQ.dibujo.oscuro = (g, E, memoria) => {
  const { puzle: l, OX, OY } = E, luces = SQ.dibujo.luces(E, memoria);
  const manto = E.escena === 'fiesta' ? 0 : 1;
  memoria.manto = (memoria.manto || 0) + (manto - (memoria.manto || 0)) * 0.08;
  if (memoria.manto < 0.02) return;
  const luz = (paradas, [x, y, r]) => { const q = g.createRadialGradient(x, y, 0, x, y, r); paradas.forEach(([k, c]) => q.addColorStop(k, c)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, SQ.TAU); g.fill(); };
  g.save(); g.globalAlpha = memoria.manto;
  g.fillStyle = 'rgba(16,8,20,.42)'; g.fillRect(E.x0 - 2, 0, E.x1 - E.x0 + 4, 30);
  g.fillStyle = 'rgba(16,8,20,.90)'; g.beginPath(); g.roundRect(OX - 0.36, OY - 0.36, l.C + 0.72, l.R + 0.72, 0.3); g.fill();
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out';
  for (const q of luces) luz([[0, 'rgba(0,0,0,1)'], [0.62, 'rgba(0,0,0,.94)'], [1, 'rgba(0,0,0,0)']], q);
  g.globalCompositeOperation = 'source-over';
  for (const q of luces) luz([[0, 'rgba(255,214,120,.20)'], [1, 'rgba(255,190,90,0)']], q);
  g.restore();
};

;
// Fans of Squish · adaptador · huerto · dibujo plano por encima del túnel: la luz de la bombilla del topo, los terrones que pasan, el barro que
// se estampa en la pantalla y el círculo que se cierra al entrar y al salir.
'use strict';
(() => {
  const { TAU } = SQ, TINTA = '#35121a';
  const MANCHAS = [[1.0, 3.0, 0.62], [4.9, 4.4, 0.72], [2.5, 1.8, 0.42], [5.2, 9.4, 0.55], [0.8, 8.8, 0.7], [3.7, 11.2, 0.6], [1.7, 6.0, 0.34]].map(([x, y, r], i) => ({ x, y, r, sale: 0.15 + i * 0.18 }));
  function luz(g, x, y, r, paradas) {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    paradas.forEach(([k, c]) => q.addColorStop(k, c));
    g.fillStyle = q; g.fillRect(-20, 0, SQ.W + 40, SQ.H + 5);
  }
  function bombilla(g, x, y, v, fuerza, t) {
    if (v.negro) luz(g, x, y + 1, fuerza > 0.5 ? 4.6 : 1.8, [[0, 'rgba(10,4,14,0)'], [0.55, 'rgba(10,4,14,.12)'], [1, 'rgba(10,4,14,.52)']]);
    g.globalCompositeOperation = 'lighter';
    const z = fuerza * (1 + 0.05 * Math.sin(t * 23));
    for (const [r, o] of [[2.4, 0.15], [0.75, 0.55]]) luz(g, x, y, r * z, [[0, `rgba(255,226,130,${o})`], [1, 'rgba(255,180,70,0)']]);
    g.globalCompositeOperation = 'source-over';
  }
  function terrones(g, v, t) {
    const colores = v.disco ? ['#ffe27a', '#ff8a9a', '#a0ecff'] : v.negro ? ['#3a2638', '#3a2638', '#4a3248'] : ['#8f5434', '#c98d5a', '#6b3d26'];
    for (let i = 0; i < 22; i++) {
      const k = (t * 1.5 + i * 0.381) % 1, a = i * 2.4 - t * 2.6, r = 1.9 + k * k * 7, w = 0.03 + 0.13 * k * k;
      g.beginPath(); g.ellipse(3 + Math.cos(a) * r, 6.3 + Math.sin(a) * r, w * 1.2, w, a * 3, 0, TAU);
      g.fillStyle = colores[i % 3]; g.fill(); g.lineWidth = w * 0.28; g.strokeStyle = TINTA; g.stroke();
    }
  }
  // un pegote que se estampa y va chorreando
  function mancha(g, { x, y, r, sale }, reloj) {
    const k = reloj - sale;
    if (k < 0) return;
    const s = Math.min(1, k / 0.10) * (1 + 0.25 * Math.max(0, 1 - k / 0.3) * Math.cos(k * 30)), chorrea = Math.max(0, k - 0.35) * 0.9;
    g.save(); g.translate(x, y); g.beginPath();
    for (let j = 0; j <= 60; j++) {
      const a = j / 60 * TAU, q = r * s * (1 + 0.07 * Math.sin(a * 5 + x * 3) + 0.09 * Math.sin(a * 3 + y)), px = Math.cos(a) * q;
      let py = Math.sin(a) * q;
      if (py > 0) for (const [dx, largo] of [[-0.4, 0.7], [0.12, 1.2], [0.5, 0.5]]) py += Math.exp(-((px / r - dx) ** 2) * 13) * chorrea * largo;
      g[j ? 'lineTo' : 'moveTo'](px, py);
    }
    g.closePath(); g.fillStyle = '#7a4a2e'; g.fill(); g.lineWidth = 0.055; g.lineJoin = 'round'; g.strokeStyle = TINTA; g.stroke();
    g.beginPath(); g.ellipse(-r * 0.3 * s, -r * 0.35 * s, r * 0.24 * s, r * 0.13 * s, -0.6, 0, TAU); g.fillStyle = 'rgba(255,226,196,.65)'; g.fill();
    g.restore();
  }
  SQ.dibujo.espiral = (g, tun, topo, fuerza) => {
    const v = SQ.TUNELES[tun.variante], t = tun.reloj + 0.6;
    bombilla(g, topo.x, topo.y - 0.95 * topo.s, v, fuerza, t); terrones(g, v, t);
    if (v.barro) for (const m of MANCHAS) mancha(g, m, tun.reloj);
  };
  // k: de 0, cerrado, a 1, abierto del todo. W y H, lo que se ve
  SQ.dibujo.iris = (g, k, W, H) => {
    if (k >= 1) return;
    const r = Math.max(0.001, k * Math.hypot(W, H) / 2 * 1.05);
    g.fillStyle = '#1c0a06'; g.beginPath(); g.rect(-20, -1, W + 40, H + 8); g.moveTo(W / 2 + r, H / 2); g.arc(W / 2, H / 2, r, 0, TAU, true); g.fill('evenodd');
  };
})();

;
// Fans of Squish · adaptador · VOCES: los ruiditos de los animales y los efectos, por código. Provisionales: los definitivos los graban ellos.
'use strict';
SQ.creaVoz = () => {
  let ac = null,
    sal = null;
  const arranca = () => {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ac = new C();
      sal = ac.createDynamicsCompressor();
      const g = ac.createGain();
      g.gain.value = 0.8;
      sal.connect(g);
      g.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume();
  };
  // tipo de voz: tono, onda y como se abre la boca (dos formantes de inicio a fin)
  const V = {
    bunny: { f: 880, o: 'triangle', a: [500, 1500], b: [380, 2600], d: 0.24 },
    sq1: { f: 1180, o: 'triangle', a: [600, 1900], b: [420, 3000], d: 0.1, n: 3 },
    sq2: { f: 1040, o: 'triangle', a: [600, 1900], b: [420, 2900], d: 0.11, n: 2 },
    fox: { f: 470, o: 'triangle', a: [320, 1000], b: [620, 1500], d: 0.3 },
    beaver: { f: 330, o: 'triangle', a: [380, 900], b: [300, 1300], d: 0.17, n: 2 },
    meer: { f: 720, o: 'triangle', a: [420, 1300], b: [600, 2100], d: 0.26 },
    coon: { f: 400, o: 'triangle', a: [350, 1100], b: [560, 1700], d: 0.12, n: 3 },
    cow: { f: 190, o: 'triangle', a: [260, 700], b: [420, 1000], d: 0.55 },
  };
  function silaba(t, v, f0, f1, dur, vol) {
    const o = ac.createOscillator(),
      g = ac.createGain(),
      s = ac.createOscillator(),
      sg = ac.createGain();
    o.type = v.o;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.55);
    o.frequency.exponentialRampToValueAtTime(f1 * 0.86, t + dur);
    s.frequency.value = 7 + Math.random() * 2;
    sg.gain.value = f0 * 0.022;
    s.connect(sg);
    sg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.035, dur * 0.3));
    g.gain.setValueAtTime(vol * 0.85, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    for (let i = 0; i < 2; i++) {
      const b = ac.createBiquadFilter();
      b.type = 'bandpass';
      b.Q.value = i ? 5 : 2.4;
      b.frequency.setValueAtTime(v.a[i], t);
      b.frequency.linearRampToValueAtTime(v.b[i], t + dur * 0.7);
      const k = ac.createGain();
      k.gain.value = i ? 0.9 : 1.5;
      o.connect(b);
      b.connect(k);
      k.connect(g);
    }
    const lp = ac.createGain();
    lp.gain.value = 0.55;
    o.connect(lp);
    lp.connect(g);
    g.connect(sal);
    o.start(t);
    s.start(t);
    o.stop(t + dur + 0.05);
    s.stop(t + dur + 0.05);
  }
  function tono(f0, f1, dur, vol, onda = 'sine', ret = 0) {
    if (!ac) return;
    const t = ac.currentTime + ret,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = onda;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g);
    g.connect(sal);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  // soplido corto: explosion, agua, caida
  function ruido(dur, f0, f1, vol, ret = 0) {
    if (!ac) return;
    const n = Math.round(ac.sampleRate * dur),
      b = ac.createBuffer(1, n, ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
    const t = ac.currentTime + ret,
      s = ac.createBufferSource(),
      l = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = b;
    l.type = 'lowpass';
    l.frequency.setValueAtTime(f0, t);
    l.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.value = vol;
    s.connect(l);
    l.connect(g);
    g.connect(sal);
    s.start(t);
  }
  // ronroneo: soplo grave que late 24 veces por segundo y respira despacio
  let ron = null;
  function ronronea(k, quien) {
    const tono = TONO[quien] || 1;
    if (!ac) return;
    if (!ron) {
      if (k < 0.05) return;
      const n = ac.sampleRate * 2,
        b = ac.createBuffer(1, n, ac.sampleRate),
        d = b.getChannelData(0);
      let q = 0;
      for (let i = 0; i < n; i++) {
        q = q * 0.93 + (Math.random() * 2 - 1) * 0.07;
        const t = i / ac.sampleRate,
          f = (t * 24) % 1;
        d[i] = q * 7 * Math.exp(-f * 5.5) * (0.62 + 0.38 * Math.sin(Math.PI * t));
      }
      const s = ac.createBufferSource();
      s.buffer = b;
      s.loop = true;
      const l = ac.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.value = 620;
      const g = ac.createGain();
      g.gain.value = 0;
      s.connect(l);
      l.connect(g);
      g.connect(sal);
      s.start();
      ron = { s, l, g };
    }
    ron.g.gain.setTargetAtTime(k * 0.55, ac.currentTime, 0.12);
    ron.s.playbackRate.setTargetAtTime(tono, ac.currentTime, 0.1);
  }
  const TONO = { cow: 0.72, sq1: 1.35, sq2: 1.3, bunny: 1.2, beaver: 1.05, fox: 0.95 };
  function habla(q, modo) {
    if (!ac) return;
    const v = V[SQ.ANIMALES[q].voz || q],
      t = ac.currentTime + 0.005,
      al = 1 + (Math.random() - 0.5) * 0.16;
    if (modo === 'mimo') {
      const n = v.n || 1;
      for (let i = 0; i < n; i++) silaba(t + i * v.d * 1.05, v, v.f * al * (1 + i * 0.07), v.f * al * (1.18 + i * 0.08), v.d * 1.15, 0.1);
    } else if (modo === 'coge') silaba(t, v, v.f * al, v.f * al * 1.45, v.d * 0.8, 0.12);
    else if (modo === 'no') {
      silaba(t, v, v.f * al * 1.15, v.f * al * 0.85, v.d * 0.7, 0.15);
      silaba(t + v.d * 0.8, v, v.f * al, v.f * al * 0.7, v.d * 0.9, 0.15);
    } else if (modo === 'bien') {
      silaba(t, v, v.f * al, v.f * al * 1.1, v.d * 0.55, 0.16);
      silaba(t + v.d * 0.65, v, v.f * al * 1.25, v.f * al * 1.5, v.d * 0.9, 0.17);
    }
  }
  return {
    arranca,
    habla,
    ctx: () => ac,
    tono,
    ruido,
    ronronea,
    pop: () => tono(260, 620, 0.09, 0.22),
    chof: () => {
      tono(210, 75, 0.16, 0.34);
      tono(520, 240, 0.07, 0.09, 'triangle', 0.02);
    },
    giro: () => {
      tono(330, 560, 0.11, 0.16);
      tono(480, 760, 0.1, 0.1, 'sine', 0.06);
    },
    campana: i => tono(660 * Math.pow(1.122, [0, 4, 7, 12][i % 4]), 662 * Math.pow(1.122, [0, 4, 7, 12][i % 4]), 0.35, 0.12, 'triangle'),
  };
};

;
// Fans of Squish · adaptador · MÚSICA: cada habitación tiene su canción, en cinco pistas que suenan a la vez: la base siempre, y las demás
// entran con cada animal contento. Las dos duran lo mismo y van al mismo compás. La de una habitación no se baja hasta que se entra.
'use strict';
SQ.creaMusica = ruta => {
  const N = 5, ENTRA = (4 * 60) / 148, DURA = (96 * 60) / 148, VOL = 0.42, PRISA = 1.3;
  const salas = {};   // las que ya se han pedido: { mando, pistas: [{ s, g }] }
  let ac = null, general = null, sala = 'cocina', llenas = 0, si = true, fallo = '';
  const hasta = (parametro, valor, tarda) => parametro.setTargetAtTime(valor, ac.currentTime, tarda);

  async function baja(cual, i) {
    const r = await fetch(ruta(cual, i));
    if (!r.ok) throw new Error(cual + ' ' + i + ': ' + r.status);
    return ac.decodeAudioData(await r.arrayBuffer());
  }
  function pista(buffer, i, mando, cuando) {
    const s = ac.createBufferSource(), g = ac.createGain();
    Object.assign(s, { buffer, loop: true, loopStart: ENTRA, loopEnd: ENTRA + DURA });
    g.gain.value = i <= llenas ? 1 : 0;
    s.connect(g); g.connect(mando); s.start(cuando);
    return { s, g };
  }
  async function trae(cual) {
    const sonidos = await Promise.all(Array.from({ length: N }, (_, i) => baja(cual, i))), mando = ac.createGain(), cuando = ac.currentTime + 0.08;
    mando.gain.value = 0; mando.connect(general);
    salas[cual] = { mando, pistas: sonidos.map((b, i) => pista(b, i, mando, cuando)) };
    mezcla();
  }
  // se oye solo la de esta habitación; mientras se baja, sigue la que hubiera
  function mezcla() {
    if (!salas[sala] || !salas[sala].mando) return;
    for (const [cual, q] of Object.entries(salas)) if (q.mando) hasta(q.mando.gain, cual === sala ? 1 : 0, 0.15);
  }
  function pide(cual) {
    if (!ac || salas[cual]) return;
    salas[cual] = {};
    trae(cual).catch(e => { delete salas[cual]; fallo = e.message; console.warn('Squish: sin música: ' + fallo); });
  }
  return {
    arranca(c) {
      if (!c || ac) return;
      ac = c; general = ac.createGain(); general.gain.value = si ? VOL : 0; general.connect(ac.destination);
      pide(sala);
    },
    // cambia a la canción de esa habitación
    entra(cual) { sala = cual; pide(cual); if (ac) mezcla(); },
    // de 0 a 1: qué parte de los animales está contenta
    llena(k) {
      llenas = Math.round(k * (N - 1));
      for (const { pistas = [] } of Object.values(salas)) pistas.forEach((q, i) => hasta(q.g.gain, i <= llenas ? 1 : 0, 0.1));
    },
    // por el túnel del huerto, la canción se acelera
    prisa(v) { for (const { pistas = [] } of Object.values(salas)) for (const q of pistas) hasta(q.s.playbackRate, v ? PRISA : 1, v ? 0.5 : 0.08); },
    suena(v) { si = v; if (general) hasta(general.gain, v ? VOL : 0, 0.08); },
    get si() { return si; },
    get fallo() { return fallo; },
  };
};

;
// Fans of Squish · adaptador · ANIMAL: un animal con su cuerpo 3D, su cara pintada y todo lo que siente. La partida solo le cambia los datos;
// aquí está cómo se ven. `cosas`: { escena, caras (img/caras.webp) }.
'use strict';
SQ.Animal = class {
  static CAPAS = ['base', 'pest', 'i0', 'i1', 'mimo', 'cerr', 'susto', 'enfado', 'apre', 'guino', 'lloro', 'mareo'];   // las columnas de img/caras.webp
  constructor(k, cosas) {
    const ficha = SQ.ANIMALES[k];
    Object.assign(this, { k, w: ficha.w, h: ficha.h, c: ficha.casillas, d: ficha.cara || k, deSiempre: ficha.modelo || k, cosas, cuerpos: {} });
    this.viste(this.deSiempre);
    this.fila = SQ.CARAS.indexOf(this.d);
    this.o = SQ.OJOS[this.d].map(q => ({ ...q, p: new Path2D(q.d) }));
    this.mira = [0, 0]; this.esp = 0; this.giro = 0; this.en = [3, 9];   // a dónde mira, cuánto ha girado el ojo en espiral y dónde espera en el suelo
    this.reset();
  }
  reset() {
    [this.x, this.y] = this.en;
    this.talla = 1;
    this.puesto = null; this.liado = this.mal = this.bien = this.nocabe = false;
    this.mimo = this.susto = this.cierra = this.alza = this.lado = this.vx = this.vy = this.nube = this.boca = this.contento = this.sueno = this.quieto = 0;
    this.ox = null; this.parp = 1 + Math.random() * 4; this.brinco = 0; this.sello = '';
    this.ang = this.quiereAng = this.mareado = 0;   // lo que lleva girado y hasta dónde va
    this.dice = '';   // el dibujo de su bocadillo
    this.limpio();
    this.b.pon(this.x, this.y, 0); this.b.ve(true);
  }
  // deja de estar en medio de un lío
  limpio() {
    Object.assign(this, { cara: '', salto: 0, gy: 0, s: 1, sy: 1, rojo: 0, hollin: 0, sucio: 0, nitidez: 1, chorros: false, estrellas: false, tiembla: false });
  }
  prepara(modelo) { return this.cuerpos[modelo] || (this.cuerpos[modelo] = this.cosas.escena.cuerpo(modelo, SQ.ANIMALES[this.k].w, SQ.ANIMALES[this.k].h)); }
  viste(modelo) { this.mod = modelo; this.b = this.prepara(modelo); this.g = this.b.cv.getContext('2d'); this.ponTraje(); }
  ponTraje() { this.b.prenda(SQ.trajeDe(this.d)); }   // el que lleve puesto (tienda)
  // la mitad de las veces, el de siempre; la otra mitad, otra postura de las que ya han cargado
  gesto() {
    const otras = (SQ.ANIMALES[this.k].gestos || []).filter(m => this.cosas.escena.modelos.de(m));
    this.viste(otras.length && Math.random() < 0.5 ? otras[Math.floor(Math.random() * otras.length)] : this.deSiempre);
  }
  toca(x, y, m = 0.10) {
    const t = this.talla;
    return this.c.some(([r, c]) => { const cx = this.x + (c - this.w / 2) * t, cy = this.y + (r - this.h / 2) * t; return x > cx - m && x < cx + t + m && y > cy - m && y < cy + t + m; });
  }
  // qué cara pone: la que mande el lío y, si no, la primera que toque
  modo() {
    if (this.cara) return this.cara === 'fantasma' ? 'base' : this.cara;
    const toca = [[this.nocabe, 'apre'], [this.susto > 0, 'susto'], [this.mareado > 0, 'mareo'], [this.mimo > 0.25 || this.contento > 0, 'mimo'], [this.mal, 'enfado'], [this.sueno > 0, 'cerr'], [this.cierra > 0, this.guina ? 'guino' : 'cerr']];
    return (toca.find(q => q[0]) || [true, 'base'])[1];
  }
  pintaCara() {
    const modo = this.modo(), mx = Math.round(this.mira[0] * 12) / 12, my = Math.round(this.mira[1] * 12) / 12;
    const sello = modo + (modo === 'base' ? mx + ',' + my + (this.d === 'bunny' ? ',' + Math.round(this.esp * 9) : '') : '');
    if (sello === this.sello) return;   // solo se repinta si cambia
    this.sello = sello;
    this.g.clearRect(0, 0, 384, 384);
    this.capa(modo, 0, 0, 384);
    if (modo === 'base') { this.o.forEach((o, i) => this.ojo(o, i, mx, my)); this.capa('pest', 0, 0, 384); }
    this.b.tx.needsUpdate = true;
  }
  capa(nombre, x, y, lado) { this.g.drawImage(this.cosas.caras, SQ.Animal.CAPAS.indexOf(nombre) * 320, this.fila * 320, 320, 320, x, y, lado, lado); }
  // la pupila se mueve dentro del ojo; la de CrazyBunny, además, gira
  ojo(o, i, mx, my) {
    const { g } = this, giro = o.ang * Math.PI / 180;
    g.save(); g.scale(0.384, 0.384); g.translate(o.cx, o.cy);
    g.rotate(giro); g.clip(o.p); g.rotate(-giro);
    if (o.t === 'espiral') g.rotate(this.esp);
    g.translate(mx * o.mx, my * o.my);
    this.capa('i' + i, -500, -500, 1000);
    g.restore();
  }
};

;
// Fans of Squish · adaptador · ALMACÉN LOCAL (puerto `almacen`): el progreso en este navegador. `almacenamiento` es una función que lo da,
// porque en un navegador que lo tiene bloqueado falla hasta pedirlo. `alCambiar(progreso, nuevo)` avisa a quien lo suba a la nube.
'use strict';
SQ.creaAlmacenLocal = (clave, almacenamiento, alCambiar = () => {}) => ({
  lee() {
    let leido = null;
    try { leido = JSON.parse(almacenamiento().getItem(clave)); } catch (e) { console.warn('Squish: no se puede leer lo guardado', e); }
    const progreso = SQ.progreso(leido, SQ.PUZLES.length, AJUSTES.reglas);
    alCambiar(progreso, false);
    return progreso;
  },
  salva(progreso) {
    try { almacenamiento().setItem(clave, JSON.stringify(progreso)); } catch (e) { console.warn('Squish: no se puede guardar', e); }
    alCambiar(progreso, true);
  },
});

;
// Fans of Squish · adaptador · RANKING (puerto `ranking`): el nombre, los récords de los dos Retos, el puzle de hoy y la liga de amigos en el servidor
// (servidor/360 y 362), con la cuenta de core (vale la de invitado, sin registro). Siempre se manda lo guardado, no cada partida: si un envío falla, el siguiente lo arregla.
'use strict';
SQ.creaRanking = (cuenta, progreso) => {
  const activa = () => !!(cuenta && cuenta.activa);
  async function intenta(funcion, datos) {
    try { await cuenta.rpc(funcion, datos); } catch (e) { console.warn('Squish: no se sube (' + funcion + '); se reintenta luego', e); }
  }
  async function manda() {
    if (!activa()) return;
    const { record, recordHuerto, marcaHoy } = progreso();
    if (record) await intenta('squish_marca', { p_rondas: record });
    if (recordHuerto) await intenta('squish_marca_huerto', { p_rondas: recordHuerto });
    // el servidor solo admite las de ayer a mañana: una más vieja ya no entra
    if (marcaHoy && marcaHoy.dia >= SQ.dia(SQ.puertos.hora() - 86400000)) await intenta('squish_hoy_marca', { p_dia: marcaHoy.dia, p_estrellas: marcaHoy.e, p_segundos: marcaHoy.s });
  }
  const PIDE = {
    cocina: () => ['squish_ranking', {}], huerto: () => ['squish_ranking_huerto', {}],
    hoy: dia => ['squish_hoy_ranking', { p_dia: dia }], liga: dia => ['squish_liga', { p_dia: dia }],
  };
  return {
    get activa() { return activa(); },
    sube: manda,
    ponNombre: nombre => cuenta.rpc('squish_nombre', { p_nombre: nombre }, e => /nombre_/.test(String(e && e.message))),
    // `cual`: cocina, huerto, hoy o liga; `dia`, el del móvil (para hoy y liga)
    async lista(cual = 'cocina', dia) {
      await manda();
      return (await cuenta.rpc(...PIDE[cual](dia))) || { lista: [], yo: null, nombre: null };
    },
  };
};

;
// Fans of Squish · adaptador · ICONOS que se pintan desde el código: estrellas, corazones y la corona. Los fijos van en index.html.
'use strict';
SQ.iconos = (() => {
  const dibujo = (d, color, clase = '') => `<svg${clase} viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${color}" stroke="#35121a" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
  const ESTRELLA = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z';
  const CORAZON = 'M12 21C3 14.5 2 10.5 2 8a5.2 5.2 0 0 1 10-2.2A5.2 5.2 0 0 1 22 8c0 2.500-1 6.500-10 13z';
  const tres = pinta => [1, 2, 3].map(pinta).join('');
  return {
    estrellas: (n, si = '#ffd23a', no = '#e9cfa6') => tres(i => dibujo(ESTRELLA, i <= n ? si : no)),
    vidas: n => tres(i => dibujo(CORAZON, i <= n ? '#ff5d8a' : '#d9b48c')),
    vida: dibujo(CORAZON, '#ff5d8a'),
    estrella: dibujo(ESTRELLA, '#ffd23a'),
    corona: dibujo('M3 19L2 7l5.500 4L12 4l4.500 7L22 7l-1 12z', '#ffd23a', ' class="sq-cor"'),
  };
})();

;
// Fans of Squish · adaptador · BOLSA: las monedas que se tienen, encima del botón Pista. Las que se ganan vuelan hasta ella una a una.
'use strict';
SQ.creaBolsa = () => {
  const { $ } = SQ, bolsa = $('bolsa'), cifra = bolsa.lastElementChild, sinMoverse = matchMedia('(prefers-reduced-motion: reduce)');
  const VUELO = 620, CADA = 75, MAXIMO = 10;
  let tiene = 0, turno = 0;
  const escribe = n => { cifra.textContent = n; };
  function bote() { bolsa.classList.remove('sq-bote'); void bolsa.offsetWidth; bolsa.classList.add('sq-bote'); }
  const centro = q => { const r = q.getBoundingClientRect(), c = $('caja').getBoundingClientRect(); return [r.left - c.left + r.width / 2, r.top - c.top + r.height / 2]; };
  function moneda([x0, y0], [x1, y1], i, llega) {
    const m = document.createElement('i');
    m.className = 'sq-mon sq-vuela'; $('caja').append(m);
    const lado = (i % 2 ? 1 : -1) * (14 + i * 5), en = (x, y, s) => ({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})` });
    const vuelo = m.animate([en(x0, y0, 0.4), { ...en(x0 + lado, y0 - 34, 1.25), offset: 0.3 }, en(x1, y1, 0.8)], { duration: VUELO, delay: i * CADA, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'both' });
    vuelo.onfinish = () => { m.remove(); llega(); };
  }
  return {
    pon(n) { turno++; tiene = n; escribe(n); },
    // de lo que había a `n`, saliendo de `origen`
    vuelan(n, origen) {
      const suyo = ++turno, antes = tiene, gana = n - antes, cuantas = Math.min(MAXIMO, gana);
      tiene = n;
      if (gana <= 0 || sinMoverse.matches) { escribe(n); return; }
      const a = centro(origen), b = centro(bolsa.firstElementChild);
      let van = 0;
      for (let i = 0; i < cuantas; i++) moneda(a, b, i, () => { if (suyo !== turno) return; van++; escribe(Math.round(antes + gana * van / cuantas)); bote(); });
    },
  };
};

;
// Fans of Squish · adaptador · PANTALLA (puerto `pantalla`): lo que se escribe encima del juego. Qué capa se ve, el cartel de arriba, la
// fiesta, el final del reto, la lista de puzles y los avisos.
'use strict';
SQ.$ = id => document.getElementById('sq-' + id);
SQ.creaPantalla = () => {
  const { $, iconos } = SQ, CAPAS = { juego: ['juego'], fiesta: ['fiesta'], foto: ['foto'], fin: ['fin'], inicio: ['inicio', 'barra'], tunel: [] };
  const CON_BOLSA = ['juego', 'fiesta', 'fin'], bolsa = SQ.creaBolsa();
  let reloj = 0;
  const vidas = n => { $('mejor').innerHTML = iconos.vidas(n); };

  function muestra(escena, E) {
    for (const [cual, capas] of Object.entries(CAPAS)) for (const c of capas) $(c).hidden = cual !== escena;
    $('bolsa').hidden = !CON_BOLSA.includes(escena); $('bolsa').classList.toggle('sq-en-fiesta', escena === 'fiesta'); $('bolsa').classList.toggle('sq-en-fin', escena === 'fin');
    $('lista').hidden = $('ranking').hidden = $('puerta').hidden = $('retos').hidden = $('desafio').hidden = $('libro').hidden = true;
    if (escena !== 'inicio') return;
    $('tengo').lastElementChild.textContent = E.guarda.monedas;
    $('marca').textContent = E.guarda.record || '';
    $('nivel').textContent = E.guarda.estrellas.every(e => e) ? '' : tr('Nivel {n}', { n: SQ.tocaAhora(E.guarda.estrellas, SQ.abierta) + 1 });
    $('album').hidden = !SQ.puertos.album;
    if (SQ.puertos.album) $('album').classList.toggle('sq-premio', SQ.albumHayPremio(E.guarda.album));
    $('casa').classList.toggle('sq-con-huerto', SQ.abierta(1));
    for (const q of ['hoy', 'trastada']) $(q).hidden = !SQ.puertos.descanso;
    if (SQ.puertos.descanso) { $('hoy').classList.toggle('sq-nuevo', E.guarda.hoy !== SQ.dia(SQ.puertos.hora())); $('trastada').classList.toggle('sq-nuevo', SQ.hayTrastada()); }
    $('huerto').hidden = $('letrero-huerto').hidden = !SQ.existe(1);
    const faltan = SQ.faltanEstrellas(1, E.guarda.estrellas), pide = SQ.HABITACIONES[1].pide;
    $('letrero-huerto').innerHTML = tr('Huerto') + (faltan && !SQ.abierta(1) ? ` <b>${pide - faltan}/${pide}${iconos.estrella}</b>` : '');
  }
  // lo que cuesta la siguiente pista; al acabarse, el botón se apaga. Sin monedas iría con anuncio y no se enseña el precio
  function precio({ guarda, reto, pistas }) {
    bolsa.pon(guarda.monedas);
    const q = SQ.precioPista(pistas, guarda.monedas, !!reto, AJUSTES.reglas.pistas);
    $('pis').classList.toggle('sq-gastada', !q);
    const soloAnuncio = !!q && q.anuncio && !q.paga, [video, moneda, cifra] = $('precio').children;
    $('precio').hidden = !q;
    video.toggleAttribute('hidden', !soloAnuncio); moneda.hidden = cifra.hidden = soloAnuncio;
    if (q) cifra.textContent = q.cuesta;
    if (q && !reto && (guarda.pistasGratis > 0 || SQ.hayPistaDelDia({ guarda, reto }))) { video.toggleAttribute('hidden', true); moneda.hidden = true; cifra.hidden = false; cifra.textContent = tr('Gratis'); }
    $('pis').classList.toggle('sq-largo', !!q && !soloAnuncio && q.cuesta >= 1000);   // con cuatro cifras o más, letra más chica
  }
  // desde la segunda se elige: monedas o anuncio
  function eligePista({ cuesta, paga }) {
    $('con-monedas').lastElementChild.textContent = cuesta; $('con-monedas').classList.toggle('sq-gastada', !paga);
    $('elige').hidden = false;
  }
  const titulo = n => (SQ.esDuro(n) ? '¡Difícil! {n}' : SQ.habitacionDe(n) ? 'Huerto {n}' : 'Cocina {n}');
  function cartel({ n, reto, guarda, pistas }) {
    precio({ guarda, reto, pistas }); $('elige').hidden = true;
    const duro = !reto && SQ.esDuro(n);
    $('nombre').textContent = reto ? tr('Reto {n}', { n: reto.r }) : n === -2 ? tr('Puzle de hoy') : tr(titulo(n), { n: n + 1 });
    if (reto) vidas(reto.vidas); else $('mejor').innerHTML = iconos.estrellas(guarda.estrellas[n] || 0);
    $('cartel').classList.toggle('sq-duro', !!reto || duro);
  }
  function extra({ vida, corona, extraRacha }, racha) {
    if (vida) return iconos.vida + tr('¡Una vida más!');
    const texto = extraRacha ? tr('Racha de {n}', { n: racha }) + '  +' + extraRacha : corona ? tr('¡Sin líos!') : '';
    return (corona ? iconos.corona : '') + texto;
  }
  function fiesta({ n, hechas, reto, guarda, fin }, premio) {
    const { pago } = fin;
    amigos(fin, !!SQ.puertos.amigos);
    const mas = extra(premio, guarda.racha);
    $('extra').innerHTML = mas; $('extra').hidden = !mas;
    $('frase').textContent = tr(hechas === 3 ? '¡Todos contentos!' : '¡Caben todos!');
    $('ganadas').innerHTML = iconos.estrellas(hechas, '#ffd23a', '#b9794a');
    $('gano').lastElementChild.textContent = '+' + pago;
    $('gano').style.visibility = pago ? 'visible' : 'hidden'; $('doble').style.visibility = pago && !reto ? 'visible' : 'hidden'; $('doble').disabled = false;
    [...$('ganadas').children].forEach((s, i) => s.classList.toggle('sq-ganada', i < hechas));   // esas las pone el 3D, de gelatina
    bolsa.vuelan(guarda.monedas, $('gano'));
    $('otra').hidden = hechas === 3 || !!reto; $('a-casa').hidden = !!reto; $('a-lista').hidden = !!reto || n === -2;
    $('fiesta').classList.toggle('sq-solo', !!reto || !pago);
  }
  const DUELOS = { ganas: '¡Has ganado a {de}!', pierdes: '{de} te gana', empate: '¡Empate con {de}!' };
  // el botón de retar y, si se venía del reto de un amigo, quién gana
  function amigos({ mia, duelo }, si) {
    $('reta-amigo').hidden = !si || !mia;
    if (mia) $('tiempo').textContent = mia.s + ' s';
    $('duelo').hidden = !si || !duelo;
    if (!duelo) return;
    const de = duelo.de || tr('tu amigo');
    $('duelo').textContent = `${tr(DUELOS[duelo.que], { de })} ${duelo.mio} s · ${duelo.suyo} s`;
  }
  function retos({ record, recordHuerto }) {
    $('record-cocina').textContent = record ? tr('Récord: {n}', { n: record }) : '';
    $('record-huerto').textContent = recordHuerto ? tr('Récord: {n}', { n: recordHuerto }) : '';
    $('retos').hidden = false;
  }
  const FINALES = {
    record: () => tr('¡Récord nuevo!'), igual: () => tr('¡Igualas tu récord!'),
    casi: q => tr('¡Te has quedado a {n}!', { n: q.falta }), nada: q => tr('Récord: {n}', { n: q.antes }),
  };
  function final(hechas, que, ganado) {
    $('hasta').textContent = hechas; $('fines').textContent = FINALES[que.tipo](que);
    $('ganadas2').lastElementChild.textContent = '+' + ganado;
    $('podio2').hidden = !SQ.puertos.liga && !!(SQ.E.reto && SQ.E.reto.huerto);   // su ranking aún no está abierto
  }
  const colorDe = (q, i) => (q === 3 ? 'verde' : q ? 'oro' : SQ.esDuro(i) ? 'rojo' : 'naranja');
  const COFRE = '<svg class="sq-cofre" viewBox="0 0 24 20" aria-hidden="true" stroke="#35121a" stroke-width="1.6" stroke-linejoin="round"><path d="M2 9Q2 2 12 2T22 9Z" fill="#c9702c"/><path d="M2 9h20v9H2z" fill="#e08a36"/><path d="M9.500 8h5v5h-5z" fill="#ffd23a"/></svg>';
  function lista({ estrellas, corona, cofres }, cual = 0) {
    const { desde, hasta } = SQ.HABITACIONES[cual], toca = SQ.tocaEn(cual, estrellas), tramos = !!SQ.puertos.porTramos, { largo } = AJUSTES.reglas.tramo;   // por tramos (tarea 1078): solo en la alfa
    $('lista-titulo').textContent = tr(cual ? 'El huerto' : 'La cocina'); $('lista').classList.toggle('sq-del-huerto', !!cual);
    function boton(i) {
      const q = estrellas[i], color = tramos && !q && SQ.esFacil(i) ? 'azul' : colorDe(q, i), cofre = tramos && (i + 1) % largo === 0 && !cofres[Math.floor(i / largo)];
      return `<button type="button" class="sq-gel sq-${color}${i === toca && !q ? ' sq-sig' : ''}" data-i="${i}" aria-label="${tr('Puzle {n}, {q} estrellas', { n: i + 1, q })}">${corona[i] ? iconos.corona : ''}${cofre ? COFRE : ''}${i + 1}<span class="sq-tres">${iconos.estrellas(q)}</span></button>`;
    }
    const todos = Array.from({ length: hasta - desde }, (_, j) => desde + j);
    // por tramos (tarea 1066): cada diez con su rótulo y, arriba, qué quiere decir cada color
    const porTramos = () => `<div class="sq-leyenda"><span class="sq-l-duro">${tr('Rojo: difícil')}</span><span class="sq-l-facil">${tr('Azul: facilito')}</span><span class="sq-l-cofre">${COFRE}${tr('Cofre al acabar el tramo')}</span></div>` +
      todos.filter(i => i % largo === 0).map(i => `<section class="sq-tramo"><b>${tr('{a} a {b}', { a: i + 1, b: i + largo })}</b>${todos.slice(i - desde, i - desde + largo).map(boton).join('')}</section>`).join('');
    $('puz').classList.toggle('sq-por-tramos', tramos);
    $('puz').innerHTML = tramos ? porTramos() : todos.map(boton).join('');
    $('lista').hidden = false;
    const suyo = $('puz').querySelector('.sq-sig');
    if (suyo) suyo.scrollIntoView({ block: 'center' });
  }
  // la puerta cerrada: cuántas estrellas faltan, y el botón para ir a buscarlas
  function puerta(cual, estrellas) {
    const faltan = SQ.faltanEstrellas(cual, estrellas);
    $('faltan').innerHTML = faltan + iconos.estrella;
    $('puerta').hidden = false;
  }
  return {
    puerta, retos, eligePista, cierraPista() { $('elige').hidden = true; },
    muestra, vidas, cartel, fiesta, final, lista,
    foto() {},   // la pone principal.js (foto.js)
    // i: la estrella que sale ahora; -1, todas las que falten
    saleEstrella(i) { [...$('ganadas').children].forEach((s, j) => { if (i < 0 || i === j) s.classList.add('sq-sale'); }); },
    doblado(pago, monedas) { bolsa.vuelan(monedas, $('doble')); $('gano').lastElementChild.textContent = '+' + pago; $('doble').disabled = true; },   // ya cobrado: se queda transparente, sin hueco
    precio,
    musica(si) { for (const b of document.querySelectorAll('.sq-musica')) b.classList.toggle('sq-no', !si); },
    aviso(texto, ms = 1500) {
      const q = $('aviso');
      q.textContent = texto; q.classList.add('sq-si');
      clearTimeout(reloj);
      reloj = setTimeout(() => q.classList.remove('sq-si'), ms);
    },
    carga(cuanto, texto) { $('carga').querySelector('i').style.setProperty('--p', cuanto + '%'); if (texto) $('carga').querySelector('span').textContent = texto; },
  };
};

;
// Fans of Squish · adaptador · FOTO: la foto de grupo de las 3 estrellas. Se apretujan un instante delante de la cámara y vuelven a su sitio.
'use strict';
SQ.creaFoto = (escena, voz) => {
  const { $ } = SQ;
  // la pose pensada para los de siempre: [x, y, altura]
  const POSE = { cow: [0, -1.05, 0], fox: [-0.75, 0.35, 0.7], bunny: [1.05, 0.55, 1.3], beaver: [-0.65, 1.45, 1.9], sq1: [-1.75, -0.75, 1.5], sq2: [1.75, -0.95, 1.5] };
  // los demás, en filas: los anchos detrás
  function filas(A) {
    const F = [[]];
    let ancho = 0;
    for (const a of [...A].sort((p, q) => q.w - p.w || q.h - p.h)) {
      if (ancho + a.w > 5.4 && F.at(-1).length) { F.push([]); ancho = 0; }
      F.at(-1).push(a); ancho += a.w * 0.9;
    }
    return F;
  }
  function pose(A) {
    if (A.every(a => POSE[a.k])) return POSE;
    const o = {};
    let y = 0;
    filas(A).forEach((f, j) => {
      const alto = Math.max(...f.map(a => a.h));
      let x = -f.reduce((s, a) => s + a.w * 0.9, 0) / 2;
      for (const a of f) { o[a.k] = [x + a.w * 0.45, y + alto / 2, j * 0.55 + 0.02 * x]; x += a.w * 0.9; }
      y += alto * 0.86;
    });
    for (const k in o) o[k][1] -= y / 2;
    return o;
  }
  function posa(a, [px, py, alto], solo) {
    a.x = 3 + (solo ? 0 : px); a.y = 5 + (solo ? 0 : py);
    a.b.pon(a.x, a.y, 0);
    const natural = a.d === 'bunny' || a.d === 'sq1';   // estos salen con su cara de siempre; los demás, con los ojos cerrados de gusto
    a.sello = ''; a.cara = natural ? '' : 'mimo'; a.contento = natural ? 0 : 99; a.mira = [0, 0.2];
    a.pintaCara();
    a.b.huesos({ dt: 0.5, tau: 1, alza: 0, mira: a.mira, mimo: 0, lado: 0, vx: 0, vy: 0, cx: a.x, cy: a.y, fase: a.fila, bota: alto, baila: false, gy: solo ? 0 : ((a.fila % 2) * 2 - 1) * 0.10 });
  }
  function rayos(g, c) {
    g.fillStyle = '#ffb45e'; g.fillRect(0, 0, c.width, c.height);
    g.save(); g.translate(c.width / 2, c.height * 0.56); g.fillStyle = '#ffd596';
    for (let i = 0; i < 14; i++) { g.rotate(SQ.TAU / 14); g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -110); g.lineTo(900, 110); g.closePath(); g.fill(); }
    g.restore();
  }
  function retrata(A) {
    const antes = A.map(a => [a.x, a.y, a.giro]);
    for (const a of A) SQ.ponGiro(a, 0);   // en la foto salen todos derechos
    const sitios = pose(A);
    for (const a of A) posa(a, sitios[a.k], A.length === 1);
    const x0 = Math.min(...A.map(a => a.x - a.w / 2)), x1 = Math.max(...A.map(a => a.x + a.w / 2)), y0 = Math.min(...A.map(a => a.y - a.h / 2 - 0.35)), y1 = Math.max(...A.map(a => a.y + a.h / 2));
    const lado = Math.max(x1 - x0, y1 - y0) * 1.16, c = escena.retrato(A.map(a => a.b.g), [(x0 + x1) / 2 - lado / 2, (y0 + y1) / 2 - lado / 2, lado, lado], 720, rayos);
    A.forEach((a, i) => { [a.x, a.y] = antes[i]; SQ.ponGiro(a, antes[i][2]); a.b.pon(a.x, a.y, 0); a.contento = 99; a.limpio(); a.sello = ''; });
    return c;
  }
  return () => {
    const p = $('polaroid'), vieja = p.querySelector('canvas'), nueva = retrata(SQ.E.A);
    if (vieja) vieja.remove();
    p.prepend(nueva); p.lastElementChild.innerHTML = SQ.iconos.estrellas(3);
    SQ.muestra('foto');
    $('flash').classList.remove('sq-ya'); p.classList.remove('sq-sale');
    void p.offsetWidth;   // para que la animación vuelva a empezar
    $('flash').classList.add('sq-ya'); p.classList.add('sq-sale');
    voz.ruido(0.12, 5000, 900, 0.4); voz.tono(1400, 700, 0.07, 0.2, 'square');
  };
};

;
// Fans of Squish · adaptador · DESCANSO-UI (puerto `descansoUi`): las pantallas de la tarea 1066 (cofre, mimos, siesta, puzle de hoy y
// trastada), encima del juego. Los animales y los trastos son retratos de los modelos.
'use strict';
SQ.creaDescansoUi = ({ voz, retratos, escena }) => {
  const caja = document.createElement('div');
  caja.id = 'sq-descanso'; caja.hidden = true;
  SQ.$('caja').append(caja);
  const COSAS = ['caja', 'maceta', 'olla', 'zana'], cosas = {};
  let reloj = 0;

  const pon = (padre, clase, texto, tipo = 'div') => {
    const q = document.createElement(tipo);
    q.className = clase; if (texto) q.textContent = texto;
    padre.append(q);
    return q;
  };
  const boton = (padre, color, texto, haz) => {
    const b = pon(padre, 'sq-gel ' + color, texto, 'button');
    b.type = 'button';
    b.addEventListener('click', () => { voz.pop(); haz(b); });
    return b;
  };
  // una copia del retrato: un lienzo no puede estar en dos sitios a la vez
  function copia(c) {
    const q = document.createElement('canvas');
    q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0);
    return q;
  }
  function trasto(k) {
    if (!cosas[k]) {
      const t = escena.trasto(k);
      t.position.set(3, 0, 5); t.rotation.y = -0.3;
      cosas[k] = escena.retrato([t], [2.3, 4.2, 1.4, 1.4], 160);
      t.visible = false;
    }
    return copia(cosas[k]);
  }
  // los que están en el puzle o, si no, unos cuantos de los de la cocina
  const animales = cuantos => [...new Set([...SQ.E.A.map(a => a.k), 'bunny', 'cow', 'meer', 'coon'])].filter(k => retratos[k]).slice(0, cuantos);
  function abre(que, titulo) {
    clearTimeout(reloj);
    caja.className = 'sq-d-' + que; caja.textContent = ''; caja.hidden = false;
    pon(caja, 'sq-d-titulo', titulo);
    return pon(caja, 'sq-d-medio');
  }
  const cierra = despues => () => { clearTimeout(reloj); caja.hidden = true; despues(); };
  function fila(medio, cuantos, clase) {
    const q = pon(medio, 'sq-d-fila ' + clase);
    for (const k of animales(cuantos)) { const hueco = pon(q, 'sq-d-bicho'); hueco.append(copia(retratos[k])); hueco.dataset.k = k; }
    return q;
  }
  const COFRE = '<img src="img/iconos/cofre.webp" alt="">';
  function cofre(q, despues) {
    const medio = abre('cofre', tr(q.semana ? '¡Semana completa!' : '¡Tramo completado!'));
    pon(medio, 'sq-d-nota', q.semana ? tr('{n} días jugando el puzle de hoy', { n: q.semana }) : tr('Niveles {a} a {b}', { a: q.desde, b: q.hasta }));
    pon(medio, 'sq-d-cofre').innerHTML = COFRE;
    pon(medio, 'sq-d-nota', tr('+{n} monedas', { n: q.monedas }));
    pon(medio, 'sq-d-nota sq-d-oro', tr('+{n} pista gratis', { n: q.pistas }));
    boton(medio, 'sq-verde', tr('Seguir'), cierra(despues));
    voz.campana(3);
  }
  function mimos(_, despues) {
    const medio = abre('mimos', tr('Rato de mimos')), fin = cierra(despues), seg = AJUSTES.reglas.mimos.segundos;
    pon(medio, 'sq-d-nota', tr('Toca para dar de merendar'));
    const barra = pon(pon(medio, 'sq-d-barra'), '', '', 'i');
    barra.style.animationDuration = seg + 's';
    fila(medio, 4, 'sq-d-grandes').addEventListener('pointerdown', e => {
      const b = e.target.closest('.sq-d-bicho');
      if (!b) return;
      voz.habla(b.dataset.k, 'mimo');
      b.classList.remove('sq-d-bota'); void b.offsetWidth; b.classList.add('sq-d-bota');
      const c = pon(b, 'sq-d-corazon');
      c.style.left = 20 + Math.random() * 60 + '%';
      setTimeout(() => c.remove(), 900);
    });
    boton(medio, 'sq-naranja', tr('Saltar'), fin);
    reloj = setTimeout(fin, seg * 1000);
  }
  function siesta(_, despues) {
    const medio = abre('siesta', tr('¡Qué sueño!')), { minutos, dobles } = AJUSTES.reglas.siesta;
    for (const b of fila(medio, 3, 'sq-d-dormidos').children) pon(b, 'sq-d-zz', 'Zz');
    pon(medio, 'sq-d-nota', tr('Si descansan {m} minutos, al volver', { m: minutos }));
    pon(medio, 'sq-d-nota sq-d-oro', tr('monedas dobles en {n} niveles', { n: dobles }));
    boton(medio, 'sq-verde', tr('A dormir'), cierra(() => despues(true)));
    boton(medio, 'sq-naranja', tr('Seguir sin regalo'), cierra(() => despues(false)));
  }
  function despierto({ dobles }) {
    const medio = abre('despierto', tr('¡Han descansado!'));
    pon(medio, 'sq-d-doble', 'x2');
    pon(medio, 'sq-d-nota sq-d-oro', tr('Monedas dobles en {n} niveles', { n: dobles }));
    fila(medio, 3, '');
    boton(medio, 'sq-verde', tr('A jugar'), cierra(() => {}));
  }
  function hoy({ hechas, guarda, fin }, despues) {
    const medio = abre('hoy', tr('Puzle de hoy')), { semana } = AJUSTES.reglas.hoy;
    pon(medio, 'sq-d-nota', tr('El mismo para todo el mundo'));
    fila(medio, 3, '');
    pon(medio, 'sq-d-nota sq-d-oro', tr('Cofre de la semana: {a} de {b} días', { a: guarda.dias % semana || semana, b: semana }));
    // con el tiempo hecho (sin pista) va como reto: quien lo abre juega el mismo puzle contra él
    const texto = tr('He hecho el puzle de hoy de Fans of Squish con {n} estrellas', { n: hechas });
    boton(medio, 'sq-azul', tr('Compartir'), () => (fin && fin.mia && SQ.puertos.amigos ? SQ.puertos.retoAmigo.manda(fin.mia) : SQ.comparte(texto, SQ.direccion())));
    boton(medio, 'sq-naranja', tr('Volver'), cierra(despues));
  }
  function trastada({ cosas: total }, despues) {
    const medio = abre('trastada', tr('¡La que han liado!')), fin = cierra(despues);
    pon(medio, 'sq-d-nota', tr('Toca cada cosa para recogerla'));
    const cuenta = pon(medio, 'sq-d-nota sq-d-oro', tr('Recogido {a} de {b}', { a: 0, b: total })), suelo = pon(medio, 'sq-d-suelo');
    const culpables = animales(8), culpable = pon(suelo, 'sq-d-culpable');
    culpable.append(copia(retratos[culpables[Math.floor(Math.random() * culpables.length)]]));
    pon(culpable, 'sq-d-nota', tr('Yo no he sido'));
    let van = 0;
    for (let i = 0; i < total; i++) {
      const b = pon(suelo, 'sq-d-cosa', '', 'button');
      b.type = 'button'; b.append(trasto(COSAS[i % COSAS.length]));
      // en dos columnas, cada una a su altura y torcida a su aire, sin tapar al culpable de abajo
      b.style.left = 4 + (i % 2) * 52 + Math.random() * 18 + '%'; b.style.top = Math.floor(i / 2) * 17 + Math.random() * 5 + '%';
      b.style.setProperty('--giro', Math.random() * 90 - 45 + 'deg');
      b.addEventListener('click', () => {
        if (b.classList.contains('sq-d-fuera')) return;
        b.classList.add('sq-d-fuera'); voz.pop();
        cuenta.textContent = tr('Recogido {a} de {b}', { a: ++van, b: total });
        if (van === total) { voz.campana(3); reloj = setTimeout(fin, 700); }
      });
    }
  }
  return { cofre, mimos, siesta, despierto, hoy, trastada };
};

;
// Fans Of · LISTA DE AMIGOS común a todos los juegos (tarea #145, ADR 189): código de amigo de 8 letras, enlace ?amigo=CODIGO, lista, sugeridos y avisos.
// No se carga sola: cada juego que la usa la pide en su lista (NUCLEO.juego({ despues: ['../../core/js/sistema/amigos.js', ...] })), como salas.js.
// El servidor son las funciones amigos_* (servidor/178-amigos.sql). Un solo global, AMIGOS, en tres capas:
// · Reglas puras: ALFABETO, TOPE, limpiaCodigo(texto), enlace(base, codigo), codigoDe(search), motivoTexto(motivo), normalizaLista(r).
// · Casos de uso por puertos: AMIGOS.crea({ cuenta, juego, activo?, enLinea }) → { miCodigo, quien, anadir, quitar, conocido(idSala), avisar, lista }.
//   Todos devuelven Promise de { ok:true, … } o { ok:false, motivo } y NUNCA lanzan. cuenta es CUENTA (o null), activo() el flag del juego, o `grifo: 'nombre'` (cerrado sin fila); ambos opcionales: sin ellos, siempre abierto y enLinea() la red.
//   Motivos propios: codigo (texto que no es un código, sin llamar al servidor), cerrado, sin_sesion, sin_red, servidor; los del servidor pasan tal cual
//   (no_existe, propio, ya, lleno, no_amigo, tope…).
// · Adaptador al final: quitaCodigoUrl() (lo único que toca location e history).
'use strict';
const AMIGOS = (() => {
  const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', TOPE = 100, LARGO = 8, NOMBRE = 14;
  const traduce = s => (typeof tr === 'function' ? tr(s) : s);
  const texto = v => (typeof v === 'string' ? v : '');
  // una frase por motivo; el inglés va en el diccionario de core (cada frase pasa por tr() al pedirla)
  const FRASES = {
    no_existe: 'Ese enlace de amigo no existe.', propio: 'Ese es tu propio enlace.', ya: 'Ya sois amigos.',
    lleno: 'Tu lista de amigos está llena (100).', no_amigo: 'Esa persona ya no está en tu lista de amigos.',
    tope: 'Has avisado a demasiados amigos. Prueba más tarde.', cerrado: 'Los amigos aún no están abiertos.',
    sin_sesion: 'Entra con tu cuenta para usar los amigos.', sin_red: 'Sin conexión. Prueba otra vez en un momento.',
    servidor: 'El servidor no ha contestado bien. Prueba otra vez.', codigo: 'Ese código de amigo no es válido.',
  };
  const motivoTexto = motivo => traduce(FRASES[motivo] || FRASES.servidor);

  // el código de amigo: 8 letras o cifras del alfabeto, sin importar mayúsculas ni espacios
  function limpiaCodigo(t) {
    const c = texto(t).replace(/\s+/g, '').toUpperCase();
    const bien = c.length === LARGO && [...c].every(x => ALFABETO.includes(x));
    return bien ? { ok: true, codigo: c } : { ok: false, error: 'codigo' };
  }
  // la base es la dirección de la página sin query ni hash; el enlace lleva solo ?amigo=
  const enlace = (base, codigo) => { const u = new URL(base); u.search = ''; u.hash = ''; u.searchParams.set('amigo', codigo); return u.toString(); };
  const codigoDe = search => { const m = /[?&]amigo=([^&#]*)/.exec(texto(search)); const c = m ? limpiaCodigo(m[1]) : null; return c && c.ok ? c.codigo : null; };

  // la lista que llega del servidor, siempre completa: nombres cortos y sin entradas sin código
  const nombre = v => texto(v).trim().slice(0, NOMBRE);
  const entradas = (v, extra) => (Array.isArray(v) ? v : []).flatMap(e => {
    const c = limpiaCodigo(e && e.codigo);
    return c.ok ? [Object.freeze({ ...extra(e), codigo: c.codigo, nombre: nombre(e.nombre) })] : [];
  });
  const objeto = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  function normalizaLista(r) {
    const o = objeto(r);
    const mio = limpiaCodigo(o.codigo);
    return Object.freeze({
      codigo: mio.ok ? mio.codigo : null,
      amigos: Object.freeze(entradas(o.amigos, () => ({}))),
      sugeridos: Object.freeze(entradas(o.sugeridos, e => ({ motivo: texto(e.motivo) }))),
      avisos: Object.freeze(entradas(o.avisos, e => ({ tipo: texto(e.tipo), datos: objeto(e.datos) }))),
    });
  }

  function crea({ cuenta, juego, activo = null, grifo = '', enLinea = () => true }) {
    if (grifo && !activo) activo = () => NUCLEO.grifo(grifo, 'Amigos y salas con código', false);   // grifo permanente (ADR 359); cerrado sin fila
    const ok = v => Object.freeze({ ok: true, ...v });
    const no = motivo => Object.freeze({ ok: false, motivo });
    // un fallo que no se arregla reintentando es del servidor; lo demás, sin red
    const definitivo = e => { const n = e && e.estado; return n >= 400 && n < 500 && n !== 401 && n !== 408 && n !== 429; };
    const sesion = () => {
      if (activo && !activo()) return no('cerrado');
      if (!cuenta || !cuenta.activa || !cuenta.usuario) return no('sin_sesion');
      return enLinea() ? null : no('sin_red');
    };
    async function llama(nombreFn, cuerpo) {
      const cerrada = sesion();
      if (cerrada) return cerrada;
      try {
        const r = await cuenta.rpc('amigos_' + nombreFn, { p_juego: juego, ...cuerpo });
        return r && typeof r === 'object' && typeof r.ok === 'boolean' ? r : no('servidor');
      } catch (e) { return no(definitivo(e) ? 'servidor' : 'sin_red'); }
    }
    // los que piden un código: uno inválido ni sale; un código de amigo siempre va en mayúsculas
    async function conCodigo(nombreFn, t, resto = {}) {
      const c = limpiaCodigo(t);
      return c.ok ? llama(nombreFn, { p_codigo: c.codigo, ...resto }) : no('codigo');
    }
    let mio = null;   // { usuario, codigo }: el código no cambia, se pide una vez por cuenta
    async function miCodigo() {
      if (!mio || (cuenta && mio.usuario !== cuenta.usuario)) {
        const r = await llama('mi_codigo', {});
        if (!r.ok) return r;
        const c = limpiaCodigo(r.codigo);
        if (!c.ok) return no('servidor');
        mio = { usuario: cuenta.usuario, codigo: c.codigo };
      }
      return ok({ codigo: mio.codigo });
    }
    const quien = t => conCodigo('quien', t);
    const anadir = t => conCodigo('anadir', t);
    const quitar = t => conCodigo('quitar', t);
    const avisar = (t, tipo, datos) => conCodigo('avisar', t, { p_tipo: tipo, p_datos: datos || {} });
    // la sala es su id numérico (salas.sala, no el código de 4 letras): un entero positivo
    async function conocido(sala) {
      return Number.isSafeInteger(sala) && sala > 0 ? llama('conocido', { p_sala: sala }) : no('codigo');
    }
    async function lista() {
      const r = await llama('lista', {});
      return r.ok ? ok(normalizaLista(r)) : r;
    }
    return Object.freeze({ miCodigo, quien, anadir, quitar, conocido, avisar, lista });
  }

  // Adaptador: quita ?amigo= de la dirección para que recargar no vuelva a añadir al mismo amigo
  const quitaCodigoUrl = () => {
    try { const u = new URL(location.href); u.searchParams.delete('amigo'); history.replaceState(null, '', u.toString()); }
    catch (e) { /* da igual: sin location o sin history (tests, webview) la dirección se queda como estaba */ }
  };

  return Object.freeze({ ALFABETO, TOPE, limpiaCodigo, enlace, codigoDe, motivoTexto, normalizaLista, crea, quitaCodigoUrl });
})();
if (typeof module !== 'undefined') module.exports = AMIGOS;

;
// Fans of Squish · adaptador · COMPARTIR: la ventana de compartir del móvil o, donde no la hay, copiar el texto con su enlace.
'use strict';
// la dirección de esta página, sin lo que lleve detrás: en la alfa apunta a la alfa y en la web de verdad, a la web
SQ.direccion = () => location.origin + location.pathname;
SQ.comparte = async (texto, url) => {
  try {
    if (navigator.share) await navigator.share({ text: texto, url });
    else { await navigator.clipboard.writeText(texto + ' ' + url); SQ.puertos.pantalla.aviso(tr('Copiado. ¡Pégalo donde quieras!')); }
  } catch (e) {
    if (e.name === 'AbortError') return;   // quien juega ha cerrado la ventana de compartir
    console.warn('Squish: no se puede compartir', e); SQ.puertos.pantalla.aviso(tr('No se puede compartir desde aquí'));
  }
};

;
// Fans of Squish · adaptador · AMIGOS (tarea 1068): mandar un reto al ganar o una invitación a la liga y, a quien abre el enlace, preguntarle si acepta.
// `lista` es la de core (AMIGOS.crea).
'use strict';
SQ.creaRetoAmigoUi = ({ pantalla, rankingUi, lista, ranking }) => {
  const { $, E } = SQ;
  let pendiente = null;
  const cierra = () => { pendiente = null; $('desafio').hidden = true; };
  // por qué no se puede jugar lo que llega; null si se puede
  function pega({ n, dia }) {
    if (n === -2) return dia === SQ.dia(SQ.puertos.hora()) ? null : tr('Ese puzle de hoy ya pasó. ¡Prueba el de hoy!');
    return SQ.existe(SQ.habitacionDe(n)) ? null : tr('Ese nivel aún no está abierto');
  }
  function pregunta(quien, marca, boton, haz) {
    pendiente = haz;
    $('desafio-quien').textContent = quien; $('desafio-marca').textContent = marca; $('acepta').textContent = boton;
    $('desafio').hidden = false;
  }
  async function apunta(codigo) {
    try { await ranking.lista('cocina'); } catch (e) { console.warn('Squish: sin cuenta todavía', e); }   // la primera vez crea la de invitado
    const r = await lista.anadir(codigo);
    if (!r.ok && r.motivo !== 'ya') { pantalla.aviso(AMIGOS.motivoTexto(r.motivo), 3500); return; }
    rankingUi.abre('liga');
  }
  function invitado(codigo) {
    const de = new URLSearchParams(location.search).get('de');
    AMIGOS.quitaCodigoUrl();
    history.replaceState(null, '', SQ.direccion() + location.hash);
    pregunta(tr('{de} te invita a su liga', { de: (de || '').slice(0, 16) || tr('Un amigo') }), tr('Cada puzle de hoy suma estrellas. El lunes, corona para quien gane.'), tr('¡Me apunto!'), () => apunta(codigo));
  }
  return {
    cierra,
    async invita() {
      const r = await lista.miCodigo();
      if (!r.ok) { pantalla.aviso(AMIGOS.motivoTexto(r.motivo), 3500); return; }
      const enlace = AMIGOS.enlace(SQ.direccion(), r.codigo) + (E.guarda.nombre ? '&de=' + encodeURIComponent(E.guarda.nombre) : '');
      SQ.comparte(tr('Únete a mi liga de Fans of Squish y a ver quién gana la corona.'), enlace);
    },
    manda(mia) {
      const texto = tr('Lo he hecho en {s} segundos en Fans of Squish. ¿Me ganas?', { s: mia.s });
      SQ.comparte(texto, SQ.enlaceReto(SQ.direccion(), { ...mia, de: E.guarda.nombre }));
    },
    // al abrir el juego: si la dirección trae un reto, se pregunta y se quita de la barra para que no salga otra vez al recargar
    recibe() {
      const codigo = AMIGOS.codigoDe(location.search);
      if (codigo) { invitado(codigo); return; }
      const q = SQ.leeReto(location.search, SQ.PUZLES.length);
      if (!q) return;
      history.replaceState(null, '', SQ.direccion() + location.hash);
      const no = pega(q);
      if (no) { pantalla.aviso(no, 3500); return; }
      const puzle = q.n === -2 ? tr('Puzle de hoy') : tr(SQ.habitacionDe(q.n) ? 'Huerto {n}' : 'Cocina {n}', { n: q.n + 1 });
      pregunta(tr('{de} te reta: {puzle}', { de: q.de || tr('Un amigo'), puzle }), tr('Lo hizo en {s} segundos con {e} estrellas. ¿Le ganas?', { s: q.s, e: q.e }), tr('¡A por ello!'), () => SQ.abreDuelo(q));
    },
    acepta() {
      const haz = pendiente;
      cierra();
      if (haz) haz();
    },
  };
};

;
// Fans of Squish · adaptador · RANKING en pantalla: las pestañas (puzle de hoy, liga de amigos y los dos Retos) y ponerse nombre la primera vez.
// Sin SQ.puertos.liga (la web de verdad, hasta el sí) solo sale el Reto de la cocina, sin pestañas.
'use strict';
SQ.creaRankingUi = (ranking, guarda, salva) => {
  const { $ } = SQ, crea = (etiqueta, clase, texto = '') => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto });
  let turno = 0, cual = 'cocina';   // si se cierra o se cambia de pestaña mientras llega la respuesta, no se pinta
  const dice = texto => $('filas').replaceChildren(crea('p', 'sq-vacio', texto));
  const VALOR = {
    cocina: f => f.rondas, huerto: f => f.rondas,
    hoy: f => `${f.estrellas}★ ${f.segundos} s`, liga: f => (f.dias ? `${f.estrellas}★` : '—'),
  };
  const VACIO = { hoy: 'Aún nadie ha hecho el puzle de hoy. ¡Estrénalo!', cocina: 'Aún no hay nadie. ¡Estrénalo!', huerto: 'Aún no hay nadie. ¡Estrénalo!' };
  function fila(f) {
    const q = crea('div', 'sq-fila' + (f.yo ? ' sq-yo' : '') + (f.puesto <= 3 ? ' sq-podio-' + f.puesto : ''));
    q.append(crea('b', 'sq-puesto', f.puesto), crea('span', '', f.nombre || tr('Sin nombre')), crea('b', '', VALOR[cual](f)));
    return q;
  }
  // la liga: quién se llevó la corona la semana pasada, quién quedó el último, y el botón para meter a más gente
  function liga({ lista, pasada }) {
    const nombre = q => (q.yo ? tr('Tú') : q.nombre || tr('Sin nombre')), trozos = [];
    if (pasada) {
      const corona = crea('p', 'sq-pasada');
      corona.innerHTML = SQ.iconos.corona;
      corona.append(crea('span', '', tr('Corona de la semana pasada: {n}', { n: nombre(pasada.primero) })));
      trozos.push(corona, crea('p', 'sq-ultimo', tr('{n} quedó el último. Las ardillas aún se ríen.', { n: nombre(pasada.ultimo) })));
    }
    trozos.push(...lista.map(fila));
    if (lista.length < 2) trozos.push(crea('p', 'sq-vacio', tr('Invita a un amigo: cada puzle de hoy suma sus estrellas y el lunes hay corona.')));
    const invita = Object.assign(crea('button', 'sq-gel sq-verde sq-invita', tr('Invitar a un amigo')), { type: 'button' });
    invita.addEventListener('click', () => SQ.puertos.retoAmigo.invita());
    $('filas').replaceChildren(...trozos, invita);
  }
  function pinta(datos) {
    if (cual === 'liga') { liga(datos); return; }
    const { lista, yo } = datos, mia = yo && !lista.some(f => f.yo) ? [fila(yo)] : [];
    if (lista.length) $('filas').replaceChildren(...lista.map(fila), ...mia); else dice(tr(VACIO[cual]));
  }
  function pideNombre(si) {
    $('mote').hidden = !si; $('cambia').hidden = si || !guarda().nombre;
    $('mote-aviso').textContent = '';
    if (si) { $('mote-texto').value = guarda().nombre; $('mote-texto').placeholder = tr('Tu nombre'); $('mote-texto').setAttribute('aria-label', tr('Tu nombre')); }
  }
  async function pide() {
    const mio = ++turno;
    try {
      const datos = await ranking.lista(cual, SQ.dia(SQ.puertos.hora()));
      if (mio !== turno) return;
      if ((datos.nombre || '') !== guarda().nombre) { guarda().nombre = datos.nombre || ''; salva(); }   // manda el del servidor: puede que se cambiara en otro aparato
      pinta(datos); pideNombre(!guarda().nombre);
    } catch (e) {
      console.warn('Squish: no se carga el ranking', e);
      if (mio === turno) dice(tr('Ahora no hay conexión. Prueba luego.'));
    }
  }
  function ve(pestana) {
    cual = pestana;
    for (const b of $('pestanas').children) b.classList.toggle('sq-puesta', b.dataset.cual === cual);
    $('mote').hidden = $('cambia').hidden = true; $('mote-aviso').textContent = '';
    if (!ranking.activa) { turno++; dice(tr('Ahora no hay conexión. Prueba luego.')); return; }
    dice(tr('Un momento...'));
    pide();
  }
  function abre(pestana) {
    const todas = !!SQ.puertos.liga;
    $('ranking').hidden = false; $('pestanas').hidden = !todas;
    ve(todas ? pestana : 'cocina');
  }
  async function apunta(e) {
    e.preventDefault();
    const nombre = $('mote-texto').value.trim(), boton = $('mote').querySelector('button');
    if (nombre.length < 3) { $('mote-aviso').textContent = tr('Pon al menos 3 letras.'); return; }
    boton.disabled = true;
    try {
      await ranking.ponNombre(nombre);
      $('mote-texto').blur();
      await pide();
    } catch (fallo) {
      console.warn('Squish: no se guarda el nombre', fallo);
      $('mote-aviso').textContent = /nombre_/.test(String(fallo && fallo.message)) ? tr('Ese nombre no vale. Prueba con otro.') : tr('No se ha podido guardar. Prueba otra vez.');
    }
    boton.disabled = false;
  }
  $('mote').addEventListener('submit', apunta);
  $('cambia').addEventListener('click', () => pideNombre(true));
  $('pestanas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SQ.puertos.voz.pop(); ve(b.dataset.cual); } });
  return { abre, cierra() { turno++; $('ranking').hidden = true; } };
};

;
// Fans of Squish · adaptador · TIENDA (pintar): el HTML de las cuatro pestañas de la tienda, del pase y de los muebles (tarea 1070).
'use strict';
(() => {
  const moneda = '<img class="tv-m" src="img/iconos/moneda.webp" alt="">';
  const boton = (accion, texto, color = '') => `<button type="button" class="tv-b ${color}" data-a="${accion}">${texto}</button>`;
  const icono = n => `<img class="tv-ico" src="img/iconos/${n}.webp" alt="">`;
  const K = 'stroke="#3b130c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
  const FORMAS = {
    nevera: c => `<rect x="28" y="6" width="44" height="88" rx="12" fill="${c}" ${K}/><path d="M28 40h44M62 18v12M62 52v18" fill="none" ${K}/>`,
    mesa: c => `<path d="M22 50v38M78 50v38" ${K}/><rect x="6" y="34" width="88" height="20" rx="10" fill="${c}" ${K}/>`,
    lampara: c => `<path d="M50 4v22" ${K}/><path d="M18 62q0-40 32-40t32 40z" fill="${c}" ${K}/><circle cx="50" cy="72" r="11" fill="#fff08a" ${K}/>`,
    olla: c => `<rect x="20" y="38" width="60" height="48" rx="16" fill="${c}" ${K}/><rect x="14" y="28" width="72" height="16" rx="8" fill="${c}" ${K}/><circle cx="50" cy="19" r="9" fill="${c}" ${K}/>`,
    silla: c => `<path d="M30 92V60M70 92V60M28 60V10" fill="none" ${K}/><rect x="22" y="52" width="56" height="16" rx="8" fill="${c}" ${K}/><rect x="24" y="14" width="20" height="30" rx="8" fill="${c}" ${K}/>`,
    alfombra: c => `<ellipse cx="50" cy="60" rx="45" ry="28" fill="${c}" ${K}/><ellipse cx="50" cy="60" rx="24" ry="13" fill="#fff5e2" ${K}/>`,
    reloj: c => `<circle cx="50" cy="50" r="38" fill="${c}" ${K}/><path d="M50 28v22l16 10" fill="none" ${K}/>`,
    planta: c => `<path d="M50 62q-42-6-30-40q28 4 30 40q2-52 36-50q6 40-36 50" fill="#73d32c" ${K}/><path d="M28 62h44l-8 32H36z" fill="${c}" ${K}/>`,
  };
  SQ.dibujoMueble = id => {
    const [hueco, n] = id.split('-'), h = SQ.HUECOS.find(q => q.id === hueco);
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${FORMAS[hueco](Number(n) === 3 ? SQ.DORADO : h.ops[n][0])}</svg>`;
  };
  // el botón de un producto en euros, o lo que se diga si ya se tiene
  const venta = (g, id, color, texto) => (SQ.sePuede(g, id) ? boton('p:' + id, texto || SQ.PRODUCTOS[id].precio, color) : `<span class="tv-ya">${tr('Ya lo tienes')}</span>`);
  const caja = (clase, dentro, cinta) => `<div class="tv-c ${clase}">${cinta ? `<i class="tv-cinta">${cinta}</i>` : ''}${dentro}</div>`;
  const fila = (dibujo, titulo, sub, derecha) => `<div class="tv-f">${dibujo}<div class="tv-g"><b>${titulo}</b><small>${sub}</small></div>${derecha}</div>`;
  const ofertas = (g, fotos) => [
    caja('tv-oro', fila(`<img class="tv-animal" src="${fotos.fundadora}" alt="">`, tr('Pack Fundador'), tr('Corona de fundadora, 2.000 monedas y 10 pistas'), venta(g, 'fundador', 'r')), tr('SOLO EN EL ESTRENO')),
    caja('tv-rojo', fila(icono('cofre'), tr('Tarjeta de 30 días'), g.tienda.tarjeta.quedan ? tr('Te quedan {n} días', { n: g.tienda.tarjeta.quedan }) : tr('500 monedas ya y 200 cada día'), venta(g, 'tarjeta', 'o'))),
    caja('tv-azul', fila(icono('video'), tr('Sin anuncios'), tr('Fuera los de entre puzles y 3 pistas gratis al día'), venta(g, 'sinAnuncios'))),
    caja('tv-leche', fila(`<img class="tv-animal" src="${fotos.vaca}" alt="">`, tr('Un vaso de leche'), tr('Invita a la vaquita. Te lo agradece'), '') + `<div class="tv-der">${boton('p:leche', SQ.PRODUCTOS.leche.precio, 'o')}${boton('p:jarra', tr('Jarra') + ' ' + SQ.PRODUCTOS.jarra.precio, 'o')}</div>`),
  ].join('');
  function traje(g, fotos, id) {
    const q = SQ.TRAJES[id], tiene = g.tienda.trajes[id], lleva = g.tienda.puesto[q.de[0]] === id;
    const abajo = tiene ? boton('v:' + id, tr(lleva ? 'Quitar' : 'Poner'), lleva ? 'r' : '')
      : q.solo ? `<span class="tv-ya">${tr(q.solo === 'pase' ? 'Del pase' : 'Del Pack Fundador')}</span>` : boton('o:' + id, tr('Probar'), 'o') + boton('t:' + id, q.precio);
    return `<div class="tv-c tv-traje"><img src="${fotos[id]}" alt=""><b>${tr(q.nombre)}</b><small>${q.quien}</small><div>${abajo}</div></div>`;
  }
  const trajes = (g, fotos) => `<div class="tv-dos">${Object.keys(SQ.TRAJES).map(id => traje(g, fotos, id)).join('')}${caja('tv-rojo tv-traje', `<b>${tr('Los siete juntos')}</b>${venta(g, 'siete', 'o')}`)}</div>`;
  function mueble(g, h, n) {
    const id = `${h.id}-${n}`, puesto = g.tienda.sala[h.id] === id, tiene = g.tienda.muebles[id];
    const abajo = puesto ? `<span class="tv-ya">${tr('Puesto')}</span>` : boton(`m:${h.id}:${n}`, tiene ? tr('Poner') : moneda + h.ops[n][1], tiene ? '' : 'o');
    return `<div class="tv-c tv-mueble">${SQ.dibujoMueble(id)}${abajo}</div>`;
  }
  function muebles(g) {
    const puestos = Object.keys(g.tienda.sala).length;
    const huecos = SQ.HUECOS.map(h => `<h3>${tr(h.nombre)}</h3><div class="tv-tres">${h.ops.map((_, n) => mueble(g, h, n)).join('')}${g.tienda.muebles[h.id + '-3'] ? mueble(g, h, 3) : ''}</div>`).join('');
    return caja('tv-verde', `<b>${tr('La cocina · {a} de {b} huecos', { a: puestos, b: SQ.HUECOS.length })}</b>`) +
      caja('tv-rojo', fila(`<span class="tv-ico">${SQ.dibujoMueble('olla-3')}</span>`, tr('Cocina de oro'), tr('Los 8 muebles dorados'), venta(g, 'dorada', 'o'))) + huecos;
  }
  function monedas(g, fotos, hoy) {
    const saco = (id, color, cinta) => caja(color, fila(`<img class="tv-ico" src="img/iconos/moneda.webp" alt="">`, tr(SQ.PRODUCTOS[id].nombre), '', venta(g, id)), cinta);
    const quedan = SQ.quedanVideos(g, hoy);
    return saco('saco1', 'tv-leche') + saco('saco2', 'tv-oro', tr('EL QUE MÁS GUSTA')) + saco('saco3', 'tv-rojo', tr('EL QUE MÁS DA')) +
      caja('tv-verde', fila(icono('video'), tr('Monedas gratis'), tr('Un anuncio, 50 monedas. Hoy quedan {n}', { n: quedan }), quedan > 0 ? boton('video', tr('Ver'), 'o') : '')) +
      caja('', `<b>${tr('Para qué sirven')}</b><small>${tr('Una pista: desde 60. Un mueble: de 100 a 500')}</small>`);
  }
  SQ.PESTANAS = SQ.congela({ ofertas: 'Ofertas', trajes: 'Trajes', muebles: 'Muebles', monedas: 'Monedas' });
  const PINTA = { ofertas, trajes, muebles, monedas };
  SQ.pintaTienda = (cual, g, fotos, hoy) => `<div class="tv-tabs">${Object.entries(SQ.PESTANAS).map(([k, v]) => boton('tab:' + k, tr(v), k === cual ? 'si' : 'no')).join('')}</div>${PINTA[cual](g, fotos, hoy)}`;

  // ---- el pase
  function premio(q, fotos) {
    if (q.monedas) return [moneda, tr('{n} monedas', { n: q.monedas })];
    if (q.pistas) return [icono('pista'), q.pistas > 1 ? tr('{n} pistas', { n: q.pistas }) : tr('1 pista')];
    if (q.traje) return [`<img src="${fotos[q.traje]}" alt="">`, tr(SQ.TRAJES[q.traje].nombre)];
    const [hueco, n] = q.mueble;
    return [SQ.dibujoMueble(`${hueco}-${n}`), tr(SQ.HUECOS.find(h => h.id === hueco).nombre)];
  }
  SQ.pintaPase = (g, fotos, hoy) => {
    const quedan = SQ.paseDias(g, hoy), p = g.tienda.pase, nivel = SQ.paseNivel(p), van = p.dia === hoy ? p.hoy : 0;
    const casilla = (n, dePago) => { const [dibujo, texto] = premio(SQ.premioPase(n, dePago), fotos); return `<div class="tv-c tv-premio ${dePago ? 'tv-oro' : ''}">${dibujo}<small>${texto}</small></div>`; };
    const escalon = n => `<div class="tv-escalon">${casilla(n, false)}<i class="${n <= nivel ? 'si' : ''}">${n}</i>${casilla(n, true)}</div>`;
    return caja('tv-verde', fila(icono('pase'), tr('Hoy: {a} de {b} zanahorias', { a: van, b: SQ.PASE.alDia }), tr('Cada puzle da una, 3 abren un premio. Quedan {n} días', { n: quedan }), '')) +
      (p.pago ? '' : caja('tv-rojo tv-centro', `<b>${tr('50 premios y 2 trajes solo del pase')}</b><small>${tr('Te llevas de golpe lo que ya has desenterrado')}</small>${boton('p:pase', tr('Pase') + ' ' + SQ.PRODUCTOS.pase.precio, 'o')}`)) +
      `<div class="tv-filas"><span>${tr('Gratis')}</span><span>${tr('Con pase')}</span></div>` + Array.from({ length: SQ.PASE.premios }, (_, i) => escalon(i + 1)).join('');
  };
})();

;
// Fans of Squish · adaptador · TIENDA: abre la tienda y el pase, atiende sus botones y enseña la compra y el anuncio de mentira (tarea 1070).
'use strict';
SQ.creaTiendaUi = ({ escena, pantalla, voz, suena }) => {
  const { $, E } = SQ, ancho = () => $('caja').clientWidth / 412;
  const nuevo = (id, padre = $('caja')) => { const d = document.createElement('div'); d.id = 'sq-' + id; d.hidden = true; padre.append(d); return d; };
  const ventana = nuevo('vende'), encima = nuevo('encima'), muebles = nuevo('muebles', $('casa')), fotos = {};
  let cual = 'ofertas';
  $('casa').insertBefore(muebles, $('vivos'));   // los animales pasan por delante de los muebles

  // cada animal con su traje, sacado del 3D del juego
  function foto(k, traje) {
    const a = E.todos.find(q => q.k === k), seVe = a.b.g.visible, sitio = [a.x, a.y], w = a.w + 0.6, h = a.h + 1;
    a.b.ve(true); a.b.prenda(traje); a.x = 3; a.y = 5; a.b.pon(3, 5, 0); a.mira = [0, 0]; a.pintaCara();
    a.b.huesos({ dt: 0.4, tau: 0, alza: 0, mira: [0, 0], mimo: 0, lado: 0, vx: 0, vy: 0, cx: 3, cy: 5, fase: 0 });
    const url = escena.retrato([a.b.g], [3 - w / 2, 5 - h / 2 - 0.3, w, h], 220).toDataURL();
    a.ponTraje(); a.b.ve(seVe); [a.x, a.y] = sitio; a.b.pon(a.x, a.y, 0);
    return url;
  }
  function retrata() {
    for (const [id, q] of Object.entries(SQ.TRAJES)) fotos[id] = fotos[id] || foto(q.de[0], id);
    fotos.vaca = fotos.vaca || foto('vaca', '');
  }
  function pinta() {
    const hoy = SQ.hoyDinero(), pase = cual === 'pase', donde = ventana.querySelector('.tv-cuerpo'), alto = donde ? donde.scrollTop : 0;
    ventana.style.zoom = ancho();
    ventana.innerHTML = `<div class="tv-cab"><button type="button" class="tv-atras" data-a="cierra" aria-label="${tr('Volver')}">&#8249;</button><b>${tr(pase ? 'El túnel' : 'La tienda')}</b>` +
      `<span class="tv-bolsa"><img src="img/iconos/moneda.webp" alt="">${E.guarda.monedas}</span></div><div class="tv-cuerpo">${pase ? SQ.pintaPase(E.guarda, fotos, hoy) : SQ.pintaTienda(cual, E.guarda, fotos, hoy)}</div>`;
    ventana.querySelector('.tv-cuerpo').scrollTop = alto;
  }
  function abre(pestana = 'ofertas') { cual = pestana; retrata(); ventana.hidden = false; ventana.innerHTML = ''; pinta(); }

  // una ventanita encima de todo; `botones` es [texto, color, lo que hace]
  function pregunta(titulo, dentro, botones) {
    encima.style.zoom = ancho();
    encima.innerHTML = `<div class="tv-c tv-centro"><b>${titulo}</b>${dentro}<div class="tv-der"></div></div>`;
    for (const [texto, color, haz] of botones) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tv-b ' + color; b.textContent = texto;
      b.onclick = () => { suena(); voz.pop(); encima.hidden = true; if (haz) haz(); };
      encima.querySelector('.tv-der').append(b);
    }
    encima.hidden = false;
  }
  const anuncio = (despues, cerrar = 'Cerrar') => pregunta(tr('Aquí va el anuncio'), `<div class="tv-anuncio"><img src="img/iconos/video.webp" alt=""></div><small>${tr('Es de mentira: estamos en pruebas')}</small>`, [[tr(cerrar), '', despues]]);
  const guardaYPinta = () => { SQ.salva(); if (!ventana.hidden) pinta(); enCasa(0); };
  function compra(id, despues) {
    const q = SQ.PRODUCTOS[id];
    pregunta(tr(q.nombre), `<small>${tr('Compra de mentira: estamos en pruebas y no se cobra nada')}</small>`, [
      [tr('No'), 'r', despues],
      [tr('Comprar') + ' ' + q.precio, '', () => {
        if (SQ.compraProducto(E.guarda, id, SQ.hoyDinero())) pantalla.aviso(tr(id === 'leche' || id === 'jarra' ? '¡Muuuchas gracias!' : '¡Tuyo!'));
        vestirTodos(); guardaYPinta(); if (despues) despues();
      }],
    ]);
  }
  const vestirTodos = () => E.todos.forEach(a => a.ponTraje());
  const ACCIONES = {
    cierra() { ventana.hidden = true; pantalla.muestra('inicio', E); enCasa(0); },
    tab(k) { cual = k; ventana.innerHTML = ''; pinta(); },
    p: id => compra(id),
    t: id => pregunta(tr(SQ.TRAJES[id].nombre), `<img class="tv-grande" src="${fotos[id]}" alt=""><small>${tr('Compra de mentira: estamos en pruebas y no se cobra nada')}</small>`, [
      [tr('No'), 'r'], [tr('Comprar') + ' ' + SQ.TRAJES[id].precio, '', () => { SQ.compraTraje(E.guarda, id); vestirTodos(); guardaYPinta(); }]]),
    o: id => pregunta(tr(SQ.TRAJES[id].nombre), `<img class="tv-grande" src="${fotos[id]}" alt="">`, [[tr('Cerrar'), 'r']]),
    v(id) { SQ.viste(E.guarda, id); vestirTodos(); guardaYPinta(); },
    m(hueco, n) { if (SQ.ponMueble(E.guarda, hueco, Number(n)) === 'sin_monedas') pantalla.aviso(tr('Te faltan monedas')); else guardaYPinta(); },
    video: () => anuncio(() => { SQ.cobraVideo(E.guarda, SQ.hoyDinero()); guardaYPinta(); }),
  };
  ventana.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const [que, ...resto] = b.dataset.a.split(':');
    suena(); voz.pop(); ACCIONES[que](...resto);
  });
  // lo comprado que se ve en el inicio: los muebles puestos y la taza de la vaquita
  function enCasa(dado) {
    const t = E.guarda.tienda, puestos = Object.values(t.sala);
    muebles.hidden = false;
    muebles.innerHTML = puestos.map(id => `<span class="tv-en-${id.split('-')[0]}">${SQ.dibujoMueble(id)}</span>`).join('');
    $('tengo').lastElementChild.textContent = E.guarda.monedas;
    if (dado) pantalla.aviso(tr('Tu tarjeta: +{n} monedas', { n: dado }), 2500);
  }
  return {
    abre, enCasa, pase: () => abre('pase'),
    anuncio: despues => anuncio(despues, 'Seguir'),
    oferta: despues => pregunta(tr('Tarjeta de 30 días'), `<img class="tv-grande" src="img/iconos/cofre.webp" alt=""><small>${tr('6.500 monedas, día a día')}</small>`, [[tr('Ahora no'), 'r', despues], [SQ.PRODUCTOS.tarjeta.precio, 'o', () => compra('tarjeta', despues)]]),
  };
};

;
// Fans of Squish · adaptador · RETRATOS DEL ÁLBUM (tarea 1086): dibuja con el 3D del juego cualquier animal con una cara, o un trasto, la
// primera vez que se pide, y guarda la imagen. Deja a los animales como estaban.
'use strict';
SQ.creaAlbumRetratos = escena => {
  const hechos = {};
  function animal(k, cara) {
    const a = SQ.E.todos.find(q => q.k === k), antes = { x: a.x, y: a.y, cara: a.cara, mira: a.mira, mod: a.mod, visto: a.b.g.visible };
    a.viste(a.deSiempre); a.b.prenda('');
    Object.assign(a, { x: 3, y: 5, cara, mira: [0, 0], sello: '' });
    a.b.pinta(); a.b.ve(true); a.b.pon(3, 5, 0); a.pintaCara();   // por si estaba medio invisible haciendo de las suyas
    a.b.huesos({ dt: 0.4, tau: 0, alza: 0, mira: [0, 0], mimo: 0, lado: 0, vx: 0, vy: 0, cx: 3, cy: 5, fase: 0 });
    const lado = Math.max(a.w + 0.5, a.h + 0.75), imagen = escena.retrato([a.b.g], [3 - lado / 2, 5 - lado / 2 - 0.1, lado, lado], 260);
    a.b.ve(false); a.viste(antes.mod);
    Object.assign(a, { x: antes.x, y: antes.y, cara: antes.cara, mira: antes.mira, sello: '' });
    a.b.pon(a.x, a.y, 0); a.b.ve(antes.visto); a.pintaCara();
    a.b.pinta({ rojo: a.rojo, hollin: a.hollin, nitidez: a.nitidez });
    return imagen;
  }
  function trasto(k) {
    const z = escena.trasto(k), lado = k === 'calabaza' ? 2.2 : 1.5;
    z.position.set(3, 0, 5);
    const imagen = escena.retrato([z], [3 - lado / 2, 5 - lado / 2 - 0.2, lado, lado], 220);
    z.visible = false;
    return imagen;
  }
  // la dirección de la imagen de `k` (pieza de animales.js o trasto) con `cara`: '', 'mimo' o 'enfado'
  return (k, cara = '') => {
    const clave = k + '|' + cara;
    return hechos[clave] || (hechos[clave] = (SQ.ANIMALES[k] ? animal(k, cara) : trasto(k)).toDataURL());
  };
};

;
// Fans of Squish · adaptador · FICHAS DEL ÁLBUM (tarea 1086): lo que se escribe al abrir un animal (su manía, sus formas y sus fotos) o un
// truco (sus tres pasos, que se mueven solos). Devuelve HTML; quien lo pone es album-ui.js.
'use strict';
SQ.creaAlbumFicha = retrato => {
  const dibujo = (k, cara, clase = '') => `<img class="sq-al-img ${clase}" src="${retrato(k, cara)}" alt="">`;
  const volver = '<button type="button" class="sq-al-volver" data-volver aria-label="' + tr('Volver') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>';
  // una ficha pequeña: si no se ha visto, en sombra y sin nombre
  function cromo(id, k, nombre, { visto, nuevo, cara = '', extra = '', toca = true } = {}) {
    const dentro = `${dibujo(k, cara)}${visto ? extra : ''}<b>${visto ? tr(nombre) : '???'}</b>${visto && nuevo ? `<i>${tr('NUEVO')}</i>` : ''}`;
    return `<button type="button" class="sq-al-cromo${visto ? '' : ' sq-al-no'}"${visto && toca ? ` data-ficha="${id}"` : ''}>${dentro}</button>`;
  }
  const mania = (k, cara, texto, clase, con) => `<div class="sq-al-mania ${clase}"><div>${dibujo(k, cara)}${con ? dibujo(con, '', 'sq-al-con') : ''}</div><b>${tr(texto)}</b></div>`;
  function animal(id, { album, estrellas }) {
    const a = SQ.ALBUM_ANIMALES[id];
    const formas = a.formas.map(k => cromo(k, k, SQ.ALBUM_FORMAS[k], { visto: !!album.visto[k], toca: false })).join('');
    const fotos = SQ.albumFotos(estrellas, SQ.PUZLES, id).map(f => `<div>${f.piezas.map(k => dibujo(k, 'mimo')).join('')}<small>${tr('Puzle {n}', { n: f.n + 1 })}</small></div>`).join('');
    return `${volver}<h2>${tr(a.nombre)}</h2>${dibujo(a.pieza, 'mimo', 'sq-al-grande')}
      <div class="sq-al-manias">${mania(a.pieza, 'mimo', a.bien, 'sq-al-si', a.con)}${a.mal ? mania(a.pieza, 'enfado', a.mal, 'sq-al-mal') : ''}</div>
      ${formas ? `<h3>${tr('Sus formas y variantes')}</h3><div class="sq-al-g sq-al-g4">${formas}</div>` : ''}
      <h3>${tr('Tus fotos de 3 estrellas')}</h3>${fotos ? `<div class="sq-al-fotos">${fotos}</div>` : `<p>${tr('Aún no hay ninguna')}</p>`}`;
  }
  function truco(id) {
    const t = SQ.ALBUM_TRUCOS[id];
    const pasos = t.pasos.map(([k, cara, con, como, texto], i) => `<div class="sq-al-paso"><em>${i + 1}</em><div class="sq-al-esc sq-al-${como || 'quieto'}">${con ? dibujo(con, '', 'sq-al-con') : ''}${dibujo(k, cara, 'sq-al-actor')}<s></s></div><b>${tr(texto)}</b></div>`).join('');
    return `${volver}<h2>${tr(t.nombre)}</h2>${pasos}<button type="button" class="sq-al-boton" data-jugar="${id}">${tr('Jugar un puzle con esto')}</button>`;
  }
  return { cromo, animal, truco };
};

;
// Fans of Squish · adaptador · ÁLBUM (tarea 1086): la ventana con sus dos pestañas, las páginas, cobrar una y entrar en una ficha. Solo en la
// alfa (SQ.puertos.album).
'use strict';
SQ.creaAlbumUi = ({ retratos, pantalla, voz }) => {
  const { $, E } = SQ, ficha = SQ.creaAlbumFicha(retratos), cuerpo = $('libro-cuerpo');
  let tab = 'animales', abierta = '';

  function cromo(pagina, id) {
    const { visto, nuevo } = E.guarda.album, extra = { visto: !!visto[id], nuevo: !!nuevo[id] };
    if (pagina.tab === 'animales') return ficha.cromo(id, SQ.ALBUM_ANIMALES[id].pieza, SQ.ALBUM_ANIMALES[id].nombre, extra);
    const t = SQ.ALBUM_TRUCOS[id];
    return ficha.cromo(id, t.icono, t.nombre, { ...extra, cara: t.cara || '', extra: '<u></u>' + (t.giro ? '<q>&#8635;</q>' : '') });
  }
  function pagina(p) {
    const q = SQ.albumPagina(E.guarda.album, p);
    const premio = q.lista ? `<button type="button" class="sq-al-boton" data-cobra="${p.id}">${tr('Coger {n}', { n: p.premio })}</button>`
      : `<span class="sq-al-premio">${q.cobrada ? tr('Cogido') : `${p.premio}<i class="sq-mon"></i>`}</span>`;
    return `<section class="sq-al-pag"><header><h3>${tr(p.titulo)}</h3><span class="sq-al-barra"><s style="width:${100 * q.tengo / q.de}%"></s><em>${q.tengo}/${q.de}</em></span>${premio}</header>
      <div class="sq-al-g ${p.fichas.length > 6 ? 'sq-al-g4' : 'sq-al-g3'}">${p.fichas.map(id => cromo(p, id)).join('')}</div></section>`;
  }
  function pinta() {
    for (const b of $('libro-pestanas').children) b.classList.toggle('sq-si', b.dataset.tab === tab);
    cuerpo.innerHTML = !abierta ? SQ.ALBUM_PAGINAS.filter(p => p.tab === tab).map(pagina).join('')
      : tab === 'animales' ? ficha.animal(abierta, E.guarda) : ficha.truco(abierta);
    cuerpo.scrollTop = 0;
  }
  function cierra() {
    $('libro').hidden = $('libro-premio').hidden = true;
    $('album').classList.toggle('sq-premio', SQ.albumHayPremio(E.guarda.album));
    E.guarda.album.nuevo = {}; SQ.salva();   // lo visto en el álbum deja de ser nuevo
  }
  function abre() {
    // los dibujos del huerto llegan con el juego ya abierto
    if (!SQ.puertos.huerto.listo) { SQ.puertos.huerto.pide(abre); return; }
    abierta = ''; tab = 'animales';
    $('libro').hidden = false;
    pinta();
  }
  function cobra(id) {
    const p = SQ.ALBUM_PAGINAS.find(q => q.id === id), dado = SQ.albumCobra(E.guarda, id);
    if (!dado) return;
    SQ.salva();
    $('tengo').lastElementChild.textContent = E.guarda.monedas;
    $('libro-premio').innerHTML = `<div class="sq-al-fiesta"><b>${tr('¡Página completa!')}</b><span>${tr(p.titulo)}</span><img src="img/iconos/cofre.webp" alt=""><strong><i class="sq-mon"></i>+${dado}</strong><button type="button" class="sq-al-boton">${tr('¡Guay!')}</button></div>`;
    $('libro-premio').hidden = false;
    voz.campana(3);
    pinta();
  }
  function juega(truco) {
    const n = SQ.albumPuzleDe(SQ.PUZLES, truco, i => SQ.seAbre(i));
    if (n < 0) { pantalla.aviso(tr('Primero abre el huerto')); return; }
    cierra(); SQ.abre(n);
  }
  const HAZ = { tab: v => { tab = v; abierta = ''; pinta(); }, ficha: v => { abierta = v; pinta(); }, volver: () => { abierta = ''; pinta(); }, cobra, jugar: juega };
  $('libro').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.id === 'sq-cierra-libro') return;   // ese lo lleva botones.js
    voz.pop();
    if (b.closest('#sq-libro-premio')) { $('libro-premio').hidden = true; return; }
    const que = Object.keys(HAZ).find(k => k in b.dataset);
    if (que) HAZ[que](b.dataset[que]);
  });
  return { abre, cierra };
};

;
// Fans of Squish · adaptador · BOTONES: qué hace cada uno.
'use strict';
SQ.ponBotones = ({ voz, musica, pantalla, rankingUi, amigos, suena }) => {
  const { $, E } = SQ, pulsa = (id, haz) => $(id).addEventListener('click', () => { suena(); voz.pop(); haz(); });
  const precio = () => pantalla.precio(E);
  function pista(como) {
    const puede = SQ.ofrecePista(), puesta = SQ.compraPista(como);
    if (puesta && como === 'anuncio') pantalla.aviso(tr('Aquí saldría un anuncio'));
    if (puede && !puesta) pantalla.aviso(tr('Así ya no se puede. ¡Dale a Repetir!'));   // gastó el tirón en otra zanahoria
    pantalla.cierraPista(); precio();
  }
  const QUE = {
    // el inicio
    jugar: () => (E.guarda.estrellas.every(q => q) ? pantalla.lista(E.guarda, 1) : SQ.abre(SQ.tocaAhora(E.guarda.estrellas, SQ.abierta))),
    cocina: () => pantalla.lista(E.guarda), cierra: () => { $('lista').hidden = true; },
    huerto: () => (SQ.abierta(1) ? pantalla.lista(E.guarda, 1) : pantalla.puerta(1, E.guarda.estrellas)),
    'cierra-puerta': () => { $('puerta').hidden = true; }, 'por-estrellas': () => SQ.abre(SQ.tocaEn(0, E.guarda.estrellas)),
    // la tienda y el pase, de momento solo en la alfa
    tienda: () => (SQ.puertos.dinero ? SQ.puertos.tiendaUi.abre() : pantalla.aviso(tr('La tienda de JunkCoon llega más adelante'))),
    pase: () => (SQ.puertos.dinero ? SQ.puertos.tiendaUi.pase() : pantalla.aviso(tr('El pase llega más adelante'))),
    podio: () => rankingUi.abre('hoy'), podio2: () => rankingUi.abre(E.reto && E.reto.huerto ? 'huerto' : 'cocina'), 'cierra-ranking': rankingUi.cierra,
    album: () => SQ.puertos.albumUi.abre(), 'cierra-libro': () => SQ.puertos.albumUi.cierra(),   // solo en la alfa (tarea 1086)
    // un Reto por habitación: con el huerto abierto se elige
    retar: () => (SQ.abierta(1) ? pantalla.retos(E.guarda) : SQ.abreReto()), denuevo: () => SQ.abreReto(E.reto.huerto), salir: SQ.alInicio,
    'reto-cocina': () => SQ.abreReto(), 'reto-huerto': () => SQ.abreReto(true), 'cierra-retos': () => { $('retos').hidden = true; },
    // retar a un amigo
    'reta-amigo': () => amigos.manda(E.fin.mia), acepta: amigos.acepta, 'cierra-desafio': amigos.cierra,
    // jugando
    volver() { if (!E.lio) SQ.alInicio(); },
    rep: SQ.repite,
    pis() {
      const q = SQ.ofrecePista();
      if (!q) { if (E.reto && E.pistas >= AJUSTES.reglas.pistas.length) pantalla.aviso(tr('¡Ya no quedan pistas aquí!')); return; }
      if (q.paga && q.anuncio) pantalla.eligePista(q); else if (q.paga) pista('monedas'); else if (q.anuncio) pista('anuncio');
      else pantalla.aviso(tr('En el reto, sin monedas no hay pista'));
    },
    'con-monedas': () => pista('monedas'), 'con-anuncio': () => pista('anuncio'), 'cierra-elige': pantalla.cierraPista,
    // al ganar
    sigue: SQ.sigue, sigue2: () => SQ.siguiente(E.n), otra: () => (E.n === -2 ? SQ.abreHoy() : SQ.abre(E.n)), 'a-casa': () => SQ.trasDescansar(() => SQ.trasVender(SQ.alInicio)),
    'a-lista'() { const cual = SQ.habitacionDe(E.n); SQ.trasDescansar(() => SQ.trasVender(() => { SQ.alInicio(); pantalla.lista(E.guarda, cual); })); },
    // el puzle de hoy y la trastada
    hoy: SQ.abreHoy,
    trastada() { if (!SQ.abreTrastada()) pantalla.aviso(tr('Hoy ya está recogido. ¡Mañana habrá otra!')); },
    doble() {
      if (!SQ.dobla()) return;
      pantalla.doblado(E.fin.pago * 2, E.guarda.monedas); voz.campana(3); pantalla.aviso(tr('Aquí saldría un anuncio'));
    },
  };
  for (const [id, haz] of Object.entries(QUE)) pulsa(id, haz);
  $('puz').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { suena(); voz.pop(); SQ.abre(+b.dataset.i); } });
  for (const b of document.querySelectorAll('.sq-musica')) b.addEventListener('click', () => {
    suena();
    E.guarda.musica = !E.guarda.musica;
    musica.suena(E.guarda.musica); pantalla.musica(E.guarda.musica);
    SQ.salva();
  });
  musica.suena(E.guarda.musica); pantalla.musica(E.guarda.musica); precio();
};

;
// Fans of Squish · adaptador · DEDO: del toque en la pantalla a casillas del juego (aplicacion/coger.js).
'use strict';
SQ.ponDedo = (caja, aire, suena) => {
  const pos = e => { const r = caja.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SQ.W * SQ.E.z + SQ.E.x0, (e.clientY - r.top) / r.width * SQ.W * SQ.E.z]; };
  const esElSuyo = e => SQ.E.suj && e.pointerId === SQ.E.suj.id;
  aire.addEventListener('pointerdown', e => {
    e.preventDefault(); suena();
    if (SQ.E.tun) { if (SQ.E.tun.t > 0.3) SQ.salTunel(); return; }   // el túnel se salta con un toque
    if (SQ.E.escena === 'fiesta' && SQ.puertos.escena.estrellas.toca(...pos(e))) { SQ.puertos.voz.pop(); return; }
    if (!SQ.coge(...pos(e), e.pointerId)) return;
    try { aire.setPointerCapture(e.pointerId); } catch (fallo) { console.warn('Squish: el dedo ya se había levantado', fallo); SQ.suelta(); }
  });
  aire.addEventListener('pointermove', e => { if (esElSuyo(e)) SQ.arrastra(...pos(e)); });
  for (const fin of ['pointerup', 'pointercancel']) aire.addEventListener(fin, e => { if (esElSuyo(e)) SQ.suelta(); });
  caja.addEventListener('contextmenu', e => e.preventDefault());
};

;
// Fans of Squish · adaptador · LIENZO: el tamaño de la pantalla, lo que se pinta en cada cuadro (suelo, 3D y lo de encima) y el bucle.
'use strict';
SQ.creaLienzo = ({ escena, fondos, retratos, madriguera }) => {
  const { $, E, W, H, dibujo } = SQ, cs = $('suelo').getContext('2d'), ca = $('aire').getContext('2d');
  const luces = {};   // a oscuras: lo que alumbra ahora cada uno
  const JUSTO = 11.2;   // con menos casillas de alto, los que esperan no caben: el tablero encoge y el suelo llena los lados
  let casilla = 60, lado = 0, medido = H, dpr = 1, enCasa = false, cargando = true;
  const nitidez = { casa: 2.2, tablero: 2.2 };   // cada uno la suya: que el inicio vaya justo no deja borrosos los puzles
  // en el inicio, el 3D mira solo a la cocina; en lo demás, al tablero entero
  function enfoca() {
    if (enCasa) madriguera.mide(casilla, Math.min(dpr, nitidez.casa)); else escena.mide(Math.round(W * casilla), Math.round(H * casilla), Math.min(dpr, nitidez.tablero));
  }
  function mide() {
    // en un móvil no quedan franjas a los lados: el inicio se recorre con el dedo; al tablero se le recorta el suelo de abajo o, si hay muchos
    // animales esperando (SQ.altoPara), se queda más pequeño y el suelo llena los lados
    const movil = innerWidth < innerHeight * 0.75;
    E.cabe = movil ? SQ.entre(innerHeight * W / innerWidth, JUSTO, H) : H;
    E.alto = medido = E.base ? SQ.altoPara(E.base, E.cabe) : E.cabe;
    casilla = enCasa && movil ? innerWidth / W : Math.min(innerWidth / W, innerHeight / E.alto); dpr = Math.min(devicePixelRatio || 1, 2.6);
    const ancho = W * casilla, alto = movil ? innerHeight : Math.min(H * casilla, innerHeight), entero = Math.max(H * casilla, alto), caja = $('caja');
    caja.style.width = ancho + 'px'; caja.style.height = alto + 'px'; caja.style.setProperty('--u', casilla + 'px'); caja.style.setProperty('--sube', Math.max(0, H - alto / casilla));
    enfoca();
    lado = movil ? (innerWidth - ancho) / 2 : 0;
    for (const c of [$('suelo'), $('aire')]) {
      c.width = Math.round((ancho + lado * 2) * dpr); c.height = Math.round(entero * dpr);
      Object.assign(c.style, { left: -lado + 'px', width: ancho + lado * 2 + 'px', height: entero + 'px' });
    }
    $('gl').style.height = H * casilla + 'px';
  }
  function bocadillo(a) {
    if (a.boca <= 0.02) return;
    const [cx, cy] = a.b.donde(), izq = cx > 3.4, fiesta = E.escena === 'fiesta', lejos = fiesta ? 1.6 : 1.35;
    dibujo.bocadillo(ca, SQ.entre(cx + (izq ? -lejos : lejos), E.x0 + 0.95, E.x1 - 0.95), fiesta ? Math.max(2.45, cy - 0.2) : Math.max(1, cy - 1.15), a.boca * 1.05, a.dice, retratos, izq);
  }
  // la mano enseña un movimiento bueno, sin texto: al empezar el primer puzle y, en los cuatro primeros, si te quedas parado
  const tocaGuia = () => E.escena === 'juego' && !E.suj && !E.reto && SQ.libre() && ((E.n === 0 && !E.mano.visto && E.mano.t > 0.7) || (E.n >= 0 && E.n < 4 && E.mano.quieto > 8));
  function guia() {
    const { mano } = E, puestos = SQ.puestos(), sello = JSON.stringify(puestos);
    if (mano.sello !== sello) { mano.sello = sello; mano.q = SQ.pista(E.puzle, puestos); }
    if (!mano.q) return;
    const a = E.A.find(b => b.k === mano.q.k), d = SQ.sitio(a, mano.q.sitio), t = (mano.t % 2.6) / 2.6;
    const k = t < 0.25 ? 0 : t > 0.78 ? 1 : (1 - Math.cos((t - 0.25) / 0.53 * Math.PI)) / 2;
    ca.globalAlpha = Math.min(1, t / 0.08, (1 - t) / 0.08);
    dibujo.mano(ca, SQ.mezcla(a.x, d[0], k) + (0.55 - a.w / 2) * a.talla, SQ.mezcla(a.y, d[1], k) + (a.h / 2 - 0.15) * a.talla, t > 0.16 && t < 0.84);
    ca.globalAlpha = 1;
    if (k > 0.75) for (const [r, c] of SQ.celdas(a.k, mano.q.sitio)) escena.enciende(r, c, 0.7);
  }
  // en el huerto: un toque para girar, o un tirón a la zanahoria
  function senala({ a, brote }) {
    const t = (E.mano.t % 1.5) / 1.5, [x, y] = brote ? [E.OX + brote[1] + 0.5, E.OY + brote[0] + 0.45 - (t > 0.45 ? Math.min(1, (t - 0.45) * 4) * 0.6 : 0)] : [a.x, a.y];
    ca.globalAlpha = Math.min(1, t / 0.1, (1 - t) / 0.1);
    dibujo.mano(ca, x + 0.1, y + (brote ? 0.1 : 0.35), brote ? t > 0.3 : t > 0.35 && t < 0.6);
    ca.globalAlpha = 1;
  }
  // el suelo de detrás: la habitación o, durante el viaje, el túnel
  function fondo() {
    const u = E.tun && E.tun.fase ? E.tun : null, sobra = lado / casilla, alto = Math.max(H, innerHeight / casilla);
    if (!u) { cs.drawImage(E.huerto ? fondos.huerto : fondos.cocina, -sobra, 0, W + sobra * 2, alto); return; }
    cs.fillStyle = u.espiral ? '#1c0a06' : '#4a2416'; cs.fillRect(-sobra, 0, W + sobra * 2, alto);
    if (!u.espiral) dibujo.tunel(cs, W, H, u.y, u.tapon);
  }
  // la mano que enseña: la de cada cosa nueva o la guía del principio
  function mano() {
    const aqui = SQ.senala();
    if (aqui) senala(aqui); else if (tocaGuia()) guia();
  }
  // lo que tapa la pantalla al cambiar de puzle
  function telon(bombilla) {
    const { tun: u } = E, espiral = !!u && u.espiral;
    if (espiral && u.fase) dibujo.espiral(ca, u, E.topo, bombilla);
    dibujo.iris(ca, espiral ? u.iris : E.iris, W, H);
  }
  function pinta(dt) {
    if (E.escena === 'foto') return;
    if (enCasa !== (E.escena === 'inicio')) { enCasa = !enCasa; cuadros = suma = 0; mide(); if (enCasa) { madriguera.entra(); escena.pintaHuerto(E, dt); } }   // el topo no sale en el inicio
    if (E.alto !== medido) mide();   // otro puzle, con más o menos animales esperando
    SQ.reencuadra();
    if (enCasa) { escena.aleja(1); madriguera.pinta(E, dt); return; }
    const e = casilla * dpr;
    cs.setTransform(e, 0, 0, e, lado * dpr, 0);
    fondo();
    for (const a of E.A) a.pintaCara();
    escena.aleja(E.z);
    const bombilla = escena.pintaHuerto(E, dt);
    escena.estrellas.pinta(dt, E.tau, E.z, 1.85);
    escena.pinta();
    ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, $('aire').width, $('aire').height); ca.setTransform(e / E.z, 0, 0, e / E.z, -E.x0 * e / E.z + lado * dpr, 0);
    if (E.puzle.oscuro && !E.tun) dibujo.oscuro(ca, E, luces);
    escena.tierra.pinta(ca, dt);
    for (const a of E.A) dibujo.sobreUno(ca, a, E.tau);
    dibujo.vuelan(ca, E); E.A.forEach(bocadillo);
    if (E.escena === 'fiesta') { ca.setTransform(e, 0, 0, e, lado * dpr, 0); dibujo.confeti(ca, E.papel, dt, H); }
    mano();
    ca.setTransform(e, 0, 0, e, lado * dpr, 0);
    telon(bombilla);
  }
  // si el móvil va justo, baja un poco la nitidez del 3D en vez de ir a tirones
  let cuadros = 0, suma = 0, antes = performance.now();
  function afloja(ms) {
    const cual = enCasa ? 'casa' : 'tablero';
    if (ms > 200 || (enCasa && cargando)) return;   // mientras llegan las posturas va a tirones por eso, no por el móvil
    suma += ms;
    if (++cuadros < 90) return;
    const media = suma / cuadros;
    cuadros = suma = 0;
    if (media <= 23 || nitidez[cual] <= 1.1) return;
    nitidez[cual] = Math.max(1.1, Math.min(nitidez[cual], dpr) * 0.8);
    enfoca();
  }
  function bucle(ahora) {
    const dt = Math.min(0.04, (ahora - antes) / 1000);
    afloja(ahora - antes);
    antes = ahora;
    if (dt > 0) { SQ.mueve(dt); pinta(dt); }
    requestAnimationFrame(bucle);
  }
  addEventListener('resize', mide);
  mide();
  return { pinta, cargado() { cargando = false; }, arranca: () => requestAnimationFrame(bucle) };
};

;
// Fans of Squish · adaptador · inicio · VIVOS: pinta a los animales de la cocina en su lienzo, encima del dibujo de la casa. El 3D es el mismo
// del tablero: mientras se está en el inicio mira solo a la cocina, y aquí se copia lo que ve.
'use strict';
SQ.creaVivos = (escena, lienzo) => {
  const g = lienzo.getContext('2d'), [x, y, w, h] = SQ.ventanaCasa();
  // `casilla`, en píxeles de pantalla
  function mide(casilla, nitidez) {
    const [, , ancho, alto] = SQ.INICIO.ventana;
    lienzo.width = Math.round(ancho * casilla * nitidez); lienzo.height = Math.round(alto * casilla * nitidez);
    escena.enfoca([x, y, w, h], lienzo.width, lienzo.height);
  }
  const seVe = () => { const r = lienzo.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  function pinta(E) {
    if (!seVe()) return;
    const e = lienzo.width / w;
    for (const a of E.A) a.pintaCara();
    escena.pinta();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height);
    g.drawImage(escena.lienzo, 0, 0, lienzo.width, lienzo.height);
    g.setTransform(e, 0, 0, e, -x * e, -y * e);
    for (const a of E.A) SQ.dibujo.sobreUno(g, a, E.tau);
    SQ.dibujo.vuelan(g, E);
  }
  // del dedo a casillas del mundo
  const donde = ev => { const r = lienzo.getBoundingClientRect(); return [x + (ev.clientX - r.left) / r.width * w, y + (ev.clientY - r.top) / r.height * h]; };
  return { mide, pinta, donde };
};

;
// Fans of Squish · adaptador · inicio · TÍTULO: las letras sueltas del logo, con el movimiento de dominio/gelatina.js, y la cabeza de
// CrazyBunny haciendo de punto de la i. `fotos`: las imágenes ya cargadas, por su nombre; así la caída se ve entera.
'use strict';
SQ.creaTitulo = (caja, voz, fotos) => {
  const { letras, lema, cabeza } = SQ.INICIO, { azar } = SQ.puertos;
  function pieza({ img, x, y, w }, clase) {
    const i = fotos[img];
    Object.assign(i, { alt: '', className: clase, draggable: false });
    Object.assign(i.style, { left: x + '%', top: y + '%', width: w + '%' });
    caja.append(i);
    return i;
  }
  const deLema = pieza(lema, 'sq-lema'), piezas = letras.map(l => pieza(l, 'sq-letra')), abre = pieza(cabeza, 'sq-cabeza'), cierra = pieza({ ...cabeza, img: cabeza.cierra }, 'sq-cabeza');
  piezas.forEach((p, i) => { p.dataset.letra = i; }); abre.dataset.letra = cierra.dataset.letra = cabeza.sobre;
  let L = SQ.creaGelatina(letras.length), falta = 4, parpadeo = 2, ancho = 0;
  const pon = (q, x, y, g, a) => { q.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${g.toFixed(4)}rad) scale(${(1 + a * 0.55).toFixed(4)},${(1 - a).toFixed(4)})`; };
  function pinta(tau) {
    L.forEach((q, i) => { const alto = letras[i].alto * ancho; pon(piezas[i], q.x * alto, q.y * alto, q.g, q.a); });
    const s = L[cabeza.sobre], alto = letras[cabeza.sobre].alto * ancho;
    for (const c of [abre, cierra]) pon(c, s.x * alto - s.g * alto * 0.8, (s.y * 1.12 + s.a) * alto, s.g * 1.5 + Math.sin(tau * 1.3) * 0.035, s.a * 0.6);
    abre.style.opacity = parpadeo > 0 ? 1 : 0; cierra.style.opacity = parpadeo > 0 ? 0 : 1;
    pon(deLema, 0, Math.sin(tau * 1.2) * ancho * 0.006, Math.sin(tau * 0.9) * 0.012, 0);
  }
  return {
    entra() { L = SQ.creaGelatina(letras.length); falta = 4; },
    mueve(tau, dt) {
      ancho = ancho || caja.clientWidth;
      const n = Math.max(1, Math.round(dt * 120));   // pasos pequeños: el muelle no se dispara aunque el móvil vaya lento
      for (let i = 0; i < n; i++) SQ.pasaGelatina(L, tau, dt / n);
      if ((falta -= dt) <= 0) { SQ.sorprende(L, azar); falta = 3 + azar() * 3.5; }
      if ((parpadeo -= dt) < -0.13) parpadeo = 1.6 + azar() * 3;
      pinta(tau);
    },
    mide() { ancho = 0; },
    toca(i, lado) { SQ.aprieta(L, i, lado); parpadeo = i === cabeza.sobre ? 0 : parpadeo; falta = Math.max(falta, 2); voz.chof(); },
  };
};

;
// Fans of Squish · adaptador · inicio · MADRIGUERA: junta lo que se mueve en la pantalla de inicio: los animales (vivos.js), el título
// (titulo.js) y la casa: humo de la olla, farolillos y los ojos de la copa del árbol y de las habitaciones a oscuras, que miran al dedo y parpadean.
'use strict';
// un farolillo de papel encendido, colgado de su cuerda
SQ.FAROL = `<svg viewBox="0 0 60 116" aria-hidden="true"><defs><radialGradient id="sq-luz" cx=".42" cy=".4" r=".65"><stop offset="0" stop-color="#fffbd6"/><stop offset=".45" stop-color="#ffdf55"/><stop offset="1" stop-color="#ff9a26"/></radialGradient></defs>
<path d="M30 0v54" stroke="#5a2a18" stroke-width="4"/><g stroke="#35121a" stroke-width="3" stroke-linejoin="round"><ellipse cx="30" cy="79" rx="26" ry="22" fill="url(#sq-luz)"/><rect x="19" y="52" width="22" height="8" rx="3" fill="#ff5a4d"/><rect x="19" y="97" width="22" height="8" rx="3" fill="#ff5a4d"/></g>
<path d="M30 60v37M17 63q-8 16 0 32M43 63q8 16 0 32" fill="none" stroke="#e8801c" stroke-width="2.200" stroke-linecap="round"/><path d="M30 106v9" stroke="#ff5a4d" stroke-width="4" stroke-linecap="round"/></svg>`;
SQ.creaMadriguera = ({ escena, voz, suena, letras }) => {
  const { $, INICIO } = SQ, casa = $('casa'), { azar } = SQ.puertos;
  const u = n => `calc(var(--u) * ${n})`;
  const cosa = (clase, { x, y, w }, dentro = '') => {
    const q = document.createElement('div');
    q.className = clase; q.innerHTML = dentro; q.style.left = u(x); q.style.top = u(y);
    if (w) q.style.width = u(w);
    casa.insertBefore(q, $('vivos'));
    return q;
  };
  cosa('sq-humo', INICIO.humo, '<i></i><i></i><i></i><i></i>');
  INICIO.faroles.forEach(q => cosa('sq-farol', q, SQ.FAROL));
  const ojos = INICIO.ojos.map(q => { const d = cosa('sq-ojos' + (q.sala ? ' sq-ojos-' + q.sala : ''), q, '<i><b></b></i><i><b></b></i>'); d.style.setProperty('--c', q.color); return { d, x: q.x, y: q.y, parp: 1 + azar() * 4, mira: 0 }; });
  const vivos = SQ.creaVivos(escena, $('vivos')), titulo = SQ.creaTitulo($('logo'), voz, letras);
  let casilla = 60, dedo = null, tocado = false;

  const enCasa = e => { const r = casa.getBoundingClientRect(); return [(e.clientX - r.left) / casilla, (e.clientY - r.top) / casilla]; };
  function miran(o, dt) {
    if ((o.parp -= dt) < 0) { o.parp = 1.5 + azar() * 4.5; o.d.classList.add('sq-cierra-ojos'); setTimeout(() => o.d.classList.remove('sq-cierra-ojos'), 140 + azar() * 160); }
    if ((o.mira -= dt) > 0) return;
    o.mira = dedo ? 0.08 : 0.8 + azar() * 1.8;
    const [dx, dy] = dedo ? [dedo[0] - o.x, dedo[1] - o.y] : [azar() - 0.5, azar() - 0.5], l = Math.hypot(dx, dy) || 1;
    o.d.style.setProperty('--mx', (dx / l).toFixed(2)); o.d.style.setProperty('--my', (dy / l).toFixed(2));
  }
  // al tocar una habitación a oscuras, los ojos se esconden un momento
  const seEsconden = ([x, y]) => {
    const o = ojos.find(q => Math.hypot(q.x - x, q.y - y) < 0.6);
    if (!o) return;
    o.d.classList.add('sq-escondidos'); voz.pop();
    setTimeout(() => o.d.classList.remove('sq-escondidos'), 1100);
  };
  casa.addEventListener('pointerdown', e => {
    dedo = enCasa(e); tocado = false; suena();
    const letra = e.target.dataset.letra;
    if (letra !== undefined) { const r = e.target.getBoundingClientRect(); titulo.toca(+letra, e.clientX < r.left + r.width / 2 ? 1 : -1); return; }
    tocado = SQ.tocaCasa(...vivos.donde(e), e.pointerId);
    if (!tocado) seEsconden(dedo);
  });
  casa.addEventListener('pointermove', e => { if (!dedo) return; dedo = enCasa(e); const s = SQ.E.suj; if (s && s.id === e.pointerId) SQ.rozaCasa(...vivos.donde(e)); });
  // al deslizar la casa, el navegador se queda el dedo y avisa con pointercancel
  for (const fin of ['pointerup', 'pointercancel']) addEventListener(fin, () => { dedo = null; if (SQ.E.escena === 'inicio') SQ.dejaCasa(); });
  casa.addEventListener('click', e => { if (tocado) { e.stopPropagation(); tocado = false; } }, true);   // si era un animal, no se abre la cocina

  return {
    mide(c, nitidez) { casilla = c; vivos.mide(c, nitidez); titulo.mide(); },
    entra: titulo.entra,
    pinta(E, dt) { titulo.mueve(E.tau, dt); for (const o of ojos) miran(o, dt); vivos.pinta(E); },
  };
};

;
// Fans of Squish · PRINCIPAL: la composición. Trae los modelos y los dibujos, une las piezas y enseña el inicio. Es el único archivo que las
// conoce todas. Prototipo abierto a todos (tarea 1071).
'use strict';
// lo guardado se lee nada más cargar, antes de cualquier espera: core lee SAVE para subirlo a la cuenta (core/js/sistema/ligero.js)
SQ.puertos.almacen = SQ.creaAlmacenLocal(AJUSTES.guardado, () => localStorage, (progreso, nuevo) => {
  window.SAVE = progreso;
  if (nuevo) CUENTA.cambio();
});
SQ.E.guarda = SQ.puertos.almacen.lee();
// para que no empache (tarea 1066): cambia algunos puzles por otros fáciles tras los rojos
SQ.PUZLES = SQ.congela(SQ.PUZLES.map((l, i) => SQ.FACILES[i] || l));
if (NUCLEO.alfa || NUCLEO.desarrollo) SQ.PUZLES = SQ.congela(SQ.PUZLES.map((l, i) => SQ.FACILES_PRUEBAS[i] || l));

(() => {
  const imagen = nombre => new Promise((bien, mal) => {
    const i = new Image();
    i.onload = () => bien(i); i.onerror = () => mal(new Error('no carga ' + nombre));
    i.src = NUCLEO.ruta('./img/' + nombre);
  });
  const cede = ms => new Promise(r => setTimeout(r, ms));
  const todos = Object.keys(SQ.ANIMALES), nombres = todos.filter(k => !SQ.ANIMALES[k].huerto);

  async function trae(escena, pantalla) {
    const modelos = [...new Set([...nombres.map(k => SQ.ANIMALES[k].modelo || k), ...SQ.TRASTOS])];
    let listos = 0;
    const titulo = [...SQ.INICIO.letras, SQ.INICIO.lema, SQ.INICIO.cabeza].flatMap(q => [q.img, q.cierra]).filter(Boolean);
    const [fondo, caras, ...fotos] = await Promise.all([imagen('suelo.webp'), imagen('caras.webp'), ...titulo.map(n => imagen(`inicio/${n}.webp`)), document.fonts.load('700 20px Fredoka'), ...modelos.map(async k => { await escena.modelos.carga(k); pantalla.carga(8 + ++listos / modelos.length * 52); })]);
    for (const k of nombres) { await cede(0); SQ.E.todos.push(new SQ.Animal(k, { escena, caras })); pantalla.carga(60 + SQ.E.todos.length / nombres.length * 40); }
    return { fondo, caras, letras: Object.fromEntries(titulo.map((n, i) => [n, fotos[i]])) };
  }
  function retrataAnimales(escena, R, cuales) {
    for (const a of cuales) {
      const w = a.w + 0.5, h = a.h + 0.75;
      a.b.prenda('');   // los bocadillos salen sin el traje de la tienda
      a.x = 3; a.y = 5; a.b.pon(3, 5, 0); a.mira = [0, 0]; a.pintaCara();
      a.b.huesos({ dt: 0.4, tau: 0, alza: 0, mira: [0, 0], mimo: 0, lado: 0, vx: 0, vy: 0, cx: 3, cy: 5, fase: 0 });
      R[a.k] = escena.retrato([a.b.g], [3 - w / 2, 5 - h / 2 - 0.17, w, h], 220);
      a.b.ve(false); a.ponTraje();
    }
    return R;
  }
  // el retrato de cada animal y el de la zanahoria, para los bocadillos
  function retrata(escena) {
    const R = retrataAnimales(escena, {}, SQ.E.todos), z = escena.trasto('zana');
    z.position.set(3, 0, 5); z.rotation.y = -0.3;
    R.zana = escena.retrato([z], [2.45, 4.38, 1.1, 1.2], 220);
    z.visible = false;
    return R;
  }
  // las otras posturas llegan con el juego ya abierto; si no cargan, se juega con las de siempre
  async function traePosturas(escena) {
    for (const a of SQ.E.todos) for (const m of SQ.ANIMALES[a.k].gestos || []) {
      try { await escena.modelos.carga(m); } catch (e) { console.warn('Squish: no llega una postura; sale la de siempre', e); continue; }
      await cede(60);
      if (!a.cuerpos[m]) a.prepara(m).ve(false);
    }
  }
  // el huerto: sus animales, sus trastos y el topo
  async function traeHuerto(escena, caras, fondos, retratos) {
    const suyos = todos.filter(k => SQ.ANIMALES[k].huerto), modelos = [...new Set([...suyos.map(k => SQ.ANIMALES[k].modelo || k), ...SQ.DEL_HUERTO])];
    const [fondo, topo] = await Promise.all([imagen('suelo-huerto.webp'), imagen('topo.webp'), ...modelos.map(k => escena.modelos.carga(k))]);
    const nuevos = [];
    for (const k of suyos) { await cede(0); const a = new SQ.Animal(k, { escena, caras }); a.b.ve(false); nuevos.push(a); }   // que no se vean mientras llegan los demás
    retrataAnimales(escena, retratos, nuevos);
    fondos.huerto = fondo; escena.abreHuerto(topo); SQ.E.todos.push(...nuevos);
  }
  // si se pide un puzle del huerto antes de que llegue, se abre en cuanto esté; si falla, se vuelve a intentar al pedir otro
  function puertoHuerto(trae, pantalla) {
    const q = { listo: false, espera: null, viene: null };
    const falla = e => { console.warn('Squish: no llega el huerto', e); q.viene = null; if (q.espera !== null) pantalla.aviso(tr('Ahora no hay conexión. Prueba luego.')); q.espera = null; };
    q.trae = () => { q.viene = q.viene || trae().then(() => { q.listo = true; const sigue = q.espera; q.espera = null; if (sigue && SQ.E.escena === 'inicio') sigue(); }).catch(falla); return q.viene; };
    q.pide = sigue => { q.espera = sigue; pantalla.aviso(tr('Un momento...')); q.trae(); };
    return q;
  }
  // en la alfa se entra al huerto sin juntar las estrellas y salen los rankings nuevos y la liga (tarea 1068)
  const enPruebas = NUCLEO.alfa || NUCLEO.desarrollo;   // también la tienda, el pase y los anuncios de mentira (tarea 1070)
  const AVISOS = { sin_gzip: () => tr('Tu navegador es antiguo. Prueba con otro.'), sin_3d: () => tr('Tu navegador no puede enseñar gráficos 3D. Prueba con otro.') };

  async function monta(pantalla) {
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('sin_3d');
    const { $, E } = SQ, escena = SQ.creaEscena($('gl'), k => NUCLEO.ruta(`./modelos/${k}.bin`)), voz = SQ.creaVoz(), musica = SQ.creaMusica((sala, i) => NUCLEO.ruta(`./audio/${sala === 'huerto' ? 'huerto' : 'pista'}${i}.mp3`));
    const ranking = SQ.creaRanking(CUENTA, () => E.guarda), suena = () => { voz.arranca(); musica.arranca(voz.ctx()); };
    Object.assign(SQ.puertos, { escena, voz, musica, pantalla, ranking, azar: () => Math.random(), ahora: () => performance.now(), todoAbierto: enPruebas, huerto: null, descanso: true, porTramos: enPruebas, amigos: true, liga: enPruebas, dinero: enPruebas, album: enPruebas, hora: () => Date.now() });
    pantalla.foto = SQ.creaFoto(escena, voz);
    const { fondo, caras, letras } = await trae(escena, pantalla), retratos = retrata(escena), fondos = { cocina: fondo };
    SQ.puertos.huerto = puertoHuerto(() => traeHuerto(escena, caras, fondos, retratos), pantalla);
    const lienzo = SQ.creaLienzo({ escena, fondos, retratos, madriguera: SQ.creaMadriguera({ escena, voz, suena, letras }) });
    SQ.puertos.descansoUi = SQ.creaDescansoUi({ voz, retratos, escena });
    document.addEventListener('visibilitychange', () => { if (document.hidden) SQ.guardaReloj(); else if (E.escena === 'inicio') SQ.despierta(); });
    addEventListener('pagehide', SQ.guardaReloj);
    SQ.ponDedo($('caja'), $('aire'), suena);
    if (SQ.puertos.album) {
      SQ.albumDeAntes(E.guarda.album, E.guarda.estrellas, SQ.PUZLES);
      SQ.puertos.albumUi = SQ.creaAlbumUi({ retratos: SQ.creaAlbumRetratos(escena, retratos), pantalla, voz });
    }
    const rankingUi = SQ.creaRankingUi(ranking, () => E.guarda, SQ.salva);
    if (SQ.puertos.dinero) SQ.puertos.tiendaUi = SQ.creaTiendaUi({ escena, pantalla, voz, suena });
    const amigos = SQ.puertos.retoAmigo = SQ.creaRetoAmigoUi({ pantalla, rankingUi, lista: AMIGOS.crea({ cuenta: CUENTA, juego: AJUSTES.id }), ranking });
    SQ.ponBotones({ voz, musica, pantalla, suena, amigos, rankingUi });
    document.addEventListener('visibilitychange', () => { const c = voz.ctx(); if (c) { if (document.hidden) c.suspend(); else c.resume(); } });
    window.enPartida = () => E.escena !== 'inicio';   // core pregunta con este nombre si se está jugando
    $('carga').remove();
    SQ.alInicio();
    amigos.recibe();
    lienzo.arranca();
    const posturas = traePosturas(escena).then(() => SQ.puertos.huerto && SQ.puertos.huerto.trae()).then(lienzo.cargado);
    if (NUCLEO.desarrollo) SQ.dev = { posturas, avanza(dt, veces = 1) { for (let i = 0; i < veces; i++) SQ.mueve(dt); lienzo.pinta(dt); } };   // solo en local: para las pruebas
  }
  (async () => {
    const pantalla = SQ.creaPantalla();
    pantalla.carga(4);
    NUCLEO.listo();   // la splash de core espera a esto para irse: desde aquí se ve la carga del juego
    try { await monta(pantalla); } catch (e) {
      console.error(e);
      pantalla.carga(0, (AVISOS[e.message] || (() => tr('No se ha podido abrir. Recarga la página.')))());
    }
  })();
})();
