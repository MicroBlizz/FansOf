// Fans Of · /gestion · FLUJO · dominio · PERSONAS (tarea 554): la tarjeta «Lo que hizo cada uno». De las filas de gestion_flujo_personas (SQL 239: por día,
// responsable y juego, cuántas tareas pasaron a «hecho» y cuántos movimientos hubo) y una fecha `ahora`, saca las tareas hechas de Pepins y de Arkioner en
// cada una de las últimas 8 semanas, y de esta semana y la pasada, más los días de esta semana con algún movimiento en sus tareas. Funciones PURAS (sin
// pantalla, red ni reloj). Cuelga de FLUJO (dominio/flujo.js, cargado antes). El día llega como 'AAAA-MM-DD' en hora de Madrid y se lee como día local.
'use strict';
FLUJO.personas = (() => {
  const GENTE = Object.freeze([Object.freeze({ id: 'pepins', nombre: 'Pepins' }), Object.freeze({ id: 'arkioner', nombre: 'Arkioner' })]);
  const SEMANAS = 8;
  const lista = x => (Array.isArray(x) ? x : []);
  const numero = x => (Number.isFinite(Number(x)) ? Number(x) : 0);

  // 'AAAA-MM-DD' → la fecha local a las 00:00, o null si no lo es
  function diaDe(texto) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(texto || ''));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  }
  // Las filas del juego elegido ('' = todos; FLUJO.SIN_JUEGO = las que no tienen) con su día ya leído
  function filas(dias, clave) {
    return lista(dias).map(f => ({ ...f, fecha: diaDe(f && f.dia) }))
      .filter(f => f.fecha && (!clave || (f.juego ? String(f.juego) : FLUJO.SIN_JUEGO) === clave));
  }
  // Cuántas semanas atrás cae `fecha` respecto del lunes de `ahora` (0 = esta; negativo = futuro)
  const semanasAtras = (fecha, lunes) => Math.floor((lunes.getTime() - FLUJO.lunesDe(fecha).getTime()) / (7 * 86400000) + 0.5);

  // Todo lo de la tarjeta: `semanas` (de la más vieja a esta, con lo hecho por cada persona), `gente` (por persona: esta semana, la pasada y días con
  // movimiento) y `diasSemana`
  function resumen(dias, ahora, clave = '') {
    const lunes = FLUJO.lunesDe(ahora), L = filas(dias, clave);
    const semanas = Array.from({ length: SEMANAS }, (_, i) => {
      const atras = SEMANAS - 1 - i, ini = new Date(lunes); ini.setDate(ini.getDate() - 7 * atras);
      const s = { etiqueta: FLUJO.etiquetaDia(ini), actual: atras === 0 };
      GENTE.forEach(p => { s[p.id] = 0; });
      return s;
    });
    const diasConMovimiento = {};
    GENTE.forEach(p => { diasConMovimiento[p.id] = new Set(); });
    L.forEach(f => {
      if (!diasConMovimiento[f.responsable]) return;   // solo Pepins y Arkioner
      const atras = semanasAtras(f.fecha, lunes);
      if (atras < 0 || atras >= SEMANAS) return;
      semanas[SEMANAS - 1 - atras][f.responsable] += numero(f.hechas);
      if (atras === 0 && numero(f.movs) > 0) diasConMovimiento[f.responsable].add(f.dia);
    });
    const gente = GENTE.map(p => ({ id: p.id, nombre: p.nombre, hechas: semanas[SEMANAS - 1][p.id], pasada: semanas[SEMANAS - 2][p.id], dias: diasConMovimiento[p.id].size }));
    return { semanas, gente, diasSemana: (ahora.getDay() + 6) % 7 + 1 };   // diasSemana: los días que lleva esta semana, contando hoy
  }

  return Object.freeze({ GENTE, SEMANAS, diaDe, filas, resumen });
})();
