// Fans Of · paquete games/pop/paquetes/juego-4.js (construir, ADR 276): 45 archivos; la tabla de líneas va en games/pop/paquetes/juego-4.js.lineas.json
// Fans of Pop · DUELO contra el CEO (fase 3 de la propuesta, 30-10-2026): el juego de verdad del pop-it, por turnos (es el «Nim»
// de los matemáticos, versión «pierde quien coge la última»). En tu turno revientas las burbujas que quieras, pero todas de la MISMA
// fila, y pulsas ¡LISTO!; luego le toca al CEO. Quien haga pop en la última, pierde burbuja.
// El CEO sabe la jugada perfecta, pero se equivoca a veces: empieza fallando mucho y, cada vez que le ganas, falla menos
// (SAVE.duelo.fallo, entre PP_CFG.duelo.fallo[0] y [1]). Cada victoria da monedas, las 5 primeras del día. No gasta corazones.
// Más adelante (fase 7) será PvP contra otra gente, con el CEO de reserva si no hay nadie en línea.
'use strict';
let PP_DUELO = null;   // { T, turno: 'yo' | 'ceo', fila, esta: [], fin: null | 'gana' | 'pierde', ultimo }
// un tablero de 6 filas de largos al azar (de 1 a 6), centradas: el arcoíris del pop-it
function ppNuevoDuelo() {
  const n = 6, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  for (let y = 0; y < n; y++) {
    const largo = 1 + Math.floor(Math.random() * n), x0 = Math.floor((n - largo) / 2);
    for (let x = x0; x < x0 + largo; x++) { mask[y * n + x] = 1; need[y * n + x] = 1; }
  }
  const T = ppNuevoTablero({ g: 0, lado: n, mask, need, opt: [], limite: 99, amigos: 0, jefe: true }, { equipo: [] });
  PP_DUELO = { T, turno: Math.random() < 0.5 ? 'yo' : 'ceo', fila: null, esta: [], fin: null };
  ppAdnEmpieza();
  ppCortEmpieza({ nim: { rival: 'ceo' } }, ppDueloEmpieza);   // la cortinilla de duelo (ADR 098); al acabar o saltarla, Lola y el turno del CEO
  ppIrA('duelo'); ppFxEntraSala(T); ppDueloBoton();
}
// lo que pasa al empezar de verdad el duelo contra el CEO de la portada (tras su cortinilla)
function ppDueloEmpieza() {
  if (!PP_DUELO || PP_PANT.actual !== 'duelo') return;
  ppTutorial('duelo'); ppTutorial('trucoNim');
  if (!PP_LOLA.actual && PP_LOLA.cola.length) ppLolaSiguiente();
  if (ppHabDPrevia()) ppHabCeoPrevia(PP_DUELO);   // Pellizco y Saque del equipo de Duelos (js/modos/duelo/habilidades-duelo.js)
  else if (PP_DUELO.turno === 'ceo') setTimeout(ppTurnoCeo, 1100);
}
// cuántas burbujas levantadas quedan en cada fila
const ppFilasDuelo = T => { const f = new Array(T.n).fill(0); for (let i = 0; i < T.up.length; i++) if (T.mask[i] && T.up[i]) f[Math.floor(i / T.n)]++; return f; };
// revienta UNA burbuja del duelo (de quien sea); devuelve true si era la última (y quien la revienta pierde)
// `quien`: 'yo', 'rival' (persona) o 'ceo', para su efecto de pop (js/modos/duelo/duelo-adornos.js, tarea #41)
function ppDueloRevienta(i, quien = 'ceo') {
  const T = PP_DUELO.T; T.up[i] = 0; T.pops++;
  ppFxToque(T, i, { pops: [i], grietas: [], subes: [], hecho: false });
  ppAdnPop(T, i, quien);
  return ppFilasDuelo(T).every(v => v === 0);
}
// toque de quien juega
function ppDueloToque(i) {
  const D = PP_DUELO; if (ppHabDQuitaToque(D, i)) return;   // el Pellizco antes del primer turno (js/modos/duelo/habilidades-duelo.js)
  if (!D || D.fin || D.turno !== 'yo' || i < 0 || !D.T.mask[i] || !D.T.up[i]) return;
  const fila = Math.floor(i / D.T.n);
  if (D.fila !== null && fila !== D.fila) { ppFlota(tr('¡Solo en la misma fila!'), 270, 240, '#ff6ec7'); play('ppDano'); return; }
  D.fila = fila; D.esta.push(i); ppLolaToque();
  if (ppDueloRevienta(i, 'yo')) { if (D.pvp) ppPvpManda(D.esta.slice()); ppDueloFin('pierde'); return; }   // contra gente, el rival tiene que verla
  ppDueloBoton();
}
function ppDueloListo() {
  const D = PP_DUELO; if (!D || D.fin || D.turno !== 'yo' || !D.esta.length) return;
  if (D.pvp) { ppPvpManda(D.esta.slice()); D.turno = 'rival'; D.fila = null; D.esta = []; ppDueloBoton(); return; }   // contra gente (js/modos/duelo/pvp.js)
  D.turno = 'ceo'; D.fila = null; D.esta = []; ppDueloBoton();
  setTimeout(ppTurnoCeo, 700);
}
// la jugada perfecta del Nim «pierde quien coge la última» (o una al azar, si el CEO se despista): [fila, cuántas]
function ppNimJugada(filas, fallo) {
  const vivas = filas.map((h, k) => [h, k]).filter(([h]) => h > 0);
  if (Math.random() < fallo) { const [h, k] = vivas[Math.floor(Math.random() * vivas.length)]; return [k, 1 + Math.floor(Math.random() * Math.min(h, 3))]; }
  const grandes = vivas.filter(([h]) => h > 1), unos = vivas.filter(([h]) => h === 1).length;
  if (grandes.length === 0) return [vivas[0][1], 1];                         // solo quedan filas de una: se coge una
  if (grandes.length === 1) { const [h, k] = grandes[0]; return [k, unos % 2 ? h : h - 1]; }   // deja un número impar de filas de una
  const x = vivas.reduce((a, [h]) => a ^ h, 0);
  if (x) for (const [h, k] of vivas) if ((h ^ x) < h) return [k, h - (h ^ x)];
  const [h, k] = vivas.reduce((a, b) => (b[0] > a[0] ? b : a)); return [k, 1];   // va perdiendo: coge una y espera un fallo
}
function ppTurnoCeo() {
  const D = PP_DUELO; if (!D || D.fin || PP_PANT.actual !== 'duelo') return;
  if (ppCortActiva()) { setTimeout(ppTurnoCeo, 120); return; }
  if (PP_PANT.pausa) { setTimeout(ppTurnoCeo, 500); return; }
  const T = D.T, [fila, cuantas] = ppNimJugada(ppFilasDuelo(T), ppHabDFallo(SAVE.duelo.fallo));   // con el Despiste del equipo, falla más
  const sitios = []; for (let x = 0; x < T.n; x++) { const i = fila * T.n + x; if (T.mask[i] && T.up[i]) sitios.push(i); }
  sitios.sort(() => Math.random() - 0.5);
  D.fila = fila; ppFxHabilidad('ceo'); PP_ATAQUE_FX.luce('ceo', 'tablero');   // luce: su ataque al tablero, solo se ve (js/comun/ataques/ataques-fx.js)
  sitios.slice(0, cuantas).forEach((i, k) => setTimeout(() => {
    if (PP_DUELO !== D || D.fin) return;
    if (ppDueloRevienta(i)) { ppDueloFin('gana'); return; }
    if (k === cuantas - 1) setTimeout(() => { if (PP_DUELO === D && !D.fin) { D.turno = 'yo'; D.fila = null; ppDueloBoton(); } }, 500);
  }, 380 * (k + 1)));
}
function ppDueloFin(res) {
  const D = PP_DUELO; if (D.fin) return; D.fin = res; ppDueloBoton();
  if (res === 'gana') ppPaseDuelo();   // puntos y misión, una vez por duelo (js/comun/pase/pase-nuevo.js)
  const S = SAVE.duelo, [mucho, poco] = PP_CFG.duelo.fallo;
  if (S.dia !== ppHoy()) { S.dia = ppHoy(); S.hoy = 0; }
  let monedas = 0;
  if (D.pvp) {   // contra gente: sus propias victorias; las monedas, de la misma bolsa del día que contra el CEO
    SAVE.pvp = SAVE.pvp || { gan: 0, per: 0 };
    if (res === 'gana') { SAVE.pvp.gan++; if (S.hoy < PP_CFG.duelo.premiosDia) { S.hoy++; monedas = PP_CFG.duelo.premio; SAVE.monedas += monedas; } } else SAVE.pvp.per++;
    ppGuarda(); ppSubeMarcas(); play(res === 'gana' ? 'ppVictoria' : 'ppDerrota');
    setTimeout(() => {
      const n = ppEsc(D.pvp.nombre);
      const t = ppAbre(`<h2>${res === 'gana' ? tr('¡Has ganado a {n}!', { n }) : tr('{n} te ha ganado', { n })}</h2>
        ${monedas ? `<p class="pp-premio">+${ppMonedasHtml(monedas)}</p>` : ''}
        <p class="pp-sub">${tr('Contra gente: {g} victorias · {p} derrotas', { g: SAVE.pvp.gan, p: SAVE.pvp.per })}</p>`);
      t.appendChild(ppBoton(tr('OTRO RIVAL'), 'pp-btn', () => { ppSalDuelo(); ppPvpBuscar(); }));
      t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-azul', () => { ppCierra(); ppSalDuelo(); }));
    }, 900);
    return;
  }
  if (res === 'gana') { S.gan++; S.fallo = Math.max(poco, S.fallo - PP_CFG.duelo.paso); if (S.hoy < PP_CFG.duelo.premiosDia) { S.hoy++; monedas = PP_CFG.duelo.premio; SAVE.monedas += monedas; } monedas += ppHabDMonedas(); }   // la Hucha del equipo de Duelos
  else { S.per++; S.fallo = Math.min(mucho, S.fallo + PP_CFG.duelo.paso / 2); }
  if (res === 'gana') ppViaDuelo(false);   // cuenta para Patito y Zorrito (el CEO del menú no cuenta como jefe)
  ppGuarda(); ppSubeMarcas();
  play(res === 'gana' ? 'ppVictoria' : 'ppDerrota');
  setTimeout(() => {
    const t = ppAbre(`<h2>${res === 'gana' ? tr('¡Has ganado al CEO!') : tr('El CEO gana esta vez')}</h2>
      <p class="pp-sub">${res === 'gana' ? tr('Le has dejado la última burbuja. Dice que el tablero estaba amañado.') : tr('Te ha tocado hacer pop en la última burbuja. Se ríe como un villano de oficina.')}</p>
      ${monedas ? `<p class="pp-premio">+${ppMonedasHtml(monedas)}</p>` : res === 'gana' ? `<p class="pp-sub">${tr('Hoy ya tienes todas las monedas del duelo. ¡Vuelve mañana!')}</p>` : ''}
      <p class="pp-sub">${tr('Victorias: {g} · Derrotas: {p}', { g: S.gan, p: S.per })}</p>`);
    t.appendChild(ppBoton(tr('¡OTRO DUELO!'), 'pp-btn', () => { ppCierra(); ppNuevoDuelo(); }));
    t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-azul', () => { ppCierra(); ppSalDuelo(); }));
  }, 900);
}
function ppSalDuelo() { if (PP_DUELO && PP_DUELO.pvp) ppPvpLimpia(); PP_DUELO = null; ppDueloBoton(); ppIrA('titulo'); }
// el botón ¡LISTO! (HTML, debajo del tablero): solo en tu turno y con algo reventado
function ppDueloBoton() {
  const b = $pp('#pp-listo'); if (!b) return;
  b.classList.remove('pp-en-fila');   // en el duelo de la portada va en su sitio de siempre (en el del camino, en la fila de ayudas)
  b.hidden = !(PP_DUELO && !PP_DUELO.fin && PP_DUELO.turno === 'yo' && PP_DUELO.esta.length);
}
/* ---------- dibujo ---------- */
// las caras de arriba: con el perfil abierto (tarea #41), los personajes elegidos; si no, Lola contra el CEO o un amigo de gelatina
function ppDueloCaras(D) {
  const yo = PP_MI.perfil().personaje;
  if (!D.pvp) return [yo, 'ceo'];
  return [yo, D.pvp.perfil ? D.pvp.perfil.personaje : 'nubecita'];
}
function ppPintaDuelo(c, t) {
  const D = PP_DUELO, T = D.T, g = ppGeom(T.n), M = PP_MEDIDOR;   // el medidor por partes del panel DEV (js/pruebas/medidor-partes.js)
  c.save(); if (PP_FX.temblor > 0) c.translate(rand(-1, 1) * PP_FX.temblor * 5, rand(-1, 1) * PP_FX.temblor * 5);
  if (M.pinta('fondo')) ppPintaFondo(c, 'fondo-jefe', t);
  M.marca('fondo');
  if (M.pinta('marcador')) ppPintaCabeceraDuelo(c, D, t);
  M.marca('marcador');
  ppPintaTablero(c, T, t);   // marca él la bandeja, las burbujas y la arcoíris
  if (M.pinta('marcador')) ppPintaPieDuelo(c, D, g, t);
  M.marca('marcador');
  if (M.pinta('efectos')) { ppPintaEfectos(c, t); ppAdnPinta(c); }   // ppAdnPinta: tu efecto de pop, el del rival y las pegatinas que vuelan (js/modos/duelo/duelo-adornos.js)
  M.marca('efectos');
  c.restore();
}
// arriba: tú contra el CEO, y de quién es el turno
function ppPintaCabeceraDuelo(c, D, t) {
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.roundRect(20, 18, 500, PP_CABECERA_DUELO, 24); c.fill();
  const br = PP_FX.brilla.ceo || 0;
  const rival = D.pvp ? D.pvp.nombre.slice(0, 14) : tr('El CEO');   // contra gente, su apodo y un amigo de gelatina
  const [yo, suyo] = ppDueloCaras(D);
  // todo más grande (tarea #129): las caras, los nombres y el turno; lo que no cabe en su sitio encoge
  if (!PP_FX.vuelos.some(v => v.id === suyo)) ppSlimeRepuestoOImagen(c, suyo, 400, 100 - br * 12, 48, t, 1);   // a la izquierda del botón de pausa (mientras vuela con su ataque, solo en el aire)
  ppSlimeRepuestoOImagen(c, yo, 130, 100, 46, t, 1);
  ppTextoCabe(c, tr('Tú'), 130, 164, 30, 150, '#fff', '#c43a84');
  ppTextoCabe(c, rival, 400, 164, 30, 150, '#fff', '#3a3a6a');
  ppTitulo(c, tr('DUELO'), 265, 62, 44);
  ppPintaMonedero(c, 28, 32);   // arriba a la izquierda: a la derecha va el botón de pausa
  const txt = D.fin ? (D.fin === 'gana' ? tr('¡Ganas!') : D.pvp ? tr('¡Gana {n}!', { n: rival }) : tr('¡Gana el CEO!')) : D.turno === 'yo' ? tr('Tu turno') : D.pvp ? tr('Piensa {n}…', { n: rival }) : tr('Piensa el CEO…');
  ppTextoCabe(c, txt, 265, 126, 40, 165, D.turno === 'yo' ? '#ffd64a' : '#fff', '#7a4a8a');
}
// abajo del tablero: la fila en la que estás jugando, marcada, y la regla
function ppPintaPieDuelo(c, D, g, t) {
  if (D.fila !== null && !D.fin) {
    c.save(); c.lineWidth = 6; c.strokeStyle = D.turno === 'yo' ? '#ffd64a' : '#8a8aa8'; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
    c.beginPath(); c.roundRect(g.x - 6, g.y + D.fila * g.celda + 2, g.lado + 12, g.celda - 4, g.celda / 2); c.stroke(); c.restore();
  }
  ppReglaDuelo(c, g.y + g.lado + 44, 30, '#fff', '#c43a84');   // en dos líneas y grande (tarea #129; js/comun/partida/nimnivel.js)
}

;
// Fans of Pop · EL PERFIL EN LOS DUELOS CONTRA GENTE (aplicación, por puertos; tarea #41, ADR 130, nodo n7): lo que lleva puesto tu rival
// para su panel del VS. Se pide al servidor (pop_perfil_sala, servidor/150), que lo comprueba: así nadie luce lo que no pagó y la sala no
// tiene que dar su cuenta. Nunca la foto (ADR 098). Las reglas están en js/comun/coleccion/perfil.js (PP_PERFIL.deSala); el pegamento con la sala, en js/modos/duelo/pvp.js.
'use strict';
const PP_PVP_PERFIL = Object.freeze({
  // `rpc(nombre, cuerpo)`: la llamada al servidor (CUENTA.rpc); `cat`: el catálogo con los personajes (PP_MI.cat)
  crea({ rpc, cat }) {
    // el perfil del jugador de esa `orden` en la sala; sin red, sin cuenta o si el servidor no contesta, lo de serie (lo gratis)
    async function rival(sala, orden) {
      let lista = null;
      try { lista = await rpc('pop_perfil_sala', { p_sala: sala }); } catch (e) { lista = null; }   // sin respuesta: lo de serie, como quien nunca se puso nada
      return PP_PERFIL.deSala(lista, orden, cat);
    }
    return Object.freeze({ rival });
  },
});

;
// Fans of Pop · DUELOS CONTRA GENTE (31-10-2026, Daniel: «un modo contra la gente, tus amigos, y al azar»). El mismo duelo de
// js/modos/duelo/duelo.js (pop-it por turnos, pierde quien revienta la última), pero contra otra persona, sobre las SALAS de core
// (core/js/sistema/salas.js, servidor/89-salas.sql):
// · RETAR A UN AMIGO: abres una sala y compartes su código de 4 letras o el enlace (?sala=CODIGO); tu amigo entra con él.
// · RIVAL AL AZAR: pop_buscar_rival (servidor/104) te mete en la sala de alguien que espera o abre una tuya. Si en
//   PP_PVP_ESPERA segundos no aparece nadie, juegas contra el CEO y el juego lo dice claro (nunca se hace pasar por una persona).
// El anfitrión reparte el tablero (las filas) y quién empieza; cada jugada viaja por el canal en directo de la sala. Si tu rival se
// va a mitad, ganas. Solo cuentas vinculadas (como las salas de los demás juegos).
'use strict';
const PP_PVP = { red: null, sala: null, buscando: null, espera: null };
const PP_PVP_ESPERA = 25;   // segundos buscando rival antes de jugar contra el CEO
// el perfil del rival para el VS (js/comun/amigos/pvp-perfil.js, tarea #41): lo pide al servidor con la cuenta
const PP_PVP_PERFIL_SRV = PP_PVP_PERFIL.crea({ rpc: (nombre, cuerpo) => CUENTA.rpc(nombre, cuerpo), cat: PP_MI.cat });
/* ---------- el menú de duelos ---------- */
function ppVentanaDuelos() {
  if (PP_CARGA.espera(['fondos'], ppVentanaDuelos)) return;   // el VS lleva el panel de perfil de cada uno, con un fondo de cualquier mundo (js/comun/partida/carga-dibujos.js)
  const t = ppAbre(`<h2>${tr('Duelos')}</h2><p class="pp-sub">${tr('Por turnos, pop en una fila. ¡Pierde quien haga la última!')}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('CONTRA EL CEO'), 'pp-btn', () => { ppCierra(); ppNuevoDuelo(); }));
  col.appendChild(ppBoton(tr('RIVAL AL AZAR'), 'pp-btn2 pp-rosa', ppPvpBuscar));
  col.appendChild(ppBoton(tr('RETAR A UN AMIGO'), 'pp-btn2 pp-verde', ppPvpCrear));
  col.appendChild(ppBoton(tr('TENGO UN CÓDIGO'), 'pp-btn2 pp-azul', ppPvpPideCodigo));
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><small>${tr('Victorias contra gente: {g} · Derrotas: {p}', { g: (SAVE.pvp || {}).gan || 0, p: (SAVE.pvp || {}).per || 0 })}</small></p>`);
  ppBotonVolver(t, ppCierra, { tema: 'duelos' });
}
const ppPvpPuede = () => { if (typeof SALAS !== 'undefined' && SALAS.puede()) return true; ppPvpAviso(tr(typeof SALAS !== 'undefined' ? SALAS.errorTexto('cuenta_no_vinculada') : 'Necesitas conexión para jugar con amigos.')); return false; };
function ppPvpAviso(txt) { const t = ppAbre(`<h2>${tr('Duelos')}</h2><p class="pp-sub">${txt}</p>`); ppBotonVolver(t, ppVentanaDuelos, { tema: 'duelos' }); }
const ppPvpError = e => ppPvpAviso(tr(SALAS.errorTexto(e)));
/* ---------- buscar rival al azar ---------- */
function ppPvpBuscar() {
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const t = ppAbre(`<h2>${tr('Buscando rival…')}</h2><div class="pp-cofre pp-gira">${ppIcono('i-pista', 90, '#bfe9ff')}</div><p class="pp-sub" id="pp-pvp-cuenta"></p>`);
  t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', () => { ppPvpLimpia(); ppVentanaDuelos(); }));
  const red = PP_PVP.red = SALAS.red('pop'), t0 = Date.now();
  PP_PVP.espera = setInterval(() => {
    const el = $pp('#pp-pvp-cuenta'), quedan = Math.max(0, PP_PVP_ESPERA - Math.floor((Date.now() - t0) / 1000));
    if (el) el.textContent = tr('Si nadie aparece en {n} s, te reta el CEO.', { n: quedan });
    if (quedan <= 0) { ppPvpLimpia(); ppCierra(); ppNuevoDuelo(); ppFlota(tr('No hay nadie, ¡te reta el CEO!'), 270, 240, '#ff8a2a'); }
  }, 500);
  CUENTA.rpc('pop_buscar_rival', { p_datos: {} })
    .then(s => { if (PP_PVP.red !== red) return; red.seguir(ppPvpSala); return red.unirse(s.codigo, {}); })
    .catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
/* ---------- retar a un amigo ---------- */
// abre una sala nueva de 2 y, cuando está creada, llama a alCrear(s); lo usa también el reto desde Amigos (js/comun/amigos/amigos-reto.js)
function ppPvpAbreSala(alCrear) {
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const red = PP_PVP.red = SALAS.red('pop');
  red.seguir(ppPvpSala);
  red.crear(2, {}).then(s => { if (PP_PVP.red === red) alCrear(s); })
    .catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
// pasa el código o el enlace de la sala por donde el móvil deje (compartir o portapapeles)
function ppPvpComparte(s) {
  const enlace = SALAS.enlace(s.codigo), txt = tr('¡Te reto a un duelo de burbujas en Fans of Pop! Código: {c}', { c: s.codigo });
  if (navigator.share) navigator.share({ title: 'Fans of Pop', text: txt, url: enlace }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(txt + ' ' + enlace).then(() => ppFlota(tr('¡Enlace copiado!'), 270, 300, '#4fc964'));
}
function ppPvpCrear() {
  ppPvpAbreSala(s => {
    const t = ppAbre(`<h2>${tr('Reta a un amigo')}</h2><p class="pp-sub">${tr('Pásale este código o el enlace:')}</p><p class="pp-codigo">${s.codigo}</p>
      <p class="pp-sub" id="pp-pvp-estado">${tr('Esperando a tu amigo…')}</p>`);
    t.appendChild(ppBoton(tr('COMPARTIR ENLACE'), 'pp-btn', () => ppPvpComparte(s)));
    t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', () => { ppPvpLimpia(); ppVentanaDuelos(); }));
  });
}
function ppPvpPideCodigo() {
  const t = ppAbre(`<h2>${tr('Tengo un código')}</h2><p class="pp-sub">${tr('Escribe las 4 letras que te ha pasado tu amigo:')}</p>
    <input id="pp-pvp-codigo" class="pp-entrada" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false">`);
  t.appendChild(ppBoton(tr('ENTRAR'), 'pp-btn', () => { const c = ($pp('#pp-pvp-codigo').value || '').trim().toUpperCase(); if (/^[A-Z]{4}$/.test(c)) ppPvpEntraCodigo(c); }));
  ppBotonVolver(t, ppVentanaDuelos, { tema: 'duelos' });
  setTimeout(() => { const i = $pp('#pp-pvp-codigo'); if (i) i.focus(); }, 50);
}
function ppPvpEntraCodigo(codigo) {
  if (PP_CARGA.espera(['fondos'], () => ppPvpEntraCodigo(codigo))) return;
  if (SALAS.codigoUrl()) SALAS.quitaCodigoUrl();
  if (!ppPvpPuede()) return;
  ppPvpLimpia();
  const red = PP_PVP.red = SALAS.red('pop');
  red.seguir(ppPvpSala);
  ppAbre(`<h2>${tr('Entrando…')}</h2><p class="pp-codigo">${codigo}</p>`);
  red.unirse(codigo, {}).catch(e => { if (PP_PVP.red === red) { ppPvpLimpia(); ppPvpError(e); } });
}
/* ---------- la sala: empezar, jugadas y abandonos ---------- */
// cada vez que cambia la sala
function ppPvpSala(s) {
  PP_PVP.sala = s;
  const vivos = s.jugadores.filter(j => j.vivo), rival = s.jugadores.find(j => !j.yo);
  if (s.estado === 'espera' && s.anfitrion && vivos.length >= 2) {
    // el anfitrión reparte: 6 filas de largos al azar y quién empieza
    const filas = Array.from({ length: 6 }, () => 1 + Math.floor(Math.random() * 6)), ordenes = s.jugadores.map(j => j.orden);
    PP_PVP.red.poner({ filas, empieza: ordenes[Math.floor(Math.random() * ordenes.length)] }, true).catch(() => {});
  }
  if (s.estado === 'jugando' && s.datos && s.datos.filas && !(PP_DUELO && PP_DUELO.pvp)) ppPvpEmpieza(s);
  // tu rival se ha ido a mitad del duelo (lleva más de 20 s sin dar señales): ganas
  const D = PP_DUELO;
  if (D && D.pvp && !D.fin && rival && !rival.vivo) { ppCortCancela(); ppFlota(tr('Tu rival se ha ido'), 270, 240, '#ff8a2a'); ppDueloFin('gana'); }
}
function ppPvpEmpieza(s) {
  clearInterval(PP_PVP.espera);
  ppCierra();
  const yo = s.jugadores.find(j => j.yo), rival = s.jugadores.find(j => !j.yo);
  const n = 6, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  s.datos.filas.forEach((largo, y) => { const x0 = Math.floor((n - largo) / 2); for (let x = x0; x < x0 + largo; x++) { mask[y * n + x] = 1; need[y * n + x] = 1; } });
  const T = ppNuevoTablero({ g: 0, lado: n, mask, need, opt: [], limite: 99, amigos: 0, jefe: true }, { equipo: [] });
  PP_DUELO = { T, turno: s.datos.empieza === yo.orden ? 'yo' : 'rival', fila: null, esta: [], fin: null,
    pvp: { nombre: (rival && rival.nombre) || tr('Tu rival'), canal: null, perfil: null, espera: [] } };
  PP_DUELO.pvp.canal = PP_PVP.red.canal(m => ppPvpMensaje(m), () => {});
  if (typeof ppAmigosConocido === 'function') ppAmigosConocido(s);   // sugeridos de la pestaña Amigos (js/comun/amigos/amigos-reto.js)
  ppIrA('duelo'); ppFxEntraSala(T); ppDueloBoton(); ppAdnEmpieza();
  play('ppRescate');
  ppPvpCortinilla(s, rival);
}
// con el perfil abierto (tarea #41), el duelo contra gente abre con la cortinilla: tu panel contra el de tu rival. Sale enseguida con lo de
// serie y, cuando el servidor contesta, se cambia por lo que lleva puesto de verdad
function ppPvpCortinilla(s, rival) {
  const D = PP_DUELO, panel = { perfil: PP_PERFIL.inicial(PP_MI.cat), cat: PP_MI.cat, nombre: D.pvp.nombre };
  D.pvp.perfil = panel.perfil;
  ppCortEmpieza({ nim: { rival: 'ceo' } }, ppPvpArranca, panel);
  if (rival) PP_PVP_PERFIL_SRV.rival(s.sala, rival.orden).then(p => { if (PP_DUELO === D) D.pvp.perfil = panel.perfil = p; });
}
// empieza de verdad (tras la cortinilla, si la hay): los tutoriales, quién empieza y las jugadas del rival que llegaron mientras tanto
function ppPvpArranca() {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin) return;
  ppTutorial('duelo'); ppTutorial('trucoNim');
  ppFlota(D.turno === 'yo' ? tr('¡Empiezas tú!') : tr('Empieza {n}', { n: D.pvp.nombre }), 270, 240, '#ffd64a');
  D.pvp.espera.splice(0).forEach(ppPvpMensaje);
}
// tu jugada, al pulsar ¡LISTO! (o al reventar la última, que pierdes)
function ppPvpManda(celdas) { const D = PP_DUELO; if (D && D.pvp && D.pvp.canal) D.pvp.canal.enviar({ t: 'jugada', celdas }); }
// la jugada del rival: sus burbujas se revientan una a una
function ppPvpMensaje(m) {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin || !m) return;
  if (m.t === 'pegatina') { ppAdnRecibe(m); return; }   // una pegatina que lanza tu rival (js/modos/duelo/duelo-adornos.js)
  if (ppCortActiva()) { D.pvp.espera.push(m); return; }   // mientras tú ves la cortinilla, lo del rival espera (ppPvpArranca)
  if (m.t !== 'jugada' || !Array.isArray(m.celdas) || D.turno !== 'rival') return;
  const T = D.T, celdas = m.celdas.filter(i => Number.isInteger(i) && i >= 0 && i < T.up.length && T.mask[i] && T.up[i]);
  if (!celdas.length) return;
  D.fila = Math.floor(celdas[0] / T.n);
  celdas.forEach((i, k) => setTimeout(() => {
    if (PP_DUELO !== D || D.fin) return;
    if (ppDueloRevienta(i, 'rival')) { ppDueloFin('gana'); return; }
    if (k === celdas.length - 1) setTimeout(() => { if (PP_DUELO === D && !D.fin) { D.turno = 'yo'; D.fila = null; ppDueloBoton(); play('ppPista'); } }, 400);
  }, 300 * (k + 1)));
}
function ppPvpLimpia() {
  clearInterval(PP_PVP.espera);
  if (PP_DUELO && PP_DUELO.pvp && PP_DUELO.pvp.canal) PP_DUELO.pvp.canal.cerrar();
  if (PP_PVP.red) PP_PVP.red.salir();
  PP_PVP.red = null; PP_PVP.sala = null;
}

;
// Fans of Pop · RANKING MUNDIAL (31-10-2026, Daniel: «el mejor del mundo al Memoria, al modo normal, difícil…»), con el servidor
// (servidor/104-pop-ranking-y-rival.sql). Cuatro clasificaciones: la mejor ronda de MEMORIA, las ESTRELLAS del camino normal, las del
// DIFÍCIL y los DUELOS ganados (contra el CEO, los rivales del camino y la gente). Se suben solas (ppSubeMarcas) al acabar algo que
// pueda mejorarlas y al arrancar, con la cuenta de core (también la de invitado, sin pedir nada). En el ranking solo sale tu apodo.
'use strict';
const PP_RANK = { tab: 'estrellas', datos: {}, subiendo: false };
const ppHayRanking = () => typeof CUENTA !== 'undefined' && CUENTA.activa;
// tus marcas de ahora: las estrellas salen de tu récord por nivel (SAVE.mejor: 'd' delante = difícil)
function ppMisMarcas() {
  let est = 0, dif = 0;
  for (const k in SAVE.mejor || {}) { if (k[0] === 'd' || k[0] === 'p') dif += SAVE.mejor[k]; else est += SAVE.mejor[k]; }   // pesadilla cuenta en «Difícil»
  const duelos = (SAVE.duelo ? SAVE.duelo.gan : 0) + (SAVE.pvp ? SAVE.pvp.gan : 0) + (SAVE.dueloNivel || 0);
  return { memoria: (SAVE.memoria && SAVE.memoria.marca) || 0,   // Memoria: solo rondas sin ayudas (tarea 439)
     estrellas: est, dificil: dif, duelos };
}
function ppSubeMarcas() {
  if (!ppHayRanking()) return;
  PP_COMBO.sube();   // los puntos de combo de la semana van aparte (js/comun/combos/combos.js, tarea 396)
  if (PP_RANK.subiendo) return;
  const m = ppMisMarcas(), clave = JSON.stringify(m);
  if (clave === SAVE.marcasSubidas || !(m.memoria || m.estrellas || m.dificil || m.duelos)) return;
  PP_RANK.subiendo = true;
  CUENTA.rpc('pop_marca', { p_memoria: m.memoria, p_estrellas: m.estrellas, p_dificil: m.dificil, p_duelos: m.duelos })
    .then(() => { SAVE.marcasSubidas = clave; ppGuarda(); PP_RANK.datos = {}; })
    .catch(e => { if (/marca_imposible/.test(String(e && (e.message || e)))) { SAVE.marcasSubidas = clave; ppGuarda(); } })
    .finally(() => { PP_RANK.subiendo = false; });
}
window.addEventListener('online', () => setTimeout(ppSubeMarcas, 1500));
// con los combos (js/comun/combos/combos.js, tarea 396), la pestaña «Combos»: los puntos de combo de esta semana. El reto del día ya no es una pestaña
// (tarea 411: «Hoy» parecía un ranking mundial roto): tiene su propia ventana, que se abre desde su tarjeta de Memoria
const PP_RANK_TABS = [['estrellas', 'Estrellas'], ['dificil', 'Difícil'], ['memoria', 'Memoria'], ['duelos', 'Duelos']];
const ppRankTabs = () => [['combos', 'Combos'], ...PP_RANK_TABS];
function ppVentanaRanking(tab) {
  if (tab) PP_RANK.tab = tab;
  if (!ppRankTabs().some(([k]) => k === PP_RANK.tab)) PP_RANK.tab = 'estrellas';
  ppSubeMarcas();
  const t = ppAbre(`<h2>${tr('Ranking mundial')}</h2>`, true);
  const tabs = document.createElement('div'); tabs.className = 'pp-tabs';
  for (const [k, txt] of ppRankTabs()) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab' + (PP_RANK.tab === k ? ' pp-on' : ''); b.textContent = tr(txt);
    b.onclick = () => { play('select'); ppVentanaRanking(k); }; tabs.appendChild(b);
  }
  t.appendChild(tabs);
  const caja = document.createElement('div'); caja.className = 'pp-ranking'; t.appendChild(caja);
  ppBotonVolver(t, ppCierra, { tema: 'ranking' });
  const unidad = { estrellas: tr('estrellas'), dificil: tr('estrellas'), memoria: tr('rondas'), combos: tr('puntos'), duelos: tr('victorias') }[PP_RANK.tab];
  const nota = PP_RANK.tab === 'combos' ? '<br>' + tr('COMBO x3 = 1 punto, x4 = 2… Se empieza de cero cada lunes.') : '';
  ppRankLista(caja, PP_RANK.tab === 'combos' ? 'combos:' + PP_COMBO.lunes() : PP_RANK.tab, unidad, nota);   // el de la semana, con su lunes
}
// el ranking del RETO DEL DÍA `dia` (js/modos/reto/reto-dia.js; tarea 411): su propia ventana, con «Volver» a `volver`
function ppVentanaRankingReto(dia, volver) {
  const t = ppAbre(`<h2>${tr('RETO DEL DÍA')}</h2><p class="pp-sub">${tr('Ranking de hoy. Solo cuenta el intento gratis.')}</p>`, true);
  const caja = document.createElement('div'); caja.className = 'pp-ranking'; t.appendChild(caja);
  ppBotonVolver(t, volver, { tema: 'ranking' });
  ppRankLista(caja, 'hoy:' + dia, tr('rondas'), '');
}
// la lista `k` en `caja` (de lo ya pedido o del servidor): los 50 primeros, tu fila y los participantes en `unidad`, con `nota` debajo
function ppRankLista(caja, k, unidad, nota) {
  caja.dataset.k = k;   // si mientras carga se abre otra lista en esta caja, la respuesta vieja no se pinta
  const pinta = d => {
    if (!caja.isConnected || caja.dataset.k !== k) return;
    if (!d.lista.length) { caja.innerHTML = `<p class="pp-sub">${tr('Todavía no hay nadie: ¡abre tú el ranking!')}</p>`; return; }
    const fila = f => `<div class="pp-rfila${f.yo ? ' pp-yo' : ''}"><i class="pp-p${Math.min(4, f.puesto)}">${f.puesto}</i><span>${ppEsc(f.nombre || '')}</span><b>${Number(f.puntos).toLocaleString()}</b></div>`;
    caja.innerHTML = d.lista.map(fila).join('') + (d.yo && d.yo.puesto > 50 ? `<div class="pp-rpuntos">…</div>${fila(d.yo)}` : '')
      + (d.lista.length < 8 ? `<p class="pp-sub pp-hueco">${tr('¡Aún cabe gente!')}</p>` : '')   // la lista tiene alto fijo (tarea 462): el hueco no queda vacío
      + `<p class="pp-sub"><small>${d.yo ? '' : tr('Juega para salir aquí.') + ' '}${tr('{n} participantes · en {u}', { n: d.total, u: unidad })}${nota}</small></p>`;
  };
  if (!ppHayRanking()) { caja.innerHTML = `<p class="pp-sub">${tr('El ranking necesita conexión.')}</p>`; return; }
  if (PP_RANK.datos[k]) { pinta(PP_RANK.datos[k]); return; }
  caja.innerHTML = `<p class="pp-sub">${tr('Cargando…')}</p>`;
  ppRankPide(k)
    .then(d => { PP_RANK.datos[k] = d || { lista: [], yo: null, total: 0 }; pinta(PP_RANK.datos[k]); })
    .catch(() => { if (caja.isConnected && caja.dataset.k === k) caja.innerHTML = `<p class="pp-sub">${tr('No se ha podido cargar. Prueba otra vez en un rato.')}</p>`; });
}
const ppEsc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// lo que se pide al servidor: el del reto del día, al reto (js/modos/reto/reto-dia-servidor.js); el de combos, a js/comun/combos/combo-servidor.js; los demás, a pop_ranking
function ppRankPide(k) {
  const ok = r => { if (!r.ok) throw new Error(r.error); return r; };
  if (k.startsWith('combos:')) return PP_COMBO.ranking(k.slice(7)).then(ok);
  if (!k.startsWith('hoy:')) return CUENTA.rpc('pop_ranking', { p_tabla: k });
  return PP_RETO.ranking(k.slice(4)).then(ok);
}

;
// Fans of Pop · MEMORIA, LAS REGLAS (dominio, tarea #141 fase 1): qué tablero toca en cada ronda (crece de 3x3 a 4x4 y luego a la
// forma del mundo), la nota de cada burbuja (de grave a aguda por orden), la velocidad y las ayudas de cada dificultad, el instrumento
// de cada mundo, qué mundos se pueden elegir, el récord de cada dificultad y las dos ayudas de la fase 2 (ADR 216): seguir tras fallar
// (una vez por partida) y repetir la melodía (con monedas, contadas; tarea 419), y la marca del ranking (solo rondas sin ayudas; tarea 439). Todo son funciones puras sobre los datos que se les pasan
// (PP_CFG.memoria, PP_FORMAS, PP_FORMAS_MUNDO): sin reloj, azar, SAVE ni dibujo. Lo usan js/modos/memoria/memoria.js y js/modos/memoria/memoria-elige.js.
'use strict';
const PP_MEM_R = (() => {
  const DIFICULTADES = Object.freeze(['facil', 'normal', 'dificil']);
  const PENTA = [0, 2, 4, 7, 9];   // los grados de la pentatónica (semitonos dentro de la octava)
  const DO5 = 523.25;              // la primera nota de PP_NOTAS: el 3x3 suena igual que antes
  const MAX_ARRIBA = 12;           // la nota más aguda: la 13.ª de PP_NOTAS (2637 Hz); los tableros grandes bajan por abajo

  // la dificultad válida (lo que no se conoce es Normal)
  const dificultad = id => (DIFICULTADES.includes(id) ? id : 'normal');
  // lo de cada dificultad: cuánto se multiplica el paso y su mínimo, a los cuántos segundos de duda brilla la buena (0 = nunca) y si
  // la melodía se ve (luces) o solo se oye
  function ajustesDe(cfg, id) {
    const d = cfg.dificultades[dificultad(id)];
    return Object.freeze({ id: dificultad(id), paso: d.paso, pasoMin: d.pasoMin, pista: d.pista, luces: d.luces });
  }
  // cuánto dura cada burbuja de la melodía en la ronda r (segundos): la de siempre por el multiplicador de la dificultad
  const paso = (cfg, id, r) => {
    const d = ajustesDe(cfg, id);
    return Math.max(cfg.pasoMin * d.pasoMin, (cfg.paso - (r - 1) * cfg.acelera) * d.paso);
  };
  // ¿brilla ya la buena como pista? (Fácil, tras `pista` segundos sin tocar)
  const tocaPista = (ajustes, espera) => ajustes.pista > 0 && espera >= ajustes.pista;

  // el tablero de la ronda r en el mundo m: lleno de 3x3, lleno de 4x4 y, desde `crece.forma`, la forma del mundo
  function formaDe(cfg, formas, formasMundo, m, r) {
    const c = cfg.crece;
    if (r < c.lado4) return lleno(cfg.lado);
    if (r < c.forma) return lleno(4);
    const propias = formasMundo[m] && formasMundo[m][c.ladoForma];
    if (propias && propias.length) return propias[0];
    const comunes = formas[c.ladoForma];
    return comunes[((m % comunes.length) + comunes.length) % comunes.length];
  }
  const lleno = n => Array.from({ length: n }, () => '#'.repeat(n));
  // de las filas de texto ('#' = burbuja) al tablero: { lado, mask }
  const mascara = forma => ({ lado: forma.length, mask: forma.join('').split('').map(ch => (ch === '#' ? 1 : 0)) });
  // ¿cambia el tablero al empezar la ronda r? (para avisar y dar un respiro)
  const crece = (cfg, r) => r === cfg.crece.lado4 || r === cfg.crece.forma;

  // el puesto de la burbuja i entre las que hay (de arriba a la izquierda a abajo a la derecha)
  function puesto(mask, i) { let k = 0; for (let j = 0; j < i; j++) if (mask[j]) k++; return k; }
  // la nota (Hz) de la burbuja con puesto k de `total`: la pentatónica desde Do5 hacia arriba; si no caben, empieza más grave
  function nota(k, total) {
    const s = k - Math.max(0, total - 1 - MAX_ARRIBA), oct = Math.floor(s / 5), g = PENTA[((s % 5) + 5) % 5];
    return Math.round(DO5 * Math.pow(2, oct + g / 12));
  }
  // la burbuja que se añade a la melodía: una de las del tablero que no sea la última (no se vería), elegida con `u` (de 0 a 1, el azar
  // de quien llama: el de siempre o el del reto del día, con semilla)
  function elige(mask, ultima, u) {
    const libres = [...mask.keys()].filter(i => mask[i] && i !== ultima);
    return libres[Math.min(libres.length - 1, Math.floor(u * libres.length))];
  }
  // la melodía en el tablero nuevo: cada burbuja pasa a la del tablero nuevo más cercana a su mismo sitio (en proporción)
  function traduce(sec, nViejo, maskNuevo, nNuevo) {
    return sec.map(i => {
      const x = ((i % nViejo) + 0.5) / nViejo * nNuevo - 0.5, y = (Math.floor(i / nViejo) + 0.5) / nViejo * nNuevo - 0.5;
      let mejor = -1, dist = Infinity;
      maskNuevo.forEach((v, j) => {
        if (!v) return;
        const d = (j % nNuevo - x) ** 2 + (Math.floor(j / nNuevo) - y) ** 2;
        if (d < dist - 1e-9) { dist = d; mejor = j; }
      });
      return mejor;
    });
  }

  // el instrumento del mundo m (el de la caja de música si no tiene)
  const instrumento = (cfg, m) => cfg.instrumentos[m] || cfg.instrumentos[0];
  // qué mundos se pueden elegir: los que ya has alcanzado en el camino (`nivel`, desde 0); el primero, siempre
  function abiertos(nivel, niveles) {
    let inicio = 0;
    return niveles.map(n => { const si = inicio <= Math.max(0, nivel); inicio += n; return si; });
  }
  // el mundo elegido si se puede; si no, el último abierto
  function mundoValido(m, abiertosLista) {
    if (abiertosLista[m]) return m;
    return Math.max(0, abiertosLista.lastIndexOf(true));
  }

  // el récord de una dificultad: Normal es el de siempre (S.record; al ranking va S.marca, sin ayudas); Fácil y Difícil, en S.records
  const recordDe = (S, id) => (dificultad(id) === 'normal' ? S.record || 0 : (S.records && S.records[dificultad(id)]) || 0);
  // lo que cambia en S al acabar con `rondas` en esa dificultad (solo si es récord); `nuevo` dice si lo es
  function conRecord(S, id, rondas) {
    const d = dificultad(id);
    if (rondas <= recordDe(S, d)) return { nuevo: false, cambios: {} };
    if (d === 'normal') return { nuevo: true, cambios: { record: rondas } };
    return { nuevo: true, cambios: { records: Object.assign({}, S.records, { [d]: rondas }) } };
  }
  // la marca del RANKING (tarea 439): solo Normal y solo con rondas `limpias` (sin ayudas); S.marca. Devuelve lo que cambia ({} si nada)
  const conMarca = (S, id, limpias) => (dificultad(id) === 'normal' && limpias > (S.marca || 0) ? { marca: limpias } : {});
  // las rondas superadas antes de la primera ayuda (`ayudaEn`: la ronda en la que se usó; sin ayuda, todas)
  const rondasLimpias = (e, rondas) => (e.ayudaEn ? Math.min(rondas, e.ayudaEn - 1) : rondas);

  /* ---------- las ayudas (fase 2, ADR 216). `e` es el estado de la partida: { limpio, seguido, fase, sec, pistas, pistaRonda } ---------- */
  // en una partida `limpio` (un duelo contra gente, cuando lo haya) no vale ninguna ayuda
  const ok = () => Object.freeze({ ok: true });
  const error = motivo => Object.freeze({ ok: false, error: motivo });
  // ¿se ofrece seguir tras este fallo? Una vez por partida y solo si ya has repetido alguna melodía (`desdeRonda`)
  const puedeSeguir = (e, cfg) => !e.limpio && !e.seguido && e.sec.length >= cfg.seguir.desdeRonda;
  // lo que cambia al seguir: apunta la ronda de la primera ayuda (desde ahí no sube al ranking) y la misma ronda, con la misma melodía, se enseña otra vez desde el principio
  const trasSeguir = e => Object.freeze({ seguido: true, ayudaEn: e.ayudaEn || e.sec.length, fase: 'mira', paso: 0, sigue: 0 });
  // cuántas veces queda «Repetir melodía» en esta partida
  const pistasQuedan = (e, cfg) => (e.limpio ? 0 : Math.max(0, cfg.pista.porPartida - (e.pistas || 0)));
  // ¿se ve el botón? En tu turno, si quedan y no la has usado ya en esta ronda
  const hayPista = (e, cfg) => e.fase === 'toca' && pistasQuedan(e, cfg) > 0 && e.pistaRonda !== e.sec.length;
  // ¿se puede usar ahora con esas monedas? Los fallos, con nombre: limpio, fase, agotada, ronda, monedas
  function puedePista(e, monedas, cfg) {
    if (e.limpio) return error('limpio');
    if (e.fase !== 'toca') return error('fase');
    if (pistasQuedan(e, cfg) <= 0) return error('agotada');
    if (e.pistaRonda === e.sec.length) return error('ronda');
    if (!(monedas >= cfg.pista.monedas)) return error('monedas');
    return ok();
  }
  // lo que cambia al usarla: apunta la ronda de la primera ayuda, una menos, gastada en esta ronda, y la melodía se enseña otra vez (tu turno empieza de cero)
  const trasPista = e => Object.freeze({ pistas: (e.pistas || 0) + 1, pistaRonda: e.sec.length, ayudaEn: e.ayudaEn || e.sec.length, fase: 'mira', paso: 0, sigue: 0 });
  // el cobro de la partida cuando se cobra dos veces (al fallar y al acabar tras seguir): el récord vale si lo fue alguna vez y las
  // monedas se suman
  const sumaCobro = (a, b) => Object.freeze(a ? { nuevo: a.nuevo || b.nuevo, monedas: a.monedas + b.monedas, lleno: b.lleno } : { ...b });

  return Object.freeze({ elige, puedeSeguir, trasSeguir, pistasQuedan, hayPista, puedePista, trasPista, sumaCobro, DIFICULTADES, dificultad, ajustesDe, paso, tocaPista, formaDe, mascara, crece, puesto, nota, traduce, instrumento, abiertos, mundoValido, recordDe, conRecord, conMarca, rondasLimpias });
})();

;
// Fans of Pop · MEMORIA (fase 4 de la propuesta, 30-10-2026): el «Simón dice» del pop-it. Las burbujas se hunden en orden, cada
// una con su nota, y hay que repetir la melodía tocándolas igual. Cada ronda añade una burbuja más y la melodía va un poco más
// deprisa. Un fallo acaba la partida.
// Tarea #141 (fase 1, ADR 215): antes de jugar se elige el MUNDO (su fondo, su estilo y su instrumento: js/modos/memoria/memoria-elige.js) y la
// DIFICULTAD (Fácil, Normal o Difícil); el tablero CRECE con las rondas (3x3, 4x4 y la forma del mundo). Las reglas puras están en
// js/modos/memoria/memoria-reglas.js (PP_MEM_R) y los instrumentos en js/modos/memoria/memoria-instrumentos.js.
// Se juega gratis (no gasta corazones) y guarda el récord de cada dificultad (Normal en SAVE.memoria.record, el de la clasificación;
// Fácil y Difícil en SAVE.memoria.records). Premio diario en monedas según la ronda a la que llegues (PP_CFG.memoria): cada día se
// cobra solo lo que mejora tu mejor ronda de HOY, así repetir no da monedas sin fin.
// Fase 2 (ADR 216, js/modos/memoria/memoria-ayudas.js): tras fallar se puede SEGUIR una vez (monedas o anuncio; tarea 419) y en tu turno hay «Repetir melodía»
// (monedas, contadas); una partida `limpio` no tiene ninguna de las dos.
// El reloj de la melodía avanza con el bucle (ppMemAvanza), no con setTimeout: así la pausa la congela de verdad.
'use strict';
let PP_MEM = null;   // { T, mundo, aj (ajustes de la dificultad), limpio, reto (el reto del día: { dia, azar, mejor, monedas, nuevo } o null), azar, seguido, pistas, pistaRonda, cobro, sec: [], paso, fase: 'mira' | 'toca' | 'bien' | 'fin', reloj, sigue, espera, luces: {i: segundos}, brillos: {i: 0..1} }
// la nota de la burbuja i del tablero T: de grave (arriba a la izquierda) a aguda (abajo a la derecha), en la pentatónica
const ppMemNota = (T, i) => PP_MEM_R.nota(PP_MEM_R.puesto(T.mask, i), T.mask.reduce((a, v) => a + v, 0));
// el tablero de la ronda r en el mundo m (con su estilo: T.d.mundo)
function ppMemTablero(m, r) {
  const C = PP_CFG.memoria, { lado, mask } = PP_MEM_R.mascara(PP_MEM_R.formaDe(C, PP_FORMAS, PP_FORMAS_MUNDO, m, r));
  return ppNuevoTablero({ g: 0, mundo: m, lado, mask, need: mask.slice(), opt: [], limite: 99, amigos: 0, jefe: false }, { equipo: [] });
}
// `limpio`: sin seguir ni repetir melodía (para un duelo contra gente). `reto`: el reto del día (js/modos/reto/reto-dia.js), { dia, azar }: la
// melodía sale de su azar con semilla (la misma para todos), siempre limpio, y al acabar cobra el reto y no el Memoria de siempre
function ppNuevaMemoria(mundo = SAVE.memoria.mundo || 0, dif = SAVE.memoria.dif, { limpio = false, reto = null } = {}) {
  if (PP_CARGA.espera(PP_CARGA.deMundo(mundo), () => ppNuevaMemoria(mundo, dif, { limpio, reto }))) return;   // fondo, flotantes y burbujas de su mundo (js/comun/partida/carga-dibujos.js)
  const T = ppMemTablero(mundo, 1);
  PP_MEM = { T, mundo, aj: PP_MEM_R.ajustesDe(PP_CFG.memoria, dif), limpio: limpio || !!reto, reto, azar: reto ? reto.azar : Math.random, seguido: false, ayudaEn: 0, pistas: 0, pistaRonda: 0, cobro: null, sec: [], paso: 0, fase: 'bien', reloj: 0.9, sigue: 0, espera: 0, luces: {}, brillos: {} };
  ppIrA('memoria'); ppFxEntraSala(T);
  ppTutorial(PP_MEM.aj.luces ? 'memoria' : 'memoriaDificil');   // sin luces (Difícil) no se ve hundirse: Lola lo explica (tarea 423)
  ppMemRonda();
}
// una ronda nueva: si toca, el tablero crece (la melodía pasa a las burbujas del mismo sitio); luego una burbuja más (nunca la
// misma dos veces seguidas, que no se ve) y Lola la enseña
function ppMemRonda() {
  const M = PP_MEM, r = M.sec.length + 1;
  let respiro = M.sec.length ? 0.7 : 1.1;   // un respiro antes de empezar a enseñar
  if (M.reto && M.sec.length) PP_RETO.ronda(M, M.sec.length);   // en el reto, cada ronda superada ya cuenta (js/modos/reto/reto-dia.js)
  if (M.sec.length && PP_MEM_R.crece(PP_CFG.memoria, r)) { ppMemCrece(r); respiro = 1.6; }
  M.sec.push(PP_MEM_R.elige(M.T.mask, M.sec[M.sec.length - 1], M.azar())); M.paso = 0; M.sigue = 0; M.fase = 'mira';
  M.reloj = respiro;
}
// el tablero crece: uno nuevo, la melodía en su sitio y un aviso
function ppMemCrece(r) {
  const M = PP_MEM, viejo = M.T.n;
  M.T = ppMemTablero(M.mundo, r); M.luces = {}; M.brillos = {};
  M.sec = PP_MEM_R.traduce(M.sec, viejo, M.T.mask, M.T.n);
  ppFxEntraSala(M.T); play('ppSala');
  ppFlota(tr('¡El tablero crece!'), 270, ppGeom(M.T.n).y - 30, '#ffd64a');
}
// una burbuja de la melodía: suena su nota con el instrumento del mundo y, si `ver`, se hunde (pop) y brilla; vuelve a subir sola
function ppMemLuz(i, dur, ver = true) {
  const M = PP_MEM, T = M.T;
  ppInstrumento(PP_MEM_R.instrumento(PP_CFG.memoria, M.mundo), ppMemNota(T, i), 0.13);
  if (!ver) return;   // Difícil: la melodía solo se oye
  ppPlop(PP_PENTA[i % PP_PENTA.length]);
  T.up[i] = 0; M.luces[i] = dur; M.brillos[i] = 1;
  PP_FX.celdas[i] = { t: 0, dir: 'pop', demora: 0 };
  ppVibra(10);
  const [cx, cy] = ppCentro(ppGeom(T.n), i);
  for (let k = 0; k < 6; k++) { const a = rand(0, Math.PI * 2), v = rand(70, 200); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rand(3, 6), t: 0, vida: rand(0.3, 0.5), col: ppColorBurbuja(i, T.n, 10) }); }
}
// las luces y los brillos se apagan con el tiempo
function ppMemApaga(M, dt) {
  for (const k in M.brillos) M.brillos[k] = Math.max(0, M.brillos[k] - dt * 2.2);
  for (const k in M.luces) {
    M.luces[k] -= dt;
    if (M.luces[k] <= 0) { delete M.luces[k]; M.T.up[k] = 1; PP_FX.celdas[k] = { t: 0, dir: 'sube', demora: 0 }; }
  }
}
// el reloj de la melodía (lo llama el bucle si no hay pausa)
function ppMemAvanza(dt) {
  const M = PP_MEM; if (!M) return;
  ppMemApaga(M, dt);
  if (M.fase === 'mira') ppMemEnsena(M, dt);
  else if (M.fase === 'toca') ppMemDuda(M, dt);
  else if (M.fase === 'bien') { M.reloj -= dt; if (M.reloj <= 0 && M.sec.length) ppMemRonda(); }
  ppMemPistaBoton();   // «Repetir melodía» sale y se va con tu turno (js/modos/memoria/memoria-ayudas.js)
}
// Lola enseña la melodía, una burbuja cada paso
function ppMemEnsena(M, dt) {
  M.reloj -= dt; if (M.reloj > 0) return;
  const p = PP_MEM_R.paso(PP_CFG.memoria, M.aj.id, M.sec.length);
  if (M.sigue < M.sec.length) { ppMemLuz(M.sec[M.sigue], p * 0.6, M.aj.luces); M.sigue++; M.reloj = p; }
  else { M.fase = 'toca'; M.paso = 0; M.espera = 0; }
}
// Fácil: si dudas demasiado, la buena brilla un momento; en el reto, cuenta para el combo
function ppMemDuda(M, dt) {
  M.espera += dt;
  if (M.reto) PP_RETO_COMBO.duda(M);   // en el reto, pararte corta el combo (js/modos/reto/reto-combo.js)
  if (PP_MEM_R.tocaPista(M.aj, M.espera)) { M.brillos[M.sec[M.paso]] = 1; M.espera = 0; }
}
// tu toque: la siguiente de la melodía o se acaba
function ppMemToque(i) {
  const M = PP_MEM; if (!M || M.fase !== 'toca' || i < 0 || !M.T.mask[i]) return;
  ppLolaToque(); M.espera = 0;
  if (i !== M.sec[M.paso]) { ppMemFin(i); return; }
  ppMemLuz(i, 0.22); M.paso++;
  if (M.paso === M.sec.length) {
    M.fase = 'bien'; M.reloj = 1.0; ppMemPistaBoton();
    const [cx] = ppCentro(ppGeom(M.T.n), i);
    ppFlota(M.sec.length % 5 === 0 ? tr('¡Increíble!') : tr('¡Bien!'), cx > 270 ? 340 : 200, ppGeom(M.T.n).y - 30, '#ffd64a');
    setTimeout(() => { if (PP_MEM === M) play('ppSala'); }, 250);
  }
}
// el récord de la dificultad y las monedas de hoy al acabar con `rondas`. Se cobra en cada fallo (si sales en la ventana de seguir no
// pierdes nada) y M.cobro lleva la suma de la partida: la partida cuenta una vez y las monedas solo pagan lo que mejora
function ppMemCobra(M, rondas) {
  const S = SAVE.memoria, C = PP_CFG.memoria, r = PP_MEM_R.conRecord(S, M.aj.id, rondas);
  Object.assign(S, r.cambios, PP_MEM_R.conMarca(S, M.aj.id, PP_MEM_R.rondasLimpias(M, rondas)));   // al ranking, solo sin ayudas (tarea 439)
  if (!M.cobro) S.partidas++;
  // el premio de hoy: solo lo que mejora tu mejor ronda del día, hasta el tope
  if (S.dia !== ppHoy()) { S.dia = ppHoy(); S.hoy = 0; }
  const cobra = n => Math.min(C.tope, n * C.porRonda);
  const monedas = Math.max(0, cobra(rondas) - cobra(S.hoy));
  if (rondas > S.hoy) S.hoy = rondas;
  SAVE.monedas += monedas;
  ppGuarda(); ppSubeMarcas();
  M.cobro = PP_MEM_R.sumaCobro(M.cobro, { nuevo: r.nuevo, monedas, lleno: cobra(S.hoy) >= C.tope });
  return M.cobro;
}
// un fallo: la burbuja buena parpadea para que veas cuál era, y sale la ventana de seguir (una vez por partida) o el resultado
function ppMemFin(mala) {
  const M = PP_MEM; M.fase = 'fin'; ppMemPistaBoton();
  M.brillos[M.sec[M.paso]] = 1; M.falla = mala;
  PP_FX.temblor = Math.max(PP_FX.temblor, 0.5); ppVibra([30, 40, 30]);
  play('ppDano');
  const rondas = M.sec.length - 1;
  if (M.reto) { setTimeout(() => { if (PP_MEM === M) PP_RETO.fin(M, rondas); }, 1300); return; }   // el reto cobra lo suyo (js/modos/reto/reto-dia.js)
  const cobro = ppMemCobra(M, rondas);
  setTimeout(() => {
    if (PP_MEM !== M) return;
    if (PP_MEM_R.puedeSeguir(M, PP_CFG.memoria)) ppMemOfreceSeguir(M, rondas); else ppMemResultado(M, rondas, cobro);
  }, 1300);
}
// la ventana del resultado
function ppMemResultado(M, rondas, { nuevo, monedas, lleno }) {
  const S = SAVE.memoria, record = nuevo && rondas > 0;
  if (record) play('ppVictoria');
  const premio = monedas ? `<p class="pp-premio">+${ppMonedasHtml(monedas)}</p>`
    : lleno ? `<p class="pp-sub">${tr('Hoy ya tienes todas las monedas de Memoria. ¡Vuelve mañana!')}</p>`
      : rondas ? `<p class="pp-sub">${tr('Pasa de la ronda {n} y ganas más monedas.', { n: S.hoy })}</p>` : '';
  const t = ppAbre(`<h2>${record ? tr('¡Récord nuevo!') : tr('¡Uy, esa no era!')}</h2>
    <p class="pp-sub">${rondas === 1 ? tr('Has repetido 1 melodía.') : tr('Has repetido {n} melodías.', { n: rondas })}</p>
    ${premio}
    <p class="pp-sub">${tr('Tu récord en {dif}: {n}', { dif: tr(PP_MEM_DIF_NOMBRE[M.aj.id]), n: PP_MEM_R.recordDe(S, M.aj.id) })}</p>${ppMemNotaRanking(M, rondas)}`);
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', () => { ppCierra(); ppNuevaMemoria(M.mundo, M.aj.id); }));
  t.appendChild(ppBoton(tr('Cambiar tablero'), 'pp-btn2 pp-sec', () => { ppCierra(); ppEligeMemoria(); }));
  t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-azul', () => { ppCierra(); ppSalMemoria(); }));
}
// si hubo ayudas en Normal (la que va al ranking), se dice que esas rondas no suben (tarea 439)
const ppMemNotaRanking = (M, rondas) => (PP_MEM_R.dificultad(M.aj.id) === 'normal' && PP_MEM_R.rondasLimpias(M, rondas) < rondas
  ? `<p class="pp-sub"><small>${tr('Las rondas con ayuda no suben al ranking.')}</small></p>` : '');
function ppSalMemoria() { PP_MEM = null; ppIrA('titulo'); }
/* ---------- dibujo ---------- */
function ppPintaMemoria(c, t) {
  const M = PP_MEM, T = M.T, g = ppGeom(T.n), MD = PP_MEDIDOR;   // el medidor por partes del panel DEV (js/pruebas/medidor-partes.js)
  c.save(); if (PP_FX.temblor > 0) c.translate(rand(-1, 1) * PP_FX.temblor * 5, rand(-1, 1) * PP_FX.temblor * 5);
  if (MD.pinta('fondo')) ppPintaFondo(c, PP_MUNDOS[M.mundo].fondo, t);
  MD.marca('fondo');
  if (MD.pinta('marcador')) ppMemPintaCabecera(c, M);
  MD.marca('marcador');
  if (MD.pinta('efectos')) ppMemPintaBrillos(c, M, g);   // los halos de las que suenan, con los efectos
  MD.marca('efectos');
  ppPintaTablero(c, T, t);   // marca él la bandeja, las burbujas y la arcoíris
  if (M.fase === 'fin') {
    const parpa = Math.sin(t * 14) > 0;
    const [bx, by] = ppCentro(g, M.sec[M.paso]);
    c.save(); c.lineWidth = 7; c.strokeStyle = parpa ? '#ffd64a' : '#fff'; c.beginPath(); c.arc(bx, by, g.celda * 0.46, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  if (MD.pinta('marcador')) ppMemPintaPie(c, M, g);
  MD.marca('marcador');
  if (MD.pinta('efectos')) ppPintaEfectos(c, t);
  MD.marca('efectos');
  c.restore();
}
// arriba: la ronda, el récord de esta dificultad y qué toca hacer
function ppMemPintaCabecera(c, M) {
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.roundRect(20, 18, 500, 170, 24); c.fill();
  ppBarraRecursos(c, 'memoria', 270, 54);   // arriba y centrada, la barra de monedas y perlas (tarea #373, js/comun/pantallas/barra-recursos.js); la pausa, a su derecha
  ppTitulo(c, M.reto ? tr('RETO DEL DÍA') : tr('MEMORIA'), 270, 118, 44);
  ppTexto(c, tr('Ronda {n}', { n: M.sec.length }), 140, 164, 28, '#fff', 'center', '#c43a84');
  const marca = M.reto ? tr('Hoy: {n}', { n: M.reto.mejor }) : tr('Récord: {n}', { n: PP_MEM_R.recordDe(SAVE.memoria, M.aj.id) });
  ppTexto(c, marca, 400, 164, 28, '#fff', 'center', '#3a6ab8');
  if (M.reto) PP_RETO_COMBO.pinta(c, M);   // la chapa del combo y su barrita (js/modos/reto/reto-combo.js)
}
// el halo de cada burbuja que suena (y la buena que parpadea al fallar o como pista)
function ppMemPintaBrillos(c, M, g) {
  for (const k in M.brillos) {
    const b = M.brillos[k]; if (b <= 0.01) continue;
    const [cx, cy] = ppCentro(g, +k);
    c.save(); c.globalAlpha = b * 0.75; c.fillStyle = ppColorBurbuja(+k, M.T.n, 30);
    c.beginPath(); c.arc(cx, cy, g.celda * (0.5 + (1 - b) * 0.25), 0, Math.PI * 2); c.fill(); c.restore();
  }
}
// abajo: qué hacer ahora, y los puntitos de la melodía (cuántas llevas)
function ppMemPintaPie(c, M, g) {
  const txt = { mira: M.aj.luces ? tr('Mira y escucha…') : tr('Escucha bien…'), toca: tr('¡Te toca! Repite la melodía'), bien: tr('¡Muy bien!') }[M.fase] || tr('¡Uy! Era esta');
  ppTexto(c, txt, 270, g.y + g.lado + 56, 30, M.fase === 'toca' ? '#ffd64a' : '#fff', 'center', '#c43a84');
  const n = M.sec.length, paso = Math.min(22, 440 / Math.max(1, n)), x0 = 270 - ((n - 1) * paso) / 2, y = g.y + g.lado + 100;
  for (let k = 0; k < n; k++) {
    const hecho = M.fase === 'toca' ? k < M.paso : M.fase === 'mira' ? k < M.sigue : M.fase === 'bien';
    c.beginPath(); c.arc(x0 + k * paso, y, Math.min(8, paso * 0.38), 0, Math.PI * 2);
    c.fillStyle = hecho ? '#ffd64a' : 'rgba(255,255,255,0.75)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c43a84'; c.stroke();
  }
}

;
// Fans of Pop · MEMORIA, LAS AYUDAS (tarea #141 fase 2, ADR 216): la ventana «¡Casi!» para SEGUIR tras fallar (una vez por partida,
// con monedas o viendo un anuncio; la misma ronda se enseña otra vez) y el botón «Repetir melodía» de tu turno (#pp-mem-pista, bajo el
// tablero: con monedas, una vez por ronda y PP_CFG.memoria.pista.porPartida por partida; en Difícil se repite solo el sonido, como la
// melodía). Cuándo se puede cada cosa lo dicen las reglas (PP_MEM_R, js/modos/memoria/memoria-reglas.js); una partida `limpio` no tiene ninguna.
// Las dos se pagan con monedas, nunca con perlas (Pepins, tarea 419): se cobran con ppCobra (js/comun/tienda/monedero.js); si no llegan, SEGUIR sale
// apagado con lo que falta (ppBotonPrecio) y «Repetir melodía» lo dice al tocarlo. El anuncio es voluntario (ppVerAnuncio).
'use strict';
/* ---------- seguir tras fallar ---------- */
// el fallo ya está cobrado (ppMemCobra): «Terminar» enseña el resultado con lo que lleva la partida
function ppMemOfreceSeguir(M, rondas) {
  if (PP_MEM !== M) return;
  const t = ppAbre(`<h2>${tr('¡Casi!')}</h2><p class="pp-sub">${tr('Sigue en la ronda {n}: Lola te repite la melodía.', { n: M.sec.length })}</p>
    <p class="pp-sub">${tr('Solo una vez por partida.')}${PP_MEM_R.dificultad(M.aj.id) === 'normal' ? ' ' + tr('Lo que hagas al seguir no sube al ranking.') : ''}</p><p class="pp-sub">${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas || 0, 26)}</p>`);
  t.appendChild(ppBotonPrecio(tr('SEGUIR'), PP_CFG.memoria.seguir.monedas, 'pp-btn', () => ppMemSigueConMonedas(M)));
  if (ppHayAnuncios()) t.appendChild(ppMemBotonAnuncio(M));
  t.appendChild(ppBoton(tr('Terminar'), 'pp-btn2 pp-azul', () => ppMemResultado(M, rondas, M.cobro)));
}
// se apaga al primer toque (un doble toque no abre dos anuncios); si no se ve entero, vuelve a encenderse
function ppMemBotonAnuncio(M) {
  const b = ppBoton(tr('VER ANUNCIO: SEGUIR'), 'pp-btn2 pp-sec', () => {
    if (b.disabled) return;
    b.disabled = true;
    ppVerAnuncio('pop-memoria', () => ppMemSigue(M), () => { b.disabled = false; });
  });
  return b;
}
// SEGUIR pagando: se cobra solo si de verdad se puede seguir (si no, no se pierden las monedas)
function ppMemSigueConMonedas(M) {
  if (PP_MEM !== M || !PP_MEM_R.puedeSeguir(M, PP_CFG.memoria) || !ppCobra(PP_CFG.memoria.seguir.monedas)) return;
  ppMemSigue(M);
}
// la partida sigue: la burbuja buena deja de parpadear y Lola enseña otra vez la melodía de esta ronda
function ppMemSigue(M) {
  if (PP_MEM !== M || !PP_MEM_R.puedeSeguir(M, PP_CFG.memoria)) return;
  ppCierra();
  Object.assign(M, PP_MEM_R.trasSeguir(M));
  M.reloj = 1.1; M.espera = 0; M.falla = undefined; M.brillos = {};
  ppFlota(tr('¡Sigues!'), 270, ppGeom(M.T.n).y - 30, '#ffd64a'); play('ppPremio');
}
/* ---------- repetir la melodía ---------- */
// el botón sale y se va con tu turno; se repinta solo cuando cambia lo que enseña (lo llaman ppMemAvanza y ppIrA)
function ppMemPistaBoton() {
  const b = $pp('#pp-mem-pista'); if (!b) return;
  const M = PP_MEM, C = PP_CFG.memoria, ver = PP_PANT.actual === 'memoria' && !!M && PP_MEM_R.hayPista(M, C);
  const quedan = ver ? PP_MEM_R.pistasQuedan(M, C) : 0, marca = ver ? String(quedan) : '';
  b.hidden = !ver;
  if (!ver) { b.dataset.marca = ''; return; }   // al volver a salir se repinta (por si cambió el idioma o el precio en euros)
  if (b.dataset.marca === marca) return;
  b.dataset.marca = marca;
  b.innerHTML = `<span>${tr('Repetir melodía')} · ${ppMonedasHtml(C.pista.monedas, 24)}</span><small>${quedan === 1 ? tr('Te queda 1') : tr('Te quedan {n}', { n: quedan })}</small>`;
  b.onclick = () => { play('select'); ppMemPista(); };
}
// pulsar «Repetir melodía»: si no llegan las monedas, se dice cuántas faltan (las monedas no se compran: ADR 004)
function ppMemPista() {
  const M = PP_MEM, C = PP_CFG.memoria; if (!M || PP_PANT.pausa) return;
  const r = PP_MEM_R.puedePista(M, SAVE.monedas || 0, C);
  if (!r.ok && r.error === 'monedas') { ppMemFaltanMonedas(M, C.pista.monedas); return; }
  if (!r.ok || !ppCobra(C.pista.monedas)) return;
  Object.assign(M, PP_MEM_R.trasPista(M));
  M.reloj = 0.6; M.espera = 0;
  play('ppPremio'); ppMemPistaBoton();
}
// sin monedas para repetir: un aviso flotante encima del tablero con las que faltan
function ppMemFaltanMonedas(M, precio) {
  ppFlota(tr('Te faltan {n} monedas', { n: precio - (SAVE.monedas || 0) }), 270, ppGeom(M.T.n).y - 30, '#ff8fb8');
}

;
// Fans of Pop · MEMORIA, ELEGIR TABLERO Y DIFICULTAD (tarea #141 fase 1, ADR 215): la ventana que sale al tocar MEMORIA en la portada.
// Arriba, los mundos (cada uno con un dibujito de su tablero grande, su nombre y su instrumento; los que aún no has alcanzado en el
// camino, apagados con candado y el nivel en que se abren); abajo, Fácil, Normal y Difícil con su récord; y JUGAR o VOLVER.
// Lo último elegido se recuerda en SAVE.memoria.mundo y SAVE.memoria.dif. Las reglas, en js/modos/memoria/memoria-reglas.js.
'use strict';
const PP_MEM_DIF_NOMBRE = Object.freeze({ facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' });
// el nivel al que ha llegado el camino (desde 0)
const ppMemNivelCamino = () => (SAVE.run && SAVE.run.v === 2 ? SAVE.run.nivel || 0 : 0);
// el dibujito del tablero grande del mundo m: sus burbujas, del color de su fila
function ppMemMiniatura(m) {
  const C = PP_CFG.memoria, forma = PP_MEM_R.formaDe(C, PP_FORMAS, PP_FORMAS_MUNDO, m, C.crece.forma), n = forma.length;
  const celdas = forma.join('').split('').map((ch, i) => (ch === '#' ? `<i style="background:${ppColorBurbuja(i, n)}"></i>` : '<b></b>')).join('');
  return `<span class="pp-mem-mini" style="grid-template-columns:repeat(${n},1fr)">${celdas}</span>`;
}
// la ficha de un mundo (un botón); cerrada, con candado
function ppMemFichaMundo(m, abierto) {
  const M = PP_MUNDOS[m], im = PP_IMG[M.fondo], b = document.createElement('button');
  b.type = 'button'; b.className = 'pp-mem-mundo' + (abierto ? '' : ' pp-cerrado'); b.disabled = !abierto; b.dataset.mundo = m;
  if (im && im.src) b.style.backgroundImage = `url("${im.src}")`;
  const instr = PP_INSTRUMENTOS[PP_MEM_R.instrumento(PP_CFG.memoria, m)];
  b.innerHTML = `${ppMemMiniatura(m)}<span class="pp-mem-nom">${ppEsc(tr(M.nombre))}</span><span class="pp-mem-ins">${ppEsc(tr(instr.nombre))}</span>`
    + (abierto ? '' : `<span class="pp-candado"><i></i>${tr('Nivel {n}', { n: ppInicioMundo(m) + 1 })}</span>`);
  return b;
}
// el botón de una dificultad, con su récord
function ppMemBotonDif(id) {
  const b = ppBoton('', 'pp-btn2 pp-sec pp-mem-dif', () => {});
  b.dataset.dif = id;
  b.innerHTML = `${ppEsc(tr(PP_MEM_DIF_NOMBRE[id]))}<small>${ppEsc(tr('Récord: {n}', { n: PP_MEM_R.recordDe(SAVE.memoria, id) }))}</small>`;
  return b;
}
// marca lo elegido (el borde de la ficha y la dificultad encendida)
function ppMemMarca(t, sel) {
  t.querySelectorAll('.pp-mem-mundo').forEach(b => b.classList.toggle('pp-mem-sel', +b.dataset.mundo === sel.mundo));
  t.querySelectorAll('.pp-mem-dif').forEach(b => b.classList.toggle('pp-mem-sel', b.dataset.dif === sel.dif));
}
function ppEligeMemoria() {
  if (PP_CARGA.espera(['fondos'], ppEligeMemoria)) return;   // la muestra de cada mundo es su fondo (js/comun/partida/carga-dibujos.js)
  const abiertos = PP_MEM_R.abiertos(ppMemNivelCamino(), PP_MUNDOS.map(M => M.niveles));
  const sel = { mundo: PP_MEM_R.mundoValido(SAVE.memoria.mundo || 0, abiertos), dif: PP_MEM_R.dificultad(SAVE.memoria.dif) };
  const t = ppAbre(`<h2>${tr('MEMORIA')}</h2><p class="pp-sub">${tr('Elige tablero y dificultad')}</p>`, true);
  t.classList.add('pp-mem-pantalla');   // a pantalla completa (Pepins, 25-11-2026: «sale una pantalla muy pequeña»)
  const rejilla = document.createElement('div'); rejilla.className = 'pp-mem-mundos';
  abiertos.forEach((si, m) => {
    const b = ppMemFichaMundo(m, si);
    b.onclick = () => { play('select'); sel.mundo = m; ppMemMarca(t, sel); };
    rejilla.appendChild(b);
  });
  const difs = document.createElement('div'); difs.className = 'pp-fila pp-mem-difs';
  for (const id of PP_MEM_R.DIFICULTADES) {
    const b = ppMemBotonDif(id);
    b.onclick = () => { play('select'); sel.dif = id; ppMemMarca(t, sel); };
    difs.appendChild(b);
  }
  t.appendChild(PP_RETO.tarjeta());   // el reto del día, arriba (js/modos/reto/reto-dia.js, tarea 367)
  t.append(rejilla, difs);
  t.appendChild(ppBoton(tr('JUGAR'), 'pp-btn', () => {
    Object.assign(SAVE.memoria, { mundo: sel.mundo, dif: sel.dif }); ppGuarda();
    ppCierra(); ppNuevaMemoria(sel.mundo, sel.dif);
  }));
  ppBotonVolver(t, () => { ppCierra(); if (PP_MEM) ppSalMemoria(); }, { tema: 'memoria' });
  ppMemMarca(t, sel);
  const elegida = rejilla.querySelector('.pp-mem-sel'); if (elegida && elegida.scrollIntoView) elegida.scrollIntoView({ block: 'nearest' });
}

;
// Fans of Pop · EL RETO DEL DÍA, LAS REGLAS (dominio; tarea 367, ADR 226): cada día, la misma melodía de Memoria para todos (la semilla
// sale del día), en el mundo del día, en Normal y sin ayudas. 3 intentos al día (PP_CFG.reto): el primero gratis y los otros pagando
// (perlas o un anuncio); al ranking del día solo sube tu mejor ronda en el intento gratis (tarea 439: pagar no da puesto). Monedas por jugar: solo lo que mejora tu mejor de
// hoy, hasta un tope. Funciones puras sobre lo que se les pasa (el día 'AAAA-MM-DD', lo guardado, PP_CFG.reto): sin reloj, azar, SAVE
// ni dibujo. Lo usan js/modos/reto/reto-dia.js y js/modos/memoria/memoria.js.
// El estado de hoy: { dia, jugados (intentos empezados), mejor (la mejor ronda de hoy), gratis (la mejor del intento gratis, la del
// ranking; en lo guardado antes de la tarea 439, lo ya subido), subido (la que ya tiene el servidor),
// cobradas (las monedas del reto ya pagadas hoy; null en lo guardado antes del combo, tarea 395: entonces salen de `mejor`) }.
'use strict';
const PP_RETO_R = (() => {
  const DIA = /^\d{4}-\d{2}-\d{2}$/;
  const MS_DIA = 86400000;
  const ok = x => Object.freeze({ ok: true, ...x });
  const error = motivo => Object.freeze({ ok: false, error: motivo });
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const diaValido = d => typeof d === 'string' && DIA.test(d) && !Number.isNaN(Date.parse(d));

  // la semilla del día: un número de 32 bits sacado del texto del día (FNV-1a), el mismo en todos los móviles
  function semilla(dia) {
    let h = 0x811c9dc5;
    for (const ch of 'pop-reto:' + dia) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  // el mundo del día (de 0 a n-1): un día tras otro se pasa por todos, también por los que aún no has abierto
  const mundo = (dia, n) => {
    const d = Math.round(Date.parse(dia) / MS_DIA);
    return ((d % n) + n) % n;
  };

  // el estado de hoy: lo guardado si es de hoy; si es de otro día o no vale, uno nuevo
  function deHoy(guardado, dia) {
    const g = guardado && typeof guardado === 'object' && guardado.dia === dia ? guardado : {};
    const mejor = entero(g.mejor);
    const cobradas = Number.isFinite(g.cobradas) ? entero(g.cobradas) : null;
    const gratis = Math.min(mejor, entero(g.gratis ?? g.subido));
    return Object.freeze({ dia, jugados: entero(g.jugados), mejor, gratis, subido: Math.min(gratis, entero(g.subido)), cobradas });
  }
  const quedan = (e, cfg) => Math.max(0, cfg.intentos - e.jugados);
  // cómo es el siguiente intento: 'gratis' o 'pago' (con sus perlas); sin ninguno, el fallo 'agotado'
  function siguiente(e, cfg) {
    if (e.jugados < cfg.gratis) return ok({ como: 'gratis' });
    if (e.jugados < cfg.intentos) return ok({ como: 'pago', perlas: cfg.perlas });
    return error('agotado');
  }
  // empezar un intento pagado con `pago` ('perlas' o 'anuncio'; el gratis no lo mira). Fallos: dia, agotado, pago
  function empieza(e, cfg, pago) {
    if (!diaValido(e.dia)) return error('dia');
    const s = siguiente(e, cfg);
    if (!s.ok) return s;
    if (s.como === 'pago' && pago !== 'perlas' && pago !== 'anuncio') return error('pago');
    return ok({ como: s.como, estado: Object.freeze({ ...e, jugados: e.jugados + 1 }) });
  }
  // acabar (o seguir) un intento con `rondas` superadas que suman `puntos` monedas (con su combo, js/modos/reto/reto-combo-reglas.js; sin combo, 2 por
  // ronda): la mejor ronda de hoy y las monedas, que solo pagan lo que mejora tu mejor intento de hoy, hasta el tope. `puntua`: si es el
  // intento gratis, el único que cuenta para el ranking
  function acaba(e, cfg, rondas, puntos = entero(rondas) * cfg.porRonda, puntua = true) {
    const r = entero(rondas), mejor = Math.max(e.mejor, r), gratis = puntua ? Math.max(e.gratis, r) : e.gratis;
    const ya = e.cobradas ?? Math.min(cfg.tope, e.mejor * cfg.porRonda), vale = Math.min(cfg.tope, entero(puntos));
    const cobradas = Math.max(ya, vale);
    return ok({ estado: Object.freeze({ ...e, mejor, gratis, cobradas }), nuevo: r > e.mejor, monedas: cobradas - ya, lleno: cobradas >= cfg.tope });
  }
  // ¿falta subir la del ranking (la del intento gratis) al servidor? Y el estado cuando ya la tiene (o cuando no la quiere: no se vuelve
  // a intentar)
  const pendiente = e => e.gratis > e.subido;
  const trasSubir = (e, rondas) => Object.freeze({ ...e, subido: Math.max(e.subido, Math.min(e.gratis, entero(rondas))) });

  return Object.freeze({ semilla, mundo, diaValido, deHoy, quedan, siguiente, empieza, acaba, pendiente, trasSubir });
})();

;
// Fans of Pop · EL RETO DEL DÍA, EL SERVIDOR (tarea 367, ADR 226; servidor/197-pop-reto-del-dia.sql). Por puertos, sin globales ni DOM:
// · sube(dia, rondas): tu mejor ronda de hoy (pop_reto_marca; el servidor se queda con la mayor) → { ok, puesto, total }.
// · ranking(dia): el ranking de ese día (pop_reto_ranking) → { ok, lista: [los 50 primeros], yo, total }.
// Puertos: rpc(nombre, args) (como CUENTA.rpc) y hay() (¿hay cuenta?). Los fallos son resultados con nombre: sin_cuenta, sin_red y
// no_vale (el servidor no la quiere: día fuera de plazo o marca imposible; no se reintenta).
'use strict';
const PP_RETO_SERVIDOR = Object.freeze({
  crea({ rpc, hay }) {
    const error = motivo => Object.freeze({ ok: false, error: motivo });
    const motivo = e => { const m = String(e && (e.message || e)); return /marca_imposible|dia_no_vale/.test(m) ? 'no_vale' : /sin_sesion/.test(m) ? 'sin_cuenta' : 'sin_red'; };
    async function sube(dia, rondas) {
      if (!hay()) return error('sin_cuenta');
      try {
        const d = (await rpc('pop_reto_marca', { p_dia: dia, p_rondas: rondas })) || {};
        return Object.freeze({ ok: true, puesto: d.puesto || 0, total: d.total || 0 });
      } catch (e) { return error(motivo(e)); }
    }
    async function ranking(dia) {
      if (!hay()) return error('sin_cuenta');
      try {
        const d = (await rpc('pop_reto_ranking', { p_dia: dia })) || {};
        return Object.freeze({ ok: true, lista: d.lista || [], yo: d.yo || null, total: d.total || 0 });
      } catch (e) { return error(motivo(e)); }
    }
    return Object.freeze({ sube, ranking });
  },
});

;
// Fans of Pop · las reglas del COMBO y las FASES del reto del día (dominio; tarea 395, ADR 231). El combo empieza en x1 y sube uno (hasta
// `max`) por cada ronda que repites sin quedarte parado más de `duda` segundos entre nota y nota (también antes de la primera); si te
// paras, vuelve a x1 al momento. Cada ronda paga `porRonda` monedas por su combo. Las fases son bloques de `fase` rondas, solo un aviso.
// Funciones puras sobre lo que se les pasa (el combo, los segundos parado, PP_CFG.reto): sin reloj, azar, SAVE ni dibujo. Lo usa js/modos/reto/reto-dia.js.
'use strict';
const PP_COMBO_R = (() => {
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  // un combo válido: de 1 a max
  const normal = (combo, cfg) => Math.min(cfg.combo.max, Math.max(1, entero(combo)));
  // ¿te has parado demasiado? (`espera`: segundos desde tu último toque o desde que te toca)
  const dudo = (espera, cfg) => Number.isFinite(espera) && espera > cfg.combo.duda;
  // la barrita: lo que queda de 1 (llena, acabas de tocar) a 0 (te has parado demasiado)
  const barra = (espera, cfg) => (Number.isFinite(espera) ? Math.min(1, Math.max(0, 1 - espera / cfg.combo.duda)) : 1);
  // las monedas de una ronda con ese combo
  const paga = (combo, cfg) => cfg.porRonda * normal(combo, cfg);
  // el combo de la ronda siguiente: si dudaste, x1; si no, uno más (hasta max)
  const sigue = (combo, cfg, dudaste) => (dudaste ? 1 : Math.min(cfg.combo.max, normal(combo, cfg) + 1));
  // la fase en la que estás tras `rondas` superadas (la 1 hasta que pasas las primeras `fase`), y si con esa ronda empieza una nueva
  const fase = (rondas, cfg) => Math.floor(entero(rondas) / cfg.fase) + 1;
  const empiezaFase = (rondas, cfg) => entero(rondas) > 0 && entero(rondas) % cfg.fase === 0;

  return Object.freeze({ normal, dudo, barra, paga, sigue, fase, empiezaFase });
})();

;
// Fans of Pop · el COMBO y las FASES del reto del día en la partida (tarea 395, ADR 231; reglas en js/modos/reto/reto-combo-reglas.js). Todo en PP_RETO_COMBO:
// · nuevo(): lo de una partida del reto (va en M.reto): el combo (x1), si ya dudaste en esta ronda y cuántas rondas se han contado.
// · duda(M): cada fotograma de tu turno (js/modos/memoria/memoria.js): si te paras más de la cuenta, el combo vuelve a x1 al momento.
// · cuenta(M, rondas): al superar una ronda, sus monedas con el combo que llevas y el combo de la siguiente; avisa al empezar una fase.
//   Cuenta cada ronda una sola vez (al fallar, js/modos/reto/reto-dia.js vuelve a mirar la última).
// · pinta(c, M): arriba, la chapa del combo (x1 a x3) y la barrita que se vacía mientras dudas, con la fase en la que estás (a la derecha del título).
'use strict';
const PP_RETO_COMBO = (() => {
  const C = () => PP_CFG.reto;
  const COLOR = ['#ffb43a', '#ff8a1f', '#ff4d2e'];   // la chapa: naranja claro (x1), naranja (x2) y rojo fuego (x3)
  const nuevo = () => ({ combo: 1, dudo: false, hechas: 0, puntos: 0 });

  function duda(M) {
    const R = M.reto;
    if (R.dudo || !PP_COMBO_R.dudo(M.espera, C())) return;
    R.dudo = true;
    if (R.combo > 1) { R.combo = 1; ppFlota(tr('Combo perdido'), 270, ppGeom(M.T.n).y - 30, '#ffb43a'); }
  }
  function cuenta(M, rondas) {
    const R = M.reto;
    if (rondas <= R.hechas) return;
    R.puntos += PP_COMBO_R.paga(R.combo, C());
    R.combo = PP_COMBO_R.sigue(R.combo, C(), R.dudo);
    R.dudo = false; R.hechas = rondas;
    // en el centro del tablero: arriba de él ya sale «¡El tablero crece!», que suele tocar en la misma ronda (con su sonido)
    if (PP_COMBO_R.empiezaFase(rondas, C())) { const g = ppGeom(M.T.n); ppFlota(tr('¡Fase {n}!', { n: PP_COMBO_R.fase(rondas, C()) }), 270, g.y + g.lado / 2, '#ffd64a'); }
  }
  // la barrita: llena fuera de tu turno; en tu turno se vacía mientras dudas (vacía si ya dudaste en esta ronda)
  const llena = M => (M.fase !== 'toca' ? 1 : M.reto.dudo ? 0 : PP_COMBO_R.barra(M.espera, C()));
  function pinta(c, M) {
    const R = M.reto, k = PP_COMBO_R.normal(R.combo, C()) - 1, b = llena(M);
    c.save();
    // todo dentro del panel de arriba (hasta y 188): el tablero empieza justo debajo en las pantallas bajas
    c.fillStyle = COLOR[Math.min(k, COLOR.length - 1)]; c.beginPath(); c.roundRect(238, 140, 64, 30, 15); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#7a2a00'; c.stroke();
    ppTexto(c, 'x' + (k + 1), 270, 155, 24, '#fff', 'center', '#7a2a00');
    c.fillStyle = 'rgba(40,20,60,0.45)'; c.beginPath(); c.roundRect(214, 174, 112, 10, 5); c.fill();
    if (b > 0) { c.fillStyle = '#ffd64a'; c.beginPath(); c.roundRect(214, 174, Math.max(10, 112 * b), 10, 5); c.fill(); }
    ppTexto(c, tr('Fase {n}', { n: PP_COMBO_R.fase(R.hechas, C()) }), 462, 118, 22, '#ffd64a', 'center', '#c43a84');
    c.restore();
  }
  return Object.freeze({ nuevo, duda, cuenta, pinta });
})();

;
// Fans of Pop · EL RETO DEL DÍA (tarea 367, ADR 226; reglas en js/modos/reto/reto-dia-reglas.js, servidor en js/modos/reto/reto-dia-servidor.js): cada día la misma
// melodía de Memoria para todos, en el mundo del día, en Normal y sin ayudas, con su ranking del día. Todo en PP_RETO:
// · tarjeta(): la tarjeta dorada de arriba de la pantalla de elegir Memoria (js/modos/memoria/memoria-elige.js): el mundo de hoy, los intentos y el botón
//   del siguiente (gratis; luego perlas o, donde hay anuncios, un anuncio). Antes de cobrar se mira otra vez que el intento siga siendo ese.
// · ronda(M): cada ronda superada guarda ya tu mejor de hoy y sus monedas, con su combo (js/modos/reto/reto-combo.js, tarea 395; desde js/modos/memoria/memoria.js): si sales a medias o se cierra el juego, no se pierde.
// · fin(M, rondas): al fallar, la ventana con tus monedas, tu mejor de hoy y tu puesto (el servidor lo dice al subir).
// · sube(): sube tu marca del ranking (la del intento gratis: los de pago dan monedas pero no puntúan, tarea 439) si el servidor aún no
//   la tiene, con su propio día (una partida que pasa de medianoche cuenta para el día en que empezó); sin red, se queda para luego.
//   ranking(dia): el del día, para su ventana (ppVentanaRankingReto, js/comun/amigos/ranking.js; tarea 411: ya no es una pestaña del ranking).
// El día es el de España con el reloj de confianza (HORA). Lo de hoy se guarda en SAVE.reto. Siempre activo (flag retirado el 01-12-2026).
'use strict';
const PP_RETO = (() => {
  const C = () => PP_CFG.reto;
  const srv = PP_RETO_SERVIDOR.crea({ rpc: (n, a) => CUENTA.rpc(n, a), hay: () => ppHayRanking() });
  let subida = null;   // la subida en marcha (una a la vez)
  const dia = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const estado = () => PP_RETO_R.deHoy(SAVE.reto, dia());
  // lo guardado con su propio día (puede ser el de ayer si la partida pasó de medianoche)
  const guardado = () => (SAVE.reto && PP_RETO_R.diaValido(SAVE.reto.dia) ? PP_RETO_R.deHoy(SAVE.reto, SAVE.reto.dia) : null);

  function sube() {
    if (subida) return subida.then(() => sube());   // tras la que está en marcha, por si ya hay otra marca mejor
    const e = guardado();
    if (!e || !PP_RETO_R.pendiente(e)) return Promise.resolve(null);
    subida = srv.sube(e.dia, e.gratis).then(r => {
      const g = guardado();
      if ((r.ok || r.error === 'no_vale') && g && g.dia === e.dia) { SAVE.reto = PP_RETO_R.trasSubir(g, e.gratis); ppGuarda(); }
      if (r.ok) PP_RANK.datos = {};
      return Object.freeze({ ...r, dia: e.dia });
    }).finally(() => { subida = null; });
    return subida;
  }
  const ranking = d => srv.ranking(d);

  // empezar un intento del día `d` (el de la tarjeta); si ya no es ese día o ese intento, se vuelve a pintar la tarjeta y no se cobra nada
  function sigueSiendo(d, como) {
    const e = estado(), s = PP_RETO_R.siguiente(e, C());
    return e.dia === d && s.ok && s.como === como;
  }
  function juega(d, como, pago) {
    const r = PP_RETO_R.empieza(estado(), C(), pago);
    if (!r.ok || r.estado.dia !== d || r.como !== como) { ppEligeMemoria(); return; }
    SAVE.reto = r.estado; ppGuarda();
    ppCierra();
    ppNuevaMemoria(PP_RETO_R.mundo(d, C().mundos), 'normal', { reto: { dia: d, azar: ppAzar(PP_RETO_R.semilla(d)), puntua: r.como === 'gratis', mejor: r.estado.mejor, gratis: r.estado.gratis, monedas: 0, nuevo: false, ...PP_RETO_COMBO.nuevo() } });
  }
  // el botón de pagar con perlas: mira antes de cobrar; si faltan, la tienda y vuelta a la tarjeta
  function botonPerlas(d, perlas) {
    const paga = () => {
      if (!sigueSiendo(d, 'pago')) { ppEligeMemoria(); return; }
      if (ppPerlas(-perlas, 'reto')) juega(d, 'pago', 'perlas'); else ppFaltanPerlas(perlas, paga, () => ppEligeMemoria());
    };
    const b = ppBoton('', 'pp-btn pp-pago', paga);
    b.innerHTML = `${tr('OTRO INTENTO')} · ${ppPerlasPrecioHtml(perlas, 28)}`;
    return b;
  }
  // el botón del anuncio: se apaga al primer toque (un doble toque no abre dos) y se enciende si no se ve entero
  function botonAnuncio(d) {
    const b = ppBoton(tr('OTRO INTENTO: VER ANUNCIO'), 'pp-btn2 pp-sec', () => {
      if (b.disabled) return;
      if (!sigueSiendo(d, 'pago')) { ppEligeMemoria(); return; }
      b.disabled = true;
      ppVerAnuncio('pop-reto', () => juega(d, 'pago', 'anuncio'), () => { b.disabled = false; });
    });
    return b;
  }
  function botones(caja, e) {
    const s = PP_RETO_R.siguiente(e, C());
    if (!s.ok) { caja.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('¡Ya has jugado los {n} de hoy! Vuelve mañana.', { n: C().intentos })}</p>`); return; }
    if (s.como === 'gratis') { caja.appendChild(ppBoton(tr('JUGAR EL RETO'), 'pp-btn pp-pago', () => juega(e.dia, 'gratis'))); return; }
    caja.insertAdjacentHTML('beforeend', `<p class="pp-sub"><small>${tr('Los intentos de pago dan monedas, pero no puntúan en el ranking.')}</small></p>`);
    caja.appendChild(botonPerlas(e.dia, s.perlas));
    if (ppHayAnuncios()) caja.appendChild(botonAnuncio(e.dia));
  }
  const verRanking = () => { ppCierra(); if (PP_MEM) ppSalMemoria(); ppVentanaRankingReto(dia(), () => { ppCierra(); ppEligeMemoria(); }); };
  function tarjeta() {
    const e = estado(), m = PP_RETO_R.mundo(e.dia, C().mundos);
    const caja = document.createElement('div'); caja.className = 'pp-reto';
    const mejor = e.jugados ? ` · ${tr('Tu mejor hoy: {n}', { n: e.mejor })}` : '';
    caja.innerHTML = `<h3>${tr('RETO DEL DÍA')}</h3>
      <p class="pp-sub">${tr('La misma melodía para todos. Mundo de hoy: {m}', { m: tr(PP_MUNDOS[m].nombre) })}</p>
      <p class="pp-sub">${tr('Intentos: {n} de {t}', { n: e.jugados, t: C().intentos })}${mejor}</p>`;
    botones(caja, e);
    caja.appendChild(ppBoton(tr('RANKING DE HOY'), 'pp-btn2 pp-sec', verRanking));
    sube();
    return caja;
  }

  // cada ronda superada (`rondas` hechas): tu mejor de hoy y sus monedas con el combo (js/modos/reto/reto-combo.js), ya guardadas; M.reto lleva lo
  // de esta partida
  function ronda(M, rondas) {
    PP_RETO_COMBO.cuenta(M, rondas);
    const g = PP_RETO_R.deHoy(SAVE.reto, M.reto.dia), r = PP_RETO_R.acaba(g, C(), rondas, M.reto.puntos, M.reto.puntua);
    SAVE.reto = r.estado; SAVE.monedas += r.monedas; ppGuarda();
    Object.assign(M.reto, { mejor: r.estado.mejor, gratis: r.estado.gratis, monedas: M.reto.monedas + r.monedas, nuevo: M.reto.nuevo || r.nuevo, lleno: r.lleno });
  }
  // al fallar: la ventana del final
  function fin(M, rondas) {
    ronda(M, rondas);
    const R = M.reto, nuevo = R.nuevo && rondas > 0;
    if (nuevo) play('ppVictoria');
    const premio = R.monedas ? `<p class="pp-premio">+${ppMonedasHtml(R.monedas)}</p>`
      : R.lleno ? `<p class="pp-sub">${tr('Hoy ya tienes todas las monedas del reto.')}</p>` : '';
    const t = ppAbre(`<h2>${nuevo ? tr('¡Tu mejor marca de hoy!') : tr('¡Uy, esa no era!')}</h2>
      <p class="pp-sub">${rondas === 1 ? tr('Has repetido 1 melodía.') : tr('Has repetido {n} melodías.', { n: rondas })}</p>
      ${premio}<p class="pp-sub pp-reto-puesto">${tr('Tu mejor hoy: {n}', { n: R.mejor })}</p>
      ${R.puntua ? '' : `<p class="pp-sub"><small>${tr('Este intento no puntúa: en el ranking solo cuenta el gratis.')}</small></p>`}`);
    puesto(t.querySelector('.pp-reto-puesto'), R);
    if (PP_RETO_R.quedan(estado(), C()) > 0) t.appendChild(ppBoton(tr('OTRO INTENTO'), 'pp-btn', () => { ppCierra(); ppEligeMemoria(); }));
    t.appendChild(ppBoton(tr('RANKING DE HOY'), 'pp-btn2 pp-sec', verRanking));
    t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-azul', () => { ppCierra(); ppSalMemoria(); }));
  }
  // el puesto de ese día en la ventana del final: tras subir (si hacía falta), lo que diga el ranking
  function puesto(p, R) {
    const pinta = (n, total) => { if (p.isConnected) p.textContent = tr('En el ranking: {n} · puesto {p} de {t}', { n: R.gratis, p: n, t: total }); };
    sube().then(r => {
      if (r && r.ok && r.dia === R.dia) { pinta(r.puesto, r.total); return; }
      if (r && r.error === 'sin_red') { if (p.isConnected) p.textContent = tr('Tu marca se subirá al ranking cuando haya conexión.'); return; }
      if (R.gratis > 0) ranking(R.dia).then(d => { if (d.ok && d.yo) pinta(d.yo.puesto, d.total); });
    });
  }
  window.addEventListener('online', () => setTimeout(sube, 2000));
  return Object.freeze({ dia, tarjeta, ronda, fin, sube, ranking });
})();

;
// Fans of Pop · TEMAS DE LA FRANJA de arriba de las ventanas (tarea 386, Pepins 26-11-2026): cada ventana lleva el dibujo de lo que
// enseña (la Tienda un toldo, el Ranking banderines, los Compañeros un cielo con su nube...). Aquí solo se dice qué temas hay, de
// qué color es su burbuja de cerrar y si el título va en blanco; el dibujo es de css/cabeceras.css. Dominio puro: sin DOM ni reloj.
'use strict';

const PP_CABECERA = (() => {
  // x: color de la burbuja de cerrar ('' = rosa, el de siempre); claro: el título en blanco con borde, porque el fondo es de color
  const tema = (x, claro) => Object.freeze({ x, claro });
  const temas = Object.freeze({
    tienda: tema('oro', false), ofertas: tema('oro', false), pase: tema('oro', true),
    regalo: tema('coral', true), feria: tema('coral', false), mundos: tema('menta', false),
    ranking: tema('naranja', true), duelos: tema('naranja', true),
    memoria: tema('menta', true), opciones: tema('menta', true),
    companeros: tema('', true), amigos: tema('', true), perfil: tema('', true),
  });
  // las clases de la franja y de su burbuja de cerrar para un tema; uno que no existe (o ninguno) da la franja lisa de siempre
  function clases(nombre) {
    const t = Object.hasOwn(temas, nombre) ? temas[nombre] : null;
    if (!t) return Object.freeze({ cab: 'pp-cab', cerrar: 'pp-cerrar' });
    return Object.freeze({
      cab: 'pp-cab pp-cab-' + nombre + (t.claro ? ' pp-cab-claro' : ''),
      cerrar: 'pp-cerrar' + (t.x ? ' pp-x-' + t.x : ''),
    });
  }
  return Object.freeze({ temas, clases });
})();

;
// Fans of Pop · PANTALLAS: qué se ve ahora (portada, camino o nivel), las ventanas en HTML (amigo rescatado, nivel superado,
// descanso, sin corazones, final, cómo se juega) y el TUTORIAL DE LOLA: su bocadillo abajo, que explica los primeros niveles
// paso a paso (Daniel, 30-10-2026: «no tengo ni idea de jugar»). El lienzo pinta detrás; todo esto va en la capa #pp-ui.
'use strict';
const PP_PANT = { actual: 'titulo', pausa: false };
const $pp = s => document.querySelector(s);
function ppIrA(p) {
  if (p !== 'raid' && typeof PP_RAID_PANTALLA !== 'undefined') PP_RAID_PANTALLA.fuera();   // irse a otra pantalla con la raid abierta la cierra (js/modos/raid/adaptadores/pantalla.js)
  PP_PANT.actual = p; PP_PANT.pausa = false;   // cambiar de pantalla acaba con la pausa (reporte 28: si no, el nivel se quedaba congelado)
  if (p !== 'sala' && p !== 'duelo') ppCortCancela();   // salir del nivel durante la cortinilla de un jefe la apaga
  if (p === 'titulo') ppMusica('menu'); else ppMusicaRuta();
  $pp('#pp-titulo').hidden = p !== 'titulo';
  if (p !== 'sala' && p !== 'duelo' && p !== 'memoria') ppLolaCierra();
  if (p !== 'duelo' && p !== 'sala') $pp('#pp-listo').hidden = true;
  if (p !== 'mapa') $pp('#pp-presenta').hidden = true;   // la presentación de un mundo es solo del camino (js/comun/mundos/mundo-presenta-juego.js)
  $pp('#pp-pausa').hidden = p === 'titulo' || p === 'mapa' || p === 'raid';   // en el camino sobra: abajo ya están INICIO y TIENDA (tarea #272)
  $pp('#pp-pausa').classList.toggle('pp-pausa-baja', ppBarraPausaBaja(p));   // en un nivel, bajo la barra (tarea #373, js/comun/pantallas/barra-recursos.js)
  ppBarraAyudas(); ppMemPistaBoton(); ppPintaLateral(); ppPintaCamino();   // la barra de ayudas en los niveles; en el camino, los botones de los lados y la barra de abajo (js/comun/camino/camino-barra.js)
  if (p === 'mapa') { PP_FICHA.alCamino(); setTimeout(ppAlLlegarAlCamino, 400); }   // el camino vuelve a tu nivel (js/comun/mundos/ficha-nivel.js, tarea 447); luego, regalo diario, pack de bienvenida…
  if (p === 'titulo') {
    const hay = !!(SAVE.run && SAVE.run.nivel > 0);
    $pp('#pp-record').textContent = hay ? tr('Vas por el nivel {n}', { n: SAVE.run.nivel + 1 }) : SAVE.estrellas ? tr('Récord: {n} estrellas', { n: SAVE.estrellas }) : tr('Haz pop, rescata amigos');
    $pp('#pp-seguir').hidden = !hay;
    $pp('#pp-jugar').hidden = hay;   // con partida empezada solo sale SEGUIR; EMPEZAR DE NUEVO está en Opciones (Daniel, 02-11-2026)
    $pp('#pp-jugar').textContent = tr('JUGAR');
    ppBarraRotulos();   // la barra de iconos y la fila de Memoria y Ranking (js/comun/pantallas/portada-barra.js, tarea #143)
    ppPerfilBoton();   // PERFIL (js/comun/coleccion/pantalla-perfil.js)
    ppPrimerosPortada();   // #140
    ppCompanerosBoton();   // COMPAÑEROS (js/comun/coleccion/pantalla-album.js)
    ppAmigosBoton();   // AMIGOS (js/comun/amigos/pantalla-amigos.js)
  }
}
function ppAbre(html, ancha = false) { const m = $pp('#pp-modal'), t = $pp('#pp-tarjeta'); t.className = 'pp-tarjeta' + (ancha ? ' pp-ancha' : ''); t.innerHTML = html; m.hidden = false; return t; }
// la pausa dura lo que su ventana: se cierre por donde se cierre, el juego sigue (reporte 28, Daniel 19-11-2026)
// al volver tras cerrar el juego a medias: el corazón se pierde igual (si no, recargar sería un reintento gratis), pero se dice (tarea #185)
function ppVentanaSalioAMedias() {
  const t = ppAbre(`<h2>${tr('¡Saliste a medias!')}</h2><p class="pp-sub">${tr('Saliste a mitad de nivel: pierdes un corazón.')}</p>`);
  t.appendChild(ppBoton(tr('¡VALE!'), 'pp-btn', ppCierra));
}
function ppCierra() { $pp('#pp-modal').hidden = true; PP_PANT.pausa = false; }
function ppBoton(texto, clase, f) { const b = document.createElement('button'); b.type = 'button'; b.className = clase; b.textContent = texto; b.onclick = () => { play('select'); f(); }; return b; }
const ppAlCamino = () => { ppCierra(); ppIrA('mapa'); };
// cerrar o volver, igual en todas las pantallas (tarea 386; antes la flecha de la 346, que flotaba y pisaba títulos, pestañas y
// listas): una franja fija arriba de la ventana `t`, con su fondo, el título en el centro (el <h2> de la ventana, o `op.titulo`) y una
// burbuja con una X a la derecha, que se hunde y hace pop al pulsarla. Lo demás empieza debajo y, al bajar, se esconde bajo la franja
// (css/pop.css, .pp-cab). En una ventana que viene de otra, `f` vuelve un paso atrás. Las preguntas de sí o no (NO, VOLVER) siguen
// con sus botones: son una respuesta.
// `op`: { titulo, izquierda (algo para la izquierda de la franja en vez del dibujo del tema: en Amigos, tus corazones),
//         tema: el de lo que enseña la ventana (PP_CABECERA.temas, js/comun/pantallas/cabecera-temas.js; su dibujo, en css/cabeceras.css) }
function ppBotonVolver(t, f, op = {}) {
  const clases = PP_CABECERA.clases(op.tema);
  const cab = document.createElement('div'); cab.className = clases.cab;
  let h = t.querySelector(':scope > h2');
  if (!h) h = document.createElement('h2');
  if (!h.textContent) h.textContent = op.titulo || '';
  const b = document.createElement('button'); b.type = 'button';
  b.className = clases.cerrar;
  b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 13 35 35M35 13 13 35"/></svg>';
  b.setAttribute('aria-label', tr('VOLVER'));
  b.onclick = () => { play('ppPop', 0); f(); };   // suena como una burbuja del tablero
  let izq = op.izquierda;
  if (izq) izq.classList.add('pp-cab-izq');
  else { izq = document.createElement('span'); izq.className = 'pp-cab-cara'; }
  cab.append(izq, h, b);
  t.classList.add('pp-con-cab');
  t.prepend(cab);
  return b;
}
// un botón turquesa que despliega y pliega una caja con lo menos usado (tarea #246). Se mete en la caja y luego se ponen los dos
function ppPlegado(texto) {
  const caja = document.createElement('div'); caja.className = 'pp-plegado'; caja.hidden = true;
  const boton = ppBoton(texto, 'pp-btn2 pp-sec pp-mas', () => { caja.hidden = !caja.hidden; boton.classList.toggle('pp-abierto', !caja.hidden); });
  return { boton, caja };
}
// las estrellas del nivel en HTML (dibujo de Yoshi si está; si no, una estrella recortada con CSS)
function ppEstrellasHtml(n, total = 3) {
  let h = '<div class="pp-estrellas">';
  for (let k = 0; k < total; k++) h += `<span class="pp-est${k < n ? ' pp-on' : ''}" style="animation-delay:${0.15 + k * 0.18}s">${PP_IMG['i-estrella'] ? `<img src="${PP_LISO ? 'img-liso' : 'img'}/i-estrella.png" alt=""${PP_LISO ? ' style="image-rendering:auto"' : ''}>` : ''}</span>`;
  return h + '</div>';
}
// un icono de Yoshi en HTML (moneda, cofre…); si aún no está, una bolita de color
function ppIcono(k, px, col = '#ffd64a') {
  return PP_IMG[k] ? `<img class="pp-ico" data-i="${k}" src="${PP_LISO ? 'img-liso' : 'img'}/${k}.png" alt="" style="width:${px}px;height:${px}px${PP_LISO ? ';image-rendering:auto' : ''}">`
    : `<span class="pp-ico" data-i="${k}" style="width:${px}px;height:${px}px;background:${col}"></span>`;
}
const ppMonedasHtml = (n, px = 30) => `<span class="pp-precio">${ppIcono('i-moneda', px)}${n}</span>`;
// lo ganado en el nivel: monedas y, si toca, un cofre
function ppPremioHtml(p) {
  if (!p || !(p.monedas || p.cofre)) return '';
  let h = p.monedas ? `<p class="pp-premio">+${ppMonedasHtml(p.monedas)}</p>` : '';
  if (p.cofre) h += `<div class="pp-cofre">${ppIcono('i-cofre', 92, '#ff9ccf')}<p class="pp-sub"><b>${tr('¡Cofre!')}</b> +${ppMonedasHtml(p.cofre)}${p.perlas ? ' +' + ppPerlasHtml(p.perlas) : ''}</p></div>`;
  return h;
}
// un botón con precio en monedas: si no llegan, apagado y con lo que falta
function ppBotonPrecio(texto, precio, clase, f) {
  const b = ppBoton('', clase, () => { if (SAVE.monedas >= precio) f(); });
  b.innerHTML = `${texto} · ${ppMonedasHtml(precio, 28)}`;
  if (SAVE.monedas < precio) { b.disabled = true; b.title = tr('Te faltan {n} monedas', { n: precio - SAVE.monedas }); }
  return b;
}
// la tarjeta de un amigo (dibujo + nombre + lo que hace)
function ppFichaSlime(id, nuevo = false) {
  const d = ppSlimeDe(id), el = document.createElement('div'); el.className = 'pp-slime' + (nuevo ? ' pp-nuevo' : '');
  el.appendChild(ppMiniatura('sl-' + id, 84));
  el.insertAdjacentHTML('beforeend', `<b>${tr(d.nombre)}</b><i>${tr(d.pasiva)}</i><span>${tr(d.texto)}</span>`);
  return el;
}
/* ---------- rescate: elige qué amigo se une ---------- */
function ppVentanaRescate(presos) {
  const t = ppAbreVictoria(`<p class="pp-sub">${presos.length > 1 ? tr('Has rescatado a estos amigos. Elige quién viene contigo:') : tr('¡Has rescatado a un amigo! ¿Viene contigo?')}</p>`, true, undefined, { vuelta: () => ppVentanaRescate(presos) });   // js/comun/victoria/pantalla-victoria.js
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  for (const id of presos) { const f = ppFichaSlime(id, true); f.onclick = () => { play('select'); ppEligeRescate(id); }; fila.appendChild(f); }
  t.appendChild(fila);
  if (presos.length === 1) t.appendChild(ppBoton(tr('¡QUE VENGA!'), 'pp-btn', () => ppEligeRescate(presos[0])));
  else t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Toca una ficha para elegir.')}</p>`);
  t.appendChild(ppBoton(tr('Seguir sin nadie'), 'pp-btn2 pp-volver', ppAlCamino));
}
function ppEligeRescate(id) {
  if (PP_P.equipo.length < ppHuecos()) { ppRecluta(id); ppVentanaBienvenida(id); return; }
  // el equipo está lleno: hay que dejar a uno… o comprar un hueco más con monedas (Daniel, 30-10-2026)
  const precio = ppPrecioHueco();
  const t = ppAbre(`<h2>${tr('Equipo lleno')}</h2><p class="pp-sub">${tr('¿Quién se queda descansando para que venga {n}?', { n: tr(ppSlimeDe(id).nombre) })}</p>`, true);
  ppTutorial('equipoLleno');
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  for (const k of PP_P.equipo) { const f = ppFichaSlime(k); f.onclick = () => { play('select'); ppRecluta(id, k); ppVentanaBienvenida(id); }; fila.appendChild(f); }
  t.appendChild(fila);
  if (precio !== null) {
    t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('O hazle sitio: un hueco más en el equipo, para siempre.')} ${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 26)}</p>`);
    t.appendChild(ppBotonPrecio(tr('HUECO MÁS'), precio, 'pp-btn', () => { if (ppCompraHueco()) { play('ppPremio'); ppRecluta(id); ppVentanaBienvenida(id); } }));
    t.appendChild(ppBotonPerlas(tr('HUECO MÁS'), PP_CFG.perlas.hueco[SAVE.huecos || 0], 'pp-btn2 pp-pago', () => { SAVE.huecos = (SAVE.huecos || 0) + 1; ppGuarda(); play('ppPremio'); ppRecluta(id); ppVentanaBienvenida(id); }, () => ppEligeRescate(id), 'hueco'));
  }
  t.appendChild(ppBoton(tr('Mejor no'), 'pp-btn2 pp-volver', ppAlCamino));
}
function ppVentanaBienvenida(id) {
  const d = ppSlimeDe(id);
  const t = ppAbre(`<h2>${tr('¡{n} viene contigo!', { n: tr(d.nombre) })}</h2>`);
  t.appendChild(ppFichaSlime(id, true));
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', ppAlCamino));
}
function ppVentanaSalaHecha() {
  const t = ppAbreVictoria('', false, undefined, { vuelta: ppVentanaSalaHecha, otraVez: true });   // «a por 3 estrellas», dentro del panel   // estrellas, nota, datos del nivel y monedas (js/comun/victoria/pantalla-victoria.js)
  t.appendChild(ppBoton(tr('¡SIGUIENTE!'), 'pp-btn', ppPrimerosSiguiente));   // #140
}
// sin toques: se ha perdido un corazón (partida.js) y se repite el nivel o se vuelve al camino
function ppVentanaSinToques() {
  const t = ppAbreDerrota(PP_INFINITAS.frase());   // ¡Casi! y cuánto faltaba (js/comun/victoria/pantalla-victoria.js); con infinitos, «no pierdes ninguno» (js/comun/mundos/infinitas.js, tarea 410)
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', ppOtraVez));
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-volver', ppAlCamino));
}
// el jefe de un mundo superado: se abre el siguiente y su modo difícil. `dif`: era el jefe del modo difícil (no se abre nada nuevo).
// `saltado`: era un jefe pendiente (tarea #95): el siguiente ya estaba abierto, no se anuncia otra vez y ¡VAMOS! lleva a su mundo
function ppVentanaMundoNuevo(dif, saltado = false) {
  const d = PP_P.T.d, M0 = PP_MUNDOS[d.mundo], sig = d.mundo + 1;
  let txt;
  if (dif === 2) txt = tr('¡Has ganado el mundo {n} en PESADILLA! Ni el CEO se lo cree.', { n: d.mundo + 1 });
  else if (dif) txt = tr('¡Mundo {n} ganado en difícil! Se abre su PESADILLA: fondo rojo.', { n: d.mundo + 1 });
  else {
    txt = tr('Se abre el difícil de {nombre}: de noche y con menos toques.', { nombre: tr(M0.nombre) });
    if (sig < PP_MUNDOS.length && !saltado) txt = tr('Se abre el mundo {n}: {nombre}.', { n: sig + 1, nombre: tr(PP_MUNDOS[sig].nombre) }) + ' ' + txt;
    else if (!saltado) txt += ' ' + tr('¡Pronto llegan más mundos!');   // el último jefe ya no acaba el camino (Daniel, 30-10-2026): sigues en el mapa con todo
  }
  const t = ppAbreVictoria(`<p class="pp-sub">${txt}</p>${ppHistoriaFinal(dif)}`, false, tr('¡Mundo superado!'), { vuelta: () => ppVentanaMundoNuevo(dif, saltado) });
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', () => { if (!dif) ppMapaVer(saltado ? d.mundo : ppMundoActual(), 0); else if (dif === 1) ppMapaVer(d.mundo, 2); ppAlCamino(); }));   // tras el difícil, directo a su pesadilla
}
// sin corazones: el reloj del siguiente, o llenarlos con monedas o perlas, o un anuncio (js/comun/tienda/tienda.js)
// `vuelta`: adónde se va al llenarlos o al salir (el camino; en el duelo por un compañero escondido, su ventana de reintentar)
function ppVentanaSinCorazones(vuelta = null) {
  const sal = () => { clearInterval(tic); (vuelta || ppAlCamino)(); };
  const t = ppAbre(`<h2>${tr('¡Uy! Sin corazones')}</h2><div class="pp-cofre">${ppIcono('i-vida', 84, '#ff4a6a')}</div><p class="pp-sub" id="pp-reloj"></p><p class="pp-sub">${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 26)}</p>`);
  ppTutorial('sinCorazones');
  const reloj = () => { const el = $pp('#pp-reloj'); if (!el) { clearInterval(tic); return; } el.textContent = ppVidas() > 0 ? tr('¡Ya tienes corazones!') : tr('El siguiente corazón llega en {t}', { t: ppReloj(ppFaltaVida()) }); };
  const tic = setInterval(reloj, 1000); reloj();
  // tarea #246: un rosa (lo gratis), el dorado de perlas y lo demás plegado en «Más opciones»
  const mas = ppPlegado(tr('Más opciones'));
  ppBotonesSinCorazones(t, mas.caja, () => { play('ppPremio'); sal(); }, () => { clearInterval(tic); ppVentanaSinCorazones(vuelta); });
  ppBotonInfinitas(mas.caja, sal);   // corazones infinitos por tiempo (js/comun/tienda/ofertas.js)
  ppBotonPedirCorazones(mas.caja);   // js/comun/amigos/pantalla-corazones.js
  t.append(mas.boton, mas.caja);
  t.appendChild(ppBoton(vuelta ? tr('Volver') : tr('Al camino'), 'pp-btn2 pp-volver', sal));
}
function ppVentanaFin() {
  const P = PP_P;
  const t = ppAbre(`<h2>${tr('¡VICTORIA!')}</h2><p class="pp-sub">${tr('¡Plop! Has ganado todos los mundos. ¡Pronto habrá más!')}</p><p class="pp-sub"><b>${tr('Estrellas: {n}', { n: P.estrellas })}</b>${P.estrellas >= (SAVE.estrellas || 0) && P.estrellas ? ' · ' + tr('¡Nuevo récord!') : ' · ' + tr('Récord: {n}', { n: SAVE.estrellas || 0 })}</p>`, true);
  if (P.rescatados.length) { t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><b>${tr('Rescatados')}</b></p>`); const fila = document.createElement('div'); fila.className = 'pp-fila-slimes pp-mini'; for (const id of P.rescatados) fila.appendChild(ppFichaSlime(id)); t.appendChild(fila); }
  t.appendChild(ppBoton(tr('JUGAR OTRA VEZ'), 'pp-btn', () => { ppCierra(); ppNuevaRuta(); ppIrA('mapa'); }));
  t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-volver', () => { ppCierra(); PP_P = null; ppIrA('titulo'); }));
}
function ppAyuda(alAcabar = ppCierra) {   // alAcabar: adónde se va con ¡ENTENDIDO! (cerrar; desde Opciones vuelve a Opciones)
  const t = ppAbre(`<h2>${tr('Cómo se juega')}</h2>
    <p class="pp-sub">${tr('Toca una burbuja: ella y sus vecinas hacen pop y se hunden.')}</p>
    <p class="pp-sub">${tr('Haz pop en TODAS antes de quedarte sin toques.')}</p>
    <p class="pp-sub">${tr('Las burbujas con nata son dobles: necesitan dos golpes.')}</p>
    <p class="pp-sub">${tr('Más adelante: la cereza pide tres golpes. El hielo, solo si lo tocas. La concha hace pop sin sus vecinas.')}</p>
    <p class="pp-sub">${tr('Y luego: el cohete, al hacer pop, levanta las hundidas de su fila (quítalo pronto). La burbujeante, un cuadrado de 3x3. El pétalo, su columna.')}</p>
    <p class="pp-sub">${tr('Dentro de algunas burbujas hay amigos atrapados: rescátalos y te ayudarán.')}</p>
    <p class="pp-sub">${tr('Fallar cuesta un corazón; vuelve uno cada 30 minutos. Gana al jefe y se abre el difícil.')}</p>${PP_RAID_CAMINO.ayuda()}`, true);
  t.appendChild(ppBoton(tr('¡ENTENDIDO!'), 'pp-btn', () => { alAcabar(); SAVE.ayuda = true; ppGuarda(); }));
}
// las dos barras de volumen de core (OPCIONES.sonido): efectos y música por separado, en Opciones y en la pausa
const ppParVolumen = campo => [() => SAVE[campo], v => { SAVE[campo] = v; ppGuarda(); applyVolume(); }];   // leer y guardar un volumen de SAVE (vol o mus)
const ppBarrasSonido = () => OPCIONES.sonido({ efectos: ppParVolumen('vol'), musica: ppParVolumen('mus') });   // también en Opciones por bloques (js/comun/pantallas/opciones-pantalla.js)
function ppFilasSonido() {
  const l = document.createElement('div'); l.className = 'opt-list';
  l.append(ppBarrasSonido());
  return l;
}
// OPCIONES (Daniel, 31-10-2026; por bloques desde la tarea 430, ADR 240): ppOpciones está en js/comun/pantallas/opciones-pantalla.js
// empezar de nuevo borra el camino: se pregunta antes (las monedas, perlas, ayudas y récords no se pierden)
function ppConfirmaDeNuevo() {
  const t = ppAbre(`<h2>${tr('¿Empezar de nuevo?')}</h2><p class="pp-sub">${tr('Vuelves al nivel 1, sin camino ni equipo. Guardas monedas, perlas y ayudas.')}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('SÍ, DE NUEVO'), 'pp-btn2 pp-sec', () => { ppCierra(); ppEmpieza(false); }));
  col.appendChild(ppBoton(tr('NO, VOLVER'), 'pp-btn', ppOpciones));
}
/* ---------- la pausa ----------
   En un nivel: seguir, salir del nivel (vuelves al camino; si ya has tocado, cuesta un corazón y el nivel se repite entero) o ir
   al menú principal (el camino queda guardado y la portada ofrece SEGUIR). En el camino: seguir o menú principal. Y el sonido. */
// el aviso de salir a medias (ppSalNivel, js/comun/partida/partida.js): con corazones infinitos no se pierde ninguno, y se dice (Pepins, tarea 250)
function ppPausaAviso(T) {
  const companero = ppEscSoloGratis(T);
  if (ppInfinitas()) return companero ? tr('Tienes corazones infinitos: si sales, solo pierdes al compañero.') : tr('Tienes corazones infinitos: si sales, no pierdes ninguno.');
  return companero ? tr('Si sales, pierdes un corazón y al compañero.') : tr('Si sales ahora pierdes un corazón.');
}
// ¿salir del nivel T cuesta algo? Ya has tocado (SAVE.dentro: los niveles gratis no lo marcan) y pierdes un corazón o al compañero
const ppSalirCuesta = T => !!T && !!SAVE.dentro && (!ppInfinitas() || !!ppEscSoloGratis(T));
// doble confirmación al salir (Pepins, tarea 250): si cuesta algo, se pregunta con el aviso; si es gratis, se sale directo
function ppConfirmaSalir(T, salir) {
  if (!ppSalirCuesta(T)) { salir(); return; }
  const t = ppAbre(`<h2>${tr('¿Salir del nivel?')}</h2><p class="pp-sub">${ppPausaAviso(T)}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppQuitaPausa));
  col.appendChild(ppBoton(tr('SÍ, SALIR'), 'pp-btn2 pp-volver', salir));
}
function ppPausa() {
  if (!$pp('#pp-modal').hidden) return;
  const enNivel = PP_PANT.actual === 'sala';
  PP_PANT.pausa = true;
  const t = ppAbre(`<h2>${tr('Pausa')}</h2>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('SEGUIR'), 'pp-btn', ppQuitaPausa));
  if (PP_PANT.actual === 'memoria') col.appendChild(ppBoton(tr('Salir de Memoria'), 'pp-btn2 pp-volver', () => { ppQuitaPausa(); ppSalMemoria(); }));
  if (PP_PANT.actual === 'duelo') col.appendChild(ppBoton(tr('Salir del duelo'), 'pp-btn2 pp-volver', () => { ppQuitaPausa(); ppSalDuelo(); }));
  if (!enNivel) col.appendChild(ppBoton(tr('Tienda'), 'pp-btn2 pp-pago', () => { PP_PANT.pausa = false; ppTienda(null, 'ofertas'); }));
  // salir a medias, si ya has tocado, cuesta un corazón (como en Candy Crush): se avisa en el texto
  if (enNivel && SAVE.dentro) col.insertAdjacentHTML('beforeend', `<p class="pp-sub">${ppPausaAviso(PP_P.T)}</p>`);
  const T = enNivel && PP_P ? PP_P.T : null;   // los dos botones de salir piden confirmación si cuesta (ppConfirmaSalir)
  if (enNivel) col.appendChild(ppBoton(tr('Salir del nivel'), 'pp-btn2 pp-volver', () => ppConfirmaSalir(T, () => { ppQuitaPausa(); ppSalNivel(); PP_P.T = null; ppAlCamino(); })));
  col.appendChild(ppBoton(tr('Menú principal'), 'pp-btn2 pp-volver', () => ppConfirmaSalir(T, () => { ppQuitaPausa(); if (PP_P && PP_P.T) ppSalNivel(); ppGuardaCamino(); PP_P = null; ppIrA('titulo'); })));
  col.appendChild(ppFilasSonido());
}
function ppQuitaPausa() { ppCierra(); }   // cerrar la ventana ya acaba con la pausa (ppCierra)
/* ---------- el tutorial de Lola: en js/comun/pantallas/lola.js ---------- */

;
// Fans of Pop · OPCIONES POR BLOQUES (tarea 430, boceto B de Pepins): qué bloques lleva la ventana de Opciones, con qué filas y en qué orden.
// Solo datos y reglas, sin DOM ni SAVE: la ventana la pinta js/comun/pantallas/opciones-pantalla.js. «empezar» (EMPEZAR DE NUEVO) solo sale con un camino
// empezado, como en la columna de siempre; un bloque que se queda sin filas no sale.
'use strict';
const PP_OPC_BLOQUES = (() => {
  const BLOQUES = Object.freeze([
    { titulo: 'SONIDO', filas: ['sonido', 'vibracion'] },
    { titulo: 'JUEGO', filas: ['idioma', 'ahorro', 'consejos'] },
    { titulo: 'CUENTA', filas: ['cuenta'] },
    { titulo: 'AYUDA Y MÁS', filas: ['ayuda', 'legal', 'empezar'] },
  ]);
  // estado: { caminoEmpezado } → [{ titulo, filas: [id…] }]
  function bloques(estado) {
    const sale = id => id !== 'empezar' || !!(estado && estado.caminoEmpezado);
    return BLOQUES.map(b => ({ titulo: b.titulo, filas: b.filas.filter(sale) })).filter(b => b.filas.length > 0);
  }
  return { bloques };
})();

;
// Fans of Pop · la ventana de OPCIONES por bloques (tarea 430, boceto B de Pepins): Sonido, Juego, Cuenta y «Ayuda y más», con las filas
// comunes de core (OPCIONES de core/js/sistema/opciones-comunes.js, AHORRO y la fila de Cuenta, que trae dentro «Datos de partida anónimos»)
// y el estilo de Pop (css/opciones.css). Qué filas y en qué orden: PP_OPC_BLOQUES (js/comun/pantallas/opciones-bloques.js).
// Es la única ventana de Opciones desde que Pepins la dio por buena (27-11-2026): la columna de botones de antes y su flag «opciones-bloques» ya no están.
// También las dos ventanas que se abren desde aquí: NOVEDADES (la lista NEWS de js/novedades.js) y CRÉDITOS. Las dos vuelven a Opciones.
'use strict';
function ppOpcBotones(...botones) { const d = document.createElement('div'); d.className = 'pp-op-botones'; d.append(...botones); return d; }
const ppOpcBoton = (texto, f, clase = 'pp-sec') => ppBoton(texto, 'pp-btn2 ' + clase, f);
// las páginas legales de la web (privacidad/ y condiciones/), en una pestaña aparte y en el idioma del juego, como las enlaza la fila de Cuenta de core
function ppOpcWeb(pagina) {
  const base = location.pathname.replace(/games\/[^/]*\/.*$/, '');
  window.open(base + pagina + '/?idioma=' + encodeURIComponent(IDIOMA.actual), '_blank', 'noopener');
}
// la fila de Cuenta de core (con «Datos de partida anónimos» dentro); si core no la ha puesto, al menos el interruptor de los datos
function ppOpcCuenta() {
  return OPCIONES.cuenta() || OPCIONES.interruptor(tr('Datos de partida anónimos'), '', () => DATOS.activo(), v => DATOS.poner(v));
}
const PP_OPC_FILAS = {
  sonido: () => ppBarrasSonido(),
  vibracion: () => OPCIONES.interruptor(tr('Vibración'), tr('El móvil tiembla un poco al hacer pop.'), () => !SAVE.sinVibrar, v => { SAVE.sinVibrar = !v; ppGuarda(); }),
  idioma: () => OPCIONES.idioma(),
  ahorro: () => AHORRO.fila(),
  consejos: () => OPCIONES.interruptor(tr('Consejos de Lola'), tr('Lola te explica lo nuevo cuando sale.'), () => !SAVE.sinConsejos, v => { SAVE.sinConsejos = !v; ppGuarda(); }),
  cuenta: ppOpcCuenta,
  ayuda: () => ppOpcBotones(ppOpcBoton(tr('CÓMO SE JUEGA'), () => ppAyuda(ppOpciones)), ppOpcBoton(tr('NOVEDADES'), ppOpcNovedades)),
  legal: () => ppOpcBotones(ppOpcBoton(tr('PRIVACIDAD'), () => ppOpcWeb('privacidad')), ppOpcBoton(tr('CONDICIONES'), () => ppOpcWeb('condiciones')), ppOpcBoton(tr('CRÉDITOS'), ppOpcCreditos)),
  empezar: () => ppOpcBotones(ppOpcBoton(tr('EMPEZAR DE NUEVO'), ppConfirmaDeNuevo, 'pp-op-azul')),
};
function ppOpciones() {
  const t = ppAbre(`<h2>${tr('Opciones')}</h2>`);
  const caja = document.createElement('div'); caja.className = 'pp-op'; t.appendChild(caja);
  for (const b of PP_OPC_BLOQUES.bloques({ caminoEmpezado: !!(SAVE.run && SAVE.run.nivel > 0) })) {
    const h = document.createElement('h3'); h.className = 'pp-op-grupo'; h.textContent = tr(b.titulo);
    const l = document.createElement('div'); l.className = 'opt-list';
    for (const id of b.filas) { const f = PP_OPC_FILAS[id](); if (f) l.append(f); }
    caja.append(h, l);
  }
  caja.append(OPCIONES.versionTexto(tr('Fans of Pop · versión {v}', { v: VERSION }), 'opt-ver pp-op-ver'));
  ppBotonVolver(t, ppCierra, { tema: 'opciones' });
}
// las novedades del juego, la más nueva primero (los mismos textos que la tarjeta de la librería; su inglés, idioma/en-novedades.js).
// Las notas de broma solo de la versión más nueva, con su título; las de antes, solo lo real
function ppOpcNovedades() {
  const lista = l => (l && l.length ? `<ul>${l.map(x => `<li>${tr(x)}</li>`).join('')}</ul>` : '');
  const broma = n => (n.joke && n.joke.length ? '<h4>' + tr('NOTAS DE MICROBLIZZ Y PHONY') + '</h4>' + lista(n.joke) : '');
  const cuerpo = NEWS.map((n, i) => `<h4>${i ? tr('VERSIÓN') + ' ' + n.v : tr('LO NUEVO')}</h4>${lista(n.real)}${i ? '' : broma(n)}`).join('');
  const t = ppAbre(`<h2>${tr('NOVEDADES')}</h2><div class="pp-op-texto">${cuerpo}</div>`);
  ppBotonVolver(t, ppOpciones, { tema: 'opciones' });
}
function ppOpcCreditos() {
  const t = ppAbre(`<h2>${tr('CRÉDITOS')}</h2><div class="pp-op-texto pp-op-creditos">
    <p><b>Fans of Pop</b></p><p>${tr('Un juego de Fans Of, hecho por Arkioner y Pepins.')}</p>
    <p>${tr('Fans of Pop · versión {v}', { v: VERSION })}</p></div>`);
  ppBotonVolver(t, ppOpciones, { tema: 'opciones' });
}

;
// Fans of Pop · las reglas de «hay más abajo» (tarea 436, boceto A de Pepins): si una ventana que se desliza aún tiene algo por debajo
// de lo que se ve, y dónde va la flechita de una lista de dentro. Solo números, sin DOM: el aviso que las usa está en js/comun/pantallas/hay-mas.js.
'use strict';
const PP_HAY_MAS = {
  // arriba: lo ya bajado (scrollTop); alto: lo que se ve; total: lo que mide todo; margen: los píxeles del final que no cuentan
  // (el navegador redondea y una ventana que «sobra» por 2 px no se desliza de verdad)
  queda(arriba, alto, total, margen = 6) {
    return total - alto - arriba > margen;
  },
  // la flechita de una lista: centrada en su fondo, en medidas del juego (escala = pantalla / juego; el escenario va escalado).
  // lista, zona y caja: { left, top, right, bottom } en pantalla. zona = lo visible de la ventana (bajo su franja de título);
  // caja = donde se cuelga la flecha. La flecha ocupa los `alto` px del juego de encima del fondo: si no caben enteros dentro de la
  // zona (la ventana está bajada y el fondo queda bajo el título, o subida y queda debajo), no se ve.
  flecha(lista, zona, caja, escala = 1, alto = 42) {
    const e = escala > 0 ? escala : 1;
    return {
      x: ((lista.left + lista.right) / 2 - caja.left) / e,
      y: (lista.bottom - caja.top) / e,
      ve: lista.bottom <= zona.bottom + 1 && lista.bottom - alto * e >= zona.top,
    };
  },
};

;
// Fans of Pop · el aviso de «hay más abajo» en las ventanas que se deslizan (tarea 436, boceto A de Pepins): sin barras de
// desplazamiento (css/barras.css) no se notaba que una ventana seguía. Abajo sale un difuminado con una flechita tenue que bota:
// - en la ventana (#pp-tarjeta), un aviso pegado al fondo, como la franja del título se pega arriba, con el marco repintado encima;
// - en las listas que se deslizan por dentro (tienda, pase, ranking, perfil…), el difuminado en la propia lista y la flechita suelta
//   encima, en su fondo.
// Se va al llegar al final y no sale en lo que no se desliza. Las cuentas: PP_HAY_MAS (js/comun/pantallas/hay-mas-regla.js). El dibujo: css/hay-mas.css.
'use strict';
const PP_HAY_MAS_VISTA = {
  // las listas con desplazamiento propio dentro de una ventana (las de overflow auto de css/pop.css y css/memoria.css)
  LISTAS: '.pp-packs, .pp-pase, .pp-ranking, .pp-pf-lista, .pp-cz-lista, .pp-mem-mundos',
  // los pies de algunas ventanas (Amigos, pase): si están pegados abajo (sticky), el aviso va justo encima de ellos
  PIES: ['.pp-am-pie', '.pp-pase-pie', '.pp-pase-cajon'].map(s => ':scope > ' + s).join(', '),
  pedido: false,      // ya hay una mirada pedida para el siguiente fotograma
  tamanos: null,      // vigila el tamaño de lo de dentro de la ventana (imágenes que cargan, el cajón del pase que se abre)

  // se desliza de verdad (overflow auto o scroll; Memoria a pantalla completa es hidden) y queda algo debajo
  queda(c) {
    const o = getComputedStyle(c).overflowY;
    return (o === 'auto' || o === 'scroll') && PP_HAY_MAS.queda(c.scrollTop, c.clientHeight, c.scrollHeight);
  },
  flechaNueva() {
    const f = document.createElement('span'); f.className = 'pp-hay-mas-flecha'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
    return f;
  },
  // el aviso de la ventana `t`: se crea la primera vez (encima del pie, si lo hay) y se coloca en el fondo de lo que se ve
  aviso(t) {
    let a = t.querySelector(':scope > .pp-hay-mas');
    const pie = [...t.querySelectorAll(this.PIES)].find(p => getComputedStyle(p).position === 'sticky') || null;
    if (!a) { a = document.createElement('div'); a.className = 'pp-hay-mas'; a.setAttribute('aria-hidden', 'true'); a.append(this.flechaNueva()); }
    // siempre lo último (o justo antes del pie): si una ventana añade algo después, el aviso baja; si no, se quedaría a media lista
    if (a.parentNode !== t || a.nextElementSibling !== (pie || null)) t.insertBefore(a, pie);
    const est = getComputedStyle(t);
    a.style.marginTop = -(a.offsetHeight + (parseFloat(est.rowGap) || 0)) + 'px';   // no ocupa sitio: se pinta sobre lo de abajo
    // el sticky se mide desde dentro del relleno (como la franja del título, css/pop.css): para llegar al borde, el relleno en negativo
    a.style.bottom = (pie ? pie.offsetHeight : -(parseFloat(est.paddingBottom) || 0)) + 'px';
    a.classList.toggle('pp-hay-mas-pie', !!pie);
    return a;
  },
  // la flechita de cada lista de `listas`, suelta en #pp-modal y puesta en el fondo de su lista (PP_HAY_MAS.flecha)
  flechas(m, t, listas) {
    const sueltas = [...m.querySelectorAll(':scope > .pp-hay-mas-suelta')];
    const rm = m.getBoundingClientRect(), rt = t.getBoundingClientRect(), cab = t.querySelector(':scope > .pp-cab');
    const zona = { top: cab ? cab.getBoundingClientRect().bottom : rt.top, bottom: rt.bottom };
    const escala = rm.width / m.offsetWidth;
    listas.forEach((l, i) => {
      let f = sueltas[i];
      if (!f) { f = this.flechaNueva(); f.classList.add('pp-hay-mas-suelta'); m.append(f); }
      const p = PP_HAY_MAS.flecha(l.getBoundingClientRect(), zona, rm, escala);
      f.hidden = !p.ve;
      f.style.left = p.x + 'px'; f.style.top = p.y + 'px';
    });
    for (const f of sueltas.slice(listas.length)) f.remove();
  },
  // lo de dentro de la ventana, vigilado por tamaño. Solo se cambia lo vigilado si cambian las piezas (otra ventana): empezar a vigilar
  // avisa una vez, y hacerlo en cada mirada no pararía nunca
  vigilados: [],
  vigila(t) {
    const hijos = [...t.children].filter(h => !h.classList.contains('pp-hay-mas'));
    if (hijos.length === this.vigilados.length && hijos.every((h, i) => h === this.vigilados[i])) return;
    this.tamanos.disconnect();
    for (const h of hijos) this.tamanos.observe(h);
    this.vigilados = hijos;
  },
  mira() {
    const m = document.querySelector('#pp-modal'), t = document.querySelector('#pp-tarjeta');
    if (!m || !t) return;
    // cerrada, o la victoria y la derrota (caben siempre, ppVicEncaja, y no llevan fondo de ventana): sin avisos
    const nada = m.hidden || t.classList.contains('pp-gana');
    const queda = !nada && this.queda(t);
    if (queda || t.querySelector(':scope > .pp-hay-mas')) this.aviso(t).classList.toggle('pp-hay-mas-si', queda);
    const listas = [];
    for (const l of t.querySelectorAll(this.LISTAS)) {
      const q = !nada && this.queda(l);
      l.classList.toggle('pp-hay-mas-lista', q);
      if (q) listas.push(l);
    }
    this.flechas(m, t, listas);
    if (this.tamanos && !nada) this.vigila(t);
  },
  // se mira al cambiar lo de dentro, su tamaño o la clase de la ventana, al deslizar y al girar el móvil; una vez por fotograma
  pide() {
    if (this.pedido) return;
    this.pedido = true;
    requestAnimationFrame(() => { this.pedido = false; this.mira(); });
  },
  empieza() {
    const m = document.querySelector('#pp-modal'), t = document.querySelector('#pp-tarjeta');
    if (!m || !t) return;
    const pide = () => this.pide();
    new MutationObserver(pide).observe(t, { childList: true, subtree: true });
    new MutationObserver(pide).observe(t, { attributes: true, attributeFilter: ['class'] });   // p. ej. el cajón del pase
    new MutationObserver(pide).observe(m, { attributes: true, attributeFilter: ['hidden'] });
    if (typeof ResizeObserver === 'function') this.tamanos = new ResizeObserver(pide);
    m.addEventListener('scroll', pide, { capture: true, passive: true });   // el scroll no sube: se coge al bajar
    addEventListener('resize', pide);
    this.pide();
  },
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => PP_HAY_MAS_VISTA.empieza());
else PP_HAY_MAS_VISTA.empieza();

;
// Fans of Pop · LA BARRA DE LA PORTADA (tarea #143, ADR 176; Pepins, 20-11-2026: «barra abajo con iconos»): cada botón de la barra
// lleva su dibujo (hecho con código, contorno grueso, sin emojis; o, tras el flag iconos-barra, el que pintó Yoshi) y su nombre debajo. Los botones siguen siendo los de index.html
// (#pp-tienda, #pp-amigos, #pp-companeros, #pp-perfil, #pp-duelo, #pp-opciones); aquí solo se les pone el dibujo y el texto en su idioma.
'use strict';
// los dibujos, en un cuadro de 48: relleno blanco y contorno del color del botón (currentColor, que pone css/portada.css)
const PP_BARRA_ICONOS = Object.freeze({
  // AMIGOS (tarea #145): dos caritas sonrientes y un corazón rosa encima
  amigos: '<circle cx="14" cy="31" r="11"/><circle cx="34" cy="31" r="11"/><circle cx="10.5" cy="29" r="1.7" class="pp-ojo"/><circle cx="17.5" cy="29" r="1.7" class="pp-ojo"/><circle cx="30.5" cy="29" r="1.7" class="pp-ojo"/><circle cx="37.5" cy="29" r="1.7" class="pp-ojo"/><path d="M10 34q4 4 8 0M30 34q4 4 8 0" fill="none" stroke-width="2.6" stroke-linecap="round"/><path d="M24 22 16.5 14.5a4.6 4.6 0 0 1 7.5-5.3 4.6 4.6 0 0 1 7.5 5.3z" class="pp-cor"/>',
  companeros: '<circle cx="17" cy="27" r="11"/><circle cx="32" cy="22" r="11"/><circle cx="29" cy="21" r="1.6" class="pp-ojo"/><circle cx="35" cy="21" r="1.6" class="pp-ojo"/><circle cx="14" cy="26" r="1.6" class="pp-ojo"/><circle cx="20" cy="26" r="1.6" class="pp-ojo"/>',
  inicio: '<path d="M24 6 4 23h6v19h11V31h6v11h11V23h6z"/>',   // la casa de INICIO, en la barra del camino (js/comun/camino/camino-barra.js)
  perfil: '<circle cx="24" cy="17" r="10"/><path d="M8 42c1-10 8-14 16-14s15 4 16 14z"/>',
  duelo: '<path d="M27 4 11 27h11l-4 17 19-25H26z"/>',
  opciones: '<circle cx="24" cy="24" r="14" fill="none" stroke-width="9" stroke-dasharray="5.5 5.5" class="pp-dientes"/><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="4.5" class="pp-ojo"/>',
});
// los dibujos pintados por Yoshi (tarea #357, Pepins 25-11-2026): img-liso/bi-<clave>.png, tras el flag (preguntado en el momento)
const PP_BARRA_PINTADOS = Object.freeze(['amigos', 'companeros', 'duelo', 'inicio', 'opciones', 'perfil', 'tienda']);
const ppBarraPintada = () => NUCLEO.flag('iconos-barra', 'Pop: iconos de la barra pintados por Yoshi (tarea #357)', false);
// el dibujo de código de un botón (el de siempre, y el respaldo del pintado): SVG o, la tienda, la imagen de perlas
function ppBarraRespaldo(clave) {
  if (clave === 'tienda') return `<img class="pp-barra-ico" src="${PP_LISO ? 'img-liso' : 'img'}/i-perlas.png" alt=""${PP_LISO ? ' style="image-rendering:auto"' : ''}>`;
  return `<svg class="pp-barra-ico" viewBox="0 0 48 48" aria-hidden="true">${PP_BARRA_ICONOS[clave] || ''}</svg>`;
}
// el dibujo de un botón: con el flag, el pintado (marcado con data-respaldo para volver al de código si no carga)
function ppBarraIcono(clave) {
  if (!ppBarraPintada() || !PP_BARRA_PINTADOS.includes(clave)) return ppBarraRespaldo(clave);
  return `<img class="pp-barra-ico" src="img-liso/bi-${clave}.png" alt="" data-respaldo="${clave}" style="image-rendering:auto">`;
}
// pone dibujo y nombre a un botón de la barra (el candado de primeros pasos se añade después, en ppPrimerosPortada); si el dibujo
// pintado no carga, en su sitio va el de código
// un nombre largo (COMPAÑEROS) no cabe en su botón cuando la barra lleva 6: va con letra más pequeña (css/portada.css, .pp-largo;
// reporte 101, tarea 479)
const PP_BARRA_LARGO = 8;
const ppBarraLargo = texto => [...texto].length > PP_BARRA_LARGO;
function ppBarraBoton(sel, clave, texto) {
  const b = $pp(sel); if (!b) return null;
  b.innerHTML = `${ppBarraIcono(clave)}<b${ppBarraLargo(texto) ? ' class="pp-largo"' : ''}>${texto}</b>`;
  const img = b.querySelector('img[data-respaldo]');
  if (img) img.onerror = () => { img.outerHTML = ppBarraRespaldo(clave); };
  return b;
}
// los nombres de la barra y de la fila de Memoria y Ranking, en el idioma de cada uno (lo llama ppIrA('titulo'))
function ppBarraRotulos() {
  ppBarraBoton('#pp-tienda', 'tienda', tr('TIENDA'));
  ppBarraBoton('#pp-duelo', 'duelo', tr('DUELOS'));
  ppBarraBoton('#pp-opciones', 'opciones', tr('OPCIONES'));
  $pp('#pp-memoria').textContent = tr('MEMORIA');
  $pp('#pp-ranking').textContent = tr('RANKING');
}

;
// Fans of Pop · LAS AYUDAS DEL CAMINO (dominio puro; tarea #267, boceto B + C de Pepins, 20-11-2026): qué ayudas se enseñan en la
// columna de la izquierda del camino y qué lleva cada una en su insignia (cuántas tienes o, si no te queda ninguna, su precio en perlas).
// Sin DOM, sin SAVE y sin reloj: lo pinta js/comun/camino/camino-barra.js.
'use strict';
const PP_CAMINO = Object.freeze((() => {
  // el orden del boceto: primero las de los niveles, luego las de los duelos (la lupa de Lola antes que deshacer)
  const DE_NIVELES = Object.freeze(['martillo', 'bomba', 'toques3']), DE_DUELOS = Object.freeze(['pista', 'deshacer']);
  // las que se ven: las de los niveles desde que sale su barra; las de los duelos desde que se abren los duelos
  const ayudas = (verNiveles, verDuelos) => Object.freeze([...(verNiveles ? DE_NIVELES : []), ...(verDuelos ? DE_DUELOS : [])]);
  const cuenta = n => (Number.isInteger(n) && n > 0 ? n : 0);
  // la insignia: { tipo: 'cuantas', n } si te queda alguna; si no, { tipo: 'precio', n: perlas }
  const insignia = (tengo, precio) => Object.freeze(cuenta(tengo) ? { tipo: 'cuantas', n: cuenta(tengo) } : { tipo: 'precio', n: cuenta(precio) });
  return { ayudas, insignia };
})());
if (typeof module !== 'undefined') module.exports = PP_CAMINO;

;
// Fans of Pop · LOS BOTONES HTML DEL CAMINO (tarea #267; Pepins, 20-11-2026: «no sé cuántas herramientas tengo… ni tengo un botón para
// ir al menú principal»; eligió la mezcla B + C de los bocetos):
// · a la izquierda, la columna de AYUDAS (#pp-camino-ayudas) con cuántas tienes de cada una o, si no te queda, su precio en perlas;
//   tocar una abre la tienda en «Ayudas». Qué se enseña lo dice js/comun/camino/camino-ayudas.js.
// · abajo y fija, la barra (#pp-camino-barra) como la de la portada y con sus mismos dibujos (ppBarraIcono, js/comun/pantallas/portada-barra.js,
//   también los de Yoshi tras el flag iconos-barra): INICIO (azul, a la portada), EQUIPO (turquesa, solo con el flag
//   de compañeros) y TIENDA (dorada). La barra de corazones y monedas del lienzo va justo encima (ppPintaMapa).
// La pinta ppIrA al cambiar de pantalla; la columna se repasa cada segundo con el lateral (js/principal.js) por si cambian tus ayudas.
'use strict';
// el nombre corto de cada ayuda bajo su icono (la pista de Lola es la lupa)
const PP_CAMINO_NOMBRES = Object.freeze({ martillo: 'Martillo', bomba: 'Bomba', toques3: '+3 toques', pista: 'Lupa', deshacer: 'Deshacer' });
let PP_CAMINO_VISTO = '';   // lo último pintado en la columna: si no cambia, no se rehace (se repasa cada segundo)
const ppEnCamino = () => PP_PANT.actual === 'mapa';
// las ayudas que tocan ahora, según los primeros pasos (js/comun/pantallas/primeros-pasos-juego.js)
function ppCaminoListaAyudas() {
  const p = ppPrimeros();
  return PP_CAMINO.ayudas(PP_PRIMEROS.verAyudas(PP_CFG.primeros, p, p.nivel, false), ppPrimerosVe('duelos'));
}
function ppCaminoBotonAyuda(k) {
  const ins = PP_CAMINO.insignia(ppTengo(k), PP_CFG.ayudas[k].perlas), b = document.createElement('button');
  b.type = 'button'; b.className = 'pp-cam-ayuda';
  b.setAttribute('aria-label', tr(PP_CFG.ayudas[k].nombre));
  const marca = ins.tipo === 'cuantas' ? `<i class="pp-cam-n">${ins.n}</i>` : `<i class="pp-cam-n pp-cam-precio">${ppPerlasHtml(ins.n, 18)}</i>`;
  b.innerHTML = `<span class="pp-cam-bola">${ppIcono('i-' + k, 50, '#ffd1ec')}${k === 'toques3' ? '<em>+3</em>' : ''}${marca}</span><b>${tr(PP_CAMINO_NOMBRES[k])}</b>`;
  b.onclick = () => { play('select'); ppTienda(null, 'ayudas'); };
  return b;
}
// la columna de la izquierda (solo se rehace si cambia algo)
function ppPintaCaminoAyudas() {
  const col = $pp('#pp-camino-ayudas'); if (!col) return;
  const lista = ppEnCamino() ? ppCaminoListaAyudas() : [];
  col.hidden = !lista.length;
  const visto = lista.map(k => k + ppTengo(k)).join();
  if (col.hidden || visto === PP_CAMINO_VISTO) return;
  PP_CAMINO_VISTO = visto;
  col.replaceChildren(...lista.map(ppCaminoBotonAyuda));
}
// la barra de abajo: dibujo y nombre de cada botón, y qué hace
function ppPintaCaminoBarra() {
  const nav = $pp('#pp-camino-barra'); if (!nav) return;
  nav.hidden = !ppEnCamino(); if (nav.hidden) return;
  ppBarraBoton('#pp-camino-inicio', 'inicio', tr('INICIO')).onclick = () => { play('select'); ppGuardaCamino(); PP_P = null; ppIrA('titulo'); };
  ppBarraBoton('#pp-camino-tienda', 'tienda', tr('TIENDA')).onclick = () => { play('select'); ppTienda(null, 'ofertas'); };
  const eq = ppBarraBoton('#pp-camino-equipo', 'companeros', tr('EQUIPO'));
  eq.hidden = false;
  eq.onclick = () => ppVentanaCompaneros('equipo');
  ppPrimerosLado(eq, 'equipo');   // en una partida nueva, con candado hasta su nivel
}
function ppPintaCamino() { PP_CAMINO_VISTO = ''; ppPintaCaminoAyudas(); ppPintaCaminoBarra(); }

;
// Fans of Pop · LOS TEXTOS DE LA TORRE DEL CEO (tarea 514): lo que cuenta Lola al abrir cada mundo de la región 1 (Dulce Hogar) y el
// final al vencer al CEO espacial. El guion lo aprobó Pepins el 02-12-2026. Solo datos: qué toca y cuándo, en js/comun/mundos/historia.js.
// El inglés de cada frase está en idioma/en-historia.js (se busca por la frase en español, como todo el juego).
'use strict';
const PP_HISTORIA_TEXTOS = Object.freeze({
  capitulos: Object.freeze([
    "Me llamo Lola y hasta ayer trabajaba en Microblizz. Me despidieron por email, con una diapositiva. Voy a subir a la Torre a pedirle cuentas al CEO, y tú me vas a ayudar a abrirme paso.",
    "Aquí huele a nata y a contrato. Los becarios hornean gratis y el CEO se queda con las tartas.",
    "El CEO congeló la sala de descanso para ahorrar luz. El hielo cuesta dos golpes, como cualquier presupuesto suyo.",
    "La playa de la empresa. Solo se podía venir con tres firmas y un permiso. Las conchas aguantan mucho, pero tú más.",
    "El CEO repartía tickets y jamás había premio. Aquí las cerezas piden tres golpes. Paciencia, que a él le falta.",
    "Dicen que los datos de la empresa están en la nube. Spoiler: están aquí arriba.",
    "Las hadas del departamento de ideas trabajaban de noche y no cobraban las horas extra.",
    "Aquí abajo hunden los informes que no les gustan. Reviéntalas con cariño.",
    "Los pétalos caen como cartas de despido, pero hoy son bonitos. Ya se ve la Torre.",
    "Última parada. El CEO se fue al espacio para no oír quejas. Hoy se acaba la reunión."]),
  final: "El CEO se queda sin diapositivas. Los amigos vuelven a casa y yo recupero mi silla, aunque ya no la quiero. Dicen que hay más Torres, más allá del Valle Arcoíris. ¿Vienes?",
});

;
// Fans of Pop · LA HISTORIA DE LA TORRE DEL CEO (dominio puro; tarea 514): qué capítulo de Lola toca en cada mundo y cuándo sale el final
// al vencer al CEO. Sin DOM, sin SAVE y sin reloj: lo enseña js/comun/mundos/historia-juego.js. Los textos, en js/comun/mundos/historia-datos.js.
'use strict';
const PP_HISTORIA = Object.freeze((() => {
  const entero = n => Number.isInteger(n) && n >= 0;
  // el capítulo del mundo m (0 = el primero) o '' si ese mundo aún no tiene historia
  const capitulo = (m, textos) => (entero(m) && textos && textos.capitulos[m]) || '';
  // el final sale una sola vez, al vencer al jefe del último mundo (el CEO) en el camino normal, no en difícil ni en pesadilla
  const finalToca = (m, total, dif, visto) => entero(m) && m === total - 1 && !dif && !visto;
  // los pisos de la Torre: de arriba abajo, con su estado según el mundo en el que estás (`actual`)
  const pisos = (total, actual) => Object.freeze(Array.from({ length: total }, (_, k) => total - 1 - k).map(m =>
    Object.freeze({ m, n: m + 1, estado: m < actual ? 'hecho' : m === actual ? 'aqui' : 'cerrado' })));
  return { capitulo, finalToca, pisos };
})());
if (typeof module !== 'undefined') module.exports = PP_HISTORIA;

;
// Fans of Pop · LA TORRE DEL CEO en pantalla (tarea 514; Pepins, 02-12-2026). Va así:
// · la viñeta de Lola con el capítulo del mundo, dentro de la presentación del mundo (js/comun/mundos/mundo-presenta-juego.js);
// · la ventana «La Torre» con los 10 pisos y dónde estás (se abre desde esa presentación);
// · el final, una sola vez, al vencer al CEO del último mundo (js/comun/pantallas/pantallas.js, ppVentanaMundoNuevo).
// Lo guardado: SAVE.historiaFin (el final ya contado). Qué toca: js/comun/mundos/historia.js; los textos: js/comun/mundos/historia-datos.js.
'use strict';
const ppHistoriaCapitulo = m => { const c = PP_HISTORIA.capitulo(m, PP_HISTORIA_TEXTOS); return c ? tr(c) : ''; };
// la viñeta de Lola al lado de su dibujo (vacía si no hay capítulo)
function ppHistoriaVineta(m) {
  const c = ppHistoriaCapitulo(m);
  if (!c) return '';
  return `<div class="pp-his-vineta"><b>${tr('LOLA CUENTA')}</b><p>${c}</p><button type="button" class="pp-his-torre">${tr('LA TORRE')}</button></div>`;
}
// la ventana con los pisos: arriba el último; los que ya has abierto traen su capítulo
function ppHistoriaTorre(alCerrar = () => {}) {
  const actual = ppMundoActual();
  const filas = PP_HISTORIA.pisos(PP_MUNDOS.length, actual).map(p => {
    const M = PP_MUNDOS[p.m], c = p.estado === 'cerrado' ? '' : ppHistoriaCapitulo(p.m);
    const marca = p.estado === 'aqui' ? tr('Aquí estás') : p.estado === 'cerrado' ? tr('Todavía cerrado') : '';
    const jefe = p.m === PP_MUNDOS.length - 1 ? ppIcono('sl-ceo', 44, '#8a8aa8') : '';   // arriba del todo espera el CEO
    return `<li class="pp-his-piso pp-his-${p.estado}"><i>${p.n}</i>${jefe}<div><b>${tr(M.nombre)}</b>${marca ? `<em>${marca}</em>` : ''}${c ? `<span>${c}</span>` : ''}</div></li>`;
  }).join('');
  const dibujo = ppTieneImg('to-torre') ? `<img class="pp-his-dibujo" src="${PP_IMG['to-torre'].src}" alt="">` : '';   // el de Yoshi (preparar_liso.py)
  const t = ppAbre(`<div class="pp-his-cab">${dibujo}<h2>${tr('La Torre del CEO')}</h2></div><ul class="pp-his-lista">${filas}</ul>`, true);
  t.appendChild(ppBoton(tr('Seguir'), 'pp-btn', () => { ppCierra(); alCerrar(); }));
  const aqui = t.querySelector('.pp-his-aqui'); if (aqui) aqui.scrollIntoView({ block: 'center' });   // la lista se abre donde estás
}
// el botón de La Torre de la viñeta: aparta la presentación, abre la ventana y al seguir vuelve a ella (un toque en la viñeta no la cierra)
function ppHistoriaEnlaza(el) {
  const b = el.querySelector('.pp-his-torre'), v = el.querySelector('.pp-his-vineta');
  if (v) v.onclick = e => e.stopPropagation();
  if (b) b.onclick = e => { e.stopPropagation(); play('select'); el.hidden = true; ppHistoriaTorre(() => { el.hidden = false; }); };
}
// el final, una sola vez: lo que se añade a la ventana de «¡Mundo superado!» del último jefe. Devuelve el HTML (o '' si no toca).
function ppHistoriaFinal(dif) {
  const T = PP_P.T;
  if (T.hisFinal === undefined) {   // se decide una vez por partida: al volver de la tienda la ventana se rehace y el final tiene que seguir ahí
    const toca = PP_HISTORIA.finalToca(T.d.mundo, PP_MUNDOS.length, dif, SAVE.historiaFin);
    T.hisFinal = toca ? `<div class="pp-his-final"><b>${tr('El final de la Torre')}</b><p>${tr(PP_HISTORIA_TEXTOS.final)}</p></div>` : '';
    if (toca) { SAVE.historiaFin = true; ppGuarda(); }
  }
  return T.hisFinal;
}

;
// Fans of Pop · LA PRESENTACIÓN DE UN MUNDO NUEVO (dominio puro; tarea #272, boceto A de Pepins, 20-11-2026: «He pasado de mundo, falta
// una introducción o explicación de por dónde vamos»): qué mundos ya se han presentado, si toca presentar uno y la fila de bolitas
// de mundos («vas por el 3 de 10»). Sin DOM, sin SAVE y sin reloj: lo pinta js/comun/mundos/mundo-presenta-juego.js.
'use strict';
const PP_PRESENTA = Object.freeze((() => {
  const entero = n => Number.isInteger(n) && n >= 0;
  // los mundos ya presentados. Una partida de antes de la tarea (sin lista, `null`) da por vistos los que ya ha dejado atrás: solo se le
  // presenta el mundo en el que está. El mundo 1 nunca se presenta (lo abren los primeros pasos de Lola).
  const vistos = (guardados, actual) => Object.freeze(Array.isArray(guardados) ? guardados.filter(entero)
    : Array.from({ length: entero(actual) ? actual : 0 }, (_, k) => k));
  // ¿toca presentar el mundo m al llegar al camino? Solo si ya está abierto (m <= actual), no es el primero y no se ha presentado
  const toca = (m, actual, lista) => entero(m) && entero(actual) && m > 0 && m <= actual && !lista.includes(m);
  // la lista después de presentar m (sin repetir)
  const marca = (lista, m) => Object.freeze(lista.includes(m) ? [...lista] : [...lista, m]);
  // la fila de bolitas: 'hecho' los mundos de antes (salvo un jefe pendiente, tarea #95), 'aqui' el que se presenta y 'falta' el resto
  const tira = (m, total, pendientes = []) => Object.freeze(Array.from({ length: total },
    (_, k) => (k === m ? 'aqui' : k < m && !pendientes.includes(k) ? 'hecho' : 'falta')));
  return { vistos, toca, marca, tira };
})());
if (typeof module !== 'undefined') module.exports = PP_PRESENTA;

;
// Fans of Pop · LA PRESENTACIÓN DE UN MUNDO NUEVO en pantalla (tarea #272, boceto A de Pepins, 20-11-2026): la primera vez que llegas
// al camino de un mundo, un cartel a pantalla completa con su fondo, «MUNDO 3», su nombre grande, la fila de bolitas de los 10 mundos
// («Vas por el mundo 3 de 10»), Lola y dos tarjetas: LO NUEVO (la frase de Lola de su nivel 1) y AL FINAL (su jefe). Un toque en
// cualquier sitio la cierra y el camino sigue con lo suyo (regalo diario, packs…: ppAlLlegarAlCamino, js/comun/pase/pase.js).
// · ppMiraPresentacion(): al llegar al camino, la saca si toca (y entonces devuelve true).
// · ppPresentaMundo(m, alCerrar): la saca siempre; también al tocar el título del mundo en el camino (js/comun/camino/mapa.js).
// Qué toca y la fila de bolitas: js/comun/mundos/mundo-presenta.js (dominio puro). El dibujo de LO NUEVO: `icono` de PP_MUNDOS (datos en js/regiones/).
// Lo guardado: SAVE.mundos (los ya presentados).
'use strict';
const ppPresentaVistos = () => PP_PRESENTA.vistos(SAVE.mundos, ppMundoActual());
// «Vas por el mundo 3 de 10». Con el selector de regiones (alfa): «Región 2 · mundo 3 de 10» y, en el primer mundo de una región con truco, el truco
function ppPresentaVa(m) {
  const k = ppRegionesActivo() ? PP_SELECTOR.cartel(PP_REGIONES, m) : null;
  if (!k) return tr('Vas por el mundo {n} de {total}', { n: m + 1, total: PP_MUNDOS.length });
  const truco = k.truco && PP_TRUCOS[k.truco] ? `<br><span class="pp-pre-truco">${tr('Truco de la región: {truco}', { truco: tr(PP_TRUCOS[k.truco].nombre) })}</span>` : '';
  return tr('Región {r} · mundo {n} de {total}', { r: k.region, n: k.indice, total: k.de }) + truco;
}
// la frase de Lola del nivel 1 del mundo (la misma que dirá al empezarlo)
function ppPresentaNuevo(m) {
  const tuto = PP_TUTO['w' + (m + 1) + 'n1'];
  return tuto ? tr(tuto[0].t) : '';
}
// el jefe del último nivel del mundo: su dibujo y su nombre
function ppPresentaJefe(m) {
  const M = PP_MUNDOS[m], d = ppNivel(ppInicioMundo(m) + M.niveles - 1, false), id = d.nim ? d.nim.rival : 'ceo', s = ppSlimeDe(id);
  return `<div class="pp-pre-tarjeta pp-pre-jefe">${ppIcono('sl-' + id, 52, '#8a8aa8')}<div><b>${tr('AL FINAL')}</b><span>${tr('{quien} te espera en el nivel {n}.', { n: M.niveles, quien: tr(s ? s.nombre : 'El CEO') })}</span></div></div>`;
}
function ppPresentaTira(m) {
  const pend = (PP_P && PP_P.pendientes) || [];
  const fila = PP_PRESENTA.tira(m, PP_MUNDOS.length, pend);
  return (ppRegionesActivo() ? PP_SELECTOR.deRegion(fila, m) : fila).map(e => `<span class="pp-pre-${e}"></span>`).join('');
}
function ppPresentaHtml(m) {
  const M = PP_MUNDOS[m], nuevo = ppPresentaNuevo(m), fondo = PP_IMG[M.fondo], vineta = ppHistoriaVineta(m);
  const nombre = tr(M.art === 'la' ? 'La {mundo}' : 'El {mundo}', { mundo: tr(M.nombre) });
  return `${fondo ? `<div class="pp-pre-fondo" style="background-image:url('${fondo.src}')"></div>` : ''}
    <div class="pp-pre-cab"><p class="pp-pre-n">${tr('MUNDO {n}', { n: m + 1 })}</p><h2>${nombre}</h2>
    <div class="pp-pre-tira">${ppPresentaTira(m)}</div><p class="pp-pre-va">${ppPresentaVa(m)}</p></div>
    <div class="pp-pre-lola${vineta ? ' pp-con-historia' : ''}">${ppIcono('sl-lola', 120, '#ff9ad0')}${vineta}</div>
    <div class="pp-pre-tarjetas">${nuevo ? `<div class="pp-pre-tarjeta">${ppIcono(M.icono || 'i-estrella', 60)}<div><b>${tr('LO NUEVO')}</b><span>${nuevo}</span></div></div>` : ''}${ppPresentaJefe(m)}</div>
    <p class="pp-pre-toca">${tr('Toca para empezar')}</p>`;
}
// saca el cartel del mundo m; al tocarlo se cierra y llama a `alCerrar`
function ppPresentaMundo(m, alCerrar = () => {}) {
  const el = $pp('#pp-presenta'); if (!el) { alCerrar(); return; }
  el.innerHTML = ppPresentaHtml(m); el.setAttribute('aria-label', tr('Mundo nuevo'));
  el.hidden = false; el.classList.remove('pp-entra'); void el.offsetWidth; el.classList.add('pp-entra');
  el.onclick = () => { play('select'); el.hidden = true; el.onclick = null; alCerrar(); };
  ppHistoriaEnlaza(el);   // el botón de La Torre (js/comun/mundos/historia-juego.js, tarea 514)
}
const ppPresentaAbierta = () => { const el = $pp('#pp-presenta'); return !!el && !el.hidden; };
// al llegar al camino: el mundo que se ve, si es nuevo para ti. Se apunta como visto al sacarlo (no al cerrarlo: así no vuelve a salir
// aunque cierres el juego con el cartel delante)
function ppMiraPresentacion() {
  if (ppPresentaAbierta()) return true;
  const m = PP_MAPA.m === null ? ppMundoActual() : PP_MAPA.m, lista = ppPresentaVistos();
  if (!PP_PRESENTA.toca(m, ppMundoActual(), lista)) return false;
  SAVE.mundos = [...PP_PRESENTA.marca(lista, m)]; ppGuarda();
  ppPresentaMundo(m, ppAlLlegarAlCamino);
  return true;
}

;
// Fans of Pop · LOLA, la que explica el juego: sus consejos (PP_TUTO), su bocadillo abajo y cuándo habla. Reglas (Pepins, 19-11-2026, tras
// el informe de 5 probadores, tarea #140):
// · Un globo corto por momento (unas 8 palabras, sin palabras difíciles): cada consejo es UNA frase.
// · Nunca habla mientras juegas, y un globo por momento: lo que sale a mitad de un nivel (un combo…) o con Lola ocupada espera al
//   principio del nivel siguiente, antes del primer toque (así cada consejo sale donde tiene sentido).
// · Con ¡VALE! no se puede tocar nada más hasta pulsarlo (lo de detrás se oscurece, css/lola.css). Las frases `toque` (la manita del
//   nivel 1) esperan a que toques la burbuja y no llevan ¡VALE!.
// · «Saltar» apaga los consejos (SAVE.sinConsejos); se vuelven a encender en Opciones. Los estrenos de los primeros pasos
//   (ppLolaDice, js/comun/pantallas/primeros-pasos-juego.js) salen igual: traen un regalo.
// Los `encima` salen aunque haya una ventana abierta (tienda, pase…); con una ventana abierta, el globo va arriba para no tapar sus botones.
'use strict';
const PP_TUTO = {
  w1n1: [{ t: '¡Hola, soy Lola! Toca donde señala la manita.', toque: true }],
  w1n2: [{ t: '¡Haz pop! Caen también las de al lado.', toque: true }],   // por qué se hunden las demás (tarea #182)
  w1n3: [{ t: 'Arriba ves los toques que te quedan.' }],
  amigo: [{ t: '¡Tienes un amigo! Te ayuda cuando llena su barrita.' }],
  combo: [{ t: '¡Combo! Haz pop en 3 o más de un toque.' }],
  // la explicación entera (tarea 396), al empezar un nivel desde el 4 del Jardín (antes del primer combo); antes, la corta de arriba
  combos: [{ t: '¡Combo! Pop en 3 o más, varios toques seguidos. Desde x3, monedas.' }],
  dificil: [{ t: 'Nivel difícil: muy pocos toques. ¡Piensa bien!' }],
  jefe: [{ t: '¡Nivel jefe! El CEO casi nunca falla.' }],
  nimNivel: [{ t: 'Por turnos, pop en una fila. ¡Pierde quien haga la última!' }],
  monedas: [{ t: '¡Monedas! Las ganas al pasar niveles nuevos.' }],
  modoPesadilla: [{ t: '¡Pesadilla! Tocar hunde, pero también levanta.' }],
  modoDificil: [{ t: 'Modo difícil: menos toques y el doble de monedas.' }],
  duelo: [{ t: 'Por turnos, pop en una fila. ¡Pierde quien haga la última!' }],
  // los duelos nuevos (tarea 486, js/modos/duelo/duelo-cruz.js): la regla de cada jefe y la barra de estrellas, la primera vez
  dueloTramo: [{ t: '¡Jefe! Desliza por burbujas seguidas, en fila o columna.' }],
  dueloCruz: [{ t: '¡Jefe final! Pop en las que quieras de una fila o columna.' }],
  dueloBarra: [{ t: 'La barra de estrellas baja en tu turno. ¡No tardes!' }],
  memoria: [{ t: 'Mira en qué orden se hunden y repítelo.' }],
  memoriaDificil: [{ t: 'En difícil no se hunden. ¡Escucha la melodía y repítela!' }],   // tarea 423: solo se oye, a propósito
  w2n1: [{ t: 'Las de nata necesitan dos golpes.' }],
  w3n1: [{ t: 'Las heladas solo hacen pop si las tocas a ellas.' }],
  w4n1: [{ t: 'Si tocas una concha, solo hace pop ella.' }],
  w5n1: [{ t: 'Las de cereza necesitan tres golpes.' }],
  w6n1: [{ t: '¡Aquí está todo mezclado! Piensa cada toque.' }],
  w7n1: [{ t: 'El cohete levanta su fila al hacer pop: quítalo pronto.' }],
  w8n1: [{ t: 'Las burbujeantes hacen pop en todo su alrededor.' }],
  w9n1: [{ t: 'Un pétalo hace pop en toda su columna.' }],
  w10n1: [{ t: '¡El Espacio! Al final te espera el CEO espacial.' }],
  ayudas: [{ t: 'Abajo tienes ayudas. ¡No gastan toques!' }],
  ayudasDuelo: [{ t: 'Deshacer vuelve atrás. La lupa te da la jugada buena.' }],
  arcoiris: [{ t: '¡Hay un amigo en la burbuja arcoíris! Tócala antes que las demás.' }],   // tarea #354: dice que lleva un compañero dentro; tarea 420: «antes que las demás»
  escondidos: [{ t: 'Hay más compañeros escondidos en burbujas arcoíris.', encima: true }],   // el primer rescate (Jardín 3), tarea #354
  trucoNim: [{ t: 'Truco: deja al rival filas iguales, por parejas.' }],
  despedidos: [{ t: 'En pesadilla tus amigos no ayudan. ¡Solo tú!' }],
  tienda: [{ t: 'Las perlas cuestan dinero de verdad. Si eres menor, pide permiso.', encima: true, bloquea: true }],   // precios honestos (tarea #177): este sí se lee antes de tocar
  sinCorazones: [{ t: 'Vuelve un corazón cada 30 minutos. ¡O llénalos aquí!', encima: true }],
  regalo: [{ t: '¡Un regalo cada día! El del domingo es el mejor.', encima: true }],
  regaloSeguidos: [{ t: '¡Ven cada día! El regalo del día 7 es el mejor.', encima: true }],   // días seguidos (tarea #383); el de arriba se va al quitar el regalo por día de la semana
  pase: [{ t: 'Pasa niveles nuevos y sube escalones con premio.', encima: true }],
  hucha: [{ t: 'La hucha se llena al pasar niveles. ¡Rómpela!', encima: true }],
  racha: [{ t: 'Gana sin fallar y empiezas con más toques.', encima: true }],
  equipoLleno: [{ t: 'Equipo lleno: elige quién descansa o compra un hueco.', encima: true }],
  // la raid entre todos (tarea 448; Pepins 28-11-2026: «Lola tendrá que hacer un tutorial»): un globo en cada momento, la primera vez
  raid: [{ t: '¡La RAID! Un tablero gigante que vaciamos entre todos.' }],   // al entrar (js/modos/raid/adaptadores/pantalla.js)
  raidCerca: [{ t: 'Haz pop aquí. Tus toques vuelven solos.' }],                 // al acercarte
  raidSinToques: [{ t: '¡Sin toques! Espera o pide ayuda a tus amigos.' }],      // al quedarte sin toques (js/modos/raid/adaptadores/sucesos.js)
  raidJefe: [{ t: '¡Baja el jefe CEO! Tócale para pegarle.' }],                  // cuando el CEO baja a pelear
};
// ¿este globo deja la pantalla oscura y sin responder hasta pulsar ¡VALE!? (tarea #248, Pepins 20-11-2026: ¡ABRIR! del regalo no respondía)
// Los consejos que explican una ventana (`encima`) solo informan: no bloquean, y el botón de la ventana funciona al primer toque.
// Siguen bloqueando la manita (`toque`, no lleva ¡VALE!), los que traen regalo y los que marcan `bloquea` (la tienda, que habla de dinero).
const ppLolaBloquea = f => !f.toque && (!f.encima || !!f.bloquea);
// un toque en lo oscuro (no responde nada): el ¡VALE! salta para que se vea qué hay que pulsar (tarea #248)
function ppLolaSacude() {
  const caja = $pp('#pp-lola'), vale = $pp('#pp-lola-vale');
  if (!PP_LOLA.actual || caja.hidden || !ppLolaBloquea(PP_LOLA.actual)) return false;
  vale.classList.remove('pp-sacude'); void vale.offsetWidth; vale.classList.add('pp-sacude');
  return true;
}
// cola: lo que dice ahora y después; espera: consejos que salieron a mitad de un nivel o con Lola ocupada (se dicen en el siguiente momento libre)
const PP_LOLA = { cola: [], actual: null, espera: [] };
// ¿se está jugando un nivel ya empezado? (desde el primer toque hasta que acaba)
const ppLolaEnJuego = () => !!(PP_P && PP_P.T && !PP_P.T.hecho && PP_P.T.tocado && (PP_PANT.actual === 'sala' || PP_PANT.actual === 'duelo'));
function ppTutorial(k) {
  if (!PP_TUTO[k] || SAVE.tuto[k] || SAVE.sinConsejos || ppPrimerosEspera(k)) return;   // ppPrimerosEspera: tarea #140
  // un globo por momento. Los `encima` explican la ventana que se acaba de abrir: si Lola está ocupada, salen la próxima vez que se abra
  const ventana = !!PP_TUTO[k][0].encima, ocupada = !!PP_LOLA.actual || PP_LOLA.cola.length > 0;
  if (ventana ? ocupada : ocupada || ppLolaEnJuego()) { if (!ventana && !PP_LOLA.espera.includes(k)) PP_LOLA.espera.push(k); return; }
  SAVE.tuto[k] = true; ppGuarda();
  PP_LOLA.cola.push(...PP_TUTO[k]);
  if (!ppCortActiva()) ppLolaSiguiente();   // con la cortinilla del jefe puesta, Lola espera a que acabe (ppEmpiezaNivel)
}
// el principio de un nivel, si Lola no ha dicho nada: UNO de los consejos que esperaban (lo llama ppEmpiezaNivel)
function ppLolaMomento() {
  if (ppLolaEnJuego() || PP_LOLA.actual || PP_LOLA.cola.length) return;
  const k = PP_LOLA.espera.shift();
  if (k) ppTutorial(k);
}
// la cortinilla de duelo tapa la pantalla: lo que Lola estuviera diciendo se guarda para después (Pepins, 16-11-2026, tarea #71)
function ppLolaAparca() {
  if (!PP_LOLA.actual) return;
  PP_LOLA.cola.unshift(PP_LOLA.actual); PP_LOLA.actual = null; $pp('#pp-lola').hidden = true;
}
function ppLolaSiguiente() {
  const caja = $pp('#pp-lola'), f = PP_LOLA.cola.shift();
  PP_LOLA.actual = f || null;
  if (!f) { caja.hidden = true; return; }
  const cara = $pp('#pp-lola-cara'); cara.innerHTML = ''; cara.appendChild(ppMiniatura('sl-lola', 92));
  $pp('#pp-lola-texto').textContent = f.ya ? f.t : tr(f.t);   // ya: llega traducido (ppLolaDice)
  $pp('#pp-lola-vale').textContent = tr('¡VALE!'); $pp('#pp-lola-vale').hidden = !!f.toque;
  const saltar = $pp('#pp-lola-saltar'); saltar.textContent = tr('Saltar'); saltar.hidden = !!f.ya;   // los estrenos traen regalo: no se saltan
  // con ¡VALE! no se puede tocar nada más hasta pulsarlo (Pepins, 19-11-2026: así sabes que lo has leído); sale encima de las ventanas
  caja.classList.toggle('pp-encima', !!f.encima || !f.toque); caja.classList.toggle('pp-bloquea', ppLolaBloquea(f));
  caja.hidden = false; caja.classList.remove('pp-entra'); void caja.offsetWidth; caja.classList.add('pp-entra');
  play('ppPista');
}
// la frase que espera a que toques una burbuja
function ppLolaToque() { if (PP_LOLA.actual && PP_LOLA.actual.toque) ppLolaSiguiente(); }
function ppLolaCierra() { PP_LOLA.cola = []; PP_LOLA.actual = null; const c = $pp('#pp-lola'); if (c) c.hidden = true; }
// «Saltar»: Lola se calla y no da más consejos (se encienden otra vez en Opciones). Lo que quedaba por decir se olvida.
function ppLolaSalta() {
  SAVE.sinConsejos = true; ppGuarda();
  PP_LOLA.espera = []; PP_LOLA.cola = PP_LOLA.cola.filter(f => f.ya);   // los estrenos que esperaban, sí
  ppLolaSiguiente();
}

;
// Fans of Pop · QUÉ HACE CADA COMPAÑERO DE «TU EQUIPO» (tarea #142, ADR 157; Pepins, 19-11-2026, opción A del boceto
// https://claude.ai/artifact/APbjnsgcVXYWqkoNjWjFmD): en un nivel, tocar un hueco del panel de abajo abre un bocadillo encima con su
// nombre, sus estrellas, su habilidad, qué hace y cuándo actúa (qué llena su barra). No para el nivel: se quita al tocarlo otra vez, al
// tocar el tablero (ese toque cuenta) o solo a los 5 segundos. La primera vez que se ve el equipo, Lola avisa de que se puede tocar.
// PP_EXPLICA (la frase de «cuándo actúa») es pura; lo demás, la pantalla.
'use strict';
const PP_EXPLICA = Object.freeze({
  // `fx`: lo que hace (ppFxDe); `c`: { lo (pesadilla), usado (ya no le quedan ayudas en esta pesadilla), veces (las que ayuda en cada
  // nivel: 2 con Linterna, Marcha atrás o Volteo a 5 estrellas), carga (pops acumulados) }.
  // Devuelve { texto (clave de tr), datos (para tr), barra: 'rosa' | 'azul' | null }
  cuando(fx, c) {
    if (c.lo && c.usado) return { texto: 'Ya te ha ayudado en este nivel.', datos: {}, barra: null };
    if (c.lo) return { texto: c.veces > 1 ? 'Te ayuda {n} veces en cada nivel de Pesadilla.' : 'Te ayuda una vez en cada nivel de Pesadilla.', datos: { n: c.veces }, barra: null };
    if (fx.salta) return { texto: 'La barra rosa se llena con cada pop. Faltan {n} para saltar.', datos: { n: Math.max(1, fx.salta - (c.carga || 0)) }, barra: 'rosa' };
    if (fx.combo) return { texto: 'La barra azul sube con 3 pops o más. Actúa con COMBO x{n}.', datos: { n: fx.combo }, barra: 'azul' };
    return { texto: 'Sin barra: actúa solo cuando le toca.', datos: {}, barra: null };
  },
});
const PP_EXP = { k: -1, reloj: null };
// ¿se puede tocar el panel ahora? En un nivel, en pesadilla o en un duelo del camino (tarea 343), con el panel a la vista
const ppExplicaVale = () => PP_PANT.actual === 'sala' && !!PP_P && !!PP_P.T;
// el hueco del equipo que hay en (lx, ly) del lienzo lógico, o -1
function ppExplicaHuecoEn(lx, ly) {
  const T = PP_P.T, eq = ppEquipoNivel(T.d), m = 48 * ppEscalaEquipo();
  for (let k = 0; k < eq.length; k++) {
    const [x, y] = ppHuecoEquipo(k, T.n);
    if (Math.abs(lx - x) <= m && Math.abs(ly - y) <= m + 20) return k;   // +20: el nombre de debajo también cuenta
  }
  return -1;
}
// lo llama el toque del lienzo (js/principal.js). true si el toque era para el panel; si no, cierra el bocadillo y sigue el juego
function ppExplicaToque(lx, ly) {
  if (!ppExplicaVale()) { ppExplicaCierra(); return false; }
  const k = ppExplicaHuecoEn(lx, ly);
  if (k < 0) { ppExplicaCierra(); return false; }
  if (ppPulsarToca(ppEquipoNivel(PP_P.T.d)[k], k)) { ppExplicaCierra(); play('select'); return true; }   // flag `nueva-dificultad`: uno listo se activa
  if (k === PP_EXP.k) ppExplicaCierra(); else ppExplicaAbre(k);
  play('select');
  return true;
}
function ppExplicaCierra() {
  clearTimeout(PP_EXP.reloj); PP_EXP.k = -1;
  const b = $pp('#pp-explica'); if (b) b.remove();
}
function ppExplicaAbre(k) {
  ppExplicaCierra();
  const T = PP_P.T, id = ppEquipoNivel(T.d)[k], d = ppSlimeDe(id), [x, y] = ppHuecoEquipo(k, T.n);
  const est = (ppCole().tiene[id] || { est: 1 }).est;
  const c = ppPulsarAyuda(id, T) || PP_EXPLICA.cuando(ppFxDe(id), { lo: T.lo, usado: !!T.habP && !ppHabLeQueda(T, id), veces: PP_HAB.usosDe(ppFxDe(id), PP_HAB_USOS_LO), carga: PP_P.carga[id] });
  const b = document.createElement('div');
  b.id = 'pp-explica'; b.style.top = Math.round(y - 50 * ppEscalaEquipo()) + 'px'; b.style.setProperty('--pp-flecha', Math.round(x) + 'px');
  b.innerHTML = `<h3>${tr(d.pasiva)} <span class="pp-explica-modo">${tr(T.lo ? 'Pesadilla' : T.nim ? 'Duelos' : 'Niveles')}</span></h3>
    <p><b>${tr(d.nombre)}</b> <span class="pp-explica-est">${'★'.repeat(est)}<i>${'★'.repeat(5 - est)}</i></span></p>
    <p>${c.hace ? tr(c.hace.texto, c.hace.datos) : tr(d.texto)}</p>
    <p class="pp-explica-cuando">${c.barra ? `<span class="pp-explica-barra pp-${c.barra}"></span>` : ''}${tr(c.texto, c.datos)}</p>
    <small>${tr('Toca otra vez para cerrar')}</small>`;
  $pp('#pp-ui').appendChild(b);
  PP_EXP.k = k; PP_EXP.reloj = setTimeout(ppExplicaCierra, 5000);
}
// el aviso de Lola, la primera vez que se ve el equipo en un nivel (lo pide ppTutorialesNivel, js/comun/partida/partida.js)
PP_TUTO.equipoToca = [{ t: '¡Toca a tus compañeros para ver qué hacen!' }];
function ppExplicaTutorial(d) { if (!d.nim && ppEquipoNivel(d).length) ppTutorial('equipoToca'); }

;
// Fans of Pop · PANTALLA DE VICTORIA, las reglas sin dibujo (Pepins, 19-11-2026: «he visto esta y es mucho mejor que la nuestra»):
// la nota según las estrellas, las casillas de datos del nivel (toques, mínimo, tiempo, intento), la frase de debajo y la cuenta de
// las monedas que suben. Sin reloj, azar, SAVE ni DOM: todo entra por parámetro. La pantalla está en js/comun/victoria/pantalla-victoria.js.
'use strict';
// Los fondos de cada nota: arriba (c1), abajo (c2), el panel y si va en degradado de arriba abajo (lineal) o en círculo
const pvFondo = (nombre, c1, c2, panel, lineal = false, tinta = null) => Object.freeze({ nombre, c1, c2, panel, lineal, tinta });
const PP_VIC_FONDOS = Object.freeze([
  // sin toques: tonos fríos (Pepins, 19-11-2026, boceto de la 2.ª vuelta: «derrota en tonos fríos»; antes melocotón, casi naranja)
  Object.freeze([pvFondo('hielo', '#e3f3ff', '#6fa6dc', 'rgba(30, 80, 150, 0.36)'), pvFondo('turquesa-frio', '#dcfaf6', '#5fb8c8', 'rgba(15, 90, 110, 0.36)')]),
  Object.freeze([pvFondo('cielo-suave', '#d6f0ff', '#7cbdf0', 'rgba(20, 80, 160, 0.34)'), pvFondo('menta-suave', '#d9fbe9', '#7fd6b4', 'rgba(10, 110, 90, 0.34)'),
    pvFondo('crema-rosa', '#fff4dc', '#ffb8d8', 'rgba(180, 60, 110, 0.32)', true)]),
  Object.freeze([pvFondo('rosa-pop', '#ffd7ec', '#ff7cbc', 'rgba(196, 40, 120, 0.38)'), pvFondo('cielo', '#b8e6ff', '#4b9fe6', 'rgba(15, 70, 160, 0.38)'),
    pvFondo('menta', '#c8fae1', '#3dbf98', 'rgba(10, 110, 90, 0.38)')]),
  Object.freeze([pvFondo('rosa-pop', '#ffd7ec', '#ff6eb5', 'rgba(196, 40, 120, 0.38)'), pvFondo('azul-cielo', '#8cd7ff', '#1e64c8', 'rgba(10, 60, 150, 0.40)'),
    pvFondo('rosa-azul', '#ffbee1', '#78beff', 'rgba(255, 255, 255, 0.36)', true), pvFondo('menta', '#c8fae1', '#28b48c', 'rgba(10, 110, 90, 0.38)')]),
]);
// El fondo propio de un mundo (por su PP_MUNDOS[m].fondo), que manda sobre el del azar al ganar: el Espacio, un cielo de noche a juego
// con su marco azul oscuro (tarea 467, Pepins 30-11-2026: «el marquito espacial no concuerda con nada y todo rosa el fondo»)
// Los demás mundos (tarea 475, Pepins 30-11-2026: los marcos «no combinan con nada»): un fondo claro que acaba en el color de su marco
// (PP_VIC_MARCOS, js/comun/victoria/victoria-marco.js), el panel blanco translúcido y, como sobre él no se lee el blanco, la `tinta` oscura del mundo
// para la frase y las monedas. Ni naranja ni lila.
const PP_VIC_PANEL_CLARO = 'rgba(255, 255, 255, 0.55)';
const pvFondoMundo = (nombre, c1, c2, tinta) => pvFondo(nombre, c1, c2, PP_VIC_PANEL_CLARO, false, tinta);
const PP_VIC_FONDO_MUNDO = Object.freeze({
  'fondo-jardin': pvFondoMundo('jardin', '#f1ffe6', '#7bd88f', '#2f7a43'),
  'fondo-pasteleria': pvFondoMundo('pasteleria', '#fff3f8', '#ff8fc0', '#b03a78'),
  'fondo-heladeria': pvFondoMundo('heladeria', '#f0fffc', '#8fe3d8', '#23796e'),
  'fondo-playa': pvFondoMundo('playa', '#f0fdff', '#4fd1e8', '#14708a'),
  'fondo-feria': pvFondoMundo('feria', '#fffbe6', '#ffd04d', '#8a5f00'),
  'fondo-nubes': pvFondoMundo('nubes', '#f5fbff', '#9fd4ff', '#2c6aa8'),
  'fondo-bosque': pvFondoMundo('bosque', '#f3ffe6', '#8ccf6a', '#3a6e22'),
  'fondo-mar': pvFondoMundo('mar', '#eef9ff', '#4fb8f0', '#17558f'),
  'fondo-sakura': pvFondoMundo('sakura', '#fff3f8', '#ffb0cf', '#a8436e'),
  'fondo-espacio': pvFondo('noche', '#6f9bff', '#16236e', 'rgba(15, 25, 90, 0.42)'),
});
const PP_VICTORIA = Object.freeze({
  // la palabra grande de arriba: 3 estrellas, perfecto; 2, genial; 1, superado
  nota(estrellas) { return estrellas >= 3 ? 'perfecto' : estrellas === 2 ? 'genial' : 'superado'; },
  // segundos como 0:08 o 12:40 (nunca negativo ni con decimales)
  reloj(seg) {
    const s = Math.max(0, Math.floor(Number(seg) || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  },
  // Las casillas de datos. `r` = { duelo, toques, minimo, errores, seg, intento }. En un duelo no hay toques ni mínimo: salen los errores.
  datos(r) {
    const propias = r.duelo ? [['errores', String(r.errores || 0)]] : [['toques', String(r.toques)], ['minimo', String(r.minimo)]];
    const todas = propias.concat([['tiempo', PP_VICTORIA.reloj(r.seg)], ['intento', String(Math.max(1, r.intento || 1))]]);
    return Object.freeze(todas.map(([clave, valor]) => Object.freeze({ clave, valor })));
  },
  // La frase de debajo de las casillas: el piropo si lo has bordado, o qué hace falta para las 3 estrellas
  frase(r) {
    if (r.duelo) return Object.freeze({ clave: (r.errores || 0) === 0 ? 'limpio' : 'sinErrores' });
    return Object.freeze(r.toques <= r.minimo ? { clave: 'minimo' } : { clave: 'faltan', n: r.minimo });
  },
  // Cuánta fiesta lleva cada nota: trocitos de confeti y destellos alrededor de las estrellas (Pepins, 19-11-2026: «que sea una
  // fiesta conseguir 3 estrellas»; «más fiesta», 19-11). `oleadas`: cuántas tandas de confeti caen. Con 0 estrellas (sin toques) no hay fiesta: solo unas burbujitas tranquilas.
  fiesta(estrellas) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0)));
    return Object.freeze([{ confeti: 0, oleadas: 0, brillos: 0, burbujas: 6 }, { confeti: 0, oleadas: 0, brillos: 3, burbujas: 6 }, { confeti: 24, oleadas: 1, brillos: 6, burbujas: 0 },
      { confeti: 70, oleadas: 3, brillos: 16, burbujas: 0 }][n]);
  },
  // Lo que llevas hecho al quedarte sin toques: burbujas explotadas de las que había (para la barra de «¡Casi!»)
  progreso(quedan, total) {
    const t = Math.max(0, Math.floor(total || 0)), q = Math.min(t, Math.max(0, Math.floor(quedan || 0)));
    return Object.freeze({ hechas: t - q, total: t, pct: t ? Math.round((t - q) * 100 / t) : 0 });
  },
  // Las estrellas en texto para compartir el resultado: ★ ganadas y ☆ las que faltan
  estrellasTexto(estrellas) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0)));
    return '★'.repeat(n) + '☆'.repeat(3 - n);
  },
  // El fondo de la pantalla: al azar entre los colores de su nota (Pepins, 19-11-2026: «al azar, pero distinto por nota»; nada de
  // naranja ni lila). `azar` es un número de 0 a 1 que pone la pantalla; aquí no se tira ningún dado. `mundo`: el fondo del mundo del
  // nivel (PP_MUNDOS[m].fondo); si tiene fondo propio (PP_VIC_FONDO_MUNDO) y se ha ganado, ese. Sin toques, siempre los fríos.
  // `pintados`: si se ven los marcos pintados (flag 'marcos-victoria'); los fondos claros (con tinta) se hicieron para ellos y sin ellos no salen.
  fondo(estrellas, azar, mundo, pintados = true) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0))), lista = PP_VIC_FONDOS[n];
    const propio = n > 0 && Object.hasOwn(PP_VIC_FONDO_MUNDO, mundo) ? PP_VIC_FONDO_MUNDO[mundo] : null;
    if (propio && (pintados || !propio.tinta)) return propio;
    const k = Math.min(lista.length - 1, Math.max(0, Math.floor((Number(azar) || 0) * lista.length)));
    return lista[k];
  },
  // La fiesta de toques sobrantes (Pepins, 19-11-2026, como el «Sugar Crush»): cuántos toques te sobran y cuántas monedas dan.
  // `cfg` = { porToque, tope } (PP_CFG.sobrantes, js/comun/partida/ajustes.js). Las monedas no pasan del tope, pero la fiesta hace pop con todos.
  sobrantes(limite, toques, cfg) {
    const n = Math.max(0, Math.floor(Number(limite) || 0) - Math.max(0, Math.floor(Number(toques) || 0)));
    const por = Math.max(0, Math.floor(Number(cfg && cfg.porToque) || 0)), tope = Math.max(0, Math.floor(Number(cfg && cfg.tope) || 0));
    return Object.freeze({ toques: n, monedas: Math.min(tope, n * por) });
  },
  // Las monedas que suben de 0 a `total`: lo que se ve con `k` de 0 (empieza) a 1 (acaba); frena al final y siempre acaba en el total
  cuenta(total, k) {
    const f = Math.min(1, Math.max(0, k));
    return Math.round(total * (1 - (1 - f) * (1 - f) * (1 - f)));
  },
});

;
// Fans of Pop · PANTALLA DE VICTORIA, el dibujo (Pepins, 19-11-2026: «más grande, más cozy, más destellos, que sea una fiesta
// conseguir 3 estrellas, y para 1, 2 o 0 también hay que hacer algo»). La cabecera que comparten «nivel superado», el rescate y
// «mundo superado» (js/comun/pantallas/pantallas.js): rayos, destellos, las tres estrellas que caen con su campanita, la nota (¡Perfecto!, ¡Genial!,
// ¡Superado!) sobre el fondo y, debajo, un panel con las casillas de datos, la frase y las monedas que suben contando (Pepins,
// 19-11-2026: «lo quiero como la captura»). Los botones grandes van fuera del panel. Con 0 estrellas (sin
// toques), la misma pantalla en tranquilo: «¡Casi!» y cuánto te faltaba. Los botones y la fiesta, en js/comun/victoria/victoria-botones.js.
// Las reglas, en js/comun/victoria/victoria.js.
'use strict';
const PP_VIC_NOTA = { perfecto: '¡Perfecto!', genial: '¡Genial!', superado: '¡Superado!' };
const PP_VIC_ROTULO = { toques: 'Toques', minimo: 'Mejor marca', errores: 'Errores', tiempo: 'Tiempo', intento: 'Vez' };
const PP_VIC_CUENTA = 0.8;   // segundos que tardan las monedas en subir
// el reloj del nivel: solo corre mientras se puede jugar (ni con la cortinilla, ni con Lola hablando, ni con una ventana, ni en pausa)
function ppVictoriaReloj(T, dt) {
  if (T.hecho || T.parado || ppCortActiva() || PP_LOLA.actual || !$pp('#pp-modal').hidden) return;
  T.seg = (T.seg || 0) + dt;
}
// ¿tapa el tablero la ventana de victoria o de «sin toques»? Su velo es opaco y lo cubre todo (css/victoria.css), así que el bucle
// (ppFotograma, js/principal.js) no pinta el tablero mientras tanto (tarea 473). Con otra ventana encima (la Tienda), se vuelve a ver
function ppVictoriaTapa() {
  return !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-gana');
}
// lo que la pantalla necesita saber del nivel recién ganado
function ppVictoriaResumen(T) {
  return { duelo: !!T.nim, toques: T.toques, minimo: T.minimo, errores: T.nim ? T.nim.errores : 0, seg: T.seg || 0, intento: T.intento || 1 };
}
function ppVictoriaFrase(r) {
  const f = PP_VICTORIA.frase(r);
  if (f.clave === 'minimo') return tr('¡Con los toques justos!');
  if (f.clave === 'limpio') return tr('¡Ni un solo error!');
  if (f.clave === 'sinErrores') return tr('Las 3 estrellas: sin ningún error');
  return f.n === 1 ? tr('Las 3 estrellas: en 1 toque') : tr('Las 3 estrellas: en {n} toques', { n: f.n });
}
function ppVictoriaDatos(r) {
  return '<div class="pp-vic-datos">' + PP_VICTORIA.datos(r).map(d => `<div class="pp-vic-dato"><small>${tr(PP_VIC_ROTULO[d.clave])}</small><b>${d.valor}</b></div>`).join('') + '</div>';
}
// las monedas del nivel (suben contando) con el compañero celebrando al lado y el hueco del botón de doblarlas; debajo, de dónde
// salen (nivel y toques de sobra); y, si toca, el cofre de siempre (2.ª vuelta, tarea #157)
function ppVictoriaPremio(T) {
  const p = T.premio;
  if (!p) return '';
  const monedas = p.monedas ? `<div class="pp-vic-premio-fila">${ppVicSlimeHtml(T, true)}<p class="pp-premio pp-vic-premio">+<span class="pp-precio">${ppIcono('i-moneda', 40)}<span class="pp-vic-cuenta" data-total="${p.monedas}">0</span></span></p><span class="pp-vic-doble-hueco"></span></div>`
    + `<div class="pp-vic-premio-fila pp-vic-fila-baja">${ppVicDesglose(p)}</div>` : '';
  return monedas + ppPremioHtml({ monedas: 0, cofre: p.cofre, perlas: p.perlas });
}
// la parte de arriba: rayos, destellos, estrellas, el nivel y la palabra grande
function ppVictoriaCabeza(clase, estrellas, nivel, palabra) {
  return `<div class="pp-vic pp-vic-${clase}"><div class="pp-vic-rayos"></div><div class="pp-vic-brillos"></div>${ppEstrellasHtml(estrellas)}`
    + `<p class="pp-vic-nivel">${nivel || ''}</p><h2>${palabra}</h2></div>`;
}
// La ventana entera de victoria. `titulo`: si no se pasa, la nota según las estrellas.
function ppVictoriaHtml(T, titulo) {
  const r = ppVictoriaResumen(T), nota = PP_VICTORIA.nota(T.estrellas);
  return ppVictoriaCabeza(nota, T.estrellas, T.titulo, titulo || tr(PP_VIC_NOTA[nota]))
    + `<div class="pp-vic-panel">${ppVictoriaDatos(r)}<p class="pp-vic-frase">${ppVictoriaFrase(r)}</p>${ppVictoriaPremio(T)}${ppVicExtras(T)}${ppFeriaLinea(T)}${ppPaseLinea(T)}${ppComboLinea(T)}</div>`;
}
// un número que sube de `desde` a `hasta` en `seg` segundos, esperando `retraso` ms; frena al final
function ppVicCuenta(el, desde, hasta, seg = PP_VIC_CUENTA, retraso = 500) {
  if (!el) return;
  const t0 = performance.now() + retraso;
  const paso = ahora => {
    if (!el.isConnected) return;
    const k = (ahora - t0) / (seg * 1000);
    el.textContent = PP_BARRA_REGLAS.cifra(desde + PP_VICTORIA.cuenta(hasta - desde, k));   // con los puntos de los miles, como la barra (tarea #373)
    if (k < 1) requestAnimationFrame(paso);
  };
  el.textContent = PP_BARRA_REGLAS.cifra(desde); requestAnimationFrame(paso);
}
// Al volver de la Tienda (u Opciones o pausa) la ventana se dibuja otra vez: lo de entrada se salta hasta el final y lo que se repite (el
// compañero que brinca, el botón que late, los destellos) sigue a su ritmo de siempre, sin esperar su retraso (tarea #261: acortar la
// duración con CSS lo aceleraba 100 veces)
function ppVictoriaQuieta(t) {
  void t.offsetWidth;   // que las animaciones ya existan
  for (const a of t.getAnimations({ subtree: true })) {
    const c = a.effect.getComputedTiming();
    if (c.iterations === Infinity) a.currentTime = c.delay; else a.finish();
  }
}
// Lo que se mueve al abrir la ventana `t`: una campanita por estrella, la fiesta y las monedas subiendo.
// Al volver de la tienda (`T.vicVista`) ya no se repite: se ve todo como quedó.
function ppVictoriaAnima(t, T) {
  t.classList.add('pp-gana', 'pp-gana-' + Math.max(0, Math.min(3, T.estrellas || 0)));
  const palabra = t.querySelector('.pp-vic h2');
  if (palabra) palabra.dataset.brillo = palabra.textContent;   // la copia que hace de resplandor con 3 estrellas (css/victoria.css, tarea 473)
  const cuenta = t.querySelector('.pp-vic-cuenta');
  const ganado = T.premio ? (T.premio.monedas || 0) * (T.doblado ? 2 : 1) : 0;
  if (T.vicVista) { ppVictoriaQuieta(t); if (cuenta) cuenta.textContent = ganado; return; }
  T.vicVista = true;
  play('ppEstrellas', T.estrellas);
  if (T.estrellas >= 3) setTimeout(() => play('ppVictoria'), 1250);
  ppVictoriaFiesta(t, T.estrellas);
  ppVicCuenta(cuenta, 0, ganado);
  ppVicVuela(t, SAVE.monedas - ganado, ganado);   // y vuelan a la barra de arriba (js/comun/victoria/victoria-panel.js)
}
// abre una ventana de victoria con la cabecera y `extra` debajo (el texto del rescate o del mundo nuevo).
// `opc.vuelta`: la función que vuelve a abrir esta ventana al salir de la tienda; `opc.mapa`: si lleva el botón de ir al mapa.
function ppAbreVictoria(extra = '', ancha = false, titulo, opc = {}) {
  const T = PP_P.T, t = ppAbre(ppVictoriaHtml(T, titulo) + extra, ancha);
  const ganado = T.premio ? (T.premio.monedas || 0) * (T.doblado ? 2 : 1) : 0;
  if (!T.vicVista) T.vicFondo = ppVicFondo(T.estrellas, ppVicMundoFondo(T));   // el mismo fondo al volver de la tienda
  else ppVicFondoPon(T.vicFondo);
  ppVicBarra(T.vicVista ? SAVE.monedas : SAVE.monedas - ganado);   // la barra de arriba, nítida (js/comun/victoria/victoria-panel.js)
  ppVicMarcoPon(t.querySelector('.pp-vic-panel'), T);   // el marco del mundo (js/comun/victoria/victoria-marco.js)
  ppVictoriaAnima(t, T);
  ppVictoriaBotones(t, T, opc);
  ppVicEncaja(t);   // que quepa sin la barra de desplazamiento (js/comun/victoria/victoria-panel.js)
  return t;
}
/* ---------- 0 estrellas: sin toques ---------- */
// cuántas burbujas quedaban y cuántas había en el tablero del nivel
function ppVictoriaQuedan(T) {
  if (!T || !T.up || !T.mask) return { quedan: 0, total: 0 };
  let quedan = 0, total = 0;
  T.up.forEach((v, i) => { if (T.mask[i]) { total++; if (v > 0) quedan++; } });
  return { quedan, total };
}
function ppDerrotaBarra(T) {
  const { quedan, total } = ppVictoriaQuedan(T), p = PP_VICTORIA.progreso(quedan, total);
  if (!p.total) return '';
  return `<div class="pp-vic-barra"><span style="width:${p.pct}%"></span></div>`
    + `<p class="pp-vic-frase">${tr('Has explotado {a} de {b} burbujas', { a: p.hechas, b: p.total })}</p>`;
}
// La ventana de «sin toques» con el mismo aire que la de victoria, pero en tranquilo. `texto`: lo de los corazones.
function ppAbreDerrota(texto) {
  const T = PP_P.T, { quedan, total } = ppVictoriaQuedan(T), p = PP_VICTORIA.progreso(quedan, total);
  const palabra = p.pct >= 70 ? tr('¡Casi!') : tr('¡Sin toques!');
  const frase = p.pct >= 70 ? tr('¡Te faltaba poquito! A la próxima sale.') : tr('¡Ánimo! Prueba a empezar por otra burbuja.');
  const t = ppAbre(ppVictoriaCabeza('casi', 0, T && T.titulo, palabra)
    + `<div class="pp-vic-panel"><p class="pp-vic-frase">${frase}</p>${ppDerrotaBarra(T)}`
    + `<div class="pp-vic-premio-fila">${ppVicSlimeHtml(T, false)}<p class="pp-sub">${texto}</p></div>${ppVicRachaPerdida(T)}</div>`);
  ppVicFondo(0); ppVicBarra(SAVE.monedas);   // tonos fríos y la barra de arriba (js/comun/victoria/victoria-panel.js)
  ppVicMarcoPon(t.querySelector('.pp-vic-panel'), T);
  t.classList.add('pp-gana', 'pp-gana-0');
  ppVictoriaFiesta(t, 0);
  ppVicEncaja(t);
  return t;
}

;
// Fans of Pop · REGLAS DEL CONFETI de la victoria (tarea 458): dominio puro, sin pantalla, sin azar propio y sin reloj. Dice cómo
// cae cada trocito (la curva cubic-bezier(.25,.6,.5,1) de antes, en código) y dónde está cuando han pasado t segundos.
// Lo pinta en un solo lienzo js/comun/victoria/confeti-lienzo.js.
'use strict';
const PP_CONFETI_R = (() => {
  const X1 = 0.25, Y1 = 0.6, X2 = 0.5, Y2 = 1;   // la curva de la caída
  const CAIDA = 1.05;       // cae 105 % del alto de la pantalla
  const DESVANECE = 0.85;   // desde aquí del tiempo se va apagando
  const bez = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  const dbez = (t, a, b) => 3 * a * (1 - t) * (1 - t) + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  // t de la curva cuya x vale p: Newton y, si se atasca, bisección
  function resuelve(p) {
    let t = p;
    for (let i = 0; i < 8; i++) {
      const e = bez(t, X1, X2) - p, d = dbez(t, X1, X2);
      if (Math.abs(e) < 1e-7) return t;
      if (d < 1e-6) break;
      t -= e / d;
    }
    let a = 0, b = 1; t = p;
    for (let i = 0; i < 40; i++) {
      t = (a + b) / 2;
      if (bez(t, X1, X2) < p) a = t; else b = t;
    }
    return t;
  }
  // la curva evaluada en p (0 a 1)
  const curva = p => {
    if (!(p > 0)) return 0;
    if (p >= 1) return 1;
    return bez(resuelve(p), Y1, Y2);
  };
  const num = (v, d) => (Number.isFinite(v) ? v : d);
  const mezcla = (a, b, u) => a + u * (b - a);
  // n piezas con su sitio, tamaño, color, recorrido, giro, cuándo salen (desde, en s) y cuánto duran (dura, en s)
  function piezas(n, colores, retraso, azar) {
    if (!Number.isInteger(n) || n <= 0 || !Array.isArray(colores) || !colores.length || typeof azar !== 'function') return Object.freeze([]);
    const r = num(retraso, 0), lista = [];
    for (let k = 0; k < n; k++) {
      const l = mezcla(0, 100, azar()), giro = mezcla(-540, 540, azar()), dx = mezcla(-60, 60, azar());
      const desde = r + mezcla(0.8, 1.8, azar()), dura = mezcla(2.2, 3.6, azar()), tam = mezcla(8, 16, azar());
      lista.push(Object.freeze({ l, tam, color: colores[k % colores.length], dx, giro, desde, dura }));
    }
    return Object.freeze(lista);
  }
  // dónde está la pieza a los t segundos de lanzar la tanda; null si aún no sale o ya acabó. giro en radianes
  function en(pieza, t, alto) {
    const local = t - pieza.desde;
    if (!(local >= 0) || local >= pieza.dura) return null;
    const p = local / pieza.dura, c = curva(p);
    const alfa = p <= DESVANECE ? 1 : 1 - curva((p - DESVANECE) / (1 - DESVANECE));
    return { dx: c * pieza.dx, dy: c * CAIDA * num(alto, 0), giro: c * pieza.giro * Math.PI / 180, alfa };
  }
  const acabada = (lista, t) => lista.every(p => t - p.desde >= p.dura);
  return Object.freeze({ curva, piezas, en, acabada });
})();

;
// Fans of Pop · EL CONFETI DE LA VICTORIA EN UN LIENZO (tarea 458): antes eran hasta 210 <i> animados con CSS, que daban tirones en
// el móvil; ahora un solo <canvas> con requestAnimationFrame, con las cuentas de js/comun/victoria/confeti-reglas.js. Se ve igual que antes.
'use strict';
const PP_CONFETI_LIENZO = (() => {
  let est = null;   // lo que hay vivo: { capa, lienzo, ctx, piezas, t0 }
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // el lienzo, del tamaño de la capa por la densidad de la pantalla
  function ajusta(e) {
    const dpr = window.devicePixelRatio || 1, w = e.capa.clientWidth, h = e.capa.clientHeight;
    if (e.lienzo.width !== Math.round(w * dpr) || e.lienzo.height !== Math.round(h * dpr)) {
      e.lienzo.width = Math.round(w * dpr); e.lienzo.height = Math.round(h * dpr);
    }
    e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  function trozo(ctx, p, d, w) {
    const alto = p.tam * 0.55;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, d.alfa));
    ctx.translate(p.l / 100 * w + p.tam / 2 + d.dx, -20 + alto / 2 + d.dy);
    ctx.rotate(d.giro);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-p.tam / 2, -alto / 2, p.tam, alto, 3); else ctx.rect(-p.tam / 2, -alto / 2, p.tam, alto);
    ctx.fill();
    ctx.restore();
  }
  function fin(e) {
    if (est === e) est = null;
    e.capa.remove();
  }
  function cuadro(e) {
    if (est !== e) return;
    if (!e.capa.isConnected) { est = null; return; }
    const t = (performance.now() - e.t0) / 1000;
    if (PP_CONFETI_R.acabada(e.piezas, t)) { fin(e); return; }
    const { w, h } = ajusta(e);
    e.ctx.clearRect(0, 0, w, h);
    for (const p of e.piezas) {
      const d = PP_CONFETI_R.en(p, t, window.innerHeight);
      if (d) trozo(e.ctx, p, d, w);
    }
    requestAnimationFrame(() => cuadro(e));
  }
  function crea() {
    const capa = document.createElement('div'); capa.className = 'pp-vic-fiesta';
    const lienzo = document.createElement('canvas'); lienzo.className = 'pp-vic-confeti-lienzo';
    capa.appendChild(lienzo);
    $pp('#pp-modal').appendChild(capa);
    return { capa, lienzo, ctx: lienzo.getContext('2d'), piezas: [], t0: performance.now() };
  }
  // lanza n trocitos de confeti (tras `retraso` s); si ya hay un lienzo vivo, se suman a él
  function lanza(n, colores, retraso = 0) {
    if (!n) return;
    const nuevas = PP_CONFETI_R.piezas(n, colores, retraso, Math.random);   // el azar es solo adorno
    if (!nuevas.length) return;
    const nuevo = !(est && est.capa.isConnected);
    if (nuevo) est = crea();
    const e = est, atraso = (performance.now() - e.t0) / 1000;
    e.piezas = e.piezas.concat(nuevas.map(p => Object.freeze({ ...p, desde: p.desde + atraso })));
    if (nuevo && sinMovimiento()) return;   // el CSS esconde la capa; sin bucle
    if (nuevo) requestAnimationFrame(() => cuadro(e));
  }
  // quita lo que haya (para dejar sitio a otra victoria)
  function para() {
    if (est) fin(est);
  }
  return Object.freeze({ lanza, para });
})();

;
// Fans of Pop · PANTALLA DE VICTORIA, los botones y la fiesta (Pepins, 19-11-2026: «más opciones, lo de compartir y tal, más
// destellos, que sea una fiesta»). La tienda, doblar las monedas viendo un anuncio,
// compartir el resultado e ir al mapa; y el confeti, los destellos y las burbujitas, que salen según las estrellas
// (PP_VICTORIA.fiesta, js/comun/victoria/victoria.js). La ventana, en js/comun/victoria/pantalla-victoria.js.
'use strict';
const PP_VIC_WEB = 'https://fansof.games/games/pop/';
const PP_VIC_CONFETI = ['#ffd64a', '#ff6eb5', '#6ad1ff', '#7be08a', '#ffa64d', '#fff3a8'];
// lo que pone «Doblar» (tarea #187): x2, la palabra y lo que ganas de más con su moneda, más la luz que lo cruza (css/victoria.css)
const ppVictoriaDobleHtml = m => `<i class="pp-vic-doble-halo" aria-hidden="true"></i><i class="pp-vic-doble-luz" aria-hidden="true"></i><span class="pp-vic-x2">x2</span>`
  + `<span class="pp-vic-doble-txt">${tr('Doble con vídeo')}</span><span class="pp-vic-doble-mas">+${ppMonedasHtml(m, 26)}</span>`;
// doblar las monedas del nivel viendo un anuncio (una vez por nivel ganado); grande y a lo ancho del panel
function ppVictoriaDoble(t, T) {
  const hueco = t.querySelector('.pp-vic-doble-hueco'), m = T.premio && T.premio.monedas;
  if (!hueco || !m || !ppHayAnuncios()) return;
  if (T.doblado) { hueco.innerHTML = `<span class="pp-vic-doblado">${tr('¡Doblado!')}</span>`; return; }
  // se apaga al primer toque: un doble toque no abre dos anuncios (tarea #180); si no se ve entero, vuelve a encenderse
  const b = ppBoton('', 'pp-btn2 pp-pago pp-vic-doble', () => {   // dorado: es un premio de más (tarea #143)
    if (b.disabled) return;
    b.disabled = true;
    ppVerAnuncio('pop-doblar', () => ppVictoriaDobla(t, T), () => { b.disabled = false; });
  });
  b.innerHTML = ppVictoriaDobleHtml(m);
  hueco.appendChild(b);
}
function ppVictoriaDobla(t, T) {
  if (T.doblado) return;
  const m = T.premio.monedas; T.doblado = true; SAVE.monedas += m; ppGuarda(); play('ppPremio');
  ppVicCuenta(t.querySelector('.pp-vic-cuenta'), m, m * 2, 0.6, 0);
  ppVicVuela(t, SAVE.monedas - m, m, 300);   // las del anuncio también vuelan a la barra (js/comun/victoria/victoria-panel.js)
  ppVictoriaDoble(t, T);   // el botón deja sitio a «¡Doblado!»
  ppVictoriaFiesta(t, 2);   // al doblar, otra tanda de confeti
}
// el texto para compartir: el nivel, las estrellas y cómo lo hiciste
function ppVictoriaTextoCompartir(T) {
  const r = ppVictoriaResumen(T), est = PP_VICTORIA.estrellasTexto(T.estrellas), t = PP_VICTORIA.reloj(r.seg), nivel = T.titulo || 'Fans of Pop';
  if (r.duelo) return tr('{nivel} de Fans of Pop: {est} con {e} errores en {t}. ¿Me superas?', { nivel, est, e: r.errores, t });
  return tr('{nivel} de Fans of Pop: {est} en {n} toques ({t}). ¿Me superas?', { nivel, est, n: r.toques, t });
}
// compartir con lo que tenga el móvil; si no hay, se copia y se avisa en el mismo botón
function ppVictoriaCompartir(T, b) {
  const texto = ppVictoriaTextoCompartir(T);
  play('select');
  if (navigator.share) { navigator.share({ title: 'Fans of Pop', text: texto, url: PP_VIC_WEB }).catch(() => {}); return; }
  const avisa = msg => { const antes = b.innerHTML; b.textContent = msg; setTimeout(() => { if (b.isConnected) b.innerHTML = antes; }, 1800); };
  if (navigator.clipboard) navigator.clipboard.writeText(texto + ' ' + PP_VIC_WEB).then(() => avisa(tr('¡Copiado!')), () => avisa(PP_VIC_WEB));
  else avisa(PP_VIC_WEB);
}
// el pie, debajo de ¡SIGUIENTE! y separado de él (tarea #143, Pepins 20-11-2026): una fila con COMPARTIR (secundario, con su
// dibujito) y TIENDA (pago, dorado; abre las bandejas, lo que se compra con monedas). ¡SIGUIENTE! queda solo y es el que manda
const PP_VIC_ICONO_COMPARTIR = '<svg class="pp-vic-comp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">'
  + '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
function ppVictoriaPie(t, T, opc) {
  const fila = document.createElement('div'); fila.className = 'pp-vic-pie';
  const comp = ppBoton('', 'pp-btn2 pp-sec pp-vic-compartir', () => ppVictoriaCompartir(T, comp));
  comp.innerHTML = PP_VIC_ICONO_COMPARTIR + `<span>${tr('COMPARTIR')}</span>`;
  fila.append(comp, ppBoton(tr('TIENDA'), 'pp-btn2 pp-pago', () => ppTienda(opc.vuelta || null, 'bandejas')));
  t.appendChild(fila);
}
// «A por 3 estrellas»: un botoncito junto a la frase, dentro del panel, si te ha faltado alguna
function ppVictoriaOtraVez(t, T, opc) {
  const frase = t.querySelector('.pp-vic-panel .pp-vic-frase');
  if (!opc.otraVez || !frase || T.estrellas >= 3) return;
  frase.insertAdjacentElement('afterend', ppBoton(tr('A por 3 estrellas') + ' ›', 'pp-vic-otra', ppOtraVez));
}
function ppVictoriaBotones(t, T, opc) {
  ppVictoriaDoble(t, T);
  ppVictoriaOtraVez(t, T, opc);
  ppVictoriaPie(t, T, opc);
}
/* ---------- la fiesta ---------- */
const ppVicAzar = (a, b) => a + Math.random() * (b - a);   // solo para el adorno: dónde cae cada trocito
// los destellos que parpadean alrededor de las estrellas
function ppVictoriaBrillos(t, n) {
  const caja = t.querySelector('.pp-vic-brillos'); if (!caja) return;
  for (let k = 0; k < n; k++) {
    const s = document.createElement('i');
    s.style.cssText = `left:${ppVicAzar(4, 92)}%;top:${ppVicAzar(0, 70)}%;--tam:${ppVicAzar(12, 26)}px;animation-delay:${ppVicAzar(0.9, 2.6)}s,${ppVicAzar(0.9, 2.6)}s`;
    caja.appendChild(s);
  }
}
// burbujitas que suben (0 o 1 estrella); se quitan solas. El confeti va en un lienzo: js/comun/victoria/confeti-lienzo.js
function ppVictoriaLluvia(n, clase, colores, retraso = 0) {
  if (!n) return;
  const capa = document.createElement('div'); capa.className = 'pp-vic-fiesta';
  for (let k = 0; k < n; k++) {
    const p = document.createElement('i'); p.className = clase;
    p.style.cssText = `left:${ppVicAzar(0, 100)}%;background:${colores[k % colores.length]};--giro:${ppVicAzar(-540, 540)}deg;--dx:${ppVicAzar(-60, 60)}px;`
      + `animation-delay:${retraso + ppVicAzar(0.8, 1.8)}s;animation-duration:${ppVicAzar(2.2, 3.6)}s;--tam:${ppVicAzar(8, 16)}px`;
    capa.appendChild(p);
  }
  $pp('#pp-modal').appendChild(capa);
  setTimeout(() => capa.remove(), 6500 + retraso * 1000);
}
function ppVictoriaFiesta(t, estrellas) {
  PP_CONFETI_LIENZO.para();
  $pp('#pp-modal').querySelectorAll('.pp-vic-fiesta').forEach(c => c.remove());
  if (estrellas >= 3) setTimeout(() => ppVibra([20, 40, 20, 40, 60]), 950);   // el móvil vibra al caer la tercera (y la ventana tiembla, CSS)
  const f = PP_VICTORIA.fiesta(estrellas);
  ppVictoriaBrillos(t, f.brillos);
  for (let k = 0; k < (f.oleadas || 0); k++) PP_CONFETI_LIENZO.lanza(f.confeti, PP_VIC_CONFETI, k * 1.3);   // una tanda tras otra
  ppVictoriaLluvia(f.burbujas, 'pp-vic-burbuja', ['rgba(255,255,255,0.55)']);
}

;
// Fans of Pop · PANTALLA DE VICTORIA, 2.ª vuelta (tarea #157, boceto aprobado por Pepins el 19-11-2026): la barra de arriba propia
// y nítida (corazones, monedas y perlas, por encima del velo), el fondo al azar entre los colores de la nota, el compañero del
// equipo celebrando (o triste al perder), el desglose de las monedas, la racha y la hucha en el panel, y las monedas que vuelan
// del panel a la barra mientras el número sube contando. La ventana, en js/comun/victoria/pantalla-victoria.js; las reglas, en js/comun/victoria/victoria.js.
'use strict';
const PP_VIC_VUELO = Object.freeze({ monedas: 8, dura: 650, cada: 70, espera: 1500 });   // cuántas monedas vuelan y cuándo (ms)
/* ---------- el fondo ---------- */
// el velo toma los colores de un fondo de la nota, al azar (PP_VICTORIA.fondo); sin toques, tonos fríos
// `mundo`: el fondo del mundo del nivel (PP_MUNDOS[m].fondo), para el que tiene uno propio (el Espacio, tarea 467)
function ppVicFondo(estrellas, mundo) { return ppVicFondoPon(PP_VICTORIA.fondo(estrellas, Math.random(), mundo, ppVicMarcosPintados())); }   // los fondos claros de mundo, solo con los marcos pintados (js/comun/victoria/victoria-marco.js)
function ppVicFondoPon(f) {
  const m = $pp('#pp-modal');
  if (!f) return f;
  const forma = f.lineal ? 'linear-gradient(180deg' : 'radial-gradient(circle at 50% 28%';
  m.style.setProperty('--vic-fondo', `${forma}, ${f.c1}, ${f.c2} 85%)`); m.style.setProperty('--vic-panel', f.panel);
  if (f.tinta) m.style.setProperty('--vic-tinta', f.tinta); else m.style.removeProperty('--vic-tinta');   // sobre un panel claro, el texto en el color oscuro del mundo (css/victoria.css, tarea 475)
  return f;
}
/* ---------- la barra de arriba ---------- */
// `monedas`: lo que se ve al abrir (sin lo ganado: lo suben las monedas al llegar volando). La barra es la misma pastilla que en el camino
// y el nivel (tarea #373, js/comun/pantallas/barra-recursos.js); los corazones, como los eligió Pepins en el reporte 53 (tarea #344)
const ppVicBarraHtml = monedas => ppBarraRecursosHtml(monedas);
// la barra va en la ventana (#pp-modal), fuera de la tarjeta, para que no se mueva con ella; se cambia en cada victoria
function ppVicBarra(monedas) {
  const m = $pp('#pp-modal');
  m.querySelectorAll('.pp-vic-arriba').forEach(b => b.remove());
  m.insertAdjacentHTML('afterbegin', ppVicBarraHtml(monedas));
}
/* ---------- el compañero ---------- */
// el primero del equipo de ese modo; si no hay, Lola
function ppVicCompanero(T) {
  const eq = typeof ppEquipoDe === 'function' && T && T.d ? ppEquipoDe(ppModoDeNivel(T.d)) : [];
  return (eq && eq[0]) || 'lola';
}
function ppVicSlimeHtml(T, feliz) {
  const id = ppVicCompanero(T), dibujo = typeof ppViaDibujoHtml === 'function' ? ppViaDibujoHtml(id, 96) : ppIcono('sl-' + id, 96);
  return `<div class="pp-vic-slime ${feliz ? 'pp-feliz' : 'pp-triste'}">${dibujo}${feliz ? '<i></i><i></i><i></i>' : '<b></b>'}</div>`;
}
/* ---------- el desglose, la racha y la hucha ---------- */
function ppVicDesglose(p) {
  if (!p || !p.monedas) return '';
  const base = p.monedas - (p.sobran || 0);
  const partes = [tr('Nivel +{n}', { n: base })];
  if (p.sobran) partes.push(tr('Toques extra +{n}', { n: p.sobran }));
  return `<span class="pp-vic-desglose">${partes.join(' · ')}</span>`;
}
function ppVicRacha(a) {
  const max = PP_CFG.racha.max, n = ppRachaToques();
  if (!n && !a.racha) return '';
  let pips = '';
  for (let k = 0; k < max; k++) pips += `<i class="${k < n ? 'pp-on' : ''}${a.nuevo && k === n - 1 && n > a.racha ? ' pp-vic-nueva' : ''}"></i>`;
  const txt = !n ? '' : n === 1 ? tr('+1 toque al empezar') : tr('+{n} toques al empezar', { n });
  return `<div class="pp-vic-extra">${ppIcono('i-racha', 50, '#ff9a4a')}<div><b>${tr('Victorias seguidas')}</b><span class="pp-vic-pips">${pips}</span><small>${txt}</small></div></div>`;
}
function ppVicHucha(a) {
  if (typeof ppPrimerosVe === 'function' && !ppPrimerosVe('hucha')) return '';
  const H = PP_CFG.hucha, n = SAVE.hucha || 0, mas = n - (a.hucha || 0), pct = Math.round(Math.min(1, n / H.max) * 100);
  return `<div class="pp-vic-extra">${ppIcono('i-hucha', 50, '#ffd1ec')}<div><b>${tr('Hucha')}${mas > 0 ? ` <em>+${mas}</em>` : ''}</b>`
    + `<span class="pp-vic-mini"><span style="width:${pct}%"></span></span><small>${tr('{a} / {b} perlas', { a: n, b: H.max })}</small></div></div>`;
}
// la fila de racha y hucha (solo en un nivel del camino, no en duelos sueltos)
function ppVicExtras(T) {
  const a = T && T.antes; if (!a) return '';
  const h = ppVicRacha(a) + ppVicHucha(a);
  return h ? `<div class="pp-vic-extras">${h}</div>` : '';
}
// en «¡Casi!»: si al perder el corazón se ha ido la racha, se dice
function ppVicRachaPerdida(T) {
  const antes = T && T.rachaAntes;
  const ahora = SAVE.racha || 0;
  if (!antes || ahora >= antes) return '';   // sin racha, o a salvo (Racha a salvo): nada que decir
  // la racha baja un escalón (tarea #186): si aún queda, se dice cuánto; si era de 1, se ha ido
  const [titulo, pie] = ahora > 0
    ? [tr('Bajan tus victorias seguidas'), ppTextoRacha(ahora)]
    : [tr('Se acabaron las victorias seguidas'), tr('Gana sin perder corazones para recuperarlas')];
  return `<div class="pp-vic-aviso">${ppIcono('i-racha', 50, '#ff9a4a')}<div><b>${titulo}</b><small>${pie}</small></div></div>`;
}
const ppTextoRacha = n => (n === 1 ? tr('Ahora empiezas los niveles con +1 toque') : tr('Ahora empiezas los niveles con +{n} toques', { n }));
// en la ventana de «¡Sin toques!» (js/comun/tienda/tienda.js): una línea con lo que te da la racha, sin avisar de lo que se pierde (tarea #186)
// sin «Ahora»: aquí no ha cambiado nada, solo se recuerda lo que da la racha (Pepins, 20-11-2026)
function ppVicAvisoRacha() {
  const n = SAVE.racha || 0;
  return `<p class="pp-sub">${n === 1 ? tr('Victorias seguidas: +1 toque por nivel') : tr('Victorias seguidas: +{n} toques por nivel', { n })}</p>`;
}
/* ---------- las monedas que vuelan a la barra ---------- */
// una moneda (u otro dibujo `ico`, p. ej. el regalo de un estreno) que vuela de `a` a `b` (rectángulos de pantalla) en curva; al llegar, `llega()`
function ppVicMoneda(a, b, retraso, llega, ico = 'i-moneda') {
  const img = document.createElement('img');
  img.src = (PP_LISO ? 'img-liso' : 'img') + '/' + ico + '.png'; img.alt = '';
  ppVicVuelaNodo(img, a, b, retraso, llega);
}
// lo mismo con cualquier icono (`nodo`, que se copia si está en la página): también lo usa RECOGER TODO del pase (js/comun/pase/pase.js)
function ppVicVuelaNodo(nodo, a, b, retraso, llega) {
  const img = nodo.isConnected ? nodo.cloneNode(true) : nodo, lado = a.width;
  img.classList.add('pp-vic-vuela');
  Object.assign(img.style, { left: a.left + 'px', top: a.top + 'px', width: lado + 'px', height: lado + 'px', margin: '0' });   // sin pisar su color (bolita)
  document.body.appendChild(img);
  const dx = b.left + b.width / 2 - (a.left + lado / 2), dy = b.top + b.height / 2 - (a.top + lado / 2);
  const anim = img.animate([{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.25 - 60}px, ${dy * 0.5}px) scale(1.15)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.75)`, opacity: 0.9 }], { duration: PP_VIC_VUELO.dura, delay: retraso, easing: 'ease-in', fill: 'both' });
  anim.onfinish = () => { img.remove(); llega(); };
}
// todas las monedas de `ganado`; el número de la barra cuenta de `desde` a `desde + ganado` mientras llegan
function ppVicVuela(t, desde, ganado, espera = PP_VIC_VUELO.espera) {
  const ori = t.querySelector('.pp-vic-premio .pp-ico'), barra = $pp('#pp-modal .pp-vic-caja-mon'), num = $pp('#pp-modal .pp-vic-mon');
  if (!ori || !barra || !num || !ganado) return;
  setTimeout(() => {
    if (!ori.isConnected) return;
    const a = ori.getBoundingClientRect(), b = barra.querySelector('.pp-ico').getBoundingClientRect(), n = Math.min(PP_VIC_VUELO.monedas, ganado);
    let llegadas = 0;
    const llega = () => {
      if (llegadas++ === 0) ppVicCuenta(num, desde, desde + ganado, (n * PP_VIC_VUELO.cada + 200) / 1000, 0);
      barra.classList.remove('pp-brilla'); void barra.offsetWidth; barra.classList.add('pp-brilla');
      play('ppPop', llegadas);
    };
    for (let k = 0; k < n; k++) ppVicMoneda(a, b, k * PP_VIC_VUELO.cada, llega);
  }, espera);
}
/* ---------- que quepa sin desplazar ---------- */
// En una pantalla baja la ventana no cabía y salía la barra gris de desplazamiento (Pepins, 19-11-2026, alfa b1314: «es horrible»;
// eligió que quepa siempre). Primero se aprieta (.pp-vic-justa: menos huecos, estrellas y letras algo menores) y, si aún no
// cabe, se encoge entera con zoom (--vic-zoom). Va un fotograma después, cuando ya están los botones que pone cada ventana.
function ppVicEncaja(t) {
  requestAnimationFrame(() => {
    if (!t.isConnected || !t.classList.contains('pp-gana')) return;
    const m = t.parentElement, cs = getComputedStyle(m);
    const libre = m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    t.style.setProperty('--vic-zoom', '1');
    if (t.scrollHeight <= libre) return;
    t.classList.add('pp-vic-justa');
    if (t.scrollHeight > libre) t.style.setProperty('--vic-zoom', String(Math.max(0.6, libre / t.scrollHeight)));
  });
}

;
// Fans of Pop · CÓMO SE MONTA EL MARCO PINTADO DEL PANEL DE VICTORIA (tarea 475, Pepins, 30-11-2026: «se siguen viendo partidos»).
// Yoshi pintó cada marco como un dibujo cuadrado y el panel es más alto: repetir el trozo central de un lado dejaba un escalón en
// cada unión, porque donde acaba ese trozo no coincide con donde empieza. Aquí el lado se recorre «en vaivén»: se avanza por el
// trozo, se vuelve atrás en espejo y se sigue. Cada unión es un borde contra sí mismo, así que siempre encaja, y el largo sale
// exacto sin estirar nada, sea cual sea el tamaño del panel. Solo cuentas: sin DOM ni canvas (el dibujo, en js/comun/victoria/victoria-marco.js).
'use strict';
const PP_VIC_MONTAJE = (() => {
  // dónde se corta cada dibujo (px de la imagen: arriba, derecha, abajo, izquierda). El de Sakura lleva flores junto a las esquinas
  // y las corta más grandes para que entren enteras (reporte 102)
  const CORTES = Object.freeze({ '': Object.freeze([164, 164, 164, 164]), sakura: Object.freeze([190, 170, 164, 280]) });
  const ESCALA = 112 / 164;   // de px de la imagen a px de pantalla: la esquina de 164 se ve a 112
  const cortes = nombre => CORTES[nombre] || CORTES[''];
  const tramo = (de, a, espejo) => Object.freeze({ de, a, espejo });
  // los tramos de un lado de `largo` hechos con un trozo de `pieza` (las dos medidas en lo mismo). Cada tramo dice qué parte del
  // trozo se pinta (de `de` a `a`) y si va en espejo. Si el lado es más corto que el trozo, va el trozo entero y se encoge (`encoge`)
  function tramos(largo, pieza) {
    if (!(largo > 0) || !(pieza > 0)) return Object.freeze({ encoge: 1, tramos: Object.freeze([]) });
    if (largo <= pieza) return Object.freeze({ encoge: largo / pieza, tramos: Object.freeze([tramo(0, pieza, false)]) });
    const sobra = largo - pieza, vueltas = Math.ceil(sobra / (2 * pieza)), paso = sobra / (2 * vueltas);
    const giro = (pieza + paso) / 2;   // el vaivén va centrado: lo que hay junto a las esquinas no se repite
    const lista = [tramo(0, giro, false)];
    for (let v = 0; v < vueltas; v++) lista.push(tramo(giro - paso, giro, true), tramo(giro - paso, giro, false));
    lista.push(tramo(giro, pieza, false));
    return Object.freeze({ encoge: 1, tramos: Object.freeze(lista) });
  }
  // las medidas del marco de la imagen `iw`×`ih` montado en una caja de `ancho`×`alto` px de pantalla
  function plan(nombre, iw, ih, ancho, alto) {
    const [t, r, b, l] = cortes(nombre);
    return Object.freeze({ corte: Object.freeze({ t, r, b, l }), escala: ESCALA,
      horizontal: tramos(ancho / ESCALA - l - r, iw - l - r), vertical: tramos(alto / ESCALA - t - b, ih - t - b) });
  }
  return Object.freeze({ ESCALA, cortes, tramos, plan });
})();

;
// Fans of Pop · EL MARCO DEL PANEL DE VICTORIA DE CADA MUNDO (tarea #168, Pepins, 19-11-2026: «este marquito blanco lo quiero
// personalizado por mundo, así es muy soso»). De momento va por código, como el boceto que vio (sin la costura de puntos, que le
// parecía muy fea): el borde, las casillas y las cajitas del color del mundo, un remate en el borde (hojitas, glaseado, olas…)
// y tres de las cositas que flotan en ese mundo en las esquinas. Con el flag 'marcos-victoria', encima va el marco que pintó Yoshi para
// ese mundo (img-liso/vm-<mundo>.png, Pepins los dio por buenos el 22-11-2026), montado en un lienzo con los lados en vaivén (tarea 475,
// js/comun/victoria/victoria-marco-montaje.js): si la imagen no carga, se queda el de código. El dibujo, en css/victoria-marco.css; el panel, en js/comun/victoria/pantalla-victoria.js.
'use strict';
const pvMarco = (c1, c2, remate, adornos) => Object.freeze({ c1, c2, remate, adornos: Object.freeze(adornos) });
// por el fondo del mundo (PP_MUNDOS[m].fondo); los adornos son flotantes de ese mundo (PP_FLOTA_MUNDO, js/comun/dibujo/sprites.js)
const PP_VIC_MARCOS = Object.freeze({
  'fondo-jardin': pvMarco('#7bd88f', '#3fae5d', 'hojas', ['f-mariposa', 'f-mariquita', 'f-girasol']),
  'fondo-pasteleria': pvMarco('#ff8fc0', '#e0559a', 'glaseado', ['f-cupcake', 'f-donut', 'f-macaron']),
  'fondo-heladeria': pvMarco('#8fe3d8', '#3fb5a6', 'glaseado', ['f-helado', 'f-polo', 'f-cucurucho']),
  'fondo-playa': pvMarco('#4fd1e8', '#1f9fbf', 'olas', ['f-cangrejo', 'f-estrellamar', 'f-sandia']),
  'fondo-feria': pvMarco('#ffd04d', '#d99a00', 'luces', ['f-algodon', 'f-globo', 'f-palomitas']),
  'fondo-nubes': pvMarco('#9fd4ff', '#4a9be0', 'nubes', ['f-nube', 'f-arcoiris', 'f-unicornio']),
  'fondo-bosque': pvMarco('#8ccf6a', '#4c8f2f', 'hojas', ['f-seta', 'f-zorrito', 'f-bellota']),
  'fondo-mar': pvMarco('#4fb8f0', '#1f74c8', 'olas', ['f-pezglobo', 'f-caballitomar', 'f-conchita']),
  'fondo-sakura': pvMarco('#ffb0cf', '#e06a9a', 'petalos', ['f-farolillo', 'f-sakura', 'f-dango']),
  'fondo-espacio': pvMarco('#6f7cf0', '#3a44b8', 'estrellas', ['f-planeta', 'f-cohetito', 'f-luna']),
});
// el fondo del mundo del nivel `T` (PP_MUNDOS[m].fondo; null si no es un nivel de un mundo): con él se elige el fondo de la victoria
function ppVicMundoFondo(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return M ? M.fondo : null;
}
// el marco del nivel `T` (null si no es un nivel de un mundo: entonces el panel lleva el borde blanco de siempre)
function ppVicMarcoDe(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return (M && PP_VIC_MARCOS[M.fondo]) || null;
}
// flag 'marcos-victoria' (tarea #168): el marco pintado por Yoshi. Se pregunta en el momento, para que abrirlo llegue sin recargar
const ppVicMarcosPintados = () => NUCLEO.flag('marcos-victoria', 'Pop: marcos de victoria pintados por mundo (tarea #168)', false);
// la imagen del marco pintado del nivel `T` (null si no es de un mundo): el del Jardín es img-liso/vm-jardin.png
function ppVicMarcoImg(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return M && PP_VIC_MARCOS[M.fondo] ? 'img-liso/' + M.fondo.replace(/^fondo-/, 'vm-') + '.png' : null;
}
// el nombre del marco ('sakura' de img-liso/vm-sakura.png): con él se eligen sus cortes (js/comun/victoria/victoria-marco-montaje.js)
const ppVicMarcoNombre = src => (/vm-([a-z]+)\.png$/.exec(src) || [])[1] || '';
const PP_VIC_MARCO_FUERA = 20;   // lo que el marco sobresale del panel por cada lado (px; el mismo que en css/victoria-marco.css)
// un tramo de un lado, del derecho o en espejo. `o` dice el lado: dónde está su trozo en la imagen y dónde cae en el lienzo
function ppVicMarcoTrozo(ctx, im, o, x, d, largo) {
  const giro = x.espejo ? -1 : 1, ini = x.espejo ? d + largo : d;
  ctx.save();
  if (o.horizontal) {
    ctx.translate(ini, o.fijoD); ctx.scale(giro, 1);
    ctx.drawImage(im, o.s + x.de, o.fijoS, x.a - x.de, o.gS, 0, 0, largo, o.gD);
  } else {
    ctx.translate(o.fijoD, ini); ctx.scale(1, giro);
    ctx.drawImage(im, o.fijoS, o.s + x.de, o.gS, x.a - x.de, 0, 0, o.gD, largo);
  }
  ctx.restore();
}
// un lado entero, tramo a tramo, de `o.d0` a `o.d0 + o.largo`. Cada unión cae en un píxel entero para que no quede una rayita
function ppVicMarcoLado(ctx, im, lado, o) {
  const total = lado.tramos.reduce((s, x) => s + (x.a - x.de), 0);
  if (!(total > 0) || !(o.largo > 0)) return;
  const f = o.largo / total;
  let pos = 0;
  for (const x of lado.tramos) {
    const d1 = Math.round(o.d0 + pos * f);
    pos += x.a - x.de;
    const d2 = Math.round(o.d0 + pos * f);
    if (d2 > d1) ppVicMarcoTrozo(ctx, im, o, x, d1, d2 - d1);
  }
}
// el marco entero en el lienzo, para una caja de `ancho`×`alto` px de pantalla: las 4 esquinas tal cual y los 4 lados en vaivén
// (PP_VIC_MONTAJE, js/comun/victoria/victoria-marco-montaje.js); el centro no se pinta
function ppVicMarcoDibuja(lienzo, im, nombre, ancho, alto, dpr) {
  const W = Math.round(ancho * dpr), H = Math.round(alto * dpr), iw = im.naturalWidth, ih = im.naturalHeight;
  const p = PP_VIC_MONTAJE.plan(nombre, iw, ih, ancho, alto), c = p.corte, e = p.escala * dpr;
  const l = Math.round(c.l * e), r = Math.round(c.r * e), t = Math.round(c.t * e), b = Math.round(c.b * e);
  lienzo.width = W; lienzo.height = H;
  const ctx = lienzo.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(im, 0, 0, c.l, c.t, 0, 0, l, t);
  ctx.drawImage(im, iw - c.r, 0, c.r, c.t, W - r, 0, r, t);
  ctx.drawImage(im, 0, ih - c.b, c.l, c.b, 0, H - b, l, b);
  ctx.drawImage(im, iw - c.r, ih - c.b, c.r, c.b, W - r, H - b, r, b);
  const horizontal = { horizontal: true, s: c.l, d0: l, largo: W - l - r }, vertical = { horizontal: false, s: c.t, d0: t, largo: H - t - b };
  ppVicMarcoLado(ctx, im, p.horizontal, { ...horizontal, fijoS: 0, gS: c.t, fijoD: 0, gD: t });
  ppVicMarcoLado(ctx, im, p.horizontal, { ...horizontal, fijoS: ih - c.b, gS: c.b, fijoD: H - b, gD: b });
  ppVicMarcoLado(ctx, im, p.vertical, { ...vertical, fijoS: 0, gS: c.l, fijoD: 0, gD: l });
  ppVicMarcoLado(ctx, im, p.vertical, { ...vertical, fijoS: iw - c.r, gS: c.r, fijoD: W - r, gD: r });
}
// el lienzo a la medida del panel de ahora mismo (el panel cambia de alto cuando llegan los botones o la ventana se aprieta)
function ppVicMarcoAjusta(panel, lienzo, im) {
  const ancho = panel.clientWidth + 2 * PP_VIC_MARCO_FUERA, alto = panel.clientHeight + 2 * PP_VIC_MARCO_FUERA;
  if (lienzo.dataset.medida === ancho + 'x' + alto) return;
  lienzo.dataset.medida = ancho + 'x' + alto;
  ppVicMarcoDibuja(lienzo, im, lienzo.dataset.marco, ancho, alto, window.devicePixelRatio || 1);
}
// vuelve a montar el marco cada vez que el panel cambia de tamaño, y deja de mirar cuando la ventana se cierra
function ppVicMarcoSigue(panel, lienzo, im) {
  if (typeof ResizeObserver !== 'function') return;
  const ojo = new ResizeObserver(() => { if (panel.isConnected) ppVicMarcoAjusta(panel, lienzo, im); else ojo.disconnect(); });
  ojo.observe(panel);
}
// el marco pintado sobre el panel, cuando la imagen ya ha cargado (si falla, se queda el de código, que ya está puesto)
function ppVicMarcoPinta(panel, T) {
  const src = ppVicMarcosPintados() ? ppVicMarcoImg(T) : null;
  if (!src) return;
  const im = new Image();
  im.onload = () => {
    if (!panel.isConnected) return;
    const lienzo = document.createElement('canvas');
    lienzo.className = 'pp-vic-marco-img'; lienzo.dataset.marco = ppVicMarcoNombre(src);
    panel.appendChild(lienzo); panel.classList.add('pp-vic-pintado');
    ppVicMarcoAjusta(panel, lienzo, im); ppVicMarcoSigue(panel, lienzo, im);
    ppVicEncaja(panel.parentElement);   // el panel deja sitio a la banda: que la ventana siga cabiendo (js/comun/victoria/victoria-panel.js)
  };
  im.src = src;
}
// lo que se le pone al panel: la clase, los colores y los tres adornos (y, con el flag, el marco pintado encima)
function ppVicMarcoPon(panel, T) {
  const k = ppVicMarcoDe(T);
  if (!panel || !k) return;
  ppVicMarcoPinta(panel, T);
  panel.classList.add('pp-vic-marco', 'pp-vic-remate-' + k.remate);
  panel.style.setProperty('--marco1', k.c1); panel.style.setProperty('--marco2', k.c2);
  k.adornos.forEach((f, i) => {
    if (!PP_IMG[f]) return;   // sin el dibujo cargado, sin adorno (mejor nada que una bolita)
    const s = document.createElement('span');
    s.className = 'pp-vic-adorno pp-vic-adorno-' + i; s.innerHTML = ppIcono(f, 60);
    panel.appendChild(s);
  });
}

;
// Fans of Pop · FIESTA DE TOQUES SOBRANTES (tarea #157, Pepins, 19-11-2026: como el «Sugar Crush» de Candy Crush). Al ganar un
// nivel nuevo con toques de sobra, antes de la pantalla de victoria, cada toque que sobra sale del contador y hace pop en una
// burbuja del tablero, con su «+1» de moneda (PP_CFG.sobrantes: 1 por toque, como mucho 10). Tocar en cualquier sitio la acelera, no
// la corta (sin letrero que lo diga: Pepins lo quitó, tarea 352): se ven todos los pops y se cobran todas las monedas. Solo la primera vez que pasas el nivel (como el resto de monedas
// del nivel), para que repetir un nivel fácil no sea una mina. En los duelos no hay. Las cuentas, en PP_VICTORIA.sobrantes (js/comun/victoria/victoria.js).
'use strict';
const PP_FIESTA = Object.freeze({ empieza: 350, paso: 300, rapido: 80, final: 500 });   // milisegundos
// cuántos toques sobran y cuántas monedas dan; nada si es un duelo o si el nivel ya estaba pasado
function ppFiestaCuenta(T) {
  const d = T && T.d;
  if (!d || T.nim || (ppPrefijo(d.dif) + d.g) in SAVE.mejor) return PP_VICTORIA.sobrantes(0, 0, PP_CFG.sobrantes);
  return PP_VICTORIA.sobrantes(T.limite, T.toques, PP_CFG.sobrantes);
}
// las burbujas del tablero donde caen los pops, en orden de lectura
function ppFiestaCeldas(T) {
  const res = [];
  for (let i = 0; i < T.up.length; i++) if (T.mask[i]) res.push(i);
  return res;
}
// el cartel de arriba: una capa encima del tablero que recoge los toques (un toque en cualquier sitio acelera)
function ppFiestaCapa(T, s) {
  const capa = document.createElement('div');
  capa.className = 'pp-fiesta-toques';
  const sub = s.monedas ? (s.monedas === 1 ? tr('+1 moneda') : tr('+{n} monedas', { n: s.monedas })) : '';
  capa.innerHTML = `<p class="pp-fiesta-cartel">${tr('¡Toques extra!')}</p>${sub ? `<p class="pp-fiesta-sub">${sub}</p>` : ''}`;
  capa.onpointerdown = () => { if (T.fiesta) T.fiesta.rapido = true; };
  $pp('#pp-ui').appendChild(capa);
  return capa;
}
// un pop de la fiesta: la burbuja salta, chispas doradas y, si aún quedan monedas, su «+1»
function ppFiestaPop(T, j, k, s) {
  const [cx, cy] = ppCentro(ppGeom(T.n), j);
  PP_FX.celdas[j] = { t: 0, dir: 'pop', demora: 0 };
  for (let p = 0; p < 10; p++) {
    const a = p / 10 * Math.PI * 2, v = 140 + (p % 3) * 50;
    PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, r: 3 + (p % 3), t: 0, vida: 0.55, col: ['#ffd64a', '#fff3a0', '#ffffff'][p % 3] });
  }
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts);
  const por = PP_CFG.sobrantes.porToque;
  if ((k + 1) * por <= s.monedas) ppFlota('+' + por, cx, cy - 34, '#ffb000', false);
  play('ppPop', k);
  ppVibra(8);
}
// La fiesta entera; al acabar (o si no hay), `alAcabar()` abre la victoria. Guarda en T.fiesta las monedas, que cobra ppFiestaAlPremio.
function ppFiestaToques(T, alAcabar) {
  const s = ppFiestaCuenta(T);
  if (!s.toques) { alAcabar(); return; }
  const celdas = ppFiestaCeldas(T);
  T.fiesta = { monedas: s.monedas, rapido: false };
  const capa = ppFiestaCapa(T, s);
  let k = 0;
  const sigue = () => (PP_P && PP_P.T === T && PP_PANT.actual === 'sala');
  const fin = () => { capa.remove(); if (sigue()) alAcabar(); };
  const tic = () => {
    if (!sigue()) { fin(); return; }
    if (k >= s.toques) { setTimeout(fin, PP_FIESTA.final); return; }
    ppFiestaPop(T, celdas[k % celdas.length], k, s);
    k++;
    setTimeout(tic, T.fiesta.rapido ? PP_FIESTA.rapido : PP_FIESTA.paso);
  };
  setTimeout(tic, PP_FIESTA.empieza);
}
// las monedas de la fiesta, al premio del nivel (para el desglose y el x2) y al monedero
function ppFiestaAlPremio(T) {
  const m = T.fiesta ? T.fiesta.monedas : 0;
  if (!m || !T.premio) return;
  T.premio.monedas += m; T.premio.sobran = m;
  SAVE.monedas += m; ppGuarda();
}

;
// Fans of Pop · SALTAR AL JEFE en el juego (tarea #95, ADR 152): lo que se ve y se toca. Las reglas están en js/comun/camino/saltar-jefe.js (PP_SALTO).
// Siempre activo (flag retirado el 01-12-2026).
// · ppBotonSaltarJefe(t, d): el botón rosa «ABRIR MUNDO n · 40 perlas» en la ventana de perder con el jefe (ppNimFin, js/comun/partida/nimnivel.js).
// · Las ventanas: «¿Abrir la Pastelería?» (o «Te faltan N perlas»), y «¡Mundo abierto!» con ¡VAMOS! al mapa del mundo nuevo.
// · ppGanaPendiente(m): al ganar a un jefe pendiente (ppSalaHecha, js/comun/partida/partida.js), deja de estarlo.
'use strict';
// lo que dice la regla del jefe que se acaba de perder (los fallos ya cuentan este)
const ppSaltoOferta = d => PP_SALTO.ofrece(PP_P.nivel, { jefe: d.jefe, dif: d.dif, g: d.g, mundo: d.mundo, fallos: (SAVE.fallos || {})[ppClaveNivel(d)] || 0, mundos: PP_MUNDOS.length }, PP_CFG.saltarJefe);
// «la Pastelería» / «el Jardín»: cada frase con su artículo, para que se traduzca entera
const ppConArt = (m, la, el) => tr(PP_MUNDOS[m].art === 'la' ? la : el, { mundo: tr(PP_MUNDOS[m].nombre) });

function ppBotonSaltarJefe(t, d) {
  const r = ppSaltoOferta(d);
  if (!r.ok) return;
  const b = ppBoton('', 'pp-btn2 pp-rosa', () => ppVentanaAbrirMundo(d));
  b.innerHTML = `${tr('ABRIR MUNDO {n}', { n: r.siguiente + 1 })} · ${ppPerlasPrecioHtml(r.perlas, 26)}`;
  t.appendChild(b);
}
// la miniatura del mundo: su fondo recortado en apaisado (sin el dibujo aún, un degradado rosa)
function ppMiniMundo(m) {
  const cv = document.createElement('canvas'), W = 240, H = 135, im = PP_IMG[PP_MUNDOS[m].fondo];
  cv.width = W; cv.height = H; cv.className = 'pp-mini-mundo';
  const c = cv.getContext('2d');
  if (im) { const h = im.width * H / W; c.imageSmoothingEnabled = PP_LISO; c.drawImage(im, 0, (im.height - h) / 2, im.width, h, 0, 0, W, H); }
  else { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffd1ec'); gr.addColorStop(1, '#c8f0ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
  return cv;
}
// ¿abrir el mundo siguiente? Con las perlas justas o más, ABRIR; si no llegan, cuántas faltan y la tienda (que vuelve aquí)
function ppVentanaAbrirMundo(d) {
  const r = ppSaltoOferta(d);
  if (!r.ok) { ppAlCamino(); return; }
  const sig = r.siguiente, paga = PP_SALTO.paga(SAVE.perlas || 0, r.perlas);
  const t = ppAbre(`<h2>${ppConArt(sig, '¿Abrir la {mundo}?', '¿Abrir el {mundo}?')}</h2>`);
  t.appendChild(ppMiniMundo(sig));
  const espera = ppConArt(d.mundo, 'Te espera en la {mundo}: vuelve cuando quieras.', 'Te espera en el {mundo}: vuelve cuando quieras.');
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Pasas al mundo {n} sin ganar a este jefe.', { n: sig + 1 })} ${espera}</p><p class="pp-sub">${tr('Su modo difícil se abre cuando le ganes.')}</p>`);
  if (paga.ok) {
    const b = ppBoton('', 'pp-btn2 pp-verde', () => ppSaltaJefe(d, r));
    b.innerHTML = `${tr('ABRIR')} · ${ppPerlasPrecioHtml(r.perlas, 26)}`;
    t.appendChild(b);
  } else {
    t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><b>${tr('Te faltan {n} perlas: tienes {x} y cuesta {p}.', { n: paga.faltan, x: SAVE.perlas || 0, p: r.perlas })}</b></p>`);
    t.appendChild(ppBoton(tr('TIENDA'), 'pp-btn2 pp-oro', () => ppTienda(() => ppVentanaAbrirMundo(d), 'perlas')));
  }
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', ppAlCamino));
}
// pagar y saltar: el camino pasa al nivel 1 del mundo siguiente y el jefe queda pendiente
function ppSaltaJefe(d, r) {
  const s = PP_SALTO.salta({ nivel: PP_P.nivel, pendientes: PP_P.pendientes }, d.mundo, ppInicioMundo(r.siguiente));
  if (!s.ok) { ppAlCamino(); return; }
  if (!ppPerlas(-r.perlas, 'mundo')) { ppFaltanPerlas(r.perlas, () => ppSaltaJefe(d, r), () => ppVentanaAbrirMundo(d)); return; }   // no llegaban de verdad (lo pendiente con el servidor): a la tienda, que vuelve aquí
  PP_P.nivel = s.nivel; PP_P.pendientes = [...s.pendientes];
  ppGuardaCamino(); play('ppVictoria');
  ppVentanaMundoAbierto(r.siguiente);
}
function ppVentanaMundoAbierto(m) {
  const t = ppAbre(`<h2>${tr('¡Mundo abierto!')}</h2>`);
  t.appendChild(ppMiniMundo(m));
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Mundo {n}: {nombre}.', { n: m + 1, nombre: tr(PP_MUNDOS[m].nombre) })}</p>`);
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', () => { ppMapaVer(m, 0); ppAlCamino(); }));
}
// al ganar a un jefe: si estaba pendiente deja de estarlo (true); el camino no se mueve, ya iba por delante
function ppGanaPendiente(m) {
  const r = PP_SALTO.gana(PP_P.pendientes, m);
  if (r.ok) PP_P.pendientes = [...r.pendientes];
  return r.ok;
}

;
// Fans of Pop · EL DIBUJO DEL PERFIL DE JUGADOR (tarea #41, ADR 130): el panel que se ve en «Mi perfil» y en el VS de los duelos (fondo,
// marco, personaje, frase, nombre, título y pegatinas) y las muestras pequeñas de cada cosa del catálogo para la pantalla de elegir.
// Los adornos de los marcos y lo que acompaña a las entradas son dibujos de Yoshi (`img` en js/comun/coleccion/perfil-catalogo.js; si aún no han llegado, el
// repuesto dibujado por código). Los efectos de pop siguen por código hasta la tarea #110.
// Solo dibuja: no sabe de perlas ni de servidor. Recibe un perfil ya limpio (PP_PERFIL.limpia) y el catálogo (PP_MI.cat).
'use strict';
const PP_PF_TINTA = '#7a3a7a';
/* ---------- adornos de los marcos y de los efectos ---------- */
const PP_PF_ADORNOS = {
  flor(c, s, col) { for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; c.fillStyle = col; c.beginPath(); c.arc(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3, s * 0.22, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#ffe36e'; c.beginPath(); c.arc(0, 0, s * 0.17, 0, Math.PI * 2); c.fill(); },
  corazon(c, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(0, s * 0.42); c.bezierCurveTo(-s * 0.7, -s * 0.1, -s * 0.3, -s * 0.6, 0, -s * 0.22); c.bezierCurveTo(s * 0.3, -s * 0.6, s * 0.7, -s * 0.1, 0, s * 0.42); c.fill(); },
  estrella(c, s, col) { c.fillStyle = col; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.22 : s * 0.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
  punto(c, s, col) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, s * 0.3, 0, Math.PI * 2); c.fill(); },
  perla(c, s) { const g = c.createRadialGradient(-s * 0.12, -s * 0.12, s * 0.05, 0, 0, s * 0.4); g.addColorStop(0, '#fff'); g.addColorStop(1, '#f3b8e6'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.36, 0, Math.PI * 2); c.fill(); },
  arcoiris(c, s) { ['#ff8a8a', '#ffd166', '#7be0a0', '#7ec8ff'].forEach((col, k) => { c.strokeStyle = col; c.lineWidth = s * 0.11; c.beginPath(); c.arc(0, s * 0.2, s * (0.46 - k * 0.11), Math.PI, 0); c.stroke(); }); },
};
function ppPfAdorno(c, tipo, x, y, s, col) {
  const f = PP_PF_ADORNOS[tipo]; if (!f) return;
  c.save(); c.translate(x, y); f(c, s, col); c.restore();
}
/* ---------- el marco ---------- */
// el borde con los colores del marco (de arriba abajo) y sus adornos en las esquinas y a media altura
function ppPfMarco(c, marco, x, y, w, h, r, grosor) {
  const cols = (marco && marco.colores) || ['#ffffff', '#ffd1ec'], g = c.createLinearGradient(x, y, x + w, y + h);
  cols.forEach((col, k) => g.addColorStop(cols.length > 1 ? k / (cols.length - 1) : 0, col));
  c.save();
  c.lineWidth = grosor + 4; c.strokeStyle = '#c43a84'; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
  c.lineWidth = grosor; c.strokeStyle = g; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
  if (marco && marco.adorno) {
    const s = grosor * 2.6, col = cols[cols.length - 1], m = grosor * 0.4;
    for (const [ax, ay] of [[x + m, y + m], [x + w - m, y + m], [x + m, y + h - m], [x + w - m, y + h - m], [x, y + h / 2], [x + w, y + h / 2]]) {
      if (marco.img && ppDibujaEn(c, marco.img, ax, ay, s * 1.15, true)) continue;   // el adorno de Yoshi
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ax, ay, s * 0.52, 0, Math.PI * 2); c.fill();
      ppPfAdorno(c, marco.adorno, ax, ay, s, col);
    }
  }
  c.restore();
}
/* ---------- el fondo ---------- */
// la imagen del mundo recortada para llenar la caja (o un degradado rosa si aún no ha llegado)
function ppPfFondo(c, k, x, y, w, h) {
  const im = PP_IMG[k];
  if (!im) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe3f1'); g.addColorStop(1, '#ffb3d9'); c.fillStyle = g; c.fillRect(x, y, w, h); return; }
  const esc = Math.max(w / im.width, h / im.height), sw = w / esc, sh = h / esc;
  c.imageSmoothingEnabled = true;
  c.drawImage(im, (im.width - sw) / 2, (im.height - sh) * 0.62, sw, sh, x, y, w, h);
}
/* ---------- el panel entero ---------- */
function ppPfBocadillo(c, texto, cx, y, ancho, tam) {
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppEnvuelve(c, texto, ancho - 24).slice(0, 2), alto = lineas.length * tam * 0.9 + 16;
  const w = Math.min(ancho, Math.max(...lineas.map(l => c.measureText(l).width)) + 28);
  c.fillStyle = '#fff'; c.strokeStyle = '#ff9ccf'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(cx - w / 2, y, w, alto, 14); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - 8, y + alto - 1); c.lineTo(cx, y + alto + 10); c.lineTo(cx + 8, y + alto - 1); c.fill();
  lineas.forEach((l, k) => ppTexto(c, l, cx, y + 8 + tam * 0.45 + k * tam * 0.9, tam, PP_PF_TINTA, 'center', '#fff'));
  return alto + 10;
}
function ppPfPlaca(c, nombre, titulo, cx, y, ancho, tam) {
  c.fillStyle = 'rgba(255,255,255,0.94)'; c.strokeStyle = '#ff9ccf'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(cx - ancho / 2, y, ancho, tam * 2.25, 14); c.fill(); c.stroke();
  let n = String(nombre); c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  while (n.length > 3 && c.measureText(n).width > ancho - 20) n = n.slice(0, -2) + '…';
  ppTexto(c, n, cx, y + tam * 0.7, tam, '#2a1a3a', 'center', '#fff');
  ppTexto(c, titulo, cx, y + tam * 1.62, tam * 0.72, '#c43a84', 'center', '#fff');
}
// `P`: el perfil (ids), `cat`: el catálogo, `t`: el reloj de la animación. La caja es (x, y, w, h), más alta que ancha.
function ppPerfilPanel(c, P, cat, nombre, x, y, w, h, t = 0) {
  const de = (tipo, id) => PP_PERFIL.busca(cat, tipo, id) || {}, r = 22, g = Math.max(6, Math.round(w * 0.04));
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, r); c.clip();
  ppPfFondo(c, de('fondo', P.fondo).img, x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, y, w, h);
  c.restore();
  const cx = x + w / 2, tam = Math.max(16, w * 0.12), alto = ppPfBocadillo(c, tr(de('frase', P.frase).texto || ''), cx, y + g + 8, w - g * 2 - 12, tam);
  const placaY = y + h - g - tam * 2.25 - 8, hueco = placaY - (y + g + 8 + alto), radio = Math.min(w * 0.3, hueco * 0.36);
  const py = y + g + 8 + alto + hueco * 0.46 + Math.sin(t * 2.4) * 3;
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(cx, py + radio * 0.98, radio * 0.95, radio * 0.26, 0, 0, Math.PI * 2); c.fill();
  ppSlimeRepuestoOImagen(c, P.personaje, cx, py, radio, t, 1);
  const peg = P.pegatinas || [], lado = Math.min(w * 0.17, 40);
  peg.forEach((id, k) => ppDibujaEn(c, de('pegatina', id).img, cx + (k - (peg.length - 1) / 2) * (lado + 4), placaY - lado * 0.56, lado, true));
  ppPfPlaca(c, nombre, tr(de('titulo', P.titulo).texto || ''), cx, placaY, w - g * 2 - 12, tam);
  ppPfMarco(c, de('marco', P.marco), x, y, w, h, r, g);
}
/* ---------- las muestras del catálogo (un lienzo cuadrado por cosa) ---------- */
// dónde va el dibujo de cada entrada en su muestra: [x, y, lado] en partes del lienzo (Lola está en 0.56, 0.54)
const PP_PF_ENTRADA_MUESTRA = Object.freeze({ nube: [0.56, 0.8, 0.62], salto: [0.56, 0.8, 0.42], giro: [0.56, 0.54, 0.8] });
function ppPfMuestraEntrada(c, d, L) {
  const [x, y, l] = PP_PF_ENTRADA_MUESTRA[d.id] || [0.5, 0.5, 0.5];
  ppDibujaEn(c, d.img, L * x, L * y, L * l, true);
}
const PP_PF_MUESTRAS = {
  personaje: (c, d, L) => ppSlimeRepuestoOImagen(c, d.id, L / 2, L / 2, L * 0.4, 0, 1),
  pegatina: (c, d, L) => { ppDibujaEn(c, d.img, L / 2, L / 2, L * 0.86, true); },
  marco: (c, d, L) => { c.fillStyle = '#fff5fb'; c.beginPath(); c.roundRect(L * 0.14, L * 0.14, L * 0.72, L * 0.72, 10); c.fill(); ppPfMarco(c, d, L * 0.14, L * 0.14, L * 0.72, L * 0.72, 10, L * 0.09); },
  fondo: (c, d, L) => { c.save(); c.beginPath(); c.roundRect(4, 4, L - 8, L - 8, 12); c.clip(); ppPfFondo(c, d.img, 4, 4, L - 8, L - 8); c.restore(); },
  // el efecto de pop: un anillo y las cositas que saltan al hacer pop
  efecto(c, d, L) {
    const col = d.color || '#ff9ccf', forma = { corazones: 'corazon', estrellas: 'estrella', confeti: 'punto', burbujitas: 'perla' }[d.id];
    c.strokeStyle = col; c.lineWidth = L * 0.06; c.beginPath(); c.arc(L / 2, L / 2, L * 0.17, 0, Math.PI * 2); c.stroke();
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.3, x = L / 2 + Math.cos(a) * L * 0.34, y = L / 2 + Math.sin(a) * L * 0.34;
      if (forma) ppPfAdorno(c, forma, x, y, L * 0.2, d.id === 'confeti' ? ['#7ec8ff', '#ffd166', '#ff8cc6', '#7be0a0'][k % 4] : col);
      else { c.strokeStyle = col; c.lineWidth = L * 0.045; c.lineCap = 'round'; c.beginPath(); c.moveTo(L / 2 + Math.cos(a) * L * 0.27, L / 2 + Math.sin(a) * L * 0.27); c.lineTo(x, y); c.stroke(); }
    }
  },
  // la entrada: Lola llegando de esa manera
  entrada(c, d, L) {
    c.strokeStyle = '#ff8cc6'; c.lineWidth = L * 0.05; c.lineCap = 'round'; c.setLineDash([L * 0.02, L * 0.1]);
    c.beginPath();
    if (d.id === 'salto') { c.moveTo(L * 0.1, L * 0.78); c.quadraticCurveTo(L * 0.3, L * 0.02, L * 0.56, L * 0.5); }
    else if (d.id === 'giro') c.arc(L * 0.56, L * 0.54, L * 0.36, Math.PI * 0.9, Math.PI * 2.3);
    else if (d.id !== 'nube') { c.moveTo(L * 0.06, L * 0.6); c.lineTo(L * 0.3, L * 0.6); }
    c.stroke(); c.setLineDash([]);
    if (d.img && PP_IMG[d.img]) ppPfMuestraEntrada(c, d, L);   // el dibujo de Yoshi: la nube debajo, el polvo al caer, las estrellitas al girar
    else if (d.id === 'nube') { c.fillStyle = '#fff'; c.strokeStyle = '#9fdcff'; c.lineWidth = 3; for (const [x, y, r] of [[0.36, 0.8, 0.13], [0.56, 0.84, 0.16], [0.74, 0.8, 0.12]]) { c.beginPath(); c.arc(L * x, L * y, L * r, 0, Math.PI * 2); c.fill(); c.stroke(); } }
    ppSlimeRepuestoOImagen(c, 'lola', L * 0.56, L * 0.54, L * 0.25, 0, 1);
  },
};
// un lienzo con la muestra de una cosa; null si esa cosa es solo texto (frases y títulos)
function ppPerfilMuestra(tipo, d, lado = 84) {
  const f = PP_PF_MUESTRAS[tipo]; if (!f) return null;
  const cv = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1);
  cv.width = lado * px; cv.height = lado * px; cv.style.width = lado + 'px'; cv.style.height = lado + 'px';
  const c = cv.getContext('2d'); c.scale(px, px);
  f(c, d, lado);
  return cv;
}

;
// Fans of Pop · PANTALLA «MI PERFIL» (tarea #41, ADR 130; Pepins, 17-11-2026): el botón PERFIL del menú abre esta ventana. Arriba, el
// panel tal cual lo verá el rival en el VS (js/comun/coleccion/pintar-perfil.js); debajo, ocho pestañas (personaje, marco, frase, título, pegatinas,
// efecto de pop, fondo y entrada) con todo el catálogo. Tocar algo que ya es tuyo te lo pone; tocar algo que no, pregunta si lo compras
// con perlas (precio fijo, sin azar). Las reglas y el servidor están en PP_MI (js/comun/coleccion/perfil-juego.js): aquí solo se pinta y se pregunta.
'use strict';
const PP_PF = { tab: 'personaje', ocupado: false, aviso: '', compra: null, reloj: 0 };
const PP_PF_TABS = [['personaje', 'Personaje'], ['marco', 'Marco'], ['frase', 'Frase'], ['titulo', 'Título'], ['pegatina', 'Pegatinas'], ['efecto', 'Efecto'], ['fondo', 'Fondo'], ['entrada', 'Entrada']];
const PP_PF_ERRORES = {
  faltan_perlas: 'Te faltan perlas', pegatinas_llenas: 'Solo caben 4 pegatinas: quita una primero', sin_red: 'Sin conexión: prueba otra vez en un rato',
  sin_cuenta: 'Para comprar hace falta conexión y tu cuenta', tienda_cerrada: 'La tienda del perfil está cerrada ahora mismo', no_lo_tienes: 'Eso todavía no es tuyo',
};
const ppPfError = e => tr(PP_PF_ERRORES[e] || 'No se ha podido. Prueba otra vez.');
const ppPfNombre = (tipo, d) => (tipo === 'personaje' ? tr(ppSlimeDe(d.id).nombre) : d.texto ? tr(d.texto) : d.nombre ? tr(d.nombre) : '');
const ppPfEl = (etiqueta, clase, html = '') => { const e = document.createElement(etiqueta); e.className = clase; e.innerHTML = html; return e; };
const ppPfAbierta = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-perfil');
// el botón del menú
function ppPerfilBoton() {
  const b = $pp('#pp-perfil'); if (!b) return;
  b.hidden = false; ppBarraBoton('#pp-perfil', 'perfil', tr('PERFIL'));   // en la barra de la portada (js/comun/pantallas/portada-barra.js)
}
/* ---------- el panel de arriba, animado mientras la ventana está abierta ---------- */
function ppPfPanel() {
  const cv = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1), W = 206, H = 272;
  cv.className = 'pp-pf-panel'; cv.width = W * px; cv.height = H * px; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const c = cv.getContext('2d'), turno = ++PP_PF.reloj;
  const pinta = t => {
    if (turno !== PP_PF.reloj || !cv.isConnected) return;   // otra ventana o un repintado: este lienzo ya no se usa
    c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, W, H);
    ppPerfilPanel(c, PP_MI.perfil(), PP_MI.cat, PP_MI.nombre, 13, 13, W - 26, H - 26, t / 1000);
    requestAnimationFrame(pinta);
  };
  requestAnimationFrame(() => requestAnimationFrame(pinta));   // cuando ya está en la página
  return cv;
}
// las perlas que valen para el perfil (las del servidor, PP_MI.yo().perlas), no el saldo del juego, que suma las de prueba (Pepins,
// 18-11-2026: veía 5.000 y solo podía gastar 10). Si hay de prueba, un aviso pequeño de que aquí no valen
function ppPfSaldo(tam) {
  const valen = PP_MI.yo().perlas, deMas = (SAVE.perlas || 0) > valen;
  return ppPerlasHtml(valen, tam) + (deMas ? `<br><small class="pp-pf-nota">${tr('Las perlas de prueba no valen aquí')}</small>` : '');
}
function ppPfResumen() {
  const P = PP_MI.perfil(), d = (tipo, id) => PP_MI.dato(tipo, id) || {};
  const r = ppPfEl('div', 'pp-pf-resumen', `<p class="pp-sub">${tr('Así te verán en los duelos.')}</p>
    <p class="pp-pf-saldo">${tr('Tienes:')} ${ppPfSaldo(28)}</p>
    <p class="pp-pf-linea"><b>${tr('Efecto')}</b> ${tr(d('efecto', P.efecto).nombre || '')}</p>
    <p class="pp-pf-linea"><b>${tr('Entrada')}</b> ${tr(d('entrada', P.entrada).nombre || '')}</p>`);
  if (!PP_SRV.puedeComprar()) r.insertAdjacentHTML('beforeend', `<p class="pp-pf-nota">${tr('Para comprar hace falta conexión y tu cuenta')}</p>`);
  const b = ppBoton('', 'pp-btn2 pp-oro pp-pf-mas', () => ppTienda(() => ppVentanaPerfil(), 'perlas'));
  b.innerHTML = `${ppIcono('i-perlas', 26, '#ffd1ec')}${tr('MÁS PERLAS')}`;
  r.appendChild(b);
  return r;
}
/* ---------- una cosa del catálogo ---------- */
function ppPfEstado(tipo, id) {
  if (PP_MI.puesto(tipo, id)) return `<b class="pp-pf-puesto">${tr('Puesto')}</b>`;
  if (PP_MI.loTengo(tipo, id)) return `<b class="pp-pf-tuyo">${tr(tipo === 'pegatina' ? 'Añadir' : 'Ponerlo')}</b>`;
  if (PP_MI.dato(tipo, id).logro) return `<b class="pp-pf-tuyo">${tr('Con un logro')}</b>`;   // no se vende (tarea 396)
  if (PP_MI.dato(tipo, id).pref) return `<b class="pp-pf-tuyo">${tr('En la raid')}</b>`;   // tampoco: premio de la raid (tarea 448)
  return ppPerlasPrecioHtml(PP_MI.precio(tipo, id), 22);
}
function ppPfCosa(tipo, d) {
  const b = document.createElement('button'), muestra = ppPerfilMuestra(tipo, d, 76), nombre = ppPfNombre(tipo, d), id = PP_MI.idDe(tipo, d);
  b.type = 'button'; b.className = 'pp-pf-cosa' + (PP_MI.puesto(tipo, id) ? ' pp-on' : '') + (muestra ? '' : ' pp-pf-texto') + (PP_MI.loTengo(tipo, id) ? '' : ' pp-pf-venta');
  if (muestra) b.appendChild(muestra);
  if (nombre) b.insertAdjacentHTML('beforeend', `<span>${ppEsc(nombre)}</span>`);
  b.insertAdjacentHTML('beforeend', ppPfEstado(tipo, id));
  b.onclick = () => { play('select'); ppPerfilToca(tipo, id); };
  return b;
}
function ppPerfilToca(tipo, id) {
  if (PP_PF.ocupado) return;
  PP_PF.aviso = '';
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).logro) { PP_PF.aviso = tr('Se consigue con un logro de combo: míralos en el Pase.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).pref) { PP_PF.aviso = tr('Es el premio de la raid: haz {n} pops en una semana y es tuyo.', { n: PP_RAID_HUD.miles((PP_CFG.raid.escalones.find(e => e.marco) || { desde: 0 }).desde) }); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id)) { ppPerfilConfirma(tipo, id); return; }
  if (tipo !== 'pegatina' && PP_MI.puesto(tipo, id)) return;
  PP_PF.ocupado = true;
  PP_MI.pon(tipo, id).then(r => {
    PP_PF.ocupado = false;
    if (!r.ok && !(r.error === 'no_lo_tienes' && ppCompraDePrueba())) PP_PF.aviso = ppPfError(r.error);   // una cosa de prueba no existe en el servidor: se lleva solo en este móvil
    if (ppPfAbierta()) ppVentanaPerfil();
  });
}
/* ---------- la ventana ---------- */
function ppVentanaPerfil(tab) {
  if (PP_CARGA.espera(['fondos'], () => ppVentanaPerfil(tab))) return;   // el panel lleva un fondo de cualquier mundo (js/comun/partida/carga-dibujos.js)
  if (tab) { PP_PF.tab = tab; PP_PF.aviso = ''; }
  const antes = ppPfAbierta() && !tab && $pp('.pp-pf-lista') ? $pp('.pp-pf-lista').scrollTop : 0;
  PP_PF.compra = null; PP_MI.pideNombre();
  const t = ppAbre(`<h2>${tr('Mi perfil')}</h2>`, true);
  t.classList.add('pp-perfil');
  const arriba = ppPfEl('div', 'pp-pf-arriba'); arriba.append(ppPfPanel(), ppPfResumen()); t.appendChild(arriba);
  if (PP_PF.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_PF.aviso)));
  const tabs = ppPfEl('div', 'pp-tabs pp-pf-tabs');
  for (const [k, txt] of PP_PF_TABS) {
    const b = ppPfEl('button', 'pp-tab' + (PP_PF.tab === k ? ' pp-on' : ''), tr(txt)); b.type = 'button';
    b.onclick = () => { play('select'); ppVentanaPerfil(k); }; tabs.appendChild(b);
  }
  t.appendChild(tabs);
  const lista = ppPfEl('div', 'pp-pf-lista' + (PP_PF.tab === 'frase' || PP_PF.tab === 'titulo' ? ' pp-pf-ancha' : ''));
  // los del álbum, solo si los tienes (tarea #142); los de logro de combo, siempre (tarea 396)
  const sale = d => !d.coleccion || PP_MI.loTengo(PP_PF.tab, d.id);
  for (const d of PP_MI.cat[PP_PF.tab]) if (sale(d)) lista.appendChild(ppPfCosa(PP_PF.tab, d));
  t.appendChild(lista);
  if (PP_PF.tab === 'pegatina') t.appendChild(ppPfEl('p', 'pp-sub', `<small>${tr('Llevas {n} de {t} pegatinas para lanzar en el duelo.', { n: PP_MI.perfil().pegatinas.length, t: PP_PERFIL.PEGATINAS })}</small>`));
  ppBotonVolver(t, ppCierra, { tema: 'perfil' });
  lista.scrollTop = antes;
}
// lo llama el libro de perlas cuando cambia algo (el saldo que llega del servidor, una compra): repinta si la ventana está a la vista
function ppPerfilRepinta() {
  if (!ppPfAbierta() || PP_PF.ocupado) return;
  if (PP_PF.compra) ppPerfilConfirma(PP_PF.compra.tipo, PP_PF.compra.id); else ppVentanaPerfil();
}
/* ---------- comprar ---------- */
function ppPerfilCompra(tipo, id) {
  if (PP_PF.ocupado) return;
  PP_PF.ocupado = true; PP_PF.aviso = '';
  PP_MI.compra(tipo, id).then(r => {
    PP_PF.ocupado = false;
    if (r.ok) { play('ppPremio'); ppVibra([20, 30, 20]); PP_PF.aviso = tr('¡Ya es tuyo!'); ppVentanaPerfil(); return; }
    PP_PF.aviso = ppPfError(r.error); ppPerfilConfirma(tipo, id);
  });
}
function ppPerfilConfirma(tipo, id) {
  const d = PP_MI.dato(tipo, id), precio = PP_MI.precio(tipo, id), tengo = PP_MI.yo().perlas, muestra = ppPerfilMuestra(tipo, d, 120), nombre = ppPfNombre(tipo, d);
  if (PP_MI.loTengo(tipo, id)) { ppVentanaPerfil(); return; }
  PP_PF.compra = { tipo, id };
  const t = ppAbre(`<h2>${tr('¿Lo quieres?')}</h2>`);
  t.classList.add('pp-perfil');
  if (muestra) t.appendChild(muestra);
  if (nombre) t.appendChild(ppPfEl('p', muestra ? 'pp-sub' : 'pp-pf-cita', `<b>${ppEsc(nombre)}</b>`));
  t.appendChild(ppPfEl('p', 'pp-premio', ppPerlasPrecioHtml(precio, 36)));
  t.appendChild(ppPfEl('p', 'pp-sub', `${tr('Tienes:')} ${ppPfSaldo(24)}<br><small>${tr('Precio fijo y sin azar: te llevas justo esto.')}</small>`));
  if (PP_PF.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_PF.aviso)));
  if (!PP_SRV.puedeComprar()) t.appendChild(ppPfEl('p', 'pp-pf-nota', tr('Para comprar hace falta conexión y tu cuenta')));
  else if (tengo < precio) t.appendChild(ppBoton(tr('CONSEGUIR PERLAS'), 'pp-btn', () => ppTienda(() => ppPerfilConfirma(tipo, id), 'perlas')));
  else t.appendChild(ppBoton(tr('COMPRAR'), 'pp-btn', () => ppPerfilCompra(tipo, id)));
  ppBotonVolver(t, () => { PP_PF.aviso = ''; ppVentanaPerfil(); }, { tema: 'perfil' });
}

;
// Fans of Pop · EL DIBUJO DE UN COMPAÑERO EN EL ÁLBUM (tarea #142, ADR 157): la miniatura de las cartas, la ficha y Mi equipo. Los 13 de
// siempre usan su dibujo de Yoshi (o su repuesto, ppMiniatura de js/comun/dibujo/sprites.js); los Animales con dibujo de Yoshi (PP_ANIMALES_CON_DIBUJO, js/comun/dibujo/sprites.js),
// el suyo; los que no lo tienen (el caballito, que se está repitiendo) van dibujados por código en SVG: cuerpo de gelatina con su color, coloretes y el adorno de cada uno (orejas, pico, pinzas…), como el boceto que
// aprobó Pepins. La silueta «?» es la de los que aún no tienes; la de los escondidos (ADR 199) es su propio dibujo de un solo color
// (ppCompSombra), con su momento dibujado (lunita o solecito, ppCompMomento).
'use strict';
// el adorno de cada Animal (el del boceto) y si va detrás del cuerpo
const PP_COMP_ADORNO = Object.freeze({
  ardilla: 'cola', castor: 'dientes', capibara: 'orejitas', pinguino: 'pico', pato: 'pico', cangrejo: 'pinzas', osito: 'orejitas',
  mariquita: 'antena', zorro: 'orejas', suricata: 'orejitas', mapache: 'antifaz', pulpito: 'tentaculos', mariposa: 'alas',
  luciernaga: 'antena', erizo: 'pinchos', huron: 'antifaz', pezglobo: 'pinchos', caballito: 'cola', panda: 'orejitas', mechavaca: 'cuernos',
});
const PP_COMP_DETRAS = Object.freeze(['alas', 'cola', 'pinchos', 'orejas', 'orejitas', 'cuernos', 'antena']);
function ppCompAdornoSvg(tipo, c2) {
  const o = 'stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"';
  const A = {
    orejas: `<path d="M38 38 L32 6 L46 30Z M62 38 L68 6 L54 30Z" fill="${c2}" ${o}/>`,
    orejitas: `<circle cx="30" cy="36" r="9" fill="${c2}" ${o}/><circle cx="70" cy="36" r="9" fill="${c2}" ${o}/>`,
    antena: `<path d="M50 34 L50 16" ${o} fill="none"/><circle cx="50" cy="14" r="5" fill="${c2}" ${o}/>`,
    dientes: `<rect x="44" y="72" width="12" height="8" fill="#fff" ${o}/>`,
    tentaculos: `<path d="M34 92 Q32 100 36 104 M46 94 Q46 102 44 106 M56 94 Q56 102 58 106 M66 92 Q70 100 66 104" fill="none" ${o}/>`,
    alas: `<path d="M22 62 Q4 46 12 70 Q14 80 26 72Z M78 62 Q96 46 88 70 Q86 80 74 72Z" fill="${c2}" ${o}/>`,
    cola: `<path d="M80 80 Q100 70 92 50 Q88 64 76 70Z" fill="${c2}" ${o}/>`,
    pico: `<path d="M44 66 L56 66 L50 74Z" fill="#ffb020" ${o}/>`,
    pinzas: `<path d="M20 64 Q8 56 14 46 Q20 54 24 52Z M80 64 Q92 56 86 46 Q80 54 76 52Z" fill="${c2}" ${o}/>`,
    antifaz: '<rect x="30" y="56" width="40" height="13" rx="6" fill="#3a2a20"/>',
    pinchos: `<path d="M28 44 L22 30 L36 38 L40 22 L48 36 L56 20 L62 36 L72 26 L72 42" fill="${c2}" ${o}/>`,
    cuernos: `<path d="M34 36 Q26 20 32 16 Q36 26 42 32Z M66 36 Q74 20 68 16 Q64 26 58 32Z" fill="#fff4d0" ${o}/>`,
  };
  return A[tipo] || '';
}
// un Animal dibujado por código (SVG en texto: los colores son datos fijos de js/comun/coleccion/companeros-datos.js)
function ppCompSvg(id) {
  const d = PP_COMP.NUEVOS[id], tipo = PP_COMP_ADORNO[id] || '', ad = ppCompAdornoSvg(tipo, d.color2), detras = PP_COMP_DETRAS.includes(tipo);
  return `<svg viewBox="0 0 100 110" aria-hidden="true">${detras ? ad : ''}
    <path d="M18 92 Q14 44 50 38 Q86 44 82 92 Q50 100 18 92Z" fill="${d.color}" stroke="#4a2c2a" stroke-width="3"/>
    <path d="M26 60 Q30 46 44 44" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>
    <circle cx="40" cy="64" r="5" fill="#4a2c2a"/><circle cx="60" cy="64" r="5" fill="#4a2c2a"/>
    <circle cx="41.5" cy="62.5" r="1.6" fill="#fff"/><circle cx="61.5" cy="62.5" r="1.6" fill="#fff"/>
    <circle cx="32" cy="72" r="4" fill="#ff8aa8" opacity=".55"/><circle cx="68" cy="72" r="4" fill="#ff8aa8" opacity=".55"/>
    <path d="M46 72 Q50 76 54 72" stroke="#4a2c2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>${detras ? '' : ad}</svg>`;
}
const PP_COMP_SILUETA = '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M18 92 Q14 44 50 38 Q86 44 82 92Z" fill="#e9cfc0"/><text x="50" y="80" text-anchor="middle" font-size="34" font-weight="700" fill="#c9a48f">?</text></svg>';
const ppCompCaja = lado => { const caja = document.createElement('span'); caja.className = 'pp-cm-dibujo'; caja.style.width = lado + 'px'; caja.style.height = lado + 'px'; return caja; };
// ¿va dibujado por código? (un Animal que Yoshi aún no ha pintado)
const ppCompEsSvg = id => !!PP_COMP.NUEVOS[id] && !ppTieneImg('sl-' + id);
// la miniatura de un compañero (elemento): su dibujo de Yoshi si ya está; si no, el repuesto (los 13) o el SVG (los Animales)
function ppCompMini(id, lado, falta = false) {
  const caja = ppCompCaja(lado);
  if (falta) caja.innerHTML = PP_COMP_SILUETA;
  else if (ppCompEsSvg(id)) caja.innerHTML = ppCompSvg(id);
  else caja.appendChild(ppMiniatura('sl-' + id, lado));
  return caja;
}
// el color de la silueta de un escondido que falta: un tono suave del papel del álbum
const PP_COMP_SOMBRA = '#d9b3a0';
// el dibujo de Yoshi (o su repuesto) relleno de un solo color: se pinta y se tiñe todo lo opaco
function ppCompSombraLienzo(id, lado) {
  const cv = ppMiniatura('sl-' + id, lado), c = cv.getContext('2d');
  c.globalCompositeOperation = 'source-in'; c.fillStyle = PP_COMP_SOMBRA; c.fillRect(0, 0, cv.width, cv.height);
  return cv;
}
// la silueta DE VERDAD de un escondido que te falta (ADR 199): su propio dibujo de un solo color, sin detalles, y una «?» pequeña.
// El SVG de los Animales se tiñe con CSS (.pp-cm-sombra en css/companeros.css); el dibujo de Yoshi, en el lienzo
function ppCompSombra(id, lado) {
  const caja = ppCompCaja(lado);
  caja.classList.add('pp-cm-sombra');
  if (ppCompEsSvg(id)) caja.innerHTML = ppCompSvg(id);
  else caja.appendChild(ppCompSombraLienzo(id, lado));
  caja.insertAdjacentHTML('beforeend', '<b class="pp-cm-sombra-q">?</b>');
  return caja;
}
// el momento de un escondido, dibujado: lunita (de noche, modo Difícil) o solecito (de día, camino normal)
const PP_COMP_MOMENTO = Object.freeze({
  noche: '<path d="M15.5 3.5 A9 9 0 1 0 20.5 16 A7 7 0 0 1 15.5 3.5Z" fill="#ffe68a" stroke="#4a6fc0" stroke-width="2.2" stroke-linejoin="round"/><circle cx="19" cy="6" r="1.3" fill="#4a6fc0"/>',
  dia: '<path d="M12 1.8 V4.6 M12 19.4 V22.2 M1.8 12 H4.6 M19.4 12 H22.2 M4.8 4.8 L6.8 6.8 M17.2 17.2 L19.2 19.2 M4.8 19.2 L6.8 17.2 M17.2 6.8 L19.2 4.8" stroke="#ff8a3d" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="5.2" fill="#ffcf3f" stroke="#ff8a3d" stroke-width="2.2"/>',
});
const ppCompMomento = (momento, px) => PP_COMP_MOMENTO[momento] ? `<svg class="pp-cm-momento" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true">${PP_COMP_MOMENTO[momento]}</svg>` : '';
// la estrella dibujada (SVG): llena en oro o vacía en crema
const ppCompEstrella = (llena, px) => `<svg class="pp-cm-est" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6Z" fill="${llena ? '#ffcf3f' : '#f3e2d4'}" stroke="#4a2c2a" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
// el candado de una casilla cerrada (SVG)
const PP_COMP_CANDADO = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3" fill="#ffcf3f" stroke="#4a2c2a" stroke-width="2"/><path d="M8 10 V7 a4 4 0 0 1 8 0 V10" fill="none" stroke="#4a2c2a" stroke-width="2"/></svg>';

;
// Fans of Pop · PANTALLA DE REGIONES: el selector de mundos (tarea #152, nodo A8; opción A del boceto aprobado por Pepins, 02-12-2026).
// Una ventana con la fila de pestañas de las 10 regiones (y la 101 «Próximamente»), deslizable, y debajo los 10 mundos de la región
// que miras: tocar uno abierto te lleva a su camino; uno cerrado o de una región sin datos se explica. Se abre desde el botón de
// cuadrícula del camino (js/comun/camino/mapa.js) y solo sale en la alfa y en el modo desarrollo (hasta que Pepins diga que se abre a todos).
// Las reglas (qué pestaña, qué mundo está abierto) son de js/comun/mundos/regiones/selector.js; aquí solo se pinta y se pregunta.
'use strict';
const PP_REG = { vista: 1, aviso: '' };
const ppRegionesActivo = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo);
// las estrellas ganadas en un mundo: la suma de las de sus niveles en los tres modos (como el contador del camino, PP_P.estrellas)
function ppRegEstrellasMundo(m) {
  const ini = ppInicioMundo(m);
  let s = 0;
  for (const dif of [0, 1, 2]) { const est = ppEstDe(dif); for (let k = 0; k < PP_MUNDOS[m].niveles; k++) s += est[ini + k] || 0; }
  return s;
}
// la burbuja de Pop de un mundo, con su estilo si lo tiene (macaron, helado…) y de su color: `estado` 'arriba' (la de las casillas) o 'abajo' (explotada). Ruta completa por la variable CSS
const ppRegBurbuja = (estilo, color, estado) => `url(${new URL('img-liso/' + ppSpriteDeEstilo(estilo, color, estado) + '.png', document.baseURI).href})`;
const ppRegColor = i => PP_COLORES[i % PP_COLORES.length];
function ppRegPestanas(t) {
  const fila = ppPfEl('div', 'pp-reg-tabs');
  for (const p of PP_SELECTOR.pestanas(PP_REGIONES, PP_REG.vista)) {
    const b = ppPfEl('button', 'pp-reg-tab' + (p.vista ? ' pp-on' : '') + (p.estado === 'abierta' ? '' : ' pp-cerrada'), String(p.id)); b.type = 'button';
    b.style.setProperty('--burb', ppRegBurbuja(null, ppRegColor(p.id - 1), 'arriba'));   // la elegida lleva su brillo (css/regiones.css)
    b.setAttribute('aria-label', p.nombre ? tr('Región {n} · {nombre}', { n: p.id, nombre: tr(p.nombre) }) : tr('Próximamente'));
    b.onclick = () => { play('select'); PP_REG.vista = p.id; PP_REG.aviso = ''; ppVentanaRegiones(true); };
    fila.appendChild(b);
  }
  t.appendChild(fila);
}
// el título de la región que se mira y su truco
function ppRegCabeza(t) {
  if (PP_REG.vista === PP_SELECTOR.PESTANA_PROXIMA) { t.appendChild(ppPfEl('h3', 'pp-reg-nombre', tr('Mundo {n}', { n: 101 }))); return; }
  const r = PP_REGIONES[PP_REG.vista - 1], truco = r.truco && PP_TRUCOS[r.truco];
  t.insertAdjacentHTML('beforeend', `<h3 class="pp-reg-nombre">${ppEsc(tr('Región {n} · {nombre}', { n: r.n, nombre: tr(r.nombre) }))}</h3>
    <p class="pp-sub">${ppEsc(truco ? tr('Truco de la región: {truco}', { truco: tr(truco.nombre) }) : tr('Los mundos de siempre'))}</p>`);
}
function ppRegMundo(x) {
  const abierto = x.estado === 'jugable';
  const b = ppPfEl('button', 'pp-reg-mundo' + (x.jefazo ? ' pp-jefazo' : '') + (x.aqui ? ' pp-aqui' : '') + (abierto ? '' : ' pp-cerrado'));
  b.type = 'button';
  const fondo = x.estado === 'proximamente' ? null : PP_MUNDOS[x.m].fondo;   // el dibujo de fondo del propio mundo (img-liso/, el mismo del camino); con la ruta completa, porque en una variable CSS un url() relativo se lee desde css/, no desde la página
  if (fondo) { b.classList.add('pp-con-fondo'); b.style.setProperty('--fondo', `url(${new URL('img-liso/' + fondo + '.png', document.baseURI).href})`); }
  const nombre = x.nombre ? ppEsc(tr(x.nombre)) : '';
  const pie = abierto ? `${ppIcono('i-estrella', 20)}<span>${x.estrellas}</span>` : `<span>${ppEsc(tr(x.estado === 'cerrado' ? 'Cerrado' : 'Próximamente'))}</span>`;
  const burb = ppRegBurbuja(ppEstiloDe(x.m), x.jefazo ? 'amarillo' : ppRegColor(x.m), 'arriba');   // el jefe, amarilla como en el camino; siempre sin explotar (la explotada es oscura y pesa en una casilla)
  b.style.setProperty('--burb', burb);
  b.innerHTML = `<b class="pp-reg-burb">${x.n}</b><span class="pp-reg-nom">${nombre}</span><span class="pp-reg-pie">${pie}</span>`;
  b.onclick = () => {
    if (!abierto) { play('select'); PP_REG.aviso = x.estado === 'cerrado' ? tr('Aún no has llegado a este mundo.') : tr('Esta región llega en una próxima actualización.'); ppVentanaRegiones(true); return; }
    play('select'); ppCierra();
    PP_CARGA.cuando(PP_CARGA.deMundo(x.m), () => ppMapaVer(x.m, false));   // con los dibujos de ese mundo (js/comun/partida/carga-dibujos.js)
  };
  return b;
}
function ppRegMundos(t) {
  if (PP_REG.vista === PP_SELECTOR.PESTANA_PROXIMA) { t.appendChild(ppPfEl('div', 'pp-reg-pronto', `<h3>${ppEsc(tr('Próximamente'))}</h3><p>${ppEsc(tr('Más mundos, más reglas. ¡A por las estrellas!'))}</p>`)); return; }
  const r = PP_REGIONES[PP_REG.vista - 1];
  if (!r.mundos.length) { t.appendChild(ppPfEl('div', 'pp-reg-pronto', `<h3>${ppEsc(tr('Próximamente'))}</h3><p>${ppEsc(tr('{nombre} llega en una próxima actualización.', { nombre: tr(r.nombre) }))}</p>`)); return; }
  const rejilla = ppPfEl('div', 'pp-reg-mundos');
  for (const x of PP_SELECTOR.mundos(PP_REGIONES, PP_REG.vista, ppMundoActual(), ppRegEstrellasMundo)) rejilla.appendChild(ppRegMundo(x));
  t.appendChild(rejilla);
}
// abre la ventana; `sigue` = redibujar la que ya está (al cambiar de pestaña), si no, empieza en la región de tu mundo
function ppVentanaRegiones(sigue) {
  if (!sigue) { PP_REG.vista = PP_SELECTOR.regionInicial(PP_REGIONES, ppMundoActual()); PP_REG.aviso = ''; }
  const t = ppAbre(`<h2>${tr('Mundos')}</h2>`, true);
  t.classList.add('pp-regiones');
  ppRegPestanas(t); ppRegCabeza(t);
  if (PP_REG.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_REG.aviso)));
  ppRegMundos(t);
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });   // la franja con su toldo, como la Tienda y la Feria (js/comun/pantallas/cabecera-temas.js)
  const on = t.querySelector('.pp-reg-tab.pp-on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' });   // la pestaña a la vista, aunque sea la 8
}

;
// Fans of Pop · PANTALLA DE COMPAÑEROS: EL ÁLBUM (tarea #142, ADR 157; boceto aprobado por Pepins, 19-11-2026). El botón COMPAÑEROS del
// menú abre una ventana con dos pestañas: ÁLBUM (aquí) y MI EQUIPO (js/comun/coleccion/pantalla-equipo.js). El álbum
// enseña cada página con su contador y su barra, las cartas de los que tienes (borde de su rareza, estrellas y el modo en el que ayudan)
// y la silueta «?» de los que faltan (la de verdad, con su pista, si es un escondido: ADR 199; marco dorado a las 5 estrellas). Tocar una carta abre su ficha: subir una estrella, comprarlo si es de la tienda o cómo se consigue.
// Las reglas son las de js/comun/coleccion/coleccion.js; lo que hay que enseñar sale de js/comun/coleccion/companeros-vista.js. Aquí solo se pinta y se pregunta.
'use strict';
const PP_ALB = { tab: 'album', modo: 'N', aviso: '' };
const PP_ALB_MODOS = Object.freeze({ N: 'Niveles', P: 'Pesadilla', D: 'Duelos' });
const PP_ALB_ERRORES = Object.freeze({
  lleno: 'Equipo lleno: quita uno o abre otra casilla.', monedas: 'Te faltan monedas', sin_repetido: 'Te faltan repetidos para subirle una estrella.',
  tope: 'Ya no se puede más', ya_cobrada: 'Ese premio ya lo has recogido', incompleta: 'Aún te faltan compañeros en esta página', no_tiene: 'Eso todavía no es tuyo',
});
const ppAlbError = e => tr(PP_ALB_ERRORES[e] || 'No se ha podido. Prueba otra vez.');
const ppAlbAbierta = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-comp');
// la inicial del modo en el idioma de cada uno (N/P/D en español; L/N/D en inglés): sin claves de una sola letra
const ppAlbInicial = m => tr(PP_ALB_MODOS[m]).charAt(0).toUpperCase();
// el botón del menú
function ppCompanerosBoton() {
  const b = $pp('#pp-companeros'); if (!b) return;
  b.hidden = false; ppBarraBoton('#pp-companeros', 'companeros', tr('COMPAÑEROS'));   // en la barra de la portada (js/comun/pantallas/portada-barra.js)
}
/* ---------- lo de arriba: saldo y pestañas ---------- */
function ppAlbSaldo() {
  return ppPfEl('div', 'pp-cm-saldo', `${ppMonedasHtml(SAVE.monedas, 26)}${ppPerlasHtml(SAVE.perlas || 0, 26)}`);
}
function ppAlbTabs() {
  const tabs = ppPfEl('div', 'pp-tabs pp-cm-tabs');
  for (const [k, txt] of [['album', 'ÁLBUM'], ['equipo', 'MI EQUIPO']]) {
    const b = ppPfEl('button', 'pp-tab' + (PP_ALB.tab === k ? ' pp-on' : ''), tr(txt)); b.type = 'button';
    b.onclick = () => { play('select'); ppVentanaCompaneros(k); }; tabs.appendChild(b);
  }
  return tabs;
}
/* ---------- una carta ---------- */
// sus clases: rareza y estrellas si lo tienes (dorado a las 5), «falta» si no y, si es un escondido, su silueta (ADR 199)
function ppAlbCartaClase(c, extra) {
  const base = c.tiene ? `pp-cm-${c.rar} pp-cm-s${c.est}${c.dorado ? ' pp-cm-dorado' : ''}` : `pp-cm-falta${c.escondido ? ' pp-cm-escondido' : ''}`;
  return `pp-cm-carta ${base} ${extra || ''}`;
}
// lo de debajo del dibujo: su nombre o, si falta, una etiqueta corta de color con de dónde sale (Pepins, tarea 319: antes «???»):
// «Jardín 3», Tienda, Pase, Duelos...; en un escondido, su momento dibujado y su mundo sobre arcoíris. La frase entera va en su ficha
function ppAlbCartaNombre(c, id) {
  if (c.tiene) return `<span class="pp-cm-nom">${ppEsc(tr(ppSlimeDe(id).nombre))}</span>`;
  const et = PP_COMP_VISTA.etiqueta(id);
  if (!et) return '<span class="pp-cm-nom">???</span>';
  const d = et.datos || {}, mundo = 'm' in d ? tr(PP_MUNDOS[d.m].nombre) : '';
  const texto = et.texto === '{m} {n}' ? `${mundo} ${d.n}` : et.texto === '{m}' ? mundo : tr(et.texto);
  return `<span class="pp-cm-nom"><span class="pp-cm-et pp-cm-et-${et.tipo}">${c.escondido ? ppCompMomento(c.momento, 16) : ''}${ppEsc(texto)}</span></span>`;
}
const ppAlbCartaDibujo = (c, id, lado) => c.escondido ? ppCompSombra(id, lado) : ppCompMini(id, lado, !c.tiene);
// `extra`: una clase más (en Mi equipo, 'pp-cm-puesto'); `alTocar`: qué hace al tocarla
function ppAlbCarta(e, id, extra, alTocar) {
  const c = PP_COMP_VISTA.carta(e, id), b = document.createElement('button');
  b.type = 'button'; b.className = ppAlbCartaClase(c, extra);
  if (c.dorado) b.insertAdjacentHTML('beforeend', `<span class="pp-cm-cinta pp-cm-${c.rar}">${ppEsc(tr(PP_COMP.RAREZAS[c.rar]))}</span>`);   // el oro tapa el color de la rareza: la cinta lo dice (tarea 374)
  if (c.tiene) b.insertAdjacentHTML('beforeend', `<span class="pp-cm-estrellas">${'★'.repeat(c.est)}</span><span class="pp-cm-modo pp-cm-m${c.modo}">${ppAlbInicial(c.modo)}</span>`);
  b.appendChild(ppAlbCartaDibujo(c, id, 70));
  b.insertAdjacentHTML('beforeend', ppAlbCartaNombre(c, id));
  b.onclick = () => { play('select'); alTocar(id); };
  return b;
}
/* ---------- una página ---------- */
// el premio de completarla: monedas, perla y, si lo hay, un compañero (el marco aún no existe: no se enseña)
function ppAlbPremioHtml(p) {
  const pr = p.premio, trozos = [ppMonedasHtml(pr.monedas, 22)];
  if (pr.perlas) trozos.push(ppPerlasHtml(pr.perlas, 22));
  if (pr.companero) trozos.push(`<b>${ppEsc(tr(ppSlimeDe(pr.companero).nombre))}</b>`);
  return trozos.join(' + ');
}
function ppAlbPagina(e, p) {
  const pr = PP_COLE.progreso(e, p.id), caja = ppPfEl('div', 'pp-cm-pagina');
  caja.innerHTML = `<h3>${ppEsc(tr(p.nombre))}<span class="pp-cm-cuenta">${pr.tengo} / ${pr.total}</span></h3>
    <div class="pp-cm-barra"><i style="width:${Math.round((pr.tengo * 100) / pr.total)}%"></i></div>
    <p class="pp-cm-premio">${pr.cobrada ? tr('Premio recogido') : `${tr('Al completarla:')} ${ppAlbPremioHtml(p)}`}</p>`;
  if (PP_COMP_VISTA.recoger(e, p.id)) caja.appendChild(ppBoton(tr('RECOGER PREMIO'), 'pp-btn2 pp-oro pp-cm-recoger', () => ppAlbRecoge(p.id)));
  const rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of PP_COLE.idsDe(p.id)) rejilla.appendChild(ppAlbCarta(e, id, '', k => { PP_ALB.aviso = ''; ppVentanaCompanero(k); }));
  caja.appendChild(rejilla);
  return caja;
}
// arriba del álbum, mientras no lo cierres: qué es la burbuja arcoíris y que se puede tocar una silueta (Pepins, tarea 319). Complementa
// el globo de Lola al rescatar al Becario (tarea 354); se cierra con su X y no vuelve (SAVE.tuto.album)
function ppAlbAvisoVias() {
  if (SAVE.tuto.album) return null;
  const a = ppPfEl('div', 'pp-cm-aviso', `<span class="pp-cm-arcoiris"></span><span>${ppEsc(tr('Las burbujas arcoíris esconden compañeros. ¡Tócalas antes que las demás!'))} ${ppEsc(tr('Toca una silueta para ver cómo se consigue.'))}</span>`);
  const x = ppPfEl('button', 'pp-cm-aviso-x', '×'); x.type = 'button'; x.setAttribute('aria-label', tr('Cerrar'));
  x.onclick = () => { play('select'); SAVE.tuto.album = true; ppGuarda(); a.remove(); };
  a.appendChild(x);
  return a;
}
function ppAlbumLlena(t) {
  const e = ppCole(), aviso = ppAlbAvisoVias();
  if (aviso) t.appendChild(aviso);
  for (const p of PP_COMP.PAGINAS) t.appendChild(ppAlbPagina(e, p));
  t.appendChild(ppPfEl('div', 'pp-cm-proximo', tr('Próximamente: más facciones')));
}
// el premio de una página completa: monedas a la partida, la perla como ganada jugando (motivo 'pagina', una sola vez por página)
function ppAlbRecoge(pid) {
  const r = PP_COLE.cobraPagina(ppCole(), pid);
  if (!r.ok) { PP_ALB.aviso = ppAlbError(r.error); ppVentanaCompaneros(); return; }
  SAVE.monedas += r.premio.monedas;
  if (r.premio.companero) SAVE.vistos[r.premio.companero] = true;
  ppColeGuarda(r.estado);
  if (r.premio.perlas) ppPerlas(r.premio.perlas, 'pagina', 'pagina:' + pid);
  play('ppPremio'); ppVibra([20, 30, 20]);
  PP_ALB.aviso = tr('¡Premio recogido!');
  ppVentanaCompaneros();
}
/* ---------- la ventana ---------- */
function ppVentanaCompaneros(tab) {
  if (tab) { PP_ALB.tab = tab; PP_ALB.aviso = ''; }
  const antes = ppAlbAbierta() && !tab ? $pp('#pp-tarjeta').scrollTop : 0;
  const t = ppAbre(`<h2>${tr(PP_ALB.tab === 'album' ? 'Álbum' : 'Mi equipo')}</h2>`, true);
  t.classList.add('pp-comp');
  t.append(ppAlbSaldo(), ppAlbTabs());
  if (PP_ALB.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_ALB.aviso)));
  if (PP_ALB.tab === 'album') ppAlbumLlena(t); else ppEquipoLlena(t);
  ppBotonVolver(t, () => { PP_ALB.aviso = ''; ppCierra(); }, { tema: 'companeros' });
  t.scrollTop = antes;
}
/* ---------- la ficha de un compañero ---------- */
// la cabeza de la ficha: el dibujo (en un aro dorado si tiene las 5 estrellas), su nombre, su rareza y sus estrellas
function ppAlbFichaCabeza(t, id, c) {
  const d = ppSlimeDe(id), s = PP_COMP_VISTA.estrellas(c.est), dibujo = ppCompMini(id, 130);
  if (c.dorado) dibujo.classList.add('pp-cm-aro-oro');
  t.appendChild(dibujo);
  t.insertAdjacentHTML('beforeend', `<h2>${ppEsc(tr(d.nombre))}</h2>
    <p class="pp-cm-fila"><span class="pp-cm-rar pp-cm-${c.rar}">${tr(PP_COMP.RAREZAS[c.rar])}</span>
    ${c.dorado ? `<span class="pp-cm-rar pp-cm-oro">${tr('¡Dorado!')}</span>` : ''}
    ${c.tiene ? `<span class="pp-cm-estrellas-f">${ppCompEstrella(true, 24).repeat(s.llenas)}${ppCompEstrella(false, 24).repeat(s.vacias)}</span>` : ''}</p>`);
}
// qué es «de día» y «de noche» en la pista de un escondido
const PP_ALB_MOMENTO = Object.freeze({ dia: 'De día: en los niveles normales de ese mundo.', noche: 'De noche: en los niveles difíciles de ese mundo.' });
// la ficha de uno que falta: la silueta «?» o, si es un escondido, su silueta de verdad con su pista y dónde buscarlo (ADR 199)
function ppAlbFichaFalta(t, id, c) {
  t.append(c.escondido ? ppCompSombra(id, 130) : ppCompMini(id, 130, true), ppPfEl('h2', '', tr('¿Quién será?')));
  if (!c.escondido) return;
  t.appendChild(ppPfEl('p', 'pp-cm-pista-f', `${ppCompMomento(c.momento, 30)}<span>${ppEsc(ppAlbVia(id))}</span>`));
  t.appendChild(ppPfEl('p', 'pp-cm-via', `${ppEsc(tr(PP_ALB_MOMENTO[c.momento]))} ${ppEsc(tr('A veces sale en una burbuja arcoíris. ¡Tócala antes que las demás y gánale un duelo!'))}`));
}
function ppAlbHabilidad(id) {
  const h = ppHabDe(id);
  return ppPfEl('div', 'pp-cm-hab', `<b>${ppEsc(tr(h.nombre))}</b> · <span class="pp-cm-modo-t pp-cm-m${h.modo}">${tr(PP_ALB_MODOS[h.modo])}</span><br>${ppEsc(tr(h.texto))}${h.estrellas ? `<br><small>${ppEsc(tr(h.estrellas))}</small>` : ''}`);
}
// cómo se consigue, ya traducido (el nombre de la página o del mundo va por su lado en tr())
function ppAlbVia(id) {
  const v = PP_COMP_VISTA.via(id);
  if (!v) return '';
  const datos = { ...(v.datos || {}) };
  if (datos.p) datos.p = tr((PP_COMP.PAGINAS.find(p => p.id === datos.p) || { nombre: datos.p }).nombre);
  if ('m' in datos) datos.m = tr(PP_MUNDOS[datos.m].nombre);
  return tr(v.texto, datos);
}
// lo de las estrellas: los repetidos, lo que cuesta la siguiente y su botón
function ppAlbEstrellas(t, id, c) {
  const sig = PP_COMP_VISTA.siguienteEstrella(ppCole(), id);
  t.appendChild(ppPfEl('p', 'pp-cm-via', `<b>${tr('Repetidos:')}</b> ${c.rep}`));
  if (sig.puede) {
    t.appendChild(ppPfEl('p', 'pp-cm-via', `<b>${tr('Siguiente estrella:')}</b> ${tr('{n} repetidos y', { n: sig.repetidos })} ${ppMonedasHtml(sig.monedas, 22)}`));
    t.appendChild(ppBotonPrecio(tr('SUBIR ESTRELLA'), sig.monedas, 'pp-btn', () => ppAlbSube(id)));
  } else t.appendChild(ppPfEl('p', 'pp-cm-via', sig.motivo === 'tope' ? tr('¡Tiene todas las estrellas!') : tr('Te faltan repetidos para subirle una estrella: {n}', { n: `${c.rep}/${sig.repetidos}` })));
}
// comprar con perlas (solo los de la tienda que no tienes): la compra la hace ppCompraCompanero (servidor), si existe
function ppAlbBotonCompra(t, id) {
  const v = PP_COMP.INFO[id].via;
  if (v.t !== 'tienda' || typeof ppCompraCompanero !== 'function') return;
  const b = ppBoton('', 'pp-btn pp-cm-comprar', () => ppCompraCompanero(id, () => ppVentanaCompanero(id)));
  b.innerHTML = `${tr('COMPRAR')} · ${ppPerlasPrecioHtml(v.perlas, 28)}`;
  t.appendChild(b);
}
function ppVentanaCompanero(id) {
  const c = PP_COMP_VISTA.carta(ppCole(), id), tienda = PP_COMP.INFO[id].via.t === 'tienda';
  const t = ppAbre('', true);
  t.classList.add('pp-comp', 'pp-cm-ficha');
  if (c.tiene || tienda) { ppAlbFichaCabeza(t, id, c); t.appendChild(ppAlbHabilidad(id)); }
  else ppAlbFichaFalta(t, id, c);
  if (PP_ALB.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_ALB.aviso)));
  if (!c.escondido) t.appendChild(ppPfEl('p', 'pp-cm-via', `<b>${tr('Cómo se consigue:')}</b> ${ppEsc(ppAlbVia(id))}`));
  if (c.tiene) ppAlbEstrellas(t, id, c);
  else ppAlbBotonCompra(t, id);
  ppBotonVolver(t, () => { PP_ALB.aviso = ''; ppVentanaCompaneros(); }, { tema: 'companeros' });
}
// subir una estrella: sus repetidos (2, 3, 5 u 8) y sus monedas
function ppAlbSube(id) {
  const r = PP_COLE.subeEstrella(ppCole(), id, SAVE.monedas);
  if (!r.ok || !ppCobra(r.gasta)) { PP_ALB.aviso = ppAlbError(r.ok ? 'monedas' : r.error); ppVentanaCompanero(id); return; }
  ppColeGuarda(r.estado);
  play('ppPremio'); ppVibra([20, 30, 20]);
  PP_ALB.aviso = tr('¡Una estrella más!');
  ppVentanaCompanero(id);
}

;
// Fans of Pop · PANTALLA DE COMPAÑEROS: MI EQUIPO (tarea #142, ADR 157; boceto aprobado por Pepins, 19-11-2026). La segunda pestaña de la
// ventana de compañeros (js/comun/coleccion/pantalla-album.js): un equipo por modo (Niveles, Pesadilla y Duelos contra la máquina), sus casillas (abiertas,
// la siguiente con candado y precio, las de después cerradas) y abajo tus compañeros de ese modo para ponerlos o quitarlos. Las casillas se
// abren con monedas y, en Niveles, también con perlas (como el hueco de antes, motivo 'hueco'). Reglas en js/comun/coleccion/coleccion.js.
'use strict';
const PP_EQ_EXPLICA = Object.freeze({
  N: 'Ayudan en niveles normales y difíciles. {s} de serie, hasta {t}.',
  P: 'En Pesadilla ayudan una vez por nivel. {s} de serie, hasta {t}.',
  D: 'Solo contra la máquina. {s} de serie, hasta {t}.',
});
function ppEqModos() {
  const fila = ppPfEl('div', 'pp-cm-modos');
  for (const m of PP_COLE.MODOS) {
    const b = ppPfEl('button', `pp-cm-modo-b pp-cm-m${m}` + (PP_ALB.modo === m ? ' pp-on' : ''), tr(PP_ALB_MODOS[m]).toUpperCase()); b.type = 'button';
    b.onclick = () => { play('select'); PP_ALB.modo = m; PP_ALB.aviso = ''; ppVentanaCompaneros(); }; fila.appendChild(b);
  }
  return fila;
}
// una casilla: con su compañero (tocarla lo quita), vacía, la siguiente (candado y precio) o cerrada (solo candado)
function ppEqCasilla(e, m, c) {
  if (c.tipo === 'abierta' && c.id) {
    const b = ppPfEl('button', 'pp-cm-casilla' + (PP_COLE.dorado(e, c.id) ? ' pp-cm-dorado' : '')); b.type = 'button';   // dorado a 5 estrellas (ADR 199)
    b.appendChild(ppCompMini(c.id, 64));
    b.onclick = () => { play('select'); ppEqToca(m, c.id); };
    return b;
  }
  if (c.tipo === 'abierta') return ppPfEl('div', 'pp-cm-casilla pp-cm-vacia', tr('Vacía'));
  return ppPfEl('div', 'pp-cm-casilla pp-cm-cerrada', PP_COMP_CANDADO + (c.tipo === 'siguiente' ? ppMonedasHtml(c.monedas, 18) : ''));
}
// los botones para abrir la siguiente casilla (si queda alguna)
function ppEqCompra(t, m, sig) {
  if (!sig) return;
  t.appendChild(ppPfEl('p', 'pp-cm-via', `${tr('Abre otra casilla, para siempre.')} ${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 22)}`));
  const fila = ppPfEl('div', 'pp-fila pp-cm-compra');
  fila.appendChild(ppBotonPrecio(tr('ABRIR'), sig.monedas, 'pp-btn2 pp-oro', () => ppEqAbre(m, true)));
  if (sig.perlas) fila.appendChild(ppBotonPerlas(tr('ABRIR'), sig.perlas, 'pp-btn2 pp-rosa', () => ppEqAbre(m, false), () => ppVentanaCompaneros(), 'hueco'));
  t.appendChild(fila);
}
function ppEqLista(e, m) {
  const caja = ppPfEl('div', 'pp-cm-pagina'), tuyos = PP_COMP_VISTA.tuyosDe(e, m);
  caja.innerHTML = `<h3>${tr('Tus compañeros de {m}', { m: tr(PP_ALB_MODOS[m]) })}</h3>`;
  if (!tuyos.length) { caja.appendChild(ppPfEl('p', 'pp-cm-via', tr('Aún no tienes compañeros de este modo: búscalos en el álbum.'))); return caja; }
  caja.appendChild(ppPfEl('p', 'pp-cm-via', tr('Toca uno para ponerlo o quitarlo.')));
  const rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of tuyos) rejilla.appendChild(ppAlbCarta(e, id, e.eq[m].includes(id) ? 'pp-cm-puesto' : '', k => ppEqToca(m, k)));
  caja.appendChild(rejilla);
  return caja;
}
function ppEquipoLlena(t) {
  const e = ppCole(), m = PP_ALB.modo, p = PP_COMP.PRECIOS.casillas[m], lista = PP_COMP_VISTA.casillas(e, m);
  t.appendChild(ppEqModos());
  t.appendChild(ppPfEl('p', 'pp-cm-explica', tr(PP_EQ_EXPLICA[m], { s: p.serie, t: p.tope })));
  const huecos = ppPfEl('div', 'pp-cm-casillas');
  huecos.style.gridTemplateColumns = `repeat(${lista.length}, 1fr)`;
  for (const c of lista) huecos.appendChild(ppEqCasilla(e, m, c));
  t.appendChild(huecos);
  ppEqHabilidades(t, e, m);
  ppEqCompra(t, m, lista.find(c => c.tipo === 'siguiente'));
  t.appendChild(ppEqLista(e, m));
}
// bajo las casillas, qué hace cada compañero puesto: su nombre, su habilidad y su texto (Pepins, tarea 413: no se veía sin ir al álbum)
function ppEqHabilidades(t, e, m) {
  if (!e.eq[m].length) return;
  const caja = ppPfEl('div', 'pp-cm-hab pp-cm-eq-hab', `<b>${ppEsc(tr('Lo que hace tu equipo'))}</b>`);
  for (const id of e.eq[m]) {
    const h = ppHabDe(id);
    caja.appendChild(ppPfEl('p', 'pp-cm-eq-hab-l', `<b>${ppEsc(tr(ppSlimeDe(id).nombre))}</b> · ${ppEsc(tr(h.nombre))}: ${ppEsc(tr(h.texto))}`));
  }
  t.appendChild(caja);
}
// poner o quitar uno del equipo de un modo
function ppEqToca(m, id) {
  const e = ppCole(), r = e.eq[m].includes(id) ? PP_COLE.quita(e, m, id) : PP_COLE.pon(e, m, id);
  PP_ALB.aviso = r.ok ? '' : ppAlbError(r.error);
  if (r.ok) ppColeGuarda(r.estado);
  ppVentanaCompaneros();
}
// abrir la siguiente casilla: con monedas (se cobran aquí) o con perlas (ya las ha cobrado ppBotonPerlas)
function ppEqAbre(m, conMonedas) {
  const r = PP_COLE.abreCasilla(ppCole(), m);
  if (!r.ok || (conMonedas && !ppCobra(r.precio.monedas))) { PP_ALB.aviso = ppAlbError(r.ok ? 'monedas' : r.error); ppVentanaCompaneros(); return; }
  ppColeGuarda(r.estado);
  play('ppPremio'); ppVibra([20, 30, 20]);
  PP_ALB.aviso = tr('¡Casilla abierta!');
  ppVentanaCompaneros();
}
