// Fans of Squish · dominio · GUSTOS: la manía de cada especie. `puestos` es { pieza: sitio }. true, contento; false, enfadado;
// null, todavía no se sabe (falta su pareja o algo que aún va a cambiar). Contrato de las manías: docs/guia/juegos/squish/README.md.
'use strict';
SQ.GUSTOS = (() => {
  const { celdas, pega, especie } = SQ;
  const otros = (k, puestos) => Object.keys(puestos).filter(q => q !== k && puestos[q]);
  const pareja = (k, puestos) => otros(k, puestos).find(q => especie(q) === especie(k));
  const vecinos = ({ k, puestos, suyas }) => otros(k, puestos).filter(q => pega(suyas, celdas(q, puestos[q])));
  const aSuAire = q => !vecinos(q).length;
  const faltanPorPoner = ({ l, k, puestos }) => otros(k, puestos).length + 1 < Object.keys(l.ks).length;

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
  const zanahorias = l => [...(l.zana ? [l.zana] : []), ...(l.brotes || [])];
  return {
    // le vale una zanahoria a la vista, una enterrada o la que ya se ha comido; conejoZ lleva la suya
    bunny({ l, k, suyas }) { const hay = [...zanahorias(l), ...(l.sacadas || [])]; return k === 'conejoZ' || !hay.length || pega(suyas, hay); },
    sq({ k, puestos, suyas }) { const o = pareja(k, puestos); return o ? pega(suyas, celdas(o, puestos[o])) : null; },
    fox: ({ l, suyas }) => suyas.some(([r, c]) => (r === 0 || r === l.R - 1) && (c === 0 || c === l.C - 1)),
    beaver: aSuAire,
    coon: q => (q.l.barro ? SQ.pisa(q.l.barro, q.suyas) : aSuAire(q)),   // si hay barro, se le olvida todo lo demás
    vaca({ l, puestos, suyas }) {
      if (!l.ks.cow) return true;
      return puestos.cow ? pega(suyas, celdas('cow', puestos.cow)) : null;
    },
    huron: ({ l, suyas }) => suyas.every(([r]) => r === 0) || suyas.every(([r]) => r === l.R - 1),
    perro,
    // ---- las variantes: el mismo animal con la manía al revés
    conejoN: ({ l, suyas }) => !pega(suyas, zanahorias(l)),
    sqA: aSuAire,
    zorroB: ({ l, suyas }) => suyas.every(([r, c]) => r > 0 && c > 0 && r < l.R - 1 && c < l.C - 1),
    castorV(q) { return vecinos(q).length > 1 || (faltanPorPoner(q) ? null : false); },
    mapacheD: ({ l, suyas }) => !pega(suyas, [...l.tapa, ...(l.barro || [])]),
    huronR: ({ suyas }) => suyas.every(([, c]) => c === suyas[0][1]),
  };
})();
(() => {
  // lo que pide el huerto, además de su manía. Mientras la sombra siga avanzando no se enfadan: se ve al final
  function sol(l, k, puestos, suyas) {
    if (!l.sombra || (k !== 'meer' && k !== 'cow')) return true;
    const sombra = SQ.enSombra(l, puestos), bien = suyas.every(([, c]) => sombra.has(c) === (k === 'cow'));
    return bien || (l.sombra.mueve && Object.keys(l.ks).some(q => !puestos[q]) ? null : false);
  }
  const barro = (l, k, suyas) => !l.barro || SQ.especie(k) === 'coon' || !SQ.pisa(l.barro, suyas);
  function mania(l, k, puestos, suyas) {
    const suya = SQ.GUSTOS[SQ.especie(k)];
    return suya ? suya({ l, k, puestos, suyas }) : true;
  }
  // por qué está enfadado: 'barro', 'sol' o 'mania'; '' si no lo está
  SQ.porque = (l, k, puestos) => {
    const suyas = SQ.celdas(k, puestos[k]);
    if (!barro(l, k, suyas)) return 'barro';
    if (sol(l, k, puestos, suyas) === false) return 'sol';
    return mania(l, k, puestos, suyas) === false ? 'mania' : '';
  };
  SQ.gusto = (l, k, puestos) => {
    if (SQ.porque(l, k, puestos)) return false;
    const suyas = SQ.celdas(k, puestos[k]);
    return sol(l, k, puestos, suyas) === null || mania(l, k, puestos, suyas) === null ? null : true;
  };
})();
// MeerCat calma a quien tenga al lado, si no se ha quedado frita
SQ.contento = (l, k, puestos) => {
  if (!puestos[k]) return null;
  const v = SQ.gusto(l, k, puestos);
  const calma = v === false && k !== 'meer' && puestos.meer && SQ.gusto(l, 'meer', puestos) !== false && SQ.pega(SQ.celdas(k, puestos[k]), SQ.celdas('meer', puestos.meer));
  return calma ? true : v;
};
// una menos por cada especie enfadada (las parejas cuentan como una), y una como mínimo
SQ.estrellas = (l, puestos) => {
  const mal = new Set(Object.keys(puestos).filter(k => SQ.contento(l, k, puestos) === false).map(SQ.especie));
  return Math.max(1, 3 - mal.size);
};
