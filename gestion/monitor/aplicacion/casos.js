// Fans Of · /gestion · MONITOR · aplicación · CASOS: lo que se le puede pedir a la monitorización: `cargar` (pedir gestion_monitor y pasarlo por MONITOR.resumen con la hora que dé `ahora`)
// y `mandarARefinar` (la tarea del tablero de un tramo o de los fallos de un juego: la que ya hay, o una nueva en «En refinamiento»). Habla con fuera por dos PUERTOS, nunca por la red:
//   repositorio = { pedir(dias) → Promise<{ ok, desde, tramos, raros, errores, versiones } | { ok:false, motivo }> }          (adaptadores/repositorio.js)
//   tablero     = { lista() → Promise<tarea[]>, guardar(tarea) → Promise<{ok, id?, motivo?}>, mover(id, estado, nota) → Promise<{ok, motivo?}>, reacciones?() → Promise<{ quien }> }
//               (el repositorio del tablero: TABLERO.repositorioServidor)
// Todo devuelve resultados con nombre ({ ok, valor } o { ok:false, error, datos }), nunca una excepción por algo que el servidor rechaza o una red caída.
'use strict';
MONITOR.ok = valor => ({ ok: true, valor });
MONITOR.error = (error, datos) => ({ ok: false, error, datos });
MONITOR.casos = ({ repositorio, tablero, ahora }) => {
  const PERSONAS = ['arkioner', 'pepins'];   // quienes pueden ser responsables en el tablero (ADR 154)
  const sinFuncion = e => /Could not find the function|PGRST202/.test(String((e && e.message) || e));
  const falla = e => MONITOR.error(sinFuncion(e) ? 'sin-funcion' : 'sin-servidor', { causa: e });

  // La persona de /gestion si es Arkioner o Pepins; si no se sabe o es otra, nadie (la tarea nace sin responsable)
  async function quienSoy() {
    if (!tablero.reacciones) return null;
    try {
      const r = await tablero.reacciones();
      const q = String((r && r.quien) || '').toLowerCase();
      return PERSONAS.includes(q) ? q : null;
    } catch (e) { return null; }
  }
  // Las tareas del tablero para saber cuáles ya existen; si no se pueden leer, la causa va aparte y el llamador decide
  async function tareasDelTablero() {
    try { const t = await tablero.lista(); return Array.isArray(t) ? { tareas: t } : { causa: new Error('respuesta-inesperada') }; } catch (e) { return { causa: e }; }
  }
  // Crear la tarea (nace en Ideas) y llevarla a «En refinamiento»; si no se pudo mover, queda creada y se dice
  async function creaYRefina(juego, fila) {
    const quien = await quienSoy();
    const texto = MONITOR.textoTarea(juego, fila);
    let g;
    try { g = await tablero.guardar({ ...texto, juego, prioridad: 'normal', responsable: quien, pedida_por: quien }); } catch (e) { return falla(e); }
    if (!g || !g.ok) return MONITOR.error('rechazada', { motivo: (g && g.motivo) || 'rechazado' });
    const nueva = { id: g.id, titulo: texto.titulo, estado: 'idea' };
    try {
      const m = await tablero.mover(g.id, 'refinando', null);
      if (m && m.ok) nueva.estado = 'refinando';
    } catch (e) { /* queda en Ideas: el resultado lo dice con `movida: false` */ }
    return MONITOR.ok({ tarea: nueva, creada: true, movida: nueva.estado === 'refinando' });
  }
  return {
    // Resultado: { filas (MONITOR.resumen), datos (lo del servidor, para los raros y los errores), tareas (las del tablero; [] si no se pudieron leer), sinTareas }
    async cargar(dias = 14) {
      let datos;
      try { datos = await repositorio.pedir(dias); } catch (e) { return falla(e); }
      if (!datos || datos.ok !== true) return MONITOR.error(datos && datos.motivo === 'token' ? 'sin-acceso' : 'rechazada', { motivo: datos && datos.motivo });
      const t = await tareasDelTablero();
      return MONITOR.ok({ filas: MONITOR.resumen(datos, ahora()), datos, tareas: t.tareas || [], sinTareas: !t.tareas });
    },
    // fila: un tramo de MONITOR.resumen o, sin `tramo`, el veredicto de fallos del juego. Resultado: { tarea, creada, movida } o el error
    async mandarARefinar(juego, fila) {
      const t = await tareasDelTablero();
      if (!t.tareas) return falla(t.causa);   // sin saber lo que hay no se crea nada: podría duplicarse
      const hecha = MONITOR.tareaAbierta(t.tareas, juego, fila.tramo ?? 'fallos');
      return hecha ? MONITOR.ok({ tarea: hecha, creada: false, movida: true }) : creaYRefina(juego, fila);
    },
  };
};
