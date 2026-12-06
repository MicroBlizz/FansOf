// Fans of Armada · AR: el único objeto global del juego. Cada archivo cuelga de él sus piezas (AR.geo, AR.Nave, AR.Partida…) y
// principal.js las compone al arrancar. Capas (docs/calidad/ARQUITECTURA.md): dominio/ (las reglas, puras), aplicacion/ (la partida) y
// adaptadores/ (lienzo, puntero y pantalla).
'use strict';
const AR = {};
// un resultado de dominio: lo que ha salido bien, o un error con nombre (nunca una excepción por una regla incumplida)
AR.ok = valor => ({ ok: true, valor });
AR.error = (error, datos) => ({ ok: false, error, datos });
