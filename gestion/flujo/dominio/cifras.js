// Fans Of · /gestion · FLUJO · dominio · CIFRAS (tarea 837): la tarjeta «Cifras de cada uno». De las filas de gestion_flujo_cifras (SQL 321: por responsable y
// juego, tareas hechas y abiertas, urgentes, con grafo y suma de días que tardaron y de cuántas se suman) saca, por persona, esas cifras y los días medios por tarea; y de las de
// gestion_flujo_personas (SQL 239/240), en qué juegos ha hecho cada uno más tareas. Sigue el juego elegido en las cifras de cada uno; «por juego» enseña siempre
// los más trabajados. Funciones PURAS (sin pantalla, red ni reloj). Cuelga de FLUJO (dominio/flujo.js y personas.js, cargados antes).
'use strict';
FLUJO.cifras = (() => {
  const CUANTOS_JUEGOS = 6;
  const numero = x => (Number.isFinite(Number(x)) ? Number(x) : 0);
  const claveDe = f => (f && f.juego ? String(f.juego) : FLUJO.SIN_JUEGO);
  const redondea = x => Math.round(x * 10) / 10;

  // Las cifras de una persona: suma las filas de su juego elegido ('' = todos)
  function deUno(p, filas, clave) {
    const s = { hechas: 0, abiertas: 0, urgentes: 0, conGrafo: 0, dias: 0, conDias: 0 };
    filas.filter(f => f && f.responsable === p.id && (!clave || claveDe(f) === clave)).forEach(f => {
      s.hechas += numero(f.hechas); s.abiertas += numero(f.abiertas); s.urgentes += numero(f.urgentes);
      s.conGrafo += numero(f.con_grafo); s.dias += numero(f.dias); s.conDias += numero(f.con_dias);
    });
    return { id: p.id, nombre: p.nombre, hechas: s.hechas, abiertas: s.abiertas, urgentes: s.urgentes, conGrafo: s.conGrafo, diasMedios: s.conDias ? redondea(s.dias / s.conDias) : 0 };
  }
  // Los juegos con más tareas hechas (de las dos personas juntas), cada uno con lo de Pepins y lo de Arkioner
  function porJuego(dias) {
    const juegos = new Map();
    FLUJO.personas.filas(dias, '').forEach(f => {
      if (!FLUJO.personas.GENTE.some(p => p.id === f.responsable)) return;
      const k = claveDe(f), j = juegos.get(k) || { clave: k, pepins: 0, arkioner: 0 };
      j[f.responsable] += numero(f.hechas); juegos.set(k, j);
    });
    return [...juegos.values()].map(j => ({ ...j, total: j.pepins + j.arkioner })).filter(j => j.total > 0)
      .sort((a, b) => b.total - a.total || (a.clave < b.clave ? -1 : 1)).slice(0, CUANTOS_JUEGOS);
  }

  // Todo lo de la tarjeta: `gente` (cifras por persona), `juegos` (los más trabajados) y `max` (lo hecho en el primero, para las barras)
  function resumen(filas, dias, clave = '') {
    const lista = Array.isArray(filas) ? filas : [], juegos = porJuego(dias);
    return { gente: FLUJO.personas.GENTE.map(p => deUno(p, lista, clave)), juegos, max: juegos.length ? juegos[0].total : 0 };
  }
  return Object.freeze({ CUANTOS_JUEGOS, resumen, porJuego });
})();
