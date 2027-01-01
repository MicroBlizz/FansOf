// Fans Of · /gestion, CIUDAD (dominio): a qué barrio va cada tarea, los barrios con obra, los juegos en calma y las cuentas por juego. Puro.
'use strict';
CIUDAD.Barrios = (() => {
  const { alta } = CIUDAD.Texto;
  const COMUN = new Set(['general', 'core', 'web', 'gestion', 'servidor', 'herramientas', 'demos']);
  const delJuego = juego => (!juego || COMUN.has(juego) ? 'comun' : juego);
  const prefijo = corto => /^([^:]{2,16}):/.exec(corto);

  // muchas tareas de un juego están apuntadas como «general»: manda el nombre que llevan delante
  function de(corto, juego, juegos) {
    const m = prefijo(corto), j = m && m[1].toLowerCase();
    if (j && juegos.has(j) && !COMUN.has(j)) return j;
    const suyo = delJuego(juego);
    return suyo === 'comun' && /\bsquish\b/i.test(corto) ? 'squish' : suyo;
  }

  // el barrio ya dice de qué juego es: se quita el prefijo del nombre de la tarea
  function pela(corto, barrio) {
    const m = /^([^:]{2,16}): (.)(.*)$/.exec(corto);
    const sobra = m && (m[1].toLowerCase() === barrio || (barrio === 'comun' && m[1] === 'Web'));
    return sobra ? m[2].toUpperCase() + m[3] : corto;
  }

  const nombre = (barrio, nombreJuego) => (barrio === 'comun' ? 'Lo común' : nombreJuego(barrio) || alta(barrio));

  function cuentas(porJuego) {
    const c = new Map();
    for (const q of porJuego) {
      const b = delJuego(q.juego), v = c.get(b) || { hechas: 0, ideas: 0 };
      c.set(b, { hechas: v.hechas + (q.hechas || 0), ideas: v.ideas + (q.ideas || 0) });
    }
    return c;
  }

  const total = (porJuego, campo) => porJuego.reduce((n, q) => n + (q[campo] || 0), 0);

  function lista(abiertos, porJuego, nombreJuego) {
    const c = cuentas(porJuego);
    return abiertos.map(b => ({ id: b, nombre: nombre(b, nombreJuego), ...(c.get(b) || { hechas: 0, ideas: 0 }) }));
  }

  function calma(abiertos, porJuego, nombreJuego) {
    const quietos = porJuego.filter(q => delJuego(q.juego) !== 'comun' && !abiertos.includes(q.juego));
    quietos.sort((a, b) => (b.hechas || 0) - (a.hechas || 0));
    return { nombre: 'Juegos en calma', lista: quietos.map(q => [nombre(q.juego, nombreJuego), q.hechas || 0, q.ideas || 0]) };
  }

  return { de, pela, nombre, lista, calma, total };
})();
