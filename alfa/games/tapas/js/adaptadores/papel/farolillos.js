// Fans Of Tapas · adaptador · FAROLILLOS NUEVOS (a prueba): el redondo de feria, el de acordeón con lunares y el farol andaluz, encendidos, en el orden en que
// se cuelgan.
'use strict';
FT.creaFarolillos = () => {
  const { recorta, P, O } = FT.papel, ORO = '#ffc62e', ORO_OSCURO = '#b9791a';
  const hilo = (g, y) => P(g, null, `M0 -124 L0 ${y}`, '#7a4a1e', 4);
  function luz(g, y, R) {
    const q = g.createRadialGradient(0, y, 2, 0, y, R); [[0, 'rgba(255,250,200,.85)'], [0.45, 'rgba(255,214,90,.34)'], [1, 'rgba(255,180,40,0)']].forEach(([a, c]) => q.addColorStop(a, c));
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(-R, y - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over';
  }
  // la sombra de los lados, que lo redondea
  function volumen(g, ancho, sombra) {
    const q = g.createLinearGradient(-ancho, 0, ancho, 0); [[0, sombra], [0.35, 'rgba(255,255,255,.17)'], [0.6, 'rgba(255,255,255,0)'], [1, sombra]].forEach(([a, c]) => q.addColorStop(a, c));
    g.fillStyle = q; g.fillRect(-ancho, -90, ancho * 2, 180);
  }
  const flecos = (g, y, w, l, c) => { for (let i = 0; i < 9; i++) P(g, null, `M${-w + (i * w) / 4} ${y} q${i % 2 ? 3 : -3} ${l / 2} 0 ${l - Math.abs(i - 4) * 2.5}`, i % 2 ? c : ORO, 4); };
  const redondo = (c, claro) => g => {
    hilo(g, -78);
    const bola = P(g, c, 'M-16 -72 C-94 -58 -94 58 -16 72 L16 72 C94 58 94 -58 16 -72 Z');
    g.save(); g.clip(bola);
    for (let i = 0; i < 8; i++) O(g, i % 2 ? claro : c, 0, -63 + i * 18, 90, 11);
    for (let i = 0; i <= 8; i++) P(g, 'rgba(80,10,0,.16)', `M-90 ${-74 + i * 18} Q0 ${-62 + i * 18} 90 ${-74 + i * 18} L90 ${-70 + i * 18} Q0 ${-58 + i * 18} -90 ${-70 + i * 18} Z`);
    volumen(g, 80, 'rgba(90,15,0,.34)'); luz(g, 6, 96); g.restore();
    P(g, ORO, 'M-22 -80 L22 -80 L26 -68 L-26 -68 Z M-26 68 L26 68 L22 80 L-22 80 Z'); P(g, null, 'M-25 -70 L25 -70 M-25 70 L25 70', ORO_OSCURO, 2.4); flecos(g, 82, 17, 28, c);
  };
  const acordeon = (c, claro) => g => {
    hilo(g, -88);
    const N = 7, H = 24, ancho = [30, 42, 48, 50, 48, 42, 30], y = i => -84 + i * H;
    let d = 'M-20 -84 ';
    for (let i = 0; i < N; i++) d += `Q${-ancho[i] - 9} ${y(i) + H / 2} ${i === N - 1 ? -18 : 7 - ancho[i + 1]} ${y(i + 1)} `;
    d += 'L23 84 ';
    for (let i = N - 1; i >= 0; i--) d += `Q${ancho[i] + 9} ${y(i) + H / 2} ${i ? ancho[i - 1] - 7 : 20} ${y(i)} `;
    const cuerpo = P(g, c, `${d}Z`);
    g.save(); g.clip(cuerpo);
    for (let i = 0; i < N; i++) for (let k = -3; k <= 3; k++) O(g, claro, k * 17 + (i % 2) * 8.5 - 4, y(i) + 12, 5, 5.6);
    for (let i = 0; i <= N; i++) P(g, null, `M-60 ${y(i)} Q0 ${y(i) + 8} 60 ${y(i)}`, 'rgba(0,30,60,.35)', 3);
    volumen(g, 60, 'rgba(0,25,60,.37)'); luz(g, 0, 88); g.restore();
    P(g, ORO, 'M-24 -92 L24 -92 L24 -80 L-24 -80 Z M-24 80 L24 80 L24 91 L-24 91 Z'); P(g, null, 'M-24 -81 L24 -81 M-24 81 L24 81', ORO_OSCURO, 2.4); flecos(g, 93, 16, 24, c);
  };
  const andaluz = g => {
    const FORJA = '#1c1613'; hilo(g, -104);
    P(g, null, 'M-9 -98 a9 9 0 1 1 18 0 a9 9 0 1 1 -18 0', FORJA, 5); P(g, FORJA, 'M0 -92 L12 -78 L40 -56 L58 -46 L-58 -46 L-40 -56 L-12 -78 Z'); P(g, null, 'M-30 -56 Q0 -66 30 -56', ORO, 2.6);
    P(g, '#ffd95a', 'M-50 -46 L-22 -46 L-17 62 L-34 62 Z'); P(g, '#fff0a8', 'M-22 -46 L22 -46 L17 62 L-17 62 Z'); P(g, '#ffc53a', 'M22 -46 L50 -46 L34 62 L17 62 Z'); luz(g, 14, 70);
    P(g, '#fff6dc', 'M-6 18 L6 18 L6 58 L-6 58 Z'); P(g, '#ff8a1f', 'M0 -10 C12 4 9 18 0 18 C-9 18 -12 4 0 -10 Z'); P(g, '#fff3b0', 'M0 0 C6 8 4 16 0 16 C-4 16 -6 8 0 0 Z');   // la vela
    P(g, null, 'M-50 -46 L-34 62 M-22 -46 L-17 62 M22 -46 L17 62 M50 -46 L34 62', FORJA, 5); P(g, null, 'M-46 -8 Q-34 -20 -20 -8 Q0 -26 20 -8 Q34 -20 46 -8', FORJA, 3.6);
    P(g, FORJA, 'M-60 -48 L60 -48 L56 -39 L-56 -39 Z M-40 60 L40 60 L32 74 L14 82 L0 96 L-14 82 L-32 74 Z'); P(g, null, 'M-34 64 L34 64', ORO, 2.6); O(g, ORO, 0, 98, 5);
  };
  return [redondo('#d3261c', '#fff3d6'), acordeon('#1f7fb8', '#ffffff'), andaluz, redondo('#2f9a4a', '#fff3d6'), acordeon('#d3261c', '#fff3d6')].map(f => recorta(g => { g.scale(0.94, 0.94); g.translate(0, -3); f(g); }, 2));
};
