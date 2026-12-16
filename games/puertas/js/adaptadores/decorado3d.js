// Puertas Giratorias · adaptador · DECORADO 3D: lo que no se mueve de la escena (la calle con sus edificios, la alfombra, la cristalera
// con su cartel, el suelo y las paredes del vestíbulo) y la puerta giratoria: cuatro hojas de cristal que giran sobre su eje y la
// barra roja de bloquear. pinta(inst) cambia colores y cartel al pasar de institución; puerta(giro, bloqueada) la mueve cada fotograma.
// La puerta está en el origen del mundo y la calle hacia z negativas.
'use strict';
PG.creaDecorado3d = (T, escena) => {
  const mat = (color, extra = {}) => new T.MeshLambertMaterial({ color, ...extra });
  const caja = (m, ex, ey, ez, x, y, z, padre = escena) => {
    const n = new T.Mesh(new T.BoxGeometry(ex, ey, ez), m); n.position.set(x, y, z); padre.add(n); return n;
  };
  const M = { pared: mat('#2b3f66'), suelo: mat('#c9b37a'), calle: mat('#8f8474'), alfombra: mat('#b5263a'), oro: mat('#c9a227'), cristal: mat('#bfe6ff', { transparent: true, opacity: 0.18, depthWrite: false }), hoja: mat('#bfe6ff', { transparent: true, opacity: 0.28, depthWrite: false }), barra: mat('#e2452f') };

  // ---- la calle: el suelo, la alfombra hasta la puerta y dos filas de edificios
  caja(M.calle, 40, 0.1, 50, 0, -0.05, -25);
  caja(M.alfombra, 2.4, 0.02, 30, 0, 0.01, -15);
  const COLORES_EDIFICIO = ['#7d6a8a', '#5d6b8a', '#8a6a5d', '#6a8a7a', '#9a8a6a'];
  const ventanas = mat('#ffe9a8');
  for (let i = 0; i < 14; i++) {
    const lado = i % 2 ? 1 : -1, z = -8 - Math.floor(i / 2) * 5.5, alto = 5 + ((i * 37) % 7);
    caja(mat(COLORES_EDIFICIO[i % 5]), 4.5, alto, 5, lado * (5.5 + (i % 3)), alto / 2, z);
    for (let f = 1; f < alto - 1; f += 1.6) caja(ventanas, 0.05, 0.6, 3, lado * (3.2 + (i % 3)), f, z);
  }
  caja(mat('#6b5f7d'), 30, 9, 2, 0, 4.5, -46);

  // ---- la cristalera con su cartel, y el vestíbulo
  caja(M.cristal, 18, 3.6, 0.04, 0, 1.8, 0);
  for (const x of [-8.6, -5, -1.75, 1.75, 5, 8.6]) caja(M.oro, 0.12, 3.6, 0.12, x, 1.8, 0.02);
  caja(M.oro, 18, 0.14, 0.14, 0, 3.6, 0.02);
  caja(M.pared, 18, 4, 0.3, 0, 5.6, 0.1);
  caja(M.suelo, 18, 0.1, 12, 0, -0.04, 6);
  caja(M.pared, 0.3, 8, 12, -9, 4, 6); caja(M.pared, 0.3, 8, 12, 9, 4, 6);
  const lienzoCartel = document.createElement('canvas'); lienzoCartel.width = 1024; lienzoCartel.height = 192;
  const texCartel = new T.CanvasTexture(lienzoCartel);
  const cartel = new T.Mesh(new T.PlaneGeometry(4.6, 0.86), new T.MeshBasicMaterial({ map: texCartel, transparent: true }));
  cartel.position.set(0, 4.35, 0.27); escena.add(cartel);

  // ---- la puerta giratoria
  const puerta = new T.Group(); escena.add(puerta);
  const cil = (r, h, m, y) => { const n = new T.Mesh(new T.CylinderGeometry(r, r, h, 28), m); n.position.y = y; puerta.add(n); return n; };
  cil(1.55, 0.22, M.oro, 2.75); cil(1.5, 0.02, mat('#3a2f22'), 0.01);
  const hojas = new T.Group(); puerta.add(hojas);
  for (let k = 0; k < 4; k++) {
    const h = new T.Group(); h.rotation.y = k * Math.PI / 2; hojas.add(h);
    caja(M.hoja, 1.42, 2.6, 0.03, 0.72, 1.35, 0, h);
    caja(M.oro, 0.06, 2.6, 0.06, 1.42, 1.35, 0, h); caja(M.oro, 1.42, 0.06, 0.06, 0.72, 0.1, 0, h); caja(M.oro, 1.42, 0.06, 0.06, 0.72, 2.6, 0, h);
  }
  caja(M.oro, 0.1, 2.7, 0.1, 0, 1.35, 0, puerta);
  const barra = caja(M.barra, 3.2, 0.18, 0.18, 0, 1.15, -1.6, puerta);
  hojas.rotation.y = Math.PI / 4;

  function pintaCartel(inst) {
    const g = lienzoCartel.getContext('2d');
    g.clearRect(0, 0, 1024, 192);
    g.font = '400 120px "Luckiest Guy", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 14; g.strokeStyle = '#1b1420'; g.strokeText(tr(inst.nombre), 512, 104);
    g.fillStyle = inst.colores.acento; g.fillText(tr(inst.nombre), 512, 104);
    texCartel.needsUpdate = true;
  }
  let ultima = null;
  // si la letra aún no ha llegado, el cartel se vuelve a pintar en cuanto llega
  if (document.fonts) document.fonts.load('120px "Luckiest Guy"').then(() => { if (ultima) pintaCartel(ultima); }).catch(e => console.error(e));

  return {
    pinta(inst) {
      escena.background = new T.Color(inst.colores.cielo);
      escena.fog = new T.Fog(inst.colores.cielo, 30, 60);
      M.pared.color.set(inst.colores.pared); M.suelo.color.set(inst.colores.suelo);
      ultima = inst; pintaCartel(inst);
    },
    puerta(giro, bloqueada) { hojas.rotation.y += giro; barra.visible = bloqueada; },
  };
};
