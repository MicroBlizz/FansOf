// Fans of Pop · LA HISTORIA DE LA TORRE DEL CEO (dominio puro; tarea 514): qué capítulo de Lola toca en cada mundo y cuándo sale el final
// al vencer al CEO. Sin DOM, sin SAVE y sin reloj: lo enseña js/comun/mundos/historia-juego.js. Los textos, en js/comun/mundos/historia-datos.js.
'use strict';
const PP_HISTORIA = Object.freeze((() => {
  const entero = n => Number.isInteger(n) && n >= 0;
  // el capítulo del mundo m (0 = el primero) o '' si ese mundo aún no tiene historia
  const capitulo = (m, textos) => (entero(m) && textos && textos.capitulos[m]) || '';
  // el final sale una sola vez, al vencer al jefe del último mundo (el CEO) en el camino normal, no en difícil ni en pesadilla
  const finalToca = (m, total, dif, visto) => entero(m) && m === total - 1 && !dif && !visto;
  // los pisos de la Torre: de arriba abajo, con su estado según el mundo en el que estás (`actual`)
  const pisos = (total, actual) => Object.freeze(Array.from({ length: total }, (_, k) => total - 1 - k).map(m =>
    Object.freeze({ m, n: m + 1, estado: m < actual ? 'hecho' : m === actual ? 'aqui' : 'cerrado' })));
  return { capitulo, finalToca, pisos };
})());
if (typeof module !== 'undefined') module.exports = PP_HISTORIA;
