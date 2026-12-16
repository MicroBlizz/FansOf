// Fans of Pop · Reglas puras de la biblioteca de pops (tarea 708, ADR 422): cuándo se gana un pop, el brillante, la maestría, el cofre y el dibujo.
// Sin SAVE, DOM, reloj ni azar: recibe el estado E (lo que se guarda en SAVE.pops) y devuelve objetos nuevos. Los datos, en pops-datos.js.
'use strict';
const PP_POPS_R = (() => {
  const LISO = 'liso';
  const esObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const numOk = x => typeof x === 'number' && Number.isFinite(x) && x >= 0;

  function nuevo() {
    return { tiene: { [LISO]: true }, brillo: {}, reventados: {}, puesta: null, cofres: 0, vistos: {}, brilloVisto: {}, sonido: null };
  }

  // Deja de un mapa {id: valor} solo los ids de la lista cuyo valor pasa `vale`
  function filtra(mapa, lista, vale) {
    const r = {};
    if (!esObj(mapa)) return r;
    for (const p of lista) if (vale(mapa[p.id])) r[p.id] = mapa[p.id];
    return r;
  }

  function normaliza(E) {
    const e = esObj(E) ? E : {};
    const tiene = { ...filtra(e.tiene, PP_POPS, v => v === true), [LISO]: true };
    return {
      tiene,
      brillo: filtra(e.brillo, PP_POPS, v => v === true),
      reventados: filtra(e.reventados, PP_POPS, numOk),
      puesta: typeof e.puesta === 'string' && tiene[e.puesta] ? e.puesta : null,
      cofres: numOk(e.cofres) ? Math.floor(e.cofres) : 0,
      vistos: filtra(e.vistos, PP_POPS, v => v === true),
      brilloVisto: filtra(e.brilloVisto, PP_POPS, v => v === true),
      sonido: typeof e.sonido === 'string' ? e.sonido : null,   // el sonido elegido (tarea 863); null: el del pop que lleves
    };
  }

  const llevaMundo = p => Number.isInteger(p.mundo);

  function alDia(E, ganados, completos, lista = PP_POPS) {
    const tiene = { ...E.tiene }, brillo = { ...E.brillo }, nuevos = [], brillantes = [];
    for (const p of lista) {
      if (llevaMundo(p) && ganados.includes(p.mundo) && !tiene[p.id]) { tiene[p.id] = true; nuevos.push(p.id); }
      if (p.tipo === 'mundo' && completos.includes(p.mundo) && tiene[p.id] && !brillo[p.id]) { brillo[p.id] = true; brillantes.push(p.id); }
    }
    return { E: { ...E, tiene, brillo }, nuevos, brillantes };
  }

  // ¿tiene su dibujo? (los de `arte: false` aún no: no se enseñan ni se ponen)
  const conArte = (id, lista = PP_POPS) => lista.some(p => p.id === id && p.arte !== false);

  function pon(E, id) {
    if (id === null) return { ...E, puesta: null };
    return E.tiene[id] && conArte(id) ? { ...E, puesta: id } : E;
  }

  // da un pop que no sale de un mundo (los `especial`: premio de evento). Devuelve { E, nuevo }: nuevo es false si ya estaba o no existe
  function da(E, id, lista = PP_POPS) {
    const p = lista.find(x => x.id === id);
    if (!p || p.tipo !== 'especial' || E.tiene[id]) return { E, nuevo: false };
    return { E: { ...E, tiene: { ...E.tiene, [id]: true } }, nuevo: true };
  }

  const nivel = (n, topes) => topes.filter(t => n >= t).length;
  const maestria = (E, id, topes) => nivel(E.reventados[id] || 0, topes);
  const dorado = (E, id, topes) => maestria(E, id, topes) === 3;

  function revienta(E, id, n, topes) {
    if (!E.tiene[id] || !(n > 0)) return { E, estrella: null };
    const antes = maestria(E, id, topes);
    const E2 = { ...E, reventados: { ...E.reventados, [id]: (E.reventados[id] || 0) + n } };
    const ahora = maestria(E2, id, topes);
    return { E: E2, estrella: ahora > antes ? ahora : null };
  }

  function cofresPorDar(E, cada) {
    const sinLiso = Object.keys(E.tiene).filter(k => k !== LISO && E.tiene[k]).length;
    return Math.max(0, Math.floor(sinLiso / cada) - E.cofres);
  }
  const daCofre = E => ({ ...E, cofres: E.cofres + 1 });

  const cuenta = (E, lista = PP_POPS) => ({ tiene: lista.filter(p => E.tiene[p.id]).length, total: lista.length });

  const porVer = E => PP_POPS.filter(p => p.id !== LISO && p.arte !== false && E.tiene[p.id] && !E.vistos[p.id]).map(p => p.id);
  // los brillantes que aún no se han enseñado en su ventana «¡Tu pop brilla!»
  const brilloPorVer = E => PP_POPS.filter(p => E.brillo[p.id] && !E.brilloVisto[p.id]).map(p => p.id);
  // Los sonidos que tienes (tarea 863, Pepins 13-12-2026: «seleccionable también»): uno por cada tema de los pops que tienes, en el orden
  // de la biblioteca. `temaDe`: id del pop -> su tema (PP_POPS_CARAS.TEMA_DE, que se carga después)
  const sonidos = (E, temaDe, lista = PP_POPS) => [...new Set(lista.filter(p => E.tiene[p.id]).map(p => temaDe(p.id)).filter(Boolean))];
  // elegir sonido: uno que tienes, o null para volver al del pop
  const ponSonido = (E, tema, temaDe) => (tema === null || sonidos(E, temaDe).includes(tema) ? { ...E, sonido: tema } : E);

  // marca `ids` como vistos en el mapa `campo` ('vistos' para los pops nuevos, 'brilloVisto' para los brillantes)
  function visto(E, ids, campo = 'vistos') {
    const marcas = { ...E[campo] };
    for (const id of ids) marcas[id] = true;
    return { ...E, [campo]: marcas };
  }

  function sprite(id, estado) {
    if (id === LISO) return 'b-rosa-' + estado;
    if (id === 'boton' && estado !== 'doble') return 'bm-boton-rosa-' + estado;
    return 'pops/' + id + '-' + estado;
  }
  const tintaClara = (id, lista = PP_POPS) => lista.some(p => p.id === id && p.tinta === 'clara');

  return Object.freeze({ nuevo, normaliza, alDia, pon, da, conArte, revienta, maestria, dorado, cofresPorDar, daCofre, cuenta, porVer, brilloPorVer, visto, sprite, tintaClara, sonidos, ponSonido });
})();
