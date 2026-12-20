// Fans of Pop · RAID, las CLAVES del servidor de mentira (adaptador, ADR 418, tarea 695): pop_raid_pelear_clave y pop_raid_anuncio_clave, que guardan las 8 últimas
// claves de tanda (`clavesTanda`) y de anuncio (`clavesAnuncio`) de cada jugador y raid. Una clave repetida no aplica nada y contesta lo mismo con `repetida: true`;
// una que no vale (8 a 64 caracteres [A-Za-z0-9_-]) lanza 'clave_no_vale'. Todo síncrono: servidor-local-pestanas.js usa `llama`. Lo usa servidor-local.js.
// · crea({ de, jugador, acabada, foto, lista, peleaRpc, anuncioObjetoRpc }) → { pelearClaveRpc, anuncioClaveRpc }: las funciones de la raid en memoria de servidor-local.js.
// Depende de PP_RAID_OBJETOS.
'use strict';
const PP_RAID_SERVIDOR_LOCAL_CLAVES = (() => {
  const O = PP_RAID_OBJETOS;
  const falla = motivo => { throw new Error(motivo); };
  function crea({ de, jugador, acabada, foto, lista, peleaRpc, anuncioObjetoRpc }) {
    // ADR 418 (tarea 695): la clave de tanda y la de anuncio. Una clave vale con 8 a 64 caracteres [A-Za-z0-9_-]; si no, lanza 'clave_no_vale'.
    const claveValida = c => (typeof c === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(c)) || falla('clave_no_vale');
    // como pop_raid_pelear, pero guarda las 8 últimas claves de tanda de cada jugador y raid: si llega una repetida, no aplica nada y contesta el estado con `repetida: true`.
    // Mismo orden que el SQL: la clave, la sesión y la raid, y lo demás (una repetida contesta aunque la raid esté acabada)
    function pelearClaveRpc(u, a) {
      claveValida(a.p_clave);
      if (!u) falla('sin_sesion');
      const r = de(u, a.p_raid), j = acabada(r) ? r.jugadores[u] : jugador(r, u);   // como el SQL 325: con la raid acabada no se crea al jugador
      if (j && j.clavesTanda.includes(a.p_clave)) return { ...foto(r, j, lista(a.p_trozos), lista(a.p_versiones)), reventadas: [], golpes: 0, repetida: true };
      const res = peleaRpc(u, a);
      j.clavesTanda = [...j.clavesTanda, a.p_clave].slice(-8);
      return res;
    }
    // como pop_raid_anuncio_objeto, con las 8 últimas claves de anuncio de cada jugador y raid: una repetida contesta lo mismo sin sumar otro anuncio.
    // Con la raid acabada o un tipo que no vale no se crea al jugador (SQL 325): solo se mira el que hubiera y las de siempre contestan el motivo
    function anuncioClaveRpc(u, a) {
      claveValida(a.p_clave);
      if (!u) falla('sin_sesion');
      const r = de(u, a.p_raid), vale = O.TIPOS.includes(a.p_tipo);
      const j = vale && !acabada(r) ? jugador(r, u) : r.jugadores[u];
      if (vale && j && j.clavesAnuncio.includes(a.p_clave)) return { ok: true, tipo: a.p_tipo, anuncios: j.anuncios[a.p_tipo], repetida: true };
      const res = anuncioObjetoRpc(u, a);
      if (res.ok) j.clavesAnuncio = [...j.clavesAnuncio, a.p_clave].slice(-8);
      return res;
    }
    return { pelearClaveRpc, anuncioClaveRpc };
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SERVIDOR_LOCAL_CLAVES;
