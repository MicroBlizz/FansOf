// Fans of Pop · RAID, el RANKING (dominio puro, tarea 489, Pepins 30-11-2026): quién ha hecho más pops y quién más daño al jefe en una raid.
// Las mismas reglas que servidor/216-pop-raid-ranking.sql (lo usa el servidor de mentira, js/modos/raid/adaptadores/servidor-local.js): salen los que
// tienen más de 0, de más a menos; a igualdad, por su id (un orden fijo). Los `tope` primeros, tu fila y cuántos hay.
// · ordena(jugadores, yo, tope) → { lista: [{ puesto, nombre, puntos, yo }], yo (tu fila o null), total }. jugadores = [{ usuario, nombre,
//   puntos }].
'use strict';
const PP_RAID_RANKING = (() => {
  const antes = (a, b) => b.puntos - a.puntos || (a.usuario < b.usuario ? -1 : a.usuario > b.usuario ? 1 : 0);
  function ordena(jugadores, yo, tope = 50) {
    const filas = jugadores.filter(j => j.puntos > 0).sort(antes)
      .map((j, i) => ({ puesto: i + 1, nombre: j.nombre, puntos: j.puntos, yo: j.usuario === yo }));
    return { lista: filas.slice(0, tope), yo: filas.find(f => f.yo) || null, total: filas.length };
  }
  return Object.freeze({ ordena });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_RANKING;
