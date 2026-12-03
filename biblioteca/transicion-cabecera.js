// Fans Of · TRANSICION_CABECERA (tarea 517, paso 5): la cabecera de la web (el menú de arriba con su logo) se encoge al bajar y vuelve a su tamaño arriba del todo.
// Solo con el flag 'transicion-cabecera': pone la clase `menu-chico` en <html> pasados LIMITE píxeles de scroll (el tamaño lo cambia biblioteca/transicion-cabecera.css)
// y mantiene --pn-menu-alto (lo que baja la barra del buscador pegada debajo) al día mientras el menú cambia de alto.
'use strict';
const TRANSICION_CABECERA = (() => {
  const LIMITE = 40, CLASE = 'menu-chico';
  let activo = false, mira = null;
  const raiz = () => document.documentElement;
  const alScroll = () => raiz().classList.toggle(CLASE, scrollY > LIMITE);
  const alto = menu => raiz().style.setProperty('--pn-menu-alto', menu.offsetHeight + 'px');
  function encender() {
    addEventListener('scroll', alScroll, { passive: true }); alScroll();
    const menu = document.querySelector('nav.menu');
    if (menu && typeof ResizeObserver === 'function') { mira = new ResizeObserver(() => alto(menu)); mira.observe(menu); }
  }
  function apagar() {
    removeEventListener('scroll', alScroll); raiz().classList.remove(CLASE);
    if (mira) { mira.disconnect(); mira = null; }
  }
  function aplicar() {
    const abierto = !!NUCLEO.flag('transicion-cabecera', 'La cabecera se encoge al bajar (tarea 517)', false);
    if (abierto === activo) return;
    activo = abierto; if (abierto) encender(); else apagar();
  }
  aplicar();
  NUCLEO.alCambiarFlags(aplicar);
  return { aplicar, CLASE, LIMITE };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_CABECERA;
