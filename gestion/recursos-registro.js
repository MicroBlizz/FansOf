// Fans Of · /gestion, pestaña RECURSOS: lo que dice el REGISTRO de la base (ADR 438, servidor/341-recursos-pedidos.sql, función gestion_recurso_pedidos), con GitHub solo de respaldo.
// De una sola llamada (rama null) salen el resumen de cada rama (cuántos archivos y cuántos bytes) y los nombres que ya están en main. Se guarda en memoria durante la sesión de la
// pestaña y «Actualizar» lo vuelve a pedir. Si la llamada falla (la función aún no existe, sin sesión o sin red) es «sin registro»: null, sin error ni ruido, y todo sigue por GitHub.
// Dominio puro (resumen) y un adaptador pequeño (crea, con rpc y token inyectados). Lo usa recursos.js. Guía: docs/guia/herramientas/galeria.md
'use strict';
const RECURSOS_REGISTRO = (() => {
  const num = v => (Number.isFinite(Number(v)) && v != null ? Number(v) : 0);
  /** De la respuesta de la base { pedidos, en_main }: { enMain: Set de nombres, porRama: { rama: { cuantos, bytes } } }; null si no es una respuesta válida */
  function resumen(respuesta) {
    if (!respuesta || !Array.isArray(respuesta.pedidos)) return null;
    const porRama = {};
    for (const p of respuesta.pedidos) {
      if (!p || typeof p.rama !== 'string') continue;
      const r = porRama[p.rama] || (porRama[p.rama] = { cuantos: 0, bytes: 0 });
      r.cuantos += num(p.cuantos); r.bytes += num(p.bytes);
    }
    const nombres = Array.isArray(respuesta.en_main) ? respuesta.en_main.filter(n => typeof n === 'string') : [];
    return { enMain: new Set(nombres), porRama };
  }
  /** deps: { rpc, token: () => string }. leer(forzar) da el resumen (o null sin registro); sin forzar, el de la sesión si ya se pidió */
  function crea({ rpc, token }) {
    let guardado = null;
    async function pide() {
      const t = token();
      if (!t) return null;
      try { return resumen(await rpc('gestion_recurso_pedidos', { p_token: t, p_rama: null })); } catch (err) { return null; }   // sin registro: se sigue por GitHub
    }
    function leer(forzar) {
      if (!guardado || forzar) guardado = pide();
      return guardado;
    }
    return Object.freeze({ leer });
  }
  return Object.freeze({ resumen, crea });
})();
if (typeof module !== 'undefined') module.exports = RECURSOS_REGISTRO;   // en node (tests/gestion/recursos-registro.test.mjs) solo se carga
