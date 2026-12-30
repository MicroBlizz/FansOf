// Fans Of · portada · de novedades/resumen.json a lo que usa la ventana NOVEDADES (las ENTRADAS de cada tarjeta), su inglés (resumen-en.json, solo si el idioma no es
// español) y el historial completo de un juego, que solo se baja cuando hace falta (la ficha o el desplegable «Novedades» de una tarjeta).
// Lógica sin pantalla: la usan novedades/ventana.js y biblioteca/tienda.js.
'use strict';
const NOVEDADES_RESUMEN = (() => {
  // Del resumen (sin 'fuente', las notas son las del propio juego: <carpeta>js/novedades.js) y los ids de las tarjetas: las ENTRADAS ({ ver, entries: [la última nota], propias, notas, fuente, diccionarios }) y los ids que el resumen no conoce.
  function entradasDe(resumen, ids) {
    const juegos = (resumen && resumen.juegos) || {}, entradas = {}, faltan = [];
    for (const id of ids) {
      const r = juegos[id];
      if (!r) { faltan.push(id); continue; }
      entradas[id] = { ver: r.ver, entries: r.ultima ? [r.ultima] : [], propias: !r.fuente, notas: r.notas || 0, fuente: r.fuente || r.carpeta + 'js/novedades.js', diccionarios: r.diccionarios || [] };
    }
    return { entradas, faltan };
  }
  // De resumen-en.json ({ id: { frase: inglés } }) y los ids de las tarjetas: los diccionarios de las últimas notas (para IDIOMA.add), en el orden de los ids.
  const inglesDe = (en, ids) => ['*', ...ids].filter(id => en && en[id]).map(id => en[id]);
  // ¿falta por bajar lo anterior a la última nota?
  const faltaHistorial = e => !!e && !e.completo && e.notas > e.entries.length;
  // historialDe(id): Promise que baja (una sola vez por fuente, sin caché) el js/novedades.js del juego, saca su NEWS y, si la página no está en español,
  // carga antes sus diccionarios (en orden). Deja ENTRADAS[id].entries con todo y .completo. Un fallo no se recuerda: se puede reintentar.
  function crearHistorial({ entradas, text, grab, cargaScript, enEspanol }) {
    const bajadas = {};
    const bajar = e => {
      if (!bajadas[e.fuente]) {
        bajadas[e.fuente] = text(e.fuente).then(src => {
          const todas = grab(src, 'NEWS', '];');
          if (!todas) throw new Error('sin NEWS en ' + e.fuente);
          return (enEspanol() ? Promise.resolve() : e.diccionarios.reduce((p, d) => p.then(() => cargaScript(d)), Promise.resolve())).then(() => todas);
        });
        bajadas[e.fuente].catch(() => { delete bajadas[e.fuente]; });   // el fallo le llega a quien pidió; aquí solo se olvida para poder reintentar
      }
      return bajadas[e.fuente];
    };
    return id => {
      const e = entradas[id];
      if (!e) return Promise.reject(new Error('juego sin entrada: ' + id));
      if (e.completo) return Promise.resolve(e.entries);
      return bajar(e).then(todas => { e.entries = todas; e.completo = true; return todas; });
    };
  }
  // Lo que se hace al abrir la ficha de un juego o el desplegable «Novedades» de su tarjeta. `e` es ENTRADAS[id] y `vista` = { cargando(), pinta(entries), falla(error), vigente() }:
  // sin entrada (aún no llegó resumen.json) no se hace nada, y quien lo recibe vuelve a llamar con los desplegables que ya estén abiertos; con el historial ya bajado (por la
  // otra vía) se pinta sin pedir nada; si falta, se pide con «cargando» antes, y un fallo no borra lo que se ve ni se recuerda (se reintenta al volver a abrir). Devuelve
  // una promesa con lo que pasó: 'sin-resumen', 'listo', 'bajado' o 'fallo' (el caso de `vigente()` falso, que se cerró antes de llegar, también cuenta como 'bajado' o 'fallo').
  function alAbrirHistorial(id, e, historialDe, vista) {
    if (!e) return Promise.resolve('sin-resumen');
    if (!faltaHistorial(e)) { vista.pinta(e.entries); return Promise.resolve('listo'); }
    vista.cargando();
    return historialDe(id).then(
      () => { if (vista.vigente()) vista.pinta(e.entries); return 'bajado'; },
      err => { if (vista.vigente()) vista.falla(err); return 'fallo'; });
  }
  return { entradasDe, inglesDe, faltaHistorial, crearHistorial, alAbrirHistorial };
})();
