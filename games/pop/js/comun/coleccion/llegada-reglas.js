// Fans of Pop · LA LLEGADA DEL EQUIPO (dominio; tarea 1046): los compañeros empiezan en el mundo 2. En el Jardín no hay amigos atrapados: al
// ganar o saltar a su jefe llegan los que falten de estos tres, y los dos que ayudan en Niveles entran en el equipo si hay sitio. Sin SAVE,
// reloj, azar ni DOM: usa las reglas de la colección (coleccion.js). La pantalla y la partida, en llegada-juego.js.
'use strict';
const PP_LLEGADA = (() => {
  const IDS = Object.freeze(['becario', 'bunny', 'cofre']), EQUIPO = Object.freeze(['becario', 'bunny']);
  // { estado: la colección con los que faltaban, llegan: sus ids }; quien ya tenía uno lo conserva, sin copia
  function entrega(cole) {
    let estado = cole;
    const llegan = IDS.filter(id => !cole.tiene[id]);
    for (const id of llegan) {
      estado = PP_COLE.gana(estado, id).estado;
      const puesto = EQUIPO.includes(id) ? PP_COLE.pon(estado, 'N', id) : null;
      if (puesto && puesto.ok) estado = puesto.estado;
    }
    return Object.freeze({ estado, llegan: Object.freeze(llegan) });
  }
  return Object.freeze({ IDS, EQUIPO, entrega });
})();
