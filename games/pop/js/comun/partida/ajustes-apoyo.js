// Fans of Pop · AJUSTES DE LAS OFERTAS DE APOYO (tarea 415, ADR 401): el Pack Fundador, «Sin anuncios» y «Invita a un café». Van aparte de
// js/comun/partida/ajustes.js, que ya no cabe, y se cuelgan de PP_CFG como el resto. Los productos son los de servidor/305 y play-productos.json.
// · fundadorHasta: la fecha ISO (AAAA-MM-DD) en que el Pack Fundador deja de salir; null = aún sin saber (la ventana dice «Solo mientras dure el lanzamiento»).
// Las reglas están en js/comun/tienda/apoyo-reglas.js y las pantallas en js/comun/tienda/apoyo-juego.js.
'use strict';
PP_CFG.apoyo = Object.freeze({
  fundador: Object.freeze({ id: 'pop_fundador', precio: '4,99 €', perlas: 100, infinitas: 120, bandeja: 'fundador', oferta: 'fundador' }),
  sinAnuncios: Object.freeze({ id: 'pop_sin_anuncios', precio: '4,99 €', derecho: 'sin-anuncios' }),
  cafe: Object.freeze({ id: 'pop_cafe', precio: '1,99 €', pegatina: 'cafe' }),
  cafeChurros: Object.freeze({ id: 'pop_cafe_churros', precio: '4,99 €', pegatina: 'churros' }),
  fundadorHasta: null,
  // el texto de cada café: se enseña al elegirlo y Lola lo dice al comprarlo (Pepins, 10-12-2026)
  gracias: Object.freeze({
    cafe: 'Con tu café nos ayudas a mantener los servidores y a crear más juegos. ¡Muchas gracias!',
    churros: '¡Vaya desayuno! Con tus churros mantenemos los servidores encendidos, hacemos mundos nuevos y seguimos creando juegos. Todo el equipo de Fans Of te da las gracias.',
  }),
});
