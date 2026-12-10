// Fans of Pop · VISTA PREVIA DEL SATELITÍN (adaptador; tarea 152, nodo B3c): con el Satelitín en el equipo de Pesadilla, dejar el dedo sobre una
// burbuja sin levantarlo enseña qué casillas cambiarían; al soltar tras verlo no se gasta toque. Un toque corto va como siempre, pero se da al
// SOLTAR (sin Satelitín el toque se da al pulsar, como antes: este archivo no entra). Si el dedo se va de la burbuja antes de verlo, no hay toque.
// Los dedos llegan desde js/principal.js; lo que se ve lo pinta js/comun/mundos/pesadilla-pinta.js. Los tableros de Pesadilla son de 6x6 como mucho:
// no tienen zoom (js/comun/zoom/zoom-tablero.js), y con él activo este archivo no actúa.
'use strict';
const PP_VISTA = (() => {
  const ESPERA = 350, MARGEN = 14;   // ms hasta que se ve; píxeles del lienzo que puede moverse el dedo sin que cuente como arrastre
  const est = { id: null, T: null, i: -1, x: 0, y: 0, ver: false, fuera: false, reloj: 0 };
  const libre = () => { clearTimeout(est.reloj); Object.assign(est, { id: null, T: null, i: -1, ver: false, fuera: false, reloj: 0 }); };
  // ¿ahora un toque en la burbuja va por la vista previa? Solo en un nivel de Pesadilla con Satelitín y sin otra ayuda eligiendo burbuja
  function aplica(T) {
    if (!T || !T.habP || !PP_PES_APP.quien(T, 'pVista') || !ppHabLibre(T) || PP_PANT.actual !== 'sala') return false;
    return !T.habModo && !PP_AYUDA.modo && !PP_ZOOM.activo(T.n);
  }
  const celdaEn = (T, x, y) => { const i = ppCeldaEn(ppGeom(T.n), x, y); return i >= 0 && T.mask[i] ? i : -1; };
  function muestra() {
    if (est.id === null || !PP_P || PP_P.T !== est.T) { libre(); return; }   // otro tablero: no hay nada que soltar
    if (!aplica(est.T)) return;   // (cortinilla, ayuda eligiendo...) no se enseña nada; el dedo sigue siendo nuestro y al soltar se resuelve (arriba)
    est.ver = true; play('ppPista'); ppFxHabilidad(PP_PES_APP.quien(est.T, 'pVista'));
  }
  // pulsar: true si el Satelitín se queda con el dedo (entonces el toque, si lo hay, se da al soltar)
  function abajo(id, x, y) {
    const T = PP_P && PP_P.T;
    if (est.id !== null || !aplica(T)) return false;
    const i = celdaEn(T, x, y); if (i < 0) return false;
    Object.assign(est, { id, T, i, x, y, ver: false, fuera: false }); est.reloj = setTimeout(muestra, ESPERA);
    return true;
  }
  // mover: viendo, la vista sigue al dedo; sin ver, alejarse de la burbuja lo deja en arrastre (ya no habrá toque)
  function mueve(id, x, y) {
    if (id !== est.id) return false;
    if (est.ver) { const i = celdaEn(est.T, x, y); if (i >= 0) est.i = i; return true; }
    if (Math.hypot(x - est.x, y - est.y) > MARGEN) est.fuera = true;
    return true;
  }
  // soltar: tras ver, nada; sin ver y sin arrastre, el toque de siempre (ppToque mira si ahora vale; si el tablero ya no es el mismo, nada)
  function arriba(id) {
    if (id !== est.id) return false;
    const { T, i, ver, fuera } = est; libre();
    if (!ver && !fuera && PP_P && PP_P.T === T) ppToque(i);
    return true;
  }
  // las casillas que enseña ahora (con cómo cambiarían), o [] si no hay vista
  const celdas = T => (est.ver && est.T === T ? PP_PES.vista(T.n, T.mask, T.up, est.i, (n, m, i) => ppAfectaLO(T.reg, n, m, i)) : []);
  return Object.freeze({ abajo, mueve, arriba, cancela: libre, celdas });
})();
