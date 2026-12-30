// Fans Of Tapas · adaptador · POMPAS CON NOTAS (a prueba): las burbujas del boquerón, con una nota musical dentro que se escapa cuando revientan.
// Devuelve [{ map, revienta }], una por color y tipo de nota.
'use strict';
FT.creaPompas = ({ cv }) => {
  const { P, O } = FT.papel, { PI } = FT, LADO = 128, R = 46, COLORES = ['#d3261c', '#1f7fb8', '#e39a00', '#2f9a4a'];
  function pompa(g) {
    const q = g.createRadialGradient(0, 0, R * 0.31, 0, 0, R * 0.97); [[0, 'rgba(210,240,255,.12)'], [0.8, 'rgba(190,230,255,.4)'], [0.95, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']].forEach(([a, c]) => q.addColorStop(a, c));
    O(g, q, 0, 0, R); O(g, 'rgba(255,255,255,.95)', -R * 0.34, -R * 0.4, R * 0.2, R * 0.11, -0.7);
  }
  function nota(g, c, doble, tam) {
    g.save(); g.scale(tam / 30, tam / 30); g.rotate(-0.12);
    if (doble) { O(g, c, -9, 11, 6, 4.6, -0.4); O(g, c, 9, 7, 6, 4.6, -0.4); P(g, null, 'M-4 10 L-4 -11 M14 6 L14 -15', c, 3); P(g, c, 'M-5.5 -13 L15.5 -18 L15.5 -10 L-5.5 -5 Z'); } else { O(g, c, -3, 11, 6.6, 5, -0.4); P(g, null, 'M2.6 10 L2.6 -15', c, 3); P(g, c, 'M1.2 -17 C4 -9 14 -8 11 3 C10 -4 5 -5 1.2 -6 Z'); }
    g.restore();
  }
  function chispas(g, c) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * PI, k = i % 2 ? 1.05 : 0.82, x = Math.cos(a) * R * k, y = Math.sin(a) * R * k;
      P(g, null, `M${x * 0.8} ${y * 0.8} L${x * 1.05} ${y * 1.05}`, i % 2 ? c : '#ffffff', R * 0.07); O(g, i % 2 ? '#ffffff' : c, Math.cos(a + 0.25) * R * 1.2, Math.sin(a + 0.25) * R * 1.2, R * 0.05);
    }
  }
  const pinta = f => cv(LADO * 2, LADO * 2, g => { g.scale(2, 2); g.translate(LADO / 2, LADO / 2); g.lineCap = g.lineJoin = 'round'; f(g); });
  return COLORES.map((c, i) => ({ map: pinta(g => { pompa(g); nota(g, c, i % 2 === 0, R * 0.92); pompa(g); }), revienta: pinta(g => { chispas(g, c); nota(g, c, i % 2 === 0, R * 1.15); }) }));
};
