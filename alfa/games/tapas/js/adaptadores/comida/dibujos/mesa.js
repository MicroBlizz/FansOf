// Fans Of Tapas · adaptador · DIBUJOS DE LA MESA (1): el cuenco de aceitunas con palillos, la gilda y los huevos rotos con patatas. Cada uno recibe el
// obrador y devuelve su grupo, de pie (la mesa abajo).
'use strict';
FT.dibujosMesa = {};
FT.dibujosMesa.cuenco = ({ PI, V3, r, mat, manchas, Gr, con, pon, torno, aceitunas }) => {
  // barro vidriado, con sus chorreones
  const vidriado = mat(g => {
    manchas(g, '#b5602f', 120, ['#c26d38', '#9c4d22'], 8, 26, 0.4); g.fillStyle = '#5f2a10'; g.fillRect(0, 250, 512, 262);
    for (let i = 0; i < 16; i++) { const x = i * 32 + 16, h = 30 + r() * 70; g.beginPath(); g.moveTo(x - 16, 255); g.quadraticCurveTo(x - 6, 250 - h * 0.4, x - 5, 250 - h); g.arc(x, 250 - h, 5, PI, 0); g.quadraticCurveTo(x + 6, 250 - h * 0.4, x + 16, 255); g.fill(); }
    g.fillStyle = 'rgba(255,200,150,.35)'; g.fillRect(0, 300, 512, 10);
  }, 0.28);
  const barro = mat(g => manchas(g, '#c4754a', 200, ['#d38a5e', '#a85d35'], 2, 7, 0.5), 0.85), alino = mat(g => manchas(g, '#7d7426', 60, ['#8f8632', '#665d1a'], 14, 40, 0.5), 0.15);
  // macizo por dentro (barro y, encima, el aliño): así el corte se ve lleno y las aceitunas se pintan por delante
  const G = Gr(torno([[0, -0.62], [0.72, -0.62], [1.05, -0.3], [1.2, 0.12], [1.24, 0.34], [1.2, 0.4], [1.13, 0.36], [1.09, 0.12], [0, 0.1]], vidriado, barro), torno([[0, -0.48], [0.64, -0.48], [0.94, -0.22], [1.08, 0.12], [0, 0.13]], alino, alino, 40));
  const sitios = [], CABEN = 24, INTENTOS = 9000;
  for (let i = 0; i < INTENTOS && sitios.length < CABEN; i++) {
    const y = 0.02 + (i / INTENTOS) ** 0.8 * 0.7, R = (y < 0.35 ? 0.86 : 0.86 - (y - 0.35) * 1.5) * Math.sqrt(r()), a = r() * 7, p = new V3(Math.cos(a) * R, y, Math.sin(a) * R);
    if (sitios.every(q => q.distanceTo(p) > 0.47)) sitios.push(p);
  }
  sitios.forEach((p, i) => { const o = i % 3 === 2 ? aceitunas.negra() : aceitunas.rellena(); o.scale.setScalar(0.37); G.add(pon(o, p.x, p.y, p.z, r() * 3, r() * 6, r() * 3)); });
  for (const [x, z, a, b] of [[-0.3, 0.1, 0.25, 0.35], [0.45, -0.05, 0.2, -0.55]]) {
    const palillo = con(new THREE.CylinderGeometry(0.026, 0.02, 1.35, 8), aceitunas.madera), bolita = pon(con(new THREE.SphereGeometry(0.075, 14, 10), aceitunas.roja), 0, 0.7);
    G.add(pon(Gr(palillo, bolita), x, 0.95, z, a, 0, b));
  }
  return G;
};
FT.dibujosMesa.gilda = ({ PI, V3, r, mat, manchas, plano, Gr, con, pon, torno, moldea, aceitunas }) => {
  const verde = mat(g => { manchas(g, '#a9b93a', 60, ['#bccb52', '#8fa22a'], 14, 40, 0.4); g.fillStyle = 'rgba(235,240,160,.35)'; for (let i = 0; i < 6; i++) g.fillRect(i * 86, 0, 14, 512); }, 0.22), rabillo = plano('#6e8424', 0.5);
  const dentro = mat(g => {
    g.fillStyle = '#a9b93a'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#e2e9a4'; g.fillRect(40, 150, 432, 212); g.fillStyle = '#c5d07a'; g.fillRect(60, 190, 392, 132);
    for (let i = 0; i < 22; i++) { g.fillStyle = '#f6efc8'; g.beginPath(); g.ellipse(80 + i * 17, 256 + (i % 2 ? 34 : -34) + r() * 10, 10, 7, r() * 3, 0, 7); g.fill(); }
  }, 0.4);
  const anchoa = mat(g => {
    manchas(g, '#7c3a26', 90, ['#94503a', '#5f2819'], 8, 34, 0.45); g.strokeStyle = 'rgba(225,160,130,.3)'; g.lineWidth = 2;
    for (let i = 0; i < 60; i++) { const y = r() * 512, x = r() * 400; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 110, y + r() * 10); g.stroke(); }
  }, 0.16), carne = mat(g => manchas(g, '#a45a42', 50, ['#bb7259', '#8a4531'], 8, 30, 0.5), 0.4);
  function piparra(L, R) {
    const COMBA = 0.14, perfil = Array.from({ length: 19 }, (_, i) => { const t = i / 18; return [i % 18 ? R * Math.sin(PI * Math.min(1, t * 0.93 + 0.05)) ** 0.6 * (0.55 + 0.55 * t) : 0, (t - 0.5) * L]; });
    const o = torno(perfil, verde, dentro, 20);
    moldea(o.geometry, p => { p.z += COMBA * ((p.y / L) * 2) ** 2; });
    return Gr(o, pon(con(new THREE.CylinderGeometry(0.022, 0.032, 0.2, 8), rabillo), 0, L / 2 + 0.05, COMBA * 1.15, 0.4));
  }
  // el filete doblado en eses, ensartado
  const eses = [];
  for (let i = 0; i <= 4; i++) { const x = -0.72 + i * 0.15; eses.push(new V3(x - 0.03, i % 2 ? -0.46 : 0.46, 0)); if (i < 4) eses.push(new V3(x + 0.075, 0, 0)); }
  const filete = moldea(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(eses), 80, 0.062, 10), p => { p.z *= 3.3 + 0.5 * Math.sin(p.y * 9 + p.x * 5); });
  const oliva = (x, giro) => { const o = aceitunas.rellena(); o.scale.setScalar(0.62); return pon(o, x, 0, 0, 0, giro); };
  return Gr(pon(con(new THREE.CylinderGeometry(0.035, 0.028, 3.9, 10), aceitunas.madera), 0, 0, 0, 0, 0, PI / 2), pon(con(new THREE.SphereGeometry(0.11, 16, 12), aceitunas.roja), 1.95), oliva(-1.25, 0.5), con(filete, anchoa, carne),
    pon(piparra(1.35, 0.13), 0.2, 0, 0.03, 0, 0, 0.12), pon(piparra(1.2, 0.12), 0.45, 0.02, -0.02, 0, 0.5, -0.1), pon(piparra(1.3, 0.12), 0.68, -0.03, 0.02, 0, -0.4, 0.08), oliva(1.3, 0.3));
};
FT.dibujosMesa.huevosRotos = o => {
  const { r, mat, manchas, Gr, con, lamina, pon, torno, curva, moldea } = o, { clara, yema } = FT.claraYYema(o), PATATAS = 46;
  const loza = mat(g => { g.fillStyle = '#a9502a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(140,60,28,.4)' : 'rgba(214,128,84,.35)'; g.fillRect(0, r() * 512, 512, 2 + r() * 7); } }, 0.35);
  const frita = mat(g => manchas(g, '#eea91c', 70, ['#f9c53c', '#cf7f12', '#b96a0c'], 6, 26, 0.45), 0.5), patata = mat(g => manchas(g, '#f7d568', 50, ['#fce48c', '#e9bb45'], 6, 20, 0.5), 0.7);
  const G = Gr(torno([[0, -0.42], [0.95, -0.42], [1.25, -0.2], [1.5, 0.06], [1.58, 0.08], [1.55, 0], [0, -0.1]], loza, loza));
  for (let i = 0; i < PATATAS; i++) { const a = r() * 7, d = Math.sqrt(r()) * 1.15; G.add(pon(con(new THREE.BoxGeometry(0.2, 0.2, 0.8 + r() * 0.35), frita, patata), Math.cos(a) * d, 0.1 + (1.25 - d) * 0.38 * r(), Math.sin(a) * d, (r() - 0.5) * 0.55, r() * 6)); }
  // cada clara es una sábana ondulada que cae por encima de las patatas
  const sabana = (R, f) => moldea(new THREE.SphereGeometry(1, 48, 14), p => {
    const a = Math.atan2(p.z, p.x), k = R * (1 + 0.1 * Math.sin(a * 3 + f) + 0.06 * Math.sin(a * 5) + 0.03 * Math.sin(a * 11)), d = Math.hypot(p.x, p.z);
    p.set(p.x * k, p.y * 0.09 - 0.2 * d * d + (d > 0.8 ? 0.05 * Math.sin(a * 7 + f) : 0), p.z * k);
  });
  for (const [x, y, z, R, f, giro] of [[-0.42, 0.62, 0.12, 0.68, 0, 0.12], [0.5, 0.56, -0.2, 0.62, 2, -0.12]]) {
    const bola = pon(con(new THREE.SphereGeometry(0.26, 24, 16), yema), x + 0.03, y + 0.08, z); bola.scale.y = 0.68;
    G.add(pon(con(sabana(R, f), clara), x, y, z, giro, 0, -giro), bola);
  }
  G.add(con(new THREE.TubeGeometry(curva([-0.38, 0.7, 0.3], [-0.32, 0.56, 0.62], [-0.28, 0.36, 0.92], [-0.3, 0.2, 1.12]), 20, 0.085, 10), yema), pon(con(new THREE.SphereGeometry(0.13, 16, 12), yema), -0.3, 0.19, 1.13));
  const jamon = mat(g => { manchas(g, '#a3222a', 40, ['#b8343a', '#821820'], 14, 40, 0.4); g.strokeStyle = 'rgba(255,214,196,.8)'; g.lineWidth = 5; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, i * 60); g.bezierCurveTo(170, i * 60 + 40, 340, i * 60 - 30, 512, i * 60 + 15); g.stroke(); } }, 0.3);
  jamon.side = 2;
  for (const [x, y, z, a] of [[0.15, 0.62, 0.62, 0.3], [-0.05, 0.72, -0.55, 1.4], [1, 0.3, 0.35, 2.2]]) G.add(pon(lamina(con(moldea(new THREE.PlaneGeometry(0.75, 0.36, 20, 6), p => { p.z = 0.09 * Math.sin(p.x * 11); }), jamon)), x, y, z, -1.15, 0, a));
  return G;
};
