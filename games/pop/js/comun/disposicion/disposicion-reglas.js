// Fans of Pop · LA DISPOSICIÓN (dominio puro, tarea 939): qué forma toca, cuánto mide el lienzo y dónde va cada cosa de la sala de un nivel
// según la forma de la pantalla: la vertical (540 de ancho) y la apaisada de PC y tableta (disposicion-apaisada-reglas.js). Otra forma se
// añade como una entrada más en FORMAS, sin ifs en quien dibuja.
'use strict';
const PP_DISPOSICION = Object.freeze((() => {
  // el lado del tablero: el de siempre y, con 7x7 o más, algo más grande para que cada burbuja se toque cómoda en el móvil (tarea #152, nodo A6)
  const lado = n => (n >= 7 ? 470 : 440);
  const congela = o => { for (const v of Object.values(o)) if (v && typeof v === 'object') congela(v); return Object.freeze(o); };

  /* ---------- qué forma toca ---------- */
  const APAISADAS = Object.freeze(['titulo', 'sala', 'mapa']);   // las pantallas que ya saben ponerse apaisadas
  const PROPORCION = 1.25, ALTO_MINIMO = 600;
  // apaisada fuera de la app, en una pantalla ancha y alta (un móvil tumbado no llega)
  function forma({ ancho, alto, app, pantalla }) {
    const cabe = alto >= ALTO_MINIMO && ancho / alto >= PROPORCION;
    return !app && cabe && APAISADAS.includes(pantalla) ? 'apaisada' : 'vertical';
  }

  /* ---------- la forma vertical ---------- */
  const ANCHO = 540, ALTO = 960, ALTO_MAX = 1170, MARGEN = 20;
  // en un móvil (`estrecho`) el alto del lienzo sigue a la pantalla, entre 960 y 1170; en una pantalla ancha, 960
  function lienzoVertical({ estrecho, bw, bh }) {
    const H = estrecho ? Math.max(ALTO, Math.min(ALTO_MAX, Math.round((ANCHO * bh) / Math.max(1, bw)))) : ALTO;
    return { W: ANCHO, H };
  }
  // la cabecera del nivel: el panel, la barra de recursos, el título con sus estrellas y los toques; en un duelo, los corazones y el monedero
  const marcadorVertical = (cx, W) => ({
    x: MARGEN, y: 18, w: W - 2 * MARGEN, alto: 180,
    barra: { x: cx, y: 56 },
    titulo: { x: cx / 2, y: 126, ancho: 200 },
    estrellas: { x: cx / 2 - 30, paso: 30, y: 160 },
    aviso: { x: cx / 2, y: 186, ancho: 210 },
    toques: { x: W - 108, dy: 82 },
    vidas: { x: 44, paso: 40, y: 52 },
    monedero: { x: 28, y: 88 },
  });
  // «Tu equipo»: en una fila bajo el tablero (o bajo las ayudas, algo más bajito), centrada; con 5 o 6 huecos se juntan y encogen
  const equipoVertical = (cx, W) => {
    const PASO = 110, SITIO = 470;
    const escala = nh => Math.min(1, SITIO / nh / PASO);
    return {
      x: MARGEN, w: W - 2 * MARGEN, sube: 22, alto: 178, altoConAyudas: 160, tituloX: cx, tituloDy: -2,
      y: (tablero, conAyudas) => tablero.y + tablero.lado + (conAyudas ? 160 : 60),
      escala,
      caja: (y0, conAyudas) => ({ x: MARGEN, y: y0 - 22, w: W - 2 * MARGEN, h: conAyudas ? 160 : 178 }),   // el panel de detrás
      hueco: (k, nh, y0) => [cx + (k - (nh - 1) / 2) * PASO * escala(nh), y0 + 62],
      pie: nh => ({ barra: 32, nombre: 62, tam: 19, cabe: 100 * escala(nh) }),   // bajo el centro de cada hueco: su barra y su nombre
    };
  };
  // el compañero que se asoma por la esquina de abajo a la izquierda: su alto, el ancho de una línea y dónde sale lo que dice (con la nube
  // de Yoshi o, sin ella, con un bocadillo)
  const asomaVertical = W => ({
    alto: 210, linea: 280,
    nube: (a, ancho, alto) => { const x = a.x + a.w - 6; return { x, y: a.y + a.h * 0.55 - alto * 0.62, w: Math.min(470, ancho + 76, W - 4 - x) }; },
    caja: (a, ancho, alto) => ({ x: a.x + a.w + 10, y: a.y + a.h * 0.62 - alto / 2, w: Math.min(400, ancho + 32) }),
  });
  // el compañero pequeño, encima de la esquina de arriba a la izquierda del tablero, con su bocadillo a la derecha
  const ANIMADOR_VERTICAL = {
    sitio: (tablero, lado) => ({ x: tablero.x + lado * 0.55, y: tablero.y - lado * 0.42 }),
    globo: (s, ancho) => ({ x: s.x + 50, y: s.y - 24, w: Math.min(380, ancho + 36) }),
  };
  // el duelo por turnos de un nivel (js/comun/nim/nimnivel.js): su panel arriba (corazones, monedero, rival, título, turno y regla) y la
  // cortinilla (js/comun/dibujo/pintar-cortinilla.js), que también abre el duelo de la portada; la cinta y la tarjeta, trasladadas `dx`, `dy`
  // desde donde se dibujan; con `tarjeta.y` y `flota` a null, los suyos
  const dueloVertical = marcador => ({
    alto: 182, vidas: marcador.vidas, monedero: marcador.monedero, contadores: null,
    rival: { x: 400, y: 58, r: 36, nombreY: 106, ancho: 130 },
    estrellas: { x: 262, paso: 34, y: 86 },
    titulo: { x: 145, y: 134, tam: 34, ancho: 230 },
    turno: { x: 395, y: 136, tam: 36, ancho: 220 },
    regla: { x: 270, y: 163, tam: 30, ancho: 480, parte: false },
    cortina: { cinta: { dx: 0, dy: 0 }, yo: { x: 16, y: 172 }, otro: { x: 292, y: 172 }, escala: 1, vs: { x: 270, y: 317 }, tarjeta: { dx: 0, y: null }, flota: null },
  });
  // la lupa de los tableros de burbujas pequeñas (tarea 1085): encima de la esquina derecha del tablero; si la pantalla es baja y taparía la
  // cabecera, debajo, junto a las ayudas
  function lupaVertical(tablero, marcador) {
    const r = 32, x = tablero.x + tablero.lado - 12, encima = tablero.y - 46;
    return { x, r, y: encima - r > marcador.y + marcador.alto ? encima : tablero.y + tablero.lado + 62 };
  }
  function vertical(W, H, n) {
    const L = lado(n), cx = W / 2;
    // los de 7x7 o más suben 24 para no pegarse a los botones de abajo (tarea 571)
    const tablero = { x: (W - L) / 2, y: Math.round(H / 2 - L / 2 - 40 - (n >= 7 ? 24 : 0)), lado: L };
    const marcador = marcadorVertical(cx, W);
    return {
      cx, ancho: W,
      lienzo: { w: W, h: H },
      tablero,
      marcador,
      duelo: dueloVertical(marcador),
      equipo: equipoVertical(cx, W),
      ayudas: { y: tablero.y + tablero.lado },   // el borde de abajo del tablero
      lupa: lupaVertical(tablero, marcador),
      asoma: asomaVertical(W),
      animador: ANIMADOR_VERTICAL,
    };
  }

  // los avisos que flotan en el nivel y en el camino: su centro y las alturas con nombre; `cura`, de dónde salen las chispas de un corazón.
  // `sobre`: justo encima del tablero más alto (medio bocadillo y el marco), para no tapar burbujas (tarea 1085)
  const MEDIO_AVISO = 62;
  const avisosVertical = (W, H) => ({
    x: W / 2, ancho: W, alto: H,
    y: { sobre: vertical(W, H, 7).tablero.y - MEDIO_AVISO, corazones: 205, medio: 240, abajo: 275, bajo: 300, monedas: 330 },
    cura: { desde: 60, hasta: 200, y: 92 },
  });

  /* ---------- por forma ---------- */
  const camino = (W, H) => ppCaminoVertical(W, H);
  const VERTICAL = Object.freeze({ lienzo: lienzoVertical, sitios: vertical, avisos: avisosVertical, camino, portada: (W, H) => ppPortadaVertical(W, H), fondo: () => null });   // fondo: ocupa el lienzo entero
  const APAISADA = Object.freeze({
    lienzo: o => PP_APAISADA_REGLAS.lienzo(o),
    sitios: (W, H) => PP_APAISADA_REGLAS.sitios(W, H),
    avisos: (W, H) => PP_APAISADA_REGLAS.avisos(W, H),
    fondo: (...medidas) => PP_APAISADA_REGLAS.fondo(...medidas),
    portada: (W, H) => ppPortadaApaisada(W, H),   // disposicion-portada-reglas.js
    camino: (W, H) => ppCaminoApaisado(W, H),   // disposicion-camino-apaisado-reglas.js; su noche y sus brasas valen también para un nivel
  });
  const FORMAS = Object.freeze(Object.assign(Object.create(null), { vertical: VERTICAL, apaisada: APAISADA }));   // sin prototipo: 'toString' no es una forma
  function deForma(forma) {
    if (FORMAS[forma]) return FORMAS[forma];
    const e = new Error('PP_DISPOSICION: forma desconocida: ' + forma);
    e.name = 'PP_FORMA_DESCONOCIDA';
    throw e;
  }
  const lienzo = ({ forma, estrecho, bw, bh }) => Object.freeze(deForma(forma).lienzo({ estrecho, bw, bh }));
  const sitios = ({ forma, W, H, n }) => congela(deForma(forma).sitios(W, H, n));

  // los sitios de la vista de ahora ({ forma, W, H }), guardados por `n` mientras la vista no cambie: se piden en cada fotograma
  let guardados = { forma: '', W: 0, H: 0, porN: [] };
  function de(vista, n) {
    const { forma = 'vertical', W = ANCHO, H = ALTO } = vista;
    if (guardados.forma !== forma || guardados.W !== W || guardados.H !== H) guardados = { forma, W, H, porN: [] };
    return guardados.porN[n] || (guardados.porN[n] = sitios({ forma, W, H, n }));
  }
  // lo que no depende del tablero (los avisos y el camino), guardado mientras la vista no cambie
  function porVista(cual) {
    let visto = { forma: '', W: 0, H: 0, v: null };
    return vista => {
      const { forma = 'vertical', W = ANCHO, H = ALTO } = vista;
      if (visto.forma !== forma || visto.W !== W || visto.H !== H) visto = { forma, W, H, v: congela(deForma(forma)[cual](W, H)) };
      return visto.v;
    };
  }
  // dónde va nítido un fondo de `iw` x `ih` que no llena el lienzo (y sus lados pintados, si ya está su dibujo `ancho`), o null si lo llena
  const fondo = ({ forma = 'vertical', W = ANCHO, H = ALTO }, iw, ih, ancho = null) => deForma(forma).fondo(W, H, iw, ih, ancho);
  return { lado, forma, lienzo, sitios, de, fondo, avisos: porVista('avisos'), camino: porVista('camino'), portada: porVista('portada') };
})());
