// Fans Of · /gestion · RESUMEN de cada juego (tarea 551, ADR 291), dominio: con lo que ya devuelven las otras pestañas, las tarjetas del juego
// (reportes de prueba, tareas, comentarios, flags y rendimiento) y el orden de las versiones. Sin red, reloj ni DOM: recibe los datos leídos
// (o null si esa lectura falló) y devuelve tarjetas { id, n, titulo, detalle, ir }. Una lectura que falló sale sin número y lo dice;
// a diferencia de Inicio, una tarjeta en 0 sí sale, para ver de un vistazo que el juego está al día.
'use strict';
const GESTION_JUEGO_RESUMEN = (() => {
  const ESTADOS = [['en_curso', 'en curso', 'en curso'], ['en_revision', 'en revisión', 'en revisión'], ['pendiente', 'pendiente', 'pendientes'], ['refinando', 'refinando', 'refinando'], ['idea', 'idea', 'ideas']];
  const plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
  const fallo = (id, titulo, ir) => ({ id, n: null, titulo, detalle: 'No se ha podido leer', ir });

  // «0.6.17-a1698.9cea1e3» delante de «0.6.9-a1608…»: los números se comparan como números, no como letras
  const comparaVersion = (a, b) => String(a || '').localeCompare(String(b || ''), 'es', { numeric: true });
  /** Las filas de rendimiento por juego (A→Z) y, dentro de cada juego, de la versión más nueva a la más vieja; no cambia la lista recibida. */
  const ordenaVersiones = filas => filas.slice().sort((x, y) => String(x.juego || '').localeCompare(String(y.juego || '')) || comparaVersion(y.version, x.version));

  function reportes(datos) {
    if (!datos) return fallo('reportes', 'Reportes de prueba sin mirar', 'pruebas');
    const n = Number(datos.pendientes) || (datos.reportes || []).filter(r => r.estado === 'pendiente').length;
    return { id: 'reportes', n, titulo: 'Reportes de prueba sin mirar', detalle: n ? 'Con su captura y «Pasar al tablero»' : 'Ninguno pendiente', ir: 'pruebas' };
  }
  function tareas(lista, juego) {
    if (!lista) return fallo('tareas', 'Tareas abiertas', 'tablero');
    const mias = lista.filter(t => t.juego === juego && t.estado !== 'hecho');
    const detalle = ESTADOS.map(([e, uno, varios]) => [mias.filter(t => t.estado === e).length, uno, varios]).filter(([c]) => c).map(([c, uno, varios]) => plural(c, uno, varios)).join(' · ');
    return { id: 'tareas', n: mias.length, titulo: 'Tareas abiertas', detalle, ir: 'tablero' };
  }
  function comentarios(feedback, votos, juego) {
    if (!feedback || !votos) return fallo('comentarios', 'Comentarios pendientes', 'votos');
    const fb = (feedback.feedback || []).filter(f => f.juego === juego && f.estado === 'pendiente');
    const vt = (votos.votos || []).filter(v => v.juego === juego && v.nota && v.estado === 'pendiente');
    return { id: 'comentarios', n: fb.length + vt.length, titulo: 'Comentarios pendientes', detalle: '', ir: 'votos' };
  }
  // Flags del juego: cuántos hay y cuántos están abiertos en la alfa pero no en la web (lo que falta por pasar a la release; Android va aparte)
  function flags(datos, juego) {
    if (!datos) return fallo('flags', 'Flags del juego', 'flags');
    const filas = (datos.flags || []).filter(f => f.juego === juego);
    const valor = (nombre, p) => { const f = filas.find(x => x.nombre === nombre && x.plataforma === p) || filas.find(x => x.nombre === nombre && x.plataforma === '*'); return !!(f && f.valor); };
    const nombres = [...new Set(filas.map(f => f.nombre))];
    const soloAlfa = nombres.filter(n => valor(n, 'alfa') && !valor(n, 'web')).length;
    return { id: 'flags', n: nombres.length, titulo: 'Flags del juego', detalle: soloAlfa ? plural(soloAlfa, 'abierto en la alfa y no en la web', 'abiertos en la alfa y no en la web') : '', ir: 'flags' };
  }
  // Rendimiento: la versión más nueva que ha mandado partidas, cuántas y su fps medio por plataforma, pesado por partidas («móvil 60 fps · PC 75 fps»)
  const TITULO_REND = 'Partidas de la última versión';
  const partidas = F => F.reduce((s, f) => s + (f.partidas || 0), 0);
  const fpsMedio = F => { const n = partidas(F); return n ? Math.round(F.reduce((s, f) => s + (f.fps_medio || 0) * (f.partidas || 0), 0) / n) : null; };
  function rendimiento(filas, juego) {
    if (!filas) return fallo('rendimiento', TITULO_REND, 'rendimiento');
    const L = ordenaVersiones(filas.filter(f => f.juego === juego));
    if (!L.length) return { id: 'rendimiento', n: 0, titulo: TITULO_REND, detalle: 'Sin partidas en las 2 últimas semanas', ir: 'rendimiento' };
    const ultima = L[0].version, de = L.filter(f => f.version === ultima);
    const trozos = [['móvil', 'movil'], ['PC', 'pc']].map(([txt, p]) => [txt, fpsMedio(de.filter(f => f.plataforma === p))]).filter(([, v]) => v != null).map(([txt, v]) => txt + ' ' + v + ' fps');
    return { id: 'rendimiento', n: partidas(de), titulo: TITULO_REND, detalle: 'Versión ' + ultima + (trozos.length ? ': ' + trozos.join(' · ') : ''), ir: 'rendimiento' };
  }

  /** Las tarjetas del resumen de `juego`, en su orden. `d`: { reportes, tareas, feedback, votos, flags, rendimiento } (null = no se pudo leer). */
  function tarjetas(d, juego) {
    return [reportes(d.reportes), tareas(d.tareas, juego), comentarios(d.feedback, d.votos, juego), flags(d.flags, juego), rendimiento(d.rendimiento, juego)];
  }
  return Object.freeze({ tarjetas, ordenaVersiones, comparaVersion });
})();
if (typeof module !== 'undefined') module.exports = GESTION_JUEGO_RESUMEN;
