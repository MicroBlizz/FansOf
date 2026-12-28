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
