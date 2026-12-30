// Fans of Pop · COMPAÑEROS PARA COLECCIONAR (datos; tarea #142, ADR 157): las páginas del álbum, la ficha de cada compañero (rareza,
// modo en el que ayuda, habilidad y cómo se consigue), las 28 habilidades y los precios. Los 13 de siempre siguen en PP_SLIMES
// (js/comun/partida/ajustes.js) con su dibujo y su fx de hoy; los 20 Animales nuevos van en PP_COMP.NUEVOS para que
// no se mezclen con los de siempre; los 20 de la región 2 se suman desde js/comun/coleccion/companeros-region2.js. Las reglas están en js/comun/coleccion/coleccion.js.
'use strict';
const PP_COMP = (() => {
  const f = o => Object.freeze(o);
  // modo: N = Niveles, P = Pesadilla, D = Duelos contra la máquina. Las 11 primeras son las de hoy. `estrellas`: lo que ganan con
  // estrellas las de «una vez» (sale en su ficha del álbum; las cifras, en MEJORA de js/comun/coleccion/coleccion.js, tarea #294)
  const HAB = f({
    saltito: f({ modo: 'N', nombre: 'Saltito', texto: 'Cada pocos pops, hace pop en una burbuja buena.' }),
    lluvia: f({ modo: 'N', nombre: 'Lluvia', texto: 'Cada muchos pops hace pop en varias burbujas buenas.' }),
    hielo: f({ modo: 'N', nombre: 'Rompehielos', texto: 'Salta antes a las burbujas de hielo.' }),
    concha: f({ modo: 'N', nombre: 'Abreconchas', texto: 'Salta antes a las conchas.' }),
    cohete: f({ modo: 'N', nombre: 'Mecha corta', texto: 'Salta antes a los cohetes y los apaga: hacen pop sin levantar nada.' }),
    burbuja: f({ modo: 'N', nombre: 'Ola', texto: 'Salta antes a las burbujeantes.' }),
    horas: f({ modo: 'N', nombre: 'Horas extra', texto: 'Con un COMBO x3, el siguiente toque no cuenta.' }),
    chivato: f({ modo: 'N', nombre: 'Chivatazo', texto: 'Con un COMBO x2 te marca una burbuja buena.', estrellas: 'Con 4 estrellas, con cada COMBO; con 5, al hacer pop en la primera marca te da otra.' }),
    gordo: f({ modo: 'N', nombre: 'Premio doble', texto: 'Con 4 pops en un toque, +1 toque. Con 5, +1 corazón (máximo 1 vez al día).', estrellas: 'Con 3 estrellas, el corazón ya con 4 pops; con 5, hasta 2 corazones al día.' }),
    cielo: f({ modo: 'N', nombre: 'Cielo despejado', texto: '+1 toque extra al empezar el nivel.' }),
    fortuna: f({ modo: 'N', nombre: 'Fortuna', texto: 'La mitad de monedas más en el premio de cada nivel.' }),
    estrella: f({ modo: 'N', nombre: 'Imán de estrellas', texto: 'La 3.ª estrella pide un toque menos.' }),
    ticket: f({ modo: 'N', nombre: 'Feriante', texto: 'Con 3 estrellas, +1 ticket de la Feria del finde.' }),
    primero: f({ modo: 'N', nombre: 'Buen comienzo', texto: 'Con tu primer toque, hace pop en una burbuja buena.' }),
    rescate: f({ modo: 'N', nombre: 'Al rescate', texto: 'Si te quedas sin toques, te da 2. Una vez por nivel.' }),
    racha: f({ modo: 'N', nombre: 'Victorias a salvo', texto: 'Una vez al día, perder no corta tus victorias seguidas.', estrellas: 'Con 5 estrellas, dos veces al día.' }),
    limpia: f({ modo: 'N', nombre: 'Limpieza', texto: 'Al ganar, +5 monedas por cada toque extra.' }),
    linterna: f({ modo: 'P', nombre: 'Linterna', texto: 'Te marca una burbuja buena.', estrellas: 'Con 5 estrellas, al hacerle pop te marca otra.' }),
    rebobina: f({ modo: 'P', nombre: 'Marcha atrás', texto: 'Deshace tu último toque.', estrellas: 'Con 5 estrellas, dos veces por nivel.' }),
    fantasma: f({ modo: 'P', nombre: 'Toque fantasma', texto: 'Tu primer toque no cuenta.' }),
    calma: f({ modo: 'P', nombre: 'Calma', texto: '+1 toque extra al empezar.' }),
    volteo: f({ modo: 'P', nombre: 'Volteo', texto: 'Da la vuelta a una burbuja, no a sus vecinas.', estrellas: 'Con 5 estrellas, dos veces por nivel.' }),
    lupa: f({ modo: 'D', nombre: 'Lupa', texto: 'Una pista gratis por duelo (marca la jugada que gana).', estrellas: 'Con 5 estrellas, dos pistas por duelo.' }),
    deshaz: f({ modo: 'D', nombre: 'Otra vez', texto: 'Un deshacer gratis por duelo.', estrellas: 'Con 5 estrellas, dos deshacer por duelo.' }),
    despiste: f({ modo: 'D', nombre: 'Despiste', texto: 'El rival se equivoca un poco más.' }),
    salida: f({ modo: 'D', nombre: 'Saque', texto: 'Eliges quién empieza el duelo.', estrellas: 'Con 5 estrellas, además te chiva con quién empiezas ganando.' }),
    quita: f({ modo: 'D', nombre: 'Pellizco', texto: 'Antes de empezar quitas una burbuja del tablero.', estrellas: 'Con 5 estrellas, quitas dos.' }),
    bolsa: f({ modo: 'D', nombre: 'Hucha', texto: 'Ganar un duelo da 5 monedas más.' }),
  });
  // los 20 Animales: dibujo por código (color, color2 y pinta, como PP_SLIMES) hasta que los pinte Yoshi, y su fx
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    ardilla: a('Ardillita', '#e8a060', '#b8662c', 'orejas', { primero: 1 }),
    castor: a('Castorcito', '#c08a5a', '#8a5a30', 'dientes', { limpia: 5 }),
    capibara: a('Capibara', '#d8a878', '#a87848', '', { pCalma: 1 }),
    pinguino: a('Pingüinito', '#9fc8f0', '#2f5a8a', '', { salta: 11, golpes: 1, prefiere: 1 }),
    pato: a('Patito', '#ffe680', '#e0b020', '', { dMonedas: 5 }),
    cangrejo: a('Cangrejito', '#ff9a80', '#d8583c', 'antena', { salta: 13, golpes: 1, prefiere: 2 }),
    osito: a('Osito', '#d8b090', '#a87a58', 'orejas', { pGratis: 1 }),
    mariquita: a('Mariquita', '#ff8080', '#d83a3a', 'antena', { ticket: 1 }),
    zorro: a('Zorrito', '#ffa860', '#e06a20', 'orejas', { dFallo: 0.1 }),
    suricata: a('Suricata', '#f0d0a0', '#c0a070', '', { pPista: 1 }),
    mapache: a('Mapachito', '#b0b8c8', '#5a6070', 'orejas', { pDeshaz: 1 }),
    pulpito: a('Pulpito', '#ff9ad0', '#d85aa0', '', { salta: 12, golpes: 1, prefiere: 4 }),
    mariposa: a('Mariposa', '#ffc0e8', '#ff7ab8', 'antena', { estrella: 1 }),
    luciernaga: a('Luciérnaga', '#e8ff90', '#a8c830', 'antena', { dPista: 1 }),
    erizo: a('Erizo', '#d0a080', '#7a5038', '', { dDeshaz: 1 }),
    huron: a('Hurón Ninja', '#a08060', '#3a2a20', 'orejas', { dQuita: 1 }),
    pezglobo: a('Pez globo', '#ffe0a0', '#e0a040', 'dientes', { pVolteo: 1 }),
    caballito: a('Caballito de mar', '#a0f0e0', '#40b8a0', '', { rescate: 2 }),
    panda: a('Panda', '#ffffff', '#3a3a3a', 'orejas', { racha: 1 }),
    mechavaca: a('MechaVaca', '#ffb0d0', '#b84f86', 'antena', { dSaque: 1 }),
  });
  // la ficha de cada uno: rareza (c, r, e, l), página, habilidad y cómo se consigue (`via`)
  const i = (rar, pag, hab, via) => f({ rar, pag, hab, via: f(via) });
  const RESC = { t: 'rescate' }, JARDIN = { t: 'jardin' };   // jardin: llegan al ganar al jefe del Jardín (llegada-reglas.js)
  const ESC = { t: 'escondido' };   // salen en la burbuja brillante de su mundo y momento (js/comun/coleccion/escondidos.js, ADR 199, tarea #294)
  const INFO = f({
    lola: i('c', 'siempre', 'chivato', { t: 'serie' }),
    becario: i('c', 'siempre', 'horas', JARDIN),
    bunny: i('r', 'siempre', 'saltito', JARDIN),
    cofre: i('r', 'siempre', 'gordo', JARDIN),
    ceo: i('e', 'siempre', 'lluvia', RESC),
    copito: i('c', 'siempre', 'hielo', RESC),
    medusa: i('c', 'siempre', 'concha', RESC),
    algodon: i('e', 'siempre', 'lluvia', RESC),
    nubecita: i('r', 'siempre', 'cielo', RESC),
    hada: i('r', 'siempre', 'cohete', RESC),
    sirena: i('r', 'siempre', 'burbuja', RESC),
    maneki: i('e', 'siempre', 'fortuna', RESC),
    astro: i('l', 'siempre', 'lluvia', RESC),
    ardilla: i('c', 'animales', 'primero', ESC),
    castor: i('c', 'animales', 'limpia', ESC),
    capibara: i('c', 'animales', 'calma', ESC),
    pinguino: i('c', 'animales', 'hielo', ESC),
    pato: i('c', 'animales', 'bolsa', { t: 'duelos', n: 10 }),
    cangrejo: i('c', 'animales', 'concha', ESC),
    osito: i('c', 'animales', 'fantasma', ESC),
    mariquita: i('c', 'animales', 'ticket', { t: 'feria' }),
    zorro: i('r', 'animales', 'despiste', { t: 'duelos', n: 25 }),
    suricata: i('r', 'animales', 'linterna', { t: 'pase' }),
    mapache: i('r', 'animales', 'rebobina', ESC),
    pulpito: i('r', 'animales', 'burbuja', { t: 'tienda', perlas: 40 }),
    mariposa: i('r', 'animales', 'estrella', { t: 'feria' }),
    luciernaga: i('r', 'animales', 'lupa', { t: 'paseP' }),
    erizo: i('r', 'animales', 'deshaz', ESC),
    huron: i('e', 'animales', 'quita', { t: 'jefes', n: 3 }),
    pezglobo: i('e', 'animales', 'volteo', { t: 'tienda', perlas: 60 }),
    caballito: i('e', 'animales', 'rescate', { t: 'paseP' }),
    panda: i('l', 'animales', 'racha', { t: 'pagina' }),
    mechavaca: i('l', 'animales', 'salida', { t: 'jefe' }),
  });
  // los nuevos con el nombre y el texto de su habilidad, como los de PP_SLIMES (pasiva y texto), para las fichas de siempre
  // la región 2 (js/comun/coleccion/companeros-region2.js: 20 compañeros más y la página «Valle Arcoíris»), para todos desde el 05-12-2026 (tarea 624).
  // `R2` lista sus ids (vacía si ese archivo no está cargado)
  // y la región 3 (companeros-region3.js: 10 de rescate y la página «Mundo Píxel»), para todos desde la tarea 621. `R3` lista sus ids
  const R2 = typeof PP_COMP_R2 !== 'undefined' ? PP_COMP_R2 : null;
  const R3 = typeof PP_COMP_R3 !== 'undefined' ? PP_COMP_R3 : null;
  // y la región 4 (companeros-region4.js: 10 de rescate y la página «Espacio Profundo», tarea 747), también solo en pruebas. `R4` lista sus ids
  const R4 = typeof PP_COMP_R4 !== 'undefined' ? PP_COMP_R4 : null;
  // y la región 5 (companeros-region5.js, tarea 951), solo en pruebas. `R5` lista sus ids
  const R5 = typeof PP_COMP_R5 !== 'undefined' ? PP_COMP_R5 : null;
  // y la región 6 (companeros-region6.js, tarea 744), solo en pruebas. `R6` lista sus ids
  const R6 = typeof PP_COMP_R6 !== 'undefined' ? PP_COMP_R6 : null;
  // y los místicos y el mítico (js/comun/misticos/companeros-misticos.js, tarea 835): también solo en pruebas. `MIS` lista sus ids; no traen página, solo compañeros y sus cifras (`MISTICOS`)
  const MIS = typeof PP_COMP_MIS !== 'undefined' ? PP_COMP_MIS : null;
  // y el muñeco de nieve del Mundo de Nieve (companeros-evento.js, tarea 857), también solo en pruebas: su vía es 'evento' y no cuenta para completar la página
  const EV = typeof PP_COMP_EV !== 'undefined' ? PP_COMP_EV : null;
  const suma = (base, clave) => f(Object.assign({}, base, ...[R2, R3, R4, R5, R6, MIS, EV].filter(Boolean).map(R => R[clave])));
  const HAB_T = suma(HAB, 'HAB'), DIBUJOS_T = suma(DIBUJOS, 'DIBUJOS'), INFO_T = suma(INFO, 'INFO');
  const NUEVOS = f(Object.fromEntries(Object.entries(DIBUJOS_T).map(([id, d]) => [id, f({ ...d, pasiva: HAB_T[INFO_T[id].hab].nombre, texto: HAB_T[INFO_T[id].hab].texto })])));
  // el álbum: solo las páginas que ya han salido (la siguiente facción, otra tanda)
  const PAGINAS_BASE = f([
    f({ id: 'siempre', nombre: 'Los de siempre', premio: f({ marco: 'gelatina', monedas: 300, perlas: 1 }) }),
    f({ id: 'animales', nombre: 'Animales', premio: f({ marco: 'huellas', monedas: 300, perlas: 1, companero: 'panda' }) }),
  ]);
  const PAGINAS = f([...PAGINAS_BASE, ...[R2, R3, R4, R5, R6].filter(Boolean).map(R => R.PAGINA)]);   // los místicos no traen página: viven en las de siempre
  // m (Místico) y x (Mítico): los dorados del premio de las páginas (js/comun/misticos/companeros-misticos.js); no salen en cofres, rescates, tienda ni escondidos
  const RAREZAS = f({ c: 'Común', r: 'Raro', e: 'Épico', l: 'Legendario', m: 'Místico', x: 'Mítico' });
  // Pepins, 19-11-2026: casillas de cada equipo (en monedas, mucho más caras desde el 21-11-2026: «con las monedas gratuitas es un
  // regalo»; unos 50 niveles la primera y 100 más la segunda, para que no se abran de un día para otro) (de serie, tope y lo que cuesta cada una de las siguientes), estrellas y repetidos
  const PRECIOS = f({
    casillas: f({
      N: f({ serie: 3, tope: 5, monedas: f([1000, 2500]), perlas: f([20, 40]) }),
      P: f({ serie: 1, tope: 3, monedas: f([1500, 3750]), perlas: null }),
      D: f({ serie: 1, tope: 3, monedas: f([1500, 3750]), perlas: null }),
    }),
    estrellas: f([100, 250, 500, 1000]),   // monedas para pasar de 1 a 2, de 2 a 3, de 3 a 4 y de 4 a 5
    repetidos: f([2, 3, 5, 8]),            // repetidos de cada una de esas subidas, al estilo Fibonacci (18 en total; ADR 199)
    sobra: 25,                             // monedas por un repetido que ya no hace falta (compañero a 5 estrellas)
  });
  // qué escalón del pase (de 30) y qué tramo de la Feria del finde (desde 0) dan un compañero, además de su premio de siempre
  const VIAS = f({
    pase: f({ gratis: f({ 15: 'suricata' }), premium: f({ 15: 'luciernaga', 30: 'caballito' }) }),
    feria: f({ 4: 'mariquita', 9: 'mariposa' }),
  });
  return f({ HAB: HAB_T, NUEVOS, INFO: INFO_T, PAGINAS, RAREZAS, PRECIOS, VIAS, IDS: f(Object.keys(INFO_T)), R2: f(R2 ? Object.keys(R2.DIBUJOS) : []), R3: f(R3 ? Object.keys(R3.DIBUJOS) : []), R4: f(R4 ? Object.keys(R4.DIBUJOS) : []), R5: f(R5 ? Object.keys(R5.DIBUJOS) : []), R6: f(R6 ? Object.keys(R6.DIBUJOS) : []), MIS: f(MIS ? Object.keys(MIS.DIBUJOS) : []), EV: f(EV ? Object.keys(EV.DIBUJOS) : []), MISTICOS: MIS ? MIS.AJUSTES : null });
})();
