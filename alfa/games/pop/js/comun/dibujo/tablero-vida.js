// Fans of Pop · MÁS COSAS QUE TOCAR alrededor del tablero (adaptador; tarea 724, ideas 1 a 3 que eligió Pepins el 09-12-2026, y en todos
// los mundos desde ese mismo día): 1) las cositas que flotan por el fondo se tocan, hacen pop (en cuadraditos en los mundos píxel) y a veces
// sueltan 1 moneda (tope al día); 2) en los mundos píxel, las bocas de la tubería del túnel brillan cuando un pop pasa por él y tiemblan al
// tocarlas; 3) el compañero de rescate del mundo, si
// ya lo tienes, se asoma encima del tablero (arriba a la izquierda), salta con los combos y, al tocarlo o tras un rato sin tocar, dice en un
// bocadillo como el de Lola una pista corta con la manita sobre la burbuja que toca (tarea 764). Nada tapa las burbujas ni gasta toques, y con
// «Ahorro de batería» no sale. Las reglas, en js/comun/dibujo/tablero-vida-reglas.js. Lo llaman js/principal.js (el toque),
// tunel-dibujo.js (la tubería), fondo.js (qué cosita se ve) y pintar.js (el compañero; la primera vez, empieza el tablero).
'use strict';
const PP_TABLERO_VIDA = (() => {
  const R = PP_TABLERO_VIDA_R, LUZ = 0.6, TIEMBLA = 0.35, SALTO = 0.6, LADO = 76;
  const est = { T: null, ocultas: {}, bocas: [], comp: null, combo: 0, salto: -Infinity, frase: 0, alegria: 0, bocadillo: null, firma: '', cambio: 0, avisado: false, veces: 0, manitas: 0 };
  const ahora = () => PP_FONDO_AGUA.ultimoT() || 0;
  // ¿hay vida en el tablero T? En un nivel del camino (no en la portada ni en los duelos) y sin «Ahorro de batería»
  const enNivel = T => !!T && !!T.d && !T.nim && PP_AHORRO.flotantes();
  const activo = T => enNivel(T) && T === est.T && PP_PANT.actual === 'sala' && !!PP_P && PP_P.T === T;
  // la primera vez que se pinta un tablero nuevo (pinta): todo de cero, el compañero del mundo si ya es tuyo y Lola lo explica (una vez cada cosa)
  function empieza(T) {
    Object.assign(est, { T, ocultas: {}, bocas: [], comp: null, combo: 0, salto: -Infinity, bocadillo: null, firma: '', cambio: ahora(), avisado: false, veces: 0, manitas: 0 });
    if (!enNivel(T)) return;
    const id = (PP_RESCATES[T.d.mundo] || [])[0] || (T.d.mundo === 0 ? PP_LLEGADA.IDS[0] : null);   // en el Jardín, el primero que llega
    if (id && ppCole().tiene[id]) est.comp = id;
    PP_ASOMA.empieza(est.comp);   // el que se asoma grande, si ya están sus dibujos de Yoshi (js/comun/dibujo/companero-asoma.js, tarea 764)
    ppTutorial('cositas');
    if (PP_FX.pixel) ppTutorial('pixelTubo');
    if (est.comp) ppTutorial('companeroAnima');
  }
  // chispas de colores que saltan desde (x, y) (las pinta ppPintaEfectos: en un mundo píxel, cuadraditos)
  function cuadraditos(x, y, n) {
    const cols = ['#ff5ca8', '#ffd04d', '#4fd1ff', '#7dff9a', '#ffffff'];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, v = 120 + (k % 3) * 50;
      PP_FX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: 4 + (k % 2) * 2, t: 0, vida: 0.6, col: cols[k % cols.length] });
    }
  }
  // dónde se asoma el compañero: encima de la esquina de arriba a la izquierda del tablero (mira a la derecha, hacia las burbujas)
  const compSitio = T => ppSitios(T.n).animador.sitio(ppGeomBase(T.n), LADO);
  // el bocadillo (como el de Lola): `txt` ya dicho en el idioma de la partida, y `pista`, la burbuja a la que apunta la manita (-1: ninguna)
  function habla(txt, pista) { est.bocadillo = { txt, pista, t0: ahora() }; est.salto = ahora(); play('ppPista'); }
  // al tocarlo: la pista de lo que falta (una por nivel y nunca en Difícil ni Pesadilla, Pepins 15-12); si no toca, una frase de ánimo
  function dice(T) {
    if (PP_ASOMA.listo()) { PP_ASOMA.habla(consejo(T), ahora()); est.veces++; return; }   // el grande: un consejo, sin manita
    const i = R.manita(T.d.dif, est.manitas) ? R.pista(T.sol) : -1;
    if (i >= 0) { habla(tr(R.PISTA), i); est.manitas++; } else habla(tr(R.frase(est.frase++)), -1);
  }
  // lo que dice el que se asoma (tarea 764): por turnos, la pista de este mundo (un compañero escondido aquí que te falta, o el rescate del
  // siguiente), una frase graciosa, un consejo del juego y una cifra tuya (js/comun/dibujo/companero-dice-reglas.js)
  function consejo(T) {
    const m = T.d.mundo, cole = ppCole(), tiene = cole.tiene, pistas = [];
    for (const [id, p] of Object.entries(PP_ESC.DONDE)) if (p.mundo === m && !tiene[id]) pistas.push(p.momento === 'noche' ? R.ESCONDIDO_NOCHE : R.ESCONDIDO);
    const sig = (PP_RESCATES[m + 1] || [])[0];
    if (sig && sig !== 'copia' && !tiene[sig] && PP_MUNDOS[m + 1]) pistas.push(R.RESCATE);
    const cifras = PP_AMIGO_FICHA.cifrasPropias({ mejor: SAVE.mejor, diasSeguidos: SAVE.diasSeguidos, cole });
    const f = PP_COMP_DICE.elige(est.frase++, { pistas: [...new Set(pistas)], cifras });
    return f.v ? tr(f.t, f.v) : tr(f.t);
  }
  // ¿hay algo más hablando o mandando en el tablero (Lola, una ayuda o una habilidad)? Entonces el compañero no avisa solo
  const ocupado = T => !!PP_LOLA.actual || PP_LOLA.cola.length > 0 || !!PP_AYUDA.modo || !!T.habModo;
  // sin tocar un rato, avisa solo UNA vez por nivel (si quieres más, lo tocas); cualquier cambio del tablero reinicia la espera
  function vigila(T, t) {
    const f = R.firma(T.toques, T.pops, T.sol.size);
    if (f !== est.firma || ocupado(T)) { est.firma = f; est.cambio = t; est.bocadillo = null; return; }
    if (PP_ASOMA.listo()) { if (est.veces < R.VECES && PP_ASOMA.fuera() && !T.hecho && R.ocioso(t, est.cambio)) { est.cambio = t; dice(T); } return; }   // el grande vuelve a salir tras otro rato quieto
    if (!est.avisado && !T.hecho && R.ocioso(t, est.cambio)) { est.avisado = true; dice(T); }
  }
  // el bocadillo blanco de borde rosa, a la derecha del compañero con la colita hacia él, y la manita sobre la burbuja
  function pintaBocadillo(c, T, s, t) {
    const b = est.bocadillo;
    if (!b || !R.vivo(b.t0, t)) { est.bocadillo = null; return; }
    c.save();
    c.font = `700 ${Math.round(24 * PP_LETRA)}px ${PP_FUENTE}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    const { x, y, w, maximo } = ppSitios(T.n).animador.globo(s, c.measureText(b.txt).width), h = 48;
    c.fillStyle = '#fff'; c.strokeStyle = '#ff7ac0'; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.roundRect(x, y, w, h, 16); c.moveTo(x, y + h * 0.5 - 8); c.lineTo(x - 12, y + h * 0.5); c.lineTo(x, y + h * 0.5 + 8); c.fill(); c.stroke();
    c.fillStyle = '#5a2a4a'; c.fillText(b.txt, x + 18, y + h / 2 + 1, maximo);
    c.restore();
    if (b.pista >= 0 && T.sol.has(b.pista)) { const [mx, my] = ppCentro(ppGeom(T.n), b.pista); ppMano(c, mx, my, t); }
  }
  // tras un toque (desde tunel-dibujo.js): las bocas de cada pop que ha cruzado el túnel brillan y escupen un cuadradito
  function tunel(T, i, r) {
    if (!activo(T) || !T.mask) return;
    const t0 = ahora(), todas = PP_TUNEL_DIBUJO.bocas(T);
    for (const o of R.cruces(i, ppVecinasTunel(T.n, T.mask, i), r.pops)) {
      const porFila = R.porFila(T.n, i, o);
      for (const j of [i, o]) {
        est.bocas.push({ i: j, porFila, t0, tiembla: false });
        const b = todas.find(x => x.i === j && x.porFila === porFila);
        if (b) cuadraditos(b.x, b.y, 3);
      }
    }
  }
  // cómo pinta tunel-dibujo.js la boca de la casilla i: { luz (0 a 1), tiembla }
  function boca(i, porFila, t) {
    let luz = 0, tiembla = false;
    for (const e of est.bocas) {
      if (e.i !== i || e.porFila !== porFila) continue;
      const pasa = t - e.t0;
      if (pasa >= 0 && pasa < LUZ) luz = Math.max(luz, 1 - pasa / LUZ);
      if (e.tiembla && pasa >= 0 && pasa < TIEMBLA) tiembla = true;
    }
    return { luz, tiembla };
  }
  // una cosita reventada paga: a veces 1 moneda, con el tope al día (SAVE.cositasMonedas lleva la cuenta de hoy). true si la dio.
  // También la usa el camino del Mundo Píxel (js/comun/camino/camino-vida.js, tarea 718): el tope es el mismo para los dos
  function cositaPaga() {
    const m = R.moneda(SAVE.cositasMonedas, ppHoy(), Math.random());
    SAVE.cositasMonedas = m.est;
    if (m.da) SAVE.monedas += 1;
    ppGuarda();
    return m.da;
  }
  // la cosita del fondo bajo el dedo (x, y) a la hora t, sin contar las que están en `ocultas`, o -1 (también la usa el camino)
  function cositaEn(x, y, t, ocultas) {
    const lista = PP_FONDO_AGUA.figuras().map((o, k) => { const p = ppFlotantePos(k, t, o); return { k, x: p.x, y: p.y, r: p.tam * 0.5 }; })
      .filter(o => R.seVe(ocultas, o.k, t));
    return R.cositaEn(lista, x, y);
  }
  // una cosita del fondo revienta: cuadraditos, pop y, a veces, una moneda
  function revientaCosita(k, x, y, t) {
    est.ocultas = R.revienta(est.ocultas, k, t);
    cuadraditos(x, y, 12); play('ppPop', k);
    if (cositaPaga()) ppFlota(tr('+1 moneda'), x, y - 30, '#e09a00');
  }
  function tocaCosita(T, x, y, t) {
    const b = ppGeomBase(T.n);
    if (x >= b.x && x <= b.x + b.lado && y >= b.y && y <= b.y + b.lado) return false;   // detrás del tablero, nada
    const k = cositaEn(x, y, t, est.ocultas);
    if (k < 0) return false;
    revientaCosita(k, x, y, t);
    return true;
  }
  // un toque en la sala (desde js/principal.js, antes que el zoom): true si era para algo de aquí. Las burbujas van siempre primero
  function toca(x, y) {
    const T = PP_P && PP_P.T;
    if (!activo(T) || T.hecho || ppCeldaEn(ppGeom(T.n), x, y) >= 0) return false;
    const t = ahora();
    if (PP_ASOMA.toca(T, x, y, t)) return true;   // al grande lo apartas
    if (est.comp && !PP_ASOMA.listo()) { const s = compSitio(T); if (Math.hypot(s.x - x, s.y - y) < LADO * 0.5) { dice(T); return true; } }
    const b = PP_TUNEL_DIBUJO.bocas(T).find(o => Math.hypot(o.x - x, o.y - y) < o.r * 1.2);
    if (b) { est.bocas.push({ i: b.i, porFila: b.porFila, t0: t, tiembla: true }); cuadraditos(b.x, b.y, 4); play('ppUnpop', b.i); return true; }
    return tocaCosita(T, x, y, t);
  }
  // en el fondo (fondo.js): ¿se pinta la figura k? La reventada no, hasta que vuelve
  const seVe = (k, t) => !est.T || R.seVe(est.ocultas, k, t);
  // el compañero (desde ppPintaSala): salta cuando sube el combo; el grande, con un combazo, se asoma a celebrarlo
  function pinta(c, T, t) {
    if (T !== est.T) empieza(T);
    if (!activo(T)) return;
    est.bocas = est.bocas.filter(e => t - e.t0 < LUZ);
    if (!est.comp) return;
    vigila(T, t);
    if (R.salta(est.combo, T.combo || 0)) est.salto = t;
    if (PP_ASOMA.listo() && R.celebra(est.combo, T.combo || 0) && PP_ASOMA.fuera()) PP_ASOMA.habla(tr(R.alegria(est.alegria++)), t);   // el grande sale a celebrar el combazo (no cuenta en las 3 veces)
    est.combo = T.combo || 0;
    if (PP_ASOMA.listo()) return;   // el grande se pinta encima del marcador (asoma)
    const s = compSitio(T), k = (t - est.salto) / SALTO, alto = k >= 0 && k < 1 ? Math.sin(k * Math.PI) * 26 : 0;
    c.save(); c.imageSmoothingEnabled = false;
    if (!ppDibujaEn(c, 'sl-' + est.comp, s.x, s.y - alto, LADO)) ppSlimeRepuesto(c, est.comp, s.x, s.y - alto, LADO * 0.4, t, 1);
    ppTrajePinta(c, est.comp, s.x, s.y - alto, LADO);
    c.restore();
    pintaBocadillo(c, T, s, t);
  }
  // el grande que se asoma (desde ppPintaSala, después del marcador: así queda encima de las ayudas)
  function asoma(c, T, t) { if (activo(T)) PP_ASOMA.pinta(c, T, t); }
  return Object.freeze({ empieza, toca, tunel, boca, seVe, pinta, asoma, cositaPaga, cositaEn });
})();
