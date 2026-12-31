// Fans of Squish · dominio · SOLUCIONES: todas las maneras de que quepan contentos, y la pista que sale de ahí. Cada pieza son dos números
// con un bit por casilla (25 en cada uno: caben tableros de hasta 7 x 7), así que se recorren miles de colocaciones en milésimas. En el huerto, además, tiene que haber un orden para ponerlas.
'use strict';
(() => {
  const MEDIO = 25;
  function suma(l, celdas) {
    let a = 0, b = 0;
    for (const [r, c] of celdas) { const n = r * l.C + c; if (n < MEDIO) a |= 1 << n; else b |= 1 << (n - MEDIO); }
    return { a, b };
  }
  const chocan = (p, a, b) => (p.a & a) !== 0 || (p.b & b) !== 0;

  // todas las posturas de una pieza que no se salen del tablero
  function dentro(l, k) {
    const todas = [];
    for (let giro = 0; giro < (l.gira ? 4 : 1); giro++) for (let n = 0; n < l.R * l.C; n++) todas.push([Math.floor(n / l.C), n % l.C, ...(giro ? [giro] : [])]);
    return todas.filter(sitio => SQ.celdas(k, sitio).every(([r, c]) => r < l.R && c < l.C));
  }
  // los sitios de una pieza, con sus giros si se puede girar (sin repetir los que ocupan lo mismo). Si no hay quien calme, fuera los que ya no gustan
  function sitios(l, k, base) {
    const exige = !l.ks.meer, salida = [], vistos = new Set();
    for (const sitio of dentro(l, k)) {
      const suyas = SQ.celdas(k, sitio);
      const { a, b } = suma(l, suyas), clave = a + '/' + b;
      if (chocan(base, a, b) || vistos.has(clave)) continue;
      vistos.add(clave);
      if (!exige || SQ.gusto(l, k, { [k]: sitio }) !== false) salida.push({ sitio, a, b });
    }
    return salida;
  }
  // llama a `ve(puestos)` con cada manera de que quepan; si devuelve true o se dan más de `pasos` pasos, para
  function recorre(l, ve, pasos) {
    let quedan = pasos;
    const base = suma(l, SQ.fijas(l)), puestos = {};
    const piezas = Object.keys(l.ks).map(k => ({ k, suyos: sitios(l, k, base) })).sort((a, b) => a.suyos.length - b.suyos.length);   // primero la que menos sitios tiene
    const sigue = (i, a, b) => {
      if (i === piezas.length) return ve(puestos);
      if (--quedan < 0) return true;
      const { k, suyos } = piezas[i];
      for (const q of suyos) {
        if (chocan(q, a, b)) continue;
        puestos[k] = q.sitio;
        if (sigue(i + 1, a | q.a, b | q.b)) return true;
        delete puestos[k];
      }
      return false;
    };
    sigue(0, base.a, base.b);
  }
  // desde dónde hay que soltar `k` para que acabe en `meta`: ahí mismo o encima de una seta que lo lance
  function desde(l, k, meta, puestos) {
    if (SQ.cabe(l, k, meta, puestos)) return meta;
    for (const [, , dr, dc] of l.setas || []) for (let d = 1; d < Math.max(l.R, l.C); d++) {
      const s = [meta[0] - dr * d, meta[1] - dc * d, ...meta.slice(2)];
      if (String(SQ.destino(l, k, s, puestos)) === String(meta)) return s;
    }
    return null;
  }
  const conOrden = l => !!(l.brotes || l.calabaza || l.setas);
  // los pasos para llegar a la solución `s` desde lo puesto: { k, suelta, sitio } o { tira: casilla }; null si no se puede
  SQ.orden = (l, s, puestos = {}) => sigue(l, s, puestos, new Set());
  // `sinSalida` recuerda lo ya probado que no lleva a nada, para no repetirlo
  function sigue(l, s, puestos, sinSalida) {
    const faltan = Object.keys(s).filter(k => !puestos[k]);
    if (!faltan.length) return [];
    const clave = JSON.stringify([faltan, l.brotes, l.tirones]);
    if (sinSalida.has(clave)) return null;
    const pasos = poniendo(l, s, puestos, faltan, sinSalida) || tirando(l, s, puestos, faltan, sinSalida);
    if (!pasos) sinSalida.add(clave);
    return pasos;
  }
  function poniendo(l, s, puestos, faltan, sinSalida) {
    const mal = Object.fromEntries(faltan.map(k => [k, enfadados(l, k, s[k], puestos)]));
    for (const k of [...faltan].sort((a, b) => mal[a] - mal[b])) {   // primero quien no enfada a nadie por el camino
      const suelta = desde(l, k, s[k], puestos), resto = suelta && sigue(SQ.trasPoner(l, k, s[k]), s, { ...puestos, [k]: s[k] }, sinSalida);
      if (resto) return [{ k, suelta, sitio: s[k] }, ...resto];
    }
    return null;
  }
  function tirando(l, s, puestos, faltan, sinSalida) {
    for (const q of l.tirones ? l.brotes || [] : []) {
      const resto = faltan.some(k => SQ.pisa([q], SQ.celdas(k, s[k]))) && sigue(SQ.tira(l, q), s, puestos, sinSalida);
      if (resto) return [{ tira: q }, ...resto];
    }
    return null;
  }
  SQ.soluciones = (l, maximo = 4000, puestos = {}, pasos = Infinity) => {
    const ks = Object.keys(l.ks), salida = [];
    recorre(l, p => {
      if (!SQ.completo(l, p) || !ks.every(k => SQ.contento(l, k, p))) return false;
      const s = Object.fromEntries(ks.map(k => [k, p[k]]));
      if (!conOrden(l) || SQ.orden(l, s) || (Object.keys(puestos).length && SQ.orden(l, s, quietos(s, puestos)))) salida.push(s);
      return salida.length >= maximo;
    }, pasos);
    return salida;
  };
  const igual = (s, puestos, k) => !!puestos[k] && String(SQ.celdas(k, puestos[k])) === String(SQ.celdas(k, s[k]));
  const quietos = (s, puestos) => Object.fromEntries(Object.keys(s).filter(k => igual(s, puestos, k)).map(k => [k, puestos[k]]));
  // cuántos quedarían enfadados al poner `k` en su sitio (los que estorban se quitan)
  function enfadados(l, k, sitio, puestos) {
    const suyas = SQ.celdas(k, sitio), quedan = { [k]: sitio };
    for (const q in puestos) if (q !== k && puestos[q] && !SQ.pisa(suyas, SQ.celdas(q, puestos[q]))) quedan[q] = puestos[q];
    return Object.keys(quedan).filter(q => SQ.contento(l, q, quedan) === false).length;
  }
  // cuando lo ya puesto no deja seguir: el primer paso que falta empezando de cero; `fuera`, los que van después y ahora estorban
  function rehace(l, s, puestos) {
    const pasos = SQ.orden(l, s), n = pasos ? pasos.findIndex(q => q.tira || !igual(s, puestos, q.k)) : -1;
    return n < 0 ? null : { ...pasos[n], fuera: pasos.slice(n + 1).map(q => q.k).filter(k => k && puestos[k]) };
  }
  // si los que están mal puestos impiden dar el paso, también vuelven al suelo
  function despeja(l, s, puestos, paso) {
    if (!paso || paso.tira) return paso || null;
    const mal = Object.keys(puestos).filter(k => puestos[k] && k !== paso.k && !igual(s, puestos, k)), suyas = SQ.celdas(paso.k, paso.sitio);
    const quedan = Object.fromEntries(Object.entries(puestos).filter(([k, q]) => q && k !== paso.k && !SQ.pisa(suyas, SQ.celdas(k, q))));
    return String(SQ.destino(l, paso.k, paso.suelta, quedan)) === String(paso.sitio) ? paso : { ...paso, fuera: mal };
  }
  function porOrden(l, posibles, puestos) {
    for (const s of posibles) { const pasos = SQ.orden(l, s, quietos(s, puestos)); if (pasos) return despeja(l, s, puestos, pasos[0]); }
    for (const s of posibles) { const paso = rehace(l, s, puestos); if (paso) return paso; }
    return null;
  }
  // la siguiente pieza que conviene poner, cambiando lo menos posible de lo ya puesto y sin que nadie se enfade por el camino (MeerCat, antes
  // que aquellos a los que calma); en el huerto puede ser { tira }, una zanahoria que hay que sacar. null si ya está todo o si ya no se puede
  SQ.pista = (l, puestos) => {
    const iguales = s => Object.keys(quietos(s, puestos)).length;
    // los del huerto traen sus soluciones: son demasiado grandes para buscarlas en el móvil
    const posibles = (l.sol || SQ.soluciones(l, 4000, puestos)).map(s => ({ s, n: iguales(s) })).sort((a, b) => b.n - a.n).map(q => q.s), [mejor] = posibles;
    if (!mejor) return null;
    if (conOrden(l)) return porOrden(l, posibles, puestos);
    const faltan = Object.keys(mejor).filter(k => !igual(mejor, puestos, k)).map(k => ({ k, sitio: mejor[k], mal: enfadados(l, k, mejor[k], puestos) }));
    faltan.sort((a, b) => a.mal - b.mal || SQ.tamano(b.k) - SQ.tamano(a.k));
    return faltan.length ? { k: faltan[0].k, sitio: faltan[0].sitio } : null;
  };
})();
