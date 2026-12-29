// Fans Of Tapas · adaptador · ALMACÉN LOCAL: los récords y los jamones de cada dificultad, el cuchillo elegido, si ya se vio la práctica el ajuste del sonido, el bar y las marcas sin subir, en este móvil (clave
// AJUSTES.guardado). `almacenamiento` es una función que lo da, porque en un navegador que lo tiene bloqueado falla hasta pedirlo. `alCambiar(datos, nuevo)` avisa a quien lo suba a la nube. Sin almacenamiento (modo privado) o con el JSON roto se juega igual, sin guardar.
'use strict';
FT.creaAlmacenLocal = (clave, almacenamiento, alCambiar = () => {}) => {
  const NUEVO = { records: {}, jamones: {}, cuchillo: 'negro', visto: false, bar: null };
  const APARATO = { retraso: 0, porSubir: [], musica: 100, efectos: 100, vibra: true, barra: 'abajo', estilo: 'madera', estiloEspejo: 'aceitunas', prueba: { records: {}, jamones: {} } };   // prueba: lo ganado con lo que está a prueba (barra en espejo), aparte de lo de verdad
  // lo de este móvil, en su propia clave: no sube a la cuenta ni lo pisa la de otro aparato
  const lee = (k, base) => {
    try { return { ...base, ...JSON.parse(almacenamiento().getItem(k)) }; } catch (e) { console.warn('Tapas: no se puede leer lo guardado', e); return { ...base }; }
  };
  const escribe = (k, v) => {
    try { almacenamiento().setItem(k, JSON.stringify(v)); return true; } catch (e) { console.warn('Tapas: no se puede guardar', e); return false; }
  };
  let partida = lee(clave, NUEVO), aparato = lee(clave + '-aparato', APARATO);
  alCambiar(partida, false);
  return {
    get datos() { return { ...partida, ...aparato }; },
    guarda(cambios) {
      const suyas = Object.entries(cambios).filter(([k]) => k in APARATO), otras = Object.entries(cambios).filter(([k]) => !(k in APARATO));
      let escrito = true;
      if (suyas.length) { aparato = { ...aparato, ...Object.fromEntries(suyas) }; escrito = escribe(clave + '-aparato', aparato); }
      if (otras.length) { partida = { ...partida, ...Object.fromEntries(otras) }; escrito = escribe(clave, partida) && escrito; alCambiar(partida, true); }
      return escrito;
    },
  };
};
