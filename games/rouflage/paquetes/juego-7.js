// Fans Of · paquete games/rouflage/paquetes/juego-7.js (construir, ADR 276): 15 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-7.js.lineas.json
// Fans of Rouflage · FANTASMAS DEL ARMARIO, VIVOS: el fantasma que eliges en el armario (sábana, globo, nube…) dibujado en la partida al
// tamaño del de galleta y con vida: cara que parpadea y dice «¡buuu!», y cada uno se mueve a su manera (la sábana ondea, el globo se
// mece, la caja abre las solapas…). fantasmaVivo(c, tipo, t, o) dibuja con la punta de abajo en 0,0, mirando a la derecha; o = { mueve }.
// Lo llama pintaFantasmaArmario (espectador.js). El icono quieto del armario sigue en ARD.fantasma (armario-dibujo2.js).
'use strict';
const fantasmaVivo = (() => {
  const { OL, T, shape, el, rr, poly, line, dot } = ARD;
  // la cara: ojos con brillo que parpadean, colorete y la boca en «o» que se abre y se cierra (¡buuu!)
  function cara(c, x, y, s, t, ojo = OL) {
    const parp = (t % 3.6) < 0.13;
    for (const k of [-1, 1]) {
      if (parp) line(c, [x + k * 5 * s - 2 * s, y, x + k * 5 * s + 2 * s, y], ojo, 1.8 * s);
      else { shape(c, el(x + k * 5 * s, y, 2.2 * s, 3 * s), ojo, 0); dot(c, x + k * 5 * s + 0.8 * s, y - 1.2 * s, 0.85 * s, '#fff'); }
      shape(c, el(x + k * 8.2 * s, y + 4 * s, 2.3 * s, 1.3 * s), 'rgba(255,110,150,.5)', 0);
    }
    shape(c, el(x, y + 5.4 * s, 1.8 * s, (2.1 + Math.sin(t * 2.6) * 0.8) * s), OL, 0);
  }
  // la sábana de siempre (o la dorada): el bajo ondea, los bracitos saludan y, al avanzar, se estira hacia atrás
  function sabana(c, t, o, col, brillo) {
    const tira = o.mueve ? 4 : 0;
    const silueta = g => {
      g.moveTo(-17, -6); g.bezierCurveTo(-19, -40, -12, -58, 0, -58); g.bezierCurveTo(12, -58, 19, -40, 17, -6);
      for (let k = 0; k < 5; k++) { const x0 = 17 - k * 6.8, x1 = x0 - 6.8, ola = Math.sin(t * 5 + k * 1.3) * 2.6; g.quadraticCurveTo((x0 + x1) / 2 - tira, (k % 2 ? 1 : 6) + ola, x1, -2 + Math.sin(t * 5 + k) * 1.2); }
      g.closePath();
    };
    for (const k of [-1, 1]) { const a = Math.sin(t * 4 + (k > 0 ? 1.6 : 0)) * 0.35; c.save(); c.translate(k * 15, -30); c.rotate(k * (0.6 + a)); shape(c, el(k * 5, 0, 6, 3.6), col, 2.6); c.restore(); }
    shape(c, silueta, col, 3);
    c.save(); c.beginPath(); silueta(c); c.clip(); c.globalAlpha = 0.12; c.fillStyle = OL; c.beginPath(); c.ellipse(-12, -26, 9, 34, 0, 0, T); c.fill(); c.restore();
    if (brillo) for (let k = 0; k < 3; k++) { const q = (t * 0.7 + k / 3) % 1, a = k * 2.1 + t * 0.3; c.save(); c.globalAlpha = Math.sin(q * Math.PI); estrella(c, Math.cos(a) * 24, -32 + Math.sin(a) * 26, 3.2, '#fff6c2'); c.restore(); }
    cara(c, 3, -36, 1, t);
  }
  const estrella = (c, x, y, r, col) => shape(c, g => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr2 = k % 2 ? r * 0.35 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); }, col, 0);

  const TIPOS = {
    sabana: (c, t, o) => sabana(c, t, o, '#f4f1fa', false),
    dorado: (c, t, o) => sabana(c, t, o, '#ffe27a', true),
    // el avión de papel: planea balanceándose, con rayas de velocidad detrás cuando avanza
    avion: (c, t, o) => {
      c.save(); c.translate(0, -30); c.rotate(Math.sin(t * 2.2) * 0.14 - 0.08);
      if (o.mueve) for (let k = 0; k < 3; k++) { const q = (t * 3 + k / 3) % 1; c.save(); c.globalAlpha = 0.5 * (1 - q); line(c, [-26 - q * 14, -6 + k * 7, -16 - q * 14, -6 + k * 7], '#fff', 2.2); c.restore(); }
      c.scale(1.2, 1.2);
      shape(c, poly(-24, 2, 28, -14, 2, 18), '#f4f1fa', 2.6);
      shape(c, poly(-24, 2, 28, -14, -4, 8), '#dcd6ea', 2.2);
      line(c, [-4, 8, 28, -14], OL, 1.8);
      cara(c, 3, 3, 0.85, t);
      c.restore();
    },
    // la caja de cartón: bota un poco y las solapas se abren y se cierran; los ojos asoman desde dentro
    caja: (c, t, o) => {
      const bote = Math.abs(Math.sin(t * 3)) * 3, a = 0.35 + Math.max(0, Math.sin(t * 2.4)) * 0.9;
      c.save(); c.translate(0, -bote);
      shape(c, rr(-19, -36, 38, 34, 3), '#b98a4f', 3);
      line(c, [-19, -24, 19, -24], 'rgba(60,35,15,.35)', 2); line(c, [-6, -36, -6, -24], 'rgba(60,35,15,.35)', 2);
      shape(c, rr(-14, -33, 28, 9, 2), '#3b2614', 0);      // la rendija oscura de la que miran los ojos
      cara(c, 0, -29, 0.7, t, '#fff6c2');
      for (const k of [-1, 1]) { c.save(); c.translate(k * 19, -36); c.rotate(k * a); shape(c, poly(0, 0, -k * 20, 0, -k * 17, -11, 0, -9), '#c99a62', 2.6); c.restore(); }
      c.restore();
    },
    // la bola de papel: gira despacio, se arruga y desarruga, con su cara asomando entre las arrugas
    bola: (c, t, o) => {
      c.save(); c.translate(0, -26 + Math.sin(t * 3) * 2);
      c.save(); c.rotate(t * (o.mueve ? 1.6 : 0.5));
      shape(c, g => { for (let k = 0; k < 14; k++) { const a = k / 14 * T, r = 21 + (k % 2) * 4 + Math.sin(t * 3 + k) * 1.2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }, '#ece6d8', 3);
      for (let k = 0; k < 4; k++) { const a = k * 1.7; line(c, [Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a + 0.5) * 18, Math.sin(a + 0.5) * 18], 'rgba(32,16,44,.25)', 1.6); }
      c.restore();
      cara(c, 2, -2, 0.8, t);
      c.restore();
    },
    // el globo: se mece en el aire, se estira y encoge un poco, con su brillo y el hilo ondeando
    globo: (c, t, o) => {
      const bote = Math.sin(t * 2.4) * 4, e = 1 + Math.sin(t * 2.4 + 1) * 0.04;
      c.save(); c.translate(0, -36 + bote);
      c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(6 * Math.sin(t * 3), 30, -6 * Math.sin(t * 3 + 1), 38, 2 * Math.sin(t * 2), 46 - bote); c.strokeStyle = OL; c.lineWidth = 1.8; c.stroke();
      c.save(); c.rotate(Math.sin(t * 1.8) * 0.12); c.scale(1 / e, e);
      shape(c, poly(-3, 23, 3, 23, 0, 19), '#ff6fb5', 2);
      shape(c, el(0, 0, 18, 21), '#ff6fb5', 3);
      shape(c, el(-7, -9, 3.6, 6, -0.4), 'rgba(255,255,255,.6)', 0);
      cara(c, 1, -1, 0.85, t);
      c.restore(); c.restore();
    },
    // la nube: respira (las bolas crecen y menguan) y de vez en cuando suelta unas gotitas
    nube: (c, t, o) => {
      c.save(); c.translate(0, -30 + Math.sin(t * 2) * 3);
      for (let k = 0; k < 3; k++) { const q = (t * 1.3 + k * 0.33) % 1; c.save(); c.globalAlpha = 1 - q; shape(c, el(-10 + k * 10, 14 + q * 22, 1.6, 2.6), '#8fd3ff', 0.9); c.restore(); }
      // las bolas de la nube: primero el contorno de todas y luego el relleno encima, para que quede una sola silueta
      const bolas = [[-14, 4, 10], [-4, -7, 12], [9, -4, 11], [15, 5, 8], [0, 6, 11]].map(([x, y, r], k) => [x, y, r * (1 + Math.sin(t * 2.6 + k) * 0.06)]);
      const traza = () => { c.beginPath(); for (const [x, y, r] of bolas) { c.moveTo(x + r, y); c.arc(x, y, r, 0, T); } };
      traza(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); traza(); c.fillStyle = '#e8eefc'; c.fill();
      c.save(); traza(); c.clip(); c.globalAlpha = 0.1; c.fillStyle = OL; c.fillRect(-30, 8, 60, 20); c.restore();
      cara(c, 0, 0, 0.8, t);
      c.restore();
    },
    // la foto de despedida: se balancea como un cuadro colgado y el fantasmita de dentro saluda
    polaroid: (c, t, o) => {
      c.save(); c.translate(0, -60); c.rotate(Math.sin(t * 2) * 0.18);
      line(c, [0, 0, 0, 6], OL, 1.8); dot(c, 0, 0, 2.2, '#ef4444');
      c.translate(0, 6);
      shape(c, rr(-19, 0, 38, 46, 2), '#fff', 3);
      c.fillStyle = '#39275e'; c.fillRect(-15, 4, 30, 30);
      c.save(); c.beginPath(); c.rect(-15, 4, 30, 30); c.clip(); c.translate(0, 33); c.scale(0.42, 0.42); sabana(c, t, o, '#f4f1fa', false); c.restore();
      ARD.otxt(c, tr('ADIÓS'), 0, 40, 6.4, '#fff6ea');
      c.restore();
    },
  };
  return (c, tipo, t, o = {}) => { (TIPOS[tipo] || TIPOS.sabana)(c, t, o); };
})();

;
// Fans of Rouflage · ARMARIO (datos): el catálogo de la Temporada 1. Primero los CONJUNTOS (un personaje del Rumble entero: cabeza,
// espalda, cara y papel a la vez) y luego las piezas sueltas por categoría. Cada cosa: id, nombre (n), rareza (r: comun, rara, epica,
// legend), de dónde sale (de: base, conjunto, gratis, premium, diario, tienda, gotas, subs, inicio = solo en el Pack de inicio de la tienda), el texto de cómo se consigue (txt; en la tienda
// es su precio en Acciones, un número: lo pone la rareza en armario-precios.js) y su dibujo de icono (x). Las piezas del cuerpo llevan además `v`: la clave de ARD con la que se
// dibujan sobre la galleta (OJOS, BOCAS, PAPEL/COLOR_PAPEL, CABEZAS, ESPALDAS). Todo es cosmético: nada cambia cómo se juega.
'use strict';
const CATALOGO_AR = (() => {
  const { vestida, cara, shape, el, OL, humo, rastro, fantasma, congelar, sello, linterna, marco, titulo, gesto, OJOS, BOCAS } = ARD;
  const it = (id, n, r, de, txt, x, v) => ({ id, n, r, de, txt, x, v });
  // la cabeza de la galleta en grande, con unos ojos o una boca puestos
  const caraIcono = (ojos, boca) => (c, w) => { c.save(); c.translate(w / 2, w / 2); c.scale(w / 34, w / 34); shape(c, el(0, 0, 11.5, 11.5), '#f4f1fa', 2.2); cara(c, ojos, boca, 2, 0); c.restore(); };
  const O = k => caraIcono(OJOS[k], null), B = k => caraIcono(null, BOCAS[k]);
  const G = o => (c, w) => vestida(c, w, w, Object.assign({ esc: w / 88 }, o));

  /* ---------- CONJUNTOS: cabeza + espalda + ojos + boca + papel ---------- */
  const conj = (id, n, r, de, txt, piezas) => Object.assign(it(id, n, r, de, txt, G({ cabeza: piezas.cabeza, espalda: piezas.espalda, ojos: OJOS[piezas.ojos], boca: BOCAS[piezas.bocas], papel: piezas.papel })), { piezas });
  const conjuntosR = [
    conj('bunny', 'CrazyBunny', 'rara', 'base', 'Al empezar', { cabeza: 'bunny', espalda: 'capa', ojos: 'espiral', bocas: 'conejo', papel: 'blanco' }),
    conj('squirrel', 'MadSquirrel', 'rara', 'base', 'Al empezar', { cabeza: 'orejasArdilla', espalda: 'colaArdilla', ojos: 'campana', bocas: 'ardilla', papel: 'blanco' }),
    conj('fox', 'SlyFox', 'rara', 'base', 'Al empezar', { cabeza: 'orejasFox', espalda: 'colaFox', ojos: 'foxgafas', bocas: 'sonrisa', papel: 'blanco' }),
    conj('beaver', 'BoomBeaver', 'rara', 'gratis', 'Pase gratis · nv 12', { cabeza: 'cascoBeaver', espalda: 'colaBeaver', ojos: 'campana', bocas: 'dienton', papel: 'kraft' }),
    conj('meercat', 'MeerCat', 'epica', 'gratis', 'Pase gratis · nv 24', { cabeza: 'meercat', espalda: 'alasAngel', ojos: 'campana', bocas: 'sonrisa', papel: 'blanco' }),
    conj('coon', 'JunkCoon', 'epica', 'premium', 'Pase premium · nv 10', { cabeza: 'orejasCoon', espalda: 'colaCoon', ojos: 'campana', bocas: 'colmillos', papel: 'blanco' }),
    conj('champion', 'EpicChampion', 'epica', 'premium', 'Pase premium · nv 30', { cabeza: 'yelmo', espalda: 'capaAzul', ojos: 'campana', bocas: 'sonrisa', papel: 'oro' }),
    conj('necro', 'NecroLord', 'legend', 'premium', 'Pase premium · nv 40', { cabeza: 'cuernosNecro', espalda: 'capaNecro', ojos: 'necro', bocas: 'o', papel: 'morado' }),
    conj('ninja', 'CyberNinja', 'epica', 'tienda', 600, { cabeza: null, espalda: 'katana', ojos: 'visor', bocas: 'sonrisa', papel: 'negro' }),
    conj('progamer', 'ProGamer', 'epica', 'tienda', 500, { cabeza: 'cascoGamer', espalda: 'teclado', ojos: 'campana', bocas: 'sonrisa', papel: 'verde' }),
    conj('suchdog', 'SuchDog', 'rara', 'tienda', 400, { cabeza: 'orejasDog', espalda: null, ojos: 'campana', bocas: 'lengua', papel: 'kraft' }),
    conj('medusa', 'Medusa', 'legend', 'tienda', 800, { cabeza: 'medusa', espalda: null, ojos: 'necro', bocas: 'colmillos', papel: 'verde' }),
  ];
  // ARD no tiene «bunny» ni «meercat» como una sola pieza: se arman aquí con dos
  ARD.CABEZAS.bunny = c => { ARD.CABEZAS.orejas(c); ARD.CABEZAS.corona(c); };
  ARD.CABEZAS.meercat = c => { ARD.CABEZAS.cofia(c); ARD.CABEZAS.aureola(c); };
  const dc = n => 'Conjunto ' + n;   // «viene con el conjunto …»

  const ojosR = [
    it('campana', 'Los de la campaña', 'comun', 'base', 'Al empezar', O('campana'), 'campana'),
    it('grandes', 'Grandes', 'comun', 'base', 'Al empezar', O('grandes'), 'grandes'), it('dormido', 'Dormido', 'comun', 'base', 'Al empezar', O('dormido'), 'dormido'),
    it('espiral', 'Espiral de CrazyBunny', 'rara', 'conjunto', dc('CrazyBunny'), O('espiral'), 'espiral'), it('foxgafas', 'Gafas de SlyFox', 'rara', 'conjunto', dc('SlyFox'), O('foxgafas'), 'foxgafas'),
    it('necro', 'Ojos de NecroLord', 'legend', 'conjunto', dc('NecroLord'), O('necro'), 'necro'), it('visor', 'Visor de CyberNinja', 'epica', 'conjunto', dc('CyberNinja'), O('visor'), 'visor'),
    it('gafas', 'Gafas redondas', 'rara', 'gratis', 'Pase gratis · nv 4', O('gafas'), 'gafas'), it('estrellas', 'Estrellas', 'epica', 'premium', 'Pase premium · nv 18', O('estrellas'), 'estrellas'),
    it('guino', 'Guiño', 'comun', 'tienda', 30, O('guino'), 'guino'), it('bizco', 'Bizco', 'rara', 'diario', 'Diario · día 7 (semana 2)', O('bizco'), 'bizco'),
    it('sol', 'Gafas de sol', 'rara', 'tienda', 200, O('sol'), 'sol'), it('monoculo', 'Monóculo', 'epica', 'premium', 'Pase premium · nv 31', O('monoculo'), 'monoculo'),
    it('laser', 'Láser de jefe', 'legend', 'tienda', 800, O('laser'), 'laser'), it('corazones', 'Corazones', 'rara', 'gratis', 'Pase gratis · nv 22', O('corazones'), 'corazones'),
  ];
  const bocasR = [
    it('sonrisa', 'Sonrisa', 'comun', 'base', 'Al empezar', B('sonrisa'), 'sonrisa'), it('o', '«O»', 'comun', 'base', 'Al empezar', B('o'), 'o'),
    it('conejo', 'Dientes de CrazyBunny', 'rara', 'conjunto', dc('CrazyBunny'), B('conejo'), 'conejo'), it('ardilla', 'Diente de MadSquirrel', 'rara', 'conjunto', dc('MadSquirrel'), B('ardilla'), 'ardilla'),
    it('dienton', 'Dientón de BoomBeaver', 'rara', 'conjunto', dc('BoomBeaver'), B('dienton'), 'dienton'), it('colmillos', 'Colmillos de JunkCoon', 'epica', 'conjunto', dc('JunkCoon'), B('colmillos'), 'colmillos'),
    it('lengua', 'Lengua', 'rara', 'gratis', 'Pase gratis · nv 7', B('lengua'), 'lengua'), it('bigote', 'Bigote', 'epica', 'premium', 'Pase premium · nv 9', B('bigote'), 'bigote'),
    it('silbando', 'Silbando', 'rara', 'diario', 'Diario · día 7 (semana 1)', B('silbando'), 'silbando'), it('sorpresa', 'Sorprendido', 'comun', 'tienda', 30, B('sorpresa'), 'sorpresa'),
    it('barba', 'Barba de papel', 'epica', 'tienda', 400, B('barba'), 'barba'), it('vampiro', 'Vampiro', 'rara', 'gratis', 'Pase gratis · nv 28', B('vampiro'), 'vampiro'),
    it('bufanda', 'Bufanda de lana', 'rara', 'tienda', 200, B('bufanda'), 'bufanda'),
  ];
  const PA = k => G({ papel: k });
  const papelR = [
    ['blanco', 'Folio blanco', 'comun', 'base', 'Al empezar'], ['kraft', 'Kraft', 'comun', 'base', 'Al empezar'], ['cuadricula', 'Cuadriculado', 'comun', 'base', 'Al empezar'], ['rayas', 'Libreta de rayas', 'comun', 'base', 'Al empezar'],
    ['oro', 'Oro de EpicChampion', 'epica', 'conjunto', dc('EpicChampion')], ['morado', 'Túnica de NecroLord', 'legend', 'conjunto', dc('NecroLord')], ['negro', 'Traje de CyberNinja', 'epica', 'conjunto', dc('CyberNinja')], ['verde', 'Camiseta de ProGamer', 'epica', 'conjunto', dc('ProGamer')],
    ['periodico', 'Periódico', 'rara', 'gratis', 'Pase gratis · nv 13'], ['carton', 'Cartón', 'comun', 'tienda', 50], ['purpurina', 'Purpurina', 'epica', 'premium', 'Pase premium · nv 25'], ['regalo', 'Papel de regalo', 'rara', 'tienda', 250],
    ['mapa', 'Mapa del tesoro', 'epica', 'tienda', 500], ['partitura', 'Partitura', 'rara', 'diario', 'Diario · 20 días del mes'], ['arcoiris', 'Papel arcoíris', 'legend', 'premium', 'Pase premium · nv 38'], ['celofan', 'Cinta adhesiva', 'epica', 'subs', 'Caos ilimitado · noviembre'], ['tornasol', 'Papel tornasol', 'epica', 'tienda', 400],
  ].map(([k, n, r, de, t]) => it(k, n, r, de, t, PA(k), k));
  const CA = k => G({ cabeza: k, esc: 1.3 });
  const cabezaR = [
    ['bunny', 'Orejas y corona de CrazyBunny', 'rara', 'conjunto', dc('CrazyBunny')], ['orejasArdilla', 'Orejas de MadSquirrel', 'rara', 'conjunto', dc('MadSquirrel')], ['orejasFox', 'Orejas de SlyFox', 'rara', 'conjunto', dc('SlyFox')],
    ['cascoBeaver', 'Casco de BoomBeaver', 'rara', 'conjunto', dc('BoomBeaver')], ['meercat', 'Cofia y aureola de MeerCat', 'epica', 'conjunto', dc('MeerCat')], ['orejasCoon', 'Antifaz de JunkCoon', 'epica', 'conjunto', dc('JunkCoon')],
    ['yelmo', 'Yelmo de EpicChampion', 'epica', 'conjunto', dc('EpicChampion')], ['cuernosNecro', 'Cuernos de NecroLord', 'legend', 'conjunto', dc('NecroLord')], ['cascoGamer', 'Cascos de ProGamer', 'epica', 'conjunto', dc('ProGamer')],
    ['orejasDog', 'Orejas de SuchDog', 'rara', 'conjunto', dc('SuchDog')], ['medusa', 'Serpientes de Medusa', 'legend', 'conjunto', dc('Medusa')],
    ['gorra', 'Gorra de becario', 'rara', 'inicio', 'Pack de inicio'], ['corona', 'Corona', 'epica', 'tienda', 300], ['aureola', 'Aureola', 'rara', 'gratis', 'Pase gratis · nv 10'],
    ['chistera', 'Chistera', 'epica', 'premium', 'Pase premium · nv 15'], ['cuernos', 'Cuernos', 'rara', 'gratis', 'Pase gratis · nv 31'], ['flor', 'Flor', 'comun', 'tienda', 40], ['antena', 'Antena', 'comun', 'diario', 'Diario · día 2'],
    ['fiesta', 'Gorro de fiesta', 'comun', 'gratis', 'Pase gratis · nv 1'], ['lazo', 'Lazo', 'comun', 'tienda', 40], ['hoja', 'Brote', 'comun', 'gratis', 'Pase gratis · nv 16'], ['pulpo', 'Pulpo sombrero', 'legend', 'premium', 'Pase premium · nv 35'],
  ].map(([k, n, r, de, t]) => it(k, n, r, de, t, CA(k), k));
  const ES = k => G({ espalda: k, esc: 1.25 });
  const espaldaR = [
    ['capa', 'Capa de CrazyBunny', 'rara', 'conjunto', dc('CrazyBunny')], ['colaArdilla', 'Cola de MadSquirrel', 'rara', 'conjunto', dc('MadSquirrel')], ['colaFox', 'Cola de SlyFox', 'rara', 'conjunto', dc('SlyFox')],
    ['colaBeaver', 'Cola de BoomBeaver', 'rara', 'conjunto', dc('BoomBeaver')], ['alasAngel', 'Alas de MeerCat', 'epica', 'conjunto', dc('MeerCat')], ['colaCoon', 'Cola de JunkCoon', 'epica', 'conjunto', dc('JunkCoon')],
    ['capaAzul', 'Capa de EpicChampion', 'epica', 'conjunto', dc('EpicChampion')], ['capaNecro', 'Capa de NecroLord', 'legend', 'conjunto', dc('NecroLord')], ['katana', 'Katana de CyberNinja', 'epica', 'conjunto', dc('CyberNinja')], ['teclado', 'Teclado de ProGamer', 'epica', 'conjunto', dc('ProGamer')],
    ['alasMurci', 'Alas de murciélago', 'epica', 'tienda', 500], ['alasMariposa', 'Alas de mariposa', 'legend', 'tienda', 900], ['mochila', 'Mochila', 'comun', 'tienda', 50],
    ['colaGato', 'Cola de gato', 'comun', 'diario', 'Diario · día 7 (semana 3)'], ['propulsor', 'Propulsor', 'legend', 'premium', 'Pase premium · nv 20'], ['baston', 'Bastón de NecroLord', 'epica', 'premium', 'Pase premium · nv 12'],
  ].map(([k, n, r, de, t]) => it(k, n, r, de, t, ES(k), k));
  const H = col => Object.assign((c, w) => humo(c, w, col), { colores: col || null });      // los colores también los usa la bomba de verdad (efectos-granada.js)
  const humoR = [
    it('gris', 'Gris de oficina', 'comun', 'base', 'Al empezar', H()), it('confeti', 'Confeti', 'rara', 'gratis', 'Pase gratis · nv 13', H(['#7ee04a', '#39d5e8', '#ffcb3d'])),
    it('purpurina', 'Purpurina', 'epica', 'premium', 'Pase premium · nv 11', H(['#ff6fb5', '#ffcb3d', '#b45cff'])), it('arcoiris', 'Arcoíris', 'epica', 'tienda', 500, H(['#ff4b5c', '#ffcb3d', '#7ee04a', '#39d5e8', '#b45cff'])),
    it('calamar', 'Tinta de calamar', 'rara', 'gratis', 'Pase gratis · nv 25', H(['#3a2a5e', '#55407e'])), it('cafe', 'Café con leche', 'comun', 'tienda', 40, H(['#b98a4f', '#e3c69a'])),
    it('fuego', 'Fuego frío', 'legend', 'premium', 'Pase premium · nv 38', H(['#39d5e8', '#8fe3ff', '#2e8bff'])), it('menta', 'Menta', 'comun', 'diario', 'Diario · día 7 (semana 4)', H(['#7ee04a', '#c8f7a8'])),
    it('atardecer', 'Atardecer', 'rara', 'tienda', 300, H(['#ff7a1a', '#ff6fb5', '#ffcb3d'])), it('cielo', 'Cielo', 'rara', 'subs', 'Caos ilimitado · diciembre', H(['#58b8ff', '#cfe0ff'])),
  ];
  const R = t => (c, w) => rastro(c, w, t);
  const silbidoR = [
    it('ondas', 'Ondas', 'comun', 'base', 'Al empezar', R('ondas')), it('notas', 'Notas musicales', 'rara', 'gratis', 'Pase gratis · nv 6', R('notas')),
    it('pajaros', 'Pajaritos de papel', 'epica', 'premium', 'Pase premium · nv 22', R('pajaros')), it('burbujas', 'Burbujas', 'comun', 'tienda', 40, R('burbujas')),
    it('estrellas', 'Estrellas', 'rara', 'tienda', 250, R('estrellas')), it('zzz', 'Zzz', 'comun', 'diario', 'Diario · día 4', R('zzz')),
    it('arcoiris', 'Arcoíris', 'epica', 'tienda', 500, R('arcoiris')), it('bellotas', 'Bellotas de MadSquirrel', 'legend', 'premium', 'Pase premium · nv 33', R('bellotas')), it('chispas', 'Chispas', 'rara', 'gratis', 'Pase gratis · nv 34', R('chispas')),
  ];
  const F = tipo => (c, w, t) => fantasma(c, w, tipo, t);      // t: el instante, para verlo animado en grande (arPintaVista)
  const fantasmaR = [
    it('galleta', 'Tu galleta fantasma', 'comun', 'base', 'Al empezar', F('galleta')), it('sabana', 'Sábana', 'comun', 'tienda', 30, F('sabana')),
    it('avion', 'Avión de papel', 'rara', 'diario', 'Diario · 20 días del mes', F('avion')), it('caja', 'Caja de cartón', 'rara', 'gratis', 'Pase gratis · nv 37', F('caja')),
    it('bola', 'Bola de papel', 'comun', 'gratis', 'Pase gratis · nv 3', F('bola')), it('globo', 'Globo', 'epica', 'tienda', 400, F('globo')),
    it('nube', 'Nube', 'rara', 'tienda', 300, F('nube')), it('dorado', 'Fantasma dorado', 'epica', 'premium', 'Pase premium · nv 14', F('dorado')), it('polaroid', 'Foto de despedida', 'legend', 'premium', 'Pase premium · nv 27', F('polaroid')),
  ];
  const C = t => (c, w) => congelar(c, w, t);
  const congelarR = [
    it('nada', 'Sin efecto', 'comun', 'base', 'Al empezar', C('')), it('destello', 'Destello', 'rara', 'gratis', 'Pase gratis · nv 9', C('destello')),
    it('escarcha', 'Escarcha', 'epica', 'premium', 'Pase premium · nv 24', C('escarcha')), it('pegatina', 'Pegatina', 'rara', 'tienda', 250, C('pegatina')),
    it('confeti', 'Confeti', 'comun', 'tienda', 40, C('confeti')), it('flash', 'Flash de foto', 'rara', 'diario', 'Diario · día 7 (semana 2)', C('flash')), it('tinta', 'Mancha de tinta', 'epica', 'tienda', 400, C('tinta')),
  ];
  const S = t => (c, w) => sello(c, w, t);
  const selloR = [
    it('rojo', 'Tampón rojo', 'comun', 'base', 'Al empezar', S('rojo')), it('azul', 'Tampón azul', 'comun', 'tienda', 30, S('azul')),
    it('verde', 'Tampón verde', 'comun', 'gratis', 'Pase gratis · nv 21', S('verde')), it('grapa', 'Grapa', 'rara', 'gratis', 'Pase gratis · nv 26', S('grapa')),
    it('firma', 'Firma del jefe', 'epica', 'premium', 'Pase premium · nv 17', S('firma')), it('huella', 'Huella de becario', 'rara', 'tienda', 250, S('huella')), it('oro', '«ASCENDIDO» dorado', 'legend', 'premium', 'Pase premium · nv 36', S('oro')),
  ];
  const L = (col, b) => Object.assign((c, w) => linterna(c, w, col, b), { color: col, borde: b });      // el color y el borde también los usa la linterna de verdad (luz.js)
  const linternaR = [
    it('bombilla', 'Bombilla', 'comun', 'base', 'Al empezar', L('rgba(255,236,170,.6)', '')), it('ambar', 'Ámbar', 'comun', 'tienda', 40, L('rgba(255,160,60,.55)', 'linea')),
    it('hielo', 'Hielo', 'rara', 'gratis', 'Pase gratis · nv 18', L('rgba(143,227,255,.55)', 'linea')), it('disco', 'Discoteca', 'epica', 'premium', 'Pase premium · nv 26', L('rgba(255,111,181,.55)', 'puntos')),
    it('estrellada', 'Estrellada', 'legend', 'tienda', 800, L('rgba(255,203,61,.55)', 'estrellas')), it('radar', 'Verde radar', 'rara', 'diario', 'Diario · día 7 (semana 3)', L('rgba(126,224,74,.5)', 'linea')),
  ];
  const M = t => (c, w) => marco(c, w, t);
  const marcosR = [
    ['madera', 'Madera', 'comun', 'base', 'Al empezar'], ['corcho', 'Corcho con chinchetas', 'comun', 'tienda', 40], ['cinta', 'Cinta adhesiva', 'rara', 'gratis', 'Pase gratis · nv 30'],
    ['pixel', 'Píxel', 'rara', 'inicio', 'Pack de inicio'], ['neon', 'Neón', 'epica', 'premium', 'Pase premium · nv 21'], ['oro', 'Oro', 'legend', 'premium', 'Pase premium · nv 39'],
  ].map(([k, n, r, de, t]) => it(k, n, r, de, t, M(k), k));
  const TI = (t, col) => Object.assign((c, w) => titulo(c, w, t, col), { texto: t, color: col });
  const titulosR = [
    it('becario', 'Becario', 'comun', 'base', 'Al empezar', TI('BECARIO', '#cdb9ea')), it('indespedible', 'Indespedible', 'rara', 'gratis', 'Pase gratis · nv 20', TI('INDESPEDIBLE', '#7ee04a')),
    it('delmes', 'Becario del mes', 'epica', 'premium', 'Pase premium · nv 23', TI('BECARIO DEL MES', '#ffcb3d')), it('mancha', 'Mancha en la pared', 'rara', 'diario', 'Diario · 20 días del mes', TI('MANCHA EN LA PARED', '#39d5e8')),
    it('inhumanos', 'Recursos Inhumanos', 'epica', 'gratis', 'Misión de temporada', TI('RECURSOS INHUMANOS', '#ff4b5c')), it('nimimadre', 'Ni mi madre me encuentra', 'legend', 'premium', 'Pase premium · nv 37', TI('NI MI MADRE ME ENCUENTRA', '#ff6fb5')),
    it('cafe', 'Café con piernas', 'comun', 'tienda', 30, TI('CAFÉ CON PIERNAS', '#d9a25b')), it('despedidor', 'Despedidor', 'rara', 'gratis', 'Misión: despide a 50', TI('DESPEDIDOR', '#2e8bff')),
    it('jefe', 'Jefe de becarios', 'legend', 'talento', 'Talentos: becario nivel 20', TI('JEFE DE BECARIOS', '#ff7a1a')), it('maestro', 'Maestro del camuflaje', 'legend', 'talento', 'Talentos: colado nivel 20', TI('MAESTRO DEL CAMUFLAJE', '#7ee04a')),      // talentos-datos.js
    // los de TRAE A UN COLADO (referidos.js): solo se consiguen trayendo amigos que juegan dos partidas
    it('reclutador', 'Reclutador', 'rara', 'amigos', 'Trae amigos · 1', TI('RECLUTADOR', '#7fe0f0')), it('jeferrhh', 'Jefe de RRHH', 'epica', 'amigos', 'Trae amigos · 5', TI('JEFE DE RRHH', '#ff4b5c')),
    // los de la RACHA del premio diario (diario.js; el servidor los da en rf_diario, servidor/81-rouflage-racha.sql)
    it('puntual', 'Puntual', 'rara', 'racha', 'Racha · 7 días', TI('PUNTUAL', '#b4e86a')), it('fichaje', 'Ficha a su hora', 'epica', 'racha', 'Racha · 14 días', TI('FICHA A SU HORA', '#ffb347')),
    it('empleado', 'Empleado del mes', 'legend', 'racha', 'Racha · 30 días', TI('EMPLEADO DEL MES', '#ffcb3d')),
  ];
  const GE = t => (c, w) => gesto(c, w, t);
  const gestosR = [
    it('saludo', 'Saludo', 'comun', 'base', 'Al empezar', GE('saludo')), it('baile', 'Baile', 'rara', 'gratis', 'Pase gratis · nv 15', GE('baile')),
    it('reverencia', 'Reverencia', 'epica', 'premium', 'Pase premium · nv 29', GE('reverencia')), it('risa', 'Risa', 'comun', 'tienda', 40, GE('risa')),
    it('llorar', 'Llorar', 'rara', 'diario', 'Diario · día 7 (semana 4)', GE('llorar')), it('selfie', 'Selfie', 'epica', 'tienda', 400, GE('selfie')),
    it('cafe', 'Pausa del café', 'rara', 'premium', 'Pase premium · nv 8', GE('cafe')), it('dormir', 'Siesta', 'comun', 'gratis', 'Pase gratis · nv 24', GE('dormir')),
  ];
  // vacio: se puede ir sin nada puesto; cuerpo: se ve sobre la galleta del armario; conjuntos: ponerse uno viste entera la galleta
  return [
    { id: 'conjuntos', nombre: 'Conjuntos del Rumble', corto: 'Conjuntos', nota: 'Un personaje entero: cabeza, espalda, cara y papel. Luego puedes mezclar sus piezas', conjuntos: true, cuerpo: true, items: conjuntosR },
    { id: 'ojos', nombre: 'Ojos', corto: 'Ojos', nota: 'Desaparecen al congelarte, igual para todos', cuerpo: true, items: ojosR },
    { id: 'bocas', nombre: 'Bocas', corto: 'Boca', nota: 'Desaparecen al congelarte, igual para todos', cuerpo: true, items: bocasR },
    { id: 'papel', nombre: 'Papel (el color de tu galleta)', corto: 'Papel', nota: 'Se ve mientras andas; al pintarte lo tapa tu pintura', cuerpo: true, items: papelR },
    { id: 'cabeza', nombre: 'En la cabeza', corto: 'Cabeza', nota: 'Desaparecen al congelarte', vacio: true, cuerpo: true, items: cabezaR },
    { id: 'espalda', nombre: 'Colas, alas y espalda', corto: 'Espalda', nota: 'Desaparecen al congelarte', vacio: true, cuerpo: true, items: espaldaR },
    { id: 'humo', nombre: 'Bomba de humo', corto: 'Humo', nota: 'Todas tapan igual: mismo tamaño, misma duración; solo cambia el color', items: humoR },
    { id: 'silbido', nombre: 'Rastro del silbido', corto: 'Silbido', nota: 'Se oye y se ve igual de lejos con todos', items: silbidoR },
    { id: 'fantasma', nombre: 'Fantasma al ser despedido', corto: 'Fantasma', items: fantasmaR },
    { id: 'congelar', nombre: 'Efecto al congelarte', corto: 'Congelar', nota: 'Dura 1 segundo y luego no queda nada', items: congelarR },
    { id: 'sello', nombre: 'Sello de «DESPEDIDO»', corto: 'Sello', nota: 'Lo que dejas en el suelo cuando despides a alguien (de becario)', items: selloR },
    { id: 'linterna', nombre: 'Linterna del becario', corto: 'Linterna', nota: 'Solo cambia el color del borde: el haz alumbra igual', items: linternaR },
    { id: 'marcos', nombre: 'Marcos de la clasificación', corto: 'Marco', items: marcosR },
    { id: 'titulos', nombre: 'Títulos (salen bajo tu nombre)', corto: 'Título', items: titulosR },
    { id: 'gestos', nombre: 'Gestos', corto: 'Gestos', nota: 'Solo en la sala de espera y al final de la ronda', items: gestosR },
  ];
})();

;
// Fans of Rouflage · ARMARIO (datos 2): más cosas inspiradas en las unidades del Rumble, añadidas al CATALOGO_AR de armario-datos.js.
// - CONJUNTOS nuevos (un personaje entero): cada uno trae su cabeza, su espalda, su papel y, a veces, ojos o boca propios; esas piezas
//   salen aquí solas (de: conjunto: son tuyas si tienes el conjunto). El dibujo está en armario-dibujo3.js (cuerpo) y armario-dibujo4.js (papeles).
// - Más titulos, colores de humo y de linterna, y la categoría MASCOTAS (dibujos en armario-mascotas.js; cómo se mueven en mascotas.js).
// Los precios no están aquí: los fija la rareza en armario-precios.js.
'use strict';
(() => {
  const { vestida, OJOS, BOCAS, humo, linterna, titulo, MASCOTAS, mascotaIcono } = ARD;
  const cat = id => CATALOGO_AR.find(c => c.id === id);
  const it = (id, n, r, de, txt, x, v) => ({ id, n, r, de, txt, x, v });
  const G = o => (c, w) => vestida(c, w, w, Object.assign({ esc: w / 88 }, o));
  const caraIcono = (ojos, boca) => (c, w) => { c.save(); c.translate(w / 2, w / 2); c.scale(w / 34, w / 34); ARD.shape(c, ARD.el(0, 0, 11.5, 11.5), '#f4f1fa', 2.2); ARD.cara(c, ojos, boca, 2, 0); c.restore(); };

  /* ---------- conjuntos: [id, nombre, rareza, cabeza, [id espalda, nombre], papel, [nombre papel], ojos, bocas, piezas propias] ---------- */
  // pieza: [categoría ('cabeza', 'espalda', 'papel', 'ojos', 'bocas'), id, nombre]
  const CONJ = [
    ['marine', 'CyberMarine', 'epica', { cabeza: ['cascoMarine', 'Casco de CyberMarine'], espalda: ['mochilaMarine', 'Mochila de CyberMarine'], papel: ['marine', 'Traje de CyberMarine'], ojos: 'grandes', bocas: 'sonrisa' }],
    ['hackerkid', 'HackerKid', 'rara', { cabeza: ['capucha', 'Capucha de HackerKid'], espalda: ['portatil', 'Portátil de HackerKid'], papel: ['hacker', 'Sudadera de HackerKid'], ojos: 'campana', bocas: 'o' }],
    ['neonsniper', 'NeonSniper', 'epica', { cabeza: ['gorroNeon', 'Gorra de NeonSniper'], espalda: ['rifle', 'Rifle de NeonSniper'], papel: ['neon', 'Traje de NeonSniper'], ojos: ['neonojos', 'Ojos de NeonSniper'], bocas: 'sonrisa' }],
    ['speedrunner', 'Speedrunner', 'comun', { cabeza: ['cinta', 'Cinta de Speedrunner'], espalda: ['cronometro', 'Cronómetro de Speedrunner'], papel: ['speedrun', 'Chándal de Speedrunner'], ojos: 'grandes', bocas: 'o' }],
    ['ragequitter', 'RageQuitter', 'rara', { cabeza: ['vapor', 'Vapor de RageQuitter'], espalda: ['mandoRoto', 'Mando roto de RageQuitter'], papel: ['ragequit', 'Camiseta de RageQuitter'], ojos: ['enfadado', 'Cejas de RageQuitter'], bocas: ['grito', 'Grito de RageQuitter'] }],
    ['recreativa', 'Recreativa', 'epica', { cabeza: ['pantallaRec', 'Pantalla de Recreativa'], espalda: ['joystick', 'Joystick de Recreativa'], papel: ['recre', 'Carcasa de Recreativa'], ojos: ['pixel', 'Píxeles de Recreativa'], bocas: 'o' }],
    ['cupidarcher', 'CupidArcher', 'comun', { cabeza: ['alitas', 'Alitas de CupidArcher'], espalda: ['arcoCupido', 'Arco de CupidArcher'], papel: ['cupido', 'Túnica de CupidArcher'], ojos: 'campana', bocas: 'sonrisa' }],
    ['shieldmaiden', 'ShieldMaiden', 'rara', { cabeza: ['cascoAlado', 'Casco alado de ShieldMaiden'], espalda: ['escudoRedondo', 'Escudo de ShieldMaiden'], papel: ['escudo', 'Armadura de ShieldMaiden'], ojos: 'campana', bocas: 'sonrisa' }],
    ['thundergod', 'ThunderGod', 'epica', { cabeza: ['coronaRayos', 'Corona de ThunderGod'], espalda: ['martilloRayo', 'Martillo de ThunderGod'], papel: ['trueno', 'Túnica de ThunderGod'], ojos: ['electrico', 'Ojos de ThunderGod'], bocas: 'sonrisa' }],
    ['minotaur', 'Minotaur', 'epica', { cabeza: ['cuernosToro', 'Cuernos de Minotaur'], espalda: ['hachaDoble', 'Hacha de Minotaur'], papel: ['minotauro', 'Pelaje de Minotaur'], ojos: 'grandes', bocas: 'o' }],
    ['memelord', 'MemeLord', 'legend', { cabeza: ['coronaPixel', 'Corona de MemeLord'], espalda: ['capaMeme', 'Capa de MemeLord'], papel: ['meme', 'Sudadera de MemeLord'], ojos: 'campana', bocas: 'sonrisa' }],
    ['synthcat', 'SynthCat', 'rara', { cabeza: ['orejasSynth', 'Orejas de SynthCat'], espalda: ['tecladoSynth', 'Teclado de SynthCat'], papel: ['synth', 'Pelaje de SynthCat'], ojos: 'campana', bocas: 'sonrisa' }],
    ['stonks', 'Stonks', 'rara', { cabeza: ['sombreroStonks', 'Bombín de Stonks'], espalda: ['flechaStonks', 'Flecha de Stonks'], papel: ['stonks', 'Traje de Stonks'], ojos: 'grandes', bocas: 'sonrisa' }],
    ['chonkcat', 'ChonkCat', 'epica', { cabeza: ['orejasChonk', 'Orejas de ChonkCat'], espalda: ['colaChonk', 'Cola de ChonkCat'], papel: ['chonk', 'Pelaje de ChonkCat'], ojos: 'dormido', bocas: ['gato', 'Bigotes de ChonkCat'] }],
    ['skeleton', 'SkeletonCrew', 'comun', { cabeza: ['huesoPelo', 'Hueso de SkeletonCrew'], espalda: ['costillar', 'Costillas de SkeletonCrew'], papel: ['hueso', 'Huesos de SkeletonCrew'], ojos: ['cruces', 'Cuencas de SkeletonCrew'], bocas: 'sonrisa' }],
    ['zombie', 'CrunchZombie', 'rara', { cabeza: ['cerebro', 'Cerebro de CrunchZombie'], espalda: ['brazoZombi', 'Brazo de CrunchZombie'], papel: ['zombi', 'Piel de CrunchZombie'], ojos: 'dormido', bocas: ['dientes', 'Dientes de CrunchZombie'] }],
    ['ghostmage', 'GhostMage', 'epica', { cabeza: ['gorroMago', 'Sombrero de GhostMage'], espalda: ['colaEspectro', 'Cola de GhostMage'], papel: ['espectro', 'Túnica de GhostMage'], ojos: 'grandes', bocas: 'o' }],
    ['vikingo', 'VikingoPerdido', 'legend', { cabeza: ['cascoViking', 'Casco de VikingoPerdido'], espalda: ['escudoViking', 'Escudo de VikingoPerdido'], papel: ['vikingo', 'Pieles de VikingoPerdido'], ojos: 'campana', bocas: 'sonrisa' }],
    ['directora', 'LaDirectora', 'legend', { cabeza: ['boina', 'Boina de LaDirectora'], espalda: ['claqueta', 'Claqueta de LaDirectora'], papel: ['directora', 'Traje de LaDirectora'], ojos: ['dorados', 'Mirada de LaDirectora'], bocas: 'sonrisa' }],
    ['detective', 'Detective', 'rara', { cabeza: ['sombreroDetective', 'Sombrero de Detective'], espalda: ['lupa', 'Lupa de Detective'], papel: ['detective', 'Gabardina de Detective'], ojos: 'grandes', bocas: 'o' }],
    ['paparazzi', 'Paparazzi', 'epica', { cabeza: ['flashCabeza', 'Flash de Paparazzi'], espalda: ['camaraGrande', 'Cámara de Paparazzi'], papel: ['paparazzi', 'Chaleco de Paparazzi'], ojos: 'grandes', bocas: 'sonrisa' }],
    ['streamking', 'StreamKing', 'legend', { cabeza: ['coronaStream', 'Corona de StreamKing'], espalda: ['anilloLuz', 'Aro de luz de StreamKing'], papel: ['streamer', 'Sudadera de StreamKing'], ojos: 'campana', bocas: 'sonrisa' }],
    ['banhammer', 'BanHammer', 'epica', { cabeza: ['cascoMod', 'Casco de BanHammer'], espalda: ['martillo', 'Martillo de BanHammer'], papel: ['martillo', 'Uniforme de BanHammer'], ojos: 'campana', bocas: 'o' }],
    ['mechavaca', 'MechaVaca', 'epica', { cabeza: ['orejasVaca', 'Cuernos de MechaVaca'], espalda: ['tanqueMecha', 'Mecha de MechaVaca'], papel: ['mecha', 'Manchas de MechaVaca'], ojos: 'grandes', bocas: 'sonrisa' }],
  ];
  const PIEZA = { cabeza: k => G({ cabeza: k, esc: 1.3 }), espalda: k => G({ espalda: k, esc: 1.25 }), papel: k => G({ papel: k }), ojos: k => caraIcono(OJOS[k], null), bocas: k => caraIcono(null, BOCAS[k]) };
  for (const [id, n, r, p] of CONJ) {
    const piezas = {}, dc = 'Conjunto ' + n;
    for (const k of ['cabeza', 'espalda', 'papel', 'ojos', 'bocas']) {
      const v = p[k]; if (!v) continue;
      if (typeof v === 'string') { piezas[k] = v; continue; }      // una pieza que ya existe (base): solo se pone
      piezas[k] = v[0]; cat(k).items.push(it(v[0], v[1], r, 'conjunto', dc, PIEZA[k](v[0]), v[0]));
    }
    const o = { cabeza: piezas.cabeza, espalda: piezas.espalda, ojos: OJOS[piezas.ojos], boca: BOCAS[piezas.bocas], papel: piezas.papel };
    cat('conjuntos').items.push(Object.assign(it(id, n, r, 'tienda', 0, G(o)), { piezas }));
  }

  /* ---------- títulos, humo y linterna ---------- */
  const TI = (t, col) => Object.assign((c, w) => titulo(c, w, t, col), { texto: t, color: col });
  cat('titulos').items.push(
    it('doble', 'Doble de riesgo', 'comun', 'tienda', 0, TI('DOBLE DE RIESGO', '#cdb9ea')), it('lunes', 'Alérgico al lunes', 'comun', 'tienda', 0, TI('ALÉRGICO AL LUNES', '#7ee04a')),
    it('siesta', 'Pro de la siesta', 'comun', 'tienda', 0, TI('PRO DE LA SIESTA', '#b48cff')), it('espnada', 'Especialista en nada', 'rara', 'tienda', 0, TI('ESPECIALISTA EN NADA', '#39d5e8')),
    it('memero', 'Cazador de memes', 'rara', 'tienda', 0, TI('CAZADOR DE MEMES', '#f97316')), it('streamer', 'Streamer de pasillo', 'rara', 'tienda', 0, TI('STREAMER DE PASILLO', '#9146ff')),
    it('rrhh', 'RR. HH. me quiere', 'rara', 'tienda', 0, TI('RR. HH. ME QUIERE', '#ff6fb5')), it('kaiju', 'Kaiju de oficina', 'epica', 'tienda', 0, TI('KAIJU DE OFICINA', '#34d399')),
    it('mejorjefe', 'Mejor que tu jefe', 'epica', 'tienda', 0, TI('MEJOR QUE TU JEFE', '#ffcb3d')), it('rumble', 'Campeón del Rumble', 'legend', 'tienda', 0, TI('CAMPEÓN DEL RUMBLE', '#ff4b5c')),
    it('microblizz', 'Aprobado por Microblizz', 'legend', 'tienda', 0, TI('APROBADO POR MICROBLIZZ', '#ffcb3d')),
  );
  const H = col => Object.assign((c, w) => humo(c, w, col), { colores: col });
  cat('humo').items.push(
    it('nube', 'Nube de tormenta', 'comun', 'tienda', 0, H(['#64748b', '#94a3b8'])), it('bosque', 'Bosque', 'comun', 'tienda', 0, H(['#166534', '#4ade80', '#bbf7d0'])),
    it('rayo', 'Rayo', 'rara', 'tienda', 0, H(['#fde047', '#38bdf8'])), it('lava', 'Lava', 'rara', 'tienda', 0, H(['#ef4444', '#f97316', '#fde047'])),
    it('neon', 'Neón', 'epica', 'tienda', 0, H(['#ff3df0', '#22e3ff', '#a855f7'])), it('oro', 'Polvo de oro', 'legend', 'tienda', 0, H(['#facc15', '#fde68a', '#fff7d6'])),
  );
  const L = (col, b) => Object.assign((c, w) => linterna(c, w, col, b), { color: col, borde: b });
  cat('linterna').items.push(
    it('violeta', 'Violeta', 'comun', 'tienda', 0, L('rgba(180,92,255,.5)', 'linea')), it('menta', 'Menta', 'comun', 'tienda', 0, L('rgba(126,224,190,.5)', '')),
    it('rosa', 'Rosa chicle', 'rara', 'tienda', 0, L('rgba(255,111,181,.5)', 'puntos')), it('fuego', 'Fuego', 'epica', 'tienda', 0, L('rgba(255,100,40,.55)', 'estrellas')),
  );

  /* ---------- mascotas: [id, nombre, rareza, de, texto] ---------- */
  const MASC = [
    ['conejo', 'Conejito de CrazyBunny', 'comun', 'base', 'Al empezar'], ['pollo', 'Pollito de oficina', 'comun', 'gratis', 'Pase gratis · nv 2'],
    ['ardilla', 'Ardillita de MadSquirrel', 'comun', 'tienda', 0], ['perro', 'Perrito de SuchDog', 'comun', 'gratis', 'Pase gratis · nv 19'],
    ['nanobot', 'NanoBot', 'comun', 'tienda', 0], ['bichito', 'Bicho de SwarmBugs', 'comun', 'tienda', 0],
    ['zorro', 'Zorrito de SlyFox', 'rara', 'tienda', 0], ['castor', 'Castorcito de BoomBeaver', 'rara', 'tienda', 0], ['suricato', 'Suricato de MeerCat', 'rara', 'tienda', 0],
    ['mapache', 'Mapachito de JunkCoon', 'rara', 'tienda', 0], ['vaca', 'Vaquita de MechaVaca', 'rara', 'tienda', 0], ['gato', 'Gatito de ChonkCat', 'rara', 'tienda', 0],
    ['calavera', 'Calavera saltarina', 'rara', 'tienda', 0], ['murcielago', 'Murciélago de oficina', 'rara', 'tienda', 0], ['pulpo', 'Pulpito', 'rara', 'tienda', 0],
    ['huron', 'Hurón ninja', 'epica', 'amigos', 'Trae amigos · 3'], ['zombi', 'Zombi en miniatura', 'epica', 'tienda', 0], ['fantasma', 'Fantasmita de GhostMage', 'epica', 'premium', 'Pase premium · nv 13'],
    ['kaiju', 'Kaiju de goma', 'epica', 'tienda', 0], ['recreativa', 'Recreativa en miniatura', 'epica', 'tienda', 0], ['cupido', 'Corazón alado de CupidArcher', 'epica', 'premium', 'Pase premium · nv 32'],
    ['serpiente', 'Serpiente de Medusa', 'epica', 'tienda', 0], ['dron', 'Dron cazador', 'legend', 'amigos', 'Trae amigos · 10'],
  ];
  // y su versión clásica (los dibujos de antes, mascotas-clasicas.js; Daniel, 5-11-2026): misma rareza, de la tienda y del gachapón; detrás de todas las vivas
  const clasica = ([id, n, r]) => { const k = id + '-clasico'; return it(k, n + ' (versión clásica)', r === 'legend' ? 'legend' : r, 'tienda', 0, mascotaIcono(k), k); };
  CATALOGO_AR.push({ id: 'mascotas', nombre: 'Mascotas', corto: 'Mascotas', nota: 'Te siguen mientras te preparas y salen corriendo al empezar. Todos ven su aspecto, pero no cambian cómo se juega', vacio: true, cuerpo: true,
    items: MASC.map(([id, n, r, de, txt]) => it(id, n, r, de, txt, mascotaIcono(id), id)).concat(MASC.filter(([id]) => MASCOTAS_CLASICAS.includes(id)).map(clasica)) });
})();

;
// Fans of Rouflage · ARMARIO (precios): lo que cuesta en Acciones todo lo de la tienda del armario, un solo sitio para tocarlo. El precio lo
// fija la RAREZA; un conjunto entero (cabeza, espalda, papel y cara) cuesta más que una pieza suelta porque ya trae todas sus piezas. Las
// Acciones se ganan jugando (unas 30 al día como mucho, 5 Gotas = 1 Acción) o se compran, así que con el catálogo grande se puede bajar:
// una pieza común sale en un día, una épica en una semana y una legendaria en unas dos. Se aplica a lo que tiene `de: 'tienda'` y número.
// El pase premium cuesta ECO.premium (economia.js). Se carga después de armario-datos.js y armario-datos-rumble.js.
// Todo lo que se vende se puede pagar también con Gotas, al cambio de la tienda (5 Gotas = 1 Acción: arPrecio, economia.js).
// LO DEL GACHAPÓN (comunes y raras de la tienda, que antes solo salían allí) se vende con un recargo, PRECIO_GACHA: elegir la pieza exacta
// tiene que costar más que dejarlo al azar. Una cápsula cuesta 150 Gotas y vale de media unas 70 Acciones a precio de tienda (60 % común,
// 28 % rara, 10 % épica y 2 % legendaria), así que con ×1,5 una común suelta cuesta lo mismo que una cápsula (30 Acciones = 150 Gotas) y una
// rara, 150 Acciones (750 Gotas: más que las ~540 Gotas que cuesta de media sacar una rara cualquiera), sin pasar nunca a la épica (220).
'use strict';
const PRECIO_AR = { comun: 20, rara: 100, epica: 220, legend: 400 };
const PRECIO_CONJUNTO = { comun: 60, rara: 160, epica: 320, legend: 560 };
const PRECIO_GACHA = 1.5;
(() => {
  for (const cat of CATALOGO_AR) for (const it of cat.items) {
    if (it.de === 'tienda' && typeof it.txt === 'number') it.txt = (cat.conjuntos ? PRECIO_CONJUNTO : PRECIO_AR)[it.r] || it.txt;
  }
})();

;
// Fans of Rouflage · MI ESCENARIO (datos): las salas vacías que se pueden tener (ESCENARIOS: el suelo y la pared de un mapa del juego) y los
// MUEBLES para decorarlas (los mismos dibujos que los muebles de los mapas, TIPOS_MUEBLE). Se añaden al armario como dos categorías más
// ('escenarios' y 'muebles', con `sala: true`: no se llevan puestas, se usan en MI ESCENARIO, escenario.js) y se consiguen como lo demás:
// al empezar (de: base), con Gotas (de: gotas, «N Gotas»), en el gachapón (de: tienda, comunes y raras), con Acciones (épicas y legendarias
// de la tienda, que también salen en el gachapón) o en el pase. Lo que se vende se paga con Gotas o con Acciones, a elegir (arPrecio, economia.js). Las BACKROOMS son la legendaria más cara (ESC_PRECIO_BACKROOMS Acciones).
// Va después de armario-precios.js (el precio de las Backrooms no lo pisa la rareza). El dibujo de las salas está en escenario-pinta.js.
'use strict';
const ESC_PRECIO_BACKROOMS = 1500;
// cada escenario: el suelo (SUELOS) y el papel de la pared (PAPELES) de su sala principal, como en su mapa; b y c, los de la segunda sala y
// los pasillos; la forma del mapa (FORMAS_ESC, escenario-formas.js) y el muro visto desde arriba y su canto
const ESCENARIOS = {
  oficina: { suelo: 'moqueta', pared: 'rayas', b: ['rombos', 'madera'], c: ['flechas', 'ventanas'], forma: 'oficina' },
  cafeteria: { suelo: 'damero', pared: 'azulejo', b: ['moqueta', 'rayas'], c: ['flechas', 'ventanas'], forma: 'oficina' },
  rrhh: { suelo: 'rombos', pared: 'madera', b: ['moqueta', 'rayas'], c: ['flechas', 'ventanas'], forma: 'oficina' },
  almacen: { suelo: 'hormigon', pared: 'chapa', b: ['placas', 'racks'], c: ['flechas', 'ventanas'], forma: 'nave' },
  parking: { suelo: 'asfalto', pared: 'hormigonP', b: ['aceite', 'hormigonP'], c: ['rampa', 'hormigonP'], forma: 'nave', muro: '#2b2d36', canto: '#595d6a' },
  terraza: { suelo: 'terraza', pared: 'fachada', b: ['acera', 'fachada'], c: ['cebra', 'fachada'], forma: 'jardin', muro: '#4a3a3a', canto: '#8a6a5a' },
  jardin: { suelo: 'cesped', pared: 'seto', b: ['flores', 'seto'], c: ['gravilla', 'seto'], forma: 'jardin', muro: '#2f5a2a', canto: '#4f8a3e' },
  caseta: { suelo: 'tablas', pared: 'valla', b: ['cesped', 'seto'], c: ['gravilla', 'valla'], forma: 'oficina', muro: '#2f5a2a', canto: '#4f8a3e' },
  nube: { suelo: 'placas', pared: 'racks', b: ['hormigon', 'chapa'], c: ['flechas', 'ventanas'], forma: 'oficina' },
  hotel: { suelo: 'moquetaHab', pared: 'rayasHotel', b: ['banoAzulejo', 'azulejo'], c: ['moquetaHotel', 'damasco'], forma: 'hotel', muro: '#3a1f24', canto: '#7a4a3a' },
  cloacas: { suelo: 'ladrilloSuelo', pared: 'ladrillo', b: ['rejilla', 'tuberias'], c: ['pasarela', 'ladrillo'], forma: 'laberinto', muro: '#2b2320', canto: '#5a3a30' },
  vestibulo: { suelo: 'marmol', pared: 'maderaNoble', b: ['alfombraRoja', 'maderaNoble'], c: ['moquetaHotel', 'damasco'], forma: 'hotel', muro: '#3a1f24', canto: '#7a4a3a' },
  cumple: { suelo: 'confeti', pared: 'banderines', b: ['moquetaBk', 'amarillo'], c: ['linoleo', 'amarillo'], forma: 'hotel', muro: '#3a2f10', canto: '#6b561e' },
  bombas: { suelo: 'rejilla', pared: 'tuberias', b: ['cables', 'tuberias'], c: ['pasarela', 'ladrillo'], forma: 'laberinto', muro: '#2b2320', canto: '#5a3a30' },
  archivo: { suelo: 'hexagonos', pared: 'piedra', b: ['moquetaGris', 'tabique'], c: ['flechas', 'ventanas'], forma: 'oficina' },
  backrooms: { suelo: 'moquetaBk', pared: 'amarillo', b: ['moquetaGris', 'tabique'], c: ['moquetaBk', 'amarillo'], forma: 'laberinto', muro: '#3a2f10', canto: '#6b561e', zumbido: true },
};
// cada mueble del armario: el tipo de TIPOS_MUEBLE con que se dibuja, cuántas variantes de color tiene (el botón COLOR) y su pestaña
// en la bandeja del editor (g: muebles, plantas o deco)
const MUEBLES_SALA = {};
const ESC_PLANTAS = ['planta', 'arbol', 'fuenteJardin', 'gnomo', 'farola', 'aspersor'];
const ESC_DECO = ['caja', 'papelera', 'extintor', 'cono', 'fuente', 'bidon', 'maleta', 'cubo', 'pilar', 'maniqui', 'globos', 'flotador', 'vater', 'tarta', 'coche',
  'bobina', 'buzon', 'carretilla', 'cocheH', 'fluorescente', 'lapida', 'parquimetro', 'roaster', 'tubo'];
(() => {
  const it = (id, n, r, de, txt, x) => ({ id, n, r, de, txt, x });
  const escenariosR = [
    ['oficina', 'La oficina', 'comun', 'base', 'Al empezar'], ['cafeteria', 'La cafetería', 'comun', 'base', 'Al empezar'],
    ['rrhh', 'Recursos Humanos', 'comun', 'gotas', '250 Gotas'], ['almacen', 'El almacén', 'comun', 'gotas', '250 Gotas'],
    ['parking', 'El parking', 'comun', 'gotas', '400 Gotas'], ['terraza', 'La terraza del bar', 'comun', 'tienda', 0],
    ['jardin', 'El jardín', 'rara', 'gotas', '600 Gotas'], ['caseta', 'La caseta del jardinero', 'rara', 'gratis', 'Pase gratis · nv 6'],
    ['nube', 'La Nube', 'rara', 'tienda', 0], ['hotel', 'Habitación de hotel', 'rara', 'tienda', 0], ['cloacas', 'Las cloacas', 'rara', 'tienda', 0],
    ['vestibulo', 'El vestíbulo del hotel', 'epica', 'tienda', 0], ['cumple', 'El cumpleaños', 'epica', 'tienda', 0],
    ['bombas', 'La sala de bombas', 'epica', 'premium', 'Pase premium · nv 20'], ['archivo', 'Juegos cerrados', 'epica', 'premium', 'Pase premium · nv 30'],
    ['backrooms', 'Las Backrooms', 'legend', 'tienda', ESC_PRECIO_BACKROOMS],
  ].map(([id, n, r, de, txt]) => it(id, n, r, de, txt, (c, w) => escenarioIcono(c, w, id)));
  // [id, nombre, rareza, de, txt, tipo de mueble, variantes]
  const mueblesR = [
    ['silla', 'Silla de oficina', 'comun', 'base', 'Al empezar', 'silla', 1], ['mesa', 'Mesa redonda', 'comun', 'base', 'Al empezar', 'mesa', 1],
    ['planta', 'Planta', 'comun', 'base', 'Al empezar', 'planta', 1], ['caja', 'Caja de cartón', 'comun', 'base', 'Al empezar', 'caja', 3],
    ['escritorio', 'Escritorio', 'comun', 'gotas', '150 Gotas', 'escritorio', 3], ['archivador', 'Archivador', 'comun', 'gotas', '100 Gotas', 'archivador', 1],
    ['estanteria', 'Estantería', 'comun', 'gotas', '200 Gotas', 'estanteria', 1], ['papelera', 'Papelera', 'comun', 'gotas', '40 Gotas', 'papelera', 1],
    ['extintor', 'Extintor', 'comun', 'gotas', '60 Gotas', 'extintor', 1], ['cono', 'Cono', 'comun', 'gotas', '40 Gotas', 'cono', 1],
    ['mesilla', 'Mesilla de noche', 'comun', 'gotas', '100 Gotas', 'mesilla', 1], ['fuente', 'Fuente de agua', 'comun', 'gotas', '150 Gotas', 'fuente', 1],
    ['farola', 'Farola', 'rara', 'gotas', '300 Gotas', 'farola', 1],
    ['banco', 'Banco', 'comun', 'gratis', 'Pase gratis · nv 15', 'banco', 1], ['gnomo', 'Gnomo de jardín', 'rara', 'gratis', 'Pase gratis · nv 26', 'gnomo', 1],
    ['fotocopiadora', 'Fotocopiadora', 'comun', 'tienda', 0, 'fotocopiadora', 1], ['bidon', 'Bidón', 'comun', 'tienda', 0, 'bidon', 3],
    ['maleta', 'Maleta', 'comun', 'tienda', 0, 'maleta', 3], ['cubo', 'Cubo de basura', 'comun', 'tienda', 0, 'cubo', 2],
    ['mesaBar', 'Mesa de terraza', 'comun', 'tienda', 0, 'mesaBar', 1], ['pilar', 'Pilar de las Backrooms', 'comun', 'tienda', 0, 'pilar', 1],
    ['expendedora', 'Máquina de bebidas', 'rara', 'tienda', 0, 'expendedora', 3], ['rack', 'Rack de servidores', 'rara', 'tienda', 0, 'rack', 3],
    ['vitrina', 'Vitrina de trofeos', 'rara', 'tienda', 0, 'vitrina', 4], ['maniqui', 'Maniquí', 'rara', 'tienda', 0, 'maniqui', 1],
    ['carroMaletas', 'Carro de maletas', 'rara', 'tienda', 0, 'carroMaletas', 1], ['arbol', 'Árbol', 'rara', 'tienda', 0, 'arbol', 3],
    ['sillon', 'Sillón', 'rara', 'tienda', 0, 'sillon', 2], ['globos', 'Globos', 'rara', 'tienda', 0, 'globos', 6],
    ['flotador', 'Flotador', 'rara', 'tienda', 0, 'flotador', 2], ['vater', 'Váter', 'rara', 'tienda', 0, 'vater', 1],
    ['mesajefe', 'Mesa del jefe', 'epica', 'tienda', 0, 'mesajefe', 1], ['cama', 'Cama', 'epica', 'tienda', 0, 'cama', 5],
    ['tarta', 'Tarta gigante', 'epica', 'tienda', 0, 'tarta', 1], ['fuenteJardin', 'Fuente del jardín', 'epica', 'tienda', 0, 'fuenteJardin', 1],
    ['barra', 'Barra de bar', 'epica', 'tienda', 0, 'barra', 1],
    ['piano', 'Piano de cola', 'epica', 'premium', 'Pase premium · nv 35', 'piano', 1], ['coche', 'Coche aparcado', 'legend', 'tienda', 0, 'coche', 6],
    // LAS COSAS DE LOS MAPAS (25-10-2026): el mismo dibujo que en su mapa. Solo salen en la máquina CASA (sc: la versión antigua del juego no las conoce,
    // servidor/96-rouflage-gacha-casa.sql) y se venden en el armario como lo demás de la tienda
    ['aspersor', 'Aspersor', 'comun', 'tienda', 0, 'aspersor', 1, 1], ['bobina', 'Bobina de cable', 'comun', 'tienda', 0, 'bobina', 1, 1],
    ['buzon', 'Buzón', 'comun', 'tienda', 0, 'buzon', 1, 1], ['carretilla', 'Carretilla', 'comun', 'tienda', 0, 'carretilla', 1, 1],
    ['columna', 'Columna del parking', 'comun', 'tienda', 0, 'columna', 1, 1], ['fluorescente', 'Fluorescente', 'comun', 'tienda', 0, 'fluorescente', 1, 1],
    ['separador', 'Biombo de oficina', 'comun', 'tienda', 0, 'separador', 1, 1],
    ['bomba', 'Bomba de agua', 'rara', 'tienda', 0, 'bomba', 1, 1], ['escalera', 'Escalera de mano', 'rara', 'tienda', 0, 'escalera', 1, 1],
    ['lapida', 'Lápida', 'rara', 'tienda', 0, 'lapida', 1, 1], ['parquimetro', 'Parquímetro', 'rara', 'tienda', 0, 'parquimetro', 1, 1],
    ['servidor', 'Servidor', 'rara', 'tienda', 0, 'servidor', 1, 1], ['tubo', 'Tubería', 'rara', 'tienda', 0, 'tubo', 1, 1],
    ['cocheH', 'Coche en batería', 'epica', 'tienda', 0, 'cocheH', 1, 1], ['mostrador', 'Mostrador de recepción', 'epica', 'tienda', 0, 'mostrador', 1, 1],
    ['roaster', 'El coche del jefe', 'legend', 'tienda', 0, 'roaster', 1, 1],
  ].filter(m => TIPOS_MUEBLE[m[5]]).map(([id, n, r, de, txt, t, vars, sc]) => { MUEBLES_SALA[id] = { t, vars, g: ESC_PLANTAS.includes(id) ? 'plantas' : ESC_DECO.includes(id) ? 'deco' : 'muebles' }; const x = it(id, n, r, de, txt, (c, w) => muebleIcono(c, w, t)); if (sc) x.sc = 1; return x; });
  for (const x of [...escenariosR, ...mueblesR]) if (x.de === 'tienda' && x.txt === 0) x.txt = PRECIO_AR[x.r];      // el precio por rareza (armario-precios.js ya pasó)
  CATALOGO_AR.push(
    { id: 'escenarios', nombre: 'Escenarios (tu sala vacía)', corto: 'Escenarios', nota: 'Se usan en MI ESCENARIO: decóralo y píntalo a tu gusto', sala: true, items: escenariosR },
    { id: 'muebles', nombre: 'Muebles para tu escenario', corto: 'Muebles', nota: 'Se usan en MI ESCENARIO: pon tantos como unidades tengas (los de serie, sin límite)', sala: true, items: mueblesR },
  );
})();
// el icono de un mueble: su dibujo entero, centrado y lo más grande que quepa
function muebleIcono(c, w, t, v = 0) {
  const T = TIPOS_MUEBLE[t]; if (!T) return;
  const bw = T.w + 16, bh = (T.tope || T.d + T.h) + 14, s = Math.min(w * 0.86 / bw, w * 0.8 / bh);
  c.save(); c.translate(w / 2, w / 2 + bh * s / 2 - 4 * s); c.scale(s, s);
  c.fillStyle = 'rgba(24,12,40,0.24)'; c.beginPath(); rrPathRF(c, -T.w / 2 - 3, -T.d + 4, T.w + 6, T.d + 1, 7); c.fill();
  T.pinta(c, { t, v, x: 0, y: 0, T });
  c.restore();
}

;
// Fans of Rouflage · LAS UNIDADES DE LOS MUEBLES (decidido por Daniel el 25-10-2026). En MI ESCENARIO se ponen tantos muebles de cada tipo como
// unidades tengas: cada copia que sale en la máquina CASA del gachapón (o que compras otra vez en el armario) es uno más. Los de serie (de: base)
// no tienen límite, ni nada con DESBLOQUEAR TODO de las pruebas. Los escenarios y los colores no van por unidades (se tienen una vez).
// Se guarda en SAVE.armario.unidades = { 'muebles:sillon': 3 } (sin apuntar = 1); con cuenta lo pone el servidor (rf_coleccion.n, servidor/96).
// Quien ya tenía muebles colocados antes de esto conserva esas unidades, UNA vez (sin cuenta, aquí; con cuenta, rf_unidades_legado).
// Va después de escenario-datos.js.
'use strict';

const UNIDADES = { sinLimite: 9999, max: 999, pidiendo: false };
const muebleClave = id => 'muebles:' + id;
function arUnidades() { const a = armarioEstado(); if (!a.unidades || typeof a.unidades !== 'object') a.unidades = {}; return a.unidades; }
// ¿sin límite? Los de serie y todo en el modo de pruebas
const muebleSinLimite = it => !it || it.de === 'base' || !!(armarioEstado().todo && typeof arPruebasVisibles === 'function' && arPruebasVisibles());
// cuántos puedes poner de este mueble (0 si no es tuyo)
function muebleUnidades(id) {
  const it = arItem('muebles', id); if (!it || !arTiene('muebles', it)) return 0;
  if (muebleSinLimite(it)) return UNIDADES.sinLimite;
  return Math.max(1, arUnidades()[muebleClave(id)] | 0);
}
const mueblePuestos = (sala, id) => (sala && sala.muebles ? sala.muebles.filter(m => m.id === id).length : 0);
const muebleQuedan = (sala, id) => muebleUnidades(id) - mueblePuestos(sala, id);
// una unidad más (sin cuenta: lo que sale repetido en la CASA o se compra otra vez)
function muebleSumaUnidad(id) {
  const u = arUnidades(), k = muebleClave(id);
  u[k] = Math.min(UNIDADES.max, Math.max(1, u[k] | 0) + 1);
  return u[k];
}
// ¿se puede comprar otra? Un mueble que ya es tuyo, que se vende y que tiene límite
const muebleOtraMas = (cat, it) => !!(cat && cat.id === 'muebles' && it && arTiene('muebles', it) && !muebleSinLimite(it) && arUnidades()[muebleClave(it.id)] !== UNIDADES.max);

// lo que había colocado antes de las unidades: { 'muebles:sillon': 3 } (solo lo tuyo que tiene límite)
function unidadesColocadas() {
  const s = SAVE.escenario, cuenta = {};
  for (const m of (s && Array.isArray(s.m) ? s.m : [])) {
    const id = Array.isArray(m) ? m[0] : m && m.id, it = arItem('muebles', id);
    if (!it || !arTiene('muebles', it) || it.de === 'base') continue;
    cuenta[muebleClave(id)] = (cuenta[muebleClave(id)] || 0) + 1;
  }
  return cuenta;
}
// sin cuenta: una sola vez, las unidades = lo que tenías colocado
function unidadesLegadoLocal() {
  const a = armarioEstado(); if (a.unidadesLegado || (typeof RFS !== 'undefined' && RFS.activo())) return;
  const u = arUnidades(), c = unidadesColocadas();
  for (const k in c) u[k] = Math.max(u[k] | 0, Math.min(20, c[k]));
  a.unidadesLegado = true; guardaPartida();
}
// con cuenta: lo llama RFS.aplica (servidor.js) con cada estado. Si el servidor aún no apuntó lo que tenías colocado, se le manda una vez
function unidadesDelServidor(est) {
  if (!est || !est.estado || est.estado.unidadesLegado || UNIDADES.pidiendo || typeof CUENTA === 'undefined' || typeof CUENTA.rpc !== 'function') return;
  UNIDADES.pidiendo = true;
  CUENTA.rpc('rf_unidades_legado', { p_puestos: unidadesColocadas() })
    .then(r => { if (r) { RFS.aplica(r); guardaPartida(); } })
    .catch(() => { UNIDADES.pidiendo = false; });      // servidor sin el 96 todavía: se reintentará con el siguiente estado
}
// el texto de la tarjeta de la bandeja: «2/3» (puestos de los que tienes) o «×2» si no tiene límite
function muebleCuentaTexto(sala, id) {
  const n = muebleUnidades(id), p = mueblePuestos(sala, id);
  return n >= UNIDADES.sinLimite ? (p ? '×' + p : '') : p + '/' + n;
}
// te has quedado sin unidades de un mueble: a la máquina CASA o al armario a por más
function muebleSinUnidades(it) {
  play('deny');
  confirmBox(tr('NO TE QUEDAN MÁS'), esc(tr('Ya has puesto todas tus unidades de {n}. Consigue más en la máquina CASA del gachapón o cómpralas en el armario.', { n: tr(it.n) })),
    tr('IR A LA GARRA'), () => { if (typeof escGuarda === 'function') escGuarda(); if (typeof MIESC !== 'undefined') { MIESC.abierto = false; cancelAnimationFrame(MIESC.raf); } E('esc-burbuja').hidden = true; abreGacha('casa', 'escenario'); }, tr('AHORA NO'));
}
function preparaUnidades() { unidadesLegadoLocal(); }

;
// Fans of Rouflage · PEGATINAS (dibujo, 1 de 2): las ayudas para dibujar una pegatina (la galleta con cualquier postura, caras con más gesto, cositas
// de alrededor) y PEG_DIB.pinta(lienzo, def): el dibujo con su cartel, el borde blanco recortado y la sombra. Todo con las piezas del juego: la silueta
// de alubia.js (trazaPiezas) y las de ARD (armario-dibujo.js). Cada pegatina es un objeto { tag, col, g (la galleta), mas, giro, especial }: ver
// pegatinas-datos.js. El dibujo se hace en una caja de 120×120 unidades: la galleta con los pies en (60, 96) y el cartel abajo, en (60, 104).
'use strict';
const PEG_DIB = (() => {
  const { OL, T, shape, el, rr, poly, line, dot, starPath, otxt, OJOS, BOCAS, CABEZAS, ESPALDAS, COLOR_PAPEL, PAPEL } = ARD;

  // ---------- la galleta con una postura libre (ángulos de brazos y piernas como en POSTURAS de alubia.js) ----------
  const mano = (pose, k) => { const p = PIEZAS[k], a = p.ang + (pose[k] || 0); return [p.x + Math.cos(a) * (p.largo + 2), p.y + Math.sin(a) * (p.largo + 2) + (pose.dy || 0)]; };
  const poseDe = g => Object.assign({ piernaI: 0, piernaD: 0, brazoI: 0, brazoD: 0, dy: 0 }, (g && g.pose) || {});
  function galleta(c, o) {
    const pose = poseDe(o);
    if (o.espalda && ESPALDAS[o.espalda]) { c.save(); c.translate(0, pose.dy); ESPALDAS[o.espalda](c); c.restore(); }
    c.beginPath(); trazaPiezas(c, pose); c.lineWidth = 6; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); trazaPiezas(c, pose); c.fillStyle = o.color || COLOR_PAPEL[o.papel] || COLOR_PAPEL.blanco; c.fill();
    if ((o.papel && PAPEL[o.papel]) || o.manchas) { c.save(); c.beginPath(); trazaPiezas(c, pose); c.clip(); if (o.papel && PAPEL[o.papel]) PAPEL[o.papel](c); if (o.manchas) o.manchas(c); c.restore(); }
    const x = 2, y = -41.5 + pose.dy;
    if (o.cara) o.cara(c, x, y);
    else ARD.cara(c, o.ojos && OJOS[o.ojos], o.boca && BOCAS[o.boca], x, y);
    if (o.cabeza && CABEZAS[o.cabeza]) { c.save(); c.translate(0, pose.dy); CABEZAS[o.cabeza](c); c.restore(); }
  }

  // ---------- caras con más gesto (x, y = centro de los ojos, como ARD.cara) ----------
  const colorete = (c, x, y, a = 0.45) => { for (const s of [-1, 1]) shape(c, el(x + s * 7.2, y + 3.4, 2, 1.2), `rgba(255,120,150,${a})`, 0); };
  const bocaAbierta = (c, x, y, ancho, alto) => {
    shape(c, g => { g.moveTo(x - ancho, y + 2.4); g.quadraticCurveTo(x, y + 2.9, x + ancho, y + 2.4); g.quadraticCurveTo(x + ancho * 0.9, y + 2.4 + alto, x, y + 2.4 + alto); g.quadraticCurveTo(x - ancho * 0.9, y + 2.4 + alto, x - ancho, y + 2.4); g.closePath(); }, '#7a1f3d', 1.2);
    shape(c, el(x + 0.4, y + 1.6 + alto * 0.8, ancho * 0.5, alto * 0.2), '#ff6f8f', 0);
  };
  const arco = (c, x, y, r, a0, a1, lw = 1.5) => { c.beginPath(); c.arc(x, y, r, a0, a1); c.lineWidth = lw; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); };
  const CARAS = {
    feliz(c, x, y) { for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y - 0.5, 2.1, 2.7), OL, 0); dot(c, x + s * 4.4 + 0.8, y - 1.6, 0.8, '#fff'); } colorete(c, x, y, 0.6); bocaAbierta(c, x, y, 3.2, 3.8); },
    risa(c, x, y) {
      for (const s of [-1, 1]) arco(c, x + s * 4.4, y + 0.3, 2.1, Math.PI + 0.3, -0.3);
      colorete(c, x, y, 0.6); bocaAbierta(c, x, y, 4, 6.2);
      for (const s of [-1, 1]) shape(c, el(x + s * 8.6, y + 0.6, 1, 1.7), '#8fe3ff', 0.7);
    },
    picara(c, x, y) {
      for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y, 2, 1.6), OL, 0); line(c, [x + s * 4.4 - 2.6, y - 1.7, x + s * 4.4 + 2.6, y - 1.1 + (s < 0 ? -0.6 : 0.6)], OL, 1.3); }
      colorete(c, x, y);
      c.beginPath(); c.moveTo(x - 2.6, y + 3.6); c.quadraticCurveTo(x + 1, y + 5.4, x + 3.6, y + 2.6); c.lineWidth = 1.3; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke();
    },
    susto(c, x, y) {
      for (const s of [-1, 1]) { shape(c, el(x + s * 4.6, y - 0.6, 3, 3.5), '#fff', 1.3); dot(c, x + s * 4.6, y - 0.2, 1.1, OL); }
      shape(c, g => { g.moveTo(x - 3.4, y + 4.6); for (let k = 0; k < 4; k++) g.lineTo(x - 3.4 + (k + 0.5) * 1.7, y + (k % 2 ? 4.6 : 3.4)); g.lineTo(x + 3.4, y + 4.6); }, null, 1.3);
    },
    llanto(c, x, y) {
      for (const s of [-1, 1]) arco(c, x + s * 4.4, y - 0.4, 2, 0.3, Math.PI - 0.3);
      for (const s of [-1, 1]) shape(c, g => { g.moveTo(x + s * 4.4 - 1, y + 1.2); g.quadraticCurveTo(x + s * 5, y + 6, x + s * 4.6, y + 9); g.lineTo(x + s * 3.4, y + 9); g.quadraticCurveTo(x + s * 3.8, y + 5, x + s * 4.4 + 0.2, y + 1.2); g.closePath(); }, '#8fe3ff', 0.7);
      shape(c, g => { g.moveTo(x - 2.8, y + 6); g.quadraticCurveTo(x, y + 2.6, x + 2.8, y + 6); g.closePath(); }, '#7a1f3d', 1.1);
    },
    decidido(c, x, y) {
      for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y, 1.9, 2.3), OL, 0); dot(c, x + s * 4.4 + 0.7, y - 1, 0.7, '#fff'); line(c, [x + s * 2.2, y - 3.4, x + s * 6.8, y - 4.6], OL, 1.5); }
      line(c, [x - 2.4, y + 4, x + 2.4, y + 4], OL, 1.4);
    },
    enfado(c, x, y) {
      for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y + 0.4, 1.9, 2.1), OL, 0); line(c, [x + s * 2, y - 2.4, x + s * 7, y - 4.4], OL, 1.7); }
      shape(c, g => { g.moveTo(x - 3, y + 6); g.quadraticCurveTo(x, y + 3, x + 3, y + 6); g.closePath(); }, '#7a1f3d', 1.1);
      for (const [dx, dy] of [[9, -8], [11, -5]]) line(c, [x + dx, y + dy, x + dx + 2.6, y + dy - 1.4], '#ff4b5c', 1.4);
    },
    inocente(c, x, y) {
      for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y - 0.5, 1.9, 2.5), OL, 0); dot(c, x + s * 4.4 - 0.6, y - 1.8, 0.7, '#fff'); }
      colorete(c, x, y); shape(c, el(x + 1, y + 4.2, 1.5, 1.5), '#7a1f3d', 1.1);
    },
    loca(c, x, y, t = 0) {      // la espiral de CrazyBunny en los dos ojos y la boca de risa
      for (const s of [-1, 1]) { c.beginPath(); for (let q = 0; q < 3.4 * Math.PI; q += 0.3) { const r = 0.24 * q; c.lineTo(x + s * 4.4 + Math.cos(q * s + t) * r, y - 0.5 + Math.sin(q * s + t) * r); } c.strokeStyle = '#8a2bff'; c.lineWidth = 1.3; c.stroke(); }
      bocaAbierta(c, x, y, 3.6, 4.6); shape(c, rr(x - 1.6, y + 2.6, 3.2, 2.2, 0.4), '#fff', 0.8);
    },
  };

  // ---------- cositas de alrededor ----------
  const gota = (c, x, y, s = 1) => shape(c, g => { g.moveTo(x, y - 3.4 * s); g.quadraticCurveTo(x + 2.4 * s, y, x, y + 1.6 * s); g.quadraticCurveTo(x - 2.4 * s, y, x, y - 3.4 * s); g.closePath(); }, '#8fe3ff', 1.1);
  const rayitas = (c, x, y, a, n = 3, col = OL) => { for (let k = 0; k < n; k++) { const b = a + (k - (n - 1) / 2) * 0.45; line(c, [x + Math.cos(b) * 3, y + Math.sin(b) * 3, x + Math.cos(b) * 7, y + Math.sin(b) * 7], col, 1.6); } };
  const estrella = (c, x, y, r, col = '#ffcb3d') => shape(c, g => starPath(g, x, y, r, r * 0.45), col, 1.3);
  const confeti = (c, pts) => { const cols = ['#ff4b5c', '#ffcb3d', '#39d5e8', '#7ee04a', '#ff6fb5']; pts.forEach(([x, y, a], i) => { c.save(); c.translate(x, y); c.rotate(a); shape(c, rr(-1.6, -0.8, 3.2, 1.6, 0.3), cols[i % cols.length], 0.8); c.restore(); }); };
  const nube = (c, x, y, s) => { for (const [dx, dy, r] of [[-5, 0, 3.4], [0, -1.6, 4.2], [5, 0, 3.4], [1, 1.6, 3.4]]) shape(c, el(x + dx * s, y + dy * s, r * s, r * s), '#e6e2ee', 1.2); };
  const carta = (c, x, y, a = 0, s = 1, rota = false) => {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); shape(c, rr(-5, -7, 10, 14, 1.2), '#fff6ea', 1.6); c.fillStyle = '#ff4b5c'; c.fillRect(-4.2, -1.6, 8.4, 3.2);
    if (rota) line(c, [-5, -2, -1, 0, -4, 3, 5, 5], OL, 1.2); c.restore();
  };
  const linterna = (c, x, y, a) => {
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.moveTo(4, -3); c.lineTo(22, -9); c.lineTo(22, 9); c.lineTo(4, 3); c.closePath(); c.fillStyle = 'rgba(255,238,150,.55)'; c.fill();
    shape(c, rr(-5, -2.6, 9, 5.2, 1.4), '#3d4063', 1.5); shape(c, rr(3, -3.6, 3, 7.2, 1), '#ffcb3d', 1.4); c.restore();
  };
  const planta = (c, x, y, s = 1) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (const [a, l] of [[-2.2, 13], [-1.6, 16], [-1.0, 13], [-1.9, 10], [-1.3, 11]]) { c.save(); c.rotate(a + Math.PI / 2); shape(c, el(0, -l / 2 - 2, 3, l / 2), '#4fae2a', 1.4); c.restore(); }
    shape(c, poly(-6, -2, 6, -2, 4.4, 8, -4.4, 8), '#d9733b', 1.6); shape(c, rr(-7, -3.6, 14, 3.4, 1), '#e88a4f', 1.4); c.restore();
  };
  const caja = (c, x, y) => {      // la caja de cartón del despedido
    shape(c, poly(x - 9, y - 6, x + 9, y - 6, x + 8, y + 6, x - 8, y + 6), '#c99a62', 1.6);
    shape(c, poly(x - 9, y - 6, x - 12, y - 10, x + 6, y - 10, x + 9, y - 6), '#d9ad74', 1.4);
    planta(c, x - 3, y - 7, 0.5); shape(c, rr(x + 1, y - 13, 5, 7, 0.8), '#fff', 1.1);
  };
  const reloj = (c, x, y) => { shape(c, el(x, y, 7, 7), '#fff6ea', 1.8); line(c, [x, y, x, y - 4.6], OL, 1.4); line(c, [x, y, x + 3.4, y + 1], OL, 1.4); dot(c, x, y, 1, '#ff4b5c'); for (const s of [-1, 1]) shape(c, el(x + s * 4.4, y - 7, 2.2, 1.6), '#ffcb3d', 1.1); };
  const taza = (c, x, y) => { shape(c, rr(x - 3.6, y - 4, 7.2, 8, 1.4), '#fff', 1.4); c.beginPath(); c.arc(x + 4, y, 2, -1.2, 1.2); c.lineWidth = 1.2; c.strokeStyle = OL; c.stroke(); for (const d of [-1.4, 1.4]) { c.beginPath(); c.moveTo(x + d, y - 5.4); c.quadraticCurveTo(x + d + 1.6, y - 8, x + d, y - 10.4); c.strokeStyle = '#c3cbe0'; c.lineWidth = 1.1; c.stroke(); } };
  const trebol = (c, x, y) => { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; shape(c, el(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2.6, 2.6), '#7ee04a', 1.2); } line(c, [x, y + 2, x + 1.6, y + 7], '#3f9a2a', 1.3); };
  const brocha = (c, x, y, a, col = '#ff6fb5') => { c.save(); c.translate(x, y); c.rotate(a); shape(c, rr(-1.2, -2, 2.4, 12, 1), '#d9a25b', 1.3); shape(c, rr(-3, -7, 6, 5.4, 1), '#c3cbe0', 1.3); shape(c, rr(-3, -11, 6, 4.6, 1.6), col, 1.3); c.restore(); };
  const lupa = (c, x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); line(c, [0, 0, 0, 9], OL, 4); line(c, [0, 0.6, 0, 8.4], '#d9a25b', 2); shape(c, el(0, -5, 5, 5), 'rgba(191,238,250,.75)', 1.8); c.restore(); };
  const zanahoria = (c, x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); shape(c, poly(-2.6, -6, 2.6, -6, 0, 9), '#ff8a2b', 1.4); for (const b of [-0.4, 0, 0.4]) { c.save(); c.translate(0, -6); c.rotate(b); shape(c, el(0, -4, 1.3, 3.6), '#4fae2a', 1); c.restore(); } c.restore(); };
  const signo = (c, s, x, y, tam = 10, col = '#ffcb3d') => otxt(c, s, x, y, tam, col);
  const nota = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); shape(c, el(0, 0, 2.2, 1.7, -0.4), '#fff6ea', 1.1); line(c, [2, -0.6, 2, -8, 5, -6.6], OL, 1.3); c.restore(); };
  const fantasma = (c, extra) => { c.save(); c.translate(-42, -79.8); ARD.fantasma(c, 84, 'galleta', 0.6); c.restore(); if (extra) extra(c); };
  const AYUDAS = { mano, poseDe, galleta, CARAS, gota, rayitas, estrella, confeti, nube, carta, linterna, planta, caja, reloj, taza, trebol, brocha, lupa, zanahoria, signo, nota, fantasma, shape, el, rr, poly, line, dot, otxt, OL };

  // ---------- la pegatina: el dibujo, el borde blanco recortado y la sombra ----------
  const lienzo = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
  function dilata(src, r, color) {
    const k = lienzo(src.width, src.height), g = k.getContext('2d');
    for (let a = 0; a < T; a += T / 24) g.drawImage(src, Math.cos(a) * r, Math.sin(a) * r);
    g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, k.width, k.height); return k;
  }
  function arte(c, def, U) {
    c.save(); c.translate(U * 60, U * 96); c.scale(U * 1.25, U * 1.25); if (def.giro) c.rotate(def.giro);
    if (def.especial) def.especial(c, AYUDAS);
    else {
      const pose = poseDe(def.g);
      if (def.detras) def.detras(c, pose, AYUDAS);
      galleta(c, def.g);
      if (def.mas) def.mas(c, pose, AYUDAS);
    }
    c.restore();
    // el cartel, un poco torcido: cada uno lo lee en su idioma
    c.save(); c.translate(U * 60, U * 104); c.rotate(-0.06);
    const txt = tr(def.tag), tam = U * (txt.length > 13 ? 10 : txt.length > 10 ? 11.5 : 13);
    c.font = tam + 'px ' + LETRA_GORDA; const tw = Math.min(U * 110, c.measureText(txt).width + U * 12);
    shape(c, rr(-tw / 2, -U * 8.5, tw, U * 16, U * 5), OL, 0);
    otxt(c, txt, 0, U * 0.6, tam, def.col || '#ffcb3d', U * 102);
    c.restore();
  }
  // pinta la pegatina en el lienzo k (cuadrado), con su borde blanco y su sombra
  function pinta(k, def) {
    const S = k.width, U = S / 120, a = lienzo(S, S);
    try { arte(a.getContext('2d'), def, U); } catch (e) { console.warn('[pegatina]', e); }
    const c = k.getContext('2d'); c.clearRect(0, 0, S, S);
    c.drawImage(dilata(a, U * 5, 'rgba(20,10,40,.35)'), 0, U * 2.6);
    c.drawImage(dilata(a, U * 5, '#ffffff'), 0, 0);
    c.drawImage(a, 0, 0);
  }
  return { pinta, AYUDAS };
})();

;
// Fans of Rouflage · PEG_CHAT (datos, 2 de 2): las pegatinas del chat (PEG_CHAT; sustituyen al chat escrito: 23-10-2026) y sus PAQUETES, que son lo que se
// consigue: el Básico al empezar, Becarios y Colados en la tienda (250 Acciones), Fantasmas en el pase gratis y los de los conjuntos del Rumble en la
// tienda (320). Un paquete puede llevar `conj: { id, txt }`: más barato si tienes ese conjunto del Rumble (lo cobra así también el servidor,
// 84-rouflage-pegatinas-conjunto.sql); CrazyBunny y SlyFox no lo llevan porque sus conjuntos los tiene todo el mundo al empezar. En el armario salen en la pestaña «Pegatinas» (album: no se llevan puestas; las de tus paquetes salen todas en el chat).
// Cada pegatina tiene un NÚMERO fijo (n) que es lo que viaja por la red (como las frases rápidas): NUNCA se cambia ni se reutiliza el de otra. El
// servidor sabe de qué paquete es cada número (tablas_juego, «pegatinas»: herramientas/rouflage/rouflage_datos.js) y no deja mandar una que no tienes.
// pegLienzo(n, lado) da la pegatina dibujada (se dibuja una vez y se guarda); pegMias() las tuyas, por paquetes.
'use strict';
const PEG_PAQUETES = (() => {
  const g = (pose, cara, o = {}) => Object.assign({ pose, cara: cara && PEG_DIB.AYUDAS.CARAS[cara] }, o);
  const BEC = { cabeza: 'gorra', color: '#dbe9ff' };
  const BUNNY = { cabeza: 'bunny', espalda: 'capa', ojos: 'espiral', boca: 'conejo' }, FOX = { cabeza: 'orejasFox', espalda: 'colaFox', ojos: 'foxgafas' };
  return [
    { id: 'basico', n: 'Básico', r: 'comun', de: 'base', txt: 'Al empezar', peg: [
      { n: 100, tag: '¡HOLA!', g: g({ brazoD: -1.1, brazoI: 0.05 }, 'feliz'), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.rayitas(c, x + 2, y - 2, -0.6, 3); } },
      { n: 101, tag: '¡LISTO!', col: '#7ee04a', g: g({ brazoI: 1.0, brazoD: -0.9, piernaI: 0.15, piernaD: -0.15 }, 'feliz'), mas: (c, p, A) => { A.estrella(c, -22, -52, 4.2); A.estrella(c, 24, -56, 3.4, '#39d5e8'); A.estrella(c, 20, -36, 2.4, '#ff6fb5'); } },
      { n: 102, tag: 'JAJAJA', giro: -0.12, g: g({ brazoI: -1.3, brazoD: 1.6, dy: 1 }, 'risa'), mas: (c, p, A) => { A.otxt(c, 'JA', -22, -56, 9, '#ffcb3d'); A.otxt(c, 'JA', 23, -48, 8, '#ffcb3d'); } },
      { n: 103, tag: '¡SUERTE!', col: '#7ee04a', g: g({ brazoD: -1.4 }, null, { ojos: 'guino', boca: 'lengua' }), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.trebol(c, x + 1, y - 5); A.estrella(c, x + 9, y - 9, 2.2); } },
      { n: 104, tag: '¿EMPEZAMOS?', col: '#39d5e8', g: g({ brazoD: -1.3 }, 'picara'), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.reloj(c, x + 4, y - 6); A.signo(c, '?', -20, -56, 9); } },
      { n: 105, tag: '¡BUENA PARTIDA!', g: g({ brazoI: 1.15, brazoD: -1.05 }, 'risa', { cabeza: 'fiesta' }), mas: (c, p, A) => A.confeti(c, [[-24, -50, 0.4], [22, -60, -0.6], [-18, -30, 1.1], [26, -34, 0.2], [-8, -70, -0.3], [12, -24, 0.9]]) },
      { n: 106, tag: 'UN MOMENTO', col: '#fff6ea', g: g({ brazoI: 1.25, brazoD: 0.9 }, 'inocente'), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.taza(c, x + 2, y); } },
      { n: 107, tag: 'ME VOY', col: '#ff9f80', giro: 0.06, g: g({ piernaI: 0.45, piernaD: -0.45, brazoI: -0.5, brazoD: 0.5 }, 'llanto'), mas: (c, p, A) => { A.caja(c, 0, -22); A.nube(c, -22, -6, 0.9); } },
    ] },
    { id: 'becarios', n: 'Pegatinas de becario', r: 'epica', de: 'tienda', txt: 250, peg: [
      { n: 110, tag: '¡TE VEO!', col: '#7fc8ff', giro: -0.05, g: g({ brazoD: -0.2 }, 'decidido', BEC), detras: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.linterna(c, x - 2, y, -0.5); }, mas: (c, p, A) => A.signo(c, '!', -18, -60, 10) },
      { n: 111, tag: '¡DESPEDIDO!', col: '#ff4b5c', g: g({ brazoD: -1.25 }, 'picara', BEC), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.carta(c, x + 6, y - 4, 0.35, 1.15); A.rayitas(c, x + 9, y - 10, -0.6, 3, '#ffcb3d'); } },
      { n: 112, tag: 'UPS, ERA UNA PLANTA', col: '#7ee04a', g: g({ brazoI: -1.6, brazoD: 0.1 }, 'susto', BEC), mas: (c, p, A) => { A.planta(c, 22, -9, 1.25); A.gota(c, -14, -52, 1.2); A.gota(c, -18, -44, 0.9); } },
      { n: 113, tag: '¿DÓNDE ESTÁIS?', col: '#ffcb3d', giro: 0.05, g: g({ brazoD: -0.9, piernaI: 0.2, piernaD: -0.1 }, 'picara', BEC), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.lupa(c, x + 2, y - 4, 0.5); A.signo(c, '?', -20, -58, 9); A.signo(c, '?', -26, -46, 7, '#7fc8ff'); } },
    ] },
    { id: 'colados', n: 'Pegatinas de colado', r: 'epica', de: 'tienda', txt: 250, peg: [
      { n: 120, tag: '¿QUIÉN, YO?', g: g({ brazoI: -1.13, brazoD: 2.07 }, 'inocente', { color: '#7fb8c9', manchas: c => { c.fillStyle = '#5c9db0'; for (let y = -70; y < 10; y += 8) c.fillRect(-30, y, 60, 3); c.fillStyle = '#e8d27a'; c.beginPath(); c.ellipse(10, -22, 6, 4, 0, 0, Math.PI * 2); c.fill(); } }), mas: (c, p, A) => { A.nota(c, -20, -54); A.nota(c, 21, -60, 0.8); } },
      { n: 121, tag: 'NI ME VES', col: '#7ee04a', especial: (c, A) => {
        const pose = { brazoI: -1.13, brazoD: 2.07, piernaI: -0.1, piernaD: 0.1 }, rayas = (y0, col) => { c.fillStyle = col; for (let y = -66; y < 2; y += 10) c.fillRect(-34, y + y0, 68, 4); };
        c.save(); c.beginPath(); c.rect(-34, -70, 68, 72); c.clip();
        A.shape(c, A.rr(-34, -70, 68, 72, 6), '#e8d27a', 0); rayas(0, '#d8bf62');
        c.beginPath(); trazaPiezas(c, pose); c.fillStyle = '#e4cd73'; c.fill(); c.save(); c.beginPath(); trazaPiezas(c, pose); c.clip(); rayas(1, '#d4bb5e'); c.restore();
        c.beginPath(); trazaPiezas(c, pose); c.setLineDash([2, 3]); c.lineWidth = 0.8; c.strokeStyle = 'rgba(32,16,44,.25)'; c.stroke(); c.setLineDash([]);
        A.CARAS.picara(c, 2, -41.5); c.restore();
        c.beginPath(); c.roundRect(-34, -70, 68, 72, 6); c.lineWidth = 3; c.strokeStyle = A.OL; c.stroke();
      } },
      { n: 122, tag: '¡CORRE!', col: '#ff4b5c', giro: 0.14, g: g({ piernaI: 0.9, piernaD: -0.9, brazoI: 0.9, brazoD: -0.9 }, 'susto'), mas: (c, p, A) => { A.nube(c, -20, -4, 1); A.nube(c, -27, -12, 0.7); for (const y of [-40, -30, -20]) A.line(c, [-30, y, -20, y], A.OL, 1.6); A.gota(c, 15, -55, 1.1); } },
      { n: 123, tag: '¡QUÉ ARTE!', col: '#ff6fb5', g: g({ brazoD: -1.2, brazoI: 0.3 }, 'feliz', { manchas: c => { for (const [x, y, r, col] of [[-6, -20, 6, '#39d5e8'], [7, -28, 5, '#ffcb3d'], [-2, -12, 4, '#7ee04a'], [9, -14, 4, '#ff6fb5'], [-9, -48, 4, '#ff4b5c']]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0.4, 0, Math.PI * 2); c.fill(); } } }), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.brocha(c, x + 1, y - 2, 0.5); A.estrella(c, -22, -54, 3.4); A.estrella(c, 24, -66, 2.6, '#39d5e8'); } },
    ] },
    { id: 'fantasmas', n: 'Pegatinas de fantasma', r: 'rara', de: 'gratis', txt: 'Pase gratis · nv 14', peg: [
      { n: 130, tag: 'BUUU', col: '#b6c8ff', especial: (c, A) => A.fantasma(c, c => { for (const [x, y, r] of [[-24, -58, 3], [24, -48, 2.4]]) A.shape(c, A.el(x, y, r, r * 1.3), 'rgba(182,200,255,.8)', 1.1); }) },
      { n: 131, tag: '¡VENGANZA!', col: '#ff4b5c', especial: (c, A) => A.fantasma(c, c => { A.carta(c, 20, -40, 0.5, 1.1, true); A.signo(c, '!', -22, -58, 11, '#ff4b5c'); A.rayitas(c, -18, -40, Math.PI, 3, '#ff4b5c'); }) },
      { n: 132, tag: 'NI FINIQUITO', col: '#8fe3ff', especial: (c, A) => A.fantasma(c, c => { A.gota(c, -6, -34, 1.1); A.gota(c, 10, -32, 1); A.shape(c, A.rr(14, -22, 12, 8, 1.5), '#c99a62', 1.4); A.line(c, [16, -18, 24, -18], A.OL, 1); A.signo(c, '0', 20, -30, 7, '#ffcb3d'); }) },
      { n: 133, tag: '¡ÁNIMO, VIVOS!', col: '#7ee04a', especial: (c, A) => A.fantasma(c, c => { A.confeti(c, [[-22, -56, 0.4], [24, -60, -0.5], [-26, -32, 1], [26, -30, 0.3]]); A.estrella(c, -16, -66, 3); A.estrella(c, 18, -70, 2.4, '#39d5e8'); }) },
    ] },
    { id: 'bunny', n: 'Pegatinas de CrazyBunny', r: 'epica', de: 'tienda', txt: 320, peg: [
      { n: 140, tag: '¡ZANAHORIAAA!', col: '#ff9f80', g: g({ brazoI: 0.9, brazoD: -1.1 }, null, BUNNY), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.zanahoria(c, x + 2, y - 6, 0.5); A.estrella(c, -22, -60, 3); } },
      { n: 141, tag: '¡LOCURAAA!', col: '#ff6fb5', giro: -0.08, g: g({ brazoI: 1.0, brazoD: -0.9, piernaI: 0.4, piernaD: -0.4 }, 'loca', { cabeza: 'bunny', espalda: 'capa' }), mas: (c, p, A) => { A.estrella(c, -24, -40, 3.4); A.estrella(c, 26, -46, 3, '#39d5e8'); A.estrella(c, 14, -70, 2.6, '#ff6fb5'); } },
      { n: 142, tag: 'JIJIJI', col: '#ffcb3d', g: g({ brazoI: -1.5, brazoD: 1.9 }, 'risa', { cabeza: 'bunny', espalda: 'capa' }), mas: (c, p, A) => { A.otxt(c, 'JI', -22, -50, 8, '#ff9f80'); A.otxt(c, 'JI', 24, -58, 8, '#ff9f80'); } },
      { n: 143, tag: '¡AL ATAQUE!', col: '#ff4b5c', giro: 0.1, g: g({ piernaI: 0.8, piernaD: -0.8, brazoD: -0.5, brazoI: 0.9 }, 'decidido', { cabeza: 'bunny', espalda: 'capa' }), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.zanahoria(c, x + 5, y - 1, -1.2); A.nube(c, -22, -4, 0.9); } },
    ] },
    { id: 'fox', n: 'Pegatinas de SlyFox', r: 'epica', de: 'tienda', txt: 320, peg: [
      { n: 150, tag: 'DEMASIADO LISTO', col: '#ff9f80', g: g({ brazoI: -1.13, brazoD: 1.6 }, null, FOX), mas: (c, p, A) => A.estrella(c, 20, -62, 3) },
      { n: 151, tag: 'PLAN PERFECTO', col: '#ffcb3d', g: g({ brazoI: -1.75, brazoD: 2.3 }, null, Object.assign({ boca: 'sonrisa' }, FOX)), mas: (c, p, A) => { A.estrella(c, -22, -60, 3); A.estrella(c, 22, -62, 2.6, '#39d5e8'); A.rayitas(c, 0, -20, Math.PI / 2, 3, '#ffcb3d'); } },
      { n: 152, tag: '¡TE PILLÉ!', col: '#ff4b5c', g: g({ brazoD: -0.35, piernaI: 0.2 }, null, Object.assign({ boca: 'o' }, FOX)), mas: (c, p, A) => { const [x, y] = A.mano(p, 'brazoD'); A.rayitas(c, x + 3, y, 0, 3, '#ffcb3d'); A.signo(c, '!', -20, -60, 11, '#ff4b5c'); } },
      { n: 153, tag: 'JE, JE', col: '#7ee04a', giro: -0.06, g: g({ brazoI: -1.3, brazoD: 1.5 }, 'picara', { cabeza: 'orejasFox', espalda: 'colaFox' }), mas: (c, p, A) => { A.otxt(c, 'JE', -22, -54, 8, '#7ee04a'); A.otxt(c, 'JE', 23, -60, 7, '#7ee04a'); } },
    ] },
  ];
})();
const PEG_CHAT = {};      // número → { n, tag, …, paquete }
for (const pq of PEG_PAQUETES) for (const p of pq.peg) PEG_CHAT[p.n] = Object.assign(p, { paquete: pq.id });

// la pegatina dibujada, a un tamaño (en píxeles de verdad); se guarda para no volver a dibujarla
const _pegCache = new Map();
function pegLienzo(n, lado = 240) {
  const def = PEG_CHAT[n]; if (!def) return null;
  const k = `${n}:${lado}:${IDIOMA_RF}`; let cv = _pegCache.get(k);
  if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = lado; PEG_DIB.pinta(cv, def); _pegCache.set(k, cv); }
  return cv;
}
// las letras de los carteles tardan en llegar: al llegar, se vuelven a dibujar
if (document.fonts && document.fonts.load) document.fonts.load('40px "Luckiest Guy"').then(() => _pegCache.clear()).catch(() => {});
function pegImagen(n, lado = 240) { const cv = pegLienzo(n, lado); if (!cv) return ''; try { return cv._url || (cv._url = cv.toDataURL('image/png')); } catch (_) { return ''; } }      // la imagen (para <img>), hecha una sola vez
const pegPaquete = id => PEG_PAQUETES.find(p => p.id === id);
const pegTienePaquete = pq => { const it = arItem('pegatinas', pq.id); return !!it && arTiene('pegatinas', it); };
// las tuyas, por paquetes (el Básico siempre)
function pegMias() { return PEG_PAQUETES.filter(pegTienePaquete); }
const pegTengo = n => { const p = PEG_CHAT[n]; return !!p && pegTienePaquete(pegPaquete(p.paquete)); };

// ---------- en el armario: la pestaña «Pegatinas» (cada paquete es una cosa que se consigue) ----------
(() => {
  // el icono: la primera pegatina del paquete; en grande (la vista del armario), cuatro
  const icono = pq => (c, w) => {
    const ns = pq.peg.map(p => p.n);
    if (w < 110) { const cv = pegLienzo(ns[0], 128); if (cv) c.drawImage(cv, 0, 0, w, w); return; }
    ns.slice(0, 4).forEach((n, i) => { const cv = pegLienzo(n, 160); if (cv) c.drawImage(cv, (i % 2) * w / 2, Math.floor(i / 2) * w / 2, w / 2, w / 2); });
  };
  const items = PEG_PAQUETES.map(pq => ({ id: pq.id, n: pq.n, r: pq.r, de: pq.de, txt: pq.txt, conj: pq.conj || null, x: icono(pq) }));      // conj: con ese conjunto del Rumble, a mitad de precio (arPrecio)
  CATALOGO_AR.push({ id: 'pegatinas', nombre: 'Pegatinas del chat', corto: 'Pegatinas', nota: 'Se mandan en el chat de la sala y de fantasma. Un paquete trae todas las suyas', album: true, items });
})();

;
// Fans of Rouflage · ARMARIO y PERFIL: dos pantallas del menú del título. En el armario se viste la galleta con lo del catálogo
// (armario-datos.js): tocar una cosa te la prueba; si es tuya, se queda puesta. Un conjunto se pone entero. En el perfil están tu galleta
// con su marco, tu título y lo que llevas coleccionado, y un botón de pruebas para desbloquearlo todo (se quitará en el juego final).
// Lo puesto se guarda en SAVE.armario y se ve en MI ESCENARIO (escenario.js: `ropaDe()` es lo que se le pone a tu galleta).
// Desde la 0.2.26 lo ve todo el mundo (antes solo la alfa y desarrollo): armarioVisible lo deja encendido y sigue siendo el interruptor de todo lo que cuelga de él (diario, economía, tienda, habitación, ropa en partida).
'use strict';
const ARMARIO = { cat: 'conjuntos', sel: null, prueba: null, desde: 'titulo' };
function armarioVisible() { return true; }
function armarioEstado() {
  if (!SAVE.armario) SAVE.armario = { tengo: [], puesto: {}, todo: false };
  const a = SAVE.armario, p = a.puesto;
  if (typeof SAVE.migas === 'number') { SAVE.gotas = (SAVE.gotas || 0) + SAVE.migas; delete SAVE.migas; }      // las monedas se llamaban Migas y Purpurina
  if (typeof SAVE.purpurina === 'number') { SAVE.acciones = (SAVE.acciones || 0) + SAVE.purpurina; delete SAVE.purpurina; }
  if (p.papel === 'monopoly') p.papel = 'arcoiris';      // el billete de Monopoly se quitó: ahora es el papel arcoíris
  { const i = a.tengo.indexOf('papel:monopoly'); if (i >= 0) a.tengo[i] = 'papel:arcoiris'; }
  if (p.mascotas === undefined) p.mascotas = 'conejo';      // todos empiezan con su mascota puesta; desde el 23-10-2026 se puede quitar (NADA, como en la cabeza: queda null)
  for (const cat of CATALOGO_AR) if (cat.conjuntos || arMira(cat)) continue; else if (!(cat.id in p)) p[cat.id] = cat.vacio ? null : cat.items[0].id;   // la galleta empieza con la cara de la campaña y sin adornos
  if (a.todo && !arPruebasVisibles()) {      // un DESBLOQUEAR TODO que se coló fuera de la alfa (con ?dev=1): ya no vale, y lo puesto que no es tuyo se quita
    a.todo = false;
    for (const cat of CATALOGO_AR) { if (cat.conjuntos || arMira(cat)) continue; const it = arItem(cat.id, p[cat.id]); if (it && !arTiene(cat.id, it)) p[cat.id] = cat.vacio ? null : cat.items[0].id; }
  }
  return a;
}
const arCat = id => CATALOGO_AR.find(c => c.id === id);
const arMira = cat => !!(cat && (cat.sala || cat.album));      // lo que no se lleva puesto: los escenarios y muebles (sala) y los paquetes de pegatinas (album)
const arItem = (cat, id) => { const c = arCat(cat); return c && id ? c.items.find(x => x.id === id) || null : null; };
function arTiene(cat, it) {
  const a = armarioEstado(); if ((a.todo && arPruebasVisibles()) || it.de === 'base' || a.tengo.includes(cat + ':' + it.id)) return true;
  if (it.de === 'conjunto') { const cj = arCat('conjuntos').items.find(k => Object.values(k.piezas).includes(it.id) && k.piezas[cat] === it.id); return !!cj && arTiene('conjuntos', cj); }   // una pieza de conjunto es tuya si lo es el conjunto
  return false;
}
function arCuenta() { let t = 0, n = 0; for (const c of CATALOGO_AR) for (const it of c.items) { n++; if (arTiene(c.id, it)) t++; } return [t, n]; }
// ¿llevas puesto este conjunto entero?
function arConjuntoPuesto(cj) { const p = armarioEstado().puesto; return Object.keys(cj.piezas).every(cat => (p[cat] || null) === (cj.piezas[cat] || null)); }
// lo que se le pone a la galleta (para ARD.vestida y para el personaje): lo puesto y, encima, lo que te estás probando
function ropaDe(prueba) {
  const p = Object.assign({}, armarioEstado().puesto);
  if (prueba) { if (prueba.cat === 'conjuntos') Object.assign(p, prueba.it.piezas); else p[prueba.cat] = prueba.it ? prueba.it.id : null; }
  return ropaDeIds(p);
}
// lo mismo a partir de los ids (lo tuyo o lo que manda otro jugador por la red): ojos, boca, papel, cabeza, espalda, los colores del humo y el fantasma
function ropaDeIds(p) {
  const v = cat => { const it = arItem(cat, p[cat]); return it ? it.v : null; }, h = arItem('humo', p.humo), l = arItem('linterna', p.linterna), t = arItem('titulos', p.titulos);
  return { ojos: ARD.OJOS[v('ojos')] || null, boca: ARD.BOCAS[v('bocas')] || null, papel: v('papel') || 'blanco', cabeza: v('cabeza'), espalda: v('espalda'),
    humo: (h && h.x && h.x.colores) || null, fantasma: arItem('fantasma', p.fantasma) ? p.fantasma : null,
    silbido: arItem('silbido', p.silbido) ? p.silbido : null, congelar: arItem('congelar', p.congelar) ? p.congelar : null, sello: arItem('sello', p.sello) ? p.sello : null,
    linterna: (l && l.x && l.x.color) ? { color: l.x.color, borde: l.x.borde } : null, marco: arItem('marcos', p.marcos) ? p.marcos : null,
    titulo: (t && t.x && t.x.texto) ? { texto: t.x.texto, color: t.x.color } : null, gesto: arItem('gestos', p.gestos) ? p.gestos : null, mascota: arItem('mascotas', p.mascotas) ? p.mascotas : null, ids: p };
}
// EN LA PARTIDA (de momento, como el armario, solo en la alfa y en desarrollo): lo que va en el cuerpo, el humo, el fantasma y el papel (el camaleón lo lleva
// mientras anda: al congelarse o abrir el pincel vuelve a ser un lienzo en blanco, así que no cambia el camuflaje; el becario lo lleva siempre). Contra bots se lo pone tu personaje; en el PvP viaja a los demás en un aviso `rp` (pvp-sync.js) y cada uno lo dibuja.
const ROPA_PARTIDA = ['papel', 'ojos', 'bocas', 'cabeza', 'espalda', 'humo', 'fantasma', 'silbido', 'congelar', 'sello', 'linterna', 'marcos', 'titulos', 'gestos', 'mascotas'];      // (lo de la tanda 2 se dibuja en armario-partida.js)
function ropaPartida() {
  if (!armarioVisible()) return null;
  const p = armarioEstado().puesto, r = {};
  for (const k of ROPA_PARTIDA) if (p[k]) r[k] = p[k];
  return r;
}
// se lo pone a un personaje de la partida: pasa a ser la galleta (tipo fan) con sus adornos; la piel (la pintura) no se toca. Solo se aceptan cosas que existen
function vistePartida(e, ids) {
  if (!e || !ids || typeof ids !== 'object') return;
  const p = {}; for (const k of ROPA_PARTIDA) if (typeof ids[k] === 'string' && arItem(k, ids[k])) p[k] = ids[k];
  e.tipo = 'fan'; e.ropa = ropaDeIds(p);
  if (e.clase === 'cazador' || (!['cuenta', 'caza', 'fin'].includes(J.fase) && !e.congelado && !e.pintado)) ponPapel(e);      // el colado, solo antes de empezar a pintarse
}
// los adornos del «fan» (la galleta vestida con el armario, tipo 'fan'): lo que diga su ropa, en las medidas de la galleta. Los usa pintaAlubia
// (alubia.js) en la partida, en MI ESCENARIO y en los fantasmas. Antes estaba en habitacion.js, que ya no existe.
ADORNOS.fan = {
  detras(c, e) { const r = e.ropa; if (r && r.espalda && ARD.ESPALDAS[r.espalda]) ARD.ESPALDAS[r.espalda](c); },
  delante(c, e) { const r = e.ropa; if (r && r.cabeza && ARD.CABEZAS[r.cabeza]) ARD.CABEZAS[r.cabeza](c); },
};
// el papel como piel: su color y, si tiene, su dibujo
function ponPapel(e) {
  const papel = (e.ropa && e.ropa.papel) || 'blanco', postura = e.postura || 'firmes';
  if (papel === 'blanco' && e.clase !== 'cazador') { if (e.papelPuesto) lienzoBlanco(e); return; }
  const [cv, g] = nuevaPiel(e.clase === 'cazador' && papel === 'blanco' ? '#aab4c4' : ARD.COLOR_PAPEL[papel] || BLANCO_PIEL, postura);
  if (ARD.PAPEL[papel]) { g.save(); g.scale(ESC_PIEL, ESC_PIEL); g.translate(PIE_X, PIE_Y); g.beginPath(); trazaAlubia(g, null, postura); g.clip(); ARD.PAPEL[papel](g); g.restore(); }
  e.piel = cv; e.pctx = g; e.papelPuesto = e.clase === 'camaleon'; if (e.pasos) e.pasos.length = 0;
}
// al congelarse o abrir el pincel, el colado vuelve a ser un lienzo en blanco para pintarse
function lienzoBlanco(e) {
  if (!e.papelPuesto) return;
  e.papelPuesto = false; [e.piel, e.pctx] = nuevaPiel(BLANCO_PIEL, e.postura || 'firmes'); if (e.pasos) e.pasos.length = 0;
}
const RAREZA_AR = { comun: 'Común', rara: 'Rara', epica: 'Épica', legend: 'Legendaria' };
// lo que cuestan N Acciones en euros, al precio del paquete pequeño (solo se enseña en la ventana de confirmar la compra: armario-compra.js)
function arEuros(n) { const e = (n / 100 * 0.99).toFixed(2); return IDIOMA_RF === 'en' ? e : e.replace('.', ','); }
// cómo se consigue, en la ficha: lo que se vende, con su precio (lo de la tienda, solo en Acciones: ADR 052; sin euros: esos salen al confirmar)
function arTextoDe(it) {
  const t = it.txt, pr = arPrecio(it); let m;
  if (pr) return (RF.Escaparate.monedas(it).includes('gotas') ? tr('{a} Acciones o {g} Gotas', { a: pr.acciones, g: pr.gotas }) : tr('{a} Acciones · en la tienda', { a: pr.acciones })) + (pr.rebaja ? ' · ' + tr('rebajado por tener el conjunto') : it.conj ? ' · ' + tr('{n} con su conjunto', { n: it.conj.txt }) : '');
  if (typeof t === 'number') return tr('Solo en el gachapón, con Gotas');
  if ((m = /^Pase (gratis|premium) · nv (\d+)$/.exec(t))) return tr(m[1] === 'gratis' ? 'Pase gratis · nv {n}' : 'Pase premium · nv {n}', { n: m[2] });
  if ((m = /^(\d+) Gotas$/.exec(t))) return tr('{n} Gotas', { n: m[1] });
  if ((m = /^Diario · día 7 \(semana (\d)\)$/.exec(t))) return tr('Diario · día 7 (semana {n})', { n: m[1] });
  if ((m = /^Diario · día (\d+)$/.exec(t))) return tr('Diario · día {n}', { n: m[1] });
  if ((m = /^Conjunto (.+)$/.exec(t))) return tr('Conjunto {n}', { n: m[1] });
  if ((m = /^Racha · (\d+) días$/.exec(t))) return tr('Racha de {n} días', { n: m[1] });      // diario.js
  if ((m = /^Trae amigos · (\d+)$/.exec(t))) return +m[1] === 1 ? tr('Trae a 1 amigo') : tr('Trae a {n} amigos', { n: m[1] });      // referidos.js
  return tr(t);
}
// un lienzo nítido (al doble) de w×h en pantalla
function arLienzo(w, h, clase) { const k = document.createElement('canvas'); k.width = w * 2; k.height = h * 2; k.style.width = w + 'px'; k.style.height = h + 'px'; if (clase) k.className = clase; return k; }
function arPinta(k, f) { const c = k.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, k.width, k.height); c.save(); try { f(c, k.width, k.height); } catch (e) { console.warn('[armario]', e); } c.restore(); }

/* ---------- el armario ---------- */
function abreArmario(cat, desde) {
  armarioEstado(); if (cat) ARMARIO.cat = cat; ARMARIO.prueba = null; ARMARIO.sel = null; ARMARIO.desde = desde || 'titulo';
  E('b-ar-volver').textContent = ARMARIO.desde === 'escenario' ? tr('MI ESCENARIO') : tr('VOLVER');
  pantalla('p-armario'); arPintaPestanas(); arPintaTodo();
}
function cierraArmario() { play('select'); if (ARMARIO.desde === 'escenario') fire('rf-abre-escenario'); else irTitulo(); }
function arPintaTodo() { arPintaVista(); arPintaInfo(); arPintaRejilla(); const [t, n] = arCuenta(); E('ar-cuenta').textContent = tr('{t} de {n}', { t, n }); }
function arPintaPestanas() {
  const fila = E('ar-pestanas'); fila.innerHTML = '';
  for (const cat of CATALOGO_AR) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ar-pest' + (cat.id === ARMARIO.cat ? ' activa' : '');
    b.textContent = tr(cat.corto);
    b.onclick = () => { play('select'); ARMARIO.cat = cat.id; ARMARIO.prueba = null; ARMARIO.sel = null; arPintaPestanas(); arPintaTodo(); PINTURA.barre(E('ar-rejilla'), 'naranja'); };      // el brochazo que barre la rejilla (pintura-menus.js)
    fila.appendChild(b);
  }
  const act = fila.querySelector('.activa'); if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function arPintaVista() {
  const cat = arCat(ARMARIO.cat), pr = ARMARIO.prueba;
  cancelAnimationFrame(ARMARIO.rafVista || 0); ARMARIO.rafVista = 0;      // la vista animada de MASCOTAS para antes de que la galleta en movimiento tome el lienzo
  if (!arMueveVista(cat, pr)) arAnimaVista(cat, pr);
  // lo que no se lleva en el cuerpo (humo, silbido, fantasma…): en grande, lo puesto o lo que te estás probando
  const ex = E('ar-extra'); ex.hidden = !!cat.cuerpo; E('ar-vista').hidden = !cat.cuerpo;
  if (!cat.cuerpo) { const it = pr ? pr.it : arMira(cat) ? (ARMARIO.sel && ARMARIO.sel !== 'nada' ? ARMARIO.sel : cat.id === 'escenarios' ? arItem('escenarios', escenarioActual()) : cat.album ? cat.items[0] : null) : arItem(cat.id, armarioEstado().puesto[cat.id]); arPinta(ex, (c, w) => { if (it) it.x(c, w); }); arAnimaExtra(cat, it); }
}
// la galleta quieta con su ropa; en MASCOTAS (Daniel, 5-11-2026: «el colado tapa la mascota»), la galleta se aparta a un lado y la mascota
// va al otro, grande y viva (se repinta cada fotograma mientras se ve); en el resto, un solo dibujo con la mascota delante, a sus pies
function arAnimaVista(cat, pr) {
  const k = E('ar-vista'), ropa = ropaDe(cat.cuerpo ? pr : null), aparte = cat.id === 'mascotas' && !!ropa.mascota;
  const pinta = t => arPinta(k, (c, w, h) => ARD.vestida(c, w, h * .93, Object.assign({ esc: h / 92, mascotaAparte: aparte, t }, ropa)));
  if (!aparte) { pinta(0.6); return; }
  const paso = ahora => { if (E('p-armario').hidden || k.hidden || arCat(ARMARIO.cat) !== cat || ARMARIO.prueba !== pr) { ARMARIO.rafVista = 0; return; } pinta(ahora / 1000); ARMARIO.rafVista = requestAnimationFrame(paso); };
  ARMARIO.rafVista = requestAnimationFrame(paso);
}
// los fantasmas y las mascotas se ven en grande moviéndose (respiran, parpadean, ondean…), no quietos como en su casilla
function arAnimaExtra(cat, it) {
  cancelAnimationFrame(ARMARIO.raf || 0); ARMARIO.raf = 0;
  if (!it || !['fantasma', 'mascotas'].includes(cat.id)) return;
  const ex = E('ar-extra'), paso = ahora => {
    if (E('p-armario').hidden || ex.hidden || arCat(ARMARIO.cat) !== cat) { ARMARIO.raf = 0; return; }
    arPinta(ex, (c, w) => it.x(c, w, ahora / 1000)); ARMARIO.raf = requestAnimationFrame(paso);
  };
  ARMARIO.raf = requestAnimationFrame(paso);
}
function arPintaInfo() {
  const cat = arCat(ARMARIO.cat), a = armarioEstado(), it = arItemMirado(cat, a, ARMARIO.sel);
  const nom = E('ar-nombre'), de = E('ar-de'), est = E('ar-estado');
  E('ar-nota').textContent = tr(cat.nombre) + (cat.nota ? ' · ' + tr(cat.nota) : '');
  if (!it) {
    nom.textContent = cat.conjuntos ? tr('Piezas mezcladas') : cat.sala ? tr('MI ESCENARIO') : tr('Sin nada'); nom.className = '';
    de.textContent = cat.conjuntos ? tr('Toca un conjunto para vestirte entero') : cat.sala ? tr('Toca uno para verlo en grande') : cat.vacio ? tr('La galleta sin adornos, como al empezar') : ''; est.textContent = ''; est.className = 'ar-estado'; arPintaCompra(cat, null); return;
  }
  nom.textContent = tr(it.n); nom.className = 'r-' + it.r;
  de.textContent = tr(RAREZA_AR[it.r]) + ' · ' + arTextoDe(it);
  const tuyo = arTiene(cat.id, it), puesto = arEstaPuesto(cat, a, it);
  est.className = 'ar-estado ' + (puesto ? 'puesto' : tuyo ? 'tuyo' : 'bloq');
  est.textContent = arMira(cat) ? (puesto ? tr('EN TU SALA') : tuyo ? tr('ES TUYO') : tr('AÚN NO ES TUYO')) : puesto ? tr('PUESTO') : tuyo ? tr('ES TUYO') : tr('TE LO ESTÁS PROBANDO');
  arPintaCompra(cat, it);      // el botón COMPRAR y lo que tienes (economia.js)
}
// lo que se enseña en la ficha: lo elegido, o lo que llevas puesto (en un conjunto, el que lleves entero; en las salas y álbumes, lo que se mira)
function arItemMirado(cat, a, sel) {
  if (sel === 'nada') return null;
  if (sel) return sel;
  if (cat.conjuntos) return cat.items.find(arConjuntoPuesto) || null;
  if (!arMira(cat)) return arItem(cat.id, a.puesto[cat.id]);
  if (cat.id === 'escenarios') return arItem('escenarios', escenarioActual());
  return cat.album ? cat.items[0] : null;
}
// ¿lo lleva puesto? (en las salas, el escenario actual; en conjuntos, el conjunto entero)
const arEstaPuesto = (cat, a, it) => (arMira(cat) ? cat.id === 'escenarios' && escenarioActual() === it.id : cat.conjuntos ? arConjuntoPuesto(it) : a.puesto[cat.id] === it.id);
function arPintaRejilla() {
  const cat = arCat(ARMARIO.cat), a = armarioEstado(), rej = E('ar-rejilla'); rej.innerHTML = '';
  const casilla = (it, tuyo, puesto, alTocar, dibuja, nombre, rar) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ar-casilla r-' + rar + (puesto ? ' puesto' : '') + (tuyo ? '' : ' bloq') + (ARMARIO.sel === it ? ' sel' : '');
    const k = arLienzo(64, 64); arPinta(k, dibuja); b.appendChild(k);
    const s = document.createElement('small'); s.textContent = nombre; b.appendChild(s);
    if (!tuyo) { const cd = arLienzo(22, 22, 'ar-candado'); arPinta(cd, (c, w) => ARD.ICONOS.candado(c, w)); b.appendChild(cd); }
    b.onclick = alTocar; rej.appendChild(b);
  };
  if (cat.vacio) casilla('nada', true, a.puesto[cat.id] === null, () => { play('select'); a.puesto[cat.id] = null; ARMARIO.sel = 'nada'; ARMARIO.prueba = null; guardaPartida(); arPintaTodo(); }, (c, w) => ARD.ICONOS.nada(c, w), tr('Nada'), 'comun');
  for (const it of cat.items) {
    const tuyo = arTiene(cat.id, it), puesto = arMira(cat) ? cat.id === 'escenarios' && escenarioActual() === it.id : cat.conjuntos ? arConjuntoPuesto(it) : a.puesto[cat.id] === it.id;
    casilla(it, tuyo, puesto, () => {
      ARMARIO.sel = it;
      if (tuyo && arMira(cat)) { play('select'); ARMARIO.prueba = null; }      // lo de MI ESCENARIO y los paquetes de pegatinas no se llevan puestos: solo se miran
      else if (tuyo) { play('select'); if (cat.conjuntos) Object.assign(a.puesto, it.piezas); else a.puesto[cat.id] = it.id; ARMARIO.prueba = null; guardaPartida(); }
      else { play('tick'); ARMARIO.prueba = { cat: cat.id, it }; }
      arPintaTodo();
    }, (c, w) => it.x(c, w), tr(it.n), it.r);
  }
}

/* ---------- el perfil ---------- */
function abrePerfil() {
  const a = armarioEstado(); pantalla('p-perfil');
  const marcoId = a.puesto.marcos || 'madera', tit = arItem('titulos', a.puesto.titulos);
  arPinta(E('pf-galleta'), (c, w, h) => ARD.marco(c, w, marcoId, (g, ww, hh) => ARD.vestida(g, ww, hh * .86, Object.assign({ esc: hh / 100 }, ropaDe(null))), h));
  arPinta(E('pf-titulo'), (c, w, h) => { if (tit) { c.translate(0, (h - w) / 2); tit.x(c, w); } });
  const [t, n] = arCuenta();
  E('pf-cosas').textContent = tr('{t} de {n}', { t, n });
  E('pf-nivel').textContent = tr('Nivel {n}', { n: 1 });
  E('pf-nombre').textContent = tr('Fan sin nombre');
  Promise.resolve(CUENTA.perfil()).then(p => { if (p && p.nombre) E('pf-nombre').textContent = p.nombre; }).catch(() => {});
  E('pf-pvp').textContent = '–';
  try { Promise.resolve(RFRED.red.clasificacion()).then(r => { const y = r && r.yo; E('pf-pvp').textContent = y ? tr('{p} puntos · {g} ganadas de {j}', { p: y.puntos, g: y.ganadas, j: y.jugadas }) : tr('Sin partidas'); }).catch(() => {}); } catch (_) { /* sin red */ }
  const col = E('pf-coleccion'); col.innerHTML = '';
  for (const cat of CATALOGO_AR) {
    const tiene = cat.items.filter(it => arTiene(cat.id, it)).length;
    const f = document.createElement('button'); f.type = 'button'; f.className = 'pf-fila';
    f.innerHTML = '<span></span><i class="barra"><i></i></i><b></b>';
    f.children[0].textContent = tr(cat.corto); f.children[1].firstChild.style.width = Math.round(tiene / cat.items.length * 100) + '%'; f.children[2].textContent = tiene + '/' + cat.items.length;
    f.onclick = () => { play('select'); abreArmario(cat.id); };
    col.appendChild(f);
  }
  E('b-pf-todo').textContent = a.todo ? tr('VOLVER A BLOQUEAR') : tr('DESBLOQUEAR TODO');
  E('b-pf-todo').closest('.pf-pruebas').hidden = !arPruebasVisibles();      // en la web publicada no sale (ni el recuadro con su nota)
}
// DESBLOQUEAR TODO (solo en la alfa y en localhost, para probar: arPruebasVisibles, ajustes.js): todo el armario, todos los talentos y muchas Gotas y Acciones
// (con cuenta las da el servidor, rf_prueba_dar, y solo a quien tiene el rol de alfa: servidor/62-rouflage-prueba.sql)
async function arDesbloqueaTodo() {
  if (!arPruebasVisibles()) return;
  const a = armarioEstado(); a.todo = !a.todo;
  if (typeof talentosDesbloqueaTodo === 'function') talentosDesbloqueaTodo(a.todo);
  if (a.todo) {
    if (RFS.activo()) { try { await RFS.llama('rf_prueba_dar', {}); avisa(tr('Modo pruebas: 50 000 Gotas y 50 000 Acciones'), 'bueno'); } catch (e) { RFS.error(e); } }
    else { SAVE.gotas = Math.max(SAVE.gotas || 0, 50000); SAVE.acciones = Math.max(SAVE.acciones || 0, 50000); avisa(tr('Modo pruebas: 50 000 Gotas y 50 000 Acciones'), 'bueno'); }
  }
  if (!a.todo) for (const cat of CATALOGO_AR) { if (cat.conjuntos) continue; const it = arItem(cat.id, a.puesto[cat.id]); if (it && !arTiene(cat.id, it)) a.puesto[cat.id] = cat.vacio ? null : cat.items[0].id; }   // lo que ya no es tuyo, fuera
  guardaPartida(); play('pop'); abrePerfil();
}
function preparaArmario() {
  PANTALLAS.push('p-armario', 'p-perfil');
  E('fila-armario').hidden = !armarioVisible();
  E('b-armario').onclick = () => { play('select'); abreArmario(); };
  E('b-perfil').onclick = () => { play('select'); abrePerfil(); };
  E('b-ar-perfil').onclick = () => { play('select'); abrePerfil(); };
  E('b-ar-volver').onclick = cierraArmario;
  E('b-pf-armario').onclick = () => { play('select'); abreArmario(); };
  E('b-pf-volver').onclick = () => { play('select'); irTitulo(); };
  E('b-pf-todo').onclick = arDesbloqueaTodo;
  const ev = arLienzo(150, 172); ev.id = 'ar-vista'; E('ar-vista-sitio').appendChild(ev);
  const ex = arLienzo(150, 150, 'ar-extra'); ex.id = 'ar-extra'; E('ar-vista-sitio').appendChild(ex);
  const pg = arLienzo(170, 200); pg.id = 'pf-galleta'; E('pf-galleta-sitio').appendChild(pg);
  const pt = arLienzo(190, 64); pt.id = 'pf-titulo'; E('pf-titulo-sitio').appendChild(pt);
  arMuevePrepara();      // los botones MOVER y COLADO/BECARIO de la vista (armario-mueve.js)
}

;
// Fans of Rouflage · ARMARIO EN MOVIMIENTO: en la vista grande del armario, la galleta puede dejar de ser un dibujo quieto y moverse como en la partida
// (pintaAlubia de alubia.js con un personaje de mentira vestido con lo puesto o lo que te pruebas). Dos botones sobre la vista: MOVER (anda de un lado a otro,
// se para a respirar y vuelve a andar; tocando la vista va hasta ahí) y COLADO/BECARIO (cómo te queda la ropa de becario, con su linterna). Se recuerda
// en las opciones del jugador (opGuarda). Con MOVER apagado se ve el dibujo quieto de siempre (ARD.vestida).
'use strict';

const ARMUEVE = { on: false, clase: 'camaleon', e: null, clave: '', raf: 0, t0: 0, tAnt: 0, meta: null, pausa: 0, mascota: null, botones: null };

function arMuevePrepara() {
  ARMUEVE.on = opLee('ar-mueve', '1') === '1';      // de serie, en movimiento: quieta no se ve cómo queda la ropa al andar
  ARMUEVE.clase = opLee('ar-mueve-clase', 'camaleon') === 'cazador' ? 'cazador' : 'camaleon';
  const sitio = E('ar-vista-sitio'), f = document.createElement('div');
  f.className = 'ar-mueve';
  f.innerHTML = `<button type="button" class="ar-mueve-b" data-a="mueve"></button><button type="button" class="ar-mueve-b" data-a="clase"></button>`;
  sitio.appendChild(f); ARMUEVE.botones = f;
  f.onclick = ev => {
    const b = ev.target.closest('button[data-a]'); if (!b) return;
    play('select');
    if (b.dataset.a === 'mueve') { ARMUEVE.on = !ARMUEVE.on; opGuarda('ar-mueve', ARMUEVE.on ? '1' : '0'); }
    else { ARMUEVE.clase = ARMUEVE.clase === 'cazador' ? 'camaleon' : 'cazador'; opGuarda('ar-mueve-clase', ARMUEVE.clase); ARMUEVE.clave = ''; }
    arPintaVista();
  };
  // tocando la vista, la galleta va andando hasta ahí
  E('ar-vista').addEventListener('pointerdown', ev => {
    if (!ARMUEVE.on || !ARMUEVE.e) return;
    const k = E('ar-vista'), r = k.getBoundingClientRect(), esc = arMueveEscala(k);
    ARMUEVE.meta = limita(((ev.clientX - r.left) / r.width * k.width - k.width / 2) / esc, -arMueveBorde(k), arMueveBorde(k)); ARMUEVE.pausa = 0;
  });
}
const arMueveEscala = k => k.height / 92;
const arMueveBorde = k => Math.max(0, k.width / 2 / arMueveEscala(k) - (ARMUEVE.mascota ? 40 : 28));      // que no se salga por los lados (ni la linterna del becario, ni la mascota que la sigue)

function arMueveTextos() {
  const f = ARMUEVE.botones; if (!f) return;
  const bm = f.querySelector('[data-a="mueve"]'), bc = f.querySelector('[data-a="clase"]');
  bm.textContent = ARMUEVE.on ? tr('QUIETO') : tr('MOVER'); bm.classList.toggle('on', ARMUEVE.on);
  bm.setAttribute('aria-label', ARMUEVE.on ? tr('Dejar la galleta quieta') : tr('Ver la galleta en movimiento'));
  bc.hidden = !ARMUEVE.on; bc.textContent = ARMUEVE.clase === 'cazador' ? tr('BECARIO') : tr('COLADO');
  bc.className = 'ar-mueve-b ' + (ARMUEVE.clase === 'cazador' ? 'becario' : 'colado');
  bc.setAttribute('aria-label', tr('Cambiar entre colado y becario'));
}

// la llama arPintaVista: true si se encarga ella (la galleta en movimiento); false para pintar el dibujo quieto de siempre
function arMueveVista(cat, pr) {
  arMueveTextos();
  const f = ARMUEVE.botones; if (f) f.hidden = !cat.cuerpo;
  if (!ARMUEVE.on || !cat.cuerpo) { arMueveParar(); return false; }
  const ropa = ropaDe(pr), clave = ARMUEVE.clase + '|' + JSON.stringify(ropa.ids);
  if (!ARMUEVE.e || ARMUEVE.clave !== clave) {
    const viejo = ARMUEVE.e, cazador = ARMUEVE.clase === 'cazador';
    const [piel, pctx] = nuevaPiel(cazador ? '#aab4c4' : BLANCO_PIEL);
    const e = { clase: ARMUEVE.clase, tipo: 'fan', x: viejo ? viejo.x : 0, y: 0, mira: viejo ? viejo.mira : 1, dir: 0, hielo: 0, piel, pctx, pasos: [], semilla: 3, anda: 0, alerta: 0, ciego: 0, balas: 5, moviendo: false };
    e.ropa = ropa; ponPapel(e);
    ARMUEVE.e = e; ARMUEVE.clave = clave; ARMUEVE.mascota = ropa.mascota;
  }
  if (!ARMUEVE.raf) { ARMUEVE.tAnt = 0; ARMUEVE.raf = requestAnimationFrame(arMuevePaso); }
  return true;
}
function arMueveParar() { cancelAnimationFrame(ARMUEVE.raf || 0); ARMUEVE.raf = 0; }

function arMuevePaso(ahora) {
  const k = E('ar-vista');
  if (E('p-armario').hidden || !ARMUEVE.on || !k || k.hidden || !ARMUEVE.e) { ARMUEVE.raf = 0; return; }
  const t = ahora / 1000, dt = ARMUEVE.tAnt ? Math.min(0.05, t - ARMUEVE.tAnt) : 0; ARMUEVE.tAnt = t;
  const e = ARMUEVE.e, borde = arMueveBorde(k);
  // de un lado a otro: anda hasta su meta, se para un rato y elige otra
  if (ARMUEVE.meta == null) {
    ARMUEVE.pausa -= dt;
    if (ARMUEVE.pausa <= 0) ARMUEVE.meta = borde > 4 ? (e.x > 0 ? -1 : 1) * borde * (0.5 + Math.random() * 0.5) : 0;
  }
  if (ARMUEVE.meta != null) {
    const d = ARMUEVE.meta - e.x, v = 34;
    if (Math.abs(d) < 0.8) { ARMUEVE.meta = null; ARMUEVE.pausa = 1.4 + Math.random() * 1.8; e.moviendo = false; if (borde <= 4) e.mira = -e.mira; }
    else { e.moviendo = true; e.mira = d > 0 ? 1 : -1; e.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); e.anda += dt; }
  } else e.moviendo = false;
  arPinta(k, (c, w, h) => {
    const esc = arMueveEscala(k);
    c.translate(w / 2, h * 0.885); c.scale(esc, esc);
    pintaAlubia(c, e, t);
    if (ARMUEVE.mascota && ARD.MASCOTAS && ARD.MASCOTAS[ARMUEVE.mascota]) {      // su mascota la sigue, delante de ella y por detrás de su paso (que no la tape)
      c.save(); c.translate(e.x - e.mira * 26, 0); c.scale(e.mira, 1); ARD.MASCOTAS[ARMUEVE.mascota](c, { t, mov: e.moviendo ? 1 : 0, susto: false, sem: 0, contento: !e.moviendo }); c.restore();
    }
  });
  ARMUEVE.raf = requestAnimationFrame(arMuevePaso);
}

;
// Fans of Rouflage · EL PREMIO DIARIO: un calendario de 4 semanas de 7 días. Cada día que entras recoges el siguiente premio: Gotas de pintura (la moneda
// de cada día, SAVE.gotas) o un cosmético del armario de los marcados «Diario» en armario-datos.js (los días 2 y 4 de la primera semana y el
// día 7 de cada semana). Si un día no entras no pierdes nada: sigues por donde ibas. Además, al recoger 20 días en un mismo mes cae uno de los
// especiales «20 días del mes». Lo que ya tienes se cambia por Gotas. Va con el armario: solo en la alfa y en desarrollo (armarioVisible).
// Se guarda en SAVE.diario = { dia (0..27, el siguiente), ultimo ('AAAA-MM-DD' del último cobro), mes ('AAAA-MM'), delMes, hito ('AAAA-MM' ya cobrado) }.
'use strict';

const DIARIO = { semanas: 4, gotasDia: [20, 30, 40, 50, 60, 0, 0], porRepetido: 150, porHito: 500, hoyVisto: false };

const fechaHoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function diarioEstado() {
  if (!SAVE.diario) SAVE.diario = { dia: 0, ultimo: '', mes: '', delMes: 0, hito: '' };
  if (typeof SAVE.gotas !== 'number') SAVE.gotas = 0;
  return SAVE.diario;
}
const diaHoy = () => (RFS.activo() ? gachaMadrid().fecha : fechaHoy());      // con servidor, el día es el de Madrid
// con servidor, el cobro se da y se enseña al momento y se manda por la cola sin conexión de core (cola.js); mientras esté sin mandar, hoy cuenta como recogido
const diarioPendiente = () => (SAVE.rfDiarioCola || []).some(c => c.dia === diaHoy());
const diarioPuede = () => diarioEstado().ultimo !== diaHoy() && !diarioPendiente();

/* ---------- LA RACHA (bocetos 2 y 3, 23-10-2026): días seguidos recogiendo. La misma cuenta que el servidor (rf_diario, servidor/81-rouflage-racha.sql) ---------- */
const RACHA = { porDia: 10, tope: 10, rescate: 50, hitos: [[7, 'titulos', 'puntual'], [14, 'titulos', 'fichaje'], [30, 'titulos', 'empleado']] };
const diaMas = (f, n) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
// la semana ISO ('2026-43'), como to_char(fecha, 'IYYY-IW') del servidor: el escudo es uno por semana
function semanaDe(f) {
  const d = new Date(f + 'T12:00:00Z'), dia = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - dia + 3);
  const ano = d.getUTCFullYear(), primero = new Date(Date.UTC(ano, 0, 4)), sem = 1 + Math.round(((d - primero) / 864e5 - 3 + ((primero.getUTCDay() + 6) % 7)) / 7);
  return ano + '-' + String(sem).padStart(2, '0');
}
const rachaExtra = r => Math.min(Math.max(r - 1, 0), RACHA.tope) * RACHA.porDia;
// cómo queda la racha si recoges hoy: { r, escudo (lo gasta), perdida (la que se pierde, si llevabas 3 o más) }. Si hoy ya recogiste, la que tienes
function rachaHoy() {
  const s = diarioEstado(), hoy = diaHoy(), r = s.racha || 0;
  if (s.ultimo === hoy) return { r, hecha: true };
  if (s.ultimo === diaMas(hoy, -1)) return { r: r + 1 };
  if (s.ultimo === diaMas(hoy, -2) && r > 0 && s.escudo !== semanaDe(hoy)) return { r: r + 1, escudo: true };
  return { r: 1, perdida: r >= 3 ? r : 0 };
}
// las cosas del armario marcadas «Diario», con su categoría (la clave con la que se guardan: 'cat:id')
function diarioCosas(filtro) {
  const out = [];
  for (const c of CATALOGO_AR) for (const it of c.items) if (it.de === 'diario' && filtro(String(it.txt))) out.push({ cat: c.id, it });
  return out;
}
// el premio de un día del calendario (0..27): { gotas } o { cosas: [{cat, it}] }
function diarioPremio(i) {
  const sem = Math.floor(i / 7) + 1, d = (i % 7) + 1;
  let cosas = [];
  if (d === 7) cosas = diarioCosas(t => t === 'Diario · día 7 (semana ' + sem + ')');
  else if (sem === 1) cosas = diarioCosas(t => t === 'Diario · día ' + d);
  if (cosas.length) return { cosas };
  const base = DIARIO.gotasDia[d - 1] || 100;
  return { gotas: Math.round(base * (1 + (sem - 1) * 0.25) / 5) * 5 };
}
const arTieneId = (cat, it) => arTiene(cat, it);
// da un premio: las cosas que ya tienes se cambian por Gotas. Devuelve el texto de lo que te ha tocado
function diarioDa(premio) {
  const a = armarioEstado(), dicho = [];
  if (premio.gotas) { SAVE.gotas += premio.gotas; dicho.push(tr('{n} Gotas', { n: premio.gotas })); }
  for (const { cat, it } of premio.cosas || []) {
    if (arTieneId(cat, it)) { SAVE.gotas += DIARIO.porRepetido; dicho.push(tr('{n} Gotas', { n: DIARIO.porRepetido }) + ' (' + tr(it.n) + ')'); }
    else { a.tengo.push(cat + ':' + it.id); dicho.push(tr(it.n)); }
  }
  return dicho.join(' + ');
}
// el cobro que espera en la cola: { k (la clave única, para que un reintento no pague dos veces), dia }. El servidor (rf_diario) cuenta uno por día y cuenta
let DIARIO_COLA = null;
function diarioCola() {
  return DIARIO_COLA || (DIARIO_COLA = COLA.crea({
    lista: () => SAVE.rfDiarioCola || (SAVE.rfDiarioCola = []),
    guarda: guardaPartida,
    envia: async c => { const est = await CUENTA.rpc('rf_diario', { p_clave: c.k }); RFS.aplica(est); },
    // lo que el servidor rechaza no se arregla reintentando: se descarta y se pide el estado de verdad (si hoy ya estaba cobrado, así se ve)
    definitivo: e => {
      const m = String((e && e.message) || e), est = e && e.estado, firme = /todavia_no|repetida|clave_no_valida|sin_cuenta|Could not find|PGRST202/.test(m) || (est >= 400 && est < 500 && ![401, 403, 408, 429].includes(est));
      if (firme) setTimeout(() => RFS.refresca().then(() => { diarioBoton(); if (!E('p-diario').hidden) diarioPinta(); }), 0);
      return firme;
    },
  }));
}
function diarioRecoge() {
  if (!diarioPuede()) return;
  const enRed = RFS.activo(), s = diarioEstado(), hoy = enRed ? diaHoy() : fechaHoy(), mes = hoy.slice(0, 7);
  // la racha, como en el servidor
  const rh = rachaHoy(), extras = [];
  if (rh.escudo) s.escudo = semanaDe(hoy);
  if (rh.perdida) { s.perdida = rh.perdida; s.perdidaDia = hoy; }
  s.racha = rh.r;
  if (rachaExtra(rh.r)) { SAVE.gotas += rachaExtra(rh.r); extras.push(tr('{n} Gotas de racha', { n: rachaExtra(rh.r) })); }
  const hitoR = RACHA.hitos.find(h => h[0] === rh.r);
  if (hitoR) { const it = arItem(hitoR[1], hitoR[2]); if (it) extras.push(diarioDa({ cosas: [{ cat: hitoR[1], it }] })); }
  const texto = [diarioDa(diarioPremio(s.dia))].concat(extras).join(' + ');
  s.dia = (s.dia + 1) % (DIARIO.semanas * 7); s.ultimo = hoy;
  if (s.mes !== mes) { s.mes = mes; s.delMes = 0; }
  s.delMes++;
  let extra = '';
  if (s.delMes >= 20 && s.hito !== mes) {      // 20 días este mes: uno de los especiales (el primero que no tengas)
    s.hito = mes;
    const esp = diarioCosas(t => t === 'Diario · 20 días del mes').find(({ cat, it }) => !arTieneId(cat, it));
    extra = esp ? diarioDa({ cosas: [esp] }) : diarioDa({ gotas: DIARIO.porHito });
  }
  misionEvento('diario'); guardaPartida(); if (enRed) diarioCola().pon({ k: 'diario-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), dia: hoy }).then(() => { diarioBoton(); if (!E('p-diario').hidden) diarioPinta(); }); play('select'); play('go');
  avisa(tr('Premio del día: {p}', { p: texto + (extra ? ' + ' + extra : '') }), 'bueno');
  diarioPinta(); diarioBoton();
  if (rh.perdida) setTimeout(() => abreRescate(rh.perdida), 900); else if (rh.r >= 2) avisosOfrece();
}

/* ---------- se te secó la racha: rescatarla (solo el día que la pierdes) ---------- */
function abreRescate(n) {
  E('racha-sub').textContent = tr('Llevabas {n} días. Puedes rescatarla hoy, solo hoy.', { n });
  E('b-racha-rescatar').textContent = tr('RESCATAR · {a} ACCIONES', { a: RACHA.rescate });
  pantalla('p-racha'); play('deny');
}
async function rachaRescata() {
  const s = diarioEstado();
  if (RFS.activo()) {
    try { await RFS.llama('rf_racha_rescatar'); } catch (e) { if (/sin_acciones/.test(String(e && e.message))) { abreTienda('titulo'); return; } RFS.error(e); return; }
  } else {
    if ((SAVE.acciones || 0) < RACHA.rescate) { play('deny'); abreTienda('titulo'); return; }
    SAVE.acciones -= RACHA.rescate; s.racha = (s.perdida || 0) + 1; s.perdida = 0; s.perdidaDia = ''; guardaPartida();
  }
  play('crown'); avisa(tr('¡Racha rescatada! Llevas {n} días', { n: diarioEstado().racha }), 'bueno'); abreDiario();
}

/* ---------- la ventana ---------- */
// el icono de las Gotas: una gota de pintura arcoíris, con franjas suaves, brillo y una gotita que salpica
function pintaGotas(c, w) {
  c.save(); c.scale(w / 40, w / 40);
  const gota = g => { g.beginPath(); g.moveTo(20, 4); g.bezierCurveTo(27, 14, 32.5, 20.5, 32.5, 26); g.arc(20, 26, 12.5, 0, Math.PI); g.bezierCurveTo(7.5, 20.5, 13, 14, 20, 4); g.closePath(); };
  c.save(); gota(c); c.clip();
  const col = ['#ff4b5c', '#ff7a1a', '#ffcb3d', '#7ee04a', '#39d5e8', '#3a7de0', '#b45cff'];
  const g = c.createLinearGradient(10, 9, 28, 38); col.forEach((k, i) => g.addColorStop(0.04 + i / (col.length - 1) * 0.92, k));
  c.fillStyle = g; c.fillRect(0, 0, 40, 40);
  const r = c.createRadialGradient(15, 22, 1, 20, 26, 16); r.addColorStop(0, 'rgba(255,255,255,0.35)'); r.addColorStop(0.5, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(32,16,44,0.15)');
  c.fillStyle = r; c.fillRect(0, 0, 40, 40);
  c.restore();
  gota(c); c.lineWidth = 2.6; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.ellipse(14.5, 25, 2.4, 4.6, 0.35, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
  c.beginPath(); c.arc(17.5, 17.5, 1.3, 0, TAU); c.fill();
  c.beginPath(); c.arc(33, 9, 2.6, 0, TAU); c.fillStyle = '#39d5e8'; c.fill(); c.lineWidth = 1.6; c.stroke();      // una gotita que salpica
  c.restore();
}
function diarioPinta() {
  const s = diarioEstado(), sem = Math.floor(s.dia / 7), puede = diarioPuede();
  E('diario-semana').textContent = tr('Semana {n} de {t}', { n: sem + 1, t: DIARIO.semanas });
  E('diario-gotas').textContent = String(SAVE.gotas);
  const mes = fechaHoy().slice(0, 7), delMes = s.mes === mes ? s.delMes : 0;
  E('diario-mes').textContent = s.hito === mes ? tr('Premio de 20 días: ¡conseguido este mes!') : tr('Días recogidos este mes: {n} de 20 (premio especial)', { n: delMes });
  diarioPintaDias(s, sem, puede);
  const bt = E('b-diario-recoger'); bt.disabled = !puede; bt.textContent = puede ? tr('¡RECOGER!') : tr('VUELVE MAÑANA');
  diarioPintaRacha(s, puede);
  diarioPintaPremios(s);
  const usado = s.escudo === semanaDe(diaHoy());
  E('diario-escudo').textContent = usado ? tr('Escudo gastado esta semana: el lunes tienes otro.') : tr('Tienes 1 escudo esta semana: si un día no entras, salva tu racha solo.');
}
// los siete días de la semana: cobrado, hoy o por llegar, con su premio dibujado
function diarioPintaDias(s, sem, puede) {
  const hoyI = puede ? s.dia : s.dia - 1, caja = E('diario-dias');
  caja.innerHTML = '';
  for (let d = 0; d < 7; d++) {
    const i = sem * 7 + d, p = diarioPremio(i), cel = document.createElement('div');
    const estado = i < s.dia || (!puede && i === hoyI) ? 'cobrado' : i === s.dia && puede ? 'hoy' : 'luego';
    cel.className = 'diario-dia ' + estado + (d === 6 ? ' grande' : '');
    cel.innerHTML = `<small>${tr('Día {n}', { n: d + 1 })}</small>`;
    const k = arLienzo(d === 6 ? 64 : 44, d === 6 ? 64 : 44); cel.appendChild(k);
    const cosa = p.cosas && p.cosas[0];
    arPinta(k, (c, w) => { if (cosa) cosa.it.x(c, w); else pintaGotas(c, w); });
    const b = document.createElement('b'); b.textContent = cosa ? tr(cosa.it.n) + (p.cosas.length > 1 ? ' +' + (p.cosas.length - 1) : '') : String(p.gotas); cel.appendChild(b);
    caja.appendChild(cel);
  }
}
// la racha: cuántos días, lo que da hoy (o mañana) y el bote que se llena
function diarioPintaRacha(s, puede) {
  const rh = rachaHoy(), r = rh.r, ex = puede ? rachaExtra(r) : rachaExtra(r + 1);
  E('diario-racha-t').textContent = r >= 2 || !puede ? tr('RACHA DE {n}', { n: r }) : tr('EMPIEZA TU RACHA');
  E('diario-racha-s').textContent = puede ? (ex ? tr('+{n} gotas extra al recoger hoy', { n: ex }) : tr('Recoge cada día para que crezca')) : tr('Mañana: +{n} gotas extra', { n: ex });
  arPinta(E('diario-racha-dib'), (c, w, h) => pintaBote(c, w, h, Math.min(1, r / 30)));
}
// los premios de la racha, marcados los ya conseguidos
function diarioPintaPremios(s) {
  const pr = E('diario-premios'); pr.innerHTML = '';
  for (const [n, cat, id] of RACHA.hitos) {
    const it = arItem(cat, id); if (!it) continue;
    const f = document.createElement('div'); f.className = 'diario-premio' + ((s.racha || 0) >= n ? ' hecho' : '');
    f.innerHTML = '<span></span><b></b>'; f.children[0].textContent = tr('{n} días', { n }); f.children[1].textContent = tr(it.n); pr.appendChild(f);
  }
}
// el bote de pintura de la racha: se llena según los días (lleno a los 30), con su chorrete por fuera
function pintaBote(c, w, h, lleno) {
  c.save(); c.scale(w / 92, h / 104);
  const cuerpo = g => { g.beginPath(); g.moveTo(16, 34); g.lineTo(76, 34); g.lineTo(70, 96); g.quadraticCurveTo(46, 102, 22, 96); g.closePath(); };
  c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = OL;
  cuerpo(c); c.fillStyle = '#fff6ea'; c.fill();
  c.save(); cuerpo(c); c.clip();
  const y = 96 - 60 * Math.max(0.12, lleno), g = c.createLinearGradient(0, y, 0, 100); g.addColorStop(0, '#ff7a1a'); g.addColorStop(1, '#ff4b5c');
  c.fillStyle = g; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= 92; x += 8) c.quadraticCurveTo(x + 4, y + (x % 16 ? 4 : -4), x + 8, y); c.lineTo(92, 104); c.lineTo(0, 104); c.fill();
  c.restore();
  cuerpo(c); c.stroke();
  c.beginPath(); c.ellipse(46, 34, 30, 8, 0, 0, TAU); c.fillStyle = '#ff7a1a'; c.fill(); c.stroke();      // la boca, llena de pintura
  c.beginPath(); c.moveTo(70, 36); c.quadraticCurveTo(80, 44, 76, 58); c.quadraticCurveTo(73, 64, 71, 56); c.quadraticCurveTo(70, 46, 64, 40); c.fillStyle = '#ff7a1a'; c.fill(); c.stroke();      // el chorrete
  c.beginPath(); c.moveTo(18, 30); c.quadraticCurveTo(46, -2, 74, 30); c.lineWidth = 4; c.stroke();      // el asa
  c.restore();
}
function abreDiario() { diarioEstado(); DIARIO.hoyVisto = true; diarioPinta(); pantalla('p-diario'); play('select'); }
// el botón del título, con su punto cuando hay premio esperando
function diarioBoton() { const b = E('b-diario'); if (b) b.classList.toggle('aviso', diarioPuede()); }
// al volver al título: ya no se abre sola (antes tapaba el juego nada más entrar). La tira del título (titulo.js) avisa de que hay premio esperando
function diarioAlTitulo() {
  if (!armarioVisible()) return;
  diarioBoton();
}
// lo que dice la tira del premio diario en el título: { t: título, s: debajo, b: el botón (vacío si hoy ya está) }
function diarioTira() {
  const s = diarioEstado(), puede = diarioPuede(), rh = rachaHoy();
  if (!puede) return { t: rh.r >= 2 ? tr('RACHA DE {n} DÍAS', { n: rh.r }) : tr('PREMIO DIARIO'), s: tr('Vuelve mañana para que siga creciendo.'), b: '' };
  const p = diarioPremio(s.dia), cosa = p.cosas && p.cosas[0], ex = rachaExtra(rh.r);
  const hoy = cosa ? tr('Hoy toca: {c}', { c: tr(cosa.it.n) }) : tr('Hoy toca: {n} gotas', { n: p.gotas });
  if (rh.perdida) return { t: tr('SE TE SECÓ LA RACHA'), s: hoy, b: tr('RECOGER') };
  return { t: rh.r >= 2 ? tr('RACHA DE {n} DÍAS', { n: rh.r }) : tr('PREMIO DIARIO · DÍA {n}', { n: (s.dia % 7) + 1 }), s: hoy + (ex ? ' ' + tr('+ {n} de racha', { n: ex }) : ''), b: tr('RECOGER') };
}
function preparaDiario() {
  if (!PANTALLAS.includes('p-racha')) PANTALLAS.push('p-racha');
  E('b-racha-rescatar').onclick = rachaRescata;
  E('b-racha-no').onclick = () => { play('select'); abreDiario(); };
  E('b-diario').onclick = abreDiario;
  E('b-diario-recoger').onclick = diarioRecoge;
  E('b-diario-volver').onclick = () => { play('select'); irTitulo(); };
}

;
// Fans of Rouflage · LOS DATOS DE LAS MISIONES DIARIAS Y SEMANALES (misiones.js las cuenta, misiones-pantalla.js las enseña; los logros en logros-datos.js).
// Cada día salen 6 misiones, las mismas para todos: la FIJA (Empleado del día: cobra 3 de las otras) y 5 sorteadas con la fecha de Madrid
// (misionesDeHoy): 2 FÁCILES, 2 MEDIAS y 1 DIFÍCIL, y como mucho UNA de las que piden jugar en línea (red: true), para que nadie se quede sin poder.
// Cada lunes salen las SEMANALES: la fija (Empleado del mes: sé Empleado del día 5 días) y 4 sorteadas con la fecha del lunes.
// El servidor (servidor/88-rouflage-misiones-semana.sql, rf_mision) hace el MISMO sorteo con las listas que le llegan en sus datos
// (herramientas/rouflage/rouflage_datos.js las saca de aquí: MIS_DATOS_SERVIDOR). Si se cambia el sorteo aquí, se cambia allí igual.
'use strict';

// n: lo que hay que llegar; g: las Gotas; ico: el dibujo (misiones-iconos.js); red: pide jugar en línea
const MISIONES = [
  [      // fáciles
    { id: 'jugar3', t: 'Juega 3 partidas', n: 3, g: 15, ico: 'partida' },
    { id: 'silbar3', t: 'Silba 3 veces por gusto', n: 3, g: 15, ico: 'silbido' },
    { id: 'granada', t: 'Usa la granada de humo', n: 1, g: 15, ico: 'humo' },
    { id: 'compartir', t: 'Comparte tu escondite', n: 1, g: 20, ico: 'foto' },
    { id: 'despide1', t: 'Despide a un colado', n: 1, g: 15, ico: 'sello' },
    { id: 'posturas2', t: 'Congélate en 2 posturas distintas', n: 2, g: 15, ico: 'postura' },
    { id: 'diario', t: 'Recoge el premio diario', n: 1, g: 15, ico: 'regalo' },
    { id: 'colado2', t: 'Juega 2 partidas de colado', n: 2, g: 15, ico: 'pincel' },
    { id: 'becario2', t: 'Juega 2 partidas de becario', n: 2, g: 15, ico: 'linterna' },
  ],
  [      // medias
    { id: 'ganar2', t: 'Gana 2 partidas', n: 2, g: 25, ico: 'copa' },
    { id: 'papeles', t: 'Juega una partida de colado y otra de becario', n: 2, g: 20, ico: 'papeles' },
    { id: 'despide3', t: 'Despide a 3 colados', n: 3, g: 20, ico: 'sello' },
    { id: 'linea', t: 'Juega 1 partida en línea', n: 1, g: 25, ico: 'red', red: true },
    { id: 'backrooms', t: 'Juega una partida en las Backrooms', n: 1, g: 20, ico: 'mapa' },
    { id: 'poder', t: 'Usa el poder del fantasma', n: 1, g: 20, ico: 'fantasma' },
    { id: 'narices', t: 'Pasa 20 s delante de las narices de un becario', n: 20, g: 25, ico: 'ojo' },
    { id: 'mapas3', t: 'Juega en 3 mapas distintos', n: 3, g: 25, ico: 'mapa' },
    { id: 'contagio', t: 'Juega una partida de Contagio', n: 1, g: 20, ico: 'sello', red: true },
    { id: 'ida', t: 'Juega una partida de Ida y vuelta', n: 1, g: 20, ico: 'papeles', red: true },
    { id: 'retrato', t: 'Juega una partida de Retrato robot', n: 1, g: 20, ico: 'ojo', red: true },
    { id: 'talento', t: 'Usa 3 veces la habilidad de tu talento', n: 3, g: 20, ico: 'rayo' },
  ],
  [      // difíciles
    { id: 'intacto', t: 'Acaba una partida de colado sin que te despidan', n: 1, g: 30, ico: 'escudo' },
    { id: 'camo80', t: 'Acaba una partida de colado con más del 80 % de camuflaje', n: 1, g: 25, ico: 'pincel' },
    { id: 'ultimos30', t: 'Despide a alguien en los últimos 30 s', n: 1, g: 30, ico: 'reloj' },
    { id: 'limpio', t: 'Gana de becario sin ningún despido improcedente', n: 1, g: 30, ico: 'copa' },
    { id: 'linea2', t: 'Gana 2 partidas en línea', n: 2, g: 35, ico: 'red', red: true },
    { id: 'camo95', t: 'Acaba una partida de colado con un 95 % de camuflaje o más', n: 1, g: 35, ico: 'pincel' },
    { id: 'seguidas2', t: 'Acaba 2 partidas seguidas de colado sin que te despidan', n: 2, g: 30, ico: 'escudo' },
    { id: 'primero', t: 'Queda el primero del ranking en una partida en línea', n: 1, g: 40, ico: 'copa', red: true },
  ],
];
// la fija de cada día: cuenta las otras misiones de hoy que ya has cobrado (el servidor lo comprueba)
const MISION_FIJA = { id: 'dmeta3', t: 'Empleado del día: cobra 3 misiones de hoy', n: 3, g: 50, ico: 'estrella', fija: true };
const MIS_ORDEN = [0, 0, 1, 1, 2];      // de qué lista sale cada una de las 5 sorteadas

const SEMANALES = [
  { id: 'wjugar', t: 'Juega 30 partidas', n: 30, g: 100, ico: 'partida' },
  { id: 'wganar', t: 'Gana 15 partidas', n: 15, g: 120, ico: 'copa' },
  { id: 'wdespide', t: 'Despide a 50 colados', n: 50, g: 120, ico: 'sello' },
  { id: 'wlinea', t: 'Juega 20 partidas en línea', n: 20, g: 150, ico: 'red' },
  { id: 'wmapas', t: 'Juega en los 7 mapas', n: 7, g: 100, ico: 'mapa' },
  { id: 'wintacto', t: 'Acaba 8 partidas de colado sin que te despidan', n: 8, g: 150, ico: 'escudo' },
  { id: 'wcamo', t: 'Acaba 10 partidas de colado con más del 80 % de camuflaje', n: 10, g: 130, ico: 'pincel' },
  { id: 'wpoder', t: 'Usa el poder del fantasma 10 veces', n: 10, g: 100, ico: 'fantasma' },
  { id: 'wmodos', t: 'Gana una partida de cada modo: Normal, Contagio, Ida y vuelta y Retrato robot', n: 4, g: 150, ico: 'copa' },
  { id: 'wamigos', t: 'Juega 10 partidas con amigos', n: 10, g: 120, ico: 'amigos' },
  { id: 'wdiarias', t: 'Cobra 20 misiones diarias', n: 20, g: 120, ico: 'calendario' },
  { id: 'wpegatinas', t: 'Manda 15 pegatinas', n: 15, g: 100, ico: 'pegatina' },
];
const SEMANA_FIJA = { id: 'wmeta5', t: 'Empleado del mes: sé Empleado del día 5 días esta semana', n: 5, g: 250, ico: 'estrella', fija: true };
const SEMANA_CUANTAS = 4;

// el sorteo (igual que en el servidor, con los mismos números): la semilla AAAAMMDD y, en cada paso, s = s·48271 mod P y luego s = s² + 11 mod P
// (P = 2³¹ − 1). Con BigInt para que las cuentas sean exactas, como los bigint de la base de datos. `calienta` pasos al principio y uno por misión:
// de la lista que toque, quitando las ya elegidas y, si ya salió una en línea, las demás en línea; se coge la de la posición s mod (cuántas quedan).
function misionSorteoLista(fecha, calienta, listas, orden, reds) {
  const P = 2147483647n;
  let s = BigInt(+String(fecha).replace(/-/g, '') || 0) % P || 1n;
  const sig = () => { s = (s * 48271n) % P; s = (s * s + 11n) % P; return s; };
  for (let i = 0; i < calienta; i++) sig();
  const sale = []; let red = false;
  for (const k of orden) {
    const quedan = listas[k].filter(id => !sale.includes(id) && !(red && reds.includes(id)));
    if (!quedan.length) continue;
    const id = quedan[Number(sig() % BigInt(quedan.length))];
    sale.push(id); if (reds.includes(id)) red = true;
  }
  return sale;
}
const MIS_IDS = MISIONES.map(l => l.map(m => m.id)), MIS_RED = MISIONES.flat().filter(m => m.red).map(m => m.id);
const misionPorId = id => (id === MISION_FIJA.id ? MISION_FIJA : MISIONES.flat().find(m => m.id === id));
const semanalPorId = id => (id === SEMANA_FIJA.id ? SEMANA_FIJA : SEMANALES.find(m => m.id === id));
const misionDia = () => gachaMadrid().fecha;      // el día de Madrid, para todos (con cuenta o sin ella)
// el lunes de esta semana en Madrid (AAAA-MM-DD): las semanales cambian el lunes a las 0:00
function misionLunes() {
  const m = gachaMadrid(), d = new Date(m.fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (m.dow + 6) % 7);
  return d.toISOString().slice(0, 10);
}
const misionesSorteo = fecha => misionSorteoLista(fecha, 3, MIS_IDS, MIS_ORDEN, MIS_RED).map(misionPorId);
const semanalesSorteo = lunes => misionSorteoLista(lunes, 5, [SEMANALES.map(m => m.id)], Array(SEMANA_CUANTAS).fill(0), []).map(semanalPorId);
const misionesDeHoy = () => [MISION_FIJA, ...misionesSorteo(misionDia())];
const semanalesDeEsta = () => [SEMANA_FIJA, ...semanalesSorteo(misionLunes())];
// lo que necesita el servidor (rouflage_datos.js lo copia en tablas_juego.datos.misiones)
function MIS_DATOS_SERVIDOR() {
  const premios = {}; for (const m of [MISION_FIJA, ...MISIONES.flat()]) premios[m.id] = m.g;
  const semana = {}; for (const m of [SEMANA_FIJA, ...SEMANALES]) semana[m.id] = m.g;
  const logros = {}; for (const l of LOGROS) logros[l.id] = l.g;
  return { listas: MIS_IDS, orden: MIS_ORDEN, red: MIS_RED, premios, fija: { id: MISION_FIJA.id, n: MISION_FIJA.n },
    semana: { lista: SEMANALES.map(m => m.id), n: SEMANA_CUANTAS, premios: semana, fija: { id: SEMANA_FIJA.id, n: SEMANA_FIJA.n }, diarias: { id: 'wdiarias', n: semanalPorId('wdiarias').n } }, logros };
}

;
// Fans of Rouflage · LOS LOGROS (para siempre: dan Gotas una sola vez en la vida; con cuenta, rf_mision 'logro:id' del servidor) y los LOGROS SECRETOS.
// Cada logro mira un contador de SAVE.logros.c (c; si es una lista, cuenta cuántos distintos) o una cifra del juego (v: función; se guarda la mejor,
// para que no baje nunca). Los SECRETOS (secreto: true) no dicen qué piden hasta conseguirlos: solo se ve su título y la pista (p); al destaparse
// salen lo que pedían (d) y la broma de Microblizz (b). Los cuenta misiones.js (misionEvento) y los enseña misiones-pantalla.js.
'use strict';

// c: el contador; n: hasta dónde; g: las Gotas; ico: el dibujo (misiones-iconos.js)
const LOGROS = [
  // los de siempre
  { id: 'partidas10', t: 'Becario en prácticas', d: 'Juega 10 partidas', c: 'partidas', n: 10, g: 25, ico: 'partida' },
  { id: 'partidas50', t: 'Fijo discontinuo', d: 'Juega 50 partidas', c: 'partidas', n: 50, g: 50, ico: 'partida' },
  { id: 'partidas200', t: 'Empleado del mes', d: 'Juega 200 partidas', c: 'partidas', n: 200, g: 100, ico: 'partida' },
  { id: 'partidas500', t: 'Jornada intensiva', d: 'Juega 500 partidas', c: 'partidas', n: 500, g: 150, ico: 'partida' },
  { id: 'partidas1000', t: 'Contrato indefinido', d: 'Juega 1.000 partidas', c: 'partidas', n: 1000, g: 150, ico: 'partida' },
  { id: 'victorias10', t: 'Racha buena', d: 'Gana 10 partidas', c: 'victorias', n: 10, g: 30, ico: 'copa' },
  { id: 'victorias50', t: 'Ascenso sin sueldo', d: 'Gana 50 partidas', c: 'victorias', n: 50, g: 75, ico: 'copa' },
  { id: 'victorias100', t: 'Director de planta', d: 'Gana 100 partidas', c: 'victorias', n: 100, g: 100, ico: 'copa' },
  { id: 'victorias200', t: 'Dueño de la empresa', d: 'Gana 200 partidas', c: 'victorias', n: 200, g: 150, ico: 'copa' },
  { id: 'despidos10', t: 'Recursos Humanos', d: 'Despide a 10 colados', c: 'despidos', n: 10, g: 25, ico: 'sello' },
  { id: 'despidos50', t: 'Sello de oro', d: 'Despide a 50 colados', c: 'despidos', n: 50, g: 50, ico: 'sello' },
  { id: 'despidos200', t: 'Terror de la plantilla', d: 'Despide a 200 colados', c: 'despidos', n: 200, g: 100, ico: 'sello' },
  { id: 'despidos500', t: 'Inspector de trabajo', d: 'Despide a 500 colados', c: 'despidos', n: 500, g: 150, ico: 'sello' },
  { id: 'colado10', t: 'Nadie me ha visto', d: 'Gana 10 partidas de colado', c: 'ganaColado', n: 10, g: 40, ico: 'papeles' },
  { id: 'becario10', t: 'Linterna de plata', d: 'Gana 10 partidas de becario', c: 'ganaBecario', n: 10, g: 40, ico: 'linterna' },
  { id: 'intacto10', t: 'Ni un rasguño', d: 'Acaba 10 partidas de colado sin que te despidan', c: 'intactas', n: 10, g: 50, ico: 'escudo' },
  { id: 'intacto25', t: 'Hoja limpia', d: 'Acaba 25 partidas de colado sin que te despidan', c: 'intactas', n: 25, g: 100, ico: 'escudo' },
  // en línea y modos
  { id: 'linea1', t: 'Hola, internet', d: 'Juega 1 partida en línea', c: 'linea', n: 1, g: 25, ico: 'red' },
  { id: 'linea25', t: 'Habitual del turno de noche', d: 'Juega 25 partidas en línea', c: 'linea', n: 25, g: 75, ico: 'red' },
  { id: 'linea100', t: 'Trabajo remoto', d: 'Juega 100 partidas en línea', c: 'linea', n: 100, g: 150, ico: 'red' },
  { id: 'contagio10', t: 'Contagio controlado', d: 'Gana 10 partidas de Contagio', c: 'ganaContagio', n: 10, g: 50, ico: 'sello' },
  { id: 'ida10', t: 'Viaje de empresa', d: 'Gana 10 partidas de Ida y vuelta', c: 'ganaIda', n: 10, g: 50, ico: 'papeles' },
  { id: 'retrato10', t: 'Cara conocida', d: 'Gana 10 partidas de Retrato robot', c: 'ganaRetrato', n: 10, g: 50, ico: 'ojo' },
  { id: 'primero10', t: 'Cabeza de cartel', d: 'Queda el primero del ranking en 10 partidas en línea', c: 'primeros', n: 10, g: 75, ico: 'copa' },
  // camuflaje y posturas
  { id: 'camo90', t: 'Parte del mobiliario', d: 'Acaba una partida con un 90 % de camuflaje o más', c: 'camo90', n: 1, g: 40, ico: 'pincel' },
  { id: 'camo90x10', t: 'Invisible de verdad', d: 'Acaba 10 partidas con un 90 % de camuflaje o más', c: 'camo90', n: 10, g: 75, ico: 'pincel' },
  { id: 'camo100', t: 'Pintor invisible', d: 'Acaba una partida con un 100 % de camuflaje', c: 'camo100', n: 1, g: 75, ico: 'pincel' },
  { id: 'mapas90', t: 'Empleado tapizado', d: 'Acaba con un 90 % de camuflaje o más en los 7 mapas', c: 'mapas90', n: 7, g: 100, ico: 'pincel' },
  { id: 'posturas4', t: 'Las cuatro poses', d: 'Congélate en las 4 posturas', c: 'posturas', n: 4, g: 30, ico: 'postura' },
  { id: 'mapas4', t: 'Turista', d: 'Juega en 4 mapas distintos', c: 'mapas', n: 4, g: 30, ico: 'mapa' },
  { id: 'mapasTodos', t: 'Me lo conozco todo', d: 'Juega en los 7 mapas', c: 'mapas', n: 7, g: 60, ico: 'mapa' },
  { id: 'sustos10', t: 'Fantasma con oficio', d: 'Usa el poder del fantasma 10 veces', c: 'poderes', n: 10, g: 30, ico: 'fantasma' },
  { id: 'silbidos50', t: 'Pito de oro', d: 'Silba 50 veces por gusto', c: 'silbidos', n: 50, g: 30, ico: 'silbido' },
  { id: 'granadas20', t: 'Humo para todos', d: 'Usa la granada de humo 20 veces', c: 'granadas', n: 20, g: 30, ico: 'humo' },
  // social y rachas
  { id: 'compartir1', t: 'Estrella de las redes', d: 'Comparte tu escondite', c: 'compartidas', n: 1, g: 20, ico: 'foto' },
  { id: 'compartir10', t: 'Influencer de oficina', d: 'Comparte 10 escondites', c: 'compartidas', n: 10, g: 50, ico: 'foto' },
  { id: 'amigos5', t: 'Plantilla propia', d: 'Ten 5 amigos', v: () => (typeof AMG !== 'undefined' ? AMG.lista.length : 0), n: 5, g: 40, ico: 'amigos' },
  { id: 'referidos3', t: 'Recursos Humanos recomienda', d: 'Trae a 3 amigos con tu código', v: () => (typeof REF !== 'undefined' && REF.datos ? REF.datos.cuentan || 0 : 0), n: 3, g: 75, ico: 'amigos' },
  { id: 'pegatinas100', t: 'Pegatina de oro', d: 'Manda 100 pegatinas', c: 'pegatinas', n: 100, g: 40, ico: 'pegatina' },
  { id: 'racha7', t: 'Siete días sin faltar', d: 'Haz una racha de 7 días', v: () => (typeof diarioEstado === 'function' ? diarioEstado().racha || 0 : 0), n: 7, g: 50, ico: 'calendario' },
  { id: 'racha30', t: 'Un mes sin baja', d: 'Haz una racha de 30 días', v: () => (typeof diarioEstado === 'function' ? diarioEstado().racha || 0 : 0), n: 30, g: 150, ico: 'calendario' },
  // armario, pase y misiones
  { id: 'conjunto1', t: 'Uniforme completo', d: 'Consigue un conjunto del Rumble entero', v: () => logroTengo(k => k.startsWith('conjuntos:')), n: 1, g: 50, ico: 'percha' },
  { id: 'piezas25', t: 'Ropero lleno', d: 'Ten 25 piezas en el armario', v: () => logroTengo(() => true), n: 25, g: 75, ico: 'percha' },
  { id: 'pase40', t: 'Pase cerrado', d: 'Llega al nivel 40 del pase', v: () => (typeof paseNivel === 'function' ? paseNivel() : 0), n: 40, g: 100, ico: 'pase' },
  { id: 'misiones100', t: 'Adicto a las tareas', d: 'Cobra 100 misiones diarias', c: 'misionesHechas', n: 100, g: 100, ico: 'calendario' },

  // SECRETOS: título y pista; lo que piden y la broma, al conseguirlos
  { id: 'sNoche', secreto: true, t: 'Turno de noche', d: 'Juega una partida entre las 0:00 y las 5:00', p: 'Hay horas en las que hasta el becario de guardia duerme.', b: 'Microblizz no paga la nocturnidad.', c: 'sNoche', n: 1, g: 40, ico: 'luna' },
  { id: 'sEstatua', secreto: true, t: 'Estatua de sal', d: 'Pasa toda la caza congelado sin que te despidan', p: 'La mejor forma de no ser visto es ser un mueble.', b: 'Recursos Humanos te ha confundido con una planta.', c: 'sEstatua', n: 1, g: 50, ico: 'postura' },
  { id: 'sTopo', secreto: true, t: 'El topo', d: 'Gana de colado a menos de dos pasos de un becario', p: 'A veces el mejor escondite es el más descarado.', b: 'Estaba ahí. Todo el rato.', c: 'sTopo', n: 1, g: 50, ico: 'ojo' },
  { id: 'sImprocedente', secreto: true, t: 'Despido improcedente', d: 'Haz 3 despidos improcedentes en una misma partida', p: 'Recursos Humanos quiere hablar contigo.', b: 'El comité de empresa ya tiene tu foto.', c: 'sImprocedente', n: 1, g: 20, ico: 'sello' },
  { id: 'sSinPintar', secreto: true, t: 'Ni una gota', d: 'Gana de colado sin pintarte nada', p: '¿Para qué pintarse?', b: 'Lo llamamos minimalismo corporativo.', c: 'sSinPintar', n: 1, g: 60, ico: 'pincel' },
  { id: 'sVago', secreto: true, t: 'Becario despistado', d: 'Acaba una partida de becario sin despedir a nadie', p: 'A veces lo mejor es no hacer nada.', b: 'Lo has apuntado como teletrabajo.', c: 'sVago', n: 1, g: 20, ico: 'linterna' },
  { id: 'sSilbato', secreto: true, t: 'Silbato de oro', d: 'Silba 10 veces por gusto en una partida y que no te despidan', p: 'El que avisa no es traidor.', b: 'Te han regalado un silbato nuevo. Por algo será.', c: 'sSilbato', n: 1, g: 40, ico: 'silbido' },
  { id: 'sUltimo', secreto: true, t: 'El último de la fila', d: 'Sé el último colado en pie en una partida de Contagio', p: 'Cuando todos tus compañeros llevan camisa.', b: 'Te ofrecieron un ascenso a becario. Dijiste que no.', c: 'sUltimo', n: 1, g: 50, ico: 'escudo' },
  { id: 'sVenganza', secreto: true, t: 'Fantasma pesado', d: 'Usa el poder del fantasma en los últimos 10 s y que gane tu bando', p: 'La venganza llega tarde, pero llega.', b: 'Ni despedido dejas de trabajar.', c: 'sVenganza', n: 1, g: 40, ico: 'fantasma' },
  { id: 'sAyuda', secreto: true, t: 'Leer las instrucciones', d: 'Abre «Cómo se juega»', p: 'Nadie lo hace. Tú sí.', b: 'Eres el primero en leerlo. Incluido quien lo escribió.', c: 'sAyuda', n: 1, g: 20, ico: 'papeles' },
  { id: 'sTaller', secreto: true, t: 'Al taller', d: 'Pasa 5 minutos seguidos en Mi escenario', p: 'Hay quien juega sin jugar.', b: 'Microblizz te cobrará el alquiler.', c: 'sTaller', n: 1, g: 20, ico: 'percha' },
  { id: 'sMalaSuerte', secreto: true, t: 'Me pasé de bueno', d: 'Que te despidan con un 100 % de camuflaje', p: 'El camuflaje perfecto no sirve contra la mala suerte.', b: 'El becario dice que fue sin querer.', c: 'sMalaSuerte', n: 1, g: 40, ico: 'pincel' },
  { id: 'sCoche', secreto: true, t: 'El coche del jefe vuela', d: 'Mira saltar el coche del jefe en el parking', p: 'En el sótano -2 pasan cosas que nadie cree.', b: 'El seguro no cubre «el coche se fue volando».', c: 'sCoche', n: 1, g: 60, ico: 'coche' },
];
// cuántas piezas del armario tienes de verdad (lo comprado o ganado; el DESBLOQUEAR TODO de las pruebas no cuenta)
function logroTengo(filtro) { const a = typeof armarioEstado === 'function' ? armarioEstado() : null; return a ? a.tengo.filter(filtro).length : 0; }
const logroPorId = id => LOGROS.find(l => l.id === id);

;
// Fans of Rouflage · LAS MISIONES DIARIAS, LAS SEMANALES Y LOS LOGROS: lo que se cuenta y cómo se cobra (datos en misiones-datos.js y logros-datos.js;
// la pantalla en misiones-pantalla.js). El juego avisa con misionEvento('despide' | 'silba' | 'granada' | 'poder' | 'comparte' | 'congela' | 'habilidad' |
// 'pegatina' | 'diario' | 'ayuda' | 'coche' | 'caza' | 'fin', ...) y aquí se decide qué cuenta. El progreso lo lleva esta partida: SAVE.misiones (el día),
// SAVE.semana (la semana, desde el lunes) y SAVE.logros (para siempre).
// Cobrar: sin cuenta (invitado, sin conexión o ?nube=0) suma las Gotas aquí; con cuenta (RFS) lo pide al servidor (rf_mision, servidor/58 y 88), que solo
// deja cobrar una vez cada misión de hoy, cada semanal de esta semana ('sem:id') y cada logro en la vida ('logro:id'). Lo cobrado en el servidor llega con
// su estado (estado.misiones = { dia, cobradas }, estado.semana = { sem, cobradas, empleado, diarias } y estado.logros = [ids]) por misionesDelServidor.
'use strict';

const MIS = { srv: null, srvSem: null, srvLogros: [], cobrando: false, taller: 0 };

function misionEstado() {
  const hoy = misionDia();
  if (!SAVE.misiones || SAVE.misiones.dia !== hoy) SAVE.misiones = { dia: hoy, prog: {}, roles: {}, cobradas: [] };
  const s = SAVE.misiones; if (!s.posturas) s.posturas = []; if (!s.mapas) s.mapas = []; if (!s.prog) s.prog = {}; if (!Array.isArray(s.cobradas)) s.cobradas = [];
  return s;
}
function semanaEstado() {
  const lunes = misionLunes();
  if (!SAVE.semana || SAVE.semana.sem !== lunes) SAVE.semana = { sem: lunes, prog: {}, mapas: [], modos: [], empleado: [], cobradas: [] };
  return SAVE.semana;
}
function logroEstado() {
  if (!SAVE.logros) SAVE.logros = { c: {}, cobrados: [] };
  const l = SAVE.logros; if (!l.c) l.c = {}; if (!Array.isArray(l.cobrados)) l.cobrados = [];
  for (const k of ['mapas', 'posturas', 'mapas90']) if (!Array.isArray(l.c[k])) l.c[k] = [];
  if (typeof l.c.seguidas !== 'number') l.c.seguidas = 0;
  return l;
}
// lo que dice el servidor (lo llama RFS.aplica con el estado de la cuenta)
function misionesDelServidor(e) {
  MIS.srv = e && e.misiones && typeof e.misiones === 'object' ? e.misiones : null;
  MIS.srvSem = e && e.semana && typeof e.semana === 'object' ? e.semana : null;
  MIS.srvLogros = e && Array.isArray(e.logros) ? e.logros : [];
}
const srvHoy = () => (MIS.srv && MIS.srv.dia === misionDia() && Array.isArray(MIS.srv.cobradas) ? MIS.srv.cobradas : []);
const srvSem = () => (MIS.srvSem && MIS.srvSem.sem === misionLunes() ? MIS.srvSem : null);
const unidos = (a, b) => [...new Set([...(a || []), ...(b || [])])];

/* ---------- progreso ---------- */
// las cobradas de hoy (aquí o en el servidor) sin contar la fija: es lo que cuenta la fija
const cobradasHoy = () => unidos(misionEstado().cobradas, srvHoy()).filter(id => id !== MISION_FIJA.id);
function misionProgreso(m) {
  if (m.id === MISION_FIJA.id) return Math.min(m.n, cobradasHoy().length);
  if (m.id === 'diario') return typeof diarioPuede === 'function' && !diarioPuede() ? 1 : Math.min(m.n, misionEstado().prog[m.id] || 0);
  return Math.min(m.n, misionEstado().prog[m.id] || 0);
}
const misionHecha = m => misionProgreso(m) >= m.n;
// cobrada aquí o en el servidor (las dos cuentan: así lo cobrado como invitado no se cobra otra vez al entrar con cuenta el mismo día)
const misionCobrada = m => misionEstado().cobradas.includes(m.id) || srvHoy().includes(m.id);
function semanalProgreso(m) {
  const s = semanaEstado(), v = srvSem();
  if (m.id === SEMANA_FIJA.id) return Math.min(m.n, unidos(s.empleado, v && v.empleado).length);
  if (m.id === 'wdiarias') return Math.min(m.n, Math.max(s.prog.wdiarias || 0, (v && v.diarias) || 0));
  if (m.id === 'wmapas') return Math.min(m.n, s.mapas.length);
  if (m.id === 'wmodos') return Math.min(m.n, s.modos.length);
  return Math.min(m.n, s.prog[m.id] || 0);
}
const semanalHecha = m => semanalProgreso(m) >= m.n;
const semanalCobrada = m => semanaEstado().cobradas.includes(m.id) || !!(srvSem() && Array.isArray(srvSem().cobradas) && srvSem().cobradas.includes(m.id));
function logroValor(l) {
  const c = logroEstado().c;
  if (l.v) { let v = 0; try { v = +l.v() || 0; } catch (e) { v = 0; } const k = 'v:' + l.id; if (v > (c[k] || 0)) c[k] = v; return c[k] || 0; }      // la mejor cifra vista (no baja nunca)
  const v = c[l.c]; return Array.isArray(v) ? v.length : v || 0;
}
const logroHecho = l => logroValor(l) >= l.n;
const logroCobrado = l => logroEstado().cobrados.includes(l.id) || MIS.srvLogros.includes(l.id);
const misionesPorCobrar = () => misionesDeHoy().filter(m => misionHecha(m) && !misionCobrada(m)).length + semanalesDeEsta().filter(m => semanalHecha(m) && !semanalCobrada(m)).length
  + LOGROS.filter(l => logroHecho(l) && !logroCobrado(l)).length;

/* ---------- contar ---------- */
function misionSuma(id, n) {
  const m = misionesDeHoy().find(x => x.id === id); if (!m || m.fija) return;
  const s = misionEstado(), antes = s.prog[id] || 0; if (antes >= m.n) return;
  s.prog[id] = Math.min(m.n, antes + n);
  if (s.prog[id] >= m.n) { avisa(tr('Misión completada: {m} (+{n} Gotas)', { m: tr(m.t), n: m.g }), 'bueno'); play('pop'); }
}
function misionPon(id, n) { const s = misionEstado(), antes = s.prog[id] || 0; if (n > antes) misionSuma(id, n - antes); }
function semanaSuma(id, n) {
  const m = semanalesDeEsta().find(x => x.id === id); if (!m || m.fija) return;
  const s = semanaEstado(), antes = semanalProgreso(m); if (antes >= m.n) return;
  s.prog[id] = Math.min(m.n, (s.prog[id] || 0) + n);
  if (semanalProgreso(m) >= m.n) { avisa(tr('Misión semanal completada: {m} (+{n} Gotas)', { m: tr(m.t), n: m.g }), 'bueno'); play('pop'); }
}
// las listas de la semana (mapas, modos): se apunta lo nuevo y se avisa al completarla
function semanaApunta(lista, id, valor) {
  const m = semanalesDeEsta().find(x => x.id === id), s = semanaEstado(); if (!m || s[lista].includes(valor)) return;
  const antes = semanalProgreso(m); s[lista].push(valor);
  if (antes < m.n && semanalProgreso(m) >= m.n) { avisa(tr('Misión semanal completada: {m} (+{n} Gotas)', { m: tr(m.t), n: m.g }), 'bueno'); play('pop'); }
}
function logroSuma(c, n) {
  const l = logroEstado(), antes = logroValor({ c });
  if (Array.isArray(l.c[c])) { if (!l.c[c].includes(n)) l.c[c].push(n); } else l.c[c] = (l.c[c] || 0) + n;
  const ahora = logroValor({ c });
  for (const x of LOGROS) if (x.c === c && antes < x.n && ahora >= x.n) avisa(x.secreto ? tr('¡Logro secreto descubierto: {t}! (+{n} Gotas)', { t: tr(x.t), n: x.g }) : tr('¡Logro conseguido: {t}! (+{n} Gotas)', { t: tr(x.t), n: x.g }), 'bueno');
}
// cada tipo de suceso: lo que cuenta. Devuelve false si no hay nada que guardar (no era tuyo, o no cuenta)
const MISION_EVENTOS = {
  despide(a, b, yo) {      // a: el despedido, b: quien despide
    if (a && a === yo && (+a.camo || 0) >= 100) logroSuma('sMalaSuerte', 1);
    if (!b || !b.jugador) return false;
    misionSuma('despide1', 1); misionSuma('despide3', 1); semanaSuma('wdespide', 1); logroSuma('despidos', 1);
    if (J.fase === 'caza' && J.reloj <= 30) misionSuma('ultimos30', 1);
  },
  silba(a, b) { if (!a || !a.jugador || b) return false; misionSuma('silbar3', 1); logroSuma('silbidos', 1); },      // b: forzado (no cuenta)
  granada(a) { if (!a || !a.jugador) return false; misionSuma('granada', 1); logroSuma('granadas', 1); },
  poder(a, b, yo) {
    misionSuma('poder', 1); semanaSuma('wpoder', 1); logroSuma('poderes', 1);
    if (J.fase === 'caza' && J.reloj <= 10 && yo) yo.venganza = true;      // «Fantasma pesado»: se mira al acabar si ganó tu bando
  },
  comparte() { misionSuma('compartir', 1); logroSuma('compartidas', 1); },
  congela(a) {      // a: quien se congela (solo tú)
    if (!a || !a.jugador) return false;
    const p = a.postura || 'firmes', s = misionEstado();
    if (!s.posturas.includes(p)) { s.posturas.push(p); misionPon('posturas2', s.posturas.length); }
    logroSuma('posturas', p);
  },
  habilidad(a) { if (!a || !a.jugador) return false; misionSuma('talento', 1); },
  pegatina() { semanaSuma('wpegatinas', 1); logroSuma('pegatinas', 1); },
  diario() { misionPon('diario', 1); },
  ayuda() { logroSuma('sAyuda', 1); },
  coche() { logroSuma('sCoche', 1); },
  caza(a, b, yo) { if (yo) { yo.semovio = !yo.congelado; yo.venganza = false; } return false; },      // empieza la caza: desde aquí cuenta «Estatua de sal»
  fin(a, b, yo) { misionFin(a || {}, yo); },
};
function misionEvento(tipo, a, b) {
  if (J.fase === 'sala') return;      // en la sala viva con amigos (sala-viva.js) no cuenta nada: ahí la habilidad y la granada no se gastan
  try {
    if (!Object.hasOwn(MISION_EVENTOS, tipo)) return;
    if (MISION_EVENTOS[tipo](a, b, J.yo) === false) return;
    guardaPartida(); misionBoton();
  } catch (e) { console.warn('[misiones]', e); }      // las misiones nunca rompen una partida
}
// al moverte durante la caza ya no eres una estatua (lo llama descongela, entes.js)
function misionDescongela(e) { if (e && e.jugador && J.fase === 'caza') e.semovio = true; }
// el modo de la partida (para Contagio, Ida y vuelta y Retrato robot)
const modoDePartida = () => (typeof modoEs === 'function' ? ['contagio', 'ida', 'retrato'].find(m => modoEs(m)) || 'normal' : 'normal');
// al acabar una partida (a: J.resultado): lo que cuenta para las misiones y los logros, por partes
function misionFin(r, yo) {
  if (!yo) return;
  const gana = !!r.victoria, colado = yo.clase === 'camaleon' || J.modo === 'camaleon', modo = modoDePartida(), mapa = MAPA_ACT && MAPA_ACT.id;
  misionFinBase(gana, colado);
  if (J.pvp) misionFinLinea(r, gana, modo); else if (gana) semanaApunta('modos', 'wmodos', 'normal');
  if (J.pvp && typeof RFP !== 'undefined' && RFP.info && RFP.info.privada && RFP.slots.filter(x => x.humano).length >= 2) semanaSuma('wamigos', 1);
  if (mapa) misionFinMapa(mapa);
  { const h = new Date().getHours(); if (h < 5) logroSuma('sNoche', 1); }
  if (colado) misionFinColado(r, yo, gana, modo, mapa); else misionFinBecario(gana);
  if (yo.venganza && (gana || r.bando)) logroSuma('sVenganza', 1);
  yo.venganza = false;
}
function misionFinBase(gana, colado) {      // jugar, ganar y el papel que hiciste
  const s = misionEstado();
  misionSuma('jugar3', 1); semanaSuma('wjugar', 1); logroSuma('partidas', 1);
  misionSuma(colado ? 'colado2' : 'becario2', 1);
  s.roles[colado ? 'colado' : 'becario'] = 1; misionPon('papeles', Object.keys(s.roles).length);
  if (gana) { misionSuma('ganar2', 1); semanaSuma('wganar', 1); logroSuma('victorias', 1); logroSuma(colado ? 'ganaColado' : 'ganaBecario', 1); }
}
function misionFinLinea(r, gana, modo) {      // en línea: la línea, el modo y quedar el primero
  misionSuma('linea', 1); semanaSuma('wlinea', 1); logroSuma('linea', 1);
  if (gana) misionSuma('linea2', 1);
  if (modo !== 'normal') misionSuma(modo, 1);
  if (gana) { semanaApunta('modos', 'wmodos', modo); if (modo !== 'normal') logroSuma({ contagio: 'ganaContagio', ida: 'ganaIda', retrato: 'ganaRetrato' }[modo], 1); }
  const rk = r.ranking || []; if (rk.length > 1 && rk[0] && rk[0].jugador) { misionSuma('primero', 1); logroSuma('primeros', 1); }
}
function misionFinMapa(mapa) {
  const s = misionEstado();
  logroSuma('mapas', mapa); semanaApunta('mapas', 'wmapas', mapa);
  if (!s.mapas.includes(mapa)) { s.mapas.push(mapa); misionPon('mapas3', s.mapas.length); }
  if (mapa === 'backrooms') misionSuma('backrooms', 1);
}
function misionFinColado(r, yo, gana, modo, mapa) {
  const l = logroEstado(), k = J.cuenta || {}, camo = +yo.camo || 0;
  if (!yo.fuera) {
    misionSuma('intacto', 1); semanaSuma('wintacto', 1); logroSuma('intactas', 1);
    l.c.seguidas++; misionPon('seguidas2', l.c.seguidas);
    if (yo.semovio === false) logroSuma('sEstatua', 1);      // (solo si llegó a empezar la caza)
    if (k.silbidos >= 10) logroSuma('sSilbato', 1);
    if (gana && !yo.pintado) logroSuma('sSinPintar', 1);
    if (gana && (J.cazadores || []).some(h => !h.fuera && Math.hypot(h.x - yo.x, h.y - yo.y) < 120)) logroSuma('sTopo', 1);
    if (modo === 'contagio' && J.camaleones.filter(e => e !== yo && !e.fuera && e.clase === 'camaleon').length === 0 && J.camaleones.length > 1) logroSuma('sUltimo', 1);
  } else l.c.seguidas = 0;
  if (camo > 80) { misionSuma('camo80', 1); semanaSuma('wcamo', 1); }
  if (camo >= 95) misionSuma('camo95', 1);
  if (camo >= 90) { logroSuma('camo90', 1); if (mapa) logroSuma('mapas90', mapa); }
  if (camo >= 100) logroSuma('camo100', 1);
  if (k.narices > 0) misionSuma('narices', Math.floor(k.narices));
}
function misionFinBecario(gana) {
  const k = J.cuenta || {};
  if (gana && !k.fallos) misionSuma('limpio', 1);
  if ((k.fallos || 0) >= 3) logroSuma('sImprocedente', 1);
  if (!(k.aciertos > 0)) logroSuma('sVago', 1);
}
// «Al taller»: 5 minutos seguidos en Mi escenario (se mira cada 5 s; al salir vuelve a cero)
setInterval(() => {
  try {
    const p = typeof E === 'function' && E('p-escenario');
    if (!p || p.hidden || document.hidden) { MIS.taller = 0; return; }
    MIS.taller += 5; if (MIS.taller >= 300 && !logroHecho(logroPorId('sTaller'))) { logroSuma('sTaller', 1); guardaPartida(); misionBoton(); }
  } catch (e) { /* nunca molesta */ }
}, 5000);

/* ---------- cobrar ---------- */
// id: 'xxx' (de hoy), 'sem:xxx' (de la semana) o 'logro:xxx'
async function misionCobra(id) {
  if (MIS.cobrando) return;
  const logro = id.startsWith('logro:'), sem = id.startsWith('sem:'), clave = logro ? id.slice(6) : sem ? id.slice(4) : id;
  const x = logro ? logroPorId(clave) : sem ? semanalesDeEsta().find(m => m.id === clave) : misionesDeHoy().find(m => m.id === clave);
  if (!x) return;
  if (logro ? !logroHecho(x) || logroCobrado(x) : sem ? !semanalHecha(x) || semanalCobrada(x) : !misionHecha(x) || misionCobrada(x)) return;
  const trasCobrar = () => {      // lo que cuenta haber cobrado: la fija del día, las semanales de misiones y el logro de misiones
    if (logro || sem) return;
    const s = semanaEstado();
    if (x.id === MISION_FIJA.id) { if (!s.empleado.includes(misionDia())) s.empleado.push(misionDia()); }
    else { semanaSuma('wdiarias', 1); logroSuma('misionesHechas', 1); }
  };
  if (RFS.activo()) {
    MIS.cobrando = true;
    try { await RFS.llama('rf_mision', { p_id: id }); trasCobrar(); guardaPartida(); play('select'); MIS.celebra = x.g; }
    catch (e) { RFS.error(e); }
    MIS.cobrando = false;
  } else {
    SAVE.gotas = (SAVE.gotas || 0) + x.g;
    if (logro) logroEstado().cobrados.push(x.id); else if (sem) semanaEstado().cobradas.push(x.id); else misionEstado().cobradas.push(x.id);
    trasCobrar(); guardaPartida(); play('select'); MIS.celebra = x.g;
  }
  misionBoton(); if (typeof misionesPinta === 'function' && !E('p-misiones').hidden) misionesPinta();
  if (MIS.celebra && typeof misionCelebra === 'function') misionCelebra(MIS.celebra); MIS.celebra = 0;      // las gotas volando (misiones-pantalla.js)
}
// el botón del título, con su punto cuando hay algo por cobrar
function misionBoton() { const b = E('b-misiones'); if (b) b.classList.toggle('aviso', misionesPorCobrar() > 0); }

;
// Fans of Rouflage · LOS DIBUJOS DE LAS MISIONES Y LOGROS: cada uno es una insignia (medalla redonda para las misiones, con borde de sello
// para los logros) del color de su dificultad o de su metal (bronce, plata, oro), con brillo, y encima el dibujo de lo que pide, con el
// contorno grueso y los colores del juego. pintaInsignia(c, w, ico, tono, estado): estado 'lista' (brilla), 'cobrada' o 'bloqueada' (gris).
'use strict';
const TONOS_MIS = {
  facil: ['#9df07a', '#3fae2a'], media: ['#ffd37a', '#f08a1a'], dificil: ['#e29bff', '#8a3ad8'],
  bronce: ['#f3b67a', '#a8602a'], plata: ['#f1f4fa', '#9aa6bc'], oro: ['#ffe58a', '#e0a11f'],
  fija: ['#fff09a', '#f0a81a'], semana: ['#9ff0ff', '#2a9ab8'], secreto: ['#7d8aa8', '#2f3750'],
};
function pintaInsignia(c, w, ico, tono, estado) {
  const [claro, oscuro] = TONOS_MIS[tono] || TONOS_MIS.media, R = 29, logro = ['bronce', 'plata', 'oro', 'secreto'].includes(tono);
  c.save(); c.scale(w / 64, w / 64); c.lineJoin = 'round'; c.lineCap = 'round';
  if (estado === 'lista') {      // un halo detrás, para que se vea que se puede cobrar
    const g = c.createRadialGradient(32, 32, 20, 32, 32, 34); g.addColorStop(0, 'rgba(255,240,150,.9)'); g.addColorStop(1, 'rgba(255,240,150,0)');
    c.fillStyle = g; c.beginPath(); c.arc(32, 32, 34, 0, TAU); c.fill();
  }
  // la medalla: sello dentado (logros) o redonda (misiones), con su degradado, un aro claro dentro y el brillo de arriba
  const borde = () => { c.beginPath(); if (logro) for (let k = 0; k <= 32; k++) { const a = k / 32 * TAU, r = k % 2 ? R - 2.6 : R + 1; c.lineTo(32 + Math.cos(a) * r, 33 + Math.sin(a) * r); } else c.arc(32, 33, R, 0, TAU); c.closePath(); };
  borde(); c.fillStyle = OL; c.fill();
  c.save(); c.translate(0, -1.5); borde(); const gr = c.createLinearGradient(0, 4, 0, 62); gr.addColorStop(0, claro); gr.addColorStop(1, oscuro); c.fillStyle = gr; c.fill(); c.lineWidth = 3.4; c.strokeStyle = OL; c.stroke(); c.restore();
  c.beginPath(); c.arc(32, 31.5, R - 6.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.18)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
  c.save(); c.beginPath(); c.arc(32, 31.5, R - 2, 0, TAU); c.clip(); c.beginPath(); c.ellipse(26, 14, 22, 9, -0.25, 0, TAU); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.restore();
  // el dibujo, con su sombra
  c.save(); c.translate(32, 32.5); c.globalAlpha = 0.35; c.translate(1.5, 2.5); DIBUJOS_MIS[ico] && DIBUJOS_MIS[ico](c, true); c.restore();
  c.save(); c.translate(32, 32.5); DIBUJOS_MIS[ico] && DIBUJOS_MIS[ico](c, false); c.restore();
  if (estado === 'lista') for (const [x, y, r] of [[10, 12, 3.4], [54, 18, 2.6], [50, 52, 2.2]]) chispa(c, x, y, r);
  if (estado === 'bloqueada' || estado === 'cobrada') {      // en gris (bloqueada: con candado)
    c.globalCompositeOperation = 'saturation'; borde(); c.fillStyle = '#888'; c.fill(); c.globalCompositeOperation = 'source-over';
    if (estado === 'bloqueada') { c.fillStyle = 'rgba(20,10,40,.25)'; borde(); c.fill(); candado(c, 48, 50); }
  }
  c.restore();
}
const chispa = (c, x, y, r) => { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr2 = k % 2 ? r * 0.32 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fillStyle = '#fff'; c.fill(); };
function candado(c, x, y) {
  c.lineWidth = 3; c.strokeStyle = OL; c.beginPath(); c.arc(x, y - 6, 4.6, Math.PI, 0); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#c9cfdc'; c.stroke();
  c.beginPath(); c.roundRect(x - 7, y - 6, 14, 11, 2.5); c.fillStyle = '#ffcb3d'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = OL; c.stroke(); c.fillStyle = OL; c.fillRect(x - 1, y - 3, 2, 4);
}

// los dibujos, centrados en 0,0 y de unos 34 de lado. `sombra`: solo la silueta en oscuro (para la sombra de detrás)
const DIBUJOS_MIS = (() => {
  let S = false;
  const f = (c, col, lw = 2.6) => { c.fillStyle = S ? OL : col; c.fill(); if (!S) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); } };
  const st = (c, col, lw) => { c.lineWidth = lw; c.strokeStyle = S ? OL : col; c.stroke(); };
  const brillo = (c, pts) => { if (S) return; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const galleta = (c, col) => {      // la galleta del juego, de frente, saludando
    c.beginPath(); c.arc(0, -9, 8.5, 0, TAU); c.moveTo(-6, -2); c.lineTo(6, -2); c.lineTo(8, 13); c.lineTo(-8, 13); c.closePath(); f(c, col);
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(-13, 6); st(c, OL, 6.5); c.beginPath(); c.moveTo(-6, 0); c.lineTo(-13, 6); st(c, col, 3.6);
    c.beginPath(); c.moveTo(6, 0); c.lineTo(13, -8); st(c, OL, 6.5); c.beginPath(); c.moveTo(6, 0); c.lineTo(13, -8); st(c, col, 3.6);
    if (!S) { c.fillStyle = OL; circ(c, -3, -10, 1.4); c.fill(); circ(c, 3, -10, 1.4); c.fill(); c.beginPath(); c.arc(0, -7.5, 2.6, 0.2, Math.PI - 0.2); c.lineWidth = 1.4; c.strokeStyle = OL; c.stroke(); c.fillStyle = 'rgba(255,110,150,.6)'; circ(c, -5.5, -7, 1.6); c.fill(); circ(c, 5.5, -7, 1.6); c.fill(); }
  };
  const D = {
    partida(c) { galleta(c, '#f4e3c8'); if (!S) { c.save(); c.translate(10, 9); c.beginPath(); c.arc(0, 0, 6.5, 0, TAU); c.fillStyle = '#ff7a1a'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.moveTo(-2, -3.4); c.lineTo(3.6, 0); c.lineTo(-2, 3.4); c.closePath(); c.fillStyle = '#fff6ea'; c.fill(); c.restore(); } },
    silbido(c) {      // el silbato, con el cordón y las ondas
      c.beginPath(); c.moveTo(-15, -6); c.lineTo(4, -6); c.arc(6, 4, 10, -Math.PI / 2, Math.PI * 1.5); c.lineTo(-15, 4); c.closePath(); f(c, '#ffcb3d');
      circ(c, 6, 4, 4); f(c, '#e0a11f', 2); brillo(c, [-12, -3, 0, -3]);
      c.beginPath(); c.moveTo(-15, 4); c.quadraticCurveTo(-18, 14, -8, 15); st(c, '#ff4b5c', 2.2);
      if (!S) for (const r of [6, 11]) { c.beginPath(); c.arc(-15, -12, r, -2.4, -1.4); c.lineWidth = 2.4; c.strokeStyle = '#fff6ea'; c.stroke(); }
    },
    humo(c) {      // la granada y su nube
      c.beginPath(); c.arc(-6, 2, 8, Math.PI * 0.5, Math.PI * 1.5); c.arc(1, -7, 9.5, Math.PI, Math.PI * 1.95); c.arc(10, 0, 8, Math.PI * 1.4, Math.PI * 0.5); c.closePath(); f(c, '#dfe5f0');
      brillo(c, [-6, -6, 0, -12]);
      circ(c, 6, 10, 7.5); f(c, '#4b6a3a'); rr(c, 3, 1, 6, 4, 1.5); f(c, '#9aa6bc', 2); c.beginPath(); c.moveTo(9, 2); c.quadraticCurveTo(15, -1, 14, 5); st(c, OL, 2);
      if (!S) { c.beginPath(); c.moveTo(1, 9); c.lineTo(11, 9); c.moveTo(1, 13); c.lineTo(11, 13); c.lineWidth = 1.4; c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke(); }
    },
    foto(c) {      // la cámara con el flash
      rr(c, -16, -8, 32, 22, 5); f(c, '#39a0e8'); rr(c, -9, -13, 10, 6, 2); f(c, '#39a0e8'); rr(c, 8, -11, 6, 4, 1.5); f(c, '#fff6ea', 2);
      circ(c, 0, 3, 8.5); f(c, '#20283c'); circ(c, 0, 3, 5); f(c, '#7fd3ff', 2); if (!S) { c.fillStyle = '#fff'; circ(c, -2, 1, 1.8); c.fill(); }
      brillo(c, [-13, -5, -7, -5]); if (!S) chispa(c, 15, -15, 5);
    },
    sello(c) {      // el sello de DESPEDIDO con su tinta
      if (!S) { c.save(); c.translate(1, 11); c.rotate(-0.12); rr(c, -15, -5, 30, 10, 2); c.fillStyle = 'rgba(255,75,92,.25)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#ff4b5c'; c.stroke(); c.fillStyle = '#ff4b5c'; c.font = '700 6px ' + LETRA_GORDA; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr('DESPEDIDO'), 0, 0.5); c.restore(); }
      rr(c, -4.5, -17, 9, 12, 4); f(c, '#b45cff'); rr(c, -12, -6, 24, 7, 3); f(c, '#8a3ad8'); rr(c, -11, 1, 22, 4, 1.5); f(c, '#ff4b5c', 2); brillo(c, [-2, -14, -2, -9]);
    },
    copa(c) {      // el trofeo con su estrella
      c.beginPath(); c.moveTo(-11, -15); c.lineTo(11, -15); c.quadraticCurveTo(11, 4, 0, 5); c.quadraticCurveTo(-11, 4, -11, -15); c.closePath(); f(c, '#ffcb3d');
      c.beginPath(); c.moveTo(-11, -11); c.quadraticCurveTo(-19, -10, -14, -2); c.moveTo(11, -11); c.quadraticCurveTo(19, -10, 14, -2); st(c, OL, 2.8);
      rr(c, -3, 5, 6, 6, 1); f(c, '#e0a11f', 2); rr(c, -9, 11, 18, 6, 2); f(c, '#e0a11f', 2.4);
      brillo(c, [-7, -12, -7, -3]);
      if (!S) { c.save(); c.translate(0, -6); c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.2 : 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#fff6ea'; c.fill(); c.restore(); }
    },
    papeles(c) {      // la linterna del becario y el pincel del colado, cruzados
      c.save(); c.rotate(-0.7); rr(c, -3.5, -16, 7, 22, 2); f(c, '#3a7de0'); rr(c, -6, -20, 12, 7, 2); f(c, '#c9cfdc', 2.2); if (!S) { c.beginPath(); c.moveTo(-6, -21); c.lineTo(-11, -33); c.lineTo(11, -33); c.lineTo(6, -21); c.closePath(); c.fillStyle = 'rgba(255,236,150,.45)'; c.fill(); } c.restore();
      c.save(); c.rotate(0.7); rr(c, -2.5, -4, 5, 20, 2); f(c, '#b4703a', 2.2); rr(c, -4, -9, 8, 6, 1); f(c, '#c9cfdc', 2); c.beginPath(); c.moveTo(-4, -9); c.quadraticCurveTo(-4.5, -17, 0, -20); c.quadraticCurveTo(4.5, -17, 4, -9); c.closePath(); f(c, '#7ee04a', 2.2); c.restore();
    },
    red(c) {      // el mundo y la señal
      circ(c, -2, 3, 13); f(c, '#39d5e8');
      if (!S) { c.save(); circ(c, -2, 3, 13); c.clip(); c.fillStyle = '#7ee04a'; c.beginPath(); c.ellipse(-8, -1, 6, 4, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(4, 9, 6, 3.6, -0.3, 0, TAU); c.fill(); c.restore(); circ(c, -2, 3, 13); c.lineWidth = 2.6; c.strokeStyle = OL; c.stroke(); }
      brillo(c, [-10, -4, -6, -8]);
      if (!S) for (const r of [5, 9.5]) { c.beginPath(); c.arc(11, -9, r, -Math.PI * 0.85, -Math.PI * 0.15); c.lineWidth = 2.6; c.strokeStyle = OL; c.stroke(); c.lineWidth = 1.4; c.strokeStyle = '#fff6ea'; c.stroke(); }
      if (!S) { circ(c, 11, -9, 2.2); c.fillStyle = '#fff6ea'; c.fill(); }
    },
    mapa(c) {      // el plano con el camino y la X
      c.beginPath(); c.moveTo(-16, -11); c.lineTo(-6, -14); c.lineTo(6, -11); c.lineTo(16, -14); c.lineTo(16, 12); c.lineTo(6, 15); c.lineTo(-6, 12); c.lineTo(-16, 15); c.closePath(); f(c, '#ffe07a');
      if (!S) { c.fillStyle = 'rgba(0,0,0,.08)'; c.beginPath(); c.moveTo(-6, -14); c.lineTo(6, -11); c.lineTo(6, 15); c.lineTo(-6, 12); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-6, -14); c.lineTo(-6, 12); c.moveTo(6, -11); c.lineTo(6, 15); c.lineWidth = 1.6; c.strokeStyle = OL; c.stroke();
        c.setLineDash([2.5, 2.5]); c.beginPath(); c.moveTo(-12, 9); c.quadraticCurveTo(-4, -4, 7, -2); c.lineWidth = 1.8; c.strokeStyle = '#3a7de0'; c.stroke(); c.setLineDash([]);
        c.lineWidth = 3.2; c.strokeStyle = '#ff4b5c'; c.beginPath(); c.moveTo(8, -7); c.lineTo(13, -2); c.moveTo(13, -7); c.lineTo(8, -2); c.stroke(); }
    },
    fantasma(c) {      // el fantasma diciendo «¡buuu!»
      c.beginPath(); c.moveTo(-11, 14); c.lineTo(-11, -2); c.arc(0, -3, 11, Math.PI, 0); c.lineTo(11, 14); for (let k = 0; k < 4; k++) c.quadraticCurveTo(11 - k * 5.5 - 2.75, 10 + (k % 2) * 4, 11 - (k + 1) * 5.5, 14); c.closePath(); f(c, '#eef6ff');
      brillo(c, [-7, -6, -5, -10]);
      if (!S) { c.fillStyle = OL; c.beginPath(); c.ellipse(-4, -3, 2, 2.8, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(4, -3, 2, 2.8, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 4, 2.4, 3.2, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,110,150,.55)'; c.beginPath(); c.ellipse(-7.5, 2, 2, 1.2, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(7.5, 2, 2, 1.2, 0, 0, TAU); c.fill(); }
    },
    ojo(c) {      // el ojo del becario y la gota de sudor de quien está delante
      c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(0, -16, 17, 0); c.quadraticCurveTo(0, 16, -17, 0); c.closePath(); f(c, '#fff6ea');
      circ(c, 0, 0, 7.5); f(c, '#39a0e8', 2.2); circ(c, 0, 0, 3.4); if (!S) { c.fillStyle = OL; c.fill(); c.fillStyle = '#fff'; circ(c, -2.2, -2.4, 1.6); c.fill(); }
      if (!S) for (const k of [-10, -4, 3, 9]) { c.beginPath(); c.moveTo(k, -8 + Math.abs(k) * 0.25); c.lineTo(k * 1.15, -13 + Math.abs(k) * 0.25); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); }
      c.beginPath(); c.moveTo(14, 6); c.quadraticCurveTo(19, 12, 14, 15); c.quadraticCurveTo(9, 12, 14, 6); c.closePath(); f(c, '#8fd3ff', 2);
    },
    escudo(c) {
      c.beginPath(); c.moveTo(0, -16); c.lineTo(14, -10); c.quadraticCurveTo(14, 8, 0, 16); c.quadraticCurveTo(-14, 8, -14, -10); c.closePath(); f(c, '#7ee04a');
      if (!S) { c.beginPath(); c.moveTo(0, -16); c.lineTo(0, 16); c.quadraticCurveTo(14, 8, 14, -10); c.closePath(); c.fillStyle = 'rgba(0,0,0,.12)'; c.fill(); }
      brillo(c, [-9, -8, -9, 1]);
      c.beginPath(); c.moveTo(-6, 0); c.lineTo(-1, 5); c.lineTo(7, -5); st(c, OL, 5.4); c.beginPath(); c.moveTo(-6, 0); c.lineTo(-1, 5); c.lineTo(7, -5); st(c, '#fff6ea', 2.6);
    },
    pincel(c) {      // el pincel y su salpicadura de colores
      if (!S) for (const [x, y, r, col] of [[-10, 10, 6, '#39d5e8'], [-3, 13, 3.6, '#ff6fb5'], [-14, 2, 3, '#ffcb3d']]) { circ(c, x, y, r); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); }
      c.save(); c.translate(3, -1); c.rotate(0.75); rr(c, -3, -1, 6, 19, 2.4); f(c, '#b4703a'); rr(c, -4.5, -6, 9, 6, 1); f(c, '#c9cfdc', 2.2);
      c.beginPath(); c.moveTo(-4.5, -6); c.quadraticCurveTo(-5, -15, 0, -18); c.quadraticCurveTo(5, -15, 4.5, -6); c.closePath(); f(c, '#ff4b5c'); brillo(c, [-1.5, -13, -1.5, -8]); c.restore();
    },
    reloj(c) {      // el cronómetro
      rr(c, -3.5, -18, 7, 5, 1.5); f(c, '#c9cfdc', 2.2); c.beginPath(); c.moveTo(9, -12); c.lineTo(12, -15); st(c, OL, 3);
      circ(c, 0, 2, 14); f(c, '#ff4b5c'); circ(c, 0, 2, 10); f(c, '#fff6ea', 2.2);
      if (!S) { for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 8, 2 + Math.sin(a) * 8); c.lineTo(Math.cos(a) * 9.4, 2 + Math.sin(a) * 9.4); c.lineWidth = 1.2; c.strokeStyle = OL; c.stroke(); }
        c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -5); c.moveTo(0, 2); c.lineTo(5, 4); c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.moveTo(0, 2); c.arc(0, 2, 9, -Math.PI / 2, -Math.PI / 2 + 1.1); c.closePath(); c.fillStyle = 'rgba(255,75,92,.3)'; c.fill(); }
      brillo(c, [-9, -6, -5, -9]);
    },
    // ---- los nuevos (24-10-2026): misiones semanales, logros nuevos y secretos ----
    postura(c) {      // la galleta en estrella, con su escarcha de congelada
      c.beginPath(); c.arc(0, -10, 7.5, 0, TAU); c.moveTo(-5, -3); c.lineTo(5, -3); c.lineTo(7, 9); c.lineTo(-7, 9); c.closePath(); f(c, '#f4e3c8');
      for (const [x0, y0, x1, y1] of [[-5, -1, -15, -9], [5, -1, 15, -9], [-4, 8, -11, 16], [4, 8, 11, 16]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); st(c, OL, 6.2); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); st(c, '#f4e3c8', 3.4); }
      if (!S) { c.fillStyle = OL; circ(c, -2.6, -11, 1.3); c.fill(); circ(c, 2.6, -11, 1.3); c.fill(); for (const [x, y, r] of [[13, -14, 3.2], [-13, 13, 2.6]]) chispa(c, x, y, r); c.fillStyle = 'rgba(159,232,255,.45)'; c.beginPath(); c.arc(0, -10, 7.5, Math.PI, TAU); c.fill(); }
    },
    regalo(c) {      // la caja del premio diario con su lazo
      rr(c, -14, -4, 28, 19, 3); f(c, '#ff4b5c'); rr(c, -16, -10, 32, 8, 2.5); f(c, '#ff6f7c');
      rr(c, -3.5, -10, 7, 25, 1); f(c, '#ffcb3d', 2.2);
      c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(-14, -22, -16, -8, 0, -10); c.moveTo(0, -10); c.bezierCurveTo(14, -22, 16, -8, 0, -10); f(c, '#ffcb3d', 2.4);
      brillo(c, [-12, -7, -6, -7]);
    },
    linterna(c) {      // la linterna del becario con su haz
      if (!S) { c.beginPath(); c.moveTo(6, -6); c.lineTo(18, -16); c.lineTo(18, 6); c.closePath(); c.fillStyle = 'rgba(255,240,150,.55)'; c.fill(); }
      c.save(); c.rotate(-0.35); rr(c, -16, -4, 20, 9, 3); f(c, '#3a7de0'); rr(c, 3, -7, 7, 15, 2); f(c, '#c9cfdc', 2.4); if (!S) { c.fillStyle = '#fff6a0'; c.fillRect(8, -5, 2, 11); } brillo(c, [-13, -2, -2, -2]); c.restore();
    },
    rayo(c) {      // el rayo de los talentos
      c.beginPath(); c.moveTo(4, -17); c.lineTo(-10, 2); c.lineTo(-1, 2); c.lineTo(-5, 17); c.lineTo(10, -3); c.lineTo(1, -3); c.closePath(); f(c, '#ffcb3d', 2.8);
      brillo(c, [2, -12, -5, -1]);
    },
    estrella(c) {      // la estrella del Empleado del día / del mes
      c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 7.5 : 17; c.lineTo(Math.cos(a) * r, 1 + Math.sin(a) * r); } c.closePath(); f(c, '#ffcb3d', 3);
      brillo(c, [-6, -4, -1, -10]); if (!S) { c.fillStyle = OL; circ(c, -3.5, 1, 1.4); c.fill(); circ(c, 3.5, 1, 1.4); c.fill(); c.beginPath(); c.arc(0, 3.5, 3, 0.2, Math.PI - 0.2); c.lineWidth = 1.6; c.strokeStyle = OL; c.stroke(); }
    },
    amigos(c) {      // dos galletas juntas
      c.save(); c.translate(-7, 2); c.scale(0.78, 0.78); galleta(c, '#cfe8ff'); c.restore();
      c.save(); c.translate(7, 1); c.scale(0.82, 0.82); galleta(c, '#f4e3c8'); c.restore();
    },
    calendario(c) {      // la hoja del calendario con la marca
      rr(c, -14, -12, 28, 27, 4); f(c, '#fff6ea'); rr(c, -14, -12, 28, 8, 3); f(c, '#ff4b5c');
      for (const x of [-7, 7]) { rr(c, x - 1.6, -16, 3.2, 7, 1.5); f(c, '#c9cfdc', 1.8); }
      if (!S) { c.fillStyle = 'rgba(29,37,54,.25)'; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) c.fillRect(-10 + i * 6, -1 + j * 5, 3.4, 3); }
      c.beginPath(); c.moveTo(-3, 6); c.lineTo(1, 10); c.lineTo(10, -1); st(c, OL, 5); c.beginPath(); c.moveTo(-3, 6); c.lineTo(1, 10); c.lineTo(10, -1); st(c, '#7ee04a', 2.8);
    },
    pegatina(c) {      // una pegatina con la esquina levantada
      c.beginPath(); c.moveTo(-14, -14); c.lineTo(14, -14); c.lineTo(14, 5); c.lineTo(5, 14); c.lineTo(-14, 14); c.closePath(); f(c, '#fff6ea', 3);
      c.beginPath(); c.moveTo(14, 5); c.lineTo(5, 5); c.lineTo(5, 14); c.closePath(); f(c, '#c9cfdc', 2.4);
      if (!S) { c.fillStyle = '#ff6fb5'; circ(c, -3, -3, 7); c.fill(); c.fillStyle = OL; circ(c, -5.5, -4.5, 1.3); c.fill(); circ(c, -0.5, -4.5, 1.3); c.fill(); c.beginPath(); c.arc(-3, -2, 2.6, 0.2, Math.PI - 0.2); c.lineWidth = 1.5; c.strokeStyle = OL; c.stroke(); }
    },
    percha(c) {      // la percha del armario con una camiseta
      c.beginPath(); c.moveTo(0, -9); c.lineTo(0, -12); c.arc(3, -12, 3, Math.PI, Math.PI * 1.9); st(c, OL, 2.8);
      c.beginPath(); c.moveTo(-15, -2); c.lineTo(-7, -9); c.lineTo(7, -9); c.lineTo(15, -2); c.lineTo(11, 3); c.lineTo(8, 1); c.lineTo(8, 15); c.lineTo(-8, 15); c.lineTo(-8, 1); c.lineTo(-11, 3); c.closePath(); f(c, '#39d5e8');
      if (!S) { c.beginPath(); c.moveTo(-3, -9); c.quadraticCurveTo(0, -5, 3, -9); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); } brillo(c, [-5, -5, -5, 9]);
    },
    pase(c) {      // el ticket del pase de temporada
      c.beginPath(); c.moveTo(-16, -10); c.lineTo(16, -10); c.lineTo(16, -3); c.arc(16, 1, 4, -Math.PI / 2, Math.PI / 2, true); c.lineTo(16, 10); c.lineTo(-16, 10); c.lineTo(-16, 5); c.arc(-16, 1, 4, Math.PI / 2, -Math.PI / 2, true); c.closePath(); f(c, '#ffcb3d');
      if (!S) { c.setLineDash([2.5, 2.5]); c.beginPath(); c.moveTo(7, -8); c.lineTo(7, 8); c.lineWidth = 1.6; c.strokeStyle = OL; c.stroke(); c.setLineDash([]); c.font = '11px "Luckiest Guy", "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = OL; c.fillText('40', -4, 1); }
      brillo(c, [-12, -6, 3, -6]);
    },
    luna(c) {      // la luna del turno de noche, con sus Z
      c.beginPath(); c.arc(-2, 2, 14, 0.9, Math.PI * 1.75); c.arc(5, -3, 10, Math.PI * 1.6, 0.95, true); c.closePath(); f(c, '#ffe58a');
      brillo(c, [-10, -4, -8, 6]); if (!S) { c.font = '900 9px sans-serif'; c.fillStyle = '#fff6ea'; c.fillText('z', 9, -9); c.font = '900 7px sans-serif'; c.fillText('z', 14, -14); }
    },
    coche(c) {      // el coche del jefe en el aire, con los chorros de abajo
      if (!S) for (const x of [-9, 9]) { c.beginPath(); c.moveTo(x - 3, 9); c.lineTo(x, 17); c.lineTo(x + 3, 9); c.fillStyle = '#bff3ff'; c.fill(); }
      c.beginPath(); c.moveTo(-17, 4); c.lineTo(-15, -3); c.lineTo(-8, -5); c.lineTo(-4, -12); c.lineTo(7, -12); c.lineTo(11, -5); c.lineTo(16, -3); c.lineTo(17, 4); c.quadraticCurveTo(17, 8, 13, 8); c.lineTo(-13, 8); c.quadraticCurveTo(-17, 8, -17, 4); c.closePath(); f(c, '#ff4b5c');
      rr(c, -2.5, -10, 8, 5, 1.5); f(c, '#9fe8ff', 2); circ(c, -10, 8, 4); f(c, '#20283c', 2.2); circ(c, 10, 8, 4); f(c, '#20283c', 2.2); brillo(c, [-13, -1, -6, -3]);
    },
    secreto(c) {      // el interrogante de un logro secreto aún sin descubrir
      if (!S) { c.font = '30px "Luckiest Guy", "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = OL; c.strokeText('?', 0, 2); c.fillStyle = '#fff6ea'; c.fillText('?', 0, 2); }
      else { c.font = '30px "Luckiest Guy", "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = OL; c.fillText('?', 0, 2); }
    },
  };
  const out = {};
  for (const k in D) out[k] = (c, sombra) => { S = sombra; try { D[k](c); } finally { S = false; } };
  return out;
})();
