// Fans of Pop · MUNDO DE NIEVE, el catálogo de los exclusivos (tarea 857): dónde vive de verdad cada exclusivo del evento (js/comun/evento/evento.js). Lo apunta ppEventoEntregaExclusivo
// (evento-entrega.js) en SAVE.evento.exclusivos y de ahí sale lo que se tiene:
// · 'marco:acebo' es el marco `acebo` del perfil y 'avatar:duende', la pegatina `duende` (el avatar premiable más sencillo: el personaje del perfil es un amigo del álbum con sus cifras de
//   juego); ambos del catálogo del perfil (js/comun/coleccion/perfil-catalogo.js, `evento: true`), tuyos mientras estén apuntados (ppEventoPerfil, que lee perfil-juego.js; sin `logro`: el servidor aún no los conoce).
// · 'companero:copito' es el compañero `muneco` (js/comun/coleccion/companeros-evento.js; Copito ya es un amigo del Jardín), que se entrega con ppViaGana.
// La skin sigue sin catálogo (tarea 708). Todo el evento solo sale en la alfa y en desarrollo (ppEsPruebas).
'use strict';
// los exclusivos que el juego ya sabe dar de verdad: el avatar y el marco siempre (están en el perfil) y el compañero si PP_COMP_EV está cargado (solo en pruebas)
function ppEventoCatalogoHay(tipo) {
  if (tipo === 'companero') return typeof PP_COMP_EV !== 'undefined' && !!PP_COMP_EV;
  return tipo === 'avatar' || tipo === 'marco';
}
// el id del compañero de un exclusivo 'companero' (null si no hay)
const ppEventoCompaneroId = ex => (typeof PP_COMP_EV !== 'undefined' && PP_COMP_EV && PP_COMP_EV.DE_EXCLUSIVO[ex.id]) || null;
// la cosa del catálogo de verdad de un exclusivo: { tipo, id } del perfil o del álbum; null si no existe
function ppEventoCosa(ex) {
  if (ex.tipo === 'marco') return { tipo: 'marco', id: ex.id };
  if (ex.tipo === 'avatar') return { tipo: 'pegatina', id: ex.id };
  const id = ex.tipo === 'companero' ? ppEventoCompaneroId(ex) : null;
  return id ? { tipo: 'companero', id } : null;
}
// el nombre del exclusivo salido de su catálogo (`falso`, el de PP_EVENTO_VISTA.NOMBRES, si no está)
function ppEventoNombre(ex, falso) {
  const c = ppEventoCosa(ex);
  if (!c) return falso;
  const cat = c.tipo === 'companero' ? (typeof PP_COMP !== 'undefined' ? PP_COMP.NUEVOS : {}) : (typeof PP_PERFIL_CAT !== 'undefined' ? Object.fromEntries((PP_PERFIL_CAT[c.tipo] || []).map(x => [x.id, x])) : {});
  const d = cat[c.id];
  return (d && d.nombre) || falso;
}
// lo que el evento da de verdad al entregar un exclusivo NUEVO: el compañero entra en la colección (el marco y el avatar ya son tuyos al apuntarse)
function ppEventoCatalogoDa(ex) {
  const c = ppEventoCosa(ex);
  if (c && c.tipo === 'companero') ppViaGana(c.id);
}
// lo del perfil que dan los exclusivos apuntados: { 'marco:acebo': true, 'pegatina:duende': true } (yo.evento en js/comun/coleccion/perfil-juego.js; el avatar es una pegatina)
function ppEventoPerfil() {
  const lista = (typeof SAVE !== 'undefined' && SAVE.evento && SAVE.evento.exclusivos) || [];
  const r = {};
  for (const x of lista) { const c = ppEventoCosa(x); if (c && c.tipo !== 'companero') r[c.tipo + ':' + c.id] = true; }
  return r;
}
