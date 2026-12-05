// Fans of Pop · CARRERA DE GLOBOS (reglas; tarea 125): una carrera de 10 globos (tú y 9 rivales) hasta la meta; los 5 primeros en llegar
// cobran premio y hay un tope de premios al día. Dominio puro: sin reloj, Math.random, SAVE, localStorage ni DOM (el azar llega como azar() en [0,1)).
// Estado: { numero, ids (los 9 rivales), puntos, contados (niveles ya contados), llegada (ids por orden de llegada) }. Todo va congelado y nunca se muta.
// Los rivales de relleno son de carrera-rivales.js y sus datos de carrera-datos.js. Errores de reglas: { ok:false, error:'nombre' }.
'use strict';
const PP_CARRERA = (() => {
  const f = Object.freeze;
  const REGLAS = f({ jugadores: 10, meta: 15, premiados: 5, topeDia: 3 });
  const PREMIOS = f([f({ monedas: 100, ayudas: 2 }), f({ monedas: 60, ayudas: 1 }), f({ monedas: 40, ayudas: 1 }), f({ monedas: 25, ayudas: 0 }), f({ monedas: 15, ayudas: 0 })]);
  const AYUDAS = f(['martillo', 'bomba', 'toques3', 'pista', 'deshacer']);
  const ok = r => f({ ok: true, ...r });
  const error = e => f({ ok: false, error: e });
  const cadena = x => typeof x === 'string' && x !== '';
  const esObjeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const entero = x => Number.isInteger(x) && x >= 0;
  const rivalesValidos = ids => Array.isArray(ids) && ids.length === REGLAS.jugadores - 1 && ids.every(cadena) && !ids.includes('tu') && new Set(ids).size === ids.length;

  const nueva = (numero, ids) => {
    if (!rivalesValidos(ids)) return error('rivales');
    const puntos = { tu: 0 };
    ids.forEach(id => { puntos[id] = 0; });
    return ok({ estado: f({ numero, ids: f([...ids]), puntos: f(puntos), contados: f([]), llegada: f([]) }) });
  };
  const terminada = e => e.llegada.includes('tu') || e.llegada.length >= REGLAS.premiados;
  const puestoFinal = e => (e.llegada.includes('tu') ? e.llegada.indexOf('tu') + 1 : null);

  // sube los puntos de un jugador (con tope en la meta) y, si llega, lo apunta en la llegada
  const sube = (e, id, pasos) => {
    const antes = e.puntos[id], despues = Math.min(REGLAS.meta, antes + pasos), llego = despues >= REGLAS.meta && antes < REGLAS.meta;
    const estado = f({ ...e, puntos: f({ ...e.puntos, [id]: despues }), llegada: llego ? f([...e.llegada, id]) : e.llegada });
    return { estado, pasos: despues - antes, llego };
  };

  const clasificacion = e => {
    const pos = id => (id === 'tu' ? -1 : e.ids.indexOf(id));
    const resto = ['tu', ...e.ids].filter(id => !e.llegada.includes(id)).sort((a, b) => e.puntos[b] - e.puntos[a] || pos(a) - pos(b));
    return f([...e.llegada, ...resto].map((id, i) => f({ id, puntos: e.puntos[id], puesto: i + 1 })));
  };
  const puestoDe = (clasif, id) => clasif.find(c => c.id === id).puesto;

  const anota = (e, clave, doble) => {
    if (!cadena(clave)) return error('clave');
    if (terminada(e)) return error('terminada');
    if (e.contados.includes(clave)) return error('ya_contado');
    const antes = clasificacion(e), mio = puestoDe(antes, 'tu');
    const r = sube({ ...e, contados: f([...e.contados, clave]) }, 'tu', doble ? 2 : 1);
    const despues = clasificacion(r.estado), ahora = puestoDe(despues, 'tu');
    const adelantados = antes.filter(c => c.id !== 'tu' && c.puesto < mio && puestoDe(despues, c.id) > ahora).map(c => c.id);
    return ok({ estado: r.estado, pasos: r.pasos, llego: r.llego, adelantados: f(adelantados) });
  };

  const avanza = (e, id, pasos) => {
    if (id === 'tu' || !e.ids.includes(id)) return error('no_existe');
    if (terminada(e)) return error('terminada');
    if (e.llegada.includes(id)) return ok({ estado: e, pasos: 0, llego: false });
    const r = sube(e, id, pasos);
    return ok({ estado: r.estado, pasos: r.pasos, llego: r.llego });
  };

  const premio = (puesto, azar) => {
    const p = PREMIOS[puesto - 1];
    if (!p) return null;
    const ayudas = {};
    for (let i = 0; i < p.ayudas; i++) {
      const a = AYUDAS[Math.min(AYUDAS.length - 1, Math.floor(azar() * AYUDAS.length))];
      ayudas[a] = (ayudas[a] || 0) + 1;
    }
    return f({ monedas: p.monedas, ayudas: f(ayudas) });
  };

  // la ventana de n jugadores con tú en medio; en los bordes se desplaza para que salgan siempre n
  const vecinos = (clasif, n = 5) => {
    const yo = clasif.findIndex(c => c.id === 'tu');
    const ini = Math.max(0, Math.min(yo - Math.floor(n / 2), clasif.length - n));
    return f(clasif.slice(ini, ini + n).map(c => c.id));
  };

  // tope de premios al día
  const topeVacio = () => f({ dia: '', cobradas: 0 });
  const diaValido = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  const normalizaTope = raro => {
    if (!esObjeto(raro) || !diaValido(raro.dia) || !entero(raro.cobradas)) return topeVacio();
    return f({ dia: raro.dia, cobradas: Math.min(raro.cobradas, REGLAS.topeDia) });
  };
  const hoy = (tope, dia) => { const t = normalizaTope(tope); return t.dia === dia ? t.cobradas : 0; };
  const puedeCobrar = (tope, dia) => diaValido(dia) && hoy(tope, dia) < REGLAS.topeDia;
  const cobra = (tope, dia) => (puedeCobrar(tope, dia) ? ok({ tope: f({ dia, cobradas: hoy(tope, dia) + 1 }) }) : error('tope'));

  // estado guardado roto o viejo: null si no sirve
  const puntosValidos = (p, todos) => esObjeto(p) && todos.every(id => entero(p[id]) && p[id] <= REGLAS.meta);
  const listasValidas = (r, todos) => Array.isArray(r.contados) && r.contados.every(cadena) && Array.isArray(r.llegada)
    && r.llegada.every(id => todos.includes(id) && r.puntos[id] === REGLAS.meta) && new Set(r.llegada).size === r.llegada.length
    && r.llegada.length === todos.filter(id => r.puntos[id] === REGLAS.meta).length;
  const normaliza = r => {
    if (!esObjeto(r) || !entero(r.numero) || !rivalesValidos(r.ids)) return null;
    const todos = ['tu', ...r.ids];
    if (!puntosValidos(r.puntos, todos) || !listasValidas(r, todos)) return null;
    const puntos = Object.fromEntries(todos.map(id => [id, r.puntos[id]]));
    return f({ numero: r.numero, ids: f([...r.ids]), puntos: f(puntos), contados: f([...new Set(r.contados)]), llegada: f([...r.llegada]) });
  };

  return f({ REGLAS, PREMIOS, AYUDAS, nueva, anota, avanza, clasificacion, terminada, puestoFinal, premio, vecinos, topeVacio, normalizaTope, puedeCobrar, cobra, normaliza });
})();
if (typeof module !== 'undefined') module.exports = PP_CARRERA;
