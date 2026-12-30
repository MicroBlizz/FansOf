// Fans of Squish · dominio · GUSTOS: la manía de cada especie. `puestos` es { pieza: [fila, columna] }. true, contento; false, enfadado;
// null, todavía no se sabe (falta su pareja). Contrato de las manías: docs/guia/juegos/squish/README.md.
'use strict';
SQ.GUSTOS = (() => {
  const { celdas, pega, especie } = SQ;
  const otros = (k, puestos) => Object.keys(puestos).filter(q => q !== k && puestos[q]);
  const pareja = (k, puestos) => otros(k, puestos).find(q => especie(q) === especie(k));
  const aSuAire = ({ k, puestos, suyas }) => !otros(k, puestos).some(q => pega(suyas, celdas(q, puestos[q])));

  // dos casillas se ven si están en la misma fila o columna y no hay nada en medio
  function seVen([r, c], [x, y], llenas) {
    if (r !== x && c !== y) return false;
    const dr = Math.sign(x - r), dc = Math.sign(y - c);
    for (let i = r + dr, j = c + dc; i !== x || j !== y; i += dr, j += dc) if (llenas.has(i + ',' + j)) return false;
    return true;
  }
  function perro({ l, k, puestos, suyas }) {
    const o = pareja(k, puestos);
    if (!o) return null;
    const llenas = new Set(l.tapa.map(String)), delOtro = celdas(o, puestos[o]);
    for (const q of otros(k, puestos)) if (q !== o) for (const c of celdas(q, puestos[q])) llenas.add(String(c));
    return suyas.some(a => delOtro.some(b => seVen(a, b, llenas)));
  }
  return {
    bunny: ({ l, k, suyas }) => k === 'conejoZ' || !l.zana || pega(suyas, [l.zana]),   // conejoZ ya lleva su zanahoria
    sq({ k, puestos, suyas }) { const o = pareja(k, puestos); return o ? pega(suyas, celdas(o, puestos[o])) : null; },
    fox: ({ l, suyas }) => suyas.some(([r, c]) => (r === 0 || r === l.R - 1) && (c === 0 || c === l.C - 1)),
    beaver: aSuAire,
    coon: aSuAire,
    vaca({ l, puestos, suyas }) {
      if (!l.ks.cow) return true;
      return puestos.cow ? pega(suyas, celdas('cow', puestos.cow)) : null;
    },
    huron: ({ l, suyas }) => suyas.every(([r]) => r === 0) || suyas.every(([r]) => r === l.R - 1),
    perro,
  };
})();
SQ.gusto = (l, k, puestos) => {
  const suyo = SQ.GUSTOS[SQ.especie(k)];
  return suyo ? suyo({ l, k, puestos, suyas: SQ.celdas(k, puestos[k]) }) : true;
};
// MeerCat calma a quien tenga al lado
SQ.contento = (l, k, puestos) => {
  if (!puestos[k]) return null;
  const v = SQ.gusto(l, k, puestos);
  const calma = v === false && k !== 'meer' && puestos.meer && SQ.pega(SQ.celdas(k, puestos[k]), SQ.celdas('meer', puestos.meer));
  return calma ? true : v;
};
SQ.cabe = (l, k, sitio, puestos) => {
  const ocupadas = new Set([...l.tapa, ...(l.zana ? [l.zana] : [])].map(String));
  for (const q in puestos) if (q !== k && puestos[q]) for (const c of SQ.celdas(q, puestos[q])) ocupadas.add(String(c));
  return SQ.celdas(k, sitio).every(([r, c]) => r >= 0 && c >= 0 && r < l.R && c < l.C && !ocupadas.has(r + ',' + c));
};
// una menos por cada especie enfadada (las parejas cuentan como una), y una como mínimo
SQ.estrellas = (l, puestos) => {
  const mal = new Set(Object.keys(puestos).filter(k => SQ.contento(l, k, puestos) === false).map(SQ.especie));
  return Math.max(1, 3 - mal.size);
};
