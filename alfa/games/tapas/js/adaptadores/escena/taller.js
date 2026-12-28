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
