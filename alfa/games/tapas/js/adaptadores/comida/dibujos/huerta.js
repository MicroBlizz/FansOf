// Fans Of Tapas · adaptador · DIBUJOS: pimiento de Padrón, las dos aceitunas (verde rellena y negra con hueso) y el champiñón.
'use strict';
FT.dibujos.pimiento = ({ PI, r, mat, manchas, Gr, con, curva, moldea, pon }) => {
  const piel = mat(g => {
    const q = g.createLinearGradient(0, 0, 512, 0);
    for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, i % 2 ? '#3d8a24' : '#5aab30');
    g.fillStyle = q; g.fillRect(0, 0, 512, 512); manchas(g, null, 50, ['#2a6a18'], 3, 8, 0.25);
  }, 0.22);
  const tallo = mat(g => manchas(g, '#4f7a2a', 60, ['#3e651f', '#6a9638'], 6, 16, 0.6), 0.6), disco = (g, c, R) => { g.fillStyle = c; g.beginPath(); g.arc(256, 256, R, 0, 7); g.fill(); };
  const dentro = mat(g => {
    g.fillStyle = '#4d9a2b'; g.fillRect(0, 0, 512, 512); disco(g, '#a9d27a', 181); disco(g, '#d9e8ae', 165); disco(g, '#bfdc8c', 60);
    for (let i = 0; i < 34; i++) { const a = r() * 7, k = Math.sqrt(r()) * 100; g.fillStyle = i % 2 ? '#f6e7ae' : '#e2c878'; g.strokeStyle = '#a98a3c'; g.lineWidth = 2; g.beginPath(); g.ellipse(256 + Math.cos(a) * k, 256 + Math.sin(a) * k, 13, 9, r() * 3, 0, 7); g.fill(); g.stroke(); }
  }, 0.55);
  const cuerpo = moldea(new THREE.SphereGeometry(1, 60, 44), p => {
    const { x } = p, t = (x + 1) / 2, a = Math.atan2(p.z, p.y), k = 0.52 * (1 - 0.42 * t * t) * (1 + 0.07 * Math.cos(a * 4 + x * 2.2) + 0.03 * Math.sin(x * 13 + a * 3)) * Math.hypot(p.y, p.z);
    p.set(x * 1.35, Math.cos(a) * k - 0.12 * x * x, Math.sin(a) * k);
  });
  const capucha = pon(con(new THREE.SphereGeometry(0.34, 24, 10, 0, 2 * PI, 0, 1), tallo), -1.02, -0.1, 0, 0, 0, PI / 2 + 0.1); capucha.scale.set(1.05, 0.9, 1.05);
  return { c: '#7cc04e', G: Gr(con(cuerpo, piel, dentro), capucha, con(new THREE.TubeGeometry(curva([-1.3, -0.13, 0], [-1.6, -0.05, 0], [-1.85, 0.2, 0]), 20, 0.08, 12, false), tallo)), mide: 2.6 };
};
// las aceitunas salen también en la mesa (escena/adornos): se pintan una vez
FT.creaAceitunas = ({ PI, r, mat, manchas, Gr, con, pon }) => {
  const verde = mat(g => { manchas(g, '#8a9a2e', 90, ['#9fb03c', '#76861f'], 10, 30, 0.35); manchas(g, null, 90, ['#5f6d18', '#c0cc62'], 2, 4, 0.6); }, 0.2);
  const roja = mat(g => manchas(g, '#c92a14', 30, ['#e24a26', '#a81d0c'], 14, 30, 0.5), 0.35), madera = mat(g => manchas(g, '#b98a4a', 60, ['#a3763a', '#cfa264'], 6, 14, 0.5), 0.7);
  const negra = mat(g => { manchas(g, '#2a1c26', 70, ['#3b2935', '#1a1018'], 14, 36, 0.5); manchas(g, null, 60, ['#6b5464'], 2, 3, 0.5); }, 0.18);
  // cortada: la piel, la carne con sus fibras y en medio el pimiento o el hueso
  const cortada = (piel, carne, centro, borde, R) => mat(g => {
    const disco = (c, q) => { g.fillStyle = c; g.beginPath(); g.arc(256, 256, q, 0, 7); g.fill(); };
    g.fillStyle = piel; g.fillRect(0, 0, 512, 512); disco(carne, 218); g.strokeStyle = 'rgba(255,255,230,.35)'; g.lineWidth = 3;
    for (let i = 0; i < 70; i++) { const a = r() * 7, k = R + 10 + r() * (200 - R); g.beginPath(); g.moveTo(256 + Math.cos(a) * k, 256 + Math.sin(a) * k); g.lineTo(256 + Math.cos(a) * (k + 16), 256 + Math.sin(a) * (k + 16)); g.stroke(); }
    disco(borde, R + 12); disco(centro, R);
  }, 0.45);
  const dentroVerde = cortada('#8a9a2e', '#c9cf74', '#cf3018', '#8f9a3a', 96), dentroNegra = cortada('#2a1c26', '#a98a78', '#6e4522', '#7d5a4c', 88);
  const bola = (m, dentro, largo, [a, b]) => { const o = con(new THREE.SphereGeometry(0.62, a, b), m, dentro); o.scale.set(largo, 1, 1); return o; };
  // `fina`: la que se ve de cerca
  return {
    verde, roja, madera, dentroVerde,
    rellena(fina = false) {
      const pimiento = pon(con(new THREE.SphereGeometry(0.2, 18, 12), roja), 0.79); pimiento.scale.x = 0.75;
      return Gr(bola(verde, dentroVerde, 1.3, fina ? [44, 32] : [26, 18]), pon(con(new THREE.TorusGeometry(0.2, 0.045, 8, 24), verde), 0.765, 0, 0, 0, PI / 2), pimiento);
    },
    negra(rabo = false, fina = false) {
      const G = Gr(bola(negra, dentroNegra, 1.35, fina ? [44, 32] : [26, 18]), pon(con(new THREE.TorusGeometry(0.1, 0.03, 8, 20), negra), 0.825, 0, 0, 0, PI / 2));
      if (rabo) G.add(pon(con(new THREE.CylinderGeometry(0.035, 0.05, 0.34, 10), madera), 0.98, 0.04, 0, 0, 0, -PI / 2 - 0.3));
      return G;
    },
  };
};
FT.dibujos.aceituna = o => ({ c: '#b9c65c', G: o.aceitunas.rellena(true), mide: 1.6 });
FT.dibujos['aceituna negra'] = o => ({ c: '#a98a78', G: o.aceitunas.negra(true, true), mide: 1.75 });
FT.dibujos.champinon = ({ PI, mat, manchas, Gr, con, pon, torno }) => {
  const piel = mat(g => { manchas(g, '#b07d4c', 120, ['#c39464', '#946339', '#d3aa7c'], 12, 34, 0.45); manchas(g, null, 60, ['#7a4d28'], 4, 10, 0.3); }, 0.45), pie = mat(g => manchas(g, '#efe3cc', 80, ['#fbf4e4', '#d9c6a4'], 8, 26, 0.5), 0.6);
  const laminas = mat(g => { g.fillStyle = '#8a5c3c'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 128; i++) { g.fillStyle = i % 2 ? '#6a4228' : '#a87652'; g.fillRect(i * 4, 0, 2.4, 512); } }, 0.8);
  const carne = mat(g => {
    g.fillStyle = '#b58455'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fbf5e6'; g.beginPath(); g.ellipse(256, 330, 222, 300, 0, 0, 7); g.fill();
    for (const l of [-1, 1]) {   // las láminas de los dos lados
      g.fillStyle = '#94674a'; g.beginPath(); g.moveTo(256 + l * 62, 420); g.quadraticCurveTo(256 + l * 120, 250, 256 + l * 205, 345); g.lineTo(256 + l * 190, 420); g.closePath(); g.fill();
      g.strokeStyle = '#6a4228'; g.lineWidth = 3; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(256 + l * (76 + k * 14), 415); g.lineTo(256 + l * (86 + k * 13), 325); g.stroke(); }
    }
  }, 0.6), blanca = mat(g => manchas(g, '#fbf5e6', 50, ['#efe3c8'], 4, 20, 0.5), 0.7);
  const perfil = Array.from({ length: 27 }, (_, i) => { const a = ((i / 26) * PI) / 2; return [Math.max(0.0001, Math.sin(a)), Math.cos(a) ** 0.85 * 0.82]; }).concat([[1, -0.12], [0.93, -0.21], [0.82, -0.2]]).reverse();
  const R = 0.36, L = 0.85, lado = new THREE.SplineCurve([[R * 1.12, 0.02 - L], [R * 1.2, 0.16 - L], [R, -L * 0.45], [R * 0.95, -0.1]].map(p => new THREE.Vector2(...p))).getPoints(24).map(p => [p.x, p.y]);
  return { c: '#fbf0d8', G: Gr(torno([[0, -L], ...lado, [0, -0.1]], pie, blanca, 48), torno(perfil, piel, carne), pon(con(new THREE.CylinderGeometry(R * 2.58, R * 2.58, 0.06, 64), laminas), 0, -0.16, 0)), mide: 1.9 };
};
