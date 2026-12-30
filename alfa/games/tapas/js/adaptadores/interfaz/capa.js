// Fans Of Tapas · adaptador · CAPA DE ENCIMA: lo que se dibuja en 2D sobre la escena: el carril de bolas, los letreros, la estela del dedo,
// las gotas de cada tapa, el sudor del pez y la manita de la práctica.
'use strict';
FT.creaCapa = (hc, tam, R, finCuenta = () => 0, espejo = false) => {   // finCuenta: hasta dónde llega la cuenta (puntos y combo), arriba a la izquierda
  const { PI, cl, sm } = FT, LETRA = '"Oleo Script", sans-serif';
  let letreros = [], gotas = [], latido = 0;
  const estallido = { k: 0, n: 0 };   // el del centro de la barra en espejo: k va de 1 a 0

  const circulo = (x, y, r) => { hc.beginPath(); hc.arc(x, y, r, 0, 7); };
  function prepara(x, y, t, alfa, k) { hc.save(); hc.globalAlpha = alfa; hc.translate(x, y); hc.scale(k, k); hc.font = `700 ${t}px ${LETRA}`; hc.textAlign = 'center'; hc.textBaseline = 'middle'; }
  // un texto dentro de una píldora de color
  function pildora(s, x, y, t, tinta, fondo, alfa, k = 1) {
    prepara(x, y, t, alfa, k);
    const w = hc.measureText(s).width + t * 1.1, r = t * 0.75;
    hc.fillStyle = fondo; hc.beginPath(); hc.arc(r - w / 2, 0, r, PI / 2, PI * 1.5); hc.arc(w / 2 - r, 0, r, -PI / 2, PI / 2); hc.fill();
    hc.fillStyle = tinta; hc.fillText(s, 0, t * 0.05); hc.restore();
  }
  // y uno suelto, con su borde
  function suelto(s, x, y, t, tinta, borde, alfa, k = 1) {
    prepara(x, y, t, alfa, k);
    hc.lineJoin = 'round'; hc.lineWidth = t * 0.28; hc.strokeStyle = borde; hc.strokeText(s, 0, 0); hc.fillStyle = tinta; hc.fillText(s, 0, 0); hc.restore();
  }

  // dónde va la barra del ritmo: el círculo (meta), hacia dónde vienen las bolas (dir) y hacia dónde salta la que se acierta (salta)
  function sitioCarril(barra) {
    const alto = barra === 'izquierda' || barra === 'derecha', h = 38, an = alto ? Math.min(460, tam.alto * 0.72) : Math.min(500, tam.ancho * 0.58);
    if (!alto) {
      const arriba = barra === 'arriba';
      // arriba, la barra se corre a la derecha (y se acorta si no cabe) para no tapar la cuenta
      const x = arriba ? Math.max((tam.ancho - an) / 2, finCuenta() + 14) : (tam.ancho - an) / 2, largo = arriba ? Math.min(an, tam.ancho - x - 12) : an;
      return { h, an: largo, meta: [x + h * 0.62, arriba ? 27 : tam.alto - 27], dir: [1, 0], salta: [0, arriba ? 1 : -1] };
    }
    const derecha = barra === 'derecha';
    return { h, an, meta: [derecha ? tam.ancho - 36 : 36, (tam.alto + an) / 2 - h * 0.62], dir: [0, -1], salta: [derecha ? -1 : 1, 0] };
  }
  function pintaEspejo(cosas, dt, barra, estilo) {
    estallido.k = Math.max(0, estallido.k - dt * 2.4);
    FT.pintaEspejo(hc, estilo, FT.sitioEspejo(barra, tam, finCuenta()), { ...cosas, estallido });
  }
  // segundos: lo que dura ahora un pulso (la canción puede ir más rápida)
  // estilo: cuál de las barras ganadas (FT.pintaBarra); redoble: el zapateado en marcha, o null
  function pintaCarril(carril, pulso, practica, dt, barra = 'abajo', segundos = R.pulso, estilo = 'madera', redoble = null) {
    const { h, an, meta, dir, salta } = sitioCarril(barra);
    latido = Math.max(0, latido - dt * 5);
    const ya = carril.bolas.some(a => carril.viva(a) && Math.abs(pulso - a.b) * segundos < R.clavado);
    FT.pintaBarra(hc, estilo, { meta, dir, salta, an, h }, { carril, pulso, practica, latido, ya, redoble, vista: R.vista });
  }
  function trazoMano(color, borde) {
    const raya = (ancho, ...p) => { hc.lineWidth = ancho + borde; hc.beginPath(); hc.moveTo(p[0], p[1]); hc.lineTo(p[2], p[3]); hc.stroke(); };
    hc.lineCap = hc.lineJoin = 'round'; hc.strokeStyle = hc.fillStyle = color;
    raya(20, 0, 10, 0, 58);
    for (const [i, h] of [[1, 40], [2, 44], [3, 52]]) raya(17, i * 17, h, i * 17, 64);
    raya(17, -22, 56, 2, 84);
    hc.lineWidth = 36 + borde; hc.beginPath(); hc.moveTo(10, 74); hc.lineTo(40, 74); hc.lineTo(36, 92); hc.lineTo(16, 92); hc.closePath(); hc.stroke(); hc.fill();
  }
  function mano(x, y, k, alfa = 1) { hc.save(); hc.globalAlpha = alfa; hc.translate(x, y); hc.rotate(-0.35); hc.scale(k, k); trazoMano('#3a1a0a', 12); trazoMano('#ffe0bd', 0); hc.restore(); }

  // la manita toca al pez justo cuando llega la bola (falta: pulsos que quedan)
  function ensenaToque(x, y, falta, k) {
    const q = Math.max(0, falta);
    mano(x, y + 10 + Math.min(46, q * 30), k * (q < 0.2 ? 0.88 : 1));
    if (q < 0.25) suelto(tr('¡Ya!'), x - 60, y - 34, 30, '#23395b', '#ffc62e', 1);
  }
  function ensenaCorte(x, y, t, k) {
    const q = (t * 1.1) % 1, e = sm(cl(q * 1.6)), mx = x - 95 + 190 * e, my = y + 30 - 60 * e;
    hc.strokeStyle = 'rgba(255,255,255,.85)'; hc.lineWidth = 7; hc.lineCap = 'round'; hc.beginPath(); hc.moveTo(x - 95, y + 30); hc.lineTo(mx, my); hc.stroke();
    mano(mx, my, k, cl((1 - q) * 5));
  }
  function pintaLetrero(l) {
    const k = l.n / l.d, entra = l.n < 0.1 ? 0.6 + 5 * l.n : l.n < 0.16 ? 1.1 - (0.1 * (l.n - 0.1)) / 0.06 : 1;
    (l.suelto ? suelto : pildora)(l.s, l.x, l.y - 26 * k, l.t * Math.min(1, tam.alto / 420 + 0.15), l.tinta, l.fondo, cl((1 - k) * 4), entra);
  }
  function pintaGota(g, dt) { g.vy += 700 * dt; g.x += g.vx * dt; g.y += g.vy * dt; hc.globalAlpha = 1 - g.t / 0.6; hc.fillStyle = g.c; circulo(g.x, g.y, g.r); hc.fill(); }
  const pasaTiempo = (lista, dt, campo, tope) => lista.filter(o => { o[campo] += dt; return o[campo] <= tope(o); });

  return {
    // canal: solo puede haber un letrero vivo de cada canal (el nuevo quita al viejo)
    letrero(s, x, y, { tinta = '#fff', fondo = '#b3261e', t = 34, dura = 0.7, conBorde = false, canal = null } = {}) {
      if (canal) letreros = letreros.filter(l => l.canal !== canal);
      letreros.push({ s, x: cl(x, 70, tam.ancho - 70), y: cl(y, 40, tam.alto - 30), tinta, fondo, t, d: dura, n: 0, suelto: conBorde, canal });
    },
    salpica(x, y, color) {
      for (let i = 0; i < 13; i++) { const a = Math.random() * 7, s = 60 + Math.random() * 230; gotas.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, r: 2 + Math.random() * 5, c: color, t: 0 }); }
    },
    late(n = 1) { latido = 1; estallido.k = 1; estallido.n = n; },
    limpia() { letreros = []; estallido.k = 0; },
    borra() { hc.clearRect(0, 0, tam.ancho, tam.alto); },
    pintaCarril, pintaEspejo,
    // el aro que se cierra sobre la comida: se corta cuando la toca. falta: segundos que quedan
    aro(x, y, r, falta, ya) {
      if (falta < -0.1 || falta > 0.8) return;
      hc.globalAlpha = cl((0.8 - falta) * 3); hc.lineWidth = ya ? 7 : 4; hc.strokeStyle = ya ? '#ffc62e' : '#fff';
      circulo(x, y, r * (1 + 1.5 * Math.max(0, falta))); hc.stroke(); hc.globalAlpha = 1;
    },
    // las llamas que avisan de que eso es la guindilla
    brasa(x, y, t) {
      for (let i = 0; i < 9; i++) {
        const k = (t * 1.5 + i / 9) % 1, a = i * 2.4;
        hc.globalAlpha = 0.85 * (1 - k); hc.fillStyle = k < 0.45 ? '#ffc62e' : '#ff5a12';
        circulo(x + Math.cos(a) * (34 + 14 * k), y + Math.sin(a) * 18 - 34 * k, 7 * (1 - k) + 2); hc.fill();
      }
      hc.globalAlpha = 1;
    },
    // la bocanada del boquerón cuando te la comes
    fuego(x, y) {
      for (let i = 0; i < 46; i++) gotas.push({ x, y, vx: -120 - Math.random() * 300, vy: -40 - Math.random() * 190, r: 3 + Math.random() * 9, c: ['#ffc62e', '#ff8a12', '#e8240c'][i % 3], t: 0 });
    },
    // puntos: [x, y] de los últimos instantes del dedo
    pintaEstela(puntos) {
      hc.lineCap = 'round';
      for (let i = 1; i < puntos.length; i++) {
        const k = i / puntos.length;
        hc.strokeStyle = `rgba(255,255,255,${0.25 + 0.7 * k})`; hc.lineWidth = 2 + 9 * k;
        hc.beginPath(); hc.moveTo(puntos[i - 1][0], puntos[i - 1][1]); hc.lineTo(puntos[i][0], puntos[i][1]); hc.stroke();
      }
    },
    pintaGotas(dt) { gotas = pasaTiempo(gotas, dt, 't', () => 0.6); gotas.forEach(g => pintaGota(g, dt)); hc.globalAlpha = 1; },
    pintaLetreros(dt) { letreros = pasaTiempo(letreros, dt, 'n', l => l.d); letreros.forEach(pintaLetrero); },
    pintaSudor(x, y, t) {
      hc.fillStyle = '#8fdcff';
      for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i / 3) % 1; hc.globalAlpha = 1 - k; circulo(x + (i - 1) * 16 * (1 + k), y - 8 - 22 * k + 30 * k * k, 4.5); hc.fill(); }
      hc.globalAlpha = 1;
    },
    // el texto de arriba de la práctica, con un punto por cada acierto que falta
    pintaPractica(practica, baja = 0) {   // baja: sitio que hay que dejar arriba
      const s = practica.estado, x = tam.ancho / 2, { hechos, total } = practica.faltan;
      if (s.fin) return pildora(tr('¡Muy bien! Ahora con música'), x, 34 + baja, 24, '#fff', '#d3261c', 1);
      const textos = espejo ? [tr('Toca cuando los cuchillos se junten en el centro'), tr('Corta la comida o toca cuando las aceitunas se junten')] : [tr('Toca al pez cuando la bola llegue al círculo'), tr('Desliza el dedo para partir la tapa')];
      pildora(textos[s.paso ? 1 : 0], x, 34 + baja, 22, '#fff', '#d3261c', 1);
      for (let i = 0; i < total; i++) { circulo(x + (i - (total - 1) / 2) * 26, 68 + baja, 8); hc.fillStyle = i < hechos ? '#ffc62e' : '#fffaf0'; hc.fill(); hc.lineWidth = 3; hc.strokeStyle = '#8f130c'; hc.stroke(); }
    },
    ensenaToque, ensenaCorte,
  };
};
