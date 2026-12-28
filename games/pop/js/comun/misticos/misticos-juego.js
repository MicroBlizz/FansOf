// Fans of Pop · LOS MÍSTICOS EN EL NIVEL (aplicación; tarea 835 del tablero): un botón encima de su hueco de «Tu equipo» (#pp-ayudas-equipo, ppBarraEquipoMisticos en potenciadores.js) por cada místico o mítico del equipo del modo
// (Niveles o Pesadilla) que valga en este nivel (PP_MIS_R.valeAqui), con su barra de carga. Listo: al pulsarlo se elige dónde (el siguiente toque al tablero lanza la explosión,
// como la bomba: PP_AYUDA.modo = 'mistico'); la lluvia y el mítico no piden sitio y actúan al pulsar, con una confirmación. Sin carga, avisa de cuántas victorias lleva.
// Las explosiones golpean el tablero como la bomba de ayuda (js/comun/tienda/potenciadores.js, ppAplicaAyuda): sin gastar toque, sin reglas de hielo, conchas ni cohetes.
// En Pesadilla (T.lo) no se rompe nada: son toques gratis de la solución. El mítico gana el nivel por la vía de siempre (ppTrasToque), tras su cartel «¡VICTORIA MÍTICA!». Reglas: misticos-reglas.js y misticos-explosion.js.
// Entrada de estrella (tarea 839): antes de la explosión sale la escena de js/comun/misticos/misticos-escena.js (~1,2 s, la tapa no deja tocar el tablero); la carga se gasta y la explosión se aplica
// al llegar, así que si se sale del nivel antes no se gasta nada. Además, cada uno ataca solo mientras juegas como la lluvia del CEO (su fx `salta`; companeros-misticos.js).
// · botones(barra, T) (lo llama ppBarraAyudas) · aplica(i) (lo llama ppAplicaAyuda) · pulsa(id)
'use strict';
const PP_MIS_JUEGO = (() => {
  const R = PP_MIS_R, EXP = PP_MIS_EXP, ESC = PP_MIS_ESCENA, elegido = { id: null };
  // la Raid es otro modo (js/modos/raid/) con su propia pantalla: ppBarraAyudas solo pinta en la sala, así que aquí nunca llega y no hace falta señal.
  // `carrera`: este nivel cuenta para una carrera de globos en marcha (PP_CARRERA_JUEGO.cuenta): el mítico no vale (daría ventaja); los místicos sí
  const contexto = T => ({ jefe: !!(T.d && T.d.jefe), duelo: !!T.nim, carrera: PP_CARRERA_JUEGO.cuenta(T.d) });
  // los del equipo de este nivel a los que les toca aparecer
  const disponibles = T => (PP_COMP.MIS && PP_COMP.MIS.length ? ppEquipoNivel(T.d).filter(id => PP_COMP.MIS.includes(id) && R.valeAqui(id, contexto(T))) : []);
  const nombreDe = id => tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].nombre);
  const sinPunto = id => ['lluvia', 'gana'].includes(R.tipoDe(id));   // los que no piden elegir burbuja
  function botones(barra, T) {
    if (T.hecho) return;
    const e = PP_MIS.estado();
    for (const id of disponibles(T)) {
      const listo = R.listo(e, id), pct = Math.round((100 * R.cargaDe(e, id)) / R.recargaDe(id));
      const bt = document.createElement('button');
      bt.type = 'button'; bt.dataset.id = id; bt.className = 'pp-ayuda pp-mis' + (listo ? ' pp-mis-listo' : '') + (PP_AYUDA.modo === 'mistico' && elegido.id === id ? ' pp-activa' : '');
      bt.appendChild(ppMiniatura('sl-' + id, 52));
      bt.insertAdjacentHTML('beforeend', `<span class="pp-mis-barra"><i style="width:${pct}%"></i></span><i>${nombreDe(id)}</i>${listo ? `<b class="pp-mis-ya">${tr('¡A TOPE!')}</b>` : ''}`);
      bt.setAttribute('aria-label', nombreDe(id));
      bt.onclick = () => { play('select'); pulsa(id); };
      barra.appendChild(bt);
      if (listo) lolaUnaVez(id);
    }
  }
  // Lola lo explica la primera vez que tienes uno listo (una frase suelta, no una página de la agenda: no va en PP_TUTO); no habla jugando ni con los consejos apagados
  function lolaUnaVez(id) {
    if (SAVE.tuto.mistico || SAVE.sinConsejos || ppLolaEnJuego() || ppCortActiva()) return;
    SAVE.tuto.mistico = true; ppGuarda();
    ppLolaDice(tr(sinPunto(id) ? '¡Tu místico está listo! Tócalo y mira qué pasa.' : '¡Tu místico está listo! Tócalo y luego toca el tablero.'));
  }
  function pulsa(id) {
    const T = PP_P && PP_P.T;
    if (ESC.activa() || !ppHabLibre(T) || !disponibles(T).includes(id)) return;
    const e = PP_MIS.estado();
    if (!R.listo(e, id)) { ppFlota(tr('Se recarga con tus victorias: {n} de {t}', { n: R.cargaDe(e, id), t: R.recargaDe(id) }), null, 'medio', '#ff8a2a'); return; }
    if (sinPunto(id)) { confirma(id, () => usa(T, id, -1)); return; }
    PP_AYUDA.modo = PP_AYUDA.modo === 'mistico' && elegido.id === id ? null : 'mistico';   // otra pulsación, cancela
    elegido.id = id; T.habModo = null;
    if (PP_AYUDA.modo) ppFlota(tr('Toca dónde quieres la explosión'), null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  // la confirmación sencilla de los que actúan al pulsar
  function confirma(id, alSi) {
    const t = ppAbre(`<h2>${nombreDe(id)}</h2><p class="pp-sub">${tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].texto)}</p>`);
    t.appendChild(ppMiniatura('sl-' + id, 90));
    t.appendChild(ppBoton(tr('¡USAR!'), 'pp-btn', () => { ppCierra(); alSi(); }));
    t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', ppCierra));
  }
  // el toque al tablero con un místico elegido
  function aplica(i) {
    const T = PP_P.T;
    if (ESC.activa()) return;
    if (!elegido.id) { PP_AYUDA.modo = null; return; }
    if (!T.lo && !EXP.celdas(R.tipoDe(elegido.id), T.n, T.mask, T.up, i).celdas.length) { ppFlota(tr('Ahí no hay nada que hacer pop'), null, 'medio', '#ff6ec7'); return; }
    usa(T, elegido.id, i);
  }
  // la entrada de estrella y, al llegar, gasta la carga y lanza la explosión en `i` (-1: sin sitio, al centro del tablero). Si ya no vale al llegar (te fuiste del nivel), no se gasta nada
  function usa(T, id, i) {
    PP_AYUDA.modo = null; elegido.id = null;
    if (!ppHabLibre(T) || !R.listo(PP_MIS.estado(), id)) { ppBarraAyudas(); return; }
    const tipo = R.tipoDe(id), g = ppGeom(T.n), [x, y] = i >= 0 ? ppCentro(g, i) : [g.x + g.lado / 2, g.y + g.lado / 2];
    ESC.juega({ id, tipo, destino: [x, y], alLlegar: () => explota(T, id, tipo, i) });
    ppBarraAyudas();
  }
  // la explosión de siempre al llegar el místico: gasta la carga y golpea
  // el mítico enseña antes su cartel «¡VICTORIA MÍTICA!» y gasta y gana a la vez al acabarlo (si te vas antes, no se gasta nada)
  function explota(T, id, tipo, i, conCartel) {
    if (tipo === 'gana' && !conCartel) { ESC.cartel(PP_MIS_ESC_R.VICTORIA, () => explota(T, id, tipo, i, true)); return; }
    const vale = PP_P && PP_P.T === T && ppHabLibre(T) && (T.lo || tipo === 'gana' || golpeables(T, EXP.celdas(tipo, T.n, T.mask, T.up, i).celdas).length);
    if (!vale || !PP_MIS.gasta(id).ok) { ppBarraAyudas(); return; }   // sin nada que explotar (un ataque se adelantó): no se gasta
    ppMarcaDentro(true);
    if (T.lo) pesadilla(T, id, tipo, i); else if (tipo === 'gana') ganaNivel(T, id); else golpea(T, id, tipo, i);
    ppBarraAyudas();
  }
  // en Pesadilla, hundir una burbuja podría dejar el tablero sin solución: toques gratis de la solución (el mítico, toda)
  function pesadilla(T, id, tipo, i) {
    const k = tipo === 'gana' ? Infinity : EXP.toquesPesadilla(tipo), objetivos = [...T.sol].slice(0, k);
    ppFxImpacto(T, i >= 0 ? i : (objetivos[0] || 0), true); play('ppSalto'); ESC.llega(T, id, i >= 0 ? i : (objetivos[0] || 0), tipo);
    for (const j of objetivos) {
      const r = ppToca(T, j, true);
      if (!r) break;
      ppFxToque(T, j, r); ppTrasToque(T, j, r);
      if (T.hecho) break;
    }
  }
  // las cerradas de la región 6 no reciben golpes
  const golpeables = (T, celdas) => (T.mec ? PP_MEC.alcanza(T.mec, T.up, celdas) : celdas);
  function golpea(T, id, tipo, i) {
    const x = EXP.celdas(tipo, T.n, T.mask, T.up, i);
    const { pops, grietas } = ppGiganteGolpe(T.n, T.mask, T.esp, T.up, golpeables(T, x.celdas), x.todo);   // (mundos/regiones/gigante.js)
    cierra(T, id, tipo, i >= 0 ? i : (x.celdas[0] || 0), pops, grietas);
  }
  function ganaNivel(T, id) {
    const pops = [];
    for (let j = 0; j < T.up.length; j++) if (T.mask[j] && T.up[j] > 0) { T.up[j] = 0; pops.push(j); }
    cierra(T, id, 'gana', pops[0] || 0, pops, []);
  }
  // lo que sigue a un golpe como el de la bomba de ayuda: solución nueva, efectos y el resto de siempre (ppTrasToque gana el nivel si ya no queda nada)
  function cierra(T, id, tipo, i, pops, grietas) {
    T.pops += pops.length;
    T.hecho = ppResuelto(T);
    if (T.mec) ppMecResuelve(T); else T.sol = new Set(T.hecho ? [] : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
    if (T.pista !== null && !T.sol.has(T.pista)) T.pista = null;
    const r = { pops, grietas, subes: [], hecho: T.hecho, golpes: pops.length + grietas.length };
    ppFxImpacto(T, i, true); ppFxToque(T, i, r); play('ppSalto'); ESC.llega(T, id, i, tipo);
    ppTrasToque(T, i, r);
  }
  // su ataque pasivo de cada 15 pops (el del CEO, js/comun/partida/pulsar.js): null si `id` no es místico; 'no' si no vale en este nivel (el mítico en jefes y carreras);
  // 'solo' si salta SOLO al llenarse (su hueco lo tapa el botón)
  const pasiva = (T, id) => (!T || !PP_COMP.MIS || !PP_COMP.MIS.includes(id) ? null : R.valeAqui(id, contexto(T)) ? 'solo' : 'no');
  // salta solo tras el toque que lo llenó; mientras dure una entrada de estrella o la pausa, espera. Un solo reloj, que se apaga si cambia el nivel
  const espera = { reloj: null };
  function saltaSolo(T, id, hace) {
    clearTimeout(espera.reloj);
    espera.reloj = setTimeout(function intenta() {
      espera.reloj = null;
      if (!PP_P || PP_P.T !== T || T.hecho || PP_PANT.actual !== 'sala') return;
      if (ESC.activa() || PP_PANT.pausa) { espera.reloj = setTimeout(intenta, 400); return; }
      hace(Math.max(0, ppEquipoNivel(T.d).indexOf(id)));
    }, 350);
  }
  return Object.freeze({ botones, aplica, pulsa, pasiva, saltaSolo });
})();
