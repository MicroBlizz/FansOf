// Fans Of · MEDIR LA CARGA · las reglas (tarea 499 del tablero, ADR 271): qué página del plan toca aquí, cómo avanza el plan hasta volver al
// medidor, qué queda si la pestaña se va a otra página y cuándo está lista una página. Funciones PURAS (sin página, reloj ni almacenamiento);
// las usa sistema/medir-carga.js y las prueba tests/core/medir-carga.test.mjs. Solo se carga con la marca del medidor (nucleo.js).
'use strict';
const MEDIR_CARGA_REGLAS = (() => {
  const CLAVE = 'fansof-medir-carga';          // el plan mientras se mide (lo que mira nucleo.js)
  const CLAVE_FIN = 'fansof-medir-carga-fin';  // lo apuntado, para el medidor
  const limpia = ruta => String(ruta).replace(/index\.html$/, '').replace(/\/?$/, '/');   // «/x», «/x/» y «/x/index.html» son la misma página

  // La página del plan que toca aquí (null si no hay plan o esta no es la que tocaba). plan: { paginas: [{ nombre, url }], i, datos, vuelta }
  function toca(plan, pathname, base) {
    if (!plan || !Array.isArray(plan.paginas) || !(plan.i >= 0) || plan.i >= plan.paginas.length) return null;
    const p = plan.paginas[plan.i];
    return limpia(new URL(p.url, base).pathname) === limpia(pathname) ? p : null;
  }

  // Tras medir una página: el plan con su dato y adónde ir. Con la última, el plan acaba (fin) y se vuelve al medidor.
  function avanza(plan, dato) {
    const i = plan.i + 1, datos = [...(plan.datos || []), dato];
    if (i < plan.paginas.length) return { plan: { ...plan, i, datos }, fin: null, destino: plan.paginas[i].url };
    return { plan: null, fin: { datos }, destino: plan.vuelta };
  }

  // Si la pestaña se fue a otra página a medias: lo apuntado hasta ahí, con dónde se cortó
  const corta = (plan, pathname) => ({ datos: (plan && plan.datos) || [], cortada: pathname });

  // ¿cómo va? 'parada' si la splash avisa de un fallo; 'lista' si está cargada, sin splash (o yéndose) y con el cuerpo visible
  // (la portada se tapa mientras traduce); si no, 'cargando'. splash: { esta, fuera, parada } del elemento #fog-splash.
  function estado({ completa, splash, visible }) {
    if (splash.parada) return 'parada';
    if (!completa || (splash.esta && !splash.fuera)) return 'cargando';
    return visible ? 'lista' : 'cargando';
  }

  return Object.freeze({ CLAVE, CLAVE_FIN, toca, avanza, corta, estado });
})();
