// Fans of Pop · AJUSTES DE LOS DUELOS NUEVOS (tarea 486, ADR 266): las cifras de la escalera de duelos nuevos
// (js/comun/nim/duelo-cruz.js). Van aparte de js/comun/partida/ajustes.js, que ya no cabe, y se cuelgan de PP_CFG como el resto. Se ajustan jugando.
'use strict';
PP_CFG.dueloCruz = Object.freeze({
  tope: 16,   // burbujas como mucho en el tablero de un jefe con 'tramo' o 'cruz' (con más, el cálculo exacto ya no llega a tiempo)
  // cuántas medias jugadas ve cada rival (Infinity: juega perfecto). Bunny solo evita reventar la última; el CEO no falla
  vista: Object.freeze({ bunny: 1, lola: 2, becario: 3, cofre: 4, ceo: Infinity, ceoespacial: Infinity, jefe: Infinity, defecto: 3 }),   // jefe: los disfrazados de la región 2 (PP_JEFES)
  // pero en los primeros mundos ve menos: como mucho topeInicial + topePorMundo × mundo (desde perfectoDesde, ya sin tope)
  topeInicial: 2, topePorMundo: 1, perfectoDesde: 8,
  dificil: 1, pesadilla: 3,   // en los modos Difícil y Pesadilla, el rival ve estas de más
  // RITMO DE LA BARRA DE ESTRELLAS (el único sitio que hay que tocar; ADR 448). Segundos de TU turno que dan cada estrella:
  // base + porBurbuja × burbujas del tablero. Las 3 estrellas son para quien piensa menos que eso en todo el duelo. Los errores no quitan.
  //   suave:    { base: 20, porBurbuja: 1 }     12 burbujas 32 s · 16 → 36 s · 25 → 45 s · 36 → 56 s
  //   elegido:  { base: 10, porBurbuja: 0.75 }  12 burbujas 19 s · 16 → 22 s · 25 → 29 s · 36 → 37 s
  //   exigente: { base: 6, porBurbuja: 0.5 }    12 burbujas 12 s · 16 → 14 s · 25 → 19 s · 36 → 24 s
  barra: Object.freeze({ base: 10, porBurbuja: 0.75 }),
  trozo: 0,
  avisoSeg: 6,   // los últimos segundos de una estrella: late para avisar de que se va
});
// el duelo contra gente (tarea 694, ADR 400; js/modos/duelo/pvp.js y pvp-reglas.js), en ms salvo aviso: tope de cada turno; margen de más antes de dar por
// perdido al rival por tiempo (su reloj empezó un poco después); sin ninguna señal suya en `ausente`, se ha ido; si tú estás fuera de la app `fuera` o
// más, pierdes al volver (menos que `ausente`, para que nunca ganen los dos); cada `latido` se manda tu señal; `aviso`: segundos finales que se ven
PP_CFG.dueloGente = Object.freeze({ turno: 60000, margen: 20000, ausente: 60000, fuera: 45000, latido: 5000, aviso: 15,
  // `pausa` (tarea 885): lo que puede parar tu reloj Lola en todo el duelo (su globo del primer duelo dura unos 3,5 s). Cabe en `margen` junto con lo que
  // ya cubría: la jugada que el rival ve reventar burbuja a burbuja (hasta 2,2 s), un reenvío de la entrega segura (3 s) y una mirada de cada lado (2 latidos)
  pausa: 4000, lolaCada: 250 });   // lolaCada: cada cuánto se mira si habla Lola (ms)
