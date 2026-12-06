// Fans of Pop · CARRERA DE GLOBOS (Lola narra; tarea 125): la frase corta que dice Lola en la ventana de la carrera según cómo va.
// Puro: recibe la clasificación (PP_CARRERA.clasificacion), lo que pasó en la última vuelta, el final y el nombre de cada rival, y devuelve
// { t, v }: el texto en español con sus huecos {x} y los valores (la ventana lo pasa por tr). Sin SAVE, reloj, azar ni DOM.
'use strict';
const PP_CARRERA_NARRA = (() => {
  const f = Object.freeze;
  const frase = (t, v = {}) => f({ t, v: f(v) });
  // la carrera acabó: llegaste con premio, sin premio por el tope o no llegaste entre los 5
  const final = fin => {
    if (!fin.puesto) return frase('¡Cinco globos ya meriendan! Empieza otra carrera.');
    if (fin.tope) return frase('¡Llegaste {p}.º! Hoy ya no quedan premios, pero ¡qué carrerón!', { p: fin.puesto });
    return frase('¡Llegaste {p}.º! Toma tu cesta de merienda.', { p: fin.puesto });
  };
  // lo más gracioso de la última vuelta: alguien que llegó o una excusa
  const suceso = (ultimos, nombre, excusas) => {
    const llego = ultimos.find(s => s.llego);
    if (llego) return frase('¡{nombre} ya está merendando!', { nombre: nombre(llego.id) });
    const parado = ultimos.find(s => Number.isInteger(s.excusa) && excusas[s.excusa]);
    return parado ? frase('{nombre}: «{excusa}»', { nombre: nombre(parado.id), excusa: excusas[parado.excusa] }) : null;
  };
  // cómo vas tú
  const como = (clasif, nombre) => {
    const tu = clasif.find(x => x.id === 'tu'), lider = clasif[0];
    if (tu.puntos === 0) return frase('¡Gana niveles y tu globo sube! Difíciles y jefes, el doble.');
    if (tu.puesto === 1) return frase('¡Vas primero! Que no te alcancen.');
    if (lider.puntos - tu.puntos >= 4) return frase('¡{nombre} va como un cohete!', { nombre: nombre(lider.id) });
    if (tu.puesto <= 5) return frase('Vas {p}.º. ¡Estás en premio!', { p: tu.puesto });
    return frase('Vas {p}.º. ¡Los 5 primeros ganan premio!', { p: tu.puesto });
  };
  // `excusas`: la lista de PP_CARRERA_DATOS.EXCUSAS; `nombre(id)`: el nombre del rival
  const dice = ({ clasif, ultimos = [], fin, nombre, excusas = [] }) =>
    (fin ? final(fin) : suceso(ultimos, nombre, excusas) || como(clasif, nombre));
  return f({ dice });
})();
if (typeof module !== 'undefined') module.exports = PP_CARRERA_NARRA;
