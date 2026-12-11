// Fans of Pop · RANKING, reglas (dominio puro; tarea 809, nodo N6, ADR 402): las estrellas de cada dificultad desde los récords por nivel (SAVE.mejor), el global con
// pesos (fácil x1 + difícil x2 + pesadilla x3, la misma cuenta que pop_ranking en servidor/307-pop-ranking-por-dificultad.sql), las marcas que se suben y el filtro
// de la pestaña «Estrellas» con la tabla que pide cada uno. Sin reloj, azar, SAVE, red ni dibujo: los récords entran como argumento.
'use strict';
const PP_RANKING_REGLAS = Object.freeze((() => {
  const PESOS = Object.freeze({ facil: 1, dificil: 2, pesadilla: 3 });
  const TOPE_DIFICULTAD = 12000;   // el tope de p_estrellas, p_solo_dificil y p_solo_pesadilla del servidor
  const TOPE_SUMADO = 24000;       // el de p_dificil (difícil y pesadilla sumados)
  // los filtros de la pestaña «Estrellas» con el flag: [clave, texto, tabla de pop_ranking, unidad]
  const FILTROS = Object.freeze([['todo', 'Todo', 'global', 'puntos'], ['facil', 'Fácil', 'estrellas', 'estrellas'],
    ['dificil', 'Difícil', 'solo_dificil', 'estrellas'], ['pesadilla', 'Pesadilla', 'solo_pesadilla', 'estrellas']].map(f => Object.freeze(f)));
  const num = n => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0);
  const objeto = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  // las estrellas de cada dificultad: la clave lleva 'd' delante en el difícil y 'p' en la pesadilla (ppPrefijo, js/comun/mundos/niveles.js)
  function estrellasPorDificultad(mejor) {
    const r = { facil: 0, dificil: 0, pesadilla: 0 }, m = objeto(mejor);
    for (const k of Object.keys(m)) r[k[0] === 'd' ? 'dificil' : k[0] === 'p' ? 'pesadilla' : 'facil'] += num(m[k]);
    return r;
  }
  const global = e => e.facil * PESOS.facil + e.dificil * PESOS.dificil + e.pesadilla * PESOS.pesadilla;
  // las cuatro marcas de siempre: la pesadilla va sumada con el difícil en «dificil»; acotadas al tope del servidor, que si no rechaza la marca entera
  function marcasDeHoy(mejor, duelos, memoria) {
    const e = estrellasPorDificultad(mejor);
    return { memoria: num(memoria), estrellas: Math.min(TOPE_DIFICULTAD, e.facil), dificil: Math.min(TOPE_SUMADO, e.dificil + e.pesadilla), duelos: num(duelos) };
  }
  // las seis con el avance por dificultad: a las de siempre, el difícil solo y la pesadilla sola (con el tope del servidor)
  function marcasConDificultad(mejor, duelos, memoria) {
    const e = estrellasPorDificultad(mejor);
    return { ...marcasDeHoy(mejor, duelos, memoria), soloDificil: Math.min(TOPE_DIFICULTAD, e.dificil), soloPesadilla: Math.min(TOPE_DIFICULTAD, e.pesadilla) };
  }
  // los parámetros de pop_marca: los 4 de siempre y, si la marca trae los dos nuevos, también ellos
  function paramsMarca(m) {
    const p = { p_memoria: m.memoria, p_estrellas: m.estrellas, p_dificil: m.dificil, p_duelos: m.duelos };
    if (m.soloDificil !== undefined) { p.p_solo_dificil = m.soloDificil; p.p_solo_pesadilla = m.soloPesadilla; }
    return p;
  }
  // lo que se guarda como «ya subido»: lleva todos los datos de la marca, así que la de 6 difiere de la de 4 y se vuelve a subir
  const claveSubida = m => JSON.stringify(m);
  const hayMarcas = m => !!(m.memoria || m.estrellas || m.dificil || m.duelos || m.soloDificil || m.soloPesadilla);
  const filtroDe = k => FILTROS.find(f => f[0] === k) || FILTROS[0];
  return { PESOS, TOPE_DIFICULTAD, FILTROS, estrellasPorDificultad, global, marcasDeHoy, marcasConDificultad, paramsMarca, claveSubida, hayMarcas, filtroDe };
})());
if (typeof module !== 'undefined') module.exports = PP_RANKING_REGLAS;
