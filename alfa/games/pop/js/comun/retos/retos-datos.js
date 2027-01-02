// Fans of Pop · LOS 3 RETOS DE CADA MUNDO Y SU SELLO (solo datos; tarea #152, nodo A12; boceto aprobado por Pepins el 04-12-2026:
// https://claude.ai/artifact/Pe5eo8fskEw6dm1b3evomZ). En cada mundo, uno fácil del camino normal, uno del truco o la burbuja de ese mundo y
// uno duro (difícil, pesadilla o el jefe). Los tipos y lo que cuentan, en js/comun/retos/retos-reglas.js. `txt` va con {n} y pasa por tr().
// Sello: el dibujo de su mundo que Yoshi ya hizo (una cosita que flota en la región 1, un adorno del camino en la 2) y el color de su aro.
// Premio del pasaporte (los 10 sellos de una región): un marco y un fondo del perfil que no se venden (js/comun/coleccion/perfil-catalogo.js).
'use strict';
const PP_RETOS_DATOS = (() => {
  const f = Object.freeze;
  const r = (tipo, n, txt, mas) => f({ tipo, n, txt, ...mas });
  const est = n => r('estrellas', n, '3 estrellas en {n} niveles');
  const seg = n => r('seguidos', n, '{n} niveles seguidos sin perder corazón');
  const sobra = n => r('sobra', 1, 'Pasa un nivel con {n} toques de sobra', { sobra: n, cifra: n });
  const sinA = n => r('sinAyudas', n, '{n} niveles sin usar ayudas');
  const combos = n => r('combos', n, 'Haz {n} combos x3');
  const pop = (n, esp, txt) => r('pop', n, txt, { esp: f(esp) });
  const dif = n => r('dificiles', n, 'Gana {n} niveles difíciles del mundo');
  const pes = n => r('pesadilla', n, 'Completa {n} niveles de pesadilla');
  const difN = l => r('difNivel', 1, 'Gana el difícil del nivel {n}', { l, cifra: l });
  const jefe3 = () => r('jefe3', 1, 'Gana al jefe con 3 estrellas');
  const jefe1 = txt => r('jefePrimera', 1, txt || 'Gana al jefe a la primera');
  // región 3: los pops que cruzan el túnel (`via`: solo los de las filas o solo los de las columnas; sin ella, todos)
  const tunel = (n, txt, via) => r('tunel', n, txt || 'Haz pop en {n} burbujas al otro lado del túnel', via ? { via } : {});
  // región 4: los pops que salen por el otro agujero gemelo (la cruz que entra por uno y sale por el otro)
  const agujero = n => r('agujero', n, 'Haz pop en {n} burbujas al otro lado de un agujero');
  const planetas = n => r('pop', n, 'Haz pop en {n} planetas', { esp: f([13]) });
  // región 5: las burbujas gigantes reventadas
  const gigantes = n => r('pop', n, 'Haz pop en {n} burbujas gigantes', { esp: f([16]) });
  // los tipos de burbuja especial (PP_ESP, js/comun/mundos/niveles.js): 1 hielo, 2 concha, 3 cohete, 4 burbujeante, 5 pétalo, 6 a 11 aspas, 12 moneda,
  // 13 planeta
  const ASPAS = [6, 7, 8, 9, 10, 11];
  const MUNDOS = f([
    // región 1, Dulce Hogar
    { sello: 'f-mariposa-y', color: '#f2a41f', retos: [est(5), combos(2), dif(2)] },
    { sello: 'f-cupcake', color: '#ef6f9a', retos: [seg(4), r('nata', 20, 'Quita la nata a {n} burbujas'), jefe3()] },
    { sello: 'f-helado', color: '#45a9f0', retos: [sobra(2), pop(15, [1], 'Haz pop en {n} burbujas de hielo'), difN(10)] },
    { sello: 'f-estrellamar', color: '#ff9f45', retos: [sinA(4), pop(15, [2], 'Haz pop en {n} conchas'), pes(2)] },
    { sello: 'f-algodon', color: '#e2394f', retos: [est(8), r('nata', 30, 'Da {n} golpes a burbujas con nata o cereza'), jefe1()] },
    { sello: 'f-unicornio', color: '#2fa7c9', retos: [seg(5), r('nata', 40, 'Da {n} golpes a burbujas con nata o cereza'), pes(3)] },
    { sello: 'f-seta', color: '#3fb57a', retos: [sobra(2), pop(10, [3], 'Haz pop en {n} cohetes'), difN(15)] },
    { sello: 'f-tortuga', color: '#1f86c9', retos: [sinA(5), pop(10, [4], 'Haz pop en {n} burbujeantes'), jefe3()] },
    { sello: 'f-farolillo', color: '#ef4f7b', retos: [est(10), pop(10, [5], 'Haz pop en {n} pétalos'), pes(4)] },
    { sello: 'f-planeta', color: '#5a6fd6', retos: [seg(6), r('distintos', 3, 'Usa {n} especiales distintos en un mismo nivel'), jefe1('Gana al CEO a la primera')] },
    // región 2, Valle Arcoíris
    { sello: 'cm-prado-adorno-1', color: '#f2a41f', retos: [est(8), pop(12, [6], 'Haz pop en {n} aspas'), dif(3)] },
    { sello: 'cm-molinos-adorno-1', color: '#e0533f', retos: [seg(5), pop(10, [6], 'Rompe {n} aspas dobles'), jefe3()] },
    { sello: 'cm-lago-adorno-1', color: '#3fb57a', retos: [sobra(2), pop(8, [7], 'Descongela {n} aspas de hielo'), pes(3)] },
    { sello: 'cm-huerto-adorno-1', color: '#e2394f', retos: [sinA(4), pop(10, [8], 'Haz pop en {n} aspas grandes'), difN(10)] },
    { sello: 'cm-girasoles-adorno-1', color: '#f0a400', retos: [est(10), pop(8, [9], 'Haz pop en {n} aspas largas'), jefe1()] },
    { sello: 'cm-colmena-adorno-1', color: '#d88a00', retos: [combos(3), pop(8, [10, 11], 'Haz pop en {n} camaleonas'), pes(4)] },
    { sello: 'cm-puente-adorno-1', color: '#b07a4a', retos: [sobra(3), pop(15, [4], 'Haz pop en {n} burbujeantes'), difN(15)] },
    { sello: 'cm-mirador-adorno-1', color: '#ef6f9a', retos: [sinA(5), pop(10, [3, 5], 'Lanza {n} cohetes o pétalos'), jefe3()] },
    { sello: 'cm-lavanda-adorno-1', color: '#8a5cd6', retos: [est(12), r('distintos', 4, 'Usa {n} especiales distintos en un mismo nivel'), pes(5)] },
    { sello: 'cm-cascada-adorno-1', color: '#2fa7c9', retos: [seg(6), pop(20, ASPAS, 'Haz pop en {n} aspas de cualquier tipo'), jefe1('Gana al jefazo sin perder un asalto')] },
    // región 3, Mundo Píxel (tarea 717; boceto aprobado por Pepins el 08-12-2026). El reto del medio es del túnel o de lo nuevo de su mundo.
    // El Castillo no tiene monedas: su reto del medio es del túnel (el boceto pedía 10 monedas, que allí no salen)
    { sello: 'f-gema', color: '#2fa7c9', retos: [est(8), tunel(20), dif(3)] },
    { sello: 'f-tucan', color: '#3fb57a', retos: [seg(5), tunel(30), jefe3()] },
    { sello: 'f-cactus', color: '#f0a400', retos: [sobra(2), tunel(30, 'Haz pop en {n} burbujas por el túnel de arriba abajo', 'columna'), pes(3)] },
    { sello: 'f-dino', color: '#e0533f', retos: [sinA(4), tunel(40), difN(10)] },
    { sello: 'f-muneco', color: '#45a9f0', retos: [est(10), pop(5, [12], 'Coge {n} monedas píxel'), jefe1()] },
    { sello: 'f-loro', color: '#ff9f45', retos: [combos(3), pop(8, [12], 'Coge {n} monedas del tesoro'), pes(4)] },
    { sello: 'f-ositojuguete', color: '#ef6f9a', retos: [sobra(3), pop(10, [6], 'Haz pop en {n} aspas'), difN(15)] },
    { sello: 'f-libro', color: '#b07a4a', retos: [sinA(5), pop(12, [3, 5], 'Lanza {n} cohetes o pétalos'), jefe3()] },
    { sello: 'f-joystick', color: '#e2394f', retos: [est(12), r('distintos', 4, 'Usa {n} especiales distintos en un mismo nivel'), pes(5)] },
    { sello: 'f-dragoncito', color: '#1f86c9', retos: [seg(6), tunel(50), jefe1('Gana al CEO rey sin perder un asalto')] },
    // región 4, Espacio Profundo (tarea 753; boceto aprobado por Pepins el 10-12-2026, «Todo como recomiendo»: retos de planetas y agujeros,
    // sello de una cosita de su camino y marco de estrellas). Planetas desde el 31; agujeros desde el 34; del 38 al 40, todo mezclado.
    { sello: 'f-nebulosa-planetita', color: '#ff8fc8', retos: [est(8), planetas(10), dif(3)] },
    { sello: 'f-anillos-planeta', color: '#ffb347', retos: [seg(5), planetas(20), jefe3()] },
    { sello: 'f-meteoritos-meteorito', color: '#e0533f', retos: [sobra(2), planetas(25), pes(3)] },
    { sello: 'f-estacion-astronauta', color: '#45a9f0', retos: [sinA(4), agujero(15), difN(10)] },
    { sello: 'f-cometa-cometa', color: '#7ec8ff', retos: [est(10), agujero(25), jefe1()] },
    { sello: 'f-asteroides-asteroide', color: '#ef6f9a', retos: [combos(3), agujero(30), pes(4)] },
    { sello: 'f-agujero-gemelas', color: '#3fcf98', retos: [sobra(3), agujero(40), difN(15)] },
    { sello: 'f-galaxia-espiral', color: '#ff6fae', retos: [sinA(5), pop(12, [3, 5], 'Lanza {n} cohetes o pétalos'), jefe3()] },
    { sello: 'f-jardin-estrellas-florestrella', color: '#5fbf7a', retos: [est(12), r('distintos', 4, 'Usa {n} especiales distintos en un mismo nivel'), pes(5)] },
    { sello: 'f-portal-constelacion', color: '#f0a400', retos: [seg(6), agujero(50), jefe1('Gana al CEO del espacio sin perder un asalto')] },
    // región 5, Pueblo de las Estaciones (tarea 951): retos de la burbuja gigante
    { sello: 'f-nevada-guante', color: '#7ec8ff', retos: [est(8), gigantes(5), dif(3)] },
    { sello: 'f-chocolate-malvavisco', color: '#c98a5a', retos: [seg(5), gigantes(8), jefe3()] },
    { sello: 'f-relojes-pajaro', color: '#f2a41f', retos: [sobra(2), gigantes(10), pes(3)] },
    { sello: 'f-carrusel-caballo', color: '#ff6fae', retos: [sinA(4), gigantes(12), difN(10)] },
    { sello: 'f-te-tetera', color: '#5fbf7a', retos: [est(10), gigantes(14), jefe1()] },
    { sello: 'f-granja-gallina', color: '#e0533f', retos: [combos(3), gigantes(16), pes(4)] },
    { sello: 'f-otono-calabaza', color: '#ff9f45', retos: [sobra(3), gigantes(18), difN(15)] },
    { sello: 'f-luna-farol', color: '#5a6fd6', retos: [sinA(5), gigantes(20), jefe3()] },
    { sello: 'f-cometas-cometa', color: '#45a9f0', retos: [est(12), r('distintos', 4, 'Usa {n} especiales distintos en un mismo nivel'), pes(5)] },
    { sello: 'f-arbol-columpio', color: '#3fb57a', retos: [seg(6), gigantes(30), jefe1('Gana al CEO del árbol sin perder un asalto')] },
    // región 6, Mundo Fans Of (tarea 744): retos de siempre (sus mecánicas no tienen suceso propio); hielo y conchas, que salen en sus tableros
    { sello: 'f-colados-linterna', color: '#7ec8ff', retos: [est(8), combos(2), dif(3)] },
    { sello: 'f-archivo-sello', color: '#c98a5a', retos: [seg(5), pop(15, [1], 'Haz pop en {n} burbujas de hielo'), jefe3()] },
    { sello: 'f-chatarra-nave', color: '#8a5cd6', retos: [sobra(2), pop(15, [2], 'Haz pop en {n} conchas'), pes(3)] },
    { sello: 'f-altar-runa', color: '#ff9f45', retos: [sinA(4), pop(20, [1], 'Haz pop en {n} burbujas de hielo'), difN(10)] },
    { sello: 'f-circuito-kart', color: '#e0533f', retos: [est(10), combos(3), jefe1()] },
    { sello: 'f-horda-conejo', color: '#5fbf7a', retos: [seg(6), pop(20, [2], 'Haz pop en {n} conchas'), pes(4)] },
    { sello: 'f-cielo-isla', color: '#45a9f0', retos: [sobra(3), combos(4), difN(15)] },
    { sello: 'f-serpiente-manzana', color: '#3fb57a', retos: [sinA(5), pop(25, [1], 'Haz pop en {n} burbujas de hielo'), jefe3()] },
    { sello: 'f-laberinto-torre', color: '#5a6fd6', retos: [est(12), pop(25, [2], 'Haz pop en {n} conchas'), pes(5)] },
    { sello: 'f-jefazo-corona', color: '#f0a400', retos: [seg(6), combos(5), jefe1('Gana al CEO coronado sin perder un asalto')] },
  ]);
  // el premio de cada región completa: el id del logro (lo que mira el perfil) y lo que da
  const PREMIOS = f({
    1: f({ logro: 'pasaporte-r1', marco: 'dulce-hogar', fondo: 'postal-dulce-hogar' }),
    2: f({ logro: 'pasaporte-r2', marco: 'valle', fondo: 'postal-valle' }),
    3: f({ logro: 'pasaporte-r3', marco: 'pixel', fondo: 'postal-pixel' }),
    4: f({ logro: 'pasaporte-r4', marco: 'espacio-profundo', fondo: 'postal-espacio-profundo' }),
    5: f({ logro: 'pasaporte-r5', marco: 'estaciones', fondo: 'postal-estaciones' }),
    6: f({ logro: 'pasaporte-r6', marco: 'mundo-fans', fondo: 'postal-mundo-fans' }),
  });
  // los premios de cada reto y del sello (página de dinero y premios, elegida por Pepins el 25-11-2026)
  const PAGA = f({ reto: f({ monedas: 30, pase: 5 }), sello: f({ monedas: 60, repetido: 1 }) });
  return f({ MUNDOS, PREMIOS, PAGA });
})();
