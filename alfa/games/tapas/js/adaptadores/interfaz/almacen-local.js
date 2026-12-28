// Fans Of Tapas · adaptador · ALMACÉN LOCAL: los récords y los jamones de cada dificultad, el cuchillo elegido, si ya se vio la práctica y el ajuste del sonido, en este móvil (clave
// AJUSTES.guardado). `almacenamiento` es una función que lo da, porque en un navegador que lo tiene bloqueado falla hasta pedirlo. Sin almacenamiento (modo privado) o con el JSON roto se juega igual, sin guardar.
'use strict';
FT.creaAlmacenLocal = (clave, almacenamiento) => {
  const NUEVO = { records: {}, jamones: {}, cuchillo: 'negro', visto: false, retraso: 0 };
  let datos;
  try { datos = { ...NUEVO, ...JSON.parse(almacenamiento().getItem(clave)) }; } catch (e) { console.warn('Tapas: no se puede leer lo guardado', e); datos = { ...NUEVO }; }
  return {
    get datos() { return datos; },
    guarda(cambios) {
      datos = { ...datos, ...cambios };
      try { almacenamiento().setItem(clave, JSON.stringify(datos)); return true; } catch (e) { console.warn('Tapas: no se puede guardar', e); return false; }
    },
  };
};
