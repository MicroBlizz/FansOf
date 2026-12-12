// Fans of Pop · LAS PRÁCTICAS GUIADAS, LA TABLA (solo datos; tarea 809, ADR 402). Una entrada por práctica; añadir una es añadir su entrada aquí,
// su inglés en idioma/en-practicas.js y su guion de prueba en tests/pop/comun/practicas/ (cómo: docs/guia/juegos/pop/practicas-guiadas.md).
// Cada entrada (la forma, en practicas-reglas.js):
// · id: su nombre en SAVE.tuto.practicas (cuántas veces se vio). pagina: la página de la agenda de Lola que queda sabida al verla (js/comun/agenda/agenda-datos.js), o null si su mundo no tiene página propia.
// · titulo: lo que se lee en la cabecera del tablero. conFlag: solo sale con el avance por dificultad encendido (ppAvanceDificultad).
// · tipos: los tipos de nivel en que sale (por defecto, solo normal); el nivel 1 fácil de cada mundo es de tipo tutorial, así que las de la tabla final lo piden.
// · enlaces: los niveles de la mecánica: mundo (desde 0), l (desde 1) y dificultades (0 fácil, 1 difícil, 2 pesadilla).
// · tablero: lado, mask (1 = casilla; admite los bits de túnel), need (golpes que aguanta cada una), esp (tipos de PP_ESP, o null) y limite (toques de sobra). Las de pesadilla añaden lo: true y reg (la regla de PP_PES_REGLA, null = cruz), y su need es 1 en las levantadas.
// · pasos: los toques guiados: la casilla de la manita y lo que dice Lola al marcarla (una frase corta por toque). final: lo que dice al acabar.
// Los textos van en español y pasan por tr() al mostrarse. Se carga tras js/comun/combos/combo-guia-reglas.js, que lleva la entrada de combos.
'use strict';
const PP_PRACTICAS_DATOS = (() => {
  const f = Object.freeze;
  const paso = (casilla, frase) => f({ casilla, frase });
  const enlace = (mundo, l, difs) => f({ mundo, l, difs: f(difs) });
  // un tablero a mano sin repetir 25 cifras: `rejilla(lado, [[valor, [casillas]], ...], base)` (base: lo que vale el resto). Los tipos de burbuja van en número porque esta
  // tabla se carga sin los mundos: PP_ESP = hielo 1, concha 2, cohete 3, burbujeante 4, pétalo 5, aspa 6, aspa de hielo 7, grande 8, larga 9, camaleón 10, moneda 12, planeta 13, agujeros 14 y 15
  const rejilla = (lado, partes, base = 0) => f(partes.reduce((a, [v, cs]) => { for (const c of cs) a[c] = v; return a; }, Array(lado * lado).fill(base)));
  // una práctica de las de la tabla final del ADR 402: siempre tras el flag, en el nivel 1 de su mundo (mundo desde 1 en la tabla; aquí, `mundo - 1`), fácil y difícil
  const practica = (id, pagina, titulo, mundo, tablero, pasos, final) => f({
    id, pagina, titulo, conFlag: true, marcas: f([]), tipos: f(['normal', 'tutorial']), enlaces: f([enlace(mundo - 1, 1, [0, 1])]),
    tablero: f({ ...tablero, limite: 12 }), pasos: f(pasos.map(([c, fr]) => paso(c, fr))), final,
  });
  // una práctica de la PESADILLA (tabla final del ADR 402): el nivel 1 del primer mundo con esa regla, solo en pesadilla (dificultad 2). El nivel de pesadilla no es «tutorial» (tipo normal) y
  // su tablero es el «Lights Out» del motor: `need` 1 = burbuja levantada y tocar da la vuelta a ella y a sus vecinas según `reg` (null = la cruz; 'aspa', 'grande', 'larga', 'damero', 'ocho': PP_PES_REGLA)
  const pesadilla = (id, pagina, titulo, mundo, reg, tablero, pasos, final) => f({
    ...practica(id, pagina, titulo, mundo, { ...tablero, lo: true, reg }, pasos, final), tipos: f(['normal']), enlaces: f([enlace(mundo - 1, 1, [2])]),
  });
  // la nata (mundo índice 1, la Pastelería): un tablero de 3x3 con una normal suelta y una de nata en la esquina de enfrente. La nata pide dos golpes
  const NATA = f({
    id: 'nata', pagina: 'w2n1', titulo: 'Práctica: la nata', conFlag: true, marcas: f([]), tipos: f(['normal', 'tutorial']),   // el nivel 1 fácil de cada mundo es «tutorial» para el generador
    enlaces: f([enlace(1, 1, [0, 1])]),
    tablero: f({ lado: 3, mask: f([1, 1, 1, 1, 1, 1, 1, 1, 1]), need: f([1, 0, 0, 0, 0, 0, 0, 0, 2]), esp: null, limite: 12 }),
    pasos: f([
      paso(0, '¡Practica! Toca la manita: las normales hacen pop.'),
      paso(8, 'Esta es de nata: el primer golpe solo la agrieta.'),
      paso(8, '¡Otro golpe y pop! La nata necesita dos.'),
    ]),
    final: '¡Muy bien! Ahora, a por la nata del nivel.',
  });
  // --- Dulce Hogar y Valle Arcoíris (mundos 3 a 16; tarea 809, nodo N9). Cada tablero es una solución mínima: sus pasos son los toques del resolvedor ---
  const HIELO = practica('hielo', 'w3n1', 'Práctica: el hielo', 3,   // el hielo solo se rompe tocándolo: la cruz de la de al lado no le llega
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [0, 1, 2, 4, 8]]]), esp: rejilla(3, [[1, [4]]]) }, [
      [1, 'Toca esta: caen las de al lado, pero el hielo no.'],
      [4, 'El hielo sigue ahí: solo se rompe tocándolo a él.'],
      [8, 'Las normales, como siempre: un toque y pop.'],
    ], '¡Muy bien! Ahora, a por el hielo del nivel.');
  const CONCHA = practica('concha', 'w4n1', 'Práctica: la concha', 4,   // tocar una concha revienta solo ella (las conchas del ejemplo no tienen una normal pegada)
    { lado: 3, mask: rejilla(3, [[1, [0, 1, 6, 7, 8]]]), need: rejilla(3, [[1, [0, 1, 6, 7, 8]]]), esp: rejilla(3, [[2, [0, 1]]]) }, [
      [0, 'Toca la concha: hace pop ella solita, sin sus vecinas.'],
      [1, 'La de al lado sigue ahí. ¡Toca esta concha también!'],
      [7, 'Una normal sí se lleva por delante a sus vecinas.'],
    ], '¡Muy bien! Ahora, a por las conchas del nivel.');
  const CEREZA = practica('cereza', 'w5n1', 'Práctica: la cereza', 5,   // la cereza (en el centro, con una normal en cada lado) pide tres golpes
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [1, 3, 5, 7]], [3, [4]]]), esp: null }, [
      [4, 'Primer golpe: caen las de al lado y la cereza aguanta.'],
      [4, 'Segundo golpe: sigue ahí. ¡Ya solo le queda uno!'],
      [4, '¡Tercer golpe y pop! La cereza necesita tres.'],
    ], '¡Muy bien! Ahora, a por la cereza del nivel.');
  const COHETE = practica('cohete', 'w7n1', 'Práctica: el cohete', 7,   // al reventar, el cohete levanta las de su fila que ya estaban reventadas (aquí, las dos de la derecha)
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [0, 4, 5, 8]]]), esp: rejilla(3, [[3, [0]]]) }, [
      [5, 'Toca esta: un pop normal, con las de su cruz.'],
      [0, 'Ahora el cohete: al hacer pop levanta las de su fila.'],
      [1, '¡Han vuelto a subir! Tócalas otra vez y listo.'],
    ], '¡Muy bien! Ahora, a por el cohete del nivel.');
  const BURBUJEANTE = practica('burbujeante', 'w8n1', 'Práctica: la burbujeante', 8,   // la burbujeante revienta un cuadrado de 3x3 (el 4x4 deja dos esquinas fuera)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 15]]]), esp: rejilla(4, [[4, [5]]]) }, [
      [5, 'La burbujeante hace pop en un cuadrado de 3x3 de golpe.'],
      [3, 'Las de fuera del cuadrado se quedan: toca esta.'],
      [15, 'Y la última, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por la burbujeante del nivel.');
  const PETALO = practica('petalo', 'w9n1', 'Práctica: el pétalo', 9,   // el pétalo revienta su columna entera (dos pétalos, una columna cada uno, y una normal suelta)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 3, 4, 6, 7, 8, 11, 12, 15]]]), esp: rejilla(4, [[5, [4, 7]]]) }, [
      [4, 'El pétalo hace pop en su columna entera, de arriba abajo.'],
      [7, 'Otro pétalo: otra columna entera de un solo toque.'],
      [6, 'Y la que queda, con un toque normal.'],
    ], '¡Muy bien! Ahora, a por los pétalos del nivel.');
  const ASPA = practica('aspa', 'pocas_aspa', 'Práctica: el aspa', 11,   // el aspa revienta sus 4 esquinas, no las de los lados (el mundo 11 no tiene página propia en la agenda: la de «Las aspas»)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 5, 7, 8, 10, 13]]]), esp: rejilla(4, [[6, [5]]]) }, [
      [5, 'El aspa hace pop en sus cuatro esquinas, no al lado.'],
      [7, 'Las que no están en una esquina, con toques normales.'],
      [13, 'Y la última, otro toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por las aspas del nivel.');
  const ASPA_HIELO = practica('aspaHielo', null, 'Práctica: el aspa de hielo', 13,   // el aspa de hielo solo se rompe tocándola (como el hielo): la cruz de la de arriba no le llega
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 1, 2, 5, 8, 10, 15]]]), esp: rejilla(4, [[7, [5]]]) }, [
      [1, 'Toca esta: el aspa de hielo no se rompe de rebote.'],
      [5, 'Tócala a ella: ¡pop en sus esquinas, como un aspa!'],
      [15, 'Y la última, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por las aspas de hielo.');
  const ASPA_GRANDE = practica('aspaGrande', 'pocas_aspaGrande', 'Práctica: el aspa grande', 14,   // sus esquinas a 1 casilla (0, 2, 8, 10) y a 2 (15)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 3, 5, 8, 10, 12, 15]]]), esp: rejilla(4, [[8, [5]]]) }, [
      [5, 'El aspa grande llega a las esquinas a una y dos casillas.'],
      [3, 'La que queda fuera de su alcance, con un toque normal.'],
      [12, 'Y esta otra también. ¡Tres toques en total!'],
    ], '¡Muy bien! Ahora, a por las aspas grandes.');
  const ASPA_LARGA = practica('aspaLarga', null, 'Práctica: el aspa larga', 15,   // el aspa larga en (1,1) de un 5x5 llega hasta la esquina de enfrente (24), que la grande deja
    { lado: 5, mask: rejilla(5, [], 1), need: rejilla(5, [[1, [0, 2, 4, 6, 10, 12, 18, 20, 24]]]), esp: rejilla(5, [[9, [6]]]) }, [
      [6, 'El aspa larga hace pop en sus dos diagonales enteras.'],
      [4, 'Las que se quedan fuera, con toques normales.'],
      [20, 'Y la última, otro toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por las aspas largas.');
  const CAMALEON = practica('camaleon', null, 'Práctica: el camaleón', 16,   // el camaleón empieza de aspa y cada toque suyo lo cambia a cruz y vuelta; aguanta dos golpes para verle las dos caras
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 1, 2, 4, 6, 8, 9, 10, 15]], [2, [5]]]), esp: rejilla(4, [[10, [5]]]) }, [
      [5, 'El camaleón empieza de aspa: pop en las esquinas.'],
      [5, 'Cada toque lo cambia: ahora es cruz. ¡Pop a sus vecinas!'],
      [15, 'Y la última, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por el camaleón del nivel.');
  // --- Mundo Píxel y Espacio Profundo (mundos 21 a 34; tarea 809, nodo N10) ---
  const TUNEL_FILAS = practica('tunelFilas', 'w21n1', 'Práctica: el túnel de filas', 21,   // máscara 3 = burbuja + túnel de fila (PP_TUNEL.fila = 2): solo hay las dos puntas de cada fila, así que se alcanzan entre sí
    { lado: 5, mask: rejilla(5, [[3, [0, 4, 10, 14, 20, 24]]]), need: rejilla(5, [[1, [0, 4, 10, 14, 20, 24]]]), esp: null }, [
      [0, 'Toca esta: lo que sale por un lado entra por el otro.'],
      [10, 'Otra fila con túnel: sus dos puntas caen a la vez.'],
      [20, '¡Y la última fila! Un toque, dos burbujas.'],
    ], '¡Muy bien! Ahora, a por los túneles del nivel.');
  const TUNEL_COLUMNAS = practica('tunelColumnas', 'w23n1', 'Práctica: el túnel de columnas', 23,   // máscara 5 = burbuja + túnel de columna (PP_TUNEL.columna = 4): lo mismo, de arriba abajo
    { lado: 5, mask: rejilla(5, [[5, [0, 2, 4, 20, 22, 24]]]), need: rejilla(5, [[1, [0, 2, 4, 20, 22, 24]]]), esp: null }, [
      [0, 'Toca esta: lo que sale por arriba entra por abajo.'],
      [2, 'Otra columna con túnel: sus dos puntas caen a la vez.'],
      [4, '¡Y la última columna! Un toque, dos burbujas.'],
    ], '¡Muy bien! Ahora, a por los túneles del nivel.');
  const MONEDA = practica('moneda', 'w25n1', 'Práctica: la moneda', 25,   // la moneda hace pop como una normal y al reventar del todo regala un toque (el límite de la práctica ya sobra)
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [0, 1, 3, 5, 6, 8]]]), esp: rejilla(3, [[12, [5]]]) }, [
      [5, 'Toca la moneda: al hacer pop te regala un toque más.'],
      [0, 'Mira arriba: el contador de toques ganó uno.'],
      [6, 'Y la última, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por las monedas del nivel.');
  const TESORO = practica('tesoro', 'w26n1', 'Práctica: el tesoro', 26,   // moneda escondida: aguanta el primer golpe y sale con el segundo
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[2, [0]], [1, [5, 7, 8]]]), esp: rejilla(3, [[12, [0]]]) }, [
      [0, 'Esta esconde una moneda: el primer golpe no la saca.'],
      [0, '¡Segundo golpe! Sale la moneda y te regala un toque.'],
      [8, 'Y las normales, de un toque. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por los tesoros del nivel.');
  const PLANETA = practica('planeta', 'w31n1', 'Práctica: el planeta', 31,   // el planeta (centro de un 5x5) hace pop en su anillo, las de a dos casillas; las dos pegadas a él se quedan
    { lado: 5, mask: rejilla(5, [], 1), need: rejilla(5, [[1, [0, 4, 7, 12, 17, 20, 24]]]), esp: rejilla(5, [[13, [12]]]) }, [
      [12, 'El planeta hace pop en su anillo, a dos casillas.'],
      [7, 'Las pegadas al planeta no entran en su anillo: toca esta.'],
      [17, 'Y esta otra, con un toque normal. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por los planetas del nivel.');
  const AGUJEROS = practica('agujeros', 'w34n1', 'Práctica: los agujeros gemelos', 34,   // los agujeros (casillas sin burbuja, 5 y 10) llevan la cruz de un toque al otro lado de su gemelo: 4 y 11, 1 y 14, 6 y 9
    { lado: 4, mask: rejilla(4, [[0, [5, 10]]], 1), need: rejilla(4, [[1, [1, 4, 6, 9, 11, 14]]]), esp: rejilla(4, [[14, [5]], [15, [10]]]) }, [
      [4, 'Toca junto al agujero: la cruz sale por su gemelo.'],
      [1, 'Otra vez: entra por un agujero y sale por el otro.'],
      [6, '¡Otro salto! Un toque, dos burbujas, sin tocarse.'],
    ], '¡Muy bien! Ahora, a por los agujeros del nivel.');
  // --- La Pesadilla (tarea 809, nodo N8): tocar da la vuelta a la burbuja y a sus vecinas; las hundidas vuelven a subir. Los pasos son una solución mínima (PP_PES_REGLA.minimo) ---
  const PES_CRUZ = pesadilla('pesCruz', 'modoPesadilla', 'Práctica: la primera pesadilla', 1, null,   // 3x3 con todas levantadas menos la 7: la 6 la levanta y la 8 la vuelve a hundir
    { lado: 3, mask: rejilla(3, [], 1), need: rejilla(3, [[1, [0, 1, 2, 3, 4, 5, 6, 8]]]), esp: null }, [
      [1, 'Toca esta: se hunden ella y sus vecinas en cruz.'],
      [6, 'Ojo: tocar también levanta las que estaban hundidas.'],
      [8, 'Esta vuelve a hundir la de al lado. ¡Todas abajo!'],
    ], '¡Muy bien! Ahora, a por la pesadilla del nivel.');
  const PES_ASPA = pesadilla('pesAspa', 'pes_aspa', 'Práctica: pesadilla en aspa', 11, 'aspa',   // 4x4: la 6 (con 4 esquinas), la 2 (sube la 5) y la 0 (la hunde otra vez)
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 1, 2, 3, 6, 7, 9, 11]]]), esp: null }, [
      [6, 'El aspa da la vuelta a ella y a sus cuatro esquinas.'],
      [2, 'Los lados no cambian. ¡Y la del centro vuelve a subir!'],
      [0, 'Esta la hunde otra vez. ¡Todas abajo!'],
    ], '¡Muy bien! Ahora, a por la pesadilla en aspa.');
  const PES_GRANDE = pesadilla('pesAspaGrande', 'pes_grande', 'Práctica: pesadilla en aspa grande', 14, 'grande',   // 4x4: esquinas a una y dos casillas; la 2 sube la 5 y la 0 la vuelve a hundir
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 6, 7, 8, 9, 10, 12]]]), esp: null }, [
      [2, 'El aspa grande llega a las esquinas a una y dos casillas.'],
      [0, 'Esta hunde la del centro, que había subido. ¡Cuidado!'],
      [12, 'Y la última lo deja todo hundido. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por la pesadilla en aspa grande.');
  const PES_LARGA = pesadilla('pesAspaLarga', 'pes_larga', 'Práctica: pesadilla en aspa larga', 15, 'larga',   // 5x5: dos diagonales enteras que se cruzan en el centro (sube y vuelve a bajar) y la tercera
    { lado: 5, mask: rejilla(5, [], 1), need: rejilla(5, [[1, [0, 1, 4, 5, 6, 7, 8, 13, 16, 18, 19, 20, 24]]]), esp: null }, [
      [0, 'El aspa larga da la vuelta a su diagonal entera.'],
      [4, 'Otra diagonal entera: se cruzan en el centro.'],
      [1, 'Y esta deja todo hundido. ¡Pop!'],
    ], '¡Muy bien! Ahora, a por la pesadilla en aspa larga.');
  const PES_DAMERO = pesadilla('pesDamero', 'pes_damero', 'Práctica: pesadilla en damero', 16, 'damero',   // 4x4: casillas de aspa (x+y par) y de cruz (impar): la 0 y la 7 son aspa, la 12 es cruz
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 5, 7, 8, 10, 12, 13]]]), esp: null }, [
      [0, 'En el damero, esta casilla es de aspa: ella y su esquina.'],
      [12, 'Esta otra es de cruz: se da la vuelta con sus vecinas.'],
      [7, 'Casilla de aspa, casilla de cruz: así va el damero.'],
    ], '¡Muy bien! Ahora, a por la pesadilla en damero.');
  const PES_OCHO = pesadilla('pesOcho', 'pes_ocho', 'Práctica: pesadilla en ocho', 17, 'ocho',   // 4x4: cruz y aspa a la vez; la 6 (interior: sus ocho vecinas), y las esquinas 0 y 15
    { lado: 4, mask: rejilla(4, [], 1), need: rejilla(4, [[1, [0, 2, 3, 4, 6, 7, 9, 14, 15]]]), esp: null }, [
      [6, 'El ocho es cruz y aspa a la vez: sus ocho vecinas.'],
      [0, 'En una esquina caben menos vecinas: solo tres.'],
      [15, 'Y la otra esquina lo deja todo hundido.'],
    ], '¡Muy bien! Ahora, a por la pesadilla en ocho.');
  const lista = f([PP_COMBO_GUIA_R.ENTRADA, NATA, HIELO, CONCHA, CEREZA, COHETE, BURBUJEANTE, PETALO, ASPA, ASPA_HIELO, ASPA_GRANDE, ASPA_LARGA, CAMALEON,
    TUNEL_FILAS, TUNEL_COLUMNAS, MONEDA, TESORO, PLANETA, AGUJEROS, PES_CRUZ, PES_ASPA, PES_GRANDE, PES_LARGA, PES_DAMERO, PES_OCHO]);
  const porId = id => lista.find(p => p.id === id) || null;
  return f({ lista, porId });
})();
