// Fans Of · LA PORTADA CORTA · las reglas (tarea 1001): qué enlaces abren la biblioteca entera y qué novedades se enseñan. Sin pantalla ni red.
'use strict';
const PORTADA_PRINCIPAL_REGLA = (() => {
  // los apartados que se ven siempre: un enlace a cualquier otro (#biblioteca, #catalogo, #g-pop…) abre la biblioteca
  const A_LA_VISTA = ['', 'inicio', 'principales', 'novedades', 'lo-ultimo', 'quienes', 'votacion', 'cuenta', 'legal', 'comunidad'];
  const PRINCIPALES = ['g-pop', 'g-rumble', 'g-rouflage', 'g-karts'];
  const abre = hash => !A_LA_VISTA.includes(String(hash || '').replace(/^#/, ''));

  // la primera frase de una nota, sin etiquetas: «MUNDO DE NIEVE: ha llegado la Navidad.»
  const frase = nota => {
    const limpia = String(nota).replace(/<[^>]*>/g, '');
    const fin = limpia.search(/[.!?](\s|$)/);
    return fin < 0 ? limpia : limpia.slice(0, fin + 1);
  };

  // el relleno que llevan todos los juegos a la vez no es una novedad de ninguno
  const RELLENO = /MEJORAS POR DENTRO/;

  // Las `cuantas` notas más recientes de los juegos principales: resumen y fechas son novedades/resumen.json y fechas.json; ingles, resumen-en.json o null
  function novedades(resumen, fechas, ingles, cuantas = 3) {
    const reciente = id => fechas[id.slice(2)] || '';
    const juegos = PRINCIPALES.filter(id => !resumen.juegos[id]?.alfa).sort((a, b) => reciente(b).localeCompare(reciente(a)));
    const notas = juegos.flatMap(id => (resumen.juegos[id]?.ultima?.real || []).filter(es => !RELLENO.test(es))
      .map(es => ({ juego: id.slice(2), texto: frase(ingles?.[id]?.[es] || ingles?.['*']?.[es] || es) })));
    return notas.slice(0, cuantas);
  }
  return { abre, frase, novedades };
})();
if (typeof module !== 'undefined') module.exports = PORTADA_PRINCIPAL_REGLA;
