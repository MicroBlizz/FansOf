// Fans Of · NÚCLEO · compatibilidad (ADR 308): rellena lo que falta en un navegador antiguo antes de cargar nada más. La app de Android usa el WebView
// del sistema, que en algunos móviles no se actualiza aunque Chrome sí: sin esto, Pop, Rouflage, Pets y Asalto fallan al usar Object.hasOwn (Chrome 93).
// Solo rellena lo que no existe, con el comportamiento del estándar; en un navegador al día no cambia nada. Devuelve la lista de lo rellenado.
'use strict';
(() => {
  function hasOwn(o, clave) {
    if (o === null || o === undefined) throw new TypeError('Object.hasOwn: no se puede convertir ' + o + ' en objeto');
    return Object.prototype.hasOwnProperty.call(Object(o), clave);
  }
  // global: el objeto global (window en la página) · devuelve los nombres de lo que se ha rellenado
  function compat(global) {
    const rellenado = [];
    if (typeof global.Object.hasOwn !== 'function') {
      Object.defineProperty(global.Object, 'hasOwn', { value: hasOwn, writable: true, configurable: true });
      rellenado.push('Object.hasOwn');
    }
    return rellenado;
  }
  if (typeof module !== 'undefined') module.exports = compat;
  else compat(window);
})();
