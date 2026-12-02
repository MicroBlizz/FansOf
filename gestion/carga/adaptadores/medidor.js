// Fans Of · /gestion · MEDIR LA CARGA · el medidor (adaptador; tarea 499 del tablero): abre cada página en una pestaña suya, de verdad (no en un
// marco: con su splash, su modo sin conexión y su hilo para ella sola), y desde aquí lee lo que el navegador apunta de esa pestaña: la navegación,
// cada petición (con su estado, si viene de caché y cuánto tardó), el primer pintado, cuándo se pudo usar (cargada, sin la splash de core y con
// el cuerpo visible), sus fotogramas y sus bloqueos largos. Lo único que pone dentro es mirar cada 50 ms si ya está lista y contar sus fotogramas.
// Tras estar lista mira 5 s más por si va a trompicones, pasa a la siguiente en la misma pestaña y al final la cierra (la música se va con ella).
// Esta pestaña queda detrás y el navegador frena sus relojes: el documento nuevo se espera con el latido de un worker (latido.js), que no se frena,
// para enganchar la pestaña antes de que pase de las 250 peticiones que el navegador guarda de serie. Lo recogido lo resume CARGA_MEDIDA.resumen
// (dominio/medida.js). Guía: docs/guia/herramientas/medir-carga.md.
'use strict';
CARGA_MEDIDA.medidor = (() => {
  const ESPERA_MAX_MS = 60000;   // una página que no está lista en 60 s se da por agotada
  const DESPUES_MS = 5000;       // lo que se mira tras estar lista
  const BUFER = 3000;            // peticiones que se guardan (de serie, 250; Nova pide más de 400)
  const MIRA_MS = 50;            // cada cuánto se pregunta si ya está lista
  const LATIDO_RAPIDO = 4, LATIDO_LENTO = 500;   // ms: buscando el documento nuevo; vigilando que no cierren la pestaña

  // ¿cómo va? 'parada' si la splash avisa de un fallo; 'lista' si está cargada, sin splash (o yéndose) y con el cuerpo visible
  // (la portada se tapa mientras traduce); si no, 'cargando'
  function estado(v) {
    const d = v.document, s = d.getElementById('fog-splash');
    if (s && s.classList.contains('fog-parada')) return 'parada';
    if (d.readyState !== 'complete' || (s && !s.classList.contains('fog-fuera'))) return 'cargando';
    return d.body && v.getComputedStyle(d.body).visibility !== 'hidden' ? 'lista' : 'cargando';
  }

  const copia = r => ({ name: r.name, initiatorType: r.initiatorType, duration: r.duration, responseEnd: r.responseEnd,
    transferSize: r.transferSize, decodedBodySize: r.decodedBodySize, responseStatus: r.responseStatus });

  // Los bloqueos largos de la pestaña con el script que más pesó en cada uno (solo Chrome: long-animation-frame)
  function observaLargos(v, largos) {
    const P = v.PerformanceObserver;
    if (!P || !(P.supportedEntryTypes || []).includes('long-animation-frame')) return;
    new P(l => {
      for (const e of l.getEntries()) {
        const s = [...(e.scripts || [])].sort((a, b) => b.duration - a.duration)[0];
        largos.push({ t: e.startTime, ms: e.duration, script: s ? s.sourceURL : '' });
      }
    }).observe({ type: 'long-animation-frame', buffered: true });
  }

  function lee(v) {
    const p = v.performance, nav = p.getEntriesByType('navigation')[0] || {}, pint = p.getEntriesByName('first-contentful-paint')[0];
    return { nav: { responseStart: nav.responseStart, loadEventEnd: nav.loadEventEnd }, pintado: pint ? pint.startTime : null,
      recursos: p.getEntriesByType('resource').map(copia) };
  }

  // Lo que se ve de la pestaña: 'cerrada', 'fuera' (se fue a otro origen y no deja leerla) o su documento
  function documento(w) {
    if (w.closed) return 'cerrada';
    try { return w.document; } catch (e) { return 'fuera'; }   // SecurityError: otro origen
  }

  // Espera, al latido del worker, al documento nuevo de la pestaña (distinto de viejo y no el about:blank del principio). Devuelve el documento,
  // 'cerrada', 'fuera' o null si no llega en 60 s.
  function esperaDocumento(w, viejo, latido) {
    return new Promise(res => {
      const t0 = performance.now();
      latido.onmessage = () => {
        const d = documento(w);
        const nuevo = typeof d === 'string' || (d !== viejo && w.location.href !== 'about:blank');
        if (!nuevo && performance.now() - t0 < ESPERA_MAX_MS) return;
        latido.postMessage(0); latido.onmessage = null;
        res(nuevo ? d : null);
      };
      latido.postMessage(LATIDO_RAPIDO);
    });
  }

  // Mide la pestaña ya enganchada. Todo lo de dentro corre con sus relojes; el latido lento solo vigila que no la cierren a medias.
  function enPestana(v, base, latido) {
    return new Promise(res => {
      const doc = v.document;
      const m = { saltos: [], largos: [], lista: null, parada: false, agotado: false, lleno: false, ult: 0, hecho: false };
      v.performance.setResourceTimingBufferSize(BUFER);
      v.performance.addEventListener('resourcetimingbufferfull', () => { m.lleno = true; });
      observaLargos(v, m.largos);
      const cuadro = t => { if (m.hecho) return; if (m.ult) m.saltos.push({ t, ms: t - m.ult }); m.ult = t; v.requestAnimationFrame(cuadro); };
      const fin = extra => {
        if (m.hecho) return;
        m.hecho = true; latido.postMessage(0); latido.onmessage = null;
        res({ ...base, ...extra, lista: m.lista, parada: m.parada, agotado: m.agotado, buferLleno: m.lleno, saltos: m.saltos, largos: m.largos });
      };
      const termina = () => { v.clearInterval(reloj); v.clearTimeout(tope); fin(lee(v)); };
      const mira = () => {
        if (m.lista != null) return;
        const e = estado(v);
        if (e === 'parada') { m.parada = true; termina(); } else if (e === 'lista') { m.lista = v.performance.now(); v.setTimeout(termina, DESPUES_MS); }
      };
      const reloj = v.setInterval(mira, MIRA_MS);
      const tope = v.setTimeout(() => { m.agotado = true; termina(); }, ESPERA_MAX_MS);
      latido.onmessage = () => { if (documento(v) !== doc) fin({ cerrada: true, nav: {}, recursos: [] }); };
      latido.postMessage(LATIDO_LENTO);
      v.requestAnimationFrame(cuadro);
    });
  }

  // Mide una página en la pestaña w (la lleva a su dirección)
  async function mide(w, { nombre, url }, latido) {
    const base = { nombre, url, origen: location.origin };
    const viejo = documento(w);
    w.location.replace(url);
    const d = await esperaDocumento(w, viejo, latido);
    if (d === null) return { ...base, agotado: true };
    if (typeof d === 'string') return { ...base, [d]: true };
    return enPestana(w, base, latido);
  }

  // Abre la pestaña de medir. Tiene que ser en el toque del botón (si no, el navegador la bloquea): null si no deja.
  const abre = () => window.open('about:blank', 'fansof-medir-carga');

  // Mide una lista de páginas, una tras otra, en la pestaña w, y la cierra al acabar (o al cerrarla quien mide). Devuelve lo recogido de cada una.
  async function serie(w, paginas) {
    const latido = new Worker('adaptadores/latido.js');
    const datos = [];
    for (const p of paginas) {
      const d = await mide(w, p, latido);
      datos.push(d);
      if (d.cerrada || d.fuera) break;
    }
    latido.terminate();
    if (!w.closed) w.close();
    return datos;
  }

  return Object.freeze({ estado, abre, serie });
})();
