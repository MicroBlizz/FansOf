// Fans of Pop · COMPAÑEROS DE LA REGIÓN 3 «Mundo Píxel» (datos; tarea 616): 10 de rescate (nivel 7 de cada mundo 21 a 30, modo Niveles), con sus 10 habilidades
// y su página del álbum. Nombres y habilidades elegidos por Pepins el 08-12-2026 (tarjeta); dibujos de Yoshi, versión A salvo el Salón Recreativo (B), preparados
// con herramientas/comfyui/pop/preparar_companeros_region3.py. Como la región, SOLO EN PRUEBAS (alfa y desarrollo, o el flag pop-mundo-pixel: ppRegionPixel) hasta la 621: fuera de ellas
// PP_COMP_R3 es null y js/comun/coleccion/companeros-datos.js no suma nada. Mismo formato que la región 2 (companeros-region2.js): `prefiere` es un tipo de
// PP_ESP (cohete 3, pétalo 5, aspas 6 a 9, aspa grande 8, moneda 12), una lista, 'especial' o 'tubo' (las pegadas a una tubería: js/comun/mundos/regiones/aspas.js); sin `prefiere`, a burbujas buenas.
// Todos saltan a piezas que salen en la región 3 (Pepins, 08-12-2026: «Que ayuden en los mundos píxel»).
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
  });
  const i = (rar, hab) => f({ rar, pag: 'pixel', hab, via: f({ t: 'rescate' }) });
  const INFO = f({
    minerito: i('c', 'fontanero'), tucanloco: i('c', 'picotazo'), cactuspinchudo: i('c', 'pinchito'), dinogominola: i('r', 'gominola'),
    bolitanieve: i('r', 'bolanieve'), piratapeque: i('r', 'botin'), juguetecuerda: i('r', 'cuerda'), aprendizmago: i('e', 'hechizo'),
    gamerjoystick: i('e', 'comodin'), caballerito: i('l', 'lluviapixel'),
  });
  // la página del álbum: el premio de siempre (300 monedas y 1 perla)
  const PAGINA = f({ id: 'pixel', nombre: 'Mundo Píxel', premio: f({ monedas: 300, perlas: 1 }) });
  // los de rescate de los mundos 21 a 30, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 20 a 29)
  const RESCATES = f(['minerito', 'tucanloco', 'cactuspinchudo', 'dinogominola', 'bolitanieve', 'piratapeque', 'juguetecuerda', 'aprendizmago', 'gamerjoystick', 'caballerito']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, RESCATES });
})() : null;
