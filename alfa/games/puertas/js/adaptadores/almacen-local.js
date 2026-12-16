// Puertas Giratorias · adaptador · ALMACÉN LOCAL: el récord (mejor puntuación y si ya se jugó alguna vez, para la ayuda del principio)
// en el localStorage de este móvil, con la clave de AJUSTES.guardado (`for-puertas-v1`). Sin almacenamiento (modo privado) o con el
// JSON roto se juega igual, sin guardar.
'use strict';
PG.creaAlmacenLocal = (clave, almacenamiento) => ({
  carga() {
    try { return JSON.parse(almacenamiento.getItem(clave)) || { record: 0, partidas: 0 }; } catch (e) { return { record: 0, partidas: 0 }; }   // sin almacenamiento o JSON roto: de cero
  },
  guarda(datos) {
    try { almacenamiento.setItem(clave, JSON.stringify(datos)); return true; } catch (e) { return false; }   // sin almacenamiento: se juega igual
  },
});
