// Fans Of · /gestion · FLUJO · dominio · GRANDES (tarea 593): la tarjeta «Las tareas más grandes». De las tareas hechas con grafo que da
// gestion_flujo_grandes (SQL 247: id, nombre, responsable, juego, nodos y cuándo pasó a «hecho»), saca las que más pasos (nodos) tienen, de mayor a
// menor, y el total de pasos y de tareas de Pepins y de Arkioner. Sigue el juego elegido en el Flujo. Funciones PURAS (sin pantalla, red ni reloj).
// Cuelga de FLUJO (dominio/flujo.js, cargado antes).
'use strict';
FLUJO.grandes = (() => {
  const CUANTAS = 10;
  const GENTE = Object.freeze(['pepins', 'arkioner']);
  const lista = x => (Array.isArray(x) ? x : []);
  const entero = x => (Number.isInteger(Number(x)) && Number(x) > 0 ? Number(x) : 0);
  const claveDe = t => (t.juego ? String(t.juego) : FLUJO.SIN_JUEGO);

  // Las tareas válidas (con número y al menos un paso) del juego elegido ('' = todos), ya limpias
  function filas(tareas, clave) {
    return lista(tareas).filter(t => t && entero(t.id) && entero(t.nodos) && (!clave || claveDe(t) === clave))
      .map(t => ({ id: entero(t.id), nombre: String(t.nombre || `Tarea ${t.id}`), responsable: GENTE.includes(t.responsable) ? t.responsable : '', nodos: entero(t.nodos) }));
  }
  // Más pasos primero; a igualdad, la de número más bajo (la más antigua)
  const orden = (a, b) => b.nodos - a.nodos || a.id - b.id;

  // Todo lo de la tarjeta: `ranking` (las `cuantas` primeras, con su puesto), `gente` (por persona: pasos y tareas) y `max` (los pasos de la primera)
  function resumen(tareas, clave = '', cuantas = CUANTAS) {
    const todas = filas(tareas, clave).sort(orden);
    const ranking = todas.slice(0, cuantas).map((t, i) => ({ ...t, puesto: i + 1 }));
    const gente = GENTE.map(id => {
      const suyas = todas.filter(t => t.responsable === id);
      return { id, pasos: suyas.reduce((s, t) => s + t.nodos, 0), tareas: suyas.length };
    });
    return { ranking, gente, max: ranking.length ? ranking[0].nodos : 0 };
  }

  return Object.freeze({ CUANTAS, GENTE, filas, resumen });
})();
