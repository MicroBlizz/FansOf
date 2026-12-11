// Fans Of · CUENTA · composición del cambio de nombre (tarea 787): junta el caso de uso (cuenta/aplicacion/nombre-casos.js) con la cuenta de
// este navegador (CUENTA, ya cargada) y lo deja en CUENTA_NOMBRE_CASOS.sesion. Las ventanas de nombre llaman a CUENTA_NOMBRE_CASOS.sesion.cambiar(escrito).
'use strict';
CUENTA_NOMBRE_CASOS.sesion = CUENTA_NOMBRE_CASOS.crear({
  hayCuenta: () => typeof CUENTA !== 'undefined' && !!CUENTA.activa,
  invitado: () => !!CUENTA.invitado,
  poner: nombre => CUENTA.ponNombre(nombre),
});
