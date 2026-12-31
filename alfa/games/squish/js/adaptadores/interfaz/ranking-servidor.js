// Fans of Squish · adaptador · RANKING (puerto `ranking`): el nombre, los récords de los dos Retos, el puzle de hoy y la liga de amigos en el servidor
// (servidor/360 y 362), con la cuenta de core (vale la de invitado, sin registro). Siempre se manda lo guardado, no cada partida: si un envío falla, el siguiente lo arregla.
'use strict';
SQ.creaRanking = (cuenta, progreso) => {
  const activa = () => !!(cuenta && cuenta.activa);
  async function intenta(funcion, datos) {
    try { await cuenta.rpc(funcion, datos); } catch (e) { console.warn('Squish: no se sube (' + funcion + '); se reintenta luego', e); }
  }
  async function manda() {
    if (!activa()) return;
    const { record, recordHuerto, marcaHoy } = progreso();
    if (record) await intenta('squish_marca', { p_rondas: record });
    if (recordHuerto) await intenta('squish_marca_huerto', { p_rondas: recordHuerto });
    // el servidor solo admite las de ayer a mañana: una más vieja ya no entra
    if (marcaHoy && marcaHoy.dia >= SQ.dia(SQ.puertos.hora() - 86400000)) await intenta('squish_hoy_marca', { p_dia: marcaHoy.dia, p_estrellas: marcaHoy.e, p_segundos: marcaHoy.s });
  }
  const PIDE = {
    cocina: () => ['squish_ranking', {}], huerto: () => ['squish_ranking_huerto', {}],
    hoy: dia => ['squish_hoy_ranking', { p_dia: dia }], liga: dia => ['squish_liga', { p_dia: dia }],
  };
  return {
    get activa() { return activa(); },
    sube: manda,
    ponNombre: nombre => cuenta.rpc('squish_nombre', { p_nombre: nombre }, e => /nombre_/.test(String(e && e.message))),
    // `cual`: cocina, huerto, hoy o liga; `dia`, el del móvil (para hoy y liga)
    async lista(cual = 'cocina', dia) {
      await manda();
      return (await cuenta.rpc(...PIDE[cual](dia))) || { lista: [], yo: null, nombre: null };
    },
  };
};
