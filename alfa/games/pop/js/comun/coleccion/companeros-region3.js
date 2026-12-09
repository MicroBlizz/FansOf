// Fans of Pop · COMPAÑEROS DE LA REGIÓN 3 «Mundo Píxel» (datos; tarea 616): 10 de rescate (nivel 7 de cada mundo 21 a 30, modo Niveles), con sus 10 habilidades
// y su página del álbum. Nombres y habilidades elegidos por Pepins el 08-12-2026 (tarjeta); dibujos de Yoshi, versión A salvo el Salón Recreativo (B), preparados
// con herramientas/comfyui/pop/preparar_companeros_region3.py. Como la región, SOLO EN PRUEBAS (alfa y desarrollo, o el flag pop-mundo-pixel: ppRegionPixel) hasta la 621: fuera de ellas
// PP_COMP_R3 es null y js/comun/coleccion/companeros-datos.js no suma nada. Mismo formato que la región 2 (companeros-region2.js): `prefiere` es un tipo de
// PP_ESP (cohete 3, pétalo 5, aspas 6 a 9, aspa grande 8, moneda 12), una lista, 'especial' o 'tubo' (las pegadas a una tubería: js/comun/mundos/regiones/aspas.js); sin `prefiere`, a burbujas buenas.
// Todos saltan a piezas que salen en la región 3 (Pepins, 08-12-2026: «Que ayuden en los mundos píxel»).
// Y 10 escondidos (tarea 723, aprobados por Pepins el 09-12-2026 tal cual la hoja): de día los de Duelos (mundos 21, 23, 25, 27 y 29) y de noche los de
// Pesadilla (22 a 30, los pares), con 10 habilidades que no repiten ninguna. Su clave en `fx` (dTele, pFoto...) la hacen js/comun/nim/habilidades-duelo-r3.js
// (Duelos) y js/comun/mundos/pesadilla-companeros-r3.js (Pesadilla).
'use strict';
const PP_COMP_R3 = (typeof ppRegionPixel === 'function' && ppRegionPixel()) ? (() => {
  const f = Object.freeze;
  const HAB = f({
    fontanero: f({ modo: 'N', nombre: 'Fontanero', texto: 'Salta a una burbuja pegada a una tubería: revienta también la del otro lado.' }),
    picotazo: f({ modo: 'N', nombre: 'Picotazo', texto: 'Salta antes a las aspas.' }),
    pinchito: f({ modo: 'N', nombre: 'Pinchito', texto: 'Salta antes a los pétalos.' }),
    gominola: f({ modo: 'N', nombre: 'Gominola', texto: 'Salta antes a los cohetes.' }),
    bolanieve: f({ modo: 'N', nombre: 'Bola de nieve', texto: 'Salta antes a las monedas píxel.' }),
    botin: f({ modo: 'N', nombre: 'Botín', texto: 'Salta antes a las monedas píxel.' }),
    cuerda: f({ modo: 'N', nombre: 'Dale cuerda', texto: 'Salta antes a las aspas grandes.' }),
    hechizo: f({ modo: 'N', nombre: 'Hechizo', texto: 'Salta a los cohetes y a los pétalos y los apaga: hacen pop sin más.' }),
    comodin: f({ modo: 'N', nombre: 'Comodín', texto: 'Salta a cualquier pieza especial.' }),
    lluviapixel: f({ modo: 'N', nombre: 'Lluvia píxel', texto: 'Cada muchos pops hace pop en cinco burbujas buenas.' }),
    teletransporte: f({ modo: 'D', nombre: 'Teletransporte', texto: 'Pasa 1 burbuja de una fila a otra. Una vez por duelo.' }),
    lag: f({ modo: 'D', nombre: 'Lag', texto: 'El rival tiene que hacer pop en 2 o más en su próximo turno.' }),
    encoger: f({ modo: 'D', nombre: 'Encoger', texto: 'Una vez, todas las filas de 3 o más pierden 1 burbuja.' }),
    doblefila: f({ modo: 'D', nombre: 'Doble fila', texto: 'Una vez, haces pop en dos filas en el mismo turno.' }),
    pausa: f({ modo: 'D', nombre: 'Pausa', texto: 'En un turno tuyo la barra de estrellas no baja.' }),
    fotosol: f({ modo: 'P', nombre: 'Foto de la solución', texto: 'Te enseña la solución entera 2 segundos. Una vez.' }),
    arranque: f({ modo: 'P', nombre: 'Arranque', texto: 'Al empezar, hace gratis los toques buenos de la primera fila.' }),
    guardar: f({ modo: 'P', nombre: 'Guardar partida', texto: 'Guardas el tablero y vuelves a ese momento cuando quieras. Una vez.' }),
    filasverdes: f({ modo: 'P', nombre: 'Filas en verde', texto: 'Las filas que ya no necesitan más toques se ponen verdes.' }),
    calorfrio: f({ modo: 'P', nombre: 'Caliente o frío', texto: 'Tras cada toque, su barrita sube si te acercaste y baja si no.' }),
  });
  // dibujo de repuesto por código (color, color2 y pinta) hasta que cargue el de Yoshi, y su fx (cifras de salida, como la región 2)
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    minerito: a('Minerito Linterna', '#a8f0d0', '#e0b020', '', { salta: 12, golpes: 1, prefiere: 'tubo' }),
    tucanloco: a('Tucán Pico Loco', '#f0a050', '#3a8a3a', '', { salta: 12, golpes: 1, prefiere: f([6, 7, 8, 9]) }),
    cactuspinchudo: a('Cactus Pinchudo', '#b0e090', '#4a8a3a', '', { salta: 12, golpes: 1, prefiere: 5 }),
    dinogominola: a('Dinosaurito Gominola', '#90d870', '#e07a30', '', { salta: 13, golpes: 1, prefiere: 3 }),
    bolitanieve: a('Bolita de Nieve', '#f4f6fa', '#e07aa0', '', { salta: 13, golpes: 1, prefiere: 12 }),
    piratapeque: a('Pirata Pequeñín', '#90b8f0', '#3a3a5a', '', { salta: 13, golpes: 1, prefiere: 12 }),
    juguetecuerda: a('Juguete de Cuerda', '#ffe066', '#c08a20', '', { salta: 13, golpes: 1, prefiere: 8 }),
    aprendizmago: a('Aprendiz de Mago', '#a8d8f0', '#5a3a8a', '', { salta: 14, golpes: 1, prefiere: f([3, 5]) }),
    gamerjoystick: a('Gamer Joystick', '#90e8f0', '#d0404a', '', { salta: 13, golpes: 1, prefiere: 'especial' }),
    caballerito: a('Caballerito del Castillo', '#f0b0c8', '#a0a8b8', '', { salta: 20, golpes: 5 }),
    telescopito: a('Telescopito Neón', '#d8d8f8', '#30c8d8', 'antena', { dTele: 1 }),
    lagui: a('Lagui', '#f06a5a', '#f0b040', '', { dLag: 1 }),
    encogidin: a('Encogidín', '#8ad0f0', '#3a7ab8', '', { dEncoger: 1 }),
    chipito: a('Chipito', '#90e090', '#c8f040', '', { dDoble: 1 }),
    consolita: a('Consolita', '#9aa0b0', '#f0c840', 'antena', { dPausa: 1 }),
    camaritaojo: a('Camarita Ojo', '#a8acb8', '#f0c020', '', { pFoto: 1 }),
    teletorrecita: a('Teletorrecita', '#f8e8c8', '#c0a0e0', '', { pArranque: 1 }),
    cartuchito: a('Cartuchito', '#f0d8f0', '#3a3a5a', '', { pGuarda: 1 }),
    torrecitargb: a('Torrecita RGB', '#f8d8f0', '#2a2a3a', '', { pVerde: 1 }),
    cargandito: a('Cargandito', '#2a3a7a', '#40c8e8', '', { pCalor: 1 }),
  });
  const i = (rar, hab, t = 'rescate') => f({ rar, pag: 'pixel', hab, via: f({ t }) });
  const e = (rar, hab) => i(rar, hab, 'escondido');
  const INFO = f({
    minerito: i('c', 'fontanero'), tucanloco: i('c', 'picotazo'), cactuspinchudo: i('c', 'pinchito'), dinogominola: i('r', 'gominola'),
    bolitanieve: i('r', 'bolanieve'), piratapeque: i('r', 'botin'), juguetecuerda: i('r', 'cuerda'), aprendizmago: i('e', 'hechizo'),
    gamerjoystick: i('e', 'comodin'), caballerito: i('l', 'lluviapixel'),
    telescopito: e('c', 'teletransporte'), lagui: e('c', 'lag'), encogidin: e('r', 'encoger'), chipito: e('r', 'doblefila'), consolita: e('e', 'pausa'),
    camaritaojo: e('c', 'fotosol'), teletorrecita: e('c', 'arranque'), cartuchito: e('r', 'guardar'), torrecitargb: e('r', 'filasverdes'), cargandito: e('e', 'calorfrio'),
  });
  // dónde se esconden: mundo (índice en PP_MUNDOS: el mundo 21 es el 20) y momento; de día los impares (Duelos) y de noche los pares (Pesadilla)
  const d = (mundo, momento) => f({ mundo, momento });
  const DONDE = f({
    telescopito: d(20, 'dia'), lagui: d(22, 'dia'), encogidin: d(24, 'dia'), chipito: d(26, 'dia'), consolita: d(28, 'dia'),
    camaritaojo: d(21, 'noche'), teletorrecita: d(23, 'noche'), cartuchito: d(25, 'noche'), torrecitargb: d(27, 'noche'), cargandito: d(29, 'noche'),
  });
  // la página del álbum: el premio de siempre (300 monedas y 1 perla)
  const PAGINA = f({ id: 'pixel', nombre: 'Mundo Píxel', premio: f({ monedas: 300, perlas: 1 }) });
  // los de rescate de los mundos 21 a 30, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 20 a 29)
  const RESCATES = f(['minerito', 'tucanloco', 'cactuspinchudo', 'dinogominola', 'bolitanieve', 'piratapeque', 'juguetecuerda', 'aprendizmago', 'gamerjoystick', 'caballerito']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE, RESCATES });
})() : null;
