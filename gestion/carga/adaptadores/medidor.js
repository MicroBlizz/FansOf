// Fans Of · /gestion · MEDIR LA CARGA · el medidor (adaptador; tarea 499 del tablero, ADR 271): arma el plan (qué páginas y la vuelta aquí),
// lo deja en sessionStorage como marca y lleva esta misma pestaña a la primera página. Allí nucleo.js ve la marca y pide la pieza de core que
// apunta la carga (core/js/sistema/medir-carga.js, con sus reglas en medir-carga-reglas.js), que va de una página a la siguiente y al final vuelve aquí con lo apuntado.
// Todo en una pestaña y en primer plano: un móvil congela las pestañas de fondo. Las claves son las de esa pieza (no se carga aquí: se repiten
// y tests/core/medir-carga.test.mjs comprueba que coinciden). Guía: docs/guia/herramientas/medir-carga.md.
'use strict';
CARGA_MEDIDA.medidor = (() => {
  const CLAVE = 'fansof-medir-carga', CLAVE_FIN = 'fansof-medir-carga-fin';

  // Empieza a medir: guarda el plan y se va a la primera página. false si el navegador no deja guardar (sin sessionStorage no se puede).
  function empieza(paginas) {
    try {
      sessionStorage.removeItem(CLAVE_FIN);
      sessionStorage.setItem(CLAVE, JSON.stringify({ paginas, i: 0, datos: [], vuelta: location.pathname }));
    } catch (e) { console.warn('medir-carga: sin sessionStorage', e); return false; }
    location.assign(paginas[0].url);
    return true;
  }

  // Qué páginas no se pueden medir así, con su motivo: las que no cargan nucleo.js (algunos prototipos) y las de un sitio cuyo nucleo.js aún
  // no trae la pieza (producción hasta la release). Se pregunta sin caché para no calentarla. [{ nombre, motivo }]
  async function comprueba(paginas) {
    const pide = (url, metodo) => fetch(url, { method: metodo, cache: 'no-store' });
    const malas = [];
    for (const p of paginas) {
      const raiz = p.url.replace(/games\/[^/]+\/$/, '');
      const pieza = await pide(raiz + 'core/js/sistema/medir-carga.js', 'HEAD');
      if (!pieza.ok) { malas.push({ nombre: p.nombre, motivo: 'su web aún no trae el medidor; sale con la próxima release' }); continue; }
      const html = await (await pide(p.url, 'GET')).text();
      if (!/core\/js\/nucleo\.js/.test(html)) malas.push({ nombre: p.nombre, motivo: 'no carga nucleo.js de core' });
    }
    return malas;
  }

  // Lo que dejó la medida al volver: { datos, cortada } o null si no hay nada. Se lee una vez (y se borra). Si al llegar aquí aún hay
  // plan (se volvió atrás a mitad), cuenta como cortada aquí.
  function recoge() {
    try {
      const plan = JSON.parse(sessionStorage.getItem(CLAVE));
      const fin = JSON.parse(sessionStorage.getItem(CLAVE_FIN)) || (plan ? { datos: plan.datos || [], cortada: location.pathname } : null);
      sessionStorage.removeItem(CLAVE); sessionStorage.removeItem(CLAVE_FIN);
      return fin;
    } catch (e) { console.warn('medir-carga: no se pudo leer lo medido', e); return null; }
  }

  return Object.freeze({ CLAVE, CLAVE_FIN, comprueba, empieza, recoge });
})();
