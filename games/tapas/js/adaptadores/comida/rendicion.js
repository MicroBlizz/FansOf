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
