// Fans Of · INCLINACIÓN (ADR 320): cuánto inclinas el móvil, para que un juego mueva algo con ello (Pop: las cositas que flotan por el fondo).
// Core guarda en el aparato si está encendido (viene encendido, salvo que el móvil pida «reducir movimiento») y avisa al cambiarlo con
// fire('inclinacion', encendido). El sensor solo se escucha mientras un juego pide INCLINACION.valor() (en cada fotograma): si deja de
// pedirlo un rato, se suelta solo, así no gasta batería fuera de donde se usa. Las cuentas son de inclinacion-reglas.js.
// La fila de Opciones: INCLINACION.fila(). En el iPhone el permiso se pide en el primer toque mientras se usa, o al encenderla;
// si lo niega, se apaga.
'use strict';
const INCLINACION = (() => {
  const CLAVE = 'fansof-inclinacion', SUELTA_MS = 1500, R = INCLINACION_REGLAS;
  const CERO = Object.freeze({ x: 0, y: 0 });
  const t = x => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(x) : x);
  const ahora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const pideMenos = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // el iPhone solo manda el sensor tras dar permiso dentro de un toque; Chrome también tiene requestPermission, pero da el sensor sin pedirlo
  const pidePermiso = () => typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
  function leer() {
    let v = null;
    try { v = localStorage.getItem(CLAVE); } catch (e) { v = null; /* sin almacenamiento: lo de serie */ }
    return v === 'si' ? true : v === 'no' ? false : !pideMenos();
  }
  let on = leer(), escucha = false, preguntado = false, est = R.INICIO, pedido = -Infinity;
  const giro = () => { const o = typeof screen !== 'undefined' && screen.orientation; return o && typeof o.angle === 'number' ? o.angle : 0; };
  function suelta() {
    if (escucha) window.removeEventListener('deviceorientation', lee);
    escucha = false; est = R.INICIO;
  }
  function lee(ev) {
    if (ahora() - pedido > SUELTA_MS) { suelta(); return; }   // nadie lo pide ya
    est = R.paso(est, R.angulos(ev.beta, ev.gamma, giro()));
  }
  function escucha_() {
    if (escucha || typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return;
    window.addEventListener('deviceorientation', lee); escucha = true;
    if (pidePermiso() && !preguntado && typeof document !== 'undefined') { preguntado = true; document.addEventListener('pointerdown', permiso, { once: true }); }   // el primer toque pide el permiso
  }
  /** Lo que pide el juego en cada fotograma: { x, y } de -1 a 1 (x: bajas el lado derecho; y: bajas la parte de arriba). Apagado o sin sensor, 0. */
  function valor() {
    if (!on) return CERO;
    pedido = ahora(); escucha_();
    return est.listo ? { x: est.x, y: est.y } : CERO;
  }
  // pide el permiso (dentro de un toque): solo un «denied» de verdad lo apaga, que el interruptor no diga ENCENDIDO sin sensor
  function permiso() {
    if (!pidePermiso()) return;
    DeviceOrientationEvent.requestPermission().then(r => { if (r === 'denied') poner(false); },
      () => { /* sin toque del jugador no deja preguntar: se pregunta en el siguiente toque o al encenderlo en Opciones */ });
  }
  function poner(v) {
    if (!!v === on) return;
    on = !!v;
    try { localStorage.setItem(CLAVE, on ? 'si' : 'no'); } catch (e) { /* sin almacenamiento: vale para esta sesión */ }
    if (on) permiso(); else suelta();
    if (typeof fire === 'function') fire('inclinacion', on);
  }
  const fila = () => OPCIONES.interruptor(t('Mover el móvil'), t('Al inclinar el móvil, lo que flota por el fondo se mueve un poco.'), () => on, poner);
  return Object.freeze({ activo: () => on, poner, valor, fila });
})();
