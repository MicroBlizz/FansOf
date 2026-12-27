// Fans of Pop · LA DISPOSICIÓN APAISADA DEL CAMINO (dominio puro, tarea 939): PC y tableta tumbada. Los niveles avanzan de izquierda a
// derecha y ondulan arriba y abajo; a la izquierda van en columna el menú y las ayudas, a la derecha el lateral, y en medio, arriba el
// título y abajo los corazones y el equipo. Devuelve los mismos nombres que la vertical (disposicion-camino-reglas.js).
'use strict';
const PP_CAMINO_APAISADO = Object.freeze({
  NAV: 120, AYUDAS: 90, LATERAL: 76, AIRE: 6,   // el ancho de cada columna y el aire entre ellas
  ARRIBA: 158, ABAJO: 150,   // lo que ocupan el título con sus chips y, desde abajo, las barras
  ONDA_MIN: 50, ONDA_MAX: 110,
});

// las columnas de los lados (con más ancho, algo más separadas del borde) y lo que queda en medio para el camino
function ppCaminoColumnas(W) {
  const K = PP_CAMINO_APAISADO, margen = Math.round(10 + (W - 960) / 3);
  const ayudasX = margen + K.NAV + K.AIRE + K.AYUDAS / 2;
  const izq = ayudasX + K.AYUDAS / 2 + K.AIRE, der = W - margen - K.LATERAL - K.AIRE;
  return { margen, ayudasX, izq, der, cx: (izq + der) / 2 };
}

// los niveles, su avance y lo que los acompaña
function ppCaminoApaisadoNiveles(W, H, C) {
  const K = PP_CAMINO_APAISADO, { cx, izq, der } = C;
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));
  const cy = (K.ARRIBA + H - K.ABAJO) / 2, onda = entre((H - K.ABAJO - K.ARRIBA) / 2 - 55, K.ONDA_MIN, K.ONDA_MAX);
  const nodo = (i, cam, paso) => [cx + (i - cam) * paso, cy + Math.sin(i * 1.15) * onda];
  const alOtroLado = (y, cuanto) => entre(y > cy ? y - cuanto : y + cuanto, 172, H - 172);
  function adorno(i, cam, paso, aparte) {
    const [x, y] = nodo(i, cam, paso);
    return [x + paso / 2, alOtroLado(y, aparte * 0.65)];
  }
  return {
    nodo, adorno,
    avance: dx => -dx,   // arrastrar a la izquierda enseña los siguientes
    arrastre: (dx, dy, paso) => -dx / paso,
    corre: (cam, paso) => [-cam * paso, 0],
    seVe: ([x], margen) => x >= -margen && x <= W + margen,
    porFuera: () => 1,   // a la derecha siempre: los adornos cruzan el centro al correr el camino
    dentro: x => x,   // aquí el camino corre a lo ancho: nada se aparta, se ve al llegar
    companero: ([x, y]) => [x + 45, alOtroLado(y, 105)],
    avisoCerrado: ([x, y]) => [entre(x, izq + 170, der - 170), y - 92],
    bocadillo: (x, ancho) => entre(x - ancho / 2, izq, der - ancho),
    nombreAmigo: x => x,
    amigoVisto: ([x], margen) => x > -margen && x < W + margen,
    // las caras, en fila por encima o por debajo de su nivel, hacia donde queda sitio
    amigo: ([x, y], k, n, mitad, hueco, paso) => [x + (k - (n - 1) / 2) * (paso + 12), y > cy ? y - 78 : y + 88],
    tocable: x => x >= izq && x <= der,   // bajo las columnas solo valen los botones
    banderin: r => r + 44,
  };
}

// el título, sus botones, el selector de dificultad, los chips y MI NIVEL
function ppCaminoApaisadoArriba(C) {
  const { cx, izq, der } = C, ancho = 112;
  const titulo = {
    caja: { x: cx - 250, y: 8, w: 500, h: 96 },
    mundo: { x: cx, y: 42 }, nombreY: 84, toque: { x: cx, y: 56, r: 48 },
    atras: { x: cx - 144, y: 42 }, adelante: { x: cx + 144, y: 42 },
    avisoAtras: { x: cx - 122, y: 30 }, avisoAdelante: { x: cx + 166, y: 30 },
    regiones: { x: cx - 208, y: 56 }, agenda: { x: cx + 212, y: 46, lado: 66 },
  };
  return {
    titulo,
    selector: { x: cx - 100 - (ancho * 3 + 8) / 2, y: 132, ancho },
    chips: conSelector => ({ retos: 132, dorado: conSelector ? 184 : 132 }),
    chipsX: conSelector => ({ retos: conSelector ? cx + 180 : cx + 30, dorado: izq + 118 }),
    escalaDorado: 0.85,
    libreArriba: conSelector => (conSelector ? 160 : 112),
    bajoTitulo: conSelector => (conSelector ? 160 : 112),
    tramo: () => [0, izq, der],
    botonNivel: (lado, abajo) => [lado === 'arriba' ? izq + 135 : der - 135, abajo - 50],
    // hacia la izquierda ('arriba' es «antes» en el camino) o hacia la derecha
    flecha(lado, fx, y) {
      const s = lado === 'arriba' ? -1 : 1;
      return [[fx - 6 * s, y - 11], [fx - 6 * s, y + 11], [fx + 8 * s, y]];
    },
  };
}

// lo de abajo, los avisos que flotan y dónde van los botones HTML (css/camino-apaisado.css)
function ppCaminoApaisadoAbajo(H, C) {
  const { cx, margen, ayudasX } = C;
  function abajo(conEquipo) {
    const barra = H - (conEquipo ? 122 : 62);
    return { tope: H - 8, equipo: H - 74, barra, buzon: barra - 38, libre: barra - 42 };
  }
  return {
    abajo,
    franja: { x: cx - 215, w: 430 },
    premio: { x: cx, y: H * 0.45 },
    premioAyuda: { x: ayudasX, y: H / 2 },
    adelanto: { x: cx - 250, y: 8, w: 500, h: 96 },
    avisos: {
      x: cx, ancho: C.ancho, alto: H,
      y: { corazones: H - 180, medio: H / 2 - 30, abajo: H / 2 + 5, bajo: H / 2 + 30, monedas: H / 2 + 60 },
      cura: { desde: cx - 160, hasta: cx, y: H - 122 },
    },
    css: {
      '--pp-nav-x': margen + 'px', '--pp-nav-w': PP_CAMINO_APAISADO.NAV + 'px',
      '--pp-cam-ay-x': ayudasX + 'px', '--pp-lat-x': margen + 'px',
    },
  };
}

function ppCaminoApaisado(W, H) {
  const C = { ...ppCaminoColumnas(W), ancho: W };
  return {
    cx: C.cx, ancho: W, alto: H, eje: 'x',
    ...ppCaminoApaisadoNiveles(W, H, C),
    ...ppCaminoApaisadoArriba(C),
    ...ppCaminoApaisadoAbajo(H, C),
    estrella: k => [(k * 157) % (W - 10) + 5, (k * 241) % (H * 0.8)],
    brasa: (k, t) => [(k * 157) % (W - 10) + 5 + Math.sin(t * 1.3 + k) * 8, H - ((t * (20 + (k % 5) * 9) + k * 97) % (H + 40))],
  };
}
