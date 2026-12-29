// Fans Of · paquete games/tapas/paquetes/juego-2.js (construir, ADR 276): 49 archivos; la tabla de líneas va en games/tapas/paquetes/juego-2.js.lineas.json
// Fans Of Tapas · adaptador · TALLER: la base de la escena 3D: el pintor de three.js, la cámara, las luces y las ayudas para hacer texturas (cv), mallas (mesh) y
// materiales (M). `rnd` es un azar con semilla fija, para que la mesa salga siempre igual.
'use strict';
FT.creaTaller = lienzo => {
  const { PI } = FT;
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  R.outputEncoding = THREE.sRGBEncoding;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 0.8;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene();
  sc.background = new THREE.Color('#d9c6a5');
  const cam = new THREE.PerspectiveCamera(33, 2, 0.1, 60);
  cam.position.set(0, -2.7, 14.6);
  cam.lookAt(0, -0.05, 0);
  {
    const e = new THREE.Scene();
    e.background = new THREE.Color('#1d2126');
    const box = (x, y, z, sx, sy, c, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      e.add(m);
    };
    box(-6, 7, 8, 9, 3, '#fff4e0', 3.2);
    box(7, 2, 6, 3, 7, '#dff0ff', 2.2);
    box(0, -9, 4, 12, 3, '#ffd9a8', 1.2);
    const g = new THREE.PMREMGenerator(R);
    sc.environment = g.fromScene(e, 0.03).texture;
  }
  sc.add(new THREE.HemisphereLight('#fff6e6', '#8a6848', 0.22));
  const sol = new THREE.DirectionalLight('#ffe9c6', 2.15);
  sol.position.set(-5, 6, 10);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 6.5, bottom: -6.5, near: 1, far: 26 });
  sol.shadow.radius = 5;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  sc.add(sol);
  const cv = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 8;
    t.c = c;
    return t;
  };
  const mesh = (g, m, p, cast = 1) => {
    const o = new THREE.Mesh(g, m);
    o.castShadow = !!cast;
    o.receiveShadow = true;
    (p || sc).add(o);
    return o;
  };
  const M = (c, r = 0.5, m = 0, x = {}) =>
    new THREE.MeshStandardMaterial(
      Object.assign({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: r, metalness: m, envMapIntensity: 0.45 }, x),
    );
  return { lienzo, R, sc, cam, sol, rnd, cv, mesh, M };
};

;
// Fans Of Tapas · adaptador · CÁMARA: el tamaño de la pantalla (el juego va siempre tumbado: con el móvil de pie se gira el escenario), el
// paso de un punto del dedo a la mesa y al revés, el temblor de cada tajo y el acercamiento a la cara. Si el móvil va justo, baja la
// resolución y, si aún no basta, quita las sombras.
'use strict';
FT.creaCamara = ({ R, sc, cam, sol }, { raiz, capa }) => {
  const { PI, lerp } = FT, aux = new THREE.Vector3(), ray = new THREE.Raycaster(), mesa = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.5);
  const PLATO = { y: 0.15, baja: 4.6, lejos: 10.4 };   // y al plato final
  const PORTADA = { x: -2.45, y: 0.15, lejos: 6.1 };   // adónde mira la cámara en la portada y desde qué altura
  const hc = capa.getContext('2d'), t = { ancho: 0, alto: 0, girado: false };
  let nitidez = Math.min(devicePixelRatio || 1, 1.75), retrato = 0, tiembla = 0, cuadros = 0, lentos = 0;

  function mide() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    t.girado = h > w * 1.05; t.ancho = t.girado ? h : w; t.alto = t.girado ? w : h;
    Object.assign(raiz.style, { width: t.ancho + 'px', height: t.alto + 'px', transform: t.girado ? `translateX(${w}px) rotate(90deg)` : 'none' });
    R.setPixelRatio(nitidez); R.setSize(t.ancho, t.alto, false);
    capa.width = t.ancho * d; capa.height = t.alto * d; hc.setTransform(d, 0, 0, d, 0, 0);
    cam.aspect = t.ancho / t.alto;
    cam.fov = cam.aspect > 1.72 ? 33 : (2 * Math.atan((Math.tan((33 * PI) / 360) * 1.72) / cam.aspect) * 180) / PI;
    cam.updateProjectionMatrix();
  }
  function quitaSombras() {
    sol.castShadow = false; R.shadowMap.enabled = false;
    sc.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
  }
  addEventListener('resize', mide);
  mide();
  return {
    hc, tam: t,
    dedo: e => (t.girado ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]),
    aPantalla(p) { aux.copy(p).project(cam); return [((aux.x + 1) * t.ancho) / 2, ((1 - aux.y) * t.alto) / 2]; },
    aMesa(x, y) {
      ray.setFromCamera({ x: (x / t.ancho) * 2 - 1, y: 1 - (y / t.alto) * 2 }, cam);
      return ray.ray.intersectPlane(mesa, new THREE.Vector3());
    },
    pixelesPorMetro: () => t.alto / (2 * Math.tan((cam.fov * PI) / 360) * 14.6),
    golpe() { tiembla = 1; },
    // cara: el punto al que se acerca; zoom de 0 a 1; enPortada: de cerca, con el pez a la derecha y sitio para el título
    mueve(dt, cara, zoom, enPortada = false) {
      retrato = lerp(retrato, enPortada ? 1 : 0, Math.min(1, dt * 6));
      const x = lerp(0, cara.x * 0.92, zoom), y = lerp(-0.05, cara.y * 0.92, zoom);
      tiembla = Math.max(0, tiembla - dt * 6);
      const salto = () => (Math.random() - 0.5) * 0.07 * tiembla;
      const px = lerp(x, PORTADA.x, retrato), py = lerp(y, PORTADA.y, retrato);
      cam.position.set(px + salto(), py - lerp(lerp(2.65, 1, zoom), 1.95, retrato) + salto(), lerp(lerp(14.6, 5.6, zoom), PORTADA.lejos, retrato));
      cam.lookAt(px, py, lerp(0.2 * zoom, 0.3, retrato));
    },
    miraPlato(k) {   // de 0 a 1: se acerca al plato final
      cam.position.set(0, lerp(-2.7, -PLATO.baja, k), lerp(14.6, PLATO.lejos, k)); cam.lookAt(0, lerp(-0.05, PLATO.y, k), 0.2 * k);
    },
    // cada 90 imágenes mira cuántas han tardado de más (en milisegundos)
    vigila(ms) {
      cuadros++; if (ms > 21) lentos++;
      if (cuadros < 90) return;
      if (lentos > 40 && nitidez > 0.9) { nitidez = Math.max(0.85, nitidez - 0.25); mide(); }
      else if (lentos > 60 && R.shadowMap.enabled) quitaSombras();
      cuadros = lentos = 0;
    },
    pinta: () => R.render(sc, cam),
  };
};

;
// Fans Of Tapas · adaptador · MESA: la encimera de azulejos y la tabla de olivo con sus marcas de cuchillo de otros días.
'use strict';
FT.creaMesa = ({ cv, mesh, M, rnd }) => {
  const { PI } = FT;
  // Encimera de azulejos
  const tile = cv(512, 512, (g, w) => {
    g.fillStyle = '#efe6d2';
    g.fillRect(0, 0, w, w);
    const s = w / 2;
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        g.save();
        g.translate(i * s + s / 2, j * s + s / 2);
        g.fillStyle = '#fbf7ec';
        g.fillRect(-s / 2 + 4, -s / 2 + 4, s - 8, s - 8);
        g.fillStyle = '#2b6ca3';
        for (let k = 0; k < 4; k++) {
          g.rotate(PI / 2);
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(46, -40, 0, -104);
          g.quadraticCurveTo(-46, -40, 0, 0);
          g.fill();
        }
        g.fillStyle = '#e2a02c';
        for (let k = 0; k < 4; k++) {
          g.rotate(PI / 2);
          g.beginPath();
          g.moveTo(120, 120);
          g.arc(120, 120, 46, PI, PI * 1.5);
          g.fill();
        }
        g.fillStyle = '#c4512f';
        g.beginPath();
        g.arc(0, 0, 17, 0, 7);
        g.fill();
        g.restore();
      }
  });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
  tile.repeat.set(8, 5);
  mesh(new THREE.PlaneGeometry(24, 15), M('#fff', 0.32, 0, { map: tile }), 0, 0).position.z = -0.5;
  // Tabla de olivo con marcas
  const BW = 15,
    BH = 7.4,
    wood = cv(2048, 1132, (g, w, h) => {
      g.fillStyle = '#b67d42';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 230; i++) {
        const y = rnd() * h,
          a = 8 + rnd() * 26,
          f = 0.002 + rnd() * 0.003,
          p = rnd() * 7;
        g.strokeStyle = ['rgba(110,66,26,', 'rgba(236,196,130,', 'rgba(150,96,44,'][i % 3] + (0.08 + rnd() * 0.22) + ')';
        g.lineWidth = 1 + rnd() * 7;
        g.beginPath();
        for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x * f + p) * a + Math.sin(x * f * 2.7 + p) * a * 0.3);
        g.stroke();
      }
      for (const [x, y] of [
        [1560, 250],
        [380, 860],
      ])
        for (let r = 8; r < 74; r += 8) {
          g.strokeStyle = `rgba(92,52,20,${0.42 - r * 0.004})`;
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(x, y, r * 1.9, r, 0.1, 0, 7);
          g.stroke();
        }
    });
  const wctx = wood.c.getContext('2d'),
    wood0 = document.createElement('canvas');
  wood0.width = 2048;
  wood0.height = 1132;
  function cut(x, y0, y1, a = 0.8) {
    const X = (x / BW + 0.5) * 2048,
      Y0 = (0.5 - y1 / BH) * 1132,
      Y1 = (0.5 - y0 / BH) * 1132;
    wctx.strokeStyle = `rgba(62,32,10,${a})`;
    wctx.lineWidth = 4.5;
    wctx.beginPath();
    wctx.moveTo(X, Y0);
    wctx.lineTo(X + 3, Y1);
    wctx.stroke();
    wctx.strokeStyle = `rgba(255,226,170,${a * 0.6})`;
    wctx.lineWidth = 2;
    wctx.beginPath();
    wctx.moveTo(X + 4, Y0 + 4);
    wctx.lineTo(X + 7, Y1 - 4);
    wctx.stroke();
  }
  for (let i = 0; i < 46; i++) {
    const x = (rnd() + rnd() - 1) * 4.8,
      y = (rnd() - 0.5) * 3.2;
    cut(x, y - 0.4 - rnd(), y + 0.4 + rnd() * 0.6, 0.12 + rnd() * 0.22);
  }
  {
    const s = new THREE.Shape(),
      w = BW / 2,
      h = BH / 2,
      r = 0.5;
    s.moveTo(-w + r, -h);
    s.lineTo(w - r, -h);
    s.quadraticCurveTo(w, -h, w, -h + r);
    s.lineTo(w, h - r);
    s.quadraticCurveTo(w, h, w - r, h);
    s.lineTo(-w + r, h);
    s.quadraticCurveTo(-w, h, -w, h - r);
    s.lineTo(-w, -h + r);
    s.quadraticCurveTo(-w, -h, -w + r, -h);
    wood.wrapS = wood.wrapT = THREE.ClampToEdgeWrapping;
    wood.repeat.set(1 / BW, 1 / BH);
    wood.offset.set(0.5, 0.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 4 });
    mesh(g, M('#fff', 0.55, 0, { map: wood })).position.z = -0.44;
  }
};

;
// Fans Of Tapas · adaptador · DECORADO: lo que hay alrededor de la tabla (aceitunas, jamón, huevos, servilleta, tortilla, gildas y castañuelas). Devuelve la lista
// de adornos: todos se pueden cortar (corte-decorado.js). `malla.tapa` dice de qué ingrediente es su interior.
'use strict';
FT.creaCastanuela = ({ mesh, M }) => {
  const { PI } = FT;
  return (p, k = 1) => {
    const G = new THREE.Group();
    G.scale.setScalar(k);
    p.add(G);
    G.v = [];
    for (const l of [1, -1]) {
      const h = new THREE.Group();
      G.add(h);
      const m = mesh(new THREE.SphereGeometry(0.34, 28, 14, 0, 2 * PI, 0, PI / 2), M('#4a2413', 0.22), h);
      m.rotation.x = (l * PI) / 2;
      m.scale.set(1, 0.5, 1.1);
      m.position.set(0, -0.3, 0);
      const e = mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 28), M('#8a4a24', 0.35), h);
      e.position.set(0, -0.3, 0);
      e.scale.y = 1.1;
      h.l = l;
      G.v.push(h);
    }
    const c = mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 20), M('#c81e1e', 0.6), G);
    c.position.y = 0.1;
    return G;
  };
};
FT.creaDecorado = taller => {
  const { PI } = FT,
    { sc, cv, mesh, M, rnd } = taller,
    castanuela = FT.creaCastanuela(taller);
  const antesDeco = sc.children.length;
  // Tapas de adorno
  const oliva = (x, y, z, p, r = 0.2) => {
    const o = new THREE.Group();
    const b = mesh(new THREE.SphereGeometry(r, 24, 18), M('#7f8f2c', 0.22), o);
    b.scale.set(1.25, 1, 1);
    b.tapa = 'aceituna';
    const q = mesh(new THREE.SphereGeometry(r * 0.4, 14, 10), M('#cf3420', 0.35), o, 0);
    q.position.set(r * 1.02, 0, r * 0.35);
    o.position.set(x, y, z);
    o.rotation.z = rnd() * 6;
    (p || sc).add(o);
    return o;
  };
  {
    const c = new THREE.Group();
    c.position.set(-5.35, 2.6, 0);
    sc.add(c);
    const pts = [
      [0, 0.02],
      [0.75, 0.02],
      [1.02, 0.3],
      [1.12, 0.62],
      [1.02, 0.64],
      [0.92, 0.34],
      [0.7, 0.14],
      [0, 0.12],
    ].map(a => new THREE.Vector2(...a));
    const b = mesh(new THREE.LatheGeometry(pts, 48), M('#a9512a', 0.35, 0, { side: 2 }), c);
    b.rotation.x = PI / 2;
    [
      [0, 0],
      [0.42, 0.1],
      [-0.4, 0.18],
      [0.1, 0.45],
      [-0.1, -0.44],
      [0.38, -0.32],
      [-0.42, -0.28],
    ].forEach(p => oliva(p[0], p[1], 0.36 + rnd() * 0.06, c));
  }
  oliva(-3.95, 2.45, 0.2);
  oliva(-4.4, 1.35, 0.2);
  oliva(4.75, 1.0, 0.2);
  const jam = cv(256, 160, (g, w, h) => {
    g.fillStyle = '#a92a2c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(255,214,200,${0.2 + rnd() * 0.5})`;
      g.lineWidth = 1 + rnd() * 3;
      const y = rnd() * h;
      g.beginPath();
      g.moveTo(rnd() * 80, y);
      g.bezierCurveTo(90, y + 20, 150, y - 24, 170 + rnd() * 90, y + 8);
      g.stroke();
    }
    g.fillStyle = '#f6dcc8';
    g.beginPath();
    g.moveTo(0, 0);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, 20 + Math.sin(x * 0.05) * 8);
    g.lineTo(w, 0);
    g.fill();
  });
  [
    [4.35, 2.35, 0.25],
    [5.0, 1.9, -0.35],
    [4.9, 2.75, 0.7],
  ].forEach(([x, y, a], i) => {
    const g = new THREE.PlaneGeometry(1.7, 0.95, 30, 14),
      p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const X = p.getX(k),
        Y = p.getY(k);
      p.setZ(k, 0.09 * Math.sin(X * 7 + i) + 0.06 * Math.sin(Y * 6 + X * 3));
      p.setX(k, X * (1 - 0.18 * Y * Y));
    }
    g.computeVertexNormals();
    const m = mesh(g, M('#fff', 0.35, 0, { map: jam, side: 2 }));
    m.position.set(x, y, 0.18 + i * 0.08);
    m.rotation.z = a;
  });
  [
    [-5.2, -2.5, 0.3],
    [-5.45, -1.95, 1.2],
  ].forEach(([x, y, a]) => {
    const g = new THREE.SphereGeometry(0.27, 24, 18);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const Y = p.getY(k);
      const f = Y > 0 ? 1 - Y * 1.6 : 1;
      p.setX(k, p.getX(k) * f);
      p.setZ(k, p.getZ(k) * f);
      p.setY(k, Y * 1.5);
    }
    g.computeVertexNormals();
    const m = mesh(g, M('#f3e6d3', 0.42));
    m.tapa = 'huevo';
    m.position.set(x, y, 0.2);
    m.rotation.z = a;
  });
  {
    const n = cv(512, 512, (g, w) => {
      g.fillStyle = '#fdfdfa';
      g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(120,130,140,.35)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(w / 2, 0);
      g.lineTo(w / 2, w);
      g.moveTo(0, w / 2);
      g.lineTo(w, w / 2);
      g.stroke();
      g.strokeStyle = '#1f5fa8';
      g.lineWidth = 5;
      for (let i = 0; i < w; i += 26) {
        g.beginPath();
        g.arc(i + 13, 16, 13, 0, PI);
        g.stroke();
        g.beginPath();
        g.arc(i + 13, w - 16, 13, PI, 0);
        g.stroke();
      }
      g.fillStyle = '#1f5fa8';
      g.textAlign = 'center';
      g.font = '600 62px "Oleo Script"';
      g.fillText(tr('Gracias'), w / 2, 215);
      g.fillText(tr('por su visita'), w / 2, 290);
      g.font = '500 34px "Oleo Script"';
      g.fillText(tr('Bar El Boquerón'), w / 2, 360);
    });
    const geo = new THREE.PlaneGeometry(1.75, 1.75, 16, 16),
      p = geo.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, 0.03 + 0.025 * Math.sin(p.getX(i) * 5 + p.getY(i) * 3) + 0.05 * Math.pow(Math.abs(p.getX(i) * p.getY(i)), 1.5));
    geo.computeVertexNormals();
    const m = mesh(geo, M('#fff', 0.8, 0, { map: n, side: 2 }));
    m.position.set(-4.35, -2.1, 0.0);
    m.rotation.z = 0.22;
  }
  {
    const T = new THREE.Group();
    T.position.set(5.3, -2.25, 0);
    sc.add(T);
    const top = cv(512, 512, (g, w) => {
      g.fillStyle = '#e9b03a';
      g.fillRect(0, 0, w, w);
      for (let i = 0; i < 420; i++) {
        g.fillStyle = ['rgba(150,80,20,', 'rgba(255,222,120,', 'rgba(190,110,30,'][i % 3] + (0.12 + rnd() * 0.35) + ')';
        g.beginPath();
        g.ellipse(rnd() * w, rnd() * w, 6 + rnd() * 34, 5 + rnd() * 20, rnd() * 3, 0, 7);
        g.fill();
      }
    });
    const pl = mesh(new THREE.CylinderGeometry(1.42, 1.15, 0.12, 56), M('#f4efe4', 0.25), T);
    pl.rotation.x = PI / 2;
    pl.position.z = 0.06;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.absarc(0, 0, 1.1, PI * 0.98, PI * 0.98 + PI * 1.72, false);
    s.lineTo(0, 0);
    top.repeat.set(0.42, 0.42);
    top.offset.set(0.5, 0.5);
    const to = mesh(
      new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 48 }),
      M('#fff', 0.5, 0, { map: top }),
      T,
    );
    to.position.z = 0.17;
    to.tapa = 'tortilla';
    const q = mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.1, 8), M('#e8cf9c', 0.6), T);
    q.position.set(-0.05, -0.1, 0.95);
    q.rotation.x = PI / 2 - 0.55;
    const f = cv(96, 64, g => {
      g.fillStyle = '#c4161c';
      g.fillRect(0, 0, 96, 64);
      g.fillStyle = '#ffc400';
      g.fillRect(0, 16, 96, 32);
    });
    const fl = mesh(new THREE.PlaneGeometry(0.62, 0.42, 10, 1), M('#fff', 0.6, 0, { map: f, side: 2 }), T);
    const fp = fl.geometry.attributes.position;
    for (let i = 0; i < fp.count; i++) fp.setZ(i, 0.05 * Math.sin(fp.getX(i) * 9));
    fl.geometry.computeVertexNormals();
    fl.position.set(-0.36, 0.2, 1.36);
    fl.rotation.x = -0.25;
  }
  {
    const G = new THREE.Group();
    G.position.set(-2.5, 2.62, 0.17);
    G.rotation.z = 0.12;
    sc.add(G);
    for (let k = 0; k < 2; k++) {
      const h = new THREE.Group();
      h.position.y = k * -0.46;
      h.rotation.z = k * 0.1;
      G.add(h);
      const p = mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.9, 8), M('#ead3a4', 0.6), h);
      p.rotation.z = PI / 2;
      for (const x of [-0.5, 0.42]) {
        const o = oliva(x, 0, 0, h, 0.17);
        o.rotation.z = 0;
      }
      for (const x of [-0.12, 0.08]) {
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x - 0.05, -0.24, 0),
          new THREE.Vector3(x + 0.05, 0, 0.03),
          new THREE.Vector3(x - 0.02, 0.26, 0),
        ]);
        mesh(new THREE.TubeGeometry(c, 16, 0.055, 10), M('#a8bf3c', 0.3), h);
      }
    }
  }
  {
    const a = castanuela(sc, 1.25);
    a.position.set(-5.15, -0.15, 0.22);
    a.rotation.set(0.25, 0.3, 0.5);
    const b = castanuela(sc, 1.25);
    b.position.set(-4.75, -0.75, 0.22);
    b.rotation.set(-0.2, 0.35, -1.1);
  }
  // Todo el decorado se separa hacia los bordes de la tabla grande y se puede cortar
  const DECO = sc.children.slice(antesDeco);
  DECO.forEach(o => {
    o.position.x *= 1.24;
    o.position.y *= 1.14;
  });
  return DECO;
};

;
// Fans Of Tapas · adaptador · ESPINA: el esqueleto del boquerón. `dobla(P)` coloca la espina según la postura y `at(s, y, z, o)` dice dónde cae en el mundo un
// punto del cuerpo (s: 0 el morro, 1 la cola). `hh` y `ww` son el alto y el ancho del cuerpo en cada punto.
'use strict';
FT.creaEspina = L => {
  const { PI, cl } = FT;
  const tab = (xs, ys) => s => {
    s = cl(s);
    let i = 0;
    while (i < xs.length - 2 && s > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i],
      k = (s - xs[i]) / h,
      d = j =>
        j <= 0
          ? (ys[1] - ys[0]) / (xs[1] - xs[0])
          : j >= xs.length - 1
            ? (ys[j] - ys[j - 1]) / (xs[j] - xs[j - 1])
            : (ys[j + 1] - ys[j - 1]) / (xs[j + 1] - xs[j - 1]);
    const k2 = k * k,
      k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * ys[i] + (k3 - 2 * k2 + k) * h * d(i) + (3 * k2 - 2 * k3) * ys[i + 1] + (k3 - k2) * h * d(i + 1);
  };
  const hh = tab([0, 0.02, 0.08, 0.18, 0.32, 0.5, 0.68, 0.84, 0.95, 1], [0.05, 0.2, 0.42, 0.6, 0.72, 0.67, 0.47, 0.27, 0.18, 0.17]),
    ww = tab([0, 0.02, 0.08, 0.18, 0.32, 0.5, 0.68, 0.84, 0.95, 1], [0.05, 0.17, 0.32, 0.43, 0.5, 0.46, 0.32, 0.16, 0.07, 0.04]);
  const N = 130,
    SM = 1.25,
    fr = [];
  for (let i = 0; i <= N; i++) fr.push({ p: new THREE.Vector3(), T: new THREE.Vector3(), N: new THREE.Vector3(), B: new THREE.Vector3() });
  const qq = new THREE.Quaternion(),
    q1 = new THREE.Quaternion(),
    Zx = new THREE.Vector3(0, 0, 1),
    Yx = new THREE.Vector3(0, 1, 0),
    Xx = new THREE.Vector3(1, 0, 0),
    tv = new THREE.Vector3();
  // el doblez de una esquiva: un pliegue corto en `en` (la curva suma 1), hacia arriba de la tabla y hacia el lomo (la cabeza, más hacia el lomo: así se le ve la cara)
  const PLIEGUE = 0.12, INCLINA = 0.6, INCLINA_CABEZA = 1.2, pliegue = (s, en) => (Math.abs(s - en) < PLIEGUE ? (1 + Math.cos((PI * (s - en)) / PLIEGUE)) / (2 * PLIEGUE) : 0);
  function spine(P) {
    const ds = SM / N,
      i0 = Math.round(0.42 / ds);
    const kz = s => P.arch + P.wave * Math.sin(s * 7 - P.ph) * (0.35 + s) + P.tz * cl((s - 0.6) / 0.25) + P.hz * cl((0.38 - s) / 0.2) + Math.sin(INCLINA_CABEZA) * P.dh * pliegue(s, P.dhEn) + Math.sin(INCLINA) * P.dc * pliegue(s, P.dcEn),
      ky = s => P.ty * cl((s - 0.6) / 0.22) * (s < 1.1 ? 1 : 0) + P.hy * cl((0.4 - s) / 0.2) + P.wy * Math.sin(s * 7 - P.ph) * s + Math.cos(INCLINA_CABEZA) * P.dh * pliegue(s, P.dhEn) - Math.cos(INCLINA) * P.dc * pliegue(s, P.dcEn);
    const go = dir => {
      qq.setFromAxisAngle(Zx, P.yaw);
      q1.setFromAxisAngle(Yx, P.pitch);
      qq.multiply(q1);
      const p = new THREE.Vector3(P.x, P.y, P.z);
      for (let i = i0; i >= 0 && i <= N; i += dir) {
        const f = fr[i],
          s = i * ds;
        f.p.copy(p);
        const roll = P.roll + P.twist * (s - 0.42);
        const q = qq.clone().multiply(q1.setFromAxisAngle(Xx, roll));
        f.T.copy(Xx).applyQuaternion(q);
        f.N.copy(Yx).applyQuaternion(q);
        f.B.copy(Zx).applyQuaternion(q);
        p.addScaledVector(f.T, ds * L * dir * P.len);
        qq.multiply(q1.setFromAxisAngle(Zx, kz(s) * ds * dir)).multiply(q1.setFromAxisAngle(Yx, ky(s) * ds * dir));
      }
    };
    go(1);
    go(-1);
  }
  function at(s, y, z, o) {
    const f = cl(s / SM, 0, 1) * N,
      i = Math.min(N - 1, Math.floor(f)),
      k = f - i,
      a = fr[i],
      b = fr[i + 1];
    o.set(0, 0, 0);
    o.addScaledVector(a.p, 1 - k)
      .addScaledVector(b.p, k)
      .addScaledVector(a.N, y * (1 - k))
      .addScaledVector(b.N, y * k)
      .addScaledVector(a.B, z * (1 - k))
      .addScaledVector(b.B, z * k);
    if (s < 0) o.addScaledVector(a.T, s * L);
    return o;
  }
  return { hh, ww, at, dobla: spine, SM, N, fr };
};

;
// Fans Of Tapas · adaptador · BOQUERÓN: la malla del pez (cuerpo, mandíbula, aletas), sus piezas pegadas (ojos, párpados, aletas del pecho, clavel, castañuelas y
// abanico) y sus pinturas. Solo las formas: quien lo mueve es movimiento.js.
'use strict';
FT.creaBoqueron = (taller, espina, L) => {
  const { PI, cl, lerp } = FT,
    { sc, cv, mesh, M, rnd } = taller,
    { hh, ww, SM } = espina,
    castanuela = FT.creaCastanuela(taller);
  const defs = [];
  const def = (geo, src, mat) => {
    const m = mesh(geo, mat);
    m.frustumCulled = false;
    defs.push([geo, src]);
    return m;
  };
  const skin = cv(2048, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    [
      [0, '#0a2630'],
      [0.07, '#0f3d4b'],
      [0.125, '#1c6670'],
      [0.16, '#3f9190'],
      [0.185, '#b9a765'],
      [0.205, '#f2f6f4'],
      [0.245, '#a9bcc4'],
      [0.33, '#c3ced2'],
      [0.42, '#e2e4e0'],
      [0.5, '#f1ebe0'],
    ].forEach(([a, c]) => {
      gr.addColorStop(a, c);
      gr.addColorStop(1 - a, c);
    });
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * w,
        y = rnd() * h,
        v = Math.min(y / h, 1 - y / h);
      g.fillStyle = v < 0.17 ? `rgba(4,20,28,${rnd() * 0.4})` : rnd() < 0.5 ? `rgba(255,255,255,${rnd() * 0.35})` : `rgba(90,120,150,${rnd() * 0.16})`;
      g.beginPath();
      g.ellipse(x, y, 4 + rnd() * 16, 2 + rnd() * 5, 0, 0, 7);
      g.fill();
    }
    g.lineWidth = 2.2;
    for (let j = 0; j < 43; j++)
      for (let i = 0; i < 76; i++) {
        const x = (i + (j % 2) * 0.5) * 27,
          y = j * 24;
        if (x < w * 0.2 || x > w * 0.97) continue;
        const v = Math.min(y / h, 1 - y / h);
        g.strokeStyle = v < 0.18 ? 'rgba(2,14,20,.6)' : 'rgba(66,92,108,.42)';
        g.beginPath();
        g.arc(x, y + 12, 14, -1.25, 1.25);
        g.stroke();
        g.strokeStyle = v < 0.18 ? 'rgba(120,214,214,.28)' : 'rgba(255,255,255,.75)';
        g.beginPath();
        g.arc(x - 3, y + 12, 14, -1, 1);
        g.stroke();
      }
    for (const f of [0, 1]) {
      const Y = v => (f ? h - v * h : v * h);
      const hd = g.createLinearGradient(0, 0, w * 0.2, 0);
      hd.addColorStop(0, 'rgba(214,178,96,.55)');
      hd.addColorStop(1, 'rgba(214,178,96,0)');
      g.fillStyle = hd;
      g.fillRect(0, Math.min(Y(0.16), Y(0.4)), w * 0.2, h * 0.24);
      g.strokeStyle = 'rgba(52,74,84,.75)';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(w * 0.165, Y(0.15));
      g.quadraticCurveTo(w * 0.222, Y(0.27), w * 0.165, Y(0.43));
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.6)';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(w * 0.171, Y(0.15));
      g.quadraticCurveTo(w * 0.229, Y(0.27), w * 0.171, Y(0.43));
      g.stroke();
      g.fillStyle = 'rgba(30,40,44,.8)';
      g.beginPath();
      g.ellipse(w * 0.03, Y(0.17), 7, 4, 0, 0, 7);
      g.fill();
    }
  });
  {
    const g = skin.c.getContext('2d'),
      q = g.createLinearGradient(2048 * 0.9, 0, 2048, 0);
    q.addColorStop(0, 'rgba(60,104,108,0)');
    q.addColorStop(1, 'rgba(60,104,108,.85)');
    g.fillStyle = q;
    g.fillRect(0, 0, 2048, 1024);
  }
  const bm = cv(1024, 512, (g, w, h) => {
    g.fillStyle = '#888';
    g.fillRect(0, 0, w, h);
    for (let i = 76; i >= 0; i--)
      for (let j = 0; j < 43; j++) {
        const x = (i + (j % 2) * 0.5) * 13.5;
        if (x < w * 0.2 || x > w * 0.97) continue;
        const q = g.createRadialGradient(x - 6, j * 12 + 6, 1, x, j * 12 + 6, 8);
        q.addColorStop(0, '#666');
        q.addColorStop(1, '#c4c4c4');
        g.fillStyle = q;
        g.beginPath();
        g.arc(x, j * 12 + 6, 7.6, 0, 7);
        g.fill();
      }
  });
  const NS = 84,
    NR = 40,
    SH = 0.122,
    ym = x => -hh(x) * 0.16 - 0.02;
  const skinM = new THREE.MeshPhysicalMaterial({
    map: skin,
    bumpMap: bm,
    bumpScale: 0.035,
    roughness: 0.34,
    metalness: 0.42,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    side: 2,
    vertexColors: true,
  });
  function casco(s0, s1, ns, jaw) {
    const src = [],
      uv = [],
      ix = [],
      col = [];
    for (let i = 0; i <= ns; i++)
      for (let j = 0; j <= NR; j++) {
        const s = lerp(s0, s1, Math.pow(i / ns, jaw ? 1 : 1.15)),
          a = (j / NR) * 2 * PI,
          c = Math.cos(a),
          d = Math.sin(a);
        let y = hh(s) * c * (c < 0 ? 1.06 : 0.94),
          z = ww(s) * d * (1 - 0.12 * c),
          q = 0;
        const m = ym(s);
        if (jaw) {
          if (y > m) {
            y = m - 0.05 * (1 - Math.min(1, Math.abs(d) * 1.02));
            q = 1;
          }
        } else if (s < SH && y < m) {
          y = m + 0.07 * (1 - Math.min(1, Math.abs(d) * 1.02));
          q = 1;
        }
        src.push(s, y, z);
        uv.push(s, 1 - j / NR);
        q ? col.push(0.42, 0.07, 0.08) : col.push(1, 1, 1);
      }
    for (let i = 0; i < ns; i++)
      for (let j = 0; j < NR; j++) {
        const a = i * (NR + 1) + j,
          b = a + NR + 1;
        ix.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(src.length), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(ix);
    const o = def(g, src, skinM);
    o.ns = ns;
    o.src = src;
    return o;
  }
  const bodyM = casco(0, 1, NS, 0),
    jawM = casco(0.003, SH + 0.03, 18, 1),
    jaw0 = jawM.src.slice();
  const lengua = mesh(new THREE.SphereGeometry(1, 20, 14), M('#d8686a', 0.35), 0, 0);
  lengua.scale.set(0.3, 0.05, 0.13);
  const finT = cv(256, 256, (g, w) => {
    g.fillStyle = '#9fb9b4';
    g.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 16) {
      g.fillStyle = 'rgba(40,82,88,.6)';
      g.fillRect(0, y, w, 5);
      g.fillStyle = 'rgba(255,255,255,.22)';
      g.fillRect(0, y + 8, w, 3);
    }
  });
  finT.wrapS = finT.wrapT = THREE.RepeatWrapping;
  const finM = M('#fff', 0.4, 0.1, { map: finT, transparent: true, opacity: 0.93, side: 2 });
  // rejilla: (u 0..1, v 0..1) -> [s,y]
  function fin(f, nu = 12, nv = 10, z = 0) {
    const src = [],
      uv = [],
      ix = [];
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nv; j++) {
        const [s, y] = f(i / nu, j / nv);
        src.push(s, y, z);
        uv.push((i / nu) * 0.6, j / nv);
      }
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j,
          b = a + nv + 1;
        ix.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(src.length), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    def(g, src, finM);
  }
  fin(
    (u, v) => {
      const q = (v - 0.5) * 2,
        e = 0.055 + 0.125 * Math.pow(Math.abs(q), 1.25);
      return [0.985 + u * e, q * lerp(0.14, 0.92, Math.pow(u, 0.85))];
    },
    14,
    24,
  );
  fin((u, v) => [0.42 + v * 0.12 + u * 0.06 * (1 - v * 0.3), hh(0.42 + v * 0.12) * 0.92 + u * 0.52 * (1 - v * 0.72)]);
  fin((u, v) => [0.62 + v * 0.16 + u * 0.035, -hh(0.62 + v * 0.16) * 1.02 - u * 0.34 * (1 - v * 0.75)]);
  fin((u, v) => [0.44 + v * 0.05 + u * 0.07, -hh(0.46) * 1.03 - u * 0.3 * (1 - v * 0.6)]);
  // piezas pegadas: ojos, párpados, aletas del pecho, mandíbula, abanico
  const pieza = (s, y, z, lado) => {
    const g = new THREE.Group();
    g.matrixAutoUpdate = false;
    sc.add(g);
    g.u = [s, y, z, lado];
    return g;
  };
  const piezas = [];
  const lids = [],
    pups = [];
  for (const l of [1, -1]) {
    const g = pieza(0.088, 0.09, ww(0.088) * 0.8, l);
    piezas.push(g);
    const w = mesh(new THREE.SphereGeometry(0.17, 28, 20), M('#e9e2c4', 0.12, 0.35), g, 0);
    w.scale.z = 0.6;
    const pu = new THREE.Group();
    g.add(pu);
    const ir = mesh(new THREE.SphereGeometry(0.125, 24, 16), M('#d3a83c', 0.2, 0.5), pu, 0);
    ir.scale.z = 0.4;
    ir.position.z = 0.068;
    const p = mesh(new THREE.SphereGeometry(0.086, 24, 16), M('#07090d', 0.05), pu, 0);
    p.scale.z = 0.4;
    p.position.z = 0.094;
    const hl = mesh(new THREE.SphereGeometry(0.027, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), g, 0);
    hl.position.set(-0.04, 0.055, 0.135);
    pups.push([pu, l]);
    const lid = mesh(new THREE.SphereGeometry(0.178, 28, 14, 0, 2 * PI, 0, PI / 2), M('#3a8a90', 0.35, 0.2, { side: 2 }), g, 0);
    lid.scale.z = 0.68;
    lid.rotation.order = 'ZXY';
    const lo = mesh(new THREE.SphereGeometry(0.176, 28, 14, 0, 2 * PI, PI / 2, PI / 2), M('#dfe0d6', 0.35, 0.2, { side: 2 }), g, 0);
    lo.scale.z = 0.67;
    lo.rotation.order = 'ZXY';
    lids.push([lid, lo]);
  }
  const pecs = [];
  for (const l of [1, -1]) {
    const g = pieza(0.235, -0.16, ww(0.235) * 0.93, l);
    piezas.push(g);
    const s = new THREE.Shape();
    s.moveTo(0, 0.1);
    s.quadraticCurveTo(0.55, 0.16, 0.98, -0.1);
    s.quadraticCurveTo(0.62, -0.26, 0, -0.12);
    const geo = new THREE.ShapeGeometry(s, 16);
    const h = new THREE.Group();
    g.add(h);
    const m = mesh(geo, M('#8fb0ae', 0.4, 0.1, { side: 2, transparent: true, opacity: 0.95 }), h);
    for (let k = 0; k < 5; k++) {
      const r = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.8, 5), M('#3b6a70', 0.5), h, 0);
      r.rotation.z = PI / 2 + (k - 2) * 0.07 - 0.1;
      r.position.set(0.42, -0.02 + (2 - k) * 0.045, 0.004);
    }
    pecs.push([h, l]);
  }
  const cas = pecs.map(([h]) => {
    const c = castanuela(h, 0.95);
    c.position.set(0.95, -0.02, 0.1);
    c.rotation.z = PI / 2;
    return c;
  });
  const cla = pieza(0.175, hh(0.175) * 0.72, ww(0.175) * 0.62, 1);
  piezas.push(cla);
  const cl2 = new THREE.Group();
  cla.add(cl2);
  for (let L0 = 0; L0 < 3; L0++)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI + L0 * 0.4,
        q = mesh(new THREE.SphereGeometry(0.13, 10, 8), M(['#a80f16', '#d01c22', '#e8393a'][L0], 0.6), cl2);
      const R0 = 0.2 - L0 * 0.07;
      q.position.set(Math.cos(a) * R0, Math.sin(a) * R0, 0.03 + L0 * 0.06);
      q.scale.set(1, 0.55, 0.45);
      q.rotation.z = a + PI / 2 + 0.3 * (i % 2);
      q.rotation.x = 0.5;
    }
  for (const a of [0.5, 1.0]) {
    const q = mesh(new THREE.SphereGeometry(0.2, 12, 8), M('#2f7a35', 0.5), cl2);
    q.scale.set(1, 0.3, 0.15);
    q.rotation.z = a;
    q.position.set(0.27 * Math.cos(a), 0.27 * Math.sin(a), -0.04);
  }
  const fan = new THREE.Group();
  {
    const n = 11;
    for (let i = 0; i < n; i++) {
      const g = new THREE.Shape(),
        a = 0.125;
      g.moveTo(-0.02, 0.25);
      g.lineTo(-Math.sin(a) * 0.95, 0.95);
      g.quadraticCurveTo(0, 1.05, Math.sin(a) * 0.95, 0.95);
      g.lineTo(0.02, 0.25);
      const h = new THREE.Group();
      const m = mesh(new THREE.ShapeGeometry(g, 6), M(i % 2 ? '#c8231c' : '#e2382b', 0.55, 0, { side: 2 }), h);
      for (const [y, r] of [
        [0.8, 0.045],
        [0.58, 0.03],
      ]) {
        const d = mesh(new THREE.CircleGeometry(r, 16), M('#fff8ee', 0.6, 0, { side: 2 }), h, 0);
        d.position.set(0, y, 0.008);
      }
      const v = mesh(new THREE.BoxGeometry(0.035, 0.9, 0.014), M('#e0b463', 0.4), h);
      v.position.set(0, 0.45, -0.01);
      h.position.z = i * 0.006;
      fan.add(h);
      h.i = i - (n - 1) / 2;
    }
    pecs[0][0].add(fan);
    fan.position.set(0.82, -0.04, 0.06);
  }
  return { defs, bodyM, jawM, jaw0, lengua, piezas, lids, pups, pecs, cas, clavel: cl2, fan, SH, NR, ym };
};

;
// Fans Of Tapas · adaptador · CUCHILLOS, LOS MODELOS: el negro forjado, la macheta y la navaja de Albacete. Cada uno monta su hoja, su filo, su
// mango y sus herrajes sobre `grupo` (X a lo largo desde la virola, Y a lo alto con el filo abajo) y devuelve el camino del filo, para el brillo.
'use strict';
FT.creaCuchillos = ({ cv, mesh, M, rnd }) => {
  const { PI } = FT;
  const forma = dibuja => { const s = new THREE.Shape(); dibuja(s); return s; };
  const extruye = (grupo, s, grosor, canto, material, z = 0) => {
    const m = mesh(new THREE.ExtrudeGeometry(s, { depth: grosor, bevelSize: canto, bevelThickness: canto, bevelSegments: 3, curveSegments: 24 }), material, grupo);
    m.position.z = z;
    return m;
  };
  const repite = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
  // acero usado: golpes de fragua, arañazos y, si `oxido`, alguna mancha
  function acero(largo, alto, claro, oscuro, oxido) {
    const t = cv(1024, 384, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h);
      q.addColorStop(0, oscuro); q.addColorStop(0.55, claro); q.addColorStop(1, oscuro);
      g.fillStyle = q; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 800; i++) {
        g.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${rnd() * 0.05})` : `rgba(0,0,0,${rnd() * 0.12})`;
        g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 18, 2 + rnd() * 9, rnd() * 3, 0, 7); g.fill();
      }
      for (let i = 0; i < 100; i++) {
        const x = rnd() * w, y = rnd() * h, l = 30 + rnd() * 130, a = (rnd() - 0.5) * 0.5;
        g.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.14})`; g.lineWidth = 0.6 + rnd();
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      for (let i = 0; i < (oxido ? 22 : 0); i++) {
        const x = rnd() * w, y = h * (0.05 + rnd() * 0.5), r = 6 + rnd() * 22, k = g.createRadialGradient(x, y, 0, x, y, r);
        k.addColorStop(0, 'rgba(120,58,24,.5)'); k.addColorStop(1, 'rgba(120,58,24,0)');
        g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    });
    return M('#fff', 0.3, 0.8, { map: repite(t, 1 / largo, 1 / alto), envMapIntensity: 1.5 });
  }
  function madera(color) {
    const t = cv(512, 160, (g, w, h) => {
      g.fillStyle = color; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        const y = rnd() * h;
        g.strokeStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '190,120,70'},${0.06 + rnd() * 0.16})`; g.lineWidth = 1 + rnd() * 3;
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 9, w * 0.6, y - 9, w, y + 4); g.stroke();
      }
    });
    return M('#fff', 0.48, 0, { map: repite(t, 0.45, 1.3) });
  }
  // el filo pulido: sin luces ni sombras, para que siempre sea lo más claro de la escena
  const pulido = new THREE.MeshBasicMaterial({ color: '#f7fcff', toneMapped: false });
  function remaches(grupo, xs, y, r, color) {
    for (const x of xs) { const m = mesh(new THREE.CylinderGeometry(r, r, 0.42, 18), M(color, 0.3, 0.9), grupo, 0); m.rotation.x = PI / 2; m.position.set(x, y, 0.02); }
  }
  // Banda clara de `ancho` a lo largo del camino del filo ([x, y] de la virola a la punta)
  function filo(grupo, camino, ancho, grosor) {
    const arriba = camino.map(([x, y], i) => { const k = 1 - i / (camino.length - 1); return [x, y + ancho * (0.25 + 0.75 * k)]; }).reverse();
    extruye(grupo, forma(s => { s.moveTo(...camino[0]); camino.slice(1).concat(arriba).forEach(p => s.lineTo(...p)); }), grosor, 0.004, pulido, -(grosor - 0.05) / 2);
  }
  // puntos de una recta hasta x1 y luego una curva hasta la punta
  function camino(y0, x1, y1, control, punta) {
    const curva = new THREE.QuadraticBezierCurve(new THREE.Vector2(x1, y1), new THREE.Vector2(...control), new THREE.Vector2(...punta));
    return [[0, y0], ...curva.getPoints(14).map(p => [p.x, p.y])];
  }
  const MODELOS = {
    negro(grupo) {
      extruye(grupo, forma(s => { s.moveTo(0, -0.1); s.lineTo(2.5, -0.1); s.quadraticCurveTo(3.6, 0.02, 4.05, 0.78); s.quadraticCurveTo(2.4, 1.12, 0, 1.12); }), 0.05, 0.02, acero(4, 1.2, '#4b5258', '#31363b'));
      extruye(grupo, forma(s => {
        s.moveTo(0.05, 0.3); s.bezierCurveTo(-0.6, 0.16, -1.3, 0.34, -2.1, 0.06); s.bezierCurveTo(-2.5, 0.16, -2.45, 0.86, -2.1, 0.96); s.bezierCurveTo(-1.4, 0.82, -0.7, 1.02, 0.05, 0.94);
      }), 0.2, 0.07, madera('#2a1810'), -0.08);
      remaches(grupo, [-0.45, -1.1, -1.75], 0.6, 0.075, '#b9924e');
      mesh(new THREE.BoxGeometry(0.2, 0.86, 0.36), M('#6f777d', 0.3, 0.95), grupo).position.set(0, 0.62, 0.02);
      return { borde: camino(-0.13, 2.5, -0.13, [3.64, 0], [4.09, 0.8]), ancho: 0.24 };
    },
    macheta(grupo) {
      const hoja = forma(s => {
        s.moveTo(0, -0.45); s.lineTo(3, -0.45); s.quadraticCurveTo(3.25, -0.42, 3.3, -0.2); s.lineTo(3.34, 1); s.quadraticCurveTo(3.3, 1.2, 3.05, 1.2); s.lineTo(0.15, 1.2); s.quadraticCurveTo(0, 1.16, 0, 0.95);
      });
      hoja.holes.push(new THREE.Path().absarc(2.92, 0.82, 0.13, 0, PI * 2, true));
      extruye(grupo, hoja, 0.07, 0.025, acero(3.4, 1.7, '#747e86', '#5a636a', true));
      extruye(grupo, forma(s => {
        s.moveTo(0.05, 0.24); s.bezierCurveTo(-0.7, 0.14, -1.4, 0.3, -2.05, 0.14); s.bezierCurveTo(-2.4, 0.2, -2.4, 0.84, -2.05, 0.9); s.bezierCurveTo(-1.4, 0.78, -0.7, 0.92, 0.05, 0.82);
      }), 0.24, 0.08, madera('#5b2f18'), -0.1);
      remaches(grupo, [-0.4, -1.05, -1.7], 0.53, 0.09, '#b9924e');
      return { borde: camino(-0.49, 3, -0.49, [3.28, -0.46], [3.34, -0.2]), ancho: 0.28 };
    },
    navaja(grupo) {
      extruye(grupo, forma(s => { s.moveTo(0, 0.12); s.lineTo(2.1, 0); s.quadraticCurveTo(3.5, 0.05, 4.25, 0.82); s.quadraticCurveTo(3.4, 0.62, 2.7, 0.82); s.lineTo(0, 0.86); }), 0.05, 0.018, acero(4.2, 1, '#8d979f', '#6d767d'));
      extruye(grupo, forma(s => {
        s.moveTo(0.1, 0.14); s.bezierCurveTo(-0.8, 0.02, -1.6, -0.02, -2.5, -0.5); s.bezierCurveTo(-2.75, -0.45, -2.7, -0.1, -2.5, 0.05); s.bezierCurveTo(-1.8, 0.62, -0.9, 0.86, 0.1, 0.86);
      }), 0.22, 0.075, madera('#1d120d'), -0.09);
      const laton = M('#caa04e', 0.24, 0.95, { envMapIntensity: 1.2 });
      mesh(new THREE.BoxGeometry(0.42, 0.86, 0.42), laton, grupo).position.set(0.02, 0.5, 0.02);
      const aro = mesh(new THREE.BoxGeometry(0.16, 0.86, 0.42), laton, grupo); aro.position.set(-1.25, 0.33, 0.02); aro.rotation.z = 0.2;
      remaches(grupo, [-0.5, -0.9], 0.44, 0.06, '#e2bd6a');
      return { borde: camino(0.09, 2.1, -0.03, [3.55, 0.02], [4.29, 0.85]), ancho: 0.2 };
    },
  };
  return {
    monta(cual, grupo) { const m = MODELOS[cual](grupo); filo(grupo, m.borde, m.ancho, 0.11); return m.borde; },
  };
};

;
// Fans Of Tapas · adaptador · CUCHILLO, LA FORMA: monta el modelo elegido (`pon`), le pone un destello que recorre el filo, y mide la hoja
// (de lado a lado y hasta la punta) tal como cae sobre la mesa, para que el pez la esquive.
'use strict';
FT.creaFormaCuchillo = ({ sc, cv, mesh, M, rnd }) => {
  const CAIDA = 0.42;   // lo tumbada que cae la hoja
  const grupo = new THREE.Group(), dentro = new THREE.Group();
  sc.add(grupo); grupo.add(dentro);
  const modelos = FT.creaCuchillos({ cv, mesh, M, rnd }), montados = {}, hoja = { x0: 0, x1: 0, top: 0 };
  let puesto = null;
  // de largo hacia arriba en la mesa, y de alto hacia la cámara
  dentro.matrixAutoUpdate = false;
  dentro.matrix.makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0));
  function pon(cual) {
    if (!montados[cual]) { const g = new THREE.Group(); dentro.add(g); montados[cual] = { g, borde: modelos.monta(cual, g) }; }
    if (puesto) puesto.g.visible = false;
    puesto = montados[cual]; puesto.g.visible = true;
    grupo.position.set(0, 0, 0); grupo.rotation.set(0, CAIDA, 0); grupo.updateMatrixWorld(true);
    const caja = new THREE.Box3().setFromObject(puesto.g.children[0]);
    Object.assign(hoja, { x0: caja.min.x, x1: caja.max.x, top: caja.max.y });
  }

  const estrella = cv(128, 128, g => {
    const q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.16, 'rgba(235,248,255,.65)'); q.addColorStop(0.5, 'rgba(200,232,255,.12)'); q.addColorStop(1, 'rgba(200,232,255,0)');
    g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#fff';
    for (const a of [0, Math.PI / 2]) { g.save(); g.translate(64, 64); g.rotate(a); g.beginPath(); g.moveTo(-62, 0); g.quadraticCurveTo(0, -5, 62, 0); g.quadraticCurveTo(0, 5, -62, 0); g.fill(); g.restore(); }
  });
  const destello = new THREE.Sprite(new THREE.SpriteMaterial({ map: estrella, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  destello.visible = false; dentro.add(destello);
  pon(FT.CUCHILLOS[0].id);
  return {
    grupo, caida: CAIDA, hoja, pon,
    // k de 0 (junto al mango) a 1 (en la punta); fuera de ahí no se ve
    brilla(k) {
      destello.visible = k > 0 && k < 1;
      if (!destello.visible) return;
      const { borde } = puesto, i = k * (borde.length - 1), a = borde[Math.floor(i)], b = borde[Math.min(borde.length - 1, Math.floor(i) + 1)], r = i % 1;
      const x = k < 1 / borde.length ? a[0] : FT.lerp(a[0], b[0], r);
      destello.position.set(x, FT.lerp(a[1], b[1], r), 0.1);
      destello.scale.setScalar(0.5 + 1.5 * Math.sin(k * Math.PI));
    },
  };
};

;
// Fans Of Tapas · adaptador · PARTÍCULAS DE LA MESA: las virutas de madera de cada tajo, las burbujas que suelta el boquerón y las marcas
// que el cuchillo va dejando en la tabla (las últimas 220).
'use strict';
FT.creaParticulas = ({ sc, cv, mesh, M, rnd }, reloj) => {
  const { cl, sm } = FT, VIRUTAS = 14, MARCAS = 220;
  const virutas = Array.from({ length: VIRUTAS }, () => mesh(new THREE.BoxGeometry(0.13, 0.035, 0.03), M('#e2b878', 0.7)));
  const pompa = cv(128, 128, g => {
    const q = g.createRadialGradient(64, 64, 20, 64, 64, 62);
    [[0, 'rgba(210,240,255,.12)'], [0.8, 'rgba(190,230,255,.4)'], [0.95, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']].forEach(([a, c]) => q.addColorStop(a, c));
    g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(42, 38, 13, 7, -0.7, 0, 7); g.fill();
  });
  const burbujas = Array.from({ length: 14 }, () => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: pompa, transparent: true, depthWrite: false, toneMapped: false }));
    m.visible = false; sc.add(m); return { m, t: 9 };
  });
  // una muesca fina: el labio de madera levantada, la madera clara de dentro y la rendija; se afila en las puntas
  const muesca = cv(96, 768, (g, w, h) => {
    const PASOS = 70, puntos = Array.from({ length: PASOS + 1 }, (_, i) => {
      const u = i / PASOS;
      return [w / 2 + Math.sin(u * 5) * 1.2 + (rnd() - 0.5) * 1.1, u * h, 2.2 * Math.sin(FT.PI * Math.min(1, u * 0.96 + 0.02)) ** 0.55];
    });
    const tira = (dx, k, color) => {
      g.fillStyle = color; g.beginPath();
      puntos.forEach(([x, y, a]) => g.lineTo(x + dx - a * k, y));
      puntos.slice().reverse().forEach(([x, y, a]) => g.lineTo(x + dx + a * k, y));
      g.fill();
    };
    tira(0, 2.1, 'rgba(238,200,140,.12)'); tira(1.65, 0.75, 'rgba(255,226,172,.54)'); tira(0, 0.95, 'rgba(214,160,96,.6)'); tira(-0.92, 0.42, 'rgba(92,52,22,.38)');
  });
  const tinta = new THREE.MeshBasicMaterial({ map: muesca, transparent: true, depthWrite: false });
  const marcas = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 1), tinta, MARCAS), molde = new THREE.Object3D();
  marcas.count = 0; marcas.position.z = 0.012; marcas.frustumCulled = false; sc.add(marcas);
  let hechas = 0, turno = 0;

  function mueveViruta(c, i, x, y, d) {
    const a = i * 2.4, r = 1.2 + (i % 5) * 0.5;
    c.visible = d < 0.55;
    c.position.set(x + Math.cos(a) * r * d * 1.6, y + (i / VIRUTAS) * 3.4 + Math.sin(a) * r * d, 0.05 + Math.max(0, d * 4 - d * d * 8) * (0.6 + (i % 3) * 0.3));
    c.rotation.set(a + d * 9, a * 2 + d * 7, a);
  }
  function mueveBurbuja(u, dt) {
    u.t += dt; u.m.visible = u.t < 1.3;
    if (!u.m.visible) return;
    u.m.position.set(u.x - u.t * u.a, u.y + u.t * u.b + 0.1 * Math.sin(u.t * 6), u.z + u.t);
    u.m.scale.setScalar(u.s * sm(cl(u.t * 5)) * (u.t > 1.2 ? 1 + (u.t - 1.2) * 6 : 1));
    u.m.material.opacity = u.t > 1.2 ? cl(1 - (u.t - 1.2) * 10) : 1;
  }
  return {
    marca(x, y) {
      molde.position.set(cl(x, -7.2, 7.2), cl(y, -2.3, 2.3), 0);
      molde.rotation.set(0, 0, (Math.random() - 0.5) * 0.09);
      molde.scale.set(0.8 + Math.random() * 0.4, 2.3 + Math.random() * 0.7, 1);
      molde.updateMatrix(); marcas.setMatrixAt(hechas % MARCAS, molde.matrix);
      hechas++; marcas.count = Math.min(MARCAS, hechas); marcas.instanceMatrix.needsUpdate = true;
    },
    limpiaMarcas() { hechas = 0; marcas.count = 0; },
    burbujea(p) {
      for (let k = 0; k < 2; k++) Object.assign(burbujas[turno++ % burbujas.length], { x: p.x - 0.1, y: p.y, z: p.z + 0.3, t: 0, s: 0.2 + Math.random() * 0.35, a: 0.5 + Math.random() * 0.7, b: 0.4 + Math.random() * 1.2 });
    },
    // golpe: { x, y, t } del último tajo
    paso(dt, golpe) {
      virutas.forEach((c, i) => mueveViruta(c, i, golpe.x, golpe.y, reloj.t - golpe.t));
      burbujas.forEach(u => mueveBurbuja(u, dt));
    },
  };
};

;
// Fans Of Tapas · adaptador · EL CUCHILLO SE MUEVE: acecha debajo del pez enseñando la hoja, se levanta cuando se acerca una bola, cae de golpe,
// se queda clavado temblando y vuelve a acechar. Nunca pasa por encima del pez. `donde()` dice dónde está ahora; la esquiva puede bajarlo un
// poco (`tajo.y`) si el pez no cabe doblándose.
'use strict';
FT.creaCuchillo = ({ grupo, hoja, caida, brilla, pon }, reloj) => {
  const { cl, lerp, sm } = FT, ENTRA = 0.055, CLAVADO = 0.2, FUERA = 0.38, ENSENA = 1.12;   // segundos; y lo tumbado que se le ve al acechar
  const tajo = { x: 1.2, y: -4.4, t: -9, modo: null, lado: 1 };
  let amenaza = 0, destello = 2;
  const acecho = () => ({ x: cl(tajo.x, -3.4, 3.4), y: lerp(-6.1, -5.35, amenaza) - hoja.top + 4.05, z: 1.5 + 0.5 * amenaza });
  function donde() {
    const d = reloj.t - tajo.t;
    if (d < ENTRA) { const k = 1 - (d / ENTRA) ** 2; return { x: tajo.x, y: tajo.y - 2.6 * k, z: 1.5 * k }; }
    if (d < CLAVADO) return { x: tajo.x, y: tajo.y, z: 0 };
    const baja = sm(cl((d - CLAVADO) / (FUERA - CLAVADO))), a = acecho();
    if (baja < 1) return { x: tajo.x, y: tajo.y - 3.6 * baja, z: 1.3 * baja };
    const vuelve = sm(cl((d - FUERA) / 0.3));
    return { x: lerp(tajo.x, a.x, vuelve), y: lerp(tajo.y - 3.6, a.y, vuelve), z: lerp(1.3, a.z, vuelve) };
  }
  // en la portada: la punta delante de la cara del pez, y cada poco un destello por el filo
  function posa(dt) {
    const T = 0.16, k = 0.05 * Math.sin(reloj.t * 1.3), a = T + k;
    destello = destello > 5 ? 0 : destello + dt / 0.6; brilla(destello);
    grupo.position.set(-3.55 - Math.sin(a) * hoja.top, -0.35 - Math.cos(a) * hoja.top, 0.9);
    grupo.rotation.set(0, ENSENA, -a);
  }
  return {
    posa,
    hoja, tajo, donde, pon,
    edad: () => reloj.t - tajo.t,
    ver(si) { grupo.visible = si; },
    // bajo: el pez ha brincado y la hoja le pasa por debajo
    clava(x, punta, bajo = false) { Object.assign(tajo, { x: x - (hoja.x0 + hoja.x1) / 2, y: punta - hoja.top, t: reloj.t, modo: null, bajo }); amenaza = 0; destello = 2; },
    // falta: pulsos hasta la próxima bola (Infinity si no hay). Al levantarse, un destello le recorre el filo
    paso(dt, falta) {
      const d = reloj.t - tajo.t, c = donde(), alza = d > FUERA && falta < 1.3;
      if (alza && amenaza < 0.05) destello = 0;
      amenaza += ((alza ? 1 : 0) - amenaza) * Math.min(1, dt * 11);
      destello += dt / 0.42; brilla(destello);
      const ensena = sm(cl((d - 0.26) / 0.3)), tiembla = d < CLAVADO ? 0.045 * Math.sin(d * 105) * (1 - d / CLAVADO) : 0;
      grupo.position.set(c.x, c.y, c.z);
      grupo.rotation.set(0, lerp(caida, ENSENA, ensena), tiembla - 0.16 * ensena + 0.012 * amenaza * Math.sin(reloj.t * 38));
    },
  };
};

;
// Fans Of Tapas · adaptador · ESQUIVA DE VERDAD: mira qué parte del cuerpo pisaría la hoja y dobla el cuerpo alrededor de la punta. Dos
// formas: «sube» lo arquea por encima y «aparta» ladea lo que queda por debajo (cuando baila de pie). Si no cabe, baja el cuchillo.
'use strict';
FT.creaEsquiva = ({ defs }, cuchillo) => {
  const MAXIMO = 1.9, AIRE = 0.2, hoja = cuchillo.hoja, tajo = cuchillo.tajo;
  const d = { a: 0, modo: 'sube', lado: 1, x: 0, medio: 0, punta: -99 };
  const cadaPunto = f => { for (const [g] of defs) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) f(a, i); } };

  function desvia(o) {
    if (d.a < 0.002) return o;
    if (d.modo === 'sube') { const u = Math.max(0, Math.abs(o.x - d.x) - d.medio) / (1 + 0.85 * d.a); o.y += d.a * Math.exp(-u * u); }
    else { const u = Math.max(0, o.y - d.punta - AIRE) / 1.7; o.x += d.lado * d.a * Math.exp(-u * u); }
    return o;
  }
  // cuánto habría que subir, o ladear a cada lado, para que nada quede dentro de la hoja
  function mideChoque(x0, x1, punta) {
    const c = { sube: 0, der: 0, izq: 0 };
    cadaPunto((a, i) => {
      const x = a[i], y = a[i + 1];
      if (y >= punta) return;
      if (x > x0 && x < x1) c.sube = Math.max(c.sube, punta - y);
      c.der = Math.max(c.der, x1 - x); c.izq = Math.max(c.izq, x - x0);
    });
    return c;
  }
  // se elige una vez por tajo, para que no cambie de idea a mitad
  function eligeModo(c) {
    if (tajo.modo) return;
    tajo.modo = c.sube <= Math.min(c.der, c.izq) + 0.4 ? 'sube' : 'aparta';
    tajo.lado = c.der < c.izq ? 1 : -1;
    if (d.a > 0.05 && d.modo !== tajo.modo) d.a = 0;
  }
  // devuelve false si no cabe ni apartándose: entonces baja el cuchillo y el pez se queda quieto
  function dobla(c) {
    eligeModo(c);
    let q = tajo.modo === 'sube' ? c.sube : tajo.lado > 0 ? c.der : c.izq;
    if (q > MAXIMO && tajo.modo !== 'sube') { tajo.y -= c.sube; return false; }
    if (q > MAXIMO) { tajo.y -= q - MAXIMO; q = MAXIMO; }
    d.modo = tajo.modo; d.lado = tajo.lado; d.a = Math.max(d.a, q);
    return true;
  }
  return {
    desvia,
    calcula(dt) {
      d.a *= Math.exp(-dt * 7);
      if (cuchillo.tajo.bajo || cuchillo.edad() >= 0.38) return;   // con el pez en el aire no hay nada que doblar
      const c = cuchillo.donde(), x0 = c.x + hoja.x0 - AIRE, x1 = c.x + hoja.x1 + AIRE, punta = c.y + hoja.top;
      const choque = mideChoque(x0, x1, punta + AIRE);
      if (!choque.sube && d.a < 0.002) return;
      if (choque.sube && !dobla(choque)) return;
      Object.assign(d, { x: (x0 + x1) / 2, medio: (x1 - x0) / 2, punta });
    },
    // último seguro: si con todo doblado aún queda algo dentro de la hoja, la hoja baja
    asegura() {
      if (cuchillo.tajo.bajo || cuchillo.edad() >= 0.38) return;   // con el pez en el aire no hay nada que doblar
      const c = cuchillo.donde();
      let hondo = 0;
      cadaPunto((a, i) => { if (a[i] > c.x + hoja.x0 - 0.05 && a[i] < c.x + hoja.x1 + 0.05) hondo = Math.max(hondo, c.y + hoja.top + 0.05 - a[i + 1]); });
      tajo.y -= hondo;
    },
  };
};

;
// Fans Of Tapas · adaptador · EL GOLPE: cae el cuchillo donde has tocado y el boquerón lo esquiva a su manera, según qué parte del cuerpo iba
// a pisar. Qué toca hacer lo decide FT.esquivaDe; aquí se mide el roce y se mueve todo. `doblado`: a prueba, dobla cola y cabeza.
'use strict';
FT.creaGolpe = ({ postura, cuchillo, particulas, sonido, L, doblado }) => {
  const { cl } = FT, dePie = () => Math.abs(Math.sin(postura.P.yaw)) > 0.85;
  // cuánto le ha rozado el toque (0 a 1) y en qué parte del cuerpo
  function roce(m) {
    const P = postura.P, s = (m.x - P.x) / (L * P.len) + 0.42;
    if (dePie()) return { toca: Math.abs(m.x - P.x) < 1.4, cerca: 1 - Math.abs(m.x - P.x) / 1.9, dePie: true, s };
    return { toca: s > -0.12 && s < 1.15 && m.y > P.y - 1.3, cerca: cl(1 - Math.abs(m.y - P.y) / 1.7), dePie: false, s };
  }
  function clava(x, punta, brinco) {
    cuchillo.clava(x, punta, brinco || postura.haciendo === 'brinco'); particulas.marca(x, punta - 1.4); sonido.toca('corte');
  }
  return {
    clava,
    // m: dónde has tocado, en la mesa. Devuelve el roce
    da(m, zapateado = false) {
      const girando = postura.haciendo === 'pirueta', r = roce(m), g = FT.golpeDe(m.y, postura.P.y, r.dePie);
      const { que, brinco, punta } = FT.esquivaDe({ ...r, ...g, pez: postura.P.y, doblado: doblado && !girando, zapateado, azar: Math.random() });
      // en mitad de una pirueta solo lo cambia el brinco: si no, la hoja lo cruzaría
      if (que && (brinco || !girando)) postura.esquiva[que](que === 'baila' ? m.x : r.s);
      clava(m.x, punta, brinco);
      return r;
    },
  };
};

;
// Fans Of Tapas · adaptador · POSTURA: cómo está puesto el boquerón. Una postura es una lista de números (dónde está, cuánto se arquea, los
// párpados, la boca…): la de base, según el momento de la canción, más un movimiento por encima (esquivas y vaciles), escrito en claves
// [cuándo, cuánto dura, { número: valor }]; null es «vuelve a la base».
'use strict';
FT.creaPostura = reloj => {
  const { PI, cl, lerp, sm, atras } = FT;
  const QUIETO = { x: 0, y: 0, z: 0.5, yaw: 0, pitch: 0, arch: 0, wave: 1.1, wy: 0.5, tz: 0, hz: 0, ty: 0, hy: 0, roll: 0, twist: 0, len: 1, lid: 0.22, mouth: 0, look: 0, ly: 0,
    fan: 0, ps: 0.35, wink: 0, sl: 0.25, low: 0.15, smile: 0.4, tong: 0, beat: 0, zoom: 0, sh: 0, cas: 0, cla: 0,
    dc: 0, dcEn: 0.85, dh: 0, dhEn: 0.3 };   // cuánto dobla la cola y la cabeza hacia arriba (radianes) y por dónde
  const MODOS = {
    normal: {},
    tablao: { yaw: -PI / 2, len: 0.8, y: 0.55, wave: 2.4, wy: 0.2, ps: 1.2, cas: 1, cla: 1, smile: 1 },   // de pie, con castañuelas y clavel
    portada: { x: 0.1, y: -0.1, z: 0.7, arch: -0.45, hz: -0.12, wave: 0, lid: 0.62, sl: 0.5, low: 0.45, smile: 0.95, look: -0.6, fan: 1, ps: 2.1, cla: 1 },   // te reta con el abanico
    solo: { mouth: 1.1, beat: 1, hz: -0.9, cla: 1, wave: 1.6, lid: 0.12, smile: 0.7 },   // cantando
  };
  const SUAVES = new Set(['lid', 'fan', 'roll', 'z', 'yaw', 'zoom', 'wink', 'mouth', 'low', 'cas', 'cla']);   // los demás se pasan un poco y vuelven
  const DOBLEZ = 1.75;
  const casa = { x: 0, y: 0 };
  let modo = 'normal', base = { ...QUIETO }, P = { ...QUIETO }, mov = null;
  const vuelta = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; };
  const nul = (...c) => Object.fromEntries(c.map(x => [x, null]));

  function objetivo(combo) {
    const b = { ...QUIETO, x: casa.x, y: casa.y, ...MODOS[modo] };
    if (combo >= 20) Object.assign(b, { lid: 0.02, mouth: Math.max(b.mouth, 0.35), beat: 1, smile: 0 });   // empieza a sudar
    return b;
  }
  const EN_EL_AIRE = new Set(['brinco', 'agotado', 'pillado']);   // lo único que interrumpe un brinco: lo demás lo bajaría sobre la hoja
  function mueve(claves, nombre) {
    if (mov && mov.nombre === 'brinco' && !EN_EL_AIRE.has(nombre)) return;
    const de = { ...P, roll: vuelta(P.roll) }, cambia = new Set(claves.flatMap(k => Object.keys(k[2])));
    // lo que estaba moviendo el anterior y este no toca, vuelve a su sitio
    for (const c of mov ? mov.cambia : []) if (!cambia.has(c)) { cambia.add(c); claves = [[0, 0.15, { [c]: null }], ...claves]; }
    mov = { t0: reloj.t, claves, cambia, de, fin: Math.max(...claves.map(k => k[0] + k[1])), nombre };
  }
  function aplica(c, valor, q) {
    let desde = P[c], hasta = valor;
    if (valor === null) {
      hasta = base[c];
      if (c === 'roll') desde = vuelta(desde);
      if (c === 'yaw') desde = hasta + vuelta(desde - hasta);
    }
    P[c] = lerp(desde, hasta, q >= 1 ? 1 : SUAVES.has(c) ? sm(q) : atras(q));
  }
  function dobla(cuanto, donde, en, gesto) {
    if (P[cuanto] < 0.1) P[donde] = en;   // el pliegue nace en su sitio, no viaja por el cuerpo
    mueve([[0, 0.055, { [cuanto]: DOBLEZ, [donde]: en, wave: 0.12, arch: 0, ...gesto }], [0.4, 0.2, nul(cuanto, 'wave', 'arch', ...Object.keys(gesto))], [0.6, 0.01, nul(donde)]], cuanto === 'dc' ? 'cola' : 'cabeza');
  }
  const esquiva = {
    torero: () => mueve([[0, 0.09, { arch: -0.9, wave: 0.2, lid: 0, look: 0.5, smile: 0.9 }], [0.36, 0.3, nul('arch', 'wave', 'lid', 'look', 'smile')]], 'torero'),
    cola: () => mueve([[0, 0.08, { ty: -2.6, look: 0.8, wave: 0.2 }], [0.34, 0.3, nul('ty', 'wave', 'look')]], 'cola'),
    cabeza: () => mueve([[0, 0.08, { x: P.x + 0.5, look: -1, lid: 0, wave: 0.2, mouth: 0.4 }], [0.36, 0.3, nul('x', 'look', 'lid', 'wave', 'mouth')]], 'cabeza'),
    // como en el vídeo: levanta la parte a la que va el cuchillo
    alzaCola: () => mueve([[0, 0.09, { ty: -2.6, tz: -1.9, look: 0.8, wave: 0.15, lid: 0 }], [0.36, 0.3, nul('ty', 'tz', 'wave', 'look', 'lid')]], 'cola'),
    alzaCabeza: () => mueve([[0, 0.09, { hy: 2.4, hz: 1.7, x: P.x + 0.25, look: -1, lid: 0, wave: 0.15, mouth: 0.45 }], [0.36, 0.3, nul('hy', 'hz', 'x', 'look', 'lid', 'wave', 'mouth')]], 'cabeza'),
    // dobla solo la parte a la que va el cuchillo, de golpe, y la hoja cae donde estaba; el resto del cuerpo ni se mueve. `s`: dónde cae
    doblaCola: s => dobla('dc', 'dcEn', cl(s - 0.16, 0.6, 0.9), { look: 0.9, lid: 0 }),
    doblaCabeza: s => dobla('dh', 'dhEn', cl(s + 0.2, 0.26, 0.38), { look: -0.6, lid: 0, mouth: 0.3 }),
    // salta en el sitio para que la hoja le pase por debajo
    brinco: () => mueve([[0, 0.05, { z: 2.7, wave: 0.25, arch: -0.3, lid: 0, look: 0.6 }], [0.4, 0.18, nul('z', 'wave', 'arch', 'lid', 'look')]], 'brinco'),
    salto: () => mueve([[0, 0.09, { z: 1.1, wave: 0.3 }], [0.03, 0.4, { roll: -2 * PI }], [0.34, 0.16, nul('z', 'wave')], [0.46, 0.05, nul('roll')]], 'salto'),
    pirueta: () => mueve([[0.2, 0.12, { z: 2.4, wave: 0.2, smile: 1.4, cla: 1 }], [0.22, 0.52, { roll: -4 * PI }], [0.24, 0.5, { yaw: P.yaw - 2 * PI }], [0.66, 0.12, nul('z', 'wave')],
      [0.76, 0.04, nul('roll', 'yaw')], [0.9, 0.12, { wink: 1 }], [1.5, 0.25, nul('wink', 'smile', 'cla')]], 'pirueta'),
    baila(tx) {
      const l = tx < P.x ? 1 : -1;
      casa.x = cl(P.x + l * 0.6, -2.4, 2.4);
      mueve([[0, 0.12, { x: casa.x, arch: 0.3 * l }], [0.3, 0.3, nul('x', 'arch')]], 'baila');
    },
  };
  const vaciles = {
    lengua: () => mueve([[0, 0.13, { mouth: 0.62, tong: 1, lid: 0.55, sl: 0.4, low: 0.5, smile: 1.2 }], [0.95, 0.15, nul('mouth', 'tong', 'lid', 'sl', 'low', 'smile')]], 'vacila'),
    guino: () => mueve([[0, 0.15, { smile: 1.3, low: 0.5, sl: 0.4 }], [0.15, 0.1, { wink: 1 }], [0.5, 0.12, nul('wink')], [0.75, 0.2, nul('smile', 'low', 'sl')]], 'vacila'),
    bosteza: () => mueve([[0, 0.3, { mouth: 1.25, lid: 0.8, hz: -0.5 }], [0.9, 0.2, nul('mouth', 'lid', 'hz')]], 'vacila'),
    abanico: () => mueve([[0, 0.25, { fan: 1, ps: 2.1, lid: 0.62, arch: -0.5, wave: 0.4, look: -0.7 }], [1.35, 0.25, nul('fan', 'ps', 'lid', 'arch', 'wave', 'look')]], 'vacila'),
    no: () => mueve([[0, 0.15, { sh: 1, lid: 0.5, sl: 0.45, low: 0.45, smile: 1 }], [1.15, 0.2, nul('sh', 'lid', 'sl', 'low', 'smile')]], 'vacila'),
  };
  let ultimo = '';
  return {
    casa, esquiva,
    get P() { return P; },
    get modo() { return modo; },
    get haciendo() { return mov && mov.nombre; },
    ponModo(m) { modo = m; casa.x = casa.y = 0; },
    descansa() { this.ponModo('normal'); mov = null; },
    // hace uno al azar, sin repetir el último, y devuelve cuál (de pie no puede sacar el abanico)
    vacila() {
      if (mov && mov.nombre === 'brinco') return null;   // en el aire no se vacila: bajaría encima de la hoja
      const puede = Object.keys(vaciles).filter(x => x !== ultimo && !(modo === 'tablao' && x === 'abanico'));
      ultimo = puede[Math.floor(Math.random() * puede.length)];
      vaciles[ultimo]();
      return ultimo;
    },
    reverencia: () => mueve([[0, 0.25, { hz: 1.1, arch: 0.5, lid: 0.5 }], [0.95, 0.25, nul('hz', 'arch', 'lid')]], 'reverencia'),
    // al acabar la canción: agotado en la tabla, jadeando; si nadie lo corta, guiña un ojo y se va
    agotado: () => mueve([[0, 0.5, { x: 0, y: 0, z: 0.42, yaw: 0, len: 1, hz: 0.25, arch: 0.12, wave: 0.25, lid: 0.5, sl: -0.25, mouth: 0.7, beat: 1, smile: 0, cla: 0, cas: 0, tong: 0.5 }], [60, 0, {}]], 'agotado'),
    pillado: () => mueve([[0, 0.2, { zoom: 0.6, lid: 0, mouth: 1.2, low: 0, smile: 0, cla: 1 }], [1, 0.3, { mouth: 0, hz: 1.2, lid: 0.6, smile: 1.3 }], [1.7, 0.12, { wink: 1 }], [2.1, 0.12, { wink: 0 }],
      [2.5, 0.35, nul('zoom', 'lid', 'mouth', 'low', 'smile', 'cla', 'hz', 'wink')]], 'pillado'),
    paso(dt, combo) {
      const meta = objetivo(combo), k = 1 - Math.exp(-dt * 9);
      for (const c in meta) base[c] = lerp(base[c], meta[c], k);
      P = { ...base };
      if (!mov) return;
      const t = reloj.t - mov.t0;
      for (const c of mov.cambia) P[c] = mov.de[c];
      for (const [cuando, dura, valores] of mov.claves) if (t >= cuando) for (const c in valores) aplica(c, valores[c], cl((t - cuando) / dura));
      if (t > mov.fin) mov = null;
    },
  };
};

;
// Fans Of Tapas · adaptador · EL PEZ SE MUEVE: de la postura (números) a la malla. Cada imagen dobla la espina, abre la mandíbula, coloca
// todos los puntos del cuerpo, los aparta del cuchillo (esquiva.js) y pega encima ojos, aletas, clavel, castañuelas, abanico y lengua.
'use strict';
FT.creaMovimientoPez = ({ pez, espina, esquiva, L }) => {
  const { PI, cl, lerp, sm } = FT, { at, dobla, fr, SM, N } = espina;
  const { defs, bodyM, jawM, jaw0, lengua, piezas, lids, pups, pecs, cas, clavel, fan, SH, NR, ym } = pez;
  const v = new THREE.Vector3(), mt = new THREE.Matrix4(), JX = SH * L, JY = ym(SH);   // JX, JY: la bisagra de la boca

  // el bamboleo de cada pulso, encima de la postura
  function alCompas(P, b) {
    P.ph = b * PI;
    P.z += 0.04 * Math.abs(Math.sin((b * PI) / 2));
    P.len *= 1 + 0.015 * Math.sin(b * PI);
    P.yaw += 0.05 * Math.sin((b * PI) / 2) * P.wave;
    P.y += 0.08 * Math.sin((b * PI) / 2) * P.wave;
    P.hz += P.sh * 2.1 * Math.sin(b * PI);
  }
  function abreBoca(abierta) {
    const q = jawM.src;
    for (let i = 0; i < q.length; i += 3) {
      const a = abierta * sm(cl((SH + 0.03 - jaw0[i]) / 0.06)), c = Math.cos(a), d = Math.sin(a), X = jaw0[i] * L - JX, Y = jaw0[i + 1] - JY;
      q[i] = (JX + X * c - Y * d) / L; q[i + 1] = JY + X * d + Y * c;
    }
  }
  // la sonrisa sube la comisura
  const sonrisa = (s, y, P) => { const q = (s - SH) / 0.045, w = (y - JY) / 0.17; return P.smile * 0.13 * Math.exp(-q * q - w * w); };
  function colocaCuerpo(P) {
    for (const [g, s] of defs) {
      const a = g.attributes.position.array, boca = g === bodyM.geometry || g === jawM.geometry;
      for (let i = 0; i < a.length; i += 3) {
        const y = s[i + 1] + (boca && s[i] < 0.2 ? sonrisa(s[i], s[i + 1], P) : 0);
        at(s[i], y, s[i + 2], v);
        a[i] = v.x; a[i + 1] = v.y; a[i + 2] = Math.max(0.015, v.z);   // nunca por debajo de la tabla
      }
    }
  }
  function apartaCuerpo() {
    for (const [g] of defs) {
      const a = g.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) { esquiva.desvia(v.set(a[i], a[i + 1], a[i + 2])); a[i] = v.x; a[i + 1] = v.y; }
      g.attributes.position.needsUpdate = true;
      g.computeVertexNormals();
    }
  }
  // la costura del lomo: la primera y la última columna son la misma línea y comparten normal
  function alisaCostura(o) {
    const n = o.geometry.attributes.normal.array;
    for (let i = 0; i <= o.ns; i++) for (let k = 0; k < 3; k++) { const a = i * (NR + 1) * 3 + k, c = a + NR * 3; n[a] = n[c] = (n[a] + n[c]) / 2; }
  }
  function pegaPiezas() {
    for (const g of piezas) {
      const [s, y, z, l] = g.u, f = fr[Math.round((s / SM) * N)], e = s < 0.1 ? 1.2 : 1;
      esquiva.desvia(at(s, y, z * l, v));
      mt.makeBasis(f.T.clone().multiplyScalar(e), f.N.clone().multiplyScalar(e), f.B.clone().multiplyScalar(e * l));
      mt.setPosition(v);
      g.matrix.copy(mt); g.matrixWorldNeedsUpdate = true;
    }
  }
  function ojos(P, t) {
    const parpadeo = t % 2.7 > 2.6 ? 1 : 0;
    for (const [a, o] of lids) {
      a.rotation.x = lerp(-1.15, 0.62, Math.max(P.lid, parpadeo, P.wink * 1.35)); a.rotation.z = P.sl * (1 - P.wink);
      o.rotation.x = lerp(1.2, -0.15, Math.max(P.low, P.wink * 1.05)); o.rotation.z = -P.sl * 0.4;
    }
    for (const [p] of pups) { p.position.x = P.look * 0.05; p.position.y = P.ly * 0.05; }
  }
  function aletas(P, b) {
    const f = Math.sin(b * PI);
    pecs.forEach(([h], i) => {
      h.rotation.set(0, -0.35 - 0.22 * f * (P.fan > 0.1 && !i ? 0.4 : 1), 0);
      h.rotation.z = i ? -0.3 : lerp(-0.3, P.ps > 1 ? 0.95 + 0.16 * f : -0.3, cl((P.ps - 0.35) / 1.75));
    });
    fan.visible = P.fan > 0.02; fan.scale.setScalar(0.001 + 1.4 * Math.max(0, P.fan)); fan.rotation.set(-0.15, 0.25 * f, -1.1 + 0.25 * f);
    for (const h of fan.children) h.rotation.z = -h.i * 0.25 * P.fan;
  }
  function adornos(P, b) {
    for (const c of cas) {
      c.visible = P.cas > 0.05; c.scale.setScalar(0.95 * Math.max(0.01, P.cas));
      for (const h of c.v) h.rotation.x = -h.l * 0.3 * Math.abs(Math.sin(b * 2 * PI));
    }
    clavel.visible = P.cla > 0.05; clavel.scale.setScalar(Math.max(0.01, P.cla) * 1.25);
  }
  function sacaLengua(P, t, boca) {
    const X = -0.42 - 0.3 * P.tong, g = boca * 0.72 + 0.12 * P.tong * Math.sin(t * 34), c = Math.cos(g), d = Math.sin(g), f = fr[8];
    lengua.position.copy(esquiva.desvia(at((JX + X * c) / L, JY + X * d, 0, v)));
    mt.makeBasis(f.T.clone().multiplyScalar(c).addScaledVector(f.N, d), f.N.clone().multiplyScalar(c).addScaledVector(f.T, -d), f.B);
    lengua.quaternion.setFromRotationMatrix(mt);
    lengua.scale.set(0.3 + 0.22 * P.tong, 0.05 + 0.05 * P.tong, 0.13);
    lengua.visible = boca > 0.12;
  }
  return {
    // P: la postura de ahora; b: el compás, en pulsos; t: el reloj, en segundos
    paso(dt, P, b, t) {
      alCompas(P, b);
      dobla(P);
      const boca = Math.max(0, P.mouth * (0.62 + 0.3 * Math.cos(b * 2 * PI) * P.beat));
      abreBoca(boca); colocaCuerpo(P);
      esquiva.calcula(dt); apartaCuerpo(); esquiva.asegura();
      alisaCostura(bodyM); alisaCostura(jawM);
      pegaPiezas(); ojos(P, t); aletas(P, b); adornos(P, b); sacaLengua(P, t, boca);
    },
  };
};

;
// Fans Of Tapas · adaptador · CORTE: parte una malla por un plano y devuelve las dos mitades, cada una con su tapa (el interior, en el grupo de material 1). Una
// mitad se puede volver a partir. `hueca`: sin tapa, para lo que es una lámina. Si el plano no la toca, null.
'use strict';
FT.partir = (() => {
  const { lerp } = FT;
  // Parte una pieza convexa por un plano local; devuelve las dos mitades con su tapa
  function partir(geo, n, d, hueca) {
    const p = geo.attributes.position.array,
      q = geo.attributes.normal.array,
      corte = [];
    const L = [
      { p: [], q: [], c: geo.userData.c || 0 },
      { p: [], q: [] },
    ];
    const tapaDe = geo.userData.tapa === undefined ? p.length / 3 : geo.userData.tapa,
      uv0 = geo.attributes.uv.array;
    const lados = [
        [[], [], []],
        [[], [], []],
      ],
      viejas = [
        [[], [], []],
        [[], [], []],
      ];
    for (let i = 0; i < p.length; i += 9) {
      const V = [0, 1, 2].map(k => ({
        x: p[i + k * 3],
        y: p[i + k * 3 + 1],
        z: p[i + k * 3 + 2],
        a: q[i + k * 3],
        b: q[i + k * 3 + 1],
        c: q[i + k * 3 + 2],
        u: uv0[(i / 3 + k) * 2],
        v: uv0[(i / 3 + k) * 2 + 1],
      }));
      V.forEach(o => (o.s = o.x * n.x + o.y * n.y + o.z * n.z - d));
      const D = i / 3 >= tapaDe ? viejas : lados;
      for (const l of [0, 1]) {
        const sg = l ? -1 : 1,
          pol = [];
        for (let k = 0; k < 3; k++) {
          const A = V[k],
            B = V[(k + 1) % 3];
          if (A.s * sg >= 0) pol.push(A);
          if (A.s * B.s < 0) {
            const r = A.s / (A.s - B.s),
              m = {};
            for (const c of 'xyzabcuv') m[c] = lerp(A[c], B[c], r);
            pol.push(m);
            if (!l) { m.viejo = D === viejas; corte.push(m); }
          }
        }
        for (let k = 1; k < pol.length - 1; k++)
          for (const o of [pol[0], pol[k], pol[k + 1]]) {
            D[l][0].push(o.x, o.y, o.z);
            D[l][1].push(o.a, o.b, o.c);
            D[l][2].push(o.u, o.v);
          }
      }
    }
    if (corte.length < 3) return null;
    const deLaPiel = corte.filter(m => !m.viejo).map(m => m.u).sort((a, b) => a - b);   // por dónde de la pintura de fuera pasa el corte
    if (hueca) corte.length = 1;
    const c = new THREE.Vector3();
    corte.forEach(m => c.add(m));
    c.multiplyScalar(1 / corte.length);
    const e1 = new THREE.Vector3(1, 0, 0);
    if (Math.abs(n.x) > 0.8) e1.set(0, 1, 0);
    e1.cross(n).normalize();
    const e2 = n.clone().cross(e1);
    let rm = 0;
    corte.forEach(m => {
      const dx = m.x - c.x,
        dy = m.y - c.y,
        dz = m.z - c.z;
      m.e = dx * e1.x + dy * e1.y + dz * e1.z;
      m.f = dx * e2.x + dy * e2.y + dz * e2.z;
      m.g = Math.atan2(m.f, m.e);
      rm = Math.max(rm, Math.hypot(m.e, m.f));
    });
    corte.sort((a, b) => a.g - b.g);
    return [0, 1].map(l => {
      const sg = l ? 1 : -1,
        [pp, qq2, uu] = lados[l].map((x, i) => x.concat(viejas[l][i]));
      const nT = lados[l][0].length / 3;
      for (let k = 0; k < (hueca ? 0 : corte.length); k++) {
        const A = corte[k],
          B = corte[(k + 1) % corte.length];
        for (const m of l ? [null, A, B] : [null, B, A]) {
          m ? pp.push(m.x, m.y, m.z) : pp.push(c.x, c.y, c.z);
          qq2.push(n.x * sg, n.y * sg, n.z * sg);
          m ? uu.push(0.5 + (m.e / rm) * 0.46, 0.5 + (m.f / rm) * 0.46) : uu.push(0.5, 0.5);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(qq2, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uu, 2));
      g.addGroup(0, nT, 0);
      g.addGroup(nT, pp.length / 3 - nT, 1);
      g.userData.tapa = nT;
      g.userData.nuevos = hueca ? 0 : corte.length * 3;   // los puntos de la tapa de este corte, que van al final
      g.userData.piel = deLaPiel[deLaPiel.length >> 1];
      return g;
    });
  }

  return partir;
})();

;
// Fans Of Tapas · adaptador · PINTURAS DE COMIDA: los materiales y las formas con los que se hacen los ingredientes (piel lisa, interior pintado, manchas, dados de
// esquinas redondas y palitos).
'use strict';
FT.creaPinturas = ({ cv, rnd }) => {
  const { PI } = FT;
  const liso = c => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: 0.45, envMapIntensity: 0.5 });
  const dentro = f =>
    new THREE.MeshStandardMaterial({
      map: cv(192, 192, g => {
        g.translate(96, 96);
        f(g);
      }),
      roughness: 0.5,
      envMapIntensity: 0.4,
      side: 2,
    });
  const pon = (g, c, x, y, r, r2 = r) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, r, r2, x, 0, 7);
      g.fill();
    },
    lluvia = (g, n, c, r, R0 = 80) => {
      for (let i = 0; i < n; i++) {
        const a = rnd() * 7,
          d = Math.sqrt(rnd()) * R0;
        pon(g, c[i % c.length], Math.cos(a) * d, Math.sin(a) * d, r * (0.5 + rnd()), r * (0.4 + rnd() * 0.6));
      }
    };
  const elip = (x, y, z) => new THREE.SphereGeometry(1, 22, 16).scale(x, y, z);
  const mapa = (f, r = 0.55, k = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: cv(256, 256, f), roughness: r, envMapIntensity: 0.45 }, k));
  const manchas = (fondo, cols, n, a, b) => (g, w, h) => {
    g.fillStyle = fondo;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      g.fillStyle = cols[i % cols.length];
      g.beginPath();
      g.ellipse(rnd() * w, rnd() * h, a * (0.4 + rnd()), b * (0.4 + rnd()), rnd() * 3, 0, 7);
      g.fill();
    }
  };
  const forma = (g, f) => {
    const p = g.attributes.position,
      o = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      o.fromBufferAttribute(p, i);
      f(o);
      p.setXYZ(i, o.x, o.y, o.z);
    }
    g.computeVertexNormals();
    return g;
  };
  // Dado de esquinas redondas
  const dado = (x, y, z, e = 0.42, n = 18) =>
    forma(new THREE.SphereGeometry(1, n, Math.round(n * 0.75)), o => {
      const c = t => Math.sign(t) * Math.pow(Math.abs(t), e);
      const r = Math.hypot(o.x, o.z) || 1e-6,
        cy = Math.pow(r, e);
      o.set(c(o.x / r) * cy * x, c(o.y) * y, c(o.z / r) * cy * z);
    });
  const palito = (l, r = 0.035, x = 0) => new THREE.CylinderGeometry(r, r, l, 8).rotateZ(PI / 2).translate(x, 0, 0),
    maderaM = liso('#d9b071');
  return { liso, dentro, pon, lluvia, elip, mapa, manchas, forma, dado, palito, maderaM };
};

;
// Fans Of Tapas · adaptador · INGREDIENTES CLÁSICOS, de una sola pieza: [nombre, forma, piel, interior, color de las gotas].
'use strict';
FT.creaClasicos = ({ liso, dentro, pon, lluvia, elip }) => {
  const TAPAS = [
    [
      'chorizo',
      elip(0.95, 0.36, 0.36),
      liso('#8c2015'),
      dentro(g => {
        pon(g, '#a82a1c', 0, 0, 140);
        lluvia(g, 60, ['#f0c0a0', '#d6543a', '#7a1810'], 9);
      }),
      '#c8391f',
    ],
    [
      'pan',
      elip(1.15, 0.46, 0.42),
      liso('#c9853a'),
      dentro(g => {
        pon(g, '#f6e6c2', 0, 0, 140);
        lluvia(g, 44, ['#e6cf9e', '#fff6de'], 9);
      }),
      '#f0d9a8',
    ],
    [
      'croqueta',
      elip(0.72, 0.42, 0.42),
      liso('#c67a22'),
      dentro(g => {
        pon(g, '#fbeccb', 0, 0, 140);
        lluvia(g, 22, ['#d97b6c', '#f3d9a4'], 9);
      }),
      '#f7e2b0',
    ],
    [
      'tortilla',
      new THREE.CylinderGeometry(0.78, 0.78, 0.42, 30).rotateX(1.1),
      liso('#e5a72c'),
      dentro(g => {
        pon(g, '#f4cf58', 0, 0, 140);
        lluvia(g, 34, ['#f9e6a0', '#e8b93c'], 20);
      }),
      '#f4cf58',
    ],
    [
      'queso',
      new THREE.CylinderGeometry(0.95, 0.95, 0.55, 20, 1, false, 0, 1.5).translate(-0.35, 0, -0.35).rotateX(1.2),
      liso('#3b2a1c'),
      dentro(g => {
        pon(g, '#f7e4a6', 0, 0, 140);
        lluvia(g, 16, ['#e6c976'], 8);
      }),
      '#f7e4a6',
    ],
    [
      'pimiento',
      elip(0.85, 0.3, 0.3),
      liso('#3f8f2e'),
      dentro(g => {
        pon(g, '#4da23a', 0, 0, 140);
        pon(g, '#cfe6a0', 0, 0, 68);
        lluvia(g, 16, ['#fbf6d8'], 7, 46);
      }),
      '#7cc04e',
    ],
    [
      'aceituna',
      elip(0.58, 0.48, 0.48),
      liso('#7f9130'),
      dentro(g => {
        pon(g, '#b9c65c', 0, 0, 140);
        pon(g, '#d8371f', 0, 0, 38);
      }),
      '#b9c65c',
    ],
    [
      'huevo',
      elip(0.62, 0.48, 0.48),
      liso('#fbf5ea'),
      dentro(g => {
        pon(g, '#fffdf6', 0, 0, 140);
        pon(g, '#f6a91c', 0, 0, 52);
      }),
      '#f6a91c',
    ],
    [
      'morcilla',
      elip(0.95, 0.36, 0.36),
      liso('#2c1516'),
      dentro(g => {
        pon(g, '#3a1a1b', 0, 0, 140);
        lluvia(g, 70, ['#e9dcc8', '#5d2a28'], 6);
      }),
      '#7a3030',
    ],
  ];
  TAPAS.forEach(t => {
    const g = t[1].index ? t[1].toNonIndexed() : t[1];
    g.clearGroups();
    t[1] = g;
  });
  return TAPAS;
};

;
// Fans Of Tapas · adaptador · INGREDIENTES DE VARIAS PIEZAS (los ocho que eligió Daniel): cada uno devuelve su color y sus piezas [forma, piel, interior], que se
// cortan cada una por su cuenta.
'use strict';
FT.creaEspeciales = ({ cv, rnd }, { liso, dentro, pon, lluvia, elip, mapa, manchas, forma, dado, palito, maderaM }) => {
  const { PI } = FT;
  return {
    churro() {
      const g = new THREE.CylinderGeometry(0.27, 0.27, 2.2, 48, 18),
        m = mapa((c, w, h) => {
          manchas('#c47a2a', ['rgba(150,82,20,.35)', 'rgba(232,168,84,.45)'], 160, 14, 9)(c, w, h);
          for (let i = 0; i < 900; i++) {
            c.fillStyle = 'rgba(255,255,255,.85)';
            c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
          }
        }, 0.7);
      forma(g, o => {
        const a = Math.atan2(o.z, o.x),
          r = Math.hypot(o.x, o.z) * (1 + 0.2 * Math.cos(a * 8)),
          k = 1 - Math.pow(Math.abs(o.y) / 1.1, 10) * 0.5;
        o.x = Math.cos(a) * r * k + 0.24 * (1 - Math.pow(o.y / 1.1, 2) * 2);
        o.z = Math.sin(a) * r * k;
      });
      g.rotateZ(PI / 2);
      return {
        c: '#e9b566',
        p: [
          [
            g,
            m,
            dentro(q => {
              pon(q, '#c98434', 0, 0, 140);
              pon(q, '#f7dfa6', 0, 0, 66);
              lluvia(q, 26, ['#e6c078', '#fff2cf'], 8, 60);
            }),
          ],
        ],
      };
    },
    empanadilla() {
      const m = mapa(manchas('#d99a48', ['rgba(170,96,28,.35)', 'rgba(250,208,130,.4)', 'rgba(196,120,44,.3)'], 90, 26, 18)),
        d = dentro(q => {
          pon(q, '#e8b667', 0, 0, 140);
          pon(q, '#b5452a', 0, 0, 70);
          lluvia(q, 40, ['#e9c9a0', '#8e2d1a', '#d9694a', '#6f8f34'], 9, 64);
        });
      const s = new THREE.Shape();
      for (let i = 0; i <= 40; i++) {
        const a = (PI * i) / 40,
          r = 1.06 + 0.05 * Math.cos(i * PI * 0.8);
        s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r - 0.42);
      }
      s.lineTo(1.06, -0.42);
      const b = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, 0, -0.04);
      const c = forma(new THREE.SphereGeometry(1, 28, 18), o => {
        const y = o.y < 0 ? o.y * 0.1 : o.y;
        o.set(o.x * 0.84, y * 0.8 - 0.36, o.z * 0.36);
      });
      return {
        c: '#d9694a',
        p: [
          [b, m, liso('#efc986')],
          [c, m, d],
        ],
      };
    },
    gamba() {
      const p = [],
        carne = mapa((g, w, h) => {
          g.fillStyle = '#f0855c';
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 5; i++) {
            g.fillStyle = 'rgba(206,62,34,.6)';
            g.fillRect(i * 52, 0, 15, h);
          }
          manchas('rgba(0,0,0,0)', ['rgba(255,206,180,.45)'], 50, 14, 8)(g, w, h);
        }, 0.32),
        d = dentro(q => {
          pon(q, '#f29a78', 0, 0, 140);
          pon(q, '#fff1e6', 0, 0, 76);
          lluvia(q, 14, ['#ffd9c8'], 12, 60);
        }),
        R0 = 0.72;
      for (let i = 0; i < 7; i++) {
        const a = 2.75 - i * 0.44,
          r = 0.34 - i * 0.026,
          g = elip(0.27 - 0.01 * i, r, r * 0.86)
            .rotateZ(a + PI / 2)
            .translate(Math.cos(a) * R0, Math.sin(a) * R0 - 0.12, 0);
        p.push([g, carne, d]);
      }
      const cab = elip(0.42, 0.3, 0.27).rotateZ(1.15).translate(-0.86, -0.18, 0);
      p.push([
        cab,
        liso('#d9502c'),
        dentro(q => {
          pon(q, '#c8401f', 0, 0, 140);
          lluvia(q, 30, ['#7a2a12', '#f2a07a'], 12);
        }),
      ]);
      const a = -0.18;
      for (const k of [-0.5, 0, 0.5])
        p.push([
          elip(0.3, 0.1, 0.05)
            .translate(0.3, 0, 0)
            .rotateZ(-1.9 + k)
            .translate(Math.cos(a) * R0, Math.sin(a) * R0 - 0.12, 0),
          liso('#e0562f'),
          liso('#f2a07a'),
        ]);
      for (const l of [1, -1]) {
        p.push([new THREE.SphereGeometry(0.065, 10, 8).translate(-0.95, -0.32, 0.2 * l), liso('#120c0a'), liso('#120c0a')]);
        p.push([
          new THREE.CylinderGeometry(0.012, 0.012, 1.1, 5)
            .translate(0, -0.55, 0)
            .rotateZ(-0.45 - 0.25 * l)
            .translate(-0.98, -0.42, 0.05 * l),
          liso('#b93f20'),
          null,
        ]);
      }
      for (let i = 1; i < 6; i++) {
        const b = 2.75 - i * 0.44;
        p.push([
          new THREE.CylinderGeometry(0.018, 0.01, 0.24, 5)
            .translate(0, -0.12, 0)
            .rotateZ(b + PI / 2 + 0.3)
            .rotateZ(PI)
            .translate(Math.cos(b) * (R0 - 0.3), Math.sin(b) * (R0 - 0.3) - 0.12, 0),
          liso('#e0562f'),
          null,
        ]);
      }
      return { c: '#f29a78', p };
    },
    calamar() {
      const m = mapa(manchas('#dba047', ['rgba(182,112,30,.45)', 'rgba(255,222,140,.5)', 'rgba(140,78,20,.25)'], 220, 10, 8), 0.75),
        d = dentro(q => {
          pon(q, '#d29338', 0, 0, 140);
          pon(q, '#fdf8ef', 0, 0, 58);
          lluvia(q, 8, ['#eee3d2'], 8, 44);
        }),
        p = [];
      for (let i = 0; i < 14; i++) {
        const g = forma(new THREE.TorusGeometry(0.66, 0.27, 12, 3, (2 * PI) / 14 + 0.03), o => {
          const n = 0.03 * Math.sin(o.x * 23 + i) * Math.cos(o.y * 19) + 0.02 * Math.sin(o.z * 31);
          const l = 1 + n;
          o.multiplyScalar(l);
        });
        p.push([g.rotateZ((i * 2 * PI) / 14), m, d]);
      }
      return { c: '#f0c878', p };
    },
    brava() {
      const m = mapa(manchas('#e8b04a', ['rgba(188,116,30,.45)', 'rgba(255,226,146,.5)'], 110, 18, 12)),
        d = dentro(q => {
          pon(q, '#dda23e', 0, 0, 140);
          pon(q, '#fbeeb8', 0, 0, 82);
          lluvia(q, 18, ['#f3dc92'], 9, 70);
        }),
        sal = mapa(manchas('#c8351a', ['rgba(236,96,44,.6)', 'rgba(140,24,10,.4)'], 70, 14, 10), 0.22);
      const p = [[dado(0.56, 0.46, 0.5).rotateZ(0.18), m, d]];
      p.push([
        forma(new THREE.SphereGeometry(1, 26, 18), o => {
          const a = Math.atan2(o.z, o.x),
            r = 1 + 0.2 * Math.sin(a * 5 + 1);
          o.set(o.x * 0.5 * r, o.y * 0.13 + (o.y < 0 ? -0.22 * Math.max(0, Math.sin(a * 4)) * (1 - Math.abs(o.y)) : 0), o.z * 0.46 * r);
        })
          .translate(-0.07, 0.47, 0)
          .rotateZ(0.18),
        sal,
        liso('#d9482a'),
      ]);
      p.push([new THREE.CylinderGeometry(0.022, 0.022, 1.25, 6).translate(0.1, 0.85, 0), maderaM, null]);
      for (let i = 0; i < 9; i++)
        p.push([
          new THREE.SphereGeometry(0.035, 6, 5).scale(1.5, 0.5, 1).translate(-0.36 + rnd() * 0.6, 0.59 + rnd() * 0.03, -0.3 + rnd() * 0.6),
          liso('#3f8a2e'),
          null,
        ]);
      return { c: '#d9482a', p };
    },
    champinon() {
      const som = mapa(manchas('#e9d3ad', ['rgba(170,112,56,.4)', 'rgba(255,246,224,.5)', 'rgba(120,70,30,.2)'], 90, 20, 14), 0.4),
        d = dentro(q => {
          pon(q, '#cda873', 0, 0, 140);
          pon(q, '#fbf4e4', 0, 0, 82);
          for (let i = -7; i < 8; i++) {
            q.fillStyle = 'rgba(150,104,66,.35)';
            q.fillRect(i * 10, -8, 3, 40);
          }
        });
      const p = [
        [
          forma(new THREE.SphereGeometry(0.82, 32, 20), o => {
            if (o.y < 0) o.y *= 0.32;
            o.y = o.y * 0.92 + 0.1;
          }),
          som,
          d,
        ],
        [
          new THREE.CylinderGeometry(0.27, 0.33, 0.72, 22, 3).translate(0, -0.42, 0),
          liso('#f3e7d0'),
          dentro(q => {
            pon(q, '#fbf5e8', 0, 0, 140);
            lluvia(q, 10, ['#eadcc2'], 10);
          }),
        ],
      ];
      for (let i = 0; i < 22; i++) {
        const a = rnd() * 7,
          t = 0.2 + rnd() * 0.95,
          x = Math.sin(t) * Math.cos(a),
          y = Math.cos(t),
          z = Math.sin(t) * Math.sin(a),
          aj = i % 4 === 0;
        p.push([
          new THREE.SphereGeometry(aj ? 0.075 : 0.045, 7, 5).scale(1.3, 0.6, 1).translate(x * 0.83, y * 0.77 + 0.1, z * 0.83),
          liso(aj ? '#f6e7b0' : '#3f8a2e'),
          null,
        ]);
      }
      return { c: '#fbf0d8', p };
    },
    pincho() {
      const m = mapa(manchas('#8f4a22', ['rgba(60,26,10,.55)', 'rgba(196,104,44,.55)', 'rgba(222,140,40,.4)', 'rgba(40,16,8,.4)'], 150, 18, 11), 0.5),
        d = dentro(q => {
          pon(q, '#8a4320', 0, 0, 140);
          pon(q, '#d99a80', 0, 0, 80);
          lluvia(q, 26, ['#c47d62', '#efc0a8'], 12, 74);
        }),
        p = [[palito(3.3, 0.035), maderaM, null]];
      for (let i = 0; i < 4; i++)
        p.push([
          dado(0.27, 0.36 + rnd() * 0.05, 0.34, 0.5, 14)
            .rotateX(i * 0.6)
            .rotateZ((rnd() - 0.5) * 0.25)
            .translate(-0.9 + i * 0.6, 0, 0),
          m,
          d,
        ]);
      return { c: '#b5653a', p, r: 1.35 };
    },
    espeto() {
      const piel = mapa((g, w, h) => {
          const q = g.createLinearGradient(0, 0, 0, h);
          [
            [0, '#35505a'],
            [0.3, '#7d959b'],
            [0.5, '#dfe3dc'],
            [0.72, '#f1ede0'],
            [1, '#c9b48a'],
          ].forEach(([a, c]) => q.addColorStop(a, c));
          g.fillStyle = q;
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 34; i++) {
            g.fillStyle = 'rgba(74,34,10,.4)';
            g.beginPath();
            g.ellipse(rnd() * w, rnd() * h, 5 + rnd() * 20, 3 + rnd() * 7, 0, 0, 7);
            g.fill();
          }
        }, 0.35),
        d = dentro(q => {
          pon(q, '#8d7a5a', 0, 0, 140);
          pon(q, '#f8efdf', 0, 0, 84);
          pon(q, '#a8543c', 0, 14, 16);
        }),
        p = [[palito(3.3, 0.055), liso('#c9a45c'), null]];
      for (let i = 0; i < 3; i++) {
        const x = -0.85 + i * 0.85,
          g = forma(new THREE.SphereGeometry(1, 24, 16).rotateZ(PI / 2), o => {
            const k = o.y;
            const w = k > 0 ? 1 - 0.35 * k * k : 1 - 0.62 * k * k;
            o.set(o.x * 0.27 * w, k * 0.95, o.z * 0.2 * w);
          });
        p.push([g.rotateZ(0.12).translate(x, 0, 0), piel, d]);
        const s = new THREE.Shape();
        s.moveTo(0, 0.12);
        s.lineTo(0.27, -0.32);
        s.lineTo(0, -0.2);
        s.lineTo(-0.27, -0.32);
        p.push([
          new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }).translate(0, -0.95, -0.02).rotateZ(0.12).translate(x, 0, 0),
          liso('#6d7f80'),
          liso('#c9b48a'),
        ]);
        for (const l of [1, -1])
          p.push([
            new THREE.SphereGeometry(0.05, 8, 6)
              .translate(-0.03, 0.72, 0.13 * l)
              .rotateZ(0.12)
              .translate(x, 0, 0),
            liso('#1a1410'),
            null,
          ]);
      }
      return { c: '#e8d9bd', p, r: 1.4 };
    },
  };
};

;
// Fans Of Tapas · adaptador · GUINDILLA TRAMPA: roja, brillante y curvada, con su rabo verde. Mismo formato que los demás ingredientes.
'use strict';
FT.guindilla = ({ liso, dentro, pon, lluvia }) => {
  // un tubo que sigue una curva y cambia de grosor a lo largo (gordo(k), k de 0 a 1)
  function tubo(puntos, gordo, lados = 20, tramos = 36) {
    const curva = new THREE.CatmullRomCurve3(puntos.map(p => new THREE.Vector3(p[0], p[1], 0)));
    const g = new THREE.TubeGeometry(curva, tramos, 1, lados, false), pos = g.attributes.position, o = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i <= tramos; i++) {
      curva.getPointAt(i / tramos, c);
      for (let j = 0; j <= lados; j++) {
        const n = i * (lados + 1) + j;
        o.fromBufferAttribute(pos, n).sub(c).multiplyScalar(gordo(i / tramos)).add(c);
        pos.setXYZ(n, o.x, o.y, o.z);
      }
    }
    g.computeVertexNormals();
    return g;
  }
  const piel = liso('#d40f0a');
  piel.roughness = 0.22; piel.envMapIntensity = 0.9;
  const carne = dentro(q => { pon(q, '#c4160c', 0, 0, 140); pon(q, '#f2945a', 0, 0, 68); lluvia(q, 30, ['#ffe9a8', '#f7d477'], 9, 56); });
  const cuerpo = tubo([[-1.05, 0.28], [-0.5, -0.06], [0.2, -0.14], [0.85, 0.08], [1.3, 0.5]], k => 0.03 + 0.36 * Math.pow(1 - k, 0.55) * Math.min(1, 0.45 + k * 6));
  const rabo = tubo([[-1.02, 0.25], [-1.22, 0.45], [-1.24, 0.7], [-1.1, 0.86]], k => 0.19 - 0.12 * Math.min(1, k * 2.2), 10, 16);
  const verde = liso('#3f7d1c');
  return { c: '#ff3a12', r: 1.1, p: [[cuerpo, piel, carne], [rabo, verde, verde]] };
};

;
// Fans Of Tapas · adaptador · INGREDIENTES: todo lo que salta, en el mismo formato: { nombre, color, r, partes: [forma, piel, interior] }.
// `monta` hace uno entero y `parte` lo corta por un plano (las piezas que el plano no toca se quedan en su lado).
'use strict';
FT.creaIngredientes = taller => {
  const pinturas = FT.creaPinturas(taller), especiales = FT.creaEspeciales(taller, pinturas), clasicos = FT.creaClasicos(pinturas);
  const suelta = g => { const q = g.index ? g.toNonIndexed() : g; q.clearGroups(); q.addGroup(0, Infinity, 0); return q; };
  const menu = clasicos.map(([nombre, forma, piel, interior, color]) => ({ nombre, color, r: 1, partes: [[suelta(forma), piel, interior]] }))
    .concat(Object.entries(especiales).map(([nombre, hazlo]) => {
      const t = hazlo();
      return { nombre, color: t.c, r: t.r || 1, partes: t.p.map(([g, a, b]) => [suelta(g), a, b || a]) };
    }));
  // las texturas, ya a la gráfica: que la primera tapa no dé un tirón a mitad de la canción
  for (const t of menu) for (const [, a, b] of t.partes) for (const m of [a, b]) if (m.map) taller.R.initTexture(m.map);

  function malla(g, piel, interior, propia) {
    const m = new THREE.Mesh(g, [piel, interior]);
    m.castShadow = true; m.userData.propia = propia;   // propia: la forma es solo de este trozo y se tira con él
    return m;
  }
  const g = FT.guindilla(pinturas);   // la trampa: no está en el menú, solo sale cuando la reparte FT.repartoDe
  return {
    menu,
    guindilla: { nombre: 'guindilla', pica: true, color: g.c, r: g.r, partes: g.p.map(([forma, a, b]) => [suelta(forma), a, b || a]) },
    interior: nombre => clasicos.find(t => t[0] === nombre)[3],
    monta(t) { const G = new THREE.Group(); for (const [g, a, b] of t.partes) G.add(malla(g, a, b, false)); return G; },
    parte(t, n, d) {
      const G = [new THREE.Group(), new THREE.Group()];
      for (const [g, a, b] of t.partes) {
        const mitades = FT.partir(g, n, d);
        if (mitades) { mitades.forEach((q, l) => G[l].add(malla(q, a, b, true))); continue; }
        if (!g.boundingSphere) g.computeBoundingSphere();
        G[g.boundingSphere.center.dot(n) >= d ? 0 : 1].add(malla(g, a, b, false));
      }
      return G;
    },
  };
};

;
// Fans Of Tapas · adaptador · TAPAS EN EL AIRE: saltan desde abajo, giran y caen; al cortarlas salen dos trozos volando. Salen en bolsa
// barajada: hasta que no han salido todas no se repite ninguna.
'use strict';
FT.creaVuelo = (sc, ingredientes) => {
  const azar = () => Math.random() - 0.5;   // para lo que no hace falta que sea igual en todos (el corte)
  let enteras = [], trozos = [], bolsa = [];
  function tira(o) { sc.remove(o.m); for (const m of o.m.children) if (m.userData.propia) m.geometry.dispose(); }
  function cae(lista, dt) {
    for (const o of lista) {
      o.vy -= o.g * dt;
      o.m.position.x += o.vx * dt; o.m.position.y += o.vy * dt;
      o.m.rotation.x += o.w[0] * dt; o.m.rotation.y += o.w[1] * dt; o.m.rotation.z += o.w[2] * dt;
    }
    const quedan = lista.filter(o => o.m.position.y >= -6);
    lista.filter(o => o.m.position.y < -6).forEach(tira);
    return quedan;
  }
  const pon = o => { enteras.push(o); sc.add(o.m); };
  return {
    get enteras() { return enteras; },
    tapas: ingredientes.menu.length,
    // con `reparto` (FT.repartoDe) sale lo mismo en todos los móviles; sin él, al azar
    // borde: a qué lado (-1 o 1) se aparta, para que no se cruce con las que van a compás
    lanza(alCentro, reparto = null, borde = 0) {
      if (!reparto && !bolsa.length) bolsa = ingredientes.menu.map(t => [Math.random(), t]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
      const dado = reparto ? reparto.dado : Math.random, suyo = () => dado() - 0.5;
      const t = !reparto ? bolsa.pop() : reparto.guindilla ? ingredientes.guindilla : ingredientes.menu[reparto.indice];
      const m = ingredientes.monta(t), x = alCentro ? 0 : borde ? borde * 3.7 : suyo() * 8, g = 2 * (5.4 + dado() * 1.4);   // sube esa altura en un segundo
      m.position.set(x, -5.4, 2.3); m.rotation.set(suyo() * 1.4, suyo() * 1.2, dado() * 6);
      pon({ m, t, vx: alCentro || borde ? 0 : -x * 0.12 + suyo(), vy: g, g, w: [suyo() * 2.6, suyo() * 2, suyo() * 4], r: t.r });
    },
    // la comida de una marca de cortar: llega a su sitio (x, alto) justo en su pulso, según el reloj de la canción
    lanzaMarca(bola, { indice, dado }, { x, alto }) {
      const t = ingredientes.menu[indice], m = ingredientes.monta(t), suyo = () => dado() - 0.5;
      m.position.set(x, -5.4, 2.3); m.rotation.set(suyo(), suyo(), dado() * 6);
      pon({ m, t, bola, x, alto, vx: 0, vy: 0, g: 2 * (alto + 5.4), w: [suyo() * 2.6, suyo() * 2, suyo() * 4], r: t.r });
    },
    // la parte por la línea del dedo (dx, dy en la mesa)
    corta(o, dx, dy) {
      const n = new THREE.Vector3(-dy, dx, 0).normalize(), local = n.clone().applyQuaternion(o.m.quaternion.clone().invert());
      sc.remove(o.m); enteras.splice(enteras.indexOf(o), 1);
      ingredientes.parte(o.t, local, azar() * 0.12).forEach((m, l) => {
        const s = l ? -1 : 1;
        m.position.copy(o.m.position); m.quaternion.copy(o.m.quaternion); sc.add(m);
        trozos.push({ m, vx: o.vx + n.x * 2.4 * s, vy: Math.max(1, o.vy * 0.4) + n.y * 2.4 * s, g: 11, w: [2 * s + Math.random() * 2, 3 * s, 2.5 * s] });
      });
    },
    // desde(bola): segundos que han pasado de su pulso (negativo, los que faltan)
    paso(dt, desde = null) {
      if (desde) for (const o of enteras) if (o.bola) { const s = desde(o.bola); o.vy = -o.g * (s - dt); o.m.position.y = o.alto - (o.g * (s - dt) ** 2) / 2 + (o.g * dt * dt) / 2; }
      enteras = cae(enteras, dt); trozos = cae(trozos, dt);
    },
    limpia() { enteras.concat(trozos).forEach(tira); enteras = []; trozos = []; },
  };
};

;
// Fans Of Tapas · adaptador · CORTES A COMPÁS (barra en espejo): hace saltar la comida de cada marca pequeña para que esté en su sitio justo
// en el pulso, y decide qué pasa cuando el dedo pasa por ella. Las reglas, en dominio/marcas.js.
'use strict';
FT.creaCortes = ({ R, carril, vuelo, dura }) => {
  const lanzadas = new WeakSet(), desde = (bola, pulso) => (pulso - bola.b) * dura(pulso);
  const vivas = () => carril.bolas.filter(a => a.corte && carril.viva(a));
  return {
    desde,
    // `quien(bola)` da { nivel, turno, grupo }
    lanza(pulso, quien) {
      for (const a of vivas()) {
        if (lanzadas.has(a) || desde(a, pulso) < -R.espejo.salta) continue;
        lanzadas.add(a);
        const { nivel, turno, grupo } = quien(a), reparto = FT.repartoDe(nivel, turno, vuelo.tapas);
        vuelo.lanzaMarca(a, reparto, FT.sitioDeCorte(turno, grupo, reparto.dado));
      }
    },
    // ¿lo que toca ahora es deslizar?
    toca: pulso => vivas().some(a => Math.abs(desde(a, pulso)) < R.espejo.avisa),
    // al cambiar de sentido sin levantar el dedo empieza otro tajo
    gira(dedo, dx, dy) {
      if (!dedo.tajo || dx * dedo.tajo.dx + dy * dedo.tajo.dy < 0) dedo.tajo = { muerto: false, cortes: 0 };
      dedo.tajo.dx = dx; dedo.tajo.dy = dy;
    },
    // la comida `o` alcanzada: { que, j }, con j como lo da el carril
    pasa(o, dedo, pulso) {
      const error = desde(o.bola, pulso), hayOtra = vivas().some(a => a !== o.bola && Math.abs(desde(a, pulso)) < R.bien);
      const que = FT.juzgaTajo(error, dedo.tajo, hayOtra, R);
      if (que === 'pronto') dedo.tajo.muerto = true;
      if (que !== 'corta') return { que };
      dedo.tajo.cortes++; o.bola.n = Math.abs(error) < R.clavado ? 2 : 1;
      return { que, j: { n: o.bola.n, bola: o.bola, error } };
    },
  };
};

;
// Fans Of Tapas · adaptador · ANATOMÍA: el interior del boquerón, pintado por secciones (cráneo, agallas, tronco, vientre, cola y mandíbula) en
// una sola imagen de 3x2. Al partir, cada tapa se ajusta a la sección que le toca (FT.seccionDe), siempre con el lomo arriba.
'use strict';
FT.creaAnatomia = ({ M, cv }) => {
  const { PI } = FT, LADO = 512, COLUMNAS = 3, FILAS = 2, ORDEN = ['craneo', 'agallas', 'tronco', 'vientre', 'cola', 'mandibula'];
  const MARGEN = 0.03;   // de la celda, para que no se cuele la de al lado
  let semilla = 11;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  let g = null;   // se pinta con x a los lados (-1 a 1) e y hacia el lomo (-1 a 1)
  const forma = (color, dibuja) => { g.beginPath(); dibuja(); g.fillStyle = color; g.fill(); };
  const linea = (color, ancho, dibuja) => { g.beginPath(); dibuja(); g.strokeStyle = color; g.lineWidth = ancho; g.stroke(); };
  const ovalo = (x, y, a, b, giro = 0) => () => g.ellipse(x, y, a, b, giro, 0, 2 * PI);
  // el contorno del cuerpo, el mismo que el de la malla (boqueron.js)
  const contorno = k => () => {
    for (let i = 0; i <= 64; i++) { const a = (i / 64) * 2 * PI, c = Math.cos(a); g.lineTo(Math.sin(a) * (1 - 0.12 * c) * k, (c * (c < 0 ? 1.06 : 0.94) + 0.06) * k); }
    g.closePath();
  };
  const aLosLados = f => { for (const l of [1, -1]) { g.save(); g.scale(l, 1); f(l); g.restore(); } };
  function piel() {
    const d = g.createLinearGradient(0, 1, 0, -1);
    [[0, '#123f4c'], [0.22, '#2c7078'], [0.34, '#b7c6c8'], [1, '#eef1ee']].forEach(([a, c]) => d.addColorStop(a, c));
    g.fillStyle = d; g.fillRect(-1.2, -1.2, 2.4, 2.4);
  }
  // la carne: arriba (epiaxial) y abajo (hipoaxial), en capas curvas, y el músculo rojo a los lados sobre la línea media
  function carne(medio) {
    forma('#efb9a4', contorno(0.955));
    g.save(); g.beginPath(); contorno(0.955)(); g.clip();
    for (let i = 0; i < 130; i++) forma(i % 2 ? 'rgba(255,226,212,.28)' : 'rgba(205,118,100,.16)', ovalo(azar() * 2 - 1, azar() * 2 - 1, 0.02 + azar() * 0.07, 0.01 + azar() * 0.03, azar() * 3));
    aLosLados(() => {
      for (const l of [1, -1]) {   // cada cuarto, con sus capas una dentro de otra
        g.save(); g.beginPath(); g.rect(0, l > 0 ? medio : -2, 1.2, l > 0 ? 2 : medio + 2); g.clip();
        for (let k = 1; k <= 5; k++) linea('rgba(255,244,236,.8)', 0.014, ovalo(0.34, medio + l * 0.4, 0.15 * k, 0.12 * k, 0));
        g.restore();
      }
      forma('#93342c', () => { g.moveTo(1.02, medio + 0.25); g.quadraticCurveTo(0.8, medio + 0.05, 0.5, medio); g.quadraticCurveTo(0.8, medio - 0.05, 1.02, medio - 0.27); });
      forma('rgba(190,84,70,.6)', () => { g.moveTo(0.98, medio + 0.12); g.quadraticCurveTo(0.8, medio + 0.03, 0.6, medio); g.quadraticCurveTo(0.8, medio - 0.03, 0.98, medio - 0.13); });
      linea('rgba(255,246,238,.95)', 0.016, () => { g.moveTo(0.1, medio); g.lineTo(0.55, medio); });
    });
    linea('rgba(255,246,238,.95)', 0.018, () => { g.moveTo(0, medio); g.lineTo(0, 1); });
    g.restore();
  }
  // la vértebra, con la médula encima; `abajo`: hasta dónde llega la espina de abajo (solo la hay en la cola)
  function vertebra(y, arriba, abajo) {
    linea('#fff8e8', 0.036, () => { g.moveTo(-0.07, y + 0.1); g.lineTo(0, y + 0.27); g.lineTo(0.07, y + 0.1); g.moveTo(0, y + 0.27); g.lineTo(0, arriba); });
    forma('#f6d98e', ovalo(0, y + 0.155, 0.036, 0.04));
    if (abajo !== undefined) {
      linea('#fff8e8', 0.036, () => { g.moveTo(-0.07, y - 0.1); g.lineTo(0, y - 0.29); g.lineTo(0.07, y - 0.1); g.moveTo(0, y - 0.29); g.lineTo(0, abajo); });
      forma('#a3161a', ovalo(0, y - 0.15, 0.036, 0.04));   // la arteria y la vena de la cola
    }
    forma('#d9bf93', ovalo(0, y, 0.135, 0.125)); forma('#fff8e8', ovalo(0, y, 0.115, 0.105)); forma('#e3c99b', ovalo(0, y, 0.05, 0.045));
  }
  // el hueco de la tripa, forrado, con el riñón pegado a la espina y las costillas alrededor
  function cavidad(y, a, b, espina) {
    aLosLados(() => linea('#fff8e8', 0.028, () => { g.moveTo(0.1, espina - 0.03); g.bezierCurveTo(a * 0.95, espina - 0.02, a * 1.3, y + b * 0.2, a * 0.78, y - b * 0.86); }));
    forma('#8d9aa0', ovalo(0, y, a, b)); forma('#4a2521', ovalo(0, y, a * 0.94, b * 0.95));
    forma('#6e1517', ovalo(0, y + b * 0.86, a * 0.42, b * 0.13));
  }
  const vejiga = (x, y, a, b) => { forma('#b9c4c8', ovalo(x, y, a, b)); forma('#eef3f3', ovalo(x, y, a * 0.9, b * 0.87)); forma('#ffffff', ovalo(x - a * 0.35, y + b * 0.35, a * 0.3, b * 0.18)); };
  const tripa = (x, y, r) => { forma('#b8705c', ovalo(x, y, r, r)); forma('#e6a88f', ovalo(x, y, r * 0.84, r * 0.84)); forma('#7d5a35', ovalo(x, y, r * 0.42, r * 0.36)); };
  const PINTA = {
    craneo() {
      forma('#e9b7a4', contorno(0.955));
      forma('#d9bf93', ovalo(0, 0.36, 0.66, 0.5)); forma('#fff4dc', ovalo(0, 0.36, 0.6, 0.44)); forma('#5a2a26', ovalo(0, 0.38, 0.4, 0.29));
      aLosLados(() => { forma('#f3d3c0', ovalo(0.17, 0.4, 0.185, 0.2)); linea('#cf9484', 0.02, () => { g.arc(0.17, 0.4, 0.1, 0.4, 3.4); }); });   // los dos lados del seso
      aLosLados(() => { forma('#8a2f2a', ovalo(0.74, 0.02, 0.15, 0.3)); });   // los músculos de la cara
      forma('#7c2024', ovalo(0, -0.52, 0.62, 0.34)); forma('#4a1013', ovalo(0, -0.54, 0.5, 0.24));   // la boca por dentro
    },
    agallas() {
      carne(0.42); forma('#efb9a4', () => { g.rect(-0.5, 0.2, 1, 0.3); });
      vertebra(0.36, 0.92);
      aLosLados(() => {
        forma('#3a0e10', ovalo(0.5, -0.2, 0.4, 0.55, 0.12));
        for (let k = 0; k < 4; k++) {   // cuatro arcos por lado, con sus láminas rojas
          const x = 0.22 + k * 0.17, alto = 0.47 - k * 0.05;
          for (let i = -9; i <= 9; i++) { const y = -0.2 + (i / 9) * alto, q = 0.07 * Math.sqrt(1 - (i / 10) ** 2); linea(i % 2 ? '#e0343a' : '#b81a24', 0.034, () => { g.moveTo(x + q, y); g.lineTo(x + q + 0.12, y - 0.035); }); }
          linea('#fff1dc', 0.03, () => { g.ellipse(x - 0.02, -0.2, 0.09, alto, 0, -PI / 2, PI / 2); });
        }
        linea('#dfe7e6', 0.045, () => { g.ellipse(0.42, -0.2, 0.5, 0.66, 0.1, -1.15, 1.2); });   // el opérculo
      });
      forma('#5c1a1c', ovalo(0, -0.12, 0.12, 0.3));   // la garganta
      forma('#7a0f16', ovalo(0, -0.76, 0.2, 0.15)); forma('#c4252c', ovalo(-0.02, -0.74, 0.14, 0.1));   // el corazón
    },
    tronco() {
      carne(0.3); cavidad(-0.36, 0.6, 0.5, 0.3); vertebra(0.3, 0.92);
      vejiga(0, -0.12, 0.27, 0.14);
      forma('#6d1f18', () => { g.moveTo(-0.52, -0.2); g.bezierCurveTo(-0.3, -0.2, -0.12, -0.36, -0.1, -0.62); g.bezierCurveTo(-0.2, -0.84, -0.44, -0.72, -0.52, -0.2); });   // el hígado
      forma('#93352a', () => { g.moveTo(-0.46, -0.3); g.bezierCurveTo(-0.32, -0.3, -0.2, -0.42, -0.17, -0.6); g.bezierCurveTo(-0.28, -0.68, -0.42, -0.58, -0.46, -0.3); });
      forma('#c98472', ovalo(0.2, -0.46, 0.25, 0.2, 0.3)); forma('#f0bfa9', ovalo(0.2, -0.46, 0.21, 0.165, 0.3)); forma('#8a5a3a', ovalo(0.2, -0.46, 0.09, 0.06, 0.3));   // el estómago
      for (const [x, y] of [[0.02, -0.72], [0.13, -0.75], [0.24, -0.73]]) tripa(x, y, 0.062);   // los ciegos
    },
    vientre() {
      carne(0.2); cavidad(-0.42, 0.5, 0.42, 0.2); vertebra(0.2, 0.92);
      vejiga(0, -0.2, 0.17, 0.09);
      aLosLados(() => {   // las huevas
        forma('#c9772c', ovalo(0.25, -0.43, 0.18, 0.2, -0.3)); forma('#f0a64e', ovalo(0.25, -0.43, 0.16, 0.18, -0.3));
        for (let i = 0; i < 46; i++) { const a = azar() * 7, r = Math.sqrt(azar()); forma(i % 2 ? '#ffd08a' : '#dd8a35', ovalo(0.25 + Math.cos(a) * r * 0.125, -0.43 + Math.sin(a) * r * 0.145, 0.014, 0.014)); }
      });
      tripa(0, -0.68, 0.1);
    },
    cola() { carne(0.02); vertebra(0.02, 0.93, -0.93); },
    mandibula() {
      forma('#e9b7a4', contorno(0.94)); forma('#7c2024', ovalo(0, 0.45, 0.6, 0.5)); forma('#d8686a', ovalo(0, 0.2, 0.34, 0.26));   // la lengua
      aLosLados(() => { forma('#fff4dc', ovalo(0.66, 0.1, 0.09, 0.3, 0.25)); });
    },
  };
  const mapa = cv(LADO * COLUMNAS, LADO * FILAS, lienzo => {
    g = lienzo; g.lineCap = g.lineJoin = 'round';
    ORDEN.forEach((nombre, i) => {
      g.save(); g.beginPath(); g.rect((i % COLUMNAS) * LADO, Math.floor(i / COLUMNAS) * LADO, LADO, LADO); g.clip();
      g.translate(((i % COLUMNAS) + 0.5) * LADO, (Math.floor(i / COLUMNAS) + 0.5) * LADO); g.scale(LADO * (0.5 - MARGEN), -LADO * (0.5 - MARGEN));
      piel(); g.beginPath(); contorno(0.965)(); g.clip(); PINTA[nombre](); g.restore();
    });
  });
  const material = M('#fff', 0.42, 0, { map: mapa });
  // lleva la tapa recién cortada de `q` a su sección, estirada hasta tocar los cuatro bordes; `m` es la malla de la que sale
  material.anatomia = (q, m) => {
    const uv = q.attributes.uv, fin = uv.count, de = fin - q.userData.nuevos;
    if (de >= fin) return;
    const i = ORDEN.indexOf(FT.seccionDe(q.userData.piel === undefined ? 1 : q.userData.piel, m.userData.mandibula)), c = [Infinity, -Infinity, Infinity, -Infinity];
    for (let k = de; k < fin; k++) { const u = uv.getX(k), v = uv.getY(k); c[0] = Math.min(c[0], u); c[1] = Math.max(c[1], u); c[2] = Math.min(c[2], v); c[3] = Math.max(c[3], v); }
    const cabe = (x, a, b) => MARGEN + ((x - a) / Math.max(1e-6, b - a)) * (1 - 2 * MARGEN);
    for (let k = de; k < fin; k++) uv.setXY(k, ((i % COLUMNAS) + cabe(uv.getX(k), c[0], c[1])) / COLUMNAS, (FILAS - 1 - Math.floor(i / COLUMNAS) + cabe(uv.getY(k), c[2], c[3])) / FILAS);
  };
  return material;
};

;
// Fans Of Tapas · adaptador · TROZOS: partir de verdad algo que está en la mesa (un adorno o el boquerón) por donde pasa el dedo, y sus trozos
// otra vez, hasta `veces` cortes cada uno. Los trozos se separan, caen y se quedan quietos; a los `espera` segundos encogen y se van.
'use strict';
// `ensena`: cuántos radianes se vuelca cada mitad para que se le vea por dentro (0, se queda derecha)
FT.creaTrozos = ({ sc, camara, ingredientes }, { veces: VECES, espera: ESPERA, empuje, tope = Infinity, ensena = 0 }) => {
  const VUELCA = 0.22, ARRIBA = new THREE.Vector3(0, 0, 1), giro = new THREE.Quaternion();   // segundos que tarda en volcarse
  const SE_VA = 0.45, MIGA = 0.14, MUESTRAS = 7, FILO = 0.03;   // segundos encogiendo; el radio del que ya no se corta; puntos de la línea del dedo que se miran
  let trozos = [];
  const mide = o => { const b = new THREE.Box3().setFromObject(o); return { caja: b, centro: b.getCenter(new THREE.Vector3()), radio: Math.max(b.max.x - b.min.x, b.max.y - b.min.y) / 2 }; };
  function suelta(o) { sc.remove(o); o.traverse(m => m.geometry && m.geometry.dispose()); }
  // la forma de una malla ya puesta en su sitio del mundo
  function enElMundo(m) {
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld), lisa = g.index ? g.toNonIndexed() : g;
    if (!Array.isArray(m.material)) lisa.clearGroups();   // los trozos ya cortados llevan dos: piel e interior
    return lisa;
  }
  function parteMalla(m, n, d, grupos) {
    const g = enElMundo(m), [piel, dentro] = [].concat(m.material);
    const pon = (q, l, material) => { const x = new THREE.Mesh(q, material); x.userData.mandibula = m.userData.mandibula; x.castShadow = x.receiveShadow = true; grupos[l].add(x); };
    const partes = FT.partir(g, n, d, piel.side === THREE.DoubleSide);
    if (partes) { const interior = dentro || m.interior || (m.tapa ? ingredientes.interior(m.tapa) : piel); if (interior.anatomia) partes.forEach(q => interior.anatomia(q, m)); partes.forEach((q, l) => pon(q, l, [piel, interior])); return; }
    g.computeBoundingSphere();
    pon(g, g.boundingSphere.center.dot(n) >= d ? 0 : 1, m.material);
  }
  // Parte `o` por el plano de la línea del dedo (que pasa por p). Devuelve si de verdad ha quedado algo a los dos lados
  function parte(o, p, linea, dato, hechos) {
    const n = new THREE.Vector3(-linea.dy, linea.dx, 0).normalize(), d = n.dot(p), grupos = [new THREE.Group(), new THREE.Group()];
    o.updateMatrixWorld(true);
    (function baja(m) { if (!m.visible) return; if (m.isMesh) parteMalla(m, n, d, grupos); m.children.forEach(baja); })(o);
    if (grupos.some(g => !g.children.length)) { grupos.forEach(suelta); return false; }
    grupos.forEach((g, l) => {
      const s = l ? -1 : 1, eje = new THREE.Group(), { centro } = mide(g), fuerza = empuje * (hechos ? 0.6 : 1);
      eje.position.copy(centro); g.position.copy(centro).negate(); eje.add(g); sc.add(eje);
      trozos.push({ eje, ...vuelco(eje, n.clone().multiplyScalar(-s), centro.z), dato, hechos: hechos + 1, trazo: linea.trazo, vx: n.x * s * fuerza, vy: n.y * s * fuerza, vz: 1.7 * fuerza, w: s * (0.4 + Math.random() * 0.5) * fuerza, t: 0 });
    });
    return true;
  }
  // La cara del corte mira a la otra mitad (`cara`): se vuelca hasta enseñarla y sube lo que haga falta para no hundirse en la tabla
  function vuelco(eje, cara, z) {
    if (!ensena) return { suelo: z };
    const eje3 = cara.cross(ARRIBA).normalize(), antes = mide(eje).caja.min.z, derecho = eje.quaternion.clone();
    eje.quaternion.premultiply(giro.setFromAxisAngle(eje3, ensena));
    const hundido = antes - mide(eje).caja.min.z;
    eje.quaternion.copy(derecho);
    return { suelo: z + Math.max(0, hundido), vuelca: eje3, quedan: ensena };
  }
  // salta, cae a la mesa y se queda quieto
  function resbala(q, dt) {
    const p = q.eje.position, f = Math.exp(-dt * 2.2);
    q.vx *= f; q.vy *= f; q.vz -= 12 * dt;
    p.x += q.vx * dt; p.y += q.vy * dt; p.z += q.vz * dt;
    if (p.z < q.suelo) { p.z = q.suelo; q.vz = Math.abs(q.vz) * 0.3; q.w *= 0.5; }
    q.eje.quaternion.premultiply(giro.setFromAxisAngle(ARRIBA, q.w * dt));
    if (q.quedan > 0) {
      const a = Math.min(q.quedan, (ensena * dt) / VUELCA);
      q.eje.quaternion.premultiply(giro.setFromAxisAngle(q.vuelca, a));
      q.quedan -= a;
    }
  }
  function mueve(q, dt) {
    q.t += dt;
    if (q.t < 1.4) resbala(q, dt);
    if (q.t > ESPERA) q.eje.scale.setScalar(Math.max(0.001, 1 - (q.t - ESPERA) / SE_VA));
    if (q.t <= ESPERA + SE_VA) return true;
    suelta(q.eje);
    return false;
  }
  return {
    mide, parte, suelta,
    dura: ESPERA + SE_VA,
    get ejes() { return trozos.map(q => q.eje); },
    // La línea del dedo, de un punto a otro de la pantalla. `trazo` es esta pasada del dedo: lo que nace de un corte espera a la siguiente,
    // para que un solo gesto no lo haga migas
    linea(x0, y0, x1, y1, dx, dy, trazo) {
      const puntos = Array.from({ length: MUESTRAS }, (_, i) => { const k = i / (MUESTRAS - 1), p = camara.aMesa(FT.lerp(x0, x1, k), FT.lerp(y0, y1, k)); p.z = 0.3; return p; });
      return { puntos, dx, dy, trazo };
    },
    // el golpe de cuchillo: de arriba abajo por esa x, coja lo que coja
    golpe: recto => ({ recto, dx: 0, dy: 1 }),
    // el primer punto de la línea que cae encima de lo medido; undefined si no lo toca
    toca: ({ caja: { min, max }, centro }, linea) => (linea.recto !== undefined ? (linea.recto > min.x + FILO && linea.recto < max.x - FILO ? centro.clone().setX(linea.recto) : undefined) : linea.puntos.find(p => p.x > min.x && p.x < max.x && p.y > min.y - 0.1 && p.y < max.y + 0.1)),
    // corta los trozos que pille; devuelve los `dato` de los cortados
    corta(linea) {
      const cortados = [];
      for (const q of trozos.slice()) {
        if ((q.trazo && q.trazo === linea.trazo) || q.hechos >= VECES || q.t > ESPERA || trozos.length >= tope) continue;
        const m = mide(q.eje), p = m.radio > MIGA && this.toca(m, linea);
        if (p && parte(q.eje, p, linea, q.dato, q.hechos)) { trozos.splice(trozos.indexOf(q), 1); suelta(q.eje); cortados.push(q.dato); }
      }
      return cortados;
    },
    paso(dt) { trozos = trozos.filter(q => mueve(q, dt)); },
    limpia() { trozos.forEach(q => suelta(q.eje)); trozos = []; },
  };
};

;
// Fans Of Tapas · adaptador · CORTAR EL DECORADO: cada adorno de la mesa se parte por donde pasa el cuchillo, sus trozos también (trozos.js), y
// al rato sale el adorno entero en su sitio.
'use strict';
FT.creaCorteDecorado = (deco, trozos, reloj) => {
  const adornos = deco.map(o => ({ o, medida: trozos.mide(o), escala: o.scale.x, vuelve: 0, nace: 0 }));
  function vuelveASalir(a) {
    if (!a.o.visible && reloj.t > a.vuelve) { a.o.visible = true; a.nace = reloj.t; }
    if (!a.nace) return;
    const k = Math.min(1, (reloj.t - a.nace) / 0.35);
    a.o.scale.setScalar(a.escala * Math.max(0.001, FT.atras(k)));
    if (k >= 1) a.nace = 0;
  }
  return {
    // corta lo que pille la línea del dedo y devuelve cuántas cosas
    corta(...dedo) {
      const linea = trozos.linea(...dedo), tocados = trozos.corta(linea);
      for (const a of adornos) {
        const p = a.o.visible && !a.nace && trozos.toca(a.medida, linea);
        if (p && trozos.parte(a.o, p, linea, a, 0)) { a.o.visible = false; tocados.push(a); }
      }
      for (const a of tocados) a.vuelve = reloj.t + trozos.dura + 1;
      return tocados.length;
    },
    paso(dt) { trozos.paso(dt); adornos.forEach(vuelveASalir); },
  };
};

;
// Fans Of Tapas · adaptador · GUARNICIÓN: lo que acompaña a los trozos en el plato final, según los jamones: moho y gusanos (1), un limón y
// perejil (2) o corona de limones, tomates, aceitunas y perejil (3). Con 0 no hay nada: ese plato se tapa (platos-capa.js).
'use strict';
FT.creaGuarnicion = ({ mesh, M }) => {
  const { PI } = FT, V = (x, y, z) => new THREE.Vector3(x, y, z), entre = (a, b) => a + (b - a) * Math.random();
  const bola = (g, r, color, x, y, z, brillo = 0.2) => { const m = mesh(new THREE.SphereGeometry(r, 20, 14), M(color, brillo), g); m.position.set(x, y, z); return m; };
  function limon(g, x, y, z = 0.4) {
    const L = new THREE.Group();
    mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 36), M('#f4c81e', 0.4), L).rotation.x = PI / 2;
    mesh(new THREE.CircleGeometry(0.43, 36), M('#fff6c4', 0.4), L, 0).position.z = 0.075;
    for (let i = 0; i < 8; i++) mesh(new THREE.CircleGeometry(0.37, 8, (i * PI) / 4 + 0.06, PI / 4 - 0.12), M('#ffdf4d', 0.25), L, 0).position.z = 0.08;
    L.position.set(x, y, z); L.rotation.set(0.3, 0.2, 0); g.add(L);
  }
  function perejil(g, x, y, giro) { const h = bola(g, 0.16, '#3f8f35', x, y, 0.32, 0.6); h.scale.set(1, 0.5, 0.25); h.rotation.z = giro; }
  function gusano(g) {
    const x = entre(-1.8, 1.8), y = entre(-1.5, 1.3), puntos = [0, 1, 2, 3].map(k => V(x + k * 0.16, y + 0.09 * (k % 2), 0.5 + 0.12 * (k % 2)));
    return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos), 16, 0.06, 8), M('#f3e6bd', 0.4), g);
  }
  const MONTA = {
    1(g) {
      mesh(new THREE.CircleGeometry(1.9, 40), M('#7f9b2a', 0.15, 0, { transparent: true, opacity: 0.75 }), g, 0).position.z = 0.13;
      for (let i = 0; i < 26; i++) bola(g, entre(0.08, 0.3), ['#5f8a2c', '#89a83a', '#3f6b34'][i % 3], entre(-1.7, 1.7), entre(-1.2, 1.2), entre(0.35, 1), 0.95).scale.z = 0.5;
      return Array.from({ length: 7 }, () => gusano(g));
    },
    2(g) { limon(g, 1.7, 1.05); for (let i = 0; i < 5; i++) perejil(g, -1.8 + i * 0.2, 1.1 + 0.12 * (i % 2), i); return []; },
    3(g) {
      for (let i = 0; i < 9; i++) { const a = PI * (0.08 + 0.105 * i); limon(g, Math.cos(a) * 2, Math.sin(a) * 1.75 + 0.05, 0.42 + 0.02 * i); }
      for (let i = 0; i < 8; i++) {
        const a = -PI * (0.1 + 0.115 * i), x = Math.cos(a) * 2, y = Math.sin(a) * 1.75;
        bola(g, 0.27, i % 2 ? '#d9281c' : '#7f9a2c', x, y, 0.45);
        if (i % 2) perejil(g, x, y + 0.12, i); else bola(g, 0.1, '#e0301e', x + 0.05, y - 0.1, 0.68);
      }
      for (let i = 0; i < 24; i++) perejil(g, entre(-1.6, 1.6), entre(-1.25, 0.9), i);
      return [];
    },
  };
  let puesta = null, vivos = [];
  function quita() {
    if (!puesta) return;
    puesta.parent.remove(puesta); puesta.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } });
    puesta = null; vivos = [];
  }
  return {
    pon(plato, premio) { quita(); puesta = new THREE.Group(); vivos = MONTA[premio] ? MONTA[premio](puesta) : []; plato.add(puesta); },
    paso(t) { vivos.forEach((m, i) => { m.position.x = 0.12 * Math.sin(t * 5 + i * 2); }); },   // los gusanos se menean
    quita,
  };
};

;
// Fans Of Tapas · adaptador · TOQUE DE GRACIA: al acabar la canción el boquerón se deja cortar a tu gusto. Con el primer tajo se queda tieso
// (ojos en X y lengua fuera) y se cambia por una copia quieta de su malla, que se parte como los adornos (trozos.js). Al final los trozos,
// tal como han quedado, se van al plato, con su guarnición según los jamones.
'use strict';
FT.creaGracia = ({ sc, mesh, M, cv }, pez, trozos, guarnicion, anatomico) => {
  const { cl, lerp, sm, PI } = FT, { defs, bodyM, jawM, piezas, pups, lids, lengua } = pez;
  const LENTO = 1.3, AL_PLATO = 0.7, TAMANO = 0.68;   // segundos a cámara lenta y volando al plato; a cuánto se quedan los trozos en él
  const negro = new THREE.MeshBasicMaterial({ color: '#16181c' });
  const piel = bodyM.material.clone(); piel.vertexColors = false; piel.side = THREE.FrontSide;
  // la carne de un boquerón limpio: blanca, con sus vetas y la espina en medio
  const carne = anatomico ? FT.creaAnatomia({ M, cv }) : M('#fff', 0.6, 0, { map: cv(256, 256, (g, w) => {
    g.fillStyle = '#fbd9cc'; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#ef9c88'; g.lineWidth = 7;   // las vetas en V de la carne
    for (let x = -60; x < w; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 52, w / 2); g.lineTo(x, w); g.stroke(); }
    g.fillStyle = '#b8352a'; g.fillRect(0, w / 2 - 5, w, 10);
    g.fillStyle = '#fff6ee'; for (let x = 6; x < w; x += 16) g.fillRect(x, w / 2 - 3, 8, 6);   // la espina
  }) });
  carne.emissive.set(anatomico ? '#4a3a34' : '#6a4a40'); carne.emissiveMap = carne.map;   // la cara volcada recibe poca luz: que no se vea gris
  const perfil = [[0, 0], [1.75, 0], [2.15, 0.12], [2.75, 0.3], [2.8, 0.36], [2.7, 0.36], [2.1, 0.19], [1.7, 0.09], [0, 0.09]].map(p => new THREE.Vector2(...p));
  const plato = new THREE.Group(), loza = mesh(new THREE.LatheGeometry(perfil, 64), M('#fdfbf4', 0.18, 0, { side: 2 }), plato), filo = mesh(new THREE.TorusGeometry(2.45, 0.045, 8, 72), M('#1f6fb0', 0.25), plato, 0);
  loza.rotation.x = PI / 2; filo.position.z = 0.27; plato.visible = false; sc.add(plato);
  const equis = pups.map(([pupila]) => {
    const x = new THREE.Group();
    for (const a of [PI / 4, -PI / 4]) mesh(new THREE.BoxGeometry(0.29, 0.06, 0.05), negro, x, 0).rotation.z = a;
    x.position.z = 0.125; x.visible = false; pupila.parent.add(x);
    return x;
  });
  const delPez = [...defs.map(([g]) => sc.children.find(m => m.geometry === g)), ...piezas, lengua], foco = new THREE.Vector3();
  let escondidos = [], tieso = false, lento = 0, zoom = 0, vuelo = null, mohosos = [];

  function ojosEnX(si) { equis.forEach((x, i) => { x.visible = si; pups[i][0].visible = !si; lids[i].forEach(q => { q.visible = !si; }); }); }
  function copiaMalla(m) {
    const cuerpo = m === bodyM || m === jawM, q = new THREE.Mesh(m.geometry.clone().applyMatrix4(m.matrixWorld), cuerpo ? piel : m.material);
    if (cuerpo) { q.interior = carne; q.userData.mandibula = m === jawM; }
    q.castShadow = q.receiveShadow = true;
    return q;
  }
  // la malla del pez tal como está ahora, quieta
  function copia() {
    const G = new THREE.Group(), baja = m => { if (!m.visible) return; if (m.isMesh) G.add(copiaMalla(m)); m.children.forEach(baja); };
    for (const o of delPez) { o.updateMatrixWorld(true); baja(o); }
    return G;
  }
  function primerTajo(linea) {
    ojosEnX(true);
    const G = copia(), p = trozos.toca(trozos.mide(G), linea), partido = !!p && trozos.parte(G, p, linea, null, 0);
    trozos.suelta(G);
    if (!partido) { ojosEnX(false); return 0; }
    escondidos = delPez.filter(o => o.visible); escondidos.forEach(o => { o.visible = false; });
    tieso = true; foco.copy(p);
    return 1;
  }
  // el del plato podrido: cada pintura, en verde (una copia, que las del pez son de todos)
  function enmohece(ejes) {
    const verdes = new Map(), verde = m => {
      if (!verdes.has(m)) { const q = m.clone(); q.color.multiply(new THREE.Color('#8fae3e')); verdes.set(m, q); }
      return verdes.get(m);
    };
    for (const e of ejes) e.traverse(m => { if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(verde) : verde(m.material); });
    mohosos = [...verdes.values()];
  }
  // anatómico: bien colocado se inclina para que se le vea el corte (la cabeza, el de detrás; los demás, el de delante), sin clavarse en el plato
  const caja = new THREE.Box3(), HUNDE = 0.5;
  function ensenaElCorte(e, giro) {
    caja.setFromObject(e);
    const largo = ((caja.max.x - caja.min.x) / 2) * TAMANO, primero = !trozos.ejes.some(o => o.position.x < e.position.x);
    giro.y += (primero ? -1 : 1) * Math.min(1, Math.asin(Math.min(1, HUNDE / largo)) * 1.25);
  }
  // adónde va cada trozo: con 3 jamones, bien colocado, tal como lo has cortado; si no, de cualquier manera
  function sitio(e, medio, bien) {
    const a = e.position.clone().sub(medio).multiplyScalar(TAMANO), giro = e.rotation.clone(), al = n => (Math.random() - 0.5) * n;
    if (!bien) { a.multiplyScalar(0.8); a.x += al(0.7); a.y += al(1.3); giro.set(al(1), al(1.2), giro.z + al(2.4)); }
    if (bien && anatomico) { ensenaElCorte(e, giro); a.x *= 1.12; }
    const r = Math.hypot(a.x, a.y);
    if (r > 1.7) a.multiplyScalar(1.7 / r);
    return { eje: e, de: e.position.clone(), a: a.setZ(bien ? (anatomico ? 0.8 : 0.45) : 0.55 + Math.random() * 0.25), giraDe: e.rotation.clone(), giro };
  }
  function vuelaAlPlato(dt) {
    vuelo.t += dt;
    const k = sm(cl(vuelo.t / AL_PLATO)), alto = Math.sin(k * PI) * 1.6;
    plato.scale.setScalar(Math.max(0.001, FT.atras(cl(vuelo.t / 0.35))));
    guarnicion.paso(vuelo.t);
    for (const { eje, de, a, giraDe, giro } of vuelo.trozos) { eje.rotation.set(lerp(giraDe.x, giro.x, k), lerp(giraDe.y, giro.y, k), lerp(giraDe.z, giro.z, k)); eje.position.lerpVectors(de, a, k); eje.position.z += alto; eje.scale.setScalar(lerp(1, TAMANO, k)); }
  }
  return {
    foco,
    get tieso() { return tieso; },
    get zoom() { return zoom; },
    get cuantos() { return trozos.ejes.length; },
    // P, compas y t: cómo está el pez ahora. Devuelve cuántas cosas ha partido la línea del dedo
    corta(P, compas, t, mueve, ...dedo) {
      const final = dedo[dedo.length - 1], linea = final && final.recto !== undefined ? trozos.golpe(final.recto) : trozos.linea(...dedo);
      if (tieso) return trozos.corta(linea).length;
      bodyM.geometry.computeBoundingBox();   // la malla cambia en cada imagen y three guarda la caja de la primera vez
      if (!trozos.toca(trozos.mide(bodyM), linea)) return 0;
      mueve.paso(0, { ...P, mouth: 0.75, beat: 0, tong: 1, smile: 0, arch: 0.1 }, compas, t);
      return primerTajo(linea);
    },
    // el primer tajo de una partida bordada: cámara lenta y de cerca
    lentamente() { lento = LENTO; },
    get servido() { return vuelo ? vuelo.t : 0; },   // segundos desde que se sirvió
    alPlato(premio) {
      const ejes = trozos.ejes, medio = ejes.reduce((s, e) => s.add(e.position), new THREE.Vector3()).multiplyScalar(1 / ejes.length);
      vuelo = { t: 0, trozos: ejes.map(e => sitio(e, medio, premio === 3)) };
      if (premio === 1) enmohece(ejes);
      guarnicion.pon(plato, premio); plato.visible = true;
    },
    paso(dt) {
      lento = Math.max(0, lento - dt);
      zoom += ((lento > 0 ? 0.5 : 0) - zoom) * Math.min(1, dt * 7);
      if (vuelo) vuelaAlPlato(dt); else trozos.paso(lento > 0 ? dt * 0.16 : dt);
    },
    limpia() {
      if (!tieso) return;
      trozos.limpia(); ojosEnX(false); escondidos.forEach(o => { o.visible = true; });
      tieso = false; vuelo = null; lento = zoom = 0; plato.visible = false; guarnicion.quita(); mohosos.forEach(m => m.dispose()); mohosos = [];
    },
  };
};

;
// Fans Of Tapas · adaptador · SE RINDE: al acabar la canción el boquerón saca una bandera blanca y, si nadie lo corta a tiempo, se le ve
// libre saltando las olas. La bandera va pegada al lomo; el mar tapa la mesa y la postura de los saltos se escribe encima de la del pez.
'use strict';
FT.creaRendicion = ({ sc, M, mesh, cv }, { espina, cuchillo }) => {
  const { PI, cl, lerp, atras } = FT, donde = new THREE.Vector3();
  const bandera = new THREE.Group(), tela = new THREE.PlaneGeometry(1.15, 0.75, 14, 2), quieta = tela.attributes.position.array.slice();
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 8), M('#8a5528', 0.7), bandera, 0).position.set(0, 0.85, 0);
  mesh(tela, M('#fffdf5', 0.8, 0, { side: 2 }), bandera).position.set(0.6, 1.3, 0);
  bandera.rotation.x = 0.35;
  const TAMANO = 1.35;
  const mar = new THREE.Group(), agua = cv(512, 512, (g, w) => {
    const d = g.createLinearGradient(0, 0, 0, w);
    d.addColorStop(0, '#7fd3ef'); d.addColorStop(1, '#1f7fb8'); g.fillStyle = d; g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const x = (i * 137) % w, y = (i * 89) % w; g.beginPath(); g.arc(x, y, 13, PI * 1.15, PI * 1.85); g.stroke(); }
  });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(36, 22), new THREE.MeshBasicMaterial({ map: agua, toneMapped: false }));
  fondo.position.z = 1.4; mar.add(fondo);
  // tres filas de olas delante: el pez sale y se zambulle entre ellas
  const olas = [['#2f9fd0', -1.3, 2.5], ['#1f7fb8', -2.2, 3], ['#176a9e', -3.1, 3.4]].map(([color, alto, z]) => {
    const forma = new THREE.Shape();
    forma.moveTo(-18, -8);
    for (let x = -18; x <= 18; x += 2) forma.quadraticCurveTo(x + 0.5, 0.75, x + 1, 0), forma.quadraticCurveTo(x + 1.5, -0.45, x + 2, 0);
    forma.lineTo(20, -8);
    const ola = new THREE.Mesh(new THREE.ShapeGeometry(forma, 8), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    ola.position.set(0, alto, z); mar.add(ola);
    return ola;
  });
  bandera.visible = mar.visible = false; sc.add(bandera, mar);
  let izada = -1, libre = -1;

  function ondea(dt) {
    izada += dt;
    const a = tela.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) a[i + 2] = Math.sin(quieta[i] * 6 - izada * 9) * 0.09 * (quieta[i] + 0.6);
    tela.attributes.position.needsUpdate = true; tela.computeVertexNormals();
    bandera.scale.setScalar(TAMANO * Math.max(0.001, atras(cl(izada / 0.35))));
    bandera.position.copy(espina.at(0.42, 0.45, 0.45, donde));
    bandera.rotation.z = 0.12 * Math.sin(izada * 4);
  }
  // los saltos: de derecha a izquierda (hacia donde mira), saliendo y entrando entre las olas
  function salta(P) {
    const salto = 1.35, u = (libre % salto) / salto, x = 4.4 - (libre / 4) * 8;
    Object.assign(P, { x, y: -2.4 + 3.0 * Math.sin(PI * u), z: 2.75, yaw: lerp(-0.75, 0.75, u), pitch: 0, roll: 0, len: 0.85, arch: 0.25 * Math.cos(PI * u), wave: 2.6, lid: 0.05, smile: 1.5, mouth: 0.35, beat: 0, tong: 0, zoom: 0, wink: u > 0.45 && u < 0.65 && libre > salto ? 1 : 0 });
    olas.forEach((o, i) => { o.position.x = Math.sin(libre * (1.4 + i * 0.3) + i * 2) * 0.9; });
  }
  return {
    get enElMar() { return libre >= 0; },
    iza() { izada = 0; bandera.visible = true; },
    arria() { izada = -1; bandera.visible = false; },
    suelta() { this.arria(); libre = 0; mar.visible = true; cuchillo.ver(false); },
    // cada imagen, antes de mover el pez: en el mar cambia su postura
    paso(dt, P) {
      if (izada >= 0) ondea(dt);
      if (libre >= 0) { libre += dt; salta(P); }
    },
    limpia() { this.arria(); libre = -1; mar.visible = false; cuchillo.ver(true); },
  };
};

;
// Fans Of Tapas · adaptador · RECORTAR: las herramientas de papel: `recorta` dibuja algo en un lienzo de 260x260 con el centro en 0,0 y le pone
// borde blanco y sombra; `P` pinta un trazo y `O` un óvalo.
'use strict';
FT.papel = (() => {
  const T = 260,
    lienzo = () => {
      const c = document.createElement('canvas');
      c.width = c.height = T;
      return c;
    };
  // Dibuja la figura, le pone borde blanco de papel recortado y una sombra
  function recorta(f) {
    const a = lienzo(),
      g = a.getContext('2d');
    g.translate(T / 2, T / 2);
    g.lineJoin = g.lineCap = 'round';
    f(g);
    const s = lienzo(),
      q = s.getContext('2d');
    q.drawImage(a, 0, 0);
    q.globalCompositeOperation = 'source-in';
    q.fillStyle = '#fffdf7';
    q.fillRect(0, 0, T, T);
    const o = lienzo(),
      k = o.getContext('2d');
    const borde = lienzo(),
      b = borde.getContext('2d');
    for (let i = 0; i < 28; i++) {
      const r = (i * Math.PI) / 14;
      b.drawImage(s, Math.cos(r) * 8, Math.sin(r) * 8);
    }
    k.shadowColor = 'rgba(50,20,5,.45)';
    k.shadowBlur = 7;
    k.shadowOffsetX = 3;
    k.shadowOffsetY = 5;
    k.drawImage(borde, 0, 0);
    k.shadowColor = 'transparent';
    k.drawImage(a, 0, 0);
    return o;
  }
  const P = (g, c, d, l, w = 4) => {
    const p = new Path2D(d);
    if (c) {
      g.fillStyle = c;
      g.fill(p);
    }
    if (l) {
      g.strokeStyle = l;
      g.lineWidth = w;
      g.stroke(p);
    }
    return p;
  };
  const O = (g, c, x, y, a, b = a, r = 0) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, a, b, r, 0, 7);
    g.fill();
  };
  return { recorta, P, O };
})();

;
// Fans Of Tapas · adaptador · FIGURAS DE PAPEL: los recortes, dibujados por código con su borde blanco: bailaoras (dos posturas) y farolillos.
'use strict';
FT.creaFiguras = () => {
  const { recorta, P, O } = FT.papel;
  const flor = (g, x, y, r, c = '#e23b2e') => {
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      O(g, c, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55);
    }
    O(g, '#a81d16', x, y, r * 0.45);
  };
  // Bailaora con bata de cola de lunares; dos posturas para que baile
  function bailaora(c1, c2, lunar, m) {
    return g => {
      g.scale(m, 1);
      g.lineWidth = 12;
      g.strokeStyle = '#e9ad82';
      P(g, null, 'M-14 -42 C-46 -52 -50 -84 -22 -108', '#e9ad82', 11);
      P(g, null, 'M15 -42 C48 -34 56 -10 26 2', '#e9ad82', 11);
      O(g, '#7a4a1e', -20, -112, 7, 9);
      const falda = P(g, c1, 'M-17 -2 C-26 30 -66 62 -92 94 C-60 112 40 112 84 100 C70 60 28 34 18 -2 Z');
      g.save();
      g.clip(falda);
      for (let y = 0; y < 8; y++) for (let x = -7; x < 8; x++) O(g, lunar, x * 19 + (y % 2) * 9.5, y * 15 + 6, 4.2);
      g.restore();
      for (const [y, w, x0] of [
        [62, 62, -6],
        [80, 80, -6],
        [98, 92, -6],
      ]) {
        g.fillStyle = c2;
        g.beginPath();
        const n = 9;
        g.moveTo(x0 - w, y);
        for (let i = 0; i < n; i++) {
          const x = x0 - w + (2 * w * (i + 0.5)) / n;
          g.quadraticCurveTo(x, y + 17, x0 - w + (2 * w * (i + 1)) / n, y);
        }
        g.lineTo(x0 + w, y - 7);
        g.quadraticCurveTo(x0, y - 1, x0 - w, y - 7);
        g.fill();
      }
      P(g, c1, 'M-19 -46 C-10 -52 10 -52 19 -46 L15 0 L-15 0 Z');
      P(g, c2, 'M-27 -42 C-14 -28 14 -28 27 -42 L22 -22 C10 -12 -10 -12 -22 -22 Z');
      P(g, '#e9ad82', 'M-6 -60 L6 -60 L7 -44 L-7 -44 Z');
      O(g, '#2b1712', 2, -79, 20, 22);
      O(g, '#2b1712', 19, -70, 11);
      O(g, '#f0ba90', -2, -74, 15, 18);
      P(g, '#2b1712', 'M-18 -80 C-14 -98 12 -98 17 -76 C8 -84 -6 -88 -18 -80 Z');
      flor(g, 12, -92, 11);
      P(g, null, 'M-11 -75 Q-8 -72 -5 -75 M3 -75 Q6 -72 9 -75', '#2b1712', 2.4);
      P(g, '#c8261c', 'M-6 -66 Q-1 -60 4 -66 Z');
      O(g, '#ffc62e', 15, -62, 3.5, 5);
    };
  }
  const farol = (c, d) => g => {
    P(g, null, 'M0 -112 L0 -66', '#7a4a1e', 4);
    for (let i = -3; i <= 3; i++) {
      const x = i * 17;
      P(
        g,
        i % 2 ? c : d,
        `M${x * 0.45 - 6} -60 Q${x * 1.25 - 11} 0 ${x * 0.45 - 6} 60 L${x * 0.45 + 6} 60 Q${x * 1.25 + 11} 0 ${x * 0.45 + 6} -60 Z`,
      );
    }
    P(g, '#ffc62e', 'M-30 -68 L30 -68 L26 -56 L-26 -56 Z M-26 56 L26 56 L30 68 L-30 68 Z');
    P(g, null, 'M-14 68 L-16 96 M0 68 L0 104 M14 68 L16 96', c, 5);
  };
  // cada figura, por su nombre; de las bailaoras se usa la primera postura (la otra es la misma del revés)
  return {
    roja: recorta(bailaora('#d3261c', '#fff3d6', '#fff3d6', 1)),
    amarilla: recorta(bailaora('#ffb81f', '#d3261c', '#d3261c', -1)),
    azul: recorta(bailaora('#1f7fb8', '#ffffff', '#ffffff', 1)),
    farolRojo: recorta(farol('#d3261c', '#fff3d6')),
    farolVerde: recorta(farol('#2f9a4a', '#ffe08a')),
  };
};

;
// Fans Of Tapas · adaptador · OBJETOS DE PAPEL: los dibujos de los menús, como imágenes: el jamón de premio, el candado y uno por dificultad
// (clavel, abanico, castañuelas y cuchillo).
'use strict';
FT.creaObjetos = () => {
  const { recorta, P, O } = FT.papel, { lerp, PI } = FT;
  const jamon = g => {
    g.rotate(-0.5);
    P(g, '#8c3b22', 'M-98 -12 C-70 -22 -46 -20 -20 -40 C20 -66 78 -50 84 0 C88 52 26 62 -14 36 C-44 18 -70 10 -98 8 Z');
    P(g, '#f6d9b8', 'M10 -42 C50 -52 76 -30 76 0 C76 36 36 44 12 30 C-6 16 -8 -32 10 -42 Z');
    P(g, '#c8372f', 'M18 -32 C48 -40 66 -24 66 0 C66 28 38 34 20 22 C6 10 4 -24 18 -32 Z');
    P(g, null, 'M24 -18 Q42 -26 56 -12 M20 2 Q40 -6 60 6 M26 18 Q40 12 52 20', '#f3b7a4', 4);
    P(g, '#2b1712', 'M-112 -18 L-92 -16 L-92 12 L-112 10 Z');
    O(g, '#f3cf8e', 42, -2, 5);
  };
  // corona de pétalos: radio, color y cuántos
  function petalos(g, r, color, n) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n + r;
      O(g, color, Math.cos(a) * r * 0.72, -34 + Math.sin(a) * r * 0.6, r * 0.36, r * 0.3, a);
    }
  }
  const clavel = g => {
    P(g, null, 'M0 10 C6 50 -4 80 4 108', '#3f8f2e', 8);
    P(g, '#4da23a', 'M2 62 C30 40 48 48 54 38 C50 74 24 80 2 74 Z M-14 0 L14 0 L8 30 L-8 30 Z');
    [[56, '#c21d16', 13], [42, '#e23b2e', 11], [27, '#f2594a', 9], [13, '#ff8a7a', 6]].forEach(c => petalos(g, ...c));
  };
  const abanico = g => {
    const n = 11, A = -2.72, B = -0.42;
    g.translate(0, 62);
    for (let i = 0; i < n; i++) {
      const a = lerp(A, B, i / n), b = lerp(A, B, (i + 1) / n), m = (a + b) / 2;
      g.fillStyle = i % 2 ? '#d3261c' : '#f2594a';
      g.beginPath(); g.arc(0, 0, 112, a, b); g.arc(0, 0, 48, b, a, true); g.fill();
      P(g, null, `M0 0 L${Math.cos(m) * 56} ${Math.sin(m) * 56}`, '#8a5a26', 4);
    }
  };
  const castanuelas = g => {
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 36, 20); g.rotate(s * 0.35);
      P(g, '#5b2a14', 'M0 -40 C34 -40 42 0 30 30 C16 52 -16 52 -30 30 C-42 0 -34 -40 0 -40 Z');
      O(g, '#8a4a26', 0, 8, 20, 24); O(g, '#6b3318', 3, 11, 15, 19);
      g.restore();
      P(g, '#ffc62e', `M${s * 10} -54 L${s * 34} -72 L${s * 30} -44 Z`);
    }
    P(g, null, 'M-28 -18 C-10 -64 10 -64 28 -18', '#d3261c', 7);
    O(g, '#d3261c', 0, -52, 9);
  };
  const cuchillo = g => {
    P(g, '#cfd8dd', 'M-92 44 L64 -70 Q100 -82 90 -38 L-30 68 Z', '#4a565e', 5);
    P(g, '#a3160f', 'M-92 44 L-30 68 L-54 90 L-106 68 Z');
    P(g, null, 'M26 -26 l12 22 l-22 9 l15 22', '#a3160f', 8);
  };
  const candado = g => {
    P(g, null, 'M-38 -8 V-38 a38 38 0 0 1 76 0 V-8', '#f3dfb0', 18);
    P(g, '#ffc62e', 'M-60 -14 H60 V76 H-60 Z', '#7a4408', 8);
    O(g, '#7a4408', 0, 22, 12); P(g, '#7a4408', 'M-6 24 H6 V54 H-6 Z');
  };
  const url = f => recorta(f).toDataURL();
  return { jamon: url(jamon), candado: url(candado), facil: url(clavel), normal: url(abanico), dificil: url(castanuelas), pesadilla: url(cuchillo) };
};

;
// Fans Of Tapas · adaptador · RECORTES DE PAPEL: farolillos colgados arriba y sevillanas con su palito abajo, que van saliendo según avanza
// la canción y bailan al compás, y el confeti. Se dibujan en la capa de encima.
'use strict';
FT.creaRecortes = (figuras, tam) => {
  const { lerp, sm, atras, PI } = FT, COLORES = ['#d3261c', '#ffc62e', '#1f7fb8', '#2f9a4a', '#ff8a1f', '#fff3d6'];
  const farol = (x, dibujo) => ({ farol: true, x, alto: 0.17, dibujo, sale: 0, v: 0 }), sevillana = (x, alto, dibujo) => ({ farol: false, x, alto, dibujo, sale: 0, v: 0 });
  // en el orden en que salen
  const lista = [farol(0.24, 'farolRojo'), sevillana(0.055, 0.34, 'roja'), farol(0.76, 'farolVerde'), farol(0.5, 'farolRojo'), sevillana(0.945, 0.34, 'amarilla'), farol(0.37, 'farolVerde'),
    farol(0.63, 'farolRojo'), sevillana(0.145, 0.29, 'azul'), farol(0.89, 'farolRojo'), farol(0.305, 'farolRojo'), sevillana(0.855, 0.29, 'roja'), farol(0.695, 'farolVerde'), farol(0.435, 'farolVerde'), farol(0.565, 'farolVerde')];
  const azar = () => Math.random() - 0.5;
  let confeti = [], color = 0;

  function papelito(i, lados) {
    const s = i % 2 ? 1 : -1, comun = { c: COLORES[color++ % COLORES.length], r: 4 + Math.random() * 5, t: 0, redondo: i % 3 === 0 };
    if (lados) return { ...comun, x: s < 0 ? -5 : tam.ancho + 5, y: tam.alto * (0.55 + 0.4 * Math.random()), vx: -s * (120 + Math.random() * 420), vy: -(260 + Math.random() * 420), a: Math.random() * 6, w: azar() * 14 };
    return { ...comun, x: Math.random() * tam.ancho, y: -10 - Math.random() * 90, vx: azar() * 60, vy: 40 + Math.random() * 80, a: 0, w: azar() * 12 };
  }
  function pintaFarol(g, s, i, b, animo) {
    const h = tam.alto * s.alto;
    g.translate(tam.ancho * s.x, -h * 1.15 * (1 - s.sale) - 4);
    g.rotate(Math.sin((b * PI) / 2 + i * 1.3) * 0.13 * animo);
    g.drawImage(figuras[s.dibujo], -h / 2, -h * 0.06, h, h);
  }
  // hacia dónde mira y cuánto se le ve: una vez cada 8 pulsos le dan la vuelta al palito
  function cara(turno, enPulso) {
    const lado = Math.floor(turno / 8) % 2 ? -1 : 1, c = lado * (turno % 8 === 7 ? Math.cos(PI * sm(Math.min(1, enPulso * 1.25))) : 1);
    return Math.abs(c) < 0.06 ? 0.06 : c;
  }
  // como un papel pegado a un palo que mueves con la mano: tirón al empezar cada pulso y luego quieto
  function pintaSevillana(g, s, i, b, animo) {
    const h = tam.alto * s.alto, palo = h * 0.58, pulso = Math.floor(b), enPulso = b - pulso, lado = (((pulso + i) % 2) + 2) % 2 ? 1 : -1;
    g.translate(tam.ancho * s.x, tam.alto + h * 0.12 + h * 1.7 * (1 - s.sale) - Math.sin(Math.min(1, enPulso * 2) * PI) * h * 0.12 * animo);
    g.rotate(lerp(-lado, lado, atras(Math.min(1, enPulso * 3.2))) * 0.13 * animo);
    g.fillStyle = '#8a5526'; g.fillRect(-3.5, -palo - h * 0.45, 7, palo + h * 0.6);
    g.fillStyle = '#d9a566'; g.fillRect(-2, -palo - h * 0.45, 3, palo + h * 0.6);
    g.translate(0, -palo - h * 0.36);
    g.scale(cara((((pulso + i * 2) % 16) + 16) % 16, enPulso), 1);
    g.drawImage(figuras[s.dibujo], -h / 2, -h / 2, h, h);
  }
  function mueveConfeti(c, i, dt) {
    c.t += dt; c.vy = Math.min(150, c.vy + 620 * dt); c.vx *= 1 - 1.4 * dt;
    c.x += c.vx * dt + Math.sin(c.t * 5 + i) * 0.7; c.y += c.vy * dt; c.a += c.w * dt;
    return c.y <= tam.alto + 12 && c.t <= 6;
  }
  function pintaConfeti(g, c, i) {
    g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.scale(1, Math.cos(c.t * 7 + i)); g.fillStyle = c.c;
    if (c.redondo) { g.beginPath(); g.arc(0, 0, c.r * 0.7, 0, 7); g.fill(); } else g.fillRect(-c.r, -c.r * 0.5, c.r * 2, c.r);
    g.restore();
  }
  return {
    total: lista.length,
    confeti(n, lados = true) { for (let i = 0; i < n && confeti.length < 170; i++) confeti.push(papelito(i, lados)); },
    limpia() { confeti = []; },
    // cuantos: los que asoman; b: el compás en pulsos; fiesta: de 0 a 1, cuánto se mueven
    pinta(g, dt, cuantos, b, fiesta) {
      const animo = lerp(0.8, 1.2, fiesta);
      lista.forEach((s, i) => {
        s.v += (((i < cuantos ? 1 : 0) - s.sale) * 110 - s.v * 14) * dt; s.sale += s.v * dt;   // un muelle
        if (s.sale < 0.01 && i >= cuantos) return;
        g.save(); (s.farol ? pintaFarol : pintaSevillana)(g, s, i, b, animo); g.restore();
      });
      confeti = confeti.filter((c, i) => mueveConfeti(c, i, dt));
      confeti.forEach((c, i) => pintaConfeti(g, c, i));
    },
  };
};

;
// Fans Of Tapas · adaptador · LOGOS DE BAR: los diez sellos redondos para escoger, pintados en un lienzo con el nombre del bar en el aro de
// arriba. `objetos` son los dibujos de papel de los menús (FT.creaObjetos), que cuatro sellos reutilizan.
'use strict';
FT.creaLogos = objetos => {
  const LADO = 276, VUELTA = Math.PI * 2;
  const imagen = src => Object.assign(new Image(), { src });
  const papel = { jamon: imagen(objetos.jamon), abanico: imagen(objetos.normal), castanuelas: imagen(objetos.dificil), clavel: imagen(objetos.facil) };
  const listo = Promise.all(Object.values(papel).map(i => i.decode().catch(e => console.warn('Tapas: un dibujo de logo no carga', e))));
  const O = (x, X, Y, r, color, ry = r) => { x.fillStyle = color; x.beginPath(); x.ellipse(X, Y, r, ry, 0, 0, VUELTA); x.fill(); };
  const P = (x, color, d, borde, ancho) => {
    const q = new Path2D(d);
    if (color) { x.fillStyle = color; x.fill(q); }
    if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.lineCap = 'round'; x.stroke(q); }
  };
  const recorte = nombre => x => x.drawImage(papel[nombre], -70, -70, 140, 140);
  const boqueron = x => {
    P(x, '#2b6ca3', 'M-62 0 q40 -36 80 -4 l28 -20 q-8 24 0 48 l-28 -20 q-40 32 -80 -4 Z');
    O(x, -38, -6, 7, '#fff'); O(x, -38, -6, 3, '#23395b'); P(x, null, 'M-20 -14 q12 14 0 30', '#cfe6f5', 4);
  };
  const pulpo = x => {
    for (const i of [-2, -1, 0, 1, 2]) P(x, null, `M${i * 14} 10 q${i * 4} 34 ${i * 16} 36 q${i * 9 || 6} 0 ${i * 7 || 4} -14`, '#c4375a', 11);
    O(x, 0, -18, 38, '#d8476a', 34);
    for (const s of [-13, 13]) { O(x, s, -18, 8, '#fff'); O(x, s, -17, 4, '#23120d'); }
  };
  const aceituna = x => {
    P(x, null, 'M-55 55 L55 -55', '#a8743a', 7);
    for (const [X, Y] of [[-26, 26], [20, -20]]) { O(x, X, Y, 30, '#7f9a2c', 27); O(x, X + 9, Y - 7, 10, '#d3261c'); }
  };
  const tortilla = x => {
    const cuna = 'M0 0 L62 0 A62 62 0 1 1 31 -54 Z';
    P(x, '#f1b62c', cuna); P(x, null, cuna, '#b56b10', 7);
    for (const [X, Y] of [[-20, -14], [-28, 20], [8, 30], [30, 22], [-2, -30]]) O(x, X, Y, 7, '#fbe08a');
  };
  const porron = x => {
    P(x, '#9ec9c2', 'M-34 50 q-18 -50 24 -62 l2 -40 h20 l2 40 q40 10 28 62 Z'); P(x, '#a3160f', 'M-32 46 q-10 -26 10 -40 q26 8 44 -2 q22 14 14 42 Z');
    P(x, null, 'M22 6 L60 -50', '#9ec9c2', 12); P(x, '#8a5528', 'M-12 -62 h24 v12 h-24 Z');
  };
  const gamba = x => {
    P(x, null, 'M30 -34 q-70 -14 -66 34 q6 36 52 34', '#f26b3a', 30);
    for (const d of ['M6 -38 l-8 30', 'M-22 -26 l18 22', 'M-32 2 l28 4']) P(x, null, d, '#ffc0a0', 5);
    P(x, '#d94d1f', 'M18 34 l34 -16 l-4 20 l4 16 Z'); O(x, 34, -38, 7, '#23120d'); P(x, null, 'M38 -44 q22 -18 26 -34', '#d94d1f', 3);
  };
  // [dibujo, color del aro, color del fondo], en el orden del número que guarda el servidor
  const SELLOS = [[recorte('jamon'), '#d3261c', '#fffdf6'], [boqueron, '#2b6ca3', '#fffdf6'], [pulpo, '#8f130c', '#ffe9a8'], [aceituna, '#3f7d2e', '#fffdf6'],
    [tortilla, '#c25a00', '#fffdf6'], [porron, '#23395b', '#f6d9b8'], [gamba, '#e07a12', '#fffdf6'], [recorte('abanico'), '#a3160f', '#fff3d6'],
    [recorte('castanuelas'), '#5a2a10', '#ffe9a8'], [recorte('clavel'), '#1f6fb0', '#fffdf6']];
  function rotulo(x, texto) {
    x.font = '700 30px "Oleo Script"'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const letras = [...texto], anchos = letras.map(l => x.measureText(l).width), total = anchos.reduce((a, b) => a + b, 0);
    const k = Math.min(1, 250 / (total || 1)), R = 108;
    let a = -(total * k) / 2 / R;
    letras.forEach((l, i) => {
      a += (anchos[i] * k) / 2 / R;
      x.save(); x.rotate(a); x.translate(0, -R); x.scale(k, 1); x.fillText(l, 0, 0); x.restore();
      a += (anchos[i] * k) / 2 / R;
    });
  }
  const hechos = new Map();
  // la imagen (dataURL) del sello n con ese nombre alrededor; hay que esperar antes a `listo`
  function de(n, nombre = '') {
    const clave = `${n}|${nombre}`;
    if (hechos.has(clave)) return hechos.get(clave);
    const [dibuja, color, fondo] = SELLOS[n] || SELLOS[0];
    const lienzo = Object.assign(document.createElement('canvas'), { width: LADO, height: LADO }), x = lienzo.getContext('2d');
    x.translate(LADO / 2, LADO / 2);
    O(x, 0, 0, 137, color); O(x, 0, 0, 127, fondo);
    x.strokeStyle = color; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 86, 0, VUELTA); x.stroke();
    x.save(); if (!nombre) x.scale(1.3, 1.3); dibuja(x); x.restore();
    x.fillStyle = color;
    if (nombre) { rotulo(x, nombre); x.font = '700 22px "Oleo Script"'; x.fillText(tr('Bar de tapas'), 0, 108); }
    const url = lienzo.toDataURL();
    hechos.set(clave, url);
    return url;
  }
  return { listo, de };
};

;
// Fans Of Tapas · adaptador · ALMACÉN LOCAL: los récords y los jamones de cada dificultad, el cuchillo elegido, si ya se vio la práctica el ajuste del sonido, el bar y las marcas sin subir, en este móvil (clave
// AJUSTES.guardado). `almacenamiento` es una función que lo da, porque en un navegador que lo tiene bloqueado falla hasta pedirlo. `alCambiar(datos, nuevo)` avisa a quien lo suba a la nube. Sin almacenamiento (modo privado) o con el JSON roto se juega igual, sin guardar.
'use strict';
FT.creaAlmacenLocal = (clave, almacenamiento, alCambiar = () => {}) => {
  const NUEVO = { records: {}, jamones: {}, cuchillo: 'negro', visto: false, bar: null };
  const APARATO = { retraso: 0, porSubir: [], musica: 100, efectos: 100, vibra: true, barra: 'abajo', estilo: 'madera', estiloEspejo: 'aceitunas', prueba: { records: {}, jamones: {} } };   // prueba: lo ganado con lo que está a prueba (barra en espejo), aparte de lo de verdad
  // lo de este móvil, en su propia clave: no sube a la cuenta ni lo pisa la de otro aparato
  const lee = (k, base) => {
    try { return { ...base, ...JSON.parse(almacenamiento().getItem(k)) }; } catch (e) { console.warn('Tapas: no se puede leer lo guardado', e); return { ...base }; }
  };
  const escribe = (k, v) => {
    try { almacenamiento().setItem(k, JSON.stringify(v)); return true; } catch (e) { console.warn('Tapas: no se puede guardar', e); return false; }
  };
  let partida = lee(clave, NUEVO), aparato = lee(clave + '-aparato', APARATO);
  alCambiar(partida, false);
  return {
    get datos() { return { ...partida, ...aparato }; },
    guarda(cambios) {
      const suyas = Object.entries(cambios).filter(([k]) => k in APARATO), otras = Object.entries(cambios).filter(([k]) => !(k in APARATO));
      let escrito = true;
      if (suyas.length) { aparato = { ...aparato, ...Object.fromEntries(suyas) }; escrito = escribe(clave + '-aparato', aparato); }
      if (otras.length) { partida = { ...partida, ...Object.fromEntries(otras) }; escrito = escribe(clave, partida) && escrito; alCambiar(partida, true); }
      return escrito;
    },
  };
};

;
// Fans Of Tapas · adaptador · RANKING: el bar y las marcas en el servidor (servidor/354-tapas-ranking.sql), con la cuenta de core (vale la
// de invitado, sin registro). Las partidas sin subir se guardan en el almacén y se reintentan al acabar otra o al abrir la pizarra.
'use strict';
FT.creaRanking = (cuenta, almacen) => {
  const activa = () => !!(cuenta && cuenta.activa);
  const es = (e, motivo) => motivo.test(String((e && e.message) || e));
  const esperada = e => es(e, /marca_imposible|marca_pronto/);   // un «no» de las reglas: no se apunta como fallo del servidor
  let subiendo = null;
  const quita = marca => almacen.guarda({ porSubir: almacen.datos.porSubir.filter(m => m !== marca) });
  async function subeTodas() {
    if (!activa()) return;
    for (const marca of [...almacen.datos.porSubir]) {
      try { await cuenta.rpc('tapas_marca', { p_nivel: marca.nivel, p_puntos: marca.puntos, p_jamones: marca.jamones }, esperada); } catch (e) {
        if (es(e, /marca_pronto/)) continue;   // muy seguida de otra del mismo nivel: se queda para luego
        if (!es(e, /marca_imposible/)) { console.warn('Tapas: no se sube la marca; se reintenta luego', e); return; }   // la imposible no va a valer nunca
      }
      quita(marca);
    }
  }
  const sube = () => (subiendo = subiendo || subeTodas().finally(() => { subiendo = null; }));
  // el bar manda el del servidor (puede que se cambiara en otro aparato); si allí no hay (otra cuenta de invitado), se vuelve a mandar el de aquí
  async function alineaBar() {
    const alla = await cuenta.rpc('tapas_mi_bar', {}), aqui = almacen.datos.bar;
    if (alla) return almacen.guarda({ bar: alla });
    if (aqui) await cuenta.rpc('tapas_bar', { p_nombre: aqui.nombre, p_logo: aqui.logo });
    return true;
  }
  return {
    get activa() { return activa(); },
    sube,
    apunta(nivel, puntos, jamones) {
      almacen.guarda({ porSubir: [...almacen.datos.porSubir, { nivel, puntos, jamones }].slice(-5) });
      return sube();
    },
    async ponBar(nombre, logo) {
      const bar = await cuenta.rpc('tapas_bar', { p_nombre: nombre, p_logo: logo }, e => /nombre_|logo_/.test(String(e && e.message)));
      almacen.guarda({ bar: { nombre: bar.nombre, logo: bar.logo } });
      return bar;
    },
    async pizarra(nivel) {
      await alineaBar();
      await sube();
      const datos = await cuenta.rpc('tapas_pizarra', { p_nivel: FT.tablaDe(nivel) });
      return datos || { lista: [], yo: null, total: 0 };
    },
  };
};

;
// Fans Of Tapas · adaptador · RESEÑAS: la pantalla de las dos pizarras. A la izquierda, los mejores bares de cada dificultad; a la derecha,
// la reseña de tu bar o, si aún no tiene nombre (o quieres cambiarlo), el nombre y los diez logos.
'use strict';
FT.creaResenas = (raiz, { ranking, logos, almacen }) => {
  const $ = id => raiz.querySelector('#ft-' + id), idioma = () => (IDIOMA.actual === 'es' ? 'es-ES' : 'en-US');
  const crea = (etiqueta, clase = '', texto = '') => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto });
  const caja = (clase, ...hijos) => { const d = crea('div', clase); d.append(...hijos); return d; };
  const boton = (texto, alPulsar, clase = '') => Object.assign(crea('button', clase, texto), { type: 'button', onclick: alPulsar });
  const logo = (n, nombre, clase) => Object.assign(crea('img', clase), { src: logos.de(n, nombre), alt: nombre });
  const decimal = n => Number(n).toLocaleString(idioma(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const estrellas = n => caja('ft-estrellas', crea('span', '', '★'.repeat(n)), crea('span', 'ft-falta', '★'.repeat(5 - n)));
  const opinion = (nombre, nota, vez, usadas) => { const r = FT.resenaDe(nombre, nota, vez, usadas); return { ...r, autor: tr(r.autor), texto: '«' + tr(r.texto) + '»' }; };
  let nivel = 'facil', volver = () => {}, datos = null, turno = 0, borrador = null;

  // la corona del número uno, dibujada
  const corona = () => Object.assign(crea('img', 'ft-corona'), { alt: '', src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 44"><path d="M6 36 2 8l17 13L32 2l13 19L62 8l-4 28Z" fill="#ffd23c" stroke="#8a5200" stroke-width="3" stroke-linejoin="round"/><path d="M7 37h50v6H7Z" fill="#e8a200" stroke="#8a5200" stroke-width="2"/><circle cx="32" cy="24" r="5" fill="#d3261c"/><circle cx="17" cy="28" r="3.5" fill="#2b6ca3"/><circle cx="47" cy="28" r="3.5" fill="#2b6ca3"/></svg>') });
  function fila(f, usadas) {
    const r = opinion(f.nombre, f.nota, f.puesto, usadas), primero = f.puesto === 1;
    const sello = primero ? caja('ft-trono', corona(), logo(f.logo, '', 'ft-sello')) : logo(f.logo, '', 'ft-sello');
    return caja('ft-fila' + (f.yo ? ' ft-yo' : '') + (f.puesto <= 3 ? ` ft-puesto-${f.puesto}` : ''),
      sello,
      caja('ft-datos',
        ...(primero ? [crea('em', '', tr('El rey de las tapas'))] : []),
        caja('ft-cabeza', crea('b', '', `${f.puesto}. ${f.nombre}`), crea('b', '', Number(f.puntos).toLocaleString(idioma()))),
        caja('ft-voto', estrellas(r.estrellas), crea('small', '', tr('{n} reseñas', { n: f.resenas }))),
        crea('i', '', r.texto)));
  }
  function pintaLista(aviso) {
    $('dificultades').replaceChildren(...FT.NIVELES.map(n => boton(tr(n.nombre), () => abre(n.id, volver), n.id === nivel ? 'ft-puesta' : '')));
    const usadas = new Set();   // en una pizarra no hay dos reseñas iguales
    if (aviso) return $('lista').replaceChildren(crea('p', '', aviso));
    return $('lista').replaceChildren(...(datos.lista.length ? datos.lista.map(f => fila(f, usadas)) : [crea('p', '', tr('Aún no hay ningún bar. Estrena tú la pizarra.'))]));
  }

  // ---- el nombre y el logo
  function formulario(error = '') {
    const bar = almacen.datos.bar;
    borrador = borrador || { nombre: bar ? bar.nombre : '', logo: bar ? bar.logo : 0 };
    const nombre = Object.assign(crea('input', 'ft-libre'), { type: 'text', maxLength: FT.BAR.maximo, value: borrador.nombre, placeholder: tr('Casa Manolo'), autocomplete: 'off' });
    nombre.setAttribute('aria-label', tr('¿Cómo se llama tu bar?'));
    nombre.oninput = () => { borrador.nombre = nombre.value; };
    const sellos = Array.from({ length: FT.BAR.logos }, (_, i) => {
      const b = boton('', () => { borrador.logo = i; sellos.forEach((s, k) => s.classList.toggle('ft-puesta', k === i)); }, 'ft-escoge' + (i === borrador.logo ? ' ft-puesta' : ''));
      b.append(logo(i, '', ''));
      b.setAttribute('aria-label', tr('Logo {n}', { n: i + 1 }));
      return b;
    });
    const guardar = boton(tr('Abrir mi bar'), async () => {
      const limpio = FT.nombreDeBar(borrador.nombre);
      if (!limpio) return formulario(tr('Pon al menos 3 letras.'));
      guardar.disabled = true;
      const mio = turno;   // si mientras tanto se cierra o se cambia de pizarra, no se vuelve a abrir nada
      try { await ranking.ponBar(limpio, borrador.logo); } catch (e) {
        console.warn('Tapas: no se guarda el bar', e);
        if (mio !== turno) return null;
        return formulario(/nombre_no_vale/.test(String(e && e.message)) ? tr('Ese nombre no vale. Prueba con otro.') : tr('No se ha podido guardar. Prueba otra vez.'));
      }
      borrador = null;
      return mio === turno ? abre(nivel, volver) : null;
    });
    $('mititulo').textContent = tr('¿Cómo se llama tu bar?');
    $('mibar').replaceChildren(nombre, caja('ft-sellos', ...sellos), crea('p', 'ft-error', error), guardar);
  }
  function resena() {
    const bar = almacen.datos.bar, yo = datos && datos.yo;
    $('mititulo').textContent = tr('Reseña de tu bar');
    const cambiar = boton(tr('Cambiar mi bar'), () => formulario(), 'ft-cambia');
    const cabeza = caja('ft-mio', logo(bar.logo, bar.nombre, 'ft-grande'));
    if (!yo) return $('mibar').replaceChildren(cabeza, crea('p', '', tr('Acaba una canción en esta dificultad y llegará tu primera reseña.')), cambiar);
    const r = FT.cl(Math.round(yo.nota), 2, 5);
    cabeza.append(caja('', crea('strong', '', decimal(yo.nota)), estrellas(r), crea('small', '', tr('{n} reseñas', { n: yo.resenas }))));
    const mias = new Set(), dos = [0, 1].map(i => opinion(bar.nombre, yo.nota, i, mias)).map(o => caja('ft-fila', caja('ft-datos', caja('ft-cabeza', crea('b', '', o.autor), estrellas(o.estrellas)), crea('i', '', o.texto))));
    $('mibar').replaceChildren(cabeza, caja('ft-libre ft-opiniones', ...dos), cambiar);
  }

  async function abre(id, alVolver) {
    nivel = id; volver = alVolver; datos = null;
    const mio = ++turno;
    $('resenas').hidden = false;
    $('cerrar').onclick = () => { turno++; borrador = null; $('resenas').hidden = true; volver(); };
    await logos.listo;
    if (!ranking.activa) { $('mititulo').textContent = tr('Reseña de tu bar'); $('mibar').replaceChildren(); return pintaLista(tr('No hay conexión con la pizarra.')); }
    pintaLista(tr('Borrando la pizarra...'));
    $('mititulo').textContent = tr('Reseña de tu bar'); $('mibar').replaceChildren();
    try { datos = await ranking.pizarra(id); } catch (e) {
      console.warn('Tapas: no se carga la pizarra', e);
      if (mio === turno) pintaLista(tr('No hay conexión con la pizarra.'));
      return null;
    }
    if (mio !== turno) return null;
    pintaLista();
    return almacen.datos.bar ? resena() : formulario();
  }
  return { abre };
};

;
// Fans Of Tapas · adaptador · SONIDO: la canción en dos pistas (la base y las palmas, que suben con el combo), el remate de palmas y los
// olés de las piruetas y los efectos hechos con código. También es el reloj de la partida: el compás sale del tiempo del audio, no del de la pantalla,
// y así la música y las bolas nunca se separan. Lleva su propio motor y no el de core, que solo sabe tocar notas.
'use strict';
FT.creaSonido = (ruta, segundosPulso) => {
  const HUECO_MP3 = 0.0119, MUDO = 0.001;   // lo que el mp3 añade por delante de la primera nota
  // se descargan ya, mientras se mira la portada; si falla, el error sale al pulsar jugar
  const baja = nombres => Promise.allSettled(nombres.map(async n => { const u = ruta(n), r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); }));
  const descarga = baja(['base', 'palmas', 'remate', 'ole-1', 'ole-2', 'ole-largo']);
  const buses = {}, niveles = { musica: 1, efectos: 1 };
  let compas = FT.creaCompas(segundosPulso), ctx = null, pistas = null, extras = null, inicio = 0, base = null, palmas = null, fuentes = [], cero = 0, suave = 0, soplido = null, olesDados = 0;

  function primeraNota(pista) {
    const x = pista.getChannelData(0), i = x.findIndex(a => Math.abs(a) >= 0.02);
    return Math.max(0, i / pista.sampleRate - HUECO_MP3);
  }
  async function abre(bajada) {
    const partes = await bajada, mala = partes.find(p => p.status === 'rejected');
    if (mala) throw mala.reason;
    return Promise.all(partes.map(p => ctx.decodeAudioData(p.value.slice(0))));
  }
  async function carga() { pistas = await abre(descarga); inicio = primeraNota(pistas[0]); }
  // música y efectos (cortes, palmas y voces) van por su propio mando, que se ajusta en Opciones
  function mando(nombre) {
    if (!buses[nombre]) { buses[nombre] = ctx.createGain(); buses[nombre].gain.value = niveles[nombre]; buses[nombre].connect(ctx.destination); }
    return buses[nombre];
  }
  const volumen = (v, a = 'efectos') => { const g = ctx.createGain(); g.gain.value = v; g.connect(mando(a)); return g; };
  function suena(pista, salida, cuando, desde = 0) { const s = ctx.createBufferSource(); s.buffer = pista; s.connect(salida); s.start(cuando, desde); return s; }
  const vigia = FT.creaVigia();   // ¿corre el audio? Sin él no hay compás
  // el navegador puede no contestar nunca si no deja sonar: no se espera más de un momento (el juego pedirá un toque)
  const reanuda = () => Promise.race([ctx.resume(), new Promise(ok => setTimeout(ok, 1500))]).catch(e => console.warn('Tapas: el sonido no despierta', e));
  function para() { for (const f of fuentes) f.stop(); fuentes = []; }
  // Un trozo de la canción ({ de, desde, en, dura, eco } en pulsos, de guion.sonidos()) por la base y por las palmas a la vez. Al acabar se
  // apaga en `eco` pulsos, encima del siguiente, o en un suspiro si no tiene
  function programa(t) {
    const cuando = cero + compas.en(t.en), fin = cero + compas.en(t.en + t.dura), cae = Math.max(0.012, t.eco * segundosPulso);
    return [[0, base], [1, palmas]].map(([i, salida]) => {
      const g = ctx.createGain(); g.connect(salida);
      g.gain.setValueAtTime(1, fin); g.gain.linearRampToValueAtTime(0, fin + cae);
      const f = suena((t.de ? extras : pistas)[i], g, cuando, inicio + t.desde * segundosPulso);
      f.playbackRate.setValueAtTime(compas.velocidad(t.en), cuando);
      for (const [p, v] of compas.cortes) if (p > t.en && p < t.en + t.dura) f.playbackRate.setValueAtTime(v, cero + compas.en(p));
      f.stop(fin + cae);
      return f;
    });
  }
  function pontePulso(espera) { cero = ctx.currentTime + espera; suave = -espera; }

  // una ráfaga de ruido filtrado (f, y si hay f2, hasta ella) y una nota que baja
  function ruido(t, f, q, dura, vol, f2) {
    if (!soplido) { soplido = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate); const d = soplido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const b = ctx.createBiquadFilter(), a = volumen(vol);
    b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dura);
    a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(MUDO, t + dura); b.connect(a);
    suena(soplido, b, t).stop(t + dura);
  }
  function nota(t, f, f2, dura, vol, onda = 'sine') {
    const o = ctx.createOscillator(), a = volumen(0);
    o.type = onda; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dura);
    a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(MUDO, t + dura); o.connect(a); o.start(t); o.stop(t + dura);
  }
  // la canción baja un momento para que se entienda la voz
  function apartaMusica(t) { if (base) { base.gain.setTargetAtTime(0.65, t, 0.03); base.gain.setTargetAtTime(1, t + 0.6, 0.15); } }
  const EFECTOS = {
    corte: (t, g) => { nota(t, 190, 70, 0.13, 0.8 * g); ruido(t, 1300, 0.8, 0.05, 0.7 * g); },
    palma: (t, g) => { ruido(t, 1900, 1.1, 0.07, 1.3 * g); ruido(t, 1100, 1.5, 0.05, 0.8 * g); },
    bien: (t, g) => ruido(t, 1500, 1.2, 0.06, 0.9 * g),
    uy: (t, g) => nota(t, 210, 120, 0.22, 0.35 * g, 'triangle'),
    tajo: (t, g) => { ruido(t, 900, 1, 0.16, 0.7 * g, 3200); ruido(t, 700, 0.8, 0.07, 0.6 * g); },
    premio: (t, g) => [660, 880, 1320].forEach((f, i) => nota(t + i * 0.07, f, f, 0.35, 0.22 * g, 'triangle')),
    remate: (t, g) => suena(pistas[2], volumen(g), t),
    ole: (t, g) => { apartaMusica(t); suena(pistas[3 + olesDados++ % 2], volumen(g), t); },   // dos cortos que se turnan
    oleLargo: (t, g) => suena(pistas[5], volumen(g), t),
  };
  return {
    get listo() { return !!pistas; },
    // hay que llamarla desde un toque: los navegadores no dejan sonar nada antes
    async despierta(conExtras) {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      await reanuda();
      if (!pistas) await carga();
      if (conExtras && !extras) extras = await abre(baja(['mas-base', 'mas-palmas']));
    },
    // 0 a 100 cada uno
    ajusta({ musica, efectos }) {
      Object.assign(niveles, { musica: musica / 100, efectos: efectos / 100 });
      for (const [nombre, g] of Object.entries(buses)) g.gain.value = niveles[nombre];
    },
    cancion(trozos, suCompas = FT.creaCompas(segundosPulso)) {
      para(); compas = suCompas; base = volumen(1, 'musica'); palmas = volumen(0.45, 'musica'); pontePulso(0.25);
      fuentes = trozos.flatMap(programa);
    },
    soloCompas() { para(); compas = FT.creaCompas(segundosPulso); pontePulso(0.3); },   // para la práctica: sin música, solo palmas
    apaga(segundos) { for (const g of [base, palmas]) g.gain.setTargetAtTime(0, ctx.currentTime, segundos); },
    animaPalmas(combo) { if (palmas) palmas.gain.setTargetAtTime(Math.min(1.25, 0.45 + combo * 0.05), ctx.currentTime, 0.15); },
    // en qué pulso vamos, contando lo que tarda en oírse (y el ajuste del jugador, en milisegundos)
    pulso(dt, retraso) {
      const real = ctx.currentTime - cero;
      vigia.paso(dt, ctx.state === 'running', ctx.currentTime);
      if (!vigia.quieto) {   // con el audio parado el compás se queda donde está
        suave += dt;
        suave = Math.abs(real - suave) > 0.08 ? real : suave + (real - suave) * 0.12;   // el reloj del audio va a saltitos: se alisa
      }
      return compas.pulso(suave - (ctx.outputLatency || ctx.baseLatency || 0) - retraso / 1000);
    },
    toca(nombre, fuerza = 1, enPulso = null) {
      if (!pistas) return;
      EFECTOS[nombre](enPulso === null ? ctx.currentTime : Math.max(ctx.currentTime, cero + compas.en(enPulso)), fuerza);
    },
    calla() { if (!ctx) return; para(); ctx.resume(); },   // al dejar la partida: fuera la canción
    pausa(si) { if (ctx) (si ? ctx.suspend() : ctx.resume()); },
    get parado() { return !!ctx && vigia.parado; },
    // desde un toque: despertarlo. Si dice que está en marcha pero no avanza, se apaga y se vuelve a encender
    async sigue() {
      if (ctx.state === 'running') await ctx.suspend();
      await reanuda();
    },
  };
};

;
// Fans Of Tapas · adaptador · PANTALLAS: lo que va en HTML encima del juego: la portada (jugar, cómo se juega y el ajuste del sonido), la
// pantalla de las cuatro dificultades, la
// cuenta de papel con los puntos y el combo, el botón de saltar la práctica, la cuenta final del bar y el aviso de fallo.
'use strict';
FT.creaPantallas = (raiz, objetos, logos) => {
  const $ = id => raiz.querySelector('#ft-' + id), numero = n => n.toLocaleString(IDIOMA.actual === 'es' ? 'es-ES' : 'en-US');
  const crea = (etiqueta, texto) => Object.assign(document.createElement(etiqueta), { textContent: texto });
  const linea = ([nombre, valor]) => { const d = document.createElement('div'); d.append(crea('span', nombre), crea('b', valor)); return d; };
  // pone el botón en espera mientras se carga la música, y su pantalla quieta: que no se empiecen dos cosas a la vez
  async function conEspera(boton, accion) {
    const letrero = boton.querySelector('b') || boton, texto = letrero.textContent, panel = boton.closest('.ft-panel');
    $('aviso').hidden = true; panel.inert = true; boton.disabled = true; letrero.textContent = tr('Afilando...');
    try { await accion(); } catch (e) { console.error(e); aviso(tr('No se ha podido cargar la música. Recarga la página.')); }
    panel.inert = false; boton.disabled = false; letrero.textContent = texto;
  }
  const dibujo = (src, clase = '') => Object.assign(document.createElement('img'), { src, alt: '', className: clase });
  const jamones = n => [0, 1, 2].map(i => dibujo(objetos.jamon, i < n ? '' : 'ft-falta'));
  // c: { id, nombre, jamones, abierto, pide } ; `pide`, el nombre del nivel que la abre
  function carta(c, alElegir) {
    const b = document.createElement('button'), premio = crea('span', '');
    b.type = 'button'; b.className = `ft-carta ft-${c.id}`; b.disabled = !c.abierto;
    premio.className = 'ft-jamones'; premio.append(...jamones(c.jamones));
    premio.setAttribute('role', 'img'); premio.setAttribute('aria-label', tr('{n} de 3 jamones', { n: c.jamones }));
    b.append(crea('b', tr(c.nombre)), dibujo(objetos[c.abierto ? c.id : 'candado'], 'ft-dibujo'), ...(c.abierto ? [premio] : [crea('i', tr('Gana 2 jamones en {nivel}', { nivel: tr(c.pide) }))]));
    b.onclick = () => conEspera(b, () => alElegir(c.id));
    return b;
  }
  function aviso(texto) { $('aviso').textContent = texto; $('aviso').hidden = false; }
  return {
    aviso,
    engancha({ jugar, como, otra, cambiar, repetir, verResenas, volver, otroCuchillo, saltar, seguir, retrasa }) {
      $('jugar').onclick = () => conEspera($('jugar'), jugar);
      $('como').onclick = () => conEspera($('como'), como);
      $('otra').onclick = () => conEspera($('otra'), otra);
      $('cambiar').onclick = cambiar;
      $('repetir').onclick = () => conEspera($('repetir'), repetir);
      $('atras').onclick = volver;
      $('ver').onclick = $('ver2').onclick = $('ver3').onclick = verResenas;
      $('cuchillo').onclick = otroCuchillo;
      $('saltar').onclick = saltar;
      // el primer toque despierta el sonido; si no lo consigue, el siguiente recarga
      let aviso2 = 0;
      $('sigue').addEventListener('cambia', () => clearTimeout(aviso2));
      $('sigue').onclick = async () => {
        if ($('sigue').dataset.intentos++ > 0) return location.reload();
        try { await seguir(); } catch (e) { console.warn('Tapas: el sonido no despierta', e); }
        aviso2 = setTimeout(() => { $('sigue-texto').textContent = tr('No arranca el sonido. Toca para recargar.'); }, 1200);
      };
      $('menos').onclick = () => { $('retraso').textContent = retrasa(-1); };
      $('mas').onclick = () => { $('retraso').textContent = retrasa(1); };
      $('retraso').textContent = retrasa(0);
    },
    juega({ practica }) { for (const p of ['menu', 'niveles', 'fin', 'resenas', 'opciones']) $(p).hidden = true; $('saltar').hidden = !practica; $('marca').hidden = practica; },
    pintaPuntos(puntos, combo, multiplo, ritmo) {   // ritmo: el % a compás, o null si no se enseña
      $('ritmo').hidden = ritmo === null;
      if (ritmo !== null) $('ritmo').textContent = tr('Ritmo {n} %', { n: ritmo });
      $('puntos').textContent = numero(puntos);
      $('combo').textContent = combo > 1 ? tr('Combo {n}', { n: combo }) + ' · x' + multiplo : 'x' + multiplo;
    },
    portada() { for (const p of ['niveles', 'fin', 'marca', 'saltar']) $(p).hidden = true; $('menu').hidden = false; },
    niveles(cartas, alElegir) {
      $('cartas').replaceChildren(...cartas.map(c => carta(c, alElegir)));
      $('menu').hidden = $('fin').hidden = $('marca').hidden = true; $('niveles').hidden = false;
    },
    // el cuchillo puesto, y cuántos más hay ganados para cambiar
    cuchillo(nombre, cuantos) { $('cuchillo').textContent = tr(nombre) + (cuantos > 1 ? ' ▸' : ''); $('cuchillo').disabled = cuantos < 2; },
    // el cartel de «el sonido se ha parado»
    sigue(si) {
      const b = $('sigue');
      if (b.hidden !== si) return;
      b.hidden = !si; b.dataset.intentos = 0; b.dispatchEvent(new Event('cambia')); $('sigue-texto').textContent = tr('Toca para seguir');
    },
    celebra() { $('caja').animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], 350); },
    // la cabecera de la cuenta lleva el logo y el nombre de tu bar
    titulo(bar) {
      $('titulo').textContent = bar ? tr('{bar} · La cuenta', { bar: bar.nombre }) : tr('Bar El Boquerón · La cuenta');
      $('sello').hidden = !bar;
      if (bar) logos.listo.then(() => { $('sello').src = logos.de(bar.logo); });
    },
    // aPrueba: esta partida no va al ranking, y se dice
    cuenta(s, record, esNuevo, premio, cuchilloNuevo, bar, aPrueba = false) {
      this.titulo(bar);
      $('nuevo').hidden = !cuchilloNuevo;
      if (cuchilloNuevo) $('nuevo').textContent = tr('¡Cuchillo nuevo: {nombre}!', { nombre: tr(cuchilloNuevo.nombre) });
      $('premio').replaceChildren(...jamones(premio));
      $('apodo').textContent = tr(FT.apodoDe(s.puntos));
      $('total').textContent = numero(s.puntos);
      $('lineas').replaceChildren(...[[tr('Tapas cortadas'), s.tapas], [tr('Olés clavados'), s.oles], [tr('Mejor combo'), s.mejor], [tr('Fallos'), s.fallos], ...($('ritmo').hidden ? [] : [[tr('A ritmo'), FT.ritmoDe(s, AJUSTES.reglas) + ' %']]),
        [tr('Boquerón pillado'), s.pillado ? tr('¡Sí!') : tr('Hoy no')], [tr('Récord'), numero(record) + (esNuevo ? ' ' + tr('(nuevo)') : '')], ...(aPrueba ? [[tr('Ranking'), tr('A prueba, no cuenta')]] : [])].map(linea));
      $('fin').hidden = false; $('marca').hidden = true;
    },
  };
};

;
// Fans Of Tapas · adaptador · OPCIONES: volumen de la música y de los efectos, la vibración, dónde va la barra del ritmo, el retraso del
// sonido y repetir la práctica. Se guarda en este móvil.
'use strict';
FT.BARRAS = Object.freeze([['abajo', 'Abajo'], ['arriba', 'Arriba'], ['izquierda', 'Izquierda'], ['derecha', 'Derecha']]);
// estilos(): las barras del ritmo, con las que faltan por ganar; null si no toca elegirlas
FT.creaOpciones = (raiz, { almacen, sonido, estilos = () => null, campo = 'estilo' }) => {
  const $ = id => raiz.querySelector('#ft-' + id), PASO = 25;
  const crea = (etiqueta, texto, clase = '') => Object.assign(document.createElement(etiqueta), { textContent: texto, className: clase });
  const boton = (texto, alPulsar, clase) => { const b = crea('button', texto, clase); b.type = 'button'; b.onclick = alPulsar; return b; };
  const fila = (nombre, ...mandos) => { const d = crea('div', '', 'ft-ajuste'); d.append(crea('span', nombre), ...mandos); return d; };
  let volver = null;

  // la barra a un lado aparta de su sitio la cuenta y el botón de saltar
  function aplica() {
    const d = almacen.datos;
    for (const [id] of FT.BARRAS) raiz.classList.toggle('ft-barra-' + id, d.barra === id);
    sonido.ajusta(d);
  }
  function pon(cambios) { almacen.guarda(cambios); aplica(); pinta(); }
  function volumen(campo, nombre, menos, mas) {
    const v = almacen.datos[campo], mueve = n => pon({ [campo]: FT.cl(v + n, 0, 100) });
    const a = boton('−', () => mueve(-PASO)), b = boton('+', () => mueve(PASO));
    a.setAttribute('aria-label', menos); b.setAttribute('aria-label', mas);
    return fila(nombre, a, crea('b', v + ' %'), b);
  }
  function filaEstilos() {
    const lista = estilos(), puesto = almacen.datos[campo];
    if (!lista) return [];
    return [fila(tr('Estilo'), ...lista.map(e => {
      const b = boton(e.abierto ? tr(e.nombre) : tr(e.nombre) + ' · ' + tr('supera {nivel}', { nivel: tr(e.pide) }), () => pon({ [campo]: e.id }), e.abierto && puesto === e.id ? 'ft-puesto' : '');
      b.disabled = !e.abierto;
      return b;
    }))];
  }
  function pinta() {
    const d = almacen.datos;
    $('mandos').replaceChildren(
      volumen('musica', tr('Música'), tr('Menos música'), tr('Más música')),
      volumen('efectos', tr('Efectos'), tr('Menos efectos'), tr('Más efectos')),
      fila(tr('Vibración'), boton(d.vibra ? tr('Sí') : tr('No'), () => pon({ vibra: !d.vibra }), d.vibra ? 'ft-puesto' : '')),
      fila(tr('Barra del ritmo'), ...FT.BARRAS.map(([id, nombre]) => boton(tr(nombre), () => pon({ barra: id }), d.barra === id ? 'ft-puesto' : ''))),
      ...filaEstilos(),
    );
  }
  const abre = aVolver => { volver = aVolver; pinta(); $('opciones').hidden = false; };
  const cierra = () => { $('opciones').hidden = true; };
  // el ajuste de «te llega tarde» vive aquí cuando hay Opciones
  $('retraso-sitio').append(raiz.querySelector('.ft-ajuste.ft-retraso'));
  $('opciones-cerrar').onclick = () => { cierra(); if (volver) volver.hidden = false; };
  for (const [id, panel] of [['abre-opciones', 'menu'], ['abre-opciones2', 'niveles']]) {
    $(id).hidden = false;
    $(id).onclick = () => { $(panel).hidden = true; abre($(panel)); };
  }
  aplica();
  return { abre, cierra };
};

;
// Fans Of Tapas · adaptador · GUÍA: el «Cómo se juega» por páginas (datos/guia.js). Se pasan con los botones o deslizando, y desde
// cualquiera se abre la práctica.
'use strict';
FT.creaGuia = (raiz, practicar) => {
  const $ = id => raiz.querySelector('#ft-' + id), panel = $('guia'), total = FT.GUIA.length, TIRON = 40;   // píxeles para pasar de página
  let en = 0, desde = null;
  function pinta() {
    const p = FT.GUIA[en];
    $('guia-titulo').textContent = tr(p.titulo); $('guia-texto').textContent = tr(p.texto);
    $('guia-foto').src = NUCLEO.ruta(`./img/guia/${p.foto}.webp`);
    $('guia-puntos').replaceChildren(...FT.GUIA.map((_, i) => Object.assign(document.createElement('i'), { className: i === en ? 'ft-puesto' : '' })));
    $('guia-antes').disabled = en === 0; $('guia-sigue').disabled = en === total - 1;
  }
  const pasa = n => { en = FT.cl(en + n, 0, total - 1); pinta(); };
  const cierra = () => { panel.hidden = true; };
  $('guia-antes').onclick = () => pasa(-1);
  $('guia-sigue').onclick = () => pasa(1);
  $('guia-salir').onclick = () => { cierra(); $('menu').hidden = false; };
  $('guia-practica').onclick = async () => { cierra(); $('menu').hidden = false; await $('repetir').onclick(); };
  // con el móvil de pie el escenario va girado: vale el tirón más largo de los dos ejes
  panel.addEventListener('pointerdown', e => { desde = [e.clientX, e.clientY]; });
  panel.addEventListener('pointerup', e => {
    if (!desde) return;
    const dx = e.clientX - desde[0], dy = e.clientY - desde[1], d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    desde = null;
    if (Math.abs(d) > TIRON) pasa(d < 0 ? 1 : -1);
  });
  return { abre() { en = 0; pinta(); $('menu').hidden = true; panel.hidden = false; } };
};

;
// Fans Of Tapas · adaptador · PAUSA Y ATRÁS: el botón de pausa de la partida, su pizarra (seguir o salir al título) y el atrás del móvil,
// que core pregunta con el gancho 'atras' (core/js/sistema/atras.js). Qué hacer lo decide FT.queHaceAtras; el juego pone las acciones.
'use strict';
FT.creaPausa = (raiz, { sonido, estado, alTitulo }) => {
  const $ = id => raiz.querySelector('#ft-' + id);
  let pausado = false;
  function pon(si) { pausado = si; $('pausa').hidden = !si; sonido.pausa(si); }
  function sal() { pon(false); alTitulo(); }
  $('pausar').onclick = () => pon(true);
  $('seguir').onclick = () => pon(false);
  $('salir').onclick = sal;
  $('inicio').hidden = false;
  $('inicio').onclick = sal;
  const HAZ = {
    cerrarGuia: () => $('guia-salir').click(),
    cerrarOpciones: () => $('opciones-cerrar').click(),
    cerrarResenas: () => $('cerrar').click(),
    seguir: () => pon(false),
    pausar: () => pon(true),
    titulo: sal,
    salir: () => ATRAS.sal(),
    nada: () => {},
  };
  hook('atras', () => {
    const { fase, activo } = estado();
    const que = FT.queHaceAtras({ parado: sonido.parado && !$('sigue').hidden, guia: !$('guia').hidden, opciones: !$('opciones').hidden, resenas: !$('resenas').hidden, pausa: pausado, jugando: activo, fase, fin: !$('fin').hidden, niveles: !$('niveles').hidden });
    HAZ[que]();
    return que;
  });
  return {
    pon,
    get pausado() { return pausado; },
    boton(si) { $('pausar').hidden = !si; },
  };
};

;
// Fans Of Tapas · adaptador · TUMBAR DE VERDAD: en un móvil que lo permita (Android), al ponerse a jugar o a escribir el nombre del bar el
// juego pasa a pantalla completa y deja el móvil bloqueado tumbado, para que el teclado salga igual que el juego. Los menús no giran nada. Donde no se puede (iPhone) sigue girándose solo el dibujo.
// Con el teclado abierto queda poco alto: la casilla del nombre sube arriba.
'use strict';
FT.creaTumbar = (raiz, { alSalir }) => {
  const resenas = raiz.querySelector('#ft-resenas'), giro = screen.orientation;
  const puede = () => !!(document.documentElement.requestFullscreen && giro && giro.lock) && matchMedia('(pointer: coarse)').matches;
  async function tumba() {
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await giro.lock('landscape');
      if (escribiendo()) escribe(true);   // la casilla ya tenía el cursor cuando llegó la pantalla completa
    } catch (e) { console.warn('Tapas: el móvil no deja tumbar la pantalla', e); }
  }
  // los toques con los que se empieza o se sigue jugando, y la casilla del bar
  const PIDE = '#ft-jugar, #ft-como, #ft-cartas button, #ft-otra, #ft-repetir, #ft-seguir, #ft-sigue, input';
  raiz.addEventListener('click', e => { if (e.isTrusted && !document.fullscreenElement && e.target.closest(PIDE) && puede()) tumba(); });
  // si el móvil saca el juego de la pantalla completa (atrás, un deslizamiento), no se pierde la partida
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) alSalir(); });
  const escribe = si => resenas.classList.toggle('ft-escribiendo', si);
  const escribiendo = () => !!(raiz.contains(document.activeElement) && document.activeElement.matches('input'));
  raiz.addEventListener('focusin', e => { if (e.target.matches('input') && document.fullscreenElement) escribe(true); });
  // al soltar la casilla se espera un momento: el toque en «Abrir mi bar» tiene que llegar antes de que todo vuelva a su sitio
  raiz.addEventListener('focusout', e => { if (e.target.matches('input')) setTimeout(() => escribe(escribiendo()), 250); });
  raiz.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
};

;
// Fans Of Tapas · adaptador · BARRA DEL RITMO: los tres estilos que se ganan jugando y cómo se ve el zapateado. Se dibuja
// siempre tumbada, con el círculo en el origen y las bolas llegando por la derecha; para ponerla en un lado se gira entera.
'use strict';
(() => {
  const { PI, cl } = FT, LETRA = '"Oleo Script", sans-serif';
  const circulo = (hc, x, y, r, fondo, borde, ancho = 3) => {
    hc.beginPath(); hc.arc(x, y, r, 0, 7);
    if (fondo) { hc.fillStyle = fondo; hc.fill(); }
    if (borde) { hc.lineWidth = ancho; hc.strokeStyle = borde; hc.stroke(); }
  };
  const caja = (hc, x, y, w, h, r, fondo, borde, ancho = 3) => {
    hc.beginPath(); hc.roundRect(x, y, w, h, r);
    if (fondo) { hc.fillStyle = fondo; hc.fill(); }
    if (borde) { hc.lineWidth = ancho; hc.strokeStyle = borde; hc.stroke(); }
  };
  const raya = (hc, x0, y0, x1, y1, color, ancho) => { hc.strokeStyle = color; hc.lineWidth = ancho; hc.beginPath(); hc.moveTo(x0, y0); hc.lineTo(x1, y1); hc.stroke(); };

  FT.TRAZOS = { circulo, caja, raya };   // los usa también la barra en espejo
  const ESTILOS = FT.ESTILOS_DIBUJO = {
    madera: {
      fondo(hc, x0, x1) {
        caja(hc, x0, -22, x1 - x0, 44, 12, '#8a4f22', '#3d1d08', 4);
        for (let i = 0; i < 6; i++) raya(hc, x0 + 8, -13 + i * 5, x1 - 8, -15 + i * 5, 'rgba(60,25,5,.35)', 1.5);
        for (const y of [-19, 19]) raya(hc, x0 + 6, y, x1 - 6, y, '#f2c14e', 4);
      },
      meta(hc, r, ya) { circulo(hc, 0, 0, r + 6, '#fffdf5', '#1f6fb0', 4); circulo(hc, 0, 0, r - 4, ya ? '#ffc62e' : null, '#1f6fb0', 2); },
      nota(hc, x, y, r) { circulo(hc, x, y, r, '#8da52a', '#3d4a0e'); circulo(hc, x + r * 0.35, y, r * 0.42, '#d3261c'); circulo(hc, x - r * 0.35, y - r * 0.35, r * 0.2, '#e9f7a8'); },
      union: '#c9d86a',
    },
    azulejo: {
      fondo(hc, x0, x1) {
        caja(hc, x0, -23, x1 - x0, 46, 7, '#fdfaf0', '#123f75', 4);
        for (let x = x0 + 14; x < x1 - 8; x += 34) for (const y of [-15, 15]) { hc.save(); hc.translate(x, y); hc.rotate(PI / 4); caja(hc, -5, -5, 10, 10, 2, '#1f6fb0'); hc.restore(); circulo(hc, x + 17, y, 3, '#f2a81d'); }
      },
      meta(hc, r, ya) { circulo(hc, 0, 0, r + 6, '#fffdf5', '#1f6fb0', 5); circulo(hc, 0, 0, r - 7, ya ? '#ffc62e' : '#d3261c', '#fff'); },
      nota(hc, x, y, r, fuerte) { circulo(hc, x, y, r, fuerte ? '#f2a81d' : '#1f6fb0', '#fff'); circulo(hc, x, y, r * 0.35, '#fff'); },
      union: '#8cc4ee',
    },
    manton: {
      fondo(hc, x0, x1) {
        for (let x = x0 + 14; x < x1 - 10; x += 9) raya(hc, x, 16, x + (x % 18 ? 2 : -2), 29, '#d3261c', 2.5);
        caja(hc, x0, -20, x1 - x0, 40, 20, '#d3261c', '#8f130c', 4);
        for (let x = x0 + 46, i = 0; x < x1 - 12; x += 30, i++) circulo(hc, x, i % 2 ? 10 : -10, 4, 'rgba(255,255,255,.75)');
      },
      meta(hc, r, ya) { circulo(hc, 0, 0, r + 5, '#fff', '#ffc62e', 6); circulo(hc, 0, 0, r - 7, ya ? '#ffc62e' : '#d3261c'); },
      nota(hc, x, y, r, fuerte) {
        if (!fuerte) return circulo(hc, x, y, r, '#fff', '#8f130c');
        for (const s of [-1, 1]) { hc.save(); hc.translate(x + s * r * 0.34, y); hc.rotate(s * 0.35); hc.beginPath(); hc.ellipse(0, 0, r * 0.68, r, 0, 0, 7); hc.fillStyle = '#5a2410'; hc.fill(); hc.lineWidth = 2.5; hc.strokeStyle = '#ffd9a0'; hc.stroke(); hc.restore(); }
      },
      union: '#ffc62e',
    },
  };

  // las bolas, y una tira que une las de un doble o triple
  function notas(hc, est, { carril, pulso, practica, paso, vista, salta }) {
    const vivas = carril.bolas.filter(a => carril.viva(a) && a.b - pulso <= vista).sort((a, b) => a.b - b.b);
    for (let i = 1; i < vivas.length; i++) if (vivas[i].b - vivas[i - 1].b <= 0.5) raya(hc, (vivas[i - 1].b - pulso) * paso, 0, (vivas[i].b - pulso) * paso, 0, est.union, 9);
    for (const a of carril.bolas) {
      const falta = a.b - pulso, fuerte = a.b % 4 === 0 || practica;
      if (a.n) { hc.globalAlpha = cl(1 - a.t * 3.3); circulo(hc, 0, salta * a.t * 150, Math.max(0, 13 * (1 - a.t * 2)), '#ffc62e', '#5a1d0a'); }
      else if (falta <= vista) { hc.globalAlpha = a.pasada ? cl(0.5 - a.t * 2) : cl((vista - falta) * 3); est.nota(hc, falta * paso, 0, fuerte ? 15 : 11, fuerte); }
      hc.globalAlpha = 1;
    }
  }
  // el zapateado: la barra se pone dorada y se va vaciando, con el contador de golpes encima
  function zapateado(hc, { x1, golpes, queda, salta, giro }) {
    caja(hc, 34, -17, x1 - 42, 34, 17, '#ffc62e', '#fff', 4);
    if (queda > 0.02) caja(hc, 39, -12, (x1 - 52) * queda, 24, 12, '#d3261c');
    FT.pintaGolpes(hc, golpes, (x1 - 8) / 2, salta * 76, giro);
  }
  // el contador: una estrella con los golpes que llevas
  FT.pintaGolpes = (hc, golpes, x, y, giro) => {
    hc.save(); hc.translate(x, y); hc.rotate(-giro);
    hc.beginPath();
    for (let i = 0; i < 28; i++) { const a = (i / 28) * PI * 2, r = i % 2 ? 30 : 40; hc.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    hc.closePath(); hc.fillStyle = '#d3261c'; hc.fill(); hc.lineWidth = 3; hc.strokeStyle = '#fff'; hc.stroke();
    hc.font = `700 34px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle'; hc.fillStyle = '#fff'; hc.fillText(String(golpes), 0, 2);
    hc.restore();
  };

  // sitio: { meta, dir, salta, an, h } (FT.creaCapa); redoble: { golpes, queda } o null
  FT.pintaBarra = (hc, estilo, sitio, { latido, ya, redoble, ...cosas }) => {
    const est = ESTILOS[estilo] || ESTILOS.madera, { meta, dir, an, h } = sitio, tumbada = dir[0] !== 0;
    const giro = tumbada ? 0 : -PI / 2, salta = tumbada ? sitio.salta[1] : sitio.salta[0], x1 = an - h * 0.6;
    hc.save(); hc.translate(meta[0], meta[1]); hc.rotate(giro); hc.lineCap = 'round';
    est.fondo(hc, -h * 0.75, x1);
    if (redoble) zapateado(hc, { x1, salta, giro, ...redoble });
    est.meta(hc, 17 + 6 * latido, ya);
    if (!redoble) notas(hc, est, { ...cosas, salta, paso: (an - h * 1.1) / cosas.vista });
    hc.restore();
  };
})();

;
// Fans Of Tapas · adaptador · BARRA EN ESPEJO: las marcas entran por los dos lados y se juntan en el centro, justo en su pulso. Grandes con
// cuchillo: tocar; aceitunas pequeñas con su tajo: deslizar. Cuatro diseños para el centro. Se dibuja siempre tumbada, con el centro en el
// origen; para ponerla en un lado de la pantalla se gira entera.
'use strict';
(() => {
  const { PI, cl } = FT, { circulo, caja, raya } = FT.TRAZOS, ORO = '#ffc62e', ROJO = '#d3261c', MARRON = '#5a2410';

  // ---- las dos marcas
  function aceituna(hc, r) {
    circulo(hc, 0, 0, r, '#8da52a', '#3d4a0e'); circulo(hc, r * 0.35, 0, r * 0.4, ROJO); circulo(hc, -r * 0.35, -r * 0.4, r * 0.2, '#e9f7a8');
    raya(hc, -r * 1.25, r, r * 1.25, -r, '#5a1d0a', 7); raya(hc, -r * 1.25, r, r * 1.25, -r, '#fff', 3.5);
  }
  function cuchilla(hc, r) {
    circulo(hc, 0, 0, r, ROJO, '#fff', 3.5);
    hc.save(); hc.rotate(-0.6); hc.scale(r / 17, r / 17);
    raya(hc, 4, 1, 12, 1, MARRON, 6);
    hc.beginPath(); hc.moveTo(4, -4); hc.lineTo(4, 6); hc.lineTo(-6, 6); hc.quadraticCurveTo(-13, 4, -14, -4); hc.closePath();
    hc.fillStyle = '#f4f8fb'; hc.fill(); hc.lineWidth = 1.5; hc.strokeStyle = '#23395b'; hc.stroke(); hc.restore();
  }

  // ---- los cuatro diseños. fondo(hc, m): la barra, de -m a m; centro(hc, { k, late, s }): k, de 1 a 0 tras un acierto; late, de 1 a 0 en
  // cada pulso; s, hacia dónde queda la escena (1 o -1)
  const liso = (color, borde) => (hc, m) => caja(hc, -m, -23, 2 * m, 46, 23, color, borde, 4);
  const ESTILOS = {
    aceitunas: {
      fondo: (hc, m) => FT.ESTILOS_DIBUJO.madera.fondo(hc, -m, m),
      union: '#c9d86a',
      centro(hc, { k, late }) { circulo(hc, 0, 0, 27 + 3 * late + 9 * k, '#fffdf5', '#1f6fb0', 4); circulo(hc, 0, 0, 20 + 2 * late, k > 0.05 ? ORO : '#fff3c4', '#1f6fb0', 2.5); },
    },
    abanico: {
      fondo: liso('#6b1812', ORO), union: '#ff9a5a',
      centro(hc, { k, late, s }) {
        const n = 10, medio = PI * (0.36 + 0.14 * k), r = 60 + 4 * late + 26 * k, y = -s * 21, medios = i => s * (PI / 2) - medio + (2 * medio * i) / n;
        for (let i = 0; i < n; i++) {
          const a = medios(i), b = medios(i + 1), c = (a + b) / 2;
          hc.beginPath(); hc.moveTo(0, y); hc.arc(0, y, r, a, b); hc.closePath(); hc.fillStyle = i % 2 ? '#ec5326' : ROJO; hc.fill(); hc.lineWidth = 2; hc.strokeStyle = ORO; hc.stroke();
          circulo(hc, Math.cos(c) * r * 0.82, y + Math.sin(c) * r * 0.82, 3, '#fff');
        }
        circulo(hc, 0, y, 6, ORO, MARRON, 2.5);
      },
    },
    espejo: {
      fondo: liso('#1c2f55', '#f2c14e'), union: '#ffe08a',
      centro(hc, { k, late }) {
        const r = 27 + 3 * late + 8 * k, luz = hc.createRadialGradient(0, 0, 4, 0, 0, r * (1.9 + 1.4 * k));
        luz.addColorStop(0, `rgba(255,247,205,${0.75 + 0.25 * k})`); luz.addColorStop(1, 'rgba(255,214,90,0)');
        circulo(hc, 0, 0, r * (1.9 + 1.4 * k), luz); circulo(hc, 0, 0, r, null, '#8a5a12', 9); circulo(hc, 0, 0, r, null, '#f2c14e', 5);
        raya(hc, 0, -r + 5, 0, r - 5, '#fff3b8', 3 + 4 * k);
      },
    },
    castanuelas: {
      fondo: liso('#4a2a12', '#f2c14e'), union: '#ffd9a0',
      centro(hc, { k, late }) {
        for (const l of [-1, 1]) {
          const x = l * (30 - 5 * late - 14 * Math.min(1, k * 1.6));
          circulo(hc, x, -26, 6, null, ROJO, 4); circulo(hc, x, 0, 24, MARRON, '#ffd9a0', 3.5); circulo(hc, x - 7, -9, 5, 'rgba(255,255,255,.4)');
        }
      },
    },
  };

  // rayos y chispas que salen del centro al acertar; con un ¡Olé!, el doble
  function estalla(hc, { k, n }) {
    if (!k) return;
    const fuera = 1 - k * k, rayos = n === 2 ? 18 : 10, largo = n === 2 ? 46 : 24;
    hc.globalAlpha = cl(k * 1.6);
    for (let i = 0; i < rayos; i++) {
      const a = (i / rayos) * PI * 2 + 0.17, d = 34 + 40 * fuera, x = Math.cos(a), y = Math.sin(a);
      raya(hc, x * d, y * d, x * (d + largo * k), y * (d + largo * k), i % 2 ? '#fff' : ORO, 5);
      if (n === 2) circulo(hc, x * (d + 34), y * (d + 34), 4 * k, i % 3 ? ROJO : '#fff');
    }
    hc.globalAlpha = 1;
  }
  // las marcas, de lejos a cerca, y una tira que une las de un doble o triple
  function marcas(hc, est, { carril, pulso, paso, vista, giro }) {
    const vivas = carril.bolas.filter(a => a.b - pulso <= vista && !a.n).sort((a, b) => b.b - a.b);
    for (const l of [-1, 1]) {
      for (let i = 1; i < vivas.length; i++) if (carril.viva(vivas[i]) && vivas[i - 1].b - vivas[i].b <= 0.5) raya(hc, l * Math.max(0, vivas[i].b - pulso) * paso, 0, l * (vivas[i - 1].b - pulso) * paso, 0, est.union, 10);
      for (const a of vivas) {
        const falta = Math.max(0, a.b - pulso);   // la que se escapa se apaga en el centro
        hc.save(); hc.globalAlpha = a.pasada ? cl(0.6 - a.t * 3) : cl((vista - falta) * 3);
        hc.translate(l * falta * paso, 0); hc.rotate(-giro);
        if (a.corte) aceituna(hc, 13); else cuchilla(hc, 20);
        hc.restore();
      }
    }
  }
  // el zapateado: dorada, vaciándose hacia el centro
  function zapateado(hc, { m, golpes, queda, salta, giro }) {
    caja(hc, -m + 8, -17, 2 * m - 16, 34, 17, ORO, '#fff', 4);
    if (queda > 0.02) caja(hc, -(m - 14) * queda, -12, 2 * (m - 14) * queda, 24, 12, ROJO);
    FT.pintaGolpes(hc, golpes, 0, salta * 60, giro);
  }

  // dónde va: su centro, el medio largo (m) y hacia dónde queda la escena (salta). Arriba deja libre la cuenta
  FT.sitioEspejo = (barra, tam, finCuenta) => {
    if (barra === 'izquierda' || barra === 'derecha') {
      const derecha = barra === 'derecha';
      return { centro: [derecha ? tam.ancho - 36 : 36, tam.alto / 2], m: Math.min(260, tam.alto * 0.43), giro: -PI / 2, salta: derecha ? -1 : 1, vista: 3 };
    }
    const arriba = barra === 'arriba', x0 = arriba ? finCuenta + 16 : 0, m = Math.min(360, tam.ancho * 0.38, (tam.ancho - x0 - 14) / 2);
    return { centro: [arriba ? Math.max(tam.ancho / 2, x0 + m) : tam.ancho / 2, arriba ? 29 : tam.alto - 29], m, giro: 0, salta: arriba ? 1 : -1, vista: 4 };
  };
  // calor: de 0 a 1, según el combo: la barra se va encendiendo
  FT.pintaEspejo = (hc, estilo, { centro, m, giro, salta, vista }, { carril, pulso, estallido, redoble, calor = 0 }) => {
    const est = ESTILOS[estilo] || ESTILOS.aceitunas, late = 1 - cl((((pulso % 1) + 1) % 1) * 2.2), k = estallido.k;
    hc.save(); hc.translate(centro[0], centro[1]); hc.rotate(giro); hc.lineCap = 'round';
    if (calor > 0) { for (const [f, ancho] of [[0.35, 20], [0.8, 9]]) { hc.globalAlpha = calor * f * (0.65 + 0.35 * late); caja(hc, -m - 4, -27, 2 * m + 8, 54, 27, null, f < 0.5 ? '#ff8a12' : ORO, ancho); } hc.globalAlpha = 1; }
    est.fondo(hc, m);
    if (redoble) zapateado(hc, { m, salta, giro, ...redoble });
    else {
      est.centro(hc, { k, late, s: salta });
      marcas(hc, est, { carril, pulso, vista, giro, paso: (m - 20) / vista });
      estalla(hc, estallido);
    }
    hc.restore();
  };
})();

;
// Fans Of Tapas · adaptador · CAPA DE ENCIMA: lo que se dibuja en 2D sobre la escena: el carril de bolas, los letreros, la estela del dedo,
// las gotas de cada tapa, el sudor del pez y la manita de la práctica.
'use strict';
FT.creaCapa = (hc, tam, R, finCuenta = () => 0, espejo = false) => {   // finCuenta: hasta dónde llega la cuenta (puntos y combo), arriba a la izquierda
  const { PI, cl, sm } = FT, LETRA = '"Oleo Script", sans-serif';
  let letreros = [], gotas = [], latido = 0;
  const estallido = { k: 0, n: 0 };   // el del centro de la barra en espejo: k va de 1 a 0

  const circulo = (x, y, r) => { hc.beginPath(); hc.arc(x, y, r, 0, 7); };
  function prepara(x, y, t, alfa, k) { hc.save(); hc.globalAlpha = alfa; hc.translate(x, y); hc.scale(k, k); hc.font = `700 ${t}px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle'; }
  // un texto dentro de una píldora de color
  function pildora(s, x, y, t, tinta, fondo, alfa, k = 1) {
    prepara(x, y, t, alfa, k);
    const w = hc.measureText(s).width + t * 1.1, r = t * 0.75;
    hc.fillStyle = fondo; hc.beginPath(); hc.arc(r - w / 2, 0, r, PI / 2, PI * 1.5); hc.arc(w / 2 - r, 0, r, -PI / 2, PI / 2); hc.fill();
    hc.fillStyle = tinta; hc.fillText(s, 0, t * 0.05); hc.restore();
  }
  // y uno suelto, con su borde
  function suelto(s, x, y, t, tinta, borde, alfa, k = 1) {
    prepara(x, y, t, alfa, k);
    hc.lineJoin = 'round'; hc.lineWidth = t * 0.28; hc.strokeStyle = borde; hc.strokeText(s, 0, 0); hc.fillStyle = tinta; hc.fillText(s, 0, 0); hc.restore();
  }

  // dónde va la barra del ritmo: el círculo (meta), hacia dónde vienen las bolas (dir) y hacia dónde salta la que se acierta (salta)
  function sitioCarril(barra) {
    const alto = barra === 'izquierda' || barra === 'derecha', h = 38, an = alto ? Math.min(460, tam.alto * 0.72) : Math.min(500, tam.ancho * 0.58);
    if (!alto) {
      const arriba = barra === 'arriba';
      // arriba, la barra se corre a la derecha (y se acorta si no cabe) para no tapar la cuenta
      const x = arriba ? Math.max((tam.ancho - an) / 2, finCuenta() + 14) : (tam.ancho - an) / 2, largo = arriba ? Math.min(an, tam.ancho - x - 12) : an;
      return { h, an: largo, meta: [x + h * 0.62, arriba ? 27 : tam.alto - 27], dir: [1, 0], salta: [0, arriba ? 1 : -1] };
    }
    const derecha = barra === 'derecha';
    return { h, an, meta: [derecha ? tam.ancho - 36 : 36, (tam.alto + an) / 2 - h * 0.62], dir: [0, -1], salta: [derecha ? -1 : 1, 0] };
  }
  function pintaEspejo(cosas, dt, barra, estilo) {
    estallido.k = Math.max(0, estallido.k - dt * 2.4);
    FT.pintaEspejo(hc, estilo, FT.sitioEspejo(barra, tam, finCuenta()), { ...cosas, estallido });
  }
  // segundos: lo que dura ahora un pulso (la canción puede ir más rápida)
  // estilo: cuál de las barras ganadas (FT.pintaBarra); redoble: el zapateado en marcha, o null
  function pintaCarril(carril, pulso, practica, dt, barra = 'abajo', segundos = R.pulso, estilo = 'madera', redoble = null) {
    const { h, an, meta, dir, salta } = sitioCarril(barra);
    latido = Math.max(0, latido - dt * 5);
    const ya = carril.bolas.some(a => carril.viva(a) && Math.abs(pulso - a.b) * segundos < R.clavado);
    FT.pintaBarra(hc, estilo, { meta, dir, salta, an, h }, { carril, pulso, practica, latido, ya, redoble, vista: R.vista });
  }
  function trazoMano(color, borde) {
    const raya = (ancho, ...p) => { hc.lineWidth = ancho + borde; hc.beginPath(); hc.moveTo(p[0], p[1]); hc.lineTo(p[2], p[3]); hc.stroke(); };
    hc.lineCap = hc.lineJoin = 'round'; hc.strokeStyle = hc.fillStyle = color;
    raya(20, 0, 10, 0, 58);
    for (const [i, h] of [[1, 40], [2, 44], [3, 52]]) raya(17, i * 17, h, i * 17, 64);
    raya(17, -22, 56, 2, 84);
    hc.lineWidth = 36 + borde; hc.beginPath(); hc.moveTo(10, 74); hc.lineTo(40, 74); hc.lineTo(36, 92); hc.lineTo(16, 92); hc.closePath(); hc.stroke(); hc.fill();
  }
  function mano(x, y, k, alfa = 1) { hc.save(); hc.globalAlpha = alfa; hc.translate(x, y); hc.rotate(-0.35); hc.scale(k, k); trazoMano('#3a1a0a', 12); trazoMano('#ffe0bd', 0); hc.restore(); }

  // la manita toca al pez justo cuando llega la bola (falta: pulsos que quedan)
  function ensenaToque(x, y, falta, k) {
    const q = Math.max(0, falta);
    mano(x, y + 10 + Math.min(46, q * 30), k * (q < 0.2 ? 0.88 : 1));
    if (q < 0.25) suelto(tr('¡Ya!'), x - 60, y - 34, 30, '#23395b', '#ffc62e', 1);
  }
  function ensenaCorte(x, y, t, k) {
    const q = (t * 1.1) % 1, e = sm(cl(q * 1.6)), mx = x - 95 + 190 * e, my = y + 30 - 60 * e;
    hc.strokeStyle = 'rgba(255,255,255,.85)'; hc.lineWidth = 7; hc.lineCap = 'round'; hc.beginPath(); hc.moveTo(x - 95, y + 30); hc.lineTo(mx, my); hc.stroke();
    mano(mx, my, k, cl((1 - q) * 5));
  }
  function pintaLetrero(l) {
    const k = l.n / l.d, entra = l.n < 0.1 ? 0.6 + 5 * l.n : l.n < 0.16 ? 1.1 - (0.1 * (l.n - 0.1)) / 0.06 : 1;
    (l.suelto ? suelto : pildora)(l.s, l.x, l.y - 26 * k, l.t * Math.min(1, tam.alto / 420 + 0.15), l.tinta, l.fondo, cl((1 - k) * 4), entra);
  }
  function pintaGota(g, dt) { g.vy += 700 * dt; g.x += g.vx * dt; g.y += g.vy * dt; hc.globalAlpha = 1 - g.t / 0.6; hc.fillStyle = g.c; circulo(g.x, g.y, g.r); hc.fill(); }
  const pasaTiempo = (lista, dt, campo, tope) => lista.filter(o => { o[campo] += dt; return o[campo] <= tope(o); });

  return {
    // canal: solo puede haber un letrero vivo de cada canal (el nuevo quita al viejo)
    letrero(s, x, y, { tinta = '#fff', fondo = '#b3261e', t = 34, dura = 0.7, conBorde = false, canal = null } = {}) {
      if (canal) letreros = letreros.filter(l => l.canal !== canal);
      letreros.push({ s, x: cl(x, 70, tam.ancho - 70), y: cl(y, 40, tam.alto - 30), tinta, fondo, t, d: dura, n: 0, suelto: conBorde, canal });
    },
    salpica(x, y, color) {
      for (let i = 0; i < 13; i++) { const a = Math.random() * 7, s = 60 + Math.random() * 230; gotas.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, r: 2 + Math.random() * 5, c: color, t: 0 }); }
    },
    late(n = 1) { latido = 1; estallido.k = 1; estallido.n = n; },
    limpia() { letreros = []; estallido.k = 0; },
    borra() { hc.clearRect(0, 0, tam.ancho, tam.alto); },
    pintaCarril, pintaEspejo,
    // el aro que se cierra sobre la comida: se corta cuando la toca. falta: segundos que quedan
    aro(x, y, r, falta, ya) {
      if (falta < -0.1 || falta > 0.8) return;
      hc.globalAlpha = cl((0.8 - falta) * 3); hc.lineWidth = ya ? 7 : 4; hc.strokeStyle = ya ? '#ffc62e' : '#fff';
      circulo(x, y, r * (1 + 1.5 * Math.max(0, falta))); hc.stroke(); hc.globalAlpha = 1;
    },
    // las llamas que avisan de que eso es la guindilla
    brasa(x, y, t) {
      for (let i = 0; i < 9; i++) {
        const k = (t * 1.5 + i / 9) % 1, a = i * 2.4;
        hc.globalAlpha = 0.85 * (1 - k); hc.fillStyle = k < 0.45 ? '#ffc62e' : '#ff5a12';
        circulo(x + Math.cos(a) * (34 + 14 * k), y + Math.sin(a) * 18 - 34 * k, 7 * (1 - k) + 2); hc.fill();
      }
      hc.globalAlpha = 1;
    },
    // la bocanada del boquerón cuando te la comes
    fuego(x, y) {
      for (let i = 0; i < 46; i++) gotas.push({ x, y, vx: -120 - Math.random() * 300, vy: -40 - Math.random() * 190, r: 3 + Math.random() * 9, c: ['#ffc62e', '#ff8a12', '#e8240c'][i % 3], t: 0 });
    },
    // puntos: [x, y] de los últimos instantes del dedo
    pintaEstela(puntos) {
      hc.lineCap = 'round';
      for (let i = 1; i < puntos.length; i++) {
        const k = i / puntos.length;
        hc.strokeStyle = `rgba(255,255,255,${0.25 + 0.7 * k})`; hc.lineWidth = 2 + 9 * k;
        hc.beginPath(); hc.moveTo(puntos[i - 1][0], puntos[i - 1][1]); hc.lineTo(puntos[i][0], puntos[i][1]); hc.stroke();
      }
    },
    pintaGotas(dt) { gotas = pasaTiempo(gotas, dt, 't', () => 0.6); gotas.forEach(g => pintaGota(g, dt)); hc.globalAlpha = 1; },
    pintaLetreros(dt) { letreros = pasaTiempo(letreros, dt, 'n', l => l.d); letreros.forEach(pintaLetrero); },
    pintaSudor(x, y, t) {
      hc.fillStyle = '#8fdcff';
      for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i / 3) % 1; hc.globalAlpha = 1 - k; circulo(x + (i - 1) * 16 * (1 + k), y - 8 - 22 * k + 30 * k * k, 4.5); hc.fill(); }
      hc.globalAlpha = 1;
    },
    // el texto de arriba de la práctica, con un punto por cada acierto que falta
    pintaPractica(practica, baja = 0) {   // baja: sitio que hay que dejar arriba
      const s = practica.estado, x = tam.ancho / 2, { hechos, total } = practica.faltan;
      if (s.fin) return pildora(tr('¡Muy bien! Ahora con música'), x, 34 + baja, 24, '#fff', '#d3261c', 1);
      const textos = espejo ? [tr('Toca cuando los cuchillos se junten en el centro'), tr('Desliza por la comida cuando las aceitunas se junten')] : [tr('Toca al pez cuando la bola llegue al círculo'), tr('Desliza el dedo para partir la tapa')];
      pildora(textos[s.paso ? 1 : 0], x, 34 + baja, 22, '#fff', '#d3261c', 1);
      for (let i = 0; i < total; i++) { circulo(x + (i - (total - 1) / 2) * 26, 68 + baja, 8); hc.fillStyle = i < hechos ? '#ffc62e' : '#fffaf0'; hc.fill(); hc.lineWidth = 3; hc.strokeStyle = '#8f130c'; hc.stroke(); }
    },
    ensenaToque, ensenaCorte,
  };
};

;
// Fans Of Tapas · adaptador · LA CAPA DE LOS PLATOS: lo que se dibuja en 2D sobre el plato final, según los jamones: censurado (0, a cuadros y
// precintado), podrido (1, tufo y moscas), normal (2, solo su letrero) y perfecto (3, rayos, bengalas y destellos).
'use strict';
FT.creaCapaPlatos = (hc, tam, lienzo) => {
  const { PI } = FT, LETRA = '"Oleo Script"', CUADRO = 15;   // el tamaño de los cuadros del censurado
  const BASE = 420;   // el alto de pantalla para el que están puestas las medidas
  const entre = (a, b) => a + (b - a) * Math.random(), lista = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const moscas = lista(19, () => ({ x: entre(-0.46, 0.46), y: entre(-0.42, 0.34), k: entre(0.8, 1.9), f: entre(0, 7), v: entre(1.5, 3) }));
  const brillos = lista(14, () => ({ x: entre(-0.4, 0.4), y: entre(-0.4, 0.36), r: entre(8, 18), f: entre(0, 7) }));
  const mini = document.createElement('canvas');
  let W = 0;   // el ancho de la pantalla en esas medidas; el centro es (0, 0)

  // dibuja `f` con el origen en (x, y), girado y a escala, y lo deja todo como estaba
  function en(x, y, giro, escala, f) { hc.save(); hc.translate(x, y); hc.rotate(giro); hc.scale(escala, escala); f(); hc.restore(); }
  function letrero(s, x, y, alto, tinta, borde, giro, late) {
    en(x, y, giro, late, () => {
      hc.font = `700 ${alto}px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle'; hc.lineJoin = 'round';
      hc.lineWidth = alto * 0.24; hc.strokeStyle = borde; hc.strokeText(s, 0, 0); hc.fillStyle = tinta; hc.fillText(s, 0, 0);
    });
  }
  function aCuadros() {
    const w = Math.ceil(W / CUADRO), h = Math.ceil(BASE / CUADRO), g = mini.getContext('2d');
    mini.width = w; mini.height = h; g.drawImage(lienzo, 0, 0, w, h);
    hc.save(); hc.beginPath(); hc.ellipse(0, -12, 222, 172, 0, 0, 2 * PI); hc.clip();
    hc.imageSmoothingEnabled = false; hc.drawImage(mini, -W / 2, -BASE / 2, W, BASE); hc.restore();
  }
  function precinto(y, giro, texto, k) {
    en((1 - k) * W * Math.sign(giro), y, giro, 1, () => {
      hc.fillStyle = '#ffc81e'; hc.fillRect(-W, -23, 2 * W, 46); hc.fillStyle = '#17130d';
      for (let x = -W; x < W; x += 46) for (const l of [-23, 14]) { hc.beginPath(); hc.moveTo(x, l); hc.lineTo(x + 16, l); hc.lineTo(x + 6, l + 9); hc.lineTo(x - 10, l + 9); hc.fill(); }
      hc.font = `700 25px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle';
      const paso = hc.measureText(texto).width + 34;
      for (let i = -3; i <= 3; i++) hc.fillText(texto, i * paso, 1);
    });
  }
  function sello(k) {
    en(0, -4, -0.09, 2.2 - 1.2 * k, () => {
      const texto = tr('CENSURADO'); hc.globalAlpha = k; hc.font = `700 72px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle';
      const w = hc.measureText(texto).width / 2 + 26;
      hc.fillStyle = '#fff'; hc.fillRect(-w - 8, -52, 2 * w + 16, 104); hc.fillStyle = '#d3261c'; hc.fillRect(-w, -44, 2 * w, 88); hc.fillStyle = '#fff'; hc.fillText(texto, 0, 3);
    });
  }
  function tufo(t) {
    hc.lineCap = 'round';
    for (let i = 0; i < 6; i++) for (const [ancho, color] of [[26, 'rgba(120,150,20,.35)'], [13, 'rgba(190,215,60,.75)']]) {
      hc.lineWidth = ancho; hc.strokeStyle = color; hc.beginPath();
      for (let k = 0; k < 40; k++) hc.lineTo(-200 + i * 80 + Math.sin(k * 0.33 + i * 1.7 + t * 4) * 16, 20 - k * 6.2);
      hc.stroke();
    }
  }
  function mosca({ x, y, k, f, v }, t) {
    en(x * W + 26 * Math.sin(t * v + f), y * BASE + 18 * Math.cos(t * v * 1.4 + f), 0.6 * Math.sin(t * v + f), k, () => {
      hc.fillStyle = 'rgba(225,240,250,.85)';
      for (const l of [-1, 1]) { hc.beginPath(); hc.ellipse(l * 7, -5, 8, 1.5 + 3 * Math.abs(Math.sin(t * 60 + f)), l * -0.5, 0, 2 * PI); hc.fill(); }
      hc.fillStyle = '#17181c'; hc.beginPath(); hc.ellipse(0, 1, 5, 7.5, 0, 0, 2 * PI); hc.fill();
      hc.fillStyle = '#c62a1c'; for (const l of [-1, 1]) { hc.beginPath(); hc.arc(l * 2.6, -6, 2.4, 0, 2 * PI); hc.fill(); }
    });
  }
  function rayos(t) {
    const g = hc.createRadialGradient(0, 0, 150, 0, 0, 430);
    g.addColorStop(0, 'rgba(255,226,110,0)'); g.addColorStop(0.25, 'rgba(255,214,70,.7)'); g.addColorStop(1, 'rgba(255,190,30,.15)');
    hc.fillStyle = g;
    en(0, -12, t * 0.25, 1, () => { for (let i = 0; i < 22; i++) { hc.rotate(PI / 11); hc.beginPath(); hc.moveTo(-12, 0); hc.lineTo(-45, 560); hc.lineTo(45, 560); hc.lineTo(12, 0); hc.fill(); } });
  }
  function bengala(lado) {
    en(lado * Math.min(W / 2 - 80, 300), 190, lado * 0.28, 1, () => {
      hc.strokeStyle = '#8a5a2a'; hc.lineWidth = 4; hc.beginPath(); hc.moveTo(0, 0); hc.lineTo(0, -210); hc.stroke(); hc.translate(0, -210); hc.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++) { const a = entre(0, 2 * PI), r = entre(14, 82); hc.strokeStyle = ['#ffe27a', '#fff', '#ffb02e'][i % 3]; hc.lineWidth = entre(1, 2.6); hc.beginPath(); hc.moveTo(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25); hc.lineTo(Math.cos(a) * r, Math.sin(a) * r); hc.stroke(); }
      hc.fillStyle = '#fff'; hc.beginPath(); hc.arc(0, 0, 9, 0, 2 * PI); hc.fill();
    });
  }
  function brillo({ x, y, r, f }, t) {
    const R = r * Math.max(0, Math.sin(t * 4 + f));
    hc.fillStyle = '#fff'; hc.beginPath();
    for (let k = 0; k < 8; k++) { const a = (k * PI) / 4, q = k % 2 ? R * 0.18 : R; hc.lineTo(x * W + Math.cos(a) * q, y * BASE + Math.sin(a) * q); }
    hc.fill();
  }
  // t: segundos desde que se sirve; llega: de 0 a 1, lo que lleva asomando
  const PINTA = [
    (t, llega) => { aCuadros(); precinto(-135, -0.2, tr('NO MIRAR'), llega); precinto(135, 0.13, tr('ESCENA DEL CRIMEN'), llega); sello(FT.cl((t - 0.7) / 0.15)); },
    (t, llega, late) => {
      hc.globalAlpha = llega; hc.fillStyle = 'rgba(95,120,20,.32)'; hc.fillRect(-W / 2, -BASE / 2, W, BASE);
      tufo(t); moscas.forEach(m => mosca(m, t)); letrero(tr('¡Puaj!'), Math.min(W / 2 - 110, 230), -140, 58, '#c5e03a', '#2c3a08', 0.16, late);
    },
    (t, llega, late) => { hc.globalAlpha = llega; letrero(tr('Se deja comer'), 0, -172, 42, '#1f6fb0', '#fff', -0.03, late); },
    (t, llega, late) => { hc.globalAlpha = llega; rayos(t); bengala(-1); bengala(1); brillos.forEach(b => brillo(b, t)); letrero(tr('¡Obra maestra!'), 0, -172, 52, '#d3261c', '#fff', -0.03, late); },
  ];
  return {
    // justo después de pintar la escena: los cuadros se sacan de ella
    pinta(premio, t) {
      const k = tam.alto / BASE; W = tam.ancho / k;
      en(tam.ancho / 2, tam.alto / 2, 0, k, () => PINTA[premio](t, FT.cl((t - 0.5) / 0.35), 1 + 0.03 * Math.sin(t * 8)));
    },
  };
};

;
// Fans Of Tapas · adaptador · DEDOS: distingue tocar (cortar al compás) de deslizar (partir lo que haya por el camino). Lo que alTocar deja
// pendiente (un toque fuera de compás, un tajo del toque de gracia o un acierto) no se resuelve hasta saber que no era el principio de
// un deslizamiento; si lo era, se llama a su `anula`, si lo tiene.
'use strict';
FT.creaToques = ({ raiz, camara, reloj, activo, alTocar, alDeslizar, alResolver }) => {
  const dedos = new Map(), ESPERA = 0.11, DESLIZA = 24;   // segundos y píxeles
  function baja(e) {
    if (!activo() || e.target.closest('button')) return;
    e.preventDefault();
    const [x, y] = camara.dedo(e), d = { x, y, x0: x, y0: y, cortes: 0, estela: [[x, y, reloj.t]], desliza: false, pendiente: null, t: reloj.t };
    dedos.set(e.pointerId, d);
    d.pendiente = alTocar(x, y, d);   // null si ya está todo hecho
  }
  function sigue(d, x, y) {
    if (Math.hypot(x - d.x0, y - d.y0) > DESLIZA) { d.desliza = true; d.pendiente?.anula?.(); d.pendiente = null; }
    if (Math.hypot(x - d.x, y - d.y) < 3) return;
    if (d.desliza) alDeslizar(d, x, y);
    d.x = x; d.y = y; d.estela.push([x, y, reloj.t]);
  }
  function mueve(e) {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    const juntos = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const q of juntos.length ? juntos : [e]) sigue(d, ...camara.dedo(q));
  }
  function resuelve(d) { if (!d.pendiente) return; const que = d.pendiente; d.pendiente = null; alResolver(que, d); }
  function sube(e) { const d = dedos.get(e.pointerId); if (d) { resuelve(d); dedos.delete(e.pointerId); } }
  raiz.addEventListener('pointerdown', baja);
  raiz.addEventListener('pointermove', mueve);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, sube);
  for (const n of ['contextmenu', 'touchmove', 'selectstart']) raiz.addEventListener(n, e => { if (!(e.target.closest && e.target.closest('.ft-libre'))) e.preventDefault(); }, { passive: false });   // .ft-libre: listas y cajas de texto, que sí se mueven y se seleccionan
  return {
    get hay() { return dedos.size > 0; },
    paso() { for (const d of dedos.values()) if (reloj.t - d.t > ESPERA) resuelve(d); },
    zanja() { for (const d of dedos.values()) resuelve(d); },
    estelas: () => [...dedos.values()].filter(d => d.desliza).map(d => d.estela.filter(q => reloj.t - q[2] < 0.16)),
  };
};

;
// Fans Of Tapas · adaptador · JUEGO: el bucle y el reparto. Cada imagen pregunta al sonido en qué pulso va, hace pasar el guion de la
// canción (o el de la práctica), junta los toques con las reglas y reparte lo que pasa entre el pez, el cuchillo, las tapas, los letreros
// y el sonido. No sabe de reglas (dominio) ni de cómo se dibuja cada cosa.
'use strict';
FT.creaJuego = ({ R, L, reloj, camara, postura, pez, espina, cuchillo, particulas, vuelo, decorado, gracia, recortes, capa, platos, sonido, pantallas, almacen, ranking, resenas, raiz, rendicion, espejo = false }) => {
  const { cl } = FT, niveles = FT.NIVELES, tam = camara.tam, aux = new THREE.Vector3();
  let nivel = niveles[0], guion = FT.creaGuion(R, nivel, espejo), redoble = FT.creaRedoble([], 0), compasDe = FT.creaCompas(R.pulso);
  const carril = FT.creaCarril(R, p => compasDe.dura(p));
  let fase = 'portada', partida = FT.creaPartida(R, carril, guion), practica = null, pulso = -1, ultimoPulso = -99, compas = 0, ultimaBurbuja = -9, antes = 0, resultado = null;
  const cortes = FT.creaCortes({ R, carril, vuelo, dura: p => compasDe.dura(p) });   // los de la barra en espejo
  const jugando = () => fase === 'jugando', activo = () => ['jugando', 'practica', 'gracia'].includes(fase);
  const vibra = n => { if (almacen.datos.vibra && navigator.vibrate) navigator.vibrate(n); };
  const barra = () => almacen.datos.barra;
  const abajo = (s, fondo, t, dura) => capa.letrero(s, tam.ancho / 2, tam.alto - (barra() === 'abajo' ? (espejo ? 104 : 72) : 30), { fondo, t, dura, conBorde: true, canal: 'juicio' });
  const pintaPuntos = () => { const s = partida.estado; pantallas.pintaPuntos(s.puntos, s.combo, partida.multiplo, FT.ritmoDe(s, R)); sonido.animaPalmas(s.combo); };

  function vacila(conTexto) {
    const cual = postura.vacila();
    if (!conTexto || !cual) return;
    const [x, y] = camara.aPantalla(espina.at(0.05, 0.9, 0, aux));
    capa.letrero(tr(FT.VACILES[cual]), x, y - 26, { fondo: '#23395b', t: 22, dura: 1.1 });
  }

  // ---- lo que pasa con cada evento de la partida
  const AL_PASAR = {
    acierto({ n }) {
      vibra(n === 2 ? 16 : 8); sonido.toca('bien', n === 2 ? 1 : 0.5); capa.late(n);
      if (n === 2) abajo(tr('¡Olé!'), '#d3261c', 28, 0.5); else abajo(tr('Bien'), '#c77400', 22, 0.5);
    },
    pirueta({ sube }) {
      if (sube) { pantallas.celebra(); sonido.toca('premio', 0.5); }
      postura.esquiva.pirueta(); sonido.toca('remate', 0.85); sonido.toca('ole', 1); recortes.confeti(18);
    },
    pillado({ puntos }) {
      sonido.toca('premio', 1.3); vibra([40, 60, 120]); postura.pillado();
      capa.letrero(tr('¡LO HAS PILLADO!'), tam.ancho / 2, tam.alto * 0.3, { fondo: '#d3261c', t: 54, dura: 2.6 });
      capa.letrero('+' + puntos, tam.ancho / 2, tam.alto * 0.3 + 58, { tinta: '#23395b', fondo: '#ffc62e', dura: 2.6 });
    },
    tajo({ n, x, y }) { capa.letrero(tr('¡{n} de un tajo!', { n }), x, y - 60, { fondo: '#c77400', t: 24, conBorde: true, canal: 'tajo' }); },
  };
  const reparte = (eventos, donde) => { for (const e of eventos) AL_PASAR[e.tipo]({ ...e, ...donde }); pintaPuntos(); };

  // ---- cortar al compás
  const golpe = FT.creaGolpe({ postura, cuchillo, particulas, sonido, L, doblado: espejo });
  function parteAdornos(x0, y0, x1, y1, dx, dy, dedo) {
    const n = decorado.corta(x0, y0, x1, y1, dx, dy, dedo);
    if (!n) return;
    sonido.toca('tajo');
    if (jugando()) { partida.cortaAdornos(n); pintaPuntos(); }
  }
  function partePorElCamino(tapas, dx, dy, dedo) {
    if (!tapas.length) return;
    for (const t of tapas) {
      capa.salpica(...camara.aPantalla(t.m.position), t.t.color);
      vuelo.corta(t, dx, dy); vibra(10);
      if (t.t.pica) { pica(); continue; }
      dedo.cortes++;
      if (jugando()) reparte(partida.cortaTapa()); else practica.corta();
    }
    sonido.toca('tajo');
    if (jugando()) reparte(partida.tajo(dedo.cortes), { x: dedo.x, y: dedo.y });
  }
  // las comidas que van a compás (barra en espejo): vale según cuándo pasa el dedo
  function parteMarcas(tapas, dx, dy, dedo) {
    cortes.gira(dedo, dx, dy);
    for (const t of tapas) {
      const { que, j } = cortes.pasa(t, dedo, pulso);
      if (que === 'pronto') falla('Pronto');
      if (que === 'tarde') abajo(tr('Tarde'), '#23395b', 24, 0.7);
      if (que !== 'corta' && que !== 'tarde') continue;
      capa.salpica(...camara.aPantalla(t.m.position), t.t.color); vuelo.corta(t, dx, dy); sonido.toca('tajo');
      if (!j) continue;
      dedo.cortes++;
      if (jugando()) { reparte(partida.cortaMarca(j)); reparte(partida.tajo(dedo.cortes), { x: dedo.x, y: dedo.y }); }
      else { practica.corta(); AL_PASAR.acierto(j); }
    }
  }
  // has cortado la guindilla: adiós al combo y el boquerón se ríe echando fuego
  function pica() {
    partida.quema(); pintaPuntos(); vibra([60, 40, 60]); sonido.toca('uy'); vacila(false);
    capa.letrero(tr('¡Pica!'), tam.ancho / 2, tam.alto * 0.3, { fondo: '#d3261c', t: 50, dura: 1.3 });
    capa.fuego(...camara.aPantalla(espina.at(0, -0.1, 0.3, aux)));
  }
  // las tapas a las que llega la línea del dedo
  function alcanza(x0, y0, x1, y1, radio) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return vuelo.enteras.filter(o => {
      const [cx, cy] = camara.aPantalla(o.m.position), k = l ? cl(((cx - x0) * dx + (cy - y0) * dy) / l) : 0;
      return Math.hypot(x0 + dx * k - cx, y0 + dy * k - cy) < tam.alto * 0.115 * radio * (o.bola ? R.espejo.alcance : 1) * o.r;
    });
  }
  // en el zapateado cada golpe suma, y el boquerón esquiva como puede
  function zapatea(m) {
    golpe.da(m, true);
    if (!redoble.golpea(performance.now() / 1000)) return;   // el reloj del juego solo avanza con cada imagen
    partida.golpeRedoble(); pintaPuntos(); camara.golpe(); vibra(8);
  }
  function pasaRedoble() {
    const que = redoble.paso(pulso);
    if (que === 'empieza') { capa.letrero(tr('¡Zapateado!'), tam.ancho / 2, tam.alto * 0.2, { fondo: '#d3261c', t: 50, dura: 1.6, canal: 'zapateado' }); sonido.toca('ole', 1); }
    if (que === 'acaba') { capa.letrero(tr('¡{n} golpes!', { n: redoble.estado.golpes }), tam.ancho / 2, tam.alto * 0.2, { fondo: '#1f6fb0', t: 40, dura: 1.6, canal: 'zapateado' }); recortes.confeti(24); }
  }
  // lo a prueba guarda sus récords y jamones aparte, sin pisar los de verdad; para abrir cosas valen los dos
  const ESTILOS = espejo ? FT.ESTILOS_ESPEJO : FT.ESTILOS_BARRA, CAMPO = espejo ? 'estiloEspejo' : 'estilo';
  function ganado() {
    const { records, jamones, prueba } = almacen.datos;
    if (!espejo) return { records, jamones };
    const juntos = { ...jamones };
    for (const [k, n] of Object.entries(prueba.jamones)) juntos[k] = Math.max(n, juntos[k] || 0);
    return { records: prueba.records, jamones: juntos };
  }
  // la barra del ritmo nueva y las que ya se han ganado
  const barras = () => (NUCLEO.desarrollo ? ESTILOS : FT.barrasGanadas(ganado().jamones, R, ESTILOS));
  const estiloBarra = () => (barras().find(b => b.id === almacen.datos[CAMPO]) || ESTILOS[0]).id;
  // devuelve null si vale, o lo que hay que decirle si al final no era un deslizamiento
  function alTocar(x, y, dedo) {
    if (fase === 'gracia') { if (!espejo) return 'golpe'; golpeDeGracia({ x0: x, y0: y }); return null; }
    const m = camara.aMesa(x, y);
    if (jugando() && redoble.estado.activo) { zapatea(m); return null; }
    const j = carril.juzga(pulso, espejo ? false : null);
    if (practica && practica.estado.paso) return null;
    if (espejo && !j.n && cortes.toca(pulso)) return '¡Desliza!';   // aquí empieza un tajo: el cuchillo no cae
    const r = golpe.da(m); camara.golpe(); parteAdornos(x, y, x, y, 0, 1);
    if (!j.n) return redoble.recien(pulso) ? null : j.error < 0 ? 'Pronto' : 'Tarde';   // quien sigue zapateando no falla
    j.bola.n = j.n;
    const toque = pulso, vale = () => {
      if (jugando()) reparte(partida.acierta(j, toque, r.toca ? r.cerca : 0));
      else if (practica) { practica.toca(); AL_PASAR.acierto(j); }
    };
    // para el ritmo solo vale el toque; si el dedo acaba deslizando, la bola vuelve al carril
    return { vale, anula: () => carril.devuelve(j.bola) };
  }
  function alDeslizar(dedo, x, y) {
    if (fase === 'gracia') { if (!espejo) rebana(dedo.x, dedo.y, x, y, x - dedo.x0, dedo.y0 - y, dedo); return; }
    const dx = x - dedo.x, dy = dedo.y - y;
    const tapas = alcanza(dedo.x, dedo.y, x, y, 1);
    if (espejo) parteMarcas(tapas.filter(o => o.bola), dx, dy, dedo);
    partePorElCamino(tapas.filter(o => !o.bola), dx, dy, dedo);
    parteAdornos(dedo.x, dedo.y, x, y, dx, dy, dedo);
  }
  function alResolver(que, dedo) {
    if (que.vale) { if (activo()) que.vale(); return; }
    if (fase === 'gracia') golpeDeGracia(dedo); else if (activo()) falla(que);
  }
  function falla(texto) {
    abajo(tr(texto), '#23395b', 24, 0.7); sonido.toca('uy'); vacila(false);
    // un toque tarde va a por una bola que además se cuenta como escapada: para el % de ritmo es un solo fallo
    if (jugando()) { partida.falla(texto === 'Tarde'); pintaPuntos(); }
  }
  // sin sonido no hay compás: el juego espera y pide un toque, que es con lo que el navegador deja despertarlo
  const toques = FT.creaToques({ raiz, camara, reloj, activo: () => activo() && !sonido.parado && !pausa.pausado, alTocar, alDeslizar, alResolver });

  // ---- el toque de gracia: unos segundos para cortarlo a tu gusto, y al plato (se rinde y puede salvarse)
  let tajos = 0, cierre = 0;
  // a prueba: solo cortan los golpes, de arriba abajo (`recto`)
  function rebana(...linea) {
    if (pulso < guion.gracia.desde) return;
    const primero = !gracia.tieso, n = gracia.corta(postura.P, compas, reloj.t, pez, ...linea);
    if (!n) return;
    sonido.toca('tajo'); vibra(primero ? [30, 30, 80] : 12); camara.golpe();
    rendicion.arria(); tajos++; cierre = FT.cierreDe(tajos, pulso, cierre);
    if (!primero) return;
    capa.limpia();
    if (resultado.premio === 3) { gracia.lentamente(); sonido.toca('oleLargo', 1); recortes.confeti(60); }
  }
  const ensenaGracia = (x, y, k) => { if (espejo) capa.ensenaToque(x, y, 1 - ((reloj.t * 1.4) % 1), k); else capa.ensenaCorte(x, y, reloj.t, k); };
  function golpeDeGracia({ x0, y0, ...dedo }) {
    if (pulso < guion.gracia.desde) return;
    const m = camara.aMesa(x0, y0);
    rebana(x0, y0, x0, y0, 0.02, 1, espejo ? { recto: m.x } : dedo); golpe.clava(m.x, espejo ? Math.max(m.y + 0.35, postura.P.y + 1.1) : m.y + 0.35);
  }
  function empiezaGracia() {
    toques.zanja();   // el último toque, aún pendiente, entra en la cuenta
    resultado = guardaResultado(); fase = 'gracia';
    carril.limpia(); postura.agotado(); tajos = 0; cierre = guion.gracia.hasta;
    rendicion.iza();
    capa.letrero(tr('¡Se rinde!'), tam.ancho / 2, tam.alto * 0.84, { fondo: '#d3261c', t: 54, dura: 1.8 });
  }
  function sirve() {
    fase = 'fin'; sonido.toca('remate', 0.85); recortes.confeti(90);
    const salvado = !gracia.tieso;
    if (gracia.tieso) gracia.alPlato(resultado.premio); else libera();
    if (resultado.premio < 3 && !salvado) sonido.toca('oleLargo', 1);
    const espera = setTimeout(() => pantallas.cuenta(...resultado.cuenta, almacen.datos.bar, espejo), gracia.tieso || salvado ? 4200 : 2600);
    cuenta = () => clearTimeout(espera);
  }
  function libera() {
    vuelo.limpia(); particulas.limpiaMarcas(); rendicion.suelta(); sonido.toca('oleLargo', 1);
    capa.letrero(tr('¡Libre!'), tam.ancho / 2, tam.alto * 0.2, { fondo: '#1f6fb0', t: 54, dura: 3.6 });
  }
  let cuenta = () => {};   // cancela la cuenta que esté por salir

  // ---- cada pulso nuevo
  const EN_PRACTICA = {
    palma: b => sonido.toca('palma', 0.2, b + 1),
    fuerte: b => sonido.toca('palma', 0.8, b + 1),
    lanza: () => vuelo.lanza(true),
    conseguido: () => sonido.toca('premio', 0.6),
    acaba: () => empieza(),
  };
  // en espejo la comida sale con sus marcas: suelta solo salta la guindilla, por los lados
  function saltaTapa(b) {
    const turno = guion.turno(b), reparto = FT.repartoDe(nivel.id, turno, vuelo.tapas);
    if (!espejo) vuelo.lanza(false, reparto); else if (reparto.guindilla) vuelo.lanza(false, reparto, turno % 2 ? 1 : -1);
  }
  const quienCorta = a => (practica ? { nivel: 'practica', turno: Math.floor(a.b / 4), grupo: null } : { nivel: nivel.id, turno: guion.marcas.turno(a.b), grupo: guion.marcas.grupo(a.b) });
  function pulsoDeCancion(b) {
    const modo = guion.modo(b);
    if (modo !== postura.modo) postura.ponModo(modo);
    for (const bola of guion.bolasDe(b)) carril.pon(bola, guion.marcas.esCorte(bola));
    if (guion.saltaTapa(b)) saltaTapa(b);
    if (guion.cambiaSitio(b) && !postura.haciendo) { postura.casa.x = (Math.random() - 0.5) * 3; postura.casa.y = (Math.random() - 0.5) * 1.8; }
    if (guion.confeti(b)) recortes.confeti(5, false);
    if (partida.estado.combo >= R.pillar.combo && guion.reverencia(b) && !postura.haciendo) postura.reverencia();   // la pista de que casi lo tienes
  }
  function pasaPulso(b) {
    if (jugando()) pulsoDeCancion(b);
    else if (practica) for (const que of practica.pulso(b, vuelo.enteras.length > 0)) EN_PRACTICA[que](b);
  }
  function pierdeBolas(cuantas) {
    if (!cuantas || !jugando()) return;
    partida.pierdeBola(cuantas); pintaPuntos();
    if (!postura.haciendo) vacila(false);
  }

  // ---- empezar y acabar
  function limpia() {
    redoble = FT.creaRedoble([], 0); cuenta(); rendicion.limpia(); gracia.limpia(); vuelo.limpia(); particulas.limpiaMarcas(); postura.descansa(); capa.limpia(); carril.limpia(); recortes.limpia();
    pulso = -1; ultimoPulso = -99; practica = null;
  }
  function empieza() {
    limpia(); almacen.guarda({ visto: true }); ponCuchillo();
    partida = FT.creaPartida(R, carril, guion); fase = 'jugando'; redoble = FT.creaRedoble(guion.redobles, R.zapateado.entre);
    pantallas.juega({ practica: false }); compasDe = FT.creaCompas(R.pulso, guion.cortes); sonido.cancion(guion.sonidos(), compasDe); pintaPuntos();
  }
  function ensena() {
    limpia(); compasDe = FT.creaCompas(R.pulso); practica = FT.creaPractica(R, carril, espejo); fase = 'practica';
    pantallas.juega({ practica: true }); sonido.soloCompas();
  }
  // guarda récord y jamones nada más acabar la canción; la cuenta sale después del toque de gracia
  function guardaResultado() {
    const s = partida.estado, { records, jamones } = ganado(), clave = FT.pizarraDe(nivel.id), previo = records[clave] || 0, premio = FT.jamonesDe(s, guion.bolas, R), esNuevo = s.puntos > previo;
    const ganados = { ...jamones, [clave]: Math.max(jamones[clave] || 0, premio) }, tenia = FT.cuchillosGanados(jamones, R), nuevo = FT.cuchillosGanados(ganados, R).find(c => !tenia.includes(c));
    const barra = FT.barrasGanadas(ganados, R, ESTILOS).find(b => !FT.barrasGanadas(jamones, R, ESTILOS).includes(b));   // la recién ganada se pone sola
    const marcas = { records: { ...records, [clave]: Math.max(previo, s.puntos) }, jamones: ganados };
    almacen.guarda({ ...(barra && { [CAMPO]: barra.id }), ...(nuevo && { cuchillo: nuevo.id }), ...(espejo ? { prueba: marcas } : marcas) });
    if (!espejo) ranking.apunta(FT.tablaDe(nivel.id), s.puntos, premio);
    return { premio, cuenta: [s, Math.max(previo, s.puntos), esNuevo, premio, nuevo] };
  }

  // ---- elegir dificultad
  function ponNivel(id) { nivel = niveles.find(n => n.id === id); guion = FT.creaGuion(R, nivel, espejo); }
  async function preparaMusica() { await sonido.despierta(guion.sonidos().some(t => t.de)); }   // los trozos de más solo se bajan si hacen falta
  const misCuchillos = () => (NUCLEO.desarrollo ? FT.CUCHILLOS : FT.cuchillosGanados(ganado().jamones, R));
  function ponCuchillo() {
    const mios = misCuchillos(), c = mios.find(q => q.id === almacen.datos.cuchillo) || mios[0];
    cuchillo.pon(c.id); pantallas.cuchillo(c.nombre, mios.length);
  }
  function otroCuchillo() {
    const mios = misCuchillos(), i = mios.findIndex(q => q.id === almacen.datos.cuchillo);
    almacen.guarda({ cuchillo: mios[(i + 1) % mios.length].id }); ponCuchillo();
  }
  function eligeNivel() {
    const ganados = ganado().jamones;
    fase = 'portada'; rendicion.limpia(); gracia.limpia(); postura.descansa(); postura.ponModo('portada'); ponCuchillo();
    pantallas.niveles(niveles.map((n, i) => ({ ...n, jamones: ganados[FT.pizarraDe(n.id)] || 0, abierto: NUCLEO.desarrollo || FT.nivelAbierto(i, ganados, R), pide: i ? niveles[i - 1].nombre : '' })),
      async id => { ponNivel(id); await preparaMusica(); empieza(); });
  }

  // ---- salir al título desde la pausa o desde la cuenta
  function alTitulo() {
    sonido.calla(); limpia(); partida = FT.creaPartida(R, carril, guion); fase = 'portada'; postura.ponModo('portada'); ponCuchillo(); pantallas.portada();
  }
  const pausa = FT.creaPausa(raiz, { sonido, estado: () => ({ fase, activo: activo() }), alTitulo });
  FT.creaTumbar(raiz, { alSalir: () => { if (activo()) pausa.pon(true); } });

  // ---- cada imagen
  function pasaTiempo(dt) {
    pausa.boton(activo());
    if (fase === 'portada') { compas += dt / R.pulso; return; }
    compas = pulso = sonido.pulso(dt, almacen.datos.retraso);
    pantallas.sigue(activo() && sonido.parado);
    if (!activo() || sonido.parado) return;
    if (jugando()) pasaRedoble();
    pierdeBolas(carril.pasa(pulso, dt));
    const b = Math.floor(pulso);
    if (b !== ultimoPulso) { ultimoPulso = b; pasaPulso(b); }
    if (espejo) cortes.lanza(pulso, quienCorta);
    toques.paso();
    if (jugando() && pulso >= guion.final) empiezaGracia();
    if (fase === 'gracia' && pulso >= cierre) sirve();
  }
  function burbujea() {
    const q = Math.floor(compas);
    if (q === ultimaBurbuja) return;
    ultimaBurbuja = q;
    if (postura.modo === 'solo' || q % (jugando() ? 4 : 2) === (jugando() ? 2 : 0)) particulas.burbujea(espina.at(0, -0.1, 0.1, aux));
  }
  function mueveEscena(dt) {
    postura.paso(dt, partida.estado.combo);
    rendicion.paso(dt, postura.P);
    if (gracia.tieso) gracia.paso(dt); else { pez.paso(dt, postura.P, compas, reloj.t); burbujea(); }
    const bola = carril.bolas.find(a => carril.viva(a) && !a.corte);
    if (fase === 'portada') cuchillo.posa(dt); else cuchillo.paso(dt, bola ? bola.b - pulso : Infinity); particulas.paso(dt, cuchillo.tajo);
    if (gracia.servido) camara.miraPlato(FT.sm(cl(gracia.servido / 0.7)));
    else if (gracia.tieso) camara.mueve(dt, gracia.foco, gracia.zoom); else camara.mueve(dt, espina.at(0.13, 0, 0, aux), postura.P.zoom, fase === 'portada');
    decorado.paso(dt); vuelo.paso(fase === 'practica' && !espejo ? dt * 0.6 : dt, espejo ? a => cortes.desde(a, pulso) : null);
    camara.pinta();
  }
  // cuántos recortes de papel asoman ya
  function cuantosRecortes() { return { portada: 5, practica: 0, jugando: cl(Math.floor((pulso / guion.final) * (recortes.total + 1)), 0, recortes.total), gracia: recortes.total, fin: recortes.total }[fase]; }
  // la manita cruza la comida justo en su pulso
  function ensenaTajo(o, k) {
    const s = cortes.desde(o.bola, pulso) + 0.284;
    if (s > 0 && s < 0.85 && !toques.hay) capa.ensenaCorte(...camara.aPantalla(o.m.position), s, k);
  }
  function pintaBarra(dt) {
    const golpes = redoble.estado.activo && { golpes: redoble.estado.golpes, queda: redoble.queda(pulso) };
    if (!espejo) return capa.pintaCarril(carril, pulso, !!practica, dt, barra(), compasDe.dura(pulso), estiloBarra(), golpes);
    capa.pintaEspejo({ carril, pulso, redoble: golpes, calor: practica ? 0 : cl(partida.estado.combo / 32) }, dt, barra(), estiloBarra());
    for (const o of vuelo.enteras) if (o.bola && carril.viva(o.bola)) {
      const s = -cortes.desde(o.bola, pulso);
      capa.aro(...camara.aPantalla(o.m.position), tam.alto * 0.13 * Math.max(0.7, o.r), s, Math.abs(s) < R.clavado);
    }
  }
  function pintaPractica() {
    const k = tam.alto / 520, tapa = vuelo.enteras[0], bola = carril.bolas.find(carril.viva);
    capa.pintaPractica(practica, barra() === 'arriba' ? 40 : 0);
    if (practica.estado.fin) return;
    if (espejo && practica.estado.paso) { if (tapa && tapa.bola) ensenaTajo(tapa, k); return; }
    if (practica.estado.paso) { if (tapa && !toques.hay) capa.ensenaCorte(...camara.aPantalla(tapa.m.position), reloj.t, k); return; }
    if (bola && bola.b - pulso < 3) capa.ensenaToque(...camara.aPantalla(aux.set(postura.P.x + 0.3, postura.P.y, 0.6)), bola.b - pulso, k);
  }
  function pintaCapa(dt) {
    const combo = partida.estado.combo;
    capa.borra();
    recortes.pinta(camara.hc, dt, cuantosRecortes(), compas, fase === 'gracia' || fase === 'fin' || (jugando() && guion.fiesta(pulso)) ? 1 : Math.min(1, combo / 30));
    if (gracia.servido) platos.pinta(resultado.premio, gracia.servido);
    toques.estelas().forEach(capa.pintaEstela); capa.pintaGotas(dt);
    if (jugando() || (practica && (espejo || !practica.estado.paso))) pintaBarra(dt);
    for (const o of vuelo.enteras) if (o.t.pica) capa.brasa(...camara.aPantalla(o.m.position), reloj.t);
    if (practica) pintaPractica();
    if (fase === 'gracia' && !gracia.tieso && pulso > guion.gracia.desde + 1 && !toques.hay) ensenaGracia(...camara.aPantalla(aux.set(postura.P.x, postura.P.y, 0.5)), tam.alto / 520);
    capa.pintaLetreros(dt);
    if (jugando() && combo >= 20) capa.pintaSudor(...camara.aPantalla(espina.at(0.1, 0.6, 0.3, aux)), reloj.t);
  }
  function imagen(ahora) {
    requestAnimationFrame(imagen);
    const ms = ahora - antes, dt = cl(ms / 1000, 0, 0.05);   // la primera imagen puede llevar una hora anterior a la de arrancar
    antes = ahora;
    if (document.hidden) return;
    if (pausa.pausado) { camara.pinta(); return; }   // todo quieto, hasta las burbujas
    reloj.t += dt; camara.vigila(ms);
    pasaTiempo(dt); mueveEscena(dt); pintaCapa(dt);
  }

  const practicar = async () => { ponNivel(niveles[0].id); await preparaMusica(); ensena(); };
  const guia = FT.creaGuia(raiz, practicar);
  FT.creaOpciones(raiz, { almacen, sonido, campo: CAMPO, estilos: () => ESTILOS.map(e => ({ ...e, abierto: barras().includes(e), pide: (niveles.find(n => n.id === e.supera) || {}).nombre })) });
  pantallas.engancha({
    jugar: async () => { if (almacen.datos.visto) return eligeNivel(); await preparaMusica(); ensena(); },
    como: async () => (espejo ? guia.abre() : practicar()),   // en espejo, las páginas; la práctica se abre desde ellas
    repetir: practicar,
    otra: async () => { await preparaMusica(); empieza(); },
    cambiar: eligeNivel,
    // las pizarras: se abren encima de la cuenta o de las dificultades y al volver se quedan como estaban
    verResenas: () => resenas.abre(nivel.id, () => pantallas.titulo(almacen.datos.bar)),
    volver: () => pantallas.portada(),
    otroCuchillo,
    saltar: empieza,
    seguir: () => sonido.sigue(),
    retrasa(n) {
      const A = AJUSTES.retraso, retraso = cl(almacen.datos.retraso + n * A.paso, A.minimo, A.maximo);
      if (n) almacen.guarda({ retraso });
      return retraso;
    },
  });
  document.addEventListener('visibilitychange', () => { if (activo()) sonido.pausa(document.hidden || pausa.pausado); });
  return {
    arranca() { postura.ponModo('portada'); antes = performance.now(); requestAnimationFrame(imagen); },
    get enPartida() { return activo(); },
    get estado() { return { fase, pulso, partida, practica, carril, postura, vuelo, cuchillo, gracia, camara }; },   // para las pruebas en local
  };
};

;
// Fans Of Tapas · PRINCIPAL: la composición. Crea la escena, el pez, la comida, el sonido y las pantallas, y enseña la portada. Es el único
// archivo que conoce todas las piezas. Prototipo (tarea 1025).
'use strict';
// lo guardado se crea nada más cargar, antes de cualquier espera: core lee SAVE para subirlo a la cuenta (core/js/sistema/ligero.js)
FT.almacen = FT.creaAlmacenLocal(AJUSTES.guardado, () => localStorage, (datos, nuevo) => {
  window.SAVE = datos;
  if (nuevo) CUENTA.cambio();
});
FT.creaTodo = raiz => {
  const LARGO = 6.6, R = AJUSTES.reglas, reloj = { t: 0 };   // LARGO del pez; reloj: los segundos que lleva la página en marcha
  const taller = FT.creaTaller(raiz.querySelector('#ft-lienzo')), { sc } = taller;
  const camara = FT.creaCamara(taller, { raiz, capa: raiz.querySelector('#ft-capa') });
  FT.creaMesa(taller);
  const deco = FT.creaDecorado(taller), espina = FT.creaEspina(LARGO), malla = FT.creaBoqueron(taller, espina, LARGO);
  const cuchillo = FT.creaCuchillo(FT.creaFormaCuchillo(taller), reloj), particulas = FT.creaParticulas(taller, reloj), ingredientes = FT.creaIngredientes(taller);
  const trocea = medidas => FT.creaTrozos({ sc, camara, ingredientes }, medidas);
  const objetos = FT.creaObjetos(), almacen = FT.almacen, marca = raiz.querySelector('#ft-marca');
  const ranking = FT.creaRanking(CUENTA, almacen), logos = FT.creaLogos(objetos);
  const espejo = !!(NUCLEO.alfa || NUCLEO.desarrollo);   // la barra en espejo, a prueba: solo la alfa y el modo desarrollo (tarea 1047)
  return FT.creaJuego({
    espejo,
    ranking, resenas: FT.creaResenas(raiz, { ranking, logos, almacen }),
    rendicion: FT.creaRendicion(taller, { espina, cuchillo }),
    R, L: LARGO, reloj, camara, espina, cuchillo, particulas, raiz,
    postura: FT.creaPostura(reloj),
    pez: FT.creaMovimientoPez({ pez: malla, espina, esquiva: FT.creaEsquiva(malla, cuchillo), L: LARGO }),
    vuelo: FT.creaVuelo(sc, ingredientes),
    decorado: FT.creaCorteDecorado(deco, trocea({ veces: 5, espera: 4.5, empuje: 1.5 }), reloj),
    gracia: FT.creaGracia(taller, malla, trocea({ veces: 12, espera: Infinity, empuje: 1.3, tope: 70, ensena: 0.95 }), FT.creaGuarnicion(taller), espejo),
    platos: FT.creaCapaPlatos(camara.hc, camara.tam, taller.R.domElement),
    recortes: FT.creaRecortes(FT.creaFiguras(), camara.tam),
    capa: FT.creaCapa(camara.hc, camara.tam, R, () => marca.offsetLeft + marca.offsetWidth, espejo),
    sonido: FT.creaSonido(n => NUCLEO.ruta(`./audio/${n}.mp3`), R.pulso),
    pantallas: FT.creaPantallas(raiz, objetos, logos), almacen,
  });
};
FT.hay3d = () => !!document.createElement('canvas').getContext('webgl');

FT.arranca = async () => {
  const raiz = document.getElementById('ft-escenario'), menu = raiz.querySelector('#ft-menu');
  const soloDice = texto => { menu.replaceChildren(Object.assign(document.createElement('p'), { textContent: texto })); };
  try {
    if (!FT.hay3d()) return soloDice(tr('Tu navegador no puede enseñar gráficos 3D. Prueba con otro navegador.'));
    await document.fonts.load('700 20px "Oleo Script"');   // la servilleta y los letreros se pintan con ella
    const juego = FT.creaTodo(raiz);
    window.enPartida = () => juego.enPartida;   // core pregunta con este nombre si se está jugando
    if (NUCLEO.desarrollo) FT.dev = juego;      // solo en local: para que las pruebas lean la partida
    juego.arranca();
    raiz.querySelector('#ft-jugar').disabled = false;
  } catch (e) {
    console.error(e); soloDice(tr('Algo ha fallado al preparar el juego. Recarga la página.'));
  } finally {
    NUCLEO.listo();   // la splash de core espera a esto para irse
  }
};
FT.arranca();
