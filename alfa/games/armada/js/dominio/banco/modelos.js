// Fans of Armada · dominio · FICHAS DE LOS MODELOS 3D de Yoshi: qué .glb lleva cada casco (y, cuando los haya, cada casco de una facción:
// clave «casco-facción»), con qué largo de proa a popa se pone y sus ANCLAJES: dónde va cada torre, módulo o defensa puntual sobre ese
// modelo y hacia dónde dispara. Las posiciones son de nave (x a proa, y a estribor, z arriba, quilla en z = 0) y salen de mirar el modelo
// desde arriba y de lado con una rejilla. `montaje` (0 = proa, 180 = popa) y `arco` (medio arco, en grados) son los mismos que las torres
// del juguete (ARMADA.cascos[..].torres), para que el juguete pueda leer `pos` sin cambiar nada más.
'use strict';
AR.fichasModelo = (() => {
  // el acorazado base (Yoshi, run 4943: el de antes con una cuarta torre, el lanzador de proa D, ADR 336), rebajado a 2 500 caras y con
  // `giro` 136: sus anclajes son los del acorazado de antes llevados a su cubierta, y D, el lanzador
  const ANCLAJES_ACORAZADO = [
    { id: 'A', tipo: 'torre', pos: [13.5, -2.4, 21.5], montaje: 0, arco: 135 },
    { id: 'B', tipo: 'torre', pos: [12.5, 5.2, 17.5], montaje: 0, arco: 135 },
    { id: 'C', tipo: 'torre', pos: [1.5, 0.1, 18.5], montaje: 180, arco: 150 },
    { id: 'D', tipo: 'torre', pos: [19, 0.6, 23.8], montaje: 180, arco: 180 },
    { id: 'm1e', tipo: 'modulo', pos: [2, 9.2, 6.4], orient: 'estribor' },
    { id: 'm1b', tipo: 'modulo', pos: [2, -9.3, 6.4], orient: 'babor' },
    { id: 'm2e', tipo: 'modulo', pos: [-14, 8.2, 12.9], orient: 'estribor' },
    { id: 'm2b', tipo: 'modulo', pos: [-14, -8.6, 12.9], orient: 'babor' },
    { id: 'n1', tipo: 'modulo', pos: [23, 0.9, 21.6], orient: 'arriba' },
    { id: 'd1', tipo: 'defensa', pos: [7.7, -5.8, 20.2], orient: 'arriba' },
    { id: 'd2', tipo: 'defensa', pos: [6.9, 6.3, 13.4], orient: 'arriba' },
  ];
  // los acorazados de cada facción (Yoshi, runs 4897-4905, rebajados a 2 500 caras): Trellis los deja con la proa hacia donde quiera, así
  // que `giro` (grados sobre el eje vertical del .glb) la vuelve a +Z. `pos`: dónde cae cada anclaje del acorazado base en ese modelo (la
  // misma x; la y a la misma altura relativa de su ancho; la z sobre su cubierta, y los módulos de costado en su borde). Salen de medir
  // cada modelo en Blender y se afinan a ojo con el botón ARCOS
  const FACCIONES = {
    animales: { giro: 180, pos: {
      A: [13.5, -12.6, 17.1], B: [12.5, 19.4, 17.1], C: [1.5, 0.6, 32.7],
      m1e: [2, 32.3, 15.3], m1b: [2, -32.4, 15.3], m2e: [-14, 11.9, 15.1], m2b: [-14, -12.2, 15.1],
      n1: [23, 0.4, 17.1], d1: [7.7, -22.9, 17.5], d2: [6.9, 24, 16.3],
    } },
    nomuertos: { giro: 0, pos: {
      A: [13.5, -4.6, 20.6], B: [12.5, 7.3, 12.1], C: [1.5, 0.3, 31.2],
      m1e: [2, 18.4, 19.7], m1b: [2, -18.7, 19.7], m2e: [-14, 21.6, 15.8], m2b: [-14, -21.6, 15.8],
      n1: [23, 0.5, 20.6], d1: [7.7, -8.7, 14], d2: [6.9, 8.9, 15.6],
    } },
    streamers: { giro: 90, pos: {
      A: [13.5, -4.6, 19.2], B: [12.5, 7.4, 15.7], C: [1.5, 0.5, 27.5],
      m1e: [2, 22.4, 18], m1b: [2, -22.5, 18], m2e: [-14, 19.9, 17.4], m2b: [-14, -19.6, 17.4],
      n1: [23, 0.6, 16.5], d1: [7.7, -14.3, 19.2], d2: [6.9, 15.7, 19.2],
    } },
    heroes: { giro: 0, pos: {
      A: [13.5, -5.7, 26.6], B: [12.5, 14.9, 26.6], C: [1.5, 0.5, 42.5],
      m1e: [2, 25.3, 24.1], m1b: [2, -25.4, 24.1], m2e: [-14, 25.5, 23.6], m2b: [-14, -25.5, 23.6],
      n1: [23, 0.1, 26.6], d1: [7.7, -17, 23.6], d2: [6.9, 18.2, 24.1],
    } },
    ciber: { giro: -47, pos: {
      A: [13.5, -3.3, 15.7], B: [12.5, 9.7, 14.5], C: [1.5, -0.6, 33.1],
      m1e: [2, 12.5, 21.4], m1b: [2, -14.1, 21.4], m2e: [-14, 12.7, 16], m2b: [-14, -11.3, 16],
      n1: [23, -0.4, 14.7], d1: [7.7, -9.7, 15.6], d2: [6.9, 10.7, 22.6],
    } },
    memes: { giro: 180, pos: {
      A: [13.5, -4.8, 19.4], B: [12.5, 7.6, 20.7], C: [1.5, 0.7, 34.2],
      m1e: [2, 29.3, 18.1], m1b: [2, -29, 18.1], m2e: [-14, 23.7, 11], m2b: [-14, -22.9, 11],
      n1: [23, 0.9, 18.6], d1: [7.7, -15.6, 18.6], d2: [6.9, 16.8, 20.8],
    } },
    gamer: { giro: 180, pos: {
      A: [13.5, -13, 13.4], B: [12.5, 20.9, 17], C: [1.5, 0.7, 35.7],
      m1e: [2, 34.8, 15.3], m1b: [2, -34.9, 15.3], m2e: [-14, 12.8, 16.5], m2b: [-14, -13.3, 16.5],
      n1: [23, 0.4, 15.8], d1: [7.7, -24, 16.1], d2: [6.9, 25.7, 17.2],
    } },
    olvidados: { giro: -46, pos: {
      A: [13.5, -4.1, 16.3], B: [12.5, 6.4, 13.9], C: [1.5, 0.3, 27.1],
      m1e: [2, 12, 18.1], m1b: [2, -11.9, 18.1], m2e: [-14, 12.4, 14], m2b: [-14, -12.4, 14],
      n1: [23, 0, 13.2], d1: [7.7, -8.1, 14.9], d2: [6.9, 8.9, 15.4],
    } },
    pop: { giro: 180, pos: {
      A: [13.5, -4.3, 18.5], B: [12.5, 6.8, 16.4], C: [1.5, 0.4, 29.5],
      m1e: [2, 23.1, 19.2], m1b: [2, -23.1, 19.2], m2e: [-14, 21.1, 10.9], m2b: [-14, -21.6, 10.9],
      n1: [23, 0.5, 4.9], d1: [7.7, -14, 18.5], d2: [6.9, 14.7, 18.5],
    } },
  };
  // las fragatas de cada facción (Yoshi, runs 4915-4923, rebajadas a 2 500 caras). Sus anclajes se pensaron sobre la de ciber, que es
  // también la fragata sin facción: A, la torre de proa; B, la de popa; M, el lanzador de costado; m1e/m1b, módulos de borde; d1, la
  // defensa. En las demás, cada anclaje cae a la misma x y a la misma altura relativa de su ancho, sobre su cubierta (como los acorazados)
  const ANCLAJES_FRAGATA = [
    { id: 'A', tipo: 'torre', montaje: 0, arco: 135 },
    { id: 'B', tipo: 'torre', montaje: 180, arco: 135 },
    { id: 'M', tipo: 'torre', montaje: 0, arco: 180 },
    { id: 'm1e', tipo: 'modulo', orient: 'estribor' },
    { id: 'm1b', tipo: 'modulo', orient: 'babor' },
    { id: 'd1', tipo: 'defensa', orient: 'arriba' },
  ];
  const FRAGATAS = {
    animales: { giro: 180, pos: { A: [16, -0.1, 17.3], B: [-14, -0.1, 17.3], M: [2, 13.7, 13.1], m1e: [-4, 30.4, 12.2], m1b: [-4, -30.3, 12.2], d1: [6, -13.7, 13] } },
    nomuertos: { giro: 0, pos: { A: [16, 0.2, 20.6], B: [-14, 0, 17.1], M: [2, 14.7, 17.9], m1e: [-4, 32.7, 17.9], m1b: [-4, -32.7, 17.9], d1: [6, -14.5, 17.9] } },
    streamers: { giro: 0, pos: { A: [16, -0.2, 15.5], B: [-14, 0, 25.2], M: [2, 13.2, 15.2], m1e: [-4, 30.4, 15], m1b: [-4, -30.3, 15], d1: [6, -12.8, 11.3] } },
    heroes: { giro: 0, pos: { A: [16, 0, 24], B: [-14, 0.2, 40.7], M: [2, 14.8, 17.3], m1e: [-4, 34.1, 16.5], m1b: [-4, -34.1, 16.5], d1: [6, -7.6, 21.6] } },
    ciber: { giro: 0, pos: { A: [16, 0.1, 16.2], B: [-14, -0.1, 18.9], M: [2, 14.2, 10.1], m1e: [-4, 29.8, 17.9], m1b: [-4, -29.8, 17.9], d1: [6, -14, 12.9] } },
    memes: { giro: 0, pos: { A: [16, -0.1, 19.5], B: [-14, -0.1, 19.5], M: [2, 14.1, 16.9], m1e: [-4, 32.3, 16.4], m1b: [-4, -32.1, 16.4], d1: [6, -14.7, 16.2] } },
    gamer: { giro: 0, pos: { A: [16, -0.4, 13.5], B: [-14, -0.2, 13.8], M: [2, 12.9, 12.1], m1e: [-4, 28.6, 8], m1b: [-4, -28.6, 8], d1: [6, -12.7, 13.8] } },
    olvidados: { giro: 0, pos: { A: [16, 0, 19.9], B: [-14, 0.2, 19.9], M: [2, 12.6, 16.1], m1e: [-4, 27.9, 21.1], m1b: [-4, -27.8, 21.1], d1: [6, -12.6, 16.2] } },
    pop: { giro: 0, pos: { A: [16, -0.1, 17.3], B: [-14, -0.1, 31.3], M: [2, 11.9, 12.7], m1e: [-4, 26.4, 20], m1b: [-4, -26.5, 20], d1: [6, -11.8, 11.3] } },
  };
  // las corbetas de cada facción (Yoshi, runs 4934-4942), igual que las fragatas: anclajes pensados sobre la de ciber, que es también la
  // corbeta sin facción (A, la torre de proa; G, la de en medio; m1e/m1b, módulos de borde; d1, la defensa)
  const ANCLAJES_CORBETA = [
    { id: 'A', tipo: 'torre', montaje: 0, arco: 135 },
    { id: 'G', tipo: 'torre', montaje: 0, arco: 180 },
    { id: 'm1e', tipo: 'modulo', orient: 'estribor' },
    { id: 'm1b', tipo: 'modulo', orient: 'babor' },
    { id: 'd1', tipo: 'defensa', orient: 'arriba' },
  ];
  const CORBETAS = {
    animales: { giro: -90, pos: { A: [14, 0, 17.2], G: [-4, 0, 20.5], m1e: [-8, 33.2, 14.1], m1b: [-8, -33.2, 14.1], d1: [5, 6.1, 15.7] } },
    nomuertos: { giro: 0, pos: { A: [14, -0.2, 15], G: [-4, -0.2, 17.4], m1e: [-8, 31.1, 8.1], m1b: [-8, -31.1, 8.1], d1: [5, 5.2, 13] } },
    streamers: { giro: 0, pos: { A: [14, 0.3, 17.9], G: [-4, 0, 21.9], m1e: [-8, 34.1, 12.3], m1b: [-8, -34.1, 12.3], d1: [5, 13.5, 13.5] } },
    heroes: { giro: -90, pos: { A: [14, 0.1, 16.5], G: [-4, -0.1, 17.6], m1e: [-8, 29.8, 8.8], m1b: [-8, -29.7, 8.8], d1: [5, 12.3, 16.3] } },
    ciber: { giro: 180, pos: { A: [14, -0.6, 16], G: [-4, 0, 16.3], m1e: [-8, 27.9, 12.1], m1b: [-8, -27.8, 12.1], d1: [5, 11.4, 13.5] } },
    memes: { giro: 0, pos: { A: [14, 0, 21.9], G: [-4, -0.1, 17.7], m1e: [-8, 30.8, 14.1], m1b: [-8, -30.9, 14.1], d1: [5, 12.9, 18.6] } },
    gamer: { giro: 0, pos: { A: [14, 0, 12.1], G: [-4, 0, 16.8], m1e: [-8, 31.4, 9.4], m1b: [-8, -31.4, 9.4], d1: [5, 7.6, 12.3] } },
    olvidados: { giro: 0, pos: { A: [14, -0.3, 16], G: [-4, 0.2, 18.5], m1e: [-8, 26, 10], m1b: [-8, -26, 10], d1: [5, 5.4, 14.3] } },
    pop: { giro: 0, pos: { A: [14, 0.1, 16.9], G: [-4, -0.1, 13.9], m1e: [-8, 26.5, 9.8], m1b: [-8, -26.5, 9.8], d1: [5, 6.9, 15.1] } },
  };
  // las TOBERAS de cada modelo, para que la propulsión salga de su sitio (Arkioner, 7-12-2026: motores y armas como piezas con su sitio).
  // El acorazado base y la corbeta de ciber (la corbeta sin facción), mirados de popa con una rejilla: sus toberas principales y unos
  // impulsores de giro a proa y a popa (`dir`: hacia dónde soplan). Los modelos de facción, de momento, una sola tobera en el centro de
  // su popa (buscarlas una a una no compensa: se rehacen con motores sueltos cuando lleguen los cascos limpios)
  const auxiliares = (proa, popa, z) => [
    { pos: [proa[0], -proa[1], z], dir: [0, -1, 0] }, { pos: [proa[0], proa[1], z], dir: [0, 1, 0] },
    { pos: [popa[0], -popa[1], z], dir: [0, -1, 0] }, { pos: [popa[0], popa[1], z], dir: [0, 1, 0] },
  ];
  const MOTORES_ACORAZADO = {
    principal: [{ pos: [-26, 3.6, 18], r: 2.7 }, { pos: [-26, -3.4, 18], r: 2.7 }],
    auxiliares: auxiliares([24, 4], [-20, 8], 10),
  };
  const MOTORES_CORBETA = {
    principal: [{ pos: [-31, -0.5, 11], r: 4.5 }, { pos: [-28, 21.5, 12], r: 1.5 }, { pos: [-28, -21.5, 12], r: 1.5 }],
    auxiliares: auxiliares([18, 10], [-24, 24], 12),
  };
  const MOTORES_POPA = { principal: [{ pos: [-33, 0, 12], r: 3 }], auxiliares: [] };
  const fichas = { acorazado: { archivo: 'modelos/acorazado.glb', largo: 70, giro: 136, anclajes: ANCLAJES_ACORAZADO, motores: MOTORES_ACORAZADO } };
  // los acorazados de facción aún no tienen la cuarta torre en su modelo: su D cae en el hueco de módulo m2b, donde iba antes el torpedo
  const HUECO = { D: 'm2b' };
  const porFaccion = (casco, base, faccion, f) => {
    const pos = a => [...(f.pos[a.id] || f.pos[HUECO[a.id]])];
    fichas[`${casco}-${faccion}`] = { archivo: `modelos/${casco}-${faccion}.glb`, largo: 70, giro: f.giro, anclajes: base.map(a => ({ ...a, pos: pos(a) })),
      motores: MOTORES_POPA };
  };
  for (const [faccion, f] of Object.entries(FACCIONES)) porFaccion('acorazado', ANCLAJES_ACORAZADO, faccion, f);
  for (const [faccion, f] of Object.entries(FRAGATAS)) porFaccion('fragata', ANCLAJES_FRAGATA, faccion, f);
  for (const [faccion, f] of Object.entries(CORBETAS)) porFaccion('corbeta', ANCLAJES_CORBETA, faccion, f);
  fichas['corbeta-ciber'].motores = MOTORES_CORBETA;
  for (const casco of ['fragata', 'corbeta']) {
    const ciber = fichas[`${casco}-ciber`];
    fichas[casco] = { ...ciber, anclajes: ciber.anclajes.map(a => ({ ...a, pos: [...a.pos] })) };
  }
  return { fichas };
})();
Object.assign(AR.fichasModelo, {
  // la ficha de un casco de una facción, o la del casco si esa facción no tiene la suya; null si no hay modelo
  de(casco, faccion) {
    const f = AR.fichasModelo.fichas;
    return (faccion && f[`${casco}-${faccion}`]) || f[casco] || null;
  },
  // cuánto se escala un modelo (largo y ancho vistos desde arriba) para que, del centro a la esquina, llegue a `relleno` de un escudo
  // elíptico de semiejes `semi` ([a proa, a estribor]): con relleno < 1 el casco queda siempre dentro de su escudo
  encaje: (semi, largo, ancho, relleno) => relleno / Math.hypot(largo / 2 / semi[0], ancho / 2 / semi[1]),
  // las toberas y las torres de una ficha llevadas a la nave de piezas, con el modelo centrado en `centro` ([x, y]) y escalado por `k`:
  // { motores: { principal: [{ c, r }], auxiliares: [{ c, dir }] }, torres: { id: [x, y, z] } }, como los motores de AR.piezas
  enNave(ficha, centro, k) {
    const aNave = p => [centro[0] + p[0] * k, centro[1] + p[1] * k, p[2] * k];
    const m = ficha.motores || { principal: [], auxiliares: [] };
    return {
      motores: { principal: m.principal.map(t => ({ c: aNave(t.pos), r: t.r * k })), auxiliares: m.auxiliares.map(t => ({ c: aNave(t.pos), dir: [...t.dir] })) },
      torres: Object.fromEntries(ficha.anclajes.filter(a => a.tipo === 'torre').map(a => [a.id, aNave(a.pos)])),
    };
  },
  // las torres de una ficha con el formato del juguete: { montaje, arco, pos } (el arma la pone el juguete)
  torresDelJuguete: ficha => ficha.anclajes.filter(a => a.tipo === 'torre').map(a => ({ montaje: a.montaje, arco: a.arco, pos: [...a.pos] })),
  // los errores de una ficha: ids repetidos, arcos fuera de 0..180, anclajes fuera del largo o de lado sin orientación
  errores(ficha) {
    const vistos = new Set(), errores = [];
    for (const a of ficha.anclajes) {
      if (vistos.has(a.id)) errores.push(`${a.id}: repetido`);
      vistos.add(a.id);
      if (a.tipo === 'torre' && !(a.arco > 0 && a.arco <= 180)) errores.push(`${a.id}: arco`);
      if (Math.abs(a.pos[0]) > ficha.largo / 2) errores.push(`${a.id}: fuera del largo`);
      if (a.tipo !== 'torre' && !['arriba', 'estribor', 'babor'].includes(a.orient)) errores.push(`${a.id}: orientación`);
    }
    if (!Number.isFinite(ficha.giro)) errores.push('giro');
    return errores;
  },
});
