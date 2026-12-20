// Fans of Pop · COMPAÑEROS DE LA REGIÓN 2 «Valle Arcoíris» (datos; tarea #152, nodo B3; diseño en docs/pop/tarea-152/companeros-region-2.md): 10 de rescate
// (nivel 7 de cada mundo 11 a 20, modo Niveles) y 10 escondidos (burbuja arcoíris, de día los de Duelos y de noche los de Pesadilla), con sus 20 habilidades
// nuevas y su página del álbum. Aquí solo hay datos: js/comun/coleccion/companeros-datos.js los suma a PP_COMP SOLO cuando la región 2 existe (la alfa y el
// modo desarrollo, la misma condición que js/comun/mundos/regiones/r02-valle-arcoiris.js); en la release no se ve nada de esto. Las cifras de los de rescate son
// de salida (el robot las mide en B5). Las habilidades de Duelos y Pesadilla llevan su clave en `fx` (dEscudo, pBola...) y las hacen js/comun/nim/habilidades-duelo.js (Duelos) y js/comun/mundos/pesadilla-companeros.js (Pesadilla).
// `prefiere`: a qué piezas salta antes: un tipo de PP_ESP (js/comun/mundos/niveles.js), una lista de tipos o 'especial' (cualquiera) y 'aspaDoble' (un aspa con
// 2 golpes); lo lee ppEsSuya (js/comun/mundos/regiones/aspas.js). `mismo`: sus golpes caen todos sobre la misma pieza. `miel`: pega miel a una camaleona.
'use strict';
const PP_COMP_R2 = (() => {
  const f = Object.freeze;
  // N = Niveles, D = Duelos, P = Pesadilla
  const HAB = f({
    brinco: f({ modo: 'N', nombre: 'Brinco', texto: 'Salta antes a las aspas.' }),
    guadana: f({ modo: 'N', nombre: 'Guadaña', texto: 'Salta a un aspa doble y le quita los 2 golpes de una vez.' }),
    aguacero: f({ modo: 'N', nombre: 'Aguacero', texto: 'Salta antes a las aspas de hielo y las rompe.' }),
    aspazo: f({ modo: 'N', nombre: 'Aspazo', texto: 'Salta antes a las aspas grandes.' }),
    rayo: f({ modo: 'N', nombre: 'Rayo largo', texto: 'Salta antes a las aspas largas.' }),
    miel: f({ modo: 'N', nombre: 'Miel', texto: 'Cada pocos pops pega miel a un camaleón: deja de cambiar de cara.' }),
    oleaje: f({ modo: 'N', nombre: 'Oleaje', texto: 'Salta antes a las burbujeantes.' }),
    olimpica: f({ modo: 'N', nombre: 'Llama olímpica', texto: 'Salta a los cohetes y a los pétalos y los apaga: hacen pop sin más.' }),
    pocion: f({ modo: 'N', nombre: 'Poción', texto: 'Salta a cualquier pieza especial.' }),
    arcoiris: f({ modo: 'N', nombre: 'Lluvia arcoíris', texto: 'Cada muchos pops hace pop en cinco burbujas buenas.' }),
    escudo: f({ modo: 'D', nombre: 'Escudo', texto: 'En tu primer turno la barra de estrellas no baja.' }),
    turbo: f({ modo: 'D', nombre: 'Turbo', texto: 'Una vez por duelo juegas dos turnos seguidos.' }),
    cierra: f({ modo: 'D', nombre: 'Prohibido el paso', texto: 'Cierras una fila al rival durante un turno.' }),
    regalo: f({ modo: 'D', nombre: 'Regalito', texto: 'Añades una burbuja a la fila que elijas.' }),
    canon: f({ modo: 'D', nombre: 'Cañonazo', texto: 'Partes una fila en dos.' }),
    bola: f({ modo: 'P', nombre: 'Bola de cristal', texto: 'Ves cuántos toques faltan como mínimo.' }),
    descarte: f({ modo: 'P', nombre: 'Descarte', texto: 'Tacha 3 burbujas que no hay que tocar.' }),
    tirita: f({ modo: 'P', nombre: 'Tirita', texto: '+1 toque cada vez que hundes una fila entera (el toque que gana no cuenta).' }),
    repite: f({ modo: 'P', nombre: 'Repetición', texto: 'Al reintentar el nivel te enseña tu mejor intento.' }),
    vista: f({ modo: 'P', nombre: 'Vista previa', texto: 'Dejando el dedo ves qué cambiaría, sin gastar toque.' }),
  });
  // dibujo de repuesto por código (color, color2 y pinta, como PP_COMP.NUEVOS) hasta que cargue el de Yoshi, y su fx
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  // tipos de PP_ESP: aspa 6, aspa de hielo 7, aspa grande 8, aspa larga 9, camaleón 10 y 11; cohete 3, burbujeante 4, pétalo 5
  const DIBUJOS = f({
    pulguita: a('Pulguita Saltarina', '#f0b0d0', '#c8508a', '', { salta: 12, golpes: 1, prefiere: 6 }),
    zorroguadana: a('Zorro Guadaña', '#f09050', '#b03a1e', 'orejas', { salta: 14, golpes: 2, mismo: 1, prefiere: 'aspaDoble' }),
    gatitollovido: a('Gatito Llovido', '#a8c8e8', '#4a6a98', 'orejas', { salta: 12, golpes: 1, prefiere: 7 }),
    zombifresa: a('No-muerto de Fresa', '#b0e8c0', '#d84a5a', '', { salta: 13, golpes: 1, prefiere: 8 }),
    foquito: a('Foquito de Rodaje', '#d0d0d8', '#5a5a6a', '', { salta: 13, golpes: 1, prefiere: 9 }),
    ambrosia: a('Copita de Ambrosía', '#ffe49a', '#d89a20', '', { salta: 15, golpes: 1, miel: 1, prefiere: f([10, 11]) }),
    templete: a('Templete', '#f0e0c0', '#a89060', '', { salta: 12, golpes: 1, prefiere: 4 }),
    nubeolimpica: a('Nube Olímpica', '#c0e0ff', '#5a9ad8', '', { salta: 14, golpes: 1, prefiere: f([3, 5]) }),
    pocioncita: a('Pocioncita', '#b0f0d0', '#3aa88a', '', { salta: 13, golpes: 1, prefiere: 'especial' }),
    reyconejo: a('Rey Conejo Desatado', '#f0c8d8', '#a85078', 'orejas', { salta: 20, golpes: 5 }),
    conejomuralla: a('Conejo Muralla', '#f0d0d0', '#b07080', 'orejas', { dEscudo: 1 }),
    latitaturbo: a('Latita Turbo', '#b0f090', '#50a030', '', { dTurbo: 1 }),
    vigilante: a('Vigilante de la Garita', '#90d0f0', '#305090', '', { dCierra: 1 }),
    slimebote: a('Slime en Botecito', '#b0f0d0', '#40b890', '', { dRegalo: 1 }),
    castorartillero: a('Castor Artillero Mayor', '#f09070', '#8a4a2a', 'dientes', { dCanon: 1 }),
    suricatavidente: a('Suricata Vidente', '#f0e0b0', '#a07838', '', { pBola: 1 }),
    suricatamalojo: a('Suricata del Mal de Ojo', '#f0d0d0', '#8a4a8a', '', { pDescarte: 3 }),
    botiquinete: a('Botiquinete', '#f0f0d0', '#e04a4a', '', { pTirita: 1 }),
    relojeterno: a('Relojito Eterno', '#f0e8b0', '#b08a20', '', { pRepite: 1 }),
    satelitin: a('Satelitín', '#d0d8e0', '#6a7a9a', 'antena', { pVista: 1 }),
  });
  // la ficha: rareza, página, habilidad y vía (rescate o escondido, como en companeros-datos.js); las rarezas de los escondidos las puso Claude
  const i = (rar, hab, via) => f({ rar, pag: 'valle', hab, via: f(via) });
  const RESC = { t: 'rescate' };
  const ESC = { t: 'escondido' };
  const INFO = f({
    pulguita: i('c', 'brinco', RESC), zorroguadana: i('c', 'guadana', RESC), gatitollovido: i('c', 'aguacero', RESC),
    zombifresa: i('r', 'aspazo', RESC), foquito: i('r', 'rayo', RESC), ambrosia: i('r', 'miel', RESC), templete: i('r', 'oleaje', RESC),
    nubeolimpica: i('e', 'olimpica', RESC), pocioncita: i('e', 'pocion', RESC), reyconejo: i('l', 'arcoiris', RESC),
    conejomuralla: i('c', 'escudo', ESC), latitaturbo: i('c', 'turbo', ESC), vigilante: i('r', 'cierra', ESC), slimebote: i('r', 'regalo', ESC), castorartillero: i('e', 'canon', ESC),
    suricatavidente: i('c', 'bola', ESC), suricatamalojo: i('r', 'descarte', ESC), botiquinete: i('r', 'tirita', ESC), relojeterno: i('e', 'repite', ESC), satelitin: i('e', 'vista', ESC),
  });
  // la página del álbum: el premio de siempre (300 monedas y 1 perla), sin marco nuevo ni compañero
  const PAGINA = f({ id: 'valle', nombre: 'Valle Arcoíris', premio: f({ monedas: 300, perlas: 1 }) });
  // dónde se esconden: mundo (índice en PP_MUNDOS: el mundo 11 es el 10) y momento; de día los impares (Duelos) y de noche los pares (Pesadilla)
  const d = (mundo, momento) => f({ mundo, momento });
  const DONDE = f({
    conejomuralla: d(10, 'dia'), latitaturbo: d(12, 'dia'), vigilante: d(14, 'dia'), slimebote: d(16, 'dia'), castorartillero: d(18, 'dia'),
    suricatavidente: d(11, 'noche'), suricatamalojo: d(13, 'noche'), botiquinete: d(15, 'noche'), relojeterno: d(17, 'noche'), satelitin: d(19, 'noche'),
  });
  // los de rescate de los mundos 11 a 20, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 10 a 19)
  const RESCATES = f(['pulguita', 'zorroguadana', 'gatitollovido', 'zombifresa', 'foquito', 'ambrosia', 'templete', 'nubeolimpica', 'pocioncita', 'reyconejo']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE, RESCATES });
})();
