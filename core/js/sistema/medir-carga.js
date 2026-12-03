// Fans Of · MEDIR LA CARGA, la pieza de dentro de la página (tarea 499 del tablero, ADR 271). Solo se carga en una pestaña que viene del
// medidor de /gestion/carga/: nucleo.js la pide la primera si ve su marca en sessionStorage, y si no, nadie la pide. Apunta la carga de esta
// página tal cual (la navegación, cada petición, el primer pintado, cuándo se pudo usar, los fotogramas y los bloqueos largos), mira 5 s más tras
// estar lista y lleva la pestaña a la página siguiente del plan o, al acabar, de vuelta al medidor con lo apuntado. Así todo pasa en la misma
// pestaña y en primer plano: un móvil congela las pestañas de fondo. Lo de dentro: mirar cada 50 ms si está lista y contar los fotogramas.
// Las reglas (qué página toca, cómo avanza el plan, cuándo está lista) están en sistema/medir-carga-reglas.js, que va justo antes.
// Guía: docs/guia/herramientas/medir-carga.md.
'use strict';
const MEDIR_CARGA = (() => {
  const { CLAVE, CLAVE_FIN, toca, avanza, corta, estado } = MEDIR_CARGA_REGLAS;
  const ESPERA_MAX_MS = 60000;   // una página que no está lista en 60 s se da por agotada
  const DESPUES_MS = 5000;       // lo que se mira tras estar lista
  const BUFER = 3000;            // peticiones que se guardan (de serie, 250; Nova pide más de 400)
  const MIRA_MS = 50;            // cada cuánto se pregunta si ya está lista

  // — lo de la página —
  const lee = clave => JSON.parse(sessionStorage.getItem(clave));
  const escribe = (clave, v) => sessionStorage.setItem(clave, JSON.stringify(v));
  function mira() {
    const s = document.getElementById('fog-splash');
    return estado({ completa: document.readyState === 'complete', splash: { esta: !!s, fuera: !!s && s.classList.contains('fog-fuera'), parada: !!s && s.classList.contains('fog-parada') },
      visible: !!document.body && getComputedStyle(document.body).visibility !== 'hidden' });
  }
  const copia = r => ({ name: r.name, initiatorType: r.initiatorType, duration: r.duration, responseEnd: r.responseEnd,
    transferSize: r.transferSize, decodedBodySize: r.decodedBodySize, responseStatus: r.responseStatus });
  function observaLargos(largos) {
    if (!(PerformanceObserver.supportedEntryTypes || []).includes('long-animation-frame')) return;   // solo Chrome
    new PerformanceObserver(l => {
      for (const e of l.getEntries()) {
        const s = [...(e.scripts || [])].sort((a, b) => b.duration - a.duration)[0];
        largos.push({ t: e.startTime, ms: e.duration, bloquea: e.blockingDuration, estilo: e.forcedStyleAndLayoutDuration || 0,   // bloquea: lo que de verdad no dejó responder
          script: s ? s.sourceURL : '', funcion: s ? s.sourceFunctionName : '', invocador: s ? s.invoker : '' });
      }
    }).observe({ type: 'long-animation-frame', buffered: true });
  }
  function recogido(pagina, m) {
    const nav = performance.getEntriesByType('navigation')[0] || {}, pint = performance.getEntriesByName('first-contentful-paint')[0];
    return { nombre: pagina.nombre, url: pagina.url, origen: location.origin, nav: { responseStart: nav.responseStart, loadEventEnd: nav.loadEventEnd },
      pintado: pint ? pint.startTime : null, recursos: performance.getEntriesByType('resource').map(copia),
      lista: m.lista, parada: m.parada, agotado: m.agotado, buferLleno: m.lleno, saltos: m.saltos, largos: m.largos };
  }
  // Guarda y sigue. Si no cabe en sessionStorage, va sin el detalle de fotogramas y peticiones de ninguna página (y lo dice); si ni así,
  // vuelve al medidor sin nada. Siempre sigue: la pestaña nunca se queda parada en una página medida.
  const sinDetalle = d => ({ ...d, recursos: [], saltos: [], largos: [], recortado: true });
  function guarda(r) { if (r.plan) escribe(CLAVE, r.plan); else { escribe(CLAVE_FIN, r.fin); sessionStorage.removeItem(CLAVE); } }
  function sigue(plan, dato) {
    let r = avanza(plan, dato);
    try { guarda(r); } catch (e) {
      console.warn('medir-carga: no cabe todo, va sin detalle', e);
      r = avanza({ ...plan, datos: (plan.datos || []).map(sinDetalle) }, sinDetalle(dato));
      try { guarda(r); } catch (e2) {
        console.warn('medir-carga: ni sin detalle, se vuelve sin nada', e2);
        sessionStorage.removeItem(CLAVE); r = { destino: plan.vuelta };
      }
    }
    location.replace(r.destino);
  }

  function mide(plan, pagina) {
    const m = { saltos: [], largos: [], lista: null, parada: false, agotado: false, lleno: false, ult: 0, hecho: false };
    performance.setResourceTimingBufferSize(BUFER);
    performance.addEventListener('resourcetimingbufferfull', () => { m.lleno = true; });
    observaLargos(m.largos);
    const cuadro = t => { if (m.hecho) return; if (m.ult) m.saltos.push({ t, ms: t - m.ult }); m.ult = t; requestAnimationFrame(cuadro); };
    requestAnimationFrame(cuadro);
    const termina = () => { if (m.hecho) return; m.hecho = true; clearInterval(reloj); clearTimeout(tope); sigue(plan, recogido(pagina, m)); };
    const reloj = setInterval(() => {
      if (m.lista != null) return;
      const e = mira();
      if (e === 'parada') { m.parada = true; termina(); } else if (e === 'lista') { m.lista = performance.now(); clearTimeout(tope); setTimeout(termina, DESPUES_MS); }
    }, MIRA_MS);
    const tope = setTimeout(() => { m.agotado = true; termina(); }, ESPERA_MAX_MS);
  }

  function arranca() {
    let plan;
    try { plan = lee(CLAVE); } catch (e) { console.warn('medir-carga: plan ilegible, se deja', e); sessionStorage.removeItem(CLAVE); return; }
    const pagina = toca(plan, location.pathname, location.href);
    if (pagina) { mide(plan, pagina); return; }
    escribe(CLAVE_FIN, corta(plan, location.pathname)); sessionStorage.removeItem(CLAVE);   // la pestaña se fue a otra página: se para aquí
  }

  return Object.freeze({ arranca });
})();
if (typeof document !== 'undefined' && typeof sessionStorage !== 'undefined') MEDIR_CARGA.arranca();
