// Fans Of · TRANSICION_FICHA (tarea 517): la tarjeta de un juego crece hasta ser su ficha, y la ficha vuelve a encogerse hasta su tarjeta.
// Usa la API del navegador `document.startViewTransition`: el origen y el destino comparten un nombre y el navegador anima el paso.
// Solo actúa con el flag 'transicion-ficha' abierto, si el navegador la tiene y si la persona no pidió menos movimiento; si no, entre() devuelve false y la ficha se abre y cierra como siempre.
'use strict';
const TRANSICION_FICHA = (() => {
  const NOMBRE = 'ficha-juego';
  const activa = () => typeof document !== 'undefined' && typeof document.startViewTransition === 'function'
    && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
    && NUCLEO.flag('transicion-ficha', 'La tarjeta de un juego crece hasta ser su ficha (tarea 517)', false);
  let enCurso = false;   // una sola a la vez: un doble toque no pisa los nombres de la anterior
  const sePuedeVer = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  // entre(desde, hasta, cambio): `cambio` hace el paso de verdad (enseña la ficha o la esconde). Devuelve true si la animación se encarga; false si hay que hacerlo a mano.
  function entre(desde, hasta, cambio) {
    if (enCurso || !desde || !hasta || !activa() || !sePuedeVer(desde)) return false;   // tarjeta escondida o fuera de la pantalla: la ficha sale como siempre
    enCurso = true;
    desde.style.viewTransitionName = NOMBRE;
    const limpia = () => { enCurso = false; desde.style.viewTransitionName = ''; hasta.style.viewTransitionName = ''; };
    const vt = document.startViewTransition(() => { desde.style.viewTransitionName = ''; cambio(); hasta.style.viewTransitionName = NOMBRE; });
    vt.finished.then(limpia, limpia);
    return true;
  }
  return { entre };
})();
if (typeof module !== 'undefined') module.exports = TRANSICION_FICHA;
