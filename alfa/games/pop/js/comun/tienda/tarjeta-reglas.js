// Fans of Pop · REGLAS DE LA TARJETA DE 30 DÍAS (dominio puro; tarea 971, ADR 458). Sin SAVE, reloj, azar, DOM ni textos. Los días y las
// perlas pendientes los cuenta el servidor (pop_tarjeta, servidor/344); aquí se lee lo que contesta y se decide qué se enseña.
// · lee(t): la tarjeta del servidor, limpia { dia, dias, alDia, pendientes, comprable }, o null si no hay o llega mal escrita.
// · vieja(sabe, usuario, hoy): hay que volver a preguntar (nunca se preguntó, era de otra cuenta o de otro día).
// · total(cfg): todas las perlas que da una tarjeta.
// · quedan(t): los días de la tarjeta activa que faltan, contando hoy.
// · tachados(t): hasta qué día del calendario está todo cobrado o perdido; sin tarjeta, ninguno.
// · casilla(t, d): cómo sale el día d: 'cobrado' (tachado), 'perdido' (borde de rayitas) o ''.
// · enTienda(e): 'comprar', 'activa' o null (no sale). Solo adultos y con la tarjeta abierta. `sabido` es que el servidor ha contestado
//   (sin cuenta se puede comprar igual: al pulsar se pide la cuenta); con cuenta y sin respuesta no sale, para no vender dos veces.
// · avisa(t, vista, hoy): la ventana diaria sale sola si hay perlas pendientes y hoy no ha salido aún.
'use strict';
const PP_TARJETA_R = Object.freeze((() => {
  const entero = (n, min) => Number.isInteger(n) && n >= min;
  function lee(t) {
    if (!t || typeof t !== 'object' || !entero(t.dia, 1) || !entero(t.dias, t.dia) || !entero(t.al_dia, 1) || !entero(t.pendientes, 0)) return null;
    const perdidos = Object.freeze(Array.isArray(t.perdidos) ? t.perdidos.filter(d => entero(d, 1)) : []);   // un servidor sin el 346 no los manda
    return Object.freeze({ dia: t.dia, dias: t.dias, alDia: t.al_dia, pendientes: t.pendientes, comprable: t.comprable === true, perdidos });
  }
  const vieja = (sabe, usuario, hoy) => !!usuario && (!sabe || sabe.usuario !== usuario || sabe.hoy !== hoy);
  // días que faltan para poder comprar otra, contando hoy (el servidor no vende mientras dura); acabada o sin tarjeta, ninguno
  const quedan = t => (t && !t.comprable ? t.dias - t.dia + 1 : 0);
  const total = cfg => cfg.perlas + cfg.alDia * cfg.dias;
  // los días ya cobrados, que salen tachados en el calendario: los que han pasado menos los que quedan por recoger
  const tachados = t => (t ? Math.max(0, t.dia - Math.ceil(t.pendientes / t.alDia)) : 0);
  // cómo sale el día `d` del calendario: 'perdido' (ya no se cobra), 'cobrado' (tachado) o '' (por cobrar o por llegar)
  function casilla(t, d) {
    if (t && t.perdidos && t.perdidos.includes(d)) return 'perdido';
    return d <= tachados(t) ? 'cobrado' : '';
  }
  function enTienda({ abierta, menor, conCuenta, sabido, tarjeta }) {
    if (!abierta || menor || (conCuenta && !sabido)) return null;
    // acabada y con perlas por recoger: primero se recogen
    return tarjeta && (!tarjeta.comprable || tarjeta.pendientes > 0) ? 'activa' : 'comprar';
  }
  const avisa = (t, vista, hoy) => !!t && t.pendientes > 0 && vista !== hoy;
  return { lee, vieja, total, quedan, tachados, casilla, enTienda, avisa };
})());
if (typeof module !== 'undefined') module.exports = PP_TARJETA_R;
