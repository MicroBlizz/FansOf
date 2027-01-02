// Fans of Pop · EL DIBUJO DE CADA GORRO (tarea 965, ADR 462): arte de Yoshi en img-liso/gj-<gorro>.png, preparado con
// herramientas/comfyui/pop/preparar_gorros.py
// (los de la región 6, preparar_casita_trajes_r6.py). Todos en un lienzo de 200×160 con el centro de la cabeza en x = 100 y apoyados abajo.
'use strict';
const PP_TRAJE_DIBUJO = (() => {
  const IDS = Object.freeze(['flor', 'chef', 'helado', 'paja', 'fiesta', 'aureola', 'corona', 'marinero', 'lazo', 'antenas',
    'revisor', 'visera', 'obra', 'yelmo', 'casco', 'auriculares', 'aviador', 'manzana', 'torre', 'realeza']);
  const clave = id => (IDS.includes(id) ? 'gj-' + id : '');   // '' si no hay tal gorro
  return Object.freeze({ clave });
})();
