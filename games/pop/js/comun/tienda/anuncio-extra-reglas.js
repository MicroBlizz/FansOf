// Fans of Pop · TOPE DEL DÍA DE LOS ANUNCIOS EXTRA (dominio puro; tarea 368 del tablero, Pepins 12-12-2026): cuántas veces al día se ha visto
// el anuncio de cada sitio (corazones infinitos, Feria). Sin DOM, SAVE ni reloj: el día llega como texto (AAAA-MM-DD) y el estado se devuelve nuevo.
// Además, `dobla`: lo que da de más el anuncio del regalo diario (monedas y ayudas x2). Se guarda en SAVE.anuncioExtra (js/comun/tienda/anuncio-boton.js); los topes, en PP_CFG.anuncioExtra (js/comun/partida/ajustes-anuncios.js).
'use strict';
const PP_ANUNCIO_DIA = Object.freeze((() => {
  // lo guardado, si es de hoy; si es de otro día (o no hay nada), el día empieza de cero
  const de = (guardado, hoy) => (guardado && guardado.dia === hoy ? { dia: hoy, usos: { ...(guardado.usos || {}) } } : { dia: hoy, usos: {} });
  const quedan = (e, sitio, tope) => Math.max(0, tope - (e.usos[sitio] || 0));
  const usa = (e, sitio) => ({ dia: e.dia, usos: { ...e.usos, [sitio]: (e.usos[sitio] || 0) + 1 } });
  // el anuncio dobla las monedas y las ayudas de un premio (las perlas y los corazones infinitos, no: las perlas son dinero, ADR 004). { extra, total }
  // o null si no hay nada que doblar
  const dobla = p => {
    const ayudas = p.ayudas && Object.keys(p.ayudas).length ? p.ayudas : null;
    if (!p.monedas && !ayudas) return null;
    const veces = o => Object.fromEntries(Object.entries(o).map(([k, n]) => [k, n * 2]));
    return {
      extra: { ...(p.monedas ? { monedas: p.monedas } : {}), ...(ayudas ? { ayudas: { ...ayudas } } : {}) },
      total: { ...p, ...(p.monedas ? { monedas: p.monedas * 2 } : {}), ...(ayudas ? { ayudas: veces(ayudas) } : {}) },
    };
  };
  return { de, quedan, usa, dobla };
})());
