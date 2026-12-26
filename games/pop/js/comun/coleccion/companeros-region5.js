// Fans of Pop · COMPAÑEROS DE LA REGIÓN 5 «Pueblo de las Estaciones» (datos; tarea 951): 10 de rescate (nivel 7 de cada mundo 41 a 50), con sus habilidades y su
// página del álbum. Dibujos de Yoshi (herramientas/comfyui/pop/preparar_region5.py). Nombres y habilidades: propuesta del hilo (Pepins dijo «todo en recomendado»);
// se cambian aquí. Como la región, SOLO EN PRUEBAS. Mismo formato que companeros-region4.js; `prefiere` 16 es la burbuja gigante. Solo saltan a piezas que
// salen en su región (41-43 gigante y hielo; conchas desde el 42; pétalos y burbujeantes del 48 al 50).
'use strict';
const PP_COMP_R5 = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? (() => {
  const f = Object.freeze;
  const HAB = f({
    bolaNieveR: f({ modo: 'N', nombre: 'Bola de nieve', texto: 'Salta antes a la burbuja gigante.' }),
    doblePepita: f({ modo: 'N', nombre: 'Doble pepita', texto: 'Salta dos veces a la burbuja gigante.' }),
    enHora: f({ modo: 'N', nombre: 'En hora', texto: 'Salta antes a los hielos.' }),
    vueltaEntera: f({ modo: 'N', nombre: 'Vuelta entera', texto: 'Salta antes a las conchas.' }),
    sorbito: f({ modo: 'N', nombre: 'Sorbito', texto: 'Salta muy a menudo a la burbuja gigante.' }),
    cosecha: f({ modo: 'N', nombre: 'Cosecha', texto: 'Salta dos veces a las conchas.' }),
    hojarasca: f({ modo: 'N', nombre: 'Hojarasca', texto: 'Salta antes a la gigante y a los hielos.' }),
    nana: f({ modo: 'N', nombre: 'Nana', texto: 'Salta antes a los pétalos y a las burbujeantes.' }),
    remolino: f({ modo: 'N', nombre: 'Remolino', texto: 'Salta a cualquier pieza especial.' }),
    cuatroEstaciones: f({ modo: 'N', nombre: 'Cuatro estaciones', texto: 'Cada muchos pops hace pop en cinco burbujas buenas.' }),
  });
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    bufandin: a('Bufandín', '#f4f6fa', '#d8303a', '', { salta: 14, golpes: 1, prefiere: 16 }),
    cacaolin: a('Cacaolín', '#b07a50', '#f4e8d8', '', { salta: 16, golpes: 2, prefiere: 16 }),
    tictaquin: a('Tictaquín', '#f8d860', '#c8902f', '', { salta: 12, golpes: 1, prefiere: 1 }),
    tiovivin: a('Tiovivín', '#f8a8d0', '#f4f6fa', '', { salta: 13, golpes: 1, prefiere: 2 }),
    tacita: a('Tacita', '#a8e8d8', '#3fa890', '', { salta: 11, golpes: 1, prefiere: 16 }),
    espiguin: a('Espiguín', '#f8d878', '#d9a02f', '', { salta: 15, golpes: 2, prefiere: 2 }),
    bellotin: a('Bellotín', '#f8a860', '#8a5a3a', '', { salta: 13, golpes: 1, prefiere: f([16, 1]) }),
    lunita: a('Lunita', '#90c8f0', '#f8e060', '', { salta: 13, golpes: 1, prefiere: f([5, 4]) }),
    cometina: a('Cometina', '#5aa8f0', '#f8a8b8', '', { salta: 13, golpes: 1, prefiere: 'especial' }),
    brotin: a('Brotín', '#90e090', '#5f9f3f', '', { salta: 20, golpes: 5 }),
  });
  const i = (rar, hab) => f({ rar, pag: 'pueblo', hab, via: f({ t: 'rescate' }) });
  const INFO = f({
    bufandin: i('c', 'bolaNieveR'), cacaolin: i('r', 'doblePepita'), tictaquin: i('c', 'enHora'), tiovivin: i('c', 'vueltaEntera'), tacita: i('e', 'sorbito'), espiguin: i('r', 'cosecha'), bellotin: i('e', 'hojarasca'), lunita: i('r', 'nana'), cometina: i('e', 'remolino'), brotin: i('l', 'cuatroEstaciones'),
  });
  const PAGINA = f({ id: 'pueblo', nombre: 'Pueblo de las Estaciones', premio: f({ monedas: 300, perlas: 1 }) });
  // los de rescate de los mundos 41 a 50, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 40 a 49)
  const RESCATES = f(['bufandin', 'cacaolin', 'tictaquin', 'tiovivin', 'tacita', 'espiguin', 'bellotin', 'lunita', 'cometina', 'brotin']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE: f({}), RESCATES });
})() : null;
