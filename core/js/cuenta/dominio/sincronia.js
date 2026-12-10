// Fans Of · core · CUENTA_SINCRONIA (dominio, sin reloj, azar, almacenamiento ni DOM): las reglas con las que cuenta.js decide qué hacer con la
// partida de este aparato y la de la nube sin preguntar de más (tarea 740, ADR 385). La idea es la de git: si lo de aquí ya está contenido en
// la nube (es una de sus versiones anteriores), se avanza a la de la nube sin preguntar; y una partida es de la cuenta que la sincronizó.
// La nota del aparato (meta) es { version, pendiente, base, usuario, invitado, desechable }:
//   version y pendiente   lo de siempre: la versión de la nube con la que coincide lo de aquí y si hay cambios sin subir
//   base                  la huella (CUENTA_ELECCION.huella) de la partida de esa versión
//   usuario, invitado     la cuenta dueña de la partida de este aparato y si era de invitado
//   desechable            la partida nació en este aparato tras salir de una cuenta de verdad: nunca pasa a una cuenta de verdad (sí a otro invitado, si su sesión se pierde)
//   CUENTA_SINCRONIA.contenida(huella, base, huellasNube)   true si lo de aquí es la base o una versión anterior de la nube
//   CUENTA_SINCRONIA.nubeNueva(pendiente, contenida)        'usar' (avance directo) | 'preguntar' (dos partidas de verdad)
//   CUENTA_SINCRONIA.deQuien(meta, sesion)                  'propia' | 'sin-dueno' | 'heredable' (de invitado: pasa a la cuenta) | 'ajena'
//   CUENTA_SINCRONIA.seAparta(meta)                         true si una partida ajena se guarda aparte (era de una cuenta de verdad y tiene cambios sin subir)
//   CUENTA_SINCRONIA.vuelve(apartada, sesion)               true si la partida apartada es de esta cuenta
//   CUENTA_SINCRONIA.apunta(meta, sesion, datos)            la nota nueva: los datos dados y, de dueña, la cuenta de la sesión
//   CUENTA_SINCRONIA.hereda(sesion, hayPartida, meta)       la nota de una partida de invitado que pasa a la cuenta de la sesión (entre invitados sigue siendo desechable)
//   CUENTA_SINCRONIA.estrena(sesion)                        la nota de una partida recién nacida al cambiar de cuenta
//   CUENTA_SINCRONIA.fiable(haceMs)                         true si el punto de control (la partida al abrir o al volver) aún vale para comparar
//   CUENTA_SINCRONIA.espera(haceMs)                         ms hasta la próxima subida: ESPERA tras el último guardado, sin pasar de TOPE desde el primero
//   CUENTA_SINCRONIA.cabe(bytes)                            true si la subida cabe en una petición que sobrevive al cierre de la página
'use strict';
const CUENTA_SINCRONIA = (() => {
  const ESPERA = 10000, TOPE = 30000, CONTROL = 60000, KEEPALIVE = 60000, VUELTA = 30000;
  const contenida = (huella, base, huellasNube) => !!huella && (huella === base || (Array.isArray(huellasNube) && huellasNube.includes(huella)));
  const nubeNueva = (pendiente, estaContenida) => (!pendiente || estaContenida ? 'usar' : 'preguntar');
  function deQuien(meta, sesion) {
    if (!meta.usuario) return 'sin-dueno';
    if (meta.usuario === sesion.usuario) return 'propia';
    return meta.invitado && (sesion.invitado || !meta.desechable) ? 'heredable' : 'ajena';   // de invitado a invitado (su sesión se perdió) siempre pasa
  }
  const seAparta = meta => !!meta.usuario && !meta.invitado && !!meta.pendiente;
  const vuelve = (apartada, sesion) => !!apartada && !!apartada.meta && apartada.meta.usuario === sesion.usuario;
  const duena = sesion => ({ usuario: sesion.usuario || '', invitado: !!sesion.invitado });
  const apunta = (meta, sesion, datos) => Object.freeze(Object.assign({ version: 0, pendiente: false, base: '', desechable: !!(meta && meta.desechable) }, datos, duena(sesion)));
  const hereda = (sesion, hayPartida, meta) => apunta(null, sesion, { pendiente: !!hayPartida, desechable: !!(meta && meta.desechable && sesion.invitado) });
  const estrena = sesion => apunta(null, sesion, { desechable: !!sesion.invitado });
  const fiable = haceMs => haceMs >= 0 && haceMs < CONTROL;
  const espera = haceMs => Math.max(0, Math.min(ESPERA, TOPE - haceMs));
  const cabe = bytes => bytes <= KEEPALIVE;
  return Object.freeze({ ESPERA, TOPE, VUELTA, contenida, nubeNueva, deQuien, seAparta, vuelve, apunta, hereda, estrena, fiable, espera, cabe });
})();
