// Fans of Pop · EL REGISTRO DE MODOS (ADR 285): cómo le pregunta común algo a un modo (duelo, memoria, raid) sin conocerlo.
// Cada modo se apunta al cargarse con su puerto: un objeto con las funciones que común le puede pedir (tablero, estado, salir, textoSalir,
// atras, activa, disponible, botonLateral, retar, retos, rankingDelDia…; cada modo dice en su archivo cuáles da). Común las pide en marcha,
// nunca mientras se carga, y si el modo no está o no da esa función, pide() devuelve undefined y común hace lo de siempre.
// Para AVISAR (algo ha pasado) se usa hook/fire de core; esto es solo para PREGUNTAR. herramientas/calidad/dependencias.mjs lee los
// nombres de apunta() y pide() para que estas dependencias no queden escondidas.
'use strict';
const PP_MODOS = (() => {
  const puertos = new Map();
  // apuntar dos veces el mismo modo es un fallo de programación (dos archivos que creen ser el mismo modo)
  function apunta(nombre, puerto) {
    if (puertos.has(nombre)) throw new Error(`PP_MODOS: el modo «${nombre}» ya está apuntado`);
    puertos.set(nombre, Object.freeze({ ...puerto }));
  }
  const tiene = (nombre, clave) => { const p = puertos.get(nombre); return !!p && typeof p[clave] === 'function'; };
  const pide = (nombre, clave, ...args) => (tiene(nombre, clave) ? puertos.get(nombre)[clave](...args) : undefined);
  return Object.freeze({ apunta, tiene, pide });
})();
if (typeof module !== 'undefined') module.exports = PP_MODOS;
