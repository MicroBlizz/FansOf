// Fans Of · /gestion, CIUDAD (aplicación): lo que se le dice al dibujo, que vive en su propia página (ciudad/index.html) dentro de un marco. Guarda el último
// mensaje hasta que el dibujo avisa de que está listo y solo hace caso a ese marco y a este origen. Mensajes: docs/gestion/ciudad-formato.md
// CIUDAD.marco({ origen, ventana() → la ventana del marco o null }) → { atiende(ev), datos(ciudad), fallo(texto), olvida() }
'use strict';
(() => {
  CIUDAD.marco = ({ origen, ventana }) => {
    let listo = false, ultimo = null;
    const manda = () => {
      const v = ventana();
      if (listo && ultimo && v) v.postMessage(ultimo, origen);
    };
    const pon = mensaje => { ultimo = mensaje; manda(); };
    return {
      atiende(ev) {
        if (ev.origin !== origen || !ev.source || ev.source !== ventana() || !ev.data || ev.data.ciudad !== 'lista') return;
        listo = true;
        manda();
      },
      datos: datos => pon({ ciudad: 'datos', datos }),
      fallo: texto => pon({ ciudad: 'fallo', texto }),
      // al salir de la sesión: nada de lo leído queda guardado
      olvida() { listo = false; ultimo = null; },
    };
  };

  /** La promesa, o un error si tarda más de `ms`: una petición colgada pararía el refresco para siempre. reloj: { espera(ms, fn), cancela(id) } */
  CIUDAD.conTope = (promesa, ms, reloj) => {
    let id = null;
    const tope = new Promise((_, no) => { id = reloj.espera(ms, () => no(new Error('el servidor no contesta'))); });
    return Promise.race([promesa, tope]).finally(() => reloj.cancela(id));
  };
})();
