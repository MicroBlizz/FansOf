// Fans Of Tapas · adaptador · INGREDIENTES: todo lo que salta, en el mismo formato: { nombre, color, r, partes: [forma, piel, interior] }.
// `monta` hace uno entero y `parte` lo corta por un plano (las piezas que el plano no toca se quedan en su lado).
'use strict';
// `obrador`: con él, la carta es la de los dibujos nuevos (carta.js); una tapa puede llevar `entera`, la misma con menos mallas.
FT.creaIngredientes = (taller, obrador = null) => {
  const pinturas = FT.creaPinturas(taller), especiales = FT.creaEspeciales(taller, pinturas), clasicos = FT.creaClasicos(pinturas);
  const suelta = g => { const q = g.index ? g.toNonIndexed() : g; q.clearGroups(); q.addGroup(0, Infinity, 0); return q; };
  const deSiempre = clasicos.map(([nombre, forma, piel, interior, color]) => ({ nombre, color, r: 1, partes: [[suelta(forma), piel, interior]] }))
    .concat(Object.entries(especiales).map(([nombre, hazlo]) => {
      const t = hazlo();
      return { nombre, color: t.c, r: t.r || 1, partes: t.p.map(([g, a, b]) => [suelta(g), a, b || a]) };
    }));
  const menu = obrador ? FT.creaCarta(obrador, deSiempre) : deSiempre;
  // las texturas, ya a la gráfica: que la primera tapa no dé un tirón a mitad de la canción
  for (const t of menu) for (const [, a, b] of t.partes) for (const m of [a, b]) if (m.map) taller.R.initTexture(m.map);

  function malla(g, piel, interior, propia) {
    const m = new THREE.Mesh(g, [piel, interior]);
    m.castShadow = true; m.userData.propia = propia;   // propia: la forma es solo de este trozo y se tira con él
    return m;
  }
  const g = FT.guindilla(pinturas);   // la trampa: no está en el menú, solo sale cuando la reparte FT.repartoDe
  return {
    menu,
    guindilla: { nombre: 'guindilla', pica: true, color: g.c, r: g.r, partes: g.p.map(([forma, a, b]) => [suelta(forma), a, b || a]) },
    interior: nombre => clasicos.find(t => t[0] === nombre)[3],
    monta(t) { const G = new THREE.Group(); for (const [g, a, b = a] of t.entera || t.partes) G.add(malla(g, a, b, false)); return G; },
    parte(t, n, d) {
      const G = [new THREE.Group(), new THREE.Group()];
      for (const [g, a, b, lamina] of t.partes) {
        const mitades = FT.partir(g, n, d, lamina);
        if (mitades) { mitades.forEach((q, l) => G[l].add(malla(q, a, b, true))); continue; }
        if (!g.boundingSphere) g.computeBoundingSphere();
        G[g.boundingSphere.center.dot(n) >= d ? 0 : 1].add(malla(g, a, b, false));
      }
      return G;
    },
  };
};
