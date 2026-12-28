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
