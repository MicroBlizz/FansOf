// Fans of Pop · SALTAR AL JEFE (dominio; tarea #95, ADR 152): cuando te atascas en el jefe de un mundo, abres el mundo siguiente
// pagando perlas y el jefe se queda PENDIENTE, esperándote. Las reglas, en funciones puras y datos congelados (sin reloj, azar, SAVE,
// red ni dibujo): cuándo se ofrece y si llegan las perlas. Qué pasa al saltar y al ganarle después lo decide PP_AVANCE (avance-reglas.js);
// los pendientes son la lista de mundos con el jefe saltado (PP_P.pendientes). El precio y los fallos están en PP_CFG.saltarJefe (js/comun/partida/ajustes.js). Los errores son resultados con nombre:
// no_es_jefe, modo, no_toca, ultimo_mundo, pocos_fallos, ya_pendiente, no_pendiente y faltan_perlas.
'use strict';
const PP_SALTO = Object.freeze((() => {
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = (e, mas = {}) => Object.freeze({ ok: false, error: e, ...mas });
  const natural = n => Number.isInteger(n) && n >= 0;
  // la lista tal como se guarda: mundos (enteros desde 0), sin repetir y en orden; lo que no vale se descarta
  const limpia = lista => Object.freeze([...new Set((Array.isArray(lista) ? lista : []).filter(natural))].sort((a, b) => a - b));
  const esPendiente = (lista, mundo) => limpia(lista).includes(mundo);
  // lo que cuesta saltar el jefe de `mundo`: el de siempre, o el propio del jefazo si `cfg.jefazos` lo trae (tarea 573: el del mundo 20, 60)
  const precio = (mundo, cfg) => (cfg.jefazos && Number.isInteger(cfg.jefazos[mundo]) ? cfg.jefazos[mundo] : cfg.perlas);
  // ¿sale el botón? Solo en el jefe fácil que toca (`toca`: lo dice PP_AVANCE.ofrecible, ya calculado), nunca en el último mundo, y desde
  // `cfg.fallos` fallos en ese jefe (contando el que se acaba de perder). `mundos`: cuántos mundos hay.
  function ofrece({ jefe, dif, toca, mundo, fallos, mundos }, cfg) {
    if (!jefe) return error('no_es_jefe');
    if (dif) return error('modo');
    if (!toca) return error('no_toca');
    if (mundo + 1 >= mundos) return error('ultimo_mundo');
    if (!(fallos >= cfg.fallos)) return error('pocos_fallos');
    return ok({ siguiente: mundo + 1, perlas: precio(mundo, cfg) });
  }
  // ¿llegan las perlas? Si no, cuántas faltan (para «Te faltan N perlas»)
  function paga(perlas, precio) {
    const tengo = natural(perlas) ? perlas : 0;
    return tengo >= precio ? ok({ quedan: tengo - precio }) : error('faltan_perlas', { faltan: precio - tengo });
  }
  return { limpia, esPendiente, precio, ofrece, paga };
})());
if (typeof module !== 'undefined') module.exports = PP_SALTO;
