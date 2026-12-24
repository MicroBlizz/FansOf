// Fans Of · /gestion → Comentarios: lo que el equipo está escribiendo en cada comentario (nota y versión) y aún no ha guardado, para que ningún
// repintado de la lista lo borre, y qué se manda al servidor al guardarlo. Sin DOM ni red: lo usa votos.js (tarea 956 del tablero).
'use strict';
const GESTION_NOTAS = (() => {
  const clave = (origen, id) => origen + ':' + id;
  // cada comentario con algo a medias: { nota?, version? }, solo los campos que se han tocado
  function crear() {
    const a = new Map();
    return {
      escribe(k, campo, texto) { a.set(k, { ...a.get(k), [campo]: texto }); },
      de: k => a.get(k) || {},
      // al guardar se olvida cada campo guardado solo si sigue como se mandó: lo escrito mientras se guardaba no se pierde
      olvida(k, enviado, guardados) { a.set(k, Object.fromEntries(Object.entries(a.get(k) || {}).filter(([c, t]) => !guardados.includes(c) || enviado[c] !== t))); },
      vacia() { a.clear(); },
    };
  }
  // qué enseñan los campos: lo que se está escribiendo o, si no se han tocado, lo guardado (sin versión que lo resolvió, la de ahora)
  const campos = (v, borrador, actual) => ({ nota: borrador.nota ?? v.gestion_nota ?? '', version: borrador.version ?? (v.resuelto_version || actual || '') });
  // el servidor solo guarda la versión de lo resuelto; en los demás estados, la versión a medias espera a «Resuelto»
  const seGuardan = estado => (estado === 'resuelto' ? ['nota', 'version'] : ['nota']);
  const hayCambios = (v, borrador) => seGuardan(v.estado).some(c => borrador[c] !== undefined);
  // guardar sin estado nuevo deja el comentario en el que está
  const peticion = (v, estado, c) => ({ funcion: v.origen === 'juego' ? 'gestion_feedback_marcar' : 'gestion_voto_marcar', datos: { p_id: Number(v.id), p_estado: estado || v.estado, p_version: c.version, p_nota: c.nota } });
  return { clave, crear, campos, seGuardan, hayCambios, peticion };
})();
