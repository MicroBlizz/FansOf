// Fans of Squish · adaptador · huerto · COSAS: lo que hay en el tablero del huerto (agujeros, zanahorias enterradas, barro, setas, vallas, la
// calabaza) y lo que cambia al jugar: la sombra que avanza, la calabaza que crece y las zanahorias que saltan.
'use strict';
SQ.creaCosasHuerto = taller => {
  let l = null, g = null, sombras = [], nube = null, calabaza = null, brotes = [], setas = [], saltan = [], trasto = null;
  const GIRO = (dr, dc) => (dc ? (dc > 0 ? 0 : Math.PI) : (dr > 0 ? -Math.PI / 2 : Math.PI / 2));   // la seta del modelo mira a la derecha

  // una columna de sombra con el borde ondulado
  function columna(c) {
    const cv = document.createElement('canvas'), q = cv.getContext('2d'), w = 128, h = l.R * 128;
    cv.width = w; cv.height = h; q.fillStyle = '#142c30'; q.beginPath(); q.moveTo(4, 0);
    for (let y = 0; y <= h; y += 16) q.lineTo(3 + 4 * Math.sin(y / 24 + c), y);
    for (let y = h; y >= 0; y -= 16) q.lineTo(w - 3 + 4 * Math.sin(y / 19 + c), y);
    q.fill();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, l.R), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(c + 0.5 - l.C / 2, 0.02, 0); m.renderOrder = 9;
    g.add(m);
    return m;
  }
  function limpia() {
    for (const m of sombras) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); }
    for (const q of saltan) taller.sc.remove(q.m);
    sombras = []; brotes = []; setas = []; saltan = []; nube = calabaza = null;
  }
  // `mete(modelo, [fila, columna])` lo pone el tablero, que también se los lleva por el agujero al acabar
  function monta(puzle, grupo, mete, hazTrasto) {
    limpia();
    l = puzle; g = grupo; trasto = hazTrasto;
    for (const q of l.barro || []) mete('barro', q).scale.setScalar(1.25);
    for (const q of l.agujeros || []) mete('monton', q);
    for (const q of l.cerca || []) mete('valla', q);
    brotes = (l.brotes || []).map(q => ({ q: String(q), m: mete('brote', q) }));
    setas = (l.setas || []).map(([r, c, dr, dc]) => { const m = mete('seta', [r, c]); m.rotation.y = GIRO(dr, dc); m.userData.giro = m.rotation.y; return { q: r + ',' + c, m, bota: 0 }; });
    if (l.calabaza) { calabaza = mete('calabaza', l.calabaza); Object.assign(calabaza.userData, { x: calabaza.position.x, z: calabaza.position.z, k: 0 }); }
    if (!l.sombra) return;
    sombras = Array.from({ length: l.C }, (_, c) => columna(c));
    nube = trasto('nube'); nube.scale.setScalar(1.5); nube.position.set(0, 0.6, -l.R / 2 - 0.35); g.add(nube);
  }
  function sombrea(quienes, dt) {
    const f = Math.min(1, dt * 7), cuales = [...quienes], centro = cuales.length ? cuales.reduce((s, c) => s + c, 0) / cuales.length + 0.5 - l.C / 2 : l.C;   // sin sombra, la nube se aparta
    sombras.forEach((m, c) => { m.material.opacity += ((quienes.has(c) ? 0.42 : 0) - m.material.opacity) * f; });
    nube.position.x += (centro + Math.sin(performance.now() / 700) * 0.08 - nube.position.x) * f;
  }
  function engorda(grande, dt) {
    const u = calabaza.userData, antes = u.k;
    u.k += ((grande ? 1 : 0) - u.k) * Math.min(1, dt * 6);
    const gordo = 1 + u.k * 1.05 + Math.sin(Math.min(1, Math.abs(u.k - antes) * 40) * 3) * 0.06;
    calabaza.scale.setScalar(gordo); calabaza.position.x = u.x + u.k * 0.5; calabaza.position.z = u.z + u.k * 0.5;
  }
  // la zanahoria sale disparada, da vueltas y desaparece
  function salta(dt) {
    for (const s of saltan) {
      s.t += dt;
      const k = SQ.entre(s.t / 0.8, 0, 1);
      s.m.visible = s.t > 0;
      s.m.position.set(s.x + s.lado * k * 1.3, 0.3 + Math.sin(k * Math.PI) * 3.2, s.z - k * 0.8); s.m.rotation.y = k * 9 * s.lado; s.m.scale.setScalar(Math.max(0.001, k < 0.7 ? 0.7 + k * 0.6 : (1 - k) * 3.7));
      if (s.t > 0 && s.brote) { s.brote.visible = false; s.brote = null; s.alSalir(); }
    }
    for (const s of saltan.filter(q => q.t >= 0.8)) taller.sc.remove(s.m);
    saltan = saltan.filter(q => q.t < 0.8);
  }
  return {
    monta, limpia,
    vivo({ sombra, grande }, dt = 1) {
      if (sombra && nube) sombrea(sombra, dt);
      if (calabaza) engorda(grande, dt);
      salta(dt);
      for (const s of setas) { s.bota = Math.max(0, s.bota - dt * 1.8); const q = Math.sin(s.bota * 22) * 0.35 * s.bota; s.m.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5); }
    },
    saca([r, c], retraso, alSalir) {
      const b = brotes.find(q => q.q === r + ',' + c);
      if (!b) return;
      const m = trasto('zana');
      taller.sc.add(m); m.visible = false;
      saltan.push({ m, brote: b.m, alSalir, t: -retraso, x: g.position.x + c + 0.5 - l.C / 2, z: g.position.z + r + 0.5 - l.R / 2, lado: c % 2 ? 1 : -1 });
    },
    botaSeta(celdas) { for (const s of setas) if (celdas.some(q => String(q) === s.q)) s.bota = 1; },
  };
};
