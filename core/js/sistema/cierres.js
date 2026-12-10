// Fans Of · CIERRES: apunta en Errores (tipo «cierre») cuando la app de Android se cerró sola, sin que el jugador saliera (tarea 771, ADR 387).
// Un cierre así (Android mata el motor web por memoria, o el motor falla) no deja ningún error de JS: solo se nota al volver a abrir.
// Cómo: mientras el juego está a la vista guarda una marca («abierta desde…, último toque…, memoria…») y la renueva cada poco; al salir o pasar a
// segundo plano la borra. Si al abrir la marca sigue ahí, la vez anterior se cerró sin salir: se manda UNA fila a ERRORES en cuanto hay cuenta.
// Solo en la app de Android (NUCLEO.nativa): en el navegador, cerrar la pestaña no siempre avisa y daría cierres de mentira.
// Nada personal: minutos, megas y el id del último botón tocado (de la caja negra, que ya solo deja pasar ids).
// CIERRES.crear(d) es la lógica sin página (para los tests); el final de este archivo la conecta con la app.
'use strict';
const CIERRES = (() => {
  const CADA_MS = 15000;   // cada cuánto se renueva la marca (lo que se pierde como mucho del tiempo abierta)
  const MIN_MS = 60000;

  // el texto de la fila: corto y por tramos, para que en /gestion se agrupen los cierres parecidos
  function texto(m) {
    const min = Math.max(0, Math.round(((m.visto || 0) - (m.desde || 0)) / MIN_MS));
    const partes = ['Se cerró sin salir tras ' + (min < 1 ? 'menos de 1 min' : '~' + min + ' min') + ' abierta'];
    if (m.mem > 0) partes.push('JS ' + (Math.round(m.mem / 25) * 25) + ' MB');
    if (m.ultimo) partes.push('último toque ' + m.ultimo);
    return partes.join(' · ');
  }

  // d: { lee(), guarda(m), borra(), ahora(), medida() → { mem, ultimo }, puedeEnviar(), envia(donde, mensaje) }
  function crear(d) {
    let desde = d.ahora(), pendiente = null;
    function marca() { const x = d.medida() || {}; d.guarda({ desde, visto: d.ahora(), mem: x.mem || 0, ultimo: x.ultimo || '' }); }
    function abre() {
      const previa = d.lee();
      pendiente = previa && typeof previa.desde === 'number' ? previa : null;
      desde = d.ahora();
      marca();
      return !!pendiente;
    }
    function sale() { d.borra(); }
    function vuelve() { desde = d.ahora(); marca(); }
    function intenta() {
      if (!pendiente || !d.puedeEnviar()) return false;
      d.envia('cierre-app', texto(pendiente));
      pendiente = null;
      return true;
    }
    return { abre, marca, sale, vuelve, intenta, pendiente: () => !!pendiente };
  }
  return { crear, texto, CADA_MS };
})();

if (typeof document !== 'undefined' && typeof window !== 'undefined' && typeof NUCLEO !== 'undefined' && NUCLEO.nativa) {
  (() => {
    const CLAVE = 'fansof-cierre-' + ((typeof AJUSTES !== 'undefined' && AJUSTES.id) || 'juego');
    const ultimoToque = () => {
      if (typeof CAJA === 'undefined') return '';
      const s = CAJA.sucesos().slice().reverse().find(x => x.k === 'toque' && x.d && x.d.id);
      return s ? s.d.id : '';
    };
    const c = CIERRES.crear({
      lee: () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } },
      guarda: m => { try { localStorage.setItem(CLAVE, JSON.stringify(m)); } catch (e) { /* sin sitio: este cierre no se sabrá */ } },
      borra: () => { try { localStorage.removeItem(CLAVE); } catch (e) { /* ídem */ } },
      ahora: () => Date.now(),
      medida: () => ({ mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 0, ultimo: ultimoToque() }),
      puedeEnviar: () => typeof CUENTA !== 'undefined' && !!CUENTA.activa && typeof ERRORES !== 'undefined',
      envia: (donde, mensaje) => ERRORES.registrar('cierre', donde, mensaje),
    });
    if (c.abre()) {   // la cuenta tarda en estar lista: se prueba cada 5 s durante 2 min
      let veces = 0;
      const t = setInterval(() => { if (c.intenta() || ++veces >= 24) clearInterval(t); }, 5000);
    }
    setInterval(() => { if (!document.hidden) c.marca(); }, CIERRES.CADA_MS);
    document.addEventListener('visibilitychange', () => { if (document.hidden) c.sale(); else c.vuelve(); });
    window.addEventListener('pagehide', c.sale);
  })();
}
if (typeof module !== 'undefined') module.exports = CIERRES;
