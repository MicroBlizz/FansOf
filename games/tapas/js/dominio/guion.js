// Fans Of Tapas · dominio · GUION: qué pasa en cada pulso de la canción de un nivel (cómo está el boquerón, si entra una bola, si salta una
// tapa…), cuánto dura y de qué trozos de grabación se compone. Puro: el mismo pulso da siempre lo mismo.
'use strict';
// Lleva dobles y triples a compás (`rafagas` del nivel) y dos zapateados sin bolas ni tapas.
// `espejo`: las reglas de la barra en espejo, con marcas de golpe y marcas de cortar (dominio/marcas.js).
FT.creaGuion = (R, nivel, espejo = false) => {
  const trozos = nivel.trozos.map(t => FT.TROZOS[t]), ultima = trozos.length - 1;
  const cierre = R.entrada + trozos.length * R.frase, final = cierre + R.cierre;   // el cierre son los acordes de después del último trozo
  const parte = b => Math.floor((b - R.entrada) / R.frase);
  const trozo = b => trozos[FT.cl(parte(b), 0, ultima)];
  const enFrase = b => (((b - R.entrada) % R.frase) + R.frase) % R.frase;   // en qué pulso de su frase cae, de 0 a 16
  const redobles = [Math.floor(trozos.length * 0.4), trozos.length - 2].map(i => {
    const desde = R.entrada + i * R.frase + R.zapateado.en;
    return { desde, hasta: desde + R.zapateado.dura };
  });
  const enRedoble = (b, antes, despues) => redobles.some(r => b >= r.desde - antes && b < r.hasta + despues);
  // las bolas que entran ahora: la del patrón y el doble o triple que caiga en ese pulso de la frase
  function bolasDe(b) {
    const q = b + R.vista + 1, sola = bola(b), lista = sola === null ? [] : [sola];
    if (q < 8 || q > final - 2) return lista;
    const r = nivel.rafagas.find(g => g.en === enFrase(q));
    if (r) for (let i = 0; i < r.golpes; i++) if (!lista.includes(q + i / 2)) lista.push(q + i / 2);
    return lista.filter(x => !enRedoble(x, 1, 1) && x <= final - 2);
  }
  function modo(b) {
    if (b < R.entrada) return 'normal';
    return b < cierre ? trozo(b).modo : 'solo';
  }
  // la bola que entra ahora por la derecha: la de dentro de `vista` pulsos
  function bola(b) {
    const q = b + R.vista + 1;
    if (q < 8 || q > final - 2) return null;
    const t = trozo(q), patron = nivel.patrones[t.fuerza];
    return (espejo ? FT.patronEspejo(patron, t) : patron).includes(q % 8) ? q : null;
  }
  function saltaTapa(b) {
    if (b < 13 || b >= final - 8 || enRedoble(b, 4, 0)) return false;
    const cada = trozo(b).tapa;
    return b % cada === (cada > 2 ? 1 : 0);
  }
  // Qué suena: { de, desde, en, dura, eco } en pulsos. Los trozos seguidos de la misma grabación van de una vez, sin costura
  function sonidos() {
    const lista = [{ de: 0, desde: 0, en: 0, dura: R.entrada, eco: 0 }];
    const pon = (de, desde, en, dura) => {
      const u = lista[lista.length - 1];
      if (u.de === 0 && de === 0 && u.desde + u.dura === desde) u.dura += dura;
      else lista.push({ de, desde, en, dura, eco: de ? 2 : 0 });
    };
    trozos.forEach((t, i) => pon(t.de, t.en, R.entrada + i * R.frase, R.frase));
    pon(0, FT.TROZOS.final.en + R.frase, cierre, R.cierre + R.coleta);
    // el toque de gracia: la frase del final otra vez y sus primeros acordes para cerrar
    lista.push({ de: 0, desde: FT.TROZOS.final.en, en: gracia.desde, dura: R.gracia, eco: 0 }, { de: 0, desde: FT.TROZOS.final.en + R.frase, en: gracia.hasta, dura: 4, eco: 2 });
    return lista;
  }
  const gracia = { desde: final + R.coleta, hasta: final + R.coleta + R.gracia };   // entre qué pulsos se puede cortar al boquerón a tu gusto
  // la canción acelera frase a frase hasta `acelera`; en los acordes del final vuelve a su paso
  const cortes = nivel.acelera ? trozos.map((t, i) => [R.entrada + i * R.frase, 1 + (nivel.acelera - 1) * (i / ultima)]).concat([[cierre, 1]]) : [];
  const saltos = Array.from({ length: Math.ceil(final) }, (_, b) => b).filter(saltaTapa);
  const todas = new Set();
  for (let b = 0; b < final; b++) for (const x of bolasDe(b)) todas.add(x);
  const bolas = todas.size;
  const marcas = FT.creaMarcas({ espejo, todas, nivel, enFrase, trozo });
  return {
    final, gracia, bolas, marcas, cortes, redobles, bolasDe,
    turno: b => saltos.indexOf(b),   // la de este pulso, qué número de tapa de la canción es
    parte, enFrase, modo, bola, saltaTapa, sonidos,
    cambiaSitio: b => modo(b) === 'normal' && b % 8 === 0,
    confeti: b => parte(b) >= ultima && b % 4 === 0,
    reverencia: b => enFrase(b) === 13 && modo(b) !== 'tablao',
    fiesta: b => parte(b) >= ultima,
  };
};
