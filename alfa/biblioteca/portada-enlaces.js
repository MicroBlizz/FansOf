// Fans Of · LA PORTADA · los enlaces de cuando los juegos vivían en la portada (tarea 925): /#juego-pop, /#catalogo, /#archivo… Los llevan las apps ya instaladas, lo compartido y el
// anuncio de core, así que esta tabla se queda. Va lo primero de la página, para mandar a /juegos/ o /archivo/ sin que se vea la portada.
'use strict';
const PORTADA_ENLACES = (() => {
  const A_JUEGOS = /^#(juego-.+|g-.+|biblioteca|catalogo|destacado|mas-pedidos|favoritos|prototipos|lista-favoritos|lista-prototipos|novedades)$/;
  const A_ARCHIVO = /^#(archivo|lista-archivo)$/;
  // a dónde va un ancla de la portada, o '' si es suya
  function destino(hash) {
    const h = String(hash || '');
    if (A_ARCHIVO.test(h)) return 'archivo/';
    if (!A_JUEGOS.test(h)) return '';
    const ancla = h.replace(/^#g-/, '#juego-');
    return 'juegos/' + (/^#(juego-.|novedades$)/.test(ancla) ? ancla : '');
  }
  return Object.freeze({ destino });
})();
if (typeof module !== 'undefined') module.exports = PORTADA_ENLACES;
else {
  // con los parámetros que traía (?de= dice de dónde viene la visita; ?idioma=, el idioma)
  const manda = () => { const a = PORTADA_ENLACES.destino(location.hash); if (a) location.replace(a.replace('/', '/' + (location.search || ''))); };
  manda(); addEventListener('hashchange', manda);
}
