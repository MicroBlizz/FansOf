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
