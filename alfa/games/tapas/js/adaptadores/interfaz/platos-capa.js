// Fans Of Tapas · adaptador · LA CAPA DE LOS PLATOS: lo que se dibuja en 2D sobre el plato final, según los jamones: censurado (0, a cuadros y
// precintado), podrido (1, tufo y moscas), normal (2, solo su letrero) y perfecto (3, rayos, bengalas y destellos).
'use strict';
FT.creaCapaPlatos = (hc, tam, lienzo) => {
  const { PI } = FT, LETRA = '"Oleo Script"', CUADRO = 15;   // el tamaño de los cuadros del censurado
  const BASE = 420;   // el alto de pantalla para el que están puestas las medidas
  const entre = (a, b) => a + (b - a) * Math.random(), lista = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const moscas = lista(19, () => ({ x: entre(-0.46, 0.46), y: entre(-0.42, 0.34), k: entre(0.8, 1.9), f: entre(0, 7), v: entre(1.5, 3) }));
  const brillos = lista(14, () => ({ x: entre(-0.4, 0.4), y: entre(-0.4, 0.36), r: entre(8, 18), f: entre(0, 7) }));
  const mini = document.createElement('canvas');
  let W = 0;   // el ancho de la pantalla en esas medidas; el centro es (0, 0)

  // dibuja `f` con el origen en (x, y), girado y a escala, y lo deja todo como estaba
  function en(x, y, giro, escala, f) { hc.save(); hc.translate(x, y); hc.rotate(giro); hc.scale(escala, escala); f(); hc.restore(); }
  function letrero(s, x, y, alto, tinta, borde, giro, late) {
    en(x, y, giro, late, () => {
      hc.font = `700 ${alto}px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle'; hc.lineJoin = 'round';
      hc.lineWidth = alto * 0.24; hc.strokeStyle = borde; hc.strokeText(s, 0, 0); hc.fillStyle = tinta; hc.fillText(s, 0, 0);
    });
  }
  function aCuadros() {
    const w = Math.ceil(W / CUADRO), h = Math.ceil(BASE / CUADRO), g = mini.getContext('2d');
    mini.width = w; mini.height = h; g.drawImage(lienzo, 0, 0, w, h);
    hc.save(); hc.beginPath(); hc.ellipse(0, -12, 222, 172, 0, 0, 2 * PI); hc.clip();
    hc.imageSmoothingEnabled = false; hc.drawImage(mini, -W / 2, -BASE / 2, W, BASE); hc.restore();
  }
  function precinto(y, giro, texto, k) {
    en((1 - k) * W * Math.sign(giro), y, giro, 1, () => {
      hc.fillStyle = '#ffc81e'; hc.fillRect(-W, -23, 2 * W, 46); hc.fillStyle = '#17130d';
      for (let x = -W; x < W; x += 46) for (const l of [-23, 14]) { hc.beginPath(); hc.moveTo(x, l); hc.lineTo(x + 16, l); hc.lineTo(x + 6, l + 9); hc.lineTo(x - 10, l + 9); hc.fill(); }
      hc.font = `700 25px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle';
      const paso = hc.measureText(texto).width + 34;
      for (let i = -3; i <= 3; i++) hc.fillText(texto, i * paso, 1);
    });
  }
  function sello(k) {
    en(0, -4, -0.09, 2.2 - 1.2 * k, () => {
      const texto = tr('CENSURADO'); hc.globalAlpha = k; hc.font = `700 72px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle';
      const w = hc.measureText(texto).width / 2 + 26;
      hc.fillStyle = '#fff'; hc.fillRect(-w - 8, -52, 2 * w + 16, 104); hc.fillStyle = '#d3261c'; hc.fillRect(-w, -44, 2 * w, 88); hc.fillStyle = '#fff'; hc.fillText(texto, 0, 3);
    });
  }
  function tufo(t) {
    hc.lineCap = 'round';
    for (let i = 0; i < 6; i++) for (const [ancho, color] of [[26, 'rgba(120,150,20,.35)'], [13, 'rgba(190,215,60,.75)']]) {
      hc.lineWidth = ancho; hc.strokeStyle = color; hc.beginPath();
      for (let k = 0; k < 40; k++) hc.lineTo(-200 + i * 80 + Math.sin(k * 0.33 + i * 1.7 + t * 4) * 16, 20 - k * 6.2);
      hc.stroke();
    }
  }
  function mosca({ x, y, k, f, v }, t) {
    en(x * W + 26 * Math.sin(t * v + f), y * BASE + 18 * Math.cos(t * v * 1.4 + f), 0.6 * Math.sin(t * v + f), k, () => {
      hc.fillStyle = 'rgba(225,240,250,.85)';
      for (const l of [-1, 1]) { hc.beginPath(); hc.ellipse(l * 7, -5, 8, 1.5 + 3 * Math.abs(Math.sin(t * 60 + f)), l * -0.5, 0, 2 * PI); hc.fill(); }
      hc.fillStyle = '#17181c'; hc.beginPath(); hc.ellipse(0, 1, 5, 7.5, 0, 0, 2 * PI); hc.fill();
      hc.fillStyle = '#c62a1c'; for (const l of [-1, 1]) { hc.beginPath(); hc.arc(l * 2.6, -6, 2.4, 0, 2 * PI); hc.fill(); }
    });
  }
  function rayos(t) {
    const g = hc.createRadialGradient(0, 0, 150, 0, 0, 430);
    g.addColorStop(0, 'rgba(255,226,110,0)'); g.addColorStop(0.25, 'rgba(255,214,70,.7)'); g.addColorStop(1, 'rgba(255,190,30,.15)');
    hc.fillStyle = g;
    en(0, -12, t * 0.25, 1, () => { for (let i = 0; i < 22; i++) { hc.rotate(PI / 11); hc.beginPath(); hc.moveTo(-12, 0); hc.lineTo(-45, 560); hc.lineTo(45, 560); hc.lineTo(12, 0); hc.fill(); } });
  }
  function bengala(lado) {
    en(lado * Math.min(W / 2 - 80, 300), 190, lado * 0.28, 1, () => {
      hc.strokeStyle = '#8a5a2a'; hc.lineWidth = 4; hc.beginPath(); hc.moveTo(0, 0); hc.lineTo(0, -210); hc.stroke(); hc.translate(0, -210); hc.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++) { const a = entre(0, 2 * PI), r = entre(14, 82); hc.strokeStyle = ['#ffe27a', '#fff', '#ffb02e'][i % 3]; hc.lineWidth = entre(1, 2.6); hc.beginPath(); hc.moveTo(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25); hc.lineTo(Math.cos(a) * r, Math.sin(a) * r); hc.stroke(); }
      hc.fillStyle = '#fff'; hc.beginPath(); hc.arc(0, 0, 9, 0, 2 * PI); hc.fill();
    });
  }
  function brillo({ x, y, r, f }, t) {
    const R = r * Math.max(0, Math.sin(t * 4 + f));
    hc.fillStyle = '#fff'; hc.beginPath();
    for (let k = 0; k < 8; k++) { const a = (k * PI) / 4, q = k % 2 ? R * 0.18 : R; hc.lineTo(x * W + Math.cos(a) * q, y * BASE + Math.sin(a) * q); }
    hc.fill();
  }
  // t: segundos desde que se sirve; llega: de 0 a 1, lo que lleva asomando
  const PINTA = [
    (t, llega) => { aCuadros(); precinto(-135, -0.2, tr('NO MIRAR'), llega); precinto(135, 0.13, tr('ESCENA DEL CRIMEN'), llega); sello(FT.cl((t - 0.7) / 0.15)); },
    (t, llega, late) => {
      hc.globalAlpha = llega; hc.fillStyle = 'rgba(95,120,20,.32)'; hc.fillRect(-W / 2, -BASE / 2, W, BASE);
      tufo(t); moscas.forEach(m => mosca(m, t)); letrero(tr('¡Puaj!'), Math.min(W / 2 - 110, 230), -140, 58, '#c5e03a', '#2c3a08', 0.16, late);
    },
    (t, llega, late) => { hc.globalAlpha = llega; letrero(tr('Se deja comer'), 0, -172, 42, '#1f6fb0', '#fff', -0.03, late); },
    (t, llega, late) => { hc.globalAlpha = llega; rayos(t); bengala(-1); bengala(1); brillos.forEach(b => brillo(b, t)); letrero(tr('¡Obra maestra!'), 0, -172, 52, '#d3261c', '#fff', -0.03, late); },
  ];
  return {
    // justo después de pintar la escena: los cuadros se sacan de ella
    pinta(premio, t) {
      const k = tam.alto / BASE; W = tam.ancho / k;
      en(tam.ancho / 2, tam.alto / 2, 0, k, () => PINTA[premio](t, FT.cl((t - 0.5) / 0.35), 1 + 0.03 * Math.sin(t * 8)));
    },
  };
};
