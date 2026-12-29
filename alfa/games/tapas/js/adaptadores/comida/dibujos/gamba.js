// Fans Of Tapas · adaptador · DIBUJOS: la gamba al ajillo, pelada, con su cola, ajo, guindilla y perejil.
'use strict';
FT.dibujos.gamba = ({ PI, r, mat, manchas, plano, Gr, con, curva, barre, pon }) => {
  const piel = mat(g => {
    const q = g.createLinearGradient(0, 0, 0, 512); [[0, '#ea6a3c'], [0.35, '#f5ab84'], [0.8, '#f7b897'], [1, '#e2562a']].forEach(([a, c]) => q.addColorStop(a, c));
    g.fillStyle = q; g.fillRect(0, 0, 512, 512); manchas(g, null, 60, ['#ec7a4e'], 4, 12, 0.3);
  }, 0.2);
  const carne = mat(g => {
    g.fillStyle = '#ee7a50'; g.fillRect(0, 0, 512, 512); const q = g.createRadialGradient(256, 256, 20, 256, 256, 232); [[0, '#fdf1e6'], [0.8, '#fbdcc8'], [1, '#f3a07c']].forEach(([a, c]) => q.addColorStop(a, c));
    g.fillStyle = q; g.beginPath(); g.arc(256, 256, 222, 0, 7); g.fill(); g.strokeStyle = 'rgba(240,170,140,.6)'; g.lineWidth = 3;
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI; g.beginPath(); g.moveTo(256 + Math.cos(a) * 60, 256 + Math.sin(a) * 60); g.lineTo(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); g.stroke(); }
    g.fillStyle = '#8a5a48'; g.beginPath(); g.arc(256, 90, 15, 0, 7); g.fill();
  }, 0.4);
  const cola = mat(g => { manchas(g, '#d63f1c', 80, ['#ee6a3c', '#b02a10'], 12, 34, 0.45); manchas(g, null, 70, ['#8f1f0a'], 2, 4, 0.5); }, 0.25);
  const ajo = mat(g => manchas(g, '#f0dba0', 40, ['#dcb25c', '#fbeec6'], 10, 26, 0.6), 0.4), perejil = mat(g => manchas(g, '#3f8a26', 40, ['#5aa838', '#2c6a18'], 10, 24, 0.6), 0.6), guindilla = plano('#c9200e', 0.25);
  const eje = curva([-0.72, -0.5, 0], [-0.9, 0.1, 0], [-0.45, 0.62, 0], [0.18, 0.7, 0], [0.74, 0.36, 0], [0.84, -0.22, 0], [0.5, -0.6, 0]);
  const gorda = t => Math.sqrt(Math.max(0.0004, 1 - Math.abs(t * 2 - 1) ** 26)) * (1 - 0.52 * t) * (0.95 + 0.1 * Math.sin(((t * 6) % 1) * PI * 0.95)) * 1.05;   // seis anillos
  const G = Gr(con(barre(eje, 0.36, { tramos: 140, veces: 6, radio: gorda }), piel, carne)), abanico = pon(Gr(), 0.52, -0.62, 0, 0, 0, -0.35);
  for (const d of [-0.75, -0.27, 0.27, 0.75]) { const o = pon(con(new THREE.SphereGeometry(0.26, 20, 14), cola), Math.sin(d) * 0.3, -Math.cos(d) * 0.3, d * 0.08, 0, 0, d); o.scale.set(0.42, 1.25, 0.2); abanico.add(o); }
  G.add(abanico);
  for (const [x, y, z, a] of [[-0.62, 0.62, 0.36, 0.4], [0.3, 0.62, 0.36, -0.5], [0.78, 0.05, 0.3, 0.9]]) { const o = pon(con(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), ajo), x, y, z, 1.35, 0, a); o.scale.z = 0.65; G.add(o); }
  for (const [x, y] of [[-0.15, 0.82], [0.62, 0.52], [-0.85, 0]]) G.add(pon(con(new THREE.TorusGeometry(0.085, 0.032, 8, 18), guindilla), x, y, 0.36, 0.1, 0.1));
  for (let i = 0; i < 14; i++) { const c = eje.getPointAt(0.08 + i * 0.062), o = pon(con(new THREE.SphereGeometry(0.045, 8, 6), perejil), c.x + (r() - 0.5) * 0.3, c.y + (r() - 0.5) * 0.3, 0.3, 0, 0, r() * 3); o.scale.set(1.3, 0.6, 0.5); G.add(o); }
  return { c: '#f29a78', G, mide: 2.1 };
};
