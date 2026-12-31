// Fans Of Tapas · adaptador · BARRA EN ESPEJO: las marcas entran por los dos lados y se juntan en el centro, justo en su pulso. Grandes con
// cuchillo: tocar; aceitunas pequeñas con su tajo: deslizar. Cuatro diseños para el centro. Se dibuja siempre tumbada, con el centro en el
// origen; para ponerla en un lado de la pantalla se gira entera.
'use strict';
(() => {
  const { PI, cl } = FT, { circulo, caja, raya } = FT.TRAZOS, ORO = '#ffc62e', ROJO = '#d3261c', MARRON = '#5a2410';

  // ---- las dos marcas
  function aceituna(hc, r) {
    circulo(hc, 0, 0, r, '#8da52a', '#3d4a0e'); circulo(hc, r * 0.35, 0, r * 0.4, ROJO); circulo(hc, -r * 0.35, -r * 0.4, r * 0.2, '#e9f7a8');
    raya(hc, -r * 1.25, r, r * 1.25, -r, '#5a1d0a', 7); raya(hc, -r * 1.25, r, r * 1.25, -r, '#fff', 3.5);
  }
  function cuchilla(hc, r) {
    circulo(hc, 0, 0, r, ROJO, '#fff', 3.5);
    hc.save(); hc.rotate(-0.6); hc.scale(r / 17, r / 17);
    raya(hc, 4, 1, 12, 1, MARRON, 6);
    hc.beginPath(); hc.moveTo(4, -4); hc.lineTo(4, 6); hc.lineTo(-6, 6); hc.quadraticCurveTo(-13, 4, -14, -4); hc.closePath();
    hc.fillStyle = '#f4f8fb'; hc.fill(); hc.lineWidth = 1.5; hc.strokeStyle = '#23395b'; hc.stroke(); hc.restore();
  }

  // ---- los cuatro diseños. fondo(hc, m): la barra, de -m a m; centro(hc, { k, late, s }): k, de 1 a 0 tras un acierto; late, de 1 a 0 en
  // cada pulso; s, hacia dónde queda la escena (1 o -1)
  const liso = (color, borde) => (hc, m) => caja(hc, -m, -23, 2 * m, 46, 23, color, borde, 4);
  const ESTILOS = {
    aceitunas: {
      fondo: (hc, m) => FT.ESTILOS_DIBUJO.madera.fondo(hc, -m, m),
      union: '#c9d86a',
      centro(hc, { k, late }) { circulo(hc, 0, 0, 27 + 3 * late + 9 * k, '#fffdf5', '#1f6fb0', 4); circulo(hc, 0, 0, 20 + 2 * late, k > 0.05 ? ORO : '#fff3c4', '#1f6fb0', 2.5); },
    },
    abanico: {
      fondo: liso('#6b1812', ORO), union: '#ff9a5a',
      centro(hc, { k, late, s }) {
        const n = 10, medio = PI * (0.36 + 0.14 * k), r = 60 + 4 * late + 26 * k, y = -s * 21, medios = i => s * (PI / 2) - medio + (2 * medio * i) / n;
        for (let i = 0; i < n; i++) {
          const a = medios(i), b = medios(i + 1), c = (a + b) / 2;
          hc.beginPath(); hc.moveTo(0, y); hc.arc(0, y, r, a, b); hc.closePath(); hc.fillStyle = i % 2 ? '#ec5326' : ROJO; hc.fill(); hc.lineWidth = 2; hc.strokeStyle = ORO; hc.stroke();
          circulo(hc, Math.cos(c) * r * 0.82, y + Math.sin(c) * r * 0.82, 3, '#fff');
        }
        circulo(hc, 0, y, 6, ORO, MARRON, 2.5);
      },
    },
    espejo: {
      fondo: liso('#1c2f55', '#f2c14e'), union: '#ffe08a',
      centro(hc, { k, late }) {
        const r = 27 + 3 * late + 8 * k, luz = hc.createRadialGradient(0, 0, 4, 0, 0, r * (1.9 + 1.4 * k));
        luz.addColorStop(0, `rgba(255,247,205,${0.75 + 0.25 * k})`); luz.addColorStop(1, 'rgba(255,214,90,0)');
        circulo(hc, 0, 0, r * (1.9 + 1.4 * k), luz); circulo(hc, 0, 0, r, null, '#8a5a12', 9); circulo(hc, 0, 0, r, null, '#f2c14e', 5);
        raya(hc, 0, -r + 5, 0, r - 5, '#fff3b8', 3 + 4 * k);
      },
    },
    castanuelas: {
      fondo: liso('#4a2a12', '#f2c14e'), union: '#ffd9a0',
      centro(hc, { k, late }) {
        for (const l of [-1, 1]) {
          const x = l * (30 - 5 * late - 14 * Math.min(1, k * 1.6));
          circulo(hc, x, -26, 6, null, ROJO, 4); circulo(hc, x, 0, 24, MARRON, '#ffd9a0', 3.5); circulo(hc, x - 7, -9, 5, 'rgba(255,255,255,.4)');
        }
      },
    },
  };

  // rayos y chispas que salen del centro al acertar; con un ¡Olé!, el doble
  function estalla(hc, { k, n }) {
    if (!k) return;
    const fuera = 1 - k * k, rayos = n === 2 ? 18 : 10, largo = n === 2 ? 46 : 24;
    hc.globalAlpha = cl(k * 1.6);
    for (let i = 0; i < rayos; i++) {
      const a = (i / rayos) * PI * 2 + 0.17, d = 34 + 40 * fuera, x = Math.cos(a), y = Math.sin(a);
      raya(hc, x * d, y * d, x * (d + largo * k), y * (d + largo * k), i % 2 ? '#fff' : ORO, 5);
      if (n === 2) circulo(hc, x * (d + 34), y * (d + 34), 4 * k, i % 3 ? ROJO : '#fff');
    }
    hc.globalAlpha = 1;
  }
  // las marcas, de lejos a cerca, y una tira que une las de un doble o triple
  function marcas(hc, est, { carril, pulso, paso, vista, giro }) {
    const vivas = carril.bolas.filter(a => a.b - pulso <= vista && !a.n).sort((a, b) => b.b - a.b);
    for (const l of [-1, 1]) {
      for (let i = 1; i < vivas.length; i++) if (carril.viva(vivas[i]) && vivas[i - 1].b - vivas[i].b <= 0.5) raya(hc, l * Math.max(0, vivas[i].b - pulso) * paso, 0, l * (vivas[i - 1].b - pulso) * paso, 0, est.union, 10);
      for (const a of vivas) {
        const falta = Math.max(0, a.b - pulso);   // la que se escapa se apaga en el centro
        hc.save(); hc.globalAlpha = a.pasada ? cl(0.6 - a.t * 3) : cl((vista - falta) * 3);
        hc.translate(l * falta * paso, 0); hc.rotate(-giro);
        if (a.corte) aceituna(hc, 13); else cuchilla(hc, 20);
        hc.restore();
      }
    }
  }
  // el zapateado: dorada, vaciándose hacia el centro
  function zapateado(hc, { m, golpes, queda, salta, giro }) {
    caja(hc, -m + 8, -17, 2 * m - 16, 34, 17, ORO, '#fff', 4);
    if (queda > 0.02) caja(hc, -(m - 14) * queda, -12, 2 * (m - 14) * queda, 24, 12, ROJO);
    FT.pintaGolpes(hc, golpes, 0, salta * 60, giro);
  }

  // dónde va: su centro, el medio largo (m) y hacia dónde queda la escena (salta). Arriba deja libre la cuenta
  FT.sitioEspejo = (barra, tam, finCuenta) => {
    const k = tam.escala || 1;   // en una pantalla grande la barra también crece
    if (barra === 'izquierda' || barra === 'derecha') {
      const derecha = barra === 'derecha';
      return { k, centro: [derecha ? tam.ancho - 36 * k : 36 * k, tam.alto / 2], m: Math.min(260, (tam.alto * 0.43) / k), giro: -PI / 2, salta: derecha ? -1 : 1, vista: 3 };
    }
    const arriba = barra === 'arriba', x0 = arriba ? finCuenta + 16 : 0, m = Math.min(360 * k, tam.ancho * 0.38, (tam.ancho - x0 - 14) / 2);
    return { k, centro: [arriba ? Math.max(tam.ancho / 2, x0 + m) : tam.ancho / 2, arriba ? 29 * k : tam.alto - 29 * k], m: m / k, giro: 0, salta: arriba ? 1 : -1, vista: 4 };
  };
  // calor: de 0 a 1, según el combo: la barra se va encendiendo
  FT.pintaEspejo = (hc, estilo, { k: escala, centro, m, giro, salta, vista }, { carril, pulso, estallido, redoble, calor = 0 }) => {
    const est = ESTILOS[estilo] || ESTILOS.aceitunas, late = 1 - cl((((pulso % 1) + 1) % 1) * 2.2), k = estallido.k;
    hc.save(); hc.translate(centro[0], centro[1]); hc.rotate(giro); hc.scale(escala, escala); hc.lineCap = 'round';
    if (calor > 0) { for (const [f, ancho] of [[0.35, 20], [0.8, 9]]) { hc.globalAlpha = calor * f * (0.65 + 0.35 * late); caja(hc, -m - 4, -27, 2 * m + 8, 54, 27, null, f < 0.5 ? '#ff8a12' : ORO, ancho); } hc.globalAlpha = 1; }
    est.fondo(hc, m);
    if (redoble) zapateado(hc, { m, salta, giro, ...redoble });
    else {
      est.centro(hc, { k, late, s: salta });
      marcas(hc, est, { carril, pulso, vista, giro, paso: (m - 20) / vista });
      estalla(hc, estallido);
    }
    hc.restore();
  };
})();
