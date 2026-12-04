// Fans of Pop · JEFES DISFRAZADOS DE CADA MUNDO (tarea 152, nodo A10; diseño en docs/pop/tarea-152/region-2-diseno.md): desde la región 2, cada mundo
// tiene su jefe (un villano de Microblizz o de Phony disfrazado del mundo) en vez del CEO de siempre. Aquí está la lista y cómo se consulta;
// los datos de cada región van en su archivo (js/comun/mundos/regiones/r02-jefes.js). Un jefe es un rival más: ppSlimeDe lo encuentra aquí
// (js/comun/coleccion/coleccion-juego.js), su dibujo es img-liso/sl-<id>.png y lo pide el mundo al pintarse (PP_YOSHI.pide, js/comun/dibujo/yoshi-nuevo.js).
// Cada jefe: { id, nombre, mundo (el nombre de su fondo sin «fondo-»), color y color2 (el dibujo de repuesto), frase y titulo (su panel del VS) }.
'use strict';
const PP_JEFES = (() => {
  const porId = new Map(), porMundo = new Map();
  function registra(lista) {
    for (const j of lista) {
      if (porId.has(j.id) || porMundo.has(j.mundo)) throw new Error('PP_JEFES: el jefe «' + j.id + '» o su mundo «' + j.mundo + '» ya están');
      const d = Object.freeze({ ...j, rival: true, pinta: '', pasiva: '', texto: '', fx: Object.freeze({}) });
      porId.set(j.id, d); porMundo.set(j.mundo, d);
    }
  }
  const de = id => porId.get(id) || null;
  // el jefe de un mundo por su fondo ('fondo-prado' → el de StarBot), o null si ese mundo no tiene jefe propio
  const delFondo = fondo => porMundo.get(String(fondo).replace('fondo-', '')) || null;
  return Object.freeze({ registra, de, delFondo });
})();
if (typeof module !== 'undefined') module.exports = PP_JEFES;
