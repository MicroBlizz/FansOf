// Fans of Pop · LAS PRÁCTICAS GUIADAS EN EL JUEGO (aplicación; tarea 809, ADR 402; antes, solo la de combos, tarea 396: js/comun/combos/combo-guia.js).
// Antes de entrar en un nivel (ppEntra, js/comun/partida/partida.js) pregunta a las reglas (practicas-reglas.js) si toca una práctica de la tabla
// (practicas-datos.js): si toca, apunta la vista al empezar (SAVE.tuto.practicas[id], cuántas veces; la de combos sigue en SAVE.tuto.comboGuia, una sola
// vez), arma el tablero literal, pone la manita y las frases de Lola, y al acabar entra solo en el nivel de verdad. Desde la segunda vez sale un botón
// «Saltar» que entra directo. En la práctica solo vale tocar la burbuja de la manita, no cuesta corazones, no da estrellas ni monedas de nivel ni ranking
// (PP_COMBO.toque la ignora), el equipo no actúa (ppEquipoNivel) y solo paga monedas la que lo dice (la de combos, en sus pasos x3 y x4). Las prácticas
// Con los consejos apagados no sale ninguna.
// · antes(d, seguir): si toca práctica la abre y devuelve true; `seguir()` entra luego en el nivel.
// · bloquea(T, i): ¿se ignora ese toque? · tras(T): tras cada toque bueno, la manita y Lola pasan al siguiente paso y, al acabar, al nivel.
// · resuelto(T): si el tablero de la práctica se resuelve con el último toque: tampoco se gana, se pasa al nivel.
// · Las de las AYUDAS (practicas-ayudas.js, tarea 1005) piden además pulsar un botón: bloqueaBoton(T, k) dice si se ignora, pulsado(T) pasa al siguiente paso y
//   senala(T, k) si la manita va en él. Se apunta la acabada o saltada en SAVE.tuto.ayudasHechas y, al acabarla la primera vez, Lola regala una.
// · abre(id): la abre a mano (panel DEV, js/dev/dev.js) y al acabar entra en su primer nivel enlazado.
'use strict';
const PP_PRACTICA = (() => {
  const R = PP_PRACTICAS_R, A = PP_PRACTICAS_AYUDAS, ESPERA = 1400, REINTENTO = 400;   // ms tras el último paso (para ver el letrero) y entre miradas si hay pausa
  const DIF = Object.freeze([false, true, 2]);   // la dificultad de las reglas (0, 1, 2) como la pide ppNivel
  let seguirCon = null, activa = null, boton = null, cuenta = false;   // cuenta: la de verdad (no la del panel DEV): se apunta y regala
  const vistasDe = p => (p.vistaClave ? (SAVE.tuto[p.vistaClave] ? 1 : 0) : ((SAVE.tuto.practicas || {})[p.id] || 0));
  const contexto = p => ({ mejor: SAVE.mejor || {}, vistas: vistasDe(p), consejos: !SAVE.sinConsejos, inicio: m => ppInicioMundo(m) });
  // la práctica que toca en el nivel `d` (la primera de la tabla) y si se puede saltar; null si ninguna
  function toca(d) {
    const e = R.entradaDe(d);
    for (const p of PP_PRACTICAS_DATOS.lista) {
      const r = R.sale(p, e, contexto(p));
      if (r.sale) return { p, saltar: r.saltar };
    }
    return A.toca(e, contextoAyudas(d));
  }
  const contextoAyudas = d => ({ consejos: !SAVE.sinConsejos, hechas: SAVE.tuto.ayudasHechas || {}, vistas: SAVE.tuto.practicas || {}, clave: ppClaveNivel(d), ultima: SAVE.tuto.ayudaEn,
    pasado: n => (SAVE.mejor || {})[R.PREFIJO[0] + (ppInicioMundo(n.mundo) + n.l - 1)] > 0 });
  // la práctica de una ayuda, acabada o saltada: no vuelve a salir
  function cierraAyuda(p) { if (cuenta && p.ayuda) { SAVE.tuto.ayudasHechas = { ...(SAVE.tuto.ayudasHechas || {}), [p.id]: true }; ppGuarda(); } }
  // el regalo de Lola al acabarla, ya en el nivel
  function regala(p) {
    if (!cuenta || !p.ayuda) return;
    ppDaAyuda(p.ayuda, 1); ppBarraAyudas(); play('ppPremio');
    ppFlota('+1 ' + tr(PP_CFG.ayudas[p.ayuda].nombre), null, 'medio', '#4fc964');
  }
  // la vista se apunta al empezar: si sales a medias, la de combos no vuelve y las demás cuentan una vez más (el botón «Saltar»)
  function registra(p, d) {
    if (p.ayuda) SAVE.tuto.ayudaEn = ppClaveNivel(d);
    for (const k of [p.pagina, ...p.marcas]) if (k) SAVE.tuto[k] = true;   // la página de la agenda queda sabida (si tiene), y Lola no repite lo de ese nivel
    if (p.vistaClave) SAVE.tuto[p.vistaClave] = true;
    else SAVE.tuto.practicas = { ...(SAVE.tuto.practicas || {}), [p.id]: vistasDe(p) + 1 };
    ppGuarda();
  }
  const fondoDe = d => (PP_MUNDOS[d.mundo] || PP_MUNDOS[0]).fondo;   // el fondo del mundo del nivel (sin el fondo propio de un nivel: la práctica es del mundo)
  const frase = (p, t) => (p.saltarLola ? { t, toque: true } : { t: tr(t), ya: true, toque: true });   // la de combos, como siempre; las demás sin el «Saltar» de Lola (que apagaría los consejos)
  // `fondo`: el del mundo del nivel al que lleva (tarea 902); si aún no ha bajado, se espera con el aviso de siempre y se vuelve a empezar.
  // `apunta`: el nivel de verdad al que lleva (null desde el panel DEV); la vista se apunta solo cuando de verdad empieza (si sales con el aviso puesto o la carga falla, no cuenta)
  function inicia(p, seguir, saltar, fondo, apunta) {
    if (PP_CARGA.espera(PP_CARGA.deFondos([fondo]), () => inicia(p, seguir, saltar, fondo, apunta))) return;
    if (apunta) registra(p, apunta);
    cuenta = !!apunta;
    seguirCon = seguir; activa = p;
    // las frases van antes de entrar: así Lola está ocupada y los demás consejos del nivel esperan (no se pierden)
    ppLolaDejaCamino();   // y lo del camino se calla, o la guía esperaría detrás (tarea 1085)
    PP_LOLA.cola.push(...p.pasos.map(s => frase(p, s.frase)));
    ppEntraEn(R.nivelDe(p, fondo), tr(p.titulo));
    const T = PP_P.T; T.mano = true; T.hechos = 0; T.guia = p; senalaPaso(T);
    if (p.ayuda) pintaBotones();   // con la manita en su botón, si empieza por él
    muestraSaltar(saltar);
  }
  // la manita del paso: en una casilla o deslizando por varias
  function senalaPaso(T) { T.pista = R.marca(T.guia.pasos, T.hechos); T.desliza = R.desliza(T.guia.pasos, T.hechos); }
  // deslizando como el nivel al que lleva
  const comoSuNivel = (p, d) => R.variante(p, d.nim && d.nim.regla);
  function antes(d, seguir) {
    const t = toca(d); if (!t) return false;
    inicia(comoSuNivel(t.p, d), seguir, t.saltar, fondoDe(d), d);
    return true;
  }
  // el botón «Saltar» (desde la segunda vez): entra directo en el nivel. Se esconde al salir de la sala
  function muestraSaltar(si) {
    if (!si && !boton) return;
    if (!boton) {
      boton = Object.assign(document.createElement('button'), { type: 'button', className: 'pp-practica-saltar', onclick: saltar });
      $pp('#pp-ui').append(boton); hook('pp-pantalla', pantalla => { if (pantalla !== 'sala') muestraSaltar(false); });
    }
    boton.textContent = tr('Saltar'); boton.hidden = !si;
  }
  function saltar() {
    if (!seguirCon || !PP_P || !PP_P.T || PP_P.T.guia !== activa) return;
    const seguir = seguirCon; seguirCon = null; cierraAyuda(activa);
    muestraSaltar(false); ppMarcaDentro(false); ppLolaCierra(); seguir();
  }
  const bloquea = (T, i) => !!T.d.practica && !!T.guia && R.bloquea(T.guia.pasos, T.hechos, i);
  // al nivel, cuando se vea el tablero (con la pausa o una ventana abierta, se espera a que se cierren)
  function pasaAlNivel(T, espera) {
    muestraSaltar(false);   // ya acabada: saltarla ahora perdería el regalo
    setTimeout(() => {
      if (!PP_P || PP_P.T !== T || !seguirCon) return;   // saliste de la práctica
      if (PP_PANT.actual !== 'sala' || PP_PANT.pausa || !$pp('#pp-modal').hidden) { pasaAlNivel(T, REINTENTO); return; }
      const seguir = seguirCon; seguirCon = null;
      muestraSaltar(false); ppMarcaDentro(false); ppLolaCierra(); PP_LOLA.cola.push({ t: T.guia.final }); cierraAyuda(T.guia);
      seguir(); regala(T.guia);
    }, espera);
  }
  function tras(T) {
    if (!T.d.practica || T.hecho) return;
    T.hechos++;
    const m = R.monedasDe(T.guia, T.combo);   // lo que promete Lola (la de combos: «desde x3 ganas monedas»), de verdad y solo esta vez
    if (m) { SAVE.monedas += m; ppGuarda(); ppFlota('+' + m, null, 'monedas', '#ffb000'); }
    senalaPaso(T);
    if (T.guia.ayuda) pintaBotones();
    if (T.hechos >= T.guia.pasos.length) { T.mano = false; pasaAlNivel(T, ESPERA); }
  }
  /* las de las ayudas: los botones */
  const enAyuda = T => !!T && !!T.d.practica && !!T.guia;
  const senala = (T, k) => enAyuda(T) && R.boton(T.guia.pasos, T.hechos) === k;
  const bloqueaBoton = (T, k) => enAyuda(T) && !senala(T, k) && !(k === 'listo' && T.nim && T.nim.regla === 'tramo');   // deslizando no hay ¡LISTO!
  const vale = (T, celdas) => !T.guia || R.vale(T.guia.pasos, T.hechos, celdas);
  function pulsado(T) { if (enAyuda(T)) { ppLolaToque(); tras(T); } }   // Lola pasa a su frase siguiente, como al tocar una burbuja
  function pintaBotones() { ppBarraAyudas(); ppNimBoton(); }
  function resuelto(T) { if (!T.d.practica) return false; pasaAlNivel(T, ESPERA); return true; }
  // la abre a mano (panel DEV): al acabar entra en su primer nivel enlazado
  function abre(id) {
    const p = PP_PRACTICAS_DATOS.porId(id) || A.porId(id), n = p.ayuda ? { ...A.desdeDe(p, 0), dif: 0 } : R.primerNivel(p), g = ppInicioMundo(n.mundo) + n.l - 1, dif = DIF[n.dif], d = ppNivel(g, dif);
    inicia(comoSuNivel(p, d), () => ppEntraEn(d, ppTituloNivel(d, g, dif)), false, fondoDe(d), null);
  }
  return Object.freeze({ antes, bloquea, tras, resuelto, abre, senala, bloqueaBoton, pulsado, vale });
})();
