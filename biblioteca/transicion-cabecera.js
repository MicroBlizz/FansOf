// Fans Of · TRANSICION_CABECERA (tarea 517, paso 5): la cabecera de la web (el menú de arriba con su logo) se encoge al bajar y vuelve a su tamaño arriba del todo.
// Pone la clase `menu-chico` en <html> pasados LIMITE píxeles de scroll (el tamaño lo cambia biblioteca/transicion-cabecera.css)
// y mantiene --pn-menu-alto (lo que baja la barra del buscador pegada debajo) al día mientras el menú cambia de alto.
'use strict';
const TRANSICION_CABECERA = (() => {
  const LIMITE = 40, CLASE = 'menu-chico';
  let mira = null;
  const raiz = () => document.documentElement;
  const alScroll = () => raiz().classList.toggle(CLASE, scrollY > LIMITE);
  const alto = menu => raiz().style.setProperty('--pn-menu-alto', menu.offsetHeight + 'px');
  function encender() {
    addEventListener('scroll', alScroll, { passive: true }); alScroll();
    const menu = document.querySelector('nav.menu');
    if (menu && typeof ResizeObserver === 'function') { mira = new ResizeObserver(() => alto(menu)); mira.observe(menu); }
  }
  encender();
  return { CLASE, LIMITE };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_CABECERA;
