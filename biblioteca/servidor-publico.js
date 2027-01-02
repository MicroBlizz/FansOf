// Fans Of · LA WEB · lo público del servidor (votos, guardados y puntos), sin sesión: así quien solo mira no crea una cuenta de invitado.
// SERVIDOR_PUBLICO.pide(función, alLlegar, alRendirse): si no contesta, se vuelve a pedir a los 5, 15 y 45 s; agotados, alRendirse(error). Lo usan votos.js, pagina-juegos.js y portada.js.
'use strict';
const SERVIDOR_PUBLICO = (() => {
  const URL_BASE = 'https://awivkedbmumwnkqlfixm.supabase.co', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // públicos: las reglas las pone la base de datos
  const REINTENTOS = [5, 15, 45];
  const avisa = e => console.warn('servidor: no ha contestado', e);
  function pide(rpc, alLlegar, alRendirse = avisa, intento = 0) {
    const fallo = e => { if (intento < REINTENTOS.length) setTimeout(() => pide(rpc, alLlegar, alRendirse, intento + 1), REINTENTOS[intento] * 1000); else alRendirse(e); };
    fetch(URL_BASE + '/rest/v1/rpc/' + rpc, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json' }, body: '{}' })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(rpc + ': ' + r.status))))
      .then(alLlegar, fallo);   // un fallo dentro de alLlegar no se reintenta: es de programación y sale en la consola
  }
  return Object.freeze({ pide });
})();
