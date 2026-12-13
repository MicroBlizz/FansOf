// Fans Of · core · RED_TOPE: el tiempo máximo (15 s) de toda llamada al servidor. Sin tope, una petición que se queda sin respuesta (pasar de wifi a
// datos) espera para siempre y deja colgado lo que la espera. ADR 418. Usa AbortController + setTimeout y no el tope nativo de AbortSignal (Pop llega a Chrome 93, ADR 349).
//   RED_TOPE.MS                       el tope por defecto: 15000
//   RED_TOPE.MS_LARGO                 el tope largo: 60000, para lo que no se puede cortar a los 15 s sin perderlo (renovar el token, subir y bajar la partida)
//   RED_TOPE.pide(url, op, ms)        como fetch(url, op): promesa de la Response; el tope cubre hasta tener la cabecera de la respuesta
//     ms = 0 o null: SIN tope (sin temporizador), para lo que no se puede repetir ni cortar (pagos); un ms sin dar sigue siendo 15 s
//   RED_TOPE.pideTexto(url, op, ms)   promesa de { r, cuerpo }: el tope cubre también la lectura del cuerpo (r.text()), que es donde se cuelga pedir()
// Al cumplirse el tope lanza un Error con name 'TimeoutError' y message 'tiempo_agotado', SIN .estado: quien llama lo trata como un fallo de red.
// Con op.keepalive (el guardado al cerrar la página) va sin tope, fetch tal cual. Si el que llama manda op.signal, aborta con él o con el tope, lo que pase antes.
// No reintenta nada: cada juego decide qué se puede repetir.
'use strict';
const RED_TOPE = (() => {
  const MS = 15000, MS_LARGO = 60000;
  const agotado = () => { const e = new Error('tiempo_agotado'); e.name = 'TimeoutError'; return e; };
  // corre fetch(url, op) y luego lee(r), con tope sobre todo ello; limpia el temporizador y el oyente del signal del que llama al acabar
  function conTope(url, op, ms, lee) {
    const ctl = new AbortController(), fuera = op.signal;
    return new Promise((resuelve, rechaza) => {
      const alAbortar = () => ctl.abort();
      const limpia = () => { if (t !== null) clearTimeout(t); if (fuera) fuera.removeEventListener('abort', alAbortar); };
      const t = ms ? setTimeout(() => { limpia(); ctl.abort(); rechaza(agotado()); }, ms) : null;   // ms 0/null: sin tope
      if (fuera) { if (fuera.aborted) ctl.abort(); else fuera.addEventListener('abort', alAbortar, { once: true }); }
      fetch(url, Object.assign({}, op, { signal: ctl.signal })).then(lee).then(v => { limpia(); resuelve(v); }, e => { limpia(); rechaza(e); });
    });
  }
  const pide = (url, opciones = {}, ms = MS) => (opciones.keepalive ? fetch(url, opciones) : conTope(url, opciones, ms, r => r));
  const textoDe = async r => ({ r, cuerpo: await r.text() });
  const pideTexto = (url, opciones = {}, ms = MS) => (opciones.keepalive ? fetch(url, opciones).then(textoDe) : conTope(url, opciones, ms, textoDe));
  return Object.freeze({ MS, MS_LARGO, pide, pideTexto });
})();
if (typeof module !== 'undefined') module.exports = RED_TOPE;
