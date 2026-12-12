// Fans of Pop · LA BARRA DE LOS MÍSTICOS (dominio; tarea 835 del tablero): cada místico y el mítico (js/comun/misticos/companeros-misticos.js) tiene una carga que se
// guarda ENTRE niveles: al usarlo baja a 0 y se recarga con victorias (los místicos 5, el mítico 30; las cifras, en PP_COMP.MISTICOS.recarga). Al ganarlo empieza lleno.
// Estado: { carga: { <id>: victorias desde el último uso } }; sin entrada = lleno. Funciones puras: sin reloj, azar, SAVE ni dibujo; el estado entra y sale como objeto nuevo
// (si nada cambia, devuelve el mismo). Errores = resultados con nombre ({ ok: false, error }): 'no_existe', 'no_listo'.
// · nuevo() · normaliza(g) · recargaDe(id) · cargaDe(e, id) · listo(e, id) · gana(e, id) · victoria(e, ids) · gasta(e, id) · valeAqui(id, ctx) · tipoDe(id)
'use strict';
const PP_MIS_R = (() => {
  const error = e => Object.freeze({ ok: false, error: e });
  const ids = () => (PP_COMP.MIS || []);
  const existe = id => ids().includes(id);
  const recargaDe = id => (existe(id) ? PP_COMP.MISTICOS.recarga[PP_COMP.INFO[id].rar] : 0);
  const nuevo = () => ({ carga: {} });
  // lo guardado (o nada) → un estado válido: lo que no es de un místico se descarta y la carga se queda entre 0 y la recarga
  function normaliza(g) {
    const e = nuevo(), c = g && typeof g === 'object' && g.carga && typeof g.carga === 'object' ? g.carga : {};
    for (const id of ids()) {
      const n = Math.floor(Number(c[id]));
      if (c[id] !== undefined && Number.isFinite(n)) e.carga[id] = Math.min(recargaDe(id), Math.max(0, n));
    }
    return e;
  }
  const cargaDe = (e, id) => (existe(id) ? (e.carga[id] === undefined ? recargaDe(id) : e.carga[id]) : 0);
  const listo = (e, id) => existe(id) && cargaDe(e, id) >= recargaDe(id);
  // al ganarlo empieza lleno
  const gana = (e, id) => (existe(id) ? { carga: { ...e.carga, [id]: recargaDe(id) } } : e);
  // una victoria en cualquier nivel del camino: +1 a cada uno de `tengo` (los que tienes, estén o no en el equipo) que no esté lleno
  function victoria(e, tengo) {
    const sube = tengo.filter(id => existe(id) && !listo(e, id));
    if (!sube.length) return e;
    const carga = { ...e.carga };
    for (const id of sube) carga[id] = cargaDe(e, id) + 1;
    return { carga };
  }
  // usarlo: la carga a 0
  function gasta(e, id) {
    if (!existe(id)) return error('no_existe');
    if (!listo(e, id)) return error('no_listo');
    return Object.freeze({ ok: true, estado: { carga: { ...e.carga, [id]: 0 } } });
  }
  // ¿vale en este nivel? `ctx`: { jefe, duelo, carrera } (verdadero o no). Ninguno en duelos (la Raid es otro modo y nunca llega aquí); el mítico tampoco en jefes ni en un nivel
  // que cuenta para una carrera de globos en marcha (Pepins: daría ventaja); los místicos sí valen en ambos; en niveles normales y en Pesadilla valen todos
  function valeAqui(id, ctx) {
    if (!existe(id) || !ctx) return false;
    if (ctx.duelo) return false;
    return !((ctx.jefe || ctx.carrera) && PP_COMP.INFO[id].rar === 'x');
  }
  // la explosión que hace (cruz, x, lluvia, bomba, superbomba o gana): la `mistico` de su fx
  const tipoDe = id => (existe(id) ? PP_COMP.NUEVOS[id].fx.mistico : null);
  return Object.freeze({ nuevo, normaliza, recargaDe, cargaDe, listo, gana, victoria, gasta, valeAqui, tipoDe });
})();
