// Fans of Pop · NIVELES DUELO (Daniel, 30-10-2026: el pop-it en solitario le parecía demasiado fácil y eligió la mezcla): los
// jefes del camino (y, en difícil y pesadilla, los niveles difíciles) son un duelo Nim contra el rival del mundo (PP_RIVALES y ppNivelNim en niveles.js),
// sobre la forma de tablero del nivel. Por turnos, cada uno revienta las que quiera de UNA fila y pulsa ¡LISTO! (si no queda otra que pulsar, pasa solo); pierde quien
// revienta la última. Empieza quien tiene la posición ganadora (siempre tú, o el rival primero si la de salida es perdedora),
// así que con juego perfecto siempre se puede ganar. El rival juega perfecto (ppNimJugada, aquí; también la usa el duelo contra el CEO, js/modos/duelo/duelo.js) salvo cuando se
// despista (`fallo`). Estrellas: 3 sin errores, 2 con uno, 1 con más (un error = dejarle al rival una posición ganadora).
// Perder cuesta un corazón, como quedarse sin toques. Los amigos de siempre no actúan en los duelos; el
// equipo de Duelos sí (js/comun/nim/habilidades-duelo.js).
'use strict';
// cuántas burbujas levantadas quedan en cada fila
// (con una fila partida por el Cañonazo, cada trozo cuenta como una fila: js/comun/nim/duelo-mesa.js)
const ppFilasDuelo = T => { if (T.nim && T.nim.grupo) return PP_DUELO_MESA.cuentas(T.mask, T.up, T.nim.grupo); const f = new Array(T.n).fill(0); for (let i = 0; i < T.up.length; i++) if (T.mask[i] && T.up[i]) f[Math.floor(i / T.n)]++; return f; };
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
// ¿gana quien mueve ahora? (Nim «pierde quien coge la última»): si todas las filas tienen 0 o 1, gana con un número par de filas;
// si no, gana si el XOR de las filas no es 0
function ppNimGana(filas) {
  const v = filas.filter(h => h > 0);
  if (!v.length) return true;
  if (!v.some(h => h > 1)) return v.length % 2 === 0;
  return v.reduce((a, h) => a ^ h, 0) !== 0;
}
function ppNimEmpieza(T) {
  const d = T.d;
  T.nim = { rival: d.nim.rival, fallo: ppHabDFallo(d.nim.fallo), turno: 'yo', fila: null, esta: [], errores: 0, fin: null, fotos: [], pistaNim: null };
  ppDcEmpieza(T);   // con la escalera de duelos: su regla, su motor y la barra de estrellas (js/comun/nim/duelo-cruz.js)
  if (ppHabDPrevia()) T.nim.turno = 'espera';   // Pellizco y Saque del equipo de Duelos, al empezar el nivel (ppEmpiezaNivel, js/comun/nim/habilidades-duelo.js)
  else if (!ppNimGanaT(T)) { T.nim.turno = 'rival'; setTimeout(() => ppNimRival(T), 1300); }
  else ppNimFoto(T);   // la foto de cada turno tuyo, para DESHACER (js/comun/tienda/potenciadores.js)
  ppNimBoton();
}
// ¿deja la regla sumar la burbuja i a lo que llevas reventado este turno? Con la Doble fila armada valen dos filas (null: sin ella, la regla de siempre)
function ppNimPuede(T, i) {
  const N = T.nim, fila = PP_HAB_D2.grupoDe(T, i), doble = PP_HAB_D3.filaVale(N, fila);
  if (doble !== null) return doble;
  return N.motor ? ppDcPuede(T, i) : N.fila === null || fila === N.fila;
}
// ¿queda alguna burbuja arriba que puedas sumar a tu jugada? Si no, el turno pasa solo, sin ¡LISTO! (tarea 1063)
const ppNimQueda = T => Array.from(T.up).some((v, i) => v && T.mask[i] && ppNimPuede(T, i));
function ppNimToque(i) {
  const T = PP_P.T, N = T.nim;
  if (ppHabDQuitaToque(N, i)) return;   // el Pellizco antes del primer turno (js/comun/nim/habilidades-duelo.js)
  if (PP_HAB_D2.mesaToque(T, i)) return;   // Prohibido el paso, Regalito y Cañonazo: elegir fila o burbuja (js/comun/nim/habilidades-duelo.js)
  if (PP_HAB_D3.toque(T, i)) return;   // el Teletransporte de la región 3: la burbuja y el hueco (js/comun/nim/habilidades-duelo-r3.js)
  if (N.fin || N.turno !== 'yo' || i < 0 || !T.mask[i] || !T.up[i]) return;
  if (N.regla === 'tramo') { ppDcArrastraEmpieza(T, i); return; }   // el jefe del mundo: se desliza (js/comun/nim/duelo-cruz.js)
  const fila = PP_HAB_D2.grupoDe(T, i);   // la fila, o el trozo de fila si el Cañonazo la ha partido
  if (!ppNimPuede(T, i)) { ppFlota(N.motor ? ppDcAvisoRegla(N) : tr('¡Solo en la misma fila!'), null, 'medio', '#ff6ec7'); play('ppDano'); return; }
  if (!N.esta.length) { if (N.antes === null || N.antes === undefined) N.antes = ppNimGanaT(T); N.inicio = Array.from(T.up); }   // ¿empezabas tu turno ganando? (la de la PRIMERA jugada del turno: con Turbo no se recalcula) y el tablero de entonces
  N.fila = fila; N.esta.push(i); ppMarcaDentro(!T.d.practica); ppLolaToque(); PP_HAB_D3.anota(N, fila);
  T.up[i] = 0; T.pops++;
  ppFxToque(T, i, { pops: [i], grietas: [], subes: [], hecho: false });
  if (ppFilasDuelo(T).every(v => v === 0)) { if (PP_DM.activo(N)) PP_DM.juegaYo(T, N.esta); else ppNimFin(T, false); return; }   // has reventado la última (con manía, lo decide el motor: js/comun/nim/duelo-manias-juego.js)
  if (!T.d.practica && !ppNimQueda(T)) { ppNimListo(); return; }   // en las prácticas no: enseñan el botón
  ppNimBoton();
}
function ppNimListo() {
  const T = PP_P && PP_P.T, N = T && T.nim; if (!N || N.fin || N.turno !== 'yo' || !N.esta.length || PP_PRACTICA.bloqueaBoton(T, 'listo')) return;   // (deslizando, sin botón: nunca la bloquea)
  if (PP_DM.activo(N)) { PP_DM.juegaYo(T, N.esta); return; }   // con manía, la jugada entera al motor (js/comun/nim/duelo-manias-juego.js)
  // un error: empezabas ganando y le dejas al rival una posición en la que gana él
  // (con el Turbo armado, vuelves a jugar y el error se mira al acabar la segunda; con una fila cerrada, solo cuentan las jugadas que el rival puede hacer; el error ya no quita estrellas: solo avisa; tarea 798)
  const turbo = PP_HAB_D2.turboArmado(N);
  // con el Lag armado, solo cuentan las jugadas de 2 o más del rival (js/comun/nim/habilidades-duelo-r3.js)
  const conLag = PP_HAB_D3.ganaRival(T, PP_HAB_D2.cierreRival(N)), ganaRival = conLag === null ? PP_HAB_D2.ganaRival(T) : conLag;
  if (!turbo && N.antes && ganaRival) { N.errores++; ppDcError(N); if (N.errores === 1) ppFlota(tr('Hmm… eso le viene bien'), null, 'medio', '#ff8a2a'); }
  if (turbo) { PP_HAB_D3.nuevaJugada(N); PP_HAB_D2.turboJuega(T); return; }
  PP_HAB_D3.finTurno(N);   // el Lag pasa al turno del rival; la Pausa y la Doble fila se acaban
  N.turno = 'rival'; N.fila = null; N.esta = []; N.inicio = null; N.antes = null; N.pistaNim = null; ppNimBoton(); ppBarraAyudas();
  PP_PRACTICA.pulsado(T);   // en la práctica de una ayuda de duelo, al siguiente paso
  setTimeout(() => ppNimRival(T), 700);
}
function ppNimRival(T) {
  if (!PP_P || PP_P.T !== T || T.nim.fin || PP_PANT.actual !== 'sala') return;
  PP_HAB_D2.escudoAcaba(T.nim);   // tu primer turno ya pasó: el Escudo deja de parar la barra (js/comun/nim/habilidades-duelo.js)
  if (ppCortActiva()) { setTimeout(() => ppNimRival(T), 120); return; }   // la cortinilla del jefe: el primer turno sale nada más acabar
  if (PP_PANT.pausa || !$pp('#pp-modal').hidden) { setTimeout(() => ppNimRival(T), 500); return; }
  const N = T.nim, cierre = PP_HAB_D2.cierreRival(N), libreDeLag = PP_HAB_D3.minimoRival(N) < 2;
  const sitios = N.motor && cierre === null && libreDeLag ? ppDcRivalCeldas(T) : ppNimRivalFila(T), cuantas = sitios.length;
  if (N.habD) N.habD.cerrado = null;   // el cierre de Prohibido el paso solo vale este turno
  PP_HAB_D3.rivalJugo(N);   // y el Lag, también
  N.fila = PP_HAB_D2.grupoDe(T, sitios[0]); N.rivalEsta = sitios; PP_FX.brilla.rival = 1;
  // si abre él la partida (aún no ha reventado nada nadie), lo dice en grande y va más despacio: si no, al leer «Tu turno» ya
  // faltaban burbujas y parecía que las habías reventado tú (tarea #180)
  const abre = !T.pops, r = abre ? PP_CFG.rivalNim.abre : PP_CFG.rivalNim.normal;
  if (abre) ppFlota(tr('¡Empieza {n}!', { n: tr(ppSlimeDe(N.rival).nombre) }), null, 'medio', '#ff8a2a');
  sitios.slice(0, cuantas).forEach((i, k) => setTimeout(() => ppNimRivalPop(T, i, k === cuantas - 1), r.espera + r.paso * k));
}
// la jugada del rival de siempre (flag cerrado): unas cuantas de una fila, perfecta salvo cuando se despista (`fallo`)
// (con una fila cerrada por Prohibido el paso, la jugada perfecta sale de js/comun/nim/duelo-mesa.js y no toca esa fila)
function ppNimRivalFila(T) {
  const cierre = PP_HAB_D2.cierreRival(T.nim), filas = ppFilasDuelo(T), minimo = PP_HAB_D3.minimoRival(T.nim);   // con Lag, 2 o más (js/comun/nim/duelo-mesa-r3.js)
  const [fila, cuantas] = minimo > 1 ? PP_DUELO_R3.jugadaRival(filas, cierre, minimo, ppNimGana, T.nim.fallo, Math.random)
    : cierre === null ? ppNimJugada(filas, T.nim.fallo) : PP_DUELO_MESA.jugadaRival(filas, cierre, ppNimGana, T.nim.fallo, Math.random);
  return ppNimSitios(T, fila, filas[fila]).sort(() => Math.random() - 0.5).slice(0, cuantas);
}
// hasta `k` burbujas arriba de la fila (o del trozo de fila) `y`, en orden
function ppNimSitios(T, y, k) {
  if (T.nim.grupo) return PP_DUELO_MESA.celdas(T.mask, T.up, T.nim.grupo, y).slice(0, k);
  const sitios = []; for (let x = 0; x < T.n && sitios.length < k; x++) { const i = y * T.n + x; if (T.mask[i] && T.up[i]) sitios.push(i); }
  return sitios;
}
// una burbuja del rival; tras la última de su jugada, te toca
function ppNimRivalPop(T, i, ultima) {
  const N = T.nim;
  if (PP_DM.activo(N)) { PP_DM.popRival(T, i, ultima); return; }   // con manía: las duras aguantan y la jugada entera va al motor
  if (!PP_P || PP_P.T !== T || N.fin) return;
  T.up[i] = 0; T.pops++;
  ppFxToque(T, i, { pops: [i], grietas: [], subes: [], hecho: false });
  if (ppFilasDuelo(T).every(v => v === 0)) { ppNimFin(T, true); return; }   // el rival ha reventado la última: ganas
  if (ultima) setTimeout(() => { if (PP_P && PP_P.T === T && !N.fin) { N.turno = 'yo'; N.fila = null; N.rivalEsta = null; ppNimFoto(T); ppNimBoton(); ppBarraAyudas(); PP_PRIMER_JEFE.turno(T); } }, 500);
}
function ppNimFin(T, gano, soloVentana = false) {
  const N = T.nim;
  if (T.d.practica) { N.fin = 'gana'; T.hecho = true; ppNimBoton(); PP_PRACTICA.resuelto(T); return; }   // la práctica de una ayuda: ni premio ni récord, al nivel
  if (T.d.esc) { ppEscDueloFin(T, gano); return; }   // el duelo por un compañero escondido acaba a su manera (js/comun/coleccion/escondidos-duelo.js)
  if (gano && !soloVentana && PP_DM.otroAsalto(T)) return;   // el jefazo: ganado el primer asalto, entra el segundo (js/comun/nim/duelo-manias-juego.js)
  if (!soloVentana) {
    N.fin = gano ? 'gana' : 'pierde'; N.pistaNim = null; ppNimBoton(); ppBarraAyudas();
    ppMarcaDentro(false);
    if (gano) { SAVE.dueloNivel = (SAVE.dueloNivel || 0) + 1; ppGuarda(); T.hecho = true; T.toques = 0; PP_P.salas++; setTimeout(() => { if (PP_P && PP_P.T === T) ppSalaHecha(); }, 900); return; }
    T.hecho = true; PP_TRAMOS_PARTIDA.pierde(T);   // js/comun/partida/tramos-juego.js
    if (!ppPrimerosGratis()) ppPierdeVida(); ppApuntaFallo(T.d); play('ppDano'); ppVibra([30, 40, 30]); ppFxDano(); ppGuardaCamino();
  }
  setTimeout(() => { if (PP_P && PP_P.T === T && N.fin === 'pierde') ppNimVentanaDerrota(T, N); }, soloVentana ? 0 : 900);
}
// la ventana de «te ha ganado» del duelo; también a donde vuelve el NO de confirmar deshacer con perlas (tarea 438)
function ppNimVentanaDerrota(T, N) {
  if (T.d.guiado) { PP_PRIMER_JEFE.derrota(T); return; }
  const t = ppAbre(`<h2>${tr('¡{n} te ha ganado!', { n: tr(ppSlimeDe(N.rival).nombre) })}</h2><p class="pp-sub">${ppInfinitas() ? `${tr('Te ha tocado la última burbuja.')} ${PP_INFINITAS.frase()}` : `${tr('Te ha tocado la última burbuja.')} ${ppQuedanTexto()}`}</p>`);
  // como el +5 movimientos de Candy Crush: deshacer tu última jugada y recuperar el corazón
  const n = ppTengo('deshacer'), b = ppBoton('', 'pp-btn', () => ppConfirmaAyuda('deshacer', ppEsc(tr('DESHACER Y SEGUIR')), () => ppNimDeshacer(true), () => { if (PP_P && PP_P.T === T && N.fin === 'pierde') ppNimVentanaDerrota(T, N); else ppCierra(); },
    { titulo: 'DESHACER Y SEGUIR', texto: 'Sigues el duelo desde el último turno en que podías ganar.' }));
  b.innerHTML = `${tr('DESHACER Y SEGUIR')} · ${n ? tr('tienes {n}', { n }) : ppPerlasPrecioHtml(PP_CFG.ayudas.deshacer.perlas, 26)}`;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn2 pp-verde', ppOtraVez));
  ppBotonSaltarJefe(t, T.d);   // atascado en el jefe: abrir el mundo siguiente con perlas (tarea #95, js/comun/camino/saltar-jefe-juego.js)
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-azul', ppAlCamino));
}
// el botón ¡LISTO!: solo en tu turno y con algo reventado
// ¡LISTO!: solo en tu turno y con algo reventado; en el duelo del camino va en la fila de las ayudas (tarea 343, css/ayudas.css)
function ppNimBoton() {
  const T = PP_P && PP_P.T, N = T && T.nim, b = $pp('#pp-listo'); if (!b) return;
  b.classList.toggle('pp-en-fila', !!N);
  b.hidden = !(N && !N.fin && N.turno === 'yo' && N.esta.length && PP_PANT.actual === 'sala');
  b.classList.toggle('pp-senala', PP_PRACTICA.senala(T, 'listo'));
}
/* ---------- dibujo ---------- */
// arriba: los corazones y el monedero (los pinta el marcador), el rival con su nombre, el título, de quién es el turno
// y la regla en dos líneas. Todo grande (tarea #129); lo que no cabe en su sitio encoge.
function ppMarcadorNim(c, T, t) {
  const N = T.nim, br = PP_FX.brilla.rival || 0, rival = tr(ppSlimeDe(N.rival).nombre), D = ppSitios(T.n).duelo, R = D.rival;
  ppSlimeRepuestoOImagen(c, N.rival, R.x, R.y - br * 12, R.r, t, 1);
  ppTextoCabe(c, rival, R.x, R.nombreY, 24, R.ancho, '#fff', '#3a3a6a');
  if (!N.barra) for (let k = 0; k < 3; k++) ppEstrella(c, D.estrellas.x + k * D.estrellas.paso, D.estrellas.y, 30, k < ppEstrellas(T));   // sin barra, entre el monedero y el rival (con barra, al lado del tablero: ppPintaFilaNim)
  ppTextoCabe(c, T.titulo || '', D.titulo.x, D.titulo.y, D.titulo.tam, D.titulo.ancho, '#ffd64a', '#7a4a8a');
  const txt = N.fin ? (N.fin === 'gana' ? tr('¡Ganas!') : tr('¡Gana {n}!', { n: rival })) : N.turno === 'yo' ? tr('Tu turno') : tr('Piensa {n}…', { n: rival });
  ppTextoCabe(c, txt, D.turno.x, D.turno.y, D.turno.tam, D.turno.ancho, N.turno === 'yo' ? '#ffd64a' : '#fff', '#c43a84');
  if (D.regla.parte) { ppReglaEnColumna(c, D.regla, [...ppReglaFrases(N.regla, N, '#7a4a8a', '#fff'), ...ppDmFrases(N)]); return; }
  ppReglaDuelo(c, D.regla, '#7a4a8a', '#fff', N.regla, N);
  ppDmCabecera(c, N, D.regla, D.regla.y + 52);   // la manía del jefe, debajo (js/comun/nim/duelo-manias-pinta.js)
}
// las frases de la regla del duelo, cada una con su color y su borde (con manía en diagonal, la regla dice también la diagonal; con
// «Al revés», lo de la última burbuja lo dice la manía)
function ppReglaFrases(regla = 'filas', N = null, col, borde) {
  const dm = N && N.dm, texto = dm && dm.diagonal ? PP_DC_REGLA_DIAG[regla] : PP_DC_REGLA[regla];
  const frases = [[tr(texto || PP_DC_REGLA.filas), col, borde]];
  if (!(dm && dm.mania === 'alreves')) frases.push([tr('¡Pierde quien haga pop en la última!'), col, borde]);
  return frases;
}
// la regla del duelo en dos líneas (tarea #129): arriba en el camino, debajo del tablero en el duelo de la portada
function ppReglaDuelo(c, R, col, borde, regla = 'filas', N = null) {
  ppReglaFrases(regla, N, col, borde).forEach(([s], k) => ppTextoCabe(c, s, R.x, R.y + k * Math.round(R.tam * 0.86), R.tam, R.ancho, col, borde));
}
// la regla en poco ancho (el panel apaisado): cada frase en las líneas que pida, con la letra más chica si no caben de alto
function ppReglaEnColumna(c, R, frases) {
  let tam = R.tam + 1, lineas, paso;
  do {
    tam--; paso = Math.round(tam * 0.82);
    c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
    lineas = frases.flatMap(([s, col, borde]) => ppPartirLineas(s, R.ancho, x => c.measureText(x).width).map(l => [l, col, borde]));
  } while (lineas.length * paso > R.alto && tam > 14);
  lineas.forEach(([l, col, borde], k) => ppTextoCabe(c, l, R.x, R.y + k * paso, tam, R.ancho, col, borde));
}
// la burbuja de salida del Teletransporte (js/comun/nim/habilidades-duelo-r3.js), con un aro cian que late
function ppPintaSalidaTele(c, T, g, t) {
  const i = PP_HAB_D3.salida(T.nim); if (i === null) return;
  const [x, y] = ppCentro(g, i);
  c.save(); c.lineWidth = 7; c.strokeStyle = '#30c8d8'; c.globalAlpha = 0.65 + Math.sin(t * 8) * 0.3;
  c.beginPath(); c.arc(x, y, g.celda * 0.48, 0, Math.PI * 2); c.stroke(); c.restore();
}
// la fila en la que se está jugando, marcada
function ppPintaFilaNim(c, T, t) {
  const N = T.nim, g = ppGeom(T.n);
  if (N.barra) ppDcPintaBarra(c, T, t);   // la barra de estrellas, de pie a la derecha del tablero (js/comun/nim/duelo-cruz-pinta.js)
  // la pista de Lola: aros que laten en las burbujas que hay que reventar
  if (N.pistaNim) for (const i of N.pistaNim) {
    if (!T.up[i]) continue;
    const [x, y] = ppCentro(g, i);
    c.save(); c.lineWidth = 6; c.strokeStyle = '#3a8ee6'; c.globalAlpha = 0.55 + Math.sin(t * 7) * 0.35;
    c.beginPath(); c.arc(x, y, g.celda * (0.46 + Math.sin(t * 7) * 0.03), 0, Math.PI * 2); c.stroke(); c.restore();
  }
  ppDmPinta(c, T, t);   // nata, dorada y candado de la manía (js/comun/nim/duelo-manias-pinta.js)
  if (N.motor && N.regla !== 'filas') { ppDcPintaLinea(c, T, t); return; }   // fila, columna o tramo (js/comun/nim/duelo-cruz-pinta.js)
  if (N.habD || N.grupo) PP_HAB_D2.pinta(c, T, t);   // la fila cerrada y los cortes del Cañonazo (js/comun/nim/habilidades-duelo.js)
  ppPintaSalidaTele(c, T, g, t);   // la burbuja elegida para el Teletransporte (región 3)
  if (N.fila === null || N.fin) return;
  const r = N.grupo ? PP_DUELO_MESA.tramo(T.n, N.grupo, N.fila) : { fila: N.fila, x0: 0, x1: T.n - 1 };   // la fila entera o su trozo
  c.save(); c.lineWidth = 6; c.strokeStyle = N.turno === 'yo' ? '#ffd64a' : '#8a8aa8'; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
  c.beginPath(); c.roundRect(g.x - 6 + r.x0 * g.celda, g.y + r.fila * g.celda + 2, (r.x1 - r.x0 + 1) * g.celda + 12, g.celda - 4, g.celda / 2); c.stroke(); c.restore();
}
