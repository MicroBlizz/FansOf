// Fans of Pop · LA DISPOSICIÓN APAISADA DEL NIVEL (dominio puro, tarea 939): PC y tableta tumbada. El lienzo mide 960 x 540 o algo más
// (más ancho o más alto según la pantalla) y el nivel se reparte en columnas: a la izquierda los corazones, el título, los toques y la
// pausa; en medio el tablero; a la derecha las ayudas y, en el borde, «Tu equipo». Se pide por PP_DISPOSICION (disposicion-reglas.js).
'use strict';
const PP_APAISADA_REGLAS = Object.freeze((() => {
  const ANCHO = 960, ANCHO_MAX = 1170, ALTO = 540, ALTO_MAX = 768;
  const LADO = 440, PANEL = 196, PANEL_ALTO = 420, EQUIPO = 94, BANDEJA = 34, PIE = 46;   // BANDEJA: lo que asoma alrededor del tablero; PIE: lo que sube el panel para dejar sitio a Lola
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));

  // con 16/9 o más manda el alto (540) y crece el ancho; si la pantalla es más cuadrada, manda el ancho (960) y crece el alto
  function lienzo({ bw, bh }) {
    const r = bw / Math.max(1, bh);
    return r >= 16 / 9 ? { W: entre(Math.round(ALTO * r), ANCHO, ANCHO_MAX), H: ALTO } : { W: ANCHO, H: entre(Math.round(ANCHO / r), ALTO, ALTO_MAX) };
  }

  // las columnas: con más ancho, lo de los lados se separa del borde un tercio de lo que sobra y todo sigue centrado
  function columnas(W, H) {
    const margen = Math.round(10 + (W - ANCHO) / 3), cx = W / 2 + 4;
    const tablero = { x: cx - LADO / 2, y: Math.round((H - LADO) / 2), lado: LADO };
    const panel = { x: margen, y: Math.max(12, Math.round((H - PANEL_ALTO) / 2) - PIE), w: PANEL, h: PANEL_ALTO, cx: margen + PANEL / 2 };
    const equipoX = W - margen - EQUIPO;
    const ayudas = { x: Math.round((tablero.x + LADO + BANDEJA + equipoX) / 2), y: H / 2 };
    return { cx, margen, tablero, panel, equipoX, ayudas };
  }

  // el panel de la izquierda: la barra de recursos en dos filas, el título con sus estrellas, el aviso y los toques
  const marcador = ({ x, y, w, h, cx }) => ({
    x, y, w, alto: h,
    barra: { x: cx, y: y + 38, y2: y + 120, maximo: w - 12 },
    titulo: { x: cx, y: y + 178, ancho: w - 20 },
    estrellas: { x: cx - 30, paso: 30, y: y + 210 },
    aviso: { x: cx, y: y + 236, ancho: w - 14 },
    toques: { x: cx, dy: y + 228, centro: true },
    contadores: { corazones: { x: cx, y: y + 38 }, monedas: { x: x + 52, y: y + 120 }, toques: { x: cx, y: y + 285 } },
  });

  // el panel de un duelo por turnos, en el mismo sitio que el del nivel; la regla va partida en las líneas que pida hasta la pausa
  const panelDuelo = ({ x, y, cx }) => ({
    alto: PANEL_ALTO, vidas: { x: cx - 70, paso: 35, y: y + 28 }, monedero: { x: x + 30, y: y + 62 },
    contadores: { corazones: { x: cx, y: y + 28 }, monedas: { x: x + 42, y: y + 62 } },
    rival: { x: cx, y: y + 110, r: 30, nombreY: y + 149, ancho: PANEL - 26 },
    estrellas: { x: cx - 30, paso: 30, y: y + 166 },
    titulo: { x: cx, y: y + 179, tam: 30, ancho: PANEL - 16 },
    turno: { x: cx, y: y + 209, tam: 34, ancho: PANEL - 16 },
    regla: { x: cx, y: y + 236, tam: 22, ancho: PANEL - 18, alto: 100, parte: true },
  });

  // la cortinilla de un duelo: la cinta arriba, los dos jugadores a la izquierda (encima de la pausa) y «Así se gana» a la derecha, con
  // ¡A JUGAR! debajo de ella
  function cortina(W, H) {
    const x = (W - ANCHO) / 2, y = (H - ALTO) / 2;
    const centro = x + 698;   // el de «Así se gana» y ¡A JUGAR!
    return {
      cinta: { dx: W / 2 - 270, dy: y + 8 - 92 },   // desde donde se dibuja de pie (centrada en 270, a 92 de alto)
      yo: { x: x + 28, y: y + 104 }, otro: { x: x + 248, y: y + 104 }, escala: 0.8, vs: { x: x + 231, y: y + 220 },
      tarjeta: { dx: centro - 270, y: y + 91 },
      flota: [{ x: x + 36, y: y + 52 }, { x: x + 924, y: y + 48 }, { x: x + 452, y: y + 420 }],
      boton: { x: centro, y: y + 446 },
    };
  }

  // «Tu equipo» en columna: hasta 6 huecos, que se juntan y encogen para caber de alto
  function equipo(x, H) {
    const paso = nh => Math.min(96, Math.floor((H - 24) / nh));
    const escala = nh => Math.min(0.75, (paso(nh) - 24) / 88);
    const arriba = (nh, y0) => y0 - (paso(nh) * nh) / 2;
    return {
      x, w: EQUIPO, tituloX: null,
      y: () => H / 2,
      escala,
      caja: (y0, conAyudas, nh) => ({ x, y: arriba(nh, y0) - 6, w: EQUIPO, h: paso(nh) * nh + 12 }),
      hueco: (k, nh, y0) => [x + EQUIPO / 2, arriba(nh, y0) + k * paso(nh) + 44 * escala(nh) + 4],
      pie: nh => ({ barra: Math.round(44 * escala(nh)) - 12, nombre: Math.round(44 * escala(nh)) + 10, tam: 17, cabe: EQUIPO - 8 }),
      globo: top => Math.round((100 * top) / H),   // en qué parte de su alto se apoya el bocadillo de un hueco (así nunca se sale)
    };
  }

  // el compañero que se asoma, más pequeño y en la esquina; lo que dice sale sobre él, dentro del panel, sin llegar al tablero
  function asoma(panel) {
    const bajo = panel.y + 330;   // por encima de la pausa
    const globo = (a, ancho, alto, aire) => ({ x: panel.x - 2, y: Math.min(a.y + 20, bajo) - alto, w: Math.min(panel.w + 18, ancho + aire) });
    return { alto: 150, linea: 150, nube: (a, ancho, alto) => globo(a, ancho, alto, 76), caja: (a, ancho, alto) => globo(a, ancho, alto, 32) };
  }
  const animador = (panel, H) => ({
    sitio: () => ({ x: panel.x + 36, y: H - 34 }),
    globo: (s, ancho) => ({ x: panel.x - 2, y: panel.y + 282, w: Math.min(panel.w + 18, ancho + 36), maximo: panel.w - 18 }),
  });

  function sitios(W, H) {
    const C = columnas(W, H), { panel } = C, velo = cortina(W, H);
    // en un duelo, las ayudas y ¡LISTO! van algo más a la derecha: a su izquierda está la barra de estrellas, pegada al tablero
    const ayudasDuelo = Math.round((C.tablero.x + LADO + BANDEJA + 14 + C.equipoX) / 2);
    return {
      cx: C.cx, ancho: W,
      lienzo: { w: W, h: H },
      tablero: C.tablero,
      marcador: marcador(panel),
      duelo: { ...panelDuelo(panel), cortina: velo },
      equipo: equipo(C.equipoX, H),
      ayudas: C.ayudas,
      lupa: { x: C.ayudas.x, y: C.tablero.y + 34, r: 32 },   // en la columna de las ayudas, arriba
      asoma: asoma(panel),
      animador: animador(panel, H),
      // dónde van los botones HTML (css/apaisado.css): las ayudas, la pausa, «Tu equipo» y el «Saltar» de las prácticas
      css: {
        '--pp-ay-x': C.ayudas.x + 'px', '--pp-ay-y': C.ayudas.y + 'px', '--pp-pa-x': panel.cx + 'px', '--pp-pa-y': panel.y + 372 + 'px',
        '--pp-eq-x': C.equipoX + 'px', '--pp-saltar-x': C.ayudas.x + 'px', '--pp-ay-duelo-x': ayudasDuelo + 'px',
        '--pp-cort-x': velo.boton.x + 'px', '--pp-cort-y': velo.boton.y + 'px',
        '--pp-lola-z': String(Math.min(H / 960, (C.tablero.x - BANDEJA - 14) / 400)),
      },
    };
  }

  // los avisos que flotan: en el centro del tablero; el del corazón, junto a los corazones. Los vuelos hacen arcos más bajos y no se salen
  function avisos(W, H) {
    const { cx, panel } = columnas(W, H);
    return {
      x: cx, ancho: W, alto: H,
      y: { corazones: panel.y + 96, sobre: H / 2 - 30, medio: H / 2 - 30, abajo: H / 2 + 5, bajo: H / 2 + 30, monedas: H / 2 + 60 },
      xDe: { corazones: panel.cx },
      cura: { desde: panel.x + 20, hasta: panel.x + panel.w - 20, y: panel.y + 38 },
      bocadillo: { x: panel.cx, bajo: H - 10, ancho: panel.w + 14, cabe: panel.w - 14, tam: 22 },   // lo que se dice en un duelo: bajo la pausa, sin tapar el tablero
      arco: 60, salto: 80,
      techo: 60,   // lo más arriba que empieza el letrero del combo, para que su palabra COMBO no se corte
    };
  }

  // el fondo de los mundos (iw x ih) es vertical: nítido, centrado y a todo el alto. Con su dibujo ancho (aw x ah), que lleva los lados
  // pintados, `lados` dice dónde va ese; si la pantalla es más ancha que él, los dos crecen a la vez hasta llenarla y siguen casando
  function fondo(W, H, iw, ih, ancho = null) {
    const crece = ancho ? Math.max(1, (W * ancho.height) / (H * ancho.width)) : 1, h = H * crece;
    const centrado = (w0, h0) => ({ x: (W - (h * w0) / h0) / 2, y: (H - h) / 2, w: (h * w0) / h0, h });
    return { ...centrado(iw, ih), lados: ancho ? centrado(ancho.width, ancho.height) : null };
  }

  return { lienzo, sitios, avisos, fondo };
})());
