// Fans of Squish · dominio · SOLUCIONES: todas las maneras de que quepan contentos, y la pista que sale de ahí. Cada pieza es un número con
// un bit por casilla, así que se recorren miles de colocaciones en milésimas.
'use strict';
(() => {
  const SOLOS = ['bunny', 'fox', 'huron'];   // a estos les basta con su sitio: lo que no les gusta se descarta antes de recorrer
  const bit = (l, [r, c]) => 1 << (r * l.C + c);

  function sitios(l, k, base) {
    const exige = !l.ks.meer && SOLOS.includes(SQ.especie(k)), salida = [];
    for (let r = 0; r < l.R; r++) for (let c = 0; c < l.C; c++) {
      const suyas = SQ.celdas(k, [r, c]), dentro = suyas.every(([x, y]) => x < l.R && y < l.C);
      const bits = dentro ? suyas.reduce((s, q) => s | bit(l, q), 0) : 0;
      if (dentro && !(bits & base)) salida.push({ sitio: [r, c], bits, vale: !exige || SQ.gusto(l, k, { [k]: [r, c] }) });
    }
    return salida;
  }
  // llama a `ve(puestos)` con cada manera de que quepan; si devuelve true, para
  function recorre(l, ve) {
    const base = [...l.tapa, ...(l.zana ? [l.zana] : [])].reduce((s, c) => s | bit(l, c), 0), puestos = {};
    const piezas = Object.keys(l.ks).map(k => ({ k, suyos: sitios(l, k, base) })).sort((a, b) => a.suyos.length - b.suyos.length);   // primero la que menos sitios tiene
    const sigue = (i, ocupadas) => {
      if (i === piezas.length) return ve(puestos);
      const { k, suyos } = piezas[i];
      for (const q of suyos) {
        if (!q.vale || q.bits & ocupadas) continue;
        puestos[k] = q.sitio;
        if (sigue(i + 1, ocupadas | q.bits)) return true;
        delete puestos[k];
      }
      return false;
    };
    sigue(0, base);
  }
  SQ.soluciones = (l, maximo = 4000) => {
    const ks = Object.keys(l.ks), salida = [];
    recorre(l, p => {
      if (ks.every(k => SQ.contento(l, k, p))) salida.push(Object.fromEntries(ks.map(k => [k, p[k]])));
      return salida.length >= maximo;
    });
    return salida;
  };
  // cuántos quedarían enfadados al poner `k` en su sitio (los que estorban se quitan)
  function enfadados(l, k, sitio, puestos) {
    const suyas = new Set(SQ.celdas(k, sitio).map(String)), quedan = { [k]: sitio };
    for (const q in puestos) if (q !== k && puestos[q] && !SQ.celdas(q, puestos[q]).some(c => suyas.has(String(c)))) quedan[q] = puestos[q];
    return Object.keys(quedan).filter(q => SQ.contento(l, q, quedan) === false).length;
  }
  // la siguiente pieza que conviene poner, cambiando lo menos posible de lo ya puesto y sin que nadie se enfade por el camino (MeerCat, antes
  // que aquellos a los que calma); null si ya está todo
  SQ.pista = (l, puestos) => {
    const igual = (s, k) => String(puestos[k]) === String(s[k]);
    let mejor = null, iguales = -1;
    for (const s of SQ.soluciones(l)) {
      const n = Object.keys(s).filter(k => puestos[k] && igual(s, k)).length;
      if (n > iguales) { iguales = n; mejor = s; }
    }
    if (!mejor) return null;
    const faltan = Object.keys(mejor).filter(k => !igual(mejor, k)).map(k => ({ k, sitio: mejor[k], mal: enfadados(l, k, mejor[k], puestos) }));
    faltan.sort((a, b) => a.mal - b.mal || SQ.tamano(b.k) - SQ.tamano(a.k));
    return faltan.length ? { k: faltan[0].k, sitio: faltan[0].sitio } : null;
  };
})();
