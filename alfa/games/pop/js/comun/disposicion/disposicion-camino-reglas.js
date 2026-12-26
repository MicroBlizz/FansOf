// Fans of Pop · LA DISPOSICIÓN DEL CAMINO (dominio puro, tarea 939): dónde va cada cosa del camino de niveles en la forma vertical (los
// niveles, por dónde avanza, el título y sus flechas, las barras de abajo y los topes de lo que no debe salirse). Se pide con
// PP_DISPOSICION.camino(vista) (disposicion-reglas.js); otra forma es otra función como esta, con los mismos nombres (la apaisada,
// disposicion-camino-apaisado-reglas.js).
'use strict';
function ppCaminoVertical(W, H) {
  const cx = W / 2;
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));
  // lo de en medio de los botones de los lados (ayudas a la izquierda, raid y regalos a la derecha), que tapan los bordes
  const dentro = x => entre(x, 95, W - 95);

  /* ---------- los niveles y el avance ---------- */
  // el nivel i con la cámara en `cam` y `paso` píxeles entre niveles: serpentea y sube
  const nodo = (i, cam, paso) => [cx + Math.sin(i * 1.15) * 140, H * 0.64 - (i - cam) * paso];
  // lo que avanza un arrastre (dx, dy), en píxeles: bajar el dedo enseña los de más arriba
  const avance = (dx, dy) => dy;
  const arrastre = (dx, dy, paso) => avance(dx, dy) / paso;   // en niveles de cámara
  const corre = (cam, paso) => [0, cam * paso];   // cuánto se ha corrido el suelo del camino
  // ¿se ve algo que está en (x, y)? Con `margen` píxeles de sobra por donde entra y sale
  const seVe = ([, y], margen) => y >= -margen && y <= H + margen;

  /* ---------- lo que acompaña a un nivel ---------- */
  // el adorno de entre el nivel i y el siguiente, `aparte` píxeles hacia el centro
  function adorno(i, cam, paso, aparte) {
    const [x, y] = nodo(i, cam, paso);
    return [entre(x > cx ? x - aparte : x + aparte, 60, W - 60), y - paso / 2];
  }
  const porFuera = x => (x < cx ? -1 : 1);   // el lado por el que asoma lo que se esconde tras un adorno
  const companero = ([x, y]) => [dentro(x + (x > cx ? -105 : 105)), y + 40];   // junto a su nivel, hacia el centro y algo más abajo
  const avisoCerrado = ([x, y]) => [entre(x, cx - 90, cx + 90), y - 92];   // el cartelito encima de un nivel cerrado
  const bocadillo = (x, ancho) => entre(x - ancho / 2, 70, W - 70 - ancho);   // el borde izquierdo de un bocadillo centrado en x
  const nombreAmigo = (x, medio) => entre(x, medio, W - medio);

  /* ---------- el fondo de noche y el rojo ---------- */
  const estrella = k => [(k * 157) % (W - 10) + 5, (k * 241) % (H * 0.8)];
  const brasa = (k, t) => [(k * 157) % (W - 10) + 5 + Math.sin(t * 1.3 + k) * 8, H - ((t * (20 + (k % 5) * 9) + k * 97) % (H + 40))];

  /* ---------- arriba: el título, sus botones y los chips ---------- */
  const titulo = {
    caja: { x: 20, y: 18, w: W - 40, h: 96 },
    mundo: { x: cx, y: 52 }, nombreY: 94, toque: { x: cx, y: 66, r: 48 },
    atras: { x: 126, y: 52 }, adelante: { x: W - 126, y: 52 },
    avisoAtras: { x: 148, y: 40 }, avisoAdelante: { x: W - 104, y: 40 },
    regiones: { x: 62, y: 66 }, agenda: { x: W - 58, y: 56, lado: 66 },
  };
  const SELECTOR_ANCHO = 150;
  const selector = { x: cx - (SELECTOR_ANCHO * 3 + 8) / 2, y: 148, ancho: SELECTOR_ANCHO };
  // la altura de los retos y del nivel dorado, bajo el título y, si lo hay, el selector de dificultad
  function chips(conSelector, conRetos) {
    const retos = conSelector ? 226 : 150;
    return { retos, dorado: retos + (conRetos ? 62 : 4) };
  }
  const libreArriba = conSelector => (conSelector ? 204 : 150) + 34;   // desde dónde vale un toque en el fondo
  const bajoTitulo = conSelector => (conSelector ? 200 : 140);   // más arriba de esto, tu nivel ya no se ve
  const chipsX = () => ({ retos: cx, dorado: cx });   // los retos y el nivel dorado, centrados uno bajo otro

  /* ---------- MI NIVEL y lo que se toca ---------- */
  // en qué eje se mira si tu nivel está a la vista, y entre qué dos puntos
  const tramo = (conSelector, abajo) => [1, bajoTitulo(conSelector), abajo];
  const botonNivel = (lado, abajo) => [cx, abajo - 50];
  // la flechita de MI NIVEL: hacia arriba o hacia abajo, según dónde quede
  function flecha(lado, fx, y) {
    const s = lado === 'arriba' ? -1 : 1;
    return [[fx - 11, y - 6 * s], [fx + 11, y - 6 * s], [fx, y + 8 * s]];
  }
  const tocable = () => true;   // ¿un toque en x es para el camino? De pie, todo el ancho
  const banderin = r => r + 96;   // cuánto sobre su jefe ondea el banderín

  /* ---------- las caras de los amigos ---------- */
  const amigoVisto = ([, y], margen, hasta) => y > -margen && y < hasta + margen;
  // la cara k de n junto al nivel (x, y): al lado con más sitio, apiladas
  const amigo = ([x, y], k, n, mitad, hueco, paso) => [x + (x < mitad ? -1 : 1) * hueco, y - 6 + (k - (n - 1) / 2) * paso];

  /* ---------- abajo: el equipo y la barra de corazones ---------- */
  function abajo(conEquipo) {
    const tope = H - 126 - (conEquipo ? 136 : 84);   // donde empiezan las barras (también el tope de los botones del lateral)
    return { tope, equipo: tope + 80, barra: tope + 32, buzon: tope - 6, libre: tope - 10 };
  }
  return {
    cx, ancho: W, alto: H, eje: 'y',
    nodo, avance, arrastre, corre, seVe, dentro, porFuera, adorno, companero, avisoCerrado, bocadillo, nombreAmigo, estrella, brasa,
    titulo, selector, chips, chipsX, libreArriba, bajoTitulo, abajo, tramo, botonNivel, flecha, tocable, banderin, amigoVisto, amigo,
    escalaDorado: 1, avisos: null, css: null,   // lo que solo cambia apaisado
    premioAyuda: { x: cx, y: H - 130 },   // adonde vuela la ayuda que regala Lola: la barra de abajo
    franja: { x: 20, w: W - 40 },   // la franja de compañeros
    premio: { x: cx, y: H * 0.45 },   // donde sale el «+monedas» de un premio grande
    adelanto: { x: 20, y: 18, w: W - 40, h: 96 },   // el cartel de un amigo que te adelanta
  };
}
