// Fans Of Tapas · adaptador · RECORTAR: las herramientas de papel: `recorta` dibuja algo en un lienzo de 260x260 con el centro en 0,0 (`K` veces más fino) y le pone
// borde blanco y sombra; `P` pinta un trazo y `O` un óvalo.
'use strict';
FT.papel = (() => {
  const LADO = 260;
  // Dibuja la figura, le pone borde blanco de papel recortado y una sombra
  function recorta(f, K = 1) {
    const T = LADO * K, lienzo = () => Object.assign(document.createElement('canvas'), { width: T, height: T });
    const a = lienzo(),
      g = a.getContext('2d');
    g.translate(T / 2, T / 2);
    g.scale(K, K);
    g.lineJoin = g.lineCap = 'round';
    f(g);
    const s = lienzo(),
      q = s.getContext('2d');
    q.drawImage(a, 0, 0);
    q.globalCompositeOperation = 'source-in';
    q.fillStyle = '#fffdf7';
    q.fillRect(0, 0, T, T);
    const o = lienzo(),
      k = o.getContext('2d');
    const borde = lienzo(),
      b = borde.getContext('2d');
    for (let i = 0; i < 28; i++) {
      const r = (i * Math.PI) / 14;
      b.drawImage(s, Math.cos(r) * 8 * K, Math.sin(r) * 8 * K);
    }
    k.shadowColor = 'rgba(50,20,5,.45)';
    k.shadowBlur = 7 * K;
    k.shadowOffsetX = 3 * K;
    k.shadowOffsetY = 5 * K;
    k.drawImage(borde, 0, 0);
    k.shadowColor = 'transparent';
    k.drawImage(a, 0, 0);
    return o;
  }
  const P = (g, c, d, l, w = 4) => {
    const p = new Path2D(d);
    if (c) {
      g.fillStyle = c;
      g.fill(p);
    }
    if (l) {
      g.strokeStyle = l;
      g.lineWidth = w;
      g.stroke(p);
    }
    return p;
  };
  const O = (g, c, x, y, a, b = a, r = 0) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, a, b, r, 0, 7);
    g.fill();
  };
  return { recorta, P, O };
})();
