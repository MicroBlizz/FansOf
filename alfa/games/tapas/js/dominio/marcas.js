// Fans Of Tapas · dominio · MARCAS de la barra en espejo: cuáles son de golpe (grandes: tocar, y cae el cuchillo) y cuáles de cortar
// (pequeñas: deslizar por la comida que salta), dónde sale esa comida y qué pasa cuando un tajo la alcanza. Puro.
'use strict';
// en los trozos en que antes llovían tapas, hay una marca cada dos pulsos
FT.patronEspejo = (patron, trozo) => (trozo.tapa === 2 ? [...new Set([...patron, 0, 2, 4, 6])] : patron);
FT.creaMarcas = ({ espejo, todas, nivel, enFrase, trozo }) => {
  const REMATE = 14;   // en el final de la frase, tras la reverencia, siempre golpe: es cuando se puede pillar al boquerón (R.pillar.desde)
  // el doble o triple al que pertenece: cuántas van antes y cuántas son; si va sola, null
  function grupo(q) {
    const r = nivel.rafagas.find(g => enFrase(q) >= g.en && enFrase(q) <= g.en + (g.golpes - 1) / 2);
    return r ? { i: (enFrase(q) - r.en) * 2, n: r.golpes } : null;
  }
  function esCorte(q) {
    if (!espejo) return false;
    const g = grupo(q);
    if (g) return (q - g.i / 2) % 4 !== 0;   // un doble o triple va entero de lo mismo
    if (enFrase(q) === REMATE) return false;
    const t = trozo(q), tranquilo = t.tapa === 2 || nivel.patrones[t.fuerza].length <= 2;
    return q % (tranquilo ? 8 : 4) !== 0;
  }
  const cortes = [...todas].filter(esCorte).sort((a, b) => a - b);
  return { esCorte, grupo, cortes, turno: q => cortes.indexOf(q) };
};
// dónde está la comida en su pulso, en la mesa: una a cada lado; las de un doble o triple, en fila, para poder llevarse todas seguidas
FT.sitioDeCorte = (turno, grupo, dado) => {
  if (grupo && grupo.n > 1) {
    const sentido = (turno - grupo.i) % 2 ? 1 : -1;
    return { x: sentido * (grupo.i - (grupo.n - 1) / 2) * 1.8, alto: 0.5 + 0.35 * grupo.i };
  }
  return { x: (turno % 2 ? 1 : -1) * (0.8 + dado() * 1.9), alto: 0.1 + dado() * 1.2 };
};
// Un tajo pasa por la comida de una marca: 'corta', 'pronto' (rompe el combo y ese tajo ya no vale), 'tarde' (se parte sin puntos) o null
// (no pasa nada). error: segundos respecto a su pulso; tajo: { muerto, cortes }; hayOtra: hay otra marca de cortar en su momento
FT.juzgaTajo = (error, tajo, hayOtra, R) => {
  if (error >= R.bien) return 'tarde';
  if (tajo.muerto) return null;
  if (error > -R.bien) return 'corta';
  return error > -R.espejo.pronto && !tajo.cortes && !hayOtra ? 'pronto' : null;
};
