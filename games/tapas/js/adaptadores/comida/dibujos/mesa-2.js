// Fans Of Tapas · adaptador · DIBUJOS DE LA MESA (2): el servilletero del bar, la tortilla en su plato y las castañuelas de madera con borlas.
'use strict';
FT.dibujosMesa.servilletero = ({ PI, mat, r, Gr, con, lamina, pon, moldea }) => {
  const letras = (g, color, ...lineas) => { g.fillStyle = color; g.textAlign = 'center'; for (const [texto, y, tam, peso = 600] of lineas) { g.font = `${peso} ${tam}px "Oleo Script"`; g.fillText(tr(texto), 256, y, 430); } };
  const papel = mat(g => {
    g.fillStyle = '#fdfdfa'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#1f5fa8'; g.lineWidth = 5;
    for (let i = 13; i < 512; i += 26) { g.beginPath(); g.arc(i, 16, 13, 0, PI); g.stroke(); g.beginPath(); g.arc(i, 496, 13, PI, 0); g.stroke(); }
    letras(g, '#1f5fa8', ['Gracias', 215, 62], ['por su visita', 290, 62], ['Bar El Boquerón', 360, 34, 500]);
  }, 0.8), hojas = mat(g => { g.fillStyle = '#fdfcf7'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 30; i++) { g.fillStyle = i % 2 ? '#cfd3d3' : '#ecece8'; g.fillRect(i * 17.2, 0, 5, 512); } }, 0.85);
  const metal = mat(g => {
    const q = g.createLinearGradient(0, 0, 512, 0); [['#8d979c', 0], ['#eef3f4', 0.16], ['#b4bec2', 0.34], ['#fbfdfd', 0.52], ['#a3adb2', 0.74], ['#dfe6e8', 0.9], ['#8c969b', 1]].forEach(([c, a]) => q.addColorStop(a, c));
    g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 260; i++) g.fillRect(0, r() * 512, 512, 1);
  }, 0.22);
  const placa = mat(g => {
    const q = g.createLinearGradient(0, 0, 512, 512); q.addColorStop(0, '#c22a22'); q.addColorStop(1, '#a01c18'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#ffe2a0'; g.lineWidth = 12; g.strokeRect(20, 34, 472, 444);
    letras(g, '#fff6df', ['Bar', 190, 104], ['El Boquerón', 300, 92], ['Gracias', 400, 58, 500]);
  }, 0.35);
  papel.side = placa.side = 2;
  const caja = (w, h, p, m, ...sitio) => pon(con(new THREE.BoxGeometry(w, h, p), m), ...sitio), G = Gr(caja(1.7, 1.35, 0.62, hojas, 0, 0.02), caja(2.1, 0.12, 1, metal, 0, -0.8), caja(0.06, 0.7, 0.7, metal, 0.93, -0.42), caja(0.06, 0.7, 0.7, metal, -0.93, -0.42));
  for (const l of [1, -1]) G.add(caja(1.9, 1.25, 0.06, metal, 0, -0.14, l * 0.36), pon(lamina(con(new THREE.PlaneGeometry(1.35, 0.92), placa)), 0, -0.14, l * 0.394, 0, l < 0 ? PI : 0));
  // la que asoma, lista para tirar de ella
  const suelta = moldea(new THREE.PlaneGeometry(1.45, 1.15, 18, 18), p => { p.z = 0.04 + 0.033 * Math.sin(p.x * 5 + p.y * 3 + 1) + 0.065 * Math.abs(p.x * p.y) ** 1.5 + 0.28 * (p.y + 0.575) ** 2; });
  return G.add(pon(lamina(con(suelta, papel)), 0.03, 1, 0.02, 0, 0, -0.07));
};
FT.dibujosMesa.tortilla = ({ PI, r, mat, manchas, plano, Gr, con, lamina, pon, torno, moldea }) => {
  const tostada = mat(g => { manchas(g, '#e2a02c', 120, ['#b9661a', '#f0bd4a', '#a4560f', '#eeb03a'], 14, 34, 0.75); manchas(g, null, 60, ['#7d3d0c'], 6, 18, 0.55); }, 0.45), canto = mat(g => manchas(g, '#efc04a', 160, ['#d9992c', '#f6d679', '#c9801f'], 8, 20, 0.7), 0.5);
  const patata = mat(g => {
    g.fillStyle = '#ecb42c'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#cf9620'; g.lineWidth = 4;
    for (let i = 0; i < 120; i++) { g.fillStyle = ['#f8dc85', '#f1ca50', '#fbe8a6'][i % 3]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 18 + r() * 16, (8 + r() * 5) * 4.76, (r() - 0.5) * 0.25, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#b8691a'; g.fillRect(0, 0, 512, 34); g.fillRect(0, 478, 512, 34);
  }, 0.6), lado = patata.clone(), loza = plano('#fbf7ec', 0.2), azul = plano('#1f5fa8', 0.3), palo = plano('#e8cf9c', 0.6);
  const bandera = mat(g => { g.fillStyle = '#c4161c'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#ffc400'; g.fillRect(0, 128, 512, 256); }, 0.6);
  lado.side = canto.side = bandera.side = 2;
  // un sector de tortilla: el cuerpo tostado, el canto y los dos lados cortados, con su patata
  function sector(R, h, desde, ancho) {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, R - 0.05, desde, desde + ancho, false); s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: h - 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 40 }).rotateX(-PI / 2).translate(0, -h / 2 + 0.05, 0), uv = g.attributes.uv, p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.4 + 0.5, p.getZ(i) / 2.4 + 0.5);
    const G = Gr(con(g, tostada, patata), lamina(con(new THREE.CylinderGeometry(R + 0.004, R + 0.004, h - 0.12, 48, 1, true, desde + PI / 2, ancho), canto)));
    [desde, desde + ancho].forEach((a, l) => { const cara = pon(lamina(con(new THREE.PlaneGeometry(R - 0.02, h - 0.03), lado)), (Math.cos(a) * R) / 2, 0, (-Math.sin(a) * R) / 2, 0, a); cara.translateZ(l ? -0.056 : 0.056); G.add(cara); });
    return G;
  }
  const R = 1.7, aro = (k, grueso, y) => { const o = pon(con(new THREE.TorusGeometry(R * k, grueso, 6, 64), azul), 0, y, 0, PI / 2); o.scale.z = 0.5; return o; };
  const plato = Gr(torno([[0, -0.1], [R * 0.62, -0.1], [R * 0.72, -0.06], [R, 0.06], [R + 0.02, 0.1], [R - 0.02, 0.1], [R * 0.7, 0], [0, -0.02]], loza, loza), aro(0.9, 0.028, 0.075), aro(0.76, 0.014, 0.03));
  const tela = moldea(new THREE.PlaneGeometry(0.66, 0.42, 14, 1), p => { p.z = 0.05 * Math.sin(p.x * 9); }), palillo = Gr(pon(con(new THREE.CylinderGeometry(0.022, 0.022, 1.2, 8), palo), 0, 0.55), pon(lamina(con(tela, bandera)), 0.34, 0.92));
  return Gr(plato, pon(sector(1.18, 0.62, -0.75, 2 * PI - 0.95), -0.12, 0.3, -0.1), pon(sector(1.1, 0.62, -1.62, 0.8), 0.16, 0.3, 0.52), pon(palillo, -0.5, 0.5, 0.1, -0.85, 0, 0.12));
};
// La castañuela: dos conchas unidas por el cordón. `borlas` cuelgan solo en las de la mesa; `v` son las dos conchas, para que el pez las toque (abren por arriba)
FT.dibujosMesa.creaCastanuela = ({ PI, V3, r, mat, plano, Gr, con, lamina, pon, curva, moldea }) => {
  const veta = mat(g => {
    g.fillStyle = '#6e3517'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 70; i++) { const x = i * 7.5; g.strokeStyle = i % 2 ? '#4a200c' : '#96542a'; g.globalAlpha = 0.25 + r() * 0.4; g.lineWidth = 2 + r() * 7; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 30 * r(), 170, x - 30 * r(), 340, x + 14, 512); g.stroke(); }
  }, 0.28), anillos = mat(g => { g.fillStyle = '#a9663a'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#74401f'; for (let i = 1; i < 22; i++) { g.globalAlpha = 0.35 + r() * 0.45; g.lineWidth = 4 + r() * 7; g.beginPath(); g.ellipse(170, 600, i * 32, i * 30, 0, 0, 7); g.stroke(); } }, 0.6);
  const hueco = mat(g => { const q = g.createRadialGradient(256, 256, 20, 256, 256, 256); [[0, '#2a1208'], [0.75, '#4a2310'], [0.93, '#7b4420'], [1, '#a9663a']].forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(0, 0, 512, 512); }, 0.4);
  const cordon = mat(g => { g.fillStyle = '#c81e1e'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#e8584a'; g.lineWidth = 60; for (let i = -6; i < 10; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128 + 200, 512); g.stroke(); } }, 0.65), oro = plano('#e2ab2e', 0.25);
  hueco.side = 2; cordon.map.repeat.set(16, 1);
  // de perfil, media lenteja; vista de frente, redonda y con dos orejas arriba, por donde pasa el cordón
  const perfil = new THREE.CatmullRomCurve3([[0, 0.5], [0.35, 0.47], [0.68, 0.37], [0.9, 0.2], [1, 0.03], [0.985, 0], [0.5, 0], [0, 0]].map(([x, y]) => new V3(x, y, 0)), false, 'catmullrom', 0.25).getPoints(36).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)).reverse();
  const forma = moldea(new THREE.LatheGeometry(perfil, 48).rotateX(PI / 2), p => { const a = Math.atan2(p.x, p.y), oreja = s => Math.exp(-(((a + s) / 0.2) ** 2)), k = 1 + (0.17 * (oreja(-0.42) + oreja(0.42)) - 0.03 * Math.exp(-((a / 0.16) ** 2))) * Math.hypot(p.x, p.y) ** 3; p.x *= k; p.y *= k; });
  const uv = forma.attributes.uv, sitio = forma.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, sitio.getX(i) / 2.5 + 0.5, sitio.getY(i) / 2.5 + 0.5);
  const concha = () => Gr(con(forma, veta, anillos), pon(lamina(con(new THREE.CircleGeometry(0.86, 40).rotateY(PI), hueco)), 0, 0, -0.012)), tubo = (R, ...puntos) => con(new THREE.TubeGeometry(curva(...puntos), 28, R, 8), cordon);
  function borla(x, y, z) {
    const G = Gr(con(new THREE.SphereGeometry(0.12, 14, 10), cordon), pon(con(new THREE.CylinderGeometry(0.08, 0.17, 0.46, 16), cordon), 0, -0.3), pon(con(new THREE.TorusGeometry(0.1, 0.025, 6, 16), oro), 0, -0.12, 0, PI / 2));
    G.scale.setScalar(1.35);
    return pon(G, x, y, z);
  }
  return (borlas, abierta = 0.32) => {
    const G = Gr();
    G.v = [1, -1].map(l => {
      const h = Gr(pon(concha(), 0, -1.05, 0, 0, l < 0 ? PI : 0)); h.l = l;
      G.add(pon(h, 0, 1.05, l * 0.03, -l * abierta));
      return h;
    });
    for (const x of [-0.42, 0.42]) G.add(tubo(0.05, [x, 0.98, 0.36], [x, 1.12, 0.22], [x, 1.17, 0], [x, 1.12, -0.22], [x, 0.98, -0.36]));
    G.add(tubo(0.05, [-0.42, 1.16, 0], [-0.36, 1.5, 0.02], [0, 1.68, 0], [0.36, 1.5, -0.02], [0.42, 1.16, 0]));
    if (borlas) G.add(tubo(0.045, [0, 1.68, 0], [0.35, 1.82, 0.2], [0.75, 1.55, 0.35], [0.88, 1.1, 0.4]), tubo(0.045, [0, 1.68, 0], [-0.3, 1.9, 0.2], [-0.75, 1.75, 0.3], [-0.95, 1.4, 0.35]), borla(0.88, 1.05, 0.4), borla(-0.95, 1.35, 0.35));
    return G;
  };
};
