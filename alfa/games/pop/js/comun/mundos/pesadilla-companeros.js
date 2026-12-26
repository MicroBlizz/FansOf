// Fans of Pop · COMPAÑEROS DE PESADILLA DE LA REGIÓN 2 (aplicación; tarea 152, nodo B3c): lo que hacen en el nivel de Pesadilla (Lights Out)
// la Suricata Vidente (pBola: ves cuántos toques faltan como mínimo), la Suricata del Mal de Ojo (pDescarte: 3 burbujas tachadas que no hay que
// tocar), el Botiquinete (pTirita: +1 toque por cada fila que hundes), el Relojito Eterno (pRepite: al reintentar, tu mejor intento) y la parte
// de estado del Satelitín (pVista; el dedo, en js/comun/mundos/pesadilla-vista.js). Las cuentas, en js/comun/coleccion/habilidades-pesadilla.js;
// el dibujo, en js/comun/mundos/pesadilla-pinta.js. Todo vive en T.habP.r2 (se crea al empezar el nivel solo si alguno está en el equipo de
// Pesadilla) y los ganchos son tres líneas: al empezar (ppHabAlEmpezarLO), tras cada toque (ppHabTrasToque) y al ganar (ppHabAlGanar).
'use strict';
const PP_PES_APP = (() => {
  // el estado de estas habilidades en el nivel: núcleo del tablero (una vez), último análisis y su firma, marcas del Descarte, filas con Tirita ya
  // cobrada, el toque en curso ({ i, antes }) y los toques del mejor intento
  function estado(T) {
    return T.habP.r2 || (T.habP.r2 = { base: null, ana: null, firma: '', marcas: [], filas: new Set(), ultimo: null, repite: [] });
  }
  // lo que hay en el tablero ahora, con la cuenta cacheada mientras no cambie (la firma es el tablero): se pide al pintar, sin coste si nada cambió
  function analisis(T) {
    const E = estado(T), firma = T.up.join('');
    if (E.ana && E.firma === firma) return E.ana;
    if (!E.base) E.base = PP_PES.nucleo(T.n, T.mask, (n, m, i) => ppAfectaLO(T.reg, n, m, i));
    E.ana = PP_PES.analiza(T.n, [...T.sol], E.base); E.firma = firma;
    if (E.marcas.length) E.marcas = PP_PES.vigentes(E.marcas, PP_PES.descartables(T.n, T.mask, T.up, [...T.sol], E.base, E.ana, T.up.length));   // una marca que ya no vale se cae
    return E.ana;
  }
  // ¿hay en el equipo de Pesadilla de este nivel alguien con esa habilidad? (su id, o null)
  const quien = (T, k) => (T && T.habP && T.habP.r2 ? ppHabQuien(T.d, k) : null);
  /* ---------- al empezar el nivel ---------- */
  // Descarte: tacha las burbujas (tantas como diga su cifra) que no están en NINGUNA solución mínima; si el núcleo es demasiado grande para mirarlas
  // todas, solo las que no están en ninguna solución. Nunca una que otra solución pueda necesitar
  function descarta(T, fx) {
    const E = estado(T), a = analisis(T);
    E.marcas = PP_PES.descartables(T.n, T.mask, T.up, [...T.sol], E.base, a, fx.pDescarte);
    return E.marcas.length ? tr('Te tacha burbujas que no hay que tocar') : null;
  }
  // Repetición: el intento anterior de ESTE nivel se cierra (si fue mejor, pasa a ser tu mejor intento) y empieza el nuevo. Vive en PP_P.repite
  // (la partida en marcha); otro nivel, o salir al título, lo borra
  function repite(T) {
    const E = estado(T), g = T.d.g;
    let R = PP_P.repite;
    if (R && R.g === g) R.mejor = PP_PES.mejorIntento(R.mejor, R.ahora); else PP_P.repite = R = { g, mejor: null, ahora: null };
    R.ahora = { celdas: [], quedan: PP_PES.quedan(T.up, T.mask) };
    E.repite = R.mejor ? PP_PES.netas(R.mejor.celdas) : [];
    return E.repite.length ? tr('Tu mejor intento, marcado') : tr('Si reintentas, verás tu mejor intento');
  }
  // el letrero que sale al empezar de cada una (y lo que hace entonces)
  const EMPIEZA = Object.freeze({
    pBola: T => { estado(T); return tr('Ves cuántos toques faltan'); },
    pDescarte: (T, fx) => descarta(T, fx),
    pTirita: T => { estado(T); return tr('Cada fila que hundas del todo: +1 toque'); },
    pRepite: T => repite(T),
    pVista: T => { estado(T); return tr('Mantén una burbuja pulsada para ver qué cambia'); },
  });
  // lo llama ppHabAlEmpezarLO (js/comun/mundos/habilidades-pesadilla.js): el texto, o null si este compañero no es de estos
  function alEmpezar(T, fx) {
    const k = Object.keys(EMPIEZA).find(c => fx[c]);
    return k ? EMPIEZA[k](T, fx) : null;
  }
  /* ---------- en cada toque ---------- */
  // antes de un toque normal (no martillo ni bomba): la foto de las burbujas para la Tirita. Lo llama ppHabAntesDeToque
  function antes(T, i) {
    const E = T.habP.r2; if (!E) return;
    E.ultimo = PP_AYUDA.modo || !T.mask[i] ? null : { i, antes: Uint8Array.from(T.up) };
  }
  // Tirita: +1 toque por cada fila que este toque hunde del todo y que aún no había cobrado
  function tirita(T, u) {
    const id = quien(T, 'pTirita'); if (!id) return;
    const E = T.habP.r2, filas = PP_PES.filasHundidas(T.n, T.mask, u.antes, T.up).filter(y => !E.filas.has(y));
    if (!filas.length) return;
    filas.forEach(y => E.filas.add(y)); T.limite += filas.length;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); play('ppPremio');
    ppFlota(filas.length === 1 ? tr('¡Fila hundida! +1 toque') : tr('¡Filas hundidas! +{n} toques', { n: filas.length }), null, 'abajo', '#3a8ee6');
  }
  // Repetición: apunta el toque en el intento que corre
  function anota(T, i) {
    const R = PP_P && PP_P.repite;
    if (!R || R.g !== T.d.g || !R.ahora || !quien(T, 'pRepite')) return;
    R.ahora.celdas.push(i); R.ahora.quedan = PP_PES.quedan(T.up, T.mask);
  }
  // después de cada toque tuyo (lo llama ppHabTrasToque, antes de mirar si te quedas sin toques: una Tirita te puede salvar)
  function trasToque(T) {
    const E = T.habP.r2, u = E && E.ultimo; if (!u) return;
    E.ultimo = null;
    tirita(T, u); anota(T, u.i);
  }
  // lo que la foto de Marcha atrás guarda de estas habilidades (se mezcla con PP_HAB.foto, js/comun/mundos/habilidades-pesadilla.js): el límite de toques,
  // las filas con Tirita ya cobrada y cuántos toques lleva el intento de la Repetición; {} si no hay nada de esto en el nivel
  function foto(T) {
    const E = T.habP.r2; if (!E) return {};
    const R = PP_P && PP_P.repite, vale = R && R.g === T.d.g && R.ahora;
    return { limite: T.limite, filas: [...E.filas], celdas: vale ? R.ahora.celdas.length : null };
  }
  // Marcha atrás deshace tu último toque (lo llama ppHabDeshazLO, con la foto `f`): sale también del intento (se recorta a los toques que había),
  // y la Tirita devuelve su +1 de límite y sus filas ya cobradas
  function deshace(T, f) {
    const E = T.habP.r2, R = PP_P && PP_P.repite;
    if (E && f && f.filas) { T.limite = f.limite; E.filas = new Set(f.filas); E.ultimo = null; }
    if (!R || R.g !== T.d.g || !R.ahora || !f || f.celdas === null || f.celdas === undefined) return;
    R.ahora.celdas.length = Math.min(R.ahora.celdas.length, f.celdas); R.ahora.quedan = PP_PES.quedan(T.up, T.mask);
  }
  // al ganar el nivel ya no hay intento que enseñar (lo llama ppHabAlGanar)
  function gana(T) { if (PP_P && PP_P.repite && PP_P.repite.g === T.d.g) PP_P.repite = null; }
  return Object.freeze({ analisis, quien, alEmpezar, antes, foto, deshace, trasToque, gana });
})();
