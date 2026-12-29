// Fans Of Tapas · adaptador · DIBUJOS: pan de barra, croqueta rebozada, churro con chocolate y empanadilla trenzada.
'use strict';
FT.dibujos.pan = ({ mat, manchas, Gr, con, barre, puntas, curva, pon }) => {
  const corteza = mat(g => manchas(g, '#c67a2c', 120, ['#a85f1c', '#d8933e', '#b56a22'], 10, 26), 0.75), miga = mat(g => manchas(g, '#f7e6bd', 170, ['#e6cc92', '#fbf0d2', '#dcc084'], 4, 13), 0.9);
  const barra = con(barre(curva([-1.72, 0, 0], [0, 0.001, 0], [1.72, 0, 0]), 0.55, { tramos: 60, radio: puntas(5) }), corteza, miga);
  const tajos = [-0.8, 0, 0.8].map(x => { const k = pon(con(new THREE.SphereGeometry(0.13, 20, 12), miga), x, 0, 0.49, 0, 0, -0.85); k.scale.set(1.2, 4, 0.8); return k; });
  return { c: '#f0d9a8', G: Gr(barra, ...tajos), mide: 2.7 };
};
FT.dibujos.croqueta = ({ mat, manchas, Gr, con, moldea }) => {
  const rebozo = mat(g => manchas(g, '#c9781f', 1500, ['#8f4f10', '#e8a63e', '#a9621a', '#f2c466'], 4, 7), 0.95), bechamel = mat(g => manchas(g, '#fbefd2', 90, ['#c4503c', '#d9705a', '#f3e0b4'], 8, 16), 0.7);
  const cuerpo = moldea(new THREE.SphereGeometry(0.45, 56, 36), p => {
    const k = 1 + 0.035 * Math.sin(p.x * 31 + p.y * 17) * Math.sin(p.z * 29 + p.y * 23), estira = Math.sign(p.x) * Math.min(Math.abs(p.x) * 3, 1) * 0.42;
    p.multiplyScalar(k); p.x += estira;
  });
  return { c: '#f7e2b0', G: Gr(con(cuerpo, rebozo, bechamel)), mide: 2 };
};
FT.dibujos.churro = ({ PI, r, mat, manchas, Gr, con, barre, curva, pon }) => {
  // la estrella de la masa, vista por dentro, y sus burbujas
  const masa = (g, R, onda, burbujas, radio) => {
    g.fillStyle = '#f4dda2'; g.beginPath();
    for (let i = 0; i <= 80; i++) { const a = (i / 80) * 2 * PI, k = R + onda * Math.cos(a * 8); g.lineTo(256 + Math.cos(a) * k, 256 + Math.sin(a) * k); }
    g.fill();
    for (let i = 0; i < burbujas; i++) { const a = r() * 7, k = Math.sqrt(r()) * radio; g.fillStyle = i % 2 ? '#dcb868' : '#cfa653'; g.beginPath(); g.ellipse(256 + Math.cos(a) * k, 256 + Math.sin(a) * k, 5 + r() * 14, 4 + r() * 9, r() * 3, 0, 7); g.fill(); }
  };
  const frito = mat(g => {
    manchas(g, '#c07a2a', 120, ['#d89a42', '#a5611c', '#b86f24'], 10, 26, 0.5);
    for (let i = 0; i < 520; i++) { g.fillStyle = i % 4 ? 'rgba(255,252,244,.95)' : 'rgba(255,240,205,.8)'; const q = 2 + r() * 3.2; g.fillRect(r() * 512, r() * 512, q, q); }   // el azúcar
  }, 0.6);
  const porDentro = mat(g => { g.fillStyle = '#b8722a'; g.fillRect(0, 0, 512, 512); masa(g, 182, 28, 46, 150); }, 0.8);
  const choco = mat(g => manchas(g, '#4a2412', 50, ['#5d3019', '#391a0c'], 16, 40, 0.5), 0.14);
  const conChoco = mat(g => { g.fillStyle = '#4a2412'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#b8722a'; g.beginPath(); g.arc(256, 256, 196, 0, 7); g.fill(); masa(g, 160, 22, 30, 130); }, 0.6);
  const eje = curva([-1.6, -0.12, 0], [-0.8, 0.05, 0], [0, 0.12, 0], [0.8, 0.05, 0], [1.6, -0.12, 0]), chata = n => t => Math.sqrt(Math.max(0.0004, 1 - Math.abs(t * 2 - 1) ** n));
  const G = Gr(con(barre(eje, 0.3, { estrella: 0.17, radio: chata(24), gira: 1.2, tramos: 80 }), frito, porDentro));
  G.add(con(barre(eje, 0.335, { de: 0.5, estrella: 0.17, gira: 1.2, tramos: 60, radio: t => chata(30)(t) * (t < 0.53 ? 0.86 + (0.14 * (t - 0.5)) / 0.03 : 1) }), choco, conChoco));
  for (const [x, h] of [[0.35, 0.2], [0.75, 0.32], [1.15, 0.22]]) { const gota = pon(con(new THREE.SphereGeometry(0.1, 20, 16), choco), x, -0.2 - h * 0.3, 0.06); gota.scale.set(0.8, 1.6 + h * 2, 0.8); G.add(gota); }
  return { c: '#6b3a1c', G, mide: 2.8 };
};
FT.dibujos.empanadilla = ({ PI, r, mat, manchas, Gr, con, moldea, pon }) => {
  const dorada = base => mat(g => {
    manchas(g, base, 110, ['#e8b35c', '#c07a28', '#eec074'], 12, 34, 0.5);
    for (let i = 0; i < 46; i++) { const x = r() * 512, y = r() * 512, q = 5 + r() * 11; g.fillStyle = 'rgba(150,84,22,.55)'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = 'rgba(246,206,132,.7)'; g.beginPath(); g.arc(x - 1.5, y - 2, q * 0.72, 0, 7); g.fill(); }
  }, 0.4);
  const masa = mat(g => manchas(g, '#dcae62', 60, ['#e9c583', '#cf9a48'], 8, 20, 0.5), 0.75), piel = dorada('#d99640'), borde = dorada('#cf8630');
  const relleno = mat(g => {
    manchas(g, '#b9371a', 120, ['#d2502a', '#9c2812', '#de6a3a'], 10, 24, 0.7);
    for (let i = 0; i < 70; i++) { g.fillStyle = ['#e9c4a0', '#7fa03a', '#f3e3b8', '#d99a78'][i % 4]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 12, 5 + r() * 7, r() * 3, 0, 7); g.fill(); }
    g.fillStyle = '#f0d59a'; g.beginPath(); g.rect(0, 0, 512, 512); g.ellipse(256, 262, 156, 196, 0, 0, 2 * PI, true); g.fill('evenodd');
    g.strokeStyle = '#cf9242'; g.lineWidth = 9; g.beginPath(); g.ellipse(256, 262, 186, 228, 0, 0, 7); g.stroke();
  }, 0.7);
  const G = Gr(con(moldea(new THREE.SphereGeometry(1, 60, 40), p => p.set(p.x * 1.32, p.y > 0 ? p.y : p.y * 0.2, p.z * 0.46)), piel, relleno)), PLIEGUES = 25;
  for (let i = 0; i <= PLIEGUES; i++) { const a = (PI * i) / PLIEGUES, o = pon(con(new THREE.SphereGeometry(0.15, 16, 12), borde, masa), Math.cos(a) * 1.38, Math.sin(a) * 1.05, 0, 0, 0, a - PI / 2 + 0.75); o.scale.set(0.62, 1.45, 0.72); G.add(o); }
  return { c: '#d9694a', G, mide: 2.4 };
};
