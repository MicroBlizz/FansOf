// Fans Of · /gestion: la pestaña RENDIMIENTO de Jugadores (nav.js pone el menú y las pestañas): las medias de las últimas 2 semanas por juego y versión,
// de la más nueva a la más vieja (GESTION_JUEGO_RESUMEN.ordenaVersiones). El resumen de cada juego está en juego-resumen/. Lo exclusivo de un juego va en su
// propia pestaña: GESTION_NAV.seccion({ juego: '<id>', ... }) en su archivo (ver nav.js; p. ej. decks.js).
// Usa lo de gestion/index.html: rpc(), leerToken(), esc(), fmt(), textoError() y $().
'use strict';
(() => {
  let R = null;
  const tabla = (cab, filas) => `<div class="tabla-caja"><table class="tabla"><thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const filaRend = x => [esc(x.juego || ''), esc(x.version), (x.app ? 'app Android' : esc(x.plataforma)) + (x.alfa ? ' · alfa' : '') + (x.ahorro ? ' · ahorro' : ''), fmt(x.partidas), x.fps_medio, x.fps_p1_medio, x.p10_fps_medio, x.fps_min_peor, fmt(Math.round((x.segundos || 0) / 60)) + ' min'];
  const CAB_REND = ['Juego', 'Versión', 'Plataforma', 'Partidas', 'fps medio', 'fps 1 % peor', 'fps (10 % peores)', 'fps mínimo', 'Tiempo'];
  // Orden de la tabla: por juego (como llega), por partidas, por los fps más bajos (los que más duelen) o por versión
  const ORDEN_REND = { partidas: { valor: x => x.partidas || 0, desc: true }, fps: { valor: x => x.fps_medio == null ? 1e9 : x.fps_medio }, version: { valor: x => x.version || '', desc: true } };
  $('rend-barra').innerHTML = GESTION_BUSCAR.barra('rend', [['', 'Por juego'], ['partidas', 'Más partidas'], ['fps', 'Menos fps primero'], ['version', 'Versión más nueva']], esc);
  $('rend-buscar').oninput = $('rend-orden').onchange = () => { if (R) pintaRend(); };
  async function cargaRend() {
    if (!R) { try { R = GESTION_JUEGO_RESUMEN.ordenaVersiones((await rpc('gestion_rendimiento', { p_token: leerToken() })).filas || []); } catch (e) { return { error: /Could not find the function|PGRST202/.test(String(e.message)) ? 'La función de rendimiento aún no está aplicada en el servidor.' : textoError(e) }; } }
    return { filas: R };
  }
  async function pintaRend() {
    $('rend-aviso').textContent = ''; const r = await cargaRend();
    if (r.error) { $('rend-aviso').textContent = r.error; return; }
    const L = GESTION_BUSCAR.ordena(GESTION_BUSCAR.filtra(r.filas, $('rend-buscar').value, x => [x.juego, x.version, x.plataforma, x.app ? 'android app' : '', x.alfa ? 'alfa' : ''].join(' ')), $('rend-orden').value, ORDEN_REND);
    $('rend-tabla').innerHTML = r.filas.length && !L.length ? '<div class="vacio"><b>Nada con esa búsqueda</b>Prueba con otra palabra.</div>' : r.filas.length ? tabla(CAB_REND, L.map(filaRend)) : '<div class="vacio"><b>Aún no hay datos de rendimiento</b>Aparecerán cuando los juegos manden sus primeras partidas.</div>';
  }
  GESTION_NAV.seccion({ id: 'rend', pan: 'pan-rend', etiqueta: 'Rendimiento', orden: 4, cargar: pintaRend });
  $('salir').addEventListener('click', () => { R = null; });
  $('recargar').addEventListener('click', () => { R = null; });
})();
