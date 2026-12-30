// Fans of Squish · adaptador · RANKING (puerto `ranking`): el nombre y el récord del Reto sin fin en el servidor (servidor/360-squish-ranking.sql),
// con la cuenta de core (vale la de invitado, sin registro). Siempre se manda el récord guardado, no cada partida: si un envío falla, el siguiente lo arregla.
'use strict';
SQ.creaRanking = (cuenta, progreso) => {
  const activa = () => !!(cuenta && cuenta.activa);
  async function manda() {
    const { record } = progreso();
    if (!activa() || !record) return;
    try { await cuenta.rpc('squish_marca', { p_rondas: record }); } catch (e) { console.warn('Squish: no se sube el récord; se reintenta luego', e); }
  }
  return {
    get activa() { return activa(); },
    sube: manda,
    ponNombre: nombre => cuenta.rpc('squish_nombre', { p_nombre: nombre }, e => /nombre_/.test(String(e && e.message))),
    async lista() {
      await manda();
      return (await cuenta.rpc('squish_ranking', {})) || { lista: [], yo: null, nombre: null };
    },
  };
};
