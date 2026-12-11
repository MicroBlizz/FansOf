// Fans of Pop · PARTIDA: el camino por los MUNDOS (js/comun/mundos/niveles.js), nivel a nivel, y el MODO DIFÍCIL de cada mundo ya ganado.
// Los amigos (slimes) y lo que hacen (saltos al tablero, combos, premios), las estrellas de cada nivel, el paso de un mundo al
// siguiente y el guardado del camino para seguir otro día. Los corazones, las monedas y los cofres están en js/comun/tienda/monedero.js.
// Se puede repetir cualquier nivel ya pasado para sacar más estrellas (los amigos solo se rescatan la primera vez).
// Las pantallas (pantallas.js) y el dibujo (pintar.js) leen de PP_P.
'use strict';
let PP_P = null;
function ppNuevaRuta() {
  PP_P = { v: 2, equipo: [], carga: {}, estrellas: 0, est: [], nivel: 0, pendientes: [], fac: {}, abierto: 0, dif: {}, estD: {}, pes: {}, estP: {}, salas: 0, T: null, tipo: null, rescatados: [], fin: null };
  SAVE.partidas++; ppGuardaCamino();
}
// el camino se guarda entero (sin el tablero abierto) cada vez que cambia: al volver, se sigue en el mismo nivel
function ppGuardaCamino() {
  if (!PP_P) return;
  const { T, ...resto } = PP_P;
  SAVE.run = PP_P.fin ? null : JSON.parse(JSON.stringify(resto));
  ppGuarda();
}
// los caminos de antes de los mundos (sin v: 2) no valen: se empieza de nuevo
function ppSigueCamino() { if (!SAVE.run || SAVE.run.v !== 2) return false; PP_P = Object.assign({ T: null, dif: {}, estD: {}, pes: {}, estP: {}, pendientes: [] }, JSON.parse(JSON.stringify(SAVE.run))); PP_P = PP_AVANCE.migra(PP_P, ppAvanceCfg()); return true; }   // la migración solo añade (js/comun/partida/avance-juego.js)
// --- el jefe PENDIENTE (tarea #95, js/comun/camino/saltar-jefe.js): PP_P.pendientes = mundos cuyo jefe se saltó pagando perlas; el camino ya va por delante ---
const ppPendiente = m => PP_SALTO.esPendiente(PP_P.pendientes, m);
// --- el modo difícil: se abre al ganar al jefe (PP_P.dif[m] = niveles pasados); con el flag, todo mundo abierto ofrece las tres tras el tramo ---
const ppDifAbierto = m => (ppAvanceDificultad() ? ppAvanceOfrece(m, 1) : PP_SALTO.difAbierto(PP_P.nivel, ppInicioMundo(m) + PP_MUNDOS[m].niveles, ppPendiente(m)));
// por qué nivel (desde 0) va el camino de ese mundo y modo; con el flag, el avance de ese modo (avance-camino.js)
const ppVaPor = (m, dif) => ppAvanceDificultad() ? ppAvanceVaPor(m, dif) : (dif === 2 ? (PP_P.pes || {})[m] || 0 : dif ? PP_P.dif[m] || 0 : PP_SALTO.vaPor(PP_P.nivel, ppInicioMundo(m), PP_MUNDOS[m].niveles, ppPendiente(m)));
// la PESADILLA se abre al ganar su difícil entero (mundos/niveles.js, ppNivelPesadilla)
const ppPesAbierta = m => (ppAvanceDificultad() ? ppAvanceOfrece(m, 2) : (PP_P.dif[m] || 0) >= PP_MUNDOS[m].niveles);
const ppEstDe = dif => (dif === 2 ? (PP_P.estP = PP_P.estP || {}) : dif ? PP_P.estD : PP_P.est);   // el récord de estrellas de ese modo
// el mundo del camino ahora; sin partida abierta, el guardado o el primero
const ppMundoActual = () => ppMundoAbierto();   // js/comun/partida/avance-juego.js: con el flag, el más alto abierto en cualquier dificultad (tarea 809)
// el equipo que ayuda en el nivel `d`: el de su modo (js/comun/coleccion/coleccion-juego.js, tarea #142)
// (en una práctica guiada, nadie: ni premios, ni habilidades, ni carga de saltos; js/comun/practicas/practica-juego.js)
const ppEquipoNivel = d => (d && d.practica ? [] : ppEquipoDe(ppModoDeNivel(d)));
// lo del equipo que cuenta al crear el tablero del nivel `d` (`equipo`: los del camino, que no salen atrapados)
function ppFx(d) {
  const fx = { pista: 0, equipo: ppEquipoNivel(d) };
  if (!ppPulsarActivo(d)) for (const id of ppEquipoNivel(d)) if (ppFxDe(id).pista) fx.pista += ppFxDe(id).pista;   // con la nueva dificultad, Lola marca al tocarla
  // atrapados: los de rescate que aún no tienes (tarea #142); en el hueco de copia, uno que ya tienes (PP_RESCATES)
  fx.atrapables = PP_COLE.atrapables(ppCole());
  fx.copia = PP_COLE.deCofre(ppCole(), ppAzar(7919 + d.g)) || null;
  return fx;
}
// ¿está en el equipo que ayuda en el nivel que se juega ahora?
const ppEnEquipo = id => !!PP_P && ppEquipoNivel(PP_P.T && PP_P.T.d).includes(id);
// entrar en un nivel (`g` global; sin nada, el siguiente del camino normal); sin corazones no se entra
function ppEntra(g = ppNivelPorDefecto(), dif = false) {
  if (g >= PP_TOTAL_NIVELES) return;
  const base = ppNivel(g, dif), primera = ppEsPrimeraVez(g, dif);
  if (!ppPagaEntrada(base)) return;   // tarea 699
  const d = primera || !base.amigos ? base : Object.assign({}, base, { amigos: 0 });   // repitiendo, ya no hay amigos atrapados
  const titulo = ppTituloNivel(d, g, dif);
  if (PP_PRACTICA.antes(d, () => ppEntraEn(d, titulo))) return;   // si toca, una práctica guiada antes: la de combos o una de las nuevas (js/comun/practicas/practica-juego.js)
  ppEntraEn(d, titulo);
}
// entra en el tablero del nivel `d` (del camino o del duelo por un compañero escondido, coleccion/escondidos-duelo.js)
function ppEntraEn(d, titulo) {
  d = PP_DM.asaltoDe(d);   // el jefazo con el primer asalto ganado: el segundo (js/comun/nim/duelo-manias-juego.js)
  const dibujos = PP_CARGA.deMundo(d.mundo);   // la entrada de todos los caminos (mapa, JUGAR, SIGUIENTE, saltar jefe, panel DEV, escondidos): sus dibujos primero
  if (PP_CORTINILLA.salePara(d)) dibujos.push('fondos');   // la cortinilla VS pinta el panel de perfil del rival y el tuyo, con un fondo de cualquier mundo
  if (PP_CARGA.espera(dibujos, () => ppEntraEn(d, titulo))) return;
  const dif = d.dif;
  ppCortCancela();
  PP_P.tipo = d.jefe ? 'jefe' : 'sala';
  PP_P.carga = PP_SALTOS.alEmpezar();   // la barra rosa de los amigos que saltan empieza vacía en cada nivel (tarea 494)
  PP_P.pulsar = PP_PULSAR.alEmpezar();   // nueva dificultad: el estado de cada amigo en este nivel (js/comun/partida/pulsar.js)
  // en PESADILLA los amigos descansan (Daniel, 31-10-2026: «con los ayudantes es muy fácil»): ni pista de Lola, ni saltos, ni toques extra
  const T = PP_P.T = ppNuevoTablero(d, d.lo ? { pista: 0, equipo: ppEquipoNivel(d) } : ppFx(d));
  T.titulo = titulo;
  PP_TRAMOS_PARTIDA.empieza(T);   // el intento de este nivel del camino, para la monitorización (js/comun/partida/tramos-juego.js)
  PP_ZOOM.empieza(T);   // 7x7 o más: el tablero entero y el zoom con los dedos (js/comun/zoom/zoom-tablero.js)
  ppEscEntra(T, d);   // a veces una burbuja brilla y trae un compañero escondido (js/comun/coleccion/escondidos-juego.js)
  if (d.nim) ppNimEmpieza(T);   // nivel difícil o jefe: duelo por turnos contra el rival del mundo (js/comun/nim/nimnivel.js)
  else ppMargenAlEmpezar(T, d);
  ppHabEntraNivel(T, d);   // lo que hacen al empezar los compañeros de Niveles y de Pesadilla (js/habilidades-*.js)
  if (ppPulsarActivo(d)) T.marcas = null;   // con la nueva dificultad, Lola no marca sola ni de más: marca al tocarla
  PP_AYUDA.modo = null;
  const manita = !dif && !d.nim && d.mundo === 0 && d.l <= 2;   // en los dos primeros niveles la manita señala qué tocar
  if (manita) { T.mano = true; T.pista = [...T.sol][0]; }
  ppCortinillaSi(T, d, dif, manita);   // antes de pintar la sala: así ni Lola ni las ayudas se adelantan a la cortinilla
  ppIrA('sala');
  ppFxEntraSala(T);
  ppBarraAyudas();
  if (d.lo && !d.practica && ppHabDescansan()) ppFlota(tr('En Pesadilla tus amigos descansan'), 270, 240, '#ff8a8a');
  if (T.extra) ppFlota(tr('+{n} toques extra', { n: T.extra }), 270, 240, '#ff8a2a');
  if (!PP_CORTINILLA.salePara(d)) ppEmpiezaNivel(T, d, dif, manita);
}
const ppTituloNivel = (d, g, dif) => (d.jefe ? tr('¡Nivel jefe!') : tr('Nivel {n}', { n: g + 1 })) + (dif === 2 ? ' · ' + tr('Pesadilla') : dif ? ' · ' + tr('Difícil') : '');
// la racha de victorias y Nubecita dan toques de margen al empezar un nivel de pop-it (js/comun/pase/pase.js, PP_SLIMES); en pesadilla, no
// la racha, nunca por encima del tope de hoy (una partida vieja puede guardar 3 de cuando el tope era 3: tarea #353)
const ppRachaToques = () => Math.min(SAVE.racha || 0, PP_CFG.racha.max);
function ppMargenAlEmpezar(T, d) {
  const extra = ppRachaToques() + (ppEnEquipo('nubecita') && !ppPulsarActivo(d) ? ppFxDe('nubecita').extra : 0);   // con la nueva dificultad, Nubecita se toca
  if (extra && !d.tutorial && !d.lo) { T.limite += extra; T.extra = extra; }
}
// un nivel con duelo abre con su cortinilla (ADR 098): el nivel espera a que se pulse su botón ¡A JUGAR! (ADR 100)
function ppCortinillaSi(T, d, dif, manita) {
  if (PP_CORTINILLA.salePara(d)) ppCortEmpieza(d, () => ppEmpiezaNivel(T, d, dif, manita));
}
// lo que pasa al empezar de verdad un nivel (tras la cortinilla del jefe, si la hay)
function ppEmpiezaNivel(T, d, dif, manita) {
  if (!PP_P || PP_P.T !== T) return;   // saliste del nivel durante la cortinilla
  ppBarraAyudas();   // las ayudas esperaban a que se quitara la cortinilla
  ppAntesDeEmpezar(T);   // tras fallar este nivel, se ofrece +3 toques (js/comun/tienda/potenciadores.js)
  if (T.pista !== null && !manita) { ppFxHabilidad('lola'); PP_ATAQUE_FX.luce('lola'); }   // luce: su ataque, solo se ve (js/comun/ataques/ataques-fx.js)
  ppTutorialesCamino(d, dif);
  ppTutorialesNivel(d);
  if (T.nim && T.nim.turno === 'espera') ppHabNimPrevia(T);   // Pellizco y Saque de los compañeros de duelo (js/comun/nim/habilidades-duelo.js)
  if (!PP_LOLA.actual && PP_LOLA.cola.length) ppLolaSiguiente();   // lo que esperó a la cortinilla
  ppLolaMomento();   // si no ha dicho nada, uno de los consejos que esperaban (js/comun/pantallas/lola.js)
}
// lo que explica Lola: el principio de cada mundo, los primeros niveles, el primer difícil y la primera pesadilla
function ppTutorialesCamino(d, dif) {
  if (d.practica) return;   // una práctica guiada trae su propia Lola (practicas/practica-juego.js): ni modoPesadilla, ni despedidos, ni la regla de la pesadilla (segunda manita)
  if (!dif && d.mundo === 0 && d.l <= 3) ppTutorial('w1n' + d.l);
  if (!dif && d.mundo > 0 && d.l === 1) ppTutorial('w' + (d.mundo + 1) + 'n1');
  if (dif === 2) ppTutorial('modoPesadilla'); else if (dif) ppTutorial('modoDificil');
  if (dif === 2) PP_PES_LOLA.explica(PP_P.T, d);   // la regla propia de esa Pesadilla del Valle (js/comun/mundos/pesadilla-lola.js, tarea 574)
  if (dif === 2 && ppHabDescansan()) ppTutorial('despedidos');
}
// y según el nivel: primer duelo, jefe, equipo, monedas
function ppTutorialesNivel(d) {
  ppPulsarGrande(d);   // tarea 699
  const regla = d.nim && d.nim.regla;   // duelos nuevos (nim/duelo-cruz.js): su regla y la barra; el truco de las filas, solo en filas
  if (d.nim && d.nim.mania && d.nim.mania !== 'nada') ppTutorial('mania_' + d.nim.mania);   // la manía del jefe va primero (tarea 152)
  if (d.nim && d.nim.diagonal) ppTutorial('diagonal');
  if (regla === 'tramo') ppTutorial('dueloTramo'); else if (regla === 'cruz') ppTutorial('dueloCruz');
  if (d.nim && (!regla || regla === 'filas')) { ppTutorial('nimNivel'); ppTutorial('trucoNim'); }   // su texto es el de las filas
  if (regla) ppTutorial('dueloBarra');
  else if (d.dificil) ppTutorial('dificil');
  if (d.jefe) ppTutorial('jefe');
  if (ppPrimerosVe('equipo') && ppEquipoNivel(d).length) ppTutorial('amigo');
  if (ppComboExplica(d)) ppTutorial('combos');   // tarea 396
  ppExplicaTutorial(d); ppTutorialesEquipoR3(d);   // el equipo (coleccion/equipo-explica.js) y los escondidos r3 (mundos/habilidades-niveles.js)
  if (SAVE.monedas > 0) ppTutorial('monedas');
  if (PP_P && PP_P.T && PP_ZOOM.activo(PP_P.T.n)) ppTutorial('zoom');   // tarea 571: el zoom con los dedos de los tableros de 7x7 o más
}
// un toque del jugador en la burbuja i del nivel abierto
function ppToque(i) {
  const T = PP_P.T; if (!T || T.hecho || T.parado) return;
  if (PP_PRACTICA.bloquea(T, i)) return;   // en una práctica guiada solo vale la burbuja de la manita
  T.tocado = true;   // desde aquí Lola no habla hasta que acabe el nivel (js/comun/pantallas/lola.js)
  if (T.nim) { ppNimToque(i); return; }
  if (ppEscAntesDeToque(T, i)) return;   // la burbuja arcoíris de un compañero nuevo: se abre la ventana de su duelo (js/comun/coleccion/escondidos-juego.js)
  if (ppHabAntesDeToque(T, i)) return;   // Volteo de Pesadilla y la foto para Marcha atrás (js/comun/mundos/habilidades-pesadilla.js)
  if (PP_AYUDA.modo) { ppAplicaAyuda(i); return; }   // martillo o bomba
  const r = ppToca(T, i); if (!r) return;
  ppMarcaDentro(!T.d.practica);   // desde el primer toque, salir a medias cuesta un corazón (en una práctica guiada, no)
  ppLolaToque();
  ppFxToque(T, i, r);
  ppManitaSigue(T);
  PP_PRACTICA.tras(T);   // en una práctica guiada, la manita va al siguiente paso
  if (r.libre) ppFlota(tr('¡Gratis!'), 270, 240, '#3a8ee6');
  const bueno = r.golpes >= 3;   // un toque que revienta (o resquebraja) 3 o más
  if (T.combo >= 2 && bueno) { ppFxCombo(T.combo, i); ppTutoCombo(T); }
  PP_COMBO.toque(T, bueno);   // monedas, ranking de la semana, misiones y logros de combo (js/comun/combos/combos.js, tarea 396)
  ppTrasToque(T, i, r);
  if (T.hecho) return;
  if (T.combo > 0 && bueno && !T.lo) ppCombosEquipo(T);
  ppPremioGordo(T, r);   // antes de mirar si te has quedado sin toques: un +1 te puede salvar
  ppHabTrasToque(T);   // Buen comienzo y las marcas de más de Lola y la Linterna (js/comun/mundos/habilidades-niveles.js)
  ppMiraSinToques(T);
}
// sin toques: ya no se puede tocar, pero se espera a los amigos que estén saltando (pueden acabarlo ellos); luego se ofrece
// seguir (anuncio o perlas, js/comun/tienda/tienda.js) o rendirse y perder el corazón. Antes, Al rescate da sus toques (una vez por nivel)
function ppMiraSinToques(T) {
  if (T.toques < T.limite || T.gratis !== 0 || ppHabRescata(T) || ppPulsarSalva(T)) return;
  // si mientras tanto el salto de un amigo te da un toque gratis (Horas extra con un combo, tarea 396), se sigue jugando
  T.parado = true; setTimeout(() => { if (!PP_P || PP_P.T !== T || T.hecho) return; if (T.gratis > 0) T.parado = false; else ppSinToquesOSeguir(T); }, 800);
}
// la manita de los primeros niveles pasa a la siguiente de la solución
function ppManitaSigue(T) { if (T.mano) { const s = [...T.sol]; T.pista = s.length ? s[0] : null; } }
// los combos: Horas extra (el siguiente toque gratis) y el Chivatazo de Lola (una de la solución); con la nueva dificultad, solo los dejan listos
function ppCombosEquipo(T) {
  if (ppPulsarActivo(T.d)) { ppPulsarCombo(T); return; }
  const becario = ppFxDe('becario'), lola = ppFxDe('lola');
  if (ppEnEquipo('becario') && T.combo % becario.combo === 0) { T.gratis += becario.gratis; ppFxHabilidad('becario'); PP_ATAQUE_FX.luce('becario'); ppFlota(tr('Siguiente toque gratis'), 270, 275, '#3a8ee6'); play('ppPista'); }
  if (ppEnEquipo('lola') && T.combo % lola.combo === 0 && T.pista === null) { ppPista(T); if (T.pista !== null) { PP_FX.pista = 0.6; ppFxHabilidad('lola'); PP_ATAQUE_FX.luce('lola'); play('ppPista'); } }
}
// tarea 396: el salto de un amigo que revienta 3 o más sube tu combo, con su letrero y lo que da (js/comun/combos/combos.js)
// (devuelve si lo ha subido; `i`, la burbuja donde ha caído, para poner allí el letrero)
function ppComboAmigo(T, r, i = -1) {
  if (!PP_COMBO.amigo(T, r.golpes)) return false;
  if (T.combo >= 2) ppFxCombo(T.combo, i);
  if (!T.hecho) ppCombosEquipo(T);
  return true;
}
// lo que explica Lola de los combos: la explicación entera, pasados los tres primeros niveles del mundo 1 (sale al empezar un nivel:
// ppTutorialesNivel); antes, o en un duelo, la frase corta tras el primer x2
const ppComboExplica = d => !d.nim && (d.mundo > 0 || d.l > 3);
const ppTutoCombo = T => ppTutorial(ppComboExplica(T.d) ? 'combos' : 'combo');
// el premio gordo de la Caja de botín: un toque de 4 da +1 toque; uno de 5, +1 corazón (si falta alguno y hoy no ha dado ya 3: tarea #236)
// (con estrellas, el corazón desde 4 pops y uno más al día: js/comun/coleccion/coleccion.js, tarea #294). Con la nueva dificultad (js/comun/partida/dificultad.js) ya no da toques
function ppPremioGordo(T, r) {
  const fx = ppFxDe('cofre'), sinToques = true, da = PP_HAB.premio(r.pops.length, PP_CFG.cofrePops, fx.premioAntes, sinToques);
  if (!ppEnEquipo('cofre') || !da || T.lo) return;
  const vida = da === 'vida' && ppCofreDaVida(PP_HAB.extra(fx.premio));
  if (sinToques && !vida) return;   // sin corazón que dar (llenos o tope de hoy), el Cofre armado no se gasta
  if (ppPulsarActivo(T.d) && !ppPulsarPremio('cofre', da)) return;   // con la nueva dificultad, solo si lo tocaste antes
  ppFxHabilidad('cofre'); play('ppPremio');
  PP_ATAQUE_FX.luce('cofre', vida ? 'corazones' : 'toques');   // solo se ve: a los corazones o a los toques (js/comun/ataques/ataques-fx.js)
  if (vida) { SAVE.cofreHoy++; ppSumaVida(1); ppFxCura(1); ppFlota(tr('¡PREMIO DOBLE!'), 270, 275, '#ff8a2a'); }
  else { T.limite++; ppFlota(ppTextoMasToque(PP_SLIMES.cofre.nombre), 270, 275, '#ff8a2a'); }   // con su motivo (tarea #182)
}
// lo que pasa después de cualquier toque (del jugador o de un amigo): castigos, cargar a los que saltan y acabar el nivel
function ppTrasToque(T, i, r) {
  ppRetosToque(T, r, i);   // los retos del mundo (js/comun/retos/retos-juego.js)
  ppEscTrasToque(T, r);   // la primera acción decide qué pasa con la burbuja arcoíris (js/comun/coleccion/escondidos-juego.js)
  if (r.castigo) {
    for (let k = 0; k < r.castigo; k++) ppPierdeVida();
    play('ppDano'); ppVibra([30, 40, 30]); ppFxDano();
    if (!ppHayCorazon()) { T.hecho = true; PP_TRAMOS_PARTIDA.pierde(T); ppMarcaDentro(false); setTimeout(() => ppSinCorazones(), 500); return; }
  }
  if (r.hecho && PP_PRACTICA.resuelto(T)) return;   // una práctica guiada no se gana: pasa al nivel
  if (r.hecho) { PP_P.salas++; ppMarcaDentro(false); ppFxConfeti(T); setTimeout(() => { if (PP_P && PP_P.T === T) ppFiestaToques(T, ppSalaHecha); }, 520); return; }   // los toques sobrantes, antes de la victoria (victoria/victoria-fiesta.js)
  ppAvisoPocosToques(T, r);   // «¡Quedan 3 toques!» al llegar a pocos (js/comun/partida/marcador.js, tarea 443)
  // los que saltan se cargan con cada pop (también los de otros amigos: hay reacciones en cadena)
  if (T.lo) return;   // en pesadilla los amigos no saltan
  const pulsa = ppPulsarActivo(T.d);
  ppEquipoNivel(T.d).forEach((id, k) => {
    const fx = ppFxNivel(id); if (!fx.salta) return;
    if (pulsa) { ppPulsarCarga(id, r.pops.length, fx); return; }   // nueva dificultad: se llena y queda listo, no salta solo
    const s = PP_SALTOS.suma(PP_P.carga[id], r.pops.length, fx.salta);   // js/comun/partida/saltos-reglas.js
    PP_P.carga[id] = s.carga;
    if (s.salta) ppSaltaSlime(id, k, fx.golpes);
  });
}
// la Copita de Ambrosía vuela a una camaleona y le pega miel: no cambia más de cara en este nivel (T.miel; PP_CAMALEON.tras)
function ppPegaMiel(T, id, k, i) {
  ppFxHabilidad(id); PP_ATAQUE_FX.suena(id); ppFxVuelo(id, k, i, T.n, 0.5);
  setTimeout(() => { if (PP_P && PP_P.T === T) T.miel.add(i); }, 500);
}
// un amigo salta desde su hueco del equipo y revienta gratis burbujas de la solución
function ppSaltaSlime(id, k, golpes) {
  const T = PP_P.T, fx = ppFxDe(id);
  // Copito, Medusita y los de la región 2 van antes a las piezas de su tipo que sigan arriba (ppSuyasDe, js/comun/mundos/regiones/aspas.js); los demás, a burbujas de la solución
  const suyas = ppSuyasDe(T.esp, T.up, fx, T.miel, T.mask, T.n);
  if (fx.miel && suyas.length) return ppPegaMiel(T, id, k, suyas[Math.floor(Math.random() * suyas.length)]);
  // con cohetes, los de la solución en su orden (el primero no levanta nada; js/comun/dibujo/cohetes.js); si no, al azar
  const objetivos = suyas.length ? ppDestinosSalto(suyas.sort(() => Math.random() - 0.5), golpes, fx.mismo) : (ppSolEnOrden(T) ? [...T.sol] : [...T.sol].sort(() => Math.random() - 0.5)).slice(0, golpes);
  if (!objetivos.length) return;
  ppFxHabilidad(id); PP_ATAQUE_FX.suena(id);   // el sonido de su ataque (js/comun/ataques/ataques-fx.js; con el flag cerrado, ppSalto)
  let comboSubido = false;   // un salto sube el combo una vez, como un toque tuyo, aunque golpee varias burbujas (tarea 396)
  objetivos.forEach((i, g) => {
    const dur = 0.5 + g * 0.18;
    ppFxVuelo(id, k, i, T.n, dur);
    setTimeout(() => {
      if (!PP_P || PP_P.T !== T || T.hecho) return;
      let j = i; if (!ppSaltoSirve(T, fx, suyas, j)) { const s = [...T.sol]; if (!s.length) return; j = s[0]; }   // si ya no sirve, otra de la solución (aspas.js)
      const r = ppToca(T, j, true); if (!r) return;
      ppFxToque(T, j, r); PP_ATAQUE_FX.golpe(T, j, id);
      PP_ESPACIO_DIBUJO.salto(T, j);   // región 4: onda y portal a la vista (tarea 747)
      ppManitaSigue(T);
      if (!comboSubido) comboSubido = ppComboAmigo(T, r, j);
      ppTrasToque(T, j, r);
    }, dur * 1000);
  });
}
// el camino solo avanza si era el siguiente nivel. `saltado`: era un jefe pendiente (saltar-jefe-juego.js): cuenta como nuevo, el camino ya iba por delante
function ppAvanzaCamino(d, g) {
  if (ppAvanceDificultad()) return ppAvanceGana(d, g);   // con el flag: la pieza PP_AVANCE manda (js/comun/partida/avance-juego.js)
  if (d.dif === 2) { PP_P.pes = PP_P.pes || {}; if (d.l - 1 !== (PP_P.pes[d.mundo] || 0)) return { nuevo: false }; PP_P.pes[d.mundo] = d.l; return { nuevo: true }; }
  if (d.dif) { if (d.l - 1 !== (PP_P.dif[d.mundo] || 0)) return { nuevo: false }; PP_P.dif[d.mundo] = d.l; return { nuevo: true }; }
  if (g === PP_P.nivel) { PP_P.nivel++; return { nuevo: true }; }
  if (d.jefe && ppGanaPendiente(d.mundo)) return { nuevo: true, saltado: true };
  return { nuevo: false };
}
function ppSalaHecha() {
  const T = PP_P.T, d = T.d, g = d.g; play('ppSala');
  T.estrellas = ppEstrellas(T);
  const est = ppEstDe(d.dif), antes = est[g] || 0;
  est[g] = Math.max(antes, T.estrellas); PP_P.estrellas += Math.max(0, T.estrellas - antes);
  T.premio = ppPremioNivel(ppPrefijo(d.dif) + g, T.estrellas, d.jefe, d.dif === 2 ? 3 : d.dif ? 2 : 1, d.mundo);   // difícil, el doble; pesadilla, el triple
  ppFiestaAlPremio(T);   // las monedas de los toques sobrantes (js/comun/victoria/victoria-fiesta.js)
  ppHabAlGanar(T);   // Limpieza y Hucha: monedas de más (js/comun/mundos/habilidades-niveles.js)
  T.intento = ((SAVE.fallos || {})[ppClaveNivel(d)] || 0) + 1;   // para la pantalla de victoria (js/comun/victoria/pantalla-victoria.js)
  ppBorraFallos(d); ppBarraAyudas(); setTimeout(ppSubeMarcas, 1500);   // estrellas al ranking mundial (js/comun/amigos/ranking.js)
  const presos = Object.values(T.slimes);
  const { nuevo, saltado, abre } = ppAvanzaCamino(d, g);
  PP_TRAMOS_PARTIDA.gana(T, saltado);   // js/comun/partida/tramos-juego.js
  ppGuardaCamino();
  T.feria = ppFeriaGana(T.estrellas, d.jefe, ppHabTickets(T));   // tickets de la Feria del finde: toda victoria, nueva o repetida (js/comun/feria/feria-pantalla.js); el Feriante, uno más
  T.pase = ppPaseGana(nuevo, T.estrellas, T.feria ? T.feria.n : 0);   // puntos por toda victoria y sus tickets (js/comun/pase/pase-nuevo.js)
  T.carrera = PP_CARRERA_JUEGO.gana(d);   // carrera de globos (tarea 125)
  ppRetosAlGanar(T);   // los retos del mundo y su sello (js/comun/retos/retos-juego.js)
  T.antes = { racha: SAVE.racha || 0, hucha: SAVE.hucha || 0, nuevo };   // la pantalla de victoria enseña lo que suman la racha y la hucha
  if (nuevo) ppPremiosCandy(d, T.estrellas);   // racha, hucha y puntos del pase (js/comun/pase/pase.js y js/comun/tienda/ofertas.js)
  ppViasAlGanar(T, nuevo, presos);   // rescate, cofre, jefe y duelos dan compañeros (js/comun/coleccion/companeros-vias.js)
  if (ppVentanaJefe(d, nuevo, saltado, abre)) return;
  if (!presos.length) { ppVentanaSalaHecha(); return; }
  play('ppRescate');
  if (T.rescates) ppVentanaRescateCole(T.rescates); else ppVentanaRescate(presos);   // con el flag, ya están en la colección
}
// la ventana del jefe ganado; devuelve si salió. Con el flag (tarea 809) solo si este jefe abre un mundo (`abre`), en cualquier dificultad
function ppVentanaJefe(d, nuevo, saltado, abre) {
  if (!nuevo || !d.jefe) return false;
  if (ppAvanceDificultad()) { if (abre === null) return false; play('ppVictoria'); ppVentanaMundoAbre(abre, d.dif); return true; }
  play('ppVictoria');
  if (d.dif) ppVentanaMundoNuevo(d.dif); else ppVentanaMundoNuevo(false, saltado);
  return true;
}
// un amigo se une al equipo (si está lleno, `fuera` es el que se va)
function ppRecluta(id, fuera) {
  if (fuera) { PP_P.equipo = PP_P.equipo.filter(k => k !== fuera); delete PP_P.carga[fuera]; }
  if (PP_P.equipo.length >= ppHuecos()) return false;
  PP_P.equipo.push(id); PP_P.rescatados.push(id); PP_P.carga[id] = 0;
  SAVE.vistos[id] = true; ppGuardaCamino();
  return true;
}
// sin toques y quedan burbujas: se pierde un corazón (vuelven solos, uno cada 30 minutos) y se repite el nivel
// sin toques: en los niveles gratis se repite sin más; si no, se ofrece seguir (anuncio o perlas, js/comun/tienda/tienda.js)
function ppSinToquesOSeguir(T) { if (ppPrimerosGratis()) { T.hecho = true; ppSinToques(); } else ppOfreceSeguir(T); }
function ppSinToques() {
  PP_TRAMOS_PARTIDA.pierde(PP_P.T);   // el intento acaba aquí (seguir con anuncio o perlas no llega: js/comun/partida/tramos-juego.js)
  if (ppPrimerosGratis()) { ppMarcaDentro(false); play('ppDano'); ppVentanaSinToquesGratis(); return; }   // niveles 1 a 3 de una partida nueva (tarea #140)
  PP_P.T.rachaAntes = SAVE.racha || 0;   // para decir en «¡Casi!» si se ha perdido la racha (js/comun/victoria/pantalla-victoria.js)
  ppMarcaDentro(false); ppPierdeVida(ppHabSalvaRacha()); ppApuntaFallo(PP_P.T.d); play('ppDano'); ppVibra([30, 40, 30]); ppFxDano(); ppGuardaCamino();   // ppHabSalvaRacha: Racha a salvo (js/comun/mundos/habilidades-niveles.js)
  if (!ppHayCorazon()) { setTimeout(() => ppSinCorazones(), 400); return; }
  ppVentanaSinToques();
}
// sin corazones: el camino no se pierde; se espera a que vuelvan o se llenan con monedas
function ppSinCorazones() { play('ppDerrota'); ppVentanaSinCorazones(); }
// repetir el nivel que se acaba de jugar
function ppOtraVez() { const d = PP_P.T && PP_P.T.d; ppCierra(); if (d) ppEntra(d.g, d.dif); else ppEntra(); }
// salir de un nivel a medias (pausa): si ya habías tocado, cuesta un corazón
function ppSalNivel() { const T = PP_P.T; if (T) { ppEscDueloSale(T); T.hecho = true; PP_TRAMOS_PARTIDA.sal(T); if (SAVE.dentro) { ppMarcaDentro(false); if (!ppPrimerosGratis()) ppPierdeVida(); } } }
function ppTermina(victoria) {
  PP_P.fin = victoria ? 'victoria' : 'derrota';
  if (victoria) SAVE.victorias++;
  if (PP_P.salas > SAVE.record) SAVE.record = PP_P.salas;
  if (PP_P.estrellas > (SAVE.estrellas || 0)) SAVE.estrellas = PP_P.estrellas;
  ppGuardaCamino();
  play(victoria ? 'ppVictoria' : 'ppDerrota');
  ppSintonia(victoria ? 'win' : 'lose');
  setTimeout(() => ppVentanaFin(victoria), victoria ? 900 : 500);
}
