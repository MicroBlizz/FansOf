// Fans of Squish · dominio · RETO A UN AMIGO (tarea 1068): lo que viaja en el enlace (qué puzle, en cuánto y con cuántas estrellas) y quién gana.
// Sin cuenta ni servidor: todo va en la dirección, así que lo que llega se repasa entero y lo que no vale se descarta.
'use strict';
(() => {
  const TOPE = 3600, LARGO = 16;
  const entero = (v, min, max) => (/^\d{1,4}$/.test(v || '') && +v >= min && +v <= max ? +v : null);
  const limpia = nombre => String(nombre || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, LARGO);
  // `n`: el puzle (desde 0) o -2, el de hoy, que entonces lleva su `dia`
  SQ.enlaceReto = (base, { n, dia, s, e, de }) => {
    const datos = new URLSearchParams({ reto: n === -2 ? 'hoy' : n + 1, ...(n === -2 ? { dia } : {}), s, e });
    if (limpia(de)) datos.set('de', limpia(de));
    return `${base}?${datos}`;
  };
  SQ.leeReto = (busca, total) => {
    const q = new URLSearchParams(busca), hoy = q.get('reto') === 'hoy', nivel = hoy ? null : entero(q.get('reto'), 1, total);
    const s = entero(q.get('s'), 1, TOPE), e = entero(q.get('e'), 1, 3), dia = q.get('dia');
    if (s === null || e === null || (hoy ? !/^\d{4}-\d{1,2}-\d{1,2}$/.test(dia || '') : nivel === null)) return null;
    return { n: hoy ? -2 : nivel - 1, ...(hoy ? { dia } : {}), s, e, de: limpia(q.get('de')) };
  };
  // igual que en el ranking: mandan las estrellas y, si empatan, el tiempo
  SQ.duelo = (mio, suyo) => {
    const dif = mio.e - suyo.e || suyo.s - mio.s;
    return dif > 0 ? 'ganas' : dif < 0 ? 'pierdes' : 'empate';
  };
  SQ.segundos = crono => Math.min(TOPE, Math.max(1, Math.round(crono)));
})();
