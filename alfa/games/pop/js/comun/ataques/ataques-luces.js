// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, las luces sin sombra en vivo (tarea 454 del tablero; propuesta B de
// docs/pop/RENDIMIENTO-MOVIL.md). El resplandor de los aros de luz, las chispas de los fuegos, los pétalos de escarcha y las
// pompas de jabón se pintaban con shadowBlur en cada fotograma, que en un móvil es lo más caro del lienzo. Aquí van sin sombra en
// vivo: los aros con un degradado guardado (sirve a cualquier tamaño y no se emborrona, y su resplandor mide lo mismo que la
// sombra de antes), las chispas con su trazo en tres pasadas, y los pétalos y las pompas como dibujos hechos una vez y estirados
// (su resplandor crece con su tamaño: casi igual que antes en el tamaño de siempre). Lo usan js/comun/ataques/ataques-golpes.js y js/comun/ataques/ataques-fx.js; solo con el flag 'ataques-companeros' abierto.
'use strict';
const PP_ATAQUE_LUCES = (() => {
  const TAU = Math.PI * 2;
  const { mezcla, rgba } = PP_ATAQUE_PIEZAS;
  const almacen = new Map();
  const guarda = (clave, crea) => { let v = almacen.get(clave); if (!v) { v = crea(); almacen.set(clave, v); } return v; };
  // un dibujo de `ancho`×`alto` pintado una sola vez
  function lienzo(clave, ancho, alto, pinta) {
    return guarda(clave, () => {
      const cv = document.createElement('canvas');
      cv.width = ancho; cv.height = alto;
      pinta(cv.getContext('2d'));
      return cv;
    });
  }

  /* ---------- el aro de luz: degradado guardado en unidades de radio 1 ---------- */
  // el resplandor de cada estilo (lo que antes era la sombra): en hada blanco; en acuarela de su color
  const RESPLANDOR = Object.freeze({ hada: Object.freeze({ blur: 12, pico: 0.5 }), acuarela: Object.freeze({ blur: 9, pico: 0.4 }) });
  // el grosor y el resplandor relativos al radio, en escalones (pocos degradados distintos para todos los tamaños)
  const escalonG = q => Math.pow(2, Math.round(Math.log2(Math.max(0.02, Math.min(2, q))) * 3) / 3);
  const escalonB = q => Math.pow(2, Math.round(Math.log2(Math.max(0.05, Math.min(8, q))) * 4) / 4);
  // de dónde a dónde llega el resplandor (radio 1): desde dentro de la banda hasta fuera, con `qg` el grosor y `qb` el resplandor
  function anillo(qg, qb) {
    const a = Math.max(0, 1 - qg / 2 - qb), z = 1 + qg / 2 + qb;
    return { a, z, t: x => (x - a) / (z - a) };
  }
  function degradado(c, estilo, color, qg, qb) {
    return guarda('aro|' + estilo + '|' + color + '|' + qg + '|' + qb, () => {
      const R = RESPLANDOR[estilo] || RESPLANDOR.hada, base = estilo === 'acuarela' ? color : '#ffffff', { a, z, t } = anillo(qg, qb);
      const g = c.createRadialGradient(0, 0, a, 0, 0, z), b0 = 1 - qg / 2, b1 = 1 + qg / 2;
      for (const [x, k] of [[a, 0], [(a + b0) / 2, 0.3], [b0, 1], [b1, 1], [(b1 + z) / 2, 0.3], [z, 0]]) g.addColorStop(Math.max(0, Math.min(1, t(x))), rgba(base, R.pico * k));
      return g;
    });
  }
  // un aro de luz de radio r: el resplandor (degradado) y, encima, sus trazos nítidos. En hada doble (su color y blanco); en
  // acuarela ancho y aguado
  function aro(c, estilo, r, color, grosor) {
    if (!(r > 0) || !(grosor > 0)) return;
    const acu = estilo === 'acuarela', R = RESPLANDOR[estilo] || RESPLANDOR.hada, ancho = acu ? grosor * 1.6 : grosor;
    const qg = escalonG(ancho / r), qb = escalonB(R.blur / r), { a, z } = anillo(qg, qb);
    c.save(); c.scale(r, r);
    c.fillStyle = degradado(c, estilo, color, qg, qb);
    c.beginPath(); c.arc(0, 0, z, 0, TAU); c.arc(0, 0, a, 0, TAU, true); c.fill();
    c.restore();
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU);
    if (acu) {
      c.lineWidth = grosor * 1.6; c.strokeStyle = rgba(color, 0.42); c.stroke();
      c.lineWidth = grosor * 0.7; c.strokeStyle = rgba(color, 0.35); c.stroke();
    } else {
      c.lineWidth = grosor; c.strokeStyle = mezcla(color, '#ffffff', 0.35); c.stroke();
      c.lineWidth = grosor * 0.4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke();
    }
    c.restore();
  }

  /* ---------- la chispa de los fuegos: el trazo con su resplandor en tres pasadas, sin sombra ---------- */
  // una chispa de (x0, y0) a (x1, y1) de `ancho` de grosor (sin contorno: el trazo es la luz); el resplandor mide lo mismo que la
  // sombra de antes (8 en hada, 6 en acuarela) a cualquier largo
  function rayita(c, estilo, x0, y0, x1, y1, ancho, col) {
    if (!(ancho > 0) || (x0 === x1 && y0 === y1)) return;
    const acu = estilo === 'acuarela', luz = acu ? col : '#ffffff', blur = acu ? 6 : 8;
    c.save(); c.lineCap = 'round';
    if (acu) c.globalAlpha *= 0.7;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
    c.lineWidth = ancho + blur; c.strokeStyle = rgba(luz, 0.18); c.stroke();
    c.lineWidth = ancho + blur / 2; c.strokeStyle = rgba(luz, 0.32); c.stroke();
    c.lineWidth = ancho; c.strokeStyle = acu ? col : mezcla(col, '#ffffff', 0.2); c.stroke();
    c.restore();
  }

  /* ---------- el pétalo de escarcha: ya pintado, apuntando hacia arriba desde el centro ---------- */
  const PETALO = Object.freeze({ largo: 96, margen: 40 });
  function petaloDe(estilo) {
    const L = PETALO.largo, M = PETALO.margen;
    return lienzo('petalo|' + estilo, Math.ceil(L * 0.4) + 2 * M, L + 2 * M, c => {
      c.translate(Math.ceil(L * 0.4) / 2 + M, L + M);
      c.beginPath(); c.moveTo(0, -L * 0.06); c.lineTo(L * 0.2, -L * 0.55); c.lineTo(0, -L); c.lineTo(-L * 0.2, -L * 0.55); c.closePath();
      if (estilo === 'acuarela') { c.shadowColor = 'rgba(143,208,255,.9)'; c.shadowBlur = 26; c.fillStyle = 'rgba(159,214,255,.45)'; c.fill(); c.fill(); return; }
      const lg = c.createLinearGradient(0, 0, 0, -L);
      lg.addColorStop(0, '#bfe6ff'); lg.addColorStop(1, '#ffffff');
      c.shadowColor = '#ffffff'; c.shadowBlur = 32; c.fillStyle = lg; c.fill();
    });
  }
  // un pétalo de `L` de largo que sale del centro hacia arriba (quien llama lo gira)
  function petalo(c, estilo, L) {
    if (!(L > 0)) return;
    const spr = petaloDe(estilo), k = L / PETALO.largo;
    c.save(); c.scale(k, k); c.drawImage(spr, -spr.width / 2, -(PETALO.largo + PETALO.margen)); c.restore();
  }

  /* ---------- la pompa de jabón irisada (en acuarela, más translúcida y con el borde corrido) ---------- */
  const POMPA = Object.freeze({ r: 64, margen: 12 });
  function pompaDe(estilo) {
    const R = POMPA.r, lado = 2 * (R + POMPA.margen);
    return lienzo('pompa|' + estilo, lado, lado, c => {
      const acu = estilo === 'acuarela', k = acu ? 0.75 : 1;
      c.translate(lado / 2, lado / 2);
      const gr = c.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R);
      gr.addColorStop(0, 'rgba(255,255,255,' + 0.08 * k + ')'); gr.addColorStop(0.72, 'rgba(200,232,255,' + 0.2 * k + ')');
      gr.addColorStop(0.86, 'rgba(255,180,228,' + 0.6 * k + ')'); gr.addColorStop(1, 'rgba(170,240,255,' + 0.85 * k + ')');
      c.fillStyle = gr;
      if (acu) { c.shadowColor = 'rgba(200,180,255,.8)'; c.shadowBlur = 10; }
      c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
      c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.85)';
      c.beginPath(); c.ellipse(-R * 0.38, -R * 0.4, R * 0.22, R * 0.12, -0.7, 0, TAU); c.fill();
    });
  }
  function pompa(c, estilo, x, y, r, alfa) {
    if (!(r > 0) || alfa <= 0) return;
    const spr = pompaDe(estilo), lado = spr.width * r / POMPA.r;
    c.save(); c.globalAlpha *= alfa; c.drawImage(spr, x - lado / 2, y - lado / 2, lado, lado); c.restore();
  }
  return Object.freeze({ RESPLANDOR, escalonG, escalonB, anillo, aro, rayita, petalo, pompa });
})();
