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
