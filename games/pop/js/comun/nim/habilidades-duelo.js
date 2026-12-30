// Fans of Pop · HABILIDADES DE DUELOS (aplicación; tarea #142, ADR 157, nodo n5): lo que hace el equipo de Duelos SOLO contra la máquina
// (los niveles con duelo de js/comun/nim/nimnivel.js y el duelo contra el CEO de js/modos/duelo/duelo.js; js/modos/duelo/pvp.js no llama a nada de aquí: contra gente el
// duelo es limpio). Lupa (dPista, una pista gratis por duelo), Otra vez (dDeshaz, un deshacer gratis por duelo, en tu turno), Despiste
// (dFallo, el rival se equivoca más), Saque (dSaque, eliges quién empieza), Pellizco (dQuita, quitas una burbuja antes de empezar) y
// Hucha (dMonedas, monedas de más al ganar). A 5 estrellas (tarea #294): dos lupas, dos deshacer, dos burbujas quitadas y el Saque te
// chiva con quién empiezas ganando. Las cuentas, en js/comun/coleccion/habilidades.js; el Pellizco y el Saque del duelo contra el CEO, en js/modos/duelo/duelo.js.
// Los cinco de la región 2 (tarea 152, B3b; solo en los niveles con duelo, no en el del CEO): Escudo (dEscudo, tu primer turno la barra de estrellas no baja; tarea 798), Turbo (dTurbo, dos turnos
// seguidos), Prohibido el paso (dCierra), Regalito (dRegalo) y Cañonazo (dCanon); las tres últimas solo en duelos por filas. Su lógica, pura, en js/comun/nim/duelo-mesa.js.
'use strict';
// el equipo de Duelos
const ppHabDEquipo = () => (PP_P && PP_P.T && PP_P.T.d && (PP_P.T.d.practica || PP_P.T.d.guiado) ? [] : ppEquipoDe('D'));   // en una práctica guiada o el jefe tutorial el equipo no actúa (tarea 1005): descuadraría sus pasos
const ppHabDQuien = k => PP_HAB.conHab(ppHabDEquipo(), ppFxDe, k)[0] || null;
const ppHabDTiene = k => ppHabDQuien(k) !== null;
const ppHabDSuma = k => PP_HAB.suma(ppHabDEquipo(), ppFxDe, k);
// las veces por duelo de una de «una vez» (1; 2 a las 5 estrellas)
const ppHabDUsos = k => PP_HAB.usos(ppHabDEquipo(), ppFxDe, k);
// quién luce al dar una pista (tarea 836): el compañero de la Lupa (dPista) si la pista es la gratis del equipo; Lola si es la suya, comprada o tras perder
const ppHabDQuienPista = gratis => (gratis && ppHabDUsos('dPista') ? ppHabDQuien('dPista') : 'lola');
// Otra vez: ¿queda algún deshacer gratis en este duelo? (N: el estado del duelo del nivel, T.nim; N.deshacesGratis, los gastados)
const ppHabDDeshazGratis = N => PP_HAB.queda(ppHabDUsos('dDeshaz'), N.deshacesGratis);
// Despiste: la probabilidad de fallo del rival con lo que suma el equipo
const ppHabDFallo = base => PP_HAB.fallo(base, ppHabDSuma('dFallo'));
// Hucha: las monedas de más al ganar al CEO (los niveles con duelo las suman a su premio: ppHabAlGanar). Devuelve cuántas
function ppHabDMonedas() {
  const n = ppHabDSuma('dMonedas');
  if (n) { SAVE.monedas += n; ppFxHabilidad(ppHabDQuien('dMonedas')); PP_ATAQUE_FX.luce(ppHabDQuien('dMonedas')); }   // luce: solo se ve (js/comun/ataques/ataques-fx.js)
  return n;
}
/* ---------- antes del primer turno: Pellizco y Saque ---------- */
// ¿hay algo que hacer antes del primer turno?
const ppHabDPrevia = () => !ppDmEnJuego() && (ppHabDTiene('dQuita') || ppHabDTiene('dSaque'));   // con manía, Pellizco y Saque no actúan
// los pasos de antes del primer turno. `p`: { T, natural() → 'yo' | 'rival' (quién empezaría sin Saque), empieza(quien) };
// p.quitadas: las burbujas que ya ha quitado el Pellizco; p.sinQuitar: se ha saltado
const ppHabDQuitaMas = p => !p.sinQuitar && PP_HAB.queda(ppHabDUsos('dQuita'), p.quitadas) && PP_HAB.puedeQuitar(p.T.up, p.T.mask);
function ppHabDPreviaSigue(p) {
  if (ppHabDQuitaMas(p)) { ppHabDVentanaQuita(p); return; }
  if (ppHabDTiene('dSaque')) { ppHabDVentanaSaque(p); return; }
  p.empieza(p.natural());
}
function ppHabDVentanaQuita(p) {
  const id = ppHabDQuien('dQuita');
  const t = ppAbre(`<h2>${tr(PP_COMP.HAB.quita.nombre)}</h2><p class="pp-sub">${tr('{n} puede quitar una burbuja del tablero antes de empezar.', { n: tr(ppSlimeDe(id).nombre) })}</p>`);
  t.appendChild(ppBoton(tr('ELEGIR BURBUJA'), 'pp-btn', () => { ppCierra(); p.eligiendo = id; ppFlota(tr('Toca la burbuja que quieras quitar'), null, 'medio', '#ff8a2a'); }));
  t.appendChild(ppBoton(tr('Saltar'), 'pp-btn2 pp-azul', () => { ppCierra(); p.sinQuitar = true; ppHabDPreviaSigue(p); }));
}
function ppHabDVentanaSaque(p) {
  const id = ppHabDQuien('dSaque');
  const t = ppAbre(`<h2>${tr(PP_COMP.HAB.salida.nombre)}</h2><p class="pp-sub">${tr('{n} te deja elegir quién empieza el duelo.', { n: tr(ppSlimeDe(id).nombre) })}</p>${ppHabDChivaSaque(p)}`);
  const elige = quien => () => { ppCierra(); ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); p.empieza(quien); };
  t.appendChild(ppBoton(tr('EMPIEZO YO'), 'pp-btn', elige('yo')));
  t.appendChild(ppBoton(tr('EMPIEZA EL RIVAL'), 'pp-btn2 pp-azul', elige('rival')));
}
// el Saque a 5 estrellas: con quién empiezas ganando (Nim: gana quien mueve si ppNimGana); sin estrellas de más, nada
function ppHabDChivaSaque(p) {
  if (!PP_HAB.extra(ppHabDUsos('dSaque'))) return '';
  return `<p class="pp-sub">${ppNimGanaT(p.T) ? tr('Truco: si empiezas tú, vas ganando.') : tr('Truco: si empieza el rival, vas ganando.')}</p>`;
}
// el toque que quita la burbuja del Pellizco (`estado`: T.nim o PP_DUELO). true si el toque era para eso
function ppHabDQuitaToque(estado, i) {
  const p = estado && estado.previa; if (!p || !p.eligiendo) return false;
  const T = p.T, r = PP_HAB.quita(T.up, T.mask, i);
  if (!r.ok) return true;
  T.up = r.up;
  ppFxToque(T, i, { pops: [i], grietas: [], subes: [], hecho: false }); ppFxHabilidad(p.eligiendo); PP_ATAQUE_FX.luce(p.eligiendo, 'tablero', i); play('ppSalto');
  p.eligiendo = null; p.quitadas = (p.quitadas || 0) + 1;
  ppHabDPreviaSigue(p);
  return true;
}
// en un nivel con duelo (lo llama ppEmpiezaNivel cuando T.nim.turno es 'espera', puesto por ppNimEmpieza)
function ppHabNimPrevia(T) {
  T.nim.previa = { T, natural: () => (ppNimGanaT(T) ? 'yo' : 'rival'), empieza: quien => ppHabNimTurno(T, quien) };
  ppHabDPreviaSigue(T.nim.previa);
}
function ppHabNimTurno(T, quien) {
  const N = T.nim; N.previa = null;
  if (!PP_P || PP_P.T !== T || N.fin) return;
  N.turno = quien;
  if (quien === 'rival') setTimeout(() => ppNimRival(T), 700); else ppNimFoto(T);
  ppNimBoton(); ppBarraAyudas();
}
const PP_HAB_D2 = (() => {
  /* ---------- los compañeros de la región 2: Escudo, Turbo, Prohibido el paso, Regalito y Cañonazo (niveles con duelo; N = T.nim) ---------- */
  // su estado en el duelo: usadas de cada una, la que se está eligiendo, el Turbo armado, la fila cerrada al rival y el Escudo (ya visto y ya gastado)
  const estado = N => (N.habD = N.habD || { usadas: {}, modo: null, turbo: false, cerrado: null, escudoVisto: false, escudoGastado: false });
  // las que cambian las filas solo valen por filas (con la escalera de duelos, en el difícil de cada mundo; no en los jefes de tramo o cruz)
  const porFilas = N => !N.regla || N.regla === 'filas';
  const MESA = Object.freeze({ dCierra: true, dRegalo: true, dCanon: true });
  // ¿le queda una vez a esta? (con la forma del duelo y su turno)
  const leQueda = (N, k) => PP_HAB.queda(ppHabDUsos(k), estado(N).usadas[k]);
  const gasta = (N, k) => { const h = estado(N); h.usadas[k] = (h.usadas[k] || 0) + 1; h.modo = null; };
  // ¿es tu turno y puedes actuar (nada a medias, sin ventana ni cortinilla)?
  const libre = T => !!T && !!T.nim && T.nim.turno === 'yo' && !T.nim.fin && !T.nim.previa && !T.hecho && !ppCortActiva();
  const mesaFilas = T => PP_DUELO_MESA.cuentas(T.mask, T.up, T.nim.grupo || PP_DUELO_MESA.base(T.n, T.mask));
  // el grupo de la burbuja i (la fila, si no se ha partido ninguna)
  const grupoDe = (T, i) => (T.nim.grupo ? T.nim.grupo[i] : Math.floor(i / T.n));
  // Escudo (tarea 798): en tu primer turno de cada duelo la barra de estrellas no baja. ¿La para ahora? (sin efectos; lo mira ppDcReloj)
  const escudoCubre = N => ppHabDTiene('dEscudo') && !estado(N).escudoGastado;
  // la primera vez que la para, el Conejo luce y lo dice
  function escudoEstrena(N) {
    const h = estado(N), id = ppHabDQuien('dEscudo'); if (h.escudoVisto) return;
    h.escudoVisto = true; if (!id) return;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Escudo! La barra no baja este turno'), null, 'medio', '#4fc964'); play('ppPremio');
  }
  // le toca al rival: si ya te cubrió un turno, se gasta (lo llama ppNimRival)
  function escudoAcaba(N) { const h = estado(N); if (h.escudoVisto) h.escudoGastado = true; }
  // ¿hay Turbo armado y por gastar? Al acabar tu jugada, en vez de pasar al rival, vuelves a jugar (lo llama ppNimListo)
  const turboArmado = N => !!(N.habD && N.habD.turbo);
  function turboJuega(T) {
    const N = T.nim, id = ppHabDQuien('dTurbo');
    gasta(N, 'dTurbo'); N.habD.turbo = false;
    N.fila = null; N.esta = []; N.inicio = null; N.pistaNim = null;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Turbo! Vuelves a jugar'), null, 'medio', '#ff8a2a'); play('ppSalto');
    ppNimFoto(T); ppNimBoton(); ppBarraAyudas();
  }
  // ¿gana el rival que mueve ahora? Con una fila cerrada, solo cuentan sus jugadas permitidas
  const ganaRival = T => {
    const h = T.nim.habD;
    return h && h.cerrado !== null && h.cerrado !== undefined ? PP_DUELO_MESA.ganaSin(ppFilasDuelo(T), h.cerrado, ppNimGana) : ppNimGanaT(T);
  };
  // la fila cerrada al rival para su turno (la apaga ppNimRival al jugar: solo vale un turno); null si no hay
  function cierreRival(N) {
    const h = N.habD; if (!h || h.cerrado === null || h.cerrado === undefined) return null;
    return h.cerrado;
  }
  // los botones: uno por compañero de duelo con habilidad de botón que aún no ha ayudado (los llama ppBarraAyudas, js/comun/tienda/potenciadores.js)
  const BOTON = Object.freeze({ dTurbo: id => turboBoton(id), dCierra: id => eligeBoton(id, 'dCierra'), dRegalo: id => eligeBoton(id, 'dRegalo'), dCanon: id => eligeBoton(id, 'dCanon') });
  function botones(barra, T) {
    const N = T.nim;
    if (N.dm) return;   // con manía (jefes del Valle Arcoíris), las de botón no actúan: el motor de la manía no las conoce (js/comun/nim/duelo-manias-juego.js)
    for (const k of Object.keys(BOTON)) {
      const id = ppHabDQuien(k);
      if (!id || !leQueda(N, k) || (MESA[k] && !porFilas(N))) continue;
      const h = estado(N), bt = document.createElement('button');
      bt.type = 'button'; bt.className = 'pp-ayuda' + (h.modo === k || (k === 'dTurbo' && h.turbo) ? ' pp-activa' : ''); bt.dataset.id = id;   // su hueco del equipo (ppBarraEquipoDuelo)
      bt.appendChild(ppMiniatura('sl-' + id, 52));
      const nombre = tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].nombre);
      bt.insertAdjacentHTML('beforeend', `<b>${tr('GRATIS')}</b><i>${nombre}</i>`);
      bt.setAttribute('aria-label', nombre);
      bt.onclick = () => { play('select'); BOTON[k](id); };
      barra.appendChild(bt);
    }
  }
  // Turbo: pulsarlo lo arma (otra vez, lo desarma); se gasta al acabar la jugada
  function turboBoton() {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    const h = estado(T.nim); h.turbo = !h.turbo; h.modo = null;
    ppFlota(h.turbo ? tr('Turbo: tras tu jugada, vuelves a jugar') : tr('Turbo desactivado'), null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  // Prohibido el paso, Regalito y Cañonazo: el botón pone a elegir (otra pulsación, cancela); el siguiente toque en el tablero lo aplica
  function eligeBoton(id, k) {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    const N = T.nim, h = estado(N);
    if (N.esta.length) { ppFlota(tr('Úsalo al empezar tu turno'), null, 'medio', '#ff6ec7'); return; }
    if (k === 'dCierra' && mesaFilas(T).filter(v => v > 0).length < 2) { ppFlota(tr('Solo queda una fila: no se puede cerrar'), null, 'medio', '#ff6ec7'); return; }
    h.modo = h.modo === k ? null : k; PP_AYUDA.modo = null; if (N.habD3) { N.habD3.modo = null; N.habD3.desde = null; }   // y el Teletransporte a medias (región 3)
    if (h.modo) ppFlota(fraseDe(k), null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  // lo que dice al ponerse a elegir
  const fraseDe = k => ({ dCierra: tr('Toca una burbuja de la fila que quieras cerrar'), dRegalo: tr('Toca una burbuja que ya hizo pop para volver a subirla'), dCanon: tr('Toca la última burbuja de la primera parte') })[k];
  // el toque que elige: la fila a cerrar, la burbuja a subir o el sitio del corte. true si el toque era para eso (lo llama ppNimToque)
  function mesaToque(T, i) {
    const N = T.nim, k = N.habD && N.habD.modo; if (!k) return false;
    if (!libre(T) || i < 0 || !T.mask[i]) return true;   // elegir pide tu turno y un sitio del tablero
    const id = ppHabDQuien(k);
    if (k === 'dRegalo') regala(T, N, i, id); else if (k === 'dCanon') corta(T, N, i, id); else cierra(T, N, i, id);
    return true;
  }
  function regala(T, N, i, id) {
    const r = PP_DUELO_MESA.revive(T.mask, T.up, i);
    if (!r.ok) { ppFlota(tr('Toca una burbuja que ya hizo pop'), null, 'medio', '#ff6ec7'); return; }
    T.up = r.up; PP_FX.celdas[i] = { t: 0, dir: 'sube', demora: 0 };
    gasta(N, 'dRegalo'); luce(id, i, tr('¡Regalito! Una burbuja más'));
  }
  function corta(T, N, i, id) {
    const r = PP_DUELO_MESA.parte(T.mask, T.up, N.grupo || PP_DUELO_MESA.base(T.n, T.mask), i);
    if (!r.ok) { ppFlota(r.error === 'sin_resto' ? tr('Ahí no se puede cortar: tiene que quedar algo a cada lado') : tr('Toca una burbuja que esté arriba'), null, 'medio', '#ff6ec7'); return; }
    if (!N.grupo) { N.motorBase = N.motor; N.motor = null; }   // el motor de la escalera de duelos no conoce las filas partidas: se juega con la cuenta del Nim por grupos
    N.grupo = r.grupo; gasta(N, 'dCanon'); luce(id, i, tr('¡Fila partida en dos!'));
  }
  function cierra(T, N, i, id) {
    const g = grupoDe(T, i);
    if (!T.up[i] || !PP_DUELO_MESA.cierreValido(mesaFilas(T), g)) { ppFlota(tr('Esa fila no se puede cerrar'), null, 'medio', '#ff6ec7'); return; }
    estado(N).cerrado = g; gasta(N, 'dCierra'); luce(id, i, tr('¡Fila cerrada para el rival!'));
  }
  function luce(id, i, frase) {
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, 'tablero', i); ppFlota(frase, null, 'medio', '#ff8a2a'); play('ppSalto'); ppBarraAyudas();
  }
  // al volver atrás con Deshacer: las filas como en la foto `destino` y sin nada a medias (los usos gastados no vuelven)
  function vuelveA(N, destino) {
    N.antes = null;   // el turno vuelve a empezar: ¿ganabas?, se mira de nuevo
    if (N.habD) { N.habD.modo = null; N.habD.turbo = false; N.habD.cerrado = null; }
    N.grupo = destino.grupo ? Array.from(destino.grupo) : null;
    if (!N.grupo && N.motorBase !== undefined) { N.motor = N.motorBase; N.motorBase = undefined; }
  }
  // la foto de las filas, para Deshacer (null: las de siempre)
  const fotoGrupo = N => (N.grupo ? Array.from(N.grupo) : null);
  // las filas partidas y la cerrada, dibujadas (las llama ppPintaFilaNim, js/comun/nim/nimnivel.js)
  function pinta(c, T, t) {
    const N = T.nim, g = ppGeom(T.n);
    if (N.grupo) for (let i = 0; i + 1 < N.grupo.length; i++) {
      if (!T.mask[i] || !T.mask[i + 1] || (i + 1) % T.n === 0 || N.grupo[i] === N.grupo[i + 1]) continue;
      const [x, y] = ppCentro(g, i);
      c.save(); c.lineWidth = 5; c.strokeStyle = '#e8504a'; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(x + g.celda / 2, y - g.celda * 0.46); c.lineTo(x + g.celda / 2, y + g.celda * 0.46); c.stroke(); c.restore();
    }
    const cerrado = cierreRival(N), r = cerrado === null ? null : PP_DUELO_MESA.tramo(T.n, N.grupo || PP_DUELO_MESA.base(T.n, T.mask), cerrado);
    if (!r || N.fin) return;
    c.save(); c.lineWidth = 6; c.strokeStyle = '#e8504a'; c.fillStyle = 'rgba(232,80,74,0.18)'; c.globalAlpha = 0.7 + Math.sin(t * 5) * 0.2;
    c.beginPath(); c.roundRect(g.x - 6 + r.x0 * g.celda, g.y + r.fila * g.celda + 2, (r.x1 - r.x0 + 1) * g.celda + 12, g.celda - 4, g.celda / 2); c.fill(); c.stroke(); c.restore();
  }
  return Object.freeze({ botones, turboBoton, eligeBoton, leQueda, mesaToque, escudoCubre, escudoEstrena, escudoAcaba, turboArmado, turboJuega, ganaRival, cierreRival, grupoDe, vuelveA, fotoGrupo, pinta });
})();
