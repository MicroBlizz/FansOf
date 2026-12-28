// Fans Of Tapas · adaptador · RANKING: el bar y las marcas en el servidor (servidor/354-tapas-ranking.sql), con la cuenta de core (vale la
// de invitado, sin registro). Las partidas sin subir se guardan en el almacén y se reintentan al acabar otra o al abrir la pizarra.
'use strict';
FT.creaRanking = (cuenta, almacen) => {
  const activa = () => !!(cuenta && cuenta.activa);
  const es = (e, motivo) => motivo.test(String((e && e.message) || e));
  const esperada = e => es(e, /marca_imposible|marca_pronto/);   // un «no» de las reglas: no se apunta como fallo del servidor
  let subiendo = null;
  const quita = marca => almacen.guarda({ porSubir: almacen.datos.porSubir.filter(m => m !== marca) });
  async function subeTodas() {
    if (!activa()) return;
    for (const marca of [...almacen.datos.porSubir]) {
      try { await cuenta.rpc('tapas_marca', { p_nivel: marca.nivel, p_puntos: marca.puntos, p_jamones: marca.jamones }, esperada); } catch (e) {
        if (es(e, /marca_pronto/)) continue;   // muy seguida de otra del mismo nivel: se queda para luego
        if (!es(e, /marca_imposible/)) { console.warn('Tapas: no se sube la marca; se reintenta luego', e); return; }   // la imposible no va a valer nunca
      }
      quita(marca);
    }
  }
  const sube = () => (subiendo = subiendo || subeTodas().finally(() => { subiendo = null; }));
  // el bar manda el del servidor (puede que se cambiara en otro aparato); si allí no hay (otra cuenta de invitado), se vuelve a mandar el de aquí
  async function alineaBar() {
    const alla = await cuenta.rpc('tapas_mi_bar', {}), aqui = almacen.datos.bar;
    if (alla) return almacen.guarda({ bar: alla });
    if (aqui) await cuenta.rpc('tapas_bar', { p_nombre: aqui.nombre, p_logo: aqui.logo });
    return true;
  }
  return {
    get activa() { return activa(); },
    sube,
    apunta(nivel, puntos, jamones) {
      almacen.guarda({ porSubir: [...almacen.datos.porSubir, { nivel, puntos, jamones }].slice(-5) });
      return sube();
    },
    async ponBar(nombre, logo) {
      const bar = await cuenta.rpc('tapas_bar', { p_nombre: nombre, p_logo: logo }, e => /nombre_|logo_/.test(String(e && e.message)));
      almacen.guarda({ bar: { nombre: bar.nombre, logo: bar.logo } });
      return bar;
    },
    async pizarra(nivel) {
      await alineaBar();
      await sube();
      const datos = await cuenta.rpc('tapas_pizarra', { p_nivel: FT.pizarraDe(nivel) });
      return datos || { lista: [], yo: null, total: 0 };
    },
  };
};
