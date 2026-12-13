// Fans of Pop · RAID, el ANUNCIO VISTO SIN RED (aplicación, tarea 695, ADR 418): el anuncio visto entero que no llegó a apuntarse por falta de red
// se guarda en la partida y se manda al volver, con su clave, para que el servidor no lo sume dos veces. Sin globales de Pop, DOM ni reloj: todo
// entra por puertos. Usa la cola sin conexión de core (COLA.crea, docs/guia/core/cola.md).
// · entrada(raid, tipo, clave, regalo): lo que se guarda: la raid, el objeto, la clave y cuántos objetos regalaba ese anuncio (0 = solo huecos).
// · crea({ red (PP_RAID_RED), lista() (el array guardado en la partida), guarda(), da(entrada) (da el regalo: UNA vez, al llegar la respuesta buena) })
//   → { apunta(entrada), envia(), pendientes }. Cada entrada se manda con red.anuncioObjeto(raid, tipo, clave): bien (también repetida) → da();
//   sin red, sin cuenta o 'fallo_servidor' (HTTP 5xx, 429...) → se queda para luego (con la clave, reenviarlo es seguro), salvo si el fallo fue sin clave (`sinClave`: el servidor no
//   tiene la función con clave): se descarta; cualquier otro fallo (motivo de reglas) → se descarta sin regalo.
//   Si da() lanza (error de programación), se registra con console.warn y con el puerto opcional fallo(e, err) (la caja negra) y la entrada se da por mandada (no se reintenta: se regalaría dos veces).
'use strict';
const PP_RAID_ANUNCIO_PEND = (() => {
  const entrada = (raid, tipo, claveDe, regalo) => Object.freeze({ raid, tipo, clave: claveDe, regalo: regalo || 0 });
  const ESPERA = new Set(['sin_red', 'sin_cuenta', 'fallo_servidor']);   // sin_cuenta: aún no hay sesión; fallo_servidor: el servidor no contestó bien; se reintenta con la misma clave
  // la cola de core manda lo que lance envia(); un error con definitivo = true se descarta, cualquier otro se reintenta
  const falla = (definitivo, motivo) => Object.assign(new Error(String(motivo)), { definitivo });
  function crea({ red, lista, guarda, da, fallo = () => {} }) {
    // el regalo se da una sola vez: si da() falla, la entrada NO se queda en la cola (reintentarla daría el regalo otra vez); se avisa en consola
    function regala(e) {
      try { da(e); } catch (err) {
        console.warn('Pop: el anuncio de la raid ya se apuntó pero no se pudo dar el regalo (' + e.tipo + '); no se reintenta para no darlo dos veces', err);
        try { fallo(e, err); } catch (otro) { console.warn('Pop: no se pudo apuntar el fallo del anuncio', otro); }
      }
    }
    async function manda(e) {
      const res = await red().anuncioObjeto(e.raid, e.tipo, e.clave);
      if (res.ok && res.datos && res.datos.ok) { regala(e); return; }
      if (res.ok) throw falla(true, (res.datos && res.datos.motivo) || 'sin_motivo');
      throw falla(!ESPERA.has(res.error) || (res.error !== 'sin_cuenta' && !!res.sinClave), res.error);
    }
    const cola = COLA.crea({ lista, guarda, envia: manda, definitivo: err => !!(err && err.definitivo) });
    return Object.freeze({ apunta: e => cola.pon(e), envia: () => cola.envia(), get pendientes() { return cola.pendientes; } });
  }
  return Object.freeze({ entrada, crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ANUNCIO_PEND;
