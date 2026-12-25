// Fans of Pop · EL TABLERO DEL DÍA, las reglas (tarea 963, ADR 460): cada día un tablero igual para todos y con un solo intento. Qué
// nivel toca, lo guardado de hoy, el límite de toques y el premio. Dominio puro: el día (AAAA-MM-DD), los niveles y lo guardado entran
// por parámetro; lo conecta js/modos/diario/diario.js.
'use strict';
const PP_DIARIO_R = (() => {
  const MARGEN = 2;    // toques de sobra sobre el mínimo: difícil, pero sin compañeros ni ayudas se puede
  const SALTO = 37;    // primo: recorre todos los niveles antes de repetir y no da dos días seguidos del mismo mundo
  const LADO_MAX = 6;  // con 7x7 o más haría falta el zoom de la sala
  const TOQUES_MIN = 6, TOQUES_MAX = 16;   // mínimo de toques del tablero: ni regalado ni eterno
  const MS_DIA = 86400000;
  // los niveles candidatos, en el orden en que se prueban el día `dia`: el que toca y, por si no vale (muy grande), los siguientes
  function orden(dia, niveles) {
    const n = niveles.length, ini = ((Math.round(Date.parse(dia) / MS_DIA) * SALTO) % n + n) % n;
    return niveles.map((_, k) => niveles[(ini + k) % n]);
  }
  // `ficha(g)`: { lado, minimo } de ese nivel
  const vale = ({ lado, minimo }) => lado <= LADO_MAX && minimo >= TOQUES_MIN && minimo <= TOQUES_MAX;
  const elige = (dia, niveles, ficha) => orden(dia, niveles).find(g => vale(ficha(g))) ?? null;
  // lo de hoy: lo guardado si es de hoy (o de un día posterior: un reloj atrasado no da otro intento); si no, uno sin empezar
  function delDia(guardado, hoy, nivel) {
    if (guardado && guardado.dia >= hoy) return guardado;
    return { dia: hoy, g: nivel(), toques: [], fin: null, estrellas: 0, monedas: 0 };
  }
  const limite = minimo => minimo + MARGEN;
  const conToque = (e, i) => ({ ...e, toques: [...e.toques, i] });
  // el premio por resolverlo: el doble de lo que da un nivel con esas estrellas
  const premio = (estrellas, cfg) => (cfg.nivel + estrellas * cfg.estrella) * 2;
  const acaba = (e, gana, estrellas, cfg) => (gana ? { ...e, fin: 'gana', estrellas, monedas: premio(estrellas, cfg) } : { ...e, fin: 'pierde' });
  return Object.freeze({ MARGEN, LADO_MAX, TOQUES_MIN, TOQUES_MAX, orden, vale, elige, delDia, limite, conToque, premio, acaba });
})();
if (typeof module !== 'undefined') module.exports = PP_DIARIO_R;
