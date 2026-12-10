// Fans of Pop · COMPAÑEROS DE LA REGIÓN 4 «Espacio Profundo» (datos; tarea 747): 10 de rescate (nivel 7 de cada mundo 31 a 40, modo Niveles), con sus 10 habilidades
// y su página del álbum. Dibujos de Yoshi ya elegidos por Pepins (versión A salvo Galaxia y Portal, B), preparados con herramientas/comfyui/pop/preparar_companeros_region4.py.
// Nombres y habilidades: propuesta del hilo (Pepins dormía y dijo «lo recomendado»); se cambian aquí, en un solo sitio. Como la región, SOLO EN PRUEBAS (alfa y desarrollo,
// ppEsPruebas) hasta la 755: fuera de ellas PP_COMP_R4 es null y js/comun/coleccion/companeros-datos.js no suma nada. Mismo formato que las regiones 2 y 3: `prefiere` es un tipo de
// PP_ESP (planeta 13, hielo 1, cohete 3, pétalo 5), una lista, 'especial' o 'agujero' (las burbujas pegadas a un agujero gemelo, js/comun/mundos/regiones/aspas.js, ppSuyasAgujero);
// sin `prefiere`, a burbujas buenas. Cada uno solo salta a piezas que salen en su región (31-33 planetas; 34-37 agujeros; 38-40 todo mezclado).
'use strict';
const PP_COMP_R4 = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? (() => {
  const f = Object.freeze;
  const HAB = f({
    planeteo: f({ modo: 'N', nombre: 'Planeteo', texto: 'Salta antes a los planetas: hace pop también en su anillo.' }),
    anilloOro: f({ modo: 'N', nombre: 'Anillo de oro', texto: 'Salta antes a los planetas.' }),
    impactoDoble: f({ modo: 'N', nombre: 'Doble impacto', texto: 'Salta a dos planetas seguidos.' }),
    puertaTrasera: f({ modo: 'N', nombre: 'Puerta trasera', texto: 'Salta a una burbuja pegada a un agujero: la cruz sale por el otro.' }),
    bufandaFria: f({ modo: 'N', nombre: 'Bufanda fría', texto: 'Salta antes a los hielos.' }),
    dobleSalida: f({ modo: 'N', nombre: 'Doble salida', texto: 'Salta dos veces a burbujas pegadas a un agujero.' }),
    gemeloTravieso: f({ modo: 'N', nombre: 'Gemelo travieso', texto: 'Salta muy a menudo a una burbuja pegada a un agujero.' }),
    espiral: f({ modo: 'N', nombre: 'Espiral', texto: 'Salta a cualquier pieza especial.' }),
    riegoEstelar: f({ modo: 'N', nombre: 'Riego estelar', texto: 'Salta antes a planetas, cohetes y pétalos.' }),
    lluviaEstelar: f({ modo: 'N', nombre: 'Lluvia estelar', texto: 'Cada muchos pops hace pop en cinco burbujas buenas.' }),
  });
  // dibujo de repuesto por código (color, color2 y pinta) hasta que cargue el de Yoshi, y su fx (cifras de salida, como las regiones 2 y 3)
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    nebulin: a('Nebulín de Algodón', '#a8f0d0', '#f4f6fa', '', { salta: 14, golpes: 1, prefiere: 13 }),
    anillin: a('Anillín Dorado', '#f8e4c4', '#e8b830', '', { salta: 13, golpes: 1, prefiere: 13 }),
    meteorin: a('Meteorín', '#f8a8a0', '#e05a5a', '', { salta: 16, golpes: 2, prefiere: 13 }),
    cadete: a('Cadete Orbital', '#f4f6fa', '#4a8ae0', '', { salta: 13, golpes: 1, prefiere: 'agujero' }),
    cometin: a('Cometín Bufanda', '#90c8f0', '#f4f6fa', '', { salta: 12, golpes: 1, prefiere: 1 }),
    gominolo: a('Gominolo Casco', '#f8a8b8', '#a8d8f0', '', { salta: 15, golpes: 2, prefiere: 'agujero' }),
    gemelin: a('Gemelín Espiral', '#70d8d0', '#2a9a9a', '', { salta: 11, golpes: 1, prefiere: 'agujero' }),
    galaxin: a('Galaxín Piruleta', '#f8d890', '#f08ab0', '', { salta: 13, golpes: 1, prefiere: 'especial' }),
    estrellin: a('Estrellín Jardinero', '#90e090', '#f8e060', '', { salta: 14, golpes: 1, prefiere: f([13, 3, 5]) }),
    constelin: a('Constelín Lunar', '#5aa8f0', '#f8e060', '', { salta: 20, golpes: 5 }),
  });
  const i = (rar, hab) => f({ rar, pag: 'espacio', hab, via: f({ t: 'rescate' }) });
  const INFO = f({
    nebulin: i('c', 'planeteo'), anillin: i('c', 'anilloOro'), meteorin: i('r', 'impactoDoble'), cadete: i('c', 'puertaTrasera'), cometin: i('r', 'bufandaFria'),
    gominolo: i('r', 'dobleSalida'), gemelin: i('e', 'gemeloTravieso'), galaxin: i('e', 'espiral'), estrellin: i('e', 'riegoEstelar'), constelin: i('l', 'lluviaEstelar'),
  });
  // la página del álbum: el premio de siempre (300 monedas y 1 perla)
  const PAGINA = f({ id: 'espacio', nombre: 'Espacio Profundo', premio: f({ monedas: 300, perlas: 1 }) });
  // los de rescate de los mundos 31 a 40, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 30 a 39)
  const RESCATES = f(['nebulin', 'anillin', 'meteorin', 'cadete', 'cometin', 'gominolo', 'gemelin', 'galaxin', 'estrellin', 'constelin']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE: f({}), RESCATES });
})() : null;
