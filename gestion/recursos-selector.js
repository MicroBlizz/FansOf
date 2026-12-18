// Fans Of · /gestion, pestaña RECURSOS: las reglas del SELECTOR DE RAMAS (dominio, sin página ni red; ADR 438): qué ramas se enseñan y cómo se rotulan, y cuántas
// salidas «sin mirar» y «en el aire» tiene cada una cuando su árbol ya está en caché (sin llamadas extra). Las marcas llegan ya mezcladas (RECURSOS_MARCAS.mezcla).
// Lo usa recursos.js. Guía: docs/guia/herramientas/galeria.md
'use strict';
const RECURSOS_SELECTOR = (() => {
  const R = typeof RECURSOS_RAMAS !== 'undefined' ? RECURSOS_RAMAS : require('./recursos-ramas.js');
  const M = typeof RECURSOS_MARCAS !== 'undefined' ? RECURSOS_MARCAS : require('./recursos-marcas.js');
  const D = typeof RECURSOS_DATOS !== 'undefined' ? RECURSOS_DATOS : require('./recursos-datos.js');
  const VISIBLES = ['imagen', 'video', 'audio', '3d'];   // lo que se puede revisar (no los json de las cadenas)

  // Las salidas de unos archivos de la rama: lo que se ve y se marca
  const salidasDe = archivos => archivos.map(a => a.ruta).filter(r => VISIBLES.includes(D.tipo(r)));
  /** { sinMirar, aire } de los archivos de una rama con esas marcas */
  function recuento(archivos, marcas) {
    const c = M.cuentas(marcas, salidasDe(archivos));
    return { sinMirar: c['sin-mirar'], aire: c.pendiente };
  }
  const plural = (n, texto) => n + ' ' + texto;
  /** El texto de un recuento para el selector; vacío si no se conoce (el árbol no estaba en caché) */
  function textoRecuento(r) {
    if (!r) return '';
    const partes = [r.sinMirar ? plural(r.sinMirar, 'sin mirar') : '', r.aire ? plural(r.aire, 'en el aire') : ''].filter(Boolean);
    return partes.join(' · ') || 'nada por mirar';
  }
  /** «12 archivos · 3.4 MB» de lo que dice el registro de la base de una rama ({ cuantos, bytes }); vacío si no hay registro de ella. tam: el formateador de bytes */
  function textoRegistro(r, tam) {
    if (!r || !(r.cuantos > 0)) return '';
    return (r.cuantos === 1 ? '1 archivo' : r.cuantos + ' archivos') + ' · ' + tam(r.bytes || 0);
  }
  /** Las opciones del selector [{ valor, texto }]: las ramas con trabajo (R.vivas), cada una con lo del registro y su recuento si los hay. ramas: [{ nombre, sha }];
   *  recuentos: { rama: { sinMirar, aire } } solo de las que se conocen; registro: { rama: { cuantos, bytes } } o null sin registro; tam: formateador de bytes */
  function opciones(ramas, recuentos = {}, registro = null, tam = String) {
    return R.vivas(ramas.map(r => r.nombre)).map(valor => {
      const resto = [textoRegistro(registro && registro[valor], tam), textoRecuento(recuentos[valor])].filter(Boolean).join(' · ');
      return { valor, texto: R.etiqueta(valor) + (resto ? ' · ' + resto : '') };
    });
  }
  return Object.freeze({ salidasDe, recuento, textoRecuento, textoRegistro, opciones });
})();
if (typeof module !== 'undefined') module.exports = RECURSOS_SELECTOR;   // en node (tests/gestion/recursos-selector.test.mjs) solo se carga
