// Fans Of Tapas · datos · NIVELES: los trozos de la canción y las cuatro dificultades, que son listas de trozos cada vez más largas. Cada
// trozo dura una frase (16 pulsos) y dice de qué grabación sale (`de`: 0 la canción, 1 los trozos de más), en qué pulso de ella empieza
// (`en`), cómo está el boquerón (`modo`), cada cuántos pulsos salta una tapa (`tapa`) y cuántas bolas trae (`fuerza`, de 0 a 2).
'use strict';
FT.TROZOS = (() => {
  const cancion = (n, modo, tapa, fuerza) => ({ de: 0, en: 4 + 16 * n, modo, tapa, fuerza });
  const mas = (n, modo, tapa, fuerza) => ({ de: 1, en: 1 + 18 * n, modo, tapa, fuerza });   // en la segunda grabación hay 2 pulsos de eco entre trozo y trozo
  return FT.congela({
    a1: cancion(0, 'normal', 8, 0), b1: cancion(1, 'normal', 8, 1), tablao: cancion(2, 'tablao', 8, 1), b2: cancion(3, 'normal', 4, 1),
    solo: cancion(4, 'solo', 2, 0), a2: cancion(5, 'normal', 4, 1), tablao2: cancion(6, 'tablao', 8, 1), final: cancion(7, 'normal', 4, 2),
    taconeo: mas(0, 'solo', 4, 0), falseta: mas(1, 'tablao', 8, 1), lento: mas(2, 'normal', 2, 0), alegre: mas(3, 'normal', 4, 1), duelo: mas(4, 'solo', 4, 1),
    sube1: mas(5, 'normal', 4, 2), sube2: mas(6, 'normal', 4, 2), arpegios: mas(7, 'solo', 2, 1), quieto: mas(8, 'tablao', 8, 0),
  });
})();
// `patrones`: en qué pulsos de cada 8 hay que cortar, para fuerza 0, 1 y 2
FT.NIVELES = FT.congela([
  { id: 'facil', nombre: 'Fácil', tabla: 'facil2', trozos: 'a1 b1 tablao b2 solo a2 tablao2 final'.split(' '),
    patrones: [[0, 4], [0, 2, 4, 6], [0, 2, 4, 6, 7]], rafagas: [{ en: 8, golpes: 2 }] },
  { id: 'normal', nombre: 'Normal', tabla: 'normal2', trozos: 'a1 b1 tablao b2 taconeo alegre falseta duelo solo a2 tablao2 final'.split(' '),
    patrones: [[0, 4], [0, 2, 4, 6], [0, 2, 3, 4, 6, 7]], rafagas: [{ en: 4, golpes: 2 }, { en: 12, golpes: 2 }] },
  { id: 'dificil', nombre: 'Difícil', tabla: 'dificil2', trozos: 'a1 b1 tablao b2 falseta duelo alegre solo lento b1 taconeo sube1 sube2 arpegios quieto a2 tablao2 final'.split(' '),
    patrones: [[0, 2, 4, 6], [0, 2, 4, 6, 7], [0, 1, 2, 4, 5, 6]], rafagas: [{ en: 4, golpes: 2 }, { en: 12, golpes: 3 }] },
  { id: 'pesadilla', nombre: 'Pesadilla', tabla: 'pesadilla3',
    trozos: ('a1 b1 tablao b2 taconeo alegre falseta duelo solo a2 lento b2 arpegios sube1 sube2 quieto tablao b2 taconeo duelo solo lento arpegios sube1 sube2 a2 tablao2 final').split(' '),
    // la canción acaba un 15 % más rápida. `pizarra`: con qué nombre se guardan en el móvil su récord y sus jamones; `tabla`: su clasificación en el servidor
    patrones: [[0, 2, 3, 4, 6, 7], [0, 1, 2, 3, 4, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]], acelera: 1.15, pizarra: 'pesadilla2', rafagas: [{ en: 2, golpes: 3 }, { en: 8, golpes: 2 }, { en: 12, golpes: 3 }] },
]);
// el nombre de un nivel en lo guardado en el móvil, y el de su clasificación en el servidor: cambia cuando se puntúa de otra forma, sin
// borrar los récords ni los jamones de nadie
FT.pizarraDe = id => (FT.NIVELES.find(n => n.id === id) || {}).pizarra || id;
FT.tablaDe = id => (FT.NIVELES.find(n => n.id === id) || {}).tabla || id;
