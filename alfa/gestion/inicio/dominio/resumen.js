// Fans Of · /gestion · INICIO (tarea 551, ADR 291), dominio: con lo que ya devuelven las otras secciones, las tarjetas de «lo que te espera».
// Sin red ni DOM: recibe los datos leídos (o null si esa lectura falló) y devuelve una lista de tarjetas { id, grupo, n, titulo, detalle, ir }.
// `grupo` es 'tuyo' (espera algo de quien entra) o 'novedad'; `ir` es [donde, seccion] para GESTION_NAV.ir. Una tarjeta en 0 no sale;
// una lectura que falló sale como tarjeta sin número que lo dice, para no esconder un problema detrás de «nada pendiente».
'use strict';
const GESTION_INICIO_RESUMEN = (() => {
  const plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
  // «537, 540, 542 y 2 más»: los primeros números de una lista
  function numeros(ids, cuantos) {
    const primeros = ids.slice(0, cuantos).join(', ');
    return ids.length > cuantos ? primeros + ' y ' + (ids.length - cuantos) + ' más' : primeros;
  }
  // «Pop 4 · Rouflage 1»: cuántos hay de cada juego, de más a menos (los nombres los da quien llama)
  function cuentaJuegos(lista) {
    const n = {};
    lista.forEach(x => { n[x.juego] = (n[x.juego] || 0) + 1; });
    return Object.entries(n).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  }
  const porJuego = (lista, nombre) => cuentaJuegos(lista).map(([j, c]) => nombre(j) + ' ' + c).join(' · ');

  function revision(tareas, yo) {
    if (!tareas || !yo) return fallo('revision', 'tuyo', 'Tareas en revisión', ['global', 'tablero']);
    const mias = tareas.filter(t => yo && t.responsable === yo && t.estado === 'en_revision').map(t => t.id).sort((a, b) => a - b);
    return { id: 'revision', grupo: 'tuyo', n: mias.length, titulo: 'Tareas en revisión', detalle: numeros(mias, 3), ir: ['global', 'tablero'] };
  }
  function sql(estado) {
    if (!estado) return fallo('sql', 'tuyo', 'SQL por aprobar', ['global', 'sql']);
    const esperan = (estado.cola || []).filter(s => s.estado === 'esperando');
    return { id: 'sql', grupo: 'tuyo', n: esperan.length, titulo: 'SQL por aprobar', detalle: numeros(esperan.map(s => s.fichero), 2), ir: ['global', 'sql'] };
  }
  function betas(datos) {
    if (!datos) return fallo('betas', 'tuyo', 'Solicitudes de beta', ['global', 'roles']);
    const n = Number(datos.pendientes) || 0;
    return { id: 'betas', grupo: 'tuyo', n, titulo: 'Solicitudes de beta', detalle: n ? 'Esperan que les des el rol' : '', ir: ['global', 'roles'] };
  }
  function reportes(datos, nombre) {
    if (!datos) return fallo('reportes', 'novedad', 'Reportes de prueba sin mirar', ['global', 'pruebas-todos']);
    const L = (datos.reportes || []).filter(r => r.estado === 'pendiente');
    const n = Number(datos.pendientes) || L.length;
    return { id: 'reportes', grupo: 'novedad', n, titulo: 'Reportes de prueba sin mirar', detalle: porJuego(L, nombre), ir: ['global', 'pruebas-todos'] };
  }
  function comentarios(feedback, votos) {
    if (!feedback || !votos) return fallo('comentarios', 'novedad', 'Comentarios pendientes', ['global', 'votos']);
    const fb = ((feedback && feedback.feedback) || []).filter(f => f.estado === 'pendiente');
    const vt = ((votos && votos.votos) || []).filter(v => v.nota && v.estado === 'pendiente');
    const buenas = fb.filter(f => f.buena_idea).length;
    return { id: 'comentarios', grupo: 'novedad', n: fb.length + vt.length, titulo: 'Comentarios pendientes', detalle: buenas ? plural(buenas, 'marcado como buena idea', 'marcados como buena idea') : '', ir: ['global', 'votos'] };
  }
  const fallo = (id, grupo, titulo, ir) => ({ id, grupo, n: null, titulo, detalle: 'No se ha podido leer', ir });

  /** Las tarjetas que se enseñan, en su orden. `d`: { tareas, yo, sql, betas, reportes, feedback, votos }; `nombre(juego)`: su nombre para la gente. */
  function tarjetas(d, nombre) {
    const nom = nombre || (j => j);
    return [revision(d.tareas, d.yo), sql(d.sql), betas(d.betas), reportes(d.reportes, nom), comentarios(d.feedback, d.votos)]
      .filter(t => t.n !== 0);
  }
  return { tarjetas, numeros, porJuego };
})();
if (typeof module !== 'undefined') module.exports = GESTION_INICIO_RESUMEN;
