// Fans of Pop · PRUEBA DE RENDIMIENTO, los adornos de la ventana de victoria que se pueden quitar (tarea 458 del tablero): como el medidor
// por partes (js/comun/dibujo/medidor-partes.js) quita partes del lienzo, esto quita partes del HTML de la victoria con una hoja de estilo propia, para
// medir en el móvil cuál congela la pantalla al abrirse. Solo lo usa js/dev/banco-juego.js mientras mide; al acabar cada paso se quita todo.
// `css` (qué reglas lleva una lista de adornos quitados) no toca el DOM; `quita` y `limpia`, sí.
'use strict';
const PP_BANCO_ADORNOS = (() => {
  const G = '.pp-tarjeta.pp-gana';
  // cada adorno y la regla que lo quita: rayos que giran, sombras difuminadas (filter), sombras de texto, confeti, marco del mundo y animaciones
  const REGLAS = Object.freeze({
    rayos: '.pp-vic-rayos { display: none !important; }',
    sombras: `${G} *, .pp-vic-fiesta * { filter: none !important; }`,
    texto: `${G} *, .pp-fiesta-toques * { text-shadow: none !important; }`,
    confeti: '.pp-vic-fiesta { display: none !important; }',
    marco: '.pp-vic-marco-img, .pp-vic-adorno { display: none !important; }',
    animaciones: `${G}, ${G} *, .pp-vic-fiesta *, .pp-fiesta-toques * { animation: none !important; }`,
    // las mismas sombras y animaciones, pieza a pieza (tarea 458, 1-12-2026): en el móvil pesan «sombras» y «animaciones», y en la nube
    // no se reproduce (allí el lienzo es por CPU y pesa el confeti); así se ve en el móvil qué pieza es
    'sombra-estrellas': '.pp-vic .pp-est, .pp-vic .pp-est img { filter: none !important; }',
    'sombra-brillos': '.pp-vic-brillos i, .pp-vic-slime i { filter: none !important; }',
    'mueve-titulo': `${G} .pp-vic h2, ${G} .pp-vic h2::after { animation: none !important; }`,
    'mueve-estrellas': '.pp-vic .pp-est, .pp-vic .pp-est img { animation: none !important; }',
    'mueve-brillos': '.pp-vic-brillos i { animation: none !important; }',
    'mueve-panel': `${G} .pp-vic-panel, ${G} .pp-vic-panel *, ${G} .pp-vic-datos, ${G} .pp-vic-datos * { animation: none !important; }`,
    'mueve-tarjeta': `${G} { animation: none !important; }`,
  });
  const PARTES = Object.freeze(Object.keys(REGLAS));
  const quitados = new Set();
  let hoja = null;
  // las reglas de una lista de adornos quitados, en el orden de PARTES (los que no existen no cuentan)
  const css = lista => PARTES.filter(p => lista.includes(p)).map(p => REGLAS[p]).join('\n');
  function pinta() {
    if (!hoja) { hoja = document.createElement('style'); hoja.id = 'pp-banco-adornos'; document.head.append(hoja); }
    hoja.textContent = css([...quitados]);
  }
  // quita (o vuelve a poner) un adorno; false si no es un adorno de aquí
  function quita(parte, si) {
    if (!PARTES.includes(parte)) return false;
    if (si) quitados.add(parte); else quitados.delete(parte);
    pinta();
    return true;
  }
  function limpia() { quitados.clear(); if (hoja) hoja.textContent = ''; }
  return Object.freeze({ PARTES, css, quita, limpia });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_ADORNOS;
