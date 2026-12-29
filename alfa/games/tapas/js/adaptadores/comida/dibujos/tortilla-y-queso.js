// Fans Of Tapas · adaptador · DIBUJOS: la tortilla de patatas entera y la cuña de queso manchego.
'use strict';
FT.dibujos.tortilla = ({ r, mat, manchas, Gr, con, torno, pon }) => {
  const tostada = mat(g => { manchas(g, '#e2a02c', 120, ['#b9661a', '#f0bd4a', '#a4560f', '#eeb03a'], 14, 34, 0.75); manchas(g, null, 60, ['#7d3d0c'], 6, 18, 0.55); }, 0.5);
  const canto = mat(g => manchas(g, '#efc04a', 160, ['#d9992c', '#f6d679', '#c9801f'], 8, 20, 0.7), 0.55);
  const patata = mat(g => {
    g.fillStyle = '#e9b52f'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 190; i++) { g.fillStyle = ['#f4d77c', '#efc850', '#f6df95'][i % 3]; g.strokeStyle = '#cf9620'; g.lineWidth = 3; g.beginPath(); g.ellipse(r() * 512, r() * 512, 24 + r() * 26, 9 + r() * 10, (r() - 0.5) * 0.7, 0, 7); g.fill(); g.stroke(); }
  }, 0.6);
  const A = 0.28, L = 1.1, perfil = [[0, -A], [L - 0.12, -A], [L - 0.03, -A + 0.05], [L, -A + 0.14], [L, A - 0.14], [L - 0.03, A - 0.05], [L - 0.12, A], [0, A]];
  return { c: '#f4cf58', G: Gr(torno(perfil, canto, patata, 56), pon(con(new THREE.CylinderGeometry(0.99, 0.99, 0.012, 56), tostada), 0, A + 0.003, 0)), mide: 2, giro: [0.95, 0, 0] };
};
FT.dibujos.queso = ({ PI, mat, manchas, Gr, con, lamina, pon }) => {
  const R = 1.8, ALTO = 0.6, ANCHO = 0.9, DESDE = PI / 2 - ANCHO / 2;
  const pasta = mat(g => { manchas(g, '#f0d58c', 60, ['#e3bf66', '#f7e4ac'], 5, 14, 0.8); manchas(g, null, 26, ['#c99a45'], 3, 6, 0.8); }, 0.6);
  // la corteza en zigzag del esparto y la flor de arriba
  const zigzag = mat(g => {
    g.fillStyle = '#4a2e18'; g.fillRect(0, 0, 512, 512); g.lineWidth = 9;
    for (let k = 0; k < 9; k++) { g.strokeStyle = k % 2 ? '#8a5c30' : '#2c190c'; g.beginPath(); for (let x = 0; x <= 512; x += 32) g.lineTo(x, 28 + k * 56 + ((x / 32) % 2 ? 20 : -20)); g.stroke(); }
  }, 0.55);
  const tapa = mat(g => {
    manchas(g, '#5a3a1e', 120, ['#6f4a28', '#472b14'], 10, 26, 0.6); g.strokeStyle = '#7d5630'; g.lineWidth = 6;
    for (let k = -512; k < 1024; k += 44) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 512, 512); g.moveTo(k + 512, 0); g.lineTo(k, 512); g.stroke(); }
  }, 0.6);
  zigzag.side = tapa.side = 2; zigzag.map.repeat.set(2, 1);
  const cuna = new THREE.Shape(); cuna.moveTo(0, 0); cuna.absarc(0, 0, R, DESDE, DESDE + ANCHO, false); cuna.lineTo(0, 0);
  const encaja = g => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.55 + 0.5, uv.getY(i) * 0.55 + 0.5); return g.rotateX(-PI / 2); };
  const G = Gr(pon(con(encaja(new THREE.ExtrudeGeometry(cuna, { depth: ALTO, bevelEnabled: false, curveSegments: 28 })), pasta), 0, -ALTO / 2, 0));
  for (const l of [1, -1]) G.add(pon(lamina(con(encaja(new THREE.ShapeGeometry(cuna, 28)), tapa)), 0, l * (ALTO / 2 + 0.012), 0));
  G.add(lamina(con(new THREE.CylinderGeometry(R + 0.014, R + 0.014, ALTO + 0.02, 40, 1, true, DESDE + PI / 2, ANCHO), zigzag)));
  return { c: '#f7e4a6', G, mide: 1.8, giro: [0.62, 0.55, 0.05] };
};
