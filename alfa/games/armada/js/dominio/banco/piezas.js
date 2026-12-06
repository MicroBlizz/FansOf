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

  // ---- torres (familias: canon, laser, misil; el railgun y la gatling llegan en la segunda vuelta)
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
  };

  // ---- módulos: lo que se monta en un hueco y cambia la silueta
  const modulos = {
    escudo: { id: 'escudo', tipo: 'modulo', formas: [cil([0, 0, 0.8], [2.6, 2.6, 0.8], 'casco2'), elip([0, 0, 1.6], [2, 2, 2], 'cristal')] },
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

  const acorazado = {
    id: 'acorazado', nombre: 'Acorazado',
    formas: [
      cuna([2, 0, 5], [32, 11, 5], 'casco', 0.3), cuna([2, 0, 1.5], [32.2, 11.2, 1.5], 'casco2', 0.3), cuna([2, 0, 7.6], [32.3, 11.3, 0.6], 'acento', 0.3),
      caja([-3, 0, 10.4], [21, 2.6, 0.5], 'casco2'),
      cil([14, 0, 11], [3.8, 3.8, 1], 'casco2'), cil([-20, 0, 11], [3.8, 3.8, 1], 'casco2'),
      caja([-9, 0, 13], [5, 5, 3], 'casco'), caja([-10, 0, 16.6], [3.4, 4, 1.6], 'casco2'), caja([-6.8, 0, 16.6], [0.5, 3.4, 0.7], 'cristal'),
      cil([-12, 0, 20], [0.5, 0.5, 2.6], 'oscuro'), caja([-12, 0, 22.4], [0.5, 0.5, 0.4], 'acento'),
      cil([-31, -5, 5], [3.5, 3, 3], 'motor', 'x'), cil([-31, 5, 5], [3.5, 3, 3], 'motor', 'x'),
      cil([-34.8, -5, 5], [0.4, 2.2, 2.2], 'tobera', 'x'), cil([-34.8, 5, 5], [0.4, 2.2, 2.2], 'tobera', 'x'),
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
      cuna([2, 0, 3], [18, 6, 3], 'casco', 0.2), cuna([2, 0, 0.9], [18.2, 6.2, 0.9], 'casco2', 0.2), cuna([2, 0, 4.5], [18.3, 6.3, 0.4], 'acento', 0.2),
      caja([-10, -7.5, 3], [3, 2, 0.5], 'casco2'), caja([-10, 7.5, 3], [3, 2, 0.5], 'casco2'),
      elip([-2, 0, 6.2], [5, 3, 2], 'casco2'), elip([1.6, 0, 6.6], [1.6, 2, 1], 'cristal'),
      cil([-17, -3, 3], [2.5, 2, 2], 'motor', 'x'), cil([-17, 3, 3], [2.5, 2, 2], 'motor', 'x'),
      cil([-19.6, -3, 3], [0.3, 1.5, 1.5], 'tobera', 'x'), cil([-19.6, 3, 3], [0.3, 1.5, 1.5], 'tobera', 'x'),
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
    acorazado: { A: 'canon', B: 'canon', C: 'laser', D: 'misil', m1e: 'propulsor', m1b: 'propulsor', m2e: 'hangar', m2b: 'blindaje', m3e: 'escudo', m3b: 'escudo', m4e: 'blindaje', m4b: 'hangar', m5e: 'radar', m5b: 'radar', n1: 'radar', n2: 'escudo' },
    corbeta: { A: 'misil', m1e: 'propulsor', m1b: 'propulsor', m2e: 'blindaje', m2b: 'blindaje', n1: 'radar' },
  };

  return { cascos: { acorazado, corbeta }, catalogo: { ...torres, ...modulos }, inicial };
})();
