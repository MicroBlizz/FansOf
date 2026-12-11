// Fans of Pop · AVANCE POR DIFICULTAD en el juego (tarea 809, ADR 402): lo que enchufa la pieza PP_AVANCE (avance-reglas.js) a la partida PP_P.
// · ppAvanceEstado(src): el estado puesto al día, con caché (ver abajo); ppAvanceOlvida() la vacía.
// · ppAvanceCfg(): los niveles de cada mundo y el tramo del Jardín (el mayor nivel de PP_CFG.primeros.cosas), calculados.
// · ppAvanceGana(d, g): apunta una victoria con PP_AVANCE.gana y devuelve { nuevo, saltado?, abre } (con el flag `pop-avance-dificultad`, ppAvanceDificultad en entorno.js).
// · ppMundoAbierto(): el mundo que cuentan los lectores de «por dónde vas» (cámara, regiones, Memoria, historia…): con el flag, el más alto abierto en cualquier
//   dificultad (PP_AVANCE.abierto); sin él, el mundo del nivel global de siempre. ppMundoAlcanzado(m): ¿el mundo m ya se ha alcanzado? Mismo criterio.
// · ppAvancePrimeros(): los niveles ganados que miran los primeros pasos; con el flag, pasado el tramo, los nuevos de cualquier dificultad.
// · ppHayCamino() / ppNivelPortada(): la portada («Vas por el nivel N» y SEGUIR) y las Opciones (EMPEZAR DE NUEVO), con el mismo criterio.
// · ppAvancePosicion(src): el mundo y nivel (base 0) que se mandan a los amigos con el flag: el mundo más alto abierto y el avance más largo en él.
// · ppAvanceSaltaJefe(m) / ppAvanceAplica(e): saltar el jefe con perlas (js/comun/camino/saltar-jefe-juego.js).
'use strict';
const ppAvanceCfg = () => ({ niveles: PP_MUNDOS.map(m => m.niveles), tramo: Math.max(...Object.values(PP_CFG.primeros.cosas).map(c => c.nivel)) });
// el estado que entiende PP_AVANCE, ya puesto al día (migra solo añade). Con caché por partida (el mapa lo pide varias veces por fotograma):
// vale mientras sea el mismo objeto `src` y sus campos (nivel, abierto y las referencias de fac, dif, pes y pendientes) no cambien. Se invalida solo cuando
// cambia alguno de ellos (ppAvanceAplica pone referencias nuevas, ppSigueCamino/ppNuevaRuta crean otro PP_P). Quien edite dif/pes/fac EN SITIO debe llamar a ppAvanceOlvida().
const PP_AVANCE_CACHE = { m: new WeakMap() };
const ppAvanceOlvida = () => (PP_AVANCE_CACHE.m = new WeakMap());
const ppAvanceEstado = (src = PP_P) => {
  const { nivel, fac, dif, pes, abierto, pendientes } = src, clave = [nivel, abierto, fac, dif, pes, pendientes];
  const hit = PP_AVANCE_CACHE.m.get(src);
  if (hit && hit.clave.every((v, i) => v === clave[i])) return hit.e;
  const e = PP_AVANCE.migra({ nivel, fac, dif, pes, abierto, pendientes }, ppAvanceCfg());
  PP_AVANCE_CACHE.m.set(src, { clave, e });
  return e;
};
// vuelca en la partida el estado nuevo (sin tocar estrellas, equipo ni lo demás)
const ppAvanceAplica = e => { ppAvanceOlvida(); Object.assign(PP_P, { nivel: e.nivel, fac: e.fac, dif: e.dif || {}, pes: e.pes || {}, abierto: e.abierto, pendientes: e.pendientes || [] }); };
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
// la partida abierta o, en la portada, la guardada (null si no hay camino empezado)
const ppAvanceFuente = () => PP_P || (SAVE.run && SAVE.run.v === 2 ? SAVE.run : null);
function ppMundoAbierto() {
  if (ppAvanceDificultad()) { const f = ppAvanceFuente(); return f ? PP_AVANCE.abierto(ppAvanceEstado(f)) : 0; }
  return ppMundoDe(Math.min(PP_P ? PP_P.nivel : (SAVE.run && SAVE.run.nivel) || 0, PP_TOTAL_NIVELES - 1))[0];
}
const ppMundoAlcanzado = m => (ppAvanceDificultad() ? m <= ppMundoAbierto() : PP_P.nivel >= ppInicioMundo(m));
// el nivel global donde empieza el mundo abierto (lo que pide la Memoria: qué mundos se ven)
const ppNivelAbierto = () => PP_AVANCE.inicio(ppAvanceCfg(), ppMundoAbierto());
// los niveles ganados para los primeros pasos: dentro del tramo, el camino fácil de siempre; pasado el tramo, los nuevos de cualquier dificultad
function ppAvancePrimeros(nivel, src) {
  if (!ppAvanceDificultad() || !src) return nivel;
  const e = ppAvanceEstado(src);
  return PP_AVANCE.tramoHecho(e, ppAvanceCfg()) ? PP_AVANCE.ganados(e) : nivel;
}
function ppAvancePosicion(src) {
  const l = PP_AVANCE.masLejos(ppAvanceEstado(src), ppAvanceCfg());
  return { mundo: l.mundo, nivel: Math.min(l.nivel, PP_MUNDOS[l.mundo].niveles - 1) };   // acabado el mundo, se queda en su último nivel
}
// la portada: ¿hay camino empezado? y por qué nivel (1 a N) va; con el flag, cuenta cualquier dificultad (el más lejos del mundo más alto abierto)
function ppHayCamino() {
  if (!ppAvanceDificultad()) return !!(SAVE.run && SAVE.run.nivel > 0);
  const f = ppAvanceFuente();
  return !!f && PP_AVANCE.ganados(ppAvanceEstado(f)) > 0;
}
function ppNivelPortada() {
  if (!ppAvanceDificultad()) return SAVE.run.nivel + 1;
  const l = PP_AVANCE.masLejos(ppAvanceEstado(ppAvanceFuente()), ppAvanceCfg());
  return PP_AVANCE.inicio(ppAvanceCfg(), l.mundo) + l.nivel + 1;
}
