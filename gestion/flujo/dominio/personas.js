// Fans Of · /gestion · FLUJO · dominio · PERSONAS (tareas 554 y 564): la tarjeta «Lo que hizo cada uno». De las filas de gestion_flujo_personas (SQL 239:
// por día, responsable y juego, cuántas tareas pasaron a «hecho» y cuántos movimientos hubo), una fecha `ahora` y un PERIODO (días, semanas, meses o
// años), saca las tareas hechas de Pepins y de Arkioner en cada tramo (los últimos 7 días, 8 semanas, 6 meses o 5 años), las de este tramo y el anterior,
// y los días de este tramo con algún movimiento en sus tareas. Funciones PURAS (sin pantalla, red ni reloj). Cuelga de FLUJO (dominio/flujo.js, cargado
// antes). El día llega como 'AAAA-MM-DD' en hora de Madrid y se lee como día local.
'use strict';
FLUJO.personas = (() => {
  const GENTE = Object.freeze([Object.freeze({ id: 'pepins', nombre: 'Pepins' }), Object.freeze({ id: 'arkioner', nombre: 'Arkioner' })]);
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DIA = 86400000;
  const lista = x => (Array.isArray(x) ? x : []);
  const numero = x => (Number.isFinite(Number(x)) ? Number(x) : 0);
  const soloDia = f => new Date(f.getFullYear(), f.getMonth(), f.getDate());
  const diasEntre = (a, b) => Math.round((soloDia(b) - soloDia(a)) / DIA);   // redondea: un cambio de hora no descuadra el día

  // Cada periodo: cuántos tramos enseña, cuántos tramos atrás cae una fecha (0 = el de `ahora`; negativo = futuro), dónde empieza el tramo `atras`
  // y su etiqueta, cómo se llama el tramo actual en las barras y cuántos días lleva contando hoy
  const PERIODOS = Object.freeze({
    dia: Object.freeze({
      tramos: 7, atras: (f, ahora) => diasEntre(f, ahora),
      inicio: (ahora, n) => new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - n),
      etiqueta: d => String(d.getDate()), actual: 'Hoy', diasLleva: () => 1,
    }),
    semana: Object.freeze({
      tramos: 8, atras: (f, ahora) => Math.round(diasEntre(FLUJO.lunesDe(f), FLUJO.lunesDe(ahora)) / 7),
      inicio: (ahora, n) => { const d = FLUJO.lunesDe(ahora); d.setDate(d.getDate() - 7 * n); return d; },
      etiqueta: d => FLUJO.etiquetaDia(d), actual: 'Esta', diasLleva: ahora => (ahora.getDay() + 6) % 7 + 1,
    }),
    mes: Object.freeze({
      tramos: 6, atras: (f, ahora) => (ahora.getFullYear() - f.getFullYear()) * 12 + ahora.getMonth() - f.getMonth(),
      inicio: (ahora, n) => new Date(ahora.getFullYear(), ahora.getMonth() - n, 1),
      etiqueta: d => MESES[d.getMonth()], actual: 'Este', diasLleva: ahora => ahora.getDate(),
    }),
    anio: Object.freeze({
      tramos: 5, atras: (f, ahora) => ahora.getFullYear() - f.getFullYear(),
      inicio: (ahora, n) => new Date(ahora.getFullYear() - n, 0, 1),
      etiqueta: d => String(d.getFullYear()), actual: 'Este', diasLleva: ahora => diasEntre(new Date(ahora.getFullYear(), 0, 1), ahora) + 1,
    }),
  });
  const ORDEN = Object.freeze(['dia', 'semana', 'mes', 'anio']);
  const periodoDe = id => (PERIODOS[id] ? id : 'semana');   // lo que no es un periodo conocido se ve por semanas, como siempre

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
  // Los tramos vacíos, del más viejo al actual
  function tramosVacios(P, ahora) {
    return Array.from({ length: P.tramos }, (_, i) => {
      const atras = P.tramos - 1 - i, s = { etiqueta: P.etiqueta(P.inicio(ahora, atras)), actual: atras === 0 };
      GENTE.forEach(p => { s[p.id] = 0; });
      return s;
    });
  }

  // Todo lo de la tarjeta: `periodo`, `tramos` (del más viejo al actual, con lo hecho por cada persona), `gente` (por persona: este tramo, el anterior
  // y días de este tramo con movimiento) y `diasLleva` (los días que lleva este tramo, contando hoy)
  function resumen(dias, ahora, clave = '', periodo = 'semana') {
    const id = periodoDe(periodo), P = PERIODOS[id], tramos = tramosVacios(P, ahora), conMovimiento = {};
    GENTE.forEach(p => { conMovimiento[p.id] = new Set(); });
    filas(dias, clave).forEach(f => {
      if (!conMovimiento[f.responsable]) return;   // solo Pepins y Arkioner
      const atras = P.atras(f.fecha, ahora);
      if (atras < 0 || atras >= P.tramos || diasEntre(f.fecha, ahora) < 0) return;   // ni el futuro ni lo de antes de los tramos
      tramos[P.tramos - 1 - atras][f.responsable] += numero(f.hechas);
      if (atras === 0 && numero(f.movs) > 0) conMovimiento[f.responsable].add(f.dia);
    });
    const gente = GENTE.map(p => ({ id: p.id, nombre: p.nombre, hechas: tramos[P.tramos - 1][p.id], pasada: tramos[P.tramos - 2][p.id], dias: conMovimiento[p.id].size }));
    return { periodo: id, tramos, gente, diasLleva: P.diasLleva(ahora), actual: P.actual };
  }

  return Object.freeze({ GENTE, PERIODOS, ORDEN, periodoDe, diaDe, filas, resumen });
})();
