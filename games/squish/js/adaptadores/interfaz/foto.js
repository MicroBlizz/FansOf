// Fans of Squish · adaptador · FOTO: la foto de grupo de las 3 estrellas. Se apretujan un instante delante de la cámara y vuelven a su sitio.
'use strict';
SQ.creaFoto = (escena, voz) => {
  const { $ } = SQ;
  // la pose pensada para los de siempre: [x, y, altura]
  const POSE = { cow: [0, -1.05, 0], fox: [-0.75, 0.35, 0.7], bunny: [1.05, 0.55, 1.3], beaver: [-0.65, 1.45, 1.9], sq1: [-1.75, -0.75, 1.5], sq2: [1.75, -0.95, 1.5] };
  // los demás, en filas: los anchos detrás
  function filas(A) {
    const F = [[]];
    let ancho = 0;
    for (const a of [...A].sort((p, q) => q.w - p.w || q.h - p.h)) {
      if (ancho + a.w > 5.4 && F.at(-1).length) { F.push([]); ancho = 0; }
      F.at(-1).push(a); ancho += a.w * 0.9;
    }
    return F;
  }
  function pose(A) {
    if (A.every(a => POSE[a.k])) return POSE;
    const o = {};
    let y = 0;
    filas(A).forEach((f, j) => {
      const alto = Math.max(...f.map(a => a.h));
      let x = -f.reduce((s, a) => s + a.w * 0.9, 0) / 2;
      for (const a of f) { o[a.k] = [x + a.w * 0.45, y + alto / 2, j * 0.55 + 0.02 * x]; x += a.w * 0.9; }
      y += alto * 0.86;
    });
    for (const k in o) o[k][1] -= y / 2;
    return o;
  }
  function posa(a, [px, py, alto], solo) {
    a.x = 3 + (solo ? 0 : px); a.y = 5 + (solo ? 0 : py);
    a.b.pon(a.x, a.y, 0);
    const natural = a.d === 'bunny' || a.d === 'sq1';   // estos salen con su cara de siempre; los demás, con los ojos cerrados de gusto
    a.sello = ''; a.cara = natural ? '' : 'mimo'; a.contento = natural ? 0 : 99; a.mira = [0, 0.2];
    a.pintaCara();
    a.b.huesos({ dt: 0.5, tau: 1, alza: 0, mira: a.mira, mimo: 0, lado: 0, vx: 0, vy: 0, cx: a.x, cy: a.y, fase: a.fila, bota: alto, baila: false, gy: solo ? 0 : ((a.fila % 2) * 2 - 1) * 0.10 });
  }
  function rayos(g, c) {
    g.fillStyle = '#ffb45e'; g.fillRect(0, 0, c.width, c.height);
    g.save(); g.translate(c.width / 2, c.height * 0.56); g.fillStyle = '#ffd596';
    for (let i = 0; i < 14; i++) { g.rotate(SQ.TAU / 14); g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -110); g.lineTo(900, 110); g.closePath(); g.fill(); }
    g.restore();
  }
  function retrata(A) {
    const antes = A.map(a => [a.x, a.y, a.giro]);
    for (const a of A) SQ.ponGiro(a, 0);   // en la foto salen todos derechos
    const sitios = pose(A);
    for (const a of A) posa(a, sitios[a.k], A.length === 1);
    const x0 = Math.min(...A.map(a => a.x - a.w / 2)), x1 = Math.max(...A.map(a => a.x + a.w / 2)), y0 = Math.min(...A.map(a => a.y - a.h / 2 - 0.35)), y1 = Math.max(...A.map(a => a.y + a.h / 2));
    const lado = Math.max(x1 - x0, y1 - y0) * 1.16, c = escena.retrato(A.map(a => a.b.g), [(x0 + x1) / 2 - lado / 2, (y0 + y1) / 2 - lado / 2, lado, lado], 720, rayos);
    A.forEach((a, i) => { [a.x, a.y] = antes[i]; SQ.ponGiro(a, antes[i][2]); a.b.pon(a.x, a.y, 0); a.contento = 99; a.limpio(); a.sello = ''; });
    return c;
  }
  return () => {
    const p = $('polaroid'), vieja = p.querySelector('canvas'), nueva = retrata(SQ.E.A);
    if (vieja) vieja.remove();
    p.prepend(nueva); p.lastElementChild.innerHTML = SQ.iconos.estrellas(3);
    SQ.muestra('foto');
    $('flash').classList.remove('sq-ya'); p.classList.remove('sq-sale');
    void p.offsetWidth;   // para que la animación vuelva a empezar
    $('flash').classList.add('sq-ya'); p.classList.add('sq-sale');
    voz.ruido(0.12, 5000, 900, 0.4); voz.tono(1400, 700, 0.07, 0.2, 'square');
  };
};
