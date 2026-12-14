// Fans Of · /gestion · FLUJO · dominio · HECHAS: el desplegable de «Lo que hizo cada uno». De las tareas hechas que da gestion_flujo_hechas (SQL 330: id, nombre,
// responsable, juego, nodos y cuándo pasó a «hecho»), el periodo y la fecha `ahora`, saca las de Pepins y de Arkioner que cayeron en el tramo de ahora (hoy, esta
// semana, este mes o este año), agrupadas por día (hora de Madrid) del más nuevo al más viejo. Sigue el juego elegido en el Flujo. Funciones PURAS (sin pantalla, red
// ni reloj). Cuelga de FLUJO (dominio/flujo.js y dominio/personas.js, cargados antes).
'use strict';
FLUJO.hechas = (() => {
  const GENTE = Object.freeze(['pepins', 'arkioner']);
  const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DIA = 86400000;
  const MADRID = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const lista = x => (Array.isArray(x) ? x : []);
  const entero = x => (Number.isInteger(Number(x)) && Number(x) > 0 ? Number(x) : 0);
  const claveDe = t => (t.juego ? String(t.juego) : FLUJO.SIN_JUEGO);

  // Un instante ISO → { dia: 'AAAA-MM-DD', hora: 'HH:MM' } en hora de Madrid, o null si no es una fecha
  function cuando(iso) {
    const f = new Date(iso);
    if (!iso || Number.isNaN(f.getTime())) return null;
    const p = Object.fromEntries(MADRID.formatToParts(f).map(x => [x.type, x.value]));
    return { dia: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
  }
  // «Hoy», «Ayer» o «vie 4 dic»
  function etiqueta(fecha, ahora) {
    const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const atras = Math.round((hoy - fecha) / DIA);
    if (atras === 0) return 'Hoy';
    if (atras === 1) return 'Ayer';
    return `${DIAS[fecha.getDay()]} ${fecha.getDate()} ${MESES[fecha.getMonth()]}`;
  }
  // Las tareas válidas del juego elegido y del tramo de ahora, ya limpias (con su día y su hora)
  function filas(tareas, ahora, clave, periodo) {
    const P = FLUJO.personas.PERIODOS[FLUJO.personas.periodoDe(periodo)];
    return lista(tareas).filter(t => t && entero(t.id) && GENTE.includes(t.responsable) && (!clave || claveDe(t) === clave))
      .map(t => ({ t, c: cuando(t.hecha) })).filter(x => x.c)
      .map(x => ({ id: entero(x.t.id), nombre: String(x.t.nombre || `Tarea ${x.t.id}`), responsable: x.t.responsable, juego: claveDe(x.t), nodos: entero(x.t.nodos), ...x.c,
        fecha: FLUJO.personas.diaDe(x.c.dia) }))
      .filter(x => P.atras(x.fecha, ahora) === 0);
  }
  // Lo de la tarjeta: por persona, `total` y `dias` (del más nuevo al más viejo, cada uno con su `etiqueta` y sus `tareas` de la última hora a la primera)
  function resumen(tareas, ahora, clave = '', periodo = 'semana') {
    const todas = filas(tareas, ahora, clave, periodo).sort((a, b) => (a.dia < b.dia ? 1 : a.dia > b.dia ? -1 : (b.hora > a.hora ? 1 : b.hora < a.hora ? -1 : b.id - a.id)));
    return Object.fromEntries(GENTE.map(id => {
      const dias = [];
      todas.filter(x => x.responsable === id).forEach(x => {
        let d = dias[dias.length - 1];
        if (!d || d.dia !== x.dia) { d = { dia: x.dia, etiqueta: etiqueta(x.fecha, ahora), tareas: [] }; dias.push(d); }
        d.tareas.push({ id: x.id, nombre: x.nombre, juego: x.juego, hora: x.hora, nodos: x.nodos });
      });
      return [id, { total: dias.reduce((s, d) => s + d.tareas.length, 0), dias }];
    }));
  }
  return Object.freeze({ GENTE, cuando, resumen });
})();
