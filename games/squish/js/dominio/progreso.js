// Fans of Squish · dominio · PROGRESO: lo que se guarda de quien juega. Lo leído de fuera (el móvil o la nube) se repasa campo a campo: lo
// que no vale se queda como al empezar.
'use strict';
SQ.progreso = (leido, total, reglas) => {
  const g = leido && typeof leido === 'object' ? leido : {};
  const numero = (v, base) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : base);
  const lista = (v, tope) => Array.from({ length: total }, (_, i) => Math.min(tope, numero(Array.isArray(v) ? v[i] : 0, 0)));
  return {
    monedas: numero(g.monedas, reglas.monedas), racha: numero(g.racha, 0), record: numero(g.record, 0), recordHuerto: numero(g.recordHuerto, 0),
    estrellas: lista(g.estrellas, 3), corona: lista(g.corona, 1),
    sabe: g.sabe && typeof g.sabe === 'object' ? { ...g.sabe } : {},   // las manías ya descubiertas, por especie
    // lo de la tarea 1066: cofres de tramo ya abiertos, pistas de regalo, la siesta, el puzle de hoy y la trastada
    cofres: lista(g.cofres, 1), pistasGratis: numero(g.pistasGratis, 0),
    seguidos: numero(g.seguidos, 0), ultimo: numero(g.ultimo, 0), dormidos: numero(g.dormidos, 0), dobles: numero(g.dobles, 0),
    hoy: typeof g.hoy === 'string' ? g.hoy : '', dias: numero(g.dias, 0), trastada: typeof g.trastada === 'string' ? g.trastada : '',
    musica: g.musica !== false, tunel: numero(g.tunel, 0),   // cuántos túneles del huerto lleva: van cambiando
    // para el ranking del puzle de hoy (dominio/marca-hoy.js): el reloj a medias, el día que ya no cuenta y la marca por subir
    reloj: g.reloj && typeof g.reloj.dia === 'string' ? { dia: g.reloj.dia, s: numero(g.reloj.s, 0) } : null,
    hoyFuera: typeof g.hoyFuera === 'string' ? g.hoyFuera : '',
    marcaHoy: g.marcaHoy && typeof g.marcaHoy.dia === 'string' && g.marcaHoy.s >= 1 && g.marcaHoy.e >= 1 ? { dia: g.marcaHoy.dia, s: numero(g.marcaHoy.s, 1), e: Math.min(3, numero(g.marcaHoy.e, 1)) } : null,
    nombre: typeof g.nombre === 'string' ? g.nombre : '',   // el del ranking
    tienda: SQ.tiendaLeida(g.tienda),   // compras, trajes, muebles y pase (tarea 1070)
    album: SQ.albumLeido(g.album),   // lo visto y cobrado del álbum (tarea 1086)
  };
};
