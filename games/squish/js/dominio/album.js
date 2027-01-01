// Fans of Squish · dominio · ÁLBUM (tarea 1086): qué se ha visto, qué le falta a cada página y cuándo se cobra. `album` es lo guardado:
// { visto: {ficha:1}, nuevo: {ficha:1}, cobrado: {pagina:1} }.
'use strict';
SQ.albumLeido = leido => {
  const g = leido && typeof leido === 'object' ? leido : {};
  const marcas = v => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([, q]) => q).map(([k]) => [k, 1]));
  return { visto: marcas(g.visto), nuevo: marcas(g.nuevo), cobrado: marcas(g.cobrado) };
};
(() => {
  const HUERTO = { girar: l => l.gira, agujeros: l => l.agujeros, zanahorias: l => l.brotes, setas: l => l.setas, barro: l => l.barro, oscuro: l => l.oscuro, calabaza: l => l.calabaza, sol: l => l.sombra };
  const hay = v => (Array.isArray(v) ? v.length > 0 : !!v);
  // la ficha de la página: las variantes van por su nombre y las demás, por su especie
  const fichaDe = k => (SQ.ANIMALES[k].huerto ? k : SQ.especie(k));
  // todo lo que enseña un puzle: sus animales (y sus piezas) y sus trucos
  SQ.albumDePuzle = l => {
    const piezas = Object.keys(l.ks), trucos = Object.keys(HUERTO).filter(t => hay(HUERTO[t](l)));
    return [...new Set([...piezas, ...piezas.map(fichaDe), 'arrastrar', 'acariciar', ...(hay(l.tapa) ? ['trastos'] : []), ...trucos])];
  };
  // apunta lo de un puzle que se abre; lo que no estaba sale como nuevo. Devuelve si cambió algo
  SQ.albumApunta = (album, l) => {
    const nuevas = SQ.albumDePuzle(l).filter(q => !album.visto[q]);
    for (const q of nuevas) album.visto[q] = album.nuevo[q] = 1;
    return nuevas.length > 0;
  };
  // lo jugado antes de que hubiera álbum también cuenta, sin marcarlo como nuevo
  SQ.albumDeAntes = (album, estrellas, puzles) => {
    puzles.forEach((l, i) => { if (estrellas[i]) for (const q of SQ.albumDePuzle(l)) album.visto[q] = 1; });
  };
  SQ.albumPagina = (album, pagina) => {
    const tengo = pagina.fichas.filter(q => album.visto[q]).length;
    return { tengo, de: pagina.fichas.length, cobrada: !!album.cobrado[pagina.id], lista: tengo === pagina.fichas.length && !album.cobrado[pagina.id] };
  };
  SQ.albumHayPremio = album => SQ.ALBUM_PAGINAS.some(p => SQ.albumPagina(album, p).lista);
  // cobra una página completa una sola vez; devuelve las monedas dadas
  SQ.albumCobra = (guarda, id) => {
    const p = SQ.ALBUM_PAGINAS.find(q => q.id === id);
    if (!p || !SQ.albumPagina(guarda.album, p).lista) return 0;
    guarda.album.cobrado[id] = 1;
    guarda.monedas += p.premio;
    return p.premio;
  };
  // los últimos puzles de 3 estrellas en que salió: son sus fotos
  SQ.albumFotos = (estrellas, puzles, ficha, cuantas = 2) => puzles
    .map((l, i) => ({ n: i, piezas: Object.keys(l.ks) }))
    .filter(q => estrellas[q.n] === 3 && q.piezas.some(k => fichaDe(k) === ficha))
    .slice(-cuantas);
  // el primer puzle abierto que tenga el truco, para jugarlo; -1 si no hay ninguno
  SQ.albumPuzleDe = (puzles, truco, vale) => puzles.findIndex((l, i) => vale(i) && SQ.albumDePuzle(l).includes(truco));
})();
