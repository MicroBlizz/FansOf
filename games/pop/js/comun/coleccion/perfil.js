// Fans of Pop · PERFIL DE JUGADOR (dominio; tarea #41, ADR 130): qué se tiene, qué se puede poner, cuánto cuesta y qué viaja al rival.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo. Reciben el catálogo (PP_PERFIL_CAT más los personajes), los precios por tipo
// (PP_CFG.perfil) y lo que tiene el jugador: { comprados: [reclamos 'fijo:perfil:<tipo>:<id>'], rescatados: { id: true }, evento: { 'tipo:id': true } }.
// Los errores son resultados con nombre: no_existe, no_lo_tienes, ya_lo_tienes, gratis, de_logro y de_premio (no se venden), faltan_perlas, pegatinas_llenas.
// Lo que viaja al rival (publico/deRival) son solo ids del catálogo, nunca la foto ni nada libre: lo que no existe se cambia por lo de serie.
// Tarea 415 (ADR 401): una cosa del catálogo con `tambien` es tuya también con el reclamo de esa otra (la taza viene con los churros); `insignia` (la del
// Fundador, `yo.fundador`) viaja al rival como un booleano más (`i`), que las versiones anteriores ignoran.
'use strict';
const PP_PERFIL = Object.freeze((() => {
  const TIPOS = Object.freeze(['personaje', 'marco', 'frase', 'titulo', 'pegatina', 'efecto', 'fondo', 'entrada']);
  const CORTO = Object.freeze({ personaje: 'p', marco: 'm', frase: 'f', titulo: 't', pegatina: 'g', efecto: 'e', fondo: 'o', entrada: 'n' });
  const PEGATINAS = 4;   // cuántas pegatinas se llevan al duelo como mucho
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  // una cosa del catálogo por su id. Las de premio llevan `pref`: valen para todos los ids que empiezan así (el marco de la raid es 'raid-<su
  // semana>', uno por raid ganada y todos con el mismo dibujo: servidor/205-pop-raid.sql)
  const esDe = (x, id) => x.id === id || (!!x.pref && typeof id === 'string' && id.startsWith(x.pref));
  const busca = (cat, tipo, id) => (cat[tipo] || []).find(x => esDe(x, id)) || null;
  const articulo = (tipo, id) => `perfil:${tipo}:${id}`;
  const reclamo = (tipo, id) => `fijo:${articulo(tipo, id)}`;
  const deSerie = (cat, tipo) => (cat[tipo] || []).filter(x => x.serie).map(x => x.id);
  // gratis: lo de serie, el amigo ya rescatado y lo de logro ya conseguido (`logro` en el catálogo; yo.logros = { id del logro: true }, tarea 396)
  const deLogro = (x, yo) => !!(x.logro && yo.logros && yo.logros[x.logro]);
  // lo del Mundo de Nieve (tarea 857, `evento` en el catálogo): tuyo cuando el evento te lo entregó (yo.evento = { 'marco:acebo': true }); aún sin logro en el servidor
  const deEvento = (x, tipo, yo) => !!(x.evento && yo.evento && yo.evento[tipo + ':' + x.id]);
  const gratis = (cat, tipo, id, yo) => { const x = busca(cat, tipo, id); return !!(x && (x.serie || (tipo === 'personaje' && yo.rescatados && yo.rescatados[id]) || deLogro(x, yo) || deEvento(x, tipo, yo))); };
  // comprado: su reclamo o, si el catálogo dice `tambien`, el de otra cosa que lo trae (la pegatina del café viene también con los churros, tarea 415)
  const comprado = (x, tipo, id, yo) => (yo.comprados || []).includes(reclamo(tipo, id)) || (!!x.tambien && (yo.comprados || []).includes(reclamo(tipo, x.tambien)));
  const loTiene = (cat, tipo, id, yo) => !!busca(cat, tipo, id) && (gratis(cat, tipo, id, yo) || comprado(busca(cat, tipo, id), tipo, id, yo));
  function precio(cat, precios, tipo, id, yo) {
    if (!busca(cat, tipo, id)) return error('no_existe');
    return ok({ perlas: gratis(cat, tipo, id, yo) ? 0 : precios[tipo] });
  }
  // lo que se puede comprar ahora: comprueba lo mismo que el servidor (comprar_fijo) para avisar antes de pedirlo
  function comprar(cat, precios, tipo, id, yo) {
    if (!busca(cat, tipo, id)) return error('no_existe');
    if (gratis(cat, tipo, id, yo)) return error('gratis');
    if (busca(cat, tipo, id).logro) return error('de_logro');   // no se vende: se gana con su logro
    if (busca(cat, tipo, id).pref || busca(cat, tipo, id).premio) return error('de_premio');   // tampoco: se gana jugando (el marco y la pegatina de la raid)
    if (loTiene(cat, tipo, id, yo)) return error('ya_lo_tienes');
    if ((yo.perlas || 0) < precios[tipo]) return error('faltan_perlas');
    return ok({ perlas: precios[tipo], articulo: articulo(tipo, id) });
  }
  // el perfil de quien empieza: lo de serie de cada tipo (una pegatina)
  function inicial(cat) {
    const p = {};
    for (const t of TIPOS) if (t !== 'pegatina') p[t] = deSerie(cat, t)[0] || ((cat[t] || [])[0] || {}).id || '';
    p.pegatinas = deSerie(cat, 'pegatina').slice(0, PEGATINAS);
    return Object.freeze(p);
  }
  // ponerse algo; una pegatina entra o sale de la fila (hasta PEGATINAS)
  function poner(perfil, cat, tipo, id, yo) {
    if (!TIPOS.includes(tipo) || !busca(cat, tipo, id)) return error('no_existe');
    if (!loTiene(cat, tipo, id, yo)) return error('no_lo_tienes');
    if (tipo !== 'pegatina') return ok({ perfil: Object.freeze({ ...perfil, [tipo]: id }) });
    const fila = perfil.pegatinas || [];
    if (fila.includes(id)) return ok({ perfil: Object.freeze({ ...perfil, pegatinas: fila.filter(x => x !== id) }) });
    if (fila.length >= PEGATINAS) return error('pegatinas_llenas');
    return ok({ perfil: Object.freeze({ ...perfil, pegatinas: [...fila, id] }) });
  }
  // deja el perfil solo con lo que existe y (si se pasa `yo`) lo que se tiene: lo demás vuelve a lo de serie
  function limpia(perfil, cat, yo) {
    const base = inicial(cat), p = {}, vale = (t, id) => !!busca(cat, t, id) && (!yo || loTiene(cat, t, id, yo));
    const src = perfil && typeof perfil === 'object' ? perfil : {};
    for (const t of TIPOS) if (t !== 'pegatina') p[t] = vale(t, src[t]) ? src[t] : base[t];
    const fila = Array.isArray(src.pegatinas) ? [...new Set(src.pegatinas)].filter(id => vale('pegatina', id)) : base.pegatinas;
    p.pegatinas = fila.slice(0, PEGATINAS);
    if (insigniaDe(src, yo)) p.insignia = true;   // solo si la hay: el perfil de quien no la tiene queda como siempre
    return Object.freeze(p);
  }
  // la insignia «Fundador» (tarea 415): la propia, de quien tiene la bandeja (`yo.fundador`); la del rival (sin `yo`), el booleano que manda su móvil
  const insigniaDe = (src, yo) => (yo ? !!yo.fundador : src.insignia === true);
  // lo que se manda al rival por la sala: solo ids, con claves cortas
  function publico(perfil) {
    const d = {};
    for (const t of TIPOS) if (t !== 'pegatina') d[CORTO[t]] = perfil[t];
    d[CORTO.pegatina] = (perfil.pegatinas || []).slice(0, PEGATINAS);
    if (perfil.insignia) d.i = 1;   // un booleano más: las versiones anteriores no lo conocen y lo ignoran
    return d;
  }
  // lo que llega del rival: nunca se fía, lo que no exista en el catálogo se cambia por lo de serie
  function deRival(datos, cat) {
    const d = datos && typeof datos === 'object' ? datos : {}, p = {};
    for (const t of TIPOS) p[t === 'pegatina' ? 'pegatinas' : t] = d[CORTO[t]];
    if (d.i === 1) p.insignia = true;
    return limpia(p, cat, null);
  }
  // el perfil del rival en un duelo contra gente: de la lista de pop_perfil_sala (servidor/150; [{ orden, perfil }]) el de su orden, ya
  // comprobado por el servidor pero limpiado igual; si no está o nunca se puso nada, lo de serie (lo gratis)
  function deSala(lista, orden, cat) {
    const e = Array.isArray(lista) ? lista.find(x => x && x.orden === orden) : null;
    return limpia(e && e.perfil, cat, null);
  }
  // el dibujo de fondo que lleva un perfil (limpiado contra el catálogo: lo desconocido es lo de serie; null si ese fondo no es un dibujo) y los de
  // todo el catálogo: lo que hay que tener cargado para pintar ese panel o la lista de fondos (js/comun/partida/carga-dibujos.js, PP_CARGA.deFondos)
  const fondoDe = (perfil, cat) => { const d = busca(cat, 'fondo', limpia(perfil, cat, null).fondo); return (d && d.img) || null; };
  const fondosDeCatalogo = cat => (cat.fondo || []).map(d => d.img).filter(Boolean);
  // ¿sale en la lista del perfil? Los del álbum (`coleccion`) solo si los tienes; los `alfa` (aún sin salir en la release), en la alfa y en desarrollo o si ya los tienes
  const visible = (d, tengo, alfa) => (!d.coleccion || tengo) && (!d.alfa || !!alfa || tengo);
  return { TIPOS, PEGATINAS, visible, busca, articulo, reclamo, gratis, loTiene, precio, comprar, inicial, poner, limpia, publico, deRival, deSala, fondoDe, fondosDeCatalogo };
})());
