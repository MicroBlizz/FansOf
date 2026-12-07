// Fans Of · NÚCLEO · compatibilidad (ADR 308 y 347): rellena lo que falta en un navegador antiguo antes de cargar nada más. La app de Android usa el
// WebView del sistema, que en algunos móviles no se actualiza aunque Chrome sí: sin esto, Pop, Rouflage, Pets y Asalto fallan al usar Object.hasOwn
// (Chrome 93) y casi todos los juegos se pintan rotos al usar roundRect del lienzo (Chrome 99).
// Solo rellena lo que no existe, con el comportamiento del estándar; en un navegador al día no cambia nada. Devuelve la lista de lo rellenado.
'use strict';
(() => {
  function hasOwn(o, clave) {
    if (o === null || o === undefined) throw new TypeError('Object.hasOwn: no se puede convertir ' + o + ' en objeto');
    return Object.prototype.hasOwnProperty.call(Object(o), clave);
  }

  // roundRect como dice el estándar del lienzo (WHATWG, «roundRect»): radios de 1 a 4 esquinas, número o {x, y}, ancho o alto negativos voltean
  // las esquinas y los radios que no caben se encogen a la vez. Dibuja con ellipse (Chrome 31), así que vale para el lienzo y para Path2D.
  // Este archivo se lee en navegadores viejos: nada de sintaxis moderna (?? ni ?.), o no cargaría entero.
  const finito = n => typeof n === 'number' && Number.isFinite(n);
  function radio(r) {   // un radio: {x, y} o null si no es finito (entonces no se dibuja nada) · un negativo es un fallo del que llama
    const p = (typeof r === 'object' && r !== null) ? { x: r.x === undefined ? 0 : +r.x, y: r.y === undefined ? 0 : +r.y } : { x: +r, y: +r };
    if (!finito(p.x) || !finito(p.y)) return null;
    if (p.x < 0 || p.y < 0) throw new RangeError('roundRect: un radio no puede ser negativo');
    return p;
  }
  function lista(radios) {
    const iterable = typeof radios === 'object' && radios !== null && typeof radios[Symbol.iterator] === 'function';
    const l = iterable ? Array.from(radios) : [radios];
    if (l.length < 1 || l.length > 4) throw new RangeError('roundRect: hacen falta de 1 a 4 radios y hay ' + l.length);
    return l;
  }
  // [arriba-izq, arriba-der, abajo-der, abajo-izq] según cuántos radios vengan, como el border-radius de CSS
  function esquinas(r) {
    if (r.length === 4) return r;
    if (r.length === 3) return [r[0], r[1], r[2], r[1]];
    if (r.length === 2) return [r[0], r[1], r[0], r[1]];
    return [r[0], r[0], r[0], r[0]];
  }
  function encoge(e, w, h) {
    const [ai, ad, bd, bi] = e;
    const cabe = (lado, suma) => (suma > 0 ? lado / suma : 1);   // un lado sin curvas siempre cabe (evita 0/0)
    const k = Math.min(cabe(w, ai.x + ad.x), cabe(h, ad.y + bd.y), cabe(w, bd.x + bi.x), cabe(h, ai.y + bi.y));
    return k >= 1 ? e : e.map(p => ({ x: p.x * k, y: p.y * k }));
  }
  function roundRect(x, y, w, h, radios = 0) {
    const normales = lista(radios).map(radio);   // primero los errores, como el estándar
    if (![x, y, w, h].every(finito) || normales.includes(null)) return;
    let [ai, ad, bd, bi] = esquinas(normales);
    if (w < 0) { x += w; w = -w; [ai, ad, bd, bi] = [ad, ai, bi, bd]; }
    if (h < 0) { y += h; h = -h; [ai, ad, bd, bi] = [bi, bd, ad, ai]; }
    [ai, ad, bd, bi] = encoge([ai, ad, bd, bi], w, h);
    const m = Math.PI / 2;
    this.moveTo(x + ai.x, y);
    this.lineTo(x + w - ad.x, y);
    this.ellipse(x + w - ad.x, y + ad.y, ad.x, ad.y, 0, -m, 0);
    this.lineTo(x + w, y + h - bd.y);
    this.ellipse(x + w - bd.x, y + h - bd.y, bd.x, bd.y, 0, 0, m);
    this.lineTo(x + bi.x, y + h);
    this.ellipse(x + bi.x, y + h - bi.y, bi.x, bi.y, 0, m, 2 * m);
    this.lineTo(x, y + ai.y);
    this.ellipse(x + ai.x, y + ai.y, ai.x, ai.y, 0, 2 * m, 3 * m);
    this.closePath();
    this.moveTo(x, y);
  }

  function pon(objeto, nombre, valor) { Object.defineProperty(objeto, nombre, { value: valor, writable: true, configurable: true }); }
  // global: el objeto global (window en la página) · devuelve los nombres de lo que se ha rellenado
  function compat(global) {
    const rellenado = [];
    if (typeof global.Object.hasOwn !== 'function') { pon(global.Object, 'hasOwn', hasOwn); rellenado.push('Object.hasOwn'); }
    for (const clase of ['CanvasRenderingContext2D', 'OffscreenCanvasRenderingContext2D', 'Path2D']) {
      const proto = global[clase] && global[clase].prototype;
      if (proto && typeof proto.roundRect !== 'function') { pon(proto, 'roundRect', roundRect); rellenado.push(clase + '.roundRect'); }
    }
    return rellenado;
  }
  if (typeof module !== 'undefined') module.exports = compat;
  else compat(window);
})();
