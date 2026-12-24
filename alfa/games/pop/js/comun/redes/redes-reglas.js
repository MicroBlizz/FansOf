// Fans of Pop · VISÍTANOS (dominio; tarea 953, ADR 452): el premio por visitar nuestras redes, una sola vez por cada una. Se premia la VISITA:
// el juego no sabe si luego se les sigue. Puro: sin SAVE, reloj, DOM ni textos.
// Lo guardado: { cobradas: { id: true }, salio: id | '' }. `salio` es la red a la que se ha salido y cuyo premio aún no se ha dado
// (así llega aunque el móvil cierre el juego mientras se mira la red). Los errores son resultados con nombre: no_existe, ya_cobrada, sin_visita.
'use strict';
const PP_REDES = Object.freeze((() => {
  const MINUTOS = 30;   // corazones sin fin por cada red
  const LISTA = Object.freeze([
    Object.freeze({ id: 'tiktok', nombre: 'TikTok', url: 'https://www.tiktok.com/@fansof.games' }),
    Object.freeze({ id: 'instagram', nombre: 'Instagram', url: 'https://www.instagram.com/fansof.pop/' }),
  ]);
  const existe = id => LISTA.some(r => r.id === id);
  const error = e => Object.freeze({ ok: false, error: e });
  // lo guardado, limpio (vale con null o con basura)
  function limpio(g) {
    const c = (g && g.cobradas) || {}, cobradas = {};
    for (const r of LISTA) if (c[r.id]) cobradas[r.id] = true;
    const salio = g && existe(g.salio) && !cobradas[g.salio] ? g.salio : '';
    return { cobradas, salio };
  }
  const pendientes = g => { const c = limpio(g).cobradas; return LISTA.filter(r => !c[r.id]); };
  // qué botones salen: solo en la alfa y en localhost, y nunca a quien el juego sabe que es menor
  const visibles = ({ pruebas, edad, guardado }) => (pruebas && edad !== 'menor' ? pendientes(guardado) : []);
  // el juego se ha ido a la red `id`
  function sale(g, id) {
    if (!existe(id)) return error('no_existe');
    const s = limpio(g);
    if (s.cobradas[id]) return error('ya_cobrada');
    return Object.freeze({ ok: true, guardado: { cobradas: s.cobradas, salio: id } });
  }
  // el juego ha vuelto: el premio de la red a la que se salió
  function vuelve(g) {
    const s = limpio(g), id = s.salio;
    if (!id) return error('sin_visita');
    return Object.freeze({ ok: true, id, minutos: MINUTOS, guardado: { cobradas: { ...s.cobradas, [id]: true }, salio: '' } });
  }
  return { MINUTOS, LISTA, pendientes, visibles, sale, vuelve };
})());
if (typeof module !== 'undefined') module.exports = PP_REDES;
