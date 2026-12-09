// Fans of Pop · EL CAMINO CON VIDA del Mundo Píxel (adaptador; tareas 718 a 721, ideas del boceto que eligió Pepins el 08-12-2026), solo en
// los mundos 21 a 30: 718) las cositas que flotan por el fondo se tocan, revientan en cuadraditos y a veces sueltan 1 moneda (el mismo tope al
// día que las del tablero, SAVE.cositasMonedas); 719) cada camino esconde una moneda detrás de un adorno (SAVE.monedasEscondidas) y con las 10
// Lola da un premio; 720) el compañero de rescate asoma junto a su nivel 7 y dice una frase al tocarlo; 721) lucecitas que parpadean junto a los
// niveles ganados. Nada tapa los niveles; con «Ahorro de batería» no salen las cositas ni las lucecitas. Las reglas, en camino-vida-reglas.js.
// Lo llaman js/comun/camino/mapa.js (pinta y toca) y js/comun/dibujo/fondo.js (qué cosita se ve).
'use strict';
const PP_CAMINO_VIDA = (() => {
  const R = PP_CAMINO_VIDA_R, LADO = 66, DICE = 2.2, COLS = ['#ffffff', '#fff3a0', '#ffb3d9', '#9fdcff', '#a8f0c6'];
  const est = { m: null, t: 0, ocultas: {}, saltos: [], textos: [], bocadillo: null, frase: 0, moneda: null, comp: null, dichos: {}, libre: { arriba: 0, abajo: 0 } };
  // ¿está el camino de un mundo píxel en pantalla? (en modo fácil, difícil o pesadilla)
  const enCamino = () => PP_PANT.actual === 'mapa' && R.esPixel(PP_MAPA.m);
  // en el fondo (fondo.js): ¿se pinta la figura k? La reventada en el camino no, hasta que vuelve
  const seVe = (k, t) => !enCamino() || PP_TABLERO_VIDA_R.seVe(est.ocultas, k, t);
  // Lola explica cada cosa una vez (ppTutorial la apunta); aquí, como mucho una llamada por camino abierto y no una por fotograma
  function lola(k) { if (!est.dichos[k]) { est.dichos[k] = true; ppTutorial(k); } }
  function cuadraditos(x, y, n) { est.saltos.push({ x, y, n, t0: est.t }); }
  function flota(s, x, y, col) { est.textos.push({ s, x, y, col, t0: est.t }); }
  function dice(s, x, y) { est.bocadillo = { s, x, y, t0: est.t }; }
  // los botones de los lados de la pantalla (ayudas a la izquierda, raid y regalos a la derecha) tapan los bordes: lo de aquí va entre medias
  const DENTRO = x => Math.max(95, Math.min(445, x));
  // 719: dónde asoma la moneda escondida del mundo m (detrás del adorno de su hueco, por fuera), o null si ya la tienes o no hay
  function sitioMoneda(m, N, t) {
    const i = R.sitioMoneda(m, N), a = i >= 0 && PP_YOSHI.adorno(i);
    if (!a || R.encontrada(SAVE.monedasEscondidas, m)) return null;
    const [x, y] = ppNivelPos(i), ax = Math.max(60, Math.min(480, x > 270 ? x - a.aparte : x + a.aparte)), fuera = ax < 270 ? -1 : 1;
    const asoma = l => ax + l * a.lado * 0.55, cx = DENTRO(asoma(fuera)) === asoma(fuera) ? asoma(fuera) : DENTRO(asoma(-fuera));   // por fuera; si no cabe, por dentro
    return { x: cx, y: y - PP_PASO / 2 - a.lado * 0.2 - Math.abs(Math.sin(t * 1.5)) * 8, r: 36 };
  }
  // 720: dónde asoma el compañero de rescate del mundo m: al lado de su nivel, hacia el centro y un poco más abajo
  function sitioComp(m) {
    const M = PP_MUNDOS[m], id = (PP_RESCATES[m] || [])[0], l = M && M.amigos[0];
    if (!id || !l) return null;
    const [x, y] = ppNivelPos(l - 1);
    return { id, x: DENTRO(x + (x > 270 ? -105 : 105)), y: y + 40 };
  }
  // antes que los adornos (mapa.js): la moneda escondida, para que el adorno la tape un poco
  // `adornos`: si el camino pinta sus adornos (con el suelo de Yoshi ya cargado); sin ellos la moneda no tiene detrás de qué esconderse
  function detras(c, m, dif, N, t, adornos) {
    est.t = t;
    if (est.m !== m) Object.assign(est, { m, ocultas: {}, saltos: [], textos: [], bocadillo: null, dichos: {} });
    if (R.esPixel(m)) lola('caminoPixel');   // lo primero que cuenta Lola en un camino píxel
    est.moneda = R.esPixel(m) && !dif && adornos ? sitioMoneda(m, N, t) : null;
    const mo = est.moneda;
    if (!mo || mo.y < -40 || mo.y > PP_V.H + 40) return;
    PP_TUNEL_DIBUJO.moneda(c, mo.x, mo.y, 26, t); lola('caminoMoneda');
    if (Math.floor(t * 2) % 2) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(mo.x + 14), Math.round(mo.y - 26), 8, 8); }   // un destello que llama la atención
  }
  function pintaComp(c, s, rescatado, t) {
    const alto = rescatado ? Math.abs(Math.sin(t * 2.4)) * 10 : 0;
    c.save(); c.imageSmoothingEnabled = false;
    if (!ppDibujaEn(c, 'sl-' + s.id, s.x, s.y - alto, LADO)) ppSlimeRepuesto(c, s.id, s.x, s.y - alto, LADO * 0.4, t, 1);
    if (!rescatado) {   // aún atrapado: dentro de una pompa, como en su nivel
      c.beginPath(); c.arc(s.x, s.y, LADO * 0.62, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill();
      c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke();
    }
    c.restore();
  }
  // 721: las lucecitas junto a los niveles ganados (solo adorno)
  function pintaLuces(c, va, t) {
    if (!PP_AHORRO.flotantes()) return;
    c.save(); c.fillStyle = '#ffffff';
    for (let i = 0; i < va; i++) {
      const [x, y] = ppNivelPos(i); if (y < -60 || y > PP_V.H + 60) continue;
      for (const l of R.luces(i, t)) c.fillRect(Math.round(DENTRO(x + l.dx) - l.lado / 2), Math.round(y + l.dy - l.lado / 2), l.lado, l.lado);
    }
    c.restore();
  }
  function pintaSaltos(c, t) {
    est.saltos = est.saltos.filter(s => t - s.t0 < R.VIDA);
    c.save();
    for (const s of est.saltos) for (let j = 0; j < s.n; j++) {
      const p = R.cuadradito(j, s.n, t - s.t0); if (!p) continue;
      c.globalAlpha = p.alfa; c.fillStyle = COLS[j % COLS.length]; c.fillRect(Math.round(s.x + p.dx) - 4, Math.round(s.y + p.dy) - 4, 8, 8);
    }
    c.restore();
  }
  function pintaTextos(c, t) {
    est.textos = est.textos.filter(x => t - x.t0 < 1);
    for (const x of est.textos) { c.save(); c.globalAlpha = 1 - (t - x.t0); ppTexto(c, x.s, x.x, x.y - (t - x.t0) * 50, 26, x.col); c.restore(); }
  }
  function pintaBocadillo(c, t) {
    const b = est.bocadillo; if (!b) return;
    if (t - b.t0 > DICE) { est.bocadillo = null; return; }
    c.save(); c.font = `700 ${Math.round(22 * PP_LETRA)}px ${PP_FUENTE}`;
    const w = c.measureText(b.s).width + 28, x = Math.max(70, Math.min(470 - w, b.x - w / 2)), y = b.y - 70;
    c.fillStyle = '#fffaf2'; c.strokeStyle = '#c43a84'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(x, y, w, 44, 14); c.fill(); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5a2a4a'; c.fillText(b.s, x + w / 2, y + 23);
    c.restore();
  }
  // después de los niveles (mapa.js): el compañero, las lucecitas y los cuadraditos; la primera vez, Lola lo explica
  function encima(c, m, dif, va, t) {
    est.t = t;
    if (!R.esPixel(m)) { est.comp = null; return; }
    pintaLuces(c, va, t);
    est.comp = dif ? null : sitioComp(m);
    if (est.comp && est.comp.y > -60 && est.comp.y < PP_V.H + 60) { pintaComp(c, est.comp, !!ppCole().tiene[est.comp.id], t); lola('caminoComp'); }
    pintaSaltos(c, t);
  }
  // al final del camino (mapa.js), encima de las barras: el bocadillo y los «+monedas». `libre`: { arriba, abajo }, la franja sin barras (solo ahí valen los toques)
  function arriba(c, t, libre) {
    est.libre = libre;
    if (!R.esPixel(est.m)) return;
    pintaTextos(c, t);
    pintaBocadillo(c, t);
  }
  // 719: coges la moneda escondida: monedas, la cuenta de 10 y, con la última, el premio de Lola
  function cogeMoneda(m, s) {
    const r = R.coge(SAVE.monedasEscondidas, m);
    if (!r.nueva) return;
    SAVE.monedasEscondidas = r.est; SAVE.monedas += R.PAGA.moneda;
    cuadraditos(s.x, s.y, 10); flota(tr('+{m} monedas', { m: R.PAGA.moneda }), s.x, s.y - 30, '#e09a00');
    dice(tr('¡Moneda escondida {n} de 10!', { n: r.n }), s.x, s.y);
    play('ppPremio');
    if (r.premio) { SAVE.monedas += R.PAGA.premio; flota(tr('+{m} monedas', { m: R.PAGA.premio }), 270, PP_V.H * 0.45, '#e09a00'); ppTutorial('monedasPixel'); }
    ppGuarda();
  }
  // 718: una cosita del fondo revienta: cuadraditos, pop y, a veces, una moneda (tope al día compartido con el tablero)
  function tocaCosita(x, y) {
    if (!PP_AHORRO.flotantes()) return false;
    const k = PP_TABLERO_VIDA.cositaEn(x, y, est.t, est.ocultas);   // lo mismo que en el tablero (js/comun/dibujo/tablero-vida.js)
    if (k < 0) return false;
    est.ocultas = PP_TABLERO_VIDA_R.revienta(est.ocultas, k, est.t);
    cuadraditos(x, y, 12); play('ppPop', k);
    if (PP_TABLERO_VIDA.cositaPaga()) flota(tr('+1 moneda'), x, y - 30, '#e09a00');
    return true;
  }
  // un toque en el camino que no era de un botón ni de un nivel (desde mapa.js): true si era para algo de aquí
  function toca(x, y) {
    if (!enCamino() || y < est.libre.arriba || y > est.libre.abajo) return false;   // bajo el título o las barras no se ve nada: nada que tocar
    const mo = est.moneda, co = est.comp;
    if (mo && Math.hypot(mo.x - x, mo.y - y) < mo.r) { cogeMoneda(PP_MAPA.m, mo); return true; }
    if (co && Math.hypot(co.x - x, co.y - y) < LADO * 0.6) {
      dice(tr(R.frase(!!ppCole().tiene[co.id], est.frase++)), co.x, co.y); play('ppPista'); return true;
    }
    return tocaCosita(x, y);
  }
  return Object.freeze({ seVe, detras, encima, arriba, toca });
})();
