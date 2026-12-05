// Fans of Pop · JEFES DISFRAZADOS DE CADA MUNDO (tarea 152, nodo A10; diseño en docs/pop/tarea-152/region-2-diseno.md): desde la región 2, cada mundo
// tiene su jefe (un villano de Microblizz o de Phony disfrazado del mundo) en vez del CEO de siempre. Aquí está la lista y cómo se consulta;
// los datos de cada región van en su archivo (js/comun/mundos/regiones/r02-jefes.js). Un jefe es un rival más: ppSlimeDe lo encuentra aquí
// (js/comun/coleccion/coleccion-juego.js), su dibujo es img-liso/sl-<id>.png y baja con los dibujos de su mundo (js/comun/partida/carga-dibujos.js).
// Cada jefe: { id, nombre, mundo (el nombre de su fondo sin «fondo-»), color y color2 (el dibujo de repuesto), frase y titulo (su panel del VS) }.
// `activa` (opcional): se pregunta en cada consulta y, si dice que no, la tanda no existe (null), como un flag (región 1, tarea 624).
'use strict';
const PP_JEFES = (() => {
  const porId = new Map(), porMundo = new Map(), activaDe = new Map();
  function registra(lista, activa = () => true) {
    for (const j of lista) {
      if (porId.has(j.id) || porMundo.has(j.mundo)) throw new Error('PP_JEFES: el jefe «' + j.id + '» o su mundo «' + j.mundo + '» ya están');
      const d = Object.freeze({ ...j, rival: true, pinta: '', pasiva: '', texto: '', fx: Object.freeze({}) });
      porId.set(j.id, d); porMundo.set(j.mundo, d); activaDe.set(d, activa);
    }
  }
  const siActivo = d => (d && activaDe.get(d)() ? d : null);
  const de = id => siActivo(porId.get(id));
  // el jefe de un mundo por su fondo ('fondo-prado' → el de StarBot), o null si ese mundo no tiene jefe propio
  const delFondo = fondo => siActivo(porMundo.get(String(fondo).replace('fondo-', '')));
  return Object.freeze({ registra, de, delFondo });
})();
if (typeof module !== 'undefined') module.exports = PP_JEFES;
