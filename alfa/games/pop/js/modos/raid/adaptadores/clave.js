// Fans of Pop · RAID, las CLAVES de tanda y de anuncio (adaptador, tarea 695, ADR 418): da una clave única de 8 a 64 caracteres [A-Za-z0-9_-], la que pide
// el servidor (pop_raid_pelear_clave, pop_raid_anuncio_clave). Con crypto.randomUUID si existe (Chrome 92 o más) y, si no, con la hora, un contador y el azar.
// · crea({ uuid, azar, ahora }): los puertos son opcionales (por defecto, los del navegador); nueva() da una clave nueva cada vez.
'use strict';
const PP_RAID_CLAVE = (() => {
  const VALE = /^[A-Za-z0-9_-]{8,64}$/;
  function crea({ uuid = typeof crypto !== 'undefined' && crypto.randomUUID ? () => crypto.randomUUID() : null, azar = Math.random, ahora = Date.now } = {}) {
    let n = 0;
    const trozo = () => Math.floor(azar() * 36 ** 6).toString(36).padStart(6, '0');
    function nueva() {
      const u = uuid && uuid();
      if (u && VALE.test(u)) return u;
      return 'c' + ahora().toString(36) + '-' + (++n).toString(36) + '-' + trozo() + trozo();
    }
    return Object.freeze({ nueva });
  }
  return Object.freeze({ crea, VALE });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CLAVE;
