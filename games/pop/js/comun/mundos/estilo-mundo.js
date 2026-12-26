// Fans of Pop · ESTILO POR MUNDO (dominio): qué burbujas y qué bandeja tiene cada mundo (tarea #110). La muestra es la Pastelería:
// burbujas de macaron sobre un tablero de galleta; la Heladería, bolas de helado sobre vainilla; el Jardín prueba el botón de silicona con caritas variadas. Todo son datos congelados y funciones puras (sin reloj, azar, SAVE ni dibujo): el
// dibujo lo hacen pintar.js y bandeja.js. Siempre activo (flag retirado el 01-12-2026).
'use strict';
// Por índice del mundo en PP_MUNDOS (datos en js/regiones/): `ESTILO_BASE` lleva lo hecho por código (0 = Jardín, 1 = Pastelería, 2 = Heladería) y `PP_MARCOS_MUNDO` el marco de los 50 mundos. Un mundo sin entrada se pinta como siempre.
// `caritas`: dónde va la cara ('tapa' del macaron, visto de lado; 'centro' del botón, visto desde arriba) y si cada burbuja lleva
// una cara distinta (js/comun/dibujo/caritas-variadas.js) o todas la misma; `tintaPulsada`, el color claro de la cara sobre el botón pulsado;
// `propia`, que el dibujo de la burbuja ya trae su cara y el juego no pinta ninguna encima.
const PP_ESTILO_DEFECTO = Object.freeze({ burbuja: null, bandeja: null, material: null, panel: null, caritas: null, relieve: false });
// `marco` (tarea 854, ADR 428): el tablero del mundo con su MARCO ancho de material pintado por Yoshi (`img`: img-liso/<img>.png), su borde de color y los
// colores de las filas de serie (`filas`); la bandeja que lleva el jugador solo cambia esas filas. Solo se ve en la alfa y en localhost (ppMarcoVale).
const marcoDe = (img, borde, filas) => Object.freeze({ img, borde, filas: Object.freeze(filas) });
const ESTILO_BASE = Object.freeze({
  // la muestra del botón de silicona con carita (Daniel, 19-11-2026): cambia la burbuja y la bandeja gana relieve de molde
  // (`relieve`, js/comun/dibujo/bandeja-relieve.js); los colores de la bandeja y los paneles, los de siempre
  0: Object.freeze({ burbuja: 'boton', bandeja: null, material: null, panel: null, caritas: Object.freeze({ sitio: 'centro', variadas: true, tintaPulsada: '#ffeef3' }), relieve: true }),
  1: Object.freeze({
    burbuja: 'macaron',
    bandeja: 'tablero-galleta',
    // la galleta dorada del tablero
    material: Object.freeze({ relleno: '#e8b46a', borde: '#a8672c', sombra: '#7a4518', adorno: '#fbe3b0' }),
    // los paneles del mundo: crema y marrón (nunca lila ni gris)
    panel: Object.freeze({ fondo: '#fff3d9', borde: '#8a4f22', texto: '#5a2f10' }),
    // el macaron que eligió Pepins (22-11-2026) ya trae su carita dibujada por Yoshi: el juego no le pinta otra (`propia`)
    caritas: Object.freeze({ propia: true }), relieve: false,
  }),
  // fase 2 (ADR 153): la bola de helado de fresa con sprinkles que eligió Pepins (25-11-2026), que también trae su carita
  2: Object.freeze({
    burbuja: 'helado',
    bandeja: 'tablero-vainilla',
    // el helado de vainilla, con sus motitas (los puntitos del borde) y el tostado de barquillo: contrasta con el fondo menta del mundo
    material: Object.freeze({ relleno: '#fbe6b2', borde: '#b98545', sombra: '#7d5424', adorno: '#fff8e4' }),
    // los paneles, menta: crema de menta con borde y texto verde oscuro (nunca lila ni gris)
    panel: Object.freeze({ fondo: '#eefaf3', borde: '#2f8c6e', texto: '#1d5a46' }),
    caritas: Object.freeze({ propia: true }), relieve: false,
  }),
});
const PP_MARCOS_MUNDO = Object.freeze({
  0: marcoDe('tablero-jardin', '#647539', ['hsl(76 34% 80%)', 'hsl(76 39% 72%)']),   // jardin
  1: marcoDe('tablero-pasteleria', '#8c5521', ['hsl(29 62% 80%)', 'hsl(29 67% 72%)']),   // pasteleria
  2: marcoDe('tablero-heladeria', '#4c733b', ['hsl(102 32% 80%)', 'hsl(102 37% 72%)']),   // heladeria
  3: marcoDe('tablero-playa', '#b9833c', ['hsl(41 70% 78%)', 'hsl(38 65% 72%)']),   // playa
  4: marcoDe('tablero-feria', '#8c2421', ['hsl(2 62% 80%)', 'hsl(2 67% 72%)']),   // feria
  5: marcoDe('tablero-nubes', '#7fb4e8', ['hsl(208 75% 92%)', 'hsl(212 80% 86%)']),   // nubes
  6: marcoDe('tablero-bosque', '#5d7c3a', ['hsl(95 45% 70%)', 'hsl(92 42% 62%)']),   // bosque
  7: marcoDe('tablero-mar', '#397570', ['hsl(175 35% 80%)', 'hsl(175 40% 72%)']),   // mar
  8: marcoDe('tablero-sakura', '#8c2132', ['hsl(351 62% 80%)', 'hsl(351 67% 72%)']),   // sakura
  9: marcoDe('tablero-espacio', '#31487d', ['hsl(222 44% 80%)', 'hsl(222 49% 72%)']),   // espacio
  10: marcoDe('tablero-prado', '#647c31', ['hsl(80 43% 80%)', 'hsl(80 48% 72%)']),   // prado
  11: marcoDe('tablero-molinos', '#8c6621', ['hsl(39 62% 80%)', 'hsl(39 67% 72%)']),   // molinos
  12: marcoDe('tablero-lago', '#23748b', ['hsl(193 60% 80%)', 'hsl(193 65% 72%)']),   // lago
  13: marcoDe('tablero-huerto', '#7d5230', ['hsl(26 45% 80%)', 'hsl(26 50% 72%)']),   // huerto
  14: marcoDe('tablero-girasoles', '#8c7921', ['hsl(49 62% 80%)', 'hsl(49 67% 72%)']),   // girasoles
  15: marcoDe('tablero-colmena', '#8c6b21', ['hsl(41 62% 80%)', 'hsl(41 67% 72%)']),   // colmena
  16: marcoDe('tablero-puente', '#715c3d', ['hsl(37 30% 80%)', 'hsl(37 35% 72%)']),   // puente
  17: marcoDe('tablero-mirador', '#774737', ['hsl(15 37% 80%)', 'hsl(15 42% 72%)']),   // mirador
  18: marcoDe('tablero-lavanda', '#3d7156', ['hsl(149 30% 80%)', 'hsl(149 35% 72%)']),   // lavanda
  19: marcoDe('tablero-cascada', '#2c6081', ['hsl(204 49% 80%)', 'hsl(204 54% 72%)']),   // cascada
  20: marcoDe('tablero-cueva', '#3d4f71', ['hsl(218 30% 80%)', 'hsl(218 35% 72%)']),   // cueva
  21: marcoDe('tablero-selva', '#3d7149', ['hsl(134 30% 80%)', 'hsl(134 35% 72%)']),   // selva
  22: marcoDe('tablero-desierto', '#8c5621', ['hsl(29 62% 80%)', 'hsl(29 67% 72%)']),   // desierto
  23: marcoDe('tablero-volcan', '#8c3021', ['hsl(8 62% 80%)', 'hsl(8 67% 72%)']),   // volcan
  24: marcoDe('tablero-aurora', '#3d7165', ['hsl(167 30% 80%)', 'hsl(167 35% 72%)']),   // aurora
  25: marcoDe('tablero-tesoro', '#82562b', ['hsl(30 50% 80%)', 'hsl(30 55% 72%)']),   // tesoro
  26: marcoDe('tablero-juguetes', '#766a37', ['hsl(48 36% 80%)', 'hsl(48 41% 72%)']),   // juguetes
  27: marcoDe('tablero-biblioteca', '#753e38', ['hsl(6 35% 80%)', 'hsl(6 40% 72%)']),   // biblioteca
  28: marcoDe('tablero-arcade', '#394f75', ['hsl(218 34% 80%)', 'hsl(218 39% 72%)']),   // arcade
  29: marcoDe('tablero-castillo', '#3d6f9a', ['hsl(200 40% 86%)', 'hsl(200 45% 78%)']),   // castillo
  30: marcoDe('tablero-nebulosa', '#a8456f', ['hsl(335 60% 84%)', 'hsl(205 60% 82%)']),   // nebulosa
  31: marcoDe('tablero-anillos', '#3d5171', ['hsl(217 30% 80%)', 'hsl(217 35% 72%)']),   // anillos
  32: marcoDe('tablero-meteoritos', '#3d4a71', ['hsl(225 30% 80%)', 'hsl(225 35% 72%)']),   // meteoritos
  33: marcoDe('tablero-estacion', '#3d5971', ['hsl(208 30% 80%)', 'hsl(208 35% 72%)']),   // estacion
  34: marcoDe('tablero-cometa', '#2a6583', ['hsl(200 51% 80%)', 'hsl(200 56% 72%)']),   // cometa
  35: marcoDe('tablero-asteroides', '#8c3221', ['hsl(9 62% 80%)', 'hsl(9 67% 72%)']),   // asteroides
  36: marcoDe('tablero-agujero', '#2d3c7a', ['hsl(335 55% 84%)', 'hsl(225 45% 80%)']),   // agujero
  37: marcoDe('tablero-galaxia', '#77364a', ['hsl(342 37% 80%)', 'hsl(342 42% 72%)']),   // galaxia
  38: marcoDe('tablero-jardin-estrellas', '#3d7163', ['hsl(164 30% 80%)', 'hsl(164 35% 72%)']),   // jardin-estrellas
  39: marcoDe('tablero-portal', '#34517a', ['hsl(214 40% 80%)', 'hsl(214 45% 72%)']),   // portal
  40: marcoDe('tablero-nevada', '#3d5371', ['hsl(214 30% 80%)', 'hsl(214 35% 72%)']),   // nevada
  41: marcoDe('tablero-chocolate', '#8b6523', ['hsl(38 60% 80%)', 'hsl(38 65% 72%)']),   // chocolate
  42: marcoDe('tablero-relojes', '#8c6e21', ['hsl(43 62% 80%)', 'hsl(43 67% 72%)']),   // relojes
  43: marcoDe('tablero-carrusel', '#8c212c', ['hsl(354 62% 80%)', 'hsl(354 67% 72%)']),   // carrusel
  44: marcoDe('tablero-te', '#5e7836', ['hsl(83 38% 80%)', 'hsl(83 43% 72%)']),   // te
  45: marcoDe('tablero-granja', '#8c2621', ['hsl(3 62% 80%)', 'hsl(3 67% 72%)']),   // granja
  46: marcoDe('tablero-otono', '#8c5721', ['hsl(30 62% 80%)', 'hsl(30 67% 72%)']),   // otono
  47: marcoDe('tablero-luna', '#2d3c7a', ['hsl(225 45% 82%)', 'hsl(225 45% 74%)']),   // luna
  48: marcoDe('tablero-cometas', '#7d6a30', ['hsl(45 44% 80%)', 'hsl(45 49% 72%)']),   // cometas
  49: marcoDe('tablero-arbol', '#895a25', ['hsl(32 57% 80%)', 'hsl(32 62% 72%)']),   // arbol
});
// el estilo de cada mundo: el de por código (0 a 2) y, en todos, su marco
// el Mundo de Nieve (evento de Navidad, tarea 857; Pepins 16-12-2026, «todo flocado»), fuera de PP_MUNDOS con clave de texto: bolas de Navidad
// flocadas de Yoshi (bm-navidad-<color>-*) en solo 3 colores, así que cada color de fila pasa a uno de los suyos (`colores`, en el orden de
// PP_COLORES: rojo, blanco, verde y vuelta), con su doble propia (`doble`, la de nieve encima), su sonido al reventar (`sonido`, el cascabel de
// js/comun/pops/pops-reventar.js), las caras del pop Bola de Navidad (`caritas.pop`) y su tablero de fieltro rojo con copos
const ESTILO_NIEVE = Object.freeze({
  ...PP_ESTILO_DEFECTO, burbuja: 'navidad', doble: true, sonido: 'navidad',
  // `nevada`: copos que caen sobre el tablero y «puf» de nieve en las dobles; `chispas`: sus colores (tema de pops-reventar.js) y sus formas (navidad-fx.js)
  nevada: true, marcoAbierto: true, chispas: Object.freeze({ colores: 'navidad', formas: Object.freeze(['copo', 'estrella']) }),
  colores: Object.freeze({ rosa: 'rojo', cielo: 'blanco', amarillo: 'verde', menta: 'rojo', melocoton: 'blanco', azul: 'verde' }),
  caritas: Object.freeze({ sitio: 'centro', variadas: true, tintaPulsada: '#ffeef3', pop: 'navidad' }),
  marco: marcoDe('tablero-nieve', '#b3122f', ['hsl(352 75% 93%)', 'hsl(140 45% 88%)']),
});
const PP_ESTILO_MUNDO = Object.freeze({ ...Object.fromEntries(Object.entries(PP_MARCOS_MUNDO)
  .map(([i, marco]) => [i, Object.freeze({ ...(ESTILO_BASE[i] || PP_ESTILO_DEFECTO), marco })])), nieve: ESTILO_NIEVE });

// El estilo del mundo (su índice en PP_MUNDOS, o la clave de un mundo fuera de PP_MUNDOS como 'nieve') si tiene entrada; si no, el de siempre
function ppEstiloDe(mundo) {
  if (!Object.hasOwn(PP_ESTILO_MUNDO, mundo)) return PP_ESTILO_DEFECTO;
  return PP_ESTILO_MUNDO[mundo];
}

// El nombre del dibujo de una burbuja: `estado` es 'arriba', 'abajo' o 'doble'. Sin estilo de burbuja, el de siempre ('b-rosa-arriba').
// La doble solo tiene dibujo propio en un estilo con `doble` (el Mundo de Nieve); si no, sale la de siempre. Un estilo con `colores` pinta cada color de fila con uno suyo.
function ppSpriteDeEstilo(estilo, color, estado) {
  const propia = estilo && estilo.burbuja && (estado !== 'doble' || estilo.doble);
  if (!propia) return 'b-' + color + '-' + estado;
  const suyo = estilo.colores && Object.hasOwn(estilo.colores, color) ? estilo.colores[color] : color;
  return 'bm-' + estilo.burbuja + '-' + suyo + '-' + estado;
}

// El estilo del tablero que se está jugando: el de su ficha (T.d.estilo, un mundo fuera de PP_MUNDOS) o el de su mundo (T.d.mundo); un tablero sin nivel (portada, duelos) va como siempre
function ppEstiloDeTablero(T) {
  return ppEstiloDe(T && T.d ? (T.d.estilo || T.d.mundo) : -1);
}

// Qué bandeja lleva el tablero (dominio): `idPuesta` es la bandeja que lleva puesta el jugador. Una comprada manda siempre (la
// pagó): 'comprada'. Con la de siempre ('arcoiris') y un mundo con material (la galleta de la Pastelería): 'material'; con uno que pide relieve (el Jardín): 'relieve'. Si no, null.
// `conMarco` (tarea 854): en la alfa y en localhost, un mundo con marco lo lleva siempre ('marco'; la bandeja puesta solo le pone las filas).
function ppBandejaParaTablero(estilo, idPuesta, conMarco = false) {
  if (conMarco && estilo && estilo.marco) return 'marco';
  if (idPuesta && idPuesta !== 'arcoiris') return 'comprada';
  if (estilo && estilo.material) return 'material';
  return estilo && estilo.relieve ? 'relieve' : null;   // con relieve, también el tablero cuadrado se dibuja (no vale la foto plana)
}
