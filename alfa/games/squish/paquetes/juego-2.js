// Fans Of · paquete games/squish/paquetes/juego-2.js (construir, ADR 276): 27 archivos; la tabla de líneas va en games/squish/paquetes/juego-2.js.lineas.json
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
  const { W, H } = SQ, ALTO = 26, TINTA = '#35121a';
  const ren = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' });
  ren.setClearColor(0, 0); ren.toneMapping = THREE.NoToneMapping;
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(2 * Math.atan(H / 2 / ALTO) * 180 / Math.PI, W / H, 1, 60);
  cam.up.set(0, 0, -1); cam.position.set(W / 2, ALTO, H / 2); cam.lookAt(W / 2, 0, H / 2);

  function luces() {
    const sol = new THREE.DirectionalLight('#fff0d2', 2.15), rosa = new THREE.DirectionalLight('#ffc9d8', 0.55);
    sc.add(new THREE.HemisphereLight('#fff8f2', '#f0a58c', 1.15));
    sol.position.set(W / 2 - 4.2, 9, H / 2 - 4.6); sol.target.position.set(W / 2, 0, H / 2); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 2048); Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 8.5, bottom: -8.5, near: 1, far: 26 });
    sol.shadow.bias = -0.0015; sol.shadow.normalBias = 0.03; sol.shadow.radius = 4;
    rosa.position.set(W / 2 + 5, 4, H / 2 + 6); rosa.target = sol.target;
    sc.add(sol, sol.target, rosa);
  }
  function suelo() {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.5, H * 1.2), new THREE.ShadowMaterial({ color: '#4a1c0a', opacity: 0.34 }));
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
    tiembla(k) { cam.position.x = W / 2 + (Math.random() - 0.5) * k; cam.position.z = H / 2 + (Math.random() - 0.5) * k; },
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
    const k = 1 - tp, sube = Math.sin(tp * Math.PI) * 0.25, h0 = cu.hu[0], h1 = cu.hu[e.pi], gira = h0.rotation.y - h1.rotation.y;
    const q = new THREE.Vector3(e.o[0] + e.pa[0] - cu.r0[0], 0, e.o[2] + e.pa[2] - cu.r0[2]).applyEuler(h0.rotation).add(h0.position).sub(h1.position).applyEuler(new THREE.Euler(0, -h1.rotation.y, 0));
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
    this.w = w; this.h = h; this.J = modelo.j; this.n = modelo.j.length - 1;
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
// Fans of Squish · adaptador · TABLERO: la alfombra, las casillas que se encienden, los trastos, los charcos y el agujero del túnel.
'use strict';
SQ.creaTablero = (taller, modelos) => {
  const { sc } = taller, casillas = new Map(), LUZ = new THREE.Color('#ffe066');
  let g = null, trastos = [];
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
    sc.remove(g);
    g.traverse(m => { if (m.isMesh && m.geometry.type === 'ExtrudeGeometry') { m.geometry.dispose(); m.material.dispose(); } });
    casillas.clear(); trastos = [];
  }
  function monta(l, ox, oy) {
    limpia();
    g = new THREE.Group(); g.position.set(ox + l.C / 2, 0, oy + l.R / 2);
    sc.add(g);
    const pon = (m, r, c) => { m.position.x = c + 0.5 - l.C / 2; m.position.z = r + 0.5 - l.R / 2; g.add(m); };
    g.add(losa(l.C + 0.72, l.R + 0.72, 0.20, '#0b8c86', -0.06), losa(l.C + 0.54, l.R + 0.54, 0.16, '#ffe9c2', -0.045), losa(l.C + 0.34, l.R + 0.34, 0.12, '#12998c', -0.03));
    for (let r = 0; r < l.R; r++) for (let c = 0; c < l.C; c++) {
      const m = losa(0.95, 0.95, 0.10, (r + c) % 2 ? '#5fd9bd' : '#45c9ad', -0.015, 0.55);
      m.userData = { base: m.material.color.clone(), k: 0, quiere: 0 };
      pon(m, r, c); casillas.set(r + ',' + c, m);
    }
    const mete = (k, [r, c]) => { const t = trasto(k); t.userData = { r, c, salta: 0 }; pon(t, r, c); trastos.push(t); };
    l.tapa.forEach((p, i) => mete(['caja', 'maceta', 'olla'][(i + l.tapa.length + l.R + (l.zana ? 0 : 1)) % 3], p));
    if (l.zana) mete('zana', l.zana);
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
      q.scale.setScalar(Math.max(0.001, 1 - hueco));
      if (hueco) { q.rotation.y = hueco * 6; q.position.x *= 1 - hueco * 0.1; q.position.z *= 1 - hueco * 0.1; }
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
    monta, anima, trasto,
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
    const cosas = sc.children.filter(q => q.isGroup || q.isMesh), seVeian = cosas.map(q => q.visible), nitidez = ren.getPixelRatio(), antes = ren.getSize(new THREE.Vector2());
    cosas.forEach(q => { q.visible = ver.includes(q); });
    cam.setViewOffset(SQ.W * 100, SQ.H * 100, x * 100, y * 100, w * 100, h * 100);
    taller.mide(px, Math.round(px * h / w), 1); taller.pinta();
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = px; c.height = Math.round(px * h / w);
    if (fondo) fondo(g, c);
    g.drawImage(ren.domElement, 0, 0);
    cam.clearViewOffset(); taller.mide(antes.x, antes.y, nitidez);
    cosas.forEach((q, i) => { q.visible = seVeian[i]; });
    return c;
  }
  return {
    retrato, modelos,
    cuerpo: (k, w, h) => new SQ.Cuerpo(taller, modelos.de(k), w, h),
    trasto(k) { const t = tablero.trasto(k); sc.add(t); return t; },
    tablero: tablero.monta, anima: tablero.anima, enciende: tablero.enciende, saltaTrasto: tablero.saltaTrasto, charcos: tablero.charcos, agujero: tablero.agujero,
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
// Fans of Squish · adaptador · dibujo plano · BOCADILLO: lo que quiere cada especie, sin una palabra. R: los retratos ya pintados de cada animal.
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
  const QUIERE = {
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
  const { dibujo, W } = SQ, [x, y] = a.b.donde();
  if (a.sueno && !a.mimo) dibujo.zetas(g, x, y, t + a.fila);
  if (a.estrellas) dibujo.mareo(g, x, y - 0.55, t);
  if (a.chorros) for (const s of [-1, 1]) dibujo.chorro(g, x + s * 0.20, y - 0.02, s, t + a.fila);
  if (a.nube > 0.03) dibujo.nube(g, SQ.entre(x + 0.80, 0.75, W - 0.75), Math.max(0.8, y - 1.22), a.nube * (1.05 + Math.sin(t * 7) * 0.03), t);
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
// Fans of Squish · adaptador · MÚSICA: la charanga en cinco pistas que suenan a la vez: la base siempre, y las demás entran con cada animal contento.
'use strict';
SQ.creaMusica = ruta => {
  const N = 5,
    ENTRA = (4 * 60) / 148,
    DURA = (96 * 60) / 148,
    VOL = 0.42;
  let ac = null,
    g = [],
    general = null,
    quiero = [1, 0, 0, 0, 0],
    si = true,
    cargando = null,
    fallo = '';
  async function carga() {
    const b = await Promise.all(
      [...Array(N).keys()].map(async i => {
        const r = await fetch(ruta(i));
        if (!r.ok) throw new Error('pista ' + i + ': ' + r.status);
        return ac.decodeAudioData(await r.arrayBuffer());
      }),
    );
    general = ac.createGain();
    general.gain.value = si ? VOL : 0;
    general.connect(ac.destination);
    const t = ac.currentTime + 0.08;
    b.forEach((x, i) => {
      const s = ac.createBufferSource();
      s.buffer = x;
      s.loop = true;
      s.loopStart = ENTRA;
      s.loopEnd = ENTRA + DURA;
      g[i] = ac.createGain();
      g[i].gain.value = quiero[i];
      s.connect(g[i]);
      g[i].connect(general);
      s.start(t);
    });
  }
  function arranca(c) {
    if (!c || cargando) return;
    ac = c;
    cargando = carga().catch(e => {
      fallo = e.message;
      console.warn('Squish: sin música: ' + fallo);
    });
  }
  // de 0 a 1: que parte de los animales esta contenta
  function llena(k) {
    const n = Math.round(k * (N - 1));
    quiero = quiero.map((_, i) => (i <= n ? 1 : 0));
    g.forEach((x, i) => x.gain.setTargetAtTime(quiero[i], ac.currentTime, 0.1));
  }
  function suena(v) {
    si = v;
    if (general) general.gain.setTargetAtTime(v ? VOL : 0, ac.currentTime, 0.08);
  }
  return {
    arranca,
    llena,
    suena,
    get si() {
      return si;
    },
    get fallo() {
      return fallo;
    },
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
    this.mira = [0, 0]; this.esp = 0; this.en = [3, 9];   // a dónde mira, cuánto ha girado el ojo en espiral y dónde espera en el suelo
    this.reset();
  }
  reset() {
    [this.x, this.y] = this.en;
    this.puesto = null; this.liado = this.mal = this.bien = this.nocabe = false;
    this.mimo = this.susto = this.cierra = this.alza = this.lado = this.vx = this.vy = this.nube = this.boca = this.contento = this.sueno = this.quieto = 0;
    this.ox = null; this.parp = 1 + Math.random() * 4; this.brinco = 0; this.sello = '';
    this.limpio();
    this.b.pon(this.x, this.y, 0); this.b.ve(true);
  }
  // deja de estar en medio de un lío
  limpio() {
    Object.assign(this, { cara: '', salto: 0, gy: 0, s: 1, sy: 1, rojo: 0, hollin: 0, sucio: 0, nitidez: 1, chorros: false, estrellas: false, tiembla: false });
  }
  prepara(modelo) { return this.cuerpos[modelo] || (this.cuerpos[modelo] = this.cosas.escena.cuerpo(modelo, this.w, this.h)); }
  viste(modelo) { this.mod = modelo; this.b = this.prepara(modelo); this.g = this.b.cv.getContext('2d'); }
  // la mitad de las veces, el de siempre; la otra mitad, otra postura de las que ya han cargado
  gesto() {
    const otras = (SQ.ANIMALES[this.k].gestos || []).filter(m => this.cosas.escena.modelos.de(m));
    this.viste(otras.length && Math.random() < 0.5 ? otras[Math.floor(Math.random() * otras.length)] : this.deSiempre);
  }
  toca(x, y, m = 0.10) {
    return this.c.some(([r, c]) => { const cx = this.x - this.w / 2 + c, cy = this.y - this.h / 2 + r; return x > cx - m && x < cx + 1 + m && y > cy - m && y < cy + 1 + m; });
  }
  // qué cara pone: la que mande el lío y, si no, la primera que toque
  modo() {
    if (this.cara) return this.cara === 'fantasma' ? 'base' : this.cara;
    const toca = [[this.nocabe, 'apre'], [this.susto > 0, 'susto'], [this.mimo > 0.25 || this.contento > 0, 'mimo'], [this.mal, 'enfado'], [this.sueno > 0, 'cerr'], [this.cierra > 0, this.guina ? 'guino' : 'cerr']];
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
// Fans of Squish · adaptador · RANKING (puerto `ranking`): el nombre y el récord del Reto sin fin en el servidor (servidor/360-squish-ranking.sql),
// con la cuenta de core (vale la de invitado, sin registro). Siempre se manda el récord guardado, no cada partida: si un envío falla, el siguiente lo arregla.
'use strict';
SQ.creaRanking = (cuenta, progreso) => {
  const activa = () => !!(cuenta && cuenta.activa);
  async function manda() {
    const { record } = progreso();
    if (!activa() || !record) return;
    try { await cuenta.rpc('squish_marca', { p_rondas: record }); } catch (e) { console.warn('Squish: no se sube el récord; se reintenta luego', e); }
  }
  return {
    get activa() { return activa(); },
    sube: manda,
    ponNombre: nombre => cuenta.rpc('squish_nombre', { p_nombre: nombre }, e => /nombre_/.test(String(e && e.message))),
    async lista() {
      await manda();
      return (await cuenta.rpc('squish_ranking', {})) || { lista: [], yo: null, nombre: null };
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
    corona: dibujo('M3 19L2 7l5.500 4L12 4l4.500 7L22 7l-1 12z', '#ffd23a', ' class="sq-cor"'),
  };
})();

;
// Fans of Squish · adaptador · PANTALLA (puerto `pantalla`): lo que se escribe encima del juego. Qué capa se ve, el cartel de arriba, la
// fiesta, el final del reto, la lista de puzles y los avisos.
'use strict';
SQ.$ = id => document.getElementById('sq-' + id);
SQ.creaPantalla = () => {
  const { $, iconos } = SQ, CAPAS = { juego: ['juego'], fiesta: ['fiesta'], foto: ['foto'], fin: ['fin'], inicio: ['inicio', 'barra'], tunel: [] };
  let reloj = 0;
  const vidas = n => { $('mejor').innerHTML = iconos.vidas(n); };

  function muestra(escena, E) {
    for (const [cual, capas] of Object.entries(CAPAS)) for (const c of capas) $(c).hidden = cual !== escena;
    $('lista').hidden = $('ranking').hidden = true;
    if (escena !== 'inicio') return;
    $('tengo').lastElementChild.textContent = E.guarda.monedas;
    $('marca').textContent = E.guarda.record || '';
  }
  // sin monedas la pista sale gratis (iría con anuncio) y no se enseña el precio; en el reto siempre cuesta
  const precio = ({ guarda, reto }) => { $('precio').hidden = !reto && guarda.monedas < AJUSTES.reglas.pista; };
  function cartel({ n, reto, guarda }) {
    precio({ guarda, reto });
    const duro = !reto && SQ.esDuro(n);
    $('nombre').textContent = reto ? tr('Reto {n}', { n: reto.r }) : tr(duro ? '¡Difícil! {n}' : 'Cocina {n}', { n: n + 1 });
    if (reto) vidas(reto.vidas); else $('mejor').innerHTML = iconos.estrellas(guarda.estrellas[n]);
    $('cartel').classList.toggle('sq-duro', !!reto || duro);
  }
  function extra({ vida, corona, extraRacha }, racha) {
    if (vida) return iconos.vida + tr('¡Una vida más!');
    const texto = extraRacha ? tr('Racha de {n}', { n: racha }) + '  +' + extraRacha : corona ? tr('¡Sin líos!') : '';
    return (corona ? iconos.corona : '') + texto;
  }
  function fiesta({ hechas, reto, guarda, fin: { pago } }, premio) {
    const mas = extra(premio, guarda.racha);
    $('extra').innerHTML = mas; $('extra').hidden = !mas;
    $('frase').textContent = tr(hechas === 3 ? '¡Todos contentos!' : '¡Caben todos!');
    $('ganadas').innerHTML = iconos.estrellas(hechas, '#ffd23a', '#b9794a');
    $('gano').lastElementChild.textContent = '+' + pago;
    $('gano').style.visibility = pago ? 'visible' : 'hidden'; $('doble').style.visibility = pago && !reto ? 'visible' : 'hidden';
    $('otra').hidden = hechas === 3 || !!reto;
    $('fiesta').classList.toggle('sq-solo', !!reto || !pago);
  }
  const FINALES = {
    record: () => tr('¡Récord nuevo!'), igual: () => tr('¡Igualas tu récord!'),
    casi: q => tr('¡Te has quedado a {n}!', { n: q.falta }), nada: q => tr('Récord: {n}', { n: q.antes }),
  };
  function final(hechas, que, ganado) {
    $('hasta').textContent = hechas; $('fines').textContent = FINALES[que.tipo](que);
    $('ganadas2').lastElementChild.textContent = '+' + ganado;
  }
  const colorDe = (q, i) => (q === 3 ? 'verde' : q ? 'oro' : SQ.esDuro(i) ? 'rojo' : 'naranja');
  function lista({ estrellas, corona }) {
    const toca = SQ.siguiente(estrellas);
    $('puz').innerHTML = estrellas.map((q, i) => `<button type="button" class="sq-gel sq-${colorDe(q, i)}${i === toca && !q ? ' sq-sig' : ''}" data-i="${i}" aria-label="${tr('Puzle {n}, {q} estrellas', { n: i + 1, q })}">${corona[i] ? iconos.corona : ''}${i + 1}<span class="sq-tres">${iconos.estrellas(q)}</span></button>`).join('');
    $('lista').hidden = false;
    const suyo = $('puz').querySelector('.sq-sig');
    if (suyo) suyo.scrollIntoView({ block: 'center' });
  }
  return {
    muestra, vidas, cartel, fiesta, final, lista,
    foto() {},   // la pone principal.js (foto.js)
    // i: la estrella que sale ahora; -1, todas las que falten
    saleEstrella(i) { [...$('ganadas').children].forEach((s, j) => { if (i < 0 || i === j) s.classList.add('sq-sale'); }); },
    doblado(pago) { $('gano').lastElementChild.textContent = '+' + pago; $('doble').style.visibility = 'hidden'; },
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
    const antes = A.map(a => [a.x, a.y]), sitios = pose(A);
    for (const a of A) posa(a, sitios[a.k], A.length === 1);
    const x0 = Math.min(...A.map(a => a.x - a.w / 2)), x1 = Math.max(...A.map(a => a.x + a.w / 2)), y0 = Math.min(...A.map(a => a.y - a.h / 2 - 0.35)), y1 = Math.max(...A.map(a => a.y + a.h / 2));
    const lado = Math.max(x1 - x0, y1 - y0) * 1.16, c = escena.retrato(A.map(a => a.b.g), [(x0 + x1) / 2 - lado / 2, (y0 + y1) / 2 - lado / 2, lado, lado], 720, rayos);
    A.forEach((a, i) => { [a.x, a.y] = antes[i]; a.b.pon(a.x, a.y, 0); a.contento = 99; a.limpio(); a.sello = ''; });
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
// Fans of Squish · adaptador · RANKING en pantalla: los que más rondas aguantan en el Reto sin fin, y ponerse nombre la primera vez.
'use strict';
SQ.creaRankingUi = (ranking, guarda, salva) => {
  const { $ } = SQ, crea = (etiqueta, clase, texto = '') => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto });
  let turno = 0;   // si se cierra mientras llega la respuesta, no se pinta nada
  const dice = texto => $('filas').replaceChildren(crea('p', 'sq-vacio', texto));
  function fila(f) {
    const q = crea('div', 'sq-fila' + (f.yo ? ' sq-yo' : '') + (f.puesto <= 3 ? ' sq-podio-' + f.puesto : ''));
    q.append(crea('b', 'sq-puesto', f.puesto), crea('span', '', f.nombre), crea('b', '', f.rondas));
    return q;
  }
  function pinta({ lista, yo }) {
    const mia = yo && !lista.some(f => f.yo) ? [fila(yo)] : [];
    if (lista.length) $('filas').replaceChildren(...lista.map(fila), ...mia); else dice(tr('Aún no hay nadie. ¡Estrénalo!'));
  }
  function pideNombre(si) {
    $('mote').hidden = !si; $('cambia').hidden = si || !guarda().nombre;
    $('mote-aviso').textContent = '';
    if (si) { $('mote-texto').value = guarda().nombre; $('mote-texto').placeholder = tr('Tu nombre'); $('mote-texto').setAttribute('aria-label', tr('Tu nombre')); }
  }
  async function pide() {
    const mio = ++turno;
    try {
      const datos = await ranking.lista();
      if (mio !== turno) return;
      if ((datos.nombre || '') !== guarda().nombre) { guarda().nombre = datos.nombre || ''; salva(); }   // manda el del servidor: puede que se cambiara en otro aparato
      pinta(datos); pideNombre(!guarda().nombre);
    } catch (e) {
      console.warn('Squish: no se carga el ranking', e);
      if (mio === turno) dice(tr('Ahora no hay conexión. Prueba luego.'));
    }
  }
  function abre() {
    $('ranking').hidden = false; $('mote').hidden = $('cambia').hidden = true; $('mote-aviso').textContent = '';
    if (!ranking.activa) { dice(tr('Ahora no hay conexión. Prueba luego.')); return; }
    dice(tr('Un momento...'));
    pide();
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
  return { abre, cierra() { turno++; $('ranking').hidden = true; } };
};

;
// Fans of Squish · adaptador · BOTONES: qué hace cada uno.
'use strict';
SQ.ponBotones = ({ voz, musica, pantalla, rankingUi, suena }) => {
  const { $, E } = SQ, pulsa = (id, haz) => $(id).addEventListener('click', () => { suena(); voz.pop(); haz(); });
  const precio = () => pantalla.precio(E);
  const QUE = {
    // el inicio
    jugar: () => (E.guarda.estrellas.every(q => q) ? pantalla.lista(E.guarda) : SQ.abre(SQ.siguiente(E.guarda.estrellas))),
    cocina: () => pantalla.lista(E.guarda), cierra: () => { $('lista').hidden = true; },
    tienda: () => pantalla.aviso(tr('La tienda de JunkCoon llega más adelante')), pase: () => pantalla.aviso(tr('El pase llega más adelante')),
    podio: rankingUi.abre, podio2: rankingUi.abre, 'cierra-ranking': rankingUi.cierra,
    retar: SQ.abreReto, denuevo: SQ.abreReto, salir: SQ.alInicio,
    // jugando
    volver() { if (!E.lio) SQ.alInicio(); },
    rep: SQ.repite,
    pis() {
      const pista = SQ.compraPista();
      if (pista === 'anuncio') pantalla.aviso(tr('Sin monedas: aquí saldría un anuncio'));
      if (pista === 'sin_monedas') pantalla.aviso(tr('En el reto, sin monedas no hay pista'));
      precio();
    },
    // al ganar
    sigue: SQ.sigue, sigue2: () => SQ.alTunel(E.n + 1), otra: () => SQ.abre(E.n),
    doble() {
      if (!SQ.dobla()) return;
      pantalla.doblado(E.fin.pago * 2); voz.campana(3); pantalla.aviso(tr('Aquí saldría un anuncio'));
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
  const pos = e => { const r = caja.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SQ.W, (e.clientY - r.top) / r.height * SQ.H]; };
  const esElSuyo = e => SQ.E.suj && e.pointerId === SQ.E.suj.id;
  aire.addEventListener('pointerdown', e => {
    e.preventDefault(); suena();
    if (SQ.E.tun) { if (SQ.E.tun.t > 0.3) SQ.salTunel(); return; }   // el túnel se salta con un toque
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
SQ.creaLienzo = ({ escena, fondo, retratos, madriguera }) => {
  const { $, E, W, H, dibujo } = SQ, cs = $('suelo').getContext('2d'), ca = $('aire').getContext('2d');
  let casilla = 60, dpr = 1, enCasa = false, cargando = true;
  const nitidez = { casa: 2.2, tablero: 2.2 };   // cada uno la suya: que el inicio vaya justo no deja borrosos los puzles
  // en el inicio, el 3D mira solo a la cocina; en lo demás, al tablero entero
  function enfoca() {
    if (enCasa) madriguera.mide(casilla, Math.min(dpr, nitidez.casa)); else escena.mide(Math.round(W * casilla), Math.round(H * casilla), Math.min(dpr, nitidez.tablero));
  }
  function mide() {
    casilla = Math.min(innerWidth / W, innerHeight / H); dpr = Math.min(devicePixelRatio || 1, 2.6);
    const ancho = W * casilla, alto = H * casilla, caja = $('caja');
    caja.style.width = ancho + 'px'; caja.style.height = alto + 'px'; caja.style.setProperty('--u', casilla + 'px');
    enfoca();
    for (const c of [$('suelo'), $('aire')]) { c.width = Math.round(ancho * dpr); c.height = Math.round(alto * dpr); }
  }
  function bocadillo(a) {
    if (a.boca <= 0.02) return;
    const [cx, cy] = a.b.donde(), izq = cx > 3.4, fiesta = E.escena === 'fiesta', lejos = fiesta ? 1.6 : 1.35;
    dibujo.bocadillo(ca, SQ.entre(cx + (izq ? -lejos : lejos), 0.95, W - 0.95), fiesta ? Math.max(2.45, cy - 0.2) : Math.max(1, cy - 1.15), a.boca * 1.05, SQ.especie(a.k), retratos, izq);
  }
  // la mano enseña un movimiento bueno, sin texto: al empezar el primer puzle y, en los cuatro primeros, si te quedas parado
  const tocaGuia = () => E.escena === 'juego' && !E.suj && !E.reto && SQ.libre() && ((E.n === 0 && !E.mano.visto && E.mano.t > 0.7) || (E.n < 4 && E.mano.quieto > 8));
  function guia() {
    const { mano } = E, puestos = SQ.puestos(), sello = JSON.stringify(puestos);
    if (mano.sello !== sello) { mano.sello = sello; mano.q = SQ.pista(E.puzle, puestos); }
    if (!mano.q) return;
    const a = E.A.find(b => b.k === mano.q.k), d = SQ.sitio(a, mano.q.sitio), t = (mano.t % 2.6) / 2.6;
    const k = t < 0.25 ? 0 : t > 0.78 ? 1 : (1 - Math.cos((t - 0.25) / 0.53 * Math.PI)) / 2;
    ca.globalAlpha = Math.min(1, t / 0.08, (1 - t) / 0.08);
    dibujo.mano(ca, SQ.mezcla(a.x, d[0], k) - a.w / 2 + 0.55, SQ.mezcla(a.y, d[1], k) + a.h / 2 - 0.15, t > 0.16 && t < 0.84);
    ca.globalAlpha = 1;
    if (k > 0.75) for (const [r, c] of SQ.celdas(a.k, mano.q.sitio)) escena.enciende(r, c, 0.7);
  }
  function pinta(dt) {
    if (E.escena === 'foto') return;
    if (enCasa !== (E.escena === 'inicio')) { enCasa = !enCasa; cuadros = suma = 0; enfoca(); if (enCasa) madriguera.entra(); }
    if (enCasa) { madriguera.pinta(E, dt); return; }
    const e = casilla * dpr;
    cs.setTransform(e, 0, 0, e, 0, 0);
    if (E.tun && E.tun.fase) dibujo.tunel(cs, W, H, E.tun.y, E.tun.tapon); else cs.drawImage(fondo, 0, 0, W, H);
    for (const a of E.A) a.pintaCara();
    escena.pinta();
    ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, $('aire').width, $('aire').height); ca.setTransform(e, 0, 0, e, 0, 0);
    for (const a of E.A) dibujo.sobreUno(ca, a, E.tau);
    dibujo.vuelan(ca, E); E.A.forEach(bocadillo);
    if (E.escena === 'fiesta') dibujo.confeti(ca, E.papel, dt, H);
    if (tocaGuia()) guia();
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
// (titulo.js) y la casa: humo de la olla, farolillos, nubes y los ojos de las habitaciones a oscuras, que miran al dedo y parpadean.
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
  const foto = n => `<img src="${NUCLEO.ruta(`./img/inicio/${n}.webp`)}" alt="">`;
  INICIO.nubes.forEach(q => cosa('sq-nube', q, foto('nube-' + q.n)));
  cosa('sq-humo', INICIO.humo, '<i></i><i></i><i></i><i></i>');
  INICIO.faroles.forEach(q => cosa('sq-farol', q, SQ.FAROL));
  const ojos = INICIO.ojos.map(q => { const d = cosa('sq-ojos', q, '<i><b></b></i><i><b></b></i>'); d.style.setProperty('--c', q.color); return { d, x: q.x, y: q.y, parp: 1 + azar() * 4, mira: 0 }; });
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
// conoce todas. Prototipo solo para la alfa (tarea 1030): fuera de ella y del modo desarrollo enseña un aviso.
'use strict';
// lo guardado se lee nada más cargar, antes de cualquier espera: core lee SAVE para subirlo a la cuenta (core/js/sistema/ligero.js)
SQ.puertos.almacen = SQ.creaAlmacenLocal(AJUSTES.guardado, () => localStorage, (progreso, nuevo) => {
  window.SAVE = progreso;
  if (nuevo) CUENTA.cambio();
});
SQ.E.guarda = SQ.puertos.almacen.lee();

(() => {
  const imagen = nombre => new Promise((bien, mal) => {
    const i = new Image();
    i.onload = () => bien(i); i.onerror = () => mal(new Error('no carga ' + nombre));
    i.src = NUCLEO.ruta('./img/' + nombre);
  });
  const cede = ms => new Promise(r => setTimeout(r, ms));
  const nombres = Object.keys(SQ.ANIMALES);

  async function trae(escena, pantalla) {
    const modelos = [...new Set([...nombres.map(k => SQ.ANIMALES[k].modelo || k), ...SQ.TRASTOS])];
    let listos = 0;
    const titulo = [...SQ.INICIO.letras, SQ.INICIO.lema, SQ.INICIO.cabeza].flatMap(q => [q.img, q.cierra]).filter(Boolean);
    const [fondo, caras, ...fotos] = await Promise.all([imagen('suelo.webp'), imagen('caras.webp'), ...titulo.map(n => imagen(`inicio/${n}.webp`)), document.fonts.load('700 20px Fredoka'), ...modelos.map(async k => { await escena.modelos.carga(k); pantalla.carga(8 + ++listos / modelos.length * 52); })]);
    for (const k of nombres) { await cede(0); SQ.E.todos.push(new SQ.Animal(k, { escena, caras })); pantalla.carga(60 + SQ.E.todos.length / nombres.length * 40); }
    return { fondo, letras: Object.fromEntries(titulo.map((n, i) => [n, fotos[i]])) };
  }
  // el retrato de cada animal y el de la zanahoria, para los bocadillos
  function retrata(escena) {
    const R = {}, z = escena.trasto('zana');
    for (const a of SQ.E.todos) {
      const w = a.w + 0.5, h = a.h + 0.75;
      a.x = 3; a.y = 5; a.b.pon(3, 5, 0); a.mira = [0, 0]; a.pintaCara();
      a.b.huesos({ dt: 0.4, tau: 0, alza: 0, mira: [0, 0], mimo: 0, lado: 0, vx: 0, vy: 0, cx: 3, cy: 5, fase: 0 });
      R[a.k] = escena.retrato([a.b.g], [3 - w / 2, 5 - h / 2 - 0.17, w, h], 220);
      a.b.ve(false);
    }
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
  const AVISOS = { sin_gzip: () => tr('Tu navegador es antiguo. Prueba con otro.'), sin_3d: () => tr('Tu navegador no puede enseñar gráficos 3D. Prueba con otro.') };

  async function monta(pantalla) {
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('sin_3d');
    const { $, E } = SQ, escena = SQ.creaEscena($('gl'), k => NUCLEO.ruta(`./modelos/${k}.bin`)), voz = SQ.creaVoz(), musica = SQ.creaMusica(i => NUCLEO.ruta(`./audio/pista${i}.mp3`));
    const ranking = SQ.creaRanking(CUENTA, () => E.guarda), suena = () => { voz.arranca(); musica.arranca(voz.ctx()); };
    Object.assign(SQ.puertos, { escena, voz, musica, pantalla, ranking, azar: () => Math.random(), ahora: () => performance.now() });
    pantalla.foto = SQ.creaFoto(escena, voz);
    const { fondo, letras } = await trae(escena, pantalla), retratos = retrata(escena);
    const lienzo = SQ.creaLienzo({ escena, fondo, retratos, madriguera: SQ.creaMadriguera({ escena, voz, suena, letras }) });
    SQ.ponDedo($('caja'), $('aire'), suena);
    SQ.ponBotones({ voz, musica, pantalla, suena, rankingUi: SQ.creaRankingUi(ranking, () => E.guarda, SQ.salva) });
    document.addEventListener('visibilitychange', () => { const c = voz.ctx(); if (c) { if (document.hidden) c.suspend(); else c.resume(); } });
    window.enPartida = () => E.escena !== 'inicio';   // core pregunta con este nombre si se está jugando
    $('carga').remove();
    SQ.alInicio();
    lienzo.arranca();
    const posturas = traePosturas(escena).then(lienzo.cargado);
    if (NUCLEO.desarrollo) SQ.dev = { posturas, avanza(dt, veces = 1) { for (let i = 0; i < veces; i++) SQ.mueve(dt); lienzo.pinta(dt); } };   // solo en local: para las pruebas
  }
  (async () => {
    const pantalla = SQ.creaPantalla();
    pantalla.carga(4);
    NUCLEO.listo();   // la splash de core espera a esto para irse: desde aquí se ve la carga del juego
    if (!NUCLEO.alfa && !NUCLEO.desarrollo) { pantalla.carga(0, tr('Este prototipo está en obras. Vuelve pronto.')); return; }
    try { await monta(pantalla); } catch (e) {
      console.error(e);
      pantalla.carga(0, (AVISOS[e.message] || (() => tr('No se ha podido abrir. Recarga la página.')))());
    }
  })();
})();
