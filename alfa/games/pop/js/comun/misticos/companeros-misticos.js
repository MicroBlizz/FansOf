// Fans of Pop · LOS MÍSTICOS Y EL MÍTICO (datos; tarea 835 del tablero): compañeros dorados que se ganan por completar páginas del álbum. Cada página trae el suyo
// (vía 'pagina', rareza m = Místico) y el mítico (vía 'album', rareza x) llega al cobrar todas las páginas. No suben de estrellas ni salen en cofres, rescates, tienda ni
// escondidos. Cada uno es un botón de la barra del nivel que se recarga entre niveles (js/comun/misticos/misticos-reglas.js); su explosión, en misticos-explosion.js.
// Mismo formato que la región 4 (HAB, DIBUJOS, INFO) para que js/comun/coleccion/companeros-datos.js los sume igual; dibujos de Yoshi en img-liso/sl-<id>.png.
// SOLO EN PRUEBAS (alfa y desarrollo, ppEsPruebas): fuera de ellas PP_COMP_MIS es null y nada cambia. Una página nueva trae su místico solo con datos: un compañero
// con `pag` de esa página, vía { t: 'pagina' }, rareza 'm' y una habilidad con `fx.mistico` en su dibujo. Las cifras (premio, recarga, toques de Pesadilla) están en AJUSTES.
'use strict';
const PP_COMP_MIS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? (() => {
  const f = Object.freeze;
  // `modos`: dónde se pueden poner en el equipo (los de Niveles y los de Pesadilla; nunca Duelos)
  const h = (nombre, texto) => f({ modo: 'N', modos: f(['N', 'P']), nombre, texto });
  const HAB = f({
    mCruz: h('Explosión en cruz', 'Hace pop en la fila y la columna de la burbuja que elijas.'),
    mEquis: h('Explosión en equis', 'Hace pop en las dos diagonales de la burbuja que elijas.'),
    mRayos: h('Lluvia de rayos', 'Un golpe a 8 burbujas repartidas por el tablero.'),
    mBomba: h('Bomba recreativa', 'Hace pop del todo en el cuadrado de 3x3 que elijas.'),
    mSuper: h('Superbomba espacial', 'Hace pop del todo en un círculo grande alrededor de la burbuja que elijas.'),
    mGana: h('Gana el nivel', 'Con un toque, gana el nivel.'),
  });
  // dibujo de repuesto por código y su fx: `mistico` dice qué explosión es (js/comun/misticos/misticos-explosion.js)
  const a = (nombre, color, color2, mistico) => f({ nombre, color, color2, pinta: '', fx: f({ mistico }) });
  const DIBUJOS = f({
    progamerdorado: a('Pro Gamer Dorado', '#ffd84a', '#c89a10', 'cruz'),
    cupidodorado: a('Cupido Dorado', '#ffd84a', '#c89a10', 'x'),
    truenodorado: a('Dios del Trueno Dorado', '#ffd84a', '#c89a10', 'lluvia'),
    recreativadorada: a('Recreativa Dorada', '#ffd84a', '#c89a10', 'bomba'),
    marinedorado: a('Marine Dorado', '#ffd84a', '#c89a10', 'superbomba'),
    campeondorado: a('Campeón Épico Dorado', '#ffd84a', '#c89a10', 'gana'),
  });
  const PAGINA = f({ t: 'pagina' }), ALBUM = f({ t: 'album' });
  const i = (rar, pag, hab, via) => f({ rar, pag, hab, via });
  const INFO = f({
    progamerdorado: i('m', 'siempre', 'mCruz', PAGINA),
    cupidodorado: i('m', 'animales', 'mEquis', PAGINA),
    truenodorado: i('m', 'valle', 'mRayos', PAGINA),
    recreativadorada: i('m', 'pixel', 'mBomba', PAGINA),
    marinedorado: i('m', 'espacio', 'mSuper', PAGINA),
    campeondorado: i('x', 'siempre', 'mGana', ALBUM),
  });
  const AJUSTES = f({
    // el premio de cada página (en vez de los 300 monedas y 1 perla de antes): `infinitas` son minutos de corazones infinitos; más su místico
    premio: f({ monedas: 1000, perlas: 20, infinitas: 120, ayudas: f({ martillo: 2, bomba: 2 }) }),
    // victorias que tardan en recargarse (por rareza): los místicos 5 y el mítico 30. Al ganarlos empiezan llenos
    recarga: f({ m: 5, x: 30 }),
    // en Pesadilla no se rompen burbujas: toques gratis de la solución por explosión (el mítico aplica toda la solución)
    pesadilla: f({ cruz: 2, x: 2, lluvia: 3, bomba: 3, superbomba: 4 }),
    lluvia: 8,   // burbujas que golpea la lluvia de rayos
    radio: 2,    // radio de la superbomba (dx² + dy² <= radio²)
  });
  return f({ HAB, DIBUJOS, INFO, AJUSTES });
})() : null;
