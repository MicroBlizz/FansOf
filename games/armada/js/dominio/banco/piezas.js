// Fans of Armada · dominio · PIEZAS del banco de aspecto: los dos cascos (acorazado y corbeta) con sus huecos y motores, el catálogo de
// torres y módulos y lo que lleva montado cada casco al abrir el banco. Solo datos, en formas primitivas (dominio/banco/formas.js): de
// ellas salen a la vez el 3D sencillo, las lonchas y los cubos. Ejes: x a proa, y a estribor, z arriba; unidades en vóxeles.
// Una torre se dibuja mirando a +x con su pivote en el origen; un módulo, con su base en z = 0 y su «arriba» en +z (el montaje lo tumba
// en los huecos de los costados). Los colores son claves que traduce cada adaptador.
'use strict';
AR.piezas = (() => {
  const caja = (c, m, color) => ({ forma: 'caja', c, m, color });
  const elip = (c, m, color) => ({ forma: 'elipsoide', c, m, color });
  const cil = (c, m, color, eje = 'z') => ({ forma: 'cilindro', c, m, color, eje });
  const cuna = (c, m, color, punta) => ({ forma: 'cuna', c, m, color, punta });
  const base = r => cil([0, 0, 0.6], [r, r, 0.6], 'casco2');

  // ---- torres, una por familia del juguete (armas en ajustes.js; el «laser» del banco es su láser de haz)
  const torres = {
    canon: {
      id: 'canon', tipo: 'torre', familia: 'canon',
      formas: [base(3.4), cuna([0.4, 0, 2.6], [3.6, 3, 1.5], 'casco', 0.7), caja([-1.6, 0, 4.2], [1.2, 2.2, 0.3], 'acento'),
        cil([6, -1.2, 2.6], [3.4, 0.55, 0.55], 'oscuro', 'x'), cil([6, 1.2, 2.6], [3.4, 0.55, 0.55], 'oscuro', 'x')],
      bocas: [[9.6, -1.2, 2.6], [9.6, 1.2, 2.6]],
    },
    laser: {
      id: 'laser', tipo: 'torre', familia: 'laser',
      formas: [base(3.2), elip([0, 0, 2.2], [3, 2.8, 2.2], 'casco'), cil([4.4, 0, 2.8], [2.6, 0.8, 0.8], 'oscuro', 'x'),
        cil([7.2, 0, 2.8], [0.5, 1.1, 1.1], 'cristal', 'x'), caja([-1.8, 0, 3.8], [0.6, 1.6, 0.4], 'acento')],
      bocas: [[7.8, 0, 2.8]],
    },
    misil: {
      id: 'misil', tipo: 'torre', familia: 'misil',
      formas: [base(3.2), caja([0, 0, 2.8], [3, 3.2, 1.9], 'casco'), caja([-1, 0, 4.9], [1.6, 3.2, 0.3], 'acento'),
        cil([3.1, -1.4, 3.6], [0.3, 0.7, 0.7], 'oscuro', 'x'), cil([3.1, 1.4, 3.6], [0.3, 0.7, 0.7], 'oscuro', 'x'),
        cil([3.1, -1.4, 2], [0.3, 0.7, 0.7], 'oscuro', 'x'), cil([3.1, 1.4, 2], [0.3, 0.7, 0.7], 'oscuro', 'x')],
      bocas: [[3.6, -1.4, 3.6], [3.6, 1.4, 3.6], [3.6, -1.4, 2], [3.6, 1.4, 2]],
    },
    // gatling: torreta baja con un haz de cañones finos
    gatling: {
      id: 'gatling', tipo: 'torre', familia: 'gatling',
      formas: [base(2.6), elip([0, 0, 1.8], [2.4, 2.2, 1.6], 'casco'), cil([2.6, 0, 2.2], [0.5, 1, 1], 'casco2', 'x'),
        cil([5, -0.4, 2.2], [2.4, 0.22, 0.22], 'oscuro', 'x'), cil([5, 0.4, 2.2], [2.4, 0.22, 0.22], 'oscuro', 'x'),
        cil([5, 0, 2.6], [2.4, 0.22, 0.22], 'oscuro', 'x'), cil([5, 0, 1.8], [2.4, 0.22, 0.22], 'oscuro', 'x')],
      bocas: [[7.4, -0.4, 2.2], [7.4, 0.4, 2.2]],
    },
    // artillería: casamata alta con un tubo largo y grueso
    artilleria: {
      id: 'artilleria', tipo: 'torre', familia: 'artilleria',
      formas: [base(3.8), cuna([0, 0, 2.8], [4, 3.4, 2.2], 'casco', 0.6), caja([-2.4, 0, 4.4], [1, 2.4, 0.5], 'acento'),
        cil([4.2, 0, 3.4], [1.2, 1.3, 1.3], 'casco2', 'x'), cil([8.4, 0, 3.4], [4.2, 0.75, 0.75], 'oscuro', 'x'),
        cil([12.4, 0, 3.4], [0.5, 0.95, 0.95], 'oscuro', 'x')],
      bocas: [[13, 0, 3.4]],
    },
    // railgun: dos raíles planos con el núcleo cargado entre ellos
    railgun: {
      id: 'railgun', tipo: 'torre', familia: 'railgun',
      formas: [base(3.2), caja([-0.4, 0, 2.4], [2.6, 2.4, 1.4], 'casco'), caja([6, -0.8, 2.6], [5.6, 0.3, 0.7], 'oscuro'),
        caja([6, 0.8, 2.6], [5.6, 0.3, 0.7], 'oscuro'), caja([5.4, 0, 2.6], [4.8, 0.35, 0.18], 'cristal'),
        caja([-2.4, 0, 4], [0.5, 1.4, 0.3], 'acento')],
      bocas: [[11.6, 0, 2.6]],
    },
    // repetidor de pulsos: cúpula con tres cañones cortos y anillos de energía
    pulsos: {
      id: 'pulsos', tipo: 'torre', familia: 'pulsos',
      formas: [base(3), elip([0, 0, 2.2], [2.8, 2.8, 1.9], 'casco'),
        cil([4, -1.1, 2.4], [1.8, 0.35, 0.35], 'oscuro', 'x'), cil([4, 1.1, 2.4], [1.8, 0.35, 0.35], 'oscuro', 'x'),
        cil([4.4, 0, 3.2], [2.2, 0.35, 0.35], 'oscuro', 'x'),
        cil([5.4, -1.1, 2.4], [0.25, 0.6, 0.6], 'cristal', 'x'), cil([5.4, 1.1, 2.4], [0.25, 0.6, 0.6], 'cristal', 'x'),
        cil([6.2, 0, 3.2], [0.25, 0.6, 0.6], 'cristal', 'x')],
      bocas: [[5.8, -1.1, 2.4], [6.6, 0, 3.2], [5.8, 1.1, 2.4]],
    },
    // misil EMP: lanzador de dos tubos con bobinas de energía encima
    emp: {
      id: 'emp', tipo: 'torre', familia: 'emp',
      formas: [base(3.2), caja([0, 0, 2.6], [3, 3, 1.7], 'casco'),
        cil([3, -1, 2.6], [0.4, 0.85, 0.85], 'oscuro', 'x'), cil([3, 1, 2.6], [0.4, 0.85, 0.85], 'oscuro', 'x'),
        cil([-0.6, -1, 4.6], [1.6, 0.4, 0.4], 'cristal', 'x'), cil([-0.6, 1, 4.6], [1.6, 0.4, 0.4], 'cristal', 'x')],
      bocas: [[3.5, -1, 2.6], [3.5, 1, 2.6]],
    },
    // torpedo: lanzador largo con dos tubos gruesos
    torpedo: {
      id: 'torpedo', tipo: 'torre', familia: 'torpedo',
      formas: [base(3.4), caja([0.6, 0, 2.6], [4.4, 3.4, 1.8], 'casco'), caja([-2.6, 0, 4.6], [1.2, 2.6, 0.3], 'acento'),
        cil([5.2, -1.4, 2.6], [0.5, 1.2, 1.2], 'oscuro', 'x'), cil([5.2, 1.4, 2.6], [0.5, 1.2, 1.2], 'oscuro', 'x')],
      bocas: [[5.8, -1.4, 2.6], [5.8, 1.4, 2.6]],
    },
  };

  // ---- módulos: lo que se monta en un hueco y cambia la silueta
  const modulos = {
    escudo: { id: 'escudo', tipo: 'modulo', formas: [cil([0, 0, 0.8], [2.6, 2.6, 0.8], 'casco2'), elip([0, 0, 1.6], [2, 2, 2], 'cristal')] },
    // defensa puntual antimisiles: cúpula pequeña con dos cañoncitos
    defensa: {
      id: 'defensa', tipo: 'modulo',
      formas: [cil([0, 0, 0.4], [1.9, 1.9, 0.4], 'casco2'), elip([0, 0, 1.4], [1.5, 1.5, 1.1], 'casco'),
        cil([1.6, -0.5, 1.6], [1.4, 0.22, 0.22], 'oscuro', 'x'), cil([1.6, 0.5, 1.6], [1.4, 0.22, 0.22], 'oscuro', 'x'),
        caja([-0.7, 0, 2.4], [0.4, 0.9, 0.2], 'acento')],
    },
    radar: {
      id: 'radar', tipo: 'modulo',
      formas: [cil([0, 0, 0.5], [1.6, 1.6, 0.5], 'casco2'), cil([0, 0, 1.8], [0.5, 0.5, 1.3], 'oscuro'),
        cil([0, 0, 3.2], [2.8, 2.8, 0.35], 'casco'), caja([0, 0, 3.8], [0.5, 0.5, 0.4], 'acento')],
    },
    blindaje: { id: 'blindaje', tipo: 'modulo', formas: [caja([0, 0, 0.7], [4, 3, 0.7], 'casco2'), caja([0, 0, 1.5], [3.2, 2.2, 0.3], 'casco')] },
    propulsor: {
      id: 'propulsor', tipo: 'modulo',
      formas: [caja([0, 0, 0.6], [2.4, 1.2, 0.6], 'casco2'), cil([0, 0, 2.1], [4, 1.7, 1.7], 'motor', 'x'),
        cil([-4.2, 0, 2.1], [0.4, 1.2, 1.2], 'tobera', 'x'), caja([1.5, 0, 3.6], [1.5, 0.4, 0.3], 'acento')],
    },
    hangar: {
      id: 'hangar', tipo: 'modulo',
      formas: [caja([0, 0, 1.6], [4, 3, 1.6], 'casco'), caja([4, 0, 1.3], [0.3, 2.2, 1.1], 'oscuro'), caja([-1, 0, 3.3], [2, 3, 0.2], 'acento')],
    },
  };

  // ---- cascos. Los huecos de módulo van en los costados (orient estribor o babor) y alguno en cubierta.
  const lado = (id, x, y, z, escala) => [
    { id: `${id}e`, tipo: 'modulo', c: [x, y, z], orient: 'estribor', escala },
    { id: `${id}b`, tipo: 'modulo', c: [x, -y, z], orient: 'babor', escala },
  ];
  // semianchura del cuerpo en cuña a una x (para poner los huecos de costado pegados al casco)
  const semi = (x, cx, mx, my, punta) => my * (1 + (punta - 1) * (x - cx + mx) / (2 * mx));

  // un prisma de casco: c, m, color y { punta, proa, bisel, quilla } (AR.formas._TIPOS.prisma)
  const prisma = (c, m, color, o = {}) => ({ forma: 'prisma', c, m, color, ...o });
  // placas a lo largo de los dos costados (greebles): una caja por x, pegada al casco a esa x
  const placas = (xs, ancho, z, m, color, cx, mx, my, punta) =>
    xs.flatMap(x => [1, -1].map(l => caja([x, l * (semi(x, cx, mx, my, punta) + m[1] * 0.4), z], m, color)));
  // una góndola de motor: cuerpo, dos aros, tobera y una aleta encima
  const gondola = (x, y, z, r, largo) => [
    cil([x, y, z], [largo, r, r], 'motor', 'x'), cil([x + largo * 0.45, y, z], [0.5, r * 1.12, r * 1.12], 'casco2', 'x'),
    cil([x - largo * 0.35, y, z], [0.5, r * 1.12, r * 1.12], 'casco2', 'x'), cil([x - largo - 0.4, y, z], [0.4, r * 0.75, r * 0.75], 'tobera', 'x'),
    cuna([x - largo * 0.2, y, z + r + 0.9], [largo * 0.6, 0.3, 0.9], 'casco2', 0.4),
  ];
  const H_ACORAZADO = { punta: 0.3, proa: 0.45, bisel: 0.35, quilla: 0.5 };

  const acorazado = {
    id: 'acorazado', nombre: 'Acorazado',
    formas: [
      // casco: cuerpo, franja de color y cinturón blindado bajo la línea de cubierta
      prisma([2, 0, 5], [32, 11, 5], 'casco', H_ACORAZADO),
      prisma([0, 0, 3.4], [30, 11.4, 1.2], 'casco2', { punta: 0.35, proa: 0.6, bisel: 0.2, quilla: 0.8 }),
      prisma([2, 0, 7.4], [32.2, 11.15, 0.45], 'acento', { punta: 0.3, bisel: 0.3 }),
      // espolón bajo la proa y quilla
      cuna([30, 0, 2.2], [6, 1.6, 1.4], 'casco2', 0.2), caja([-4, 0, 0.3], [22, 1, 0.4], 'oscuro'),
      // lomo central escalonado con líneas de panel
      prisma([-2, 0, 10.6], [22, 5, 0.8], 'casco2', { punta: 0.55, bisel: 0.6 }),
      ...[-16, -6, 4, 14].map(x => caja([x, 0, 11.45], [0.25, 4, 0.08], 'oscuro')),
      cil([14, 0, 11], [3.8, 3.8, 1], 'casco2'), cil([-20, 0, 11], [3.8, 3.8, 1], 'casco2'),
      // puente en tres pisos, con ventanal y mástil de antenas
      prisma([-9, 0, 12.8], [6.5, 5.6, 1.6], 'casco', { punta: 0.7, bisel: 0.4 }),
      prisma([-10, 0, 15.6], [4.6, 4.2, 1.2], 'casco2', { punta: 0.6, bisel: 0.5 }),
      caja([-6, 0, 15.8], [0.6, 2.8, 0.45], 'cristal'),
      prisma([-11, 0, 17.6], [2.6, 2.6, 0.8], 'casco', { punta: 0.6, bisel: 0.5 }),
      cil([-12, 0, 20.5], [0.45, 0.45, 2.6], 'oscuro'), caja([-12, 0, 21.4], [0.3, 2.6, 0.2], 'oscuro'), caja([-12, 0, 23.3], [0.5, 0.5, 0.4], 'acento'),
      // chimeneas de calor a popa
      ...[-3.4, 3.4].map(y => cuna([-27, y, 11.2], [3, 0.5, 1.8], 'casco2', 0.5)),
      // placas de blindaje en los costados
      ...placas([-27, -18, -6, 6, 17], 2, 8.8, [2.4, 0.5, 0.8], 'casco2', 2, 32, 11, 0.3),
      // motores
      prisma([-30.5, 0, 5], [2.5, 9, 3.6], 'casco2', { bisel: 0.4, quilla: 0.6 }),
      ...gondola(-31, -5, 5, 3, 3.5), ...gondola(-31, 5, 5, 3, 3.5),
    ],
    huecos: [
      { id: 'A', tipo: 'torre', c: [24, 0, 10], orient: 'arriba', escala: 1, mira: 0, arco: [-150, 150] },
      { id: 'B', tipo: 'torre', c: [14, 0, 12], orient: 'arriba', escala: 1, mira: 0, arco: [-150, 150] },
      { id: 'C', tipo: 'torre', c: [-20, 0, 12], orient: 'arriba', escala: 1, mira: 180, arco: [-150, 150] },
      { id: 'D', tipo: 'torre', c: [-27, 0, 10], orient: 'arriba', escala: 1, mira: 180, arco: [-150, 150] },
      ...[-24, -12, 0, 12, 22].flatMap((x, i) => lado(`m${i + 1}`, x, semi(x, 2, 32, 11, 0.3), 5, i === 4 ? 0.6 : 0.8)),
      { id: 'n1', tipo: 'modulo', c: [3, -4.6, 10.4], orient: 'arriba', escala: 0.8 },
      { id: 'n2', tipo: 'modulo', c: [3, 4.6, 10.4], orient: 'arriba', escala: 0.8 },
    ],
    motores: {
      principal: [{ c: [-35.4, -5, 5], r: 2.2 }, { c: [-35.4, 5, 5], r: 2.2 }],
      auxiliares: [{ c: [30, -4, 5], dir: [0, -1, 0] }, { c: [30, 4, 5], dir: [0, 1, 0] }, { c: [-29, -10.5, 5], dir: [0, -1, 0] }, { c: [-29, 10.5, 5], dir: [0, 1, 0] }],
    },
  };

  const corbeta = {
    id: 'corbeta', nombre: 'Corbeta',
    formas: [
      prisma([2, 0, 3], [18, 6, 3], 'casco', { punta: 0.2, proa: 0.3, bisel: 0.45, quilla: 0.4 }),
      prisma([2, 0, 4.4], [18.1, 6.1, 0.35], 'acento', { punta: 0.2, bisel: 0.3 }),
      prisma([-1, 0, 1.6], [14, 6.3, 0.8], 'casco2', { punta: 0.3, proa: 0.5, bisel: 0.2, quilla: 0.7 }),
      // alas en flecha con su punta de color
      ...[1, -1].flatMap(l => [cuna([-9, l * 8, 3], [4, 2.6, 0.45], 'casco2', 0.5), caja([-11.5, l * 10.4, 3.2], [1.2, 0.3, 0.8], 'acento')]),
      // cabina y lomo
      prisma([-3, 0, 6.6], [6, 3, 1.2], 'casco2', { punta: 0.5, bisel: 0.6 }),
      elip([1.4, 0, 7], [2, 1.8, 1], 'cristal'),
      caja([-8, 0, 7.4], [0.25, 0.25, 1.4], 'oscuro'),
      ...[-6, 4].map(x => caja([x, 0, 6.05], [0.2, 3.6, 0.06], 'oscuro')),
      // aleta dorsal y motores
      cuna([-14, 0, 6.4], [3.2, 0.35, 2.2], 'casco2', 0.4),
      ...gondola(-17, -3, 3, 2, 2.5), ...gondola(-17, 3, 3, 2, 2.5),
    ],
    huecos: [
      { id: 'A', tipo: 'torre', c: [9, 0, 6], orient: 'arriba', escala: 0.65, mira: 0, arco: [-150, 150] },
      ...[-6, 5].flatMap((x, i) => lado(`m${i + 1}`, x, semi(x, 2, 18, 6, 0.2), 3, 0.55)),
      { id: 'n1', tipo: 'modulo', c: [-9, 0, 6], orient: 'arriba', escala: 0.6 },
    ],
    motores: {
      principal: [{ c: [-20, -3, 3], r: 1.5 }, { c: [-20, 3, 3], r: 1.5 }],
      auxiliares: [{ c: [15, -2.5, 3], dir: [0, -1, 0] }, { c: [15, 2.5, 3], dir: [0, 1, 0] }, { c: [-13, -9.5, 3], dir: [0, -1, 0] }, { c: [-13, 9.5, 3], dir: [0, 1, 0] }],
    },
  };

  // lo que lleva cada casco al abrir el banco
  const inicial = {
    acorazado: { A: 'canon', B: 'canon', C: 'laser', D: 'misil', m1e: 'propulsor', m1b: 'propulsor', m2e: 'hangar', m2b: 'blindaje', m3e: 'escudo', m3b: 'escudo', m4e: 'blindaje', m4b: 'hangar', m5e: 'radar', m5b: 'radar', n1: 'defensa', n2: 'escudo' },
    corbeta: { A: 'misil', m1e: 'propulsor', m1b: 'propulsor', m2e: 'escudo', m2b: 'blindaje', n1: 'defensa' },
  };

  return { cascos: { acorazado, corbeta }, catalogo: { ...torres, ...modulos }, inicial };
})();
