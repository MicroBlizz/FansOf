// Fans of Pop · COMPAÑEROS DE LA REGIÓN 6 «Mundo Fans Of» (datos; tarea 744): uno de rescate por mundo (nivel 7 del 51 al 60), que ayuda con la
// mecánica de SU mundo (`mecanica`: ppSaltaSlime, partida/toque.js). Fuera de su mundo saltan como uno normal (el de la torre salta siempre así: lo suyo va al
// colocarla, `torre`). Como la región, SOLO EN PRUEBAS. Mismo formato que companeros-region5.js.
'use strict';
const PP_COMP_R6 = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? (() => {
  const f = Object.freeze;
  const HAB = f({
    linternaCamu: f({ modo: 'N', nombre: 'Linterna encendida', texto: 'Al saltar, destapa las escondidas.' }),
    selloOk: f({ modo: 'N', nombre: 'Visto bueno', texto: 'Al saltar, abre la siguiente cerrada.' }),
    gruaMas: f({ modo: 'N', nombre: 'Brazo de repuesto', texto: 'Al saltar, da un cambio más.' }),
    antorchaOn: f({ modo: 'N', nombre: 'Yesca siempre a mano', texto: 'Al saltar, enciende una antorcha.' }),
    trapoCharco: f({ modo: 'N', nombre: 'Trapo rápido', texto: 'Al saltar, limpia un charco.' }),
    cartaMas: f({ modo: 'N', nombre: 'Carta en la manga', texto: 'Al saltar, la próxima vez eliges entre 4.' }),
    vueloSuelto: f({ modo: 'N', nombre: 'Vuelo suelto', texto: 'Al saltar, tu próximo toque va sin espejo y es gratis.' }),
    nanaSerpiente: f({ modo: 'N', nombre: 'Nana de siesta', texto: 'Al saltar, duerme a la serpiente 3 toques.' }),
    torreLista: f({ modo: 'N', nombre: 'Torre cargada', texto: 'Si lo llevas, tu torre dispara nada más colocarla.' }),
    miraCarta: f({ modo: 'N', nombre: 'Ojo de rey', texto: 'Al saltar, mira una carta boca abajo.' }),
  });
  const a = (nombre, color, color2, pinta, fx) => f({ nombre, color, color2, pinta, fx: f(fx) });
  const DIBUJOS = f({
    linternin: a('Linternín', '#f8c8c8', '#90e0d0', '', { salta: 40, golpes: 1, mecanica: 'camuflaje' }),
    sellin: a('Sellín', '#fbe0b0', '#c8902f', '', { salta: 30, golpes: 1, mecanica: 'orden' }),
    imantin: a('Imantín', '#ffc078', '#e07a00', '', { salta: 40, golpes: 1, mecanica: 'grua' }),
    chispin: a('Chispín', '#a8ecc0', '#3aa070', '', { salta: 25, golpes: 1, mecanica: 'muralla' }),
    derrapin: a('Derrapín', '#ff9aa8', '#d8405a', '', { salta: 30, golpes: 1, mecanica: 'charco' }),
    naipin: a('Naipín', '#ffc4de', '#e87aa8', 'orejas', { salta: 30, golpes: 1, mecanica: 'horda' }),
    helicin: a('Helicín', '#a8dcf8', '#3a7ac0', '', { salta: 30, golpes: 1, mecanica: 'espejo' }),
    manzanin: a('Manzanín', '#b8ecac', '#4a9a50', '', { salta: 30, golpes: 1, mecanica: 'serpiente' }),
    torrecin: a('Torrecín', '#a8ecdc', '#2a9a90', '', { salta: 30, golpes: 1, torre: true }),
    coronin: a('Coronín', '#ffe2a0', '#c8902f', '', { salta: 30, golpes: 1, mecanica: 'cartas' }),
  });
  const i = (rar, hab) => f({ rar, pag: 'fans', hab, via: f({ t: 'rescate' }) });
  const INFO = f({ linternin: i('r', 'linternaCamu'), sellin: i('e', 'selloOk'), imantin: i('r', 'gruaMas'), chispin: i('e', 'antorchaOn'),
    derrapin: i('r', 'trapoCharco'), naipin: i('e', 'cartaMas'),
    helicin: i('r', 'vueloSuelto'), manzanin: i('e', 'nanaSerpiente'),
    torrecin: i('r', 'torreLista'), coronin: i('l', 'miraCarta') });
  const PAGINA = f({ id: 'fans', nombre: 'Mundo Fans Of', premio: f({ monedas: 100, perlas: 0 }) });
  // los de rescate de los mundos 51 a 60, en orden (PP_RESCATES, js/comun/partida/tablero.js, puestos 50 a 59)
  const RESCATES = f(['linternin', 'sellin', 'imantin', 'chispin', 'derrapin', 'naipin', 'helicin', 'manzanin', 'torrecin', 'coronin']);
  return f({ HAB, DIBUJOS, INFO, PAGINA, DONDE: f({}), RESCATES });
})() : null;
