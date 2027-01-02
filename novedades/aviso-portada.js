// Fans Of · LA PORTADA · cuántos juegos tienen novedades que no has visto, para el número de «Novedades» (insignia-novedades.js). La ventana está en /juegos/ (ventana.js), que es quien
// lo da por visto. Aquí solo se compara y, en la primera visita, se guarda el punto de partida (fansof-novedades-visto). La regla, en lo-nuevo.js y resumen.js; el boletín, en lista.js.
'use strict';
(() => {
  const VISTO = 'fansof-novedades-visto';
  const visto = () => { try { return JSON.parse(localStorage.getItem(VISTO) || 'null'); } catch (e) { return null; /* sin memoria: como una primera visita */ } };
  const antes = visto();
  const guarda = ahora => { try { localStorage.setItem(VISTO, JSON.stringify(ahora)); } catch (e) { /* sin almacenamiento: no hay «última vez» que recordar */ } };
  const trae = ruta => fetch(ruta, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(ruta + ': ' + r.status); return r.json(); });
  const conIdioma = new Promise(r => PUERTA_CARGA.alCodigo(r));   // el número lleva su texto para lectores de pantalla, ya traducido
  Promise.all([trae('novedades/resumen.json'), JUEGOS_DATOS.lista(), conIdioma]).then(([resumen, juegos]) => {
    const { entradas } = NOVEDADES_RESUMEN.entradasDe(resumen, juegos.map(j => j.tarjeta));
    const v = Object.fromEntries(Object.entries(entradas).filter(([, e]) => e.propias && e.ver).map(([id, e]) => [id, e.ver]));
    const ahora = { b: NOVEDADES_WEB.length ? NOVEDADES_WEB[0].id : '', v }, cambios = LO_NUEVO.cambios(antes, ahora);
    if (!cambios) { guarda(ahora); return; }   // primera visita: no hay «desde la última vez» que contar
    document.dispatchEvent(new CustomEvent('novedades:nuevas', { detail: { n: cambios.length } }));
  }).catch(e => console.warn('portada: no se han podido contar las novedades', e));
})();
