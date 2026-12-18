// Fans Of · /gestion, pestaña RECURSOS: los nombres de las ramas de recursos (dominio, sin página ni red). Espejo mínimo de
// herramientas/comfyui/encolado/ramas.py (ADR 438): qué rama es de una tarea, de sueltos, de estado, la antigua o una papelera, y cómo se rotula.
'use strict';
const RECURSOS_RAMAS = (() => {
  const ANTIGUA = 'recursos', SUELTOS = 'recursos-sueltos', ESTADO = 'recursos-estado';
  const TAREA = /^recursos-tarea-([1-9][0-9]*)$/;
  const PAPELERA = /^papelera-(recursos-sueltos|recursos-tarea-[1-9][0-9]*)-([0-9]{4})([0-9]{2})([0-9]{2})$/;
  const FIJAS = { [ANTIGUA]: 'antigua', [SUELTOS]: 'sueltos', [ESTADO]: 'estado' };

  const ramaDe = tarea => {
    if (tarea == null) return SUELTOS;
    if (!Number.isInteger(tarea) || tarea < 1) throw new Error('«tarea» no válida: ' + tarea);
    return 'recursos-tarea-' + tarea;
  };
  const sinPrefijo = r => String(r).replace(/^(refs\/heads\/|origin\/)/, '');
  const fechaValida = (a, m, d) => { const f = new Date(Date.UTC(a, m - 1, d)); return f.getUTCFullYear() === a && f.getUTCMonth() === m - 1 && f.getUTCDate() === d; };
  function papelera(nombre) {
    const m = PAPELERA.exec(nombre);
    if (!m || !fechaValida(+m[2], +m[3], +m[4])) return null;
    const t = TAREA.exec(m[1]);
    return { tipo: 'papelera', tarea: t ? +t[1] : null };
  }
  // { tipo, tarea } de una rama de recursos, o null si no lo es
  function leer(rama) {
    const nombre = sinPrefijo(rama);
    if (FIJAS[nombre]) return { tipo: FIJAS[nombre], tarea: null };
    const t = TAREA.exec(nombre);
    return t ? { tipo: 'tarea', tarea: +t[1] } : papelera(nombre);
  }
  const deTipo = (ramas, tipo) => ramas.filter(r => (leer(r) || {}).tipo === tipo);
  // Las ramas con trabajo: las de tarea (la mayor primero), sueltos y la antigua
  function vivas(ramas) {
    const tareas = deTipo(ramas, 'tarea').sort((a, b) => leer(b).tarea - leer(a).tarea);
    return tareas.concat([SUELTOS, ANTIGUA].filter(r => ramas.includes(r)));
  }
  // El texto de un selector; vacío si no es una rama con trabajo
  function etiqueta(rama) {
    const l = leer(rama);
    if (!l) return '';
    return { tarea: 'Tarea ' + l.tarea, sueltos: 'Sin tarea', antigua: 'Rama antigua (todo lo anterior)' }[l.tipo] || '';
  }
  return Object.freeze({ ANTIGUA, SUELTOS, ESTADO, ramaDe, leer, vivas, etiqueta });
})();
if (typeof module !== 'undefined') module.exports = RECURSOS_RAMAS;   // en node (tests/gestion/recursos-ramas.test.mjs) solo se carga
