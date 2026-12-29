// Fans Of Tapas · adaptador · DIBUJOS: chorizo y morcilla, enteros y atados con cuerda.
'use strict';
FT.dibujos.chorizo = ({ PI, V3, mat, manchas, plano, Gr, con, curva, pon }) => {
  const piel = mat(g => manchas(g, '#a8261c', 260, ['#8c1a12', '#c4442c', '#e9b9a0'], 3, 8), 0.35), carne = mat(g => manchas(g, '#b8301f', 150, ['#f7e3d3', '#8c1a12', '#f1cdb8', '#d4502f'], 8, 26), 0.55), cuerda = plano('#b9975a', 0.9);
  const eje = Array.from({ length: 9 }, (_, i) => { const a = -0.75 + i * 0.1875; return [Math.sin(a) * 1.55, Math.cos(a) * 1.55 - 1.45, 0]; });
  // el cuerpo de una pieza, con las puntas redondas: así el corte no enseña costuras
  const largo = curva(...eje), G = Gr(con(new THREE.TubeGeometry(largo, 40, 0.42, 28, false), piel, carne));
  for (const [i, j] of [[0, 1], [8, 7]]) {
    const punta = new V3(...eje[i]), v = punta.clone().sub(new V3(...eje[j])).normalize();
    G.add(pon(con(new THREE.SphereGeometry(0.42, 28, 18), piel, carne), ...eje[i]));
    const atado = Gr(pon(con(new THREE.TorusGeometry(0.17, 0.05, 8, 20), cuerda), 0, 0, 0, 0, PI / 2), pon(con(new THREE.ConeGeometry(0.16, 0.28, 14), piel), 0.17, 0, 0, 0, 0, -PI / 2), pon(con(new THREE.TorusGeometry(0.17, 0.028, 8, 20), cuerda), 0.42));
    G.add(pon(atado, ...punta.addScaledVector(v, 0.42).toArray(), 0, 0, Math.atan2(v.y, v.x)));
  }
  return { c: '#c8391f', G, mide: 2.7 };
};
FT.dibujos.morcilla = ({ PI, r, mat, manchas, Gr, con, curva, pon, torno }) => {
  const piel = mat(g => { manchas(g, '#2b1512', 90, ['#3d201a', '#1c0d0b'], 12, 34, 0.55); manchas(g, null, 60, ['#6b4438', '#8a6a58'], 3, 7, 0.35); }, 0.28);
  const arroz = mat(g => {
    manchas(g, '#3a1a16', 60, ['#4c241d', '#2a110e'], 12, 30, 0.6);
    for (let i = 0; i < 95; i++) { g.fillStyle = ['#f3ead2', '#e6d8b6', '#fbf5e4'][i % 3]; g.strokeStyle = '#1c0d0b'; g.lineWidth = 2; g.beginPath(); g.ellipse(r() * 512, r() * 512, 15 + r() * 5, 6 + r() * 2, r() * 3.1, 0, 7); g.fill(); g.stroke(); }
    manchas(g, null, 22, ['#7c3a26', '#b98a6a'], 6, 8, 0.8);
  }, 0.45);
  const cuerda = mat(g => { g.fillStyle = '#d8bd84'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#a5844a'; g.lineWidth = 14; for (let k = -512; k < 1024; k += 40) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 150, 512); g.stroke(); } }, 0.9);
  const aro = (x, R, grueso) => pon(con(new THREE.TorusGeometry(R, grueso, 10, 36), cuerda), x, 0, 0, 0, PI / 2);
  const perfil = Array.from({ length: 41 }, (_, i) => { const t = -1 + i / 20; return [Math.max(0.0001, Math.sqrt(1 - Math.abs(t) ** 7) * 0.52 * (1 + 0.04 * Math.sin(t * 9))), t * 1.5]; });
  const G = Gr(...[-0.75, 0, 0.75].map(x => aro(x, 0.535, 0.03)), pon(torno(perfil, piel, arroz, 48), 0, 0, 0, 0, 0, -PI / 2));   // las cuerdas antes: el arroz del corte va por delante
  for (const l of [1, -1]) {
    const cabo = curva(...[[1.55, 0.1, 0], [1.8, 0.3, 0.05], [2.02, 0.18, 0.1], [1.9, -0.02, 0.1]].map(([x, y, z]) => [x * l, y, z]));
    G.add(pon(con(new THREE.ConeGeometry(0.19, 0.34, 18), piel), l * 1.62, 0, 0, 0, 0, (l * PI) / 2), aro(l * 1.53, 0.13, 0.05), con(new THREE.TubeGeometry(cabo, 24, 0.035, 8, false), cuerda));
  }
  return { c: '#7a3030', G, mide: 2.8 };
};
