// Fans of Pop · AVANCE POR DIFICULTAD en el juego (tarea 809, ADR 402): lo que enchufa la pieza PP_AVANCE (avance-reglas.js) a la partida PP_P.
// · ppAvanceCfg(): los niveles de cada mundo y el tramo del Jardín (el mayor nivel de PP_CFG.primeros.cosas), calculados.
// · ppAvanceGana(d, g): apunta una victoria con PP_AVANCE.gana y devuelve { nuevo, saltado?, abre } (con el flag `pop-avance-dificultad`, ppAvanceDificultad en entorno.js).
// · ppAvanceSaltaJefe(m) / ppAvanceAplica(e): saltar el jefe con perlas (js/comun/camino/saltar-jefe-juego.js).
'use strict';
const ppAvanceCfg = () => ({ niveles: PP_MUNDOS.map(m => m.niveles), tramo: Math.max(...Object.values(PP_CFG.primeros.cosas).map(c => c.nivel)) });
// el estado que entiende PP_AVANCE, ya puesto al día (migra solo añade)
const ppAvanceEstado = () => {
  const { nivel, fac, dif, pes, abierto, pendientes } = PP_P;
  return PP_AVANCE.migra({ nivel, fac, dif, pes, abierto, pendientes }, ppAvanceCfg());
};
// vuelca en la partida el estado nuevo (sin tocar estrellas, equipo ni lo demás)
const ppAvanceAplica = e => { Object.assign(PP_P, { nivel: e.nivel, fac: e.fac, dif: e.dif || {}, pes: e.pes || {}, abierto: e.abierto, pendientes: e.pendientes || [] }); };
// una victoria en el nivel global g del modo d.dif: el mundo y el nivel dentro del mundo salen de ppMundoDe
function ppAvanceGana(d, g) {
  const [m, l] = ppMundoDe(g);
  const r = PP_AVANCE.gana(ppAvanceEstado(), ppAvanceCfg(), m, d.dif || 0, l);
  ppAvanceAplica(r.e);
  return { nuevo: r.nuevo, ...(r.saltado ? { saltado: true } : {}), abre: r.abre };
}
// el estado tras saltar el jefe del mundo m, o null si no se puede (no se toca la partida hasta pagar)
function ppAvanceSaltaJefe(m) {
  const e = ppAvanceEstado(), r = PP_AVANCE.saltaJefe(e, ppAvanceCfg(), m);
  return r.e === e ? null : r.e;
}
