// Fans of Squish · dominio · HUERTO: lo que cambia solo en el tablero. Todo sale del puzle `l` y de quién está puesto; nada se guarda aquí.
// Un puzle del huerto puede llevar:
//   sombra {c, n, mueve}   n columnas en sombra desde la c; `mueve`, las que avanza por cada animal puesto
//   agujeros [[r, c]...]   los del topo: hay que taparlos todos
//   brotes [[r, c]...]     zanahorias enterradas; `sacadas`, las que ya han salido, y `tirones`, las que se pueden sacar con el dedo
//   barro [[r, c]...]      casillas que manchan
//   calabaza [r, c]        crece hasta ocupar 2 x 2 hacia abajo y a la derecha si nadie la vigila
//   setas [[r, c, dr, dc]...]   lanzan hacia donde apuntan; `cerca`, las casillas a las que solo se llega así
//   vacio [[r, c]...]      casillas que no existen: el tablero no es un rectángulo
//   oscuro, gira           a oscuras; y si los animales se pueden girar
'use strict';
(() => {
  const VACIO = [];
  const puestosDe = puestos => Object.keys(puestos).filter(k => puestos[k]);
  const todas = (puestos, menos) => puestosDe(puestos).filter(k => k !== menos).flatMap(k => SQ.celdas(k, puestos[k]));

  // ---- sol y sombra
  SQ.enSombra = (l, puestos) => {
    const { c, n, mueve = 0 } = l.sombra, da = mueve * puestosDe(puestos).length;
    return new Set(Array.from({ length: n }, (_, i) => (c + i + da) % l.C));
  };

  // ---- los agujeros del topo: con cada animal que se pone asoma por otro que siga libre; null si no le queda ninguno
  SQ.agujerosLibres = (l, puestos) => {
    const tapadas = new Set(todas(puestos).map(String));
    return (l.agujeros || VACIO).filter(q => !tapadas.has(String(q)));
  };
  SQ.dondeTopo = (l, puestos) => {
    const libres = SQ.agujerosLibres(l, puestos);
    return libres.length ? libres[puestosDe(puestos).length % libres.length] : null;
  };
  SQ.completo = (l, puestos) => Object.keys(l.ks).every(k => puestos[k]) && !SQ.agujerosLibres(l, puestos).length;

  // ---- la calabaza
  const crece = ([r, c]) => [[r, c + 1], [r + 1, c], [r + 1, c + 1]];
  SQ.calabazaGrande = (l, puestos, menos) => {
    if (!l.calabaza) return false;
    const suyas = todas(puestos, menos), llenas = new Set(suyas.map(String));
    return suyas.length > 0 && !SQ.pega(suyas, [l.calabaza]) && !crece(l.calabaza).some(q => llenas.has(String(q)));
  };

  // ---- qué casillas están ocupadas para `k`
  SQ.fijas = l => [...l.tapa, ...(l.vacio || VACIO), ...(l.zana ? [l.zana] : VACIO), ...(l.calabaza ? [l.calabaza] : VACIO), ...(l.setas || VACIO).map(q => q.slice(0, 2))];
  function ocupadas(l, k, puestos) {
    const grande = SQ.calabazaGrande(l, puestos, k) ? crece(l.calabaza) : VACIO;
    return new Set([...SQ.fijas(l), ...(l.brotes || VACIO), ...grande, ...todas(puestos, k)].map(String));
  }
  const dentro = (l, celdas) => celdas.every(([r, c]) => r >= 0 && c >= 0 && r < l.R && c < l.C);
  const libre = (l, k, sitio, llenas) => { const suyas = SQ.celdas(k, sitio); return dentro(l, suyas) && !suyas.some(q => llenas.has(String(q))); };
  const enCerca = (l, k, sitio) => !!l.cerca && SQ.pisa(l.cerca, SQ.celdas(k, sitio));
  SQ.pisa = (unas, otras) => { const s = new Set(unas.map(String)); return otras.some(q => s.has(String(q))); };
  // si se puede dejar justo ahí
  SQ.cabe = (l, k, sitio, puestos) => libre(l, k, sitio, ocupadas(l, k, puestos)) && !enCerca(l, k, sitio);

  // ---- las setas: la primera que pisa lo lanza hasta el primer hueco en su dirección
  function rebota(l, k, sitio, llenas, [, , dr, dc]) {
    const [r, c, giro] = sitio;
    for (let d = 1; d < Math.max(l.R, l.C); d++) {
      const s = giro ? [r + dr * d, c + dc * d, giro] : [r + dr * d, c + dc * d];
      if (!dentro(l, SQ.celdas(k, s))) return null;
      if (libre(l, k, s, llenas)) return s;
    }
    return null;
  }
  // dónde acaba si se suelta en `sitio`: ahí mismo, rebotado por una seta o en ninguna parte (null)
  SQ.destino = (l, k, sitio, puestos) => {
    if (SQ.cabe(l, k, sitio, puestos)) return sitio;
    const suyas = SQ.celdas(k, sitio), seta = (l.setas || VACIO).find(q => SQ.pisa([q.slice(0, 2)], suyas));
    if (!seta) return null;
    const llenas = ocupadas(l, k, puestos), sinSetas = new Set(llenas);
    for (const q of l.setas) sinSetas.delete(q[0] + ',' + q[1]);
    return libre(l, k, sitio, sinSetas) ? rebota(l, k, sitio, llenas, seta) : null;
  };

  // ---- las zanahorias enterradas: devuelven el puzle como queda después
  SQ.saca = (l, celdas) => {
    const fuera = new Set(celdas.map(String));
    return { ...l, brotes: l.brotes.filter(q => !fuera.has(String(q))), sacadas: [...(l.sacadas || VACIO), ...celdas] };
  };
  // las que arranca CrazyBunny al ponerse al lado
  SQ.arranca = (l, k, sitio) => (l.brotes && SQ.especie(k) === 'bunny' ? l.brotes.filter(q => SQ.pega(SQ.celdas(k, sitio), [q])) : VACIO);
  SQ.trasPoner = (l, k, sitio) => { const salen = SQ.arranca(l, k, sitio); return salen.length ? SQ.saca(l, salen) : l; };
  SQ.puedeTirar = (l, celda) => !!l.tirones && !!l.brotes && SQ.pisa(l.brotes, [celda]);
  SQ.tira = (l, celda) => ({ ...SQ.saca(l, [celda]), tirones: l.tirones - 1 });
})();
