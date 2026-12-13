// Fans of Pop · LA ENTRADA DE ESTRELLA DE LOS MÍSTICOS, LAS CUENTAS (dominio; tarea 839 del tablero; boceto C que eligió Pepins): el grito de cada explosión, cuánto dura la escena
// (el mítico, más larga), cuánto lo que vuela a la burbuja y cuántas monedas y estrellas doradas caen al llegar. Con «reducir movimiento» la escena se queda quieta y sin vuelo.
// Funciones puras: sin reloj, azar, SAVE ni DOM. La pantalla, en js/comun/misticos/misticos-escena.js.
// · grito(tipo) · tiempos(tipo, quieto) → { entra, vuela } en ms · lluvia(tipo) · VICTORIA · CARTEL
'use strict';
const PP_MIS_ESC_R = (() => {
  const f = Object.freeze;
  const GRITOS = f({ cruz: '¡CRUZ DORADA!', x: '¡EQUIS DORADA!', lluvia: '¡LLUVIA DE RAYOS!', bomba: '¡BOMBA DORADA!', superbomba: '¡SUPERBOMBA DORADA!', gana: '¡CAMPEÓN MÍTICO!' });
  const ENTRA = f({ normal: 1200, gana: 1900 }), VUELA = 420, QUIETO = 800;
  const LLUVIA = f({ normal: 22, superbomba: 32, gana: 44 });
  const clave = tipo => (tipo === 'gana' ? 'gana' : 'normal');
  // el grito de la explosión `tipo` (uno desconocido, el de la cruz)
  const grito = tipo => GRITOS[tipo] || GRITOS.cruz;
  // cuánto dura la entrada (`entra`) y el vuelo a la burbuja (`vuela`); quieto (reducir movimiento): más corta y sin vuelo
  const tiempos = (tipo, quieto) => (quieto ? f({ entra: QUIETO, vuela: 0 }) : f({ entra: ENTRA[clave(tipo)], vuela: VUELA }));
  // cuántas monedas y estrellas caen al llegar la explosión
  const lluvia = tipo => (tipo === 'superbomba' ? LLUVIA.superbomba : LLUVIA[clave(tipo)]);
  return f({ GRITOS, VICTORIA: '¡VICTORIA MÍTICA!', CARTEL: 1500, grito, tiempos, lluvia });
})();
