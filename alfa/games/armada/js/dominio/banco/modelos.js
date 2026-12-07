// Fans of Armada · dominio · FICHAS DE LOS MODELOS 3D de Yoshi: qué .glb lleva cada casco (y, cuando los haya, cada casco de una facción:
// clave «casco-facción»), con qué largo de proa a popa se pone y sus ANCLAJES: dónde va cada torre, módulo o defensa puntual sobre ese
// modelo y hacia dónde dispara. Las posiciones son de nave (x a proa, y a estribor, z arriba, quilla en z = 0) y salen de mirar el modelo
// desde arriba y de lado con una rejilla. `montaje` (0 = proa, 180 = popa) y `arco` (medio arco, en grados) son los mismos que las torres
// del juguete (ARMADA.cascos[..].torres), para que el juguete pueda leer `pos` sin cambiar nada más.
'use strict';
AR.fichasModelo = (() => {
  const ANCLAJES_ACORAZADO = [
    { id: 'A', tipo: 'torre', pos: [13.5, -3, 14], montaje: 0, arco: 135 },
    { id: 'B', tipo: 'torre', pos: [12.5, 7, 14], montaje: 0, arco: 135 },
    { id: 'C', tipo: 'torre', pos: [1.5, 0, 22], montaje: 180, arco: 150 },
    { id: 'm1e', tipo: 'modulo', pos: [2, 9.5, 9], orient: 'estribor' },
    { id: 'm1b', tipo: 'modulo', pos: [2, -9.5, 9], orient: 'babor' },
    { id: 'm2e', tipo: 'modulo', pos: [-14, 10, 9], orient: 'estribor' },
    { id: 'm2b', tipo: 'modulo', pos: [-14, -10, 9], orient: 'babor' },
    { id: 'n1', tipo: 'modulo', pos: [23, 4, 13], orient: 'arriba' },
    { id: 'd1', tipo: 'defensa', pos: [7.7, -7.1, 14], orient: 'arriba' },
    { id: 'd2', tipo: 'defensa', pos: [6.9, 8, 14], orient: 'arriba' },
  ];
  // los acorazados de cada facción (Yoshi, runs 4897-4905, rebajados a 2 500 caras): Trellis los deja con la proa hacia donde quiera, así
  // que `giro` (grados sobre el eje vertical del .glb) la vuelve a +Z. De momento llevan los anclajes del acorazado base, por afinar a ojo
  const GIROS = { animales: 180, nomuertos: 0, streamers: 90, heroes: 0, ciber: -47, memes: 180, gamer: 180, olvidados: -46, pop: 180 };
  const fichas = { acorazado: { archivo: 'modelos/acorazado.glb', largo: 70, giro: 0, anclajes: ANCLAJES_ACORAZADO } };
  for (const [faccion, giro] of Object.entries(GIROS)) {
    fichas[`acorazado-${faccion}`] = { archivo: `modelos/acorazado-${faccion}.glb`, largo: 70, giro, anclajes: ANCLAJES_ACORAZADO.map(a => ({ ...a, pos: [...a.pos] })) };
  }
  return { fichas };
})();
Object.assign(AR.fichasModelo, {
  // la ficha de un casco de una facción, o la del casco si esa facción no tiene la suya; null si no hay modelo
  de(casco, faccion) {
    const f = AR.fichasModelo.fichas;
    return (faccion && f[`${casco}-${faccion}`]) || f[casco] || null;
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
