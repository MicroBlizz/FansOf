// Fans of Pop · BARRA DE 3 ESTRELLAS DE UN DUELO (dominio puro; tarea 486): se vacía sola durante tus turnos, cada error le quita un trozo de golpe
// y ganando nunca bajas de 1. Estado inmutable { gastado, errores, seg, trozo }: `seg` = segundos de tu turno que cuesta vaciar UNA estrella,
// `trozo` = estrellas que quita un error. Cada función devuelve un estado nuevo; ninguna muta. Sin reloj: el tiempo entra como `dt` en segundos.
'use strict';
const PP_DUELO_ESTRELLAS = Object.freeze((() => {
  const MAX = 3, MIN = 1;
  const recorta = v => Math.min(MAX, Math.max(MIN, v));
  function crea({ seg, trozo } = {}) {
    if (!(seg > 0)) throw new Error('duelo-estrellas: seg debe ser mayor que 0');
    return Object.freeze({ gastado: 0, errores: 0, seg, trozo: trozo === undefined ? 1 : trozo });
  }
  // dt negativo, NaN o 0 no cambian nada (se devuelve el mismo estado)
  const avanza = (e, dt) => (dt > 0 ? Object.freeze({ ...e, gastado: e.gastado + dt }) : e);
  const error = e => Object.freeze({ ...e, errores: e.errores + 1 });
  const valor = e => recorta(MAX - e.gastado / e.seg - e.errores * e.trozo);
  const estrellas = e => Math.min(MAX, Math.max(MIN, Math.ceil(valor(e))));
  // segundos de tu turno que quedan antes de perder la estrella que está en juego (null con 1: esa no se pierde nunca)
  const queda = e => { const v = valor(e); return v <= MIN ? null : (v - (Math.ceil(v) - 1)) * e.seg; };
  // para el Deshacer: vuelve a los errores de la foto
  const quita = (e, errores) => Object.freeze({ ...e, errores: Math.max(0, errores) });
  const segPorEstrella = (burbujas, cfg) => Math.max(1, Math.round(cfg.base + cfg.porBurbuja * burbujas));
  return { crea, avanza, error, valor, estrellas, queda, quita, segPorEstrella };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_ESTRELLAS;
