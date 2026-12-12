// Fans Of · /gestion · FLUJO · dominio · DUELO (tarea 837): la tarjeta «El duelo de la semana». De las filas de gestion_flujo_personas (SQL 239/240) y de las
// tareas hechas con grafo de gestion_flujo_grandes (SQL 247) saca, para Pepins y Arkioner: lo hecho esta semana (el duelo, quién va por delante), el ritmo contra
// la semana pasada hasta el mismo día, su mejor semana (récord), la racha de días seguidos con tareas hechas y su tarea estrella de la semana (la que más pasos
// de grafo tenía). Funciones PURAS (sin pantalla, red ni reloj). Cuelga de FLUJO (dominio/flujo.js y personas.js, cargados antes).
'use strict';
FLUJO.duelo = (() => {
  const DIA = 86400000;
  const numero = x => (Number.isFinite(Number(x)) ? Number(x) : 0);
  const diasEntre = (a, b) => Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / DIA);
  const clavePorDia = f => `${f.getFullYear()}-${f.getMonth() + 1}-${f.getDate()}`;
  const claveSemana = f => clavePorDia(FLUJO.lunesDe(f));
  const claveDeTarea = t => (t.juego ? String(t.juego) : FLUJO.SIN_JUEGO);

  // Lo hecho por cada día y por cada semana de UNA persona: { dias: Map(día → hechas), semanas: Map(lunes → hechas) }
  function agrupa(filas, id) {
    const dias = new Map(), semanas = new Map();
    filas.filter(f => f.responsable === id && numero(f.hechas) > 0).forEach(f => {
      const n = numero(f.hechas), d = clavePorDia(f.fecha), s = claveSemana(f.fecha);
      dias.set(d, (dias.get(d) || 0) + n); semanas.set(s, (semanas.get(s) || 0) + n);
    });
    return { dias, semanas };
  }
  // Días seguidos con algo hecho hasta hoy; si hoy aún no hay nada, no se rompe: cuenta desde ayer
  function racha(dias, ahora) {
    let dia = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    if (!dias.has(clavePorDia(dia))) dia.setDate(dia.getDate() - 1);
    let n = 0;
    while (dias.has(clavePorDia(dia))) { n += 1; dia.setDate(dia.getDate() - 1); }
    return n;
  }
  // Lo hecho esta semana y lo hecho la semana pasada hasta el mismo día de la semana (para que el lunes no parezca un bajón)
  function ritmo(filas, id, ahora) {
    const lunes = FLUJO.lunesDe(ahora), llevaDias = diasEntre(lunes, ahora);
    let esta = 0, pasada = 0;
    filas.filter(f => f.responsable === id).forEach(f => {
      const desdeLunes = diasEntre(lunes, f.fecha), n = numero(f.hechas);
      if (desdeLunes >= 0 && desdeLunes <= llevaDias) esta += n;
      else if (desdeLunes >= -7 && desdeLunes <= llevaDias - 7) pasada += n;
    });
    return { esta, pasada, delta: esta - pasada };
  }
  // La tarea hecha esta semana con más pasos de grafo de esa persona, o null
  function estrella(tareas, id, ahora, clave) {
    const lunes = FLUJO.lunesDe(ahora).getTime();
    const suyas = (Array.isArray(tareas) ? tareas : []).filter(t => t && t.responsable === id && numero(t.nodos) > 0 && (!clave || claveDeTarea(t) === clave)
      && t.hecha && new Date(t.hecha).getTime() >= lunes && new Date(t.hecha).getTime() <= ahora.getTime());
    if (!suyas.length) return null;
    const t = suyas.reduce((a, b) => (numero(b.nodos) > numero(a.nodos) || (numero(b.nodos) === numero(a.nodos) && b.id < a.id) ? b : a));
    return { id: t.id, nombre: String(t.nombre || `Tarea ${t.id}`), nodos: numero(t.nodos) };
  }
  // Una persona entera
  function deUno(p, filas, tareas, ahora, clave) {
    const { dias, semanas } = agrupa(filas, p.id), r = ritmo(filas, p.id, ahora);
    const record = Math.max(0, ...semanas.values());
    return { id: p.id, nombre: p.nombre, semana: r.esta, pasada: r.pasada, delta: r.delta, racha: racha(dias, ahora), record,
      esRecord: r.esta > 0 && r.esta >= record, estrella: estrella(tareas, p.id, ahora, clave) };
  }

  // Todo lo de la tarjeta: `gente` (por persona), `lider` ('pepins', 'arkioner' o '' si empatan o no hay nada) y `pctPepins` (el trozo de la barra partida, 50 si no hay nada)
  function resumen(dias, tareas, ahora, clave = '') {
    const filas = FLUJO.personas.filas(dias, clave).filter(f => diasEntre(f.fecha, ahora) >= 0);
    const gente = FLUJO.personas.GENTE.map(p => deUno(p, filas, tareas, ahora, clave));
    const [a, b] = gente, total = a.semana + b.semana;
    const lider = a.semana === b.semana ? '' : (a.semana > b.semana ? a.id : b.id);
    return { gente, lider, pctPepins: total ? Math.round(100 * a.semana / total) : 50, total };
  }
  return Object.freeze({ racha, ritmo, estrella, resumen });
})();
