// Fans of Pop · Lo que pasa al REVENTAR con un pop de la biblioteca puesto (tarea 708, ADR 422): su sonido y el color de sus chispas,
// todo por código. Cada tema (pops-caras-temas.js) tiene su timbre (crema, «chof» de agua, crujido de hielo, «biu» de nave…) y cada pop
// lo afina a su altura, así dos pops del mismo tema no suenan igual. Solo ondas seno y triángulo, como el resto de sonidos de Pop.
// Lo llaman SFX.ppPopTablero (js/comun/dibujo/sonidos.js) y ppFxVida (js/comun/dibujo/efectos.js); sin pop puesto, todo sigue como siempre.
'use strict';
const PP_POPS_REVENTAR = (() => {
  // los colores de las chispas por tema: pastel y alegres, sin gris ni lila
  const COLORES = Object.freeze({
    dulce: ['#ffffff', '#ffb3d9', '#ff7fa8', '#fff0c2'], agua: ['#9fdcff', '#5fd4e0', '#ffffff', '#ffe39a'],
    frio: ['#ffffff', '#bfe9ff', '#8fd3ff'], espacio: ['#ffd86b', '#7ff0e6', '#ffb3d9', '#ffffff'],
    campo: ['#ffb3d1', '#a8f0c6', '#fff3a0', '#ffffff'], calor: ['#ff9a3c', '#ffd23f', '#ff5b5b', '#fff3a0'],
    brillo: ['#7ff0e6', '#ffffff', '#ffb3d9'], sabio: ['#ffd23f', '#fff0c2', '#9fdcff'],
    pixel: ['#ffe066', '#5fe0ff', '#8be08b', '#ff7fb0'], fiesta: ['#ff5b6b', '#ffd23f', '#ffffff', '#9fdcff'],
    navidad: ['#ff3b5c', '#3ec86a', '#ffffff', '#ffd23f'],
  });
  const ORO = '#ffd23f';

  // la altura propia de cada pop: entre 0,85 y 1,2 veces la del tema, fija por su nombre
  function afinado(id) {
    let h = 7;
    for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return 0.85 + (h % 36) / 100;
  }

  // un tono que se desliza de f0 a f1 en `dur` segundos, `cuando` después de ahora
  function tono(tipo, f0, f1, dur, cuando, vol) {
    const t = AC.currentTime + 0.005 + cuando, o = AC.createOscillator(), g = AC.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  // un soplo de ruido filtrado (agua, chisporroteo, página)
  function soplo(frec, dur, vol, cuando = 0) {
    if (!noiseBuf) return;
    const t = AC.currentTime + 0.005 + cuando, s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; fl.type = 'bandpass'; fl.frequency.value = frec; fl.Q.value = 1.5;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }

  // los timbres por tema: f es la frecuencia de la nota (ya afinada)
  const TIMBRES = Object.freeze({
    dulce: f => { tono('sine', f * 0.7, f * 0.45, 0.16, 0, 0.3); tono('sine', f * 1.4, f * 1.1, 0.05, 0.02, 0.06); },
    agua: f => { tono('sine', f * 1.4, f * 0.45, 0.12, 0, 0.28); tono('triangle', f * 2.2, f * 1.1, 0.05, 0.04, 0.08); soplo(2400, 0.05, 0.05, 0.02); },
    frio: f => { [0, 0.025, 0.05].forEach((d, k) => tono('triangle', f * (2.4 + k * 0.3), f * (2.2 + k * 0.3), 0.035, d, 0.07)); tono('sine', f * 0.9, f * 1.3, 0.06, 0, 0.15); },
    espacio: f => { tono('sine', f * 2.4, f * 0.6, 0.16, 0, 0.22); tono('triangle', f * 3, f * 1.2, 0.1, 0.02, 0.05); },
    campo: f => { tono('triangle', f * 1.6, f * 2.4, 0.05, 0, 0.16); tono('triangle', f * 2.4, f * 1.8, 0.06, 0.05, 0.12); },
    calor: f => { tono('sine', f * 0.6, f * 1.5, 0.08, 0, 0.28); soplo(5200, 0.09, 0.06, 0.01); },
    brillo: f => [1, 2.76, 5.4].forEach((m, k) => tono('sine', f * 1.5 * m, f * 1.5 * m * 0.995, 0.4 - k * 0.1, 0, 0.11 / (k + 1))),
    sabio: f => { soplo(1800, 0.07, 0.07); tono('sine', f * 0.8, f * 1.2, 0.09, 0.02, 0.22); },
    pixel: f => [1, 1.5, 2].forEach((m, k) => tono('triangle', f * m, f * m, 0.03, k * 0.03, 0.14)),
    fiesta: f => { tono('triangle', f * 0.9, f * 2.1, 0.1, 0, 0.18); tono('sine', f * 0.6, f * 1.6, 0.08, 0.03, 0.2); },
    // navideño (Pepins, 23-12-2026, «campanita suave»; antes cascabeles agudos que sonaban a grillo): un pop blandito y una campanita que canta la nota
    navidad: (f, d = 0) => { tono('sine', f * 0.7, f * 0.45, 0.1, d, 0.2); tono('sine', f, f, 0.45, d, 0.22); tono('sine', f * 2, f * 2, 0.25, d, 0.05); },
  });
  const temaDe = id => PP_POPS_CARAS.TEMA_DE[id];

  // el nombre de cada sonido, para elegirlo en la pestaña Pops (tarea 863)
  const NOMBRES = Object.freeze({ dulce: 'Dulce', agua: 'Burbuja', frio: 'Cristal', espacio: 'Espacial', campo: 'Pradera', calor: 'Volcán',
    brillo: 'Campanita', sabio: 'Libro', pixel: 'Píxel', fiesta: 'Fiesta', navidad: 'Cascabel' });

  // el sonido del nivel que se juega, si su estilo trae uno propio (el Mundo de Nieve, `sonido` en js/comun/mundos/estilo-mundo.js); manda sobre el del pop
  function temaDelNivel() {
    const jugando = typeof PP_PANT !== 'undefined' && PP_PANT.actual === 'sala' && PP_P && PP_P.T;
    const tema = jugando ? ppEstiloDeTablero(PP_P.T).sonido : null;
    return TIMBRES[tema] ? tema : null;
  }
  // el tema que suena: el del pop prestado de la portada (tarea 850: suena como él), si no el sonido elegido (863), si no el del pop puesto
  function temaAhora(id) {
    const elegido = PP_POPS_JUEGO.sonido();
    if (PP_POPS_JUEGO.prestadoAhora() || !TIMBRES[elegido]) return id && temaDe(id);
    return elegido;
  }
  // en el Mundo de Nieve cada toque canta el trocito siguiente del villancico de su nivel (Pepins, 23-12-2026: de una en una no se reconocía) (Pepins, 16-12-2026: «según vas pulsando suene la melodía»;
  // «lo repartimos por los niveles del evento»). Seis, todos de dominio público y en versión nuestra (solo la melodía, por código): «Jingle Bells»
  // (Pierpont, 1857), «Shchedryk» (Leontóvich, 1916: la de «Carol of the Bells», sin el arreglo de 1936), «Deck the Halls» (galés, popular),
  // «We Wish You a Merry Christmas» (inglés, popular), «Noche de paz» (Gruber, 1818) y «Joy to the World» (Mason, 1839). Nivel 1 el primero,
  // nivel 7 otra vez el primero. Las notas, en veces el do de base (520 Hz); _ las de la octava de abajo, 2 las de arriba
  const [SOL_, LA_, SIB_, SI_, DO, RE, MIB, MI, FA, SOL, LA, SI, DO2, RE2, MI2, FA2] =
    [3 / 4, 5 / 6, 9 / 10, 15 / 16, 1, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2, 9 / 4, 5 / 2, 8 / 3];
  const VILLANCICOS = Object.freeze([
    [MI, MI, MI, MI, MI, MI, MI, SOL, DO, RE, MI, FA, FA, FA, FA, FA, MI, MI, MI, MI, MI, RE, RE, MI, RE, SOL,
      MI, MI, MI, MI, MI, MI, MI, SOL, DO, RE, MI, FA, FA, FA, FA, FA, MI, MI, MI, SOL, SOL, FA, RE, DO],
    [...[1, 2, 3, 4].flatMap(() => [SIB_, LA_, SIB_, SOL_]), ...[1, 2].flatMap(() => [RE, DO, RE, SIB_]), FA, MIB, RE, DO, SIB_, LA_, SIB_, SOL_],
    [...[1, 2].flatMap(() => [SOL, FA, MI, RE, DO, RE, MI, DO, RE, MI, FA, RE, MI, RE, DO, SI_, DO]),
      RE, MI, FA, RE, MI, FA, SOL, RE, MI, FA, SOL, LA, SI, DO2, SI, LA, SOL, SOL, FA, MI, RE, DO, RE, MI, DO, LA, LA, LA, LA, SOL, FA, MI, RE, DO],
    [SOL_, DO, DO, RE, DO, SI_, LA_, LA_, LA_, RE, RE, MI, RE, DO, SI_, SOL_, SOL_, MI, MI, FA, MI, RE, DO, LA_, SOL_, SOL_, LA_, RE, SI_, DO],
    [SOL, LA, SOL, MI, SOL, LA, SOL, MI, RE2, RE2, SI, DO2, DO2, SOL, LA, LA, DO2, SI, LA, SOL, LA, SOL, MI, LA, LA, DO2, SI, LA, SOL, LA, SOL, MI,
      RE2, RE2, FA2, RE2, SI, DO2, MI2, DO2, SOL, MI, SOL, FA, RE, DO],
    [DO2, SI, LA, SOL, FA, MI, RE, DO, SOL, LA, LA, SI, SI, DO2, DO2, DO2, SI, LA, SOL, SOL, FA, MI, DO2, DO2, SI, LA, SOL, SOL, FA, MI],
  ].map(Object.freeze));
  // cuántas notas canta cada toque (Jingle Bells va de tres en tres; las demás, de cuatro), su separación, y el rato en que los demás pops
  // del mismo toque callan (efectos.js suelta uno cada 20 ms)
  const TROZO = Object.freeze([3, 4, 4, 4, 4, 4]), SEPARA = 0.15, MISMO_TOQUE = 0.3;
  let paso = 0, sonando = null, libre = 0;
  // la nota siguiente del villancico del nivel l (al cambiar de nivel, desde el principio)
  function siguienteNota(l) {
    const v = VILLANCICOS[((l || 1) - 1) % VILLANCICOS.length];
    if (sonando !== v) { sonando = v; paso = 0; }
    return v[paso++ % v.length];
  }
  function cantaTrozo(timbre, l) {
    const n = TROZO[((l || 1) - 1) % TROZO.length];
    for (let k = 0; k < n; k++) timbre(520 * siguienteNota(l), k * SEPARA);
    libre = AC.currentTime + MISMO_TOQUE;
  }
  // suena con la nota `nota` (multiplicador de la escala) el tema de ahora; false si no hay ninguno. Se afina con el pop que lleves (o,
  // sin pop, con el nombre del tema); en un nivel con sonido propio, su melodía
  function suena(nota) {
    const delNivel = temaDelNivel();
    if (delNivel) {
      if (AC && !sonidoApagado() && AC.currentTime >= libre) cantaTrozo(TIMBRES[delNivel], PP_P.T.d.l);
      return true;
    }
    const id = PP_POPS_JUEGO.delMomento(), tema = temaAhora(id), timbre = tema && TIMBRES[tema];
    if (!timbre) return false;
    if (AC && !sonidoApagado()) timbre(520 * nota * afinado(id || tema));
    return true;
  }
  // que se oiga un sonido al elegirlo
  function prueba(tema) {
    const alto = afinado(PP_POPS_JUEGO.delMomento() || tema);   // a la misma altura que sonará en el tablero
    if (AC && !sonidoApagado() && TIMBRES[tema]) [1, 1.25, 1.5].forEach((n, k) => setTimeout(() => TIMBRES[tema](520 * n * alto), k * 110));
  }

  // los colores de las chispas del pop puesto (null: los de siempre); el brillante lleva además chispas de oro
  function colores() {
    const id = PP_POPS_JUEGO.delMomento(), base = id && COLORES[temaDe(id)];
    if (!base) return null;
    return PP_POPS_JUEGO.brillante(id) ? [...base, ORO] : base;
  }

  return Object.freeze({ COLORES, TIMBRES, NOMBRES, VILLANCICOS, afinado, suena, prueba, colores });
})();
