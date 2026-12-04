// Fans of Pop · LA LISTA CON EQUIPO Y RACHA (dominio, tarea 494 del tablero, ADR 269): juega un nivel de pop-it toque a toque, como la
// lista de ppVorazLista (js/comun/mundos/niveles.js), pero con lo que tiene una persona de verdad: la racha (+PP_CFG.racha.max toques al empezar) y un
// equipo de compañeros de PP_SLIMES. La usan el generador de niveles (ppConstruye: pone los toques con ella desde el mundo 2) y el robot de
// dificultad (herramientas/pruebas/balance/pop/equipo.mjs), para que el juego y el robot midan igual. Sin equipo y con racha 0 da EXACTAMENTE
// los toques de ppVorazLista con la misma semilla (lo vigila tests/herramientas/balance/pop-equipo.test.mjs).
// Reglas copiadas del juego (js/comun/partida/partida.js: ppMargenAlEmpezar, ppTrasToque, ppSaltaSlime, ppCombosEquipo; js/comun/partida/saltos-reglas.js):
// - Racha y Nubecita (`extra`): toques de más al empezar, salvo en los tutoriales. En duelos y en pesadilla no se usa: los amigos descansan.
// - Los que saltan (`salta` + `golpes`, y `prefiere`): su barra empieza a 0 en cada nivel (PP_SALTOS.alEmpezar), se llena con las burbujas
//   reventadas (también las de otros amigos: reacción en cadena) y al llenarse revienta gratis `golpes` burbujas sin gastar toque ni levantar
//   cohetes. Aproximación: sin ppOptimo (caro), el salto elige la burbuja de los que quedan por la regla de la lista y no la de la solución
//   mínima; con `prefiere`, una al azar de ese tipo que siga arriba.
// - Combos: un toque que revienta 3 o más sube el combo (si no, se rompe); un salto que revienta 3 o más lo sube uno, y no lo rompe.
//   Becario (`combo`+`gratis`): con un combo múltiplo de `combo`, el siguiente toque no cuenta.
// - Sin modelar: Lola (`pista`, no cambia toques), el Cofre (ya no da toques), `monedas` de Maneki y los compañeros del flag `companeros`.
// Sin reloj, azar propio, SAVE ni dibujo: el azar (`az`) llega de fuera. Usa ppEfecto, PP_COHETES, PP_SALTOS, PP_SLIMES, PP_DIFICIL y PP_CFG, ya cargados.
'use strict';
const PP_LISTA_EQUIPO = (() => {
  const TOPE_TOQUES = 200;   // como ppVorazLista
  const azarCero = () => 0;
  const baraja = (lista, az) => {
    const r = lista.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  };
  // lo que hace cada compañero: siempre con las cifras de la nueva dificultad (js/comun/partida/dificultad.js): esta lista solo se usa con ella
  const fxDe = id => PP_DIFICIL.fxDe(id, PP_SLIMES[id].fx);
  const hecho = S => S.falta.every(v => v <= 0);

  // El estado de una partida: la solución que falta (`falta`), lo que revienta cada toque (`E`) y lo que lleva el equipo
  function nuevaPartida(d, { equipo = [], racha = 0 } = {}, az = azarCero) {
    const N = d.lado * d.lado, ids = equipo.filter(id => PP_SLIMES[id]);
    const extra = d.tutorial ? 0 : Math.min(racha, PP_CFG.racha.max) + ids.reduce((a, id) => a + (fxDe(id).extra || 0), 0);
    return {
      az, d, n: d.lado, mask: d.mask, esp: PP_CAMALEON.copia(d.esp), ids, falta: d.need.slice(), toques: 0, gratis: 0, combo: 0, limite: d.limite + extra,
      carga: PP_SALTOS.alEmpezar(), saltos: 0, lista: [],
      E: Array.from({ length: N }, (_, t) => (d.mask[t] ? ppEfecto(d.lado, d.mask, d.esp, t) : [])),
    };
  }

  // El toque que haría la lista (el mismo cálculo y el mismo azar que ppVorazLista), o null si ya no hay ninguno que revienten algo
  function eligeLista(S) {
    const { n, mask, esp, falta, E } = S, C = PP_COHETES;
    const vale = (ef, f) => (ef.some(j => f[j] > 0) ? C.valor(n, mask, esp, f, ef) : -Infinity);
    const v = E.map(ef => vale(ef, falta)), max = Math.max(...v);
    if (max === -Infinity) return null;
    let mejor = -Infinity, cands = [];
    for (let t = 0; t < E.length; t++) {
      if (v[t] !== max) continue;
      const despues = falta.slice(); C.aplica(n, mask, esp, despues, E[t]);
      let sig = 0; for (const ef of E) sig = Math.max(sig, vale(ef, despues));
      if (sig > mejor) { mejor = sig; cands = [t]; } else if (sig === mejor) cands.push(t);
    }
    return cands[Math.floor(S.az() * cands.length)];
  }

  // Aplica un toque: `apaga` es el de un compañero (no levanta cohetes)
  const aplica = (S, t, apaga) => PP_COHETES.aplica(S.n, S.mask, S.esp, S.falta, S.E[t], apaga);

  // Horas extra del Becario: con un combo múltiplo de `combo`, el siguiente toque no cuenta
  function combosEquipo(S) {
    const fx = S.ids.includes('becario') ? fxDe('becario') : null;
    if (fx && S.combo > 0 && S.combo % fx.combo === 0) S.gratis += fx.gratis;
  }

  // Tras cualquier toque, el tuyo o el de un amigo: cada barra suma lo reventado y, si se llena, ese amigo salta
  function tras(S, res) {
    if (hecho(S)) return;
    for (const id of S.ids) {
      const fx = fxDe(id);
      if (!fx.salta) continue;
      const s = PP_SALTOS.suma(S.carga[id], res.pops.length, fx.salta);
      S.carga[id] = s.carga;
      if (s.salta) salta(S, fx);
    }
  }

  // Las burbujas a las que salta: las de su tipo (`prefiere`) que sigan arriba, al azar, o las que elige la lista
  function destinos(S, fx) {
    const suyas = fx.prefiere && S.esp ? baraja([...S.falta.keys()].filter(i => S.falta[i] > 0 && ppEsSuya(S.esp[i], fx.prefiere)), S.az) : [];
    return g => (g < suyas.length ? suyas[g] : eligeLista(S));
  }

  function salta(S, fx) {
    S.saltos++;
    const donde = destinos(S, fx);
    let sube = false;
    for (let g = 0; g < fx.golpes && !hecho(S); g++) {
      const t = donde(g);
      if (t === null || t === undefined || !S.mask[t]) break;
      const res = aplica(S, t, true);
      if (!sube && res.pops.length + res.grietas.length >= 3) { sube = true; S.combo++; if (!hecho(S)) combosEquipo(S); }   // un salto sube el combo una vez
      tras(S, res);
    }
  }

  // El toque de la jugadora: gasta un toque (o el gratis), sube o rompe el combo y activa lo del equipo
  function toca(S, t) {
    const res = aplica(S, t, false);
    if (PP_CAMALEON.hay(S.esp)) PP_CAMALEON.tras(S.n, S.mask, S.esp, S.E);   // las aspas camaleón cambian de cara con cada toque tuyo
    if (S.gratis > 0) S.gratis--; else S.toques++;
    S.lista.push(t);
    const golpes = res.pops.length + res.grietas.length;
    S.combo = golpes >= 3 ? S.combo + 1 : 0;
    if (hecho(S)) return;
    tras(S, res);
    if (!hecho(S) && golpes >= 3) combosEquipo(S);
  }

  // Una partida de pop-it de la lista. `sigue`: no se rinde al quedarse sin toques (para ver por cuánto se queda, como el robot sin ayudas).
  // Devuelve { gana, toques, limite, saltos (los de los amigos), carga (las barras al acabar), lista: los toques pagados en orden }
  function juega(d, { equipo = [], racha = 0, sigue = false } = {}, az = azarCero) {
    const S = nuevaPartida(d, { equipo, racha }, az);
    while (S.lista.length < TOPE_TOQUES && !hecho(S) && (sigue || S.toques < S.limite || S.gratis > 0)) {
      const t = eligeLista(S);
      if (t === null) break;
      toca(S, t);
    }
    return { gana: hecho(S) && S.toques <= S.limite, toques: S.toques, limite: S.limite, saltos: S.saltos, carga: S.carga, lista: S.lista };
  }

  // Los toques «netos» de una partida que el generador aún no ha convertido en nivel (no hay límite): los pagados menos los toques de
  // más que dan la racha y el equipo. Pasa el nivel con un límite L quien tiene neto <= L: es la tirada que ppConstruye usa para
  // poner el límite con el equipo y la racha de ese mundo (PP_CFG.equipoTipico)
  function toquesNetos(n, mask, need, esp, equipo, racha, az) {
    const r = juega({ lado: n, mask, need, esp, limite: 0, tutorial: false }, { equipo, racha, sigue: true }, az);
    return r.toques - r.limite;
  }

  return Object.freeze({ nuevaPartida, juega, toquesNetos });
})();
