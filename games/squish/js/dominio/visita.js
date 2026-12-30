// Fans of Squish · dominio · VISITA: quién está en la cocina al entrar, dónde y qué trastada hace. Puro: el azar llega de fuera.
'use strict';
(() => {
  const elige = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  const prefiere = (lista, vale) => { const buenos = lista.filter(vale); return buenos.length ? buenos : lista; };
  function baraja(lista, azar) {
    const q = [...lista];
    for (let i = q.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(azar() * (i + 1))); [q[i], q[j]] = [q[j], q[i]]; }
    return q;
  }
  // los sitios de esta vez: los fijos y, del resto, los que falten
  function sitios({ sitios: todos, maximo }, azar) {
    const cuantos = azar() < 0.7 ? maximo : maximo - 1, fijos = todos.filter(s => s.fijo);
    return [...fijos, ...baraja(todos.filter(s => !s.fijo), azar).slice(0, cuantos - fijos.length)];
  }
  function trastada({ trastadas }, sitio, especie, usadas, azar) {
    if (sitio.trastada) return sitio.trastada;
    const suyas = trastadas[especie] || [];
    return elige(prefiere([...suyas, ...suyas, ...trastadas.todas], t => !usadas.includes(t)), azar);   // las suyas salen el doble
  }
  // `antes`: lo que devolvió la vez anterior. No repite especie ni, si puede, animal ni trastada
  SQ.visita = (casa, antes, azar) => {
    const sale = [], eran = antes.map(q => q.k), usadas = antes.map(q => q.trastada);
    for (const sitio of sitios(casa, azar)) {
      const libres = sitio.quienes.filter(k => !sale.some(q => SQ.especie(q.k) === SQ.especie(k)));
      if (!libres.length) continue;
      const k = elige(prefiere(libres, q => !eran.includes(q)), azar), que = trastada(casa, sitio, SQ.especie(k), usadas, azar);
      usadas.push(que);
      sale.push({ k, x: sitio.x, y: sitio.y, trastada: que });
    }
    return sale;
  };
})();
