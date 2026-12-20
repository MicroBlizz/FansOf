// Fans of Pop · REGLAS PURAS del duelo contra gente: qué jugada vale y quién pierde por tiempo, por ausencia o por salir de la app. Sin reloj (el tiempo
// entra como número en ms), sin DOM ni red. jugada(T, celdas) valida una jugada recibida; reloj/quedan/alVolver miden los topes y pausaLola para tu reloj mientras habla Lola; mensajeFin/leeFin son el aviso
// con el que quien pierde se lo dice al rival para que gane él y no ganen los dos. Pruebas: tests/pop/modos/duelo/pvp-reglas.test.mjs.
'use strict';
const PP_PVP_REGLAS = (() => {
  const MOTIVOS_FIN = ['tiempo', 'fuera', 'ultima', 'perdiste'];   // 'perdiste': quien gana por tiempo o ausencia del otro se lo dice

  const celdaBuena = (T, i) => Number.isInteger(i) && i >= 0 && i < T.n * T.n && T.mask[i] === 1 && T.up[i] === 1;

  // ¿vale esta jugada? Todas las celdas distintas, del tablero, con mask y up a 1 y en la misma fila
  function jugada(T, celdas) {
    if (!Array.isArray(celdas) || !celdas.length) return { ok: false, motivo: 'vacia' };
    if (new Set(celdas).size !== celdas.length || !celdas.every(i => celdaBuena(T, i))) return { ok: false, motivo: 'no_vale' };
    const fila = Math.floor(celdas[0] / T.n);
    if (!celdas.every(i => Math.floor(i / T.n) === fila)) return { ok: false, motivo: 'dos_filas' };
    return { ok: true, celdas, fila };
  }

  // qué pasa ahora: 'pierdo_tiempo' | 'rival_ido' | 'rival_tiempo' | 'sigue'
  function reloj(estado, ahora, topes) {
    const enTurno = ahora - estado.desdeTurno;
    if (estado.turno === 'yo' && enTurno >= topes.turno) return 'pierdo_tiempo';
    if (ahora - estado.ultimaSenal >= topes.ausente) return 'rival_ido';
    if (estado.turno === 'rival' && enTurno >= topes.turno + topes.margen) return 'rival_tiempo';
    return 'sigue';
  }

  // mientras Lola explica en TU turno (un globo que se va solo, 3 a 8 s; tarea 885), tu reloj no corre: se le suma lo que pasó desde la última
  // mirada (previo), sin pasar de ahora y como mucho topes.pausa en todo el duelo. Ese tope es menor que el margen que te da el rival, así que su
  // reloj y el tuyo nunca discrepan en quién perdió. estado: { turno, desdeTurno, pausado }; devuelve el mismo estado con los dos números al día
  function pausaLola(estado, ahora, previo, habla, topes) {
    if (!habla || estado.turno !== 'yo') return estado;
    const suma = Math.max(0, Math.min(ahora - previo, ahora - estado.desdeTurno, topes.pausa - estado.pausado));
    return { ...estado, desdeTurno: estado.desdeTurno + suma, pausado: estado.pausado + suma };
  }

  // segundos enteros que le quedan al turno en curso (sin margen), nunca menos de 0
  const quedan = (estado, ahora, topes) => Math.max(0, Math.ceil((topes.turno - (ahora - estado.desdeTurno)) / 1000));

  // al volver a la app tras estar fuera
  const alVolver = (fueraMs, topes) => (fueraMs >= topes.fuera ? 'pierdo_fuera' : 'sigue');

  const mensajeFin = motivo => ({ t: 'fin', motivo });
  const leeFin = m => (m && m.t === 'fin' && MOTIVOS_FIN.includes(m.motivo) ? m.motivo : null);

  return { jugada, reloj, pausaLola, quedan, alVolver, mensajeFin, leeFin };
})();
if (typeof module !== 'undefined') module.exports = PP_PVP_REGLAS;
