// Fans of Pop · LA NUEVA DIFICULTAD (tarea 494 del tablero, ADR 269; flag `nueva-dificultad`): lo que cambia con el flag abierto y el único lugar que
// lo lee. Con el flag cerrado Pop es el de siempre (PP_SLIMES, PP_COMP y el generador de niveles, tal cual); con él abierto, los toques de los niveles
// cuentan el equipo y la racha (js/comun/coleccion/lista-equipo.js), los compañeros son más flojos (las cifras y textos de aquí, que pisan a los de siempre),
// el Cofre ya no da toques y los compañeros se activan al tocarlos (js/comun/partida/pulsar.js).
// PP_DIFICIL es dominio: datos y funciones puras, sin flag ni reloj. `ppNuevaDificultad` es lo único que pregunta al flag; lo usan ppSlimeDe y ppHabDe
// (js/comun/coleccion/coleccion-juego.js), ppNivel y ppConstruye (js/comun/mundos/niveles.js: la caché de niveles separa los dos modos), ppPremioGordo (js/comun/partida/partida.js) y js/comun/partida/pulsar.js.
'use strict';
const ppNuevaDificultad = () => NUCLEO.flag('nueva-dificultad', 'Pop: nueva dificultad (tarea 494): los toques cuentan el equipo y la racha, compañeros más flojos que se activan al tocarlos', false);

const PP_DIFICIL = Object.freeze((() => {
  const f = Object.freeze;
  // lo que pisa a un compañero (su id de PP_SLIMES o PP_COMP.NUEVOS): su `fx` entero y, si cambia lo que dice, su `texto`.
  // Los que saltan, cada 13 a 18 pops para que salten casi siempre una vez por nivel (un nivel da unos 14-25 pops y la barra se vacía al empezar;
  // con el triple no saltaban nunca: Pepins, 03-12-2026, tarea 533); el Becario, con un COMBO x5; el Cofre ya no da toques (Pepins, 01-12-2026)
  const slimes = f({
    bunny: f({ texto: 'Cada 14 pops, hace pop en una burbuja buena.', fx: f({ salta: 14, golpes: 1 }) }),
    becario: f({ texto: 'Con un COMBO x5, tu siguiente toque no cuenta.', fx: f({ combo: 5, gratis: 1 }) }),
    cofre: f({ texto: 'Con 5 pops en un toque, +1 corazón (máximo 3 veces al día).', fx: f({ premio: 1 }) }),
    ceo: f({ texto: 'Cada 15 pops, hace pop en dos burbujas buenas.', fx: f({ salta: 15, golpes: 2 }) }),
    copito: f({ texto: 'Cada 13 pops, hace pop en un hielo.', fx: f({ salta: 13, golpes: 1, prefiere: 1 }) }),
    medusa: f({ texto: 'Cada 14 pops, hace pop en una concha.', fx: f({ salta: 14, golpes: 1, prefiere: 2 }) }),
    algodon: f({ texto: 'Cada 16 pops llueve azúcar sobre tres burbujas buenas.', fx: f({ salta: 16, golpes: 3 }) }),
    hada: f({ texto: 'Cada 16 pops vuela a un cohete y lo apaga: hace pop sin levantar nada.', fx: f({ salta: 16, golpes: 1, prefiere: 3 }) }),
    sirena: f({ texto: 'Cada 14 pops, hace pop en una burbujeante.', fx: f({ salta: 14, golpes: 1, prefiere: 4 }) }),
    astro: f({ texto: 'Cada 18 pops caen estrellas sobre cuatro burbujas buenas.', fx: f({ salta: 18, golpes: 4 }) }),
    pinguino: f({ fx: f({ salta: 13, golpes: 1, prefiere: 1 }) }),
    cangrejo: f({ fx: f({ salta: 15, golpes: 1, prefiere: 2 }) }),
    pulpito: f({ fx: f({ salta: 14, golpes: 1, prefiere: 4 }) }),
  });
  // el texto de las habilidades de PP_COMP.HAB que cambian (el álbum y el equipo)
  const habilidades = f({
    horas: 'Con un COMBO x5, el siguiente toque no cuenta.',
    gordo: 'Con 5 pops en un toque, +1 corazón (máximo 3 veces al día).',
  });
  const hechos = new Map();   // los datos ya mezclados de cada compañero (solo se mezclan una vez)

  // lo que hace un compañero con la nueva dificultad: su `fx` de aquí o, si no cambia, el de siempre (`base`)
  const fxDe = (id, base) => (slimes[id] ? slimes[id].fx : base);
  // sus datos (nombre, color, fx, texto...) con lo de aquí encima de los de siempre (`base`: lo de PP_SLIMES o PP_COMP.NUEVOS)
  function datosDe(id, base) {
    if (!slimes[id] || !base) return base;
    const antes = hechos.get(id);
    if (antes && antes.base === base) return antes.datos;
    const datos = f({ ...base, ...slimes[id] });
    hechos.set(id, { base, datos });
    return datos;
  }
  // una habilidad de PP_COMP.HAB (`clave`: horas, gordo...) con su texto de aquí si cambia
  const habilidad = (clave, h) => (habilidades[clave] ? f({ ...h, texto: habilidades[clave] }) : h);

  return { slimes, habilidades, fxDe, datosDe, habilidad };
})());
