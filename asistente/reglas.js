// Fans Of · web · las REGLAS del asistente CrazyBunny (tarea 659): qué saludo toca por la hora, qué fiesta es hoy, qué curiosidad sale,
// cuántos toques rápidos llevas, qué palabra secreta has escrito y qué secretos se desbloquean al visitar o al descubrir.
// Puro: sin pantalla, reloj, azar ni almacenamiento (la hora, la fecha y el azar se le pasan). Lo usa asistente.js; se prueba con node:test.
'use strict';
const ASISTENTE_REGLAS = (() => {
  const TOTAL = 30;                 // secretos que hay (ASISTENTE_FRASES.SECRETOS)
  const COLECCIONISTA = 15;         // con estos secretos el dron se vuelve dorado
  const GUIAS = 8;                  // guías de AYÚDAME (asistente-guias.js)
  const RAPIDO_MS = 650;            // dos toques más separados que esto ya no cuentan como seguidos
  const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  const PALABRAS = { microblizz: 'microblizz', zanahoria: 'zanahoria', lola: 'lola' };

  /** La franja del saludo según la hora (0-23): 6-13 días, 14-20 tardes, el resto noches. */
  const franja = hora => (hora >= 6 && hora < 14 ? 'dias' : hora >= 14 && hora < 21 ? 'tardes' : 'noches');

  /** La fiesta de hoy (mes 1-12, día 1-31) o null. */
  function fiesta(mes, dia) {
    if (mes === 10 && dia === 31) return 'halloween';
    if (mes === 12 && dia >= 24 && dia <= 26) return 'navidad';
    if (mes === 12 && dia === 28) return 'inocentes';
    if ((mes === 12 && dia === 31) || (mes === 1 && dia === 1)) return 'anonuevo';
    if (mes === 2 && dia === 14) return 'sanvalentin';
    return null;
  }

  /** El estado guardado, siempre válido aunque venga roto o de una versión vieja. */
  function limpia(e) {
    const lista = (v, max) => (Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string'))].slice(-max) : []);
    const o = e && typeof e === 'object' ? e : {};
    return {
      secretos: lista(o.secretos, TOTAL), dias: lista(o.dias, 10), guias: lista(o.guias, GUIAS),
      hoy: typeof o.hoy === 'string' ? o.hoy : '', vecesHoy: Number.isInteger(o.vecesHoy) && o.vecesHoy > 0 ? o.vecesHoy : 0,
      voz: o.voz !== false, esquina: o.esquina === true,
    };
  }

  /** Apunta un secreto. Devuelve el estado nuevo y la lista de secretos que acaban de salir (el pedido y los premios que trae). */
  function descubre(estado, id) {
    if (estado.secretos.includes(id)) return { estado, nuevos: [] };
    const secretos = [...estado.secretos, id], nuevos = [id];
    if (secretos.length >= COLECCIONISTA && !secretos.includes('coleccionista')) { secretos.push('coleccionista'); nuevos.push('coleccionista'); }
    if (secretos.length === TOTAL - 1 && !secretos.includes('maestro')) { secretos.push('maestro'); nuevos.push('maestro'); }
    return { estado: { ...estado, secretos }, nuevos };
  }

  /** Abrir el holograma el día `dia` ('2026-12-06'): cuenta las veces de hoy y los días distintos; dice qué secreto toca. */
  function abre(estado, dia) {
    const vecesHoy = estado.hoy === dia ? estado.vecesHoy + 1 : 1;
    const dias = estado.dias.includes(dia) ? estado.dias : [...estado.dias, dia].slice(-10);
    const secretos = [];
    if (vecesHoy === 3) secretos.push('otravez');
    if (dias.length >= 5) secretos.push('madriguera');
    return { estado: { ...estado, hoy: dia, vecesHoy, dias }, secretos, volvio: estado.dias.length > 0 && !estado.dias.includes(dia) };
  }

  /** Un toque más a CrazyBunny en el momento `ms`: devuelve los toques seguidos y cuántos van. */
  function toque(tiempos, ms) {
    const ultimo = tiempos[tiempos.length - 1];
    const lista = ultimo !== undefined && ms - ultimo <= RAPIDO_MS ? [...tiempos, ms] : [ms];
    return { tiempos: lista, seguidos: lista.length };
  }
  /** Qué secreto dan los toques seguidos: 5 marea, 10 es ¡CAOS! */
  const secretoDeToques = n => (n === 5 ? 'mareo' : n === 10 ? 'caos' : null);

  /** Una tecla más (su `key` del navegador): guarda las últimas y dice si se ha completado un código o una palabra. */
  function tecla(teclas, key) {
    const k = String(key || '').toLowerCase();
    const lista = [...teclas, k].slice(-12);
    if (KONAMI.every((x, i) => lista[lista.length - KONAMI.length + i] === x)) return { teclas: [], secreto: 'retro' };
    const escrito = lista.filter(x => x.length === 1).join('');
    for (const p of Object.keys(PALABRAS)) if (escrito.endsWith(p)) return { teclas: [], secreto: PALABRAS[p] };
    return { teclas: lista, secreto: null };
  }

  /** El siguiente de `n` elementos sin repetir los ya `vistos` (índices); con todos vistos vuelve a empezar. `azar` en [0, 1). */
  function siguiente(n, vistos, azar) {
    const libres = [...Array(n).keys()].filter(i => !vistos.includes(i));
    const de = libres.length ? libres : [...Array(n).keys()];
    const i = de[Math.min(de.length - 1, Math.floor(azar * de.length))];
    return { i, vistos: libres.length ? [...vistos, i] : [i] };
  }
  /** Las curiosidades que puede contar: las de siempre y, solo en la copia de pruebas (`enAlfa`), también las de los juegos que aún no se han publicado. */
  const curiosidades = (normales, deAlfa, enAlfa) => (enAlfa ? [...normales, ...deAlfa] : normales);

  /** Apunta una guía hecha; con las 8, el secreto «alumno». */
  function guiaHecha(estado, id) {
    const guias = estado.guias.includes(id) ? estado.guias : [...estado.guias, id];
    return { estado: { ...estado, guias }, secreto: guias.length >= GUIAS ? 'alumno' : null };
  }

  /** Qué secreto cuenta al abrir (la hora del bug, la fiesta sin encontrar o el de la visita: por ese orden) y cuáles se apuntan sin decirlos. */
  function alAbrir({ hora, fiesta, secretos, deVisita }) {
    const cola = [];
    if (hora === 3) cola.push('bug');
    if (fiesta && !secretos.includes(fiesta)) cola.push(fiesta);
    for (const id of deVisita) if (!secretos.includes(id)) cola.push(id);
    return { dice: cola[0] || null, apunta: cola.slice(1) };
  }
  const PLANTON_MS = 4000, PLANTONES = 5;
  /** Cerrar tras `ms` abierto: cuenta los cierres rápidos seguidos; al quinto, el secreto «plantón» (y vuelve a cero). */
  function cierre(plantones, ms) {
    const n = ms < PLANTON_MS ? plantones + 1 : 0;
    return n >= PLANTONES ? { plantones: 0, secreto: 'planton' } : { plantones: n, secreto: null };
  }

  return { TOTAL, COLECCIONISTA, GUIAS, alAbrir, cierre, franja, fiesta, limpia, descubre, abre, toque, secretoDeToques, tecla, siguiente, curiosidades, guiaHecha };
})();
if (typeof module !== 'undefined') module.exports = ASISTENTE_REGLAS;
