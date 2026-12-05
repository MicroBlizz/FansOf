// Fans of Pop · PRUEBA DE RENDIMIENTO, lo que se manda al servidor (tarea 404; dominio puro): de una tanda guardada por js/dev/banco-juego.js monta
// el p_datos de enviar_rendimiento_tanda (servidor/203-rendimiento-tandas.sql): recorta los pasos a lo que cabe (primero lo apuntado de los tirones), deja en null lo que se sale de rango
// (el servidor rechaza la tanda entera por un solo dato fuera de rango) y elige origen. Sin DOM, reloj ni red: la plataforma y alfa se las da js/dev/banco-envio.js.
'use strict';
const PP_BANCO_ENVIO_DATOS = (() => {
  const ORIGENES = Object.freeze(['guion', 'panel', 'app']);   // quién lanzó la tanda: el guion de Chrome, el botón del panel DEV o la app de Android
  const MAX_PASOS = 30000;   // caracteres de los pasos como texto (lo que admite el servidor)
  const enRango = (v, min, max) => (typeof v === 'number' && isFinite(v) && v >= min && v <= max ? v : null);
  const cabe = lista => JSON.stringify(lista).length <= MAX_PASOS;
  // los pasos que caben: primero se quita lo apuntado de los tirones (`lentos`, js/dev/banco-lentos.js) empezando por los últimos pasos (se queda
  // cuántos hubo), y si aún no entra, se quitan los últimos pasos
  function recorta(pasos) {
    const lista = Array.isArray(pasos) ? pasos.slice() : [];
    for (let i = lista.length - 1; i >= 0 && !cabe(lista); i--) {
      if (lista[i] && lista[i].lentos) { const { lentos, ...resto } = lista[i]; lista[i] = resto; }
    }
    while (lista.length && !cabe(lista)) lista.pop();
    return lista;
  }
  const entero = (v, min, max) => { const n = enRango(v, min, max); return n === null ? null : Math.round(n); };
  // { juego:'pop', version, alfa, origen, corta, plataforma, ancho, alto, dpr, nucleos, memoria, cpu_frenada, pasos } o null si la tanda no vale
  function datos(tanda, { alfa, plataforma }) {
    if (!tanda || tanda.v !== 1 || !Array.isArray(tanda.pasos) || !tanda.pasos.length) return null;
    const a = tanda.aparato || {}, pasos = recorta(tanda.pasos);
    if (!pasos.length) return null;
    return {
      juego: 'pop', version: String(a.version == null ? '' : a.version).slice(0, 24), alfa: !!alfa, origen: ORIGENES.includes(a.origen) ? a.origen : 'panel',
      corta: !!a.corta, plataforma: plataforma === 'movil' ? 'movil' : 'pc',
      ancho: entero(a.ancho, 100, 10000), alto: entero(a.alto, 100, 10000), dpr: enRango(a.dpr, 0.5, 10),
      nucleos: entero(a.nucleos, 1, 256), memoria: enRango(a.memoria, 0, 999.99), cpu_frenada: entero(a.cpu, 1, 20), pasos,
    };
  }
  return Object.freeze({ MAX_PASOS, recorta, datos });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_ENVIO_DATOS;
