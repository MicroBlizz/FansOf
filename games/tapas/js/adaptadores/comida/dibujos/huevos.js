// Fans Of Tapas · adaptador · DIBUJOS: los tres huevos: cocido a medio pelar, frito y relleno.
'use strict';
FT.dibujos.huevo = ({ r, mat, Gr, con, moldea }) => {
  const R = 0.75, forma = moldea(new THREE.SphereGeometry(R, 56, 40), p => { const y = p.y / R, k = y > 0 ? 1 - 0.2 * y * y : 1; p.set(p.x * k, y * R * (y > 0 ? 1.38 : 1.12), p.z * k); });
  const cascara = mat(g => {
    const borde = [250, 290, 235, 300, 262, 318, 240, 280, 228, 305, 255, 290, 250];
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 512, 512); g.save(); g.beginPath(); g.moveTo(0, 512); borde.forEach((v, i) => g.lineTo((i * 512) / 12, v)); g.lineTo(512, 512); g.closePath(); g.fillStyle = '#8f5a30'; g.fill();
    g.translate(0, 9); g.clip(); g.fillStyle = '#d39a66'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) { g.fillStyle = i % 3 ? 'rgba(140,84,44,.45)' : 'rgba(240,200,160,.5)'; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = '#8f5a30'; g.lineWidth = 2.5;
    for (let k = 0; k < 7; k++) { let x = 40 + k * 70, y = 300 + r() * 20; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 50; y += 22 + r() * 18; g.lineTo(x, y); } g.stroke(); }
    g.restore();
  }, 0.4);
  const cocido = mat(g => {
    const disco = (c, q) => { g.fillStyle = c; g.beginPath(); g.arc(256, 276, q, 0, 7); g.fill(); };
    g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, 512, 512); disco('#e0a21c', 118); disco('#f7bf32', 106); g.fillStyle = 'rgba(255,226,130,.55)';
    for (let i = 0; i < 50; i++) { const a = r() * 7, k = r() * 90; g.beginPath(); g.arc(256 + Math.cos(a) * k, 276 + Math.sin(a) * k, 4 + r() * 7, 0, 7); g.fill(); }
  }, 0.4);
  return { c: '#f6a91c', G: Gr(con(forma, cascara, cocido)), mide: 1.9 };
};
// la clara y la yema, que también llevan los huevos rotos de la mesa
FT.claraYYema = ({ mat, manchas }) => ({ clara: mat(g => manchas(g, '#fbf7ec', 50, ['#fffdf6', '#efe6cf'], 12, 30, 0.4), 0.3), yema: mat(g => manchas(g, '#f29a12', 24, ['#f8b32c', '#e98a08'], 20, 50, 0.4), 0.12) });
FT.dibujos['huevo frito'] = o => {
  const { r, mat, Gr, con, moldea, pon } = o, { clara, yema } = FT.claraYYema(o), onda = a => 1 + 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5);
  const forma = moldea(new THREE.SphereGeometry(1, 80, 20), p => { const a = Math.atan2(p.z, p.x), R = 1.35 * (onda(a) + 0.025 * Math.sin(a * 13)), lejos = Math.hypot(p.x, p.z); p.set(p.x * R, p.y * 0.12 + (lejos > 0.85 ? 0.05 * Math.sin(a * 9) : 0), p.z * R * 0.92); });
  const uv = forma.attributes.uv, sitio = forma.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, sitio.getX(i) / 3 + 0.5, sitio.getZ(i) / 3 + 0.5);
  // las puntillas: el borde tostado y sus burbujas
  const puntilla = mat(g => {
    g.fillStyle = '#fdfaf0'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { const a = r() * 7, d = 230 * onda(a) * (1 - 0.13 * r() * r()); g.fillStyle = ['rgba(196,120,34,.55)', 'rgba(150,78,16,.5)', 'rgba(230,170,70,.5)'][i % 3]; g.beginPath(); g.arc(256 + Math.cos(a) * d, 256 - Math.sin(a) * d * 0.92, 3 + r() * 8, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(220,205,170,.8)'; g.lineWidth = 3;
    for (let i = 0; i < 26; i++) { const a = r() * 7, d = 110 + r() * 70; g.beginPath(); g.arc(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 5 + r() * 9, 0, 7); g.stroke(); }
  }, 0.35);
  const y = pon(con(new THREE.SphereGeometry(0.5, 36, 24), yema), 0.05, 0.1, 0); y.scale.y = 0.62;
  return { c: '#f6a91c', G: Gr(con(forma, puntilla, clara), y), mide: 2.2, giro: [1.25, 0, 0] };
};
FT.dibujos['huevo relleno'] = o => {
  const { PI, r, mat, manchas, Gr, con, lamina, pon, aceitunas } = o, { clara } = FT.claraYYema(o);
  const crema = mat(g => { manchas(g, '#f0ae2e', 60, ['#f8c658', '#dc9418'], 10, 26, 0.5); g.fillStyle = 'rgba(176,40,16,.85)'; for (let i = 0; i < 120; i++) { g.beginPath(); g.arc(r() * 512, r() * 512, 1.5 + r() * 3, 0, 7); g.fill(); } }, 0.6);
  const media = con(new THREE.SphereGeometry(0.8, 48, 24, 0, 2 * PI, PI / 2, PI / 2), clara); media.scale.set(1.35, 0.85, 1);
  const cara = lamina(pon(con(new THREE.CircleGeometry(0.8, 48), clara), 0, 0, 0, -PI / 2)); cara.scale.set(1.35, 1, 1);
  const G = Gr(media, cara);
  for (const [R, y] of [[0.58, 0.06], [0.44, 0.21], [0.26, 0.36]]) { const c = pon(con(new THREE.SphereGeometry(R, 32, 16), crema), 0, y, 0); c.scale.set(1.25, 0.42, 1); G.add(c); }
  G.add(pon(con(new THREE.SphereGeometry(0.2, 24, 16), aceitunas.verde), 0.12, 0.52, 0), pon(con(new THREE.SphereGeometry(0.09, 18, 14), aceitunas.roja), 0.12, 0.66, 0.09));
  return { c: '#f0ae2e', G, mide: 2.1, giro: [0.75, 0.35, 0.05] };
};
