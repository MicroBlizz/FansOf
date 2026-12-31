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
