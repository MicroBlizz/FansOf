// Fans of Pop · RAID, la COLA del anuncio visto sin red (adaptador, tarea 695, ADR 418): junta la pieza js/modos/raid/aplicacion/anuncio-pendiente.js con la
// partida del móvil (SAVE.raidAnuncios, guardada con ppGuarda) y la red de la raid (PP_RAID_PANTALLA.red()). El regalo entra en la mochila (SAVE.ayudas).
// · apunta(raid, tipo, clave, regalo): guarda el anuncio visto y prueba a mandarlo ya. · clave(): una clave nueva para un anuncio.
// · hayPendientes(): si queda algún anuncio visto sin apuntar. · AVISO: el texto del aviso grande de «sin red» mientras queda alguno.
// · alCamino(): lo llama el botón del camino al pintarse (js/modos/raid/adaptadores/camino.js); si hay algo guardado, lo intenta como mucho una vez por minuto.
//   Al volver la red lo intenta sola la cola de core ('online').
// Lee de Pop: CAJA (si está), SAVE, ppGuarda, ppTengo, play, PP_RAID_PANTALLA. Depende de PP_RAID_ANUNCIO_PEND, PP_RAID_CLAVE y COLA.
'use strict';
const PP_RAID_ANUNCIO_COLA = (() => {
  const OTRA_VEZ_MS = 60000;
  const AVISO = 'Sin conexión: el premio del anuncio llegará al volver la red';
  let C = null, proxima = 0;
  const lista = () => SAVE.raidAnuncios || (SAVE.raidAnuncios = []);
  function da(e) {
    if (!(e.regalo > 0)) return;
    SAVE.ayudas = SAVE.ayudas || {};
    SAVE.ayudas[e.tipo] = ppTengo(e.tipo) + e.regalo;
    ppGuarda();
    play('ppPremio');
  }
  // un error de programación va a la caja negra (core/js/sistema/caja-negra.js): solo un tipo corto y ids de catálogo, nada personal
  const caja = datos => { if (typeof CAJA !== 'undefined') CAJA.suceso('pop_raid_error', datos); };
  const fallo = e => caja({ donde: 'anuncio_regalo', tipo: e.tipo });
  const cola = () => C || (C = PP_RAID_ANUNCIO_PEND.crea({ red: () => PP_RAID_PANTALLA.red(), lista, guarda: () => ppGuarda(), da, fallo }));
  const claves = PP_RAID_CLAVE.crea();   // la misma pieza que da las claves de las tandas (js/modos/raid/adaptadores/clave.js)
  const clave = () => claves.nueva();
  const apunta = (raid, tipo, claveDe, regalo) => cola().apunta(PP_RAID_ANUNCIO_PEND.entrada(raid, tipo, claveDe, regalo));
  function alCamino() {
    if (Date.now() < proxima) return;
    if (lista().length === 0 && !C) return;   // nada guardado y la cola aún sin crear: no hay nada que escuchar
    proxima = Date.now() + OTRA_VEZ_MS;
    cola().envia().catch(e => { console.warn('Pop: no se pudo mandar el anuncio de la raid', e); caja({ donde: 'anuncio_cola' }); });
  }
  const hayPendientes = () => lista().length > 0;
  return Object.freeze({ apunta, alCamino, clave, hayPendientes, AVISO });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ANUNCIO_COLA;
