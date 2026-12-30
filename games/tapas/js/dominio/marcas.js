// Fans Of Tapas · dominio · MARCAS de la barra en espejo: cuáles son de golpe (grandes, de cuchillo) y cuáles de cortar
// (pequeñas: salta una comida). Todas valen igual tocando que deslizando. También dice dónde sale esa comida y qué pasa cuando un tajo la alcanza. Puro.
'use strict';
// en los trozos en que antes llovían tapas, hay una marca cada dos pulsos
FT.patronEspejo = (patron, trozo) => (trozo.tapa === 2 ? [...new Set([...patron, 0, 2, 4, 6])] : patron);
FT.creaMarcas = ({ espejo, todas, nivel, enFrase, trozo }) => {
  const AIRE = 2;      // pulsos que hay como poco entre un corte y el siguiente: deslizar pide más sitio que tocar
  const REMATE = 14;   // en el final de la frase, tras la reverencia, siempre golpe: es cuando se puede pillar al boquerón (R.pillar.desde)
  // el doble o triple al que pertenece: cuántas van antes y cuántas son; si va sola, null
  function grupo(q) {
    const r = nivel.rafagas.find(g => enFrase(q) >= g.en && enFrase(q) <= g.en + (g.golpes - 1) / 2);
    return r ? { i: (enFrase(q) - r.en) * 2, n: r.golpes } : null;
  }
  // en los dobles y triples nunca, ni pegado a ellos
  function puedeCorte(q) {
    if (!espejo || grupo(q) || todas.has(q - 0.5) || todas.has(q + 0.5) || enFrase(q) === REMATE) return false;
    const t = trozo(q), tranquilo = t.tapa === 2 || nivel.patrones[t.fuerza].length <= 2;
    return q % (tranquilo ? 8 : 4) !== 0;
  }
  const cortes = [];
  for (const q of [...todas].filter(puedeCorte).sort((a, b) => a - b)) if (!cortes.length || q - cortes[cortes.length - 1] >= AIRE) cortes.push(q);
  return { esCorte: q => cortes.includes(q), grupo, cortes, turno: q => cortes.indexOf(q) };
};
// dónde está la comida en su pulso, en la mesa: una a cada lado
FT.sitioDeCorte = (turno, dado) => ({ x: (turno % 2 ? 1 : -1) * (0.8 + dado() * 1.9), alto: 0.1 + dado() * 1.2 });
// Un dedo que baja, ya juzgado por el carril: 'cuenta', 'espera' (algo pronto a por una comida: puede ser el principio de un tajo que la
// cruce mejor, y si no la cruza cuenta igual) o null (fuera de compás)
FT.juzgaDedo = j => {
  if (!j.n) return null;
  return j.bola.corte && j.n === 1 && j.error < 0 ? 'espera' : 'cuenta';
};
// Un tajo pasa por la comida de una marca: 'corta', 'pronto' (rompe el combo y ese tajo ya no vale), 'tarde' (se parte sin puntos) o null
// (no pasa nada). error: segundos respecto a su pulso; tajo: { muerto, cortes }; hayOtra: hay otra marca de cortar en su momento
FT.juzgaTajo = (error, tajo, hayOtra, R) => {
  if (error >= R.bien) return 'tarde';
  if (tajo.muerto) return null;
  if (error > -R.bien) return 'corta';
  return error > -R.espejo.pronto && !tajo.cortes && !hayOtra ? 'pronto' : null;
};
